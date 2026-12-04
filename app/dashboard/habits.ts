// Shared habit helpers for the dashboard (Overview and Habits tabs).
import {
  BookOpen, Cross, Dumbbell, Feather, Flame, HandHeart, Heart, Leaf, Sparkle, Star, Sunrise, Target, Wind,
  type LucideIcon,
} from "lucide-react";
import type { HabitLog } from "./types";

/**
 * A calendar day as "YYYY-MM-DD" in the visitor's own time zone.
 * toISOString() gives the UTC day, which is wrong late in the evening or early
 * in the morning for anyone not on UTC, so habits got logged on the wrong day.
 */
export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function daysAgoKey(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return dayKey(d);
}

// Habits are stored as a semantic key (e.g. "pray"), not a raw emoji glyph.
// Legacy rows created before that change may still hold an emoji string, so
// the lookup accepts both.
export const HABIT_ICON_OPTIONS: { key: string; Icon: LucideIcon }[] = [
  { key: "pray", Icon: HandHeart },
  { key: "book", Icon: BookOpen },
  { key: "cross", Icon: Cross },
  { key: "dove", Icon: Feather },
  { key: "strength", Icon: Dumbbell },
  { key: "sunrise", Icon: Sunrise },
  { key: "meditate", Icon: Wind },
  { key: "love", Icon: Heart },
  { key: "nature", Icon: Leaf },
  { key: "fire", Icon: Flame },
  { key: "star", Icon: Star },
  { key: "target", Icon: Target },
];

const HABIT_ICON_MAP: Record<string, LucideIcon> = {
  ...Object.fromEntries(HABIT_ICON_OPTIONS.map(({ key, Icon }) => [key, Icon])),
  "🙏": HandHeart, "📖": BookOpen, "✝️": Cross, "🕊️": Feather, "💪": Dumbbell,
  "🌅": Sunrise, "🧘": Wind, "❤️": Heart, "🌿": Leaf, "🔥": Flame, "⭐": Star, "🎯": Target,
};

export function getHabitIcon(key: string): LucideIcon {
  return HABIT_ICON_MAP[key] ?? Sparkle;
}

/**
 * Current streak for one habit: consecutive days up to today (or up to
 * yesterday, if today isn't logged yet, so the streak isn't "lost" at dawn).
 */
export function habitStreak(habitLogs: HabitLog[], habitId: string): number {
  const days = new Set(habitLogs.filter((l) => l.habit_id === habitId).map((l) => l.logged_date));
  if (days.size === 0) return 0;
  const start = days.has(dayKey()) ? 0 : days.has(daysAgoKey(1)) ? 1 : -1;
  if (start < 0) return 0;
  let streak = 0;
  for (let i = start; i < 366; i++) {
    if (days.has(daysAgoKey(i))) streak++;
    else break;
  }
  return streak;
}

/** The best current streak across all habits: the number shown everywhere. */
export function bestCurrentStreak(habitLogs: HabitLog[], habitIds: string[]): number {
  return habitIds.reduce((max, id) => Math.max(max, habitStreak(habitLogs, id)), 0);
}
