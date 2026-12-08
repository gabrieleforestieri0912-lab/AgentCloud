/**
 * Meta (WhatsApp Business Cloud API e Instagram) — codice pronto, spento.
 *
 * Finché l'app Meta non ha superato l'App Review per i permessi elencati sotto,
 * gli strumenti restano disattivati: si accendono con `META_MESSAGING_ENABLED=1`
 * (vedi feature-flags.ts). Senza approvazione, Meta consente queste chiamate
 * solo agli account che hanno un ruolo nell'app (admin, sviluppatori, tester),
 * quindi un cliente reale riceverebbe un errore.
 *
 * Permessi richiesti a Meta:
 *   WhatsApp   whatsapp_business_management, whatsapp_business_messaging,
 *              business_management
 *   Instagram  instagram_basic, instagram_manage_comments,
 *              pages_show_list, pages_read_engagement
 *
 * Cosa fanno gli strumenti (tutti con approvazione prima di ogni invio):
 *   - WhatsApp: risposta di testo a un cliente che ha scritto nelle ultime
 *     24 ore (regola di Meta: fuori finestra servono template approvati);
 *   - Instagram: lettura dei commenti agli ultimi post e risposta pubblica.
 */

export const META_GRAPH_VERSION = process.env.META_GRAPH_VERSION || "v24.0";
const GRAPH = `https://graph.facebook.com/${META_GRAPH_VERSION}`;

export function metaMessagingEnabled(): boolean {
  return process.env.META_MESSAGING_ENABLED === "1";
}

export function metaOAuthDialogUrl(params: URLSearchParams): string {
  return `https://www.facebook.com/${META_GRAPH_VERSION}/dialog/oauth?${params.toString()}`;
}

type GraphResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string };

async function graph<T>(path: string, init?: RequestInit & { token?: string }): Promise<GraphResult<T>> {
  const headers: Record<string, string> = { ...(init?.headers as Record<string, string> | undefined) };
  if (init?.token) headers.Authorization = `Bearer ${init.token}`;
  try {
    const res = await fetch(`${GRAPH}${path}`, { ...init, headers });
    const json = (await res.json().catch(() => ({}))) as { error?: { message?: string; code?: number } } & T;
    if (!res.ok || json.error) {
      return { ok: false, status: res.status, error: json.error?.message || `${res.status} ${res.statusText}` };
    }
    return { ok: true, data: json };
  } catch (e) {
    return { ok: false, status: 0, error: e instanceof Error ? e.message : String(e) };
  }
}

/** Codice OAuth → token utente di breve durata. Il segreto va nel corpo, non nell'URL. */
export async function exchangeMetaCode(code: string, redirectUri: string) {
  const body = new URLSearchParams({
    client_id: process.env.META_APP_ID || "",
    client_secret: process.env.META_APP_SECRET || "",
    redirect_uri: redirectUri,
    code,
  });
  return graph<{ access_token?: string; expires_in?: number }>("/oauth/access_token", {
    method: "POST",
    body,
  });
}

/** Token breve → token di lunga durata (circa 60 giorni). */
export async function exchangeLongLivedToken(shortToken: string) {
  const body = new URLSearchParams({
    grant_type: "fb_exchange_token",
    client_id: process.env.META_APP_ID || "",
    client_secret: process.env.META_APP_SECRET || "",
    fb_exchange_token: shortToken,
  });
  return graph<{ access_token?: string; expires_in?: number }>("/oauth/access_token", {
    method: "POST",
    body,
  });
}

/** Scambio completo: codice → token lungo, con scadenza ISO. */
export async function metaTokenFromCode(code: string, redirectUri: string, label: string) {
  if (!process.env.META_APP_ID || !process.env.META_APP_SECRET) {
    throw new Error(`${label}: META_APP_ID / META_APP_SECRET mancanti`);
  }
  const short = await exchangeMetaCode(code, redirectUri);
  if (!short.ok || !short.data.access_token) {
    throw new Error(`${label}: token exchange failed (${short.ok ? "no access_token" : short.error})`);
  }
  const long = await exchangeLongLivedToken(short.data.access_token);
  const token = long.ok && long.data.access_token ? long.data.access_token : short.data.access_token;
  const expiresIn = (long.ok ? long.data.expires_in : short.data.expires_in) ?? null;
  return {
    accessToken: token,
    expiresAt: expiresIn ? new Date(Date.now() + expiresIn * 1000).toISOString() : null,
  };
}

/**
 * Account WhatsApp Business e numero di telefono autorizzati dal merchant.
 * Gli id dei WABA arrivano dai `granular_scopes` del token.
 */
export async function discoverWhatsApp(token: string): Promise<{
  wabaId: string;
  phoneNumberId: string;
  displayPhone: string | null;
} | null> {
  const appToken = `${process.env.META_APP_ID}|${process.env.META_APP_SECRET}`;
  const debug = await graph<{
    data?: { granular_scopes?: Array<{ scope: string; target_ids?: string[] }> };
  }>(`/debug_token?input_token=${encodeURIComponent(token)}&access_token=${encodeURIComponent(appToken)}`);
  if (!debug.ok) return null;
  const wabaId = debug.data.data?.granular_scopes?.find((s) => s.scope === "whatsapp_business_management")
    ?.target_ids?.[0];
  if (!wabaId) return null;
  const phones = await graph<{ data?: Array<{ id: string; display_phone_number?: string }> }>(
    `/${wabaId}/phone_numbers?fields=id,display_phone_number`,
    { token },
  );
  const phone = phones.ok ? phones.data.data?.[0] : undefined;
  if (!phone) return null;
  return { wabaId, phoneNumberId: phone.id, displayPhone: phone.display_phone_number ?? null };
}

/** Account Instagram professionale collegato a una Pagina Facebook del merchant. */
export async function discoverInstagram(token: string): Promise<{
  igUserId: string;
  username: string | null;
  pageId: string;
} | null> {
  const pages = await graph<{
    data?: Array<{ id: string; instagram_business_account?: { id: string; username?: string } }>;
  }>(`/me/accounts?fields=id,instagram_business_account{id,username}`, { token });
  if (!pages.ok) return null;
  const page = pages.data.data?.find((p) => p.instagram_business_account?.id);
  if (!page?.instagram_business_account) return null;
  return {
    igUserId: page.instagram_business_account.id,
    username: page.instagram_business_account.username ?? null,
    pageId: page.id,
  };
}

/** Numero in formato E.164 senza "+" né spazi, come lo vuole la Cloud API. */
export function normalizeWhatsAppNumber(raw: string): string | null {
  const digits = raw.replace(/[^\d]/g, "");
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export async function whatsappSendText(token: string, phoneNumberId: string, to: string, text: string) {
  return graph<{ messages?: Array<{ id: string }> }>(`/${phoneNumberId}/messages`, {
    method: "POST",
    token,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      recipient_type: "individual",
      to,
      type: "text",
      text: { preview_url: false, body: text },
    }),
  });
}

export type InstagramComment = { id: string; text: string; username: string | null; timestamp: string; postId: string };

export async function instagramRecentComments(token: string, igUserId: string, posts = 5): Promise<GraphResult<InstagramComment[]>> {
  const media = await graph<{
    data?: Array<{
      id: string;
      comments?: { data?: Array<{ id: string; text?: string; username?: string; timestamp?: string }> };
    }>;
  }>(
    `/${igUserId}/media?limit=${Math.min(Math.max(posts, 1), 20)}&fields=id,comments.limit(20){id,text,username,timestamp}`,
    { token },
  );
  if (!media.ok) return media;
  const out: InstagramComment[] = [];
  for (const m of media.data.data ?? []) {
    for (const c of m.comments?.data ?? []) {
      out.push({ id: c.id, text: c.text ?? "", username: c.username ?? null, timestamp: c.timestamp ?? "", postId: m.id });
    }
  }
  return { ok: true, data: out };
}

export async function instagramReplyComment(token: string, commentId: string, message: string) {
  const body = new URLSearchParams({ message });
  return graph<{ id?: string }>(`/${encodeURIComponent(commentId)}/replies`, { method: "POST", token, body });
}
