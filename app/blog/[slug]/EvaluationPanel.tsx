"use client";

import type { RefObject } from "react";
import { HoneypotField } from "@/components/HoneypotField";
import { StarRating } from "@/components/atoms/StarRating";

interface EvaluationPanelProps {
  lang: string;
  honeypotRef: RefObject<HTMLInputElement | null>;
  rating: number;
  setRating: (v: number) => void;
  pragmatic: boolean;
  setPragmatic: (v: boolean) => void;
  faithBuilding: boolean;
  setFaithBuilding: (v: boolean) => void;
  clear: boolean;
  setClear: (v: boolean) => void;
  confusing: boolean;
  setConfusing: (v: boolean) => void;
  relatedToMe: boolean;
  setRelatedToMe: (v: boolean) => void;
  feedbackText: string;
  setFeedbackText: (v: string) => void;
  submitting: boolean;
  done: boolean;
  onSubmit: () => void;
  translations: {
    evalTitle: string;
    evalSub: string;
    rateLabel: string;
    categoriesLabel: string;
    pragmaticLabel: string;
    faithLabel: string;
    clearLabel: string;
    confusingLabel: string;
    relatedLabel: string;
    commentLabel: string;
    submitBtn: string;
    thankYou: string;
  };
}

// Inline rating block shown after the article (it used to be a popup that
// opened while the reader was still reading the last paragraphs).
export function EvaluationPanel({
  lang,
  honeypotRef,
  rating,
  setRating,
  pragmatic,
  setPragmatic,
  faithBuilding,
  setFaithBuilding,
  clear,
  setClear,
  confusing,
  setConfusing,
  relatedToMe,
  setRelatedToMe,
  feedbackText,
  setFeedbackText,
  submitting,
  done,
  onSubmit,
  translations,
}: EvaluationPanelProps) {
  if (done) {
    return (
      <section className="eval-panel eval-panel-done" aria-live="polite">
        <p>{translations.thankYou}</p>
      </section>
    );
  }

  return (
    <section className="eval-panel" aria-labelledby="eval-title">
      <div className="eval-header">
        <h3 id="eval-title">{translations.evalTitle}</h3>
        <p>{translations.evalSub}</p>
      </div>

      <div className="eval-body">
        <HoneypotField inputRef={honeypotRef} />
        <div className="eval-label">
          {translations.rateLabel} <span className="eval-required">*</span>
        </div>
        <StarRating
          rating={rating}
          interactive
          onChange={setRating}
          size={24}
          gap={4}
          color="var(--gold)"
          emptyColor="var(--dimmer)"
        />

        <div className="eval-label eval-label-categories">
          {translations.categoriesLabel}
        </div>
        <div className="eval-checkboxes">
          {[
            { label: translations.pragmaticLabel, checked: pragmatic, onChange: setPragmatic },
            { label: translations.faithLabel, checked: faithBuilding, onChange: setFaithBuilding },
            { label: translations.clearLabel, checked: clear, onChange: setClear },
            { label: translations.confusingLabel, checked: confusing, onChange: setConfusing },
            { label: translations.relatedLabel, checked: relatedToMe, onChange: setRelatedToMe },
          ].map(({ label, checked, onChange }) => (
            <label key={label} className="eval-checkbox-label">
              <input
                type="checkbox"
                checked={checked}
                onChange={(e) => onChange(e.target.checked)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>

        <label className="eval-label eval-label-comment" htmlFor="eval-feedback">{translations.commentLabel}</label>
        <textarea
          id="eval-feedback"
          className="eval-textarea"
          value={feedbackText}
          onChange={(e) => setFeedbackText(e.target.value)}
          placeholder={lang === "fr" ? "Partagez vos réflexions (optionnel)..." : "Share your thoughts (optional)..."}
          rows={3}
        />
      </div>

      <div className="eval-actions">
        <button
          type="button"
          className="eval-btn eval-btn-submit"
          onClick={onSubmit}
          disabled={submitting}
        >
          {submitting ? "..." : translations.submitBtn}
        </button>
      </div>
    </section>
  );
}
