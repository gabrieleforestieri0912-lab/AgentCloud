/**
 * Pagine prototipo (Operations, Piano proposto, Audit log): ancora senza
 * dati veri, quindi nascoste in produzione. In sviluppo restano visibili per
 * lavorarci; quando una è pronta, la sua page.tsx smette di usare questo
 * controllo e la pagina entra nel menu.
 */
export function prototypePagesEnabled(): boolean {
  return process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_SHOW_PROTOTYPES === "1";
}
