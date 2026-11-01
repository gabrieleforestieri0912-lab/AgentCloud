import type { IntegrationProvider } from "../types";

export const freshdeskProvider: IntegrationProvider = {
  provider: "freshdesk",
  getAuthUrl() { throw new Error("Freshdesk usa API key, non OAuth"); },
  async exchangeCode() { throw new Error("Freshdesk: inserire API key"); },
  async refreshToken() { throw new Error("Freshdesk: token statico"); },
};