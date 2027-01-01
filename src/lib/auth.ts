import {
  checkout,
  dodopayments,
  portal,
  webhooks,
} from "@dodopayments/better-auth";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import * as schema from "@/db/schema";
import {
  DODO_PRODUCT_ID,
  DodoPaymentsClient,
} from "@/integrations/dodopayments";
import { handleDodoWebhook } from "@/integrations/dodopayments-webhooks";
import { getAppUrl } from "./app-url";
import { sendPasswordResetEmail } from "./email";
import { generateSalt } from "./encrypt";

export const auth = betterAuth({
  appName: "NotesPal",
  database: drizzleAdapter(db, {
    provider: "sqlite",
    schema,
  }),
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }) => {
      await sendPasswordResetEmail({
        email: user.email,
        name: user.name,
        url,
      });
    },
  },
  user: {
    additionalFields: {
      firstName: {
        type: "string",
        required: false,
      },
      lastName: {
        type: "string",
        required: false,
      },
      salt: {
        type: "string",
        required: false,
        input: false,
        returned: false,
      },
      subscribedTill: {
        type: "date",
        required: false,
        input: false,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          const salt = generateSalt();
          const base64Salt = btoa(String.fromCharCode(...salt));
          await db
            .update(schema.user)
            .set({ salt: base64Salt })
            .where(eq(schema.user.id, user.id));
        },
      },
    },
  },
  plugins: [
    tanstackStartCookies(),
    dodopayments({
      client: DodoPaymentsClient,
      createCustomerOnSignUp: true,
      use: [
        checkout({
          products: [
            {
              slug: "notespal-subscription",
              productId: DODO_PRODUCT_ID,
            },
          ],
          successUrl: `${getAppUrl()}/success`,
          authenticatedUsersOnly: true,
        }),
        portal(),
        webhooks({
          webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY ?? "",
          onPayload: handleDodoWebhook,
        }),
      ],
    }),
  ],
});
