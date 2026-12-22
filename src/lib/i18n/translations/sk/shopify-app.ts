import type { ShopifyAppContent } from "../../shopifyApp";

const copy: ShopifyAppContent = {
  metaTitle: "Pripoj svoj obchod Shopify",
  metaDescription:
    "Panel AgentCloud priamo v administrácii Shopify: over obchod pomocou tokenu relácie a zapni widget vo svojej téme.",
  badge: "Aplikácia Shopify",
  title: "AgentCloud pre tvoj obchod Shopify",
  subtitle:
    "Obchod overujeme tokenom relácie, ktorý podpísal Shopify, takže aplikácia koná v tvojom mene a ty nezdieľaš heslá ani tokeny.",
  checking: "Overuje sa obchod…",
  verifiedTitle: "Obchod je overený",
  verifiedText: "Obchod sme overili tokenom relácie, ktorý Shopify vydal pre túto reláciu.",
  shopLabel: "Obchod",
  userLabel: "Používateľ Shopify",
  scopeLabel: "Udelené oprávnenia",
  errorTitle: "Overenie zlyhalo",
  errorText:
    "Obchod sa nepodarilo overiť. Načítaj stránku znova z administrácie Shopify; ak problém pretrváva, skontroluj, či je aplikácia nainštalovaná.",
  notEmbeddedTitle: "Táto stránka patrí do Shopify",
  notEmbeddedText:
    "Stav svojho obchodu uvidíš, keď ju otvoríš z administrácie Shopify (Themes → Customize → App embeds → AgentCloud).",
  openSite: "Prejsť na web",
  stepsTitle: "Zapni widget vo svojej téme",
  steps: [
    "Otvor Online Store → Themes → Customize",
    "V časti „App embeds“ vyber AgentCloud a zapni blok",
    "Ulož tému: widget sa zobrazí v obchode",
  ],
  ctaConnect: "Pripojiť účet AgentCloud",
  ctaDashboard: "Prejsť na panel",
  securityNote:
    "Požiadavky aplikácie obsahujú token relácie Shopify (HS256) a overujú sa na serveri.",
};

export default copy;
