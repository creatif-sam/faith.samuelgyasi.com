"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import { SectionLabel } from "@/components/atoms/SectionLabel";
import { ScrollReveal } from "@/components/molecules/ScrollReveal";

interface BlogPost {
  id: string;
  title: string;
  title_fr?: string | null;
  slug: string;
  category: string;
  excerpt: string | null;
  excerpt_fr?: string | null;
  read_time_minutes: number;
  featured_image_url: string | null;
  created_at: string;
}

export function LatestBlogsSection() {
  const { lang } = useLang();
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const fr = lang === "fr";

  const tr = {
    label: fr ? "Journal de Foi" : "Faith Journal",
    title: fr ? "Dernières Réflexions" : "Latest Reflections",
    subtitle: fr
      ? "Écrits récents sur les Écritures, les convictions sacrées et la pratique quotidienne de faire confiance à Dieu."
      : "Recent writings on Scripture, sacred conviction, and the daily practice of trusting God.",
    readReflection: fr ? "Lire la réflexion" : "Read reflection",
    viewAll: fr ? "Voir toutes les réflexions" : "View all reflections",
    minRead: fr ? "min de lecture" : "min read",
  };

  useEffect(() => {
    const fetchPosts = async () => {
      const supabase = createClient();
      const { data } = await supabase
        .from("blog_posts")
        .select("id,title,title_fr,slug,category,excerpt,excerpt_fr,read_time_minutes,featured_image_url,created_at")
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(3);
      if (data) setPosts(data);
    };
    fetchPosts();
  }, []);

  if (posts.length === 0) return null;

  return (
    <section id="latest-reflections" className="portfolio-section lb-section">
      <div className="section-inner">
        <SectionLabel>{tr.label}</SectionLabel>

        <ScrollReveal className="lb-header">
          <h2 className="lb-title">{tr.title}</h2>
          <p className="lb-sub">{tr.subtitle}</p>
        </ScrollReveal>

        <div className={`lb-grid lb-grid--${posts.length}`}>
          {posts.map((post, i) => {
            const title = fr && post.title_fr ? post.title_fr : post.title;
            const excerpt = fr && post.excerpt_fr ? post.excerpt_fr : post.excerpt;
            const href = localizedHref(lang, `/blog/${post.slug}`);
            const date = new Date(post.created_at).toLocaleDateString(fr ? "fr-FR" : "en-GB", {
              day: "numeric", month: "long", year: "numeric",
            });

            return (
              <ScrollReveal key={post.id} delay={`${i * 0.08}s`} className="lb-reveal">
                <article className="lb-card">
                  {post.featured_image_url && (
                    <Link href={href} className="lb-cover" tabIndex={-1} aria-hidden>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={post.featured_image_url} alt="" loading="lazy" decoding="async" />
                    </Link>
                  )}
                  <div className="lb-body">
                    <span className="lb-tag">{post.category}</span>
                    <h3 className="lb-card-title">
                      <Link href={href}>{title}</Link>
                    </h3>
                    {excerpt && <p className="lb-excerpt">{excerpt}</p>}
                    <div className="lb-foot">
                      <span className="lb-meta">
                        {date} <span aria-hidden>·</span> {post.read_time_minutes} {tr.minRead}
                      </span>
                      <Link href={href} className="lb-cta" aria-label={`${tr.readReflection}: ${title}`}>
                        {tr.readReflection} <ArrowRight size={14} aria-hidden />
                      </Link>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        <div className="lb-all">
          <Link href={localizedHref(lang, "/blog")} className="lb-all-btn">
            {tr.viewAll} <ArrowRight size={15} aria-hidden />
          </Link>
        </div>
      </div>
    </section>
  );
}
