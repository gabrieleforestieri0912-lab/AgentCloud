import type { IntegrationGuide } from "../../../integrations/guides";

const GOOGLE_UNVERIFIED = "Ha a Google „nem ellenőrzött alkalmazás” figyelmeztetést mutat: a biztonságos folytatáshoz kattints a Speciális → Tovább az AgentCloud oldalára (Advanced → Go to AgentCloud) lehetőségre.";

const copy: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "Csatlakoztasd az áruházadat: az ügynök olvassa a termékeket, kosarakat hoz létre és ellenőrzi a rendeléseket.",
    time: "2 perc",
    steps: [
      { title: "Előkészítés", desc: "Legyen kéznél az áruházad címe: pl. your-store.myshopify.com. Az áruház adminisztrátorának kell lenned." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → add meg a domaint → engedélyezd a Shopifyban (egy kattintás)." },
      { title: "Próbáld ki", desc: "Térj vissza ide: a Csatlakoztatva feliratot fogod látni. Kérd az ügynöktől: keress egy terméket, vagy hozz létre egy kosarat." },
    ],
    needHelp: "Ha hibát látsz, ellenőrizd a domaint, és azt, hogy az AgentCloud alkalmazás jóvá van-e hagyva.",
  },
  github: {
    provider: "github",
    whatItDoes: "Csatlakoztasd a GitHubot: az ügynök olvassa a repókat, PR-eket és issue-kat.",
    time: "1 perc",
    steps: [
      { title: "Előkészítés", desc: "GitHub-fiókra van szükséged. Csatlakoztatás előtt jelentkezz be a github.com oldalon." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → engedélyezd az AgentCloudot a GitHubon → térj vissza ide." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: listázd a repóimat, vagy hozz létre egy issue-t." },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "Csatlakoztasd a ClickUpot: az ügynök feladatokat hoz létre, és rendszerezi a projektjeidet.",
    time: "2 perc",
    steps: [
      { title: "Előkészítés", desc: "ClickUp-fiókra van szükséged: a Free csomag is megfelel. Először jelentkezz be a clickup.com oldalon." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → válaszd ki az engedélyezni kívánt Workspace-t → térj vissza ide." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: hozz létre egy tesztfeladatot a területemen." },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "Csatlakoztasd az Asanát: az ügynök feladatokat hoz létre, és frissíti a projekteket.",
    time: "2 perc",
    steps: [
      { title: "Előkészítés", desc: "Asana-fiókra van szükséged. Először jelentkezz be az app.asana.com oldalon." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → engedélyezd az AgentCloudot az Asanában → térj vissza ide." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: hozz létre egy tesztfeladatot a projektemben." },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "Csatlakoztasd az e-mailedet: az ügynök olvassa és rendezi a leveleket, és válaszpiszkozatokat ír.",
    time: "1 perc",
    steps: [
      { title: "Előkészítés", desc: "Használd a Google-fiókodat. Nem kell jelszót másolnod." },
      { title: "Csatlakoztatás", desc: "Kattints a Google csatlakoztatása gombra → engedélyezd a Gmailt és a Calendart (a Google képernyőjén)." },
      { title: "Próbáld ki", desc: "Látni fogod a csatlakoztatott e-mail-címet. Kérd: rendezd a mai e-maileket." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "Csatlakoztasd a naptáradat: az ügynök találkozókat foglal, és ellenőrzi az elérhetőséget.",
    time: "1 perc",
    steps: [
      { title: "Előkészítés", desc: "Ugyanaz a Google-fiók, mint a Gmailhez. Egy fiók elég." },
      { title: "Csatlakoztatás", desc: "Kattints a Google csatlakoztatása gombra → engedélyezd a naptárhoz való hozzáférést." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Próbáld ki: vegyél fel egy eseményt holnap 15 órára." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "Csatlakoztasd a CRM-edet: az ügynök olvassa és létrehozza a névjegyeket.",
    time: "2 perc",
    steps: [
      { title: "Előkészítés", desc: "HubSpot-fiókra van szükséged (az ingyenes is megfelel). Először jelentkezz be." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → válaszd ki a HubSpot-fiókot → engedélyezd." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd a Lead Capture ügynöktől: hozz létre egy tesztnévjegyet." },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "Csatlakoztasd a Notion-oldalaidat: az ügynök dokumentumokat olvas, hoz létre és frissít.",
    time: "2 perc",
    steps: [
      { title: "Előkészítés", desc: "Nyisd meg a Notiont, és legyen kéznél a munkaterületed." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → válaszd ki a megosztani kívánt oldalakat → engedélyezd." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: hozz létre egy jegyzetet a Notionben a mai összefoglalóval." },
    ],
    needHelp: "Ha nem látsz oldalakat, oszd meg őket a Notionben az AgentCloud integrációval.",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "Csatlakoztasd a Google Sheetst: az ügynök olvas, ír és jelentéseket készít.",
    time: "1 perc",
    steps: [
      { title: "Előkészítés", desc: "Egy Google-fiók. Nem kell fájlokat feltöltened." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → engedélyezd a Sheetst (táblázatok) a Google-nél." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Próbáld ki: olvasd be az értékesítési táblázatom utolsó sorát." },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "Csatlakoztasd a Slacket: az ügynök értesítéseket küld a csapatodnak.",
    time: "2 perc",
    steps: [
      { title: "Előkészítés", desc: "Adminisztrátornak kell lenned, vagy jogosultságod kell legyen alkalmazások hozzáadására a Slackben." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → válaszd ki a munkaterületet → engedélyezd a botot." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: szólj a csapatnak a Slacken az új érdeklődőről." },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "Csatlakoztasd a Google Drive-ot: az ügynök megkeresi a fájljaidat, és elolvassa a tartalmukat.",
    time: "1 perc",
    steps: [
      { title: "Előkészítés", desc: "Egy Google-fiók. Nem kell fájlokat feltöltened." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → engedélyezd a Google Drive-ot. Két tételt fogsz látni: fájlok olvasása és fájlok létrehozása." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: keresd meg a költségvetési dokumentumomat, és foglald össze." },
    ],
    needHelp: "Ha egy fájl nem jelenik meg, ellenőrizd, hogy nincs-e a kukában, és hogy az ügynöknek van-e olvasási jogosultsága.",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "Csatlakoztasd az Airtable-t: az ügynök olvassa a bázisaidat, tábláidat és rekordjaidat.",
    time: "2 perc",
    steps: [
      { title: "Előkészítés", desc: "Egy Airtable-fiók. Legalább egy bázist meg kell osztani az integrációval." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → engedélyezd az Airtable-ben → válaszd ki a megosztani kívánt bázisokat." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: hány tábla van a CRM-bázisomban? Majd: listázd a rekordokat, ahol Status: Open." },
    ],
    needHelp: "Ha egy bázis nem jelenik meg, ne feledd, hogy meg kell osztani az integrációval: nyisd meg a bázist → Share → add hozzá az integrációt.",
  },
  trello: {
    provider: "trello",
    whatItDoes: "Csatlakoztasd a Trellót: az ügynök olvassa a tábláidat és kártyáidat, a határidőkkel együtt.",
    time: "1 perc",
    steps: [
      { title: "Előkészítés", desc: "Egy Trello-fiók. Nincs mit előkészíteni: csak engedélyezned kell." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → engedélyezd a Trellóban → Allow. A kapcsolat 30 napig érvényes." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: milyen tábláim vannak? Majd: listázd az e héten esedékes kártyákat." },
    ],
    needHelp: "A Trello-token 30 nap után lejár, és nem újul meg magától: ha az ügynök jelzi, hogy a kapcsolat lejárt, kattints újra a Csatlakoztatás gombra.",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "Csatlakoztasd a WooCommerce-t: az ügynök olvassa az áruházad termékeit, rendeléseit és vásárlóit.",
    time: "3 perc",
    steps: [
      {
        title: "Előkészítés",
        desc: "Két ellenőrzés, különben nem indul el. 1) Beállítások → Közvetlen hivatkozások (Settings → Permalinks): válassz bármit az „Egyszerű” (Plain) kivételével, különben az engedélyezési cím nem létezik, és a WooCommerce 404-es hibát ad. 2) Az áruház Adminisztrátoraként (Administrator) vagy Boltvezetőjeként (Shop Manager) hagyd jóvá: alacsonyabb szerepkörrel a WooCommerce azt írja, hogy nincs jogosultságod, és semmit sem mutat.",
      },
      {
        title: "Csatlakoztatás",
        desc: "Illeszd be alább CSAK az áruházad domainjét (https://your-store.com, /wp-admin nélkül), és nyomd meg a gombot. A WooCommerce-be kerülsz, ahol azt látod, hogy az AgentCloud csatlakozni szeretne az áruházadhoz, csak olvasási jogosultsággal: ellenőrizd, hogy alatta a www.agentcloud.agency domain szerepel-e, majd nyomd meg a Jóváhagyás (Approve) gombot. Itt semmilyen kulcsot nem kell beírnod: a hozzáférési adatokat a WooCommerce hozza létre, és a jóváhagyás után küldi el nekünk.",
      },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: mely rendelések vannak feldolgozás alatt? Majd: listázd az elfogyott termékeket. Ha a kártyán továbbra is „A jóváhagyás megérkezett” látszik, töltsd újra az oldalt: a hozzáférési adatok külön kérésben érkeznek." },
    ],
    needHelp: "Ha nem jelenik meg az engedélyezési képernyő: ellenőrizd a közvetlen hivatkozásokat (Beállítások → Közvetlen hivatkozások (Settings → Permalinks), ne „Egyszerű” (Plain) legyen) és a jóváhagyó szerepkörét (Adminisztrátor (Administrator) vagy Boltvezető (Shop Manager) szükséges). Ha a jóváhagyás sikerül, de a kártya függőben marad, a hozzáférési adatok még nem érkeztek meg: töltsd újra az oldalt.",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "Csatlakoztasd a Mailchimpet: az ügynök olvassa a közönségeidet, statisztikáidat és kampányaidat.",
    time: "2 perc",
    steps: [
      {
        title: "Előkészítés",
        desc: "A Mailchimpben nyisd meg: Account → Extras → OAuth2 → regisztrálj egy integrációt. Másold ki az API Key és a Client Secret értékét.",
      },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → engedélyezd a Mailchimpben. Nincs szükség fizetős csomagra." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: hányan vannak a közönségemben? Majd: hogyan teljesített a legutóbbi kampány?" },
    ],
    needHelp: "Ha egy közönség nem jelenik meg, az OAuth2-integrációnak Read-Write jogosultság kell. Névjegyek csak kifejezett hozzájárulással; a kampányok ütemezése és küldése mindig jóváhagyást kér a csevegésben, és le van tiltva, ha a megfelelőségi ellenőrzés piros.",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "Csatlakoztasd a Google Docsot: az ügynök dokumentumokat hoz létre, és tartalmat, táblázatokat ad hozzájuk.",
    time: "1 perc",
    steps: [
      { title: "Előkészítés", desc: "Google-fiókra van szükséged. Nem kell fájlokat feltöltened." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → engedélyezd a Docsot (csak az alkalmazás által létrehozott és az általad megnyitott fájlokat). A teljes Drive-odhoz nem fér hozzá." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: hozz létre egy dokumentumot a mai jelentéssel. A csevegésből is menthetsz fájlt a „Mentés a Google Docsba” lehetőséggel." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "Csatlakoztasd a Google Formsot: az ügynök érdeklődői űrlapokat hoz létre, kérdéseket ad hozzájuk, és olvassa a válaszokat.",
    time: "1 perc",
    steps: [
      { title: "Előkészítés", desc: "Google-fiókra van szükséged. Gondold át az űrlap címét és kérdéseit." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → engedélyezd az űrlapokat és a válaszokat (a válaszokat csak olvasásra)." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: hozz létre egy kapcsolatfelvételi űrlapot névvel, e-mail-címmel és üzenettel. Minden űrlap tartalmazza az adatvédelmi tájékoztatót." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "Csatlakoztasd a Google Analyticset: az ügynök olvassa a forgalmat, a legnézettebb oldalakat és a konverziókat (csak olvasás).",
    time: "2 perc",
    steps: [
      { title: "Előkészítés", desc: "Olyan Google-fiókra van szükséged, amely hozzáfér egy GA4-tulajdonhoz. Az ellenőrzéshez nyisd meg az analytics.google.com oldalt." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → engedélyezd az Analytics-adatok olvasását (csak olvasás, módosítás nélkül)." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: mely tulajdonokat látod? Majd: hogyan alakult a forgalom az elmúlt 28 napban?" },
    ],
    needHelp: "Ha nem látsz tulajdonokat, a csatlakoztatott Google-fióknak hozzáférésre van szüksége a tulajdonhoz a GA4-ben (Adminisztrálás → Hozzáférés-kezelés (Admin → Access management)). Csak összesített adatok jelennek meg.",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "Csatlakoztasd az Outlookot: az ügynök olvassa az e-maileket, válaszpiszkozatokat ír, és kezeli a Microsoft-naptáradat.",
    time: "2 perc",
    steps: [
      { title: "Előkészítés", desc: "Microsoft-fiókra van szükséged (egy ingyenes outlook.com-fiók is megfelel). Csatlakoztatás előtt jelentkezz be az outlook.com oldalon." },
      { title: "Csatlakoztatás", desc: "Kattints a Csatlakoztatás gombra → jelentkezz be Microsoft-fiókkal → engedélyezd a levelezést és a naptárat (csak ezeket, fájlokat nem). Akkor is csatlakoztathatod, ha a dokumentumokhoz már használod a Microsoft 365-öt: ez két külön hozzájárulás." },
      { title: "Próbáld ki", desc: "Csatlakoztatva. Kérd: vannak olvasatlan e-mailjeim? Majd: hozz létre egy eseményt holnap 15 órára. Az e-mail küldése mindig a jóváhagyásodat kéri a csevegésben." },
    ],
    needHelp: "Ha jogosultsági hibát látsz, csatlakoztasd a Microsoft Outlookot erről az oldalról (a fájlokhoz használt Microsoft 365 nem elég). Ha a Microsoft rendszergazdai hozzájárulást kér, a bérlőd megköveteli: fordulj az informatikai rendszergazdádhoz.",
  },
};

export default copy;
