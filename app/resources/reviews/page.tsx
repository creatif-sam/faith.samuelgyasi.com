"use client";

import { Suspense, useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { createAnonClient } from "@/lib/supabase/anon";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import { Diamond, ArrowLeft } from "lucide-react";
import { StarRating } from "@/components/atoms/StarRating";

interface BookReview {
  id: string;
  title: string;
  author: string | null;
  description: string | null;
  cover_url: string | null;
  rating: number | null;
  category: string;
  published: boolean;
  created_at: string;
}

const CATS = ["All", "Theology", "Leadership", "Spiritual Formation", "Leadership & Psychology", "Justice & Society"];

const css = `
.reviews-pg {
  background: var(--black);
  color: var(--white);
  min-height: 100vh;
  position: relative;
}
.reviews-pg::before {
  content: '';
  position: fixed; inset: 0;
  background-image: radial-gradient(ellipse at 80% 40%, rgba(123,143,252,.04) 0%, transparent 55%);
  pointer-events: none; z-index: 0;
}
.reviews-pg > * { position: relative; z-index: 1; }

/* ── HEADER ── */
.reviews-header {
  padding: 140px 8% 64px;
  border-bottom: 1px solid rgba(123,143,252,.1);
  max-width: 1100px; margin: 0 auto;
}
.reviews-back {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 9px; letter-spacing: .22em; text-transform: uppercase;
  color: color-mix(in srgb, var(--white) 40%, transparent); text-decoration: none;
  display: flex; align-items: center; gap: 8px; margin-bottom: 40px;
  transition: color .25s;
}
.reviews-back:hover { color: var(--gold); }
.reviews-eyebrow {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 10px; letter-spacing: .35em; text-transform: uppercase;
  background: var(--gold-gradient);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  margin-bottom: 20px;
  opacity: 0; animation: rv-rise .9s .1s ease forwards;
}
.reviews-headline {
  font-family: var(--font-playfair), 'Playfair Display', serif;
  font-size: clamp(44px, 7vw, 96px); font-weight: 900;
  line-height: .9; letter-spacing: -.03em;
  color: var(--white); text-transform: uppercase;
  opacity: 0; animation: rv-rise .9s .25s ease forwards;
}
.reviews-headline em {
  font-style: italic; font-weight: 400;
  background: var(--gold-gradient);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  display: block;
}
.reviews-rule {
  width: 56px; height: 2px;
  background: linear-gradient(90deg,#546cfa,#546cfa);
  margin: 24px 0;
  opacity: 0; animation: rv-rise .9s .4s ease forwards;
}
.reviews-sub {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: clamp(16px, 1.8vw, 20px); font-style: italic;
  color: color-mix(in srgb, var(--white) 60%, transparent); max-width: 520px; line-height: 1.7;
  opacity: 0; animation: rv-rise .9s .5s ease forwards;
}
@keyframes rv-rise {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: none; }
}

/* ── FILTERS ── */
.reviews-filters {
  max-width: 1100px; margin: 0 auto;
  padding: 0 8%;
  display: flex; gap: 8px; flex-wrap: wrap;
  padding-top: 48px; padding-bottom: 0;
}
.rv-filter {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 9px; letter-spacing: .2em; text-transform: uppercase;
  padding: 8px 18px; background: transparent;
  border: 1px solid rgba(123,143,252,.12);
  color: color-mix(in srgb, var(--white) 40%, transparent); cursor: pointer; transition: all .25s;
}
.rv-filter:hover { border-color: rgba(123,143,252,.3); color: var(--gold); }
.rv-filter.active { background: linear-gradient(90deg,#546cfa,#546cfa); color: #0a0a0a; border-color: transparent; }

/* ── REVIEWS LIST ── */
.reviews-list {
  max-width: 1100px; margin: 0 auto;
  padding: 48px 8% 100px;
  display: flex; flex-direction: column; gap: 2px;
}
.rv-card {
  background: rgba(14,13,11,.9);
  border: 1px solid rgba(123,143,252,.08);
  padding: 48px 44px;
  display: grid; grid-template-columns: 120px 1fr; gap: 40px;
  align-items: start;
  opacity: 0; transform: translateX(-16px);
  transition: opacity .7s ease, transform .7s ease, border-color .3s;
  text-decoration: none;
  color: inherit;
  cursor: pointer;
}
.rv-card.rv-visible { opacity: 1; transform: none; }
.rv-card:hover { border-color: rgba(123,143,252,.2); }
.rv-cover {
  aspect-ratio: 2/3;
  background: rgba(123,143,252,.08);
  border: 1px solid rgba(123,143,252,.12);
  display: flex; align-items: center; justify-content: center;
  font-size: 28px; color: rgba(123,143,252,.3); flex-shrink: 0;
}
.rv-cover img { width: 100%; height: 100%; object-fit: cover; }
.rv-meta-row {
  display: flex; align-items: center; gap: 16px;
  flex-wrap: wrap; margin-bottom: 12px;
}
.rv-cat {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 9px; letter-spacing: .25em; text-transform: uppercase;
  background: var(--gold-gradient);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
}
.rv-stars { display: flex; gap: 2px; }
.rv-star { font-size: 12px; color: rgba(123,143,252,.25); }
.rv-star.on { color: #7b8ffc; }
.rv-title {
  font-family: var(--font-playfair), 'Playfair Display', serif;
  font-size: clamp(20px, 2.2vw, 28px); font-weight: 700;
  color: var(--white); line-height: 1.15; margin-bottom: 6px;
}
.rv-author {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 10px; letter-spacing: .15em; text-transform: uppercase;
  color: color-mix(in srgb, var(--white) 30%, transparent); margin-bottom: 20px;
}
.rv-review {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: clamp(16px, 1.6vw, 18px); font-style: italic;
  color: color-mix(in srgb, var(--white) 68%, transparent); line-height: 1.85;
}
.rv-date {
  margin-top: 16px;
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 9px; letter-spacing: .15em; text-transform: uppercase;
  color: color-mix(in srgb, var(--white) 20%, transparent);
}

/* ── EMPTY ── */
.reviews-empty {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 22px; font-style: italic; color: color-mix(in srgb, var(--white) 35%, transparent);
  padding: 80px; text-align: center;
}

@media (max-width: 700px) {
  .reviews-header { padding: 130px 6% 56px; }
  .reviews-filters { padding: 36px 6% 0; }
  .reviews-list { padding: 36px 6% 72px; }
  .rv-card { grid-template-columns: 1fr; gap: 24px; padding: 32px 24px; }
  .rv-cover { height: 180px; aspect-ratio: auto; }
}
`;

function fmt(d: string) {
  return new Date(d).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
}

export default function BookReviewsPage() {
  const { lang } = useLang();
  const [reviews, setReviews] = useState<BookReview[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [activeCat, setActiveCat] = useState("All");

  const load = useCallback(async () => {
    try {
      const sb = createAnonClient();
      const { data } = await sb
        .from("library_items")
        .select("*")
        .eq("category", "review")
        .eq("published", true)
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      setReviews(data ?? []);
    } catch {
      // Leave the list empty; the "coming soon" message shows instead.
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("rv-visible"); }),
      { threshold: 0.08 }
    );
    document.querySelectorAll(".rv-card").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [reviews, activeCat]);

  const displayed = activeCat === "All"
    ? reviews
    : reviews.filter((r) => r.category === activeCat);

  const allCats = ["All", ...Array.from(new Set(reviews.map((r) => r.category)))];

  return (
    <>
      <div className="reviews-pg">
        <style>{css}</style>

        {/* ── HEADER ── */}
        <div className="reviews-header">
          <Link href={localizedHref(lang, "/resources")} className="reviews-back"><ArrowLeft size={12} /> Resources</Link>
          <p className="reviews-eyebrow">Samuel Kobina Gyasi · Reading Journal</p>
          <h1 className="reviews-headline">
            Book<br /><em>Reviews</em>
          </h1>
          <div className="reviews-rule" />
          <p className="reviews-sub">
            Honest reflections on the books that have shaped, challenged, and deepened my thinking
            across theology, leadership, justice, and the life of the mind.
          </p>
        </div>

        {/* ── FILTERS ── */}
        {reviews.length > 0 && <div className="reviews-filters">
          {allCats.map((cat) => (
            <button
              key={cat}
              className={`rv-filter${activeCat === cat ? " active" : ""}`}
              onClick={() => setActiveCat(cat)}
            >
              {cat}
            </button>
          ))}
        </div>}

        {/* ── LIST ── */}
        <div className="reviews-list">
          {!loaded ? null : reviews.length === 0 ? (
            <p className="reviews-empty">
              {lang === "fr" ? "Bientôt disponible. De nouvelles critiques arrivent." : "Coming soon. New book reviews are on their way."}
            </p>
          ) : displayed.length === 0 ? (
            <p className="reviews-empty">{lang === "fr" ? "Aucune critique dans cette catégorie pour le moment." : "No reviews in this category yet."}</p>
          ) : (
            displayed.map((review, i) => (
              <Link key={review.id} href={localizedHref(lang, `/resources/${review.id}`)} className="rv-card" style={{ transitionDelay: `${i * 0.05}s` }}>
                <div className="rv-cover">
                  {review.cover_url ? (
                    <img src={review.cover_url} alt={review.title} />
                  ) : (
                    <Diamond size={24} />
                  )}
                </div>
                <div>
                  <div className="rv-meta-row">
                    <span className="rv-cat">{review.category}</span>
                    {review.rating && <StarRating rating={review.rating} size={12} gap={2} className="rv-stars" />}
                  </div>
                  <h3 className="rv-title">{review.title}</h3>
                  {review.author && <div className="rv-author">by {review.author}</div>}
                  {review.description && <p className="rv-review">{review.description}</p>}
                  <div className="rv-date">{fmt(review.created_at)}</div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
      <Suspense fallback={null}><SiteFooter /></Suspense>
    </>
  );
}
