/* "faith", GROUP B: the Wartburg (shots 7, 8, 9, 10, 11, 25, 28, 29). Brief: docs/faith/build_brief.md; the room: FaithLutherRoom.tsx; the hand with the
   quill: FaithQuillHand.tsx. One export, FaithShotsB: it draws the shot of the video second `t` and nothing outside the group's frames. No captions, no sound.
   Shot 11 is THE HERO MOMENT: ALONE is written stroke by stroke on the times of the brief, section 5 (HERO below). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT} from '../theme';
import {LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {TRUE_HANDS, type HandPose3} from '../characters/HandModel';
import {frameAt, type Cam3} from '../engine/camera/Lens';
import {oneHand, rigProps, type HandPlan} from '../engine/hands/TwoHands';
import {Label, VerseCard} from '../engine/words/WordsKit';
import {FAITH_BODY, LUTHER, Luther} from './FaithCast';
import {CUT, FPS, at, shotEnd, shotFrames, wordsF} from './faithTimes';
import {PointHand, RestHand} from './FaithHand';
import {BoxChair, LutherDesk, LutherStage, roomPx} from './FaithLutherRoom';
import {GB, GreekBook, INK, LampPool, Plane, QL, QuillLine, RED, SERIF, c01, camLerp, ease, h1, greekLinePoint, lerp, penAt, planePoint, sm, useFaithFonts, type PlaneCam, type Pt} from './FaithPaper';
import {DOUBLET, LUTHER_SHADE, LUTHER_SKIN, Quill, QuillHand} from './FaithQuillHand';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
const hands = (p: HandPlan) => rigProps(p) as Partial<LampRigProps>;
/** his slow breath: 0..1, one every `len` seconds */
const breath = (t: number, len = 4.2) => 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / len);
type Fig = {x: number; y: number; scale: number};

/* ============================================================================================================ SHOT 7: the room */
/** Luther from the front, whole: the rig draws him with JOINED shoulders, the buttons lie on the doublet, and the arms (from the middle of the upper arm down) come once more
    over the buttons and, with `arms`, over the desk. */
const LutherFront: React.FC<Partial<LampRigProps> & Fig & {t: number; arms?: boolean}> = ({arms, ...p}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, ''), s = p.scale * FAITH_BODY.luther.heightK, turn = p.turn ?? 0, rig = (layer?: 'arms') => <LampRig look={LUTHER} {...FAITH_BODY.luther} {...p} shadow={false} {...(layer ? {layer} : {})} />;
  const low = <><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={p.y - 352 * s} y2={p.y - 328 * s}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient><mask id={id} maskUnits="userSpaceOnUse" x={p.x - 400 * s} y={p.y - 352 * s} width={800 * s} height={420 * s}><rect x={p.x - 400 * s} y={p.y - 352 * s} width={800 * s} height={420 * s} fill={`url(#${id}g)`} /></mask><g mask={`url(#${id})`}>{rig('arms')}</g></>;
  return arms ? low : <g><clipPath id={`${id}u`} clipPathUnits="userSpaceOnUse"><rect x={p.x - 500 * s} y={p.y - 1000 * s} width={1000 * s} height={960 * s} /></clipPath><g clipPath={`url(#${id}u)`}>{rig()}</g><g transform={`translate(${p.x} ${p.y}) scale(${s})`}><path d={`M ${20 * turn} -392 Q ${40 * turn} -320 ${34 * turn} -196`} fill="none" stroke="#1D1B1A" strokeWidth={4} />{[-352, -318, -284, -250].map((y, i) => <circle key={y} cx={(38 - i) * turn + 9} cy={y} r={6.2} fill="#5B5450" stroke={INK} strokeWidth={3} />)}</g>{low}</g>;
};
/** the quill in the hand of the whole figure (rig units from his wrist): between the first finger and the thumb, the nib comes out at the fingertips */
const RigQuill: React.FC<{rot?: number}> = ({rot = -107}) => <g transform={`translate(57 42) rotate(${rot}) scale(0.105)`}><Quill /></g>;
/** the writer's grip, placed by the WRIST: placed by the pinch, the hand slid back under its own cuff. From the front we see the BACK of his right hand: little finger on the left, first finger on the right, the thumb behind it */
const WRITER: HandPose3 = {...TRUE_HANDS.tripod, anchor: 'wrist', th: {...TRUE_HANDS.tripod.th, t: [0.85, 0.42, -0.05]}, thTo: undefined};
/** from beside the window: the beard, the doublet, the desk. He writes; his left hand keeps the place in the Greek book. A slow drift. */
const Shot7: React.FC<{t: number}> = ({t}) => {
  const u = (t - CUT[7]) / (shotEnd(7) - CUT[7]), k = ease(u), cam: Cam3 = frameAt(0, [0, 1.42, 0], lerp(3.02, 2.9, k), 690, lerp(139, 142, k), 7, 34, lerp(425, 415, k));
  const w = t * 7.4, plan = {...oneHand('l', [-38 + 4 * Math.sin(t * 1.1) + 1.6 * Math.sin(w), -291 + 1.5 * Math.cos(w * 1.3)], {plan: [[0, WRITER]], roll: -35, flex: -8, dev: -14, curl: [-26, -18, -14, -40]}, {at: [150, -286], th: {kind: 'rest', palm: [90, -70]}}), elbows: {l: [-128 + 1.2 * Math.sin(t * 1.1), -321] as Pt}} as HandPlan;
  const him = (p: Fig, arms: boolean) => <LutherFront {...p} x={p.x + 66} y={p.y + 10} arms={arms} t={t} seed={4} turn={0.62} tilt={4} pitch={0.55} lookX={0.35} lookY={0.8} {...hands(plan)} hold={{l: <RigQuill />}} />;
  return <LutherStage t={t} seed="f7" cam={cam} hide={['window', 'right']} light="window" back3={<BoxChair />} front={<LutherDesk t={t} />}
    figure={(p) => him(p, false)} over={(p) => him(p, true)}
    shade={<LampPool id="b7" at={[600, 860]} r={[860, 1200]} dark={0.5} soft={0.42} warm={0.05} t={t} />}
    top={<Label text="LUTHER IN HIDING, 1522" at={CUT[7] + 0.12} until={shotEnd(7)} x={540} y={300} size={58} t={t} />} />;
};

/* ============================================================================================================ SHOT 8: a troubled conscience */
/** from behind: his arms are IN FRONT of him, so his back is drawn over them. One slow breath; the hand goes to his chest. */
const Shot8: React.FC<{t: number}> = ({t}) => {
  const u = (t - CUT[8]) / (shotEnd(8) - CUT[8]), k = ease(u), b = breath(t - CUT[8] + 0.2, 3.4), up = sm(CUT[8] + 0.1, CUT[8] + 0.9, t), cam: Cam3 = frameAt(0, [0, 1.42, 0], lerp(2.62, 2.54, k), 800, lerp(17, 15, k), 8, 34, lerp(630, 640, k));
  // his left arm: the elbow a little out, the forearm forward on the desk, the back of the hand up, the thumb on the side of his middle
  const plan = oneHand('r', [lerp(80, 52, up), lerp(-300, -350, up) - 3 * b], {kind: 'rest', palm: [90, -74], mirror: true} as never, {at: [-188, -330 + 3.7 * b], th: {kind: 'rest', palm: [90, -65], pitch: -35, mirror: true} as never});
  const fig = (p: Fig, layer: 'arms' | 'body') => <Luther {...p} t={t} seed={4} back tilt={-4} shadow={false} layer={layer} {...hands(plan)} elbows={{l: [-146, -325 + 2 * b], r: [136, -319]}} />;
  return <LutherStage t={t} seed="f8" winter cam={cam} hide={['back', 'right']} light="window" eve={0.25} back3={<LutherDesk t={t} />} front={<BoxChair />}
    figure={(p) => <g transform={`translate(0 ${(-4 * b * p.scale).toFixed(2)})`}>{fig(p, 'arms')}{fig(p, 'body')}</g>}
    shade={<LampPool id="b8" at={[440, 800]} r={[900, 1100]} dark={0.5} soft={0.4} warm={0.05} t={t} />}
    top={<Label text="LUTHER, LOOKING BACK IN 1545" at={CUT[8] + 0.12} until={shotEnd(8)} x={540} y={300} size={48} t={t} />} />;
};

/* ============================================================================================================ SHOT 9: the tall shadow */
const PROFILE = {...LUTHER, modern: undefined} as typeof LUTHER;
/** his curls in the side view (the turned rig draws smooth hair), in rig units: `under` = the lumps of the outline, behind the head; without it = what joins them to the hair, and loose locks */
const SideCurls: React.FC<Fig & {under?: boolean; tilt?: number}> = ({x, y, scale, under, tilt = 0}) => {
  const s = scale * FAITH_BODY.luther.heightK, C: [number, number, number][] = Array.from({length: 9}, (_, i) => { const a = ((-108 + i * 18 + 7 * (h1(i, 8) - 0.5)) * Math.PI) / 180, r = 89 + 5 * h1(i, 5); return [2 + r * Math.cos(a), -622 + r * 1.06 * Math.sin(a), 21 + 7 * h1(i, 6)]; });
  const hc = LUTHER.hair!;
  return <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt} 0 -464.6)`} strokeLinecap="round" strokeLinejoin="round">
    {under ? C.map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill={hc} stroke={INK} strokeWidth={14} />) : <>
      <path d={`M ${C.map(([a, b]) => `${a} ${b}`).join(' L ')}`} fill="none" stroke={hc} strokeWidth={34} />{C.map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r - 1} fill={hc} />)}
      {Array.from({length: 17}, (_, i) => { const a = ((-84 + 118 * h1(i, 21)) * Math.PI) / 180, r = 46 + 60 * h1(i, 22), cx = 6 + r * Math.cos(a), cy = -622 + r * Math.sin(a), d = (h1(i, 23) - 0.5) * 50 + (a * 180) / Math.PI + 90; return <path key={i} transform={`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${d.toFixed(1)})`} d="M -16 4 Q -2 -11 17 1 Q 0 -3 -16 4 Z" fill="#4E3626" opacity={0.8} />; })}
    </>}
  </g>;
};
const Shot9: React.FC<{t: number}> = ({t}) => {
  const grow = sm(CUT[9] + 0.3, CUT[9] + 0.9, t), b = breath(t - CUT[9], 3.6), cam: Cam3 = frameAt(0, [0, 1.42, 0], 3.5, 800, -90, 1, 34, 440);
  // his head sinks a little more while he thinks; his near (left) hand lies on the edge of the desk, the palm down: the upper arm hangs from the shoulder, the forearm goes level to the wood.
  // On "never sure" the fingers press and let go; the hand stays on the wood while he breathes. The far arm stays behind his body.
  const bow = lerp(-7, -11.5, sm(CUT[9] + 0.3, CUT[9] + 1.6, t)), press = sm(at('never', 25) - 0.1, at('never', 25) + 0.25, t) * (1 - sm(at('enough', 26), at('enough', 26) + 0.7, t));
  const arm: Partial<LampRigProps> = {hands: {l: [-96, -215], r: [118, -298 + 1.5 * press + 2.8 * b]}, elbows: {r: [122, -304 + 1.6 * b]}, trueHand: {r: {kind: 'rest', palm: [90, -45], flex: 12 - 7 * press, curl: [6 * press, 7 * press, 8 * press, 9 * press]}, l: {kind: 'relaxed'}}} as Partial<LampRigProps>;
  const cut = React.useId().replace(/[^a-zA-Z0-9]/g, ''), figure = (p: Fig) => <g clipPath={`url(#${cut}${Math.round(p.scale * 1000)})`}><clipPath id={`${cut}${Math.round(p.scale * 1000)}`} clipPathUnits="userSpaceOnUse"><rect x={-600} y={-600} width={2400} height={p.y + 600 - 34 * p.scale} /></clipPath><SideCurls {...p} tilt={bow} under /><LampRig look={PROFILE} {...FAITH_BODY.luther} {...p} t={t} seed={4} alive="breath" turned={-88} pitch={0.35} lookY={0.9} eyesClosed={0.3} tilt={bow} shadow={false} {...arm} /><SideCurls {...p} tilt={bow} /></g>;
  const fl = 1 + 0.01 * Math.sin(t * 7.1) + 0.006 * Math.sin(t * 11.7), p0 = roomPx(cam, [0, 0, 0]), near = (p: Fig): Fig => ({...p, x: p.x - 34});
  return <LutherStage t={t} seed="f9" winter cam={cam} hide={['left', 'window']} light="candle" eve={1} back3={<><LutherDesk t={t} glow={1.3} /><BoxChair sides={[1]} back={false} /></>} front={<BoxChair sides={[-1]} />}
    wash={<LampstandStyle people="2027"><g opacity={0.7 + 0.03 * grow}><defs><filter id="s9" filterUnits="userSpaceOnUse" x={-200} y={-200} width={1500} height={2300} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.04  0 0 0 0 0.025  0 0 0 0 0.025  0 0 0 1 0" /><feGaussianBlur stdDeviation={7} /></filter></defs>
      <linearGradient id="s9g" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={1240} y2={1540}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient><mask id="s9m" maskUnits="userSpaceOnUse" x={-200} y={-200} width={1500} height={2300}><rect x={-200} y={-200} width={1500} height={2300} fill="url(#s9g)" /></mask>
      <g mask="url(#s9m)"><g filter="url(#s9)">{figure({x: p0.x + 372, y: p0.y + 20, scale: p0.scale * 1.22 * fl * (1 + 0.03 * grow)})}</g></g></g>
      <defs><radialGradient id="s9h"><stop offset="0" stopColor="#05070B" stopOpacity={0.62} /><stop offset="1" stopColor="#05070B" stopOpacity={0} /></radialGradient></defs><ellipse cx={p0.x - 206} cy={p0.y - 393} rx={74} ry={13} fill="url(#s9h)" /></LampstandStyle>}
    figure={(p) => <g transform={`translate(0 ${(-3 * b * p.scale).toFixed(2)})`}>{figure(near(p))}</g>}
    shade={<LampPool id="b9" at={[480, 860]} r={[940, 1100]} dark={0.55} soft={0.4} warm={0.1} t={t} />} />;
};

/* ============================================================================================================ the desk from above (shots 10, 11, 25, 28, 29) */
/** the sheet of shot 11 under the camera: THROUGH FAITH, the longest line, runs from x 90 to 872 (clear of the buttons), the foot of ALONE is on y 700 */
const LINE_CAM: PlaneCam = {look: [QL.alone.x, QL.alone.y], to: [142, 700], s: 0.59, rx: 10, rz: -1.4, d: 3200};
const inkPot = (x: number, y: number, k: number) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <ellipse cx={14} cy={22} rx={120} ry={104} fill="#0A0604" opacity={0.5} />
    <circle r={104} fill="#5C564C" stroke={INK} strokeWidth={9} /><circle r={104} fill="none" stroke="#8B8374" strokeWidth={10} strokeDasharray="150 600" strokeDashoffset={-330} opacity={0.7} />
    <circle r={62} fill="#3A352E" stroke={INK} strokeWidth={8} /><circle r={48} fill="#0E0A08" /><path d="M -30 -18 Q -14 -36 12 -34" fill="none" stroke="#D8C9A8" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
  </g>
);
/** THE DESK IN WINTER DAYLIGHT, in plane units: grey-brown boards with grain, a knot or two, a dark joint between them (the same boards as TableTop, in the cold light of shots 8 and 9) */
const COLD = {base: '#4C4A49', dark: '#3E3D3E', light: '#5B5855', line: '#1D1E21'};
const WinterTop: React.FC<{x: number; y: number; w?: number; h?: number; board?: number; seed?: number}> = React.memo(({x, y, w = 8000, h = 7500, board = 920, seed = 6}) => (
  <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
    {Array.from({length: Math.ceil(h / board)}, (_, i) => {
      const y0 = i * board, k = seed * 31 + i * 7, kx = w * (0.2 + 0.6 * h1(k, 5)), n = (v: number) => v.toFixed(1);
      return <g key={i}>
        <rect x={0} y={y0} width={w} height={board} fill={h1(k) > 0.6 ? COLD.light : h1(k) > 0.28 ? COLD.base : COLD.dark} />
        {Array.from({length: 9}, (_u, q) => { const yy = y0 + ((q + 0.5 + (h1(k + q, 2) - 0.5) * 0.7) * board) / 9, a = 26 + 40 * h1(k + q, 3), near = Math.exp(-Math.pow((yy - y0 - board / 2) / (board * 0.22), 2));
          return <path key={q} d={`M 0 ${n(yy)} C ${n(w * 0.18)} ${n(yy - a)}, ${n(kx - 900)} ${n(yy + a * 0.6)}, ${n(kx)} ${n(yy + (yy > y0 + board / 2 ? 1 : -1) * near * 120)} S ${n(w * 0.86)} ${n(yy - a * 0.7)}, ${w} ${n(yy + a * 0.3)}`} fill="none" stroke={h1(k + q, 4) > 0.35 ? COLD.line : '#77756F'} strokeOpacity={0.16 + 0.2 * h1(k + q, 6)} strokeWidth={6 + 16 * h1(k + q, 7)} />; })}
        {h1(k, 8) > 0.45 && <g transform={`translate(${n(kx)} ${n(y0 + board / 2)}) rotate(4)`}><ellipse rx={150} ry={62} fill={COLD.dark} /><ellipse rx={92} ry={36} fill={COLD.line} opacity={0.6} /></g>}
        <rect x={0} y={y0 - 12} width={w} height={24} fill={COLD.line} /><rect x={0} y={y0 + 12} width={w} height={12} fill="#85868A" opacity={0.4} />
      </g>;
    })}
  </svg>
));
/** the snow light of the window (beyond the desk, to his left = the upper left of the picture) on the bare wood, and the small warm light of the candle at the left edge. It lies UNDER the papers
    and the hands, so paper stays cream and skin keeps its hue; `candle`: [x, y] px */
const DeskLight: React.FC<{id: string; candle?: Pt; t: number}> = ({id, candle, t}) => { const f = 1 + 0.03 * Math.sin(t * 7.1) + 0.02 * Math.sin(t * 11.7); return (
  <Svg><defs>
    <linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1={120} y1={0} x2={760} y2={1500}><stop offset="0" stopColor="#86AEDC" stopOpacity={0.46} /><stop offset="0.5" stopColor="#5F86B4" stopOpacity={0.3} /><stop offset="1" stopColor="#32496A" stopOpacity={0.34} /></linearGradient>
    {candle && <radialGradient id={`${id}c`} gradientUnits="userSpaceOnUse" cx={candle[0]} cy={candle[1]} r={330 * f}><stop offset="0" stopColor="#FFB45A" stopOpacity={0.55} /><stop offset="0.45" stopColor="#F09A42" stopOpacity={0.2} /><stop offset="1" stopColor="#F09A42" stopOpacity={0} /></radialGradient>}
  </defs><rect width={1080} height={1920} fill={`url(#${id}w)`} />{candle && <rect width={1080} height={1920} fill={`url(#${id}c)`} />}</Svg>); };
/** the same candle on what lies over the wood */
const CandleOn: React.FC<{id: string; at: Pt; r?: number; t: number}> = ({id, at: p, r = 360, t}) => { const f = 1 + 0.03 * Math.sin(t * 7.1) + 0.02 * Math.sin(t * 11.7); return (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'soft-light'}}><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={p[0]} cy={p[1]} r={r * f}><stop offset="0" stopColor="#FFB45A" stopOpacity={0.75} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient><rect width={1080} height={1920} fill={`url(#${id})`} /></svg>); };
/** the desk top of the Wartburg with the lower edge of the Greek book beyond the sheet; `children` lie on it in the sheet's own plane units */
const Desk: React.FC<{cam: PlaneCam; children: React.ReactNode; book?: boolean; pot?: boolean; t: number; id: string; candle?: Pt}> = ({cam, children, book = true, pot = true, t, id, candle}) => (
  <>
    <Plane cam={cam}><WinterTop x={-3200} y={-2600} /></Plane>
    <DeskLight id={id} candle={candle} t={t} />
    <Plane cam={cam}>
      {book && <div style={{position: 'absolute', left: -420, top: -2330, transform: 'rotate(4deg)', transformOrigin: '0 100%'}}><GreekBook /></div>}
      {pot && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={10} height={10}>{inkPot(1290, -190, 1.15)}</svg>}
      {children}
    </Plane>
  </>
);
/** the small old words of the sheet as proof: `alleyn` comes with the word it belongs to */
const OldWords: React.FC<{alleyn: number; dust?: number; faint?: number}> = ({alleyn, dust = 0, faint = 1}) => (
  <g opacity={faint} fontFamily={SERIF} fontWeight={600} fontSize={62} fill="#7C6748"><text x={QL.alone.x + 8} y={QL.alone.y + 92} opacity={0.9 * alleyn * (1 - dust)}>alleyn</text><text x={QL.through.x + 4} y={QL.through.y + 92} opacity={0.9}>durch den</text><text x={QL.faith.x + 4} y={QL.faith.y + 92} opacity={0.9}>glawben</text></g>
);

/* ============================================================================================================ SHOT 10: Paul's line */
const Shot10: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const u = ease((t - CUT[10]) / (shotEnd(10) - CUT[10])), T = at("Paul's line", 29), cam: PlaneCam = {look: [GB.x + 560, GB.y], to: [555, lerp(925, 905, u)], s: lerp(0.72, 0.75, u), rx: 16, rz: 1.6, d: 2800};
  // the finger runs down the page, line after line, and stops under the one line; one tap on "line"
  const run = sm(CUT[10] + 0.1, T + 0.05, t), tap = Math.max(0, 1 - Math.abs(t - at('line', 29.5)) / 0.12), v = lerp(-7.6, 2.15, run), x = 0.4 + 0.05 * Math.sin(run * 9) * (1 - run), tip = planePoint(cam, greekLinePoint(x, v)), lift = 0.14 * (1 - run) + 0.12 * sm(at('line', 29.5) - 0.3, at('line', 29.5) - 0.12, t) * (1 - tap) * (1 - sm(at('line', 29.5), at('line', 29.5) + 0.2, t));
  return (
    <AbsoluteFill style={{background: '#0E131B'}}>
      <Plane cam={cam}><WinterTop x={-4200} y={-3200} w={11000} h={10500} /></Plane><DeskLight id="b10d" candle={[-60, 300]} t={t} />
      <Plane cam={cam}><GreekBook k={sm(T, T + 0.5, t)} /></Plane>
      <Svg><PointHand tip={[tip[0], tip[1] - 26 * lift]} ang={-62 + 4 * run} hand="l" L={640} t={t} press={run * (0.5 + 0.5 * tap)} lift={lift} bend={5} skin={LUTHER_SKIN} shade={LUTHER_SHADE} sleeve={{kind: 'doublet', color: DOUBLET}} uid="b10" /></Svg>
      <LampPool id="b10l" at={[470, 860]} r={[900, 900]} dark={0.62} soft={0.36} top={[420, 0.4]} warm={0.02} t={t} /><CandleOn id="b10c" at={[-60, 300]} r={520} t={t} />
      <VerseCard refText="Romans 3:28" note="ESV" text="For we hold that one is justified by faith apart from works of the law." words={wordsF} from={30.4} to={32.6} at={at("We're", 30) - 0.1} y={470} t={t} />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOT 11: THE HERO MOMENT */
/** seconds of the video: the times of the brief, section 5 */
export const HERO = {look: CUT[11] + 0.45, body: CUT[11] + 0.55, wind: CUT[11] + 0.95, down: CUT[11] + 1.48, whole: CUT[11] + 2.28, settled: CUT[11] + 2.5, camera: CUT[11] + 2.18} as const;
/** how much of ALONE is written */
export const aloneAt = (t: number) => { const u = c01((t - HERO.down) / (HERO.whole - HERO.down)); return u + 0.035 * Math.sin(2 * Math.PI * u); };
const heroCam = (t: number): PlaneCam => { const k = ease((t - CUT[11]) / (HERO.camera - CUT[11])), b = 0.0012 * Math.sin((t - HERO.camera) * 1.6) * c01((t - HERO.camera) * 2); return {...LINE_CAM, s: LINE_CAM.s * (lerp(0.962, 1, k) + b)}; };
const Shot11: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const cam = heroCam(t), w = aloneAt(t), start = penAt(QL.alone, 0).p;
  const slow = (k: number): Pt => { let x = 0, y = 0; for (let i = -4; i <= 4; i++) { const q = penAt(QL.alone, c01(k + i * 0.035)).p; x += q[0] / 9; y += q[1] / 9; } return [x, y]; };
  const now = penAt(QL.alone, w), sl = slow(w), wr = sm(HERO.down - 0.02, HERO.down + 0.1, t) * (1 - sm(HERO.whole, HERO.whole + 0.12, t));
  // before: it hangs over the place, waits, draws back a little (the wind-up) and comes down; after: it lifts and goes to the side, so the word stands free
  const wait: Pt = [118, -92], up = 1 - sm(HERO.down - 0.2, HERO.down, t), wind = sm(HERO.body, HERO.wind, t) * up, off = sm(HERO.whole + 0.03, HERO.settled + 0.32, t);
  let nib = planePoint(cam, t < HERO.down ? start : now.p);
  nib = [nib[0] + up * (wait[0] + 5 * Math.sin(t * 2.3) + 26 * wind) + off * 75 + 60 * Math.sin(Math.PI * off), nib[1] + up * (wait[1] + 4 * Math.sin(t * 3.1) - 34 * wind) - Math.sin(Math.PI * Math.min(1, off * 1.4)) * 20 + off * 400 - (now.down || wr < 0.5 ? 0 : 5)];
  const slp = planePoint(cam, sl), np = planePoint(cam, now.p), lag: Pt = [(slp[0] - np[0]) * wr * 0.9, (slp[1] - np[1]) * wr * 0.9], lift = Math.max(0.5 * up + 0.2 * wind, 0.42 * off);
  const wet = 1 - 0.12 * sm(HERO.settled, shotEnd(11), t);
  return (
    <AbsoluteFill style={{background: '#0E131B'}}>
      <Desk cam={cam} id="b11d" candle={[-50, 330]} t={t}><QuillLine alone={w} wet={wet} old={0} t={t}><OldWords alleyn={sm(HERO.whole + 0.12, HERO.settled + 0.1, t)} /></QuillLine></Desk>
      <Svg><QuillHand nib={nib} k={0.6} lag={lag} rot={14 + 3 * off - 2 * wind} lift={lift} grip={lerp(0.2, 1, sm(HERO.look, HERO.wind, t)) * (1 - 0.6 * off)} pen={-4 * wind + 5 * off} t={t} uid="b11" /></Svg>
      <LampPool id="b11l" at={[430, 640]} r={[930, 900]} dark={0.62} soft={0.4} warm={0.02} t={t} /><CandleOn id="b11c" at={[-50, 330]} t={t} />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOT 25: Luther's own words */
/** quick running lines that nobody is meant to read: the loops of a pen in words of different length, `k` 0..1 written. Returns the path and where the pen is (plane units) */
const running = (x0: number, y: number, w: number, k: number, seed: number) => {
  const LET = Math.round(w / 25), N = LET * 10, end = N * c01(k), parts: string[] = [];
  let gap = 4 + Math.floor(h1(seed, 1) * 5), run = 0; const space = new Set<number>();
  for (let l = 0; l < LET; l++) { if (run === gap) { space.add(l); run = 0; gap = 2 + Math.floor(h1(l, seed + 2) * 7); } else run++; }
  const pt = (i: number): Pt => { const l = Math.floor(i / 10), th = (i / 10) * 2 * Math.PI, tall = h1(l, seed + 5) > 0.74 ? 2.1 : 0.75 + 0.4 * h1(l, seed + 6); return [x0 + (w * i) / N + 9 * Math.sin(th), y - (space.has(l) ? 0 : 13 * tall * (1 - Math.cos(th))) + 2 * Math.sin(i * 0.05 + seed)]; };
  let open = false;
  for (let i = 0; i <= end; i++) { if (space.has(Math.floor(i / 10))) { open = false; continue; } const p = pt(i); parts.push(`${open ? 'L' : 'M'} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`); open = true; }
  return {d: parts.join(' '), pen: pt(end)};
};
/** his LEFT hand, flat on the sheet: four fingers side by side, the thumb on the right (toward his middle), the forearm from the lower left. RestHand, and one line it lacks: the edge of the ball of the thumb */
const SheetHand: React.FC<{tip: Pt; ang: number; L: number; t: number}> = ({tip, ang, L, t}) => (
  <g><RestHand tip={tip} ang={ang} hand="l" L={L} t={t} press={0.6} bend={6} skin={LUTHER_SKIN} shade={LUTHER_SHADE} sleeve={{kind: 'doublet', color: DOUBLET}} uid="b25r" />
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${ang + 34}) scale(${-L / 950} ${L / 950}) translate(393.3 414.9)`}><path d="M -179 -197 Q -181 -172 -170 -152" fill="#DBAD84" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g></g>
);
const Shot25: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const u = ease((t - CUT[25]) / (shotEnd(25) - CUT[25])), cam: PlaneCam = {...LINE_CAM, s: 0.655, look: [184, 560], to: [lerp(150, 112, u), 860], rz: -3.4}, w = c01((t - CUT[25] + 1.2) / (shotEnd(25) - CUT[25] + 2.2));
  const L = [running(545, 330, 810, 1, 1), running(545, 450, 760, 1, 2), running(545, 570, 820, w, 3)], nib = planePoint(cam, L[2].pen), A = at('Real', 72) - 0.1, k = c01((t - A) * 6);
  const hold = planePoint(cam, [545, 1005]);
  return (
    <AbsoluteFill style={{background: '#0E131B'}}>
      <Desk cam={cam} book={false} pot={false} id="b25d" candle={[-60, 560]} t={t}><QuillLine sheet alone={0} through={0} faith={0} old={0} t={t}>{L.map((q, i) => <path key={i} d={q.d} fill="none" stroke={i === 2 ? '#1D1510' : '#5A4630'} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />)}</QuillLine></Desk>
      <Svg><SheetHand tip={hold} ang={-12} L={620} t={t} /><QuillHand nib={nib} k={0.6} rot={14} grip={0.15} len={900} t={t} uid="b25" /></Svg>
      <LampPool id="b25l" at={[470, 820]} r={[980, 980]} dark={0.55} soft={0.45} top={[640, 0.45]} warm={0.02} t={t} /><CandleOn id="b25c" at={[-60, 560]} t={t} />
      <Label text="LUTHER, PREFACE TO ROMANS" at={CUT[25] + 0.1} until={shotEnd(25)} x={540} y={296} size={52} t={t} />
      {t >= A && <div style={{position: 'absolute', left: 90, top: 352, width: 900, boxSizing: 'border-box', transform: `scale(${lerp(0.93, 1, ease(k)).toFixed(4)})`, background: '#FBF5E4', borderRadius: 14, boxShadow: `0 0 0 5px ${INK}, 0 16px 34px rgba(0,0,0,0.5)`, padding: '20px 30px 24px', textAlign: 'center', fontFamily: FONT.caption, fontWeight: 800, fontSize: 70, lineHeight: 1.12, color: INK}}>
        <span data-txt="verse" data-cap="0.7">{'\u201CIt is impossible'}<br />{'that '}<span style={{color: RED}}>faith</span>{' ever stop'}<br /><span style={{color: RED}}>doing good</span>{'.\u201D'}</span></div>}
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOTS 28, 29: the word lifts */
const Shot28: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const k = sm(at('faith', 82.4) - 0.1, at('faith', 82.4) + 0.35, t), u = c01((t - CUT[28]) / (shotEnd(28) - CUT[28])), cam: PlaneCam = {look: [QL.faith.x, QL.faith.y], to: [108, 760], /* a slow creep in on the word as it is said: the shot never stands dead */ s: lerp(1.54, 1.66, 0.6 * u + 0.4 * ease(u)), rx: 12, rz: -1.4, d: 3200};
  return (
    <AbsoluteFill style={{background: '#0E131B'}}>
      <Desk cam={cam} book={false} pot={false} id="b28d" t={t}><QuillLine old={0} faithK={0.35 + 0.65 * k} t={t}><OldWords alleyn={1} faint={0.55} /></QuillLine></Desk>
      <LampPool id="b28" at={[480, 740]} r={[1000, 820]} dark={0.86} soft={0.3} warm={0.24} top={[430, 0.97]} t={t} />
    </AbsoluteFill>
  );
};
export const LIFT = {dry: at('alone', 84), go: at('behind', 84.5), gone: at('alive', 86.5)} as const;
const Shot29: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const u = ease((t - LIFT.go) / (shotEnd(29) - LIFT.go)), cam = camLerp(LINE_CAM, {...LINE_CAM, look: [753, QL.faith.y], to: [482, 830], s: 0.592}, u), dry = sm(LIFT.dry - 0.05, LIFT.go + 0.2, t), dust = c01((t - LIFT.go) / (LIFT.gone - LIFT.go));
  return (
    <AbsoluteFill style={{background: '#0E131B'}}>
      <Desk cam={cam} id="b29d" candle={[-50, 330]} t={t}><QuillLine wet={1 - dry} pale={0.45 * dry} dust={dust} old={0} faithK={0.35 + 0.65 * u} t={t}><OldWords alleyn={1} dust={sm(0, 0.6, dust)} /></QuillLine></Desk>
      <LampPool id="b29" at={[lerp(470, 770, u), lerp(700, 800, u)]} r={[lerp(930, 640, u), lerp(860, 560, u)]} dark={0.72} soft={0.4} warm={0.05} t={t} />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ what the video mounts */
const SHOTS: [number, React.FC<{t: number}>][] = [[7, Shot7], [8, Shot8], [9, Shot9], [10, Shot10], [11, Shot11], [25, Shot25], [28, Shot28], [29, Shot29]];
/** the frames of this group: [from, to) */
export const B_RANGES: [number, number][] = [[shotFrames(7)[0], shotFrames(11)[1]], [shotFrames(25)[0], shotFrames(25)[1]], [shotFrames(28)[0], shotFrames(29)[1]]];
/** seconds in which a card of these shots already says the words (no caption) */
export const B_QUIET: [number, number][] = [[at("We're", 30) - 0.1, shotEnd(10)], [at('Real', 72) - 0.1, shotEnd(25)]];
export const FaithShotsB: React.FC<{t: number}> = ({t}) => {
  const f = Math.round(t * FPS), s = SHOTS.find(([n]) => { const [a, b] = shotFrames(n); return f >= a && f < b; });
  if (!s) return null;
  const S = s[1];
  return <S t={t} />;
};
