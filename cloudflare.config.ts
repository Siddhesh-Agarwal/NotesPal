import { bindings, defineConfig } from "cf/config";

export default defineConfig((ctx) => ({
  worker: {
    name: "notespal",
    compatibilityDate: "2026-12-17",
    compatibilityFlags: ["nodejs_compat"],
    entrypoint: "@tanstack/react-start/server-entry",
    observability: {
      logs: {
        enabled: false,
        invocationLogs: true,
      },
    },
    env: {
      D1: bindings.d1({
        name: "notepal",
        id: "eecda733-7631-4939-a823-1df46ed2742f",
      }),
      DODO_PAYMENTS_API_KEY: bindings.secret(),
      DODO_PAYMENTS_WEBHOOK_KEY: bindings.secret(),
      BETTER_AUTH_SECRET: bindings.secret(),
      BETTER_AUTH_URL: bindings.text(
        ctx.mode === "production"
          ? "https://notespal.siddhesh.cc"
          : "http://localhost:5173",
      ),
    },
  },
}));
