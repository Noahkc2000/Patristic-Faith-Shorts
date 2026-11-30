import React from 'react';
import {random} from 'remotion';
import {C} from '../theme';
import {uidOf} from '../props/Nature';
import {WoodGrain} from '../props/Scenery';

const INK = C.ink;
const WOOD = '#8B5A2B';
const WOOD_D = '#6B4426';

/* ---------- animals (facing right; origin = ground between the feet) ---------- */
const Leg: React.FC<{x: number; top: number; len: number; ang: number; w: number; col: string}> = ({x, top, len, ang, w, col}) => {
  const r = (ang * Math.PI) / 180;
  const x2 = x + Math.sin(r) * len;
  const y2 = top + Math.cos(r) * len;
  return (
    <g>
      <line x1={x} y1={top} x2={x2} y2={y2} stroke={INK} strokeWidth={w + 8} strokeLinecap="round" />
      <line x1={x} y1={top} x2={x2} y2={y2} stroke={col} strokeWidth={w} strokeLinecap="round" />
    </g>
  );
};

export type AnimalKind = 'sheep' | 'lion' | 'giraffe' | 'elephant' | 'wolf';
export const Animal: React.FC<{kind: AnimalKind; x: number; y: number; s?: number; flip?: boolean; t: number; seed?: number; walking?: boolean; opacity?: number; glow?: number}> = ({kind, x, y, s = 1, flip = false, t, seed = 0, walking = true, opacity = 1, glow = 0}) => {
  const ph = (t + seed * 0.37) * Math.PI * 2 * 1.4;
  const bob = walking ? -Math.abs(Math.sin(ph)) * 7 : Math.sin(t * 2 + seed) * 1.5;
  const sw = (k: number) => (walking ? Math.sin(ph + k * Math.PI) * 22 : 0);
  let body: React.ReactNode = null;
  if (kind === 'sheep') {
    body = (
      <g>
        {[-40, -14, 26, 50].map((lx, i) => <Leg key={i} x={lx} top={-55} len={55} ang={sw(i % 2)} w={11} col="#3a3430" />)}
        <ellipse cx={0} cy={-100} rx={72} ry={50} fill="#F4EFE4" stroke={INK} strokeWidth={6} />
        {[[-40, -130], [-10, -146], [24, -140], [50, -122], [-52, -100], [60, -96]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={26} fill="#F4EFE4" stroke={INK} strokeWidth={5} />)}
        <ellipse cx={82} cy={-108} rx={26} ry={23} fill="#3a3430" stroke={INK} strokeWidth={5} />
        <ellipse cx={72} cy={-126} rx={9} ry={14} fill="#3a3430" stroke={INK} strokeWidth={4} transform="rotate(-30 72 -126)" />
        <circle cx={90} cy={-112} r={4} fill="#fff" />
      </g>
    );
  } else if (kind === 'lion') {
    body = (
      <g>
        {[-52, -26, 34, 58].map((lx, i) => <Leg key={i} x={lx} top={-70} len={70} ang={sw(i % 2)} w={16} col="#C99A55" />)}
        <path d={`M -86 -118 Q -140 -90 -120 -40`} fill="none" stroke={INK} strokeWidth={14} strokeLinecap="round" />
        <path d={`M -86 -118 Q -140 -90 -120 -40`} fill="none" stroke="#C99A55" strokeWidth={7} strokeLinecap="round" />
        <circle cx={-120} cy={-38} r={12} fill="#6B4426" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={-118} rx={88} ry={46} fill="#D2A15B" stroke={INK} strokeWidth={6} />
        <circle cx={92} cy={-138} r={52} fill="#8A5A2B" stroke={INK} strokeWidth={6} />
        <circle cx={100} cy={-134} r={33} fill="#E0B473" stroke={INK} strokeWidth={5} />
        <circle cx={92} cy={-142} r={4.5} fill={INK} /><circle cx={112} cy={-142} r={4.5} fill={INK} />
        <path d="M 100 -128 L 108 -122 L 116 -128" fill="none" stroke={INK} strokeWidth={4} />
      </g>
    );
  } else if (kind === 'giraffe') {
    body = (
      <g>
        {[-52, -26, 36, 62].map((lx, i) => <Leg key={i} x={lx} top={-170} len={170} ang={sw(i % 2) * 0.5} w={14} col="#E3B863" />)}
        <polygon points="46,-210 82,-226 134,-410 100,-420" fill="#E3B863" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <ellipse cx={0} cy={-200} rx={80} ry={44} fill="#E3B863" stroke={INK} strokeWidth={6} />
        {[[-30, -210], [10, -190], [40, -214], [-8, -226], [118, -380], [108, -330], [96, -290]].map(([cx, cy], i) => <ellipse key={i} cx={cx} cy={cy} rx={11} ry={9} fill="#9A6A32" />)}
        <ellipse cx={128} cy={-428} rx={38} ry={22} fill="#E3B863" stroke={INK} strokeWidth={6} transform="rotate(-12 128 -428)" />
        <line x1={118} y1={-448} x2={116} y2={-470} stroke={INK} strokeWidth={5} /><line x1={138} y1={-448} x2={142} y2={-470} stroke={INK} strokeWidth={5} />
        <circle cx={136} cy={-432} r={4} fill={INK} />
      </g>
    );
  } else if (kind === 'elephant') {
    body = (
      <g>
        {[-62, -30, 40, 72].map((lx, i) => <Leg key={i} x={lx} top={-90} len={90} ang={sw(i % 2) * 0.6} w={34} col="#8E8E94" />)}
        <ellipse cx={0} cy={-150} rx={118} ry={80} fill="#9A9AA0" stroke={INK} strokeWidth={7} />
        <circle cx={118} cy={-166} r={58} fill="#9A9AA0" stroke={INK} strokeWidth={7} />
        <ellipse cx={94} cy={-160} rx={30} ry={46} fill="#868690" stroke={INK} strokeWidth={5} />
        <path d={`M 160 -150 Q ${196 + Math.sin(ph) * 6} -110 170 -58`} fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
        <path d={`M 160 -150 Q ${196 + Math.sin(ph) * 6} -110 170 -58`} fill="none" stroke="#9A9AA0" strokeWidth={20} strokeLinecap="round" />
        <path d="M 150 -132 Q 176 -118 168 -96" fill="none" stroke="#F4EFE4" strokeWidth={7} strokeLinecap="round" />
        <circle cx={140} cy={-182} r={5} fill={INK} />
      </g>
    );
  } else {
    body = (
      <g>
        {[-48, -22, 34, 58].map((lx, i) => <Leg key={i} x={lx} top={-66} len={66} ang={sw(i % 2)} w={13} col="#6E6C6A" />)}
        <path d="M -78 -104 Q -140 -112 -150 -60 Q -120 -84 -80 -86 Z" fill="#7C7A78" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={-96} rx={80} ry={38} fill="#8A8886" stroke={INK} strokeWidth={6} />
        <path d="M 62 -112 L 96 -140 L 134 -118 L 146 -100 L 104 -92 L 70 -86 Z" fill="#8A8886" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <polygon points="84,-138 92,-166 108,-140" fill="#6E6C6A" stroke={INK} strokeWidth={4} />
        <circle cx={112} cy={-118} r={5} fill={glow > 0 ? '#FFE27A' : '#F2D56A'} />
        <circle cx={146} cy={-100} r={5} fill={INK} />
      </g>
    );
  }
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${(flip ? -1 : 1) * s} ${s})`} opacity={opacity}>
      {glow > 0 && (<><defs><radialGradient id="animalGlow"><stop offset="0" stopColor="#FFF1BE" stopOpacity={0.85} /><stop offset="1" stopColor="#FFE9A8" stopOpacity={0} /></radialGradient></defs><ellipse cx={0} cy={-90} rx={210} ry={160} fill="url(#animalGlow)" opacity={glow} /></>)}
      <ellipse cx={0} cy={4} rx={110} ry={12} fill="#000" opacity={0.18} />
      {body}
    </g>
  );
};

/* ---------- rain and lightning ---------- */
export const Rain: React.FC<{t: number; o?: number; x0?: number; x1?: number; y0?: number; y1?: number; n?: number}> = ({t, o = 1, x0 = -100, x1 = 1180, y0 = -100, y1 = 1960, n = 90}) => (
  <g opacity={o} stroke="#CFE3F0" strokeLinecap="round">
    {Array.from({length: n}).map((_, i) => {
      const sp = 1500 + random(`rs${i}`) * 900;
      const y = y0 + (((t * sp + random(`ry${i}`) * 2200) % (y1 - y0 + 200)));
      const x = x0 + random(`rx${i}`) * (x1 - x0) - (y - y0) * 0.18;
      const len = 40 + random(`rl${i}`) * 50;
      return <line key={i} x1={x} y1={y} x2={x - len * 0.18} y2={y + len} strokeWidth={2 + random(`rw${i}`) * 3} opacity={0.35 + random(`ro${i}`) * 0.4} />;
    })}
  </g>
);

export const Lightning: React.FC<{t: number; times: number[]; x?: number}> = ({t, times, x = 540}) => {
  let o = 0;
  let bolt = 0;
  for (const tm of times) {
    const d = t - tm;
    if (d >= 0 && d < 0.35) { o = Math.max(o, (1 - d / 0.35) * (d < 0.08 ? 1 : 0.6)); bolt = Math.max(bolt, d < 0.2 ? 1 : 0); }
  }
  if (o <= 0) return null;
  return (
    <g>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#EAF2FF" opacity={0.5 * o} />
      {bolt > 0 && <path d={`M ${x} 0 L ${x - 40} 260 L ${x + 20} 300 L ${x - 70} 640 L ${x - 10} 660 L ${x - 110} 980`} fill="none" stroke="#fff" strokeWidth={10} strokeLinejoin="round" opacity={0.95} />}
    </g>
  );
};

/* ---------- the ark (3/4 side view; origin = waterline centre) ---------- */
export const Ark: React.FC<{x: number; y: number; s?: number; rock?: number; doorClose?: number; doorGlow?: number; storm?: number}> = ({x, y, s = 1, rock = 0, doorClose = 0, doorGlow = 0, storm = 0}) => {
  const id = uidOf();
  const planks = Array.from({length: 7}).map((_, i) => -270 + i * 42);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rock}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#A06A34" /><stop offset="1" stopColor="#6B4426" />
        </linearGradient>
        <clipPath id={`${id}hull`}><path d="M -480 -300 Q -450 -40 -330 0 L 330 0 Q 450 -40 480 -300 Z" /></clipPath>
      </defs>
      {/* deck house */}
      <path d="M -330 -300 L -300 -520 L 300 -520 L 330 -300 Z" fill="#9C6A3A" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d="M -350 -515 L 0 -660 L 350 -515 Z" fill="#6E4A2A" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      {[-210, -90, 90, 210].map((wx) => <rect key={wx} x={wx - 26} y={-470} width={52} height={64} rx={8} fill={storm > 0.3 ? '#2a1a10' : '#F2C46D'} stroke={INK} strokeWidth={6} />)}
      {/* hull */}
      <path d="M -480 -300 Q -450 -40 -330 0 L 330 0 Q 450 -40 480 -300 Z" fill={`url(#${id}h)`} stroke={INK} strokeWidth={10} strokeLinejoin="round" />
      <g clipPath={`url(#${id}hull)`} stroke={WOOD_D} strokeWidth={5} opacity={0.8}>
        {planks.map((py) => <line key={py} x1={-500} y1={py} x2={500} y2={py} />)}
        {Array.from({length: 18}).map((_, i) => <line key={`v${i}`} x1={-460 + i * 54} y1={-300 + (i % 2) * 20} x2={-460 + i * 54} y2={-250 + (i % 2) * 20} />)}
      </g>
      <g clipPath={`url(#${id}hull)`}><WoodGrain x0={-480} x1={460} y0={-300} y1={-6} seed={1} /></g>
      {/* the single door (arched), with warm light inside */}
      <g transform="translate(150 0)">
        <path d="M -70 0 L -70 -200 Q 0 -270 70 -200 L 70 0 Z" fill="#2a1a10" stroke={INK} strokeWidth={8} />
        <path d="M -62 0 L -62 -196 Q 0 -256 62 -196 L 62 0 Z" fill="#F2C46D" opacity={0.55 + 0.35 * doorGlow} />
        {doorGlow > 0 && <circle cx={0} cy={-120} r={140 * doorGlow} fill="#FFE9A8" opacity={0.35 * doorGlow} />}
        {doorClose > 0.01 && (
          <g transform={`translate(70 0) scale(${doorClose} 1) translate(-70 0)`}>
            <path d="M -70 0 L -70 -200 Q 0 -270 70 -200 L 70 0 Z" fill="#7A5230" stroke={INK} strokeWidth={8} />
            {[-45, -15, 15, 45].map((lx) => <line key={lx} x1={lx} y1={0} x2={lx} y2={-230 + Math.abs(lx) * 0.6} stroke={WOOD_D} strokeWidth={4} />)}
            <rect x={-70} y={-150} width={140} height={14} fill="#3a2a1c" /><rect x={-70} y={-60} width={140} height={14} fill="#3a2a1c" />
          </g>
        )}
      </g>
    </g>
  );
};

/* ---------- church exterior (4th-century style: stone, round arch) ---------- */
export const ChurchFront: React.FC<{x: number; y: number; s?: number; glow?: number; t: number}> = ({x, y, s = 1, glow = 1, t}) => {
  const f = 1 + 0.04 * Math.sin(t * 6);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-330} y={-520} width={660} height={520} fill="#B9AC94" stroke={INK} strokeWidth={9} />
      <polygon points="-360,-520 0,-720 360,-520" fill="#8E7B62" stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <rect x={-8} y={-800} width={16} height={90} fill="#C9A227" stroke={INK} strokeWidth={5} /><rect x={-34} y={-770} width={68} height={16} fill="#C9A227" stroke={INK} strokeWidth={5} />
      {Array.from({length: 7}).map((_, r) => Array.from({length: 7}).map((_, c) => <rect key={`${r}${c}`} x={-330 + c * 94 + (r % 2) * 47} y={-520 + r * 74} width={94} height={74} fill="none" stroke="#8E8370" strokeWidth={3} opacity={0.6} />))}
      {[-250, 250].map((wx) => <path key={wx} d={`M ${wx - 36} -250 L ${wx - 36} -360 Q ${wx} -410 ${wx + 36} -360 L ${wx + 36} -250 Z`} fill="#F2C46D" stroke={INK} strokeWidth={7} />)}
      <circle cx={0} cy={-240} r={230 * glow * f} fill="#FFE9A8" opacity={0.35 * glow} />
      <path d="M -110 0 L -110 -250 Q 0 -380 110 -250 L 110 0 Z" fill="#3a2a1c" stroke={INK} strokeWidth={9} />
      <path d="M -92 0 L -92 -244 Q 0 -356 92 -244 L 92 0 Z" fill="#FFE2A0" opacity={0.5 + 0.5 * glow} />
      <path d="M -130 -250 Q 0 -400 130 -250" fill="none" stroke="#8E8370" strokeWidth={16} />
    </g>
  );
};

/* ---------- altar table with bread and chalice ---------- */
export const Altar: React.FC<{x: number; y: number; s?: number; t: number; glow?: number}> = ({x, y, s = 1, t, glow = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-170} r={170 * glow} fill="#FFE9A8" opacity={0.3 * glow} />
    <rect x={-170} y={-120} width={340} height={26} fill="#E9DFC8" stroke={INK} strokeWidth={6} />
    <path d="M -170 -96 L -170 -40 L -150 -40 L -150 -96 Z M 150 -96 L 150 -40 L 170 -40 L 170 -96 Z" fill="#E9DFC8" stroke={INK} strokeWidth={5} />
    <rect x={-150} y={-94} width={300} height={94} fill={WOOD} stroke={INK} strokeWidth={7} />
    <rect x={-140} y={-84} width={280} height={14} fill={WOOD_D} opacity={0.5} />
    {/* bread */}
    <ellipse cx={-70} cy={-146} rx={52} ry={26} fill="#C98B4A" stroke={INK} strokeWidth={6} />
    <path d="M -100 -154 L -88 -138 M -78 -158 L -66 -140 M -56 -156 L -44 -140" stroke="#8A5A2B" strokeWidth={5} strokeLinecap="round" />
    {/* chalice */}
    <path d="M 40 -150 L 100 -150 Q 98 -196 70 -204 Q 42 -196 40 -150 Z" fill="#E0BE4A" stroke={INK} strokeWidth={6} />
    <rect x={64} y={-150} width={12} height={22} fill="#C9A227" stroke={INK} strokeWidth={4} /><ellipse cx={70} cy={-124} rx={32} ry={9} fill="#E0BE4A" stroke={INK} strokeWidth={5} />
    <ellipse cx={70} cy={-198} rx={26} ry={6} fill="#7A1F1F" />
    {/* candles */}
    {[-150, 150].map((cx, i) => (
      <g key={cx}>
        <rect x={cx - 9} y={-190} width={18} height={70} fill="#F4EFE4" stroke={INK} strokeWidth={5} />
        <path d={`M ${cx} ${-196} Q ${cx + 8} ${-216 - Math.sin(t * 12 + i) * 3} ${cx} ${-236} Q ${cx - 8} ${-216} ${cx} ${-196}`} fill="#FFC14D" stroke="#E07A1F" strokeWidth={2} />
      </g>
    ))}
  </g>
);

/* ---------- two thin streams: water and blood, flowing down ---------- */
export const Streams: React.FC<{t: number; o: number; x: number; y0: number; y1: number}> = ({t, o, x, y0, y1}) => {
  if (o <= 0.01) return null;
  const path = (dx: number, amp: number, ph: number) => {
    const pts: string[] = [];
    for (let i = 0; i <= 30; i++) {
      const u = i / 30;
      pts.push(`${(x + dx + Math.sin(u * 6 + ph + t * 1.5) * amp * (0.3 + u * 0.7)).toFixed(1)} ${(y0 + (y1 - y0) * u).toFixed(1)}`);
    }
    return 'M ' + pts.join(' L ');
  };
  return (
    <g opacity={o}>
      <path d={path(-14, 10, 0)} fill="none" stroke="#B9E6F2" strokeWidth={14} strokeLinecap="round" opacity={0.9} />
      <path d={path(-14, 10, 0)} fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" strokeDasharray="40 30" strokeDashoffset={-t * 220} />
      <path d={path(14, 10, 2.4)} fill="none" stroke={C.red} strokeWidth={14} strokeLinecap="round" opacity={0.95} />
      <path d={path(14, 10, 2.4)} fill="none" stroke="#D6574B" strokeWidth={5} strokeLinecap="round" strokeDasharray="34 36" strokeDashoffset={-t * 200} />
      {Array.from({length: 10}).map((_, i) => {
        const life = (t * 0.9 + random(`dd${i}`)) % 1;
        return <circle key={i} cx={x + (i % 2 ? 22 : -22) + Math.sin(life * 9 + i) * 8} cy={y0 + (y1 - y0) * life} r={5 + random(`dr${i}`) * 4} fill={i % 2 ? C.red : '#CDEFF7'} opacity={0.9 * (1 - life * 0.4)} />;
      })}
    </g>
  );
};
