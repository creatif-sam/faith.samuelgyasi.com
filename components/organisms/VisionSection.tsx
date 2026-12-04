"use client";

import { SectionLabel } from "@/components/atoms/SectionLabel";
import { ScrollReveal } from "@/components/molecules/ScrollReveal";
import { useLang } from "@/lib/i18n";
import { visionTranslations as t } from "@/lib/i18n/vision";
import { JourneyDoodle } from "./JourneyDoodle";

export function VisionSection() {
  const { lang } = useLang();

  return (
    <section id="vision" className="portfolio-section vision-section">
      <div className="vision-bg-text" aria-hidden="true">{t.bgText[lang]}</div>
      <div className="section-inner">
        <SectionLabel dark>{t.label[lang]}</SectionLabel>

        <ScrollReveal className="vision-inner">
          <p className="vision-statement">
            {t.statement.line1[lang]}<br />
            <strong>{t.statement.line2[lang]}</strong><br />
            {t.statement.line3[lang]}<br />
            <strong>{t.statement.line4[lang]}</strong><br />
            {t.statement.line5[lang]}
          </p>

          {/* Transformation journey: one path, four stages */}
          <div className="vision-transformation">
            <h3 className="transformation-title">{t.transformation.title[lang]}</h3>
            <p className="transformation-sub">{t.transformation.sub[lang]}</p>
            <ol className="journey">
              {t.transformation.steps.map((step, i) => (
                <li
                  key={step.word.en}
                  className="journey-step"
                  style={{ "--i": i, "--t": `${Math.round((i / (t.transformation.steps.length - 1)) * 100)}%` } as React.CSSProperties}
                >
                  <span className="journey-num" aria-hidden="true">{i + 1}</span>
                  <span className="journey-text">
                    <span className="journey-word">{step.word[lang]}</span>
                    <span className="journey-meaning">{step.meaning[lang]}</span>
                    {"ref" in step && <cite className="journey-ref">{step.ref[lang]}</cite>}
                  </span>
                </li>
              ))}
            </ol>
            <JourneyDoodle />
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
