import type { IntegrationProvider } from "../types";

export const resendProvider: IntegrationProvider = {
  provider: "resend",
  getAuthUrl() { throw new Error("Resend usa API key, non OAuth"); },
  async exchangeCode() { throw new Error("Resend: inserire API key"); },
  async refreshToken() { throw new Error("Resend: token statico"); },
};