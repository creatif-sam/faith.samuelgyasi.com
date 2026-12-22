// Small helpers shared by the Faith Analyzer list and test pages.

/** Rough time to complete, at about 20 seconds per question. */
export function minutesFor(questions: number): number {
  return Math.max(1, Math.round((questions * 20) / 60));
}

export const serif = "font-[family-name:var(--font-playfair)]";

export const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#f2b705] px-6 py-3 text-[15px] font-semibold text-[#0b1230] no-underline shadow-[0_6px_20px_rgba(242,183,5,.28)] transition-colors hover:bg-[#ffc72c] focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#546cfa]/40 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 disabled:shadow-none dark:disabled:bg-white/10 dark:disabled:text-white/35";

export const btnSecondary =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-black/[.12] bg-white px-6 py-3 text-[15px] font-medium text-[#1a1816] no-underline transition-colors hover:border-[#f2b705]/60 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#546cfa]/40 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/[.12] dark:bg-white/[.04] dark:text-[#f0ece4]";

/** Page wrapper: clears the fixed site header and follows the theme. */
export const pageShell = "min-h-screen bg-white px-5 pb-20 pt-28 text-[#1a1816] dark:bg-[#0a0a0a] dark:text-[#f0ece4] sm:pt-32";
