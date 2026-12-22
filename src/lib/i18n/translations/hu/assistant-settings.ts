import type { AssistantSettingsCopy } from "../../assistant-settings";

const copy: AssistantSettingsCopy = {
  tab: "Asszisztens",
  intro: "Hogyan működjön az asszisztens a csevegésben: kivel kezdj, hogyan írjon, milyen nyelven, és mikor kérdezzen előbb.",
  defaultAgentTitle: "Alapértelmezett ügynök",
  defaultAgentHint: "Az új csevegések ezzel az előre kiválasztott ügynökkel indulnak.",
  defaultAgentNone: "Nincs: általános asszisztens",
  toneTitle: "A válaszok hangneme",
  toneHint: "Minden csevegésre és ügynökre érvényes. Az ügyfeleknek szánt szövegeknél továbbra is a Business Brainben megadott márkahang az irányadó.",
  tones: {
    auto: { name: "Automatikus", desc: "Az asszisztens a kérés alapján választ.", sample: "Itt a tegnapi rendelések összefoglalója, két ellenőrizendő tétellel." },
    professional: { name: "Szakmai", desc: "Világos és rendezett, emoji nélkül.", sample: "Alább a tegnapi rendelések összefoglalója. Két rendelést át kell nézni." },
    friendly: { name: "Barátságos", desc: "Közvetlen és kedves, mint egy kolléga.", sample: "Így alakult a tegnapi nap! Csak két rendelést kell együtt átnéznünk." },
    concise: { name: "Tömör", desc: "Előbb a válasz, bevezető nélkül.", sample: "Tegnap: 42 rendelés, 2 ellenőrizendő (#1081, #1094)." },
    formal: { name: "Formális", desc: "Udvarias és előzékeny.", sample: "Tájékoztatásul megküldöm a tegnapi rendelések összefoglalóját. Két rendelés az Ön ellenőrzését igényli." },
  },
  languageTitle: "A válaszok nyelve",
  languageHint: "Független a felület nyelvétől.",
  languageAuto: "Amelyik nyelven írok",
  confirmTitle: "Megerősítés cselekvés előtt",
  confirmHint: "A csevegésben te kéred a műveletet. Itt megadhatod, mikor álljon meg az asszisztens, és kérdezze meg: „Mehet?”.",
  confirms: {
    default: { name: "Csak módosításoknál és érzékeny küldéseknél", desc: "Kérdez, mielőtt meglévő dokumentumokat módosít, kampányt küld vagy kódot ír." },
    external: { name: "Minden AgentCloudon kívüli művelet előtt", desc: "E-mailek, áruházi rendelések és termékek, naptár, számlák és közösségi bejegyzések esetén is. A fájlok továbbra is azonnal elkészülnek." },
    always: { name: "Minden művelet előtt", desc: "Fájlok és dokumentumok létrehozása előtt is megáll." },
  },
  contextTitle: "Üzleti kontextus",
  contextHint: "Márka, kínálat és vásárlók: az asszisztens minden csevegésben szem előtt tartja őket.",
  contextEmpty: "Még nincs kitöltve. Két perc, és a válaszok a te vállalkozásodra szabottak lesznek.",
  contextEdit: "Business Brain megnyitása",
  contextSet: "Beállítva ehhez: {brand}",
  saved: "Mentve",
  saveError: "Nem sikerült menteni: ellenőrizd a kapcsolatot, és próbáld újra.",
  signInHint: "Jelentkezz be, hogy a fiókodba mentsük ezeket a beállításokat.",
};

export default copy;
