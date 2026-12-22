import type { ChatChip } from "../../chat-chips";

const copy: ChatChip[] = [
  {
    label: "Készítsd el a weboldalamat",
    prompt:
      "Készíts egy landing page-et a vállalkozásomnak: [mivel foglalkozol, kinek szól, város vagy online]. Legyen rajta szolgáltatások szakasz, tájékoztató árak és kapcsolatfelvételi űrlap.",
  },
  {
    label: "Nézd át a weboldalamat",
    prompt:
      "Nézd át a weboldalamat [a weboldal címe]: mondd el, mi nem világos annak, aki először jár ott, mi hiányzik ahhoz, hogy felvegyék velem a kapcsolatot, és melyik 5 módosítás a leghasznosabb most.",
  },
  {
    label: "Ötletek a vállalkozásomhoz",
    prompt:
      "A vállalkozásom: [a vállalkozás típusa], és főleg online dolgozom. Adj 5 konkrét ötletet, hogyan szerezhetek új ügyfeleket ebben a hónapban, mindegyikhez az első lépéssel.",
  },
  {
    label: "Válaszolj az ügyfeleknek",
    prompt:
      "Segíts gyorsabban válaszolni az ügyfeleknek: írj választ arra az 5 kérdésre, amelyet a leggyakrabban kapok erről: [a vállalkozásod], barátságos, közvetlen hangnemben.",
  },
  {
    label: "30 napos marketingterv",
    prompt:
      "Készíts 30 napos marketingtervet ehhez: [a vállalkozásod], csatornákkal, heti célokkal és tájékoztató költségkerettel.",
  },
];

export default copy;
