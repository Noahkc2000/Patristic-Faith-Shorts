/* "Jesus Had No Sins. So Why Was He Baptized?": THE SOUND PLAN, keyed to the picture's own times (T, CUT and the shots' constants).
   Nothing here is a typed second: every cue is a word time, a cut, or read from the data the picture is drawn from:
     - the pour follows the drawn stream itself (`flowAt`, `E` in BaptismOpen.tsx);
     - the footfalls come from the planned walks through src/engine/sound/Foley.ts (`stepsFromRoute`), with the channel's rules
       (`foleyActions`: nothing under the hook sentence, never the same sound twice in 0.12 s, at most four a second);
     - the wing beats are the downstrokes of the drawn dove (`wingFlap`, the numbers the <Dove> uses).
   Export for the mix:  npx tsx tools/baptism_sound_export.ts  ->  src/data/baptism_sound.json, read by tools/sfx_baptism.py.

   `db` of a spot = how far its loudest 50 ms sits UNDER the voice's speech level (10 to 14 = clear, more = quieter because it lands on
   a word). `db` of a bed = its average under the voice, before the 4 dB duck under every spoken word.
   Three walks are module-private in the shots, so they are planned again here with the same numbers; the export script reads the shot
   files and stops if those lines have changed. */
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {planRoute, routeAt} from '../engine/motion/Locomotion';
import {wingFlap} from '../engine/PhysicsEngine';
import {foleyActions, stepsFromRoute, type FoleyAction} from '../engine/sound/Foley';
import {ease, mix, scr} from '../nicholas/NicholasArt';
import {E, WAIST, flowAt} from './BaptismOpen';
import {END as HANDOVER} from './BaptismShotsA';
import {groundH} from './BaptismWorld';
import {CUT, T, baptismFrames, tlB} from './baptismTimes';

export const DUR = baptismFrames / 30;
/** the hook sentence ends here: before it only the voice and the pour */
export const HOOK_END = tlB.end('sinners', 1);
/** the last shot's framing: picture height (m), and the screen x and depth z where the tax collector ends (1) and starts (0) */
const S16 = {H: 4.2, x1: 828, x0: 850, z1: -1.05, z0: -2.75};
/** the lines of the shot files these walks repeat (checked by tools/baptism_sound_export.ts) */
export const MIRRORS: [string, string][] = [
  ['src/baptism/BaptismOpen.tsx', 'STEP_LEN = 340;'],
  ['src/baptism/BaptismOpen.tsx', 'planRoute({t0: 1.24, x0: 0, legs: [{to: STEP_LEN, holy: true} as never], seed: 4})'],
  ['src/baptism/BaptismShotsA.tsx', 'const W0: [number, number] = [0.5, -1.35]'],
  ['src/baptism/BaptismShotsA.tsx', 'planRoute({t0: CUT.c5b - 0.45, x0: 0, legs: [{to: WLEN, holy: true} as never], seed: 6})'],
  ['src/baptism/BaptismShotsA.tsx', 'lay = span(t, CUT.c5 - 0.25, T.jesus4 + 0.28)'],
  ['src/baptism/BaptismShotsA.tsx', 'low = span(t, T.allow + 0.2, T.now + 0.34)'],
  ['src/baptism/BaptismShotsA.tsx', 'const up = span(t, T.tries - 0.1, T.stop + 0.12)'],
  ['src/baptism/BaptismShotsB.tsx', 'const C10 = CUT.c6, C11 = 20.92, C12 = CUT.c7, C13 = T.voice - 0.06'],
  ['src/baptism/BaptismShotsB.tsx', 'mix(0, 1.56, ease((t - C10 - 0.02) / 0.96))'],
  ['src/baptism/BaptismShotsB.tsx', 'const rise = (t: number) => mix(1.5, 0, ease((t - C12 + 0.1) / 0.7))'],
  ['src/baptism/BaptismShotsB.tsx', `H16 = ${S16.H};`],
  ['src/baptism/BaptismShotsB.tsx', `zT = ${S16.z1}, zS = ${S16.z0}; return`],
  ['src/baptism/BaptismShotsB.tsx', `t1: [xAt(c, ${S16.x1}, zT), zT] as Pt, t0: [xAt(c, ${S16.x0}, zS), zS] as Pt`],
  ['src/baptism/BaptismShotsB.tsx', "frameExact(0, [JB[0], 0, JB[1]], H, 1490, yaw, -4.6, 36, 215) as Cam3; return mixCam(at(0, H16), at(-1.8, H16 * 0.97), (t - END) / CUT.b + 1)"],
  ['src/baptism/BaptismShotsB.tsx', "const LEGS16 = [{to: D16, style: 'humble'} as never];"],
  ['src/baptism/BaptismShotsB.tsx', 'const WALK16 = 2.663;'],
  ['src/baptism/BaptismShotsB.tsx', 'planRoute({t0: T.stand2 - WALK16, x0: 0, legs: LEGS16, seed: 9})'],
  ['src/trinity/TrinitySets.tsx', 'wingFlap(t, {hz: 2.4, glide, amp: 40})'],
];

/* ------------------------------------------------------------------ the walks */
/** Jesus to the water's edge (pictures A and B) */
const R1 = planRoute({t0: 1.24, x0: 0, legs: [{to: 340, holy: true} as never], seed: 4});
/** Jesus wading in (B05 b) */
const WLEN = Math.hypot(HANDOVER.jesus[0] - 0.5, HANDOVER.jesus[2] + 1.35) * 400;
const WADE = planRoute({t0: CUT.c5b - 0.45, x0: 0, legs: [{to: WLEN, holy: true} as never], seed: 6});
/** the tax collector coming down into the water (the last shot) */
const TAX = (() => {
  const cam = frameExact(0, [HANDOVER.john[0], 0, HANDOVER.john[2]], S16.H * 0.97, 1490, -1.8, -4.6, 36, 215) as Cam3;
  const xAt = (px: number, z: number) => { let a = -1, b = 1; for (let i = 0; i < 6; i++) { const pa = scr(cam, [a, 0, z]).x, pb = scr(cam, [b, 0, z]).x; if (Math.abs(pb - pa) < 1e-6) break; const n = a + ((px - pa) * (b - a)) / (pb - pa); a = b; b = n; } return b; };
  const t1 = [xAt(S16.x1, S16.z1), S16.z1], t0 = [xAt(S16.x0, S16.z0), S16.z0], D = Math.hypot(t1[0] - t0[0], t1[1] - t0[1]) * 400, legs = [{to: D, style: 'humble'} as never];
  const route = planRoute({t0: T.stand2 - 2.663, x0: 0, legs, seed: 9});
  /** height of the ground under the foot he is setting down (half a step ahead of the body), metres: below 0 it is in the water */
  const y = (t: number) => { const u = Math.min(1, (routeAt(route, t).x + 60) / D), X = mix(t0[0], t1[0], u), Z = mix(t0[1], t1[1], u); return mix(groundH(X, Z), WAIST + 0.06, ease((Z + 1.75) / 0.75)); };
  return {route, y};
})();
const act = (ts: number[], slot: string, id: string): FoleyAction[] => ts.map((t) => ({t, slot, id} as unknown as FoleyAction));
const taxSteps = stepsFromRoute(TAX.route, {from: CUT.c8b, to: DUR - 0.06});
export const steps = {
  edge: stepsFromRoute(R1, {from: 1.24, to: CUT.c2 - 0.05}),
  wade: stepsFromRoute(WADE, {from: CUT.c5b, to: CUT.c6}),
  bank: taxSteps.filter((t) => TAX.y(t) >= 0),
  water: taxSteps.filter((t) => TAX.y(t) < 0),
};
const kept = foleyActions([act(steps.edge, 'step.mud', 'edge'), act(steps.wade, 'water.wade', 'wade'), act(steps.bank, 'step.bank', 'bank'), act(steps.water, 'water.foot', 'water')], {hookEnd: HOOK_END, dur: DUR});
export const foleyReport = kept.report;
const heard = (ids: string) => kept.actions.filter((a) => a.id === ids).map((a) => a.t);

/* ------------------------------------------------------------------ the shots' own moments */
const C11 = 20.92, C12 = CUT.c7, C13 = T.voice - 0.06;
/** first moment after `from` at which `f` passes `v` */
const when = (f: (t: number) => number, v: number, from: number) => { let t = from; while (t < from + 4 && f(t) < v) t += 1 / 120; return t; };
/** the crown of His head goes under: 1.91 m tall, standing 0.42 m deep */
const HEAD_UNDER = when((t) => mix(0, 1.56, ease((t - CUT.c6 - 0.02) / 0.96)), 765 / 400 - 0.42, CUT.c6);
/** the wings come down (the sound of a beat): the fastest moment of each downstroke in the dove's own shot */
export const wingBeats = (() => {
  const w = (t: number) => { const u = Math.min(1, (t - C13) / 0.98); return wingFlap(t, {hz: 2.4, glide: ease((u - 0.72) / 0.28), amp: 40}).wing; }, v = (t: number) => (w(t) - w(t - 1 / 120)) * 120, out: number[] = [];
  for (let t = C13 + 0.02; t < C13 + 1.0; t += 1 / 120) if (v(t) < -60 && v(t) <= v(t - 1 / 120) && v(t) <= v(t + 1 / 120) && !out.some((q) => Math.abs(q - t) < 0.2)) out.push(+t.toFixed(3));
  return out;
})();

export type Cue = {id: string; /** when the thing happens in the picture */ at: number; /** when it is heard (never before `at`) */ t: number; slot: string; n?: number; db: number; dur?: number; fi?: number; fo?: number; /** gain over the clip: [seconds from its start, 0..1] */ env?: [number, number][]; lp?: number; pan?: number; seen: string};
export const cues: Cue[] = [
  // B01: the one sound under the hook, and it follows the drawn stream (it lands 0.17 s after it leaves the hands)
  {id: 'pour', at: 0, t: 0, slot: 'pour', db: 8, dur: 1.5, fi: 0.012, fo: 0.08, env: Array.from({length: 31}, (_, i) => [+(i * 0.05).toFixed(2), +Math.min(1, flowAt(Math.max(0, i * 0.05 - 0.17))).toFixed(3)] as [number, number]), seen: `river water falls from John's cupped hands on the bowed man; the hands stop at ${E.stop} to ${E.still} s and the stream dies with them`},
  {id: 'drips', at: E.man, t: HOOK_END + 0.05, slot: 'drips', db: 17, dur: 0.85, fo: 0.2, seen: "the last drops leave John's hands and the bowed man's hair (held back until the hook sentence is over)"},
  ...heard('edge').map((t, i): Cue => ({id: `edge${i + 1}`, at: t, t, slot: 'mud', n: 1 + (i % 2), db: 13, dur: 0.4, fo: 0.12, seen: "Jesus's step down the mud to the water's edge (planned footfall)"})),
  // B03
  {id: 'handUp', at: T.tries - 0.1, t: T.tries - 0.06, slot: 'runoff', db: 7, dur: 1.5, fo: 0.4, seen: "John's dripping hand comes up between them: water runs off the forearm"},
  // B04
  {id: 'armDown', at: T.allow + 0.2, t: T.allow + 0.26, slot: 'cloth', n: 1, db: 10, dur: 0.75, fo: 0.25, seen: "Jesus lowers John's wrist: wet hair cloth and wool as the arm comes down"},
  // B05
  {id: 'cloak', at: CUT.c5, t: CUT.c5 + 0.02, slot: 'cloak', db: 8.5, dur: 0.75, fo: 0.3, seen: 'the blue cloak is laid over the tamarisk limb and settles'},
  ...heard('wade').map((t, i): Cue => ({id: `wade${i + 1}`, at: t, t, slot: 'wade', n: 1 + (i % 4), db: i === 3 ? 18 : 9, dur: i === 3 ? 0.55 : 0.95, fo: 0.4, seen: 'Jesus wades in: each planned footfall pushes the water'})),
  // B06: the hero moment has no words, so its sounds may be heard; still soft
  {id: 'under', at: CUT.c6 + 0.02, t: CUT.c6 + 0.03, slot: 'body', db: 10, dur: C11 - CUT.c6 + 0.02, fi: 0.12, fo: 0.1, seen: "He goes down under John's hand: a body lowered into water, no splash"},
  {id: 'closes', at: HEAD_UNDER, t: HEAD_UNDER + 0.01, slot: 'swallow', db: 10, dur: 0.7, fi: 0.02, fo: 0.35, seen: 'the water closes over His head'},
  {id: 'bubble', at: C11 + 0.45, t: C11 + 0.46, slot: 'bubble', db: 16, dur: 0.4, fo: 0.2, lp: 1200, seen: 'the last small bubbles rise'},
  // B07
  {id: 'rise', at: C12, t: C12 + 0.02, slot: 'surface', db: 9, dur: 0.6, fi: 0.03, fo: 0.3, seen: 'He comes up through the surface'},
  {id: 'streams', at: C12 + 0.1, t: C12 + 0.24, slot: 'stream', db: 15, dur: 1.75, fi: 0.1, fo: 0.8, seen: 'water streams from His hair and shoulders, then thins'},
  ...wingBeats.map((t, i): Cue => ({id: `wing${i + 1}`, at: t, t: t + 0.01, slot: 'wing', n: 1 + (i % 2), db: i === 2 ? 11 : 7, dur: 0.2, fi: 0.02, fo: 0.09, pan: 0.2, seen: "a downstroke of the dove's wings"})),
  // B08
  ...heard('bank').map((t, i): Cue => ({id: `bank${i + 1}`, at: t, t, slot: 'mud', n: 1 + (i % 2), db: 12, dur: 0.35, fo: 0.12, pan: 0.2, seen: 'the tax collector comes down the bank (planned footfall)'})),
  ...heard('water').map((t, i): Cue => ({id: `foot${i + 1}`, at: t, t, slot: 'wade', n: 2 + (i % 3), db: 16, dur: 0.9, fo: 0.35, pan: 0.2, seen: 'the tax collector steps down into the water beside Jesus'})),
].sort((a, b) => a.t - b.t);

/* ------------------------------------------------------------------ the places */
export type Bed = {slot: string; from: number; to: number; db: number; xf: number; lp?: number; pan?: number; what: string};
const RIVER = HOOK_END + 0.02;
export const beds: Bed[] = [
  {slot: 'bed.ripples', from: RIVER, to: C11, db: 20, xf: 0.4, what: 'the slow river: small ripples at the bank'},
  {slot: 'bed.river', from: RIVER, to: C11, db: 25, xf: 0.4, what: 'the moving river, farther out'},
  {slot: 'bed.reeds', from: RIVER, to: C11, db: 26, xf: 0.6, what: 'a light cold wind in reeds and grass'},
  {slot: 'bed.voices', from: CUT.c2, to: CUT.c5b, db: 30, xf: 0.7, lp: 1700, pan: 0.25, what: 'a few low voices far back on the bank (before the turn only)'},
  {slot: 'bed.under', from: C11, to: C12, db: 18, xf: 0.09, lp: 900, what: 'under the water: the same river, muffled'},
  {slot: 'bed.ripples', from: C12, to: DUR, db: 20, xf: 0.12, what: 'the river comes back, clear and near'},
  {slot: 'bed.river', from: C12, to: DUR, db: 25, xf: 0.12, what: 'the moving river'},
  {slot: 'bed.reeds', from: C12, to: T.opens, db: 27, xf: 0.35, what: 'the wind; it eases as the sky opens'},
  {slot: 'bed.reeds', from: CUT.c8, to: DUR, db: 31, xf: 0.8, what: 'a breath of wind in the reeds in the new light'},
];
/** the one swallowed word ("I am well pleased"): the beds and the score step back for it */
const IAM = tlB.at('I am', 27);
/** the Silence Rule and the thinning: extra dB on all beds, straight lines between the points */
export const bedShape: [number, number][] = [
  [0, 0], [21.5, 0], [C12 - 0.45, -7], [C12 - 0.03, -9], [C12 + 0.1, -3], [T.opens, 0], [IAM - 0.25, 0], [IAM - 0.08, -4], [IAM + 0.15, -4], [IAM + 0.35, 0],
  [T.way + 0.2, 0], [T.he - 0.4, -5], [T.he, -5], [T.went, -3], [T.we, -3], [T.stand2, -7], [T.stand2 + 0.36, -7], [DUR, -3],
];

/* ------------------------------------------------------------------ the score: take 2, started so that its rising phrase lands on "opens" */
export const score = {
  file: 'public/sfx_lib/scores/baptism_score_v2.mp3',
  /** the flute's third entry in the file (seconds); it is placed just after the word "opens" begins */
  onset: 26.6, lands: T.opens + 0.04,
  /** dB over the video's clock */
  shape: [
    [0, -34], [HOOK_END, -34], [CUT.b + 0.5, -8], [CUT.c2, -3], [CUT.c3, 0], [CUT.c5b, 0],
    [CUT.c6, -2], [C11, -14], [T.opens - 0.1, -14], [T.opens + 0.25, 0], [T.withWhom, 0], [IAM - 0.12, -11], [IAM + 0.12, -11], [T.well + 0.1, -4], [T.well + 0.8, 0], [CUT.c8, 0], [T.way, -1], [T.he - 0.1, -8], [T.stand1, -6], [T.we, -6], [T.stand2, -9], [T.stand2 + 0.4, -9], [DUR, -6],
  ] as [number, number][],
};
