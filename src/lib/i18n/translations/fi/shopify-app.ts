import type { ShopifyAppContent } from "../../shopifyApp";

const copy: ShopifyAppContent = {
  metaTitle: "Yhdistä Shopify-kauppasi",
  metaDescription:
    "AgentCloud-paneeli Shopifyn hallinnassa: vahvista kauppa istuntotokenilla ja ota widget käyttöön teemassasi.",
  badge: "Shopify-sovellus",
  title: "AgentCloud Shopify-kaupallesi",
  subtitle:
    "Vahvistamme kaupan Shopifyn allekirjoittamalla istuntotokenilla, joten sovellus toimii puolestasi ilman, että jaat salasanoja tai tokeneita.",
  checking: "Vahvistetaan kauppaa…",
  verifiedTitle: "Kauppa vahvistettu",
  verifiedText: "Kauppa tunnistettiin Shopifyn tätä istuntoa varten myöntämällä istuntotokenilla.",
  shopLabel: "Kauppa",
  userLabel: "Shopify-käyttäjä",
  scopeLabel: "Myönnetyt käyttöoikeudet",
  errorTitle: "Vahvistus epäonnistui",
  errorText:
    "Kauppaa ei voitu vahvistaa. Lataa sivu uudelleen Shopifyn hallinnasta. Jos ongelma jatkuu, tarkista, että sovellus on asennettu.",
  notEmbeddedTitle: "Tämä sivu toimii Shopifyn sisällä",
  notEmbeddedText:
    "Avaa se Shopifyn hallinnasta (Teemat → Mukauta → Sovellusupotukset (Themes → Customize → App embeds) → AgentCloud), niin näet kauppasi tilan.",
  openSite: "Siirry sivustolle",
  stepsTitle: "Ota upotus käyttöön teemassasi",
  steps: [
    "Avaa Verkkokauppa → Teemat → Mukauta (Online Store → Themes → Customize)",
    "Valitse ”Sovellusupotukset”-kohdasta (App embeds) AgentCloud ja ota lohko käyttöön",
    "Tallenna teema: widget ilmestyy kauppaan",
  ],
  ctaConnect: "Yhdistä AgentCloud-tilisi",
  ctaDashboard: "Siirry hallintapaneeliin",
  securityNote:
    "Sovelluksen pyynnöissä kulkee Shopifyn istuntotoken (HS256), ja ne vahvistetaan palvelimella.",
};

export default copy;
