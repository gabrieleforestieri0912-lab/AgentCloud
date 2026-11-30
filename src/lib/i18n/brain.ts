export const brainDict = {
  it: {
    title: "Business Brain",
    project: "Progetto",
    brand: "Brand",
    tone: "Tono di voce",
    offer: "Offerta",
    target: "Target",
    decisions: "Decisioni (una per riga)",
    save: "Salva",
    saved: "Salvato",
  },
  en: {
    title: "Business Brain",
    project: "Project",
    brand: "Brand",
    tone: "Tone of voice",
    offer: "Offer",
    target: "Target audience",
    decisions: "Decisions (one per line)",
    save: "Save",
    saved: "Saved",
  },
} as const;

export type BrainLocale = keyof typeof brainDict;

export function getBrainLocale(): BrainLocale {
  if (typeof navigator === "undefined") return "it";
  const l = navigator.language.toLowerCase(); if (l.startsWith("it")) return "it"; return "en";
}
