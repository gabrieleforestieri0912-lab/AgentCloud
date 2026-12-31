#!/usr/bin/env node
import { Command, Help } from "commander";
import { execSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import { CONFIG_URL_ERROR, clearCredentials, isApiUrl, loadConfig, loadCredentials, saveConfig } from "./config.js";
import { loadChatSession, resumeHint, saveChatSession, type ChatSession } from "./sessions.js";
import { localVersion, maybeNotifyUpdate, runUpdate } from "./update.js";
import { browserLoginWithFallback, deviceLoginFlow } from "./auth/flows.js";
import { printWelcome } from "./welcome.js";
import { select } from "./tui/select.js";
import { bold, brand, cyan, dim, green, hr, red, yellow } from "./ui.js";
import { adminRequest, ApiError, loginUser, loginWithToken, streamAgent, userRequest, userWhoAmI, validateAccessToken } from "./api.js";
import { CATALOG } from "./catalog.js";

/**
 * Gate di Node>=20: engines in package.json aiuta npm, ma non protegge da
 * installazioni manuali (install.sh) o binari nostrani: qui fermiamo tutto
 * con un messaggio chiaro PRIMA di eseguire qualsiasi altra cosa.
 */
if (Number(process.versions.node.split(".")[0]) < 20) {
  console.error(`AgentCloud CLI richiede Node.js >= 20 (trovato ${process.versions.node}).`);
  console.error("Aggiorna Node: https://nodejs.org/ (o `nvm install 20`).");
  process.exit(1);
}

const SITE = "https://www.agentcloud.agency";
const program = new Command();
program
  .name("agentcloud")
  .description("I tuoi agenti AI AgentCloud, dal terminale. Senza comandi apre la chat.")
  .version(localVersion(), "-V, --version", "Mostra la versione")
  .helpOption("-h, --help", "Mostra l'aiuto")
  .helpCommand("help [comando]", "Mostra l'aiuto di un comando")
  .configureHelp({
    // Aiuto in italiano con titoli in evidenza; la struttura resta quella di commander.
    formatHelp: (cmd, helper) =>
      Help.prototype.formatHelp
        .call(helper, cmd, helper)
        .replace(/^Usage:/m, bold(brand("Uso:")))
        .replace(/^Options:/m, bold(brand("Opzioni:")))
        .replace(/^Commands:/m, bold(brand("Comandi:")))
        .replace(/^Arguments:/m, bold(brand("Argomenti:")))
        .replace(/display help for command/g, "Mostra l'aiuto"),
  })
  .configureOutput({
    // Gli errori di scrittura del comando arrivano da commander in inglese.
    outputError: (text, write) =>
      write(
        text
          .replace(/^error: /, "Errore: ")
          .replace("unknown command", "comando sconosciuto")
          .replace("unknown option", "opzione sconosciuta")
          .replace("missing required argument", "manca l'argomento")
          .replace("too many arguments", "troppi argomenti")
          .replace(/required option (.+) not specified/, "manca l'opzione $1")
          .replace(/option (.+) argument missing/, "manca il valore di $1")
          .replace("Did you mean", "Volevi dire"),
      ),
  });
// Dopo configureHelp: i sottocomandi ereditano l'aiuto in italiano solo se creati dopo.
const agents = program.command("agents").description("I tuoi agenti e il catalogo");
const admin = program.command("admin").description("Operazioni amministrative (richiede AGENTCLOUD_ADMIN_TOKEN)");

function printError(error: unknown): never {
  if (error instanceof ApiError) {
    console.error(`Errore ${error.status}: ${error.message}`);
    if (error.status === 401 && !error.message.includes("agentcloud login")) console.error("Suggerimento: esegui `agentcloud login`.");
    if (error.status === 402 && !loadCredentials()) console.error("Con un account hai 7 giorni di prova gratuita: `agentcloud login`.");
    else if (error.status === 402 || error.status === 429) console.error(`Gestisci il piano: ${SITE}/dashboard/subscriptions`);
  } else console.error(`Errore: ${error instanceof Error ? error.message : String(error)}`);
  process.exit(1);
}

async function askSecret(prompt: string): Promise<string> {
  output.write(prompt);
  const stdin = input as NodeJS.ReadStream & { isTTY?: boolean; setRawMode?: (mode: boolean) => void };
  if (!stdin.isTTY || !stdin.setRawMode) {
    output.write("\nNota: il terminale non supporta l'input nascosto.\n");
    const rl = readline.createInterface({ input, output });
    const value = await rl.question("");
    rl.close();
    return value;
  }
  return await new Promise((resolve) => {
    let value = "";
    const finish = () => {
      stdin.setRawMode?.(false);
      stdin.pause();
      stdin.off("data", onData);
      output.write("\n");
    };
    // Carattere per carattere: un incolla arriva come blocco unico ("segreto\r").
    const onData = (chunk: Buffer) => {
      for (const char of chunk.toString("utf8")) {
        if (char === "\n" || char === "\r" || char === "\u0004") {
          finish();
          resolve(value);
          return;
        }
        if (char === "\u0003") {
          finish();
          process.exit(130); // Ctrl+C: annulla il login invece di inviare una password vuota
        }
        if (char === "\u007f" || char === "\b") value = value.slice(0, -1);
        else if (char >= " ") value += char;
      }
    };
    stdin.setRawMode?.(true);
    stdin.resume();
    stdin.on("data", onData);
  });
}

async function askCredentials() {
  const rl = readline.createInterface({ input, output });
  // A input finito `question` non risponde più: senza questo il comando usciva
  // in silenzio, come se il login fosse riuscito.
  const ended = new Promise<string>((resolve) => rl.once("close", () => resolve("")));
  const email = (await Promise.race([rl.question("Email: "), ended])).trim();
  rl.close();
  if (!email) throw new Error("Nessuna email ricevuta. Negli script usa `agentcloud login --token act_…` oppure AGENTCLOUD_TOKEN.");
  const password = await askSecret("Password: ");
  return { email, password };
}

function printTable(rows: string[][]) {
  const widths = rows[0].map((_, i) => Math.max(...rows.map((row) => row[i]?.length || 0)));
  for (const row of rows) console.log(row.map((cell, i) => cell.padEnd(widths[i])).join("  "));
}

program.command("login").description("Accedi dal browser, con email/password o con un token API (impostazioni → Token API)").option("--password", "Usa email e password invece del browser").option("--token <token>", "Usa un token API act_… generato nelle impostazioni (pagina /account)").option("--device", "Forza il device code flow (SSH/headless: codice da inserire su /device)").action(async (options: { password?: boolean; token?: string; device?: boolean }) => {
  try {
    if (options.token) {
      // Validazione prima del salvataggio (rete assente/revocato → messaggio chiaro).
      const token = options.token.trim();
      const { email } = await validateAccessToken(token);
      await loginWithToken(token);
      console.log(`✓ Login con token completato${email ? ` come ${email}` : ""}.`);
      return;
    }
    if (options.device) {
      await deviceLoginFlow(loadConfig().apiUrl.replace(/\/$/, ""), console.log);
      return;
    }
    if (options.password || !output.isTTY) {
      if (!options.password && !output.isTTY) {
        console.log("Senza terminale interattivo uso email e password (il browser non si può aprire).");
      }
      const { email, password } = await askCredentials();
      await loginUser(email, password);
      console.log("✓ Login completato. Credenziali salvate in ~/.agentcloud/credentials.json");
      return;
    }
    // Login browser con callback loopback + PKCE; se non c'è browser
    // (SSH/WSL/headless) passa da solo al device code flow.
    await browserLoginWithFallback(loadConfig().apiUrl.replace(/\/$/, ""), console.log);
  } catch (error) { printError(error); }
});

program.command("logout").description("Rimuove le credenziali utente locali (e prova a revocare il token sul server)").action(async () => {
  const credentials = loadCredentials();
  if (credentials?.accessToken.startsWith("act_")) {
    // PAT: revocabile a distanza, così non resta valido su altri usi.
    try { await userRequest("/api/user/tokens/self", { method: "DELETE" }); } catch { /* il logout è comunque completo */ }
  }
  clearCredentials();
  console.log("✓ Logout completato.");
});

program.command("whoami").description("Mostra l'utente autenticato").action(async () => {
  const credentials = loadCredentials();
  if (!credentials) { console.log("Non autenticato. Esegui `agentcloud login`."); return; }
  try {
    const data = await userWhoAmI();
    console.log(`Email: ${data.email || credentials.email || "non disponibile"}`);
    console.log(`Agenti attivi: ${data.owned.length}`);
  } catch (error) { printError(error); }
});

agents.command("list").description("Elenca gli agenti posseduti").action(async () => {
  try {
    const data = await userWhoAmI();
    if (!data.owned.length) { console.log("Nessun agente attivo. Vedi il catalogo con `agentcloud agents catalog`."); return; }
    printTable([["NOME", "SLUG"], ...data.owned.map((slug) => [CATALOG.find((a) => a.slug === slug)?.name ?? slug, slug])]);
  } catch (error) { printError(error); }
});

agents.command("catalog").description("Agenti e prezzi; l'attivazione avviene sul sito").action(() => {
  const nameW = Math.max(...CATALOG.map((a) => a.name.length)) + 2;
  const slugW = Math.max(...CATALOG.map((a) => a.slug.length)) + 2;
  const section = (title: string, list: typeof CATALOG) => {
    console.log(`\n  ${bold(title)} ${dim(`(${list.length})`)}`);
    for (const a of list) {
      console.log(`    ${a.name.padEnd(nameW)}${dim(a.slug.padEnd(slugW))}${brand(a.price.padEnd(11))}${dim(a.category)}`);
    }
  };
  section("Disponibili", CATALOG.filter((a) => !a.comingSoon));
  section("In arrivo", CATALOG.filter((a) => a.comingSoon));
  console.log(`\n  Attivane uno su ${brand(`${SITE.replace("https://www.", "")}/agents`)}, poi: ${bold("agentcloud chat <slug>")}\n`);
});

/**
 * Stato catturato dallo stream per il flusso di conferma umana. Il server mette
 * in pausa la run quando un tool modifica contenuto esistente (es. append su un
 * documento Microsoft) e manda `tool_confirm` con un token firmato. La CLI può
 * solo approvare o annullare: non può cambiare tool né argomenti.
 */
type StreamState = {
  answer: string;
  pending: { token: string; toolName: string } | null;
  /** `run --json`: stdout deve contenere solo il JSON finale. */
  quiet?: boolean;
};

/** Gestore eventi SSE condiviso da `run` e `chat`. */
function handleEvent(event: Record<string, unknown>, state: StreamState): void {
  if (event.type === "text" && typeof event.content === "string") {
    if (!state.quiet) process.stdout.write(event.content);
    state.answer += event.content;
  } else if (event.type === "tool_start") {
    process.stderr.write(yellow(`\n[tool: ${String(event.toolName)}] `));
  } else if (event.type === "tool_done") {
    process.stderr.write(dim(`[done: ${String(event.toolName)}] `));
  } else if (event.type === "file" && typeof event.filename === "string") {
    process.stderr.write(cyan(`[file: ${String(event.filename)}] `));
  } else if (event.type === "connection" && typeof event.provider === "string") {
    // La connessione OAuth si completa sul sito: qui solo l'avviso operativo.
    process.stderr.write(yellow(`\n[connessione richiesta: ${event.provider} → ${SITE}/dashboard/integrations] `));
  } else if (event.type === "tool_confirm") {
    state.pending = {
      token: typeof event.token === "string" ? event.token : "",
      toolName: String(event.toolName || "tool"),
    };
  } else if (event.type === "error") {
    throw new Error(String(event.message || "Errore agente"));
  }
}

/** Chiede conferma all'utente per un tool che modifica contenuto esistente. */
async function confirmTool(toolName: string): Promise<boolean> {
  // Domanda su stderr: con `run --json` stdout resta pulito.
  const rl = readline.createInterface({ input, output: process.stderr });
  const answer = await rl.question(`\nConfermi l'esecuzione di "${toolName}"? [y/N] `);
  rl.close();
  return answer.trim().toLowerCase() === "y";
}

/**
 * Esegue una run gestendo l'eventuale pausa di conferma. `autoApprove` serve
 * alle pipeline non interattive (`run --yes`); senza TTY e senza `--yes` la
 * conferma viene negata con un avviso per non bloccare gli script.
 */
async function runWithApproval(
  agent: string,
  messages: Array<{ role: "user" | "assistant"; content: string }>,
  options: { autoApprove?: boolean; quiet?: boolean; confirm?: (toolName: string) => Promise<boolean> } = {},
): Promise<string> {
  const state: StreamState = { answer: "", pending: null, quiet: options.quiet };
  let token: string | undefined;
  // Limite di sicurezza: una run non deve poter chiedere conferme all'infinito.
  for (let round = 0; round < 5; round++) {
    state.pending = null;
    await streamAgent(agent, messages, (event) => handleEvent(event, state), token ? { approvalToken: token } : {});
    // `handleEvent` popola `state.pending` dentro la callback: TS non vede la
    // mutazione e stringerebbe il tipo a `null`, quindi forziamo il tipo.
    const pending = state.pending as { token: string; toolName: string } | null;
    if (!pending) return state.answer;

    let approved: boolean;
    if (options.autoApprove) approved = true;
    else if (input.isTTY) approved = await (options.confirm ?? confirmTool)(pending.toolName);
    else {
      console.error(`\nConferma richiesta per "${pending.toolName}": nessun terminale interattivo. Usa --yes per autorizzare.`);
      approved = false;
    }
    if (!approved) {
      console.error("Operazione annullata.");
      return state.answer;
    }
    token = pending.token;
  }
  console.error("Troppe conferme richieste: interrompo la run.");
  return state.answer;
}

program.command("run").description("Fai una domanda a un agente (senza account: demo di 5 messaggi al giorno)").argument("<agent-slug>").argument("<messaggio>").option("--yes", "Approva automaticamente le azioni che richiedono conferma").option("--json", "Risposta in JSON (per script e pipeline)").action(async (agent: string, message: string, options: { yes?: boolean; json?: boolean }) => {
  try {
    const answer = await runWithApproval(agent, [{ role: "user", content: message }], { autoApprove: Boolean(options.yes), quiet: Boolean(options.json) });
    if (options.json) {
      console.log(JSON.stringify({ agent, answer, ok: true }));
      return;
    }
    if (!answer) console.log("Nessuna risposta ricevuta."); else console.log("\n");
  } catch (error) {
    if (options.json) {
      const status = error instanceof ApiError ? error.status : 0;
      console.log(JSON.stringify({ agent, ok: false, status, error: error instanceof Error ? error.message : String(error) }));
      process.exitCode = 1;
      return;
    }
    printError(error);
  }
});

program.command("chat").description("Avvia una chat interattiva (l'agente si sceglie dentro la chat)").argument("[agent-slug]").option("--resume <codice>", "Riprendi una chat salvata in precedenza").action(async (agent: string | undefined, options: { resume?: string }) => {
  // Senza slug si sceglie dentro la chat (picker con frecce). Senza
  // terminale interattivo non si può scegliere: serve lo slug esplicito.
  let slug = agent;
  let resumed: ChatSession | null = null;
  if (options.resume) {
    resumed = loadChatSession(options.resume);
    if (!slug) slug = resumed.agent;
  }
  const interactiveTTY = Boolean(input.isTTY && output.isTTY);
  if (!slug) {
    if (!interactiveTTY) {
      console.error("Specifica l'agente: `agentcloud chat <agent-slug>` (senza terminale interattivo non si può scegliere).");
      process.exit(1);
    }
    const available = CATALOG.filter((a) => !a.comingSoon);
    slug = await select(
      "Con quale agente vuoi chattare?",
      available.map((a) => ({ label: a.name, hint: `${a.category}  ${a.price}`, value: a.slug })),
    );
  }
  const agentName = CATALOG.find((a) => a.slug === slug)?.name ?? slug;

  const history: Array<{ role: "user" | "assistant"; content: string }> = [];
  let sessionCode: string | undefined;
  // Ripresa: titolo e file viaggiano nel salvataggio anche dal percorso
  // classico (che non li tocca altrimenti e li perderebbe riscrivendo).
  const carriedTitle = resumed?.title;
  const carriedFiles = resumed?.files;

  // La cronologia vive solo in memoria finché non si esce: a quel punto si
  // salva su disco e si stampa il codice per tornarci.
  const saveAndHint = () => {
    if (history.length === 0) return;
    const session = saveChatSession(slug, history, sessionCode, { title: carriedTitle, files: carriedFiles });
    sessionCode = session.code;
    console.log(`\n${green(resumeHint(slug, session.code))}`);
  };

  if (resumed) {
    const session = resumed;
    if (session.agent !== slug) {
      console.error(red(`La sessione ${session.code} è dell'agente "${session.agent}": usa \`agentcloud chat ${session.agent} --resume ${session.code}\`.`));
      process.exit(1);
    }
    sessionCode = session.code;
    history.push(...session.messages);
  }

  // Terminale interattivo → TUI a schermo intero. Altrimenti (pipe, CI) o con
  // AGENTCLOUD_NO_TUI → loop readline classico, invariato.
  if (interactiveTTY && !process.env.AGENTCLOUD_NO_TUI) {
    const { runChatTui } = await import("./tui/App.js");
    const { setTheme } = await import("./tui/theme.js");
    setTheme(loadConfig().theme || "dark");
    const resumedSession = resumed;
    const result = await runChatTui({
      agent: slug,
      agentName,
      initial: history,
      initialTitle: resumedSession?.title,
      initialFiles: resumedSession?.files,
    });
    // Ogni scheda chiusa è una sessione a sé: si salvano tutte, con il
    // proprio codice, così si torna a ognuna con --resume. La scheda da cui
    // si era ripresi conserva il codice originale (la ripresa continua
    // quella chat invece di crearne una gemella).
    const saved: Array<{ agent: string; code: string }> = [];
    for (const [i, tab] of result.tabs.entries()) {
      if (tab.messages.length === 0) continue;
      const session = saveChatSession(tab.agent, tab.messages, i === 0 ? sessionCode : undefined, {
        title: tab.title || undefined,
        files: tab.files,
      });
      saved.push({ agent: tab.agent, code: session.code });
    }
    if (saved.length > 0) {
      console.log(`\n${green(saved.map((s) => resumeHint(s.agent, s.code)).join("\n"))}`);
    }
    return;
  }

  const rl = readline.createInterface({ input, output });
  let closed = false;
  rl.once("close", () => { closed = true; });
  // Ctrl+C: la readline da sola perderebbe la cronologia, quindi si salva qui.
  // Solo nel percorso classico: nella TUI Ctrl+C è gestito dentro l'App,
  // altrimenti l'handler scatterebbe con lo schermo alternativo attivo.
  const onSigint = () => {
    try { saveAndHint(); } catch { /* disco pieno? esci comunque */ } finally { process.exit(0); }
  };
  process.once("SIGINT", onSigint);
  try {
    if (resumed) {
      console.log(green(`Sessione ${sessionCode} ripristinata (${history.length} messaggi).`));
    }
    console.log(hr());
    console.log(`${bold(`Chat con ${agentName}`)} ${dim(`(${slug})`)}`);
    console.log(dim('Scrivi e premi Invio   "exit" per uscire   all\'uscita ricevi il codice per riprendere'));
    console.log(hr());
    // Iteratore e non `question`: con l'input da pipe le righe arrivate durante
    // una risposta andrebbero perse, e a input finito resterebbe appeso.
    const lines = rl[Symbol.asyncIterator]();
    const ask = async (prompt: string): Promise<string | null> => {
      rl.setPrompt(prompt);
      if (!closed) rl.prompt();
      const next = await lines.next();
      return next.done ? null : next.value;
    };
    const confirm = async (toolName: string) =>
      ((await ask(`\nConfermi l'esecuzione di "${toolName}"? [y/N] `)) ?? "").trim().toLowerCase() === "y";
    while (true) {
      const raw = await ask(bold(cyan("tu › ")));
      if (raw === null) break; // Ctrl+D, Ctrl+C o fine dell'input
      const message = raw.trim();
      if (message.toLowerCase() === "exit") break;
      if (!message) continue;
      history.push({ role: "user", content: message });
      output.write(green(`${slug} › `));
      const answer = await runWithApproval(slug, history, { confirm });
      console.log(`\n${hr()}`);
      if (answer) history.push({ role: "assistant", content: answer });
    }
    saveAndHint();
  } catch (error) {
    // Anche in caso di errore la cronologia si conserva: l'utente la ritrova
    // col codice stampato qui sotto invece di ricominciare da zero.
    try { saveAndHint(); } catch { /* ignore */ }
    printError(error);
  } finally { process.removeListener("SIGINT", onSigint); rl.close(); }
});

program.command("update").description("Aggiorna la CLI all'ultima versione pubblicata su npm").option("--check", "Controlla soltanto, senza installare").action(async (options: { check?: boolean }) => {
  try { await runUpdate(Boolean(options.check)); } catch (error) { printError(error); }
});

program.command("usage").description("Mostra uso e piano corrente").action(async () => {
  try {
    const data = await userRequest<{ plan?: string; tokensUsed?: number; tokenLimit?: number; runs?: number }>("/api/user/usage");
    printTable([["PIANO", "TOKEN USATI", "LIMITE", "RUN"], [String(data.plan || "—"), String(data.tokensUsed ?? "—"), String(data.tokenLimit ?? "—"), String(data.runs ?? "—")]]);
  } catch (error) { printError(error); }
});

const adminTenants = admin.command("tenants").description("Gestisci tenants");
adminTenants.command("list").description("Elenca i tenants registrati").action(async () => {
  try { const data = await adminRequest<{ tenants?: unknown[] }>("/api/admin/tenants"); console.log(JSON.stringify(data.tenants ?? data, null, 2)); } catch (error) { printError(error); }
});

const adminEmail = admin.command("email").description("Email transazionali");
adminEmail.command("send").requiredOption("--to <email>").requiredOption("--subject <subject>").option("--body <text>").option("--html <html>").option("--yes", "Salta conferma").action(async (options: { to: string; subject: string; body?: string; html?: string; yes?: boolean }) => {
  if (!options.body && !options.html) { console.error("Specifica --body oppure --html."); process.exit(1); }
  if (!options.yes) {
    const rl = readline.createInterface({ input, output });
    const answer = await rl.question(`Inviare email a ${options.to} con oggetto "${options.subject}"? [y/N] `);
    rl.close();
    if (answer.toLowerCase() !== "y") { console.log("Invio annullato."); return; }
  }
  try { await adminRequest("/api/email/send", { method: "POST", body: JSON.stringify({ to: options.to, subject: options.subject, text: options.body, html: options.html }) }); console.log("✓ Email inviata."); } catch (error) { printError(error); }
});

const adminIntegrations = admin.command("integrations").description("Stato integrazioni");
adminIntegrations.command("status").option("--tenant <id>", "Tenant da verificare").action(async (options: { tenant?: string }) => {
  try {
    const query = options.tenant ? `?tenant=${encodeURIComponent(options.tenant)}` : "";
    const data = await adminRequest(`/api/admin/integrations/status${query}`);
    console.log(JSON.stringify(data, null, 2));
  } catch (error) { printError(error); }
});

admin.command("flags").description("Feature flags (sola lettura)").command("show").action(() => {
  console.log("Feature flags CLI: sola lettura.");
  console.log(`AGENTCLOUD_VERTICAL=${process.env.AGENTCLOUD_VERTICAL || "(non disponibile nella CLI; verifica Vercel)"}`);
  console.log(`AGENTCLOUD_FEATURE_FLAGS=${process.env.AGENTCLOUD_FEATURE_FLAGS ? "(configurato; valore omesso)" : "(non disponibile nella CLI)"}`);
});

program.command("config").description("Mostra o aggiorna configurazione non sensibile").option("--url <url>", "Indirizzo del sito/API").option("--agent <slug>", "Agente con cui si apre la chat").action((options: { url?: string; agent?: string }) => {
  if (options.agent && !CATALOG.some((a) => a.slug === options.agent)) {
    console.error(`Agente sconosciuto: ${options.agent}. Vedi gli slug con \`agentcloud agents catalog\`.`);
    process.exit(1);
  }
  if (options.url && !isApiUrl(options.url)) {
    console.error(CONFIG_URL_ERROR);
    process.exit(1);
  }
  if (options.url || options.agent) saveConfig({ ...(options.url ? { apiUrl: options.url } : {}), ...(options.agent ? { defaultAgent: options.agent } : {}) });
  const config = loadConfig();
  console.log(`API URL: ${config.apiUrl}`);
  console.log(`Agente predefinito: ${config.defaultAgent}`);
  console.log(`Credenziali utente: ${loadCredentials() ? "presenti" : "assenti"}`);
  console.log("Token admin: solo AGENTCLOUD_ADMIN_TOKEN, mai salvato dalla CLI.");
});

// Diagnosi dell'ambiente, da incollare nelle issue GitHub: versioni, percorsi
// e permessi, mai segreti (nessun token né variabile d'ambiente sensibile).
// Stampa solo ciò che serve a riprodurre un problema d'installazione o di PATH.
program.command("doctor").description("Stampa l'ambiente per la segnalazione di problemi (versioni, percorsi, permessi; senza segreti)").action(() => {
  const sh = (cmd: string): string => {
    try { return execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim(); } catch { return "(non disponibile)"; }
  };
  console.log("Diagnostica AgentCloud — incolla tutto questo nella issue.");
  console.log(`OS: ${os.platform()} ${os.release()} (${os.arch()})`);
  console.log(`Node: ${process.versions.node} — ${process.execPath}`);
  console.log(`npm: ${sh("npm -v")}`);
  console.log(`npm prefix: ${sh("npm config get prefix")}`);
  console.log(`npm cache: ${sh("npm config get cache")}`);
  console.log(`PATH: ${process.env.PATH || "(vuota)"}`);
  console.log(`HOME: ${os.homedir()}`);
  let homeWritable = "sì";
  try { fs.accessSync(os.homedir(), fs.constants.W_OK); } catch { homeWritable = "NO"; }
  console.log(`HOME scrivibile: ${homeWritable}`);
  console.log(`SHELL: ${process.env.SHELL || "(non impostata)"}`);
  console.log("Nota: il PATH può contenere nomi di cartelle personali — controlla prima di condividere.");
});

// Senza argomenti: TUI a schermo intero (alternate screen) che apre subito
// in chat; se non autenticati mostra direttamente la schermata di login.
// Senza terminale interattivo (pipe/CI) resta il welcome classico.
if (process.argv.length <= 2) {
  if (input.isTTY && output.isTTY) {
    const { setTheme } = await import("./tui/theme.js");
    setTheme(loadConfig().theme || "dark");
    const { runWelcomeTui } = await import("./tui/Root.js");
    const result = await runWelcomeTui();
    if (result.tabs.length > 0) {
      const saved: string[] = [];
      for (const tab of result.tabs) {
        if (tab.messages.length === 0) continue;
        const session = saveChatSession(tab.agent, tab.messages, undefined, {
          title: tab.title || undefined,
          files: tab.files,
        });
        saved.push(resumeHint(tab.agent, session.code));
      }
      if (saved.length > 0) console.log(`\n${green(saved.join("\n"))}`);
    }
    process.exit(0);
  }
  printWelcome();
  program.outputHelp();
  process.exit(0);
}

// Avviso di aggiornamento prima di eseguire il comando (mai bloccante,
// mai negli script: vedi update.ts).
await maybeNotifyUpdate(process.argv);

program.parseAsync(process.argv).catch(printError);
