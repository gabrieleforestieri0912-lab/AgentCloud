import type { IntegrationProvider } from "../types";
import { discoverInstagram, metaOAuthDialogUrl, metaTokenFromCode } from "../meta";

const IG_SCOPES = "instagram_basic instagram_manage_comments pages_show_list pages_read_engagement";

/**
 * Instagram professionale collegato a una Pagina Facebook. Salva il token di
 * lunga durata e l'id dell'account Instagram. Gli strumenti restano spenti
 * finché `META_MESSAGING_ENABLED` non è "1" (vedi src/lib/integrations/meta.ts).
 */
export const metaInstagramProvider: IntegrationProvider = {
  provider: "meta_instagram",
  getAuthUrl({ state, redirectUri }) {
    const clientId = process.env.META_APP_ID || "";
    if (!clientId) throw new Error("Instagram non configurato (META_APP_ID mancante)");
    const scopes = (process.env.META_INSTAGRAM_SCOPES || IG_SCOPES).split(/\s+/).filter(Boolean).join(",");
    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      response_type: "code",
      scope: scopes,
      state,
    });
    return metaOAuthDialogUrl(params);
  },
  async exchangeCode({ code, redirectUri }) {
    const { accessToken, expiresAt } = await metaTokenFromCode(code, redirectUri, "Instagram");
    const account = await discoverInstagram(accessToken);
    if (!account) {
      throw new Error(
        "Instagram: nessun account professionale trovato. Collega l'account Instagram a una Pagina Facebook e riprova.",
      );
    }
    return {
      accessToken,
      refreshToken: null,
      expiresAt,
      scope: IG_SCOPES,
      externalAccountId: account.igUserId,
      metadata: { ig_user_id: account.igUserId, username: account.username, page_id: account.pageId },
    };
  },
  async refreshToken() {
    throw new Error("Instagram: il token dura circa 60 giorni, poi va ricollegato");
  },
};
