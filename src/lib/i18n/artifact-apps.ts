/**
 * Testi del pulsante "Installa come App" sotto gli artefatti della chat.
 * shortcut: solo it/en, le altre lingue ricadono sull'inglese; tradurre insieme a Visitatori e Crea.
 */
const it = {
  install: "Installa come App",
  installing: "Installazione…",
  installed: "App installata",
  opening: "Sto aprendo AgentCloud per desktop.",
  noDesktop: "Non succede nulla? Scarica l'app desktop",
  updateDesktop: "Aggiorna l'app desktop per installare gli artefatti",
  errors: {
    unauthorized: "Accedi per installare l'artefatto.",
    limit: "Hai raggiunto il numero massimo di app. Disinstallane una dal menu di AgentCloud nella barra di sistema.",
    too_large: "L'artefatto è troppo grande per diventare un'app.",
    generic: "Installazione non riuscita. Riprova tra poco.",
  } as Record<string, string>,
};

export type ArtifactAppsCopy = typeof it;

const en: ArtifactAppsCopy = {
  install: "Install as App",
  installing: "Installing…",
  installed: "App installed",
  opening: "Opening AgentCloud for desktop.",
  noDesktop: "Nothing happening? Download the desktop app",
  updateDesktop: "Update the desktop app to install artifacts",
  errors: {
    unauthorized: "Sign in to install the artifact.",
    limit: "You have reached the maximum number of apps. Uninstall one from the AgentCloud menu in the system tray.",
    too_large: "The artifact is too large to become an app.",
    generic: "Installation failed. Try again in a moment.",
  },
};

export function artifactAppsCopy(locale: string): ArtifactAppsCopy {
  return locale === "it" ? it : en;
}
