import type { IntegrationProvider } from "../types";

export const brevoProvider: IntegrationProvider = {
  provider: "brevo",
  getAuthUrl() { throw new Error("Brevo usa API key, non OAuth"); },
  async exchangeCode() { throw new Error("Brevo: inserire API key"); },
  async refreshToken() { throw new Error("Brevo: token statico"); },
};