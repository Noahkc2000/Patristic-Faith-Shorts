/* Trinity video — the stylized toon 3D sets (CLAUDE.md ★★ STYLIZED TOON 3D) and the 2D pieces drawn around them.
   JordanSet: the Jordan near Jericho ("Bethany beyond the Jordan", John 1:28; lore 04 §13): a NARROW muddy-green river between
   grey-white marl banks, reed and tamarisk thickets (the Zor), the Judean/Moab hills behind (lore 03 — no palms on the hills,
   no pines, no prickly pear). GalileeSet: the mountain in Galilee of Matthew 28:16 — grassy limestone top, basalt boulders,
   the lake far below, the Golan opposite. The Temple porch for Mark 12:29 reuses PorchSet (Stylized3DDemo).
   2D pieces: Sky (clouds that part), Rays (the Father's voice as broad light from above — never a ring at a head), Dove,
   water clipping for people standing IN the river. */
import React, {useMemo} from 'react';
import * as THREE from 'three';
import {random} from 'remotion';
import {Ink, SurfaceMat, V3, project} from '../engine/Stylized3DEnvironment';
import {GalileeNature, JordanNature} from './TrinityNature';
import {wingFlap} from '../engine/PhysicsEngine';

/* ---------------- colours ---------------- */
export const SKY_TOP = '#8FB5CF', SKY_HAZE = '#E9DCC0';
export const RIVER = '#647A52';
const RIVER_LIN = '#5E7450';

/* ---------------- small 3D pieces ---------------- */


export const Rock: React.FC<{pos: V3; r?: number; color?: string; rot?: V3}> = ({pos, r = 0.5, color = '#8E8676', rot = [0.3, 0.6, 0.1]}) => (
  <mesh position={pos} rotation={rot} scale={[1.2, 0.7, 1]} castShadow receiveShadow>
    <dodecahedronGeometry args={[r, 0]} />
    <SurfaceMat color={color} kind="toon" />
    <Ink threshold={20} w={3} />
  </mesh>
);

/** Flow streaks on the water: thin lighter strips drifting downstream (+x). */
const Flow: React.FC<{t: number}> = ({t}) => (
  <group>
    {Array.from({length: 26}).map((_, i) => {
      const z = -4 + (i % 13) * 0.55 + random(`fz${i}`) * 0.2;
      const len = 0.8 + random(`fl${i}`) * 1.4;
      const x = ((random(`fx${i}`) * 30 + t * (0.45 + random(`fs${i}`) * 0.25)) % 30) - 15;
      return (
        <mesh key={i} position={[x, 0.006, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[len, 0.035]} />
          <meshBasicMaterial color="#9DAE88" transparent opacity={0.55} />
        </mesh>
      );
    })}
  </group>
);

/** The Jordan: water plane y = 0 between the banks (z ≈ −4.35 … +3.3). People stand IN it with feet below 0.
    All land, trees, reeds, grass and mountains come from TrinityNature (smooth terrain, owner 2026-12-09). */
export const JordanSet: React.FC<{t: number}> = ({t}) => (
  <group>
    {/* the river (opaque muddy green; flow streaks drift downstream) */}
    <mesh position={[0, 0, -0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[90, 9]} />
      <meshStandardMaterial color={RIVER_LIN} roughness={0.55} metalness={0} />
    </mesh>
    {/* a darker band along the far bank (its shadow/reflection on the water) */}
    <mesh position={[0, 0.004, -3.95]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[90, 0.9]} />
      <meshBasicMaterial color="#3F4E34" transparent opacity={0.28} />
    </mesh>
    <Flow t={t} />
    <JordanNature t={t} />
  </group>
);

/** The mountain in Galilee (Matthew 28:16): grassy hilltop, boulders, olives, wildflowers, the lake below, the Golan beyond. */
export const GalileeSet: React.FC<{t: number}> = ({t}) => <GalileeNature t={t} />;

/* ---------------- 2D: sky, rays, dove ---------------- */
const smooth = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/** Morning sky with soft clouds. `open` 0→1 parts the clouds over `cx` and lets a warm gold light through. */
export const Sky: React.FC<{t: number; open?: number; cx?: number; tilt?: number}> = ({t, open = 0, cx = 560, tilt = 0}) => {
  const o = smooth(open);
  const cloud = (x: number, y: number, rx: number, ry: number, k: string) => (
    <ellipse key={k} cx={x} cy={y} rx={rx} ry={ry} fill="#FBF6EC" opacity={0.92} />
  );
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="trSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY_TOP} />
          <stop offset={0.62 + tilt * 0.3} stopColor="#CFE0E6" />
          <stop offset="1" stopColor={SKY_HAZE} />
        </linearGradient>
        <radialGradient id="trGold" cx="0.5" cy="0" r="0.75">
          <stop offset="0" stopColor="#FFF1C4" stopOpacity={0.95} />
          <stop offset="0.45" stopColor="#F6C85F" stopOpacity={0.45} />
          <stop offset="1" stopColor="#F6C85F" stopOpacity={0} />
        </radialGradient>
        <filter id="trCloudBlur" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#trSky)" />
      {/* the gold opening (behind the clouds) */}
      <rect x={cx - 700} y={-200} width={1400} height={1500 * (0.4 + o * 0.6)} fill="url(#trGold)" opacity={o} />
      <g filter="url(#trCloudBlur)">
        {/* two cloud masses that slide apart from the centre as the heavens open */}
        <g transform={`translate(${-o * 330 + Math.sin(t * 0.2) * 8} ${-o * 40})`}>
          {cloud(cx - 120, 180, 260, 90, 'a')}{cloud(cx - 330, 260, 230, 80, 'b')}{cloud(cx - 40, 330, 200, 70, 'c')}{cloud(cx - 520, 160, 200, 70, 'd')}
        </g>
        <g transform={`translate(${o * 330 + Math.sin(t * 0.23 + 1) * 8} ${-o * 40})`}>
          {cloud(cx + 140, 200, 250, 85, 'e')}{cloud(cx + 360, 280, 220, 78, 'f')}{cloud(cx + 60, 340, 190, 66, 'g')}{cloud(cx + 540, 170, 200, 70, 'h')}
        </g>
        {/* far wisps near the horizon */}
        {cloud(180 + t * 6, 720, 220, 30, 'w1')}{cloud(860 - t * 5, 660, 260, 34, 'w2')}
      </g>
    </svg>
  );
};

/** The Father's voice as LIGHT: broad soft rays fanning down from above the frame onto (tx, ty). Never a ring or a disc at a
    head (CLAUDE.md §11). `pulse` brightens them on the spoken words. Screen-blended, so skin hue is never changed. */
export const Rays: React.FC<{tx: number; ty: number; open: number; pulse?: number; t: number; srcX?: number}> = ({tx, ty, open, pulse = 0, t, srcX}) => {
  const o = smooth(open);
  if (o <= 0.001) return null;
  const sx = srcX ?? tx, sy = -260;
  const beams = [-0.26, -0.14, -0.05, 0.04, 0.13, 0.24];
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <defs>
        <linearGradient id="trBeam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFF4D2" stopOpacity={0.9} />
          <stop offset="0.7" stopColor="#F6C85F" stopOpacity={0.35} />
          <stop offset="1" stopColor="#F6C85F" stopOpacity={0} />
        </linearGradient>
        <filter id="trBeamBlur" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="16" /></filter>
      </defs>
      <g filter="url(#trBeamBlur)" opacity={o * (0.62 + pulse * 0.3)}>
        {beams.map((a, i) => {
          const len = (ty - sy) * 1.25;
          const w0 = 26, w1 = 120 + i * 14;
          const ang = a + Math.sin(t * 0.6 + i) * 0.012;
          const ex = sx + Math.sin(ang) * len + (tx - sx) * 1.1, ey = sy + Math.cos(ang) * len;
          const nx = Math.cos(ang), ny = -Math.sin(ang);
          return <polygon key={i} fill="url(#trBeam)" opacity={0.55 + (i % 2) * 0.25}
            points={`${sx - nx * w0},${sy - ny * w0} ${sx + nx * w0},${sy + ny * w0} ${ex + nx * w1},${ey + ny * w1} ${ex - nx * w1},${ey - ny * w1}`} />;
        })}
      </g>
    </svg>
  );
};

/** The dove (the Spirit, "like a dove", Matthew 3:16) — a white rock dove seen from below as it descends: separate primary
    feathers fanned at the wing tips, a scalloped row of secondaries, a plump breast, a small round head with the eyes on the
    sides, a short beak with its white cere, a fanned tail and tucked pink feet. Wings flap about the shoulder (fast downstroke,
    slow upstroke) and foreshorten on the upstroke; the primaries spread on the downstroke. A soft warm edge light only — no disc
    of light behind it (CLAUDE.md §11). `s` = size (1 ≈ 190 px wingspan). Faces along its path by `rot`. */
const DOVE_LINE = '#8A8478', DOVE_SH = '#DCE1E7', DOVE_SH2 = '#C6CDD5';
/** one wing (right side, +x) as a single silhouette: shoulder → leading edge → wrist → 7 notched primaries → scalloped
    secondaries → back to the body. `spread` 0.65–1 fans the primaries. Returns the outline + the inner feather lines. */
const wingShape = (spread: number) => {
  const W = [112, -36];
  const tips: [number, number][] = [], dirs: number[] = [];
  for (let i = 0; i < 7; i++) {
    const a = ((-16 + i * 12.5) * spread * Math.PI) / 180;
    const len = 84 - i * 6.5;
    dirs.push(a);
    tips.push([W[0] + Math.cos(a) * len, W[1] + Math.sin(a) * len]);
  }
  const pt = (q: number[]) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
  const featherTip = (i: number) => {
    const a = dirs[i], tp = tips[i];
    const dx = Math.cos(a), dy = Math.sin(a), px = -dy, py = dx, hw = 5.5 - i * 0.2;
    return {lead: [tp[0] - px * hw - dx * 9, tp[1] - py * hw - dy * 9], ctl: [tp[0] + dx * 3, tp[1] + dy * 3], trail: [tp[0] + px * hw - dx * 9, tp[1] + py * hw - dy * 9]};
  };
  const f0 = featherTip(0);
  let d = `M -2 -16 C 30 -40, 74 -50, ${pt([W[0] - 4, W[1] - 10])} L ${pt(f0.lead)} Q ${pt(f0.ctl)} ${pt(f0.trail)}`;
  for (let i = 0; i < 6; i++) {
    const am = (dirs[i] + dirs[i + 1]) / 2, lm = (84 - (i + 0.5) * 6.5) * 0.74;
    const notch = [W[0] + Math.cos(am) * lm, W[1] + Math.sin(am) * lm];
    const ft = featherTip(i + 1);
    d += ` L ${pt(notch)} L ${pt(ft.lead)} Q ${pt(ft.ctl)} ${pt(ft.trail)}`;
  }
  // secondaries: trailing edge scallops from the hand back to the body
  const last = tips[6];
  const x0 = last[0] - 18, x1 = 8;
  d += ` Q ${pt([last[0] - 6, last[1] + 8])} ${pt([x0, 18])}`;
  const nS = 7;
  for (let i = 0; i < nS; i++) {
    const xa = x0 + ((x1 - x0) * i) / nS, xb = x0 + ((x1 - x0) * (i + 1)) / nS;
    d += ` Q ${pt([(xa + xb) / 2, 27 - i * 0.6])} ${pt([xb, 17 - i * 0.4])}`;
  }
  d += ' L -2 10 Z';
  const lines = tips.slice(0, 6).map((tp, i) => {
    const am = (dirs[i] + dirs[i + 1]) / 2, lm = (84 - (i + 0.5) * 6.5) * 0.7;
    return `M ${pt([W[0] - 6, W[1] + 4 + i * 2])} L ${pt([W[0] + Math.cos(am) * lm, W[1] + Math.sin(am) * lm])}`;
  });
  const secLines = Array.from({length: nS - 1}).map((_, i) => {
    const xb = x0 + ((x1 - x0) * (i + 1)) / nS;
    return `M ${(xb + 6).toFixed(1)} 2 L ${xb.toFixed(1)} ${(17 - i * 0.4).toFixed(1)}`;
  });
  return {d, lines, secLines};
};
export const Dove: React.FC<{x: number; y: number; s?: number; t: number; rot?: number; glide?: number}> = ({x, y, s = 1, t, rot = 0, glide = 0}) => {
  const f = wingFlap(t, {hz: 2.4, glide, amp: 40});
  const up = Math.max(0, f.wing) / 40;            // 0 = wings level/down, 1 = top of the upstroke
  const w = wingShape(1 - up * 0.3);
  const wing = (side: 1 | -1) => (
    <g transform={`scale(${side} 1) translate(8 -8) rotate(${-f.wing * 0.55}) scale(1 ${1 - up * 0.3})`}>
      <path d={w.d} fill="#FFFFFF" stroke={DOVE_LINE} strokeWidth={2.4} strokeLinejoin="round" />
      {/* underwing: soft grey on the trailing half, covert rows following the leading edge */}
      <path d="M 4 4 C 40 2, 86 -10, 116 -26 C 122 -10, 118 4, 104 12 C 70 18, 34 18, 4 12 Z" fill={DOVE_SH} opacity={0.85} />
      <path d="M 8 -14 C 38 -32, 74 -40, 106 -40" fill="none" stroke={DOVE_SH2} strokeWidth={2} strokeLinecap="round" />
      <path d="M 10 -4 C 40 -16, 76 -24, 108 -28" fill="none" stroke={DOVE_SH2} strokeWidth={1.8} strokeLinecap="round" strokeDasharray="10 5" />
      {w.lines.map((l, i) => <path key={i} d={l} stroke={DOVE_LINE} strokeWidth={1.6} strokeLinecap="round" opacity={0.75} />)}
      {w.secLines.map((l, i) => <path key={`s${i}`} d={l} stroke={DOVE_SH2} strokeWidth={1.5} strokeLinecap="round" />)}
    </g>
  );
  // tail: a broad rounded fan with feather lines and a soft grey band near the tip
  const tailR = 60, ta = 40;
  const tailPts = Array.from({length: 13}).map((_, i) => {
    const a = ((90 - ta + (i * 2 * ta) / 12) * Math.PI) / 180;
    return [Math.cos(a) * tailR, 28 + Math.sin(a) * tailR];
  });
  let tail = 'M -11 26';
  tailPts.forEach((q, i) => {
    if (i === 0) tail += ` L ${q[0].toFixed(1)} ${q[1].toFixed(1)}`;
    else { const pq = tailPts[i - 1]; tail += ` Q ${((q[0] + pq[0]) / 2 * 1.04).toFixed(1)} ${((q[1] + pq[1]) / 2 * 1.02 + 4).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`; }
  });
  tail += ' L 11 26 Z';
  return (
    <g transform={`translate(${x} ${y + f.bodyDy * s}) rotate(${rot}) scale(${s * 0.9})`} style={{filter: 'drop-shadow(0 0 9px rgba(255,236,190,0.8))'}}>
      <path d={tail} fill="#FFFFFF" stroke={DOVE_LINE} strokeWidth={2.2} strokeLinejoin="round" />
      <path d={`M ${tailPts[1][0] * 0.82} ${28 + (tailPts[1][1] - 28) * 0.82} Q 0 ${28 + tailR * 0.95} ${tailPts[11][0] * 0.82} ${28 + (tailPts[11][1] - 28) * 0.82}`} fill="none" stroke={DOVE_SH2} strokeWidth={6} opacity={0.7} />
      {tailPts.slice(1, 12).filter((_, i) => i % 2 === 1).map((q, i) => <path key={i} d={`M 0 34 L ${(q[0] * 0.95).toFixed(1)} ${(28 + (q[1] - 28) * 0.95).toFixed(1)}`} stroke={DOVE_SH2} strokeWidth={1.4} />)}
      {wing(1)}{wing(-1)}
      {/* plump body: full breast tapering to the tail */}
      <path d="M 0 -30 C 21 -30, 25 -6, 21 12 C 17 28, 9 38, 0 40 C -9 38, -17 28, -21 12 C -25 -6, -21 -30, 0 -30 Z" fill="#FFFFFF" stroke={DOVE_LINE} strokeWidth={2.6} />
      <path d="M -15 8 C -9 24, 9 24, 15 8 C 13 26, 7 35, 0 37 C -7 35, -13 26, -15 8 Z" fill={DOVE_SH} opacity={0.8} />
      <path d="M -12 -14 C -6 -10, 6 -10, 12 -14" fill="none" stroke={DOVE_SH} strokeWidth={2} opacity={0.8} />
      {/* feet tucked back under the belly */}
      <path d="M -6 32 q -2 6 -4 9 M -6 32 q 0 6 1 10 M 6 32 q 2 6 4 9 M 6 32 q 0 6 -1 10" stroke="#C47C80" strokeWidth={2.6} strokeLinecap="round" fill="none" />
      {/* small rounded head on a short neck; eyes on the sides; short beak with the white cere, seen from below/front */}
      <path d="M -10 -26 C -10 -33, 10 -33, 10 -26 Z" fill="#FFFFFF" />
      <ellipse cx={0} cy={-40} rx={11.5} ry={13} fill="#FFFFFF" stroke={DOVE_LINE} strokeWidth={2.6} />
      <path d="M -7 -31 C -3 -29, 3 -29, 7 -31" fill="none" stroke={DOVE_SH} strokeWidth={3} strokeLinecap="round" />
      <circle cx={-8.6} cy={-42} r={2.3} fill="#D8904A" /><circle cx={-8.8} cy={-42} r={1.5} fill="#1E1712" />
      <circle cx={8.6} cy={-42} r={2.3} fill="#D8904A" /><circle cx={8.8} cy={-42} r={1.5} fill="#1E1712" />
      <ellipse cx={0} cy={-49.5} rx={3.4} ry={2.2} fill="#F3F0EA" stroke={DOVE_LINE} strokeWidth={0.9} />
      <path d="M -2.6 -51 Q 0 -59 2.6 -51 Z" fill="#A9797A" stroke="#6E5148" strokeWidth={0.8} />
    </g>
  );
};

/* ---------------- people standing IN the river ---------------- */
/** Draws a character standing in the water: above the waterline in full; below it faint and green-tinted under the surface
    (CLAUDE.md: "the part of a person below the surface is drawn faint and blue-tinted"); ripple rings where the body meets the
    water. `wl` = the waterline's screen y at the character (from project(cam, [x, 0, z])). */
export const InWater: React.FC<{id: string; wl: number; x: number; scale: number; t: number; drip?: number; children: React.ReactNode}> = ({id, wl, x, scale, t, drip = 0, children}) => {
  const w = 150 * scale;
  return (
    <g>
      <defs>
        <clipPath id={`${id}up`}><rect x={-2000} y={-4000} width={6000} height={wl + 4000} /></clipPath>
        <linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1="0" y1={wl} x2="0" y2={wl + 70 * scale + 6}>
          <stop offset="0" stopColor="#fff" stopOpacity={0.34} />
          <stop offset="1" stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-2000} y={-4000} width={6000} height={8000}>
          <rect x={-2000} y={wl} width={6000} height={4000} fill={`url(#${id}g)`} />
        </mask>
        <filter id={`${id}tint`} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values="0.25 0.2 0.1 0 0.22  0.2 0.35 0.1 0 0.26  0.1 0.15 0.2 0 0.18  0 0 0 1 0" />
        </filter>
      </defs>
      {/* the Jordan is muddy (owner 2026-12-09: "make his body realistically in the water"): only a faint, green-tinted hint of
          the body just under the surface, fading out completely within a hand's depth — no tinted box, no visible legs */}
      <g mask={`url(#${id}m)`} filter={`url(#${id}tint)`}>{children}</g>
      <g clipPath={`url(#${id}up)`}>{children}</g>
      {/* ripples spreading from the body */}
      {[0, 1, 2].map((i) => {
        const k = ((t * 0.7 + i / 3) % 1);
        return <ellipse key={i} cx={x} cy={wl + 2} rx={w * (0.75 + k * 1.1)} ry={w * (0.12 + k * 0.16)} fill="none" stroke="#DCE6CF" strokeWidth={Math.max(1.5, 5 * scale)} opacity={(1 - k) * 0.7} />;
      })}
      <ellipse cx={x} cy={wl + 1} rx={w * 0.7} ry={w * 0.1} fill="#EAF0DE" opacity={0.55} />
      {/* water streaming off the body just after it rises */}
      {drip > 0.01 && Array.from({length: 9}).map((_, i) => {
        const dx = (i - 4) * w * 0.17 + Math.sin(i * 2.3) * 6;
        const ph = (t * 1.8 + i * 0.37) % 1;
        const y0 = wl - w * (1.6 + (i % 3) * 0.25), y1 = y0 + ph * (wl - y0);
        return <line key={i} x1={x + dx} y1={y1 - 18 * scale - 6} x2={x + dx} y2={y1} stroke="#E8F2F4" strokeWidth={Math.max(2, 6 * scale)} strokeLinecap="round" opacity={drip * (1 - ph) * 0.85} />;
      })}
    </g>
  );
};

/** The waterline's screen y for a character at (x, z) through camera `cam`. */
export const waterLine = (cam: THREE.PerspectiveCamera, x: number, z: number) => project(cam, [x, 0, z]).y;
