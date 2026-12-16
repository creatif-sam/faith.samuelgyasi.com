import { useState, useEffect } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { TW, CATEGORIES, slugify } from "../constants";
import { shrinkImage } from "@/lib/shrinkImage";
import type { DefaultCategory } from "../constants";
import { BlogPost, BlogSeries, BlogTag } from "../types";
import { createClient } from "@/lib/supabase/client";
import BlogContentBuilder from "./BlogContentBuilder";

interface PostModalProps {
  post: BlogPost | null;
  onClose: () => void;
  onSave: () => Promise<void>;
  db: ReturnType<typeof createClient>;
}

export default function PostModal({ post, onClose, onSave, db }: PostModalProps) {
  const [form, setForm] = useState({
    title:              post?.title              ?? "",
    title_fr:           post?.title_fr           ?? "",
    slug:               post?.slug               ?? "",
    category:           post?.category           ?? "faith",
    excerpt:            post?.excerpt            ?? "",
    excerpt_fr:         post?.excerpt_fr         ?? "",
    content:            post?.content            ?? "",
    content_fr:         post?.content_fr         ?? "",
    read_time_minutes:  post?.read_time_minutes  ?? 5,
    featured_image_url: post?.featured_image_url ?? "",
    youtube_url:        post?.youtube_url        ?? "",
    infographie_url_en: post?.infographie_url_en ?? "",
    infographie_url_fr: post?.infographie_url_fr ?? "",
    published:          post?.published          ?? false,
    series_id:          post?.series_id          ?? null as string | null,
    series_order:       post?.series_order       ?? 0,
  });
  const [lang, setLang] = useState<"en" | "fr">("en");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState({ cover: false, infographieEn: false, infographieFr: false });
  const [series, setSeries] = useState<BlogSeries[]>([]);
  const [tags, setTags] = useState<BlogTag[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    // Load blog series and tags
    Promise.all([
      db.from("blog_series")
        .select("*")
        .order("sort_order", { ascending: true })
        .order("name_en", { ascending: true }),
      db.from("blog_tags")
        .select("*")
        .eq("published", true)
        .order("sort_order", { ascending: true })
        .order("name_en", { ascending: true }),
    ]).then(([seriesRes, tagsRes]) => {
      setSeries((seriesRes.data as BlogSeries[]) ?? []);
      setTags((tagsRes.data as BlogTag[]) ?? []);
    });
    
    // Load existing tags for this post if editing
    if (post?.id) {
      db.from("blog_post_tags")
        .select("blog_tag_id")
        .eq("blog_post_id", post.id)
        .then(({ data }) => {
          if (data) {
            setSelectedTags(data.map((t: any) => t.blog_tag_id));
          }
        });
    }
  }, [db, post?.id]);

  function setF<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((p) => ({ ...p, [k]: v }));
  }

  async function uploadImage(file: File, folder: string): Promise<string | null> {
    let photo;
    try { photo = await shrinkImage(file); }
    catch { toast.error("This photo can't be opened. Use a JPG, PNG or WebP."); return null; }
    const filename = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2)}.${photo.ext}`;
    const { error } = await db.storage.from("blog-images").upload(filename, photo.blob, { upsert: true, contentType: photo.blob.type });
    if (error) { toast.error(`Upload failed: ${error.message}`); return null; }
    const { data } = db.storage.from("blog-images").getPublicUrl(filename);
    return data.publicUrl;
  }

  async function handleCoverPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading((p) => ({ ...p, cover: true }));
    const url = await uploadImage(file, "covers");
    setUploading((p) => ({ ...p, cover: false }));
    if (url) setF("featured_image_url", url);
  }

  async function handleInfographieEn(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading((p) => ({ ...p, infographieEn: true }));
    const url = await uploadImage(file, "infographies");
    setUploading((p) => ({ ...p, infographieEn: false }));
    if (url) setF("infographie_url_en", url);
  }

  async function handleInfographieFr(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading((p) => ({ ...p, infographieFr: true }));
    const url = await uploadImage(file, "infographies");
    setUploading((p) => ({ ...p, infographieFr: false }));
    if (url) setF("infographie_url_fr", url);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) { toast.error("Title required"); return; }
    if (!form.slug.trim())  { toast.error("Slug required"); return; }
    setBusy(true);
    
    let postId: string;
    
    if (post) {
      // Update existing post
      const { error } = await db.from("blog_posts").update({ ...form, updated_at: new Date().toISOString() }).eq("id", post.id);
      if (error) { toast.error(error.message); setBusy(false); return; }
      postId = post.id;
    } else {
      // Create new post
      const { data, error } = await db.from("blog_posts").insert({ ...form, author: "Samuel Kobina Gyasi" }).select("id").single();
      if (error) { toast.error(error.message); setBusy(false); return; }
      postId = data.id;
    }
    
    // Update tags
    // First, delete existing tags
    await db.from("blog_post_tags").delete().eq("blog_post_id", postId);
    
    // Then, insert new tags
    if (selectedTags.length > 0) {
      const tagInserts = selectedTags.map(tagId => ({
        blog_post_id: postId,
        blog_tag_id: tagId,
      }));
      const { error: tagError } = await db.from("blog_post_tags").insert(tagInserts);
      if (tagError) { 
        toast.error("Failed to save tags"); 
        console.error(tagError);
      }
    }
    
    setBusy(false);
    toast.success(post ? "Post updated" : "Post created");
    await onSave();
  }

  return (
    <div className={TW.overlay} onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={TW.modal} onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-between items-center mb-6">
          <div className={TW.fTitle}>{post ? "Edit Post" : "New Blog Post"}</div>
          <button onClick={onClose} className={TW.iconBtn}><X size={16} /></button>
        </div>
        <form onSubmit={save}>
          <div className={TW.mSeg}>
            <button type="button" className={cn(TW.mSegTab, lang === "en" && TW.mSegAct)} onClick={() => setLang("en")}>
              English
              <span className={cn("w-1.5 h-1.5 rounded-full", form.title.trim() ? "bg-current opacity-70" : "bg-current opacity-20")} />
            </button>
            <button type="button" className={cn(TW.mSegTab, lang === "fr" && TW.mSegAct)} onClick={() => setLang("fr")}>
              Français
              <span className={cn("w-1.5 h-1.5 rounded-full", form.title_fr.trim() ? "bg-current opacity-70" : "bg-current opacity-20")} />
            </button>
          </div>
          <div className={TW.field}><label className={TW.label}>Title {lang === "en" ? "*" : "(French)"}</label>
            <input
              className={TW.input}
              value={lang === "en" ? form.title : form.title_fr}
              onChange={(e) => {
                if (lang === "en") { setF("title", e.target.value); if (!post) setF("slug", slugify(e.target.value)); }
                else setF("title_fr", e.target.value);
              }}
              placeholder={lang === "en" ? "Post title" : "Titre du post"}
              required={lang === "en"}
            />
          </div>
          <div className={TW.fRow}>
            <div className={TW.field}><label className={TW.label}>Slug *</label><input className={TW.input} value={form.slug} onChange={(e) => setF("slug", e.target.value)} placeholder="url-slug" required /></div>
            <div className={TW.field}><label className={TW.label}>Category *</label>
              <select className={TW.select} value={CATEGORIES.includes(form.category as DefaultCategory) ? form.category : "_custom"} onChange={(e) => {
                if (e.target.value !== "_custom") setF("category", e.target.value);
                else setF("category", "");
              }}>
                <option value="faith">Faith</option>
                <option value="problems-and-solutions">Problems &amp; Solutions</option>
                <option value="wisdom">Wisdom</option>
                <option value="leadership">Leadership</option>
                <option value="_custom">+ New category…</option>
              </select>
              {(!CATEGORIES.includes(form.category as DefaultCategory) || form.category === "") && (
                <input
                  className={cn(TW.input, "mt-2")}
                  value={form.category === "_custom" ? "" : form.category}
                  onChange={(e) => setF("category", e.target.value)}
                  placeholder="Type new category name…"
                  required
                />
              )}
            </div>
          </div>
          <div className={TW.fRow}>
            <div className={TW.field}>
              <label className={TW.label}>Blog Series (optional)</label>
              <select 
                className={TW.select} 
                value={form.series_id || ""} 
                onChange={(e) => setF("series_id", e.target.value || null)}
              >
                <option value="">No Series</option>
                {series.map((s) => (
                  <option key={s.id} value={s.id}>{s.name_en} / {s.name_fr}</option>
                ))}
              </select>
            </div>
            {form.series_id && (
              <div className={TW.field}>
                <label className={TW.label}>Order in Series</label>
                <input 
                  className={TW.input} 
                  type="number" 
                  min={0} 
                  value={form.series_order} 
                  onChange={(e) => setF("series_order", parseInt(e.target.value, 10) || 0)} 
                />
              </div>
            )}
          </div>
          
          <div className={TW.field}>
            <label className={TW.label}>Tags (select all that apply)</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-2">
              {tags.map((tag) => (
                <label 
                  key={tag.id} 
                  className="flex items-center gap-2 p-2 rounded border border-white/10 hover:bg-white/5 cursor-pointer transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={selectedTags.includes(tag.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTags([...selectedTags, tag.id]);
                      } else {
                        setSelectedTags(selectedTags.filter(id => id !== tag.id));
                      }
                    }}
                    className="w-4 h-4 cursor-pointer accent-[#7b8ffc]"
                  />
                  <div className="flex items-center gap-2 flex-1">
                    <div 
                      className="w-3 h-3 rounded-full flex-shrink-0" 
                      style={{ backgroundColor: tag.color }}
                    />
                    <span className="text-sm text-white/80">{tag.name_en}</span>
                  </div>
                </label>
              ))}
            </div>
            {tags.length === 0 && (
              <p className="text-xs text-white/30 mt-2">No tags available. Create tags in the Tags tab first.</p>
            )}
          </div>
          
          <div className={TW.field}><label className={TW.label}>Excerpt {lang === "fr" && "(French)"}</label>
            <textarea
              className={cn(TW.tarea, "min-h-[80px]")}
              value={lang === "en" ? form.excerpt : form.excerpt_fr}
              onChange={(e) => setF(lang === "en" ? "excerpt" : "excerpt_fr", e.target.value)}
              placeholder={lang === "en" ? "Short summary…" : "Résumé court…"}
            />
          </div>
          <BlogContentBuilder
            label={lang === "en" ? "Content" : "Content (French)"}
            value={lang === "en" ? form.content : form.content_fr}
            onChange={(v) => setF(lang === "en" ? "content" : "content_fr", v)}
            placeholder={lang === "en" ? undefined : "<p>Article complet…</p>"}
          />
          <div className={TW.fRow}>
            <div className={TW.field}>
              <label className={TW.label}>Cover Photo</label>
              <label className={cn(TW.input, "flex items-center gap-3 cursor-pointer py-2.5 px-4 border-dashed")}>
                <input type="file" accept="image/*" className="hidden" onChange={handleCoverPhoto} disabled={uploading.cover} />
                {uploading.cover ? (
                  <span className="text-white/40 text-sm">Uploading…</span>
                ) : form.featured_image_url ? (
                  <><img src={form.featured_image_url} alt="cover" className="w-10 h-10 object-cover rounded" /><span className="text-white/50 text-xs truncate max-w-[140px]">{form.featured_image_url.split("/").pop()}</span></>
                ) : (
                  <span className="text-white/30 text-sm">Click to upload cover photo…</span>
                )}
              </label>
            </div>
            <div className={TW.field}><label className={TW.label}>Read Time (min)</label><input className={TW.input} type="number" min={1} max={60} value={form.read_time_minutes} onChange={(e) => setF("read_time_minutes", parseInt(e.target.value, 10) || 5)} /></div>
          </div>
          <div className={TW.field}>
            <label className={TW.label}>YouTube Video URL (optional – auto-shows thumbnail on card)</label>
            <input className={TW.input} value={form.youtube_url} onChange={(e) => setF("youtube_url", e.target.value)} placeholder="https://www.youtube.com/watch?v=..." />
          </div>
          <div className={TW.field}>
            <label className={TW.label}>Summary Infographic {lang === "fr" && "(French)"}</label>
            <label className={cn(TW.input, "flex items-center gap-3 cursor-pointer py-2.5 px-4 border-dashed")}>
              <input type="file" accept="image/*" className="hidden" onChange={lang === "en" ? handleInfographieEn : handleInfographieFr} disabled={lang === "en" ? uploading.infographieEn : uploading.infographieFr} />
              {(lang === "en" ? uploading.infographieEn : uploading.infographieFr) ? (
                <span className="text-white/40 text-sm">Uploading…</span>
              ) : (lang === "en" ? form.infographie_url_en : form.infographie_url_fr) ? (
                <>
                  <img src={lang === "en" ? form.infographie_url_en : form.infographie_url_fr} alt="infographic" className="w-10 h-10 object-cover rounded" />
                  <span className="text-white/50 text-xs truncate max-w-[140px]">{(lang === "en" ? form.infographie_url_en : form.infographie_url_fr).split("/").pop()}</span>
                </>
              ) : (
                <span className="text-white/30 text-sm">Upload {lang === "en" ? "EN" : "FR"} infographic…</span>
              )}
            </label>
          </div>
          <div className="flex items-center gap-3 mb-5 py-4 border-y border-white/[.05]">
            <label className="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" checked={form.published} onChange={() => setF("published", !form.published)} className="sr-only peer" />
              <div className="w-10 h-5 bg-white/10 rounded-full peer-checked:bg-[rgba(84,108,250,.7)] after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
            </label>
            <span className="font-poppins text-[9px] tracking-[.1em] text-white/50">{form.published ? "Published — visible on site" : "Draft — not visible"}</span>
          </div>
          <div className="flex gap-2.5 justify-end mt-6">
            <button type="button" className={cn(TW.btn, TW.ghost)} onClick={onClose}>Cancel</button>
            <button type="submit" className={cn(TW.btn, TW.gold)} disabled={busy}>{busy ? "Saving..." : post ? "Save Changes" : "Create Post"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
