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
import {CHRYSOSTOM_PRIEST, Chrysostom} from './FaithCast';
import {BEMA, BookStand, CHURCH, Church3, PREACHER} from './FaithChurch';
import {BackPerson, FIT, HillShot, Shafts, who, type Cast} from './FaithHill';
import {Gift, LOAVES, OneLoaf, PalmHand, Shadowed, TakeHand, type TakeProps} from './FaithPalms';
import {INK, LampPool, TableTop, c01, ease, lerp, sm, type Pt} from './FaithPaper';
import phonesJson from './faith_phones_D.json';
import {CUT, at, endOf, shotEnd} from './faithTimes';
import {useV2, useV2Preacher} from './FaithV2';

type PP = {x: number; y: number; scale: number};
/** two short lines as ONE thing to read (who, then where or when), in the look of the labels */
const Two: React.FC<{a: string; b: string; y: number; size?: number}> = ({a, b, y, size = 46}) => (
  <div style={{position: 'absolute', left: 90, width: 900, top: y, textAlign: 'center'}}><span data-txt="label" data-cap="0.7" style={{fontFamily: 'Montserrat, sans-serif', fontWeight: 800, fontSize: size, lineHeight: 1.22, letterSpacing: 1, color: '#FFF3D2', WebkitTextStroke: '9px #141110', paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{a}<br />{b}</span></div>
);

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
/** THE READER'S OWN TABLE under her hands, out of focus: the same boards as in shots 1 to 5 and 17, dark and cool round the edges, and the light of her window lying on it (two rows of panes, slanting) */
const TableBack: React.FC<{id: string; k: number}> = ({id, k}) => {
  const pane = (i: number, j: number) => { const p = (u: number, v: number): Pt => [150 + 640 * u + 190 * v, 470 + 830 * v - 40 * u], u0 = i / 2 + 0.035, u1 = (i + 1) / 2 - 0.035, v0 = j / 3 + 0.025, v1 = (j + 1) / 3 - 0.025; return `M ${[p(u0, v0), p(u1, v0), p(u1, v1), p(u0, v1)].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')} Z`; };
  return <AbsoluteFill style={{overflow: 'hidden', background: '#2C1B10'}}>
    <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, filter: 'blur(5px)'}}><div style={{position: 'absolute', left: -150, top: -80, transformOrigin: '0 0', transform: 'scale(0.23)'}}><TableTop x={0} y={0} w={6200} h={9200} seed={4} /></div></div>
    <Px><defs><radialGradient id={id} gradientUnits="userSpaceOnUse" cx={540} cy={800} r={1150}><stop offset="0" stopColor="#20405A" stopOpacity={0.1} /><stop offset="0.5" stopColor="#1B3A54" stopOpacity={0.5} /><stop offset="1" stopColor="#0B2136" stopOpacity={0.86} /></radialGradient><filter id={`${id}w`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={13} /></filter></defs>
      <rect width={1080} height={1920} fill={`url(#${id})`} />
      <path d={[0, 1].flatMap((i) => [0, 1, 2].map((j) => pane(i, j))).join(' ')} fill="#FFD890" opacity={0.5 + 0.12 * k} filter={`url(#${id}w)`} /></Px>
  </AbsoluteFill>;
};
const GOLD = '#FFC66A', DAWN = '#0A2236';
/** THE GIFT, one action through shots 15 and 16: the palms are open and empty; the tied bundle comes down in the light; it lies in them; on "God's gift" the cord slips and the cloth falls open:
    bread. Then the same hands hold the same cloth out, and three others each take a loaf. Seconds of the video (frames for the sound: docs/faith/fix_round_v4.md, helper D) */
export const GIFT_T = {come: CUT[15] + 0.3, land: at('earns', CUT[15]) + 0.1, untie: at("God's", CUT[15]) - 0.12, open: at("God's", CUT[15]) + 0.08, opened: at('gift', CUT[15]) + 0.2, out: CUT[16] + 0.02, held: CUT[16] + 0.95, words15: at('nobody', CUT[15]) + 0.02, words16: at('God made', CUT[16]) - 0.02} as const;
/** those who take a loaf: which loaf, when the hand is in the picture, when it closes, when it is away; who they are */
type Taker = {i: number; from: number; shut: number; away: number; hand: 'r' | 'l'; ang: number; L: number; way: Pt; skin: string; shade: string; sleeve: TakeProps['sleeve']; old?: boolean; uid: string};
export const TAKERS: Taker[] = [
  {i: 4, from: at('line', CUT[16]) + 0.09, shut: at('says', CUT[16]) - 0.06, away: at('made', CUT[16]) + 0.11, hand: 'r', ang: 174, L: 306, way: [640, -96], skin: '#7E5033', shade: '#573420', sleeve: {kind: 'wool', color: '#C08A34'}, uid: 'tkA'},
  {i: 3, from: at('says', CUT[16]) + 0.09, shut: at('made', CUT[16]) - 0.02, away: at('good', CUT[16]) + 0.17, hand: 'l', ang: 7, L: 302, way: [-640, -84], skin: '#E8BE9A', shade: '#C08E6A', sleeve: {kind: 'wool', color: '#8E9FB4'}, old: true, uid: 'tkB'},
  {i: 2, from: at('made', CUT[16]) + 0.15, shut: at('good', CUT[16]) + 0.14, away: shotEnd(16) + 0.27, hand: 'r', ang: 178, L: 244, way: [620, 34], skin: '#B47E55', shade: '#8A5A38', sleeve: {kind: 'knit', color: '#B5483A'}, uid: 'tkC'},
];
const GiftShot: React.FC<{t: number}> = ({t}) => {
  const v2 = useV2();
  const T = GIFT_T, u = c01((t - T.come) / (T.land - T.come)), dn = 1 - Math.pow(1 - u, 2.1), a = Math.max(0, t - T.land), dip = t > T.land ? 26 * Math.exp(-a * 5) * Math.sin(a * 13) : 0, sag = Math.min(1, a * 12) * Math.exp(-a * 8), br = 3 * Math.sin(t * 1.6), on = t >= T.land ? 1 : 0, near = sm(T.land - 0.3, T.land + 0.12, t);
  const loose = sm(T.untie, T.open, t), open = c01((t - T.open) / (T.opened - T.open + 0.12)), lift = 7 * Math.sin(Math.PI * c01((t - T.open) / 0.5));
  const e = ease((t - T.out) / (T.held - T.out)), taken = TAKERS.map((k) => sm(k.shut, k.shut + 0.4, t)), G: Pt = [540, lerp(884, 806, e) + br + dip - 5 * (taken[0] + taken[1] + taken[2]) - 16 * Math.sin(Math.PI * e)], s = lerp(1, 0.87, e);
  // the hands wait open; as it lands the fingers curl up behind it and the thumbs come in over its lower sides, they give under the weight and come back; when the cloth falls open they open a little
  const cup = sm(T.land - 0.12, T.land + 0.22, t), let1 = sm(T.open + 0.05, T.opened, t), curl = 0.1 + 0.62 * cup - 0.36 * let1 + 0.1 * Math.max(0, dip / 14) + 0.06 * Math.sin(t * 1.3), thumb = (a0: number, a1: number, a2: number) => lerp(lerp(a0, a1, cup), a2, let1), HL = {uid: 'p15l', hand: 'l', wrist: [-146, 246 + 0.25 * dip] as Pt, ang: -84, bend: 8, L: 560, close: 1, curl, thumb: thumb(-34, 9, -37), t} as const, HR = {uid: 'p15r', hand: 'r', wrist: [152, 274 + 0.4 * dip] as Pt, ang: -98, bend: 6, L: 560, close: 0.8, curl: curl * 0.86 + 0.04, thumb: thumb(-28, 5, -33), t: t + 2} as const, foot: Pt = [8 * Math.sin(t * 1.3) * (1 - dn), lerp(-1120, 0, dn)], inPic = ([x, y]: Pt): Pt => [G[0] + s * x, G[1] + s * y];
  const L = {x: 540, y: 2150, ang: -7, w: 780, n: 5, seed: 3, t, open: 1.3}, glow = sm(T.open + 0.05, T.opened + 0.2, t), first = t < CUT[16] - 1e-4;
  const hands = TAKERS.map((k): {k: Taker; at: Pt; grip: number; held: boolean} | null => {
    if (t < k.from || t > k.away) return null;
    const home = inPic([LOAVES[k.i].x, LOAVES[k.i].y]), come = ease((t - k.from) / (k.shut - 0.1 - k.from)), go = c01((t - k.shut - 0.06) / (k.away - k.shut - 0.06)), out = go * go * (2.2 - 1.2 * go), up = -34 * Math.sin(Math.PI * Math.min(1, go * 1.25));
    return {k, at: [home[0] + k.way[0] * (1 - come + out), home[1] + k.way[1] * (1 - come + out) - 26 * Math.sin(Math.PI * come) * (come < 1 ? 1 : 0) + up], grip: sm(k.shut - 0.13, k.shut + 0.03, t), held: t >= k.shut + 0.06};
  });
  const gone = LOAVES.map((_, i) => TAKERS.some((k) => k.i === i && t >= k.shut + 0.06));
  return (
    <AbsoluteFill style={{background: DAWN}}>
      <TableBack id="d15bg" k={glow} />
      <Px><Shafts smooth id="d15a" {...L} color={GOLD} mode="normal" k={0.26 + 0.1 * glow} /></Px>
      <Px>
        <g transform={`translate(${G[0].toFixed(2)} ${G[1].toFixed(2)}) scale(${s.toFixed(4)})`}>
          <PalmHand {...HL} /><PalmHand {...HR} />
          <ellipse cx={8} cy={lerp(110, 84, dn)} rx={lerp(230, 172 + 10 * open, dn)} ry={lerp(70, 50 + 40 * open, dn)} fill="#2A1408" opacity={0.5 * dn * dn} style={{filter: `blur(${lerp(30, 13, dn).toFixed(1)}px)`}} />
          {t > T.come && <g transform={`translate(${foot[0].toFixed(2)} ${(foot[1] - lift).toFixed(2)}) rotate(${(3 * Math.sin(t * 1.7) * (1 - dn)).toFixed(2)}) ${on ? `translate(0 96) scale(${(1 + 0.05 * sag).toFixed(4)} ${(1 - 0.07 * sag).toFixed(4)}) translate(0 -96)` : ''}`}><Gift uid="g15" loose={loose} open={open} gone={gone} t={t} /></g>}
          {/* both thumbs lie in front of it, with their own soft shade on the cloth */}
          {cup > 0.02 && <g opacity={1}><Shadowed id="p15ts" dx={7} dy={9} blur={9} o={0.42 * cup}><PalmHand {...HL} layer="shade" /><PalmHand {...HR} layer="shade" /></Shadowed><PalmHand {...HL} layer="thumb" /><PalmHand {...HR} layer="thumb" /></g>}
        </g>
        {hands.map((h) => h && <g key={h.k.uid}>
          <Shadowed id={`${h.k.uid}sh`} dx={8} dy={24} blur={13} o={0.4 * (h.held ? 1 - sm(h.k.shut + 0.3, h.k.shut + 0.6, t) : h.grip)}><ellipse cx={h.at[0] + (h.k.way[0] > 0 ? 60 : -60)} cy={h.at[1]} rx={130} ry={56} /></Shadowed>
          <TakeHand layer="thumb" {...h.k} at={h.at} grip={h.grip} t={t} />
          {h.held && <g transform={`translate(${h.at[0].toFixed(2)} ${h.at[1].toFixed(2)}) scale(${s.toFixed(4)})`}><OneLoaf i={h.k.i} uid={`${h.k.uid}b`} /></g>}
          <TakeHand layer="hand" {...h.k} at={h.at} grip={h.grip} t={t} />
        </g>)}
      </Px>
      <LampPool id="d15l" at={[540, 780]} r={[960, 1000]} dark={0.42} soft={0.44} t={t} warm={0.08 + 0.07 * glow} />
      <Px><Shafts smooth id="d15b" {...L} seed={6} k={0.18} /></Px>
      {/* the words wait until the bundle has gone past them */}
      {(first ? [['A GIFT. NOT EARNED.', 458, 64, T.words15]] as const : [['MADE FOR GOOD WORKS', 458, 64, T.words16]] as const)
        .map(([w, y, size, from]) => !v2 && t >= from && <Label key={w} text={w} at={from} until={shotEnd(first ? 15 : 16)} x={540} y={y} size={size} anchor="middle" t={t} />)}
      {/* whose line, and where: strangers heard "his very next line" as the next line of Romans (clarity round 2, 2026-12-28) */ v2 ? null : first ? t >= T.words15 && <Two a="PAUL, IN ANOTHER LETTER:" b="EPHESIANS 2:8-9" y={276} /> : t >= CUT[16] + 0.1 && <Two a="THE NEXT LINE OF THAT LETTER:" b="EPHESIANS 2:10" y={276} size={44} />}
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
/** listeners who move a little while he speaks: from when, how far the head leans (degrees), how far the weight goes over (rig units) */
const SHIFTS: Record<string, [number, number, number]> = {h4: [at('John Chrysostom', CUT[23]) + 0.1, -6, -7], h3: [at('390', CUT[23]) + 0.1, 5, 8], h9: [at('preached', CUT[23]) - 0.1, -5, 9], h6: [at('Chrysostom', CUT[23]) + 0.3, 5, -10]};
/** one listener from behind; h4 is a mother with her small daughter close beside her */
export const hearerFig = (h: Hearer, p: PP, t: number) => {
  const sh = SHIFTS[h.id], g = sh ? sm(sh[0], sh[0] + 0.8, t) : 0, tilt = (h.pos[0] > 0 ? -2 : 2) + 0.6 * Math.sin(t * 1.1 + h.seed) + (sh ? sh[1] * g : 0), dx = sh ? sh[2] * g * p.scale : 0;
  return <g>{h.id === 'h4' && <BackPerson who={CHILD} hair="plaits" headK={1.25} x={p.x - 176 * p.scale} y={p.y + 6 * p.scale} scale={p.scale} t={t} seed={17} hands={{l: [-104, -218], r: [104, -218]}} shadow={false} />}
    <BackPerson who={h.c} hair={h.hair} {...p} x={p.x + dx} t={t} seed={h.seed} tilt={tilt} shadow={false} hands={{l: [-104, -218], r: [104, -218]}} /></g>;
};
/** his own words only */
const SAYS = makePhonemeMouth(phonesJson as unknown as PhoneTrack, {from: at('Faith alone', CUT[24]) - 0.02, to: endOf('salvation', CUT[24]) + 0.04, holy: true});
const STAND_X = 134;
/** THE PREACHER'S ACTING, through shots 23 and 24 (0 = the hand rests on his breast, 1 = the open hand held out): it opens to the people on his name, stays open for "Faith alone", and on
    "isn't sufficient" it comes back to his breast. `head`: a small slow turn over the people */
const J = {open: [at('John Chrysostom', CUT[23]) - 0.1, at('John Chrysostom', CUT[23]) + 0.75], back: [at("isn't sufficient", CUT[24]) - 0.12, at('salvation', CUT[24]) - 0.06]} as const;
const handOut = (t: number) => sm(J.open[0], J.open[1], t) - sm(J.back[0], J.back[1], t);
const headAt = (t: number) => t < CUT[24] - 1e-4 ? lerp(-0.26, 0.16, sm(CUT[23] + 0.35, at('Chrysostom', CUT[23]) + 0.5, t)) : lerp(0.3, 0.02, sm(at("isn't", CUT[24]) - 0.05, at('sufficient', CUT[24]) + 0.45, t));
/** the point (x, y) of his head group, for what is laid over his face here (FaithCast.Chrysostom: the same numbers) */
const headX = (x: number, turn: number, slide = 66) => x + turn * slide * (1 - Math.min(1, (x / 92) ** 2));
/** level brows low over calm lids: they cover the high arched ones of the first drawing. Skin and shade are his own two colours */
const GraveBrow: React.FC<{turn: number}> = ({turn}) => {
  const L = CHRYSOSTOM_PRIEST, side = c01(turn / 0.3), xr = lerp(59, 53, side), E = (x: number) => headX(x, turn).toFixed(1), edge = (y: number) => 47 + 15.3 * Math.pow(c01((y + 722) / 95), 0.62);
  const shaded = (y0: number, y1: number) => `M ${edge(y0).toFixed(1)} ${y0} L ${edge(y1).toFixed(1)} ${y1} L ${Math.max(edge(y1), headX(xr, turn) + 1).toFixed(1)} ${y1} L ${Math.max(edge(y0), headX(xr, turn) + 1).toFixed(1)} ${y0} Z`;
  return <g strokeLinejoin="round" strokeLinecap="round">
    <defs><filter id="grvB" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation={1.3} /></filter></defs>
    <g filter="url(#grvB)"><path d={`M ${E(-59)} -675 H ${E(xr)} V -646 H ${E(-59)} Z M ${E(-59)} -638 H ${E(xr)} V -611.5 H ${E(-59)} Z`} fill={L.skin} /><path d={`${shaded(-675, -646)} ${shaded(-638, -611.5)}`} fill={L.skinShade} /></g>
    {[-52, -12, 9, lerp(52, 42, side)].map((x) => <circle key={x} cx={E(x)} cy={-613} r={5.6} fill={L.skin} />)}
    {[-1, 1].map((g) => <g key={g}><path d={`M ${E(g * 19)} -610.4 Q ${E(g * 30)} -613.4 ${E(g * 43)} -609.6`} fill="none" stroke="#2B1A12" strokeWidth={3.4} />
      <path d={`M ${E(g * 9)} -632 C ${E(g * 20)} -635, ${E(g * 38)} -635, ${E(g * 52)} -626 C ${E(g * 40)} -628, ${E(g * 24)} -627.5, ${E(g * 10)} -624.5 C ${E(g * 7)} -625, ${E(g * 6.5)} -630, ${E(g * 9)} -632 Z`} fill="#43332A" stroke="#43332A" strokeWidth={1.6} /></g>)}
  </g>;
};
/** his mouth: a quiet closed line; on his own words the lips part, always wider than high (never a round hole). It lies over the rig's small mouth */
const GraveMouth: React.FC<{turn: number; jaw: number; round: number; /** version 2: the lips widen on E and S sounds, narrow on O and W, and meet on M, B and P */ spread?: number; press?: number}> = ({turn, jaw, round, spread, press}) => {
  const v2 = spread !== undefined, x = headX(3, turn, 52), w = v2 ? 16 + 3 * spread! - 6 * round : 17 - 3 * round, h = v2 ? 10.5 * Math.min(1, jaw / 0.34) * (1 - 0.9 * Math.min(1, press ?? 0)) : 9 * Math.min(1, jaw / 0.42), y = -516, L = CHRYSOSTOM_PRIEST;
  return <g strokeLinecap="round" strokeLinejoin="round"><ellipse cx={x} cy={-513} rx={26} ry={15} fill={L.skin} />
    <path d={`M ${x - 9} ${y + 8 + h} Q ${x} ${y + 11.5 + h} ${x + 9} ${y + 8 + h}`} fill="none" stroke={L.skinShade} strokeWidth={3.6} opacity={0.8} />
    <path d={`M ${x - w} ${y + 0.6} Q ${x - w * 0.4} ${y - 1.8} ${x} ${y - 0.4} Q ${x + w * 0.4} ${y - 1.8} ${x + w} ${y + 0.6} Q ${x} ${y + 0.6 + 2 * h} ${x - w} ${y + 0.6} Z`} fill="#3A1712" stroke="#2B1A12" strokeWidth={3.4} /></g>;
};
/** HIS CLOAK: a plain brown travelling cloak (the paenula of the 300s) over BOTH shoulders. `Breast` goes under his arms, `Capes` over them: its edge falls across each upper arm and the white
    sleeve comes out from under it. In the rig's own units, feet at 0,0. `up` 0..1: how far his right arm is held out (the edge rides on that arm) */
const CLOAK = CHRYSOSTOM_PRIEST.himation as string, CLOAK_DK = '#43362E', CLOAK_HI = '#6E5B4E';
const Breast: React.FC = () => <g strokeLinejoin="round" strokeLinecap="round">
  <path d="M -60 -426 L 62 -426 L 84 -330 L 70 -274 L 30 -270 L -66 -286 L -84 -330 Z" fill={CLOAK} />
  <path d="M -58 -392 Q -34 -346 2 -338 M 66 -392 Q 48 -344 14 -334 M -70 -350 Q -36 -306 4 -300 M 76 -346 Q 50 -304 14 -298" fill="none" stroke={CLOAK_DK} strokeWidth={5} opacity={0.75} />
</g>;
/** the white tunic at his neck, in the round opening of the cloak (drawn round the beard) */
const Collar: React.FC = () => <g strokeLinejoin="round" strokeLinecap="round"><path d="M -46 -430 Q -34 -384 8 -379 Q 48 -384 58 -430 L 40 -442 L -34 -442 Z" fill={CHRYSOSTOM_PRIEST.robe} /><path d="M -42 -414 Q -28 -392 8 -388 Q 42 -392 52 -414 L 54 -430 L 40 -442 L -34 -442 L -46 -430 Z" fill={CHRYSOSTOM_PRIEST.robeShade} opacity={0.8} />
  <path d="M -47 -429 Q -34 -384 8 -379 Q 48 -384 59 -429" fill="none" stroke={INK} strokeWidth={5.5} /></g>;
const Capes: React.FC<{up: number}> = ({up}) => {
  const l = `M -48 -430 C -66 -436, -92 -436, -104 -418 C -114 -400, ${lerp(-118, -121, up)} -376, ${lerp(-125, -126, up)} ${lerp(-350, -354, up)}`, le = `Q -98 ${lerp(-334, -332, up)} -66 -338`, r = 'M 58 -430 C 74 -436, 98 -434, 108 -414 C 116 -398, 120 -382, 123 -364', re = 'Q 102 -347 68 -350';
  return <g strokeLinejoin="round" strokeLinecap="round">
    <path d={`${l} ${le} C -40 -350, -30 -370, -34 -392 L -48 -430 Z`} fill={CLOAK} /><path d={`${r} ${re} C 44 -360, 36 -376, 40 -392 L 58 -430 Z`} fill={CLOAK} />
    <path d="M -86 -424 C -94 -400, -98 -374, -100 -346 M -66 -420 C -74 -396, -78 -370, -78 -346" fill="none" stroke={CLOAK_DK} strokeWidth={4.5} opacity={0.6} /><path d="M 82 -422 C 92 -400, 96 -382, 99 -364 M 66 -418 C 74 -398, 77 -380, 79 -360" fill="none" stroke={CLOAK_DK} strokeWidth={4.5} opacity={0.6} />
    <path d="M -96 -416 C -104 -398, -110 -376, -113 -354" fill="none" stroke={CLOAK_HI} strokeWidth={5} opacity={0.55} />
    <path d={`${l} ${le} M 123 -364 ${re}`} fill="none" stroke={INK} strokeWidth={7} /><path d={r} fill="none" stroke={INK} strokeWidth={7} />
  </g>;
};
/** him, the same in the wide and the close shot: a preacher's open hand (the elbow bent, the forearm up toward the people, palm up, the thumb on the upper side) that later comes to his breast.
    The other hand lies flat on the open book, fingers forward, thumb toward his body */
export const preacher = (t: number, p: PP, turn: number, speak: boolean, /** version 2: his mouth from the new recording (null = closed) */ over?: {says: unknown | null}) => {
  const SAY = (over ? over.says : speak ? SAYS : null) as typeof SAYS | null;
  const sway = Math.sin(t * 0.35 + 5 * 1.7) * 0.7, th = sway * (Math.PI / 180), lay: Pt = [STAND_X - 30, -298], held: Pt = [lay[0] * Math.cos(th) + lay[1] * Math.sin(th), lay[1] * Math.cos(th) - lay[0] * Math.sin(th)], b = Math.sin(t * 1.5), b2 = Math.sin(t * 0.9 + 1), o = handOut(t), mid = Math.sin(Math.PI * o);
  // between the two poses the forearm swings down past his side (never up in front of the shoulder), the elbow a little out
  const El: Pt = [lerp(-112, -104, o) - 12 * mid, lerp(-296, -302, o) - 6 * mid], fa = lerp(-24, 217, o) * (Math.PI / 180), rad = 96 - 10 * mid;
  const R: Pt = [El[0] + rad * Math.cos(fa) + 1.5 * b2 * o, El[1] + rad * Math.sin(fa) + 2.4 * b * o], pose = {hands: {l: R, r: held}, elbows: {l: El}, trueHand: {l: {kind: 'open', palm: [-90, lerp(-62, 40, o)], point: lerp(-18, 215, o)}, r: {kind: 'rest', palm: [90, -58], point: 62}}} as Partial<LampRigProps>;
  // (`held`: he sways a very little; the hand on the book stays where it lies)
  // still: false = the rig sways with the same clock as his drawn face (FaithCast.Chrysostom), so the two never part
  const q = {...p, t, seed: 5, turn, pitch: 0.08, lookX: turn, lookY: 0.12, acting: [[-1, 'gentle']] as never, ...pose, shadow: false, life: {groundShadow: false, still: false}, ...(SAY ? {says: SAY} : {})} as Partial<LampRigProps> & PP;
  const el = q as unknown as React.ComponentProps<typeof Chrysostom>, to = `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${(p.scale * FIT).toFixed(4)})`, id = `jhn${Math.round(p.scale * 1000)}`;
  const base = `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.scale.toFixed(4)}) rotate(${sway.toFixed(3)})`, head = `${base} rotate(${(Math.sin(t * 0.27 + 5 * 2.3) * 1.6 + turn * 3).toFixed(3)} 0 ${(-430 * FIT).toFixed(1)})`, body = `${base} scale(${FIT})`;
  // the whole figure, the breast of the cloak (round the beard), his arms, the stand, once more the forearm and the hand that lie over the stand, then the cloak over both shoulders
  return <g><ellipse cx={p.x} cy={p.y + 3} rx={125 * p.scale} ry={18 * p.scale} fill="#2A1A0C" opacity={0.4} /><Chrysostom {...el} />
    <defs><clipPath id={id}><path transform={to} d="M 52 -350 H 260 V -200 H 52 Z" /></clipPath><clipPath id={`${id}b`}><path transform={head} clipRule="evenodd" d={`M -400 -900 H 400 V 200 H -400 Z M ${headX(-60, turn, 40)} -520 L ${headX(-44, turn, 40)} -478 L ${headX(-24, turn, 40)} -455 L ${headX(-12, turn, 40)} -440 Q ${headX(4, turn, 40)} -432 ${headX(20, turn, 40)} -440 L ${headX(25, turn, 40)} -458 L ${headX(39, turn, 40)} -480 L ${headX(60, turn, 40)} -520 Z`} /></clipPath></defs>
    <g clipPath={`url(#${id}b)`}><g transform={body}><Breast /></g></g><Chrysostom {...el} layer="arms" />
    <g transform={to}><BookStand x={STAND_X} /></g><g clipPath={`url(#${id})`}><Chrysostom {...el} layer="arms" /></g>
    <g transform={body}><Capes up={o} /></g><g clipPath={`url(#${id}b)`}><g transform={body}><Collar /></g></g><g transform={head}><GraveBrow turn={turn} />{(() => { const m = SAY ? SAY.at(t) : null; return <GraveMouth turn={turn} jaw={m ? m.jaw * m.line : 0} round={m ? m.round : 0} {...(over && m ? {spread: m.spread, press: m.press} : {})} />; })()}</g></g>;
};
const Shot23: React.FC<{t: number}> = ({t}) => {
  const v2 = useV2();
  const u = ease((t - CUT[23]) / (shotEnd(23) - CUT[23])), a: Cam3 = {pos: [1.5796 - 1.35, 1.3, 3.5], target: [0.02, 1.38, -4.33], fov: 38}, z: Cam3 = {pos: [0.12, 1.31, 3.15], target: [0.02, 1.4, -4.33], fov: 38};
  const mix3 = (p: V3, q: V3): V3 => [lerp(p[0], q[0], u), lerp(p[1], q[1], u), lerp(p[2], q[2], u)], cam: Cam3 = {pos: mix3(a.pos, z.pos), target: mix3(a.target, z.target), fov: 38};
  const plan = lightPlan3({cam, key: CHURCH.keyDir, kind: 'lowSun', t}), lit = (pos: V3, el: React.ReactNode, dim = 0.2) => <LampStandStyle27><Lit plan={plan} at={at3(cam, pos)} shadow={false} dim={dim} edge={2}>{el}</Lit></LampStandStyle27>;
  const chars: Char3[] = [{id: 'john', pos: PREACHER, noShadow: true, render: (p) => lit(PREACHER, preacher(t, p, headAt(t), false), 0)},
    ...HEARERS.map((h): Char3 => { const pos: V3 = [h.pos[0], 0, h.pos[1]]; return {id: h.id, pos, render: (p) => lit(pos, <g style={{filter: `brightness(${lerp(0.72, 0.94, c01(-h.pos[1] / 3)).toFixed(3)})`}}>
      {hearerFig(h, p, t)}</g>)}; })];
  const L = {x: 720, y: 1500, ang: -24, w: 760, n: 4, seed: 6, t, open: 1.1};
  return <Stage t={t} seed="d23" flat cam={cam} preset={CHURCH} set={<Church3 t={t} />} chars={chars} between={<Over><Shafts id="d23a" {...L} k={0.26} color="#FFD58E" /></Over>}
    top={v2 ? null : <><Label text="JOHN CHRYSOSTOM" at={CUT[23] + 0.12} until={shotEnd(23)} x={540} y={308} size={76} anchor="middle" t={t} />{t >= CUT[23] + 0.12 && <Two a="A FAMOUS EARLY PREACHER" b="1,100 YEARS BEFORE LUTHER" y={368} />}</>} />;
};
const Shot24: React.FC<{t: number}> = ({t}) => {
  const v2 = useV2(), v2p = useV2Preacher();   // version 2: he stands lower in the picture, so his name fits above his head and no word lies on his face; his mouth follows the new recording
  const cam: Cam3 = frameAt(0, [0, BEMA + 1.5, -4.4], 2.64, v2 ? 740 : 540, -22, -2, 32, v2 ? 600 : 560), p = place(cam, PREACHER);
  const plan = lightPlan3({cam, key: CHURCH.keyDir, kind: 'lowSun', t}), L = {x: 800, y: 1560, ang: -26, w: 700, n: 4, seed: 8, t, open: 1.1};
  return <Stage t={t} seed="d24" flat cam={cam} preset={CHURCH} set={<Church3 t={t} />} chars={[]}
    between={<Over><Shafts id="d24a" {...L} k={0.3} color="#FFD58E" /><LampStandStyle27><Lit plan={plan} at={at3(cam, PREACHER)} shadow={false} dim={0} edge={2}>{preacher(t, p, v2p?.turn ?? headAt(t), true, v2p)}</Lit></LampStandStyle27></Over>} />;
};

export {GiftShot, Shot23, Shot24};
/** shots 15, 16, 23, 24 and 26 at the video's own second `t`; nothing outside them */
export const FaithShotsD: React.FC<{t: number}> = ({t}) => {
  const e = 1e-4, is = (n: number) => t >= CUT[n] - e && t < shotEnd(n) - e;
  if (is(15) || is(16)) return <GiftShot t={t} />;
  if (is(23)) return <Shot23 t={t} />;
  if (is(24)) return <Shot24 t={t} />;
  if (is(26)) return <HillShot t={t} />;
  return null;
};
