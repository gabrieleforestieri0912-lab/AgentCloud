import type { Sandbox } from "@vercel/sandbox";

import { imageType, mediaType } from "./media-types";
import { WORKSPACE_DIR, resolveWorkspacePath, workspaceRelative } from "./paths";
import { quote, shell } from "./runtime";

/**
 * Video e audio nella sandbox della chat: caricamento a pezzi, lettura dei
 * file e lavori lunghi (render, trascrizione) che sopravvivono alla risposta.
 */

const partsDir = (id: string) => `${WORKSPACE_DIR}/.video/parts/${id}`;

export async function writePart(sb: Sandbox, id: string, part: number, data: Buffer): Promise<void> {
  await sb.runCommand({ cmd: "mkdir", args: ["-p", partsDir(id)] });
  await sb.writeFiles([{ path: `${partsDir(id)}/${part}`, content: data }]);
}

/** Unisce i pezzi; se manca qualcosa la dimensione non torna e il file non nasce. */
export async function joinParts(sb: Sandbox, id: string, parts: number, size: number, target: string): Promise<boolean> {
  const dir = partsDir(id);
  const { exitCode } = await shell(
    sb,
    `mkdir -p uploads && cd ${dir} && cat $(seq 0 ${parts - 1}) > joined && [ "$(stat -c %s joined)" = "${size}" ] && mv joined ${quote(resolveWorkspacePath(target))}; ok=$?; rm -rf ${dir}; find ${WORKSPACE_DIR}/.video/parts -mindepth 1 -maxdepth 1 -mmin +120 -exec rm -rf {} + ; exit $ok`,
    60_000,
  );
  return exitCode === 0;
}

/** File da mostrare o scaricare: solo dalle cartelle dei media. */
export async function openMedia(
  sb: Sandbox,
  path: string,
): Promise<{ stream: NodeJS.ReadableStream; size: number; type: string; name: string } | null> {
  const abs = resolveWorkspacePath(path);
  const rel = workspaceRelative(abs);
  const type = mediaType(rel) ?? imageType(rel);
  if (!type || !/^(videos|uploads)\//.test(rel)) return null;
  // `readlink -f`: un collegamento non deve portare fuori dalla cartella.
  const { exitCode, stdout } = await shell(sb, `[ "$(readlink -f ${quote(abs)})" = ${quote(abs)} ] && stat -c %s -- ${quote(abs)}`);
  if (exitCode !== 0) return null;
  const stream = await sb.readFile({ path: abs });
  return stream ? { stream, size: Number(stdout), type, name: rel.split("/").pop() ?? "video.mp4" } : null;
}

// ── Lavori lunghi ────────────────────────────────────────────────────────────

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Avvia `command` staccato dalla richiesta e aspetta fino a `waitMs`. Se non fa
 * in tempo continua da solo: la chiamata successiva con la stessa `key` riprende
 * l'attesa, o raccoglie l'esito, senza ripartire da capo.
 */
export async function runJob(
  sb: Sandbox,
  key: string,
  command: string,
  opts: { waitMs: number; signal?: AbortSignal },
): Promise<{ done: true; ok: boolean; log: string } | { done: false; log: string }> {
  const f = `.video/jobs/${key}`;
  const { stdout } = await shell(
    sb,
    `mkdir -p .video/jobs; if [ -e ${f}.exit ] || { [ -e ${f}.pid ] && kill -0 "$(cat ${f}.pid)" 2>/dev/null; }; then echo known; else rm -f ${f}.pid; fi`,
  );
  if (!stdout.includes("known")) {
    await sb.runCommand({
      cmd: "bash",
      args: ["-lc", `echo $$ > ${f}.pid; ${command} > ${f}.log 2>&1; echo $? > ${f}.exit`],
      cwd: WORKSPACE_DIR,
      detached: true,
    });
    // Finché non c'è il pid una seconda richiesta lo farebbe partire doppio.
    await shell(sb, `for i in $(seq 50); do [ -e ${f}.pid ] && break; sleep 0.1; done`);
  }
  const deadline = Date.now() + opts.waitMs;
  for (;;) {
    // Prima l'esito, poi il log: se il lavoro finisce nel mezzo il testo non va perso.
    const r = await shell(sb, `code=$(cat ${f}.exit 2>/dev/null); tail -c 2500 ${f}.log 2>/dev/null; echo; echo "@@$code"`);
    const cut = r.stdout.lastIndexOf("@@");
    const log = r.stdout.slice(0, cut).trim();
    const code = r.stdout.slice(cut + 2).trim();
    if (code) {
      await shell(sb, `rm -f ${f}.exit ${f}.pid`);
      return { done: true, ok: code === "0", log };
    }
    if (Date.now() >= deadline || opts.signal?.aborted) return { done: false, log };
    await sleep(1500);
  }
}
