import type { HelpCopy } from "../../help";

const copy: HelpCopy = {
  badge: "Súgóközpont és dokumentáció",
  title: "Miben segíthetünk ma?",
  subtitle:
    "Találj gyors útmutatókat és válaszokat a gyakori kérdésekre, vagy fordulj közvetlenül a csapatunkhoz.",
  searchPlaceholder: "Keress témát, integrációt, krediteket...",
  clear: "Törlés",
  faqTitle: "Gyakran ismételt kérdések",
  faqSubtitle: "Válaszok a leggyakoribb kérdésekre",
  filteredBy: "Szűrés: {category}",
  showAll: "Összes megjelenítése",
  noResults: "Nincs találat",
  noResultsHint: "Próbálj másik keresőszót, vagy böngéssz a fenti kategóriák között.",
  contactTitle: "Nem találtad, amit kerestél?",
  contactText:
    "Írj nekünk: beállítási, műszaki vagy kereskedelmi kérdésekre egy munkanapon belül válaszolunk.",
  contactCta: "Kapcsolatfelvétel az ügyfélszolgálattal",
  plansCta: "Csomagok megtekintése",
  categories: {
    "getting-started": {
      title: "Első lépések",
      desc: "Rövid útmutató az AgentCloud használatának megkezdéséhez és a munkaterület beállításához.",
    },
    agents: {
      title: "AI-ügynökök",
      desc: "Testreszabás, utasítások, önállóság és az ügynökök kezelése.",
    },
    integrations: {
      title: "Integrációk",
      desc: "Csatlakoztasd a Shopifyt, a Google-t, a Slacket, a HubSpotot és a többi támogatott eszközt.",
    },
    credits: {
      title: "Csomagok és kreditek",
      desc: "Számlázás, csomagváltás, kredithasználat és az előfizetés kezelése.",
    },
    api: {
      title: "API és fejlesztők",
      desc: "Mi érhető el ma, és hogyan kérhetsz egyedi integrációt.",
    },
    security: {
      title: "Biztonság és adatvédelem",
      desc: "Adatvédelem, GDPR, hozzáférés-kezelés és titkosítás.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "Mi az AgentCloud, és hogyan működik?",
      a: "Az AgentCloud azonnal használható AI-ügynökök platformja értékesítéshez, ügyfélszolgálathoz, marketinghez és operációkhoz. Minden ügynök meghatározott feladatokra szakosodott, és azokhoz az eszközökhöz csatlakozik, amelyeket már használsz, például a Shopifyhoz, a Gmailhez, a Google Calendarhoz, a Slackhez és a HubSpothoz.",
    },
    {
      category: "getting-started",
      q: "Hogyan aktiválom az első ügynökömet?",
      a: "Hozz létre fiókot, válassz egy ügynököt a katalógusból, csatlakoztasd a szükséges integrációkat, és menj végig az irányított beállításon. Kódolásra nincs szükség: az áruházadat körülbelül 5 perc alatt csatlakoztatod, és az ügynök azonnal működik.",
    },
    {
      category: "agents",
      q: "Hogyan szabhatom testre az utasításokat és az önállóságot?",
      a: "Az ügynök oldalán és a beállításokban megadhatod az utasításokat, a hangnemet és az önállóság mértékét. Az adatokat módosító műveletek futtatás előtt a jóváhagyásodhoz köthetők.",
    },
    {
      category: "agents",
      q: "Tudja elemezni a versenytársaimat, és tud új ügyfeleket keresni?",
      a: "Igen. A Research Agent a weben tanulmányozza a piaci réseden működő versenytársakat: árakat, szolgáltatásokat és értékeléseket, minden adathoz forrással. Lehetséges ügyfeleket és olyan kisvállalkozásokat is kereshet ugyanabban a résben, amelyekkel együttműködhetsz, és forrásokkal ellátott listát ad át. Te döntöd el, kivel veszed fel a kapcsolatot, és az üzenetet is te küldöd el.",
    },
    {
      category: "integrations",
      q: "Hogyan csatlakoztatom a Shopifyt vagy a Google-fiókomat?",
      a: "Nyisd meg az Integrációk oldalt, válaszd ki a szolgáltatót, és engedélyezd a hozzáférést OAuth-tal. Minden kapcsolat titkosított, és egy kattintással visszavonható. Az aktuális listát és az állapotokat az Integrációk oldalon találod.",
    },
    {
      category: "credits",
      q: "Hogyan működnek a kreditek?",
      a: "A fizetős csomagok havi kreditkeretet tartalmaznak; a Free csomag 7 napos próba 1000 kredittel, amelyen az összes ügynök osztozik. A próba után a Free csomagban maradsz az asszisztenssel, napi 50 kredittel. A fiókmenüben láthatod a megmaradt krediteket, nagyobb csomagra válthatsz, vagy kreditcsomagot vásárolhatsz.",
    },
    {
      category: "security",
      q: "Védettek az adataim és a beszélgetéseim?",
      a: "Igen: a forgalom titkosított, minden fiók csak a saját adatait látja, és a kapcsolatok visszavonhatók. Az adatokat nem használjuk nyilvános modellek tanítására. A részleteket az Adatvédelmi irányelvekben és a Feltételekben találod.",
    },
    {
      category: "api",
      q: "Integrálhatom az AgentCloudot API-n vagy webhookokon keresztül?",
      a: "Az API-hozzáférés és a webhookok még nem érhetők el mindenki számára. Ha egyedi integrációra van szükséged, írj nekünk az űrlapon: veled együtt átnézzük.",
    },
  ],
};

export default copy;
