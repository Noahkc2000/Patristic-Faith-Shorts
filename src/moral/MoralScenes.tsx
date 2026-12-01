import React from 'react';
import {random} from 'remotion';
import {C} from '../theme';
import {ramp} from '../lib/anim';
import {Cam, CamKey} from '../components/Cam';
import {LightRays, uidOf} from '../props/Nature';
import {Codex} from '../props/Objects';
import {DustMotes} from '../props/Scenery';
import {Person} from '../characters/Person';
import {BASIL, CHRIST, CHRYSOSTOM, MONK} from '../characters/cast';
import {Lamplit} from '../ark/Signature';
import {AncientLaw, BookSide, BookTop, Candlestick, crowdLook, DeerSil, DNA, Globe, Match, MODERN_MAN, OilLamp, OpinionBubble, OrthodoxDoor, PlumbLine, RuleScroll, SplitFlap, WolfSil} from './MoralProps';

const INK = C.ink;
const lin = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));

/** All the word times the shots are keyed to (seconds). */
export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times; talk: boolean};

/* Icon-accurate Fathers for this video: St. Basil (thin, long dark POINTED beard), St. John Chrysostom (gaunt, balding, short dark beard). */
const BASIL_V = {...BASIL, beard: 'pointed' as const, beardColor: '#2E2018', hair: '#2E2018'};
const CHRYS_V = {...CHRYSOSTOM, beardColor: '#4E4036', hair: '#4E4036'};

/** Silhouette filter: draws any character as a solid dark shape. */
const SilDefs: React.FC<{id: string; col?: [number, number, number]}> = ({id, col = [0.1, 0.12, 0.16]}) => (
  <filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values={`0 0 0 0 ${col[0]}  0 0 0 0 ${col[1]}  0 0 0 0 ${col[2]}  0 0 0 1 0`} /></filter>
);

/* ======================= the storyteller's cell (lamplight) ======================= */
export const MonkCell: React.FC<{t: number; lit: number; bookOpen: number; lookY: number; expressions: [number, any][]; talk: boolean; turn?: number; glow?: number}> = ({t, lit, bookOpen, lookY, expressions, talk, turn = 0, glow = 0}) => {
  const id = uidOf();
  const lampX = 750, lampY = 1434;
  return (
    <g>
      <defs><linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1E16" /><stop offset="1" stopColor="#3A2A1E" /></linearGradient></defs>
      {/* far: stone wall with a small round-arched window (night), mid: shelf of codices */}
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}w)`} />
      {Array.from({length: 16}).map((_, i) => (
        <rect key={i} x={(i % 4) * 300 - 140 + (Math.floor(i / 4) % 2) * 150} y={300 + Math.floor(i / 4) * 260} width={290} height={250} rx={10} fill="none" stroke="#1A120C" strokeWidth={6} opacity={0.6} />
      ))}
      <path d="M 120 1000 L 120 760 Q 120 640 230 640 Q 340 640 340 760 L 340 1000 Z" fill="#1C2A48" stroke="#14100C" strokeWidth={14} />
      <circle cx={280} cy={730} r={26} fill="#E8E6DA" opacity={0.85} />
      {Array.from({length: 6}).map((_, i) => <circle key={i} cx={150 + random(`ws${i}`) * 170} cy={680 + random(`wt${i}`) * 300} r={2.5} fill="#fff" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
      <line x1={230} y1={640} x2={230} y2={1000} stroke="#14100C" strokeWidth={8} />
      <g>
        <rect x={700} y={760} width={420} height={18} fill="#4A3020" stroke={INK} strokeWidth={5} />
        {Array.from({length: 7}).map((_, i) => <rect key={i} x={720 + i * 46} y={640 + (i % 3) * 10} width={38} height={120 - (i % 3) * 10} rx={4} fill={['#6A2A18', '#2A3A5A', '#5A4A2A', '#3A2A20'][i % 4]} stroke={INK} strokeWidth={4} />)}
      </g>
      {/* the monk behind his table */}
      <Person look={MONK} x={440} y={1760} scale={1.18} t={t} seed={21} hideBelow talking={talk} turn={turn} lookY={lookY} lookX={turn * 0.6}
        expressions={expressions} pose="hold" />
      {/* near: table, book and lamp */}
      <path d="M -200 1430 L 1280 1430 L 1280 2200 L -200 2200 Z" fill="#4A2E1C" />
      <rect x={-200} y={1424} width={1480} height={26} fill="#6A4228" stroke={INK} strokeWidth={6} />
      {Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${-100 + i * 200} ${1480 + (i % 3) * 60} q 80 -6 170 0`} stroke="#3A2214" strokeWidth={4} fill="none" />)}
      <BookSide x={430} y={1440} s={1.0} open={bookOpen} glow={glow} />
      <OilLamp x={lampX} y={lampY} s={1.9} t={t} lit={lit} />
      <Lamplit lights={[{x: lampX + 120, y: lampY - 90, r: 280 + 560 * lit}]} darkness={0.82 - 0.2 * lit} warmth={0.35} />
    </g>
  );
};

/* ======================= 1. Hook: a match lights the lamp ======================= */
export const S1: React.FC<ShotProps> = ({t, T, talk}) => {
  const flare = t < 0.02 ? 1 : Math.max(0, 1 - t / 0.35) * 0.9 + (t < 0.5 ? 0.1 : 0);
  const lit = ramp(t, 0.12, 0.5);
  const keys: CamKey[] = [
    {t: 0, x: 872, y: 1330, z: 3.4}, {t: 0.55, z: 3.4, ease: 'sine'},
    {t: 1.25, x: 560, y: 1200, z: 1.12, ease: 'expo'}, {t: T.evil1 - 0.12, z: 1.18, ease: 'sine'},
    {t: T.evil1 + 0.18, x: 470, y: 1110, z: 1.34, ease: 'expo'}, {t: 3.3, z: 1.37, ease: 'sine'},
  ];
  return (
    <Cam t={t} keys={keys}>
      <MonkCell t={t} lit={lit} bookOpen={1} lookY={lin(0.6, -0.05, ramp(t, T.evil1 - 0.5, T.evil1))} talk={talk} expressions={[[-1, 'solemn']]} />
      {t < 0.9 && <Match x={lin(884, 1080, ramp(t, 0.35, 0.85))} y={lin(1360, 1250, ramp(t, 0.35, 0.85))} r={-25} flare={flare} t={t} />}
    </Cam>
  );
};

/* ======================= 2 & 16. The lone modern person ======================= */
const ColdStage: React.FC<{t: number; warm?: number}> = ({t, warm = 0}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1624" /><stop offset="0.6" stopColor="#1C2A3E" /><stop offset="1" stopColor="#0A0F18" /></linearGradient>
      </defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}b)`} />
      {/* far: a cold city skyline in haze */}
      <path d={`M -200 1300 ${Array.from({length: 18}).map((_, i) => { const x = -200 + i * 90; const h = 140 + random(`sk${i}`) * 260; return `L ${x} ${1300 - h} L ${x + 70} ${1300 - h}`; }).join(' ')} L 1420 1300 Z`} fill="#26364C" opacity={0.8} />
      {Array.from({length: 40}).map((_, i) => <rect key={i} x={-180 + random(`wx${i}`) * 1440} y={1080 + random(`wy${i}`) * 200} width={8} height={10} fill="#8FA8C8" opacity={0.25 + 0.2 * Math.sin(t + i)} />)}
      {/* mid: drifting fog band */}
      <ellipse cx={540 + Math.sin(t * 0.3) * 80} cy={1330} rx={900} ry={90} fill="#9AB0C8" opacity={0.12} />
      {/* floor */}
      <rect x={-200} y={1330} width={1480} height={900} fill="#121A26" />
      {warm > 0 && <rect x={-200} y={-200} width={1480} height={2400} fill="#E8B060" opacity={0.12 * warm} style={{mixBlendMode: 'screen'}} />}
    </g>
  );
};
const Platform: React.FC<{x: number; y: number; t: number; beam?: number}> = ({x, y, t, beam = 1}) => (
  <g>
    <path d={`M ${x - 70} -100 L ${x + 70} -100 L ${x + 300} ${y} L ${x - 300} ${y} Z`} fill="#DDE8F4" opacity={0.1 * beam} />
    <ellipse cx={x} cy={y} rx={300} ry={60} fill="#DDE8F4" opacity={0.16 * beam} />
    <path d={`M ${x - 250} ${y} L ${x - 250} ${y + 70} Q ${x} ${y + 120} ${x + 250} ${y + 70} L ${x + 250} ${y} Z`} fill="#2A3444" stroke={INK} strokeWidth={6} />
    <ellipse cx={x} cy={y} rx={250} ry={46} fill="#3E4A5C" stroke={INK} strokeWidth={6} />
    <DustMotes t={t} x0={x - 200} x1={x + 200} y0={300} y1={y} n={20} o={0.5 * beam} />
  </g>
);
export const S2: React.FC<ShotProps> = ({t, T, talk}) => {
  const keys: CamKey[] = [{t: T.you, x: 540, y: 1150, z: 1.0}, {t: T.opinion - 0.1, x: 560, y: 1100, z: 1.16}, {t: T.opinion + 0.2, z: 1.26, ease: 'expo'}, {t: T.society, z: 1.3, ease: 'sine'}];
  const phase = Math.max(0, t - T.you - 0.2) * 1.6;
  return (
    <Cam t={t} keys={keys}>
      <ColdStage t={t} />
      <Platform x={440} y={1560} t={t} />
      <Person look={MODERN_MAN} x={440} y={1560} scale={0.92} t={t} seed={31} talking={false} lookX={0.4} lookY={-0.2}
        expressions={[[-1, 'neutral'], [T.opinion, 'thinking']]} poses={[[-1, 'idle'], [T.you + 0.3, 'talking']]} />
      <OpinionBubble x={770} y={990} s={1.0} phase={phase} />
    </Cam>
  );
};

/* ======================= 3. Society: the vote board ======================= */
export const S3: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const flip1 = T.good - 0.3, flip2 = T.vote;
  const keys: CamKey[] = [{t: T.society, x: 540, y: 1080, z: 1.14, r: -5}, {t: flip2 - 0.05, x: 540, y: 1060, z: 1.06, r: -7, ease: 'sine'}, {t: flip2 + 0.3, z: 1.16, ease: 'expo'}, {t: T.evolution, z: 1.18, r: -7.5}];
  const rows = [{y: 1330, s: 0.4, n: 8, dx: 128}, {y: 1580, s: 0.54, n: 6, dx: 170}, {y: 1900, s: 0.72, n: 4, dx: 250}];
  let k = 0;
  return (
    <Cam t={t} keys={keys} shake={[[flip1, 6, 0.3], [flip2, 14, 0.45]]}>
      <defs><linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141C28" /><stop offset="1" stopColor="#2A3646" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}h)`} />
      {/* hall: tall pillars receding, cold spotlights */}
      {[-60, 230, 850, 1140].map((px, i) => <rect key={px} x={px} y={300} width={90} height={1100} fill="#1E2836" stroke="#10161E" strokeWidth={6} opacity={0.8 - i * 0.05} />)}
      {[200, 540, 880].map((bx) => <path key={bx} d={`M ${bx - 30} 200 L ${bx + 30} 200 L ${bx + 220} 1500 L ${bx - 220} 1500 Z`} fill="#C8D8EC" opacity={0.06} />)}
      <SplitFlap x={540} y={790} from={t < flip2 - 0.2 ? '    ' : 'GOOD'} to={t < flip2 - 0.2 ? 'GOOD' : 'EVIL'} flipT={t < flip2 - 0.2 ? flip1 : flip2} t={t} s={0.78} />
      <rect x={-200} y={1060} width={1480} height={1100} fill="#1A222E" />
      {rows.map((row, ri) => Array.from({length: row.n}).map((_, i) => {
        const x = 540 + (i - (row.n - 1) / 2) * row.dx + (ri % 2) * 30;
        const j = k++;
        const groupA = j % 2 === 0;
        const poses: [number, any][] = groupA ? [[-1, 'idle'], [flip1 - 0.2 + (j % 5) * 0.05, 'armsUp'], [flip2 - 0.5, 'idle']] : [[-1, 'idle'], [flip2 - 0.1 + (j % 5) * 0.05, 'armsUp']];
        return <Person key={`${ri}${i}`} look={crowdLook(j)} back x={x} y={row.y} scale={row.s} t={t} seed={40 + j} poses={poses} />;
      }))}
      <Lamplit lights={[{x: 540, y: 820, r: 520}, {x: 540, y: 1500, r: 700}]} darkness={0.35} warmth={0} />
    </Cam>
  );
};

/* ======================= 4. Evolution: helix → the hunt ======================= */
export const S4: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const tMorph = T.cruelty - 0.25;
  const morph = ramp(t, tMorph, tMorph + 0.6);
  const slow = ramp(t, T.survival - 0.1, T.survival + 0.3);
  // travelled distance: normal speed, then slow motion during the lunge
  const run = (tt: number) => Math.max(0, tt - tMorph) * 1.0;
  const dist = run(Math.min(t, T.survival)) + Math.max(0, t - T.survival) * lin(1, 0.25, slow);
  const g = dist * 2.4;
  const lunge = ramp(t, T.survival, T.survival + 0.95);
  const keys: CamKey[] = [{t: T.evolution, x: 540, y: 1050, z: 1.0}, {t: tMorph, z: 1.04, ease: 'sine'}, {t: tMorph + 0.6, x: 540, y: 1220, z: 1.1}, {t: T.survival, z: 1.14, ease: 'sine'}, {t: T.survival + 0.9, x: 520, y: 1240, z: 1.28}];
  const layer = (speed: number) => -((dist * speed * 300) % 1080);
  return (
    <Cam t={t} keys={keys}>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5E6E82" /><stop offset="0.55" stopColor="#9AA8B6" /><stop offset="1" stopColor="#6E7A86" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
      {/* parallax plain: far mountains (0.2), hills (0.5), ground (1.0), near grass (1.4) */}
      {[0, 1080, 2160].map((o) => (
        <g key={o}>
          <path transform={`translate(${layer(0.2) + o - 200} 0)`} d="M 0 1180 L 120 980 L 220 1060 L 360 900 L 500 1050 L 640 940 L 800 1080 L 940 960 L 1080 1180 Z" fill="#7A8696" />
          <path transform={`translate(${layer(0.5) + o - 200} 0)`} d="M 0 1300 Q 200 1180 420 1260 Q 640 1200 860 1270 Q 980 1230 1080 1300 L 1080 1400 L 0 1400 Z" fill="#5E6A74" />
        </g>
      ))}
      <rect x={-200} y={1380} width={1480} height={900} fill="#4A545C" />
      {[0, 1080, 2160].map((o) => Array.from({length: 14}).map((_, i) => (
        <path key={`${o}${i}`} transform={`translate(${layer(1.0) + o - 200 + random(`gr${i}`) * 1080} ${1420 + random(`gs${i}`) * 300})`} d="M 0 0 l 6 -26 l 6 26 m 4 0 l 8 -20 l 4 20" stroke="#3A4248" strokeWidth={4} fill="none" />
      )))}
      {/* the helix dissolving into the animals */}
      {morph < 1 && <DNA x={540} y={1080} h={980} t={t} dissolve={morph} />}
      {morph > 0 && (
        <g opacity={morph}>
          <DeerSil x={740 + Math.sin(g * 0.5) * 10} y={1330 - Math.abs(Math.sin(g * Math.PI)) * 30} s={1.15} g={g} rot={Math.sin(g * Math.PI * 2) * 3} />
          <WolfSil x={lin(300, 520, lunge)} y={1350 - Math.sin(lunge * Math.PI) * 170 - Math.abs(Math.sin(g * Math.PI)) * 20} s={1.15} g={g} rot={lunge > 0 && lunge < 1 ? -14 * Math.sin(lunge * Math.PI) : 0} />
        </g>
      )}
      {[0, 1080, 2160].map((o) => <path key={`n${o}`} transform={`translate(${layer(1.4) + o - 200} 0)`} d="M 0 1920 L 0 1720 Q 30 1660 60 1720 Q 90 1640 130 1720 Q 170 1670 200 1730 Q 260 1650 300 1740 L 300 1920 Z" fill="#2E363C" />)}
      <rect x={-200} y={-200} width={1480} height={2400} fill="#1A2A44" opacity={0.18} />
    </Cam>
  );
};

/* ======================= the freeze: the three answers side by side, then they shatter ======================= */
export const Triptych: React.FC<{T: Times}> = ({T}) => (
  <g>
    {[{C: S2, t: T.opinion + 0.4}, {C: S3, t: T.vote + 0.85}, {C: S4, t: T.survival + 0.5}].map(({C: Sh, t}, i) => (
      <g key={i}>
        <defs><clipPath id={`trip${i}`}><rect x={0} y={i * 640} width={1080} height={640} /></clipPath></defs>
        <g clipPath={`url(#trip${i})`}>
          <g transform={`translate(0 ${i * 640 - 640 + [150, 60, 40][i]}) translate(540 960) scale(${[1.0, 0.9, 0.9][i]}) translate(-540 -960)`}>
            <Sh t={t} T={T} talk={false} />
          </g>
          <rect x={0} y={i * 640} width={1080} height={640} fill="#6A7A90" opacity={0.18} style={{mixBlendMode: 'saturation'}} />
        </g>
        <rect x={0} y={i * 640} width={1080} height={640} fill="none" stroke="#0A0A0E" strokeWidth={14} />
      </g>
    ))}
  </g>
);

/** Glass shards for the shatter: sectors around the impact point, in two rings. */
export const SHARDS = (() => {
  const cx = 540, cy = 980;
  const n = 9;
  const angs = Array.from({length: n}).map((_, i) => (i / n) * Math.PI * 2 + (random(`sa${i}`) - 0.5) * 0.4).sort((a, b) => a - b);
  const rings = [0, 260 + random('r1') * 60, 3000];
  const out: {pts: [number, number][]; c: [number, number]}[] = [];
  for (let i = 0; i < n; i++) {
    const a0 = angs[i], a1 = angs[(i + 1) % n] + (i === n - 1 ? Math.PI * 2 : 0);
    for (let r = 0; r < 2; r++) {
      const r0 = rings[r], r1 = rings[r + 1];
      const jit = (k: string) => 1 + (random(k) - 0.5) * 0.25;
      const p = (a: number, rr: number): [number, number] => [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
      const pts: [number, number][] = r0 === 0 ? [p(a0, 0), p(a0, r1 * jit(`j${i}`)), p((a0 + a1) / 2, r1 * jit(`k${i}`)), p(a1, r1 * jit(`j${(i + 1) % n}`))]
        : [p(a0, r0 * jit(`j${i}`)), p(a0, r1), p(a1, r1), p(a1, r0 * jit(`j${(i + 1) % n}`)), p((a0 + a1) / 2, r0 * jit(`k${i}`))];
      const c: [number, number] = [pts.reduce((s, q) => s + q[0], 0) / pts.length, pts.reduce((s, q) => s + q[1], 0) / pts.length];
      out.push({pts, c});
    }
  }
  return out;
})();

/* ======================= 5. The monk, grave ======================= */
export const S5: React.FC<ShotProps> = ({t, T, talk}) => {
  const keys: CamKey[] = [{t: T.but, x: 470, y: 1120, z: 1.55}, {t: T.know - 0.1, x: 465, y: 1110, z: 1.68, ease: 'sine'}, {t: T.know + 0.2, x: 465, y: 1100, z: 1.86, ease: 'expo'}, {t: T.everywhere, z: 1.9, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <MonkCell t={t} lit={1} bookOpen={1} lookY={0} talk={talk} turn={-0.12} expressions={[[-1, 'concern'], [T.know - 0.3, 'solemn']]} />
    </Cam>
  );
};

/* ======================= 6. Everywhere / Always (inserts) ======================= */
export const S6a: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.everywhere, x: 540, y: 1080, z: 1.0}, {t: T.always, z: 1.08, r: 3, ease: 'sine'}]}>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#060A16" />
    {Array.from({length: 70}).map((_, i) => <circle key={i} cx={random(`gs${i}`) * 1080} cy={random(`gt${i}`) * 1920} r={1.5 + random(`gu${i}`) * 2.5} fill="#fff" opacity={0.4 + 0.5 * Math.sin(t * 3 + i)} />)}
    <Globe x={540} y={1100} r={340} t={t} />
  </Cam>
);
export const S6b: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  return (
    <Cam t={t} keys={[{t: T.always, x: 540, y: 1120, z: 1.12}, {t: T.so, z: 1.0, r: -2, ease: 'sine'}]}>
      <defs><radialGradient id={`${id}g`} cx="0.3" cy="0.3"><stop offset="0" stopColor="#5A4632" /><stop offset="1" stopColor="#140E0A" /></radialGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}g)`} />
      <AncientLaw x={520} y={1130} s={1.0} t={t} />
      <Lamplit lights={[{x: 300, y: 800, r: 900}]} darkness={0.4} warmth={0.3} />
    </Cam>
  );
};

/* ======================= 7. Overhead: the book opens and glows; the camera dives into the page ======================= */
export const S7: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const open = ramp(t, T.so + 0.05, T.so + 0.8);
  const glow = ramp(t, T.so + 0.8, T.answer - 0.4);
  const dive = ramp(t, T.answer - 0.5, T.answer, (x) => x * x * x);
  const keys: CamKey[] = [{t: T.so, x: 540, y: 1060, z: 1.08, r: -8}, {t: T.answer - 0.5, z: 1.24, r: 4, ease: 'sine'}, {t: T.answer, x: 470, y: 1000, z: 7, r: 10, ease: 'cubic'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <defs><linearGradient id={`${id}t`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5A3A22" /><stop offset="1" stopColor="#3A2414" /></linearGradient></defs>
        <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}t)`} />
        {Array.from({length: 22}).map((_, i) => <path key={i} d={`M -200 ${i * 100 + random(`tg${i}`) * 40} q 700 ${(random(`th${i}`) - 0.5) * 40} 1480 0`} stroke="#2A180C" strokeWidth={4} opacity={0.5} fill="none" />)}
        {/* the lamp seen from above, top right */}
        <ellipse cx={900} cy={560} rx={110} ry={70} fill="#B5643A" stroke={INK} strokeWidth={7} />
        <ellipse cx={890} cy={560} rx={34} ry={22} fill="#6A3420" />
        <circle cx={990} cy={530} r={22} fill="#FFE08A" />
        {/* the monk's black sleeves and hands at the bottom edge */}
        <BookTop x={540} y={1060} s={1.05} open={open} glow={glow} t={t} />
        {/* the monk's hands resting on the lower corners of the book, black sleeves running off the bottom */}
        {[-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${540 + sd * 300} ${1390})`}>
            <path d={`M ${-80} 700 L ${-64} 40 Q 0 0 64 40 L 80 700 Z`} fill="#3A3644" stroke={INK} strokeWidth={8} />
            <ellipse cx={0} cy={6} rx={50} ry={44} fill="#E6B88E" stroke={INK} strokeWidth={6} />
            {[-30, -10, 10, 30].map((fx) => <ellipse key={fx} cx={fx} cy={-34} rx={10} ry={20} fill="#E6B88E" stroke={INK} strokeWidth={4} />)}
          </g>
        ))}
        <Lamplit lights={[{x: 980, y: 520, r: 900}, {x: 540, y: 1060, r: 500 * glow}]} darkness={0.5 - 0.2 * glow} warmth={0.3} />
      </Cam>
      {dive > 0 && <rect x={-200} y={-200} width={1480} height={2400} fill="#FFF4D0" opacity={dive} />}
    </g>
  );
};

/* ======================= 8–10. The dark with one candle; St. Basil ======================= */
const Crypt: React.FC<{t: number; light: number; warm?: number}> = ({t, light, warm = 0}) => {
  const id = uidOf();
  return (
    <g>
      <defs><radialGradient id={`${id}g`} cy="0.55"><stop offset="0" stopColor={warm ? '#3A2A1C' : '#1E1812'} /><stop offset="1" stopColor="#050403" /></radialGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}g)`} />
      {/* far: great round arches of a stone hall, barely visible */}
      <g opacity={0.25 + 0.35 * light}>
        {[-1, 0, 1].map((k) => (
          <path key={k} d={`M ${540 + k * 470 - 190} 1500 L ${540 + k * 470 - 190} 780 Q ${540 + k * 470 - 190} 560 ${540 + k * 470} 560 Q ${540 + k * 470 + 190} 560 ${540 + k * 470 + 190} 780 L ${540 + k * 470 + 190} 1500`} fill="none" stroke="#3A2E22" strokeWidth={36} />
        ))}
      </g>
      {/* floor with a soft reflection */}
      <rect x={-200} y={1500} width={1480} height={800} fill="#0E0B08" />
      <ellipse cx={540} cy={1520} rx={420 * light} ry={40 * light} fill="#FFD98A" opacity={0.12 * light} />
      <DustMotes t={t} x0={300} x1={780} y0={700} y1={1450} n={26} o={0.5 * light} />
    </g>
  );
};
export const S8: React.FC<ShotProps> = ({t, T}) => {
  const flash = 1 - ramp(t, T.answer, T.answer + 0.35);
  const wisp = ramp(t, T.because - 0.2, T.thing + 0.6);
  const thin = ramp(t, T.isnt, T.thing + 0.7);
  const keys: CamKey[] = [{t: T.answer, x: 540, y: 420, z: 1.0}, {t: T.answer + 1.3, x: 540, y: 1080, z: 1.04}, {t: T.noone, z: 1.06, ease: 'sine'}, {t: T.because, x: 540, y: 1120, z: 1.1}, {t: T.basil, z: 1.18, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        {/* above the room: falling from the glowing page */}
        <rect x={-200} y={-1400} width={1480} height={1400} fill="#120E0A" />
        <Crypt t={t} light={1} />
        <Candlestick x={540} y={1500} s={1.2} t={t} />
        {/* "evil isn't a thing": a shadow drifts toward the candle and simply thins away in its light */}
        {wisp > 0 && thin < 1 && (
          <g opacity={(1 - thin) * Math.min(1, wisp * 3)}>
            {Array.from({length: 6}).map((_, i) => (
              <ellipse key={i} cx={lin(-100, 300, wisp) + i * 30 + Math.sin(t * 2 + i) * 20} cy={1100 + Math.sin(i * 1.7) * 90} rx={140 - i * 12} ry={60 - i * 5} fill="#000" opacity={0.55} />
            ))}
          </g>
        )}
        <Lamplit lights={[{x: 540, y: 1080, r: 640}]} darkness={0.7} warmth={0.35} />
      </Cam>
      {flash > 0 && <rect x={-200} y={-200} width={1480} height={2400} fill="#FFF4D0" opacity={flash} />}
    </g>
  );
};
export const S9: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.basil, x: 560, y: 1260, z: 1.12}, {t: T.evilHas - 0.1, z: 1.18, ease: 'sine'}, {t: T.evilHas + 0.3, x: 610, y: 1160, z: 1.45, ease: 'expo'}, {t: T.lack0, z: 1.5, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Crypt t={t} light={1} warm={1} />
      <Candlestick x={300} y={1560} s={1.15} t={t} />
      <Person look={BASIL_V} x={640} y={1820} scale={1.06} build={0.88} t={t} seed={51} lookX={-0.2} lookY={0.15} turn={-0.15}
        expressions={[[-1, 'peaceful'], [T.evilHas, 'solemn']]} poses={[[-1, 'book'], [T.evilHas - 0.2, 'talking']]}
        extra={({l}) => (t < T.evilHas - 0.2 ? <Codex x={l[0] + 40} y={l[1]} s={0.9} /> : <Codex x={l[0] + 6} y={l[1] + 20} s={0.8} r={-10} />)} />
      <Lamplit lights={[{x: 300, y: 1160, r: 760}]} darkness={0.62} warmth={0.35} />
    </Cam>
  );
};
export const S10: React.FC<ShotProps> = ({t, T}) => {
  const tOut = T.darkness, tBack = T.absence - 0.25;
  const lit = t < tOut ? 1 : t < tBack ? 0 : ramp(t, tBack, tBack + 0.5);
  const smoke = ramp(t, tOut, tOut + 1.2);
  const black = t >= tOut + 0.05 && t < tBack ? 1 : t >= tBack ? 1 - ramp(t, tBack + 0.35, T.light + 0.4) : 0;
  const reveal = ramp(t, T.light - 0.1, T.light + 0.5);
  const cupIn = ramp(t, T.lack0, T.lack0 + 0.6);
  const keys: CamKey[] = [
    {t: T.lack0, x: 540, y: 1150, z: 2.0}, {t: tOut, x: 545, y: 1120, z: 2.2, ease: 'sine'},
    {t: tBack + 0.2, x: 545, y: 1120, z: 2.0}, {t: T.light + 0.6, x: 600, y: 1240, z: 1.15, ease: 'cubic'}, {t: T.and2, z: 1.2, ease: 'sine'},
  ];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <Crypt t={t} light={t < tOut ? 1 : reveal} warm={1} />
        <Candlestick x={540} y={1500} s={1.2} t={t} lit={lit} smoke={t > tOut && t < tBack ? smoke : 0} glow={t >= tBack ? 0.6 + 0.8 * reveal : 1} />
        {/* St. Basil's hands cupping the flame (they withdraw after it goes out) */}
        {t < tOut + 0.6 && [-1, 1].map((sd) => (
          <g key={sd} transform={`translate(${540 + sd * lin(260, 70, cupIn)} ${1092}) rotate(${sd * -20})`}>
            <path d={`M ${sd * 30} 60 L ${sd * 260} 260 L ${sd * 340} 140 L ${sd * 60} -10 Z`} fill="#1F3A5F" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <ellipse cx={0} cy={10} rx={46} ry={62} fill="#DDB088" stroke={INK} strokeWidth={6} />
          </g>
        ))}
        {reveal > 0 && (
          <Person look={BASIL_V} x={800} y={1820} scale={1.0} build={0.88} t={t} seed={51} lookX={-0.5} lookY={0.1} turn={-0.3}
            expressions={[[-1, 'peaceful']]} pose="book" extra={({l}) => <Codex x={l[0] + 40} y={l[1]} s={0.9} />} opacity={reveal} />
        )}
        <Lamplit lights={[{x: 540, y: 1100, r: (t < tOut ? 600 : 200 + 700 * reveal)}]} darkness={t < tOut ? 0.7 : 0.75 - 0.35 * reveal} warmth={0.35} />
      </Cam>
      {black > 0 && <rect x={-200} y={-200} width={1480} height={2400} fill="#000" opacity={black} />}
      {t >= tBack && t < T.light + 0.6 && (
        // the single point of light returning, then blooming
        <g>
          <circle cx={540} cy={1120 - 0} r={6 + 260 * ramp(t, tBack, T.light + 0.4)} fill="#FFF4CC" opacity={0.25 * (1 - reveal)} />
          <circle cx={540} cy={1120} r={10 * (1 - reveal) + 4} fill="#FFF8E0" opacity={1 - reveal} />
        </g>
      )}
    </g>
  );
};

/* ======================= 11. The rulebook dissolves into light ======================= */
export const S11: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const unroll = ramp(t, T.and2 + 0.05, T.rulebook + 0.3);
  const dissolve = ramp(t, T.made - 0.15, T.christ1 - 0.05);
  const keys: CamKey[] = [{t: T.and2, x: 540, y: 1150, z: 1.1}, {t: T.made - 0.15, x: 540, y: 1180, z: 1.14, ease: 'sine'}, {t: T.christ1, x: 540, y: 760, z: 1.1, ease: 'cubic'}];
  return (
    <Cam t={t} keys={keys}>
      <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2A18" /><stop offset="1" stopColor="#1A120A" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}g)`} />
      {[-1, 1].map((k) => <path key={k} d={`M ${540 + k * 420 - 120} 1700 L ${540 + k * 420 - 120} 600 Q ${540 + k * 420 - 120} 440 ${540 + k * 420} 440 Q ${540 + k * 420 + 120} 440 ${540 + k * 420 + 120} 600 L ${540 + k * 420 + 120} 1700`} fill="none" stroke="#4A3824" strokeWidth={30} opacity={0.6} />)}
      <circle cx={540} cy={300} r={500} fill="#FFE7A8" opacity={0.1 + 0.3 * dissolve} />
      <RuleScroll x={540} y={640} h={1040} unroll={unroll} dissolve={dissolve} t={t} />
      <LightRays x={540} y={-100} opacity={0.25 + 0.5 * dissolve} t={t} color="#FFF1C2" spread={0.9} />
    </Cam>
  );
};

/* ======================= 12–13. Christ (Pantocrator pose), goodness radiating ======================= */
export const S12: React.FC<ShotProps> = ({t, T, talk}) => {
  const id = uidOf();
  const flash = 1 - ramp(t, T.christ1, T.christ1 + 0.12);
  const radiate = ramp(t, T.goodness - 0.1, T.is3 + 0.3);
  const bloom = ramp(t, T.is3 + 0.3, T.chrys - 0.02);
  const quote = t >= T.no - 0.03 && t <= T.alone + 0.45;
  const keys: CamKey[] = [
    {t: T.christ1, x: 540, y: 1250, z: 1.04}, {t: T.godAlone - 0.1, x: 540, y: 1220, z: 1.13, ease: 'sine'}, {t: T.godAlone + 0.2, z: 1.22, ease: 'expo'},
    {t: T.is3 - 0.1, x: 540, y: 1180, z: 1.3, ease: 'sine'}, {t: T.is3 + 0.18, x: 540, y: 1130, z: 1.52, ease: 'expo'}, {t: T.chrys, z: 1.6, ease: 'sine'},
  ];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B8862E" /><stop offset="0.5" stopColor="#E8C46E" /><stop offset="1" stopColor="#8A5A22" /></linearGradient>
          <radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFF8E0" stopOpacity={1} /><stop offset="0.5" stopColor="#FFE7A8" stopOpacity={0.6} /><stop offset="1" stopColor="#FFE7A8" stopOpacity={0} /></radialGradient>
        </defs>
        <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
        {/* an apse of round arches behind Him (Byzantine), then light from behind */}
        <path d="M 60 1700 L 60 820 Q 60 380 540 380 Q 1020 380 1020 820 L 1020 1700" fill="#C99A3A" stroke="#7A5A2A" strokeWidth={14} opacity={0.55} />
        <path d="M 160 1700 L 160 860 Q 160 500 540 500 Q 920 500 920 860 L 920 1700" fill="none" stroke="#7A5A2A" strokeWidth={8} opacity={0.4} />
        <circle cx={540} cy={1060} r={620} fill={`url(#${id}g)`} />
        <LightRays x={540} y={1000} opacity={0.4 + 0.5 * radiate} t={t} color="#FFF6D8" spread={1.6} />
        {radiate > 0 && [0, 1, 2].map((k) => {
          const life = ((t - T.goodness) * 0.8 + k / 3) % 1;
          return <circle key={k} cx={540} cy={1050} r={200 + life * 1100} fill="none" stroke="#FFF4CC" strokeWidth={30 * (1 - life)} opacity={radiate * (1 - life) * 0.6} />;
        })}
        <rect x={-200} y={1640} width={1480} height={600} fill="#7A5A2A" opacity={0.6} />
        <Person look={CHRIST} x={540} y={1900} scale={1.28} t={t} seed={61} talking={quote && talk} lookY={0.18}
          expressions={[[-1, 'peaceful'], [T.goodness, 'gentle']]} pose="blessing"
          extra={({l, r}) => (
            <g>
              <Codex x={l[0] + 10} y={l[1] + 10} s={1.05} r={-8} />
              {/* blessing: index and middle fingers raised */}
              {[-9, 9].map((fx) => <rect key={fx} x={r[0] + fx - 8} y={r[1] - 58} width={16} height={42} rx={8} fill={CHRIST.skin} stroke={INK} strokeWidth={5} />)}
            </g>
          )} />
      </Cam>
      {/* small Scripture reference while the quote plays */}
      {t > T.no - 0.1 && t < T.goodness + 0.6 && (
        <text x={540} y={700} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={44} fill="#FFF4DC" stroke="#3A2410" strokeWidth={8} paintOrder="stroke">Mark 10:18</text>
      )}
      {flash > 0 && <rect x={-200} y={-200} width={1480} height={2400} fill="#FFF4D0" opacity={flash} />}
      {bloom > 0 && <rect x={-200} y={-200} width={1480} height={2400} fill="#FFF0C8" opacity={bloom * 0.95} />}
    </g>
  );
};
/* ======================= 14–15. St. John Chrysostom and the conscience ======================= */
export const S14: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const fromGold = 1 - ramp(t, T.chrys, T.chrys + 0.35);
  const ots = ramp(t, T.planted + 0.4, T.planted + 1.3);
  const chest = ramp(t, T.thats - 0.1, T.conscience + 0.2);
  const pulse = Math.max(0, 1 - Math.abs(t - T.conscience - 0.1) / 0.35);
  const glow = ramp(t, T.thats, T.thats + 0.4);
  const keys: CamKey[] = [
    {t: T.chrys, x: 540, y: 1250, z: 1.06}, {t: T.planted + 0.4, x: 560, y: 1240, z: 1.12, ease: 'sine'},
    {t: T.planted + 1.3, x: 720, y: 1260, z: 1.55, ease: 'cubic'}, {t: T.thats - 0.1, x: 740, y: 1300, z: 1.62, ease: 'sine'},
    {t: T.conscience + 0.3, x: 800, y: 1450, z: 2.5, ease: 'cubic'}, {t: T.so2, z: 2.6, ease: 'sine'},
  ];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <defs>
          <SilDefs id={`${id}sil`} />
          <filter id={`${id}blur`}><feGaussianBlur stdDeviation={8 * ots} /></filter>
          <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A3622" /><stop offset="1" stopColor="#2A1C10" /></linearGradient>
        </defs>
        {/* a stone church with round arches and hanging oil lamps */}
        <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}w)`} />
        {[0, 1, 2].map((k) => <path key={k} d={`M ${-60 + k * 420} 1600 L ${-60 + k * 420} 820 Q ${-60 + k * 420} 600 ${150 + k * 420} 600 Q ${360 + k * 420} 600 ${360 + k * 420} 820 L ${360 + k * 420} 1600`} fill="#3A2A1A" stroke="#22160C" strokeWidth={14} />)}
        {[150, 570, 990].map((lx, i) => (
          <g key={lx}>
            <line x1={lx} y1={-100} x2={lx} y2={760} stroke="#1A120A" strokeWidth={4} />
            <path d={`M ${lx - 30} 760 L ${lx + 30} 760 L ${lx + 20} 800 L ${lx - 20} 800 Z`} fill="#8A6A3A" stroke={INK} strokeWidth={4} />
            <circle cx={lx} cy={752} r={9 + Math.sin(t * 9 + i) * 2} fill="#FFE08A" />
          </g>
        ))}
        <rect x={-200} y={1600} width={1480} height={700} fill="#1E140C" />
        {/* the person (a silhouette) the saint speaks about */}
        <g filter={`url(#${id}sil)`}>
          <Person look={MODERN_MAN} x={800} y={1820} scale={0.95} t={t} seed={71} pose="idle" lookX={-0.4} />
        </g>
        {glow > 0 && (
          <g>
            <circle cx={800} cy={1500} r={(60 + 40 * pulse) * glow} fill="#FFD98A" opacity={0.35 * glow} />
            <circle cx={800} cy={1500} r={(22 + 14 * pulse) * glow} fill="#FFF4CC" opacity={glow} />
          </g>
        )}
        <g filter={ots > 0.01 ? `url(#${id}blur)` : undefined}>
          <Person look={CHRYS_V} x={lin(330, 250, ots)} y={1840} scale={lin(1.05, 1.2, ots)} build={0.86} headStretch={[0.84, 1.14]} t={t} seed={72} turn={0.45} lookX={0.7}
            expressions={[[-1, 'peaceful'], [T.planted, 'solemn']]} poses={[[-1, 'talking'], [T.planted - 0.2, 'pointing']]} />
        </g>
        <Lamplit lights={[{x: 570, y: 760, r: 700}, {x: 800, y: 1500, r: 360 * glow}]} darkness={0.45} warmth={0.3} />
      </Cam>
      {fromGold > 0 && <rect x={-200} y={-200} width={1480} height={2400} fill="#FFF0C8" opacity={fromGold * 0.95} />}
      {void chest}
    </g>
  );
};

/* ======================= 16. The person looks up: a plumb line from the light ======================= */
export const S16: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const drop = ramp(t, T.so2 + 0.2, T.measuring + 0.1, (x) => 1 - Math.pow(1 - x, 3));
  const warm = ramp(t, T.so2, T.someone);
  const keys: CamKey[] = [{t: T.so2, x: 540, y: 1100, z: 1.0}, {t: T.measuring, x: 560, y: 1060, z: 1.08, ease: 'sine'}, {t: T.someone - 0.1, z: 1.12, ease: 'sine'}, {t: T.someone + 0.2, x: 470, y: 1120, z: 1.42, ease: 'expo'}, {t: T.real, z: 1.46, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <defs><radialGradient id={`${id}l`}><stop offset="0" stopColor="#FFF8E0" /><stop offset="0.4" stopColor="#FFE08A" stopOpacity={0.6} /><stop offset="1" stopColor="#FFE08A" stopOpacity={0} /></radialGradient></defs>
      <ColdStage t={t} warm={warm} />
      {/* light from above */}
      <circle cx={700} cy={-40} r={560} fill={`url(#${id}l)`} opacity={0.6 + 0.4 * warm} />
      <LightRays x={700} y={-120} opacity={0.3 + 0.4 * warm} t={t} color="#FFF1C2" spread={0.8} />
      {/* low angle: the platform edge close to us, the person tall against the light */}
      <path d="M -200 1660 Q 540 1590 1280 1660 L 1280 2300 L -200 2300 Z" fill="#2A3444" stroke={INK} strokeWidth={8} />
      <PlumbLine x={760} y0={-100} len={1480} drop={drop} t={t} />
      <Person look={MODERN_MAN} x={430} y={1960} scale={1.3} t={t} seed={31} lookY={-0.9} lookX={0.35} turn={0.15}
        expressions={[[-1, 'concern'], [T.measuring, 'awe']]} pose="idle" />
      <Lamplit lights={[{x: 700, y: 200, r: 1100}]} darkness={0.4 - 0.15 * warm} warmth={0.2 + 0.2 * warm} />
    </Cam>
  );
};

/* ======================= 17. The monk closes the book ======================= */
export const S17: React.FC<ShotProps> = ({t, T, talk}) => {
  const close = ramp(t, T.exists - 0.35, T.exists + 0.12, (x) => x * x);
  const keys: CamKey[] = [{t: T.real, x: 520, y: 1260, z: 1.2}, {t: T.exists, x: 500, y: 1250, z: 1.3, ease: 'sine'}, {t: T.whether2, z: 1.34, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys} shake={[[T.exists + 0.12, 5, 0.25]]}>
      <MonkCell t={t} lit={1} bookOpen={1 - close} lookY={lin(0.5, 0, ramp(t, T.exists + 0.1, T.exists + 0.6))} talk={talk} turn={0.12} glow={0.4 * (1 - close)}
        expressions={[[-1, 'solemn'], [T.exists + 0.2, 'peaceful']]} />
    </Cam>
  );
};

/* ======================= 18. He lifts the lamp and turns to the church door ======================= */
export const S18: React.FC<ShotProps> = ({t, T, talk}) => {
  const id = uidOf();
  const end = T.end;
  const lift = ramp(t, T.whether2 - 0.1, T.whether2 + 0.6);
  const back = ramp(t, T.good3 - 0.2, T.good3 + 0.6);
  const glow = ramp(t, T.whether2, T.good3);
  const dim = ramp(t, end - 0.55, end - 0.05);
  const keys: CamKey[] = [{t: T.whether2, x: 600, y: 1200, z: 1.0}, {t: T.good3, x: 640, y: 1180, z: 1.12, ease: 'sine'}, {t: end, x: 640, y: 1170, z: 1.15, ease: 'sine'}];
  return (
    <g>
      <Cam t={t} keys={keys}>
        <defs><linearGradient id={`${id}n`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1024" /><stop offset="1" stopColor="#1E2236" /></linearGradient></defs>
        <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}n)`} />
        {Array.from({length: 40}).map((_, i) => <circle key={i} cx={random(`ns${i}`) * 1080} cy={random(`nt${i}`) * 700} r={1.5 + random(`nu${i}`) * 2} fill="#FFF8E0" opacity={0.4 + 0.5 * Math.sin(t * 2 + i)} />)}
        <OrthodoxDoor x={760} y={1470} s={0.78} glow={0.4 + 0.6 * glow} t={t} />
        <rect x={-200} y={1466} width={1480} height={800} fill="#2A2630" />
        <path d="M 520 1466 L 640 1466 L 900 1920 L 300 1920 Z" fill="#FFE7A8" opacity={0.12 * glow} />
        <Person look={MONK} x={330} y={1840} scale={1.02} t={t} seed={21} talking={talk} turn={lin(0.55, 0, back)} lookX={lin(0.9, 0, back)} lookY={0}
          expressions={[[-1, 'solemn'], [T.good3, 'peaceful']]} poses={[[-1, 'hold'], [T.whether2, 'reach']]}
          extra={({r}) => <OilLamp x={r[0] + 10} y={r[1] + 10} s={0.7} t={t} lit={1 - dim} glow={1} />} />
        <Lamplit lights={[{x: 600, y: 1230, r: 520 * (1 - dim) + 40}, {x: 760, y: 1250, r: 520 * (0.5 + glow * 0.5) * (1 - dim)}]} darkness={0.55 + 0.4 * dim} warmth={0.35} />
      </Cam>
    </g>
  );
};
