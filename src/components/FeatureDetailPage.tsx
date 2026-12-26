/**
 * Layout della pagina di dettaglio di una funzionalità (`/features/<slug>`).
 *
 * Perché esiste: in home il pulsante "Vedi dettagli" apriva solo tre righe
 * dentro la card. Ora porta a questa pagina, che riprende quei tre punti
 * (tradotti nel dizionario) e li amplia con benefici, passi e un invito
 * all'azione.
 *
 * Server component: tutto il testo arriva dal dizionario o da
 * `lib/i18n/featureDetails.ts`, così nessun contenuto finisce nel bundle JS.
 */
import Link from "@/components/LocaleLink";
import type { LucideIcon } from "@/components/icons";
import {
 ArrowLeft,
 ArrowRight,
 Bot,
 Check,
 LayoutDashboard,
 MessagesSquare,
 PlugZap,
 Timer,
} from "@/components/icons";
import Navbar from "./Navbar";
import Footer from "./Footer";
import type { FeatureDetailContent, FeatureSlug } from "@/lib/i18n/featureDetails";

// Icone allineate per slug con la sezione Funzionalità della home.
const ICONS: Record<FeatureSlug, LucideIcon> = {
 agents: Bot,
 "agents-autonomous": Timer,
 integrations: PlugZap,
 chat: MessagesSquare,
 dashboard: LayoutDashboard,
};

export default function FeatureDetailPage({
 slug,
 content,
 highlights,
 related,
}: {
 slug: FeatureSlug;
 content: FeatureDetailContent;
 /** I tre punti "in sintesi", dal dizionario della lingua attiva. */
 highlights: string[];
 related: { label: string; href: string }[];
}) {
 const Icon = ICONS[slug];

 return (
 <main className="relative min-h-dvh overflow-x-hidden surface-base">
 <div className="pointer-events-none fixed inset-0">
 <div className="absolute inset-0 dark-gradient-main" />
 <div className="absolute inset-0 opacity-[0.35] page-aurora" />
 </div>

 <Navbar />

 <section className="relative z-content mx-auto max-w-5xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
 <Link
 href="/"
 className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]"
 >
 <ArrowLeft size={13} />
 {content.homeLink}
 </Link>

 <span className="inline-flex items-center gap-2 rounded-full border border-brand-500/30 bg-brand-500/10 px-4 py-1 text-xs font-bold text-brand-300">
 <Icon size={14} />
 {content.badge}
 </span>

 <h1 className="mt-5 text-4xl font-bold tracking-tight text-[var(--ink)] sm:text-5xl">
 {content.titleA}{" "}
 <span className="text-brand-400">
 {content.titleB}
 </span>
 </h1>
 <p className="mt-4 max-w-2xl text-lg text-[var(--ink-quiet)]">{content.subtitle}</p>
 <p className="mt-4 max-w-3xl text-base leading-7 text-[var(--ink-muted)]">
 {content.intro}
 </p>

 {/* In sintesi: gli stessi punti che prima si vedevano espandendo la
 card in home, qui nel contesto della pagina completa. */}
 {highlights.length > 0 && (
 <div className="mt-10 rounded-3xl border border-line surface-glass-70 p-6 backdrop-blur-xl sm:p-8">
 <h2 className="text-xl font-bold text-[var(--ink)]">{content.highlightsTitle}</h2>
 <ul className="mt-4 space-y-2.5">
 {highlights.map((h) => (
 <li key={h} className="flex items-start gap-2.5 text-sm text-[var(--ink-quiet)]">
 <Check size={15} className="mt-0.5 shrink-0 text-emerald-400" />
 <span className="leading-6">{h}</span>
 </li>
 ))}
 </ul>
 </div>
 )}

 {/* Benefici: numerati, così restano leggibili anche a lungo. */}
 <div className="mt-14">
 <h2 className="text-2xl font-bold text-[var(--ink)]">{content.benefitsTitle}</h2>
 <div className="mt-6 grid gap-4 sm:grid-cols-2">
 {content.benefits.map((b, i) => (
 <div
 key={b.title}
 className="rounded-2xl border border-line-hair surface-tint-faint p-5"
 >
 <span className="text-xs font-bold text-brand-400">
 {String(i + 1).padStart(2, "0")}
 </span>
 <h3 className="mt-1.5 text-base font-bold text-[var(--ink)]">{b.title}</h3>
 <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{b.text}</p>
 </div>
 ))}
 </div>
 </div>

 {/* Come funziona, in tre passi. */}
 <div className="mt-14">
 <h2 className="text-2xl font-bold text-[var(--ink)]">{content.stepsTitle}</h2>
 <div className="mt-6 grid gap-4 sm:grid-cols-3">
 {content.steps.map((s, i) => (
 <div
 key={s.title}
 className="rounded-2xl border border-line surface-glass-70 p-5 backdrop-blur-xl"
 >
 <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500/15 text-sm font-bold text-brand-300">
 {i + 1}
 </span>
 <h3 className="mt-3 text-base font-bold text-[var(--ink)]">{s.title}</h3>
 <p className="mt-2 text-sm leading-6 text-[var(--ink-muted)]">{s.text}</p>
 </div>
 ))}
 </div>
 </div>

 {/* Invito all'azione + link alle altre funzionalità. */}
 <div className="mt-14 rounded-3xl border border-line surface-glass-70 p-6 backdrop-blur-xl sm:p-8">
 <h2 className="text-2xl font-bold text-[var(--ink)]">{content.ctaTitle}</h2>
 <p className="mt-3 max-w-2xl text-[var(--ink-muted)]">{content.ctaText}</p>
 <Link
 href={content.ctaHref}
 className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400"
 >
 {content.ctaLabel}
 <ArrowRight size={14} />
 </Link>

 <div className="mt-8 border-t border-line pt-6">
 <p className="text-xs font-bold text-[var(--ink-faint)]">
 {content.relatedTitle}
 </p>
 <div className="mt-3 flex flex-wrap gap-2.5">
 {related.map((r) => (
 <Link
 key={r.href}
 href={r.href}
 className="inline-flex items-center gap-1.5 rounded-full border border-line surface-tint-quiet px-4 py-2 text-sm font-semibold text-[var(--ink-quiet)] transition-colors hover:border-brand-500/30 hover:text-[var(--ink)]"
 >
 {r.label}
 <ArrowRight size={13} />
 </Link>
 ))}
 </div>
 </div>
 </div>
 </section>

 <Footer />
 </main>
 );
}
