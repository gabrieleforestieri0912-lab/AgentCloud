export const accountDict = {
  it: { exportTitle: "Esporta dati", project: "Progetto", exportJson: "Esporta JSON", exportMd: "Esporta Markdown", deleteTitle: "Elimina account e dati", deleteWarn: "Questa azione è irreversibile. Digita ELIMINA per confermare.", deleteBtn: "Elimina definitivamente", deleteConfirmWord: "ELIMINA", deleteAlert: "Richiesta di cancellazione inviata. I dati saranno eliminati entro 30 giorni." },
  en: { exportTitle: "Export data", project: "Project", exportJson: "Export JSON", exportMd: "Export Markdown", deleteTitle: "Delete account and data", deleteWarn: "This action is irreversible. Type DELETE to confirm.", deleteBtn: "Delete permanently", deleteConfirmWord: "DELETE", deleteAlert: "Deletion request sent. Data will be removed within 30 days." },
} as const;
export type AccountLocale = keyof typeof accountDict;
export function getAccountLocale(): AccountLocale {
  if (typeof navigator === "undefined") return "it";
  const l = navigator.language.toLowerCase(); if (l.startsWith("it")) return "it"; return "en";
}
