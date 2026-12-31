/* eslint-disable @typescript-eslint/no-unused-vars -- usate come globali dal service worker e dal pannello */
// Quando l'agente deve fermarsi e chiedere all'utente prima di agire su una pagina.
// Copia di desktop/src/main/browser-policy.ts, più severa: qui la pagina è quella
// dell'utente, con i suoi accessi, quindi chiede anche prima di inviare e pubblicare.
// Il test src/lib/browser-policy.test.ts fallisce se chiede meno del desktop.

function pageHost(url) {
  try {
    const u = new URL(url);
    return u.protocol === "http:" || u.protocol === "https:" ? u.hostname.toLowerCase().replace(/^www\./, "") : null;
  } catch {
    return null;
  }
}

/** "example.com" diventa https://example.com; ogni schema diverso da http(s) è rifiutato. */
function pageUrl(raw) {
  const value = String(raw || "").trim();
  if (!value) return null;
  const full = /^[a-z][a-z0-9+.-]*:/i.test(value) ? value : `https://${value}`;
  return pageHost(full) ? new URL(full).toString() : null;
}

const CRITICAL_HOST =
  /(^|\.)(paypal|stripe|revolut|n26|wise|satispay|nexi|klarna|unicredit|intesasanpaolo|poste|bancoposta|fineco|bnl|mediolanum|ing|hype|bunq|chase|bankofamerica|wellsfargo|hsbc|barclays|santander|bbva|coinbase|binance|kraken|agenziaentrate|inps)\.[a-z.]+$|bank|banca|banco|bancari/;

function isCriticalPageHost(host) {
  return CRITICAL_HOST.test(host);
}

const RISKY_WORDS =
  /\b(pay|pagare|paga|payment|pagamento|buy|compra|acquista|purchase|checkout|cassa|order|ordina|ordine|subscribe|abbonati|delete|elimina|cancella|remove|rimuovi|transfer|bonifico|invia denaro|send money|withdraw|preleva|confirm|conferma)\b/i;
const SENDING_WORDS = /\b(send|invia|publish|pubblica|post|submit|sign|firma)\b/i;

/** target: { tag, text, submits, sensitiveForm, enter, multiline } descritto dalla pagina. */
function needsPageApproval(target) {
  if (target.submits && target.sensitiveForm) return true;
  // Invio in un campo a più righe: nelle chat web spedisce il messaggio.
  if (target.enter && target.multiline) return true;
  const label = String(target.text || "").slice(0, 200);
  return RISKY_WORDS.test(label) || (target.tag !== "a" && SENDING_WORDS.test(label));
}
