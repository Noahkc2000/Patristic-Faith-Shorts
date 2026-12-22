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
import {ABEDNEGO, KING, MESHACH, OFFICIAL_A, OFFICIAL_B, SHADRACH, soldier} from './FurnaceCast';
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
    <LampstandStyle hands="classic"><LampRig look={look} back x={x} y={y} scale={scale} t={t} seed={seed} hideBelow shadow={false} autoPose={false} darts={false} life={never({groundShadow: false})} /></LampstandStyle>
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
const CA: V3 = [-0.52, 0.8, 17.35], CB: V3 = [-1.05, 0.8, 18.2];   // A stands clear of the king's shoulder (his face was half behind it)
const Q1 = frameExact(0, [KING_AT[0], 2.3, KING_AT[2]], 3.1, 0.38 * 1920, 162, -5, 34, 420) as Cam3;
const Q2 = frameExact(0, [KING_AT[0], 2.3, KING_AT[2]], 2.85, 0.37 * 1920, 165, -6, 34, 430) as Cam3;
export const ThreeQ: Shot = ({t}) => {
  // a short push that lands on "three"
  const cam = drift(springMove(t, T.three2 - springLead(0.7), Q1, Q2, 0.7), ease(over(t, CUT.s14, CUT.s15)), [0.04, 0, 0.1]);
  const pt = ease((t - (CUT.s14 + 0.02)) / 0.32), beat = Math.exp(-Math.max(0, t - T.three2) * 6) * (t >= T.three2 - 0.08 ? 1 : 0) * c01((t - T.three2 + 0.08) / 0.08);
  const ask = ease((t - (T.throwIn - 0.2)) / 0.3);
  const fire = ease((t - (T.throwIn + 0.15)) / 0.35);              // the counsellors' eyes go from the king to the fire
  const nod = t > T.three2 + 0.35 ? Math.sin(c01((t - (T.three2 + 0.35)) / 0.5) * Math.PI) : 0;
  const people: P3[] = [
    {id: 'cb', pos: CB, shade: true, draw: (p) => <LampRig {...p} look={OFFICIAL_B} t={t + 1.3} seed={82} shadow={false} autoPose={false} darts={false}
      acting={never([[-1, 'concern'], [T.three2 + 0.3, 'solemn', 0.4]])} turn={mix(0.38, -0.05, fire)} lookX={mix(-0.7, -0.15, fire)} pitch={0.22 * nod} headOffset={[0, 14 * nod]}
      hands={{l: [-104, -220], r: [mix(104, 150, nod > 0 ? 1 : 0), mix(-218, -330, c01((t - (T.three2 + 0.3)) / 0.3))]}} handShape={never({l: 'relaxed', r: t > T.three2 + 0.3 ? 'palmUp' : 'relaxed'})} />},
    {id: 'ca', pos: CA, shade: true, draw: (p) => <LampRig {...p} look={OFFICIAL_A} t={t + 2.1} seed={81} shadow={false} autoPose={false} darts={false}
      acting={never([[-1, 'shock'], [T.three2 + 0.2, 'concern', 0.5]])} turn={mix(0.3, -0.12, fire)} lookX={mix(-0.6, -0.25, fire)}
      hands={{l: [-110, -222], r: [mix(104, 128, fire), mix(-220, -372, fire)]}} handShape={never({l: 'relaxed', r: 'palmOut'})} palmOut={{r: true}} />},
    {id: 'king', pos: KING_AT, shade: true, draw: (p) => <LampRig {...p} look={KING} t={t} seed={71} shadow={false} autoPose={false} darts={false} life={{blink: 0}} blinks={false}
      acting={never([[-1, 'shock'], [T.three2 - 0.1, 'shock', 0.2]])} turn={0.36} lookX={0.62} headOffset={[0, -6 * beat]}
      viseme={visemeAt(t, T.didnt, T.three2 + 0.45)}
      hands={{l: [mix(-108, -160, pt), mix(-224, -348 - 8 * beat, pt)], r: [mix(106, 150, ask), mix(-222, -335, ask)]}}
      handShape={never({l: pt > 0.4 ? 'point' : 'relaxed', r: ask > 0.4 ? 'palmUp' : 'relaxed'})} />},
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
      acting={never([[-1, 'awe'], [T.sent - 0.1, 'solemn']])} lookY={mix(-0.35, 0.55, bow)} pitch={mix(-0.12, 0.16, bow)} lookX={-0.05}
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
  {look: MESHACH, pos: [-0.5, 0, 0.75], seed: 52, face: 'peaceful'}, {look: SHADRACH, pos: [0.04, 0, 1.0], seed: 51, face: 'solemn'}, {look: ABEDNEGO, pos: [0.56, 0, 0.7], seed: 53, face: 'peaceful'},
];
const C5 = frameExact(0, [0.02, 1.5, 0.85], 3.3, 0.31 * 1920, 0, 3, 34, 540) as Cam3;
export const CameOut: Shot = ({t}) => {
  const k = ease(over(t, CUT.s18, CUT.s19)), cam = drift(C5, k, [0, 0, -0.18]), lean = ease((t - CUT.s18) / 0.9);
  const people: P3[] = THREE5.map((m, i) => ({id: `m${i}`, pos: m.pos, noShadow: true, draw: (p: PP) => <LampRig {...p} look={m.look} t={t + i} seed={m.seed} holy shadow={false} autoPose={false} darts={false} weight={false}
    acting={never([[-1, m.face]])} lookX={[0.25, 0, -0.25][i]} hands={{l: [-100, -214], r: [100, -214]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />}));
  const fg = (
    <g>
      <FgBack look={soldier(1)} t={t} x={560} y={1330 + 600 * 2.2 - 24 * lean} scale={2.2} seed={63} blur={5} />
      <FgBack look={OFFICIAL_A} t={t + 0.7} x={110 + 50 * lean} y={1180 + 600 * 2.35} scale={2.35} seed={81} tilt={4 * lean} />
      <FgBack look={OFFICIAL_B} t={t + 1.4} x={990 - 50 * lean} y={1170 + 600 * 2.35} scale={2.35} seed={82} tilt={-4 * lean} />
    </g>
  );
  return <FStage t={t} cam={cam} preset={DURA_AFTER} seed="f18" people={people} fire={{heat: 0.25, noLick: true}} fireLight={0.2} particles={null} over={fg} set={<Dura t={t} heat={0.3} smoke={false} dais={false} statue={false} />} />;
};

/* =====================================================================================================================
   S11b · 38.81 - 40.23 s · "Hair not singed."  ·  A close insert: an official's hand (his ochre sleeve from the top right
   edge) lifts a lock of Shadrach's dark hair at the temple, under the gold-and-red band. The hair is whole and glossy.
   Only the side of the head, the ear, the band and the edge of the eye are in frame. The tally runs top left.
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
const SKIN_S = '#C8946A', SKIN_SD = '#A8764E', HAIR_S = '#2A1C12';
const HEAD_PATH = 'M 92 1150 C 80 960 150 700 360 572 C 540 470 840 476 1160 586 L 1160 1300 C 1060 1320 940 1320 860 1300 L 860 1190 C 720 1196 580 1186 470 1178 C 360 1170 220 1168 92 1150 Z';
/* the hair: over the crown and the back of the head down to the nape, a sideburn in front of the ear, the hairline at the temple */
const HAIR_PATH = 'M 90 1150 C 80 960 150 700 360 572 C 540 470 840 476 1160 590 L 1160 632 C 1040 610 940 616 884 646 C 856 700 846 760 852 820 C 858 880 846 940 820 990 L 770 1000 C 760 930 746 860 720 820 C 690 780 640 772 600 800 C 570 830 560 900 556 960 C 552 1030 540 1090 520 1128 C 400 1156 250 1166 90 1150 Z';
const BEARD_PATH = 'M 816 986 C 820 1080 874 1160 966 1200 C 1040 1230 1100 1236 1170 1234 L 1170 1310 C 1080 1314 1000 1296 930 1266 C 830 1222 770 1120 768 1000 Z';
/** the official's right hand, back toward us, thumb and index pinching; local: the pinch at (0, 0), the forearm going up-right */
const PinchHand: React.FC<{x: number; y: number; rot: number; skin: string; skinD: string; sleeve: string; sleeveD: string; cuff: string}> = ({x, y, rot, skin, skinD, sleeve, sleeveD, cuff}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} strokeLinejoin="round" strokeLinecap="round">
    {/* the sleeve, from far off the frame edge, and its border */}
    <path d="M -96 -300 C -110 -520 -150 -900 -170 -1300 L 190 -1300 C 170 -900 130 -520 104 -300 Z" fill={sleeve} stroke={INK} strokeWidth={7} />
    <path d="M 40 -310 C 60 -600 90 -900 110 -1300 L 190 -1300 C 170 -900 130 -520 104 -300 Z" fill={sleeveD} opacity={0.7} />
    <path d="M -100 -300 L 108 -300 L 112 -258 L -104 -258 Z" fill={cuff} stroke={INK} strokeWidth={6} />
    {/* the curled middle, ring and little fingers (behind the back of the hand) */}
    {[[8, -46, 50], [46, -58, 46], [78, -78, 40]].map(([fx, fy, l], i) => <rect key={i} x={fx - 19} y={fy - 4} width={38} height={l} rx={18} fill={skin} stroke={INK} strokeWidth={6} />)}
    {/* the back of the hand */}
    <path d="M -64 -262 C -82 -200 -72 -120 -50 -60 C -20 -40 60 -50 96 -92 C 104 -150 96 -220 84 -262 Z" fill={skin} stroke={INK} strokeWidth={7} />
    <path d="M 40 -250 C 70 -200 84 -140 80 -96 C 90 -100 96 -110 96 -120 C 100 -170 94 -220 84 -262 Z" fill={skinD} opacity={0.55} />
    {/* the index finger, bent down to the pinch */}
    <path d="M -46 -78 C -36 -50 -18 -22 -2 -2 C 8 10 24 4 24 -8 C 10 -34 -4 -66 -12 -92 Z" fill={skin} stroke={INK} strokeWidth={6} />
    {/* the thumb, from the side of the hand, meeting the index */}
    <path d="M -64 -220 C -96 -160 -76 -70 -30 -18 C -16 -4 2 -12 -4 -26 C -36 -76 -46 -150 -30 -206 Z" fill={skin} stroke={INK} strokeWidth={6} />
    <path d="M -24 -40 C -20 -30 -12 -22 -6 -18" stroke={skinD} strokeWidth={4} fill="none" opacity={0.6} />
  </g>
);
export const Hair: Shot = ({t}) => {
  const k = ease(over(t, CUT.s19, CUT.s20)), cam = {cx: mix(560, 590, k), cy: mix(880, 860, k), z: mix(1.0, 1.06, k), rot: 0};
  // the lock is lifted from the temple on "hair", held up and turned in the fingers on "singed"
  const lift = ease((t - (CUT.s19 + 0.05)) / 0.5), roll = Math.sin(c01((t - T.singed + 0.15) / 0.7) * Math.PI) * 6;
  // the lock grows from the temple just under the band; lying, it runs down toward the ear; lifted, it rises over the band
  // and stands out against the sky, its free end past the fingers
  const root: [number, number] = [850, 712], pinch: [number, number] = [mix(872, 932, lift) + roll, mix(850, 500, lift)];
  const ctl: [number, number] = [mix(858, 862, lift), mix(780, 636, lift)], tip: [number, number] = [mix(884, 866, lift) + roll * 0.5, mix(940, 430, lift)];
  const lock = strand([root, ctl, pinch, tip], 96, 34);
  const shine = 0.55 + 0.25 * Math.sin(t * 3.1);
  return (
    <Flat t={t} seed="f19" cam={cam} light={{color: '#FFE9C8', angle: 60, strength: 0.3}} vignette={0.12} top={<Tally t={t} />}>
      <defs>
        <linearGradient id="h1Bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#9CBAD4" /><stop offset="0.55" stopColor="#B8CCD8" /><stop offset="1" stopColor="#C8B49A" /></linearGradient>
        <clipPath id="h1Head"><path d={HEAD_PATH} /></clipPath>
        <clipPath id="h1Hair"><path d={HAIR_PATH} /></clipPath>
        <linearGradient id="h1Sh" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.35} /><stop offset="0.5" stopColor="#000" stopOpacity={0} /></linearGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#h1Bg)" />
      {/* far off and soft: the furnace's brick at the lower left, low dying glow */}
      <rect x={-300} y={1180} width={900} height={1100} fill="#A88468" opacity={0.6} style={{filter: 'blur(20px)'}} />
      {/* the robe at the shoulder, with its gold neck band */}
      <path d="M 0 1420 C 200 1350 500 1330 760 1350 C 960 1366 1100 1400 1200 1440 L 1200 2300 L -100 2300 Z" fill="#2E5A9A" stroke={INK} strokeWidth={8} />
      <path d="M 400 1346 C 560 1336 720 1344 860 1360" fill="none" stroke="#D8A83A" strokeWidth={22} />
      <path d="M 0 1560 C 300 1500 700 1500 1200 1580" fill="none" stroke="#20427A" strokeWidth={60} opacity={0.5} />
      {/* the neck */}
      <path d="M 470 1180 C 480 1260 470 1330 450 1360 L 880 1370 C 860 1300 850 1240 860 1180 Z" fill={SKIN_SD} stroke={INK} strokeWidth={7} />
      {/* the head: skin, then the hair (it ends at the nape and in front of the ear), the short beard, the eye */}
      <path d={HEAD_PATH} fill={SKIN_S} stroke={INK} strokeWidth={8} />
      <g clipPath="url(#h1Head)">
        <path d="M 900 600 C 870 700 880 800 890 880 C 900 960 880 1060 900 1140 L 960 1150 C 940 1060 950 960 950 880 C 948 800 930 700 940 620 Z" fill={SKIN_SD} opacity={0.4} />
        <path d={HAIR_PATH} fill={HAIR_S} />
        <path d={BEARD_PATH} fill={HAIR_S} />
        <g clipPath="url(#h1Hair)" fill="none" strokeLinecap="round">
          {/* hair texture: waves that follow the head, and the gloss of clean hair */}
          {Array.from({length: 11}, (_, i) => { const y0 = 600 + i * 56; return <path key={i} d={`M ${160 + i * 8} ${y0 + 120} C ${360} ${y0 + 20} ${560} ${y0 - 10} ${880 - i * 8} ${y0 + 30}`} stroke="#4A3424" strokeWidth={6} opacity={0.6} />; })}
          {[0, 1, 2].map((i) => <path key={`s${i}`} d={`M ${300 + i * 90} ${640 + i * 26} C ${420 + i * 60} ${580 + i * 20} ${560 + i * 40} ${580 + i * 20} ${680} ${600 + i * 30}`} stroke="#9AA6B4" strokeWidth={10} opacity={0.35 * shine} />)}
        </g>
        <path d={HAIR_PATH} fill="none" stroke={INK} strokeWidth={6} />
        <path d={BEARD_PATH} fill="none" stroke={INK} strokeWidth={6} />
        <path d={HEAD_PATH} fill="url(#h1Sh)" />
      </g>
      {/* the ear */}
      <g strokeLinejoin="round">
        <path d="M 640 796 C 700 776 744 818 740 884 C 738 946 712 996 666 1006 C 632 1012 614 990 620 966 C 626 944 612 920 604 896 C 594 850 604 808 640 796 Z" fill={SKIN_S} stroke={INK} strokeWidth={7} />
        <path d="M 652 830 C 690 822 712 852 706 892 C 702 924 690 946 668 954" fill="none" stroke={SKIN_SD} strokeWidth={9} strokeLinecap="round" />
        <path d="M 640 880 C 656 870 672 880 672 900" fill="none" stroke={SKIN_SD} strokeWidth={7} strokeLinecap="round" />
      </g>
      {/* the eye at the edge, calm, and the brow */}
      <path d="M 976 744 Q 1030 724 1084 740" fill="none" stroke={HAIR_S} strokeWidth={16} strokeLinecap="round" />
      <ellipse cx={1022} cy={810} rx={22} ry={30} fill={INK} />
      <circle cx={1029} cy={800} r={7} fill="#FFFFFF" />
      {/* the headband: gold, a red stripe; it wraps the head above the ear */}
      <g clipPath="url(#h1Head)">
        <path d="M 120 830 Q 560 640 1160 668" fill="none" stroke={INK} strokeWidth={64} />
        <path d="M 120 830 Q 560 640 1160 668" fill="none" stroke="#D8A83A" strokeWidth={50} />
        <path d="M 120 830 Q 560 640 1160 668" fill="none" stroke="#8A2E2A" strokeWidth={13} />
        <path d="M 120 812 Q 560 622 1160 650" fill="none" stroke="#F2CE6A" strokeWidth={6} opacity={0.8} />
      </g>
      {/* the lifted lock: whole, glossy, its free end past the fingers */}
      <path d={lock} fill={HAIR_S} stroke={INK} strokeWidth={5} />
      {/* the strands of the lock: they gather in the fingers and fan out again at the free end */}
      {Array.from({length: 9}, (_, i) => { const o = (i - 4) / 4, fan = 30 * o + 6 * Math.sin(i * 2.3);
        return <path key={i} d={strand([[root[0] + o * 36, root[1] + Math.abs(o) * 6], [ctl[0] + o * 26, ctl[1]], [pinch[0] + o * 6, pinch[1]], [tip[0] + fan * 1.4, tip[1] + Math.abs(fan) * 0.4 - 10 * (1 - Math.abs(o))]], 0, 0, true)}
          fill="none" stroke={i % 3 === 1 ? '#8A96A6' : '#5A4434'} strokeWidth={i % 3 === 1 ? 5 : 3.5} opacity={i % 3 === 1 ? shine : 0.85} strokeLinecap="round" />; })}
      {Array.from({length: 7}, (_, i) => { const o = (i - 3) / 3, fan = 34 * o; return <path key={`e${i}`} d={`M ${tip[0] + fan * 0.6} ${tip[1] + 18} Q ${tip[0] + fan * 1.2} ${tip[1] - 4} ${tip[0] + fan * 1.6} ${tip[1] - 22 + Math.abs(o) * 14}`} fill="none" stroke={HAIR_S} strokeWidth={9 - Math.abs(o) * 4} strokeLinecap="round" />; })}
      <PinchHand x={pinch[0]} y={pinch[1]} rot={22} skin={OFFICIAL_A.skin ?? '#C49468'} skinD={OFFICIAL_A.skinShade ?? '#A4764C'} sleeve="#B8862E" sleeveD="#94681E" cuff="#6A2E2A" />
    </Flat>
  );
};

/* =====================================================================================================================
   S11c · 40.23 - 41.87 s · "Clothes not burned."  ·  A close insert: an official's two hands (teal wide sleeves, gold cuffs,
   from the lower edges) hold out the hem of Abednego's wine-red robe and turn it over: clean bright cloth, the weave and
   the gold border with its rosettes crisp, front and back. The robe hangs from the upper right (he stands just out of frame).
   ===================================================================================================================== */
const ROBE = '#8A2E3A', ROBE_D = '#681E2A', ROBE_L = '#A8485A', GOLD_B = '#D8A83A';
/** a point on the hem between the two hands (u 0 = left hand, 1 = right hand): it sags between them */
const hemAt = (u: number, lift: number): [number, number] => [mix(190, 900, u), mix(850, 890, u) + 64 * Math.sin(u * Math.PI) - 30 * lift];
const BAND = 86;
const Rosette: React.FC<{x: number; y: number; r: number}> = ({x, y, r}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
    {Array.from({length: 8}, (_, i) => <ellipse key={i} cx={0} cy={-r * 0.55} rx={r * 0.22} ry={r * 0.45} transform={`rotate(${i * 45})`} fill="#F2D27A" stroke="#7A4E1A" strokeWidth={2} />)}
    <circle r={r * 0.28} fill="#A8342A" stroke="#5A2010" strokeWidth={2} />
  </g>
);
/** a hand holding the hem: back of the hand toward us, the fingers up BEHIND the cloth (only their lower joints show below
    the hem), the thumb pressed on the FRONT of the border. Local: the grip at (0, 0) on the hem, the forearm going down.
    `layer` 'back' = sleeve + hand (drawn before the cloth); 'thumb' = the thumb only (drawn after it). */
const HemHand: React.FC<{x: number; y: number; rot: number; s: number; flip?: boolean; layer: 'back' | 'thumb'}> = ({x, y, rot, s, flip, layer}) => {
  const sk = OFFICIAL_B.skin ?? '#AE7C52', skd = OFFICIAL_B.skinShade ?? '#8E6038';
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(2)}) scale(${flip ? -s : s} ${s})`} strokeLinejoin="round" strokeLinecap="round">
      {layer === 'back' ? <g>
        {/* the wide teal sleeve with its gold cuff, from off the frame */}
        <path d="M -120 170 C -170 500 -210 900 -240 1400 L 260 1400 C 230 900 180 500 130 170 Z" fill="#2E6A6A" stroke={INK} strokeWidth={6} />
        <path d="M 50 180 C 90 500 140 900 160 1400 L 260 1400 C 230 900 180 500 130 170 Z" fill="#1E4E4E" opacity={0.7} />
        <path d="M -124 174 L 134 174 L 128 132 L -118 132 Z" fill={GOLD_B} stroke={INK} strokeWidth={5} />
        {/* the wrist and the back of the hand */}
        <path d="M -70 140 C -76 110 -80 60 -74 10 L 82 10 C 88 60 86 110 78 140 Z" fill={sk} stroke={INK} strokeWidth={6} />
        <path d="M 34 136 C 50 90 56 40 54 10 L 82 10 C 88 60 86 110 78 140 Z" fill={skd} opacity={0.5} />
        {/* four fingers going up behind the cloth: their lower joints show, one by one, with a knuckle each */}
        {[-52, -16, 20, 54].map((fx, i) => <g key={i}>
          <rect x={fx - 17} y={-60} width={34} height={86} rx={16} fill={sk} stroke={INK} strokeWidth={5} />
          <path d={`M ${fx - 8} 16 Q ${fx} 10 ${fx + 8} 16`} fill="none" stroke={skd} strokeWidth={4} />
        </g>)}
      </g> : <g>
        {/* the thumb, pressed on the front of the border */}
        <path d="M -70 92 C -100 50 -104 -20 -78 -66 C -66 -84 -44 -80 -46 -60 C -58 -20 -54 30 -36 64 Z" fill={sk} stroke={INK} strokeWidth={5} />
        <path d="M -76 -60 C -68 -72 -58 -74 -52 -66" fill="none" stroke="#E6C4A8" strokeWidth={4} opacity={0.8} />
      </g>}
    </g>
  );
};
export const Clothes: Shot = ({t}) => {
  const k = ease(over(t, CUT.s20, CUT.s21)), cam = {cx: mix(560, 540, k), cy: mix(880, 860, k), z: mix(1.0, 1.06, k), rot: mix(0.6, -0.4, k)};
  // the hands lift the hem a little and hold it out; on "burned" the right hand turns its corner over toward us, so the
  // back of the cloth and the back of the border show: clean through and through
  const lift = ease((t - CUT.s20) / 0.5), turn = ease((t - (T.burned2 - 0.5)) / 0.5);
  const U0 = 0.6, F = 150 * turn, fold = (u: number) => (u <= U0 ? 0 : F * Math.pow((u - U0) / (1 - U0), 1.15));
  const N = 24, us = Array.from({length: N + 1}, (_, i) => i / N), hem = us.map((u) => hemAt(u, lift));
  const pathOf = (P: [number, number][]) => P.map((p, i) => `${i ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const rev = (P: [number, number][]) => P.slice().reverse().map((p) => `L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ');
  const up = (h: (u: number) => number) => us.map((u, i) => [hem[i][0], hem[i][1] - h(u)] as [number, number]);
  const band = up(() => BAND);
  const hemL = hemAt(0, lift), hemR = hemAt(1, lift);
  const robeD = `M 820 -160 L 1300 -160 L 1300 640 C 1120 760 ${hemR[0] + 40} ${hemR[1] - 40} ${hemR[0]} ${hemR[1]} ${rev(hem)} C 240 760 500 640 560 560 L 820 -160 Z`;
  // the folded-over corner: the bottom strip of the cloth turned up toward us (its back), the back of the border at its top
  const fu = us.filter((u) => u >= U0), fi = fu.map((u) => us.indexOf(u));
  const flapTop = fi.map((i) => [hem[i][0], hem[i][1] - fold(us[i])] as [number, number]), flapBot = fi.map((i) => hem[i]);
  const bandBack = fi.map((i) => [hem[i][0], hem[i][1] - fold(us[i]) + Math.min(BAND, fold(us[i]))] as [number, number]);
  const gR: [number, number] = [hemR[0], hemR[1] - F];
  return (
    <Flat t={t} seed="f20" cam={cam} light={{color: '#FFE9C8', angle: 60, strength: 0.3}} vignette={0.12} top={<Tally t={t} />}>
      <defs>
        <linearGradient id="c1Bg" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stopColor="#9CBAD4" /><stop offset="0.6" stopColor="#A8B8C4" /><stop offset="1" stopColor="#B49A80" /></linearGradient>
        <pattern id="c1Weave" width={9} height={9} patternUnits="userSpaceOnUse"><path d="M 0 9 L 9 0" stroke="#4A1018" strokeWidth={1.6} /><path d="M -2 2 L 2 -2 M 7 11 L 11 7" stroke="#4A1018" strokeWidth={1.6} /></pattern>
        <pattern id="c1WeaveB" width={9} height={9} patternUnits="userSpaceOnUse"><path d="M 0 0 L 9 9" stroke="#3A0C14" strokeWidth={1.6} /></pattern>
        <clipPath id="c1Robe"><path d={robeD} /></clipPath>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill="url(#c1Bg)" />
      <rect x={-300} y={1250} width={1680} height={1000} fill="#9A8068" opacity={0.7} style={{filter: 'blur(24px)'}} />
      {/* the hands' sleeves and fingers go behind the cloth */}
      <HemHand x={hemL[0]} y={hemL[1]} rot={28} s={1.3} layer="back" />
      {/* the robe: folds that run up to where he stands, the weave, a light streak */}
      <path d={robeD} fill={ROBE} stroke={INK} strokeWidth={8} />
      <g clipPath="url(#c1Robe)">
        {[0.12, 0.3, 0.5, 0.68, 0.86].map((u, i) => { const p = hemAt(u, lift), tx = 860 + u * 300; return <path key={i} d={`M ${p[0] - 30} ${p[1]} L ${tx - 8} -160 L ${tx + 30} -160 L ${p[0] + 26} ${p[1]} Z`} fill={ROBE_D} opacity={0.55} />; })}
        {[0.22, 0.6].map((u, i) => { const p = hemAt(u, lift), tx = 880 + u * 300; return <path key={`l${i}`} d={`M ${p[0] + 30} ${p[1]} L ${tx + 40} -160 L ${tx + 60} -160 L ${p[0] + 54} ${p[1]} Z`} fill={ROBE_L} opacity={0.5} />; })}
        <rect x={-300} y={-300} width={1680} height={2520} fill="url(#c1Weave)" opacity={0.22} />
        {/* the gold border along the hem, with its rosettes */}
        <path d={`${pathOf(hem)} ${rev(band)} Z`} fill={GOLD_B} stroke={INK} strokeWidth={5} />
        <path d={pathOf(band.map((p) => [p[0], p[1] + 13]))} fill="none" stroke="#8A2E2A" strokeWidth={5} />
        <path d={pathOf(hem.map((p) => [p[0], p[1] - 13]))} fill="none" stroke="#8A2E2A" strokeWidth={5} />
        {Array.from({length: 9}, (_, i) => { const p = hemAt((i + 0.5) / 9, lift); return <Rosette key={i} x={p[0]} y={p[1] - BAND / 2} r={25} />; })}
      </g>
      <path d={pathOf(hem)} fill="none" stroke={INK} strokeWidth={8} />
      {/* the right hand holds the corner: its fingers go up behind the cloth, so it is drawn only below the hem (or below the
          top of the turned corner, which then covers its fingers) */}
      <clipPath id="c1Below"><path d={`M -300 2400 L -300 ${hem[0][1]} ${us.map((u, i) => `L ${hem[i][0].toFixed(1)} ${(hem[i][1] - fold(u)).toFixed(1)}`).join(' ')} L 1400 ${(hemR[1] - F).toFixed(1)} L 1400 2400 Z`} /></clipPath>
      <g clipPath="url(#c1Below)"><HemHand x={gR[0]} y={gR[1]} rot={-28 + 18 * turn} s={1.3} flip layer="back" /></g>
      {/* the turned corner: the back of the cloth, the back of the border (plain gold, its stitching) along the fold's top */}
      {F > 4 && (
        <g>
          <path d={`${pathOf(flapBot)} ${rev(flapTop)} Z`} fill="#7A2832" stroke={INK} strokeWidth={6} />
          <path d={`${pathOf(flapBot)} ${rev(flapTop)} Z`} fill="url(#c1WeaveB)" opacity={0.2} />
          <path d={`${pathOf(flapTop)} ${rev(bandBack)} Z`} fill="#C99A3A" stroke={INK} strokeWidth={5} />
          <path d={pathOf(flapTop.map((p, j) => [p[0], p[1] + Math.min(BAND, fold(fu[j])) * 0.5]))} fill="none" stroke="#7A4E1A" strokeWidth={3} strokeDasharray="12 9" />
          <path d={pathOf(flapBot)} fill="none" stroke="#4A1018" strokeWidth={6} />
        </g>
      )}
      {/* the thumbs on the front */}
      <HemHand x={hemL[0]} y={hemL[1]} rot={28} s={1.3} layer="thumb" />
      <HemHand x={gR[0]} y={gR[1]} rot={-28 + 18 * turn} s={1.3} flip layer="thumb" />
    </Flat>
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
const MESH8: V3 = [0.5, 0, 4.8], OFF8: V3 = [1.81, 0, 4.71];
const S8 = frameExact(0, [MESH8[0], 1.5, MESH8[2]], 3.0, 700, 135, 3, 34, 760) as Cam3;   // a level camera: clear blue sky behind the heads (looking down, the whole frame was tan ground)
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
          hands={{l: [mix(-104, -150, open), mix(-222, -312, open)], r: [mix(150, 156, open), mix(-300, -318, open)]}}
          handShape={never({l: open > 0.5 ? 'palmUp' : 'relaxed', r: open > 0.5 ? 'palmUp' : 'open'})} />
      </g>
    )},
  ];
  return (
    <>
      <FStage t={t} cam={cam} preset={DURA_AFTER} seed="f21" people={people} fire={{heat: 0.25, noLick: true}} fireLight={0.15} particles={null} close
        over={<FgBack look={soldier(0)} t={t} x={900} y={1420 + 600 * 2.2} scale={2.2} seed={61} blur={6} />} set={<Dura t={t} heat={0.3} smoke={false} dais={false} statue={false} palms={false} />} />
      <Tally t={t} />
    </>
  );
};
