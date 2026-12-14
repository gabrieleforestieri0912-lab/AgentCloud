/**
 * Regole di sicurezza del browser dell'agente: funzioni pure, senza Electron,
 * così si testano da sole (src/lib/browser-policy.test.ts).
 *
 * Decidono QUANDO fermare l'agente e chiedere all'utente; la domanda vera e
 * propria la fa il main con una finestra di sistema (browser.ts).
 */

/** Host di un URL http(s), in minuscolo; `null` per ogni altro schema. */
export function hostOf(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

/**
 * Normalizza quello che l'agente (o l'utente nella barra) scrive come URL:
 * "example.com" diventa https://example.com. Schemi diversi da http(s)
 * (file:, javascript:, chrome:…) vengono rifiutati: `null`.
 */
export function normalizeUrl(raw: string): string | null {
  const value = raw.trim();
  if (!value) return null;
  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  return hostOf(withScheme) ? new URL(withScheme).toString() : null;
}

// Banche, pagamenti, exchange, fisco: ogni navigazione chiede conferma.
const CRITICAL_HOST =
  /(^|\.)(paypal|stripe|revolut|n26|wise|satispay|nexi|klarna|unicredit|intesasanpaolo|poste|bancoposta|fineco|bnl|mediolanum|ing|hype|bunq|chase|bankofamerica|wellsfargo|hsbc|barclays|santander|bbva|coinbase|binance|kraken|agenziaentrate|inps)\.[a-z.]+$|bank|banca|banco|bancari/;

export function isCriticalHost(host: string): boolean {
  return CRITICAL_HOST.test(host);
}

/** Descrizione dell'elemento su cui l'agente sta per agire (dalla pagina). */
export type TargetInfo = {
  tag: string;
  type: string;
  text: string;
  /** Il clic (o l'Invio) invia un modulo. */
  submits: boolean;
  /** Il modulo contiene password, carta, IBAN o simili. */
  sensitiveForm: boolean;
};

const RISKY_WORDS =
  /\b(pay|pagare|paga|payment|pagamento|buy|compra|acquista|purchase|checkout|cassa|order|ordina|ordine|subscribe|abbonati|delete|elimina|cancella|remove|rimuovi|transfer|bonifico|invia denaro|send money|withdraw|preleva|confirm|conferma)\b/i;

/**
 * Motivo per cui un'azione va approvata dall'utente, o `null` se può
 * procedere: invio di moduli sensibili, pagamenti, eliminazioni.
 */
export function criticalActionReason(target: TargetInfo): string | null {
  if (target.submits && target.sensitiveForm) return "sends a form with sensitive data";
  const label = target.text.slice(0, 200);
  if (RISKY_WORDS.test(label)) return `the button "${label.trim().slice(0, 60)}" may pay, delete or confirm something`;
  return null;
}
