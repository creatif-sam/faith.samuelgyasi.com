"use client";
import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_BY_ID, NAV_GROUPS } from "./constants";
import type { Tab } from "./types";

interface Props {
  tab: Tab;
  navOpen: boolean;
  setNavOpen: (v: boolean) => void;
  unreadMsgs: number;
  unreadInbox: number;
  unreadFeedback: number;
  unprayedSubmissions: number;
  unapprovedComments: number;
  onGo: (t: Tab) => void;
}

export default function AdminSidebar({ tab, navOpen, setNavOpen, unreadMsgs, unreadInbox, unreadFeedback, unprayedSubmissions, unapprovedComments, onGo }: Props) {
  const badges: Partial<Record<Tab, number>> = {
    messages: unreadMsgs, mail: unreadInbox, feedback: unreadFeedback,
    "prayer-submissions": unprayedSubmissions, comments: unapprovedComments,
  };

  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setNavOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [navOpen, setNavOpen]);

  return (
    <>
      <aside className={cn("adm-sidebar", navOpen && "is-open")} aria-label="Admin navigation">
        <div className="adm-side-brand">
          <span className="adm-logo">SG</span>
          <span className="min-w-0 flex-1">
            <span className="adm-side-name">Samuel Gyasi</span>
            <span className="adm-side-role">Admin</span>
          </span>
          <button type="button" className="adm-icon-btn adm-side-close" onClick={() => setNavOpen(false)} aria-label="Close menu">
            <X size={16} />
          </button>
        </div>
        <nav className="adm-side-nav">
          {NAV_GROUPS.map((g) => (
            <div key={g.label ?? "main"} className="adm-nav-group">
              {g.label && <p className="adm-nav-heading">{g.label}</p>}
              {g.ids.map((id) => {
                const { label, Icon } = NAV_BY_ID[id];
                const badge = badges[id] ?? 0;
                const isActive = tab === id;
                return (
                  <button key={id} type="button" onClick={() => onGo(id)}
                    className={cn("adm-nav-item", isActive && "is-active")}
                    aria-current={isActive ? "page" : undefined}>
                    <Icon size={16} />
                    <span className="flex-1 truncate">{label}</span>
                    {badge > 0 && <span className="adm-nav-badge" aria-label={`${badge} new`}>{badge > 99 ? "99+" : badge}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>
      </aside>

      {navOpen && <div className="adm-scrim md:hidden" onClick={() => setNavOpen(false)} />}
    </>
  );
}
