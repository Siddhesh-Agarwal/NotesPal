import DodoPayments, { type ClientOptions } from "dodopayments";

export const DODO_PRODUCT_ID = "pdt_0NvMAlTeHAQaNFuKZAFux";

export const dodoPaymentsEnv: NonNullable<ClientOptions["environment"]> =
  process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode"
    ? "live_mode"
    : "test_mode";

let client: DodoPayments | undefined;

export function getDodoPaymentsClient(): DodoPayments {
  if (!client) {
    client = new DodoPayments({
      bearerToken: process.env.DODO_PAYMENTS_API_KEY,
      webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY,
      environment: dodoPaymentsEnv,
    });
  }
  return client;
}

export const DodoPaymentsClient = new Proxy({} as DodoPayments, {
  get(_target, prop) {
    const instance = getDodoPaymentsClient();
    const value = Reflect.get(instance, prop, instance);
    return typeof value === "function" ? value.bind(instance) : value;
  },
});
