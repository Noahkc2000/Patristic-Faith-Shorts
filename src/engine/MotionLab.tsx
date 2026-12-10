/* MOTION LAB components (2026-12-10, motion-lab skill) — opt-in, nothing old changes.
   <VerletRope>     draws a simulated chain/rope/cord (points from chainAt)
   <HangingCenser>  an Orthodox censer on its chains, swung by a moving hand (real pendulum lag, overshoot, smoke)
   <HangingLamp>    a church oil lamp (glass cup, flame) hanging from a hook; jolt the hook and it swings and settles
   <PrayerRopeHang> a knotted prayer rope with its tassel hanging from a hand: it trails every gesture and settles after
   <SubframeBlur>   real motion blur for FAST moves only: renders the subject at a few sub-frame times and averages them
                    (a fast arm swing, a falling object, a thrown stone). Expensive: wrap only the moving part, only while fast. */
import React from 'react';
import {chainAt, chainPath, tipAngle, ChainOpts} from './VerletChain';
import {thermalParticles, flameFlicker} from './PhysicsEngine';

type P2 = [number, number];
const INK = '#16110C';

export const VerletRope: React.FC<{points: P2[]; width?: number; color?: string; ink?: boolean; links?: boolean}> = ({points, width = 3, color = '#8A6A3A', ink = true, links}) => {
  const d = chainPath(points);
  return (
    <g>
      {ink && <path d={d} fill="none" stroke={INK} strokeWidth={width + 3} strokeLinecap="round" strokeLinejoin="round" />}
      <path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"
        strokeDasharray={links ? `${width * 1.6} ${width * 0.7}` : undefined} />
    </g>
  );
};

/** Orthodox censer (thurible) — `size` (default 1.45) scales the bowl to our oversized rig hands: holder disc at the hand, 3 visible chains to a round bowl on a foot, a domed pierced lid
 *  with a small cross, bells on the chains, smoke out of the lid. Real size ≈ chain 0.6–0.7 m, bowl ≈ 11 cm across. */
export const HangingCenser: React.FC<{id: string; t: number; hand: (t: number) => P2; pxPerM: number; t0?: number; chainM?: number;
  smoke?: boolean; metal?: string; size?: number}> = ({id, t, hand, pxPerM, t0 = 0, chainM = 0.62, smoke = true, metal = '#C8A24A', size = 1.45}) => {
  const n = 10; const seg = (chainM * pxPerM) / n;
  const pts = chainAt({key: `censer:${id}`, t, t0, n, segLen: seg, anchor: hand, tipMass: 7, damping: 0.5, pxPerM, substeps: 8} as ChainOpts);
  const ang = tipAngle(pts); const B = pts[n]; const r = 0.055 * pxPerM * size; // size: our hands are oversized, so the bowl is sized to the HAND (frame-critic)
  const rad = (ang * Math.PI) / 180; const side: P2 = [Math.cos(rad) * r * 0.95, Math.sin(rad) * r * 0.95];
  // side chains run from the holder to the bowl rim, following the simulated centre chain (offset grows toward the bowl)
  const sideChain = (s: number) => pts.map((p, i) => [p[0] + s * side[0] * (i / n), p[1] + s * side[1] * (i / n)] as P2);
  const smk = smoke ? thermalParticles({seed: `inc${id}`, t, x: B[0] - Math.sin(rad) * r * 1.2, y: B[1] - Math.cos(rad) * r * 1.2, count: 14, life: 2.6,
    rise: 0.25 * pxPerM, curl: 0.08 * pxPerM, spread: r * 0.3, size: r * 0.22, grow: 3.5}) : [];
  return (
    <g>
      {smk.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill="#E9E4DA" opacity={p.alpha * 0.35} />)}
      <VerletRope points={sideChain(-1)} width={2.2} color={metal} links />
      <VerletRope points={sideChain(1)} width={2.2} color={metal} links />
      <VerletRope points={pts} width={2.4} color={metal} links />
      {[3, 6].map((k) => [-1, 1].map((s) => { const q = sideChain(s)[k]; return <circle key={`${k}${s}`} cx={q[0]} cy={q[1] + 3} r={r * 0.13} fill={metal} stroke={INK} strokeWidth={1.5} />; }))}
      <circle cx={pts[0][0]} cy={pts[0][1]} r={r * 0.32} fill={metal} stroke={INK} strokeWidth={2} />
      <g transform={`translate(${B[0]} ${B[1]}) rotate(${ang})`}>
        {/* lid (dome, pierced) — above the bowl rim, the chains end at its sides */}
        <path d={`M ${-r} ${-r * 0.05} Q ${-r} ${-r * 1.05} 0 ${-r * 1.1} Q ${r} ${-r * 1.05} ${r} ${-r * 0.05} Z`} fill={metal} stroke={INK} strokeWidth={2.5} />
        {[-0.5, 0, 0.5].map((u) => <circle key={u} cx={u * r} cy={-r * 0.55} r={r * 0.09} fill="#3A2A12" />)}
        <path d={`M 0 ${-r * 1.1} L 0 ${-r * 1.45} M ${-r * 0.14} ${-r * 1.32} L ${r * 0.14} ${-r * 1.32}`} stroke={INK} strokeWidth={2.5} />
        {/* bowl + foot */}
        <path d={`M ${-r * 1.04} 0 Q ${-r} ${r * 0.85} 0 ${r * 0.9} Q ${r} ${r * 0.85} ${r * 1.04} 0 Z`} fill="#B08A34" stroke={INK} strokeWidth={2.5} />
        <path d={`M ${-r * 1.04} 0 L ${r * 1.04} 0`} stroke="#E8CF84" strokeWidth={2} />
        <path d={`M ${-r * 0.3} ${r * 0.88} L ${-r * 0.42} ${r * 1.12} L ${r * 0.42} ${r * 1.12} L ${r * 0.3} ${r * 0.88}`} fill="#9A7628" stroke={INK} strokeWidth={2} />
      </g>
    </g>
  );
};

/** Church oil lamp (kandili): glass cup in a metal ring on a chain; `hook(t)` is the ceiling point (jolt it for a quake). */
export const HangingLamp: React.FC<{id: string; t: number; hook: (t: number) => P2; pxPerM: number; chainM?: number; lit?: boolean; glass?: string}> =
  ({id, t, hook, pxPerM, chainM = 0.55, lit = true, glass = '#B2342A'}) => {
    const n = 8;
    const pts = chainAt({key: `lamp:${id}`, t, n, segLen: (chainM * pxPerM) / n, anchor: hook, tipMass: 9, damping: 0.45, pxPerM, substeps: 8} as ChainOpts);
    const ang = tipAngle(pts); const B = pts[n]; const r = 0.05 * pxPerM;
    const fl = flameFlicker(t, id);
    return (
      <g>
        <VerletRope points={pts} width={2.2} color="#9A7A3A" links />
        <g transform={`translate(${B[0]} ${B[1]}) rotate(${ang})`}>
          {lit && <circle cx={0} cy={r * 0.7} r={r * 3} fill="#FFC86A" opacity={0.10 * fl.bright} />}
          <path d={`M ${-r} ${r * 0.1} Q ${-r * 0.9} ${r * 1.5} 0 ${r * 1.6} Q ${r * 0.9} ${r * 1.5} ${r} ${r * 0.1} Z`} fill={glass} opacity={0.85} stroke={INK} strokeWidth={2.2} />
          {lit && <g transform={`translate(0 ${r * 0.55}) rotate(${-ang * 0.8})`}>
            {/* the flame stays upright while the cup tilts (hot gas rises) */}
            <path d={`M 0 ${-r * 0.75 * fl.sy} Q ${r * 0.22 * fl.sx} 0 0 ${r * 0.12} Q ${-r * 0.22 * fl.sx} 0 0 ${-r * 0.75 * fl.sy} Z`} fill="#FFE29A" />
          </g>}
          <rect x={-r * 1.08} y={-r * 0.06} width={r * 2.16} height={r * 0.22} rx={r * 0.1} fill="#C8A24A" stroke={INK} strokeWidth={2} />
        </g>
      </g>
    );
  };

/** A knotted wool prayer rope hanging from a hand, its tassel trailing the gesture (one strand drawn as the hanging loop). */
export const PrayerRopeHang: React.FC<{id: string; t: number; hand: (t: number) => P2; pxPerM: number; lengthM?: number; color?: string}> =
  ({id, t, hand, pxPerM, lengthM = 0.3, color = '#231A16'}) => {
    const n = 9;
    const pts = chainAt({key: `rope:${id}`, t, n, segLen: (lengthM * pxPerM) / n, anchor: hand, tipMass: 2, damping: 2.2, stiffness: 0.15, pxPerM, substeps: 6} as ChainOpts);
    const ang = tipAngle(pts); const T = pts[n]; const k = 0.017 * pxPerM;
    return (
      <g>
        <VerletRope points={pts} width={k * 0.9} color={color} />
        {pts.slice(1, n).map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={k * 0.85} fill={color} stroke={INK} strokeWidth={1.4} />)}
        <g transform={`translate(${T[0]} ${T[1]}) rotate(${ang})`}>
          <path d={`M ${-k} 0 L ${k} 0 L ${k * 1.6} ${k * 5} L ${-k * 1.6} ${k * 5} Z`} fill={color} stroke={INK} strokeWidth={1.4} />
        </g>
      </g>
    );
  };

/** Real motion blur for a FAST move: averages `samples` renders spread over the shutter (0.5 = 180° shutter, film standard).
 *  Only renders extra copies while `active` (pass a speed test, e.g. hand speed > 25 px/frame); otherwise renders once. */
export const SubframeBlur: React.FC<{t: number; fps?: number; samples?: number; shutter?: number; active?: boolean; render: (t: number) => React.ReactNode}> =
  ({t, fps = 30, samples = 6, shutter = 0.5, active = true, render}) => {
    if (!active || samples <= 1) return <>{render(t)}</>;
    const layers: React.ReactNode[] = [];
    for (let i = 0; i < samples; i++) {
      // oldest first; progressive opacity 1/(i+1) gives every sample the same weight in the final picture
      const tt = t - (shutter / fps) * (1 - i / (samples - 1));
      layers.push(<g key={i} opacity={1 / (i + 1)}>{render(tt)}</g>);
    }
    return <>{layers}</>;
  };
