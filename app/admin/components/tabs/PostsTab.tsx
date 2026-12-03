"use client";

import { useEffect, useMemo, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Plus, Pencil, Trash2, Star, Search, X, ExternalLink, BookOpen, MessageSquare, Folder } from "lucide-react";
import { cn } from "@/lib/utils";
import { TW } from "../constants";
import type { BlogPost, BlogSeries, BlogComment } from "../types";
import { getCategoryLabel, getPostImage } from "@/app/blog/blogHelpers";

interface PostsTabProps {
  posts: BlogPost[];
  series: BlogSeries[];
  comments: BlogComment[];
  db: SupabaseClient;
  onNew: () => void;
  onEdit: (p: BlogPost) => void;
  onDelete: (id: string, title: string) => void;
  onToggle: (id: string, val: boolean) => Promise<void>;
  onViewReviews?: (p: BlogPost) => void;
}

type StatusFilter = "all" | "published" | "draft";
type RatingStats = Record<string, { avg: number; count: number }>;

// A post counts as translated when its French title and content are both filled in.
function hasFrench(p: BlogPost): boolean {
  return Boolean(p.title_fr?.trim() && p.content_fr?.trim());
}

const chip = "font-poppins text-[11px] font-medium px-3 py-1.5 rounded-full border transition-colors cursor-pointer";
const chipOn = "bg-[rgba(84,108,250,.14)] text-[#546cfa] border-[rgba(84,108,250,.35)]";
const chipOff = "bg-white/[.03] text-white/50 border-white/10 hover:text-white/80 hover:border-white/20";

export default function PostsTab({ posts, series, comments, db, onNew, onEdit, onDelete, onToggle, onViewReviews }: PostsTabProps) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const [category, setCategory] = useState("all");
  const [seriesId, setSeriesId] = useState("all");
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [ratings, setRatings] = useState<RatingStats | null>(null);

  // Reader ratings (the rating block under each article), averaged per post.
  // If the table can't be read with this account, the column stays hidden.
  useEffect(() => {
    let cancelled = false;
    db.from("blog_evaluations")
      .select("blog_post_id,rating")
      .then(({ data, error }) => {
        if (cancelled || error || !data) return;
        const sums: Record<string, { total: number; count: number }> = {};
        for (const row of data as { blog_post_id: string; rating: number | null }[]) {
          if (!row.rating) continue;
          const s = (sums[row.blog_post_id] ??= { total: 0, count: 0 });
          s.total += row.rating;
          s.count += 1;
        }
        const stats: RatingStats = {};
        for (const [id, s] of Object.entries(sums)) stats[id] = { avg: s.total / s.count, count: s.count };
        setRatings(stats);
      });
    return () => { cancelled = true; };
  }, [db]);

  const seriesById = useMemo(() => Object.fromEntries(series.map((s) => [s.id, s])), [series]);

  const commentStats = useMemo(() => {
    const stats: Record<string, { total: number; pending: number }> = {};
    for (const c of comments) {
      const s = (stats[c.blog_post_id] ??= { total: 0, pending: 0 });
      s.total += 1;
      if (!c.approved) s.pending += 1;
    }
    return stats;
  }, [comments]);

  const categories = useMemo(
    () => Array.from(new Set(posts.map((p) => p.category))).sort((a, b) => getCategoryLabel(a, "en").localeCompare(getCategoryLabel(b, "en"))),
    [posts],
  );
  const usedSeries = useMemo(() => series.filter((s) => posts.some((p) => p.series_id === s.id)), [series, posts]);

  const counts = useMemo(() => {
    const published = posts.filter((p) => p.published).length;
    return {
      all: posts.length,
      published,
      draft: posts.length - published,
      missingFr: posts.filter((p) => !hasFrench(p)).length,
    };
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((p) => {
      if (status === "published" && !p.published) return false;
      if (status === "draft" && p.published) return false;
      if (category !== "all" && p.category !== category) return false;
      if (seriesId === "none" && p.series_id) return false;
      if (seriesId !== "all" && seriesId !== "none" && p.series_id !== seriesId) return false;
      if (!q) return true;
      return [p.title, p.title_fr ?? "", p.slug].some((v) => v.toLowerCase().includes(q));
    });
  }, [posts, query, status, category, seriesId]);

  const filtersActive = query.trim() !== "" || status !== "all" || category !== "all" || seriesId !== "all";
  function clearFilters() {
    setQuery("");
    setStatus("all");
    setCategory("all");
    setSeriesId("all");
  }

  async function toggle(p: BlogPost) {
    setPending((prev) => ({ ...prev, [p.id]: true }));
    try {
      await onToggle(p.id, !p.published);
    } finally {
      setPending((prev) => {
        const next = { ...prev };
        delete next[p.id];
        return next;
      });
    }
  }

  const showRatings = ratings !== null;

  return (
    <>
      <div className="flex flex-wrap justify-between items-start gap-3 mb-8 pb-7 border-b border-white/[.05]">
        <div>
          <div className={TW.pgTitle}>Blog Posts</div>
          <p className={TW.pgSub}>
            {counts.all} post{counts.all !== 1 ? "s" : ""} · {counts.published} published · {counts.draft} draft{counts.draft !== 1 ? "s" : ""}
            {counts.missingFr > 0 && <> · <span className="text-amber-400 [.adm-light_&]:text-amber-700">{counts.missingFr} missing French</span></>}
          </p>
        </div>
        <button className={cn(TW.btn, TW.gold)} onClick={onNew}><Plus size={10} />New Post</button>
      </div>

      {posts.length > 0 && (
        <div className="flex flex-col gap-3 mb-6">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35 pointer-events-none" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by title or slug…"
                aria-label="Search posts"
                className={cn(TW.input, "!py-2.5 pl-10 pr-9")}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-white/40 hover:text-white/80"
                >
                  <X size={13} />
                </button>
              )}
            </div>
            {categories.length > 1 && (
              <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Filter by category" className={cn(TW.select, "!w-auto !py-2.5")}>
                <option value="all">All categories</option>
                {categories.map((c) => <option key={c} value={c}>{getCategoryLabel(c, "en")}</option>)}
              </select>
            )}
            {usedSeries.length > 0 && (
              <select value={seriesId} onChange={(e) => setSeriesId(e.target.value)} aria-label="Filter by series" className={cn(TW.select, "!w-auto !py-2.5")}>
                <option value="all">All series</option>
                <option value="none">Not in a series</option>
                {usedSeries.map((s) => <option key={s.id} value={s.id}>{s.name_en}</option>)}
              </select>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by status">
            {([
              ["all", `All (${counts.all})`],
              ["published", `Published (${counts.published})`],
              ["draft", `Drafts (${counts.draft})`],
            ] as [StatusFilter, string][]).map(([value, label]) => (
              <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)} className={cn(chip, status === value ? chipOn : chipOff)}>
                {label}
              </button>
            ))}
            {filtersActive && (
              <button type="button" onClick={clearFilters} className="font-poppins text-[11px] text-white/40 hover:text-white/80 underline underline-offset-4 ml-1">
                Clear filters
              </button>
            )}
          </div>
        </div>
      )}

      {posts.length === 0 ? (
        <p className={TW.empty}>No posts yet.</p>
      ) : filtered.length === 0 ? (
        <p className={TW.empty}>No posts match these filters.</p>
      ) : (
        <div className={TW.tWrap}>
          <table className="w-full border-collapse min-w-[760px]">
            <thead>
              <tr>
                <th className={TW.th}>Post</th>
                <th className={TW.th}>Status</th>
                <th className={TW.th}>Feedback</th>
                <th className={TW.th}>Date</th>
                <th className={TW.th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const img = getPostImage(p);
                const s = p.series_id ? seriesById[p.series_id] : undefined;
                const rating = ratings?.[p.id];
                const cmt = commentStats[p.id];
                const fr = hasFrench(p);
                const busy = Boolean(pending[p.id]);
                return (
                  <tr key={p.id} className="hover:[&>td]:bg-[rgba(84,108,250,.04)]">
                    <td className={TW.td}>
                      <div className="flex items-center gap-3.5 max-w-[320px]">
                        <div className="w-16 h-11 rounded-md overflow-hidden flex-shrink-0 bg-white/[.05] border border-white/[.06] flex items-center justify-center">
                          {img ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img.url} alt="" loading="lazy" className="w-full h-full object-cover" />
                          ) : (
                            <BookOpen size={14} className="text-white/25" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => onEdit(p)}
                            className="block max-w-full text-left text-[#eef0f5] font-medium truncate hover:text-[#546cfa] transition-colors"
                            title={p.title}
                          >
                            {p.title}
                          </button>
                          <div className="flex flex-wrap items-center gap-x-1.5 mt-1 text-[11px] text-white/35">
                            <span>{getCategoryLabel(p.category, "en")}</span>
                            {s && (
                              <span className="inline-flex items-center gap-1">
                                · <Folder size={10} /> {s.name_en}{p.series_order ? ` #${p.series_order}` : ""}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-[11px] text-white/35 truncate">
                            {p.published ? (
                              <a
                                href={`/en/blog/${p.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 hover:text-[#546cfa] transition-colors"
                                title="Open the live post"
                              >
                                /blog/{p.slug} <ExternalLink size={10} />
                              </a>
                            ) : (
                              <span title="Drafts aren't public yet">/blog/{p.slug}</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className={cn(TW.td, "whitespace-nowrap")}>
                      <div className="flex flex-col items-start gap-1.5">
                        <span className={cn(TW.badge, p.published ? TW.bPub : TW.bDft)}>{p.published ? "Published" : "Draft"}</span>
                        {fr ? (
                          <span className={cn(TW.badge, "bg-green-500/10 text-green-400 border border-green-500/20 [.adm-light_&]:text-green-700 [.adm-light_&]:border-green-600/40")}>FR ✓</span>
                        ) : (
                          <span className={cn(TW.badge, "bg-amber-500/10 text-amber-400 border border-amber-500/25 [.adm-light_&]:text-amber-700 [.adm-light_&]:border-amber-600/40")} title="French title or content is empty">
                            FR missing
                          </span>
                        )}
                      </div>
                    </td>
                    <td className={cn(TW.td, "whitespace-nowrap")}>
                      <div className="flex flex-col gap-1.5 text-[13px]">
                        {showRatings && (
                          rating ? (
                            <span className="inline-flex items-center gap-1" title={`${rating.count} reader rating${rating.count !== 1 ? "s" : ""}`}>
                              <Star size={12} className="text-[#f4c95d] fill-[#f4c95d]" />
                              <span className="text-[#eef0f5] font-medium">{rating.avg.toFixed(1)}</span>
                              <span className="text-white/35 text-[12px]">({rating.count})</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-white/25"><Star size={12} /> No ratings</span>
                          )
                        )}
                        {cmt ? (
                          <span className="inline-flex items-center gap-1.5" title={`${cmt.total} comment${cmt.total !== 1 ? "s" : ""}`}>
                            <MessageSquare size={12} className="text-white/35" />
                            {cmt.total}
                            {cmt.pending > 0 && (
                              <span className={cn(TW.badge, "bg-amber-500/10 text-amber-400 border border-amber-500/25 [.adm-light_&]:text-amber-700 [.adm-light_&]:border-amber-600/40 !px-2")}>
                                {cmt.pending} pending
                              </span>
                            )}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-white/25"><MessageSquare size={12} /> No comments</span>
                        )}
                      </div>
                    </td>
                    <td className={cn(TW.td, "whitespace-nowrap")}>
                      {new Date(p.created_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                    <td className={cn(TW.td, "!pl-2")}>
                      <div className={cn(TW.actRow, "flex-nowrap justify-end")}>
                        <button
                          className={cn(TW.btn, TW.ghost, TW.sm, "min-w-[84px] justify-center")}
                          onClick={() => toggle(p)}
                          disabled={busy}
                        >
                          {busy ? "…" : p.published ? "Unpublish" : "Publish"}
                        </button>
                        <button className={cn(TW.btn, TW.ghost, TW.sm)} onClick={() => onEdit(p)} title="Edit post" aria-label={`Edit "${p.title}"`}>
                          <Pencil size={11} />
                        </button>
                        {onViewReviews && (
                          <button className={cn(TW.btn, TW.ghost, TW.sm)} onClick={() => onViewReviews(p)} title="Reviews" aria-label={`Reviews for "${p.title}"`}>
                            <Star size={11} />
                          </button>
                        )}
                        <button className={cn(TW.btn, TW.danger, TW.sm)} onClick={() => onDelete(p.id, p.title)} title="Delete post" aria-label={`Delete "${p.title}"`}>
                          <Trash2 size={11} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
