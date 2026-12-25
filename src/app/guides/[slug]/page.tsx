import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/LocaleLink";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import PageTitle from "@/components/ui/PageTitle";
import { GUIDES_INDEX, GUIDES_UPDATED, getGuide, guideLocale, isGuideSlug } from "@/content/guides";
import { getLocale } from "@/lib/i18n/locale";
import { breadcrumbLd, faqLd, localeAlternates, pageSeo } from "@/lib/seo";
import { getSiteUrl } from "@/lib/site-url";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isGuideSlug(slug)) notFound();
  const locale = guideLocale(await getLocale());
  const guide = getGuide(slug, locale);
  return pageSeo({ title: guide.metaTitle, description: guide.description, path: `/guides/${slug}`, locale });
}

export default async function GuidePage({ params }: Props) {
  const { slug } = await params;
  if (!isGuideSlug(slug)) notFound();
  const locale = guideLocale(await getLocale());
  const guide = getGuide(slug, locale);
  const copy = GUIDES_INDEX[locale];
  const path = `/guides/${slug}`;
  const publisher = { "@id": `${getSiteUrl()}/#organization` };

  return (
    <main className="min-h-dvh surface-base">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: guide.title,
          description: guide.description,
          inLanguage: locale,
          dateModified: GUIDES_UPDATED,
          mainEntityOfPage: localeAlternates(path, locale).canonical,
          author: publisher,
          publisher,
        }}
      />
      <JsonLd data={faqLd(guide.faq)} />
      <JsonLd data={breadcrumbLd(locale, [[copy.title, "/guides"], [guide.title, path]])} />
      <Navbar />
      <article lang={locale} dir="ltr" className="mx-auto max-w-3xl px-4 pb-24 pt-28 sm:px-6">
        <Link href="/guides" className="mb-8 inline-flex text-sm font-semibold text-[var(--ink-muted)] hover:text-[var(--ink)]">
          &larr; {copy.title}
        </Link>
        <PageTitle title={guide.title} />
        <p className="mt-4 text-sm text-[var(--ink-muted)]">
          AgentCloud &middot; {copy.updated}{" "}
          <time dateTime={GUIDES_UPDATED}>
            {new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(GUIDES_UPDATED))}
          </time>
        </p>
        <p className="mt-8 text-lg leading-8 text-[var(--ink)]">{guide.answer}</p>

        {guide.sections.map((section) => (
          <div key={section.title} className="mt-12">
            <h2 className="text-2xl font-bold tracking-tight text-[var(--ink)]">{section.title}</h2>
            {section.text.map((text) => (
              <p key={text} className="mt-4 leading-7 text-[var(--ink-quiet)]">{text}</p>
            ))}
            {section.list && (
              <ul className="mt-4 list-disc space-y-2 ps-5 leading-7 text-[var(--ink-quiet)]">
                {section.list.map((item) => <li key={item}>{item}</li>)}
              </ul>
            )}
            {section.table && (
              <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label={section.title}>
                <table className="w-full min-w-[34rem] text-start text-sm text-[var(--ink-quiet)]">
                  <thead>
                    <tr className="border-b border-line">
                      {section.table.headers.map((h, i) =>
                        h ? <th key={h} scope="col" className="py-3 pe-4 text-start font-bold text-[var(--ink)]">{h}</th> : <td key={i} />,
                      )}
                    </tr>
                  </thead>
                  <tbody>
                    {section.table.rows.map(([head, ...cells]) => (
                      <tr key={head} className="border-b border-line-hair align-top">
                        <th scope="row" className="py-3 pe-4 text-start font-semibold text-[var(--ink)]">{head}</th>
                        {cells.map((cell, i) => <td key={i} className="py-3 pe-4">{cell}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ))}

        <div className="mt-12">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--ink)]">{copy.faqTitle}</h2>
          {guide.faq.map((item) => (
            <div key={item.q} className="mt-6">
              <h3 className="font-bold text-[var(--ink)]">{item.q}</h3>
              <p className="mt-2 leading-7 text-[var(--ink-quiet)]">{item.a}</p>
            </div>
          ))}
        </div>

        <div className="mt-16 border-t border-line pt-10">
          <h2 className="text-2xl font-bold tracking-tight text-[var(--ink)]">{copy.ctaTitle}</h2>
          <p className="mt-3 text-[var(--ink-muted)]">{copy.ctaText}</p>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <Link href="/signup" className="rounded-full bg-brand-500 px-6 py-3 text-sm font-bold text-[var(--ink)] transition-colors hover:bg-brand-400">
              {copy.cta}
            </Link>
            <Link href="/agents" className="text-sm font-bold text-[var(--ink)] hover:underline">{copy.agents}</Link>
          </div>
        </div>
      </article>
      <Footer />
    </main>
  );
}
