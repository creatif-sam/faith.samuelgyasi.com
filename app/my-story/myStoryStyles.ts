// Styles for the My Story page. Dark is the default; html.light switches the palette.
export const myStoryStyles = `
.msp {
  --ms-bg: #0a0a0a;
  --ms-surface: rgba(123,143,252,.05);
  --ms-text: #f5f3ef;
  --ms-body: rgba(245,243,239,.78);
  --ms-muted: rgba(245,243,239,.55);
  --ms-line: rgba(245,243,239,.1);
  --ms-accent: #8b9bff;
  --ms-accent-strong: #546cfa;
  --ms-accent-soft: rgba(123,143,252,.14);
  background: var(--ms-bg);
  color: var(--ms-text);
  font-family: var(--font-poppins), 'Ubuntu', sans-serif;
  overflow-x: clip;
}
html.light .msp {
  --ms-bg: #ffffff;
  --ms-surface: rgba(84,108,250,.045);
  --ms-text: #15140f;
  --ms-body: rgba(21,20,15,.8);
  --ms-muted: rgba(21,20,15,.58);
  --ms-line: rgba(21,20,15,.1);
  --ms-accent: #3d54e0;
  --ms-accent-soft: rgba(84,108,250,.1);
}
.msp-wrap { max-width: 1120px; margin: 0 auto; padding: 0 32px; }
.msp-eyebrow {
  font-size: 13px; font-weight: 500; letter-spacing: .02em;
  color: var(--ms-accent);
  margin: 0 0 12px;
}
.msp-h2 {
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
  font-size: clamp(30px, 4vw, 42px);
  font-weight: 600; line-height: 1.15;
  color: var(--ms-text);
  margin: 0 0 28px;
}

/* Opening */
.msp-hero { padding: 120px 0 88px; }
.msp-hero .msp-wrap {
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, .9fr);
  gap: 64px;
  align-items: center;
}
.msp-title {
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
  font-size: clamp(52px, 7vw, 88px);
  font-weight: 700; line-height: 1;
  letter-spacing: -.02em;
  color: var(--ms-text);
  margin: 0 0 28px;
}
.msp-title em { font-style: italic; font-weight: 400; color: var(--ms-accent); }
.msp-lead {
  font-size: clamp(17px, 1.6vw, 19px);
  font-weight: 300; line-height: 1.75;
  color: var(--ms-body);
  max-width: 560px;
  margin: 0 0 36px;
}
.msp-facts {
  display: grid; gap: 14px;
  margin: 0; padding: 22px 0 0;
  border-top: 1px solid var(--ms-line);
  max-width: 560px;
}
.msp-fact { display: grid; grid-template-columns: 120px 1fr; gap: 16px; }
.msp-fact dt { font-size: 13px; color: var(--ms-muted); }
.msp-fact dd { margin: 0; font-size: 15px; color: var(--ms-text); }
.msp-portrait {
  position: relative;
  border-radius: 24px;
  overflow: hidden;
  aspect-ratio: 4 / 5;
  background: var(--ms-surface);
  box-shadow: 0 30px 80px rgba(0,0,0,.35);
}
html.light .msp-portrait { box-shadow: 0 24px 60px rgba(30,30,60,.14); }
.msp-portrait img { object-fit: cover; object-position: 50% 30%; }

/* Chapters */
.msp-chapters { padding: 88px 0; border-top: 1px solid var(--ms-line); }
.msp-chapters .msp-wrap { max-width: 860px; }
.msp-timeline { list-style: none; margin: 16px 0 0; padding: 0; position: relative; }
.msp-timeline::before {
  content: '';
  position: absolute; left: 7px; top: 10px; bottom: 10px;
  width: 2px;
  background: linear-gradient(var(--ms-accent-soft), var(--ms-line));
}
.msp-chapter { position: relative; padding: 0 0 56px 48px; }
.msp-chapter:last-child { padding-bottom: 0; }
.msp-chapter::before {
  content: '';
  position: absolute; left: 0; top: 6px;
  width: 16px; height: 16px; border-radius: 50%;
  background: var(--ms-bg);
  border: 2px solid var(--ms-accent);
  box-shadow: 0 0 0 5px var(--ms-bg);
}
.msp-chapter:last-child::before { background: var(--ms-accent); }
.msp-year {
  display: inline-block;
  font-size: 13px; font-weight: 600;
  color: var(--ms-accent);
  background: var(--ms-accent-soft);
  border-radius: 999px;
  padding: 3px 12px;
  margin-bottom: 12px;
}
.msp-chapter h3 {
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
  font-size: clamp(21px, 2.4vw, 26px);
  font-weight: 600; line-height: 1.3;
  color: var(--ms-text);
  margin: 0 0 14px;
}
.msp-chapter p {
  font-size: 16.5px; font-weight: 300; line-height: 1.8;
  color: var(--ms-body);
  margin: 0;
  max-width: 680px;
}
.msp-chapter p + p { margin-top: 14px; }
.msp-quote {
  margin: 22px 0 0;
  padding: 18px 22px;
  border-left: 3px solid var(--ms-accent);
  background: var(--ms-surface);
  border-radius: 0 12px 12px 0;
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
  font-size: 19px; font-style: italic; line-height: 1.6;
  color: var(--ms-text);
  max-width: 680px;
}

/* Present chapter */
.msp-now { padding: 88px 0; background: var(--ms-surface); border-top: 1px solid var(--ms-line); border-bottom: 1px solid var(--ms-line); }
.msp-now-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; }
.msp-card {
  background: var(--ms-bg);
  border: 1px solid var(--ms-line);
  border-radius: 18px;
  padding: 26px 26px 28px;
}
.msp-card h3 {
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
  font-size: 20px; font-weight: 600; line-height: 1.35;
  color: var(--ms-text);
  margin: 0 0 12px;
}
.msp-card p { font-size: 15px; font-weight: 300; line-height: 1.75; color: var(--ms-body); margin: 0; }
.msp-photos {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-top: 40px;
}
.msp-photo {
  position: relative;
  border-radius: 16px;
  overflow: hidden;
  aspect-ratio: 3 / 4;
  background: var(--ms-line);
}
.msp-photo img { object-fit: cover; object-position: 50% 22%; transition: transform .6s ease; }
.msp-photo:hover img { transform: scale(1.03); }

/* Why I share this */
.msp-why { padding: 88px 0; }
.msp-why-lead {
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
  font-size: clamp(19px, 2vw, 23px);
  line-height: 1.65;
  color: var(--ms-text);
  max-width: 780px;
  margin: 0;
}
.msp-why-ref { display: block; margin-top: 12px; font-family: var(--font-poppins), 'Ubuntu', sans-serif; font-size: 14px; color: var(--ms-muted); }
.msp-acts { display: grid; grid-template-columns: repeat(3, 1fr); gap: 32px; margin-top: 48px; }
.msp-act { border-top: 2px solid var(--ms-accent); padding-top: 18px; }
.msp-act-label { font-size: 13px; font-weight: 500; color: var(--ms-accent); margin: 0 0 8px; }
.msp-act h3 {
  font-family: var(--font-playfair), 'Playfair Display', Georgia, serif;
  font-size: 19px; font-weight: 600;
  color: var(--ms-text);
  margin: 0 0 10px;
}
.msp-act p { font-size: 15px; font-weight: 300; line-height: 1.75; color: var(--ms-body); margin: 0; }

/* Admin-written section */
.msp-extra { padding: 0 0 88px; }
.msp-extra .msp-wrap { max-width: 860px; }
.msp-extra-body { font-size: 16.5px; font-weight: 300; line-height: 1.8; color: var(--ms-body); white-space: pre-wrap; }
.msp-extra-gallery { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; margin-top: 28px; }
.msp-extra-gallery img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 12px; display: block; }

/* Closing invitation */
.msp-cta { padding: 0 0 96px; }
.msp-cta-card {
  text-align: center;
  padding: 56px 32px;
  border-radius: 24px;
  background: linear-gradient(160deg, rgba(84,108,250,.18), rgba(84,108,250,.05));
  border: 1px solid rgba(123,143,252,.22);
}
html.light .msp-cta-card { background: linear-gradient(160deg, rgba(84,108,250,.1), rgba(84,108,250,.03)); border-color: rgba(84,108,250,.18); }
.msp-cta-card .msp-h2 { margin-bottom: 12px; }
.msp-cta-card p { font-size: 16.5px; font-weight: 300; line-height: 1.7; color: var(--ms-body); max-width: 520px; margin: 0 auto 28px; }
.msp-cta-actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 12px; }
.msp-btn {
  display: inline-flex; align-items: center; gap: 8px;
  height: 46px; padding: 0 22px;
  border-radius: 12px;
  font-size: 15px; font-weight: 500;
  text-decoration: none;
  border: 1px solid var(--ms-line);
  color: var(--ms-text);
  background: var(--ms-bg);
  transition: border-color .2s, background .2s, transform .2s;
}
.msp-btn:hover { border-color: var(--ms-accent); }
.msp-btn--primary { background: var(--ms-accent-strong); border-color: transparent; color: #fff; box-shadow: 0 6px 20px rgba(84,108,250,.3); }
.msp-btn--primary:hover { background: #3d54e0; border-color: transparent; }
.msp-btn:focus-visible { outline: none; box-shadow: 0 0 0 3px rgba(123,143,252,.45); }

/* Gentle reveal, only once JavaScript is running and motion is welcome */
.msp-js .msp-reveal { opacity: 0; transform: translateY(18px); transition: opacity .7s ease, transform .7s ease; }
.msp-js .msp-reveal.is-in { opacity: 1; transform: none; }
@media (prefers-reduced-motion: reduce) {
  .msp-js .msp-reveal { opacity: 1; transform: none; transition: none; }
  .msp-photo img { transition: none; }
}
@media print {
  .msp-js .msp-reveal { opacity: 1; transform: none; }
}

/* Tablet */
@media (max-width: 960px) {
  .msp-hero { padding: 104px 0 64px; }
  .msp-hero .msp-wrap { grid-template-columns: 1fr; gap: 40px; }
  .msp-portrait { max-width: 520px; aspect-ratio: 5 / 4; }
  .msp-now-grid, .msp-acts { grid-template-columns: 1fr; }
  .msp-photos { grid-template-columns: repeat(2, 1fr); }
}
/* Phone */
@media (max-width: 560px) {
  .msp-wrap { padding: 0 20px; }
  .msp-hero { padding: 96px 0 56px; }
  .msp-portrait { aspect-ratio: 4 / 5; }
  .msp-fact { grid-template-columns: 1fr; gap: 2px; }
  .msp-chapters, .msp-now, .msp-why { padding: 64px 0; }
  .msp-chapter { padding-left: 36px; padding-bottom: 44px; }
  .msp-chapter p { font-size: 16px; }
  .msp-photos { gap: 10px; }
  .msp-cta-card { padding: 40px 22px; }
  .msp-btn { width: 100%; justify-content: center; }
}
`;
