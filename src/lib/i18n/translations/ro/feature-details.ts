import type { FeatureDetailContent, FeatureSlug } from "../../featureDetails";

const copy: Record<FeatureSlug, FeatureDetailContent> = {
  agents: {
    metaTitle: "Agenți AI gata de folosit",
    metaDescription:
      "Agenți AI gata configurați pentru e-commerce, leaduri, asistență și marketing: prețuri clare, integrări incluse și probă gratuită de 14 zile.",
    badge: "Agenți",
    titleA: "Agenți AI",
    titleB: "gata de folosit",
    subtitle:
      "Nu modele generice pe care trebuie să le antrenezi, ci agenți configurați deja pentru o anumită treabă, cu integrări, prețuri clare și configurare ghidată.",
    intro:
      "Catalogul reunește agenți specializați — e-commerce, captare de leaduri, asistență, marketing și date — iar fiecare pagină îți spune ce știe să facă agentul, ce instrumente folosește și cât costă pe lună. Alegi unul, îl activezi și începi: nu ai nicio infrastructură de pregătit.",
    homeLink: "Înapoi acasă",
    benefitsTitle: "De ce funcționează așa",
    benefits: [
      {
        title: "Prețuri transparente",
        text: "Pe fiecare pagină vezi costul lunar, categoria și cazuri reale de utilizare, înainte să activezi ceva.",
      },
      {
        title: "Configurare ghidată",
        text: "Alegi agentul, îți conectezi instrumentele și urmezi pașii ghidați, fără cod.",
      },
      {
        title: "Probă gratuită de 14 zile",
        text: "14 zile cu toate funcțiile și 1.000 de credite, fără card.",
      },
      {
        title: "Doar ce ai nevoie",
        text: "Abonamentul se face pe agent: îi activezi pe cei pe care îi folosești și renunți oricând vrei.",
      },
    ],
    stepsTitle: "Cum începi",
    steps: [
      {
        title: "Alege agentul",
        text: "Răsfoiește catalogul și deschide o pagină: vezi ce face, ce integrări folosește și cât costă.",
      },
      {
        title: "Conectează-ți instrumentele",
        text: "Gmail, Calendar, Shopify și celelalte se conectează prin autentificare securizată, fără chei de copiat.",
      },
      {
        title: "Deleagă treaba",
        text: "Scrie în chat ce ai nevoie, iar agentul execută, îți arată ce a făcut și ce așteaptă aprobarea ta.",
      },
    ],
    highlightsTitle: "Pe scurt",
    relatedTitle: "Alte funcții",
    ctaTitle: "Găsește agentul potrivit",
    ctaText:
      "Catalogul este public: poți citi fiecare pagină, cu prețuri și integrări, înainte să activezi un agent.",
    ctaLabel: "Răsfoiește agenții",
    ctaHref: "/agents",
  },
  integrations: {
    metaTitle: "Integrări în 2 clicuri",
    metaDescription:
      "Conectează Shopify, Gmail, Calendar, Slack și HubSpot la agenții tăi AgentCloud: autorizare OAuth, tokenuri criptate și nicio cheie de copiat.",
    badge: "Integrări",
    titleA: "Instrumentele tale,",
    titleB: "conectate în 2 clicuri",
    subtitle:
      "Shopify, Gmail, Calendar, Slack, HubSpot și multe altele: agentul lucrează direct în instrumentele tale, cu acces securizat și fără chei de copiat.",
    intro:
      "Un agent închis într-un chat nu te ajută prea mult. Integrările îl pun la treabă: citește comenzi, face programări, trimite e-mailuri și actualizează contacte. Conectarea este o autorizare obișnuită: o acorzi o singură dată și o retragi oricând vrei.",
    homeLink: "Înapoi acasă",
    benefitsTitle: "Cum funcționează",
    benefits: [
      {
        title: "Conectate în 2 clicuri",
        text: "Nicio cheie API de copiat: autorizezi la furnizor și te întorci la treabă.",
      },
      {
        title: "Date de acces protejate",
        text: "Tokenurile rămân criptate, iar agentul vede doar ce îi trebuie pentru acțiunea cerută.",
      },
      {
        title: "Starea, mereu la vedere",
        text: "În panou vezi ce instrumente sunt conectate și care au nevoie de o nouă autorizare.",
      },
      {
        title: "Un catalog în creștere",
        text: "Adăugăm constant integrări noi, iar cele care nu sunt încă active sunt marcate ca atare.",
      },
    ],
    stepsTitle: "Cum decurge conectarea",
    steps: [
      {
        title: "Alege instrumentul",
        text: "Din pagina agentului sau din secțiunea de integrări.",
      },
      {
        title: "Autorizează",
        text: "Furnizorul îți deschide propriul ecran de autorizare: nouă nu ne ajunge nicio parolă.",
      },
      {
        title: "Folosește-l în chat",
        text: "De acum, agentul poate lucra în acel instrument de fiecare dată când îi ceri.",
      },
    ],
    highlightsTitle: "Pe scurt",
    relatedTitle: "Alte funcții",
    ctaTitle: "Vezi catalogul complet",
    ctaText:
      "Află ce integrări sunt active, care urmează și ce agent le folosește.",
    ctaLabel: "Vezi integrările",
    ctaHref: "/integrations",
  },
  chat: {
    metaTitle: "Un chat care chiar execută",
    metaDescription:
      "Chatul AgentCloud nu se oprește la răspunsuri: găsește produse, creează linkuri de coș, face programări, trimite e-mailuri și generează fișiere, cu aprobarea ta.",
    badge: "Chat",
    titleA: "Un chat care",
    titleB: "chiar execută",
    subtitle:
      "Mai mult decât răspunsuri: agentul găsește produse, creează linkuri de coș, face programări, trimite e-mailuri și generează fișiere.",
    intro:
      "Chatul este camera de comandă. Scrii ce ai nevoie, în cuvintele tale: agentul planifică pașii, folosește instrumentele conectate și îți arată rezultatul. Acțiunile cele mai sensibile pornesc abia după ce confirmi tu.",
    homeLink: "Înapoi acasă",
    benefitsTitle: "Ce are în plus față de un chatbot",
    benefits: [
      {
        title: "Acțiuni reale",
        text: "Coș, comenzi, e-mailuri, calendar și fișiere generate: nu se oprește la text.",
      },
      {
        title: "Atașamente și voce",
        text: "Atașezi imagini sau fișiere ori dictezi, apoi recitești totul înainte de trimitere.",
      },
      {
        title: "Rezultate gata de folosit",
        text: "Previzualizezi documentele și fișierele generate și le descarci când ai nevoie de ele.",
      },
      {
        title: "Confirmarea îți aparține",
        text: "Operațiunile sensibile pornesc doar după aprobarea ta explicită.",
      },
    ],
    stepsTitle: "Cum îl folosești",
    steps: [
      {
        title: "Descrie obiectivul",
        text: "În cuvinte simple, așa cum i-ai explica unui coleg.",
      },
      {
        title: "Agentul planifică",
        text: "Împarte treaba în pași și folosește integrările pe care le are la dispoziție.",
      },
      {
        title: "Tu verifici și aprobi",
        text: "Vezi ce a făcut, corectezi direcția și aprobi acțiunile care au nevoie de acordul tău.",
      },
    ],
    highlightsTitle: "Pe scurt",
    relatedTitle: "Alte funcții",
    ctaTitle: "Încearcă chatul",
    ctaText:
      "Proba gratuită de 14 zile îți oferă 1.000 de credite pentru toți agenții: suficient cât să vezi cum funcționează.",
    ctaLabel: "Deschide chatul",
    ctaHref: "/chat",
  },
  dashboard: {
    metaTitle: "Panou, rapoarte și exporturi",
    metaDescription:
      "Panoul AgentCloud: activitatea agenților, consumul lunar, starea integrărilor și abonamentele, cu rapoarte exportabile în PDF și Excel.",
    badge: "Panou",
    titleA: "Totul sub control,",
    titleB: "pe un singur ecran",
    subtitle:
      "Agenți activi, treburi finalizate, consum și abonamente: panoul adună la un loc tot ce îți trebuie ca să iei decizii.",
    intro:
      "Când agenții lucrează, ai nevoie de un loc în care să vezi ce au făcut, cât au consumat și ce este conectat. Tot de aici îți gestionezi abonamentele și descarci rapoarte în PDF și Excel.",
    homeLink: "Înapoi acasă",
    benefitsTitle: "Ce găsești aici",
    benefits: [
      {
        title: "Istoric și activitate",
        text: "Pentru fiecare agent vezi ce a executat și când, fără să cauți prin conversații.",
      },
      {
        title: "Rapoarte exportabile",
        text: "Exportă datele în PDF și Excel ca să le trimiți mai departe sau să le păstrezi în arhivă.",
      },
      {
        title: "Consum și limite",
        text: "Consumul lunar și limita planului sunt mereu la vedere, cu un avertisment înainte să atingi plafonul.",
      },
      {
        title: "Abonamentele, într-un singur loc",
        text: "Activezi, pui pe pauză sau anulezi fiecare agent din același ecran.",
      },
    ],
    stepsTitle: "Cele trei secțiuni",
    steps: [
      {
        title: "Prezentare",
        text: "Agenții activi, activitatea recentă și starea conexiunilor tale.",
      },
      {
        title: "Rapoarte",
        text: "Consumul și rezultatele în timp, cu export în PDF și Excel.",
      },
      {
        title: "Abonamente",
        text: "Planurile active, reînnoirile și metoda de plată, cu acces la portalul de facturare.",
      },
    ],
    highlightsTitle: "Pe scurt",
    relatedTitle: "Alte funcții",
    ctaTitle: "Deschide panoul",
    ctaText:
      "Dacă nu ai încă un cont, îl creezi și îți activezi primul agent în câteva minute.",
    ctaLabel: "Mergi la panou",
    ctaHref: "/dashboard",
  },
  "agents-autonomous": {
    metaTitle: "Agenți autonomi: lucrează și când tu nu ești acolo",
    metaDescription:
      "AgentCloud lucrează singur: tu programezi orele și conținutul, agentul rulează în fundal, îți cere aprobarea unde e nevoie și îți arată fiecare acțiune, pas cu pas.",
    badge: "Autonomie",
    titleA: "Agenți care lucrează",
    titleB: "și fără tine",
    subtitle:
      "Rulări programate, execuție în fundal, aprobare pentru fiecare acțiune și reluare pas cu pas: delegi pe termen lung, nu doar într-un chat.",
    intro:
      "Până acum, un agent lucra doar cât erai tu în chat. Acum tu hotărăști cât de departe merge: îi dai un plan, iar el rulează la orele alese de tine, îți arată fiecare acțiune pe scara lui de autonomie și se oprește să te întrebe când un efect în lumea reală are nevoie de aprobarea ta. Iar dacă ceva nu merge bine, cu Reluarea parcurgi din nou execuția, pas cu pas.",
    homeLink: "Înapoi acasă",
    benefitsTitle: "Ce se schimbă",
    benefits: [
      {
        title: "Lucrează după programul tău",
        text: "Din oră în oră sau zilnic: agentul urmează instrucțiunile primite de la tine, în fusul orar pe care îl alegi, inclusiv la trecerea la ora de vară.",
      },
      {
        title: "Scara de autonomie L0–L3",
        text: "L0 observă, L1 propune, L2 acționează și te anunță, L3 este autonom în limita bugetului: nivelul îl alegi mereu tu, niciodată sistemul.",
      },
      {
        title: "Aprobare unde contează",
        text: "Acțiunile cu efecte reale — e-mailuri, comenzi, facturi — trec pe la tine: aprobi propunerea, o modifici sau o respingi.",
      },
      {
        title: "Reluare completă",
        text: "Fiecare rulare rămâne în jurnal: parcurgi cronologia pas cu pas și vezi exact câți tokeni și câte credite a consumat.",
      },
    ],
    stepsTitle: "Cum funcționează",
    steps: [
      {
        title: "Creează programarea",
        text: "Alegi agentul, scrii instrucțiunile și stabilești calendarul (predefinit sau cron avansat): vezi imediat următoarele 5 rulări.",
      },
      {
        title: "Stabilește autonomia",
        text: "Implicit, citește liber și scrie doar cu aprobare. După 10 aprobări consecutive fără modificări, sistemul îți sugerează trecerea la L2 — dar decizia este mereu a ta.",
      },
      {
        title: "Urmărește, apoi reia",
        text: "În Mission Control vezi în direct starea rulărilor, iar cu Reluarea parcurgi ulterior fiecare pas.",
      },
    ],
    highlightsTitle: "Pe scurt",
    relatedTitle: "Alte funcții",
    ctaTitle: "Pune autonomia la treabă",
    ctaText:
      "Activează un agent, creează prima programare și testeaz-o pe loc cu o rulare manuală.",
    ctaLabel: "Vezi agenții",
    ctaHref: "/agents",
  },
};

export default copy;
