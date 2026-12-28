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
import {Gift, LOAVES, OneLoaf, PalmHand, Shadowed, TakeHand, type TakeProps} from './FaithPalms';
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

/* ============================================================================================================ SHOTS 15 and 16: drawn hands (FaithPalms.tsx), no rig. The reader sees her own two hands */
const Px: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
/** a deep blue-teal dawn, soft and quiet; the warm gold comes only from above (Shafts), on the hands and the gift */
const Dusk: React.FC<{id: string; at: Pt}> = ({id, at: c}) => <Px><defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={c[0]} cy={c[1]} r={1150}><stop offset="0" stopColor="#3C7F92" /><stop offset="0.42" stopColor="#1F5570" /><stop offset="1" stopColor="#0A2236" /></radialGradient><radialGradient id={`${id}s`} gradientUnits="userSpaceOnUse" cx={560} cy={-160} r={820}><stop offset="0" stopColor="#FFD487" stopOpacity={0.9} /><stop offset="0.45" stopColor="#F0B45C" stopOpacity={0.4} /><stop offset="1" stopColor="#E8A850" stopOpacity={0} /></radialGradient></defs><rect width={1080} height={1920} fill={`url(#${id})`} /><rect width={1080} height={1920} fill={`url(#${id}s)`} /></Px>;
const GOLD = '#FFC66A', DAWN = '#0A2236';
/** THE GIFT, one action through shots 15 and 16: the palms are open and empty; the tied bundle comes down in the light; it lies in them; on "God's gift" the cord slips and the cloth falls open:
    bread. Then the same hands hold the same cloth out, and three others each take a loaf. Seconds of the video (frames for the sound: docs/faith/fix_round_v4.md, helper D) */
export const GIFT_T = {come: CUT[15] + 0.3, land: at('earns', CUT[15]) + 0.1, untie: at("God's", CUT[15]) - 0.12, open: at("God's", CUT[15]) + 0.08, opened: at('gift', CUT[15]) + 0.2, out: CUT[16] + 0.02, held: CUT[16] + 0.95, words15: at('nobody', CUT[15]) + 0.02, words16: at('God made', CUT[16]) - 0.02} as const;
/** those who take a loaf: which loaf, when the hand is in the picture, when it closes, when it is away; who they are */
type Taker = {i: number; from: number; shut: number; away: number; hand: 'r' | 'l'; ang: number; L: number; way: Pt; skin: string; shade: string; sleeve: TakeProps['sleeve']; old?: boolean; uid: string};
export const TAKERS: Taker[] = [
  {i: 4, from: 46.72, shut: 47.27, away: 48.1, hand: 'r', ang: 174, L: 334, way: [640, -96], skin: '#7E5033', shade: '#573420', sleeve: {kind: 'wool', color: '#C08A34'}, uid: 'tkA'},
  {i: 3, from: 47.42, shut: 47.97, away: 48.8, hand: 'l', ang: 7, L: 330, way: [-640, -84], skin: '#E8BE9A', shade: '#C08E6A', sleeve: {kind: 'wool', color: '#8E9FB4'}, old: true, uid: 'tkB'},
  {i: 2, from: 48.14, shut: 48.77, away: 49.9, hand: 'r', ang: 178, L: 244, way: [620, 34], skin: '#B47E55', shade: '#8A5A38', sleeve: {kind: 'knit', color: '#B5483A'}, uid: 'tkC'},
];
const GiftShot: React.FC<{t: number}> = ({t}) => {
  const T = GIFT_T, u = c01((t - T.come) / (T.land - T.come)), dn = 1 - Math.pow(1 - u, 2.1), a = Math.max(0, t - T.land), dip = t > T.land ? 26 * Math.exp(-a * 5) * Math.sin(a * 13) : 0, sag = Math.min(1, a * 12) * Math.exp(-a * 8), br = 3 * Math.sin(t * 1.6), on = t >= T.land ? 1 : 0, near = sm(T.land - 0.3, T.land + 0.12, t);
  const loose = sm(T.untie, T.open, t), open = c01((t - T.open) / (T.opened - T.open + 0.12)), lift = 7 * Math.sin(Math.PI * c01((t - T.open) / 0.5));
  const e = ease((t - T.out) / (T.held - T.out)), taken = TAKERS.map((k) => sm(k.shut, k.shut + 0.4, t)), G: Pt = [540, lerp(884, 806, e) + br + dip - 5 * (taken[0] + taken[1] + taken[2]) - 16 * Math.sin(Math.PI * e)], s = lerp(1, 0.87, e);
  const curl = 0.08 + 0.22 * near + 0.1 * Math.max(0, dip / 14), foot: Pt = [8 * Math.sin(t * 1.3) * (1 - dn), lerp(-1120, 0, dn)], inPic = ([x, y]: Pt): Pt => [G[0] + s * x, G[1] + s * y];
  const L = {x: 540, y: 2150, ang: -7, w: 780, n: 5, seed: 3, t, open: 1.3}, glow = sm(T.open + 0.05, T.opened + 0.2, t), first = t < CUT[16] - 1e-4;
  const hands = TAKERS.map((k): {k: Taker; at: Pt; grip: number; held: boolean} | null => {
    if (t < k.from || t > k.away) return null;
    const home = inPic([LOAVES[k.i].x, LOAVES[k.i].y]), come = ease((t - k.from) / (k.shut - 0.1 - k.from)), go = c01((t - k.shut - 0.06) / (k.away - k.shut - 0.06)), out = go * go * (2.2 - 1.2 * go), up = -34 * Math.sin(Math.PI * Math.min(1, go * 1.25));
    return {k, at: [home[0] + k.way[0] * (1 - come + out), home[1] + k.way[1] * (1 - come + out) - 26 * Math.sin(Math.PI * come) * (come < 1 ? 1 : 0) + up], grip: sm(k.shut - 0.13, k.shut + 0.03, t), held: t >= k.shut + 0.06};
  });
  const gone = LOAVES.map((_, i) => TAKERS.some((k) => k.i === i && t >= k.shut + 0.06));
  return (
    <AbsoluteFill style={{background: DAWN}}>
      <Dusk id="d15bg" at={[540, 640]} />
      <Px><Shafts smooth id="d15a" {...L} color={GOLD} mode="normal" k={0.6 + 0.16 * glow} /></Px>
      <Px>
        <g transform={`translate(${G[0].toFixed(2)} ${G[1].toFixed(2)}) scale(${s.toFixed(4)})`}>
          <PalmHand uid="p15l" hand="l" wrist={[-138, 244]} ang={-89} bend={13} L={560} close={1} curl={curl} t={t} /><PalmHand uid="p15r" hand="r" wrist={[138, 248]} ang={-91} bend={13} L={560} close={1} curl={curl} t={t + 2} />
          <ellipse cx={8} cy={lerp(110, 84, dn)} rx={lerp(230, 236 + 60 * open, dn)} ry={lerp(70, 58 + 46 * open, dn)} fill="#2A1408" opacity={0.5 * dn * dn} style={{filter: `blur(${lerp(30, 13, dn).toFixed(1)}px)`}} />
          {t > T.come && <g transform={`translate(${foot[0].toFixed(2)} ${(foot[1] - lift).toFixed(2)}) rotate(${(3 * Math.sin(t * 1.7) * (1 - dn)).toFixed(2)}) ${on ? `translate(0 96) scale(${(1 + 0.05 * sag).toFixed(4)} ${(1 - 0.07 * sag).toFixed(4)}) translate(0 -96)` : ''}`}><Gift uid="g15" loose={loose} open={open} gone={gone} t={t} /></g>}
        </g>
        {hands.map((h) => h && <g key={h.k.uid}>
          <Shadowed id={`${h.k.uid}sh`} dx={8} dy={24} blur={13} o={0.4 * (h.held ? 1 - sm(h.k.shut + 0.3, h.k.shut + 0.6, t) : h.grip)}><ellipse cx={h.at[0] + (h.k.way[0] > 0 ? 60 : -60)} cy={h.at[1]} rx={130} ry={56} /></Shadowed>
          <TakeHand layer="thumb" {...h.k} at={h.at} grip={h.grip} t={t} />
          {h.held && <g transform={`translate(${h.at[0].toFixed(2)} ${h.at[1].toFixed(2)}) scale(${s.toFixed(4)})`}><OneLoaf i={h.k.i} uid={`${h.k.uid}b`} /></g>}
          <TakeHand layer="hand" {...h.k} at={h.at} grip={h.grip} t={t} />
        </g>)}
      </Px>
      <LampPool id="d15l" at={[540, 780]} r={[940, 980]} dark={0.52} soft={0.44} t={t} warm={0.08 + 0.07 * glow} />
      <Px><Shafts smooth id="d15b" {...L} seed={6} k={0.18} /></Px>
      {/* the words wait until the bundle has gone past them */}
      {(first ? [['A GIFT.', 300, 88, T.words15], ['NOT EARNED.', 388, 88, T.words15], ['EPHESIANS 2:8-9', 466, 52, T.words15 + 0.35]] as const : [['MADE FOR', 300, 88, T.words16], ['GOOD WORKS', 388, 88, T.words16], ['EPHESIANS 2:10', 466, 52, CUT[16] + 0.1]] as const)
        .map(([w, y, size, from]) => t >= from && <Label key={w} text={w} at={from} until={shotEnd(first ? 15 : 16)} x={540} y={y} size={size} anchor="middle" t={t} />)}
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOTS 23, 24: John Chrysostom preaches */
const E = 'imperialChurch' as const;
type Hearer = {id: string; pos: [number, number]; c: Cast; seed: number; hair?: React.ComponentProps<typeof BackPerson>['hair']};
/** the colour of a woman's head covering */
const veiled = (c: Cast, headColor: string): Cast => ({...c, look: {...c.look, headColor}});
export const HEARERS: Hearer[] = [
  {id: 'h1', pos: [-0.74, -0.3], c: who(E, 'm', 47, 523, 'roman'), seed: 2}, {id: 'h3', pos: [-0.82, -1.3], c: who(E, 'f', 34, 511, 'greek'), seed: 1}, {id: 'h4', pos: [0.94, -1.25], c: veiled(who(E, 'f', 31, 541, 'israelite'), '#A8705C'), seed: 4, hair: 'veil'},
  {id: 'h5', pos: [-1.06, -2.2], c: who(E, 'm', 63, 563, 'greek'), seed: 6}, {id: 'h6', pos: [1.16, -2.3], c: who(E, 'm', 24, 571, 'african'), seed: 7},
  {id: 'h8', pos: [-1.3, -3.0], c: who(E, 'm', 55, 583, 'roman'), seed: 8}, {id: 'h9', pos: [-0.97, -3.15], c: who(E, 'm', 36, 593, 'israelite'), seed: 9}, {id: 'h10', pos: [0.86, -3.15], c: who(E, 'f', 52, 557, 'greek'), seed: 5, hair: 'mantle'}, {id: 'h11', pos: [1.36, -3.0], c: who(E, 'm', 44, 613, 'greek'), seed: 11},
];
/** the little girl beside her mother: a grown body drawn small, with a child's bigger head (a rig child's own proportions do not fit the back of a head drawn in FaithHill.tsx) */
const CHILD: Cast = {...who(E, 'f', 4, 621, 'greek'), age: 20, heightK: 0.56};
/** one listener from behind; h4 is a mother with her small daughter close beside her */
export const hearerFig = (h: Hearer, p: PP, t: number) => {
  const tilt = (h.pos[0] > 0 ? -2 : 2) + 0.6 * Math.sin(t * 1.1 + h.seed);
  return <g>{h.id === 'h4' && <BackPerson who={CHILD} hair="plaits" headK={1.25} x={p.x - 176 * p.scale} y={p.y + 6 * p.scale} scale={p.scale} t={t} seed={17} hands={{l: [-104, -218], r: [104, -218]}} shadow={false} />}
    <BackPerson who={h.c} hair={h.hair} {...p} t={t} seed={h.seed} tilt={tilt} shadow={false} hands={{l: [-104, -218], r: [104, -218]}} /></g>;
};
const SAYS = makePhonemeMouth(phonesJson as unknown as PhoneTrack, {from: at('Faith alone', CUT[24]) - 0.02, to: endOf('salvation', CUT[24]) + 0.04});
const STAND_X = 134;
/** him, the same in the wide and the close shot: a preacher's open hand. The upper arm a little away from the body, the elbow bent, the forearm up 35 degrees toward the people, the hand straight on
    from the forearm, palm up, thumb on the upper side. The other hand lies flat on the open book, fingers forward, thumb toward his body */
export const preacher = (t: number, p: PP, turn: number, speak: boolean) => {
  const th = Math.sin(t * 0.35 + 5 * 1.7) * 0.7 * (Math.PI / 180), lay: Pt = [STAND_X - 30, -298], held: Pt = [lay[0] * Math.cos(th) + lay[1] * Math.sin(th), lay[1] * Math.cos(th) - lay[0] * Math.sin(th)], b = Math.sin(t * 1.5), b2 = Math.sin(t * 0.9 + 1), R: Pt = [-184 + 1.5 * b2, -362 + 2.4 * b], pose = {hands: {l: R, r: held}, elbows: {l: [-104, -302] as Pt}, trueHand: {l: {kind: 'open', palm: [-90, 40], point: 215}, r: {kind: 'rest', palm: [90, -58], point: 62}}} as Partial<LampRigProps>;
  // (`held`: he sways a very little; the hand on the book stays where it lies)
  // still: false = the rig sways with the same clock as his drawn face (FaithCast.Chrysostom), so the two never part
  const q = {...p, t, seed: 5, turn, pitch: 0.08, lookX: turn, lookY: 0.12, acting: [[-1, 'gentle']] as never, ...pose, shadow: false, life: {groundShadow: false, still: false}, ...(speak ? {says: SAYS} : {})} as Partial<LampRigProps> & PP;
  const el = q as unknown as React.ComponentProps<typeof Chrysostom>, to = `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${(p.scale * FIT).toFixed(4)})`, id = `jhn${Math.round(p.scale * 1000)}`;
  // the whole figure (his shoulders joined), the stand, then once more only the forearm and the hand that lie over the stand
  return <g><ellipse cx={p.x} cy={p.y + 3} rx={125 * p.scale} ry={18 * p.scale} fill="#2A1A0C" opacity={0.4} /><Chrysostom {...el} /><g transform={to}><BookStand x={STAND_X} /></g>
    <defs><clipPath id={id}><path transform={to} d="M 52 -350 H 260 V -200 H 52 Z" /></clipPath></defs><g clipPath={`url(#${id})`}><Chrysostom {...el} layer="arms" /></g></g>;
};
const Shot23: React.FC<{t: number}> = ({t}) => {
  const u = ease((t - CUT[23]) / (shotEnd(23) - CUT[23])), a: Cam3 = {pos: [1.5796 - 1.35, 1.3, 3.5], target: [0.02, 1.38, -4.33], fov: 38}, z: Cam3 = {pos: [0.12, 1.31, 3.15], target: [0.02, 1.4, -4.33], fov: 38};
  const mix3 = (p: V3, q: V3): V3 => [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)], cam: Cam3 = {pos: mix3(a.pos, z.pos), target: mix3(a.target, z.target), fov: 38};
  const plan = lightPlan3({cam, key: CHURCH.keyDir, kind: 'lowSun', t}), lit = (pos: V3, el: React.ReactNode, dim = 0.2) => <LampStandStyle27><Lit plan={plan} at={at3(cam, pos)} shadow={false} dim={dim} edge={2}>{el}</Lit></LampStandStyle27>;
  const chars: Char3[] = [{id: 'john', pos: PREACHER, noShadow: true, render: (p) => lit(PREACHER, preacher(t, p, -0.08, false), 0)},
    ...HEARERS.map((h): Char3 => { const pos: V3 = [h.pos[0], 0, h.pos[1]]; return {id: h.id, pos, render: (p) => lit(pos, <g style={{filter: `brightness(${lerp(0.72, 0.94, c01(-h.pos[1] / 3)).toFixed(3)})`}}>
      {hearerFig(h, p, t)}</g>)}; })];
  const L = {x: 720, y: 1500, ang: -24, w: 760, n: 4, seed: 6, t, open: 1.1};
  return <Stage t={t} seed="d23" flat cam={cam} preset={CHURCH} set={<Church3 t={t} />} chars={chars} between={<Over><Shafts id="d23a" {...L} k={0.26} color="#FFD58E" /></Over>}
    top={<Label text="JOHN CHRYSOSTOM, ABOUT 390" at={CUT[23] + 0.12} until={shotEnd(23)} x={540} y={312} size={50} anchor="middle" t={t} />} />;
};
const Shot24: React.FC<{t: number}> = ({t}) => {
  const cam: Cam3 = frameAt(0, [0, BEMA + 1.5, -4.4], 2.64, 540, -22, -2, 32, 560), p = place(cam, PREACHER);
  const plan = lightPlan3({cam, key: CHURCH.keyDir, kind: 'lowSun', t}), L = {x: 800, y: 1560, ang: -26, w: 700, n: 4, seed: 8, t, open: 1.1};
  return <Stage t={t} seed="d24" flat cam={cam} preset={CHURCH} set={<Church3 t={t} />} chars={[]}
    between={<Over><Shafts id="d24a" {...L} k={0.3} color="#FFD58E" /><LampStandStyle27><Lit plan={plan} at={at3(cam, PREACHER)} shadow={false} dim={0} edge={2}>{preacher(t, p, 0.3, true)}</Lit></LampStandStyle27></Over>} />;
};

/** shots 15, 16, 23, 24 and 26 at the video's own second `t`; nothing outside them */
export const FaithShotsD: React.FC<{t: number}> = ({t}) => {
  const e = 1e-4, is = (n: number) => t >= CUT[n] - e && t < shotEnd(n) - e;
  if (is(15) || is(16)) return <GiftShot t={t} />;
  if (is(23)) return <Shot23 t={t} />;
  if (is(24)) return <Shot24 t={t} />;
  if (is(26)) return <HillShot t={t} />;
  return null;
};
