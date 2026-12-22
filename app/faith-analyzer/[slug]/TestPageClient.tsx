"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import Breadcrumbs from "@/components/atoms/Breadcrumbs";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronDown, Compass, Info, ListChecks, RotateCcw, Sprout } from "lucide-react";
import { btnPrimary, btnSecondary, minutesFor, pageShell, serif } from "../shared";

type Lang = "en" | "fr";
type Opt = "A" | "B" | "C";
const OPTS: Opt[] = ["A", "B", "C"];

type FaithTest = {
  id: string;
  name_en: string;
  name_fr: string;
  slug: string;
  test_type: "quiz" | "reflection";
  description_en: string | null;
  description_fr: string | null;
  disclaimer_en: string | null;
  disclaimer_fr: string | null;
  learn_en: string | null;
  learn_fr: string | null;
  total_takes: number;
};

type FaithTestQuestion = {
  id: string;
  test_id: string;
  question_en: string;
  question_fr: string;
  option_a_en: string;
  option_a_fr: string;
  option_b_en: string;
  option_b_fr: string;
  option_c_en: string;
  option_c_fr: string;
  correct_option: Opt | null;
  option_a_profile_id: string | null;
  option_b_profile_id: string | null;
  option_c_profile_id: string | null;
  explanation_en: string | null;
  explanation_fr: string | null;
  sort_order: number;
};

type FaithTestProfile = {
  id: string;
  test_id: string;
  name_en: string;
  name_fr: string;
  interpretation_en: string | null;
  interpretation_fr: string | null;
  advice_en: string | null;
  advice_fr: string | null;
  sort_order: number;
};

interface TestPageClientProps {
  test: FaithTest;
  questions: FaithTestQuestion[];
  profiles: FaithTestProfile[];
}

const pick = (lang: Lang, en: string | null, fr: string | null) => (lang === "fr" && fr ? fr : en) ?? "";
const optionText = (lang: Lang, q: FaithTestQuestion, o: Opt) =>
  o === "A" ? pick(lang, q.option_a_en, q.option_a_fr) : o === "B" ? pick(lang, q.option_b_en, q.option_b_fr) : pick(lang, q.option_c_en, q.option_c_fr);

/**
 * Records a finished test (attempt log + counter) through a database function,
 * so visitors never write to the tables directly. A failure here must never
 * get in the way of showing someone their result.
 */
async function recordTake(testId: string, score: number | null, total: number | null) {
  try {
    const { error } = await createClient().rpc("record_faith_test_take", {
      p_test_id: testId,
      p_score: score,
      p_total: total,
    });
    if (error) console.warn("Could not record test attempt:", error.message);
  } catch (err) {
    console.warn("Could not record test attempt:", err);
  }
}

function scrollToTop() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
}

export default function TestPageClient({ test, questions, profiles }: TestPageClientProps) {
  if (test.test_type === "reflection") {
    return <ReflectionTestClient test={test} questions={questions} profiles={profiles} />;
  }
  return <QuizTestClient test={test} questions={questions} />;
}

// ──────────────────────────────────────────────────────────────────────────
// Shared header: breadcrumbs, type, title, description and disclaimer.
// ──────────────────────────────────────────────────────────────────────────
function TestHeader({ test, count, showIntro }: { test: FaithTest; count: number; showIntro: boolean }) {
  const { lang } = useLang();
  const isReflection = test.test_type === "reflection";
  const Icon = isReflection ? Compass : ListChecks;
  const name = pick(lang, test.name_en, test.name_fr);
  const desc = pick(lang, test.description_en, test.description_fr);
  const disclaimer = pick(lang, test.disclaimer_en, test.disclaimer_fr);
  const kind = isReflection
    ? lang === "fr" ? "Réflexion" : "Reflection"
    : lang === "fr" ? "Point d'étape biblique" : "Scripture check-in";
  const meta = lang === "fr"
    ? `${count} question${count === 1 ? "" : "s"} · environ ${minutesFor(count)} min`
    : `${count} question${count === 1 ? "" : "s"} · about ${minutesFor(count)} min`;

  return (
    <>
      <Breadcrumbs
        items={[
          { label: lang === "fr" ? "Accueil" : "Home", href: localizedHref(lang, "/") },
          { label: lang === "fr" ? "Analyseur de foi" : "Faith Analyzer", href: localizedHref(lang, "/faith-analyzer") },
          { label: name },
        ]}
      />
      <header className="mb-8">
        <p className="mb-3 inline-flex items-center gap-2 text-[14px] font-medium text-[#866400] dark:text-[#f2b705]">
          <Icon size={16} aria-hidden /> {kind}
          <span className="font-normal text-black/50 dark:text-white/50">· {meta}</span>
        </p>
        <h1 className={`${serif} mb-3 text-[34px] font-semibold leading-tight sm:text-[42px]`}>{name}</h1>
        {showIntro && desc && <p className="text-[17px] leading-relaxed text-black/70 dark:text-white/70">{desc}</p>}
      </header>
      {showIntro && disclaimer && (
        <div className="mb-8 flex items-start gap-3 rounded-xl bg-[#546cfa]/[.07] p-4 text-[14px] leading-relaxed text-black/70 dark:text-white/70">
          <Info size={18} className="mt-0.5 shrink-0 text-[#3d54e0] dark:text-[#8b9bff]" aria-hidden />
          <p className="m-0">{disclaimer}</p>
        </div>
      )}
    </>
  );
}

const cardBox = "rounded-2xl border border-black/[.08] bg-white p-5 dark:border-white/[.08] dark:bg-white/[.03] sm:p-7";

// One answer, styled as a selectable row. A real radio input underneath keeps
// it keyboard- and screen-reader-friendly.
function Choice({
  name, value, checked, onChange, label, disabled, tone,
}: {
  name: string;
  value: Opt;
  checked: boolean;
  onChange?: () => void;
  label: string;
  disabled?: boolean;
  tone?: "picked" | "encouraged" | "neutral";
}) {
  const toneClass =
    tone === "encouraged"
      ? "border-[#546cfa]/50 bg-[#546cfa]/[.08]"
      : tone === "picked"
      ? "border-amber-500/50 bg-amber-500/[.08]"
      : checked
      ? "border-[#546cfa] bg-[#546cfa]/[.08]"
      : "border-black/[.1] hover:border-black/25 dark:border-white/[.1] dark:hover:border-white/25";
  return (
    <label
      className={`flex items-start gap-3 rounded-xl border p-4 text-[15px] leading-relaxed transition-colors has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-[#546cfa]/40 ${toneClass} ${disabled ? "cursor-default" : "cursor-pointer"}`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="peer sr-only"
      />
      <span
        aria-hidden
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
          checked ? "border-[#546cfa] bg-[#546cfa]" : "border-black/30 dark:border-white/30"
        }`}
      >
        {checked && <span className="h-2 w-2 rounded-full bg-white" />}
      </span>
      <span className="flex-1 text-black/85 dark:text-white/85">{label}</span>
    </label>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// SCRIPTURE CHECK-IN (quiz): each question has an answer Scripture encourages.
// Results are framed as strengths and places to grow, never as a grade.
// ──────────────────────────────────────────────────────────────────────────
function QuizTestClient({ test, questions }: { test: FaithTest; questions: FaithTestQuestion[] }) {
  const { lang } = useLang();
  const uid = useId();
  const [answers, setAnswers] = useState<Record<string, Opt>>({});
  const [submitted, setSubmitted] = useState(false);

  const total = questions.length;
  const answered = Object.keys(answers).length;
  const strong = questions.filter((q) => answers[q.id] === q.correct_option).length;
  const grow = total - strong;

  const L = lang === "fr"
    ? {
        progress: `${answered} sur ${total} répondue${answered > 1 ? "s" : ""}`,
        submit: "Voir ma réflexion",
        resultEyebrow: "Votre réflexion",
        resultTitle: grow === 0 ? "Continuez ainsi" : strong === 0 ? "Un bon point de départ" : "Des forces et de la place pour grandir",
        summary:
          grow === 0
            ? `Vos ${total} réponses reflètent des habitudes que l'Écriture encourage. Continuez à marcher ainsi.`
            : strong === 0
            ? `Chacune de ces ${total} questions est un domaine où grandir. L'honnêteté est le premier pas, et vous l'avez fait.`
            : `${strong} de vos ${total} réponses reflètent des habitudes que l'Écriture encourage. ${grow === 1 ? "L'autre est un domaine" : `Les ${grow} autres sont des domaines`} où grandir, et c'est tout le but de ce temps.`,
        strengths: "Vos forces",
        toGrow: "Où grandir",
        badgeStrong: "Une force",
        badgeGrow: "À faire grandir",
        encouraged: "Ce que l'Écriture encourage",
        yourAnswer: "Votre réponse",
        why: "Pourquoi",
        retake: "Recommencer",
        more: "Autres tests",
        journal: "Continuer avec le journal",
      }
    : {
        progress: `${answered} of ${total} answered`,
        submit: "See my reflection",
        resultEyebrow: "Your reflection",
        resultTitle: grow === 0 ? "Keep going" : strong === 0 ? "A good place to start" : "Strengths and room to grow",
        summary:
          grow === 0
            ? `All ${total} of your answers reflect habits Scripture encourages. Keep walking this way.`
            : strong === 0
            ? `Each of these ${total} questions is a place to grow. Honesty is the first step, and you've taken it.`
            : `${strong} of your ${total} answers reflect habits Scripture encourages. ${grow === 1 ? "The other is a place" : `The other ${grow} are places`} to grow, and that's what this check-in is for.`,
        strengths: "Your strengths",
        toGrow: "Places to grow",
        badgeStrong: "Strength",
        badgeGrow: "Room to grow",
        encouraged: "What Scripture encourages",
        yourAnswer: "Your answer",
        why: "Why",
        retake: "Start again",
        more: "More check-ins",
        journal: "Keep growing in the journal",
      };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (answered !== total) return;
    setSubmitted(true);
    scrollToTop();
    void recordTake(test.id, strong, total);
  }

  function restart() {
    setAnswers({});
    setSubmitted(false);
    scrollToTop();
  }

  return (
    <>
      <main className={pageShell}>
        <div className="mx-auto max-w-[760px]">
          <TestHeader test={test} count={total} showIntro={!submitted} />

          {submitted && (
            <section className={`${cardBox} mb-8`} aria-labelledby={`${uid}-result`} role="status">
              <p className="mb-2 text-[14px] font-medium text-[#866400] dark:text-[#f2b705]">{L.resultEyebrow}</p>
              <h2 id={`${uid}-result`} className={`${serif} mb-3 text-[28px] font-semibold`}>{L.resultTitle}</h2>
              <p className="mb-6 text-[16px] leading-relaxed text-black/70 dark:text-white/70">{L.summary}</p>
              <div className="mb-6 grid gap-3 sm:grid-cols-2">
                <div className="flex items-center gap-3 rounded-xl bg-[#546cfa]/[.08] p-4">
                  <Check size={20} className="text-[#3d54e0] dark:text-[#8b9bff]" aria-hidden />
                  <span className="text-[15px]"><strong className="text-[20px]">{strong}</strong> · {L.strengths}</span>
                </div>
                <div className="flex items-center gap-3 rounded-xl bg-amber-500/[.1] p-4">
                  <Sprout size={20} className="text-amber-600 dark:text-amber-400" aria-hidden />
                  <span className="text-[15px]"><strong className="text-[20px]">{grow}</strong> · {L.toGrow}</span>
                </div>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href={localizedHref(lang, "/blog")} className={btnPrimary}>
                  <BookOpen size={17} aria-hidden /> {L.journal}
                </Link>
                <button type="button" onClick={restart} className={btnSecondary}>
                  <RotateCcw size={16} aria-hidden /> {L.retake}
                </button>
                <Link href={localizedHref(lang, "/faith-analyzer")} className={btnSecondary}>{L.more}</Link>
              </div>
            </section>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {questions.map((q, idx) => {
              const picked = answers[q.id];
              const isStrong = picked === q.correct_option;
              const explanation = pick(lang, q.explanation_en, q.explanation_fr);
              return (
                <fieldset key={q.id} className={`${cardBox} m-0 min-w-0`}>
                  <legend className="sr-only">{`${idx + 1}. ${pick(lang, q.question_en, q.question_fr)}`}</legend>
                  <div className="mb-4 flex items-start gap-3">
                    <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#f2b705]/15 text-[14px] font-semibold text-[#866400] dark:text-[#f2b705]">
                      {idx + 1}
                    </span>
                    <p aria-hidden className="m-0 pt-0.5 text-[17px] font-medium leading-snug">{pick(lang, q.question_en, q.question_fr)}</p>
                    {submitted && (
                      <span className={`ml-auto shrink-0 rounded-full px-2.5 py-1 text-[12px] font-medium ${isStrong ? "bg-[#546cfa]/10 text-[#3d54e0] dark:text-[#8b9bff]" : "bg-amber-500/15 text-amber-700 dark:text-amber-300"}`}>
                        {isStrong ? L.badgeStrong : L.badgeGrow}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2.5">
                    {OPTS.map((o) => {
                      const encouraged = submitted && q.correct_option === o;
                      const pickedOther = submitted && picked === o && !encouraged;
                      return (
                        <div key={o}>
                          <Choice
                            name={`${uid}-q${idx}`}
                            value={o}
                            checked={picked === o}
                            disabled={submitted}
                            onChange={() => setAnswers((a) => ({ ...a, [q.id]: o }))}
                            label={optionText(lang, q, o)}
                            tone={encouraged ? "encouraged" : pickedOther ? "picked" : undefined}
                          />
                          {(encouraged || pickedOther) && (
                            <p className={`mt-1 pl-1 text-[13px] font-medium ${encouraged ? "text-[#3d54e0] dark:text-[#8b9bff]" : "text-amber-700 dark:text-amber-300"}`}>
                              {encouraged ? L.encouraged : L.yourAnswer}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {submitted && explanation && (
                    <div className="mt-4 rounded-xl bg-[#546cfa]/[.06] p-4">
                      <p className="mb-1 text-[13px] font-semibold text-[#3d54e0] dark:text-[#8b9bff]">{L.why}</p>
                      <p className="m-0 text-[15px] leading-relaxed text-black/75 dark:text-white/75">{explanation}</p>
                    </div>
                  )}
                </fieldset>
              );
            })}

            {!submitted && total > 0 && (
              <div className="flex flex-col items-center gap-3 pt-3">
                <button type="submit" disabled={answered !== total} className={btnPrimary}>
                  {L.submit} <ArrowRight size={17} aria-hidden />
                </button>
                <p className="m-0 text-[14px] text-black/55 dark:text-white/55" aria-live="polite">{L.progress}</p>
              </div>
            )}
          </form>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

// ──────────────────────────────────────────────────────────────────────────
// REFLECTION — one question at a time, no right answers. Each option counts
// toward a result profile; the profile with the most answers wins.
// ──────────────────────────────────────────────────────────────────────────
function ReflectionTestClient({ test, questions, profiles }: { test: FaithTest; questions: FaithTestQuestion[]; profiles: FaithTestProfile[] }) {
  const { lang } = useLang();
  const uid = useId();
  const [page, setPage] = useState(0);
  const [answers, setAnswers] = useState<Array<Opt | null>>(Array(questions.length).fill(null));
  const [showResults, setShowResults] = useState(false);
  const [started, setStarted] = useState(false);

  if (questions.length === 0 || profiles.length === 0) {
    return (
      <>
        <main className={`${pageShell} flex items-center justify-center text-center`}>
          <p className="text-black/55 dark:text-white/55">
            {lang === "fr" ? "Ce test n'est pas encore prêt." : "This test isn't ready yet."}
          </p>
        </main>
        <SiteFooter />
      </>
    );
  }

  const total = questions.length;
  const answeredCount = answers.filter((a) => a !== null).length;
  const q = questions[page];
  const fr = lang === "fr";

  function finish() {
    if (answers.some((a) => a === null)) return;
    setShowResults(true);
    scrollToTop();
    void recordTake(test.id, null, null);
  }

  function restart() {
    setAnswers(Array(total).fill(null));
    setPage(0);
    setShowResults(false);
    setStarted(false);
    scrollToTop();
  }

  return (
    <>
      <main className={pageShell}>
        <div className="mx-auto max-w-[760px]">
          <TestHeader test={test} count={total} showIntro={!showResults} />

          {!started ? (
            <div className={`${cardBox} text-center`}>
              <button type="button" onClick={() => setStarted(true)} className={btnPrimary}>
                {fr ? `Commencer les ${total} questions` : `Start the ${total} questions`} <ArrowRight size={17} aria-hidden />
              </button>
            </div>
          ) : !showResults ? (
            <section className={cardBox} aria-labelledby={`${uid}-q`}>
              <div className="mb-3 flex items-center justify-between text-[14px]">
                <span className="font-medium">{fr ? "Question" : "Question"} {page + 1} / {total}</span>
                <span className="text-black/50 dark:text-white/50">
                  {answeredCount}/{total} {fr ? "répondues" : "answered"}
                </span>
              </div>
              <div
                className="mb-7 h-1.5 overflow-hidden rounded-full bg-black/[.08] dark:bg-white/[.08]"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={answeredCount}
                aria-label={fr ? "Progression" : "Progress"}
              >
                <div className="h-full bg-[#f2b705] transition-all duration-300 motion-reduce:transition-none" style={{ width: `${(answeredCount / total) * 100}%` }} />
              </div>

              <fieldset className="m-0 min-w-0 border-0 p-0">
                <legend id={`${uid}-q`} className={`${serif} mb-5 text-[22px] font-semibold leading-snug sm:text-[24px]`}>
                  {pick(lang, q.question_en, q.question_fr)}
                </legend>
                <div className="mb-7 space-y-2.5">
                  {OPTS.map((o) => (
                    <Choice
                      key={`${page}-${o}`}
                      name={`${uid}-p${page}`}
                      value={o}
                      checked={answers[page] === o}
                      onChange={() => setAnswers((prev) => prev.map((a, i) => (i === page ? o : a)))}
                      label={optionText(lang, q, o)}
                    />
                  ))}
                </div>
              </fieldset>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0} className={btnSecondary}>
                  <ArrowLeft size={16} aria-hidden /> {fr ? "Précédent" : "Previous"}
                </button>
                {page < total - 1 ? (
                  <button type="button" onClick={() => setPage((p) => Math.min(total - 1, p + 1))} disabled={answers[page] === null} className={btnPrimary}>
                    {fr ? "Suivant" : "Next"} <ArrowRight size={16} aria-hidden />
                  </button>
                ) : (
                  <button type="button" onClick={finish} disabled={answers.some((a) => a === null)} className={btnPrimary}>
                    {fr ? "Voir mon résultat" : "See my result"} <ArrowRight size={16} aria-hidden />
                  </button>
                )}
              </div>

              <nav className="mt-6 flex flex-wrap gap-1.5" aria-label={fr ? "Aller à une question" : "Jump to a question"}>
                {answers.map((a, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPage(i)}
                    aria-label={`${fr ? "Question" : "Question"} ${i + 1}${a !== null ? (fr ? ", répondue" : ", answered") : ""}`}
                    aria-current={i === page ? "step" : undefined}
                    className={`h-8 w-8 rounded-lg text-[12px] font-medium transition-colors ${
                      i === page
                        ? "bg-[#f2b705] text-[#0b1230]"
                        : a !== null
                        ? "bg-[#546cfa]/15 text-[#3d54e0] dark:text-[#8b9bff]"
                        : "bg-black/[.05] text-black/50 dark:bg-white/[.06] dark:text-white/50"
                    }`}
                  >
                    {i + 1}
                  </button>
                ))}
              </nav>
            </section>
          ) : (
            <ReflectionResults
              lang={lang}
              questions={questions}
              profiles={profiles}
              answers={answers}
              onRetake={restart}
              learn={pick(lang, test.learn_en, test.learn_fr) || null}
            />
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

// Renders a test's "learn more" text. Blank lines separate blocks; a block
// where every line contains "|" is rendered as a table (first line = header
// row, rest = "Row label: val1 | val2 | val3" data rows). Everything else
// renders as a plain paragraph.
function LearnContent({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).map((b) => b.trim()).filter(Boolean);

  return (
    <div className="space-y-5">
      {blocks.map((block, i) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        const isTable = lines.length > 1 && lines.every((l) => l.includes("|"));

        if (isTable) {
          const [headerLine, ...rowLines] = lines;
          const headerCells = headerLine.split("|").map((c) => c.trim());
          const rows = rowLines.map((line) => {
            const [label, rest] = line.split(/:(.+)/);
            return [label.trim(), ...(rest ?? "").split("|").map((c) => c.trim())];
          });

          return (
            <div key={i} className="overflow-x-auto rounded-xl border border-black/[.08] dark:border-white/[.08]">
              <table className="w-full border-collapse text-[14px]">
                <thead>
                  <tr className="bg-[#546cfa]/10">
                    {headerCells.map((c, ci) => (
                      <th key={ci} className="border-b border-black/[.08] px-3 py-2 text-left font-semibold dark:border-white/[.08]">{c}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r, ri) => (
                    <tr key={ri} className={ri % 2 === 1 ? "bg-black/[.015] dark:bg-white/[.02]" : ""}>
                      {r.map((c, ci) => (
                        <td
                          key={ci}
                          className={`border-b border-black/[.06] px-3 py-2 dark:border-white/[.06] ${ci === 0 ? "font-medium" : "text-black/65 dark:text-white/65"}`}
                        >
                          {c}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }

        return (
          <p key={i} className="m-0 whitespace-pre-line text-[15px] leading-relaxed text-black/75 dark:text-white/75">
            {block}
          </p>
        );
      })}
    </div>
  );
}

function ReflectionResults({
  lang, questions, profiles, answers, onRetake, learn,
}: {
  lang: Lang;
  questions: FaithTestQuestion[];
  profiles: FaithTestProfile[];
  answers: Array<Opt | null>;
  onRetake: () => void;
  learn: string | null;
}) {
  const [showLearn, setShowLearn] = useState(false);
  const fr = lang === "fr";
  const profileFor = (q: FaithTestQuestion, o: Opt) =>
    o === "A" ? q.option_a_profile_id : o === "B" ? q.option_b_profile_id : q.option_c_profile_id;

  const counts = new Map<string, number>(profiles.map((p) => [p.id, 0]));
  questions.forEach((q, i) => {
    const o = answers[i];
    if (!o) return;
    const id = profileFor(q, o);
    if (id && counts.has(id)) counts.set(id, (counts.get(id) ?? 0) + 1);
  });

  const max = Math.max(...Array.from(counts.values()));
  const winners = profiles.filter((p) => (counts.get(p.id) ?? 0) === max);
  const winner = winners.length === 1 ? winners[0] : null;
  const advice = winner ? pick(lang, winner.advice_en, winner.advice_fr) : "";

  return (
    <section className={cardBox} role="status" aria-labelledby="refl-result">
      <p className="mb-2 text-[14px] font-medium text-[#866400] dark:text-[#f2b705]">{fr ? "Votre résultat" : "Your result"}</p>
      <h2 id="refl-result" className={`${serif} mb-3 text-[30px] font-semibold leading-tight`}>
        {winner ? pick(lang, winner.name_en, winner.name_fr) : fr ? "Vous êtes entre plusieurs îles" : "You are between islands"}
      </h2>
      <p className="mb-7 text-[16px] leading-relaxed text-black/70 dark:text-white/70">
        {winner
          ? pick(lang, winner.interpretation_en, winner.interpretation_fr)
          : fr
          ? "Vos réponses sont partagées entre plusieurs profils plutôt qu'un seul clairement dominant."
          : "Your answers are spread across profiles rather than one clear leader."}
      </p>

      <div className="mb-7 space-y-3">
        {profiles.map((p) => {
          const n = counts.get(p.id) ?? 0;
          const isWinner = winner?.id === p.id;
          return (
            <div key={p.id}>
              <div className="mb-1 flex justify-between text-[14px]">
                <span className={isWinner ? "font-semibold" : "text-black/65 dark:text-white/65"}>{pick(lang, p.name_en, p.name_fr)}</span>
                <span className="text-black/55 dark:text-white/55">{n}/{questions.length}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-black/[.08] dark:bg-white/[.08]">
                <div className={`h-full ${isWinner ? "bg-[#f2b705]" : "bg-[#546cfa]/45"}`} style={{ width: `${(n / questions.length) * 100}%` }} />
              </div>
            </div>
          );
        })}
      </div>

      {advice && (
        <div className="mb-7 rounded-xl bg-[#546cfa]/[.07] p-5">
          <p className="mb-1.5 flex items-center gap-2 text-[14px] font-semibold text-[#3d54e0] dark:text-[#8b9bff]">
            <Sprout size={16} aria-hidden /> {fr ? "Votre prochaine étape" : "Your next step"}
          </p>
          <p className="m-0 text-[15px] leading-relaxed text-black/75 dark:text-white/75">{advice}</p>
        </div>
      )}

      {learn && (
        <div className="mb-7">
          <button
            type="button"
            onClick={() => setShowLearn((v) => !v)}
            aria-expanded={showLearn}
            className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#3d54e0] hover:underline dark:text-[#8b9bff]"
          >
            {showLearn
              ? fr ? "Masquer les explications" : "Hide the explanation"
              : fr ? "Pourquoi ce résultat ? En savoir plus" : "Why this result? Learn more"}
            <ChevronDown size={16} className={`transition-transform motion-reduce:transition-none ${showLearn ? "rotate-180" : ""}`} aria-hidden />
          </button>
          {showLearn && (
            <div className="mt-4">
              <LearnContent text={learn} />
            </div>
          )}
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        <Link href={localizedHref(lang, "/blog")} className={btnPrimary}>
          <BookOpen size={17} aria-hidden /> {fr ? "Continuer avec le journal" : "Keep growing in the journal"}
        </Link>
        <button type="button" onClick={onRetake} className={btnSecondary}>
          <RotateCcw size={16} aria-hidden /> {fr ? "Recommencer" : "Start again"}
        </button>
        <Link href={localizedHref(lang, "/faith-analyzer")} className={btnSecondary}>
          {fr ? "Autres tests" : "More check-ins"}
        </Link>
      </div>
    </section>
  );
}
