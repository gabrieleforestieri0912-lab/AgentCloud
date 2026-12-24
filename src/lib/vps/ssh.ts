/**
 * Connessione SSH alla VPS del cliente (Aruba, OVH, Hetzner…): una connessione
 * per comando, senza stato fra una richiesta e l'altra.
 */
import { createHash } from "node:crypto";
import net from "node:net";
import { Client, utils } from "ssh2";
import { publicLookup } from "@/lib/integrations/public-fetch";
import { isBlockedIp } from "@/lib/integrations/safe-url";

export type VpsTarget = {
  host: string;
  port: number;
  username: string;
  auth: "password" | "key";
  /** Password o chiave privata, in chiaro solo nella memoria del server. */
  secret: string;
  /** Impronta della chiave del server vista al collegamento: se cambia, non ci si collega. */
  fingerprint?: string;
};

export type VpsErrorCode = "invalid" | "key" | "unreachable" | "auth" | "host_changed";

export class VpsError extends Error {
  constructor(public readonly code: VpsErrorCode) {
    super(code);
    this.name = "VpsError";
  }
}

export const VPS_COMMAND_TIMEOUT_MS = 120_000;
/** Quanto output arriva all'AI: l'ultima parte. */
const OUTPUT_TAIL = 8_000;
const CONNECT_TIMEOUT_MS = 15_000;

/** Valida i dati del modulo. Lancia VpsError("invalid" | "key"). */
export function parseVpsTarget(body: Record<string, unknown>): VpsTarget {
  const host = typeof body.host === "string" ? body.host.trim().toLowerCase() : "";
  const username = typeof body.username === "string" ? body.username.trim() : "";
  const port = Number(body.port ?? 22);
  const auth = body.auth === "key" ? "key" : "password";
  const secret = typeof body.secret === "string" ? body.secret : "";
  const validHost = net.isIP(host) > 0 || /^(?=.{1,253}$)[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(host);
  if (
    !validHost || !/^[A-Za-z0-9_][A-Za-z0-9._-]{0,63}$/.test(username) ||
    !Number.isInteger(port) || port < 1 || port > 65_535 ||
    !secret || secret.length > 16_384
  ) {
    throw new VpsError("invalid");
  }
  // parseKey restituisce un Error anche per le chiavi protette da passphrase.
  if (auth === "key") {
    const parsed = utils.parseKey(secret);
    const key = Array.isArray(parsed) ? parsed[0] : parsed;
    if (!key || key instanceof Error || !key.isPrivateKey()) throw new VpsError("key");
  }
  return { host, port, username, auth, secret };
}

export type VpsResult = {
  /** null = comando chiuso senza codice (segnale, tempo scaduto, connessione persa). */
  exitCode: number | null;
  output: string;
  timedOut: boolean;
  fingerprint: string;
};

export function runOnVps(
  target: VpsTarget,
  command: string,
  opts: { timeoutMs?: number; signal?: AbortSignal } = {},
): Promise<VpsResult> {
  return new Promise((resolve, reject) => {
    // Solo indirizzi pubblici: un IP si controlla qui, un nome nel DNS della connessione.
    if (isBlockedIp(target.host)) return reject(new VpsError("unreachable"));

    const client = new Client();
    const socket = net.connect({ host: target.host, port: target.port, lookup: publicLookup });
    let fingerprint = "";
    let output = "";
    let started = false;
    let settled = false;
    let hostChanged = false;
    let timer: NodeJS.Timeout | undefined;

    const finish = (done: () => void) => {
      if (settled) return;
      settled = true;
      clearTimeout(connectTimer);
      clearTimeout(timer);
      opts.signal?.removeEventListener("abort", stop);
      client.destroy();
      socket.destroy();
      done();
    };
    const succeed = (exitCode: number | null, timedOut = false) =>
      finish(() => resolve({ exitCode, output, timedOut, fingerprint }));
    const fail = (code: VpsErrorCode) => finish(() => reject(new VpsError(code)));
    // Un comando già partito non è "irraggiungibile": può aver cambiato qualcosa.
    const stop = () => (started ? succeed(null) : fail("unreachable"));
    const connectTimer = setTimeout(stop, CONNECT_TIMEOUT_MS);

    const collect = (chunk: string) => {
      output = (output + chunk).slice(-OUTPUT_TAIL);
    };

    socket.on("error", stop);
    client.on("error", (error: Error & { level?: string }) => {
      if (hostChanged) return fail("host_changed");
      if (error.level === "client-authentication") return fail("auth");
      stop();
    });
    client.on("close", stop);
    // Alcuni server chiedono la password solo in modalità interattiva.
    client.on("keyboard-interactive", (_name, _instructions, _lang, prompts, answer) =>
      answer(prompts.map((p) => (p.echo ? "" : target.secret))),
    );
    client.on("ready", () => {
      clearTimeout(connectTimer);
      client.exec(command, (error, stream) => {
        if (error) return stop();
        started = true;
        timer = setTimeout(() => succeed(null, true), opts.timeoutMs ?? VPS_COMMAND_TIMEOUT_MS);
        let exitCode: number | null = null;
        stream.setEncoding("utf8");
        stream.stderr.setEncoding("utf8");
        stream.on("data", collect);
        stream.stderr.on("data", collect);
        stream.on("exit", (code: number | null) => {
          exitCode = typeof code === "number" ? code : null;
        });
        stream.on("close", () => succeed(exitCode));
        // Nessun input: un comando interattivo riceve subito la fine del file.
        stream.end();
      });
    });

    if (opts.signal?.aborted) return stop();
    opts.signal?.addEventListener("abort", stop);
    client.connect({
      sock: socket,
      username: target.username,
      ...(target.auth === "key" ? { privateKey: target.secret } : { password: target.secret, tryKeyboard: true }),
      readyTimeout: CONNECT_TIMEOUT_MS,
      hostVerifier: (key: Buffer) => {
        fingerprint = `SHA256:${createHash("sha256").update(key).digest("base64").replace(/=+$/, "")}`;
        hostChanged = Boolean(target.fingerprint && target.fingerprint !== fingerprint);
        return !hostChanged;
      },
    });
  });
}
