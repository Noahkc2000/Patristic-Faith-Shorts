/* STICKMAN VIDEOS — CameraRig (owner 2026-12-07, Rick's-Clips pacing). The camera NEVER stands still:
   · DRIFT   — always on: a low-frequency multi-sine "handheld" float (±6 px, ±0.25°) so even a held frame breathes.
   · PUSH    — slow push-in across a beat (1.00 → 1.12, easeInOutSine).
   · PUNCH   — sudden 1.25× close-up on a reaction / key object, landing ON the key word (SNAP spring, ~0.12 s).
   · WHIP    — fast pan between two characters/ideas (0.20–0.28 s) with horizontal motion blur; the image never shows its edge.
   · SHAKE   — impacts (6–12 frames, decaying).
   Usage: <CameraRig t={t} moves={[{kind:'push', t0, t1}, {kind:'punch', t: w('bang'), to:[540,700]}]} base={{x:540,y:960,z:1}}>…svg…</CameraRig>
   The world is the 1080×1920 SVG used by every Stickman scene (same convention as surgeon/kit.tsx Cam). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {snapK} from '../Stick';

export type Pt2 = [number, number];
export type CamMove =
  | {kind: 'push'; t0: number; t1: number; z0?: number; z1?: number; to?: Pt2} // slow push 1.0 → 1.12
  | {kind: 'pull'; t0: number; t1: number; z0?: number; z1?: number; to?: Pt2} // slow pull-out (reveal)
  | {kind: 'punch'; t: number; z?: number; to: Pt2; hold?: number} // 1.25× snap on the key word; hold = seconds before releasing (default: stays)
  | {kind: 'whip'; t: number; from: Pt2; to: Pt2; dur?: number} // whip-pan between two points
  | {kind: 'shake'; t: number; amp?: number; dur?: number}
  | {kind: 'set'; t: number; x: number; y: number; z: number}; // hard cut to a framing

export type CamState = {x: number; y: number; z: number; r: number; blurX: number; shake: Pt2};
const sine = (k: number) => 0.5 - Math.cos(Math.PI * Math.max(0, Math.min(1, k))) / 2;
const outExpo = (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * Math.max(0, k)));

/** handheld drift: three incommensurate sines per axis — never repeats visibly, never jerks */
export const drift = (t: number, amp = 1, seed = 1): {dx: number; dy: number; r: number} => ({
  dx: amp * (3.2 * Math.sin(t * 0.61 + seed) + 1.9 * Math.sin(t * 1.37 + seed * 2.1) + 0.9 * Math.sin(t * 2.71 + seed * 0.7)),
  dy: amp * (2.6 * Math.sin(t * 0.53 + seed * 1.3) + 1.6 * Math.sin(t * 1.19 + seed * 0.4) + 0.8 * Math.sin(t * 2.33 + seed * 3.1)),
  r: amp * (0.14 * Math.sin(t * 0.47 + seed) + 0.08 * Math.sin(t * 1.13 + seed * 1.7)),
});

export function camState(moves: CamMove[], t: number, base: {x: number; y: number; z: number} = {x: 540, y: 960, z: 1}, driftAmp = 1, seed = 1): CamState {
  let x = base.x, y = base.y, z = base.z, blurX = 0;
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
      if (k < 1) blurX = Math.max(blurX, 36 * Math.sin(Math.PI * Math.min(1, k)) * Math.sign(m.to[0] - m.from[0] || 1));
    }
    if (m.kind === 'shake' && t >= m.t && t <= m.t + (m.dur ?? 0.3)) {
      const a = t - m.t, d = Math.exp(-a * 10) * (m.amp ?? 14);
      shake = [Math.sin(a * 97) * d, Math.cos(a * 83) * d * 0.8];
    }
  }
  const dr = drift(t, driftAmp, seed);
  return {x: x + dr.dx / z, y: y + dr.dy / z, z, r: dr.r, blurX, shake};
}

/** The camera: clamps so the frame never shows past the world edges; adds whip blur as an SVG filter on the whole world. */
export const CameraRig: React.FC<{t: number; moves: CamMove[]; base?: {x: number; y: number; z: number}; drift?: number; seed?: number; children: React.ReactNode; worldW?: number; worldH?: number}> = ({t, moves, base, drift: dAmp = 1, seed = 1, children, worldW = 1080, worldH = 1920}) => {
  const c = camState(moves, t, base, dAmp, seed);
  // overscan by 1.6 % so the drift/rotation never reveals an edge
  const z = Math.max(1, c.z) * 1.016;
  const cx = Math.min(worldW - 540 / z, Math.max(540 / z, c.x)), cy = Math.min(worldH - 960 / z, Math.max(960 / z, c.y));
  const fid = `rigblur${Math.round(Math.abs(c.blurX))}`;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${540 + c.shake[0]}px, ${960 + c.shake[1]}px) rotate(${c.r}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`, transformOrigin: '0 0'}}>
        <svg viewBox={`0 0 ${worldW} ${worldH}`} width={worldW} height={worldH} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {Math.abs(c.blurX) > 0.5 && (
            <defs><filter id={fid} x="-10%" y="-2%" width="120%" height="104%"><feGaussianBlur stdDeviation={`${Math.abs(c.blurX)} 0`} /></filter></defs>
          )}
          <g filter={Math.abs(c.blurX) > 0.5 ? `url(#${fid})` : undefined}>{children}</g>
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
