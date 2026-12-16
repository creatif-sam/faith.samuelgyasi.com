"use client";

import { useState } from "react";
import Link from "next/link";
import { Video, ArrowUpRight, ArrowRight, MapPin } from "lucide-react";
import { type UpcomingEvent, displayDate, formatLabel, eventHref, parseEventDate, isPast } from "./types";
import { RegisterModal } from "./RegisterModal";
import { RecordingModal } from "./RecordingModal";
import { Countdown } from "./Countdown";
import { ShareEventButton } from "./ShareEventButton";
import { AddToCalendarButton } from "./AddToCalendarButton";
import { useLang } from "@/lib/i18n";
import { upcomingTranslations as t } from "../translations";

/**
 * feature: the next event, large and side by side.
 * wide:    other upcoming events, side by side.
 * card:    a regular grid card (the single event page uses this).
 * past:    a compact card for past events: flyer, date, title.
 */
export type EventCardVariant = "feature" | "wide" | "card" | "past";

interface EventCardProps {
  item: UpcomingEvent;
  delay?: number;
  variant?: EventCardVariant;
  /** Link the flyer and title to the event's own page (off on that page itself). */
  linkToDetail?: boolean;
  /** Load the flyer straight away (the first thing on screen). */
  eager?: boolean;
}

function isToday(ev: UpcomingEvent) {
  return !!ev.event_date && parseEventDate(ev.event_date).toDateString() === new Date().toDateString();
}

export function EventCard({ item, delay = 0, variant = "card", linkToDetail = true, eager = false }: EventCardProps) {
  const { lang } = useLang();
  const [regOpen, setRegOpen] = useState(false);
  const [recOpen, setRecOpen] = useState(false);
  const past = variant === "past";
  const over = isPast(item); // a full card for an event that has already happened
  const href = eventHref(item, lang);
  const wrap = (node: React.ReactNode, className: string, label?: string) =>
    linkToDetail ? <Link href={href} className={className} aria-label={label}>{node}</Link> : <div className={className}>{node}</div>;

  // Events without a flyer show the logo instead.
  const flyer = wrap(
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={item.flyer_url || "/logo-full.svg"}
        alt=""
        className={`up-card-flyer-img${item.flyer_url ? "" : " up-card-flyer-img--logo"}`}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        {...(eager ? { fetchPriority: "high" as const } : {})}
      />
      {over && <span className="up-card-past-badge">{t.card.pastBadge[lang]}</span>}
    </>,
    "up-card-flyer",
    item.title,
  );

  const title = linkToDetail
    ? <Link href={href} className="up-card-title-link">{item.title}</Link>
    : item.title;

  if (past) {
    return (
      <>
        <article className="up-card up-card--past" style={{ transitionDelay: `${delay}s` }}>
          {flyer}
          <div className="up-card-body-wrap">
            <div className="up-card-date">{displayDate(item, lang)}</div>
            <h3 className="up-card-title">{title}</h3>
            {item.recording_signup && (
              <button type="button" className="up-card-textlink" onClick={() => setRecOpen(true)}>
                <Video size={13} /> {t.card.getRecording[lang]}
              </button>
            )}
          </div>
        </article>
        {recOpen && <RecordingModal event={item} onClose={() => setRecOpen(false)} />}
      </>
    );
  }

  const today = isToday(item);
  const side = variant === "feature" || variant === "wide";
  const HeadingTag = variant === "feature" ? "h2" : "h3";

  return (
    <>
      <article
        className={`up-card${side ? " up-card--side" : ""}${variant === "feature" ? " up-card--feature" : ""}`}
        style={{ transitionDelay: `${delay}s` }}
      >
        {flyer}

        <div className="up-card-body-wrap">
          {variant === "feature" && <p className="up-next-label">{t.next.label[lang]}</p>}
          <div className="up-card-meta-row">
            <div className="up-card-date">{displayDate(item, lang, side)}</div>
            <div className={`up-card-format up-card-format--${item.format}`}>{formatLabel(item.format, lang)}</div>
          </div>

          {item.tag && <div className="up-card-tag">{item.tag}</div>}
          <HeadingTag className="up-card-title">{title}</HeadingTag>
          {item.description && <p className="up-card-desc">{item.description}</p>}
          {item.location && (
            <div className="up-card-location"><MapPin size={13} aria-hidden /> {item.location}</div>
          )}
          {item.host_name && (
            <div className="up-card-host">
              {t.card.hostedBy[lang]}{" "}
              {item.host_url ? (
                <a href={item.host_url} target="_blank" rel="noopener noreferrer" className="up-card-host-link">{item.host_name}</a>
              ) : (
                <span>{item.host_name}</span>
              )}
            </div>
          )}

          {over ? null : today ? (
            <div className="up-today">{t.next.today[lang]}</div>
          ) : (
            item.event_date && <Countdown eventDate={item.event_date} />
          )}

          <div className="up-card-actions">
            {!over && item.needs_registration && (
              <button type="button" className="up-btn up-btn--gold" onClick={() => setRegOpen(true)}>
                {t.card.registerNow[lang]}
              </button>
            )}
            {!over && (item.format === "online" || item.format === "both") && item.join_url && (
              <a href={item.join_url} target="_blank" rel="noopener noreferrer" className="up-btn up-btn--gold">
                {t.card.joinUs[lang]} <ArrowUpRight size={13} style={{ marginLeft: 6 }} />
              </a>
            )}
            {!over && <AddToCalendarButton event={item} />}
            {item.facebook_url && (
              <a href={item.facebook_url} target="_blank" rel="noopener noreferrer" className="up-btn up-btn--ghost">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: 5, flexShrink: 0 }} aria-hidden>
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
                Facebook
              </a>
            )}
            <ShareEventButton title={item.title} />
          </div>

          <div className="up-card-foot">
            {item.recording_signup && (
              <button type="button" className="up-card-textlink" onClick={() => setRecOpen(true)}>
                <Video size={13} /> {over ? t.card.getRecording[lang] : t.card.recordingHint[lang]}
              </button>
            )}
            {linkToDetail && side && (
              <Link href={href} className="up-card-textlink up-card-textlink--end">
                {t.next.details[lang]} <ArrowRight size={13} />
              </Link>
            )}
          </div>
        </div>
      </article>

      {regOpen && <RegisterModal event={item} onClose={() => setRegOpen(false)} />}
      {recOpen && <RecordingModal event={item} onClose={() => setRecOpen(false)} />}
    </>
  );
}
