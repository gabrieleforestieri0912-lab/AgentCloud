import type { ClientPageContent, DocumentedClientSlug } from "../../appClients";

const cli: ClientPageContent = {
  metaTitle: "AgentCloud CLI: hamarosan",
  metaDescription:
    "Érkezik az AgentCloud CLI: ügynökök szkriptekben, cronban és CI/CD-folyamatokban, böngészős bejelentkezés és folytatható munkamenetek. Nézd meg, hogyan fog működni.",
  badge: "Terminál",
  titleA: "AI-ügynökök",
  titleB: "a terminálodban",
  subtitle:
    "Egyetlen program az összes ügynöködhöz: csevegj teljes képernyős TUI-ban, futtass feladatokat szkriptekből, és folytasd a tegnapi munkamenetet.",
  available: false,
  statusLabel: "Hamarosan",
  statusNote:
    "Az npm-en még nem érhető el, de már úton van oda. Itt megnézheted, hogyan fog működni; ma még nincs mit letölteni.",
  backLabel: "Alkalmazások és bővítmények",
  installTitle: "Így telepítheted majd",
  installNote:
    "Az npm-mel vagy a szkripttel: mindkettő ugyanazt az agentcloud parancsot telepíti, böngészős bejelentkezéssel és folytatható munkamenetekkel.",
  installSteps: [
    { label: "Telepítsd az npm-mel vagy a szkripttel" },
    { label: "Jelentkezz be a böngészőből, jelszó beírása nélkül" },
    { label: "Nyisd meg a csevegést, és válassz ügynököt" },
  ],
  featuresTitle: "Amit tudni fog",
  features: [
    {
      title: "Élőben érkező válaszok",
      text: "A beszélgetést valós időben követheted, markdown formázással és az ügynök által módosított minden fájl diffjével.",
    },
    {
      title: "Teljes képernyős TUI",
      text: "Csevegés oldalsávval, előzményekkel és parancsmenüvel: olyan kényelmes, mint egy szerkesztő.",
    },
    {
      title: "Folytatható munkamenetek",
      text: "A --resume <id> kapcsolóval pontosan ott folytatod a beszélgetést, ahol abbahagytad.",
    },
    {
      title: "CI-re tervezve",
      text: "Interaktív terminálon kívül a színek maguktól kikapcsolnak, az act_ API-tokenek pedig böngésző nélkül hitelesítenek.",
    },
  ],
  ctaTitle: "Szóljunk, amikor megjelenik?",
  ctaText:
    "Addig is használhatod ugyanezeket az ügynököket a weboldalon: ugyanaz a fiók, ugyanazok az integrációk.",
  ctaLabel: "Lépj kapcsolatba velünk",
};

const extension: ClientPageContent = {
  metaTitle: "AgentCloud böngészőbővítmény: hamarosan",
  metaDescription:
    "Az AgentCloud böngészőbővítmény hamarosan a Chrome Web Store-ban: oldalpanel, amely az aktív lapon dolgozik, ugyanazokkal az ügynökökkel.",
  badge: "Böngésző",
  titleA: "Másodpilóta",
  titleB: "minden lapon",
  subtitle:
    "Oldalpanel, amely látja az épp megnyitott oldalt, és ugyanazokat az ügynököket használja: összefoglal, adatokat gyűjt ki, és az előtted lévő tartalom alapján válaszol.",
  available: false,
  statusLabel: "Hamarosan",
  statusNote:
    "Még nem jelent meg, de úton van a Chrome Web Store-ba. Itt megnézheted, hogyan fog működni, kézzel betöltendő csomag nélkül.",
  backLabel: "Alkalmazások és bővítmények",
  installTitle: "Így telepítheted majd",
  installNote:
    "Kizárólag a hivatalos áruházból, automatikus frissítésekkel: semmit sem kell fejlesztői módban betöltened.",
  installSteps: [
    { label: "Telepítsd a Chrome Web Store-ból" },
    { label: "Nyisd meg az oldalpanelt azon a lapon, amelyen dolgozol" },
    { label: "Jelentkezz be ugyanazzal a fiókkal, amelyet a weboldalon használsz" },
  ],
  featuresTitle: "Amit tudni fog",
  features: [
    {
      title: "Olvassa az aktív lapot",
      text: "Az előtted lévő szövegből, táblázatból vagy űrlapból indul ki, másolgatás nélkül.",
    },
    {
      title: "Oldalpanel",
      text: "Az oldal mellett marad, így soha nem veszíted szem elől, amit épp olvasol.",
    },
    {
      title: "Ugyanaz a munkamenet, mint a weboldalon",
      text: "Azt a fiókot használja, amellyel bejelentkeztél: nem kell tokent beillesztened.",
    },
    {
      title: "Chromium-alapú böngészők",
      text: "Chrome-ra, Edge-re, Brave-re és Operára készül. Ugyanazok az ügynökök és integrációk, mint a platformon.",
    },
  ],
  ctaTitle: "Szóljunk, amikor megjelenik?",
  ctaText:
    "Addig is használhatod ugyanezeket az ügynököket a weboldalon vagy a CLI-ben: ugyanazok a fiókok, ugyanazok az integrációk.",
  ctaLabel: "Lépj kapcsolatba velünk",
};

const desktop: ClientPageContent = {
  metaTitle: "AgentCloud asztali alkalmazás: miért érdemes letölteni",
  metaDescription:
    "Az AgentCloud asztali alkalmazással az ügynök a számítógépeden is dolgozik: a mappáidban és a terminálodban, saját böngészővel, helyi MCP-szerverekkel és titkosított kulcsokkal. Hamarosan macOS-re, Windowsra és Linuxra.",
  badge: "Asztali verzió",
  titleA: "Az AI-csapatod",
  titleB: "a számítógépeden",
  subtitle:
    "A weboldalon az ügynök a felhőben dolgozik a feltöltött fájljaiddal. Az asztali alkalmazással a számítógépeden is: megnyitja a mappáidat, használja a terminálodat és böngészik helyetted, mindig az engedélyedet kérve.",
  available: false,
  statusLabel: "Hamarosan",
  statusNote:
    "A letöltés itt jelenik meg, amint elérhető. Addig is minden mást használhatsz a weboldalon, ugyanazzal a fiókkal.",
  backLabel: "Alkalmazások és bővítmények",
  release: {
    statusLabel: "Elérhető",
    statusNote: "Verzió: {version}.",
    signedNote: "macOS-en és Windowson alá van írva, így a rendszered biztonságos alkalmazásként ismeri fel.",
    downloadTitle: "Az alkalmazás letöltése",
    downloadNote: "Válaszd ki a rendszeredhez való fájlt, telepítsd, és jelentkezz be az AgentCloud-fiókoddal.",
    labels: {
      "mac-arm64": "macOS (Apple Silicon, M1 vagy újabb)",
      "mac-x64": "macOS (Intel)",
      "mac-universal": "macOS",
      "win-x64": "Windows 10 és 11",
      "linux-AppImage": "Linux (.AppImage)",
      "linux-deb": "Linux (.deb, Ubuntu és Debian)",
    },
    unsignedWinTitle: "Ha a Windows azt jelzi, hogy megvédte a számítógépedet",
    unsignedWinText:
      "Az alkalmazás még nincs tanúsítvánnyal aláírva, ezért a Windows első alkalommal figyelmeztet. Kattints a „További információ” (More info), majd a „Futtatás mindenképpen” (Run anyway) lehetőségre: ez csak egyszer fordul elő.",
    allFiles: "Minden verzió a GitHubon",
    ctaLabel: "Fiók létrehozása",
  },
  comparison: {
    title: "Weboldal vagy asztali alkalmazás: mi a különbség",
    subtitle: "Ugyanaz a fiók, ugyanazok az ügynökök és ugyanazok az előzmények. Az változik, hogy az ügynök hol tud dolgozni.",
    webLabel: "A weboldalon",
    clientLabel: "Az asztali alkalmazásban",
    rows: [
      {
        topic: "Fájlok és számítógép",
        web: "A fájlokat kézzel töltöd fel a csevegésbe. Előfizetéssel a parancsok egy felhőben lévő Linux-gépen futnak.",
        client: "Összekapcsolod a számítógéped egyik mappáját: az ügynök olvassa a fájlokat, keres bennük és szerkeszti őket, és minden módosítás a jóváhagyásodra vár. A terminál a saját gépedé.",
      },
      {
        topic: "Így dolgozik az ügynök",
        web: "Csevegés, generált fájlok és weboldalak, projektek és ütemezett automatizálások.",
        client: "A számítógépeden is dolgozik, három önállósági szinten: mindenre rákérdez, magától szerkeszti a fájlokat, vagy mindent automatikusan végez. A git-mappákban külön másolatot használ, amelyet te alkalmazol vagy elvetsz.",
      },
      {
        topic: "Csatlakoztatott eszközök",
        web: "Online csatlakozók, például Gmail, Shopify és Notion, valamint készségek és bővítmények.",
        client: "A gépeden futó MCP-szerverek és az API-kulcsaid is, a rendszer kulcstárában titkosítva: az AI soha nem látja őket.",
      },
      {
        topic: "Böngészés a weben",
        web: "Az ügynök a szerverről keres és olvas oldalakat, de nem nyit meg helyetted weboldalakat.",
        client: "Beépített böngésző, a tiédtől elkülönítve: az ügynök weboldalakat nyit meg és tölt ki, és engedélyt kér az új oldalakhoz, a bankokhoz és a fontos műveletekhez.",
      },
      {
        topic: "Mikor jobb a weboldal",
        web: "Nem kell telepíteni, bármelyik számítógépről elérhető, és a csevegések linkkel megoszthatók. Az ütemezett automatizálások kikapcsolt gép mellett is futnak a felhőben.",
        client: "Külön ablak az ügynöknek, és mindig bejelentkezve maradsz. A számítógépeden végzett munka leáll, amikor bezárod az alkalmazást.",
      },
    ],
    note: "Nem kell választanod: a weboldal és az alkalmazás együtt működik, ugyanazzal a fiókkal.",
  },
  installTitle: "Így telepítheted majd",
  installNote: "Hivatalos letöltéssel erről az oldalról.",
  installSteps: [
    { label: "Töltsd le a rendszeredhez való csomagot", code: "macOS — .dmg" },
    { label: "Windows", code: "Windows — .exe" },
    { label: "Linux", code: "Linux — .AppImage, .deb" },
    { label: "Jelentkezz be ugyanazzal a fiókkal, és ott várnak az ügynökeid" },
  ],
  featuresTitle: "Amit az alkalmazás tud",
  features: [
    {
      title: "A számítógéped mappái",
      text: "Az ügynök feltöltés nélkül dolgozik a fájljaidon. Az érzékeny fájlokhoz, például a .env fájlokhoz és a privát kulcsokhoz nem fér hozzá.",
    },
    {
      title: "A géped terminálja",
      text: "Akár 8 valódi terminál, amelyet az ügynökkel közösen használsz.",
    },
    {
      title: "Világos engedélyek",
      text: "Hagyj jóvá minden fontos műveletet, vagy döntsd el te, mit tehet meg az ügynök magától, és mit soha.",
    },
    {
      title: "Ugyanaz a platform",
      text: "Ugyanazok az ügynökök, integrációk és előzmények, mint a weboldalon.",
    },
  ],
  ctaTitle: "Az elsők között szeretnél lenni?",
  ctaText:
    "Addig is dolgozhatsz ugyanezekkel az ügynökökkel a weboldalon, ugyanazzal a fiókkal.",
  ctaLabel: "Lépj kapcsolatba velünk",
};

const copy: Record<DocumentedClientSlug, ClientPageContent> = { cli, extension, desktop };

export default copy;
