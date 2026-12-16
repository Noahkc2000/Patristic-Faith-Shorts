/* PRO VFX — IMPACT (2026-12-16). Opt-in. Research: skill references §5 (Eiserloh GDC "Juicing your cameras with math":
   trauma² × smooth noise, decaying; game-feel hit-stop; Spider-Verse "stepped echo" instead of blur; anime impact frames;
   shockwave = an expanding ring that refracts the picture).
   RESTRAINT (Christian channel): impacts are rare and REAL (a stone rolled, gates broken, a table overturned, the temple veil
   torn, a wall falling). No anime speed lines on holy figures, no inverted "impact frames", no sub-bass thuds (owner
   2026-12-12). Budget: ≤ 2 big impacts per video.
   • traumaShake() + <Shake>   camera shake that looks filmed, not jittered
   • <SmearEcho>               crisp stepped echoes along the real path of a fast move (1–3 frames)
   • <Shockwave>               a ring of refracted air + dust racing out from an impact point
   • <ImpactFlash>             a 2–4 frame exposure flash (white-gold) on the impact frame
   • <SpeedLines>              focus lines for a REVELATION push-in (sparingly; never on a holy face)
   • <ChromaticPulse>          a brief RGB split that follows a whip/impact (≤ 6 px, ≤ 6 frames) */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {clamp01, easeOutCubic, easeOutExpo, envelope, fxId, rnd, vnoise} from './core';

const W = 1080, H = 1920;

/* ────────────────────────────────────────── TRAUMA SHAKE ────────────────────────────────────────── */
export type Hit = {at: number; trauma?: number};
export const SHAKE_PRESETS = {
  /** Christian default — a felt bump, 3–6 px (CLAUDE.md impact rule) */
  gentle: {maxX: 7, maxY: 6, maxRot: 0.35, freq: 16, decay: 2.6},
  /** a heavy real event (tomb stone, earthquake at the cross, walls of Jericho) */
  heavy: {maxX: 16, maxY: 13, maxRot: 0.8, freq: 13, decay: 1.5},
  /** a long rumble (earthquake, stampede): low frequency, slow decay */
  rumble: {maxX: 10, maxY: 8, maxRot: 0.45, freq: 7, decay: 0.7},
};
/** Eiserloh trauma model: each hit adds trauma (0–1) that decays linearly; shake = trauma² × smooth noise. Seconds in, px out. */
export const traumaShake = (t: number, hits: Hit[], preset: keyof typeof SHAKE_PRESETS | typeof SHAKE_PRESETS.gentle = 'gentle', seed = 'shake') => {
  const P = typeof preset === 'string' ? SHAKE_PRESETS[preset] : preset;
  let tr = 0;
  for (const h of hits) if (t >= h.at) tr += Math.max(0, (h.trauma ?? 0.7) - P.decay * (t - h.at));
  const k = Math.min(1, tr) ** 2;
  return {
    x: k * P.maxX * vnoise(t * P.freq, `${seed}x`),
    y: k * P.maxY * vnoise(t * P.freq + 50, `${seed}y`),
    rot: k * P.maxRot * vnoise(t * P.freq * 0.8 + 99, `${seed}r`),
    k,
  };
};
/** wrap a shot (HTML) to shake it; scales up by just enough to hide the edges */
export const Shake: React.FC<{t: number; hits: Hit[]; preset?: keyof typeof SHAKE_PRESETS; seed?: string; children: React.ReactNode}> =
  ({t, hits, preset = 'gentle', seed = 'shake', children}) => {
  const s = traumaShake(t, hits, preset, seed);
  const P = SHAKE_PRESETS[preset];
  const cover = 1 + (2 * Math.max(P.maxX, P.maxY)) / W;
  return <AbsoluteFill style={{overflow: 'hidden'}}><AbsoluteFill style={{transform: `translate(${s.x}px, ${s.y}px) rotate(${s.rot}deg) scale(${s.k > 0 ? cover : 1})`}}>{children}</AbsoluteFill></AbsoluteFill>;
};

/* ────────────────────────────────────────── SMEAR / STEPPED ECHO ────────────────────────────────────────── */
/** Draws `render(t)` plus `copies` echoes of where it was 1, 2, 3 frames ago (fading), only while `active` — the
 *  Spider-Verse alternative to motion blur: sharp, readable, graphic. For SVG content (returns a <g>). Use on the 1–3 frames of a
 *  fast move (a stone thrown, a hand slamming a table, a whip of a cloak), not on slow ones. */
export const SmearEcho: React.FC<{t: number; render: (t: number) => React.ReactNode; active?: boolean; copies?: number; spacing?: number; fade?: number}> =
  ({t, render, active = true, copies = 3, spacing = 1, fade = 0.5}) => {
  const {fps} = useVideoConfig();
  if (!active) return <g>{render(t)}</g>;
  const echoes: React.ReactNode[] = [];
  for (let j = copies; j >= 1; j--) echoes.push(<g key={j} opacity={Math.pow(fade, j)}>{render(t - (j * spacing) / fps)}</g>);
  return <g>{echoes}{render(t)}</g>;
};

/* ────────────────────────────────────────── SHOCKWAVE ────────────────────────────────────────── */
/** Wrap a shot (HTML). From frame `at` a ring races out from (cx, cy): inside the ring the picture is magnified a few % (air
 *  refracting), a faint bright crest and a dust ring ride its edge. `frames` 10–18, `maxR` ~ 700–1300 px. */
export const Shockwave: React.FC<{at: number; cx: number; cy: number; maxR?: number; frames?: number; thick?: number; strength?: number; dust?: string; children: React.ReactNode}> =
  ({at, cx, cy, maxR = 1000, frames = 14, thick = 70, strength = 1, dust = '#CDBB9A', children}) => {
  const frame = useCurrentFrame();
  const p = (frame - at) / frames;
  if (p < 0 || p > 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const R = maxR * easeOutExpo(p);
  const th = thick * (1 - 0.5 * p);
  const ri = Math.max(0, R - th);
  const ring = (r: number) => `M ${cx - r} ${cy} A ${r} ${r} 0 1 1 ${cx + r} ${cy} A ${r} ${r} 0 1 1 ${cx - r} ${cy} Z`;
  const fadeK = (1 - easeOutCubic(p)) * strength;
  const mag = 1 + 0.045 * fadeK;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill>{children}</AbsoluteFill>
      {ri < R && (
        <AbsoluteFill style={{clipPath: `path(evenodd, '${ring(R)} ${ring(Math.max(0.5, ri))}')`, transform: `scale(${mag})`, transformOrigin: `${cx}px ${cy}px`, filter: 'blur(0.8px) brightness(1.06)'}}>{children}</AbsoluteFill>
      )}
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <defs><filter id={`sw-${at}`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={6} /></filter></defs>
        <g filter={`url(#sw-${at})`}>
          <circle cx={cx} cy={cy} r={R} fill="none" stroke="#FFF8E6" strokeWidth={6} opacity={0.35 * fadeK} />
          <ellipse cx={cx} cy={cy + R * 0.08} rx={R * 1.02} ry={R * 0.32} fill="none" stroke={dust} strokeWidth={th * 0.9} opacity={0.42 * fadeK} />
        </g>
      </svg>
    </AbsoluteFill>
  );
};

/* ────────────────────────────────────────── FLASH ────────────────────────────────────────── */
/** an exposure flash on the impact frame (2–4 frames). Gold-white by default; never pure white for > 2 frames (owner: washouts) */
export const ImpactFlash: React.FC<{at: number; frames?: number; color?: string; peak?: number}> = ({at, frames = 3, color = '#FFF3D2', peak = 0.65}) => {
  const frame = useCurrentFrame();
  const d = frame - at;
  if (d < 0 || d >= frames) return null;
  const o = peak * (1 - d / frames) ** 1.5;
  return <AbsoluteFill style={{background: color, opacity: o, mixBlendMode: 'screen', pointerEvents: 'none'}} />;
};

/* ────────────────────────────────────────── SPEED LINES ────────────────────────────────────────── */
/** Radial focus lines that converge on (cx, cy) with a clear centre — for one REVELATION push-in per video at most
 *  (a realisation, a discovery on a map/page). Flicker on twos. Keep `clear` large enough that no face is crossed. */
export const SpeedLines: React.FC<{t: number; cx?: number; cy?: number; k?: number; clear?: number; n?: number; color?: string; seed?: string}> =
  ({t, cx = 540, cy = 860, k = 1, clear = 420, n = 70, color = '#FFF8EA', seed = 'sl'}) => {
  if (k <= 0.01) return null;
  const step = Math.floor(t * 15);
  const lines: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const r = (q: string) => rnd(`${seed}${i}${q}${step}`);
    const a = ((i + r('a') * 0.8) / n) * Math.PI * 2;
    const r0 = clear * (1 + r('i') * 0.45), r1 = 1500;
    const w = (2 + r('w') * 7) * k;
    const ca = Math.cos(a), sa = Math.sin(a), px = -sa, py = ca;
    lines.push(<path key={i} d={`M ${cx + ca * r0} ${cy + sa * r0} L ${cx + ca * r1 + px * w} ${cy + sa * r1 + py * w} L ${cx + ca * r1 - px * w} ${cy + sa * r1 - py * w} Z`}
      fill={color} opacity={(0.25 + r('o') * 0.35) * k} />);
  }
  return <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}>{lines}</svg>;
};

/* ────────────────────────────────────────── CHROMATIC PULSE ────────────────────────────────────────── */
/** Wrap a shot: for a few frames around `at` the red and blue channels split along `dir` (the motion direction) by up to
 *  `px`. Zero cost outside its window. Research rule: if a viewer can NAME the effect, it is too strong — keep px ≤ 6. */
export const ChromaticPulse: React.FC<{at: number; frames?: number; px?: number; dir?: number; children: React.ReactNode}> =
  ({at, frames = 6, px = 5, dir = 0, children}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const k = envelope(frame / fps, at / fps, 1.5 / fps, 0, (frames - 1.5) / fps);
  if (k <= 0.01) return <AbsoluteFill>{children}</AbsoluteFill>;
  const a = (dir * Math.PI) / 180, dx = Math.cos(a) * px * k, dy = Math.sin(a) * px * k;
  const id = fxId('ca', at);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <filter id={id} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
          <feColorMatrix in="SourceGraphic" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
          <feOffset in="r" dx={-dx} dy={-dy} result="ro" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" result="g" />
          <feColorMatrix in="SourceGraphic" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" result="b" />
          <feOffset in="b" dx={dx} dy={dy} result="bo" />
          <feComposite in="ro" in2="g" operator="arithmetic" k1={0} k2={1} k3={1} k4={0} result="rg" />
          <feComposite in="rg" in2="bo" operator="arithmetic" k1={0} k2={1} k3={1} k4={0} />
        </filter>
      </svg>
      {/* scaled up a hair so the channel-less strip the offsets leave at the frame edge is pushed out of frame */}
      <AbsoluteFill style={{filter: `url(#${id})`, transform: `scale(${(1 + (2 * Math.hypot(dx, dy) + 2) / 1080).toFixed(4)})`}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};


