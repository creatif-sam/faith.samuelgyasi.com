"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell, CalendarCheck, ChevronRight, ExternalLink, FileText, Heart, Inbox, LayoutDashboard, LogOut, Mail, Menu,
  MessageCircle, MessageSquare, MessageSquarePlus, Moon, Search, Sun, UserPlus, X,
} from "lucide-react";
import { NAV_BY_ID, NAV_SORTED } from "./constants";
import type { AdminNotification } from "./useAdminPage";
import type { AuthUserRow, BlogPost, Tab } from "./types";

interface Props {
  tab: Tab;
  onMenu: () => void;
  searchQuery: string;
  setSearchQuery: (v: string) => void;
  notifications: AdminNotification[];
  unreadNotifCount: number;
  markAllNotificationsRead: () => void;
  theme: "dark" | "light";
  setTheme: (v: "dark" | "light" | ((p: "dark" | "light") => "dark" | "light")) => void;
  adminEmail: string;
  posts: BlogPost[];
  users: AuthUserRow[];
  onOpenPost: (p: BlogPost) => void;
  onGo: (t: Tab) => void;
  onLogout: () => void;
}

type Result = { key: string; group: string; label: string; hint?: string; Icon: React.ComponentType<{ size?: number }>; run: () => void };

/** Closes a popover on an outside click or Escape. */
function usePopover() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  return { open, setOpen, ref };
}

/** Notification kinds come from database triggers; match them loosely to a tab and an icon. */
function notifMeta(kind: string): { tab: Tab | null; Icon: React.ComponentType<{ size?: number }> } {
  const k = kind.toLowerCase();
  if (k.includes("prayer")) return { tab: "prayer-submissions", Icon: Heart };
  if (k.includes("comment")) return { tab: "comments", Icon: MessageCircle };
  if (k.includes("feedback")) return { tab: "feedback", Icon: MessageSquarePlus };
  if (k.includes("reserv") || k.includes("notify")) return { tab: "requests", Icon: Inbox };
  if (k.includes("registr") || k.includes("event")) return { tab: "event-registrations", Icon: CalendarCheck };
  if (k.includes("inbound") || k.includes("email") || k.includes("mail")) return { tab: "mail", Icon: Mail };
  if (k.includes("message") || k.includes("contact")) return { tab: "messages", Icon: MessageSquare };
  if (k.includes("subscri") || k.includes("newsletter")) return { tab: "subscribers", Icon: UserPlus };
  if (k.includes("user") || k.includes("signup") || k.includes("sign_up")) return { tab: "users", Icon: UserPlus };
  return { tab: null, Icon: Bell };
}

function timeAgo(iso: string) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export default function AdminTopbar({
  tab, onMenu, searchQuery, setSearchQuery, notifications, unreadNotifCount, markAllNotificationsRead,
  theme, setTheme, adminEmail, posts, users, onOpenPost, onGo, onLogout,
}: Props) {
  const search = usePopover();
  const notif = usePopover();
  const account = usePopover();
  const [mobileSearch, setMobileSearch] = useState(false);
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const current = NAV_BY_ID[tab];
  const closeSearch = search.setOpen;

  // Ctrl/Cmd + K jumps to search from anywhere in the admin.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMobileSearch(true);
        requestAnimationFrame(() => inputRef.current?.focus());
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo<Result[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const reset = () => { setSearchQuery(""); closeSearch(false); setMobileSearch(false); inputRef.current?.blur(); };
    const pages: Result[] = NAV_SORTED.filter((n) => n.label.toLowerCase().includes(q)).slice(0, 6)
      .map(({ id, label, Icon }) => ({ key: "t" + id, group: "Pages", label, Icon, run: () => { onGo(id); reset(); } }));
    const postHits: Result[] = posts.filter((p) => p.title.toLowerCase().includes(q) || (p.title_fr ?? "").toLowerCase().includes(q)).slice(0, 5)
      .map((p) => ({ key: "p" + p.id, group: "Posts", label: p.title, hint: p.published ? "Published" : "Draft", Icon: FileText,
        run: () => { onGo("posts"); onOpenPost(p); reset(); } }));
    const userHits: Result[] = users.filter((u) => (u.email ?? "").toLowerCase().includes(q)).slice(0, 5)
      .map((u) => ({ key: "u" + u.id, group: "Users", label: u.email ?? u.id, Icon: UserPlus, run: () => { onGo("users"); reset(); } }));
    return [...pages, ...postHits, ...userHits];
  }, [searchQuery, posts, users, onGo, onOpenPost, setSearchQuery, closeSearch]);

  useEffect(() => { setActive(0); }, [searchQuery]);

  function onSearchKey(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && results[active]) { e.preventDefault(); results[active].run(); }
    else if (e.key === "Escape") { setSearchQuery(""); search.setOpen(false); setMobileSearch(false); inputRef.current?.blur(); }
  }

  const showResults = search.open && searchQuery.trim().length > 0;
  let lastGroup = "";

  return (
    <header className={`adm-topbar${mobileSearch ? " is-searching" : ""}`}>
      <div className="adm-tb-lead">
        <button type="button" className="adm-icon-btn adm-tb-menu" onClick={onMenu} aria-label="Open menu">
          <Menu size={17} />
        </button>
        <div className="adm-tb-crumb">
          <span className="adm-tb-crumb-root">Admin</span>
          <ChevronRight size={14} aria-hidden />
          <span className="adm-tb-crumb-page">{current?.label ?? "Overview"}</span>
        </div>
      </div>

      <div className="adm-tb-search" ref={search.ref}>
        <div className="adm-search-wrap">
          <Search size={15} aria-hidden />
          <input
            ref={inputRef}
            className="adm-search"
            placeholder="Search pages, posts, users"
            aria-label="Search the admin"
            role="combobox"
            aria-expanded={showResults}
            aria-controls="adm-search-results"
            value={searchQuery}
            onChange={(e) => { setSearchQuery(e.target.value); search.setOpen(true); }}
            onFocus={() => search.setOpen(true)}
            onKeyDown={onSearchKey}
          />
          {searchQuery ? (
            <button type="button" className="adm-search-clear" onClick={() => { setSearchQuery(""); inputRef.current?.focus(); }} aria-label="Clear search">
              <X size={14} />
            </button>
          ) : (
            <kbd className="adm-kbd" aria-hidden>Ctrl K</kbd>
          )}
          <button type="button" className="adm-search-close" onClick={() => { setMobileSearch(false); setSearchQuery(""); }} aria-label="Close search">
            Cancel
          </button>
        </div>
        {showResults && (
          <div className="adm-search-results" id="adm-search-results" role="listbox">
            {results.length === 0 ? (
              <p className="adm-search-no-results">Nothing matches “{searchQuery.trim()}”</p>
            ) : results.map((r, i) => {
              const head = r.group !== lastGroup ? (lastGroup = r.group) : null;
              return (
                <div key={r.key}>
                  {head && <p className="adm-search-group">{head}</p>}
                  <button type="button" role="option" aria-selected={i === active}
                    className={`adm-search-result-item${i === active ? " is-active" : ""}`}
                    onMouseEnter={() => setActive(i)} onClick={r.run}>
                    <r.Icon size={14} />
                    <span className="adm-search-label">{r.label}</span>
                    {r.hint && <span className="adm-search-hint">{r.hint}</span>}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="adm-topbar-right">
        <button type="button" className="adm-icon-btn adm-tb-search-btn" aria-label="Search"
          onClick={() => { setMobileSearch(true); requestAnimationFrame(() => inputRef.current?.focus()); }}>
          <Search size={16} />
        </button>
        <Link href="/" target="_blank" className="adm-icon-btn adm-tb-site" aria-label="View site" title="View site">
          <ExternalLink size={15} />
        </Link>
        <button type="button" className="adm-icon-btn"
          onClick={() => setTheme((prev) => (prev === "dark" ? "light" : "dark"))}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Light mode" : "Dark mode"}>
          {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        <div className="adm-pop-wrap" ref={notif.ref}>
          <button type="button" className={`adm-icon-btn${notif.open ? " is-open" : ""}`} onClick={() => notif.setOpen((v) => !v)}
            aria-label={unreadNotifCount ? `Notifications, ${unreadNotifCount} unread` : "Notifications"} aria-expanded={notif.open}>
            <Bell size={15} />
            {unreadNotifCount > 0 && <span className="adm-notif-badge">{unreadNotifCount > 9 ? "9+" : unreadNotifCount}</span>}
          </button>
          {notif.open && (
            <div className="adm-pop adm-notif-panel" role="dialog" aria-label="Notifications">
              <div className="adm-pop-head">
                <p className="adm-pop-title">Notifications{unreadNotifCount > 0 && <span className="adm-pop-count">{unreadNotifCount} new</span>}</p>
                {unreadNotifCount > 0 && <button type="button" className="adm-link-btn" onClick={markAllNotificationsRead}>Mark all as read</button>}
              </div>
              {notifications.length === 0 ? (
                <div className="adm-pop-empty"><Bell size={18} /><p>You’re all caught up.</p></div>
              ) : (
                <div className="adm-notif-list">
                  {notifications.map((n) => {
                    const { tab: target, Icon } = notifMeta(n.kind);
                    return (
                      <button type="button" key={n.id} className={`adm-notif-item${n.read ? "" : " is-unread"}`}
                        disabled={!target}
                        onClick={() => { if (target) { onGo(target); notif.setOpen(false); } }}>
                        <span className="adm-notif-icon"><Icon size={14} /></span>
                        <span className="adm-notif-text">
                          <span className="adm-notif-title">{n.title}</span>
                          {n.body && <span className="adm-notif-body">{n.body}</span>}
                          <span className="adm-notif-time">{timeAgo(n.created_at)}</span>
                        </span>
                        {!n.read && <span className="adm-notif-dot" aria-label="Unread" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="adm-pop-wrap" ref={account.ref}>
          <button type="button" className={`adm-profile${account.open ? " is-open" : ""}`} onClick={() => account.setOpen((v) => !v)}
            aria-label="Account menu" aria-expanded={account.open}>
            <span className="adm-avatar">{(adminEmail[0] || "A").toUpperCase()}</span>
          </button>
          {account.open && (
            <div className="adm-pop adm-profile-menu" role="menu">
              <div className="adm-profile-head">
                <span className="adm-avatar adm-avatar-lg">{(adminEmail[0] || "A").toUpperCase()}</span>
                <span className="min-w-0">
                  <span className="adm-pname">Administrator</span>
                  <span className="adm-pmail">{adminEmail}</span>
                </span>
              </div>
              <Link href="/" target="_blank" role="menuitem" className="adm-profile-menu-item" onClick={() => account.setOpen(false)}>
                <ExternalLink size={14} /> View site
              </Link>
              <Link href="/dashboard" role="menuitem" className="adm-profile-menu-item" onClick={() => account.setOpen(false)}>
                <LayoutDashboard size={14} /> My dashboard
              </Link>
              <button type="button" role="menuitem" className="adm-profile-menu-item is-danger" onClick={() => { account.setOpen(false); onLogout(); }}>
                <LogOut size={14} /> Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
