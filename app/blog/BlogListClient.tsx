"use client";
import { blogStyles } from "./blogStyles";
import { blogRefreshStyles } from "./blogRefreshStyles";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { X, ArrowLeft } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import Breadcrumbs from "@/components/atoms/Breadcrumbs";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { SeriesSidebar } from "@/components/blog/SeriesSidebar";
import { BlogSidebar } from "@/components/blog/BlogSidebar";
import { Suspense } from "react";
import { BlogRequestModal } from "@/components/organisms/BlogRequestModal";
import type { DbPost, BlogSeries } from "./blogHelpers";
import { CATEGORY_LABELS, getCategoryLabel } from "./blogHelpers";
import FeaturedPost from "./components/FeaturedPost";
import PostCard from "./components/PostCard";
import { BlogListSkeleton } from "./components/BlogSkeleton";

interface BlogContentProps {
  initialPosts: DbPost[];
  initialSeriesList: BlogSeries[];
}

function BlogContent({ initialPosts, initialSeriesList }: BlogContentProps) {
  const { lang } = useLang();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const seriesSlug = searchParams?.get("series");
  const activeCat = searchParams?.get("category") ?? "all";
  // Sort order and page live in the URL so Back from an article returns the
  // reader to the same page of results.
  const sortOrder: "newest" | "oldest" = searchParams?.get("sort") === "oldest" ? "oldest" : "newest";
  const page = Math.max(1, Number(searchParams?.get("page")) || 1);

  // The server already loaded posts and series; no second fetch in the browser.
  const posts = initialPosts;
  const seriesList = initialSeriesList;
  const currentSeries = useMemo(
    () => (seriesSlug ? seriesList.find((s) => s.slug === seriesSlug) ?? null : null),
    [seriesList, seriesSlug],
  );

  const [searchQuery, setSearchQuery] = useState<string>(() => searchParams?.get("q") ?? "");
  const [showBlogRequestModal, setShowBlogRequestModal] = useState(false);
  const listTopRef = useRef<HTMLDivElement>(null);
  const perPage = 6;

  // Writes query params with history.replaceState: Next keeps useSearchParams
  // in sync, without re-rendering the page on the server.
  function updateParams(changes: Record<string, string | null>) {
    const params = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (value === null || value === "") params.delete(key); else params.set(key, value);
    }
    const qs = params.toString();
    window.history.replaceState(window.history.state, "", qs ? `${pathname}?${qs}` : pathname ?? "/blog");
  }

  // Search text reaches the URL after a short pause, not on every key.
  useEffect(() => {
    const current = new URLSearchParams(window.location.search).get("q") ?? "";
    if (current === searchQuery.trim()) return;
    const t = setTimeout(() => updateParams({ q: searchQuery.trim() || null, page: null }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  useEffect(() => {
    document.body.classList.add("on-fdp");
    return () => document.body.classList.remove("on-fdp");
  }, []);

  const seriesMap = useMemo(() => {
    const map: Record<string, { name_en: string; name_fr: string }> = {};
    seriesList.forEach((s) => { map[s.id] = { name_en: s.name_en, name_fr: s.name_fr }; });
    return map;
  }, [seriesList]);

  const getSeriesBadge = (post: DbPost) => {
    if (!post.series_id) return null;
    const s = seriesMap[post.series_id];
    if (!s) return null;
    return lang === "fr" ? s.name_fr : s.name_en;
  };

  const getTitle = (post: DbPost) => lang === "fr" && post.title_fr ? post.title_fr : post.title;
  const getExcerpt = (post: DbPost) => lang === "fr" && post.excerpt_fr ? post.excerpt_fr : post.excerpt;

  const searchFiltered = useMemo(() => {
    let list = posts;
    if (currentSeries) {
      list = list
        .filter((p) => p.series_id === currentSeries.id)
        .sort((a, b) => (a.series_order ?? 0) - (b.series_order ?? 0));
    }
    if (activeCat !== "all") list = list.filter((p) => p.category === activeCat);
    const q = searchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter((p) => {
        const title = (lang === "fr" && p.title_fr ? p.title_fr : p.title).toLowerCase();
        const excerpt = ((lang === "fr" && p.excerpt_fr ? p.excerpt_fr : p.excerpt) ?? "").toLowerCase();
        return title.includes(q) || excerpt.includes(q) || p.category.toLowerCase().includes(q);
      });
    }
    return list;
  }, [posts, currentSeries, activeCat, searchQuery, lang]);

  // The featured card is always the first post in the list's natural order
  // (newest, or first in the series); the sort choice only reorders the rest.
  const featured = searchFiltered[0];
  const remaining = useMemo(() => {
    const rest = searchFiltered.slice(1);
    return sortOrder === "oldest" ? rest.reverse() : rest;
  }, [searchFiltered, sortOrder]);
  const totalPages = Math.max(1, Math.ceil(remaining.length / perPage));
  const currentPage = Math.min(page, totalPages);
  const rest = remaining.slice((currentPage - 1) * perPage, currentPage * perPage);

  function goToPage(n: number) {
    updateParams({ page: n > 1 ? String(n) : null });
    const el = listTopRef.current;
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 96, behavior: "smooth" });
  }

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    posts.forEach((p) => { counts[p.category] = (counts[p.category] ?? 0) + 1; });
    return counts;
  }, [posts]);

  // Known categories keep the curated order declared in CATEGORY_LABELS;
  // any freeform ones (added via the admin's "+ New category" field) are
  // appended after, most-used first, instead of everything being alphabetical.
  const categoryValues = useMemo(() => {
    const known = Object.keys(CATEGORY_LABELS).filter((c) => categoryCounts[c] > 0);
    const unknown = Object.keys(categoryCounts)
      .filter((c) => !CATEGORY_LABELS[c])
      .sort((a, b) => categoryCounts[b] - categoryCounts[a]);
    return [...known, ...unknown];
  }, [categoryCounts]);

  // Sitewide latest 5 posts for the sidebar widget. Only worth showing once
  // there are more posts than the first page holds (featured + one page).
  const recentPosts = useMemo(() => (posts.length > perPage + 1 ? posts.slice(0, 5) : []), [posts]);
  const showCategories = categoryValues.length > 1;

  function setCategory(cat: string) {
    updateParams({ category: cat === "all" ? null : cat, page: null });
  }

  const getSeriesName = () => lang === "fr" ? currentSeries?.name_fr : currentSeries?.name_en;
  const getSeriesDescription = () => lang === "fr" ? currentSeries?.description_fr : currentSeries?.description_en;
  const showDates = !currentSeries || currentSeries.show_dates;

  return (
    <div className="fdp" style={{ minHeight: "100vh" }}>
      <style>{blogStyles + blogRefreshStyles}</style>
      <div className="fb-container">
        <Breadcrumbs items={[
          { label: lang === "fr" ? "Accueil" : "Home", href: localizedHref(lang, "/") },
          { label: lang === "fr" ? "Foi" : "Faith", href: localizedHref(lang, "/faith") },
          { label: lang === "fr" ? "Journal" : "Journal" },
        ]} />
      </div>
      <header className="fb-header">
        {currentSeries ? (
          <>
            {currentSeries.image_url && (
              <div style={{ width: "100%", maxWidth: "800px", margin: "0 auto 40px", borderRadius: "12px", overflow: "hidden", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" }}>
                <img src={currentSeries.image_url} alt={getSeriesName()} style={{ width: "100%", height: "auto", display: "block", objectFit: "cover" }} />
              </div>
            )}
            <div className="fb-eyebrow">{lang === "fr" ? "Série" : "Series"}</div>
            <h1 className="fb-title"><span>{getSeriesName()}</span></h1>
            {getSeriesDescription() && <p className="fb-subtitle">{getSeriesDescription()}</p>}
            <div style={{ marginTop: "20px" }}>
              <Link href={localizedHref(lang, "/blog")} className="fb-series-back"
                style={{ fontFamily: "'Poppins', sans-serif", fontSize: "11px", letterSpacing: "0.15em", textTransform: "uppercase", color: "var(--gold)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "8px", transition: "all 0.3s ease" }}
              >
                <ArrowLeft size={13} /> {lang === "fr" ? "Tous les articles" : "All Posts"}
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="fb-eyebrow">{lang === "fr" ? "Journal de Foi" : "Faith Journal"}</div>
            <h1 className="fb-title">
              <span>{lang === "fr" ? "Mots Qui" : "Words That"}</span><br />
              <em>{lang === "fr" ? "Ancrent" : "Anchor"}</em>
            </h1>
            <p className="fb-subtitle">
              {lang === "fr"
                ? "Réflexions sur les Écritures, la conviction sacrée et la pratique quotidienne de faire confiance à Dieu à chaque pas."
                : "Reflections on scripture, sacred conviction, and the daily practice of trusting God with every step."}
            </p>
            <div style={{ marginTop: "32px" }}>
              <button onClick={() => setShowBlogRequestModal(true)} className="fb-request-btn">
                {lang === "fr" ? "Demander un sujet de blog" : "Request a Blog Topic"}
              </button>
            </div>
          </>
        )}
      </header>
      <div className="fb-search-container">
        <div className="fb-search-wrapper">
          <svg className="fb-search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/>
          </svg>
          <input type="text" className="fb-search-input"
            placeholder={lang === "fr" ? "Rechercher des réflexions..." : "Search reflections..."}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label={lang === "fr" ? "Rechercher des réflexions" : "Search reflections"}
          />
          {searchQuery && <button className="fb-search-clear" onClick={() => setSearchQuery("")} aria-label={lang === "fr" ? "Effacer la recherche" : "Clear search"}><X size={14} /></button>}
        </div>
        {searchQuery && (
          <p className="fb-search-results">{searchFiltered.length} {lang === "fr" ? "résultat(s) trouvé(s)" : "result(s) found"}</p>
        )}
      </div>
      <div className="fb-layout-with-sidebar">
        <div className="fb-main-content">
          {/* Phones: categories as a row of buttons above the list */}
          {showCategories && (
            <div className="fb-cat-chips" role="group" aria-label={lang === "fr" ? "Catégories" : "Categories"}>
              {["all", ...categoryValues].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  className={`fb-cat-chip${activeCat === cat ? " is-active" : ""}`}
                  aria-pressed={activeCat === cat}
                  onClick={() => setCategory(cat)}
                >
                  {cat === "all" ? (lang === "fr" ? "Tout" : "All") : getCategoryLabel(cat, lang)}
                  <span className="fb-cat-chip-count">{cat === "all" ? posts.length : categoryCounts[cat] ?? 0}</span>
                </button>
              ))}
            </div>
          )}
          {searchFiltered.length === 0 ? (
            <p className="fb-empty">
              {searchQuery
                ? (lang === "fr" ? "Aucun résultat pour votre recherche." : "No results found for your search.")
                : (lang === "fr" ? "Aucune réflexion dans cette catégorie pour le moment." : "No reflections in this category yet.")}
            </p>
          ) : (
            <div className="fb-content">
              <div className="fb-toolbar" ref={listTopRef}>
                <span className="fb-toolbar-count">
                  <strong>{searchFiltered.length}</strong>{" "}
                  {searchQuery
                    ? (lang === "fr" ? (searchFiltered.length > 1 ? "résultats" : "résultat") : (searchFiltered.length === 1 ? "result" : "results"))
                    : (lang === "fr" ? (searchFiltered.length > 1 ? "articles" : "article") : (searchFiltered.length === 1 ? "post" : "posts"))}
                </span>
                {remaining.length > 1 && (
                <label className="fb-toolbar-sort">
                  {lang === "fr" ? "Trier par" : "Sort by"}
                  <select
                    value={sortOrder}
                    onChange={(e) => updateParams({ sort: e.target.value === "oldest" ? "oldest" : null, page: null })}
                  >
                    <option value="newest">{lang === "fr" ? "Plus récent" : "Newest"}</option>
                    <option value="oldest">{lang === "fr" ? "Plus ancien" : "Oldest"}</option>
                  </select>
                </label>
                )}
              </div>
              {featured && currentPage === 1 && <FeaturedPost post={featured} lang={lang} showDates={showDates} getTitle={getTitle} getExcerpt={getExcerpt} seriesName={currentSeries ? null : getSeriesBadge(featured)} />}
              {rest.length > 0 && (
                <div className="fb-grid">
                  {rest.map((post) => (
                    <PostCard key={post.slug} post={post} lang={lang} showDates={showDates} getTitle={getTitle} getExcerpt={getExcerpt} seriesName={currentSeries ? null : getSeriesBadge(post)} />
                  ))}
                </div>
              )}
              {totalPages > 1 && (
                <nav className="fb-pagination" aria-label="Pagination">
                  <button className="fb-page-btn" disabled={currentPage === 1} onClick={() => goToPage(currentPage - 1)} aria-label={lang === "fr" ? "Page précédente" : "Previous page"}>
                    ‹
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      className={`fb-page-btn${n === currentPage ? " fb-page-btn--active" : ""}`}
                      onClick={() => goToPage(n)}
                      aria-label={`Page ${n}`}
                      aria-current={n === currentPage ? "page" : undefined}
                    >
                      {String(n).padStart(2, "0")}
                    </button>
                  ))}
                  <button className="fb-page-btn" disabled={currentPage === totalPages} onClick={() => goToPage(currentPage + 1)} aria-label={lang === "fr" ? "Page suivante" : "Next page"}>
                    ›
                  </button>
                </nav>
              )}
            </div>
          )}
        </div>
        <div className="fb-side">
          <BlogSidebar
            categoryValues={categoryValues}
            categoryCounts={categoryCounts}
            totalCount={posts.length}
            activeCategory={activeCat}
            onSelectCategory={setCategory}
            recentPosts={recentPosts}
            showCategories={showCategories}
          />
          <SeriesSidebar series={seriesList} posts={posts} loading={false} />
        </div>
      </div>
      <Suspense fallback={null}><SiteFooter /></Suspense>
      {showBlogRequestModal && <BlogRequestModal onClose={() => setShowBlogRequestModal(false)} lang={lang} />}
    </div>
  );
}

export default function BlogListClient(props: BlogContentProps) {
  return (
    <Suspense fallback={<BlogListSkeleton />}>
      <BlogContent {...props} />
    </Suspense>
  );
}
