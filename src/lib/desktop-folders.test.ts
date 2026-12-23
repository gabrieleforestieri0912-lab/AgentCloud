import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { existsSync, mkdtempSync, mkdirSync, rmSync, symlinkSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  commitWrite,
  isProtectedFile,
  listFiles,
  normalizeRelPath,
  prepareWrite,
  readFile,
  readGitBranch,
  readInstructions,
  saveVideo,
  searchFiles,
} from "../../desktop/src/main/folder-fs";
import { isTrustedSender } from "../../desktop/src/main/target";

/**
 * Le cartelle collegate dall'app desktop: il main lavora SOLO dentro la
 * cartella scelta dall'utente, qualunque percorso chieda il modello.
 */

let base: string;
let root: string;
let outside: string;

beforeAll(() => {
  base = mkdtempSync(join(tmpdir(), "agentcloud-folders-"));
  root = join(base, "progetto");
  outside = join(base, "fuori");
  mkdirSync(join(root, "src"), { recursive: true });
  mkdirSync(join(root, "node_modules", "lib"), { recursive: true });
  mkdirSync(join(root, ".git"), { recursive: true });
  mkdirSync(outside, { recursive: true });
  writeFileSync(join(root, "src", "index.ts"), "export const saluto = 'Ciao mondo';\n");
  writeFileSync(join(root, "README.md"), "# Progetto\nCiao a tutti\n");
  writeFileSync(join(root, ".env"), "SECRET=1\n");
  writeFileSync(join(root, "node_modules", "lib", "x.js"), "Ciao dentro node_modules\n");
  writeFileSync(join(root, "logo.bin"), Buffer.from([0, 1, 2, 3]));
  writeFileSync(join(root, ".git", "HEAD"), "ref: refs/heads/feature/login\n");
  writeFileSync(join(outside, "segreto.txt"), "non leggere\n");
  symlinkSync(outside, join(root, "link-fuori"));
});

afterAll(() => {
  rmSync(base, { recursive: true, force: true });
});

describe("percorsi", () => {
  it("normalizza i percorsi relativi e rifiuta quelli assoluti", () => {
    expect(normalizeRelPath("./src/")).toBe("src");
    expect(normalizeRelPath("src\\index.ts")).toBe("src/index.ts");
    expect(normalizeRelPath("")).toBe("");
    expect(() => normalizeRelPath("/etc/passwd")).toThrow();
    expect(() => normalizeRelPath("C:/Windows")).toThrow();
    expect(() => normalizeRelPath("~/.ssh/id_rsa")).toThrow();
  });

  it("non esce dalla cartella con .. o con un link simbolico", async () => {
    await expect(readFile(root, "../fuori/segreto.txt")).rejects.toThrow(/outside/);
    await expect(readFile(root, "link-fuori/segreto.txt")).rejects.toThrow(/outside/);
    await expect(prepareWrite(root, "link-fuori/nuovo.txt", "x")).rejects.toThrow(/outside/);
  });

  it("un link simbolico non scavalca le protezioni", async () => {
    symlinkSync(join(base, "zshenv"), join(root, "rotto.md"));
    await expect(prepareWrite(root, "rotto.md", "x")).rejects.toThrow(/broken link/);
    expect(existsSync(join(base, "zshenv"))).toBe(false);
    symlinkSync(".git", join(root, "collegata"));
    await expect(prepareWrite(root, "collegata/config", "x")).rejects.toThrow(/secrets/);
    symlinkSync(".env", join(root, "nota.txt"));
    await expect(readFile(root, "nota.txt")).rejects.toThrow(/secrets/);
    expect(await searchFiles(root, "SECRET", "nota.txt")).not.toContain("SECRET=1");
    symlinkSync(join(outside, "segreto.txt"), join(root, "AGENTS.md"));
    expect(await readInstructions(root)).toBeNull();
  });

  it("protegge i file con segreti", async () => {
    expect(isProtectedFile(".GIT/config")).toBe(true);
    expect(isProtectedFile(".git./config")).toBe(true);
    expect(isProtectedFile(".env.local")).toBe(true);
    expect(isProtectedFile("keys/server.pem")).toBe(true);
    expect(isProtectedFile(".git/config")).toBe(true);
    expect(isProtectedFile("src/index.ts")).toBe(false);
    await expect(readFile(root, ".env")).rejects.toThrow(/secrets/);
    await expect(prepareWrite(root, ".env", "x")).rejects.toThrow(/secrets/);
  });
});

describe("operazioni", () => {
  it("elenca la cartella e salta node_modules nel ricorsivo", async () => {
    const flat = await listFiles(root, "", false);
    expect(flat).toContain("src/");
    expect(flat).toContain("README.md");
    const tree = await listFiles(root, "", true);
    expect(tree).toContain("src/index.ts");
    expect(tree).toContain("node_modules/ (skipped)");
    expect(tree).not.toContain("node_modules/lib/x.js");
  });

  it("legge i file di testo e rifiuta i binari", async () => {
    expect(await readFile(root, "src/index.ts")).toContain("Ciao mondo");
    await expect(readFile(root, "logo.bin")).rejects.toThrow(/binary/);
    await expect(readFile(root, "manca.txt")).rejects.toThrow(/not found/);
  });

  it("cerca senza entrare in node_modules né nei file protetti", async () => {
    const result = await searchFiles(root, "ciao", "");
    expect(result).toContain("src/index.ts:1:");
    expect(result).toContain("README.md:2:");
    expect(result).not.toContain("node_modules");
    expect(await searchFiles(root, "SECRET", "")).toMatch(/No matches/);
    expect(await searchFiles(root, "ciao", "src/index.ts")).toContain("src/index.ts:1:");
  });

  it("scrive creando le cartelle che mancano", async () => {
    const prepared = await prepareWrite(root, "docs/nuovo.md", "contenuto");
    expect(prepared.exists).toBe(false);
    await commitWrite(prepared);
    expect(readFileSync(join(root, "docs", "nuovo.md"), "utf8")).toBe("contenuto");
    expect((await prepareWrite(root, "docs/nuovo.md", "altro")).exists).toBe(true);
    await expect(prepareWrite(root, "src", "x")).rejects.toThrow(/folder/);
  });

  it("legge il branch git attuale", async () => {
    expect(await readGitBranch(root)).toBe("feature/login");
    expect(await readGitBranch(outside)).toBeNull();
  });
});

describe("isTrustedSender", () => {
  const allowed = { webUrl: "https://www.agentcloud.agency", rendererUrl: undefined };

  it("accetta il web app (anche senza www) e rifiuta il resto", () => {
    expect(isTrustedSender("https://www.agentcloud.agency/chat", allowed)).toBe(true);
    expect(isTrustedSender("https://agentcloud.agency/chat", allowed)).toBe(true);
    expect(isTrustedSender("https://evil.example/agentcloud.agency", allowed)).toBe(false);
    expect(isTrustedSender("http://www.agentcloud.agency/chat", allowed)).toBe(false);
    expect(isTrustedSender("file:///tmp/x.html", allowed)).toBe(false);
    expect(isTrustedSender("not a url", allowed)).toBe(false);
  });

  it("nel renderer nativo accetta il file locale o il dev server", () => {
    expect(isTrustedSender("file:///app/index.html", { webUrl: null })).toBe(true);
    expect(
      isTrustedSender("http://localhost:5173/", { webUrl: null, rendererUrl: "http://localhost:5173" }),
    ).toBe(true);
  });
});

describe("video salvati dalla chat", () => {
  it("non sovrascrive un file esistente e accetta solo nomi di video", async () => {
    const data = new Uint8Array([1, 2, 3]);
    expect(await saveVideo(root, "lancio-v1.mp4", data)).toBe("lancio-v1.mp4");
    expect(await saveVideo(root, "lancio-v1.mp4", new Uint8Array([9]))).toBe("lancio-v1-2.mp4");
    expect([...readFileSync(join(root, "lancio-v1.mp4"))]).toEqual([1, 2, 3]);
    for (const name of ["../fuori.mp4", "a/b.mp4", "script.sh", ".env", 5]) {
      await expect(saveVideo(root, name, data)).rejects.toThrow("Invalid video name");
    }
    await expect(saveVideo(root, "vuoto.mp4", new Uint8Array())).rejects.toThrow("size");
  });
});
