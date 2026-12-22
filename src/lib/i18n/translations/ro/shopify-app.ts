import type { ShopifyAppContent } from "../../shopifyApp";

const copy: ShopifyAppContent = {
  metaTitle: "Conectează-ți magazinul Shopify",
  metaDescription:
    "Panoul AgentCloud din administrarea Shopify: verifică magazinul cu tokenul de sesiune și activează widgetul în tema ta.",
  badge: "Aplicație Shopify",
  title: "AgentCloud pentru magazinul tău Shopify",
  subtitle:
    "Verificăm magazinul cu tokenul de sesiune semnat de Shopify, astfel că aplicația acționează în numele tău fără să ne dai parole sau tokeni.",
  checking: "Se verifică magazinul…",
  verifiedTitle: "Magazin verificat",
  verifiedText:
    "Magazinul a fost autentificat cu tokenul emis de Shopify pentru această sesiune.",
  shopLabel: "Magazin",
  userLabel: "Utilizator Shopify",
  scopeLabel: "Permisiuni acordate",
  errorTitle: "Verificarea a eșuat",
  errorText:
    "Magazinul nu a putut fi verificat. Reîncarcă pagina din administrarea Shopify; dacă problema persistă, verifică dacă aplicația este instalată.",
  notEmbeddedTitle: "Această pagină se deschide în Shopify",
  notEmbeddedText:
    "Deschide-o din administrarea Shopify (Teme → Personalizează → Integrări de aplicații (Themes → Customize → App embeds) → AgentCloud) ca să vezi starea magazinului tău.",
  openSite: "Mergi la site",
  stepsTitle: "Activează integrarea în tema ta",
  steps: [
    "Deschide Magazin online → Teme → Personalizează (Online Store → Themes → Customize)",
    "La „Integrări de aplicații” (App embeds), alege AgentCloud și activează blocul",
    "Salvează tema: widgetul apare în magazin",
  ],
  ctaConnect: "Conectează-ți contul AgentCloud",
  ctaDashboard: "Mergi la panou",
  securityNote:
    "Cererile aplicației conțin tokenul de sesiune Shopify (HS256) și sunt verificate pe server.",
};

export default copy;
