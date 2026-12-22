export const lessonStyles = `
.ls-root {
  min-height: 100vh;
  font-family: var(--font-poppins), 'Poppins', sans-serif;
  background: var(--ls-page); color: var(--ls-text);
}
.ls-root.ls-dark {
  --ls-page: #07080c;
  --ls-surf: #0b0c12;
  --ls-soft: rgba(255,255,255,.04);
  --ls-border: rgba(255,255,255,.09);
  --ls-text: #eef0f5;
  --ls-muted: rgba(255,255,255,.55);
  --ls-accent: #7085ff;
  --ls-accent-bg: rgba(84,108,250,.14);
  --ls-green: #4ade80;
}
.ls-root.ls-light {
  --ls-page: #f3f6fb;
  --ls-surf: #ffffff;
  --ls-soft: #eef2f7;
  --ls-border: rgba(15,23,42,.13);
  --ls-text: #111827;
  --ls-muted: #475569;
  --ls-accent: #3d54e0;
  --ls-accent-bg: rgba(61,84,224,.09);
  --ls-green: #15803d;
}
.ls-root :focus-visible { outline: 2px solid var(--ls-accent); outline-offset: 2px; }

/* Top bar */
.ls-top {
  position: sticky; top: 0; z-index: 50;
  display: flex; align-items: center; gap: 16px;
  height: 60px; padding: 0 28px;
  background: color-mix(in srgb, var(--ls-surf) 92%, transparent);
  backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--ls-border);
}
.ls-back {
  display: inline-flex; align-items: center; gap: 8px; flex-shrink: 0;
  color: var(--ls-muted); text-decoration: none;
  font-size: 13px; font-weight: 500; border-radius: 8px; padding: 6px 4px;
  transition: color .18s;
}
.ls-back:hover { color: var(--ls-text); }
.ls-top-title {
  flex: 1; min-width: 0; text-align: center;
  font-size: 13.5px; font-weight: 600; color: var(--ls-text);
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
}
.ls-top .theme-menu-btn {
  width: 36px; height: 36px; border-radius: 999px;
  border: 1px solid var(--ls-border); background: var(--ls-surf); color: var(--ls-muted);
}

/* Layout */
.ls-wrap {
  max-width: 1240px; margin: 0 auto;
  display: grid; grid-template-columns: minmax(0, 1fr) 340px;
  gap: 28px; padding: 28px 28px 64px; align-items: start;
}
.ls-main { min-width: 0; }

/* Player */
.ls-player {
  position: relative; width: 100%; aspect-ratio: 16 / 9;
  border-radius: 16px; overflow: hidden;
  background: #000; border: 1px solid var(--ls-border);
}
.ls-player iframe, .ls-player video { position: absolute; inset: 0; width: 100%; height: 100%; border: 0; }
.ls-player-empty {
  position: absolute; inset: 0;
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
  padding: 24px; text-align: center;
  background: var(--ls-soft); color: var(--ls-muted); font-size: 14px; line-height: 1.6;
}
.ls-player-empty svg { color: var(--ls-accent); }
.ls-light .ls-player { background: var(--ls-soft); }
.ls-audio {
  border-radius: 16px; border: 1px solid var(--ls-border); background: var(--ls-surf);
  padding: 22px; display: flex; align-items: center; gap: 16px;
}
.ls-audio > svg { color: var(--ls-accent); flex-shrink: 0; }
.ls-audio audio { flex: 1; min-width: 0; }
.ls-media-link {
  display: inline-flex; align-items: center; gap: 8px;
  padding: 10px 16px; border-radius: 10px;
  background: #3d54e0; color: #fff; text-decoration: none; font-size: 13px; font-weight: 600;
}
.ls-media-link:hover { background: #3246c4; }

/* Lesson heading and actions */
.ls-lesson-head { margin: 22px 0 18px; }
.ls-kicker { font-size: 12.5px; color: var(--ls-muted); margin-bottom: 6px; font-variant-numeric: tabular-nums; }
.ls-lesson-title {
  font-size: clamp(20px, 2.6vw, 28px); font-weight: 700; line-height: 1.25;
  letter-spacing: -.015em; color: var(--ls-text);
}
.ls-lesson-title:focus { outline: none; }
.ls-actions {
  display: flex; align-items: center; gap: 10px; flex-wrap: wrap;
  padding-bottom: 22px; border-bottom: 1px solid var(--ls-border);
}
.ls-actions-main { display: flex; align-items: center; gap: 10px; flex: 1; }
.ls-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 8px;
  height: 42px; padding: 0 16px; border-radius: 10px;
  font-family: inherit; font-size: 13.5px; font-weight: 600; cursor: pointer;
  border: 1px solid var(--ls-border); background: var(--ls-surf); color: var(--ls-text);
  transition: background .18s, border-color .18s, color .18s;
}
.ls-btn:hover:not(:disabled) { background: var(--ls-soft); }
.ls-btn:disabled { opacity: .45; cursor: default; }
.ls-btn-primary { background: #3d54e0; border-color: #3d54e0; color: #fff; }
.ls-btn-primary:hover:not(:disabled) { background: #3246c4; border-color: #3246c4; }
.ls-btn-done { color: var(--ls-green); border-color: color-mix(in srgb, var(--ls-green) 40%, transparent); }
.ls-btn-done:hover:not(:disabled) { color: var(--ls-muted); border-color: var(--ls-border); }

/* Notes */
.ls-notes { padding-top: 22px; }
.ls-notes h2 {
  font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase;
  color: var(--ls-muted); margin-bottom: 10px;
}
.ls-notes p { font-size: 15px; line-height: 1.75; color: var(--ls-text); white-space: pre-line; max-width: 68ch; }

/* Finished banner */
.ls-finished {
  display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
  padding: 16px 18px; margin-bottom: 20px; border-radius: 14px;
  background: color-mix(in srgb, var(--ls-green) 10%, var(--ls-surf));
  border: 1px solid color-mix(in srgb, var(--ls-green) 35%, transparent);
}
.ls-finished > svg { color: var(--ls-green); flex-shrink: 0; }
.ls-finished-text { flex: 1; min-width: 200px; }
.ls-finished-title { font-size: 15px; font-weight: 700; color: var(--ls-text); }
.ls-finished-body { font-size: 13px; color: var(--ls-muted); margin-top: 2px; }
.ls-finished a { text-decoration: none; }

/* Side: course card + lesson list */
.ls-side { position: sticky; top: 84px; display: flex; flex-direction: column; gap: 16px; min-width: 0; }
.ls-course, .ls-list-card {
  background: var(--ls-surf); border: 1px solid var(--ls-border); border-radius: 16px;
}
.ls-course { padding: 18px 18px 16px; }
.ls-cat { font-size: 11px; letter-spacing: .16em; text-transform: uppercase; font-weight: 600; color: var(--ls-accent); margin-bottom: 6px; }
.ls-course-title { font-size: 17px; font-weight: 700; line-height: 1.3; color: var(--ls-text); margin-bottom: 14px; }
.ls-meter { height: 6px; border-radius: 999px; background: var(--ls-soft); overflow: hidden; }
.ls-light .ls-meter { background: #e2e8f0; }
.ls-meter > span { display: block; height: 100%; border-radius: inherit; background: var(--ls-accent); transition: width .4s ease; }
.ls-progress-label {
  display: flex; justify-content: space-between; gap: 10px;
  font-size: 12px; color: var(--ls-muted); margin-top: 8px; font-variant-numeric: tabular-nums;
}
.ls-about { margin-top: 14px; border-top: 1px solid var(--ls-border); padding-top: 12px; }
.ls-about summary {
  cursor: pointer; font-size: 13px; font-weight: 600; color: var(--ls-text);
  list-style: none; display: flex; align-items: center; justify-content: space-between; border-radius: 6px;
}
.ls-about summary::-webkit-details-marker { display: none; }
.ls-about summary svg { color: var(--ls-muted); transition: transform .2s; }
.ls-about[open] summary svg { transform: rotate(180deg); }
.ls-about p { margin-top: 10px; font-size: 13px; line-height: 1.65; color: var(--ls-muted); white-space: pre-line; }

.ls-list-card { padding: 8px; max-height: calc(100vh - 340px); min-height: 220px; overflow-y: auto; }
.ls-list-title {
  font-size: 12px; font-weight: 600; letter-spacing: .12em; text-transform: uppercase;
  color: var(--ls-muted); padding: 8px 10px 8px;
}
.ls-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 2px; }
.ls-item {
  width: 100%; display: flex; align-items: flex-start; gap: 12px;
  padding: 10px; border-radius: 10px; border: none;
  background: transparent; color: var(--ls-text);
  font-family: inherit; text-align: left; cursor: pointer;
  transition: background .15s;
}
.ls-item:hover { background: var(--ls-soft); }
.ls-item.is-current { background: var(--ls-accent-bg); }
.ls-item-mark {
  width: 24px; height: 24px; border-radius: 50%; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  border: 1.5px solid var(--ls-border); color: var(--ls-muted);
  font-size: 11px; font-weight: 600; font-variant-numeric: tabular-nums;
}
.ls-item.is-current .ls-item-mark { border-color: var(--ls-accent); color: var(--ls-accent); }
.ls-item.is-done .ls-item-mark { background: #16a34a; border-color: #16a34a; color: #fff; }
.ls-item-text { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; padding-top: 2px; }
.ls-item-title { font-size: 13.5px; font-weight: 500; line-height: 1.35; }
.ls-item.is-current .ls-item-title { font-weight: 600; }
.ls-item.is-done:not(.is-current) .ls-item-title { color: var(--ls-muted); }
.ls-item-dur { font-size: 11.5px; color: var(--ls-muted); }

/* Empty / not found / loading */
.ls-state {
  min-height: calc(100vh - 60px);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 10px; padding: 24px; text-align: center;
}
.ls-state svg { color: var(--ls-accent); margin-bottom: 4px; }
.ls-state-title { font-size: 17px; font-weight: 600; }
.ls-state-hint { font-size: 13.5px; color: var(--ls-muted); margin-bottom: 8px; }
.ls-state a { text-decoration: none; }
.ls-empty { padding: 40px 20px; text-align: center; color: var(--ls-muted); font-size: 14px; border: 1px dashed var(--ls-border); border-radius: 16px; }
.ls-sk { background: var(--ls-soft); border-radius: 12px; animation: ls-pulse 1.4s ease-in-out infinite; }
@keyframes ls-pulse { 50% { opacity: .5; } }
@media (prefers-reduced-motion: reduce) { .ls-sk { animation: none; } .ls-meter > span { transition: none; } }

@media (max-width: 960px) {
  .ls-wrap { grid-template-columns: minmax(0, 1fr); gap: 24px; padding: 0 0 48px; }
  .ls-main { padding: 0; }
  .ls-player { border-radius: 0; border-left: 0; border-right: 0; }
  .ls-lesson-head, .ls-actions, .ls-notes, .ls-finished { margin-left: 16px; margin-right: 16px; }
  .ls-finished { margin-top: 16px; }
  .ls-audio { margin: 16px; }
  .ls-side { position: static; padding: 0 16px; }
  .ls-list-card { max-height: none; }
}
@media (max-width: 640px) {
  .ls-top { padding: 0 12px; gap: 10px; }
  .ls-top-title { text-align: left; }
  .ls-actions-main { flex-basis: 100%; order: -1; }
  .ls-actions-main .ls-btn { flex: 1; }
  .ls-actions > .ls-btn { flex: 1; }
}

@media (max-width: 768px) { .ls-back { min-height: 40px; } }

/* Secondary gold (brand highlight) */
.ls-root.ls-dark  { --ls-gold: #f2b705; }
.ls-root.ls-light { --ls-gold: #866400; }
.ls-cat { color: var(--ls-gold); }
.ls-meter > span { background: #f2b705; }
.ls-btn-primary { background: #f2b705; border-color: #f2b705; color: #0b1230; }
.ls-btn-primary:hover:not(:disabled) { background: #ffc72c; border-color: #ffc72c; }
`;
