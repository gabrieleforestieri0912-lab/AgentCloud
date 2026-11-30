export const journeyDict = {
  it: { steps: ["Idea", "Costruzione", "Lancio", "Primo cliente"] },
  en: { steps: ["Idea", "Build", "Launch", "First customer"] },
} as const;
export type JourneyLocale = keyof typeof journeyDict;
export function getJourneyLocale(): JourneyLocale {
  if (typeof navigator === "undefined") return "it";
  const l = navigator.language.toLowerCase(); if (l.startsWith("it")) return "it"; return "en";
}
