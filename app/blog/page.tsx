import type { Metadata } from "next";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { resolveLocale, pageAlternates, SITE_URL } from "@/lib/seo";
import BlogListClient from "./BlogListClient";

export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ series?: string | string[] }>;
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const lang = resolveLocale((await headers()).get("x-locale"));
  const rss = { "application/rss+xml": `${SITE_URL}/${lang}/blog/rss.xml` };
  const seriesParam = (await searchParams).series;
  const seriesSlug = typeof seriesParam === "string" ? seriesParam : undefined;

  // A series page (?series=slug) gets its own title, description and image,
  // so a shared link to a series doesn't look like the main journal.
  if (seriesSlug) {
    const supabase = await createClient();
    const { data: series } = await supabase
      .from("blog_series")
      .select("name_en,name_fr,description_en,description_fr,image_url")
      .eq("slug", seriesSlug)
      .eq("published", true)
      .maybeSingle();
    if (series) {
      const name = lang === "fr" ? series.name_fr : series.name_en;
      const description = (lang === "fr" ? series.description_fr : series.description_en) ?? undefined;
      const images = series.image_url ? [{ url: series.image_url }] : undefined;
      return {
        title: `${name} — ${lang === "fr" ? "Journal de Foi" : "Faith Journal"}`,
        description,
        openGraph: { title: name, description, images },
        twitter: { card: images ? "summary_large_image" : "summary", title: name, description, images },
        alternates: { ...pageAlternates(lang, `/blog?series=${encodeURIComponent(seriesSlug)}`), types: rss },
      };
    }
  }

  const title = lang === "fr" ? "Journal de Foi" : "Faith Journal";
  const description =
    lang === "fr"
      ? "Réflexions sur les Écritures, la conviction sacrée et la pratique quotidienne de faire confiance à Dieu à chaque pas."
      : "Reflections on scripture, sacred conviction, and the daily practice of trusting God with every step.";
  return {
    title,
    description,
    openGraph: { title: `${title} — Samuel Kobina Gyasi`, description },
    alternates: { ...pageAlternates(lang, "/blog"), types: rss },
  };
}

export default async function FaithBlogPage() {
  const supabase = await createClient();
  const [{ data: posts }, { data: seriesList }] = await Promise.all([
    supabase
      .from("blog_posts")
      .select("id,title,title_fr,slug,category,excerpt,excerpt_fr,read_time_minutes,featured_image_url,youtube_url,created_at,series_id,series_order")
      .eq("published", true)
      .order("created_at", { ascending: false }),
    supabase
      .from("blog_series")
      .select("id,name_en,name_fr,slug,description_en,description_fr,image_url,show_dates,sort_order")
      .eq("published", true)
      .order("sort_order", { ascending: true }),
  ]);

  return <BlogListClient initialPosts={posts ?? []} initialSeriesList={seriesList ?? []} />;
}
