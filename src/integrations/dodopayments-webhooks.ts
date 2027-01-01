import { eq } from "drizzle-orm";
import { db } from "@/db";
import { user as userTable } from "@/db/schema";
import { DodoPaymentsClient } from "./dodopayments";

type DodoWebhookEvent = {
  type: string;
  data: unknown;
};

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

const SUBSCRIPTION_EVENTS = new Set<string>([
  "subscription.active",
  "subscription.cancelled",
  "subscription.expired",
  "subscription.failed",
  "subscription.on_hold",
  "subscription.past_due",
  "subscription.paused",
  "subscription.plan_changed",
  "subscription.renewed",
  "subscription.unpaused",
  "subscription.updated",
]);

function getAccessEnd(subscription: {
  status: string;
  next_billing_date: Date | string;
  past_due_ends_at?: Date | string | null;
  cancel_at_next_billing_date: boolean;
}): Date | null {
  switch (subscription.status) {
    case "active":
      return toDate(subscription.next_billing_date);
    case "past_due":
      return toDate(
        subscription.past_due_ends_at ?? subscription.next_billing_date,
      );
    case "cancelled":
      return subscription.cancel_at_next_billing_date
        ? toDate(subscription.next_billing_date)
        : null;
    default:
      return null;
  }
}

async function reconcileSubscription(subscriptionId: string) {
  const subscription =
    await DodoPaymentsClient.subscriptions.retrieve(subscriptionId);
  const dodoCustomerId = subscription.customer.customer_id;
  const subscribedTill = getAccessEnd(subscription);

  const users = await db
    .select({ id: userTable.id })
    .from(userTable)
    .where(eq(userTable.dodoCustomerId, dodoCustomerId))
    .limit(1);

  let userId = users[0]?.id;
  if (!userId) {
    const usersByEmail = await db
      .select({ id: userTable.id })
      .from(userTable)
      .where(eq(userTable.email, subscription.customer.email))
      .limit(1);
    userId = usersByEmail[0]?.id;

    if (!userId) {
      return;
    }

    await db
      .update(userTable)
      .set({ dodoCustomerId, subscribedTill })
      .where(eq(userTable.id, userId));
    return;
  }

  await db
    .update(userTable)
    .set({ subscribedTill })
    .where(eq(userTable.id, userId));
}

export async function handleDodoWebhook(event: DodoWebhookEvent) {
  if (!SUBSCRIPTION_EVENTS.has(event.type)) {
    return;
  }

  const data = event.data as { subscription_id?: unknown } | null;
  if (typeof data?.subscription_id !== "string") {
    return;
  }

  await reconcileSubscription(data.subscription_id);
}
