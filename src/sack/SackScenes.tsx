import React from 'react';
import {random} from 'remotion';
import {Cam, Layer} from '../components/Cam';
import {uidOf} from '../props/Nature';
import {Hand, Person} from '../characters/Person';
import {Flame} from '../moral/MoralProps';
import {Cypress, Sleeve} from '../moral/MoralBackgrounds';
import {Birds} from '../props/Scenery';
import {BgVideo, Glow, Shade} from '../god2/God2Scenes';
import {ShotProps, lip} from './sackTimes';
import {BARTHOLOMEW, ATHENS_BISHOP, DANDOLO, INNOCENT, JPII, KNIGHT} from './SackCast';

/* "The Day Crusaders Sacked Constantinople" (sack1204) — scenes. Shot list: src/sack/shotlist.yaml.
   The sack is shown through objects, fire, shadows and silhouettes: no people hurt, no blood, nothing degrading.
   Hagia Sophia has NO minarets (1204). Water/ships come from the nature engine (engine/demos/sack_fleet.py). */
const INK = '#1B1611';
const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const p01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const eo = (u: number) => 1 - Math.pow(1 - cl(u), 3);
const eio = (u: number) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
const R = (seed: string) => random(seed);

/* ============================== shared props ============================== */
/** Kite shield (white field, red cross, steel rim, rivets, battle scratches). Drawn around its centre; ~160 × 270 units. */
export const KiteShield: React.FC<{x?: number; y?: number; s?: number; r?: number; fire?: number}> = ({x = 0, y = 0, s = 1, r = 0, fire = 0.5}) => {
  const id = uidOf();
  const d = 'M 0 -120 Q 76 -118 84 -66 Q 82 44 0 158 Q -82 44 -84 -66 Q -76 -118 0 -120 Z';
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <defs>
        <clipPath id={`${id}c`}><path d={d} /></clipPath>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor="#FFB060" stopOpacity={0.55 * fire} /><stop offset="0.6" stopColor="#FF9040" stopOpacity={0} /></linearGradient>
      </defs>
      <path d={d} fill="#E9E2D2" />
      <g clipPath={`url(#${id}c)`}>
        <rect x={-15} y={-130} width={30} height={300} fill="#B8231A" />
        <rect x={-90} y={-62} width={180} height={30} fill="#B8231A" />
        <path d="M 30 -120 Q 90 -60 60 60 L 0 170 L 90 170 L 90 -130 Z" fill="#000" opacity={0.14} />
        <path d="M -60 -20 L -30 -6 M 20 40 L 46 30 M -20 90 L 4 104 M 40 -90 L 58 -70" stroke="#5A4A3A" strokeWidth={2.5} opacity={0.5} />
        <rect x={-100} y={-140} width={200} height={320} fill={`url(#${id}f)`} />
      </g>
      <path d={d} fill="none" stroke="#8A8E94" strokeWidth={9} />
      <path d={d} fill="none" stroke={INK} strokeWidth={4} />
      {[[-62, -96], [62, -96], [-76, -40], [76, -40], [-50, 60], [50, 60], [0, 140]].map(([a, b], i) => <circle key={i} cx={a * 0.96} cy={b} r={4} fill="#C9CDD2" stroke={INK} strokeWidth={1.5} />)}
    </g>
  );
};
/** Held in the hand (parented with `hold`): the grip strap at the hand, the shield hanging below it. */
const ShieldHeld: React.FC<{fire?: number}> = ({fire}) => <KiteShield x={10} y={70} s={0.72} r={-4} fire={fire} />;

/** Rising embers and drifting smoke for the fire scenes (one overlay, many small shapes). */
export const Embers: React.FC<{t: number; n?: number; seed?: string; y0?: number; y1?: number; col?: string}> = ({t, n = 40, seed = 'e', y0 = 1900, y1 = 300, col = '#FFB050'}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const sp = 0.12 + R(seed + i) * 0.18;
      const u = (t * sp + R(seed + 'p' + i)) % 1;
      const x = R(seed + 'x' + i) * 1080 + Math.sin(t * 2 + i) * 30 + u * 80;
      const y = y0 + (y1 - y0) * u;
      return <circle key={i} cx={x} cy={y} r={2 + R(seed + 'r' + i) * 3} fill={col} opacity={(1 - u) * 0.9} />;
    })}
  </g>
);
export const Smoke: React.FC<{t: number; x: number; y: number; s?: number; col?: string; o?: number; seed?: string; lean?: number}> = ({t, x, y, s = 1, col = '#2A2224', o = 0.5, seed = 's', lean = -60}) => (
  <g>
    {Array.from({length: 9}, (_, i) => {
      const u = (t * 0.22 + i / 9) % 1;
      return <ellipse key={i} cx={x + lean * u * 3 * s + Math.sin(t + i) * 10} cy={y - u * 700 * s} rx={(60 + u * 160) * s} ry={(40 + u * 90) * s} fill={col} opacity={o * (1 - u) * (0.6 + 0.4 * R(seed + i))} />;
    })}
  </g>
);
/** Coin stack (gold ducats/silver marks) with `n` coins; the top coin can be falling in (drop 0..1). */
export const CoinStack: React.FC<{x: number; y: number; n: number; s?: number; silver?: boolean}> = ({x, y, n, s = 1, silver}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={6} rx={46} ry={12} fill="#000" opacity={0.3} />
    {Array.from({length: n}, (_, i) => (
      <g key={i} transform={`translate(${Math.sin(i * 2.3) * 3} ${-i * 9})`}>
        <rect x={-38} y={-6} width={76} height={10} rx={4} fill={silver ? '#9AA2A8' : '#B8892A'} stroke={INK} strokeWidth={2.5} />
        <ellipse cx={0} cy={-6} rx={38} ry={10} fill={silver ? '#D6DCE0' : '#E8C25A'} stroke={INK} strokeWidth={2.5} />
      </g>
    ))}
  </g>
);
/** Parchment contract with Latin lines, a ribbon and a red wax seal. */
export const Contract: React.FC<{x: number; y: number; s?: number; r?: number; lines?: string[]; seal?: string}> = ({x, y, s = 1, r = 0, lines, seal = '#A3221A'}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M -170 -230 L 170 -230 Q 180 0 170 230 L -170 230 Q -180 0 -170 -230 Z" fill="#EADDBE" stroke={INK} strokeWidth={5} />
    <path d="M -170 -230 L 170 -230 L 166 -200 L -166 -200 Z" fill="#000" opacity={0.06} />
    {(lines ?? []).map((ln, i) => <text key={i} x={-140} y={-170 + i * 38} fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={30} fill="#3A2A1C">{ln}</text>)}
    {!lines && Array.from({length: 9}, (_, i) => <path key={i} d={`M -140 ${-170 + i * 34} L ${110 - (i % 3) * 30} ${-170 + i * 34}`} stroke="#6A5440" strokeWidth={5} strokeDasharray="22 7 10 6" />)}
    <path d="M 60 200 L 50 290 M 90 200 L 104 286" stroke="#7A1F1F" strokeWidth={10} />
    <circle cx={74} cy={186} r={40} fill={seal} stroke={INK} strokeWidth={4} />
    <circle cx={74} cy={186} r={26} fill="none" stroke="#6E140F" strokeWidth={4} />
    <path d="M 74 166 L 74 206 M 58 186 L 90 186" stroke="#6E140F" strokeWidth={5} />
  </g>
);

/* ============================== S1 hook: an army wearing crosses ============================== */
/** Constantinople's land walls burning at night: towers, merlons, flames, glow and smoke. */
const BurningWalls: React.FC<{t: number; hy: number}> = ({t, hy}) => (
  <g>
    {[[120, 260], [330, 300], [560, 250], [790, 310], [990, 270]].map(([x, h], i) => (
      <g key={i}>
        <Glow x={x} y={hy - h} r={260} col="#FF7A2A" o={0.8 + 0.2 * Math.sin(t * 7 + i)} />
        <Smoke t={t + i * 1.3} x={x} y={hy - h - 40} s={0.9} col="#1A1214" o={0.55} seed={'w' + i} lean={-40} />
      </g>
    ))}
    <path d={`M -20 ${hy} L -20 ${hy - 150} ${Array.from({length: 40}, (_, k) => `L ${k * 28} ${hy - 150} L ${k * 28} ${hy - 166} L ${k * 28 + 14} ${hy - 166} L ${k * 28 + 14} ${hy - 150}`).join(' ')} L 1100 ${hy - 150} L 1100 ${hy} Z`} fill="#1C1012" />
    {[[120, 260], [330, 300], [560, 250], [790, 310], [990, 270]].map(([x, h], i) => (
      <g key={i}>
        <path d={`M ${x - 60} ${hy} L ${x - 60} ${hy - h} L ${x - 64} ${hy - h - 22} L ${x + 64} ${hy - h - 22} L ${x + 60} ${hy - h} L ${x + 60} ${hy} Z`} fill="#24141A" />
        {[0, 1, 2, 3].map((k) => <rect key={k} x={x - 62 + k * 34} y={hy - h - 40} width={18} height={20} fill="#24141A" />)}
        <rect x={x - 8} y={hy - h + 60} width={16} height={34} rx={8} fill="#FF9A3A" opacity={0.85} />
        {[0, 1, 2].map((k) => <Flame key={k} x={x - 40 + k * 40} y={hy - h - 34} s={1.3 + 0.3 * Math.sin(t * 3 + k + i)} t={t} seed={i * 3 + k} glow={0.25} />)}
      </g>
    ))}
  </g>
);
export const Banner: React.FC<{x: number; y: number; h: number; t: number; seed: number}> = ({x, y, h, t, seed}) => {
  const w = Math.sin(t * 2.4 + seed) * 10;
  return (
    <g>
      <path d={`M ${x} ${y} L ${x} ${y - h}`} stroke="#3A2414" strokeWidth={8} />
      <path d={`M ${x} ${y - h + 6} Q ${x - 50} ${y - h + 10 + w} ${x - 104} ${y - h + 4} L ${x - 96 + w} ${y - h + 120} Q ${x - 50} ${y - h + 128 - w} ${x} ${y - h + 120} Z`} fill="#E9E2D2" stroke={INK} strokeWidth={4} />
      <path d={`M ${x - 52} ${y - h + 22} L ${x - 50 + w * 0.4} ${y - h + 108} M ${x - 90} ${y - h + 58} L ${x - 10} ${y - h + 62}`} stroke="#B8231A" strokeWidth={14} />
    </g>
  );
};
export const S1: React.FC<ShotProps> = ({t, T}) => {
  const hy = 1240;
  const front = [[200, 0], [880, 2]] as const;
  return (
    <g>
      <Cam t={t} keys={[{t: 0, x: 548, y: 1566, z: 3.3}, {t: T.looted - 0.05, x: 550, y: 1564, z: 3.18, ease: 'sine'}, {t: T.looted + 0.25, x: 552, y: 1540, z: 3.55, ease: 'expo'}, {t: T.wearing - 0.15, x: 554, y: 1544, z: 3.45, ease: 'sine'}, {t: T.wearing + 0.75, x: 540, y: 1180, z: 1.04, ease: 'expo'}, {t: T.crusaders, x: 540, y: 1160, z: 1.0, ease: 'sine'}]}
        shake={[[T.wearing + 0.1, 9, 0.4]]}>
        <defs><linearGradient id="s1sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#07060C" /><stop offset="0.45" stopColor="#2A1218" /><stop offset="0.66" stopColor="#8A3218" /><stop offset="0.7" stopColor="#C2541E" /></linearGradient></defs>
        <rect x={-100} y={-100} width={1280} height={2120} fill="url(#s1sky)" />
        <Layer depth={0.5}>
          {Array.from({length: 40}, (_, i) => <circle key={i} cx={R('st' + i) * 1080} cy={R('sy' + i) * 520} r={1.3} fill="#F4EAD8" opacity={0.3 + 0.3 * Math.sin(t * 2 + i)} />)}
          <BurningWalls t={t} hy={hy} />
        </Layer>
        <rect x={-100} y={hy} width={1280} height={900} fill="#1A1210" />
        <path d={`M -100 ${hy} L 1180 ${hy} L 1180 ${hy + 40} L -100 ${hy + 60} Z`} fill="#3A1C12" />
        <Layer depth={0.8}>
          {[100, 300, 520, 760, 960].map((x, i) => <Banner key={i} x={x} y={hy + 150} h={560} t={t} seed={i} />)}
          {[40, 180, 320, 780, 920, 1060].map((x, i) => (
            <Person key={i} look={KNIGHT(i + 1)} x={x} y={hy + 150} scale={0.42} t={t} seed={40 + i} expression="determined" pose="idle" hold={{l: <ShieldHeld fire={0.3} />}} />
          ))}
        </Layer>
        {[100, 290, 800, 990].map((x, i) => (
          <Person key={i} look={KNIGHT(i)} x={x} y={hy + 420} scale={0.62} t={t} seed={50 + i} expression="determined" pose="idle" hold={{l: <ShieldHeld fire={0.4} />}} lookX={i < 2 ? 0.3 : -0.3} />
        ))}
        <Glow x={540} y={1250} r={700} col="#FF8A3A" o={0.35} />
        {front.map(([x, k], i) => (
          <Person key={i} look={KNIGHT(k)} x={x} y={1960} scale={0.95} t={t} seed={60 + i} expression="determined" pose="idle" hold={{l: <ShieldHeld fire={0.6} />}} lookX={i === 0 ? 0.25 : -0.25} />
        ))}
        <ellipse cx={548} cy={1745} rx={150} ry={22} fill="#000" opacity={0.45} />
        <KiteShield x={548} y={1560} s={1.22} r={3} fire={0.9} />
        <Smoke t={t} x={900} y={1900} s={1.2} col="#2A1E1E" o={0.35} seed="fg" lean={-90} />
        <Embers t={t} n={46} seed="s1" />
        {t < T.wearing + 0.3 && <ellipse cx={1000 - (t - 2.2) * 260} cy={1500} rx={260} ry={150} fill="#1A1214" opacity={0.55 * Math.sin(cl((t - 2.2) / 2.6) * Math.PI)} />}
        <Shade lights={[{x: 540, y: 900, r: 900}]} dark={0.28} />
      </Cam>
    </g>
  );
};

/* ============================== S2 sworn to free Jerusalem ============================== */
const JerusalemVision: React.FC<{t: number; o: number}> = ({t, o}) => (
  <g opacity={o}>
    <path d="M 60 820 L 60 700 L 120 700 L 120 660 L 180 660 L 180 700 L 300 700 L 300 640 L 360 640 L 360 700 L 470 700 Q 540 560 610 700 L 720 700 L 720 650 L 780 650 L 780 700 L 900 700 L 900 670 L 960 670 L 960 700 L 1020 700 L 1020 820 Z" fill="#F4EEDC" opacity={0.6} />
    <path d="M 470 700 Q 540 560 610 700" fill="#FFF6DE" opacity={0.8} />
    <path d="M 536 590 L 536 560 M 526 572 L 546 572" stroke="#FFF6DE" strokeWidth={5} />
    {Array.from({length: 12}, (_, k) => <rect key={k} x={70 + k * 80} y={690 + (k % 2) * 4} width={20} height={14} fill="#E4DCC6" opacity={0.7} />)}
    <rect x={0} y={760 + Math.sin(t) * 6} width={1080} height={90} fill="#D9DEE4" opacity={0.5} />
  </g>
);
export const S2: React.FC<ShotProps> = ({t, T}) => (
  <g>
    <Cam t={t} keys={[{t: T.crusaders, x: 540, y: 1000, z: 1.0}, {t: T.but, x: 540, y: 1040, z: 1.07, ease: 'sine'}]}>
      <defs><linearGradient id="s2sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A5C74" /><stop offset="0.5" stopColor="#A9B6C2" /><stop offset="0.75" stopColor="#E2DACA" /></linearGradient></defs>
      <rect x={-100} y={-100} width={1280} height={2120} fill="url(#s2sky)" />
      <Layer depth={0.3}><JerusalemVision t={t} o={0.4 + 0.5 * p01(t, T.crusaders + 0.6, T.jerusalem + 0.3)} /></Layer>
      <Glow x={540} y={680} r={420} col="#FFF2D0" o={0.35 + 0.4 * p01(t, T.jerusalem - 0.3, T.jerusalem + 0.5)} />
      <path d="M -100 1100 Q 300 1040 600 1080 Q 900 1110 1180 1060 L 1180 2020 L -100 2020 Z" fill="#6A6E62" />
      <path d="M -100 1240 Q 400 1190 1180 1230 L 1180 2020 L -100 2020 Z" fill="#4E5248" />
      {[180, 900].map((x, i) => <Banner key={i} x={x} y={1700} h={760} t={t} seed={i + 4} />)}
      {[[230, 1, 0.3], [850, 3, -0.3]].map(([x, k, lx], i) => (
        <Person key={i} look={{...KNIGHT(k as number), helm: undefined}} x={x as number} y={2280} scale={1.25} t={t} seed={70 + i} hideBelow expression="prayerful" pose="praying" lookY={0.4} pitch={0.3} lookX={lx as number} />
      ))}
      <Person look={{...KNIGHT(0), helm: undefined}} x={540} y={2420} scale={1.55} t={t} seed={72} hideBelow expressions={[[T.crusaders, 'prayerful'], [T.jerusalem - 0.2, 'awe']]} pose="praying" lookY={-0.5} pitch={-0.35} />
      <Shade lights={[{x: 540, y: 800, r: 900}]} dark={0.12} />
    </Cam>
  </g>
);

/* ============================== S3 Venice: the blind doge's deal ============================== */
const VeniceRoom: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#3A2418" />
    {Array.from({length: 7}, (_, k) => <path key={k} d={`M ${-100 + k * 200} -200 L ${-100 + k * 200} 2200`} stroke="#2E1C12" strokeWidth={6} />)}
    {/* Venetian-Byzantine arched window on the lagoon at dusk */}
    <path d="M 640 980 L 640 520 Q 640 400 760 380 Q 880 400 880 520 L 880 980 Z" fill="#46506A" stroke="#C9A227" strokeWidth={10} />
    <path d="M 640 760 L 880 760 L 880 980 L 640 980 Z" fill="#2A3A52" />
    <path d="M 650 760 Q 700 740 760 752 Q 820 742 870 760" fill="none" stroke="#E6A070" strokeWidth={4} />
    <path d="M 650 720 L 700 720 L 700 690 L 720 690 L 720 720 L 790 720 L 800 660 L 810 720 L 870 720 L 870 760 L 650 760 Z" fill="#1E2436" />
    <circle cx={820} cy={560} r={22} fill="#F2C890" opacity={0.8} />
    <path d="M 760 380 L 760 980 M 640 640 L 880 640" stroke="#C9A227" strokeWidth={8} />
    {/* tapestry with the lion on the left */}
    <path d="M 40 360 L 380 360 L 380 1040 Q 210 1070 40 1040 Z" fill="#7A1F1F" stroke={INK} strokeWidth={6} />
    <path d="M 70 390 L 350 390 L 350 1010 L 70 1010 Z" fill="none" stroke="#C9A227" strokeWidth={6} />
    <path d="M 140 760 Q 180 640 250 660 Q 300 600 300 700 Q 320 780 260 800 L 270 900 L 240 900 L 230 820 L 180 830 L 170 900 L 140 900 Z" fill="#C9A227" opacity={0.85} />
    <path d="M 200 660 Q 150 580 120 640 Q 170 620 210 690" fill="#E0BE4A" opacity={0.85} />
  </g>
);
/** The doge's right forearm (red sleeve, gold cuff) resting on the desk top, coming forward from his body to the contract. */
const DogeArm: React.FC<{slide: number}> = ({slide}) => {
  const hx = 650 + slide * 10, hy = 1560 + slide * 110;
  return (
    <g>
      <Sleeve from={[640, 1400]} to={[hx, hy - 40]} col="#9E2B22" w0={70} w1={48} />
      <path d={`M ${hx - 62} ${hy - 70} L ${hx + 62} ${hy - 66}`} stroke="#C9A227" strokeWidth={16} strokeLinecap="round" />
      <Hand x={hx} y={hy - 30} ang={90} kind="open" skin="#E6BC95" shade="#C49670" s={1.5} />
    </g>
  );
};
const VeniceTable: React.FC<{t: number; T: ShotProps['T']; slide: number; coins: number[]}> = ({t, T, slide, coins}) => (
  <g>
    <path d="M -120 1400 L 1200 1400 L 1280 1760 L -200 1760 Z" fill="#6A4228" stroke={INK} strokeWidth={8} />
    <path d="M -200 1760 L 1280 1760 L 1280 2200 L -200 2200 Z" fill="#4A2C18" stroke={INK} strokeWidth={8} />
    {Array.from({length: 5}, (_, k) => <path key={k} d={`M ${-140 - k * 14} ${1450 + k * 70} L ${1220 + k * 14} ${1450 + k * 70}`} stroke="#563420" strokeWidth={3} fill="none" />)}
    {/* candle (left) — the one motivated light */}
    <rect x={120} y={1300} width={40} height={180} fill="#EADBB4" stroke={INK} strokeWidth={5} />
    <path d="M 90 1480 L 190 1480 L 176 1500 L 104 1500 Z" fill="#9A7A40" stroke={INK} strokeWidth={4} />
    <Flame x={140} y={1300} s={1.0} t={t} />
    <CoinStack x={430} y={1600} n={coins[0]} s={1.1} />
    <CoinStack x={300} y={1690} n={coins[1]} s={1.15} silver />
    <CoinStack x={780} y={1590} n={coins[2]} s={1.1} />
    <CoinStack x={960} y={1720} n={6} s={1.15} silver />
    <g transform={`translate(${620 + slide * 10} ${1560 + slide * 110}) scale(1 0.55)`}><Contract x={0} y={0} s={0.5 + slide * 0.06} r={-3 + slide * 2} /></g>
    <DogeArm slide={slide} />
  </g>
);
const doge = (t: number, T: ShotProps['T'], slide: number) => (
  <Person look={DANDOLO} x={540} y={1960} scale={1.55} t={t} seed={81} hideBelow
    expressions={[[T.but, 'neutral'], [T.deal - 0.2, 'smug'], [T.plunder + 0.3, 'stern']]}
    hands={{l: [-150, -260], r: [80, -260]}} handShape={{l: 'relaxed', r: 'relaxed'}}
    viseme={lip(t, 'dandolo')} lookY={0.2} turn={-0.1} />
);
export const S3a: React.FC<ShotProps> = ({t, T}) => {
  const slide = eio(p01(t, T.fortune + 0.25, T.so + 0.2));
  const drop = (a: number) => (t >= a ? 1 : 0);
  return (
    <Cam t={t} keys={[{t: T.but, x: 580, y: 1254, z: 1.5}, {t: T.fortune - 0.15, x: 585, y: 1262, z: 1.55, ease: 'sine'}, {t: T.fortune + 0.12, x: 600, y: 1600, z: 2.5, ease: 'expo'}, {t: T.so, x: 604, y: 1610, z: 2.6, ease: 'sine'}]}>
      <VeniceRoom t={t} />
      <Glow x={140} y={1280} r={520} />
      {doge(t, T, slide)}
      <VeniceTable t={t} T={T} slide={slide} coins={[5 + drop(T.venice + 0.1), 4, 7 + drop(T.fortune + 0.05)]} />
      {[T.venice + 0.1, T.fortune + 0.05].map((a, i) => t > a - 0.25 && t < a && (
        <ellipse key={i} cx={i ? 780 : 430} cy={(i ? 1530 : 1546) - (a - t) * 900} rx={38 * 1.2} ry={10 * 1.2} fill="#E8C25A" stroke={INK} strokeWidth={3} />
      ))}
      <Shade lights={[{x: 140, y: 1300, r: 1000}]} dark={0.35} />
    </Cam>
  );
};
export const S3b: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.so, x: 540, y: 1010, z: 1.32}, {t: T.pay, x: 540, y: 1060, z: 1.42, ease: 'sine'}]}>
    <VeniceRoom t={t} />
    <Glow x={140} y={1280} r={620} />
    <Glow x={540} y={900} r={460} o={0.5} />
    {doge(t, T, 1)}
    <VeniceTable t={t} T={T} slide={1} coins={[6, 4, 8]} />
    <Shade lights={[{x: 260, y: 1100, r: 1100}]} dark={0.3} />
  </Cam>
);
export const S3c: React.FC<ShotProps> = ({t, T}) => {
  const push = eo(p01(t, T.pay, T.pay + 0.6));
  return (
    <Cam t={t} keys={[{t: T.pay, x: 520, y: 980, z: 1.8}, {t: T.plunder - 0.25, x: 525, y: 966, z: 1.86, ease: 'sine'}, {t: T.plunder + 0.08, x: 540, y: 930, z: 2.1, ease: 'expo'}, {t: T.first, x: 540, y: 926, z: 2.14, ease: 'sine'}]}>
      <VeniceRoom t={t} />
      <Glow x={140} y={1280} r={620} />
      <Glow x={540} y={900} r={460} o={0.55} />
      {doge(t, T, 1 + push * 0.4)}
      <VeniceTable t={t} T={T} slide={1 + push * 0.4} coins={[6, 4, 8]} />
      <Shade lights={[{x: 300, y: 1000, r: 1100}]} dark={0.3} />
    </Cam>
  );
};

/* ============================== S4 Zara + the forbidden letter ============================== */
export const S4a: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.first, x: 520, y: 1000, z: 1.2}, {t: T.pope1, x: 560, y: 990, z: 1.24, ease: 'sine'}]}>
    <BgVideo src="sack1204/bg/zara.mp4" from={T.first} />
  </Cam>
);
const PAPAL = ['Innocentius episcopus,', 'servus servorum Dei…', 'Prohibemus ne', 'terras Christianorum', 'invadatis, Iadram', 'nec violetis…', '— sub poena', 'excommunicationis.'];
export const S4b: React.FC<ShotProps> = ({t, T}) => {
  const grab = eo(p01(t, T.they + 0.05, T.they + 0.35));
  const crush = eio(p01(t, T.they + 0.3, T.anyway + 0.35));
  const toss = eio(p01(t, T.anyway + 0.45, T.then - 0.05));
  const sx = 1 - crush * 0.72, sy = 1 - crush * 0.6;
  const hx = 560 + toss * 380, hy = 1960 - grab * 760 + toss * 300;
  return (
    <Cam t={t} keys={[{t: T.pope1, x: 540, y: 1040, z: 1.0}, {t: T.they, x: 540, y: 1060, z: 1.06, ease: 'sine'}]} shake={[[T.they + 0.3, 5, 0.25]]}>
      <rect x={-100} y={-100} width={1280} height={2120} fill="#4A2E1C" />
      {Array.from({length: 9}, (_, k) => <path key={k} d={`M -100 ${200 + k * 210} Q 540 ${180 + k * 210} 1180 ${210 + k * 210}`} stroke="#3A2214" strokeWidth={5} fill="none" />)}
      <Glow x={200} y={600} r={700} col="#FFC070" o={0.4} />
      <g transform={`translate(${540 + toss * 420} ${1080 + toss * 260}) rotate(${-4 + crush * 25 + toss * 60}) scale(${sx} ${sy})`}>
        <Contract x={0} y={0} s={1.5} lines={PAPAL} />
        {crush > 0 && Array.from({length: 7}, (_, k) => <path key={k} d={`M ${-250 + k * 80} -340 L ${-200 + k * 70} ${-40 + (k % 2) * 80} L ${-240 + k * 76} 340`} stroke="#8A7050" strokeWidth={4 + crush * 6} fill="none" opacity={crush} />)}
      </g>
      <Sleeve from={[hx + 120, 2200]} to={[hx, hy]} col="#8A8E94" w0={130} w1={66} />
      {Array.from({length: 6}, (_, k) => <path key={k} d={`M ${hx + 110 - k * 4} ${2150 - k * 70} q 30 -10 60 0`} stroke="#5E636A" strokeWidth={4} fill="none" opacity={grab} />)}
      <Hand x={hx} y={hy - 20} ang={-90} kind={grab < 0.5 ? 'open' : 'fist'} skin="#D2A07A" shade="#B5825C" s={2.4} />
    </Cam>
  );
};
export const S5: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.then, x: 540, y: 1020, z: 1.14}, {t: T.for3, x: 540, y: 930, z: 1.2, ease: 'sine'}]}>
    <BgVideo src="sack1204/bg/const.mp4" from={T.then} />
  </Cam>
);

/* ============================== S6 three days: the bronze horses ============================== */
/** One of the four gilded bronze horses of the Hippodrome (now at St Mark's, Venice): walking, one foreleg raised, facing left. */
const BronzeHorse: React.FC<{x: number; y: number; s?: number; ph?: number}> = ({x, y, s = 1, ph = 0}) => {
  const id = uidOf();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F0C860" /><stop offset="0.55" stopColor="#B88A2E" /><stop offset="1" stopColor="#6E4C18" /></linearGradient></defs>
      <g fill={`url(#${id}g)`} stroke={INK} strokeWidth={5} strokeLinejoin="round">
        <path d="M 96 -168 Q 150 -150 140 -60 Q 128 -100 106 -140 Z" />
        <path d="M 60 -112 L 66 -4 L 86 -4 L 92 -112 Z" />
        <path d="M 84 -116 L 100 -4 L 120 -4 L 112 -124 Z" />
        <path d="M -72 -118 L -64 -4 L -44 -4 L -48 -118 Z" />
        <path d={`M -96 -124 Q -132 -${92 + ph} -118 -${58 + ph} L -100 -${50 + ph} Q -110 -86 -74 -112 Z`} />
        <ellipse cx={0} cy={-150} rx={118} ry={56} />
        <path d="M -74 -184 Q -104 -250 -118 -300 L -84 -322 Q -54 -262 -20 -196 Z" />
        <path d="M -118 -300 Q -150 -298 -176 -256 L -162 -240 Q -136 -258 -106 -266 L -84 -322 Z" />
        <path d="M -98 -318 L -92 -346 L -80 -320 Z" />
      </g>
      <path d="M -82 -318 Q -50 -260 -22 -200" stroke="#5A3A12" strokeWidth={10} fill="none" />
      <circle cx={-130} cy={-282} r={4} fill={INK} />
      <path d="M -60 -170 Q 0 -200 90 -178" stroke="#FFF0B0" strokeWidth={6} fill="none" opacity={0.6} />
    </g>
  );
};
const SilverCart: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[[-120, -150], [-40, -190], [50, -170], [120, -140]].map(([a, b], i) => (
      <g key={i}>
        <path d={`M ${a - 30} -80 L ${a - 20} ${b} L ${a + 20} ${b} L ${a + 30} -80 Z`} fill={i % 2 ? '#C9D0D6' : '#E0BE4A'} stroke={INK} strokeWidth={4} />
        <ellipse cx={a} cy={b} rx={22} ry={7} fill="#F2F4F6" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    <path d="M -10 -200 L -10 -260 M -40 -240 L 20 -240 M -40 -240 L -40 -220 M 20 -240 L 20 -220" stroke="#D6DCE0" strokeWidth={8} />
    <path d="M -200 -90 L 200 -90 L 180 0 L -180 0 Z" fill="#6A4428" stroke={INK} strokeWidth={6} />
    {[-130, 130].map((wx, i) => (
      <g key={i} transform={`translate(${wx} 10) rotate(${-t * 120})`}>
        <circle r={56} fill="none" stroke="#4A2E1A" strokeWidth={12} />
        {[0, 60, 120].map((a) => <path key={a} d={`M 0 0 L ${56 * Math.cos((a * Math.PI) / 180)} ${56 * Math.sin((a * Math.PI) / 180)} M 0 0 L ${-56 * Math.cos((a * Math.PI) / 180)} ${-56 * Math.sin((a * Math.PI) / 180)}`} stroke="#4A2E1A" strokeWidth={7} />)}
        <circle r={10} fill="#3A2414" />
      </g>
    ))}
  </g>
);
export const SilFilter: React.FC<{id: string; col?: [number, number, number]}> = ({id, col = [0.08, 0.05, 0.05]}) => (
  <filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`0 0 0 0 ${col[0]}  0 0 0 0 ${col[1]}  0 0 0 0 ${col[2]}  0 0 0 1 0`} /></filter>
);
export const S6: React.FC<ShotProps> = ({t, T}) => {
  const low = eio(p01(t, T.for3 + 0.3, T.inHagia - 0.2));
  const cartX = 1200 - (t - T.for3) * 260;
  return (
    <Cam t={t} keys={[{t: T.for3, x: 560, y: 1080, z: 1.06, r: 7}, {t: T.stripped, x: 680, y: 1200, z: 1.3, r: 7, ease: 'cubic'}, {t: T.inHagia, x: 700, y: 1240, z: 1.36, r: 6, ease: 'sine'}]}>
      <defs>
        <linearGradient id="s6sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1A0A0C" /><stop offset="0.5" stopColor="#6A1A12" /><stop offset="0.8" stopColor="#D2581E" /></linearGradient>
        <SilFilter id="s6sil" />
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="url(#s6sky)" />
      <Layer depth={0.4}>
        <Smoke t={t} x={200} y={1200} s={1.6} col="#24161A" o={0.5} seed="a" />
        <Smoke t={t + 2} x={850} y={1150} s={1.4} col="#24161A" o={0.45} seed="b" />
        <path d="M 120 1240 L 140 760 L 160 1240 Z" fill="#2A1612" />
        <path d="M -100 1240 L -100 1120 Q 300 1080 700 1120 L 1180 1110 L 1180 1240 Z" fill="#2A1612" />
      </Layer>
      <Glow x={540} y={1100} r={800} col="#FF7A2A" o={0.5} />
      {/* the Hippodrome's starting-gate tower with the four horses on top, a wooden derrick lowering one */}
      <path d="M 260 1640 L 260 1040 L 920 1040 L 920 1640 Z" fill="#7A5A48" stroke={INK} strokeWidth={8} />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${300 + k * 160} 1640 L ${300 + k * 160} 1300 Q ${360 + k * 160} 1220 ${420 + k * 160} 1300 L ${420 + k * 160} 1640 Z`} fill="#2A1A14" stroke={INK} strokeWidth={5} />)}
      {[0, 1].map((k) => <path key={k} d={`M 260 ${1140 + k * 110} L 920 ${1140 + k * 110}`} stroke="#9A4A34" strokeWidth={8} />)}
      <path d="M 240 1020 L 940 1020 L 940 1050 L 240 1050 Z" fill="#9A7A64" stroke={INK} strokeWidth={6} />
      {[330, 520, 710].map((x, i) => <BronzeHorse key={i} x={x} y={1020} s={0.72} ph={i * 8} />)}
      <path d="M 900 1020 L 960 700 L 1000 700 M 960 700 L 1080 700" stroke="#4A2E1A" strokeWidth={16} fill="none" />
      <path d="M 980 1020 L 1010 720" stroke="#4A2E1A" strokeWidth={10} />
      <path d={`M 1030 700 L 1030 ${780 + low * 520}`} stroke="#C2A27A" strokeWidth={5} />
      <path d={`M 1030 ${780 + low * 520} L 970 ${820 + low * 520} M 1030 ${780 + low * 520} L 1100 ${826 + low * 520}`} stroke="#C2A27A" strokeWidth={4} />
      <g transform={`rotate(${Math.sin(t * 2.2) * 4} 1030 ${800 + low * 520})`}><BronzeHorse x={1040} y={980 + low * 520} s={0.72} ph={20} /></g>
      <path d="M -200 1640 L 1280 1640 L 1280 2200 L -200 2200 Z" fill="#3A2420" />
      <path d="M -200 1640 L 1280 1640 L 1280 1660 L -200 1660 Z" fill="#6A3A2A" />
      <SilverCart x={cartX} y={1800} s={1.05} t={t} />
      <g filter="url(#s6sil)">
        <Person look={KNIGHT(1)} x={cartX + 300} y={1890} scale={0.7} t={t} seed={91} walking pose="carry" back />
        <Person look={KNIGHT(2)} x={cartX - 320} y={1900} scale={0.72} t={t} seed={92} walking pose="carry" back />
      </g>
      <Embers t={t} n={40} seed="s6" />
      <Shade lights={[{x: 600, y: 1100, r: 1100}]} dark={0.22} />
    </Cam>
  );
};

/* ============================== S7 Hagia Sophia: the altar smashed ============================== */
const HSInterior: React.FC<{t: number; light?: number}> = ({t, light = 1}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#5A3A22" />
    {/* the dome on its ring of 40 windows: light pours in */}
    <defs>
      <radialGradient id="hsdome" cx="0.5" cy="0.9" r="0.9"><stop offset="0" stopColor="#F2D27A" /><stop offset="0.6" stopColor="#C9A23A" /><stop offset="1" stopColor="#7A5A1E" /></radialGradient>
      <linearGradient id="hsray" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF2C8" stopOpacity={0.5} /><stop offset="1" stopColor="#FFF2C8" stopOpacity={0} /></linearGradient>
    </defs>
    <path d="M 60 620 Q 60 80 540 60 Q 1020 80 1020 620 Z" fill="url(#hsdome)" stroke={INK} strokeWidth={8} />
    {Array.from({length: 16}, (_, k) => <path key={k} d={`M ${540} 70 Q ${540 + (k - 7.5) * 40} 300 ${90 + k * 60} 560`} stroke="#A07A2A" strokeWidth={4} fill="none" />)}
    <path d="M 60 560 L 1020 560 L 1020 640 L 60 640 Z" fill="#6A4A22" stroke={INK} strokeWidth={6} />
    {Array.from({length: 20}, (_, k) => <path key={k} d={`M ${80 + k * 47} 632 L ${80 + k * 47} 590 Q ${96 + k * 47} 568 ${112 + k * 47} 590 L ${112 + k * 47} 632 Z`} fill="#FFF4D0" opacity={0.9} />)}
    {[[220, 640, 150, 1500], [480, 640, 520, 1600], [760, 640, 880, 1550]].map(([x0, y0, x1, y1], i) => (
      <path key={i} d={`M ${x0 - 30} ${y0} L ${x0 + 30} ${y0} L ${x1 + 120} ${y1} L ${x1 - 120} ${y1} Z`} fill="url(#hsray)" opacity={(0.55 + 0.1 * Math.sin(t * 0.8 + i)) * light} />
    ))}
    {/* pendentives, great arches, two tiers of arcades on green marble columns */}
    <path d="M -200 640 L 60 640 Q 60 900 -200 1000 Z M 1280 640 L 1020 640 Q 1020 900 1280 1000 Z" fill="#B8902E" stroke={INK} strokeWidth={6} />
    <path d="M -200 640 L 1280 640 L 1280 700 L -200 700 Z" fill="#7A5430" />
    {[0, 1].map((row) => Array.from({length: 7}, (_, k) => {
      const y0 = 760 + row * 330, w = 160;
      const x = -40 + k * w;
      return (
        <g key={row + '-' + k}>
          <path d={`M ${x} ${y0 + 300} L ${x} ${y0 + 80} Q ${x + w / 2} ${y0 - 20} ${x + w} ${y0 + 80} L ${x + w} ${y0 + 300} Z`} fill="#2A1C14" />
          <rect x={x - 12} y={y0 + 60} width={24} height={250} fill="#3E6A4E" stroke={INK} strokeWidth={4} />
          <rect x={x - 20} y={y0 + 50} width={40} height={18} fill="#D9C9A0" stroke={INK} strokeWidth={3} />
        </g>
      );
    }))}
    <path d="M -200 1420 L 1280 1420 L 1280 1460 L -200 1460 Z" fill="#7A5430" />
    {/* apse wall + floor (grey marble with green bands) */}
    <path d="M -200 1460 L 1280 1460 L 1280 1700 L -200 1700 Z" fill="#8A7A6A" />
    {Array.from({length: 8}, (_, k) => <rect key={k} x={-180 + k * 190} y={1480} width={170} height={200} fill={k % 2 ? '#A8A096' : '#9AA096'} stroke="#6A5E52" strokeWidth={3} />)}
    <path d="M -200 1700 L 1280 1700 L 1280 2200 L -200 2200 Z" fill="#B8B2A8" />
    {[1780, 1900, 2050].map((y, i) => <path key={i} d={`M -200 ${y} L 1280 ${y + 10}`} stroke="#5E7A6A" strokeWidth={14 + i * 6} opacity={0.6} />)}
  </g>
);
/** The jewelled altar table under its silver canopy (ciborium). topple 0..1 = tips over to the right; brk 0..1 = breaks apart. */
const Altar: React.FC<{t: number; topple: number; brk: number}> = ({topple, brk}) => (
  <g>
    {/* ciborium: four silver columns and a small dome (stays standing) */}
    {[300, 780].map((x, i) => <rect key={i} x={x - 16} y={1220} width={32} height={560} fill="#C9D0D6" stroke={INK} strokeWidth={5} />)}
    <path d="M 270 1230 L 810 1230 L 810 1190 L 270 1190 Z" fill="#D6DCE0" stroke={INK} strokeWidth={5} />
    <path d="M 330 1190 Q 540 1010 750 1190 Z" fill="#C9D0D6" stroke={INK} strokeWidth={5} />
    <path d="M 540 1060 L 540 1000 M 524 1020 L 556 1020" stroke="#E0BE4A" strokeWidth={8} />
    {brk < 0.01 ? (
      <g transform={`rotate(${topple * 84} 720 1770)`}>
        <rect x={380} y={1560} width={340} height={210} fill="#C9A23A" stroke={INK} strokeWidth={6} />
        <rect x={360} y={1530} width={380} height={40} fill="#E0BE4A" stroke={INK} strokeWidth={6} />
        {[[430, 1620, '#B8231A'], [550, 1640, '#2E5AA8'], [670, 1620, '#2E8A4E'], [490, 1710, '#2E5AA8'], [610, 1710, '#B8231A']].map(([x, y, c], i) => (
          <g key={i}><circle cx={x as number} cy={y as number} r={16} fill={c as string} stroke={INK} strokeWidth={3} /><circle cx={(x as number) - 5} cy={(y as number) - 5} r={4} fill="#FFF" opacity={0.7} /></g>
        ))}
        <path d="M 550 1590 L 550 1690 M 520 1620 L 580 1620" stroke="#8A6420" strokeWidth={8} />
      </g>
    ) : (
      <g>
        {[[400, 1700, -30, -80, 40], [560, 1720, 10, -40, -20], [700, 1690, 40, -60, 70], [820, 1760, 90, 10, 110]].map(([x, y, dx, dy, r], i) => (
          <g key={i} transform={`translate(${x + dx * brk} ${y + dy * Math.sin(brk * Math.PI) + 30 * brk}) rotate(${r * brk})`}>
            <path d={['M -80 -40 L 70 -50 L 60 40 L -70 30 Z', 'M -60 -30 L 80 -20 L 50 40 L -80 20 Z', 'M -50 -40 L 60 -30 L 70 30 L -60 40 Z', 'M -90 -10 L 100 -20 L 90 14 L -80 16 Z'][i]} fill={i === 3 ? '#E0BE4A' : '#C9A23A'} stroke={INK} strokeWidth={5} />
            <path d="M -30 -10 L 10 20 L -10 30" stroke="#6E4C18" strokeWidth={3} fill="none" />
          </g>
        ))}
        {Array.from({length: 10}, (_, k) => {
          const a = (k / 10) * Math.PI - Math.PI;
          const d = 80 + 260 * brk;
          return <circle key={k} cx={600 + Math.cos(a) * d} cy={1720 + Math.sin(a) * d * 0.5 + 300 * brk * brk} r={10} fill={['#B8231A', '#2E5AA8', '#2E8A4E'][k % 3]} stroke={INK} strokeWidth={3} />;
        })}
        {Array.from({length: 16}, (_, k) => <circle key={'d' + k} cx={600 + (R('dust' + k) - 0.5) * 700 * brk} cy={1760 - R('dy' + k) * 260 * brk} r={20 + 40 * brk} fill="#D8CFC0" opacity={0.4 * (1 - brk * 0.6)} />)}
      </g>
    )}
  </g>
);
export const S7: React.FC<ShotProps> = ({t, T}) => {
  const pull = p01(t, T.smashed - 0.5, T.smashed);
  const topple = Math.pow(p01(t, T.smashed - 0.2, T.smashed + 0.04), 2);
  const brk = eo(p01(t, T.smashed + 0.04, T.smashed + 0.7));
  return (
    <Cam t={t} keys={[{t: T.inHagia, x: 540, y: 560, z: 1.18}, {t: T.inHagia + 0.7, x: 540, y: 620, z: 1.2, ease: 'sine'}, {t: T.smashed - 0.4, x: 560, y: 1520, z: 1.55, ease: 'cubic'}, {t: T.led, x: 570, y: 1540, z: 1.6, ease: 'sine'}]}
      shake={[[T.smashed + 0.04, 16, 0.45]]}>
      <defs><SilFilter id="s7sil" /></defs>
      <HSInterior t={t} />
      <Glow x={540} y={1700} r={600} col="#FF8A40" o={0.35} />
      {/* soldiers' shadows on the floor, hauling on the ropes from off-frame */}
      <g opacity={0.45} filter="url(#s7sil)">
        <g transform={`translate(${-60 - pull * 20} 1980) skewX(-30) scale(1 0.5)`}><Person look={KNIGHT(0)} x={0} y={0} scale={0.9} t={t} seed={95} pose="reins" /></g>
        <g transform={`translate(${1160 + pull * 20} 1990) skewX(30) scale(1 0.5)`}><Person look={KNIGHT(3)} x={0} y={0} scale={0.9} t={t} seed={96} pose="reins" /></g>
      </g>
      {brk < 0.01 && <path d={`M -100 ${1900 - pull * 30} L 400 1650 M 1180 ${1910 - pull * 30} L 720 1650`} stroke="#B89A6A" strokeWidth={8} />}
      <Altar t={t} topple={topple} brk={brk} />
      <Shade lights={[{x: 540, y: 900, r: 1100}]} dark={0.18} />
      {t > T.smashed && t < T.smashed + 0.07 && <rect x={-200} y={-200} width={1480} height={2400} fill="#FFF0D0" opacity={0.6} />}
    </Cam>
  );
};

/* ============================== S8 mules in the sanctuary ============================== */
const MuleLegs: React.FC<{t: number; T: ShotProps['T']}> = ({t, T}) => {
  const slip = p01(t, T.mules + 0.25, T.mules + 0.55);
  const slipBack = p01(t, T.mules + 0.8, T.sanctuary + 0.5);
  const sl = Math.sin(slip * Math.PI * 0.5) * (1 - slipBack);
  const bodyX = 760 - (t - T.led) * 140;
  const dip = sl * 40;
  const legs: [number, number, boolean][] = [[-210, 0, true], [-150, Math.PI, true], [170, Math.PI * 0.5, false], [230, Math.PI * 1.5, false]];
  const leg = (dx: number, ph: number, front: boolean, key: number) => {
    const swing = Math.sin(t * 6 + ph) * 10 + (front && key === 0 ? -sl * 34 : 0);
    const hx = bodyX + dx, top = 720 + dip;
    return (
      <g key={key} transform={`rotate(${swing} ${hx} ${top})`}>
        <path d={`M ${hx - 34} ${top} Q ${hx - 30} ${top + 300} ${hx - 18} ${top + 420} L ${hx - 16} ${top + 700} L ${hx + 16} ${top + 700} L ${hx + 18} ${top + 420} Q ${hx + 34} ${top + 300} ${hx + 34} ${top} Z`} fill="#6E5A4A" stroke={INK} strokeWidth={6} />
        <ellipse cx={hx} cy={top + 430} rx={22} ry={16} fill="#5A4838" />
        <path d={`M ${hx - 24} ${top + 700} L ${hx + 26} ${top + 700} L ${hx + 32} ${top + 760} L ${hx - 30} ${top + 760} Z`} fill="#2A2018" stroke={INK} strokeWidth={5} />
      </g>
    );
  };
  return (
    <g>
      {legs.map(([dx, ph, f], i) => <g key={'r' + i} opacity={0.22} transform={`translate(0 ${2 * (1480 + dip)}) scale(1 -1)`}>{leg(dx, ph, f, i)}</g>)}
      {legs.map(([dx, ph, f], i) => leg(dx, ph, f, i))}
      <path d={`M ${bodyX - 330} ${560 + dip} Q ${bodyX} ${820 + dip} ${bodyX + 330} ${560 + dip} L ${bodyX + 330} ${400} L ${bodyX - 330} ${400} Z`} fill="#7A6654" stroke={INK} strokeWidth={6} />
      {/* sacks of looted silver hanging from the pack saddle */}
      {[-150, 120].map((dx, i) => (
        <g key={i}>
          <path d={`M ${bodyX + dx - 90} ${520 + dip} Q ${bodyX + dx - 110} ${860 + dip} ${bodyX + dx} ${900 + dip} Q ${bodyX + dx + 110} ${860 + dip} ${bodyX + dx + 90} ${520 + dip} Z`} fill="#A08A5E" stroke={INK} strokeWidth={6} />
          <path d={`M ${bodyX + dx - 40} ${540 + dip} L ${bodyX + dx - 30} ${450 + dip} L ${bodyX + dx + 10} ${450 + dip} L ${bodyX + dx + 6} ${540 + dip} Z`} fill="#D6DCE0" stroke={INK} strokeWidth={4} />
          <ellipse cx={bodyX + dx - 10} cy={450 + dip} rx={28} ry={9} fill="#EEF2F4" stroke={INK} strokeWidth={3} />
          <path d={`M ${bodyX + dx + 40} ${520 + dip} L ${bodyX + dx + 70} ${430 + dip}`} stroke="#E0BE4A" strokeWidth={10} />
          <circle cx={bodyX + dx + 74} cy={420 + dip} r={14} fill="#E0BE4A" stroke={INK} strokeWidth={3} />
        </g>
      ))}
      {sl > 0.05 && [0, 1, 2].map((k) => <path key={k} d={`M ${bodyX - 230 - k * 30} ${1478 + k * 6} l ${-80 * sl} 0`} stroke="#FFFFFF" strokeWidth={4} opacity={0.7 * sl} />)}
    </g>
  );
};
export const S8: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.led, x: 560, y: 1330, z: 1.45}, {t: T.andA, x: 500, y: 1350, z: 1.52, ease: 'sine'}]} shake={[[T.mules + 0.3, 4, 0.3]]}>
    <defs><SilFilter id="s8sil" /></defs>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#6A5E54" />
    {Array.from({length: 6}, (_, k) => (
      <g key={k}>
        <rect x={-180 + k * 240} y={120} width={220} height={560} fill={k % 2 ? '#8A9086' : '#7E8A80'} stroke="#4E4A44" strokeWidth={6} />
        <path d={`M ${-120 + k * 240} 160 Q ${-70 + k * 240} 400 ${-110 + k * 240} 640 M ${-20 + k * 240} 160 Q ${-60 + k * 240} 400 ${-30 + k * 240} 640`} stroke="#5E665E" strokeWidth={4} fill="none" opacity={0.6} />
      </g>
    ))}
    <rect x={-200} y={680} width={1480} height={800} fill="#5A524A" />
    {Array.from({length: 6}, (_, k) => <rect key={k} x={-180 + k * 240} y={720} width={220} height={720} fill={k % 2 ? '#7A7E74' : '#6E7468'} stroke="#4A463E" strokeWidth={5} />)}
    <g opacity={0.5} filter="url(#s8sil)">
      {[0, 1, 2].map((k) => <Person key={k} look={KNIGHT(k)} x={1300 - (t - T.led) * 200 - k * 260} y={1460} scale={1.25} t={t} seed={97 + k} walking pose="spear" back />)}
    </g>
    <Glow x={900} y={900} r={700} col="#FF9A50" o={0.3} />
    <rect x={-200} y={1480} width={1480} height={720} fill="#D8D2C8" />
    {Array.from({length: 7}, (_, k) => <path key={k} d={`M ${-200 + k * 220} 1480 L ${-400 + k * 260} 2200`} stroke="#B8B0A4" strokeWidth={3} />)}
    <path d="M -200 1700 L 1280 1700" stroke="#7A9A86" strokeWidth={30} opacity={0.5} />
    <MuleLegs t={t} T={T} />
    <Shade lights={[{x: 700, y: 1100, r: 1000}]} dark={0.3} />
  </Cam>
);

/* ============================== S9 the patriarch's throne ============================== */
export const S9: React.FC<ShotProps> = ({t, T}) => {
  const sway = Math.sin(t * 3.2) * 3;
  const tamb = p01(t, T.andA, T.andA + 0.8);
  const roll = Math.sin(tamb * Math.PI * 3) * (1 - tamb) * 20;
  return (
    <Cam t={t} keys={[{t: T.andA, x: 540, y: 1000, z: 1.02}, {t: T.throne, x: 540, y: 960, z: 1.1, ease: 'sine'}, {t: T.even1, x: 540, y: 930, z: 1.16, ease: 'sine'}]}>
      <defs><SilFilter id="s9sil" col={[0.04, 0.02, 0.02]} /></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#2A1A14" />
      {/* the apse: gold semidome, marble wall, the stepped synthronon seen from above (high angle) */}
      <path d="M -100 760 Q -100 80 540 60 Q 1180 80 1180 760 Z" fill="#9A7428" stroke={INK} strokeWidth={8} />
      <path d="M 80 760 Q 80 240 540 220 Q 1000 240 1000 760" fill="none" stroke="#C9A23A" strokeWidth={10} />
      <path d="M -100 760 L 1180 760 L 1180 1260 L -100 1260 Z" fill="#8A7E70" />
      {Array.from({length: 6}, (_, k) => <rect key={k} x={-80 + k * 210} y={780} width={190} height={460} fill={k % 2 ? '#9A9488' : '#928C80'} stroke="#5E564C" strokeWidth={4} />)}
      {/* the shadow cast by the torch: a woman seated on the throne, singing — only a shadow (symbolic) */}
      <g opacity={0.62} filter="url(#s9sil)" transform={`translate(300 1180) rotate(${sway} 0 0) scale(1.5)`}>
        <path d="M -80 0 L -90 -160 Q -100 -250 -50 -280 Q -60 -330 -20 -350 Q 30 -360 40 -310 Q 50 -280 30 -260 Q 80 -230 90 -170 L 150 -230 L 166 -214 L 100 -130 L 90 0 Z" fill="#000" />
        <path d="M -60 -330 Q -100 -280 -100 -200 L -70 -210 Q -70 -280 -40 -320 Z" fill="#000" />
      </g>
      {Array.from({length: 4}, (_, k) => <path key={k} d={`M ${-100} ${1260 + k * 110} Q 540 ${1180 + k * 120} 1180 ${1260 + k * 110} L 1180 ${1330 + k * 110} Q 540 ${1250 + k * 120} -100 ${1330 + k * 110} Z`} fill={k % 2 ? '#B0A898' : '#A49C8C'} stroke="#5E564C" strokeWidth={4} />)}
      {/* the empty marble throne at the centre of the steps */}
      <path d="M 430 1250 L 430 960 Q 540 900 650 960 L 650 1250 Z" fill="#D6CFC0" stroke={INK} strokeWidth={7} />
      <path d="M 400 1260 L 680 1260 L 680 1190 L 400 1190 Z" fill="#C2BAA8" stroke={INK} strokeWidth={6} />
      <path d="M 400 1190 L 400 1110 L 430 1110 L 430 1190 M 650 1190 L 650 1110 L 680 1110 L 680 1190" fill="#C2BAA8" stroke={INK} strokeWidth={5} />
      <path d="M 540 1000 L 540 1080 M 515 1030 L 565 1030 M 520 1056 L 560 1056" stroke="#9A8A6A" strokeWidth={6} />
      {/* the torch on its bracket (right) — the light that throws the shadow */}
      <path d="M 980 1060 L 1040 1060 L 1040 1080 L 980 1080 Z" fill="#3A2414" />
      <path d="M 960 980 L 1000 980 L 990 1070 L 970 1070 Z" fill="#5A3A22" stroke={INK} strokeWidth={4} />
      <Flame x={980} y={980} s={1.6} t={t} />
      {/* the dropped tambourine on the steps, settling */}
      <g transform={`translate(${620 + tamb * 60} 1500) rotate(${roll})`}>
        <ellipse cx={0} cy={0} rx={70} ry={30} fill="#C9A26A" stroke={INK} strokeWidth={5} />
        <ellipse cx={0} cy={-4} rx={56} ry={22} fill="#E8D8B0" />
        {[-50, -16, 18, 52].map((x, i) => <ellipse key={i} cx={x} cy={i % 2 ? 22 : 20} rx={9} ry={4} fill="#D6DCE0" stroke={INK} strokeWidth={2} />)}
      </g>
      <path d="M 220 1640 L 300 1600 L 330 1630 M 760 1700 L 860 1690" stroke="#C9A23A" strokeWidth={10} />
      <ellipse cx={240} cy={1650} rx={34} ry={12} fill="#C9A23A" stroke={INK} strokeWidth={4} />
      <Shade lights={[{x: 980, y: 1000, r: 1200}]} dark={0.5} />
    </Cam>
  );
};

/* ============================== S10 Innocent III: furious ============================== */
/** `s` (opt-in, assessment 2026-12-09): the default quill is ≈ 470 rig units ≈ 1.2 m; a real quill/reed pen is 25–32 cm ≈ 100–130
    units — pass s ≈ 0.27 for true size (frame-critic §4). Default 1 keeps old videos unchanged. */
export const QuillHeld: React.FC<{split: number; s?: number}> = ({split, s = 1}) => (
  <g transform={`rotate(28) scale(${s})`}>
    <path d="M 0 30 L 8 0 L 16 -200 Q 60 -320 30 -440 Q -10 -320 -6 -200 L -2 0 Z" fill="#F4EEE2" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 6 0 L 12 -420" stroke="#C9BFA8" strokeWidth={3} />
    <path d={`M -2 30 L ${-4 - split * 10} ${54 + split * 6} M 6 30 L ${10 + split * 10} ${54 + split * 6}`} stroke="#2A1C12" strokeWidth={5} strokeLinecap="round" />
  </g>
);
export const S10: React.FC<ShotProps> = ({t, T}) => {
  const split = p01(t, T.furious, T.furious + 0.08);
  const write = t < T.furious ? Math.sin(t * 22) * 10 : 0;
  return (
    <Cam t={t} keys={[{t: T.even1, x: 540, y: 1060, z: 1.28}, {t: T.furious - 0.45, x: 560, y: 1150, z: 1.4, ease: 'sine'}, {t: T.furious + 0.05, x: 700, y: 1660, z: 2.6, ease: 'expo'}, {t: T.smash, x: 704, y: 1664, z: 2.66, ease: 'sine'}]}
      shake={[[T.furious + 0.02, 7, 0.3]]}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#6A6460" />
      {Array.from({length: 12}, (_, k) => <path key={k} d={`M -200 ${k * 160} L 1280 ${k * 160}`} stroke="#5A5450" strokeWidth={4} />)}
      <path d="M 700 980 L 700 520 Q 700 420 800 400 Q 900 420 900 520 L 900 980 Z" fill="#AEB8C2" stroke={INK} strokeWidth={8} />
      <path d="M 700 820 L 900 820 L 900 980 L 700 980 Z" fill="#8A949E" />
      <path d="M 720 820 L 740 760 L 760 820 M 800 820 Q 830 740 860 820" fill="#7A8490" />
      <path d="M 80 300 L 380 300 L 380 1100 L 80 1100 Z" fill="#7A1F1F" stroke={INK} strokeWidth={6} />
      <Glow x={800} y={700} r={520} col="#E8EEF4" o={0.4} />
      <Person look={INNOCENT} x={540} y={1960} scale={1.5} t={t} seed={101} hideBelow
        expressions={[[T.even1, 'stern'], [T.furious - 0.1, 'angry']]} lookY={0.55} pitch={0.35}
        hands={{l: [-150, -250], r: [80, -250]}} handShape={{l: 'relaxed', r: 'relaxed'}} />
      <path d="M -120 1420 L 1200 1420 L 1280 1760 L -200 1760 Z" fill="#5A3E28" stroke={INK} strokeWidth={8} />
      <path d="M -200 1760 L 1280 1760 L 1280 2200 L -200 2200 Z" fill="#3E2A1A" stroke={INK} strokeWidth={8} />
      <g transform="translate(600 1600) scale(1 0.55)"><Contract x={0} y={0} s={0.62} r={2} /></g>
      <rect x={300} y={1500} width={44} height={50} rx={8} fill="#2A2A30" stroke={INK} strokeWidth={4} />
      {split > 0 && Array.from({length: 14}, (_, k) => {
        const a = (k / 14) * Math.PI * 2;
        return <circle key={k} cx={690 + Math.cos(a) * (20 + 50 * split + (k % 3) * 14)} cy={1640 + Math.sin(a) * (10 + 22 * split)} r={4 + (k % 4) * 3} fill="#1A1410" />;
      })}
      <Sleeve from={[680, 1430]} to={[690 + write, 1560]} col="#F2EEE4" w0={66} w1={44} />
      <g transform={`translate(${700 + write} 1590)`}><Hand x={0} y={0} ang={90} kind="pinch" skin="#E8C29C" shade="#CC9C6E" s={1.45}><g transform="translate(14 0) rotate(-90)"><QuillHeld split={split} /></g></Hand></g>
      <Shade lights={[{x: 800, y: 800, r: 1100}]} dark={0.25} />
    </Cam>
  );
};

/* ============================== S11 ember → dust on the broken stones ============================== */
export const S11: React.FC<ShotProps> = ({t, T}) => {
  const black = t < T.smash + 5 / 30;
  if (black) {
    const u = p01(t, T.smash, T.smash + 5 / 30);
    return (
      <g>
        <rect x={0} y={0} width={1080} height={1920} fill="#050404" />
        <circle cx={560} cy={1100} r={7} fill="#FF8A30" opacity={1 - u * 0.6} />
        <Glow x={560} y={1100} r={60} col="#FF7A20" o={0.6 * (1 - u)} />
        <path d={`M 560 1090 Q ${540 + u * 20} 1000 570 920 Q 600 860 ${570 - u * 10} 790`} stroke="#4A4448" strokeWidth={6} fill="none" opacity={0.6} />
      </g>
    );
  }
  return (
    <Cam t={t} keys={[{t: T.smash, x: 520, y: 1260, z: 1.3}, {t: T.pope2, x: 560, y: 1240, z: 1.36, ease: 'sine'}]}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#3A4048" />
      {Array.from({length: 8}, (_, k) => <rect key={k} x={-180 + k * 190} y={600} width={170} height={600} fill={k % 2 ? '#4E565E' : '#48505A'} stroke="#2E3238" strokeWidth={4} />)}
      <path d="M -200 1200 L 1280 1200 L 1280 2200 L -200 2200 Z" fill="#6A7078" />
      {[[360, 1420, -12], [600, 1460, 8], [800, 1400, 26], [480, 1560, -30]].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d={['M -90 -40 L 80 -50 L 70 40 L -80 30 Z', 'M -60 -30 L 90 -20 L 60 40 L -80 20 Z', 'M -50 -40 L 60 -30 L 70 30 L -60 40 Z', 'M -100 -12 L 110 -20 L 100 14 L -90 18 Z'][i]} fill="#8E949A" stroke="#22262A" strokeWidth={5} />
          <path d="M -60 -38 L 70 -46" stroke="#B8BEC4" strokeWidth={6} opacity={0.7} />
        </g>
      ))}
      <path d="M 120 600 Q 180 680 250 600 M 140 620 L 200 700 L 250 620 M 185 600 L 200 700" stroke="#A8B0B8" strokeWidth={2} fill="none" opacity={0.6} />
      {Array.from({length: 40}, (_, k) => {
        const u = (t * 0.08 + R('dm' + k)) % 1;
        return <circle key={k} cx={200 + R('dx' + k) * 700 + Math.sin(t + k) * 20} cy={500 + u * 1100} r={2 + R('dr' + k) * 2} fill="#D6DCE2" opacity={0.6 * Math.sin(u * Math.PI)} />;
      })}
      <path d="M 700 -200 L 1000 -200 L 700 1700 L 300 1700 Z" fill="#C8D0D8" opacity={0.12} />
      <Shade lights={[{x: 600, y: 1300, r: 900}]} dark={0.3} />
    </Cam>
  );
};

/* ============================== S12 Athens 2001: John Paul II ============================== */
const AthensRoom: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#E4DCCB" />
    <rect x={-200} y={1150} width={1480} height={1100} fill="#B89A72" />
    {Array.from({length: 8}, (_, k) => <rect key={k} x={-180 + k * 190} y={1170} width={170} height={300} fill="none" stroke="#9A7C56" strokeWidth={5} />)}
    {/* tall window: daylight over Athens and the Acropolis */}
    <rect x={600} y={260} width={380} height={760} fill="#9CC8E8" stroke="#8A6A44" strokeWidth={14} />
    <path d="M 610 760 Q 700 700 790 720 Q 860 660 970 700 L 970 1010 L 610 1010 Z" fill="#C8B48C" />
    <path d="M 700 720 L 700 690 L 880 690 L 880 720 Z" fill="#EDE4D0" />
    <path d="M 694 690 L 790 664 L 886 690 Z" fill="#EDE4D0" />
    {Array.from({length: 8}, (_, k) => <rect key={k} x={706 + k * 22} y={692} width={8} height={28} fill="#D2C6AC" />)}
    <path d="M 610 900 Q 790 860 970 900 L 970 1010 L 610 1010 Z" fill="#E8DCC4" />
    {Array.from({length: 10}, (_, k) => <rect key={k} x={620 + k * 34} y={910 + (k % 3) * 20} width={20} height={16} fill="#C6B48E" />)}
    <path d="M 790 260 L 790 1020 M 600 640 L 980 640" stroke="#8A6A44" strokeWidth={10} />
    <path d="M 560 220 Q 600 600 560 1080 L 620 1080 Q 640 600 620 220 Z M 1020 220 Q 980 600 1020 1080 L 960 1080 Q 940 600 960 220 Z" fill="#8A1F2A" />
    <path d="M 80 360 L 360 360 L 360 760 L 80 760 Z" fill="#C9A23A" stroke="#6A4A1E" strokeWidth={10} />
    <path d="M 160 420 L 280 420 L 280 700 L 160 700 Z" fill="#7A1F1F" />
    <circle cx={220} cy={470} r={34} fill="#E2B184" />
  </g>
);
export const Lectern: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -220 0 L 220 0 L 180 520 L -180 520 Z" fill="#6A4428" stroke={INK} strokeWidth={8} />
    <path d="M -250 -40 L 250 -40 L 220 10 L -220 10 Z" fill="#8A5C36" stroke={INK} strokeWidth={7} />
    <path d="M -120 120 L 120 120 L 110 300 L -110 300 Z" fill="none" stroke="#C9A23A" strokeWidth={6} />
    <path d="M 0 150 L 0 270 M -40 190 L 40 190 M -30 230 L 30 230" stroke="#C9A23A" strokeWidth={8} />
    <path d="M 120 -40 Q 120 -120 70 -170" stroke="#2A2A2E" strokeWidth={6} fill="none" />
    <ellipse cx={64} cy={-176} rx={12} ry={18} transform="rotate(-40 64 -176)" fill="#3A3A40" />
  </g>
);
export const S12a: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.pope2, x: 560, y: 1180, z: 1.0}, {t: T.said, x: 580, y: 1150, z: 1.06, ease: 'sine'}]}>
    <AthensRoom t={t} />
    <Glow x={790} y={640} r={640} col="#FFF6E0" o={0.4} />
    <Person look={JPII} x={560} y={1740} scale={0.95} t={t} seed={111} hideBelow tilt={7} expression="solemn" pose="idle" hands={{l: [-120, -290], r: [120, -290]}} lookX={-0.2} lookY={0.2} viseme={lip(t, 'jp2')} />
    <Lectern x={560} y={1500} s={0.95} />
    <Person look={ATHENS_BISHOP(0)} x={150} y={2480} scale={1.55} t={t} seed={112} back />
    <Person look={ATHENS_BISHOP(2)} x={960} y={2520} scale={1.6} t={t} seed={113} back />
  </Cam>
);
export const S12b: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.said, x: 560, y: 1010, z: 1.6}, {t: T.and2004, x: 560, y: 1030, z: 1.68, ease: 'sine'}]}>
    <AthensRoom t={t} />
    <Glow x={790} y={640} r={640} col="#FFF6E0" o={0.4} />
    <Person look={JPII} x={560} y={1740} scale={0.95} t={t} seed={111} hideBelow tilt={8}
      expressions={[[T.said, 'solemn'], [T.catholics + 0.2, 'sad']]} poses={[[T.said, 'idle'], [T.regret - 0.35, 'handOnHeart']]}
      lookX={-0.25} lookY={0.1} viseme={lip(t, 'jp2')} />
    <Lectern x={560} y={1500} s={0.95} />
  </Cam>
);

/* ============================== S13 2004: eight hundred years to the day ============================== */
export const S13: React.FC<ShotProps> = ({t, T}) => {
  const carve = eio(p01(t, T.and2004 + 0.3, T.and2004 + 1.2));
  const lit = (k: number) => p01(t, T.and2004 + 0.4 + k * 0.55, T.and2004 + 0.6 + k * 0.55);
  return (
    <Cam t={t} keys={[{t: T.and2004, x: 540, y: 1100, z: 1.0}, {t: T.toTheDay - 0.2, x: 540, y: 1110, z: 1.04, ease: 'sine'}, {t: T.toTheDay + 0.1, x: 540, y: 1120, z: 1.16, ease: 'expo'}, {t: T.patriarch, x: 540, y: 1124, z: 1.19, ease: 'sine'}]}>
      <defs><clipPath id="s13c"><rect x={560} y={760} width={440 * carve} height={300} /></clipPath></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#3A2C22" />
      <Glow x={540} y={1400} r={700 * (0.5 + 0.5 * p01(t, T.and2004, T.patriarch))} col="#FFC56A" o={0.7} />
      <path d="M 60 720 L 1020 720 L 1000 1180 L 80 1180 Z" fill="#B8AA94" stroke={INK} strokeWidth={8} />
      <path d="M 60 720 L 1020 720 L 1016 750 L 64 750 Z" fill="#D6CAB4" />
      {Array.from({length: 8}, (_, k) => <path key={k} d={`M ${100 + k * 120} ${760 + (k % 3) * 120} l 40 30 l -20 40`} stroke="#9A8C78" strokeWidth={3} fill="none" />)}
      <text x={300} y={1000} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={150} fill="#6A5A48" stroke="#4A3C2E" strokeWidth={3}>1204</text>
      <path d="M 470 950 L 590 950 M 560 920 L 600 950 L 560 980" stroke="#6A5A48" strokeWidth={14} fill="none" strokeLinecap="round" opacity={carve > 0.05 ? 1 : 0} />
      <text x={790} y={1000} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={150} fill="#7A5A28" stroke="#4A3C2E" strokeWidth={3} clipPath="url(#s13c)">2004</text>
      {carve > 0 && carve < 1 && Array.from({length: 6}, (_, k) => <circle key={k} cx={570 + 440 * carve + (R('ch' + k) - 0.3) * 40} cy={920 + R('cy' + k) * 80 + ((t * 30 + k) % 1) * 30} r={4} fill="#D6CAB4" />)}
      <path d="M -200 1460 L 1280 1460 L 1280 2200 L -200 2200 Z" fill="#4A3A2C" />
      {[200, 350, 540, 730, 880].map((x, k) => (
        <g key={k}>
          <rect x={x - 16} y={1290 + (k % 2) * 40} width={32} height={200 - (k % 2) * 40} fill="#EAD9AE" stroke={INK} strokeWidth={4} />
          <Flame x={x} y={1290 + (k % 2) * 40} s={0.8} t={t} seed={k} o={lit(k)} />
          {lit(k) > 0 && lit(k) < 1 && <circle cx={x} cy={1270 + (k % 2) * 40} r={30 * (1 - lit(k))} fill="#FFF0C0" opacity={0.8} />}
        </g>
      ))}
      <Shade lights={[{x: 540, y: 1300, r: 1000}]} dark={0.3} />
    </Cam>
  );
};

/* ============================== S14 Patriarch Bartholomew: stronger than hatred ============================== */
export const ByzChurch: React.FC<{t: number; gold: number}> = ({t, gold}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#3A2618" />
    {/* iconostasis: gilded screen with arched icon panels (no halos), central Royal Doors */}
    <path d="M -100 420 L 1180 420 L 1180 1700 L -100 1700 Z" fill="#8A6A2A" stroke={INK} strokeWidth={8} />
    {[-40, 180, 720, 940].map((x, i) => (
      <g key={i}>
        <path d={`M ${x} 1300 L ${x} 760 Q ${x + 90} 660 ${x + 180} 760 L ${x + 180} 1300 Z`} fill="#D9B44A" stroke={INK} strokeWidth={6} />
        <path d={`M ${x + 40} 1300 L ${x + 50} 1000 Q ${x + 90} 940 ${x + 130} 1000 L ${x + 140} 1300 Z`} fill={['#7A1F1F', '#1F3A5F', '#1F3A5F', '#5E3A1E'][i]} />
        <circle cx={x + 90} cy={930} r={42} fill="#C99A70" />
        <path d={`M ${x + 48} 920 Q ${x + 90} 860 ${x + 132} 920 L ${x + 126} 960 Q ${x + 90} 900 ${x + 54} 960 Z`} fill={i === 1 ? '#7A1F1F' : '#4A3420'} />
      </g>
    ))}
    <path d="M 420 1700 L 420 820 Q 540 700 660 820 L 660 1700 Z" fill="#C9A23A" stroke={INK} strokeWidth={8} />
    <path d="M 540 720 L 540 1700" stroke={INK} strokeWidth={5} />
    <path d="M 540 560 L 540 690 M 510 590 L 570 590 M 496 620 L 584 620 M 516 668 L 564 652" stroke="#E8C85A" strokeWidth={9} strokeLinecap="round" />
    {Array.from({length: 5}, (_, k) => <path key={k} d={`M -100 ${440 + k * 6} L 1180 ${440 + k * 6}`} stroke="#B8902E" strokeWidth={2} />)}
    {/* hanging oil lamps (red glass) */}
    {[160, 920].map((x, i) => (
      <g key={i} transform={`rotate(${Math.sin(t * 0.8 + i) * 2} ${x} -100)`}>
        <path d={`M ${x} -100 L ${x} 300`} stroke="#8A6A2A" strokeWidth={3} />
        <path d={`M ${x - 30} 300 Q ${x} 360 ${x + 30} 300 Z`} fill="#A3221A" stroke={INK} strokeWidth={4} />
        <Flame x={x} y={300} s={0.45} t={t} seed={i} />
      </g>
    ))}
    <Glow x={540} y={900} r={500 + 400 * gold} col="#FFD27A" o={0.35 + 0.45 * gold} />
    {Array.from({length: 5}, (_, k) => <path key={k} d={`M ${400 + k * 70} 200 L ${460 + k * 70} 200 L ${300 + k * 140} 1900 L ${200 + k * 140} 1900 Z`} fill="#FFE6A0" opacity={0.05 + 0.08 * gold} />)}
  </g>
);
export const CandleStand: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g>
    <path d={`M ${x - 120} ${y} L ${x + 120} ${y} L ${x + 100} ${y + 30} L ${x - 100} ${y + 30} Z`} fill="#B8902E" stroke={INK} strokeWidth={5} />
    <rect x={x - 10} y={y + 30} width={20} height={600} fill="#9A7428" stroke={INK} strokeWidth={4} />
    {Array.from({length: 7}, (_, k) => (
      <g key={k}>
        <rect x={x - 100 + k * 32} y={y - 80 - (k % 3) * 16} width={10} height={80 + (k % 3) * 16} fill="#E8D49A" />
        <Flame x={x - 95 + k * 32} y={y - 80 - (k % 3) * 16} s={0.32} t={t} seed={k + 5} />
      </g>
    ))}
  </g>
);
export const S14a: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.patriarch, x: 540, y: 1140, z: 1.0}, {t: T.spirit, x: 540, y: 1100, z: 1.08, ease: 'sine'}]}>
    <ByzChurch t={t} gold={0.25 * p01(t, T.patriarch, T.spirit)} />
    <CandleStand x={150} y={1500} t={t} />
    <Person look={BARTHOLOMEW} x={600} y={2050} scale={1.25} t={t} seed={121} hideBelow
      expressions={[[T.patriarch, 'serene']]} poses={[[T.patriarch, 'idle'], [T.answered - 0.2, 'explain']]} lookX={-0.1} lookY={-0.05} viseme={lip(t, 'bartholomew')} />
    <Shade lights={[{x: 560, y: 1000, r: 1100}]} dark={0.22} />
  </Cam>
);
export const S14b: React.FC<ShotProps> = ({t, T}) => {
  const g = p01(t, T.spirit, T.even2);
  return (
    <Cam t={t} keys={[{t: T.spirit, x: 580, y: 1080, z: 1.55}, {t: T.stronger - 0.2, x: 580, y: 1060, z: 1.62, ease: 'sine'}, {t: T.stronger + 0.1, x: 585, y: 1040, z: 1.74, ease: 'expo'}, {t: T.even2, x: 590, y: 1036, z: 1.78, ease: 'sine'}]}>
      <ByzChurch t={t} gold={0.25 + 0.75 * g} />
      <Person look={BARTHOLOMEW} x={600} y={2050} scale={1.25} t={t} seed={121} hideBelow
        expressions={[[T.spirit, 'serene'], [T.stronger - 0.4, 'warm']]} poses={[[T.spirit, 'explain'], [T.stronger - 0.5, 'handOnHeart'], [T.quoteEnd + 0.2, 'explain']]}
        lookX={-0.05} lookY={-0.1} viseme={lip(t, 'bartholomew')} />
      <Shade lights={[{x: 560, y: 1000, r: 1100}]} dark={0.18 * (1 - g)} />
    </Cam>
  );
};

/* ============================== S15 end: Hagia Sophia at dawn (loops to the red cross) ============================== */
const HagiaSophia: React.FC<{cx: number; by: number; s: number; gold: number}> = ({cx, by, s, gold}) => {
  const P = (pts: [number, number][]) => pts.map(([x, y]) => `${cx + x * s},${by + y * s}`).join(' ');
  const lit = '#E2B28E', shade = '#B07E64', dome = gold > 0.5 ? '#D9B060' : '#9AA2AA', domeHi = gold > 0.5 ? '#F4D890' : '#C2CAD0';
  const arc = (x0: number, x1: number, y0: number, h: number, n = 30) => Array.from({length: n + 1}, (_, a) => [x0 + (x1 - x0) * (a / n), y0 - h * Math.sin((Math.PI * a) / n)] as [number, number]);
  return (
    <g stroke={INK} strokeWidth={3} strokeLinejoin="round">
      <polygon points={P([[-260, 0], [-260, -150], [260, -150], [260, 0]])} fill={lit} />
      <polygon points={P([[140, 0], [140, -150], [260, -150], [260, 0]])} fill={shade} stroke="none" />
      {[-200, -120, 90, 170].map((x, i) => <polygon key={i} points={P([[x, 0], [x, -240], [x + 34, -240], [x + 40, 0]])} fill={x < 0 ? lit : shade} />)}
      {Array.from({length: 9}, (_, k) => <polygon key={k} points={P([[-230 + k * 52, -110], [-230 + k * 52, -70], [-214 + k * 52, -70], [-214 + k * 52, -110]])} fill="#4A3228" stroke="none" />)}
      <polygon points={P([[-150, -150], [-150, -230], [150, -230], [150, -150]])} fill={lit} />
      {[-1, 1].map((sd) => <polygon key={sd} points={P([[sd * 90, -230], ...Array.from({length: 16}, (_, a) => [sd * (90 + 130 * Math.sin((a * Math.PI) / 30)), -230 - 70 * Math.cos((a * Math.PI) / 30)] as [number, number]), [sd * 220, -230]])} fill={dome} />)}
      <polygon points={P([[-130, -230], [-130, -280], [130, -280], [130, -230]])} fill={lit} />
      {Array.from({length: 17}, (_, k) => <polygon key={k} points={P([[-122 + k * 15, -270], [-122 + k * 15, -244], [-115 + k * 15, -244], [-115 + k * 15, -270]])} fill="#4A3228" stroke="none" />)}
      <polygon points={P(arc(-138, 138, -280, 92))} fill={dome} />
      <polygon points={P([...Array.from({length: 13}, (_, a) => { const x = -134 + a * 9; return [x, -280 - 88 * Math.sin((Math.PI * (x + 138)) / 276)] as [number, number]; }), [-30, -284], [-120, -284]])} fill={domeHi} stroke="none" />
      <path d={`M ${cx} ${by - 372 * s} L ${cx} ${by - 420 * s} M ${cx - 14 * s} ${by - 404 * s} L ${cx + 14 * s} ${by - 404 * s}`} stroke="#E8C24A" strokeWidth={5 * s} strokeLinecap="round" />
    </g>
  );
};
export const S15: React.FC<ShotProps> = ({t, T}) => {
  const g = p01(t, T.even2, T.even2 + 1.2);
  const crossY = 1520 - 412 * 1.5;
  return (
    <Cam t={t} keys={[{t: T.even2, x: 540, y: 1180, z: 1.0}, {t: T.last, x: 540, y: 1060, z: 1.22, ease: 'sine'}, {t: T.end, x: 540, y: crossY + 20, z: 2.2, ease: 'cubic'}]}>
      <defs><linearGradient id="s15sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A4A78" /><stop offset="0.45" stopColor="#E9A27A" /><stop offset="0.7" stopColor="#FBE2A8" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill="url(#s15sky)" />
      <Glow x={860} y={1340} r={700} col="#FFE2A0" o={0.8 + 0.2 * g} />
      <circle cx={860} cy={1360} r={70} fill="#FFF2C8" />
      <Birds t={t} y={760} n={5} dir={-1} s={1.2} />
      <path d="M -200 1520 Q 300 1480 1280 1530 L 1280 2200 L -200 2200 Z" fill="#6A5A48" />
      <HagiaSophia cx={540} by={1520} s={1.5} gold={0.6 + g} />
      <Glow x={540} y={crossY} r={120} col="#FFE6A0" o={g * 0.6} />
      {[90, 210, 900, 1010].map((x, i) => <Cypress key={i} x={x} y={1620} h={380 + (i % 2) * 80} t={t} seed={i} />)}
      <path d="M -200 1600 Q 540 1570 1280 1610 L 1280 2200 L -200 2200 Z" fill="#4A3E30" />
      <Shade lights={[{x: 700, y: 1200, r: 1200}]} dark={0.12} />
    </Cam>
  );
};
