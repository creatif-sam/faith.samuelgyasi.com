"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { BookOpen, Folder } from "lucide-react";
import type { DbPost } from "../blogHelpers";
import { getPostImage, getCategoryLabel, isOptimizableImage } from "../blogHelpers";

interface FeaturedPostProps {
  post: DbPost;
  lang: "en" | "fr";
  showDates: boolean;
  getTitle: (p: DbPost) => string;
  getExcerpt: (p: DbPost) => string | null | undefined;
  seriesName?: string | null;
}

export default function FeaturedPost({ post, lang, showDates, getTitle, getExcerpt, seriesName }: FeaturedPostProps) {
  const img = getPostImage(post);
  // The featured card is wide, so ask YouTube for the HD thumbnail first; not
  // every video has one, so fall back to the standard one if it fails.
  const hd = img?.isYoutube ? img.url.replace("/hqdefault.jpg", "/maxresdefault.jpg") : null;
  const [failedHd, setFailedHd] = useState(false);
  const src = hd && !failedHd ? hd : img?.url;
  return (
    <Link href={`/${lang}/blog/${post.slug}`} className="fb-featured">
      <div className="fb-featured-cover">
        {img ? (
          <Image
            src={src!}
            alt={getTitle(post)}
            fill
            sizes="(max-width: 900px) 100vw, 900px"
            className={`fb-featured-cover-img${img.isYoutube ? "" : " fb-cover-top"}`}
            priority
            unoptimized={!isOptimizableImage(img.url)}
            onError={() => { if (hd && !failedHd) setFailedHd(true); }}
          />
        ) : (
          <div className="fb-cover-placeholder"><BookOpen size={48} /></div>
        )}
        {img?.isYoutube && (
          <div className="fb-yt-play">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </div>
        )}
      </div>
      <div className="fb-kicker">
        <span className="fb-featured-tag">{getCategoryLabel(post.category, lang)}</span>
        {seriesName && <span className="fb-series-badge"><Folder size={12} aria-hidden />{seriesName}</span>}
      </div>
      <h2 className="fb-featured-title">{getTitle(post)}</h2>
      {getExcerpt(post) && <p className="fb-featured-excerpt">{getExcerpt(post)}</p>}
      <div className="fb-meta">
        {showDates && (
          <>
            <span>
              {new Date(post.created_at).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
                day: "numeric", month: "long", year: "numeric",
              })}
            </span>
            <span aria-hidden>·</span>
          </>
        )}
        <span>{post.read_time_minutes} min {lang === "fr" ? "de lecture" : "read"}</span>
      </div>
    </Link>
  );
}
