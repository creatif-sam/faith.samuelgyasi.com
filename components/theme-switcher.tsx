"use client";

// Theme menu for the site header: Light, Dark, or Auto (follows the device).
// Switching cross-fades the whole page (View Transitions) where supported.
import { useTheme } from "next-themes";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Check, Monitor, Moon, Sun, type LucideIcon } from "lucide-react";
import { useLang } from "@/lib/i18n";

type ThemeChoice = "light" | "dark" | "system";

const OPTIONS: { value: ThemeChoice; icon: LucideIcon; label: { en: string; fr: string } }[] = [
  { value: "light", icon: Sun, label: { en: "Light", fr: "Clair" } },
  { value: "dark", icon: Moon, label: { en: "Dark", fr: "Sombre" } },
  { value: "system", icon: Monitor, label: { en: "Auto (device)", fr: "Auto (appareil)" } },
];

const subscribeNoop = () => () => {};

/** Applies a theme with a short cross-fade, unless the visitor prefers reduced motion. */
function switchTheme(apply: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => unknown };
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduce) {
    apply();
    return;
  }
  doc.startViewTransition(() => flushSync(apply));
}

export function ThemeMenu({ className = "" }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { lang } = useLang();
  // false on the server and during hydration, true afterwards: avoids a
  // mismatch, since the saved theme is only known in the browser.
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const current = (mounted ? theme : "dark") as ThemeChoice;
  const shown = mounted ? resolvedTheme : "dark";
  const ButtonIcon = current === "system" ? Monitor : shown === "light" ? Sun : Moon;
  const menuLabel = lang === "fr" ? "Thème" : "Theme";
  const currentLabel = OPTIONS.find((o) => o.value === current)?.label[lang] ?? "";

  // Close on outside click or Escape; return focus to the button on Escape.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    const selected = Math.max(0, OPTIONS.findIndex((o) => o.value === current));
    itemRefs.current[selected]?.focus();
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, current]);

  function choose(value: ThemeChoice) {
    setOpen(false);
    buttonRef.current?.focus();
    if (value === current) return;
    switchTheme(() => setTheme(value));
  }

  function onMenuKey(e: React.KeyboardEvent) {
    const items = itemRefs.current.filter(Boolean) as HTMLButtonElement[];
    const i = items.indexOf(document.activeElement as HTMLButtonElement);
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
      items[next]?.focus();
    } else if (e.key === "Home" || e.key === "End") {
      e.preventDefault();
      items[e.key === "Home" ? 0 : items.length - 1]?.focus();
    } else if (e.key === "Tab") {
      setOpen(false);
    }
  }

  return (
    <div ref={rootRef} className={`theme-menu ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        className="theme-menu-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${menuLabel}: ${currentLabel}`}
        title={`${menuLabel}: ${currentLabel}`}
        onClick={() => setOpen((v) => !v)}
      >
        <ButtonIcon size={16} strokeWidth={1.8} />
      </button>
      {open && (
        <div className="theme-menu-pop" role="menu" aria-label={menuLabel} onKeyDown={onMenuKey}>
          <div className="theme-menu-title" aria-hidden>{menuLabel}</div>
          {OPTIONS.map((o, i) => {
            const Icon = o.icon;
            const selected = o.value === current;
            return (
              <button
                key={o.value}
                ref={(el) => { itemRefs.current[i] = el; }}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                className={`theme-menu-item${selected ? " is-selected" : ""}`}
                onClick={() => choose(o.value)}
              >
                <Icon size={15} strokeWidth={1.8} />
                <span>{o.label[lang]}</span>
                {selected && <Check size={14} className="theme-menu-check" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
