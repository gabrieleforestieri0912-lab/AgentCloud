"use client";

import { useMemo, useState } from "react";
import ArtifactHeader, { type EditMode } from "./ArtifactHeader";
import ArtifactToolbar, { type ArtifactInsert } from "./ArtifactToolbar";

const INITIAL = `# Prompt di trasformazione

Alla linea "INIZIO PROMPT" nel tuo agente di sviluppo (Claude Code), con il repository aperto.

Destructor Simulator è un sandbox voxel in JavaScript con Three.js. Trasformalo in un software professionale per aziende.
`;

function today() {
  return new Date().toLocaleDateString("it-IT", { day: "numeric", month: "long", year: "numeric" });
}

export default function ArtifactEditor() {
  const [title, setTitle] = useState("Prompt di trasformazione: da Destructor Simulator a software professionale (TypeScript)");
  const [content, setContent] = useState(INITIAL);
  const [mode, setMode] = useState<EditMode>("editing");
  const [pinned, setPinned] = useState(false);
  const [wide, setWide] = useState(false);
  const [status, setStatus] = useState("");

  const stats = useMemo(() => {
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    return { words, chars: content.length };
  }, [content]);

  const flash = (msg: string) => {
    setStatus(msg);
    setTimeout(() => setStatus(""), 2000);
  };

  const insert = (kind: ArtifactInsert) => {
    const snippets: Record<Exclude<ArtifactInsert, "wide">, string> = {
      bulleted: "\n- Primo punto\n- Secondo punto\n",
      numbered: "\n1. Primo passo\n2. Secondo passo\n",
      quote: "\n> Citazione\n",
      code: "\n```ts\nconst esempio = true;\n```\n",
      divider: "\n---\n",
      toc: "\n## Sommario\n\n- Sezione 1\n- Sezione 2\n",
      date: `\n${today()}\n`,
    };
    if (kind === "wide") {
      setWide((v) => !v);
      flash(wide ? "Larghezza normale" : "Pagina allargata");
      return;
    }
    setContent((c) => c + snippets[kind]);
  };

  const onExport = () => {
    const blob = new Blob([content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${title.slice(0, 60) || "artefatto"}.md`;
    a.click();
    URL.revokeObjectURL(url);
    flash("Esportato");
  };

  const onShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      flash("Link copiato");
    } catch {
      flash("Impossibile copiare il link");
    }
  };

  return (
    <div className={`mx-auto ${wide ? "max-w-6xl" : "max-w-3xl"} p-6 transition-[max-width] duration-300`}>
      <div className="overflow-hidden rounded-2xl border border-line-hair surface-raised shadow-2xl shadow-black/30">
        <ArtifactHeader
          title={title}
          mode={mode}
          onModeChange={setMode}
          actions={{
            onComments: () => flash("Nessun commento"),
            onHistory: () => flash("Cronologia: 1 versione"),
            onShare,
            onExport,
            onPin: () => {
              setPinned((v) => !v);
              flash(pinned ? "Non più fissato" : "Fissato");
            },
            onRename: () => {
              const next = window.prompt("Nuovo titolo", title);
              if (next?.trim()) setTitle(next.trim());
            },
            onDuplicate: () => {
              setContent((c) => `${c}\n\n---\n\n${c}`);
              flash("Duplicato");
            },
            onMove: () => flash("Sposta in… (seleziona un progetto)"),
            onRefresh: () => flash("Aggiornato"),
            onPermissions: () => flash("Autorizzazioni: sola lettura per il team"),
            onCloseTab: () => flash("Scheda chiusa"),
            onDelete: () => {
              setContent("");
              flash("Contenuto eliminato");
            },
            onNew: () => {
              setContent("");
              flash("Nuovo artefatto");
            },
            onExpand: () => {
              setWide((v) => !v);
              flash(wide ? "Vista normale" : "Vista espansa");
            },
            onPanel: () => flash("Pannello laterale"),
          }}
        />

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          spellCheck={false}
          aria-label="Contenuto artefatto"
          className={`block w-full resize-none bg-[var(--surface)] px-10 py-12 text-[var(--ink)] outline-none ${
            wide ? "min-h-[560px]" : "min-h-[420px]"
          }`}
        />

        <div className="flex items-center justify-between border-t border-line-hair surface-glass-70 px-4 py-2 backdrop-blur-xl">
          <div className="flex items-center gap-3">
            <ArtifactToolbar
              words={stats.words}
              chars={stats.chars}
              onInsert={insert}
              onText={() => insert("date")}
              onTable={() => setContent((c) => `${c}\n\n| Colonna | Valore |\n| --- | --- |\n| | |\n`)}
              onImage={() => setContent((c) => `${c}\n\n![descrizione](url)\n`)}
              onChecklist={() => setContent((c) => `${c}\n\n- [ ] Attività\n`)}
              onTask={() => insert("bulleted")}
              onChat={() => flash("Chat sull'artefatto")}
            />
            {status && <span className="text-xs text-[var(--ink-faint)]">{status}</span>}
          </div>
          <span className="text-[11px] text-[var(--ink-faint)]">{pinned ? "Fissato" : ""}</span>
        </div>
      </div>
    </div>
  );
}