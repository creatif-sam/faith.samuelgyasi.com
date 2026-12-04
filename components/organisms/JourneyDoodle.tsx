"use client";

// A short looping doodle under the transformation journey: four scenes drawn
// line by line, from the cave of Adullam (1 Samuel 22:1-2) to the mighty men
// (2 Samuel 23). Pure SVG + CSS, so it is a few KB, stays sharp, follows the
// site language and theme, and can be paused.
import { useEffect, useId, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { visionTranslations as t } from "@/lib/i18n/vision";

const SCENE_SECONDS = 4;
const SCENES = 4;
const G = 250; // ground line

type Pose = "stand" | "walk" | "lead" | "spear" | "sit" | "help" | "weak";

/** A stick figure whose feet are at (x, g). Every line draws itself in. */
function Fig({ x, g = G, pose = "stand", accent = false }: { x: number; g?: number; pose?: Pose; accent?: boolean }) {
  const cls = `jd-d${accent ? " jd-acc" : ""}`;
  const P = (d: string, extra = "") => <path className={`${cls}${extra}`} pathLength={1} d={d} />;
  const head = (cx: number, cy: number, r = 11) => <circle className={cls} pathLength={1} cx={cx} cy={cy} r={r} />;

  if (pose === "sit") {
    // sitting on the ground, knees up, head bowed, arms around the knees (facing right)
    return (
      <g>
        {head(x + 27, g - 54, 10)}
        {P(`M${x} ${g - 4} Q${x + 4} ${g - 30} ${x + 16} ${g - 46}`)}
        {P(`M${x} ${g - 4} L${x + 30} ${g - 30} L${x + 38} ${g}`)}
        {P(`M${x + 13} ${g - 38} L${x + 31} ${g - 25}`)}
      </g>
    );
  }

  const legs: Record<Pose, string> = {
    stand: `M${x - 11} ${g} L${x} ${g - 45} L${x + 11} ${g}`,
    walk: `M${x - 16} ${g} L${x} ${g - 45} L${x + 10} ${g - 2}`,
    lead: `M${x - 11} ${g} L${x} ${g - 45} L${x + 11} ${g}`,
    spear: `M${x - 14} ${g} L${x} ${g - 45} L${x + 14} ${g}`,
    help: `M${x - 11} ${g} L${x} ${g - 45} L${x + 11} ${g}`,
    weak: `M${x - 10} ${g} L${x} ${g - 45} L${x + 9} ${g}`,
    sit: "",
  };
  const arms: Record<Pose, string> = {
    stand: `M${x - 15} ${g - 56} L${x} ${g - 82} L${x + 15} ${g - 56}`,
    walk: `M${x - 14} ${g - 64} L${x} ${g - 82} L${x + 16} ${g - 66}`,
    lead: `M${x - 15} ${g - 56} L${x} ${g - 82} L${x + 20} ${g - 64}`,
    spear: `M${x - 17} ${g - 66} L${x} ${g - 82} L${x + 19} ${g - 78}`,
    help: `M${x - 15} ${g - 56} L${x} ${g - 82} L${x + 36} ${g - 84}`,
    weak: `M${x - 12} ${g - 58} L${x + 1} ${g - 80} L${x + 12} ${g - 56}`,
    sit: "",
  };
  const lean = pose === "weak" ? 3 : pose === "walk" ? 2 : 0;

  return (
    <g>
      {head(x + lean, g - 104)}
      {P(`M${x + lean} ${g - 93} L${x} ${g - 45}`)}
      {P(legs[pose])}
      {P(arms[pose])}
      {pose === "lead" && (
        <>
          {P(`M${x + 22} ${g - 126} L${x + 22} ${g}`)}
          {P(`M${x + 22} ${g - 126} q0 -11 -10 -10`)}
        </>
      )}
      {pose === "spear" && (
        <>
          {P(`M${x + 20} ${g - 140} L${x + 20} ${g}`)}
          {P(`M${x + 15} ${g - 132} L${x + 20} ${g - 147} L${x + 25} ${g - 132}`, " jd-acc")}
          <circle className="jd-d jd-acc jd-shield" pathLength={1} cx={x - 21} cy={g - 64} r={13} />
        </>
      )}
    </g>
  );
}

/** Height of the scene-4 hill (a symmetric quadratic curve) at x. */
function hillY(x: number) {
  const t = (x - 16) / 608;
  return 250 * (1 - t) ** 2 + 2 * 160 * t * (1 - t) + 250 * t ** 2;
}

export function JourneyDoodle() {
  const { lang } = useLang();
  const filterId = `jd-rough-${useId().replace(/:/g, "")}`;
  const [paused, setPaused] = useState(false);
  const [offscreen, setOffscreen] = useState(true);
  const ref = useRef<HTMLDivElement>(null);

  // Don't spend frames on it while it's off screen.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOffscreen(!e.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const P = (d: string, cls = "jd-d") => <path className={cls} pathLength={1} d={d} />;
  const delay = (i: number) => ({ "--d": `${i * SCENE_SECONDS - SCENES * SCENE_SECONDS}s` }) as React.CSSProperties;

  return (
    <figure
      ref={ref}
      className={`jd${paused || offscreen ? " is-paused" : ""}`}
      style={{ "--cycle": `${SCENES * SCENE_SECONDS}s` } as React.CSSProperties}
    >
      <div className="jd-stage">
        <svg viewBox="0 0 640 300" role="img" aria-label={t.doodle.label[lang]}>
          <defs>
            <filter id={filterId}>
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves={2} seed={4} />
              <feDisplacementMap in="SourceGraphic" scale={2.6} />
            </filter>
          </defs>

          {/* 1 — the cave of Adullam: men sitting with their heads down */}
          <g className="jd-scene jd-scene--1" style={delay(0)} filter={`url(#${filterId})`}>
            {P("M24 250 C40 170 90 90 190 70 C290 50 400 58 470 110 C530 155 580 205 616 250")}
            {P("M112 124 l14 -7")}{P("M392 84 l17 5")}{P("M516 168 l10 11")}{P("M84 196 l12 -3")}
            <path className="jd-d jd-shade" pathLength={1} d="M150 250 C156 186 206 136 290 134 C376 132 428 184 436 250 Z" />
            {P("M16 250 L624 250")}
            <Fig x={182} pose="sit" />
            <Fig x={252} pose="sit" />
            <Fig x={330} pose="sit" />
            {P("M262 176 q-12 0 -10 -11 q3 -12 16 -8 q6 -12 21 -6 q13 -2 13 11 q10 3 6 14 z")}
            {P("M272 184 l-3 8", "jd-d jd-acc")}{P("M285 184 l-3 8", "jd-d jd-acc")}{P("M298 184 l-3 8", "jd-d jd-acc")}
            {P("M222 182 q6 -5 12 0")}{P("M372 182 q6 -5 12 0")}
          </g>

          {/* 2 — they gather to David, who leads them */}
          <g className="jd-scene jd-scene--2" style={delay(1)} filter={`url(#${filterId})`}>
            {P("M16 212 Q120 172 230 206 T430 196 T624 206", "jd-d jd-mute")}
            {P("M16 250 L624 250")}
            <Fig x={482} pose="lead" accent />
            <g className="jd-walk">
              <Fig x={170} pose="walk" />
              <Fig x={226} pose="walk" />
              <Fig x={282} pose="walk" />
              <Fig x={338} pose="walk" />
              {P("M120 196 l-26 0", "jd-d jd-mute")}{P("M128 220 l-32 0", "jd-d jd-mute")}{P("M118 174 l-18 0", "jd-d jd-mute")}
            </g>
            {P("M374 138 Q420 108 454 128", "jd-d jd-acc")}
            {P("M443 120 L455 129 L441 135", "jd-d jd-acc")}
          </g>

          {/* 3 — the wilderness years: a tent, a fire, one man holding up another */}
          <g className="jd-scene jd-scene--3" style={delay(2)} filter={`url(#${filterId})`}>
            {P("M16 250 L110 160 L170 210 L250 120 L352 250", "jd-d jd-mute")}
            {P("M16 250 L624 250")}
            {P("M452 250 L512 156 L572 250 Z")}{P("M512 156 L512 250")}{P("M512 192 L530 250")}
            {P("M338 250 L384 238")}{P("M338 238 L384 250")}
            <path className="jd-flame" d="M361 238 C347 222 357 206 362 194 C367 208 379 220 361 238 Z" />
            <Fig x={190} pose="help" />
            <Fig x={230} pose="weak" />
            <Fig x={292} pose="stand" />
            {P("M548 66 l0 12 M542 72 l12 0", "jd-d jd-acc")}{P("M420 52 l0 10 M415 57 l10 0", "jd-d jd-acc")}{P("M330 78 l0 8 M326 82 l8 0", "jd-d jd-acc")}
          </g>

          {/* 4 — they stand on the hill as mighty men */}
          <g className="jd-scene jd-scene--4" style={delay(3)} filter={`url(#${filterId})`}>
            <circle className="jd-d jd-acc" pathLength={1} cx={552} cy={70} r={24} />
            {P("M552 32 l0 -12 M552 108 l0 12 M514 70 l-12 0 M590 70 l12 0 M525 43 l-8 -8 M579 43 l8 -8 M525 97 l-8 8 M579 97 l8 8", "jd-d jd-acc")}
            {P("M16 250 Q320 160 624 250")}
            {P("M16 250 L624 250", "jd-d jd-mute")}
            <g className="jd-rise">
              {[214, 274, 334, 394].map((x) => <Fig key={x} x={x} g={Math.round(hillY(x))} pose="spear" />)}
            </g>
          </g>
        </svg>
      </div>

      <figcaption className="jd-caption" aria-hidden="true">
        <span className="jd-caps">
          {t.doodle.scenes.map((c, i) => (
            <span key={i} className={`jd-cap jd-cap--${i + 1}`} style={delay(i)}>
              <strong>{i + 1}</strong> {c[lang]}
            </span>
          ))}
        </span>
        <span className="jd-dots">
          {t.doodle.scenes.map((_, i) => <span key={i} className={`jd-dot jd-dot--${i + 1}`} style={delay(i)} />)}
        </span>
      </figcaption>

      <button
        type="button"
        className="jd-toggle"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? t.doodle.play[lang] : t.doodle.pause[lang]}
        aria-pressed={paused}
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>

      <style>{jdStyles}</style>
    </figure>
  );
}

const jdStyles = `
.jd {
  --jd-ink: #1a1816; --jd-acc: #3d54e0; --jd-mute: rgba(26,24,22,.28); --jd-shade: rgba(10,10,10,.06);
  position: relative; max-width: 720px; margin: 56px auto 0; padding: 18px 18px 14px;
  border: 1px solid rgba(10,10,10,.08); border-radius: 18px; background: #fbfaf7;
}
.dark .jd {
  --jd-ink: #ece6da; --jd-acc: #8b9cff; --jd-mute: rgba(236,230,218,.25); --jd-shade: rgba(255,255,255,.05);
  border-color: rgba(255,255,255,.08); background: rgba(255,255,255,.02);
}
.jd-stage { position: relative; aspect-ratio: 640 / 300; }
.jd svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }

.jd-d { fill: none; stroke: var(--jd-ink); stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round;
  stroke-dasharray: 1; stroke-dashoffset: 0; }
.jd-acc { stroke: var(--jd-acc); }
.jd-mute { stroke: var(--jd-mute); }
.jd-shade { fill: var(--jd-shade); }
.jd-shield { fill: color-mix(in srgb, var(--jd-acc) 14%, transparent); }
.jd-flame { fill: var(--jd-acc); opacity: .85; transform-box: fill-box; transform-origin: 50% 100%;
  animation: jd-flame .7s ease-in-out infinite alternate; }

/* One cycle = 4 scenes. Each scene, caption and dot uses the same timeline,
   shifted by its own delay (--d), so they stay in step. */
.jd-scene, .jd-cap { opacity: 0; animation: jd-show var(--cycle) linear infinite; animation-delay: var(--d); }
.jd-scene .jd-d { animation: jd-draw var(--cycle) ease-out infinite; animation-delay: var(--d); }
.jd-walk { animation: jd-walk var(--cycle) ease-out infinite; animation-delay: var(--d); }
.jd-rise { animation: jd-rise var(--cycle) ease-out infinite; animation-delay: var(--d); }
.jd-dot { animation: jd-dot var(--cycle) linear infinite; animation-delay: var(--d); }
.jd.is-paused *, .jd.is-paused { animation-play-state: paused !important; }

@keyframes jd-show { 0% { opacity: 0 } 2.5% { opacity: 1 } 23% { opacity: 1 } 25% { opacity: 0 } 100% { opacity: 0 } }
@keyframes jd-draw { 0% { stroke-dashoffset: 1 } 10% { stroke-dashoffset: 0 } 100% { stroke-dashoffset: 0 } }
@keyframes jd-walk { 0% { transform: translateX(-80px) } 15% { transform: translateX(0) } 100% { transform: translateX(0) } }
@keyframes jd-rise { 0% { transform: translateY(26px) } 12% { transform: translateY(0) } 100% { transform: translateY(0) } }
@keyframes jd-dot { 0%, 24.9% { background: var(--jd-acc); width: 22px } 25%, 100% { background: var(--jd-mute); width: 8px } }
@keyframes jd-flame { from { transform: scaleY(1) scaleX(1) } to { transform: scaleY(1.18) scaleX(.92) } }

.jd-caption { display: flex; flex-direction: column; align-items: center; gap: 12px; margin-top: 10px; }
.jd-caps { position: relative; display: grid; width: 100%; min-height: 3.2em; }
.jd-cap { grid-area: 1 / 1; text-align: center; align-self: center; font-size: 15px; line-height: 1.5; color: var(--jd-ink); padding: 0 40px; }
.jd-cap strong { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; margin-right: 6px;
  border-radius: 50%; font-size: 12px; background: var(--jd-acc); color: #fff; vertical-align: 1px; }
.jd-dots { display: flex; gap: 6px; }
.jd-dot { display: block; height: 6px; width: 8px; border-radius: 99px; background: var(--jd-mute); transition: width .3s; }

.jd-toggle { position: absolute; right: 12px; bottom: 12px; width: 36px; height: 36px; border-radius: 50%;
  display: inline-flex; align-items: center; justify-content: center; cursor: pointer;
  background: transparent; border: 1px solid var(--jd-mute); color: var(--jd-ink); }
.jd-toggle:hover { border-color: var(--jd-acc); color: var(--jd-acc); }
.jd-toggle:focus-visible { outline: 2px solid var(--jd-acc); outline-offset: 2px; }

@media (max-width: 760px) {
  .jd { margin-top: 40px; padding: 12px 10px 12px; border-radius: 14px; }
  .jd-cap { font-size: 14px; padding: 0 34px; }
  .jd-toggle { right: 8px; bottom: 8px; width: 32px; height: 32px; }
}

/* Reduced motion: no animation, show the last scene (the outcome) drawn */
@media (prefers-reduced-motion: reduce) {
  .jd * { animation: none !important; }
  .jd-scene, .jd-cap { opacity: 0; }
  .jd-scene--4, .jd-cap--4 { opacity: 1; }
  .jd-dots, .jd-toggle { display: none; }
}
`;
