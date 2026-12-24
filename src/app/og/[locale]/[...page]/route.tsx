import { CORE_LOCALES, type CoreLocale } from "@/lib/i18n/constants";
import { ogCopy } from "@/lib/og-copy";
import { ogImage } from "@/lib/og-image";

/** Immagine social per lingua: /og/it/plans.png, /og/de/agents/support-agent.png. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; page: string[] }> },
) {
  const { locale, page } = await params;
  const file = page.join("/");
  const copy =
    (CORE_LOCALES as readonly string[]).includes(locale) && file.endsWith(".png")
      ? ogCopy(file.slice(0, -".png".length), locale as CoreLocale)
      : null;
  return copy ? ogImage(...copy) : new Response(null, { status: 404 });
}
