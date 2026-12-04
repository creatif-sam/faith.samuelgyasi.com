"use client";

import { CalendarPlus } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { upcomingTranslations as t } from "../translations";
import { type UpcomingEvent } from "./types";
import { slugify } from "./slug";

// Text values in an .ics file escape \ ; , and newlines.
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const day = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;

/** Downloads an all-day .ics event: every phone and desktop calendar can open it. */
export function AddToCalendarButton({ event }: { event: UpcomingEvent }) {
  const { lang } = useLang();
  if (!event.event_date) return null;

  function download() {
    const [y, m, d] = event.event_date!.split("-").map(Number);
    const start = new Date(y, m - 1, d);
    const end = new Date(y, m - 1, d + 1);
    const url = `${window.location.origin}/upcoming/${slugify(event.title)}`;
    const desc = [event.description, event.join_url ? `Join: ${event.join_url}` : null, url].filter(Boolean).join("\n\n");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//samuelgyasi.com//Upcoming//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${event.id}@samuelgyasi.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "")}`,
      `DTSTART;VALUE=DATE:${day(start)}`,
      `DTEND;VALUE=DATE:${day(end)}`,
      `SUMMARY:${esc(event.title)}`,
      `DESCRIPTION:${esc(desc)}`,
      ...(event.location ? [`LOCATION:${esc(event.location)}`] : []),
      `URL:${url}`,
      "END:VEVENT", "END:VCALENDAR",
    ].join("\r\n");
    const href = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = `${slugify(event.title) || "event"}.ics`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }

  return (
    <button type="button" className="up-btn up-btn--outline" onClick={download}>
      <CalendarPlus size={13} style={{ marginRight: 6, flexShrink: 0 }} />
      {t.card.addToCalendar[lang]}
    </button>
  );
}
