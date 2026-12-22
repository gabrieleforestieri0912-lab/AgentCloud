/**
 * Testi della disdetta a fine periodo e degli esiti del portale di
 * fatturazione nella pagina Abbonamenti.
 * Modulo a parte come ./chat-tools: lingue core complete, le altre in inglese.
 */

import zh from "./translations/zh/billing-manage";
import ja from "./translations/ja/billing-manage";
import ru from "./translations/ru/billing-manage";
import fi from "./translations/fi/billing-manage";
import ro from "./translations/ro/billing-manage";
import hu from "./translations/hu/billing-manage";
import ar from "./translations/ar/billing-manage";
import sk from "./translations/sk/billing-manage";
import pl from "./translations/pl/billing-manage";
import el from "./translations/el/billing-manage";

export type BillingManageCopy = {
  cancel: string;
  cancelConfirmHint: string;
  resume: string;
  endsOn: string;
  renewsOn: string;
  expired: string;
  expiredOn: string;
  notices: {
    portal_unavailable: string;
    cancelled: string;
    resumed: string;
    cancel_error: string;
    cancel_unsupported: string;
    has_plan: string;
    plan_changed: string;
  };
};

const it: BillingManageCopy = {
  cancel: "Disdici a fine periodo",
  cancelConfirmHint: "Resta attivo fino alla fine del periodo già pagato, poi non si rinnova.",
  resume: "Riattiva il rinnovo",
  endsOn: "Disdetto: attivo fino al {date}",
  renewsOn: "Si rinnova il {date}",
  expired: "Scaduto",
  expiredOn: "Scaduto il {date}, rinnovo non confermato",
  notices: {
    portal_unavailable: "Il portale di pagamento non è disponibile per il tuo account in questo momento. Puoi comunque disdire qui sotto: l'agente resta attivo fino alla fine del periodo pagato.",
    cancelled: "Disdetta registrata. L'agente resta attivo fino alla fine del periodo pagato e non verrà rinnovato.",
    resumed: "Rinnovo riattivato. L'abbonamento continua normalmente.",
    cancel_error: "La disdetta non è andata a buon fine. Riprova tra qualche minuto o scrivi al supporto.",
    cancel_unsupported: "Questo abbonamento si gestisce dal tuo account PayPal.",
    has_plan: "Hai già un piano attivo: per cambiarlo usa i pulsanti qui sotto, così non paghi due abbonamenti.",
    plan_changed: "Piano aggiornato. Gli agenti inclusi sono già attivi.",
  },
};

const en: BillingManageCopy = {
  cancel: "Cancel at period end",
  cancelConfirmHint: "Stays active until the end of the period you've paid for, then doesn't renew.",
  resume: "Turn renewal back on",
  endsOn: "Cancelled: active until {date}",
  renewsOn: "Renews on {date}",
  expired: "Expired",
  expiredOn: "Expired on {date}, renewal not confirmed",
  notices: {
    portal_unavailable: "The payment portal isn't available for your account right now. You can still cancel below: the agent stays active until the end of the paid period.",
    cancelled: "Cancellation saved. The agent stays active until the end of the paid period and won't renew.",
    resumed: "Renewal turned back on. Your subscription continues as normal.",
    cancel_error: "The cancellation didn't go through. Try again in a few minutes or contact support.",
    cancel_unsupported: "This subscription is managed from your PayPal account.",
    has_plan: "You already have an active plan: change it with the buttons below so you never pay for two subscriptions.",
    plan_changed: "Plan updated. The included agents are already active.",
  },
};

const es: BillingManageCopy = {
  cancel: "Cancelar al final del periodo",
  cancelConfirmHint: "Sigue activo hasta el final del periodo ya pagado y después no se renueva.",
  resume: "Reactivar la renovación",
  endsOn: "Cancelado: activo hasta el {date}",
  renewsOn: "Se renueva el {date}",
  expired: "Caducado",
  expiredOn: "Caducó el {date}, renovación sin confirmar",
  notices: {
    portal_unavailable: "El portal de pago no está disponible para tu cuenta en este momento. Puedes cancelar aquí abajo: el agente sigue activo hasta el final del periodo pagado.",
    cancelled: "Cancelación registrada. El agente sigue activo hasta el final del periodo pagado y no se renovará.",
    resumed: "Renovación reactivada. Tu suscripción continúa con normalidad.",
    cancel_error: "La cancelación no se ha completado. Inténtalo de nuevo en unos minutos o escribe a soporte.",
    cancel_unsupported: "Esta suscripción se gestiona desde tu cuenta de PayPal.",
    has_plan: "Ya tienes un plan activo: cámbialo con los botones de abajo para no pagar dos suscripciones.",
    plan_changed: "Plan actualizado. Los agentes incluidos ya están activos.",
  },
};

const de: BillingManageCopy = {
  cancel: "Zum Periodenende kündigen",
  cancelConfirmHint: "Bleibt bis zum Ende des bezahlten Zeitraums aktiv und verlängert sich dann nicht.",
  resume: "Verlängerung wieder aktivieren",
  endsOn: "Gekündigt: aktiv bis {date}",
  renewsOn: "Verlängert sich am {date}",
  expired: "Abgelaufen",
  expiredOn: "Abgelaufen am {date}, Verlängerung nicht bestätigt",
  notices: {
    portal_unavailable: "Das Zahlungsportal ist für dein Konto gerade nicht verfügbar. Du kannst unten trotzdem kündigen: Der Agent bleibt bis zum Ende des bezahlten Zeitraums aktiv.",
    cancelled: "Kündigung gespeichert. Der Agent bleibt bis zum Ende des bezahlten Zeitraums aktiv und verlängert sich nicht.",
    resumed: "Verlängerung wieder aktiviert. Dein Abo läuft normal weiter.",
    cancel_error: "Die Kündigung hat nicht geklappt. Versuche es in ein paar Minuten erneut oder schreib dem Support.",
    cancel_unsupported: "Dieses Abo verwaltest du in deinem PayPal-Konto.",
    has_plan: "Du hast bereits einen aktiven Plan: Ändere ihn mit den Schaltflächen unten, damit du nie zwei Abos bezahlst.",
    plan_changed: "Plan aktualisiert. Die enthaltenen Agenten sind bereits aktiv.",
  },
};

const fr: BillingManageCopy = {
  cancel: "Résilier en fin de période",
  cancelConfirmHint: "Reste actif jusqu'à la fin de la période déjà payée, puis ne se renouvelle pas.",
  resume: "Réactiver le renouvellement",
  endsOn: "Résilié : actif jusqu'au {date}",
  renewsOn: "Se renouvelle le {date}",
  expired: "Expiré",
  expiredOn: "Expiré le {date}, renouvellement non confirmé",
  notices: {
    portal_unavailable: "Le portail de paiement n'est pas disponible pour ton compte pour le moment. Tu peux quand même résilier ci-dessous : l'agent reste actif jusqu'à la fin de la période payée.",
    cancelled: "Résiliation enregistrée. L'agent reste actif jusqu'à la fin de la période payée et ne sera pas renouvelé.",
    resumed: "Renouvellement réactivé. Ton abonnement continue normalement.",
    cancel_error: "La résiliation n'a pas abouti. Réessaie dans quelques minutes ou contacte le support.",
    cancel_unsupported: "Cet abonnement se gère depuis ton compte PayPal.",
    has_plan: "Vous avez déjà un plan actif : changez-le avec les boutons ci-dessous pour ne jamais payer deux abonnements.",
    plan_changed: "Plan mis à jour. Les agents inclus sont déjà actifs.",
  },
};

const COPY: Record<string, BillingManageCopy> = {
  it,
  en,
  es,
  de,
  fr,
  zh,
  ja,
  ru,
  fi,
  ro,
  hu,
  ar,
  sk,
  pl,
  el,
};

export function billingManageCopy(locale: string): BillingManageCopy {
  return COPY[locale] ?? en;
}

export type BillingNotice = keyof BillingManageCopy["notices"];

export function isBillingNotice(value: string | undefined): value is BillingNotice {
  return Boolean(value && value in en.notices);
}
