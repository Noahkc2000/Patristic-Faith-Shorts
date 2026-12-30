/* "faith", GROUP B: the Wartburg (shots 7, 8, 9, 10, 11, 25, 28, 29). Brief: docs/faith/build_brief.md; the room: FaithLutherRoom.tsx; the hand with the
   quill: FaithQuillHand.tsx. One export, FaithShotsB: it draws the shot of the video second `t` and nothing outside the group's frames. No captions, no sound.
   Shot 11 is THE HERO MOMENT: ALONE is written stroke by stroke on the times of the brief, section 5 (HERO below). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT} from '../theme';
import {LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {frameAt, type Cam3} from '../engine/camera/Lens';
import {oneHand, rigProps, type HandPlan} from '../engine/hands/TwoHands';
import {Label} from '../engine/words/WordsKit';
import {FAITH_BODY, LUTHER, Luther} from './FaithCast';
import {CUT, FPS, GREEK_AT, T_SHUT, at, shotEnd, shotFrames} from './faithTimes';
import {useV2} from './FaithV2';
import {PointHand, RestHand} from './FaithHand';
import {BoxChair, LutherDesk, LutherStage, SEAT, roomPx} from './FaithLutherRoom';
import {GB, GreekBook, INK, LampPool, Plane, QL, QuillLine, RED, SERIF, c01, camLerp, ease, h1, greekLinePoint, lerp, penAt, planePoint, sm, mixHex, useFaithFonts, type PlaneCam, type Pt} from './FaithPaper';
import {DOUBLET, LUTHER_SHADE, LUTHER_SKIN, Quill, QuillHand} from './FaithQuillHand';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
const hands = (p: HandPlan) => rigProps(p) as Partial<LampRigProps>;
/** his slow breath: 0..1, one every `len` seconds */
const breath = (t: number, len = 4.2) => 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / len);
type Fig = {x: number; y: number; scale: number};

/* ============================================================================================================ SHOT 7: the room */
/** Luther from the front, whole: the rig draws him with JOINED shoulders, the buttons lie on the doublet, and the arms (from the middle of the upper arm down) come once more
    over the buttons and, with `arms`, over the desk. The rig puts the shade of the face and the coat on the RIGHT of the picture; the candle stands on the right, so the rig is
    drawn MIRRORED (`flip`): the shade falls on his other side. Every value here is still given as the picture shows it (l = the left of the picture). */
const LutherFront: React.FC<Partial<LampRigProps> & Fig & {t: number; arms?: boolean}> = ({arms, turn: pt = 0, tilt = 0, lookX = 0, hands: H, elbows: E, trueHand: TH, hold, ...p}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, ''), s = p.scale * FAITH_BODY.luther.heightK, turn = pt as number, m = (q?: readonly number[]) => (q ? ([-q[0], q[1]] as Pt) : undefined);
  const mir = {turn: -turn, tilt: -(tilt as number), lookX: -(lookX as number), hands: H && {l: m(H.r), r: m(H.l)}, elbows: E && {l: m(E.r), r: m(E.l)}, trueHand: TH && {l: TH.r, r: TH.l}, hold: hold && {...(hold.r ? {l: <g transform="scale(-1 1)">{hold.r}</g>} : {}), ...(hold.l ? {r: <g transform="scale(-1 1)">{hold.l}</g>} : {})}} as Partial<LampRigProps>;
  const rig = (layer?: 'arms') => <LampRig look={LUTHER} {...FAITH_BODY.luther} {...p} {...mir} flip shadow={false} {...(layer ? {layer} : {})} />;
  const low = <><linearGradient id={`${id}g`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={p.y - 352 * s} y2={p.y - 328 * s}><stop offset="0" stopColor="#000" /><stop offset="1" stopColor="#fff" /></linearGradient><mask id={id} maskUnits="userSpaceOnUse" x={p.x - 400 * s} y={p.y - 352 * s} width={800 * s} height={420 * s}><rect x={p.x - 400 * s} y={p.y - 352 * s} width={800 * s} height={420 * s} fill={`url(#${id}g)`} /></mask><g mask={`url(#${id})`}>{rig('arms')}</g></>;
  return arms ? low : <g><clipPath id={`${id}u`} clipPathUnits="userSpaceOnUse"><rect x={p.x - 500 * s} y={p.y - 1000 * s} width={1000 * s} height={960 * s} /></clipPath><g clipPath={`url(#${id}u)`}>{rig()}</g><g transform={`translate(${p.x} ${p.y}) scale(${s})`}><path d={`M ${20 * turn} -392 Q ${40 * turn} -320 ${34 * turn} -196`} fill="none" stroke="#1D1B1A" strokeWidth={4} />{[-352, -318, -284, -250].map((y, i) => <circle key={y} cx={(38 - i) * turn + 9} cy={y} r={6.2} fill="#5B5450" stroke={INK} strokeWidth={3} />)}</g>{low}</g>;
};
/** HIS WRITING HAND at the size of the whole figure, rig units from the wrist, as we see it from across the desk: the BACK of a right hand, the forearm from the upper left.
    Order from the far side (right) to the near side (left): THUMB, the quill, FIRST FINGER, MIDDLE FINGER under the shaft, the last two curled = five digits. The shaft is held between
    the pad of the thumb and the first two fingers and rests in the web of the hand. The rig's own hand could not close its thumb on a pen. */
const WriterHand: React.FC = () => {
  const v2 = useV2(); // version 2: the pen is pinched between the thumb and the first finger, its point comes out at the fingertips and its shaft rises behind the thumb (it ran through the fist and came out at the little finger)
  const D: Record<string, {p: Pt[]; w: number}> = {thumb: {p: [[6, -4], [27, -10], [48, 0], [58, 18]], w: 13}, small: {p: [[10, 19], [19, 34], [27, 41]], w: 12}, ring: {p: [[16, 15], [28, 30], [37, 38]], w: 13}, middle: {p: [[22, 8], [36, 23], [48, 35]], w: 13.5}, index: {p: [[27, 1], [40, 12], [49, 27]], w: 13.5}};
  const line = (q: Pt[]) => q.length === 4 ? `M ${q[0]} C ${q[1]} ${q[2]} ${q[3]}` : `M ${q[0]} Q ${q[1]} ${q[2]}`, palm = 'M -10 -13 L 8 -13 C 20 -11, 32 -5, 34 3 C 32 13, 24 22, 15 26 C 6 24, -2 18, -10 15 Z', brown = mixHex(LUTHER_SHADE, '#4A1E10', 0.5);
  const digit = (k: string) => <g key={k}><path d={line(D[k].p)} stroke={brown} strokeWidth={D[k].w + 5} /><path d={line(D[k].p)} stroke={LUTHER_SKIN} strokeWidth={D[k].w} /></g>;
  return (
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {Object.values(D).map((q, i) => <path key={i} d={line(q.p)} stroke={INK} strokeWidth={q.w + 14} />)}<path d={palm} fill={INK} stroke={INK} strokeWidth={14} />
      {digit('thumb')}
      <path d={palm} fill={LUTHER_SKIN} stroke={brown} strokeWidth={5} />
      <g transform={v2 ? 'translate(64 34) rotate(-124) scale(0.105)' : 'translate(62 46) rotate(-116) scale(0.105)'}><Quill /></g>{v2 && digit('thumb')}
      {['small', 'ring', 'middle', 'index'].map(digit)}
      <path d={palm} fill={LUTHER_SKIN} /><path d="M -10 15 C -2 18, 6 24, 15 26" stroke={LUTHER_SHADE} strokeWidth={5} />
      <path d="M 24 -2 Q 31 1 32 6 M 19 6 Q 26 9 27 14" stroke={LUTHER_SHADE} strokeWidth={2.6} />
    </g>
  );
};
/** from beside the window: the beard, the doublet, the desk. He writes; his left hand keeps the place in the Greek book. A slow drift. */
const Shot7: React.FC<{t: number}> = ({t}) => {
  const u = (t - CUT[7]) / (shotEnd(7) - CUT[7]), k = ease(u), cam: Cam3 = frameAt(0, [0, 1.42, 0], lerp(3.02, 2.9, k), 690, lerp(139, 142, k), 7, 34, lerp(425, 415, k));
  const w = t * 7.4, plan = {...oneHand('l', [-38 + 4 * Math.sin(t * 1.1) + 1.6 * Math.sin(w), -291 + 1.5 * Math.cos(w * 1.3)], {kind: 'rest', size: 0.01}, {at: [150, -286], th: {kind: 'rest', palm: [90, -70]}}), elbows: {l: [-128 + 1.2 * Math.sin(t * 1.1), -321] as Pt}} as HandPlan;
  const him = (p: Fig, arms: boolean) => <LutherFront {...p} x={p.x + 66} y={p.y + 10} arms={arms} t={t} seed={4} turn={0.62} tilt={4} pitch={0.55} lookX={0.35} lookY={0.8} {...hands(plan)} hold={{l: <WriterHand />}} />;
  return <LutherStage t={t} seed="f7" cam={cam} hide={['window', 'right']} light="candle" back3={<BoxChair />} front={<LutherDesk t={t} />}
    figure={(p) => him(p, false)} over={(p) => him(p, true)}
    shade={<LampPool id="b7" at={[600, 860]} r={[860, 1200]} dark={0.5} soft={0.42} warm={0.05} t={t} />}
    top={<Label text="LUTHER IN HIDING, 1522" at={CUT[7] + 0.12} until={shotEnd(7)} x={540} y={300} size={58} t={t} />} />;
};

/* ============================================================================================================ SHOT 12b: he said so himself */
/** Clarity and camera pass, 2026-12-28. "…and Luther said so himself": strangers asked "said WHAT?", and six flat pages ran in a row with no face. So the
    last 1.9 s of shot 12 is HIM, close, at the same desk by the same candle: the quill is still, his eyes lift from the page on "himself". The camera does
    not move (his own words are the thing to read). The card gives his words from the later letter; the picture is the man of 1522, and the label says so. */
const Shot12b: React.FC<{t: number; /** version 2: how far his eyes are up (0..1) and his own spoken words; no card of the first cut */ v2?: {up: number; says?: unknown; push?: number}}> = ({t, v2}) => {
  const cam: Cam3 = frameAt(0, [0, 1.42, 0], 2.02 - 0.1 * (v2?.push ?? 0), 905, 139, 7, 34, 520), up = v2 ? v2.up : ease(c01((t - at('himself', 38.6) + 0.12) / 0.34)), A = GREEK_AT + 0.08, k = ease(c01((t - A) * 6));
  const plan = {...oneHand('l', [-38, -291], {kind: 'rest', size: 0.01}, {at: [150, -286], th: {kind: 'rest', palm: [90, -70]}}), elbows: {l: [-128, -321] as Pt}} as HandPlan;
  const him = (p: Fig, arms: boolean) => <LutherFront {...p} x={p.x + 66} y={p.y + 10} arms={arms} t={t} seed={4} turn={0.62} tilt={lerp(4, 1.5, up)} pitch={lerp(0.5, 0.12, up)} lookX={lerp(0.35, 0.1, up)} lookY={lerp(0.8, 0.05, up)} {...hands(plan)} hold={{l: <WriterHand />}} {...(v2?.says ? {says: v2.says as never} : {})} />;
  return <LutherStage t={t} seed="f12b" cam={cam} hide={['window', 'right']} light="candle" back3={<BoxChair />} front={<LutherDesk t={t} />}
    figure={(p) => him(p, false)} over={(p) => him(p, true)}
    shade={<LampPool id="b12b" at={[560, 900]} r={[900, 1240]} dark={0.5} soft={0.42} warm={0.05} t={t} />}
    top={v2 ? null : <><Label text="LUTHER, IN A LATER LETTER:" at={GREEK_AT + 0.04} until={shotEnd(12)} x={540} y={292} size={46} anchor="middle" t={t} />
      {t >= A && <div style={{position: 'absolute', left: 110, top: 346, width: 860, boxSizing: 'border-box', transform: `scale(${lerp(0.93, 1, k).toFixed(4)})`, background: '#FBF5E4', borderRadius: 14, boxShadow: `0 0 0 5px ${INK}, 0 16px 34px rgba(0,0,0,0.5)`, padding: '18px 24px 22px', textAlign: 'center', fontFamily: FONT.caption, fontWeight: 800, fontSize: 68, lineHeight: 1.12, color: INK}}>
        <span data-txt="verse" data-cap="0.7">{'\u201C\u2026the word \u2026 is'}<br /><span style={{color: RED}}>not in the Greek</span>{'\u2026\u201D'}</span></div>}</>} />;
};

/* ============================================================================================================ SHOT 8: a troubled conscience */
/** his short dark hair from behind, the hair of the front view: smooth, close to the skull, it ends over the collar and the nape shows. Head units (skull: middle 0, -605) */
const ShortRear: React.FC<{ink: number; beard?: boolean}> = ({ink, beard}) => {
  const hc = LUTHER.hair!, bc = LUTHER.beardColor!, n = (v: number) => v.toFixed(1);
  const top = Array.from({length: 41}, (_, i) => { const a = ((-98 + (i * 196) / 40) * Math.PI) / 180, k = 3 + 2.2 * Math.abs(Math.sin(a * 3.1 + 0.6)); return `${n((107 + k) * Math.sin(a))} ${n(-605 - (137 + k) * Math.cos(a))}`; }).join(' L ');
  const cap = `M ${top} C 103 -566, 95 -545, 82 -528 C 74 -517, 62 -511, 50 -508 Q 42 -511 34 -505 Q 24 -508 14 -502 Q 4 -506 -7 -502 Q -18 -507 -28 -504 Q -38 -510 -50 -508 C -62 -511, -74 -517, -82 -528 C -95 -545, -103 -566, -107 -586 Z`;
  const hair = Array.from({length: 46}, (_, i) => { const a = 2 * Math.PI * h1(i, 71), r = 18 + 92 * Math.sqrt(h1(i, 72)), x0 = 10 + r * Math.sin(a) * 0.9, y0 = -668 + r * 1.35 * Math.cos(a) * 0.95, b = a - 0.35, l = 17 + 10 * h1(i, 73), x1 = x0 + Math.sin(b) * l, y1 = y0 + Math.cos(b) * l; return y0 < -676 || Math.hypot(x1 / 98, (y1 + 612) / 118) > 1 || Math.hypot(x0 / 98, (y0 + 612) / 118) > 1 ? '' : `M ${n(x0)} ${n(y0)} Q ${n((x0 + x1) / 2 + 3 * Math.cos(b))} ${n((y0 + y1) / 2 - 3 * Math.sin(b))} ${n(x1)} ${n(y1)}`; }).join(' ');
  // the edges of the beard at the jaws: behind the neck, so nothing of the wall shows between them
  if (beard) return <g strokeLinejoin="round">{[-1, 1].map((g) => <path key={g} d={`M ${g * 100} -574 C ${g * 111} -562, ${g * 105} -540, ${g * 90} -520 C ${g * 78} -504, ${g * 60} -488, ${g * 40} -476 L ${g * 20} -476 L ${g * 20} -540 Z`} fill={bc} stroke={INK} strokeWidth={ink} />)}</g>;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d={cap} fill={hc} stroke={INK} strokeWidth={ink} />
      <path d={hair} fill="none" stroke={mixHex(hc, '#C79A6C', 0.3)} strokeWidth={ink * 0.5} opacity={0.6} />
      <path d="M -66 -690 Q -40 -722 0 -728" fill="none" stroke={mixHex(hc, '#C79A6C', 0.42)} strokeWidth={ink * 0.9} opacity={0.55} />
    </g>
  );
};
/** the bare nape and the plain standing collar, in body units: the head moves over them, the neck goes INTO the collar */
const RearNeck: React.FC<{ink: number}> = ({ink}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M -43 -500 Q -38 -462 -50 -412 L 50 -412 Q 38 -462 43 -500 Z" fill={LUTHER.skin} stroke={INK} strokeWidth={ink * 0.8} /><path d="M 14 -500 Q 12 -462 20 -412 L 47 -412 Q 36 -462 41 -500 Z" fill={LUTHER.skinShade} opacity={0.6} />
    <path d="M -58 -424 Q 0 -404 58 -424 L 62 -396 Q 0 -374 -62 -396 Z" fill={LUTHER.robe} stroke={INK} strokeWidth={ink} />
  </g>
);
/** from behind: his arms are IN FRONT of him, so his back is drawn over them. "Extremely troubled": the head sinks, the shoulders drop, the hand on the desk closes on its edge. */
const Shot8: React.FC<{t: number}> = ({t}) => {
  const v2 = useV2(); // version 2: his right elbow lies nearer his side, so no sharp corner of sleeve stands out past his back
  const u = (t - CUT[8]) / (shotEnd(8) - CUT[8]), k = ease(u), b = breath(t - CUT[8] + 0.2, 3.4), cam: Cam3 = frameAt(0, [0, 1.42, 0], lerp(2.62, 2.54, k), 800, lerp(17, 15, k), 8, 34, lerp(630, 640, k));
  const sink = sm(at('extremely', 22) - 0.1, at('troubled', 23) + 0.25, t), grip = sm(at('troubled', 23) - 0.15, at('conscience', 24) + 0.15, t);
  // the shoulders drop: the figure gets a little shorter from the seat up; the hand is lifted by as much, so it stays on the desk
  const sy = 1 - 0.04 * sink, hy = (y: number) => -196 + (y + 196) / sy, c = (v: number) => v * grip;
  // his left arm: the elbow a little out, the forearm forward on the desk, the back of the hand up, the thumb on the side of his middle
  const plan = oneHand('r', [v2 ? 66 : 52, hy(v2 ? -344 : -350) - 3 * b], {kind: 'rest', palm: [90, -74], mirror: true} as never, {at: [-188, hy(-330) + 3.7 * b], th: {kind: 'rest', palm: [90, -65], pitch: -35, flex: c(14), curl: [c(34), c(38), c(42), c(44)], mirror: true} as never});
  const nod = 15 * sink, tilt = -4 - 3 * sink, fig = (p: Fig, layer: 'arms' | 'body') => <LampRig look={LUTHER} {...FAITH_BODY.luther} weight={false} alive="breath" {...p} t={t} seed={4} back tilt={tilt} headOffset={[0, nod]} shadow={false} layer={layer} {...hands(plan)} elbows={{l: [-146, hy(-325) + 2 * b], r: v2 ? [116, -310] : [136, -319]}} />;
  const rear = (p: Fig) => {
    const s = p.scale * FAITH_BODY.luther.heightK, ink = s > 1.4 ? 5 : 7.5, body = `translate(${p.x} ${p.y}) scale(${s}) rotate(${(Math.sin(t * 0.35 + 6.8) * 0.7).toFixed(3)})`, head = `${body} rotate(${(Math.sin(t * 0.27 + 9.2) * 1.6 + tilt).toFixed(3)} 0 -464.6) translate(0 ${nod.toFixed(2)})`;
    return <g><g transform={head}><ShortRear ink={ink} beard /></g><g transform={`${body} scale(1.0805)`}><RearNeck ink={ink} /></g><g transform={head}><ShortRear ink={ink} /></g></g>;
  }, id = React.useId().replace(/[^a-zA-Z0-9]/g, '');
  return <LutherStage t={t} seed="f8" winter cam={cam} hide={['back', 'right']} light="window" eve={0.25} back3={<><LutherDesk t={t} /></>} front={<BoxChair />}
    figure={(p) => <g transform={`translate(0 ${(-4 * b * p.scale).toFixed(2)})`}><g transform={`translate(0 ${(p.y - 196 * p.scale).toFixed(2)}) scale(1 ${sy.toFixed(4)}) translate(0 ${(196 * p.scale - p.y).toFixed(2)})`}><clipPath id={id} clipPathUnits="userSpaceOnUse"><rect x={-900} y={-900} width={3000} height={p.y + 900 - 186 * p.scale} /></clipPath>{fig(p, 'arms')}<g clipPath={`url(#${id})`}>{fig(p, 'body')}</g>{rear(p)}</g></g>}
    shade={<LampPool id="b8" at={[440, 860]} r={[1000, 1300]} dark={0.34} soft={0.4} warm={0.06} t={t} />} />;
};

/* ============================================================================================================ SHOT 9: the tall shadow */
const PROFILE = {...LUTHER, modern: undefined} as typeof LUTHER;
/** his legs as he sits, seen from his left, in rig units: the thigh along the seat board, the shin down before the chair, the shoe on the floor */
const SeatedLeg: React.FC<{x: number; y: number; scale: number; cutX: number; flat?: boolean}> = ({x, y, scale, cutX, flat}) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, ''), cloth = LUTHER.modern!.pants!, shoe = LUTHER.modern!.shoes!;
  return <g clipPath={`url(#${id})`}><clipPath id={id} clipPathUnits="userSpaceOnUse"><rect x={cutX} y={-600} width={2400} height={3200} /></clipPath><g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinejoin="round" strokeLinecap="round" stroke={INK} strokeWidth={9}>
    <path d="M -78 -22 L -78 -4 L -152 -4 Q -156 -18 -136 -24 L -112 -36 Z" fill={shoe} />
    <path d="M 66 -240 L -92 -240 C -122 -240, -130 -222, -127 -196 L -118 -28 L -76 -28 L -72 -182 L 66 -180 Z" fill={cloth} />
    {!flat && <path d="M -72 -182 Q -84 -200 -100 -206 M -20 -240 Q -10 -222 -22 -206" fill="none" stroke="#171412" strokeWidth={5} />}
  </g></g>;
};
/** HE SITS, his left side to us, and the low candle throws HIS shadow on the boards behind: the same drawing, grown tall, its nose and the point of its beard to the left, its seat
    joined to his chair. */
/** where the skirt of his coat meets the seat, rig units over the floor */
const HEM = 168;
const Shot9: React.FC<{t: number}> = ({t}) => {
  const grow = sm(CUT[9] + 0.3, CUT[9] + 0.9, t), b = breath(t - CUT[9], 3.6), cam: Cam3 = frameAt(0, [0, 1.42, 0], 3.5, 800, -90, 1, 34, 440);
  // his head sinks a little more while he thinks; his near (left) hand lies on the edge of the desk, the palm down: the upper arm hangs from the shoulder, the forearm goes level to the wood.
  // On "never sure" the fingers press and let go; the hand stays on the wood while he breathes. The far arm stays behind his body.
  const bow = lerp(-7, -11.5, sm(CUT[9] + 0.3, CUT[9] + 1.6, t)), press = sm(at('never', 25) - 0.1, at('never', 25) + 0.25, t) * (1 - sm(at('enough', 26), at('enough', 26) + 0.7, t));
  const arm: Partial<LampRigProps> = {hands: {l: [-96, -215], r: [118, -298 + 1.5 * press + 2.8 * b]}, elbows: {r: [122, -304 + 1.6 * b]}, trueHand: {r: {kind: 'rest', palm: [90, -45], flex: 12 - 7 * press, curl: [6 * press, 7 * press, 8 * press, 9 * press]}, l: {kind: 'relaxed'}}} as Partial<LampRigProps>;
  // in the shadow both arms lie within the body: a dark hand alone on the wall read as a stump
  const still: Partial<LampRigProps> = {hands: {l: [-96, -215], r: [96, -215]}, trueHand: {r: {kind: 'relaxed'}, l: {kind: 'relaxed'}}} as Partial<LampRigProps>;
  const cut = React.useId().replace(/[^a-zA-Z0-9]/g, ''), figure = (p: Fig, a: Partial<LampRigProps>, key: string) => <g clipPath={`url(#${cut}${key})`}><clipPath id={`${cut}${key}`} clipPathUnits="userSpaceOnUse"><rect x={-900} y={-900} width={3000} height={p.y + 900 - HEM * p.scale} /></clipPath><LampRig look={PROFILE} {...FAITH_BODY.luther} {...p} t={t} seed={4} alive="breath" turned={-88} pitch={0.35} lookY={0.9} eyesClosed={0.3} tilt={bow} shadow={false} {...a} /></g>;
  const fl = 1 + 0.008 * Math.sin(t * 7.1) + 0.005 * Math.sin(t * 11.7), p0 = roomPx(cam, [0, 0, 0]), near = (p: Fig): Fig => ({...p, x: p.x - 34}), me = near(p0), deskX = roomPx(cam, [-0.74, 0.4, -0.36]).x, U = p0.scale;
  // the shadow: his own outline, 1.2 times as wide and 1.36 times as tall, from the floor up; beside him, so nose, beard and hair stand free on the boards
  const kx = 1.2 * fl, ky = (1.3 + 0.06 * grow) * fl, SX = me.x + 456, shade9 = (
    <g transform={`translate(${SX.toFixed(2)} ${p0.y.toFixed(2)}) scale(${kx.toFixed(4)} ${ky.toFixed(4)}) translate(${(-me.x).toFixed(2)} ${(-p0.y).toFixed(2)})`}>
      {figure(me, still, 'w')}<path transform={`translate(${me.x} ${me.y}) scale(${U})`} d="M 74 -250 L 74 -178 L -330 -178 L -330 -262 L -60 -262 Z M -60 -262 L -60 -286 L -330 -286 L -330 -262 Z M 40 -190 L 74 -190 L 74 0 L 40 0 Z" />
    </g>);
  return <LutherStage t={t} seed="f9" winter cam={cam} hide={['left', 'window']} light="candle" eve={1} back3={<><LutherDesk t={t} glow={1.3} /><BoxChair sides={[1]} back={false} /></>} front={<BoxChair sides={[-1]} seat={false} />}
    wash={<LampstandStyle people="2027"><g opacity={0.66 + 0.04 * grow}><defs><filter id="s9" filterUnits="userSpaceOnUse" x={-200} y={-200} width={1500} height={2300} colorInterpolationFilters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0.05  0 0 0 0 0.03  0 0 0 0 0.025  0 0 0 1 0" /><feGaussianBlur stdDeviation={4.5} /></filter></defs>
      <linearGradient id="s9g" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={1300} y2={1620}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#444" /></linearGradient><mask id="s9m" maskUnits="userSpaceOnUse" x={-200} y={-200} width={1500} height={2300}><rect x={-200} y={-200} width={1500} height={2300} fill="url(#s9g)" /></mask>
      <g mask="url(#s9m)"><g filter="url(#s9)">{shade9}</g></g></g>
      <defs><radialGradient id="s9h"><stop offset="0" stopColor="#05070B" stopOpacity={0.62} /><stop offset="1" stopColor="#05070B" stopOpacity={0} /></radialGradient></defs><ellipse cx={p0.x - 206} cy={p0.y - 393} rx={74} ry={13} fill="url(#s9h)" /></LampstandStyle>}
    figure={() => <g><SeatedLeg {...me} cutX={deskX} /><g transform={`translate(0 ${(-3 * b * U).toFixed(2)})`}>{figure(me, arm, 'm')}<path d={`M ${me.x - 89 * U} ${me.y - HEM * U} L ${me.x + 86 * U} ${me.y - HEM * U}`} stroke={INK} strokeWidth={9 * U} strokeLinecap="round" /></g></g>}
    shade={<LampPool id="b9" at={[480, 860]} r={[1000, 1250]} dark={0.42} soft={0.4} warm={0.1} t={t} />} />;
};

/* ============================================================================================================ the desk from above (shots 10, 11, 25, 28, 29) */
/** the sheet of shot 11 under the camera: THROUGH FAITH, the longest line, runs from x 90 to 872 (clear of the buttons), the foot of ALONE is on y 700 */
const LINE_CAM: PlaneCam = {look: [QL.alone.x, QL.alone.y], to: [142, 700], s: 0.59, rx: 10, rz: -1.4, d: 3200};
const inkPot = (x: number, y: number, k: number) => (
  <g transform={`translate(${x} ${y}) scale(${k})`}>
    <ellipse cx={14} cy={22} rx={120} ry={104} fill="#0A0604" opacity={0.5} />
    <circle r={104} fill="#5C564C" stroke={INK} strokeWidth={9} /><circle r={88} fill="none" stroke="#8B8374" strokeWidth={9} strokeLinecap="round" strokeDasharray="130 600" strokeDashoffset={-275} opacity={0.7} />
    <circle r={62} fill="#3A352E" stroke={INK} strokeWidth={8} /><circle r={48} fill="#0E0A08" /><path d="M -30 -18 Q -14 -36 12 -34" fill="none" stroke="#D8C9A8" strokeWidth={7} strokeLinecap="round" opacity={0.6} />
  </g>
);
/** THE SAME DESK AS IN SHOT 7, from above, in plane units: warm brown boards with grain, a knot or two, a dark joint between them */
const WOODB = {base: '#74502D', dark: '#694726', light: '#7F5A34', line: '#2A1A0E'};
const WoodTop: React.FC<{x: number; y: number; w?: number; h?: number; board?: number; seed?: number}> = React.memo(({x, y, w = 8000, h = 7500, board = 920, seed = 6}) => (
  <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
    {Array.from({length: Math.ceil(h / board)}, (_, i) => {
      const y0 = i * board, k = seed * 31 + i * 7, kx = w * (0.2 + 0.6 * h1(k, 5)), n = (v: number) => v.toFixed(1);
      return <g key={i}>
        <rect x={0} y={y0} width={w} height={board} fill={h1(k) > 0.6 ? WOODB.light : h1(k) > 0.28 ? WOODB.base : WOODB.dark} />
        {Array.from({length: 9}, (_u, q) => { const yy = y0 + ((q + 0.5 + (h1(k + q, 2) - 0.5) * 0.7) * board) / 9, a = 26 + 40 * h1(k + q, 3), near = Math.exp(-Math.pow((yy - y0 - board / 2) / (board * 0.22), 2));
          return <path key={q} d={`M 0 ${n(yy)} C ${n(w * 0.18)} ${n(yy - a)}, ${n(kx - 900)} ${n(yy + a * 0.6)}, ${n(kx)} ${n(yy + (yy > y0 + board / 2 ? 1 : -1) * near * 120)} S ${n(w * 0.86)} ${n(yy - a * 0.7)}, ${w} ${n(yy + a * 0.3)}`} fill="none" stroke={h1(k + q, 4) > 0.35 ? WOODB.line : '#A67A4A'} strokeOpacity={0.16 + 0.2 * h1(k + q, 6)} strokeWidth={6 + 16 * h1(k + q, 7)} />; })}
        {h1(k, 8) > 0.45 && <g transform={`translate(${n(kx)} ${n(y0 + board / 2)}) rotate(4)`}><ellipse rx={150} ry={62} fill={WOODB.dark} /><ellipse rx={92} ry={36} fill={WOODB.line} opacity={0.6} /></g>}
        <rect x={0} y={y0 - 12} width={w} height={24} fill={WOODB.line} /><rect x={0} y={y0 + 12} width={w} height={12} fill="#B98C58" opacity={0.4} />
      </g>;
    })}
  </svg>
));
/** the candle's light on the bare wood: warm and strongest at the candle (`candle`: [x, y] px, at the left edge), the far corner sinks a little. It lies UNDER the papers and the hands, so paper
    stays cream and skin keeps its hue */
const DeskLight: React.FC<{id: string; candle?: Pt; t: number}> = ({id, candle, t}) => { const f = 1 + 0.03 * Math.sin(t * 7.1) + 0.02 * Math.sin(t * 11.7); return (
  <Svg><defs>
    <linearGradient id={`${id}w`} gradientUnits="userSpaceOnUse" x1={120} y1={0} x2={760} y2={1500}><stop offset="0" stopColor="#C98A48" stopOpacity={0.16} /><stop offset="0.5" stopColor="#3A2414" stopOpacity={0.06} /><stop offset="1" stopColor="#1E120A" stopOpacity={0.34} /></linearGradient>
    {candle && <radialGradient id={`${id}c`} gradientUnits="userSpaceOnUse" cx={candle[0]} cy={candle[1]} r={330 * f}><stop offset="0" stopColor="#FFB45A" stopOpacity={0.55} /><stop offset="0.45" stopColor="#F09A42" stopOpacity={0.2} /><stop offset="1" stopColor="#F09A42" stopOpacity={0} /></radialGradient>}
  </defs><rect width={1080} height={1920} fill={`url(#${id}w)`} />{candle && <rect width={1080} height={1920} fill={`url(#${id}c)`} />}</Svg>); };
/** the same candle on what lies over the wood */
const CandleOn: React.FC<{id: string; at: Pt; r?: number; t: number}> = ({id, at: p, r = 360, t}) => { const f = 1 + 0.03 * Math.sin(t * 7.1) + 0.02 * Math.sin(t * 11.7); return (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, mixBlendMode: 'soft-light'}}><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={p[0]} cy={p[1]} r={r * f}><stop offset="0" stopColor="#FFB45A" stopOpacity={0.75} /><stop offset="1" stopColor="#FFB45A" stopOpacity={0} /></radialGradient><rect width={1080} height={1920} fill={`url(#${id})`} /></svg>); };
/** the desk top of the Wartburg with the lower edge of the Greek book beyond the sheet; `children` lie on it in the sheet's own plane units */
const Desk: React.FC<{cam: PlaneCam; children: React.ReactNode; book?: boolean; pot?: boolean; t: number; id: string; candle?: Pt}> = ({cam, children, book = true, pot = true, t, id, candle}) => (
  <>
    <Plane cam={cam}><WoodTop x={-3200} y={-2600} /></Plane>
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
/** Romans 3:28 (ESV) in plain English, the words he says in big bold capitals; each lights as it is spoken. The Greek under it is only the proof */
const PlainVerse: React.FC<{t: number; from: number}> = ({t, from}) => {
  const v2 = useV2();
  if (t < from) return null;
  const k = ease(c01((t - from) * 6)), W: [string, number][][] = [[['JUSTIFIED', at('justified', 30)]], [['BY', at('by', 31.4)], ['FAITH', at('faith', 31.7)]]];
  const small: React.CSSProperties = {fontWeight: 700, fontSize: 52, lineHeight: 1.15, color: '#3A2E24'};
  return (
    <div style={{position: 'absolute', left: 90, top: 262, width: 900, boxSizing: 'border-box', transform: `scale(${lerp(0.93, 1, k).toFixed(4)})`, background: '#FBF5E4', borderRadius: 14, boxShadow: `0 0 0 5px ${INK}, 0 16px 34px rgba(0,0,0,0.5)`, padding: '20px 26px 24px', textAlign: 'center', fontFamily: FONT.caption, color: INK}}>
      <div data-txt="ref" {...(v2 ? {'data-g': 'rom'} : {})} style={{fontWeight: 800, fontSize: 44, letterSpacing: 1, color: RED, marginBottom: 8, whiteSpace: 'nowrap'}}>{v2 ? 'PAUL · ROMANS 3:28' : 'APOSTLE PAUL · ROMANS 3:28'}</div>
      {!v2 && <div data-txt="verse" style={small}>For we hold that one is</div>}
      {W.map((row, i) => <div key={i} data-txt="verse" {...(v2 ? {'data-g': 'rom'} : {})} data-cap="0.7" style={{fontWeight: 900, fontSize: 122, lineHeight: 1.02, display: 'flex', justifyContent: 'center', gap: 30}}>{row.map(([w, a]) => { const on = c01((t - a + 0.04) * 8); return <span key={w} style={{color: INK, padding: '0 10px', backgroundImage: 'linear-gradient(#FFD24A, #FFD24A)', backgroundRepeat: 'no-repeat', backgroundPosition: '0 62%', backgroundSize: `${(100 * on).toFixed(1)}% 64%`}}>{w}</span>; })}</div>)}
      {!v2 && <div data-txt="verse" style={small}>apart from works of the law.</div>}
    </div>
  );
};
const Shot10: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const u = ease((t - CUT[10]) / (shotEnd(10) - CUT[10])), T = at("Paul's line", 29), cam: PlaneCam = {look: [GB.x + 560, GB.y], to: [555, lerp(925, 905, u)], s: lerp(0.72, 0.75, u), rx: 16, rz: 1.6, d: 2800};
  // the finger runs down the page, line after line, and stops under the one line; one tap on "line"
  const run = sm(CUT[10] + 0.1, T + 0.05, t), tap = Math.max(0, 1 - Math.abs(t - at('line', 29.5)) / 0.12), v = lerp(-7.6, 2.15, run), x = 0.4 + 0.05 * Math.sin(run * 9) * (1 - run), tip = planePoint(cam, greekLinePoint(x, v)), lift = 0.14 * (1 - run) + 0.12 * sm(at('line', 29.5) - 0.3, at('line', 29.5) - 0.12, t) * (1 - tap) * (1 - sm(at('line', 29.5), at('line', 29.5) + 0.2, t));
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><WoodTop x={-4200} y={-3200} w={11000} h={10500} /></Plane><DeskLight id="b10d" candle={[-60, 300]} t={t} />
      <Plane cam={cam}><GreekBook k={sm(T, T + 0.5, t) * lerp(1, 0.45, sm(at("We're", 30) - 0.1, at("We're", 30) + 0.25, t))} /></Plane>
      <Svg><PointHand tip={[tip[0], tip[1] - 26 * lift]} ang={-62 + 4 * run} hand="l" L={640} t={t} press={run * (0.5 + 0.5 * tap)} lift={lift} bend={5} skin={LUTHER_SKIN} shade={LUTHER_SHADE} sleeve={{kind: 'doublet', color: DOUBLET}} uid="b10" /></Svg>
      <LampPool id="b10l" at={[470, 860]} r={[900, 900]} dark={0.62} soft={0.36} top={[420, 0.4]} warm={0.02} t={t} /><CandleOn id="b10c" at={[-60, 300]} r={520} t={t} />
<PlainVerse t={t} from={at("We're", 30) - 0.1} />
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
    <AbsoluteFill style={{background: '#1A100A'}}>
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
const SheetHand: React.FC<{tip: Pt; ang: number; L: number; t: number}> = ({tip, ang, L, t}) => (useV2() ? <SheetHand2 tip={tip} ang={ang} L={L} t={t} /> : <SheetHand1 tip={tip} ang={ang} L={L} t={t} />);
/** version 2 (the owner, 2026-12-29: "make the thumb actually a thumb, it's totally wrong"): the first cut's thumb was as long and thin as a finger and stood out from the foot of the palm at a right angle.
    Here it is shorter and thicker and leaves the side of the palm at about 40 degrees, and the ball of the thumb runs into it. The palm and the fingers lie where they lay */
const SheetHand2: React.FC<{tip: Pt; ang: number; L: number; t: number}> = ({tip, ang, L, t}) => (
  <RestHand tip={[tip[0] - 88.2, tip[1] - 15.3]} ang={ang - 18} hand="l" L={L} t={t} press={0.6} bend={6} joined thumb={{b: [-85, -163], n: 335, a: -38, w: 122, web: [-110, -296]}} skin={LUTHER_SKIN} shade={LUTHER_SHADE} sleeve={{kind: 'doublet', color: DOUBLET}} uid="b25r" />
);
const SheetHand1: React.FC<{tip: Pt; ang: number; L: number; t: number}> = ({tip, ang, L, t}) => (
  <g><RestHand tip={tip} ang={ang} hand="l" L={L} t={t} press={0.6} bend={6} skin={LUTHER_SKIN} shade={LUTHER_SHADE} sleeve={{kind: 'doublet', color: DOUBLET}} uid="b25r" />
    <g transform={`translate(${tip[0]} ${tip[1]}) rotate(${ang + 34}) scale(${-L / 950} ${L / 950}) translate(393.3 414.9)`}><path d="M -179 -197 Q -181 -172 -170 -152" fill="#DBAD84" stroke={INK} strokeWidth={8} strokeLinecap="round" /></g></g>
);
const Shot25: React.FC<{t: number}> = ({t}) => {
  const v2 = useV2(), ok = useFaithFonts(); if (!ok) return null;
  const u = ease((t - CUT[25]) / (shotEnd(25) - CUT[25])), cam: PlaneCam = {...LINE_CAM, s: 0.655, look: [184, 560], to: [lerp(150, 112, u), 860], rz: -3.4}, w = c01((t - CUT[25] + 1.2) / (shotEnd(25) - CUT[25] + 2.2));
  const L = [running(545, 330, 810, 1, 1), running(545, 450, 760, 1, 2), running(545, 570, 820, w, 3)], nib = planePoint(cam, L[2].pen), A = at('Real', 72) - 0.1, k = c01((t - A) * 6);
  const hold = planePoint(cam, [545, 1005]);
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Desk cam={cam} book={false} pot={false} id="b25d" candle={[-60, 560]} t={t}><QuillLine sheet alone={0} through={0} faith={0} old={0} t={t}>{L.map((q, i) => <path key={i} d={q.d} fill="none" stroke={i === 2 ? '#1D1510' : '#5A4630'} strokeWidth={6.5} strokeLinecap="round" strokeLinejoin="round" />)}</QuillLine></Desk>
      <Svg><SheetHand tip={hold} ang={-12} L={620} t={t} /><QuillHand nib={nib} k={0.6} rot={14} grip={0.15} len={900} t={t} uid="b25" /></Svg>
      <LampPool id="b25l" at={[470, 820]} r={[980, 980]} dark={0.55} soft={0.45} top={[640, 0.45]} warm={0.02} t={t} /><CandleOn id="b25c" at={[-60, 560]} t={t} />
      {/* every stranger stopped here twice: "he added ALONE, and now he is on the other side?" The label says the turn is meant (clarity round 3, 2026-12-28) */}
      {!v2 && <div style={{position: 'absolute', left: 90, width: 900, top: 262, textAlign: 'center'}}><span data-txt="label" data-cap="0.7" style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: 50, lineHeight: 1.22, letterSpacing: 1, color: '#FFF3D2', WebkitTextStroke: '9px #141110', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>LUTHER ADDED {'\u201C'}ALONE{'\u201D'}.<br />YET HE ALSO WROTE:</span></div>}
      {!v2 && t >= A && <div style={{position: 'absolute', left: 90, top: 404, width: 900, boxSizing: 'border-box', transform: `scale(${lerp(0.93, 1, ease(k)).toFixed(4)})`, background: '#FBF5E4', borderRadius: 14, boxShadow: `0 0 0 5px ${INK}, 0 16px 34px rgba(0,0,0,0.5)`, padding: '20px 30px 24px', textAlign: 'center', fontFamily: FONT.caption, fontWeight: 800, fontSize: 70, lineHeight: 1.12, color: INK}}>
        <span data-txt="verse" data-cap="0.7">{'\u201CIt is impossible'}<br />{'that '}<span style={{color: RED}}>faith</span>{' ever stop'}<br /><span style={{color: RED}}>doing good</span>{'.\u201D'}<br /><span style={{fontSize: 40, letterSpacing: 1, color: '#6A5A48'}}>HIS PREFACE TO ROMANS</span></span></div>}
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOTS 28, 29: the word lifts */
const Shot28: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const k = sm(at('faith', 82.4) - 0.1, at('faith', 82.4) + 0.35, t), u = c01((t - CUT[28]) / (shotEnd(28) - CUT[28])), cam: PlaneCam = {look: [QL.faith.x, QL.faith.y], to: [108, 760], /* a slow creep in on the word as it is said: the shot never stands dead */ s: lerp(1.54, 1.66, 0.6 * u + 0.4 * ease(u)), rx: 12, rz: -1.4, d: 3200};
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Desk cam={cam} book={false} pot={false} id="b28d" t={t}><QuillLine old={0} faithK={0.35 + 0.65 * k} t={t}><OldWords alleyn={1} faint={0.55} /></QuillLine></Desk>
      <LampPool id="b28" at={[480, 740]} r={[1000, 820]} dark={0.86} soft={0.3} warm={0.24} top={[430, 0.97]} t={t} />
    </AbsoluteFill>
  );
};
/** the paper ends at T_SHUT (then the shut door, another file): the ink dries on "but faith", lifts as "alone" is said and is gone two frames before the cut */
export const LIFT = {dry: at('but', 83.5), go: at('alone', 84), gone: T_SHUT - 2 / FPS} as const;
const Shot29: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const u = ease((t - LIFT.go) / (T_SHUT - LIFT.go)), cam = camLerp(LINE_CAM, {...LINE_CAM, look: [753, QL.faith.y], to: [482, 830], s: 0.592}, u), dry = sm(LIFT.dry - 0.05, LIFT.go + 0.06, t), dust = c01((t - LIFT.go) / (LIFT.gone - LIFT.go));
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Desk cam={cam} id="b29d" candle={[-50, 330]} t={t}><QuillLine wet={1 - dry} pale={0.45 * dry} dust={dust} old={0} faithK={0.35 + 0.65 * u} t={t}><OldWords alleyn={1} dust={sm(0, 0.6, dust)} /></QuillLine></Desk>
      <LampPool id="b29" at={[lerp(470, 770, u), lerp(700, 800, u)]} r={[lerp(930, 640, u), lerp(860, 560, u)]} dark={0.72} soft={0.4} warm={0.05} t={t} />
    </AbsoluteFill>
  );
};

/** version 2 (src/faith2) draws single shots */
export {Shot7, Shot8, Shot9, Shot10, Shot11, Shot12b, Shot25, LutherFront, WriterHand};
/* ============================================================================================================ what the video mounts */
const SHOTS: [number, React.FC<{t: number}>][] = [[7, Shot7], [8, Shot8], [9, Shot9], [10, Shot10], [11, Shot11], [25, Shot25], [28, Shot28], [29, Shot29]];
/** the frames of this group: [from, to) */
export const B_RANGES: [number, number][] = [[shotFrames(7)[0], shotFrames(11)[1]], [shotFrames(25)[0], shotFrames(25)[1]], [shotFrames(28)[0], shotFrames(29)[1]]];
/** seconds in which a card of these shots already says the words (no caption) */
export const B_QUIET: [number, number][] = [[at("We're", 30) - 0.1, shotEnd(10)], [at('Real', 72) - 0.1, shotEnd(25)]];
export const FaithShotsB: React.FC<{t: number}> = ({t}) => {
  if (t >= GREEK_AT - 1e-4 && t < shotEnd(12) - 1e-4) return <Shot12b t={t} />;
  const f = Math.round(t * FPS), s = SHOTS.find(([n]) => { const [a, b] = shotFrames(n); return f >= a && f < b; });
  if (!s || (s[0] === 29 && t >= T_SHUT - 1e-4)) return null;
  const S = s[1];
  return <S t={t} />;
};
