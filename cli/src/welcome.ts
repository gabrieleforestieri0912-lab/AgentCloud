import { bold, brand, dim } from "./ui.js";

/**
 * Benvenuto per terminali non interattivi e per `chat` senza login: solo
 * ASCII e colori ANSI (che si spengono da soli in pipe o con NO_COLOR).
 */
export function printWelcome(): void {
  const row = (cmd: string, what: string) => `    ${cmd.padEnd(32)}${dim(what)}`;
  console.log(
    [
      "",
      `  ${bold(brand("AgentCloud"))}  ${dim("i tuoi agenti AI, dal terminale")}`,
      "",
      `  ${bold("Per iniziare")}`,
      row("agentcloud", "apri la chat, anche senza account (5 messaggi al giorno)"),
      row("agentcloud login", "accedi dal browser: assistente gratis, 50 crediti al giorno"),
      "",
      `  ${bold("Altri comandi")}`,
      row("agentcloud agents catalog", "agenti e prezzi"),
      row('agentcloud run <agente> "..."', "una risposta, senza aprire la chat"),
      row("agentcloud usage", "piano e consumi"),
      row("agentcloud update", "aggiorna la CLI"),
      row("agentcloud --help", "tutti i comandi"),
      "",
      `  ${dim("agentcloud.agency")}`,
      "",
    ].join("\n"),
  );
}
