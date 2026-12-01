"use client";

import { useEffect, type ReactNode } from "react";
import type { Lang } from "@/lib/i18n";

/** Shared festive page frame for the leaders' gift exchange pages. */
export function GiftShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    document.body.classList.add("on-fdp");
    return () => document.body.classList.remove("on-fdp");
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-white via-[#f5f3ef] to-white dark:from-[#09090d] dark:via-[#0e0f16] dark:to-[#09090d] relative overflow-hidden px-5 pt-28 pb-20">
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#546cfa] rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-[#546cfa] rounded-full blur-[120px]" />
      </div>
      <div
        className={`relative z-10 mx-auto ${wide ? "max-w-[820px]" : "max-w-[520px]"} bg-[#f5f3ef]/80 dark:bg-[#0b0c12]/80 backdrop-blur border border-black/[.08] dark:border-white/[.08] rounded-2xl p-6 md:p-10`}
      >
        {children}
      </div>
    </div>
  );
}

export function formatExchangeDate(date: string | null, lang: Lang): string | null {
  if (!date) return null;
  // date-only string: build it in local time so it doesn't shift a day.
  const [y, m, d] = date.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
