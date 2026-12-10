import React from 'react';
import {random} from 'remotion';
import {Cam} from '../components/Cam';
import {Person} from '../characters/Person';
import {ATHANASIUS} from '../characters/cast';
import {Flame, OilLamp} from '../moral/MoralProps';
import {Shade} from '../god2/God2Scenes';
import {TexPath, TexRect} from '../components/Tex';
import {QuillHeld} from '../sack/SackScenes';
import {uidOf} from '../props/Nature';
import * as M from './MangerSets';
import {INK, cl, eio, eo, p01, sm} from './MangerSets';
import {ShotProps, Times} from './mangerTimes';

/* "Who ran the universe when Jesus was a baby?" — 30 s. Hard cuts on words, punch-ins on key words, no crossfades.
   Colour script: night blue + lamplight gold (cave) → indigo + gold threads (cosmos) → warm gold (the finger) → night loop. */

/* ---------- shared star fields (built once) ---------- */
const SKY_STARS = M.makeStars('sky', 420, -700, -1500, 2500, 2700);
const S1B_STARS = M.makeStars('s1b', 340, -900, -900, 2900, 3000);
const HUNG_STARS = M.makeStars('hung', 150, -100, -1350, 1280, 2000);
/** Orion — Betelgeuse (0) is the star that "wanders off" and comes back. */
const ORION: [number, number, number][] = [[380, 860, 7.5], [690, 880, 6], [530, 760, 3.6], [470, 1130, 5], [540, 1110, 5], [610, 1090, 5], [420, 1390, 5], [720, 1410, 7]];
const ORION_LINES: [number, number][] = [[0, 2], [2, 1], [0, 1], [0, 3], [1, 5], [3, 4], [4, 5], [3, 6], [5, 7]];
const ORION_COL = ['#FFC8A0', '#DDE6FF', '#E8EEFF', '#E8EEFF', '#E8EEFF', '#E8EEFF', '#DDE6FF', '#CFE0FF'];
const DRIFT: [number, number] = [214, 600];
export const HOOK_CAM = {x: 540, y: 1063, z: 1.12};

/* ===================================== the exterior world (frame 1, the zoom, the tilt, the loop) ===================================== */
const ExteriorWorld: React.FC<{t: number; flare?: number; glow?: number; eyes?: number; infantGlow?: number; skyTop?: number; extraStars?: React.ReactNode}> = ({t, flare = 0, glow = 1, eyes = 1, infantGlow = 0.55, skyTop = -1500, extraStars}) => (
  <g>
    <M.NightSky y0={skyTop} y1={2600} />
    <rect x={-2600} y={skyTop} width={6280} height={4200} fill="#0B1232" opacity={0} />
    <M.MilkyWay t={t} cx={560} cy={380} len={3400} />
    <M.Stars stars={SKY_STARS} t={t} glintMin={4.2} />
    {extraStars}
    <M.NightHills y={1000} t={t} />
    <M.BethlehemStar x={770} y={250} s={0.9} t={t} flare={flare} ray={{x: 560, y: 1062}} />
    <M.CaveExterior t={t} glow={glow}>
      <M.OxHead x={322} y={1394} s={0.85} t={t} steam={1} seed={1} />
      <M.DonkeyHead x={826} y={1372} s={0.85} t={t} flip seed={2} />
      <M.Manger x={550} y={1500} s={0.95} t={t} />
      <M.Infant x={560} y={1468} s={0.95} t={t} glow={infantGlow} eyes={eyes} lookY={-0.2} />
    </M.CaveExterior>
  </g>
);

/* ===================================== the cave interior (close shots) ===================================== */
const CRACKS = [
  'M 60 520 Q 120 560 130 620 Q 140 680 200 740', 'M 1010 470 Q 950 530 950 600 Q 950 660 890 700', 'M 300 300 Q 360 350 360 440',
  'M 760 310 Q 720 380 720 450 Q 720 510 690 550', 'M 40 1000 Q 110 1060 110 1160', 'M 1050 980 Q 990 1040 1000 1140',
];
export const CaveInterior: React.FC<{t: number; glow?: number; crack?: number; children?: React.ReactNode; lamp?: boolean}> = ({t, glow = 0.6, crack = 0, children, lamp = true}) => {
  const id = uidOf();
  return (
    <g>
      <defs>
        <radialGradient id={`${id}w`} cx="0.52" cy="0.62" r="0.7"><stop offset="0" stopColor="#B87440" /><stop offset="0.4" stopColor="#6A3C22" /><stop offset="1" stopColor="#1E110A" /></radialGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${id}w)`} />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="grime" s={1.2} blend="multiply" o={0.75} />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="cracks" s={1.0} blend="multiply" o={0.35} />
      {/* the rough rock ceiling and wall bulges, lit from below */}
      <path d="M -300 -300 L 1380 -300 L 1380 420 Q 1180 520 1000 440 Q 820 360 640 450 Q 460 540 300 430 Q 120 330 -300 470 Z" fill="#1A0E08" />
      <path d="M -300 470 Q 120 330 300 430 Q 460 540 640 450 Q 820 360 1000 440 Q 1180 520 1380 420" stroke="#C07A44" strokeWidth={6} fill="none" opacity={0.5} />
      {[[-60, 900, 240], [1120, 880, 260], [-90, 1350, 220], [1150, 1330, 240]].map(([bx, by, r], i) => (
        <g key={i}><ellipse cx={bx} cy={by} rx={r} ry={r * 1.3} fill="#2A180E" /><path d={`M ${bx + (bx < 540 ? r * 0.9 : -r * 0.9)} ${by - r} Q ${bx + (bx < 540 ? r * 1.05 : -r * 1.05)} ${by} ${bx + (bx < 540 ? r * 0.9 : -r * 0.9)} ${by + r}`} stroke="#B87440" strokeWidth={6} fill="none" opacity={0.5} /></g>
      ))}
      {CRACKS.map((d, i) => (
        <g key={i}>
          <path d={d} stroke="#120A06" strokeWidth={6} fill="none" strokeLinejoin="round" />
          {crack > 0 && <path d={d} stroke="#FFD890" strokeWidth={4 + 5 * crack} fill="none" strokeLinejoin="round" opacity={0.55 * cl(crack * 1.4 - i * 0.08)} style={{filter: 'blur(4px)'}} />}
          {crack > 0 && <path d={d} stroke="#FFF0C8" strokeWidth={2} fill="none" strokeLinejoin="round" opacity={0.7 * cl(crack * 1.4 - i * 0.08)} />}
        </g>
      ))}
      {lamp && <M.NicheLamp x={930} y={780} s={1.1} t={t} />}
      {/* floor with scattered hay */}
      <path d="M -300 1560 Q 540 1500 1380 1560 L 1380 2300 L -300 2300 Z" fill="#4A2E1A" />
      <TexPath d="M -300 1560 Q 540 1500 1380 1560 L 1380 2300 L -300 2300 Z" name="dirt" s={0.6} blend="multiply" o={0.7} />
      <M.Hay x={540} y={1640} w={1200} t={t} n={90} />
      {children}
    </g>
  );
};

/* ===================================== S1a hook (0 – 2.18 s): the baby in the manger under the whole starry sky ===================================== */
export const S1a: React.FC<ShotProps> = ({t, T}) => {
  const flare = Math.max(0, Math.sin(cl((t - T.god + 0.05) / 0.7) * Math.PI));
  return (
    <Cam t={t} keys={[{t: 0, ...HOOK_CAM}, {t: 1.0, x: 545, y: 1066, z: 1.145, ease: 'sine'}, {t: T.who, x: 552, y: 1080, z: 1.19, ease: 'sine'}]}>
      <ExteriorWorld t={t} flare={flare} />
    </Cam>
  );
};
/* S1b (2.18 – 3.62): "who ran the universe" — looking up and out of the cave mouth: the whole sky wheels overhead. */
export const S1b: React.FC<ShotProps> = ({t, T}) => {
  const u = t - T.who;
  const sweep = 3 + u * 9; // degrees of sky rotation drawn as trails
  const P: [number, number] = [540, 1900];
  return (
    <Cam t={t} keys={[{t: T.who, x: 540, y: 980, z: 1.08, r: -3}, {t: T.aBaby, x: 540, y: 950, z: 1.14, r: 2, ease: 'sine'}]}>
      <M.NightSky y0={-600} y1={2600} warm={0.25} />
      <g transform={`rotate(${-sweep} ${P[0]} ${P[1]})`}><M.MilkyWay t={t} cx={540} cy={800} ang={-40} len={3600} /></g>
      <g style={{mixBlendMode: 'screen'}}>
        {S1B_STARS.map((st, i) => {
          const dx = st.x - P[0], dy = st.y - P[1];
          const r = Math.hypot(dx, dy);
          if (r < 80) return null;
          const a0 = Math.atan2(dy, dx), a1 = a0 - (sweep * Math.PI) / 180;
          const x1 = P[0] + Math.cos(a1) * r, y1 = P[1] + Math.sin(a1) * r;
          const w = 0.8 + st.r * 0.55;
          return (
            <g key={i}>
              <path d={`M ${st.x.toFixed(1)} ${st.y.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 0 ${x1.toFixed(1)} ${y1.toFixed(1)}`} stroke={st.c} strokeWidth={w} fill="none" strokeLinecap="round" opacity={0.55} />
              <circle cx={x1} cy={y1} r={w * 1.2} fill={st.c} />
            </g>
          );
        })}
      </g>
      <M.BethlehemStar x={760} y={560} s={0.75} t={t} />
      {/* looking up and out of the cave: the rock lip along the bottom, a boulder at the side, lit warm by the lamp behind us */}
      <path d="M -300 2300 L -300 1560 Q -120 1500 60 1560 Q 200 1520 330 1600 Q 470 1660 600 1630 Q 760 1590 880 1640 Q 1000 1600 1100 1520 Q 1200 1480 1380 1520 L 1380 2300 Z" fill="#140B07" />
      <path d="M -300 1560 Q -120 1500 60 1560 Q 200 1520 330 1600 Q 470 1660 600 1630 Q 760 1590 880 1640 Q 1000 1600 1100 1520 Q 1200 1480 1380 1520" stroke="#D08A4C" strokeWidth={9} fill="none" opacity={0.6} />
      <path d="M -300 1600 L -300 400 Q -150 500 -60 760 Q 10 1000 -20 1240 Q 20 1440 120 1560 Z" fill="#140B07" />
      <path d="M -300 400 Q -150 500 -60 760 Q 10 1000 -20 1240 Q 20 1440 120 1560" stroke="#D08A4C" strokeWidth={8} fill="none" opacity={0.5} />
      <M.Hay x={600} y={1700} w={900} t={t} n={46} />
    </Cam>
  );
};
/* S1c (3.62 – 4.68): "…a baby?" — close on the newborn, punch-in on "baby". */
export const S1c: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.aBaby, x: 540, y: 1180, z: 1.0}, {t: T.baby - 0.04, x: 540, y: 1180, z: 1.02}, {t: T.baby + 0.26, x: 470, y: 1190, z: 1.16, ease: 'expo'}, {t: T.did, x: 470, y: 1194, z: 1.19, ease: 'sine'}]}>
    <CaveInterior t={t} glow={0.6}>
      <M.OxHead x={170} y={1020} s={1.3} t={t} steam={1} seed={1} />
      <M.DonkeyHead x={930} y={1000} s={1.3} t={t} flip seed={2} />
      <M.Manger x={540} y={1250} s={1.6} t={t} />
      <M.Infant x={560} y={1212} s={1.55} t={t} glow={0.55} lookY={-0.1} />
    </CaveInterior>
    <Shade lights={[{x: 520, y: 1200, r: 900}, {x: 980, y: 740, r: 420}]} dark={0.4} />
  </Cam>
);

/* ===================================== S2 (4.68 – 7.64): "Did the stars just… run on their own?" ===================================== */
const OrionSky: React.FC<{t: number; lines: number; drift: number; snap?: number; wave?: {t0: number; x: number; y: number}; jitter?: number}> = ({t, lines, drift, snap = 0, wave, jitter = 0}) => {
  const home = ORION[0];
  const wob = Math.sin(t * 5.3) * 18 * drift * (1 - drift);
  const bx = home[0] + (DRIFT[0] - home[0]) * drift + wob, by = home[1] + (DRIFT[1] - home[1]) * drift - wob * 0.5;
  const pos = (i: number): [number, number] => (i === 0 ? [bx, by] : i === 6 && jitter > 0 ? [ORION[6][0] + Math.sin(t * 31) * 6 * jitter, ORION[6][1] + Math.cos(t * 27) * 5 * jitter] : [ORION[i][0], ORION[i][1]]);
  const flick = drift > 0.05 ? 0.55 + 0.45 * Math.abs(Math.sin(t * 9)) : 1;
  return (
    <g>
      {ORION_LINES.map(([a, b], k) => {
        const broken = (a === 0 || b === 0) && drift > 0.12;
        const pa = pos(a), pb = pos(b);
        const len = cl(lines * 1.4 - k * 0.05);
        if (len <= 0) return null;
        return <line key={k} x1={pa[0]} y1={pa[1]} x2={pa[0] + (pb[0] - pa[0]) * len} y2={pa[1] + (pb[1] - pa[1]) * len} stroke="#9FB4E8" strokeWidth={3} strokeDasharray={broken ? '6 14' : undefined} opacity={(broken ? 0.25 : 0.55) * (1 - 0.5 * (broken ? drift : 0))} />;
      })}
      {ORION.map((s, i) => {
        const [x, y] = pos(i);
        let r = s[2];
        let boost = 0;
        if (wave) {
          const d = Math.hypot(x - wave.x, y - wave.y);
          const u = (t - (wave.t0 + d / 1400)) / 0.35;
          if (u > 0 && u < 1) boost = Math.sin(u * Math.PI);
        }
        if (i === 0) boost = Math.max(boost, snap);
        r *= 1 + boost * 0.8;
        const o = i === 0 ? flick : 1;
        return (
          <g key={i} opacity={o}>
            <M.Bloom x={x} y={y} r={r * 9} o={0.5} col={ORION_COL[i]} core={ORION_COL[i]} />
            <circle cx={x} cy={y} r={r} fill={ORION_COL[i]} />
            <g stroke={ORION_COL[i]} strokeLinecap="round" opacity={0.8}>
              <line x1={x - r * 5} y1={y} x2={x + r * 5} y2={y} strokeWidth={r * 0.32} />
              <line x1={x} y1={y - r * 5} x2={x} y2={y + r * 5} strokeWidth={r * 0.32} />
            </g>
          </g>
        );
      })}
      {/* the empty place where the wandering star belongs */}
      {drift > 0.2 && snap < 0.5 && <circle cx={home[0]} cy={home[1]} r={14} fill="none" stroke="#9FB4E8" strokeWidth={2.5} strokeDasharray="4 6" opacity={0.45 * cl(drift)} />}
    </g>
  );
};
const SkyWithHills: React.FC<{t: number; children: React.ReactNode; spin?: number}> = ({t, children, spin = 0}) => (
  <g>
    <M.NightSky y0={-300} y1={2300} />
    <g transform={`rotate(${spin} 540 2400)`}>
      <M.MilkyWay t={t} cx={600} cy={600} ang={-62} len={3000} o={0.8} />
      <M.Stars stars={SKY_STARS} t={t} glintMin={5} o={0.85} />
    </g>
    {children}
    <path d="M -300 2300 L -300 1660 Q 100 1560 380 1610 Q 540 1540 700 1600 Q 950 1560 1380 1640 L 1380 2300 Z" fill="#15172E" />
    <path d="M -300 1660 Q 100 1560 380 1610 Q 540 1540 700 1600 Q 950 1560 1380 1640" stroke="#5A64A0" strokeWidth={4} fill="none" opacity={0.5} />
    <M.Bloom x={560} y={1700} r={260} o={0.55} col="#FFB060" core="#FFD8A0" />
    <path d="M 500 1720 Q 560 1660 620 1720 Z" fill="#E8A050" opacity={0.9} />
    {[[160, 1640], [900, 1630]].map(([ox, oy], i) => <M.OliveSil key={i} x={ox} y={oy} s={0.9} t={t} seed={i + 4} col="#101226" />)}
  </g>
);
export const S2: React.FC<ShotProps> = ({t, T}) => {
  const drift = eio(p01(t, T.run, T.own + 0.75));
  return (
    <Cam t={t} keys={[{t: T.did, x: 540, y: 1080, z: 1.12, r: 0}, {t: T.run, x: 520, y: 1060, z: 1.16, r: -1.5, ease: 'sine'}, {t: T.own + 0.6, x: 470, y: 1000, z: 1.24, r: -6, ease: 'cubic'}, {t: T.st, x: 460, y: 990, z: 1.26, r: -6.5, ease: 'sine'}]}>
      <SkyWithHills t={t}>
        <OrionSky t={t} lines={p01(t, T.stars1, T.stars1 + 0.7)} drift={drift} jitter={p01(t, T.own, T.own + 0.2)} />
      </SkyWithHills>
    </Cam>
  );
};

/* ===================================== S3 (7.64 – 11.48): St. Athanasius in Alexandria — "answered this, 1700 years ago" ===================================== */
const AlexandriaWindow: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  const W = 'M 730 1080 L 730 820 Q 860 700 990 820 L 990 1080 Z';
  return (
    <g>
      <defs><clipPath id={`${id}c`}><path d={W} /></clipPath>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1030" /><stop offset="1" stopColor="#2A2C5A" /></linearGradient></defs>
      <g clipPath={`url(#${id}c)`}>
        <rect x={720} y={700} width={280} height={400} fill={`url(#${id}s)`} />
        {Array.from({length: 26}).map((_, i) => <circle key={i} cx={735 + random(`aw${i}`) * 250} cy={720 + random(`ay${i}`) * 200} r={0.8 + random(`ar${i}`) * 1.6} fill="#EEF0FF" opacity={0.5 + 0.5 * Math.sin(t * 2 + i)} />)}
        <rect x={720} y={985} width={280} height={100} fill="#16264A" />
        {Array.from({length: 7}).map((_, i) => <line key={i} x1={740 + i * 40 + Math.sin(t * 1.5 + i) * 6} y1={1000 + (i % 3) * 22} x2={766 + i * 40 + Math.sin(t * 1.5 + i) * 6} y2={1000 + (i % 3) * 22} stroke="#5A78B0" strokeWidth={3} opacity={0.6} />)}
        {/* the Pharos of Alexandria: three tiers, fire on top, its light glittering on the water */}
        <g transform="translate(900 990)">
          <rect x={-26} y={-150} width={52} height={150} fill="#7A7488" stroke={INK} strokeWidth={3} />
          <rect x={-18} y={-210} width={36} height={60} fill="#8A8498" stroke={INK} strokeWidth={3} />
          <rect x={-11} y={-246} width={22} height={36} fill="#9A94A8" stroke={INK} strokeWidth={3} />
          <M.Bloom x={0} y={-258} r={90} o={0.8} col="#FFB050" core="#FFE8B0" />
          <Flame x={0} y={-246} s={0.32} t={t} seed={9} glow={0.4} />
          <path d="M -10 10 L 10 10 L 4 60 L -4 60 Z" fill="#FFC870" opacity={0.35 + 0.15 * Math.sin(t * 6)} />
        </g>
        <path d="M 720 1000 L 780 990 L 820 1000 L 830 985 L 860 1000 L 720 1000" fill="#1A1A30" />
      </g>
      <path d={W} fill="none" stroke="#2A1C14" strokeWidth={26} />
      <path d={W} fill="none" stroke={INK} strokeWidth={5} />
      <rect x={712} y={1080} width={296} height={26} fill="#6A5240" stroke={INK} strokeWidth={5} />
    </g>
  );
};
export const S3: React.FC<ShotProps> = ({t, T}) => {
  const look = sm(p01(t, T.answered - 0.1, T.answered + 0.35));
  const writing = t < T.answered - 0.1 ? Math.sin(t * 21) * 7 : 0;
  const athan = (
    <Person look={ATHANASIUS} x={520} y={1790} scale={1.02} t={t} seed={77} hideBelow turn={0.1 * (1 - look)}
        expressions={[[-1, 'peaceful'], [T.answered, 'serene']]} lookX={0.05} lookY={0.75 * (1 - look)} pitch={0.4 * (1 - look)}
        hands={{l: [-100, -372], r: [62 + writing, -368]}} handShape={{l: 'open', r: 'pinch'}} hold={{r: <QuillHeld split={0} />}} />
  );
  return (
    <Cam t={t} keys={[{t: T.st, x: 560, y: 1180, z: 1.32}, {t: T.answered, x: 560, y: 1170, z: 1.35, ease: 'sine'}, {t: T.answered + 0.3, x: 560, y: 1150, z: 1.44, ease: 'expo'}, {t: T.son, x: 600, y: 1140, z: 1.4, ease: 'sine'}]}>
      <rect x={-300} y={-300} width={1680} height={2520} fill="#4A3424" />
      <TexRect x={-300} y={-300} w={1680} h={2520} name="plaster" s={0.8} blend="multiply" o={0.8} />
      {/* a round stone arch overhead (seen from below) and a shelf of codices and scrolls */}
      <path d="M -300 700 Q 540 380 1380 700 L 1380 -300 L -300 -300 Z" fill="#2A1C14" />
      <path d="M -300 700 Q 540 380 1380 700" stroke="#9A6A44" strokeWidth={8} fill="none" opacity={0.55} />
      <rect x={60} y={820} width={260} height={16} fill="#5A3A22" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={78 + k * 56} y={736 - (k % 2) * 10} width={44} height={84 + (k % 2) * 10} fill={['#7A1F1F', '#1F3A5F', '#6A4A2A', '#3A4A2A'][k]} stroke={INK} strokeWidth={4} />)}
      {[0, 1].map((k) => <ellipse key={k} cx={110 + k * 70} cy={936} rx={36} ry={22} fill="#E8D8B0" stroke={INK} strokeWidth={4} />)}
      <rect x={60} y={958} width={260} height={16} fill="#5A3A22" stroke={INK} strokeWidth={4} />
      <AlexandriaWindow t={t} />
      {athan}
      {/* desk: open codex, inkpot, oil lamp */}
      <rect x={-60} y={1440} width={1200} height={56} fill="#6A4A2A" stroke={INK} strokeWidth={6} />
      <TexRect x={-60} y={1440} w={1200} h={56} name="wood" s={0.5} blend="multiply" o={0.6} />
      <rect x={-40} y={1494} width={1160} height={500} fill="#3E2A18" stroke={INK} strokeWidth={6} />
      <TexRect x={-40} y={1494} w={1160} h={500} name="wood" s={0.6} blend="multiply" o={0.7} />
      <path d="M 300 1442 L 560 1442 L 580 1404 L 290 1404 Z" fill="#F2E6C8" stroke={INK} strokeWidth={5} />
      <path d="M 560 1442 L 800 1442 L 800 1404 L 580 1404 Z" fill="#EADCB8" stroke={INK} strokeWidth={5} />
      {[0, 1, 2].map((k) => <line key={k} x1={315 + k * 6} x2={540 - k * 4} y1={1414 + k * 9} y2={1414 + k * 9} stroke="#6A5034" strokeWidth={3} />)}
      {[0, 1, 2].map((k) => <line key={'b' + k} x1={600} x2={600 + 180 * (k < 2 ? 1 : cl((t - T.st) / (T.answered - T.st)))} y1={1414 + k * 9} y2={1414 + k * 9} stroke="#6A5034" strokeWidth={3} />)}
      <rect x={210} y={1392} width={40} height={50} rx={6} fill="#2A2630" stroke={INK} strokeWidth={4} />
      <OilLamp x={900} y={1440} s={0.9} t={t} />
      {/* his hands rest ON the codex: the same figure again, clipped to the hands, drawn over the book */}
      <defs><clipPath id="athHands"><circle cx={520 - 100 * 1.02} cy={1790 - 372 * 1.02} r={52} /><circle cx={520 + (62 + writing) * 1.02} cy={1790 - 368 * 1.02} r={52} /></clipPath></defs>
      <g clipPath="url(#athHands)">{athan}</g>
      <Shade lights={[{x: 940, y: 1380, r: 900}, {x: 860, y: 900, r: 360}]} dark={0.42} />
    </Cam>
  );
};
/** The count-up shown instead of the caption on "1700 years ago" (screen space). */
export const CountUp1700: React.FC<{t: number; T: Times}> = ({t, T}) => {
  if (t < T.n1700 - 0.05 || t >= T.son) return null;
  const n = Math.round(1700 * eo(p01(t, T.n1700, T.n1700 + 0.95)) / 10) * 10;
  const pop = 0.9 + 0.1 * eo(p01(t, T.n1700 - 0.05, T.n1700 + 0.05));
  const yrs = t >= T.years;
  const ypop = 0.9 + 0.1 * eo(p01(t, T.years, T.years + 0.1));
  const T0: React.CSSProperties = {position: 'absolute', left: 0, right: 0, textAlign: 'center', fontFamily: "'Montserrat', sans-serif", fontWeight: 800, paintOrder: 'stroke fill'};
  return (
    <>
      <div style={{...T0, top: 400, fontSize: 210, color: '#FFD93B', WebkitTextStroke: '22px #000', transform: `scale(${pop})`, letterSpacing: -2}}>{n.toLocaleString('en-US')}</div>
      {yrs && <div style={{...T0, top: 640, fontSize: 100, color: '#FFFFFF', WebkitTextStroke: '15px #000', transform: `scale(${ypop})`}}>YEARS AGO</div>}
      {t >= T.n1700 + 0.5 && <div style={{...T0, top: 770, fontSize: 40, color: '#F4E6C0', fontFamily: "'Cinzel', serif", fontWeight: 700, WebkitTextStroke: '8px #140E0A', letterSpacing: 4}}>ST. ATHANASIUS · ON THE INCARNATION 17</div>}
    </>
  );
};

/* ===================================== S4 (11.48 – 14.92): "never trapped inside that little body" — light pours out through the rock ===================================== */
const Rays: React.FC<{x: number; y: number; o: number; t: number; n?: number; len?: number}> = ({x, y, o, t, n = 18, len = 1800}) => {
  if (o <= 0) return null;
  const id = uidOf();
  return (
    <g opacity={o} style={{mixBlendMode: 'screen'}}>
      <defs><filter id={`${id}b`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={10} /></filter>
        <radialGradient id={`${id}g`} gradientUnits="userSpaceOnUse" cx={x} cy={y} r={len}><stop offset="0" stopColor="#FFF0C8" stopOpacity={0.9} /><stop offset="0.5" stopColor="#FFD27A" stopOpacity={0.35} /><stop offset="1" stopColor="#FFD27A" stopOpacity={0} /></radialGradient></defs>
      <g filter={`url(#${id}b)`}>
        {Array.from({length: n}).map((_, i) => {
          const a = (i / n) * Math.PI * 2 + random(`ry${i}`) * 0.2 + t * 0.04;
          const w = 0.035 + random(`rw${i}`) * 0.05;
          return <path key={i} d={`M ${x} ${y} L ${x + Math.cos(a - w) * len} ${y + Math.sin(a - w) * len} L ${x + Math.cos(a + w) * len} ${y + Math.sin(a + w) * len} Z`} fill={`url(#${id}g)`} />;
        })}
      </g>
    </g>
  );
};
export const S4: React.FC<ShotProps> = ({t, T}) => {
  const light = sm(p01(t, T.never - 0.1, T.trapped + 0.6));
  const crack = sm(p01(t, T.trapped, T.little + 0.3));
  return (
    <Cam t={t} keys={[{t: T.son, x: 440, y: 1210, z: 1.7}, {t: T.never, x: 450, y: 1210, z: 1.74, ease: 'sine'}, {t: T.little + 0.1, x: 540, y: 1080, z: 1.0, ease: 'cubic'}, {t: T.nothing, x: 540, y: 1060, z: 1.0, ease: 'sine'}]}>
      <CaveInterior t={t} crack={crack}>
        <M.OxHead x={170} y={1020} s={1.3} t={t} steam={0.8} seed={1} />
        <M.DonkeyHead x={930} y={1000} s={1.3} t={t} flip seed={2} />
        <M.Manger x={540} y={1250} s={1.6} t={t} lit={1 + light} />
        <M.Infant x={560} y={1212} s={1.55} t={t} glow={0.55 + 0.45 * light} lookY={-0.25} />
      </CaveInterior>
      <Shade lights={[{x: 520, y: 1200, r: 900 + 900 * light}, {x: 980, y: 740, r: 420}]} dark={0.4 * (1 - 0.6 * light)} />
      <Rays x={560} y={1200} o={0.75 * crack} t={t} />
      <M.Bloom x={560} y={1200} r={520 + 300 * light} o={0.35 * light} />
    </Cam>
  );
};

/* ===================================== S5 (14.92 – 18.64): "Nothing could contain Him. He contained everything." — the cosmic pull-out ===================================== */
const LZ_END = 15.5;
const ln = Math.log;
const levelO = (k: number, lo: number, hi: number) => sm((ln(k) - ln(lo)) / (ln(hi) - ln(lo)));
const ZoomStars: React.FC<{lz: number; t: number}> = ({lz, t}) => (
  <g>
    {[0, 1, 2].map((i) => {
      const f = ((lz * 0.55 + i / 3) % 1 + 1) % 1;
      const sc = Math.exp(1.1 * (1 - f));
      const o = Math.sin(f * Math.PI);
      return <g key={i} transform={`translate(540 960) scale(${sc}) translate(-540 -960)`} opacity={o}><M.Stars stars={ZSTARS[i]} t={t} glintMin={6} /></g>;
    })}
  </g>
);
const ZSTARS = [0, 1, 2].map((i) => M.makeStars(`z${i}`, 220, -200, -100, 1480, 2120));
export const S5: React.FC<ShotProps> = ({t, T}) => {
  const lz = LZ_END * eio(p01(t, T.nothing + 0.04, T.everything + 0.05));
  const k01 = 2.6 * Math.exp(-lz);
  const kE = Math.exp(4.92 - lz);
  const kS = Math.exp(9.25 - lz);
  const kG = Math.exp(LZ_END - lz);
  const o01 = levelO(k01, 0.035, 0.14);
  const oE = levelO(kE, 0.0105, 0.0316) * (kE < 40 ? 1 : 0);
  const oS = levelO(kS, 0.008, 0.03) * (kS < 60 ? 1 : 0);
  const oG = kG < 7 ? sm((7 - kG) / 4) : 0;
  const threads = p01(t, T.he2, T.everything + 0.6);
  const id = uidOf();
  const sun: [number, number] = [540 - 240 * kS, 960 - 200 * kS];
  // the cave scene's visible patch (world units) shrinks as we pull back, so it becomes a solid little window on the map
  // at Bethlehem instead of a half-transparent veil over the whole frame (no double exposure)
  const rw = 380 + 1120 * sm((k01 - 0.3) / 0.7);
  return (
    <g>
      <rect x={-100} y={-100} width={1280} height={2120} fill="#03040C" />
      {lz > 1.5 && <ZoomStars lz={lz} t={t} />}
      {oG > 0 && <g opacity={oG}><M.Galaxy x={540 + 260 * kG} y={960 - 200 * kG} r={520 * kG} t={t} rot={20} /></g>}
      {oS > 0 && (
        <g opacity={oS}>
          {[0.39, 0.72, 1, 1.52, 5.2].map((a, i) => <circle key={i} cx={sun[0]} cy={sun[1]} r={312 * a * kS} fill="none" stroke="#7A88C8" strokeWidth={i === 2 ? 2.4 : 1.6} opacity={i === 2 ? 0.7 : 0.4} />)}
          {[[0.39, 2.0, 3], [0.72, 4.0, 4.5], [1.52, 0.6, 4], [5.2, 2.6, 9]].map(([a, ang, r], i) => <circle key={i} cx={sun[0] + Math.cos(ang) * 312 * a * kS} cy={sun[1] + Math.sin(ang) * 312 * a * kS} r={r * Math.min(1, kS * 1.6)} fill={['#B8A898', '#E8D8B0', '#D0704A', '#D8B890'][i]} />)}
          <M.Bloom x={sun[0]} y={sun[1]} r={90 * Math.min(kS, 8)} o={1} col="#FFD060" core="#FFFFFF" />
          <circle cx={540} cy={960} r={5 * Math.min(kS, 3)} fill="#5AA0E8" />
        </g>
      )}
      {oE > 0 && <g opacity={oE}><M.EarthGlobe x={540} y={960} r={380 * kE} t={0} spin={0} /></g>}
      {o01 > 0 && (
        <g opacity={o01}>
          <defs>
            <radialGradient id={`${id}m`} gradientUnits="userSpaceOnUse" cx={560} cy={1468} r={rw}><stop offset="0.72" stopColor="#fff" /><stop offset="1" stopColor="#000" /></radialGradient>
            <mask id={`${id}k`}><rect x={-3000} y={-3000} width={7000} height={8000} fill={`url(#${id}m)`} /></mask>
          </defs>
          <g transform={`translate(540 960) scale(${k01}) translate(-560 -1468)`} mask={k01 < 1 ? `url(#${id}k)` : undefined}>
            <ExteriorWorld t={t} infantGlow={0.9} />
          </g>
        </g>
      )}
      <M.Bloom x={540} y={960} r={150} o={0.55 * (1 - o01 * 0.6)} />
      <M.GoldThreads x={540} y={960} grow={eo(threads)} t={t} o={0.85} len={1500} />
    </g>
  );
};

/* ===================================== S6 (18.64 – 21.66): "his mother laid Him in a manger" ===================================== */
export const S6: React.FC<ShotProps> = ({t, T}) => {
  const lower = eio(p01(t, T.mother - 0.4, T.laid + 0.25));
  const release = eio(p01(t, T.laid + 0.35, T.manger + 0.55));
  const PX = 600, PY = 1760, SC = 1.32;
  const hold: [number, number] = [96, -335 + 125 * lower];
  const rest: [number, number] = [38, -318];
  const hx = hold[0] + (rest[0] - hold[0]) * release, hy = hold[1] + (rest[1] - hold[1]) * release;
  const hands = {l: [-hx - 6 * release, hy + 14 * release] as [number, number], r: [hx, hy] as [number, number]};
  const bx = PX - 6 * SC, by = PY + (-335 + 125 * lower) * SC + 8;
  const placed = lower >= 0.999 ? 1 : 0;
  return (
    <Cam t={t} keys={[{t: T.so, x: 560, y: 1150, z: 1.06}, {t: T.laid, x: 570, y: 1200, z: 1.12, ease: 'sine'}, {t: T.still, x: 575, y: 1215, z: 1.16, ease: 'sine'}]}>
      <CaveInterior t={t} glow={0.6}>
        <M.DonkeyHead x={980} y={1010} s={1.15} t={t} flip seed={2} steam={0.7} />
        <M.OxHead x={120} y={1040} s={1.15} t={t} seed={1} steam={0.7} />
        <M.Maphorion part="back" x={PX} y={PY} scale={SC} t={t} seed={23} tilt={5} />
        <Person look={M.THEOTOKOS} x={PX} y={PY} scale={SC} t={t} seed={23} hideBelow expression="gentle" lookY={1} pitch={0.95} lookX={-0.1} tilt={5}
          hands={hands} handShape={{l: release > 0.5 ? 'relaxed' : 'cup', r: release > 0.5 ? 'relaxed' : 'cup'}} />
        <M.Maphorion part="front" x={PX} y={PY} scale={SC} t={t} seed={23} tilt={5} />
        <M.Manger x={560} y={1462} s={1.12} t={t} />
        <M.Infant x={bx} y={placed ? 1442 : by} s={0.82} t={t} glow={0.45} lookY={-0.9} lookX={0.2} />
      </CaveInterior>
      <Shade lights={[{x: 560, y: 1300, r: 900}, {x: 980, y: 740, r: 420}]} dark={0.38} />
    </Cam>
  );
};

/* ===================================== S7 (21.66 – 24.82): "He was still holding every star in place" ===================================== */
export const S7a: React.FC<ShotProps> = ({t, T}) => {
  const out = eo(p01(t, T.still - 0.05, T.still + 0.35));
  const open = eio(p01(t, T.still + 0.25, T.holding - 0.05));
  return (
    <Cam t={t} keys={[{t: T.still, x: 430, y: 1190, z: 1.9}, {t: T.holding, x: 426, y: 1180, z: 2.05, ease: 'sine'}]}>
      <CaveInterior t={t} glow={0.7} lamp={false}>
        <M.Infant x={900} y={1500} s={6} t={t} hand={out} grip={1 - open} glow={0.4} lookY={-0.3} />
      </CaveInterior>
      <Shade lights={[{x: 560, y: 1100, r: 900}]} dark={0.35} />
    </Cam>
  );
};
export const S7b: React.FC<ShotProps> = ({t, T}) => {
  const back = eio(p01(t, T.star - 0.1, T.place + 0.12));
  const snap = Math.max(0, Math.sin(cl((t - T.place - 0.1) / 0.5) * Math.PI));
  return (
    <Cam t={t} keys={[{t: T.holding, x: 540, y: 1100, z: 1.02, r: 3}, {t: T.place + 0.2, x: 540, y: 1080, z: 1.08, r: 0, ease: 'cubic'}, {t: T.hands, x: 540, y: 1076, z: 1.1, ease: 'sine'}]}>
      <SkyWithHills t={t}>
        <g>
          <M.Stars stars={SKY_STARS.slice(0, 1)} t={t} />
          <OrionSky t={t} lines={1} drift={1 - back} snap={snap} wave={{t0: T.every, x: 540, y: 1100}} />
        </g>
      </SkyWithHills>
      <g style={{mixBlendMode: 'screen'}}><M.Stars stars={SKY_STARS} t={t} o={0} wave={{t0: T.every, x: 540, y: 1100}} /></g>
      <WaveSky t={t} t0={T.every} />
    </Cam>
  );
};
/** A sparkle wave across every star in the sky (on "every star"). */
const WaveSky: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  if (t < t0 || t > t0 + 2) return null;
  return <M.Stars stars={SKY_STARS} t={t} o={1} wave={{t0, x: 540, y: 1100, speed: 1300}} glintMin={99} />;
};

/* ===================================== S8a (24.82 – 26.64): "The hands that hung the stars" — stars set in place, tilt down to the cave ===================================== */
export const S8a: React.FC<ShotProps> = ({t, T}) => {
  const hung = HUNG_STARS.map((s, i) => {
    const at = T.hands + 0.05 + ((s.x + 100) / 1280) * 0.75 + (random(`hg${i}`) - 0.5) * 0.25;
    const u = p01(t, at, at + 0.22);
    return {...s, r: 1.8 * s.r * (u > 0 ? 1 + 1.6 * Math.sin(Math.min(1, u) * Math.PI) * (1 - u * 0.5) : 0) * (u > 0 ? 1 : 0) + (u >= 1 ? s.r * 0.9 : 0)};
  }).filter((s) => s.r > 0);
  const ty = 1400 * (1 - eio(p01(t, T.hung + 0.15, T.were - 0.05))) - 140 * eio(p01(t, T.hands, T.hung + 0.15));
  return (
    <Cam t={t} keys={[{t: T.hands, x: 540, y: 1080, z: 1.06}, {t: T.were, x: 545, y: 1080, z: 1.12, ease: 'sine'}]}>
      <g transform={`translate(0 ${ty + 140})`}>
        <ExteriorWorld t={t} extraStars={<M.Stars stars={hung} t={t} glintMin={2.2} />} />
      </g>
    </Cam>
  );
};

/* ===================================== S8b (26.64 – T.loop): "…were holding His mother's finger" ===================================== */
const BABY = '#EDC29C', BABY_SH = '#D29E74', MOM = '#E2B488', MOM_SH = '#C6956A';
/* The newborn holding His mother's finger, staged so it reads at a glance (owner 2026-12-04): the baby's FACE is in the shot,
   looking up; her WHOLE hand comes in from above (sleeve, back of the hand, knuckles, folded fingers, thumb, nail) and offers
   one slender finger; His tiny hand comes out of the swaddling by His chin and closes around the finger near its tip. */
const FingerGrip: React.FC<{t: number; curl: number}> = ({t, curl}) => {
  // Real-looking hands (owner 2026-12-04): NO lines drawn inside the hands (no tendons, knuckle arcs or creases — they read as
  // carved wood); form comes only from one soft, blurred shadow tone and a soft highlight, like skin in lamplight.
  // Mary's hand is a young woman's: slender finger, narrow wrist, ~1.4x the baby's head from fingertip to wrist.
  const c = curl;
  const id = uidOf();
  const HAND = 'M 178 -19 C 226 -27 300 -32 372 -30 L 372 92 C 320 100 266 134 222 138 C 198 140 180 134 172 122 C 156 124 144 112 148 98 C 134 96 128 80 136 68 C 128 56 136 40 152 38 C 162 30 170 24 178 20 Z';
  const FINGER = 'M 186 -19 L 30 -15 C 9 -15 -1 -8 -1 0 C -1 8 9 15 30 15 L 186 21 Z';
  const FINGER_EDGE = 'M 188 -19 L 30 -15 C 9 -15 -1 -8 -1 0 C -1 8 9 15 30 15 L 180 21';
  const THUMB = 'M 352 -26 C 320 -48 278 -56 236 -50 C 222 -48 216 -40 222 -34 C 228 -28 250 -30 268 -30 C 300 -30 330 -24 352 -12 Z';
  const soft = `url(#${id}f)`;
  const babyFinger = (x: number, i: number) => {
    const L = [32, 36, 35, 29][i];
    const open: [number, number] = [x - 4, -22 - L], wrap: [number, number] = [x + 2, 3 - (i === 3 ? 3 : 0)];
    const tip: [number, number] = [open[0] + (wrap[0] - open[0]) * c, open[1] + (wrap[1] - open[1]) * c];
    const ctrl: [number, number] = [x - 2 - 3 * c, -22 - L * 0.5 * (1 - c) - 24 * c];
    const d = `M ${x} -20 Q ${ctrl[0]} ${ctrl[1]} ${tip[0]} ${tip[1]}`;
    return (
      <g key={i}>
        <path d={d} stroke={INK} strokeWidth={21} fill="none" strokeLinecap="round" />
        <path d={d} stroke={BABY} strokeWidth={15} fill="none" strokeLinecap="round" />
      </g>
    );
  };
  const thumbTip: [number, number] = [124 - 26 * c, 20 - 10 * c];
  return (
    <g>
      <defs>
        <filter id={`${id}f`} x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={7} /></filter>
        <clipPath id={`${id}h`}><path d={HAND} /><path d={FINGER} /></clipPath>
        <clipPath id={`${id}t`}><path d={THUMB} /></clipPath>
      </defs>
      {/* a bed of hay in the manger */}
      <rect x={-200} y={1240} width={1500} height={900} fill="#9A7436" />
      {Array.from({length: 90}).map((_, i) => {
        const x = -100 + random(`hy${i}`) * 1280, y = 1260 + random(`hz${i}`) * 680, a = (random(`ha${i}`) - 0.5) * 1.6, L = 50 + random(`hl${i}`) * 90;
        return <line key={i} x1={x} y1={y} x2={x + Math.cos(a) * L} y2={y + Math.sin(a) * L} stroke={['#E2BE68', '#C99A48', '#F0D488', '#B08438'][i % 4]} strokeWidth={5} strokeLinecap="round" />;
      })}
      {/* the newborn, swaddled, head lower-left, looking up at her hand */}
      <M.Infant x={822} y={1258} s={3.2} t={t} eyes={1} lookX={0.35} lookY={-0.35} glow={0.25} />
      <g transform="translate(790 1080) scale(-1 1) rotate(-50)">
        {/* His forearm out of the swaddling + palm (behind her finger) */}
        <path d="M 92 156 Q 88 100 82 48" stroke={INK} strokeWidth={56} fill="none" strokeLinecap="round" />
        <path d="M 92 156 Q 88 100 82 48" stroke={BABY} strokeWidth={46} fill="none" strokeLinecap="round" />
        <path d="M 104 150 Q 102 104 98 60" stroke={BABY_SH} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.5} filter={soft} />
        <ellipse cx={82} cy={22} rx={38} ry={44} fill={BABY} stroke={INK} strokeWidth={6} />
        {/* the swaddling cloth folded open where His arm comes out */}
        <path d="M 46 164 Q 66 128 94 134 Q 126 128 144 164 Q 120 182 94 177 Q 66 184 46 164 Z" fill="#F1E8D6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        {/* Mary's sleeve and maphorion */}
        <path d="M 360 -96 L 860 -150 L 860 270 L 360 176 Q 344 40 360 -96 Z" fill="#1F3A6A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 360 -96 Q 344 40 360 176" stroke="#D8A93A" strokeWidth={14} fill="none" />
        <path d="M 540 -200 L 920 -240 L 920 330 L 660 300 Q 570 60 540 -200 Z" fill="#7A1F2A" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d="M 540 -200 Q 570 60 660 300" stroke="#D8A93A" strokeWidth={11} fill="none" />
        <M.GoldStar x={720} y={30} r={22} />
        {/* her hand: one smooth silhouette (back of the hand + the fingers folded under), then the offered finger */}
        <path d={HAND} fill={MOM} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={FINGER} fill={MOM} />
        <path d={FINGER_EDGE} fill="none" stroke={INK} strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" />
        {/* soft form shading, clipped to the hand: shadow on the side away from the lamp, a warm highlight along the top */}
        <g clipPath={`url(#${id}h)`}>
          <path d="M -20 10 L 190 16 C 170 60 160 110 210 150 L 380 110 L 380 160 L -20 160 Z" fill={MOM_SH} opacity={0.55} filter={soft} />
          <path d="M 150 60 C 170 90 200 110 240 112" stroke={MOM_SH} strokeWidth={18} fill="none" opacity={0.35} filter={soft} />
          <path d="M 20 -12 L 190 -16 C 250 -22 320 -24 372 -20" stroke="#F6D6B4" strokeWidth={14} fill="none" opacity={0.6} filter={soft} />
          <ellipse cx={210} cy={30} rx={40} ry={28} fill="#F0CCA6" opacity={0.45} filter={soft} />
          {[[152, 72], [162, 102], [184, 128]].map(([x, y], i) => <circle key={i} cx={x + 8} cy={y - 4} r={9} fill={MOM_SH} opacity={0.35} filter={soft} />)}
        </g>
        {/* her slim thumb along the side */}
        <path d={THUMB} fill={MOM} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <g clipPath={`url(#${id}t)`}><path d="M 230 -32 C 270 -26 320 -22 352 -12" stroke={MOM_SH} strokeWidth={12} fill="none" opacity={0.5} filter={soft} /></g>
        <path d="M 226 -44 C 232 -50 248 -50 252 -44 C 248 -38 232 -38 226 -44 Z" fill="#F4DCD0" opacity={0.85} />
        {/* two faint knuckle creases in a soft skin tone (never dark ink lines) */}
        {[72, 130].map((x) => <path key={x} d={`M ${x} -9 Q ${x + 3} 0 ${x} 9`} stroke={MOM_SH} strokeWidth={2.4} fill="none" opacity={0.45} strokeLinecap="round" />)}
        {/* small almond nail at the fingertip */}
        <path d="M 6 -9 C 4 -3 4 3 6 9 C 16 12 28 11 34 7 C 37 2 37 -2 34 -7 C 28 -11 16 -12 6 -9 Z" fill="#F4DCD0" stroke="#C49A82" strokeWidth={1.6} />
        <path d="M 12 -5 Q 22 -7 30 -4" stroke="#FFFFFF" strokeWidth={2.2} fill="none" opacity={0.6} strokeLinecap="round" />
        {/* His tiny fingers closing over it, and His thumb */}
        {[60, 76, 92, 107].map((x, i) => babyFinger(x, i))}
        <path d={`M 114 42 Q ${130 - 6 * c} ${34 - 4 * c} ${thumbTip[0]} ${thumbTip[1]}`} stroke={INK} strokeWidth={22} fill="none" strokeLinecap="round" />
        <path d={`M 114 42 Q ${130 - 6 * c} ${34 - 4 * c} ${thumbTip[0]} ${thumbTip[1]}`} stroke={BABY} strokeWidth={16} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
export const S8b: React.FC<ShotProps> = ({t, T}) => {
  const curl = eio(p01(t, T.holding2 - 0.05, T.holding2 + 0.6));
  const id = uidOf();
  return (
    <Cam t={t} keys={[{t: T.were, x: 520, y: 1010, z: 1.04}, {t: T.finger, x: 530, y: 1006, z: 1.11, ease: 'sine'}, {t: T.loop, x: 534, y: 1004, z: 1.13, ease: 'sine'}]}>
      <defs><filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={16} /></filter></defs>
      <g filter={`url(#${id}b)`}>
        <CaveInterior t={t} glow={0.7} lamp={false} />
        <path d="M 600 300 Q 640 160 800 130 Q 960 120 1020 260 Q 1060 420 1010 620 Q 820 700 640 640 Q 580 480 600 300 Z" fill="#0E1638" />
        {Array.from({length: 18}).map((_, i) => <circle key={i} cx={660 + random(`bk${i}`) * 380} cy={220 + random(`bl${i}`) * 440} r={6 + random(`bm${i}`) * 10} fill="#E8EEFF" opacity={0.5 + 0.3 * Math.sin(t * 2 + i)} />)}
        <circle cx={160} cy={420} r={70} fill="#FFC870" opacity={0.75} />
      </g>
      <FingerGrip t={t} curl={curl} />
      <Shade lights={[{x: 520, y: 1180, r: 1000}]} dark={0.3} />
    </Cam>
  );
};
/* S8c (T.loop – 30 s): back to the frame-1 composition — the clean loop. */
export const S8c: React.FC<ShotProps> = ({t, T}) => {
  return (
    <Cam t={t} keys={[{t: T.loop, x: 548, y: 1080, z: 1.2}, {t: T.end, ...HOOK_CAM, ease: 'sine'}]}>
      <ExteriorWorld t={t} />
    </Cam>
  );
};
