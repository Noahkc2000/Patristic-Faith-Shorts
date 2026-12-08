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
import {Hills, Ink, InkBox, InkCylinder, SurfaceMat, V3, project} from '../engine/Stylized3DEnvironment';
import {wingFlap} from '../engine/PhysicsEngine';

/* ---------------- colours ---------------- */
export const SKY_TOP = '#8FB5CF', SKY_HAZE = '#E9DCC0';
const MARL = '#C9BFA6', MARL_D = '#A99E84', THICKET = '#5E7A46', THICKET_D = '#4A6338', TAMARISK = '#8A9A78';
export const RIVER = '#647A52';

/* ---------------- small 3D pieces ---------------- */
/** A bank profile (y–z polygon) extruded along x: [z, y] points, counter-clockwise. */
const Bank: React.FC<{pts: [number, number][]; w?: number; color: string}> = ({pts, w = 90, color}) => {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    pts.forEach(([z, y], i) => (i ? s.lineTo(z, y) : s.moveTo(z, y)));
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, {depth: w, bevelEnabled: false});
    g.rotateY(Math.PI / 2);          // shape x → world −z … flip back below
    g.translate(-w / 2, 0, 0);
    return g;
  }, [pts, w]);
  return (
    <mesh geometry={geo} scale={[1, 1, -1]} receiveShadow castShadow>
      <SurfaceMat color={color} kind="toon" side={THREE.DoubleSide} />
      <Ink threshold={30} w={3} />
    </mesh>
  );
};

/** A reed clump: thin leaning stalks (no ink — too thin to read; a dark hull would make them heavy). */
const Reeds: React.FC<{pos: V3; n?: number; h?: number; seed: number; t: number}> = ({pos, n = 7, h = 1.7, seed, t}) => (
  <group position={pos}>
    {Array.from({length: n}).map((_, i) => {
      const r = (k: string) => random(`reed${seed}-${i}-${k}`);
      const lean = (r('l') - 0.5) * 0.35 + Math.sin(t * 1.3 + seed + i) * 0.03;
      const hh = h * (0.7 + r('h') * 0.5);
      return (
        <mesh key={i} position={[(r('x') - 0.5) * 0.7, hh / 2, (r('z') - 0.5) * 0.5]} rotation={[0, 0, lean]} castShadow>
          <cylinderGeometry args={[0.008, 0.022, hh, 5]} />
          <meshStandardMaterial color={i % 3 ? '#7E8A52' : '#9A9460'} roughness={0.9} />
        </mesh>
      );
    })}
    {/* plume heads */}
    {Array.from({length: Math.ceil(n / 2)}).map((_, i) => (
      <mesh key={`p${i}`} position={[(random(`rp${seed}${i}`) - 0.5) * 0.6, h * (0.95 + random(`rq${seed}${i}`) * 0.25), 0]}>
        <coneGeometry args={[0.05, 0.28, 6]} />
        <meshStandardMaterial color="#B8A880" roughness={0.9} />
      </mesh>
    ))}
  </group>
);

/** A tamarisk: short dark trunk + feathery grey-green faceted crown (lore 03: Jordan Valley tree). */
const Tamarisk: React.FC<{pos: V3; s?: number; seed: number; t: number}> = ({pos, s = 1, seed, t}) => {
  const sway = Math.sin(t * 0.8 + seed) * 0.02;
  return (
    <group position={pos} scale={s}>
      <InkCylinder pos={[0, 0.9, 0]} r={0.14} rTop={0.09} h={1.8} color="#5A4A38" edge={3} />
      <group rotation={[0, 0, sway]}>
        {[[0, 2.5, 0, 1.2], [-0.7, 2.1, 0.2, 0.85], [0.75, 2.2, -0.1, 0.9], [0.1, 3.1, -0.1, 0.8]].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} castShadow>
            <icosahedronGeometry args={[r, 1]} />
            <SurfaceMat color={i % 2 ? TAMARISK : '#7C8C6A'} kind="toon" />
            <Ink threshold={40} w={2} />
          </mesh>
        ))}
      </group>
    </group>
  );
};

/** A thicket bush: faceted green blob. */
const Bush: React.FC<{pos: V3; r?: number; color?: string}> = ({pos, r = 0.6, color = THICKET}) => (
  <mesh position={pos} scale={[1.3, 0.8, 1]} castShadow receiveShadow>
    <icosahedronGeometry args={[r, 1]} />
    <SurfaceMat color={color} kind="toon" />
    <Ink threshold={40} w={2} />
  </mesh>
);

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

/** The Jordan: water plane y = 0 between z −4.4 (far bank) and +3.4 (near bank). People stand IN it with feet below 0. */
export const JordanSet: React.FC<{t: number}> = ({t}) => (
  <group>
    {/* the river (opaque muddy green; flow streaks drift downstream) */}
    <mesh position={[0, 0, -0.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
      <planeGeometry args={[90, 8]} />
      <SurfaceMat color={RIVER} kind="toon" />
    </mesh>
    <Flow t={t} />
    {/* far bank: steep grey-white marl rising to the thicket terrace */}
    <Bank pts={[[-4.3, -0.6], [-4.6, 0.25], [-5.4, 1.15], [-5.8, 1.3], [-16, 1.3], [-16, -0.6]]} color={MARL} />
    {/* near bank (behind/under the camera in wide shots) */}
    <Bank pts={[[3.3, -0.6], [3.6, 0.2], [4.4, 0.8], [12, 0.9], [12, -0.6]]} color={MARL_D} />
    {/* a pale wet line where the water meets the banks */}
    <InkBox pos={[0, 0.03, -4.36]} size={[90, 0.06, 0.12]} color="#8C8A6C" edge={1} shadow={false} />
    {/* the Zor thicket along the far bank top: reeds, bushes, tamarisks */}
    {Array.from({length: 18}).map((_, i) => <Reeds key={i} pos={[-15 + i * 1.75 + random(`rx${i}`) * 0.8, 1.3, -5.9 - random(`rz${i}`) * 0.6]} seed={i} t={t} />)}
    {Array.from({length: 7}).map((_, i) => <Reeds key={`w${i}`} pos={[-13 + i * 4.1, -0.1, -4.25]} n={5} h={1.2} seed={40 + i} t={t} />)}
    {[[-11, -8.6, 1.1, 1], [-6.5, -9.5, 1.3, 2], [7.5, -8.8, 1.2, 3], [12, -10, 1.4, 4], [-15, -11, 1.2, 5], [2.2, -11.5, 1.0, 6]].map(([x, z, s, sd]) =>
      <Tamarisk key={sd} pos={[x, 1.3, z]} s={s} seed={sd} t={t} />)}
    {[[-9, -7.2, 0.7], [-3.8, -8.4, 0.6], [4.6, -7.4, 0.75], [9.6, -7.0, 0.6], [-13.5, -7.6, 0.65], [14, -7.8, 0.7]].map(([x, z, r], i) =>
      <Bush key={i} pos={[x, 1.55, z]} r={r} color={i % 2 ? THICKET : THICKET_D} />)}
    {/* near-bank reeds (they frame wide shots from the edges) */}
    {[-7, -5.4, 5.8, 7.4].map((x, i) => <Reeds key={`n${i}`} pos={[x, 0.15, 3.6]} n={8} h={1.6} seed={70 + i} t={t} />)}
    {/* the grey Lisan-marl badlands and the hills beyond (fog fades them toward the haze) */}
    <Hills pos={[0, 1.2, -22]} w={90} d={12} amp={2.2} color="#C2B596" seed={5} />
    <Hills pos={[0, 1.0, -33]} w={120} d={14} amp={5.5} color="#A99A84" seed={2} />
  </group>
);

/** The mountain in Galilee (Matthew 28:16): grassy hilltop, basalt boulders, the lake far below and the Golan beyond. */
export const GalileeSet: React.FC<{t: number}> = ({t}) => (
  <group>
    <InkBox pos={[0, -0.1, -4]} size={[60, 0.2, 30]} color="#9AA36A" edge={2} shadow={false} />
    {/* the summit rise where Christ stands */}
    <mesh position={[0.6, -0.55, -2.4]} scale={[3.2, 1, 2.2]} receiveShadow castShadow>
      <sphereGeometry args={[1, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <SurfaceMat color="#A3A872" kind="toon" />
      <Ink threshold={35} w={2} />
    </mesh>
    {[[-3.2, 0.1, -2.6, 0.55], [3.9, 0.1, -3.4, 0.7], [-1.7, 0.05, -5.6, 0.45], [5.6, 0.1, -1.4, 0.5], [-5.2, 0.1, -0.8, 0.6], [2.1, 0.05, -6.4, 0.4]].map(([x, y, z, r], i) =>
      <Rock key={i} pos={[x, y, z]} r={r} color={i % 2 ? '#4E4A46' : '#5C5650'} rot={[0.2 * i, 0.7 * i, 0.1]} />)}
    {Array.from({length: 14}).map((_, i) => <Reeds key={i} pos={[-9 + i * 1.4, 0, -7 - random(`gz${i}`) * 2]} n={4} h={0.5} seed={100 + i} t={t} />)}
    {/* the lake far below (the hill drops away beyond z −10) */}
    <mesh position={[0, -6, -40]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[160, 50]} />
      <SurfaceMat color="#5F86A0" kind="toon" />
    </mesh>
    <Hills pos={[0, -6, -66]} w={180} d={14} amp={6} color="#8A8E7C" seed={9} />
  </group>
);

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

/** The dove (the Spirit, "like a dove", Matthew 3:16): white body, spread wings flapping (fast downstroke, slow upstroke),
    a thin warm edge light — no disc of light behind it. `s` = size (1 ≈ 180 px wingspan). Faces down its path by `rot`. */
export const Dove: React.FC<{x: number; y: number; s?: number; t: number; rot?: number; glide?: number}> = ({x, y, s = 1, t, rot = 0, glide = 0}) => {
  const f = wingFlap(t, {hz: 2.4, glide, amp: 40});
  const wing = (side: 1 | -1) => (
    <g transform={`scale(${side} 1) rotate(${-f.wing * 0.6})`}>
      <path d="M 6 -4 C 40 -46 84 -60 118 -50 C 96 -40 92 -30 104 -22 C 84 -20 80 -12 88 -4 C 64 -2 40 4 6 6 Z" fill="#FFFFFF" stroke="#C9B48A" strokeWidth={3} strokeLinejoin="round" />
      <path d="M 40 -18 C 62 -26 80 -30 96 -30" fill="none" stroke="#D8CDB4" strokeWidth={2.5} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y + f.bodyDy * s}) rotate(${rot}) scale(${s * 0.9})`} style={{filter: 'drop-shadow(0 0 10px rgba(255,236,190,0.85))'}}>
      {wing(1)}{wing(-1)}
      {/* body seen from below/front, head down (descending, as in the icons) */}
      <ellipse cx={0} cy={4} rx={20} ry={34} fill="#FFFFFF" stroke="#C9B48A" strokeWidth={3} />
      <path d="M -14 30 L 0 62 L 14 30 Z" fill="#FFFFFF" stroke="#C9B48A" strokeWidth={3} strokeLinejoin="round" />
      <circle cx={0} cy={-30} r={14} fill="#FFFFFF" stroke="#C9B48A" strokeWidth={3} />
      <path d="M -4 -20 L 0 -12 L 4 -20 Z" fill="#E0A85A" />
      <circle cx={-6} cy={-32} r={2.4} fill="#2A2018" /><circle cx={6} cy={-32} r={2.4} fill="#2A2018" />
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
        <clipPath id={`${id}dn`}><rect x={-2000} y={wl} width={6000} height={4000} /></clipPath>
      </defs>
      <g clipPath={`url(#${id}dn)`} opacity={0.28}>{children}</g>
      <rect x={x - w * 1.4} y={wl} width={w * 2.8} height={260 * scale + 40} fill={RIVER} opacity={0.5} clipPath={`url(#${id}dn)`} />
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
