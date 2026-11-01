import type { IntegrationProvider } from "../types";

export const telegramProvider: IntegrationProvider = {
  provider: "telegram",
  getAuthUrl() { throw new Error("Telegram usa token del bot, non OAuth"); },
  async exchangeCode() { throw new Error("Telegram: usare token BotFather"); },
  async refreshToken() { throw new Error("Telegram: token statico"); },
};