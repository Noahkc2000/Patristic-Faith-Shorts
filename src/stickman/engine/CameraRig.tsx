/* STICKMAN VIDEOS — CameraRig (owner 2026-12-07, Rick's-Clips pacing). The camera NEVER stands still:
   · DRIFT   — always on: a low-frequency multi-sine "handheld" float (±6 px, ±0.25°) so even a held frame breathes.
   · PUSH    — slow push-in across a beat (1.00 → 1.12, easeInOutSine).
   · PUNCH   — sudden 1.25× close-up on a reaction / key object, landing ON the key word (SNAP spring, ~0.12 s).
   · WHIP    — fast pan between two characters/ideas (0.20–0.28 s) with horizontal motion blur; the image never shows its edge.
   · SHAKE   — impacts (6–12 frames, decaying).
   Usage: <CameraRig t={t} moves={[{kind:'push', t0, t1}, {kind:'punch', t: w('bang'), to:[540,700]}]} base={{x:540,y:960,z:1}}>…svg…</CameraRig>
   The world is the 1080×1920 SVG used by every Stickman scene (same convention as surgeon/kit.tsx Cam).
   CINEMATOGRAPHY SKILL (owner 2026-12-08, references/CINEMATOGRAPHY.md, Mode A default) adds — all opt-in, old videos unchanged:
   · cine     — <CameraRig cine>: handheld micro-drift ±1.5 px / ±0.25° (the skill's value) instead of the older ±6 px
   · IMPACT   — 3–5 frame decaying shake (±10 px) + a 1–2 frame exposure flash
   · STILL    — micro-stillness: drift + moves freeze for 0.3–0.5 s right before a punchline / twist
   · ROLL     — Dutch tilt 5–15° (unease, chaos, a twist — NEVER during calm narration)
   · THROUGH  — Z-axis scale-through: rush into a doorway / shadow / pupil until it fills the frame (cut to the next scene at t1)
   · whip gets `axis: 'y'` for vertical whips and `blur` (15–30 px; default 24 with cine)
   · <Vignette> 15–25 % edge darkening · rackFocus() for a time-varying background blur · popScale() 0 → 108 % → 100 %. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {snapK} from '../Stick';

export type Pt2 = [number, number];
export type CamMove =
  | {kind: 'push'; t0: number; t1: number; z0?: number; z1?: number; to?: Pt2} // slow push 1.0 → 1.12
  | {kind: 'pull'; t0: number; t1: number; z0?: number; z1?: number; to?: Pt2} // slow pull-out (reveal)
  | {kind: 'punch'; t: number; z?: number; to: Pt2; hold?: number} // 1.25× snap on the key word; hold = seconds before releasing (default: stays)
  | {kind: 'whip'; t: number; from: Pt2; to: Pt2; dur?: number; axis?: 'x' | 'y'; blur?: number} // whip-pan (6–10 frames)
  | {kind: 'shake'; t: number; amp?: number; dur?: number}
  | {kind: 'set'; t: number; x: number; y: number; z: number} // hard cut to a framing
  | {kind: 'impact'; t: number; amp?: number; frames?: number; flash?: number} // ±10 px over 4 frames + 2-frame flash
  | {kind: 'still'; t0: number; t1: number} // micro-stillness before a punchline (0.3–0.5 s): drift frozen
  | {kind: 'roll'; t0: number; t1: number; deg: number; release?: number} // Dutch tilt eased in over t0→t1, eased out over `release` s after t1 (omit = stays)
  | {kind: 'through'; t0: number; t1: number; to: Pt2; z1?: number}; // scale-through: z → z1 (default 6×) into `to`, ease-in

export type CamState = {x: number; y: number; z: number; r: number; blurX: number; blurY: number; shake: Pt2; flash: number};
const sine = (k: number) => 0.5 - Math.cos(Math.PI * Math.max(0, Math.min(1, k))) / 2;
const outExpo = (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, k)));

/** handheld drift: three incommensurate sines per axis — never repeats visibly, never jerks */
export const drift = (t: number, amp = 1, seed = 1): {dx: number; dy: number; r: number} => ({
  dx: amp * (3.2 * Math.sin(t * 0.61 + seed) + 1.9 * Math.sin(t * 1.37 + seed * 2.1) + 0.9 * Math.sin(t * 2.71 + seed * 0.7)),
  dy: amp * (2.6 * Math.sin(t * 0.53 + seed * 1.3) + 1.6 * Math.sin(t * 1.19 + seed * 0.4) + 0.8 * Math.sin(t * 2.33 + seed * 3.1)),
  r: amp * (0.14 * Math.sin(t * 0.47 + seed) + 0.08 * Math.sin(t * 1.13 + seed * 1.7)),
});

/** cinematic micro-drift (skill §1): ±1.5 px, ±0.25° */
export const cineDrift = (t: number, seed = 1) => {
  const d = drift(t, 0.25, seed);
  return {dx: d.dx, dy: d.dy, r: d.r * 4.5};
};

export function camState(moves: CamMove[], t: number, base: {x: number; y: number; z: number} = {x: 540, y: 960, z: 1}, driftAmp = 1, seed = 1, cine = false): CamState {
  // micro-stillness: evaluate everything at the moment the stillness began (camera and drift freeze), release instantly after
  const st = moves.find((m) => m.kind === 'still' && t >= m.t0 && t < m.t1) as {t0: number} | undefined;
  if (st) t = st.t0;
  let x = base.x, y = base.y, z = base.z, blurX = 0, blurY = 0, roll = 0, flash = 0;
  let shake: Pt2 = [0, 0];
  const sorted = [...moves].sort((a, b) => ('t0' in a ? a.t0 : a.t) - ('t0' in b ? b.t0 : b.t));
  for (const m of sorted) {
    if (m.kind === 'set' && t >= m.t) ({x, y, z} = m);
    if ((m.kind === 'push' || m.kind === 'pull') && t >= m.t0) {
      const k = sine((t - m.t0) / Math.max(0.01, m.t1 - m.t0));
      const z0 = m.z0 ?? z, z1 = m.z1 ?? (m.kind === 'push' ? z0 * 1.12 : Math.max(1, z0 / 1.12));
      z = z0 + (z1 - z0) * k;
      if (m.to) { x = x + (m.to[0] - x) * k; y = y + (m.to[1] - y) * k; }
    }
    if (m.kind === 'punch' && t >= m.t) {
      const held = m.hold != null && t > m.t + m.hold;
      const k = held ? 1 - snapK(t - m.t - (m.hold ?? 0)) : snapK(t - m.t);
      const z1 = (m.z ?? 1.25) * z;
      z = z + (z1 - z) * k; x = x + (m.to[0] - x) * k; y = y + (m.to[1] - y) * k;
    }
    if (m.kind === 'whip' && t >= m.t) {
      const d = m.dur ?? 0.24, k = (t - m.t) / d;
      const e = outExpo(Math.min(1, k));
      x = m.from[0] + (m.to[0] - m.from[0]) * e; y = m.from[1] + (m.to[1] - m.from[1]) * e;
      const peak = m.blur ?? (cine ? 24 : 36);
      const vertical = m.axis === 'y' || (m.axis == null && Math.abs(m.to[1] - m.from[1]) > Math.abs(m.to[0] - m.from[0]));
      if (k < 1) {
        const b = peak * Math.sin(Math.PI * Math.min(1, k));
        if (vertical) blurY = Math.max(blurY, b); else blurX = Math.max(blurX, b * Math.sign(m.to[0] - m.from[0] || 1));
      }
    }
    if (m.kind === 'impact' && t >= m.t) {
      const f = (t - m.t) * 30, n = m.frames ?? 4;
      if (f < n + 1) {
        const d = (m.amp ?? 10) * Math.pow(1 - f / (n + 1), 2);
        shake = [Math.sin(f * 2.9 + 1) * d, Math.cos(f * 3.7) * d];
      }
      if (f < (m.flash ?? 2)) flash = Math.max(flash, 0.55 * (1 - f / (m.flash ?? 2)));
    }
    if (m.kind === 'roll' && t >= m.t0) {
      const kin = sine((t - m.t0) / Math.max(0.01, m.t1 - m.t0));
      const kout = m.release != null && t > m.t1 ? sine((t - m.t1) / Math.max(0.01, m.release)) : 0;
      roll = m.deg * kin * (1 - kout);
    }
    if (m.kind === 'through' && t >= m.t0) {
      const k = Math.min(1, (t - m.t0) / Math.max(0.01, m.t1 - m.t0)), e = k * k * k; // ease-IN: accelerates into the hole
      const z1 = m.z1 ?? z * 6;
      z = z + (z1 - z) * e; x = x + (m.to[0] - x) * Math.min(1, e * 1.6); y = y + (m.to[1] - y) * Math.min(1, e * 1.6);
    }
    if (m.kind === 'shake' && t >= m.t && t <= m.t + (m.dur ?? 0.3)) {
      const a = t - m.t, d = Math.exp(-a * 10) * (m.amp ?? 14);
      shake = [Math.sin(a * 97) * d, Math.cos(a * 83) * d * 0.8];
    }
  }
  const dr = cine ? cineDrift(t, seed) : drift(t, driftAmp, seed);
  return {x: x + dr.dx / z, y: y + dr.dy / z, z, r: dr.r + roll, blurX, blurY, shake, flash};
}

/** The camera: clamps so the frame never shows past the world edges; adds whip blur as an SVG filter on the whole world. */
export const CameraRig: React.FC<{t: number; moves: CamMove[]; base?: {x: number; y: number; z: number}; drift?: number; seed?: number; children: React.ReactNode; worldW?: number; worldH?: number; cine?: boolean}> = ({t, moves, base, drift: dAmp = 1, seed = 1, children, worldW = 1080, worldH = 1920, cine = false}) => {
  const c = camState(moves, t, base, dAmp, seed, cine);
  // overscan so the drift/rotation never reveals an edge (a Dutch roll needs more: cos/sin of the angle on a 9:16 frame)
  const rr = Math.abs(c.r) * Math.PI / 180;
  const over = 1.016 * (Math.cos(rr) + (1920 / 1080) * Math.sin(rr));
  const z = Math.max(1, c.z) * over;
  const cx = Math.min(worldW - 540 / z, Math.max(540 / z, c.x)), cy = Math.min(worldH - 960 / z, Math.max(960 / z, c.y));
  const fid = `rigblur${Math.round(Math.abs(c.blurX))}_${Math.round(c.blurY)}`;
  const blurOn = Math.abs(c.blurX) > 0.5 || c.blurY > 0.5;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${540 + c.shake[0]}px, ${960 + c.shake[1]}px) rotate(${c.r}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`, transformOrigin: '0 0'}}>
        <svg viewBox={`0 0 ${worldW} ${worldH}`} width={worldW} height={worldH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {blurOn && (
            <defs><filter id={fid} x="-10%" y="-6%" width="120%" height="112%"><feGaussianBlur stdDeviation={`${Math.abs(c.blurX)} ${c.blurY}`} /></filter></defs>
          )}
          <g filter={blurOn ? `url(#${fid})` : undefined}>{children}</g>
        </svg>
      </AbsoluteFill>
      {c.flash > 0.01 && <AbsoluteFill style={{background: '#FFF6E0', opacity: c.flash, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};

/** Vignette (skill §3): 15–25 % edge darkening that pulls the eye inward. Draw it in screen space, over the CameraRig. */
export const Vignette: React.FC<{strength?: number}> = ({strength = 0.2}) => (
  <AbsoluteFill style={{pointerEvents: 'none', background: `radial-gradient(ellipse 75% 62% at 50% 46%, rgba(0,0,0,0) 55%, rgba(10,6,16,${strength}) 100%)`}} />
);

/** Rack focus (skill §3): background blur that eases from `from` to `to` px over `dur` s starting at t0 (default 0.4 s). */
export const rackFocus = (t: number, t0: number, from: number, to: number, dur = 0.4) => from + (to - from) * sine((t - t0) / dur);

/** Pop-in overshoot (skill §4): scale 0 → 1.08 → 1.00 over ~10 frames, starting at t0 (seconds). */
export const popScale = (t: number, t0: number, peak = 1.08, frames = 10) => {
  const f = (t - t0) * 30;
  if (f <= 0) return 0;
  if (f >= frames) return 1;
  const a = frames * 0.6;
  return f < a ? peak * (1 - Math.pow(1 - f / a, 3)) : peak + (1 - peak) * sine((f - a) / (frames - a));
};
