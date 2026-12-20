/**
 * Riconosce l'app desktop di AgentCloud (Electron) dall'user agent, lato
 * server: Electron aggiunge il nome e la versione dell'app
 * (`agentcloud-desktop/0.5.0`) oltre a `Electron/<versione>`.
 *
 * Serve a non mostrare la landing dentro il programma: chi l'ha installato ha
 * già scelto AgentCloud e va dritto all'accesso (o alla dashboard).
 */
export function isDesktopAppUserAgent(userAgent: string | null | undefined): boolean {
  if (!userAgent) return false;
  return /\bagentcloud-desktop\/\d/i.test(userAgent) && /\bElectron\/\d/.test(userAgent);
}
