import type { Lang } from "@/lib/i18n/types";
import { localizedHref } from "@/lib/i18n/locale";

export interface UpcomingEvent {
  id: string;
  /** The last part of the event's link, from withSlugs(). */
  slug: string;
  title: string;
  description: string | null;
  date_text: string | null;
  event_date: string | null;
  location: string | null;
  tag: string | null;
  category: "intervention" | "masterclass" | "session";
  format: "online" | "in-person" | "both";
  needs_registration: boolean;
  join_url: string | null;
  facebook_url: string | null;
  host_name: string | null;
  host_url: string | null;
  flyer_url: string | null;
  recording_signup: boolean;
}

/**
 * event_date is stored as a plain day ("2026-12-06"). new Date() would read it
 * as midnight UTC, which shows the day before for visitors west of UTC, so it
 * is read as midnight local time instead.
 */
export function parseEventDate(value: string): Date {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(value);
}

export function isPast(ev: UpcomingEvent): boolean {
  if (!ev.event_date) return false;
  return parseEventDate(ev.event_date) < new Date(new Date().toDateString());
}

export function displayDate(ev: UpcomingEvent, lang: Lang, withWeekday = false): string {
  if (ev.date_text) return ev.date_text;
  if (ev.event_date) {
    return parseEventDate(ev.event_date).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", {
      ...(withWeekday ? { weekday: "long" as const } : {}),
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  }
  return lang === "fr" ? "Bientôt" : "Coming soon";
}

const FORMAT_LABEL: Record<string, Record<Lang, string>> = {
  online: { en: "Online", fr: "En ligne" },
  "in-person": { en: "In person", fr: "En présentiel" },
  both: { en: "Online + in person", fr: "En ligne + présentiel" },
};

export function formatLabel(format: string, lang: Lang): string {
  return FORMAT_LABEL[format]?.[lang] ?? format;
}

export function eventHref(ev: UpcomingEvent, lang: Lang): string {
  return localizedHref(lang, `/upcoming/${ev.slug}`);
}
