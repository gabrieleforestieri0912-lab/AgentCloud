import { NextResponse } from "next/server";
import { CHANGELOG_ENTRIES } from "@/content/changelog/entries";
import { getSiteUrl } from "@/lib/site-url";

export const dynamic = "force-static";
export const revalidate = 3600;

export async function GET() {
  const baseUrl = getSiteUrl();

  const itemsXml = CHANGELOG_ENTRIES.map((entry) => {
    const itemUrl = `${baseUrl}/changelog#${entry.id}`;
    const pubDate = new Date(entry.isoDate).toUTCString();
    const categoriesXml = entry.tags
      .map((tag) => `<category>${tag}</category>`)
      .join("\n      ");

    const changesListHtml = entry.changes
      .map((c) => {
        const text = typeof c === "string" ? c : c.text;
        const tag = typeof c === "string" ? "" : c.tag ? `[${c.tag}] ` : "";
        return `<li>${tag}${text}</li>`;
      })
      .join("");

    const descriptionHtml = `
      <p>${entry.summary}</p>
      <ul>${changesListHtml}</ul>
      ${entry.docLink ? `<p><a href="${baseUrl}${entry.docLink.href}">Related Docs: ${entry.docLink.label}</a></p>` : ""}
    `.trim();

    return `
    <item>
      <title><![CDATA[${entry.title} (${entry.version || entry.date})]]></title>
      <link>${itemUrl}</link>
      <guid isPermaLink="true">${itemUrl}</guid>
      <pubDate>${pubDate}</pubDate>
      ${categoriesXml}
      <description><![CDATA[${descriptionHtml}]]></description>
    </item>`.trim();
  }).join("\n");

  const rssXml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>AgentCloud Changelog</title>
    <link>${baseUrl}/changelog</link>
    <description>Latest product releases, new agent capabilities, integrations, and improvements to AgentCloud.</description>
    <language>en</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${baseUrl}/changelog/rss.xml" rel="self" type="application/rss+xml" />
    ${itemsXml}
  </channel>
</rss>`.trim();

  return new NextResponse(rssXml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "s-maxage=3600, stale-while-revalidate",
    },
  });
}

