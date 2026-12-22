import type { ShopifyAppContent } from "../../shopifyApp";

const copy: ShopifyAppContent = {
  metaTitle: "Połącz swój sklep Shopify",
  metaDescription:
    "Panel AgentCloud w panelu administracyjnym Shopify: zweryfikuj sklep tokenem sesji i włącz widżet w swoim motywie.",
  badge: "Aplikacja Shopify",
  title: "AgentCloud dla Twojego sklepu Shopify",
  subtitle:
    "Weryfikujemy sklep tokenem sesji podpisanym przez Shopify, dzięki czemu aplikacja działa w Twoim imieniu bez udostępniania haseł i tokenów.",
  checking: "Weryfikowanie sklepu…",
  verifiedTitle: "Sklep zweryfikowany",
  verifiedText:
    "Sklep został uwierzytelniony tokenem sesji wydanym przez Shopify na potrzeby tej sesji.",
  shopLabel: "Sklep",
  userLabel: "Użytkownik Shopify",
  scopeLabel: "Przyznane uprawnienia",
  errorTitle: "Weryfikacja nie powiodła się",
  errorText:
    "Nie udało się zweryfikować sklepu. Odśwież stronę w panelu administracyjnym Shopify, a jeśli problem nie zniknie, sprawdź, czy aplikacja jest zainstalowana.",
  notEmbeddedTitle: "Ta strona działa wewnątrz Shopify",
  notEmbeddedText:
    "Otwórz ją w panelu administracyjnym Shopify (Themes → Customize → App embeds → AgentCloud), aby zobaczyć status swojego sklepu.",
  openSite: "Przejdź do strony",
  stepsTitle: "Włącz osadzenie aplikacji w motywie",
  steps: [
    "Otwórz Online Store → Themes → Customize",
    "W sekcji „App embeds” wybierz AgentCloud i włącz blok",
    "Zapisz motyw: widżet pojawi się w sklepie",
  ],
  ctaConnect: "Połącz swoje konto AgentCloud",
  ctaDashboard: "Przejdź do panelu",
  securityNote:
    "Żądania aplikacji zawierają token sesji Shopify (HS256) i są weryfikowane po stronie serwera.",
};

export default copy;
