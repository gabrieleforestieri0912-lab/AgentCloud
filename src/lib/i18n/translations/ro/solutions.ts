import type { SolutionCopy, SolutionSlug } from "../../solutions";

const copy: Record<SolutionSlug, SolutionCopy> = {
  ecommerce: {
    navTitle: "Shopify și e-commerce",
    navText: "Găsește produse, creează linkuri de coș și verifică starea comenzilor.",
    metaTitle: "Shopify și e-commerce: agenți AI pentru magazinul tău | AgentCloud",
    metaDescription:
      "Căutare de produse, linkuri de coș, starea comenzilor, coșuri abandonate și stoc, pe pilot automat. Agenți conectați la Shopify, gata în câteva minute.",
    badge: "Soluție · E-commerce",
    title: "Magazinul tău online",
    titleAccent: "nu se oprește niciodată",
    subtitle:
      "Agenți AI conectați la Shopify care găsesc produse, creează linkuri de coș, urmăresc comenzile și recuperează coșurile abandonate — iar tu te ocupi de vânzări.",
    challengeTitle: "O zi obișnuită din viața unui magazin online",
    challengeText:
      "Cea mai mare parte din timp nu se duce pe creșterea magazinului, ci pe aceleași răspunsuri și aceleași cifre verificate de mână:",
    challengePoints: [
      "„Aveți și mărimea 42?” și aceleași întrebări, la orice oră",
      "Starea comenzilor, a livrărilor și a retururilor, verificată manual",
      "Coșuri abandonate care se pierd fără ca cineva să mai revină la client",
    ],
    stepsTitle: "Cum funcționează, pas cu pas",
    steps: [
      {
        title: "Conectează Shopify",
        text: "Îți autorizezi magazinul prin autentificarea oficială Shopify, în câteva clicuri: niciun cod de scris, nicio cheie de copiat.",
      },
      {
        title: "Alege-ți agenții",
        text: "shopify-agent pentru vânzări și comenzi, inventory-logistics pentru stoc și livrări, cart-recovery-agent ca să recuperezi coșurile rămase în așteptare.",
      },
      {
        title: "Cere-le ca unui coleg",
        text: "„Găsește modelul albastru, spune-mi ce stoc avem și fă un link de coș pentru mărimea 42”: fără comenzi speciale, doar cuvintele tale.",
      },
      {
        title: "Agenții execută și îți raportează",
        text: "Fiecare acțiune apare în istoric, împreună cu tokenii consumați: știi mereu ce s-a întâmplat, când și cât a costat.",
      },
    ],
    featuresTitle: "Tot ce face pentru magazinul tău",
    features: [
      {
        title: "Căutare de produse",
        text: "Găsește articole după nume, mărime, culoare sau disponibilitate și răspunde cu date reale din catalog.",
      },
      {
        title: "Linkuri de coș",
        text: "Generează linkuri directe către coș, cu variantele potrivite, gata de pus în chat, e-mail sau pe rețelele sociale.",
      },
      {
        title: "Starea comenzilor",
        text: "Verifică în timp real dacă o comandă a fost expediată, livrată sau rambursată, fără să deschizi panoul de administrare.",
      },
      {
        title: "Coșuri abandonate",
        text: "Identifică coșurile rămase în așteptare și scrie mesajul de recuperare potrivit, personalizat pentru fiecare produs.",
      },
      {
        title: "Stoc și reaprovizionare",
        text: "Semnalează stocurile mici, compară vânzările cu ce ai în depozit și te avertizează înainte să se epuizeze un articol.",
      },
      {
        title: "Recenzii și feedback",
        text: "Adună recenziile clienților și rezumă problemele care merită rezolvate.",
      },
    ],
    integrationsTitle: "Se conectează la instrumentele tale",
    integrationsText:
      "Shopify este în centru, dar datele circulă acolo unde lucrezi deja: foi de calcul, e-mail, canalele echipei și plăți.",
    integrations: ["Shopify", "Google Sheets", "Gmail", "Slack", "Stripe", "HubSpot"],
    agentsTitle: "Agenți pentru această soluție",
    agentsText:
      "Îi combini cum vrei: începi cu unul și adaugi alții când ai nevoie.",
    faqTitle: "Întrebări frecvente",
    faq: [
      {
        q: "Trebuie să știu programare?",
        a: "Nu. Shopify se conectează prin autentificarea OAuth oficială: dai clic, autorizezi și gata. Restul se face scriind în limba ta.",
      },
      {
        q: "Trebuie să îmi schimb magazinul sau tema?",
        a: "Nu, magazinul rămâne exact așa cum este. Agenții citesc și folosesc aceleași date ca panoul de administrare, fără să instaleze teme sau pluginuri în magazin.",
      },
      {
        q: "Pot agenții să șteargă comenzi sau produse?",
        a: "Operațiunile sensibile cer confirmare și rămân înregistrate în istoric. Tu hotărăști ce acțiuni rulează liber și care au nevoie de aprobare.",
      },
      {
        q: "Pot încerca fără obligații?",
        a: "Da: îți faci cont, conectezi magazinul și începi să folosești agenții. Dacă nu ți se potrivește, te oprești — nu ai nicio obligație dincolo de abonamentul activ.",
      },
    ],
    ctaTitle: "Lasă magazinul să lucreze pentru tine",
    ctaText:
      "Conectează Shopify și dă prima comandă agenților în mai puțin de două minute. De rest se ocupă ei.",
    ctaPrimary: "Începe gratuit",
    ctaSecondary: "Vorbește cu noi",
  },
  "lead-capture": {
    navTitle: "Captare de leaduri",
    navText: "Adună automat contactele din formulare și de pe site.",
    metaTitle: "Captare de leaduri: contacte direct din formularele tale | AgentCloud",
    metaDescription:
      "Formularele, chatul și rețelele sociale devin contacte calificate și ordonate: colectare automată, date completate și notificări pentru vânzări.",
    badge: "Soluție · Marketing",
    title: "Fiecare contact ajunge",
    titleAccent: "unde trebuie",
    subtitle:
      "Mesajele din formulare, chat, e-mail și rețele sociale sunt adunate automat, completate cu informații utile și trimise omului potrivit din vânzări — fără copy-paste în foi de calcul.",
    challengeTitle: "Unde se pierd leadurile",
    challengeText:
      "Un lead apare și apoi dispare: într-o căsuță de e-mail greșită, într-o foaie comună pe care nu o actualizează nimeni, într-un mesaj de pe Instagram citit și uitat.",
    challengePoints: [
      "Formulare care ajung în căsuțe de e-mail diferite și primesc răspuns prea târziu",
      "Contacte copiate de mână în foi de calcul de care nu se ocupă nimeni cu adevărat",
      "Nu știi ce canale aduc leadurile care devin clienți",
    ],
    stepsTitle: "Cum funcționează, pas cu pas",
    steps: [
      {
        title: "Conectează-ți sursele",
        text: "Formulare de pe site, chat, WhatsApp, e-mail și Google Forms: fiecare canal prin care îți vin contacte devine o sursă monitorizată.",
      },
      {
        title: "Stabilește ce înseamnă un lead",
        text: "Spui ce contacte contează (și care nu) și după ce reguli: buget orientativ, interes pentru un produs, zonă geografică.",
      },
      {
        title: "Agenții adună și completează",
        text: "Fiecare contact este adus la același format, verificat de duplicate și completat cu informații disponibile public.",
      },
      {
        title: "Echipa este anunțată",
        text: "Omul potrivit din vânzări primește o notificare cu tot contextul: de unde vine contactul, ce a cerut și la ce să răspundă mai întâi.",
      },
    ],
    featuresTitle: "Tot ce face pentru tine",
    features: [
      {
        title: "Colectare unificată",
        text: "Toate canalele într-un singur pipeline: nu mai pierzi leaduri pentru că au rămas în e-mailul altcuiva.",
      },
      {
        title: "Fără duplicate",
        text: "Aceeași persoană care completează două formulare devine o singură fișă, cu istoricul complet al interacțiunilor.",
      },
      {
        title: "Date completate",
        text: "Nume, funcție, companie și informații publice: vânzările nu pornesc niciodată de la zero.",
      },
      {
        title: "Notificări pentru echipă",
        text: "Un mesaj pe Slack sau e-mail imediat ce apare un contact interesat, cu tot ce trebuie pentru un răspuns pe loc.",
      },
      {
        title: "Segmentare",
        text: "Contactele sunt împărțite după interes și etapă, ca marketingul să transmită fiecărui grup mesajul potrivit.",
      },
      {
        title: "Raport pe surse",
        text: "Vezi ce canale îți aduc cu adevărat contacte utile și unde nu mai merită să investești.",
      },
    ],
    integrationsTitle: "Se conectează la instrumentele tale",
    integrationsText:
      "Contactele intră din formularele tale și ajung în CRM, în foile de calcul și pe canalele pe care echipa ta le folosește zi de zi.",
    integrations: ["Google Forms", "Google Sheets", "HubSpot", "Gmail", "Slack", "WhatsApp"],
    agentsTitle: "Agenți pentru această soluție",
    agentsText:
      "lead-capture adună, crm-agent organizează și anunță: împreună acoperă tot parcursul.",
    faqTitle: "Întrebări frecvente",
    faq: [
      {
        q: "Trebuie să îmi schimb formularele?",
        a: "Nu. Formularele existente funcționează exact ca până acum: agenții citesc datele de acolo de unde ajung azi și le organizează mai departe.",
      },
      {
        q: "Funcționează cu site-ul meu?",
        a: "Da, atât timp cât contactele vin printr-un canal care se poate conecta: formular pe e-mail, formular extern, chat, WhatsApp sau rețele sociale. Nu ești sigur? Verificăm împreună, într-un apel.",
      },
      {
        q: "Datele respectă GDPR?",
        a: "Datele rămân ale tale, păstrate în contul tău, cu scopuri declarate. Prelucrarea urmează preferințele pe care le configurezi pentru afacerea ta.",
      },
      {
        q: "Cât durează configurarea?",
        a: "Câteva minute pentru prima sursă. Apoi ajustezi regulile pe măsură ce vezi contacte reale.",
      },
    ],
    ctaTitle: "Nu mai alerga după contacte",
    ctaText:
      "Conectează prima sursă și vezi cum leadurile sosesc ordonate, cu contextul pregătit pentru cine răspunde.",
    ctaPrimary: "Începe gratuit",
    ctaSecondary: "Vorbește cu noi",
  },
  "product-support": {
    navTitle: "Asistență pentru produse și comenzi",
    navText: "Răspunde non-stop la întrebările despre produse și comenzi.",
    metaTitle: "Asistență non-stop pentru produse și comenzi | AgentCloud",
    metaDescription:
      "Răspunsuri automate la întrebările despre produse, livrări, retururi și comenzi — mereu cu datele reale ale magazinului și cu un om alături când contează.",
    badge: "Soluție · Asistență",
    title: "Asistență pentru clienți,",
    titleAccent: "zi și noapte",
    subtitle:
      "Agenții răspund la întrebările repetitive despre produse, livrări și comenzi cu datele reale ale magazinului tău — și predau conversația unui om când situația o cere.",
    challengeTitle: "Cât te costă întrebările repetitive",
    challengeText:
      "Aceeași întrebare vine de zece ori pe zi, la orice oră, iar răspunsul corect e mereu același — dar scris de mână îți mănâncă timpul de care ai nevoie pentru orice altceva.",
    challengePoints: [
      "„Unde este comanda mea?”, de zeci de ori pe săptămână",
      "Întrebări despre mărimi, compatibilitate și materiale care primesc din prima un răspuns greșit",
      "Mesaje din afara programului care așteaptă până a doua zi dimineață",
    ],
    stepsTitle: "Cum funcționează, pas cu pas",
    steps: [
      {
        title: "Conectează canalele",
        text: "Chatul de pe site, e-mailul și WhatsApp devin o singură coadă: clientul scrie unde îi e la îndemână, iar întrebarea ajunge la tine.",
      },
      {
        title: "Dă-le agenților materialele tale",
        text: "Catalogul, paginile de ajutor, politicile de livrare și retur: răspunsurile vin de acolo, nu din presupuneri generice.",
      },
      {
        title: "Răspunsuri cu date reale",
        text: "„Comanda 1042 a plecat ieri și ajunge joi”: agenții verifică în Shopify, nu ghicesc.",
      },
      {
        title: "Un om intervine când e nevoie",
        text: "Reclamațiile, excepțiile și cererile delicate ajung la un om, cu tot contextul atașat: nu se pierde nimic.",
      },
    ],
    featuresTitle: "Tot ce face pentru tine",
    features: [
      {
        title: "Răspunsuri despre produse",
        text: "Disponibilitate, mărimi, materiale și compatibilitate, direct din datele catalogului, mereu la zi.",
      },
      {
        title: "Urmărirea comenzilor",
        text: "Starea, expedierea și livrarea, verificate direct în magazin, fără copy-paste.",
      },
      {
        title: "Retururi și rambursări",
        text: "Explică procedura pas cu pas, după regulile tale, și pregătește documentele când e nevoie.",
      },
      {
        title: "Mereu disponibil",
        text: "Noaptea, în weekend și în perioadele aglomerate: coada nu crește cât timp echipa e liberă.",
      },
      {
        title: "Predare către un om",
        text: "Când contează, conversația trece la un om, cu istoricul complet atașat.",
      },
      {
        title: "Rezumat pe subiecte",
        text: "Vezi ce întrebări apar cel mai des: cel mai bun punct de plecare pentru pagini de produs și răspunsuri frecvente mai bune.",
      },
    ],
    integrationsTitle: "Se conectează la instrumentele tale",
    integrationsText:
      "Răspunsurile pornesc de la datele magazinului și ajung acolo unde clienții tăi scriu deja, iar echipa rămâne la curent pe canalele interne.",
    integrations: ["Shopify", "Gmail", "WhatsApp", "Slack", "Google Sheets", "Notion"],
    agentsTitle: "Agenți pentru această soluție",
    agentsText:
      "support-agent pentru întrebări, order-shipping-manager pentru comenzi: împreună rezolvă cea mai mare parte din coadă.",
    faqTitle: "Întrebări frecvente",
    faq: [
      {
        q: "Inventează răspunsuri?",
        a: "Nu: răspunsurile despre comenzi și disponibilitate vin din datele magazinului tău. Dacă informația nu există, agentul o spune, nu improvizează.",
      },
      {
        q: "Se descurcă la reclamații și situații delicate?",
        a: "Le gestionează până la o limită stabilită de tine, apoi le predă unui om, cu istoricul complet: clientul nu trebuie să repete nimic.",
      },
      {
        q: "În câte limbi răspunde?",
        a: "În limba clientului: agentul o recunoaște din mesaj și răspunde la fel — util dacă vinzi și în afara țării.",
      },
      {
        q: "Cât costă să răspundă la toate aceste întrebări?",
        a: "Depinde de plan: fiecare rulare consumă din tokenii incluși în abonament, iar un plafon de siguranță te ferește de surprize.",
      },
    ],
    ctaTitle: "Coada se golește singură",
    ctaText:
      "Activează asistența automată și lasă-i echipei doar conversațiile în care e nevoie de un om.",
    ctaPrimary: "Începe gratuit",
    ctaSecondary: "Vorbește cu noi",
  },
  "lead-qualification": {
    navTitle: "Calificarea leadurilor",
    navText: "Completează datele contactelor și anunță vânzările cu contextul potrivit.",
    metaTitle: "Calificarea leadurilor: contacte pregătite pentru vânzări | AgentCloud",
    metaDescription:
      "Contactele sosesc ordonate după prioritate, cu context și pasul următor: vânzările lucrează doar cu leadurile pregătite de discuție.",
    badge: "Soluție · Vânzări",
    title: "Mai multe leaduri pregătite,",
    titleAccent: "mai puțin timp pierdut",
    subtitle:
      "Agenții ordonează contactele după șansele de reușită, completează fișa cu context și anunță echipa de vânzări la momentul potrivit — ca niciun lead să nu rămână în aer.",
    challengeTitle: "Unde se blochează vânzările",
    challengeText:
      "Rareori lipsesc contactele. Problema e că nu știi pe care să le abordezi mai întâi și de ce, așa că toate primesc același tratament — sau un răspuns întârziat.",
    challengePoints: [
      "Toate leadurile tratate la fel, indiferent de calitate",
      "Fișe de contact goale: vânzările nu știu de unde a venit persoana",
      "Un contact interesat, descoperit la câteva zile după ce a scris",
    ],
    stepsTitle: "Cum funcționează, pas cu pas",
    steps: [
      {
        title: "Apare un contact",
        text: "Din formulare, chat, e-mail sau recomandări: intră în pipeline cu tot contextul canalului din care vine.",
      },
      {
        title: "Completare și verificări",
        text: "Agentul completează fișa cu informații publice, elimină duplicatele și leagă contactul de conversațiile deja deschise.",
      },
      {
        title: "Scor și prioritate",
        text: "După regulile stabilite de tine, fiecare lead primește o prioritate: ce trebuie rezolvat azi și ce poate aștepta.",
      },
      {
        title: "Notificare cu context",
        text: "Omul de vânzări primește contactul cu rezumat, istoric și pasul următor sugerat: intră în discuție deja informat.",
      },
    ],
    featuresTitle: "Tot ce face pentru tine",
    features: [
      {
        title: "Fișe completate",
        text: "Funcția, compania și contextul apar în fișă înainte să înceapă discuția.",
      },
      {
        title: "Scorul leadurilor",
        text: "Reguli clare care stabilesc prioritatea și pe care le modifici oricând se schimbă profilul clientului tău ideal.",
      },
      {
        title: "Rezumatul conversațiilor",
        text: "Ce a cerut, ce s-a discutat, ce lipsește: un paragraf pe care îl citești în zece secunde.",
      },
      {
        title: "Acțiunea următoare",
        text: "Fiecare contact vine cu pasul următor sugerat, ca niciun lead să nu stagneze fără motiv.",
      },
      {
        title: "Notificări la timp",
        text: "Mesaj pe Slack sau e-mail către omul potrivit din vânzări, cu tot contextul: s-a terminat cu „îți trimit contactul mai târziu”.",
      },
      {
        title: "Istoric și trasabilitate",
        text: "Fiecare pas este înregistrat: știi de ce un lead a urcat sau a coborât în lista de priorități.",
      },
    ],
    integrationsTitle: "Se conectează la instrumentele tale",
    integrationsText:
      "Contactele vin din canalele tale de achiziție, iar prioritățile ajung în CRM și pe canalele echipei de vânzări.",
    integrations: ["HubSpot", "Google Sheets", "Gmail", "Slack", "Notion", "WhatsApp"],
    agentsTitle: "Agenți pentru această soluție",
    agentsText:
      "crm-agent pentru fișe și notificări, lead-capture pentru colectare: perechea care nu lasă contactele să se piardă.",
    faqTitle: "Întrebări frecvente",
    faq: [
      {
        q: "Cum se decide ce leaduri sunt mai bune?",
        a: "După reguli definite de tine (domeniu, dimensiune, interes arătat, sursă), pe care le poți actualiza oricând: totul e la vedere.",
      },
      {
        q: "Se conectează la CRM-ul pe care îl folosesc deja?",
        a: "Da, integrarea cu HubSpot este gata, iar datele rămân disponibile în foi de calcul și baze de date. Folosești altceva? Verificăm conexiunea împreună.",
      },
      {
        q: "Se poate întâmpla ca vânzările să rateze un contact?",
        a: "Nu: fiecare contact rămâne în pipeline cu prioritatea lui. Notificările doar le scot în față pe cele mai promițătoare.",
      },
      {
        q: "Are nevoie agentul de o perioadă de antrenare?",
        a: "Nu, dar merită să revizuim împreună prioritățile în primele zile: din câteva ajustări, regulile ajung să se potrivească exact pieței tale.",
      },
    ],
    ctaTitle: "Trimite la vânzări doar leaduri pregătite",
    ctaText:
      "Activează calificarea și lasă agenții să îți spună, în fiecare dimineață, de unde să începi.",
    ctaPrimary: "Începe gratuit",
    ctaSecondary: "Vorbește cu noi",
  },
};

export default copy;
