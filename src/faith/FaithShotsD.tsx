/* "faith", GROUP D: the light scenes (shots 15, 16, 23, 24 and 26). Brief: docs/faith/build_brief.md. Sets: FaithChurch.tsx; the hillside and the people from behind: FaithHill.tsx.
   One export, FaithShotsD: it draws the shot of the video second `t` and nothing outside the group's frames. No captions, no sound.
   God is only light: broad bands from above. No figure and no hand is ever in it. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {PaintedWorld, paintedRig, type PaintedPreset} from '../engine/PaintedLight';
import {Stylized3DEnvironment, type Char3, type V3} from '../engine/Stylized3DEnvironment';
import {frameAt, projectPoint, type Cam3} from '../engine/camera/Lens';
import {makePhonemeMouth, type PhoneTrack} from '../engine/face/PhonemeMouth';
import {Lit} from '../engine/light/LightKit';
import {at3, lightPlan3} from '../engine/light/LightPlan3';
import {Label} from '../engine/words/WordsKit';
import {Over, Wrap} from '../joseph/JosephScenes';
import {Chrysostom} from './FaithCast';
import {BEMA, BookStand, CHURCH, Church3, PREACHER} from './FaithChurch';
import {BackPerson, FIT, HillShot, Shafts, who, type Cast} from './FaithHill';
import type {CloseHandProps} from './FaithHand';
import {BreadTray, Bundle, HoldHand, PalmHand, Shadowed, nearRim} from './FaithPalms';
import {LampPool, c01, ease, lerp, sm, type Pt} from './FaithPaper';
import phonesJson from './faith_phones_D.json';
import {CUT, at, endOf, shotEnd} from './faithTimes';

type PP = {x: number; y: number; scale: number};
const place = (cam: Cam3, pos: V3, h = 1.75): PP => { const a = projectPoint(cam, pos), b = projectPoint(cam, [pos[0], pos[1] + h, pos[2]]); return {x: a.x, y: a.y, scale: (Math.max(0, a.y - b.y) / 700) * (h / 1.75)}; };
const LampStandStyle27: React.FC<{children: React.ReactNode}> = ({children}) => <LampstandStyle people="2027">{children}</LampstandStyle>;
const Stage: React.FC<{t: number; seed: string; cam: Cam3; preset: PaintedPreset; set: React.ReactNode; chars: Char3[]; between?: React.ReactNode; top?: React.ReactNode; /** no cast shadows on the walls */ flat?: boolean}> = ({t, seed, cam, preset, set, chars, between, top, flat}) => (
  <AbsoluteFill style={{background: preset.bg}}><LampStandStyle27>
    <Wrap t={t} seed={seed} grade="neutral" particles="dust"><AbsoluteFill>
      <Stylized3DEnvironment t={t} camera={cam} light={{...paintedRig(preset).light, ...(flat ? {shadows: false} : {})}} set={<PaintedWorld preset={preset} t={t}>{set}</PaintedWorld>} characters={chars} />
      {between}
    </AbsoluteFill></Wrap>
    {top}
  </LampStandStyle27></AbsoluteFill>
);

/* ============================================================================================================ SHOTS 15 and 16: drawn hands (FaithPalms.tsx), no rig. She sees her own two hands */
const Px: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
/** soft, warm and dark: nothing in it asks to be looked at */
const Dusk: React.FC<{id: string; at: Pt}> = ({id, at: c}) => <Px><defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={c[0]} cy={c[1]} r={1150}><stop offset="0" stopColor="#8A5C36" /><stop offset="0.42" stopColor="#5A3820" /><stop offset="1" stopColor="#1D110A" /></radialGradient></defs><rect width={1080} height={1920} fill={`url(#${id})`} /></Px>;
const GIFT = at('gift', CUT[15]);
const Shot15: React.FC<{t: number}> = ({t}) => {
  const land = GIFT - 0.06, u = c01((t - CUT[15] + 0.12) / (land - CUT[15] + 0.12)), dn = 1 - Math.pow(1 - u, 2.4), on = sm(land - 0.25, land + 0.3, t), a = Math.max(0, t - land), dip = t > land ? 12 * Math.exp(-a * 4) * Math.sin(a * 11) : 0, br = 3 * Math.sin(t * 1.6);
  const wy = 1128 + br + dip, foot: Pt = [540 + 10 * Math.sin(t * 1.3) * (1 - dn), lerp(210, 992, dn) + (br + dip) * on], hand = {L: 560, curl: 0.1 + 0.5 * on, close: 1, t};
  const L = {x: 540, y: 2150, ang: -7, w: 780, n: 5, seed: 3, t, open: 1.3}, hands = <><PalmHand {...hand} uid="p15l" hand="l" wrist={[402, wy]} ang={-89} bend={13} /><PalmHand {...hand} uid="p15r" hand="r" wrist={[678, wy + 4]} ang={-91} bend={13} t={t + 2} /></>;
  return (
    <AbsoluteFill style={{background: '#1D110A'}}>
      <Dusk id="d15bg" at={[540, 640]} />
      <Px><Shafts smooth id="d15a" {...L} k={0.62} /></Px>
      <Px>{hands}
        <ellipse cx={foot[0] + 8} cy={wy - 146} rx={lerp(210, 158, dn)} ry={lerp(64, 40, dn)} fill="#2A1408" opacity={0.5 * dn * dn} style={{filter: `blur(${lerp(30, 12, dn).toFixed(1)}px)`}} />
        <g transform={`translate(${foot[0].toFixed(2)} ${foot[1].toFixed(2)}) rotate(${(3.5 * Math.sin(t * 1.7) * (1 - dn)).toFixed(2)})`}><Bundle uid="g15" /></g></Px>
      <LampPool id="d15l" at={[540, 760]} r={[900, 980]} dark={0.55} soft={0.42} t={t} warm={0.08} />
      <Px><Shafts smooth id="d15b" {...L} seed={6} k={0.2} /></Px>
      {/* the label waits until the gift has come down past it */}
      <Label text="EPHESIANS 2:8-9" at={CUT[15] + 0.95} until={shotEnd(15)} x={540} y={318} size={60} anchor="middle" t={t} />
    </AbsoluteFill>
  );
};
/** the one who takes the bread: another person, darker skin, a plain brown sleeve */
const OTHER = {skin: '#9C6844', shade: '#744A2E', sleeve: {kind: 'wool' as const, color: '#7E5636'}};
const Shot16: React.FC<{t: number}> = ({t}) => {
  const out = at('good works', CUT[16]), c = ease((t - CUT[16] + 0.25) / (out + 0.1 - CUT[16] + 0.25)), come = ease((t - CUT[16] - 0.35) / (out - 0.05 - CUT[16] - 0.35)), got = sm(out - 0.05, out + 0.35, t), br = 3 * Math.sin(t * 1.7);
  const B: Pt = [lerp(352, 436, c) + 6 * got, 700 + br - 12 * Math.sin(Math.PI * c) + 5 * got], tip = (dx: number): Pt => { const [x, y] = nearRim(dx, 34); return [B[0] + x, B[1] + y]; };
  const l: CloseHandProps = {tip: tip(-64), ang: -24, hand: 'l', L: 430, t, press: 1, bend: 0, uid: 'h16l'}, r: CloseHandProps = {tip: tip(64), ang: 204, hand: 'r', L: 430, t: t + 2, press: 1, bend: 0, uid: 'h16r'};
  const grip = (s: number): Pt[] => [[80, 70], [104, 44], [128, 12], [146, -26]].map(([x, y]) => [B[0] + s * x, B[1] + y]);
  const far = 500 * (1 - come), take = {L: 390, close: 0.6, curl: 0.1 + 0.3 * got, ...OTHER}, L = {x: 520, y: 2150, ang: -7, w: 820, n: 5, seed: 3, t, open: 1.3};
  return (
    <AbsoluteFill style={{background: '#1D110A'}}>
      <Dusk id="d16bg" at={[540, 640]} />
      <Px><Shafts smooth id="d16a" {...L} k={0.5} /></Px>
      <Px>
        <PalmHand {...take} uid="o16r" hand="r" wrist={[994 + far, B[1] - 146 - 0.06 * far]} ang={-182} t={t} /><PalmHand {...take} uid="o16l" hand="l" wrist={[1002 + far * 1.1, B[1] + 48 + 0.05 * far]} ang={-177} t={t + 3} />
        <HoldHand h={l} layer="under" under={grip(-1)} /><HoldHand h={r} layer="under" under={grip(1)} />
        <Shadowed id="t16s" dx={10} dy={26} blur={15} o={0.5}><ellipse cx={B[0]} cy={B[1] + 24} rx={284} ry={172} /></Shadowed>
        <g transform={`translate(${B[0].toFixed(2)} ${B[1].toFixed(2)})`}><BreadTray uid="t16" /></g>
        <HoldHand h={l} layer="thumb" on={B} /><HoldHand h={r} layer="thumb" on={B} />
      </Px>
      <LampPool id="d16l" at={[560, 740]} r={[960, 980]} dark={0.5} soft={0.46} t={t} warm={0.08} />
      <Px><Shafts smooth id="d16b" {...L} seed={6} k={0.14} /></Px>
      <Label text="EPHESIANS 2:10" at={CUT[16] + 0.12} until={shotEnd(16)} x={540} y={318} size={60} anchor="middle" t={t} />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOTS 23, 24: John Chrysostom preaches */
const E = 'imperialChurch' as const;
type Hearer = {id: string; pos: [number, number]; c: Cast; seed: number; turn?: number};
const HEARERS: Hearer[] = [
  {id: 'h1', pos: [-0.74, -0.3], c: who(E, 'm', 47, 523, 'roman'), seed: 2}, {id: 'h3', pos: [-0.82, -1.3], c: who(E, 'f', 34, 511, 'greek'), seed: 1}, {id: 'h4', pos: [0.94, -1.25], c: who(E, 'f', 31, 541, 'israelite'), seed: 4},
  {id: 'h5', pos: [-1.06, -2.2], c: who(E, 'm', 63, 563, 'greek'), seed: 6}, {id: 'h6', pos: [1.16, -2.3], c: who(E, 'm', 24, 571, 'african'), seed: 7},
  {id: 'h8', pos: [-1.3, -3.0], c: who(E, 'm', 55, 583, 'roman'), seed: 8}, {id: 'h9', pos: [-0.8, -3.15], c: who(E, 'm', 36, 593, 'israelite'), seed: 9}, {id: 'h10', pos: [0.86, -3.15], c: who(E, 'f', 52, 557, 'egyptian'), seed: 5}, {id: 'h11', pos: [1.36, -3.0], c: who(E, 'm', 44, 613, 'greek'), seed: 11},
];
const CHILD = who(E, 'f', 4, 621, 'greek');
const SAYS = makePhonemeMouth(phonesJson as unknown as PhoneTrack, {from: at('Faith alone', CUT[24]) - 0.02, to: endOf('salvation', CUT[24]) + 0.04});
const STAND_X = 134;
/** him: his right hand (the picture's left) raised open over the hearers, his left on the edge of the stand */
const preacher = (t: number, p: PP, turn: number, raise: number, speak: boolean) => {
  const r = (x: number) => x, b = Math.sin(t * 1.5), R: Pt = [r(lerp(-136, -152, raise)), lerp(-318, -402, raise) + 2 * b], pose = {hands: {l: R, r: [STAND_X - 34, -286] as Pt}, trueHand: {l: {kind: 'open', palm: [lerp(-60, 0, raise), 62], point: lerp(196, 118, raise)}, r: {kind: 'rest', palm: [90, -64]}}} as Partial<LampRigProps>;
  const q = {...p, t, seed: 5, turn, pitch: 0.08, lookX: turn, lookY: 0.12, acting: [[-1, 'gentle']] as never, ...pose, shadow: false, life: {groundShadow: false}, ...(speak ? {says: SAYS} : {})} as Partial<LampRigProps> & PP;
  return <g><ellipse cx={p.x} cy={p.y + 3} rx={125 * p.scale} ry={18 * p.scale} fill="#2A1A0C" opacity={0.4} /><Chrysostom {...(q as unknown as React.ComponentProps<typeof Chrysostom>)} layer="body" /><g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${(p.scale * FIT).toFixed(4)})`}><BookStand x={STAND_X} /></g><Chrysostom {...(q as unknown as React.ComponentProps<typeof Chrysostom>)} layer="arms" /></g>;
};
const Shot23: React.FC<{t: number}> = ({t}) => {
  const u = ease((t - CUT[23]) / (shotEnd(23) - CUT[23])), a: Cam3 = {pos: [1.5796 - 1.35, 1.3, 3.5], target: [0.02, 1.38, -4.33], fov: 38}, z: Cam3 = {pos: [0.12, 1.31, 3.15], target: [0.02, 1.4, -4.33], fov: 38};
  const mix3 = (p: V3, q: V3): V3 => [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)], cam: Cam3 = {pos: mix3(a.pos, z.pos), target: mix3(a.target, z.target), fov: 38};
  const plan = lightPlan3({cam, key: CHURCH.keyDir, kind: 'lowSun', t}), lit = (pos: V3, el: React.ReactNode, dim = 0.2) => <LampStandStyle27><Lit plan={plan} at={at3(cam, pos)} shadow={false} dim={dim} edge={2}>{el}</Lit></LampStandStyle27>;
  const still = sm(CUT[23] + 0.5, CUT[23] + 1.25, t);
  const chars: Char3[] = [{id: 'john', pos: PREACHER, noShadow: true, render: (p) => lit(PREACHER, preacher(t, p, -0.08, still, false), 0)},
    ...HEARERS.map((h): Char3 => { const pos: V3 = [h.pos[0], 0, h.pos[1]]; return {id: h.id, pos, render: (p) => lit(pos, <g style={{filter: `brightness(${lerp(0.72, 0.94, c01(-h.pos[1] / 3)).toFixed(3)})`}}>
      {h.id === 'h4' && <LampStandStyle27><BackPerson who={CHILD} x={p.x - 118 * p.scale} y={p.y - (200 + 50 * sm(CUT[23] + 0.6, CUT[23] + 1.5, t)) * p.scale} scale={p.scale * 0.9} t={t} seed={17} hands={{l: [-60, -250], r: [60, -250]}} armsBehind={{l: true, r: true}} shadow={false} /></LampStandStyle27>}
      <BackPerson who={h.c} {...p} t={t} seed={h.seed} tilt={(h.pos[0] > 0 ? -3 : 3) + 2 * (1 - still) * Math.sin(t * 2 + h.seed)} shadow={false} hands={h.id === 'h4' ? {l: [-141, -292 - 50 * sm(CUT[23] + 0.6, CUT[23] + 1.5, t)], r: [60, -270]} : {l: [-104, -218], r: [104, -218]}} {...(h.id === 'h4' ? {armsBehind: {r: true}, elbows: {l: [-82, -300 - 32 * sm(CUT[23] + 0.6, CUT[23] + 1.5, t)]}, trueHand: {l: {kind: 'hug', mirror: true, palm: [-90, -66], point: 184}}} as unknown as Partial<LampRigProps> : {})} /></g>)}; })];
  const L = {x: 720, y: 1500, ang: -24, w: 760, n: 4, seed: 6, t, open: 1.1};
  return <Stage t={t} seed="d23" flat cam={cam} preset={CHURCH} set={<Church3 t={t} />} chars={chars} between={<Over><Shafts id="d23a" {...L} k={0.26} color="#FFD58E" /></Over>}
    top={<Label text="JOHN CHRYSOSTOM, ABOUT 390" at={CUT[23] + 0.12} until={shotEnd(23)} x={540} y={312} size={50} anchor="middle" t={t} />} />;
};
const Shot24: React.FC<{t: number}> = ({t}) => {
  const cam: Cam3 = frameAt(0, [0, BEMA + 1.5, -4.4], 2.42, 640, -22, -2, 32, 560), p = place(cam, PREACHER), down = sm(at('Faith alone', CUT[24]) + 0.2, at("isn't", CUT[24]) + 0.35, t);
  const plan = lightPlan3({cam, key: CHURCH.keyDir, kind: 'lowSun', t}), L = {x: 800, y: 1560, ang: -26, w: 700, n: 4, seed: 8, t, open: 1.1};
  return <Stage t={t} seed="d24" flat cam={cam} preset={CHURCH} set={<Church3 t={t} />} chars={[]}
    between={<Over><Shafts id="d24a" {...L} k={0.3} color="#FFD58E" /><LampStandStyle27><Lit plan={plan} at={at3(cam, PREACHER)} shadow={false} dim={0} edge={2}>{preacher(t, p, 0.3, 1 - down, true)}</Lit></LampStandStyle27></Over>} />;
};

/** shots 15, 16, 23, 24 and 26 at the video's own second `t`; nothing outside them */
export const FaithShotsD: React.FC<{t: number}> = ({t}) => {
  const e = 1e-4, is = (n: number) => t >= CUT[n] - e && t < shotEnd(n) - e;
  if (is(15)) return <Shot15 t={t} />;
  if (is(16)) return <Shot16 t={t} />;
  if (is(23)) return <Shot23 t={t} />;
  if (is(24)) return <Shot24 t={t} />;
  if (is(26)) return <HillShot t={t} />;
  return null;
};
