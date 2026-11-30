export const planDict = {
  it: { title: "Piano proposto", subtitle: "Seleziona gli agenti per il tuo team.", selected: "Selezionati" },
  en: { title: "Proposed plan", subtitle: "Select the agents for your team.", selected: "Selected" },
} as const;
export type PlanLocale = keyof typeof planDict;
export function getPlanLocale(): PlanLocale {
  if (typeof navigator === "undefined") return "it";
  const l = navigator.language.toLowerCase(); if (l.startsWith("it")) return "it"; return "en";
}
