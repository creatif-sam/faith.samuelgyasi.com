"use client";

import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, GraduationCap, Headphones, PlayCircle, Star, type LucideIcon } from "lucide-react";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { useLang, type Lang } from "@/lib/i18n";
import type { ResourceSection } from "@/lib/resourceSections";
import { localizedHref } from "@/lib/i18n/locale";
import { TikTokFeed, tiktokCss } from "./TikTokFeed";

type SectionStats = { count: number; latestTitle: string; latestCover: string | null } | null;

export type HubStats = {
  ebook: SectionStats;
  review: SectionStats;
  audio: SectionStats;
  visual: SectionStats;
  galleries: number;
  trainings: SectionStats;
};

const css = `
.lib-pg {
  --lib-ink: #f5f3ef;
  --lib-muted: rgba(245,243,239,.68);
  --lib-faint: rgba(245,243,239,.45);
  --lib-accent: #7b8ffc;
  --lib-card: rgba(14,13,11,.9);
  --lib-card-hover: rgba(20,18,14,.95);
  --lib-line: rgba(123,143,252,.12);
  background: #0a0a0a;
  color: var(--lib-ink);
  min-height: 100vh;
  position: relative;
}
.light .lib-pg {
  --lib-ink: #1a1816;
  --lib-muted: rgba(26,24,22,.68);
  --lib-faint: rgba(26,24,22,.5);
  --lib-accent: #546cfa;
  --lib-card: #f5f3ef;
  --lib-card-hover: #efece5;
  --lib-line: rgba(84,108,250,.16);
  background: #ffffff;
}
.lib-pg::before {
  content: '';
  position: fixed;
  inset: 0;
  background-image: radial-gradient(ellipse at 20% 30%, rgba(123,143,252,.07) 0%, transparent 55%);
  pointer-events: none;
  z-index: 0;
}
.lib-pg > * { position: relative; z-index: 1; }

/* Content is always visible; the entrance animation only plays on load and
   is skipped for people who prefer reduced motion. */
@media (prefers-reduced-motion: no-preference) {
  .lib-rise { animation: lib-rise .8s ease both; }
}
@keyframes lib-rise {
  from { opacity: 0; transform: translateY(14px); }
  to   { opacity: 1; transform: none; }
}

/* ── HERO ── */
.lib-hero {
  padding: 140px 8% 64px;
  border-bottom: 1px solid var(--lib-line);
  max-width: 1100px;
  margin: 0 auto;
}
.lib-eyebrow {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 11px;
  letter-spacing: .3em;
  text-transform: uppercase;
  color: var(--lib-accent);
  margin-bottom: 20px;
}
.lib-headline {
  font-family: var(--font-playfair), 'Playfair Display', serif;
  font-size: clamp(44px, 7vw, 96px);
  font-weight: 900;
  line-height: .92;
  letter-spacing: -.03em;
  color: var(--lib-ink);
  text-transform: uppercase;
}
.lib-headline em {
  display: block;
  font-style: italic;
  font-weight: 400;
  color: var(--lib-accent);
}
.lib-rule { width: 56px; height: 2px; background: #546cfa; margin: 24px 0; }
.lib-sub {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: clamp(16px, 1.8vw, 19px);
  font-weight: 300;
  color: var(--lib-muted);
  max-width: 600px;
  line-height: 1.7;
}

/* ── SECTION CARDS ── */
.lib-sections {
  max-width: 1100px;
  margin: 0 auto;
  padding: 64px 8% 100px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}
.lib-card {
  background: var(--lib-card);
  border: 1px solid var(--lib-line);
  border-radius: 10px;
  padding: 40px 36px 32px;
  text-decoration: none;
  color: inherit;
  display: flex;
  flex-direction: column;
  gap: 16px;
  transition: border-color .3s, background .3s, transform .3s;
}
.lib-card:hover { border-color: rgba(123,143,252,.35); background: var(--lib-card-hover); transform: translateY(-2px); }
.lib-card:focus-visible { outline: 2px solid var(--lib-accent); outline-offset: 3px; }
.lib-card-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.lib-card-icon {
  width: 48px; height: 48px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  background: rgba(84,108,250,.12);
  color: var(--lib-accent);
  flex-shrink: 0;
}
.lib-count {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 12px;
  font-weight: 500;
  color: var(--lib-accent);
  background: rgba(84,108,250,.1);
  border: 1px solid rgba(84,108,250,.22);
  border-radius: 999px;
  padding: 5px 12px;
  white-space: nowrap;
}
.lib-card-title {
  font-family: var(--font-playfair), 'Playfair Display', serif;
  font-size: clamp(26px, 2.8vw, 36px);
  font-weight: 700;
  color: var(--lib-ink);
  line-height: 1.1;
}
.lib-card-body {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 15px;
  font-weight: 300;
  color: var(--lib-muted);
  line-height: 1.75;
}
.lib-latest {
  display: flex; align-items: center; gap: 12px;
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 13px;
  color: var(--lib-muted);
  min-width: 0;
}
.lib-latest img {
  width: 34px; height: 46px; object-fit: cover; border-radius: 3px;
  border: 1px solid var(--lib-line); flex-shrink: 0;
}
.lib-latest-label {
  display: block; font-size: 11px; letter-spacing: .14em; text-transform: uppercase; color: var(--lib-faint);
}
.lib-latest-title { display: block; color: var(--lib-ink); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.lib-card-cta {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: .14em;
  text-transform: uppercase;
  color: var(--lib-accent);
  margin-top: auto;
  padding-top: 18px;
  border-top: 1px solid var(--lib-line);
  display: flex;
  align-items: center;
  gap: 8px;
}
.lib-card:hover .lib-card-cta svg { transform: translateX(3px); }
.lib-card-cta svg { transition: transform .25s; }

/* Trainings: full-width card */
.lib-card--wide { grid-column: 1 / -1; }
@media (min-width: 769px) {
  .lib-card--wide { display: grid; grid-template-columns: auto 1fr auto; align-items: center; column-gap: 36px; padding: 36px; }
  .lib-card--wide .lib-card-cta { margin-top: 0; padding-top: 0; border-top: none; white-space: nowrap; }
  .lib-card--wide .lib-wide-main { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
}

/* ── QUOTE STRIP ── */
.lib-quote-strip {
  background: rgba(123,143,252,.04);
  border-top: 1px solid var(--lib-line);
  border-bottom: 1px solid var(--lib-line);
  padding: 56px 8%;
  text-align: center;
}
.lib-quote-strip blockquote {
  font-family: var(--font-playfair), 'Playfair Display', serif;
  font-size: clamp(20px, 2.5vw, 30px);
  font-style: italic;
  color: var(--lib-ink);
  line-height: 1.4;
  max-width: 700px;
  margin: 0 auto 18px;
}
.lib-quote-strip cite {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 12px;
  letter-spacing: .2em;
  text-transform: uppercase;
  color: var(--lib-accent);
  font-style: normal;
}

@media (max-width: 768px) {
  .lib-hero { padding: 120px 6% 48px; }
  .lib-sections { grid-template-columns: 1fr; padding: 40px 6% 72px; gap: 16px; }
  .lib-card { padding: 28px 24px 24px; }
}
`;

type CardDef = {
  key: keyof Omit<HubStats, "galleries">;
  href: string;
  icon: LucideIcon;
  title: Record<Lang, string>;
  body: Record<Lang, string>;
  cta: Record<Lang, string>;
  unit: Record<Lang, [string, string]>;
};

const CARDS: CardDef[] = [
  {
    key: "ebook",
    href: "/resources/ebooks",
    icon: BookOpen,
    title: { en: "eBooks", fr: "Livres numériques" },
    body: {
      en: "Essays, reflections and short books I have written on faith, leadership and the examined life, free to read and share.",
      fr: "Essais, réflexions et courts livres que j'ai écrits sur la foi, le leadership et la vie examinée, à lire et partager librement.",
    },
    cta: { en: "Browse eBooks", fr: "Parcourir les livres" },
    unit: { en: ["eBook", "eBooks"], fr: ["livre", "livres"] },
  },
  {
    key: "review",
    href: "/resources/reviews",
    icon: Star,
    title: { en: "Book Reviews", fr: "Critiques de livres" },
    body: {
      en: "Honest reflections on the books that have challenged and shaped my thinking in theology, leadership and human flourishing.",
      fr: "Des réflexions honnêtes sur les livres qui ont remis en question et façonné ma pensée en théologie, leadership et épanouissement humain.",
    },
    cta: { en: "Read the reviews", fr: "Lire les critiques" },
    unit: { en: ["review", "reviews"], fr: ["critique", "critiques"] },
  },
  {
    key: "audio",
    href: "/resources/audio",
    icon: Headphones,
    title: { en: "Audio Library", fr: "Bibliothèque audio" },
    body: {
      en: "Teachings, sermons and reflections on Scripture and the Christian walk, to encourage and deepen your devotion to Christ.",
      fr: "Enseignements, prédications et réflexions sur les Écritures et la marche chrétienne, pour encourager et approfondir votre dévotion au Christ.",
    },
    cta: { en: "Listen now", fr: "Écouter" },
    unit: { en: ["message", "messages"], fr: ["message", "messages"] },
  },
  {
    key: "visual",
    href: "/resources/visual",
    icon: PlayCircle,
    title: { en: "Visual Library", fr: "Bibliothèque visuelle" },
    body: {
      en: "Video teachings, talks and photo galleries exploring faith, theology and spiritual formation.",
      fr: "Enseignements vidéo, conférences et galeries photo qui explorent la foi, la théologie et la formation spirituelle.",
    },
    cta: { en: "Watch now", fr: "Regarder" },
    unit: { en: ["video", "videos"], fr: ["vidéo", "vidéos"] },
  },
];

const TRAININGS: CardDef = {
  key: "trainings",
  href: "/resources/trainings",
  icon: GraduationCap,
  title: { en: "Trainings", fr: "Formations" },
  body: {
    en: "Structured learning journeys on faith, leadership and personal growth, each one designed to take you deeper in your walk with God.",
    fr: "Des parcours structurés sur la foi, le leadership et la croissance personnelle, chacun conçu pour vous faire avancer dans votre marche avec Dieu.",
  },
  cta: { en: "Explore trainings", fr: "Explorer les formations" },
  unit: { en: ["course", "courses"], fr: ["formation", "formations"] },
};

function countLabel(n: number, [one, many]: [string, string]) {
  return `${n} ${n === 1 ? one : many}`;
}

function SectionCard({ def, stats, galleries, lang, delay, wide }: {
  def: CardDef; stats: SectionStats; galleries: number; lang: Lang; delay: number; wide?: boolean;
}) {
  const Icon = def.icon;
  let count = stats ? countLabel(stats.count, def.unit[lang]) : null;
  if (def.key === "visual" && galleries > 0) {
    const g = countLabel(galleries, lang === "fr" ? ["galerie", "galeries"] : ["gallery", "galleries"]);
    count = count ? `${count} · ${g}` : g;
  }
  const latest = stats ? (
    <div className="lib-latest">
      {stats.latestCover && def.key !== "visual" && def.key !== "audio" && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={stats.latestCover} alt="" loading="lazy" />
      )}
      <span style={{ minWidth: 0 }}>
        <span className="lib-latest-label">{lang === "fr" ? "Le plus récent" : "Latest"}</span>
        <span className="lib-latest-title">{stats.latestTitle}</span>
      </span>
    </div>
  ) : null;
  const cta = (
    <span className="lib-card-cta">
      {def.cta[lang]} <ArrowRight size={14} />
    </span>
  );

  if (wide) {
    return (
      <Link href={localizedHref(lang, def.href)} className="lib-card lib-card--wide lib-rise" style={{ animationDelay: `${delay}s` }}>
        <div className="lib-card-icon"><Icon size={22} /></div>
        <div className="lib-wide-main">
          <div className="lib-card-top" style={{ justifyContent: "flex-start", flexWrap: "wrap" }}>
            <h2 className="lib-card-title">{def.title[lang]}</h2>
            {count && <span className="lib-count">{count}</span>}
          </div>
          <p className="lib-card-body">{def.body[lang]}</p>
          {latest}
        </div>
        {cta}
      </Link>
    );
  }

  return (
    <Link href={localizedHref(lang, def.href)} className="lib-card lib-rise" style={{ animationDelay: `${delay}s` }}>
      <div className="lib-card-top">
        <div className="lib-card-icon"><Icon size={22} /></div>
        {count && <span className="lib-count">{count}</span>}
      </div>
      <h2 className="lib-card-title">{def.title[lang]}</h2>
      <p className="lib-card-body">{def.body[lang]}</p>
      {latest}
      {cta}
    </Link>
  );
}

export default function ResourcesHub({ stats, tiktok, sections }: { stats: HubStats; tiktok: boolean; sections: ResourceSection[] }) {
  const { lang } = useLang();
  // Sections with nothing published yet are left out.
  const hasContent = (def: CardDef) => (sections as string[]).includes(def.href.split("/").pop()!);
  const cards = CARDS.filter(hasContent);

  return (
    <>
      <div className="lib-pg">
        <style>{css + tiktokCss}</style>

        <header className="lib-hero">
          <div className="lib-eyebrow lib-rise" style={{ animationDelay: ".05s" }}>
            {lang === "fr" ? "Samuel Kobina Gyasi · Bibliothèque" : "Samuel Kobina Gyasi · Library"}
          </div>
          <h1 className="lib-headline lib-rise" style={{ animationDelay: ".15s" }}>
            {lang === "fr" ? <>Les<em>Ressources</em></> : <>The<em>Resources</em></>}
          </h1>
          <div className="lib-rule lib-rise" style={{ animationDelay: ".25s" }} />
          <p className="lib-sub lib-rise" style={{ animationDelay: ".3s" }}>
            {lang === "fr"
              ? "Des livres, des enseignements, des messages et des formations qui ont façonné ma marche avec Dieu, réunis en un seul endroit. Lisez ce que j'ai écrit, découvrez les livres qui m'ont formé, écoutez, regardez et grandissez."
              : "Books, teachings, talks and courses that have shaped my walk with God, gathered in one place. Read what I have written, discover the books that formed me, listen, watch and keep growing."}
          </p>
        </header>

        <div className="lib-sections">
          {cards.map((def, i) => (
            <SectionCard key={def.key} def={def} stats={stats[def.key]} galleries={stats.galleries} lang={lang} delay={0.35 + i * 0.08} />
          ))}
          {hasContent(TRAININGS) && (
            <SectionCard def={TRAININGS} stats={stats.trainings} galleries={0} lang={lang} delay={0.35 + cards.length * 0.08} wide />
          )}
        </div>

        <TikTokFeed lang={lang} embeddable={tiktok} />

        <div className="lib-quote-strip">
          <blockquote>
            &ldquo;{lang === "fr"
              ? "Tous les lecteurs ne sont pas des leaders, mais tous les leaders sont des lecteurs."
              : "Not all readers are leaders, but all leaders are readers."}&rdquo;
          </blockquote>
          <cite>Harry S. Truman</cite>
        </div>
      </div>
      <Suspense fallback={null}><SiteFooter /></Suspense>
    </>
  );
}
