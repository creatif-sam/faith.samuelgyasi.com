"use client";
// The homepage hero photos: add, replace, reorder, hide, delete, and choose
// which part of each photo stays in view. Loads its own data.
import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { ArrowDown, ArrowUp, Eye, EyeOff, ImagePlus, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { MAX_HERO_SLIDES, type HeroSlideRow } from "@/components/hero/slides";
import { TW } from "../constants";

const BUCKET = "hero-images";
const MAX_EDGE = 2400;
const ACCEPT = "image/jpeg,image/png,image/webp";

/** Phone photos can be 10 MB+; shrink them in the browser before uploading. */
async function prepare(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bmp = await createImageBitmap(file);
  const { width, height } = bmp;
  const scale = Math.min(1, MAX_EDGE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  bmp.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.86));
  if (!blob) throw new Error("Could not process the photo");
  return { blob, width, height };
}

/** The file's path in our bucket, or null for the photos that ship with the site. */
const storagePath = (url: string) => url.split(`/${BUCKET}/`)[1] ?? null;

export default function HeroPhotosTab({ db, ask }: {
  db: SupabaseClient;
  ask: (msg: string, fn: () => Promise<void>) => void;
}) {
  const [slides, setSlides] = useState<HeroSlideRow[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "missing" | "error">("loading");
  const [busy, setBusy] = useState<string | null>(null); // "add", or the id being changed

  const load = useCallback(async () => {
    const { data, error } = await db.from("hero_slides").select("*")
      .order("sort_order", { ascending: true }).order("created_at", { ascending: true });
    if (error) { setStatus(error.code === "PGRST205" ? "missing" : "error"); return; }
    setSlides(data as HeroSlideRow[]);
    setStatus("ready");
  }, [db]);

  useEffect(() => { void load(); }, [load]);

  /** Uploads one photo and returns its public address, or null (with a message) if it fails. */
  const upload = async (file: File): Promise<string | null> => {
    let photo;
    try {
      photo = await prepare(file);
    } catch {
      toast.error(`${file.name} can't be opened. Use a JPG, PNG or WebP photo.`);
      return null;
    }
    if (photo.width < 1400) toast.warning(`${file.name} is small (${photo.width}px wide) and may look blurry on big screens.`);
    else if (photo.height > photo.width) toast.warning(`${file.name} is a portrait photo. Computers will only show a slice of it.`);
    const path = `${crypto.randomUUID()}.jpg`;
    const { error } = await db.storage.from(BUCKET).upload(path, photo.blob, {
      contentType: "image/jpeg", cacheControl: "31536000",
    });
    if (error) { toast.error("Upload failed: " + error.message); return null; }
    return db.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  };

  const removeFile = async (url: string) => {
    const path = storagePath(url);
    if (path) await db.storage.from(BUCKET).remove([path]);
  };

  const add = async (files: File[]) => {
    const room = MAX_HERO_SLIDES - slides.length;
    if (files.length > room) toast.warning(`Only ${room} more photo${room !== 1 ? "s" : ""} can be added (${MAX_HERO_SLIDES} at most).`);
    setBusy("add");
    let order = Math.max(0, ...slides.map((s) => s.sort_order));
    let added = 0;
    for (const file of files.slice(0, room)) {
      const url = await upload(file);
      if (!url) continue;
      const { data, error } = await db.from("hero_slides")
        .insert({ image_url: url, sort_order: ++order }).select().single();
      if (error) { toast.error("Could not add the photo: " + error.message); await removeFile(url); continue; }
      setSlides((p) => [...p, data as HeroSlideRow]);
      added++;
    }
    setBusy(null);
    if (added) toast.success(`${added} photo${added !== 1 ? "s" : ""} added to the homepage`);
  };

  const update = async (id: string, patch: Partial<HeroSlideRow>) => {
    const { data, error } = await db.from("hero_slides").update(patch).eq("id", id).select().single();
    if (error) { toast.error("Could not save: " + error.message); return false; }
    setSlides((p) => p.map((s) => (s.id === id ? (data as HeroSlideRow) : s)));
    return true;
  };

  const replace = async (slide: HeroSlideRow, file: File) => {
    setBusy(slide.id);
    const url = await upload(file);
    if (url) {
      // The old description and framing belong to the old photo.
      const ok = await update(slide.id, { image_url: url, alt_en: null, alt_fr: null, pos_x: 50, pos_y: 40 });
      await removeFile(ok ? slide.image_url : url);
      if (ok) toast.success("Photo replaced. Check its framing and add a description.");
    }
    setBusy(null);
  };

  const move = async (i: number, by: 1 | -1) => {
    const next = [...slides];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    const renumbered = next.map((s, k) => ({ ...s, sort_order: k + 1 }));
    const changed = renumbered.filter((s) => slides.find((o) => o.id === s.id)!.sort_order !== s.sort_order);
    setSlides(renumbered);
    setBusy("move");
    const results = await Promise.all(
      changed.map((s) => db.from("hero_slides").update({ sort_order: s.sort_order }).eq("id", s.id)),
    );
    if (results.some((r) => r.error)) { toast.error("Could not save the new order"); await load(); }
    setBusy(null);
  };

  const remove = (slide: HeroSlideRow) =>
    ask("Delete this hero photo?", async () => {
      const { error } = await db.from("hero_slides").delete().eq("id", slide.id);
      if (error) { toast.error("Delete failed"); return; }
      await removeFile(slide.image_url);
      setSlides((p) => p.filter((s) => s.id !== slide.id));
      toast.success("Photo deleted");
    });

  const shown = slides.filter((s) => s.published).length;
  const full = slides.length >= MAX_HERO_SLIDES;

  return (
    <>
      <div className="flex flex-wrap justify-between items-start gap-3 mb-6 pb-7 border-b border-white/[.05]">
        <div>
          <div className={TW.pgTitle}>Hero Photos</div>
          <p className={TW.pgSub}>
            The sliding photos at the top of the homepage
            {status === "ready" && ` · ${shown} shown · ${slides.length} of ${MAX_HERO_SLIDES} used`}
          </p>
        </div>
        {status === "ready" && (
          <label className={cn(TW.btn, TW.gold, "focus-within:ring-2 focus-within:ring-white/60", (full || busy) && "opacity-50 !cursor-not-allowed")}>
            <ImagePlus size={14} /> {busy === "add" ? "Uploading…" : "Add photos"}
            <input type="file" accept={ACCEPT} multiple className="sr-only" disabled={full || !!busy}
              onChange={(e) => { const f = [...(e.target.files ?? [])]; e.target.value = ""; if (f.length) void add(f); }} />
          </label>
        )}
      </div>

      {status === "loading" && <p className={TW.empty}>Loading…</p>}
      {status === "error" && <p className={TW.empty}>The photos could not be loaded. Refresh the page to try again.</p>}
      {status === "missing" && (
        <p className={TW.empty}>
          This needs one setup step: run supabase/migrations/20261216_hero_slides.sql in the Supabase SQL editor.
        </p>
      )}

      {status === "ready" && (
        <>
          <p className="font-poppins text-[13px] leading-relaxed text-white/50 mb-6 max-w-[70ch]">
            Wide photos work best, at least 2000px across. On computers the text covers the left side, so
            photos with you in the middle or on the right read better.
            {full && ` You've reached ${MAX_HERO_SLIDES} photos: replace or delete one to add another.`}
          </p>
          {shown === 0 && (
            <p className="font-poppins text-[13px] text-amber-400 mb-6">
              No photo is set to show, so the homepage is using the three original photos.
            </p>
          )}
          <div className="flex flex-col gap-4">
            {slides.map((s, i) => (
              <SlideCard
                // A new photo starts the card afresh.
                key={`${s.id}-${s.image_url}`}
                slide={s} position={i + 1} isLast={i === slides.length - 1}
                busy={!!busy} replacing={busy === s.id}
                onSave={(patch) => update(s.id, patch)}
                onMove={(by) => move(i, by)}
                onReplace={(f) => replace(s, f)}
                onRemove={() => remove(s)}
              />
            ))}
          </div>
        </>
      )}
    </>
  );
}

function SlideCard({ slide, position, isLast, busy, replacing, onSave, onMove, onReplace, onRemove }: {
  slide: HeroSlideRow; position: number; isLast: boolean; busy: boolean; replacing: boolean;
  onSave: (patch: Partial<HeroSlideRow>) => Promise<boolean>;
  onMove: (by: 1 | -1) => void;
  onReplace: (file: File) => void;
  onRemove: () => void;
}) {
  const [altEn, setAltEn] = useState(slide.alt_en ?? "");
  const [altFr, setAltFr] = useState(slide.alt_fr ?? "");
  const [x, setX] = useState(slide.pos_x);
  const [y, setY] = useState(slide.pos_y);
  const [saving, setSaving] = useState(false);

  const dirty = altEn !== (slide.alt_en ?? "") || altFr !== (slide.alt_fr ?? "") || x !== slide.pos_x || y !== slide.pos_y;
  const off = busy || saving;
  const name = `photo ${position}`;

  const save = async () => {
    setSaving(true);
    const ok = await onSave({ alt_en: altEn.trim() || null, alt_fr: altFr.trim() || null, pos_x: x, pos_y: y });
    setSaving(false);
    if (ok) { setAltEn(altEn.trim()); setAltFr(altFr.trim()); toast.success("Saved"); }
  };

  const crop = (label: string, ratio: string, width: string) => (
    <figure className={cn("m-0", width)}>
      <div className="overflow-hidden rounded-md border border-white/[.08] bg-black" style={{ aspectRatio: ratio }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={slide.image_url} alt="" className="w-full h-full object-cover" style={{ objectPosition: `${x}% ${y}%` }} />
      </div>
      <figcaption className="font-poppins text-[11px] text-white/45 mt-1.5">{label}</figcaption>
    </figure>
  );

  return (
    <section aria-label={`Hero ${name}`} className="bg-[#0b0c12] border border-white/[.06] rounded-lg p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <span className="font-poppins text-[14px] font-semibold text-[#eef0f5]">Photo {position}</span>
          <span className={cn(TW.badge, slide.published ? TW.bOpen : TW.bDft)}>{slide.published ? "Shown" : "Hidden"}</span>
        </div>
        <div className={TW.actRow}>
          <button type="button" className={cn(TW.iconBtn, "disabled:opacity-30")} disabled={off || position === 1} onClick={() => onMove(-1)} aria-label={`Move ${name} earlier`} title="Move earlier"><ArrowUp size={14} /></button>
          <button type="button" className={cn(TW.iconBtn, "disabled:opacity-30")} disabled={off || isLast} onClick={() => onMove(1)} aria-label={`Move ${name} later`} title="Move later"><ArrowDown size={14} /></button>
          <button type="button" className={cn(TW.btn, TW.ghost, TW.sm)} disabled={off} onClick={() => void onSave({ published: !slide.published })}>
            {slide.published ? <><EyeOff size={12} /> Hide</> : <><Eye size={12} /> Show</>}
          </button>
          <label className={cn(TW.btn, TW.ghost, TW.sm, "focus-within:ring-2 focus-within:ring-white/60", off && "opacity-50 !cursor-not-allowed")}>
            <RefreshCw size={12} /> {replacing ? "Uploading…" : "Replace"}
            <input type="file" accept={ACCEPT} className="sr-only" disabled={off} aria-label={`Replace ${name}`}
              onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) onReplace(f); }} />
          </label>
          <button type="button" className={cn(TW.btn, TW.danger, TW.sm)} disabled={off} onClick={onRemove} aria-label={`Delete ${name}`} title="Delete"><Trash2 size={12} /></button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <div className="flex items-end gap-3">
            {crop("On a computer", "16 / 9", "flex-[2.2]")}
            {crop("On a phone", "4 / 5", "flex-1")}
          </div>
          <div className="grid sm:grid-cols-2 gap-4 mt-4">
            <label className="font-poppins text-[12px] text-white/50">
              Framing: left to right
              <input type="range" min={0} max={100} value={x} onChange={(e) => setX(Number(e.target.value))} className="w-full mt-2 accent-[#546cfa]" />
            </label>
            <label className="font-poppins text-[12px] text-white/50">
              Framing: top to bottom
              <input type="range" min={0} max={100} value={y} onChange={(e) => setY(Number(e.target.value))} className="w-full mt-2 accent-[#546cfa]" />
            </label>
          </div>
        </div>

        <div>
          <label className={cn(TW.field, "block")}>
            <span className={TW.label}>Description in English (read aloud to blind visitors)</span>
            <input className={TW.input} value={altEn} onChange={(e) => setAltEn(e.target.value)} placeholder="Samuel preaching to a full church" />
          </label>
          <label className={cn(TW.field, "block")}>
            <span className={TW.label}>Description in French</span>
            <input className={TW.input} value={altFr} onChange={(e) => setAltFr(e.target.value)} placeholder="Samuel prêchant devant une église pleine" />
          </label>
          <button type="button" className={cn(TW.btn, TW.gold, "disabled:opacity-40 disabled:cursor-not-allowed")} disabled={!dirty || off} onClick={save}>
            {saving ? "Saving…" : dirty ? "Save changes" : "Saved"}
          </button>
        </div>
      </div>
    </section>
  );
}
