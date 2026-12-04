"use client";
// A training's lesson player: the current lesson on the left (video, notes,
// mark complete), the course progress and lesson list on the right.

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import {
  ArrowLeft, BookOpen, Check, ChevronDown, ChevronLeft, ChevronRight, ExternalLink, FileText, Headphones, PartyPopper,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import { ThemeMenu } from "@/components/theme-switcher";
import { translations } from "../../translations";
import { lessonStyles } from "./styles";

interface Training {
  id: string;
  title: string;
  description: string | null;
  category: string | null;
}

interface Lesson {
  id: string;
  title: string;
  description: string | null;
  video_url: string | null;
  duration: string | null;
  sort_order: number;
}

type Media =
  | { kind: "embed"; src: string }
  | { kind: "video"; src: string }
  | { kind: "audio"; src: string }
  | { kind: "link"; href: string }
  | { kind: "none" };

/** Works out how to play a lesson's media link. */
function lessonMedia(url: string | null): Media {
  if (!url) return { kind: "none" };
  const yt = url.match(/^.*(?:youtu\.be\/|v\/|embed\/|shorts\/|watch\?v=|&v=)([^#&?]{11})/);
  if (yt) return { kind: "embed", src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1` };
  const vimeo = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeo) return { kind: "embed", src: `https://player.vimeo.com/video/${vimeo[1]}` };
  const path = url.split(/[?#]/)[0].toLowerCase();
  if (/\.(mp4|webm|mov|m4v)$/.test(path)) return { kind: "video", src: url };
  if (/\.(mp3|m4a|wav|ogg|aac)$/.test(path)) return { kind: "audio", src: url };
  return { kind: "link", href: url };
}

const BACK_HREF = "/dashboard?tab=my-trainings";

export default function TrainingPage() {
  const { id } = useParams<{ id: string }>();
  const { lang } = useLang();
  const t = translations[lang];
  const { resolvedTheme } = useTheme();
  const theme = resolvedTheme === "light" ? "light" : "dark";
  const [db] = useState(() => createClient());

  const [userId, setUserId] = useState<string | null>(null);
  const [training, setTraining] = useState<Training | null>(null);
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const playerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  const load = useCallback(async () => {
    const { data: { session } } = await db.auth.getSession();
    if (!session) return; // the dashboard layout sends visitors to the login page
    setUserId(session.user.id);

    const [tRes, lRes, pRes] = await Promise.all([
      db.from("trainings").select("id,title,description,category").eq("id", id).maybeSingle(),
      db.from("training_lessons").select("id,title,description,video_url,duration,sort_order")
        .eq("training_id", id).order("sort_order", { ascending: true }),
      db.from("lesson_progress").select("lesson_id").eq("user_id", session.user.id).eq("completed", true),
    ]);

    const list = (lRes.data as Lesson[]) ?? [];
    // lesson_progress covers every training: keep only this one's lessons.
    const ids = new Set(list.map((l) => l.id));
    const done = new Set(((pRes.data ?? []) as { lesson_id: string }[]).map((p) => p.lesson_id).filter((x) => ids.has(x)));

    setTraining((tRes.data as Training) ?? null);
    setLessons(list);
    setCompletedIds(done);
    // Open the lesson from the link, else the first one not done yet.
    const wanted = new URLSearchParams(window.location.search).get("lesson");
    const start = list.find((l) => l.id === wanted) ?? list.find((l) => !done.has(l.id)) ?? list[0];
    setCurrentId(start?.id ?? null);
    setLoading(false);
  }, [db, id]);

  useEffect(() => { void load(); }, [load]);

  const index = lessons.findIndex((l) => l.id === currentId);
  const lesson = index >= 0 ? lessons[index] : null;
  const doneCount = completedIds.size;
  const total = lessons.length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  const allDone = total > 0 && doneCount === total;

  function openLesson(lessonId: string) {
    setCurrentId(lessonId);
    const url = new URL(window.location.href);
    url.searchParams.set("lesson", lessonId);
    window.history.replaceState({}, "", url.toString());
    // Bring the player into view (on phones the list sits below it) and move
    // keyboard and screen-reader focus to the new lesson's title.
    requestAnimationFrame(() => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const top = playerRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0 || top > window.innerHeight * 0.5) {
        window.scrollTo({ top: Math.max(0, window.scrollY + top - 76), behavior: reduce ? "auto" : "smooth" });
      }
      titleRef.current?.focus({ preventScroll: true });
    });
  }

  async function setDone(lessonId: string, done: boolean, advance: boolean) {
    if (!userId) return;
    const before = completedIds;
    const after = new Set(before);
    if (done) after.add(lessonId); else after.delete(lessonId);
    setCompletedIds(after);

    if (done && advance) {
      // Move on to the next lesson that isn't done yet, after this one.
      const i = lessons.findIndex((l) => l.id === lessonId);
      const next = lessons.slice(i + 1).find((l) => !after.has(l.id));
      if (next) openLesson(next.id);
    }

    const { error } = done
      ? await db.from("lesson_progress").upsert(
          { user_id: userId, lesson_id: lessonId, completed: true, completed_at: new Date().toISOString() },
          { onConflict: "user_id,lesson_id" },
        )
      : await db.from("lesson_progress")
          .update({ completed: false, completed_at: null })
          .eq("user_id", userId).eq("lesson_id", lessonId);
    if (error) {
      setCompletedIds(before);
      toast.error(t.trSaveFailed);
    }
  }

  const topBar = (
    <header className="ls-top">
      <Link href={BACK_HREF} className="ls-back">
        <ArrowLeft size={16} aria-hidden /> {t.trBack}
      </Link>
      <div className="ls-top-title">{training?.title ?? ""}</div>
      <ThemeMenu />
    </header>
  );

  if (loading) {
    return (
      <div className={`ls-root ls-${theme}`} aria-busy="true">
        <style>{lessonStyles}</style>
        {topBar}
        <div className="ls-wrap">
          <div className="ls-main">
            <div className="ls-sk" style={{ aspectRatio: "16 / 9" }} />
            <div className="ls-sk" style={{ height: 28, width: "55%", marginTop: 24 }} />
          </div>
          <div className="ls-side">
            <div className="ls-sk" style={{ height: 130 }} />
            <div className="ls-sk" style={{ height: 300 }} />
          </div>
        </div>
      </div>
    );
  }

  if (!training) {
    return (
      <div className={`ls-root ls-${theme}`}>
        <style>{lessonStyles}</style>
        {topBar}
        <div className="ls-state">
          <BookOpen size={36} aria-hidden />
          <p className="ls-state-title">{t.trNotFound}</p>
          <p className="ls-state-hint">{t.trNotFoundHint}</p>
          <Link href={BACK_HREF} className="ls-btn ls-btn-primary">
            <ArrowLeft size={15} aria-hidden /> {t.trBack}
          </Link>
        </div>
      </div>
    );
  }

  const media = lessonMedia(lesson?.video_url ?? null);
  const isDone = lesson ? completedIds.has(lesson.id) : false;
  const hasLaterUndone = lesson ? lessons.slice(index + 1).some((l) => !completedIds.has(l.id)) : false;

  return (
    <div className={`ls-root ls-${theme}`}>
      <style>{lessonStyles}</style>
      {topBar}

      <div className="ls-wrap">
        <main className="ls-main">
          {allDone && (
            <div className="ls-finished" role="status">
              <PartyPopper size={24} aria-hidden />
              <div className="ls-finished-text">
                <p className="ls-finished-title">{t.trAllDoneTitle}</p>
                <p className="ls-finished-body">{t.trAllDoneBody}</p>
              </div>
              <Link href="/dashboard?tab=browse" className="ls-btn">
                {t.trFindNext} <ChevronRight size={15} aria-hidden />
              </Link>
            </div>
          )}

          {!lesson ? (
            <p className="ls-empty">{t.trNoLessons}</p>
          ) : (
            <>
              <div ref={playerRef}>
                {media.kind === "embed" && (
                  <div className="ls-player">
                    <iframe
                      key={lesson.id}
                      src={media.src}
                      title={lesson.title}
                      loading="lazy"
                      allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                    />
                  </div>
                )}
                {media.kind === "video" && (
                  <div className="ls-player">
                    <video key={lesson.id} src={media.src} controls preload="metadata" />
                  </div>
                )}
                {media.kind === "audio" && (
                  <div className="ls-audio">
                    <Headphones size={26} aria-hidden />
                    <audio key={lesson.id} src={media.src} controls preload="metadata" aria-label={lesson.title} />
                  </div>
                )}
                {media.kind === "link" && (
                  <div className="ls-player">
                    <div className="ls-player-empty">
                      <ExternalLink size={28} aria-hidden />
                      <p>{t.trOpenMediaHint}</p>
                      <a href={media.href} target="_blank" rel="noopener noreferrer" className="ls-media-link">
                        {t.trOpenMedia} <ExternalLink size={14} aria-hidden />
                      </a>
                    </div>
                  </div>
                )}
                {media.kind === "none" && (
                  <div className="ls-player">
                    <div className="ls-player-empty">
                      <FileText size={28} aria-hidden />
                      <p>{t.trNoMedia}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="ls-lesson-head">
                <p className="ls-kicker">
                  {t.trLessonOf(index + 1, total)}
                  {lesson.duration ? ` · ${lesson.duration}` : ""}
                </p>
                <h1 className="ls-lesson-title" ref={titleRef} tabIndex={-1}>{lesson.title}</h1>
              </div>

              <div className="ls-actions">
                <div className="ls-actions-main">
                  {isDone ? (
                    <button
                      type="button"
                      className="ls-btn ls-btn-done"
                      aria-pressed="true"
                      title={t.trUndo}
                      onClick={() => void setDone(lesson.id, false, false)}
                    >
                      <Check size={16} strokeWidth={3} aria-hidden /> {t.trCompleted}
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="ls-btn ls-btn-primary"
                      onClick={() => void setDone(lesson.id, true, true)}
                    >
                      <Check size={16} strokeWidth={3} aria-hidden /> {hasLaterUndone ? t.trCompleteNext : t.trMarkComplete}
                    </button>
                  )}
                </div>
                <button
                  type="button"
                  className="ls-btn"
                  disabled={index <= 0}
                  onClick={() => openLesson(lessons[index - 1].id)}
                >
                  <ChevronLeft size={16} aria-hidden /> {t.trPrev}
                </button>
                <button
                  type="button"
                  className="ls-btn"
                  disabled={index >= total - 1}
                  onClick={() => openLesson(lessons[index + 1].id)}
                >
                  {t.trNext} <ChevronRight size={16} aria-hidden />
                </button>
              </div>

              {lesson.description && (
                <section className="ls-notes" aria-labelledby="ls-notes-h">
                  <h2 id="ls-notes-h">{t.trNotes}</h2>
                  <p>{lesson.description}</p>
                </section>
              )}
            </>
          )}
        </main>

        <aside className="ls-side">
          <div className="ls-course">
            {training.category && <p className="ls-cat">{training.category}</p>}
            <h2 className="ls-course-title">{training.title}</h2>
            <div
              className="ls-meter"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label={t.trProgress(doneCount, total)}
            >
              <span style={{ width: `${pct}%` }} />
            </div>
            <p className="ls-progress-label">
              <span>{t.trProgress(doneCount, total)}</span>
              <span>{pct}%</span>
            </p>
            {training.description && (
              <details className="ls-about">
                <summary>{t.trAbout} <ChevronDown size={15} aria-hidden /></summary>
                <p>{training.description}</p>
              </details>
            )}
          </div>

          {total > 0 && (
            <nav className="ls-list-card" aria-labelledby="ls-list-h">
              <h2 id="ls-list-h" className="ls-list-title">{t.trContents}</h2>
              <ol className="ls-list">
                {lessons.map((l, i) => {
                  const done = completedIds.has(l.id);
                  const current = l.id === currentId;
                  return (
                    <li key={l.id}>
                      <button
                        type="button"
                        className={`ls-item${current ? " is-current" : ""}${done ? " is-done" : ""}`}
                        aria-current={current ? "step" : undefined}
                        onClick={() => openLesson(l.id)}
                      >
                        <span className="ls-item-mark" aria-hidden>
                          {done ? <Check size={13} strokeWidth={3} /> : i + 1}
                        </span>
                        <span className="ls-item-text">
                          <span className="ls-item-title">{l.title}</span>
                          {(l.duration || done) && (
                            <span className="ls-item-dur">
                              {[l.duration, done ? t.trDoneLabel : null].filter(Boolean).join(" · ")}
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          )}
        </aside>
      </div>
    </div>
  );
}
