"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Gift, Sparkles, CalendarDays, Wallet, ArrowLeft, Check, UserRound } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import { GiftShell, formatExchangeDate } from "./GiftShell";

type Current = {
  event_id: string;
  title: string;
  budget: string | null;
  exchange_date: string | null;
  names: string[];
};

type Step = "loading" | "none" | "name" | "boxes" | "opening" | "revealed" | "error";

const MAX_BOXES = 24;
const OPEN_MS = 1400;

const normalize = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/\s+/g, " ")
    .trim();

// "Frère Samuel" -> "samuel", so leaders can type just their first name.
const TITLES = /^(frere|soeur|pasteur|pasteure|pastor|brother|sister|fr\.?|sr\.?|pst\.?)\s+/;
const firstName = (s: string) => normalize(s).replace(TITLES, "");

export default function DrawClient() {
  const { lang } = useLang();
  const t = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const db = useMemo(() => createClient(), []);

  const [step, setStep] = useState<Step>("loading");
  const [current, setCurrent] = useState<Current | null>(null);
  const [query, setQuery] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [me, setMe] = useState("");
  const [boxes, setBoxes] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [recipient, setRecipient] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await db.rpc("leaders_gift_current");
    if (error) return setStep("error");
    if (!data) return setStep("none");
    setCurrent(data as Current);
    setStep("name");
  }, [db]);

  useEffect(() => {
    load();
  }, [load]);

  const suggestions = useMemo(() => {
    if (!current) return [];
    const q = normalize(query);
    if (!q) return [];
    const fq = firstName(q);
    return current.names.filter((n) => firstName(n).startsWith(fq) || normalize(n).includes(q)).slice(0, 8);
  }, [current, query]);

  const chooseName = async (name: string) => {
    if (!current || busy) return;
    setBusy(true);
    setMessage(null);
    const { data, error } = await db.rpc("leaders_gift_check", { p_event_id: current.event_id, p_name: name });
    setBusy(false);
    if (error) return setMessage(t("Something went wrong. Please try again.", "Une erreur s'est produite. Veuillez réessayer."));

    const res = data as { status: string; name?: string; boxes?: number };
    if (res.status === "not_found") {
      return setMessage(t("This name isn't on the list. Pick your name from the suggestions.", "Ce nom n'est pas sur la liste. Choisissez votre nom parmi les suggestions."));
    }
    if (res.status === "already_drawn") {
      return setMessage(t("This name has already drawn. If that wasn't you, tell the organizer.", "Ce nom a déjà tiré. Si ce n'était pas vous, prévenez l'organisateur."));
    }
    if (res.status === "too_few") {
      return setMessage(t("The draw hasn't opened yet — the organizer is still adding names.", "Le tirage n'est pas encore ouvert — l'organisateur ajoute encore des noms."));
    }
    if (!res.boxes) {
      return setMessage(t("There are no names left to draw. Please tell the organizer.", "Il n'y a plus de noms à tirer. Veuillez prévenir l'organisateur."));
    }
    setMe(res.name ?? name);
    setBoxes(Math.min(res.boxes, MAX_BOXES));
    setChosen(null);
    setStep("boxes");
  };

  const submitTyped = () => {
    if (!current) return;
    const q = normalize(query);
    const exact = current.names.find((n) => normalize(n) === q || firstName(n) === firstName(q));
    if (exact) return chooseName(exact);
    if (suggestions.length === 1) return chooseName(suggestions[0]);
    setMessage(t("Pick your name from the suggestions below.", "Choisissez votre nom parmi les suggestions ci-dessous."));
  };

  const openBox = async (i: number) => {
    if (!current || chosen !== null) return;
    setChosen(i);
    setStep("opening");
    const started = Date.now();
    const { data, error } = await db.rpc("leaders_gift_pick", { p_event_id: current.event_id, p_name: me });
    const res = data as { status: string; recipient?: string } | null;

    if (error || !res || res.status !== "ok" || !res.recipient) {
      const already = res?.status === "already_drawn";
      setMessage(
        already
          ? t("This name has already drawn. If that wasn't you, tell the organizer.", "Ce nom a déjà tiré. Si ce n'était pas vous, prévenez l'organisateur.")
          : t("Sorry, the draw couldn't be completed. Please tell the organizer.", "Désolé, le tirage n'a pas pu se faire. Veuillez prévenir l'organisateur."),
      );
      setStep("name");
      setChosen(null);
      return;
    }

    // Let the box shake a little before it opens.
    const wait = Math.max(0, OPEN_MS - (Date.now() - started));
    setTimeout(() => {
      setRecipient(res.recipient!);
      setStep("revealed");
    }, wait);
  };

  // Clears everything so the device can be handed to the next leader.
  const done = async () => {
    setRecipient("");
    setMe("");
    setQuery("");
    setChosen(null);
    setBoxes(0);
    setMessage(null);
    setStep("loading");
    await load();
  };

  const backToName = () => {
    setMe("");
    setChosen(null);
    setStep("name");
  };

  const date = formatExchangeDate(current?.exchange_date ?? null, lang);

  return (
    <GiftShell wide={step === "boxes" || step === "opening"}>
      <style>{`
        @keyframes lg-shake { 0%,100% { transform: rotate(0) } 20% { transform: rotate(-8deg) } 40% { transform: rotate(8deg) } 60% { transform: rotate(-6deg) } 80% { transform: rotate(6deg) } }
        @keyframes lg-pop { 0% { transform: scale(.6); opacity: 0 } 70% { transform: scale(1.06); opacity: 1 } 100% { transform: scale(1) } }
        .lg-shake { animation: lg-shake .45s ease-in-out infinite; }
        .lg-pop { animation: lg-pop .5s ease-out both; }
      `}</style>

      {step === "loading" && (
        <p className="text-center font-poppins text-black/50 dark:text-white/50 py-10">…</p>
      )}

      {step === "error" && (
        <p className="text-center font-poppins text-[15px] text-red-500 py-10">
          {t("Something went wrong. Please refresh the page.", "Une erreur s'est produite. Veuillez actualiser la page.")}
        </p>
      )}

      {step === "none" && (
        <div className="text-center py-6">
          <Gift size={44} className="mx-auto text-[#546cfa] mb-4" />
          <p className="font-poppins text-[15px] text-black/60 dark:text-white/60">
            {t("There's no gift exchange open right now.", "Aucun échange de cadeaux n'est ouvert pour le moment.")}
          </p>
        </div>
      )}

      {current && step !== "loading" && step !== "none" && step !== "error" && (
        <>
          <p className="text-center font-poppins text-[12px] uppercase tracking-[.2em] text-[#546cfa] mb-3">
            {current.title}
          </p>

          {/* Step 1 — who are you? */}
          {step === "name" && (
            <div>
              <div className="w-20 h-20 mx-auto mb-5 rounded-2xl bg-gradient-to-br from-[#546cfa] to-[#3346c9] flex items-center justify-center shadow-[0_8px_30px_rgba(84,108,250,.4)]">
                <Gift size={40} className="text-white" />
              </div>
              <h1 className="text-center font-poppins text-[26px] md:text-[30px] font-bold text-[#1a1816] dark:text-[#f0ece4] mb-2">
                {t("Who are you?", "Qui êtes-vous ?")}
              </h1>
              <p className="text-center font-poppins text-[14px] text-black/60 dark:text-white/60 mb-6">
                {t("Type your first name, then tap your name.", "Tapez votre prénom, puis touchez votre nom.")}
              </p>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitTyped();
                }}
              >
                <div className="relative">
                  <UserRound size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-black/35 dark:text-white/35" />
                  <input
                    autoFocus
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setMessage(null);
                    }}
                    autoComplete="off"
                    placeholder={t("Your first name, e.g. Samuel", "Votre prénom, ex. Samuel")}
                    className="w-full rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-[#0e0f16] pl-10 pr-4 py-3.5 font-poppins text-[16px] text-[#1a1816] dark:text-[#f0ece4] focus:outline-none focus:border-[#546cfa]"
                  />
                </div>
              </form>

              {suggestions.length > 0 && (
                <div className="mt-3 flex flex-col gap-2">
                  {suggestions.map((n) => (
                    <button
                      key={n}
                      onClick={() => chooseName(n)}
                      disabled={busy}
                      className="text-left rounded-xl border border-[#546cfa]/25 bg-[#546cfa]/[.06] hover:bg-[#546cfa]/[.12] px-4 py-3 font-poppins text-[15px] text-[#1a1816] dark:text-[#f0ece4] transition-colors"
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}

              {query.trim() && suggestions.length === 0 && !message && (
                <p className="mt-3 font-poppins text-[13px] text-black/50 dark:text-white/50">
                  {t(
                    "No match among the leaders who haven't drawn yet. Check the spelling.",
                    "Aucun nom correspondant parmi les leaders qui n'ont pas encore tiré. Vérifiez l'orthographe.",
                  )}
                </p>
              )}

              {message && (
                <p className="mt-4 rounded-lg bg-amber-500/10 border border-amber-500/30 px-4 py-3 font-poppins text-[14px] text-amber-700 dark:text-amber-300">
                  {message}
                </p>
              )}
            </div>
          )}

          {/* Step 2 — pick a box */}
          {(step === "boxes" || step === "opening") && (
            <div>
              <h1 className="text-center font-poppins text-[24px] md:text-[28px] font-bold text-[#1a1816] dark:text-[#f0ece4] mb-2">
                {t(`${me}, choose one box`, `${me}, choisissez une boîte`)}
              </h1>
              <p className="text-center font-poppins text-[14px] text-black/60 dark:text-white/60 mb-8">
                {t(
                  "Each box hides the name of a leader. Make sure nobody is looking at your screen!",
                  "Chaque boîte cache le nom d'un leader. Assurez-vous que personne ne regarde votre écran !",
                )}
              </p>

              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 md:gap-4">
                {Array.from({ length: boxes }, (_, i) => {
                  const isChosen = chosen === i;
                  const faded = chosen !== null && !isChosen;
                  return (
                    <button
                      key={i}
                      onClick={() => openBox(i)}
                      disabled={chosen !== null}
                      aria-label={t(`Box ${i + 1}`, `Boîte ${i + 1}`)}
                      className={`group aspect-square rounded-2xl flex flex-col items-center justify-center gap-1 border transition-all duration-300
                        ${isChosen ? "border-[#546cfa] bg-[#546cfa]/15 scale-105" : "border-black/[.08] dark:border-white/[.08] bg-white/70 dark:bg-white/[.03] hover:border-[#546cfa]/60 hover:-translate-y-1"}
                        ${faded ? "opacity-25" : ""}`}
                    >
                      <Gift
                        size={40}
                        className={`text-[#546cfa] transition-transform ${isChosen ? "lg-shake" : "group-hover:scale-110"}`}
                      />
                      <span className="font-poppins text-[12px] text-black/40 dark:text-white/40">{i + 1}</span>
                    </button>
                  );
                })}
              </div>

              {step === "boxes" && (
                <button
                  onClick={backToName}
                  className="mt-8 mx-auto flex items-center gap-2 font-poppins text-[13px] text-black/50 dark:text-white/50 hover:text-[#546cfa]"
                >
                  <ArrowLeft size={14} /> {t(`I'm not ${me}`, `Je ne suis pas ${me}`)}
                </button>
              )}
            </div>
          )}

          {/* Step 3 — the name */}
          {step === "revealed" && (
            <div className="text-center">
              <p className="font-poppins text-[15px] text-black/60 dark:text-white/60 mb-4">
                {t(`${me}, you will give a gift to…`, `${me}, vous offrirez un cadeau à…`)}
              </p>
              <div className="lg-pop mx-auto rounded-2xl border border-[#546cfa]/50 bg-[#546cfa]/10 shadow-[0_10px_40px_rgba(84,108,250,.25)] px-6 py-8">
                <Sparkles size={24} className="mx-auto text-[#546cfa] mb-2" />
                <p className="font-poppins text-[30px] md:text-[38px] font-bold tracking-wide text-[#1a1816] dark:text-[#f0ece4] break-words">
                  {recipient}
                </p>
              </div>

              <p className="mt-6 font-poppins text-[14px] font-medium text-black/70 dark:text-white/70">
                {t("🤫 Keep it secret — and remember it!", "🤫 Gardez le secret — et retenez-le !")}
              </p>
              <p className="mt-1 font-poppins text-[13px] text-black/45 dark:text-white/45">
                {t(
                  "Once you press Done, this name won't be shown again.",
                  "Une fois que vous appuyez sur Terminé, ce nom ne sera plus affiché.",
                )}
              </p>

              <button
                onClick={done}
                className="mt-8 inline-flex items-center justify-center gap-2 rounded-xl bg-[#546cfa] hover:bg-[#4459e0] px-8 py-3.5 font-poppins text-[16px] font-semibold text-white transition-colors"
              >
                <Check size={18} /> {t("Done", "Terminé")}
              </button>
            </div>
          )}

          {(current.budget || date) && (
            <div className="mt-10 pt-6 border-t border-black/[.08] dark:border-white/[.08] flex flex-wrap justify-center gap-x-8 gap-y-3 font-poppins text-[14px] text-black/60 dark:text-white/60">
              {date && (
                <span className="flex items-center gap-2">
                  <CalendarDays size={16} className="text-[#546cfa]" />
                  {date}
                </span>
              )}
              {current.budget && (
                <span className="flex items-center gap-2">
                  <Wallet size={16} className="text-[#546cfa]" />
                  {t("Budget:", "Budget :")} {current.budget}
                </span>
              )}
            </div>
          )}
        </>
      )}
    </GiftShell>
  );
}
