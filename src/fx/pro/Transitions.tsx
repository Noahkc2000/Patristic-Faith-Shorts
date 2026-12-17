/* PRO VFX — TRANSITIONS (2026-12-16). Opt-in; plain crossfades stay BANNED (v2 §4). Each takes the outgoing shot `a`, the
   incoming shot `b` and the frame of the cut `at`, and is a pure function of the frame. Research: skill references §4.
   • <InkWipe>       ink/paint spreading from a point reveals the next shot (Bible Project-style painterly transitions; Adobe's
                     luma-matte ink transition) — for a change of WORLD (now → Bible times, story → Scripture page, a memory)
   • <LightLeakCut>  warm light floods the lens and hides the cut at its peak (Remotion's own light-leak idea, film burns) — for
                     a change of TIME or a turn toward hope; the "holy" palette is the channel's reverent light flash
   • <MatchCut>      the shape at `anchorA` in shot A lands exactly on `anchorB` in shot B, and the push keeps its momentum
                     across the cut (School of Motion: "pick up the next shot on the frame after the cut") — bone→spaceship
   The existing <WhipCut> (SceneWrapper) and <LoopWhip> (LoopBack) cover whip pans. Always pair a transition with its sound
   (SoundEngine whoosh 2 frames before; a soft shimmer for light leaks — no sub-bass on the Christian channel). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {clamp01, easeInCubic, easeInOutCubic, easeOutCubic, easeOutExpo, fbm, rnd, vnoise2} from './core';

const W = 1080, H = 1920;

/* ────────────────────────────────────────── INK WIPE ────────────────────────────────────────── */
/** polar blob outline (always drawn clockwise so a union of blobs fills with nonzero) */
const blobPath = (cx: number, cy: number, R: number, seed: string, wob = 0.14, n = 72) => {
  if (R <= 0.5) return '';
  let d = '';
  for (let i = 0; i <= n; i++) {
    const th = (i / n) * Math.PI * 2;
    const k = 1 + wob * fbm(Math.cos(th) * 1.7 + 5, `${seed}a`, 3) + wob * 0.6 * fbm(Math.sin(th) * 1.7 + 9, `${seed}b`, 3)
      + 0.04 * vnoise2(Math.cos(th) * 5 + 20, Math.sin(th) * 5 + 20, `${seed}c`);
    const x = cx + Math.cos(th) * R * k, y = cy + Math.sin(th) * R * k;
    d += `${i ? ' L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + ' Z';
};
const circlePath = (cx: number, cy: number, r: number) =>
  r <= 0.3 ? '' : `M ${(cx - r).toFixed(1)} ${cy.toFixed(1)} A ${r} ${r} 0 1 1 ${(cx + r).toFixed(1)} ${cy.toFixed(1)} A ${r} ${r} 0 1 1 ${(cx - r).toFixed(1)} ${cy.toFixed(1)} Z`;

export const inkWipePath = (p: number, origin: [number, number], seed = 'ink') => {
  const [ox, oy] = origin;
  const far = Math.max(Math.hypot(ox, oy), Math.hypot(W - ox, oy), Math.hypot(ox, H - oy), Math.hypot(W - ox, H - oy));
  const parts: string[] = [];
  // the main bloom from the origin
  parts.push(blobPath(ox, oy, far * 1.15 * easeInOutCubic(p), `${seed}m`));
  // satellite blooms seeded around it start a little later and merge in (ink finds its own paths)
  for (let i = 0; i < 5; i++) {
    const r = (q: string) => rnd(`${seed}s${i}${q}`);
    const ang = r('a') * Math.PI * 2, dist = 260 + r('d') * 520;
    const cx = ox + Math.cos(ang) * dist, cy = oy + Math.sin(ang) * dist * 1.4;
    const d0 = 0.12 + r('t') * 0.25;
    const q = clamp01((p - d0) / (1 - d0));
    parts.push(blobPath(cx, cy, (220 + r('r') * 260) * easeOutCubic(q) * (1 + 1.4 * q), `${seed}s${i}`, 0.2, 48));
  }
  // splatter droplets ahead of the front (they appear, then get swallowed)
  const front = far * 1.15 * easeInOutCubic(p);
  for (let i = 0; i < 16; i++) {
    const r = (q: string) => rnd(`${seed}d${i}${q}`);
    const ang = r('a') * Math.PI * 2, dd = front * (1.06 + r('d') * 0.22);
    const born = 0.08 + r('b') * 0.5;
    if (p < born) continue;
    const s = (5 + r('s') * 16) * clamp01((p - born) / 0.12);
    parts.push(circlePath(ox + Math.cos(ang) * dd, oy + Math.sin(ang) * dd, s));
  }
  return parts.filter(Boolean).join(' ');
};

export const InkWipe: React.FC<{a: React.ReactNode; b: React.ReactNode; at: number; frames?: number; origin?: [number, number]; ink?: string; seed?: string}> =
  ({a, b, at, frames = 16, origin = [540, 820], ink = '#1B1611', seed = 'ink'}) => {
  const frame = useCurrentFrame();
  const start = at - Math.round(frames / 2);
  if (frame < start) return <>{a}</>;
  if (frame >= start + frames) return <>{b}</>;
  const p = (frame - start + 1) / (frames + 1);
  const d = inkWipePath(p, origin, seed);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill>{a}</AbsoluteFill>
      <AbsoluteFill style={{clipPath: `path(nonzero, '${d}')`}}>{b}</AbsoluteFill>
      {/* the wet ink edge: a dark rim that thins as the wipe completes */}
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <defs>
          {/* fill the union of all blobs, erode it, keep only what the erosion removed = one ring round the OUTSIDE of the union
              (stroking the path would draw every overlapping blob's outline inside the revealed area) */}
          <filter id={`inkrim-${seed}`} x="-5%" y="-5%" width="110%" height="110%">
            <feMorphology in="SourceAlpha" operator="erode" radius={Math.max(1, 9 * (1 - p * 0.6))} result="er" />
            <feComposite in="SourceGraphic" in2="er" operator="out" result="ring" />
            <feGaussianBlur in="ring" stdDeviation={2.2} />
          </filter>
        </defs>
        <path d={d} fill={ink} fillRule="nonzero" opacity={0.85 * (1 - easeInCubic(p))} filter={`url(#inkrim-${seed})`} />
      </svg>
    </AbsoluteFill>
  );
};

/* ────────────────────────────────────────── LIGHT LEAK CUT ────────────────────────────────────────── */
const LEAKS = {
  holy: ['#FFD27A', '#FFB84D', '#FFF1C8'],
  film: ['#FFB25A', '#FF6E3A', '#FFD58C'],
  dawn: ['#FFD2A0', '#FF9F8A', '#FFF0D0'],
};
/** Light floods across the lens; the cut from `a` to `b` happens at the peak, under the light. 10–16 frames.
 *  `palette` holy (white-gold, the channel's reverent flash) · film (orange/red leak) · dawn (peach). */
export const LightLeakCut: React.FC<{a: React.ReactNode; b: React.ReactNode; at: number; frames?: number; palette?: keyof typeof LEAKS; from?: 'left' | 'right' | 'top'; strength?: number; seed?: string}> =
  ({a, b, at, frames = 14, palette = 'holy', from = 'left', strength = 1, seed = 'leak'}) => {
  const frame = useCurrentFrame();
  const half = frames / 2;
  const d = frame - at;                       // negative before the cut
  if (Math.abs(d) > half) return <>{d < 0 ? a : b}</>;
  // rises fast-ish into the cut, falls slower out of it (light "blooms then settles")
  const e = d < 0 ? easeInCubic(1 - -d / half) : 1 - easeOutCubic(d / half);
  const sweep = (d + half) / frames;          // 0 → 1 across the whole transition
  const cols = LEAKS[palette];
  const blobs = cols.map((c, i) => {
    const r = (q: string) => rnd(`${seed}${i}${q}`);
    const along = -0.3 + 1.6 * sweep * (0.8 + 0.4 * r('v'));
    const cx = from === 'top' ? 540 + (r('x') - 0.5) * 700 : (from === 'left' ? along : 1 - along) * W;
    const cy = from === 'top' ? along * H : 300 + r('y') * 1300;
    const rr = 650 + r('r') * 550;
    return <ellipse key={i} cx={cx} cy={cy} rx={rr} ry={rr * 1.35} fill={c} opacity={(0.55 + 0.35 * r('o')) * e * strength} />;
  });
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      {/* the picture itself warms as the light floods it (gold over a cold blue shot would otherwise screen to a grey fog) */}
      <AbsoluteFill style={{filter: `sepia(${(0.55 * e * strength).toFixed(3)}) saturate(${(1 + 0.35 * e * strength).toFixed(3)}) brightness(${(1 + 0.45 * e * strength).toFixed(3)})`}}>{d < 0 ? a : b}</AbsoluteFill>
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', pointerEvents: 'none'}}>
        <defs>
          <filter id={`leak-${seed}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={90} /></filter>
          <filter id={`leaks-${seed}`} x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation="40 6" /></filter>
        </defs>
        <g filter={`url(#leak-${seed})`}>{blobs}</g>
        {/* an anamorphic streak through the hottest blob: the lens flare that sells "light hit the glass" */}
        <g filter={`url(#leaks-${seed})`} opacity={0.6 * Math.pow(e, 2) * strength}>
          <ellipse cx={from === 'top' ? 540 : (from === 'left' ? -0.3 + 1.6 * sweep : 1.3 - 1.6 * sweep) * W} cy={from === 'top' ? (-0.3 + 1.6 * sweep) * H : 820}
            rx={900} ry={9} fill={cols[2]} />
        </g>
        <rect width={W} height={H} fill={cols[0]} opacity={0.5 * Math.pow(e, 3) * strength} />
      </svg>
    </AbsoluteFill>
  );
};

/* ────────────────────────────────────────── MATCH CUT ────────────────────────────────────────── */
/** A pushes in on `anchorA` (accelerating — momentum), cut at `at`, B starts with `anchorB` sitting exactly where `anchorA`
 *  was and keeps the same push, then settles to its own framing. Anchors are screen px of each shot at rest.
 *  Example: the round loaf on the table (A) → the full moon over Gethsemane (B); the crown of thorns → the gold crown. */
export const MatchCut: React.FC<{a: React.ReactNode; b: React.ReactNode; at: number; anchorA: [number, number]; anchorB: [number, number];
  pre?: number; post?: number; zoomA?: number; zoomB?: number; flash?: boolean}> =
  ({a, b, at, anchorA, anchorB, pre = 10, post = 14, zoomA = 1.25, zoomB = 1.25, flash = false}) => {
  const frame = useCurrentFrame();
  if (frame < at) {
    const p = clamp01((frame - (at - pre)) / pre);
    const s = 1 + (zoomA - 1) * easeInCubic(p);
    return <AbsoluteFill style={{overflow: 'hidden'}}><AbsoluteFill style={{transform: `scale(${s})`, transformOrigin: `${anchorA[0]}px ${anchorA[1]}px`}}>{a}</AbsoluteFill></AbsoluteFill>;
  }
  const q = clamp01((frame - at) / post);
  const k = 1 - easeOutExpo(q);                      // 1 at the cut → 0 settled
  const s = 1 + (zoomB - 1) * k;
  const tx = (anchorA[0] - anchorB[0]) * k, ty = (anchorA[1] - anchorB[1]) * k;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${tx}px, ${ty}px) scale(${s})`, transformOrigin: `${anchorB[0]}px ${anchorB[1]}px`}}>{b}</AbsoluteFill>
      {flash && frame - at < 2 && <AbsoluteFill style={{background: '#FFF6E0', opacity: frame === at ? 0.55 : 0.2, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};
