import type { ShopifyAppContent } from "../../shopifyApp";

const copy: ShopifyAppContent = {
  metaTitle: "Csatlakoztasd a Shopify-áruházadat",
  metaDescription:
    "Az AgentCloud panel a Shopify adminfelületén: ellenőrizd az áruházat a munkamenet-tokennel, és kapcsold be a widgetet a témádban.",
  badge: "Shopify-alkalmazás",
  title: "AgentCloud a Shopify-áruházadhoz",
  subtitle:
    "Az áruházat a Shopify által aláírt munkamenet-tokennel ellenőrizzük, így az alkalmazás a nevedben dolgozik, és neked nem kell jelszót vagy tokent megosztanod.",
  checking: "Áruház ellenőrzése…",
  verifiedTitle: "Áruház ellenőrizve",
  verifiedText:
    "Az áruházat a Shopify által ehhez a munkamenethez kiadott tokennel hitelesítettük.",
  shopLabel: "Áruház",
  userLabel: "Shopify-felhasználó",
  scopeLabel: "Megadott engedélyek",
  errorTitle: "Az ellenőrzés nem sikerült",
  errorText:
    "Nem sikerült ellenőrizni az áruházat. Töltsd újra az oldalt a Shopify adminfelületéről; ha a hiba továbbra is fennáll, nézd meg, hogy telepítve van-e az alkalmazás.",
  notEmbeddedTitle: "Ez az oldal a Shopifyon belül működik",
  notEmbeddedText:
    "Nyisd meg a Shopify adminfelületéről (Themes → Customize → App embeds → AgentCloud), hogy lásd az áruházad állapotát.",
  openSite: "Ugrás a weboldalra",
  stepsTitle: "Kapcsold be a beágyazást a témádban",
  steps: [
    "Nyisd meg: Online Store → Themes → Customize",
    "Az „App embeds” részben válaszd az AgentCloudot, és kapcsold be a blokkot",
    "Mentsd a témát: a widget megjelenik az áruházban",
  ],
  ctaConnect: "Csatlakoztasd az AgentCloud-fiókodat",
  ctaDashboard: "Ugrás az irányítópultra",
  securityNote:
    "Az alkalmazás kérései a Shopify munkamenet-tokenjét (HS256) tartalmazzák, és szerveroldalon ellenőrizzük őket.",
};

export default copy;
