"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import {
  type UpcomingEvent, displayDate, eventHref, formatLabel, isPast, parseEventDate,
} from "@/app/upcoming/components/types";
import { upcomingTranslations as ut } from "@/app/upcoming/translations";

export type NextEventCandidate = Pick<
  UpcomingEvent,
  "id" | "title" | "date_text" | "event_date" | "location" | "format" | "needs_registration" | "flyer_url"
>;

const time = (e: NextEventCandidate) => (e.event_date ? parseEventDate(e.event_date).getTime() : Infinity);

function daysUntil(e: NextEventCandidate): number | null {
  if (!e.event_date) return null;
  const today = new Date(new Date().toDateString()).getTime();
  return Math.round((parseEventDate(e.event_date).getTime() - today) / 86_400_000);
}

/**
 * A slim band under the hero with the next event. Which event is "next"
 * depends on the visitor's own date, so it is picked in the browser; until
 * then (and when nothing is coming up) the band isn't shown.
 */
export function NextEventStrip({ events }: { events: NextEventCandidate[] }) {
  const { lang } = useLang();
  const fr = lang === "fr";
  const [next, setNext] = useState<NextEventCandidate | null>(null);
  const [days, setDays] = useState<number | null>(null);

  useEffect(() => {
    const upcoming = events
      .filter((e) => !isPast(e as UpcomingEvent))
      .sort((a, b) => time(a) - time(b));
    const n = upcoming[0] ?? null;
    setNext(n);
    setDays(n ? daysUntil(n) : null);
  }, [events]);

  if (!next) return null;

  const when =
    days === null ? null
    : days <= 0 ? ut.next.today[lang]
    : days === 1 ? (fr ? "Demain" : "Tomorrow")
    : fr ? `Dans ${days} jours` : `In ${days} days`;

  const href = eventHref(next as UpcomingEvent, lang);

  return (
    <section className="ne-strip" aria-labelledby="ne-title">
      <div className="ne-inner">
        <Link href={href} className={`ne-flyer${next.flyer_url ? "" : " ne-flyer--logo"}`} tabIndex={-1} aria-hidden>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={next.flyer_url || "/logo-mark.svg"} alt="" loading="lazy" decoding="async" />
        </Link>

        <div className="ne-main">
          <p className="ne-label">
            <span className="ne-dot" aria-hidden />
            {ut.next.label[lang]}
            {when && <span className="ne-when">{when}</span>}
          </p>
          <h2 id="ne-title" className="ne-title">
            <Link href={href}>{next.title}</Link>
          </h2>
          <p className="ne-meta">
            <span><CalendarDays size={14} aria-hidden /> {displayDate(next as UpcomingEvent, lang, true)}</span>
            <span>{formatLabel(next.format, lang)}</span>
            {next.location && <span><MapPin size={14} aria-hidden /> {next.location}</span>}
          </p>
        </div>

        <div className="ne-actions">
          <Link href={href} className="ne-btn">
            {next.needs_registration ? ut.card.registerNow[lang] : ut.next.details[lang]}
            <ArrowRight size={15} aria-hidden />
          </Link>
          <Link href={localizedHref(lang, "/upcoming")} className="ne-all">
            {fr ? "Tous les événements" : "All events"}
          </Link>
        </div>
      </div>
    </section>
  );
}
