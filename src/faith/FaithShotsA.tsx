/* "faith", GROUP A: the street of today (shots 4, 5) and the evidence on the reader's table (shots 6, 12 + 13, 14, 17). Brief: docs/faith/build_brief.md; the street:
   FaithStreet.tsx. One export, FaithShotsA: it draws the shot of the video second `t` and nothing outside the group's frames. No captions, no sound.
   The table is the table of frame 0: the same wood, lamp, hand and green sleeve. THE TWO REAL IMAGES (docs/faith/images.md) are cropped and lit, never altered. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT} from '../theme';
import type {FaceParams} from '../characters/Person';
import {LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {frameAt, type Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import {Lit} from '../engine/light/LightKit';
import {at3, lightPlan3} from '../engine/light/LightPlan3';
import {TextScan} from '../engine/words/WordsKit';
import {FAITH_BODY, Reader, ReaderHeadClip} from './FaithCast';
import {FIT} from './FaithHill';
import {CUT, FPS, at, endOf, shotEnd, shotFrames} from './faithTimes';
import {PointHand, READER_SHADE, READER_SKIN, RestHand, type CloseHandProps} from './FaithHand';
import {BIBLE, BiblePage, BookSpread, GreyPrint, INK, LampPool, PAGE, PAGE_EDGE, PRINT_QUIET, PapyrusLetter, Plane, REAL, RED, RING_1522, RealSheet, SERIF, SPREAD, TableTop, V24, c01, camLerp, ease, h1, lerp, mixHex, planePoint, scanPoint, sm, useFaithFonts, verseWords, wordPoint, type PlaneCam, type Pt, type RealSrc, type WordLook} from './FaithPaper';
import {PageHand, PinchHand, ReaderHold, ReaderJumper, TagHand} from './FaithReaderHands';
import {STREET, StreetStage, streetPeople} from './FaithStreet';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
const D2 = Math.PI / 180;

/* ============================================================================================================ a hand that HOLDS an edge */
/** a point in the hand's own frame: `f` along the thumb, `w` toward the fingers, in hand lengths from the pad of the thumb */
const inHand = (h: CloseHandProps) => { const a = h.ang * D2, c = Math.cos(a), s = Math.sin(a), g = h.hand === 'l' ? -1 : 1; return (f: number, w: number) => `${(h.tip[0] + (c * f - s * w * g) * h.L).toFixed(1)} ${(h.tip[1] + (s * f + c * w * g) * h.L).toFixed(1)}`; };
/** the thumb of RestHand, the same three numbers as in FaithHand.tsx (not exported there) */
const THUMB: {A: number; B: Pt; N: number} = {A: -56, B: [-128, -236], N: 372};
/** a point of RestHand's own drawing (wrist at 0,0, fingers up, 950 = L) in the picture */
const onHand = (h: CloseHandProps) => { const P = inHand(h), a = THUMB.A * D2, tx = THUMB.B[0] + (THUMB.N - 52) * Math.sin(a), ty = THUMB.B[1] - (THUMB.N - 52) * Math.cos(a); return (x: number, y: number) => P(((x - tx) * Math.sin(a) - (y - ty) * Math.cos(a)) / 950, ((x - tx) * Math.cos(a) + (y - ty) * Math.sin(a)) / 950); };
/** the open hand with its thumb root drawn over: one soft line from the wrist into the thumb, where FaithHand leaves a notch and a gap */
const ThumbRoot: React.FC<{h: CloseHandProps}> = ({h}) => { const Q = onHand(h), d = `M ${Q(-137, -100)} C ${Q(-154, -136)}, ${Q(-190, -209)}, ${Q(-237, -240)}`; return <g strokeLinecap="round" strokeLinejoin="round"><path d={d} fill="none" stroke={INK} strokeWidth={(9 * h.L) / 950} /><path d={`${d} L ${Q(-210, -252)} L ${Q(-140, -200)} L ${Q(-118, -110)} Z`} fill={h.skin ?? READER_SKIN} /></g>; };
const Open: React.FC<{h: CloseHandProps}> = ({h}) => <g><RestHand {...h} /><ThumbRoot h={h} /></g>;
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
const Shot4: React.FC<{t: number}> = ({t}) => {
  const u = ease((t - CUT[4]) / (shotEnd(4) - CUT[4])), cam: Cam3 = frameAt(0, [0, 1.45, 0], lerp(2.72, 2.62, u), 600, 6, 3, 34, lerp(350, 358, u)), re = 0.5 + 0.5 * Math.sin((t - CUT[4]) * 3.4 - 1.2);
  return <StreetStage t={t} seed="a4" cam={cam} people={streetPeople(cam, t)}
    front={<Holding cam={cam} t={t} down={1} rig={{turn: 0.6, tilt: 11, pitch: 0.95, lookX: lerp(0.32, 0.6, re), lookY: 1.4}} />} />;
};

/* ============================================================================================================ SHOT 5: just believe; then she looks up */
/** the cut inside the shot, on "So where" */
export const LOOKUP_AT = Math.floor((at('So where', 13) - 0.02) * FPS + 1e-6) / FPS;
/** 5a, through her own eyes: the small Bible in her two hands over the pavement, the right thumb comes to rest under FAITH ALONE */
const PageInHands: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const u = c01((t - CUT[5]) / (LOOKUP_AT - CUT[5])), sway = 3 * Math.sin(t * 1.7), cam: PlaneCam = {look: [BIBLE.x, BIBLE.y24 + 3 * BIBLE.size * BIBLE.lead], to: [272 + sway, lerp(934, 926, u)], s: lerp(0.302, 0.306, u), rx: 10, rz: -2.4 + 0.3 * Math.sin(t * 1.3), d: 2800};
  const W = verseWords(), rest = planePoint(cam, wordPoint(W, V24.alone, 0.1, 0.62)), k = sm(CUT[5] - 0.25, at('believe', 11.9) - 0.05, t), lk = sm(at('Just believe', 11.5) - 0.05, at('believe', 11.9) + 0.1, t);
  const look = (i: number): WordLook => i === V24.faith || i === V24.alone ? {k: lk, glow: '#FFE27A', bold: true, ink: INK} : {dim: 0.28};
  const R: CloseHandProps = {tip: [rest[0] + 120 * (1 - k), rest[1] + 26 + 40 * (1 - k)], ang: 194 - 6 * (1 - k), L: 1050, t, press: k, down: [0.3, 0.9], uid: 'a5r'}, lt = planePoint(cam, [-420, BIBLE.h - 330]), L: CloseHandProps = {tip: lt, ang: -22, hand: 'l', L: 1050, t: t + 2, press: 1, down: [0.3, 0.9], uid: 'a5l'};
  return (
    <AbsoluteFill style={{background: '#AEB6B8', overflow: 'hidden'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, filter: 'blur(5px)'}}>
        {Array.from({length: 9}, (_, r) => Array.from({length: 5}, (_q, c) => <rect key={`${r}${c}`} x={-190 + c * 330 + (r % 2) * 165 + sway * 0.4} y={-60 + r * 232} width={322} height={224} rx={6} fill={['#BCC2C2', '#B2BABC', '#C3C8C7', '#B7BEBF'][Math.floor(h1(r * 7 + c, 3) * 4)]} stroke="#838D92" strokeWidth={9} />))}
        {Array.from({length: 9}, (_, i) => 60 + 960 * h1(i, 5) > 760 && h1(i, 6) < 0.72 ? null : <path key={i} transform={`translate(${60 + 960 * h1(i, 5)} ${40 + 1500 * h1(i, 6)}) rotate(${360 * h1(i, 7)}) scale(${0.8 + 0.5 * h1(i, 8)})`} d="M -40 0 C -18 -26, 20 -24, 44 0 C 20 20, -18 22, -40 0 Z" fill={['#A8935A', '#96834F', '#8C8A58'][i % 3]} />)}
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
  if (t < LOOKUP_AT - 1e-4) return <PageInHands t={t} />;
  // 5b: her face in three-quarter; on "where" the eyes leave the page first, then the head, past the camera
  const w = at('where', 13), eyes = sm(w - 0.08, w + 0.16, t), head = sm(w, w + 0.5, t), cam: Cam3 = frameAt(0, [0, 1.45, 0], 1.98, 590, 7, 1, 30, 420);
  return <StreetStage t={t} seed="a5" cam={cam} people={streetPeople(cam, t, -2, 3)} blur={3}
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
      <Plane cam={cam}><TableTop tone="reader" /><BookSpread picture={CRANACH} caption="MARTIN LUTHER" sub="PAINTED 1528" turn={turn} left={left} /></Plane>
      <Svg><PageHand {...hand} uid="a6" arm={<RestHand {...hand} shadow={false} uid="a6s" />} /></Svg>
      <LampPool id="a6l" at={[560, 700]} r={[1050, 1150]} dark={0.6} soft={0.52} t={t} />
      <TextScan />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOT 12 (+ 13): the printed page of 1522, then Paul's Greek (REAL IMAGE) */
/** seconds: the ring closes and the plain English stands at once; Paul's sheet lies under it when "Greek" begins and BY FAITH lights; on "doesn't" the word ALONE beats once and
    a line drops from it to the empty place in Paul's line; NO "ALONE" lands there while the voice says "have it"; the ring beats once on "Luther said so himself" */
export const PROOF = {ring: CUT[12] - 0.08, slip: CUT[12] + 0.03, sheet: CUT[12] - 0.04, lies: at('Greek', 36) - 0.02, read: at('Greek', 36) + 0.04, drop: at("doesn't", 36.5) - 0.06, gap: at('have it', 36.8) - 0.03, pulse: at('Luther said', 37.8) - 0.02} as const;
const P22 = REAL.page1522, PW = P22.crop[2] - P22.crop[0];   // 1 plane unit = 1 px of the scan
/** `beat` 0..1: one slow beat of light, a little wider and brighter */
const RingLight: React.FC<{k: number; beat?: number}> = ({k, beat = 0}) => {
  const a = scanPoint(P22, PW, [RING_1522[0], RING_1522[1]]), b = scanPoint(P22, PW, [RING_1522[2], RING_1522[3]]), e = ease(k), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rw = ((b[0] - a[0]) / 2 + 13 + 12 * beat) * lerp(2.2, 1, e), rh = ((b[1] - a[1]) / 2 + 3 + 9 * beat) * lerp(4.4, 1, e), w = PW, h = P22.crop[3] - P22.crop[1];
  if (k <= 0) return null;
  const box = {x: cx - rw, y: cy - rh, width: 2 * rw, height: 2 * rh, rx: rh};
  return (
    <svg style={{position: 'absolute', left: 0, top: 0}} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <defs><filter id="a12b" x="-40%" y="-120%" width="180%" height="340%"><feGaussianBlur stdDeviation={9} /></filter><mask id="a12m"><rect width={w} height={h} fill="#fff" /><rect {...box} fill="#000" filter="url(#a12b)" /></mask></defs>
      <rect width={w} height={h} fill="#241608" opacity={0.12 * e} mask="url(#a12m)" />
      <rect {...box} fill="#FFE07A" opacity={(0.34 + 0.4 * beat) * e} style={{mixBlendMode: 'multiply'}} />
      <rect {...box} fill="none" stroke="#FFB92E" strokeWidth={15 + 15 * beat} opacity={(0.8 + 0.2 * beat) * c01(k * 2)} filter="url(#a12b)" style={{mixBlendMode: 'multiply'}} /><rect {...box} fill="none" stroke="#E79A10" strokeWidth={5.5 + 3 * beat} opacity={c01(k * 2)} />
    </svg>
  );
};
const cap = {'data-cap': '0.7'};
/** the thing to READ: plain English, large, on a white slip whose point stands under the ring. `beat` 0..1: the word ALONE beats once */
const Slip: React.FC<{x: number; y: number; k: number; tip: number; beat?: number}> = ({x, y, k, tip, beat = 0}) => k <= 0 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: 760, transform: `translate(-50%, 0) scale(${lerp(0.9, 1, ease(k)).toFixed(4)})`, transformOrigin: `${380 + tip - x}px 0`, background: '#FBF5E4', borderRadius: 16, boxShadow: `0 0 0 5px ${INK}, 0 16px 34px rgba(0,0,0,0.5)`, padding: '10px 0 12px', textAlign: 'center', whiteSpace: 'nowrap', fontFamily: FONT.caption, fontWeight: 800, color: INK}}>
    <svg style={{position: 'absolute', left: 380 + tip - x - 34, top: -38}} width={68} height={44}><path d="M 2 41 L 34 4 L 66 41" fill="#FBF5E4" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg>
    <div style={{position: 'absolute', left: 150, top: 14, width: 460, height: 102, borderRadius: 20, background: '#FFDB66', opacity: 0.95 * beat}} /><div data-txt="key" {...cap} style={{position: 'relative', fontSize: 112, lineHeight: 0.98, color: RED, transform: `scale(${(1 + 0.08 * beat).toFixed(4)})`}}>ALONE</div><div data-txt="key" {...cap} style={{/* 76 is the largest that stays inside the slip with a margin: 86 ran over both edges (tried 2026-12-28) */ fontSize: 76, lineHeight: 1.02}}>THROUGH FAITH</div>
    <div data-txt="note" {...cap} style={{fontSize: 38, lineHeight: 1.15, marginTop: 6, color: '#5E5242'}}>LUTHER'S NEW TESTAMENT, 1522</div>
  </div>
);
/** PAUL'S LINE ON A PLAIN SHEET, plane units: x 0 to 1500, y 0 to PS.h. What the viewer READS is JUSTIFIED BY FAITH and then an empty place, framed by a broken line, as large as the
    two words: there is no word there. The Greek stands small over its English; the rest of the verse is one small row. Clean type, never called a real image.
    `lit` 0..2 lights the two rows, `gap` 0..1 lands the mark in the empty place */
const PS = {w: 1500, h: 846, slot: {x: 914, y: 222, w: 502, h: 378}} as const;
const PaulSheet: React.FC<{lit: number; gap: number}> = ({lit, gap}) => {
  const T = {fontFamily: FONT.caption, fontWeight: 800} as const, S = PS.slot, land = gap <= 0 ? 0 : 1 + 0.16 * Math.pow(1 - gap, 2), F = 150;
  const hero = [{g: 'δικαιοῦσθαι', e: 'JUSTIFIED', y: 394}, {g: 'πίστει', e: 'BY FAITH', y: 598}];
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={PS.w} height={PS.h} viewBox={`0 0 ${PS.w} ${PS.h}`}>
      <defs><filter id="a12gb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={24} /></filter><linearGradient id="a12gp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FAF1D8" /><stop offset="1" stopColor="#E6D6AE" /></linearGradient></defs>
      <rect x={24} y={34} width={PS.w} height={PS.h} fill="#0A0604" opacity={0.5} filter="url(#a12gb)" />
      <path d={`M 0 4 L 760 0 L ${PS.w} 5 L ${PS.w - 4} ${PS.h} L 640 ${PS.h - 5} L 3 ${PS.h} Z`} fill="url(#a12gp)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <text data-txt="label" {...cap} x={66} y={150} fontSize={F} {...T} fill="#7A2A1C">PAUL'S GREEK</text>
      <path d={`M 66 184 L ${PS.w - 72} 181`} stroke="#7A2A1C" strokeWidth={6} opacity={0.55} />
      {hero.map((q, i) => { const k = ease(lit - i), w = i ? 762 : 842; return <g key={i}>
        {k > 0.01 && <rect x={48} y={q.y - 122} width={w} height={138} rx={20} fill="#FFDB66" opacity={0.85 * k} />}
        <text x={72} y={q.y - (i ? 126 : 130)} fontFamily={SERIF} fontWeight={600} fontSize={74} fill="#6B573A">{q.g}</text>
        <text data-txt="key" {...cap} data-g="greek" x={66} y={q.y} fontSize={F} {...T} fill={INK}>{q.e}</text>
      </g>; })}
      <rect x={S.x} y={S.y} width={S.w} height={S.h} rx={26} fill={mixHex('#EFE3C4', '#FFE3A0', gap)} stroke={mixHex('#8E7850', RED, c01(gap * 2))} strokeWidth={9} strokeDasharray="34 22" />
      {gap > 0 && <g transform={`translate(${S.x + S.w / 2} ${S.y + S.h / 2}) scale(${land.toFixed(4)})`} opacity={c01(gap * 2.5)} textAnchor="middle" fill={RED} {...T}><text data-txt="key" {...cap} data-g="gap" y={-22} fontSize={152}>NO</text><text data-txt="key" {...cap} data-g="gap" y={112} fontSize={98}>“ALONE”</text></g>}
      <text x={72} y={696} fontFamily={SERIF} fontWeight={600} fontSize={64} fill="#6B573A">χωρὶς ἔργων νόμου</text>
      <text data-txt="ref" {...cap} x={PS.w - 94} y={694} textAnchor="end" fontSize={62} {...T} fill="#7A2A1C">ROMANS 3:28</text>
      <text data-txt="note" {...cap} x={66} y={782} fontSize={72} {...T} fill="#4A3E30" textLength={PS.w - 160} lengthAdjust="spacingAndGlyphs">APART FROM WORKS OF THE LAW</text>
    </svg>
  );
};
/** from the added word down to the place where Paul has nothing. `k` 0..1: how far it has come */
const Drop: React.FC<{from: Pt; to: Pt; k: number}> = ({from, to, k}) => {
  if (k <= 0) return null;
  // the head of the arrow rides on the end of the line, as soon as the line falls
  const x = to[0], d = `M ${from[0]} ${from[1]} L ${x - 34} ${from[1]} Q ${x} ${from[1]} ${x} ${from[1] + 34} L ${x} ${to[1] - 12}`, L0 = x - 34 - from[0] + 55, L = L0 + to[1] - 46 - from[1], run = L * ease(k), y = from[1] + 34 + run - L0;
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round">{([['#FBF5E4', 20], [RED, 10]] as const).map(([c, w]) => <g key={c} stroke={c} strokeWidth={w}><path d={d} strokeDasharray={`${run.toFixed(1)} ${L * 2}`} />{y > from[1] + 50 && <path d={`M ${x - 24} ${y - 26} L ${x} ${y} L ${x + 24} ${y - 26}`} />}</g>)}</g>;
};
const Shot12: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const ring = c01((t - PROOF.ring) / 0.26), slip = c01((t - PROOF.slip) / 0.16), g = 1 - Math.pow(1 - c01((t - PROOF.sheet) / (PROOF.lies - PROOF.sheet)), 3), gap = c01((t - PROOF.gap) / 0.14), lit = 2 * c01((t - PROOF.read) / (PROOF.drop - PROOF.read)), pu = c01((t - PROOF.pulse) / 0.62), beat = Math.sin(Math.PI * pu), word = Math.sin(Math.PI * c01((t - PROOF.drop) / 0.42)), drop = c01((t - PROOF.drop - 0.05) / (PROOF.gap - PROOF.drop - 0.03));
  // the page lies at its full size from the first frame; only a slow breath closer. The ring and its slip stand over, Paul's sheet lies under: both proofs at once
  const u = (t - CUT[12]) / (shotEnd(12) - CUT[12]), rc = scanPoint(P22, PW, [750, 572]), cam: PlaneCam = {look: rc, to: [480, 322], s: lerp(1.12, 1.15, u), rx: 6, rz: -0.9, d: 3200}, rp = planePoint(cam, rc);
  const gc: PlaneCam = {look: [0, 0], to: [lerp(560, 62, g), 676 - 4 * u], s: 0.565, rx: 6, rz: lerp(3, -0.6, g), d: 3200}, corner = planePoint(gc, [PS.w - 34, PS.h - 30]), slot = planePoint(gc, [PS.slot.x + PS.slot.w - 72, PS.slot.y]), top = rp[1] + 62;
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" /><RealSheet src={P22} w={PW} /><div style={{position: 'absolute', inset: 0, width: PW, height: P22.crop[3] - P22.crop[1], background: '#FFF4D8', opacity: 0.42, mixBlendMode: 'soft-light'}} /><RingLight k={ring} beat={beat} /></Plane>
      <LampPool id="a12l" at={[500, 520]} r={[1050, 1080]} dark={0.55} soft={0.5} warm={0.08} t={t} />
      <Slip x={470} y={top} k={slip} tip={rp[0]} beat={word} />
      <Plane cam={gc}><PaulSheet lit={lit} gap={gap} /></Plane>
      <Svg><Drop from={[706, top + 66]} to={slot} k={drop} /><Open h={{tip: corner, ang: -142, L: 600, t, press: g, lift: 0.1 * (1 - g), uid: 'a12h'}} /></Svg>
      <TextScan />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOTS 14 and 17: two letters */
/** the reader's lamp seen from above, at the edge of the picture: a cream shade with its warm opening. Its light is the LampPool's */
const LampAbove: React.FC<{x: number; y: number; r: number; t: number}> = ({x, y, r, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <defs><radialGradient id="a14lg"><stop offset="0" stopColor="#FFFBE8" /><stop offset="0.55" stopColor="#FFE9AE" /><stop offset="1" stopColor="#E8B868" /></radialGradient><radialGradient id="a14hg"><stop offset="0.3" stopColor="#FFDF9A" stopOpacity={0.55} /><stop offset="0.6" stopColor="#FFD890" stopOpacity={0.2} /><stop offset="0.82" stopColor="#FFD488" stopOpacity={0.05} /><stop offset="1" stopColor="#FFD080" stopOpacity={0} /></radialGradient></defs>
    <circle r={r * 3} fill="url(#a14hg)" opacity={0.9 + 0.03 * Math.sin(t * 2.1)} style={{mixBlendMode: 'screen'}} />
    <circle r={r} fill="#D9BE8A" stroke={INK} strokeWidth={8} />{Array.from({length: 28}, (_, i) => { const a = (i * 2 * Math.PI) / 28; return <path key={i} d={`M ${(r * 0.6 * Math.cos(a)).toFixed(1)} ${(r * 0.6 * Math.sin(a)).toFixed(1)} L ${(r * 0.96 * Math.cos(a)).toFixed(1)} ${(r * 0.96 * Math.sin(a)).toFixed(1)}`} stroke="#A98A56" strokeWidth={5} opacity={0.7} />; })}
    <circle r={r * 0.58} fill="url(#a14lg)" stroke={INK} strokeWidth={7} />
  </g>
);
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
      <Svg><PapyrusLetter name="PAUL" x={LTR.paul} y={LTR.y} w={LTR.w} rot={-6} /><PapyrusLetter name="JAMES" x={LTR.james} y={LTR.y} w={LTR.w} rot={6} seed={2} />
        <PointHand tip={tip} ang={-146 + 2 * toP + 5 * toJ + 6 * off} L={700} t={t} lift={0.55} uid="a14" /></Svg>
      <Svg><LampAbove x={950} y={62} r={172} t={t} /></Svg>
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
      <Svg><Tag h={L} part="under" /><PapyrusLetter name="PAUL" x={px} y={612} w={w} rot={lerp(-6, -2, join)} /><Tag h={L} part="thumb" /></Svg>
      <Svg><LampAbove x={950} y={62} r={172} t={t} /><Tag h={R} part="under" /><PapyrusLetter name="JAMES" x={jx} y={jy} w={jw} rot={jr} lift={up} glow={glow} seed={2} /><Tag h={R} part="thumb" /></Svg>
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
  if (!s) return null;
  const S = s[1];
  return <S t={t} />;
};
