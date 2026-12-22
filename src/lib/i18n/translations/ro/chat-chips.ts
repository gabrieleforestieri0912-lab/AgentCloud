import type { ChatChip } from "../../chat-chips";

const copy: ChatChip[] = [
  {
    label: "Creează-mi site-ul",
    prompt:
      "Creează-mi o pagină de prezentare pentru afacerea mea: [ce faci, cui te adresezi, oraș sau online]. Vreau o secțiune de servicii, prețuri orientative și un formular de contact.",
  },
  {
    label: "Analizează-mi site-ul",
    prompt:
      "Analizează-mi site-ul [adresa site-ului]: spune-mi ce nu e clar pentru cineva care îl vizitează prima dată, ce lipsește ca oamenii să mă contacteze și care sunt cele mai utile 5 modificări de făcut acum.",
  },
  {
    label: "Idei pentru afacerea mea",
    prompt:
      "Am [tipul afacerii] și lucrez mai ales online. Dă-mi 5 idei concrete ca să găsesc clienți noi luna aceasta, cu primul pas pentru fiecare.",
  },
  {
    label: "Răspunde clienților",
    prompt:
      "Ajută-mă să le răspund mai repede clienților: scrie răspunsuri la cele 5 întrebări pe care le primesc cel mai des despre [afacerea ta], pe un ton prietenos și direct.",
  },
  {
    label: "Plan de marketing pe 30 de zile",
    prompt:
      "Creează un plan de marketing pe 30 de zile pentru [afacerea ta], cu canale, obiective săptămânale și un buget orientativ.",
  },
];

export default copy;
