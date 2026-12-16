"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeMenu } from "@/components/theme-switcher";
import { LanguageSwitcher } from "@/components/language-switcher";
import { AccountLinks, AccountMenu, useAccount } from "@/components/account-menu";
import { useLang } from "@/lib/i18n";
import { localizedHref } from "@/lib/i18n/locale";
import { navTranslations as t } from "@/lib/i18n/nav";
import type { ResourceSection } from "@/lib/resourceSections";
import { BookOpen, ChevronDown, GraduationCap, Headphones, PlayCircle, Star } from "lucide-react";

export function Navbar({ signedInHint = false, sections }: { signedInHint?: boolean; sections: ResourceSection[] }) {
  const [open, setOpen]         = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname                = usePathname();
  const { lang }                = useLang();
  const account                 = useAccount(signedInHint);

  const navLinks = [
    { path: "/faith-analyzer", label: t.analyzer[lang]  },
    { path: "/blog",           label: t.blog[lang]      },
    { path: "/credo",          label: t.credo[lang]     },
    { path: "/my-story",       label: t.story[lang]     },
    { path: "/resources",      label: t.resources[lang] },
    { path: "/upcoming",       label: t.upcoming[lang]  },
  ].map((l) => ({ ...l, href: localizedHref(lang, l.path) }));

  // The pages under Resources, offered as a dropdown (desktop) and as
  // indented links under Resources (phone menu). Empty pages are left out.
  const resourceLinks = [
    { path: "/resources/ebooks",  icon: BookOpen,   label: t.ebooks[lang],  hint: t.ebooksHint[lang]  },
    { path: "/resources/reviews", icon: Star,       label: t.reviews[lang], hint: t.reviewsHint[lang] },
    { path: "/resources/audio",   icon: Headphones, label: t.audio[lang],   hint: t.audioHint[lang]   },
    { path: "/resources/visual",  icon: PlayCircle, label: t.visual[lang],  hint: t.visualHint[lang]  },
    { path: "/resources/trainings", icon: GraduationCap, label: t.trainings[lang], hint: t.trainingsHint[lang] },
  ].filter((l) => (sections as string[]).includes(l.path.split("/").pop()!)).map((l) => ({ ...l, href: localizedHref(lang, l.path) }));

  const [resOpen, setResOpen] = useState(false);
  const resRef   = useRef<HTMLLIElement>(null);
  const resTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverAt  = useRef(0);
  const showRes  = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return; // touch opens it with the arrow instead
    if (resTimer.current) clearTimeout(resTimer.current);
    if (!resOpen) hoverAt.current = Date.now();
    setResOpen(true);
  };
  // A short delay, so moving the pointer from the link down into the menu doesn't close it.
  const hideRes  = (e: React.PointerEvent) => { if (e.pointerType !== "mouse") return; if (resTimer.current) clearTimeout(resTimer.current); resTimer.current = setTimeout(() => setResOpen(false), 150); };
  useEffect(() => () => { if (resTimer.current) clearTimeout(resTimer.current); }, []);

  // Close the dropdown on a click elsewhere.
  useEffect(() => {
    if (!resOpen) return;
    const onDown = (e: PointerEvent) => { if (!resRef.current?.contains(e.target as Node)) setResOpen(false); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [resOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      {/* ── NAV BAR ── */}
      <nav className={`portfolio-nav nav-modern ${scrolled ? "nav-scrolled" : ""}`}>
        <Link
          href={localizedHref(lang, "/")}
          className="nav-logo-modern"
          onClick={close}
          aria-label={lang === "fr" ? "Samuel Kobina Gyasi, accueil" : "Samuel Kobina Gyasi, home"}
        >
          <Image src="/logo-mark.svg" alt="" width={36} height={34} className="nav-logo-mark" priority unoptimized />
          <span className="nav-logo-name" aria-hidden>Samuel Kobina Gyasi</span>
        </Link>

        {/* Desktop links */}
        <ul className="nav-links nav-desktop nav-modern-links">
          {navLinks.map((l) => l.path === "/resources" && resourceLinks.length > 0 ? (
            <li
              key={l.path}
              ref={resRef}
              className={`nav-has-menu${resOpen ? " is-open" : ""}`}
              onPointerEnter={showRes}
              onPointerLeave={hideRes}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setResOpen(false); }}
              onKeyDown={(e) => {
                if (e.key === "Escape" && resOpen) {
                  setResOpen(false);
                  (e.currentTarget.querySelector(".nav-menu-toggle") as HTMLButtonElement | null)?.focus();
                }
              }}
            >
              <Link href={l.href} className={pathname.startsWith(l.href) ? "nav-active" : ""}>
                {l.label}
              </Link>
              <button
                type="button"
                className="nav-menu-toggle"
                aria-expanded={resOpen}
                aria-controls="nav-res-menu"
                aria-label={t.resourcesMenu[lang]}
                // Hovering already opened it: a click right after shouldn't close it again.
                onClick={() => setResOpen((o) => (o && Date.now() - hoverAt.current < 600 ? true : !o))}
              >
                <ChevronDown size={14} aria-hidden />
              </button>
              <div id="nav-res-menu" className="nav-menu" hidden={!resOpen}>
                <ul>
                  {resourceLinks.map((r) => {
                    const Icon = r.icon;
                    return (
                      <li key={r.path}>
                        <Link
                          href={r.href}
                          className={`nav-menu-item${pathname.startsWith(r.href) ? " is-current" : ""}`}
                          aria-current={pathname.startsWith(r.href) ? "page" : undefined}
                          onClick={() => setResOpen(false)}
                        >
                          <span className="nav-menu-icon"><Icon size={18} aria-hidden /></span>
                          <span className="nav-menu-text">
                            <span className="nav-menu-label">{r.label}</span>
                            <span className="nav-menu-hint">{r.hint}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </li>
          ) : (
            <li key={l.path}>
              <Link
                href={l.href}
                className={pathname.startsWith(l.href) ? "nav-active" : ""}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="nav-controls">
          <LanguageSwitcher />

          <ThemeMenu />

          <div className="nav-account">
            <AccountMenu {...account} />
          </div>
        </div>

        {/* Hamburger */}
        <button
          className={`nav-burger ${open ? "nav-burger--open" : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <span /><span /><span />
        </button>
      </nav>

      {/* ── MOBILE DRAWER ── */}
      <div className={`nav-drawer ${open ? "nav-drawer--open" : ""}`} aria-hidden={!open} inert={!open}>
        <button className="nav-drawer-close" aria-label="Close menu" onClick={close}>
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <line x1="2" y1="2" x2="18" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="18" y1="2" x2="2" y2="18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </button>
        <div className="nav-drawer-inner">
          <ul className="nd-links">
            {navLinks.map((l, i) => (
              <li key={l.href} style={{ "--i": i } as React.CSSProperties}>
                <Link href={l.href} onClick={close}>{l.label}</Link>
                {l.path === "/resources" && resourceLinks.length > 0 && (
                  <ul className="nd-sublinks">
                    {resourceLinks.map((r) => (
                      <li key={r.path}>
                        <Link href={r.href} onClick={close}>{r.label}</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>

          <div className="nd-bottom">
            <AccountLinks {...account} onNavigate={close} />
            <div className="nd-controls">
              <LanguageSwitcher variant="full" onSwitch={close} />
            </div>
            <a href="mailto:impact@samuelgyasi.com" className="nd-email">impact@samuelgyasi.com</a>
          </div>
        </div>
      </div>

      {open && <div className="nav-backdrop" onClick={close} aria-hidden />}
    </>
  );
}