import type { Dictionary } from "../../dictionaries";
import type { DeepPartial } from "../../fallback";

const part: DeepPartial<Dictionary> = {
  navbar: {
    menuFooter: {
      marketplaceText: "Agenți AI gata să lucreze pentru afacerea ta.",
      solutionsText: "Planul potrivit pentru echipa ta, cu probă gratuită inclusă.",
      solutionsCta: "Vezi planurile",
      integrationsText: "Conectează instrumentele pe care le folosești deja, fără cod.",
    },
  },

  footer: {
    cookiePolicy: "Politica de cookie-uri",
    manageCookies: "Gestionează cookie-urile",
  },

  hero: {
    placeholderPrompts: [
      "Creează-mi un landing page pentru studioul meu de yoga",
      "Analizează-mi site-ul: www.site-ul-meu.ro",
      "Ce idei am ca să dezvolt o agenție de turism online?",
      "Răspunde la e-mailurile clienților din Gmailul meu",
      "Scrie postările de săptămâna aceasta pentru restaurantul meu",
    ],
    shopifyH1:
      "Agenți AI care se ocupă de asistența, comenzile și coșurile abandonate din magazinul tău Shopify.",
    shopifySubtitle:
      "Conectează Shopify din 2 clicuri. Agenții răspund clienților, urmăresc comenzile și recuperează coșurile, iar tu aprobi ce contează.",
    ctaStartFree: "Începe gratuit",
    ctaWatchDemo: "Vezi demo-ul de 60 s",
    noCardNote: "Fără card · Anulezi oricând",
    integrationsStripLabel: "Se conectează cu instrumentele tale",
  },

  auth: {
    login: {
      lastUsed: "Folosit ultima dată",
    },
  },

  howItWorks: {
    badge: "Cum funcționează",
    titleA: "De la primul mesaj",
    titleB: "la rezultat, în 4 pași",
    subtitle: "Alegi agentul, îți conectezi instrumentele și delegi munca: de restul se ocupă el.",
    cta: "Alege un agent",
    steps: [
      {
        title: "Alege un agent",
        desc: "Agenți incluși în plan: {count}, pentru clienți, vânzări, marketing și operațiuni. Configurare ghidată, fără cod.",
      },
      {
        title: "Conectează-ți instrumentele",
        desc: "Gmail, Calendar, WhatsApp, Shopify și celelalte instrumente se conectează din 2 clicuri, cu acces securizat. Fără chei de copiat, fără configurări complicate.",
      },
      {
        title: "Agentul lucrează pentru tine",
        desc: "Ceri în chat, iar agentul execută: răspunde clienților, pregătește oferte, face programări, trimite e-mailuri. Încearcă-l gratuit 14 zile, cu toate funcțiile.",
      },
      {
        title: "Gestionează totul dintr-un singur loc",
        desc: "Agenții activi, munca finalizată și abonamentul tău, sub control din panou, în orice moment.",
      },
    ],
    demoTitle: "Exemplu: de la produs la coș, fără să ieși din chat",
    demoStep1: "1. Alegi",
    demoStep2: "2. Conectezi",
    demoStep3: "3. Delegi",
    demoAgentName: "Agent Shopify",
    demoAgentPrice: "9,99 €/lună",
    demoAgentReady: "Gata de azi",
    demoConnected: "Magazin Shopify conectat",
    demoResult: "Link de coș gata → trimite-l clientului",
  },

  features: {
    badge: "Funcții",
    titleA: "Tot ce îți trebuie",
    titleB: "ca să delegi cu adevărat",
    subtitle:
      "Patru piloni, o singură platformă: îți alegi agentul, îți conectezi instrumentele și lucrezi din chat.",
    showDetails: "Vezi detaliile",
    items: [
      {
        title: "Agenți AI gata de folosit",
        desc: "Agenți: {count}, în categorii: {cats}. Configurare ghidată, prețuri clare.",
        details: [
          "Catalog cu prețuri și cazuri de utilizare pentru fiecare agent",
          "Probă gratuită de 14 zile, fără card",
          "Abonament lunar, anulezi oricând",
        ],
        cta: "Răsfoiește agenții",
      },
      {
        title: "Integrări din 2 clicuri",
        desc: "Shopify, Gmail, Calendar, Slack, HubSpot și multe altele: îți conectezi instrumentele fără să copiezi chei și fără să configurezi nimic.",
        details: [
          "Acces securizat, cu tokeni criptați",
          "Starea conexiunilor, vizibilă în panou",
          "Integrări noi, adăugate constant",
        ],
        cta: "Vezi integrările",
      },
      {
        title: "Chatul care chiar execută",
        desc: "Nu doar răspunsuri: agentul caută produse, creează linkuri de coș, face programări, trimite e-mailuri și generează fișiere.",
        details: [
          "Acțiuni reale: coș, comenzi, e-mail, calendar, fișiere",
          "Atașamente, dictare vocală și previzualizări generate",
          "Acțiuni sensibile doar cu aprobarea ta",
        ],
        cta: "Încearcă chatul",
      },
      {
        title: "Panou, rapoarte și export",
        desc: "Activitățile finalizate, agenții activi și abonamentul, sub control. Exporți rapoarte în PDF și Excel oricând ai nevoie.",
        details: [
          "Istoricul și activitatea fiecărui agent",
          "Export de rapoarte în PDF și Excel",
          "Gestionarea abonamentului și a consumului",
        ],
        cta: "Mergi la panou",
      },
      {
        title: "Agenți autonomi",
        desc: "Ore programate, execuție în fundal, aprobări acolo unde contează și reluare pas cu pas: treaba se face și când nu ești la birou.",
        details: [
          "Programări la orele și în fusul orar alese de tine",
          "Niveluri de autonomie L0–L3: pe ultimul îl activezi doar tu",
          "Reluarea rulărilor: revezi fiecare acțiune pas cu pas",
        ],
        cta: "Descoperă autonomia",
      },
    ],
  },

  problemSolution: {
    badge: "Problemă → Soluție pentru IMM-uri",
    titleA: "Acolo unde tu pierzi timp,",
    titleB: "agentul lucrează în locul tău",
    subtitle: "Trei blocaje tipice, rezolvate de agenți gata de folosit care lucrează din chat.",
    problemLabel: "Problemă",
    solutionLabel: "Soluție",
    seeAgent: "Vezi agentul",
    browseAll: "Răsfoiește toți agenții ({count})",
    items: [
      {
        problem: "Ore pierdute copiind comenzi și produse între Shopify, e-mail și foi de calcul.",
        solution:
          "Agentul Shopify caută în catalog, generează linkuri de coș și verifică starea comenzilor în timp real — direct din chat, fără copiat.",
        agent: "Agent Shopify",
        workflow: "Căutare în catalog → Recomandare → Coș rapid → Confirmare",
      },
      {
        problem: "Leaduri din formulare, fără follow-up și fără context.",
        solution:
          "Lead Capture preia contactul, validează e-mailul, completează profilul și anunță în Slack/HubSpot, cu un scor Ridicat/Mediu/Scăzut.",
        agent: "Agent Lead Capture",
        workflow: "Captare → Îmbogățire → Scor → Anunțarea echipei de vânzări",
      },
      {
        problem: "Recenzii Google și tichete care așteaptă prea mult un răspuns și îți știrbesc credibilitatea.",
        solution:
          "Agentul de recenzii monitorizează Google Business, analizează tonul și pregătește răspunsuri empatice pe care le aprobi; agentul de asistență te cheamă doar când e nevoie de un om.",
        agent: "Recenzii și reputație / Asistență",
        workflow: "Preluare → Analiza tonului → Ciornă → Publicare după aprobare",
      },
    ],
  },

  useCases: {
    badge: "Cazuri de utilizare pentru afacerea ta",
    titleA: "Câte un agent pentru",
    titleB: "fiecare muncă repetitivă",
    subtitle: "Exemple concrete de lucruri pe care le poți delega de la prima oră, cu agentul potrivit.",
    problemPrefix: "Problemă:",
    tryAgent: "Încearcă agentul",
    items: [
      {
        eyebrow: "E-commerce D2C",
        title: "Shopify: de la produs la coș, în chat",
        problem: "Comenzi copiate manual, linkuri de coș făcute greu, stoc neverificat.",
        agent: "Agent Shopify + Stoc și logistică",
        tasks: [
          "Căutare în catalog",
          "Link direct către coș",
          "Starea comenzii pe baza e-mailului",
          "Alerte de stoc",
        ],
      },
      {
        eyebrow: "Cabinet / Clinică / Salon",
        title: "Programări fără zeci de mesaje",
        problem: "E-mailuri peste e-mailuri doar ca să găsiți o dată.",
        agent: "Agent de programări în calendar",
        tasks: [
          "Disponibilitate din Google Calendar",
          "Programări cu Meet",
          "Mementouri",
          "Anulări",
        ],
      },
      {
        eyebrow: "Revânzare",
        title: "Răspunsuri rapide pentru cumpărători",
        problem: "Întrebările rămase fără răspuns te costă vânzări.",
        agent: "Mesaje de la cumpărători",
        tasks: [
          "Răspunsuri la mesajele cumpărătorilor",
          "Noutăți despre starea comenzii",
          "Gestionarea retururilor",
          "Preluare de către un om",
        ],
      },
      {
        eyebrow: "Revânzare",
        title: "Anunțuri pe mai multe canale (în curând)",
        problem: "Pierzi ore întregi creând anunțurile unul câte unul în fiecare marketplace.",
        agent: "Redactare și publicare de anunțuri",
        tasks: [
          "Titluri și descrieri generate cu AI",
          "Publicare pe mai multe canale de vânzare",
          "Optimizarea imaginilor",
          "Publicare în masă",
        ],
      },
    ],
  },

  security: {
    badge: "Securitate și confidențialitate",
    titleA: "Datele tale",
    titleB: "rămân ale tale",
    subtitle: "Protecție de nivel enterprise, fără griji: tu îți vezi de treabă, noi ne ocupăm de securitate.",
    cta: "Vezi confidențialitatea și termenii →",
    points: [
      {
        title: "Datele tale, separate",
        desc: "Fiecare cont își vede doar propriile date: agenții, conversațiile și achizițiile rămân private și separate de ale celorlalți.",
      },
      {
        title: "Conexiuni criptate",
        desc: "Conexiunile cu Shopify, Google și celelalte servicii sunt criptate și le poți revoca cu un clic, oricând vrei.",
      },
      {
        title: "Plăți sigure",
        desc: "Plăți prin Stripe și PayPal: nu vedem și nu păstrăm datele cardului tău.",
      },
      {
        title: "Acces protejat",
        desc: "Te autentifici cu e-mail sau Google, cu sesiuni securizate și control deplin din contul tău.",
      },
      {
        title: "Doar accesul necesar",
        desc: "Fiecare agent folosește doar integrările de care are nevoie, fără acces în plus.",
      },
      {
        title: "Transparență și control",
        desc: "Îți exporți sau îți ștergi datele oricând din setări, în conformitate cu GDPR.",
      },
    ],
    metaTitle: "Securitate și confidențialitate: cum îți protejăm datele | AgentCloud",
    metaDescription:
      "Criptare TLS și AES-256-GCM, date separate pe conturi, furnizori declarați și niciun model antrenat pe chaturile tale. Totul, explicat.",
    lead: "Pe pagina aceasta îți arătăm ce e sub capotă: ce protejăm, cum o facem și ce poți face tu. Detaliile juridice complete sunt în politica de confidențialitate — aici le explicăm pe înțelesul tuturor.",
    deepTitle: "Cum îți protejăm datele",
    deep: [
      {
        title: "Criptare la fiecare pas",
        text: "Tot ce circulă între browserul tău și AgentCloud trece prin TLS. Tokenii cu care conectezi Shopify, Google și celelalte servicii sunt criptați în repaus cu AES-256-GCM, iar cheile rămân pe server: nicio credențială nu stă în clar în baza de date.",
      },
      {
        title: "Date separate pe conturi",
        text: "Baza de date aplică securitate la nivel de rând (row level security): fiecare rând este vizibil doar pentru contul căruia îi aparține. Agenții, conversațiile, abonamentele și conexiunile altui utilizator nu pot fi accesate — prin construcție, nu pentru că promitem noi.",
      },
      {
        title: "Privilegii minime, peste tot",
        text: "Accesul la sisteme respectă principiul privilegiilor minime, secretele sunt criptate și gestionate doar pe server, iar limitarea numărului de cereri previne abuzurile. Fiecare agent folosește doar integrările de care are nevoie.",
      },
      {
        title: "Accesul la contul tău",
        text: "Te autentifici cu e-mail sau Google prin Supabase Auth: parolele sunt stocate doar ca hash-uri cu salt, niciodată în clar. Sesiunile sunt securizate, revoci integrările cu un clic, iar controlul rămâne în contul tău.",
      },
      {
        title: "Cardul tău rămâne la Stripe și PayPal",
        text: "Stripe și PayPal preiau direct datele cardului și ale plății. Serverele noastre primesc doar un token, rețeaua cardului și ultimele cifre: nu vedem și nu păstrăm niciodată numărul complet.",
      },
      {
        title: "Nu antrenăm modele pe chaturile tale",
        text: "Nu folosim conținutul chaturilor ca să antrenăm modele AI, nu îl vindem și nu îl folosim pentru publicitate. Răspunsurile sunt generate de modele terțe prin serviciul xKiro: ce date păstrează acestea explicăm în secțiunea 6 a politicii de confidențialitate.",
      },
      {
        title: "GDPR: export, ștergere, control",
        text: "Din setări îți poți exporta sau șterge datele oricând. Ca să îți exerciți drepturile (acces, rectificare, ștergere, opoziție), scrie-ne la privacy@agentcloud.agency: răspundem în condițiile prevăzute de lege.",
      },
    ],
    subprocessorsTitle: "Cine îți vede datele",
    subprocessorsText:
      "Puțini și toți declarați: aceștia sunt furnizorii care prelucrează date în numele nostru, fiecare strict în limitele rolului său.",
    subprocessors: [
      { name: "Supabase", role: "bază de date și autentificare" },
      { name: "Stripe", role: "plăți și facturare" },
      { name: "PayPal", role: "plăți și facturare" },
      { name: "Resend", role: "e-mailuri tranzacționale (bun venit, chitanțe, alerte)" },
      { name: "xKiro", role: "transmiterea cererilor către modelele AI" },
      {
        name: "Furnizorul modelului AI",
        role: "generarea răspunsurilor (îți spunem care este, la cerere)",
      },
      { name: "Google", role: "autentificarea cu contul Google și serviciile conectate" },
      { name: "Vercel", role: "găzduire și statistici web agregate" },
      { name: "Shopify, Slack, Notion, HubSpot…", role: "integrările pe care le conectezi tu" },
    ],
    transfersTitle: "Date în afara Europei",
    transfersText:
      "Unii furnizori se află în afara Spațiului Economic European: Vercel, Supabase și Stripe în Statele Unite, iar pentru prelucrarea AI, xKiro și furnizorii de modele, care se pot afla în alte țări. Pentru transferuri ne bazăm, acolo unde furnizorul le oferă, pe Clauzele Contractuale Standard ale Comisiei Europene sau pe certificarea EU-US Data Privacy Framework, împreună cu criptarea în tranzit.",
    faqTitle: "Întrebări frecvente despre securitate",
    faq: [
      {
        q: "Cine îmi poate citi conversațiile?",
        a: "Doar contul tău, datorită regulilor de securitate la nivel de rând din baza de date. Accesul operatorilor este limitat la strictul necesar din punct de vedere tehnic, conform principiului privilegiilor minime.",
      },
      {
        q: "Îmi folosiți datele ca să antrenați AI?",
        a: "Nu: nu folosim niciodată conținutul conversațiilor ca să antrenăm modele, nu îl vindem și nu îl folosim pentru publicitate. Răspunsurile sunt generate de modele terțe prin xKiro, care, potrivit politicii sale de confidențialitate, nu stochează conținutul în funcționarea normală. Detaliile sunt în politica de confidențialitate.",
      },
      {
        q: "Unde sunt stocate datele mele?",
        a: "Pe infrastructura administrată de Supabase și Vercel, cu criptare în tranzit și în repaus. Detaliile despre furnizori și transferuri sunt mai sus.",
      },
      {
        q: "Pot șterge tot?",
        a: "Da: din setări îți poți exporta datele în format JSON și îți poți șterge contul împreună cu datele lui. Pentru solicitări specifice, scrie-ne la privacy@agentcloud.agency.",
      },
      {
        q: "Cum raportez o vulnerabilitate?",
        a: "Scrie-ne la privacy@agentcloud.agency, cu detalii: citim fiecare raport și răspundem. Le mulțumim tuturor celor care ne ajută să facem platforma mai sigură.",
      },
    ],
    ctaTitle: "Restul e în politică",
    ctaText:
      "Politica de confidențialitate și termenii conțin toate detaliile: scopuri, perioade de păstrare, drepturi și persoane împuternicite.",
    ctaPrimary: "Politica de confidențialitate",
    ctaSecondary: "Termenii de serviciu",
  },

  integrations: {
    badge: "Integrări",
    titleA: "Tot ce îi trebuie unei afaceri,",
    titleB: "rezolvat.",
    subtitle: "",
    cta: "Explorează integrările AgentCloud",
    summary: "Deja disponibile: {live} • se conectează din 2 clicuri, în siguranță.",
    liveHeading: "Active — gata de folosit",
    comingShort: "În curând, încă {count}",
    points: [
      {
        title: "Site-ul tău, pe domeniul tău",
        desc: "Creează site-ul afacerii și conectează-l la domeniul pe care îl ai deja.",
      },
      {
        title: "Plăți, în numele tău",
        desc: "Încasezi prin propriul cont, cu un checkout care îți reprezintă afacerea.",
      },
      {
        title: "E-mailuri și postări, cu acordul tău",
        desc: "Ted pregătește e-mailurile și postările, apoi îți cere aprobarea înainte să trimită ceva.",
      },
      {
        title: "Un număr de telefon la care răspunde Ted",
        desc: "Oferă-le clienților un număr dedicat, la care Ted răspunde și le direcționează cererile.",
      },
      {
        title: "Merge cu aplicațiile pe care le folosești",
        desc: "Conectează instrumentele de zi cu zi și adu-le în fluxurile de lucru ale agenților tăi.",
      },
      {
        title: "Datele tale rămân ale tale",
        desc: "Păstrezi controlul asupra conturilor și informațiilor și revoci accesul oricând vrei.",
      },
    ],
    categories: {
      "E-commerce": "E-commerce",
      Payments: "Plăți",
      Messaging: "Mesagerie",
      "Social & Ads": "Social media și reclame",
      Advertising: "Publicitate",
      Analytics: "Analiză",
      Calendar: "Calendar",
      Meetings: "Întâlniri",
      "Email Service": "Serviciu de e-mail",
      "Email Marketing": "E-mail marketing",
      Scheduling: "Programări",
      CRM: "CRM",
    },
  },

  marketplace: {
    badge: "Magazin de agenți AI",
    titleA: "Alege un agent.",
    titleB: "Pune la treabă un flux de lucru.",
    subtitle:
      "Un marketplace de agenți AI gata de lansare, care planifică sarcini, execută fluxuri de lucru și se conectează la instrumentele pe care echipa ta le folosește deja.",
    quickSolutions: [
      {
        title: "Agent Shopify",
        description: "Caută produse și creează linkuri de coș",
      },
      {
        title: "Starea comenzii",
        description: "Verifică starea comenzilor în timp real",
      },
      {
        title: "Captare de leaduri",
        description: "Preia leadurile din site și anunță echipa de vânzări",
      },
      {
        title: "Calificare de leaduri",
        description: "Îmbogățește și califică automat contactele",
      },
    ],
    browseAll: "Răsfoiește toți agenții",
    customTitle: "Ai nevoie de un agent personalizat?",
    customText:
      "Descrie-ne fluxul de lucru. Noi proiectăm agentul, îți conectăm instrumentele și livrăm automatizarea.",
    buildCustom: "Cere un agent personalizat",
    previewMeta: "Agenți: {count} • Categorii: {cats} • de la {price}/lună",
    previewTitle: "O privire în marketplace",
    previewSubtitle:
      "Prețuri clare, configurare ghidată și integrări incluse. Încearcă-i gratuit înainte să te decizi.",
    viewAllLink: "Vezi tot →",
    viewDetailsLink: "Vezi detaliile",
    previewStats: "Agenți: {count} • Categorii: {cats} • de la {price}/lună",
    couponPublic: {
      enabled: "Reducere de 50% activă (max. 20 de utilizări)",
      disabled: "Cupon expirat (max. 20 de utilizări)",
      banner: "50% reducere la agenții de 4,99–9,99 € cu AGENTCLOUD50",
      inBanner: "Reducere de 50% activă (max. 20 de utilizări)",
      expired: "Cupon expirat: AGENTCLOUD50",
      applied: "Cupon aplicat: AGENTCLOUD50",
      error: "Cupon invalid sau expirat",
      enterCode: "Introdu codul de reducere",
      appliedSuccessfully: "Cuponul a fost aplicat",
      insufficientUses: "Cupon epuizat (20 de utilizări)",
    },
  },

  cta: {
    title: "Agenții tăi sunt gata. Tu?",
    inputLabel: "Descrie ce vrei să automatizezi",
    placeholder: "Cere-i unui agent să răspundă la e-mailurile de azi ale clienților…",
    send: "Trimite",
    note: "14 zile gratuit, fără card.",
    browse: "Răsfoiește agenții",
  },

  faq: {
    badge: "Întrebări frecvente",
    titleA: "Întrebări",
    titleB: "frecvente",
    stillQuestions: "Mai ai întrebări?",
    contactSupport: "Contactează asistența",
    docsSearch: "Caută în documentație",
    extra: [
      {
        q: "Ce se întâmplă dacă agentul greșește și cum funcționează aprobările?",
        a: "Acțiunile care modifică date (trimiterea de e-mailuri, crearea de comenzi, publicarea) pot necesita aprobarea ta înainte de execuție. Fiecare rulare este înregistrată în panou, cu date de intrare, rezultat și stare, ca să o poți opri sau corecta oricând.",
      },
      {
        q: "Ce model AI este folosit?",
        a: "Agenții folosesc modele lingvistice mari ale unor terți, la care avem acces prin serviciul xKiro. Modelul se poate schimba în timp: dacă vrei să știi pe care îl folosim astăzi, scrie-ne la privacy@agentcloud.agency.",
      },
      {
        q: "Cum funcționează creditele?",
        a: "Proba gratuită de 14 zile include 1.000 de credite (1 credit = 1 mesaj către un agent) și toate funcțiile. Planurile plătite (Basic, Pro, Max) includ un număr lunar de credite; când se termină, poți trece la un plan superior.",
      },
      {
        q: "Cum anulez și cum cer o rambursare?",
        a: "Anulezi oricând, cu un clic, din panou — planul rămâne activ până la sfârșitul perioadei de facturare. Rambursările urmează Politica de rambursare (/refunds), pentru erori de facturare sau defecte ale serviciului.",
      },
      {
        q: "Cu ce instrumente funcționează astăzi?",
        a: "Shopify și WooCommerce pentru magazine online, plus alte 21 de instrumente conectabile (23 în total), printre care Gmail, Google Sheets, Mailchimp, HubSpot și Slack. Vezi starea actualizată pe /integrations.",
      },
    ],
    items: [
      {
        q: "Ce este AgentCloud?",
        a: "AgentCloud este o platformă de agenți AI gata construiți, care îți duc afacerea înainte: asistență pentru clienți, leaduri, vânzări, comenzi, programări și marketing, în instrumentele pe care le folosești deja, fără să scrii cod.",
      },
      {
        q: "Pentru cine este AgentCloud?",
        a: "Pentru oricine are o afacere, de orice fel: magazine online, cabinete, agenții, afaceri locale, fondatori și echipe care vor să automatizeze munca de zi cu zi fără să angajeze programatori.",
      },
      {
        q: "Cât durează configurarea?",
        a: "Îți conectezi instrumentele în aproximativ 5 minute, iar agentul se apucă imediat de lucru. Câteva clicuri, fără cod.",
      },
      {
        q: "Unde sunt stocate datele și respectați GDPR?",
        a: "Datele sunt criptate în tranzit, iar tokenii integrărilor și în repaus. Găzduirea, baza de date și plățile (Vercel, Supabase, Stripe) funcționează pe baza Clauzelor Contractuale Standard ale UE; pentru prelucrarea AI folosim xKiro și furnizorul modelului, așa cum este descris în politica de confidențialitate. Revoci conexiunile cu un clic, îți exporți sau ștergi datele oricând ori ne ceri acordul de prelucrare a datelor (DPA) la privacy@agentcloud.agency.",
      },
    ],
  },

  waitlist: {
    limitedAccess: "Acces anticipat",
    title: "Înscrie-te pe",
    titleAccent: "lista de așteptare",
    subtitle:
      "Fii printre primii care descoperă automatizarea cu AI. Înscrierile sunt deschise, fără limită de locuri.",
    takenSpots: "Înscriși",
    successTitle: "Ești pe listă!",
    successText: "Te anunțăm când AgentCloud este gata.",
    fullTitle: "Lista de așteptare s-a închis",
    fullText: "Platforma este activă: autentifică-te sau creează un cont.",
    emailButton: "Scrie-ne un e-mail",
    emailModalTitle: "Trimite-ne un mesaj",
    emailModalPlaceholder: "Scrie mesajul aici...",
    emailModalSend: "Trimite e-mailul",
    emailModalCancel: "Anulează",
    placeholder: "Introdu adresa ta de e-mail",
    joining: "Se înscrie...",
    joinWaitlist: "Înscrie-te pe listă",
    continueWithGoogle: "Continuă cu Google",
    orWithEmail: "sau cu e-mailul",
    redirectingToGoogle: "Te redirecționăm către Google...",
    agreeNote: "Prin înscriere, accepți să primești noutăți despre AgentCloud.",
    alreadyOnList: "Acest e-mail este deja pe lista de așteptare",
    somethingWrong: "Ceva nu a mers bine",
    networkError: "Eroare de rețea. Încearcă din nou.",
    emailSubject: "Întrebare despre AgentCloud",
    followUpdates: "Urmărește-ne pentru noutăți:",
    heroTitleA: "Agenți AI care lucrează",
    heroTitleB: "pentru afacerea ta.",
    heroSub:
      "Creează agenți AI care răspund clienților, se ocupă de e-mailuri și automatizează fluxuri de lucru în timp ce dormi. Fără cod.",
    heroTrust: "Fără spam. Un singur e-mail, când îți vine rândul. Te dezabonezi cu 1 clic.",
    heroCta: "Înscrie-te pe listă",
    heroCta2: "Explorează agenții",
    heroJoined: "Ești pe listă",
    demoLiveBadge: "Demo live",
    demoInputPlaceholder: "Întreabă agentul...",
    demoWelcome:
      "Salut! Sunt AgentCloud. Întreabă-mă cum poți automatiza asistența, vânzările sau orice flux de lucru.",
    demoSuggestions: [
      "Cum îmi pot automatiza magazinul Shopify?",
      "Arată-mi cum se sincronizează comenzile și coșul",
      "Cum gestionați răspunsurile pe WhatsApp?",
      "Ce poate face un agent pentru leaduri?",
    ],
    howItWorksBadge: "Cum funcționează",
    howItWorksTitle: "De la idee la rezultat, în 3 acte.",
    step1Title: "Creezi agentul",
    step1Desc:
      "Descrii ce vrei, în cuvinte simple. Alegi un șablon (E-commerce, Asistență, Marketing) și îl personalizezi fără cod.",
    step1MockTitle: "Constructor de agenți",
    step1MockDesc: "Agent Shopify • Agent de asistență • Captare de leaduri",
    step2Title: "Agentul lucrează",
    step2Desc:
      "Agentul răspunde pe WhatsApp, sincronizează Shopify, trimite e-mailuri și îți anunță echipa pe Slack — 24/7.",
    step2Check1: "Răspunde pe WhatsApp",
    step2Check2: "Sincronizează Shopify",
    step2Check3: "Trimite e-mailul și notificarea pe Slack",
    step3Title: "Vezi rezultatele",
    step3Desc:
      "Fiecare conversație devine o sarcină finalizată, un lead captat, o comandă urmărită. Totul, măsurabil în panou.",
    socialBadge: "Dovezi",
    socialTitle: "Alegerea celor care automatizează.",
    statAgents: "Agenți creați",
    statTasks: "Sarcini finalizate",
    statTime: "Ore economisite / lună",
    statUsers: "Utilizatori pe listă",
    inList: "pe listă",
    queueTitle: "Poziția ta pe listă",
    queueSubtitle: "Invită prieteni ca să urci în clasament. Fiecare prieten = +1 loc.",
    queuePosition: "Ești pe locul #",
    queueOf: "din",
    queueInvited: "Prieteni invitați:",
    queueFriends: "în total",
    queueLinkLabel: "Linkul tău de invitație",
    queueCopy: "Copiază",
    queueCopied: "Copiat!",
    queueShare: "Distribuie și urcă în clasament",
    queueRule:
      "Regula: când inviți prieteni, urci pe listă și primești acces prioritar la lansare.",
    shareWhatsapp: "WhatsApp",
    shareX: "X",
    shareEmail: "E-mail",
    shareSms: "SMS",
    shareText:
      "Folosesc AgentCloud — agenți AI care lucrează în timp ce dormi. Înscrie-te pe lista de așteptare cu linkul meu:",
    faqBadge: "Întrebări frecvente",
    faqTitle: "Întrebări frecvente",
    faqCta: "Mai ai nelămuriri?",
    faqOpen: "Vezi întrebările frecvente",
    faqItems: [
      {
        q: "Ce primesc dacă mă înscriu?",
        a: "Acces prioritar la lansarea din 1 octombrie, poziția ta vizibilă pe listă și un link de invitație cu care urci. Invitațiile se trimit în valuri, după ordinea de pe listă și numărul de prieteni invitați.",
      },
      {
        q: "Trebuie să scriu cod sau să configurez ceva?",
        a: "Nu. Descrii ce vrei să automatizezi, alegi un șablon și conectezi instrumentele cu un clic (Shopify, Gmail, Slack etc.). Fără cod.",
      },
      {
        q: "Cât costă?",
        a: "Gratuit pe durata listei de așteptare. La lansare, planuri de la 9,99 €/lună (3 agenți + 1.000 de credite) și pachete. Fără obligații, anulezi oricând.",
      },
      {
        q: "Când ajung invitațiile?",
        a: "Din 1 octombrie 2026, în tranșe. Cu cât te înscrii mai devreme și inviți mai mulți prieteni, cu atât primești invitația mai repede.",
      },
    ],
    footerCtaTitle: "Gata să îți creezi primul agent?",
    footerCtaSubtitle: "Alătură-te celor care automatizează deja asistența, vânzările și operațiunile.",
    noSpam: "Fără spam. Te dezabonezi cu 1 clic.",
    welcomeTitle: "Bine ai venit la AgentCloud!",
    welcomeSubtitle: "Ești oficial pe listă. Cum te cheamă? Ca să te întâmpinăm cum se cuvine.",
    welcomePlaceholder: "Numele tău",
    welcomeSave: "Salvează și continuă",
    welcomeSkip: "Sari peste deocamdată",
    welcomeSaving: "Se salvează...",
    welcomeSaved: "Perfect! Ne vedem curând — te anunțăm la lansare.",
    welcomeError: "Numele nu a putut fi salvat. Încearcă din nou.",
    welcomeNameRequired: "Introdu numele tău.",
    welcomeNameTooLong: "Numele este prea lung (max. 80 de caractere).",
    invalidRequest: "Cerere invalidă.",
    navJoin: "Înscrie-te pe lista de așteptare",
    navJoinShort: "Înscrie-te",
    demoTyping: "AgentCloud scrie…",
    modalClose: "Închide",
    piattaformaBadge: "Platforma",
    piattaformaTitle: "Automatizezi fără să scrii cod",
    piattaformaSub:
      "AgentCloud este un marketplace de agenți AI autonomi: alegi unul, îți conectezi instrumentele și îl lași să lucreze pentru tine — 24/7, pe WhatsApp, e-mail, Shopify și nu numai.",
    piattaformaF1Title: "Agenți autonomi",
    piattaformaF1Desc:
      "Fiecare agent are un obiectiv clar: vinde, răspunde, programează, facturează. Decide și acționează singur.",
    piattaformaF2Title: "Integrați cu instrumentele tale",
    piattaformaF2Desc:
      "Shopify, Gmail, Calendar, Sheets, Slack, Notion, HubSpot — le conectezi în 2 minute.",
    piattaformaF3Title: "Fără cod, în siguranță",
    piattaformaF3Desc:
      "Configurare ghidată, tokeni criptați, pregătit pentru GDPR. Nu antrenăm niciodată modele pe datele tale.",
    agentiBadge: "Agenți în acțiune",
    agentiTitle: "Tu alegi agentul, el face restul",
    agentiCta: "Înscrie-te pe lista de așteptare",
    heroDateLabel: "Termen • Lansare oficială",
    heroDateDetails: "16:00",
    heroDateNote:
      "Aceeași dată ca în proxy-ul {launchat} și în numărătoarea inversă de mai jos — nicio altă dată.",
    chiSiamoBadge: "Despre noi",
    chiSiamoTitle: "Trei oameni, o platformă",
    chiSiamoSub:
      "Construim AgentCloud cu roluri clare și fără vorbe goale: produs solid, comunicare limpede, conturi în ordine.",
    foundersGabRole: "Dezvoltator",
    foundersAlleRole: "Social media și marketing",
    foundersMatteoRole: "Stripe și prețuri",
    teamPhotosNote: "Fotografii reale cu echipa — fără imagini de umplutură. Ne găsești pe pagina",
    teamPhotosLink: "Despre noi",
    integrazioniBadge: "Integrări",
    integrazioniTitle: "Conectat la ce folosești deja",
    integrazioniSub: "Conectare în 2 minute, tokeni criptați, deconectare cu 1 clic.",
    integrazioniCta: "Înscrie-te pe lista de așteptare →",
    integrazioniMore: "Urmează și altele: WhatsApp, WooCommerce, PayPal, Stripe, TikTok, Analytics…",
    customBadge: "Agenți personalizați",
    customTitle: "Fluxul tău de lucru e unic. La fel și agentul tău.",
    customSub:
      "Spune-ne ideea ta în 2 minute. Îți conectăm instrumentele și îți livrăm agentul gata de lucru în 3-7 zile — fără cod, doar rezultate.",
    customB1Title: "Proiectat pe măsură",
    customB1Desc: "Îți analizăm procesul și proiectăm agentul care vorbește limba afacerii tale.",
    customB2Title: "Integrări reale",
    customB2Desc:
      "Conectăm Shopify, Gmail, Slack, Stripe, Sheets și celelalte instrumente pe care le folosești zilnic.",
    customB3Title: "Livrare rapidă",
    customB3Desc:
      "Primești agentul configurat, testat și deja în panoul tău. Asistența la lansare este inclusă.",
    customFormTitle: "Spune-ne ideea ta",
    customFormHint: "2 minute, fără obligații. Răspundem în 24 de ore cu o propunere clară.",
    customIdeaPh: "Ex.: un agent care citește e-mailurile, pregătește oferte și le trimite...",
    customIntegrationsPh: "Shopify, Gmail, Slack...",
    customBudgetPh: "Ex.: 500-1.500 €",
    customCta: "Cere-ți agentul",
    customNote: "Primești o propunere și o ofertă de preț, fără nicio obligație.",
    socialPreviewBadge: "Previzualizarea agenților disponibili • numărătoarea inversă a început",
    agentPreviewNote: "Disponibil în previzualizare",
    rankTitle: "Poziția ta în clasament",
    rankPointsText:
      "Total puncte: {points} — {referrals} din invitații (3×{count}) + {instagram} din Instagram",
    rankShareHint: "Distribuie linkul ca să urci — fiecare prieten te duce mai sus.",
    rankPointsLabel: "Total puncte",
    rankGenerating: "Se generează...",
    rankAheadTitle: "Cei 5 dinaintea ta",
    rankAheadRow: "înaintea ta",
    rankTopNote: "Ești printre primii! Nu e nimeni înaintea ta — invită prieteni ca să rămâi în top.",
    rankQueueLine: "Ești pe locul #{position} din {total}",
    rankDetailsCta: "Vezi detaliile invitațiilor",
    mockNav: ["Panou", "Chat", "Agenți", "Integrări", "Facturare", "Setări"],
    mockUsageLabel: "Consum",
    mockTasksLabel: "Sarcini finalizate",
    mockExampleBadge: "Exemplu",
    mockDaysLabel: "7 zile",
    welcomeNote: "Poți sări peste acest pas — îl adaugi mai târziu din profil.",
    welcomeThanks: "Mulțumim!",
    welcomeThanksName: "Mulțumim, {name}!",
  },

  contact: {
    badge: "Contact",
    title: "Ia legătura cu noi",
    subtitle:
      "Ai o întrebare despre AgentCloud, ai nevoie de ajutor la configurare sau vrei să discutăm un parteneriat? Abia așteptăm să ne scrii.",
    emailUs: "Scrie-ne un e-mail",
    responseTime: "Timp de răspuns",
    reply24: "Răspundem în 24 de ore",
    weekdays: "În zilele lucrătoare: de obicei 2-4 ore",
    enterprise: "Enterprise: asistență dedicată",
    sendMessage: "Trimite un mesaj",
    sendMessageHint: "Completează formularul și revenim către tine în scurt timp.",
    name: "Nume",
    namePh: "Numele tău",
    email: "E-mail",
    emailPh: "tu@companie.com",
    subject: "Subiect",
    message: "Mesaj",
    messagePh: "Spune-ne de ce ai nevoie...",
    sendButton: "Trimite mesajul",
    successTitle: "Mesaj trimis!",
    successText: "Mulțumim, {name}. Am primit mesajul tău și îți răspundem în 24 de ore.",
    close: "Închide",
    reasons: [
      "Întrebare generală",
      "Vânzări",
      "Asistență",
      "Agent personalizat",
      "Parteneriat",
      "Altceva",
    ],
    customTopic: "Agent personalizat",
    paymentsPaused:
      "Achizițiile online se deschid în curând. Spune-ne ce plan sau agent vrei: îl activăm noi și te ajutăm să îl configurezi.",
    selected: "Selectat: {subject}",
    somethingWrong: "Ceva nu a mers bine",
    failedSend: "Mesajul nu a putut fi trimis",
  },

  about: {
    backHome: "Înapoi acasă",
    badge: "Echipa noastră",
    titleA: "Despre noi:",
    titleB: "echipa din spatele AgentCloud",
    subtitle:
      "Suntem o echipă de tineri întreprinzători care au decis să îi ajute pe ceilalți să câștige timp la muncă și la învățat, cu ajutorul agenților cloud.",
    missionTitle: "Misiunea noastră",
    missionText:
      "Vrem ca inteligența artificială să fie utilă în viața reală: agenți cloud care te sprijină la muncă și te ajută la învățat, ca tu să te concentrezi pe ce contează cu adevărat.",
    teamIntro:
      "În spatele AgentCloud este o echipă mică, unită de dorința de a construi instrumente simple și cu adevărat utile. Fiecare dintre noi pune la bătaie ce știe mai bine, ca agenții cloud să ajungă la oricine are nevoie de ei.",
    members: [
      {
        name: "Numele tău",
        role: "Cofondator și CEO",
        bio: "Viziunea și strategia produsului.",
      },
      {
        name: "Numele tău",
        role: "Cofondator și CTO",
        bio: "Tehnologie și dezvoltarea agenților cloud.",
      },
      {
        name: "Numele tău",
        role: "Cofondator și COO",
        bio: "Operațiuni, asistență și creștere.",
      },
    ],
    valuesTitle: "Ce ne ghidează",
    values: [
      {
        title: "Simplitate",
        text: "Credem că AI-ul trebuie să fie pentru toată lumea - fără cod, fără complicații.",
      },
      {
        title: "Utilitate reală",
        text: "Fiecare agent cloud este construit ca să rezolve o problemă concretă de la muncă sau de la studii.",
      },
      {
        title: "Creșterea oamenilor",
        text: "Îi ajutăm pe studenți și pe cei care lucrează să facă mai mult, cu mai puțin efort.",
      },
    ],
    ctaTitle: "Hai să construim împreună viitorul muncii și al învățării.",
    ctaText: "Explorează agenții noștri cloud sau vorbește direct cu echipa - suntem aici să te ajutăm.",
    ctaContact: "Contactează-ne",
    metaTitle: "Despre noi | AgentCloud — echipa care aduce agenții cloud la muncă și la studii",
    metaDescription:
      "Suntem o echipă de tineri întreprinzători care îi ajută pe ceilalți să câștige timp la muncă și la învățat, cu ajutorul agenților cloud.",
    jsonLdName: "Despre noi | AgentCloud",
  },

  bundleDetail: {
    allBundles: "Toate pachetele",
    includedAgents: "Agenți incluși",
    standalone: "separat",
    bundleIncludesTitle: "Fiecare pachet include",
    quickSetupDesc: "Configurare ghidată, fără cod",
    nativeIntegrationsDesc: "Integrări native cu instrumentele tale",
    prioritySupportDesc: "Asistență prioritară prin chat",
    autoUpdatesDesc: "Actualizări automate ale agenților",
    noCommitmentDesc: "Fără obligații, anulezi oricând",
    monthly: "Lunar",
    quarterlyShort: "Trim.",
    yearly: "Anual",
    pricePerMonth: "/lună",
    pricePerMonthQuarterly: "/lună (facturat trimestrial)",
    pricePerMonthYearly: "/lună (facturat anual)",
    savings: "reducere",
    total: "Total",
    priceWithoutBundle: "Preț fără pachet",
    cancelAnytime: "Anulezi oricând",
    freeUpdates: "Actualizări gratuite",
    setupFast: "Gata în 5 minute",
    savingsNote: "Economisești până la 30% cu planurile trimestriale și anuale.",
    youSave: "Economisești",
  },

  marketplaceGrid: {
    featuredTitle: "Pentru început",
    otherAgents: "Alți agenți",
    searchPlaceholder: "Caută agenți după nume, categorie sau funcție...",
    agentsFound: "agenți găsiți",
    filters: "Filtre",
    all: "Toate",
    noAgentsFound: "Niciun agent găsit",
    tryDifferentCategory: "Încearcă o altă categorie",
    soon: "În curând",
    noUpcomingMatch: "Niciun agent viitor nu corespunde căutării tale.",
  },

  marketplacePage: {
    bundlesAndSave: "Pachete avantajoase",
    bundlesDesc: "Grupează agenții și economisește până la 30% cu planurile trimestriale și anuale",
    viewAll: "Vezi tot",
    customTitle: "Personalizat",
    cantFindAgent: "Nu găsești agentul de care ai nevoie?",
    customDesc:
      "Contactează-ne și îl proiectăm pe măsura afacerii tale. Îți conectăm instrumentele și îți livrăm automatizarea gata de folosit.",
    contactUs: "Contactează-ne",
    askOurAI: "Întreabă AI-ul nostru",
    couponPublic: {
      enabled: "Reducere de 50% activă (max. 20 de utilizări)",
      disabled: "Cupon expirat (max. 20 de utilizări)",
      banner: "50% reducere la agenții de 4,99–9,99 € cu AGENTCLOUD50",
      inBanner: "Reducere de 50% activă (max. 20 de utilizări)",
      expired: "Cupon expirat: AGENTCLOUD50",
      applied: "Cupon aplicat: AGENTCLOUD50",
      error: "Cupon invalid sau expirat",
      enterCode: "Introdu codul de reducere",
      appliedSuccessfully: "Cuponul a fost aplicat",
      insufficientUses: "Cupon epuizat (20 de utilizări)",
    },
  },

  bundlePage: {
    bundlesAndSave: "Pachete avantajoase",
    aiAgentBundles: "Pachete de agenți AI",
    bundlesDescription:
      "Pachete de agenți AI cu oferte trimestriale și anuale. Economisești până la 30% față de prețul agenților luați separat.",
    bundlesDescriptionMeta:
      "Pachete de agenți AI cu oferte trimestriale și anuale. Economisești până la 30%.",
    groupAndSave:
      "Grupează agenții de care ai nevoie și economisește până la 30%. Alege planul trimestrial sau anual și automatizează-ți afacerea.",
    quarterlyPlan: "Plan trimestrial",
    yearlyPlan: "Plan anual",
    availableBundles: "Pachete disponibile",
    noBundleFits: "Niciun pachet nu ți se potrivește?",
    customBundleDesc:
      "Creează-ți propriul pachet din agenții de care ai nevoie. Contactează-ne pentru o ofertă pe măsură.",
    contactUs: "Contactează-ne",
    askOurAI: "Întreabă AI-ul nostru",
    custom: "Personalizat",
    seeSingleAgents: "Vezi agenții individuali",
    metaTitle: "Pachete de agenți AI — economisești până la 30%",
    metaDescription:
      "Pachete de agenți AI cu oferte trimestriale și anuale. Economisești până la 30% față de prețul agenților luați separat. E-commerce, Marketing, Operațiuni și All-in-One.",
  },

  mobile: {
    backHome: "Înapoi acasă",
    badge: "Aplicație mobilă",
    titleA: "AgentCloud",
    titleB: "în buzunarul tău",
    subtitle:
      "Aplicația mobilă AgentCloud este pe drum: îți iei agenții AI cu tine și duci treaba mai departe de pe telefon.",
    comingSoon: "În curând",
    comingSoonTitle: "Construim aplicația mobilă",
    comingSoonText:
      "iOS și Android, cu notificări push, chat în timp real și aprobarea acțiunilor agenților dintr-o atingere. Vine în curând — iată ce vei putea face.",
    featuresTitle: "Ce vei putea face",
    features: [
      {
        title: "Agenții, oriunde",
        text: "Îți deschizi agenții AI oriunde te afli, fără să te întorci la calculator.",
      },
      {
        title: "Notificări push",
        text: "Afli imediat când un agent termină o sarcină sau are nevoie de aprobarea ta.",
      },
      {
        title: "Acțiuni dintr-o atingere",
        text: "Aprobi, editezi sau anulezi acțiunile agenților direct de pe telefon.",
      },
      {
        title: "Totul sincronizat",
        text: "Conversațiile, agenții și istoricul rămân sincronizate cu platforma web.",
      },
    ],
    platformsTitle: "Disponibilă în curând pe",
    ios: "iOS",
    android: "Android",
    storesNote: "În curând în App Store și Google Play.",
    webCtaTitle: "Până atunci, AgentCloud rulează deja în browserul tău",
    webCtaText:
      "Platforma completă este disponibilă de azi: creează-ți contul și pune agenții la treabă în câteva minute.",
    webCta: "Începe acum",
    updatesTitle: "Vrei să fii printre primii care o încearcă?",
    updatesText: "Scrie-ne și te anunțăm imediat ce aplicația mobilă este disponibilă.",
    updatesCta: "Contactează-ne",
    metaTitle: "Aplicație mobilă | AgentCloud — în curând pe iOS și Android",
    metaDescription:
      "Aplicația mobilă AgentCloud vine în curând: agenți AI în buzunar, notificări push și acțiuni dintr-o atingere. În curând pe iOS și Android.",
    jsonLdName: "AgentCloud Mobile",
  },

  agentsPage: {
    badge: "Marketplace de agenți",
    title: "Agenți AI creați să automatizeze fluxurile de lucru ale afacerii tale.",
    subtitle:
      "Alege dintre agenți AI preconfigurați pentru marketing, operațiuni, asistență, finanțe și multe altele. Fiecare agent poate face cercetare, poate lucra cu fișierele încărcate și poate acționa în instrumentele tale ca să ducă treaba la capăt.",
    startChat: "Începe un chat",
    requestDemo: "Agent personalizat",
    availableNow: "Disponibili acum",
    comingSoon: "În curând",
    agentsCount: "Agenți: {count}",
    coupon: {
      banner: "Cupon de 50% reducere, valabil la toți agenții!",
      desc: "Folosește codul <strong>AGENTCLOUD50</strong> pentru 50% reducere la orice agent (max. 20 de utilizări în total).",
      label: "Aplică reducerea",
      applied: "Reducerea de 50% a fost activată! Este valabilă la finalizarea comenzii, pentru agenții din coș.",
      appliedSuccessfully: "Cuponul a fost aplicat! Reducerea se calculează la finalizarea comenzii.",
      error: "Cupon invalid sau epuizat. Încearcă din nou mai târziu.",
    },
    metaTitle: "Marketplace de agenți AI",
    metaDescription:
      "Răsfoiește agenți AI gata construiți pentru marketing, operațiuni, asistență, finanțe și multe altele. Pune la treabă agenți gata de folosit, care îți automatizează fluxurile de lucru.",
  },

  agentDetail: {
    backToMarketplace: "Înapoi la marketplace",
    forIndustry: "Pentru {industry}",
    configureAgent: "Configurează agentul",
    setup: "Configurare",
    typicalLaunch: "Timp obișnuit până la lansare: {setupTime}",
    gdprNote: "Creat pentru fluxuri de lucru care respectă GDPR",
    setupPrice: "Preț de configurare",
    whatAutomates: "Ce automatizează acest agent",
    tabOverview: "Prezentare",
    howItWorks: "Cum funcționează",
    howItWorksDesc: "{name} urmează un flux de lucru structurat, ca să obții rezultate de fiecare dată.",
    useCases: "Exemple de utilizare",
    useCasesDesc: "Situații reale în care {name} te ajută din prima zi.",
    integrationsTitle: "Integrări",
    integrationsDesc: "{name} se conectează direct la instrumentele pe care le ai deja.",
    faqTitle: "Întrebări frecvente",
    moreIn: "Mai multe din {category}",
    relatedDesc: "Alți agenți creați pentru același domeniu de lucru.",
    readyToDeploy: "Gata să pui la treabă {name}?",
    readyToDeployDesc:
      "Configurezi în câteva minute, fără cod. Începe chiar azi să automatizezi fluxurile de lucru din {category}.",
    configureAndDeploy: "Configurează și activează",
    alreadyPurchased: "Deja cumpărat",
    openInChat: "Deschide în chat",
    openChat: "Deschide chatul",
    guidedSetupDesc: "Configurare ghidată fără cod, cu asistență dedicată.",
    askOurAi: "Întreabă AI-ul nostru",
    addToCart: "Adaugă în coș",
    added: "Adăugat!",
    addBundleToCart: "Adaugă pachetul în coș",
    guidedSetupNote:
      "Configurare ghidată fără cod: îți conectezi instrumentele și activezi agentul în câteva minute.",
    tryInChat: "Încearcă în chat",
    talkToUs: "Vorbește cu noi",
    worksWith: "Funcționează cu",
    saveWithBundle: "Economisește cu un pachet",
    viewBundle: "Vezi pachetul",
    capabilitiesLabel: "capabilitate",
    capabilitiesLabelPlural: "capabilități",
    integrationsLabel: "integrări",
    howItWorksLive: "Cum funcționează — demo live",
    realTranscript: "Transcriere reală",
    howItWorksLiveDesc: "iată un schimb tipic de mesaje, cu instrumentele și timpii folosiți",
    interactiveDemo: "Demo interactiv",
    tryWithData: "Încearcă-l cu datele tale — gratuit 14 zile, fără card",
    whyThisAgent: "De ce acest agent",
    whyBullets: [
      "Chat → acțiune directă (coș, programare, e-mail) — fără formulare.",
      "Instrumente reale pe API-uri reale, nu simulări — verificabile în jurnale.",
      "Configurare inițială: ton, declanșatori și flux de lucru ajustate pe datele tale.",
    ],
    securityCompliance: "Securitate și conformitate",
    contactUs: "Contactează-ne",
  },

  agentCard: {
    comingSoon: "În curând",
    included: "Inclus în planul tău",
    view: "Vezi agentul",
    tryFree: "Încearcă gratuit",
    whatYouGet: "Ce primești",
    noCommitment: "14 zile gratuit",
    tagline: "Perfect pentru {industry}, gata în {setup}",
  },

  securityStrip: {
    aria: "Securitate",
    oauth: "OAuth oficial — fără parole stocate",
    gdpr: "Infrastructură în UE, pregătită pentru GDPR",
    permissions: "Permisiuni granulare, revocate cu 1 clic",
    auditLog: "Jurnal complet pentru fiecare acțiune a agenților",
    details: "Detalii despre securitate →",
  },

  coreAgents: {
    title: "3 agenți ca să începi",
    subtitle:
      "Clienți mulțumiți, leaduri noi, vânzări recuperate. Agenții sunt incluși în plan: Basic acoperă 3 la alegere, iar Pro și Max îi acoperă pe toți. Încearcă-i gratuit 14 zile, fără card.",
    more: "Toți agenții",
  },

  marketplaceCustom: {
    systems: "Integrare cu sistemele tale",
    workflows: "Fluxuri de lucru pe măsura echipei tale",
    support: "Asistență dedicată, de la început la sfârșit",
  },
};

export default part;
