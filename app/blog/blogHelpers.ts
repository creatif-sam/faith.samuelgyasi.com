export type DbPost = {
  id: string;
  title: string;
  title_fr: string | null;
  slug: string;
  category: string;
  excerpt: string | null;
  excerpt_fr: string | null;
  read_time_minutes: number;
  featured_image_url: string | null;
  youtube_url: string | null;
  created_at: string;
  series_id: string | null;
  series_order: number | null;
};

export type BlogSeries = {
  id: string;
  name_en: string;
  name_fr: string;
  slug: string;
  description_en: string | null;
  description_fr: string | null;
  image_url: string | null;
  show_dates: boolean;
  sort_order: number;
};

export const CATEGORY_LABELS: Record<string, { en: string; fr: string }> = {
  "faith": { en: "Faith", fr: "Foi" },
  "problems-and-solutions": { en: "Problems & Solutions", fr: "Problèmes & Solutions" },
  "wisdom": { en: "Wisdom", fr: "Sagesse" },
  "leadership": { en: "Leadership", fr: "Leadership" },
};

export function formatCategorySlug(slug: string): string {
  return slug.split("-").map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}

export function getCategoryLabel(category: string, lang: "en" | "fr"): string {
  const labels = CATEGORY_LABELS[category];
  return labels ? labels[lang] : formatCategorySlug(category);
}

export function getYouTubeId(url: string): string | null {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url.match(regExp);
  return match && match[2].length === 11 ? match[2] : null;
}

// hqdefault always exists for a YouTube video; maxresdefault is missing for
// many uploads and comes back as an error, which left grey cards.
function youtubeThumb(id: string): string {
  return `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
}

type ImageSource = { featured_image_url: string | null; youtube_url?: string | null };

export function getPostImage(post: ImageSource): { url: string; isYoutube: boolean } | null {
  if (post.featured_image_url) {
    const ytId = getYouTubeId(post.featured_image_url);
    if (ytId) return { url: youtubeThumb(ytId), isYoutube: true };
    return { url: post.featured_image_url, isYoutube: false };
  }
  if (post.youtube_url) {
    const ytId = getYouTubeId(post.youtube_url);
    if (ytId) return { url: youtubeThumb(ytId), isYoutube: true };
  }
  return null;
}

// Hosts allowed in next.config.ts images.remotePatterns. Any other host is
// rendered without the optimizer, since next/image throws on unknown hosts.
export function isOptimizableImage(url: string): boolean {
  try {
    const { protocol, hostname } = new URL(url);
    if (protocol !== "https:") return false;
    return (
      hostname === "img.youtube.com" ||
      hostname.endsWith(".supabase.co") ||
      hostname.endsWith(".supabase.com")
    );
  } catch {
    // Relative paths (e.g. /images/x.png) are served by this site.
    return url.startsWith("/");
  }
}
