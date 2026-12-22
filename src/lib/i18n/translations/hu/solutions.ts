import type { SolutionCopy, SolutionSlug } from "../../solutions";

const copy: Record<SolutionSlug, SolutionCopy> = {
  ecommerce: {
    navTitle: "Shopify és e-kereskedelem",
    navText: "Termékkeresés, kosárlinkek és rendelések állapota.",
    metaTitle: "Shopify és e-kereskedelem: AI-ügynökök az áruházadnak | AgentCloud",
    metaDescription:
      "Termékkeresés, kosárlinkek, rendelési állapot, elhagyott kosarak és készlet, automatikusan. Shopifyhoz csatlakozó ügynökök, percek alatt munkára készen.",
    badge: "Megoldás · E-kereskedelem",
    title: "A webáruházad",
    titleAccent: "sosem áll le",
    subtitle:
      "Shopifyhoz csatlakozó AI-ügynökök, amelyek termékeket keresnek, kosárlinkeket készítenek, követik a rendeléseket és visszaszerzik az elhagyott kosarakat – te közben az eladásra figyelhetsz.",
    challengeTitle: "Egy webáruház-tulajdonos átlagos napja",
    challengeText:
      "Az idő nagy részét nem az áruház építése viszi el, hanem az, hogy ugyanazokra a kérdésekre válaszolsz, és ugyanazokat a számokat ellenőrzöd kézzel:",
    challengePoints: [
      "„Van ebből 42-es?” – és ugyanezek a kérdések éjjel-nappal",
      "Rendelések, szállítások és visszaküldések állapotának kézi ellenőrzése",
      "Elhagyott kosarak, amelyeknek senki sem megy utána",
    ],
    stepsTitle: "Így működik, lépésről lépésre",
    steps: [
      {
        title: "Csatlakoztasd a Shopifyt",
        text: "Néhány kattintással engedélyezed az áruházadat a hivatalos Shopify-bejelentkezéssel: nem kell kódot írnod vagy kulcsokat másolnod.",
      },
      {
        title: "Válaszd ki az ügynökeidet",
        text: "A shopify-agent az eladásokat és a rendeléseket viszi, az inventory-logistics a készletet és a szállítást, a cart-recovery-agent pedig visszaszerzi az elakadt kosarakat.",
      },
      {
        title: "Kérdezz úgy, mint egy kollégától",
        text: "„Keresd meg a kék modellt, mondd meg, mennyi van raktáron, és készíts kosárlinket a 42-es méretre”: nincsenek különleges parancsok, írj úgy, ahogy beszélsz.",
      },
      {
        title: "Az ügynökök cselekszenek és beszámolnak",
        text: "Minden művelet bekerül az előzményekbe a felhasznált tokenekkel együtt: mindig tudod, mi történt, mikor és mennyibe került.",
      },
    ],
    featuresTitle: "Minden, amit az áruházadért tesz",
    features: [
      {
        title: "Termékkeresés",
        text: "Név, méret, szín vagy elérhetőség alapján megtalálja a termékeket, és valós katalógusadatokkal válaszol.",
      },
      {
        title: "Kosárlinkek",
        text: "Közvetlen kosárlinket készít a megfelelő változatokkal, amelyet rögtön beilleszthetsz csevegésbe, e-mailbe vagy közösségi posztba.",
      },
      {
        title: "Rendelés állapota",
        text: "Valós időben ellenőrzi, hogy egy rendelést feladtak, kézbesítettek vagy visszatérítettek-e, anélkül hogy megnyitnád az admint.",
      },
      {
        title: "Elhagyott kosarak",
        text: "Észreveszi az elakadt kosarakat, és a termékhez igazított, személyre szabott emlékeztetőt ír.",
      },
      {
        title: "Készlet és utánrendelés",
        text: "Jelzi, ha fogy a készlet, összeveti az eladásokkal, és szól, mielőtt egy termék elfogyna.",
      },
      {
        title: "Vélemények és visszajelzések",
        text: "Összegyűjti a vásárlói véleményeket, és összefoglalja, min érdemes javítani.",
      },
    ],
    integrationsTitle: "Az eszközeidhez csatlakozik",
    integrationsText:
      "A középpontban a Shopify áll, de az adatok oda is eljutnak, ahol már most dolgozol: táblázatokba, a postaládádba, a csapat csatornáira és a fizetésekhez.",
    integrations: [
      "Shopify",
      "Google Sheets",
      "Gmail",
      "Slack",
      "Stripe",
      "HubSpot",
    ],
    agentsTitle: "Ügynökök ehhez a megoldáshoz",
    agentsText:
      "Állítsd össze őket kedved szerint: kezdd eggyel, és adj hozzá többet, amikor szükséged van rá.",
    faqTitle: "Gyakori kérdések",
    faq: [
      {
        q: "Kell tudnom programozni?",
        a: "Nem. A Shopify a hivatalos OAuth-bejelentkezéssel csatlakozik: kattintasz, engedélyezed, és kész. Minden mást a saját nyelveden, írásban intézel.",
      },
      {
        q: "Változtatnom kell az áruházon vagy a sablonon?",
        a: "Nem, az áruház pontosan olyan marad, amilyen most. Az ügynökök ugyanazokkal az adatokkal dolgoznak, mint az admin, és sem sablont, sem felületi bővítményt nem kell telepítened.",
      },
      {
        q: "Törölhetnek az ügynökök rendeléseket vagy termékeket?",
        a: "Az érzékeny műveletekhez megerősítés kell, és bekerülnek az előzményekbe. Te döntöd el, mi futhat szabadon, és mihez kell jóváhagyás.",
      },
      {
        q: "Kipróbálhatom kötelezettség nélkül?",
        a: "Igen: regisztrálj, csatlakoztasd az áruházat, és kezdd el használni az ügynököket. Ha nem neked való, egyszerűen abbahagyod: az aktív előfizetésen túl semmi nem köt.",
      },
    ],
    ctaTitle: "Dolgozzon érted az áruház",
    ctaText:
      "Csatlakoztasd a Shopifyt, és két percen belül kiadhatod az első kérésedet. A többit a rendeléseid intézik.",
    ctaPrimary: "Ingyenes kezdés",
    ctaSecondary: "Beszélj velünk",
  },
  "lead-capture": {
    navTitle: "Érdeklődőszerzés",
    navText: "Űrlapok és webhely érdeklődői, automatikusan összegyűjtve.",
    metaTitle: "Érdeklődőszerzés: kapcsolatok közvetlenül az űrlapjaidról | AgentCloud",
    metaDescription:
      "Az űrlapokból, csevegésekből és közösségi üzenetekből minősített, rendezett kapcsolatok lesznek: automatikus gyűjtés, adatkiegészítés és értesítés az értékesítőknek.",
    badge: "Megoldás · Marketing",
    title: "Minden érdeklődő",
    titleAccent: "jó kezekbe kerül",
    subtitle:
      "A webhely űrlapjairól, a csevegésből, e-mailből és a közösségi médiából érkező üzeneteket az ügynökök automatikusan összegyűjtik, kiegészítik és a megfelelő értékesítőhöz irányítják – nincs több táblázatba másolgatás.",
    challengeTitle: "Hol vesznek el az érdeklődők?",
    challengeText:
      "Az érdeklődő megérkezik, aztán eltűnik: rossz postaládában, egy megosztott táblázatban, amelyet senki sem frissít, vagy egy elolvasott, majd elfelejtett Instagram-üzenetben.",
    challengePoints: [
      "Különböző postaládákba érkező űrlapok, amelyekre túl későn jön a válasz",
      "Kézzel másolt kapcsolatok táblázatokban, amelyeket senki sem tart igazán rendben",
      "Nem tudni, melyik csatorna hozza a később vásárló érdeklődőket",
    ],
    stepsTitle: "Így működik, lépésről lépésre",
    steps: [
      {
        title: "Csatlakoztasd a forrásaidat",
        text: "Webes űrlapok, csevegés, WhatsApp, e-mail és Google Forms: minden csatornát figyelünk, ahol érdeklődő érkezhet.",
      },
      {
        title: "Határozd meg, ki számít érdeklődőnek",
        text: "Mondd meg, mely kapcsolatok fontosak (és melyek nem), és milyen szempontok szerint: hozzávetőleges keret, érdekelt termék, földrajzi terület.",
      },
      {
        title: "Az ügynökök gyűjtenek és kiegészítenek",
        text: "Minden kapcsolat egységes formára kerül, kiszűrjük a duplikációkat, és nyilvánosan elérhető információkkal egészítjük ki.",
      },
      {
        title: "A csapat értesítést kap",
        text: "A megfelelő értékesítő a teljes háttérrel együtt kap értesítést: honnan jött az érdeklődő, mit kérdezett, és mire érdemes először válaszolni.",
      },
    ],
    featuresTitle: "Minden, amit érted tesz",
    features: [
      {
        title: "Gyűjtés egy helyen",
        text: "Minden csatorna egyetlen folyamatba fut be: nem vész el több érdeklődő azért, mert valaki más postaládájában maradt.",
      },
      {
        title: "Duplikációk automatikus szűrése",
        text: "Ha ugyanaz a személy két űrlapot tölt ki, egyetlen adatlapja lesz, a kapcsolatfelvételek teljes előzményével.",
      },
      {
        title: "Adatkiegészítés",
        text: "Név, beosztás, cég és nyilvános háttér-információk kerülnek az adatlapra, így az értékesítő sosem nulláról indul.",
      },
      {
        title: "Értesítés a csapatnak",
        text: "Slack-üzenet vagy e-mail, amint forró érdeklődő érkezik, mindennel, ami az azonnali válaszhoz kell.",
      },
      {
        title: "Szegmentálás",
        text: "A kapcsolatok érdeklődés és szakasz szerint csoportokba kerülnek, így a marketing mindenkit a megfelelő üzenettel szólít meg.",
      },
      {
        title: "Jelentés a forrásokról",
        text: "Látod, mely csatornák hoznak valóban hasznos kapcsolatokat, és hol nem érdemes tovább költened.",
      },
    ],
    integrationsTitle: "Az eszközeidhez csatlakozik",
    integrationsText:
      "A kapcsolatok az űrlapjaidról érkeznek, és a CRM-be, a táblázatokba, valamint a csapatod által naponta használt csatornákra jutnak.",
    integrations: [
      "Google Forms",
      "Google Sheets",
      "HubSpot",
      "Gmail",
      "Slack",
      "WhatsApp",
    ],
    agentsTitle: "Ügynökök ehhez a megoldáshoz",
    agentsText:
      "A lead-capture gyűjt, a crm-agent rendszerez és értesít: együtt a teljes utat lefedik.",
    faqTitle: "Gyakori kérdések",
    faq: [
      {
        q: "Módosítanom kell az űrlapjaimat?",
        a: "Nem. A meglévő űrlapjaid pontosan úgy működnek tovább, mint eddig: az ügynökök onnan olvassák ki az adatokat, ahová ma is érkeznek, és utána rendezik őket.",
      },
      {
        q: "Működik a webhelyemmel?",
        a: "Igen, ha a kapcsolatok csatlakoztatható csatornán érkeznek: e-mailes vagy külső űrlap, csevegés, WhatsApp vagy közösségi média. Nem vagy biztos benne? Egy hívásban együtt megnézzük.",
      },
      {
        q: "Megfelel az adatkezelés a GDPR-nak?",
        a: "Az adatok a tieid maradnak, a fiókodban tároljuk őket, megjelölt célokkal. Az adatkezelés azokat a beállításokat követi, amelyeket a vállalkozásodhoz megadsz.",
      },
      {
        q: "Mennyi ideig tart a beállítás?",
        a: "Az első forrás csatlakoztatása néhány perc. Utána az érkező valódi kapcsolatok alapján finomítod a szabályokat.",
      },
    ],
    ctaTitle: "Ne fuss többé az érdeklődők után",
    ctaText:
      "Csatlakoztasd az első forrásodat, és nézd, ahogy az érdeklődők rendezve érkeznek, a válaszadáshoz szükséges háttérrel együtt.",
    ctaPrimary: "Ingyenes kezdés",
    ctaSecondary: "Beszélj velünk",
  },
  "product-support": {
    navTitle: "Termék- és rendeléstámogatás",
    navText: "Válasz a termékekről és rendelésekről a nap 24 órájában.",
    metaTitle: "Termék- és rendeléstámogatás a nap 24 órájában | AgentCloud",
    metaDescription:
      "Automatikus válaszok a termékekkel, szállítással, visszaküldéssel és rendelésekkel kapcsolatos kérdésekre – mindig az áruházad valós adataival, és emberrel, amikor számít.",
    badge: "Megoldás · Ügyfélszolgálat",
    title: "Ügyfélszolgálat",
    titleAccent: "éjjel-nappal",
    subtitle:
      "Az ügynökök az áruházad valós adatai alapján válaszolnak a termékekről, szállításról és rendelésekről szóló ismétlődő kérdésekre – és átadják a szót egy embernek, ha a helyzet úgy kívánja.",
    challengeTitle: "Mennyibe kerülnek az ismétlődő kérdések?",
    challengeText:
      "Ugyanaz a kérdés naponta tízszer is befut, a legkülönbözőbb órákban, és a jó válasz mindig ugyanaz – de kézzel begépelni olyan időbe kerül, amely minden másból hiányzik.",
    challengePoints: [
      "„Hol van a rendelésem?” – hetente több tucatszor",
      "Méretekről, kompatibilitásról és anyagokról szóló kérdések, amelyekre elsőre rossz válasz születik",
      "Munkaidőn kívül érkező üzenetek, amelyek másnap reggelig várnak",
    ],
    stepsTitle: "Így működik, lépésről lépésre",
    steps: [
      {
        title: "Csatlakoztasd a csatornákat",
        text: "A webes csevegés, az e-mail és a WhatsApp egyetlen sorba fut be: az ügyfél ott kérdez, ahol neki kényelmes.",
      },
      {
        title: "Add meg az ügynököknek a forrásaidat",
        text: "Katalógus, súgóoldalak, szállítási és visszaküldési szabályok: a válaszok ezekből születnek, nem általános találgatásból.",
      },
      {
        title: "Válaszok valós adatokkal",
        text: "„Az 1042-es rendelést tegnap feladtuk, csütörtökön érkezik”: az ügynökök a Shopifyból kérdezik le az adatot, nem tippelnek.",
      },
      {
        title: "Ember lép be, ha kell",
        text: "A panaszok, a kivételek és a kényes kérések a teljes háttérrel együtt kerülnek egy kollégához: semmi sem vész el.",
      },
    ],
    featuresTitle: "Minden, amit érted tesz",
    features: [
      {
        title: "Válaszok a termékekről",
        text: "Elérhetőség, méretek, anyagok és kompatibilitás: a válasz mindig a friss katalógusadatokból jön.",
      },
      {
        title: "Rendeléskövetés",
        text: "Állapot, szállítás és kézbesítés közvetlenül az áruházból lekérdezve, kézi másolgatás nélkül.",
      },
      {
        title: "Visszaküldés és visszatérítés",
        text: "A te szabályaid szerint, lépésről lépésre elmagyarázza a folyamatot, és szükség esetén előkészíti a papírokat.",
      },
      {
        title: "Mindig elérhető",
        text: "Éjszaka, hétvégén és csúcsidőben is: a sor nem nő, amíg a csapat pihen.",
      },
      {
        title: "Átadás embernek",
        text: "Amikor számít, a beszélgetés a teljes előzménnyel együtt egy kollégához kerül.",
      },
      {
        title: "Témák összefoglalása",
        text: "Látod, mely kérdések jönnek elő a leggyakrabban: ennél jobb alap nincs a termékoldalak és a GYIK javításához.",
      },
    ],
    integrationsTitle: "Az eszközeidhez csatlakozik",
    integrationsText:
      "A válaszok az áruházad adataiból születnek, és oda érkeznek, ahol az ügyfeleid már most is írnak, a csapatod pedig a belső csatornákon értesül mindenről.",
    integrations: ["Shopify", "Gmail", "WhatsApp", "Slack", "Google Sheets", "Notion"],
    agentsTitle: "Ügynökök ehhez a megoldáshoz",
    agentsText:
      "A support-agent a kérdéseket, az order-shipping-manager a rendeléseket kezeli: együtt a sor nagy részét elintézik.",
    faqTitle: "Gyakori kérdések",
    faq: [
      {
        q: "Előfordul, hogy kitalál dolgokat?",
        a: "Nem: a rendelésekről és az elérhetőségről szóló válaszokhoz az áruházadat kérdezi le. Ha az információ nincs meg, az ügynök megmondja, és nem rögtönöz.",
      },
      {
        q: "Tudja kezelni a panaszokat és a kényes helyzeteket?",
        a: "Az általad megadott határig igen, onnantól a teljes előzménnyel együtt átadja egy embernek: az ügyfélnek semmit sem kell kétszer elmondania.",
      },
      {
        q: "Hány nyelven válaszol?",
        a: "Az ügyfél nyelvén: az ügynök felismeri, milyen nyelven írtak neki, és azon válaszol. Ez különösen hasznos, ha külföldre is értékesítesz.",
      },
      {
        q: "Mennyibe kerül ennyi kérdés megválaszolása?",
        a: "A csomagodtól függ: minden futás az előfizetésed tokenkeretéből fogyaszt, a biztonsági korlát pedig megóv a meglepetésektől.",
      },
    ],
    ctaTitle: "A sor magától elfogy",
    ctaText:
      "Kapcsold be az automatikus ügyfélszolgálatot, és csak azokat a beszélgetéseket hagyd a csapatra, amelyekhez tényleg ember kell.",
    ctaPrimary: "Ingyenes kezdés",
    ctaSecondary: "Beszélj velünk",
  },
  "lead-qualification": {
    navTitle: "Érdeklődők minősítése",
    navText: "Kiegészített kapcsolatok, kellő háttérrel az értékesítőknek.",
    metaTitle: "Érdeklődők minősítése: tárgyalásra kész kapcsolatok | AgentCloud",
    metaDescription:
      "A kapcsolatok fontossági sorrendben érkeznek, háttér-információval és következő lépéssel: az értékesítők csak azokkal foglalkoznak, akik készen állnak a beszélgetésre.",
    badge: "Megoldás · Értékesítés",
    title: "Több kész érdeklődő,",
    titleAccent: "kevesebb elvesztegetett idő",
    subtitle:
      "Az ügynökök esély szerint rangsorolják a kapcsolatokat, háttér-információval egészítik ki az adatlapot, és a megfelelő pillanatban szólnak az értékesítőnek – így egyetlen érdeklődő sem reked meg félúton.",
    challengeTitle: "Hol akad el az értékesítés?",
    challengeText:
      "Ritkán az a gond, hogy kevés a kapcsolat. Inkább az, hogy nem tudni, kivel érdemes kezdeni és miért, ezért mindenki ugyanazt a figyelmet kapja – vagy egy megkésett választ.",
    challengePoints: [
      "Minden érdeklődő ugyanolyan bánásmódot kap, minőségtől függetlenül",
      "Üres adatlapok: az értékesítő nem tudja, honnan jött az illető",
      "Forró érdeklődő, akit csak napokkal később vesznek észre",
    ],
    stepsTitle: "Így működik, lépésről lépésre",
    steps: [
      {
        title: "Érkezik egy érdeklődő",
        text: "Űrlapról, csevegésből, e-mailből vagy ajánlásból: a forráscsatorna minden információjával együtt kerül a folyamatba.",
      },
      {
        title: "Kiegészítés és ellenőrzés",
        text: "Az ügynök nyilvános információkkal egészíti ki az adatlapot, kiszűri a duplikációkat, és összekapcsolja az érdeklődőt a nyitott beszélgetésekkel.",
      },
      {
        title: "Pontozás és fontossági sorrend",
        text: "Az általad megadott szabályok alapján minden érdeklődő prioritást kap: mivel kell ma foglalkozni, és mi várhat.",
      },
      {
        title: "Értesítés háttérrel",
        text: "Az értékesítő összefoglalóval, előzményekkel és javasolt következő lépéssel kapja meg az érdeklődőt: felkészülten kezdhet.",
      },
    ],
    featuresTitle: "Minden, amit érted tesz",
    features: [
      {
        title: "Adatlapok kiegészítése",
        text: "A beosztás, a cég és a háttér már az első beszélgetés előtt az adatlapon van.",
      },
      {
        title: "Érdeklődők pontozása",
        text: "Világos szabályok adják a fontossági sorrendet, és bármikor átírhatod őket, ha változik az ideális ügyfeled.",
      },
      {
        title: "Beszélgetések összefoglalása",
        text: "Mit kérdeztek, mi hangzott el, mi hiányzik még: egyetlen bekezdés, tíz másodperc alatt elolvasható.",
      },
      {
        title: "Következő lépés",
        text: "Minden kapcsolatnál ott a javasolt következő lépés, így egyetlen érdeklődő sem akad el ok nélkül.",
      },
      {
        title: "Időben érkező értesítések",
        text: "Slack-üzenet vagy e-mail a megfelelő értékesítőnek, a háttérrel együtt: nincs több „majd átküldöm azt a kontaktot”.",
      },
      {
        title: "Előzmények és nyomon követhetőség",
        text: "Minden lépést rögzítünk: tudod, miért került egy érdeklődő előrébb vagy hátrébb a sorban.",
      },
    ],
    integrationsTitle: "Az eszközeidhez csatlakozik",
    integrationsText:
      "A kapcsolatok az ügyfélszerző csatornáidról érkeznek, a prioritások pedig a CRM-be és az értékesítők csatornáira jutnak.",
    integrations: ["HubSpot", "Google Sheets", "Gmail", "Slack", "Notion", "WhatsApp"],
    agentsTitle: "Ügynökök ehhez a megoldáshoz",
    agentsText:
      "A crm-agent az adatlapokért és az értesítésekért, a lead-capture a gyűjtésért felel: ez a páros célba viszi az érdeklődőket.",
    faqTitle: "Gyakori kérdések",
    faq: [
      {
        q: "Mi alapján dől el, melyik érdeklődő jobb?",
        a: "Az általad megadott szabályok alapján (iparág, méret, kimutatott érdeklődés, forrás), amelyeket bármikor módosíthatsz: nincs fekete doboz.",
      },
      {
        q: "Csatlakozik a CRM-hez, amelyet már használok?",
        a: "Igen, a HubSpot-integráció készen áll, és az adatok táblázatokban és adatbázisokban is elérhetők maradnak. Mást használsz? Együtt megnézzük, hogyan csatlakoztatható.",
      },
      {
        q: "Elkerülheti egy érdeklődő az értékesítő figyelmét?",
        a: "Nem: minden kapcsolat a folyamatban marad a saját prioritásával. Az értesítések csak a legforróbbakat hozzák előre.",
      },
      {
        q: "Kell az ügynöknek betanulási idő?",
        a: "Nem, de az első napokban megéri közösen átnézni a prioritásokat: néhány finomítás után a szabályok tényleg a piacodhoz igazodnak.",
      },
    ],
    ctaTitle: "Csak a kész érdeklődőket add az értékesítőknek",
    ctaText:
      "Kapcsold be a minősítést, és reggelente az ügynökök megmondják, kivel érdemes kezdeni.",
    ctaPrimary: "Ingyenes kezdés",
    ctaSecondary: "Beszélj velünk",
  },
};

export default copy;
