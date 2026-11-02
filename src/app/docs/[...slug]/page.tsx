import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight, Sparkles } from "lucide-react";
import { getLocale } from "@/lib/i18n/locale";
import { pageSeo } from "@/lib/seo";
import {
  DOC_PAGES,
  DOC_SECTIONS,
  getDocPageBySlug,
  getAdjacentDocPages,
} from "@/content/docs";
import DocTableOfContents from "@/components/docs/DocTableOfContents";
import DocBlockRenderer from "@/components/docs/DocBlockRenderer";
import DocNavigationFooter from "@/components/docs/DocNavigationFooter";

export const revalidate = 3600;

export async function generateStaticParams() {
  return DOC_PAGES.map((page) => ({
    slug: page.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getDocPageBySlug(slug);
  if (!page) notFound();

  const locale = await getLocale();
  return pageSeo({
    title: `${page.title} — AgentCloud Documentation`,
    description: page.description,
    path: `/docs/${page.slug.join("/")}`,
    locale,
  });
}

export default async function DocDetailPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const page = getDocPageBySlug(slug);

  if (!page) {
    notFound();
  }

  const section = DOC_SECTIONS.find((s) => s.id === page.sectionId);
  const { prev, next } = getAdjacentDocPages(page.slug);

  // Structured data (BreadcrumbList + Article)
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Documentation",
        item: "https://www.agentcloud.agency/docs",
      },
      ...(section
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: section.title,
              item: `https://www.agentcloud.agency/docs#${section.id}`,
            },
          ]
        : []),
      {
        "@type": "ListItem",
        position: 3,
        name: page.title,
        item: `https://www.agentcloud.agency/docs/${page.slug.join("/")}`,
      },
    ],
  };

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: page.title,
    description: page.description,
    url: `https://www.agentcloud.agency/docs/${page.slug.join("/")}`,
    dateModified: page.updatedAt || new Date().toISOString(),
    publisher: {
      "@type": "Organization",
      name: "AgentCloud",
      logo: {
        "@type": "ImageObject",
        url: "https://www.agentcloud.agency/agentcloud.png",
      },
    },
  };

  return (
    <div className="flex flex-col lg:flex-row min-w-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleLd) }}
      />

      {/* Central reading column: max width ~72ch for optimal typography */}
      <article className="flex-1 min-w-0 p-6 sm:p-10 lg:p-12 max-w-[76ch]">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumbs" className="mb-6 flex items-center gap-1.5 text-xs text-neutral-400">
          <Link href="/docs" className="hover:text-white transition-colors">
            Docs
          </Link>
          {section && (
            <>
              <ChevronRight size={12} className="text-neutral-600" />
              <span>{section.title}</span>
            </>
          )}
          <ChevronRight size={12} className="text-neutral-600" />
          <span className="text-neutral-200 font-medium line-clamp-1">
            {page.title}
          </span>
        </nav>

        {/* Page Header */}
        <header className="mb-8 border-b border-white/10 pb-8">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            {page.title}
          </h1>
          <p className="mt-3 text-base sm:text-lg text-neutral-300 leading-relaxed">
            {page.description}
          </p>
        </header>

        {/* Mobile TOC collapsible details */}
        <DocTableOfContents headings={page.headings} />

        {/* Main Content Blocks */}
        <DocBlockRenderer blocks={page.blocks} />

        {/* Bottom Navigation */}
        <DocNavigationFooter
          prev={prev}
          next={next}
          currentPageTitle={page.title}
        />
      </article>

      {/* Desktop TOC sticky aside */}
      <div className="hidden lg:block shrink-0">
        <DocTableOfContents headings={page.headings} />
      </div>
    </div>
  );
}

