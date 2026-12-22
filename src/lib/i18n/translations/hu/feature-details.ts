import type { FeatureDetailContent, FeatureSlug } from "../../featureDetails";

const copy: Record<FeatureSlug, FeatureDetailContent> = {
  agents: {
    metaTitle: "Azonnal használható AI-ügynökök",
    metaDescription:
      "Előre beállított AI-ügynökök e-kereskedelemhez, érdeklődőszerzéshez, ügyfélszolgálathoz és marketinghez: átlátható árak, beépített integrációk és 14 napos ingyenes próba.",
    badge: "Ügynökök",
    titleA: "AI-ügynökök,",
    titleB: "azonnal munkára készen",
    subtitle:
      "Nem általános modellek, amelyeket neked kell betanítanod: egy-egy feladatra előre beállított ügynökök integrációkkal, átlátható árakkal és lépésről lépésre vezetett beállítással.",
    intro:
      "A katalógusban szakosodott ügynököket találsz – e-kereskedelemre, érdeklődőszerzésre, ügyfélszolgálatra, marketingre és adatelemzésre –, és mindegyik oldalán látod, mit tud, milyen eszközökkel dolgozik és mennyibe kerül havonta. Válassz egyet, aktiváld, és már kezdhetsz is: nincs infrastruktúra, amit ki kellene építened.",
    homeLink: "Vissza a főoldalra",
    benefitsTitle: "Miért így működik?",
    benefits: [
      {
        title: "Átlátható árak",
        text: "Minden oldalon látod a havi díjat, a kategóriát és a valós felhasználási példákat, még mielőtt bármit aktiválnál.",
      },
      {
        title: "Vezetett beállítás",
        text: "Válaszd ki az ügynököt, csatlakoztasd az eszközeidet, és kövesd a lépéseket. Kódolni nem kell.",
      },
      {
        title: "14 napos ingyenes próba",
        text: "14 nap minden funkcióval és 1000 kredittel, bankkártya nélkül.",
      },
      {
        title: "Csak ami tényleg kell",
        text: "Ügynökönként fizetsz elő: aktiváld, amelyiket használod, és mondd le, amikor csak szeretnéd.",
      },
    ],
    stepsTitle: "Így kezdj hozzá",
    steps: [
      {
        title: "Válaszd ki az ügynököt",
        text: "Böngéssz a katalógusban, és nyiss meg egy oldalt: megtudod, mit csinál az ügynök, milyen integrációkat használ és mennyibe kerül.",
      },
      {
        title: "Csatlakoztasd az eszközeidet",
        text: "A Gmail, a Calendar, a Shopify és a többi biztonságos bejelentkezéssel csatlakozik, kulcsok másolgatása nélkül.",
      },
      {
        title: "Add át a munkát",
        text: "Írd meg a csevegésben, mire van szükséged. Az ügynök elvégzi, és megmutatja, mit csinált, illetve mihez kell a jóváhagyásod.",
      },
    ],
    highlightsTitle: "Röviden",
    relatedTitle: "További lehetőségek",
    ctaTitle: "Találd meg a hozzád illő ügynököt",
    ctaText:
      "A katalógus nyilvános: aktiválás előtt minden oldalt elolvashatsz, árakkal és integrációkkal együtt.",
    ctaLabel: "Ügynökök böngészése",
    ctaHref: "/agents",
  },
  integrations: {
    metaTitle: "Integrációk 2 kattintással",
    metaDescription:
      "Csatlakoztasd a Shopifyt, a Gmailt, a Calendart, a Slacket és a HubSpotot az AgentCloud-ügynökeidhez: OAuth-engedélyezés, titkosított tokenek, kulcsok bemásolása nélkül.",
    badge: "Integrációk",
    titleA: "Az eszközeid",
    titleB: "2 kattintással csatlakoztatva",
    subtitle:
      "Shopify, Gmail, Calendar, Slack, HubSpot és még sok más: az ügynök a te eszközeiden dolgozik, biztonságos hozzáféréssel, kulcsok bemásolása nélkül.",
    intro:
      "Egy csevegésbe zárt ügynök nem sokat ér. Az integrációk adnak neki kezet: rendeléseket olvas, időpontokat foglal, e-maileket küld és frissíti a névjegyeket. A csatlakoztatás a megszokott engedélyezési folyamat: egyszer megadod a hozzáférést, és bármikor visszavonhatod.",
    homeLink: "Vissza a főoldalra",
    benefitsTitle: "Hogyan működnek?",
    benefits: [
      {
        title: "2 kattintás, és csatlakozott",
        text: "Nem kell API-kulcsokat másolnod: engedélyezed a hozzáférést a szolgáltatónál, és már dolgozhatsz is tovább.",
      },
      {
        title: "Védett hitelesítő adatok",
        text: "A tokenek titkosítva maradnak, az ügynök pedig csak azt látja, ami a kért művelethez kell.",
      },
      {
        title: "Mindig látható állapot",
        text: "Az irányítópulton látod, mely eszközök vannak csatlakoztatva, és melyikhez kell új engedély.",
      },
      {
        title: "Bővülő katalógus",
        text: "Folyamatosan érkeznek az új integrációk; amelyik még nem érhető el, azt egyértelműen jelöljük.",
      },
    ],
    stepsTitle: "A csatlakoztatás menete",
    steps: [
      {
        title: "Válaszd ki az eszközt",
        text: "Az ügynök oldalán vagy az integrációk között.",
      },
      {
        title: "Engedélyezd",
        text: "A szolgáltató a saját engedélyezési oldalát nyitja meg: a jelszavadat nem kapjuk meg.",
      },
      {
        title: "Használd a csevegésben",
        text: "Innentől az ügynök bármikor dolgozhat az adott eszközzel, amikor megkéred rá.",
      },
    ],
    highlightsTitle: "Röviden",
    relatedTitle: "További lehetőségek",
    ctaTitle: "Nézd meg a teljes katalógust",
    ctaText:
      "Nézd meg, mely integrációk érhetők el már most, melyek vannak úton, és melyik ügynök használja őket.",
    ctaLabel: "Integrációk megtekintése",
    ctaHref: "/integrations",
  },
  chat: {
    metaTitle: "Csevegés, amely el is végzi a munkát",
    metaDescription:
      "Az AgentCloud csevegése nem áll meg a válasznál: termékeket keres, kosárlinket készít, időpontot foglal, e-mailt küld és fájlokat állít elő, a te jóváhagyásoddal.",
    badge: "Csevegés",
    titleA: "Csevegés, amely",
    titleB: "el is végzi a munkát",
    subtitle:
      "Nem csak válaszol: az ügynök termékeket keres, kosárlinket készít, időpontot foglal, e-mailt küld és fájlokat állít elő.",
    intro:
      "A csevegés az irányítóközpont. Írd le a saját szavaiddal, mire van szükséged: az ügynök megtervezi a lépéseket, használja a csatlakoztatott eszközöket, és megmutatja az eredményt. A legérzékenyebb műveletek csak a megerősítésed után indulnak el.",
    homeLink: "Vissza a főoldalra",
    benefitsTitle: "Miben más, mint egy chatbot?",
    benefits: [
      {
        title: "Valódi műveletek",
        text: "Kosár, rendelések, e-mail, naptár és elkészült fájlok: nem marad meg a szövegnél.",
      },
      {
        title: "Mellékletek és hang",
        text: "Csatolj képet vagy fájlt, vagy diktálj, és küldés előtt olvass vissza mindent.",
      },
      {
        title: "Kész eredmény",
        text: "Az elkészült dokumentumokat és fájlokat előnézetben látod, és akkor töltöd le, amikor kell.",
      },
      {
        title: "Emberi megerősítés",
        text: "Az érzékeny műveletek csak a kifejezett jóváhagyásod után indulnak el.",
      },
    ],
    stepsTitle: "Így használd",
    steps: [
      {
        title: "Írd le a célt",
        text: "A saját szavaiddal, ahogy egy kollégának magyaráznád el.",
      },
      {
        title: "Az ügynök tervez",
        text: "Lépésekre bontja a munkát, és használja a rendelkezésére álló integrációkat.",
      },
      {
        title: "Te ellenőrzöl és jóváhagysz",
        text: "Megnézed, mit csinált, ha kell, módosítasz az irányon, és jóváhagyod, ami jóváhagyást igényel.",
      },
    ],
    highlightsTitle: "Röviden",
    relatedTitle: "További lehetőségek",
    ctaTitle: "Próbáld ki a csevegést",
    ctaText:
      "A 14 napos ingyenes próbával 1000 kreditet kapsz, amelyet bármelyik ügynökre felhasználhatsz: bőven elég, hogy lásd, hogyan működik.",
    ctaLabel: "Csevegés megnyitása",
    ctaHref: "/chat",
  },
  dashboard: {
    metaTitle: "Irányítópult, jelentések és exportálás",
    metaDescription:
      "Az AgentCloud irányítópultja: ügynöktevékenység, havi használat, integrációk állapota és előfizetések, PDF-be és Excelbe exportálható jelentésekkel.",
    badge: "Irányítópult",
    titleA: "Minden kézben tartva,",
    titleB: "egyetlen képernyőn",
    subtitle:
      "Aktív ügynökök, elvégzett munka, használat és előfizetések: az irányítópulton együtt van minden, ami a döntéseidhez kell.",
    intro:
      "Ha ügynökök dolgoznak neked, kell egy hely, ahol rájuk nézhetsz: mit csináltak, mennyit fogyasztottak, és mi van csatlakoztatva. Itt kezeled az előfizetéseidet is, és innen töltöd le a jelentéseket PDF-ben vagy Excelben.",
    homeLink: "Vissza a főoldalra",
    benefitsTitle: "Mit találsz itt?",
    benefits: [
      {
        title: "Előzmények és tevékenység",
        text: "Minden ügynöknél látod, mit végzett el és mikor, anélkül hogy a beszélgetések között kellene keresgélned.",
      },
      {
        title: "Exportálható jelentések",
        text: "Exportáld az adatokat PDF-be vagy Excelbe, hogy megoszthasd vagy megőrizhesd őket.",
      },
      {
        title: "Használat és korlátok",
        text: "A havi használat és a csomagod kerete mindig szem előtt van, és még azelőtt szólunk, hogy elérnéd a korlátot.",
      },
      {
        title: "Előfizetések egy helyen",
        text: "Egyetlen képernyőn aktiválhatod, szüneteltetheted vagy mondhatod le az egyes ügynököket.",
      },
    ],
    stepsTitle: "A három rész",
    steps: [
      {
        title: "Áttekintés",
        text: "Aktív ügynökök, legutóbbi tevékenység és a kapcsolataid állapota.",
      },
      {
        title: "Jelentések",
        text: "Használat és eredmények időbeli alakulása, PDF- és Excel-exporttal.",
      },
      {
        title: "Előfizetések",
        text: "Aktív csomagok, megújítások és fizetési mód, közvetlen eléréssel a számlázási portálhoz.",
      },
    ],
    highlightsTitle: "Röviden",
    relatedTitle: "További lehetőségek",
    ctaTitle: "Nyisd meg az irányítópultot",
    ctaText:
      "Ha még nincs fiókod, néhány perc alatt létrehozhatsz egyet, és aktiválhatod az első ügynöködet.",
    ctaLabel: "Ugrás az irányítópultra",
    ctaHref: "/dashboard",
  },
  "agents-autonomous": {
    metaTitle: "Önálló ügynökök: akkor is dolgoznak, amikor nem vagy ott",
    metaDescription:
      "Az AgentCloud magától is cselekszik: te megadod az időpontokat és a teendőket, az ügynök a háttérben dolgozik, ahol kell, jóváhagyást kér, és minden művelete lépésről lépésre visszajátszható.",
    badge: "Önállóság",
    titleA: "Ügynökök, amelyek",
    titleB: "nélküled is dolgoznak",
    subtitle:
      "Ütemezett futások, háttérben végzett munka, műveletenkénti jóváhagyás és visszajátszás lépésről lépésre: olyan delegálás, amely nem ér véget a csevegéssel.",
    intro:
      "Eddig az ügynök csak addig dolgozott, amíg a csevegésben voltál. Mostantól te döntöd el, meddig mehet el: átadsz neki egy tervet, ő pedig a megadott időpontokban végrehajtja, minden műveletnél jelzi, melyik önállósági szinten jár, és megáll kérdezni ott, ahol a valódi következményekről neked kell döntened. Ha pedig valami félremegy, a visszajátszással lépésről lépésre újra végigkövetheted a futást.",
    homeLink: "Vissza a főoldalra",
    benefitsTitle: "Mi változik?",
    benefits: [
      {
        title: "A te időbeosztásod szerint dolgozik",
        text: "Óránként vagy naponta: az ügynök a kiválasztott időzónában hajtja végre az utasításaidat, a nyári időszámítást is figyelembe véve.",
      },
      {
        title: "Önállósági szintek: L0–L3",
        text: "Az L0 megfigyel, az L1 javasol, az L2 cselekszik és értesít, az L3 a kereten belül önálló: a szintet mindig te választod, sosem a rendszer.",
      },
      {
        title: "Jóváhagyás ott, ahol számít",
        text: "A valódi következménnyel járó műveletek – e-mailek, rendelések, számlák – rajtad mennek keresztül: jóváhagyod, módosítod vagy elutasítod a javaslatot.",
      },
      {
        title: "Teljes visszajátszás",
        text: "Minden futás bekerül a naplóba: lépésről lépésre végigmehetsz az idővonalon, futásonként pontos token- és kreditszámokkal.",
      },
    ],
    stepsTitle: "Hogyan működik?",
    steps: [
      {
        title: "Hozd létre az ütemezést",
        text: "Válaszd ki az ügynököt, írd meg az utasításokat, és állítsd be az időzítést (sablonból vagy haladó cron-kifejezéssel): a következő 5 futást azonnal látod.",
      },
      {
        title: "Állítsd be az önállóságot",
        text: "Alapból szabadon olvas, íráshoz viszont jóváhagyást kér. 10 egymást követő, módosítás nélküli jóváhagyás után a rendszer javasolja a váltást L2-re, de a döntés mindig a tiéd.",
      },
      {
        title: "Kövesd, majd játszd vissza",
        text: "A Mission Controlban élőben látod a futások állapotát, a visszajátszás pedig utólag minden lépésen végigvezet.",
      },
    ],
    highlightsTitle: "Röviden",
    relatedTitle: "További lehetőségek",
    ctaTitle: "Próbáld ki az önálló működést",
    ctaText:
      "Aktiválj egy ügynököt, hozd létre az első ütemezésedet, és egy kézi futtatással rögtön teszteld is.",
    ctaLabel: "Ugrás az ügynökökhöz",
    ctaHref: "/agents",
  },
};

export default copy;
