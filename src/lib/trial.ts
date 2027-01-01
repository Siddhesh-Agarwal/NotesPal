export const TRIAL_DAYS = 30;
export const SUBSCRIPTION_PRICE = "$5/month";

const DAY_MS = 24 * 60 * 60 * 1000;

export function getTrialEndsAt(createdAt: Date): Date {
  return new Date(createdAt.getTime() + TRIAL_DAYS * DAY_MS);
}

export function isTrialActive(createdAt: Date, now = new Date()): boolean {
  return now < getTrialEndsAt(createdAt);
}

export function getRemainingTrialDays(
  createdAt: Date,
  now = new Date(),
): number {
  const remainingMs = getTrialEndsAt(createdAt).getTime() - now.getTime();
  return remainingMs > 0 ? Math.ceil(remainingMs / DAY_MS) : 0;
}

export function hasActiveAccess(
  user: { createdAt: Date; subscribedTill: Date | null },
  now = new Date(),
): boolean {
  if (user.subscribedTill !== null && user.subscribedTill > now) {
    return true;
  }
  return isTrialActive(user.createdAt, now);
}
