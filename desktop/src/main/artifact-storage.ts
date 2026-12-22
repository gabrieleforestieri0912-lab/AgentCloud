import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import { join } from "node:path";

/**
 * Archivio di un'app (`window.agentCloud.storage`): un file JSON per chiave
 * nella cartella dell'app, con un tetto totale. Un file per chiave evita di
 * riscrivere fino a 100 MB a ogni salvataggio. Il nome è l'hash della chiave:
 * una chiave scelta dall'artefatto non diventa mai un percorso.
 * Puro (solo Node): testato in src/lib/artifact-desktop.test.ts.
 *
 * shortcut: il tetto vale per questa API; localStorage e IndexedDB della
 * finestra seguono i limiti di Chromium, da misurare se un'app ne abusa.
 */
export const MAX_STORAGE_BYTES = 100 * 1024 * 1024;
const MAX_KEYS = 10_000;
const MAX_KEY_CHARS = 200;

export class ArtifactStorage {
  private queue: Promise<unknown> = Promise.resolve();
  private sizes: Map<string, number> | null = null;

  constructor(
    private readonly dir: string,
    private readonly limit = MAX_STORAGE_BYTES,
  ) {}

  private file(key: unknown): string {
    if (typeof key !== "string" || !key || key.length > MAX_KEY_CHARS) {
      throw new Error(`Storage key must be a string of 1-${MAX_KEY_CHARS} characters`);
    }
    return `${createHash("sha256").update(key).digest("hex")}.json`;
  }

  /** Una scrittura alla volta: il conteggio dello spazio resta esatto. */
  private exclusive<T>(run: () => Promise<T>): Promise<T> {
    const next = this.queue.then(run, run);
    this.queue = next.catch(() => undefined);
    return next;
  }

  private async load(): Promise<Map<string, number>> {
    if (this.sizes) return this.sizes;
    await fs.mkdir(this.dir, { recursive: true });
    const sizes = new Map<string, number>();
    for (const name of await fs.readdir(this.dir)) {
      if (name.endsWith(".json")) sizes.set(name, (await fs.stat(join(this.dir, name))).size);
    }
    return (this.sizes = sizes);
  }

  private async read(name: string): Promise<{ key: string; value: unknown } | null> {
    try {
      return JSON.parse(await fs.readFile(join(this.dir, name), "utf8")) as { key: string; value: unknown };
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
      throw error;
    }
  }

  get(key: unknown): Promise<unknown> {
    const name = this.file(key);
    return this.exclusive(async () => (await this.read(name))?.value ?? null);
  }

  set(key: unknown, value: unknown): Promise<void> {
    const name = this.file(key);
    if (JSON.stringify(value) === undefined) throw new Error("Storage value must be JSON");
    const data = Buffer.from(JSON.stringify({ key, value }));
    return this.exclusive(async () => {
      const sizes = await this.load();
      const others = [...sizes].reduce((sum, [file, size]) => (file === name ? sum : sum + size), 0);
      if (others + data.length > this.limit || (!sizes.has(name) && sizes.size >= MAX_KEYS)) {
        throw new Error("Storage quota exceeded");
      }
      // Scrittura atomica: un'interruzione lascia il valore precedente intatto.
      await fs.writeFile(join(this.dir, `${name}.tmp`), data, { mode: 0o600 });
      await fs.rename(join(this.dir, `${name}.tmp`), join(this.dir, name));
      sizes.set(name, data.length);
    });
  }

  delete(key: unknown): Promise<void> {
    const name = this.file(key);
    return this.exclusive(async () => {
      const sizes = await this.load();
      await fs.rm(join(this.dir, name), { force: true });
      sizes.delete(name);
    });
  }

  keys(): Promise<string[]> {
    return this.exclusive(async () => {
      const entries = await Promise.all([...(await this.load()).keys()].map((name) => this.read(name)));
      return entries.flatMap((e) => (e ? [e.key] : []));
    });
  }
}
