"use client";

/**
 * Pagina Crea: chat chiudibile a sinistra, tela infinita a destra.
 * La chat parla con l'assistente (`/api/agent/run`, stesso protocollo SSE di
 * ChatInterface); ogni file creato da un tool arriva come evento `file` e
 * diventa una card sulla tela. Tela e chat restano nel localStorage.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowUp,
  Download,
  Globe,
  Hand,
  ImagePlus,
  LayoutGrid,
  Layers,
  Maximize2,
  Minus,
  MoreHorizontal,
  MousePointer2,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Redo2,
  Square,
  Trash2,
  Undo2,
  Upload,
  X,
} from "@/components/icons";
import MarkdownText from "@/components/MarkdownText";
import PublishDialog from "./PublishDialog";
import DesktopNavButtons from "@/components/DesktopNavButtons";
import { useLanguage } from "@/components/LanguageProvider";
import { createCopy } from "@/lib/i18n/create";
import { t } from "@/lib/i18n/interpolate";
import { hardenHtmlDocument, parseChatFiles } from "@/lib/chat-files";
import {
  arrange,
  focusOn,
  kindFor,
  nextPosition,
  sizeFor,
  zoomAt,
  type BoardItem,
  type BoardView,
} from "@/lib/create/board";

const AGENT_ID = "personal-assistant";
const STORAGE_KEY = "agentcloud_create_v1";
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_HISTORY = 50;

/** Freccia nera con bordo bianco: leggibile su tela chiara e scura. */
const ARROW_CURSOR =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='26' height='26' viewBox='0 0 26 26'%3E%3Cpath d='M5 3.5 21 11.2l-6.9 2-3.3 6.6z' fill='%230B0F1A' stroke='%23FFFFFF' stroke-width='1.6' stroke-linejoin='round'/%3E%3C/svg%3E\") 5 3, default";

type Msg = {
  role: "user" | "assistant";
  content: string;
  /** Titoli dei file finiti sulla tela con questa risposta. */
  added?: string[];
  /** File troncati (fine token o stop): sulla tela, ma da completare. */
  cut?: string[];
  /** File che l'agente sta ancora scrivendo. */
  creating?: string;
  note?: string;
};
type Approval = { token: string; tool: string };
type Tool = "select" | "hand";
type Board = { items: BoardItem[]; past: BoardItem[][]; future: BoardItem[][] };
type Saved = { items: BoardItem[]; messages: Msg[]; view: BoardView };

const newId = () => Math.random().toString(36).slice(2, 10);

/** Solo per scaricare: un blob aperto in una scheda avrebbe l'origine di AgentCloud. */
function toBlobUrl(item: BoardItem): Promise<string> {
  if (item.kind === "image") return fetch(item.content).then((r) => r.blob()).then((b) => URL.createObjectURL(b));
  const type = item.kind === "html" ? "text/html" : item.kind === "svg" ? "image/svg+xml" : "text/plain";
  return Promise.resolve(URL.createObjectURL(new Blob([item.content], { type: `${type};charset=utf-8` })));
}

export default function CreateStudio() {
  const { locale } = useLanguage();
  const copy = createCopy(locale);

  const [chatOpen, setChatOpen] = useState(true);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [approval, setApproval] = useState<Approval | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Elementi e storia in un solo stato: undo/redo restano aggiornamenti puri.
  const [board, setBoard] = useState<Board>({ items: [], past: [], future: [] });
  const items = board.items;
  const [view, setView] = useState<BoardView>({ x: 80, y: 80, zoom: 1 });
  const [tool, setTool] = useState<Tool>("select");
  const [selected, setSelected] = useState<string | null>(null);
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [workOpen, setWorkOpen] = useState(false);
  const [panning, setPanning] = useState(false);
  const [loaded, setLoaded] = useState(false);
  /** Elemento aperto a schermo intero. */
  const [viewing, setViewing] = useState<BoardItem | null>(null);
  /** Sito da pubblicare (finestra "Pubblica" aperta). */
  const [publishing, setPublishing] = useState<BoardItem | null>(null);
  /** Immagini di riferimento non ancora mandate all'agente. */
  const [unsentRefs, setUnsentRefs] = useState<string[]>([]);

  const canvasRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const lastBodyRef = useRef<Record<string, unknown> | null>(null);
  const importRef = useRef<HTMLInputElement>(null);
  const refsRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // ── Persistenza ───────────────────────────────────────────────────────
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as Partial<Saved>;
        // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage esiste solo dopo il mount
        if (Array.isArray(saved.items)) setBoard({ items: saved.items, past: [], future: [] });
        if (Array.isArray(saved.messages)) setMessages(saved.messages);
        if (saved.view && typeof saved.view.zoom === "number") setView(saved.view);
      }
    } catch {
      /* dati corrotti: si riparte da una tela vuota */
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, messages, view } satisfies Saved));
    } catch {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- errore di un sistema esterno (quota del browser)
      setError(copy.storageFull);
    }
  }, [items, messages, view, loaded, copy.storageFull]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [messages, busy]);

  // ── Storia (undo/redo) ────────────────────────────────────────────────
  /** Applica una modifica alla tela salvando lo stato precedente. */
  const commit = useCallback((update: (prev: BoardItem[]) => BoardItem[]) => {
    setBoard((b) => {
      const next = update(b.items);
      if (next === b.items) return b;
      return { items: next, past: [...b.past.slice(-(MAX_HISTORY - 1)), b.items], future: [] };
    });
  }, []);

  const undo = useCallback(() => {
    setBoard((b) =>
      b.past.length ? { items: b.past[b.past.length - 1], past: b.past.slice(0, -1), future: [b.items, ...b.future] } : b,
    );
  }, []);

  const redo = useCallback(() => {
    setBoard((b) => (b.future.length ? { items: b.future[0], past: [...b.past, b.items], future: b.future.slice(1) } : b));
  }, []);

  /** Aggiunge (o aggiorna, se l'agente riscrive lo stesso file) un elemento. */
  const upsertItem = useCallback(
    (data: Omit<BoardItem, "x" | "y" | "w" | "h">) => {
      commit((prev) => {
        const existing = prev.find((i) => i.id === data.id);
        if (existing) return prev.map((i) => (i.id === data.id ? { ...i, ...data } : i));
        return [...prev, { ...data, ...nextPosition(prev), ...sizeFor(data.kind) }];
      });
    },
    [commit],
  );

  const removeItem = useCallback(
    (id: string) => {
      commit((prev) => prev.filter((i) => i.id !== id));
      setSelected((s) => (s === id ? null : s));
      setMenuFor(null);
    },
    [commit],
  );

  const focusItem = useCallback(
    (item: BoardItem) => {
      const el = canvasRef.current;
      if (!el) return;
      setView(focusOn(item, el.clientWidth, el.clientHeight, view.zoom));
      setSelected(item.id);
      setWorkOpen(false);
    },
    [view.zoom],
  );

  const zoomBy = (factor: number) => {
    const el = canvasRef.current;
    if (!el) return;
    setView((v) => zoomAt(v, v.zoom * factor, el.clientWidth / 2, el.clientHeight / 2));
  };

  // ── Tastiera ──────────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, [contenteditable='true']")) return;
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if (mod && e.key.toLowerCase() === "y") {
        e.preventDefault();
        redo();
      } else if (!mod && e.key.toLowerCase() === "v") setTool("select");
      else if (!mod && e.key.toLowerCase() === "h") setTool("hand");
      else if ((e.key === "Delete" || e.key === "Backspace") && selected) {
        e.preventDefault();
        removeItem(selected);
      } else if (e.key === "Escape") {
        setViewing(null);
        setSelected(null);
        setMenuFor(null);
        setWorkOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [undo, redo, removeItem, selected]);

  // Rotella: pan; Ctrl/⌘ (o pinch sul trackpad) zoom attorno al cursore.
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) {
        const rect = el.getBoundingClientRect();
        const factor = Math.exp(-e.deltaY * 0.01);
        setView((v) => zoomAt(v, v.zoom * factor, e.clientX - rect.left, e.clientY - rect.top));
      } else {
        setView((v) => ({ ...v, x: v.x - e.deltaX, y: v.y - e.deltaY }));
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  // ── Trascinamento: pan della tela o spostamento di una card ──────────
  const startPan = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.button !== 1) return;
    setSelected(null);
    setMenuFor(null);
    setWorkOpen(false);
    const startX = e.clientX;
    const startY = e.clientY;
    const origin = view;
    setPanning(true);
    const move = (ev: PointerEvent) =>
      setView({ ...origin, x: origin.x + ev.clientX - startX, y: origin.y + ev.clientY - startY });
    const up = () => {
      setPanning(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const startDrag = (e: React.PointerEvent, item: BoardItem) => {
    // Con la mano (o un tasto diverso dal sinistro) l'evento sale alla tela, che fa il pan.
    if (tool === "hand" || e.button !== 0) return;
    e.stopPropagation();
    setSelected(item.id);
    setMenuFor(null);
    const startX = e.clientX;
    const startY = e.clientY;
    const zoom = view.zoom;
    let started = false;
    const move = (ev: PointerEvent) => {
      const dx = (ev.clientX - startX) / zoom;
      const dy = (ev.clientY - startY) / zoom;
      // La prima mossa salva lo stato per l'undo: un clic semplice non sporca la storia.
      const first = !started;
      started = true;
      setBoard((b) => {
        const moved = b.items.map((i) => (i.id === item.id ? { ...i, x: item.x + dx, y: item.y + dy } : i));
        return first
          ? { items: moved, past: [...b.past.slice(-(MAX_HISTORY - 1)), b.items], future: [] }
          : { ...b, items: moved };
      });
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  // ── File dal computer ────────────────────────────────────────────────
  const readFiles = async (files: FileList | null, asReference: boolean) => {
    if (!files) return;
    for (const file of Array.from(files)) {
      if (file.size > MAX_FILE_BYTES) {
        setError(copy.tooLarge);
        continue;
      }
      const kind = file.type.startsWith("image/") && file.type !== "image/svg+xml" ? "image" : kindFor(file.name);
      const content =
        kind === "image"
          ? await new Promise<string>((resolve, reject) => {
              const r = new FileReader();
              r.onload = () => resolve(String(r.result));
              r.onerror = () => reject(r.error);
              r.readAsDataURL(file);
            })
          : await file.text();
      const id = newId();
      upsertItem({
        id,
        kind,
        title: asReference ? `${copy.reference} · ${file.name}` : file.name,
        content,
        filename: file.name,
      });
      if (asReference && kind === "image") setUnsentRefs((r) => [...r, id]);
    }
  };

  // ── Chat ──────────────────────────────────────────────────────────────
  const stream = async (body: Record<string, unknown>) => {
    lastBodyRef.current = body;
    setBusy(true);
    setError(null);
    setApproval(null);
    const controller = new AbortController();
    abortRef.current = controller;
    let text = "";
    let shown = "";
    let creating: string | undefined;
    const added: string[] = [];
    const cut: string[] = [];
    const placed = new Set<string>();
    // La risposta vive nell'ultimo messaggio "assistant", creato al primo token.
    const patch = () =>
      setMessages((prev) => {
        const last = prev[prev.length - 1];
        const msg: Msg = { role: "assistant", content: shown, added: [...added], cut: [...cut], creating };
        return last?.role === "assistant" ? [...prev.slice(0, -1), msg] : [...prev, msg];
      });
    const place = (id: string, data: Omit<BoardItem, "x" | "y" | "w" | "h" | "id">, truncated = false) => {
      if (placed.has(id)) return;
      placed.add(id);
      upsertItem({ id, ...data });
      added.push(data.title);
      if (truncated) cut.push(data.title);
    };
    // I file scritti nel testo (<agentcloud_file>) vanno sulla tela quando il
    // blocco si chiude; a fine stream anche quelli rimasti aperti (troncati).
    let lastParse = 0;
    const syncText = (final: boolean) => {
      if (!text.includes("<agentcloud_file")) {
        shown = text;
        return patch();
      }
      const now = Date.now();
      if (!final && now - lastParse < 300) return;
      lastParse = now;
      const parsed = parseChatFiles(text);
      shown = parsed.text;
      creating = undefined;
      for (const f of parsed.files) {
        if (f.status === "streaming" && !final) {
          creating = f.title || f.name;
          continue;
        }
        place(
          `ai-${f.id}`,
          { kind: kindFor(f.name, f.type), title: f.title || f.name, content: f.content, filename: f.name },
          f.status !== "ready",
        );
      }
      patch();
    };
    try {
      const res = await fetch("/api/agent/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const data = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error || copy.genericError);
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          let evt: Record<string, unknown>;
          try {
            evt = JSON.parse(line.slice(6));
          } catch {
            continue;
          }
          if (evt.type === "text" && typeof evt.content === "string") {
            text += evt.content;
            syncText(false);
          } else if (evt.type === "file" && typeof evt.content === "string") {
            const filename = typeof evt.filename === "string" && evt.filename ? evt.filename : "file.txt";
            const art = (evt.artifact ?? {}) as { id?: unknown; fileType?: unknown; title?: unknown };
            const title = typeof art.title === "string" && art.title ? art.title : filename;
            // Stesso artifact/file = stessa card: le modifiche dell'agente la aggiornano.
            place(`ai-${String(art.id ?? filename)}`, {
              kind: kindFor(filename, typeof art.fileType === "string" ? art.fileType : undefined),
              title,
              content: evt.content,
              filename,
            });
            patch();
          } else if (evt.type === "tool_confirm" && typeof evt.token === "string") {
            setApproval({ token: evt.token, tool: String(evt.toolName ?? "tool") });
          } else if (evt.type === "error") {
            setError(typeof evt.message === "string" ? evt.message : copy.genericError);
          }
        }
      }
    } catch (err) {
      if (!controller.signal.aborted) setError(err instanceof Error ? err.message : copy.genericError);
    } finally {
      if (text) syncText(true);
      setBusy(false);
      abortRef.current = null;
    }
  };

  const send = (raw: string) => {
    const content = raw.trim();
    if (!content || busy) return;
    const refs = items.filter((i) => unsentRefs.includes(i.id) && i.kind === "image").slice(-3);
    const focused = items.find((i) => i.id === selected && i.kind !== "image");
    const notes = [
      refs.length ? t(copy.refsAttached, { n: refs.length }) : "",
      focused ? t(copy.editing, { name: focused.title }) : "",
    ].filter(Boolean);
    const next: Msg[] = [...messages, { role: "user", content, note: notes.join(" · ") || undefined }];
    setMessages(next);
    setInput("");
    setUnsentRefs([]);

    const history = next.map((m) => ({ role: m.role, content: m.content }));
    if (refs.length) {
      // Ultimo messaggio come blocchi vision, come fa la chat principale.
      history[history.length - 1] = {
        role: "user",
        content: [
          { type: "text", text: content },
          ...refs.map((r) => {
            const [meta, data] = r.content.split(",");
            const media = meta.match(/data:(.*?);base64/)?.[1] ?? "image/png";
            return { type: "image", source: { type: "base64", media_type: media, data } };
          }),
        ],
      } as unknown as (typeof history)[number];
    }
    void stream({
      agentId: AGENT_ID,
      createMode: true,
      messages: history,
      ...(focused ? { files: { [focused.filename]: focused.content } } : {}),
    });
  };

  const answerApproval = (ok: boolean) => {
    const body = lastBodyRef.current;
    const pending = approval;
    setApproval(null);
    if (ok && body && pending) void stream({ ...body, approval: { token: pending.token } });
  };

  // ── Azioni sulle card ────────────────────────────────────────────────

  const downloadItem = async (item: BoardItem) => {
    const url = await toBlobUrl(item);
    const a = document.createElement("a");
    a.href = url;
    a.download = item.filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    setMenuFor(null);
  };

  // Fuori dalla storia: annullare non ritira il sito, quindi non deve perdere il nome.
  const markPublished = (id: string, slug: string) =>
    setBoard((b) => ({ ...b, items: b.items.map((i) => (i.id === id ? { ...i, publishedSlug: slug } : i)) }));

  const zoomPct = Math.round(view.zoom * 100);
  const dot = 22 * view.zoom;

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[var(--bg)] text-[var(--txt)]">
      {/* ── Chat ─────────────────────────────────────────────────────── */}
      {chatOpen && (
        <aside className="relative z-20 flex w-full shrink-0 flex-col border-r border-[var(--line)] bg-[var(--card)] sm:w-[380px]">
          <header className="flex h-14 items-center gap-3 border-b border-[var(--line)] px-4">
            <DesktopNavButtons />
            <Link href="/dashboard" className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-[var(--accent-from)]">
              <img src="/agentcloud-transparent.png" alt="AgentCloud" className="h-7 w-7 object-contain" />
            </Link>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{copy.agentName}</p>
            </div>
            <IconButton label={copy.closeChat} onClick={() => setChatOpen(false)}>
              <PanelLeftClose className="h-4 w-4" />
            </IconButton>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-5" aria-live="polite">
            {messages.length === 0 ? (
              <div className="flex h-full flex-col justify-end gap-4 pb-2">
                <div>
                  <h1 className="text-2xl font-semibold tracking-tight">{copy.greeting}</h1>
                  <p className="mt-1.5 text-sm text-[var(--muted)]">{copy.greetingSub}</p>
                </div>
                <div className="flex flex-col items-start gap-2">
                  {copy.suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => send(s)}
                      className="rounded-full border border-[var(--line)] px-3.5 py-1.5 text-left text-[13px] text-[var(--muted)] transition-colors hover:border-[var(--accent-from)] hover:text-[var(--txt)] focus-visible:outline-2 focus-visible:outline-[var(--accent-from)]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((m, i) =>
                m.role === "user" ? (
                  <div key={i} className="ml-8 flex flex-col items-end gap-1">
                    <p className="rounded-2xl rounded-br-md bg-[var(--accent-from)] px-3.5 py-2 text-sm text-[#FFFFFF]">{m.content}</p>
                    {m.note && <p className="text-[11px] text-[var(--muted)]">{m.note}</p>}
                  </div>
                ) : (
                  <div key={i} className="space-y-2 text-sm leading-relaxed">
                    {m.content && <MarkdownText text={m.content} />}
                    {m.added?.map((title) => (
                      <button
                        key={title}
                        type="button"
                        onClick={() => {
                          const item = items.find((it) => it.title === title);
                          if (item) focusItem(item);
                        }}
                        className="flex w-full items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-2 text-left text-[13px] transition-colors hover:border-[var(--accent-from)] focus-visible:outline-2 focus-visible:outline-[var(--accent-from)]"
                      >
                        <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent-from)]" />
                        <span className="min-w-0 flex-1 truncate">{title}</span>
                        <span className={`shrink-0 text-[11px] ${m.cut?.includes(title) ? "text-amber-500" : "text-[var(--muted)]"}`}>
                          {m.cut?.includes(title) ? copy.incomplete : copy.addedToCanvas}
                        </span>
                      </button>
                    ))}
                    {m.creating && (
                      <p className="flex items-center gap-2 rounded-xl border border-dashed border-[var(--line-strong)] px-3 py-2 text-[13px] text-[var(--muted)]">
                        <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-[var(--accent-from)]" />
                        {t(copy.creatingFile, { name: m.creating })}
                      </p>
                    )}
                  </div>
                ),
              )
            )}
            {busy && <p className="animate-pulse text-sm text-[var(--muted)]">{copy.thinking}</p>}
            {approval && (
              <div className="rounded-xl border border-[var(--line)] bg-[var(--bg)] p-3 text-sm">
                <p>{t(copy.confirmTitle, { tool: approval.tool })}</p>
                <div className="mt-2.5 flex gap-2">
                  <button type="button" onClick={() => answerApproval(true)} className="rounded-lg bg-[var(--accent-from)] px-3 py-1.5 text-[13px] font-medium text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-from)]">
                    {copy.confirm}
                  </button>
                  <button type="button" onClick={() => answerApproval(false)} className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-[13px] focus-visible:outline-2 focus-visible:outline-[var(--accent-from)]">
                    {copy.cancel}
                  </button>
                </div>
              </div>
            )}
            {error && <p role="alert" className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-500">{error}</p>}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="p-3"
          >
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-2 transition-colors focus-within:border-[var(--accent-from)]">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    send(input);
                  }
                }}
                rows={2}
                placeholder={copy.placeholder}
                aria-label={copy.placeholder}
                className="block max-h-40 w-full resize-none bg-transparent px-2 py-1 text-sm outline-none placeholder:text-[var(--muted)] focus:outline-none focus-visible:outline-none"
              />
              <div className="flex items-center justify-between pt-1">
                <IconButton label={copy.references} onClick={() => refsRef.current?.click()}>
                  <ImagePlus className="h-4 w-4" />
                </IconButton>
                {busy ? (
                  <button type="button" onClick={() => abortRef.current?.abort()} aria-label={copy.stop} className="grid h-8 w-8 place-items-center rounded-full bg-[var(--txt)] text-[var(--bg)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-from)]">
                    <Square className="h-3 w-3 fill-current" />
                  </button>
                ) : (
                  <button type="submit" disabled={!input.trim()} aria-label={copy.send} className="grid h-8 w-8 place-items-center rounded-full bg-[var(--accent-from)] text-[#FFFFFF] transition-opacity disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-from)]">
                    <ArrowUp className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </form>
        </aside>
      )}

      {/* ── Tela ─────────────────────────────────────────────────────── */}
      <section className={`relative min-w-0 flex-1 ${chatOpen ? "hidden sm:block" : ""}`}>
        <div
          ref={canvasRef}
          onPointerDown={startPan}
          className="absolute inset-0 touch-none select-none overflow-hidden"
          style={{
            cursor: panning ? "grabbing" : tool === "hand" ? "grab" : ARROW_CURSOR,
            backgroundColor: "var(--bg-2)",
            backgroundImage: "radial-gradient(circle, var(--line-strong) 1px, transparent 1.2px)",
            backgroundSize: `${dot}px ${dot}px`,
            backgroundPosition: `${view.x}px ${view.y}px`,
          }}
        >
          <div className="absolute left-0 top-0 origin-top-left" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.zoom})` }}>
            {items.map((item) => (
              <Card
                key={item.id}
                item={item}
                copy={copy}
                selected={selected === item.id}
                menuOpen={menuFor === item.id}
                cursor={tool === "hand" ? (panning ? "grabbing" : "grab") : ARROW_CURSOR}
                onPointerDown={(e) => startDrag(e, item)}
                onMenu={() => setMenuFor((m) => (m === item.id ? null : item.id))}
                onOpen={() => setViewing(item)}
                onDownload={() => void downloadItem(item)}
                onPublish={item.kind === "html" ? () => { setPublishing(item); setMenuFor(null); } : undefined}
                onRemove={() => removeItem(item.id)}
              />
            ))}
          </div>

          {loaded && items.length === 0 && (
            <div className="pointer-events-none absolute inset-0 grid place-items-center">
              <div className="text-center">
                <p className="text-base font-medium">{copy.emptyCanvas}</p>
                <p className="mt-1 text-sm text-[var(--muted)]">{copy.emptyCanvasSub}</p>
              </div>
            </div>
          )}
        </div>

        {/* Barra in alto */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-2 p-3">
          {!chatOpen && (
            <Floating>
              <DesktopNavButtons />
              <IconButton label={copy.openChat} onClick={() => setChatOpen(true)}>
                <PanelLeftOpen className="h-4 w-4" />
              </IconButton>
            </Floating>
          )}
          <p className="pointer-events-auto px-2 text-sm font-semibold">{copy.title}</p>
          <div className="flex-1" />
          <Floating>
            <TextButton onClick={() => importRef.current?.click()}>
              <Upload className="h-4 w-4" />
              {copy.importLabel}
            </TextButton>
            <div className="relative">
              <TextButton onClick={() => setWorkOpen((o) => !o)} expanded={workOpen}>
                <Layers className="h-4 w-4" />
                {copy.yourWork}
                <span className="rounded-full bg-[var(--surface-tint-soft)] px-1.5 text-[11px] tabular-nums">{items.length}</span>
              </TextButton>
              {workOpen && (
                <ul className="absolute right-0 top-11 z-30 max-h-80 w-72 overflow-y-auto rounded-2xl border border-[var(--line)] bg-[var(--card)] p-1.5 shadow-2xl">
                  {items.length === 0 && <li className="px-3 py-2 text-sm text-[var(--muted)]">{copy.emptyWork}</li>}
                  {items.map((item) => (
                    <li key={item.id}>
                      <button type="button" onClick={() => focusItem(item)} className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-[var(--surface-tint)] focus-visible:outline-2 focus-visible:outline-[var(--accent-from)]">
                        <span className="min-w-0 flex-1 truncate">{item.title}</span>
                        <KindTag label={copy.kinds[item.kind]} />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Floating>
        </div>

        {/* Barra strumenti in basso */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center px-3">
          <Floating>
            <ToolButton label={copy.select} active={tool === "select"} onClick={() => setTool("select")}>
              <MousePointer2 className="h-4 w-4" />
            </ToolButton>
            <ToolButton label={copy.hand} active={tool === "hand"} onClick={() => setTool("hand")}>
              <Hand className="h-4 w-4" />
            </ToolButton>
            <Divider />
            <TextButton onClick={() => refsRef.current?.click()}>
              <ImagePlus className="h-4 w-4" />
              <span className="hidden md:inline">{copy.references}</span>
            </TextButton>
            <TextButton onClick={() => commit((prev) => (prev.length ? arrange(prev) : prev))}>
              <LayoutGrid className="h-4 w-4" />
              <span className="hidden md:inline">{copy.arrange}</span>
            </TextButton>
            <Divider />
            <IconButton label={copy.undo} onClick={undo} disabled={!board.past.length}>
              <Undo2 className="h-4 w-4" />
            </IconButton>
            <IconButton label={copy.redo} onClick={redo} disabled={!board.future.length}>
              <Redo2 className="h-4 w-4" />
            </IconButton>
            <Divider />
            <IconButton label={copy.zoomOut} onClick={() => zoomBy(1 / 1.2)}>
              <Minus className="h-4 w-4" />
            </IconButton>
            <button
              type="button"
              onClick={() => {
                const el = canvasRef.current;
                if (el) setView((v) => zoomAt(v, 1, el.clientWidth / 2, el.clientHeight / 2));
              }}
              aria-label={copy.resetZoom}
              title={copy.resetZoom}
              className="w-12 rounded-lg py-1.5 text-center text-[13px] tabular-nums hover:bg-[var(--surface-tint)] focus-visible:outline-2 focus-visible:outline-[var(--accent-from)]"
            >
              {zoomPct}%
            </button>
            <IconButton label={copy.zoomIn} onClick={() => zoomBy(1.2)}>
              <Plus className="h-4 w-4" />
            </IconButton>
          </Floating>
        </div>
      </section>

      {viewing && (
        <Viewer
          item={viewing}
          copy={copy}
          onClose={() => setViewing(null)}
          onDownload={() => void downloadItem(viewing)}
          onPublish={viewing.kind === "html" ? () => setPublishing(items.find((i) => i.id === viewing.id) ?? viewing) : undefined}
        />
      )}

      {publishing && (
        <PublishDialog
          item={publishing}
          copy={copy}
          onClose={() => setPublishing(null)}
          onPublished={(slug) => markPublished(publishing.id, slug)}
        />
      )}

      <input ref={importRef} type="file" multiple hidden accept=".html,.htm,.md,.markdown,.txt,.svg,.csv,.json,image/*" onChange={(e) => { void readFiles(e.target.files, false); e.target.value = ""; }} />
      <input ref={refsRef} type="file" multiple hidden accept="image/png,image/jpeg,image/webp,image/gif" onChange={(e) => { void readFiles(e.target.files, true); e.target.value = ""; }} />
    </div>
  );
}

// ── Card sulla tela ──────────────────────────────────────────────────────
function Card({
  item,
  copy,
  selected,
  menuOpen,
  cursor,
  onPointerDown,
  onMenu,
  onOpen,
  onDownload,
  onPublish,
  onRemove,
}: {
  item: BoardItem;
  copy: ReturnType<typeof createCopy>;
  selected: boolean;
  menuOpen: boolean;
  cursor: string;
  onPointerDown: (e: React.PointerEvent) => void;
  onMenu: () => void;
  onOpen: () => void;
  onDownload: () => void;
  onPublish?: () => void;
  onRemove: () => void;
}) {
  // I bottoni non devono avviare il trascinamento della card.
  const stop = (e: React.PointerEvent) => e.stopPropagation();
  return (
    <div className="absolute" style={{ left: item.x, top: item.y, width: item.w }} onPointerDown={onPointerDown}>
      <div className="mb-2 flex items-center gap-2 px-1" style={{ cursor }}>
        <span className="min-w-0 truncate text-[13px] font-medium">{item.title}</span>
        <KindTag label={copy.kinds[item.kind]} />
        <div className="relative ml-auto" onPointerDown={stop}>
          <button type="button" onClick={onMenu} aria-label={copy.more} aria-expanded={menuOpen} className="grid h-7 w-7 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-tint-soft)] hover:text-[var(--txt)] focus-visible:outline-2 focus-visible:outline-[var(--accent-from)]">
            <MoreHorizontal className="h-4 w-4" />
          </button>
          {menuOpen && (
            <div className="absolute right-0 top-8 z-10 w-40 rounded-xl border border-[var(--line)] bg-[var(--card)] p-1 shadow-2xl">
              {onPublish && (
                <MenuItem onClick={onPublish}>
                  <Globe className="h-4 w-4" />
                  {copy.publish.action}
                </MenuItem>
              )}
              <MenuItem onClick={onDownload}>
                <Download className="h-4 w-4" />
                {copy.download}
              </MenuItem>
              <MenuItem onClick={onRemove} danger>
                <Trash2 className="h-4 w-4" />
                {copy.remove}
              </MenuItem>
            </div>
          )}
        </div>
      </div>
      <div
        className={`relative overflow-hidden rounded-2xl border bg-[var(--card)] shadow-[0_18px_50px_-20px_rgba(0,0,0,0.45)] transition-[box-shadow,border-color] ${
          selected ? "border-[var(--accent-from)] ring-4 ring-[var(--accent-from)]/20" : "border-[var(--line)]"
        }`}
        style={{ height: item.h, cursor }}
      >
        <Preview item={item} />
        <div className="absolute bottom-3 right-3" onPointerDown={stop}>
          <button type="button" onClick={onOpen} className="flex items-center gap-1.5 rounded-full bg-[#0B0F1A] px-3.5 py-1.5 text-[12px] font-medium text-[#FFFFFF] shadow-lg ring-1 ring-[#FFFFFF]/15 transition-transform hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-from)]">
            {copy.open}
            <Maximize2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}

/** "Apri": anteprima a schermo intero, sempre in iframe isolato per l'HTML. */
function Viewer({
  item,
  copy,
  onClose,
  onDownload,
  onPublish,
}: {
  item: BoardItem;
  copy: ReturnType<typeof createCopy>;
  onClose: () => void;
  onDownload: () => void;
  onPublish?: () => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => closeRef.current?.focus(), []);
  return (
    <div role="dialog" aria-modal="true" aria-label={item.title} className="fixed inset-0 z-50 flex flex-col bg-[var(--bg)]">
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-[var(--line)] px-4">
        <span className="min-w-0 truncate text-sm font-semibold">{item.title}</span>
        <KindTag label={copy.kinds[item.kind]} />
        <div className="flex-1" />
        {onPublish && (
          <TextButton onClick={onPublish}>
            <Globe className="h-4 w-4" />
            {copy.publish.action}
          </TextButton>
        )}
        <TextButton onClick={onDownload}>
          <Download className="h-4 w-4" />
          {copy.download}
        </TextButton>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={copy.close}
          title={copy.close}
          className={`grid h-8 w-8 place-items-center rounded-lg text-[var(--muted)] hover:bg-[var(--surface-tint)] hover:text-[var(--txt)] ${focusRing}`}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-auto">
        {item.kind === "html" ? (
          <iframe title={item.title} srcDoc={hardenHtmlDocument(item.content)} sandbox="allow-scripts" className="h-full w-full border-0 bg-[#FFFFFF]" />
        ) : item.kind === "image" || item.kind === "svg" ? (
          <div className="grid min-h-full place-items-center bg-[#FFFFFF] p-8">
            {/* eslint-disable-next-line @next/next/no-img-element -- data URL locale, niente ottimizzazione possibile */}
            <img
              src={item.kind === "image" ? item.content : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(item.content)}`}
              alt={item.title}
              className="max-h-[85vh] max-w-full object-contain"
            />
          </div>
        ) : item.kind === "markdown" ? (
          <article className="mx-auto max-w-3xl px-6 py-10 text-[15px] leading-relaxed">
            <MarkdownText text={item.content} />
          </article>
        ) : (
          <pre className="mx-auto max-w-5xl whitespace-pre-wrap break-words px-6 py-8 font-mono text-[13px] leading-relaxed">{item.content}</pre>
        )}
      </div>
    </div>
  );
}

const PAGE_WIDTH = 1280;

function Preview({ item }: { item: BoardItem }) {
  if (item.kind === "html") {
    // Pagina renderizzata a 1280px e ridotta: sembra una miniatura del sito.
    const scale = item.w / PAGE_WIDTH;
    return (
      <iframe
        title={item.title}
        srcDoc={hardenHtmlDocument(item.content)}
        sandbox="allow-scripts"
        tabIndex={-1}
        className="pointer-events-none origin-top-left border-0 bg-[#FFFFFF]"
        style={{ width: PAGE_WIDTH, height: item.h / scale, transform: `scale(${scale})` }}
      />
    );
  }
  if (item.kind === "image" || item.kind === "svg") {
    const src = item.kind === "image" ? item.content : `data:image/svg+xml;charset=utf-8,${encodeURIComponent(item.content)}`;
    return (
      <div className="grid h-full place-items-center bg-[#FFFFFF] p-4">
        <img src={src} alt={item.title} draggable={false} className="max-h-full max-w-full object-contain" />
      </div>
    );
  }
  if (item.kind === "markdown") {
    return (
      <div className="pointer-events-none h-full overflow-hidden p-5 text-[13px] leading-relaxed">
        <MarkdownText text={item.content.slice(0, 4000)} />
      </div>
    );
  }
  return (
    <pre className="h-full overflow-hidden whitespace-pre-wrap break-words p-5 font-mono text-[12px] leading-relaxed text-[var(--muted)]">
      {item.content.slice(0, 4000)}
    </pre>
  );
}

// ── Piccoli pezzi di UI ──────────────────────────────────────────────────
function Floating({ children }: { children: React.ReactNode }) {
  return (
    <div className="pointer-events-auto flex items-center gap-0.5 rounded-2xl border border-[var(--line)] bg-[var(--card)]/90 p-1 shadow-[0_10px_30px_-12px_rgba(0,0,0,0.5)] backdrop-blur-md">
      {children}
    </div>
  );
}

function Divider() {
  return <span aria-hidden className="mx-1 h-5 w-px bg-[var(--line)]" />;
}

function KindTag({ label }: { label: string }) {
  return (
    <span className="shrink-0 rounded-md bg-[var(--accent-from)]/12 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[var(--accent-from)]">
      {label}
    </span>
  );
}

const focusRing = "focus-visible:outline-2 focus-visible:outline-[var(--accent-from)]";

function IconButton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} title={label} className={`grid h-8 w-8 place-items-center rounded-lg text-[var(--muted)] transition-colors hover:bg-[var(--surface-tint)] hover:text-[var(--txt)] disabled:pointer-events-none disabled:opacity-30 ${focusRing}`}>
      {children}
    </button>
  );
}

function ToolButton({ label, active, onClick, children }: { label: string; active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={`grid h-8 w-8 place-items-center rounded-lg transition-colors ${active ? "bg-[var(--accent-from)] text-[#FFFFFF]" : "text-[var(--muted)] hover:bg-[var(--surface-tint)] hover:text-[var(--txt)]"} ${focusRing}`}
    >
      {children}
    </button>
  );
}

function TextButton({ onClick, expanded, children }: { onClick: () => void; expanded?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-expanded={expanded} className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-[var(--muted)] transition-colors hover:bg-[var(--surface-tint)] hover:text-[var(--txt)] ${focusRing}`}>
      {children}
    </button>
  );
}

function MenuItem({ onClick, danger, children }: { onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[13px] hover:bg-[var(--surface-tint)] ${danger ? "text-red-500" : ""} ${focusRing}`}>
      {children}
    </button>
  );
}
