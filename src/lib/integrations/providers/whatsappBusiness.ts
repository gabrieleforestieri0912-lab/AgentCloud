import type { IntegrationProvider } from "../types";
import { discoverWhatsApp, metaOAuthDialogUrl, metaTokenFromCode } from "../meta";

const WA_SCOPES = "whatsapp_business_management whatsapp_business_messaging business_management";

/**
 * WhatsApp Business (Cloud API). Dopo l'autorizzazione salva il token di lunga
 * durata, l'account WhatsApp Business e il numero da cui rispondere.
 * Gli strumenti restano spenti finché `META_MESSAGING_ENABLED` non è "1"
 * (vedi src/lib/integrations/meta.ts).
 */
export const whatsappBusinessProvider: IntegrationProvider = {
  provider: "whatsapp_business",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.META_APP_ID || "";
    if (!clientId) throw new Error("WhatsApp Business non configurato");
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: WA_SCOPES.split(" ").join(","),
      state,
    });
    return metaOAuthDialogUrl(params);
  },
  async exchangeCode({ code, redirectUri }) {
    const { accessToken, expiresAt } = await metaTokenFromCode(code, redirectUri, "WhatsApp Business");
    const account = await discoverWhatsApp(accessToken);
    if (!account) {
      throw new Error(
        "WhatsApp Business: nessun numero trovato. Autorizza un account WhatsApp Business con almeno un numero registrato.",
      );
    }
    return {
      accessToken,
      refreshToken: null,
      expiresAt,
      scope: WA_SCOPES,
      externalAccountId: account.phoneNumberId,
      metadata: { waba_id: account.wabaId, phone_number_id: account.phoneNumberId, display_phone: account.displayPhone },
    };
  },
  async refreshToken() {
    throw new Error("WhatsApp Business: il token dura circa 60 giorni, poi va ricollegato");
  },
};
