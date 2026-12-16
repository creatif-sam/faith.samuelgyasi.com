// Loaded after the layout and component styles: a shorter hero, the "Next up"
// feature, side-by-side upcoming cards, compact past cards, and larger,
// higher-contrast small text.
export const upcomingRefreshStyles = `
/* ── HERO: shorter, so the next event is on the first screen ── */
.up-hero { padding: 120px 8% 44px; border-bottom: 0; max-width: 1200px; }
.up-eyebrow {
  font-family: var(--font-poppins),'Poppins',sans-serif;
  font-size: 12px; font-weight: 500; letter-spacing: .18em; text-transform: uppercase;
  color: #8b9cff; margin-bottom: 14px;
  opacity: 0; animation: up-rise .9s .1s ease forwards;
}
.up-headline {
  font-size: clamp(44px, 6vw, 80px); line-height: 1.02;
  color: var(--white); -webkit-text-stroke: 0; margin-bottom: 18px;
}
.up-sub { color: rgba(245,243,239,.68); max-width: 620px; }
.up-hero-actions { margin-top: 28px; flex-direction: row; align-items: center; flex-wrap: wrap; gap: 14px 24px; }
.up-hero-reserve-hint { font-size: 11px; letter-spacing: .16em; color: rgba(139,156,255,.7); }

/* ── BODY ── */
.up-body { padding: 16px 8% 100px; max-width: 1200px; }
.up-section { margin-bottom: 72px; }
.up-section--next { margin-bottom: 64px; }
.up-section-label { font-size: 11px; letter-spacing: .2em; color: rgba(139,156,255,.8); }
.up-section-title { font-size: clamp(24px, 3vw, 34px); margin-bottom: 24px; }
.up-section-title--past { color: rgba(245,243,239,.6); }
.up-group + .up-group { margin-top: 32px; }

/* ── CARD TEXT: bigger and easier to read ── */
.up-card-flyer { display: block; }
/* no flyer: the logo, whole and centred on a soft tint */
.up-card-flyer:has(.up-card-flyer-img--logo) { background: rgba(84,108,250,.1); }
.up-card-flyer-img--logo { object-fit: contain; padding: 20%; }
.up-card-date { font-size: 12.5px; color: rgba(245,243,239,.66); }
.up-card-format { font-size: 10px; letter-spacing: .12em; white-space: nowrap; }
.up-card-format--online { color: #86efac; }
.up-card-format--in-person { color: #93c5fd; }
.up-card-format--both { color: #d8b4fe; }
.up-card-meta-row { gap: 10px; flex-wrap: wrap; }
.up-card-tag { font-size: 11px; letter-spacing: .16em; color: #8b9cff; }
.up-card-title-link { color: inherit; text-decoration: none; transition: color .2s; }
.up-card-title-link:hover { color: #8b9cff; }
.up-card-title-link:focus-visible { outline: 2px solid #8b9cff; outline-offset: 3px; border-radius: 4px; }
.up-card-desc { font-size: 14px; color: rgba(245,243,239,.66); }
.up-card-location { display: flex; align-items: center; gap: 6px; font-size: 13px; color: rgba(245,243,239,.58); }
.up-card-host { font-size: 12.5px; color: rgba(245,243,239,.55); }
.up-card-host-link { color: #8b9cff; }

.up-btn { font-size: 11px; letter-spacing: .14em; padding: 10px 16px; min-height: 40px; }
.up-card-actions { flex-wrap: wrap; gap: 10px; }
.up-countdown-label { font-size: 11px; letter-spacing: .16em; color: rgba(139,156,255,.85); }
.up-countdown-name { font-size: 10px; letter-spacing: .12em; color: rgba(245,243,239,.55); }

.up-card-foot { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 20px; margin-top: 14px; }
.up-card-textlink {
  display: inline-flex; align-items: center; gap: 6px;
  font-family: var(--font-poppins),'Poppins',sans-serif; font-size: 13px; font-weight: 500;
  color: #8b9cff; background: none; border: 0; padding: 6px 0; cursor: pointer; text-decoration: none; text-align: left;
}
.up-card-textlink:hover { text-decoration: underline; text-underline-offset: 3px; }
.up-card-textlink--end { margin-left: auto; }

.up-today {
  display: inline-flex; align-items: center; gap: 8px; margin: 14px 0;
  font-family: var(--font-poppins),'Poppins',sans-serif; font-size: 13px; font-weight: 600;
  color: #0a0a0a; background: var(--gold-gradient); padding: 6px 14px; border-radius: 999px;
}

/* ── NEXT UP + ALSO COMING UP: flyer beside the details ── */
.up-cards--side { grid-template-columns: 1fr; gap: 20px; }
.up-card--side { display: grid; grid-template-columns: minmax(0, 340px) minmax(0, 1fr); }
.up-card--side:hover { transform: none; }
.up-card--side .up-card-body-wrap { padding: 30px 34px; align-self: center; }
.up-card--feature {
  grid-template-columns: minmax(0, 440px) minmax(0, 1fr);
  background: rgba(123,143,252,.05); border-color: rgba(123,143,252,.24);
}
.up-card--feature .up-card-title { font-size: clamp(24px, 2.6vw, 34px); line-height: 1.2; }
.up-card--feature .up-card-body-wrap { padding: 36px 40px; }
.up-next-label {
  display: inline-flex; align-items: center; gap: 8px; margin-bottom: 14px;
  font-family: var(--font-poppins),'Poppins',sans-serif; font-size: 12px; font-weight: 600;
  letter-spacing: .18em; text-transform: uppercase; color: #8b9cff;
}
.up-next-label::before {
  content: ''; width: 8px; height: 8px; border-radius: 50%; background: #8b9cff;
  box-shadow: 0 0 0 0 rgba(139,156,255,.6); animation: up-pulse 2s infinite;
}
@keyframes up-pulse { 70% { box-shadow: 0 0 0 8px rgba(139,156,255,0); } 100% { box-shadow: 0 0 0 0 rgba(139,156,255,0); } }
@media (prefers-reduced-motion: reduce) { .up-next-label::before { animation: none; } }

/* ── PAST: compact cards, fully legible ── */
.up-cards--past { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px; }
.up-card--past.up-visible { opacity: 1; }
.up-card--past .up-card-flyer-img { filter: saturate(.75); }
.up-card--past:hover .up-card-flyer-img { filter: none; }
.up-card--past .up-card-body-wrap { padding: 14px 16px 16px; }
.up-card--past .up-card-date { margin-bottom: 6px; }
.up-card--past .up-card-title { font-size: 15.5px; line-height: 1.35; margin-bottom: 4px; }
.up-card--past .up-card-textlink { font-size: 12.5px; }
.up-card-past-badge { font-size: 10px; letter-spacing: .14em; padding: 5px 9px; color: rgba(245,243,239,.8); }

.up-more { display: flex; flex-direction: column; align-items: center; gap: 10px; margin-top: 32px; }
.up-more-count { font-family: var(--font-poppins),'Poppins',sans-serif; font-size: 12.5px; color: rgba(245,243,239,.55); }

/* ── SMALL TEXT ELSEWHERE (notify box and forms) ── */
.up-notify-eyebrow, .up-reserve-eyebrow { font-size: 11px; letter-spacing: .22em; }
.up-notify-btn { font-size: 12px; letter-spacing: .18em; }
.up-modal-eyebrow { font-size: 11px; letter-spacing: .18em; }
.up-form-label, .up-reserve-label { font-size: 11px; letter-spacing: .12em; color: rgba(245,243,239,.6); }
.up-form-optional, .up-reserve-optional { font-size: 11px; color: rgba(245,243,239,.45); }
.up-modal-form .up-btn--gold { font-size: 11px; }
.up-detail-back { font-size: 12px; letter-spacing: .12em; }

@media (max-width: 1100px) {
  .up-cards--past { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .up-card--feature, .up-card--side { grid-template-columns: minmax(0, 300px) minmax(0, 1fr); }
  .up-card--feature .up-card-body-wrap, .up-card--side .up-card-body-wrap { padding: 26px 28px; }
}
@media (max-width: 760px) {
  .up-card--feature, .up-card--side { grid-template-columns: minmax(0, 1fr); }
  .up-cards--past { grid-template-columns: repeat(2, minmax(0, 1fr)); }
}
@media (max-width: 600px) {
  .up-hero { padding: 100px 6% 28px; }
  .up-hero-actions { align-items: center; margin-top: 22px; }
  .up-body { padding: 8px 6% 72px; }
  .up-section { margin-bottom: 56px; }
  .up-cards--past { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .up-card--feature .up-card-body-wrap, .up-card--side .up-card-body-wrap { padding: 22px 20px 24px; }
  .up-card--past .up-card-body-wrap { padding: 10px 12px 12px; }
  .up-card--past .up-card-title { font-size: 14px; }
  .up-card--past .up-card-date { font-size: 11.5px; }
  .up-card--past .up-card-textlink { font-size: 12px; text-align: left; }
  .up-card-past-badge { top: 8px; right: 8px; font-size: 9.5px; letter-spacing: .1em; }
  .up-card-actions .up-btn { flex: 1 1 auto; }
  .up-card-textlink--end { margin-left: 0; }
}

/* ── LIGHT MODE ── */
:root:not(.dark) .up-eyebrow, :root:not(.dark) .up-next-label, :root:not(.dark) .up-card-tag,
:root:not(.dark) .up-card-textlink, :root:not(.dark) .up-section-label { color: #3d54e0; }
:root:not(.dark) .up-next-label::before { background: #3d54e0; }
:root:not(.dark) .up-headline { color: #1a1816; -webkit-text-stroke: 0; }
:root:not(.dark) .up-sub { color: #4a4640; }
:root:not(.dark) .up-hero-reserve-hint { color: rgba(61,84,224,.75); }
:root:not(.dark) .up-section-title--past { color: rgba(10,10,10,.55); }
:root:not(.dark) .up-card--feature { background: rgba(61,84,224,.05); border-color: rgba(61,84,224,.25); }
:root:not(.dark) .up-card-title-link:hover { color: #3d54e0; }
:root:not(.dark) .up-card-date { color: rgba(10,10,10,.62); }
:root:not(.dark) .up-card-desc { color: #4a4640; }
:root:not(.dark) .up-card-location, :root:not(.dark) .up-card-host { color: #5c544c; }
:root:not(.dark) .up-card-format--online { color: #15803d; }
:root:not(.dark) .up-card-format--in-person { color: #1d4ed8; }
:root:not(.dark) .up-card-format--both { color: #7e22ce; }
:root:not(.dark) .up-countdown-label { color: #3d54e0; }
:root:not(.dark) .up-countdown-name { color: rgba(10,10,10,.55); }
:root:not(.dark) .up-today { color: #fff; }
:root:not(.dark) .up-card-past-badge { color: #4a4640; }
:root:not(.dark) .up-more-count { color: rgba(10,10,10,.55); }
:root:not(.dark) .up-form-label, :root:not(.dark) .up-reserve-label { color: rgba(10,10,10,.62); }
:root:not(.dark) .up-form-optional, :root:not(.dark) .up-reserve-optional { color: rgba(10,10,10,.45); }
`;
