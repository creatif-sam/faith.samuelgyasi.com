"use client";
// Tick a habit on or off for today. Used by the Overview and Habits tabs so
// both behave the same (optimistic update, streak milestones, toasts).
import { useCallback } from "react";
import { toast } from "sonner";
import { Check, Flame } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { HabitLog, SpiritualHabit } from "./types";
import type { Translations } from "./translations";
import { dayKey, getHabitIcon, habitStreak } from "./habits";

type Args = {
  userId: string | undefined;
  habits: SpiritualHabit[];
  habitLogs: HabitLog[];
  setHabitLogs: React.Dispatch<React.SetStateAction<HabitLog[]>>;
  t: Translations;
};

export function useHabitToggle({ userId, habits, habitLogs, setHabitLogs, t }: Args) {
  return useCallback(
    async (habitId: string) => {
      if (!userId) return;
      const db = createClient();
      const today = dayKey();
      const habit = habits.find((h) => h.id === habitId);
      const name = habit?.name ?? "";
      const existing = habitLogs.find((l) => l.habit_id === habitId && l.logged_date === today);

      if (existing) {
        setHabitLogs((prev) => prev.filter((l) => l.id !== existing.id));
        const HabitIcon = getHabitIcon(habit?.icon ?? "");
        toast(t.habitUnmarked(name), { icon: <HabitIcon size={16} /> });
        await db.from("habit_logs").delete().eq("id", existing.id);
        return;
      }

      // Streak as of yesterday (today isn't logged yet), plus today.
      const newStreak = habitStreak(habitLogs, habitId) + 1;
      const tempId = `temp-${Date.now()}`;
      setHabitLogs((prev) => [...prev, { id: tempId, habit_id: habitId, logged_date: today }]);
      if ([7, 14, 30, 60, 100].includes(newStreak)) {
        toast.success(t.habitMilestone(newStreak, name), { duration: 5000, icon: <Flame size={16} /> });
      } else {
        toast.success(t.habitDoneToast(name), { icon: <Check size={16} /> });
      }
      const { data, error } = await db
        .from("habit_logs")
        .insert({ habit_id: habitId, user_id: userId, logged_date: today })
        .select("id")
        .single();
      if (error || !data) {
        // Roll back so the screen matches what was saved.
        setHabitLogs((prev) => prev.filter((l) => l.id !== tempId));
        return;
      }
      setHabitLogs((prev) => prev.map((l) => (l.id === tempId ? { ...l, id: data.id } : l)));
    },
    [userId, habits, habitLogs, setHabitLogs, t]
  );
}
