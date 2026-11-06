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
      href: "https://www.linkedin.com/in/agent-cloud-323218431/",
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

  const columns: Array<{ title: string; links: Array<{ label: string; href: string }> }> = [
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
        { label: dict.apps.cliTitle, href: "/cli" },
        { label: dict.apps.extTitle, href: "/extension" },
        { label: dict.apps.desktopTitle, href: "/desktop" },
        { label: dict.mobile.badge, href: "/mobile" },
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
        { label: dict.footer.faq, href: "/#faq" },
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
      ],
    },
  ];

  return (
    <footer className="relative border-t border-white/5 bg-black pb-[env(safe-area-inset-bottom)] text-white">
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-brand-500/70 to-transparent" />
      <div
        className="pointer-events-none absolute inset-0 select-none"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 0%, rgba(3,139,254,0.08), transparent 45%), radial-gradient(circle at 85% 100%, rgba(217,70,239,0.05), transparent 50%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl 3xl:max-w-[1720px] px-6 lg:px-8">
        {/* Blocco brand + colonne di link: il brand prende due colonne su
            sette, le cinque colonne di link hanno tutte la stessa larghezza. */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 py-16 sm:py-20 md:grid-cols-3 lg:grid-cols-7">
          {/* Colonna brand: identità e contatti diretti */}
          <div className="col-span-2 flex flex-col items-start gap-4 md:col-span-3 lg:col-span-2 lg:pr-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="relative h-8 w-8">
                <Image src="/agentcloud.png" alt="AgentCloud" fill className="object-cover" sizes="32px" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">AgentCloud</span>
            </Link>
            <p className="text-sm font-semibold text-neutral-400 select-none">{dict.footer.tagline}</p>
            <div className="flex flex-col gap-1 text-sm font-semibold text-neutral-400">
              <a href="tel:+393519863021" className="transition-colors hover:text-white">
                {dict.footer.phone}
              </a>
              <a href="mailto:info@agentcloud.agency" className="transition-colors hover:text-white">
                {dict.footer.email}
              </a>
            </div>
          </div>

          {/* Colonne di link raggruppate per tema */}
          {columns.map(({ title, links }) => (
            <div key={title} className="flex flex-col gap-3">
              <span className="text-xs font-bold uppercase tracking-wider text-neutral-400">
                {title}
              </span>
              <ul className="flex flex-col gap-0.5">
                {links.map(({ label, href }) => (
                  <li key={label}>
                    <Link
                      href={href}
                      className="block py-1 text-sm font-bold text-neutral-300 hover:text-white transition-colors"
                    >
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Barra in basso: copyright e lingua a sinistra, social a destra */}
        <div className="flex flex-col gap-4 border-t border-white/10 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <span className="text-sm font-semibold text-neutral-500 select-none">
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
                className="group inline-flex h-10 w-10 items-center justify-center text-neutral-500 hover:text-white transition-colors"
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
