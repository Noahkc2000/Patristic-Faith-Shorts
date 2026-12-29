/* GROUP C of "faith": the hungry man at the door (James 2:15-16). Shots 18, 19, 20, 21, 22, 27, 29b, 30. The house, the lamp, the table, the
   bread and the rain are in FaithDoor.tsx; the people in FaithCast.tsx. Every time comes from a spoken word. No captions, no sound here.
     18  outside, night, rain: he knocks three times on the shut door
     19  from inside: the door opens and the lamp's light falls on his face; the rain behind him
     20  from INSIDE the warm room: the householder pats his arm, lays his palm on the leaf and pushes it shut ("door"); the leaf itself covers the man's
         face; the lamp and three loaves stand on the table beside the householder
     21  outside, wide: the shut door, a line of light under it; his hand falls from the boards to his chest. JAMES 2:16
     22  an empty dark place, three winged shadows, one shaft of light from above: turned up to it on "believe", cowering on "shudder". JAMES 2:19
     27  the door stands open; on "gave" the loaf goes from the householder's hand into his
     29b (T_SHUT, "behind a shut door isn't alive") the shut door from outside; he sits against the wall beside it
     30  inside, the door shut: the householder sits before untouched bread and does nothing; the lamp gutters and goes out on "doesn't breathe" */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {V3} from '../engine/Stylized3DEnvironment';
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import {CUT, T_SHUT, at, shotEnd} from './faithTimes';
import {useV2} from './FaithV2';
import {FAITH_BODY, HUNGRY, HungryMan} from './FaithCast';
import {INK, h1, lerp, mixHex, type Pt} from './FaithPaper';
import type {Look} from '../characters/Person';
import {DOOR, DoorSpill, DoorStage, Drips, GroundSplash, LOAF_R, Loaf2, PK, Puddle, RainFall, RefLabel, TABLE, TABLE_H, Thumb, UnderDoorLight, aim, clamp01, f1, leafPoint, px, sm, type PP} from './FaithDoor';

import {ASK, Bunch, FIST, FLAT, HANG, HOST, Host, Limb, OVER, OnBody, OnHead, REST, UNDER, WetLocks, arms, asDrawn, breathOf, elbowOf, hang, seen, toArm, tuck, type Arm, type Stand} from './FaithDoorHands';

const W = {
  knock: [at('knocks', 52), at('knocks', 52) + 0.28, at('knocks', 52) + 0.56], cold: at('cold', 53.9), wish: at('wish', 55.5), well: at('well', 55.9), shut: at('shut', 56.5), door: at('door', 57),
  good: at('good', 58), that: at('that', 58.4), enough: at("isn't enough", 59), demons: at('demons', 61), shudder: at('shudder', 63), hungry: at('hungry', 79), gave: at('gave', 80), food: at('food', 81),
  nothing: at('nothing', 88), breathe: at('breathe', 90), body: at('body', 89), doesnt: at("doesn't", 90),
};
const HK = {man: PK * FAITH_BODY.hungry.heightK, host: PK * FAITH_BODY.householder.heightK};
/** a point of the picture in the rig units of a man who stands at `p` */
const loc = (q: Pt, p: PP, hk: number): Pt => [(q[0] - p.x) / (p.scale * hk), (q[1] - p.y) / (p.scale * hk)];
const mixP = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
/** his right fist holds the wet cloak shut over his chest: the back of the hand to us, the thumb on top */
const CLOAK: Arm = {E: [-74, -312], H: [6, -330], roll: 30, pose: FIST};
/** the cloak in that fist, its two edges pulled together */
const bunch = (o: {low?: boolean; inkOut?: boolean; inkIn?: boolean; wide?: boolean; o?: number} = {}) => <Bunch {...o} cloth={mixHex(HUNGRY.himation as string, '#1E1A18', 0.34)} tunic={mixHex(HUNGRY.robeShade as string, '#1E1A18', 0.34)} />;
const rigP = (p: PP) => ({x: p.x, y: p.y, scale: p.scale * PK});
const MAN_AT: V3 = [-0.12, 0, 0.74];
/** the wet clothes of the hungry man (as FaithCast darkens them) */
const wetOf = (c: string) => mixHex(c, '#1E1A18', 0.34), WET: Look = {...HUNGRY, robe: wetOf(HUNGRY.robe), robeShade: wetOf(HUNGRY.robeShade as string)}, CLOAKC = wetOf(HUNGRY.himation as string);
/** the outline of his beard and head from in front, in head units (OnHead); everything above and inside it lies OVER his arm */
const BEARD = 'M -300 -900 L 260 -900 L 260 -430 L 200 -424 L 172 -388 L 156 -354 L 143 -361 L 122 -352 L 100 -333 L 80 -333 L 48 -350 L 20 -361 L -10 -357 L -45 -372 L -62 -390 L -300 -390 Z';
const HAIRC = wetOf(HUNGRY.hair as string), Hair: React.FC<{st: Stand}> = ({st}) => <OnHead p={st} heightK={FAITH_BODY.hungry.heightK} long={1.1}><g transform={st.turned > 0 ? undefined : 'scale(-1 1)'}><WetLocks c={HAIRC} /></g></OnHead>;
/** seen from his other side the rig leaves his near shoulder in the tunic only: the same cloak lies over it here, under the beard and the hair */
const NearCape: React.FC<{id: string; st: Stand}> = ({id, st}) => {
  const hk = FAITH_BODY.hungry.heightK, dk = mixHex(CLOAKC, '#120C08', 0.42), hem = 'M 48 -424 C 70 -432 94 -428 106 -412 C 120 -392 124 -368 126 -338 C 108 -326 84 -326 62 -336 C 44 -345 10 -354 -16 -361';
  return <g><defs><mask id={`${id}n`} maskUnits="userSpaceOnUse" x={-900} y={-900} width={2900} height={3800}><rect x={-900} y={-900} width={2900} height={3800} fill="#fff" />
    <OnHead p={st} heightK={hk} long={1.1}><path d="M -260 -900 L -260 -430 L -200 -424 L -172 -388 L -156 -354 L -143 -361 L -122 -352 L -100 -333 L -80 -333 L -50 -352 L -24 -374 L 4 -392 L 34 -412 L 62 -436 L 92 -480 L 92 -900 Z" fill="#000" /></OnHead></mask></defs>
    <g mask={`url(#${id}n)`}><OnBody p={st} heightK={hk}><g strokeLinejoin="round" strokeLinecap="round" fill="none"><path d={`${hem} L 3 -424 Z`} fill={CLOAKC} />
      <path d={hem} stroke={INK} strokeWidth={7.5} /><path d="M 88 -408 C 96 -390 100 -370 98 -350 M 66 -404 C 66 -388 62 -374 56 -358 M 34 -398 C 32 -386 26 -376 18 -368" stroke={dk} strokeWidth={4.5} /></g></OnBody></g></g>;
};
/** THE HUNGRY MAN IN THREE QUARTERS (`deg` + faces the picture's right, - left). His FAR arm is one bent arm that comes out from under the cloak on his shoulder (Limb);
 *  the near arm, the fist and the head are laid over it again, cut to their own outline, so nothing grows out of the beard. `near`, `far` as they LOOK on him (OnBody units). */
type ManProps = Omit<React.ComponentProps<typeof HungryMan>, 'hold'> & {t: number; seed: number; acting: [number, string, number?][]};
const Man: React.FC<{id: string; p: PP; t: number; deg: number; near: Arm; far: Arm; acting: [number, string, number?][]; pitch?: number; hold?: React.ReactNode; farOver?: React.ReactNode; wet?: number; bare?: boolean; /** version 2: the cover that lays the near arm over the far one follows the sleeve and the fist closely, so no strip of robe is laid over the far hand */ tight?: boolean}> = ({id, p, t, deg, near, far, acting, pitch, hold, wet = 1, bare, tight}) => {
  const sf: 1 | -1 = deg > 0 ? 1 : -1, sn: 1 | -1 = deg > 0 ? -1 : 1, st: Stand = {...rigP(p), t, seed: 5, turned: deg, acting}, d = asDrawn(deg, sn, near), Sf: Pt = [sf * 94 * Math.cos(deg * Math.PI / 180), -405], hk = FAITH_BODY.hungry.heightK;
  const A = deg > 0 ? arms(near, tuck(1)) : arms(tuck(-1), near), H = deg > 0 ? {l: hold} : {r: hold}, props = {...rigP(p), t, seed: 5, wet, turned: deg, pitch, acting: acting as never, alive: 'breath' as const, life: {breathValue: breathOf(t, 5)}} as ManProps;
  const a = Math.atan2(d.H[1] - d.E[1], d.H[0] - d.E[0]), tl = tight ? 30 : 34, tip: Pt = [d.H[0] + tl * Math.cos(a), d.H[1] + tl * Math.sin(a)];
  return <g>
    <HungryMan {...props} {...A} hold={H as never} />
    <OnBody p={st} heightK={hk}><Limb id={`${id}f`} t={t} seed={5} side={sf} S={Sf} arm={far} look={WET} cloth={WET.robe} cape={CLOAKC} /></OnBody>
    <defs><mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-900} y={-900} width={2900} height={3800}>
      {!bare && <OnBody p={st} heightK={hk}><g fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round"><path d={`M ${d.S.map(f1).join(' ')} L ${d.E.map(f1).join(' ')} L ${d.H.map(f1).join(' ')}`} strokeWidth={tight ? 46 : 56} /><path d={`M ${d.H.map(f1).join(' ')} L ${tip.map(f1).join(' ')}`} strokeWidth={tight ? 50 : 64} /></g></OnBody>}
      <OnHead p={st} heightK={hk} long={1.1}><path d={BEARD} transform={deg > 0 ? undefined : 'scale(-1 1)'} fill="#fff" /></OnHead></mask></defs>
    <g mask={`url(#${id}m)`}><HungryMan {...props} shadow={false} {...A} hold={H as never} /></g>
    {deg < 0 && <NearCape id={id} st={st} />}
    <Hair st={st} />
  </g>;
};
/** his far arm to a wrist that LOOKS to be at `H` (OnBody units) */
const farTo = (deg: number, H: Pt, o: Omit<Arm, 'E' | 'H'>, g: 1 | -1 = 1): Arm => ({E: elbowOf([(deg > 0 ? 94 : -94) * Math.cos(deg * Math.PI / 180), -405], H, g), H, ...o});
/** a point of the picture in OnBody units of the hungry man at `p` */
const FITK = 1.0804598, onMan = (q: Pt, p: PP): Pt => { const a = loc(q, p, HK.man); return [a[0] / FITK, a[1] / FITK]; };
/* ============================================================================================================ SHOT 18 */
const Shot18: React.FC<{t: number}> = ({t}) => {
  const k = sm(CUT[18] - 0.6, CUT[19] + 0.5, t), cam = aim([lerp(5.0, 4.7, k), 1.55, lerp(4.7, 4.35, k)], [0, 1.0, 0.42], 545, 690, 34.6);
  const raise = sm(CUT[18] - 0.1, W.knock[0] - 0.18, t);
  // three knocks: the fist draws back from the boards (which is to the LEFT from this side), the elbow bends, and it lands on the beat
  const back = W.knock.reduce((a, q) => Math.max(a, t < q ? sm(q - 0.2, q - 0.09, t) * (1 - sm(q - 0.07, q, t)) : 0), 0);
  return (
    <DoorStage t={t} cam={cam} seed="f18" open={0} light="night"
      ground={<><Puddle id="pu18" cam={cam} at={[1.5, 0, 1.3]} rx={0.5} rz={0.5} t={t} warm={0.8} /><UnderDoorLight cam={cam} k={1} /><GroundSplash t={t} cam={cam} x={[-3, 2]} z={[0.7, 4]} /><RainFall t={t} seed={1} /></>}
      people={[{id: 'man', pos: MAN_AT, bright: 0.74, draw: (p) => {
        const reach = farTo(34, [240 - 42 * back, -460 + 10 * back], {roll: 0, flex: -6 - 10 * back, pose: FIST}), rest = farTo(34, [112, -226], {...hang(1), pose: FIST}, -1);
        return <><Man id="m18" p={p} t={t} deg={34} near={CLOAK} hold={bunch()} acting={[[0, 'concern']]} far={raise < 1 ? toArm(rest, reach, raise, 0) : reach} /><Drips p={p} t={t} /></>;
      }}]}
      over={<RainFall t={t} near seed={2} />} />
  );
};

/* ============================================================================================================ SHOT 19 */
/** draws its children only where the doorway shows them: inside both ends of the hole in the wall, and not where the door leaf stands before them */
const ThroughDoor: React.FC<{id: string; cam: Cam3; open: number; children: React.ReactNode}> = ({id, cam, open, children}) => {
  const quad = (pts: V3[]) => `M ${pts.map((q) => { const a = px(cam, q); return `${f1(a[0])} ${f1(a[1])}`; }).join(' L ')} Z`, T = DOOR.t / 2, a = DOOR.w / 2;
  const hole = (z: number, i = 0) => quad([[-a + i, i, z], [a - i, i, z], [a - i, DOOR.h - 1.7 * i, z], [-a + i, DOOR.h - 1.7 * i, z]]), lf = (r: number, y: number, f: 1 | -1) => leafPoint(open, r, y, f);
  if (open < 0.025) return null;   // shut: not one line of him or of the night
  const faces = [1, -1].map((f) => quad([lf(0, 0.05, f as 1), lf(0.983, 0.05, f as 1), lf(0.983, 1.95, f as 1), lf(0, 1.95, f as 1)])).concat(quad([lf(0.983, 0.05, 1), lf(0.983, 0.05, -1), lf(0.983, 1.95, -1), lf(0.983, 1.95, 1)]));
  return (
    <g>
      <defs><clipPath id={`${id}n`}><path d={hole(-T)} /></clipPath><clipPath id={`${id}f`}><path d={hole(T, 0.055)} /></clipPath>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={-600} y={-600} width={2280} height={3120}><rect x={-600} y={-600} width={2280} height={3120} fill="#fff" />{faces.map((d, i) => <path key={i} d={d} fill="#000" stroke="#000" strokeWidth={2} />)}</mask></defs>
      <g mask={`url(#${id}m)`}><g clipPath={`url(#${id}n)`}><g clipPath={`url(#${id}f)`}>{children}</g></g></g>
    </g>
  );
};
const Shot19: React.FC<{t: number; /** version 2, the opening: the door's own swing, his face and the second his face falls (the shot's own clock) */ o?: {open: number; up: number; lit: number; sad: number; cy?: number; /** his open hand: where it is now (it sinks and comes in as the door closes) */ far?: number[]; /** his fist on the cloak: [elbow x, elbow y, hand x, hand y] */ near?: number[]; /** where he stands across the doorway, in metres (he leans to stay in the gap) */ mx?: number; /** his near hand on the door's edge: [how far the fingers are round the edge 0..1, metres up, how far the hand has gone from the cloak to the edge 0..1, where the wrist goes (his own units)] */ grip?: number[]; /** the second he takes alarm */ alarm?: number; /** the householder's hand on the leaf: [metres from the hinge, metres up, roll, side, the leaf angle at which the door leaves his hand] */ push?: number[]}}> = ({t, o}) => {
  const cam = aim([1.0, 1.5, -4.3], [-0.12, 1.32, 0.56], 560, o?.cy ?? 660, 23.5), open = o ? o.open : lerp(1.03, 1.12, sm(CUT[19] - 0.12, CUT[19] + 0.75, t)), lit = o ? o.lit : sm(CUT[19], CUT[19] + 0.6, t);
  const up = o ? o.up : sm(CUT[19] + 0.25, CUT[19] + 0.7, t);
  const gp = o?.grip, eg = gp ? px(cam, leafPoint(open, 0.983, gp[1], -1)) : null;
  return (
    <DoorStage t={t} cam={cam} seed="f19" open={open} light="lamp" inside noTable
      people={[
        {id: 'rainB', pos: [-0.1, 0, 3], raw: true, draw: () => <ThroughDoor id="td19a" cam={cam} open={open}><RainFall t={t} seed={3} slant={9} /><RainFall t={t} seed={7} slant={9} near o={0.7} /></ThroughDoor>},
        {id: 'man', pos: [o?.mx ?? -0.12, 0, 0.56], bright: lerp(0.66, 1, lit), draw: (p) => { const c0: number[] = o?.near ?? [74, -312, -6, -330], tg: Pt | null = gp && eg ? [gp[3], gp[4]] : null, r = tg && gp ? gp[2] : 0, H: Pt = tg ? [lerp(c0[2], tg[0], r), lerp(c0[3], tg[1], r)] : [c0[2], c0[3]], E: Pt = tg ? [lerp(c0[0], (81 + tg[0]) / 2 + 12, r), lerp(c0[1], (-405 + tg[1]) / 2 + 46, r)] : [c0[0], c0[1]]; return <ThroughDoor id="td19b" cam={cam} open={open}>
          <Man id="m19" p={p} t={t} deg={-30} near={{E, H, roll: lerp(30, 80, r), pose: FIST}} hold={r > 0.15 ? undefined : <g transform="scale(-1 1)">{bunch({inkOut: true, wide: true})}</g>} pitch={lerp(0.5, -0.12, up)} acting={o ? (o.alarm !== undefined ? [[-1, 'gentle'], [o.alarm, 'concern'], [o.sad, 'sad']] : [[-1, 'gentle'], [o.sad, 'sad']]) : [[0, 'concern'], [CUT[19] + 0.5, 'gentle']]}
            far={farTo(-30, o?.far ? [o.far[0], o.far[1]] : [-172, -340], {roll: o?.far?.[2] ?? -150, pose: ASK}, -1)} />
          <Drips p={p} t={t} hem={false} dir={-1} /></ThroughDoor>; }},
        ...(gp && eg && gp[0] > 0.01 ? [{id: 'grip', pos: [-0.3, 0, -0.5] as V3, raw: true, draw: () => {
          const e1 = px(cam, leafPoint(open, 0.983, gp[1] - 0.1, -1)), h0 = px(cam, leafPoint(open, 0.883, gp[1], -1)), s = Math.hypot(e1[0] - eg[0], e1[1] - eg[1]) / 0.1, hl = Math.hypot(h0[0] - eg[0], h0[1] - eg[1]);
          const dn: Pt = [(e1[0] - eg[0]) / (s * 0.1), (e1[1] - eg[1]) / (s * 0.1)], di: Pt = [(h0[0] - eg[0]) / hl, (h0[1] - eg[1]) / hl], sc = hl / 0.1, Wf = 0.036 * s, skin = WET.skin as string, shade = (WET.skinShade ?? '#94643E') as string;
          return <g strokeLinecap="round">{[0.07, 0.083, 0.077, 0.06].map((L, i) => { const b: Pt = [eg[0] + dn[0] * i * Wf * 1.04 - di[0] * Wf * 0.3, eg[1] + dn[1] * i * Wf * 1.04 - di[1] * Wf * 0.3], n = Math.max(2, L * sc * gp[0]), q: Pt = [b[0] + di[0] * (n + Wf * 0.3), b[1] + di[1] * (n + Wf * 0.3)], m = (k: number): Pt => [lerp(b[0], q[0], k), lerp(b[1], q[1], k)], kn = m(0.42), nl = m(0.8);
            return <g key={i}><line x1={b[0]} y1={b[1]} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={Wf + 9} /><line x1={b[0]} y1={b[1]} x2={q[0]} y2={q[1]} stroke={skin} strokeWidth={Wf} /><line x1={b[0] + dn[0] * Wf * 0.24} y1={b[1] + dn[1] * Wf * 0.24} x2={q[0] + dn[0] * Wf * 0.24} y2={q[1] + dn[1] * Wf * 0.24} stroke={shade} strokeWidth={Wf * 0.3} opacity={0.55} />
              {gp[0] > 0.6 && <><line x1={kn[0] - dn[0] * Wf * 0.26} y1={kn[1] - dn[1] * Wf * 0.26} x2={kn[0] + dn[0] * Wf * 0.2} y2={kn[1] + dn[1] * Wf * 0.2} stroke={shade} strokeWidth={2.6} /><line x1={nl[0]} y1={nl[1]} x2={q[0]} y2={q[1]} stroke={mixHex(skin, '#FFF3E2', 0.45)} strokeWidth={Wf * 0.52} /></>}</g>; })}</g>;
        }}] : []),
        ...(o?.push ? [{id: 'host', pos: [o.push[5], 0, o.push[6]] as V3, bright: 1, draw: (p: PP) => {
          // version 2, the opening: only his arm is in the picture. The palm lies on the leaf and goes with it until the arm is straight; then the door leaves the hand
          const [u, v, roll, sd, free] = o.push!, side = (sd < 0 ? -1 : 1) as 1 | -1, hp = px(cam, leafPoint(Math.max(open, free), u, v, -1)), q = loc(hp, p, HK.host), H: Pt = [q[0] / FITK, q[1] / FITK], S: Pt = [-8 + (o.push![8] ?? 0), -400];
          const press = {...FLAT, f: FLAT.f.map((x, i) => ({...x, spr: [8, 2, -4, -10][i]}))} as typeof FLAT, arm: Arm = {E: elbowOf(S, H), H, roll, dev: o.push![7] ?? 0, pose: press}, st: Stand = {...rigP(p), t, seed: 9, turned: 92, acting: [[0, 'warm']]};
          return <OnBody p={st} heightK={FAITH_BODY.householder.heightK}><g transform="translate(9 13)" opacity={0.34} style={{filter: 'brightness(0) blur(7px)'}}><Limb id="l19s" t={t} seed={9} side={side} S={S} arm={arm} look={HOST} open={0.2} /></g><Limb id="l19" t={t} seed={9} side={side} S={S} arm={arm} look={HOST} open={0.2} /></OnBody>;
        }}] : []),
      ]} />
  );
};

/* ============================================================================================================ SHOT 20 */
/** the second at which the leaf meets its frame (a whole frame): the sound of the door belongs here */
export const DOOR_SHUT = Math.round((W.door + 0.107) * 30) / 30;
/** SHOT 20, seen from INSIDE the room: the wall is whole, the night is only in the doorway. The householder (from the side) pats the man's shoulder, takes the
 *  free edge of the leaf and pulls it to; the leaf sweeps over the opening from the hinge at the right and covers the man until only boards are left. The lamp
 *  and the bread stand on the table beside him all the time. */
const Shot20: React.FC<{t: number}> = ({t}) => {
  const v2 = useV2(); // version 2: the palm is planted on the boards, fingers spread and up (it lay along the door like a hand held out)
  const cam = aim([1.0, 1.1, -4.3], [-0.12, 1.1, 0.56], 705, 668, 54), DEG = 92, HX = 0.52, OPEN = 1.0;
  // his weight: he leans in for the edge of the leaf, then steps back and draws it with him
  const reachIn = sm(W.well + 0.1, W.well + 0.56, t), T0 = W.well + 0.55, u = clamp01((t - T0) / (DOOR_SHUT - T0)), swing = 1 - Math.pow(1 - Math.pow(u, 1.7), 1.2), open = OPEN * (1 - swing), draw = sm(T0 - 0.02, DOOR_SHUT + 0.04, t);
  const manPos: V3 = [-0.21, 0, 0.56], hostX = lerp(lerp(0.76, HX, reachIn), 0.9, draw), lean = lerp(lerp(2, -4.5, reachIn), -1, draw);
  // his feet: the near one goes in first, then the far one; the far one comes back first. Each is planted while the other moves (metres, + = toward the leaf)
  const st = (a: number, b: number, c: number, e: number) => { const i = sm(a, b, t), o = sm(c, e, t); return {x: lerp(lerp(0.76, HX, i), 0.9, o), lift: 15 * (Math.sin(Math.PI * i) + Math.sin(Math.PI * o))}; };
  const A0 = W.well + 0.08, nearF = st(A0, A0 + 0.32, T0 + 0.22, DOOR_SHUT + 0.04), farF = st(A0 + 0.2, T0 + 0.04, T0 + 0.05, T0 + 0.34), foot = (q: {x: number; lift: number}, o: number) => ({fwd: ((hostX - q.x) * 400) / HK.host + o, lift: q.lift, pitch: 0});
  const pat = [W.wish + 0.12, W.wish + 0.42].reduce((a, q) => Math.max(a, sm(q - 0.17, q - 0.08, t) * (1 - sm(q - 0.07, q, t))), 0);
  // the table stands beside him; from this side the bread is in front of the lamp, so it lies low and the flame is clear above it
  const by: V3 = [0.2, 0, 0.3], TX = TABLE[0] + by[0], TZ = TABLE[2] + by[2], loaves: V3[] = [[TX + 0.16, TABLE_H, TZ - 0.2], [TX - 0.13, TABLE_H, TZ - 0.24], [TX + 0.02, TABLE_H + 0.055, TZ - 0.21]];
  return (
    <DoorStage t={t} cam={cam} seed="f20" open={open} light="lamp" inside tableFront tableBy={by} tableLamp={[TX - 0.12, TABLE_H + 0.08, TZ + 0.2]} onTable={loaves} warm={1.1}
      people={[
        {id: 'rainB', pos: [-0.1, 0, 3], raw: true, draw: () => <ThroughDoor id="td20a" cam={cam} open={open}><RainFall t={t} seed={4} slant={9} /><DoorSpill cam={cam} k={1 - swing} /><RainFall t={t} seed={7} slant={9} near o={0.55} /></ThroughDoor>},
        {id: 'man', pos: manPos, bright: lerp(1, 0.7, swing), draw: (p) => <ThroughDoor id="td20b" cam={cam} open={open}>
          <Man id="m20" p={p} t={t} deg={-30} near={{E: [74, -312], H: [-6, -330], roll: 30, pose: FIST}} hold={<g transform="scale(-1 1)">{bunch({inkOut: true})}</g>} pitch={-0.1} acting={[[0, 'gentle'], [W.shut - 0.1, 'sad']]} far={farTo(-30, [-112, -226], hang(-1), 1)} />
          <Drips p={p} t={t} dir={-1} /></ThroughDoor>},
        {id: 'host', pos: [hostX, 0, -0.35], bright: 1, draw: (p) => {
          const m = projectPoint(cam, manPos), k0 = (Math.abs(m.y - projectPoint(cam, [manPos[0], 1, manPos[2]]).y) / 400) * HK.man;
          // a point of the picture in HIS units, the lean taken out (he turns about his feet)
          const un = (q: Pt): Pt => { const c = Math.cos(-lean * Math.PI / 180), s2 = Math.sin(-lean * Math.PI / 180), dx = q[0] - p.x, dy = q[1] - p.y; return loc([p.x + dx * c - dy * s2, p.y + dx * s2 + dy * c], p, HK.host); };
          const sh = un([m.x - 100 * k0, m.y - 350 * k0]), ed = un(px(cam, leafPoint(open, lerp(0.96, 0.88, swing), 0.98, -1)));
          const go = sm(W.well + 0.1, T0 - 0.02, t), inOn = (q: Pt): Pt => [q[0] / FITK, q[1] / FITK], S: Pt = [-8, -400], way = mixP([sh[0] - 80 - 14 * pat, sh[1] + 20 - 10 * pat], ed, go), H = inOn([way[0], way[1] + 26 * Math.sin(Math.PI * go)]);
          const press = {...FLAT, f: FLAT.f.map((x, i) => ({...x, spr: [8, 2, -4, -10][i]}))} as typeof FLAT;
          const arm: Arm = {E: elbowOf(S, H), H, roll: lerp(-30, -6, go), flex: 14 * (1 - go), dev: v2 ? lerp(-6, 36, go) : -6 * (1 - go), pose: [[-1, OVER], [T0 - 0.2, v2 ? press : FLAT]]}, st: Stand = {...rigP(p), t, seed: 9, turned: DEG, acting: [[0, 'warm']]};
          return <g transform={`rotate(${lean.toFixed(3)} ${f1(p.x)} ${f1(p.y)})`}><Host {...rigP(p)} t={t} seed={9} turned={DEG} life={{feet: {l: foot(nearF, 0), r: foot(farF, 0)}, handsGround: true}} {...arms(hang(-1), hang(1))} armsBehind={{l: true}} acting={[[0, 'warm']]} />
            <OnBody p={st} heightK={FAITH_BODY.householder.heightK}>{/* the rig's own near sleeve, painted out */}<path d="M -46 -392 L 34 -392 L 34 -262 L -46 -262 Z" fill={HOST.robe} /><Limb id="l20" t={t} seed={9} side={-1} S={S} arm={arm} look={HOST} open={0.2} /></OnBody></g>;
        }},
      ]} />
  );
};

/* ============================================================================================================ SHOT 21 */
const Shot21: React.FC<{t: number}> = ({t}) => {
  const cam = aim([6.6, 1.75, 6.9], [0, 1.05, 0.4], 560, 760, 32);
  const sink = sm(CUT[21] - 0.16, CUT[21] + 0.5, t), bow = sm(W.that + 0.5, W.that + 1.5, t), touch = px(cam, leafPoint(0, 0.36, 0.98)), v2 = useV2();
  return (
    <DoorStage t={t} cam={cam} seed="f21" open={0} light="night"
      ground={<><Puddle id="pu21" cam={cam} at={[1.35, 0, 1.45]} rx={0.6} rz={0.55} t={t} warm={0.8} /><Puddle id="pv21" cam={cam} at={[0.3, 0, 3.1]} rx={0.42} rz={0.3} t={t} /><UnderDoorLight cam={cam} k={1} /><GroundSplash t={t} cam={cam} x={[-4, 3]} z={[0.7, 5]} n={64} /><RainFall t={t} seed={6} /></>}
      people={[{id: 'man', pos: MAN_AT, bright: 0.74, draw: (p) => {
        // the open hand slides off the boards and comes to his chest, under the fist that holds the cloak: the upper arm swings down, the forearm folds in
        const S: Pt = [94 * Math.cos(34 * Math.PI / 180), -405], on = onMan(touch, p), a = lerp(24, 62, sink) * Math.PI / 180, E: Pt = [S[0] + lerp(88, 86, sink) * Math.cos(a), S[1] + lerp(88, 86, sink) * Math.sin(a)], H0 = mixP(on, [60, -290], sink); H0[1] += 26 * Math.sin(Math.PI * sink);
        // version 2: the hand leaves the boards in a wider arc, so the forearm keeps its length on the way down (the first cut's path passed right under the elbow: for a few frames the hand seemed to hang from it)
        const kq = sink, Cq: Pt = [on[0] + 4, on[1] + 150], H: Pt = v2 ? [(1 - kq) * (1 - kq) * on[0] + 2 * kq * (1 - kq) * Cq[0] + kq * kq * 60, (1 - kq) * (1 - kq) * on[1] + 2 * kq * (1 - kq) * Cq[1] + kq * kq * -290] : H0;
        return <><Man id="m21" p={p} t={t} deg={34} tight={v2} near={CLOAK} hold={bunch()} pitch={0.75 * bow} acting={[[0, 'sad']]} far={{E, H, roll: lerp(0, 4, sink), dev: lerp(-14, 0, sink), pose: [[-1, FLAT], [CUT[21] + 0.1, HANG]]}} /><Drips p={p} t={t} /></>;
      }}]}
      over={<RainFall t={t} near seed={8} />}>
      {t < W.enough - 0.1 && <RefLabel text="JAMES 2:16" />}
    </DoorStage>
  );
};

/* ============================================================================================================ SHOT 22 */
/** ONE OF THE THREE: a winged shape of pure shadow with a clean, hard edge; no face but one pale slit. Local px round its feet, it looks to +x (`flip`: to -x).
 *  `up` 0..1 its head goes up toward the light; `c` 0..1 it cowers (it sinks, the wings close round it, an arm goes over the head). */
const Shape: React.FC<{x: number; y: number; k: number; flip?: boolean; up: number; c: number; shake: number; t: number; seed: number}> = ({x, y, k, flip, up, c, shake, t, seed}) => {
  const L = (A: Pt, B: Pt): Pt => mixP(A, B, c), q = (p: Pt) => `${f1(p[0])} ${f1(p[1])}`, br = 1 + 0.012 * Math.sin(t * 1.7 + seed * 2);
  // a closed soft outline through points
  const soft = (P: Pt[]) => { const n = P.length; let d = `M ${q(P[0])}`; for (let i = 0; i < n; i++) { const p0 = P[(i + n - 1) % n], p1 = P[i], p2 = P[(i + 1) % n], p3 = P[(i + 2) % n]; d += ` C ${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${q(p2)}`; } return `${d} Z`; };
  // a wing: root, wrist (with its hook), the finger tips, back to the hip; the skin hangs in hollows between the tips
  const wing = (r: Pt, w: Pt, tips: Pt[], hip: Pt, g: 1 | -1) => { const lead: Pt = [(r[0] + w[0]) / 2 + g * 16, (r[1] + w[1]) / 2 - 4]; let d = `M ${q(r)} Q ${q(lead)} ${q(w)} L ${f1(w[0] + g * 5)} ${f1(w[1] - 26)} L ${f1(w[0] - g * 9)} ${f1(w[1] - 4)} Q ${f1((w[0] + tips[0][0]) / 2 - g * 6)} ${f1(Math.min(w[1], tips[0][1]) - 12)} ${q(tips[0])}`;
    [...tips.slice(1), hip].forEach((p, i) => { const a = tips[i], m: Pt = [(a[0] + p[0]) / 2, (a[1] + p[1]) / 2]; d += ` Q ${f1(m[0] + (w[0] - m[0]) * 0.3)} ${f1(m[1] + (w[1] - m[1]) * 0.18)} ${q(p)}`; }); return {d: `${d} Z`, bones: tips.map((p) => `M ${q(w)} Q ${f1((w[0] + p[0]) / 2 - g * 8)} ${f1((w[1] + p[1]) / 2)} ${q(p)}`).join(' ')}; };
  const near = wing(L([-28, -286], [-20, -176]), L([-92, -432], [-44, -252]), [L([-168, -462], [-112, -214]), L([-186, -330], [-138, -130]), L([-158, -214], [-120, -46]), L([-96, -122], [-66, -10])], L([-40, -118], [-30, -40]), -1);
  const far = wing(L([12, -290], [8, -180]), L([64, -430], [52, -246]), [L([140, -446], [104, -206]), L([152, -330], [122, -128]), L([116, -236], [102, -44])], L([26, -196], [40, -60]), 1);
  const body = soft([L([-58, 0], [-72, 0]), L([-50, -120], [-84, -74]), L([-60, -232], [-74, -146]), L([-34, -304], [-36, -186]), L([6, -318], [10, -188]), L([36, -276], [44, -156]), L([26, -188], [46, -104]), L([48, -96], [62, -52]), L([60, 0], [70, 0])]);
  const neck = L([4, -306], [30, -176]), hr = lerp(lerp(6, -46, up), 46, c), S0 = L([22, -276], [12, -168]), E0 = L(mixP([46, -196], [70, -206], up), [78, -214]), H0 = L(mixP([70, -140], [104, -256], up), [34, -262]), arm = `M ${q(S0)} Q ${q(E0)} ${q(H0)}`, ha = Math.atan2(H0[1] - E0[1], H0[0] - E0[0]) * 180 / Math.PI;
  const DARK = '#04060C', SKIN = '#10172A';
  const all = (fill: string | null) => <g strokeLinejoin="round" strokeLinecap="round">
    <path d={far.d} fill={fill ?? SKIN} stroke={fill ?? DARK} strokeWidth={6} />{!fill && <path d={far.bones} fill="none" stroke={DARK} strokeWidth={5} />}
    <path d={near.d} fill={fill ?? SKIN} stroke={fill ?? DARK} strokeWidth={6} />{!fill && <path d={near.bones} fill="none" stroke={DARK} strokeWidth={5} />}
    <path d={`${body} M -62 0 L -84 10 L -50 12 L -34 0 Z M 34 0 L 50 12 L 92 10 L 62 -8 Z`} fill={fill ?? DARK} stroke={fill ?? DARK} strokeWidth={4} />
    <g transform={`translate(${q(neck)}) rotate(${f1(hr)})`}><path d="M -26 16 C -36 -8 -32 -36 -12 -50 L -46 -92 L 4 -62 L 0 -96 L 24 -58 C 38 -52 46 -40 50 -26 L 72 -8 L 54 2 L 56 14 L 26 24 Z" fill={fill ?? DARK} stroke={fill ?? DARK} strokeWidth={4} />{!fill && <path d="M 22 -32 Q 36 -36 47 -24 Q 34 -25 22 -32 Z" fill="#D7DEEA" />}</g>
    <path d={arm} fill="none" stroke={fill ?? DARK} strokeWidth={22} /><g transform={`translate(${q(H0)}) rotate(${f1(ha)})`}>{[-26, 0, 26].map((r) => <path key={r} transform={`rotate(${r})`} d="M -4 -8 L 38 0 L -4 8 Z" fill={fill ?? DARK} />)}</g>
  </g>;
  return <g transform={`translate(${f1(x + shake)} ${f1(y)}) scale(${(flip ? -k : k).toFixed(4)} ${(k * br).toFixed(4)})`}>
    <ellipse cx={0} cy={6} rx={lerp(120, 130, c)} ry={15} fill="#03050A" opacity={0.7} /><g transform="translate(4 -4)">{all('#C9BE98')}</g>{all(null)}</g>;
};
const Shot22: React.FC<{t: number}> = ({t}) => {
  const z = 1 + 0.05 * sm(CUT[22] - 0.8, shotEnd(22) + 0.8, t), bel = at('believe', 61), up = (d: number) => sm(bel - 0.2 + d, bel + 0.3 + d, t), cow = (d: number) => sm(W.shudder - 0.1 + d, W.shudder + 0.26 + d, t);
  // the tremble: small and fast, there at once, dying away
  const shake = (d: number, s: number) => { const u = t - (W.shudder + d); return u <= 0 ? 0 : 9 * sm(0, 0.09, u) * Math.exp(-2.3 * u) * Math.sin(2 * Math.PI * 9.3 * u + s); };
  const lit = 0.82 + 0.18 * up(0), GY = 1100;
  const ridge = (y: number, a: number, s: number) => `M -80 ${GY + 20} ${Array.from({length: 26}, (_, i) => `L ${f1(-80 + i * 50)} ${f1(y - a * (0.25 + 0.75 * h1(s + i * 3.1)) * (0.55 + 0.45 * Math.abs(i - 12) / 12))}`).join(' ')} L 1200 ${GY + 20} Z`;
  return (
    <AbsoluteFill style={{background: '#0A1020'}}><svg width={1080} height={1920} style={{position: 'absolute'}}>
      <defs>
        <linearGradient id="d22s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0B1224" /><stop offset="0.38" stopColor="#24365A" /><stop offset="0.58" stopColor="#3E557F" /></linearGradient>
        <linearGradient id="d22g" gradientUnits="userSpaceOnUse" x1="0" y1={GY - 60} x2="0" y2={1920}><stop offset="0" stopColor="#26344F" /><stop offset="0.3" stopColor="#172136" /><stop offset="1" stopColor="#0A0F1C" /></linearGradient>
        <linearGradient id="d22l" gradientUnits="userSpaceOnUse" x1="0" y1="-20" x2="0" y2={GY}><stop offset="0" stopColor="#FFF3D0" stopOpacity={0.95} /><stop offset="0.6" stopColor="#FBE6B4" stopOpacity={0.6} /><stop offset="1" stopColor="#F2D79C" stopOpacity={0.42} /></linearGradient>
        <radialGradient id="d22p"><stop offset="0" stopColor="#FFE9B8" stopOpacity={0.85} /><stop offset="0.55" stopColor="#F2D39A" stopOpacity={0.36} /><stop offset="1" stopColor="#F2D39A" stopOpacity={0} /></radialGradient>
        <filter id="d22b" x="-30%" y="-10%" width="160%" height="120%"><feGaussianBlur stdDeviation="20" /></filter>
      </defs>
      <g transform={`translate(490 760) scale(${z.toFixed(4)}) translate(-490 -760)`}>
        <rect x={-80} y={-80} width={1240} height={2080} fill="url(#d22s)" />
        <path d={ridge(960, 210, 4)} fill="#33476C" /><path d={ridge(1040, 170, 31)} fill="#22314F" />
        <rect x={-80} y={GY - 60} width={1240} height={1000} fill="url(#d22g)" />
        <g style={{mixBlendMode: 'screen'}} opacity={lit}><path d={`M 372 -60 L 608 -60 L 800 ${GY - 10} L 180 ${GY - 10} Z`} fill="url(#d22l)" filter="url(#d22b)" opacity={0.6} /><path d={`M 430 -60 L 550 -60 L 650 ${GY - 14} L 330 ${GY - 14} Z`} fill="url(#d22l)" filter="url(#d22b)" opacity={0.55} /><ellipse cx={490} cy={GY - 8} rx={330} ry={62} fill="url(#d22p)" /></g>
        <g fill="#FFF0C8">{Array.from({length: 26}, (_, i) => { const u = (h1(i * 3.3) + t * (0.03 + 0.03 * h1(i))) % 1, y0 = 120 + u * 930; return <circle key={i} cx={f1(490 + (h1(i * 7.1) - 0.5) * (130 + y0 * 0.28) + 6 * Math.sin(t + i))} cy={f1(y0)} r={f1(1.6 + 2 * h1(i * 5))} opacity={0.65 * Math.sin(Math.PI * u)} />; })}</g>
        <g stroke="#0C1322" strokeWidth={5} fill="none" strokeLinecap="round">{[[80, 1150, 90], [330, 1180, 130], [620, 1160, 110], [860, 1190, 120], [180, 1290, 160], [700, 1330, 190], [420, 1420, 210]].map(([a, b, w], i) => <path key={i} d={`M ${a} ${b} q ${w * 0.3} ${-10 - 6 * h1(i)} ${w * 0.55} 4 t ${w * 0.45} -4`} opacity={0.6} />)}</g>
        <Shape x={510} y={1006} k={0.7} up={up(0.07)} c={cow(0.05)} shake={shake(0.05, 2)} t={t} seed={2} />
        <Shape x={242} y={1112} k={0.9} up={up(0)} c={cow(0)} shake={shake(0, 0)} t={t} seed={1} />
        <Shape x={784} y={1104} k={0.86} flip up={up(0.12)} c={cow(0.09)} shake={shake(0.09, 4)} t={t} seed={3} />
      </g>
    </svg><RefLabel text="JAMES 2:19" /></AbsoluteFill>
  );
};

/* ============================================================================================================ SHOT 27 */
const Shot27: React.FC<{t: number}> = ({t}) => {
  const k = sm(CUT[27] - 0.6, shotEnd(27) + 0.5, t), cam = aim([lerp(4.9, 4.55, k), 1.5, lerp(3.35, 3.1, k)], [0, 1.0, 0.72], 500, 735, 38);
  const hostPos: V3 = [0.02, 0, 0.3], manPos: V3 = [-0.05, 0, 1.14];
  const pp = (P: V3): PP => { const a = projectPoint(cam, P), b = projectPoint(cam, [P[0], P[1] + 1, P[2]]); return {x: a.x, y: a.y, scale: Math.abs(a.y - b.y) / 400}; }, h = pp(hostPos), m = pp(manPos), S = m.scale * HK.man;
  // the loaf: near his own chest, then across on "gave", in the man's hands on "food"
  const go = sm(W.gave - 0.42, W.gave + 0.16, t), take = sm(W.gave + 0.3, W.food + 0.16, t), Sh = h.scale * HK.host, y1 = m.y - 326 * S;
  const A: Pt = [h.x - 82 * Sh, y1 + 6], M: Pt = [h.x - 136 * Sh, y1 - 8], B: Pt = [m.x + 138 * S, y1 + 14], loaf = mixP(mixP(A, M, go), B, take), R = LOAF_R * 400 * m.scale;
  const open2 = sm(CUT[27] + 0.05, CUT[27] + 0.65, t), leave = sm(W.gave + 0.34, W.food + 0.1, t), meet = sm(W.gave - 0.3, W.gave + 0.14, t), tL = W.gave + 0.32;
  // he gives with one hand, palm up under the loaf, the thumb over its rim; the other hangs. The man's far hand is there first, then his near hand closes on the rim
  // (the rig draws a raised arm DY units higher than it is asked for: its body stands on its soles, so the arms are asked for that much lower)
  const DY = 27, give = loc([loaf[0], loaf[1]], h, HK.host), got = loc([loaf[0], loaf[1]], m, HK.man), low = (a: Arm): Arm => ({...a, E: [a.E[0], a.E[1] + DY], H: [a.H[0], a.H[1] + DY]});
  const giveArm = seen(-34, 1, low({E: [Math.max(14, give[0] + 160), -322], H: [give[0] + 82, give[1] + 8], roll: 158, pose: UNDER})), hostR = leave > 0 ? toArm(giveArm, hang(1), leave, tL + 0.1) : giveArm;
  // the man's far hand waits palm up, then lies under the loaf with only the wrist to be seen; his near hand closes on the rim
  const g2 = (q: Pt): Pt => [q[0] / FITK, q[1] / FITK], farH = mixP([168, -286], g2([got[0] - lerp(50, 32, take), got[1] + lerp(5, -9, take)]), meet), farB = farTo(34, farH, hang(1)), farA: Arm = {E: mixP(farB.E, [Math.min(94, farH[0] - 4), lerp(-318, farH[1] - 22, sm(0.35, 1, take))], meet), H: farH, roll: -150, size: lerp(1, 0.3, sm(0.45, 1, take)), pose: [[-1, HANG], [CUT[27] + 0.1, ASK], [W.gave - 0.1, UNDER]]};
  const rest = farTo(34, [112, -226], hang(1), -1), manR: Arm = open2 < 1 ? {...farA, E: mixP(rest.E, farA.E, open2), H: mixP(rest.H, farH, open2), roll: lerp(34, -150, open2)} : farA;
  const nearH: Pt = [got[0] - 82, got[1] + 14], manL = toArm(CLOAK, seen(34, -1, low({E: [-22, -314], H: nearH, roll: 160, pose: UNDER})), take, W.gave + 0.4);
  return (
    <DoorStage t={t} cam={cam} seed="f27" open={2.5} light="lamp" noJar warm={1.1}
      ground={<><DoorSpill cam={cam} k={1} /><Puddle id="pu27" cam={cam} at={[1.7, 0, 1.45]} rx={0.42} rz={0.5} t={t} warm={1} /><GroundSplash t={t} cam={cam} x={[-3, 2]} z={[1.2, 4]} n={40} /><RainFall t={t} seed={11} /></>}
      people={[
        {id: 'host', pos: hostPos, bright: 1, draw: (p) => <Host {...rigP(p)} t={t} seed={9} turned={-34} {...arms({...hang(-1), H: [-84, -222]}, hostR)} acting={[[0, 'warm']]} />},
        {id: 'man', pos: manPos, bright: 0.94, draw: (p) => <><Man id="m27" p={p} t={t} deg={34} near={manL} far={manR} pitch={0.22 * take - 0.06} hold={t < W.gave + 0.36 ? bunch({low: false, inkIn: true, o: 1 - sm(W.gave + 0.17, W.gave + 0.36, t)}) : null} acting={[[0, 'concern'], [W.gave - 0.2, 'relief', 1.25], [W.food - 0.1, 'warm', 0.9]]} /><Drips p={p} t={t} /></>},
      ]}
      over={<g><Loaf2 x={loaf[0]} y={loaf[1]} r={R} rot={lerp(-3, 4, take)} />
        {t < tL && <Thumb x={loaf[0] + R * 0.46} y={loaf[1] + R * 0.06} rot={184} L={R * 0.68} skin={HOST.skin} shade={HOST.skinShade} />}
        {take > 0.9 && <Thumb x={loaf[0] - R * 0.46} y={loaf[1] + R * 0.08} rot={-4} L={R * 0.68} skin={HUNGRY.skin} shade={HUNGRY.skinShade} />}
        <RainFall t={t} near seed={12} o={0.7} /></g>} />
  );
};

/* ============================================================================================================ SHOT 30 */
/** SITTING ON THE MAT: the rig's body lowered to the floor, cut at the seat, and the crossed legs drawn as one lap of cloth. `drop` rig units. */
const Seated: React.FC<{id: string; p: PP; hk: number; drop?: number; cloth: string; breath?: number; lapFlip?: boolean; children: (q: PP) => React.ReactNode}> = ({id, p, hk, drop = 172, cloth, breath = 0, lapFlip, children}) => {
  const v2 = useV2(); // version 2: the folded legs are drawn in the lap (a knee at each end, the near shin across the front)
  const S = p.scale * hk, dark = mixHex(cloth, '#1B1410', 0.34), light = mixHex(cloth, '#E8C9A0', 0.18), g = `translate(${f1(p.x)} ${f1(p.y)}) scale(${lapFlip ? -S : S} ${S})`, w = 1 + 0.02 * breath, hh = 1 + 0.046 * breath, wy = p.y - 60 * S;
  return (
    <g>
      <defs><clipPath id={id}><rect x={-400} y={-600} width={1900} height={p.y - 34 * S + 600} /></clipPath></defs>
      <ellipse cx={p.x} cy={p.y} rx={196 * S} ry={26 * S} fill="#1A0F08" opacity={0.5} />
      <g clipPath={`url(#${id})`}><g transform={`translate(${f1(p.x)} ${f1(wy)}) scale(${w.toFixed(4)} ${hh.toFixed(4)}) translate(${f1(-p.x)} ${f1(-wy)})`}>{children({...p, y: p.y + drop * S})}</g></g>
      <g transform={g} strokeLinejoin="round" strokeLinecap="round">
        <path d="M -178 -8 C -196 -34 -176 -66 -138 -82 C -104 -98 -70 -104 -30 -98 C 0 -90 34 -96 70 -102 C 112 -104 154 -84 178 -58 C 196 -36 190 -10 170 -4 C 110 6 -120 8 -178 -8 Z" fill={cloth} stroke={INK} strokeWidth={7.5} />
        <path d="M -178 -8 C -120 -34 -40 -40 20 -30 C 90 -26 150 -30 186 -38 C 190 -18 184 -8 170 -4 C 110 6 -120 8 -178 -8 Z" fill={dark} opacity={0.7} />
        <path d="M -30 -98 C -20 -70 10 -46 62 -34 M 70 -102 C 50 -78 10 -58 -44 -46 M -138 -82 C -120 -66 -96 -56 -66 -52 M 178 -58 C 150 -52 126 -50 104 -52" fill="none" stroke={dark} strokeWidth={6} />
        <path d="M -128 -80 C -104 -92 -78 -96 -52 -94 M 84 -96 C 112 -96 140 -84 158 -68" fill="none" stroke={light} strokeWidth={6} opacity={0.7} />
        {v2 && <path d="M -160 -52 C -112 -60 -52 -52 6 -38 C 52 -27 100 -22 146 -24 M 166 -50 C 128 -62 84 -62 44 -50 C 30 -46 18 -41 6 -38 M -160 -52 C -168 -40 -166 -26 -152 -18 M 146 -24 C 158 -20 170 -24 176 -34" fill="none" stroke={INK} strokeWidth={5} opacity={0.72} />}
      </g>
    </g>
  );
};
/* ------------------------------------------------------------------------------------------------ SHOT 29b */
/** "behind a shut door isn't alive": the same door, wall and rain as shot 21. He sits on the ground against the wall beside it, the cloak held shut; a slow creep toward the door. */
const Shot29b: React.FC<{t: number}> = ({t}) => {
  const k = sm(T_SHUT - 0.9, CUT[30] + 0.9, t), cam = aim([lerp(6.5, 6.0, k), 1.7, lerp(6.8, 6.25, k)], [0, 1.05, 0.2], lerp(512, 505, k), 745, 32);
  return (
    <DoorStage t={t} cam={cam} seed="f21" open={0} light="night"
      ground={<><Puddle id="pu29" cam={cam} at={[1.35, 0, 1.85]} rx={0.6} rz={0.5} t={t} warm={0.5} /><Puddle id="pv29" cam={cam} at={[0.3, 0, 3.1]} rx={0.42} rz={0.3} t={t} /><UnderDoorLight cam={cam} k={1} /><GroundSplash t={t} cam={cam} x={[-4, 3]} z={[0.7, 5]} n={64} /><RainFall t={t} seed={6} /></>}
      people={[{id: 'man', pos: [1.02, 0, 0.66], bright: 0.78, draw: (p) => <Seated id="st29" p={p} hk={HK.man} cloth={CLOAKC} lapFlip>{(q) => <><HungryMan {...rigP(q)} t={t} seed={5} alive="breath" turned={-30} shadow={false} wet={1} pitch={0.62} tilt={-3} {...arms({E: [-92, -309], H: [-70, -215], roll: 34, pose: hang(-1).pose}, {E: [74, -312], H: [-6, -330], roll: 30, pose: FIST})} hold={{r: <g transform="scale(-1 1)">{bunch({inkOut: true})}</g>} as never} acting={[[0, 'sad']] as never} life={{breathValue: breathOf(t, 5)}} /><NearCape id="m29" st={{...rigP(q), t, seed: 5, turned: -30, tilt: -3, acting: [[0, 'sad']]}} /><Hair st={{...rigP(q), t, seed: 5, turned: -30, tilt: -3, acting: [[0, 'sad']]}} /></>}</Seated>}]}
      over={<RainFall t={t} near seed={8} />} />
  );
};

/* ============================================================================================================ SHOT 30 */
/** "Faith that does nothing is a body that doesn't breathe": inside, the door shut, the householder alone at his table, the bread untouched. He does nothing.
 *  The flame gutters on "a body that" and goes out on "doesn't": a thread of smoke, and the warm light leaves the room. He does not move. */
export const LAMP_OUT = Math.round((W.doesnt + 0.2) * 30) / 30;
const Shot30: React.FC<{t: number}> = ({t}) => {
  const v2 = useV2(), curled = {...REST, f: REST.f.map((x) => ({...x, mcp: x.mcp + 14, pip: x.pip + 22}))} as typeof REST; // version 2: his two hands are no longer one hand twice (the far one lies more closed, a little turned)
  const k = sm(CUT[30] - 1.2, CUT[31] + 1.2, t), cam = aim([lerp(0.62, 0.6, k), 1.12, lerp(-4.12, -3.97, k)], [0.45, 0.62, -0.8], 490, 705, 42);
  const by: V3 = [0.06, 0, 0], TX = TABLE[0] + by[0], TZ = TABLE[2] + by[2], loaves: V3[] = [[TX + 0.18, TABLE_H, TZ - 0.12], [TX - 0.09, TABLE_H, TZ - 0.2], [TX + 0.04, TABLE_H + 0.055, TZ - 0.15]];
  const gut = sm(W.body - 0.25, W.body + 0.15, t), size = t >= LAMP_OUT ? 0 : lerp(1, 0.5, sm(W.body, LAMP_OUT - 0.12, t)) * (1 - 0.8 * sm(LAMP_OUT - 0.16, LAMP_OUT, t)), cold = sm(LAMP_OUT - 0.12, LAMP_OUT + 0.45, t);
  const dying = {size, gut, u: t - LAMP_OUT, cold}, flick = 1 - 0.07 * gut * (1 - cold) * (0.5 + 0.5 * Math.sin(t * 23));
  return (
    <DoorStage t={t} cam={cam} seed="f20" open={0} light="lamp" inside tableFront tableBy={by} tableLamp={[TX - 0.24, TABLE_H + 0.08, TZ + 0.13]} onTable={loaves} warm={1.1} dying={dying} ground={<rect width={1080} height={1920} fill="#1F2C48" opacity={0.5 * cold} />}
      people={[{id: 'host', pos: [0.12, 0, -0.62], bright: lerp(1, 0.5, cold) * flick, draw: (p) => {
        const drop = 172, st: Stand = {...rigP(p), y: p.y + drop * p.scale * HK.host, t, seed: 9, turned: -34, acting: [[0, 'neutral']]};
        // the rig's own upper arms; from the elbow on, the forearm and the resting hand lie over the cloth of his lap
        const c30 = 94 * Math.cos(34 * Math.PI / 180), near = asDrawn(-34, 1, hang(1));
        return <><Seated id="st30" p={p} hk={HK.host} drop={drop} cloth={HOST.robe} lapFlip>{(q) => <Host {...rigP(q)} t={t} seed={9} turned={-34} shadow={false} pitch={0.18} {...arms(tuck(-1), hang(1))} acting={[[0, 'neutral']]} />}</Seated>
          <OnBody p={st} heightK={FAITH_BODY.householder.heightK}>
            <Limb id="l30f" t={t} seed={9} side={-1} S={[-c30 + 1, -402]} arm={{E: [-112, -318], H: v2 ? [-71, -263] : [-76, -268], roll: v2 ? 9 : 0, pose: v2 ? curled : REST}} look={HOST} w={[31, 24, 18]} open={[0, 0.2]} />
            <Limb id="l30n" t={t} seed={9} side={1} S={[near.S[0] + 5, near.S[1] + 4]} arm={{E: near.E, H: [48, -262], roll: 0, pose: REST}} look={HOST} w={[29, 24, 18]} open={[0, 0]} />
          </OnBody></>;
      }}]} />
  );
};

/** version 2 (src/faith2) draws single shots */
export {Shot19, Shot20, Shot27, Shot29b, Shot30};
/** draws the right shot of group C for the video second `t`; nothing outside its shots */
export const C_SHOTS: [number, React.FC<{t: number}>][] = [[18, Shot18], [19, Shot19], [20, Shot20], [21, Shot21], [22, Shot22], [27, Shot27], [30, Shot30]];
export const FaithShotsC: React.FC<{t: number}> = ({t}) => {
  if (t >= T_SHUT - 1e-4 && t < CUT[30] - 1e-4) return <AbsoluteFill><Shot29b t={t} /></AbsoluteFill>;   // the second half of shot 29
  const hit = C_SHOTS.find(([n]) => t >= CUT[n] - 1e-4 && t < shotEnd(n) - 1e-4);
  if (!hit) return null;
  const S = hit[1];
  return <AbsoluteFill><S t={t} /></AbsoluteFill>;
};
