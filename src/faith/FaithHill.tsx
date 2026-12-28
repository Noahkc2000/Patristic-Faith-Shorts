/* "faith", GROUP D, shared pieces: people seen from behind (BackPerson), broad soft light from above (Shafts, InLight), and THE HILLSIDE of shot 26.
   Nobody is ever drawn inside the light. No ring, no disc: every light here is a row of wide, uneven, slanting bands. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterStyleContext, type Look} from '../characters/Person';
import {proportionOf} from '../characters/Proportions';
import {castPerson, castRig2027, type CastEra, type CastPeople} from '../characters/Casting';
import {LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {LandscapeShot, type LandscapeSpec} from '../engine/nature/Landscape';
import {Lit} from '../engine/light/LightKit';
import {lightPlan} from '../engine/light/LightPlan';
import {LightReveal} from '../fx/spectacle/Spectacle';
import {spectacleTimes, type SpectaclePlan} from '../fx/spectacle/SpectaclePlan';
import {FAITH_BODY, Reader} from './FaithCast';
import {INK, c01, ease, h1, lerp, mixHex, sm, type Pt} from './FaithPaper';
import {CUT, shotEnd} from './faithTimes';

const f1 = (n: number) => n.toFixed(1);
export const Svg: React.FC<{children: React.ReactNode; blend?: 'screen'}> = ({children, blend}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, ...(blend ? {mixBlendMode: blend} : {})}}>{children}</svg>;
/** the rig's own unit for hand targets and things held, against `scale` */
export const FIT = proportionOf('grown')?.fit ?? 1;

/* ------------------------------------------------------------------------------------------------ light */
type Band = {x: number; w: number; o: number};
const bands = (w: number, n: number, seed: number, t: number): Band[] => Array.from({length: n}, (_, i) => ({x: ((i + 0.5) / n - 0.5) * w + (h1(i, seed) - 0.5) * (w / n) * 0.5, w: (w / n) * (0.55 + 0.6 * h1(i, seed + 1)), o: (0.45 + 0.55 * h1(i, seed + 2)) * (0.9 + 0.1 * Math.sin(t * 0.55 + i * 1.9))}));
type LightShape = {id: string; /** the middle of the light where it lands */ x: number; y: number; /** degrees from upright; + = it comes from the upper right */ ang: number; w: number; n?: number; seed?: number; k: number; t: number; /** how much wider it is at the bottom */ open?: number; /** the height the light comes from (a rent in the cloud); above it nothing is lit */ from?: number};
const bandPath = (b: Band, L: LightShape) => { const a = (L.ang * Math.PI) / 180, len = (L.y + 260) / Math.cos(a), ux = Math.sin(a) * len, uy = -Math.cos(a) * len, o = L.open ?? 1.35, x = L.x + b.x * o; return `M ${f1(L.x + b.x + ux - b.w / 2)} ${f1(L.y + uy)} L ${f1(L.x + b.x + ux + b.w / 2)} ${f1(L.y + uy)} L ${f1(x + (b.w * o) / 2)} ${f1(L.y)} L ${f1(x - (b.w * o) / 2)} ${f1(L.y)} Z`; };
/** broad bands of warm light from above, strongest at the top edge of the picture, gone where they land */
export const Shafts: React.FC<LightShape & {color?: string; blur?: number; /** over a plain dark ground: no colour steps where the light runs out */ smooth?: boolean}> = ({color = '#FFE2A6', blur = 20, smooth, ...L}) => L.k <= 0.01 ? null : (
  <g style={{mixBlendMode: 'screen'}}>
    <defs><linearGradient id={`${L.id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={L.from ?? -60} x2={0} y2={L.y}>{L.from !== undefined && <stop offset="0" stopColor={color} stopOpacity={0} />}<stop offset={L.from !== undefined ? 0.05 : 0} stopColor={color} stopOpacity={0.95} /><stop offset="0.55" stopColor={color} stopOpacity={0.55} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient><filter id={`${L.id}f`} filterUnits="userSpaceOnUse" x={-400} y={-500} width={1900} height={2700} colorInterpolationFilters={smooth ? 'sRGB' : undefined}><feGaussianBlur stdDeviation={blur} /></filter></defs>
    <g filter={`url(#${L.id}f)`}>{bands(L.w, L.n ?? 5, L.seed ?? 1, L.t).map((b, i) => <path key={i} d={bandPath(b, L)} fill={`url(#${L.id}g)`} opacity={b.o * L.k} />)}</g>
  </g>
);
/** what stands in the light is BRIGHTER there; its colour never changes (skin stays skin) */
export const InLight: React.FC<LightShape & {gain?: number; children: React.ReactNode}> = ({gain = 0.26, children, ...L}) => L.k <= 0.01 ? <>{children}</> : (
  <g>
    <defs><filter id={`${L.id}b`} filterUnits="userSpaceOnUse" x={-700} y={-500} width={2480} height={2920}><feGaussianBlur stdDeviation={30} /></filter>
      <mask id={`${L.id}m`} maskUnits="userSpaceOnUse" x={-700} y={-500} width={2480} height={2920}><rect x={-700} y={-500} width={2480} height={2920} fill="#000" />{bands(L.w, L.n ?? 5, L.seed ?? 1, L.t).map((b, i) => <path key={i} d={bandPath(b, L)} fill="#fff" opacity={Math.min(1, b.o * 1.2)} filter={`url(#${L.id}b)`} />)}</mask></defs>
    {children}<g mask={`url(#${L.id}m)`}><g style={{filter: `brightness(${(1 + gain * L.k).toFixed(3)})`}}>{children}</g></g>
  </g>
);

/* ------------------------------------------------------------------------------------------------ people from behind */
/** short hair from behind: from ear to ear over the crown and DOWN TO THE NAPE (the rig's own short hair ends above it and leaves a blank, face-like patch) */
const NapeHair: React.FC<{hc: string; nape: string; ink: number; seed: number; beard?: string; sx: number; sy: number}> = ({hc, nape, ink, seed, beard, sx, sy}) => {
  const lock = mixHex(hc, '#8A6242', 0.2), hi = mixHex(hc, '#D0A878', 0.38), lk: string[] = [], sh: string[] = [], cx = 10;
  const top = Array.from({length: 49}, (_, i) => { const a = ((-100 + (i * 200) / 48) * Math.PI) / 180, k = 3 + 3.4 * Math.abs(Math.sin(a * 3.1 + seed)); return `${f1((108.5 + k) * Math.sin(a))} ${f1(-605 - (139.5 + k) * Math.cos(a))}`; }).join(' L ');
  const foot = Array.from({length: 11}, (_, i) => { const u = 1 - (i / 10) * 2; return `${f1(u * 70)} ${f1(-470 + 12 * u * u - (i % 2 ? 0 : 9) - 5 * h1(i, seed + 4))}`; }).join(' L ');
  for (let r = 0; r < 5; r++) { const R0 = 16 + r * 34, m = [6, 9, 11, 10, 8][r], wide = [165, 138, 102, 72, 50][r];
    for (let q = 0; q < m; q++) { const k = r * 17 + q * 5 + seed * 31, a = ((((q + 0.5) / m) * 2 - 1) * wide + (h1(k) - 0.5) * 12) * (Math.PI / 180), R = R0 + (h1(k, 1) - 0.5) * 14, L = 44 + 18 * h1(k, 2), b = a * 0.8 + 0.3 * (h1(k, 4) - 0.5), x0 = cx + Math.sin(a) * R, y0 = -690 + Math.cos(a) * R, x1 = x0 + Math.sin(b) * L, y1 = y0 + Math.cos(b) * L, w = 6 + 4 * h1(k, 3), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = Math.cos(b), ny = -Math.sin(b);
      if (Math.hypot(x1 / 102, (y1 + 605) / 126) > 1 || Math.hypot(x0 / 102, (y0 + 605) / 128) > 1) continue;
      lk.push(`M ${f1(x0)} ${f1(y0)} Q ${f1(mx + nx * w)} ${f1(my + ny * w)} ${f1(x1)} ${f1(y1)} Q ${f1(mx - nx * w * 0.7)} ${f1(my - ny * w * 0.7)} ${f1(x0)} ${f1(y0)} Z`);
      if (h1(k, 6) > 0.6) sh.push(`M ${f1(x0 + nx * 3)} ${f1(y0 + 5)} Q ${f1(mx + nx * w * 0.6)} ${f1(my)} ${f1(lerp(mx, x1, 0.5))} ${f1(lerp(my, y1, 0.5))}`); } }
  return (
    <g transform={`translate(0 -605) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(0 605)`} strokeLinejoin="round" strokeLinecap="round">
      <path d="M -50 -505 L -46 -456 Q 0 -444 46 -456 L 50 -505 Z" fill={nape} />
      {beard && [-1, 1].map((g) => <path key={g} d={`M ${g * 104} -572 C ${g * 113} -560, ${g * 106} -536, ${g * 84} -508 L ${g * 74} -512 L ${g * 88} -560 Z`} fill={beard} stroke={INK} strokeWidth={ink * 0.9} />)}
      <path d={`M ${top} C 107 -552, 96 -520, 74 -484 L ${foot} L -74 -484 C -96 -520, -107 -552, -107 -580 Z`} fill={hc} stroke={INK} strokeWidth={ink} />
      <path d={lk.join(' ')} fill={lock} /><path d={sh.join(' ')} fill="none" stroke={hi} strokeOpacity={0.5} strokeWidth={ink * 0.42} />
    </g>
  );
};
export type Cast = {look: Look; build: number; age: number; heightK: number; headW: number};
const COVERED = ['mantle', 'headcloth', 'turban', 'klobuk', 'veil'];
/** one person from behind. Men and boys with short hair get hair to the nape; everybody only breathes (so the hair sits on the head). */
export const BackPerson: React.FC<Omit<LampRigProps, 'look'> & {who: Cast; pitchUp?: number}> = ({who, ...p}) => {
  const fit = React.useContext(CharacterStyleContext).proportion?.fit ?? FIT, short = !COVERED.includes(String(who.look.head ?? 'none')) && ['short', 'bob', 'baldSides', 'none', undefined].includes(who.look.hairStyle), child = who.age < 14;
  const s = p.scale ?? 1, sB = s * who.heightK, t = p.t ?? 0, sd = p.seed ?? 0, long = Math.max(0.9, Math.min(1.12, who.look.face?.long ?? 1));
  const head = `translate(${p.x ?? 0} ${p.y ?? 0}) scale(${p.flip ? -sB : sB} ${sB}) rotate(${(Math.sin(t * 0.35 + sd * 1.7) * 0.7).toFixed(3)}) rotate(${(Math.sin(t * 0.27 + sd * 2.3) * 1.6 + (p.turn ?? 0) * 3 + (p.tilt ?? 0)).toFixed(3)} 0 ${f1(-430 * fit)})`;
  const look = short && !child ? {...who.look, hairStyle: 'short' as const} : who.look;
  return <g><LampRig {...who} {...p} look={look} back weight={false} alive="breath" life={{groundShadow: false}} />
    {short && !child && <g transform={head}><NapeHair hc={who.look.hair ?? '#3A2A1E'} nape={who.look.skinShade ?? '#A87850'} ink={sB > 1.2 ? 5 : 7.5} seed={sd % 13} beard={who.look.beard && who.look.beard !== 'none' ? who.look.beardColor ?? who.look.hair : undefined} sx={(who.headW * 0.975) / Math.sqrt(long) + 0.02} sy={long * 1.05 + 0.01} /></g>}
  </g>;
};
const cache = new Map<string, Cast>();
export const who = (era: CastEra, sex: 'm' | 'f', age: number, seed: number, people?: CastPeople, over: Partial<Look> = {}): Cast => {
  const key = JSON.stringify([era, sex, age, seed, people, over]); let c = cache.get(key);
  if (!c) { const r = castRig2027(castPerson({era, sex, age, seed, ...(people ? {people} : {})})); c = {...r, look: {...r.look, ...over}} as Cast; cache.set(key, c); }
  return c;
};

/* ============================================================================================================ SHOT 26: THE LAST DAY
   The one spectacle. A hillside of people, seen from behind, and the light arriving through the cloud over them on "plainly". Christ is not drawn; nothing is in the light. */
export const LAST_DAY: SpectaclePlan = {kind: 'lightReveal', at: 77.47, why: 'on the last day: the light comes through the cloud over everybody', holy: true, turn: 1.4, hold: 1.88, flash: 0.2, shake: 0};
const LT = spectacleTimes(LAST_DAY);
const HILL: LandscapeSpec = {land: 'judeanHills', seed: 6, want: 'across', season: 'equinox', month: 3, sunHour: 9.5, heading: 340, air: 'spring', wind: 'breeze', weather: 'overcast', f: 2262, horizon: 1040, camH: 2, plants: false, water: false, clouds: [{kind: 'stratocumulus', cover: 0.96, seed: 5}]};
/** her hair is gathered INTO the braid at the nape: two sweeps of hair over the bare strip the rig leaves there */
const ReaderNape: React.FC<{x: number; y: number; scale: number; t: number; seed: number}> = ({x, y, scale, t, seed: sd}) => { const sB = scale * FAITH_BODY.reader.heightK; return (
  <g transform={`translate(${x} ${y}) scale(${sB}) rotate(${(Math.sin(t * 0.35 + sd * 1.7) * 0.7).toFixed(3)}) rotate(${(Math.sin(t * 0.27 + sd * 2.3) * 1.6).toFixed(3)} 0 ${f1(-430 * FIT)})`} strokeLinejoin="round" strokeLinecap="round">
    {[-1, 1].map((g) => <g key={g}><path d={`M ${g < 0 ? -9 : 16} -520 L ${g * 88} -545 C ${g < 0 ? -84 : 95} -505, ${g < 0 ? -62 : 72} -470, ${g < 0 ? -9 : 17} -460 Z`} fill="#2B1C15" /><path d={`M ${g * 90} -548 C ${g < 0 ? -84 : 95} -505, ${g < 0 ? -62 : 72} -470, ${g < 0 ? -9 : 17} -460`} fill="none" stroke={INK} strokeWidth={5} /><path d={`M ${g * 74} -540 C ${g * 62} -512, ${g * 44} -494, ${g * 20} -482 M ${g * 52} -544 C ${g * 44} -520, ${g * 34} -508, ${g * 20} -498`} fill="none" stroke="#5A4032" strokeWidth={3} opacity={0.7} /></g>)}
  </g>
); };
type Man = {x: number; /** 0 = nearest row .. 1 = the crest of the hill */ d: number; c: Cast; seed: number; hands?: {l: Pt; r: Pt}; turn?: number};
/** the slope climbs away from us: where the feet of a person at depth d stand, and how big they are */
const slopeY = (x: number, d: number) => lerp(1700, 985, Math.pow(d, 0.62)) + 46 * Math.pow((x - 560) / 540, 2) * d + 10 * Math.sin(x * 0.011 + d * 7);
const sizeAt = (d: number) => lerp(1.0, 0.2, Math.pow(d, 0.5));
const P = (era: CastEra, sex: 'm' | 'f', age: number, seed: number, people?: CastPeople) => who(era, sex, age, seed, people);
const CROWD: Man[] = [
  {x: 868, d: 0.05, c: P('herodianJudea', 'm', 68, 311, 'israelite'), seed: 2, hands: {l: [-168, -262], r: [104, -218]}},
  {x: 90, d: 0.09, c: P('today', 'm', 34, 41, 'african'), seed: 3},
  {x: 560, d: 0.17, c: P('medieval_west', 'f', 38, 57, 'european'), seed: 4}, {x: 250, d: 0.2, c: P('byzantium', 'm', 45, 63, 'greek'), seed: 5}, {x: 1000, d: 0.2, c: P('today', 'f', 27, 77, 'eastAsian'), seed: 6},
  {x: 700, d: 0.27, c: P('today', 'm', 61, 85, 'southAsian'), seed: 7}, {x: 60, d: 0.3, c: P('herodianJudea', 'f', 30, 91, 'israelite'), seed: 8}, {x: 412, d: 0.31, c: P('egyptNewKingdom', 'm', 40, 103, 'egyptian'), seed: 9},
  {x: 880, d: 0.36, c: P('c18_c19', 'm', 36, 117, 'european'), seed: 10}, {x: 586, d: 0.4, c: P('persian', 'm', 50, 121, 'persian'), seed: 11}, {x: 210, d: 0.42, c: P('today', 'f', 22, 131, 'african'), seed: 12},
  {x: 1010, d: 0.45, c: P('hellenistic', 'f', 33, 143, 'greek'), seed: 13}, {x: 742, d: 0.48, c: P('medieval_west', 'm', 29, 151, 'european'), seed: 14}, {x: 356, d: 0.5, c: P('today', 'm', 10, 163, 'eastAsian'), seed: 15}, {x: 90, d: 0.52, c: P('byzantium', 'f', 51, 171, 'greek'), seed: 16},
  ...Array.from({length: 30}, (_, i): Man => { const d = 0.56 + 0.44 * Math.pow(i / 29, 0.9), eras: CastEra[] = ['today', 'herodianJudea', 'medieval_west', 'byzantium', 'c18_c19', 'persian', 'hellenistic', 'c20'], pe: (CastPeople | undefined)[] = ['african', 'israelite', 'european', 'greek', 'european', 'persian', 'greek', 'southAsian'];
    return {x: ((i * 397 + 130 * h1(i, 3)) % 1140) - 30, d, c: P(eras[i % 8], h1(i, 5) > 0.5 ? 'f' : 'm', [24, 37, 52, 9, 66, 43, 31][i % 7], 200 + i * 13, pe[i % 8]), seed: 20 + i}; }),
];
const CHILD26 = P('today', 'f', 8, 401, 'southAsian');
/** the low cloud over them: soft heavy rolls, darker below, that close up toward the horizon */
const Deck: React.FC<{k: number; t: number}> = ({k, t}) => (
  <g>
    <defs><filter id="deck1" x="-10%" y="-30%" width="120%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.009" numOctaves={4} seed={11} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={170} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation={12} /></filter></defs>
    <g filter="url(#deck1)">{Array.from({length: 7}, (_, r) => { const y = [-90, 40, 190, 345, 480, 590, 680][r], h = [150, 150, 140, 120, 92, 70, 50][r], n = 3 + r; return <g key={r}>{Array.from({length: n + 1}, (_q, i) => { const x = ((i + 0.5 * (r % 2)) / n) * 1080 + 90 * (h1(i, r + 60) - 0.5) + 6 * t * (1 - r * 0.1), w = (1080 / n) * (0.62 + 0.3 * h1(i, r + 70)); return <g key={i}><ellipse cx={x} cy={y} rx={w} ry={h * 0.62} fill="#5E6772" opacity={0.62} /><ellipse cx={x - w * 0.12} cy={y - h * 0.3} rx={w * 0.78} ry={h * 0.3} fill={mixHex('#98A2AC', '#D8CDB4', 0.5 * k)} opacity={0.6} /></g>; })}</g>; })}</g>
  </g>
);
/** the break in the cloud: a long ragged rent, low and wide, its lower edge lit. It opens with k. */
const Rent: React.FC<{k: number; t: number}> = ({k, t}) => {
  const edge = (g: 1 | -1, grow: number) => Array.from({length: 41}, (_, i) => { const u = i / 40, x = -120 + u * 1320, prof = Math.pow(Math.sin(Math.PI * c01((u - 0.02) / 0.96)), 0.7), jag = 34 * (h1(i, g + 5) - 0.5) + 26 * Math.sin(i * 0.9 + g + t * 0.12); return [x, 330 - 60 * (u - 0.4) + g * (grow * prof * k + jag * k * prof)] as Pt; });
  const poly = (grow: number) => `M ${[...edge(-1, grow), ...edge(1, grow * 0.8).reverse()].map((p) => p.map(f1).join(' ')).join(' L ')} Z`;
  return k <= 0.01 ? null : (
    <g>
      <defs><filter id="rent1" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={4} seed={7} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={150} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation={7} /></filter><filter id="rent2" x="-20%" y="-80%" width="140%" height="260%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={4} seed={7} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={150} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation={34} /></filter></defs>
      <path d={poly(150)} fill="#F6CF8C" opacity={0.75 * k} filter="url(#rent2)" /><path d={poly(86)} fill="#FFE9B8" opacity={c01(1.4 * k)} filter="url(#rent1)" /><path d={poly(44)} fill="#FFF8E4" opacity={c01(1.3 * k)} filter="url(#rent1)" />
    </g>
  );
};
export const HillShot: React.FC<{t: number}> = ({t}) => {
  const u = ease((t - CUT[26]) / (LT.peak - CUT[26] - 0.1)), rise = lerp(-86, 26, u) + 5 * c01((t - LT.peak) / 2), plan = lightPlan({view: {f: 2262, horizon: 1040}, from: {az: 340, height: 48, kind: 'overcast'}, t});
  const one = (m: Man, el: (p: {x: number; y: number; scale: number}) => React.ReactNode) => el({x: m.x, y: slopeY(m.x, m.d), scale: sizeAt(m.d) * 0.98});
  return (
    <AbsoluteFill style={{background: '#6E747C'}}><LampstandStyle people="2027">
      <LightReveal t={t} times={LT} source={[590, 285]} size={[430, 46]} angle={92} spread={78} flash={0.2} hush={0.22} seed="faith26" color="#FFE6B4">
        {(k: number) => {
          const bright = `brightness(${(0.74 + 0.3 * k).toFixed(3)})`, L = {x: 560, y: 1500, ang: 3, w: 980, n: 7, seed: 9, k, t, open: 1.6, from: 330};
          return (
            <AbsoluteFill style={{transform: `translateY(${rise.toFixed(2)}px) scale(1.1)`, transformOrigin: '540px 900px'}}>
              <div style={{position: 'absolute', inset: 0, filter: `brightness(${(0.74 + 0.08 * k).toFixed(3)}) saturate(0.9)`}}><LandscapeShot spec={HILL} t={t} id="f26" /></div>
              <Svg><Deck k={k} t={t} /><Rent k={k} t={t} /></Svg>
              <Svg><Shafts id="f26a" {...L} color="#FFE3A8" blur={18} k={0.85 * k} /></Svg>
              <Svg>
                <defs><linearGradient id="hill26" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A39B62" /><stop offset="0.35" stopColor="#7F8250" /><stop offset="1" stopColor="#4C5636" /></linearGradient></defs>
                <g style={{filter: bright}}>
                  <path d={`M -80 2100 L ${Array.from({length: 40}, (_, i) => { const x = -80 + i * 32; return `${x} ${f1(slopeY(x, 1) - 6)}`; }).join(' L ')} L 1180 2100 Z`} fill="url(#hill26)" stroke={INK} strokeWidth={4} />
                  {Array.from({length: 120}, (_, i) => { const d = h1(i, 41), x = h1(i, 42) * 1180 - 50, y = slopeY(x, d), z = sizeAt(d) * 40; return <path key={i} d={`M ${f1(x - z * 0.5)} ${f1(y)} q ${f1(z * 0.1)} ${f1(-z * 0.6)} ${f1(-z * 0.1)} ${f1(-z)} M ${f1(x)} ${f1(y)} q 0 ${f1(-z * 0.7)} ${f1(z * 0.15)} ${f1(-z * 1.2)} M ${f1(x + z * 0.4)} ${f1(y)} q ${f1(z * 0.1)} ${f1(-z * 0.5)} ${f1(z * 0.4)} ${f1(-z * 0.8)}`} fill="none" stroke={i % 3 ? '#4E5A34' : '#B4AE74'} strokeWidth={Math.max(1.5, z * 0.09)} strokeLinecap="round" opacity={0.7} />; })}
                </g>
                <InLight id="f26i" {...L} gain={0.24}><g style={{filter: bright}}>
                  {[...CROWD].sort((a, b) => b.d - a.d).map((m, i) => (
                    <g key={i}>{one(m, (p) => <Lit plan={plan} at={{X: 0, Y: 0, Z: 8, h: 1.75}} shadow={false} dim={0.2} edge={2}>
                      <ellipse cx={p.x} cy={p.y + 2} rx={110 * p.scale} ry={18 * p.scale} fill="#1A1C10" opacity={0.4} />
                      {m.seed === 2 ? <BackPerson who={CHILD26} x={p.x - 178 * p.scale} y={p.y + 8} scale={p.scale} t={t} seed={31} hands={{l: [-100, -218], r: [100, -218]}} shadow={false} /> : null}
                      <BackPerson who={m.c} {...p} t={t} seed={m.seed} hands={m.hands ?? {l: [-104, -218], r: [104, -218]}} {...(m.hands ? {trueHand: {l: {kind: 'rest', mirror: true, palm: [90, -62]}}} : {})} shadow={false} tilt={-2 + 4 * h1(m.seed, 8)} />
                    </Lit>)}</g>))}
                  <Lit plan={plan} at={{X: 0, Y: 0, Z: 6, h: 1.75}} shadow={false} dim={0.2} edge={2}><ellipse cx={372} cy={1800} rx={150} ry={24} fill="#1A1C10" opacity={0.4} />
                    <Reader x={372} y={1796} scale={1.18} t={t} seed={1} back hands={{l: [-104, -218], r: [104, -218]}} shadow={false} life={{groundShadow: false}} /><ReaderNape x={372} y={1796} scale={1.18} t={t} seed={1} /></Lit>
                </g></InLight>
                <Shafts id="f26b" {...L} color="#FFE3A8" blur={30} k={0.2 * k} />
              </Svg>
            </AbsoluteFill>
          );
        }}
      </LightReveal>
    </LampstandStyle></AbsoluteFill>
  );
};
void FAITH_BODY; void sm; void shotEnd;
