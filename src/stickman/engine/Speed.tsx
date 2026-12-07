/* STICKMAN VIDEOS — drawing SPEED correctly (owner 2026-12-07: "the physics of speed in every way").
   Pick the look from the on-screen speed, never by taste: physics.ts speedLook(px/frame):
     < 8 px/f  crisp · 8–40 directional blur · 40–120 blur + speed lines · > 120 smear frame (≤ 2 frames) + lines.
   Also: things that go fast TILT into their motion (a runner leans ~10–20°, a car squats at the back when it accelerates and
   dives at the nose when it brakes, a plane rotates nose-up ~10–15° at lift-off), dust/water kick up BEHIND, hair and cloth
   trail BEHIND, and a sudden stop throws loose things FORWARD (inertia). */
import React from 'react';
import {speedLook} from './physics';

/** directional motion blur for anything moving at `vx, vy` px per frame (wrap the moving thing) */
export const MotionBlur: React.FC<{vx: number; vy?: number; id: string; children: React.ReactNode}> = ({vx, vy = 0, id, children}) => {
  const v = Math.hypot(vx, vy);
  const look = speedLook(v);
  if (look.blur < 0.5) return <>{children}</>;
  const ang = (Math.atan2(vy, vx) * 180) / Math.PI;
  // blur along the motion: rotate into motion space, blur X only, rotate back
  return (
    <g>
      <defs><filter id={`mb-${id}`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={`${look.blur / 2.4} 0.01`} /></filter></defs>
      <g transform={`rotate(${ang})`}>
        <g filter={`url(#mb-${id})`}><g transform={`rotate(${-ang})`}>{children}</g></g>
      </g>
    </g>
  );
};

/** 2–5 speed lines trailing BEHIND a mover at (x, y) going in direction (vx, vy) px/frame */
export const SpeedLines: React.FC<{x: number; y: number; vx: number; vy?: number; spread?: number; n?: number; t: number; color?: string}> = ({x, y, vx, vy = 0, spread = 120, n = 4, t, color = '#FFFFFF'}) => {
  const v = Math.hypot(vx, vy);
  if (v < 40) return null;
  const ux = vx / v, uy = vy / v, px = -uy, py = ux;
  const len = Math.min(420, v * 2.6);
  return (
    <g opacity={Math.min(0.85, (v - 40) / 80)}>
      {Array.from({length: n}, (_, i) => {
        const off = ((i / Math.max(1, n - 1)) - 0.5) * spread + Math.sin(t * 40 + i * 2.1) * 10;
        const back = 40 + ((i * 37) % 60);
        const sx = x - ux * back + px * off, sy = y - uy * back + py * off;
        return <line key={i} x1={sx} y1={sy} x2={sx - ux * len * (0.6 + 0.4 * ((i * 13) % 7) / 7)} y2={sy - uy * len * (0.6 + 0.4 * ((i * 13) % 7) / 7)} stroke={color} strokeWidth={6 - i * 0.6} strokeLinecap="round" />;
      })}
    </g>
  );
};

/** dust (dirt), spray (water) or snow kicked up BEHIND a fast mover, falling back on parabolas (g in px/s²) */
export const KickUp: React.FC<{t: number; t0: number; x: number; y: number; dir: number; kind?: 'dust' | 'spray' | 'snow'; pxPerM?: number; n?: number}> = ({t, t0, x, y, dir, kind = 'dust', pxPerM = 300, n = 14}) => {
  const a = t - t0;
  if (a < 0 || a > 1.4) return null;
  const g = 9.81 * pxPerM;
  const col = kind === 'dust' ? '#B49A78' : kind === 'spray' ? '#E8F4FA' : '#FFFFFF';
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const r = (k: number) => {
          const v = Math.sin((i + 1) * 45.1 * k + 3.3) * 43758.5;
          return v - Math.floor(v);
        };
        const vx = -dir * (0.8 + r(1) * 2.2) * pxPerM, vy = -(1 + r(2) * 2.4) * pxPerM;
        const px = x + vx * a, py = y + vy * a + 0.5 * g * a * a;
        if (py > y + 4) return null; // landed
        const life = 1 - a / 1.4;
        return kind === 'dust'
          ? <circle key={i} cx={px} cy={py} r={(10 + r(3) * 22) * (0.6 + a)} fill={col} opacity={0.45 * life} style={{filter: 'blur(4px)'}} />
          : <circle key={i} cx={px} cy={py} r={3 + r(3) * 6} fill={col} opacity={0.9 * life} />;
      })}
    </g>
  );
};

/** lean into speed: degrees a runner/cyclist/vehicle tilts for a given acceleration (a/g): tan⁻¹(a/g) — sprint start ≈ 25–45°,
    steady run ≈ 5–12°, a turning cyclist leans tan⁻¹(v²/(r g)) */
export const leanDeg = (accelOverG: number) => (Math.atan(accelOverG) * 180) / Math.PI;
