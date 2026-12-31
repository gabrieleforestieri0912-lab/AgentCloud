"use client";

/**
 * Menu "+" dell'input della chat.
 *
 * Un solo bottone apre tutte le azioni che si possono fare prima di scrivere:
 * allegare file, catturare uno screenshot, scegliere il progetto, attivare
 * una skill, aprire i connettori, scegliere un plugin, accendere la ricerca
 * web, collegare un repository GitHub (con il branch su cui lavorare) e, nell'app
 * desktop, una cartella del computer su cui l'agente può lavorare.
 *
 * Perché un componente dedicato e non un blocco dentro `ChatInterface.tsx`:
 * il menu ha uno stato proprio (aperto/chiuso, sotto-menu, dati caricati
 * pigramente) e `ChatInterface` è già un file enorme. Qui stanno i dati
 * (skill, plugin, connettori) e il menu li chiede al server solo quando
 * l'utente apre il ramo che gli serve.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import {
 Blocks,
 CalendarClock,
 Camera,
 Check,
 ChevronRight,
 Folder,
 FolderPlus,
 GitBranch,
 MessageSquare,
 PanelRight,
 Paperclip,
 Plug,
 Plus,
 Repeat,
 Search,
 ShoppingCart,
 Sparkles,
 Trash2,
} from "@/components/icons";
import type { ChatToolsCopy } from "@/lib/i18n/chat-tools";
import type { GithubRepoLink } from "@/lib/github-repos";
import { cleanBranchName, parseGithubRepoInput } from "@/lib/github-repos";
import type { LinkedFolder } from "@/lib/local-folders";
import { CHAT_ATTACH_ACCEPT } from "@/lib/chat-attachments";
import { useSkillCatalog } from "./chat/useSkillCatalog";
import ChatAttachPopup, { type AttachPopupLabels, type RecentAttachFile } from "./ChatAttachPopup";

export type PlusMenuLabels = {
 aria: string;
 attach: string;
 attachShortcut: string;
 screenshot: string;
 screenshotError: string;
 addToProject: string;
 noProjects: string;
 skills: string;
 noSkills: string;
 connectors: string;
 noConnectors: string;
 manageConnectors: string;
 plugins: string;
 noPlugins: string;
 webSearch: string;
 githubRepo: string;
 noRepos: string;
 linkRepo: string;
 linkRepoTitle: string;
 linkRepoConfirm: string;
 cancel: string;
 linkRepoPlaceholder: string;
 linkRepoInvalid: string;
 unlinkRepo: string;
 githubNotConnected: string;
 /** Selettore del branch nel form del repository. */
 branchLabel: string;
 branchPlaceholder: string;
 branchDefault: string;
 branchLoading: string;
 branchLoadError: string;
 changeBranch: string;
 /** Cartella del computer (solo app desktop). */
 localFolder: string;
 noLocalFolders: string;
 linkLocalFolder: string;
 unlinkLocalFolder: string;
 /** Testo inserito nell'input quando l'utente sceglie una skill. */
 useSkill: string;
};

/** Cartelle del computer nel menu: presenti solo dentro l'app desktop. */
export type LocalFolderMenu = {
 folders: LinkedFolder[];
 active: LinkedFolder | null;
 onPick: () => void;
 /** `null` = nessuna cartella per questa chat (la cartella resta collegata). */
 onSelect: (folder: LinkedFolder | null) => void;
 onUnlink: (folder: LinkedFolder) => void;
};

export type PlusMenuItem = | { type: "separator"; id: string }
 | {
 type: "action";
 id: string;
 label: string;
 icon: React.ReactNode;
 hint?: string;
 disabled?: boolean;
 /** L'azione lascia il menu aperto (es. il form di collegamento). */
 keepOpen?: boolean;
 onSelect: () => void;
 }
 | {
 type: "toggle";
 id: string;
 label: string;
 icon: React.ReactNode;
 checked: boolean;
 onSelect: () => void;
 }
 | {
 type: "submenu";
 id: string;
 label: string;
 icon: React.ReactNode;
 items: PlusMenuItem[];
 };

type ConnectorSummary = { provider: string; label: string };

/** Cosa automatizzare, scelto dal ramo "Automatizza" del menu. */
export type AutomateChoice = "daily" | "monday" | "chat";

type ChatPlusMenuProps = {
 labels: PlusMenuLabels;
 /** Etichette del ramo "Automatizza". */
 automationLabels: ChatToolsCopy["automation"];
 /** Apre il dialogo "Nuova automazione" con la frequenza scelta. */
 onAutomate: (choice: AutomateChoice) => void;
 /** Pannello di lavoro: sul telefono il suo bottone in alto non c'è. */
 workspaceLabel: string;
 onOpenWorkspace?: () => void;
 /** La chat ha almeno una richiesta da trasformare in automazione. */
 canAutomateChat: boolean;
 /** Etichette del popup "Carica o aggiungi file". */
 attachLabels: AttachPopupLabels;
 /** Artefatti recenti mostrati nel popup allegati. */
 recentFiles: RecentAttachFile[];
 disabled?: boolean;
 /** File scelti dall'utente (picker, popup allegati o Ctrl+U). */
 /** Formati accettati dal selettore dei file. */
 accept?: string;
 onFiles: (files: FileList | File[] | null) => void;
 /** Aggiunge uno screenshot catturato come allegato. */
 onScreenshot: (file: File) => void;
 projects: { id: string; name: string }[];
 onSelectProject: (id: string) => void;
 /** Repository GitHub collegati e quello attivo. */
 repos: GithubRepoLink[];
 activeRepo: GithubRepoLink | null;
 onSelectRepo: (repo: GithubRepoLink) => void;
 onUnlinkRepo: (repo: GithubRepoLink) => void;
 /** Collega un repository; senza branch si lavora sul branch predefinito (main). */
 onLinkRepo: (owner: string, repo: string, branch?: string) => void;
 /** GitHub è collegato come integrazione? */
 githubConnected: boolean;
 /** Cartelle del computer: `null` fuori dall'app desktop (la voce non compare). */
 localFolders?: LocalFolderMenu | null;
 webSearch: boolean;
 onToggleWebSearch: (next: boolean) => void;
};

/**
 * Cattura lo schermo (o una finestra) e la restituisce come File.
 *
 * `getDisplayMedia` chiede il permesso al browser: se l'utente annulla, la
 * promessa rifiuta e il menu mostra l'errore invece di fallire in silenzio.
 */
export async function captureScreenFile(): Promise<File> {
 if (typeof navigator === "undefined" || !navigator.mediaDevices?.getDisplayMedia) {
 throw new Error("getDisplayMedia non supportato");
 }
 const stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
 try {
 const video = document.createElement("video");
 video.srcObject = stream;
 video.muted = true;
 await video.play();
 const width = video.videoWidth || 1280;
 const height = video.videoHeight || 720;
 const canvas = document.createElement("canvas");
 canvas.width = width;
 canvas.height = height;
 const ctx = canvas.getContext("2d");
 if (!ctx) throw new Error("canvas non disponibile");
 ctx.drawImage(video, 0, 0, width, height);
 const blob = await new Promise<Blob | null>((resolve) =>
 canvas.toBlob((b) => resolve(b), "image/png"),
 );
 if (!blob) throw new Error("screenshot non disponibile");
 return new File([blob], "screenshot.png", { type: "image/png" });
 } finally {
 // La webcam/screen-capture va chiusa subito: Leaving it on keeps the
 // browser's "sharing" indicator on forever.
 stream.getTracks().forEach((t) => t.stop());
 }
}

const scrollIntoPanel = (el: HTMLElement | null) => el?.scrollIntoView({ block: "nearest" });

/**
 * Voci del menu. I sottomenu si aprono IN LINEA sotto la voce (fisarmonica):
 * un pannello a comparsa a fianco veniva tagliato dal pannello stesso e
 * restava invisibile, e un solo pannello che scorre sta sempre nello schermo.
 */
function MenuItems({
 items,
 onClose,
 nested = false,
}: {
 items: PlusMenuItem[];
 onClose: () => void;
 nested?: boolean;
}) {
 const [openSubmenu, setOpenSubmenu] = useState<string | null>(null);

 return (
 <div role="menu" className={nested ? "ps-[1.875rem]" : undefined}>
 {items.map((item) => {
 if (item.type === "separator") return <div key={item.id} role="separator" className="menu-line" />;
 if (item.type === "toggle") {
 return (
 <button
 key={item.id}
 type="button"
 role="menuitemcheckbox"
 aria-checked={item.checked}
 onClick={() => {
 item.onSelect();
 onClose();
 }}
 className="menu-row"
 >
 {!nested && <span className="menu-icon">{item.icon}</span>}
 <span className="min-w-0 flex-1 truncate">{item.label}</span>
 {item.checked && <Check className="menu-mark text-brand-500" />}
 </button>
 );
 }

 if (item.type === "submenu") {
 const open = openSubmenu === item.id;
 return (
 <div key={item.id}>
 <button
 type="button"
 role="menuitem"
 aria-haspopup="menu"
 aria-expanded={open}
 onClick={() => setOpenSubmenu(open ? null : item.id)}
 className="menu-row"
 >
 {!nested && <span className="menu-icon">{item.icon}</span>}
 <span className="min-w-0 flex-1 truncate">{item.label}</span>
 <ChevronRight
 className={`menu-mark transition-transform motion-reduce:transition-none ${open ? "rotate-90" : ""}`}
 />
 </button>
 {open && (
 // Il pannello è basso quando la chat è vuota: senza scorrere, le voci
 // dell'ultimo ramo si aprivano sotto il bordo e non si vedevano.
 <div ref={scrollIntoPanel}>
 <MenuItems items={item.items} onClose={onClose} nested />
 </div>
 )}
 </div>
 );
 }

 return (
 <button
 key={item.id}
 type="button"
 role="menuitem"
 disabled={item.disabled}
 onClick={() => {
 item.onSelect();
 if (!item.keepOpen) onClose();
 }}
 className="menu-row"
 >
 {!nested && <span className="menu-icon">{item.icon}</span>}
 <span className="min-w-0 flex-1 truncate">{item.label}</span>
 {item.hint && (
 <span className="menu-mark">{item.hint}</span>
 )}
 </button>
 );
 })}
 </div>
 );
}

/** Altezza della barra in alto della chat: il menu non ci deve finire sotto. */
const TOP_BAR = 72;
const GAP = 8;

type Placement = { dir: "up" | "down"; maxHeight: number };

/**
 * Sceglie se aprire il menu sopra o sotto il "+": sopra quando c'è posto
 * (chat con messaggi, input in fondo), sotto quando l'input sta in alto
 * (chat vuota). L'altezza massima è lo spazio disponibile: oltre, scorre.
 */
function placementFor(anchor: HTMLElement | null): Placement {
 if (!anchor || typeof window === "undefined") return { dir: "up", maxHeight: 420 };
 const rect = anchor.getBoundingClientRect();
 const above = rect.top - TOP_BAR - GAP;
 const below = window.innerHeight - rect.bottom - GAP * 2;
 return above >= 360 || above >= below
 ? { dir: "up", maxHeight: Math.max(160, above) }
 : { dir: "down", maxHeight: Math.max(160, below) };
}

export default function ChatPlusMenu({
 labels,
 automationLabels,
 onAutomate,
 workspaceLabel,
 onOpenWorkspace,
 canAutomateChat,
 attachLabels,
 recentFiles,
 disabled,
 accept = CHAT_ATTACH_ACCEPT,
 onFiles,
 onScreenshot,
 projects,
 onSelectProject,
 repos,
 activeRepo,
 onSelectRepo,
 onUnlinkRepo,
 onLinkRepo,
 githubConnected,
 localFolders = null,
 webSearch,
 onToggleWebSearch,
}: ChatPlusMenuProps) {
 const [open, setOpen] = useState(false);
 const [placement, setPlacement] = useState<Placement>({ dir: "up", maxHeight: 420 });
 // Il popup allegati sostituisce il menu dentro lo stesso contenitore.
 const [attachOpen, setAttachOpen] = useState(false);
 const [notice, setNotice] = useState<string | null>(null);
 const { skills, plugins } = useSkillCatalog(open);
 const [connectors, setConnectors] = useState<ConnectorSummary[] | null>(null);
 const [repoInput, setRepoInput] = useState("");
 const [repoFormOpen, setRepoFormOpen] = useState(false);
 const [repoError, setRepoError] = useState<string | null>(null);
 // Branch su cui lavorare: vuoto = branch predefinito del repository.
 const [branchInput, setBranchInput] = useState("");
 const [branchOptions, setBranchOptions] = useState<{
 key: string;
 status: "loading" | "ready" | "error";
 defaultBranch: string | null;
 branches: string[];
 } | null>(null);
 const rootRef = useRef<HTMLDivElement>(null);
 const fileInputRef = useRef<HTMLInputElement>(null);

 const openMenu = useCallback(() => {
 setPlacement(placementFor(rootRef.current));
 setOpen(true);
 }, []);

 const openFilePicker = useCallback(() => {
 fileInputRef.current?.click();
 }, []);

 // Chiude menu E popup (stesso gestore per Esc, click-fuori e varie uscite).
 const close = useCallback(() => {
 setOpen(false);
 setAttachOpen(false);
 }, []);

 // Chiude il menu cliccando fuori o premendo Esc.
 useEffect(() => {
 if (!open) return;
 const onDown = (e: MouseEvent) => {
 if (rootRef.current && !rootRef.current.contains(e.target as Node)) close();
 };
 const onKey = (e: KeyboardEvent) => {
 if (e.key === "Escape") close();
 };
 document.addEventListener("mousedown", onDown);
 document.addEventListener("keydown", onKey);
 return () => {
 document.removeEventListener("mousedown", onDown);
 document.removeEventListener("keydown", onKey);
 };
 }, [open, close]);

 // Ctrl+U (Ctrl+Shift+U su mac) apre il popup allegati da qualunque punto.
 useEffect(() => {
 const onKey = (e: KeyboardEvent) => {
 if (!(e.ctrlKey || e.metaKey)) return;
 if (e.key.toLowerCase() !== "u") return;
 // Non intercettare la combinazione "sottolinea" nei campi di testo.
 const target = e.target as HTMLElement | null;
 if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) return;
 e.preventDefault();
 openMenu();
 setAttachOpen(true);
 };
 document.addEventListener("keydown", onKey);
 return () => document.removeEventListener("keydown", onKey);
 }, [openMenu]);

 // Dati caricati pigramente: solo quando il ramo del menu viene aperto.
 useEffect(() => {
 if (!open) return;
 if (connectors === null) {
 fetch("/api/integrations/status")
 .then((r) => (r.ok ? r.json() : { providers: [] }))
 .then(
 (data: {
 providers?: { provider: string; status?: string; external_account_id?: string }[];
 }) =>
 setConnectors(
 (data.providers ?? [])
 .filter((p) => p.status === "connected")
 .map((p) => ({ provider: p.provider, label: p.external_account_id || p.provider })),
 ),
 )
 .catch(() => setConnectors([]));
 }
 }, [open, connectors]);

 const handleScreenshot = useCallback(async () => {
 try {
 const file = await captureScreenFile();
 onScreenshot(file);
 setNotice(null);
 } catch {
 setNotice(labels.screenshotError);
 }
 }, [labels.screenshotError, onScreenshot]);

 const submitRepo = useCallback(() => {
 const value = repoInput.trim();
 if (!value) return;
 // Parsing tollerante: "owner/repo", URL GitHub o SSH.
 const parts = parseGithubRepoInput(value);
 if (!parts) {
 setRepoError(labels.linkRepoInvalid);
 return;
 }
 // Il branch scritto nel campo vince su quello dentro l'URL/`#branch`.
 onLinkRepo(parts.owner, parts.repo, cleanBranchName(branchInput) ?? parts.branch);
 setRepoInput("");
 setBranchInput("");
 setRepoError(null);
 setRepoFormOpen(false);
 setOpen(false);
 setNotice(null);
 }, [branchInput, labels.linkRepoInvalid, onLinkRepo, repoInput]);

 // Branch del repository scritto nel form: letti da GitHub con il token
 // dell'integrazione (lato server), così si sceglie tra main e gli altri.
 const parsedRepo = repoFormOpen ? parseGithubRepoInput(repoInput) : null;
 const parsedRepoKey = parsedRepo ? `${parsedRepo.owner}/${parsedRepo.repo}`.toLowerCase() : "";
 useEffect(() => {
 if (!repoFormOpen || !parsedRepoKey || !githubConnected) return;
 if (branchOptions?.key === parsedRepoKey) return;
 const [owner, repo] = parsedRepoKey.split("/");
 let cancelled = false;
 const timer = window.setTimeout(() => {
 setBranchOptions({ key: parsedRepoKey, status: "loading", defaultBranch: null, branches: [] });
 fetch(`/api/github/branches?owner=${encodeURIComponent(owner)}&repo=${encodeURIComponent(repo)}`)
 .then(async (r) => {
 if (!r.ok) throw new Error(String(r.status));
 return (await r.json()) as { defaultBranch?: string | null; branches?: string[] };
 })
 .then((data) => {
 if (cancelled) return;
 setBranchOptions({
 key: parsedRepoKey,
 status: "ready",
 defaultBranch: data.defaultBranch ?? null,
 branches: Array.isArray(data.branches) ? data.branches : [],
 });
 })
 .catch(() => {
 if (!cancelled) {
 setBranchOptions({ key: parsedRepoKey, status: "error", defaultBranch: null, branches: [] });
 }
 });
 }, 350);
 return () => {
 cancelled = true;
 window.clearTimeout(timer);
 };
 }, [branchOptions?.key, githubConnected, parsedRepoKey, repoFormOpen]);

 const branchState = branchOptions && branchOptions.key === parsedRepoKey ? branchOptions : null;
 const defaultBranchName = branchState?.defaultBranch ?? "main";

 /** Apre il form del repository (vuoto, o precompilato per cambiare branch). */
 const openRepoForm = useCallback((repo?: GithubRepoLink) => {
 setRepoInput(repo ? `${repo.owner}/${repo.repo}` : "");
 setBranchInput(repo?.branch ?? "");
 setRepoError(null);
 setRepoFormOpen(true);
 }, []);

 const items: PlusMenuItem[] = [
 {
 type: "action",
 id: "attach",
 label: labels.attach,
 icon: <Paperclip size={15} />,
 hint: labels.attachShortcut,
 keepOpen: true,
 onSelect: () => setAttachOpen(true),
 },
 {
 type: "action",
 id: "screenshot",
 label: labels.screenshot,
 icon: <Camera size={15} />,
 onSelect: () => {
 void handleScreenshot();
 },
 },
 // Sul sito, da computer: la voce c'è lo stesso e porta al programma, che è
 // l'unico a poter leggere le cartelle.
 ...(!localFolders && typeof window !== "undefined" && !window.agentcloud && window.innerWidth >= 768
 ? [
 {
 type: "action" as const,
 id: "local-folder",
 label: labels.localFolder,
 icon: <Folder size={15} />,
 hint: "Desktop",
 onSelect: () => {
 window.open("/desktop", "_blank", "noopener");
 },
 },
 ]
 : []),
 ...(localFolders && localFolders.folders.length === 0
 ? [
 {
 type: "action" as const,
 id: "local-folder",
 label: labels.linkLocalFolder,
 icon: <Folder size={15} />,
 onSelect: () => localFolders.onPick(),
 },
 ]
 : []),
 ...(localFolders?.folders.length
 ? [
 {
 type: "submenu" as const,
 id: "local-folder",
 label: localFolders.active
 ? `${labels.localFolder} · ${localFolders.active.name}`
 : labels.localFolder,
 icon: <Folder size={15} />,
 items: [
 ...localFolders.folders.map((f) => ({
 type: "toggle" as const,
 id: `folder-${f.id}`,
 label: `${f.name}${f.branch ? ` · ${f.branch}` : ""}`,
 icon: <Folder size={15} />,
 checked: localFolders.active?.id === f.id,
 onSelect: () => localFolders.onSelect(localFolders.active?.id === f.id ? null : f),
 })),
 {
 type: "action" as const,
 id: "folder-link",
 label: labels.linkLocalFolder,
 icon: <Plus size={15} />,
 onSelect: () => localFolders.onPick(),
 },
 ...(localFolders.active
 ? [
 {
 type: "action" as const,
 id: "folder-unlink",
 label: `${labels.unlinkLocalFolder} ${localFolders.active.name}`,
 icon: <Trash2 size={15} />,
 onSelect: () => {
 if (localFolders.active) localFolders.onUnlink(localFolders.active);
 },
 },
 ]
 : []),
 ],
 },
 ]
 : []),
 { type: "separator", id: "line-context" },
 {
 type: "submenu",
 id: "project",
 label: labels.addToProject,
 icon: <FolderPlus size={15} />,
 items: projects.length
 ? projects.map((p) => ({
 type: "action" as const,
 id: `project-${p.id}`,
 label: p.name,
 icon: <FolderPlus size={15} />,
 onSelect: () => onSelectProject(p.id),
 }))
 : [
 {
 type: "action" as const,
 id: "project-empty",
 label: labels.noProjects,
 icon: <FolderPlus size={15} />,
 disabled: true,
 onSelect: () => {},
 },
 ],
 },
 {
 type: "submenu",
 id: "skills",
 label: labels.skills,
 icon: <Sparkles size={15} />,
 items: skills === null
 ? [
 {
 type: "action" as const,
 id: "skills-loading",
 label: "…",
 icon: <Sparkles size={15} />,
 disabled: true,
 onSelect: () => {},
 },
 ]
 : skills.length
 ? skills.map((s) => ({
 type: "action" as const,
 id: `skill-${s.slug}`,
 label: s.name,
 icon: <Sparkles size={15} />,
 onSelect: () => {
 window.dispatchEvent(
 new CustomEvent("agentcloud:use-skill", { detail: { name: s.name } }),
 );
 },
 }))
 : [
 {
 type: "action" as const,
 id: "skills-empty",
 label: labels.noSkills,
 icon: <Sparkles size={15} />,
 disabled: true,
 onSelect: () => {},
 },
 ],
 },
 {
 type: "submenu",
 id: "connectors",
 label: labels.connectors,
 icon: <Plug size={15} />,
 items: [
 ...(connectors && connectors.length
 ? connectors.map((c) => ({
 type: "action" as const,
 id: `connector-${c.provider}`,
 label: c.label,
 icon: <Plug size={15} />,
 onSelect: () => {
 window.location.href = "/dashboard/connections";
 },
 }))
 : [
 {
 type: "action" as const,
 id: "connectors-empty",
 label: labels.noConnectors,
 icon: <Plug size={15} />,
 disabled: true,
 onSelect: () => {},
 },
 ]),
 {
 type: "action" as const,
 id: "connectors-manage",
 label: labels.manageConnectors,
 icon: <Plug size={15} />,
 onSelect: () => {
 window.location.href = "/dashboard/connections";
 },
 },
 ],
 },
 {
 type: "submenu",
 id: "plugins",
 label: labels.plugins,
 icon: <Blocks size={15} />,
 items: plugins === null
 ? [
 {
 type: "action" as const,
 id: "plugins-loading",
 label: "…",
 icon: <Blocks size={15} />,
 disabled: true,
 onSelect: () => {},
 },
 ]
 : plugins.length
 ? plugins.map((p) => ({
 type: "action" as const,
 id: `plugin-${p.slug}`,
 label: p.name,
 icon: <Blocks size={15} />,
 onSelect: () => {
 window.location.href = `/plugins/${p.slug}`;
 },
 }))
 : [
 {
 type: "action" as const,
 id: "plugins-empty",
 label: labels.noPlugins,
 icon: <Blocks size={15} />,
 disabled: true,
 onSelect: () => {},
 },
 ],
 },
 { type: "separator", id: "line-tools" },
 {
 type: "submenu",
 id: "automate",
 label: automationLabels.menuLabel,
 icon: <Repeat size={15} />,
 items: [
 {
 type: "action",
 id: "automate-daily",
 label: automationLabels.repeatDaily,
 icon: <Repeat size={15} />,
 onSelect: () => onAutomate("daily"),
 },
 {
 type: "action",
 id: "automate-monday",
 label: automationLabels.repeatMonday,
 icon: <CalendarClock size={15} />,
 onSelect: () => onAutomate("monday"),
 },
 {
 // Gli eventi (es. nuovo ordine Shopify) non hanno ancora un
 // ricevitore lato server: la voce si vede ma resta spenta.
 type: "action",
 id: "automate-order",
 label: automationLabels.onOrder,
 icon: <ShoppingCart size={15} />,
 hint: automationLabels.soon,
 disabled: true,
 onSelect: () => {},
 },
 {
 type: "action",
 id: "automate-chat",
 label: automationLabels.fromChat,
 icon: <MessageSquare size={15} />,
 disabled: !canAutomateChat,
 onSelect: () => onAutomate("chat"),
 },
 ],
 },
 ...(onOpenWorkspace
 ? [
 {
 type: "action" as const,
 id: "workspace",
 label: workspaceLabel,
 icon: <PanelRight size={15} />,
 onSelect: onOpenWorkspace,
 },
 ]
 : []),
 {
 type: "toggle",
 id: "web-search",
 label: labels.webSearch,
 icon: <Search size={15} />,
 checked: webSearch,
 onSelect: () => onToggleWebSearch(!webSearch),
 },
 {
 type: "submenu",
 id: "github",
 label: labels.githubRepo,
 icon: <GitBranch size={15} />,
 items: [
 ...(repos.length
 ? repos.map((r) => ({
 type: "action" as const,
 id: `repo-${r.owner}-${r.repo}`,
 label: `${r.owner}/${r.repo}${r.branch ? ` · ${r.branch}` : ""}`,
 icon: <GitBranch size={15} />,
 onSelect: () => onSelectRepo(r),
 }))
 : [
 {
 type: "action" as const,
 id: "repo-empty",
 label: labels.noRepos,
 icon: <GitBranch size={15} />,
 disabled: true,
 onSelect: () => {},
 },
 ]),
 {
 type: "action" as const,
 id: "repo-link",
 label: labels.linkRepo,
 icon: <Plus size={15} />,
 keepOpen: true,
 onSelect: () => openRepoForm(),
 },
 ...(activeRepo
 ? [
 {
 type: "action" as const,
 id: "repo-branch",
 label: `${labels.changeBranch} (${activeRepo.branch ?? labels.branchDefault})`,
 icon: <GitBranch size={15} />,
 keepOpen: true,
 onSelect: () => openRepoForm(activeRepo),
 },
 {
 type: "action" as const,
 id: "repo-unlink",
 label: `${labels.unlinkRepo} ${activeRepo.owner}/${activeRepo.repo}`,
 icon: <Trash2 size={15} />,
 onSelect: () => onUnlinkRepo(activeRepo),
 },
 ]
 : []),
 ],
 },
 ];

 return (
 <div ref={rootRef} className="relative shrink-0">
 <input
 ref={fileInputRef}
 type="file"
 multiple
 accept={accept}
 className="hidden"
 onChange={(e) => {
 onFiles(e.target.files);
 e.target.value = "";
 }}
 />
 <button
 type="button"
 disabled={disabled}
 onClick={() => (open ? close() : openMenu())}
 aria-label={labels.aria}
 title={labels.aria}
 aria-haspopup="menu"
 aria-expanded={open}
 className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[var(--ink-muted)] transition-colors hover:surface-hover-chip hover:text-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-40 active:scale-[0.98]"
 >
 <Plus size={16} strokeWidth={2.25} />
 </button>

 {open && (
 <div
 className={`absolute start-0 z-dropdown max-w-[calc(100vw-2rem)] ${
 placement.dir === "up" ? "bottom-full mb-2" : "top-full mt-2"
 }`}
 // Letta dai pannelli (menu, allegati, repository) come altezza massima.
 style={{ "--menu-max-h": `${placement.maxHeight}px` } as React.CSSProperties}
 >
 {attachOpen ? (
 <ChatAttachPopup
 labels={attachLabels}
 recentFiles={recentFiles}
 onPickComputer={() => {
 openFilePicker();
 close();
 }}
 onAttach={(files) => {
 onFiles(files);
 close();
 }}
 />
 ) : repoFormOpen ? (
 // Il form SOSTITUISCE il menu: metterli insieme spingerebbe il
 // menu fuori dal viewport (il contenitore cresce verso l'alto).
 <div className="menu-panel max-h-[var(--menu-max-h)] w-[min(20rem,calc(100vw-2rem))] overflow-y-auto p-3">
 <label className="mb-2 block text-[12px] font-semibold text-[var(--ink)]">
 {labels.linkRepoTitle}
 </label>
 <input
 autoFocus
 value={repoInput}
 onChange={(e) => {
 setRepoInput(e.target.value);
 setRepoError(null);
 }}
 onKeyDown={(e) => {
 if (e.key === "Enter") submitRepo();
 }}
 placeholder={labels.linkRepoPlaceholder}
 // 16px: sotto quella soglia Safari iOS zooma il viewport al
 // focus, facendo "scattare" tutta l'app (menu poppers inclusi).
 className="w-full rounded-lg border border-line surface-base px-3 py-2 text-[16px] text-[var(--ink)] outline-none placeholder-neutral-600 focus:border-brand-500/60"
 />
 {repoError && <p className="mt-1.5 text-[11px] text-red-400">{repoError}</p>}
 <label className="mb-1.5 mt-3 flex items-center gap-1.5 text-[12px] font-semibold text-[var(--ink)]">
 <GitBranch size={13} className="text-[var(--ink-muted)]" />
 {labels.branchLabel}
 </label>
 <input
 value={branchInput}
 onChange={(e) => setBranchInput(e.target.value)}
 onKeyDown={(e) => {
 if (e.key === "Enter") submitRepo();
 }}
 placeholder={labels.branchPlaceholder.replace("{branch}", defaultBranchName)}
 autoCapitalize="off"
 autoCorrect="off"
 spellCheck={false}
 className="w-full rounded-lg border border-line surface-base px-3 py-2 text-[16px] text-[var(--ink)] outline-none placeholder-neutral-600 focus:border-brand-500/60"
 />
 {branchState?.status === "loading" && (
 <p className="mt-1.5 text-[11px] text-[var(--ink-muted)]">{labels.branchLoading}</p>
 )}
 {branchState?.status === "error" && (
 <p className="mt-1.5 text-[11px] text-amber-400">{labels.branchLoadError}</p>
 )}
 {branchState?.status === "ready" && branchState.branches.length > 0 && (
 // Scelta rapida: il branch predefinito (main) per primo, poi gli altri.
 <div className="mt-2 flex max-h-24 flex-wrap gap-1.5 overflow-y-auto" role="listbox" aria-label={labels.branchLabel}>
 {branchState.branches.slice(0, 30).map((name) => {
 const isDefault = name === branchState.defaultBranch;
 const selected = (cleanBranchName(branchInput) ?? branchState.defaultBranch) === name;
 return (
 <button
 key={name}
 type="button"
 role="option"
 aria-selected={selected}
 onClick={() => setBranchInput(isDefault ? "" : name)}
 className={`max-w-full truncate rounded-full border px-2 py-0.5 text-[11px] transition-colors ${
 selected
 ? "border-brand-500/70 bg-brand-500/15 text-[var(--ink)]"
 : "border-line text-[var(--ink-muted)] hover:surface-tint-soft-hover"
 }`}
 >
 {name}
 {isDefault ? ` · ${labels.branchDefault}` : ""}
 </button>
 );
 })}
 </div>
 )}
 {!githubConnected && (
 <p className="mt-1.5 text-[11px] text-amber-400">{labels.githubNotConnected}</p>
 )}
 <div className="mt-2 flex justify-end gap-2">
 <button
 type="button"
 onClick={() => {
 setRepoInput("");
 setBranchInput("");
 setRepoError(null);
 setRepoFormOpen(false);
 }}
 className="rounded-lg px-3 py-1.5 text-[12px] text-[var(--ink-quiet)] hover:surface-tint-soft-hover"
 >
 {labels.cancel}
 </button>
 <button
 type="button"
 onClick={submitRepo}
 className="rounded-lg bg-brand-500 px-3 py-1.5 text-[12px] font-semibold text-[var(--ink)] hover:bg-brand-400"
 >
 {labels.linkRepoConfirm}
 </button>
 </div>
 </div>
 ) : (
 <div className="menu-panel max-h-[var(--menu-max-h)] w-[min(18rem,calc(100vw-1.5rem))] overflow-y-auto overscroll-contain p-1.5">
 <MenuItems items={items} onClose={close} />
 </div>
 )}
 {notice && <p className="mt-2 w-[min(20rem,calc(100vw-2rem))] text-[11px] text-amber-400">{notice}</p>}
 </div>
 )}
 </div>
 );
}

/**
 * Etichette del menu prese dal dizionario attivo.
 * Vive qui (e non nella chat) cosi' il contratto fra dizionario e menu resta
 * in un posto solo.
 */
export function chatPlusMenuLabels(dict: {
 chat: {
 plusMenu: {
 aria: string;
 attach: string;
 attachShortcut: string;
 screenshot: string;
 screenshotError: string;
 addToProject: string;
 noProjects: string;
 skills: string;
 noSkills: string;
 connectors: string;
 noConnectors: string;
 manageConnectors: string;
 plugins: string;
 noPlugins: string;
 webSearch: string;
 githubRepo: string;
 noRepos: string;
 linkRepo: string;
 linkRepoTitle: string;
 linkRepoConfirm: string;
 cancel: string;
 linkRepoPlaceholder: string;
 linkRepoInvalid: string;
 unlinkRepo: string;
 githubNotConnected: string;
 branchLabel: string;
 branchPlaceholder: string;
 branchDefault: string;
 branchLoading: string;
 branchLoadError: string;
 changeBranch: string;
 localFolder: string;
 noLocalFolders: string;
 linkLocalFolder: string;
 unlinkLocalFolder: string;
 useSkill: string;
 };
 };
}): PlusMenuLabels {
 const p = dict.chat.plusMenu;
 return {
 aria: p.aria,
 attach: p.attach,
 attachShortcut: p.attachShortcut,
 screenshot: p.screenshot,
 screenshotError: p.screenshotError,
 addToProject: p.addToProject,
 noProjects: p.noProjects,
 skills: p.skills,
 noSkills: p.noSkills,
 connectors: p.connectors,
 noConnectors: p.noConnectors,
 manageConnectors: p.manageConnectors,
 plugins: p.plugins,
 noPlugins: p.noPlugins,
 webSearch: p.webSearch,
 githubRepo: p.githubRepo,
 noRepos: p.noRepos,
 linkRepo: p.linkRepo,
 linkRepoTitle: p.linkRepoTitle,
 linkRepoConfirm: p.linkRepoConfirm,
 cancel: p.cancel,
 linkRepoPlaceholder: p.linkRepoPlaceholder,
 linkRepoInvalid: p.linkRepoInvalid,
 unlinkRepo: p.unlinkRepo,
 githubNotConnected: p.githubNotConnected,
 branchLabel: p.branchLabel,
 branchPlaceholder: p.branchPlaceholder,
 branchDefault: p.branchDefault,
 branchLoading: p.branchLoading,
 branchLoadError: p.branchLoadError,
 changeBranch: p.changeBranch,
 localFolder: p.localFolder,
 noLocalFolders: p.noLocalFolders,
 linkLocalFolder: p.linkLocalFolder,
 unlinkLocalFolder: p.unlinkLocalFolder,
 useSkill: p.useSkill,
 };
}
