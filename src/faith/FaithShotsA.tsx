/* "faith", GROUP A: the street of today (shots 4, 5) and the evidence on the reader's table (shots 6, 12 + 13, 14, 17). Brief: docs/faith/build_brief.md; the street:
   FaithStreet.tsx. One export, FaithShotsA: it draws the shot of the video second `t` and nothing outside the group's frames. No captions, no sound.
   The table is the table of frame 0: the same wood, lamp, hand and green sleeve. THE TWO REAL IMAGES (docs/faith/images.md) are cropped and lit, never altered. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT} from '../theme';
import type {FaceParams} from '../characters/Person';
import {LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {frameAt, type Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import {Lit} from '../engine/light/LightKit';
import {at3, lightPlan3} from '../engine/light/LightPlan3';
import {TextScan} from '../engine/words/WordsKit';
import {FAITH_BODY, Reader, ReaderHeadClip} from './FaithCast';
import {FIT, who, type Cast} from './FaithHill';
import {CUT, FPS, GREEK_AT, at, endOf, shotEnd, shotFrames} from './faithTimes';
import {useV2} from './FaithV2';
import {PointHand, READER_SHADE, READER_SKIN, RestHand, type CloseHandProps} from './FaithHand';
import {BIBLE, BiblePage, BookSpread, GreyPrint, INK, InkWordArt, LampPool, PAGE, PAGE_EDGE, PRINT_QUIET, Plane, REAL, RED, RING_1522, RealSheet, SERIF, SPREAD, TableTop, V24, c01, camLerp, ease, h1, inkWidth, lerp, mixHex, planePoint, scanPoint, sm, useFaithFonts, verseWords, wordPoint, type PlaneCam, type Pt, type RealSrc, type WordLook} from './FaithPaper';
import {PageHand, PinchHand, ReaderHold, ReaderJumper, TagHand} from './FaithReaderHands';
import {STREET, StreetStage} from './FaithStreet';
import type {Char3, V3} from '../engine/Stylized3DEnvironment';
import {locoRig, planRoute, routeAt} from '../engine/motion/Locomotion';
import {lineAt, routePlace3} from '../engine/motion/WalkPlace3';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
const D2 = Math.PI / 180;

/* ============================================================================================================ a hand that HOLDS an edge */
/** A PINCH: <Pinch part="under"> before the sheet, <Pinch part="thumb"> after it. The hand is one drawing (FaithReaderHands); only the wrist and the sleeve come from RestHand */
const Pinch: React.FC<{h: CloseHandProps; part: 'under' | 'thumb'; /** the flat hold under a book */ flat?: boolean}> = ({h, part, flat}) => <PinchHand tip={h.tip} ang={h.ang} L={h.L} hand={h.hand} t={h.t} lift={h.lift} uid={`${h.uid}${part[0]}`} part={part} flat={flat} arm={part === 'under' ? <RestHand {...h} shadow={false} uid={`${h.uid}s`} /> : null} />;

/** the same for the two name tags of shot 17: thumb, bent first finger and three folded knuckles */
const Tag: React.FC<{h: CloseHandProps; part: 'under' | 'thumb'}> = ({h, part}) => <TagHand tip={h.tip} ang={h.ang} L={h.L} hand={h.hand} t={h.t} lift={h.lift} uid={`${h.uid}${part[0]}`} part={part} arm={part === 'under' ? <RestHand {...h} shadow={false} uid={`${h.uid}s`} /> : null} />;

/* ============================================================================================================ SHOT 4: she stops */
type PP = {x: number; y: number; scale: number};
const place = (cam: Cam3): PP => { const a = projectPoint(cam, [0, 0, 0]), b = projectPoint(cam, [0, 1.75, 0]); return {x: a.x, y: a.y, scale: Math.max(0, a.y - b.y) / 700}; };
/** the face of close reading, `k` 0..1: the dark eye sits LOW in its opening with a little white over it (`raiseIn`; the tiny `gazeLid` keeps the rig's own lid from covering that white), both brows drawn
 *  in and down a little, the lips closed in one flat line */
const reading = (f: FaceParams, k: number): FaceParams => { const m = (a: number[], b: number[]) => a.map((v, i) => lerp(v, b[i] ?? v, k)); return {...f, bl: m(f.bl, [1, -1, -5]), br: m(f.br, [4, 0, -4]), lid: m(f.lid, [0.1, 0, 0]), m: m(f.m, [21, -2.5, 0, 0]), x: {...f.x, ...(k > 0.02 ? {raiseIn: 1, lidRaise: 0.77 * k, gazeLid: 0.001} : {}), press: lerp(f.x?.press ?? 0, 0, k), chin: lerp(f.x?.chin ?? 0, 0, k), knit: 0.7 * k, glabella: 0.3 * k}}; };
/** the look past the camera, `k` 0..1: one brow up, the other low, the lips closed and a little drawn down. Her feelings live in the FACE only: an `acting` cue also turns the rig's head, and her drawn
 *  hair would not turn with it (a bare strip beside the hair, seen in the sweep) */
const wondering = (f: FaceParams, k: number): FaceParams => { const m = (a: number[], b: number[]) => a.map((v, i) => lerp(v, b[i] ?? v, k)); return {...f, bl: m(f.bl, [-10, -7, -9]), br: m(f.br, [-3, 0, 1]), m: m(f.m, [12, -4, 0, 0])}; };
/** her with the open Bible in her two hands: the rig draws her body and head, FaithReaderHands the sleeves, the hands and the book (they breathe and lean with the body).
    `down` 1 = she reads: the upper lids follow the eyes */
const HER = 1;
const Holding: React.FC<{cam: Cam3; t: number; down: number; rig: Partial<LampRigProps>}> = ({cam, t, down, rig}) => {
  const p = place(cam), k = p.scale * FAITH_BODY.reader.heightK * FIT, plan = lightPlan3({cam, key: STREET.keyDir, kind: 'sun', t}), lean = 0.7 * Math.sin(HER * 1.7);
  const her = {...p, t, seed: HER, shadow: false, life: {groundShadow: false}, formEdge: 9, formDepth: 0.16, acting: [[-1, 'neutral', 0.3]], facePost: (f: FaceParams): FaceParams => reading(wondering(f, 1 - down), down), ...rig} as unknown as React.ComponentProps<typeof Reader>;
  const body = <LampstandStyle people="2027"><Lit plan={plan} at={at3(cam, [0, 0, 0])} shadow={false} dim={0.1} edge={2}><Reader {...her} layer="body" /></Lit></LampstandStyle>;
  const inBody = (el: React.ReactNode) => <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${k.toFixed(4)}) rotate(${lean.toFixed(3)})`}>{el}</g>;
  return <g>
    <ellipse cx={p.x + 8 * p.scale} cy={p.y + 4} rx={150 * p.scale} ry={24 * p.scale} fill="#2A3238" opacity={0.34} />
    <defs><ReaderHeadClip id="a4head" fit={FIT} {...p} seed={HER} turn={her.turn} tilt={her.tilt} /></defs>
    {/* she, her drawn jumper over the rig's plain one, her head once more over the collar, then the Bible in her hands */}
    {body}{inBody(<ReaderJumper />)}<g clipPath="url(#a4head)">{body}</g>{inBody(<ReaderHold t={t} />)}
  </g>;
};
/* THE PEOPLE BEHIND HER (the same four as before, FaithStreet): no row of faces that look at the lens. A young man and an older woman stand and talk, turned to each other; a man walks away from us on the
   left, a boy further off. Real time runs on from shot 4 into 5b: nobody jumps back */
const inCloth = (c: Cast, robe: string, robeShade: string): Cast => ({...c, look: {...c.look, robe, robeShade, sleeveColor: robe}});
const TALK: {id: string; c: Cast; pos: V3; turn: number; seed: number; hands?: (t: number, v2?: boolean) => LampRigProps['hands']}[] = [
  {id: 'w3', c: inCloth(who('today', 'm', 24, 933, 'southAsian'), '#B9AE98', '#9A907C'), pos: [0.5, 0, -4.7], turn: 0.95, seed: 8},
  {id: 'w2', c: ((c: Cast): Cast => ({...c, look: {...c.look, hairStyle: 'short'}}))(who('today', 'f', 63, 927, 'eastAsian')), pos: [1.13, 0, -4.35], turn: -0.95, seed: 5, /* version 2: her talking hand is held out to him, so the whole forearm is seen (it lay against her chest, the forearm lost) */ hands: (t, v2) => ({l: v2 ? [-124 + 5 * Math.sin(t * 2.3), -322 + 9 * Math.sin(t * 3.1 + 1)] : [-58 + 5 * Math.sin(t * 2.3), -318 + 9 * Math.sin(t * 3.1 + 1)], r: [96, -226]})},
];
const GO = CUT[4] - 1, AWAY = [
  {id: 'w1', c: inCloth(who('today', 'm', 46, 911, 'african'), '#5F6C78', '#4B5661'), from: [-1.62, 0, -2.2] as V3, to: [-1.0, 0, -20] as V3, seed: 3},
  {id: 's2', c: inCloth(who('today', 'm', 11, 963, 'european'), '#7E93A3', '#66798A'), from: [-0.19, 0, -6.4] as V3, to: [-0.75, 0, -24] as V3, seed: 9},
].map((w) => ({w, line: lineAt(w.from, w.to), route: planRoute({t0: GO, x0: 0, legs: [{to: 6400, style: 'normal', maxStep: 172}], legU: 236 * FIT * w.c.heightK, seed: w.seed})}));
const townsfolk = (cam: Cam3, t: number, soft = 0, v2 = false): Char3[] => {
  const plan = lightPlan3({cam, key: STREET.keyDir, kind: 'sun', t}), wrap = (pos: V3, el: React.ReactNode) => <g style={soft ? {filter: `blur(${soft}px)`} : undefined}><LampstandStyle people="2027"><Lit plan={plan} at={at3(cam, pos)} shadow={false} dim={0.15} edge={2}>{el}</Lit></LampstandStyle></g>;
  return [
    ...AWAY.map(({w, line, route}): Char3 => { const f = routeAt(route, t), pos = line(f.x); return {id: w.id, pos, render: () => wrap(pos, <LampRig {...w.c} {...locoRig(f, {place: routePlace3(cam, line)})} back t={t} seed={w.seed} pose="idle" autoPose={false} weight={false} shadow={false} />)}; }),
    ...TALK.map((w): Char3 => ({id: w.id, pos: w.pos, render: (p) => wrap(w.pos, <LampRig {...w.c} {...p} turn={w.turn} lookX={w.turn} acting={[[-1, 'neutral', 0.3]]} {...(w.hands ? {hands: w.hands(t, v2)} : {})} t={t} seed={w.seed} shadow={false} />)})),
  ];
};
const Shot4: React.FC<{t: number}> = ({t}) => {
  const u = ease((t - CUT[4]) / (shotEnd(4) - CUT[4])), cam: Cam3 = frameAt(0, [0, 1.45, 0], lerp(2.72, 2.62, u), 600, 6, 3, 34, lerp(350, 358, u)), re = 0.5 + 0.5 * Math.sin((t - CUT[4]) * 3.4 - 1.2), v2 = useV2();
  return <StreetStage t={t} seed="a4" cam={cam} people={townsfolk(cam, t, 0, v2)}
    front={<Holding cam={cam} t={t} down={1} rig={{turn: 0.6, tilt: 11, pitch: 0.95, lookX: lerp(0.32, 0.6, re), lookY: 1.4}} />} />;
};

/* ============================================================================================================ SHOT 5: just believe; then she looks up */
/** the cut inside the shot, on "So where" */
export const LOOKUP_AT = Math.floor((at('So where', 13) - 0.02) * FPS + 1e-6) / FPS;
const SLABS: string[][] = [
  ['-60 -60', '560 -60', '590 285', '-60 340'], ['578 -60', '1140 -60', '1140 215', '608 283'],
  ['-60 358', '330 324', '372 905', '-60 960'], ['348 322', '1140 234', '1140 800', '392 902'],
  ['-60 978', '700 882', '752 1392', '-60 1478'], ['718 880', '1140 820', '1140 1330', '770 1390'],
  ['-60 1498', '415 1446', '450 1980', '-60 1980'], ['434 1444', '1140 1350', '1140 1980', '468 1980'],
];
/** 5a, through her own eyes: the small Bible in her two hands over the pavement. While "Just believe" is said her LEFT thumb slides over NOT and covers it (the opening turned round): what
    is left to read is "by faith alone". The right thumb rests under those words */
const PageInHands: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const u = c01((t - CUT[5]) / (LOOKUP_AT - CUT[5])), sway = 3 * Math.sin(t * 1.7), cam: PlaneCam = {look: [BIBLE.x, BIBLE.y24 + 3 * BIBLE.size * BIBLE.lead], to: [272 + sway, lerp(934, 926, u)], s: lerp(0.302, 0.306, u), rx: 10, rz: -2.4 + 0.3 * Math.sin(t * 1.3), d: 2800};
  const W = verseWords(), rest = planePoint(cam, wordPoint(W, V24.alone, 0.1, 0.62)), k = sm(CUT[5] - 0.25, at('believe', 11.9) - 0.05, t), lk = sm(at('Just believe', 11.5) - 0.05, at('believe', 11.9) + 0.1, t);
  const look = (i: number): WordLook => i === V24.by2 || i === V24.faith || i === V24.alone ? {k: lk, glow: '#FFE27A', bold: true, ink: INK} : {dim: 0.28};
  const R: CloseHandProps = {tip: [rest[0] + 120 * (1 - k), rest[1] + 26 + 40 * (1 - k)], ang: 194 - 6 * (1 - k), L: 1050, t, press: k, down: [0.3, 0.9], uid: 'a5r'}, lt = planePoint(cam, [-420, BIBLE.h - 330]), hide = sm(CUT[5] + 0.06, at('believe', 11.9) + 0.06, t), nt = planePoint(cam, wordPoint(W, V24.not, 0.48, -0.16)), L: CloseHandProps = {tip: [lerp(lt[0], nt[0], hide), lerp(lt[1], nt[1], hide) + 14 * Math.sin(Math.PI * hide)], ang: lerp(-22, -13, hide), hand: 'l', L: 1050, t: t + 2, press: 1, down: [0.3, 0.9], uid: 'a5l'};
  return (
    <AbsoluteFill style={{background: '#AEB6B8', overflow: 'hidden'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, filter: 'blur(5px)'}}>
        {/* large uneven slabs, as in shots 4 and 5b, seen from above and a little askew: no two alike, thin joints, a crack, leaves */}
        <rect width={1080} height={1920} fill="#8E979A" />
        <g transform={`translate(${(sway * 0.4).toFixed(2)} 0)`}>{SLABS.map((q, i) => <path key={i} d={`M ${q.join(' L ')} Z`} fill={['#BCC2C2', '#B4BCBD', '#C2C7C5', '#B8BFBF'][Math.floor(h1(i, 3) * 4)]} stroke="#BCC2C2" strokeWidth={6} strokeLinejoin="round" />)}
          <path d="M 812 1330 C 770 1420, 800 1490, 742 1590 L 728 1690" fill="none" stroke="#8C9598" strokeWidth={6} />
          {([[250, 1500, 70], [905, 1790, 200], [470, 1770, 20], [985, 330, 130], [1010, 1440, 300]] as const).map(([x, y, a], i) => <path key={i} transform={`translate(${x} ${y}) rotate(${a}) scale(${0.9 + 0.4 * h1(i, 8)})`} d="M -40 0 C -18 -26, 20 -24, 44 0 C 20 20, -18 22, -40 0 Z" fill={['#A8935A', '#96834F', '#8C8A58'][i % 3]} />)}</g>
      </svg>
      <Svg><Pinch flat h={L} part="under" /><Pinch flat h={R} part="under" /></Svg>
      <Plane cam={cam}><BiblePage look={look} quiet={0.45} blurAbove={5} num={false} /></Plane>
      <Svg><Pinch flat h={L} part="thumb" /><Pinch flat h={R} part="thumb" /></Svg>
      {/* soft daylight from the upper left: only brightness */}
      <div style={{position: 'absolute', inset: 0, mixBlendMode: 'multiply', background: 'radial-gradient(1150px 1250px at 46% 42%, rgb(255,255,255) 50%, rgb(196,196,196) 100%)'}} />
    </AbsoluteFill>
  );
};
const Shot5: React.FC<{t: number}> = ({t}) => {
  const v2 = useV2();
  if (t < LOOKUP_AT - 1e-4) return <PageInHands t={t} />;
  // 5b: her face in three-quarter; on "where" the eyes leave the page first, then the head, past the camera
  const w = at('where', 13), eyes = sm(w - 0.08, w + 0.16, t), head = sm(w, w + 0.5, t), cam: Cam3 = frameAt(0, [0, 1.45, 0], 1.98, 590, 7, 1, 30, 420);
  return <StreetStage t={t} seed="a5" cam={cam} people={townsfolk(cam, t, 3, v2)} blur={3}
    front={<Holding cam={cam} t={t} down={1 - eyes} rig={{turn: 0.6, tilt: lerp(6, 0, head), pitch: lerp(0.95, -0.14, head), lookX: lerp(0.45, 0.62, eyes), lookY: lerp(1.4, -0.22, eyes)}} />} />;
};

/* ============================================================================================================ SHOT 6: the portrait in the book (REAL IMAGE) */
const CRANACH: RealSrc = {...REAL.cranach, crop: [104, 40, 2052, 2170]};
const Shot6: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const u = ease((t - CUT[6]) / (shotEnd(6) - CUT[6] - 0.3)), A: PlaneCam = {look: [0, 0], to: [222, 322], s: 0.5, rx: 11, rz: -1.2, d: 3000}, Z: PlaneCam = {...A, to: [203, 274], s: 0.51, rz: -1}, cam = camLerp(A, Z, u);
  const down = CUT[6] + 0.8, turn = lerp(0.5, 1, Math.pow(c01((t - CUT[6] + 0.1) / (down - CUT[6] + 0.1)), 1.35)), sl = sm(down - 0.1, down + 0.9, t), go = sm(CUT[6] - 0.1, down + 0.1, t);
  /* her whole hand lies on the turning leaf and strokes it flat toward the fold: all five digits stay inside the picture, right of x 90 */
  const hand: CloseHandProps = {tip: [lerp(388, 366, go), lerp(930, 1010, go) + 14 * sl], ang: lerp(-27, -20, go), hand: 'l', L: 470, t, press: sl, lift: 0.12 * (1 - sl), uid: 'a6'};
  const left = <GreyPrint x={170} y={230} w={1160} lines={21} size={44} lead={78} seed={12} />;
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" /><BookSpread picture={CRANACH} caption="MARTIN LUTHER" sub="A GERMAN MONK" turn={turn} left={left} /></Plane>
      <Svg><PageHand {...hand} uid="a6" arm={<RestHand {...hand} shadow={false} uid="a6s" />} /></Svg>
      <LampPool id="a6l" at={[560, 700]} r={[1050, 1150]} dark={0.6} soft={0.52} t={t} />
      <TextScan />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOT 12 (+ 13): the printed page of 1522, then Paul's Greek (REAL IMAGE) */
/** seconds: the ring and Luther's slip stand at once, Paul's card lies under it when "Greek" is said, with an EMPTY box where the word would stand; on "doesn't" the word ALONE beats once, on "have it" NO "ALONE"
    lands in the box under it; on "Luther said so himself" one small line says where he said it */
export const PROOF = {ring: CUT[12] - 0.08, slip: CUT[12] - 0.04, sheet: CUT[12] - 0.04, lies: at('Greek', 36) - 0.02, drop: at("doesn't", 36.5) - 0.06, gap: at('have it', 36.8) - 0.03, pulse: at('Luther said', 37.8) - 0.02} as const;
const P22 = REAL.page1522, PW = P22.crop[2] - P22.crop[0];   // 1 plane unit = 1 px of the scan
/** `beat` 0..1: one slow beat of light, a little wider and brighter */
const RingLight: React.FC<{k: number; beat?: number}> = ({k, beat = 0}) => {
  const a = scanPoint(P22, PW, [RING_1522[0], RING_1522[1]]), b = scanPoint(P22, PW, [RING_1522[2], RING_1522[3]]), e = ease(k), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rw = ((b[0] - a[0]) / 2 + 13 + 12 * beat) * lerp(2.2, 1, e), rh = ((b[1] - a[1]) / 2 + 3 + 9 * beat) * lerp(4.4, 1, e), w = PW, h = P22.crop[3] - P22.crop[1];
  if (k <= 0) return null;
  const box = {x: cx - rw, y: cy - rh, width: 2 * rw, height: 2 * rh, rx: rh};
  return (
    <svg style={{position: 'absolute', left: 0, top: 0}} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <defs><filter id="a12b" x="-40%" y="-120%" width="180%" height="340%"><feGaussianBlur stdDeviation={9} /></filter><mask id="a12m"><rect width={w} height={h} fill="#fff" /><rect {...box} fill="#000" filter="url(#a12b)" /></mask></defs>
      <rect width={w} height={h} fill="#241608" opacity={0.44 * e} mask="url(#a12m)" />
      <rect {...box} fill="#FFE07A" opacity={(0.34 + 0.4 * beat) * e} style={{mixBlendMode: 'multiply'}} />
      <rect {...box} fill="none" stroke="#FFB92E" strokeWidth={15 + 15 * beat} opacity={(0.8 + 0.2 * beat) * c01(k * 2)} filter="url(#a12b)" style={{mixBlendMode: 'multiply'}} /><rect {...box} fill="none" stroke="#E79A10" strokeWidth={5.5 + 3 * beat} opacity={c01(k * 2)} />
    </svg>
  );
};
const cap = {'data-cap': '0.7'};
/** THE TWO LINES, one above the other, in px of the picture: ALONE | THROUGH FAITH, and under it the empty box | BY FAITH. The box is as wide as the word it is waiting for, so the eye falls into the hole */
const PR = {x: 84, r: 996, col: 104, two: 528, top: 352, low: 620, F: 86, head: 44} as const;
const HEAD = '#6E2418', T8 = {fontFamily: FONT.caption, fontWeight: 800} as const;
const ProofCard: React.FC<{y: number; h: number; tip?: number; children: React.ReactNode}> = ({y, h, tip, children}) => { const d = `M ${PR.x + 16} ${y} ${tip ? `L ${tip - 32} ${y} L ${tip} ${y - 34} L ${tip + 32} ${y} ` : ''}L ${PR.r - 16} ${y} Q ${PR.r} ${y} ${PR.r} ${y + 16} L ${PR.r} ${y + h - 16} Q ${PR.r} ${y + h} ${PR.r - 16} ${y + h} L ${PR.x + 16} ${y + h} Q ${PR.x} ${y + h} ${PR.x} ${y + h - 16} L ${PR.x} ${y + 16} Q ${PR.x} ${y} ${PR.x + 16} ${y} Z`;
  return <g><path d={d} transform="translate(0 16)" fill="#0A0604" opacity={0.5} filter="url(#a12s)" /><path d={d} fill="#FBF5E4" stroke={INK} strokeWidth={6} strokeLinejoin="round" />{children}</g>; };
/** Luther's line. `beat` 0..1: the word ALONE beats once */
const LutherCard: React.FC<{k: number; tip: number; beat: number}> = ({k, tip, beat}) => { const y = PR.top, v2 = useV2(), row = v2 ? {'data-g': 'ger'} : {}; return k <= 0 ? null : (
  <g transform={`translate(${tip} ${y - 34}) scale(${lerp(0.92, 1, ease(k)).toFixed(4)}) translate(${-tip} ${34 - y})`}><ProofCard y={y} h={248} tip={tip}>
    {/* version 2: one short name a card, and it belongs to its line (a two-second shot: ten words in all, not nineteen) */}
    <text data-txt="label" {...row} {...cap} x={PR.col} y={y + (v2 ? 61 : 52)} fontSize={v2 ? 57 : PR.head} {...T8} fill="#5E5242">{v2 ? 'LUTHER:' : "LUTHER'S GERMAN, 1522"}</text>
    <rect x={PR.col - 8} y={y + 84} width={414} height={132} rx={20} fill="#FFDB66" opacity={0.95 * beat} />
    <text data-txt="key" {...row} {...cap} x={PR.col} y={y + 189} fontSize={108} {...T8} fill={RED}>ALONE</text>
    <text data-txt="key" {...cap} data-g="ger" x={PR.two} y={y + 140} fontSize={PR.F} letterSpacing={-1.5} {...T8} fill={INK}>THROUGH</text><text data-txt="key" {...cap} data-g="ger" x={PR.two} y={y + 218} fontSize={PR.F} {...T8} fill={INK}>FAITH</text>
  </ProofCard></g>); };
/** Paul's line in plain English, and the empty place. It stays EMPTY; `gap` 0..1 turns its frame red with one beat. One Greek word stays as the proof */
const PaulCard: React.FC<{k: number; gap: number}> = ({k, gap}) => { const v2 = useV2(), y = PR.low, beat = 1 + 0.06 * Math.sin(Math.PI * c01(gap)), S = {x: PR.col - 2, y: y + 74, w: 406, h: 164}; return k <= 0 ? null : (
  <g transform={`translate(0 ${(70 * (1 - k)).toFixed(2)})`} opacity={c01(k * 4)}><ProofCard y={y} h={258}>
    <text data-txt="label" {...(v2 ? {'data-g': 'grk'} : {})} {...cap} x={PR.col} y={y + (v2 ? 61 : 52)} fontSize={v2 ? 57 : PR.head} {...T8} fill={HEAD}>{v2 ? 'PAUL:' : "PAUL'S GREEK · ROMANS 3:28"}</text>
    <rect {...{x: S.x, y: S.y, width: S.w, height: S.h}} transform={`translate(${S.x + S.w / 2} ${S.y + S.h / 2}) scale(${beat.toFixed(4)}) translate(${-S.x - S.w / 2} ${-S.y - S.h / 2})`} rx={22} fill={mixHex('#EFE3C4', '#FFE3A0', gap)} stroke={mixHex('#8E7850', RED, c01(gap * 2))} strokeWidth={6} strokeDasharray="22 14" />
    {v2 && <g {...T8} fill={mixHex('#8E7850', RED, c01(gap * 2))} textAnchor="middle" fontSize={58}><text data-txt="label" {...cap} data-g="grk" x={S.x + S.w / 2} y={S.y + 70}>NO WORD</text><text data-txt="label" {...cap} data-g="grk" x={S.x + S.w / 2} y={S.y + 130}>HERE</text></g>}
    <text data-txt="key" {...cap} data-g="grk" x={PR.two} y={y + 142} fontSize={PR.F} {...T8} fill={INK}>BY</text>{!v2 && <text x={PR.two + 148} y={y + 138} fontFamily={SERIF} fontWeight={600} fontSize={70} fill="#6B573A">πίστει</text>}
    <text data-txt="key" {...cap} data-g="grk" x={PR.two} y={y + 220} fontSize={PR.F} {...T8} fill={INK}>FAITH</text>
  </ProofCard></g>); };
/** where Luther said so: it comes when the voice says it, by then the two lines have been read */
const SourceLine: React.FC<{k: number}> = ({k}) => k <= 0 ? null : (
  <g opacity={c01(k * 2)} transform={`translate(0 ${(16 * (1 - ease(k))).toFixed(2)})`}><rect x={PR.x + 30} y={918} width={700} height={126} rx={14} fill="#241A12" stroke="#FBF5E4" strokeWidth={4} />
    <g {...T8} fill="#FBF5E4" textAnchor="middle" fontSize={44}><text data-txt="note" {...cap} data-g="src" x={PR.x + 380} y={972}>LUTHER, OPEN LETTER</text><text data-txt="note" {...cap} data-g="src" x={PR.x + 380} y={1022}>ON TRANSLATING, 1530</text></g></g>
);
/** the ringed line of the old print and the three cards under it sit this much lower: the print's line ABOVE the ring then starts under the phone's two top icons, not behind them */
const P12_DOWN = 24;
const Shot12: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(), v2 = useV2(); if (!ok) return null;
  const k = (a: number, d: number) => c01((t - a) / d), beat = Math.sin(Math.PI * k(PROOF.pulse, 0.62)), word = Math.sin(Math.PI * k(PROOF.drop, 0.42)), lie = 1 - Math.pow(1 - k(PROOF.sheet, PROOF.lies - PROOF.sheet), 3);
  // the page lies at its full size from the first frame; only a slow breath closer. Nothing else moves but the two marks and the one source line
  const u = (t - CUT[12]) / (shotEnd(12) - CUT[12]), rc = scanPoint(P22, PW, [750, 572]), cam: PlaneCam = {look: rc, to: [480, 286 + P12_DOWN], s: lerp(1.12, 1.2, u), rx: 6, rz: -0.9, d: 3200}, rp = planePoint(cam, rc);
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" /><RealSheet src={P22} w={PW} /><div style={{position: 'absolute', inset: 0, width: PW, height: P22.crop[3] - P22.crop[1], background: '#FFF4D8', opacity: 0.42, mixBlendMode: 'soft-light'}} /><RingLight k={k(PROOF.ring, 0.26)} beat={beat} /></Plane>
      <LampPool id="a12l" at={[500, 520]} r={[1050, 1080]} dark={0.55} soft={0.5} warm={0.08} t={t} />
      {/* the old print runs out into shade at the top, at the bottom and at both sides: none of it lies half under the phone's clock, its icons, the channel name or the screen's edge */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,12,8,1) 0px, rgba(20,12,8,1) 228px, rgba(20,12,8,0) 266px), linear-gradient(0deg, rgba(20,12,8,1) 0px, rgba(20,12,8,1) 446px, rgba(20,12,8,0) 540px), linear-gradient(90deg, rgba(20,12,8,1) 0px, rgba(20,12,8,1) 62px, rgba(20,12,8,0.5) 120px, rgba(20,12,8,0) 210px, rgba(20,12,8,0) 690px, rgba(20,12,8,0.5) 790px, rgba(20,12,8,1) 872px, rgba(20,12,8,1) 1080px)'}} />
      {v2 && <AbsoluteFill style={{background: 'rgba(20,12,8,0.62)'}} />}
      <Svg><defs><filter id="a12s" x="-20%" y="-30%" width="140%" height="180%"><feGaussianBlur stdDeviation={15} /></filter></defs>
        <g transform={`translate(0 ${P12_DOWN})`}><PaulCard k={lie} gap={k(PROOF.gap, 0.14)} /><LutherCard k={k(PROOF.slip, 0.16)} tip={rp[0]} beat={word} /></g></Svg>
      <TextScan />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOTS 14 and 17: two letters */
/** the light of the reader's lamp from outside the picture, over the table's upper right corner: only a soft pool, no lamp (seen from above it read as a plate or a sun on the wood) */
const LampGlow: React.FC<{t: number}> = ({t}) => <g><defs><radialGradient id="a14hg"><stop offset="0" stopColor="#FFE2A6" stopOpacity={0.62} /><stop offset="0.35" stopColor="#FFDA98" stopOpacity={0.36} /><stop offset="0.7" stopColor="#FFD488" stopOpacity={0.1} /><stop offset="1" stopColor="#FFD080" stopOpacity={0} /></radialGradient></defs><ellipse cx={1010} cy={-40} rx={760} ry={640} fill="url(#a14hg)" opacity={0.9 + 0.03 * Math.sin(t * 2.1)} style={{mixBlendMode: 'screen'}} /></g>;
/** A FOLDED PAPYRUS LETTER, the name on its outside in ink: soft wavy edges, the sheet's own free edge folded down over it, a turned-up corner, one cord with a lump of sealing clay. Same size and same place
    of the name as PapyrusLetter (FaithPaper), whose square weave and stiff bars read as a wooden sign */
const FoldedLetter: React.FC<{name: string; x: number; y: number; w: number; rot?: number; lift?: number; glow?: number; seed?: number}> = ({name, x, y, w, rot = 0, lift = 0, glow = 0, seed = 1}) => {
  const k = w / 420, id = `fl${name}`, e = (i: number, a = 4) => ((h1(i, seed) - 0.5) * 2 * a), N = (v: number) => v.toFixed(1), cH = 74, tw = inkWidth(name, cH, 6), cx = Math.max(-190, -tw / 2 - 36);
  const sheet = (o: number) => `M ${N(-203 + e(o))} ${N(-66 + e(o + 1))} C -140 ${N(-77 + e(o + 2))}, -70 ${N(-67 + e(o + 3))}, 6 ${N(-73 + e(o + 4))} C 80 ${N(-79 + e(o + 5))}, 140 ${N(-68 + e(o + 6))}, ${N(199 + e(o + 7))} -71 Q 209 -70 207 -58 C ${N(203 + e(o + 8))} -24, ${N(211 + e(o + 9))} 12, 206 ${N(44 + e(o + 10))} L 172 74 C 110 ${N(77 + e(o + 11))}, 50 ${N(69 + e(o + 12))}, -18 ${N(74 + e(o + 13))} C -90 ${N(80 + e(o + 14))}, -150 ${N(70 + e(o + 15))}, -197 74 Q -208 73 -206 60 C ${N(-203 + e(o + 16))} 26, ${N(-211 + e(o + 17))} -20, -207 -54 Q -207 -64 ${N(-203 + e(o))} ${N(-66 + e(o + 1))} Z`;
  const top = sheet(0), flap = `M -207 ${N(47 + e(31))} C -150 ${N(53 + e(32))}, -96 ${N(45 + e(33))}, -40 ${N(51 + e(34))} C 20 ${N(56 + e(35))}, 90 ${N(46 + e(36))}, 206 ${N(50 + e(37))}`, cord = `M ${N(cx + 4)} -76 C ${N(cx - 5)} -36, ${N(cx + 6)} 24, ${N(cx - 2)} 82`;
  return (
    <g transform={`translate(${N(x)} ${N(y)}) rotate(${rot.toFixed(3)}) scale(${k.toFixed(4)})`} strokeLinecap="round" strokeLinejoin="round">
      <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex('#E6D2A0', '#FFEBB4', glow)} /><stop offset="0.3" stopColor={mixHex('#EFDDB0', '#FFF0C0', glow)} /><stop offset="1" stopColor={mixHex('#D9C08A', '#FFDC94', glow)} /></linearGradient>
        <filter id={`${id}b`} x="-20%" y="-60%" width="140%" height="230%"><feGaussianBlur stdDeviation={7 + 12 * lift} /></filter><filter id={`${id}s`} x="-20%" y="-60%" width="140%" height="230%"><feGaussianBlur stdDeviation={5} /></filter><clipPath id={`${id}c`}><path d={top} /></clipPath></defs>
      <path d={top} transform={`translate(${N(8 + 20 * lift)} ${N(12 + 46 * lift)})`} fill="#0A0604" opacity={0.5 - 0.18 * lift} filter={`url(#${id}b)`} />
      <g transform={`translate(0 ${N(-26 * lift)}) scale(1 ${N(1 - 0.06 * lift)})`}>
        {/* one more layer of the folded sheet looks out under it */}
        <path d={sheet(40)} transform="translate(5 8) rotate(0.7)" fill={mixHex('#C2A66E', '#E8C27A', glow)} stroke={INK} strokeWidth={3.4} />
        <path d={top} fill={`url(#${id}g)`} />
        <g clipPath={`url(#${id}c)`} fill="none">
          {/* the fibres: short, faint, never a grid */}
          {Array.from({length: 34}, (_, i) => { const fx = -200 + 390 * h1(i, seed + 5), fy = -66 + 134 * h1(i, seed + 6), l = 26 + 60 * h1(i, seed + 7); return <path key={i} d={`M ${N(fx)} ${N(fy)} q ${N(l / 2)} ${N(e(i + 60, 2.4))} ${N(l)} ${N(e(i + 90, 2))}`} stroke="#A2854E" strokeWidth={1.5} opacity={0.32} />; })}
          {/* the old crease down the middle of the fold, the free edge folded over from above, its thin shade */}
          <path d={flap} transform="translate(0 7)" stroke="#6B4E22" strokeWidth={10} opacity={0.4} filter={`url(#${id}s)`} /><path d={flap} stroke={INK} strokeWidth={3} opacity={0.85} /><path d={flap} transform="translate(0 -3.4)" stroke="#FFF6D8" strokeWidth={2.4} opacity={0.75} />
          <path d={`M ${N(tw / 2 + 44)} -78 C ${N(tw / 2 + 41)} -30, ${N(tw / 2 + 47)} 10, ${N(tw / 2 + 43)} 48`} stroke="#8D6E3A" strokeWidth={3} opacity={0.6} /><path d={`M ${N(tw / 2 + 48)} -78 C ${N(tw / 2 + 45)} -30, ${N(tw / 2 + 51)} 10, ${N(tw / 2 + 47)} 48`} stroke="#FFF6D8" strokeWidth={3} opacity={0.7} />
          {glow > 0.01 && <ellipse cx={0} cy={0} rx={210} ry={94} fill="#FFF0B8" opacity={0.36 * glow} />}
        </g>
        <path d={top} fill="none" stroke={INK} strokeWidth={4.2} />
        {/* the corner turns up */}
        <path d={`M 206 ${N(44 + e(10))} C 194 42, 180 46, 172 50 C 174 58, 174 66, 172 74 Z`} fill={mixHex('#F7EBC8', '#FFF6D6', glow)} stroke={INK} strokeWidth={3.4} />
        <InkWordArt w={{text: name, x: -tw / 2, y: cH / 2 - 1, cap: cH, gap: 6}} color={mixHex('#2A1B10', '#6E2E0A', glow)} seed={seed + 2} />
        <path d={cord} fill="none" stroke={INK} strokeWidth={9} /><path d={cord} fill="none" stroke="#B08A52" strokeWidth={4.6} />
        <g transform={`translate(${N(cx)} -2) scale(${tw > 300 ? 0.74 : 1}) translate(${N(-cx)} 2)`}><path d={`M ${N(cx - 19)} -4 C ${N(cx - 20)} -20, ${N(cx - 6)} -25, ${N(cx + 6)} -23 C ${N(cx + 20)} -20, ${N(cx + 22)} -6, ${N(cx + 18)} 6 C ${N(cx + 14)} 19, ${N(cx - 2)} 21, ${N(cx - 10)} 16 C ${N(cx - 17)} 12, ${N(cx - 19)} 4, ${N(cx - 19)} -4 Z`} fill="#8C4A35" stroke={INK} strokeWidth={4} /><ellipse cx={cx} cy={-2} rx={9.5} ry={11} fill="none" stroke="#5E2C1E" strokeWidth={3} /><path d={`M ${N(cx - 12)} -11 Q ${N(cx - 6)} -18 ${N(cx + 3)} -18`} fill="none" stroke="#C98468" strokeWidth={3} /></g>
      </g>
    </g>
  );
};
const LTR = {w: 356, y: 610, paul: 274, james: 788} as const;
const TABLE_CAM: PlaneCam = {look: [0, 0], to: [540, 600], s: 0.6, rx: 12, rz: -1.4, d: 3000};
const Shot14: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const no = at('No', 41.5), P = at('Paul', 39.5), J = at('James', 40.5), toP = sm(P - 0.25, P + 0.05, t) * (1 - sm(P + 0.35, J - 0.05, t)), toJ = sm(J - 0.3, J + 0.05, t) * (1 - sm(J + 0.35, J + 0.75, t)), off = sm(no - 0.04, no + 0.4, t), x = 540 - 27 * toP + 62 * toJ;
  const tip: Pt = [x + 3 * Math.sin(t * 2.2) + 420 * off, 704 + 34 * toP + 18 * toJ + 5 * Math.sin(t * 2.9) + 150 * off];   // from the right, under the names: neither JAMES nor the caption is ever covered
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={TABLE_CAM}><TableTop tone="reader" seed={3} /></Plane>
      <LampPool id="a14l" at={[540, 640]} r={[lerp(980, 1100, off), lerp(1120, 1240, off)]} dark={0.56} soft={lerp(0.5, 0.6, off)} t={t} />
      <Svg><LampGlow t={t} /><FoldedLetter name="PAUL" x={LTR.paul} y={LTR.y} w={LTR.w} rot={-6} /><FoldedLetter name="JAMES" x={LTR.james} y={LTR.y} w={LTR.w} rot={6} seed={2} />
        <PointHand tip={tip} ang={-146 + 2 * toP + 5 * toJ + 6 * off} L={700} t={t} lift={0.55} uid="a14" /></Svg>
      <TextScan />
    </AbsoluteFill>
  );
};
const Shot17: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const agree = at('agrees', 49.7), join = ease((t - CUT[17] - 0.05) / (agree + 0.22 - CUT[17] - 0.05)), up = sm(at('He gives', 50.6) - 0.15, at('picture', 51), t), glow = sm(at('gives', 50.6), at('picture', 51) + 0.1, t), w = 342, br = 3 * Math.sin(t * 1.8) * up;
  const px = lerp(357, 371, join), jx = lerp(714, 669, join) - 30 * up, jy = lerp(612, 604, join) - 160 * up + br, jr = lerp(4.5, 1.5, join) - 8 * up, jw = w * (1 + 0.1 * up), jc = Math.cos(jr * D2), js = Math.sin(jr * D2), lt = 26 * up * (jw / 420);
  const R: CloseHandProps = {tip: [jx + jc * jw * 0.478 + js * lt, jy + js * jw * 0.478 + 40 - lt], ang: 212 + 0.5 * jr, L: 450 * (1 + 0.06 * up), t, press: 1, lift: 0.05 + 0.5 * up, uid: 'a17r'}, L: CloseHandProps = {tip: [px - w * 0.462, 656], ang: -32, hand: 'l', L: 450, t: t + 3, press: 1, lift: 0.03, uid: 'a17l'};
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={TABLE_CAM}><TableTop tone="reader" seed={3} /></Plane>
      <LampPool id="a17l" at={[lerp(540, 640, up), lerp(640, 540, up)]} r={[1040, 1120]} dark={0.54} soft={0.52} t={t} />
      <Svg><LampGlow t={t} /><Tag h={L} part="under" /><FoldedLetter name="PAUL" x={px} y={612} w={w} rot={lerp(-6, -2, join)} /><Tag h={L} part="thumb" /></Svg>
      <Svg><Tag h={R} part="under" /><FoldedLetter name="JAMES" x={jx} y={jy} w={jw} rot={jr} lift={up} glow={glow} seed={2} /><Tag h={R} part="thumb" /></Svg>
      <TextScan />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ what the video mounts */
const SHOTS: [number, React.FC<{t: number}>][] = [[4, Shot4], [5, Shot5], [6, Shot6], [12, Shot12], [14, Shot14], [17, Shot17]];
/** the frames of this group: [from, to) */
export const A_RANGES: [number, number][] = [[shotFrames(4)[0], shotFrames(6)[1]], [shotFrames(12)[0], shotFrames(14)[1]], shotFrames(17)];
/** seconds in which a card of these shots already says the spoken words (no caption): none, the pages here show the proof and the voice tells the story */
export const A_QUIET: [number, number][] = [];
export const FaithShotsA: React.FC<{t: number}> = ({t}) => {
  const f = Math.round(t * FPS), s = SHOTS.find(([n]) => { const [a, b] = shotFrames(n); return f >= a && f < b; });
  if (!s || /* shot 12b (FaithShotsB): Luther's own face on "and Luther said so himself" */ (s[0] === 12 && t >= GREEK_AT - 1e-4)) return null;
  const S = s[1];
  return <S t={t} />;
};
