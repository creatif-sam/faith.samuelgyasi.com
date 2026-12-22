export const adminThemeCss = `

.adm-root { transition: background-color .24s ease, color .24s ease; }
.adm-root.adm-dark {
  --adm-page-bg: #07080c;
  --adm-surface: #0b0c12;
  --adm-surface-2: #11131b;
  --adm-surface-soft: rgba(255,255,255,.04);
  --adm-hover: rgba(255,255,255,.05);
  --adm-border: rgba(255,255,255,.09);
  --adm-border-soft: rgba(255,255,255,.06);
  --adm-text: #eef0f5;
  --adm-text-muted: rgba(255,255,255,.55);
  --adm-text-faint: rgba(255,255,255,.38);
  --adm-accent: #546cfa;
  --adm-accent-text: #93a3ff;
  --adm-accent-soft: rgba(84,108,250,.14);
  --adm-danger: #f87171;
  --adm-pop-shadow: 0 24px 48px rgba(0,0,0,.5), 0 0 0 1px rgba(255,255,255,.04);
}
.adm-root.adm-light {
  --adm-page-bg: #f3f6fb;
  --adm-surface: #ffffff;
  --adm-surface-2: #f8fafc;
  --adm-surface-soft: #eef2f7;
  --adm-hover: #eef2f7;
  --adm-border: rgba(15,23,42,.12);
  --adm-border-soft: rgba(15,23,42,.08);
  --adm-text: #111827;
  --adm-text-muted: #475569;
  --adm-text-faint: #64748b;
  --adm-accent: #3d54e0;
  --adm-accent-text: #3d54e0;
  --adm-accent-soft: rgba(61,84,224,.09);
  --adm-danger: #dc2626;
  --adm-pop-shadow: 0 20px 40px rgba(15,23,42,.14), 0 0 0 1px rgba(15,23,42,.04);
}
.adm-root,
.adm-main {
  background: var(--adm-page-bg);
  color: var(--adm-text);
}
.adm-stat-num { color: var(--adm-accent-text); }

/* ── Shared controls ── */
.adm-icon-btn {
  position: relative;
  width: 38px;
  height: 38px;
  flex-shrink: 0;
  border-radius: 10px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--adm-text-muted);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background .15s, color .15s, border-color .15s;
}
.adm-icon-btn:hover, .adm-icon-btn.is-open { background: var(--adm-hover); color: var(--adm-text); }
.adm-icon-btn:focus-visible, .adm-profile:focus-visible, .adm-nav-item:focus-visible,
.adm-search-result-item:focus-visible, .adm-notif-item:focus-visible, .adm-profile-menu-item:focus-visible {
  outline: 2px solid var(--adm-accent);
  outline-offset: 2px;
}
.adm-link-btn {
  border: 0; background: none; padding: 0; cursor: pointer;
  font-size: 12px; font-weight: 500; color: var(--adm-accent-text);
}
.adm-link-btn:hover { text-decoration: underline; }

/* ── Sidebar ── */
.adm-sidebar {
  width: 256px;
  flex-shrink: 0;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--adm-surface);
  border-right: 1px solid var(--adm-border-soft);
  position: sticky;
  top: 0;
  z-index: 500;
}
.adm-side-brand {
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px 0 20px;
  border-bottom: 1px solid var(--adm-border-soft);
}
.adm-logo {
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  border-radius: 9px;
  background: #546cfa;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  letter-spacing: .02em;
}
.adm-side-name { display: block; font-size: 14px; font-weight: 600; color: var(--adm-text); line-height: 1.2; }
.adm-side-role { display: block; font-size: 11px; color: var(--adm-text-faint); margin-top: 2px; }
.adm-side-close { display: none; }
.adm-side-nav { flex: 1; overflow-y: auto; padding: 12px 12px 24px; scrollbar-width: thin; }
.adm-nav-group + .adm-nav-group { margin-top: 14px; }
.adm-nav-heading {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--adm-text-faint);
  padding: 0 12px 6px;
}
.adm-nav-item {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 8px 12px;
  margin-bottom: 1px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--adm-text-muted);
  font-size: 13px;
  font-weight: 500;
  text-align: left;
  cursor: pointer;
  transition: background .15s, color .15s;
}
.adm-nav-item svg { flex-shrink: 0; opacity: .85; }
.adm-nav-item:hover { background: var(--adm-hover); color: var(--adm-text); }
.adm-nav-item.is-active { background: var(--adm-accent-soft); color: var(--adm-accent-text); font-weight: 600; }
.adm-nav-item.is-active svg { opacity: 1; }
.adm-nav-badge {
  min-width: 20px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background: #546cfa;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-variant-numeric: tabular-nums;
}
.adm-scrim { position: fixed; inset: 0; z-index: 490; background: rgba(0,0,0,.55); backdrop-filter: blur(2px); }

/* ── Topbar ── */
.adm-topbar {
  position: relative;
  z-index: 300;
  height: 64px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 24px 0 40px;
  background: var(--adm-surface);
  border-bottom: 1px solid var(--adm-border-soft);
}
.adm-tb-lead { display: flex; align-items: center; gap: 8px; min-width: 0; }
.adm-tb-menu { display: none; margin-left: -8px; }
.adm-tb-crumb { display: flex; align-items: center; gap: 6px; min-width: 0; white-space: nowrap; }
.adm-tb-crumb svg { color: var(--adm-text-faint); flex-shrink: 0; }
.adm-tb-crumb-root { font-size: 13px; color: var(--adm-text-faint); }
.adm-tb-crumb-page { font-size: 14px; font-weight: 600; color: var(--adm-text); overflow: hidden; text-overflow: ellipsis; }
.adm-tb-search { position: relative; flex: 1; max-width: 440px; margin-left: auto; }
.adm-search-wrap {
  height: 38px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 8px 0 12px;
  border: 1px solid var(--adm-border);
  border-radius: 10px;
  background: var(--adm-surface-2);
  transition: border-color .15s, box-shadow .15s;
}
.adm-search-wrap:focus-within { border-color: var(--adm-accent); box-shadow: 0 0 0 3px var(--adm-accent-soft); }
.adm-search-wrap > svg { color: var(--adm-text-faint); flex-shrink: 0; }
.adm-search {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--adm-text);
  font-size: 13px;
}
.adm-search::placeholder { color: var(--adm-text-faint); }
.adm-kbd {
  font-family: inherit;
  font-size: 10.5px;
  font-weight: 500;
  color: var(--adm-text-faint);
  border: 1px solid var(--adm-border);
  border-radius: 6px;
  padding: 2px 6px;
  white-space: nowrap;
}
.adm-search-clear {
  border: 0; background: none; cursor: pointer; padding: 4px; border-radius: 6px;
  color: var(--adm-text-faint); display: inline-flex;
}
.adm-search-clear:hover { color: var(--adm-text); background: var(--adm-hover); }
.adm-search-close { display: none; }
.adm-topbar-right { display: flex; align-items: center; gap: 4px; margin-left: 4px; }
.adm-tb-search-btn { display: none; }

/* ── Popovers ── */
.adm-pop-wrap { position: relative; }
.adm-pop {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  border: 1px solid var(--adm-border);
  background: var(--adm-surface);
  border-radius: 14px;
  box-shadow: var(--adm-pop-shadow);
  z-index: 400;
  animation: adm-pop-in .14s ease-out;
}
@keyframes adm-pop-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
@media (prefers-reduced-motion: reduce) { .adm-pop { animation: none; } }
.adm-pop-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 16px 12px;
  border-bottom: 1px solid var(--adm-border-soft);
}
.adm-pop-title { font-size: 14px; font-weight: 600; color: var(--adm-text); display: flex; align-items: center; gap: 8px; }
.adm-pop-count {
  font-size: 11px; font-weight: 600; color: var(--adm-accent-text);
  background: var(--adm-accent-soft); border-radius: 999px; padding: 2px 8px;
}
.adm-pop-empty {
  display: flex; flex-direction: column; align-items: center; gap: 8px;
  padding: 32px 16px; color: var(--adm-text-faint); font-size: 13px;
}

/* search results */
.adm-search-results {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  max-height: min(420px, 70vh);
  overflow-y: auto;
  padding: 6px;
  background: var(--adm-surface);
  border: 1px solid var(--adm-border);
  border-radius: 12px;
  box-shadow: var(--adm-pop-shadow);
  z-index: 400;
}
.adm-search-group {
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: .08em;
  text-transform: uppercase;
  color: var(--adm-text-faint);
  padding: 10px 10px 4px;
}
.adm-search-result-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--adm-text);
  font-size: 13px;
  text-align: left;
  cursor: pointer;
}
.adm-search-result-item.is-active { background: var(--adm-accent-soft); }
.adm-search-result-item svg { color: var(--adm-text-faint); flex-shrink: 0; }
.adm-search-result-item.is-active svg { color: var(--adm-accent-text); }
.adm-search-label { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.adm-search-hint { font-size: 11px; color: var(--adm-text-faint); }
.adm-search-no-results { padding: 18px 12px; font-size: 13px; color: var(--adm-text-faint); text-align: center; }

/* notifications */
.adm-notif-badge {
  position: absolute;
  top: 4px;
  right: 3px;
  min-width: 17px;
  height: 17px;
  padding: 0 4px;
  box-sizing: border-box;
  line-height: 1;
  border-radius: 999px;
  border: 2px solid var(--adm-surface);
  background: #546cfa;
  color: #fff;
  font-size: 9px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.adm-notif-panel { width: min(380px, calc(100vw - 24px)); }
.adm-notif-list { max-height: 400px; overflow-y: auto; padding: 6px; }
.adm-notif-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  width: 100%;
  padding: 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  text-align: left;
  cursor: pointer;
}
.adm-notif-item:hover:not(:disabled) { background: var(--adm-hover); }
.adm-notif-item:disabled { cursor: default; }
.adm-notif-icon {
  width: 32px; height: 32px; flex-shrink: 0; border-radius: 9px;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--adm-surface-soft); color: var(--adm-text-muted);
}
.adm-notif-item.is-unread .adm-notif-icon { background: var(--adm-accent-soft); color: var(--adm-accent-text); }
.adm-notif-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.adm-notif-title { font-size: 13px; color: var(--adm-text); font-weight: 500; line-height: 1.35; }
.adm-notif-item.is-unread .adm-notif-title { font-weight: 600; }
.adm-notif-body { font-size: 12px; color: var(--adm-text-muted); line-height: 1.4; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.adm-notif-time { font-size: 11px; color: var(--adm-text-faint); margin-top: 2px; }
.adm-notif-dot { width: 8px; height: 8px; border-radius: 50%; background: #546cfa; flex-shrink: 0; margin-top: 6px; }

/* account */
.adm-profile {
  border: 0;
  background: transparent;
  border-radius: 999px;
  padding: 3px;
  margin-left: 4px;
  display: inline-flex;
  cursor: pointer;
  transition: box-shadow .15s;
}
.adm-profile:hover, .adm-profile.is-open { box-shadow: 0 0 0 3px var(--adm-accent-soft); }
.adm-avatar {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #546cfa;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}
.adm-avatar-lg { width: 38px; height: 38px; font-size: 15px; }
.adm-profile-menu { min-width: 240px; padding: 6px; }
.adm-profile-head {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 10px 12px; margin-bottom: 6px;
  border-bottom: 1px solid var(--adm-border-soft);
}
.adm-pname { display: block; color: var(--adm-text); font-size: 13px; font-weight: 600; line-height: 1.2; }
.adm-pmail { display: block; color: var(--adm-text-faint); font-size: 12px; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 170px; }
.adm-profile-menu-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 10px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: var(--adm-text-muted);
  font-size: 13px;
  font-weight: 500;
  text-decoration: none;
  cursor: pointer;
  transition: background .14s, color .14s;
}
.adm-profile-menu-item:hover { background: var(--adm-hover); color: var(--adm-text); }
.adm-profile-menu-item.is-danger:hover { color: var(--adm-danger); }
.adm-profile-menu-item svg { flex-shrink: 0; }

/* ── Small screens: the sidebar becomes a drawer, search collapses to an icon ── */
@media (max-width: 767px) {
  .adm-sidebar {
    position: fixed;
    left: 0;
    width: min(288px, 86vw);
    transform: translateX(-100%);
    transition: transform .25s ease;
    box-shadow: none;
  }
  .adm-sidebar.is-open { transform: none; box-shadow: 0 0 60px rgba(0,0,0,.45); }
  .adm-side-close { display: inline-flex; }
  .adm-topbar { padding: 0 12px 0 16px; gap: 8px; }
  .adm-tb-menu { display: inline-flex; }
  .adm-tb-crumb-root, .adm-tb-crumb svg { display: none; }
  .adm-tb-search { display: none; }
  .adm-tb-search-btn { display: inline-flex; margin-left: auto; }
  .adm-tb-site { display: none; }
  .adm-topbar-right { margin-left: auto; gap: 2px; }
  .adm-topbar.is-searching .adm-tb-lead,
  .adm-topbar.is-searching .adm-topbar-right { display: none; }
  .adm-topbar.is-searching .adm-tb-search { display: block; max-width: none; margin: 0; }
  .adm-topbar.is-searching .adm-search-close {
    display: inline-flex; border: 0; background: none; cursor: pointer;
    font-size: 13px; font-weight: 500; color: var(--adm-accent-text); padding: 4px 4px 4px 8px;
  }
  .adm-topbar.is-searching .adm-kbd { display: none; }
  .adm-search { font-size: 16px; }
  .adm-pop { position: fixed; top: 70px; right: 12px; }
  .adm-notif-panel { left: 12px; width: auto; }
  .adm-notif-list { max-height: calc(100vh - 160px); }
}
@media (min-width: 768px) and (max-width: 1023px) {
  .adm-topbar { padding-left: 24px; }
  .adm-kbd { display: none; }
}
@media (prefers-reduced-motion: reduce) { .adm-sidebar { transition: none; } }


/* ── Overview ── */
.adm-btn-primary {
  display: inline-flex; align-items: center; gap: 8px;
  height: 38px; padding: 0 16px; border: 0; border-radius: 10px;
  background: #546cfa; color: #fff; font-size: 13px; font-weight: 600; cursor: pointer;
  transition: background .15s;
}
.adm-btn-primary:hover { background: #3d54e0; }
.adm-btn-primary:focus-visible, .adm-ov-attn-card:focus-visible, .adm-ov-stat:focus-visible,
.adm-ov-row:focus-visible, .adm-ov-link:focus-visible { outline: 2px solid var(--adm-accent); outline-offset: 2px; }
.adm-ov { max-width: 1180px; }
.adm-ov-head { display: flex; flex-wrap: wrap; align-items: flex-end; justify-content: space-between; gap: 16px; margin-bottom: 28px; }
.adm-ov-date { font-size: 13px; color: var(--adm-text-faint); margin-bottom: 4px; }
.adm-ov-title { font-size: clamp(22px, 3vw, 28px); font-weight: 700; letter-spacing: -.01em; color: var(--adm-text); line-height: 1.2; }
.adm-ov-h2 { font-size: 15px; font-weight: 600; color: var(--adm-text); margin-bottom: 12px; }
.adm-ov-clear {
  display: flex; align-items: center; gap: 10px; padding: 14px 16px; border-radius: 12px;
  border: 1px solid var(--adm-border-soft); background: var(--adm-surface);
  color: var(--adm-text-muted); font-size: 13px;
}
.adm-ov-clear svg { color: #22c55e; flex-shrink: 0; }
.adm-ov-attn { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 10px; }
.adm-ov-attn-card {
  display: flex; align-items: flex-start; gap: 12px; padding: 14px 14px 14px 16px; text-align: left;
  border: 1px solid var(--adm-border-soft); border-radius: 12px; background: var(--adm-surface);
  cursor: pointer; transition: border-color .15s, background .15s;
}
.adm-ov-attn-card:hover { border-color: var(--adm-accent); }
.adm-ov-attn-icon {
  width: 34px; height: 34px; border-radius: 10px; flex-shrink: 0;
  display: inline-flex; align-items: center; justify-content: center;
  background: var(--adm-accent-soft); color: var(--adm-accent-text);
}
.adm-ov-attn-card.is-urgent .adm-ov-attn-icon { background: rgba(239,68,68,.12); color: var(--adm-danger); }
.adm-ov-attn-body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; }
.adm-ov-attn-line { font-size: 13.5px; color: var(--adm-text); }
.adm-ov-attn-line strong { font-weight: 700; }
.adm-ov-attn-preview { font-size: 12px; color: var(--adm-text-faint); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.adm-ov-arrow { color: var(--adm-text-faint); flex-shrink: 0; margin-top: 9px; transition: transform .15s, color .15s; }
.adm-ov-attn-card:hover .adm-ov-arrow { transform: translateX(2px); color: var(--adm-accent-text); }
.adm-ov-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 10px; margin: 28px 0; }
.adm-ov-stat {
  display: flex; flex-direction: column; gap: 6px; padding: 16px 18px; text-align: left;
  border: 1px solid var(--adm-border-soft); border-radius: 12px; background: var(--adm-surface);
  cursor: pointer; transition: border-color .15s;
}
.adm-ov-stat:hover { border-color: var(--adm-accent); }
.adm-ov-stat-label { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; font-weight: 500; color: var(--adm-text-muted); }
.adm-ov-stat-label svg { color: var(--adm-text-faint); }
.adm-ov-stat-value { font-size: clamp(24px, 2.6vw, 30px); font-weight: 700; color: var(--adm-text); line-height: 1.1; font-variant-numeric: tabular-nums; letter-spacing: -.01em; }
.adm-ov-stat-sub { font-size: 12px; color: var(--adm-text-faint); }
.adm-ov-card { border: 1px solid var(--adm-border-soft); border-radius: 14px; background: var(--adm-surface); padding: 18px 20px; margin-bottom: 16px; min-width: 0; }
.adm-ov-card-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 14px; }
.adm-ov-card-sub { font-size: 12px; color: var(--adm-text-faint); margin-top: 2px; }
.adm-ov-link {
  display: inline-flex; align-items: center; gap: 4px; border: 0; background: none; cursor: pointer; padding: 4px 0;
  font-size: 12.5px; font-weight: 500; color: var(--adm-accent-text); white-space: nowrap;
}
.adm-ov-link:hover { text-decoration: underline; }
.adm-ov-split { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); gap: 16px; }
.adm-ov-split .adm-ov-card { margin-bottom: 0; }
.adm-ov-list { list-style: none; margin: 0 -8px; padding: 0; }
.adm-ov-row {
  display: flex; align-items: center; gap: 12px; width: 100%; padding: 10px 8px; text-align: left;
  border: 0; border-radius: 8px; background: transparent; cursor: pointer;
}
.adm-ov-row:hover { background: var(--adm-hover); }
.adm-ov-row-main { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.adm-ov-row-title { font-size: 13.5px; font-weight: 500; color: var(--adm-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.adm-ov-row-meta { font-size: 12px; color: var(--adm-text-faint); text-transform: capitalize; }
.adm-pill {
  font-size: 11px; font-weight: 600; padding: 3px 9px; border-radius: 999px; white-space: nowrap;
  background: var(--adm-surface-soft); color: var(--adm-text-muted);
}
.adm-pill.is-live { background: var(--adm-accent-soft); color: var(--adm-accent-text); }
.adm-ov-page { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 12px; padding: 8px; }
.adm-ov-page-path { font-size: 13px; color: var(--adm-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.adm-ov-page-count { font-size: 13px; font-weight: 600; color: var(--adm-text); font-variant-numeric: tabular-nums; }
.adm-ov-page-bar { grid-column: 1 / -1; height: 4px; border-radius: 999px; background: var(--adm-surface-soft); overflow: hidden; }
.adm-ov-page-bar span { display: block; height: 100%; border-radius: inherit; background: #546cfa; }
.adm-ov-empty { font-size: 13px; color: var(--adm-text-faint); padding: 18px 0; text-align: center; }
@media (max-width: 1023px) {
  .adm-ov-stats { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .adm-ov-split { grid-template-columns: minmax(0, 1fr); }
}
@media (max-width: 479px) {
  .adm-ov-attn { grid-template-columns: minmax(0, 1fr); }
  .adm-ov-stat { padding: 14px; }
  .adm-ov-card { padding: 16px; }
}

/* ── Bar chart (overview + analytics) ── */
.adm-chart {
  display: flex; gap: 10px; height: 190px; padding: 14px 16px 10px 10px; margin-bottom: 8px;
  border: 1px solid var(--adm-border-soft); border-radius: 12px; background: var(--adm-surface);
}
.adm-ov-card .adm-chart { border: 0; padding: 0; height: 170px; margin: 0; background: transparent; }
.adm-chart-grid {
  display: flex; flex-direction: column; justify-content: space-between; padding-bottom: 24px;
  font-size: 10.5px; color: var(--adm-text-faint); text-align: right; min-width: 22px; font-variant-numeric: tabular-nums;
}
.adm-chart-bars {
  flex: 1; display: flex; gap: 6px; min-width: 0;
  background:
    linear-gradient(var(--adm-border-soft), var(--adm-border-soft)) 0 0 / 100% 1px no-repeat,
    linear-gradient(var(--adm-border-soft), var(--adm-border-soft)) 0 calc((100% - 24px) / 2) / 100% 1px no-repeat;
}
.adm-chart-col { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.adm-chart-track {
  position: relative; flex: 1; display: flex; align-items: flex-end; justify-content: center;
  border-bottom: 1px solid var(--adm-border);
}
.adm-chart-bar {
  width: 100%; max-width: 30px; min-height: 2px; border-radius: 5px 5px 0 0;
  background: color-mix(in srgb, #546cfa 62%, transparent); transition: background .15s;
}
.adm-chart-col:hover .adm-chart-bar, .adm-chart-col.is-today .adm-chart-bar { background: #546cfa; }
.adm-chart-val {
  position: absolute; left: 50%; transform: translateX(-50%); top: -2px;
  font-size: 11px; font-weight: 600; color: var(--adm-text); padding: 2px 6px; border-radius: 6px;
  background: var(--adm-surface-soft); opacity: 0; pointer-events: none; transition: opacity .12s; white-space: nowrap;
}
.adm-chart-col:hover .adm-chart-val { opacity: 1; }
.adm-chart-label {
  height: 24px; padding-top: 7px; font-size: 10.5px; color: var(--adm-text-faint);
  text-align: center; white-space: nowrap; overflow: hidden;
}
.adm-chart-col.is-today .adm-chart-label { color: var(--adm-accent-text); font-weight: 600; }
@media (max-width: 767px) {
  .adm-chart-bars { gap: 3px; }
  .adm-chart-col.is-odd:not(.is-today) .adm-chart-label { visibility: hidden; }
  .adm-chart-label { font-size: 10.5px; overflow: visible; }
}


/* ── Phones: bigger touch targets, no iOS zoom on focus, tables as cards ── */
@media (max-width: 767px) {
  .adm-root input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]),
  .adm-root select,
  .adm-root textarea { font-size: 16px; }
  .adm-main button, .adm-main select,
  .adm-root [class*="z-[9000]"] button, .adm-root [class*="z-[9000]"] select { min-height: 40px; min-width: 40px; }
  .adm-main button, .adm-root [class*="z-[9000]"] button { justify-content: center; }
  /* older tabs use 7-10px text for chips, badges and small buttons */
  .adm-main :is([class*="text-[7px]"], [class*="text-[8px]"], [class*="text-[9px]"], [class*="text-[10px]"]),
  .adm-root [class*="z-[9000]"] :is([class*="text-[7px]"], [class*="text-[8px]"], [class*="text-[9px]"], [class*="text-[10px]"]) {
    font-size: 12px !important;
  }
  .adm-nav-item { padding-top: 11px; padding-bottom: 11px; font-size: 14px; }
  .adm-nav-heading { font-size: 11px; }
}
@media (max-width: 639px) {
  .adm-main div:has(> table) {
    border: 0; margin-left: 0; margin-right: 0; padding: 0; overflow: visible; background: transparent; border-radius: 0;
  }
  .adm-main table { display: block; min-width: 0; width: 100%; }
  .adm-main thead { display: none; }
  .adm-main tbody { display: block; }
  .adm-main tbody tr {
    display: block; margin-bottom: 10px; padding: 4px 14px;
    border: 1px solid var(--adm-border-soft); border-radius: 12px; background: var(--adm-surface);
  }
  .adm-main tbody td {
    display: grid; grid-template-columns: 92px minmax(0, 1fr); gap: 12px; align-items: start;
    padding: 10px 0; border: 0; border-bottom: 1px solid var(--adm-border-soft);
    background: transparent; white-space: normal; overflow-wrap: anywhere; text-align: left;
  }
  .adm-main tbody td:last-child { border-bottom: 0; }
  .adm-main tbody td a { max-width: 100%; word-break: break-all; }
  .adm-main tbody td::before {
    content: attr(data-label); font-size: 11px; font-weight: 600; letter-spacing: .04em;
    text-transform: uppercase; color: var(--adm-text-faint); padding-top: 3px;
  }
  .adm-main tbody td[data-label=""], .adm-main tbody td[colspan], .adm-main tbody td:first-child { grid-template-columns: minmax(0, 1fr); }
  .adm-main tbody td[data-label=""]::before, .adm-main tbody td[colspan]::before, .adm-main tbody td:first-child::before { display: none; }
  .adm-main tbody td:first-child { padding-top: 12px; font-weight: 600; color: var(--adm-text); }
  .adm-main tbody tr:has(> td[colspan]:only-child) { border: 0; background: transparent; }
}

/* ── Light mode: older tabs written with dark-only Tailwind classes ── */
.adm-root.adm-light main {
  background: var(--adm-page-bg) !important;
}
.adm-root.adm-light [class*="bg-[#07080c]"],
.adm-root.adm-light [class*="bg-[#0b0c12]"],
.adm-root.adm-light [class*="bg-[#0d0e15]"] {
  background: var(--adm-surface) !important;
}
/* semi-transparent white cards → visible soft surface (base classes only, not hover: variants) */
.adm-root.adm-light [class^="bg-white/"],
.adm-root.adm-light [class*=" bg-white/"] {
  background: var(--adm-surface-soft) !important;
}
.adm-root.adm-light [class*="text-white"],
.adm-root.adm-light [class*="text-[#eef0f5]"],
.adm-root.adm-light [class*="text-\\[#eef0f5\\]"] {
  color: var(--adm-text) !important;
}
.adm-root.adm-light [class*="border-white"] {
  border-color: var(--adm-border) !important;
}
.adm-root.adm-light [class*="shadow-"] {
  box-shadow: 0 8px 24px rgba(15,23,42,.08) !important;
}


/* ── Secondary gold (brand highlight; blue stays primary) ── */
.adm-root.adm-dark  { --adm-gold-text: #f2b705; }
.adm-root.adm-light { --adm-gold-text: #866400; }
.adm-gold-text { color: var(--adm-gold-text); }
.adm-b-gold {
  background: rgba(242,183,5,.13) !important;
  color: var(--adm-gold-text) !important;
  border: 1px solid rgba(242,183,5,.32) !important;
}
.adm-nav-badge, .adm-notif-badge { background: #f2b705; color: #0b1230; }
.adm-notif-dot { background: #f2b705; }
.adm-stat-num { color: var(--adm-gold-text); }
.adm-btn-primary { background: #f2b705; color: #0b1230; }
.adm-btn-primary:hover { background: #ffc72c; }
.adm-ov-page-bar span { background: #f2b705; }
.adm-chart-col.is-today .adm-chart-bar { background: #f2b705; }
.adm-chart-col.is-today .adm-chart-label { color: var(--adm-gold-text); }
.adm-ov-stat:hover, .adm-ov-attn-card:hover { border-color: rgba(242,183,5,.55); }
.adm-pill.is-live { background: rgba(242,183,5,.13); color: var(--adm-gold-text); }

`;
