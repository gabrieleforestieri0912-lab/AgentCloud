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
      `    ${brand("1")}  agentcloud login             ${dim("accedi dal browser")}`,
      `    ${brand("2")}  agentcloud                   ${dim("apri la chat con i tuoi agenti")}`,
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

/** Istruzioni di accesso stampate quando serve autenticarsi. */
export function printLoginHint(): void {
  console.log(`  Per continuare accedi: ${bold("agentcloud login")}`);
  console.log(dim("  Si apre il browser: accedi sul sito e il terminale riceve l'accesso da solo.\n"));
}
