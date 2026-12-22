import type { SolutionCopy, SolutionSlug } from "../../solutions";

const copy: Record<SolutionSlug, SolutionCopy> = {
  ecommerce: {
    navTitle: "Shopify a e-commerce",
    navText: "Hľadaj produkty, vytváraj odkazy na košík a sleduj stav objednávok.",
    metaTitle: "Shopify a e-commerce: AI agenti pre tvoj obchod | AgentCloud",
    metaDescription:
      "Vyhľadávanie produktov, odkazy na košík, stav objednávok, opustené košíky a sklad bez ručnej práce. Agenti prepojení so Shopify, pripravení za pár minút.",
    badge: "Riešenie · E-commerce",
    title: "Tvoj online obchod",
    titleAccent: "sa nikdy nezastaví",
    subtitle:
      "AI agenti prepojení so Shopify hľadajú produkty, vytvárajú odkazy na košík, sledujú objednávky a zachraňujú opustené košíky, kým ty sa venuješ predaju.",
    challengeTitle: "Bežný deň majiteľa obchodu",
    challengeText:
      "Väčšinu času nezoberie rast obchodu, ale odpovedanie na tie isté otázky a ručná kontrola tých istých čísel:",
    challengePoints: [
      "„Máte to vo veľkosti 42?“ a rovnaké otázky od rána do noci",
      "Ručné overovanie stavu objednávok, zásielok a vrátení",
      "Opustené košíky, ktoré zmiznú bez toho, aby sa zákazníkovi niekto ozval",
    ],
    stepsTitle: "Ako to funguje krok za krokom",
    steps: [
      {
        title: "Pripoj Shopify",
        text: "Prístup k obchodu povolíš na pár kliknutí cez oficiálne prihlásenie Shopify: žiadny kód, žiadne kopírovanie kľúčov.",
      },
      {
        title: "Vyber si agentov",
        text: "shopify-agent na predaj a objednávky, inventory-logistics na sklad a dopravu, cart-recovery-agent na záchranu opustených košíkov.",
      },
      {
        title: "Píš im ako kolegovi",
        text: "„Nájdi modrý model, povedz mi, koľko ich je na sklade, a vytvor odkaz na košík s veľkosťou 42“: žiadne špeciálne príkazy, len bežná reč.",
      },
      {
        title: "Agenti konajú a podajú správu",
        text: "Každá akcia sa zapíše do histórie aj so spotrebovanými tokenmi: vždy vieš, čo sa stalo, kedy a koľko to stálo.",
      },
    ],
    featuresTitle: "Všetko, čo urobí pre tvoj obchod",
    features: [
      {
        title: "Vyhľadávanie produktov",
        text: "Nájde tovar podľa názvu, veľkosti, farby či dostupnosti a odpovie skutočnými údajmi z katalógu.",
      },
      {
        title: "Odkazy na košík",
        text: "Vytvorí priame odkazy na košík so správnymi variantmi, ktoré stačí vložiť do chatu, e-mailu alebo na sociálne siete.",
      },
      {
        title: "Stav objednávok",
        text: "V reálnom čase overí, či bola objednávka odoslaná, doručená alebo refundovaná. Administráciu ani neotvoríš.",
      },
      {
        title: "Opustené košíky",
        text: "Všimne si nedokončené košíky a pripraví vhodnú správu na mieru podľa produktu.",
      },
      {
        title: "Sklad a doobjednávanie",
        text: "Upozorní na nízke zásoby, porovná predaj so stavom skladu a ozve sa skôr, než sa tovar minie.",
      },
      {
        title: "Recenzie a spätná väzba",
        text: "Zozbiera recenzie zákazníkov a zhrnie problémy, ktoré sa oplatí vyriešiť.",
      },
    ],
    integrationsTitle: "Prepojí sa s tvojimi nástrojmi",
    integrationsText:
      "Srdcom je Shopify, no údaje prúdia všade tam, kde už pracuješ: do tabuliek, e-mailu, tímových kanálov aj platieb.",
    integrations: [
      "Shopify",
      "Google Sheets",
      "Gmail",
      "Slack",
      "Stripe",
      "HubSpot",
    ],
    agentsTitle: "Agenti pre toto riešenie",
    agentsText:
      "Poskladaj si ich podľa seba: začni s jedným a ďalších pridaj, keď ich budeš potrebovať.",
    faqTitle: "Časté otázky",
    faq: [
      {
        q: "Musím vedieť programovať?",
        a: "Nie. Shopify sa pripája cez oficiálne prihlásenie OAuth: klikneš, povolíš prístup a hotovo. Všetko ostatné napíšeš vlastnými slovami.",
      },
      {
        q: "Musím meniť obchod alebo tému?",
        a: "Nie, obchod zostane presne taký, aký je. Agenti čítajú a upravujú tie isté údaje ako administrácia, bez inštalácie tém či doplnkov na webe.",
      },
      {
        q: "Môžu agenti odstrániť objednávky alebo produkty?",
        a: "Citlivé operácie vyžadujú potvrdenie a zapisujú sa do histórie. Ty rozhoduješ, ktoré akcie prebehnú voľne a ktoré treba schváliť.",
      },
      {
        q: "Môžem to vyskúšať nezáväzne?",
        a: "Áno: zaregistruj sa, pripoj obchod a začni agentov používať. Ak ti to nesadne, jednoducho skonči. Okrem aktívneho predplatného ťa nič neviaže.",
      },
    ],
    ctaTitle: "Nech obchod pracuje za teba",
    ctaText:
      "Pripoj Shopify a prvú úlohu zadaj do dvoch minút. O zvyšok sa postarajú objednávky.",
    ctaPrimary: "Začať zadarmo",
    ctaSecondary: "Kontaktuj nás",
  },
  "lead-capture": {
    navTitle: "Získavanie leadov",
    navText: "Automaticky zbieraj kontakty z formulárov a webu.",
    metaTitle: "Získavanie leadov: kontakty priamo z formulárov | AgentCloud",
    metaDescription:
      "Z formulárov, chatu a sociálnych sietí vznikajú kvalifikované a usporiadané kontakty: automatický zber, doplnenie údajov a upozornenia pre obchodníkov.",
    badge: "Riešenie · Marketing",
    title: "Každý kontakt si nájde",
    titleAccent: "svoju cestu",
    subtitle:
      "Formuláre na webe, chat, e-maily aj správy zo sociálnych sietí sa automaticky zozbierajú, doplnia a dostanú k správnemu obchodníkovi. Koniec ručného kopírovania do tabuliek.",
    challengeTitle: "Kde sa leady strácajú",
    challengeText:
      "Lead príde a zmizne: v nesprávnej e-mailovej schránke, v zdieľanej tabuľke, ktorú nikto neaktualizuje, alebo v správe na Instagrame, ktorú si niekto prečítal a zabudol na ňu.",
    challengePoints: [
      "Formuláre končia v rôznych schránkach a odpoveď príde neskoro",
      "Kontakty sa ručne prepisujú do tabuliek, o ktoré sa nikto poriadne nestará",
      "Nikto nevie, z ktorých kanálov prichádzajú leady, čo sa stanú zákazníkmi",
    ],
    stepsTitle: "Ako to funguje krok za krokom",
    steps: [
      {
        title: "Pripoj svoje zdroje",
        text: "Formuláre na webe, chat, WhatsApp, e-mail aj Google Forms: každý kanál, cez ktorý prichádzajú kontakty, máš odteraz pod dohľadom.",
      },
      {
        title: "Urči, čo je pre teba lead",
        text: "Povedz, ktoré kontakty sú dôležité (a ktoré nie) a podľa akých pravidiel: orientačný rozpočet, záujem o produkt, lokalita.",
      },
      {
        title: "Agenti zbierajú a dopĺňajú",
        text: "Každý kontakt zjednotia, skontrolujú, či nie je duplicitný, a doplnia o verejne dostupné informácie.",
      },
      {
        title: "Tím dostane upozornenie",
        text: "Správny obchodník dostane upozornenie s celým kontextom: odkiaľ kontakt prišiel, na čo sa pýtal a čo mu odpovedať ako prvé.",
      },
    ],
    featuresTitle: "Všetko, čo urobí za teba",
    features: [
      {
        title: "Všetko na jednom mieste",
        text: "Všetky kanály ústia do jedného prehľadu: žiadny lead sa už nestratí len preto, že zostal v cudzej schránke.",
      },
      {
        title: "Automatické odstránenie duplicít",
        text: "Keď ten istý človek vyplní dva formuláre, vznikne jedna karta s celou históriou kontaktu.",
      },
      {
        title: "Doplnenie údajov",
        text: "Meno, pozícia, firma a verejne dostupné informácie sú na karte, takže obchodník nikdy nezačína od nuly.",
      },
      {
        title: "Upozornenia pre tím",
        text: "Správa v Slacku alebo e-mail hneď, ako príde horúci kontakt, so všetkým, čo treba na okamžitú odpoveď.",
      },
      {
        title: "Segmentácia",
        text: "Kontakty sa delia podľa záujmu a fázy, takže marketing osloví každú skupinu správnou správou.",
      },
      {
        title: "Prehľad zdrojov",
        text: "Zisti, ktoré kanály naozaj prinášajú užitočné kontakty a kde už investovať nemá zmysel.",
      },
    ],
    integrationsTitle: "Prepojí sa s tvojimi nástrojmi",
    integrationsText:
      "Kontakty prichádzajú z formulárov a putujú do CRM, tabuliek a kanálov, ktoré tvoj tím používa každý deň.",
    integrations: [
      "Google Forms",
      "Google Sheets",
      "HubSpot",
      "Gmail",
      "Slack",
      "WhatsApp",
    ],
    agentsTitle: "Agenti pre toto riešenie",
    agentsText:
      "lead-capture zbiera, crm-agent triedi a upozorňuje: spolu pokryjú celú cestu.",
    faqTitle: "Časté otázky",
    faq: [
      {
        q: "Musím meniť svoje formuláre?",
        a: "Nie. Existujúce formuláre fungujú ďalej presne ako doteraz: agenti si údaje prečítajú tam, kam prichádzajú dnes, a potom ich usporiadajú.",
      },
      {
        q: "Funguje to s mojím webom?",
        a: "Áno, ak kontakty prichádzajú cez kanál, ktorý sa dá pripojiť: e-mailový formulár, formulár tretej strany, chat, WhatsApp alebo sociálne siete. Nie je ti to jasné? Prejdeme to spolu na hovore.",
      },
      {
        q: "Je spracovanie údajov v súlade s GDPR?",
        a: "Údaje zostávajú tvoje, uložené v tvojom účte a s jasne uvedenými účelmi. Spracúvajú sa podľa predvolieb, ktoré si pre svoju firmu nastavíš.",
      },
      {
        q: "Ako dlho trvá nastavenie?",
        a: "Prvý zdroj pripojíš za pár minút. Pravidlá potom dolaďuješ podľa toho, aké kontakty naozaj prichádzajú.",
      },
    ],
    ctaTitle: "Prestaň kontakty naháňať",
    ctaText:
      "Pripoj prvý zdroj a sleduj, ako leady prichádzajú usporiadané, s kontextom pripraveným pre toho, kto odpovedá.",
    ctaPrimary: "Začať zadarmo",
    ctaSecondary: "Kontaktuj nás",
  },
  "product-support": {
    navTitle: "Podpora k produktom a objednávkam",
    navText: "Odpovedaj na otázky o produktoch a objednávkach 24/7.",
    metaTitle: "Podpora k produktom a objednávkam 24/7 | AgentCloud",
    metaDescription:
      "Automatické odpovede na otázky o produktoch, doprave, vráteniach a objednávkach: vždy so skutočnými údajmi z tvojho obchodu a s človekom, keď na tom záleží.",
    badge: "Riešenie · Podpora",
    title: "Zákaznícka podpora",
    titleAccent: "vo dne v noci",
    subtitle:
      "Agenti odpovedajú na opakované otázky o produktoch, doprave a objednávkach podľa skutočných údajov z tvojho obchodu. A keď si to situácia žiada, odovzdajú konverzáciu človeku.",
    challengeTitle: "Koľko stoja opakované otázky",
    challengeText:
      "Tá istá otázka príde desaťkrát denne, v ktorúkoľvek hodinu, a správna odpoveď je stále rovnaká. Jej ručné písanie však berie čas všetkému ostatnému.",
    challengePoints: [
      "„Kde je moja objednávka?“ aj niekoľko desiatok ráz za týždeň",
      "Otázky o veľkostiach, kompatibilite a materiáloch, na ktoré hneď na prvýkrát príde zlá odpoveď",
      "Správy mimo pracovného času, ktoré čakajú do rána",
    ],
    stepsTitle: "Ako to funguje krok za krokom",
    steps: [
      {
        title: "Pripoj kanály",
        text: "Chat na webe, e-mail a WhatsApp sa spoja do jedného radu: zákazník píše tam, kde je zvyknutý.",
      },
      {
        title: "Daj agentom podklady",
        text: "Katalóg, stránky pomoci, pravidlá dopravy a vrátenia: odpovede vychádzajú z nich, nie zo všeobecných odhadov.",
      },
      {
        title: "Odpovede so skutočnými údajmi",
        text: "„Objednávka 1042 bola odoslaná včera a príde vo štvrtok“: agenti sa pozrú do Shopify, namiesto toho, aby hádali.",
      },
      {
        title: "Človek zasiahne, keď treba",
        text: "Reklamácie, výnimky a citlivé požiadavky sa k človeku dostanú aj s kontextom: nič sa nestratí.",
      },
    ],
    featuresTitle: "Všetko, čo urobí za teba",
    features: [
      {
        title: "Odpovede o produktoch",
        text: "Dostupnosť, veľkosti, materiály a kompatibilita podľa vždy aktuálnych údajov z katalógu.",
      },
      {
        title: "Sledovanie objednávok",
        text: "Stav, dopravu aj doručenie overí priamo v obchode, bez ručného kopírovania.",
      },
      {
        title: "Vrátenia a refundácie",
        text: "Vysvetlí postup krok za krokom podľa tvojich pravidiel a v prípade potreby pripraví podklady.",
      },
      {
        title: "Vždy k dispozícii",
        text: "Noci, víkendy aj špičky: keď má tím voľno, rad nerastie.",
      },
      {
        title: "Odovzdanie človeku",
        text: "Keď na tom záleží, konverzáciu prevezme človek aj s celou históriou.",
      },
      {
        title: "Prehľad tém",
        text: "Zisti, na čo sa zákazníci pýtajú najčastejšie: lepší podklad pre stránky produktov a časté otázky nenájdeš.",
      },
    ],
    integrationsTitle: "Prepojí sa s tvojimi nástrojmi",
    integrationsText:
      "Odpovede vychádzajú z údajov tvojho obchodu a prichádzajú tam, kde ti zákazníci už píšu. Tím má pritom prehľad v interných kanáloch.",
    integrations: ["Shopify", "Gmail", "WhatsApp", "Slack", "Google Sheets", "Notion"],
    agentsTitle: "Agenti pre toto riešenie",
    agentsText:
      "support-agent na otázky, order-shipping-manager na objednávky: spolu vybavia väčšinu radu.",
    faqTitle: "Časté otázky",
    faq: [
      {
        q: "Nevymýšľa si?",
        a: "Nie: odpovede o objednávkach a dostupnosti získava priamo z tvojho obchodu. Ak informáciu nenájde, povie to a neimprovizuje.",
      },
      {
        q: "Zvládne reklamácie a chúlostivé situácie?",
        a: "Rieši ich po hranicu, ktorú určíš, a potom ich odovzdá človeku s celou históriou: zákazník nemusí nič opakovať.",
      },
      {
        q: "V koľkých jazykoch odpovedá?",
        a: "V jazyku zákazníka: agent ho rozpozná a odpovie v ňom. Hodí sa to, ak predávaš aj do zahraničia.",
      },
      {
        q: "Koľko stojí odpovedať na všetky tieto otázky?",
        a: "Závisí to od plánu: každé spustenie čerpá z objemu tokenov v tvojom predplatnom a bezpečnostný strop ťa chráni pred nečakanými nákladmi.",
      },
    ],
    ctaTitle: "Rad sa vybaví sám",
    ctaText:
      "Zapni automatickú podporu a nechaj tímu len konverzácie, v ktorých je naozaj potrebný človek.",
    ctaPrimary: "Začať zadarmo",
    ctaSecondary: "Kontaktuj nás",
  },
  "lead-qualification": {
    navTitle: "Kvalifikácia leadov",
    navText: "Doplň kontakty a upozorni obchodníkov so správnym kontextom.",
    metaTitle: "Kvalifikácia leadov: kontakty pripravené na predaj | AgentCloud",
    metaDescription:
      "Kontakty prichádzajú zoradené podľa priority, s kontextom a ďalším krokom: obchodníci sa venujú len leadom, ktoré sú pripravené hovoriť.",
    badge: "Riešenie · Predaj",
    title: "Viac pripravených leadov,",
    titleAccent: "menej strateného času",
    subtitle:
      "Agenti zoradia kontakty podľa šance na úspech, doplnia do karty kontext a v správnej chvíli upozornia obchodníka, aby žiadny lead nezostal visieť.",
    challengeTitle: "Kde predaj viazne",
    challengeText:
      "Kontaktov býva málokedy nedostatok. Problém je, že nevieš, komu sa venovať skôr a prečo, a tak sa ku každému pristupuje rovnako alebo odpoveď príde neskoro.",
    challengePoints: [
      "Rovnaký prístup ku každému leadu bez ohľadu na jeho kvalitu",
      "Prázdne karty kontaktov: obchodník netuší, odkiaľ človek prišiel",
      "Horúci kontakt, ktorý si niekto všimne až po niekoľkých dňoch",
    ],
    stepsTitle: "Ako to funguje krok za krokom",
    steps: [
      {
        title: "Príde kontakt",
        text: "Z formulára, chatu, e-mailu alebo na odporúčanie: do prehľadu sa dostane s celým kontextom zdroja, z ktorého prišiel.",
      },
      {
        title: "Doplnenie a kontrola",
        text: "Agent doplní kartu o verejne dostupné informácie, odstráni duplicity a prepojí kontakt s otvorenými konverzáciami.",
      },
      {
        title: "Skóre a priorita",
        text: "Každý lead dostane prioritu podľa tvojich pravidiel: čo treba riešiť dnes a čo počká.",
      },
      {
        title: "Upozornenie s kontextom",
        text: "Obchodník dostane kontakt so zhrnutím, históriou a navrhnutým ďalším krokom: do rozhovoru ide pripravený.",
      },
    ],
    featuresTitle: "Všetko, čo urobí za teba",
    features: [
      {
        title: "Doplnenie karty",
        text: "Pozícia, firma a kontext sú na karte skôr, než sa obchodník ozve.",
      },
      {
        title: "Skórovanie leadov",
        text: "Prioritu určujú jasné pravidlá, ktoré upravíš vždy, keď sa zmení profil tvojho ideálneho zákazníka.",
      },
      {
        title: "Zhrnutia konverzácií",
        text: "Na čo sa pýtali, čo odznelo a čo ešte chýba: jeden odsek, ktorý prečítaš za desať sekúnd.",
      },
      {
        title: "Ďalší krok",
        text: "Každý kontakt má navrhnutý ďalší krok, takže žiadny lead neuviazne bez dôvodu.",
      },
      {
        title: "Upozornenia v pravý čas",
        text: "Slack alebo e-mail správnemu obchodníkovi aj s kontextom: koniec viet ako „ten kontakt ti pošlem neskôr“.",
      },
      {
        title: "História a dohľadateľnosť",
        text: "Každý krok sa zaznamená: vieš, prečo leadu priorita stúpla alebo klesla.",
      },
    ],
    integrationsTitle: "Prepojí sa s tvojimi nástrojmi",
    integrationsText:
      "Kontakty prichádzajú z tvojich akvizičných kanálov a priority putujú do CRM a kanálov obchodného tímu.",
    integrations: ["HubSpot", "Google Sheets", "Gmail", "Slack", "Notion", "WhatsApp"],
    agentsTitle: "Agenti pre toto riešenie",
    agentsText:
      "crm-agent na karty a upozornenia, lead-capture na zber: dvojica, ktorá kontakty dotiahne do cieľa.",
    faqTitle: "Časté otázky",
    faq: [
      {
        q: "Ako sa určuje, ktoré leady sú lepšie?",
        a: "Podľa pravidiel, ktoré nastavíš (odvetvie, veľkosť, prejavený záujem, zdroj) a môžeš kedykoľvek zmeniť: žiadna čierna skrinka.",
      },
      {
        q: "Prepojí sa s CRM, ktoré už používam?",
        a: "Áno, integrácia s HubSpotom je pripravená a údaje máš k dispozícii aj v tabuľkách a databázach. Používaš niečo iné? Možnosti prepojenia preveríme spolu.",
      },
      {
        q: "Môže obchodník nejaký kontakt prehliadnuť?",
        a: "Nie: každý kontakt zostáva v prehľade so svojou prioritou. Upozornenia len posúvajú dopredu tie najhorúcejšie.",
      },
      {
        q: "Potrebuje agent čas na zaučenie?",
        a: "Nie, no v prvých dňoch sa oplatí prejsť si priority spoločne: stačí pár úprav a pravidlá budú naozaj sedieť na tvoj trh.",
      },
    ],
    ctaTitle: "Posielaj obchodníkom len pripravené leady",
    ctaText:
      "Zapni kvalifikáciu a nechaj agentov, nech ti každé ráno povedia, kde začať.",
    ctaPrimary: "Začať zadarmo",
    ctaSecondary: "Kontaktuj nás",
  },
};

export default copy;
