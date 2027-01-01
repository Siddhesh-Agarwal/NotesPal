import DodoPayments, { type ClientOptions } from "dodopayments";

export const DODO_PRODUCT_ID = "pdt_0NvMAlTeHAQaNFuKZAFux";

export const dodoPaymentsEnv: NonNullable<ClientOptions["environment"]> =
  process.env.DODO_PAYMENTS_ENVIRONMENT === "live_mode"
    ? "live_mode"
    : "test_mode";

export const DodoPaymentsClient = new DodoPayments({
  bearerToken: process.env.DODO_PAYMENTS_API_KEY,
  webhookKey: process.env.DODO_PAYMENTS_WEBHOOK_KEY,
  environment: dodoPaymentsEnv,
});
