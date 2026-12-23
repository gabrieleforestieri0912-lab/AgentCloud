import type { HelpCopy } from "../../help";

const copy: HelpCopy = {
  badge: "Centrum pomoci a dokumentácia",
  title: "Ako ti dnes môžeme pomôcť?",
  subtitle:
    "Nájdi rýchle návody, odpovede na bežné otázky alebo sa obráť priamo na náš tím.",
  searchPlaceholder: "Hľadaj tému, integráciu, kredity...",
  clear: "Vymazať",
  faqTitle: "Časté otázky",
  faqSubtitle: "Odpovede na najčastejšie otázky",
  filteredBy: "Filter: {category}",
  showAll: "Zobraziť všetko",
  noResults: "Žiadne výsledky",
  noResultsHint: "Skús iný výraz alebo si prezri kategórie vyššie.",
  contactTitle: "Nenašiel si, čo hľadáš?",
  contactText:
    "Napíš nám: na otázky o nastavení, technických problémoch či obchodných podmienkach odpovieme do jedného pracovného dňa.",
  contactCta: "Kontaktovať podporu",
  plansCta: "Zobraziť plány",
  categories: {
    "getting-started": {
      title: "Prvé kroky",
      desc: "Rýchly návod, ako začať používať AgentCloud a nastaviť si pracovný priestor.",
    },
    agents: {
      title: "AI agenti",
      desc: "Prispôsobenie, pokyny, samostatnosť a správa agentov.",
    },
    integrations: {
      title: "Integrácie",
      desc: "Pripoj Shopify, Google, Slack, HubSpot a ďalšie podporované nástroje.",
    },
    credits: {
      title: "Plány a kredity",
      desc: "Fakturácia, prechod na vyšší plán, spotreba kreditov a správa predplatného.",
    },
    api: {
      title: "API a vývojári",
      desc: "Čo je dostupné už dnes a ako požiadať o integráciu na mieru.",
    },
    security: {
      title: "Bezpečnosť a súkromie",
      desc: "Ochrana údajov, GDPR, správa prístupov a šifrovanie.",
    },
  },
  faqs: [
    {
      category: "getting-started",
      q: "Čo je AgentCloud a ako funguje?",
      a: "AgentCloud je platforma AI agentov pripravených na použitie v predaji, zákazníckej podpore, marketingu a prevádzke. Každý agent sa špecializuje na konkrétne úlohy a pripája sa k nástrojom, ktoré už používaš, napríklad Shopify, Gmail, Google Calendar, Slack a HubSpot.",
    },
    {
      category: "getting-started",
      q: "Ako si aktivujem prvého agenta?",
      a: "Vytvor si účet, vyber agenta z katalógu, pripoj potrebné integrácie a dokonči nastavenie so sprievodcom. Nepotrebuješ žiadny kód: obchod pripojíš približne za 5 minút a agent hneď pracuje.",
    },
    {
      category: "agents",
      q: "Ako si prispôsobím pokyny a samostatnosť?",
      a: "Na stránke agenta a v nastaveniach určíš pokyny, tón a mieru samostatnosti. Pri akciách, ktoré menia údaje, môžeš vyžadovať svoje schválenie ešte pred spustením.",
    },
    {
      category: "agents",
      q: "Dokáže analyzovať konkurenciu a nájsť mi nových zákazníkov?",
      a: "Áno. Research Agent preskúma na webe konkurenciu v tvojom odbore: ceny, služby a recenzie, pri každom údaji so zdrojom. Vie vyhľadať aj potenciálnych zákazníkov a malé firmy z rovnakého odboru na spoluprácu a dá ti ich zoznam so zdrojmi. O tom, koho osloviť, rozhoduješ ty a správu posielaš sám.",
    },
    {
      category: "integrations",
      q: "Ako pripojím Shopify alebo svoj účet Google?",
      a: "Otvor Integrácie, vyber poskytovateľa a povoľ prístup cez OAuth. Každé pripojenie je šifrované a dá sa odvolať jedným kliknutím. Aktuálny zoznam aj stav nájdeš na stránke Integrácie.",
    },
    {
      category: "credits",
      q: "Ako fungujú kredity?",
      a: "Platené plány obsahujú mesačný objem kreditov; plán Free je 7-dňová skúška s 1 000 kreditmi spoločnými pre všetkých agentov. Po skúške zostaneš v pláne Free s asistentom, 50 kreditov denne. V menu účtu vidíš zostávajúce kredity a môžeš prejsť na vyšší plán alebo si kúpiť balík.",
    },
    {
      category: "security",
      q: "Sú moje údaje a konverzácie chránené?",
      a: "Áno: prenos je šifrovaný, každý účet vidí len vlastné údaje a pripojenia sa dajú odvolať. Údaje sa nepoužívajú na trénovanie verejných modelov. Podrobnosti nájdeš v Zásadách ochrany súkromia a v Podmienkach služby.",
    },
    {
      category: "api",
      q: "Môžem AgentCloud integrovať cez API alebo webhooky?",
      a: "Prístup k API a webhooky zatiaľ nie sú dostupné pre všetkých. Ak potrebuješ integráciu na mieru, napíš nám cez formulár: prejdeme si ju spolu s tebou.",
    },
  ],
};

export default copy;
