"use client";
import { useState } from "react";
import { Flame, Check, BarChart2, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import type { SpiritualHabit, HabitLog } from "../types";
import type { Translations } from "../translations";
import { HABIT_ICON_OPTIONS, bestCurrentStreak, dayKey, daysAgoKey, getHabitIcon, habitStreak } from "../habits";
import { useHabitToggle } from "../useHabitToggle";

interface HabitsTabProps {
  user: SupabaseUser;
  t: Translations;
  habits: SpiritualHabit[];
  habitLogs: HabitLog[];
  setHabits: React.Dispatch<React.SetStateAction<SpiritualHabit[]>>;
  setHabitLogs: React.Dispatch<React.SetStateAction<HabitLog[]>>;
}

export default function HabitsTab({ user, t, habits, habitLogs, setHabits, setHabitLogs }: HabitsTabProps) {
  const db = createClient();
  const [showHabitForm, setShowHabitForm] = useState(false);
  const [habitName, setHabitName] = useState("");
  const [habitDesc, setHabitDesc] = useState("");
  const [habitIcon, setHabitIcon] = useState("pray");
  const [habitSaving, setHabitSaving] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const today = dayKey();
  const toggleHabitLog = useHabitToggle({ userId: user.id, habits, habitLogs, setHabitLogs, t });

  async function createHabit() {
    if (!habitName.trim()) return;
    setHabitSaving(true);
    const { data, error } = await db.from("spiritual_habits").insert({
      user_id: user.id,
      name: habitName.trim(),
      description: habitDesc.trim() || null,
      icon: habitIcon,
    }).select().single();
    setHabitSaving(false);
    if (error || !data) {
      toast.error(t.habitCreateFailed);
      return;
    }
    toast.success(t.habitCreated(habitName.trim()));
    setHabits((prev) => [...prev, data as SpiritualHabit]);
    setHabitName(""); setHabitDesc(""); setHabitIcon("pray");
    setShowHabitForm(false);
  }

  async function deleteHabit(id: string) {
    const habit = habits.find((h) => h.id === id);
    setConfirmDeleteId(null);
    // Optimistic removal
    setHabits(prev => prev.filter(h => h.id !== id));
    setHabitLogs(prev => prev.filter(l => l.habit_id !== id));
    await db.from("spiritual_habits").delete().eq("id", id);
    toast.success(t.habitDeleted(habit?.name ?? ""));
  }

  const getHabitStreak = (habitId: string) => habitStreak(habitLogs, habitId);
  const last30 = Array.from({ length: 30 }, (_, i) => daysAgoKey(29 - i));

  const totalHabitsDoneToday = habits.filter(
    (h) => habitLogs.some((l) => l.habit_id === h.id && l.logged_date === today)
  ).length;
  const maxStreak = bestCurrentStreak(habitLogs, habits.map((h) => h.id));
  const last7Days = Array.from({ length: 7 }, (_, i) => daysAgoKey(i));
  const weekDoneCount = habitLogs.filter((l) => last7Days.includes(l.logged_date)).length;

  return (
    <>
      <div className="dash-page-header">
        <h1 className="dash-page-title">{t.habitsTitle}</h1>
        <p className="dash-page-sub">{t.habitsSub}</p>
      </div>

      <div className="hb-stats">
        <div className="hb-stat">
          <div className="hb-stat-icon" style={{ background: "rgba(249,115,22,.1)" }}>
            <Flame size={18} style={{ color: "#f97316" }} />
          </div>
          <div>
            <div className="hb-stat-num">{maxStreak}</div>
            <div className="hb-stat-lbl">{t.habitStreak}</div>
          </div>
        </div>
        <div className="hb-stat">
          <div className="hb-stat-icon" style={{ background: "rgba(34,197,94,.1)" }}>
            <Check size={18} style={{ color: "#22c55e" }} />
          </div>
          <div>
            <div className="hb-stat-num">{totalHabitsDoneToday}/{habits.length}</div>
            <div className="hb-stat-lbl">{t.habitToday}</div>
          </div>
        </div>
        <div className="hb-stat">
          <div className="hb-stat-icon" style={{ background: "rgba(96,165,250,.1)" }}>
            <BarChart2 size={18} style={{ color: "#60a5fa" }} />
          </div>
          <div>
            <div className="hb-stat-num">{weekDoneCount}</div>
            <div className="hb-stat-lbl">{t.habitRate}</div>
          </div>
        </div>
      </div>

      {!showHabitForm ? (
        <button
          className="dash-btn dash-btn-gold"
          style={{ width: "auto", marginBottom: 24, padding: "10px 20px", gap: 6, display: "inline-flex", alignItems: "center" }}
          onClick={() => setShowHabitForm(true)}
        >
          <Plus size={14} /> {t.newHabit}
        </button>
      ) : (
        <div className="hb-form">
          <div className="hb-form-grid">
            <div>
              <label className="hb-label">{t.habitName} *</label>
              <input
                className="hb-input"
                placeholder={t.habitNamePh}
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
              />
            </div>
            <div>
              <label className="hb-label">{t.habitDesc}</label>
              <input
                className="hb-input"
                placeholder={t.habitDescPh}
                value={habitDesc}
                onChange={(e) => setHabitDesc(e.target.value)}
              />
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <label className="hb-label">{t.habitIcon}</label>
            <div className="hb-icon-row">
              {HABIT_ICON_OPTIONS.map(({ key, Icon }) => (
                <button
                  key={key}
                  type="button"
                  aria-label={key}
                  className={`hb-icon-pick${habitIcon === key ? " sel" : ""}`}
                  onClick={() => setHabitIcon(key)}
                ><Icon size={16} /></button>
              ))}
            </div>
          </div>
          <div className="hb-form-actions">
            <button className="hb-btn-ghost" onClick={() => { setShowHabitForm(false); setHabitName(""); setHabitDesc(""); setHabitIcon("pray"); }}>
              {t.habitCancel}
            </button>
            <button className="hb-btn-primary" disabled={habitSaving || !habitName.trim()} onClick={createHabit}>
              {habitSaving ? "…" : t.habitSave}
            </button>
          </div>
        </div>
      )}

      <div className="dash-section-head">
        <Flame size={13} /> {t.habitsTitle} ({habits.length})
      </div>

      {habits.length === 0 ? (
        <div className="dash-empty" style={{ marginBottom: 32 }}>
          <Sparkles size={32} style={{ margin: "0 auto 12px", color: "rgba(84,108,250,.3)", display: "block" }} />
          <div style={{ marginBottom: 16 }}>{t.habitEmpty}</div>
          <button
            className="dash-btn dash-btn-gold"
            style={{ width: "auto", display: "inline-flex", alignItems: "center", gap: 6, padding: "10px 20px" }}
            onClick={() => setShowHabitForm(true)}
          >
            <Plus size={14} /> {t.newHabit}
          </button>
        </div>
      ) : (
        <div className="hb-list">
          {habits.map((h) => {
            const doneToday = habitLogs.some((l) => l.habit_id === h.id && l.logged_date === today);
            const streak = getHabitStreak(h.id);
            const logDates = new Set(habitLogs.filter((l) => l.habit_id === h.id).map((l) => l.logged_date));
            const HabitIcon = getHabitIcon(h.icon);
            return (
              <div key={h.id} className="hb-card">
                <div className="hb-card-icon" style={{ background: `${h.color}22` }}>
                  <HabitIcon size={16} />
                </div>
                <div className="hb-card-body">
                  <div className="hb-card-name">{h.name}</div>
                  {h.description && <div className="hb-card-desc">{h.description}</div>}
                  <div style={{ margin: "10px 0 4px" }}>
                    <div style={{ fontSize: 10, color: "var(--d-muted)", marginBottom: 5 }}>{t.habitHistory}</div>
                    <div className="hb-heatmap">
                      {last30.map((d) => (
                        <div
                          key={d}
                          className={`hb-day${logDates.has(d) ? " done" : ""}${d === today ? " today" : ""}`}
                          title={d}
                        />
                      ))}
                    </div>
                  </div>
                  <div className="hb-card-actions">
                    <button
                      className={`hb-check-btn ${doneToday ? "done" : "undone"}`}
                      aria-pressed={doneToday}
                      onClick={() => toggleHabitLog(h.id)}
                    >
                      <Check size={12} />
                      {doneToday ? t.habitDone : t.habitMark}
                    </button>
                    {streak > 0 && (
                      <span className="hb-streak-badge">
                        <Flame size={10} /> {streak}d
                      </span>
                    )}
                    {confirmDeleteId === h.id ? (
                      <span style={{ display: "inline-flex", gap: 4, alignItems: "center" }}>
                        <button
                          className="hb-del-btn"
                          style={{ background: "rgba(239,68,68,.2)", color: "#ef4444" }}
                          onClick={() => deleteHabit(h.id)}
                          title={t.habitConfirmDelete}
                        >
                          {t.habitDelete}?
                        </button>
                        <button
                          className="hb-btn-ghost"
                          style={{ fontSize: 10, padding: "3px 8px" }}
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          {t.habitCancel}
                        </button>
                      </span>
                    ) : (
                      <button className="hb-del-btn" title={t.habitDelete} aria-label={`${t.habitDelete}: ${h.name}`} onClick={() => setConfirmDeleteId(h.id)}>
                        <Trash2 size={12} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
