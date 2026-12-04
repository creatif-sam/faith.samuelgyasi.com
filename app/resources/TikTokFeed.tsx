"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import { TIKTOK_HANDLE as HANDLE, TIKTOK_PROFILE as PROFILE } from "./tiktok";
const SCRIPT_SRC = "https://www.tiktok.com/embed.js";

export const tiktokCss = `
.lib-tt {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 8% 96px;
}
.lib-tt-head {
  display: flex; align-items: flex-end; justify-content: space-between; gap: 16px 32px; flex-wrap: wrap;
  padding-top: 56px; border-top: 1px solid var(--lib-line); margin-bottom: 32px;
}
.lib-tt-head:last-child { margin-bottom: 0; }
.lib-tt-title {
  font-family: var(--font-playfair), 'Playfair Display', serif;
  font-size: clamp(28px, 3.2vw, 40px); font-weight: 700; line-height: 1.1; color: var(--lib-ink);
  margin-top: 4px;
}
.lib-tt-sub {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  font-size: 15px; font-weight: 300; line-height: 1.7; color: var(--lib-muted); max-width: 520px; margin-top: 10px;
}
.lib-tt-follow {
  display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 20px;
  border-radius: 999px; background: #546cfa; color: #fff; text-decoration: none;
  font-family: var(--font-poppins), 'Poppins', sans-serif; font-size: 14px; font-weight: 500;
  transition: background .2s;
}
.lib-tt-follow:hover { background: #3d54e0; }
.lib-tt-follow:focus-visible { outline: 2px solid var(--lib-accent); outline-offset: 3px; }
.lib-tt-frame {
  display: flex; justify-content: center;
  min-height: 420px;
  background: var(--lib-card); border: 1px solid var(--lib-line); border-radius: 10px;
  padding: 24px 12px;
}
.lib-tt-host { width: 100%; display: flex; justify-content: center; }
.lib-tt-host:empty { display: none; }
.lib-tt-frame .tiktok-embed { margin: 0 auto !important; width: 100%; border: 0; padding: 0; }
.lib-tt-wait {
  align-self: center; padding: 40px 0; text-align: center;
  font-family: var(--font-poppins), 'Poppins', sans-serif; font-size: 14px; color: var(--lib-muted);
}
.lib-tt-wait a { color: var(--lib-accent); }
@media (max-width: 768px) {
  .lib-tt { padding: 0 6% 72px; }
  .lib-tt-head { padding-top: 40px; margin-bottom: 24px; }
  .lib-tt-frame { padding: 16px 0; border-left: 0; border-right: 0; border-radius: 0; margin: 0 -6%; }
}
`;

/**
 * TikTok's creator embed: the latest videos from the profile, kept up to date
 * by TikTok. Its script is only fetched once the section is close to the
 * screen, so visitors who never scroll this far don't load it at all.
 */
export function TikTokFeed({ lang, embeddable }: { lang: Lang; embeddable: boolean }) {
  const frameRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  // Wait until the section is within a screen of being visible.
  useEffect(() => {
    const el = frameRef.current;
    if (!embeddable || !el || near) return;
    if (!("IntersectionObserver" in window)) { setNear(true); return; }
    const io = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) { setNear(true); io.disconnect(); } },
      { rootMargin: "600px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near, embeddable]);

  // Put the embed in place and (re)load TikTok's script, which turns it into
  // the video player. The markup is added by hand rather than by React because
  // TikTok's script replaces it, and React must not try to reconcile it later.
  useEffect(() => {
    const el = hostRef.current;
    if (!near || !el) return;
    el.innerHTML = `
      <blockquote class="tiktok-embed" cite="${PROFILE}" data-unique-id="${HANDLE}"
        data-embed-type="creator" data-embed-from="oembed" style="max-width: 720px; min-width: 288px;">
        <section class="lib-tt-wait"><a target="_blank" rel="noopener noreferrer" href="${PROFILE}?refer=creator_embed">TikTok · @${HANDLE}</a></section>
      </blockquote>`;
    // A fresh script each time, so the embed also builds after moving between
    // pages without a full reload.
    document.querySelectorAll(`script[src="${SCRIPT_SRC}"]`).forEach((s) => s.remove());
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    document.body.appendChild(script);
    return () => { el.innerHTML = ""; };
  }, [near]);

  const fr = lang === "fr";

  return (
    <section className="lib-tt" aria-labelledby="lib-tt-title">
      <div className="lib-tt-head">
        <div>
          <div className="lib-eyebrow" style={{ marginBottom: 0 }}>TikTok</div>
          <h2 id="lib-tt-title" className="lib-tt-title">
            {embeddable ? (fr ? "Mes dernières vidéos" : "My latest videos") : (fr ? "Suivez-moi sur TikTok" : "Follow me on TikTok")}
          </h2>
          <p className="lib-tt-sub">
            {fr
              ? "De courts messages sur la foi, le leadership et la marche avec Dieu, publiés sur TikTok."
              : "Short messages on faith, leadership and walking with God, posted on TikTok."}
          </p>
        </div>
        <a href={PROFILE} target="_blank" rel="noopener noreferrer" className="lib-tt-follow">
          {fr ? "Suivre" : "Follow"} @{HANDLE} <ArrowUpRight size={15} aria-hidden />
        </a>
      </div>

      {/* When TikTok won't embed the profile, the heading and button are enough. */}
      {embeddable && <div className="lib-tt-frame" ref={frameRef}>
        {/* Filled by hand below; React keeps out of it. Until TikTok's player
            takes over (or if it can't load) it shows a link to the profile. */}
        <div ref={hostRef} className="lib-tt-host" />
        {!near && (
          <p className="lib-tt-wait">
            <a href={PROFILE} target="_blank" rel="noopener noreferrer">TikTok · @{HANDLE}</a>
          </p>
        )}
      </div>}
    </section>
  );
}
