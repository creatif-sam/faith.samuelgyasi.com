// RSS feed of the Faith Journal, one per language: /en/blog/rss.xml and
// /fr/blog/rss.xml (proxy.ts rewrites both here and sets x-locale).
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { resolveLocale, SITE_URL } from "@/lib/seo";
import { getCategoryLabel } from "../blogHelpers";

export const dynamic = "force-dynamic";

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const lang = resolveLocale((await headers()).get("x-locale"));
  const supabase = await createClient();
  const { data: posts } = await supabase
    .from("blog_posts")
    .select("title,title_fr,slug,category,excerpt,excerpt_fr,created_at")
    .eq("published", true)
    .order("created_at", { ascending: false })
    .limit(50);

  const channelTitle = lang === "fr" ? "Journal de Foi — Samuel Kobina Gyasi" : "Faith Journal — Samuel Kobina Gyasi";
  const channelDesc =
    lang === "fr"
      ? "Réflexions sur les Écritures, la conviction sacrée et la pratique quotidienne de faire confiance à Dieu à chaque pas."
      : "Reflections on scripture, sacred conviction, and the daily practice of trusting God with every step.";
  const blogUrl = `${SITE_URL}/${lang}/blog`;
  const feedUrl = `${blogUrl}/rss.xml`;

  const items = (posts ?? [])
    .map((p) => {
      const title = lang === "fr" && p.title_fr ? p.title_fr : p.title;
      const excerpt = (lang === "fr" && p.excerpt_fr ? p.excerpt_fr : p.excerpt) ?? "";
      const url = `${blogUrl}/${p.slug}`;
      return `    <item>
      <title>${escapeXml(title)}</title>
      <link>${escapeXml(url)}</link>
      <guid isPermaLink="true">${escapeXml(url)}</guid>
      <pubDate>${new Date(p.created_at).toUTCString()}</pubDate>
      <category>${escapeXml(getCategoryLabel(p.category, lang))}</category>
      <description>${escapeXml(excerpt)}</description>
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(channelTitle)}</title>
    <link>${escapeXml(blogUrl)}</link>
    <description>${escapeXml(channelDesc)}</description>
    <language>${lang === "fr" ? "fr-FR" : "en-GB"}</language>
    <atom:link href="${escapeXml(feedUrl)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
