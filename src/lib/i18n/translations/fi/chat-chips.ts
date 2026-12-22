import type { ChatChip } from "../../chat-chips";

const copy: ChatChip[] = [
  {
    label: "Luo verkkosivustoni",
    prompt:
      "Luo yritykselleni laskeutumissivu: [mitä teet, kenelle, paikkakunta tai verkossa]. Haluan palveluosion, suuntaa antavat hinnat ja yhteydenottolomakkeen.",
  },
  {
    label: "Arvioi verkkosivustoni",
    prompt:
      "Arvioi verkkosivustoni [sivuston osoite]: kerro, mikä jää epäselväksi ensikertalaiselle, mitä puuttuu, jotta minuun otettaisiin yhteyttä, ja mitkä 5 muutosta kannattaa tehdä heti.",
  },
  {
    label: "Ideoita yritykselleni",
    prompt:
      "Minulla on [yrityksen tyyppi], ja toimin pääosin verkossa. Anna 5 konkreettista ideaa uusien asiakkaiden löytämiseen tässä kuussa sekä ensimmäinen askel jokaiseen.",
  },
  {
    label: "Vastaa asiakkaille",
    prompt:
      "Auta minua vastaamaan asiakkaille nopeammin: kirjoita vastaukset 5 kysymykseen, joita minulta useimmin kysytään aiheesta [yrityksesi], ystävälliseen ja suoraan sävyyn.",
  },
  {
    label: "30 päivän markkinointisuunnitelma",
    prompt:
      "Laadi 30 päivän markkinointisuunnitelma: [yrityksesi]. Sisällytä kanavat, viikkotavoitteet ja suuntaa antava budjetti.",
  },
];

export default copy;
