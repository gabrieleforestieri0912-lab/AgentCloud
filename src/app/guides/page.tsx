import type { Metadata } from "next";
import Link from "@/components/LocaleLink";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageTitle from "@/components/ui/PageTitle";
import { GUIDES_INDEX, GUIDE_SLUGS, getGuide, guideLocale } from "@/content/guides";
import { getLocale } from "@/lib/i18n/locale";
import { pageSeo } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const locale = guideLocale(await getLocale());
  const { title, description } = GUIDES_INDEX[locale];
  return pageSeo({ title, description, path: "/guides", locale });
}

export default async function GuidesPage() {
  const locale = guideLocale(await getLocale());
  const copy = GUIDES_INDEX[locale];
  return (
    <main className="min-h-dvh surface-base">
      <Navbar />
      <div lang={locale} dir="ltr" className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6">
        <PageTitle title={copy.title} />
        <p className="mt-5 text-lg text-[var(--ink-quiet)]">{copy.description}</p>
        <ul className="mt-12 divide-y divide-[var(--line)]">
          {GUIDE_SLUGS.map((slug) => {
            const guide = getGuide(slug, locale);
            return (
              <li key={slug} className="py-6">
                <h2 className="text-xl font-bold text-[var(--ink)]">
                  <Link href={`/guides/${slug}`} className="hover:underline">
                    {guide.title}
                  </Link>
                </h2>
                <p className="mt-2 text-[var(--ink-muted)]">{guide.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
      <Footer />
    </main>
  );
}
