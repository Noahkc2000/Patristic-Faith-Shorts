// ZoomThrough — the "Powers of Ten" move: one continuous push from a wide place into a small detail (or back out), through
// 2–4 nested levels. Use it to PLACE something ("this happened HERE"), to show scale (map → town → house → manger), or to go
// from the big claim down to the tiny word that proves it (the codex → the line → the one Greek word).
//
//   <ZoomThrough at={T.bethlehem} stepDur={1.1} levels={[
//     {render: (t) => <JudeaMap t={t} />, window: {x: 600, y: 900, w: 90, h: 160}, label: 'JUDEA'},
//     {render: (t) => <Village t={t} />,  window: {x: 410, y: 860, w: 140, h: 249}, label: 'BETHLEHEM'},
//     {render: (t) => <House t={t} />, label: 'A HOUSE — MATTHEW 2:11'},
//   ]} />
//
// How it never ghosts (CLAUDE.md 2026-12-04 "zoom-through shots must never ghost"): the next level is drawn as a SOLID patch
// inside its window on the wider level, opening like an iris; the camera scales about the one fixed point that carries the
// whole frame onto that window, so when the step ends the window fills the frame EXACTLY and the next level takes over with
// identical pixels. No transparency, no crossfade. The window keeps the frame's 9:16 shape (it is widened if needed).
import React from 'react';
import {OFFWHITE, easeOutBack, outlined, smooth, useT} from './core';

export type ZoomLevel = {
  /** draw the level in the full 1080 × 1920 frame */
  render: (t: number) => React.ReactNode;
  /** where the NEXT level sits inside this one (frame px). Not needed on the last level. */
  window?: {x: number; y: number; w: number; h: number};
  /** a place tag shown while this level fills the frame */
  label?: string;
};

export type ZoomThroughProps = {
  levels: ZoomLevel[];
  /** seconds the first push starts */
  at: number;
  /** seconds per level step (default 1.1). One number, or one per step. */
  stepDur?: number | number[];
  /** seconds to hold on each level before the next push (default 0.35; the first level holds until `at`) */
  hold?: number;
  direction?: 'in' | 'out';
  /** thin speed streaks around the fixed point at peak speed (default on) */
  streaks?: boolean;
  t?: number;
};

const ASPECT = 1080 / 1920;
const fixWindow = (w: {x: number; y: number; w: number; h: number}) => {
  // widen/heighten around the centre so it has the frame's shape
  const cx = w.x + w.w / 2, cy = w.y + w.h / 2;
  let ww = w.w, hh = w.h;
  if (ww / hh > ASPECT) hh = ww / ASPECT; else ww = hh * ASPECT;
  return {x: cx - ww / 2, y: cy - hh / 2, w: ww, h: hh};
};

export const ZoomThrough: React.FC<ZoomThroughProps> = ({levels, at, stepDur = 1.1, hold = 0.35, direction = 'in', streaks = true, t: tp}) => {
  const t = useT(tp);
  const steps = levels.length - 1;
  const durs = Array.from({length: steps}, (_, i) => (Array.isArray(stepDur) ? stepDur[i] ?? stepDur[stepDur.length - 1] : stepDur));
  // z: 0 … steps (level index + fraction of the push), eased per step so each push accelerates and lands
  let z = 0, start = at, speed = 0;
  for (let i = 0; i < steps; i++) {
    const u = (t - start) / durs[i];
    if (u <= 0) break;
    if (u < 1) {
      z = i + smooth(u);
      speed = Math.sin(Math.PI * u);                     // 0 at the ends, 1 mid-push
      break;
    }
    z = i + 1;
    start += durs[i] + hold;
  }
  if (direction === 'out') z = steps - z;
  const i = Math.min(steps, Math.floor(z + 1e-6));
  const f = z - i;
  const lvl = levels[i];
  const win = i < steps && lvl.window ? fixWindow(lvl.window) : null;
  // camera: scale about the fixed point p that carries the frame onto the window (r = window/frame size)
  let camX = 0, camY = 0, camS = 1, px = 540, py = 960;
  if (win && f > 0) {
    const r = win.w / 1080;
    px = win.x / (1 - r);
    py = win.y / (1 - r);
    const rf = Math.pow(r, f);
    camX = px - rf * px;      // camera rect top-left (in level coordinates)
    camY = py - rf * py;
    camS = 1 / rf;
  }
  // the next level opens like an iris inside its window (solid, never transparent): closed until 12 % of the push
  const iris = win ? smooth((f - 0.12) / 0.45) : 0;
  const next = i < steps ? levels[i + 1] : null;
  const labelIdx = f < 0.5 ? i : Math.min(steps, i + 1);
  const label = levels[labelIdx]?.label;
  const settled = f < 0.5 ? 1 - f * 2 : (f - 0.5) * 2;   // label pops back each time a level takes over
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${camS}) translate(${-camX}px, ${-camY}px)`}}>
        {lvl.render(t)}
        {win && next && iris > 0 && (
          <div style={{
            position: 'absolute', left: win.x, top: win.y, width: win.w, height: win.h, overflow: 'hidden',
            clipPath: `inset(${(1 - iris) * 50}% ${(1 - iris) * 50}% round ${(1 - iris) * 50 + 2}%)`,
          }}>
            <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: '0 0', transform: `scale(${win.w / 1080})`}}>
              {next.render(t)}
            </div>
          </div>
        )}
      </div>
      {streaks && speed > 0.15 && win && (
        <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
          {Array.from({length: 18}, (_, k) => {
            const a = (k / 18) * Math.PI * 2 + 0.17;
            const sx = (px - camX) * camS, sy = (py - camY) * camS;   // the fixed point on screen
            const r0 = 380 + (k % 3) * 120, r1 = r0 + 260 * speed;
            return <line key={k} x1={sx + Math.cos(a) * r0} y1={sy + Math.sin(a) * r0} x2={sx + Math.cos(a) * r1} y2={sy + Math.sin(a) * r1}
              stroke={OFFWHITE} strokeOpacity={0.22 * speed} strokeWidth={5} strokeLinecap="round" />;
          })}
        </svg>
      )}
      {label && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 330, textAlign: 'center', transform: `scale(${0.9 + 0.1 * easeOutBack(Math.min(1, settled * 1.4))})`, opacity: Math.min(1, settled * 2)}}>
          <span style={outlined(60, OFFWHITE)}>{label}</span>
        </div>
      )}
    </div>
  );
};

/** helper for a hand-placed window: the 9:16 box of width w centred on (cx, cy) */
export const windowAt = (cx: number, cy: number, w: number) => ({x: cx - w / 2, y: cy - (w / ASPECT) / 2, w, h: w / ASPECT});
