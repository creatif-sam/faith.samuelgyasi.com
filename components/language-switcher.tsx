"use client";

// Language switcher for the site header and the mobile menu.
//
// Two options side by side, with the current language highlighted. The
// current one isn't clickable (it would do nothing); the other one is a real
// link to the same page in that language, so it also works before JavaScript
// loads, in a new tab, and for search engines. Outside the /en and /fr pages
// (sign-in, for example) it falls back to a button.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useLang, type Lang } from "@/lib/i18n";
import { localePath, stripLocalePrefix } from "@/lib/i18n/locale";

const LANGS: { code: Lang; short: string; name: string }[] = [
  { code: "en", short: "EN", name: "English" },
  { code: "fr", short: "FR", name: "Français" },
];

type Props = {
  /** "compact" shows EN / FR (header); "full" shows English / Français (mobile menu). */
  variant?: "compact" | "full";
  /** Called after a switch starts, e.g. to close the mobile menu. */
  onSwitch?: () => void;
};

export function LanguageSwitcher({ variant = "compact", onSwitch }: Props) {
  const { lang, switchLang } = useLang();
  const pathname = usePathname();
  const { locale, rest } = stripLocalePrefix(pathname);

  // Move the highlight as soon as the visitor clicks, instead of waiting for
  // the other-language page to load. Cleared on the next navigation.
  const [pending, setPending] = useState<Lang | null>(null);
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setPending(null);
  }
  const shown = pending ?? lang;

  function go(next: Lang) {
    setPending(next);
    onSwitch?.();
    switchLang(next);
  }

  return (
    <div
      className={`lang-switch lang-switch--${variant}`}
      role="group"
      aria-label={lang === "fr" ? "Langue" : "Language"}
      data-active={shown}
    >
      <span className="lang-switch-thumb" aria-hidden />
      {LANGS.map((l) => {
        const text = variant === "full" ? l.name : l.short;
        const cls = `lang-switch-opt${l.code === shown ? " is-active" : ""}`;

        if (l.code === lang) {
          return (
            <span key={l.code} className={cls} lang={l.code} aria-current="true" title={l.name}>
              {text}
              {variant === "compact" && <span className="sr-only"> {l.name}</span>}
            </span>
          );
        }

        const common = {
          className: cls,
          lang: l.code,
          title: l.name,
          "aria-label": variant === "compact" ? l.name : undefined,
        };

        if (!locale) {
          return (
            <button key={l.code} type="button" {...common} onClick={() => go(l.code)}>
              {text}
            </button>
          );
        }

        return (
          <Link
            key={l.code}
            href={localePath(l.code, rest)}
            hrefLang={l.code}
            {...common}
            onClick={(e) => {
              // Let ctrl/cmd/shift-click open a new tab or window as usual.
              if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
              e.preventDefault();
              go(l.code);
            }}
          >
            {text}
          </Link>
        );
      })}
    </div>
  );
}
