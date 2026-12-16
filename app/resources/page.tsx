import { createAnonClient } from "@/lib/supabase/anon";
import ResourcesHub, { type HubStats } from "./ResourcesHub";
import { TIKTOK_PROFILE } from "./tiktok";
import { getFilledResourceSections } from "@/lib/resourceSections";

export const dynamic = "force-dynamic";

type Item = { title: string; cover_url: string | null; created_at: string; category: string };

// Loads how much each library holds and its newest item, so the hub cards
// show what's inside instead of only a description.
async function loadStats(): Promise<HubStats> {
  const empty: HubStats = { ebook: null, review: null, audio: null, visual: null, galleries: 0, trainings: null };
  try {
    const sb = createAnonClient();
    const [itemsRes, galleriesRes, trainingsRes] = await Promise.all([
      sb.from("library_items")
        .select("title,cover_url,created_at,category")
        .eq("published", true)
        .order("created_at", { ascending: false }),
      sb.from("gallery_themes").select("id", { count: "exact", head: true }).eq("published", true),
      sb.from("trainings")
        .select("title,thumbnail_url,created_at")
        .eq("published", true)
        .order("created_at", { ascending: false }),
    ]);

    const items = (itemsRes.data ?? []) as Item[];
    const section = (category: string) => {
      const list = items.filter((i) => i.category === category);
      return list.length ? { count: list.length, latestTitle: list[0].title, latestCover: list[0].cover_url } : null;
    };
    const trainings = (trainingsRes.data ?? []) as { title: string; thumbnail_url: string | null }[];

    return {
      ebook: section("ebook"),
      review: section("review"),
      audio: section("audio"),
      visual: section("visual"),
      galleries: galleriesRes.count ?? 0,
      trainings: trainings.length
        ? { count: trainings.length, latestTitle: trainings[0].title, latestCover: trainings[0].thumbnail_url }
        : null,
    };
  } catch {
    // The hub still works without numbers.
    return empty;
  }
}

// Asks TikTok whether the profile can be embedded (it can't while the account
// is private or marked as under 18). The answer is cached for an hour.
async function tiktokEmbeddable(): Promise<boolean> {
  try {
    const res = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(TIKTOK_PROFILE)}`, {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    if (!res.ok) return false;
    const data = (await res.json()) as { html?: string };
    return typeof data.html === "string" && data.html.includes("tiktok-embed");
  } catch {
    return false;
  }
}

export default async function ResourcesPage() {
  const [stats, tiktok, sections] = await Promise.all([loadStats(), tiktokEmbeddable(), getFilledResourceSections()]);
  return <ResourcesHub stats={stats} tiktok={tiktok} sections={sections} />;
}
