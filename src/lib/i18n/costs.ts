export const costsDict = {
  it: { title: "Costi e crediti", balance: "Saldo", credits: "crediti", date: "Data", reason: "Motivo", agent: "Agente", delta: "Delta", none: "Nessun movimento." },
  en: { title: "Costs and credits", balance: "Balance", credits: "credits", date: "Date", reason: "Reason", agent: "Agent", delta: "Delta", none: "No movements." },
} as const;
export type CostsLocale = keyof typeof costsDict;
export function getCostsLocale(): CostsLocale {
  if (typeof navigator === "undefined") return "it";
  const l = navigator.language.toLowerCase(); if (l.startsWith("it")) return "it"; return "en";
}
