import type { BillingManageCopy } from "../../billing-manage";

const copy: BillingManageCopy = {
  cancel: "Lemondás az időszak végén",
  cancelConfirmHint: "A már kifizetett időszak végéig aktív marad, utána nem újul meg.",
  resume: "Megújítás visszakapcsolása",
  endsOn: "Lemondva · aktív eddig: {date}",
  renewsOn: "Megújul: {date}",
  expired: "Lejárt",
  expiredOn: "Lejárt: {date}, a megújítás nincs megerősítve",
  notices: {
    portal_unavailable: "A fizetési portál jelenleg nem érhető el a fiókodhoz. Alább továbbra is lemondhatod az előfizetést: az ügynök a kifizetett időszak végéig aktív marad.",
    cancelled: "A lemondást elmentettük. Az ügynök a kifizetett időszak végéig aktív marad, és nem újul meg.",
    resumed: "A megújítást visszakapcsoltuk. Az előfizetésed változatlanul folytatódik.",
    cancel_error: "A lemondás nem sikerült. Próbáld újra néhány perc múlva, vagy írj az ügyfélszolgálatnak.",
    cancel_unsupported: "Ezt az előfizetést a PayPal-fiókodban kezelheted.",
    has_plan: "Már van aktív csomagod: az alábbi gombokkal módosítsd, hogy soha ne fizess két előfizetésért.",
    plan_changed: "A csomag frissült. A benne foglalt ügynökök már aktívak.",
  },
};

export default copy;
