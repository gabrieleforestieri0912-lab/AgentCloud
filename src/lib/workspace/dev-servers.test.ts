import { describe, expect, it, vi } from "vitest";
import type { DesktopTerminalBridge } from "@/types/desktop";
import { addressToUrl, commandLine, localUrl, serverFromPackage, serverRuns, serversFromLaunch, startServer, stopServer } from "./dev-servers";

describe("server del progetto", () => {
  it("legge .claude/launch.json e scarta le voci non valide", () => {
    const text = JSON.stringify({
      configurations: [
        { name: "web", runtimeExecutable: "npm", runtimeArgs: ["run", "dev"], port: 3000 },
        { name: "solo url", url: "http://localhost:8080" },
        { name: "a capo", runtimeExecutable: "npm", runtimeArgs: ["run\r\ndel x"] },
        { name: "file", url: "file:///c:/x" },
        null,
      ],
    });
    expect(serversFromLaunch(text)).toEqual([
      { name: "web", argv: ["npm", "run", "dev"], port: 3000, url: null },
      { name: "solo url", argv: [], port: null, url: "http://localhost:8080" },
    ]);
    expect(serversFromLaunch("non json")).toEqual([]);
    expect(serversFromLaunch(null)).toEqual([]);
  });

  it("altrimenti usa lo script dev, col gestore e la porta giusti", () => {
    const pkg = (dev: string) => JSON.stringify({ name: "app", scripts: { dev } });
    expect(serverFromPackage(pkg("next dev"), [])).toEqual([{ name: "app", argv: ["npm", "run", "dev"], port: 3000, url: null }]);
    expect(serverFromPackage(pkg("vite --port 4000"), ["pnpm-lock.yaml"])[0]).toMatchObject({ argv: ["pnpm", "run", "dev"], port: 4000 });
    expect(serverFromPackage(pkg("node server.js"), [])[0].port).toBeNull();
    expect(serverFromPackage('{"scripts":{"build":"x"}}', [])).toEqual([]);
  });

  it("scrive il comando senza lasciar interpretare gli argomenti", () => {
    expect(commandLine(["npm", "run", "dev", "--", "-p", "3100"], true)).toBe("npm.cmd run dev '--' -p 3100");
    expect(commandLine(["npm", "run", "a;b $(x)"], false)).toBe("npm run 'a;b $(x)'");
    expect(commandLine(["C:/Program Files/node.exe", "it's"], true)).toBe("& 'C:/Program Files/node.exe' 'it''s'");
    expect(commandLine(["x", "it's"], false)).toBe("x 'it'\\''s'");
  });

  it("trova l'indirizzo nell'output, anche colorato o a metà", () => {
    expect(localUrl("Local: http://localhost:\x1b[1m5173\x1b[22m/", 3000)).toBe("http://localhost:5173/");
    expect(localUrl("http://localhost:30", 3000)).toBeNull();
    expect(localUrl("http://127.0.0.1:9229/ http://0.0.0.0:3000 ", 3000)).toBe("http://localhost:3000/");
  });

  it("la barra apre indirizzi e cerca parole", () => {
    expect(addressToUrl(" localhost:3000/a ")).toBe("http://localhost:3000/a");
    expect(addressToUrl("example.com")).toBe("example.com");
    expect(addressToUrl("scarpe rosse")).toBe("https://duckduckgo.com/?q=scarpe%20rosse");
  });

  it("avvia, apre una volta sola, segnala l'errore e si spegne", async () => {
    let onData: (id: string, data: string) => void = () => {};
    let onState: (s: { sessions: { id: string; exited: boolean }[] }) => void = () => {};
    const bridge = {
      create: vi.fn(async () => "t1"),
      write: vi.fn(async () => {}),
      close: vi.fn(async () => {}),
      onData: (cb: typeof onData) => ((onData = cb), () => {}),
      onState: (cb: typeof onState) => ((onState = cb), () => {}),
    } as unknown as DesktopTerminalBridge;
    const server = { name: "web", argv: ["npm", "run", "dev"], port: 3000, url: null };
    const ready = vi.fn();
    const start = () => startServer("k", server, bridge, "f", false, ready);

    await start();
    await start();
    expect(bridge.create).toHaveBeenCalledTimes(1);
    expect(bridge.write).toHaveBeenCalledWith("t1", "npm run dev; exit\r");
    onData("altro", "http://localhost:1111/ ");
    onData("t1", "http://localhost:3000/ ");
    onData("t1", "http://localhost:3000/ ");
    expect(ready.mock.calls).toEqual([["http://localhost:3000/"]]);
    stopServer("k");
    expect(bridge.close).toHaveBeenCalledWith("t1");
    expect(serverRuns.get().k).toBeUndefined();

    await start();
    onData("t1", "npm error Missing script");
    onState({ sessions: [{ id: "t1", exited: true }] });
    expect(serverRuns.get().k).toMatchObject({ status: "failed", output: "npm error Missing script" });
  });
});
