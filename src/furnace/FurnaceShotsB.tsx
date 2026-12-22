/* SHOTS B of "The fire burned one thing": the guess and the proof (5.34 to 10.28 s), the king's words, the angel, and what
   the fire did not burn (27.54 to 43.5 s). Each shot is one component taking `t` (seconds of the whole video).

   From "They came out" on, the three are framed from the shoulders up (or their chests are hidden behind something that
   belongs there): what the fire did to the ropes is the last line's answer, and nobody may SEE it before S12. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {Look} from '../characters/Person';
import {LampRig, LampstandStyle} from '../engine/Lampstand';
import {frameExact, springLead, springMove} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {SceneWrapper} from '../engine/SceneWrapper';
import {KeyWord, Label, VerseCard} from '../engine/words/WordsKit';
import {V3} from '../engine/Stylized3DEnvironment';
import {Flame} from '../fx/pro/Elements';
import {Over} from '../joseph/JosephScenes';
import {Cam2} from '../daniel80/DanielArt';
import {CUT, T, wordsF} from './furnaceTimes';
import {ABEDNEGO, KING, MESHACH, OFFICIAL_A, OFFICIAL_B, OFFICIAL_C, SHADRACH} from './FurnaceCast';
import {Dura} from './FurnaceWorld';
import {DURA_AFTER, DURA_SMOKE, FStage, INK, P3, Tally, c01, drift, ease, fireRow, mix, scr, visemeAt} from './FurnaceArt';

type Shot = React.FC<{t: number}>;
type PP = {x: number; y: number; scale: number};
const never = (x: unknown) => x as never;
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** k over a shot that runs from a to b */
const over = (t: number, a: number, b: number) => c01((t - a) / (b - a));

/* the key word of the guess: the same place and size in H3 and H4 (it is still up at the cut, then struck through) */
const NOTHING_KW = {text: 'NOTHING?', at: T.nothing, x: 478, y: 1080, size: 132, motion: 'grow'} as const;   // ends left of YouTube's buttons (x 918 below mid-height)

/* a figure in the near foreground seen from BEHIND (an official's or a soldier's head and shoulders), out of focus.
   It is flat art over the picture (drawn after everyone), so it hides what is behind it the way a real shoulder would. */
const FgBack: React.FC<{look: Look; t: number; x: number; y: number; scale: number; seed: number; blur?: number; dim?: number; tilt?: number}> = ({look, t, x, y, scale, seed, blur = 6, dim = 0.32, tilt = 0}) => (
  <g style={{filter: `blur(${blur}px) brightness(${1 - dim})`}} transform={tilt ? `rotate(${tilt.toFixed(2)} ${x.toFixed(1)} ${y.toFixed(1)})` : undefined}>
    <LampstandStyle><LampRig look={look} back x={x} y={y} scale={scale} t={t} seed={seed} hideBelow shadow={false} autoPose={false} darts={false} life={never({groundShadow: false})} /></LampstandStyle>
  </g>
);

/* a flat (2D) insert: the handheld wrapper, one svg, a 2D camera. `top` = words over everything (not drifted). */
const Flat: React.FC<{t: number; seed: string; cam: {cx: number; cy: number; z: number; rot?: number}; light?: {color: string; angle: number; strength: number}; vignette?: number; grade?: 'neutral';
  children: React.ReactNode; top?: React.ReactNode}> = ({t, seed, cam, light, vignette = 0.18, grade = 'neutral', children, top}) => (
  <AbsoluteFill>
    <SceneWrapper t={t} seed={seed} grade={grade} particles={null} vignette={vignette} grain={0.03} light={light} background="#000">
      <AbsoluteFill><Over><Cam2 cx={cam.cx} cy={cam.cy} z={cam.z} rot={cam.rot ?? 0}>{children}</Cam2></Over></AbsoluteFill>
    </SceneWrapper>
    {top}
  </AbsoluteFill>
);

/* =====================================================================================================================
   H3 · 5.34 - 7.68 s · "You'd guess the fire burned nothing."  ·  NOTHING?
   Closer than WalkOut: Meshach, the youngest, just outside the mouth, shoulders up, calm, eyes on us. The fire of the
   mouth burns beside and behind him; low flames still stand in front of him below his shoulders, so his chest and arms
   (and what the fire did to the ropes) are not seen. A slow push. "NOTHING?" lands ON "nothing", under his chin.
   ===================================================================================================================== */
const MESH1: V3 = [-0.62, 0, 0.62];
const N1 = frameExact(0, [MESH1[0], 1.5, MESH1[2]], 2.0, 0.36 * 1920, 9, 2, 34, 520) as Cam3;
export const Nothing: Shot = ({t}) => {
  const k = ease(over(t, CUT.s4, CUT.s5)), cam = drift(N1, k, [0.03, 0, -0.2]);
  // a faint warmth comes into his face on "guess"; his eyes stay on us
  const people: P3[] = [
    {id: 'mesh', pos: MESH1, noShadow: true, draw: (p) => <LampRig {...p} look={MESHACH} t={t} seed={52} holy shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} blinks={false}
      acting={never([[-1, 'peaceful'], [T.guess, 'warm', 0.7]])} hands={{l: [-100, -214], r: [100, -214]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />},
    {id: 'low', pos: [MESH1[0] + 0.2, 0, 1.25], raw: true, draw: () => <g>{fireRow(cam, t, 1.25, {n: 15, spread: 2.6, w: 0.58, h: 1.44, seed: 'n1', sink: 0.13, tongues: 1, x: MESH1[0] + 0.2})}</g>},
  ];
  const top = (
    <g style={{mixBlendMode: 'screen'}} opacity={0.22}>
      <defs><radialGradient id="n1X" cx="75%" cy="45%"><stop offset="0" stopColor="#FFE9B0" stopOpacity={1} /><stop offset="1" stopColor="#FF9A30" stopOpacity={0} /></radialGradient></defs>
      <rect x={0} y={0} width={1080} height={1920} fill="url(#n1X)" />
    </g>);
  return (
    <>
      <FStage t={t} cam={cam} seed="f5" people={people} fire={{heat: 0.75, burst: 0.12}} fireLight={0.8} particles="embers" close top={top} set={<Dura t={t} heat={0.4} dais={false} statue={false} />} />
      <KeyWord {...NOTHING_KW} t={t} />
    </>
  );
};

/* =====================================================================================================================
   H4 · 7.68 - 10.28 s · "But it killed the soldiers who threw them in."  ·  THE PROOF
   Close and low on the brick apron at the foot of the mouth: two of the soldiers' bronze helmets (the same domed helmets
   with the knob the soldiers wore in H1), a dropped spear, a round wicker shield, scorched and cracked brick, thin smoke,
   embers; the mouth's fire at the top edge. No bodies (Dan 3:22). NOTHING? is struck through on "killed" and leaves;
   then one label: DANIEL 3:22.
   ===================================================================================================================== */
const BRONZE = '#B8833A', BRONZE_D = '#7A5222', BRONZE_L = '#E8C07A', SOOT = '#1E140E';
/** an upright helmet on its rim (local: rim centre at 0,0, about 280 wide and 230 tall at s = 1) */
const HelmetUp: React.FC<{x: number; y: number; s: number; rot?: number; scorch?: number}> = ({x, y, s, rot = 0, scorch = 0.6}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} strokeLinejoin="round">
    <defs><linearGradient id="huS" x1="0" y1="0" x2="1" y2="0.3"><stop offset="0" stopColor={SOOT} stopOpacity={0} /><stop offset="0.55" stopColor={SOOT} stopOpacity={0.15} /><stop offset="1" stopColor={SOOT} stopOpacity={0.85} /></linearGradient></defs>
    <ellipse cx={0} cy={14} rx={168} ry={30} fill="#000" opacity={0.35} style={{filter: 'blur(6px)'}} />
    {/* the bowl, a little pointed, with the knob */}
    <path d="M -140 0 C -144 -112 -70 -196 0 -206 C 70 -196 144 -112 140 0 Q 0 26 -140 0 Z" fill={BRONZE} stroke={INK} strokeWidth={7} />
    <path d="M 40 -200 C 112 -170 144 -100 140 0 Q 112 8 96 10 C 104 -80 86 -150 30 -196 Z" fill={BRONZE_D} opacity={0.65} />
    <path d="M -140 0 C -144 -112 -70 -196 0 -206 C 70 -196 144 -112 140 0 Q 0 26 -140 0 Z" fill="url(#huS)" opacity={scorch} />
    <path d="M -96 -120 Q -60 -176 -8 -194" fill="none" stroke={BRONZE_L} strokeWidth={10} strokeLinecap="round" />
    <path d="M -12 -204 L 0 -236 L 12 -204 Z" fill={BRONZE} stroke={INK} strokeWidth={5} />
    {/* the raised brow band, with rivets */}
    <path d="M -146 -8 Q 0 18 146 -8 L 142 22 Q 0 50 -142 22 Z" fill={BRONZE_D} stroke={INK} strokeWidth={6} />
    {[-110, -66, -22, 22, 66, 110].map((rx) => <circle key={rx} cx={rx} cy={10 + (1 - (rx / 146) ** 2) * 12} r={6} fill={BRONZE_L} stroke={INK} strokeWidth={2} />)}
  </g>
);
/** a helmet lying on its side, the open rim toward us and a little left (local: ground contact under the rim at 0,0) */
const HelmetSide: React.FC<{x: number; y: number; s: number; rot?: number; scorch?: number}> = ({x, y, s, rot = 0, scorch = 0.7}) => (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${rot} 120 0)`} strokeLinejoin="round">
    <defs>
      <linearGradient id="hsS" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={SOOT} stopOpacity={0.05} /><stop offset="0.5" stopColor={SOOT} stopOpacity={0.3} /><stop offset="1" stopColor={SOOT} stopOpacity={0.9} /></linearGradient>
      <radialGradient id="hsIn" cx="62%" cy="55%"><stop offset="0" stopColor="#120A06" /><stop offset="1" stopColor="#3A2414" /></radialGradient>
    </defs>
    <ellipse cx={100} cy={6} rx={170} ry={26} fill="#000" opacity={0.4} style={{filter: 'blur(7px)'}} />
    {/* the bowl lying on its side: from the rim (left) to the crown and its knob (right); as deep as 2/3 of its width */}
    <path d="M -10 -262 C 100 -282 196 -220 206 -134 C 212 -64 172 -8 118 -2 L 30 4 Z" fill={BRONZE} stroke={INK} strokeWidth={7} />
    <path d="M 100 -30 C 150 -36 196 -70 206 -134 C 212 -64 172 -8 118 -2 L 60 2 Z" fill={BRONZE_D} opacity={0.6} />
    <path d="M -10 -262 C 100 -282 196 -220 206 -134 C 212 -64 172 -8 118 -2 L 30 4 Z" fill="url(#hsS)" opacity={scorch} />
    <path d="M 120 -150 C 150 -120 170 -60 150 -30" fill="none" stroke={SOOT} strokeWidth={30} opacity={0.45} strokeLinecap="round" style={{filter: 'blur(4px)'}} />
    <path d="M 60 -244 Q 140 -246 182 -190" fill="none" stroke={BRONZE_L} strokeWidth={11} strokeLinecap="round" />
    <path d="M 205 -148 L 240 -136 L 206 -120 Z" fill={BRONZE} stroke={INK} strokeWidth={5} />
    {/* the brow band seen from the rim side (the right half of a ring), with rivets */}
    <path d="M 6 -262 C 74 -244 88 -28 40 2 L 12 0 C 52 -40 44 -228 -16 -258 Z" fill={BRONZE_D} stroke={INK} strokeWidth={6} />
    {[-224, -180, -134, -88, -44].map((ry, i) => <circle key={i} cx={56 + 14 * Math.sin(((ry + 262) / 264) * Math.PI)} cy={ry} r={6.5} fill={BRONZE_L} stroke={INK} strokeWidth={2} />)}
    {/* the open rim: its thickness, then the dark inside */}
    <ellipse cx={-4} cy={-129} rx={50} ry={134} transform="rotate(-9 -4 -129)" fill={BRONZE_D} stroke={INK} strokeWidth={7} />
    <ellipse cx={0} cy={-129} rx={36} ry={118} transform="rotate(-9 0 -129)" fill="url(#hsIn)" />
    <path d="M -18 -236 C -46 -180 -46 -80 -14 -22" fill="none" stroke={BRONZE_L} strokeWidth={6} opacity={0.8} strokeLinecap="round" />
  </g>
);
const Spear: React.FC<{a: [number, number]; b: [number, number]}> = ({a, b}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g transform={`translate(${a[0]} ${a[1]}) rotate(${ang})`} strokeLinejoin="round">
      <defs><linearGradient id="spW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#8A5E38" /><stop offset="0.45" stopColor="#7A5030" /><stop offset="0.8" stopColor="#2E1C10" /><stop offset="1" stopColor="#1E120A" /></linearGradient></defs>
      <path d={`M 0 -15 L ${L - 170} -9 L ${L - 170} 9 L 0 15 Z`} fill="url(#spW)" stroke={INK} strokeWidth={6} />
      <path d={`M 20 -10 L ${L - 200} -5`} stroke="#A87A4E" strokeWidth={4} opacity={0.6} />
      {/* the bronze butt-spike and the leaf-shaped head on its socket */}
      <path d="M 0 -15 L -34 -8 L -40 0 L -34 8 L 0 15 Z" fill={BRONZE_D} stroke={INK} strokeWidth={5} />
      <path d={`M ${L - 176} -12 L ${L - 120} -10 L ${L - 120} 10 L ${L - 176} 12 Z`} fill={BRONZE_D} stroke={INK} strokeWidth={5} />
      <path d={`M ${L - 124} 0 C ${L - 90} -34 ${L - 30} -30 ${L} 0 C ${L - 30} 30 ${L - 90} 34 ${L - 124} 0 Z`} fill={BRONZE} stroke={INK} strokeWidth={6} />
      <path d={`M ${L - 118} 0 L ${L - 8} 0`} stroke={BRONZE_L} strokeWidth={5} />
      <path d={`M ${L - 110} -6 C ${L - 80} -22 ${L - 40} -20 ${L - 14} -4`} fill="none" stroke={SOOT} strokeWidth={10} opacity={0.4} />
    </g>
  );
};
const Shield: React.FC<{x: number; y: number}> = ({x, y}) => (
  <g transform={`translate(${x} ${y})`}>
    <defs><radialGradient id="shS" cx="70%" cy="0%" r="90%"><stop offset="0" stopColor={SOOT} stopOpacity={0.85} /><stop offset="0.6" stopColor={SOOT} stopOpacity={0.25} /><stop offset="1" stopColor={SOOT} stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={20} cy={24} rx={270} ry={84} fill="#000" opacity={0.35} style={{filter: 'blur(8px)'}} />
    <ellipse cx={0} cy={16} rx={262} ry={96} fill="#4A3018" stroke={INK} strokeWidth={7} />
    <ellipse cx={0} cy={0} rx={262} ry={96} fill="#A07A44" stroke={INK} strokeWidth={7} />
    {[0.86, 0.72, 0.58, 0.44].map((r, i) => <ellipse key={i} cx={0} cy={0} rx={262 * r} ry={96 * r} fill="none" stroke="#7A5A30" strokeWidth={5} />)}
    {Array.from({length: 24}, (_, i) => { const a = (i / 24) * Math.PI * 2; return <path key={i} d={`M ${(Math.cos(a) * 262 * 0.44).toFixed(1)} ${(Math.sin(a) * 96 * 0.44).toFixed(1)} L ${(Math.cos(a) * 262 * 0.95).toFixed(1)} ${(Math.sin(a) * 96 * 0.95).toFixed(1)}`} stroke="#8A6636" strokeWidth={3} opacity={0.7} />; })}
    <ellipse cx={0} cy={0} rx={262} ry={96} fill="none" stroke={BRONZE_D} strokeWidth={14} />
    <ellipse cx={0} cy={0} rx={262} ry={96} fill="none" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={-6} rx={58} ry={24} fill={BRONZE} stroke={INK} strokeWidth={5} />
    <ellipse cx={-14} cy={-12} rx={24} ry={8} fill={BRONZE_L} opacity={0.8} />
    <ellipse cx={0} cy={0} rx={262} ry={96} fill="url(#shS)" />
  </g>
);
/** the brick apron in a low view: rows that widen toward us, joints that run to one far point; scorched near the mouth */
const APRON = {sill: 330, vpy: -1100};
const Apron: React.FC = () => {
  const rows: number[] = []; for (let i = 0; i < 26; i++) rows.push(APRON.sill + 26 * i + 3.4 * i * i);
  const xs = (X: number, y: number) => 540 + X * 92 * ((y - APRON.vpy) / (APRON.sill - APRON.vpy));
  const joints: React.ReactNode[] = [];
  for (let i = 0; i < rows.length - 1; i++) for (let X = -16; X <= 16; X++) {
    const Xo = X + (i % 2) * 0.5, a = rows[i], b = rows[i + 1];
    joints.push(<path key={`${i}_${X}`} d={`M ${xs(Xo, a).toFixed(1)} ${a.toFixed(1)} L ${xs(Xo, b).toFixed(1)} ${b.toFixed(1)}`} />);
  }
  const tone = (i: number) => (hash(i * 3.1) - 0.5) * 0.12;
  return (
    <g>
      <defs>
        <linearGradient id="apF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4A423C" /><stop offset="0.35" stopColor="#857C74" /><stop offset="1" stopColor="#AAA196" /></linearGradient>{/* ash-grey scorched paving (it was tan: the whole video sat in orange-brown) */}
        <radialGradient id="apSc" cx="50%" cy="0%" r="70%"><stop offset="0" stopColor={SOOT} stopOpacity={0.85} /><stop offset="0.55" stopColor={SOOT} stopOpacity={0.4} /><stop offset="1" stopColor={SOOT} stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-300} y={APRON.sill} width={1680} height={2400} fill="url(#apF)" />
      {/* brick-to-brick tone (a few bricks lighter or darker) */}
      {rows.slice(0, -1).map((a, i) => Array.from({length: 12}, (_, j) => { const X = -6 + j + (i % 2) * 0.5, b = rows[i + 1], o = tone(i * 17 + j);
        return <path key={`${i}t${j}`} d={`M ${xs(X, a)} ${a} L ${xs(X + 1, a)} ${a} L ${xs(X + 1, b)} ${b} L ${xs(X, b)} ${b} Z`} fill={o > 0 ? '#FFE0B8' : '#2A1A10'} opacity={Math.abs(o)} />; }))}
      <g stroke="#4A2E1A" strokeWidth={4} opacity={0.55}>{rows.map((y, i) => <path key={i} d={`M -300 ${y.toFixed(1)} H 1380`} />)}{joints}</g>
      <ellipse cx={540} cy={APRON.sill} rx={1100} ry={900} fill="url(#apSc)" />
      {/* soot blown out of the mouth, in tongues */}
      {[[-1, 0.9], [-0.4, 1.3], [0.3, 1.1], [0.95, 0.8]].map(([u, l], i) => <path key={i} d={`M ${540 + u * 300} ${APRON.sill} Q ${540 + u * 420} ${APRON.sill + 260 * l} ${540 + u * 520} ${APRON.sill + 520 * l} Q ${540 + u * 380} ${APRON.sill + 300 * l} ${540 + u * 230} ${APRON.sill} Z`} fill={SOOT} opacity={0.35} style={{filter: 'blur(10px)'}} />)}
      {/* cracks the heat opened in the brick */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {['M 300 560 L 330 600 L 322 646 L 356 690', 'M 120 1260 L 180 1290 L 196 1346 L 262 1376', 'M 840 1200 L 800 1262 L 826 1320 L 790 1392'].map((d, i) => (
          <g key={i} opacity={0.55}><path d={d} stroke="#E8B080" strokeWidth={3} opacity={0.4} transform="translate(2 2)" /><path d={d} stroke="#2A160C" strokeWidth={4} /></g>
        ))}
      </g>
    </g>
  );
};
/** the foot of the furnace at the top edge: brick wall at the sides, the mouth's sill, the fire beyond it */
const MouthTop: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs><linearGradient id="mtG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFF4C8" /><stop offset="0.35" stopColor="#FFC24A" /><stop offset="1" stopColor="#E8641E" /></linearGradient></defs>
    <rect x={-300} y={-500} width={1680} height={APRON.sill + 500} fill="#7A4428" />
    <g stroke="#4A2614" strokeWidth={5} opacity={0.6}>{Array.from({length: 7}, (_, i) => <path key={i} d={`M -300 ${APRON.sill - 70 * (i + 1)} H 1380`} />)}</g>
    <path d={`M 150 ${APRON.sill} L 150 -500 L 930 -500 L 930 ${APRON.sill} Z`} fill="url(#mtG)" />
    {[0, 1, 2, 3, 4].map((i) => <Flame key={i} t={t + i * 1.3} x={210 + i * 165} y={APRON.sill + 10} w={240} h={420 + 90 * (i % 2)} tongues={3} glow={false} noBase soft={2} palette={i % 2 ? 'fire' : 'holy'} seed={`kf${i}`} />)}
    {/* the sill: a darker course of brick, its edge lit by the fire */}
    <rect x={150} y={APRON.sill - 18} width={780} height={30} fill="#4A2A18" stroke={INK} strokeWidth={5} />
    <path d={`M 150 ${APRON.sill - 18} H 930`} stroke="#FFC060" strokeWidth={5} opacity={0.8} />
    <rect x={130} y={-500} width={30} height={APRON.sill + 500} fill="#5A3020" stroke={INK} strokeWidth={5} />
    <rect x={920} y={-500} width={30} height={APRON.sill + 500} fill="#5A3020" stroke={INK} strokeWidth={5} />
  </g>
);
const Fumes: React.FC<{t: number; x: number; y: number; seed: number; h?: number; w?: number; o?: number}> = ({t, x, y, seed, h = 620, w = 1, o = 0.4}) => (
  <g style={{filter: 'blur(9px)'}}>
    {Array.from({length: 9}, (_, i) => {
      const age = (t * 0.42 + i / 9 + hash(seed + i) * 0.05) % 1, r = (18 + age * 80) * w;
      const px = x + Math.sin(age * 5 + seed + i) * 30 * w + age * 70 * w, py = y - age * h;
      return <ellipse key={i} cx={px} cy={py} rx={r} ry={r * 0.8} fill="#6E6460" opacity={o * (1 - age) * c01(age * 6)} />;
    })}
  </g>
);
const Embers: React.FC<{t: number; n?: number}> = ({t, n = 22}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const age = (t * (0.3 + hash(i) * 0.25) + hash(i * 7)) % 1, x0 = 80 + hash(i * 3) * 920;
      const x = x0 + Math.sin(age * 6 + i) * 40 + age * 50, y = 1500 - age * 1250, r = 3 + hash(i * 5) * 5, fl = 0.6 + 0.4 * Math.sin(t * 13 + i * 2);
      return <g key={i} opacity={(1 - age) * c01(age * 8) * fl}><circle cx={x} cy={y} r={r * 2.6} fill="#FF8A2A" opacity={0.3} /><circle cx={x} cy={y} r={r} fill="#FFD27A" /></g>;
    })}
    {/* a few still glowing on the brick */}
    {[[410, 900], [660, 1010], [300, 760], [880, 860], [520, 1180], [180, 1420]].map(([x, y], i) => { const g = 0.5 + 0.5 * Math.sin(t * (3 + i) + i); return <circle key={`g${i}`} cx={x} cy={y} r={5 + 2 * g} fill="#FFB040" opacity={0.5 + 0.4 * g} />; })}
  </g>
);
export const KilledSoldiers: Shot = ({t}) => {
  const k = ease(over(t, CUT.s5, CUT.s6));
  const cam = {cx: mix(500, 585, k), cy: mix(900, 870, k), z: mix(1.04, 1.1, k), rot: mix(-1.2, 0.4, k)};
  // the near helmet has just come down: it rocks to rest in the first half second
  const tau = Math.max(0, t - CUT.s5), rock = 7 * Math.exp(-tau * 7.5) * Math.cos(tau * 2 * Math.PI * 2.4);
  return (
    <Flat t={t} seed="f6" cam={cam} light={{color: '#FFB060', angle: 90, strength: 0.5}} vignette={0.2}
      top={<>
        <KeyWord {...NOTHING_KW} strikeAt={T.killed} until={T.soldiers + 0.3} t={t} />
        <Label text="DANIEL 3:22" at={T.soldiers + 0.35} until={CUT.s6} x={540} y={430} anchor="middle" size={60} t={t} />
      </>}>
      <MouthTop t={t} />
      <Apron />
      <Shield x={150} y={1060} />
      <Fumes t={t} x={230} y={1010} seed={3} h={480} w={0.8} o={0.3} />
      <Spear a={[40, 1640]} b={[905, 700]} />
      <HelmetUp x={830} y={640} s={0.92} rot={-6} scorch={0.85} />
      <Fumes t={t + 1.3} x={800} y={470} seed={7} h={420} w={0.7} o={0.32} />
      <HelmetSide x={420} y={990} s={1.55} rot={rock} scorch={0.9} />
      <Fumes t={t + 0.6} x={420} y={830} seed={11} h={640} w={1.0} o={0.42} />
      {/* the fire's light falling on the near side of everything */}
      <g style={{mixBlendMode: 'screen'}}><defs><radialGradient id="ksL" cx="50%" cy="0%" r="80%"><stop offset="0" stopColor="#FFB050" stopOpacity={0.4} /><stop offset="1" stopColor="#FF7A20" stopOpacity={0} /></radialGradient></defs>
        <rect x={-300} y={APRON.sill - 40} width={1680} height={1400} fill="url(#ksL)" /></g>
      <Embers t={t} />
    </Flat>
  );
};

/* =====================================================================================================================
   S9a · 27.54 - 29.70 s · the king: "Didn't we throw in three?"
   Under the awning, the king on his feet (he has just jumped up), turned to two counsellors who stand behind him in depth.
   His arm points straight out toward the furnace (off the frame on the lens side); his other hand asks, palm up. He speaks
   (his mouth moves on his own words). The counsellors look from him to the fire; the far one nods (Dan 3:24 "True, O king").
   ===================================================================================================================== */
const KING_AT: V3 = [0.75, 0.8, 16.4];
/* (pass 2) BOTH counsellors are seen, one behind each of the king's shoulders, whole faces: before, the grey one was cut by
   the frame edge and the one in the cream cap was off the picture altogether, so when his teal sleeves checked the robe
   at the end nobody had met him. They are the two who examine the three afterwards. Wider (4.2 m, then 3.95). */
const CA: V3 = [-0.1, 0.8, 17.1], CB: V3 = [1.55, 0.8, 17.6];
const Q1 = frameExact(0, [KING_AT[0], 2.3, KING_AT[2]], 4.2, 760, 178, -4, 34, 500) as Cam3;
const Q2 = frameExact(0, [KING_AT[0], 2.3, KING_AT[2]], 3.95, 750, 180, -4, 34, 505) as Cam3;
export const ThreeQ: Shot = ({t}) => {
  // a short push that lands on "three"
  const cam = drift(springMove(t, T.three2 - springLead(0.7), Q1, Q2, 0.7), ease(over(t, CUT.s14, CUT.s15)), [0.04, 0, 0.1]);
  const pt = ease((t - (CUT.s14 + 0.02)) / 0.32), beat = Math.exp(-Math.max(0, t - T.three2) * 6) * (t >= T.three2 - 0.08 ? 1 : 0) * c01((t - T.three2 + 0.08) / 0.08);
  const ask = ease((t - (T.throwIn - 0.2)) / 0.3);
  const fire = ease((t - (T.throwIn + 0.15)) / 0.35);              // the counsellors' eyes go from the king to the fire
  const nod = t > T.three2 + 0.35 ? Math.sin(c01((t - (T.three2 + 0.35)) / 0.5) * Math.PI) : 0;
  const people: P3[] = [
    {id: 'cb', pos: CB, shade: true, draw: (p) => <LampRig {...p} look={OFFICIAL_B} t={t + 1.3} seed={82} shadow={false} autoPose={false} darts={false}
      acting={never([[-1, 'concern'], [T.three2 + 0.3, 'solemn', 0.4]])} turn={mix(-0.38, 0.05, fire)} lookX={mix(0.7, 0.15, fire)} pitch={0.22 * nod} headOffset={[0, 14 * nod]}
      hands={{l: [-104, -220], r: [mix(104, 146, nod > 0 ? 1 : 0), mix(-218, -322, c01((t - (T.three2 + 0.3)) / 0.3))]}} handShape={never({l: 'relaxed', r: t > T.three2 + 0.3 ? 'palmUp' : 'relaxed'})} />},   // "Certainly, O king" (Dan 3:24): a nod and an open hand, on the side toward the king (never at the frame edge)
    {id: 'ca', pos: CA, shade: true, draw: (p) => <LampRig {...p} look={OFFICIAL_A} t={t + 2.1} seed={81} shadow={false} autoPose={false} darts={false}
      acting={never([[-1, 'shock'], [T.three2 + 0.2, 'concern', 0.5]])} turn={mix(0.3, -0.12, fire)} lookX={mix(-0.6, -0.25, fire)}
      hands={{r: [108, -222], l: [-106, -222]}} handShape={never({r: 'relaxed', l: 'relaxed'})} />},   // (pass 2) his hands stay down: the raised palm was cut by the frame edge, and a hand at his chest tangled with the king's asking hand
    {id: 'king', pos: KING_AT, shade: true, draw: (p) => <LampRig {...p} look={KING} t={t} seed={71} shadow={false} autoPose={false} darts={false} life={{blink: 0}} blinks={false}
      acting={never([[-1, 'shock'], [T.three2 - 0.1, 'shock', 0.2]])} turn={0.36} lookX={0.62} headOffset={[0, -6 * beat]}
      viseme={visemeAt(t, T.didnt, T.three2 + 0.45)}
      hands={{l: [-108, -224 - 6 * pt], r: [mix(106, 150, ask), mix(-222, -335 - 8 * beat, ask)]}}
      handShape={never({l: 'fist', r: ask > 0.4 ? 'palmUp' : 'relaxed'})} />},   // (pass 2) he ASKS with one open hand, the other a fist at his side: the hand that pointed at the fire pointed at the lens, a lone finger in front of his counsellor
  ];
  return (
    <>
      <FStage t={t} cam={cam} preset={DURA_SMOKE} seed="f14" people={people} fireLight={0.55} grade="neutral" set={<Dura t={t} heat={0.9} statue={false} />} />
      <KeyWord text="3?" at={T.three2} until={CUT.s15} x={850} y={420} size={210} t={t} />
    </>
  );
};

/* =====================================================================================================================
   S10 · 34.60 - 37.64 s · "The king said their God had sent an angel."
   The king close and a little from below, lit warm from the front by the fire he is looking into. His pride gone: awe,
   then humility; his hand comes to his chest. His mouth stays shut (this is narration). Below: Daniel 3:28, the words
   lighting as the narrator says them.
   ===================================================================================================================== */
const K10_EYES: V3 = [KING_AT[0], 2.3, KING_AT[2]];
const A1 = frameExact(0, K10_EYES, 2.45, 0.27 * 1920, 176, -9, 34, 540) as Cam3;
const A2 = frameExact(0, K10_EYES, 2.25, 0.265 * 1920, 178, -9, 34, 540) as Cam3;
const V328 = 'Blessed be the God of Shadrach, Meshach, and Abednego, who has sent his angel and delivered his servants.';
export const Angel: Shot = ({t}) => {
  const k = ease(over(t, CUT.s17, CUT.s18)), cam = mixCam2(A1, A2, k);
  const chest = ease((t - (T.god3 - 0.25)) / 0.7), bow = ease((t - (T.angel - 0.2)) / 0.6);
  const people: P3[] = [
    {id: 'king', pos: KING_AT, shade: true, draw: (p) => <LampRig {...p} look={KING} t={t} seed={71} shadow={false} autoPose={false} darts={false} life={{blink: 0}} blinks={false}
      acting={never([[-1, 'awe', 0.6], [T.sent - 0.1, 'solemn']])} lookY={mix(-0.18, 0.55, bow)} pitch={mix(-0.03, 0.16, bow)} lookX={-0.05}
      hands={{l: [-104, -222], r: [108, -224]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />},   // his eyes lower (open, never shut for seconds); the hand that came to his chest was hidden under the verse card
  ];
  return (
    <>
      <FStage t={t} cam={cam} preset={DURA_SMOKE} seed="f17" people={people} fireLight={1} close set={<Dura t={t} heat={0.7} statue={false} />} />
      <VerseCard refText="DANIEL 3:28" text={V328} words={wordsF} from={T.god3 - 0.05} to={T.angel + 0.6} at={CUT.s17 + 0.12} until={CUT.s18} y={0.62 * 1920} note="WORLD ENGLISH BIBLE" t={t} />
    </>
  );
};
const mixCam2 = (a: Cam3, b: Cam3, k: number): Cam3 => ({pos: [0, 1, 2].map((i) => mix(a.pos[i], b.pos[i], k)) as V3, target: [0, 1, 2].map((i) => mix(a.target[i], b.target[i], k)) as V3, fov: mix(a.fov, b.fov, k)});

/* =====================================================================================================================
   S11a · 37.64 - 38.81 s · "They came out."  ·  Afterwards: the fire in the mouth low, a cool clear late afternoon. The three
   stand before the mouth; officials and a soldier crowd in to look at them (Dan 3:27). Filmed over their shoulders: the
   three between them, seen from the shoulders up only. The officials lean in.
   ===================================================================================================================== */
const THREE5: {look: Look; pos: V3; seed: number; face: string}[] = [
  {look: MESHACH, pos: [-0.62, 0, 0.72], seed: 52, face: 'peaceful'}, {look: SHADRACH, pos: [0.02, 0, 1.0], seed: 51, face: 'solemn'}, {look: ABEDNEGO, pos: [0.66, 0, 0.68], seed: 53, face: 'peaceful'},
];
const C5 = frameExact(0, [0.02, 1.5, 0.85], 3.75, 585, 0, 3, 34, 540) as Cam3;   // (pass 2) was 3.3: three heads did not fit, Abednego's face was half behind Shadrach
export const CameOut: Shot = ({t}) => {
  const k = ease(over(t, CUT.s18, CUT.s19)), cam = drift(C5, k, [0, 0, -0.18]), lean = ease((t - CUT.s18) / 0.9);
  const people: P3[] = THREE5.map((m, i) => ({id: `m${i}`, pos: m.pos, noShadow: true, draw: (p: PP) => <LampRig {...p} look={m.look} t={t + i} seed={m.seed} holy shadow={false} autoPose={false} darts={false} weight={false}
    acting={never([[-1, m.face]])} lookX={[0.25, 0, -0.25][i]} hands={{l: [-100, -214], r: [100, -214]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />}));
  const fg = (
    <g>
      <FgBack look={OFFICIAL_C} t={t} x={560} y={1480 + 600 * 2.2 - 24 * lean} scale={2.2} seed={63} blur={5} />
      <FgBack look={OFFICIAL_A} t={t + 0.7} x={70 + 40 * lean} y={1350 + 600 * 2.35} scale={2.35} seed={81} tilt={4 * lean} />
      <FgBack look={OFFICIAL_B} t={t + 1.4} x={1030 - 40 * lean} y={1340 + 600 * 2.35} scale={2.35} seed={82} tilt={-4 * lean} />
    </g>
  );
  return <FStage t={t} cam={cam} preset={DURA_AFTER} seed="f18" people={people} fire={{heat: 0.25, noLick: true}} fireLight={0.2} particles={null} over={fg} set={<Dura t={t} heat={0.3} smoke={false} dais={false} statue={false} />} />;
};

/* =====================================================================================================================
   S11b · 38.81 - 40.23 s · "Hair not singed."  ·  (pass 2, owner: "make it clear on whose hair and clothes they are
   checking ... and match it with someone") SHADRACH HIMSELF, the real figure, face to us: an official's hand (the gold
   sleeve and dark-red cuff of the grey-bearded counsellor we met beside the king) comes in from the right edge and
   lifts a lock of his hair out to the side, against the sky. Shadrach's eyes go up to it. The other counsellor's back
   (cream cap, teal shoulders), out of focus at the bottom, hides his chest. The tally runs top left.
   (Before: a drawn profile of a head nobody had seen, with a gold-and-red band, while Shadrach's band was red.)
   ===================================================================================================================== */
/** a tapered strand along a 4-point path (Catmull-Rom); `line` = only its centre line */
const strand = (pts: [number, number][], w0: number, w1: number, line = false) => {
  const N = 18, P: [number, number][] = [];
  const at = (k: number): [number, number] => {
    const seg = Math.min(pts.length - 2, Math.floor(k * (pts.length - 1))), u = k * (pts.length - 1) - seg;
    const p0 = pts[Math.max(0, seg - 1)], p1 = pts[seg], p2 = pts[seg + 1], p3 = pts[Math.min(pts.length - 1, seg + 2)];
    const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
    return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])];
  };
  for (let i = 0; i <= N; i++) P.push(at(i / N));
  if (line) return P.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const L: string[] = [], R: string[] = [];
  P.forEach((p, i) => {
    const q = P[Math.min(N, i + 1)], o = P[Math.max(0, i - 1)], dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = mix(w0, w1, i / N) / 2;
    L.push(`${(p[0] - (dy / l) * w).toFixed(1)} ${(p[1] + (dx / l) * w).toFixed(1)}`); R.unshift(`${(p[0] + (dy / l) * w).toFixed(1)} ${(p[1] - (dx / l) * w).toFixed(1)}`);
  });
  return `M ${L.join(' L ')} L ${R.join(' L ')} Z`;
};
const HAIR_S = '#2A1C12';
/** the official's hand, its back toward us, thumb and first finger pinching; local: the pinch at (0, 0), the hand and the
    forearm going UP from it (turn it with `rot`). ONE piece of skin (owner, real hands): the outline runs round the whole
    hand once, the lines between the fingers are a dark skin tone, the fingers differ in length, there is a shadow side
    and three soft knuckles. */
const PinchHand: React.FC<{x: number; y: number; rot: number; s?: number; skin: string; skinD: string; sleeve: string; sleeveD: string; cuff: string}> = ({x, y, rot, s = 1, skin, skinD, sleeve, sleeveD, cuff}) => {
  const curled: [number, number, number][] = [[8, -46, 52], [44, -60, 46], [76, -80, 36]];
  const BACK = 'M -64 -262 C -82 -200 -72 -120 -50 -60 C -20 -40 60 -50 96 -92 C 104 -150 96 -220 84 -262 Z';
  const INDEX = 'M -46 -78 C -36 -50 -18 -22 -2 -2 C 8 10 24 4 24 -8 C 10 -34 -4 -66 -12 -92 Z';
  const THUMB = 'M -64 -220 C -96 -160 -76 -70 -30 -18 C -16 -4 2 -12 -4 -26 C -36 -76 -46 -150 -30 -206 Z';
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${s})`} strokeLinejoin="round" strokeLinecap="round">
      {/* the wide sleeve, from off the frame edge, and its border */}
      <path d="M -96 -300 C -118 -520 -160 -900 -190 -1500 L 230 -1500 C 190 -900 140 -520 104 -300 Z" fill={sleeve} stroke={INK} strokeWidth={9} />
      <path d="M 40 -310 C 60 -600 100 -900 130 -1500 L 230 -1500 C 190 -900 140 -520 104 -300 Z" fill={sleeveD} opacity={0.7} />
      <path d="M -40 -330 C -50 -520 -70 -800 -84 -1100" fill="none" stroke={sleeveD} strokeWidth={9} opacity={0.55} />
      <path d="M -102 -304 L 110 -304 L 114 -256 L -106 -256 Z" fill={cuff} stroke={INK} strokeWidth={8} />
      {/* the whole hand's outline, once */}
      <g fill={INK} stroke={INK} strokeWidth={10}>
        {curled.map(([fx, fy, l], i) => <rect key={i} x={fx - 17} y={fy - 4} width={34} height={l} rx={16} />)}
        <path d={BACK} /><path d={INDEX} /><path d={THUMB} />
      </g>
      {/* the three curled fingers behind the back of the hand, the lines between them in skin tone */}
      {curled.map(([fx, fy, l], i) => <rect key={i} x={fx - 17} y={fy - 4} width={34} height={l} rx={16} fill={skin} stroke={skinD} strokeWidth={3.5} />)}
      {/* the back of the hand, its shadow side, the knuckles */}
      <path d={BACK} fill={skin} />
      {[[2, -62], [38, -70], [70, -88]].map(([kx, ky], i) => <path key={i} d={`M ${kx - 9} ${ky} q 9 -8 18 0`} fill="none" stroke={skinD} strokeWidth={4} opacity={0.75} />)}
      {/* the first finger bent down to the pinch, and the thumb meeting it */}
      <path d={INDEX} fill={skin} stroke={skinD} strokeWidth={3.5} />
      <path d="M -30 -62 C -24 -52 -18 -44 -12 -38" fill="none" stroke={skinD} strokeWidth={3.5} opacity={0.7} />
      <path d={THUMB} fill={skin} stroke={skinD} strokeWidth={3.5} />
      <path d="M -24 -40 C -20 -30 -12 -22 -6 -18" stroke={skinD} strokeWidth={4} fill="none" opacity={0.6} />
    </g>
  );
};
const SH9: V3 = [-0.4, 0, 4.9];
/* he stands LEFT of centre so the hand and the lifted lock are whole, in clear sky, at the right */
const HA9 = frameExact(0, [SH9[0], 1.5, SH9[2]], 2.5, 768, 135, 2, 34, 430) as Cam3;
const HB9 = frameExact(0, [SH9[0], 1.5, SH9[2]], 2.38, 768, 135, 2, 34, 426) as Cam3;
/** where things are on Shadrach in the hair shot (rig units, (0, 0) at his feet; set on full-size stills): where the lock
    grows (above the band, at the side), where the fingers first take it, where they hold it out; the hand's turn and size */
const HAIR9 = {root: [78, -712], lie: [130, -672], up: [190, -750], rot: 100, hand: 0.36, fgX: 330, fgEyes: 1650};
/** a point a hair nearer the camera than `p` (so a drawing sorts in front of the person standing there) */
const nearer = (cam: Cam3, p: V3, d = 0.03): V3 => { const v = [cam.pos[0] - p[0], cam.pos[1] - p[1], cam.pos[2] - p[2]], l = Math.hypot(v[0], v[1], v[2]) || 1; return [p[0] + (v[0] / l) * d, p[1], p[2] + (v[2] / l) * d]; };
export const Hair: Shot = ({t}) => {
  const k = ease(over(t, CUT.s19, CUT.s20)), cam = mixCam2(HA9, HB9, k);
  // the lock is taken at the side of his head on "hair", drawn out and up, and turned in the fingers on "singed"
  const lift = ease((t - (CUT.s19 + 0.04)) / 0.46), roll = Math.sin(c01((t - T.singed + 0.15) / 0.7) * Math.PI) * 3;
  const root: [number, number] = [HAIR9.root[0], HAIR9.root[1]];
  const pinch: [number, number] = [mix(HAIR9.lie[0], HAIR9.up[0], lift) + roll, mix(HAIR9.lie[1], HAIR9.up[1], lift) - roll * 0.4];
  const ctl: [number, number] = [mix(root[0] + 14, root[0] + 40, lift), mix(root[1] + 10, root[1] - 30, lift)];
  const tip: [number, number] = [pinch[0] + mix(10, 26, lift) + roll * 0.5, pinch[1] + mix(14, -16, lift)];
  const lock = strand([root, ctl, pinch, tip], 26, 9);
  const shine = 0.55 + 0.25 * Math.sin(t * 3.1);
  const people: P3[] = [
    {id: 'shad', pos: SH9, noShadow: true, draw: (p) => (
      <LampRig {...p} look={SHADRACH} t={t} seed={51} holy shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} blinks={false}
        acting={never([[-1, 'peaceful'], [T.singed - 0.12, 'warm', 0.6]])} lookX={0.62 * lift} lookY={-0.5 * lift} turn={0.1 * lift}
        hands={{l: [-100, -214], r: [100, -214]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />)},
    /* the lifted lock and the official's hand: their own item, NOT inside the man's light wrapper (a drawing that runs
       far off the frame inside it flooded the whole picture orange) */
    {id: 'lock', pos: nearer(cam, SH9), raw: true, draw: (p) => (
      <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.scale.toFixed(4)})`}>
        <path d={lock} fill={HAIR_S} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
        <ellipse cx={root[0] + 4} cy={root[1] + 2} rx={17} ry={15} fill={HAIR_S} />{/* the lock grows out of the hair: no outline across its root */}
        {Array.from({length: 5}, (_, i) => { const o = (i - 2) / 2;
          return <path key={i} d={strand([[root[0] + o * 8, root[1] + Math.abs(o) * 2], [ctl[0] + o * 6, ctl[1]], [pinch[0] + o * 2, pinch[1]], [tip[0] + o * 7, tip[1] + Math.abs(o) * 2]], 0, 0, true)}
            fill="none" stroke={i % 2 === 1 ? '#8A96A6' : '#5A4434'} strokeWidth={i % 2 === 1 ? 1.8 : 1.3} opacity={i % 2 === 1 ? shine : 0.85} strokeLinecap="round" />; })}
        {/* the free end past the fingers: the hairs fan out, whole and clean */}
        {Array.from({length: 5}, (_, i) => { const o = (i - 2) / 2, fan = 9 * o; return <path key={`e${i}`} d={`M ${tip[0] + fan * 0.4 - 4} ${tip[1] + 3} Q ${tip[0] + fan * 0.9 + 4} ${tip[1] - 3 + fan * 0.2} ${tip[0] + fan * 1.2 + 12} ${tip[1] - 8 + fan * 0.8}`} fill="none" stroke={HAIR_S} strokeWidth={3.2 - Math.abs(o) * 1.2} strokeLinecap="round" />; })}
        <PinchHand x={pinch[0]} y={pinch[1]} rot={HAIR9.rot} s={HAIR9.hand} skin={OFFICIAL_A.skin ?? '#C49468'} skinD={OFFICIAL_A.skinShade ?? '#A4764C'} sleeve="#B8862E" sleeveD="#94681E" cuff="#6A2E2A" />
      </g>)},
  ];
  return (
    <>
      <FStage t={t} cam={cam} preset={DURA_AFTER} seed="f19" people={people} particles={null} close
        over={<FgBack look={OFFICIAL_B} t={t} x={HAIR9.fgX} y={HAIR9.fgEyes + 600 * 2.2} scale={2.2} seed={82} blur={6} />} set={<Dura t={t} heat={0.3} smoke={false} dais={false} statue={false} palms={false} />} />
      <Tally t={t} />
    </>
  );
};

/* =====================================================================================================================
   S11c · 40.23 - 41.87 s · "Clothes not burned."  ·  (pass 2) ABEDNEGO HIMSELF, then HIS robe: the shot begins on his
   face (he looks down at the man at his feet) and the camera goes straight down his wine-red robe to its hem, where the
   second counsellor's two hands (the teal sleeves and gold cuffs of the man in the cream cap, who kneels in front of
   him) take the hem and turn it up: the inside of the cloth is as clean as the outside. One move, never a whip: it
   lands by "not", and the turn of the hem lands ON "burned".
   (Before: a hem hanging in the sky like a curtain, held by the sleeves of a man the video had never shown.)
   ===================================================================================================================== */
const GOLD_B = '#D8A83A';
/** a hand holding the hem from below, the BACK of the hand toward us: the fingers go up behind the cloth (the caller clips
    this layer at the hem's edge, so only the back of the hand and the knuckle row show), the thumb lies on the FRONT of the
    border. Local: the grip at (0, 0) on the hem's edge, the forearm going down. As drawn it is a RIGHT hand (thumb at the
    left); `flip` makes the left. `layer` 'back' = sleeve, wrist, back of the hand; 'thumb' = the thumb only (drawn after the
    cloth, never clipped). One piece of skin: one outline, skin-tone lines between the fingers, a knuckle each, a shadow side. */
const HemHand: React.FC<{x: number; y: number; rot: number; s: number; flip?: boolean; layer: 'back' | 'thumb'}> = ({x, y, rot, s, flip, layer}) => {
  const sk = OFFICIAL_B.skin ?? '#AE7C52', skd = OFFICIAL_B.skinShade ?? '#8E6038';
  const FING: [number, number][] = [[-50, 78], [-17, 90], [16, 88], [48, 72]];           // x, how long
  const WRIST = 'M -70 140 C -76 110 -80 60 -74 10 L 82 10 C 88 60 86 110 78 140 Z';
  const THUMB = 'M -70 92 C -96 58 -98 6 -80 -26 C -70 -42 -50 -38 -52 -22 C -60 2 -56 38 -38 64 Z';   // a short thumb lying on the border (a long one stood up like a thumbs-up)
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
      {layer === 'back' ? <g>
        {/* the wide teal sleeve with its gold cuff, from off the frame */}
        <path d="M -120 170 C -170 500 -210 900 -240 2600 L 260 2600 C 230 900 180 500 130 170 Z" fill="#2E6A6A" stroke={INK} strokeWidth={9} />
        <path d="M 50 180 C 90 500 140 900 160 2600 L 260 2600 C 230 900 180 500 130 170 Z" fill="#1E4E4E" opacity={0.7} />
        <path d="M -40 200 C -60 480 -90 800 -110 1200" fill="none" stroke="#1E4E4E" strokeWidth={10} opacity={0.5} />
        <path d="M -124 176 L 134 176 L 128 130 L -118 130 Z" fill={GOLD_B} stroke={INK} strokeWidth={8} />
        <g fill={INK} stroke={INK} strokeWidth={10}><path d={WRIST} />{FING.map(([fx, l], i) => <rect key={i} x={fx - 16} y={26 - l} width={32} height={l} rx={15} />)}</g>
        <path d={WRIST} fill={sk} />
        <path d="M 34 136 C 50 90 56 40 54 10 L 82 10 C 88 60 86 110 78 140 Z" fill={skd} opacity={0.5} />
        {FING.map(([fx, l], i) => <g key={i}>
          <rect x={fx - 16} y={26 - l} width={32} height={l} rx={15} fill={sk} stroke={skd} strokeWidth={3.5} />
          <path d={`M ${fx - 8} 20 Q ${fx} 12 ${fx + 8} 20`} fill="none" stroke={skd} strokeWidth={4} opacity={0.8} />
        </g>)}
      </g> : <g>
        <path d={THUMB} fill={INK} stroke={INK} strokeWidth={10} />
        <path d={THUMB} fill={sk} stroke={skd} strokeWidth={3.5} />
        <path d="M -78 -22 C -72 -32 -62 -34 -56 -28" fill="none" stroke="#E6C4A8" strokeWidth={4} opacity={0.8} />
      </g>}
    </g>
  );
};
const AB9: V3 = [0.9, 0, 5.6];
const CLA = frameExact(0, [AB9[0], 1.5, AB9[2]], 2.7, 760, 135, 0, 34, 700) as Cam3;   // his head stays clear of the tally's corner (top left)
const CLB = frameExact(0, [AB9[0], 0.06, AB9[2]], 1.75, 900, 135, 8, 34, 640) as Cam3;
/** where the hem is on him (rig units; set on full-size stills): its edge, the gold border's height, where the left hand
    steadies it and where the right hand lifts it; the hands' size (the same as his own hands) */
const HEM9 = {y: -3, band: 24, inside: '#5E1C28', xl: -96, xr: 34, hand: 0.3};
export const Clothes: Shot = ({t}) => {
  /* his FACE comes first (whose clothes these are), then the camera goes down his robe to the hem. (pass 2) It did that in
     16 frames: a whip tilt, on one of the three (never a fast move on a holy figure), and the motion check called it a
     jump. Now ONE slow jib down over a full second, eased at both ends: the face reads while it starts, and it lands two
     frames before the hem is fully turned up. */
  const go = ease((t - (CUT.s20 + 0.06)) / 1.0);
  const cam = drift(mixCam2(CLA, CLB, go), over(t, CUT.s20, CUT.s21), [0.02, 0, 0.03]);
  const turn = ease((t - (T.burned2 - 0.2)) / 0.4);                           // the hem is lifted and turned up: done ON "burned"
  const H = HEM9, F = 12 + 58 * turn;                                         // how high the lifted hem stands (rig units)
  const xa = H.xr - 62, xb = H.xr + 70, xp = H.xr + 4;
  // the edge of the hem where it is lifted: an arch from the ground line up to the fingers and down again
  const arch = (dy = 0) => `M ${xa} ${H.y} C ${xa + 28} ${H.y - F * 0.15 + dy} ${xp - 38} ${H.y - F + dy} ${xp} ${H.y - F + dy} C ${xp + 38} ${H.y - F + dy} ${xb - 28} ${H.y - F * 0.15 + dy} ${xb} ${H.y}`;
  // everything BELOW the hem's edge (the hands' backs are clipped to it: their fingers are behind the cloth)
  const below = `M -900 ${H.y} L ${xa} ${H.y} C ${xa + 28} ${H.y - F * 0.15} ${xp - 38} ${H.y - F} ${xp} ${H.y - F} C ${xp + 38} ${H.y - F} ${xb - 28} ${H.y - F * 0.15} ${xb} ${H.y} L 900 ${H.y} L 900 3000 L -900 3000 Z`;
  const people: P3[] = [
    {id: 'abed', pos: AB9, noShadow: true, draw: (p) => (
      <LampRig {...p} look={ABEDNEGO} t={t} seed={53} holy shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} blinks={false}
        formDepth={mix(0.3, 0.05, go)}   /* the one hand-set light value in the film: this close, the shadow side of the hem read as a dark SMUDGE on the very cloth the line says is not burned */
        acting={never([[-1, 'peaceful']])} lookX={-0.5} lookY={0.8} pitch={0.16} turn={-0.16}
        hands={{l: [-102, -214], r: [102, -214]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />)},
    /* the lifted hem and the official's two hands: their own item (never inside the man's light wrapper) */
    {id: 'hem', pos: nearer(cam, AB9), raw: true, draw: (p) => (
      <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.scale.toFixed(4)})`} strokeLinejoin="round" strokeLinecap="round">
        <defs><clipPath id="c9In"><path d={`${arch()} Z`} /></clipPath><clipPath id="c9Below"><path d={below} /></clipPath></defs>
        {/* under the lifted hem: the INSIDE of the cloth (clean, a little darker), the back of the gold border along its edge */}
        <path d={`${arch()} Z`} fill={H.inside} />
        <g clipPath="url(#c9In)">
          <path d={arch(H.band * 0.5)} fill="none" stroke="#C99A3A" strokeWidth={H.band} />
          <path d={arch(H.band)} fill="none" stroke="#3A0C14" strokeWidth={1.6} opacity={0.6} />
          <ellipse cx={(xa + xb) / 2} cy={H.y + 3} rx={(xb - xa) * 0.4} ry={F * 0.28} fill="#000" opacity={0.28} style={{filter: 'blur(3px)'}} />
        </g>
        <path d={arch()} fill="none" stroke={INK} strokeWidth={3.2} />
        <g clipPath="url(#c9Below)">
          <HemHand x={H.xl} y={H.y} rot={44} s={H.hand} flip layer="back" />
          <HemHand x={xp} y={H.y - F} rot={30 - 6 * turn} s={H.hand} layer="back" />
        </g>
        <HemHand x={H.xl} y={H.y} rot={44} s={H.hand} flip layer="thumb" />
        <HemHand x={xp} y={H.y - F} rot={30 - 6 * turn} s={H.hand} layer="thumb" />
      </g>)},
  ];
  return (
    <>
      <FStage t={t} cam={cam} preset={DURA_AFTER} seed="f20" people={people} particles={null} close
        over={<FgBack look={OFFICIAL_B} t={t} x={120} y={mix(2900, 1790, go) + 600 * 2.2} scale={2.2} seed={82} blur={6} />} set={<Dura t={t} heat={0.3} smoke={false} dais={false} statue={false} palms={false} />} />
      <Tally t={t} />
    </>
  );
};

/* =====================================================================================================================
   S11d · 41.87 - 43.50 s · "No smell of smoke."  ·  A two-shot, shoulders up, cool late-afternoon light: an official leans in
   and sniffs at Meshach's shoulder (his hand on the cloth there), then straightens with raised brows and a small shake of
   the head. Surprise, never comedy. Meshach calm, a faint warmth. The official's head and shoulder hide Meshach's chest; a
   soldier's out-of-focus shoulder at the lower right hides the rest.
   ===================================================================================================================== */
/* Filmed across the plain (the furnace behind the camera's left, the dais out of frame), a little from above: Meshach
   farther, at the right; the official nearer, at the left, leaning in toward Meshach's shoulder. A soldier's back, out of
   focus at the lower right, hides Meshach's chest. The tally's corner (top left) stays plain sky. */
const MESH8: V3 = [0.5, 0, 4.8], OFF8: V3 = [1.6, 0, 4.75];   // (pass 2) the official a step nearer and the frame a little wider: half his face was off the left edge
const S8 = frameExact(0, [MESH8[0], 1.5, MESH8[2]], 3.15, 800, 135, 3, 34, 800) as Cam3;   // a level camera: clear blue sky behind the heads (looking down, the whole frame was tan ground)
export const Smoke: Shot = ({t}) => {
  const k = ease(over(t, CUT.s21, CUT.s22)), cam = drift(S8, k, [0.05, 0, 0.06]);
  // in: leaning to the shoulder at the cut, two small sniffs; out: he straightens on "smell", brows up, his hands open a
  // little; on "smoke" a small shake of the head
  const back = ease((t - (T.smell - 0.05)) / 0.4), sniff = t < T.smell ? Math.max(0, Math.sin((t - CUT.s21) * 2 * Math.PI * 2.6)) * (1 - back) : 0;
  const shake = t > T.smoke - 0.25 ? Math.sin((t - (T.smoke - 0.25)) * 2 * Math.PI * 2.2) * Math.exp(-Math.max(0, t - (T.smoke - 0.25)) * 2.2) * c01((t - (T.smoke - 0.25)) / 0.1) : 0;
  const lean = 1 - back, open = ease((t - (T.smell + 0.15)) / 0.4);
  const people: P3[] = [
    {id: 'mesh', pos: MESH8, noShadow: true, draw: (p) => <LampRig {...p} look={MESHACH} t={t} seed={52} holy shadow={false} autoPose={false} darts={false} weight={false}
      acting={never([[-1, 'peaceful'], [T.smoke - 0.2, 'warm', 0.6]])} lookX={mix(-0.45, 0, ease((t - (T.smell + 0.1)) / 0.4))} turn={mix(-0.1, 0, back)}
      hands={{l: [-100, -214], r: [100, -214]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />},
    {id: 'off', pos: OFF8, draw: (p: PP) => (
      <g transform={`rotate(${(4.5 * lean).toFixed(2)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
        <LampRig {...p} look={OFFICIAL_A} t={t + 0.9} seed={81} shadow={false} autoPose={false} darts={false} life={{blink: 0}} blinks={false}
          acting={never([[-1, 'curious'], [T.smell + 0.1, 'surprised', 0.25]])} turn={mix(0.42, 0.22, back) + 0.13 * shake} lookX={mix(0.75, 0.3, back) + 0.25 * shake} pitch={0.2 * lean}
          headOffset={[12 * lean, 26 * lean + 5 * sniff]}
          /* (pass 2, the finger counter) his "nothing" palm was on the side of the foreground cap and could not be seen: it is his OTHER hand now, in clear air above the caption */
          hands={{l: [mix(-112, -152, open), mix(-230, -392, open)], r: [104, -222]}}
          handShape={never({l: open > 0.5 ? 'palmUp' : 'relaxed', r: 'relaxed'})} />
      </g>
    )},
  ];
  return (
    <>
      <FStage t={t} cam={cam} preset={DURA_AFTER} seed="f21" people={people} particles={null} close
        over={<FgBack look={OFFICIAL_B} t={t} x={900} y={1420 + 600 * 2.2} scale={2.2} seed={82} blur={6} />} set={<Dura t={t} heat={0.3} smoke={false} dais={false} statue={false} palms={false} />} />
      <Tally t={t} />
    </>
  );
};
