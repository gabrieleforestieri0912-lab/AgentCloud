import type { IntegrationStepsCopy } from "../../integration-steps";

const copy: IntegrationStepsCopy = {
  title: "Az ügynökeid azokban az alkalmazásokban dolgoznak, amelyeket már használsz.",
  steps: [
    { title: "Az áruházad", desc: "Rendelések, termékek, készlet és forgalom: az ügynökök olvassák és frissítik a Shopifyt vagy a WooCommerce-t." },
    { title: "E-mail és ügyfelek", desc: "Válaszolnak az ügyfeleknek, visszahozzák az elhagyott kosarakat, és naprakészen tartják a CRM-et, a jóváhagyásoddal." },
    { title: "Naptár és űrlapok", desc: "Időpontokat foglalnak, és összegyűjtik az űrlapokon érkező kéréseket, dupla foglalás nélkül." },
    { title: "Dokumentumok és táblázatok", desc: "A jelentések, árlisták és árajánlatok oda kerülnek, ahol már dolgozol: Google, Microsoft 365, Notion, Airtable." },
    { title: "Csapat és értesítések", desc: "Tájékoztatják a csapatodat a Slacken, feladatokat nyitnak a projektjeidben, és szólnak, ha döntés kell." },
  ],
  progress: "{n}. lépés / 5",
};

export default copy;
