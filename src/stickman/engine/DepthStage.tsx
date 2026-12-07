/* STICKMAN VIDEOS — DepthStage: every shot is built in 3 depth layers (owner 2026-12-07, Rick's-Clips clarity spec).
   (a) BACKGROUND — the set/plate, softly blurred (3 px) and a little darker/lower-contrast, with a directional shadow from
       the light covering ≥ 20 % of the frame (OffscreenShadow), so the background is never flat or unlit;
   (b) MIDGROUND STAGE — characters + props, SHARP, with contact/cast shadows and a crisp RIM light on the edge that faces
       the light (RimLit), so silhouettes pop off the background and read on a phone in 0.5 s;
   (c) FOREGROUND — a dark, blurred framing element (door edge, plant, chair back) and/or floating particles (dust motes in
       the light, rain, embers), moving slightly faster than the stage (parallax).
   All three are SVG <g> layers inside a CameraRig/Cam world (1080×1920). */
import React from 'react';
import {OffscreenShadow} from './Shadows';

export type Light = {angleDeg: number; color: string; elevDeg?: number; tone?: 'day' | 'golden' | 'overcast' | 'night' | 'lamp' | 'snow' | 'water'};

/** crisp rim highlight on the edge of the children that faces the light + a soft ambient shade on the far side */
export const RimLit: React.FC<{light: Light; id: string; width?: number; strength?: number; children: React.ReactNode}> = ({light, id, width = 3, strength = 0.9, children}) => {
  const a = (light.angleDeg * Math.PI) / 180; // direction the light COMES FROM (0 = from screen-right, 90 = from above)
  const dx = Math.cos(a) * width, dy = -Math.sin(a) * width;
  return (
    <g>
      <defs>
        <filter id={`rim-${id}`} x="-10%" y="-10%" width="120%" height="120%">
          {/* rim = alpha minus alpha shifted AWAY from the light → a thin band on the lit edge */}
          <feOffset in="SourceAlpha" dx={-dx} dy={-dy} result="sh" />
          <feComposite in="SourceAlpha" in2="sh" operator="out" result="edge" />
          <feFlood floodColor={light.color} floodOpacity={strength} />
          <feComposite in2="edge" operator="in" result="rim" />
          {/* ambient shade on the opposite edge */}
          <feOffset in="SourceAlpha" dx={dx * 2.5} dy={dy * 2.5} result="sh2" />
          <feComposite in="SourceAlpha" in2="sh2" operator="out" result="edge2" />
          <feGaussianBlur in="edge2" stdDeviation={2.5} result="edge2b" />
          <feFlood floodColor="#1A1030" floodOpacity={0.28} />
          <feComposite in2="edge2b" operator="in" result="shade" />
          <feComposite in="shade" in2="SourceAlpha" operator="in" result="shadeIn" />
          <feMerge>
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="shadeIn" />
            <feMergeNode in="rim" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#rim-${id})`}>{children}</g>
    </g>
  );
};

/** drifting dust motes / pollen lit by the light — seeded, slow, with depth-of-field (near ones bigger + blurrier) */
export const Motes: React.FC<{t: number; n?: number; color?: string; seed?: number; area?: [number, number, number, number]; o?: number}> = ({t, n = 26, color = '#FFF1C8', seed = 1, area = [0, 0, 1080, 1920], o = 0.7}) => {
  const [x0, y0, w, h] = area;
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const r = (k: number) => {
          const v = Math.sin((i + 1) * 12.9898 * k + seed * 78.233) * 43758.5453;
          return v - Math.floor(v);
        };
        const near = r(7) > 0.8;
        const sp = 6 + r(3) * 14;
        const x = x0 + ((r(1) * w + Math.sin(t * 0.4 + i) * 30 + t * sp * (r(5) - 0.5)) % w + w) % w;
        const y = y0 + ((r(2) * h - t * sp * 0.6) % h + h) % h;
        const tw = 0.5 + 0.5 * Math.sin(t * (1 + r(6) * 2) + i);
        return <circle key={i} cx={x} cy={y} r={near ? 5 + r(4) * 5 : 1.6 + r(4) * 2.2} fill={color} opacity={o * (0.35 + 0.65 * tw) * (near ? 0.45 : 1)} style={near ? {filter: 'blur(3px)'} : undefined} />;
      })}
    </g>
  );
};

/** dark, out-of-focus foreground frame piece entering from an edge (parallax-able with dx) */
export const FgFrame: React.FC<{side: 'left' | 'right' | 'bottom' | 'topLeft'; kind?: 'wall' | 'plant' | 'chair' | 'lamp'; dx?: number; color?: string; o?: number}> = ({side, kind = 'wall', dx = 0, color = '#120C16', o = 0.92}) => {
  let d = '';
  if (kind === 'wall') d = side === 'left' ? 'M -60 -40 L 110 -40 Q 90 960 120 1960 L -60 1960 Z' : side === 'right' ? 'M 1140 -40 L 970 -40 Q 990 960 960 1960 L 1140 1960 Z' : side === 'bottom' ? 'M -60 1980 L -60 1800 Q 540 1740 1140 1810 L 1140 1980 Z' : 'M -60 -60 L 380 -60 Q 200 120 -60 420 Z';
  if (kind === 'plant') {
    // out-of-focus leaves: a cluster of pointed leaf shapes on short stems (reads as foliage, not a blade)
    const sg = side === 'right' ? -1 : 1, x0 = side === 'right' ? 1100 : -20;
    const leaves = [[0, 1960, -70, 260], [10, 1900, -40, 300], [0, 1820, -20, 250], [20, 1760, -60, 220], [0, 1700, -5, 230], [30, 1650, -75, 190], [10, 1600, -30, 200]];
    return (
      <g transform={`translate(${dx} 0)`} opacity={o} style={{filter: 'blur(8px)'}}>
        {leaves.map(([ox, y, rot, len], i) => (
          <path key={i} d={`M 0 0 Q ${len * 0.5} ${-len * 0.22} ${len} 0 Q ${len * 0.5} ${len * 0.22} 0 0 Z`} fill={i % 2 ? color : '#1C1A14'}
            transform={`translate(${x0 + sg * ox} ${y}) rotate(${sg > 0 ? rot : 180 - rot})`} />
        ))}
      </g>
    );
  }
  if (kind === 'chair') d = side === 'right' ? 'M 1140 1960 L 900 1960 Q 880 1500 940 1380 L 1140 1360 Z' : 'M -60 1960 L 180 1960 Q 200 1500 140 1380 L -60 1360 Z';
  if (kind === 'lamp') d = side === 'right' ? 'M 1140 -60 L 960 -60 L 900 260 Q 1000 300 1140 280 Z' : 'M -60 -60 L 120 -60 L 180 260 Q 80 300 -60 280 Z';
  return <path d={d} fill={color} opacity={o} transform={`translate(${dx} 0)`} style={{filter: 'blur(7px)'}} />;
};

/** The 3-layer stage. bg/stage/fg are SVG nodes; `bgBlur` 3 px by default; the off-screen shadow covers ≥ 20 % of the frame. */
export const DepthStage: React.FC<{
  t: number; light: Light;
  bg: React.ReactNode; stage: React.ReactNode; fg?: React.ReactNode;
  bgBlur?: number; bgDim?: number; shadow?: 'blinds' | 'window' | 'foliage' | 'diagonal' | 'doorway' | 'none';
  motes?: boolean; parallax?: number; id: string;
  surfaces?: string; // SVG path of the surfaces a shadow can fall on (ground, walls). REQUIRED outdoors — never shade the sky.
}> = ({t, light, bg, stage, fg, bgBlur = 3, bgDim = 0.12, shadow = 'diagonal', motes = true, parallax = 0, id, surfaces}) => (
  <g>
    <defs><filter id={`bgb-${id}`} x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation={bgBlur} /></filter></defs>
    {/* (a) background: blurred, slightly dimmed, with the directional shadow */}
    <g transform={`translate(${-parallax * 0.4} 0)`}>
      <g filter={bgBlur > 0 ? `url(#bgb-${id})` : undefined}>{bg}</g>
      {bgDim > 0 && <rect x={-200} y={-200} width={1480} height={2320} fill="#140C1C" opacity={bgDim} />}
      {shadow !== 'none' && <OffscreenShadow kind={shadow} angleDeg={-(90 - (light.elevDeg ?? 40)) * Math.sign(Math.cos((light.angleDeg * Math.PI) / 180) || 1)} t={t} tone={light.tone ?? 'day'} seed={id.length} clip={surfaces} />}
    </g>
    {/* (b) the sharp, lit stage */}
    <g>{stage}</g>
    {/* (c) foreground framing + particles, faster parallax */}
    <g transform={`translate(${-parallax * 1.4} 0)`}>
      {motes && <Motes t={t} color={light.color} seed={id.length + 3} />}
      {fg}
    </g>
  </g>
);
