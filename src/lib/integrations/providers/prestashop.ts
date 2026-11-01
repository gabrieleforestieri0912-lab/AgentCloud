import type { IntegrationProvider } from "../types";

export const prestashopProvider: IntegrationProvider = {
  provider: "prestashop",
  getAuthUrl() { throw new Error("PrestaShop usa chiave Webservice, non OAuth"); },
  async exchangeCode() { throw new Error("PrestaShop: inserire chiave Webservice"); },
  async refreshToken() { throw new Error("PrestaShop: token statico"); },
};