import Link from "next/link";
import Image from "next/image";
import { BookOpen, Folder } from "lucide-react";
import type { DbPost } from "../blogHelpers";
import { getPostImage, getCategoryLabel, isOptimizableImage } from "../blogHelpers";

interface PostCardProps {
  post: DbPost;
  lang: "en" | "fr";
  showDates: boolean;
  getTitle: (p: DbPost) => string;
  getExcerpt: (p: DbPost) => string | null | undefined;
  seriesName?: string | null;
}

export default function PostCard({ post, lang, showDates, getTitle, getExcerpt, seriesName }: PostCardProps) {
  const img = getPostImage(post);
  return (
    <Link href={`/${lang}/blog/${post.slug}`} className="fb-card">
      <div className="fb-card-cover">
        {img ? (
          <Image
            src={img.url}
            alt={getTitle(post)}
            fill
            sizes="(max-width: 900px) 100vw, 33vw"
            className={`fb-card-cover-img${img.isYoutube ? "" : " fb-cover-top"}`}
            unoptimized={!isOptimizableImage(img.url)}
          />
        ) : (
          <div className="fb-cover-placeholder"><BookOpen size={32} /></div>
        )}
        {img?.isYoutube && (
          <div className="fb-yt-play">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5v14l11-7z"/></svg>
          </div>
        )}
      </div>
      <div className="fb-kicker">
        <span className="fb-card-tag">{getCategoryLabel(post.category, lang)}</span>
        {seriesName && <span className="fb-series-badge"><Folder size={12} aria-hidden />{seriesName}</span>}
      </div>
      <h3 className="fb-card-title">{getTitle(post)}</h3>
      {getExcerpt(post) && <p className="fb-card-excerpt">{getExcerpt(post)}</p>}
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
        <span>{post.read_time_minutes} min</span>
      </div>
    </Link>
  );
}
