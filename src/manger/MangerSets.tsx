import React from 'react';
import {random} from 'remotion';
import {geoOrthographic, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land110 from 'world-atlas/land-110m.json';
import {uidOf} from '../props/Nature';
import {Look} from '../characters/Person';
import {Flame} from '../moral/MoralProps';
import {TexPath} from '../components/Tex';

/* "Who ran the universe when Jesus was a baby?" (manger) — sets, props and the two new characters.
   Night palette: deep indigo sky, cool blue-grey hills, ONE warm light (the cave / the lamp) + the star of Bethlehem.
   Orthodox rules: no halo, no disc or ring behind any holy head; divine light = a broad bloom behind the whole figure + rays. */
export const INK = '#1B1611';
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const p01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const eo = (u: number) => 1 - Math.pow(1 - cl(u), 3);
export const eio = (u: number) => {
  const x = cl(u);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const sm = (u: number) => {
  const x = cl(u);
  return x * x * (3 - 2 * x);
};

/* ===================================== THE THEOTOKOS (Person look) ===================================== */
/** The Theotokos as in her icons: deep red-maroon maphorion over a deep blue dress, gold-trimmed edge, three stars
    (forehead + both shoulders, drawn with <MaphorionStars>). No halo. Gentle, dignified face. */
export const THEOTOKOS: Look = {
  skin: '#E2B488', skinShade: '#C6956A', robe: '#1F3A6A', robeShade: '#142A4E', sleeves: 'normal', sleeveColor: '#1F3A6A',
  head: 'none', hairStyle: 'none', beard: 'none', hair: '#2A1A12',
  face: {eyeScale: 1.0, brow: 0.85, nose: 'button', smile: 0.45, long: 1.05},
};
const MAPH = '#7A1F2A', MAPH_SH = '#58141D', TRIM = '#D8A93A';
/** Same body/head motion the Person rig applies (breathing bob, weight sway, head tilt) so the cloth stays on her. */
const rigMotion = (t: number, seed: number, tilt = 0) => {
  const breath = Math.sin((t + seed) * 2 * Math.PI / 3.6);
  return {bob: breath * 2.5, sway: Math.sin(t * 0.35 + seed * 1.7) * 0.7, head: Math.sin(t * 0.27 + seed * 2.3) * 1.6 + tilt, breath};
};
/** The maphorion (her veil-cloak) as in the icons: one cloth over the head framing the face, falling over the shoulders and
    upper arms, gold-trimmed edge, three gold stars (forehead + shoulders). `part`: 'back' = the cloth behind her (draw BEFORE
    the <Person>), 'front' = over her (draw AFTER). Same x/y/scale/flip/t/seed/tilt as the <Person>. */
export const Maphorion: React.FC<{part: 'back' | 'front'; x: number; y: number; scale: number; flip?: boolean; t: number; seed: number; tilt?: number}> = ({part, x, y, scale, flip, t, seed, tilt = 0}) => {
  const m = rigMotion(t, seed, tilt);
  const headG = `rotate(${m.head} 0 -430) translate(0 ${-m.breath * 2})`;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g transform={`translate(0 ${m.bob}) rotate(${m.sway})`}>
        {part === 'back' ? (
          <g>
            <path d="M 0 -748 C 160 -744 176 -600 170 -520 C 166 -450 196 -400 214 -330 L 236 -120 Q 0 -96 -236 -120 L -214 -330 C -196 -400 -166 -450 -170 -520 C -176 -600 -160 -744 0 -748 Z" fill={MAPH_SH} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            <path d="M 150 -380 Q 190 -260 200 -130 M -150 -380 Q -190 -260 -200 -130" stroke="#3E0C14" strokeWidth={6} fill="none" opacity={0.6} />
          </g>
        ) : (
          <g>
            {/* over the shoulders and upper arms; open at the chest to show the blue dress */}
            {[-1, 1].map((sd) => (
              <path key={sd} transform={`scale(${sd} 1)`} d="M -110 -474 C -170 -456 -194 -424 -200 -380 L -206 -262 C -172 -240 -130 -254 -100 -284 C -72 -314 -46 -356 -34 -420 Q -64 -452 -110 -474 Z"
                fill={MAPH} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
            ))}
            <path d="M -206 -262 C -172 -240 -130 -254 -100 -284 C -72 -314 -46 -356 -34 -420 M 206 -262 C 172 -240 130 -254 100 -284 C 72 -314 46 -356 34 -420" stroke={TRIM} strokeWidth={7} fill="none" />
            <path d="M -150 -440 Q -176 -360 -170 -280 M 150 -440 Q 176 -360 170 -280" stroke={MAPH_SH} strokeWidth={6} fill="none" opacity={0.8} />
            <GoldStar x={-150} y={-392} r={17} />
            <GoldStar x={150} y={-392} r={17} />
            {/* over the head, framing the face */}
            <g transform={headG}>
              <path fill={MAPH} stroke={INK} strokeWidth={8} strokeLinejoin="round"
                d="M -118 -404 C -142 -452 -154 -500 -152 -580 C -150 -680 -96 -746 0 -746 C 96 -746 150 -680 152 -580 C 154 -500 142 -452 118 -404 L 100 -404 C 104 -470 104 -520 100 -574 C 98 -640 62 -680 0 -680 C -62 -680 -98 -640 -100 -574 C -104 -520 -104 -470 -100 -404 Z" />
              <path d="M 100 -404 C 104 -470 104 -520 100 -574 C 98 -640 62 -680 0 -680 C -62 -680 -98 -640 -100 -574 C -104 -520 -104 -470 -100 -404" stroke={TRIM} strokeWidth={6} fill="none" />
              <path d="M 0 -676 C 58 -676 92 -640 96 -598" stroke="#2A4A80" strokeWidth={8} fill="none" opacity={0.85} />
              <path d="M 0 -676 C -58 -676 -92 -640 -96 -598" stroke="#2A4A80" strokeWidth={8} fill="none" opacity={0.85} />
              <path d="M 120 -690 Q 148 -600 136 -470" stroke={MAPH_SH} strokeWidth={10} fill="none" opacity={0.7} />
              <GoldStar x={0} y={-710} r={15} />
            </g>
          </g>
        )}
      </g>
    </g>
  );
};
/** Small 8-point gold star (the stars on the maphorion). */
export const GoldStar: React.FC<{x: number; y: number; r: number; o?: number}> = ({x, y, r, o = 1}) => {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const rr = i % 2 ? r * 0.42 : i % 4 === 0 ? r : r * 0.72;
    pts.push(`${(x + Math.cos(a) * rr).toFixed(1)},${(y + Math.sin(a) * rr).toFixed(1)}`);
  }
  return <polygon points={pts.join(' ')} fill="#F2C94C" stroke="#7A5A10" strokeWidth={r * 0.14} strokeLinejoin="round" opacity={o} />;
};
/* ===================================== THE INFANT CHRIST (swaddled) ===================================== */
type InfantProps = {x: number; y: number; s?: number; rot?: number; t: number; eyes?: number /* 1 open … 0 closed */; lookX?: number; lookY?: number;
  hand?: number /* 0 tucked … 1 out of the swaddling */; grip?: number /* 0 open … 1 curled */; glow?: number; seed?: number;
  wide?: number /* 0 … 1: softly raised brows + wide-open eyes (innocent wonder, e.g. thumbnails) */; innerUp?: number /* lift the inner brow ends (open, trusting look) */};
/** The newborn Christ wrapped in swaddling bands as in the Nativity icon: head to the left, cream linen with crossed bands,
    a soft hood of cloth behind the head, dark hair. Breathes, blinks; one tiny hand can come out (`hand`) and curl (`grip`).
    `glow` = a broad warm bloom behind the WHOLE bundle (never a ring at the head). */
export const Infant: React.FC<InfantProps> = ({x, y, s = 1, rot = 0, t, eyes = 1, lookX = 0, lookY = 0, hand = 0, grip = 0, glow = 0, seed = 3, wide = 0, innerUp = 0}) => {
  const id = uidOf();
  const br = 1 + 0.014 * Math.sin((t + seed) * 2 * Math.PI / 2.2); // a baby breathes faster than an adult
  const period = 3.4 + (seed % 3) * 0.5;
  const bt = ((t + seed * 0.7) % period);
  const blink = bt < 0.16 ? Math.sin((bt / 0.16) * Math.PI) : 0;
  const open = cl(eyes * (1 - blink));
  const hx = -82, hy = -40; // where the hand comes out (chest, upper edge)
  const handUp = eo(hand);
  const curl = cl(grip);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFE6A8" stopOpacity={0.5} /><stop offset="0.45" stopColor="#FFC970" stopOpacity={0.28} /><stop offset="1" stopColor="#FFB050" stopOpacity={0} /></radialGradient>
        <clipPath id={`${id}c`}><path d="M -120 -52 Q -40 -68 80 -56 Q 172 -46 184 0 Q 174 48 80 54 Q -40 64 -120 52 Q -140 0 -120 -52 Z" /></clipPath>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FBF5E8" /><stop offset="0.6" stopColor="#EFE4CC" /><stop offset="1" stopColor="#D6C6A2" /></linearGradient>
      </defs>
      {glow > 0 && <ellipse cx={10} cy={30} rx={430 * (0.9 + 0.1 * glow)} ry={300 * (0.9 + 0.1 * glow)} fill={`url(#${id}g)`} opacity={glow} />}
      <ellipse cx={20} cy={60} rx={200} ry={20} fill="#000" opacity={0.28} />
      {/* hood of linen behind the head */}
      <ellipse cx={-150} cy={-2} rx={72} ry={68} fill="#E6D9BC" stroke={INK} strokeWidth={6} />
      <g transform={`translate(30 0) scale(${br} ${br}) translate(-30 0)`}>
        <path d="M -120 -52 Q -40 -68 80 -56 Q 172 -46 184 0 Q 174 48 80 54 Q -40 64 -120 52 Q -140 0 -120 -52 Z" fill={`url(#${id}l)`} />
        <g clipPath={`url(#${id}c)`}>
          {[-70, -14, 42, 98, 150].map((bx, k) => (
            <g key={k} stroke="#CDBB94" strokeWidth={9} strokeLinecap="round">
              <line x1={bx - 26} y1={-62} x2={bx + 26} y2={62} />
              <line x1={bx + 26} y1={-62} x2={bx - 26} y2={62} />
            </g>
          ))}
          {[-70, -14, 42, 98, 150].map((bx, k) => <line key={'h' + k} x1={bx - 26} y1={-62} x2={bx + 26} y2={62} stroke="#FFFBF0" strokeWidth={2.5} opacity={0.7} />)}
          <path d="M -130 30 Q 30 70 190 20 L 190 70 L -130 70 Z" fill="#000" opacity={0.1} />
        </g>
        <path d="M -120 -52 Q -40 -68 80 -56 Q 172 -46 184 0 Q 174 48 80 54 Q -40 64 -120 52 Q -140 0 -120 -52 Z" fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* the tiny hand */}
        {hand > 0.01 && (
          <g transform={`translate(${hx} ${hy - 14 * handUp})`}>
            <path d="M -20 8 Q 0 -4 20 8" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <g transform={`translate(0 ${-10 - 6 * handUp}) scale(${0.6 + 0.4 * handUp})`}>
              <BabyHand curl={curl} />
            </g>
          </g>
        )}
      </g>
      {/* head */}
      <g transform="translate(-150 -4)">
        <circle cx={0} cy={0} r={50} fill="#EDC29C" stroke={INK} strokeWidth={6} />
        <path d="M 30 -38 Q 58 0 30 40 Q 46 0 30 -38 Z" fill="#D6A47C" opacity={0.6} />
        <path d="M -47 -14 Q -44 -50 -6 -52 Q 34 -52 46 -18 Q 26 -36 0 -36 Q -26 -36 -47 -14 Z" fill="#3A2416" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M -8 -36 Q -2 -28 6 -36" fill="none" stroke="#3A2416" strokeWidth={5} strokeLinecap="round" />
        <circle cx={-26} cy={14} r={10} fill="#EE9C88" opacity={0.35} />
        <circle cx={26} cy={14} r={10} fill="#EE9C88" opacity={0.35} />
        <path d={`M -24 ${-16 - 4 * wide} Q -17 ${-21 - 5 * wide} -10 ${-18 - 3 * wide - 5 * innerUp}`} fill="none" stroke="#9A6A46" strokeWidth={2.6} strokeLinecap="round" />
        <path d={`M 10 ${-18 - 3 * wide - 5 * innerUp} Q 17 ${-21 - 5 * wide} 24 ${-16 - 4 * wide}`} fill="none" stroke="#9A6A46" strokeWidth={2.6} strokeLinecap="round" />
        {[-17, 17].map((ex) => (
          <g key={ex}>
            {open > 0.15 ? (
              <g>
                <ellipse cx={ex + lookX * 2.5} cy={-2 + lookY * 2} rx={7.2 + 0.6 * wide} ry={(8.8 + 1.2 * wide) * open} fill="#2A1A12" />
                <circle cx={ex + 2 + lookX * 2.5} cy={-4.5 + lookY * 2} r={2.6 * open} fill="#fff" />
                {wide < 0.5 && <path d={`M ${ex - 8} ${-7 + (1 - open) * 6} Q ${ex} ${-11 + (1 - open) * 8} ${ex + 8} ${-7 + (1 - open) * 6}`} fill="none" stroke={INK} strokeWidth={2.2} strokeLinecap="round" />}
                {wide >= 0.5 && <path d={`M ${ex - 7} -14 Q ${ex} -18 ${ex + 7} -14`} fill="none" stroke="#6A4A34" strokeWidth={1.6} strokeLinecap="round" opacity={0.55} />}
              </g>
            ) : (
              <path d={`M ${ex - 7} -1 Q ${ex} 4 ${ex + 7} -1`} fill="none" stroke={INK} strokeWidth={2.6} strokeLinecap="round" />
            )}
          </g>
        ))}
        <path d="M -3 8 Q 0 11 3 8" fill="none" stroke="#B07850" strokeWidth={2.4} strokeLinecap="round" />
        <path d="M -6 22 Q 0 25 6 22" fill="none" stroke="#8A4A3A" strokeWidth={2.6} strokeLinecap="round" />
      </g>
    </g>
  );
};
/** A newborn's hand (palm toward the viewer), about a third of the baby's head wide. `curl` 0 open … 1 closed. */
export const BabyHand: React.FC<{curl: number; skin?: string}> = ({curl, skin = '#EDC29C'}) => {
  const fingers = [-9, -3, 3, 9];
  return (
    <g>
      {fingers.map((fx, i) => {
        const len = 11 - Math.abs(fx) * 0.25 - (i === 3 ? 1.5 : 0);
        const L = len * (1 - 0.55 * curl);
        return <line key={i} x1={fx * 0.9} y1={-4} x2={fx * (1 + 0.15 * (1 - curl))} y2={-4 - L} stroke={INK} strokeWidth={6.2} strokeLinecap="round" />;
      })}
      {fingers.map((fx, i) => {
        const len = 11 - Math.abs(fx) * 0.25 - (i === 3 ? 1.5 : 0);
        const L = len * (1 - 0.55 * curl);
        return <line key={'f' + i} x1={fx * 0.9} y1={-4} x2={fx * (1 + 0.15 * (1 - curl))} y2={-4 - L} stroke={skin} strokeWidth={3.6} strokeLinecap="round" />;
      })}
      <ellipse cx={0} cy={2} rx={12} ry={10} fill={skin} stroke={INK} strokeWidth={3} />
      <path d={`M -11 2 Q -19 ${-4 + 4 * curl} ${-15 + 8 * curl} ${-10 + 6 * curl}`} fill="none" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <path d={`M -11 2 Q -19 ${-4 + 4 * curl} ${-15 + 8 * curl} ${-10 + 6 * curl}`} fill="none" stroke={skin} strokeWidth={3.4} strokeLinecap="round" />
    </g>
  );
};

/* ===================================== SKY ===================================== */
export const NightSky: React.FC<{y0?: number; y1?: number; warm?: number}> = ({y0 = -400, y1 = 2300, warm = 0.35}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060A20" /><stop offset="0.45" stopColor="#0E1638" /><stop offset="0.78" stopColor="#1F2752" /><stop offset="1" stopColor="#3A3462" />
        </linearGradient>
        <radialGradient id={`${id}w`} cx="0.5" cy="1" r="0.6"><stop offset="0" stopColor="#B07A68" stopOpacity={0.5} /><stop offset="1" stopColor="#B07A68" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-2600} y={y0} width={6280} height={y1 - y0} fill={`url(#${id}s)`} />
      <rect x={-2600} y={y0 + (y1 - y0) * 0.55} width={6280} height={(y1 - y0) * 0.45} fill={`url(#${id}w)`} opacity={warm} />
    </g>
  );
};

export type StarPt = {x: number; y: number; r: number; ph: number; f: number; c: string};
export const makeStars = (seed: string, n: number, x0: number, y0: number, w: number, h: number): StarPt[] =>
  Array.from({length: n}, (_, i) => {
    const big = Math.pow(random(`${seed}r${i}`), 7);
    const hue = random(`${seed}c${i}`);
    return {x: x0 + random(`${seed}x${i}`) * w, y: y0 + random(`${seed}y${i}`) * h, r: 0.9 + big * 5.2, ph: random(`${seed}p${i}`) * 6.28,
      f: 1.2 + random(`${seed}f${i}`) * 2.6, c: hue < 0.18 ? '#BFD4FF' : hue > 0.88 ? '#FFE2B8' : '#F4F2FF'};
  });
/** A twinkling star field; bright stars get a soft 4-point glint. `wave` = a sparkle wave travelling out from (wx, wy). */
export const Stars: React.FC<{stars: StarPt[]; t: number; o?: number; wave?: {t0: number; x: number; y: number; speed?: number}; glintMin?: number}> = ({stars, t, o = 1, wave, glintMin = 3.4}) => (
  <g opacity={o}>
    {stars.map((s, i) => {
      let tw = 0.62 + 0.38 * Math.sin(t * s.f + s.ph);
      let boost = 0;
      if (wave) {
        const d = Math.hypot(s.x - wave.x, s.y - wave.y);
        const arrive = wave.t0 + d / (wave.speed ?? 1400);
        const u = (t - arrive) / 0.35;
        if (u > 0 && u < 1) boost = Math.sin(u * Math.PI);
      }
      tw = Math.min(1, tw + boost);
      const r = s.r * (1 + boost * 0.9);
      return (
        <g key={i}>
          <circle cx={s.x} cy={s.y} r={r} fill={s.c} opacity={tw} />
          {(s.r > glintMin || boost > 0.4) && (
            <g opacity={tw * 0.75} stroke={s.c} strokeLinecap="round">
              <line x1={s.x - r * 4.5} y1={s.y} x2={s.x + r * 4.5} y2={s.y} strokeWidth={r * 0.35} />
              <line x1={s.x} y1={s.y - r * 4.5} x2={s.x} y2={s.y + r * 4.5} strokeWidth={r * 0.35} />
            </g>
          )}
        </g>
      );
    })}
  </g>
);
/** The Milky Way: a soft diagonal band of light with darker dust lanes and a dense dusting of tiny stars. */
export const MilkyWay: React.FC<{cx?: number; cy?: number; ang?: number; len?: number; o?: number; t: number}> = ({cx = 540, cy = 500, ang = -58, len = 2600, o = 1, t}) => {
  const id = uidOf();
  const dust = React.useMemo(() => makeStars('mw', 420, -len / 2, -170, len, 340), [len]);
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${ang})`} opacity={o}>
      <defs>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={40} /></filter>
        <filter id={`${id}d`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={16} /></filter>
      </defs>
      <g filter={`url(#${id}b)`}>
        <ellipse cx={0} cy={0} rx={len / 2} ry={150} fill="#8C86C8" opacity={0.28} />
        <ellipse cx={-120} cy={10} rx={len / 3.2} ry={90} fill="#D8CDE8" opacity={0.28} />
        <ellipse cx={180} cy={-12} rx={260} ry={70} fill="#F2E2C8" opacity={0.3} />
      </g>
      <g filter={`url(#${id}d)`}>
        <path d={`M ${-len / 2} 10 Q -400 -30 -100 20 Q 200 60 500 0 Q 800 -40 ${len / 2} 20`} stroke="#0A0E26" strokeWidth={34} fill="none" opacity={0.55} />
        <path d={`M -600 -40 Q -300 -70 0 -30 Q 300 0 620 -50`} stroke="#0A0E26" strokeWidth={18} fill="none" opacity={0.45} />
      </g>
      {dust.map((s, i) => <circle key={i} cx={s.x} cy={s.y * (0.4 + 0.6 * Math.abs(Math.sin(i)))} r={s.r * 0.6} fill="#EEEAFF" opacity={0.35 + 0.3 * Math.sin(t * s.f + s.ph)} />)}
    </g>
  );
};
/** The star of Bethlehem (as in the Nativity icon): a bright 8-pointed star with ONE thin ray of light falling to the cave. */
export const BethlehemStar: React.FC<{x: number; y: number; s?: number; t: number; flare?: number; ray?: {x: number; y: number}; rayO?: number}> = ({x, y, s = 1, t, flare = 0, ray, rayO = 1}) => {
  const id = uidOf();
  const pulse = 1 + 0.06 * Math.sin(t * 2.3) + 0.5 * flare;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFF6DA" stopOpacity={0.95} /><stop offset="0.25" stopColor="#FFE4A0" stopOpacity={0.45} /><stop offset="1" stopColor="#FFD27A" stopOpacity={0} /></radialGradient>
        <linearGradient id={`${id}r`} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={ray?.x ?? x} y2={ray?.y ?? y}>
          <stop offset="0" stopColor="#FFF0C8" stopOpacity={0.75} /><stop offset="1" stopColor="#FFE0A0" stopOpacity={0.18} />
        </linearGradient>
        <filter id={`${id}f`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={6} /></filter>
      </defs>
      {ray && (
        <g opacity={rayO}>
          <path d={`M ${x - 5 * s} ${y} L ${ray.x - 60 * s} ${ray.y} L ${ray.x + 60 * s} ${ray.y} L ${x + 5 * s} ${y} Z`} fill={`url(#${id}r)`} opacity={0.35} filter={`url(#${id}f)`} />
          <line x1={x} y1={y} x2={ray.x} y2={ray.y} stroke={`url(#${id}r)`} strokeWidth={5 * s} />
        </g>
      )}
      <circle cx={x} cy={y} r={150 * s * pulse} fill={`url(#${id}g)`} />
      <g transform={`translate(${x} ${y}) scale(${s * pulse})`}>
        {[0, 45, 90, 135].map((a) => (
          <path key={a} transform={`rotate(${a})`} d={a % 90 === 0 ? 'M 0 -70 L 7 0 L 0 70 L -7 0 Z' : 'M 0 -38 L 5 0 L 0 38 L -5 0 Z'} fill="#FFF8E4" />
        ))}
        <circle cx={0} cy={0} r={10} fill="#FFFFFF" />
      </g>
    </g>
  );
};

/* ===================================== LAND ===================================== */
const ridge = (seed: string, y: number, amp: number, x0 = -1600, x1 = 2700, step = 60) => {
  let d = `M ${x0} 2400 L ${x0} ${y}`;
  for (let x = x0; x <= x1; x += step) {
    const n = Math.sin(x * 0.004 + random(seed) * 9) * 0.6 + Math.sin(x * 0.011 + random(seed + 'b') * 9) * 0.3 + (random(`${seed}${x}`) - 0.5) * 0.25;
    d += ` L ${x} ${(y - n * amp).toFixed(1)}`;
  }
  return d + ` L ${x1} 2400 Z`;
};
/** Judean hills at night: far (hazy, lighter) → near (dark), with a cool rim along the tops (light from the star). */
export const NightHills: React.FC<{y: number; t: number; village?: boolean}> = ({y, t, village = true}) => (
  <g>
    <path d={ridge('h1', y - 160, 70)} fill="#2C3260" />
    <path d={ridge('h1', y - 160, 70)} fill="none" stroke="#5A64A0" strokeWidth={3} opacity={0.5} />
    {village && <Village x={470} y={y - 200} t={t} s={0.95} />}
    <path d={ridge('h2', y - 70, 90)} fill="#1E2248" />
    <path d={ridge('h2', y - 70, 90)} fill="none" stroke="#4A5290" strokeWidth={3} opacity={0.45} />
    {[[120, y - 60], [860, y - 40], [980, y - 70]].map(([ox, oy], i) => <OliveSil key={i} x={ox} y={oy} s={0.7 + i * 0.1} t={t} seed={i} col="#151838" />)}
    <path d={ridge('h3', y + 30, 60)} fill="#14162E" />
  </g>
);
/** Bethlehem (1st century): a small hill village of flat-roofed limestone / mud-brick houses climbing ITS OWN hill, so every
    house stands on the ground (the hill is drawn in front of the house bases). Period details: roof parapets, protruding roof
    beams, small high windows, low arched doorways, an outside stair, an upper room on a roof, a tabun-oven
    smoke curl, olive trees and a cypress. Moonlit from the right (the star): lit fronts, darker left side faces, a few lamp-lit
    windows breathing on and off. No domes, towers or churches (those came centuries later). `x, y` = foot of the hill centre. */
const hillTop = (u: number) => -120 * Math.exp(-((u / 300) ** 2)) - 14 * Math.sin(u * 0.02);   // village hill contour (y offset)
const HOUSES = (() => {
  const out: {cx: number; w: number; h: number; d: number; row: number; up: boolean; stair: boolean; door: boolean; win: number; lit: boolean; k: number}[] = [];
  const rows = [[-330, 330, 20], [-250, 260, -12], [-150, 160, -42]];   // back rows sit higher up the hill
  let k = 0;
  rows.forEach(([x0, x1, dy], row) => {
    let x = x0 + random(`vr${row}`) * 20;
    while (x < x1) {
      const w = 34 + random(`vw${k}`) * 30;
      out.push({cx: x + w / 2, w, h: 26 + random(`vh${k}`) * 22 + (row === 2 ? 6 : 0), d: 8 + random(`vd${k}`) * 6, row: dy as number,
        up: random(`vu${k}`) > 0.78, stair: random(`vs${k}`) > 0.82, door: random(`vo${k}`) > 0.5, win: Math.floor(random(`vn${k}`) * 3),
        lit: random(`vl${k}`) > 0.55, k});
      x += w + 4 + random(`vg${k}`) * 10; k++;
    }
  });
  return out;
})();
export const Village: React.FC<{x: number; y: number; t: number; s?: number}> = ({x, y, t, s = 1}) => {
  const hill = (() => {
    let d = 'M -520 160 L -520 40';
    for (let u = -520; u <= 520; u += 20) d += ` L ${u} ${(hillTop(u) + 40).toFixed(1)}`;
    return d + ' L 520 40 L 520 160 Z';
  })();
  // draw back rows first (higher up = further away)
  const order = [...HOUSES].sort((p, q) => p.row - q.row);
  const House = ({hh}: {hh: typeof HOUSES[number]}) => {
    const g = hillTop(hh.cx) + 40 + hh.row;              // ground of this terrace under the house
    const base = g + 16;                                  // bases continue below ground (hidden by the terrace drawn in front)
    const top = g - hh.h;
    const L = hh.cx - hh.w / 2, R = hh.cx + hh.w / 2;
    const tone = ['#4A4E7E', '#454978', '#50548A'][hh.k % 3];
    const on = hh.lit && Math.sin(t * 0.55 + hh.k * 2.3) > -0.6;
    return (
      <g>
        {/* shadowed side face (left: away from the starlight) */}
        <path d={`M ${L} ${top} L ${L - hh.d} ${top + hh.d * 0.45} L ${L - hh.d} ${base} L ${L} ${base} Z`} fill="#2A2D52" stroke="#151732" strokeWidth={1.6} strokeLinejoin="round" />
        {/* lit front face */}
        <rect x={L} y={top} width={hh.w} height={base - top} fill={tone} stroke="#151732" strokeWidth={1.8} />
        {/* stone courses + plaster patches */}
        {[0.35, 0.68].map((f) => <line key={f} x1={L + 2} y1={top + (g - top) * f} x2={R - 2} y2={top + (g - top) * f} stroke="#3A3E6C" strokeWidth={1} opacity={0.6} />)}
        {/* roof: parapet lip + beam ends */}
        <rect x={L - 1.5} y={top - 3.5} width={hh.w + 3} height={4.5} fill="#6A70A8" stroke="#151732" strokeWidth={1.2} />
        {Array.from({length: Math.max(2, Math.floor(hh.w / 11))}).map((_, i, arr) => <rect key={i} x={L + 4 + i * ((hh.w - 10) / (arr.length - 1 || 1))} y={top + 3} width={2.6} height={2.6} fill="#1A1C3A" />)}
        {/* upper room on the roof */}
        {hh.up && (
          <g>
            <rect x={L + hh.w * 0.45} y={top - 17} width={hh.w * 0.42} height={16} fill="#4C5084" stroke="#151732" strokeWidth={1.5} />
            <rect x={L + hh.w * 0.43} y={top - 19.5} width={hh.w * 0.46} height={3.5} fill="#6A70A8" stroke="#151732" strokeWidth={1} />
            <rect x={L + hh.w * 0.6} y={top - 12} width={4} height={6} fill={on ? '#FFC870' : '#1A1C3A'} opacity={on ? 0.9 : 1} />
          </g>
        )}
        {/* outside stair up to the roof */}
        {hh.stair && <path d={`M ${R - 2} ${g - 1} L ${R + 9} ${g - 1} L ${R - 2} ${top + 4} Z`} fill="#3E4270" stroke="#151732" strokeWidth={1.3} strokeLinejoin="round" />}
        {/* low arched doorway */}
        {hh.door && <path d={`M ${L + hh.w * 0.2} ${g} L ${L + hh.w * 0.2} ${g - 12} Q ${L + hh.w * 0.2 + 5} ${g - 18} ${L + hh.w * 0.2 + 10} ${g - 12} L ${L + hh.w * 0.2 + 10} ${g} Z`} fill="#141630" />}
        {/* small high windows */}
        {Array.from({length: hh.win + 1}).map((_, i) => {
          const wx = L + hh.w * (0.55 + i * 0.18) - 2;
          if (wx > R - 6) return null;
          const lit = hh.lit && i === 0;
          return <rect key={i} x={wx} y={top + 8} width={4.5} height={6} fill={lit ? '#FFC870' : '#181A36'} opacity={lit ? (on ? 0.95 : 0.3) : 1} />;
        })}
        {/* starlight rim on the right edge of the roof */}
        <line x1={R} y1={top - 3} x2={R} y2={g - 2} stroke="#8A92D0" strokeWidth={1.4} opacity={0.55} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the hill behind (back slope) */}
      <path d={hill} fill="#2F3566" transform="translate(0 -46)" opacity={0.9} />
      {/* olive trees and a cypress among the houses */}
      <OliveSil x={-300} y={hillTop(-300) + 30} s={0.32} t={t} seed={4} col="#1B1E40" />
      <OliveSil x={236} y={hillTop(236) + 10} s={0.3} t={t} seed={5} col="#1B1E40" />
      <path d={`M 120 ${hillTop(120) - 20} Q 112 ${hillTop(120) - 60} 120 ${hillTop(120) - 92} Q 128 ${hillTop(120) - 60} 120 ${hillTop(120) - 20} Z`} fill="#171A3A" />
      {[-42, -12, 20].map((off, r) => (
        <g key={r}>
          {order.filter((hh) => hh.row === off).map((hh) => <House key={hh.k} hh={hh} />)}
          {/* this row's terrace of ground, in front of its house bases */}
          <path d={(() => { let d = `M -520 200 L -520 ${(hillTop(-520) + 42 + off).toFixed(1)}`; for (let u = -520; u <= 520; u += 20) d += ` L ${u} ${(hillTop(u) + 42 + off + 2 * Math.sin(u * 0.05 + r)).toFixed(1)}`; return d + ' L 520 200 Z'; })()}
            fill={['#343A6C', '#30366A', '#2C3260'][r]} />
          <path d={(() => { let d = ''; for (let u = -520; u <= 520; u += 20) d += `${u === -520 ? 'M' : ' L'} ${u} ${(hillTop(u) + 42 + off + 2 * Math.sin(u * 0.05 + r)).toFixed(1)}`; return d; })()} fill="none" stroke="#565E9A" strokeWidth={1.6} opacity={0.5} />
        </g>
      ))}
      {/* tabun-oven smoke curl from a courtyard */}
      <path d={`M -120 ${hillTop(-120) + 20} q ${-8 + 4 * Math.sin(t * 0.7)} -22 2 -40 q ${10 + 4 * Math.sin(t * 0.9)} -18 -2 -38 q -10 -16 4 -32`} stroke="#8A90C0" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.22} />
      {/* the hill in front: covers every house base, so all houses stand on the slope */}
      <path d={hill} fill="#2C3260" transform="translate(0 22)" />
      <path d={(() => { let d = ''; for (let u = -520; u <= 520; u += 20) d += `${u === -520 ? 'M' : ' L'} ${u} ${(hillTop(u) + 62).toFixed(1)}`; return d; })()} fill="none" stroke="#5A64A0" strokeWidth={2.4} opacity={0.45} />
      {/* terraces and a path winding up */}
      {[-260, -120, 60, 220].map((u, i) => <path key={i} d={`M ${u - 50} ${hillTop(u) + 86 + i * 4} q 50 -6 100 0`} stroke="#3A4078" strokeWidth={2} fill="none" opacity={0.7} />)}
      <path d={`M 40 160 Q 10 ${hillTop(20) + 120} 30 ${hillTop(30) + 70}`} stroke="#4A5088" strokeWidth={4} fill="none" opacity={0.5} />
    </g>
  );
};
export const OliveSil: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; col?: string}> = ({x, y, s = 1, t, seed = 0, col = '#141630'}) => {
  const sw = Math.sin(t * 0.9 + seed) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={col}>
      <path d="M -6 0 Q -10 -40 -2 -70 L 6 -70 Q 4 -40 8 0 Z" />
      {[[-40, -90, 46], [10, -110, 54], [50, -86, 40], [-6, -80, 40]].map(([cx, cy, r], i) => <ellipse key={i} cx={cx + sw} cy={cy} rx={r} ry={r * 0.62} />)}
    </g>
  );
};

/* ===================================== THE CAVE AND THE MANGER ===================================== */
/** The rock face of the Nativity cave seen from outside: a rough limestone hillside with a dark mouth glowing warm inside.
    Children (the manger, the animals) are drawn INSIDE the mouth (clipped), so the rock overlaps them like real depth. */
export const CAVE_MOUTH = 'M 160 1770 L 150 1560 Q 136 1420 190 1316 Q 236 1196 334 1128 Q 404 1080 472 1078 Q 540 1040 612 1068 Q 702 1078 772 1130 Q 884 1210 918 1330 Q 952 1450 940 1600 L 952 1770 Z';
export const CaveExterior: React.FC<{t: number; children?: React.ReactNode; glow?: number}> = ({t, children, glow = 1}) => {
  const id = uidOf();
  const fl = 0.93 + 0.05 * Math.sin(t * 9.3) + 0.03 * Math.sin(t * 17.1);
  return (
    <g>
      <defs>
        <clipPath id={`${id}m`}><path d={CAVE_MOUTH} /></clipPath>
        <radialGradient id={`${id}g`} cx="0.5" cy="0.62" r="0.62"><stop offset="0" stopColor="#E09A50" /><stop offset="0.45" stopColor="#7A4224" /><stop offset="1" stopColor="#24140E" /></radialGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A4A6E" /><stop offset="1" stopColor="#262640" /></linearGradient>
        <radialGradient id={`${id}s`} cx="0.5" cy="0.6" r="0.5"><stop offset="0" stopColor="#FFB060" stopOpacity={0.4} /><stop offset="1" stopColor="#FFB060" stopOpacity={0} /></radialGradient>
      </defs>
      {/* the hill mass */}
      <path d="M -1600 2800 L -1600 1300 L -300 1180 Q -60 980 200 930 Q 420 860 600 880 Q 860 900 1060 1020 Q 1260 1120 1400 1200 L 2700 1320 L 2700 2800 Z" fill={`url(#${id}r)`} />
      <TexPath d="M -300 2400 L -300 1180 Q -60 980 200 930 Q 420 860 600 880 Q 860 900 1060 1020 Q 1260 1120 1400 1200 L 1400 2400 Z" name="grime" s={1.4} blend="multiply" o={0.8} />
      <TexPath d="M -300 2400 L -300 1180 Q -60 980 200 930 Q 420 860 600 880 Q 860 900 1060 1020 Q 1260 1120 1400 1200 L 1400 2400 Z" name="cracks" s={1.1} blend="multiply" o={0.45} />
      {/* limestone boulders and ledges in the hillside, lit on top by the starlight */}
      {[[-60, 1460, 220, 150], [1030, 1480, 240, 160], [20, 1980, 300, 130], [980, 2000, 280, 130]].map(([bx, by, w, h], i) => (
        <g key={'b' + i}>
          <path d={`M ${bx - w / 2} ${by} Q ${bx - w / 2 + 10} ${by - h * 0.8} ${bx - w * 0.1} ${by - h} Q ${bx + w * 0.3} ${by - h * 1.05} ${bx + w / 2} ${by - h * 0.4} L ${bx + w / 2 + 6} ${by} Z`} fill="#3E3E62" stroke="#16162A" strokeWidth={5} />
          <path d={`M ${bx - w / 2 + 10} ${by - h * 0.7} Q ${bx - w * 0.1} ${by - h * 1.02} ${bx + w * 0.3} ${by - h * 1.0}`} stroke="#7880B4" strokeWidth={5} fill="none" opacity={0.55} />
        </g>
      ))}
      <path d="M -300 1180 Q -60 980 200 930 Q 420 860 600 880 Q 860 900 1060 1020 Q 1260 1120 1400 1200" fill="none" stroke="#7A80B8" strokeWidth={5} opacity={0.6} />
      {/* rock strata and cracks */}
      {[[-100, 1260, 260], [980, 1240, 300], [-60, 1560, 200], [990, 1580, 240], [40, 1880, 180], [1000, 1860, 160]].map(([sx, sy, w], i) => (
        <path key={i} d={`M ${sx} ${sy} q ${w * 0.3} -18 ${w * 0.6} -4 q ${w * 0.25} 10 ${w * 0.4} -6`} stroke="#1A1A30" strokeWidth={5} fill="none" opacity={0.6} />
      ))}
      {/* glow spilling out onto the rock around the mouth */}
      <ellipse cx={550} cy={1520} rx={620 * fl} ry={560 * fl} fill={`url(#${id}s)`} opacity={glow} />
      {/* inside the cave */}
      <g clipPath={`url(#${id}m)`}>
        <rect x={100} y={950} width={900} height={900} fill={`url(#${id}g)`} />
        <path d="M 150 1100 Q 300 1180 420 1120 Q 540 1060 700 1130 Q 840 1190 960 1110 L 960 950 L 150 950 Z" fill="#1A0E0A" opacity={0.6} />
        <path d="M 120 1700 Q 540 1640 980 1700 L 980 1900 L 120 1900 Z" fill="#5A3A22" />
        <TexPath d="M 120 1700 Q 540 1640 980 1700 L 980 1900 L 120 1900 Z" name="dirt" s={0.5} blend="multiply" o={0.7} />
        {children}
      </g>
      {/* the rim of the mouth: thick rock lip, lit warm from inside on its inner edge */}
      <path d={CAVE_MOUTH} fill="none" stroke="#1E1C30" strokeWidth={40} strokeLinejoin="round" />
      <path d={CAVE_MOUTH} fill="none" stroke="#C07A44" strokeWidth={6} opacity={0.55 * glow * fl} transform="translate(0 6) scale(1 1)" />
      <path d={CAVE_MOUTH} fill="none" stroke={INK} strokeWidth={6} />
      {/* scrub and stones on the hillside */}
      {[[60, 1300], [1010, 1290], [-20, 1700], [1060, 1680], [90, 1820], [990, 1830]].map(([bx, by], i) => <Shrub key={i} x={bx} y={by} s={0.8 + (i % 3) * 0.2} t={t} seed={i} />)}
    </g>
  );
};
export const Shrub: React.FC<{x: number; y: number; s?: number; t: number; seed?: number}> = ({x, y, s = 1, t, seed = 0}) => {
  const sw = Math.sin(t * 1.3 + seed) * 2.5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[[-30, -20, 34], [0, -36, 40], [30, -18, 32]].map(([cx, cy, r], i) => <ellipse key={i} cx={cx + sw * (i - 1) * 0.5} cy={cy} rx={r} ry={r * 0.7} fill={i === 1 ? '#2E3A3A' : '#263030'} stroke="#12141E" strokeWidth={3} />)}
      <path d="M -22 -40 Q 0 -54 18 -46" stroke="#4E6A62" strokeWidth={3} fill="none" opacity={0.6} />
    </g>
  );
};
/** A stone manger (the Nativity icon draws it as a small stone trough), with hay. Origin = centre of the top rim. */
export const Manger: React.FC<{x: number; y: number; s?: number; t: number; lit?: number}> = ({x, y, s = 1, t, lit = 1}) => {
  const id = uidOf();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8A7A62" /><stop offset="0.5" stopColor="#B8A482" /><stop offset="1" stopColor="#7A6A54" /></linearGradient></defs>
      <ellipse cx={0} cy={200} rx={290} ry={26} fill="#000" opacity={0.35} />
      <path d="M -250 20 L 250 20 L 232 196 L -232 196 Z" fill={`url(#${id}f)`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <TexPath d="M -250 20 L 250 20 L 232 196 L -232 196 Z" name="grime" s={0.6} blend="multiply" o={0.5} />
      <path d="M -250 20 L 250 20 L 232 196 L -232 196 Z" fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -80 22 L -84 196 M 120 22 L 116 196" stroke="#5A4C3A" strokeWidth={5} opacity={0.55} />
      <path d="M -200 120 q 30 -10 50 6 M 40 80 q 24 -8 40 4 M 160 150 q 20 -6 36 4" stroke="#5A4C3A" strokeWidth={3} fill="none" opacity={0.5} />
      <path d="M -240 30 L -224 188" stroke="#E8D6B0" strokeWidth={4} opacity={0.35 * lit} />
      <path d="M -268 -12 L 268 -12 L 254 22 L -254 22 Z" fill="#C8B490" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M -262 -10 L 262 -10" stroke="#F2E2BE" strokeWidth={4} opacity={0.6 * lit} />
      <Hay x={0} y={-12} w={500} t={t} />
    </g>
  );
};
export const Hay: React.FC<{x: number; y: number; w: number; t: number; n?: number}> = ({x, y, w, t, n = 70}) => (
  <g transform={`translate(${x} ${y})`}>
    {Array.from({length: n}).map((_, i) => {
      const hx = (random(`hy${i}`) - 0.5) * w, a = (random(`ha${i}`) - 0.5) * 120, l = 20 + random(`hl${i}`) * 36;
      const sw = Math.sin(t * 1.5 + i) * 1.2;
      return <line key={i} x1={hx} y1={2} x2={hx + Math.sin((a * Math.PI) / 180) * l + sw} y2={2 - Math.cos((a * Math.PI) / 180) * l * 0.5} stroke={i % 3 ? '#D8B060' : '#B88E40'} strokeWidth={3.2} strokeLinecap="round" />;
    })}
  </g>
);

/** Ox head and neck, looking right/down (flip = looking left). Warm-lit on the side facing the manger. Breathes out steam. */
export const OxHead: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean; seed?: number; steam?: number}> = ({x, y, s = 1, t, flip, seed = 0, steam = 0}) => {
  const nod = Math.sin(t * 0.8 + seed) * 2;
  const ear = Math.max(0, Math.sin(t * 1.1 + seed * 3) - 0.92) * 120;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M -640 620 Q -620 260 -470 120 Q -330 0 -150 -24 Q -100 -28 -70 -10 L 0 60 Q -60 120 -96 200 Q -150 380 -300 640 Z" fill="#6E4630" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -150 -24 Q -330 0 -470 120 Q -560 200 -600 340" stroke="#8A5A3C" strokeWidth={22} fill="none" opacity={0.55} strokeLinecap="round" />
      <path d="M -96 200 Q -150 380 -300 640 L -380 640 Q -230 380 -170 190 Z" fill="#4E301F" opacity={0.6} />
      <path d="M -60 120 Q -70 200 -110 260" stroke="#5A3A26" strokeWidth={5} fill="none" opacity={0.7} />
      <g transform={`rotate(${nod} -60 0)`}>
        {/* horns */}
        <path d="M -66 -52 Q -110 -96 -86 -150 Q -74 -110 -40 -76 Z" fill="#EADBB8" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M 6 -62 Q 30 -120 4 -160 Q 34 -130 40 -76 Z" fill="#DCCBA4" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        {/* ear */}
        <g transform={`rotate(${-ear} -96 -30)`}><path d="M -90 -36 Q -150 -60 -170 -30 Q -140 -12 -92 -16 Z" fill="#7A4E36" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>
        {/* head */}
        <path d="M -96 -40 Q -40 -82 30 -64 Q 74 -50 92 -4 Q 112 50 104 84 Q 92 118 50 118 Q 4 116 -30 90 Q -84 50 -96 -40 Z" fill="#8A5A3C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 30 -64 Q 74 -50 92 -4 Q 112 50 104 84 Q 96 100 80 108 Q 96 50 70 -20 Q 56 -52 30 -64 Z" fill="#C8875A" opacity={0.7} />
        <path d="M -60 -40 Q -30 -54 0 -46" stroke="#5A3A26" strokeWidth={4} fill="none" />
        {/* muzzle */}
        <ellipse cx={74} cy={88} rx={40} ry={32} fill="#C9A090" stroke={INK} strokeWidth={5} />
        <ellipse cx={86} cy={84} rx={7} ry={5} fill="#3A2420" />
        <ellipse cx={60} cy={92} rx={6} ry={4.5} fill="#3A2420" />
        {/* eye */}
        <ellipse cx={26} cy={-6} rx={11} ry={12} fill="#1E1410" />
        <circle cx={29} cy={-10} r={3.4} fill="#fff" />
        <path d="M 12 -16 Q 26 -24 40 -14" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      {steam > 0 && <Breath x={120} y={96} t={t} k={steam} />}
    </g>
  );
};
/** Donkey head and neck, looking right/down (flip = left): grey coat, pale muzzle and eye ring, long ears, dark mane. */
export const DonkeyHead: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean; seed?: number; steam?: number}> = ({x, y, s = 1, t, flip, seed = 0, steam = 0}) => {
  const nod = Math.sin(t * 0.7 + seed) * 2.5;
  const ear = Math.max(0, Math.sin(t * 0.9 + seed * 2) - 0.9) * 140;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M -250 190 Q -200 40 -80 -10 L -10 50 Q -90 110 -120 230 Z" fill="#76706C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -250 150 Q -190 20 -86 -24 L -70 -10 Q -170 40 -226 170 Z" fill="#3A3230" />
      <g transform={`rotate(${nod} -60 0)`}>
        <g transform={`rotate(${-ear} -66 -60)`}><path d="M -76 -50 Q -110 -170 -84 -200 Q -50 -170 -48 -56 Z" fill="#8C8580" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M -74 -64 Q -92 -150 -82 -180 Q -64 -150 -60 -66 Z" fill="#E2D2C8" /></g>
        <path d="M -40 -56 Q -30 -170 0 -194 Q 22 -160 -10 -50 Z" fill="#8C8580" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d="M -100 -40 Q -50 -76 10 -62 Q 60 -46 84 0 Q 108 56 98 92 Q 86 122 46 120 Q 0 116 -36 88 Q -90 44 -100 -40 Z" fill="#9A938E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M 10 -62 Q 60 -46 84 0 Q 108 56 98 92 Q 92 104 80 110 Q 90 50 64 -12 Q 46 -46 10 -62 Z" fill="#C8B6A6" opacity={0.6} />
        <ellipse cx={68} cy={90} rx={38} ry={30} fill="#E4DCD2" stroke={INK} strokeWidth={5} />
        <ellipse cx={80} cy={86} rx={6} ry={4.5} fill="#3A3230" />
        <ellipse cx={22} cy={-4} rx={18} ry={17} fill="#DCD4CA" />
        <ellipse cx={22} cy={-4} rx={10} ry={11} fill="#1E1816" />
        <circle cx={25} cy={-8} r={3.2} fill="#fff" />
        <path d="M 8 -14 Q 22 -22 36 -12" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
      {steam > 0 && <Breath x={112} y={98} t={t} k={steam} />}
    </g>
  );
};
/** Warm breath steaming in the cold night air: soft puffs drifting forward and up, fading. */
export const Breath: React.FC<{x: number; y: number; t: number; k: number}> = ({x, y, t, k}) => {
  const id = uidOf();
  const u = ((t % 2.6) / 2.6);
  return (
    <g opacity={k}>
      <defs><filter id={`${id}b`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation={9} /></filter></defs>
      <g filter={`url(#${id}b)`}>
        {[0, 0.12, 0.24].map((d, i) => {
          const v = cl((u - d) / 0.7);
          if (v <= 0 || v >= 1) return null;
          return <ellipse key={i} cx={x + v * 120} cy={y - v * 50} rx={20 + v * 50} ry={14 + v * 30} fill="#F2EEE8" opacity={0.55 * Math.sin(v * Math.PI)} />;
        })}
      </g>
    </g>
  );
};
/** The clay lamp in a rock niche (the cave's one warm light). */
export const NicheLamp: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -70 0 L -70 -110 Q 0 -170 70 -110 L 70 0 Z" fill="#2A160E" stroke={INK} strokeWidth={6} />
    <path d="M -60 -6 Q -66 -40 0 -44 L 46 -36 Q 62 -32 58 -18 Q 48 0 0 4 Q -50 4 -60 -6 Z" fill="#B5643A" stroke={INK} strokeWidth={5} />
    <Flame x={52} y={-36} s={0.5} t={t} seed={5} />
  </g>
);

/* ===================================== COSMOS ===================================== */
const LAND = feature(land110 as never, (land110 as never as {objects: {land: never}}).objects.land) as never;
/** The Earth seen from space, turned so the Holy Land faces us, half in night (a soft terminator), with a thin atmosphere. */
export const EarthGlobe: React.FC<{x: number; y: number; r: number; t: number; mark?: number; spin?: number}> = ({x, y, r, t, mark = 1, spin = 1.5}) => {
  const id = uidOf();
  const proj = geoOrthographic().rotate([-35.2 - t * spin, -31.7]).translate([x, y]).scale(r).clipAngle(90);
  const path = geoPath(proj);
  const p = proj([35.2, 31.7]) ?? [x, y];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}a`}><stop offset="0.9" stopColor="#7FC4F0" stopOpacity={0} /><stop offset="0.95" stopColor="#8ACDF8" stopOpacity={0.5} /><stop offset="1" stopColor="#8ACDF8" stopOpacity={0} /></radialGradient>
        <radialGradient id={`${id}o`} cx="0.3" cy="0.3"><stop offset="0" stopColor="#3C7CB8" /><stop offset="1" stopColor="#0E2A50" /></radialGradient>
        <linearGradient id={`${id}n`} x1="0" y1="0" x2="1" y2="0.3"><stop offset="0.38" stopColor="#020414" stopOpacity={0} /><stop offset="0.62" stopColor="#020414" stopOpacity={0.82} /></linearGradient>
        <clipPath id={`${id}c`}><circle cx={x} cy={y} r={r} /></clipPath>
      </defs>
      <circle cx={x} cy={y} r={r * 1.08} fill={`url(#${id}a)`} />
      <circle cx={x} cy={y} r={r} fill={`url(#${id}o)`} />
      <path d={path(LAND) ?? ''} fill="#B0A070" stroke="#6E6040" strokeWidth={Math.max(0.5, r / 160)} strokeLinejoin="round" />
      <g clipPath={`url(#${id}c)`}>
        {Array.from({length: 9}).map((_, i) => <ellipse key={i} cx={x + (random(`ec${i}`) - 0.5) * r * 1.6} cy={y + (random(`ed${i}`) - 0.5) * r * 1.6} rx={r * (0.2 + random(`ee${i}`) * 0.25)} ry={r * 0.05} fill="#fff" opacity={0.18} transform={`rotate(${-15 + random(`ef${i}`) * 30} ${x} ${y})`} />)}
        <rect x={x - r} y={y - r} width={r * 2} height={r * 2} fill={`url(#${id}n)`} />
      </g>
      {mark > 0 && <circle cx={p[0]} cy={p[1]} r={Math.max(3, r * 0.025)} fill="#FFD27A" opacity={mark} />}
    </g>
  );
};
/** A spiral galaxy (our Milky Way) seen from above: a bright core, two main arms with dust lanes and star clusters. */
export const Galaxy: React.FC<{x: number; y: number; r: number; t: number; rot?: number; tilt?: number}> = ({x, y, r, t, rot = 0, tilt = 0.62}) => {
  const id = uidOf();
  const pts = React.useMemo(() => Array.from({length: 1400}, (_, i) => {
    const arm = i % 2;
    const th0 = random(`ga${i}`) * 8.2;
    const rr = 0.1 * Math.exp(0.28 * th0);
    const th = th0 + arm * Math.PI + (random(`gb${i}`) - 0.5) * 0.5;
    const sc = (random(`gc${i}`) - 0.5) * 0.22 * rr;
    return {px: Math.cos(th) * (rr + sc), py: Math.sin(th) * (rr + sc), s: 0.6 + Math.pow(random(`gd${i}`), 5) * 3, c: random(`ge${i}`) > 0.8 ? '#FFD8B0' : random(`gf${i}`) > 0.6 ? '#C8D8FF' : '#F2EEFF', o: 0.4 + random(`gg${i}`) * 0.6};
  }), []);
  return (
    <g transform={`translate(${x} ${y}) scale(1 ${tilt}) rotate(${rot + t * 4})`}>
      <defs>
        <radialGradient id={`${id}c`}><stop offset="0" stopColor="#FFF4DC" stopOpacity={1} /><stop offset="0.15" stopColor="#FFE0B0" stopOpacity={0.8} /><stop offset="0.5" stopColor="#B8A8E0" stopOpacity={0.25} /><stop offset="1" stopColor="#6A60B0" stopOpacity={0} /></radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={r * 0.04} /></filter>
      </defs>
      <circle cx={0} cy={0} r={r * 1.05} fill={`url(#${id}c)`} />
      <g filter={`url(#${id}b)`}>
        {[0, 1].map((arm) => {
          let d = '';
          for (let k = 0; k <= 60; k++) {
            const th0 = (k / 60) * 8.2, th = th0 + arm * Math.PI, rr = 0.1 * Math.exp(0.28 * th0) * r;
            d += `${k ? 'L' : 'M'} ${(Math.cos(th) * rr).toFixed(1)} ${(Math.sin(th) * rr).toFixed(1)} `;
          }
          return <g key={arm}><path d={d} stroke="#C8C0F0" strokeWidth={r * 0.13} fill="none" opacity={0.3} /><path d={d} stroke="#140E2A" strokeWidth={r * 0.03} fill="none" opacity={0.5} transform="rotate(8)" /></g>;
        })}
      </g>
      {pts.map((p, i) => <circle key={i} cx={p.px * r} cy={p.py * r} r={p.s * (r / 600)} fill={p.c} opacity={p.o} />)}
      <circle cx={0} cy={0} r={r * 0.09} fill="#FFF6E2" opacity={0.9} />
    </g>
  );
};
/** Golden threads of light running out from one point through everything (He "contains all things"). `grow` 0..1. */
export const GoldThreads: React.FC<{x: number; y: number; grow: number; t: number; o?: number; n?: number; len?: number}> = ({x, y, grow, t, o = 1, n = 16, len = 1500}) => {
  const id = uidOf();
  if (grow <= 0 || o <= 0) return null;
  return (
    <g opacity={o} style={{mixBlendMode: 'screen'}}>
      <defs><filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={6} /></filter></defs>
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + random(`gt${i}`) * 0.3 + t * 0.03;
        const bend = (random(`gu${i}`) - 0.5) * 1.1;
        const L = len * (0.7 + random(`gv${i}`) * 0.5);
        const ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
        const mx = x + Math.cos(a + bend) * L * 0.5, my = y + Math.sin(a + bend) * L * 0.5;
        const d = `M ${x} ${y} Q ${mx} ${my} ${ex} ${ey}`;
        const g = cl(grow * 1.15 - random(`gw${i}`) * 0.15);
        return (
          <g key={i}>
            <path d={d} stroke="#FFD27A" strokeWidth={10} fill="none" opacity={0.35} filter={`url(#${id}b)`} pathLength={1} strokeDasharray={`${g} 1`} />
            <path d={d} stroke="#FFF0C0" strokeWidth={2.4} fill="none" opacity={0.9} pathLength={1} strokeDasharray={`${g} 1`} />
          </g>
        );
      })}
    </g>
  );
};
/** Soft warm bloom (behind figures / a point of light). */
export const Bloom: React.FC<{x: number; y: number; r: number; o?: number; col?: string; core?: string}> = ({x, y, r, o = 1, col = '#FFC970', core = '#FFF2D0'}) => {
  const id = uidOf();
  return (
    <g opacity={o}>
      <defs><radialGradient id={`${id}g`}><stop offset="0" stopColor={core} stopOpacity={0.9} /><stop offset="0.2" stopColor={col} stopOpacity={0.5} /><stop offset="1" stopColor={col} stopOpacity={0} /></radialGradient></defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id}g)`} />
    </g>
  );
};
