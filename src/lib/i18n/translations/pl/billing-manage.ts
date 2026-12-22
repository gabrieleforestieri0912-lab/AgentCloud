import type { BillingManageCopy } from "../../billing-manage";

const copy: BillingManageCopy = {
  cancel: "Anuluj z końcem okresu",
  cancelConfirmHint: "Pozostaje aktywna do końca opłaconego okresu, a potem się nie odnowi.",
  resume: "Włącz odnawianie ponownie",
  endsOn: "Anulowana: aktywna do {date}",
  renewsOn: "Odnowienie {date}",
  expired: "Wygasła",
  expiredOn: "Wygasła {date}, odnowienie niepotwierdzone",
  notices: {
    portal_unavailable: "Portal płatności jest teraz niedostępny dla Twojego konta. Nadal możesz anulować poniżej: agent pozostanie aktywny do końca opłaconego okresu.",
    cancelled: "Anulowanie zapisane. Agent pozostanie aktywny do końca opłaconego okresu, a subskrypcja się nie odnowi.",
    resumed: "Odnawianie zostało ponownie włączone. Twoja subskrypcja trwa bez zmian.",
    cancel_error: "Anulowanie nie powiodło się. Spróbuj ponownie za kilka minut lub skontaktuj się z pomocą.",
    cancel_unsupported: "Tą subskrypcją zarządzasz na swoim koncie PayPal.",
    has_plan: "Masz już aktywny plan: zmień go przyciskami poniżej, aby nie płacić za dwie subskrypcje.",
    plan_changed: "Plan zaktualizowany. Agenci w cenie planu są już aktywni.",
  },
};

export default copy;
