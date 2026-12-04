"use client";

import { useEffect, useState } from "react";
import { useLang } from "@/lib/i18n";
import { upcomingTranslations as t } from "../translations";
import { parseEventDate } from "./types";

interface CountdownProps {
  eventDate: string;
}

interface TimeRemaining {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isExpired: boolean;
}

function calculateTimeRemaining(targetDate: string, now: number): TimeRemaining {
  const difference = parseEventDate(targetDate).getTime() - now;

  if (difference <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true };
  }

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((difference % (1000 * 60)) / 1000);

  return { days, hours, minutes, seconds, isExpired: false };
}

export function Countdown({ eventDate }: CountdownProps) {
  const { lang } = useLang();
  // The current time is only read in the browser. Reading it while the page
  // is rendered on the server gave a different number from the browser's
  // first render a moment later, which React reports as a hydration error.
  // Until then the boxes show "--".
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  const timeRemaining = now === null ? null : calculateTimeRemaining(eventDate, now);
  const show = (n: number | undefined) => (n === undefined ? "--" : String(n).padStart(2, "0"));

  // Don't show countdown if event has passed
  if (timeRemaining?.isExpired) {
    return null;
  }

  return (
    <div className="up-countdown">
      <div className="up-countdown-label">{t.countdown.soonLabel[lang]}</div>
      <div className="up-countdown-grid">
        <div className="up-countdown-unit">
          <div className="up-countdown-value">{show(timeRemaining?.days)}</div>
          <div className="up-countdown-name">{t.countdown.days[lang]}</div>
        </div>
        <div className="up-countdown-unit">
          <div className="up-countdown-value">{show(timeRemaining?.hours)}</div>
          <div className="up-countdown-name">{t.countdown.hours[lang]}</div>
        </div>
        <div className="up-countdown-unit">
          <div className="up-countdown-value">{show(timeRemaining?.minutes)}</div>
          <div className="up-countdown-name">{t.countdown.mins[lang]}</div>
        </div>
        <div className="up-countdown-unit">
          <div className="up-countdown-value">{show(timeRemaining?.seconds)}</div>
          <div className="up-countdown-name">{t.countdown.secs[lang]}</div>
        </div>
      </div>
    </div>
  );
}
