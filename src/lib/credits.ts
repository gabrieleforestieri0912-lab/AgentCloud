// Pesi crediti per azione (Fase 1 — provvisori, D6/D7). Solo tabella, nessun enforcement qui.

export type CreditAction = "message_handled" | "listing_created" | "report_generated" | "heavy_analysis";

export const CREDIT_WEIGHTS: Record<CreditAction, number> = {
  message_handled: 1,
  listing_created: 3,
  report_generated: 5,
  heavy_analysis: 10,
};

export function creditsFor(action: CreditAction): number {
  return CREDIT_WEIGHTS[action] ?? 1;
}