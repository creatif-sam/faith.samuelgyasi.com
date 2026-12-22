"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, Compass, ListChecks, Lock } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import Breadcrumbs from "@/components/atoms/Breadcrumbs";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { minutesFor, pageShell, serif } from "./shared";

export type AnalyzerTest = {
  id: string;
  name_en: string;
  name_fr: string;
  slug: string;
  test_type: "quiz" | "reflection";
  description_en: string | null;
  description_fr: string | null;
  total_takes: number | null;
  sort_order: number;
  question_count: number;
};

const copy = {
  en: {
    home: "Home",
    crumb: "Faith Analyzer",
    eyebrow: "Examine yourselves",
    title: "Faith Analyzer",
    lead: "Short, honest check-ins to help you see where you stand and where to grow. There are no grades here, only an invitation to look at your walk with God.",
    private: "Your answers stay private. Nothing is linked to you.",
    reflectionHeading: "Reflection",
    reflectionNote: "A longer self-assessment that ends with a personal profile.",
    quizHeading: "Scripture check-ins",
    quizNote: "A few quick questions, each followed by what Scripture says.",
    questions: (n: number) => `${n} question${n === 1 ? "" : "s"}`,
    minutes: (n: number) => `about ${n} min`,
    taken: (n: number) => (n === 1 ? "Taken once" : `Taken ${n} times`),
    start: "Begin",
    empty: "No check-ins are available right now. Please come back soon.",
    verse: "“Examine yourselves to see whether you are in the faith; test yourselves.”",
    verseRef: "2 Corinthians 13:5",
    howHeading: "How this works",
    how: "Each check-in is a mirror, not a verdict. When you finish, you'll see the answers that reflect habits Scripture encourages, the places where you can grow, and a passage to carry with you.",
    journal: "Keep growing in the journal",
  },
  fr: {
    home: "Accueil",
    crumb: "Analyseur de foi",
    eyebrow: "Examinez-vous",
    title: "Analyseur de foi",
    lead: "De courts temps de réflexion, honnêtes, pour voir où vous en êtes et où grandir. Il n'y a pas de note ici, seulement une invitation à regarder votre marche avec Dieu.",
    private: "Vos réponses restent privées. Rien n'est relié à vous.",
    reflectionHeading: "Réflexion",
    reflectionNote: "Une auto-évaluation plus longue, qui se termine par un profil personnel.",
    quizHeading: "Points d'étape bibliques",
    quizNote: "Quelques questions rapides, chacune suivie de ce que dit l'Écriture.",
    questions: (n: number) => `${n} question${n === 1 ? "" : "s"}`,
    minutes: (n: number) => `environ ${n} min`,
    taken: (n: number) => (n === 1 ? "Fait une fois" : `Fait ${n} fois`),
    start: "Commencer",
    empty: "Aucun test n'est disponible pour le moment. Revenez bientôt.",
    verse: "« Examinez-vous vous-mêmes, pour savoir si vous êtes dans la foi ; éprouvez-vous vous-mêmes. »",
    verseRef: "2 Corinthiens 13:5",
    howHeading: "Comment ça marche",
    how: "Chaque test est un miroir, pas un verdict. À la fin, vous verrez les réponses qui reflètent des habitudes encouragées par l'Écriture, les domaines où vous pouvez grandir, et un passage à garder avec vous.",
    journal: "Continuer à grandir avec le journal",
  },
};

export default function AnalyzerListClient({ tests }: { tests: AnalyzerTest[] }) {
  const { lang } = useLang();
  const t = copy[lang];
  const reflections = tests.filter((x) => x.test_type === "reflection");
  const quizzes = tests.filter((x) => x.test_type !== "reflection");

  const card = (test: AnalyzerTest, featured = false) => {
    const name = lang === "fr" && test.name_fr ? test.name_fr : test.name_en;
    const desc = lang === "fr" && test.description_fr ? test.description_fr : test.description_en;
    const Icon = test.test_type === "reflection" ? Compass : ListChecks;
    const takes = test.total_takes ?? 0;
    return (
      <Link
        key={test.id}
        href={localizedHref(lang, `/faith-analyzer/${test.slug}`)}
        className={`group flex h-full flex-col rounded-2xl border border-black/[.08] bg-white p-6 no-underline transition-all hover:-translate-y-0.5 hover:border-[#f2b705]/50 hover:shadow-[0_12px_32px_rgba(242,183,5,.12)] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#546cfa]/40 dark:border-white/[.08] dark:bg-white/[.03] motion-reduce:transition-none motion-reduce:hover:translate-y-0 ${featured ? "sm:p-8" : ""}`}
      >
        <div className="mb-4 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#546cfa]/10 text-[#3d54e0] dark:text-[#8b9bff]">
            <Icon size={20} aria-hidden />
          </span>
          <span className="text-[13px] text-black/55 dark:text-white/55">
            {t.questions(test.question_count)} · {t.minutes(minutesFor(test.question_count))}
          </span>
        </div>
        <h3 className={`${serif} mb-2 text-[22px] font-semibold leading-snug text-[#1a1816] dark:text-[#f0ece4] ${featured ? "sm:text-[26px]" : ""}`}>
          {name}
        </h3>
        {desc && <p className="mb-5 text-[15px] leading-relaxed text-black/65 dark:text-white/65">{desc}</p>}
        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#3d54e0] dark:text-[#8b9bff]">
            {t.start}
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden />
          </span>
          {takes > 0 && <span className="text-[13px] text-black/45 dark:text-white/45">{t.taken(takes)}</span>}
        </div>
      </Link>
    );
  };

  return (
    <>
      <main className={pageShell}>
        <div className="mx-auto max-w-[1080px]">
          <Breadcrumbs items={[{ label: t.home, href: localizedHref(lang, "/") }, { label: t.crumb }]} />

          {/* Opening */}
          <header className="mb-14 max-w-[720px]">
            <p className="mb-3 text-[14px] font-medium text-[#866400] dark:text-[#f2b705]">{t.eyebrow}</p>
            <h1 className={`${serif} mb-5 text-[40px] font-semibold leading-tight sm:text-[52px]`}>{t.title}</h1>
            <p className="mb-5 text-[17px] leading-relaxed text-black/70 dark:text-white/70">{t.lead}</p>
            <p className="inline-flex items-center gap-2 text-[14px] text-black/55 dark:text-white/55">
              <Lock size={15} aria-hidden /> {t.private}
            </p>
          </header>

          {tests.length === 0 && (
            <p className="rounded-2xl border border-dashed border-black/15 p-10 text-center text-[16px] text-black/55 dark:border-white/15 dark:text-white/55">
              {t.empty}
            </p>
          )}

          {reflections.length > 0 && (
            <section className="mb-14" aria-labelledby="an-reflection">
              <h2 id="an-reflection" className={`${serif} mb-1 text-[26px] font-semibold`}>{t.reflectionHeading}</h2>
              <p className="mb-5 text-[15px] text-black/60 dark:text-white/60">{t.reflectionNote}</p>
              <div className="grid gap-5 md:grid-cols-2">{reflections.map((x) => card(x, true))}</div>
            </section>
          )}

          {quizzes.length > 0 && (
            <section className="mb-16" aria-labelledby="an-quiz">
              <h2 id="an-quiz" className={`${serif} mb-1 text-[26px] font-semibold`}>{t.quizHeading}</h2>
              <p className="mb-5 text-[15px] text-black/60 dark:text-white/60">{t.quizNote}</p>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{quizzes.map((x) => card(x))}</div>
            </section>
          )}

          {/* Foundation */}
          <section className="grid gap-8 rounded-2xl border-l-4 border-[#f2b705] bg-[#546cfa]/[.06] p-7 sm:p-10 md:grid-cols-[1.1fr_1fr]" aria-labelledby="an-how">
            <figure className="m-0">
              <blockquote className={`${serif} m-0 text-[22px] italic leading-relaxed text-[#1a1816] dark:text-[#f0ece4]`}>{t.verse}</blockquote>
              <figcaption className="mt-3 text-[14px] font-medium text-[#866400] dark:text-[#f2b705]">{t.verseRef}</figcaption>
            </figure>
            <div>
              <h2 id="an-how" className="mb-2 text-[17px] font-semibold">{t.howHeading}</h2>
              <p className="mb-5 text-[15px] leading-relaxed text-black/70 dark:text-white/70">{t.how}</p>
              <Link
                href={localizedHref(lang, "/blog")}
                className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#3d54e0] no-underline hover:underline dark:text-[#8b9bff]"
              >
                <BookOpen size={16} aria-hidden /> {t.journal}
              </Link>
            </div>
          </section>

        </div>
      </main>
      <SiteFooter />
    </>
  );
}
