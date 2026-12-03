import React from 'react';
import {random} from 'remotion';
import {Cam, Layer} from '../components/Cam';
import {uidOf} from '../props/Nature';
import {Hand, Look, Person} from '../characters/Person';
import {Flame} from '../moral/MoralProps';
import {Cypress, Sleeve} from '../moral/MoralBackgrounds';
import {Birds} from '../props/Scenery';
import {Glow, Shade} from '../god2/God2Scenes';
import {FormShade, TexPath, TexRect} from '../components/Tex';
import {ShotProps, lip} from './sackTimes';
import {ATHENS_BISHOP, BARTHOLOMEW, INNOCENT, JPII, KNIGHT} from './SackCast';
import {Banner, ByzChurch, CandleStand, Contract, Embers, KiteShield, Lectern, QuillHeld, SilFilter, Smoke} from './SackScenes';
import {BgVideo} from '../god2/God2Scenes';
import {AthensView, AxeHeld, BrokenChair, BrokenLamp, Candlestick, Chalice, CityRow, Equine, FallenIcon, FloorDebris, HagiaSophiaExt, INK, LandWalls, SmokeColumn, ThreeBar, TornCurtain} from './SackSets';

/* sack1204 v3 scenes (owner review 2026-12-03). Wider framing so the action reads, textured sets, realistic animals,
   the altar smashed with an axe and a war hammer held in both hands, a clear "time passes" beat for 2001. */
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const p01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const eo = (u: number) => 1 - Math.pow(1 - cl(u), 3);
const eio = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const R = (s: string) => random(s);
type Pt = [number, number];
const lerp2 = (a: Pt, b: Pt, u: number): Pt => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];

/** Outlined place/year stamp (no box), pops in. Drawn in screen space. */
export const PlaceStamp: React.FC<{t: number; t0: number; t1: number; text: string; sub?: string; y?: number}> = ({t, t0, t1, text, sub, y = 1390}) => {
  if (t < t0 || t > t1) return null;
  const pop = 0.9 + 0.1 * eo(p01(t, t0, t0 + 0.1));
  return (
    <g transform={`translate(540 ${y}) scale(${pop})`} style={{fontFamily: "'Cinzel', serif", fontWeight: 700}}>
      <text x={0} y={0} textAnchor="middle" fontSize={64} fill="#F4E6C0" stroke="#140E0A" strokeWidth={12} paintOrder="stroke" letterSpacing={6}>{text}</text>
      {sub && <text x={0} y={58} textAnchor="middle" fontSize={40} fill="#E6C65C" stroke="#140E0A" strokeWidth={9} paintOrder="stroke" letterSpacing={8}>{sub}</text>}
    </g>
  );
};

/* ============================== S1 hook: shield → the city in glory → fire → the army ============================== */
/** Kite shield seen from the FRONT: no hand shows (it is held by straps on the back). Painted wood under a worn red cross,
    iron rim with rivets, sword gouges, a scorch mark, curved-surface shading and the fire's rim light on its edge. */
export const KiteShieldPro: React.FC<{x: number; y: number; s?: number; r?: number; fire?: number}> = ({x, y, s = 1, r = 0, fire = 1}) => {
  const id = uidOf();
  const d = 'M 0 -120 Q 76 -118 84 -66 Q 82 44 0 158 Q -82 44 -84 -66 Q -76 -118 0 -120 Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <defs>
        <clipPath id={`${id}c`}><path d={d} /></clipPath>
        <linearGradient id={`${id}cv`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.45} /><stop offset="0.3" stopColor="#000" stopOpacity={0.05} /><stop offset="0.42" stopColor="#FFF" stopOpacity={0.12} /><stop offset="0.62" stopColor="#000" stopOpacity={0.08} /><stop offset="1" stopColor="#000" stopOpacity={0.5} /></linearGradient>
        <linearGradient id={`${id}fl`} x1="1" y1="0" x2="0" y2="0.4"><stop offset="0" stopColor="#FF8A30" stopOpacity={0.6 * fire} /><stop offset="0.35" stopColor="#FF8A30" stopOpacity={0} /></linearGradient>
      </defs>
      <path d={d} fill="#E4D9C2" />
      <g clipPath={`url(#${id}c)`}>
        <TexPath d="M -100 -140 L 100 -140 L 100 180 L -100 180 Z" name="wood" s={0.18} rot={90} blend="multiply" o={0.32} />
        {/* the painted cross, its edges chipped */}
        <path d="M -15 -130 L 15 -130 L 15 -62 L 90 -62 L 90 -32 L 15 -32 L 15 170 L -15 170 L -15 -32 L -90 -32 L -90 -62 L -15 -62 Z" fill="#A81E16" />
        <TexPath d="M -15 -130 L 15 -130 L 15 -62 L 90 -62 L 90 -32 L 15 -32 L 15 170 L -15 170 L -15 -32 L -90 -32 L -90 -62 L -15 -62 Z" name="cloth" s={0.12} blend="multiply" o={0.35} />
        {[[14, -100, 5], [-15, -10, 6], [60, -33, 5], [-70, -60, 4], [15, 60, 7], [-14, 120, 5], [40, -62, 4]].map(([cx, cy, rr], i) => <ellipse key={i} cx={cx} cy={cy} rx={rr} ry={rr * 0.6} fill="#D8CBB0" />)}
        <TexPath d="M -100 -140 L 100 -140 L 100 180 L -100 180 Z" name="grime" s={0.25} blend="multiply" o={0.55} />
        {/* sword gouges (dark cut + lit lip) and a scorch at the lower right */}
        {[[-64, -90, -20, -70], [30, 10, 70, -14], [-40, 70, -6, 96], [10, -110, 44, -96]].map(([x1, y1, x2, y2], i) => (
          <g key={i}><path d={`M ${x1} ${y1} L ${x2} ${y2}`} stroke="#3A2A1C" strokeWidth={3.5} strokeLinecap="round" /><path d={`M ${x1} ${y1 - 2.5} L ${x2} ${y2 - 2.5}`} stroke="#FFF4DC" strokeWidth={1.4} opacity={0.7} strokeLinecap="round" /></g>
        ))}
        <ellipse cx={46} cy={100} rx={44} ry={36} fill="#2A1A10" opacity={0.35} />
        <rect x={-100} y={-140} width={200} height={320} fill={`url(#${id}cv)`} />
        <rect x={-100} y={-140} width={200} height={320} fill={`url(#${id}fl)`} />
      </g>
      {/* iron rim + rivets, fire catching the right edge */}
      <path d={d} fill="none" stroke={INK} strokeWidth={12} />
      <path d={d} fill="none" stroke="#7E848A" strokeWidth={7} />
      <path d="M 0 -120 Q 76 -118 84 -66 Q 82 44 0 158" fill="none" stroke="#FFB060" strokeWidth={3} opacity={0.8 * fire} />
      {[[-60, -100], [60, -100], [-80, -40], [80, -40], [-60, 40], [60, 40], [-30, 100], [30, 100]].map(([a, b], i) => (
        <g key={i}><circle cx={a} cy={b} r={4.5} fill="#5A5E64" stroke={INK} strokeWidth={1.5} /><circle cx={a - 1.2} cy={b - 1.2} r={1.6} fill="#E8ECEF" /></g>
      ))}
    </g>
  );
};
/** Hook (0–1.4 s): a crusader stares at the viewer, red-cross shield up, Hagia Sophia burning behind him (its cross still
    on the dome) — the whole paradox in frame 1. The shield is snapped up into place on frame 1 (clank), then a punch-in
    to his eyes at 0.7 s. */
const HookShield: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  const f = 0.8 + 0.2 * Math.sin(t * 11) * Math.sin(t * 7.3);
  const up = t < 0.17 ? 1 - eo(t / 0.17) : 0;
  const settle = Math.sin(p01(t, 0.17, 0.4) * Math.PI) * 6;
  const shY = 1830 + up * 70 - settle;
  return (
    <Cam t={t} keys={[{t: 0, x: 540, y: 1010, z: 1.06}, {t: 0.66, x: 540, y: 1000, z: 1.12, ease: 'sine'}, {t: 0.86, x: 545, y: 1290, z: 1.6, ease: 'expo'}, {t: 1.4, x: 548, y: 1295, z: 1.66, ease: 'sine'}]}
      shake={[[0.16, 9, 0.3], [0.84, 7, 0.25]]}>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E0506" /><stop offset="0.3" stopColor="#3A0E0A" /><stop offset="0.5" stopColor="#B83A14" /><stop offset="0.6" stopColor="#FF8A30" /><stop offset="0.66" stopColor="#FFC060" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
      {[[160, 420, 0], [900, 360, 1], [420, 300, 2], [700, 480, 3]].map(([x, y, k]) => <SmokeColumn key={k} x={x} y={y + 700} t={t + k * 2.1 + 3} s={0.9} o={0.7} seed={k + 30} lean={-0.4} h={1100} col="#1A1012" />)}
      {/* Hagia Sophia burning, its three-bar cross still on the dome */}
      <g filter={`url(#${id}dk)`}><defs><filter id={`${id}dk`}><feColorMatrix type="matrix" values="0.32 0 0 0 0.02  0 0.22 0 0 0  0 0 0.2 0 0  0 0 0 1 0" /></filter></defs>
        <HagiaSophiaExt cx={540} by={1250} s={1.05} t={t} burn={1} haze={0} />
      </g>
      {/* fire rising from the streets around its base (mostly behind the knight) */}
      {Array.from({length: 18}, (_, i) => <Flame key={i} x={150 + R('hfx' + i) * 780} y={1250 + R('hfy' + i) * 60} s={1.4 + R('hfs' + i) * 2.8} t={t + i * 0.37} seed={i} glow={0.12} />)}
      <Embers t={t + 2} n={70} seed="hk4" y0={1900} y1={200} />
      {/* the knight, backlit by the fire: rim glow behind him, eyes on the viewer */}
      <Glow x={540} y={1330} r={420} col="#FF8A3A" o={0.55 * f} />
      <Person look={KNIGHT(0)} x={540} y={2290} scale={1.4} t={t} seed={201} hideBelow expression="stern" hands={{l: [-60, -330], r: [60, -330]}} lookX={0} lookY={0} />
      <Shade lights={[{x: 540, y: 700, r: 650}]} dark={0.18} />
      <KiteShieldPro x={560} y={shY} s={2.55} r={-5} fire={f} />
    </Cam>
  );
};
const CityArmy: React.FC<{t: number; T: ShotProps['T']}> = ({t, T}) => {
  const fire = eo(p01(t, T.looted - 0.05, T.looted + 0.9));
  const hy = 960;
  const id = uidOf();
  return (
    <Cam t={t} keys={[
      {t: 1.4, x: 540, y: 880, z: 1.52}, {t: T.looted - 0.08, x: 520, y: 870, z: 1.6, ease: 'sine'}, {t: T.looted + 0.22, x: 520, y: 860, z: 1.72, ease: 'expo'},
      {t: 4.45, x: 530, y: 880, z: 1.7, ease: 'sine'}, {t: T.wearing - 0.1, x: 540, y: 1330, z: 1.55, ease: 'cubic'},
      {t: T.wearing + 0.22, x: 290, y: 1430, z: 2.0, ease: 'expo'}, {t: T.wearing + 0.62, x: 292, y: 1425, z: 2.04, ease: 'sine'}, {t: T.crusaders - 0.12, x: 540, y: 960, z: 1.0, ease: 'expo'}, {t: T.crusaders, x: 540, y: 960, z: 1.0}]}
      shake={[[T.looted + 0.05, 7, 0.35], [T.wearing + 0.15, 9, 0.35]]}>
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C2440" /><stop offset="0.3" stopColor="#5A4A6E" /><stop offset="0.46" stopColor="#E0946A" /><stop offset="0.52" stopColor="#F6C98A" /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A0A08" /><stop offset="0.35" stopColor="#8A2010" /><stop offset="0.52" stopColor="#FF7A2A" /></linearGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
      <rect x={-200} y={-200} width={1480} height={1400} fill={`url(#${id}f)`} opacity={fire * 0.85} />
      <Glow x={860} y={hy - 60} r={500} col="#FFE0A0" o={0.8 * (1 - fire * 0.6)} />
      <circle cx={860} cy={hy - 70} r={46} fill="#FFF0C8" opacity={1 - fire * 0.7} />
      {[[200, 300, 260], [700, 230, 300], [980, 360, 200]].map(([x, y, r], i) => <ellipse key={i} cx={x + t * 6} cy={y} rx={r} ry={34} fill="#F4C8A0" opacity={0.45 * (1 - fire)} />)}
      <Layer depth={0.85}>
        <path d={`M -200 ${hy - 40} Q 200 ${hy - 110} 520 ${hy - 70} Q 800 ${hy - 120} 1280 ${hy - 50} L 1280 ${hy + 40} L -200 ${hy + 40} Z`} fill="#9A7A80" />
        <CityRow y={hy - 30} s={0.5} t={t} seed="far" tone={0.38} fire={fire * 0.6} churches={[160, 900]} />
      </Layer>
      {/* Hagia Sophia on the first hill */}
      <HagiaSophiaExt cx={470} by={hy + 30} s={0.95} t={t} sun={1} burn={fire * 0.6} haze={0.08} />
      {/* the porphyry Column of Constantine */}
      <g>
        <path d={`M 792 ${hy + 50} L 796 ${hy - 300} L 824 ${hy - 300} L 828 ${hy + 50} Z`} fill="#7A2630" stroke={INK} strokeWidth={3} />
        <TexPath d={`M 792 ${hy + 50} L 796 ${hy - 300} L 824 ${hy - 300} L 828 ${hy + 50} Z`} name="porphyry" s={0.15} blend="multiply" o={0.6} />
        {[0.2, 0.4, 0.6, 0.8].map((f, i) => <rect key={i} x={792} y={hy + 50 - 350 * f} width={36} height={6} fill="#C9A23A" stroke={INK} strokeWidth={1.5} />)}
        <rect x={786} y={hy - 312} width={48} height={14} fill="#D8C8A8" stroke={INK} strokeWidth={2} />
        <ThreeBar x={810} y={hy - 312} s={0.7} />
      </g>
      <CityRow y={hy + 50} s={0.72} t={t} seed="mid" tone={0.12} fire={fire * 0.8} churches={[120, 1010]} />
      {/* the aqueduct of Valens */}
      <g>
        <path d={`M -100 ${hy + 40} L -100 ${hy - 40} L 330 ${hy - 40} L 330 ${hy + 40} Z`} fill="#C2A884" stroke={INK} strokeWidth={2.5} />
        <TexPath d={`M -100 ${hy + 40} L -100 ${hy - 40} L 330 ${hy - 40} L 330 ${hy + 40} Z`} name="stone_ashlar" s={0.12} blend="multiply" o={0.7} />
        {Array.from({length: 9}, (_, k) => <path key={k} d={`M ${-90 + k * 48} ${hy + 42} L ${-90 + k * 48} ${hy} Q ${-70 + k * 48} ${hy - 26} ${-50 + k * 48} ${hy} L ${-50 + k * 48} ${hy + 42} Z`} fill="#5A3E36" />)}
      </g>
      <CityRow y={hy + 140} s={0.95} t={t} seed="near" fire={fire} churches={[560]} />
      {/* smoke columns rising once the city is set on fire */}
      {fire > 0 && [[260, 0], [520, 1], [700, 2], [930, 3], [120, 4]].map(([x, k]) => <SmokeColumn key={k} x={x} y={hy + 60} t={t + k * 1.7} s={0.6 + 0.5 * fire} o={0.7 * fire} seed={k} h={1000} />)}
      <LandWalls y={hy + 270} s={1.05} t={t} fire={fire} />
      {/* the field before the walls: trampled dry grass and earth */}
      <path d={`M -200 ${hy + 270} L 1280 ${hy + 270} L 1280 2200 L -200 2200 Z`} fill="#5A4A34" />
      <TexPath d={`M -200 ${hy + 270} L 1280 ${hy + 270} L 1280 2200 L -200 2200 Z`} name="grass_dry" s={0.5} sy={0.6} o={0.85} />
      <TexPath d={`M -200 ${hy + 420} L 1280 ${hy + 380} L 1280 2200 L -200 2200 Z`} name="dirt" s={0.6} sy={0.5} o={0.55} />
      <FormShade d={`M -200 ${hy + 270} L 1280 ${hy + 270} L 1280 2200 L -200 2200 Z`} top={0.35} bottom={0} />
      <Glow x={540} y={hy + 260} r={900} col="#FF7A2A" o={0.45 * fire} />
      {/* the crusader army camped before the walls: tents, banners, horses, ranks of knights */}
      {[60, 250, 830, 1010].map((x, i) => (
        <g key={i}>
          <path d={`M ${x - 70} ${hy + 380} L ${x} ${hy + 290} L ${x + 70} ${hy + 380} Z`} fill={i % 2 ? '#E9E2D2' : '#D8CCB0'} stroke={INK} strokeWidth={3} />
          <TexPath d={`M ${x - 70} ${hy + 380} L ${x} ${hy + 290} L ${x + 70} ${hy + 380} Z`} name="cloth" s={0.2} blend="multiply" o={0.7} />
          {[-40, 0, 40].map((d, j) => <path key={j} d={`M ${x} ${hy + 290} L ${x + d * 1.6} ${hy + 380}`} stroke="#B8231A" strokeWidth={j === 1 ? 8 : 3} opacity={j === 1 ? 1 : 0.5} />)}
          <path d={`M ${x} ${hy + 290} L ${x} ${hy + 262}`} stroke="#3A2414" strokeWidth={4} />
        </g>
      ))}
      {[[150, 0.32, false], [930, 0.32, true]].map(([x, s, f], i) => <Equine key={i} x={x as number} y={hy + 470} s={s as number} t={t} kind="horse" flip={f as boolean} caparison="#ECE6D8" seed={i} coat={i ? '#8A6440' : '#4A3426'} />)}
      {[40, 170, 300, 420, 650, 770, 900, 1040].map((x, i) => <Person key={i} look={KNIGHT(i)} x={x} y={hy + 560} scale={0.3} t={t} seed={10 + i} expression="determined" hold={{l: <KiteShield x={10} y={70} s={0.72} r={-4} fire={0.3} />}} />)}
      {[80, 360, 700, 990].map((x, i) => <Banner key={i} x={x} y={hy + 700} h={480} t={t} seed={i} />)}
      {[110, 300, 790, 980].map((x, i) => <Person key={'m' + i} look={KNIGHT(i + 1)} x={x} y={hy + 760} scale={0.48} t={t} seed={20 + i} expression="determined" lookX={i < 2 ? 0.3 : -0.3} hold={{l: <KiteShield x={10} y={70} s={0.72} r={-4} fire={0.5} />}} />)}
      {[[230, 0], [860, 2]].map(([x, k], i) => (
        <Person key={'f' + i} look={KNIGHT(k)} x={x} y={1850} scale={0.82} t={t} seed={30 + i} expression="determined" lookX={i ? -0.3 : 0.3} lookY={-0.2} pitch={-0.15} hold={{l: <KiteShield x={10} y={70} s={0.72} r={-4} fire={0.7} />}} />
      ))}
      <Embers t={t} n={30 + Math.round(fire * 30)} seed="ca" y0={hy + 300} y1={0} />
      <Shade lights={[{x: 540, y: 900, r: 1000}]} dark={0.15 + 0.15 * fire} />
    </Cam>
  );
};
export const S1v3: React.FC<ShotProps> = ({t, T}) => (
  <g>
    {t < 1.4 ? <HookShield t={t} /> : <CityArmy t={t} T={T} />}
    <PlaceStamp t={t} t0={1.45} t1={T.looted - 0.1} text="CONSTANTINOPLE" />
  </g>
);

/* ============================== S2 the oath: "sworn to free Jerusalem" ============================== */
const LEGATE: Look = {skin: '#E2B690', skinShade: '#C08E68', robe: '#ECE6D8', robeShade: '#CFC6B2', sleeves: 'wide', sleeveColor: '#ECE6D8',
  himation: '#7A1F1F', hair: '#4A3A2C', hairStyle: 'short', beard: 'short', beardColor: '#4A3A2C', face: {eyeShape: 'deep', nose: 'long', lines: true, eyeGap: 40, brow: 1.1} as Look['face']};
/** Sword hilt at the hip, gripped (cross-shaped guard); the scabbard runs down out of frame. */
const HiltHeld: React.FC = () => (
  <g>
    <path d="M 4 10 L 10 260" stroke={INK} strokeWidth={30} strokeLinecap="round" />
    <path d="M 4 10 L 10 260" stroke="#4A3020" strokeWidth={20} strokeLinecap="round" />
    <path d="M -40 14 L 50 6" stroke={INK} strokeWidth={20} strokeLinecap="round" />
    <path d="M -40 14 L 50 6" stroke="#A8B0B6" strokeWidth={11} strokeLinecap="round" />
    <path d="M 0 0 L -2 -46" stroke="#5A3A22" strokeWidth={14} strokeLinecap="round" />
    <circle cx={-2} cy={-54} r={13} fill="#C9A23A" stroke={INK} strokeWidth={4} />
  </g>
);
const ProcessionalCross: React.FC = () => (
  <g>
    <path d="M 0 140 L 0 -560" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M 0 140 L 0 -560" stroke="#7A5232" strokeWidth={12} strokeLinecap="round" />
    <path d="M -70 -480 L 70 -480 M 0 -560 L 0 -360" stroke={INK} strokeWidth={30} strokeLinecap="round" />
    <path d="M -70 -480 L 70 -480 M 0 -560 L 0 -360" stroke="#E0BE4A" strokeWidth={18} strokeLinecap="round" />
    {[[-70, -480], [70, -480], [0, -560], [0, -420]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill="#B8231A" stroke={INK} strokeWidth={3} />)}
  </g>
);
const JerusalemGlow: React.FC<{t: number; o: number; y: number}> = ({t, o, y}) => {
  const id = uidOf();
  return (
    <g opacity={o}>
      <defs><linearGradient id={`${id}j`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF6D8" /><stop offset="1" stopColor="#E8B860" /></linearGradient></defs>
      {Array.from({length: 11}, (_, k) => { const a = -Math.PI / 2 + (k - 5) * 0.2 + Math.sin(t * 0.4) * 0.02; return <path key={k} d={`M 540 ${y - 40} L ${540 + Math.cos(a - 0.05) * 1300} ${y - 40 + Math.sin(a - 0.05) * 1300} L ${540 + Math.cos(a + 0.05) * 1300} ${y - 40 + Math.sin(a + 0.05) * 1300} Z`} fill="#FFF0C0" opacity={0.12} />; })}
      <Glow x={540} y={y - 60} r={520} col="#FFE8A8" o={0.9} />
      {/* walls with towers and gates, the Tower of David, the dome of the Holy Sepulchre */}
      <path d={`M 120 ${y} L 120 ${y - 70} L 170 ${y - 70} L 170 ${y - 100} L 220 ${y - 100} L 220 ${y - 70} L 380 ${y - 70} L 380 ${y - 140} L 440 ${y - 140} L 440 ${y - 70} L 640 ${y - 70} L 640 ${y - 110} L 700 ${y - 110} L 700 ${y - 70} L 900 ${y - 70} L 900 ${y - 96} L 950 ${y - 96} L 950 ${y - 70} L 960 ${y - 70} L 960 ${y} Z`} fill={`url(#${id}j)`} stroke="#B88A3A" strokeWidth={2} />
      {Array.from({length: 40}, (_, k) => <rect key={k} x={124 + k * 21} y={y - 82} width={10} height={12} fill={`url(#${id}j)`} />)}
      <rect x={470} y={y - 150} width={120} height={80} fill="#FFF4D8" stroke="#B88A3A" strokeWidth={2} />
      <path d={`M 470 ${y - 150} Q 530 ${y - 250} 590 ${y - 150} Z`} fill="#FFF8E4" stroke="#B88A3A" strokeWidth={2} />
      <path d={`M 530 ${y - 200} L 530 ${y - 262} M 516 ${y - 244} L 544 ${y - 244}`} stroke="#C9962E" strokeWidth={6} strokeLinecap="round" />
      {Array.from({length: 5}, (_, k) => <rect key={k} x={484 + k * 22} y={y - 134} width={8} height={26} rx={4} fill="#D8B060" />)}
      <rect x={385} y={y - 190} width={50} height={52} fill="#FFF0CC" stroke="#B88A3A" strokeWidth={2} />
      <path d={`M 140 ${y + 10} Q 330 ${y - 40} 540 ${y} Q 760 ${y + 30} 960 ${y - 10} L 960 ${y + 60} L 140 ${y + 60} Z`} fill="#F6E2B0" opacity={0.9} />
      <ellipse cx={540} cy={y + 40 + Math.sin(t) * 4} rx={520} ry={40} fill="#FFF6E4" opacity={0.75} />
    </g>
  );
};
const Tent: React.FC<{x: number; y: number; s: number; col: string}> = ({x, y, s, col}) => {
  const d = `M ${x - 90 * s} ${y} L ${x - 70 * s} ${y - 90 * s} L ${x} ${y - 150 * s} L ${x + 70 * s} ${y - 90 * s} L ${x + 90 * s} ${y} Z`;
  return (
    <g>
      <path d={d} fill="#ECE4D2" stroke={INK} strokeWidth={3} />
      <TexPath d={d} name="cloth" s={0.2 * s} blend="multiply" o={0.75} />
      {[-60, -20, 20, 60].map((dx, i) => <path key={i} d={`M ${x} ${y - 150 * s} L ${x + dx * s * 1.4} ${y}`} stroke={col} strokeWidth={10 * s} opacity={i % 2 ? 0 : 0.9} />)}
      <path d={`M ${x + 20 * s} ${y} L ${x} ${y - 70 * s} L ${x - 20 * s} ${y} Z`} fill="#3A2A1C" />
      <path d={`M ${x - 90 * s} ${y} L ${x - 70 * s} ${y - 90 * s} L ${x + 70 * s} ${y - 90 * s}`} stroke={col} strokeWidth={6 * s} fill="none" />
      <path d={`M ${x} ${y - 150 * s} L ${x} ${y - 196 * s} L ${x + 40 * s} ${y - 184 * s} L ${x} ${y - 172 * s}`} fill={col} stroke={INK} strokeWidth={2} />
    </g>
  );
};
const oathHands = (t: number, t0: number): {l: Pt; r: Pt} => {
  const u = eio(p01(t, t0, t0 + 0.55));
  const over = Math.sin(p01(t, t0 + 0.4, t0 + 0.8) * Math.PI) * 10;
  return {l: lerp2([-94, -222], [-158, -548 - over], u), r: lerp2([92, -230], [62, -262], u)};
};
export const S2v3: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const vis = 0.55 + 0.45 * eo(p01(t, T.crusaders + 0.3, T.jerusalem + 0.2));
  const knights: [number, number, number, number, number][] = [[170, 2290, 1.22, 1, 0], [440, 2080, 0.92, 2, 0.08], [905, 2300, 1.26, 3, 0.16]];
  return (
    <Cam t={t} keys={[{t: T.crusaders, x: 540, y: 1180, z: 1.05}, {t: T.jerusalem - 0.35, x: 540, y: 1150, z: 1.1, ease: 'sine'}, {t: T.jerusalem + 0.3, x: 540, y: 1000, z: 1.3, ease: 'expo'}, {t: T.but, x: 540, y: 990, z: 1.34, ease: 'sine'}]}>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1E2A52" /><stop offset="0.3" stopColor="#7A5A78" /><stop offset="0.48" stopColor="#E89A5E" /><stop offset="0.6" stopColor="#FBD48A" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
      {[[150, 560, 300, 0.5], [820, 470, 360, 0.45], [480, 650, 420, 0.35], [980, 700, 260, 0.4]].map(([x, y, r, o], i) => (
        <g key={i} transform={`translate(${(t * (4 + i)) % 80 - 40} 0)`}>
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.16} fill="#F8C89A" opacity={o} />
          <ellipse cx={x + r * 0.3} cy={y - r * 0.08} rx={r * 0.6} ry={r * 0.14} fill="#FFE2B0" opacity={o} />
          <ellipse cx={x - r * 0.1} cy={y + r * 0.05} rx={r * 0.8} ry={r * 0.08} fill="#C8A0A0" opacity={o * 0.6} />
        </g>
      ))}
      <Layer depth={0.5}><g transform="translate(540 1040) scale(1.22) translate(-540 -1040)"><JerusalemGlow t={t} o={vis} y={1040} /></g></Layer>
      {/* far hills, then the camp on the plain */}
      <path d="M -200 1170 Q 200 1110 500 1150 Q 800 1100 1280 1160 L 1280 1300 L -200 1300 Z" fill="#9A8A88" />
      <path d="M -200 1230 Q 300 1190 700 1230 Q 1000 1250 1280 1220 L 1280 2200 L -200 2200 Z" fill="#6E6A48" />
      <TexPath d="M -200 1230 Q 300 1190 700 1230 Q 1000 1250 1280 1220 L 1280 2200 L -200 2200 Z" name="grass_dawn" s={0.4} sy={0.5} o={0.85} />
      <FormShade d="M -200 1230 L 1280 1230 L 1280 2200 L -200 2200 Z" top={0.15} bottom={0.45} />
      {[[80, 1300, 0.7, '#B8231A'], [300, 1280, 0.55, '#1F3A93'], [760, 1285, 0.6, '#B8231A'], [990, 1310, 0.75, '#C9A227']].map(([x, y, s, c], i) => <Tent key={i} x={x as number} y={y as number} s={s as number} col={c as string} />)}
      <Equine x={650} y={1380} s={0.42} t={t} kind="horse" caparison="#ECE6D8" seed={3} coat="#5A3A26" />
      <Equine x={250} y={1395} s={0.4} t={t} kind="horse" flip seed={5} coat="#8A6440" />
      {[60, 1020].map((x, i) => <Banner key={i} x={x} y={1640} h={640} t={t} seed={i + 4} />)}
      {/* the legate lifts the processional cross; the knights swear with the right hand raised, the left on the sword */}
      <Person look={LEGATE} x={640} y={1700} scale={0.62} t={t} seed={77} pose="staff" hold={{r: <ProcessionalCross />}} expression="solemn" lookX={-0.3} />
      {knights.map(([x, y, s, k, dl], i) => {
        const h = oathHands(t, T.crusaders + 0.9 + dl);
        return <Person key={i} look={KNIGHT(k)} x={x} y={y} scale={s} t={t} seed={70 + i} hideBelow expression="stern" hands={h} handShape={{l: 'open', r: 'grip'}} hold={{r: <HiltHeld />}}
          lookX={x < 540 ? 0.25 : -0.25} lookY={-0.35} pitch={-0.2} />;
      })}
      <Shade lights={[{x: 540, y: 900, r: 1000}]} dark={0.14} />
    </Cam>
  );
};

/* ============================== S6 for three days they stripped it bare ============================== */
const ChurchWall: React.FC<{t: number; bare: number}> = ({t, bare}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#4A3424" />
    <TexRect x={-200} y={-200} w={1480} h={1700} name="stone_ashlar" s={0.55} blend="multiply" o={0.55} />
    {/* round arches + upper windows */}
    {[160, 540, 920].map((x, i) => (
      <g key={i}>
        <path d={`M ${x - 120} 760 L ${x - 120} 420 Q ${x} 270 ${x + 120} 420 L ${x + 120} 760`} fill="none" stroke="#2E2018" strokeWidth={28} />
        <path d={`M ${x - 26} 560 L ${x - 26} 440 Q ${x} 410 ${x + 26} 440 L ${x + 26} 560 Z`} fill="#F2DCA8" opacity={0.9} />
      </g>
    ))}
    {[[540, 470, 150, 1500]].map(([x0, y0, x1, y1], i) => <path key={i} d={`M ${x0 - 24} ${y0} L ${x0 + 24} ${y0} L ${x1 + 260} ${y1} L ${x1 - 60} ${y1} Z`} fill="#FFF0C8" opacity={0.12} />)}
    {/* marble revetment band */}
    <rect x={-200} y={800} width={1480} height={640} fill="#C8C2B6" />
    <TexRect x={-200} y={800} w={1480} h={640} name="marble_grey" s={0.6} o={0.9} />
    {Array.from({length: 8}, (_, k) => <rect key={k} x={-180 + k * 190} y={820} width={170} height={600} fill="none" stroke="#7A746A" strokeWidth={5} />)}
    <rect x={-200} y={790} width={1480} height={20} fill="#C9A23A" stroke={INK} strokeWidth={3} />
    {/* what hung here: 3 icons in silver frames, 6 silver plates, a gold cross — or, once stripped, pale marks + empty hooks */}
    {[[150, 1010], [540, 980], [930, 1010]].map(([x, y], i) => (
      <g key={i}>
        {bare < 0.5 ? (
          <g>
            <rect x={x - 100} y={y - 130} width={200} height={260} fill="#D6DCE0" stroke={INK} strokeWidth={5} />
            <rect x={x - 80} y={y - 110} width={160} height={220} fill={['#7A1F1F', '#1F3A5F', '#2E5A44'][i]} />
            <TexRect x={x - 100} y={y - 130} w={200} h={260} name="grime" s={0.4} blend="multiply" o={0.4} />
            <path d={`M ${x - 40} ${y - 30} Q ${x} ${y - 90} ${x + 40} ${y - 30} L ${x + 40} ${y + 100} L ${x - 40} ${y + 100} Z`} fill="#4A3428" opacity={0.8} />
            {Array.from({length: 8}, (_, k) => <circle key={k} cx={x - 90 + (k % 4) * 60} cy={y + (k < 4 ? -120 : 120)} r={7} fill="#B8231A" stroke={INK} strokeWidth={2} />)}
          </g>
        ) : (
          <g>
            <rect x={x - 100} y={y - 130} width={200} height={260} fill="#E2DDD2" opacity={0.85} />
            <rect x={x - 100} y={y - 130} width={200} height={260} fill="none" stroke="#9A948A" strokeWidth={3} strokeDasharray="10 8" />
            {[-80, 80].map((dx, k) => <path key={k} d={`M ${x + dx} ${y - 138} l 0 14 l 8 0`} stroke="#5A5048" strokeWidth={5} fill="none" />)}
          </g>
        )}
      </g>
    ))}
    {Array.from({length: 6}, (_, k) => {
      const x = 40 + k * 200, y = 1300;
      return bare < 0.5 ? <g key={k}><rect x={x - 40} y={y - 60} width={80} height={110} fill="#C9D0D6" stroke={INK} strokeWidth={4} /><path d={`M ${x - 26} ${y - 40} L ${x + 26} ${y - 40} M ${x} ${y - 50} L ${x} ${y + 36}`} stroke="#8A949A" strokeWidth={6} /></g>
        : <g key={k}><rect x={x - 40} y={y - 60} width={80} height={110} fill="#DED8CC" /><circle cx={x - 32} cy={y - 52} r={4} fill="#3A3430" /><circle cx={x + 32} cy={y + 42} r={4} fill="#3A3430" /></g>;
    })}
    {/* floor */}
    <path d="M -200 1440 L 1280 1440 L 1280 2200 L -200 2200 Z" fill="#9A9084" />
    <TexPath d="M -200 1440 L 1280 1440 L 1280 2200 L -200 2200 Z" name="flagstone" s={0.6} sy={0.45} o={0.95} />
    <FormShade d="M -200 1440 L 1280 1440 L 1280 2200 L -200 2200 Z" top={0.35} bottom={0} />
  </g>
);
const Crowbar: React.FC<{ang: number}> = ({ang}) => (
  <g transform={`rotate(${ang})`}><path d="M 0 0 L 0 -150 Q 0 -168 -14 -170" stroke={INK} strokeWidth={14} fill="none" strokeLinecap="round" /><path d="M 0 0 L 0 -150 Q 0 -168 -14 -170" stroke="#5E646A" strokeWidth={7} fill="none" strokeLinecap="round" /></g>
);
const SackBag: React.FC = () => (
  <g><path d="M -40 10 Q -70 120 0 150 Q 70 120 40 10 Z" fill="#A08A5E" stroke={INK} strokeWidth={5} /><TexPath d="M -40 10 Q -70 120 0 150 Q 70 120 40 10 Z" name="cloth" s={0.2} blend="multiply" o={0.7} /><path d="M -20 14 L 20 14" stroke="#3A2A1A" strokeWidth={6} /><path d="M -10 10 L -6 -26 L 10 -26 L 14 10 Z" fill="#D6DCE0" stroke={INK} strokeWidth={3} /></g>
);
const IconCarried: React.FC = () => (
  <g transform="translate(20 -40)"><rect x={-70} y={-90} width={140} height={190} fill="#D6DCE0" stroke={INK} strokeWidth={5} /><rect x={-54} y={-74} width={108} height={158} fill="#7A1F1F" /><path d="M -26 -20 Q 0 -60 26 -20 L 26 70 L -26 70 Z" fill="#4A3428" opacity={0.8} /></g>
);
export const S6v3: React.FC<ShotProps> = ({t, T}) => {
  const bareT = T.stripped + 0.55;
  const bare = t >= bareT ? 1 : 0;
  const pry = p01(t, T.for3 + 0.3, T.stripped);
  const fall = p01(t, T.stripped - 0.05, T.stripped + 0.35);
  const walkX = (x0: number, v: number) => x0 + (t - T.for3) * v;
  const keys = bare
    ? [{t: bareT, x: 540, y: 1100, z: 1.18}, {t: T.inHagia, x: 540, y: 1060, z: 1.26, ease: 'sine' as const}]
    : [{t: T.for3, x: 540, y: 1180, z: 1.0}, {t: T.stripped - 0.3, x: 500, y: 1150, z: 1.08, ease: 'sine' as const}, {t: T.stripped + 0.1, x: 330, y: 1120, z: 1.3, ease: 'expo' as const}, {t: bareT, x: 320, y: 1110, z: 1.33, ease: 'sine' as const}];
  return (
    <Cam t={t} keys={keys} shake={[[T.stripped + 0.3, 6, 0.25]]}>
      <ChurchWall t={t} bare={bare} />
      <Glow x={540} y={500} r={700} col="#FFE6B0" o={0.3} />
      {!bare && <g>
        {/* the ladder + a looter prying off the silver revetment plate with a crowbar */}
        <path d="M 300 1460 L 380 900 M 400 1460 L 470 900" stroke="#5A3A20" strokeWidth={14} />
        {Array.from({length: 7}, (_, k) => <path key={k} d={`M ${307 + k * 11} ${1400 - k * 78} L ${405 + k * 10} ${1400 - k * 78}`} stroke="#5A3A20" strokeWidth={10} />)}
        <Person look={KNIGHT(1)} x={380} y={1320} scale={0.66} t={t} seed={91} back hands={{l: [-60, -560], r: [10, -570]}} handShape={{l: 'grip', r: 'grip'}} hold={{r: <Crowbar ang={-25 - 12 * Math.sin(pry * Math.PI * 4)} />}} />
        {fall < 1 && <g transform={`translate(${440 + fall * 30} ${1300 - 60 + fall * fall * 180}) rotate(${fall * 70})`}><rect x={-40} y={-60} width={80} height={110} fill="#C9D0D6" stroke={INK} strokeWidth={4} /><path d="M -26 -40 L 26 -40 M 0 -50 L 0 36" stroke="#8A949A" strokeWidth={6} /></g>}
        {/* two looters carrying an icon and a sack toward the door (walking right) */}
        <Person look={KNIGHT(2)} x={walkX(560, 120)} y={1720} scale={0.78} t={t} seed={92} walking pose="carry" hold={{r: <IconCarried />}} expression="determined" lookX={0.4} turn={0.4} />
        <Person look={KNIGHT(3)} x={walkX(760, 130)} y={1760} scale={0.8} t={t} seed={93} walking pose="carry" hold={{r: <SackBag />}} expression="determined" lookX={0.4} turn={0.4} />
        {/* a looter kneeling over a chest, filling a sack with chalices */}
        <Person look={KNIGHT(0)} x={150} y={1880} scale={0.82} t={t} seed={94} expression="determined" hands={{l: [-60, -300 + Math.sin(t * 5) * 20], r: [70, -280]}} handShape={{l: 'grip', r: 'grip'}} hold={{l: <Chalice x={0} y={10} s={0.8} />}} lookY={0.6} pitch={0.4} />
        <g><path d="M 230 1890 L 430 1890 L 420 1780 L 240 1780 Z" fill="#6A4428" stroke={INK} strokeWidth={5} /><TexPath d="M 230 1890 L 430 1890 L 420 1780 L 240 1780 Z" name="wood" s={0.3} blend="multiply" o={0.7} />
          <Chalice x={280} y={1780} s={0.7} /><Candlestick x={350} y={1780} s={0.5} r={20} /><Chalice x={395} y={1780} s={0.6} r={-15} /></g>
      </g>}
      {bare > 0 && <g>
        <path d="M 300 1460 L 380 900 M 400 1460 L 470 900" stroke="#5A3A20" strokeWidth={14} />
        {Array.from({length: 7}, (_, k) => <path key={k} d={`M ${307 + k * 11} ${1400 - k * 78} L ${405 + k * 10} ${1400 - k * 78}`} stroke="#5A3A20" strokeWidth={10} />)}
        <FloorDebris x0={-100} x1={1180} y0={1480} y1={1900} n={50} seed="bare" />
        <Candlestick x={760} y={1700} s={0.7} r={84} />
        {/* the last looter leaving through the bright doorway */}
        <path d="M 900 1460 L 900 1080 Q 990 990 1080 1080 L 1080 1460 Z" fill="#FFE6B0" />
        <g filter="url(#s6s)"><defs><SilFilter id="s6s" /></defs><Person look={KNIGHT(2)} x={990 + (t - bareT) * 30} y={1470} scale={0.42} t={t} seed={95} walking back pose="carry" hold={{r: <SackBag />}} /></g>
      </g>}
      {Array.from({length: 30}, (_, k) => { const u = (t * 0.05 + R('ds' + k)) % 1; return <circle key={k} cx={250 + R('dx' + k) * 500 + u * 60} cy={500 + u * 1000} r={2 + R('dr' + k) * 2} fill="#FFF0D0" opacity={0.5 * Math.sin(u * Math.PI)} />; })}
      <Shade lights={[{x: 540, y: 700, r: 1100}]} dark={0.28} />
    </Cam>
  );
};

/* ============================== Hagia Sophia interior (nave looking east) ============================== */
export const HSInteriorV3: React.FC<{t: number; light?: number; templonBroken?: boolean}> = ({t, light = 1, templonBroken}) => {
  const id = uidOf();
  const domeD = 'M 40 660 Q 40 60 540 40 Q 1040 60 1040 660 Z';
  const semi = 'M 140 1010 Q 150 690 540 670 Q 930 690 940 1010 Z';
  const apseS = 'M 340 1230 Q 350 1030 540 1020 Q 730 1030 740 1230 Z';
  return (
    <g>
      <defs>
        <radialGradient id={`${id}d`} cx="0.5" cy="0.95" r="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="0.7" stopColor="#000" stopOpacity={0.2} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient>
        <linearGradient id={`${id}r`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF4D0" stopOpacity={0.55} /><stop offset="1" stopColor="#FFF4D0" stopOpacity={0} /></linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.4} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#4A3220" />
      {/* main dome: gold mosaic, 40 ribs, a cross medallion, the ring of 40 windows */}
      <path d={domeD} fill="#C9A23A" />
      <TexPath d={domeD} name="gold" s={0.7} />
      <path d={domeD} fill={`url(#${id}d)`} stroke={INK} strokeWidth={6} />
      {Array.from({length: 21}, (_, k) => { const u = k / 20, xb = 40 + 1000 * u; return <path key={k} d={`M ${xb} 600 Q ${540 + (xb - 540) * 0.75} ${600 - 520 * Math.sin(Math.PI * u) * 0.9} 540 70`} stroke="#8A6A22" strokeWidth={5} fill="none" opacity={0.7} />; })}
      <circle cx={540} cy={170} r={70} fill="#E8C85A" stroke="#8A6A22" strokeWidth={6} />
      <path d="M 540 120 L 540 220 M 495 170 L 585 170" stroke="#5A3E14" strokeWidth={14} strokeLinecap="round" />
      <path d="M 40 600 L 1040 600 L 1040 666 L 40 666 Z" fill="#6A4A22" stroke={INK} strokeWidth={5} />
      {Array.from({length: 22}, (_, k) => <path key={k} d={`M ${62 + k * 45} 660 L ${62 + k * 45} 618 Q ${78 + k * 45} 596 ${94 + k * 45} 618 L ${94 + k * 45} 660 Z`} fill="#FFF6D8" opacity={0.95} />)}
      {/* pendentives with six-winged seraphim (feather shapes, faces hidden by wings as in the mosaics) */}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={sd < 0 ? 'M -200 666 L 40 666 Q 40 900 -200 1010 Z' : 'M 1280 666 L 1040 666 Q 1040 900 1280 1010 Z'} fill="#B8902E" stroke={INK} strokeWidth={5} />
          <TexPath d={sd < 0 ? 'M -200 666 L 40 666 Q 40 900 -200 1010 Z' : 'M 1280 666 L 1040 666 Q 1040 900 1280 1010 Z'} name="gold" s={0.5} blend="multiply" o={0.6} />
          {[0, 1, 2].map((k) => <path key={k} d={`M ${540 + sd * 560} 780 Q ${540 + sd * (520 - k * 30)} ${730 + k * 30} ${540 + sd * (470 - k * 40)} ${700 + k * 50} Q ${540 + sd * (520 - k * 10)} ${760 + k * 20} ${540 + sd * 560} 790 Z`} fill="#8A6A3A" opacity={0.75} />)}
        </g>
      ))}
      {/* great eastern arch, semidome with 5 windows, exedrae */}
      <path d="M 60 1020 L 60 700 Q 540 560 1020 700 L 1020 1020" fill="none" stroke="#5A3E22" strokeWidth={30} />
      <path d={semi} fill="#C9A23A" />
      <TexPath d={semi} name="gold" s={0.6} />
      <path d={semi} fill={`url(#${id}d)`} stroke={INK} strokeWidth={5} />
      {Array.from({length: 5}, (_, k) => <path key={k} d={`M ${300 + k * 120} 1000 L ${300 + k * 120} 950 Q ${318 + k * 120} 926 ${336 + k * 120} 950 L ${336 + k * 120} 1000 Z`} fill="#FFF4D0" />)}
      {[[-60, 300], [780, 1140]].map(([a, b], i) => <g key={i}><path d={`M ${a} 1120 Q ${a + 10} 870 ${(a + b) / 2} 860 Q ${b - 10} 870 ${b} 1120 Z`} fill="#B8902E" stroke={INK} strokeWidth={4} /><TexPath d={`M ${a} 1120 Q ${a + 10} 870 ${(a + b) / 2} 860 Q ${b - 10} 870 ${b} 1120 Z`} name="gold" s={0.5} blend="multiply" o={0.55} /></g>)}
      {/* galleries: two tiers of arcades on verde antico columns with marble revetment */}
      {[0, 1].map((row) => [-1, 1].map((sd) => Array.from({length: 3}, (_, k) => {
        const y0 = 1010 + row * 300, w = 120, x = sd < 0 ? -110 + k * w : 830 + k * w;
        return (
          <g key={row + '-' + sd + '-' + k}>
            <path d={`M ${x} ${y0 + 280} L ${x} ${y0 + 90} Q ${x + w / 2} ${y0 + 10} ${x + w} ${y0 + 90} L ${x + w} ${y0 + 280} Z`} fill="#20160F" />
            <rect x={x - 13} y={y0 + 60} width={26} height={230} fill="#2E5A44" stroke={INK} strokeWidth={3} />
            <TexRect x={x - 13} y={y0 + 60} w={26} h={230} name="verde" s={0.15} o={0.95} />
            <path d={`M ${x - 22} ${y0 + 46} L ${x + 22} ${y0 + 46} L ${x + 14} ${y0 + 66} L ${x - 14} ${y0 + 66} Z`} fill="#E8DCC0" stroke={INK} strokeWidth={2.5} />
          </g>
        );
      })))}
      {[1300, 1600].map((y, i) => <rect key={i} x={-200} y={y - 6} width={1480} height={14} fill="#D8CCB0" stroke={INK} strokeWidth={2} />)}
      {/* apse: smaller gold semidome + windows, marble wall */}
      <rect x={300} y={1020} width={480} height={600} fill="#C8C2B6" />
      <TexRect x={300} y={1020} w={480} h={600} name="marble_grey" s={0.45} />
      <path d={apseS} fill="#C9A23A" /><TexPath d={apseS} name="gold" s={0.5} /><path d={apseS} fill={`url(#${id}d)`} stroke={INK} strokeWidth={4} />
      {[0, 1, 2].map((k) => <path key={k} d={`M ${430 + k * 70} 1330 L ${430 + k * 70} 1270 Q ${450 + k * 70} 1244 ${470 + k * 70} 1270 L ${470 + k * 70} 1330 Z`} fill="#FFF4D0" opacity={0.9} />)}
      {/* light pouring from the dome windows */}
      {[[200, 660, 120, 1800], [470, 660, 430, 1900], [760, 660, 900, 1850], [960, 660, 1150, 1700]].map(([x0, y0, x1, y1], i) => (
        <path key={i} d={`M ${x0 - 30} ${y0} L ${x0 + 30} ${y0} L ${x1 + 130} ${y1} L ${x1 - 130} ${y1} Z`} fill={`url(#${id}r)`} opacity={(0.5 + 0.12 * Math.sin(t * 0.7 + i)) * light} />
      ))}
      {/* the silver templon screen and the ciborium over the altar */}
      <g>
        {[330, 750].map((x, i) => <rect key={i} x={x - 12} y={1330} width={24} height={300} fill="#D6DCE0" stroke={INK} strokeWidth={3} />)}
        <path d="M 310 1340 L 770 1340 L 770 1316 L 310 1316 Z" fill="#D6DCE0" stroke={INK} strokeWidth={3} />
        <path d="M 360 1316 Q 540 1180 720 1316 Z" fill="#C9D0D6" stroke={INK} strokeWidth={3} />
        <ThreeBar x={540} y={1214} s={0.7} />
        <rect x={430} y={1520} width={220} height={110} fill="#C9A23A" stroke={INK} strokeWidth={3} />
      </g>
      <g>
        {Array.from({length: 6}, (_, k) => (templonBroken && (k === 2 || k === 3)) ? null : <rect key={k} x={180 + k * 130} y={1560} width={14} height={180} fill="#D6DCE0" stroke={INK} strokeWidth={3} />)}
        <path d="M 170 1560 L 920 1560 L 920 1540 L 170 1540 Z" fill="#D6DCE0" stroke={INK} strokeWidth={3} />
        {Array.from({length: 5}, (_, k) => (templonBroken && k === 2) ? null : <rect key={k} x={200 + k * 130} y={1650} width={110} height={90} fill="#AEB6BC" stroke={INK} strokeWidth={2} />)}
      </g>
      {/* hanging lamps (polykandela) on long chains — gently swaying, little flames */}
      {Array.from({length: 9}, (_, k) => {
        const x = 60 + k * 120, y = 1180 + (k % 3) * 70, sw = Math.sin(t * 0.8 + k) * 3;
        return (
          <g key={k} transform={`rotate(${sw * 0.3} ${x} 660)`}>
            <path d={`M ${x} 660 L ${x} ${y}`} stroke="#5A4A2A" strokeWidth={2.5} opacity={0.8} />
            <ellipse cx={x} cy={y} rx={46} ry={11} fill="none" stroke="#B8902E" strokeWidth={5} />
            {[-34, -12, 12, 34].map((dx, j) => <g key={j}><circle cx={x + dx} cy={y + 4} r={6} fill="#A8DCD2" opacity={0.85} /><circle cx={x + dx} cy={y - 2} r={3} fill="#FFD27A" opacity={0.6 + 0.4 * Math.sin(t * 9 + j + k)} /></g>)}
          </g>
        );
      })}
      {/* floor: Proconnesian marble with the green 'rivers' */}
      <path d="M -200 1740 L 1280 1740 L 1280 2200 L -200 2200 Z" fill="#C8C4BA" />
      <TexPath d="M -200 1740 L 1280 1740 L 1280 2200 L -200 2200 Z" name="marble_grey" s={0.8} sy={0.35} />
      {[1800, 1900, 2050].map((y, i) => <path key={i} d={`M -200 ${y} L 1280 ${y + 6}`} stroke="#5E7A6A" strokeWidth={10 + i * 8} opacity={0.5} />)}
      <path d="M -200 1740 L 1280 1740 L 1280 1800 L -200 1800 Z" fill={`url(#${id}f)`} />
    </g>
  );
};

/* ============================== S7 In Hagia Sophia: the altar smashed (axe + war hammer, two-handed) ============================== */
type Swing = {raised: {l: Pt; r: Pt}; strike: {l: Pt; r: Pt}};
const AXE_SWING: Swing = {raised: {l: [10, -500], r: [50, -570]}, strike: {l: [-30, -440], r: [-100, -430]}};
const mirror = (s: Swing): Swing => ({raised: {l: [-s.raised.r[0], s.raised.r[1]], r: [-s.raised.l[0], s.raised.l[1]]}, strike: {l: [-s.strike.r[0], s.strike.r[1]], r: [-s.strike.l[0], s.strike.l[1]]}});
const HAMMER_SWING = mirror(AXE_SWING);
/** Hands for one swing: rest → raise (anticipation) → fast strike at tHit → recoil. Returns hands + motion-blur amount. */
const swingAt = (sw: Swing, t: number, tHit: number, ready: {l: Pt; r: Pt}) => {
  const up = eio(p01(t, tHit - 0.65, tHit - 0.12));
  const down = Math.pow(p01(t, tHit - 0.12, tHit), 2);
  const rec = eo(p01(t, tHit + 0.05, tHit + 0.5));
  let l: Pt, r: Pt;
  if (t < tHit) { l = lerp2(lerp2(ready.l, sw.raised.l, up), sw.strike.l, down); r = lerp2(lerp2(ready.r, sw.raised.r, up), sw.strike.r, down); }
  else { l = lerp2(sw.strike.l, lerp2(sw.strike.l, ready.l, 0.6), rec); r = lerp2(sw.strike.r, lerp2(sw.strike.r, ready.r, 0.6), rec); }
  return {h: {l, r}, blur: t > tHit - 0.12 && t < tHit ? 1 : 0};
};
export const AltarV3: React.FC<{t: number; crack: number; brk: number; x: number; top: number; floor: number}> = ({t, crack, brk, x, top, floor}) => {
  const w = 200, h = floor - top;
  const jewels: [number, number, string][] = [[-130, 70, '#B8231A'], [-65, 120, '#2E5AA8'], [0, 80, '#2E8A4E'], [65, 120, '#2E5AA8'], [130, 70, '#B8231A'], [-100, 190, '#2E8A4E'], [100, 190, '#B8231A']];
  const fall = (k: number) => Math.pow(cl(brk * 1.2 - k * 0.1), 2);
  return (
    <g>
      <ellipse cx={x} cy={floor + 6} rx={w + 60} ry={22} fill="#000" opacity={0.35} />
      {brk <= 0 ? (
        <g>
          <path d={`M ${x - w} ${top + 30} L ${x + w} ${top + 30} L ${x + w - 10} ${floor} L ${x - w + 10} ${floor} Z`} fill="#C9A23A" stroke={INK} strokeWidth={6} />
          <TexPath d={`M ${x - w} ${top + 30} L ${x + w} ${top + 30} L ${x + w - 10} ${floor} L ${x - w + 10} ${floor} Z`} name="gold" s={0.35} blend="multiply" o={0.7} />
          <rect x={x - w + 30} y={top + 60} width={2 * w - 60} height={h - 90} fill="none" stroke="#8A6420" strokeWidth={6} />
          {jewels.map(([dx, dy, c], i) => <g key={i}><circle cx={x + dx} cy={top + dy} r={16} fill={c} stroke={INK} strokeWidth={3} /><circle cx={x + dx - 5} cy={top + dy - 5} r={4} fill="#FFF" opacity={0.7} /></g>)}
          <path d={`M ${x - w - 20} ${top} L ${x + w + 20} ${top} L ${x + w + 10} ${top + 34} L ${x - w - 10} ${top + 34} Z`} fill="#7A2630" stroke={INK} strokeWidth={6} />
          <TexPath d={`M ${x - w - 20} ${top} L ${x + w + 20} ${top} L ${x + w + 10} ${top + 34} L ${x - w - 10} ${top + 34} Z`} name="porphyry" s={0.3} o={0.8} />
          {crack > 0 && <path d={`M ${x + 40} ${top} L ${x + 20} ${top + 40} L ${x + 50} ${top + 90} L ${x + 10} ${top + 150} ${crack > 1 ? `L ${x + 30} ${floor} M ${x - 120} ${top} L ${x - 90} ${top + 60} L ${x - 130} ${top + 120}` : ''}`} stroke={INK} strokeWidth={5} fill="none" />}
        </g>
      ) : (
        <g>
          {/* the two halves tip outward and fall; the front panel splits; jewels scatter and bounce */}
          {[-1, 1].map((sd) => {
            const f = fall(sd < 0 ? 0 : 1);
            const pivX = x + sd * w, pivY = floor;
            return (
              <g key={sd} transform={`rotate(${sd * 78 * f} ${pivX} ${pivY}) translate(0 ${12 * f})`}>
                <path d={`M ${x + sd * 20} ${top + 30} L ${x + sd * w} ${top + 30} L ${x + sd * (w - 10)} ${floor} L ${x + sd * 30} ${floor} Z`} fill="#C9A23A" stroke={INK} strokeWidth={6} />
                <TexPath d={`M ${x + sd * 20} ${top + 30} L ${x + sd * w} ${top + 30} L ${x + sd * (w - 10)} ${floor} L ${x + sd * 30} ${floor} Z`} name="gold" s={0.35} blend="multiply" o={0.7} />
                <path d={`M ${x + sd * 10} ${top} L ${x + sd * (w + 20)} ${top} L ${x + sd * (w + 10)} ${top + 34} L ${x + sd * 24} ${top + 34} Z`} fill="#7A2630" stroke={INK} strokeWidth={6} />
                <path d={`M ${x + sd * 20} ${top + 30} L ${x + sd * 40} ${top + 90} L ${x + sd * 14} ${top + 160} L ${x + sd * 34} ${floor}`} stroke={INK} strokeWidth={5} fill="none" />
              </g>
            );
          })}
          {jewels.map(([dx, , c], i) => {
            const u = cl(brk * 1.3 - 0.1);
            const jx = x + dx * (1 + u * 1.3), jy = floor - 10 - Math.abs(Math.sin(u * Math.PI * 2)) * 120 * (1 - u) ;
            return <circle key={i} cx={jx} cy={jy} r={13} fill={c} stroke={INK} strokeWidth={3} />;
          })}
          {Array.from({length: 18}, (_, k) => <circle key={k} cx={x + (R('ad' + k) - 0.5) * 900 * brk} cy={floor - R('ay' + k) * 300 * brk} r={20 + 40 * brk} fill="#D8CFC0" opacity={0.45 * (1 - brk * 0.7)} />)}
        </g>
      )}
    </g>
  );
};
export const S7v3: React.FC<ShotProps> = ({t, T}) => {
  const cut = T.smashed - 0.42;
  if (t < cut) {
    return (
      <Cam t={t} keys={[{t: T.inHagia, x: 540, y: 720, z: 1.42}, {t: cut, x: 540, y: 1240, z: 1.08, ease: 'cubic'}]}>
        <HSInteriorV3 t={t} />
        <g filter="url(#s7e)"><defs><SilFilter id="s7e" /></defs>
          {[0, 1, 2, 3].map((k) => <Person key={k} look={KNIGHT(k)} x={260 + k * 170 + (t - T.inHagia) * 40} y={1900 - (k % 2) * 40} scale={0.34} t={t} seed={150 + k} walking back pose="spear" />)}
        </g>
        <Shade lights={[{x: 540, y: 700, r: 1200}]} dark={0.2} />
      </Cam>
    );
  }
  const hit1 = T.smashed, hit2 = T.smashed + 0.6;
  // slow motion (half speed) for 8 frames after the second hit
  const ts = t < hit2 ? t : t < hit2 + 0.27 ? hit2 + (t - hit2) * 0.5 : t - 0.135;
  const brk = eo(p01(ts, hit2 + 0.02, hit2 + 0.75));
  const crack = t >= hit2 ? 2 : t >= hit1 ? 1 : 0;
  const floor = 1666, top = 1420, ax = 540;
  const readyA = {l: [-30, -300] as Pt, r: [20, -380] as Pt};
  const A = swingAt(AXE_SWING, t, hit1, readyA);
  const readyB = {l: [-20, -380] as Pt, r: [30, -300] as Pt};
  const B = swingAt(HAMMER_SWING, t, hit2, readyB);
  const axeU = A.h.r, axeL = A.h.l, hamU = B.h.l, hamL = B.h.r;
  return (
    <Cam t={t} keys={[{t: cut, x: 540, y: 1110, z: 1.2}, {t: hit1 - 0.05, x: 550, y: 1120, z: 1.24, ease: 'sine'}, {t: hit1 + 0.12, x: 570, y: 1140, z: 1.32, ease: 'expo'}, {t: hit2 + 0.1, x: 530, y: 1160, z: 1.4, ease: 'expo'}, {t: T.led, x: 540, y: 1120, z: 1.22, ease: 'cubic'}]}
      shake={[[hit1, 12, 0.3], [hit2 + 0.02, 16, 0.4], [hit2 + 0.5, 8, 0.3]]}>
      <g transform="translate(0 -230)">
      {/* apse wall: book-matched marble panels, gold mosaic band, a window, lamps */}
      <rect x={-200} y={-200} width={1480} height={2400} fill="#3E2C1E" />
      <rect x={-200} y={420} width={1480} height={1250} fill="#C8C2B6" />
      {Array.from({length: 7}, (_, k) => <g key={k}><TexRect x={-180 + k * 200} y={760} w={190} h={880} name="marble_grey" s={0.5} rot={k % 2 ? 180 : 0} ox={-180 + k * 200} oy={760} /><rect x={-180 + k * 200} y={760} width={190} height={880} fill="none" stroke="#6E685E" strokeWidth={6} /></g>)}
      <rect x={-200} y={420} width={1480} height={330} fill="#C9A23A" />
      <TexRect x={-200} y={420} w={1480} h={330} name="gold" s={0.5} />
      <rect x={-200} y={736} width={1480} height={24} fill="#7A2630" stroke={INK} strokeWidth={3} />
      <path d="M 470 700 L 470 520 Q 540 450 610 520 L 610 700 Z" fill="#FFF4D0" stroke={INK} strokeWidth={4} />
      <path d="M 500 700 L 580 700 L 900 1700 L 160 1700 Z" fill="#FFF4D0" opacity={0.1} />
      {[120, 960].map((x, i) => <g key={i} transform={`rotate(${Math.sin(t * 0.9 + i) * 2} ${x} -200)`}><path d={`M ${x} -200 L ${x} 900`} stroke="#5A4A2A" strokeWidth={3} /><ellipse cx={x} cy={900} rx={60} ry={14} fill="none" stroke="#B8902E" strokeWidth={6} />{[-40, 0, 40].map((d, j) => <circle key={j} cx={x + d} cy={904} r={7} fill="#A8DCD2" />)}</g>)}
      {/* silver ciborium columns behind the altar */}
      {[230, 850].map((x, i) => <g key={i}><rect x={x - 22} y={600} width={44} height={1060} fill="#C9D0D6" stroke={INK} strokeWidth={4} /><rect x={x - 6} y={600} width={10} height={1060} fill="#F2F6F8" opacity={0.7} /></g>)}
      <path d="M -200 1660 L 1280 1660 L 1280 2200 L -200 2200 Z" fill="#C8C4BA" />
      <TexPath d="M -200 1660 L 1280 1660 L 1280 2200 L -200 2200 Z" name="marble_grey" s={0.7} sy={0.35} />
      <path d="M -200 1760 L 1280 1770" stroke="#5E7A6A" strokeWidth={16} opacity={0.5} />
      <Glow x={540} y={1300} r={700} col="#FFB060" o={0.3} />
      {/* soldier with the war hammer (left) and the axe (right), helmets on, both hands on the haft */}
      <Person look={KNIGHT(0)} x={260} y={floor + 6} scale={0.72} t={t} seed={95} expressions={[[cut, 'determined']]} hands={B.h} handShape={{l: 'grip', r: 'grip'}}
        hold={{r: <AxeHeld ux={hamU[0] - hamL[0]} uy={hamU[1] - hamL[1]} blade={1} kind="hammer" blur={B.blur} />}} lookX={0.5} lookY={0.4} pitch={0.25} />
      <Person look={KNIGHT(3)} x={820} y={floor + 6} scale={0.72} t={t} seed={96} expressions={[[cut, 'determined']]} hands={A.h} handShape={{l: 'grip', r: 'grip'}}
        hold={{l: <AxeHeld ux={axeU[0] - axeL[0]} uy={axeU[1] - axeL[1]} blade={-1} kind="axe" blur={A.blur} />}} lookX={-0.5} lookY={0.4} pitch={0.25} />
      <AltarV3 t={ts} crack={crack} brk={brk} x={ax} top={top} floor={floor} />
      {/* chips flying at each impact */}
      {[hit1, hit2].map((h, j) => t > h && t < h + 0.6 && Array.from({length: 14}, (_, k) => {
        const u = (t - h) / 0.6, a = -Math.PI * (0.15 + 0.7 * R('ch' + j + k));
        return <path key={j + '-' + k} d={`M 0 0 l 10 -4 l 4 10 Z`} transform={`translate(${ax + (j ? -60 : 60) + Math.cos(a) * 420 * u} ${top + 10 + Math.sin(a) * 300 * u + 600 * u * u})`} fill={k % 3 ? '#C9A23A' : '#7A2630'} stroke={INK} strokeWidth={1.5} />;
      }))}
      </g>
      {[hit1, hit2].map((h, j) => t > h && t < h + 0.07 && <rect key={j} x={-200} y={-200} width={1480} height={2400} fill="#FFF0D0" opacity={0.55} />)}
      <Shade lights={[{x: 540, y: 900, r: 1100}]} dark={0.16} />
    </Cam>
  );
};

/* ============================== S8 mules led into the sanctuary (wide) ============================== */
export const S8v3: React.FC<ShotProps> = ({t, T}) => {
  const dt = t - T.led;
  const m1 = 900 - dt * 150, m2 = m1 + 560;
  const slip = Math.sin(p01(t, T.mules + 0.25, T.mules + 0.55) * Math.PI * 0.5) * (1 - p01(t, T.mules + 0.8, T.sanctuary + 0.4));
  const floor = 1830;
  const mule = (x: number, seed: number, sl: number, refl = false) => <Equine x={x} y={floor} s={1.45} t={t} kind="mule" walk={150} pack seed={seed} slip={sl} silhouette={refl ? undefined : undefined} />;
  return (
    <Cam t={t} keys={[{t: T.led, x: 700, y: 1480, z: 1.55}, {t: T.mules + 0.2, x: 680, y: 1490, z: 1.6, ease: 'sine'}, {t: T.sanctuary + 0.05, x: 540, y: 1200, z: 1.0, ease: 'expo'}, {t: T.andA, x: 540, y: 1180, z: 1.03, ease: 'sine'}]}
      shake={[[T.mules + 0.3, 4, 0.25]]}>
      <HSInteriorV3 t={t} templonBroken />
      {/* reflections in the polished marble */}
      <g opacity={0.2} transform={`translate(0 ${2 * floor}) scale(1 -1)`}>{mule(m1, 1, slip, true)}{mule(m2, 2, 0, true)}</g>
      {/* the soldier leading them, rope to the halter */}
      <Person look={KNIGHT(2)} x={m1 - 380} y={floor + 30} scale={0.66} t={t} seed={160} walking turn={-0.6} lookX={-0.6} expression="determined" pose="carry" hold={{r: <path d="M 0 0 Q 90 60 190 -40" stroke="#C8A878" strokeWidth={6} fill="none" />}} />
      {mule(m2, 2, 0)}
      {mule(m1, 1, slip)}
      {slip > 0.05 && [0, 1, 2].map((k) => <path key={k} d={`M ${m1 - 140 - k * 26} ${floor + 2 + k * 6} l ${-90 * slip} 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.8 * slip} />)}
      <FloorDebris x0={-100} x1={1180} y0={1850} y1={2000} n={30} seed="m8" straw />
      <Shade lights={[{x: 540, y: 1000, r: 1200}]} dark={0.18} />
    </Cam>
  );
};

/* ============================== S9 the patriarch's throne — looted apse, broken things everywhere ============================== */
export const S9v3: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const sway = Math.sin(t * 3.2) * 3;
  const tamb = Math.sin(t * 9) * 8;
  const torchF = 0.85 + 0.15 * Math.sin(t * 13) * Math.sin(t * 5.3);
  const semi = 'M -60 820 Q -60 120 540 100 Q 1140 120 1140 820 Z';
  return (
    <Cam t={t} keys={[{t: T.andA, x: 540, y: 1150, z: 1.0}, {t: T.throne - 0.3, x: 540, y: 1100, z: 1.08, ease: 'sine'}, {t: T.throne + 0.15, x: 540, y: 1060, z: 1.32, ease: 'expo'}, {t: T.even1, x: 560, y: 1050, z: 1.38, ease: 'sine'}]}>
      <defs><SilFilter id={`${id}k`} col={[0.03, 0.02, 0.02]} /><radialGradient id={`${id}d`} cx="0.5" cy="1" r="1"><stop offset="0" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#24160E" />
      <path d={semi} fill="#C9A23A" /><TexPath d={semi} name="gold" s={0.6} /><path d={semi} fill={`url(#${id}d)`} stroke={INK} strokeWidth={7} />
      {Array.from({length: 7}, (_, k) => <path key={k} d={`M ${100 + k * 147} 800 L ${100 + k * 147} 730 Q ${120 + k * 147} 700 ${140 + k * 147} 730 L ${140 + k * 147} 800 Z`} fill="#4A3020" />)}
      {/* marble revetment wall with book-matched panels; one panel prised off (pale square) */}
      <rect x={-100} y={820} width={1280} height={520} fill="#C8C2B6" />
      {Array.from({length: 6}, (_, k) => k === 4 ? <rect key={k} x={-80 + k * 210} y={840} width={190} height={480} fill="#E6E0D4" stroke="#8A847A" strokeWidth={3} strokeDasharray="10 8" />
        : <g key={k}><TexRect x={-80 + k * 210} y={840} w={190} h={480} name={k % 3 === 1 ? 'verde' : 'marble_grey'} s={0.45} rot={k % 2 ? 180 : 0} ox={-80 + k * 210} oy={840} /><rect x={-80 + k * 210} y={840} width={190} height={480} fill="none" stroke="#5E564C" strokeWidth={5} /></g>)}
      <TornCurtain x={-40} y={820} h={460} t={t} />
      <TornCurtain x={960} y={820} h={380} t={t + 1} col="#1F3A5F" s={-1} />
      {/* her shadow, thrown huge on the apse by the torch (symbolic, never shown in detail) */}
      <g opacity={0.5} transform={`translate(300 1180) rotate(${sway})`} filter={`url(#${id}k)`}>
        <path d="M -120 0 L -135 -240 Q -150 -375 -75 -420 Q -90 -495 -30 -525 Q 45 -540 60 -465 Q 75 -420 45 -390 Q 120 -345 135 -255 L 230 -360 L 252 -336 L 150 -195 L 135 0 Z" fill="#000" />
        <ellipse cx={262} cy={-372 + tamb} rx={42} ry={30} fill="#000" />
      </g>
      {/* the synthronon: curved stone tiers; the patriarch's marble throne at the top */}
      {Array.from({length: 4}, (_, k) => {
        const d = `M -100 ${1340 + k * 110} Q 540 ${1260 + k * 120} 1180 ${1340 + k * 110} L 1180 ${1420 + k * 110} Q 540 ${1340 + k * 120} -100 ${1420 + k * 110} Z`;
        return <g key={k}><path d={d} fill={k % 2 ? '#B0A898' : '#A49C8C'} stroke="#5E564C" strokeWidth={4} /><TexPath d={d} name="marble_warm" s={0.5} blend="multiply" o={0.7} /></g>;
      })}
      <g>
        <path d="M 430 1330 L 430 1040 Q 540 980 650 1040 L 650 1330 Z" fill="#E2DCD0" stroke={INK} strokeWidth={7} />
        <TexPath d="M 430 1330 L 430 1040 Q 540 980 650 1040 L 650 1330 Z" name="marble_white" s={0.35} />
        <path d="M 400 1340 L 680 1340 L 680 1270 L 400 1270 Z" fill="#C2BAA8" stroke={INK} strokeWidth={6} />
        <path d="M 440 1270 L 640 1270 L 640 1250 L 440 1250 Z" fill="#7A1F1F" stroke={INK} strokeWidth={4} />
        <path d="M 540 1080 L 540 1160 M 515 1110 L 565 1110 M 520 1136 L 560 1136" stroke="#9A8A6A" strokeWidth={6} />
        {/* the woman herself: a dark backlit silhouette seated on the throne, tambourine raised */}
        <g filter={`url(#${id}k)`} transform={`translate(540 1268) scale(0.62) rotate(${sway * 0.4})`}>
          <path d="M -80 0 L -90 -160 Q -100 -250 -50 -280 Q -60 -330 -20 -350 Q 30 -360 40 -310 Q 50 -280 30 -260 Q 80 -230 90 -170 L 150 -240 L 166 -224 L 100 -130 L 90 0 L 120 60 L -110 60 Z" fill="#000" />
          <ellipse cx={170} cy={-250 + tamb} rx={30} ry={22} fill="#000" />
        </g>
        <path d="M 432 1050 Q 540 990 648 1050" fill="none" stroke="#FFC070" strokeWidth={5} opacity={0.6 * torchF} />
      </g>
      {/* torch on its bracket — the light that throws the shadow */}
      <path d="M 900 1060 L 960 1060 L 960 1080 L 900 1080 Z" fill="#3A2414" />
      <path d="M 880 980 L 920 980 L 910 1070 L 890 1070 Z" fill="#5A3A22" stroke={INK} strokeWidth={4} />
      <Glow x={900} y={960} r={520} col="#FF9A40" o={0.6 * torchF} />
      <Flame x={900} y={980} s={1.7} t={t} />
      {/* revelling soldiers as silhouettes at the edges, cups raised */}
      <g filter={`url(#${id}k)`} opacity={0.92}>
        <Person look={KNIGHT(1)} x={120} y={2000} scale={0.85} t={t} seed={170} hands={{l: [-70, -540 + Math.sin(t * 3) * 10], r: [92, -230]}} hold={{l: <Chalice x={0} y={-6} s={0.8} />}} />
        <Person look={KNIGHT(3)} x={980} y={2010} scale={0.9} t={t} seed={171} hands={{l: [-92, -230], r: [80, -520 + Math.sin(t * 3 + 1) * 10]}} hold={{r: <Chalice x={0} y={-6} s={0.8} />}} />
      </g>
      {/* the wreckage of the looting, everywhere */}
      <Candlestick x={250} y={1500} s={1.1} r={84} />
      <Candlestick x={820} y={1470} s={0.9} r={-80} col="#D6DCE0" />
      <Chalice x={680} y={1600} s={1.0} r={95} />
      <BrokenLamp x={330} y={1720} s={0.9} />
      <FallenIcon x={760} y={1760} s={1.1} r={-12} />
      <BrokenChair x={130} y={1640} s={0.9} />
      <g transform="translate(600 1430) rotate(25)"><path d="M -60 -20 L 70 -30 L 64 20 L -56 26 Z" fill="#C9A23A" stroke={INK} strokeWidth={4} /><circle cx={0} cy={0} r={9} fill="#2E5AA8" stroke={INK} strokeWidth={2} /></g>
      <g transform="translate(870 1620)"><path d="M -40 0 Q -50 -60 0 -70 Q 50 -60 40 0 Z" fill="#B4583A" stroke={INK} strokeWidth={4} transform="rotate(100)" /><ellipse cx={-60} cy={10} rx={70} ry={12} fill="#4A2A20" opacity={0.5} /></g>
      <path d="M 440 1500 C 470 1480 500 1520 520 1500 C 540 1480 570 1510 590 1490" stroke="#8A7A5A" strokeWidth={5} fill="none" strokeDasharray="9 6" />
      <circle cx={430} cy={1500} r={22} fill="#B8902E" stroke={INK} strokeWidth={4} />
      <FloorDebris x0={-100} x1={1180} y0={1380} y1={1900} n={110} seed="s9" straw />
      <Shade lights={[{x: 900, y: 1000, r: 1250 * torchF}]} dark={0.45} />
    </Cam>
  );
};

/* ============================== S10 Innocent III, furious, writing (realistic arms) ============================== */
export const S10v3: React.FC<ShotProps> = ({t, T}) => {
  const split = p01(t, T.furious, T.furious + 0.08);
  const fast = t > T.furious - 0.9;
  const write = t < T.furious + 0.05 ? Math.sin(t * (fast ? 30 : 18)) * (fast ? 12 : 7) : 0;
  const lineY = ((t - T.even1) * 14) % 60;
  const sh: Pt = [540 + 80 * 1.5, 1960 - 405 * 1.5];
  const elbow: Pt = [790, 1540];
  const hand: Pt = [650 + write, 1600 + lineY * 0.4];
  return (
    <Cam t={t} keys={[{t: T.even1, x: 540, y: 1100, z: 1.18}, {t: T.furious - 0.45, x: 560, y: 1120, z: 1.22, ease: 'sine'}, {t: T.furious + 0.05, x: 600, y: 1170, z: 1.36, ease: 'expo'}, {t: T.smash, x: 602, y: 1172, z: 1.4, ease: 'sine'}]}
      shake={[[T.furious + 0.02, 8, 0.3]]}>
      {/* the papal study: stone walls, a window on Rome, a red hanging, shelves of codices */}
      <rect x={-200} y={-200} width={1480} height={2400} fill="#6A6460" />
      <TexRect x={-200} y={-200} w={1480} h={1700} name="stone_grey" s={0.6} o={0.9} />
      <path d="M 700 980 L 700 520 Q 700 420 800 400 Q 900 420 900 520 L 900 980 Z" fill="#AEC6DA" stroke={INK} strokeWidth={8} />
      <path d="M 702 860 Q 760 820 800 840 Q 850 800 898 840 L 898 978 L 702 978 Z" fill="#C8B490" />
      <path d="M 740 840 L 740 780 Q 760 750 780 780 L 780 840 Z M 820 840 L 830 760 L 840 840 Z" fill="#B09A7A" stroke={INK} strokeWidth={2} />
      <path d="M 800 400 L 800 980 M 700 690 L 900 690" stroke="#5A4A3A" strokeWidth={7} />
      <path d="M 60 300 L 380 300 L 380 1100 L 60 1100 Z" fill="#7A1F1F" stroke={INK} strokeWidth={6} />
      <TexPath d="M 60 300 L 380 300 L 380 1100 L 60 1100 Z" name="cloth" s={0.4} blend="multiply" o={0.7} />
      {Array.from({length: 5}, (_, r) => Array.from({length: 4}, (_, c) => <path key={r + '-' + c} d={`M ${110 + c * 70} ${360 + r * 150} l 20 -20 l 20 20 l -20 20 Z`} fill="#C9A23A" opacity={0.7} />))}
      <g>{[0, 1].map((r) => <g key={r}><rect x={930} y={700 + r * 200} width={300} height={16} fill="#5A3A20" stroke={INK} strokeWidth={3} />{Array.from({length: 6}, (_, k) => <rect key={k} x={940 + k * 26} y={700 + r * 200 - 90 + (k % 2) * 10} width={22} height={90 - (k % 2) * 10} fill={['#7A1F1F', '#4A3424', '#1F3A5F', '#6A4A2A'][k % 4]} stroke={INK} strokeWidth={2} />)}</g>)}</g>
      <Glow x={800} y={700} r={560} col="#E8EEF4" o={0.4} />
      <Person look={INNOCENT} x={540} y={1960} scale={1.5} t={t} seed={101} hideBelow
        expressions={[[T.even1, 'stern'], [T.furious - 0.9, 'angry']]} lookY={0.6} pitch={0.4}
        hands={{l: [-110, -240], r: [100, -260]}} handShape={{l: 'open', r: 'pinch'}} />
      {/* desk (perspective slab) */}
      <path d="M -120 1420 L 1200 1420 L 1280 1760 L -200 1760 Z" fill="#5A3E28" stroke={INK} strokeWidth={8} />
      <TexPath d="M -120 1420 L 1200 1420 L 1280 1760 L -200 1760 Z" name="wood" s={0.6} sy={0.5} blend="multiply" o={0.8} />
      <path d="M -200 1760 L 1280 1760 L 1280 2200 L -200 2200 Z" fill="#3E2A1A" stroke={INK} strokeWidth={8} />
      <TexPath d="M -200 1760 L 1280 1760 L 1280 2200 L -200 2200 Z" name="wood" s={0.6} blend="multiply" o={0.8} />
      <g transform="translate(600 1600) scale(1 0.55)"><Contract x={0} y={0} s={0.66} r={2} lines={['Innocentius episcopus…', 'opera tenebrarum…', 'argentum altaribus', 'abstulistis…']} /></g>
      <rect x={300} y={1500} width={44} height={50} rx={8} fill="#2A2A30" stroke={INK} strokeWidth={4} />
      <rect x={180} y={1380} width={30} height={120} fill="#EADBB4" stroke={INK} strokeWidth={4} /><Flame x={195} y={1380} s={0.8} t={t} />
      {split > 0 && Array.from({length: 14}, (_, k) => { const a = (k / 14) * Math.PI * 2; return <circle key={k} cx={hand[0] - 30 + Math.cos(a) * (20 + 50 * split + (k % 3) * 14)} cy={hand[1] + 50 + Math.sin(a) * (10 + 22 * split)} r={4 + (k % 4) * 3} fill="#1A1410" />; })}
      {/* left forearm flat on the parchment, holding it down */}
      <Sleeve from={[sh[0] - 240, sh[1] + 40]} to={[380, 1560]} col="#F2EEE4" w0={70} w1={50} />
      <Hand x={420} y={1590} ang={20} kind="open" skin="#E8C29C" shade="#CC9C6E" s={1.4} />
      {/* right arm: shoulder → elbow resting on the desk → forearm in to the pen hand (real writing posture) */}
      <Sleeve from={sh} to={elbow} col="#F2EEE4" w0={74} w1={60} />
      <Sleeve from={elbow} to={[hand[0] + 40, hand[1] - 10]} col="#F2EEE4" w0={58} w1={44} />
      <g transform={`translate(${hand[0]} ${hand[1]})`}><Hand x={0} y={0} ang={160} kind="pinch" skin="#E8C29C" shade="#CC9C6E" s={1.45}><g transform="translate(40 -6) rotate(70)"><QuillHeld split={split} /></g></Hand></g>
      <Shade lights={[{x: 800, y: 800, r: 1100}]} dark={0.25} />
    </Cam>
  );
};

/* ============================== S11 "In 2001": time passes over the ruins (year counter) ============================== */
export const S11v3: React.FC<ShotProps> = ({t, T}) => {
  const black = t < T.smash + 5 / 30;
  if (black) {
    const u = p01(t, T.smash, T.smash + 5 / 30);
    return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#050404" />
        <circle cx={560} cy={1100} r={7} fill="#FF8A30" opacity={1 - u * 0.6} />
        <Glow x={560} y={1100} r={60} col="#FF7A20" o={0.6 * (1 - u)} />
      </g>
    );
  }
  const t0 = T.smash + 5 / 30, tLand = T.in2001 + 0.28;
  const u = p01(t, t0, tLand);
  const year = Math.round(1204 + (2001 - 1204) * (1 - Math.pow(1 - u, 2.2)));
  const sweep = p01(t, t0, T.pope2);
  const beamX = 1300 - sweep * 1700;
  const warm = p01(t, tLand - 0.2, T.pope2);
  const web = p01(t, t0, tLand);
  const land = t >= tLand ? eo(p01(t, tLand, tLand + 0.12)) : 0;
  return (
    <Cam t={t} keys={[{t: t0, x: 540, y: 1250, z: 1.18}, {t: T.pope2, x: 540, y: 1220, z: 1.26, ease: 'sine'}]}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#3A3A3E" />
      {/* the same sanctuary corner, now silent: marble wall, gold band, a high window */}
      <rect x={-200} y={420} width={1480} height={980} fill="#B8B4AC" />
      {Array.from({length: 7}, (_, k) => <g key={k}><TexRect x={-180 + k * 200} y={700} w={190} h={690} name="marble_grey" s={0.5} rot={k % 2 ? 180 : 0} ox={-180 + k * 200} oy={700} /><rect x={-180 + k * 200} y={700} width={190} height={690} fill="none" stroke="#6E685E" strokeWidth={6} /></g>)}
      <rect x={-200} y={420} width={1480} height={270} fill="#A88A3A" /><TexRect x={-200} y={420} w={1480} h={270} name="gold" s={0.5} blend="multiply" o={0.8} />
      <TexRect x={-200} y={420} w={1480} h={980} name="cracks" s={0.7} o={0.5} />
      <path d="M 120 640 L 120 470 Q 180 410 240 470 L 240 640 Z" fill="#E8EEF2" stroke={INK} strokeWidth={4} />
      <path d="M -200 1400 L 1280 1400 L 1280 2200 L -200 2200 Z" fill="#A8A49A" />
      <TexPath d="M -200 1400 L 1280 1400 L 1280 2200 L -200 2200 Z" name="marble_grey" s={0.7} sy={0.35} />
      <TexPath d="M -200 1400 L 1280 1400 L 1280 2200 L -200 2200 Z" name="grime" s={0.6} blend="multiply" o={0.6} />
      {/* time-lapse sunbeam sweeping across (days passing) */}
      <path d={`M 150 600 L 210 600 L ${beamX + 240} 2000 L ${beamX - 120} 2000 Z`} fill={warm > 0.5 ? '#FFF0C8' : '#E8EEF4'} opacity={0.22 + 0.1 * warm} />
      {/* what is left: the broken altar halves, a toppled candlestick, the fallen lamp ring, a cracked column stump */}
      <g transform="translate(330 1560) rotate(-8)"><path d="M -150 -40 L 130 -50 L 120 40 L -140 30 Z" fill="#B89A3A" stroke={INK} strokeWidth={5} /><TexPath d="M -150 -40 L 130 -50 L 120 40 L -140 30 Z" name="gold" s={0.3} blend="multiply" o={0.7} /><path d="M -160 -40 L 140 -50 L 136 -70 L -156 -60 Z" fill="#6A2630" stroke={INK} strokeWidth={4} /></g>
      <g transform="translate(760 1620) rotate(12)"><path d="M -120 -40 L 140 -30 L 120 40 L -130 30 Z" fill="#B89A3A" stroke={INK} strokeWidth={5} /><TexPath d="M -120 -40 L 140 -30 L 120 40 L -130 30 Z" name="gold" s={0.3} blend="multiply" o={0.7} /></g>
      <Candlestick x={600} y={1500} s={0.9} r={86} col="#9A8A5A" />
      <BrokenLamp x={500} y={1760} s={0.8} />
      <g><path d="M 900 1500 L 900 1300 L 960 1290 L 980 1320 L 1000 1300 L 1000 1500 Z" fill="#2E5A44" stroke={INK} strokeWidth={5} /><TexPath d="M 900 1500 L 900 1300 L 960 1290 L 980 1320 L 1000 1300 L 1000 1500 Z" name="verde" s={0.25} o={0.9} /></g>
      {/* a cobweb grows between the stump and the candlestick; dust settles in drifts */}
      <g opacity={web} stroke="#E8ECEF" strokeWidth={1.6} fill="none">
        {Array.from({length: 7}, (_, k) => <path key={k} d={`M 900 ${1330 + k * 5} L ${640 + k * 30} 1500`} />)}
        {Array.from({length: 5}, (_, k) => <path key={'r' + k} d={`M ${870 - k * 45} ${1350 + k * 22} Q ${860 - k * 40} ${1380 + k * 25} ${850 - k * 45} ${1400 + k * 22}`} />)}
      </g>
      {Array.from({length: 18}, (_, k) => <ellipse key={k} cx={R('dd' + k) * 1080} cy={1420 + R('de' + k) * 480} rx={40 + R('dr' + k) * 80} ry={8} fill="#D8D4CC" opacity={0.5 * web} />)}
      {Array.from({length: 46}, (_, k) => { const v = (t * 0.25 + R('dm' + k)) % 1; return <circle key={k} cx={100 + R('dx' + k) * 900 + Math.sin(t + k) * 20} cy={500 + v * 1300} r={2 + R('dq' + k) * 2} fill="#EEF0F2" opacity={0.6 * Math.sin(v * Math.PI)} />; })}
      {/* a dove now nests in the high window */}
      <g transform="translate(200 640)" opacity={warm}><ellipse cx={0} cy={-14} rx={22} ry={12} fill="#F4F2EE" stroke={INK} strokeWidth={2.5} /><circle cx={-18} cy={-22} r={8} fill="#F4F2EE" stroke={INK} strokeWidth={2.5} /><path d="M -26 -22 l -6 2 l 6 2" fill="#C88A6A" /></g>
      {/* the year counter: 1204 → 2001 */}
      <g transform={`translate(540 1180) scale(${1 + 0.08 * Math.sin(land * Math.PI)})`} style={{fontFamily: "'Cinzel', serif", fontWeight: 700}}>
        <text x={0} y={0} textAnchor="middle" fontSize={190} fill={t >= tLand ? '#FFD93B' : '#F4EEE2'} stroke="#140E0A" strokeWidth={16} paintOrder="stroke">{year}</text>
        <text x={0} y={80} textAnchor="middle" fontSize={50} fill="#F4EEE2" stroke="#140E0A" strokeWidth={10} paintOrder="stroke" letterSpacing={10}>{t >= tLand ? '797 YEARS LATER' : 'YEARS PASS…'}</text>
      </g>
      <Shade lights={[{x: 540, y: 1300, r: 1000}]} dark={0.35 - 0.15 * warm} />
    </Cam>
  );
};

/* ============================== S12 Athens 2001: detailed window view ============================== */
export const AthensRoomV3: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#E4DCCB" />
    <TexRect x={-200} y={-200} w={1480} h={1360} name="plaster" s={0.6} blend="multiply" o={0.6} />
    <rect x={-200} y={1150} width={1480} height={1100} fill="#9A7652" />
    <TexRect x={-200} y={1150} w={1480} h={1100} name="wood" s={0.6} blend="multiply" o={0.7} />
    {Array.from({length: 8}, (_, k) => <rect key={k} x={-180 + k * 190} y={1170} width={170} height={300} fill="none" stroke="#6E5236" strokeWidth={5} />)}
    <AthensView x={604} y={264} w={372} h={752} t={t} />
    <rect x={600} y={260} width={380} height={760} fill="none" stroke="#8A6A44" strokeWidth={14} />
    <path d="M 790 260 L 790 1020 M 600 640 L 980 640" stroke="#8A6A44" strokeWidth={10} />
    <path d="M 600 1020 L 980 1020 L 996 1046 L 584 1046 Z" fill="#D8CEBA" stroke={INK} strokeWidth={3} />
    <path d="M 560 220 Q 600 600 560 1080 L 620 1080 Q 640 600 620 220 Z M 1020 220 Q 980 600 1020 1080 L 960 1080 Q 940 600 960 220 Z" fill="#8A1F2A" />
    <TexPath d="M 560 220 Q 600 600 560 1080 L 620 1080 Q 640 600 620 220 Z M 1020 220 Q 980 600 1020 1080 L 960 1080 Q 940 600 960 220 Z" name="cloth" s={0.3} blend="multiply" o={0.7} />
    <path d="M 80 360 L 360 360 L 360 760 L 80 760 Z" fill="#C9A23A" stroke="#6A4A1E" strokeWidth={10} />
    <TexRect x={80} y={360} w={280} h={400} name="gold" s={0.4} />
    <path d="M 160 420 L 280 420 L 280 700 L 160 700 Z" fill="#7A1F1F" />
    <circle cx={220} cy={470} r={34} fill="#E2B184" />
    <path d="M 186 470 Q 220 420 254 470" fill="#3A2A1C" />
    <ellipse cx={220} cy={800} rx={16} ry={10} fill="#A3221A" stroke={INK} strokeWidth={3} /><Flame x={220} y={796} s={0.4} t={t} />
  </g>
);
export const S12aV3: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.pope2, x: 620, y: 1100, z: 1.0}, {t: T.athens - 0.3, x: 640, y: 1080, z: 1.04, ease: 'sine'}, {t: T.athens + 0.1, x: 760, y: 720, z: 1.75, ease: 'expo'}, {t: T.said, x: 770, y: 700, z: 1.8, ease: 'sine'}]}>
    <AthensRoomV3 t={t} />
    <Glow x={790} y={640} r={640} col="#FFF6E0" o={0.4} />
    <Person look={JPII} x={460} y={1740} scale={0.95} t={t} seed={111} hideBelow tilt={7} expression="solemn" pose="idle" hands={{l: [-120, -290], r: [120, -290]}} lookX={-0.2} lookY={0.2} viseme={lip(t, 'jp2')} />
    <Lectern x={460} y={1500} s={0.95} />
    <Person look={ATHENS_BISHOP(0)} x={120} y={2480} scale={1.55} t={t} seed={112} back />
    <Person look={ATHENS_BISHOP(2)} x={960} y={2520} scale={1.6} t={t} seed={113} back />
    <PlaceStamp t={t} t0={T.athens + 0.1} t1={T.said - 0.05} text="ATHENS" sub="2001" y={1380} />
  </Cam>
);
export const S12bV3: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.said, x: 470, y: 1010, z: 1.6}, {t: T.and2004, x: 470, y: 1030, z: 1.68, ease: 'sine'}]}>
    <AthensRoomV3 t={t} />
    <Glow x={790} y={640} r={640} col="#FFF6E0" o={0.4} />
    <Person look={JPII} x={460} y={1740} scale={0.95} t={t} seed={111} hideBelow tilt={8}
      expressions={[[T.said, 'solemn'], [T.catholics + 0.2, 'sad']]} poses={[[T.said, 'idle'], [T.regret - 0.35, 'handOnHeart']]}
      lookX={-0.25} lookY={0.1} viseme={lip(t, 'jp2')} />
    <Lectern x={460} y={1500} s={0.95} />
  </Cam>
);

/* ============================== S14 Patriarch Bartholomew: dignified, solemn, few expressions ============================== */
const BART: Look = {...BARTHOLOMEW, face: {...(BARTHOLOMEW.face ?? {}), smile: 0.2}};
export const S14aV3: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.patriarch, x: 540, y: 1140, z: 1.0}, {t: T.spirit, x: 540, y: 1100, z: 1.08, ease: 'sine'}]}>
    <ByzChurch t={t} gold={0.25 * p01(t, T.patriarch, T.spirit)} />
    <TexRect x={-100} y={420} w={1280} h={1280} name="gold" s={0.6} blend="multiply" o={0.35} />
    <CandleStand x={150} y={1500} t={t} />
    <Person look={BART} x={600} y={2050} scale={1.25} t={t} seed={121} hideBelow expression="solemn"
      poses={[[T.patriarch, 'idle'], [T.answered - 0.2, 'explain'], [T.answered + 0.9, 'idle']]} lookX={-0.1} lookY={-0.05} viseme={lip(t, 'bartholomew')} />
    <Shade lights={[{x: 560, y: 1000, r: 1100}]} dark={0.22} />
  </Cam>
);
export const S14bV3: React.FC<ShotProps> = ({t, T}) => {
  const g = p01(t, T.spirit, T.even2);
  return (
    <Cam t={t} keys={[{t: T.spirit, x: 580, y: 1120, z: 1.4}, {t: T.stronger - 0.2, x: 580, y: 1100, z: 1.46, ease: 'sine'}, {t: T.stronger + 0.1, x: 585, y: 1080, z: 1.56, ease: 'expo'}, {t: T.even2, x: 590, y: 1076, z: 1.6, ease: 'sine'}]}>
      <ByzChurch t={t} gold={0.25 + 0.75 * g} />
      <TexRect x={-100} y={420} w={1280} h={1280} name="gold" s={0.6} blend="multiply" o={0.35} />
      <Person look={BART} x={600} y={2050} scale={1.25} t={t} seed={121} hideBelow expression="solemn"
        poses={[[T.spirit, 'idle'], [T.stronger - 0.35, 'explain'], [T.quoteEnd + 0.1, 'idle']]}
        lookX={-0.05} lookY={-0.1} viseme={lip(t, 'bartholomew')} />
      <Shade lights={[{x: 560, y: 1000, r: 1100}]} dark={0.18 * (1 - g)} />
    </Cam>
  );
};

/* ============================== S15 end: Hagia Sophia at dawn, detailed, grass and flowers ============================== */
const GrassBlades: React.FC<{y: number; t: number; n?: number; h?: number; seed?: string; col?: string[]}> = ({y, t, n = 160, h = 70, seed = 'gb', col = ['#5E7A3A', '#7A9446', '#4A6430', '#94A456']}) => (
  <g>
    {Array.from({length: n}, (_, k) => {
      const x = -60 + R(seed + k) * 1200, hh = h * (0.6 + R(seed + 'h' + k) * 0.8), sw = Math.sin(t * 1.6 + x * 0.01) * 10 * (hh / h);
      return <path key={k} d={`M ${x - 3} ${y} Q ${x + sw * 0.3} ${y - hh * 0.6} ${x + sw} ${y - hh} Q ${x + sw * 0.3 + 2} ${y - hh * 0.5} ${x + 4} ${y} Z`} fill={col[k % col.length]} />;
    })}
  </g>
);
const Flower: React.FC<{x: number; y: number; t: number; c: string; s?: number}> = ({x, y, t, c, s = 1}) => {
  const sw = Math.sin(t * 1.5 + x * 0.02) * 6;
  return (
    <g>
      <path d={`M ${x} ${y} Q ${x + sw * 0.4} ${y - 40 * s} ${x + sw} ${y - 70 * s}`} stroke="#4A6430" strokeWidth={3} fill="none" />
      {Array.from({length: 5}, (_, k) => { const a = (k / 5) * Math.PI * 2; return <ellipse key={k} cx={x + sw + Math.cos(a) * 9 * s} cy={y - 70 * s + Math.sin(a) * 9 * s} rx={8 * s} ry={6 * s} fill={c} stroke={INK} strokeWidth={1.2} />; })}
      <circle cx={x + sw} cy={y - 70 * s} r={5 * s} fill={c === '#F4F2EE' ? '#E8C24A' : '#2A1A14'} />
    </g>
  );
};
export const S15v3: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const g = p01(t, T.even2, T.even2 + 1.2);
  const S = 1.45, by = 1430;
  const crossY = by - 476 * S - 40;
  return (
    <Cam t={t} keys={[{t: T.even2, x: 540, y: 1220, z: 1.0}, {t: T.last, x: 540, y: 1100, z: 1.18, ease: 'sine'}, {t: T.end, x: 540, y: crossY + 60, z: 2.0, ease: 'cubic'}]}>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A4A78" /><stop offset="0.42" stopColor="#E9A27A" /><stop offset="0.66" stopColor="#FBE2A8" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
      <Glow x={900} y={1270} r={720} col="#FFE2A0" o={0.8 + 0.2 * g} />
      <circle cx={900} cy={1290} r={64} fill="#FFF2C8" />
      {[[180, 820, 260], [760, 760, 300], [420, 900, 200]].map(([x, y, r], i) => <g key={i} transform={`translate(${t * (5 + i * 2)} 0)`}><ellipse cx={x} cy={y} rx={r} ry={30} fill="#FFE0C0" opacity={0.6} /><ellipse cx={x + 60} cy={y - 18} rx={r * 0.6} ry={24} fill="#FFF0DA" opacity={0.6} /></g>)}
      <Birds t={t} y={720} n={5} dir={-1} s={1.2} />
      {/* far city and walls in the haze */}
      <CityRow y={by - 40} s={0.42} t={t} seed="end" tone={0.45} churches={[140, 980]} />
      <HagiaSophiaExt cx={520} by={by} s={S} t={t} sun={1} dome="lead" />
      <Glow x={520} y={crossY + 30} r={110} col="#FFE6A0" o={g * 0.5} />
      {/* the garden in front: textured lawn, a stone path, cypresses, olive, flowers, swaying grass */}
      <path d={`M -200 ${by - 10} Q 400 ${by - 30} 1280 ${by} L 1280 2200 L -200 2200 Z`} fill="#4E6A34" />
      <TexPath d={`M -200 ${by - 10} Q 400 ${by - 30} 1280 ${by} L 1280 2200 L -200 2200 Z`} name="grass_dawn" s={0.45} sy={0.55} />
      <FormShade d={`M -200 ${by - 10} L 1280 ${by - 10} L 1280 2200 L -200 2200 Z`} top={0.25} bottom={0} col="#3A2A40" />
      <path d={`M 470 ${by} L 570 ${by} L 760 2200 L 260 2200 Z`} fill="#B8A88E" />
      <TexPath d={`M 470 ${by} L 570 ${by} L 760 2200 L 260 2200 Z`} name="flagstone" s={0.35} sy={0.5} o={0.9} />
      <FormShade d={`M 470 ${by} L 570 ${by} L 760 2200 L 260 2200 Z`} top={0.3} bottom={0} />
      {[60, 170, 880, 1000].map((x, i) => <Cypress key={i} x={x} y={by + 100} h={420 + (i % 2) * 90} t={t} seed={i} />)}
      <GrassBlades y={by + 260} t={t} n={140} h={44} seed="g1" />
      {Array.from({length: 14}, (_, k) => <Flower key={k} x={R('fl' + k) < 0.5 ? R('fx' + k) * 380 : 680 + R('fx' + k) * 400} y={by + 300 + R('fy' + k) * 260} t={t} c={['#C8322A', '#F4F2EE', '#E8C24A', '#B8322A'][k % 4]} s={0.7 + R('fs' + k) * 0.6} />)}
      <GrassBlades y={1930} t={t} n={180} h={120} seed="g2" col={['#3E5A2A', '#56743A', '#2E4A22', '#6E8A44']} />
      <Shade lights={[{x: 700, y: 1100, r: 1300}]} dark={0.1} />
    </Cam>
  );
};

/* ============================== S5 Constantinople burning (engine clip + smoke and embers on top) ============================== */
export const S5v3: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.then, x: 360, y: 880, z: 1.4}, {t: T.constantinople, x: 350, y: 870, z: 1.48, ease: 'sine'}, {t: T.for3, x: 330, y: 860, z: 1.56, ease: 'sine'}]}
    shake={[[T.constantinople + 0.1, 4, 0.3]]}>
    <BgVideo src="sack1204/bg/burn.mp4" from={T.then} />
    {[[90, 0], [250, 1], [420, 2], [560, 3], [700, 4]].map(([x, k]) => <SmokeColumn key={k} x={x} y={930 - (k % 2) * 40} t={t + k * 2.3} s={0.55} o={0.75} seed={k + 10} lean={-0.5} h={900} />)}
    <Embers t={t} n={50} seed="s5" y0={1000} y1={300} />
  </Cam>
);
