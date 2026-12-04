"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import {
  ArrowLeft, Bell, BookOpen, Flame, GraduationCap, LayoutDashboard, LogOut, Newspaper, Sparkles, User,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import type { User as SupabaseUser } from "@supabase/supabase-js";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import { ThemeMenu } from "@/components/theme-switcher";
import { LanguageSwitcher } from "@/components/language-switcher";
import { translations } from "./translations";
import type { DashTab, Training, EnrollmentWithProgress, SpiritualHabit, HabitLog, TrainingLesson, DashNotification, BlogPostSummary, MentorMessage, JournalEntry, PersonalGoal } from "./types";
import { layoutStyles } from "./styles/layoutStyles";
import { tabStyles } from "./styles/tabStyles";
import { bestCurrentStreak, dayKey, daysAgoKey } from "./habits";
import { useHabitToggle } from "./useHabitToggle";
import DashSidebar from "./components/DashSidebar";
import OverviewTab from "./components/OverviewTab";
import MyTrainingsTab from "./components/MyTrainingsTab";
import BrowseTab from "./components/BrowseTab";
import HabitsTab from "./components/HabitsTab";
import GrowthTab from "./components/GrowthTab";
import BlogsTab from "./components/BlogsTab";
import ProfileTab from "./components/ProfileTab";

const NOTIF_READ_KEY = "sg-dash-notif-read";
const NOTIF_WINDOW_MS = 14 * 86400000; // only surface content notifications from the last 14 days

function getReadKeys(): Set<string> {
  try {
    const raw = window.localStorage.getItem(NOTIF_READ_KEY);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function addReadKeys(keys: string[]) {
  try {
    const merged = new Set([...getReadKeys(), ...keys]);
    window.localStorage.setItem(NOTIF_READ_KEY, JSON.stringify([...merged]));
  } catch { /* ignore */ }
}

function buildNotifications({
  adminRows,
  trainings,
  lessons,
  habits,
  habitLogs,
}: {
  adminRows: { id: string; title: string; body: string | null; read: boolean; created_at: string }[];
  trainings: Training[];
  lessons: TrainingLesson[];
  habits: SpiritualHabit[];
  habitLogs: HabitLog[];
}): DashNotification[] {
  const readKeys = getReadKeys();
  const cutoff = Date.now() - NOTIF_WINDOW_MS;

  const admin: DashNotification[] = adminRows.map((r) => ({
    id: r.id,
    kind: "admin",
    title: r.title,
    body: r.body,
    created_at: r.created_at,
    read: r.read,
  }));

  const newTrainings: DashNotification[] = trainings
    .filter((tr) => new Date(tr.created_at).getTime() > cutoff)
    .map((tr) => ({
      id: `training:${tr.id}`,
      kind: "training",
      title: "", // translated when shown
      body: tr.title,
      created_at: tr.created_at,
      read: readKeys.has(`training:${tr.id}`),
    }));

  // `lessons` is already scoped to trainings the user is enrolled in (see load()).
  const newLessons: DashNotification[] = lessons
    .filter((l) => new Date(l.created_at).getTime() > cutoff)
    .map((l) => ({
      id: `lesson:${l.id}`,
      kind: "lesson",
      title: "", // translated when shown
      body: l.title,
      created_at: l.created_at,
      read: readKeys.has(`lesson:${l.id}`),
    }));

  const today = dayKey();
  const loggedToday = new Set(habitLogs.filter((l) => l.logged_date === today).map((l) => l.habit_id));
  const habitReminder: DashNotification[] =
    habits.length > 0 && habits.some((h) => !loggedToday.has(h.id))
      ? [{
          id: `habit:${today}`,
          kind: "habit",
          title: "", // translated when shown
          body: null,
          created_at: new Date().toISOString(),
          read: true, // a standing nudge, not counted toward the unread badge
        }]
      : [];

  return [...admin, ...newTrainings, ...newLessons, ...habitReminder].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

/** Closes a pop-up on outside click or Escape (returning focus to its button). */
function usePopover(open: boolean, setOpen: (v: boolean) => void) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);
  return { rootRef, buttonRef };
}

export default function DashboardPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { lang, toggleLang } = useLang();
  const t = translations[lang];
  const siteHref = localizedHref(lang, "/");
  // The dashboard follows the site-wide theme (Light / Dark / Auto).
  const { resolvedTheme, setTheme: setSiteTheme } = useTheme();
  const theme: "dark" | "light" = resolvedTheme === "light" ? "light" : "dark";
  const [user, setUser] = useState<SupabaseUser | null>(null);
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentWithProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrollingId, setEnrollingId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<DashTab>(() => {
    const tab = searchParams.get("tab") as DashTab;
    const valid: DashTab[] = ["overview", "my-trainings", "browse", "habits", "growth", "blogs", "profile"];
    return valid.includes(tab) ? tab : "overview";
  });
  const [search, setSearch] = useState("");
  const [profileName, setProfileName] = useState("");
  const [profileAvatarUrl, setProfileAvatarUrl] = useState<string | null>(null);
  const [habits, setHabits] = useState<SpiritualHabit[]>([]);
  const [habitLogs, setHabitLogs] = useState<HabitLog[]>([]);
  const [blogPosts, setBlogPosts] = useState<BlogPostSummary[]>([]);
  const [readPostIds, setReadPostIds] = useState<Set<string>>(new Set());
  const [notifications, setNotifications] = useState<DashNotification[]>([]);
  const [mentorMessages, setMentorMessages] = useState<MentorMessage[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);
  const [personalGoals, setPersonalGoals] = useState<PersonalGoal[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const notifPop = usePopover(notifOpen, setNotifOpen);
  const accountPop = usePopover(accountOpen, setAccountOpen);
  const [db] = useState(() => createClient());

  const load = useCallback(async () => {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return; // layout handles redirect
    setUser(session.user);

    // Everything here only needs session.user.id, so it all fires in one
    // round trip. Only `training_lessons` below needs a result from this batch.
    const [tRes, eRes, progressRes, profileData, habitsRes, logsRes, notifRes, blogReadsRes, blogPostsRes, journalRes, goalsRes] = await Promise.all([
      db.from("trainings").select("*").eq("published", true).order("sort_order", { ascending: true }),
      db.from("training_enrollments").select("training_id,enrolled_at").eq("user_id", session.user.id),
      db.from("lesson_progress").select("lesson_id").eq("user_id", session.user.id).eq("completed", true),
      db.from("profiles").select("full_name,avatar_url").eq("id", session.user.id).maybeSingle(),
      db.from("spiritual_habits").select("*").eq("user_id", session.user.id).order("created_at", { ascending: true }),
      db.from("habit_logs").select("id,habit_id,logged_date").eq("user_id", session.user.id)
        .gte("logged_date", daysAgoKey(120)),
      db.from("user_notifications").select("id,title,body,read,reply,replied_at,created_at").eq("user_id", session.user.id)
        .order("created_at", { ascending: false }).limit(50),
      db.from("blog_reads").select("blog_post_id").eq("user_id", session.user.id),
      db.from("blog_posts")
        .select("id,title,title_fr,slug,category,excerpt,excerpt_fr,read_time_minutes,featured_image_url,created_at")
        .eq("published", true).order("created_at", { ascending: false }),
      db.from("journal_entries").select("*").eq("user_id", session.user.id).order("created_at", { ascending: false }),
      db.from("personal_goals").select("*").eq("user_id", session.user.id).order("created_at", { ascending: false }),
    ]);

    const rawEnrollments = eRes.data ?? [];

    // Count lessons from training_lessons itself: the admin adds and removes lessons
    // there, and nothing keeps a stored total on the training in step with it.
    const trainingIds = (tRes.data ?? []).map((tr: Training) => tr.id);
    const allLessonsRes = trainingIds.length > 0
      ? await db.from("training_lessons").select("id,training_id,title,created_at").in("training_id", trainingIds)
      : { data: [] as TrainingLesson[] };
    const allLessons = (allLessonsRes.data ?? []) as TrainingLesson[];
    const lessonCount = new Map<string, number>();
    for (const l of allLessons) lessonCount.set(l.training_id, (lessonCount.get(l.training_id) ?? 0) + 1);
    const ts: Training[] = (tRes.data ?? []).map((tr: Training) => ({ ...tr, total_lessons: lessonCount.get(tr.id) ?? 0 }));
    const completedSet = new Set((progressRes.data ?? []).map((p: { lesson_id: string }) => p.lesson_id));

    const withProgress: EnrollmentWithProgress[] = rawEnrollments.map((e) => {
      const training = ts.find((tr) => tr.id === e.training_id);
      if (!training || !training.total_lessons) return { ...e, completedCount: 0 };
      const trainingLessonIds = allLessons.filter(l => l.training_id === e.training_id).map(l => l.id);
      return { ...e, completedCount: trainingLessonIds.filter(id => completedSet.has(id)).length };
    });

    setReadPostIds(new Set((blogReadsRes.data ?? []).map((r: { blog_post_id: string }) => r.blog_post_id)));
    setBlogPosts((blogPostsRes.data as BlogPostSummary[]) ?? []);
    setMentorMessages((notifRes.data as MentorMessage[]) ?? []);
    setJournalEntries((journalRes.data as JournalEntry[]) ?? []);
    setPersonalGoals((goalsRes.data as PersonalGoal[]) ?? []);
    if (profileData.data?.full_name) {
      setProfileName(profileData.data.full_name);
    } else {
      // First login after sign-up: profiles has no full_name yet, but the name
      // entered at sign-up lives in auth user_metadata. Save it once.
      const metaName = (session.user.user_metadata?.full_name as string | undefined)?.trim();
      if (metaName) {
        setProfileName(metaName);
        void db.from("profiles").upsert({ id: session.user.id, full_name: metaName });
      }
    }
    if (profileData.data?.avatar_url) setProfileAvatarUrl(profileData.data.avatar_url);
    const loadedHabits = (habitsRes.data as SpiritualHabit[]) ?? [];
    const loadedLogs = (logsRes.data as HabitLog[]) ?? [];
    setHabits(loadedHabits);
    setHabitLogs(loadedLogs);
    setNotifications(buildNotifications({
      adminRows: notifRes.data ?? [],
      trainings: ts,
      lessons: allLessons,
      habits: loadedHabits,
      habitLogs: loadedLogs,
    }));

    setTrainings(ts);
    setEnrollments(withProgress);
    setLoading(false);
  }, [db]);

  useEffect(() => { void load(); }, [load]);

  const toggleHabit = useHabitToggle({ userId: user?.id, habits, habitLogs, setHabitLogs, t });

  async function enroll(trainingId: string) {
    if (!user) return;
    setEnrollingId(trainingId);
    const { error } = await db.from("training_enrollments").insert({ user_id: user.id, training_id: trainingId });
    if (error) {
      toast.error(t.enrollFailed);
    } else {
      const tr = trainings.find((x) => x.id === trainingId);
      toast.success(t.enrolledIn(tr?.title ?? ""));
      // A new enrollment always starts at 0 lessons: no need to reload everything.
      setEnrollments((prev) => [...prev, { training_id: trainingId, enrolled_at: new Date().toISOString(), completedCount: 0 }]);
    }
    setEnrollingId(null);
  }

  async function handleLogout() {
    toast(t.signingOut);
    await db.auth.signOut();
    router.push(siteHref);
  }

  async function markAllNotificationsRead() {
    const unreadAdminIds = notifications.filter((n) => n.kind === "admin" && !n.read).map((n) => n.id);
    const unreadComputedKeys = notifications
      .filter((n) => n.kind !== "admin" && n.kind !== "habit" && !n.read)
      .map((n) => n.id);

    if (unreadComputedKeys.length > 0) addReadKeys(unreadComputedKeys);
    if (unreadAdminIds.length > 0) {
      await db.from("user_notifications").update({ read: true }).in("id", unreadAdminIds);
    }
    setNotifications((prev) => prev.map((n) => (n.kind === "habit" ? n : { ...n, read: true })));
  }

  const enrolledIds = new Set(enrollments.map((e) => e.training_id));
  const myTrainings = trainings.filter((tr) => enrolledIds.has(tr.id));
  const available = trainings.filter((tr) => !enrolledIds.has(tr.id));

  const totalLessons   = myTrainings.reduce((s, tr) => s + (tr.total_lessons ?? 0), 0);
  const totalCompleted = enrollments.reduce((s, e) => s + (e.completedCount ?? 0), 0);
  const overallPct     = totalLessons > 0 ? Math.round((totalCompleted / totalLessons) * 100) : 0;
  const finishedCount  = myTrainings.filter((tr) => {
    const enr = enrollments.find((e) => e.training_id === tr.id);
    return (tr.total_lessons ?? 0) > 0 &&
      Math.round(((enr?.completedCount ?? 0) / tr.total_lessons!) * 100) === 100;
  }).length;

  const searchLc    = search.toLowerCase();
  const matches     = (tr: Training) =>
    !search || tr.title.toLowerCase().includes(searchLc) || (tr.category ?? "").toLowerCase().includes(searchLc);
  const filteredMy    = myTrainings.filter(matches);
  const filteredAvail = available.filter(matches);

  const displayName = profileName.trim() || user?.email?.split("@")[0] || "";
  const initials    = (displayName.split(/\s+/).filter(Boolean).map((w) => w[0]).slice(0, 2).join("") || "?").toUpperCase();
  const unreadNotifCount = notifications.filter((n) => !n.read).length;
  const streak = bestCurrentStreak(habitLogs, habits.map((h) => h.id));
  const unreadMentorMessages = mentorMessages.filter((m) => !m.read);

  function handleTabChange(tab: DashTab) {
    setActiveTab(tab);
    setAccountOpen(false);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", tab);
    window.history.replaceState({}, "", url.toString());
    document.querySelector(".dash-content")?.scrollTo({ top: 0 });
  }

  // Notification text in the visitor's language; admin notes are shown as written.
  function notifText(n: DashNotification): { title: string; body: string | null } {
    if (n.kind === "training") return { title: t.notifNewTraining, body: n.body };
    if (n.kind === "lesson") return { title: t.notifNewLesson, body: n.body };
    if (n.kind === "habit") return { title: t.notifHabitTitle, body: t.notifHabitBody };
    return { title: n.title, body: n.body };
  }
  const relTime = new Intl.RelativeTimeFormat(lang === "fr" ? "fr" : "en", { numeric: "auto" });
  function when(iso: string) {
    const days = Math.round((new Date(iso).getTime() - Date.now()) / 86400000);
    if (Math.abs(days) < 1) {
      const hours = Math.round((new Date(iso).getTime() - Date.now()) / 3600000);
      return relTime.format(hours, "hour");
    }
    return relTime.format(days, "day");
  }

  const NAV_ITEMS: { id: DashTab; label: string; short: string; Icon: React.ComponentType<{ size?: number }>; count?: number }[] = [
    { id: "overview",     label: t.overview,    short: t.navHome,     Icon: LayoutDashboard },
    { id: "my-trainings", label: t.myTrainings, short: t.navLearning, Icon: GraduationCap, count: myTrainings.length },
    { id: "browse",       label: t.browse,      short: t.browse,      Icon: BookOpen,      count: available.length },
    { id: "habits",       label: t.habits,      short: t.habits,      Icon: Flame },
    { id: "growth",       label: t.growth,      short: t.growth,      Icon: Sparkles,      count: unreadMentorMessages.length },
    { id: "blogs",        label: t.blogs,       short: t.navRead,     Icon: Newspaper },
  ];

  const avatar = (size: number) =>
    profileAvatarUrl
      // eslint-disable-next-line @next/next/no-img-element -- user-uploaded photo
      ? <img src={profileAvatarUrl} alt="" className="dash-avatar" style={{ width: size, height: size }} />
      : <span className="dash-avatar" style={{ width: size, height: size }} aria-hidden>{initials}</span>;

  return (
    <div className={`dash-root h-screen overflow-hidden flex${theme === "dark" ? " dash-dark" : " dash-light"}`}>
      <style>{layoutStyles}{tabStyles}</style>

      <DashSidebar
        activeTab={activeTab}
        t={t}
        siteHref={siteHref}
        navItems={NAV_ITEMS}
        onTabChange={handleTabChange}
      />

      {/* Bottom navigation (phones) */}
      <nav className="dash-bottom-nav" aria-label={t.brand}>
        {NAV_ITEMS.map(({ id, label, short, Icon, count }) => (
          <button
            key={id}
            type="button"
            className={`dash-bottom-nav-item${activeTab === id ? " active" : ""}`}
            aria-current={activeTab === id ? "page" : undefined}
            aria-label={label}
            onClick={() => handleTabChange(id)}
          >
            {count !== undefined && count > 0 && id !== "browse" && (
              <span className="dash-bottom-nav-badge">{count}</span>
            )}
            <span className="bn-icon-wrap"><Icon size={21} /></span>
            <span>{short}</span>
          </button>
        ))}
      </nav>

      <div className="dash-main-area">
        {/* Top bar: one bar for every screen size */}
        <header className="dash-topbar">
          <div className="dash-topbar-left">
            <Link href={siteHref} className="dash-topbar-brand" aria-label={t.backToSite}>
              <Image src="/logo-mark.svg" alt="" width={28} height={26} unoptimized />
              <span>{t.brand}</span>
            </Link>
          </div>

          <div className="dash-topbar-right">
            <div className="dash-notif-wrap" ref={notifPop.rootRef}>
              <button
                ref={notifPop.buttonRef}
                type="button"
                className="dash-icon-btn"
                onClick={() => { setNotifOpen(!notifOpen); setAccountOpen(false); }}
                aria-label={unreadNotifCount > 0 ? `${t.notifications} (${unreadNotifCount})` : t.notifications}
                aria-expanded={notifOpen}
                aria-haspopup="dialog"
              >
                <Bell size={15} />
                {unreadNotifCount > 0 && (
                  <span className="dash-notif-badge" aria-hidden>{unreadNotifCount > 9 ? "9+" : unreadNotifCount}</span>
                )}
              </button>
              {notifOpen && (
                <div className="dash-notif-panel" role="dialog" aria-label={t.notifications}>
                  <div className="dash-notif-panel-head">
                    <span className="dash-notif-panel-title">{t.notifications}</span>
                    <button
                      type="button"
                      className="dash-notif-mark-read"
                      onClick={markAllNotificationsRead}
                      disabled={unreadNotifCount === 0}
                    >
                      {t.markAllRead}
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="dash-notif-empty">{t.noNotifications}</p>
                  ) : notifications.map((n) => {
                    const { title, body } = notifText(n);
                    return (
                      <div key={n.id} className={`dash-notif-item${n.read ? "" : " unread"}`}>
                        <p className="dash-notif-title-row">{title}</p>
                        {body && <p className="dash-notif-body">{body}</p>}
                        <p className="dash-notif-time">{when(n.created_at)}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <ThemeMenu />

            <div className="dash-profile-wrap" ref={accountPop.rootRef}>
              <button
                ref={accountPop.buttonRef}
                type="button"
                className="dash-profile"
                onClick={() => { setAccountOpen(!accountOpen); setNotifOpen(false); }}
                aria-label={`${t.accountMenu}: ${displayName}`}
                aria-expanded={accountOpen}
                aria-haspopup="menu"
              >
                {avatar(30)}
                <span className="dash-profile-text">
                  <span className="dash-pname">{displayName}</span>
                  <span className="dash-pmail">{user?.email ?? ""}</span>
                </span>
              </button>
              {accountOpen && (
                <div className="dash-profile-menu" role="menu" aria-label={t.accountMenu}>
                  <div className="dash-profile-menu-head">
                    {avatar(36)}
                    <div className="dash-profile-menu-id">
                      <div className="dash-pname">{displayName}</div>
                      <div className="dash-pmail">{user?.email ?? ""}</div>
                    </div>
                  </div>
                  <button type="button" role="menuitem" className="dash-profile-menu-item" onClick={() => handleTabChange("profile")}>
                    <User size={14} aria-hidden /> {t.profile}
                  </button>
                  <div className="dash-profile-menu-lang">
                    <span>{t.language}</span>
                    <LanguageSwitcher />
                  </div>
                  <Link href={siteHref} role="menuitem" className="dash-profile-menu-item">
                    <ArrowLeft size={14} aria-hidden /> {t.backToSite}
                  </Link>
                  <div className="dash-profile-menu-sep" role="separator" />
                  <button type="button" role="menuitem" className="dash-profile-menu-item" onClick={() => { setAccountOpen(false); void handleLogout(); }}>
                    <LogOut size={14} aria-hidden /> {t.signOut}
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="dash-content">
          <div className="dash-content-inner">
          {loading ? (
            <div aria-busy="true">
              <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 32 }}>
                <div className="sk-block" style={{ width: 56, height: 56, borderRadius: "50%", flexShrink: 0 }} />
                <div style={{ flex: 1 }}>
                  <div className="sk-block sk-sub" style={{ marginBottom: 8 }} />
                  <div className="sk-block sk-title" />
                </div>
              </div>
              <div className="dash-grid">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="sk-card">
                    <div className="sk-block sk-thumb" />
                    <div className="sk-body">
                      <div className="sk-block sk-sub" />
                      <div className="sk-block sk-title" />
                      <div className="sk-block sk-bar" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {activeTab === "overview" && (
                <OverviewTab
                  lang={lang}
                  t={t}
                  displayName={displayName}
                  initials={initials}
                  avatarUrl={profileAvatarUrl}
                  myTrainings={myTrainings}
                  enrollments={enrollments}
                  available={available}
                  totalCompleted={totalCompleted}
                  overallPct={overallPct}
                  habits={habits}
                  habitLogs={habitLogs}
                  streak={streak}
                  blogsReadCount={readPostIds.size}
                  journalCount={journalEntries.length}
                  unreadMessage={unreadMentorMessages[0] ?? null}
                  enrollingId={enrollingId}
                  onToggleHabit={(id) => void toggleHabit(id)}
                  onEnroll={(id) => void enroll(id)}
                  onTabChange={handleTabChange}
                />
              )}
              {activeTab === "my-trainings" && (
                <MyTrainingsTab
                  myTrainings={myTrainings}
                  enrollments={enrollments}
                  enrollingId={enrollingId}
                  totalCompleted={totalCompleted}
                  overallPct={overallPct}
                  finishedCount={finishedCount}
                  search={search}
                  onSearch={setSearch}
                  t={t}
                  filteredMy={filteredMy}
                />
              )}
              {activeTab === "browse" && (
                <BrowseTab
                  filteredAvail={filteredAvail}
                  enrollingId={enrollingId}
                  search={search}
                  onSearch={setSearch}
                  t={t}
                  onEnroll={enroll}
                />
              )}
              {activeTab === "habits" && user && (
                <HabitsTab
                  user={user}
                  t={t}
                  habits={habits}
                  habitLogs={habitLogs}
                  setHabits={setHabits}
                  setHabitLogs={setHabitLogs}
                />
              )}
              {activeTab === "growth" && user && (
                <GrowthTab
                  user={user}
                  t={t}
                  messages={mentorMessages}
                  onReplySent={(id, reply) => setMentorMessages((prev) =>
                    prev.map((m) => m.id === id ? { ...m, reply, replied_at: new Date().toISOString(), read: true } : m)
                  )}
                  journalEntries={journalEntries}
                  setJournalEntries={setJournalEntries}
                  goals={personalGoals}
                  setGoals={setPersonalGoals}
                />
              )}
              {activeTab === "blogs" && (
                <BlogsTab
                  posts={blogPosts}
                  readPostIds={readPostIds}
                  userId={user?.id ?? null}
                  t={t}
                  onMarkRead={(postId) => setReadPostIds((prev) => new Set(prev).add(postId))}
                />
              )}
              {activeTab === "profile" && user && (
                <ProfileTab
                  user={user}
                  t={t}
                  lang={lang}
                  toggleLang={toggleLang}
                  theme={theme}
                  setTheme={(v) => setSiteTheme(v)}
                  myTrainingsCount={myTrainings.length}
                  finishedCount={finishedCount}
                  handleLogout={handleLogout}
                  onNameChange={setProfileName}
                  initials={initials}
                  initialName={profileName}
                  initialAvatarUrl={profileAvatarUrl}
                />
              )}
            </>
          )}
          </div>
        </main>
      </div>
    </div>
  );
}
