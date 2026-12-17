/* MYRA by the sea at sunset, c. 300 (S4, S4b) — v2 (owner 2026-12-17: "more realistic house or building structures to the left,
   way better water … not out of place or hyper realistic, make the boats way better looking").
   Object cards (object-truth / scene-detail):
   · HOUSES of a Roman provincial town in Lycia: two-storey blocks of rubble under lime plaster (warm white, ochre, pale pink),
     LOW-PITCH tile roofs (≈ 20°; flat pan tiles with round cover tiles in rows, a scalloped eave), small windows with timber
     shutters and stone lintels, an arched or lintelled door, a timber balcony on some, outside stairs, terraces held by
     stone retaining walls up the slope; cypresses and olives between them. Seen from the quay to their RIGHT, so each house
     shows its front and its right side; the sun is low over the sea on the right, so right faces are lit, fronts are in half
     light, everything gets bluer and paler with distance.
   · THE THEATRE cut into the hill and the rock-cut LYCIAN TOMBS (temple fronts) in the cliff — Myra's landmarks.
   · THE SEA at sunset: sky colour near the horizon, deep blue-teal near; waves as perspective rows (closer = longer, wider
     apart), a glitter path under the sun, soft reflections of the boats, a foam line where it laps the quay.
   · BOATS: a Roman merchant ship far out (square sail, goose-head stern post — the Jonah `Ship`), and small fishing boats —
     carvel hull with a curved stem and stern post, a wale, a painted eye at the bow, a steering oar, a short mast with the
     sail furled on its yard, oars, a net; each floats IN the water (hull below the waterline hidden) and rocks gently.
   · THE QUAY: big limestone paving in perspective, a coping of large blocks at the water's edge, an iron-free stone
     bollard with a mooring rope, amphorae, a coil of rope, a net. */
import React from 'react';
import {TexRect} from '../components/Tex';
import {Ship} from '../jonah/JonahProps';

const INK = '#1B1611';
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * cl(k)).toString(16).padStart(2, '0')).join('');
};

export const HORIZON = 1080;
const SUN = {x: 860, y: 1000};
const HAZE = '#C89A9A';

/* ------------------------------ a house (front + right side + low tile roof) ------------------------------ */
type HouseP = {x: number; y: number; w: number; h: number; d: number; wall: string; roof?: 'gable' | 'eave'; haze?: number; seed: number;
  lit?: number; storeys?: 1 | 2; balcony?: boolean; stair?: boolean; door?: 'arch' | 'lintel'};
const House: React.FC<HouseP> = ({x, y, w, h, d, wall, roof = 'gable', haze = 0, seed, lit = 0, storeys = 2, balcony = false, stair = false, door = 'lintel'}) => {
  const hz = (c: string) => mix(c, HAZE, haze);
  const dy = d * 0.42;                                   // the side face recedes up and to the right
  const front = hz(mix(wall, '#9A7A70', 0.18));          // half light
  const side = hz(mix(wall, '#FFE2B0', 0.28));           // sunlit
  const sw = Math.max(1.5, 3.6 * (1 - haze * 0.6));
  const rf = hz('#B4553A'), rfLit = hz('#D27A50'), rfDark = hz('#7A3424');
  const top = y - h;
  const gh = w * 0.2;                                    // low pitch
  const winW = Math.max(6, w * 0.13), winH = winW * 1.35;
  const rows = storeys === 2 ? [top + h * 0.2, top + h * 0.6] : [top + h * 0.35];
  const cols = w > 110 ? [0.22, 0.72] : [0.5];
  return (
    <g>
      {/* side face (sunlit) */}
      <path d={`M ${x + w} ${y} L ${x + w} ${top} L ${x + w + d} ${top - dy} L ${x + w + d} ${y - dy} Z`} fill={side} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {/* front face */}
      <rect x={x} y={top} width={w} height={h} fill={front} stroke={INK} strokeWidth={sw} />
      {haze < 0.3 && <TexRect x={x} y={top} w={w} h={h} name="plaster" s={0.5} blend="multiply" o={0.32} />}
      {/* stone footing + damp line */}
      <rect x={x} y={y - h * 0.08} width={w} height={h * 0.08} fill={hz('#8A7460')} opacity={0.7} />
      {/* windows: dark recess, stone lintel, timber shutters (one open), some lamp-lit at dusk */}
      {rows.map((wy, r) => cols.map((cx, c) => {
        const wx = x + w * cx - winW / 2;
        const on = lit > 0 && rnd(seed * 7 + r * 3 + c) > 0.55;
        return (
          <g key={`${r}${c}`}>
            <rect x={wx} y={wy} width={winW} height={winH} fill={on ? hz('#F2B45A') : hz('#2A1E18')} opacity={on ? 0.6 + 0.4 * lit : 1} />
            <rect x={wx - winW * 0.12} y={wy - winH * 0.16} width={winW * 1.24} height={winH * 0.14} fill={hz('#D8CBB0')} stroke={INK} strokeWidth={sw * 0.5} />
            {rnd(seed + r + c * 5) > 0.4 && <rect x={wx - winW * 0.62} y={wy} width={winW * 0.5} height={winH} fill={hz('#6A4A30')} stroke={INK} strokeWidth={sw * 0.5} />}
            <rect x={wx} y={wy} width={winW} height={winH} fill="none" stroke={INK} strokeWidth={sw * 0.6} />
          </g>
        );
      }))}
      {/* door on the ground floor */}
      {storeys === 2 || w > 80 ? (
        <g>
          {door === 'arch'
            ? <path d={`M ${x + w * 0.42} ${y} L ${x + w * 0.42} ${y - h * 0.3} Q ${x + w * 0.5} ${y - h * 0.4} ${x + w * 0.58} ${y - h * 0.3} L ${x + w * 0.58} ${y} Z`} fill={hz('#3A2618')} stroke={INK} strokeWidth={sw * 0.7} />
            : <g><rect x={x + w * 0.42} y={y - h * 0.34} width={w * 0.16} height={h * 0.34} fill={hz('#4A3020')} stroke={INK} strokeWidth={sw * 0.7} />
                <rect x={x + w * 0.39} y={y - h * 0.37} width={w * 0.22} height={h * 0.04} fill={hz('#D8CBB0')} /></g>}
        </g>
      ) : null}
      {/* a timber balcony on the upper floor */}
      {balcony && storeys === 2 && (
        <g>
          <rect x={x + w * 0.08} y={top + h * 0.47} width={w * 0.5} height={h * 0.035} fill={hz('#5A3A22')} stroke={INK} strokeWidth={sw * 0.5} />
          {Array.from({length: 6}).map((_, i) => <line key={i} x1={x + w * (0.1 + i * 0.09)} y1={top + h * 0.47} x2={x + w * (0.1 + i * 0.09)} y2={top + h * 0.36} stroke={hz('#5A3A22')} strokeWidth={sw * 0.6} />)}
          <line x1={x + w * 0.08} y1={top + h * 0.36} x2={x + w * 0.58} y2={top + h * 0.36} stroke={hz('#5A3A22')} strokeWidth={sw * 0.8} />
        </g>
      )}
      {/* an outside stair along the front */}
      {stair && (
        <path d={`M ${x + w * 0.62} ${y} L ${x + w * 0.98} ${y - h * 0.48} L ${x + w * 0.98} ${y} Z`} fill={hz(mix(wall, '#6A5040', 0.35))} stroke={INK} strokeWidth={sw * 0.6} />
      )}
      {/* eave shadow on the walls */}
      <rect x={x} y={top} width={w} height={Math.max(3, h * 0.07)} fill="#2A1A14" opacity={0.35} />
      {/* ROOF */}
      {roof === 'gable' ? (
        <g>
          {/* right roof plane, sunlit, tile rows running down the slope */}
          <path d={`M ${x + w / 2} ${top - gh} L ${x + w + 8} ${top + 2} L ${x + w + 8 + d} ${top + 2 - dy} L ${x + w / 2 + d} ${top - gh - dy} Z`} fill={rfLit} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          {Array.from({length: Math.max(3, Math.floor(d / 9))}).map((_, i) => {
            const f = (i + 0.5) / Math.max(3, Math.floor(d / 9));
            return <line key={i} x1={x + w / 2 + d * f} y1={top - gh - dy * f} x2={x + w + 8 + d * f} y2={top + 2 - dy * f} stroke={rf} strokeWidth={sw * 0.8} opacity={0.9} />;
          })}
          {/* the gable end: wall triangle + the edge of the tiles */}
          <path d={`M ${x} ${top} L ${x + w / 2} ${top - gh} L ${x + w} ${top} Z`} fill={front} stroke={INK} strokeWidth={sw * 0.6} />
          <path d={`M ${x - 8} ${top + 3} L ${x + w / 2} ${top - gh} L ${x + w + 8} ${top + 3}`} fill="none" stroke={rfDark} strokeWidth={Math.max(3, w * 0.05)} strokeLinejoin="round" />
          <path d={`M ${x - 8} ${top + 3} L ${x + w / 2} ${top - gh} L ${x + w + 8} ${top + 3}`} fill="none" stroke={INK} strokeWidth={sw * 0.5} strokeLinejoin="round" />
        </g>
      ) : (
        <g>
          {/* front roof plane (eave toward us), the ridge set back by the depth; right hip in the sun */}
          <path d={`M ${x - 8} ${top + 3} L ${x + w + 8} ${top + 3} L ${x + w + d * 0.5} ${top - gh * 0.9 - dy * 0.5} L ${x + d * 0.5} ${top - gh * 0.9 - dy * 0.5} Z`} fill={rf} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
          {Array.from({length: Math.max(4, Math.floor(w / 10))}).map((_, i) => {
            const f = (i + 0.5) / Math.max(4, Math.floor(w / 10));
            const ex = x - 8 + (w + 16) * f;
            return <g key={i}>
              <line x1={ex} y1={top + 3} x2={x + d * 0.5 + w * f} y2={top - gh * 0.9 - dy * 0.5} stroke={rfDark} strokeWidth={sw * 0.7} opacity={0.75} />
              <path d={`M ${ex - (w + 16) / Math.max(4, Math.floor(w / 10)) / 2} ${top + 3} q ${(w + 16) / Math.max(4, Math.floor(w / 10)) / 2} ${5 * (1 - haze)} ${(w + 16) / Math.max(4, Math.floor(w / 10))} 0`} fill="none" stroke={rfDark} strokeWidth={sw * 0.6} />
            </g>;
          })}
          <path d={`M ${x + w + 8} ${top + 3} L ${x + w + 8 + d} ${top + 3 - dy} L ${x + w + d * 0.5} ${top - gh * 0.9 - dy * 0.5} Z`} fill={rfLit} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

const Cypress: React.FC<{x: number; y: number; h: number; haze?: number; t: number; seed: number}> = ({x, y, h, haze = 0, t, seed}) => {
  const sway = Math.sin(t * 0.9 + seed) * h * 0.012;
  const w = h * 0.13;
  return (
    <g>
      <path d={`M ${x} ${y} Q ${x - w * 1.2} ${y - h * 0.45} ${x + sway} ${y - h} Q ${x + w * 1.2} ${y - h * 0.45} ${x} ${y} Z`} fill={mix('#1E3424', HAZE, haze)} stroke={INK} strokeWidth={2.5 * (1 - haze * 0.6)} />
      <path d={`M ${x + 2} ${y - h * 0.08} Q ${x + w * 1.0} ${y - h * 0.45} ${x + sway} ${y - h * 0.95}`} fill="none" stroke={mix('#4A6A3E', HAZE, haze)} strokeWidth={w * 0.5} opacity={0.6} />
    </g>
  );
};
const Olive: React.FC<{x: number; y: number; s: number; haze?: number; t: number; seed: number}> = ({x, y, s, haze = 0, t, seed}) => {
  const sw = Math.sin(t * 0.8 + seed) * 2 * s;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -4 0 Q -8 -30 -2 -46 M 2 0 Q 8 -26 14 -40" stroke={mix('#4A3A2A', HAZE, haze)} strokeWidth={6} fill="none" />
      {[[-18, -54, 26], [12, -60, 28], [-2, -76, 24], [24, -44, 18]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx + sw} cy={cy} r={r} fill={mix(i === 1 ? '#7A8A5A' : '#5A6A44', HAZE, haze)} stroke={INK} strokeWidth={2.5} />
      ))}
    </g>
  );
};

/* ------------------------------ a small fishing boat (side view) ------------------------------ */
const FishingBoat: React.FC<{x: number; y: number; s: number; t: number; seed: number; flip?: boolean; hull?: string; mast?: boolean; haze?: number}> = ({x, y, s, t, seed, flip = false, hull = '#6A4428', mast = true, haze = 0}) => {
  const bob = Math.sin(t * 1.3 + seed) * 3 * s, roll = Math.sin(t * 1.1 + seed * 2) * 2.2;
  const H = (c: string) => mix(c, HAZE, haze);
  const hullD = 'M -150 -34 Q -170 -44 -186 -84 Q -168 -58 -140 -48 L 140 -48 Q 172 -62 186 -96 Q 178 -50 150 -34 Q 130 6 60 14 L -70 14 Q -130 6 -150 -34 Z';
  return (
    <g transform={`translate(${x} ${y + bob}) rotate(${roll}) scale(${flip ? -s : s} ${s})`}>
      {/* reflection: the hull mirrored under the waterline, broken by ripples */}
      <g opacity={0.28} transform="scale(1 -0.55)">
        <path d={hullD} fill={H('#1A1410')} />
        {mast && <rect x={-8} y={-300} width={7} height={260} fill={H('#1A1410')} />}
      </g>
      {[0, 1, 2].map((i) => <path key={i} d={`M ${-170 + i * 30} ${14 + i * 14} q 60 ${-6 + Math.sin(t * 2 + i) * 3} 120 0 t 120 0`} stroke="#7A9ABA" strokeWidth={3} fill="none" opacity={0.35} />)}
      {/* mast + furled sail on its yard + stays */}
      {mast && (
        <g>
          <line x1={-150} y1={-48} x2={-2} y2={-300} stroke={H('#3A2A1C')} strokeWidth={2.5} />
          <line x1={150} y1={-48} x2={-2} y2={-300} stroke={H('#3A2A1C')} strokeWidth={2.5} />
          <rect x={-8} y={-304} width={12} height={262} fill={H('#7A5230')} stroke={INK} strokeWidth={3.5} />
          <path d="M -96 -262 Q -2 -274 92 -262" stroke={H('#7A5230')} strokeWidth={9} fill="none" strokeLinecap="round" />
          <path d="M -90 -258 Q -40 -236 -2 -250 Q 40 -236 88 -258 Q 40 -246 -2 -258 Q -40 -246 -90 -258 Z" fill={H('#E2D6BC')} stroke={INK} strokeWidth={3} />
          {[-60, -20, 20, 60].map((g) => <line key={g} x1={g} y1={-262} x2={g + 2} y2={-248} stroke={INK} strokeWidth={2} />)}
        </g>
      )}
      {/* steering oar at the stern */}
      <path d="M 120 -70 L 132 -74 L 176 40 Q 180 60 168 62 Q 156 58 160 40 Z" fill={H('#8A5A30')} stroke={INK} strokeWidth={3.5} />
      {/* hull: planks, a wale, the painted eye, the oars shipped along the rail */}
      <path d={hullD} fill={H(hull)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -146 -40 Q 0 -30 146 -40" stroke={H('#3A2414')} strokeWidth={7} fill="none" />
      {[-16, -2, 10].map((py) => <path key={py} d={`M ${-150 + (py + 16) * 1.2} ${py - 10} Q 0 ${py + 2} ${148 - (py + 16) * 1.4} ${py - 12}`} stroke={H('#4A2E18')} strokeWidth={2.5} fill="none" opacity={0.8} />)}
      <path d="M -140 -50 Q 0 -44 140 -50" stroke={H('#2E6A8A')} strokeWidth={5} fill="none" />
      <ellipse cx={-130} cy={-28} rx={11} ry={7} fill="#F2E6C8" stroke={INK} strokeWidth={2.5} /><circle cx={-132} cy={-28} r={3.6} fill={INK} />
      <line x1={-110} y1={-56} x2={90} y2={-64} stroke={H('#9A6A3A')} strokeWidth={5} strokeLinecap="round" />
      <path d="M 40 -52 Q 70 -72 100 -52 Z" fill={H('#8A8270')} stroke={INK} strokeWidth={2.5} />
      {/* waterline: the lower hull hidden in the water, a thin foam line */}
      <path d={`M -200 6 Q -100 ${2 + Math.sin(t * 2.2 + seed) * 3} 0 6 T 200 6 L 200 40 L -200 40 Z`} fill="#2E4466" opacity={0.92} />
      <path d={`M -170 6 Q -100 ${2 + Math.sin(t * 2.2 + seed) * 3} 0 6 T 170 6`} stroke="#E8F0F4" strokeWidth={4} fill="none" opacity={0.75} strokeLinecap="round" />
    </g>
  );
};

/* ------------------------------ the sea ------------------------------ */
const Sea: React.FC<{t: number; top: number; bottom: number}> = ({t, top, bottom}) => {
  const rows = 22;
  return (
    <g>
      <defs>
        <linearGradient id="myraSea2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E8B490" /><stop offset="0.08" stopColor="#B88E92" /><stop offset="0.3" stopColor="#6A7898" />
          <stop offset="0.7" stopColor="#3A5478" /><stop offset="1" stopColor="#25395C" />
        </linearGradient>
        <radialGradient id="myraGlit" cx="0.5" cy="0" r="1">
          <stop offset="0" stopColor="#FFE0A8" stopOpacity="0.75" /><stop offset="1" stopColor="#FFE0A8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={-400} y={top} width={1880} height={bottom - top} fill="url(#myraSea2)" />
      {/* the glitter path under the sun: a soft wedge + dancing sparkles, wider toward us */}
      <path d={`M ${SUN.x - 18} ${top} L ${SUN.x + 18} ${top} L ${SUN.x + 150} ${bottom} L ${SUN.x - 150} ${bottom} Z`} fill="url(#myraGlit)" opacity={0.55} />
      {Array.from({length: rows}).map((_, r) => {
        const f = (r + 0.5) / rows, y = top + (bottom - top) * f * f;
        const len = 10 + f * 70, gap = 26 + f * 130, drift = (t * (6 + f * 26)) % gap;
        const n = Math.ceil(1900 / gap) + 2;
        return (
          <g key={r}>
            {Array.from({length: n}).map((_, i) => {
              const x = -420 + i * gap + drift + rnd(r * 31 + i) * gap * 0.6;
              const dSun = Math.abs(x - SUN.x) / (22 + f * 140);
              const glint = dSun < 1 ? (1 - dSun) * (0.5 + 0.5 * Math.sin(t * 7 + i * 1.7 + r)) : 0;
              return (
                <g key={i}>
                  <path d={`M ${x} ${y} q ${len / 2} ${-2 - f * 4} ${len} 0`} stroke={glint > 0.15 ? '#FFF0C8' : mix('#9AB0D0', '#F0C8A0', 1 - f * 1.6)} strokeWidth={1.5 + f * 3.2 + glint * 2} fill="none"
                    opacity={glint > 0.15 ? 0.5 + 0.5 * glint : 0.22 + 0.25 * (1 - f)} strokeLinecap="round" />
                  {f > 0.35 && <path d={`M ${x + len * 0.1} ${y + 3 + f * 5} q ${len * 0.4} ${2 + f * 3} ${len * 0.8} 0`} stroke="#1A2C48" strokeWidth={1 + f * 2.5} fill="none" opacity={0.25} strokeLinecap="round" />}
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/* ------------------------------ the whole set ------------------------------ */
export const MyraTown: React.FC<{t: number; dusk?: number}> = ({t, dusk = 1}) => {
  const QY = 1560;   // the quay's water edge
  // the town: 4 terraces up the hill (back → front), each a row of houses
  const terraces = [
    {y: 1040, s: 0.5, haze: 0.42, x0: -380, x1: 340},
    {y: 1160, s: 0.66, haze: 0.3, x0: -390, x1: 400},
    {y: 1300, s: 0.84, haze: 0.16, x0: -400, x1: 460},
    {y: 1470, s: 1.0, haze: 0.04, x0: -420, x1: 500},
  ];
  const walls = ['#EADCC4', '#E6CFA6', '#E8C8B4', '#DCC8A4', '#F0E4CC', '#D8B48A'];
  return (
    <g>
      <defs>
        <linearGradient id="myraSky2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2E3462" /><stop offset="0.35" stopColor="#6A4A78" /><stop offset="0.6" stopColor="#C87868" />
          <stop offset="0.8" stopColor="#F0A870" /><stop offset="0.92" stopColor="#F8C890" />
        </linearGradient>
        <radialGradient id="myraSun" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFF2C8" /><stop offset="0.12" stopColor="#FFE0A0" stopOpacity="0.95" /><stop offset="1" stopColor="#FFB070" stopOpacity="0" /></radialGradient>
      </defs>
      <rect x={-400} y={-400} width={1880} height={HORIZON + 400} fill="url(#myraSky2)" />
      <circle cx={SUN.x} cy={SUN.y} r={340} fill="url(#myraSun)" opacity={0.85} />
      <circle cx={SUN.x} cy={SUN.y} r={44} fill="#FFF4D2" />
      {/* long sunset clouds: lavender tops, glowing peach undersides */}
      {[[200, 640, 1.2], [760, 760, 1.0], [-120, 800, 0.8], [980, 560, 0.9]].map(([cx, cy, s], i) => (
        <g key={i} transform={`translate(${cx + Math.sin(t * 0.05 + i) * 6} ${cy}) scale(${s})`}>
          <path d="M -260 0 Q -230 -34 -150 -30 Q -110 -64 -30 -54 Q 30 -84 100 -50 Q 190 -60 240 -20 Q 290 -6 260 8 Z" fill="#8A6A8E" opacity={0.85} />
          <path d="M -250 4 Q -60 -10 260 8 Q 120 22 -40 20 Q -180 20 -250 4 Z" fill="#F6B88A" opacity={0.9} />
        </g>
      ))}
      {/* far headland across the bay (right) */}
      <path d={`M 560 ${HORIZON} Q 760 1040 900 1046 Q 1060 1020 1200 1050 Q 1340 1036 1480 1056 L 1480 ${HORIZON} Z`} fill="#A0788A" opacity={0.75} />
      {/* the Lycian mountains behind the town: smooth limestone massifs, warm lit right faces, violet shadow sides */}
      <path d="M -400 690 Q -260 640 -120 650 Q -40 600 60 608 Q 120 612 170 650 Q 220 640 270 668 Q 320 690 350 700 Q 400 730 430 790 Q 470 860 510 940 Q 540 1010 560 1080 L -400 1080 Z" fill="#9A7488" />
      {[[-300, 700], [-160, 690], [20, 660], [200, 700], [330, 740], [420, 830]].map(([sx, sy], i) => <path key={i} d={`M ${sx} ${sy} q 40 ${30 + i * 4} 30 ${90 + i * 8}`} stroke="#C89098" strokeWidth={5} fill="none" opacity={0.45} />)}
      {Array.from({length: 26}).map((_, i) => <circle key={i} cx={-380 + rnd(i + 40) * 900} cy={720 + rnd(i + 70) * 280} r={4 + rnd(i) * 6} fill="#6A5A62" opacity={0.5} />)}
      <path d="M 60 608 Q 120 612 170 650 Q 220 640 270 668 Q 320 690 350 700 Q 400 730 430 790 Q 470 860 510 940 Q 440 840 380 770 Q 320 720 250 700 Q 190 690 150 680 Q 110 640 60 608 Z" fill="#E0A898" opacity={0.6} />
      {/* the cliff with the rock-cut Lycian tombs (temple fronts) and the theatre in the hill */}
      <path d="M -400 1080 Q -300 900 -180 880 Q -60 860 60 900 Q 180 930 300 1000 Q 400 1060 470 1120 L -400 1120 Z" fill="#A88470" />
      {[[-250, 930, 1], [-170, 950, 0.9], [-30, 910, 1.1], [60, 935, 0.8]].map(([tx, ty, ts], i) => (
        <g key={i} transform={`translate(${tx} ${ty}) scale(${ts})`}>
          <rect x={-26} y={0} width={52} height={54} fill="#8A6A5E" stroke={INK} strokeWidth={2.5} />
          <path d="M -32 0 L 0 -18 L 32 0 Z" fill="#B48C7A" stroke={INK} strokeWidth={2.5} />
          <rect x={-18} y={4} width={4} height={50} fill="#6A5048" /><rect x={14} y={4} width={4} height={50} fill="#6A5048" />
          <rect x={-8} y={20} width={16} height={34} fill="#2A1C18" />
        </g>
      ))}
      <g opacity={0.9}>
        <path d="M 120 1010 A 170 62 0 0 1 440 1010 L 440 1030 L 120 1030 Z" fill="#C8A48A" stroke={INK} strokeWidth={2.5} />
        {[0, 1, 2, 3, 4].map((r) => <path key={r} d={`M ${130 + r * 12} ${1008 - r * 9} A ${158 - r * 12} ${56 - r * 7} 0 0 1 ${430 - r * 12} ${1008 - r * 9}`} fill="none" stroke="#8A6A58" strokeWidth={2} />)}
        <rect x={150} y={1012} width={260} height={18} fill="#B49070" stroke={INK} strokeWidth={2} />
      </g>
      {/* the sea, from the horizon to the quay */}
      <Sea t={t} top={HORIZON} bottom={QY + 20} />
      {/* a merchant ship far out (square sail) */}
      <Ship x={930 + t * 3} y={1100} s={0.11} t={t} rock={Math.sin(t * 1.2) * 1.2} water={1102} waterColor="#9A8EA0" />
      {/* the hillside the town stands on, falling to the shore at the right */}
      <path d="M -420 1000 L 360 1010 Q 430 1060 470 1150 Q 520 1260 560 1380 Q 600 1480 640 1560 L -420 1560 Z" fill="#A08060" stroke={INK} strokeWidth={3} />
      {Array.from({length: 20}).map((_, i) => { const cy = 1060 + rnd(i + 9) * 480; return <circle key={i} cx={360 + (cy - 1010) / 550 * 270 - 24 - rnd(i + 3) * 120} cy={cy} r={5 + rnd(i) * 9} fill="#5A6A44" stroke={INK} strokeWidth={1.5} opacity={0.85} />; })}
      {/* the town: terraces up the hill, back to front; a retaining wall under each row */}
      {terraces.map((tr, r) => {
        const houses: React.ReactNode[] = [];
        let x = tr.x0 + rnd(r * 9) * 30;
        let i = 0;
        while (x < tr.x1) {
          const n = r * 20 + i;
          const w = (110 + rnd(n) * 60) * tr.s, h = (120 + rnd(n + 3) * 50) * tr.s, d = (40 + rnd(n + 5) * 30) * tr.s;
          const storeys = rnd(n + 8) > 0.25 ? 2 : 1;
          houses.push(<House key={i} x={x} y={tr.y - rnd(n + 11) * 10 * tr.s} w={w} h={storeys === 1 ? h * 0.65 : h} d={d} wall={walls[(n * 7) % walls.length]}
            roof={rnd(n + 13) > 0.5 ? 'gable' : 'eave'} haze={tr.haze} seed={n} lit={dusk} storeys={storeys as 1 | 2}
            balcony={rnd(n + 17) > 0.62} stair={rnd(n + 19) > 0.75} door={rnd(n + 21) > 0.5 ? 'arch' : 'lintel'} />);
          if (rnd(n + 23) > 0.7) houses.push(<Cypress key={`c${i}`} x={x + w + d * 0.5} y={tr.y + 2} h={(150 + rnd(n) * 60) * tr.s} haze={tr.haze} t={t} seed={n} />);
          x += w + d + (6 + rnd(n + 27) * 26) * tr.s;
          i++;
        }
        return (
          <g key={r}>
            {/* the terrace ground behind the houses */}
            <path d={`M -420 ${tr.y - 30 * tr.s} L ${tr.x1 + 40} ${tr.y - 30 * tr.s} L ${tr.x1 + 70} ${tr.y + 4} L -420 ${tr.y + 4} Z`} fill={mix('#B08A62', HAZE, tr.haze)} />
            {houses}
            {/* retaining wall of squared stone + steps */}
            <rect x={-420} y={tr.y} width={tr.x1 + 490} height={46 * tr.s} fill={mix('#A48A6A', HAZE, tr.haze)} stroke={INK} strokeWidth={2.5 * (1 - tr.haze * 0.5)} />
            {tr.haze < 0.35 && <TexRect x={-420} y={tr.y} w={tr.x1 + 490} h={46 * tr.s} name="stone_ashlar" s={0.4 * tr.s} blend="multiply" o={0.55} />}
            <rect x={-420} y={tr.y} width={tr.x1 + 490} height={5 * tr.s} fill={mix('#D8C8A8', HAZE, tr.haze)} />
            <g>{Array.from({length: 5}).map((_, k) => <rect key={k} x={tr.x1 - 20 * tr.s - k * 8 * tr.s} y={tr.y + k * 9 * tr.s} width={60 * tr.s} height={9 * tr.s} fill={mix('#C8B494', HAZE, tr.haze)} stroke={INK} strokeWidth={1.5} />)}</g>
            {r >= 1 && <Olive x={tr.x1 + 30} y={tr.y - 4} s={0.8 * tr.s} haze={tr.haze} t={t} seed={r} />}
          </g>
        );
      })}
      {/* the shore under the town meeting the water */}
      <path d={`M -420 1516 L 520 1516 Q 560 1530 600 ${QY} L -420 ${QY} Z`} fill="#8A7058" />
      {/* a fishing boat rowing out mid-bay, and one moored at the quay */}
      <FishingBoat x={880 + Math.sin(t * 0.2) * 10} y={1300} s={0.48} t={t} seed={3} hull="#5A3E2A" haze={0.12} />
      <FishingBoat x={980} y={1528} s={0.95} t={t} seed={7} flip hull="#6A4428" />
      {/* foam lapping along the quay coping */}
      <path d={`M -420 ${QY + 2} ${Array.from({length: 24}).map((_, i) => `Q ${-400 + i * 80 + 20} ${QY - 6 + Math.sin(t * 2.4 + i) * 3} ${-400 + i * 80 + 40} ${QY + 2}`).join(' ')}`} stroke="#E8F0F4" strokeWidth={5} fill="none" opacity={0.55} />
      {/* the QUAY: coping blocks at the edge, big limestone paving in perspective */}
      <rect x={-420} y={QY} width={1900} height={900} fill="#9A7A58" />
      <TexRect x={-420} y={QY} w={1900} h={900} name="flagstone" s={1.1} blend="multiply" o={0.45} />
      <linearGradient id="quayLight" x1="1" y1="0" x2="0" y2="0.6"><stop offset="0" stopColor="#FFC890" stopOpacity="0.35" /><stop offset="1" stopColor="#FFC890" stopOpacity="0" /></linearGradient>
      <rect x={-420} y={QY} width={1900} height={900} fill="url(#quayLight)" />
      <rect x={-420} y={QY} width={1900} height={30} fill="#C8A880" stroke={INK} strokeWidth={4} />
      {Array.from({length: 16}).map((_, i) => <line key={i} x1={-400 + i * 120 + (i % 2) * 30} y1={QY} x2={-400 + i * 120 + (i % 2) * 30} y2={QY + 30} stroke={INK} strokeWidth={3} />)}
      <rect x={-420} y={QY + 30} width={1900} height={10} fill="#3A2A1A" opacity={0.4} />
      {/* paving joints: rows wider apart toward us, side joints converging on the vanishing point */}
      {Array.from({length: 7}).map((_, i) => {
        const y = QY + 40 + Math.pow((i + 1) / 7, 1.6) * 820;
        return <line key={i} x1={-420} y1={y} x2={1480} y2={y} stroke="#4A3626" strokeWidth={2 + i * 0.6} opacity={0.6} />;
      })}
      {Array.from({length: 17}).map((_, i) => {
        const bx = -1200 + i * 200;
        return <line key={i} x1={540 + (bx - 540) * 0.08} y1={QY + 40} x2={bx} y2={QY + 900} stroke="#4A3626" strokeWidth={2.5} opacity={0.45} />;
      })}
      {/* a stone bollard with the mooring rope to the boat */}
      <g transform={`translate(880 ${QY + 70})`}>
        <path d="M -20 0 L -16 -54 Q 0 -66 16 -54 L 20 0 Z" fill="#B8A07C" stroke={INK} strokeWidth={4} />
        <ellipse cx={0} cy={2} rx={26} ry={8} fill="#000" opacity={0.3} />
        <path d="M -16 -40 Q 0 -32 16 -40" stroke="#8A6A3A" strokeWidth={6} fill="none" />
        <path d={`M 12 -38 Q 60 -20 ${100 + Math.sin(t * 1.3 + 7) * 2} ${-104}`} stroke="#8A6A3A" strokeWidth={4} fill="none" />
      </g>
      {/* quay goods: amphorae leaning together, a coil of rope, a fishing net with cork floats (clear of the bishop) */}
      <g transform={`translate(360 ${QY + 250})`}>
        <ellipse cx={30} cy={4} rx={110} ry={16} fill="#000" opacity={0.3} />
        {[[-40, -6], [10, 8], [60, -10]].map(([ax, rot], i) => (
          <g key={i} transform={`translate(${ax} 0) rotate(${rot})`}>
            <path d="M -10 -130 L 10 -130 L 9 -116 Q 34 -96 30 -40 Q 24 -8 0 4 Q -24 -8 -30 -40 Q -34 -96 -9 -116 Z" fill={['#B5683A', '#A85E34', '#C07040'][i]} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d="M -9 -118 Q -30 -116 -24 -92 M 9 -118 Q 30 -116 24 -92" fill="none" stroke={INK} strokeWidth={3.5} />
            <path d="M 12 -90 Q 22 -60 16 -30" stroke="#E8A870" strokeWidth={5} fill="none" opacity={0.6} />
          </g>
        ))}
      </g>
      <g transform={`translate(520 ${QY + 430})`}>
        <ellipse cx={0} cy={6} rx={70} ry={18} fill="#000" opacity={0.3} />
        {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={0} cy={-k * 6} rx={60 - k * 10} ry={16 - k * 2} fill="none" stroke="#A88454" strokeWidth={9} />)}
        {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={0} cy={-k * 6} rx={60 - k * 10} ry={16 - k * 2} fill="none" stroke={INK} strokeWidth={1.5} opacity={0.6} />)}
      </g>
      <g transform={`translate(260 ${QY + 520})`}>
        <path d="M -150 0 Q -120 -60 -30 -56 Q 60 -70 120 -20 Q 140 0 120 10 L -140 10 Z" fill="#6A6248" stroke={INK} strokeWidth={4} />
        {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${-130 + i * 30} 8 L ${-110 + i * 26} -52`} stroke="#3A3424" strokeWidth={2} />)}
        {Array.from({length: 6}).map((_, i) => <path key={i} d={`M -140 ${-6 - i * 9} Q 0 ${-22 - i * 9} 124 ${-4 - i * 6}`} stroke="#3A3424" strokeWidth={2} fill="none" />)}
        {[-90, -30, 30, 90].map((cx, i) => <ellipse key={i} cx={cx} cy={-40 - (i % 2) * 10} rx={11} ry={7} fill="#C89A5A" stroke={INK} strokeWidth={2.5} />)}
      </g>
    </g>
  );
};
