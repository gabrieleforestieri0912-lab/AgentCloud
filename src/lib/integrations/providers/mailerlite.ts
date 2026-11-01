import type { IntegrationProvider } from "../types";

export const mailerliteProvider: IntegrationProvider = {
  provider: "mailerlite",
  getAuthUrl() { throw new Error("MailerLite usa token API, non OAuth"); },
  async exchangeCode() { throw new Error("MailerLite: inserire token API"); },
  async refreshToken() { throw new Error("MailerLite: token statico"); },
};