import type { IntegrationProvider } from "../types";

export const crispProvider: IntegrationProvider = {
  provider: "crisp",
  getAuthUrl() { throw new Error("Crisp usa token, non OAuth"); },
  async exchangeCode() { throw new Error("Crisp: inserire token"); },
  async refreshToken() { throw new Error("Crisp: token statico"); },
};