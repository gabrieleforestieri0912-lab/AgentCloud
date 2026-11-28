"use client";

/**
 * Footer globale: blocco brand a sinistra (logo, tagline, contatti) e
 * colonne di link raggruppate per tema — Prodotto, App ed estensioni,
 * Soluzioni, Azienda, Note legali — con in basso copyright, lingua e social.
 * Testi dal dizionario i18n attivo; nessun link a pagina inesistente.
 */
import Link from "next/link";
import Image from "next/image";
import BrandIcon from "./BrandIcon";
import { BRANDS } from "@/lib/brands";
import { useLanguage } from "./LanguageProvider";
import { CONSENT_MANAGE_EVENT } from "@/lib/consent/config";
import LanguageToggle from "./LanguageToggle";
import { getSolutionNavItems, SOLUTION_PATHS } from "@/lib/i18n/solutions";

export default function Footer() {
 const { dict, locale } = useLanguage();

 // Profili social reali, mostrati con i loro marchi ufficiali (X, Instagram,
 // LinkedIn) e link alle URL verificate.
 const socialLinks = [
 { label: "X (Twitter)", href: "https://x.com/AgentCloud2k", brand: "x" },
 {
 label: "Instagram",
 href: "https://www.instagram.com/_agentcloud/",
 brand: "instagram",
 },
 {
 label: "LinkedIn",
 href: "https://www.linkedin.com/company/agentcloud-agency/",
 brand: "linkedin",
 },
 ];

 const SocialGlyph = ({ brand, size }: { brand: string; size: number }) => {
 const def = BRANDS[brand];
 if (!def) return null;
 return (
 <BrandIcon
 brand={def}
 size={size}
 color="currentColor"
 className="opacity-70 group-hover:opacity-100 transition-opacity"
 />
 );
 };

 // Le soluzioni usano le stesse voci corte della navbar: una colonna per
 // ogni soluzione, verso la sua pagina dedicata.
 const solutionLinks = getSolutionNavItems(locale).map((item) => ({
 label: item.title,
 href: SOLUTION_PATHS[item.slug],
 }));

 const columns: Array<{
 title: string;
 links: Array<{ label: string; href: string; onClick?: () => void }>;
 }> = [
 {
 title: dict.footer.product,
 links: [
 { label: dict.navbar.marketplace, href: "/agents" },
 { label: dict.footer.bundles, href: "/bundles" },
 { label: dict.navbar.integrations, href: "/integrations" },
 { label: dict.navbar.skills, href: "/skills" },
 { label: dict.navbar.plugins, href: "/plugins" },
 { label: dict.navbar.pricing, href: "/#pricing" },
 ],
 },
 {
 title: dict.navbar.appsLabel,
 links: [
 { label: dict.chat.aiChat, href: "/chat" },
 { label: dict.navbar.appsLabel, href: "/apps" },
 { label: `${dict.apps.cliTitle} (${dict.apps.soon})`, href: "/cli" },
 { label: `${dict.apps.extTitle} (${dict.apps.soon})`, href: "/extension" },
 { label: `${dict.apps.desktopTitle} (${dict.apps.soon})`, href: "/desktop" },
 { label: `${dict.mobile.badge} (${dict.apps.soon})`, href: "/mobile" },
 ],
 },
 {
 title: dict.navbar.solutions,
 links: solutionLinks,
 },
 {
 title: dict.footer.company,
 links: [
 { label: dict.footer.about, href: "/about" },
 { label: dict.navbar.resources.docs.label, href: "/docs" },
 { label: dict.navbar.resources.help.label, href: "/help" },
 { label: dict.navbar.resources.changelog.label, href: "/changelog" },
 { label: dict.footer.faq, href: "/faq" },
 { label: dict.footer.contact, href: "/contact" },
 ],
 },
 {
 title: dict.footer.legal,
 links: [
 { label: dict.footer.privacy, href: "/privacy" },
 { label: dict.footer.terms, href: "/terms" },
 { label: dict.footer.refunds, href: "/refunds" },
 { label: dict.navbar.security, href: "/security" },
 { label: dict.footer.cookiePolicy, href: "/cookie-policy" },
 {
 label: dict.footer.manageCookies,
 href: "/cookie-policy",
 // Riapre il pannello del consenso senza navigare: il banner è
 // montato nel layout e ascolta l'evento.
 onClick: () =>
 window.dispatchEvent(new CustomEvent(CONSENT_MANAGE_EVENT)),
 },
 ],
 },
 ];

 return (
 <footer className="relative border-t border-line-hair surface-footer pb-[env(safe-area-inset-bottom)] text-[var(--ink)]"> <div className="pointer-events-none absolute inset-0 select-none page-aurora" />

 <div className="relative mx-auto max-w-[var(--container-page)] 3xl:max-w-[var(--container-wide)] px-6 lg:px-8">
 {/* Blocco brand + colonne di link: il brand prende due colonne su
 sette, le cinque colonne di link hanno tutte la stessa larghezza. */}
 <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-16 sm:py-20 md:grid-cols-3 lg:grid-cols-7">
 {/* Colonna brand: identità e contatti diretti */}
 <div className="col-span-2 flex flex-col items-start gap-4 md:col-span-3 lg:col-span-2 lg:pr-6">
 <Link href="/" className="flex items-center gap-2.5 group">
 <div className="relative h-8 w-8">
 <Image src="/agentcloud.png" alt="" aria-hidden fill className="object-cover" sizes="32px" />
 </div>
 <span className="text-xl font-bold tracking-tight text-[var(--ink)]">AgentCloud</span>
 </Link>
 <p className="text-sm font-semibold text-[var(--ink-muted)] select-none">{dict.footer.tagline}</p>
 <div className="flex flex-col gap-1 text-sm font-semibold text-[var(--ink-muted)]">
 <a href={`mailto:${dict.footer.email}`} className="py-1 transition-colors hover:text-[var(--ink)]">
 {dict.footer.email}
 </a>
 </div>
 </div>

 {/* Colonne di link raggruppate per tema */}
 {columns.map(({ title, links }) => (
 <div key={title} className="flex flex-col gap-3">
 <span className="text-base font-semibold leading-5 text-black">
 {title}
 </span>
 <ul className="flex flex-col gap-0.5">
 {links.map(({ label, href, onClick }) => (
 <li key={label}>
 {onClick ? (
 // Voce azione (es. "Gestisci cookie"): non naviga, apre il pannello.
 <button
 type="button"
 onClick={onClick}
 className="block w-full py-1 text-left text-sm font-normal text-[var(--ink-quiet)] hover:text-[var(--ink)] transition-colors"
 >
 {label}
 </button>
 ) : (
 <Link
 href={href}
 className="block py-1 text-sm font-normal text-[var(--ink-quiet)] hover:text-[var(--ink)] transition-colors"
 >
 {label}
 </Link>
 )}
 </li>
 ))}
 </ul>
 </div>
 ))}
 </div>

 {/* Ragione sociale: P.IVA e indirizzo da aggiungere con dati reali. *}
 <div className="border-t border-line-hair py-4 text-center text-xs text-[var(--ink-faint)]">
 <p>AgentCloud di Gabriele Forestieri &middot; info@agentcloud.agency</p>
 </div>

 {/* Barra in basso: copyright e lingua a sinistra, social a destra */}
 <div className="flex flex-col gap-4 border-t border-line py-8 sm:flex-row sm:items-center sm:justify-between">
 <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
 <span className="text-sm font-semibold text-[var(--ink-faint)] select-none">
 {dict.footer.rights}
 </span>
 {/* Si apre verso l'alto (direction="up") perché aprendosi verso
 il basso finirebbe fuori viewport. */}
 <LanguageToggle direction="up" />
 </div>
 <div className="flex items-center gap-1">
 {socialLinks.map(({ label, href, brand }) => (
 <Link
 key={label}
 href={href}
 target="_blank"
 rel="noopener noreferrer"
 className="group inline-flex h-10 w-10 items-center justify-center text-[var(--ink-faint)] hover:text-[var(--ink)] transition-colors"
 aria-label={label}
 >
 <span className="sr-only">{label}</span>
 <SocialGlyph brand={brand} size={18} />
 </Link>
 ))}
 </div>
 </div>
 </div>
 </footer>
 );
}
