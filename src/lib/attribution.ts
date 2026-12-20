/**
 * Provenienza di chi si registra: da quale canale arriva ogni nuovo account.
 *
 * Senza cookie (un cookie legato all'account richiederebbe il consenso ai
 * cookie statistici). Due fonti, salvate sull'utente in
 * `app_metadata.signup_source` (lo scrive solo il server, e l'accesso con
 * Google non lo riscrive):
 *
 * 1. Browser interno di un social al momento della registrazione: l'user
 *    agent di Instagram, TikTok, Facebook… arriva comunque al server.
 * 2. Altrimenti, una domanda in chat nei primi giorni: "Come ci hai
 *    conosciuto?", una risposta tra quelle in `SIGNUP_SOURCES`.
 *
 * Puro (niente DB, niente DOM).
 */

/** Oltre questa età dell'account la domanda non si fa più. */
export const ATTRIBUTION_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

/** Risposte possibili alla domanda, nell'ordine mostrato. */
export const SIGNUP_SOURCES = [
  "youtube",
  "tiktok",
  "instagram",
  "x",
  "reddit",
  "facebook",
  "linkedin",
  "google",
  "ai_assistant",
  "friend",
  "other",
] as const;
export type SignupSourceId = (typeof SIGNUP_SOURCES)[number];

export type SignupSource = {
  source: SignupSourceId;
  /** Come l'abbiamo saputo: dal browser dell'app o chiedendolo. */
  method: "in_app_browser" | "asked";
  at: string;
};

export function isSignupSourceId(value: unknown): value is SignupSourceId {
  return typeof value === "string" && (SIGNUP_SOURCES as readonly string[]).includes(value);
}

/** Browser interni delle app social. L'ordine conta: il primo che combacia vince. */
const IN_APP_SOURCES: [RegExp, SignupSourceId][] = [
  [/Instagram/i, "instagram"],
  [/musical_ly|BytedanceWebview|TikTok/i, "tiktok"],
  [/FBAN|FBAV|FB_IAB/i, "facebook"],
  [/LinkedInApp/i, "linkedin"],
  [/Twitter/i, "x"],
  [/Reddit/i, "reddit"],
];

/** Canale dal browser interno di un'app social, o null in un browser normale. */
export function sourceFromUserAgent(userAgent: string | null | undefined): SignupSourceId | null {
  if (!userAgent) return null;
  for (const [re, name] of IN_APP_SOURCES) if (re.test(userAgent)) return name;
  return null;
}

/** Provenienza già salvata sull'utente, se valida. */
export function storedSignupSource(appMetadata: Record<string, unknown> | null | undefined): SignupSource | null {
  const raw = appMetadata?.signup_source as Partial<SignupSource> | undefined;
  return raw && isSignupSourceId(raw.source) ? (raw as SignupSource) : null;
}

/** Va fatta la domanda? Solo ad account nuovi senza provenienza né rifiuto. */
export function shouldAskSignupSource(user: {
  created_at?: string | null;
  app_metadata?: Record<string, unknown> | null;
}, now = Date.now()): boolean {
  if (storedSignupSource(user.app_metadata)) return false;
  if (user.app_metadata?.signup_source_skipped) return false;
  const created = Date.parse(user.created_at ?? "");
  return Number.isFinite(created) && now - created <= ATTRIBUTION_WINDOW_MS;
}

/** Conteggio delle registrazioni per canale nel periodo, dal più frequente. */
export function countBySource(
  users: { created_at: string; app_metadata?: Record<string, unknown> | null }[],
  since: Date,
): { source: SignupSourceId | "unknown"; signups: number }[] {
  const counts = new Map<SignupSourceId | "unknown", number>();
  for (const u of users) {
    if (Date.parse(u.created_at) < since.getTime()) continue;
    const key = storedSignupSource(u.app_metadata)?.source ?? "unknown";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([source, signups]) => ({ source, signups }))
    .sort((a, b) => b.signups - a.signups || a.source.localeCompare(b.source));
}
