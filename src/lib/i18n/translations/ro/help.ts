import type { HelpCopy } from "../../help";

const copy: HelpCopy = {
  badge: "Centru de ajutor și documentație",
  title: "Cu ce te putem ajuta azi?",
  subtitle:
    "Găsește ghiduri rapide și răspunsuri la întrebările frecvente sau contactează direct echipa noastră.",
  searchPlaceholder: "Caută un subiect, o integrare, credite...",
  clear: "Șterge",
  faqTitle: "Întrebări frecvente",
  faqSubtitle: "Răspunsuri la cele mai comune întrebări",
  filteredBy: "Filtrat după: {category}",
  showAll: "Arată tot",
  noResults: "Niciun rezultat găsit",
  noResultsHint: "Încearcă alt termen de căutare sau răsfoiește categoriile de mai sus.",
  contactTitle: "Nu ai găsit ce căutai?",
  contactText:
    "Scrie-ne: răspundem în cel mult o zi lucrătoare la întrebări despre configurare, probleme tehnice sau aspecte comerciale.",
  contactCta: "Contactează asistența",
  plansCta: "Vezi planurile",
  categories: {
    "getting-started": {
      title: "Primii pași",
      desc: "Un ghid rapid ca să începi cu AgentCloud și să îți configurezi spațiul de lucru.",
    },
    agents: {
      title: "Agenți AI",
      desc: "Personalizare, instrucțiuni, autonomie și gestionarea agenților.",
    },
    integrations: {
      title: "Integrări",
      desc: "Conectează Shopify, Google, Slack, HubSpot și celelalte instrumente acceptate.",
    },
    credits: {
      title: "Planuri și credite",
      desc: "Facturare, upgrade-uri, consum de credite și gestionarea abonamentului.",
    },
    api: {
      title: "API și dezvoltatori",
      desc: "Ce este disponibil azi și cum ceri integrări personalizate.",
    },
    security: {
      title: "Securitate și confidențialitate",
      desc: "Protecția datelor, GDPR, gestionarea accesului și criptare.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "Ce este AgentCloud și cum funcționează?",
      a: "AgentCloud este o platformă de agenți AI gata de folosit pentru vânzări, asistență clienți, marketing și operațiuni. Fiecare agent este specializat pe anumite sarcini și se conectează la instrumentele pe care le folosești deja, precum Shopify, Gmail, Google Calendar, Slack și HubSpot.",
    },
    {
      category: "getting-started",
      q: "Cum îmi activez primul agent?",
      a: "Creează un cont, alege un agent din catalog, conectează integrările de care ai nevoie și finalizează configurarea ghidată. Nu e nevoie de cod: îți conectezi magazinul în aproximativ 5 minute, iar agentul e gata imediat.",
    },
    {
      category: "agents",
      q: "Cum personalizez instrucțiunile și autonomia?",
      a: "Din pagina agentului și din setări poți defini instrucțiunile, tonul și autonomia. Acțiunile care modifică date pot necesita aprobarea ta înainte de execuție.",
    },
    {
      category: "agents",
      q: "Îmi poate analiza concurenții și îmi poate găsi clienți noi?",
      a: "Da. Research Agent studiază pe web concurenții din nișa ta: prețuri, servicii și recenzii, cu sursa fiecărei cifre. Poate căuta și potențiali clienți sau firme mici din aceeași nișă cu care să colaborezi și îți dă lista cu surse. Tu hotărăști pe cine contactezi și trimiți personal mesajul.",
    },
    {
      category: "integrations",
      q: "Cum conectez Shopify sau contul meu Google?",
      a: "Mergi la Integrări, alege furnizorul și autorizează accesul prin OAuth. Fiecare conexiune este criptată și poate fi revocată cu un clic. Lista actuală și starea fiecărei integrări sunt în pagina Integrări.",
    },
    {
      category: "credits",
      q: "Cum funcționează creditele?",
      a: "Planurile plătite includ un număr lunar de credite; planul Free este o probă de 7 zile cu 1.000 de credite, comune tuturor agenților. După probă rămâi pe planul Free cu asistentul, 50 de credite pe zi. Din meniul contului poți vedea creditele rămase și poți trece la un plan superior sau cumpăra un pachet.",
    },
    {
      category: "security",
      q: "Datele și conversațiile mele sunt protejate?",
      a: "Da: traficul este criptat, fiecare cont își vede doar propriile date, iar conexiunile pot fi revocate. Datele nu sunt folosite pentru antrenarea modelelor publice. Găsești detalii în Politica de confidențialitate și în Termeni.",
    },
    {
      category: "api",
      q: "Pot integra AgentCloud prin API-uri sau webhookuri?",
      a: "Accesul la API și webhookurile nu sunt încă disponibile pentru toată lumea. Dacă ai nevoie de o integrare personalizată, contactează-ne prin formular: o analizăm împreună.",
    },
  ],
};

export default copy;
