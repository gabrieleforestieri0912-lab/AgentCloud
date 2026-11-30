export const killDict = {
  it: { arm: "Ferma tutto", resume: "Riprendi", title: "Ferma tutti gli agenti" },
  en: { arm: "Stop all", resume: "Resume", title: "Stop all agents" },
} as const;
export type KillLocale = keyof typeof killDict;
export function getKillLocale(): KillLocale {
  if (typeof navigator === "undefined") return "it";
  const l = navigator.language.toLowerCase(); if (l.startsWith("it")) return "it"; return "en";
}
