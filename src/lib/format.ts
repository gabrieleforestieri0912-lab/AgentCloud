// Formattazione prezzi unica per tutta l'app (Fase 1 — risolve B8).

export function formatPrice(amount: number, currency: string = "EUR"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}