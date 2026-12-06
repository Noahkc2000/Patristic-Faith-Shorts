/* The 1943 desert test base (Carlsbad Army Airfield auxiliary base, New Mexico) drawn as clean 2D vector set pieces:
   sky, mesas, sand, a horizontal fuel tank on steel legs, a wooden control tower, long barracks, a flag, crates, fire, smoke.
   Every piece is drawn at its own origin (bottom-centre on the ground unless noted) so shots can place and scale it. */
import React from 'react';
import {INK, shade, mix} from '../Stick';

export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Desert sky + layered mesas + sand ground for a 1080-wide world. `heat` 0..1 tints it toward fire (orange/smoke). */
export const DesertBackdrop: React.FC<{w?: number; h: number; horizon: number; t: number; heat?: number; ash?: number; id: string; mesaScale?: number}> = ({w = 1080, h, horizon, t, heat = 0, ash = 0, id, mesaScale = 1}) => {
  const tint = (c: string) => mix(mix(c, '#F08A24', heat * 0.55), '#8C8884', ash * 0.7);
  const skyTop = tint('#9CCBE0'), skyMid = tint('#E4F0EE'), skyLow = tint('#F6EBD8');
  const mesa = (k: number, base: number, col: string, seed: number) => {
    const pts: string[] = [];
    let xx = -40;
    pts.push(`M ${-40} ${base + 40}`);
    while (xx < w + 80) {
      const top = base - (60 + hash(seed + xx) * 110) * mesaScale * k;
      const wd = 120 + hash(seed * 3 + xx) * 220;
      pts.push(`L ${xx} ${base} L ${xx + 26} ${top + 10} L ${xx + 40} ${top} L ${xx + wd - 40} ${top} L ${xx + wd - 22} ${top + 14} L ${xx + wd} ${base}`);
      xx += wd + 30 + hash(seed + xx * 2) * 140;
    }
    pts.push(`L ${w + 80} ${base + 40} Z`);
    return <path d={pts.join(' ')} fill={col} />;
  };
  const cloud = (cx: number, cy: number, sc: number, k: number) => {
    const dx = ((t * 6 * (0.6 + k * 0.3) + cx) % (w + 400)) - 200;
    return (
      <g key={k} transform={`translate(${dx} ${cy}) scale(${sc})`} opacity={0.85}>
        <path d="M -90 10 Q -96 -14 -66 -16 Q -58 -44 -24 -38 Q -6 -62 26 -44 Q 56 -52 66 -24 Q 98 -22 94 10 Z" fill={tint('#FFFFFF')} />
      </g>
    );
  };
  return (
    <g>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="0.62" stopColor={skyMid} />
          <stop offset="1" stopColor={skyLow} />
        </linearGradient>
        <linearGradient id={`${id}-sand`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tint('#E6D3AA')} />
          <stop offset="1" stopColor={tint('#D2B686')} />
        </linearGradient>
      </defs>
      <rect x={-200} y={-400} width={w + 400} height={horizon + 400} fill={`url(#${id}-sky)`} />
      {cloud(160, horizon * 0.25, 1.1, 0)}
      {cloud(760, horizon * 0.42, 0.8, 1)}
      {cloud(480, horizon * 0.12, 0.65, 2)}
      {mesa(1.3, horizon + 6, tint('#D9B8A2'), 3)}
      {mesa(0.9, horizon + 14, tint('#C99A7E'), 9)}
      <rect x={-200} y={horizon} width={w + 400} height={h - horizon + 400} fill={`url(#${id}-sand)`} />
      <rect x={-200} y={horizon} width={w + 400} height={10} fill={tint('#EFE2C2')} opacity={0.8} />
    </g>
  );
};

/** Little desert scrub bush (creosote), swaying. Origin = base. */
export const Scrub: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; col?: string}> = ({x, y, s = 1, t, seed = 1, col = '#7E8A4E'}) => {
  const sw = Math.sin(t * 1.6 + seed) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) skewX(${sw})`}>
      <ellipse cx={0} cy={2} rx={40} ry={7} fill="#6E5A3A" opacity={0.25} />
      <path d="M -36 0 Q -40 -26 -20 -30 Q -16 -50 4 -44 Q 22 -56 30 -34 Q 46 -28 38 0 Z" fill={col} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d="M -14 -14 q 6 -8 12 -2 M 8 -24 q 6 -6 12 0" stroke={shade(col, 0.3)} strokeWidth={3} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** Horizontal fuel tank on two steel saddles + braced legs. Origin = bottom-centre on the ground. legH = leg height. */
export const FuelTank: React.FC<{x: number; y: number; s?: number; L?: number; R?: number; legH?: number; t: number; scorch?: number; drip?: boolean; id: string; stencil?: number}> = ({x, y, s = 1, L = 760, R = 140, legH = 210, t, scorch = 0, drip = true, id, stencil = -0.12}) => {
  const cy = -legH - R; // tank axis
  const e = R * 0.42;
  const body = `M ${-L / 2 + e} ${cy - R} L ${L / 2 - e} ${cy - R} Q ${L / 2 + e * 0.75} ${cy - R} ${L / 2 + e * 0.75} ${cy} Q ${L / 2 + e * 0.75} ${cy + R} ${L / 2 - e} ${cy + R} L ${-L / 2 + e} ${cy + R} Q ${-L / 2 - e * 0.75} ${cy + R} ${-L / 2 - e * 0.75} ${cy} Q ${-L / 2 - e * 0.75} ${cy - R} ${-L / 2 + e} ${cy - R} Z`;
  const steel = mix('#5F5A57', '#2A2524', scorch);
  const leg = (lx: number) => (
    <g key={lx}>
      {/* saddle */}
      <path d={`M ${lx - 70} ${cy + R * 0.45} Q ${lx} ${cy + R * 1.22} ${lx + 70} ${cy + R * 0.45} L ${lx + 74} ${cy + R + 14} L ${lx - 74} ${cy + R + 14} Z`} fill={steel} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* two I-beam legs + X bracing */}
      {[-52, 52].map((o) => <rect key={o} x={lx + o - 9} y={cy + R + 10} width={18} height={legH - R + R - 10 - 0} fill={steel} stroke={INK} strokeWidth={4.5} />)}
      <path d={`M ${lx - 44} ${cy + R + 30} L ${lx + 44} ${-18} M ${lx + 44} ${cy + R + 30} L ${lx - 44} ${-18}`} stroke={steel} strokeWidth={8} />
      <path d={`M ${lx - 44} ${cy + R + 30} L ${lx + 44} ${-18} M ${lx + 44} ${cy + R + 30} L ${lx - 44} ${-18}`} stroke={INK} strokeWidth={2} opacity={0.5} />
      {[-52, 52].map((o) => <rect key={'f' + o} x={lx + o - 18} y={-12} width={36} height={12} fill={shade(steel, -0.2)} stroke={INK} strokeWidth={4} />)}
    </g>
  );
  const dripK = (t * 0.7) % 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}-tk`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mix('#FFFDF8', '#3A3432', scorch)} />
          <stop offset="0.35" stopColor={mix('#ECE7DE', '#2E2928', scorch)} />
          <stop offset="0.8" stopColor={mix('#C9C0B4', '#24201F', scorch)} />
          <stop offset="1" stopColor={mix('#A89E92', '#1C1918', scorch)} />
        </linearGradient>
        <clipPath id={`${id}-clip`}><path d={body} /></clipPath>
      </defs>
      <ellipse cx={0} cy={4} rx={L * 0.62} ry={24} fill="#4A3A2A" opacity={0.22} />
      {leg(-L * 0.3)}{leg(L * 0.3)}
      <path d={body} fill={`url(#${id}-tk)`} />
      <g clipPath={`url(#${id}-clip)`}>
        {/* red safety band + stencil */}
        <rect x={-L} y={cy - 22} width={L * 2} height={44} fill={mix('#D93A2B', '#3A1C18', scorch)} />
        <text x={L * stencil} y={cy + 14} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} letterSpacing={5} fill={mix('#FFF6EC', '#5A4A44', scorch)}>AVIATION FUEL</text>
        {/* plate seams + rivets */}
        {[-L / 6, L / 6].map((sx) => (
          <g key={sx}>
            <path d={`M ${sx} ${cy - R} Q ${sx + 10} ${cy} ${sx} ${cy + R}`} stroke={INK} strokeWidth={3} fill="none" opacity={0.45} />
            {Array.from({length: 9}, (_, k) => {
              const yy = cy - R + 14 + k * ((2 * R - 28) / 8);
              const xo = 10 * (1 - Math.pow((yy - cy) / R, 2));
              return <circle key={k} cx={sx + xo + 9} cy={yy} r={3.2} fill={shade('#C9C0B4', -0.25)} opacity={0.9} />;
            })}
          </g>
        ))}
        <path d={`M ${-L} ${cy - R * 0.62} L ${L} ${cy - R * 0.62}`} stroke="#FFFFFF" strokeWidth={10} opacity={0.35 * (1 - scorch)} />
        {/* bottom seam where the bats hang */}
        <path d={`M ${-L} ${cy + R - 16} L ${L} ${cy + R - 16}`} stroke={INK} strokeWidth={3} opacity={0.4} />
        {Array.from({length: 22}, (_, k) => <circle key={k} cx={-L / 2 + 20 + k * (L / 21)} cy={cy + R - 9} r={3} fill={shade('#A89E92', -0.3)} />)}
        {scorch > 0 && <rect x={-L} y={cy - R} width={L * 2} height={R * 2} fill="#1A1413" opacity={scorch * 0.2} />}
      </g>
      <path d={body} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {/* ladder on the right end + top hatch */}
      <g opacity={1}>
        <rect x={L * 0.36} y={cy - R - 18} width={60} height={20} rx={6} fill={shade('#C9C0B4', -0.1)} stroke={INK} strokeWidth={4} />
        {[0, 26].map((o) => <path key={o} d={`M ${L / 2 + e * 0.75 + 14 + o} ${cy - R + 10} L ${L / 2 + e * 0.75 + 14 + o} ${-8}`} stroke={steel} strokeWidth={6} />)}
        {Array.from({length: 9}, (_, k) => <path key={k} d={`M ${L / 2 + e * 0.75 + 14} ${cy - R + 30 + k * ((legH + R * 2 - 50) / 9)} l 26 0`} stroke={steel} strokeWidth={5} />)}
      </g>
      {/* outlet valve + drip */}
      <g>
        <rect x={-L * 0.42} y={cy + R - 4} width={18} height={34} fill={steel} stroke={INK} strokeWidth={4} />
        <circle cx={-L * 0.42 + 9} cy={cy + R + 34} r={12} fill="#B83226" stroke={INK} strokeWidth={4} />
        {drip && <ellipse cx={-L * 0.42 + 9} cy={cy + R + 50 + dripK * dripK * 120} rx={5} ry={7} fill="#C8A85A" stroke={INK} strokeWidth={2.5} opacity={dripK < 0.85 ? 1 : (1 - dripK) / 0.15} />}
      </g>
      {/* NO SMOKING sign on the left leg */}
      <g transform={`translate(${-L * 0.3 - 4} ${cy + R + 70})`}>
        <rect x={-58} y={-24} width={116} height={48} rx={6} fill="#FFF8EE" stroke={INK} strokeWidth={4} />
        <text x={0} y={-2} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={17} fill="#D93A2B">NO</text>
        <text x={0} y={17} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={15} fill="#D93A2B">SMOKING</text>
      </g>
    </g>
  );
};
/** Where on a FuelTank (same params) the bottom seam is, relative to its origin: for hanging bats. */
export const tankUnderY = (R = 140, legH = 210) => -legH - R + R - 2;

/** 1940s wooden airfield control tower: trestle legs, stair, glass cab, roof, wind sock. Origin = bottom-centre. */
export const ControlTower: React.FC<{x: number; y: number; s?: number; t: number; burn?: number; lit?: boolean}> = ({x, y, s = 1, t, burn = 0, lit = false}) => {
  const wood = mix('#C98E5A', '#3A2A22', burn), woodDk = shade(wood, -0.25);
  const sockA = Math.sin(t * 2.2) * 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={170} ry={18} fill="#4A3A2A" opacity={0.2} />
      {/* trestle */}
      {[-90, 90].map((o) => <path key={o} d={`M ${o * 1.25} 0 L ${o * 0.8} -360`} stroke={woodDk} strokeWidth={22} />)}
      {[-90, 90].map((o) => <path key={'i' + o} d={`M ${o * 1.25} 0 L ${o * 0.8} -360`} stroke={INK} strokeWidth={3} opacity={0.4} />)}
      {[-60, -180, -300].map((yy, k) => <path key={k} d={`M ${-112 + k * 8} ${yy} L ${112 - k * 8} ${yy - 110}`} stroke={woodDk} strokeWidth={10} />)}
      {[-60, -180, -300].map((yy, k) => <path key={'b' + k} d={`M ${112 - k * 8} ${yy} L ${-112 + k * 8} ${yy - 110}`} stroke={woodDk} strokeWidth={10} />)}
      {/* stair */}
      <path d="M 120 0 L 40 -360" stroke={wood} strokeWidth={12} />
      {Array.from({length: 12}, (_, k) => <path key={k} d={`M ${116 - k * 6.6} ${-14 - k * 29} l 26 0`} stroke={woodDk} strokeWidth={5} />)}
      {/* deck */}
      <rect x={-150} y={-384} width={300} height={26} fill={wood} stroke={INK} strokeWidth={5} />
      {/* cab */}
      <rect x={-130} y={-530} width={260} height={150} fill={mix('#EDE3D2', '#2E2624', burn)} stroke={INK} strokeWidth={5} />
      {[-1, 0, 1].map((k) => (
        <g key={k}>
          <rect x={-114 + (k + 1) * 80} y={-516} width={68} height={80} fill={lit ? '#FFD98A' : mix('#9FD3E8', '#3A2E2A', burn)} stroke={INK} strokeWidth={4} />
          <path d={`M ${-104 + (k + 1) * 80} -508 l 22 0 l -18 30`} stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={0.55 * (1 - burn)} />
        </g>
      ))}
      <rect x={-130} y={-430} width={260} height={50} fill={wood} stroke={INK} strokeWidth={4} />
      <path d="M -160 -530 L 160 -530 L 120 -572 L -120 -572 Z" fill={mix('#5E7A6A', '#2A2624', burn)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* beacon + wind sock */}
      <rect x={-6} y={-610} width={12} height={40} fill={woodDk} />
      <circle cx={0} cy={-614} r={11} fill={Math.floor(t * 1.5) % 2 ? '#FF6A4D' : '#B33A2C'} stroke={INK} strokeWidth={3.5} />
      <path d="M 140 -572 L 140 -660" stroke="#5F5A57" strokeWidth={6} />
      <g transform={`translate(140 -652) rotate(${sockA})`}>
        <path d="M 0 -12 L 90 -6 L 90 8 L 0 12 Z" fill="#F07A2E" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <path d="M 30 -10 L 30 10 M 60 -8 L 60 9" stroke="#FFFFFF" strokeWidth={6} />
      </g>
    </g>
  );
};
/** Where the control-tower cab's window opening is (relative to its origin): the middle pane. */
export const TOWER_WINDOW = {x: -34 + 34, y: -516};

/** Long wooden barracks, end-on gable to the left, eaves overhang. Origin = bottom-left. */
export const Barracks: React.FC<{x: number; y: number; s?: number; w?: number; burn?: number}> = ({x, y, s = 1, w = 620, burn = 0}) => {
  const wall = mix('#EFE6D4', '#2F2826', burn), trim = mix('#5E7A6A', '#2A2624', burn), roof = mix('#7C8B86', '#262222', burn);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={w / 2} cy={4} rx={w * 0.58} ry={16} fill="#4A3A2A" opacity={0.2} />
      {/* piers */}
      {Array.from({length: 7}, (_, k) => <rect key={k} x={10 + k * ((w - 40) / 6)} y={-26} width={20} height={26} fill="#8E8278" stroke={INK} strokeWidth={3} />)}
      <rect x={0} y={-210} width={w} height={186} fill={wall} stroke={INK} strokeWidth={5} />
      {/* siding lines */}
      {Array.from({length: 9}, (_, k) => <path key={k} d={`M 0 ${-200 + k * 20} L ${w} ${-200 + k * 20}`} stroke={shade(wall, -0.12)} strokeWidth={2.5} />)}
      {/* windows */}
      {Array.from({length: 5}, (_, k) => (
        <g key={k} transform={`translate(${60 + k * ((w - 120) / 4)} -150)`}>
          <rect x={-34} y={-10} width={68} height={70} fill={mix('#9FC9D8', '#24201F', burn)} stroke={trim} strokeWidth={8} />
          <path d="M 0 -10 L 0 60 M -34 25 L 34 25" stroke={trim} strokeWidth={6} />
        </g>
      ))}
      {/* door + steps */}
      <rect x={w - 90} y={-150} width={56} height={126} fill={trim} stroke={INK} strokeWidth={4} />
      <rect x={w - 100} y={-26} width={76} height={14} fill="#A89A88" stroke={INK} strokeWidth={3} />
      {/* roof with eave overhang (bats tuck under this edge) */}
      <path d={`M -30 -204 L ${w + 30} -204 L ${w + 10} -276 L -10 -276 Z`} fill={roof} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M -30 -204 L ${w + 30} -204`} stroke={shade(roof, -0.3)} strokeWidth={9} />
      <rect x={w * 0.7} y={-320} width={22} height={50} fill="#5F5A57" stroke={INK} strokeWidth={3.5} />
    </g>
  );
};
/** y of the barracks eave underside (relative to its origin). */
export const BARRACKS_EAVE = -200;

/** US flag (48 stars era, simplified) on a pole, waving. Origin = pole base. */
export const Flag: React.FC<{x: number; y: number; s?: number; t: number; wind?: number}> = ({x, y, s = 1, t, wind = 1}) => {
  const W = 150, H = 92, n = 12;
  const pts = (yy: number) => Array.from({length: n + 1}, (_, k) => {
    const u = k / n;
    return [u * W, yy + Math.sin(t * 7 * wind - u * 5) * 9 * u * wind] as [number, number];
  });
  const top = pts(0), bot = pts(H);
  const outline = `M ${top.map((p) => p.join(' ')).join(' L ')} L ${bot.slice().reverse().map((p) => p.join(' ')).join(' L ')} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M 0 0 L 0 -420" stroke="#8E8A86" strokeWidth={8} />
      <circle cx={0} cy={-424} r={7} fill="#D9B44A" stroke={INK} strokeWidth={3} />
      <g transform="translate(4 -414)">
        <defs><clipPath id="flagclip"><path d={outline} /></clipPath></defs>
        <g clipPath="url(#flagclip)">
          <rect x={-10} y={-30} width={W + 20} height={H + 60} fill="#F7F4EE" />
          {Array.from({length: 7}, (_, k) => {
            const yy = k * (H / 6.5);
            const p = pts(yy), q = pts(yy + H / 13);
            return <path key={k} d={`M ${p.map((v) => v.join(' ')).join(' L ')} L ${q.slice().reverse().map((v) => v.join(' ')).join(' L ')} Z`} fill="#C8352B" />;
          })}
          <rect x={-10} y={-20} width={70} height={20 + H * 0.54} fill="#2A3D78" />
          {Array.from({length: 12}, (_, k) => <circle key={k} cx={8 + (k % 4) * 14} cy={6 + Math.floor(k / 4) * 14} r={2.4} fill="#FFFFFF" />)}
        </g>
        <path d={outline} fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
    </g>
  );
};

/** Wooden crate with air holes and a hinged lid. lid = 0 closed … 1 flipped open. Origin = bottom-centre. */
export const Crate: React.FC<{x: number; y: number; s?: number; lid?: number; label?: string; empty?: boolean}> = ({x, y, s = 1, lid = 0, label = 'LIVE BATS', empty = false}) => {
  const w = 220, h = 140;
  const ang = -lid * 118;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={3} rx={w * 0.6} ry={10} fill="#3A2A1E" opacity={0.25} />
      {/* inside back (visible when open) */}
      {lid > 0.05 && <path d={`M ${-w / 2 + 8} ${-h} L ${-w / 2 + 22} ${-h - 26} L ${w / 2 - 22} ${-h - 26} L ${w / 2 - 8} ${-h} Z`} fill={empty ? '#3C2A1E' : '#4A3426'} stroke={INK} strokeWidth={4} strokeLinejoin="round" />}
      <rect x={-w / 2} y={-h} width={w} height={h} fill="#C99A62" stroke={INK} strokeWidth={5} />
      {[-h + 44, -h + 92].map((yy) => <path key={yy} d={`M ${-w / 2} ${yy} L ${w / 2} ${yy}`} stroke="#9E7444" strokeWidth={4} />)}
      <rect x={-w / 2} y={-h} width={22} height={h} fill="#B68752" stroke={INK} strokeWidth={4} />
      <rect x={w / 2 - 22} y={-h} width={22} height={h} fill="#B68752" stroke={INK} strokeWidth={4} />
      {[-50, -16, 18, 52].map((hx) => <circle key={hx} cx={hx} cy={-h + 24} r={5.5} fill="#3A2618" />)}
      <text x={0} y={-36} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={24} letterSpacing={2} fill="#7A2A1E" opacity={0.85}>{label}</text>
      {/* lid: closed = a plank on top; opening = it swings up and back, seen as a panel leaning behind the top edge */}
      {lid < 0.5 ? (
        <g transform={`translate(${w / 2} ${-h}) rotate(${ang})`}>
          <rect x={-w - 4} y={-14} width={w + 8} height={16} rx={3} fill="#D4A66C" stroke={INK} strokeWidth={4.5} />
          <path d={`M ${-w} -6 L -6 -6`} stroke="#A87C48" strokeWidth={3} />
        </g>
      ) : (
        <g>
          <path d={`M ${-w / 2 - 4} ${-h - 26} L ${w / 2 + 4} ${-h - 26} L ${w / 2 + 30} ${-h - 26 - 150 * (lid - 0.4)} L ${-w / 2 + 30} ${-h - 26 - 150 * (lid - 0.4)} Z`} fill="#D4A66C" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          {[0.33, 0.66].map((u) => <path key={u} d={`M ${-w / 2 + 6 + 26 * u} ${-h - 26 - 150 * (lid - 0.4) * u} L ${w / 2 - 6 + 26 * u} ${-h - 26 - 150 * (lid - 0.4) * u}`} stroke="#A87C48" strokeWidth={3} />)}
        </g>
      )}
    </g>
  );
};

/** Plain folding table. Origin = floor centre; top surface at -h. */
export const Table: React.FC<{x: number; y: number; s?: number; w?: number; h?: number; col?: string; depth?: number}> = ({x, y, s = 1, w = 520, h = 230, col = '#8A6A4A', depth = 46}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={w * 0.55} ry={14} fill="#3A2A1E" opacity={0.2} />
    {[-1, 1].map((sg) => <path key={sg} d={`M ${sg * (w / 2 - 40)} ${-h + 10} L ${sg * (w / 2 - 70)} 0`} stroke="#5F5A57" strokeWidth={10} strokeLinecap="round" />)}
    {/* top surface seen slightly from above, then the front edge */}
    <path d={`M ${-w / 2 + 24} ${-h - depth} L ${w / 2 - 24} ${-h - depth} L ${w / 2} ${-h} L ${-w / 2} ${-h} Z`} fill={shade(col, 0.18)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${-w / 2} ${-h} L ${w / 2} ${-h} L ${w / 2 - 6} ${-h + 22} L ${-w / 2 + 6} ${-h + 22} Z`} fill={col} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${-w / 2 + 40} ${-h - depth * 0.5} L ${w / 2 - 40} ${-h - depth * 0.5}`} stroke={shade(col, 0.3)} strokeWidth={3} opacity={0.6} />
  </g>
);

/** Soft rolling smoke column. Origin = base. k = 0..1 grows the column. */
export const Smoke: React.FC<{x: number; y: number; s?: number; t: number; k?: number; seed?: number; col?: string; drift?: number}> = ({x, y, s = 1, t, k = 1, seed = 1, col = '#6E6A66', drift = 30}) => {
  const n = 9;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={{filter: 'blur(3px)'}}>
      {Array.from({length: n}, (_, i) => {
        const q = (t * 0.22 + i / n + hash(seed + i) * 0.1) % 1;
        if (q > k) return null;
        const r = 50 + q * 150;
        const yy = -q * 760;
        const xx = Math.sin(q * 3 + seed + i) * 30 + q * q * drift * 6;
        return <circle key={i} cx={xx} cy={yy} r={r} fill={shade(col, (hash(seed * 5 + i) - 0.5) * 0.18)} opacity={0.82 * (1 - q * 0.6)} />;
      })}
    </g>
  );
};

/** Licking flames (a row of tongues). Origin = base centre, width w. */
export const Flames: React.FC<{x: number; y: number; w?: number; h?: number; t: number; seed?: number; k?: number}> = ({x, y, w = 300, h = 200, t, seed = 1, k = 1}) => {
  const n = Math.max(3, Math.round(w / 60));
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={-h * 0.2} rx={w * 0.7} ry={h * 0.7 * k} fill="#FFB347" opacity={0.25 * k} />
      {Array.from({length: n}, (_, i) => {
        const u = (i + 0.5) / n - 0.5;
        const fl = 0.75 + 0.25 * Math.sin(t * 13 + i * 2.1 + seed) + 0.1 * Math.sin(t * 29 + i);
        const hh = h * k * fl * (1 - Math.abs(u) * 0.9);
        const cx = u * w;
        const ww = (w / n) * 0.9;
        const sway = Math.sin(t * 6 + i) * ww * 0.25;
        return (
          <g key={i}>
            <path d={`M ${cx - ww} 0 Q ${cx - ww * 0.8} ${-hh * 0.5} ${cx + sway} ${-hh} Q ${cx + ww * 0.8} ${-hh * 0.5} ${cx + ww} 0 Z`} fill="#F08A24" />
            <path d={`M ${cx - ww * 0.55} 0 Q ${cx - ww * 0.4} ${-hh * 0.35} ${cx + sway * 0.7} ${-hh * 0.66} Q ${cx + ww * 0.4} ${-hh * 0.35} ${cx + ww * 0.55} 0 Z`} fill="#FFD25A" />
          </g>
        );
      })}
    </g>
  );
};
