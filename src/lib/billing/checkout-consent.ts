import type Stripe from "stripe";
import type { Locale } from "@/lib/i18n/constants";

/**
 * Consenso ai Termini dentro Stripe Checkout, uguale per ogni percorso di
 * acquisto (agente singolo, carrello, piani): il pulsante di pagamento resta
 * disattivato finché la casella non è spuntata.
 *
 * Il testo chiede l'avvio immediato del servizio e ricorda i 14 giorni di
 * recesso con rimborso completo (Politica di Rimborso, sezione 1).
 *
 * Prerequisito: `consent_collection.terms_of_service` richiede l'URL dei
 * Termini impostato nella dashboard Stripe (Impostazioni → Dettagli pubblici),
 * altrimenti la creazione della sessione fallisce.
 */

type ConsentFields = Pick<
  Stripe.Checkout.SessionCreateParams,
  "consent_collection" | "custom_text"
>;

const MESSAGES: Partial<Record<Locale, (terms: string, refunds: string) => string>> = {
  it: (terms, refunds) =>
    `Accetto i [Termini di Servizio](${terms}) e la [Politica di Rimborso](${refunds}) e chiedo che il servizio parta subito. Posso recedere entro 14 giorni con rimborso completo. L'abbonamento si rinnova automaticamente finché non lo annullo.`,
  en: (terms, refunds) =>
    `I accept the [Terms of Service](${terms}) and the [Refund Policy](${refunds}) and ask for the service to start right away. I can withdraw within 14 days for a full refund. The subscription renews automatically until I cancel it.`,
  es: (terms, refunds) =>
    `Acepto los [Términos del Servicio](${terms}) y la [Política de Reembolso](${refunds}) y solicito que el servicio empiece de inmediato. Puedo desistir en 14 días con reembolso completo. La suscripción se renueva automáticamente hasta que la cancele.`,
  de: (terms, refunds) =>
    `Ich akzeptiere die [Nutzungsbedingungen](${terms}) und die [Rückerstattungsrichtlinie](${refunds}) und verlange, dass der Dienst sofort beginnt. Ich kann innerhalb von 14 Tagen mit voller Rückerstattung widerrufen. Das Abonnement verlängert sich automatisch, bis ich es kündige.`,
  fr: (terms, refunds) =>
    `J'accepte les [Conditions d'utilisation](${terms}) et la [Politique de remboursement](${refunds}) et je demande que le service commence immédiatement. Je peux me rétracter sous 14 jours avec remboursement intégral. L'abonnement se renouvelle automatiquement jusqu'à ce que je l'annule.`,
};

export function checkoutConsent(baseUrl: string, locale: Locale): ConsentFields {
  const message = (MESSAGES[locale] ?? MESSAGES.en!)(`${baseUrl}/terms`, `${baseUrl}/refunds`);
  return {
    consent_collection: { terms_of_service: "required" },
    custom_text: { terms_of_service_acceptance: { message } },
  };
}
