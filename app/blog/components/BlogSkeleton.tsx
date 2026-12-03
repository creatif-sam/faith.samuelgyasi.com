// Placeholder layouts shown while the journal or an article loads. No text, so
// they read the same in English and French; colours follow the light/dark theme.

import type { CSSProperties } from "react";

const skeletonCss = `
.bsk { min-height:100vh; background:#080807; --bsk-block:rgba(240,236,228,.06); --bsk-shine:rgba(240,236,228,.1); }
:root:not(.dark) .bsk { background:#ffffff; --bsk-block:rgba(26,24,20,.06); --bsk-shine:rgba(26,24,20,.1); }
.bsk-bar { background:linear-gradient(90deg,var(--bsk-block) 0%,var(--bsk-shine) 50%,var(--bsk-block) 100%); background-size:200% 100%; animation:bsk-shine 1.4s ease-in-out infinite; border-radius:6px; }
@keyframes bsk-shine { 0% { background-position:100% 0; } 100% { background-position:-100% 0; } }
@media (prefers-reduced-motion: reduce) { .bsk-bar { animation:none; } }
.bsk-head { max-width:760px; margin:0 auto; padding:150px 24px 56px; display:flex; flex-direction:column; align-items:center; gap:18px; }
.bsk-grid { max-width:1100px; margin:0 auto; padding:0 24px 80px; display:grid; grid-template-columns:repeat(auto-fill,minmax(280px,1fr)); gap:24px; }
.bsk-card { display:flex; flex-direction:column; gap:12px; }
.bsk-article { max-width:760px; margin:0 auto; padding:150px 24px 80px; display:flex; flex-direction:column; gap:18px; }
`;

function Bar({ w, h, style }: { w: string; h: number; style?: CSSProperties }) {
  return <div className="bsk-bar" style={{ width: w, height: h, ...style }} />;
}

export function BlogListSkeleton() {
  return (
    <div className="bsk" aria-busy="true">
      <style>{skeletonCss}</style>
      <div className="bsk-head">
        <Bar w="120px" h={10} />
        <Bar w="70%" h={44} />
        <Bar w="45%" h={44} />
        <Bar w="80%" h={14} style={{ marginTop: 8 }} />
      </div>
      <div className="bsk-grid">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div key={i} className="bsk-card">
            <Bar w="100%" h={180} />
            <Bar w="30%" h={9} />
            <Bar w="90%" h={18} />
            <Bar w="75%" h={12} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArticleSkeleton() {
  return (
    <div className="bsk" aria-busy="true">
      <style>{skeletonCss}</style>
      <div className="bsk-article">
        <Bar w="90px" h={9} />
        <Bar w="95%" h={48} />
        <Bar w="60%" h={48} />
        <Bar w="220px" h={9} style={{ marginBottom: 20 }} />
        <Bar w="100%" h={320} style={{ marginBottom: 24 }} />
        {[100, 96, 98, 88, 100, 92, 60].map((w, i) => (
          <Bar key={i} w={`${w}%`} h={14} />
        ))}
      </div>
    </div>
  );
}
