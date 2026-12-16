"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Hand, Pause, Play } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import { heroModernTranslations as t } from "./translations";
import { DEFAULT_SLIDES, type HeroSlide } from "./slides";
import styles from "./hero.module.css";
import { PrayerModal } from "@/components/organisms/PrayerModal";

/** How long each photo stays before the next slides in (also the progress bar's length). */
const SLIDE_MS = 7000;

const SOCIALS = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/samuel-k-gyasi/",
    path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
  },
  {
    label: "Facebook",
    href: "https://web.facebook.com/samuel.kobinagyasi/",
    path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@samuel..gyasi",
    path: "M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-5.2 1.74 2.89 2.89 0 012.31-4.64 2.93 2.93 0 01.88.13V9.4a6.84 6.84 0 00-1-.05A6.33 6.33 0 005 20.1a6.34 6.34 0 0010.86-4.43v-7a8.16 8.16 0 004.77 1.52v-3.4a4.85 4.85 0 01-1.04-.1z",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/samuel_gsi?igsh=MWswMzRycjk1dXZ0cw==",
    path: "M12 0C8.74 0 8.333.015 7.053.072 5.775.132 4.905.333 4.14.63c-.789.306-1.459.717-2.126 1.384S.935 3.35.63 4.14C.333 4.905.131 5.775.072 7.053.012 8.333 0 8.74 0 12s.015 3.667.072 4.947c.06 1.277.261 2.148.558 2.913.306.788.717 1.459 1.384 2.126.667.666 1.336 1.079 2.126 1.384.766.296 1.636.499 2.913.558C8.333 23.988 8.74 24 12 24s3.667-.015 4.947-.072c1.277-.06 2.148-.262 2.913-.558.788-.306 1.459-.718 2.126-1.384.666-.667 1.079-1.335 1.384-2.126.296-.765.499-1.636.558-2.913.06-1.28.072-1.687.072-4.947s-.015-3.667-.072-4.947c-.06-1.277-.262-2.149-.558-2.913-.306-.789-.718-1.459-1.384-2.126C21.319 1.347 20.651.935 19.86.63c-.765-.297-1.636-.499-2.913-.558C15.667.012 15.26 0 12 0zm0 2.16c3.203 0 3.585.016 4.85.071 1.17.055 1.805.249 2.227.415.562.217.96.477 1.382.896.419.42.679.819.896 1.381.164.422.36 1.057.413 2.227.057 1.266.07 1.646.07 4.85s-.015 3.585-.074 4.85c-.061 1.17-.256 1.805-.421 2.227-.224.562-.479.96-.899 1.382-.419.419-.824.679-1.38.896-.42.164-1.065.36-2.235.413-1.274.057-1.649.07-4.859.07-3.211 0-3.586-.015-4.859-.074-1.171-.061-1.816-.256-2.236-.421-.569-.224-.96-.479-1.379-.899-.421-.419-.69-.824-.9-1.38-.165-.42-.359-1.065-.42-2.235-.045-1.26-.061-1.649-.061-4.844 0-3.196.016-3.586.061-4.861.061-1.17.255-1.814.42-2.234.21-.57.479-.96.9-1.381.419-.419.81-.689 1.379-.898.42-.166 1.051-.361 2.221-.421 1.275-.045 1.65-.06 4.859-.06l.045.03zm0 3.678c-3.405 0-6.162 2.76-6.162 6.162 0 3.405 2.76 6.162 6.162 6.162 3.405 0 6.162-2.76 6.162-6.162 0-3.405-2.76-6.162-6.162-6.162zM12 16c-2.21 0-4-1.79-4-4s1.79-4 4-4 4 1.79 4 4-1.79 4-4 4zm7.846-10.405c0 .795-.646 1.44-1.44 1.44-.795 0-1.44-.646-1.44-1.44 0-.794.646-1.439 1.44-1.439.793-.001 1.44.645 1.44 1.439z",
  },
];

export function HeroModern({ slides = DEFAULT_SLIDES }: { slides?: HeroSlide[] }) {
  const { lang } = useLang();
  const n = slides.length;
  const [showPrayerModal, setShowPrayerModal] = useState(false);

  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [dir, setDir] = useState<1 | -1>(1);
  // Photos are only downloaded once they're on screen or next in line.
  const [wanted, setWanted] = useState(() => new Set([0, 1, n - 1]));
  const [paused, setPaused] = useState(false);       // the visitor pressed pause
  const [focusInside, setFocusInside] = useState(false);
  const [offscreen, setOffscreen] = useState(false);
  // null until the browser says whether reduced motion is on, so nothing starts early.
  const [reduced, setReduced] = useState<boolean | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const touchX = useRef<number | null>(null);

  // Motion stops for people who ask for less of it; they can still change photos by hand.
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // No need to keep sliding once the hero is scrolled away.
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting), { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const goTo = (next: number, direction: 1 | -1) => {
    const to = (next + n) % n;
    if (to === index) return;
    setPrev(index);
    setDir(direction);
    setIndex(to);
    setWanted((w) => new Set([...w, to, (to + 1) % n, (to - 1 + n) % n]));
  };
  const step = (direction: 1 | -1) => goTo(index + direction, direction);

  // The active progress bar runs for SLIDE_MS and moves to the next photo when it
  // finishes, so pausing the bar also pauses the slideshow, and resuming carries on
  // from the same point.
  const autoplay = reduced === false;
  const running = autoplay && !paused && !focusInside && !offscreen;

  const slideLabel = (i: number) => `${t.slider.goTo[lang]} ${i + 1} ${t.slider.of[lang]} ${n}`;

  return (
    <section
      ref={sectionRef}
      className={styles.hero}
      id="hero"
      aria-roledescription="carousel"
      aria-label={t.slider.label[lang]}
      // Keyboard focus inside pauses it (a mouse click on a control doesn't).
      onFocus={(e) => { if ((e.target as HTMLElement).matches(":focus-visible")) setFocusInside(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
      }}
    >
      {/* ── Photos ── */}
      <div className={styles.slides} data-dir={dir}>
        {slides.map((s, i) => {
          const state = i === index ? styles.isActive : i === prev ? styles.isPrev : "";
          return (
            <div
              key={s.src}
              className={`${styles.slide} ${state}`}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} / ${n}`}
              aria-hidden={i !== index}
            >
              {wanted.has(i) && (
                <Image
                  src={s.src}
                  alt={s.alt[lang]}
                  fill
                  sizes="100vw"
                  priority={i === 0}
                  loading={i === 0 ? undefined : "eager"}
                  className={styles.slideImg}
                  style={{ objectPosition: s.pos }}
                />
              )}
            </div>
          );
        })}
      </div>
      <div className={styles.shade} aria-hidden />

      {/* ── Message ── */}
      <div className={styles.inner}>
        <div className={styles.content}>
          <div className={styles.greeting}>
            <span>{t.greeting[lang]}</span>
            <span className={styles.wave}><Hand size={18} aria-hidden /></span>
          </div>

          <h1 className={styles.title}>
            <span className={styles.titleIntro}>{t.intro[lang]} </span>
            <span className={styles.titleName}>{t.name[lang]}</span>
            <span className={styles.titleRole}>{t.tagline[lang]}</span>
          </h1>

          <p className={styles.description}>{t.description[lang]}</p>

          <figure className={styles.quote}>
            <blockquote className={styles.quoteText}>{t.quote.text[lang]}</blockquote>
            <figcaption className={styles.quoteAttribution}>{t.quote.attribution[lang]}</figcaption>
          </figure>

          <div className={styles.actions}>
            <button type="button" onClick={() => setShowPrayerModal(true)} className={styles.btnPrimary}>
              {t.cta.prayer[lang]}
            </button>
            <Link href={localizedHref(lang, "/blog")} className={styles.btnGhost}>
              {t.cta.follow[lang]}
            </Link>
          </div>
        </div>
      </div>

      {/* ── Slide controls, experience and social links ── */}
      <div className={styles.bottom}>
        {n > 1 && <div className={styles.controls}>
          <button type="button" className={styles.ctrlBtn} onClick={() => step(-1)} aria-label={t.slider.prev[lang]}>
            <ChevronLeft size={18} aria-hidden />
          </button>
          <div className={styles.bars}>
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                className={`${styles.bar} ${i === index ? styles.barActive : ""} ${i < index ? styles.barDone : ""}`}
                onClick={() => goTo(i, i > index ? 1 : -1)}
                aria-label={slideLabel(i)}
                aria-current={i === index ? "true" : undefined}
              >
                <span
                  key={i === index ? `run-${index}` : "idle"}
                  className={styles.barFill}
                  style={i === index && autoplay ? {
                    animationDuration: `${SLIDE_MS}ms`,
                    animationPlayState: running ? "running" : "paused",
                  } : undefined}
                  onAnimationEnd={i === index && running ? () => step(1) : undefined}
                />
              </button>
            ))}
          </div>
          <button type="button" className={styles.ctrlBtn} onClick={() => step(1)} aria-label={t.slider.next[lang]}>
            <ChevronRight size={18} aria-hidden />
          </button>
          {autoplay && (
            <button
              type="button"
              className={styles.ctrlBtn}
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? t.slider.play[lang] : t.slider.pause[lang]}
            >
              {paused ? <Play size={15} aria-hidden /> : <Pause size={15} aria-hidden />}
            </button>
          )}
          <span className={styles.counter} aria-live={running ? "off" : "polite"}>
            {String(index + 1).padStart(2, "0")} <span aria-hidden>/</span> {String(n).padStart(2, "0")}
          </span>
        </div>}

        <div className={styles.meta}>
          <div className={styles.experience}>
            <span className={styles.experienceYears}>{t.experience.years[lang]}</span>
            <span className={styles.experienceLabel}>{t.experience.label[lang]}</span>
          </div>
          <div className={styles.socials}>
            {SOCIALS.map((s) => (
              <a key={s.label} href={s.href} target="_blank" rel="noopener noreferrer" className={styles.socialIcon} aria-label={s.label}>
                <svg width="17" height="17" fill="currentColor" viewBox="0 0 24 24" aria-hidden><path d={s.path} /></svg>
              </a>
            ))}
          </div>
        </div>
      </div>

      {showPrayerModal && <PrayerModal onClose={() => setShowPrayerModal(false)} lang={lang} />}
    </section>
  );
}
