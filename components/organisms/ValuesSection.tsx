"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRight, Diamond, Sparkle, Target, type LucideIcon } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import { valuesTranslations as t } from "@/lib/i18n/values";

const VALUE_ICONS: Record<string, LucideIcon> = {
  diamond: Diamond,
  sparkle: Sparkle,
  ring: Target,
};

export function ValuesSection() {
  const { lang } = useLang();
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("vs-card--visible");
          }
        });
      },
      { threshold: 0.15 }
    );
    cardsRef.current.forEach((card) => { if (card) obs.observe(card); });
    return () => obs.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="values" className="values-section">
      <style>{`
        /* ── VALUES SECTION ── */
        .values-section {
          position: relative;
          padding: 120px 50px;
          background: var(--black);
          overflow: hidden;
        }

        /* Decorative grid lines */
        .values-section::before {
          content: '';
          position: absolute;
          inset: 0;
          background-image:
            linear-gradient(rgba(123,143,252,.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(123,143,252,.04) 1px, transparent 1px);
          background-size: 80px 80px;
          pointer-events: none;
        }

        /* Ambient orb */
        .values-section::after {
          content: '';
          position: absolute;
          top: -120px; left: 50%;
          transform: translateX(-50%);
          width: 600px; height: 600px;
          background: radial-gradient(circle, rgba(123,143,252,.06) 0%, transparent 70%);
          pointer-events: none;
        }

        .values-inner {
          position: relative;
          z-index: 1;
          max-width: 1100px;
          margin: 0 auto;
        }

        .values-header {
          text-align: center;
          margin-bottom: 56px;
          opacity: 0;
          transform: translateY(30px);
          animation: vs-rise 0.8s 0.1s ease forwards;
        }

        .values-eyebrow {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: 10px;
          letter-spacing: 0.3em;
          text-transform: uppercase;
          color: var(--secondary-gold-text);
          margin-bottom: 18px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
        }

        .values-eyebrow::before,
        .values-eyebrow::after {
          content: '';
          width: 40px; height: 1px;
          background: var(--secondary-gold);
          opacity: 0.6;
        }

        .values-title {
          font-family: var(--font-playfair), 'Playfair Display', serif;
          font-size: clamp(36px, 5vw, 60px);
          font-weight: 700;
          color: var(--white);
          line-height: 1.05;
        }

        .values-title em {
          font-style: italic;
          color: var(--gold);
        }

        .values-sub {
          margin-top: 18px;
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: clamp(16px, 1.6vw, 19px);
          line-height: 1.6;
          color: var(--gray-mid);
        }

        /* ── Cards grid ── */
        .values-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 2px;
        }

        .vs-card {
          position: relative;
          padding: 48px 40px 44px;
          background: rgba(255,255,255,0.02);
          border: 1px solid rgba(123,143,252,0.1);
          overflow: hidden;
          opacity: 0;
          transform: translateY(50px);
          transition: opacity 0.7s ease, transform 0.7s ease,
                      background 0.4s, border-color 0.4s;
          cursor: default;
        }

        /* staggered entrance */
        .vs-card:nth-child(1) { transition-delay: 0.15s; }
        .vs-card:nth-child(2) { transition-delay: 0.3s; }
        .vs-card:nth-child(3) { transition-delay: 0.45s; }

        .vs-card--visible {
          opacity: 1;
          transform: translateY(0);
        }

        .vs-card:hover {
          background: rgba(123,143,252,0.05);
          border-color: rgba(123,143,252,0.35);
        }

        /* animated corner accent on hover */
        .vs-card::before {
          content: '';
          position: absolute;
          top: 0; left: 0;
          width: 0; height: 2px;
          background: var(--secondary-gold);
          transition: width 0.5s ease;
        }
        .vs-card:hover::before { width: 100%; }

        /* glowing bottom line */
        .vs-card::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0;
          width: 0; height: 1px;
          background: linear-gradient(90deg, transparent, var(--gold), transparent);
          transition: width 0.6s 0.1s ease;
        }
        .vs-card:hover::after { width: 100%; }

        .vs-card-num {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: 10px;
          letter-spacing: 0.25em;
          color: var(--secondary-gold-text);
          opacity: 0.85;
          margin-bottom: 24px;
        }

        .vs-card-glyph {
          font-size: 22px;
          color: var(--gold);
          opacity: 0.5;
          display: block;
          margin-bottom: 20px;
          transition: opacity 0.3s, transform 0.4s;
        }
        .vs-card:hover .vs-card-glyph {
          opacity: 1;
          transform: rotate(90deg);
        }

        .vs-card-word {
          font-family: var(--font-playfair), 'Playfair Display', serif;
          font-size: clamp(32px, 3.5vw, 48px);
          font-weight: 700;
          line-height: 1;
          color: var(--white);
          margin-bottom: 18px;
          position: relative;
        }

        /* underline sweep on word */
        .vs-card-word::after {
          content: '';
          display: block;
          width: 24px; height: 1px;
          background: var(--gold);
          margin-top: 10px;
          transition: width 0.4s ease;
        }
        .vs-card:hover .vs-card-word::after { width: 100%; }

        .vs-card-body {
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: 16.5px;
          line-height: 1.75;
          color: var(--accent);
        }

        .values-more {
          margin-top: 48px;
          text-align: center;
        }
        .values-more a {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-family: var(--font-poppins), 'Poppins', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: var(--gold);
          text-decoration: none;
          border-bottom: 1px solid transparent;
          padding-bottom: 2px;
          transition: border-color .2s;
        }
        .values-more a:hover { border-bottom-color: currentColor; }
        .values-more a:focus-visible { outline: 2px solid var(--gold); outline-offset: 4px; border-radius: 2px; }

        @keyframes vs-rise {
          from { opacity: 0; transform: translateY(30px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        /* ── Responsive ── */
        @media (max-width: 900px) {
          .values-grid {
            grid-template-columns: 1fr;
            gap: 1px;
          }
          .values-section { padding: 72px 20px; }
          .values-header { margin-bottom: 36px; }
          .vs-card { padding: 32px 24px; }
          .vs-card-num { margin-bottom: 14px; }
          .vs-card-glyph { margin-bottom: 12px; }
        }

      `}</style>

      <div className="values-inner">
        <header className="values-header">
          <p className="values-eyebrow">{lang === "fr" ? "Valeurs fondamentales" : "Core Values"}</p>
          <h2 className="values-title">
            {lang === "fr" ? <>Foi, Grâce &amp; <em>La Parole</em></> : <>Faith, Grace &amp; <em>The Word</em></>}
          </h2>
          <p className="values-sub">
            {lang === "fr"
              ? "Trois convictions qui ancrent chaque pas de cette marche avec Dieu."
              : "Three convictions that anchor every step of this walk with God."}
          </p>
        </header>

        <div className="values-grid">
          {t.values.map((v, i) => {
            const GlyphIcon = VALUE_ICONS[v.glyph] ?? Sparkle;
            return (
              <div
                key={v.word[lang]}
                className="vs-card"
                ref={(el) => { cardsRef.current[i] = el; }}
              >
                <p className="vs-card-num">{v.number}</p>
                <span className="vs-card-glyph"><GlyphIcon size={20} /></span>
                <h3 className="vs-card-word">{v.word[lang]}</h3>
                <p className="vs-card-body">{v.body[lang]}</p>
              </div>
            );
          })}
        </div>

        <p className="values-more">
          <Link href={localizedHref(lang, "/faith")}>
            {lang === "fr" ? "Découvrir mes convictions" : "Read more about what I believe"}
            <ArrowRight size={15} aria-hidden />
          </Link>
        </p>
      </div>
    </section>
  );
}
