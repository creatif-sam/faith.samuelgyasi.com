"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Gift,
  RotateCcw,
  Trash2,
  Copy,
  MessageCircle,
  CheckCircle2,
  Circle,
  Plus,
  ShieldCheck,
  Undo2,
  ExternalLink,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import { GiftShell } from "../GiftShell";

type GiftEvent = {
  id: string;
  title: string;
  budget: string | null;
  exchange_date: string | null;
  created_at: string;
};

type Participant = {
  id: string;
  name: string;
  drawn_at: string | null;
};

type Pair = {
  giver: string;
  receiver: string;
  drawn_at: string;
};

type Access = "loading" | "guest" | "admin";

const inputCls =
  "w-full rounded-lg border border-black/10 dark:border-white/10 bg-white dark:bg-[#0e0f16] px-3 py-2.5 font-poppins text-[14px] text-[#1a1816] dark:text-[#f0ece4] focus:outline-none focus:border-[#546cfa]";
const btnPrimary =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#546cfa] hover:bg-[#4459e0] disabled:opacity-40 disabled:cursor-not-allowed px-4 py-2.5 font-poppins text-[14px] font-medium text-white transition-colors";
const btnGhost =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-black/10 dark:border-white/15 hover:border-[#546cfa]/50 disabled:opacity-40 disabled:cursor-not-allowed px-3 py-2 font-poppins text-[13px] text-[#1a1816] dark:text-[#f0ece4] transition-colors";

export default function ManageClient() {
  const { lang } = useLang();
  const t = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const db = createClient();

  const [access, setAccess] = useState<Access>("loading");
  const [event, setEvent] = useState<GiftEvent | null>(null);
  const [people, setPeople] = useState<Participant[]>([]);
  const [busy, setBusy] = useState(false);

  const [title, setTitle] = useState("");
  const [budget, setBudget] = useState("");
  const [date, setDate] = useState("");
  const [namesInput, setNamesInput] = useState("");
  const [showPairs, setShowPairs] = useState(false);
  const [pairs, setPairs] = useState<Pair[]>([]);

  const load = useCallback(async () => {
    const { data: ev } = await db
      .from("leaders_gift_events")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    setEvent(ev as GiftEvent | null);
    if (ev) {
      setTitle(ev.title ?? "");
      setBudget(ev.budget ?? "");
      setDate(ev.exchange_date ?? "");
      const { data: ps } = await db
        .from("leaders_gift_participants")
        .select("id, name, drawn_at")
        .eq("event_id", ev.id)
        .order("name", { ascending: true });
      setPeople((ps ?? []) as Participant[]);
    } else {
      setPeople([]);
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const loadPairs = useCallback(async (eventId: string) => {
    const { data, error } = await db.rpc("leaders_gift_pairs", { p_event_id: eventId });
    if (error) {
      toast.error(error.message);
      setShowPairs(false);
      return;
    }
    setPairs((data ?? []) as Pair[]);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (showPairs && event) loadPairs(event.id);
  }, [showPairs, event, people, loadPairs]);

  useEffect(() => {
    (async () => {
      const { data: { user } } = await db.auth.getUser();
      if (!user) return setAccess("guest");
      const { data: profile } = await db.from("profiles").select("role").eq("id", user.id).single();
      if (profile?.role !== "admin") return setAccess("guest");
      setAccess("admin");
      await load();
    })();
  }, [load]); // eslint-disable-line react-hooks/exhaustive-deps

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } finally {
      setBusy(false);
    }
  };

  const createEvent = () =>
    run(async () => {
      const year = new Date().getFullYear();
      const { error } = await db.from("leaders_gift_events").insert({
        title: t(`Leaders' Christmas Gift Exchange ${year}`, `Échange de cadeaux de Noël des leaders ${year}`),
      });
      if (error) toast.error(error.message);
      await load();
    });

  const saveDetails = () =>
    run(async () => {
      if (!event) return;
      const { error } = await db
        .from("leaders_gift_events")
        .update({ title: title.trim() || event.title, budget: budget.trim() || null, exchange_date: date || null })
        .eq("id", event.id);
      if (error) toast.error(error.message);
      else toast.success(t("Details saved", "Détails enregistrés"));
      await load();
    });

  const addNames = () =>
    run(async () => {
      if (!event) return;
      const existing = new Set(people.map((p) => p.name.trim().toLowerCase()));
      const fresh: string[] = [];
      for (const raw of namesInput.split(/[\n,]/)) {
        const name = raw.trim().replace(/\s+/g, " ").slice(0, 80);
        if (!name || existing.has(name.toLowerCase())) continue;
        existing.add(name.toLowerCase());
        fresh.push(name);
      }
      if (fresh.length === 0) {
        toast.error(t("No new names to add", "Aucun nouveau nom à ajouter"));
        return;
      }
      const everyoneDrew = people.length > 0 && people.every((p) => p.drawn_at);
      const { error } = await db
        .from("leaders_gift_participants")
        .insert(fresh.map((name) => ({ event_id: event.id, name })));
      if (error) toast.error(error.message);
      else {
        setNamesInput("");
        toast.success(t(`${fresh.length} added`, `${fresh.length} ajouté(s)`));
        if (everyoneDrew) {
          toast.warning(
            t(
              "Everyone else has already drawn. Press \"Let draw again\" on one leader so the new name(s) have someone to draw.",
              "Tous les autres ont déjà tiré. Appuyez sur « Retirer à nouveau » pour un leader afin que le(s) nouveau(x) nom(s) aient quelqu'un à tirer.",
            ),
            { duration: 10000 },
          );
        }
      }
      await load();
    });

  const removePerson = (p: Participant) =>
    run(async () => {
      if (!confirm(t(`Remove ${p.name}?`, `Retirer ${p.name} ?`))) return;
      const { error } = await db.rpc("leaders_gift_remove", { p_participant_id: p.id });
      if (error) toast.error(error.message);
      await load();
    });

  const redoPerson = (p: Participant) =>
    run(async () => {
      if (
        !confirm(
          t(
            `Let ${p.name} draw again? Their previous name goes back into the boxes.`,
            `Laisser ${p.name} tirer à nouveau ? Son nom précédent retourne dans les boîtes.`,
          ),
        )
      )
        return;
      const { error } = await db.rpc("leaders_gift_redo", { p_participant_id: p.id });
      if (error) toast.error(error.message);
      else toast.success(t(`${p.name} can draw again`, `${p.name} peut tirer à nouveau`));
      await load();
    });

  const resetAll = () =>
    run(async () => {
      if (!event) return;
      if (
        !confirm(
          t(
            "Reset everything? All draws are erased and every leader will need to draw again.",
            "Tout réinitialiser ? Tous les tirages seront effacés et chaque leader devra tirer à nouveau.",
          ),
        )
      )
        return;
      const { error } = await db.rpc("leaders_gift_reset", { p_event_id: event.id });
      if (error) toast.error(error.message);
      else toast.success(t("All draws reset", "Tous les tirages réinitialisés"));
      await load();
    });

  const pageUrl = () => `${window.location.origin}/leaders-gift`;

  const shareMessage = () =>
    t(
      `🎄 ${event?.title ?? "Leaders' gift exchange"}\n\nOpen this page, type your name and choose a gift box to discover — in secret — the leader you'll give a gift to:\n\n${pageUrl()}`,
      `🎄 ${event?.title ?? "Échange de cadeaux des leaders"}\n\nOuvrez cette page, tapez votre nom et choisissez une boîte cadeau pour découvrir — en secret — le leader à qui vous offrirez un cadeau :\n\n${pageUrl()}`,
    );

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(shareMessage());
      toast.success(t("Message copied", "Message copié"));
    } catch {
      prompt(t("Copy this link:", "Copiez ce lien :"), pageUrl());
    }
  };

  const shareWhatsApp = () => {
    window.open(`https://wa.me/?text=${encodeURIComponent(shareMessage())}`, "_blank", "noopener,noreferrer");
  };

  if (access === "loading") {
    return (
      <GiftShell>
        <p className="text-center font-poppins text-black/50 dark:text-white/50 py-10">…</p>
      </GiftShell>
    );
  }

  if (access === "guest") {
    return (
      <GiftShell>
        <div className="text-center">
          <Gift size={44} className="mx-auto text-[#546cfa] mb-4" />
          <h1 className="font-poppins text-[24px] font-bold text-[#1a1816] dark:text-[#f0ece4] mb-3">
            {t("Organizers only", "Réservé aux organisateurs")}
          </h1>
          <p className="font-poppins text-[15px] text-black/60 dark:text-white/60 mb-6">
            {t("Log in with an admin account to manage the gift exchange.", "Connectez-vous avec un compte admin pour gérer l'échange.")}
          </p>
          <div className="flex flex-col items-center gap-3">
            <Link href="/auth/login?next=/leaders-gift/manage" className={btnPrimary}>
              {t("Log in", "Se connecter")}
            </Link>
            <Link href="/leaders-gift" className="font-poppins text-[13px] text-[#546cfa] hover:underline">
              {t("I'm a leader — draw my name", "Je suis un leader — tirer mon nom")}
            </Link>
          </div>
        </div>
      </GiftShell>
    );
  }

  if (!event) {
    return (
      <GiftShell>
        <div className="text-center">
          <Gift size={44} className="mx-auto text-[#546cfa] mb-4" />
          <h1 className="font-poppins text-[26px] font-bold text-[#1a1816] dark:text-[#f0ece4] mb-3">
            {t("Leaders' Gift Exchange", "Échange de cadeaux des leaders")}
          </h1>
          <p className="font-poppins text-[15px] text-black/60 dark:text-white/60 mb-6">
            {t("Start a new gift exchange to add your leaders' names.", "Lancez un nouvel échange pour ajouter les noms des leaders.")}
          </p>
          <button className={btnPrimary} onClick={createEvent} disabled={busy}>
            <Plus size={16} /> {t("Start a gift exchange", "Lancer un échange")}
          </button>
        </div>
      </GiftShell>
    );
  }

  const drawnCount = people.filter((p) => p.drawn_at).length;
  const anyDrawn = drawnCount > 0;

  return (
    <GiftShell wide>
      <div className="flex items-center gap-3 mb-2">
        <Gift size={26} className="text-[#546cfa]" />
        <h1 className="font-poppins text-[24px] md:text-[28px] font-bold text-[#1a1816] dark:text-[#f0ece4]">
          {event.title}
        </h1>
      </div>
      <p className="flex items-start gap-2 font-poppins text-[13px] text-black/55 dark:text-white/55 mb-8">
        <ShieldCheck size={16} className="text-[#546cfa] shrink-0 mt-0.5" />
        {t(
          "Leaders only ever see their own name. As organizer you can see who has participated, and reveal the full pairings below when needed.",
          "Les leaders ne voient que leur propre nom. En tant qu'organisateur, vous voyez qui a participé et pouvez afficher toutes les paires ci-dessous si besoin.",
        )}
      </p>

      {/* 1 — details */}
      <section className="mb-8">
        <h2 className="font-poppins text-[13px] uppercase tracking-[.15em] text-[#546cfa] mb-3">
          {t("1 · Details", "1 · Détails")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <input className={`${inputCls} md:col-span-3`} value={title} onChange={(e) => setTitle(e.target.value)} placeholder={t("Title", "Titre")} />
          <input className={inputCls} value={budget} onChange={(e) => setBudget(e.target.value)} placeholder={t("Budget (optional), e.g. 100", "Budget (optionnel), ex. 100")} />
          <input className={inputCls} type="date" value={date} onChange={(e) => setDate(e.target.value)} aria-label={t("Exchange date", "Date de l'échange")} />
          <button className={btnGhost} onClick={saveDetails} disabled={busy}>
            {t("Save details", "Enregistrer")}
          </button>
        </div>
      </section>

      {/* 2 — names */}
      <section className="mb-8">
        <h2 className="font-poppins text-[13px] uppercase tracking-[.15em] text-[#546cfa] mb-3">
          {t(`2 · Leaders — ${drawnCount} of ${people.length} have participated`, `2 · Leaders — ${drawnCount} sur ${people.length} ont participé`)}
        </h2>

        <div className="flex flex-col md:flex-row gap-3 mb-4">
          <textarea
            className={`${inputCls} min-h-[90px]`}
            value={namesInput}
            onChange={(e) => setNamesInput(e.target.value)}
            placeholder={t("Type or paste names — one per line", "Saisissez ou collez les noms — un par ligne")}
          />
          <button className={`${btnPrimary} md:self-start`} onClick={addNames} disabled={busy || !namesInput.trim()}>
            <Plus size={16} /> {t("Add", "Ajouter")}
          </button>
        </div>

        {people.length > 0 && (
          <ul className="divide-y divide-black/[.06] dark:divide-white/[.06] rounded-xl border border-black/[.08] dark:border-white/[.08] overflow-hidden">
            {people.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3 bg-white/60 dark:bg-white/[.02]">
                <span className="flex-1 min-w-[140px] font-poppins text-[15px] text-[#1a1816] dark:text-[#f0ece4]">{p.name}</span>

                <span
                  className={`flex items-center gap-1.5 font-poppins text-[12px] ${
                    p.drawn_at ? "text-emerald-600 dark:text-emerald-400" : "text-black/45 dark:text-white/45"
                  }`}
                >
                  {p.drawn_at ? <CheckCircle2 size={14} /> : <Circle size={14} />}
                  {p.drawn_at ? t("Participated", "A participé") : t("Not yet", "Pas encore")}
                </span>

                {p.drawn_at ? (
                  <button className={btnGhost} onClick={() => redoPerson(p)} disabled={busy} title={t("If they forgot the name or someone drew in their place", "S'il a oublié le nom ou si quelqu'un a tiré à sa place")}>
                    <Undo2 size={14} /> {t("Let draw again", "Retirer à nouveau")}
                  </button>
                ) : (
                  <button
                    className={`${btnGhost} !px-2`}
                    onClick={() => removePerson(p)}
                    disabled={busy}
                    aria-label={t(`Remove ${p.name}`, `Retirer ${p.name}`)}
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
        {people.length > 0 && people.length < 3 && (
          <p className="mt-2 font-poppins text-[12px] text-black/45 dark:text-white/45">
            {t("Add at least 3 leaders so the draw can start.", "Ajoutez au moins 3 leaders pour que le tirage puisse commencer.")}
          </p>
        )}
      </section>

      {/* 3 — share */}
      <section className="mb-8">
        <h2 className="font-poppins text-[13px] uppercase tracking-[.15em] text-[#546cfa] mb-3">
          {t("3 · Share the page", "3 · Partager la page")}
        </h2>
        <p className="font-poppins text-[14px] text-black/65 dark:text-white/65 mb-4 leading-relaxed">
          {t(
            "Send everyone the same link, or open it on one phone and pass it around. Each leader types their name, picks a box, sees their name and presses Done.",
            "Envoyez le même lien à tous, ou ouvrez-le sur un téléphone et faites-le passer. Chaque leader tape son nom, choisit une boîte, voit son nom et appuie sur Terminé.",
          )}
        </p>
        <div className="flex flex-wrap gap-3">
          <button className={btnGhost} onClick={copyMessage}>
            <Copy size={14} /> {t("Copy message", "Copier le message")}
          </button>
          <button className={btnGhost} onClick={shareWhatsApp}>
            <MessageCircle size={14} /> WhatsApp
          </button>
          <Link href="/leaders-gift" target="_blank" className={btnGhost}>
            <ExternalLink size={14} /> {t("Open the draw page", "Ouvrir la page du tirage")}
          </Link>
        </div>
      </section>

      {/* 4 — pairings (tracking) */}
      <section className="mb-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <h2 className="font-poppins text-[13px] uppercase tracking-[.15em] text-[#546cfa]">
            {t(`4 · Who drew whom (${drawnCount})`, `4 · Qui a tiré qui (${drawnCount})`)}
          </h2>
          <button className={btnGhost} onClick={() => setShowPairs((v) => !v)} disabled={!anyDrawn}>
            {showPairs ? <EyeOff size={14} /> : <Eye size={14} />}
            {showPairs ? t("Hide pairings", "Masquer les paires") : t("Show pairings", "Afficher les paires")}
          </button>
        </div>

        {!anyDrawn && (
          <p className="font-poppins text-[13px] text-black/45 dark:text-white/45">
            {t("Nobody has drawn yet.", "Personne n'a encore tiré.")}
          </p>
        )}

        {anyDrawn && !showPairs && (
          <p className="font-poppins text-[13px] text-black/45 dark:text-white/45">
            {t(
              "Hidden so they don't show by accident on a shared screen.",
              "Masquées pour ne pas apparaître par accident sur un écran partagé.",
            )}
          </p>
        )}

        {showPairs && pairs.length > 0 && (
          <ul className="divide-y divide-black/[.06] dark:divide-white/[.06] rounded-xl border border-black/[.08] dark:border-white/[.08] overflow-hidden">
            {pairs.map((pair) => (
              <li key={pair.giver} className="flex flex-wrap items-center gap-3 px-4 py-3 bg-white/60 dark:bg-white/[.02]">
                <span className="font-poppins text-[15px] text-[#1a1816] dark:text-[#f0ece4]">{pair.giver}</span>
                <ArrowRight size={16} className="text-[#546cfa]" />
                <span className="flex-1 font-poppins text-[15px] font-semibold text-[#1a1816] dark:text-[#f0ece4]">{pair.receiver}</span>
                <span className="font-poppins text-[12px] text-black/40 dark:text-white/40">
                  {new Date(pair.drawn_at).toLocaleString(lang === "fr" ? "fr-FR" : "en-GB", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="flex flex-wrap gap-3 pt-6 border-t border-black/[.08] dark:border-white/[.08]">
        {anyDrawn && (
          <button className={btnGhost} onClick={resetAll} disabled={busy}>
            <RotateCcw size={14} /> {t("Reset all draws", "Réinitialiser tous les tirages")}
          </button>
        )}
        <button
          className={`${btnGhost} ml-auto`}
          onClick={() => {
            if (confirm(t("Start a brand-new exchange (e.g. for next year)? This one is kept but no longer used.", "Lancer un tout nouvel échange (ex. l'an prochain) ? Celui-ci est conservé mais n'est plus utilisé.")))
              createEvent();
          }}
          disabled={busy}
        >
          <Plus size={14} /> {t("New exchange", "Nouvel échange")}
        </button>
      </section>
    </GiftShell>
  );
}
