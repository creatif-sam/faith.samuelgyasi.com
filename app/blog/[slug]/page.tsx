import { cache } from "react";
import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { ArticleClient } from "./ArticleClient";
import { resolveLocale, pageAlternates, SITE_URL } from "@/lib/seo";
import { getPostImage } from "../blogHelpers";

export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

/** Posts whose link was corrected: old slug → new slug. */
const RENAMED: Record<string, string> = { "exellence-as-a-skill": "excellence-as-a-skill" };

const RELATED_FIELDS = "id,title,title_fr,slug,category,excerpt,excerpt_fr,read_time_minutes,created_at,featured_image_url";

// One query per request: generateMetadata and the page share this result.
const getPost = cache(async (slug: string) => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("blog_posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();
  return data;
});

// Image used for link previews and structured data. A YouTube link becomes its
// thumbnail; a post with no image gets the generated card from /api/og/blog.
function previewImage(post: { slug: string; featured_image_url: string | null; youtube_url?: string | null }, locale: string) {
  const img = getPostImage(post);
  if (img) return img.url.startsWith("/") ? `${SITE_URL}${img.url}` : img.url;
  return `${SITE_URL}/api/og/blog/${encodeURIComponent(post.slug)}?lang=${locale}`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const locale = resolveLocale((await headers()).get("x-locale"));
  const post = await getPost(slug);
  if (!post) return { title: "Not Found" };
  const title = locale === "fr" && post.title_fr ? post.title_fr : post.title;
  const excerpt = locale === "fr" && post.excerpt_fr ? post.excerpt_fr : post.excerpt;
  const images = [{ url: previewImage(post, locale), alt: title }];
  return {
    title: `${title} — ${locale === "fr" ? "Journal de Foi" : "Faith Journal"}`,
    description: excerpt ?? undefined,
    openGraph: {
      type: "article",
      title,
      description: excerpt ?? undefined,
      publishedTime: post.created_at,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: excerpt ?? undefined,
      images,
    },
    alternates: pageAlternates(locale, `/blog/${slug}`),
  };
}

export default async function FaithBlogPostPage({ params }: Props) {
  const { slug } = await params;
  const locale = resolveLocale((await headers()).get("x-locale"));
  const post = await getPost(slug);
  if (!post && RENAMED[slug]) permanentRedirect(`/${locale}/blog/${RENAMED[slug]}`);
  if (!post) notFound();
  const supabase = await createClient();

  // Posts sharing the most tags with this one (up to 6).
  async function tagRelated() {
    const { data: postTags } = await supabase
      .from("blog_post_tags")
      .select("blog_tag_id")
      .eq("blog_post_id", post.id);
    const tagIds = postTags?.map((pt) => pt.blog_tag_id) ?? [];
    if (tagIds.length === 0) return [];

    const { data: tagged } = await supabase
      .from("blog_post_tags")
      .select("blog_post_id")
      .in("blog_tag_id", tagIds)
      .neq("blog_post_id", post.id);
    if (!tagged || tagged.length === 0) return [];

    const counts = tagged.reduce((acc, item) => {
      acc[item.blog_post_id] = (acc[item.blog_post_id] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const ranked = Object.entries(counts).sort(([, a], [, b]) => b - a).map(([id]) => id).slice(0, 6);

    const { data } = await supabase.from("blog_posts").select(RELATED_FIELDS).eq("published", true).in("id", ranked);
    // Keep the shared-tag ranking; .in() returns rows in any order.
    return (data ?? []).sort((a, b) => ranked.indexOf(a.id) - ranked.indexOf(b.id));
  }

  // Everything below is independent, so it runs at the same time. The newer /
  // older lookups break ties on created_at by id, so bulk-seeded posts still
  // have a well-defined neighbour.
  const [byTag, { data: byCategory }, { data: newerPost }, { data: olderPost }] = await Promise.all([
    tagRelated(),
    supabase.from("blog_posts")
      .select(RELATED_FIELDS)
      .eq("published", true)
      .eq("category", post.category)
      .neq("id", post.id)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("blog_posts")
      .select("title,title_fr,slug")
      .eq("published", true)
      .or(`created_at.gt.${post.created_at},and(created_at.eq.${post.created_at},id.gt.${post.id})`)
      .order("created_at", { ascending: true })
      .order("id", { ascending: true })
      .limit(1)
      .maybeSingle(),
    supabase.from("blog_posts")
      .select("title,title_fr,slug")
      .eq("published", true)
      .or(`created_at.lt.${post.created_at},and(created_at.eq.${post.created_at},id.lt.${post.id})`)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  // Tag matches first, topped up from the same category when there are fewer than 3.
  let relatedPosts = byTag;
  if (relatedPosts.length < 3) {
    const seen = new Set(relatedPosts.map((p) => p.id));
    relatedPosts = [...relatedPosts, ...(byCategory ?? []).filter((p) => !seen.has(p.id))].slice(0, 6);
  }

  const title = locale === "fr" && post.title_fr ? post.title_fr : post.title;
  const excerpt = locale === "fr" && post.excerpt_fr ? post.excerpt_fr : post.excerpt;
  const postUrl = `${SITE_URL}/${locale}/blog/${slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: title,
    description: excerpt ?? undefined,
    image: previewImage(post, locale),
    datePublished: post.created_at,
    dateModified: post.created_at,
    inLanguage: locale,
    mainEntityOfPage: { "@type": "WebPage", "@id": postUrl },
    url: postUrl,
    author: { "@type": "Person", name: "Samuel Kobina Gyasi", url: SITE_URL },
    publisher: {
      "@type": "Person",
      name: "Samuel Kobina Gyasi",
      url: SITE_URL,
      logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png` },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ArticleClient post={post} related={relatedPosts} newerPost={newerPost} olderPost={olderPost} />
    </>
  );
}
