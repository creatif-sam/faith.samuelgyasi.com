// Loaded after blogStyles: one sidebar column on the right that drops below
// the posts on phones, category buttons for phones, top-anchored covers,
// larger small text, and tighter spacing.
export const blogRefreshStyles = `
/* Readable secondary text (was #7a7060 / #3e3830 on near-black) */
.fdp { --dim: #9a917f; --dimmer: #7d7464; }

/* ── LAYOUT: posts, then one sidebar column ── */
.fb-layout-with-sidebar { max-width: 1320px; margin: 0 auto; gap: 40px; padding-top: 32px; }
.fb-main-content { order: 1; }
.fb-side { order: 2; flex: 0 0 300px; display: flex; flex-direction: column; gap: 24px; position: sticky; top: 96px; }
.fdp .fb-side .blog-sidebar, .fdp .fb-side .series-sidebar { position: static; max-height: none; overflow: visible; flex: none; width: auto; order: initial; }

/* ── CATEGORY BUTTONS (phones only; desktop has the sidebar list) ── */
.fb-cat-chips { display: none; gap: 8px; overflow-x: auto; padding: 2px 2px 14px; margin-bottom: 6px; scrollbar-width: none; }
.fb-cat-chips::-webkit-scrollbar { display: none; }
.fb-cat-chip {
  flex: 0 0 auto; display: inline-flex; align-items: center; gap: 8px; min-height: 40px; padding: 0 16px;
  border-radius: 999px; border: 1px solid var(--line); background: rgba(245,243,239,.03);
  font-family: var(--font-poppins),'Poppins',sans-serif; font-size: 14px; color: var(--cream); cursor: pointer;
}
.fb-cat-chip.is-active { background: #546cfa; border-color: transparent; color: #fff; }
.fb-cat-chip-count { font-size: 12px; opacity: .7; }

/* ── TOOLBAR above the featured post ── */
.fb-toolbar { padding-bottom: 16px; margin-bottom: 28px; }
.fb-toolbar-count { font-size: 12.5px; letter-spacing: .08em; }
.fb-toolbar-sort { font-size: 12px; letter-spacing: .06em; }
.fb-toolbar-sort select { min-height: 40px; font-size: 13px; padding: 8px 12px; }

/* ── FEATURED + CARDS ── */
.fb-featured { padding: 0 0 44px; }
.fb-featured-cover { height: auto; aspect-ratio: 16 / 10; }
.fb-cover-top { object-position: center top; }
.fb-featured-title { font-size: clamp(28px, 3.6vw, 46px); }
.fb-grid { padding-top: 40px; }

.fb-kicker { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; }
.fb-featured .fb-kicker { margin-bottom: 14px; }
.fb-featured-tag, .fb-card-tag { font-size: 11.5px; letter-spacing: .18em; margin: 0; padding: 0; }
.fb-series-badge { font-size: 11.5px; letter-spacing: .08em; color: var(--dim); margin: 0; }
.fb-meta { font-size: 12px; letter-spacing: .06em; color: var(--dim); }
.fb-meta span:nth-child(2) { opacity: .6; }

/* Cards: same serif as the featured title; title doesn't stretch, so excerpts line up */
.fb-card { padding: 32px 28px 28px; }
.fb-card-cover { margin: -32px -28px 8px; height: auto; aspect-ratio: 16 / 10; }
.fb-card-title { font-family: var(--font-playfair),'Playfair Display',serif; font-size: clamp(20px, 1.8vw, 24px); font-weight: 600; line-height: 1.25; flex: none; }
.fb-card-excerpt { font-size: 14px; flex: 1; display: -webkit-box; -webkit-line-clamp: 4; -webkit-box-orient: vertical; overflow: hidden; }
.fb-card:hover { transform: translateY(-4px); }

/* ── SMALL TEXT ELSEWHERE ── */
.fb-eyebrow { font-size: 12px; letter-spacing: .3em; }
.fb-search-input { font-size: 16px; }
.fb-search-results { font-size: 12px; letter-spacing: .1em; }
.fb-page-btn { min-width: 40px; height: 40px; font-size: 13px; }
.fdp .breadcrumb-link, .fdp .breadcrumb-separator, .fdp .breadcrumb-current { font-size: 12px; }
.fdp .bsw-recent-date { font-size: 12px; }

@media (max-width: 1080px) {
  .fb-layout-with-sidebar { flex-direction: column; align-items: stretch; }
  .fb-side { position: static; flex: none; width: 100%; }
  .fb-cat-chips { display: flex; }
  .fdp .fb-side .bsw--cats { display: none; }
}
@media (max-width: 900px) {
  .fb-layout-with-sidebar { padding-top: 20px; }
  .fb-header { padding-bottom: 32px; }
  .fb-search-container { padding: 18px 24px; }
  .fb-featured { padding-bottom: 32px; }
  .fb-featured-cover { height: auto; }
  .fb-grid { padding-top: 28px; }
  .fb-card { padding: 26px 22px 22px; }
  .fb-card-cover { margin: -26px -22px 6px; }
}

/* ── LIGHT MODE ── */
:root:not(.dark) .fdp { --dim: #4a4640; --dimmer: #6a6058; }
:root:not(.dark) .fb-cat-chip { background: #fff; border-color: rgba(10,10,10,.15); color: #1a1816; }
:root:not(.dark) .fb-cat-chip.is-active { background: #3d54e0; color: #fff; }
:root:not(.dark) .fb-series-badge { color: #5c544c; }
`;
