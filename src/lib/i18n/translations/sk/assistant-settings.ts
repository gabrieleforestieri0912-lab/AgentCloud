import type { AssistantSettingsCopy } from "../../assistant-settings";

const copy: AssistantSettingsCopy = {
  tab: "Asistent",
  intro: "Ako asistent funguje v chate: s kým začínaš, ako píše, v akom jazyku a kedy sa najprv opýta.",
  defaultAgentTitle: "Predvolený agent",
  defaultAgentHint: "V nových chatoch bude tento agent už vybraný.",
  defaultAgentNone: "Žiadny: všeobecný asistent",
  toneTitle: "Tón odpovedí",
  toneHint: "Platí pre všetky chaty a agentov. Texty pre zákazníkov sa ďalej riadia hlasom značky z Business Brain.",
  tones: {
    auto: { name: "Automatický", desc: "Asistent ho zvolí podľa požiadavky.", sample: "Tu je súhrn včerajších objednávok a dve veci na kontrolu." },
    professional: { name: "Profesionálny", desc: "Jasný a prehľadný, bez emoji.", sample: "Nižšie je súhrn včerajších objednávok. Dve objednávky treba skontrolovať." },
    friendly: { name: "Priateľský", desc: "Srdečný a priamy, ako kolega.", sample: "Pozri, ako to včera išlo! Spolu prejdeme už len dve objednávky." },
    concise: { name: "Stručný", desc: "Najprv odpoveď, žiadny úvod.", sample: "Včera: 42 objednávok, 2 na kontrolu (#1081, #1094)." },
    formal: { name: "Formálny", desc: "Zdvorilý a úctivý.", sample: "Dovoľujeme si Vám zaslať súhrn včerajších objednávok. Dve z nich si vyžadujú Vašu kontrolu." },
  },
  languageTitle: "Jazyk odpovedí",
  languageHint: "Nezávisí od jazyka rozhrania.",
  languageAuto: "Jazyk, v ktorom píšem",
  confirmTitle: "Potvrdenie pred akciou",
  confirmHint: "V chate žiadaš o akciu ty. Tu určíš, kedy sa asistent zastaví a opýta sa „Mám pokračovať?“.",
  confirms: {
    default: { name: "Len pri úpravách a citlivom odosielaní", desc: "Opýta sa pred zmenou existujúcich dokumentov, odoslaním kampaní alebo písaním kódu." },
    external: { name: "Pred každou akciou mimo AgentCloud", desc: "Aj pri e-mailoch, objednávkach a produktoch v obchode, kalendári, faktúrach a príspevkoch na sociálnych sieťach. Súbory sa vytvárajú hneď." },
    always: { name: "Pred každou akciou", desc: "Zastaví sa aj pred vytvorením súborov a dokumentov." },
  },
  contextTitle: "Firemný kontext",
  contextHint: "Značka, ponuka a zákazníci: asistent na ne myslí v každom chate.",
  contextEmpty: "Zatiaľ nevyplnené. Stačia dve minúty a odpovede budú šité na mieru tvojej firme.",
  contextEdit: "Otvoriť Business Brain",
  contextSet: "Nastavené pre {brand}",
  saved: "Uložené",
  saveError: "Neuložené: skontroluj pripojenie a skús to znova.",
  signInHint: "Ak chceš tieto predvoľby uložiť do svojho účtu, prihlás sa.",
};

export default copy;
