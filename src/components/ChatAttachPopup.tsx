"use client";

/**
 * Popup "Carica o aggiungi file": la voce del menu "+" apre QUESTO pannello
 * invece del file picker nativo. Tre sezioni:
 *
 *  - Dal computer → il solito `<input type="file">` (l'unico modo di aprire
 *    la scelta file del sistema);
 *  - File e artefatti recenti → gli ultimi artefatti generati nella chat,
 *    passati da ChatInterface (già in memoria, nessuna richiesta);
 *  - Google Drive → i documenti reali dell'account collegato, caricati una
 *    sola volta all'apertura del popup.
 *
 * Il pannello vive dentro ChatPlusMenu (stesso ancoraggio e stesso gestore
 * Esc/click-fuori del menu "+").
 */

import { useEffect, useState } from "react";
import { FileText, Upload } from "lucide-react";
import BrandLogo from "./BrandLogo";

export type AttachPopupLabels = {
  computer: string;
  recent: string;
  drive: string;
  driveConnect: string;
  driveEmpty: string;
  driveError: string;
};

export type RecentAttachFile = { slug: string; name: string; content: string };

type DriveFile = { id: string; name: string; mimeType: string; modifiedTime?: string };

type DriveState =
  | { kind: "loading" }
  | { kind: "files"; files: DriveFile[] }
  | { kind: "disconnected" }
  | { kind: "error" };

type ChatAttachPopupProps = {
  labels: AttachPopupLabels;
  /** Artefatti recenti dell'account, già caricati nella chat. */
  recentFiles: RecentAttachFile[];
  /** Apre il selettore file nativo ("Dal computer"). */
  onPickComputer: () => void;
  /** Consegna i file scelti al flusso di allegati della chat. */
  onAttach: (files: File[]) => void;
};

// Stesse classi delle righe del menu "+" (hover/focus nel sistema attuale).
const ROW =
  "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-[13px] text-[var(--ink-emphasis)] transition-colors hover:surface-tint-soft-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400";
const ICON = "flex h-4 w-4 shrink-0 items-center justify-center text-[var(--ink-muted)]";
const SECTION_TITLE = "px-3 pt-3 pb-1 text-xs font-semibold text-[var(--ink-quiet)]";
const HINT = "px-3 pb-2 text-[13px] text-[var(--ink-faint)]";
const ERROR = "px-3 pb-2 text-[11px] text-red-400";

const MAX_DRIVE_FILES = 8;

export default function ChatAttachPopup({
  labels,
  recentFiles,
  onPickComputer,
  onAttach,
}: ChatAttachPopupProps) {
  const [drive, setDrive] = useState<DriveState>({ kind: "loading" });
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Drive: caricato una sola volta all'apertura del popup.
  useEffect(() => {
    let alive = true;
    fetch("/api/drive/files")
      .then(async (r) => {
        if (r.status === 409) return { kind: "disconnected" as const };
        if (!r.ok) return { kind: "error" as const };
        const data = (await r.json()) as { files?: DriveFile[] };
        return { kind: "files" as const, files: (data.files ?? []).slice(0, MAX_DRIVE_FILES) };
      })
      .then((state) => {
        if (alive) setDrive(state);
      })
      .catch(() => {
        if (alive) setDrive({ kind: "error" });
      });
    return () => {
      alive = false;
    };
  }, []);

  function attachRecent(f: RecentAttachFile) {
    // text/* esplicito: readDroppedFiles legge come testo anche nomi senza
    // estensione (i titoli dei Doc Google non ne hanno).
    onAttach([new File([f.content], f.name || "file", { type: "text/plain" })]);
  }

  async function attachDrive(file: DriveFile) {
    setBusyId(file.id);
    setError(null);
    try {
      const res = await fetch("/api/drive/files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileId: file.id }),
      });
      if (!res.ok) throw new Error("drive_fetch_failed");
      const data = (await res.json()) as {
        name: string;
        mimeType: string;
        content: string;
        isDataUrl: boolean;
      };
      let out: File;
      if (data.isDataUrl) {
        const blob = await (await fetch(data.content)).blob();
        out = new File([blob], data.name, { type: data.mimeType });
      } else {
        out = new File([data.content], data.name, { type: data.mimeType });
      }
      onAttach([out]);
    } catch {
      setError(labels.driveError);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="w-[min(22rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-line surface-glass-95 py-1 shadow-2xl shadow-black/50 backdrop-blur-xl">
      <button type="button" autoFocus onClick={onPickComputer} className={ROW}>
        <span className={ICON}>
          <Upload size={15} />
        </span>
        <span className="min-w-0 flex-1 truncate">{labels.computer}</span>
      </button>

      {recentFiles.length > 0 && (
        <div className="mt-1 border-t border-line pt-1">
          <p className={SECTION_TITLE}>{labels.recent}</p>
          {recentFiles.map((f) => (
            <button key={f.slug} type="button" onClick={() => attachRecent(f)} className={ROW}>
              <span className={ICON}>
                <FileText size={15} />
              </span>
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
            </button>
          ))}
        </div>
      )}

      <div className="mt-1 border-t border-line pt-1">
        <p className={SECTION_TITLE}>{labels.drive}</p>
        {drive.kind === "loading" && <p className={HINT}>…</p>}
        {drive.kind === "disconnected" && (
          <a href="/dashboard/integrations" className={ROW}>
            <span className={ICON}>
              <BrandLogo slug="googledrive" size={15} />
            </span>
            <span className="min-w-0 flex-1 truncate">{labels.driveConnect}</span>
          </a>
        )}
        {drive.kind === "error" && <p className={ERROR}>{labels.driveError}</p>}
        {drive.kind === "files" && drive.files.length === 0 && (
          <p className={HINT}>{labels.driveEmpty}</p>
        )}
        {drive.kind === "files" &&
          drive.files.map((f) => (
            <button
              key={f.id}
              type="button"
              disabled={busyId !== null}
              onClick={() => void attachDrive(f)}
              className={`${ROW} disabled:cursor-not-allowed disabled:opacity-40`}
            >
              <span className={ICON}>
                <BrandLogo slug="googledrive" size={15} />
              </span>
              <span className="min-w-0 flex-1 truncate">{f.name}</span>
              {f.modifiedTime && (
                <span className="shrink-0 text-[11px] text-[var(--ink-faint)]">
                  {new Date(f.modifiedTime).toLocaleDateString()}
                </span>
              )}
            </button>
          ))}
        {error && <p className={ERROR}>{error}</p>}
      </div>
    </div>
  );
}

/**
 * Etichette del popup prese dal dizionario attivo (stesso contratto di
 * chatPlusMenuLabels: il legame dizionario-componente vive nel componente).
 */
export function chatAttachPopupLabels(dict: {
  chat: { attachPopup: AttachPopupLabels };
}): AttachPopupLabels {
  return dict.chat.attachPopup;
}
