/* Camera + timing helpers for the Stickman story videos (same behaviour as the bat-bomb video). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Pt} from '../Stick';

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const ease = (k: number) => {
  const x = clamp(k, 0, 1);
  return x * x * (3 - 2 * x);
};
export const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
export const ramp = (t: number, a: number, b: number) => ease((t - a) / (b - a));
export const lerpPt = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

export type CamKey = {t: number; z: number; x: number; y: number; r?: number; ease?: 'sine' | 'expo' | 'cubic'};
const EASE = {
  sine: (k: number) => 0.5 - Math.cos(Math.PI * k) / 2,
  expo: (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k)),
  cubic: (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2),
};
export function camAt(keys: CamKey[], t: number) {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  if (a === b || t <= a.t) return {...a, r: a.r ?? 0};
  const k = EASE[b.ease ?? 'sine'](Math.min(1, (t - a.t) / (b.t - a.t)));
  return {t, z: a.z + (b.z - a.z) * k, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, r: (a.r ?? 0) + ((b.r ?? 0) - (a.r ?? 0)) * k};
}
export const shakeAt = (t: number, at: number, amp = 14, dur = 0.35): Pt => {
  const a = t - at;
  if (a < 0 || a > dur) return [0, 0];
  const d = Math.exp(-a * 9);
  return [Math.sin(a * 97) * amp * d, Math.cos(a * 83) * amp * 0.8 * d];
};
/** The virtual camera: the world is a 1080×1920 SVG; the centre is clamped so the frame never shows past the edges. */
export const Cam: React.FC<{c: {z: number; x: number; y: number; r?: number}; shake?: Pt; filter?: string; children: React.ReactNode}> = ({c, shake = [0, 0], filter, children}) => {
  const z = Math.max(1, c.z);
  const cx = Math.min(1080 - 540 / z, Math.max(540 / z, c.x)), cy = Math.min(1920 - 960 / z, Math.max(960 / z, c.y));
  return (
    <AbsoluteFill style={{overflow: 'hidden', filter}}>
      <AbsoluteFill style={{transform: `translate(${540 + shake[0]}px, ${960 + shake[1]}px) rotate(${c.r ?? 0}deg) scale(${z}) translate(${-cx}px, ${-cy}px)`, transformOrigin: '0 0'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          {children}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
/** whip entrance: a short slide under a 1.15× overscan with a horizontal motion blur (no frame edge ever shows) */
export const whipIn = (t: number, t0: number, dir = 1): {style: React.CSSProperties} => {
  const k = (t - t0) / 0.24;
  if (k >= 1 || k < 0) return {style: {}};
  const off = (1 - easeOut(k)) * 70 * dir;
  return {style: {transform: `translateX(${off}px) scale(${1.15 - 0.15 * easeOut(k)})`, filter: `url(#whipblur)`}};
};
