import { createMiddleware, createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { and, eq } from "drizzle-orm";
import z from "zod";
import { TAPE_COLORS } from "@/data";
import { db } from "@/db";
import { notes as notesTable, user as userTable } from "@/db/schema";
import {
  deleteNoteStatement,
  getUserNoteStatement,
  getUserNotesStatement,
  getUserStatement,
} from "@/db/statements";
import {
  DODO_PRODUCT_ID,
  DodoPaymentsClient,
} from "@/integrations/dodopayments";
import { getAppUrl } from "@/lib/app-url";
import { auth } from "@/lib/auth";
import {
  getRemainingTrialDays,
  hasActiveAccess,
  SUBSCRIPTION_PRICE,
} from "@/lib/trial";
import { noteSchema } from "@/schema";

/**
 * Middleware to ensure the user is authenticated.
 * Attaches the session and user to the function context.
 */
const authMiddleware = createMiddleware().server(async ({ next }) => {
  const request = getRequest?.();
  const session = await auth.api.getSession({
    headers: request?.headers,
  });

  if (!session) {
    throw new Error(
      "Unauthorized: You must be logged in to perform this action.",
    );
  }

  return next({
    context: {
      session,
      user: session.user,
    },
  });
});

/**
 * Middleware to ensure the user has an active subscription or is within the trial period.
 */
const subscriptionMiddleware = createMiddleware()
  .middleware([authMiddleware])
  .server(async ({ next, context }) => {
    const { user: sessionUser } = context;
    const user = await getUserStatement.get({ userId: sessionUser.id });

    if (!user) {
      throw new Error("User not found.");
    }

    if (!hasActiveAccess(user)) {
      if (user.subscribedTill === null) {
        throw new Error(
          `Your 30-day free trial has ended. Subscribe for ${SUBSCRIPTION_PRICE} to continue.`,
        );
      }
      throw new Error(
        `Your subscription has expired. Renew for ${SUBSCRIPTION_PRICE} to continue.`,
      );
    }

    return next({
      context: {
        ...context,
        dbUser: user,
      },
    });
  });

export const getNotesFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware, subscriptionMiddleware])
  .handler(async ({ context }) => {
    const userId = context.user.id;
    const notes = await getUserNotesStatement.all({ userId });
    return notes.map((note) => note.notes);
  });

export const createNoteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware, subscriptionMiddleware])
  .handler(async ({ context }) => {
    const userId = context.user.id;
    const tapeColor =
      TAPE_COLORS[Math.floor(Math.random() * TAPE_COLORS.length)].value;
    const [note] = await db
      .insert(notesTable)
      .values({
        userId,
        tapeColor,
        content: "",
      })
      .returning();
    return note !== undefined;
  });

export const getNoteFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware, subscriptionMiddleware])
  .validator(z.object({ noteId: z.string() }))
  .handler(async ({ data: { noteId }, context }) => {
    const userId = context.user.id;
    const result = await getUserNoteStatement.get({ userId, noteId });
    if (result === undefined) {
      throw new Error("Note not found or unauthorized access.");
    }
    return result.note;
  });

export const updateNoteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware, subscriptionMiddleware])
  .validator(
    z.object({
      noteId: z.string(),
      note: noteSchema.extend({
        encryptedKey: z.string().nullable().optional(),
        iv: z.string().nullable().optional(),
      }),
    }),
  )
  .handler(async ({ data: { noteId, note }, context }) => {
    const userId = context.user.id;
    const [updatedNote] = await db
      .update(notesTable)
      .set({
        content: note.content,
        tapeColor: note.tapeColor,
        encryptedKey: note.encryptedKey,
        iv: note.iv,
      })
      .where(and(eq(notesTable.id, noteId), eq(notesTable.userId, userId)))
      .returning();
    if (!updatedNote) {
      throw new Error("Note update failed or unauthorized access.");
    }
    return updatedNote;
  });

export const deleteNoteFn = createServerFn({ method: "POST" })
  .middleware([authMiddleware, subscriptionMiddleware])
  .validator(z.object({ noteId: z.string() }))
  .handler(async ({ data: { noteId }, context }) => {
    const userId = context.user.id;
    const deletedNote = await deleteNoteStatement.get({ userId, noteId });
    if (deletedNote === undefined) {
      throw new Error("Note not found or unauthorized access.");
    }
    return deletedNote;
  });

export const getUserFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const userId = context.user.id;
    const user = await getUserStatement.get({ userId });
    if (!user) {
      throw new Error("User not found.");
    }

    // Migration: Generate salt for existing users if missing
    if (!user.salt) {
      const { generateSalt } = await import("@/lib/encrypt");
      const salt = generateSalt();
      const base64Salt = btoa(String.fromCharCode(...salt));
      await db
        .update(userTable)
        .set({ salt: base64Salt })
        .where(eq(userTable.id, userId));
      user.salt = base64Salt;
    }

    return user;
  });

export const getCustomerPortalFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const user = await getUserStatement.get({ userId: context.user.id });
    if (!user) {
      throw new Error("User not found.");
    }

    let customerId = user.dodoCustomerId;
    if (!customerId) {
      const customers = await DodoPaymentsClient.customers.list({
        email: user.email,
      });
      customerId = customers.items[0]?.customer_id ?? null;
      if (customerId) {
        await db
          .update(userTable)
          .set({ dodoCustomerId: customerId })
          .where(eq(userTable.id, user.id));
      }
    }

    if (!customerId) {
      throw new Error("No billing account found. Please subscribe first.");
    }

    const request = getRequest?.();
    const res = await DodoPaymentsClient.customers.customerPortal.create(
      customerId,
      {
        return_url: `${getAppUrl(request?.url)}/notes`,
      },
    );
    return res;
  });

export const getCheckoutSessionFn = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const user = await getUserStatement.get({ userId: context.user.id });
    if (!user) {
      throw new Error("User not found.");
    }

    if (user.subscribedTill !== null && user.subscribedTill > new Date()) {
      throw new Error("You already have an active subscription.");
    }

    const customer = user.dodoCustomerId
      ? { customer_id: user.dodoCustomerId }
      : { email: user.email, name: context.user.name };
    const trialDays = getRemainingTrialDays(user.createdAt);
    const request = getRequest?.();

    const res = await DodoPaymentsClient.checkoutSessions.create({
      customer,
      product_cart: [
        {
          product_id: DODO_PRODUCT_ID,
          quantity: 1,
        },
      ],
      ...(trialDays > 0
        ? { subscription_data: { trial_period_days: trialDays } }
        : {}),
      return_url: `${getAppUrl(request?.url)}/success`,
      metadata: { app_user_id: user.id },
    });
    return res;
  });
