"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, Check, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import { HoneypotField } from "@/components/HoneypotField";
import { useHoneypot } from "@/lib/useHoneypot";

const ft = {
  tagline:       { en: "Rooted in the Word.\u2003Walking by Faith.\u2003Living for His Glory.", fr: "Ancr\u00e9 dans la Parole.\u2003Marchant par la Foi.\u2003Vivant pour Sa Gloire." },
  nlEyebrow:     { en: "A note from Samuel",                  fr: "Un mot de Samuel" },
  nlHeading:     { en: "Letters for the journey",             fr: "Des lettres pour le chemin" },
  nlSub:         { en: "Now and then I write about what God is teaching me through Scripture and prayer. If you\u2019d like those letters in your inbox, leave your email below.", fr: "De temps en temps, j\u2019\u00e9cris sur ce que Dieu m\u2019enseigne \u00e0 travers les \u00c9critures et la pri\u00e8re. Si vous souhaitez recevoir ces lettres, laissez votre e-mail ci-dessous." },
  interestedIn:  { en: "What would you like to hear more about?", fr: "De quoi aimeriez-vous que je parle davantage\u00a0?" },
  optional:      { en: "optional",                            fr: "facultatif" },
  namePh:        { en: "First name",                          fr: "Pr\u00e9nom" },
  nameLabel:     { en: "First name (optional)",               fr: "Pr\u00e9nom (facultatif)" },
  emailPh:       { en: "Email address",                       fr: "Adresse e-mail" },
  emailLabel:    { en: "Email address",                       fr: "Adresse e-mail" },
  btnIdle:       { en: "Subscribe",                           fr: "S\u2019abonner" },
  btnLoading:    { en: "Subscribing\u2026",                  fr: "Inscription\u2026" },
  fine:          { en: "No spam, ever. Your email stays private.", fr: "Jamais de spam. Votre e-mail reste priv\u00e9." },
  errEmail:      { en: "That email doesn\u2019t look quite right. Could you check it?", fr: "Cet e-mail ne semble pas correct. Pouvez-vous le v\u00e9rifier\u00a0?" },
  errGeneric:    { en: "Something went wrong on my side. Please try again in a moment.", fr: "Un probl\u00e8me est survenu de mon c\u00f4t\u00e9. Veuillez r\u00e9essayer dans un instant." },
  doneTitle:     { en: "Thank you{name}!",                    fr: "Merci{name}\u00a0!" },
  doneBody:      { en: "You\u2019re on the list. The next letter will find its way to you.", fr: "Vous \u00eates inscrit. La prochaine lettre arrivera jusqu\u2019\u00e0 vous." },
  alreadyTitle:  { en: "You\u2019re already on the list",    fr: "Vous \u00eates d\u00e9j\u00e0 inscrit" },
  alreadyBody:   { en: "Thank you for being here. The next letter will reach you as usual.", fr: "Merci d\u2019\u00eatre l\u00e0. La prochaine lettre vous parviendra comme d\u2019habitude." },
  colExplore:    { en: "Explore",     fr: "Explorer"    },
  colDiscover:   { en: "Discover",    fr: "D\u00e9couvrir" },
  colConnect:    { en: "Connect",     fr: "Contact"     },
  colLegal:      { en: "Legal",       fr: "L\u00e9gal"  },
  linkFaith:     { en: "Faith & Beliefs", fr: "Foi & Convictions" },
  linkJournal:   { en: "Journal",     fr: "Journal"     },
  linkStory:     { en: "My Story",    fr: "Mon Histoire"},
  linkResources: { en: "Resources",   fr: "Ressources"  },
  linkAnalyzer:  { en: "Faith Analyzer", fr: "Analyseur de Foi" },
  linkCredo:     { en: "Credo",       fr: "Credo"       },
  linkTestimonials: { en: "Testimonials", fr: "T\u00e9moignages" },
  linkUpcoming:  { en: "Upcoming",    fr: "\u00c0 Venir" },
  linkEmail:     { en: "Email",       fr: "Email"       },
  linkPrivacy:   { en: "Privacy Policy", fr: "Politique de Confidentialit\u00e9" },
  copyright:     { en: "All rights reserved.", fr: "Tous droits réservés." },
  builtWith:     { en: "Built with purpose", fr: "Construit avec intention" },
};

const INTERESTS = [
  { value: "faith",        en: "Faith & Spirituality", fr: "Foi & Spiritualit\u00e9" },
  { value: "theology",     en: "Theology",             fr: "Th\u00e9ologie"          },
  { value: "prayer",       en: "Prayer & Devotion",    fr: "Pri\u00e8re & D\u00e9votion" },
  { value: "scripture",    en: "Scripture Study",      fr: "\u00c9tude des \u00c9critures" },
  { value: "discipleship", en: "Discipleship",         fr: "Disciples"               },
];

const socialLinks = [
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/samuel-k-gyasi/",
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
        <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/samuel_gsi?igsh=MWswMzRycjk1dXZ0cw==",
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
      </svg>
    ),
  },
  {
    label: "Facebook",
    href: "https://web.facebook.com/samuel.kobinagyasi/",
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
  {
    label: "TikTok",
    href: "https://www.tiktok.com/@samuel_gsi?_r=1&_t=ZS-94iqxzPNKqm",
    icon: (
      <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.33 6.33 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.33-6.34V8.95a8.17 8.17 0 0 0 4.78 1.52V7a4.85 4.85 0 0 1-1.01-.31z" />
      </svg>
    ),
  },
];

export function SiteFooter({ showNewsletter = true }: { showNewsletter?: boolean } = {}) {
  const { lang } = useLang();
  const [name, setName]           = useState("");
  const [email, setEmail]         = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [status, setStatus]       = useState<"idle" | "loading" | "done" | "already" | "error">("idle");
  const [emailError, setEmailError] = useState(false);
  const [showTopics, setShowTopics] = useState(false);
  const [doneName, setDoneName]   = useState("");
  const emailRef                  = useRef<HTMLInputElement>(null);
  const resultRef                 = useRef<HTMLDivElement>(null);
  const honeypot                  = useHoneypot();

  function toggleInterest(value: string) {
    setInterests((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  }

  function finish(result: "done" | "already") {
    setDoneName(name.trim().split(/\s+/)[0] ?? "");
    setStatus(result);
    setName("");
    setEmail("");
    setInterests([]);
    // Move focus to the thank-you note so screen readers announce it.
    requestAnimationFrame(() => resultRef.current?.focus());
  }

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setEmailError(true);
      emailRef.current?.focus();
      return;
    }
    if (honeypot.isBot()) {
      // Pretend success so the bot doesn't learn it was caught.
      finish("done");
      return;
    }
    setStatus("loading");
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from("newsletter_subscribers")
        .insert({ name: name.trim() || null, email: cleanEmail, interests });
      if (error && error.code === "23505") finish("already");
      else if (error) throw error;
      else finish("done");
    } catch {
      setStatus("error");
    }
  }

  const busy = status === "loading";
  const finished = status === "done" || status === "already";

  return (
    <>
      {/* ── NEWSLETTER (above footer; hidden on sign-in and account pages) ── */}
      {showNewsletter && (
        <section className="sf-newsletter" aria-labelledby="sf-nl-heading">
          <div className="sf-nl-card">
            <div className="sf-nl-from">
              <Image src="/samuel-avatar.jpg" alt="" width={44} height={44} className="sf-nl-avatar" />
              <span className="sf-nl-eyebrow">{ft.nlEyebrow[lang]}</span>
            </div>

            {finished ? (
              <div ref={resultRef} tabIndex={-1} role="status" className="sf-nl-done">
                <h2 id="sf-nl-heading" className="sf-nl-heading">
                  {status === "already"
                    ? ft.alreadyTitle[lang]
                    : ft.doneTitle[lang].replace("{name}", doneName ? `, ${doneName}` : "")}
                </h2>
                <p className="sf-nl-sub">{status === "already" ? ft.alreadyBody[lang] : ft.doneBody[lang]}</p>
              </div>
            ) : (
              <>
                <h2 id="sf-nl-heading" className="sf-nl-heading">{ft.nlHeading[lang]}</h2>
                <p className="sf-nl-sub">{ft.nlSub[lang]}</p>

                <form
                  className="sf-nl-form"
                  onSubmit={handleSubscribe}
                  onFocus={() => setShowTopics(true)}
                  noValidate
                >
                  <HoneypotField inputRef={honeypot.inputRef} />
                  <div className="sf-nl-fields">
                    <label className="sf-nl-field sf-nl-field--name">
                      <span className="sr-only">{ft.nameLabel[lang]}</span>
                      <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={ft.namePh[lang]}
                        className="sf-nl-input"
                        disabled={busy}
                        autoComplete="given-name"
                        maxLength={80}
                      />
                    </label>
                    <label className="sf-nl-field sf-nl-field--email">
                      <span className="sr-only">{ft.emailLabel[lang]}</span>
                      <input
                        ref={emailRef}
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        enterKeyHint="send"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (emailError) setEmailError(false);
                          if (status === "error") setStatus("idle");
                        }}
                        placeholder={ft.emailPh[lang]}
                        className="sf-nl-input"
                        disabled={busy}
                        aria-invalid={emailError || undefined}
                        aria-describedby={emailError ? "sf-nl-email-error" : undefined}
                      />
                    </label>
                    <button type="submit" className="sf-nl-btn" disabled={busy}>
                      {busy && <Loader2 size={15} className="sf-nl-spin" aria-hidden />}
                      {busy ? ft.btnLoading[lang] : ft.btnIdle[lang]}
                    </button>
                  </div>

                  {emailError && (
                    <p id="sf-nl-email-error" className="sf-nl-error" role="alert">{ft.errEmail[lang]}</p>
                  )}
                  {status === "error" && (
                    <p className="sf-nl-error" role="alert">{ft.errGeneric[lang]}</p>
                  )}

                  {/* Topics appear once the visitor starts filling in the form. */}
                  <div className={`sf-nl-topics${showTopics ? " is-open" : ""}`} aria-hidden={!showTopics}>
                    <div className="sf-nl-topics-inner">
                      <p className="sf-nl-topics-label" id="sf-nl-topics-label">
                        {ft.interestedIn[lang]} <span>({ft.optional[lang]})</span>
                      </p>
                      <div className="sf-nl-pills" role="group" aria-labelledby="sf-nl-topics-label">
                        {INTERESTS.map((item) => {
                          const on = interests.includes(item.value);
                          return (
                            <button
                              key={item.value}
                              type="button"
                              className={`sf-nl-pill${on ? " sf-nl-pill--active" : ""}`}
                              aria-pressed={on}
                              tabIndex={showTopics ? 0 : -1}
                              onClick={() => toggleInterest(item.value)}
                              disabled={busy}
                            >
                              {on && <Check size={13} strokeWidth={2.5} aria-hidden />}
                              {item[lang]}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <p className="sf-nl-fine">{ft.fine[lang]}</p>
                </form>
              </>
            )}
          </div>
        </section>
      )}

      <footer className="sf-footer">
      <div className="sf-top">
        <div className="sf-brand">
          <div className="sf-brand-name">
            <Image src="/logo-mark.svg" alt="" width={34} height={32} className="sf-brand-mark" unoptimized />
            Samuel Kobina Gyasi
          </div>
          <p className="sf-brand-tagline">{ft.tagline[lang]}</p>
        </div>
        <div className="sf-social-row">
          {socialLinks.map((s) => (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              className="sf-social-icon"
            >
              {s.icon}
            </a>
          ))}
        </div>
      </div>

      {/* ── DIVIDER ── */}
      <div className="sf-rule" />

      {/* ── LINKS COLUMNS ── */}
      <div className="sf-columns">
        <div className="sf-col">
          <p className="sf-col-label">{ft.colExplore[lang]}</p>
          <ul className="sf-col-list">
            <li><Link href={localizedHref(lang, "/faith")}     className="sf-col-link">{ft.linkFaith[lang]}</Link></li>
            <li><Link href={localizedHref(lang, "/blog")}      className="sf-col-link">{ft.linkJournal[lang]}</Link></li>
            <li><Link href={localizedHref(lang, "/my-story")}  className="sf-col-link">{ft.linkStory[lang]}</Link></li>
            <li><Link href={localizedHref(lang, "/resources")} className="sf-col-link">{ft.linkResources[lang]}</Link></li>
          </ul>
        </div>

        <div className="sf-col">
          <p className="sf-col-label">{ft.colDiscover[lang]}</p>
          <ul className="sf-col-list">
            <li><Link href={localizedHref(lang, "/faith-analyzer")} className="sf-col-link">{ft.linkAnalyzer[lang]}</Link></li>
            <li><Link href={localizedHref(lang, "/credo")}          className="sf-col-link">{ft.linkCredo[lang]}</Link></li>
            <li><Link href={localizedHref(lang, "/testimonials")}   className="sf-col-link">{ft.linkTestimonials[lang]}</Link></li>
            <li><Link href={localizedHref(lang, "/upcoming")}       className="sf-col-link">{ft.linkUpcoming[lang]}</Link></li>
          </ul>
        </div>

        <div className="sf-col">
          <p className="sf-col-label">{ft.colConnect[lang]}</p>
          <ul className="sf-col-list">
            <li><a href="mailto:impact@samuelgyasi.com" className="sf-col-link">{ft.linkEmail[lang]}</a></li>
            {socialLinks.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="sf-col-link" style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                  {s.label} <ArrowUpRight size={11} />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="sf-col">
          <p className="sf-col-label">{ft.colLegal[lang]}</p>
          <ul className="sf-col-list">
            <li><Link href={localizedHref(lang, "/privacy")} className="sf-col-link">{ft.linkPrivacy[lang]}</Link></li>
          </ul>
        </div>
      </div>

      {/* ── BOTTOM BAR ── */}
      <div className="sf-rule" />
      <div className="sf-bottom">
        <span className="sf-copy" suppressHydrationWarning>© {new Date().getFullYear()} Samuel Kobina Gyasi. {ft.copyright[lang]}</span>
        <span className="sf-credit">{ft.builtWith[lang]} · samuelgyasi.com</span>
      </div>
    </footer>
    </>
  );
}
