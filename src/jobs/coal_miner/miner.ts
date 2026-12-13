// JOBS CHANNEL — "Paid for the coal" (coal miner, South Wales 1890). The cast for THIS video and the four work motions the
// command library didn't have yet (animation-commands §"New command"): a real hands-and-knees crawl, lying on the side
// holing (undercutting) with a short pick, shovelling into a tram, and pushing a loaded tram with the body near flat.
// All pure functions of time → Act, same contract as src/jobs/engine/commands.ts.
import type {Look, Pose, V3} from '../rig/Human';
import {armTo, humanSkeleton} from '../rig/Human';
import {Act, Cue, GRIP, worldToUpper, walkHeavy} from '../engine/commands';
import {keyed, hash01} from '../engine/presets';
import {SKIN, mix} from '../rig/style';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const DEG = Math.PI / 180;

/* ------------------------------------------------------------ cast ------------------------------------------------------------ */
/** Dai — a South Wales hewer, 1890: flat cap, collarless flannel shirt, dark wool waistcoat, moleskin trousers, hobnail
 *  boots, moustache. Broad shoulders, thick forearms (a lifetime of the pick). No helmet, no headlamp (those are 20th c.). */
export const DAI: Look = {
  name: 'Dai', heads: 6.2, hh: 100, headW: 0.86, shape: 'square', skin: SKIN.light, iris: '#3A2C22', nose: 'straight',
  hair: 'short', hairColor: '#2B211B', shoulder: 0.8, hip: 0.34, armW: 1.12, legW: 1.06,
  shirt: '#8C7B66', sleeve: 'long', pants: '#6E6152', shoes: '#2C231D', outfit: 'waistcoat', accent: '#3A3532', accent2: '#8E8A80',
  moustache: '#2B211B', hat: 'flatcap', hatColor: '#4B4440', browThick: 1.15,
};
/** The company weigher at the pit-head weighing machine: bowler-less, cap, black coat (suit), ledger. */
export const WEIGHER: Look = {
  name: 'Weigher', heads: 6.0, hh: 100, headW: 0.9, shape: 'egg', skin: SKIN.fair, iris: '#4A5A6A', nose: 'hook',
  hair: 'sidepart', hairColor: '#6B625A', shoulder: 0.74, hip: 0.36, belly: 0.4,
  shirt: '#2E3036', sleeve: 'long', pants: '#33353B', shoes: '#1A1612', outfit: 'suit', accent: '#5A3A32', under: '#EDE8DC', accent2: '#B79A5A',
  moustache: '#5E554D', hat: 'flatcap', hatColor: '#3A3A3E',
};
/** Coal on the skin: k 0..1 darkens the face toward coal-grey (eyes stay white — the miner's look at the end of a shift). */
export const sooty = (L: Look, k: number): Look => ({...L, skin: mix(L.skin, '#3B3430', 0.62 * clamp(k)),
  shirt: mix(L.shirt, '#2E2924', 0.5 * clamp(k)), pants: mix(L.pants, '#2E2924', 0.45 * clamp(k)), hatColor: mix(L.hatColor ?? '#4B4440', '#221E1B', 0.4 * clamp(k)),
  accent: mix(L.accent ?? '#3A3532', '#1E1B19', 0.3 * clamp(k))});

/* --------------------------------------------------------- crawl --------------------------------------------------------- */
/** /crawl-hands-knees — a REAL low-seam crawl (≈ 1 m roof): kneeling with the thighs under the hips, back near level, palms
 *  flat on the floor under the shoulders, head lifted to see ahead. Diagonal gait like a baby/animal walk: right hand, left
 *  knee, left hand, right knee — one limb moves at a time, each one PLANTS on the floor (no sliding), the body glides
 *  between them. prop.hipH = hip height (rig units) so the scene can check the roof. Side view θ ≈ 90. */
export function crawlHandsKnees(t: number, L: Look, o: {t0?: number; tStop?: number; rate?: number; stride?: number; lean?: number} = {}): Act {
  const S = humanSkeleton(L), t0 = o.t0 ?? 0, rate = o.rate ?? 0.75;
  const D = (o.stride ?? 0.3) * S.legLen;
  const c = Math.max(0, Math.min(t, o.tStop ?? Infinity) - t0) * rate;
  const n = Math.floor(c), fr = c - n;
  const limb = (a: number) => n + smooth((fr - a) / 0.25);
  const rH = limb(0), lK = limb(0.25), lH = limb(0.5), rK = limb(0.75);
  const root = c * D;
  const lean = o.lean ?? 74;
  const hipH = S.legSeg * 1.02 + S.ankleH * 0.6;
  const drop = S.legLen - hipH;
  const bob = Math.sin(2 * Math.PI * c * 2) * 3;
  const pelvis: V3 = [Math.sin(2 * Math.PI * c) * 4, drop + bob, 0];
  const body: Pose = {lean, pelvis};
  const kneeBack = -S.legSeg * 0.96;
  const knee = (prog: number, a: number, side: number): V3 => [side * S.hw * 0.05, S.ankleH * 0.4 + Math.sin(Math.PI * clamp((fr - a) / 0.25)) * 7 + 10, prog * D + kneeBack - root];
  const shoulderZ = Math.sin(lean * DEG) * (S.hipY - S.shoulderY);
  const hand = (side: 'l' | 'r', prog: number, a: number) => {
    const lift = Math.sin(Math.PI * clamp((fr - a) / 0.25)) * 16;
    const p: V3 = [(side === 'l' ? 1 : -1) * S.sw * 0.62, -(S.handLen * 0.18 + lift), prog * D + shoulderZ * 0.82 - root];
    return armTo(L, side, worldToUpper(L, body, p), -0.4, 0.3);
  };
  const cues: Cue[] = [];
  for (let k = 0; k <= n; k++) for (const a of [0.22, 0.47, 0.72, 0.97]) { const tc = t0 + (k + a) / rate; if (tc <= t) cues.push({t: tc, kind: 'scrape', gain: 0.35}); }
  return {
    pose: {...body, footL: knee(lK, 0.25, 1), footR: knee(rK, 0.75, -1), armL: hand('l', lH, 0.5), armR: hand('r', rH, 0), handL: 'flat', handR: 'flat',
      headNod: -lean * 0.62, breath: 0.5 + 0.5 * Math.sin(t * 3.2)},
    root: {fwd: root}, cues, prop: {hipH}, expr: 'determined',
  };
}

/* ------------------------------------------------------- holing (lying) ------------------------------------------------------- */
/** Holing: the hewer lies on his side ALONG the bottom of the coal face (back to the camera, like the old engravings) and
 *  undercuts it with SHORT pick strokes from the shoulder and elbow — no room for a swing. Built as an UPRIGHT back-3/4 pose
 *  (θ ≈ 155); the scene rotates the whole figure −90° so he lies on the floor with his head toward screen-left. Arms reach
 *  FORWARD (into the face) at shoulder height; each stroke = a quick 4-f jab into the coal (contact = the hit cue) and a
 *  slower draw back. prop: hand/eye points of the pick in the UPPER frame (see pickPoints). `big` = one bigger backswing
 *  (the pick knocks the roof: "no room to swing it"). */
export function holing(t: number, L: Look, o: {hits: number[]; big?: number}): Act {
  const S = humanSkeleton(L);
  let jab = 0, lift = 0;
  for (const h of o.hits) {
    const big = o.big !== undefined && Math.abs(h - o.big) < 1e-6;
    const back = keyed(t, [[h - 0.42, 0], [h - 0.1, 1, 'windUp'], [h, -0.15, 'strike'], [h + 0.32, 0, 'recover']]);
    jab += back * (big ? 1.7 : 1);
    lift += back * (big ? 1 : 0.25);
  }
  const shY = S.shoulderY;
  const z = (0.62 - 0.16 * jab) * S.armLen;
  const top: V3 = [-S.sw * 0.25, shY - (0.08 + 0.32 * lift) * S.armLen, z];
  const low: V3 = [S.sw * 0.05, shY + (0.1 - 0.25 * lift) * S.armLen, z - 0.2 * S.armLen];
  const cues: Cue[] = o.hits.filter((h) => h <= t + 1).map((h) => ({t: h, kind: 'impact' as const, gain: 0.6}));
  const blink = o.hits.some((h) => t >= h && t < h + 3 / 30) ? 1 : 0;
  // haft runs from the low (butt) hand through the top hand and on into the coal
  const dir: V3 = [top[0] - low[0], top[1] - low[1], top[2] - low[2]];
  const dl = Math.hypot(...dir);
  const u: V3 = [dir[0] / dl, dir[1] / dl, dir[2] / dl];
  const butt: V3 = [low[0] - u[0] * S.handLen * 0.4, low[1] - u[1] * S.handLen * 0.4, low[2] - u[2] * S.handLen * 0.4];
  const eye: V3 = [top[0] + u[0] * S.armLen * 0.55, top[1] + u[1] * S.armLen * 0.55, top[2] + u[2] * S.armLen * 0.55];
  return {
    pose: {armR: armTo(L, 'r', top, 0.1, GRIP), armL: armTo(L, 'l', low, 0, GRIP), handL: 'grip', handR: 'grip',
      footL: [S.sw * 0.05, S.legLen * 0.2, S.legLen * 0.34], footR: [-S.sw * 0.1, S.legLen * 0.1, S.legLen * 0.2], pelvis: [0, S.legLen * 0.04, 0],
      lean: 8, headTurn: -20, headNod: -6, breath: 0.5 + 0.5 * Math.sin(t * 2.4)},
    blink, expr: 'determined', cues, prop: {jab, lift, bx: butt[0], by: butt[1], bz: butt[2], ex: eye[0], ey: eye[1], ez: eye[2]},
  };
}

/* --------------------------------------------------------- shovel --------------------------------------------------------- */
/** Shovelling coal into a tram (side view, θ 90, the tram IN FRONT). Cycle: scoop (blade slides into the pile at the floor,
 *  knees bent, back bent, front hand low near the blade) → lift (legs straighten FIRST, then the back) → throw (a short
 *  forward-up push, the blade turns over the tram's rim) → back for the next. The rear hand stays on the D-grip. The
 *  shovel is placed in the WORLD and the hands are computed from it. prop: bladeX/bladeY (world, rig units), angle (deg). */
export function shovelLoad(t: number, L: Look, o: {t0: number; period?: number; tramTop: number; pileZ: number; tramZ: number}): Act {
  const S = humanSkeleton(L), P = o.period ?? 1.5;
  const c = Math.max(0, t - o.t0) / P, fr = c - Math.floor(c);
  const k = Math.floor(c);
  const K = (pts: [number, number][]) => keyed(fr, pts.map(([u, v], i) => [u, v, i === 0 ? undefined : 'heavyLift'] as [number, number, any]));
  const crouch = K([[0, 0.5], [0.16, 1], [0.38, 1], [0.6, 0.15], [0.82, 0.1], [1, 0.5]]);
  // the REAR hand is on the D-grip near the hip; the haft angle (deg below horizontal, + = blade down) does the rest
  const gz = K([[0, 60], [0.16, 40], [0.36, 30], [0.62, 40], [0.76, 95], [1, 60]]);
  const gy = K([[0, -240], [0.16, -262], [0.36, -215], [0.62, -330], [0.76, -390], [1, -240]]);
  const ang = K([[0, 40], [0.16, 52], [0.36, 40], [0.62, 12], [0.76, -12], [1, 40]]) * DEG;
  const tip = keyed(fr, [[0, 0], [0.66, 0], [0.78, 80, 'push'], [0.92, 10, 'recover'], [1, 0]]);
  const lean = 18 + 30 * crouch;
  const body: Pose = {lean, pelvis: [0, S.legLen * (0.06 + 0.16 * crouch), -S.legLen * 0.05 * crouch]};
  const LH = 340;
  const grip: V3 = [-S.sw * 0.3, gy, gz];
  const along = (k: number): V3 => [-S.sw * 0.3 + S.sw * 0.35 * k, gy + Math.sin(ang) * LH * k, gz + Math.cos(ang) * LH * k];
  const front = along(0.42), blade = along(1);
  const bladeZ = blade[2], bladeY = blade[1];
  const cues: Cue[] = [];
  for (let i = 0; i <= k; i++) {
    const a = o.t0 + (i + 0.2) * P, b = o.t0 + (i + 0.76) * P;
    if (a <= t) cues.push({t: a, kind: 'scrape', gain: 0.7});
    if (b <= t) cues.push({t: b, kind: 'impact', gain: 0.4, note: 'coal into tram'});
  }
  return {
    pose: {...body, armR: armTo(L, 'r', worldToUpper(L, body, grip), -0.3, GRIP), armL: armTo(L, 'l', worldToUpper(L, body, front), -0.3, GRIP), handL: 'grip', handR: 'grip',
      footL: [S.sw * 0.2, 0, S.legLen * 0.2], footR: [-S.sw * 0.2, 0, -S.legLen * 0.14], headNod: -lean * 0.35, breath: 0.5 + 0.5 * Math.sin(t * 3)},
    expr: 'determined', cues, prop: {bladeZ, bladeY, gripZ: grip[2], gripY: grip[1], tip, scoopFull: Math.max(0, Math.min(1, (fr - 0.16) / 0.1)) * Math.max(0, Math.min(1, 1 - (fr - 0.72) / 0.1))},
  };
}

/* -------------------------------------------------------- push tram -------------------------------------------------------- */
/** Pushing a loaded tram (~½ t) along the rails: body near flat (lean ~55°), arms straight, palms flat on the tram's back
 *  edge, legs driving in short heavy steps; the tram starts slow (heavyLift) and rolls on. Hands are WORLD contacts on the
 *  tram (they move with the tram, not the body). prop.tramZ = where the tram's back is (world, from the start spot). */
export function pushTram(t: number, L: Look, o: {t0: number; tramBackY: number; gap?: number; speed?: number}): Act {
  const S = humanSkeleton(L);
  const base = walkHeavy(t, L, {t0: o.t0, load: 'crushing', speed: o.speed ?? 110, carry: 'none', seed: 7});
  const fwd = base.root?.fwd ?? 0;
  const lean = 56;
  const p = base.pose;
  const body: Pose = {lean, pelvis: [p.pelvis![0], p.pelvis![1] + S.legLen * 0.08, -S.legLen * 0.12]};
  const tramZ = fwd + (o.gap ?? S.armLen * 1.62);
  const palm = (side: 'l' | 'r'): V3 => [(side === 'l' ? 1 : -1) * S.sw * 0.5, -o.tramBackY, tramZ - fwd];
  return {
    ...base,
    pose: {...p, ...body, armL: armTo(L, 'l', worldToUpper(L, body, palm('l')), -0.2, 0.3), armR: armTo(L, 'r', worldToUpper(L, body, palm('r')), -0.2, 0.3),
      handL: 'flat', handR: 'flat', headNod: -30, breath: 0.5 + 0.5 * Math.sin(t * 3.6)},
    expr: 'determined', prop: {tramZ},
    cues: [...base.cues, {t: o.t0 + 0.1, kind: 'creak', gain: 0.6}],
  };
}

export const seeded = (s: string, i: number) => hash01(s, i);
