// components/blog/SeriesSidebar.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import { ChevronDown, ChevronRight, Folder } from "lucide-react";
import type { BlogSeries, DbPost } from "@/app/blog/blogHelpers";

interface SeriesSidebarProps {
  series: BlogSeries[];
  posts: DbPost[];
  loading: boolean;
}

export function SeriesSidebar({ series, posts, loading }: SeriesSidebarProps) {
  const { lang } = useLang();
  const [expandedSeries, setExpandedSeries] = useState<Set<string>>(new Set());

  const toggleSeries = (seriesId: string) => {
    const newExpanded = new Set(expandedSeries);
    if (newExpanded.has(seriesId)) {
      newExpanded.delete(seriesId);
    } else {
      newExpanded.add(seriesId);
    }
    setExpandedSeries(newExpanded);
  };

  const getSeriesName = (s: BlogSeries) => lang === "fr" ? s.name_fr : s.name_en;
  const getPostTitle = (p: DbPost) => lang === "fr" && p.title_fr ? p.title_fr : p.title;
  const getSeriesPosts = (seriesId: string) => 
    posts.filter(p => p.series_id === seriesId).sort((a, b) => (a.series_order ?? 0) - (b.series_order ?? 0));

  if (loading) {
    return (
      <aside className="series-sidebar">
        <div className="series-sidebar-header">
          <Folder size={18} />
          <h3>{lang === "fr" ? "Séries" : "Series"}</h3>
        </div>
        <div className="series-loading">{lang === "fr" ? "Chargement..." : "Loading..."}</div>
      </aside>
    );
  }

  // A series with no published posts would only lead to an empty page.
  const withPosts = series.filter((s) => posts.some((p) => p.series_id === s.id));
  if (withPosts.length === 0) {
    return null;
  }

  return (
    <aside className="series-sidebar">
      <div className="series-sidebar-header">
        <Folder size={18} />
        <h3>{lang === "fr" ? "Séries de Blog" : "Blog Series"}</h3>
      </div>
      
      <div className="series-list">
        {withPosts.map((s) => {
          const isExpanded = expandedSeries.has(s.id);
          const seriesPosts = getSeriesPosts(s.id);
          const postCount = seriesPosts.length;

          return (
            <div key={s.id} className="series-item">
              <div 
                className="series-item-header"
                onClick={() => toggleSeries(s.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggleSeries(s.id);
                  }
                }}
              >
                <div className="series-item-toggle">
                  {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
                </div>
                <div className="series-item-content">
                  <Link 
                    href={localizedHref(lang, `/blog?series=${s.slug}`)}
                    className="series-item-name"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {getSeriesName(s)}
                  </Link>
                  <div className="series-item-count">
                    {postCount} {lang === "fr" ? "article" + (postCount > 1 ? "s" : "") : "post" + (postCount === 1 ? "" : "s")}
                  </div>
                </div>
              </div>
              
              {isExpanded && postCount > 0 && (
                <div className="series-posts">
                  {seriesPosts.map((post, index) => (
                    <Link
                      key={post.id}
                      href={localizedHref(lang, `/blog/${post.slug}`)}
                      className="series-post-item"
                    >
                      <span className="series-post-number">{index + 1}</span>
                      <span className="series-post-title">{getPostTitle(post)}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
      
      <style jsx>{`
        .series-sidebar {
          background: var(--card, #0b0c12);
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          padding: 24px;
          position: sticky;
          top: 100px;
          max-height: calc(100vh - 120px);
          overflow-y: auto;
        }

        .series-sidebar-header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
          color: var(--gold, #546cfa);
        }

        .series-sidebar-header h3 {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: 16px;
          font-weight: 600;
          margin: 0;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .series-loading {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: 14px;
          color: var(--dim, rgba(255, 255, 255, 0.5));
          text-align: center;
          padding: 20px;
        }

        .series-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .series-item {
          border: 1px solid rgba(255, 255, 255, 0.05);
          border-radius: 8px;
          overflow: hidden;
          transition: all 0.2s ease;
        }

        .series-item:hover {
          border-color: rgba(84, 108, 250, 0.2);
          background: rgba(84, 108, 250, 0.03);
        }

        .series-item-header {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 12px;
          cursor: pointer;
          user-select: none;
        }

        .series-item-toggle {
          color: var(--gold, #546cfa);
          flex-shrink: 0;
          margin-top: 2px;
          transition: transform 0.2s ease;
        }

        .series-item-content {
          flex: 1;
          min-width: 0;
        }

        .series-item-name {
          font-family: var(--font-playfair), 'Playfair Display', serif;
          font-size: 15px;
          font-weight: 600;
          color: var(--cream, #f0ece4);
          text-decoration: none;
          display: block;
          margin-bottom: 4px;
          line-height: 1.3;
          word-wrap: break-word;
          transition: color 0.2s ease;
        }

        .series-item-name:hover {
          color: var(--gold, #546cfa);
        }

        .series-item-count {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: 11px;
          color: var(--dimmer, rgba(255, 255, 255, 0.4));
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }

        .series-posts {
          padding: 8px 12px 12px 12px;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
          background: rgba(0, 0, 0, 0.2);
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .series-post-item {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          padding: 8px 10px;
          border-radius: 4px;
          text-decoration: none;
          color: var(--dim, rgba(255, 255, 255, 0.6));
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: 13px;
          line-height: 1.4;
          transition: all 0.2s ease;
        }

        .series-post-item:hover {
          background: rgba(84, 108, 250, 0.08);
          color: var(--cream, #f0ece4);
          padding-left: 14px;
        }

        .series-post-number {
          font-size: 11px;
          font-weight: 600;
          color: var(--gold, #546cfa);
          flex-shrink: 0;
          min-width: 20px;
        }

        .series-post-title {
          flex: 1;
          min-width: 0;
          word-wrap: break-word;
        }

        /* Scrollbar styling */
        .series-sidebar::-webkit-scrollbar {
          width: 6px;
        }

        .series-sidebar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.03);
          border-radius: 3px;
        }

        .series-sidebar::-webkit-scrollbar-thumb {
          background: rgba(84, 108, 250, 0.3);
          border-radius: 3px;
        }

        .series-sidebar::-webkit-scrollbar-thumb:hover {
          background: rgba(84, 108, 250, 0.5);
        }

        @media (max-width: 1024px) {
          .series-sidebar {
            position: relative;
            top: 0;
            max-height: none;
            margin-bottom: 40px;
          }
        }
      `}</style>
    </aside>
  );
}
