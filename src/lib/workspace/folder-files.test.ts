import { describe, expect, it, vi } from "vitest";
import type { DesktopFoldersBridge } from "@/types/desktop";
import { folderProblem, listFolder, parseFolderListing, readFolderFile } from "./folder-files";

const bridge = (text: string) => ({ run: vi.fn(async () => text) }) as unknown as DesktopFoldersBridge;

describe("file della cartella collegata", () => {
  it("legge cartelle e file, anche con parentesi nel nome", () => {
    expect(parseFolderListing("src/lib/\nsrc/foto (1).png (1.2 MB)\nsrc/a.ts (12 B)\n…[only the first 500 entries]")).toEqual({
      capped: true,
      entries: [
        { name: "lib", path: "src/lib", dir: true, size: null },
        { name: "foto (1).png", path: "src/foto (1).png", dir: false, size: "1.2 MB" },
        { name: "a.ts", path: "src/a.ts", dir: false, size: "12 B" },
      ],
    });
    expect(parseFolderListing("The folder src is empty.").entries).toEqual([]);
  });

  it("riconosce gli errori del desktop ma non un file che inizia con Error", () => {
    expect(folderProblem("Error: .env may contain secrets: it cannot be read by the agent.")).toBe("protected");
    expect(folderProblem("Error: a.log is too large to read (2.0 MB, limit 512.0 KB).")).toBe("tooLarge");
    expect(folderProblem("Error: a.png is a binary file and cannot be read as text.")).toBe("binary");
    expect(folderProblem("Error: File not found: a")).toBe("error");
    expect(folderProblem("Error: boom\n  at main.js:1")).toBeNull();
  });

  it("apre un file e segnala quando è tagliato", async () => {
    expect(await readFolderFile(bridge("ciao\n…[truncated]"), "id", "a.txt")).toEqual({ content: "ciao", truncated: true, problem: null });
    await expect(listFolder(bridge("Error: Folder not found: x"), "id", "x")).rejects.toThrow();
  });
});
