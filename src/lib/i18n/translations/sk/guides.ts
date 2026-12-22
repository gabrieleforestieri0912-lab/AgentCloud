import type { IntegrationGuide } from "../../../integrations/guides";

const GOOGLE_UNVERIFIED = "Ak Google zobrazí „neoverenú aplikáciu“, klikni na Rozšírené → Prejsť na AgentCloud (Advanced → Go to AgentCloud) a bezpečne pokračuj.";

const copy: Record<string, IntegrationGuide> = {
  shopify: {
    provider: "shopify",
    whatItDoes: "Pripoj svoj obchod: agent číta produkty, vytvára košíky a kontroluje objednávky.",
    time: "2 min",
    steps: [
      { title: "Príprava", desc: "Maj poruke adresu svojho obchodu: napr. tvoj-obchod.myshopify.com. Musíš byť jeho správcom." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → zadaj doménu → autorizuj na Shopify (jedno kliknutie)." },
      { title: "Vyskúšanie", desc: "Vráť sa sem: uvidíš stav Pripojené. Požiadaj agenta: nájdi produkt alebo vytvor košík." },
    ],
    needHelp: "Ak vidíš chybu, skontroluj doménu a či je aplikácia AgentCloud schválená.",
  },
  github: {
    provider: "github",
    whatItDoes: "Pripoj GitHub: agent číta repozitáre, PR a issues.",
    time: "1 min",
    steps: [
      { title: "Príprava", desc: "Potrebuješ účet GitHub. Pred pripojením sa prihlás na github.com." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → autorizuj AgentCloud na GitHube → vráť sa sem." },
      { title: "Vyskúšanie", desc: "Pripojené. Požiadaj: vypíš moje repozitáre alebo vytvor issue." },
    ],
  },
  clickup: {
    provider: "clickup",
    whatItDoes: "Pripoj ClickUp: agent vytvára úlohy a organizuje tvoje projekty.",
    time: "2 min",
    steps: [
      { title: "Príprava", desc: "Potrebuješ účet ClickUp: stačí aj plán Free. Najprv sa prihlás na clickup.com." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → vyber Workspace, ktorý chceš autorizovať → vráť sa sem." },
      { title: "Vyskúšanie", desc: "Pripojené. Požiadaj: vytvor v mojom priestore testovaciu úlohu." },
    ],
  },
  asana: {
    provider: "asana",
    whatItDoes: "Pripoj Asana: agent vytvára úlohy a aktualizuje projekty.",
    time: "2 min",
    steps: [
      { title: "Príprava", desc: "Potrebuješ účet Asana. Najprv sa prihlás na app.asana.com." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → autorizuj AgentCloud v Asane → vráť sa sem." },
      { title: "Vyskúšanie", desc: "Pripojené. Požiadaj: vytvor v mojom projekte testovaciu úlohu." },
    ],
  },
  gmail: {
    provider: "gmail",
    whatItDoes: "Pripoj svoj e-mail: agent číta, triedi a pripravuje odpovede.",
    time: "1 min",
    steps: [
      { title: "Príprava", desc: "Použi svoj účet Google. Netreba kopírovať žiadne heslo." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť Google → povoľ Gmail a Calendar (obrazovka Googlu)." },
      { title: "Vyskúšanie", desc: "Uvidíš pripojený e-mail. Požiadaj: roztrieď dnešné e-maily." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googlecalendar: {
    provider: "googlecalendar",
    whatItDoes: "Pripoj svoj kalendár: agent rezervuje stretnutia a kontroluje dostupnosť.",
    time: "1 min",
    steps: [
      { title: "Príprava", desc: "Rovnaký účet Google ako pri Gmaile. Stačí jeden." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť Google → povoľ prístup ku kalendáru." },
      { title: "Vyskúšanie", desc: "Pripojené. Skús: pridaj udalosť na zajtra o 15:00." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  hubspot: {
    provider: "hubspot",
    whatItDoes: "Pripoj svoje CRM: agent číta a vytvára kontakty.",
    time: "2 min",
    steps: [
      { title: "Príprava", desc: "Potrebuješ účet HubSpot (stačí bezplatný). Najprv sa prihlás." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → vyber účet HubSpot → autorizuj." },
      { title: "Vyskúšanie", desc: "Pripojené. Požiadaj agenta Lead Capture: vytvor testovací kontakt." },
    ],
  },
  notion: {
    provider: "notion",
    whatItDoes: "Pripoj svoje stránky v Notion: agent číta, vytvára a aktualizuje dokumenty.",
    time: "2 min",
    steps: [
      { title: "Príprava", desc: "Otvor Notion a priprav si svoj pracovný priestor." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → vyber stránky na zdieľanie → povoľ prístup." },
      { title: "Vyskúšanie", desc: "Pripojené. Požiadaj: vytvor v Notion poznámku s dnešným súhrnom." },
    ],
    needHelp: "Ak nevidíš žiadne stránky, zdieľaj ich v Notion s integráciou AgentCloud.",
  },
  googlesheets: {
    provider: "googlesheets",
    whatItDoes: "Pripoj Google Sheets: agent číta, zapisuje a vytvára prehľady.",
    time: "1 min",
    steps: [
      { title: "Príprava", desc: "Účet Google. Netreba nahrávať žiadne súbory." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → povoľ v Googli prístup k Sheets (tabuľkám)." },
      { title: "Vyskúšanie", desc: "Pripojené. Skús: prečítaj posledný riadok mojej tabuľky predaja." },
    ],
  },
  slack: {
    provider: "slack",
    whatItDoes: "Pripoj Slack: agent posiela upozornenia tvojmu tímu.",
    time: "2 min",
    steps: [
      { title: "Príprava", desc: "Musíš byť správcom alebo mať povolenie pridávať aplikácie do Slacku." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → vyber pracovný priestor → autorizuj bota." },
      { title: "Vyskúšanie", desc: "Pripojené. Požiadaj: daj tímu na Slacku vedieť o novom leade." },
    ],
  },
  googledrive: {
    provider: "googledrive",
    whatItDoes: "Pripoj Google Drive: agent nájde tvoje súbory a prečíta ich obsah.",
    time: "1 min",
    steps: [
      { title: "Príprava", desc: "Účet Google. Netreba nahrávať žiadne súbory." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → autorizuj Google Drive. Uvidíš dve položky: čítanie súborov a vytváranie súborov." },
      { title: "Vyskúšanie", desc: "Pripojené. Požiadaj: nájdi môj dokument s rozpočtom a zhrň ho." },
    ],
    needHelp: "Ak sa súbor nezobrazí, skontroluj, či nie je v koši a či má agent povolenie na čítanie.",
  },
  airtable: {
    provider: "airtable",
    whatItDoes: "Pripoj Airtable: agent číta tvoje databázy, tabuľky a záznamy.",
    time: "2 min",
    steps: [
      { title: "Príprava", desc: "Účet Airtable. S integráciou musí byť zdieľaná aspoň jedna databáza." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → autorizuj v Airtable → vyber databázy na zdieľanie." },
      { title: "Vyskúšanie", desc: "Pripojené. Opýtaj sa: koľko tabuliek má moja databáza CRM? Potom: vypíš záznamy so Status: Open." },
    ],
    needHelp: "Ak sa databáza nezobrazí, nezabudni, že musí byť zdieľaná s integráciou: otvor databázu → Share → pridaj integráciu.",
  },
  trello: {
    provider: "trello",
    whatItDoes: "Pripoj Trello: agent číta tvoje nástenky a karty aj s termínmi.",
    time: "1 min",
    steps: [
      { title: "Príprava", desc: "Účet Trello. Netreba nič pripravovať, stačí autorizovať." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → autorizuj v Trelle → Povoliť (Allow). Pripojenie platí 30 dní." },
      { title: "Vyskúšanie", desc: "Pripojené. Opýtaj sa: aké mám nástenky? Potom: vypíš karty s termínom tento týždeň." },
    ],
    needHelp: "Token Trello vyprší po 30 dňoch a sám sa neobnoví: keď ti agent oznámi, že pripojenie vypršalo, znova klikni na Pripojiť.",
  },
  woocommerce: {
    provider: "woocommerce",
    whatItDoes: "Pripoj WooCommerce: agent číta produkty, objednávky a zákazníkov tvojho obchodu.",
    time: "3 min",
    steps: [
      {
        title: "Príprava",
        desc: "Skontroluj dve veci, inak sa pripojenie nespustí. 1) Nastavenia → Trvalé odkazy (Settings → Permalinks): vyber čokoľvek okrem možnosti „Obyčajný“ (Plain), inak autorizačná adresa neexistuje a WooCommerce vráti chybu 404. 2) Schvaľuj ako Administrátor (Administrator) alebo Manažér obchodu (Shop Manager): s nižšou rolou WooCommerce oznámi, že nemáš povolenie, a nič nezobrazí.",
      },
      {
        title: "Pripojenie",
        desc: "Nižšie vlož LEN doménu svojho obchodu (https://tvoj-obchod.sk, bez /wp-admin) a stlač tlačidlo. Prejdeš do WooCommerce, kde uvidíš, že AgentCloud sa chce pripojiť k tvojmu obchodu s oprávneniami len na čítanie: skontroluj, či je pod tým doména www.agentcloud.agency, a stlač Schváliť (Approve). Žiadny kľúč sem nepíšeš: prístupové údaje vygeneruje WooCommerce a po schválení nám ich pošle.",
      },
      { title: "Vyskúšanie", desc: "Pripojené. Opýtaj sa: ktoré objednávky sa spracúvajú? Potom: vypíš vypredané produkty. Ak na karte zostáva „Schválenie prijaté“, obnov stránku: prístupové údaje prídu samostatnou požiadavkou." },
    ],
    needHelp: "Ak sa autorizačná obrazovka nezobrazí, skontroluj trvalé odkazy (Nastavenia → Trvalé odkazy (Settings → Permalinks), nie „Obyčajný“ (Plain)) a rolu schvaľujúceho (musí to byť Administrátor (Administrator) alebo Manažér obchodu (Shop Manager)). Ak schválenie prebehne, ale karta stále čaká, prístupové údaje ešte neprišli: obnov stránku.",
  },
  mailchimp: {
    provider: "mailchimp",
    whatItDoes: "Pripoj Mailchimp: agent číta tvoje publiká, štatistiky a kampane.",
    time: "2 min",
    steps: [
      {
        title: "Príprava",
        desc: "V Mailchimpe otvor Account → Extras → OAuth2 → zaregistruj integráciu. Skopíruj API Key a Client Secret.",
      },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → autorizuj v Mailchimpe. Platený plán netreba." },
      { title: "Vyskúšanie", desc: "Pripojené. Opýtaj sa: koľko ľudí je v mojom publiku? Potom: ako dopadla posledná kampaň?" },
    ],
    needHelp: "Ak sa publikum nezobrazí, integrácia OAuth2 potrebuje oprávnenia Read-Write. Kontakty len s výslovným súhlasom; plánovanie a odosielanie kampaní si vždy vyžiada schválenie v chate a je zablokované, ak je kontrola súladu červená.",
  },
  googledocs: {
    provider: "googledocs",
    whatItDoes: "Pripoj Google Docs: agent vytvára dokumenty a pridáva obsah a tabuľky.",
    time: "1 min",
    steps: [
      { title: "Príprava", desc: "Potrebuješ účet Google. Netreba nahrávať žiadne súbory." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → povoľ Docs (len súbory vytvorené aplikáciou a tie, ktoré otvoríš). Bez prístupu k celému Drive." },
      { title: "Vyskúšanie", desc: "Pripojené. Požiadaj: vytvor dokument s dnešným prehľadom. Súbor môžeš uložiť aj z chatu cez „Uložiť do Google Docs“." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleforms: {
    provider: "googleforms",
    whatItDoes: "Pripoj Google Forms: agent vytvára formuláre na leady, pridáva otázky a číta odpovede.",
    time: "1 min",
    steps: [
      { title: "Príprava", desc: "Potrebuješ účet Google. Premysli si názov formulára a otázky." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → povoľ formuláre a odpovede (odpovede len na čítanie)." },
      { title: "Vyskúšanie", desc: "Pripojené. Požiadaj: vytvor kontaktný formulár s menom, e-mailom a správou. Každý formulár obsahuje informáciu o ochrane súkromia." },
    ],
    needHelp: GOOGLE_UNVERIFIED,
  },
  googleanalytics: {
    provider: "googleanalytics",
    whatItDoes: "Pripoj Google Analytics: agent číta návštevnosť, najnavštevovanejšie stránky a konverzie (len na čítanie).",
    time: "2 min",
    steps: [
      { title: "Príprava", desc: "Potrebuješ účet Google s prístupom k službe GA4. Over si to na analytics.google.com." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → povoľ čítanie údajov Analytics (len na čítanie, žiadne zmeny)." },
      { title: "Vyskúšanie", desc: "Pripojené. Opýtaj sa: ktoré služby GA4 vidíš? Potom: aká bola návštevnosť za posledných 28 dní?" },
    ],
    needHelp: "Ak nevidíš žiadne služby, pripojený účet Google potrebuje prístup k službe v GA4 (Správca → Správa prístupu (Admin → Access management)). Zobrazujú sa len súhrnné údaje.",
  },
  microsoftoutlook: {
    provider: "microsoftoutlook",
    whatItDoes: "Pripoj Outlook: agent číta e-maily, pripravuje odpovede a spravuje tvoj kalendár Microsoft.",
    time: "2 min",
    steps: [
      { title: "Príprava", desc: "Potrebuješ účet Microsoft (stačí aj bezplatný na outlook.com). Pred pripojením sa prihlás na outlook.com." },
      { title: "Pripojenie", desc: "Klikni na Pripojiť → prihlás sa cez Microsoft → povoľ poštu a kalendár (len tie, žiadne súbory). Pripojiť ho môžeš, aj keď už používaš Microsoft 365 na dokumenty: sú to dva samostatné súhlasy." },
      { title: "Vyskúšanie", desc: "Pripojené. Opýtaj sa: mám neprečítané e-maily? Potom: vytvor udalosť na zajtra o 15:00. Odoslanie e-mailu si vždy vyžiada tvoje schválenie v chate." },
    ],
    needHelp: "Ak vidíš chybu oprávnení, pripoj Microsoft Outlook z tejto stránky (Microsoft 365 na súbory nestačí). Ak Microsoft žiada súhlas správcu, vyžaduje ho tvoja organizácia: obráť sa na svojho správcu IT.",
  },
};

export default copy;
