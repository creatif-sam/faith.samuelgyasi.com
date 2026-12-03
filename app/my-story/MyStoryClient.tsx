"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarDays, Mail } from "lucide-react";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import { translations } from "./myStoryTranslations";
import { myStoryStyles } from "./myStoryStyles";

export type StoryExtra = {
  title_en: string;
  title_fr: string | null;
  content_en: string;
  content_fr: string | null;
  images: string[] | null;
};

// Photos shown with "What I do now" (the opening portrait is my-story2).
const NOW_PHOTOS = [1, 3, 4, 5];

export default function MyStoryClient({ extra }: { extra: StoryExtra | null }) {
  const { lang } = useLang();
  const t = translations[lang];
  const rootRef = useRef<HTMLDivElement>(null);

  // Content is visible by default. Once JavaScript runs, sections below the fold
  // fade in as they scroll into view (skipped when the visitor prefers less motion).
  useEffect(() => {
    const root = rootRef.current;
    if (!root || !("IntersectionObserver" in window)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const items = Array.from(root.querySelectorAll<HTMLElement>(".msp-reveal"));
    const fold = window.innerHeight;
    // Anything already on screen stays put; only what's below the fold animates.
    const below = items.filter((el) => el.getBoundingClientRect().top > fold);
    below.forEach((el) => el.classList.remove("is-in"));
    root.classList.add("msp-js");
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-in");
            observer.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    items.forEach((el) => (below.includes(el) ? observer.observe(el) : el.classList.add("is-in")));
    return () => observer.disconnect();
  }, []);

  const extraTitle = extra ? (lang === "fr" && extra.title_fr ? extra.title_fr : extra.title_en) : "";
  const extraBody = extra ? (lang === "fr" && extra.content_fr ? extra.content_fr : extra.content_en) : "";
  const extraImages = extra?.images?.filter(Boolean) ?? [];
  const speakHref = `mailto:impact@samuelgyasi.com?subject=${encodeURIComponent(t.ctaSpeakSubject)}`;

  return (
    <>
      <style>{myStoryStyles}</style>
      <div className="msp" ref={rootRef}>
        {/* Opening */}
        <header className="msp-hero">
          <div className="msp-wrap">
            <div>
              <p className="msp-eyebrow">{t.eyebrow}</p>
              <h1 className="msp-title">
                {t.titleA} <em>{t.titleB}</em>
              </h1>
              <p className="msp-lead">{t.lead}</p>
              <dl className="msp-facts">
                {t.facts.map((f) => (
                  <div key={f.label} className="msp-fact">
                    <dt>{f.label}</dt>
                    <dd>{f.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="msp-portrait">
              <Image
                src="/my-story/my-story2.jpg"
                alt={t.portraitAlt}
                fill
                priority
                sizes="(max-width: 960px) 92vw, 460px"
              />
            </div>
          </div>
        </header>

        {/* The story, chapter by chapter */}
        <section className="msp-chapters" aria-labelledby="msp-chapters-h">
          <div className="msp-wrap">
            <p className="msp-eyebrow">{t.chaptersEyebrow}</p>
            <h2 id="msp-chapters-h" className="msp-h2">{t.chaptersHeading}</h2>
            <ol className="msp-timeline">
              {t.chapters.map((c) => (
                <li key={c.year + c.title} className="msp-chapter msp-reveal is-in">
                  <span className="msp-year">{c.year}</span>
                  <h3>{c.title}</h3>
                  {c.body.map((p, i) => <p key={i}>{p}</p>)}
                  {c.quote && <blockquote className="msp-quote">&ldquo;{c.quote}&rdquo;</blockquote>}
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* The present chapter */}
        <section className="msp-now" aria-labelledby="msp-now-h">
          <div className="msp-wrap">
            <p className="msp-eyebrow">{t.nowEyebrow}</p>
            <h2 id="msp-now-h" className="msp-h2">{t.nowHeading}</h2>
            <div className="msp-now-grid">
              {t.nowCards.map((card) => (
                <article key={card.title} className="msp-card msp-reveal is-in">
                  <h3>{card.title}</h3>
                  <p>{card.body}</p>
                </article>
              ))}
            </div>
            <div className="msp-photos msp-reveal is-in">
              {NOW_PHOTOS.map((n, i) => (
                <div key={n} className="msp-photo">
                  <Image
                    src={`/my-story/my-story${n}.jpg`}
                    alt={t.photos[i]}
                    fill
                    sizes="(max-width: 960px) 46vw, 270px"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why I share this */}
        <section className="msp-why" aria-labelledby="msp-why-h">
          <div className="msp-wrap">
            <p className="msp-eyebrow">{t.whyEyebrow}</p>
            <h2 id="msp-why-h" className="msp-h2">{t.whyHeading}</h2>
            <p className="msp-why-lead msp-reveal is-in">
              {t.whyLead}
              <cite className="msp-why-ref">{t.whyRef}</cite>
            </p>
            <div className="msp-acts">
              {t.acts.map((a) => (
                <div key={a.label} className="msp-act msp-reveal is-in">
                  <p className="msp-act-label">{a.label}</p>
                  <h3>{a.title}</h3>
                  <p>{a.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Extra section written from the admin dashboard, if any */}
        {extra && extraBody.trim() && (
          <section className="msp-extra" aria-labelledby="msp-extra-h">
            <div className="msp-wrap">
              <p className="msp-eyebrow">{t.dbEyebrow}</p>
              <h2 id="msp-extra-h" className="msp-h2">{extraTitle}</h2>
              <div className="msp-extra-body">{extraBody}</div>
              {extraImages.length > 0 && (
                <div className="msp-extra-gallery">
                  {extraImages.map((src, i) => (
                    // Admin images can come from any host, so they skip next/image.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src + i} src={src} alt={`${extraTitle} (${i + 1})`} loading="lazy" />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}

        {/* Closing invitation */}
        <section className="msp-cta" aria-labelledby="msp-cta-h">
          <div className="msp-wrap">
            <div className="msp-cta-card msp-reveal is-in">
              <h2 id="msp-cta-h" className="msp-h2">{t.ctaHeading}</h2>
              <p>{t.ctaBody}</p>
              <div className="msp-cta-actions">
                <Link href={localizedHref(lang, "/blog")} className="msp-btn msp-btn--primary">
                  <BookOpen size={17} aria-hidden />
                  {t.ctaJournal}
                  <ArrowRight size={16} aria-hidden />
                </Link>
                <a href={speakHref} className="msp-btn">
                  <Mail size={17} aria-hidden />
                  {t.ctaSpeak}
                </a>
                <Link href={localizedHref(lang, "/upcoming")} className="msp-btn">
                  <CalendarDays size={17} aria-hidden />
                  {t.ctaUpcoming}
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
      <SiteFooter />
    </>
  );
}
