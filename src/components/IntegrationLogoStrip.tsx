"use client";

import BrandLogo from "./BrandLogo";
import { useLanguage } from "./LanguageProvider";

const STRIP_BRANDS = [
  { slug: "shopify", name: "Shopify" },
  { slug: "woocommerce", name: "WooCommerce" },
  { slug: "gmail", name: "Gmail" },
  { slug: "whatsapp", name: "WhatsApp" },
  { slug: "instagram", name: "Instagram" },
  { slug: "stripe", name: "Stripe" },
  { slug: "hubspot", name: "HubSpot" },
  { slug: "notion", name: "Notion" },
  { slug: "slack", name: "Slack" },
  { slug: "googlesheets", name: "Google Sheets" },
] as const;

export default function IntegrationLogoStrip() {
  const { dict } = useLanguage();

  return (
    <div
      className="mt-12 border-t border-line/70 pt-8"
      aria-label={dict.hero.integrationsStripLabel}
    >
      <p className="mb-5 text-center text-xs font-semibold uppercase tracking-wider text-[var(--ink-faint)]">
        {dict.hero.integrationsStripLabel}
      </p>
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-10">
        {STRIP_BRANDS.map((brand) => (
          <div
            key={brand.slug}
            title={brand.name}
            className="group flex items-center gap-2 grayscale opacity-55 transition-all duration-200 hover:grayscale-0 hover:opacity-100"
          >
            <BrandLogo slug={brand.slug} size={22} />
            <span className="text-xs font-semibold text-[var(--ink-muted)] transition-colors group-hover:text-[var(--ink)]">
              {brand.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
