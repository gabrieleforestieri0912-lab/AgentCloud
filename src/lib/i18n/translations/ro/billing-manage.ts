import type { BillingManageCopy } from "../../billing-manage";

const copy: BillingManageCopy = {
  cancel: "Anulează la sfârșitul perioadei",
  cancelConfirmHint: "Rămâne activ până la sfârșitul perioadei plătite, apoi nu se mai reînnoiește.",
  resume: "Reactivează reînnoirea",
  endsOn: "Anulat: activ până pe {date}",
  renewsOn: "Se reînnoiește pe {date}",
  expired: "Expirat",
  expiredOn: "Expirat pe {date}, reînnoire neconfirmată",
  notices: {
    portal_unavailable: "Portalul de plăți nu este disponibil acum pentru contul tău. Poți totuși să anulezi mai jos: agentul rămâne activ până la sfârșitul perioadei plătite.",
    cancelled: "Anularea a fost salvată. Agentul rămâne activ până la sfârșitul perioadei plătite și nu se va reînnoi.",
    resumed: "Reînnoirea a fost reactivată. Abonamentul tău continuă normal.",
    cancel_error: "Anularea nu a reușit. Încearcă din nou în câteva minute sau contactează asistența.",
    cancel_unsupported: "Acest abonament se gestionează din contul tău PayPal.",
    has_plan: "Ai deja un plan activ: schimbă-l cu butoanele de mai jos, ca să nu plătești niciodată două abonamente.",
    plan_changed: "Planul a fost actualizat. Agenții incluși sunt deja activi.",
  },
};

export default copy;
