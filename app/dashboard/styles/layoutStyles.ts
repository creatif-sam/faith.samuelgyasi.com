export const layoutStyles = `

/* -- THEME TOKENS -- */
.dash-root {
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  transition: background .24s, color .24s;
}
.dash-root.dash-dark {
  --d-page:   #07080c;
  --d-surf:   #0b0c12;
  --d-soft:   rgba(255,255,255,.04);
  --d-border: rgba(255,255,255,.09);
  --d-text:   #eef0f5;
  --d-muted:  rgba(255,255,255,.42);
  --d-gold:   #546cfa;
}
.dash-root.dash-light {
  --d-page:   #f3f6fb;
  --d-surf:   #ffffff;
  --d-soft:   #eef2f7;
  --d-border: rgba(15,23,42,.14);
  --d-text:   #111827;
  --d-muted:  #475569;
  --d-gold:   #3d54e0;
}

/* -- LAYOUT -- */
.dash-root { background: var(--d-page); color: var(--d-text); }
.dash-main-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  min-width: 0;
}

/* -- SIDEBAR (desktop; phones use the bottom navigation) -- */
.dash-sidebar {
  width: 232px;
  flex-shrink: 0;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--d-surf);
  border-right: 1px solid var(--d-border);
  overflow-y: auto;
  padding: 20px 12px 18px;
  gap: 4px;
}
@media (max-width: 768px) { .dash-sidebar { display: none; } }
.dash-brand {
  display: flex; align-items: center; gap: 10px;
  padding: 4px 8px 18px;
  border-bottom: 1px solid var(--d-border);
  margin-bottom: 10px;
  color: var(--d-text);
}
.dash-brand img, .dash-topbar-brand img { flex-shrink: 0; }
.dash-brand-name { font-size: 14px; font-weight: 700; letter-spacing: -.01em; }
.dash-sidebar nav { display: flex; flex-direction: column; gap: 2px; }

.dash-nav-item {
  width: 100%;
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px;
  border-radius: 10px;
  border: none;
  background: transparent;
  color: var(--d-muted);
  font-family: var(--font-poppins), sans-serif;
  font-size: 13px; font-weight: 500;
  cursor: pointer;
  transition: background .18s, color .18s;
  text-align: left;
}
.dash-nav-item:hover { background: var(--d-soft); color: var(--d-text); }
.dash-nav-item.active { background: rgba(84,108,250,.12); color: var(--d-gold); font-weight: 600; }
.dash-nav-item .dash-nav-badge {
  margin-left: auto;
  background: var(--d-gold); color: #fff;
  font-size: 11px; font-weight: 700;
  border-radius: 999px; padding: 1px 7px;
  min-width: 20px; text-align: center;
}
.dash-sidebar-spacer { flex: 1; }
.dash-back-link {
  display: flex; align-items: center; gap: 8px;
  padding: 10px 12px; border-radius: 10px;
  border: 1px solid var(--d-border);
  color: var(--d-muted); text-decoration: none;
  font-size: 12.5px; font-weight: 500;
  transition: color .18s, border-color .18s, background .18s;
}
.dash-back-link:hover { color: var(--d-text); background: var(--d-soft); }
.dash-root :is(.dash-nav-item, .dash-back-link, .dash-icon-btn, .dash-profile, .dash-profile-menu-item, .dash-bottom-nav-item, .dash-topbar-brand):focus-visible {
  outline: 2px solid var(--d-gold); outline-offset: 2px;
}

/* -- TOP BAR (one bar for every size) -- */
.dash-topbar {
  flex-shrink: 0;
  display: flex; align-items: center; justify-content: space-between;
  gap: 12px;
  padding: 14px 32px 0;
}
.dash-topbar-left { display: flex; align-items: center; gap: 10px; min-width: 0; }
.dash-topbar-brand {
  display: none; align-items: center; gap: 8px;
  color: var(--d-text); text-decoration: none;
  font-size: 14px; font-weight: 700; border-radius: 8px;
}
.dash-topbar-right { display: flex; align-items: center; gap: 8px; margin-left: auto; }
.dash-icon-btn {
  position: relative;
  width: 38px; height: 38px; border-radius: 999px;
  border: 1px solid var(--d-border); background: var(--d-surf);
  color: var(--d-muted);
  display: inline-flex; align-items: center; justify-content: center;
  cursor: pointer; flex-shrink: 0; transition: border-color .18s, color .18s;
}
.dash-icon-btn:hover, .dash-icon-btn[aria-expanded="true"] { border-color: rgba(84,108,250,.42); color: var(--d-text); }
/* The site-wide theme menu, matched to the round dashboard buttons */
.dash-topbar .theme-menu-btn {
  width: 38px; height: 38px; border-radius: 999px;
  border: 1px solid var(--d-border); background: var(--d-surf); color: var(--d-muted);
}
.dash-topbar .theme-menu-btn:hover { border-color: rgba(84,108,250,.42); color: var(--d-text); }

/* Account button and menu */
.dash-profile-wrap { position: relative; }
.dash-profile {
  border: 1px solid var(--d-border); background: var(--d-surf);
  border-radius: 999px; padding: 3px 14px 3px 3px;
  display: flex; align-items: center; gap: 9px;
  cursor: pointer; text-align: left; font-family: inherit;
  transition: border-color .18s;
}
.dash-profile:hover, .dash-profile[aria-expanded="true"] { border-color: rgba(84,108,250,.42); }
.dash-profile-text { display: flex; flex-direction: column; gap: 3px; max-width: 170px; min-width: 0; }
.dash-avatar {
  width: 30px; height: 30px; border-radius: 50%;
  background: #546cfa; color: #fff;
  font-size: 12px; font-weight: 700;
  display: inline-flex; align-items: center; justify-content: center;
  flex-shrink: 0; object-fit: cover; overflow: hidden;
}
.dash-pname, .dash-pmail { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dash-pname { color: var(--d-text); font-size: 12.5px; font-weight: 600; line-height: 1.15; }
.dash-pmail { color: var(--d-muted); font-size: 11px; line-height: 1.15; }
.dash-profile-menu, .dash-notif-panel {
  position: absolute; top: calc(100% + 8px); right: 0;
  border: 1px solid var(--d-border); background: var(--d-surf);
  border-radius: 14px; box-shadow: 0 20px 44px rgba(0,0,0,.24);
  z-index: 700;
}
.dash-profile-menu { width: 260px; padding: 6px; }
.dash-profile-menu-head {
  display: flex; align-items: center; gap: 10px;
  padding: 8px 8px 12px; margin-bottom: 4px;
  border-bottom: 1px solid var(--d-border);
}
.dash-profile-menu-id { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.dash-profile-menu-item {
  display: flex; align-items: center; gap: 10px;
  width: 100%; padding: 9px 10px; border-radius: 8px;
  border: none; background: transparent; color: var(--d-text);
  font-family: var(--font-poppins), sans-serif; font-size: 13px; font-weight: 500;
  text-decoration: none; cursor: pointer; transition: background .14s;
}
.dash-profile-menu-item:hover { background: var(--d-soft); }
.dash-profile-menu-item svg { flex-shrink: 0; color: var(--d-muted); }
.dash-profile-menu-lang {
  display: flex; align-items: center; justify-content: space-between; gap: 10px;
  padding: 6px 10px; font-size: 13px; color: var(--d-text);
}
.dash-profile-menu-sep { height: 1px; background: var(--d-border); margin: 4px 2px; }

/* Notifications */
.dash-notif-wrap { position: relative; }
.dash-notif-badge {
  position: absolute; top: -4px; right: -4px;
  min-width: 17px; height: 17px; border-radius: 999px;
  background: #e5484d; color: #fff; font-size: 10px; font-weight: 700;
  display: inline-flex; align-items: center; justify-content: center; padding: 0 4px;
  border: 2px solid var(--d-page);
}
.dash-notif-panel { width: 360px; max-height: min(440px, 70vh); overflow-y: auto; padding: 12px; }
.dash-notif-panel-head {
  display: flex; align-items: center; justify-content: space-between;
  margin-bottom: 10px; padding: 0 2px;
}
.dash-notif-panel-title { font-size: 13px; font-weight: 600; color: var(--d-text); }
.dash-notif-mark-read {
  font-size: 12px; font-weight: 500; color: var(--d-gold);
  background: none; border: none; cursor: pointer; font-family: inherit;
}
.dash-notif-mark-read:disabled { color: var(--d-muted); opacity: .6; cursor: default; }
.dash-notif-item {
  border-radius: 10px; padding: 10px 12px 10px 22px; margin-bottom: 4px;
  position: relative;
}
.dash-notif-item + .dash-notif-item { border-top: 1px solid var(--d-border); border-radius: 0 0 10px 10px; }
.dash-notif-item.unread { background: rgba(84,108,250,.08); border-radius: 10px; border-top-color: transparent; }
.dash-notif-item.unread::before {
  content: ""; position: absolute; top: 15px; left: 8px;
  width: 7px; height: 7px; border-radius: 50%; background: var(--d-gold);
}
.dash-notif-title-row { font-size: 12.5px; font-weight: 600; color: var(--d-text); margin-bottom: 2px; }
.dash-notif-body { font-size: 12.5px; color: var(--d-muted); line-height: 1.45; margin-bottom: 4px; }
.dash-notif-time { font-size: 11px; color: var(--d-muted); }
.dash-notif-empty { padding: 24px 8px; text-align: center; font-size: 13px; color: var(--d-muted); }

/* Search (inside the trainings tabs) */
.dash-search-wrap {
  height: 42px;
  border: 1px solid var(--d-border); border-radius: 12px;
  display: flex; align-items: center; gap: 8px; padding: 0 8px 0 12px;
  background: var(--d-surf);
  transition: border-color .18s;
}
.dash-search-inline { width: 100%; max-width: 440px; margin: -12px 0 24px; }
.dash-search-wrap:focus-within { border-color: var(--d-gold); }
.dash-search-wrap > svg { color: var(--d-muted); flex-shrink: 0; }
.dash-search {
  flex: 1; min-width: 0; border: 0; outline: 0; background: transparent;
  color: var(--d-text); font-size: 13.5px;
  font-family: var(--font-poppins), sans-serif;
}
.dash-search::placeholder { color: var(--d-muted); }
.dash-search::-webkit-search-cancel-button { display: none; }
.dash-search-clear {
  width: 26px; height: 26px; border-radius: 50%; border: none;
  display: inline-flex; align-items: center; justify-content: center;
  background: transparent; color: var(--d-muted); cursor: pointer;
}
.dash-search-clear:hover { background: var(--d-soft); color: var(--d-text); }

/* Phones: brand on the left, compact account button, full-width pop-ups */
@media (max-width: 768px) {
  .dash-root { display: block; }
  .dash-main-area { height: 100vh; height: 100dvh; }
  .dash-topbar {
    padding: 10px 14px;
    background: var(--d-surf);
    border-bottom: 1px solid var(--d-border);
  }
  .dash-topbar-brand { display: inline-flex; }
  .dash-profile { padding: 3px; }
  .dash-profile-text { display: none; }
  .dash-notif-wrap, .dash-profile-wrap { position: static; }
  .dash-profile-menu, .dash-notif-panel {
    position: fixed; top: 64px; left: 10px; right: 10px; width: auto;
  }
  .dash-content { padding: 20px 16px 96px; }
  .dash-search-inline { max-width: none; }
}

/* -- MAIN CONTENT -- */
.dash-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px 32px 48px;
}
.dash-content-inner { max-width: 1120px; margin: 0 auto; }
.dash-content::-webkit-scrollbar { width: 6px; }
.dash-content::-webkit-scrollbar-track { background: transparent; }
.dash-content::-webkit-scrollbar-thumb { background: var(--d-border); border-radius: 3px; }

/* Page header */
.dash-page-header { margin-bottom: 28px; }
.dash-page-title {
  font-size: 26px; font-weight: 700; color: var(--d-text);
  letter-spacing: -.02em; line-height: 1.2;
}
.dash-page-sub { font-size: 13px; color: var(--d-muted); margin-top: 4px; }

/* -- STATS ROW -- */
.dash-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 14px;
  margin-bottom: 32px;
}
.dash-stat {
  background: var(--d-surf);
  border: 1px solid var(--d-border);
  border-radius: 14px;
  padding: 18px 20px;
  display: flex; align-items: center; gap: 14px;
  transition: border-color .2s, box-shadow .2s;
}
.dash-stat:hover {
  border-color: rgba(84,108,250,.3);
  box-shadow: 0 6px 20px rgba(0,0,0,.15);
}
.dash-stat-icon {
  width: 42px; height: 42px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.dash-stat-icon.gold   { background: rgba(84,108,250,.12); color: #546cfa; }
.dash-stat-icon.green  { background: rgba(34,197,94,.1);  color: #22c55e; }
.dash-stat-icon.blue   { background: rgba(96,165,250,.1); color: #60a5fa; }
.dash-stat-icon.purple { background: rgba(167,139,250,.1); color: #a78bfa; }
.dash-stat-num {
  font-size: 24px; font-weight: 700;
  background: linear-gradient(135deg,#546cfa,#f0cc7a);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
  line-height: 1;
}
.dash-stat-lbl { font-size: 11px; color: var(--d-muted); margin-top: 3px; font-weight: 500; }

/* Section header */
.dash-section-head {
  display: flex; align-items: center; gap: 10px;
  font-size: 11px; font-weight: 600; letter-spacing: .18em; text-transform: uppercase;
  color: var(--d-muted);
  margin-bottom: 18px;
}
.dash-section-head::after { content: ''; flex: 1; height: 1px; background: var(--d-border); }

/* -- TRAINING CARDS -- */
.dash-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(288px, 1fr));
  gap: 18px;
  margin-bottom: 40px;
}
.dash-card {
  background: var(--d-surf);
  border: 1px solid var(--d-border);
  border-radius: 14px;
  overflow: hidden;
  display: flex; flex-direction: column;
  transition: border-color .25s, box-shadow .25s, transform .25s;
  text-decoration: none; color: inherit;
}
.dash-card:hover {
  border-color: rgba(84,108,250,.4);
  box-shadow: 0 14px 36px rgba(0,0,0,.3);
  transform: translateY(-3px);
}
.dash-card-thumb {
  width: 100%; aspect-ratio: 16/9;
  background: rgba(84,108,250,.06);
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
  position: relative;
}
.dash-card-thumb img { width: 100%; height: 100%; object-fit: cover; }
.dash-card-placeholder { color: rgba(84,108,250,.2); }
.dash-blog-read-badge {
  position: absolute; top: 10px; right: 10px;
  display: inline-flex; align-items: center; gap: 4px;
  background: rgba(10,10,10,.72); backdrop-filter: blur(4px);
  color: #4ade80; font-size: 11px; font-weight: 600;
  padding: 4px 9px; border-radius: 999px;
  font-family: var(--font-poppins), sans-serif;
}
.dash-card-body { padding: 18px 20px; flex: 1; display: flex; flex-direction: column; gap: 7px; }
.dash-card-cat {
  font-family: var(--font-poppins), sans-serif;
  font-size: 11px; letter-spacing: .25em; text-transform: uppercase;
  background: linear-gradient(90deg,#546cfa,#546cfa);
  -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
}
.dash-card-title { font-size: 15px; font-weight: 600; color: var(--d-text); line-height: 1.35; flex: 1; }
.dash-card-desc { font-size: 12px; color: var(--d-muted); line-height: 1.6; font-weight: 300; }
.dash-card-meta {
  font-family: var(--font-poppins), sans-serif;
  font-size: 11px; letter-spacing: .1em; text-transform: uppercase;
  color: var(--d-muted);
  display: flex; gap: 12px;
  border-top: 1px solid var(--d-border); padding-top: 10px; margin-top: 4px;
}
`;
