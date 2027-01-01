export function getAppUrl(requestUrl?: string): string {
  const configured = process.env.BETTER_AUTH_URL?.replace(/\/+$/, "");
  if (configured) return configured;
  if (requestUrl) return new URL(requestUrl).origin;
  return "";
}
