import type { IntegrationStepsCopy } from "../../integration-steps";

const copy: IntegrationStepsCopy = {
  title: "Agenttisi työskentelevät sovelluksissa, joita jo käytät.",
  steps: [
    { title: "Kauppasi", desc: "Tilaukset, tuotteet, varasto ja liikenne: agentit lukevat ja päivittävät Shopifyta tai WooCommercea." },
    { title: "Sähköposti ja asiakkaat", desc: "Ne vastaavat asiakkaille, palauttavat hylättyjä ostoskoreja ja pitävät CRM:n ajan tasalla, sinun luvallasi." },
    { title: "Kalenteri ja lomakkeet", desc: "Ne varaavat tapaamisia ja keräävät lomakepyynnöt ilman päällekkäisiä varauksia." },
    { title: "Dokumentit ja taulukot", desc: "Raportit, hinnastot ja tarjoukset päätyvät sinne, missä jo työskentelet: Google, Microsoft 365, Notion, Airtable." },
    { title: "Tiimi ja hälytykset", desc: "Ne pitävät tiimisi ajan tasalla Slackissa, avaavat tehtäviä projekteihisi ja ilmoittavat, kun tarvitaan päätös." },
  ],
  progress: "Vaihe {n}/5",
};

export default copy;
