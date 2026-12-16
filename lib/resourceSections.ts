import { unstable_cache } from "next/cache";
import { createAnonClient } from "@/lib/supabase/anon";

/** The pages under /resources, by the last part of their address. */
export const RESOURCE_SECTIONS = ["ebooks", "reviews", "audio", "visual", "trainings"] as const;
export type ResourceSection = (typeof RESOURCE_SECTIONS)[number];

// Asked on every page (the menu needs it), so the answer is kept for 5 minutes.
const load = unstable_cache(async (): Promise<ResourceSection[]> => {
  const sb = createAnonClient();
  const [items, galleries, trainings] = await Promise.all([
    sb.from("library_items").select("category").eq("published", true),
    sb.from("gallery_themes").select("id").eq("published", true).limit(1),
    sb.from("trainings").select("id").eq("published", true).limit(1),
  ]);
  const error = items.error ?? galleries.error ?? trainings.error;
  if (error) throw new Error(error.message); // errors aren't cached
  const has = (category: string) => (items.data ?? []).some((i) => i.category === category);
  const filled: Record<ResourceSection, boolean> = {
    ebooks: has("ebook"),
    reviews: has("review"),
    audio: has("audio"),
    visual: has("visual") || !!galleries.data?.length,
    trainings: !!trainings.data?.length,
  };
  return RESOURCE_SECTIONS.filter((s) => filled[s]);
}, ["resource-sections"], { revalidate: 300 });

/** Resource pages that have something published. If that can't be checked, all of them. */
export async function getFilledResourceSections(): Promise<ResourceSection[]> {
  try { return await load(); } catch { return [...RESOURCE_SECTIONS]; }
}
