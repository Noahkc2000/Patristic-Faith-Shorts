/* STAGE 7 (turned views, 2026-12-26): the moving proofs and the crowd still. Every comp has `style`:
     'now' = the stage 7 way (`turned=` on <LampRig>, or `locoRig(..., {turned: true})`)
     'was' = how a video would do the same thing before stage 7 (a front body with `turn`, the flat `back` view, the first side walk)
   Plain backdrop, no sound. Used by no video.

     Stage7Turn       a slow turn from the front to the back (one, two or four people)
     Stage7SideWalk   two people walk across, turn round and walk back
     Stage7WalkAway   one walks away from us, one comes toward us (a floor in depth, no 3D camera)
     Stage7Talk       two people at three quarters who face EACH OTHER; one speaks (`says`), lifts a hand, both breathe
     Stage7Hold       three turned people who hold a thing (a staff, a cup, a jar in two hands)
     Stage7Crowd      a still: nine people who face nine ways
     Stage7Hall       stage 5's walks in the house, filmed again with turned people (behind, beside, and from three quarters behind) */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Cam3, V3, Char3} from '../../engine/Stylized3DEnvironment';
import {LAMP_STEP_2027, LampRig, LampstandStyle} from '../../engine/Lampstand';
import {PROPORTIONS, figureFit} from '../../characters/Proportions';
import {locoRig, placeLine2, planRoute, routeAt, type Route} from '../../engine/motion/Locomotion';
import {routePlace3} from '../../engine/motion/WalkPlace3';
import {makePhonemeMouth, type PhoneTrack} from '../../engine/face/PhonemeMouth';
import {KitHeld} from '../../props/kit/PropKit';
import {HeroSetShot} from '../../engine/sets/HeroSet';
import {followWalker, type Recipe} from '../../engine/camera/Recipes';
import {STAGE5_HALL} from '../stage5/Stage5Hall';
import {STAGE5_PARTS} from '../stage5/CameraStage5';
import canaPhones from '../stage3/data/cana_phones.json';
import {turnPerson, type TurnPerson} from './Stage7People';

export type S7Style = 'was' | 'now';
const W = 1080, H = 1920, INK = '#1B1611', FONT = 'Montserrat, Arial, sans-serif';
const cl = (x: number) => Math.min(1, Math.max(0, x));
/** a living start and stop: no speed at either end, no jerk */
const ease = (x: number) => { const u = cl(x); return u * u * u * (u * (u * 6 - 15) + 10); };
const mix = (a: number, b: number, u: number) => a + (b - a) * u;

const Backdrop: React.FC<{floorY: number; depth?: boolean}> = ({floorY, depth}) => (
  <>
    <rect x={0} y={0} width={W} height={H} fill="#EDE3CC" />
    <rect x={0} y={floorY} width={W} height={H - floorY} fill="#D8C9A6" />
    {depth && [-3, -2, -1, 0, 1, 2, 3].map((k) => <line key={k} x1={540 + k * 60} y1={floorY} x2={540 + k * 420} y2={H} stroke="#C4B38C" strokeWidth={3} />)}
    {depth && [0.06, 0.16, 0.32, 0.56, 0.9].map((u, i) => <line key={i} x1={0} y1={floorY + (H - floorY) * u} x2={W} y2={floorY + (H - floorY) * u} stroke="#C4B38C" strokeWidth={3} />)}
  </>
);
const Title: React.FC<{text?: string}> = ({text}) => text ? <text x={92} y={300} fontFamily={FONT} fontWeight={800} fontSize={40} fill={INK}>{text}</text> : null;
const useT = () => { const f = useCurrentFrame(), {fps} = useVideoConfig(); return f / fps; };
const rigOf = (P: TurnPerson) => ({...P.rig, seed: P.seed, holy: P.holy});

/* ------------------------------------------------------------------------------------------------ 1. the slow turn */
export const TURN_SECONDS = 7.5;
export const Stage7Turn: React.FC<{who?: string[]; style?: S7Style; title?: string}> = ({who = ['man', 'veil', 'bare', 'old'], style = 'now', title}) => {
  const t = useT(), n = who.length;
  const a0 = 180 * ease((t - 0.6) / (TURN_SECONDS - 1.8));
  const spot = (i: number) => n === 1 ? {x: 540, y: 1430, sc: 1.28} : n === 2 ? {x: 290 + 500 * i, y: 1400, sc: 0.95} : {x: 290 + 500 * (i % 2), y: i < 2 ? 880 : 1480, sc: 0.7};
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <Backdrop floorY={n > 2 ? 880 : n === 1 ? 1430 : 1400} />
        {n > 2 && <rect x={0} y={900} width={W} height={150} fill="#EDE3CC" />}
        {n > 2 && <rect x={0} y={1480} width={W} height={H - 1480} fill="#D8C9A6" />}
        <LampstandStyle people="2027">
          {who.map((id, i) => {
            const P = turnPerson(id), s = spot(i), a = (i % 2 ? -1 : 1) * a0;
            return <LampRig key={id} {...rigOf(P)} x={s.x} y={s.y} scale={s.sc} t={t} weight={false} rim={false}
              {...(style === 'was' ? {yaw: a, yawStyle: 'clean' as const} : {turned: a})} />;
          })}
        </LampstandStyle>
        <Title text={title} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ 2. the side walk */
type Lane = {P: TurnPerson; route: Route; x0: number; y: number; sc: number};
const legOf = (P: TurnPerson) => { const kid = P.rig.age !== undefined && P.rig.age < 16, fit = figureFit({heightK: P.rig.heightK, age: P.rig.age}, kid ? undefined : PROPORTIONS.grown); return {legU: 236 * fit, maxStep: LAMP_STEP_2027 * Math.min(1, fit)}; };
const lane = (who: string, x0: number, x1: number, y: number, sc: number, via: 'front' | 'back', style: 'normal' | 'brisk' | 'stroll' | 'elder' = 'normal'): Lane => {
  const P = turnPerson(who), L = legOf(P), len = (x1 - x0) / sc;
  const route = planRoute({t0: 0.3, x0: 0, legs: [{to: len, style, maxStep: L.maxStep, turnVia: via, pause: 0.25}, {to: 0, style, maxStep: L.maxStep}], legU: L.legU, seed: P.seed});
  return {P, route, x0, y, sc};
};
const SIDE_LANES: Lane[] = [lane('man', 170, 900, 850, 0.6, 'front'), lane('bare', 910, 180, 1470, 0.6, 'back', 'brisk')];
export const SIDE_SECONDS = Math.min(14, Math.max(...SIDE_LANES.map((l) => l.route.tEnd)) + 0.7);
export const Stage7SideWalk: React.FC<{style?: S7Style; title?: string}> = ({style = 'now', title}) => {
  const t = useT();
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <Backdrop floorY={850} />
        <rect x={0} y={880} width={W} height={590} fill="#EDE3CC" />
        <LampstandStyle people="2027">
          {SIDE_LANES.map((l) => {
            const f = routeAt(l.route, t, {sideYaw: style === 'now' ? 90 : 78}), lr = locoRig(f, {scale: l.sc, groundY: l.y, originX: l.x0, turned: style === 'now'});
            return <LampRig key={l.P.id} {...rigOf(l.P)} {...lr} t={t} pose="idle" autoPose={false} darts={false} weight={false} rim={false} acting={[[-1, 'neutral']] as never} />;
          })}
        </LampstandStyle>
        <Title text={title} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ 3. away and toward */
const AWAY_LEN = 2300;
const awayLane = (() => { const P = turnPerson('man'), L = legOf(P); return {P, route: planRoute({t0: 0.2, x0: 0, legs: [{to: AWAY_LEN, style: 'normal', maxStep: L.maxStep}], legU: L.legU, seed: P.seed}),
  place: placeLine2({x: 300, y: 1470, scale: 1.02}, {x: 455, y: 1010, scale: 0.46}, AWAY_LEN)}; })();
const comeLane = (() => { const P = turnPerson('veil'), L = legOf(P); return {P, route: planRoute({t0: 0.2, x0: 0, legs: [{to: AWAY_LEN, style: 'normal', maxStep: L.maxStep}], legU: L.legU, seed: P.seed}),
  place: placeLine2({x: 640, y: 1010, scale: 0.46}, {x: 800, y: 1470, scale: 1.02}, AWAY_LEN)}; })();
export const AWAY_SECONDS = Math.min(12, Math.max(awayLane.route.tEnd, comeLane.route.tEnd) + 0.8);
export const Stage7WalkAway: React.FC<{style?: S7Style; title?: string}> = ({style = 'now', title}) => {
  const t = useT(), now = style === 'now';
  const fa = routeAt(awayLane.route, t), fc = routeAt(comeLane.route, t);
  const la = locoRig(fa, {place: awayLane.place, turned: now}), lc = locoRig(fc, {place: comeLane.place, turned: now});
  const away = <LampRig key="a" {...rigOf(awayLane.P)} {...la} {...(now ? {} : {turn: 0, back: true})} t={t} pose="idle" autoPose={false} weight={false} rim={false} />;
  const come = <LampRig key="c" {...rigOf(comeLane.P)} {...lc} t={t} pose="idle" autoPose={false} weight={false} rim={false} />;
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <Backdrop floorY={940} depth />
        <LampstandStyle people="2027">{la.scale < lc.scale ? [away, come] : [come, away]}</LampstandStyle>
        <Title text={title} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ 4. two people who talk */
/** the steward's line from Cana ("You have kept the good wine until now"), moved to start at 1.2 s of the clip */
const LINE0 = 25.9, LINE1 = 28.06, LINE_AT = 1.2, SHIFT = LINE0 - LINE_AT;
const shifted = (tr: PhoneTrack): PhoneTrack => ({
  words: tr.words.filter((w) => w.e > LINE0 - 0.5 && w.s < LINE1 + 0.5).map((w) => ({...w, s: w.s - SHIFT, e: w.e - SHIFT, ph: w.ph.map((p) => [p[0], Number(p[1]) - SHIFT, Number(p[2]) - SHIFT])})),
  ...(tr.loud ? {loud: {...tr.loud, t0: tr.loud.t0 - SHIFT}} : {}),
});
const SAYS = makePhonemeMouth(shifted(canaPhones as PhoneTrack), {from: LINE_AT - 0.05, to: LINE1 - SHIFT + 0.05});
export const TALK_SECONDS = 6;
export const Stage7Talk: React.FC<{style?: S7Style; title?: string; angle?: number; arm?: 'far' | 'near'; nx?: number; ny?: number}> = ({style = 'now', title, angle = 34, arm = 'far', nx = 60, ny = -330}) => {
  const t = useT(), now = style === 'now', A = turnPerson('man'), B = turnPerson('veil');
  const g = ease((t - 1.15) / 0.7) * (1 - ease((t - 3.5) / 0.9));           // his hand comes up with the words and goes down after them
  const near = now && arm === 'near';                                       // a test: the NEAR arm talks. Looked at 2026-12-26: across the body it reads as a hand on the belly, so the far arm stays
  const nod = ease((t - 3.7) / 0.5) * (1 - ease((t - 4.5) / 0.6));          // she answers with a small nod
  const HANG_L: [number, number] = [-104, -232], HANG_R: [number, number] = [103, -228];
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <Backdrop floorY={1450} />
        <LampstandStyle people="2027">
          <LampRig {...rigOf(A)} x={330} y={1450} scale={1} t={t} rim={false} weight={false} says={SAYS} acting={[[-1, 'neutral'], [1.0, 'peaceful'], [4.2, 'neutral']] as never}
            hands={near ? {l: [mix(HANG_L[0], nx, g), mix(HANG_L[1], ny, g)], r: HANG_R} : {l: HANG_L, r: [mix(HANG_R[0], 150, g), mix(HANG_R[1], -335, g)]}}
            handShape={near ? {l: g > 0.4 ? 'palmUp' : 'relaxed', r: 'relaxed'} : {l: 'relaxed', r: g > 0.4 ? 'palmUp' : 'relaxed'}}
            {...(now ? {turned: angle} : {turn: 0.55, lookX: 0.6})} />
          <LampRig {...rigOf(B)} x={770} y={1450} scale={1} t={t} rim={false} weight={false} pitch={0.07 * nod} acting={[[-1, 'neutral'], [3.6, 'peaceful']] as never}
            hands={{l: HANG_L, r: HANG_R}}
            {...(now ? {turned: -angle, turnedHead: -angle - 2} : {turn: -0.55, lookX: -0.6})} />
        </LampstandStyle>
        <Title text={title} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ 5. turned people who hold a thing */
export const HOLD_SECONDS = 5;
export const Stage7Hold: React.FC<{style?: S7Style; title?: string}> = ({style = 'now', title}) => {
  const t = useT(), now = style === 'now', sway = 5 * Math.sin(t * 0.9);
  const row: {who: string; id: string; a: number; x: number; side: 'l' | 'r'}[] = [
    {who: 'old', id: 'staff', a: 34, x: 210, side: 'l'}, {who: 'bare', id: 'cup', a: -36, x: 560, side: 'r'}, {who: 'veil', id: 'waterJar', a: 32, x: 880, side: 'r'}];
  return (
    <AbsoluteFill>
      <svg width={W} height={H}>
        <Backdrop floorY={1400} />
        <LampstandStyle people="2027">
          {row.map((r) => { const P = turnPerson(r.who);
            return <KitHeld key={r.who} id={r.id} {...P.rig} look={P.rig.look} t={t} x={r.x} y={1400} scale={0.78} seed={P.seed} side={r.side} rim={false} weight={false}
              {...(now ? {turned: r.a + sway} : {turn: 0.5 * Math.sign(r.a)})} />; })}
        </LampstandStyle>
        <Title text={title} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ 6. a crowd, as a still */
export const CROWD: {who: string; a: number; x: number; y: number}[] = [
  {who: 'old', a: -35, x: 170, y: 930}, {who: 'veil', a: 150, x: 420, y: 915}, {who: 'man', a: 62, x: 670, y: 930}, {who: 'hair', a: -100, x: 920, y: 915},
  {who: 'bare', a: 180, x: 140, y: 1480}, {who: 'girl', a: 25, x: 345, y: 1500}, {who: 'cloth', a: -130, x: 560, y: 1480}, {who: 'child', a: 90, x: 775, y: 1500}, {who: 'christ', a: -30, x: 950, y: 1480}];
export const Stage7Crowd: React.FC<{style?: S7Style; title?: string}> = ({style = 'now', title}) => (
  <AbsoluteFill>
    <svg width={W} height={H}>
      <Backdrop floorY={900} />
      <rect x={0} y={960} width={W} height={500} fill="#EDE3CC" />
      <LampstandStyle people="2027">
        {CROWD.map((c) => { const P = turnPerson(c.who);
          return <LampRig key={c.who} {...rigOf(P)} x={c.x} y={c.y} scale={0.62} t={2} weight={false} rim={false} {...(style === 'was' ? {yaw: c.a, yawStyle: 'clean' as const} : {turned: c.a})} />; })}
      </LampstandStyle>
      <Title text={title} />
    </svg>
  </AbsoluteFill>
);

/* ------------------------------------------------------------------------------------------------ 7. stage 5's walks, with turned people */
export type S7Hall = 'behind' | 'beside' | 'quarter';
const {SERVANT, MERCHANT, SIDE_STOP, DOWN, WAY_X, walkTo, subjectOf, shadeLight, sunLight} = STAGE5_PARTS;
type HallClip = {dur: number; angle: 'along' | 'court'; recipe: Recipe; w: ReturnType<typeof walkTo>; light: (cam: Cam3, pos: V3, body: React.ReactNode) => React.ReactNode; opts?: Record<string, string | number>};
const HALL_CLIPS: Record<S7Hall, HallClip> = (() => {
  const w1 = walkTo(SERVANT, SIDE_STOP, DOWN, 12, 6.0, 7501, 'brisk');
  const r1 = followWalker({mode: 'behind', walker: subjectOf(w1, 'the servant'), dir: DOWN, t0: 0, t1: 8, word: w1.arrive, H: 4.7, eyeY: 800, screenX: 305, elev: 7, fov: 54, id: 's7_behind', turned: true,
    why: 'We go with him down the passage and do not know what waits behind the last door: the camera stops when he stops.'});
  const w3 = walkTo(MERCHANT, [WAY_X, 0, -13.2], DOWN, 10, 5.8, 7503, 'normal');
  const r3 = followWalker({mode: 'beside', walker: subjectOf(w3, 'the merchant'), dir: DOWN, side: 1, t0: 0, t1: 7.2, word: w3.arrive, H: 4.2, eyeY: 720, fov: 46, id: 's7_beside', turned: true,
    why: 'He walks the length of the house: the camera travels beside him, the columns pass the lens and the doors pass behind him.'});
  // new with turned people: the camera goes with him from three quarters behind (flat people allowed 15 degrees at most)
  const w4 = walkTo(MERCHANT, [WAY_X, 0, -13.2], DOWN, 10, 5.8, 7503, 'normal');
  const r4 = followWalker({mode: 'behind', walker: subjectOf(w4, 'the merchant'), dir: DOWN, off: 38, t0: 0, t1: 7.2, word: w4.arrive, H: 4.4, eyeY: 760, elev: 5, fov: 50, id: 's7_quarter', turned: true,
    why: 'We go with him and see a little of his face: he is thinking about what he will say at the door.'});
  return {
    behind: {dur: 7.5, angle: 'along', recipe: r1, w: w1, light: shadeLight, opts: {clearFar: 1}},
    beside: {dur: 7, angle: 'court', recipe: r3, w: w3, light: sunLight},
    quarter: {dur: 7, angle: 'along', recipe: r4, w: w4, light: shadeLight, opts: {clearFar: 1}},
  };
})();
export const hallSeconds = (clip: S7Hall) => HALL_CLIPS[clip].dur;
export const hallReport = () => (Object.keys(HALL_CLIPS) as S7Hall[]).map((k) => ({clip: k, turned0: HALL_CLIPS[k].recipe.turnedAt?.(1), turned1: HALL_CLIPS[k].recipe.turnedAt?.(HALL_CLIPS[k].dur - 0.2)}));
export const Stage7Hall: React.FC<{clip?: S7Hall}> = ({clip = 'behind'}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), C = HALL_CLIPS[clip], t = Math.min(C.dur - 1e-3, frame / fps), cam = C.recipe.camAt(t);
  const draw = () => {
    const f = routeAt(C.w.route, t), lr = locoRig(f, {place: routePlace3(cam, C.w.at), turned: true});
    return C.light(cam, C.w.feet(t), <LampRig {...C.w.body} {...lr} t={t} seed={C.w.seed} pose="idle" autoPose={false} weight={false} shadow={false} darts={false} />);
  };
  const chars: Char3[] = [{id: 'walker', pos: C.w.feet(t), render: () => <LampstandStyle people="2027">{draw()}</LampstandStyle>}];
  return (
    <AbsoluteFill style={{background: '#15110D'}}>
      <HeroSetShot def={STAGE5_HALL} angle={C.angle} hour="golden" t={t} camera={cam} characters={chars} shapeShadows={C.angle !== 'court'} opts={C.opts} />
    </AbsoluteFill>
  );
};
