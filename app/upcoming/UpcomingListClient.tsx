"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { type UpcomingEvent, isPast, parseEventDate } from "./components/types";
import { upcomingStyles } from "./components/styles";
import { EventCard } from "./components/EventCard";
import { EmptySlot } from "./components/EmptySlot";
import { NotifySection } from "./components/NotifySection";
import { ReserveModal } from "./components/ReserveModal";
import { SiteFooter } from "@/components/organisms/SiteFooter";
import { useLang } from "@/lib/i18n";
import { upcomingTranslations as t } from "./translations";

const PAST_PAGE = 8;
const time = (e: UpcomingEvent) => (e.event_date ? parseEventDate(e.event_date).getTime() : Infinity);

const CATEGORIES = [
  { id: "intervention", label: t.sections.title1 },
  { id: "masterclass", label: t.sections.title2 },
  { id: "session", label: t.sections.title3 },
] as const;

export default function UpcomingListClient({ initialEvents }: { initialEvents: UpcomingEvent[] }) {
  const { lang } = useLang();
  // The server already sends the published events, so there's no second fetch here.
  const events = initialEvents;
  const [showReserve, setShowReserve] = useState(false);
  const [pastShown, setPastShown] = useState(PAST_PAGE);

  // Upcoming soonest first (undated last); past most recent first.
  const upcoming = events.filter((e) => !isPast(e)).sort((a, b) => time(a) - time(b));
  const past = events.filter(isPast).sort((a, b) => time(b) - time(a));
  const [next, ...later] = upcoming;

  // Group the rest by category, but only label the groups when there's more than one.
  const groups = CATEGORIES.map((c) => ({ ...c, items: later.filter((e) => e.category === c.id) }))
    .filter((g) => g.items.length > 0);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("up-visible"); }),
      { threshold: 0.05 }
    );
    document.querySelectorAll(".up-section:not(.up-visible), .up-card:not(.up-visible)").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [events, pastShown]);

  return (
    <>
      {showReserve && <ReserveModal onClose={() => setShowReserve(false)} />}
      <div className="up-pg">
        <style>{upcomingStyles}</style>

        {/* HERO */}
        <header className="up-hero">
          <p className="up-eyebrow">{t.hero.eyebrow[lang]}</p>
          <h1 className="up-headline">
            {t.hero.headStart[lang]}<em>{t.hero.headEnd[lang]}</em>
          </h1>
          <p className="up-sub">{t.hero.sub[lang]}</p>
          <div className="up-hero-actions">
            <button type="button" className="up-btn up-btn--gold up-hero-reserve-btn" onClick={() => setShowReserve(true)}>
              {t.hero.reserveBtn[lang]} <ArrowRight size={14} style={{ marginLeft: 6 }} />
            </button>
            <p className="up-hero-reserve-hint">{t.hero.reserveHint[lang]}</p>
          </div>
        </header>

        <div className="up-body">
          {/* NEXT UP */}
          {next ? (
            <section className="up-section up-section--next up-visible" aria-label={t.next.label[lang]}>
              <EventCard item={next} variant="feature" eager />
            </section>
          ) : (
            <section className="up-section up-visible">
              <EmptySlot label={t.empty.upcoming[lang]} />
            </section>
          )}

          {/* ALSO COMING UP */}
          {groups.length > 0 && (
            <section className="up-section">
              <h2 className="up-section-title">{t.next.alsoLabel[lang]}</h2>
              {groups.map((g) => (
                <div key={g.id} className="up-group">
                  {groups.length > 1 && <p className="up-section-label">{g.label[lang]}</p>}
                  <div className="up-cards up-cards--side">
                    {g.items.map((item, i) => (
                      <EventCard key={item.id} item={item} variant="wide" delay={i * 0.06} />
                    ))}
                  </div>
                </div>
              ))}
            </section>
          )}

          {/* PAST EVENTS */}
          {past.length > 0 && (
            <section className="up-section up-section--past">
              <p className="up-section-label">{t.sections.pastLabel[lang]}</p>
              <h2 className="up-section-title up-section-title--past">{t.sections.pastTitle[lang]}</h2>
              <div className="up-cards up-cards--past">
                {past.slice(0, pastShown).map((item, i) => (
                  <EventCard key={item.id} item={item} variant="past" delay={(i % PAST_PAGE) * 0.04} />
                ))}
              </div>
              {pastShown < past.length && (
                <div className="up-more">
                  <p className="up-more-count">{t.sections.showingOf[lang](Math.min(pastShown, past.length), past.length)}</p>
                  <button type="button" className="up-btn up-btn--outline" onClick={() => setPastShown((n) => n + PAST_PAGE)}>
                    {t.sections.showMore[lang]}
                  </button>
                </div>
              )}
            </section>
          )}
        </div>

        <NotifySection />
      </div>

      <SiteFooter showNewsletter={false} />
    </>
  );
}
