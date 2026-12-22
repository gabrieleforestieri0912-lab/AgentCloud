import type { ClientPageContent, DocumentedClientSlug } from "../../appClients";

const copy: Record<DocumentedClientSlug, ClientPageContent> = {
  cli: {
    metaTitle: "AgentCloud CLI: în curând",
    metaDescription:
      "CLI-ul AgentCloud este pe drum: agenți în scripturi, cron și pipeline-uri CI/CD, autentificare din browser și sesiuni pe care le poți relua. Vezi cum va funcționa.",
    badge: "Terminal",
    titleA: "Agenți AI",
    titleB: "în terminalul tău",
    subtitle:
      "Un singur program pentru toți agenții tăi: discuți într-un TUI pe tot ecranul, rulezi sarcini din scripturi și reiei sesiunea de ieri.",
    available: false,
    statusLabel: "În curând",
    statusNote:
      "Nu este încă publicat pe npm, dar acolo va ajunge. Iată cum va funcționa; deocamdată nu ai nimic de descărcat.",
    backLabel: "Aplicații și extensii",
    installTitle: "Cum se va instala",
    installNote:
      "Cu npm sau cu scriptul: ambele vor instala aceeași comandă agentcloud, cu autentificare din browser și sesiuni pe care le poți relua.",
    installSteps: [
      { label: "Instalează cu npm sau cu scriptul" },
      { label: "Autentifică-te din browser, fără să tastezi vreo parolă" },
      { label: "Deschide chatul și alege un agent" },
    ],
    featuresTitle: "Ce va face",
    features: [
      {
        title: "Răspunsuri în timp real",
        text: "Conversația apare pe măsură ce este scrisă, cu markdown și un diff pentru fiecare fișier modificat de agent.",
      },
      {
        title: "TUI pe tot ecranul",
        text: "Chat cu bară laterală, istoricul sesiunilor și meniu de comenzi: la fel de comod ca un editor.",
      },
      {
        title: "Sesiuni pe care le reiei",
        text: "Cu opțiunea --resume <id> continui o conversație exact de unde ai rămas.",
      },
      {
        title: "Pregătit pentru CI",
        text: "În afara unui terminal interactiv, culorile se dezactivează singure, iar tokenii API act_ fac autentificarea fără browser.",
      },
    ],
    ctaTitle: "Vrei să afli când se lansează?",
    ctaText:
      "Până atunci poți folosi aceiași agenți de pe site: același cont, aceleași integrări.",
    ctaLabel: "Ia legătura",
  },
  extension: {
    metaTitle: "Extensia de browser AgentCloud: în curând",
    metaDescription:
      "Extensia de browser AgentCloud vine în Chrome Web Store: un panou lateral care lucrează pe fila activă, cu aceiași agenți.",
    badge: "Browser",
    titleA: "Un copilot",
    titleB: "în fiecare filă",
    subtitle:
      "Un panou lateral care vede pagina la care te uiți și folosește aceiași agenți: rezumă, extrage date și răspunde pornind de la contextul din fața ta.",
    available: false,
    statusLabel: "În curând",
    statusNote:
      "Nu este încă publicată, dar va ajunge în Chrome Web Store. Iată cum va funcționa, fără niciun pachet de încărcat manual.",
    backLabel: "Aplicații și extensii",
    installTitle: "Cum se va instala",
    installNote:
      "Doar din magazinul oficial, cu actualizări automate: niciun pachet de încărcat în modul dezvoltator.",
    installSteps: [
      { label: "Instalează din Chrome Web Store" },
      { label: "Deschide panoul lateral pe fila în care lucrezi" },
      { label: "Autentifică-te cu același cont pe care îl folosești pe site" },
    ],
    featuresTitle: "Ce va face",
    features: [
      {
        title: "Citește fila activă",
        text: "Pornește de la textul, tabelul sau formularul din fața ta, fără copiere și lipire.",
      },
      {
        title: "Panou lateral",
        text: "Stă lângă pagină, așa că nu pierzi din ochi ce citești.",
      },
      {
        title: "Aceeași sesiune ca pe site",
        text: "Folosește contul cu care te-ai autentificat: niciun token de lipit.",
      },
      {
        title: "Browsere Chromium",
        text: "Creată pentru Chrome, Edge, Brave și Opera. Aceiași agenți și aceleași integrări ca pe platformă.",
      },
    ],
    ctaTitle: "Vrei să afli când se lansează?",
    ctaText:
      "Până atunci poți folosi aceiași agenți de pe site sau din CLI: aceleași conturi, aceleași integrări.",
    ctaLabel: "Ia legătura",
  },
  desktop: {
    metaTitle: "Aplicația desktop AgentCloud: de ce să o descarci",
    metaDescription:
      "Cu aplicația desktop AgentCloud, agentul lucrează și pe calculatorul tău: folderele și terminalul tău, un browser propriu, servere MCP locale și chei criptate. În curând pe macOS, Windows și Linux.",
    badge: "Desktop",
    titleA: "Echipa ta AI",
    titleB: "în calculatorul tău",
    subtitle:
      "Pe site, agentul lucrează în cloud cu fișierele pe care le încarci. Cu aplicația desktop lucrează și pe calculatorul tău: îți deschide folderele, îți folosește terminalul și navighează pe web pentru tine, cerându-ți permisiunea.",
    available: false,
    statusLabel: "În curând",
    statusNote:
      "Descărcarea va apărea aici imediat ce este publicată. Până atunci poți folosi tot restul pe site, cu același cont.",
    backLabel: "Aplicații și extensii",
    release: {
      statusLabel: "Disponibilă",
      statusNote: "Versiunea {version}.",
      signedNote:
        "Pe macOS și Windows este semnată, așa că sistemul o recunoaște ca aplicație sigură.",
      downloadTitle: "Descarcă aplicația",
      downloadNote:
        "Alege fișierul pentru sistemul tău, instalează-l și autentifică-te cu contul AgentCloud.",
      labels: {
        "mac-arm64": "macOS (Apple Silicon, M1 sau mai nou)",
        "mac-x64": "macOS (Intel)",
        "mac-universal": "macOS",
        "win-x64": "Windows 10 și 11",
        "linux-AppImage": "Linux (.AppImage)",
        "linux-deb": "Linux (.deb, Ubuntu și Debian)",
      },
      unsignedWinTitle: "Dacă Windows afișează „Windows v-a protejat PC-ul”",
      unsignedWinText:
        "Aplicația nu este încă semnată cu un certificat, așa că Windows te avertizează prima dată. Apasă „Mai multe informații” (More info), apoi „Rulează oricum” (Run anyway): se întâmplă o singură dată.",
      allFiles: "Toate versiunile pe GitHub",
      ctaLabel: "Creează un cont",
    },
    comparison: {
      title: "Site sau aplicație desktop: ce se schimbă",
      subtitle:
        "Același cont, aceiași agenți și același istoric. Diferă doar locul în care poate lucra agentul.",
      webLabel: "Pe site",
      clientLabel: "În aplicația desktop",
      rows: [
        {
          topic: "Fișiere și calculator",
          web: "Încarci manual fișierele în chat. Cu un plan, comenzile rulează pe o mașină Linux din cloud.",
          client:
            "Conectezi un folder de pe calculator: agentul citește, caută și editează fișierele, iar fiecare modificare așteaptă acordul tău. Terminalul este chiar cel al PC-ului tău.",
        },
        {
          topic: "Cum lucrează agentul",
          web: "Chat, fișiere și site-uri generate, proiecte și automatizări programate.",
          client:
            "Lucrează și pe calculatorul tău, cu trei niveluri de autonomie: întreabă la fiecare pas, editează singur fișierele sau face totul automat. În folderele git folosește o copie separată, pe care o aplici sau o respingi.",
        },
        {
          topic: "Instrumente conectate",
          web: "Conectori online precum Gmail, Shopify și Notion, plus competențe și pluginuri.",
          client:
            "În plus, servere MCP care rulează pe PC-ul tău și cheile tale API, criptate în seiful de chei al sistemului și niciodată arătate AI-ului.",
        },
        {
          topic: "Navigarea pe web",
          web: "Agentul caută și citește pagini de pe server, dar nu deschide site-uri pentru tine.",
          client:
            "Un browser integrat, separat de al tău: agentul deschide site-uri și completează pagini și îți cere permisiunea pentru site-uri noi, bănci și acțiuni importante.",
        },
        {
          topic: "Când e mai bun site-ul",
          web: "Nimic de instalat, merge de pe orice calculator și ai linkuri de chat de distribuit. Automatizările programate rulează în cloud chiar și cu PC-ul oprit.",
          client:
            "O fereastră doar pentru agent și o sesiune care rămâne autentificată. Lucrul pe calculatorul tău se oprește când închizi aplicația.",
        },
      ],
      note: "Nu trebuie să alegi: site-ul și aplicația funcționează împreună, cu același cont.",
    },
    installTitle: "Cum se va instala",
    installNote: "Cu o descărcare oficială de pe această pagină.",
    installSteps: [
      { label: "Descarcă pachetul pentru sistemul tău", code: "macOS — .dmg" },
      { label: "Windows", code: "Windows — .exe" },
      { label: "Linux", code: "Linux — .AppImage, .deb" },
      { label: "Autentifică-te cu același cont și îți regăsești agenții" },
    ],
    featuresTitle: "Ce face aplicația",
    features: [
      {
        title: "Folderele de pe calculatorul tău",
        text: "Agentul lucrează pe fișierele tale fără să le încarci. Fișierele sensibile, precum .env și cheile private, rămân interzise.",
      },
      {
        title: "Terminalul PC-ului tău",
        text: "Până la 8 terminale reale, pe care tu și agentul le folosiți împreună.",
      },
      {
        title: "Permisiuni clare",
        text: "Aprobi fiecare acțiune importantă sau stabilești tu ce poate face agentul singur și ce nu are voie niciodată.",
      },
      {
        title: "Aceeași platformă",
        text: "Aceiași agenți, aceleași integrări și același istoric pe care le vezi pe site.",
      },
    ],
    ctaTitle: "Vrei să fii printre primii?",
    ctaText: "Până atunci poți lucra cu aceiași agenți pe site, cu același cont.",
    ctaLabel: "Contactează-ne",
  },
};

export default copy;
