/**
 * File della cartella collegata, per la scheda File della chat.
 *
 * Il desktop risponde con lo stesso testo che dà al modello: qui diventa un
 * elenco da mostrare. Così funziona anche con le app già installate.
 */
import type { DesktopFoldersBridge } from "@/types/desktop";

export type FileEntry = { name: string; path: string; dir: boolean; size: string | null };
export type FileProblem = "protected" | "tooLarge" | "binary" | "error";

const nameOf = (path: string) => path.split("/").pop() ?? path;

/** Righe `src/` (cartella) o `src/a.ts (1.2 KB)` (file), come le scrive il desktop. */
export function parseFolderListing(text: string): { entries: FileEntry[]; capped: boolean } {
  const entries: FileEntry[] = [];
  let capped = false;
  for (const line of text.split("\n")) {
    const file = /^(.+) \((\d+(?:\.\d+)? (?:B|KB|MB))\)$/.exec(line);
    if (file) entries.push({ name: nameOf(file[1]), path: file[1], dir: false, size: file[2] });
    else if (line.endsWith("/")) entries.push({ name: nameOf(line.slice(0, -1)), path: line.slice(0, -1), dir: true, size: null });
    else if (line.startsWith("…[only the first ")) capped = true;
  }
  return { entries, capped };
}

/** Gli errori del desktop sono una riga sola: un file che inizia con "Error:" ne ha di solito altre. */
export function folderProblem(text: string): FileProblem | null {
  if (!/^Error: [^\n]+$/.test(text)) return null;
  if (text.includes(" may contain secrets: ")) return "protected";
  if (text.includes(" is too large to read ")) return "tooLarge";
  if (text.includes(" is a binary file ")) return "binary";
  return "error";
}

export async function listFolder(folders: DesktopFoldersBridge, id: string, path: string) {
  const text = await folders.run(id, "local_folder_list_files", { path });
  if (folderProblem(text)) throw new Error(text);
  return parseFolderListing(text);
}

export async function readFolderFile(folders: DesktopFoldersBridge, id: string, path: string) {
  const text = await folders.run(id, "local_folder_read_file", { path });
  const problem = folderProblem(text);
  const cut = "\n…[truncated]";
  const truncated = text.endsWith(cut);
  return { content: problem ? null : truncated ? text.slice(0, -cut.length) : text, truncated, problem };
}
