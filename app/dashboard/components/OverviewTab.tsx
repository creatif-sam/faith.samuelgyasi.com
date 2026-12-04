"use client";
// Overview: what to do today (habits, next lesson, a new message), then a
// few numbers and some trainings to start.
import Link from "next/link";
import {
  ArrowRight, BookOpen, Check, CheckCircle, Circle, Flame, GraduationCap, MessageCircle, Newspaper, Plus, TrendingUp,
} from "lucide-react";
import type { DashTab, EnrollmentWithProgress, HabitLog, MentorMessage, SpiritualHabit, Training } from "../types";
import type { Lang, Translations } from "../translations";
import { dayKey, getHabitIcon } from "../habits";

interface OverviewTabProps {
  lang: Lang;
  t: Translations;
  displayName: string;
  initials: string;
  avatarUrl: string | null;
  myTrainings: Training[];
  enrollments: EnrollmentWithProgress[];
  available: Training[];
  totalCompleted: number;
  overallPct: number;
  habits: SpiritualHabit[];
  habitLogs: HabitLog[];
  streak: number;
  blogsReadCount: number;
  journalCount: number;
  unreadMessage: MentorMessage | null;
  enrollingId: string | null;
  onToggleHabit: (habitId: string) => void;
  onEnroll: (trainingId: string) => void;
  onTabChange: (tab: DashTab) => void;
}

export default function OverviewTab({
  lang, t, displayName, initials, avatarUrl, myTrainings, enrollments, available, totalCompleted, overallPct,
  habits, habitLogs, streak, blogsReadCount, journalCount, unreadMessage, enrollingId, onToggleHabit, onEnroll, onTabChange,
}: OverviewTabProps) {
  const today = dayKey();
  const doneToday = new Set(habitLogs.filter((l) => l.logged_date === today).map((l) => l.habit_id));
  const habitsDone = habits.filter((h) => doneToday.has(h.id)).length;

  // Next training to continue: the most advanced one that isn't finished yet.
  const withPct = myTrainings.map((tr) => {
    const completed = enrollments.find((e) => e.training_id === tr.id)?.completedCount ?? 0;
    const total = tr.total_lessons ?? 0;
    return { tr, completed, total, pct: total > 0 ? Math.round((completed / total) * 100) : 0 };
  });
  const next =
    withPct.filter((x) => x.pct < 100).sort((a, b) => b.pct - a.pct)[0] ?? withPct[0] ?? null;

  const onboardingSteps = [
    { done: habits.length > 0, label: t.onboardingHabit, tab: "habits" as const },
    { done: myTrainings.length > 0, label: t.onboardingTraining, tab: "browse" as const },
    { done: journalCount > 0, label: t.onboardingJournal, tab: "growth" as const },
  ];
  const showOnboarding = onboardingSteps.some((s) => !s.done);

  const dateLine = new Intl.DateTimeFormat(lang === "fr" ? "fr-FR" : "en-GB", {
    weekday: "long", day: "numeric", month: "long",
  }).format(new Date());

  return (
    <>
      {/* Greeting */}
      <header className="ov-head">
        <div className="ov-head-avatar" aria-hidden>
          {avatarUrl
            // eslint-disable-next-line @next/next/no-img-element -- user-uploaded photo
            ? <img src={avatarUrl} alt="" />
            : <span>{initials}</span>}
        </div>
        <div>
          <p className="ov-date">{dateLine}</p>
          <h1 className="ov-greeting">{t.overviewGreeting}, {displayName}</h1>
        </div>
      </header>

      {showOnboarding && (
        <div className="ob-checklist">
          <div className="ob-checklist-title">{t.onboardingTitle}</div>
          <div className="ob-steps">
            {onboardingSteps.map((step) => (
              <button
                key={step.tab}
                type="button"
                className={`ob-step${step.done ? " done" : ""}`}
                onClick={() => onTabChange(step.tab)}
                disabled={step.done}
              >
                {step.done ? <CheckCircle size={15} /> : <Circle size={15} />}
                <span>{step.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="ov-today">
        {/* Today's habits */}
        <section className="ov-panel" aria-labelledby="ov-today-h">
          <div className="ov-panel-head">
            <h2 id="ov-today-h" className="ov-panel-title"><Flame size={16} aria-hidden /> {t.todayTitle}</h2>
            {habits.length > 0 && <span className="ov-panel-meta">{t.todayHabitsDone(habitsDone, habits.length)}</span>}
          </div>

          {habits.length === 0 ? (
            <div className="ov-empty">
              <p>{t.todayNoHabits}</p>
              <button type="button" className="ov-link-btn" onClick={() => onTabChange("habits")}>
                <Plus size={14} aria-hidden /> {t.todayAddHabit}
              </button>
            </div>
          ) : (
            <>
              <div
                className="ov-meter"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={habits.length}
                aria-valuenow={habitsDone}
                aria-label={t.todayHabitsDone(habitsDone, habits.length)}
              >
                <span style={{ width: `${(habitsDone / habits.length) * 100}%` }} />
              </div>
              <ul className="ov-habits">
                {habits.map((h) => {
                  const done = doneToday.has(h.id);
                  const Icon = getHabitIcon(h.icon);
                  return (
                    <li key={h.id}>
                      <button
                        type="button"
                        className={`ov-habit${done ? " is-done" : ""}`}
                        aria-pressed={done}
                        onClick={() => onToggleHabit(h.id)}
                      >
                        <span className="ov-habit-icon" aria-hidden><Icon size={16} /></span>
                        <span className="ov-habit-text">
                          <span className="ov-habit-name">{h.name}</span>
                          {h.description && <span className="ov-habit-desc">{h.description}</span>}
                        </span>
                        <span className="ov-habit-check" aria-hidden>{done && <Check size={14} strokeWidth={3} />}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
              {habitsDone === habits.length && <p className="ov-cheer">{t.todayAllDone}</p>}
            </>
          )}
        </section>

        <div className="ov-side">
          {/* Continue learning */}
          <section className="ov-panel" aria-labelledby="ov-continue-h">
            <div className="ov-panel-head">
              <h2 id="ov-continue-h" className="ov-panel-title"><GraduationCap size={16} aria-hidden /> {t.continueTitle}</h2>
            </div>
            {next ? (
              <div className="ov-continue">
                {next.tr.category && <p className="ov-cat">{next.tr.category}</p>}
                <p className="ov-continue-title">{next.tr.title}</p>
                <div className="ov-continue-meta">
                  <span>{t.lessonsOf(next.completed, next.total)}</span>
                  <span>{next.pct}%</span>
                </div>
                <div className="ov-meter"><span style={{ width: `${next.pct}%` }} /></div>
                <Link href={`/dashboard/training/${next.tr.id}`} className="ov-primary">
                  {t.continueBtn} <ArrowRight size={15} aria-hidden />
                </Link>
              </div>
            ) : (
              <div className="ov-empty">
                <p>{t.continueNone}</p>
                <button type="button" className="ov-link-btn" onClick={() => onTabChange("browse")}>
                  {t.continueFind} <ArrowRight size={14} aria-hidden />
                </button>
              </div>
            )}
          </section>

          {/* New message from Samuel */}
          {unreadMessage && (
            <section className="ov-panel ov-message" aria-labelledby="ov-msg-h">
              <h2 id="ov-msg-h" className="ov-panel-title"><MessageCircle size={16} aria-hidden /> {t.messageFrom}</h2>
              <p className="ov-message-title">{unreadMessage.title}</p>
              {unreadMessage.body && <p className="ov-message-body">{unreadMessage.body}</p>}
              <button type="button" className="ov-link-btn" onClick={() => onTabChange("growth")}>
                {t.readAndReply} <ArrowRight size={14} aria-hidden />
              </button>
            </section>
          )}
        </div>
      </div>

      {/* A few numbers */}
      <div className="ov-stats">
        <div className="ov-stat">
          <CheckCircle size={18} aria-hidden />
          <div><div className="ov-stat-num">{totalCompleted}</div><div className="ov-stat-lbl">{t.statsLessons}</div></div>
        </div>
        <div className="ov-stat">
          <TrendingUp size={18} aria-hidden />
          <div><div className="ov-stat-num">{overallPct}%</div><div className="ov-stat-lbl">{t.statsProgress}</div></div>
        </div>
        <div className="ov-stat">
          <Flame size={18} aria-hidden />
          <div><div className="ov-stat-num">{t.statsDays(streak)}</div><div className="ov-stat-lbl">{t.statsStreak}</div></div>
        </div>
        <div className="ov-stat">
          <Newspaper size={18} aria-hidden />
          <div><div className="ov-stat-num">{blogsReadCount}</div><div className="ov-stat-lbl">{t.statsBlogsRead}</div></div>
        </div>
      </div>

      {/* Suggested trainings */}
      {available.length > 0 && (
        <>
          <div className="dash-section-head">
            <BookOpen size={13} /> {t.overviewSuggested}
            <button className="ov-see-all" onClick={() => onTabChange("browse")}>
              {t.overviewSeeAll} <ArrowRight size={11} />
            </button>
          </div>
          <div className="dash-grid">
            {available.slice(0, 3).map((tr) => (
              <div key={tr.id} className="dash-card" style={{ cursor: "default" }}>
                <div className="dash-card-thumb">
                  {tr.thumbnail_url
                    // eslint-disable-next-line @next/next/no-img-element -- admin-uploaded cover image
                    ? <img src={tr.thumbnail_url} alt="" loading="lazy" decoding="async" />
                    : <BookOpen size={40} className="dash-card-placeholder" aria-hidden />}
                </div>
                <div className="dash-card-body">
                  <div className="dash-card-cat">{tr.category}</div>
                  <div className="dash-card-title">{tr.title}</div>
                  {tr.description && (
                    <div className="dash-card-desc">
                      {tr.description.slice(0, 110)}{tr.description.length > 110 ? "…" : ""}
                    </div>
                  )}
                  <button
                    className="dash-btn dash-btn-gold"
                    disabled={enrollingId === tr.id}
                    onClick={() => onEnroll(tr.id)}
                  >
                    {enrollingId === tr.id ? t.enrolling : t.enrollBtn}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </>
  );
}
