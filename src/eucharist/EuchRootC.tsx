import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {cuppedHands, oneHand, rigProps, scrollOpen} from '../engine/hands/TwoHands';
import {bothHands, OpenScroll} from '../engine/hands/HeldProps';
import {ReedPenHeld} from '../props/Period1st';
import {Lit} from '../engine/light/LightKit';
import {lightPlan} from '../engine/light/LightPlan';
import {GROUPS, S as TS} from './euchTimes';
import {HELPER, IGNATIUS, Jesus, OLD_WOMAN, PRESIDER, READER, romePerson} from './EuchCast';
import {type Carry, EuchShotsC, IN_HANDS, type InHands, LOAF, LOAF_GRIP, type LoafGrip, MORN, type OverHands, S17, bigCup, inHands, loafHands, overGifts, sleeveEnd} from './EuchShotsC';
import {BreadPiece, CloseHand, LinenFold, LoafHalf} from './EuchWorldC';
/* The test compositions of group C of the eucharist video (docs/eucharist/build_brief.md). Included once from src/Root.tsx.
     EuchCTest   group C's two stretches one after the other (frames 1717 to 1923, then 2014 to 2614), with the voice. Not part of the video.
     EuchCZoom   a part of one of the group's frames, enlarged (to look at hands at full size). Still n = ZOOMS[n].
     EuchCLab    hand trials side by side (the loaf in two hands, the pen hand). Not part of the video. */
const C1 = GROUPS.C1, C2 = GROUPS.C2, LEN1 = C1[1] - C1[0], LEN2 = C2[1] - C2[0];
const EuchCTest: React.FC = () => {
  const f = useCurrentFrame(), frame = f < LEN1 ? C1[0] + f : C2[0] + (f - LEN1);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <EuchShotsC frame={frame} />
      <Sequence from={0} durationInFrames={LEN1}><Audio src={staticFile('audio/eucharist.mp3')} startFrom={C1[0]} /></Sequence>
      <Sequence from={LEN1}><Audio src={staticFile('audio/eucharist.mp3')} startFrom={C2[0]} /></Sequence>
    </AbsoluteFill>
  );
};
/** [the video's frame, the middle of the part x y, how many times larger] */
const ZOOM_LIST: [number, number, number, number][] = [
  [1820, 540, 1000, 2], [1850, 540, 1050, 2], [1872, 540, 1100, 2], [1900, 540, 1100, 2],               // S17b, S18 (whole), S18b (lifted, broken)
  [2130, 300, 1130, 2], [2130, 720, 1050, 2], [2165, 720, 1100, 2],                                     // S20b: the hand on the sheet, the pen hand
  [2310, 700, 1090, 2],                                                                                 // S21b: the hand that lays the sheet down
  [2362, 750, 1040, 2], [2420, 400, 640, 2], [2420, 770, 640, 2],                                       // S22 the scroll, S22b the two open hands
  [2440, 800, 1080, 2], [2452, 520, 1130, 2], [2478, 400, 1130, 2], [2492, 400, 1080, 2],               // S22c: the old man, the mother and the giving hand, the boy
  [2540, 680, 860, 2], [2605, 540, 1110, 2],                                                            // S23, S23b
];
const EuchCZoom: React.FC = () => {
  const f = useCurrentFrame(), z = ZOOM_LIST[Math.min(f, ZOOM_LIST.length - 1)];
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${540 - z[1] * z[3]}px, ${960 - z[2] * z[3]}px) scale(${z[3]})`}}><EuchShotsC frame={z[0]} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
type RP = Partial<LampRigProps>;
const Cell: React.FC<{i: number; label: string; children: React.ReactNode}> = ({i, label, children}) => (
  <svg x={(i % 2) * 540} y={Math.floor(i / 2) * 640} width={540} height={640} viewBox="0 0 540 640">
    <rect width={540} height={640} fill="#5A4636" stroke="#000" strokeWidth={4} />
    {children}
    <text x={12} y={30} fontSize={22} fontFamily="Arial" fill="#fff">{label}</text>
  </svg>
);
type Pt = [number, number];
const LR = (palm: number) => ({l: {palm: [-90, palm], point: -10}, r: {palm: [-90, palm], point: -170}});
const GRIPS: [string, LoafGrip, number][] = [
  ['A lateral p30 g68 (the shot)', LOAF_GRIP, LOAF.hand],
  ['B lateral p55 g68', {kind: 'lateral', g: 68, gy: 0, ...LR(55)}, 1.7],
  ['C grip34 p30 g74', {kind: 'grip', g: 74, gy: 0, l: {gripD: 34, ...LR(30).l}, r: {gripD: 34, ...LR(30).r}}, 1.7],
  ['D ball120 p38 g60 gy16', {kind: 'ball', g: 60, gy: 16, l: {gripD: 120, palm: [-90, 38]}, r: {gripD: 120, palm: [-90, 38]}}, 1.7],
  ['E platform p40 g58 gy12', {kind: 'platform', g: 58, gy: 12, l: {palm: [-90, 40]}, r: {palm: [-90, 40]}}, 1.7],
  ['F lateral p30 g76 size 1.4', {kind: 'lateral', g: 76, gy: 0, ...LR(30)}, 1.4],
];
const PL = (p: number, extra: object = {}) => ({l: {palm: [-90, p]}, r: {palm: [-90, p], ...extra}});
const GRIPS2: [string, LoafGrip, number][] = [
  ['E1 platform g80 gy12 p40 (the shot)', LOAF_GRIP, LOAF.hand],
  ['E2 platform g94 gy12 p40', {kind: 'platform', g: 94, gy: 12, ...PL(40)}, 1.7],
  ['E3 platform g80 gy22 p40', {kind: 'platform', g: 80, gy: 22, ...PL(40)}, 1.7],
  ['E4 platform g80 gy12 p55', {kind: 'platform', g: 80, gy: 12, ...PL(55)}, 1.7],
  ['E5 platform g80 gy12 p40, r fingers bent', {kind: 'platform', g: 80, gy: 12, ...PL(40, {curl: [4, 8, 12, 16]})}, 1.7],
  ['E6 platform g70 gy12 p40 size 1.45', {kind: 'platform', g: 70, gy: 12, ...PL(40)}, 1.45],
];
const PT = (a: number) => ({kind: 'platform', g: 80, gy: 12, l: {palm: [-90, 40], point: -90 + a}, r: {palm: [-90, 40], point: -90 - a}}) as LoafGrip;
// [label, grip, hand height, broken]
const PINS: [string, LoafGrip, number, boolean][] = [['pinned 12 (the shot), on the table', PT(12), -262, false], ['pinned 12, half way up', PT(12), -300, false], ['pinned 12, at the chest, broken', PT(12), -345, true],
  ['pinned 25, on the table', PT(25), -262, false], ['pinned 25, at the chest, broken', PT(25), -345, true], ['pinned 0, half way up', PT(0), -300, false]];
const BIG = {linen: 1.25, piece: 1.5};
const INS: [string, InHands, number][] = [['1 platform, r in l (now)', {...IN_HANDS, ...BIG}, 1], ['2 cup, close, cloth across', {...IN_HANDS, ...BIG, l: [-16, 4], r: [16, 0], kind: 'cup', size: 1.3, on: 'r', dx: -16}, 1],
  ['3 platform side by side 1.5', {...IN_HANDS, ...BIG, l: [-26, 0], r: [26, 0], on: 'l', dx: 26}, 1], ['4 platform side by side 1.2', {...IN_HANDS, ...BIG, l: [-24, 0], r: [24, 0], on: 'l', dx: 24, size: 1.2}, 1],
  ['5 palmUp side by side', {...IN_HANDS, ...BIG, kind: 'palmUp', opts: {}, l: [-26, 0], r: [26, 0], on: 'l', dx: 26}, 1], ['6 cup side by side 1.5', {...IN_HANDS, ...BIG, kind: 'cup', l: [-24, 0], r: [24, 0], on: 'l', dx: 24}, 1]];
const G = (o: object) => ({kind: 'grip', gripD: 11, ...o});
const GB = {l: G({aim: 90, thumbTo: -90}), r: G({aim: 90, thumbTo: -90})};
const READS: [string, {l: object; r: object} | null, number, number, {from?: number; to?: number; w?: number} | null][] = [
  ['A the shot now: 1.3, no sleeve end', GB, 22, 1.3, null],
  ['B 1.3 + to 30, w 21', GB, 22, 1.3, {from: 62, to: 30, w: 21}],
  ['C 1.3 + to 26, w 21', GB, 22, 1.3, {from: 60, to: 26, w: 21}],
  ['D 1.3 + to 34, w 22', GB, 22, 1.3, {from: 66, to: 34, w: 22}],
  ['E 1.2 + to 28, w 20', GB, 22, 1.2, {from: 60, to: 28, w: 20}],
  ['F 1.2 + to 24, w 19', GB, 22, 1.2, {from: 56, to: 24, w: 19}],
];
const cross = (y: number) => ({hands: {l: [26, y - 4] as Pt, r: [-26, y + 8] as Pt}, trueHand: {l: {kind: 'rest', palm: [90, -74], point: -52}, r: {kind: 'rest', palm: [90, -74], point: -128}}});
const RECV2: [string, object, 'l' | 'r' | null][] = [
  ['1 before: arms crossed on the chest', cross(-372), null],
  ['2 out: r in l, cup 1.35', {hands: {l: [-10, -322] as Pt, r: [16, -330] as Pt}, trueHand: {l: {kind: 'platform', palm: [-90, 40], size: 1.35}, r: {kind: 'cup', palm: [-90, 40], size: 1.35}}}, 'r'],
  ['3 out: side by side cups 1.35', {hands: {l: [-30, -326] as Pt, r: [30, -326] as Pt}, trueHand: {l: {kind: 'cup', palm: [-90, 40], size: 1.35}, r: {kind: 'cup', palm: [-90, 40], size: 1.35}}}, 'r'],
  ['4 out: r hand only, palmUp 1.45, l on chest', {hands: {l: [24, -374] as Pt, r: [34, -322] as Pt}, trueHand: {l: {kind: 'rest', palm: [90, -74], point: -52}, r: {kind: 'palmUp', size: 1.45}}}, 'r'],
  ['5 out: r hand only, cup 1.45, l on chest', {hands: {l: [24, -374] as Pt, r: [34, -322] as Pt}, trueHand: {l: {kind: 'rest', palm: [90, -74], point: -52}, r: {kind: 'cup', palm: [-90, 40], size: 1.45}}}, 'r'],
  ['6 out: r in l, palmUp 1.35', {hands: {l: [-10, -320] as Pt, r: [16, -330] as Pt}, trueHand: {l: {kind: 'palmUp', size: 1.35}, r: {kind: 'palmUp', size: 1.35}}}, 'r'],
];
const INS2: [string, InHands, number, number][] = [
  ['1 now: dy -14', {...IN_HANDS, ...BIG, kind: 'cup', opts: {palm: [-90, 40], point: 90}, l: [-26, 0], r: [26, 0], on: 'r', dx: -26, size: 1.5, dy: -14}, 1, 14],
  ['2 cloth lower: dy -2', {...IN_HANDS, ...BIG, kind: 'cup', opts: {palm: [-90, 40], point: 90}, l: [-26, 0], r: [26, 0], on: 'r', dx: -26, size: 1.5, dy: -2}, 1, 14],
  ['3 cloth lower: dy 8', {...IN_HANDS, ...BIG, kind: 'cup', opts: {palm: [-90, 40], point: 90}, l: [-26, 0], r: [26, 0], on: 'r', dx: -26, size: 1.5, dy: 8}, 1, 14],
  ['4 dy 4, hands 1.75', {...IN_HANDS, ...BIG, kind: 'cup', opts: {palm: [-90, 40], point: 90}, l: [-26, 0], r: [26, 0], on: 'r', dx: -26, size: 1.75, dy: 4}, 1, 14],
  ['5 dy 4, cloth 1.05, piece 1.5', {...IN_HANDS, linen: 1.05, piece: 1.5, kind: 'cup', opts: {palm: [-90, 40], point: 90}, l: [-26, 0], r: [26, 0], on: 'r', dx: -26, size: 1.6, dy: 4}, 1, 14],
  ['6 dy 12, hands 1.75, cloth 1.1', {...IN_HANDS, linen: 1.1, piece: 1.5, kind: 'cup', opts: {palm: [-90, 40], point: 90}, l: [-26, 0], r: [26, 0], on: 'r', dx: -26, size: 1.75, dy: 12}, 1, 14],
];
const PINCH: [string, 'pinch' | 'tripod' | 'lateral', object, boolean][] = [['pinch roll 0', 'pinch', {}, false], ['pinch roll 55 (the shot)', 'pinch', {roll: 55}, false], ['pinch roll 90', 'pinch', {roll: 90}, false],
  ['tripod roll 55', 'tripod', {roll: 55}, false], ['lateral roll 30', 'lateral', {roll: 30}, false], ['pinch roll 55, piece over', 'pinch', {roll: 55}, true]];
const OVERS: [string, OverHands][] = [['open p[90,-55] pt 80/100 (the shot)', {kind: 'open', palm: [90, -55], point: [80, 100]}], ['rest p[90,-55] pt 80/100', {kind: 'rest', palm: [90, -55], point: [80, 100]}],
  ['relaxed p[90,-55] pt 80/100', {kind: 'relaxed', palm: [90, -55], point: [80, 100]}], ['open p[90,-85] pt 80/100', {kind: 'open', palm: [90, -85], point: [80, 100]}],
  ['open p[90,-30] pt 70/110', {kind: 'open', palm: [90, -30], point: [70, 110]}], ['open p[90,-55] pt 40/140', {kind: 'open', palm: [90, -55], point: [40, 140]}]];
const HY = -366, pu = (l: Pt, r: Pt, kl = 'palmUp', kr = 'palmUp', ol: object = {}, or: object = {}) => ({hands: {l, r}, trueHand: {l: {kind: kl, ...ol}, r: {kind: kr, ...or}}});
const RECVS: [string, object, 'l' | 'r'][] = [['side by side g46 (now), piece in l', pu([-46, HY], [46, HY]), 'l'], ['one in the other: l low, piece in r', pu([-14, HY + 8], [16, HY]), 'r'],
  ['one in the other: r low, piece in l', pu([-16, HY], [14, HY + 8]), 'l'], ['platform p40 both, l low, piece in r', pu([-14, HY + 8], [16, HY], 'platform', 'platform', {palm: [-90, 40]}, {palm: [-90, 40]}), 'r'],
  ['palmUp g24, piece in l', pu([-24, HY], [24, HY]), 'l'], ['cup + palmUp, r low, piece in l', pu([-16, HY], [14, HY + 8], 'palmUp', 'cup', {}, {palm: [-90, 40]}), 'l']];
const GIVES: [string, 'pinch' | 'tripod' | 'lateral', object, boolean][] = [['L tripod roll 0', 'tripod', {}, false], ['L tripod roll 40', 'tripod', {roll: 40}, false], ['L tripod roll 70', 'tripod', {roll: 70}, false],
  ['L tripod roll 100', 'tripod', {roll: 100}, false], ['L pinch roll 40', 'pinch', {roll: 40}, false], ['L tripod roll 40, piece over', 'tripod', {roll: 40}, true]];
const PENS: [string, object][] = [['tripod (now)', {kind: 'tripod'}], ['tripod palm[90,-60]', {kind: 'tripod', palm: [90, -60]}], ['tripod roll 20', {kind: 'tripod', roll: 20}], ['tripod point 60', {kind: 'tripod', point: 60}],
  ['tripod palm[90,-60] point 70', {kind: 'tripod', palm: [90, -60], point: 70}], ['tripod roll 95', {kind: 'tripod', roll: 95}]];
const PLAT = {kind: 'platform', palm: [-90, 40]}, CUPH = {kind: 'cup', palm: [-90, 40]};
const CARRIES: [string, Carry, boolean, number?][] = [['before: platform + a hand laid over', {l: [0, 4], r: [6, -14], trueHand: {l: PLAT, r: {kind: 'rest', palm: [90, -60]}}, on: 'l', dx: 4}, true],
  ['both under: platform x2 (the shot)', {l: [0, 4], r: [30, 0], trueHand: {l: PLAT, r: PLAT}, on: 'l', dx: 16}, true], ['both under, no light plan', {l: [0, 4], r: [30, 0], trueHand: {l: PLAT, r: PLAT}, on: 'l', dx: 16}, false],
  ['both under: cup x2', {l: [0, 4], r: [30, 0], trueHand: {l: CUPH, r: CUPH}, on: 'l', dx: 16}, true], ['both under, size 1.2, linen on r', {l: [0, 4], r: [32, 0], trueHand: {l: PLAT, r: PLAT}, on: 'r', dx: -16}, true, 1.2],
  ['both under, wider (44)', {l: [0, 5], r: [44, 0], trueHand: {l: PLAT, r: PLAT}, on: 'l', dx: 22}, true]];
const two = (kind: string, g: number, y: number, gap: number, l: object, r: object) => ({hands: {l: [-g - gap / 2, y] as Pt, r: [g + gap / 2, y] as Pt}, trueHand: {l: {kind, ...l}, r: {kind, ...r}}});
const EuchCLab: React.FC = () => {
  const f = useCurrentFrame(), t = 1;
  const S = 2.5, Y = -340, cy = 330 - Y * S * 1.0805;
  const broke = f === 1, gap = broke ? 24 : 0, tilt = broke ? 12 : 0, open = broke ? 1 : 0;
  // [label, hands, loaf width, grip from the middle, grip height]
  const bread: [string, RP, number, number, number][] = [
    ['C1 ball44 g34 gy6 p38', two('ball', 34, Y, gap, {gripD: 44, palm: [-90, 38]}, {gripD: 44, palm: [-90, 38]}) as unknown as RP, 64, 34, 6],
    ['C2 ball56 g36 gy8 p50', two('ball', 36, Y, gap, {gripD: 56, palm: [-90, 50]}, {gripD: 56, palm: [-90, 50]}) as unknown as RP, 64, 36, 8],
    ['C3 ball44 g38 gy4 p25', two('ball', 38, Y, gap, {gripD: 44, palm: [-90, 25]}, {gripD: 44, palm: [-90, 25]}) as unknown as RP, 64, 38, 4],
    ['C4 cup g36 gy8 p40', two('cup', 36, Y, gap, {palm: [-90, 40]}, {palm: [-90, 40]}) as unknown as RP, 64, 36, 8],
    ['C5 lateral g38 d72', two('lateral', 38, Y, gap, {palm: [-90, 30], point: -10}, {palm: [-90, 30], point: -170}) as unknown as RP, 72, 38, 0],
    ['C6 ball40 g32 gy10 d72', two('ball', 32, Y, gap, {gripD: 40, palm: [-90, 38]}, {gripD: 40, palm: [-90, 38]}) as unknown as RP, 72, 32, 10],
  ];
  const old = OLD_WOMAN as unknown as LampRigProps, hO = (old as {heightK?: number}).heightK ?? 1, YO = -372;
  const linen = (dx: number, o: number) => ({hold: {l: <g transform={`translate(${dx} -10)`}><LinenFold open={o} s={1.12} /></g>}, holdOver: {l: true}});
  const FRONT = lightPlan({view: {f: 1883, horizon: 700, cx: 540, camH: 1.5, heading: 0}, from: {az: -14, height: 40, kind: 'lowSun'}});
  return (
    <AbsoluteFill style={{backgroundColor: '#222'}}>
      {(f < 9 || (f >= 17 && f <= 20)) && <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {f <= 1 && <LampstandStyle people="2027" close>{bread.map(([label, rp, d, g, gy], i) => (
          <Cell key={i} i={i} label={label}>
            <Jesus x={270} y={cy} scale={S} t={t} seed={301} alive={false} {...(rp as object)} hold={{
              l: <g transform={`rotate(${-tilt})`}><LoafHalf side={-1} d={d} g={g} gy={gy} open={open} crack={1} uid={`a${i}`} /></g>,
              r: <g transform={`rotate(${tilt})`}><LoafHalf side={1} d={d} g={g} gy={gy} open={open} crack={1} uid={`b${i}`} /></g>}} />
          </Cell>))}</LampstandStyle>}
        {f === 2 && <LampstandStyle people="2027" close>{([['pitch 0', {}], ['pitch 0.5', {pitch: 0.5}], ['pitch 1', {pitch: 1}], ['lookY 0.8', {lookY: 0.8}], ['pitch 0.8 lookY 0.8', {pitch: 0.8, lookY: 0.8}], ['pitch 0.8 lookY 0.8 closed 0.4', {pitch: 0.8, lookY: 0.8, eyesClosed: 0.4}]] as [string, object][]).map(([label, rp], i) => (
          <Cell key={i} i={i} label={label}><Jesus x={270} y={300 + 612 * 1.25} scale={1.25} t={t} seed={301} alive={false} expression="peaceful" {...rp} /></Cell>))}</LampstandStyle>}
        {f === 3 && <LampstandStyle people="2027" close>{([['MORN edge 2', MORN, 2], ['MORN no edge', MORN, 0], ['front edge 2', FRONT, 2], ['front no edge', FRONT, 0], ['no Lit', null, 0], ['front edge 1', FRONT, 1]] as [string, typeof MORN | null, number][]).map(([label, plan, edge], i) => {
          const fig = <LampRig {...old} x={270} y={300 + 612 * 1.2 * hO} scale={1.2} t={t} seed={601} alive={false} {...(rigProps(cuppedHands([0, YO])) as RP)} {...linen(30, 1)} pitch={0.85} {...({lookY: 0.8} as object)} />;
          return <Cell key={i} i={i} label={label}>{plan === null ? fig : edge ? <Lit plan={plan} at={{X: 0.2, Z: 3.4}} shadow={false} edge={edge}>{fig}</Lit> : <Lit plan={plan} at={{X: 0.2, Z: 3.4}} shadow={false}>{fig}</Lit>}</Cell>; })}</LampstandStyle>}
        {((f >= 4 && f <= 7) || f >= 17) && <LampstandStyle people="2027" close>{((f >= 17 ? GRIPS2 : GRIPS).slice((f >= 17 ? f - 17 : f - 4) < 2 ? 0 : 3).slice(0, 3)).map(([label, grip, size], i) => {
          const br = (f >= 17 ? f - 17 : f - 4) % 2 === 1, SS = 2.05, YY = f >= 17 ? -345 : -357;
          return <svg key={i} x={0} y={i * 640} width={1080} height={640} viewBox="0 0 1080 640"><rect width={1080} height={640} fill="#5A4636" stroke="#000" strokeWidth={4} />
            <Jesus x={540} y={330 - YY * SS * 1.0805} scale={SS} t={t} seed={301} alive={false} {...(loafHands(YY, br ? 26 : 0, grip, size) as object)} hold={{
              l: <g transform={`rotate(${br ? -9 : 0})`}><LoafHalf side={-1} d={LOAF.d} g={grip.g} gy={grip.gy} open={br ? 1 : 0} crack={1} uid={`la${i}`} /></g>,
              r: <g transform={`rotate(${br ? 9 : 0})`}><LoafHalf side={1} d={LOAF.d} g={grip.g} gy={grip.gy} open={br ? 1 : 0} crack={1} uid={`lb${i}`} /></g>}} />
            <text x={12} y={30} fontSize={22} fontFamily="Arial" fill="#fff">{label}</text></svg>; })}</LampstandStyle>}
        {f === 8 && PINCH.map(([label, kind, opts, over], i) => (
          <Cell key={i} i={i} label={label}><rect x={150} y={60} width={240} height={150} fill="#7A6650" />
            <CloseHand uid={`pl${i}`} wrist={[330, 470]} ang={-104} side={-1} kind={kind} L={218} arm={0.5} skin={HELPER.look.skin} shade="#A2764E" t={t} seed={9} opts={opts} held={<g transform="scale(4.2)"><BreadPiece /></g>} heldOver={over} /></Cell>))}
      </svg>}
      {f >= 11 && f <= 13 && <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {f === 11 && <LampstandStyle people="2027" close>{OVERS.map(([label, h], i) => (
          <Cell key={i} i={i} label={label}><LampRig {...(PRESIDER as unknown as LampRigProps)} x={270} y={330 + 350 * 1.9 * 1.0805} scale={1.9} t={t} seed={501} alive={false} {...(overGifts(1, h) as object)} /></Cell>))}</LampstandStyle>}
        {f === 12 && <LampstandStyle people="2027" close>{RECVS.map(([label, hp, on], i) => (
          <Cell key={i} i={i} label={label}><LampRig {...(romePerson(0) as unknown as LampRigProps)} x={270} y={330 + 366 * 2.2 * 1.0805 * 0.91} scale={2.2} t={t} seed={542} alive={false} {...(hp as object)}
            hold={{[on]: <g transform="translate(0 -7)"><BreadPiece s={1.15} /></g>}} holdOver={{[on]: true}} /></Cell>))}</LampstandStyle>}
        {f === 13 && GIVES.map(([label, kind, opts, over], i) => (
          <Cell key={i} i={i} label={label}><rect x={150} y={60} width={240} height={150} fill="#7A6650" />
            <CloseHand uid={`gl${i}`} wrist={[230, 470]} ang={-108} side={1} kind={kind} L={218} arm={0.5} skin={HELPER.look.skin} shade="#A2764E" t={t} seed={9} opts={opts} held={<g transform="scale(4.2)"><BreadPiece /></g>} heldOver={over} /></Cell>))}
      </svg>}
      {f >= 14 && f <= 16 && <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        {f === 14 && <LampstandStyle people="2027" close>{PENS.map(([label, th], i) => { const w = oneHand('l', [-56, -334], th as never, {at: [66, -330], th: {kind: 'rest', palm: [90, -70]}});
          return <Cell key={i} i={i} label={label}><rect x={60} y={360} width={420} height={120} fill="#E9D9AE" /><LampRig {...({...IGNATIUS, holy: true} as unknown as LampRigProps)} x={270} y={330 + 334 * 2.6 * 1.0805 * ((IGNATIUS as {heightK?: number}).heightK ?? 1)} scale={2.6} t={t} seed={401} alive={false}
            {...(rigProps(w) as RP)} hold={{l: <g transform="scale(-1 1)"><ReedPenHeld s={1} /></g>}} /></Cell>; })}</LampstandStyle>}
        {f === 15 && <LampstandStyle people="2027" close>{CARRIES.map(([label, c, lit, size], i) => { const hk = (HELPER as {heightK?: number}).heightK ?? 1;
          const fig = <LampRig {...(HELPER as unknown as LampRigProps)} x={150} y={330 + 348 * 2.4 * 1.0805 * hk} scale={2.4} t={t} seed={503} alive={false} turned={80} hands={{l: [148 + c.l[0], -352 + c.l[1]], r: [148 + c.r[0], -352 + c.r[1]]}}
            trueHand={(size ? {l: {...(c.trueHand as {l: object}).l, size}, r: {...(c.trueHand as {r: object}).r, size}} : c.trueHand) as never} hold={{[c.on]: <g transform={`translate(${c.dx} -9)`}><LinenFold s={1.05} /></g>}} holdOver={{[c.on]: true}} />;
          return <Cell key={i} i={i} label={label}><rect width={540} height={640} fill="#E9DCBC" />{lit ? <Lit plan={MORN} at={{X: -0.4, Z: 3.4}} shadow={false} edge={2}>{fig}</Lit> : fig}</Cell>; })}</LampstandStyle>}
        {f === 16 && <LampstandStyle people="2027" close>
          {[0, 1].map((i) => { const p = scrollOpen([0, -350], 112), q = i ? {...p, hands: {l: p.hands.l, r: [p.hands.r[0], p.hands.r[1] - 13] as Pt}, trueHand: {l: p.trueHand.l, r: {...p.trueHand.r, curl: [0, 5, 9, 12]}}} : p;
            return <Cell key={i} i={i} label={i ? 'reader: r hand higher, more closed (the shot)' : 'reader: the plan as it is'}><LampRig {...(READER as unknown as LampRigProps)} x={270} y={330 + 350 * 2.4 * 1.0805 * ((READER as {heightK?: number}).heightK ?? 1)} scale={2.4} t={t} seed={502} alive={false}
              {...(rigProps(q as never) as RP)} hold={bothHands(q.hands, <OpenScroll c={[0, -350]} w={112} />, `lab16${i}`)} /></Cell>; })}
          {([['old woman: cupped, size 1 (before)', 1, 'cup'], ['old woman: cupped, size 1.3 (the shot)', 1.3, 'cup'], ['old woman: platform + cup, size 1.3', 1.3, 'mix'], ['old woman: cupped, size 1.5', 1.5, 'cup']] as [string, number, string][]).map(([label, size, kind], i) => {
            const c = bigCup([0, YO], size), th = kind === 'mix' ? {l: {kind: 'platform', palm: [-90, 40], size}, r: c.trueHand.r} : c.trueHand;
            return <Cell key={i + 2} i={i + 2} label={label}><LampRig {...old} x={270} y={330 + 372 * 2.2 * 1.0805 * hO} scale={2.2} t={t} seed={601} alive={false} hands={c.hands} trueHand={th as never} {...linen(30, 1)} pitch={0.85} /></Cell>; })}
        </LampstandStyle>}
      </svg>}
      {f === 21 && <svg width={1080} height={1920} viewBox="0 0 1080 1920"><LampstandStyle people="2027" close>{INS.map(([label, h, o], i) => (
        <Cell key={i} i={i} label={label}><LampRig {...old} x={270} y={330 + 372 * 1.9 * 1.0805 * hO} scale={1.9} t={t} seed={601} alive={false} {...(inHands(YO, o, h) as object)} pitch={0.85} /></Cell>))}</LampstandStyle></svg>}
      {f === 22 && <svg width={1080} height={1920} viewBox="0 0 1080 1920"><LampstandStyle people="2027" close>{PINS.map(([label, grip, yy, br], i) => (
        <Cell key={i} i={i} label={label}><Jesus x={270} y={330 - yy * 1.2 * 1.0805} scale={1.2} t={t} seed={301} alive={false} {...(loafHands(yy, 0, grip, 1.7) as object)} hold={{
          l: <g transform={`translate(${br ? -8 : 0} 0) rotate(${br ? -9 : 0})`}><LoafHalf side={-1} d={LOAF.d} g={grip.g} gy={grip.gy} open={br ? 1 : 0} crack={1} uid={`pa${i}`} /></g>,
          r: <g transform={`translate(${br ? 8 : 0} 0) rotate(${br ? 9 : 0})`}><LoafHalf side={1} d={LOAF.d} g={grip.g} gy={grip.gy} open={br ? 1 : 0} crack={1} uid={`pb${i}`} /></g>}} /></Cell>))}</LampstandStyle></svg>}
      {f === 23 && <svg width={1080} height={1920} viewBox="0 0 1080 1920"><LampstandStyle people="2027" close>{READS.map(([label, th, dy, size, se], i) => { const p = scrollOpen([0, -350], 112);
        const q = {...p, hands: {l: [p.hands.l[0], p.hands.l[1] + dy] as Pt, r: [p.hands.r[0], p.hands.r[1] + dy] as Pt}, trueHand: {l: {...(th ? th.l : p.trueHand.l), size}, r: {...(th ? th.r : p.trueHand.r), size}}};
        const bh = bothHands(q.hands, <OpenScroll c={[0, -350]} w={112} />, `lab23${i}`), LK = (READER as unknown as {look: {robe: string; robeShade?: string; sleeveColor?: string}}).look, RB = {robe: LK.sleeveColor ?? LK.robe, robeShade: LK.robeShade};
        return <Cell key={i} i={i} label={label}><LampRig {...(READER as unknown as LampRigProps)} x={270} y={330 + 350 * 2.4 * 1.0805 * ((READER as {heightK?: number}).heightK ?? 1)} scale={2.4} t={t} seed={502} alive={false}
          {...(rigProps(q as never) as RP)} hold={bh} {...(se ? {extra: (h: {l: Pt; r: Pt}) => <g>{sleeveEnd(h.l, q.hands.l, -1, RB.robe, RB.robeShade ?? '#B9AE96', se)}{sleeveEnd(h.r, q.hands.r, 1, RB.robe, RB.robeShade ?? '#B9AE96', se)}</g>} : {})} /></Cell>; })}</LampstandStyle></svg>}
      {f === 24 && <svg width={1080} height={1920} viewBox="0 0 1080 1920"><LampstandStyle people="2027" close>{RECV2.map(([label, hp, on], i) => (
        <Cell key={i} i={i} label={label}><LampRig {...(romePerson(0) as unknown as LampRigProps)} x={270} y={330 + 366 * 2.2 * 1.0805 * 0.91} scale={2.2} t={t} seed={542} alive={false} {...(hp as object)}
          {...(on ? {hold: {[on]: <g transform="translate(-4 -6)"><BreadPiece s={1.6} /></g>}, holdOver: {[on]: true}} : {})} pitch={0.6} /></Cell>))}</LampstandStyle></svg>}
      {f === 25 && <svg width={1080} height={1920} viewBox="0 0 1080 1920"><LampstandStyle people="2027" close>{INS2.map(([label, h, o, dy], i) => (
        <Cell key={i} i={i} label={label}><LampRig {...old} x={270} y={330 + 372 * 1.9 * 1.0805 * hO} scale={1.9} t={t} seed={601} alive={false} {...(inHands(YO + dy, o, h) as object)} pitch={0.85} /></Cell>))}</LampstandStyle></svg>}
      {f === 9 && <S17 t={TS.S17 + 1.2} v={1} />}
      {f === 10 && <S17 t={TS.S17 + 1.2} v={2} />}
    </AbsoluteFill>
  );
};
void LampRig; void LOAF_GRIP;
export const EuchCompsC: React.FC = () => (
  <>
    <Composition id="EuchCTest" component={EuchCTest} durationInFrames={LEN1 + LEN2} fps={30} width={1080} height={1920} />
    <Composition id="EuchCZoom" component={EuchCZoom} durationInFrames={ZOOM_LIST.length} fps={30} width={1080} height={1920} />
    <Composition id="EuchCLab" component={EuchCLab} durationInFrames={26} fps={30} width={1080} height={1920} />
  </>
);
