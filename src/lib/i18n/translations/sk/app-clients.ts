import type { ClientPageContent, DocumentedClientSlug } from "../../appClients";

const cli: ClientPageContent = {
  metaTitle: "AgentCloud CLI: už čoskoro",
  metaDescription:
    "AgentCloud CLI je na ceste: agenti v skriptoch, cron a CI/CD, prihlásenie cez prehliadač a relácie, ku ktorým sa vrátiš. Pozri sa, ako bude fungovať.",
  badge: "Terminál",
  titleA: "AI agenti",
  titleB: "v tvojom termináli",
  subtitle:
    "Jeden program pre všetkých tvojich agentov: chatuj v TUI na celú obrazovku, spúšťaj úlohy zo skriptov a nadviaž na včerajšiu reláciu.",
  available: false,
  statusLabel: "Čoskoro",
  statusNote:
    "Na npm zatiaľ nie je, ale mieri tam. Takto bude fungovať; dnes ešte nie je čo sťahovať.",
  backLabel: "Aplikácie a rozšírenia",
  installTitle: "Ako sa bude inštalovať",
  installNote:
    "Cez npm alebo skriptom: oboje nainštaluje ten istý príkaz agentcloud s prihlásením cez prehliadač a obnoviteľnými reláciami.",
  installSteps: [
    { label: "Nainštaluj cez npm alebo skriptom" },
    { label: "Prihlás sa v prehliadači, bez zadávania hesla" },
    { label: "Otvor chat a vyber si agenta" },
  ],
  featuresTitle: "Čo bude vedieť",
  features: [
    {
      title: "Odpovede naživo",
      text: "Konverzáciu vidíš v reálnom čase, s markdownom a prehľadom zmien v každom súbore, ktorý agent upraví.",
    },
    {
      title: "TUI na celú obrazovku",
      text: "Chat s bočným panelom, históriou relácií a ponukou príkazov: pohodlný ako editor.",
    },
    {
      title: "Obnoviteľné relácie",
      text: "S prepínačom --resume <id> nadviažeš na konverzáciu presne tam, kde si skončil.",
    },
    {
      title: "Pripravené na CI",
      text: "Mimo interaktívneho terminálu sa farby vypnú samy a API tokeny act_ ťa overia bez prehliadača.",
    },
  ],
  ctaTitle: "Chceš vedieť, keď vyjde?",
  ctaText: "Zatiaľ môžeš tých istých agentov používať na webe: rovnaký účet, rovnaké integrácie.",
  ctaLabel: "Ozvi sa nám",
};

const extension: ClientPageContent = {
  metaTitle: "Rozšírenie AgentCloud do prehliadača: už čoskoro",
  metaDescription:
    "Rozšírenie AgentCloud mieri do Chrome Web Store: bočný panel, ktorý pracuje na aktívnej karte s rovnakými agentmi.",
  badge: "Prehliadač",
  titleA: "Kopilot",
  titleB: "na každej karte",
  subtitle:
    "Bočný panel, ktorý vidí stránku pred tebou a používa tých istých agentov: zhrnie ju, vytiahne z nej údaje a odpovie podľa toho, čo máš práve otvorené.",
  available: false,
  statusLabel: "Čoskoro",
  statusNote:
    "Zatiaľ nie je zverejnené, mieri do Chrome Web Store. Takto bude fungovať, bez ručného nahrávania balíka.",
  backLabel: "Aplikácie a rozšírenia",
  installTitle: "Ako sa bude inštalovať",
  installNote:
    "Len z oficiálneho obchodu a s automatickými aktualizáciami: žiadny balík nahrávaný v režime vývojára.",
  installSteps: [
    { label: "Nainštaluj z Chrome Web Store" },
    { label: "Otvor bočný panel na karte, na ktorej pracuješ" },
    { label: "Prihlás sa rovnakým účtom ako na webe" },
  ],
  featuresTitle: "Čo bude vedieť",
  features: [
    {
      title: "Číta aktívnu kartu",
      text: "Vychádza z textu, tabuľky alebo formulára pred tebou, bez kopírovania a vkladania.",
    },
    {
      title: "Bočný panel",
      text: "Je hneď vedľa stránky, takže ti nikdy nezmizne z očí to, čo čítaš.",
    },
    {
      title: "Rovnaká relácia ako na webe",
      text: "Používa účet, ktorým si prihlásený: žiadny token netreba vkladať.",
    },
    {
      title: "Prehliadače Chromium",
      text: "Pre Chrome, Edge, Brave a Operu. Rovnakí agenti a integrácie ako na platforme.",
    },
  ],
  ctaTitle: "Chceš vedieť, keď vyjde?",
  ctaText:
    "Zatiaľ môžeš tých istých agentov používať na webe alebo v CLI: rovnaké účty, rovnaké integrácie.",
  ctaLabel: "Ozvi sa nám",
};

const desktop: ClientPageContent = {
  metaTitle: "Desktopová aplikácia AgentCloud: prečo si ju stiahnuť",
  metaDescription:
    "S desktopovou aplikáciou AgentCloud pracuje agent aj v tvojom počítači: tvoje priečinky a terminál, vlastný prehliadač, lokálne MCP servery a zašifrované kľúče. Čoskoro pre macOS, Windows a Linux.",
  badge: "Desktop",
  titleA: "Tvoj AI tím",
  titleB: "priamo v tvojom počítači",
  subtitle:
    "Na webe agent pracuje v cloude so súbormi, ktoré nahráš. S desktopovou aplikáciou pracuje aj v tvojom počítači: otvára tvoje priečinky, používa tvoj terminál a prehliada web za teba, vždy s tvojím povolením.",
  available: false,
  statusLabel: "Čoskoro",
  statusNote:
    "Hneď ako aplikáciu zverejníme, stiahneš si ju tu. Všetko ostatné môžeš medzitým používať na webe s rovnakým účtom.",
  backLabel: "Aplikácie a rozšírenia",
  release: {
    statusLabel: "Dostupné",
    statusNote: "Verzia {version}.",
    signedNote: "Pre macOS a Windows je podpísaná, takže ju systém rozpozná ako bezpečnú aplikáciu.",
    downloadTitle: "Stiahni si aplikáciu",
    downloadNote: "Vyber súbor pre svoj systém, nainštaluj ho a prihlás sa účtom AgentCloud.",
    labels: {
      "mac-arm64": "macOS (Apple Silicon, M1 a novšie)",
      "mac-x64": "macOS (Intel)",
      "mac-universal": "macOS",
      "win-x64": "Windows 10 a 11",
      "linux-AppImage": "Linux (.AppImage)",
      "linux-deb": "Linux (.deb, Ubuntu a Debian)",
    },
    unsignedWinTitle: "Ak Windows zobrazí „Systém Windows ochránil váš počítač“",
    unsignedWinText:
      "Aplikácia zatiaľ nie je podpísaná certifikátom, preto ťa Windows pri prvom spustení upozorní. Klikni na „Ďalšie informácie“ (More info) a potom na „Spustiť aj tak“ (Run anyway): stane sa to len raz.",
    allFiles: "Všetky verzie na GitHube",
    ctaLabel: "Vytvoriť účet",
  },
  comparison: {
    title: "Web alebo desktopová aplikácia: v čom je rozdiel",
    subtitle: "Rovnaký účet, rovnakí agenti a rovnaká história. Mení sa to, kde môže agent pracovať.",
    webLabel: "Na webe",
    clientLabel: "V desktopovej aplikácii",
    rows: [
      {
        topic: "Súbory a počítač",
        web: "Súbory nahrávaš do chatu ručne. S plánom sa príkazy spúšťajú na linuxovom stroji v cloude.",
        client:
          "Pripojíš priečinok vo svojom počítači: agent súbory číta, prehľadáva a upravuje a každá zmena čaká na tvoj súhlas. Terminál je priamo ten z tvojho počítača.",
      },
      {
        topic: "Ako agent pracuje",
        web: "Chat, vygenerované súbory a weby, projekty a naplánované automatizácie.",
        client:
          "Pracuje aj v tvojom počítači, s tromi úrovňami autonómie: na všetko sa pýta, súbory upravuje sám alebo robí všetko automaticky. V priečinkoch git používa samostatnú kópiu, ktorú použiješ alebo zahodíš.",
      },
      {
        topic: "Pripojené nástroje",
        web: "Online konektory ako Gmail, Shopify a Notion, k tomu zručnosti a doplnky.",
        client:
          "Navyše MCP servery spustené v tvojom počítači a tvoje API kľúče, zašifrované v systémovej kľúčenke a pred AI vždy skryté.",
      },
      {
        topic: "Prehliadanie webu",
        web: "Agent vyhľadáva a číta stránky zo servera, no weby za teba neotvára.",
        client:
          "Vstavaný prehliadač oddelený od tvojho: agent otvára weby a vypĺňa stránky a pri nových weboch, bankách a dôležitých akciách si pýta povolenie.",
      },
      {
        topic: "Kedy je lepší web",
        web: "Nič neinštaluješ, funguje z každého počítača a chaty zdieľaš odkazom. Naplánované automatizácie bežia v cloude, aj keď je počítač vypnutý.",
        client:
          "Okno len pre agenta a relácia, ktorá zostáva prihlásená. Práca v počítači sa zastaví, keď aplikáciu zavrieš.",
      },
    ],
    note: "Nemusíš si vyberať: web aj aplikácia fungujú spolu, s rovnakým účtom.",
  },
  installTitle: "Ako sa bude inštalovať",
  installNote: "Oficiálnym stiahnutím z tejto stránky.",
  installSteps: [
    { label: "Stiahni si balík pre svoj systém", code: "macOS — .dmg" },
    { label: "Windows", code: "Windows — .exe" },
    { label: "Linux", code: "Linux — .AppImage, .deb" },
    { label: "Prihlás sa rovnakým účtom a nájdeš tu svojich agentov" },
  ],
  featuresTitle: "Čo aplikácia vie",
  features: [
    {
      title: "Priečinky v tvojom počítači",
      text: "Agent pracuje s tvojimi súbormi bez toho, aby si ich nahrával. K citlivým súborom, ako sú .env a súkromné kľúče, sa nedostane.",
    },
    {
      title: "Terminál tvojho počítača",
      text: "Až 8 skutočných terminálov, ktoré používaš spolu s agentom.",
    },
    {
      title: "Jasné povolenia",
      text: "Schvaľuj každú dôležitú akciu alebo si urči, čo smie agent robiť sám a čo nikdy.",
    },
    {
      title: "Rovnaká platforma",
      text: "Rovnakí agenti, rovnaké integrácie a rovnaká história ako na webe.",
    },
  ],
  ctaTitle: "Chceš byť medzi prvými?",
  ctaText: "Zatiaľ môžeš s tými istými agentmi pracovať na webe, s rovnakým účtom.",
  ctaLabel: "Kontaktuj nás",
};

const copy: Record<DocumentedClientSlug, ClientPageContent> = { cli, extension, desktop };

export default copy;
