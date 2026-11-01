import type { IntegrationProvider } from "../types";

export const tidioProvider: IntegrationProvider = {
  provider: "tidio",
  getAuthUrl() { throw new Error("Tidio usa token, non OAuth"); },
  async exchangeCode() { throw new Error("Tidio: inserire token"); },
  async refreshToken() { throw new Error("Tidio: token statico"); },
};