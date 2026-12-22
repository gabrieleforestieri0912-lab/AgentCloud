import type { BillingManageCopy } from "../../billing-manage";

const copy: BillingManageCopy = {
  cancel: "Zrušiť ku koncu obdobia",
  cancelConfirmHint: "Zostane aktívne do konca zaplateného obdobia a potom sa neobnoví.",
  resume: "Znova zapnúť obnovovanie",
  endsOn: "Zrušené: aktívne do {date}",
  renewsOn: "Obnoví sa {date}",
  expired: "Vypršalo",
  expiredOn: "Vypršalo {date}, obnovenie nie je potvrdené",
  notices: {
    portal_unavailable:
      "Platobný portál momentálne nie je pre tvoj účet dostupný. Predplatné môžeš zrušiť aj nižšie: agent zostane aktívny do konca zaplateného obdobia.",
    cancelled: "Zrušenie je uložené. Agent zostane aktívny do konca zaplateného obdobia a predplatné sa neobnoví.",
    resumed: "Obnovovanie je znova zapnuté. Predplatné pokračuje ako doteraz.",
    cancel_error: "Zrušenie sa nepodarilo. Skús to znova o pár minút alebo kontaktuj podporu.",
    cancel_unsupported: "Toto predplatné sa spravuje v tvojom účte PayPal.",
    has_plan: "Už máš aktívny plán: zmeň ho tlačidlami nižšie, nebudeš tak platiť dve predplatné naraz.",
    plan_changed: "Plán je aktualizovaný. Zahrnutí agenti sú už aktívni.",
  },
};

export default copy;
