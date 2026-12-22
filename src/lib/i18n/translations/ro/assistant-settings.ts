import type { AssistantSettingsCopy } from "../../assistant-settings";

const copy: AssistantSettingsCopy = {
  tab: "Asistent",
  intro: "Cum lucrează asistentul în chat: cu cine începi, cum scrie, în ce limbă și când te întreabă mai întâi.",
  defaultAgentTitle: "Agent implicit",
  defaultAgentHint: "Chaturile noi pornesc cu acest agent deja selectat.",
  defaultAgentNone: "Niciunul: asistent general",
  toneTitle: "Tonul răspunsurilor",
  toneHint: "Se aplică în toate chaturile și la toți agenții. Pentru textele destinate clienților rămâne valabil tonul brandului din Business Brain.",
  tones: {
    auto: { name: "Automat", desc: "Asistentul alege în funcție de cerere.", sample: "Iată rezumatul comenzilor de ieri, cu două lucruri de verificat." },
    professional: { name: "Profesional", desc: "Clar și ordonat, fără emoji.", sample: "Mai jos este rezumatul comenzilor de ieri. Două comenzi trebuie verificate." },
    friendly: { name: "Prietenos", desc: "Cald și direct, ca un coleg.", sample: "Uite cum a mers ieri! Avem doar două comenzi de verificat împreună." },
    concise: { name: "Concis", desc: "Întâi răspunsul, fără introduceri.", sample: "Ieri: 42 de comenzi, 2 de verificat (#1081, #1094)." },
    formal: { name: "Formal", desc: "Politicos și curtenitor.", sample: "Vă transmit rezumatul comenzilor de ieri. Două comenzi necesită verificarea dumneavoastră." },
  },
  languageTitle: "Limba răspunsurilor",
  languageHint: "Independentă de limba interfeței.",
  languageAuto: "Limba în care scriu",
  confirmTitle: "Confirmare înainte de acțiune",
  confirmHint: "În chat, tu ceri acțiunea. Aici alegi când se oprește asistentul ca să te întrebe „Continui?”.",
  confirms: {
    default: { name: "Doar pentru modificări și trimiteri sensibile", desc: "Întreabă înainte să modifice documente existente, să trimită campanii sau să scrie cod." },
    external: { name: "Înainte de orice acțiune în afara AgentCloud", desc: "Inclusiv e-mailuri, comenzi și produse din magazin, calendar, facturi și postări sociale. Crearea fișierelor rămâne imediată." },
    always: { name: "Înainte de orice acțiune", desc: "Se oprește și înainte să creeze fișiere și documente." },
  },
  contextTitle: "Contextul afacerii",
  contextHint: "Brand, ofertă și clienți: asistentul ține cont de ele în fiecare chat.",
  contextEmpty: "Încă necompletat. În două minute, răspunsurile devin specifice afacerii tale.",
  contextEdit: "Deschide Business Brain",
  contextSet: "Setat pentru {brand}",
  saved: "Salvat",
  saveError: "Nu s-a salvat: verifică conexiunea și încearcă din nou.",
  signInHint: "Autentifică-te ca să salvezi aceste preferințe în contul tău.",
};

export default copy;
