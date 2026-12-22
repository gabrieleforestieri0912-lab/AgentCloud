import type { FeatureDetailContent, FeatureSlug } from "../../featureDetails";

const copy: Record<FeatureSlug, FeatureDetailContent> = {
  agents: {
    metaTitle: "AI agenti pripravení na použitie",
    metaDescription:
      "AI agenti nastavení na e-commerce, leady, podporu aj marketing: jasné ceny, integrácie v cene a 14-dňová bezplatná skúška.",
    badge: "Agenti",
    titleA: "AI agenti",
    titleB: "pripravení na použitie",
    subtitle:
      "Žiadne všeobecné modely, ktoré treba najprv trénovať: agenti sú už nastavení na konkrétnu prácu, s integráciami, jasnými cenami a sprievodcom nastavením.",
    intro:
      "V katalógu nájdeš špecializovaných agentov na e-commerce, získavanie leadov, podporu, marketing aj prácu s údajmi. Pri každom vidíš, čo dokáže, aké nástroje používa a koľko stojí mesačne. Vyber si, aktivuj ho a začni: žiadnu infraštruktúru nastavovať netreba.",
    homeLink: "Späť na domov",
    benefitsTitle: "Prečo to funguje práve takto",
    benefits: [
      {
        title: "Prehľadné ceny",
        text: "Mesačnú cenu, kategóriu a skutočné príklady použitia vidíš pri každom agentovi ešte pred aktiváciou.",
      },
      {
        title: "Nastavenie so sprievodcom",
        text: "Vyber si agenta, pripoj svoje nástroje a nechaj sa previesť nastavením. Bez kódu.",
      },
      {
        title: "14-dňová bezplatná skúška",
        text: "14 dní so všetkými funkciami a 1 000 kreditmi, bez platobnej karty.",
      },
      {
        title: "Len to, čo potrebuješ",
        text: "Každý agent má vlastné predplatné: aktivuj si tých, ktorých využiješ, a zruš ich, kedykoľvek chceš.",
      },
    ],
    stepsTitle: "Ako začať",
    steps: [
      {
        title: "Vyber si agenta",
        text: "Prezri si katalóg a otvor stránku agenta: zistíš, čo robí, aké integrácie používa a koľko stojí.",
      },
      {
        title: "Pripoj svoje nástroje",
        text: "Gmail, Calendar, Shopify a ďalšie pripojíš zabezpečeným prihlásením, bez kopírovania kľúčov.",
      },
      {
        title: "Odovzdaj mu prácu",
        text: "Napíš do chatu, čo potrebuješ. Agent to vykoná a ukáže ti, čo urobil a čo čaká na tvoje schválenie.",
      },
    ],
    highlightsTitle: "V skratke",
    relatedTitle: "Ďalšie možnosti",
    ctaTitle: "Nájdi toho správneho agenta",
    ctaText:
      "Katalóg je verejný: všetko vrátane cien a integrácií si môžeš prečítať ešte pred aktiváciou.",
    ctaLabel: "Prezrieť agentov",
    ctaHref: "/agents",
  },
  integrations: {
    metaTitle: "Integrácie na 2 kliknutia",
    metaDescription:
      "Pripoj k agentom AgentCloud svoj Shopify, Gmail, Calendar, Slack aj HubSpot: súhlas cez OAuth, šifrované tokeny a žiadne kopírovanie kľúčov.",
    badge: "Integrácie",
    titleA: "Tvoje nástroje",
    titleB: "pripojené na 2 kliknutia",
    subtitle:
      "Shopify, Gmail, Calendar, Slack, HubSpot a ďalšie: agent pracuje priamo v tvojich nástrojoch, so zabezpečeným prístupom a bez kopírovania kľúčov.",
    intro:
      "Agent zavretý v chate veľa nezmôže. Integrácie mu dajú ruky: číta objednávky, rezervuje termíny, posiela e-maily a aktualizuje kontakty. Pripojenie je bežná autorizácia: prístup povolíš raz a odvoláš ho, kedykoľvek chceš.",
    homeLink: "Späť na domov",
    benefitsTitle: "Ako fungujú",
    benefits: [
      {
        title: "Pripojené na 2 kliknutia",
        text: "Žiadne kopírovanie API kľúčov: prístup potvrdíš u poskytovateľa a môžeš pracovať ďalej.",
      },
      {
        title: "Chránené prístupové údaje",
        text: "Tokeny zostávajú zašifrované a agent vidí len to, čo potrebuje na požadovanú akciu.",
      },
      {
        title: "Stav vždy na očiach",
        text: "V paneli vidíš, ktoré nástroje sú pripojené a ktoré treba znova autorizovať.",
      },
      {
        title: "Katalóg, ktorý rastie",
        text: "Nové integrácie priebežne pribúdajú. Tie, ktoré ešte nie sú dostupné, sú jasne označené.",
      },
    ],
    stepsTitle: "Ako prebieha pripojenie",
    steps: [
      {
        title: "Vyber nástroj",
        text: "Na stránke agenta alebo v sekcii integrácií.",
      },
      {
        title: "Povoľ prístup",
        text: "Súhlas udelíš priamo na obrazovke poskytovateľa: tvoje heslo sa k nám nikdy nedostane.",
      },
      {
        title: "Používaj ho v chate",
        text: "Odteraz môže agent s týmto nástrojom pracovať vždy, keď ho o to požiadaš.",
      },
    ],
    highlightsTitle: "V skratke",
    relatedTitle: "Ďalšie možnosti",
    ctaTitle: "Pozri si celý katalóg",
    ctaText:
      "Zisti, ktoré integrácie sú už dostupné, ktoré pripravujeme a ktorý agent ich používa.",
    ctaLabel: "Zobraziť integrácie",
    ctaHref: "/integrations",
  },
  chat: {
    metaTitle: "Chat, ktorý prácu naozaj urobí",
    metaDescription:
      "Chat AgentCloud nekončí pri odpovediach: nájde produkty, vytvorí odkaz na košík, rezervuje termín, pošle e-mail a pripraví súbory. S tvojím schválením.",
    badge: "Chat",
    titleA: "Chat, ktorý prácu",
    titleB: "naozaj urobí",
    subtitle:
      "Nielen odpovede: agent nájde produkty, vytvorí odkazy na košík, rezervuje termíny, posiela e-maily a pripravuje súbory.",
    intro:
      "Chat je tvoje riadiace centrum. Napíš bežnou rečou, čo potrebuješ: agent si naplánuje kroky, použije pripojené nástroje a ukáže ti výsledok. Najcitlivejšie akcie sa spustia až po tvojom potvrdení.",
    homeLink: "Späť na domov",
    benefitsTitle: "V čom je iný než chatbot",
    benefits: [
      {
        title: "Skutočné akcie",
        text: "Košík, objednávky, e-mail, kalendár aj hotové súbory: nezostane len pri texte.",
      },
      {
        title: "Prílohy a hlas",
        text: "Prilož obrázky či súbory alebo správu nadiktuj. Pred odoslaním si všetko prečítaš.",
      },
      {
        title: "Hotové výstupy",
        text: "Vytvorené dokumenty a súbory si pozrieš v náhľade a stiahneš, keď ich potrebuješ.",
      },
      {
        title: "Posledné slovo máš ty",
        text: "Citlivé operácie sa spustia až po tvojom výslovnom schválení.",
      },
    ],
    stepsTitle: "Ako ho používať",
    steps: [
      {
        title: "Opíš cieľ",
        text: "Bežnou rečou, tak ako by si ho vysvetlil kolegovi.",
      },
      {
        title: "Agent naplánuje postup",
        text: "Prácu si rozdelí na kroky a použije integrácie, ktoré má k dispozícii.",
      },
      {
        title: "Ty kontroluješ a schvaľuješ",
        text: "Pozri sa, čo urobil, uprav smer a schváľ akcie, ktoré to vyžadujú.",
      },
    ],
    highlightsTitle: "V skratke",
    relatedTitle: "Ďalšie možnosti",
    ctaTitle: "Vyskúšaj chat",
    ctaText:
      "Na 14 dní máš zadarmo 1 000 kreditov pre všetkých agentov: dosť na to, aby sa ukázalo, ako to funguje.",
    ctaLabel: "Otvoriť chat",
    ctaHref: "/chat",
  },
  dashboard: {
    metaTitle: "Panel, prehľady a exporty",
    metaDescription:
      "Panel AgentCloud: aktivita agentov, mesačná spotreba, stav integrácií a predplatné, s exportom prehľadov do PDF a Excelu.",
    badge: "Panel",
    titleA: "Všetko pod kontrolou",
    titleB: "na jednej obrazovke",
    subtitle:
      "Aktívni agenti, hotová práca, spotreba a predplatné: panel zhromažďuje všetko, čo potrebuješ na rozhodovanie.",
    intro:
      "Keď agenti pracujú, chceš mať miesto, kde uvidíš, čo urobili, koľko spotrebovali a čo je pripojené. Tu zároveň spravuješ predplatné a sťahuješ prehľady v PDF a Exceli.",
    homeLink: "Späť na domov",
    benefitsTitle: "Čo tu nájdeš",
    benefits: [
      {
        title: "História a aktivita",
        text: "Pri každom agentovi vidíš, čo vykonal a kedy, bez prehrabávania sa v konverzáciách.",
      },
      {
        title: "Prehľady na export",
        text: "Údaje si vyexportuj do PDF a Excelu na zdieľanie alebo archiváciu.",
      },
      {
        title: "Spotreba a limity",
        text: "Mesačnú spotrebu aj objem svojho plánu máš stále na očiach a pred dosiahnutím limitu ťa upozorníme.",
      },
      {
        title: "Predplatné na jednom mieste",
        text: "Jednotlivých agentov aktivuješ, pozastavíš alebo zrušíš z tej istej obrazovky.",
      },
    ],
    stepsTitle: "Tri sekcie",
    steps: [
      {
        title: "Prehľad",
        text: "Aktívni agenti, nedávna aktivita a stav tvojich pripojení.",
      },
      {
        title: "Výsledky",
        text: "Spotreba a výsledky v čase, s exportom do PDF a Excelu.",
      },
      {
        title: "Predplatné",
        text: "Aktívne plány, obnovenia a spôsob platby, s prístupom na fakturačný portál.",
      },
    ],
    highlightsTitle: "V skratke",
    relatedTitle: "Ďalšie možnosti",
    ctaTitle: "Otvor si panel",
    ctaText:
      "Ešte nemáš účet? Vytvoríš si ho a prvého agenta aktivuješ za pár minút.",
    ctaLabel: "Prejsť na panel",
    ctaHref: "/dashboard",
  },
  "agents-autonomous": {
    metaTitle: "Autonómni agenti: pracujú, aj keď tu nie si",
    metaDescription:
      "AgentCloud koná sám: naplánuješ časy a obsah, agent pracuje na pozadí, v dôležitých chvíľach si vyžiada schválenie a každú akciu si prehráš krok za krokom.",
    badge: "Autonómia",
    titleA: "Agenti, ktorí pracujú",
    titleB: "aj bez teba",
    subtitle:
      "Naplánované spustenia, práca na pozadí, schvaľovanie jednotlivých akcií a záznam krok za krokom: práca beží ďalej, aj keď chat zavrieš.",
    intro:
      "Doteraz agent pracoval, len kým si bol v chate. Teraz rozhoduješ ty, kam až môže zájsť: dáš mu plán a on ho plní v časoch, ktoré si zvolíš, pri každej akcii ukáže úroveň autonómie a zastaví sa s otázkou všade tam, kde o skutočných následkoch rozhoduješ ty. A keď sa niečo pokazí, v zázname si celý priebeh prejdeš znova, krok za krokom.",
    homeLink: "Späť na domov",
    benefitsTitle: "Čo sa zmení",
    benefits: [
      {
        title: "Pracuje podľa tvojho rozvrhu",
        text: "Každú hodinu alebo každý deň: agent plní tvoje pokyny v časovom pásme, ktoré si vyberieš, aj so zmenou na letný čas.",
      },
      {
        title: "Úrovne autonómie L0 – L3",
        text: "L0 pozoruje, L1 navrhuje, L2 koná a upozorní, L3 koná samostatne v rámci rozpočtu: úroveň vyberáš vždy ty, nikdy nie systém.",
      },
      {
        title: "Schválenie tam, kde na tom záleží",
        text: "Akcie so skutočnými následkami, ako sú e-maily, objednávky či faktúry, idú cez teba: návrh schváliš, upravíš alebo zamietneš.",
      },
      {
        title: "Úplný záznam",
        text: "Každé spustenie zostáva v denníku: časovú os prejdeš krok za krokom, s presným počtom tokenov a kreditov.",
      },
    ],
    stepsTitle: "Ako to funguje",
    steps: [
      {
        title: "Vytvor automatizáciu",
        text: "Vyber agenta, napíš pokyny a nastav časy (z predvolieb alebo cez pokročilý cron): ďalších 5 spustení uvidíš hneď.",
      },
      {
        title: "Nastav autonómiu",
        text: "Predvolene agent voľne číta a zápisy schvaľuješ ty. Po 10 schváleniach za sebou bez úprav ti systém navrhne prechod na L2, no rozhodnutie je vždy na tebe.",
      },
      {
        title: "Sleduj naživo, prehraj si neskôr",
        text: "Mission Control ukazuje stav spustení naživo a záznam ťa potom prevedie každým krokom.",
      },
    ],
    highlightsTitle: "V skratke",
    relatedTitle: "Ďalšie možnosti",
    ctaTitle: "Vyskúšaj autonómiu",
    ctaText:
      "Aktivuj agenta, vytvor prvú automatizáciu a hneď ju otestuj ručným spustením.",
    ctaLabel: "Prejsť na agentov",
    ctaHref: "/agents",
  },
};

export default copy;
