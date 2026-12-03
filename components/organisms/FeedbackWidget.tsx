"use client";

// Floating "suggestion box": a small button in the corner that opens a short
// form for reporting a problem or suggesting an idea. Follows the site theme.
import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { Bug, Check, Lightbulb, Loader2, MessageSquarePlus, Send, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { feedbackTranslations as t } from "@/lib/i18n/feedback";
import { HoneypotField } from "@/components/HoneypotField";
import { useHoneypot } from "@/lib/useHoneypot";

type FeedbackType = "bug" | "idea";
type Stage = "closed" | "form" | "done";

const MAX_LENGTH = 1000;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const fieldClass = cn(
  "w-full rounded-lg border px-3.5 py-2.5 text-sm outline-none transition-[border-color,box-shadow]",
  "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400",
  "dark:border-white/10 dark:bg-white/[.04] dark:text-[#eef0f5] dark:placeholder:text-white/30",
  "focus:border-[#546cfa] focus:ring-[3px] focus:ring-[#546cfa]/20 dark:focus:border-[#7c8fff]",
  "aria-[invalid=true]:border-red-500 dark:aria-[invalid=true]:border-red-400"
);
const labelClass = cn("mb-1.5 block text-[13px] font-medium text-slate-700 dark:text-white/80");

export function FeedbackWidget() {
  const pathname = usePathname();
  const { lang } = useLang();
  const [stage, setStage] = useState<Stage>("closed");
  const [type, setType] = useState<FeedbackType>("idea");
  const [msg, setMsg] = useState("");
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [busy, setBusy] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const honeypot = useHoneypot();
  const uid = useId();
  const ids = {
    title: `${uid}-title`,
    msg: `${uid}-msg`,
    count: `${uid}-count`,
    email: `${uid}-email`,
    emailError: `${uid}-email-error`,
  };

  const open = stage !== "closed";

  /** Closes the card. Focus goes back to the button only if it was inside the card. */
  function close() {
    const hadFocus = cardRef.current?.contains(document.activeElement);
    setStage("closed");
    if (stage === "done") {
      setMsg("");
      setEmail("");
      setType("idea");
    }
    if (hadFocus) fabRef.current?.focus();
  }

  // Move focus into the card when it opens or switches to the thank-you view.
  useEffect(() => {
    if (stage === "form") textareaRef.current?.focus();
    if (stage === "done") doneRef.current?.focus();
  }, [stage]);

  // Close on outside click or Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (cardRef.current?.contains(target) || fabRef.current?.contains(target)) return;
      close();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  });

  // The thank-you view closes itself after a few seconds.
  useEffect(() => {
    if (stage !== "done") return;
    const timer = setTimeout(close, 4000);
    return () => clearTimeout(timer);
  });

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    if (!msg.trim() || busy) return;
    const trimmedEmail = email.trim();
    if (trimmedEmail && !EMAIL_RE.test(trimmedEmail)) {
      setEmailError(true);
      document.getElementById(ids.email)?.focus();
      return;
    }
    if (honeypot.isBot()) {
      // Pretend success so the bot doesn't learn it was caught.
      setStage("done");
      return;
    }
    setBusy(true);
    const db = createClient();
    const { error } = await db.from("feedback").insert({
      type,
      message: msg.trim(),
      email: trimmedEmail || null,
      page_url: window.location.pathname,
    });
    setBusy(false);
    if (error) {
      console.error("Feedback error:", error.message);
      toast.error(t.toasts.error[lang]);
      return;
    }
    setStage("done");
  }

  // Hidden inside the admin control panel: this is a public-site affordance only.
  if (pathname?.startsWith("/admin")) return null;

  const canSend = msg.trim().length > 0 && !busy;
  const nearLimit = msg.length >= MAX_LENGTH * 0.9;

  return (
    <div className="fixed bottom-20 right-4 z-[8000] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div
          ref={cardRef}
          role="dialog"
          aria-labelledby={ids.title}
          className={cn(
            "w-[calc(100vw-32px)] max-w-[360px] origin-bottom-right overflow-hidden rounded-2xl border",
            "max-h-[calc(100dvh-170px)] overflow-y-auto sm:max-h-[calc(100dvh-110px)]",
            "border-slate-200 bg-white shadow-[0_20px_50px_rgba(15,23,42,.18)]",
            "dark:border-white/10 dark:bg-[#0d0e15] dark:shadow-[0_24px_64px_rgba(0,0,0,.7)]",
            "motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-3 motion-safe:zoom-in-95 motion-safe:duration-200"
          )}
        >
          {stage === "done" ? (
            <div
              ref={doneRef}
              tabIndex={-1}
              role="status"
              className="flex flex-col items-center gap-3 px-7 py-10 text-center outline-none"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#546cfa]/10 text-[#546cfa] ring-1 ring-[#546cfa]/30 dark:text-[#8b9bff] motion-safe:animate-in motion-safe:zoom-in-50 motion-safe:duration-500">
                <Check size={24} strokeWidth={2.5} />
              </span>
              <p id={ids.title} className="font-[family-name:'Playfair_Display',serif] text-xl text-slate-900 dark:text-[#eef0f5]">
                {t.success.title[lang]}
              </p>
              <p className={cn("max-w-[240px] text-sm leading-relaxed text-slate-500 dark:text-white/60")}>
                {t.success.message[lang]}
              </p>
              <button
                type="button"
                onClick={close}
                className={cn(
                  "mt-2 rounded-lg px-4 py-2 text-[13px] font-medium transition-colors",
                  "text-slate-600 hover:bg-slate-100 dark:text-white/70 dark:hover:bg-white/[.06]"
                )}
              >
                {t.a11y.close[lang]}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              {/* Header */}
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 pb-4 pt-5 dark:border-white/[.06]">
                <div>
                  <h2 id={ids.title} className="font-[family-name:'Playfair_Display',serif] text-lg leading-tight text-slate-900 dark:text-[#eef0f5]">
                    {t.title[lang]}
                  </h2>
                  <p className={cn("mt-1 text-[13px] leading-snug text-slate-500 dark:text-white/55")}>
                    {t.subtitle[lang]}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={close}
                  aria-label={t.a11y.close[lang]}
                  className="-mr-1.5 -mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-white/40 dark:hover:bg-white/[.06] dark:hover:text-white/80"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Body */}
              <div className="flex flex-col gap-4 p-5">
                <HoneypotField inputRef={honeypot.inputRef} />

                {/* Type */}
                <div
                  role="radiogroup"
                  aria-label={t.a11y.type[lang]}
                  className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-white/[.05]"
                >
                  {([
                    { id: "idea" as const, Icon: Lightbulb, label: t.types.idea[lang] },
                    { id: "bug" as const, Icon: Bug, label: t.types.bug[lang] },
                  ]).map(({ id, Icon, label }) => {
                    const selected = type === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setType(id)}
                        onKeyDown={(e) => {
                          if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
                            e.preventDefault();
                            const next = id === "idea" ? "bug" : "idea";
                            setType(next);
                            (e.currentTarget.parentElement?.querySelector(`[data-type="${next}"]`) as HTMLElement | null)?.focus();
                          }
                        }}
                        tabIndex={selected ? 0 : -1}
                        data-type={id}
                        className={cn(
                          "flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-[13px] font-medium transition-all",
                          selected
                            ? "bg-white text-[#3d54e0] shadow-sm dark:bg-[#546cfa]/20 dark:text-[#a5b1ff]"
                            : "text-slate-500 hover:text-slate-800 dark:text-white/50 dark:hover:text-white/80"
                        )}
                      >
                        <Icon size={14} />
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Message */}
                <div>
                  <label htmlFor={ids.msg} className={labelClass}>
                    {type === "bug" ? t.labels.bugDescription[lang] : t.labels.ideaDescription[lang]}
                  </label>
                  <textarea
                    ref={textareaRef}
                    id={ids.msg}
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                        e.preventDefault();
                        submit();
                      }
                    }}
                    placeholder={type === "bug" ? t.placeholders.bugMessage[lang] : t.placeholders.ideaMessage[lang]}
                    rows={4}
                    maxLength={MAX_LENGTH}
                    required
                    aria-describedby={ids.count}
                    aria-keyshortcuts="Control+Enter Meta+Enter"
                    className={cn(fieldClass, "min-h-[104px] resize-y leading-relaxed")}
                  />
                  <div className={cn("mt-1.5 flex items-center justify-between gap-3 text-xs text-slate-400 dark:text-white/40")}>
                    <span>{t.hints.page[lang]}</span>
                    <span
                      id={ids.count}
                      className={cn("shrink-0 tabular-nums", nearLimit && "text-amber-600 dark:text-amber-400")}
                    >
                      {msg.length}/{MAX_LENGTH}
                    </span>
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label htmlFor={ids.email} className={labelClass}>
                    {t.labels.email[lang]}{" "}
                    <span className="font-normal text-slate-400 dark:text-white/40">({t.labels.optional[lang]})</span>
                  </label>
                  <input
                    id={ids.email}
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(false);
                    }}
                    placeholder={t.placeholders.email[lang]}
                    aria-invalid={emailError || undefined}
                    aria-describedby={emailError ? ids.emailError : undefined}
                    className={fieldClass}
                  />
                  {emailError && (
                    <p id={ids.emailError} className={cn("mt-1.5 text-xs text-red-600 dark:text-red-400")}>
                      {t.errors.email[lang]}
                    </p>
                  )}
                </div>

                {/* Submit */}
                <div className="flex flex-col gap-2">
                  <button
                    type="submit"
                    disabled={!canSend}
                    className={cn(
                      "inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-all",
                      "bg-[#546cfa] text-white shadow-[0_2px_14px_rgba(84,108,250,.3)] hover:bg-[#3d54e0]",
                      "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#546cfa]/40",
                      "disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none",
                      "dark:disabled:bg-white/[.06] dark:disabled:text-white/30"
                    )}
                  >
                    {busy ? <Loader2 size={15} className="animate-spin" /> : <Send size={14} />}
                    {busy ? t.buttons.sending[lang] : t.buttons.send[lang]}
                  </button>
                  <p className={cn("text-center text-xs leading-relaxed text-slate-400 dark:text-white/40")}>
                    {t.trust[lang]}
                  </p>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Toggle button */}
      <button
        ref={fabRef}
        type="button"
        onClick={() => (open ? close() : setStage("form"))}
        aria-label={open ? t.a11y.close[lang] : t.a11y.open[lang]}
        aria-expanded={open}
        aria-haspopup="dialog"
        className={cn(
          "group relative flex h-12 w-12 items-center justify-center rounded-full transition-all duration-200",
          "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[#546cfa]/45 focus-visible:ring-offset-2",
          "focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#09090d]",
          open
            ? "bg-white text-slate-600 shadow-[0_4px_16px_rgba(15,23,42,.15)] ring-1 ring-slate-200 hover:text-slate-900 dark:bg-[#1a1c26] dark:text-white/70 dark:ring-white/10 dark:hover:text-white"
            : "bg-[#546cfa] text-white shadow-[0_6px_20px_rgba(84,108,250,.4)] hover:bg-[#3d54e0] motion-safe:hover:scale-105"
        )}
      >
        {open ? <X size={18} /> : <MessageSquarePlus size={20} />}
        {!open && (
          <span
            aria-hidden
            className={cn(
              "pointer-events-none absolute right-full mr-3 hidden items-center whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium sm:flex",
              "border-slate-200 bg-white text-slate-700 shadow-sm dark:border-white/10 dark:bg-[#0d0e15] dark:text-white/80",
              "translate-x-1 opacity-0 transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100",
              "group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
            )}
          >
            {t.fab[lang]}
          </span>
        )}
      </button>
    </div>
  );
}
