export const opsDict = {
  it: { title: "Sala operativa", add: "Aggiungi", placeholder: "Nuovo task", todo: "Da fare", inProgress: "In corso", review: "Revisione", done: "Fatto" },
  en: { title: "Operations room", add: "Add", placeholder: "New task", todo: "To do", inProgress: "In progress", review: "Review", done: "Done" },
} as const;
export type OpsLocale = keyof typeof opsDict;
export function getOpsLocale(): OpsLocale {
  if (typeof navigator === "undefined") return "it";
  const l = navigator.language.toLowerCase(); if (l.startsWith("it")) return "it"; return "en";
}
