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
import {FAITH_BODY, Reader} from './FaithCast';
import {FIT} from './FaithHill';
import {CUT, FPS, at, endOf, shotEnd, shotFrames} from './faithTimes';
import {PointHand, READER_SHADE, READER_SKIN, RestHand, type CloseHandProps} from './FaithHand';
import {BIBLE, BiblePage, BookSpread, GS, GreekSheet, GreyPrint, INK, LampPool, PAGE, PAGE_EDGE, PRINT_QUIET, PapyrusLetter, Plane, REAL, RED, RING_1522, RealSheet, SERIF, SPREAD, TableTop, V24, c01, camLerp, ease, h1, lerp, mixHex, planePoint, scanPoint, sm, useFaithFonts, verseWords, wordPoint, type PlaneCam, type Pt, type RealSrc, type WordLook} from './FaithPaper';
import {STREET, StreetStage, streetPeople} from './FaithStreet';

const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
const D2 = Math.PI / 180;
/** the small line that says where a real image comes from */
const SOURCE = 'PUBLIC DOMAIN, WIKIMEDIA COMMONS';

/* ============================================================================================================ a hand that HOLDS an edge */
/** a point in the hand's own frame: `f` along the thumb, `w` toward the fingers, in hand lengths from the pad of the thumb */
const inHand = (h: CloseHandProps) => { const a = h.ang * D2, c = Math.cos(a), s = Math.sin(a), g = h.hand === 'l' ? -1 : 1; return (f: number, w: number) => `${(h.tip[0] + (c * f - s * w * g) * h.L).toFixed(1)} ${(h.tip[1] + (s * f + c * w * g) * h.L).toFixed(1)}`; };
/** the thumb lies ON the sheet, the palm is UNDER it and the fingers are hidden below: <Under> goes before the sheet, <Over> after it, with the same props.
    The hand ends at its own edge above the thumb, so no fingernail looks up from beneath a thing it carries */
/** the thumb of RestHand, the same three numbers as in FaithHand.tsx (not exported there) */
const THUMB: {A: number; B: Pt; N: number} = {A: -56, B: [-128, -236], N: 372};
/** a point of RestHand's own drawing (wrist at 0,0, fingers up, 950 = L) in the picture */
const onHand = (h: CloseHandProps) => { const P = inHand(h), a = THUMB.A * D2, tx = THUMB.B[0] + (THUMB.N - 52) * Math.sin(a), ty = THUMB.B[1] - (THUMB.N - 52) * Math.cos(a); return (x: number, y: number) => P(((x - tx) * Math.sin(a) - (y - ty) * Math.cos(a)) / 950, ((x - tx) * Math.cos(a) + (y - ty) * Math.sin(a)) / 950); };
/** the open hand with the one piece of its outline that FaithHand leaves out: the soft bulge between the thumb and the wrist */
const BaseInk: React.FC<{h: CloseHandProps}> = ({h}) => { const Q = onHand(h); return <path d={`M ${Q(-170, -152)} C ${Q(-179, -167)}, ${Q(-179, -186)}, ${Q(-171, -203)}`} fill="none" stroke={INK} strokeWidth={(8 * h.L) / 950} strokeLinecap="round" />; };
const Open: React.FC<{h: CloseHandProps}> = ({h}) => <g><RestHand {...h} /><BaseInk h={h} /></g>;
const Under: React.FC<{h: CloseHandProps}> = ({h}) => {
  const P = inHand(h), edge = `C ${P(-0.31, 0.2)}, ${P(-0.35, 0.25)}, ${P(-0.41, 0.29)} C ${P(-0.52, 0.36)}, ${P(-0.68, 0.43)}, ${P(-0.85, 0.52)}`;
  return <g><clipPath id={`${h.uid}gr`} clipPathUnits="userSpaceOnUse"><path d={`M ${P(-0.27, 0.12)} ${edge} L ${P(-2.6, 0.52)} L ${P(-2.6, -2.6)} L ${P(0.2, -2.6)} L ${P(0.2, 0.12)} Z`} /></clipPath>
    <g clipPath={`url(#${h.uid}gr)`}><RestHand {...h} uid={`${h.uid}u`} /><BaseInk h={h} /></g><path d={`M ${P(-0.27, 0.12)} ${edge}`} fill="none" stroke={INK} strokeWidth={h.L * 0.0085} strokeLinecap="round" /></g>;
};
/** A PINCH, the part under the sheet: the palm, wrist and sleeve of the open hand, but the index and the middle finger bend from their own knuckles and go in under the sheet's
    edge, opposite the thumb. `under`: where each of the two ends, a place the sheet covers. Draw it before the sheet and <Over> after it */
const PALM: [number, number][] = [[-176, -158], [-184, -190], [-150, -250], [-98, -276], [-130, -340], [-150, -478], [-110, -512], [-40, -526], [46, -520], [138, -486], [190, -462], [212, -410], [200, -290], [150, -150], [114, 24], [-114, 24], [-124, -70]];
const Pinch: React.FC<{h: CloseHandProps; under: [Pt, Pt]}> = ({h, under}) => {
  const P = inHand(h), Q = onHand(h), k = h.L / 950, N2 = (q: string) => q.split(' ').map(Number) as Pt, W = 100 * k, ink = 8 * k;
  const finger = (kx: number, ky: number, to: Pt, i: number) => { const a = N2(Q(kx, ky)), dx = to[0] - a[0], dy = to[1] - a[1], l = Math.hypot(dx, dy) || 1, g = h.hand === 'l' ? 1 : -1, nx = (dy / l) * g, ny = (-dx / l) * g, m: Pt = [a[0] + dx * 0.45 + nx * W * 0.2, a[1] + dy * 0.45 + ny * W * 0.2], d = `M ${a[0]} ${a[1]} Q ${m[0]} ${m[1]} ${to[0]} ${to[1]}`;
    return <g key={i} fill="none" strokeLinecap="round"><path d={d} stroke={INK} strokeWidth={W + 2 * ink} /><path d={d} stroke={READER_SKIN} strokeWidth={W} /><path d={d} transform={`translate(${-nx * W * 0.3} ${-ny * W * 0.3})`} stroke={READER_SHADE} strokeWidth={W * 0.28} opacity={0.5} />
      {[-0.09, 0.09].map((q) => <path key={q} d={`M ${m[0] + dx * q * 0.4 + nx * W * 0.26} ${m[1] + dy * q * 0.4 + ny * W * 0.26} l ${-nx * W * 0.42} ${-ny * W * 0.42}`} stroke={mixHex(READER_SHADE, '#4A1E10', 0.52)} strokeWidth={3.6 * k} opacity={0.6} />)}</g>; };
  // the index grows out of the hand: no outline between the finger and its own knuckle
  const a0 = N2(Q(-96, -440)), l0 = Math.hypot(under[0][0] - a0[0], under[0][1] - a0[1]) || 1, e0: Pt = [a0[0] + ((under[0][0] - a0[0]) / l0) * W * 0.95, a0[1] + ((under[0][1] - a0[1]) / l0) * W * 0.95], root = <path d={`M ${a0[0]} ${a0[1]} L ${e0[0]} ${e0[1]}`} stroke={READER_SKIN} strokeWidth={W * 0.74} strokeLinecap="round" fill="none" />;
  return <g><clipPath id={`${h.uid}pc`} clipPathUnits="userSpaceOnUse"><path d={`M ${PALM.map(([x, y]) => Q(x, y)).join(' L ')} Z`} /><path d={`M ${Q(-900, -150)} L ${Q(900, -150)} L ${Q(900, 4000)} L ${Q(-900, 4000)} Z`} /><path d={`M ${P(0.1, -0.12)} L ${P(0.1, 0.1)} L ${P(-0.29, 0.1)} L ${P(-0.37, 0.09)} L ${P(-0.4, -0.12)} Z`} /></clipPath>
    <path d={`M ${PALM.slice(5, 14).map(([x, y]) => Q(x, y)).join(' L ')}`} fill="none" stroke={INK} strokeWidth={2 * ink} strokeLinejoin="round" />
    {finger(-10, -468, under[1], 1)}{finger(-96, -440, under[0], 0)}
    <g clipPath={`url(#${h.uid}pc)`}><RestHand {...h} uid={`${h.uid}u`} /></g>{root}<BaseInk h={h} /></g>;
};
const Over: React.FC<{h: CloseHandProps; /** how far from the pad the thumb is whole over the sheet, in hand lengths; past it the layer melts into the hand below */ len?: number}> = ({h, len = 0.35}) => {
  const P = inHand(h), [x1, y1] = P(-len, 0).split(' '), [x2, y2] = P(-len - 0.09, 0).split(' ');
  return <g><defs><linearGradient id={`${h.uid}gd`} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#000" /></linearGradient>
    <mask id={`${h.uid}cl`} maskUnits="userSpaceOnUse" x={-200} y={-200} width={1500} height={2400}><path fill={`url(#${h.uid}gd)`} d={`M ${P(0.1, -0.1)} L ${P(0.1, 0.1)} L ${P(-0.2, 0.1)} L ${P(-0.29, 0.088)} L ${P(-len, 0.08)} L ${P(-len - 0.09, 0.07)} L ${P(-len - 0.09, -0.1)} Z`} /></mask></defs>
    <g mask={`url(#${h.uid}cl)`}><RestHand {...h} uid={`${h.uid}o`} /></g></g>;
};

/* ============================================================================================================ SHOT 4: she stops */
/** THE SMALL OPEN BIBLE in the hands of the whole figure, in rig units round the foot of its fold: it lies open toward her, so we see the pages from beyond, foreshortened */
const HandBook: React.FC = () => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M 0 30 C -26 18, -58 20, -82 28 L -70 -26 C -48 -33, -20 -32, 0 -22 C 20 -32, 48 -33, 70 -26 L 82 28 C 58 20, 26 18, 0 30 Z" fill="#23272E" stroke={INK} strokeWidth={6} transform="translate(0 7)" />
    <path d="M 0 25 C -26 13, -56 15, -78 22 L -78 29 C -56 22, -26 20, 0 32 C 26 20, 56 22, 78 29 L 78 22 C 56 15, 26 13, 0 25 Z" fill={PAGE_EDGE} stroke={INK} strokeWidth={3.4} />
    {[-1, 1].map((g) => <g key={g} transform={`scale(${g} 1)`}>
      <path d="M 0 25 C 26 13, 56 15, 78 22 L 66 -27 C 46 -33, 20 -32, 0 -23 Z" fill={g > 0 ? PAGE : '#E9DDBE'} stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M ${11 + i * 0.2} ${14 - i * 8.2} C 26 ${7 - i * 8.2}, 44 ${7 - i * 7.6}, ${62 - i * 1.8} ${11.5 - i * 7.7}`} fill="none" stroke="#8A7A60" strokeWidth={2.6} strokeDasharray={`${11 + i * 2} 4 ${7 + i} 4`} />)}
    </g>)}
    <path d="M 0 25 L 0 -23" stroke="#7A6540" strokeWidth={3.4} />
  </g>
);
/** in front of her, on the side she faces */
const BOOK_AT: Pt = [40, -314];
type PP = {x: number; y: number; scale: number};
const place = (cam: Cam3): PP => { const a = projectPoint(cam, [0, 0, 0]), b = projectPoint(cam, [0, 1.75, 0]); return {x: a.x, y: a.y, scale: Math.max(0, a.y - b.y) / 700}; };
/** the face of close reading, `k` 0..1: the dark eye sits LOW in its opening with a little white over it (`raiseIn`; the tiny `gazeLid` keeps the rig's own lid from covering that white), both brows drawn
 *  in and down a little, the lips closed in one flat line */
const reading = (f: FaceParams, k: number): FaceParams => { const m = (a: number[], b: number[]) => a.map((v, i) => lerp(v, b[i] ?? v, k)); return {...f, bl: m(f.bl, [1, -1, -5]), br: m(f.br, [4, 0, -4]), lid: m(f.lid, [0.1, 0, 0]), m: m(f.m, [21, -2.5, 0, 0]), x: {...f.x, ...(k > 0.02 ? {raiseIn: 1, lidRaise: 0.77 * k, gazeLid: 0.001} : {}), press: lerp(f.x?.press ?? 0, 0, k), chin: lerp(f.x?.chin ?? 0, 0, k), knit: 0.7 * k, glabella: 0.3 * k}}; };
/** her with the open Bible on her two open palms (the hold of the gift in shot 15): body, arms, then the book. `down` 1 = she reads: the upper lids follow the eyes */
const Holding: React.FC<{cam: Cam3; t: number; book: Pt; down: number; rig: Partial<LampRigProps>}> = ({cam, t, book, down, rig}) => {
  const p = place(cam), k = p.scale * FAITH_BODY.reader.heightK * FIT, plan = lightPlan3({cam, key: STREET.keyDir, kind: 'sun', t}), C: Pt = [book[0], book[1] + 1.6 * Math.sin(t * 1.5)];
  const pose = {hands: {l: [C[0] - 57, C[1]], r: [C[0] + 57, C[1]]}, trueHand: {l: {kind: 'palmUp', palm: [-90, 34], point: 4, curl: [8, 8, 8, 8]}, r: {kind: 'palmUp', palm: [-90, 34], point: 176, curl: [8, 8, 8, 8]}}, elbows: {l: [-112, -296], r: [156, -292]}};
  const her = {...p, t, seed: 1, shadow: false, life: {groundShadow: false}, facePost: (f: FaceParams): FaceParams => reading(f, down), ...pose, ...rig} as unknown as React.ComponentProps<typeof Reader>;
  const lit = (el: React.ReactNode) => <LampstandStyle people="2027"><Lit plan={plan} at={at3(cam, [0, 0, 0])} shadow={false} dim={0.1} edge={2}>{el}</Lit></LampstandStyle>;
  return <g>
    <ellipse cx={p.x + 8 * p.scale} cy={p.y + 4} rx={150 * p.scale} ry={24 * p.scale} fill="#2A3238" opacity={0.34} />
    {lit(<Reader {...her} layer="body" />)}{lit(<Reader {...her} layer="arms" />)}
    <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${k.toFixed(4)})`}><g transform={`translate(${C[0].toFixed(2)} ${(C[1] - 33).toFixed(2)}) rotate(-2)`}><HandBook /></g></g>
  </g>;
};
const Shot4: React.FC<{t: number}> = ({t}) => {
  const u = ease((t - CUT[4]) / (shotEnd(4) - CUT[4])), cam: Cam3 = frameAt(0, [0, 1.45, 0], lerp(2.72, 2.62, u), 600, 6, 3, 34, lerp(350, 358, u)), re = 0.5 + 0.5 * Math.sin((t - CUT[4]) * 3.4 - 1.2);
  return <StreetStage t={t} seed="a4" cam={cam} people={streetPeople(cam, t)}
    front={<Holding cam={cam} t={t} book={BOOK_AT} down={1} rig={{turn: 0.6, tilt: 11, pitch: 0.95, lookX: lerp(0.32, 0.6, re), lookY: 1.4, acting: [[-1, 'thinking'], [at('opposite') - 0.1, 'confusion', 0.6]] as never}} />} />;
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
      <Svg><Under h={L} /><Under h={R} /></Svg>
      <Plane cam={cam}><BiblePage look={look} quiet={0.45} blurAbove={5} num={false} /></Plane>
      <Svg><Over h={L} /><Over h={R} /></Svg>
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
    front={<Holding cam={cam} t={t} book={BOOK_AT} down={1 - eyes} rig={{turn: 0.6, tilt: lerp(6, 0, head), pitch: lerp(0.95, -0.14, head), lookX: lerp(0.45, 0.62, eyes), lookY: lerp(1.4, -0.22, eyes), acting: [[-1, 'confusion', 0.6], [w, 'curious']] as never}} />} />;
};

/* ============================================================================================================ SHOT 6: the portrait in the book (REAL IMAGE) */
const CRANACH: RealSrc = {...REAL.cranach, crop: [104, 40, 2052, 2170]};
/** a point of the turning leaf in the picture: `u` 0 = the fold .. 1 = the free edge, `y` down the page (the leaf of FaithPaper BookBody: ten strips, the free edge lags) */
const leafPoint = (cam: PlaneCam, turn: number, u: number, y: number): Pt => {
  const N = 10, sw = SPREAD.w / N, bend = Math.sin(Math.PI * c01(turn)) * 62, base = -180 * turn + bend * 0.5; let x = 0, z = 0;
  for (let i = 0; i < u * N; i++) { const a = (base - (bend * i) / N) * D2, w = Math.min(1, u * N - i) * sw; x += Math.cos(a) * w; z -= Math.sin(a) * w; }
  const d = cam.d ?? 2600, x0 = (x - cam.look[0]) * cam.s, y0 = (y - cam.look[1]) * cam.s, r = (cam.rz ?? 0) * D2, b = (cam.rx ?? 0) * D2, x1 = x0 * Math.cos(r) - y0 * Math.sin(r), y1 = x0 * Math.sin(r) + y0 * Math.cos(r), y3 = y1 * Math.cos(b) - z * Math.sin(b), z3 = y1 * Math.sin(b) + z * Math.cos(b), k = d / (d - z3);
  return [cam.to[0] + x1 * k, cam.to[1] + y3 * k];
};
const Shot6: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const u = ease((t - CUT[6]) / (shotEnd(6) - CUT[6] - 0.3)), A: PlaneCam = {look: [0, 0], to: [330, 330], s: 0.5, rx: 11, rz: -1.6, d: 3000}, Z: PlaneCam = {...A, to: [130, 226], s: 0.6, rz: -1.2}, cam = camLerp(A, Z, u);
  const down = CUT[6] + 0.8, turn = lerp(0.5, 1, Math.pow(c01((t - CUT[6] + 0.1) / (down - CUT[6] + 0.1)), 1.35)), sl = sm(down - 0.1, down + 0.9, t), q = leafPoint(cam, Math.min(turn, 0.9999), lerp(0.62, 0.2, sm(CUT[6], down + 0.2, t)), lerp(1080, 1330, sl));
  const left = <GreyPrint x={170} y={230} w={1160} lines={21} size={44} lead={78} seed={12} />;
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" /><BookSpread picture={CRANACH} caption="MARTIN LUTHER" sub="PAINTED 1528" turn={turn} left={left} />
        {turn > 0.5 && <div data-txt="note" data-cap="0.65" style={{position: 'absolute', left: 60, width: SPREAD.w - 120, top: 1474, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 51, letterSpacing: 1, color: PRINT_QUIET}}>{SOURCE}</div>}
      </Plane>
      <Svg><Open h={{tip: [q[0], q[1]], hand: 'l', ang: lerp(-14, 6, sl), L: 760, t, press: sl, lift: 0.12 * (1 - sl), uid: 'a6'}} /></Svg>
      <LampPool id="a6l" at={[560, 700]} r={[1050, 1150]} dark={0.6} soft={0.52} t={t} />
      <TextScan />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOT 12 (+ 13): the printed page of 1522, then Paul's Greek (REAL IMAGE) */
/** seconds: the ring closes, the plain English stands, Paul's sheet comes in on "it there", the empty place lights when "there" has been said */
export const PROOF = {ring: CUT[12] + 0.1, slip: CUT[12] + 0.22, sheet: at('it there', 36) - 0.02, lies: at('it there', 36) + 0.4, gap: endOf('there', 37) + 0.06} as const;
const P22 = REAL.page1522, PW = P22.crop[2] - P22.crop[0];   // 1 plane unit = 1 px of the scan
const RingLight: React.FC<{k: number}> = ({k}) => {
  const a = scanPoint(P22, PW, [RING_1522[0], RING_1522[1]]), b = scanPoint(P22, PW, [RING_1522[2], RING_1522[3]]), e = ease(k), cx = (a[0] + b[0]) / 2, cy = (a[1] + b[1]) / 2, rw = ((b[0] - a[0]) / 2 + 13) * lerp(2.2, 1, e), rh = ((b[1] - a[1]) / 2 + 3) * lerp(4.4, 1, e), w = PW, h = P22.crop[3] - P22.crop[1];
  if (k <= 0) return null;
  const box = {x: cx - rw, y: cy - rh, width: 2 * rw, height: 2 * rh, rx: rh};
  return (
    <svg style={{position: 'absolute', left: 0, top: 0}} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
      <defs><filter id="a12b" x="-40%" y="-120%" width="180%" height="340%"><feGaussianBlur stdDeviation={9} /></filter><mask id="a12m"><rect width={w} height={h} fill="#fff" /><rect {...box} fill="#000" filter="url(#a12b)" /></mask></defs>
      <rect width={w} height={h} fill="#241608" opacity={0.12 * e} mask="url(#a12m)" />
      <rect {...box} fill="#FFE07A" opacity={0.34 * e} style={{mixBlendMode: 'multiply'}} />
      <rect {...box} fill="none" stroke="#FFB92E" strokeWidth={15} opacity={0.8 * c01(k * 2)} filter="url(#a12b)" /><rect {...box} fill="none" stroke="#E79A10" strokeWidth={5.5} opacity={c01(k * 2)} />
    </svg>
  );
};
const cap = {'data-cap': '0.7'};
/** the thing to READ: plain English, large, on a white slip whose point stands under the ring */
const Slip: React.FC<{x: number; y: number; k: number; tip: number}> = ({x, y, k, tip}) => k <= 0 ? null : (
  <div style={{position: 'absolute', left: x, top: y, width: 760, transform: `translate(-50%, 0) scale(${lerp(0.9, 1, ease(k)).toFixed(4)})`, transformOrigin: `${380 + tip - x}px 0`, background: '#FBF5E4', borderRadius: 16, boxShadow: `0 0 0 5px ${INK}, 0 16px 34px rgba(0,0,0,0.5)`, padding: '18px 0 20px', textAlign: 'center', whiteSpace: 'nowrap', fontFamily: FONT.caption, fontWeight: 800, color: INK}}>
    <svg style={{position: 'absolute', left: 380 + tip - x - 34, top: -38}} width={68} height={44}><path d="M 2 41 L 34 4 L 66 41" fill="#FBF5E4" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></svg>
    <div data-txt="key" {...cap} style={{fontSize: 118, lineHeight: 1.0, color: RED}}>ALONE</div><div data-txt="key" {...cap} style={{fontSize: 80, lineHeight: 1.08}}>THROUGH FAITH</div>
    <div data-txt="note" {...cap} style={{fontSize: 40, lineHeight: 1.2, marginTop: 12, color: '#5E5242'}}>LUTHER'S NEW TESTAMENT, 1522</div>
  </div>
);
const Shot12: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const ring = c01((t - PROOF.ring) / 0.32), push = ease((t - CUT[12] - 0.04) / 0.75), slip = c01((t - PROOF.slip) / 0.2), g = ease((t - PROOF.sheet) / (PROOF.lies - PROOF.sheet)), gap = c01((t - PROOF.gap) / 0.22);
  const rc = scanPoint(P22, PW, [750, 572]), W: PlaneCam = {look: rc, to: [548, 700], s: 0.8, rx: 9, rz: -1.6, d: 3200}, N: PlaneCam = {...W, to: [500, 560], s: 1.12, rx: 6, rz: -0.9}, U: PlaneCam = {...N, to: [500, 372]}, cam = camLerp(camLerp(W, N, push), U, g);
  const gc: PlaneCam = {look: [0, 0], to: [lerp(1130, 66, g), lerp(700, 446, g)], s: 0.565, rx: 6, rz: lerp(5, -0.8, g), d: 3200}, corner = planePoint(gc, [GS.w - 150, GS.h - 130]), rp = planePoint(cam, rc);
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" /><RealSheet src={P22} w={PW} /><div style={{position: 'absolute', inset: 0, width: PW, height: P22.crop[3] - P22.crop[1], background: '#FFF4D8', opacity: 0.42, mixBlendMode: 'soft-light'}} /><RingLight k={ring} /></Plane>
      <LampPool id="a12l" at={[540, 640]} r={[1150, 1180]} dark={0.42} soft={0.62} warm={0.08} t={t} />
      {/* Paul's sheet comes to lie over the slip: the ring stays in sight above it */}
      {g < 0.97 && <Slip x={470} y={rp[1] + 86} k={slip} tip={rp[0]} />}
      {t < PROOF.sheet + 0.1 && <div data-txt="note" {...cap} style={{position: 'absolute', left: 118, width: 704, top: 1128, padding: '6px 0', borderRadius: 10, background: 'rgba(28,20,14,0.86)', textAlign: 'center', fontFamily: FONT.caption, fontWeight: 700, fontSize: 32, color: '#FFF6DE', whiteSpace: 'nowrap'}}>{SOURCE}</div>}
      {g > 0 && <>
        <Plane cam={gc}><GreekSheet gapK={gap} />
          <div data-txt="label" {...cap} style={{position: 'absolute', left: 130, top: 12, fontFamily: FONT.caption, fontWeight: 800, fontSize: 56, color: '#7A2A1C', whiteSpace: 'nowrap'}}>PAUL'S GREEK, ROMANS 3:28</div></Plane>
        <Svg><Open h={{tip: corner, ang: -142, L: 640, t, press: g, lift: 0.1 * (1 - g), uid: 'a12h'}} /></Svg></>}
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
  const no = at('No', 41.5), P = at('Paul', 39.5), J = at('James', 40.5), toP = sm(P - 0.25, P + 0.05, t) * (1 - sm(P + 0.35, J - 0.05, t)), toJ = sm(J - 0.3, J + 0.05, t) * (1 - sm(J + 0.35, J + 0.75, t)), off = sm(no - 0.04, no + 0.4, t), x = 531 - 18 * toP + 18 * toJ;
  const tip: Pt = [x + 3 * Math.sin(t * 2.2) + 60 * off, 628 + 5 * Math.sin(t * 2.9) + 500 * off];
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={TABLE_CAM}><TableTop tone="reader" seed={3} /></Plane>
      <LampPool id="a14l" at={[540, 640]} r={[lerp(980, 1100, off), lerp(1120, 1240, off)]} dark={0.56} soft={lerp(0.5, 0.6, off)} t={t} />
      <Svg><PapyrusLetter name="PAUL" x={LTR.paul} y={LTR.y} w={LTR.w} rot={-6} /><PapyrusLetter name="JAMES" x={LTR.james} y={LTR.y} w={LTR.w} rot={6} seed={2} />
        <PointHand tip={tip} ang={-108 - 7 * toP + 7 * toJ + 4 * off} L={760} t={t} lift={0.55} uid="a14" /></Svg>
      <Svg><LampAbove x={950} y={62} r={172} t={t} /></Svg>
      <TextScan />
    </AbsoluteFill>
  );
};
const Shot17: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const agree = at('agrees', 49.7), join = ease((t - CUT[17] - 0.05) / (agree + 0.22 - CUT[17] - 0.05)), up = sm(at('He gives', 50.6) - 0.15, at('picture', 51), t), glow = sm(at('gives', 50.6), at('picture', 51) + 0.1, t), w = LTR.w, br = 3 * Math.sin(t * 1.8) * up;
  const px = lerp(LTR.paul, 356, join), jx = lerp(LTR.james, 670, join) - 30 * up, jy = lerp(612, 604, join) - 176 * up + br, jr = lerp(6, 1.5, join) - 8 * up, jw = w * (1 + 0.1 * up), jc = Math.cos(jr * D2), js = Math.sin(jr * D2), lt = 26 * up * (jw / 420), on = (u: number, v: number): Pt => [jx + jc * jw * u - js * v + js * lt, jy + js * jw * u + jc * v - lt];
  const R: CloseHandProps = {tip: [jx + jc * jw * 0.478 + js * lt, jy + js * jw * 0.478 + 40 - lt], ang: 226 + 0.5 * jr, L: 560 * (1 + 0.06 * up), t, press: 1, lift: 0.05 + 0.5 * up, uid: 'a17r'}, L: CloseHandProps = {tip: [px - w * 0.462, 656], ang: -44, hand: 'l', L: 560, t: t + 3, press: 1, lift: 0.03, uid: 'a17l'};
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={TABLE_CAM}><TableTop tone="reader" seed={3} /></Plane>
      <LampPool id="a17l" at={[lerp(540, 640, up), lerp(640, 540, up)]} r={[1040, 1120]} dark={0.54} soft={0.52} t={t} />
      <Svg><Pinch h={L} under={[[px - w * 0.36, 616], [px - w * 0.36, 588]]} /><PapyrusLetter name="PAUL" x={px} y={612} w={w} rot={lerp(-6, -2, join)} /><Over h={L} /></Svg>
      <Svg><Pinch h={R} under={[on(0.36, 6), on(0.36, -26)]} /><PapyrusLetter name="JAMES" x={jx} y={jy} w={jw} rot={jr} lift={up} glow={glow} seed={2} /><Over h={R} /><LampAbove x={950} y={62} r={172} t={t} /></Svg>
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
