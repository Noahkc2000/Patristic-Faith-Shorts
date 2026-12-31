import {BH_TRIAL, nearBacks} from './EuchOpen';
import {MAIN_CAM} from './EuchSynA';
import React from 'react';
import {AbsoluteFill, Composition, useCurrentFrame} from 'remotion';
import {LampstandStyle} from '../engine/Lampstand';
import {JESUS, Jesus, OLD_WOMAN, PRESIDER} from './EuchCast';
import {LampRig, type LampRigProps} from '../engine/Lampstand';
import {claspedHands, foldedHands, handOnChest, rigProps} from '../engine/hands/TwoHands';
import {LOAF, LOAF_GRIP, type LoafGrip, loafHands, bigCup, inHands, overGifts, recvHands} from './EuchShotsC';
import {LoafHalf, LinenFold, CloseHand, BreadPiece} from './EuchWorldC';
import {HELPER, BREAD_MAN} from './EuchCast';
import {BreadScrap, SCRAP_REST} from './EuchSynA';
import {HAND_SHAPES} from '../characters/HandModel';
/* Trial pages for the HERO hold of the eucharist video (the loaf in His two hands, S17b / S18 / S18b). Not part of the video.
   Each page: three versions one under the other, at the size of the real shot. Even frame = whole loaf, odd frame = broken. */
type Trial = {label: string; grip: LoafGrip; y: number; over?: boolean; more?: object; stub?: {dx: number; dy: number; rx?: number; ry?: number}; size?: number};
const G = (kind: string, a: number, o: object = {}, g = 80, gy = 12): LoafGrip =>
  ({kind, g, gy, l: {point: -90 + a, ...o}, r: {point: -90 - a, ...o}}) as LoafGrip;
const LAID = (spr: [number, number, number, number], bend = 0): object => ({...HAND_SHAPES.rest, anchor: 'palm', f: [{mcp: 8 + bend, pip: 14 + bend, spr: spr[0]}, {mcp: 8 + bend, pip: 16 + bend, spr: spr[1]}, {mcp: 10 + bend, pip: 18 + bend, spr: spr[2]}, {mcp: 12 + bend, pip: 20 + bend, spr: spr[3]}]});
const MID: [number, number, number, number] = [6, 2, -3, -8], WIDE: [number, number, number, number] = [9, 2, -5, -12], NARROW: [number, number, number, number] = [3, 1, -2, -5];
const P = (spr: [number, number, number, number], a: number, roll: number, g: number, gy: number, bend = 0, more: object = {}): LoafGrip =>
  ({kind: 'platform', g, gy, l: {plan: [[0, LAID(spr, bend)]], roll, point: -90 + a, ...more}, r: {plan: [[0, LAID(spr, bend + 3)]], roll, point: -90 - a, ...more}}) as LoafGrip;
const HG = (): LoafGrip => LOAF_GRIP;
const RG = (kind: string, size: number, a = 0, o: object = {}): Trial => ({label: `${kind} ${size} ${a}`, grip: {kind, g: LOAF.g, gy: LOAF.gy, l: {point: -90 + a, ...o}, r: {point: -90 - a, ...o}} as LoafGrip, y: -334, over: true, size, hand: {}}) as Trial;
export const HERO_TRIALS: Trial[] = [
  {...RG('rest', 0.45), hand: {sleeve: JESUS.robe}} as Trial, {...RG('rest', 0.45), hand: {sleeve: JESUS.robe, cuff: -30}} as Trial, {...RG('rest', 0.45), hand: {}} as Trial,
];
export const HeroCell: React.FC<{trial: Trial; br: boolean; i: number; SS?: number}> = ({trial, br, i, SS = 2.05}) => {
  const {label, grip, y: yy, over, more, stub, size} = trial;
  const half = (side: 1 | -1, uid: string) => <g transform={`translate(${br ? side * 9 : 0} 0) rotate(${br ? side * 10 : 0})`}>
    <LoafHalf side={side} d={LOAF.d} g={grip.g} gy={grip.gy} open={br ? 1 : 0} crack={1} uid={uid} {...((trial as {hand?: object}).hand ? {hand: {skin: JESUS.skin as string, shade: '#CC9C6E', ...(trial as {hand?: object}).hand}} : {thumb: (trial as {thumb?: object}).thumb === null ? undefined : {skin: JESUS.skin, shade: '#CC9C6E', ...((trial as {thumb?: object}).thumb ?? {})}})} /></g>;
  return (
    <svg x={0} y={i * 640} width={1080} height={640} viewBox="0 0 1080 640"><rect width={1080} height={640} fill="#5A4636" stroke="#000" strokeWidth={4} />
      <Jesus x={540} y={330 - yy * SS * 1.0805} scale={SS} t={1} seed={301} alive={false} {...(loafHands(yy, 0, grip, size ?? LOAF.hand) as object)} {...(more ?? {})} holdOver={over ? {l: true, r: true} : undefined}
        hold={{l: half(-1, `ha${i}`), r: half(1, `hb${i}`)}} />
      <text x={12} y={30} fontSize={22} fontFamily="Arial" fill="#fff">{label}</text></svg>
  );
};
export const HeroPage: React.FC<{page: number; br: boolean; trials?: Trial[]}> = ({page, br, trials = HERO_TRIALS}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    <LampstandStyle people="2027" close>{trials.slice(page * 3, page * 3 + 3).map((tr, i) => <HeroCell key={i} trial={tr} br={br} i={i} />)}</LampstandStyle>
  </svg>
);
const EuchHeroLab: React.FC = () => {
  const f = useCurrentFrame();
  return <AbsoluteFill style={{backgroundColor: '#222'}}><HeroPage page={Math.floor(f / 2)} br={f % 2 === 1} /></AbsoluteFill>;
};
export const EuchHeroLabComp: React.FC = () => <Composition id="EuchHeroLab" component={EuchHeroLab} durationInFrames={6} fps={30} width={1080} height={1920} />;

/* ---- the old woman's hands with the linen (S23b) ---- */
const linen = (on: 'l' | 'r', dx: number, dy: number, sc = 1, piece = 1.3) => ({hold: {[on]: <g transform={`translate(${dx} ${dy})`}><LinenFold open={1} s={sc} piece={piece} /></g>}, holdOver: {[on]: true}});
const side2 = (y: number, gap: number, kind: string, size: number, o: object = {}) => ({hands: {l: [-gap, y], r: [gap, y]}, trueHand: {l: {kind, size, ...o}, r: {kind, size, ...o}}});
const under = (on: 'l' | 'r', dx: number, dy: number, sc = 1) => ({hold: {[on]: <g transform={`translate(${dx} ${dy})`}><LinenFold open={0} s={sc} /></g>}});
const hc = (y: number, ly = 32, lx = -20) => { const c = rigProps(handOnChest('r', [10, y])) as unknown as {hands: {r: [number, number]}; trueHand: {l?: object; r?: object}}; return {...c, hands: {l: [lx, y + ly], r: c.hands.r}}; };
const lin = (on: 'l' | 'r', dx: number, dy: number, sc = 1.6, over = false) => ({hold: {[on]: <g transform={`translate(${dx} ${dy})`}><LinenFold open={0} s={sc} /></g>}, ...(over ? {holdOver: {[on]: true}} : {})});
export const WOMAN_TRIALS: {label: string; p: object; body?: object}[] = [
  {label: 'W1 now', p: {...hc(-346), ...lin('r', -6, 20)}},
  {label: 'W2 linen on the LEFT hand, right hand over it', p: {...hc(-346), ...lin('l', 22, -14)}},
  {label: 'W3 same, linen higher', p: {...hc(-346), ...lin('l', 22, -24)}},
  {label: 'W4 left hand cups it from below', p: (() => { const c = hc(-346, 36, -8); return {...c, trueHand: {...c.trueHand, l: {kind: 'cup', size: 1.15, palm: [-90, 30]}}, ...lin('l', 12, -22)}; })()},
  {label: 'W5 right hand lower on the linen', p: {...hc(-336, 26), ...lin('l', 22, -16)}},
  {label: 'W6 left platform under, fingers past the edge', p: (() => { const c = hc(-346, 40, -4); return {...c, trueHand: {...c.trueHand, l: {kind: 'platform', size: 1.2, palm: [-90, 40]}}, ...lin('l', 8, -22)}; })()},
];
export const WomanPage: React.FC<{page: number}> = ({page}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    <LampstandStyle people="2027" close>{WOMAN_TRIALS.slice(page * 3, page * 3 + 3).map((tr, i) => (
      <svg key={i} x={0} y={i * 640} width={1080} height={640} viewBox="0 0 1080 640"><rect width={1080} height={640} fill="#3A2C22" stroke="#000" strokeWidth={4} />
        <LampRig {...({...(tr.body ?? OLD_WOMAN), x: 540, y: 1040, scale: 1.68, t: 1, seed: 601, expression: 'gentle', pitch: 0.85, lookY: 0.8, alive: false, ...tr.p} as unknown as LampRigProps)} look={((tr.body ?? OLD_WOMAN) as typeof OLD_WOMAN).look} />
        <text x={12} y={30} fontSize={22} fontFamily="Arial" fill="#fff">{tr.label}</text></svg>))}</LampstandStyle>
  </svg>
);

/* ---- the helper's hand that gives the piece (S22c) ---- */
export const GIVE_TRIALS: {label: string; kind: string; opts: object; over: boolean; side?: 1 | -1}[] = [
  {label: 'G1 tripod roll 100 (now)', kind: 'tripod', opts: {roll: 100}, over: false},
  {label: 'G2 tripod roll 0', kind: 'tripod', opts: {}, over: false},
  {label: 'G3 pinch roll 0', kind: 'pinch', opts: {}, over: false},
  {label: 'G4 pinch roll 0, bread over', kind: 'pinch', opts: {}, over: true},
  {label: 'G5 lateral', kind: 'lateral', opts: {}, over: false},
  {label: 'G6 tripod roll 40', kind: 'tripod', opts: {roll: 40}, over: false},
  {label: 'G7 pinch roll 40', kind: 'pinch', opts: {roll: 40}, over: false},
  {label: 'G8 tripod, other side', kind: 'tripod', opts: {}, over: false, side: 1},
  {label: 'G9 pinch roll -40', kind: 'pinch', opts: {roll: -40}, over: false},
];
export const GivePage: React.FC<{page: number}> = ({page}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    <LampstandStyle people="2027" close>{GIVE_TRIALS.slice(page * 3, page * 3 + 3).map((tr, i) => (
      <svg key={i} x={0} y={i * 640} width={1080} height={640} viewBox="0 0 1080 640"><rect width={1080} height={640} fill="#8A7256" stroke="#000" strokeWidth={4} />
        <g transform="translate(540 330) scale(1.7) translate(-540 -330)">
          <CloseHand uid={`gv${page}${i}`} wrist={[560, 380]} ang={-108} side={tr.side ?? -1} kind={tr.kind as never} L={136} arm={1.66} sleeve={{color: '#D8D0BC', shade: '#B6AD98', from: 0.32}} skin={HELPER.look.skin} shade={(HELPER.look as {skinShade?: string}).skinShade ?? '#A2764E'} t={1} seed={9} opts={tr.opts}
            held={<g transform="scale(2.6)"><BreadPiece /></g>} heldOver={tr.over} />
        </g>
        <text x={12} y={30} fontSize={22} fontFamily="Arial" fill="#fff">{tr.label}</text></svg>))}</LampstandStyle>
  </svg>
);

/* ---- the man with the bread, seen from behind (frame 0 and the last second) ---- */
const scrapAt = (dx: number, dy: number, rot: number) => <BreadScrap x={dx} y={SCRAP_REST * 1.4 + dy} scale={1} up={0} rot={rot} shadow={0} />;
const BV: {label: string; th: object; hold: React.ReactNode; over?: boolean}[] = [
  {label: 'T 0', th: undefined as unknown as object, hold: undefined, T: 0} as never,
  {label: 'T -0.5', th: undefined as unknown as object, hold: undefined, T: -0.5} as never,
  {label: 'T -0.9', th: undefined as unknown as object, hold: undefined, T: -0.9} as never,
];
export const BREAD_TRIALS = BV.flatMap((v) => [180].map((turned) => ({...v, turned})));
/** the REAL man of the opening at frame 0 (his walk, his lean, his arm), with a trial hand: what the video will show */
export const BreadPage: React.FC<{page: number}> = ({page}) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920">
    <LampstandStyle people="2027">{BREAD_TRIALS.slice(page * 3, page * 3 + 3).map((tr, i) => {
      BH_TRIAL.th = tr.th; BH_TRIAL.hold = tr.hold; BH_TRIAL.H = (tr as {H?: [number, number]}).H; BH_TRIAL.el = (tr as {el?: [number, number] | null}).el;
      const q = nearBacks((tr as {T?: number}).T ?? 0, MAIN_CAM), el = q[q.length - 1].draw({} as never);
      return (
        <svg key={i} x={0} y={i * 640} width={1080} height={640} viewBox="380 700 1080 640"><rect x={380} y={700} width={1080} height={640} fill="#77736A" stroke="#000" strokeWidth={4} />
          {el}
          <text x={392} y={730} fontSize={22} fontFamily="Arial" fill="#fff">{tr.label}</text></svg>);
    })}</LampstandStyle>
  </svg>
);
