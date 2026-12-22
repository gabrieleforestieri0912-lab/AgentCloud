import type { BillingManageCopy } from "../../billing-manage";

const copy: BillingManageCopy = {
  cancel: "Peruuta kauden päättyessä",
  cancelConfirmHint: "Pysyy aktiivisena maksetun kauden loppuun eikä uusiudu sen jälkeen.",
  resume: "Ota uusiutuminen takaisin käyttöön",
  endsOn: "Peruutettu: aktiivinen {date} asti",
  renewsOn: "Uusiutuu {date}",
  expired: "Vanhentunut",
  expiredOn: "Vanhentui {date}, uusimista ei vahvistettu",
  notices: {
    portal_unavailable:
      "Maksuportaali ei ole juuri nyt käytettävissä tililläsi. Voit silti peruuttaa alla: agentti pysyy aktiivisena maksetun kauden loppuun.",
    cancelled: "Peruutus tallennettu. Agentti pysyy aktiivisena maksetun kauden loppuun eikä uusiudu.",
    resumed: "Uusiutuminen on taas käytössä. Tilauksesi jatkuu normaalisti.",
    cancel_error: "Peruutus ei onnistunut. Yritä uudelleen muutaman minuutin kuluttua tai ota yhteyttä tukeen.",
    cancel_unsupported: "Tätä tilausta hallitaan PayPal-tililläsi.",
    has_plan:
      "Sinulla on jo aktiivinen paketti: vaihda sitä alla olevilla painikkeilla, niin et maksa kahdesta tilauksesta.",
    plan_changed: "Paketti päivitetty. Siihen sisältyvät agentit ovat jo aktiivisia.",
  },
};

export default copy;
