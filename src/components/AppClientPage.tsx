/**
 * Layout della pagina dedicata a un client (CLI, estensione, desktop).
 *
 * Perché esiste: prima tutto l'ecosistema stava in una sola pagina a tab in
 * italiano. Le pagine dedicate condividono questa struttura — hero, stato,
 * installazione, cosa saprà fare, invito all'azione — e cambiano solo i
 * contenuti, che arrivano localizzati da `lib/i18n/appClients.ts`.
 *
 * Server component: nessuno stato, così i testi restano fuori dal bundle JS.
 */
import Link from "@/components/LocaleLink";
import {
 ArrowLeft,
 ArrowRight,
 Check,
 Download,
 Globe,
 MonitorDown,
 PanelRight,
 Terminal,
} from "@/components/icons";
import Navbar from "./Navbar";
import Footer from "./Footer";
import CommandCopy from "./CommandCopy";
import type {
 ClientPageContent,
 DocumentedClientSlug,
 DownloadKey,
} from "@/lib/i18n/appClients";
import type { DesktopRelease } from "@/lib/desktop-release";

const ICONS = {
 cli: Terminal,
 extension: PanelRight,
 desktop: MonitorDown,
} as const;

export default function AppClientPage({
 slug,
 content,
 release = null,
}: {
 slug: DocumentedClientSlug;
 content: ClientPageContent;
 /** Release pubblicata (solo desktop): se c'è, la pagina offre il download. */
 release?: DesktopRelease | null;
}) {
 const Icon = ICONS[slug];
 const published = release && content.release ? { release, copy: content.release } : null;
 const available = content.available || Boolean(published);
 // Firma: la release dice quali sistemi sono firmati (desktop-release.yml).
 // La frase "è firmata" solo se lo sono tutti i file macOS e Windows; un
 // Windows non firmato porta le istruzioni per l'avviso di SmartScreen.
 const signedPlatforms = new Set(published?.release.signed ?? []);
 const nativeAssets = published?.release.assets.filter((a) => a.platform !== "linux") ?? [];
 const hasSigned = nativeAssets.length > 0 && nativeAssets.every((a) => signedPlatforms.has(a.platform));
 const unsignedWindows = Boolean(
 published?.release.assets.some((a) => a.platform === "win") && !signedPlatforms.has("win"),
 );
 const statusLabel = published ? published.copy.statusLabel : content.statusLabel;
 const statusNote = published
 ? [published.copy.statusNote.replace("{version}", published.release.version), hasSigned ? published.copy.signedNote : ""]
 .filter(Boolean)
 .join(" ")
 : content.statusNote;
 // Un client non ancora pubblicato non deve promettere un download: il
 // pulsante principale porta alla piattaforma web o a un contatto, mai a un
 // file inesistente.
 const primaryHref = available ? "/signup" : "/contact";

 return (
 <main className="relative min-h-dvh overflow-x-hidden surface-base">
 <div className="pointer-events-none fixed inset-0">
 <div className="absolute inset-0 dark-gradient-main" />
 <div className="absolute inset-0 opacity-[0.35] page-aurora" />
 </div>

 <Navbar />

 <section className="relative z-content mx-auto max-w-5xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
 <Link
 href="/apps"
 className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
 >
 <ArrowLeft size={13} />
 {content.backLabel}
 </Link>

 <div className="flex flex-wrap items-center gap-3">
 <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1 text-xs font-bold text-brand-300">
 <Icon size={14} />
 {content.badge}
 </span>
 <span
 className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${
 available
 ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
 : "border-amber-500/30 bg-amber-500/10 text-amber-300"
 }`}
 >
 {statusLabel}
 </span>
 </div>

 <h1 className="mt-5 text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
 {content.titleA}{" "}
 <span className="text-brand-400">
 {content.titleB}
 </span>
 </h1>
 <p className="mt-4 max-w-2xl text-lg text-[var(--ink-quiet)]">{content.subtitle}</p>
 <p className="mt-3 max-w-2xl text-sm text-[var(--ink-faint)]">{statusNote}</p>

 {published && (
 <section
 id="download"
 aria-labelledby="client-download-title"
 className="mt-8 rounded-3xl border border-line surface-glass-70 p-6 backdrop-blur-xl sm:p-8"
 >
 <h2 id="client-download-title" className="text-2xl font-bold text-[var(--ink)]">
 {published.copy.downloadTitle}
 </h2>
 <p className="mt-2 text-sm text-[var(--ink-muted)]">{published.copy.downloadNote}</p>
 <ul className="mt-5 grid gap-3 sm:grid-cols-2">
 {published.release.assets.map((asset) => {
 const key = (asset.platform === "linux" ? `linux-${asset.kind}` : `${asset.platform}-${asset.arch}`) as DownloadKey;
 return (
 <li key={`${asset.platform}-${asset.arch}-${asset.kind}`}>
 <a
 href={asset.url}
 className="flex items-center gap-3 rounded-2xl border border-line surface-raised px-4 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:border-brand-400"
 >
 <Download size={16} aria-hidden="true" className="shrink-0 text-brand-300" />
 <span className="min-w-0 flex-1">{published.copy.labels[key] ?? asset.kind}</span>
 <span className="shrink-0 text-xs font-semibold tabular-nums text-[var(--ink-faint)]">
 .{asset.kind}
 {asset.size > 0 ? ` · ${Math.round(asset.size / 1_000_000)} MB` : ""}
 </span>
 </a>
 </li>
 );
 })}
 </ul>
 {unsignedWindows && (
 <div className="mt-4 rounded-2xl border border-amber-400/30 bg-amber-400/10 p-4 text-sm">
 <p className="font-semibold text-[var(--ink)]">{published.copy.unsignedWinTitle}</p>
 <p className="mt-1 leading-6 text-[var(--ink-muted)]">{published.copy.unsignedWinText}</p>
 </div>
 )}
 {published.release.pageUrl && (
 <a
 href={published.release.pageUrl}
 className="mt-4 inline-flex text-xs font-semibold text-[var(--ink-muted)] underline underline-offset-4 hover:text-[var(--ink)]"
 >
 {published.copy.allFiles}
 </a>
 )}
 </section>
 )}

 {/* Sito o app: perché scaricare il client. Su mobile ogni argomento
 diventa una scheda con le due colonne una sotto l'altra. */}
 {content.comparison && (
 <section aria-labelledby="client-comparison-title" className="mt-10">
 <h2 id="client-comparison-title" className="text-2xl font-bold text-[var(--ink)]">
 {content.comparison.title}
 </h2>
 <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--ink-muted)]">{content.comparison.subtitle}</p>
 <div className="mt-6 hidden grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] gap-x-6 border-b border-line-strong pb-3 text-xs font-bold text-[var(--ink-muted)] md:grid">
 <span />
 <span className="flex items-center gap-2"><Globe size={14} aria-hidden="true" />{content.comparison.webLabel}</span>
 <span className="flex items-center gap-2 text-brand-300"><Icon size={14} aria-hidden="true" />{content.comparison.clientLabel}</span>
 </div>
 <dl className="mt-4 space-y-3 md:mt-0 md:space-y-0">
 {content.comparison.rows.map((row) => (
 <div
 key={row.topic}
 className="rounded-2xl border border-line-hair surface-tint-faint p-4 md:grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-x-6 md:rounded-none md:border-0 md:border-b md:border-line md:bg-transparent md:px-0 md:py-4"
 >
 <dt className="text-sm font-bold text-[var(--ink)]">{row.topic}</dt>
 <dd className="mt-3 text-sm leading-6 text-[var(--ink-muted)] md:mt-0">
 <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-[var(--ink-faint)] md:hidden"><Globe size={12} aria-hidden="true" />{content.comparison!.webLabel}</span>
 {row.web}
 </dd>
 <dd className="mt-3 text-sm leading-6 text-[var(--ink-quiet)] md:mt-0">
 <span className="mb-1 flex items-center gap-1.5 text-xs font-bold text-brand-300 md:hidden"><Icon size={12} aria-hidden="true" />{content.comparison!.clientLabel}</span>
 {row.client}
 </dd>
 </div>
 ))}
 </dl>
 <p className="mt-4 text-sm font-semibold text-[var(--ink-quiet)]">{content.comparison.note}</p>
 </section>
 )}

 {/* Installazione: comandi veri dove esistono, passi descrittivi
 altrove (nessun percorso inventato per i client non pubblicati).
 Con una release pubblicata il download sta già in alto. */}
 {!published && (
 <div className="mt-10 rounded-3xl border border-line surface-glass-70 p-6 backdrop-blur-xl sm:p-8">
 <div className="flex items-center gap-3">
 <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500/15 text-brand-300">
 <Icon size={18} />
 </span>
 <h2 className="text-2xl font-bold text-[var(--ink)]">{content.installTitle}</h2>
 </div>
 <p className="mt-3 text-sm text-[var(--ink-muted)]">{content.installNote}</p>

 <ol className="mt-5 space-y-3">
 {content.installSteps.map((step, i) => (
 <li key={step.label} className="flex gap-3">
 <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full surface-tint text-xs font-bold text-[var(--ink-quiet)]">
 {i + 1}
 </span>
 <div className="min-w-0 flex-1">
 <p className="text-sm font-semibold text-[var(--ink-emphasis)]">
 {step.label}
 </p>
 {step.code && (
 <div className="mt-2">
 <CommandCopy command={step.code} />
 </div>
 )}
 </div>
 </li>
 ))}
 </ol>
 </div>
 )}

 {/* Cosa saprà fare */}
 <div className="mt-14">
 <h2 className="text-2xl font-bold text-[var(--ink)]">{content.featuresTitle}</h2>
 <div className="mt-6 grid gap-4 sm:grid-cols-2">
 {content.features.map((f) => (
 <div
 key={f.title}
 className="rounded-2xl border border-line-hair surface-tint-faint p-5"
 >
 <div className="flex items-center gap-2">
 <Check size={14} className="shrink-0 text-emerald-400" />
 <h3 className="text-base font-bold text-[var(--ink)]">{f.title}</h3>
 </div>
 <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{f.text}</p>
 </div>
 ))}
 </div>
 </div>

 {/* Invito all'azione */}
 <div className="mt-14 rounded-3xl border border-line surface-glass-70 p-6 text-center backdrop-blur-xl sm:p-8">
 <h2 className="text-2xl font-bold text-[var(--ink)]">{content.ctaTitle}</h2>
 <p className="mx-auto mt-3 max-w-xl text-[var(--ink-muted)]">{content.ctaText}</p>
 <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
 <Link
 href={primaryHref}
 className="inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400"
 >
 {published ? published.copy.ctaLabel : content.ctaLabel}
 <ArrowRight size={14} />
 </Link>
 <Link
 href="/apps"
 className="inline-flex items-center rounded-full border border-line surface-raised px-6 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:border-line-strong-hover"
 >
 {content.backLabel}
 </Link>
 </div>
 </div>
 </section>

 <Footer />
 </main>
 );
}
