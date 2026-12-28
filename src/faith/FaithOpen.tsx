/* THE OPENING of "faith": shots 1, 2, 3 (0 to CUT[4], 9.50 s) and shot 31, which runs into frame 0. PRIORITY ONE.
   One Bible, one line, one hand. The first-second event in three versions (`version`):
     1  the INDEX finger lies on NOT, already sliding; it drops off the word and draws down off the page: NOT stands uncovered. It rests on the wood, lower than the captions
     2  a THUMB (her left hand holds the page) lies across NOT; it lifts off and draws back to the edge
     3  NOT lies in the dark; the lamp's pool of light travels from FAITH ALONE onto it while the finger arrives under it
   NO sound is laid here (the voice stands alone under the hook; sound belongs to faithSound.ts). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FONT} from '../theme';
import {CAP_RATIO} from '../engine/words/WordsStd';
import {TextScan} from '../engine/words/WordsKit';
import {CUT, FAITH_SEC, FPS, at} from './faithTimes';
import {BIBLE, BiblePage, INK, LampPool, Plane, RED, TableTop, V24, camLerp, c01, ease, lerp, planePoint, sm, useFaithFonts, verseWords, wordPoint, type PlaneCam, type Pt, type WordLook} from './FaithPaper';
import {PointHand, RestHand} from './FaithHand';

export type OpenVersion = 1 | 2 | 3;
const LINE4 = BIBLE.y24 + 3 * BIBLE.size * BIBLE.lead;   // the baseline of "not by faith alone."
const ALONE_GLOW = '#FFE27A';

/* ------------------------------------------------------------------------------------------------ words over the picture */
const cap = {'data-cap': String(CAP_RATIO.montserrat)};
/** the question, whole from frame 0: two lines, between x 90 and 990, top at y 260 */
export const OpenHeadline: React.FC<{pop?: number}> = ({pop = 1}) => (
  <div style={{position: 'absolute', left: 90, width: 900, top: 262, textAlign: 'center', transform: `scale(${lerp(0.965, 1, ease(pop)).toFixed(4)})`, transformOrigin: '50% 0'}}>
    <TextScan />
    {["WHY ISN'T FAITH", 'ALONE ENOUGH?'].map((l, i) => (
      <div key={i} data-txt="headline" data-g="hook" data-live="1" {...cap} style={{fontFamily: FONT.caption, fontWeight: 900, fontSize: 88, lineHeight: 1.06, letterSpacing: 0, whiteSpace: 'nowrap', color: i ? '#FFD93B' : '#FFFFFF', WebkitTextStroke: '15px #141110', paintOrder: 'stroke fill', textShadow: '0 7px 0 rgba(20,17,16,0.75), 0 12px 30px rgba(0,0,0,0.5)'}}>{l}</div>
    ))}
  </div>
);
const TopLabel: React.FC<{text: string; y: number; size?: number}> = ({text, y, size = 50}) => (
  <div style={{position: 'absolute', left: 90, width: 900, top: y, textAlign: 'center'}}>
    <TextScan />
    <span data-txt="ref" data-g="ref" {...cap} style={{fontFamily: FONT.caption, fontWeight: 800, fontSize: size, letterSpacing: 2, color: '#FFF3D2', WebkitTextStroke: '9px #141110', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{text}</span>
  </div>
);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;

/* ------------------------------------------------------------------------------------------------ shot 1 (and 31) */
/** the camera of frame 0. It drifts with the finger, a hand's breadth in three seconds; never a zoom */
export const openCam = (t: number): PlaneCam => ({look: [BIBLE.x, LINE4], to: [lerp(124, 98, c01((t + 1.1) / 4)), 900 - 6 * c01((t + 1.1) / 4)], s: 0.425, rx: 15, rz: -1.2, d: 3000});
/** a smooth path through timed points: [seconds, x, y] */
export const trackAt = (keys: [number, number, number][], t: number): Pt => {
  if (t <= keys[0][0]) return [keys[0][1], keys[0][2]];
  const n = keys.length; if (t >= keys[n - 1][0]) return [keys[n - 1][1], keys[n - 1][2]];
  let i = 0; while (t > keys[i + 1][0]) i++;
  const slope = (j: number, c: 1 | 2) => (j <= 0 || j >= n - 1 ? 0 : (keys[j + 1][c] - keys[j - 1][c]) / (keys[j + 1][0] - keys[j - 1][0]));
  const [a, b] = [keys[i], keys[i + 1]], h = b[0] - a[0], u = (t - a[0]) / h, u2 = u * u, u3 = u2 * u;
  return ([1, 2] as const).map((c) => (2 * u3 - 3 * u2 + 1) * a[c] + (u3 - 2 * u2 + u) * h * slope(i, c) + (-2 * u3 + 3 * u2) * b[c] + (u3 - u2) * h * slope(i + 1, c)) as Pt;
};
/** THE PICTURE OF FRAME 0 at any time `t` (seconds from frame 0; negative for shot 31) */
export const OpenPicture: React.FC<{t: number; version?: OpenVersion}> = ({t, version = 1}) => {
  const ok = useFaithFonts();
  if (!ok) return null;
  const cam = openCam(t), W = verseWords(), P = (i: number, u: number, v: number): Pt => planePoint(cam, wordPoint(W, i, u, v));
  const nm = P(V24.not, 0.5, -0.2), fa = P(V24.faith, 0.5, -0.2), al = P(V24.alone, 0.5, -0.2);
  // how far NOT is uncovered (its own light and its red ink come with it)
  const free = version === 1 ? sm(0.34, 0.86, t) : version === 2 ? sm(0.3, 0.8, t) : sm(0.42, 0.95, t);
  const look = (i: number): WordLook => {
    if (i === V24.faith || i === V24.alone) return {k: version === 3 ? 1 - 0.25 * free : 1, glow: ALONE_GLOW, bold: true, ink: INK};
    if (i === V24.not) return {k: free, glow: '#FFF6D6', bold: true, ink: free > 0.02 ? RED : INK};
    return {dim: i < V24.not ? 0.3 : 0.05};
  };
  let hand: React.ReactNode, pool: Pt = [lerp(nm[0], al[0], 0.5), nm[1] - 10], r: Pt = [980, 860];
  if (version === 1) {
    // on NOT and moving at frame 0; it drops off the word, under the line, and draws on down over the page's edge to the wood: from frame 30 its tip lies lower than the caption
    const by = P(V24.by2, 0.5, 0), y1 = by[1] + 104;
    const tip = trackAt([[-1.1, nm[0] + 560, nm[1] + 1050], [-0.62, nm[0] + 250, nm[1] + 420], [-0.24, nm[0] + 6, nm[1] + 14], [0, nm[0] - 2, nm[1] - 18], [0.3, nm[0] + 46, nm[1] + 16], [0.6, by[0] - 20, y1 + 20], [0.98, fa[0] + 20, 1440], [1.5, fa[0] + 66, 1462], [2.3, fa[0] + 84, 1456], [3.1, fa[0] + 92, 1462]], t);
    const go = sm(0, 2.4, t), lift = 0.5 * (1 - sm(-0.7, -0.2, t));
    hand = <PointHand tip={tip} ang={-125 + 13 * go} L={1370} t={t} press={1 - 2 * lift} bend={-9 + 7 * go} lift={lift} uid="op1" />;
  } else if (version === 2) {
    // her left hand holds the page from the left; the thumb lies right across the word
    const tip = trackAt([[-1.1, nm[0] - 330, nm[1] + 120], [-0.35, nm[0] + 30, nm[1] + 8], [0, nm[0] + 62, nm[1]], [0.22, nm[0] + 56, nm[1] - 4], [0.75, nm[0] - 190, nm[1] + 66], [1.3, nm[0] - 214, nm[1] + 118], [2.2, nm[0] - 206, nm[1] + 138], [3.1, nm[0] - 204, nm[1] + 142]], t);
    hand = <RestHand tip={tip} hand="l" ang={-14 + 16 * sm(0.1, 0.9, t)} L={1330} t={t} press={1 - sm(0.05, 0.3, t)} lift={0.55 * sm(0.05, 0.5, t) - 0.35 * sm(0.8, 1.6, t)} uid="op2" />;
  } else {
    const y1 = nm[1] + 118, tip = trackAt([[-1.1, al[0] + 200, y1 + 700], [-0.3, al[0] + 30, y1 + 20], [0, al[0] - 40, y1], [0.5, fa[0] + 20, y1 + 2], [1.0, nm[0] + 120, y1 + 2], [1.35, nm[0] + 26, y1 - 2], [2.2, nm[0] + 18, y1 - 8], [3.1, nm[0] + 16, y1 - 6]], t);
    hand = <PointHand tip={tip} ang={-112 - 8 * sm(0, 1.2, t)} L={1290} t={t} press={1} bend={-6} uid="op3" />;
    pool = [lerp(al[0] - 60, nm[0] + 150, sm(0.05, 1.0, t)), nm[1] - 10]; r = [lerp(470, 640, sm(0.3, 1.2, t)), 520];
  }
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" /><BiblePage look={look} quiet={0.5} blurAbove={9} num={false} /></Plane>
      <Svg>{hand}</Svg>
      <LampPool id="opl" at={pool} r={r} dark={version === 3 ? 0.8 : 0.66} soft={0.42} top={[600, 0.72]} t={t} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ shot 2: with NOT in front */
const T_NOT = at('not in front', 3);
/** from close beside NOT, along the line: NOT is the nearest, biggest and sharpest word, and the whole line runs away from it inside x 90 to 990 */
const camTwo = (t: number): PlaneCam => ({look: [BIBLE.x, LINE4], to: [112, 826], s: 0.86 + 0.012 * c01((t - CUT[2]) / 2), rx: 12, ry: 33, rz: -0.8, d: 1500});
const ShotTwo: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts();
  if (!ok) return null;
  const cam = camTwo(t), W = verseWords(), nm = planePoint(cam, wordPoint(W, V24.not, 0.3, 0.5)), hit = c01(1 - Math.abs(t - T_NOT) / 0.16);
  // it comes up from below, left of the caption, stops over the paper, taps ONCE on "not", lifts a little and stays
  const down = sm(T_NOT - 0.16, T_NOT, t) * (1 - 0.75 * sm(T_NOT + 0.1, T_NOT + 0.42, t)), tip0 = trackAt([[2.7, nm[0] - 30, nm[1] + 420], [2.95, nm[0] - 22, nm[1] + 210], [T_NOT - 0.12, nm[0] - 4, nm[1] - 10], [T_NOT, nm[0], nm[1]], [T_NOT + 0.45, nm[0] - 4, nm[1] + 10], [5, nm[0] - 8, nm[1] + 18]], t);
  const lift = 0.5 * (1 - down), look = (i: number): WordLook => i === V24.not ? {k: 0.8 + 0.2 * hit, glow: '#FFF6D6', bold: true, ink: RED} : i === V24.faith || i === V24.alone ? {k: 0.92, glow: ALONE_GLOW, bold: true, ink: INK, dim: 0.18, blur: 3.5} : i === V24.by2 ? {dim: 0.25, blur: 3} : {dim: i < V24.by ? 0.86 : 0.72, blur: 12};   // the lens is on NOT; the rest of its line is a little soft, the lines above are far
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" /><BiblePage look={look} quiet={0.92} blurAbove={8} num={false} /></Plane>
      <Svg><PointHand tip={[tip0[0] - 10 * lift, tip0[1] - 46 * lift]} ang={-95 + 2 * down} L={1290} t={t} press={down} bend={4} lift={lift} uid="op4" /></Svg>
      <LampPool id="opm" at={[430, 900]} r={[1020, 900]} dark={0.66} soft={0.42} top={[680, 0.62]} t={t} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ shot 3: the whole sentence */
/** each word of the page lights when it is said */
const LIT_AT: Partial<Record<number, number>> = {[V24.justified]: at('justified', 5), [V24.by]: at('by works', 5), [V24.works]: at('works', 5), [V24.and]: at('and not', 5), [V24.not]: at('not by', 5), [V24.by2]: at('by faith', 5), [V24.faith]: at('faith alone', 6), [V24.alone]: at('alone', 6)};
const ShotThree: React.FC<{t: number}> = ({t}) => {
  const ok = useFaithFonts();
  if (!ok) return null;
  const k = c01((t - CUT[3]) / (CUT[4] - CUT[3])), A: PlaneCam = {look: [BIBLE.x, LINE4], to: [150, 1010], s: 0.415, rx: 24, ry: 11, rz: -5.5, d: 2600};
  const cam = camLerp(A, {...A, to: [116, 1000], ry: 8, rz: -4.6}, k), corner = planePoint(cam, [BIBLE.w - 250, BIBLE.h - 150]), press = sm(CUT[3] - 0.1, CUT[3] + 0.3, t);
  const look = (i: number): WordLook => {
    const a = LIT_AT[i]; if (a === undefined) return {dim: 0.12};
    const on = c01((t - a + 0.03) * 9), now = on * (1 - sm(a + 0.35, a + 0.8, t));
    if (i === V24.not) return {k: on, glow: '#FFF9E2', bold: on > 0.3, ink: on > 0.3 ? RED : undefined, dim: 0.12 * (1 - on)};
    const keep = i === V24.faith || i === V24.alone ? 0.95 : 0.5;
    return {k: on * lerp(keep, 1, now), glow: ALONE_GLOW, bold: on > 0.3, ink: on > 0.3 ? INK : undefined, dim: 0.12 * (1 - on)};
  };
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" /><BiblePage look={look} quiet={0.5} blurAbove={8} num={false} /></Plane>
      <Svg><RestHand tip={[corner[0] + 40 * (1 - press), corner[1] + 46 * (1 - press) + 2 * Math.sin(t * 1.3)]} ang={-140} L={940} t={t} press={press} bend={-14} lift={0.4 * (1 - press)} uid="op5" /></Svg>
      <LampPool id="opn" at={[lerp(430, 540, k), 850]} r={[1000, 760]} dark={0.64} soft={0.46} top={[520, 0.6]} t={t} />
      <TopLabel text="JAMES 2:24 · ESV" y={270} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ what the video mounts */
/** shots 1 to 3 at the video's own time `t` (seconds). Captions are the main session's. */
export const FaithOpenShots: React.FC<{t: number; version?: OpenVersion}> = ({t, version = 1}) => {
  if (t < CUT[2]) return <AbsoluteFill><OpenPicture t={t} version={version} /><OpenHeadline pop={0.55 + 0.45 * c01((t * FPS) / 5)} /></AbsoluteFill>;
  if (t < CUT[3]) return <AbsoluteFill><ShotTwo t={t} /><OpenHeadline /><TopLabel text="JAMES 2:24" y={478} size={46} /></AbsoluteFill>;
  return <ShotThree t={t} />;
};
/** shot 31: the picture of frame 0, 1.07 s before frame 0. Its last frame runs into the first of the video. */
export const FaithShot31: React.FC<{t: number; version?: OpenVersion}> = ({t, version = 1}) => (
  <AbsoluteFill><OpenPicture t={t - FAITH_SEC} version={version} /><OpenHeadline /></AbsoluteFill>
);
/** the test composition: shots 1 to 3, then shot 31 (frames 285 to 316) */
export const FaithOpen: React.FC<{version?: OpenVersion}> = ({version = 1}) => {
  const t = useCurrentFrame() / FPS;
  return t < CUT[4] - 1e-4 ? <FaithOpenShots t={t} version={version} /> : <FaithShot31 t={CUT[31] + t - CUT[4]} version={version} />;
};
