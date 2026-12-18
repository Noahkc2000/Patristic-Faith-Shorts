/* BACKGROUND LIFE PLANNERS — where every extra walks, stands, grazes or flies, as pure functions of (seed, time)
   (living-world kit, 2026-12-18). The components in BackgroundLife.tsx only DRAW what these return.

   Rules baked in (sources in docs/research/MASTERY_2026-12/04_LIVING_WORLDS.md):
   • every cross has a purpose and a direction; crosses are IRREGULAR ("more and less people"), come in ISLANDS, and are
     COUNTER-crossed (both ways) — DGA "Setting Background";
   • someone is already IN frame when the shot starts ("Start someone in the frame") — pre-rolled, never a stage entrance;
   • 55–70 % walk in groups of 2–3, side by side, and groups walk slower (Moussaïd et al. 2010);
   • opposite directions use different lanes (pass in depth, never through each other); nobody overtakes on the same lane;
   • standing groups make an F-formation (Kendon): bodies turned to a shared centre, the one speaking changes every few seconds;
   • walking speed: the storybook rig's robe limits its step, so a rig extra travels at the rig's own planted-foot speed
     (no skating); far extras (FarPerson, true leg proportions) walk at real speeds 1.1–1.5 m/s.
   Coordinates: ground X (m, right) and Z (m, away from the camera), as in Ground2D / the 3D environment's x/z. */
import {h01, visibleX, type Ground2D} from './Ground2D';
import type {ExtraSpec} from './Extras';
import {GAIT_STYLES, rigGait, personWalk, type GaitName} from '../motion/Gait';

export type P2 = [number, number];
export type WalkPath = {a: P2; b: P2; /** metres between the two directions' lanes (default 0.9) */ laneGap?: number};

/** A crossing path as wide as the frame at depth Z, plus `marginM` each side (add the camera's truck range to it) so
 *  walkers enter and leave just outside the frame. */
export function pathAcross(g: Ground2D, Z: number, marginM = 1.5): WalkPath {
  const v = visibleX(g, Z, marginM);
  return {a: [v.X0, Z], b: [v.X1, Z]};
}

export type Walker = {
  id: string; spec: ExtraSpec; path: WalkPath; dir: 1 | -1;
  /** time the walker is at the path start (dir 1: a, dir −1: b) */
  t0: number;
  /** m/s along the path */
  speed: number;
  /** sideways offset from the path centre line (m) — lane + group slot */
  lateral: number;
  groupId: number; groupSize: number;
  lod: 'rig' | 'far';
  seed: number;
};

const len = (p: WalkPath) => Math.hypot(p.b[0] - p.a[0], p.b[1] - p.a[1]);

/** Real speed (m/s) for a far figure with true proportions: the style's speed scaled by height (Froude-ish √h). */
export const realSpeed = (gait: GaitName, heightM: number) => GAIT_STYLES[gait].speed * Math.sqrt(heightM / 1.75);
/** Planted-foot speed (m/s) of the storybook rig for this gait (feet never skate): rig units/s × metres per rig unit. */
export const rigSpeed = (gait: GaitName, heightM: number, load = 0, maxStep = 160) =>
  personWalk(rigGait(gait, {maxStep}), {load}).walkSpeed * (heightM / 700);

export type CrossOpts = {
  paths: WalkPath[];
  from: number; to: number;
  /** crosses per minute over all paths (DensityPlan.crossesPerMin) */
  perMin: number;
  groupShare?: number;
  /** returns the extra for the i-th walker (castExtras or extraFor) */
  cast: (i: number) => ExtraSpec;
  seed?: number;
  /** decide the drawing LOD from the depth Z (e.g. Z > 14 m → 'far') */
  lodAt?: (Z: number) => 'rig' | 'far';
  /** pre-roll so walkers are already mid-path when the shot starts (default true) */
  startInFrame?: boolean;
  /** background speed factor from the DensityPlan (calm beats → slower) */
  speedK?: number;
  /** fraction of crosses going a→b (0.5 = balanced counter-crosses) */
  bias?: number;
  /** DGA "don't block the long-lens layer": a walker who would pass IN FRONT of one of these (same line of sight from the
   *  camera at camX) during its time window is not sent. `at(t)` = the protected thing's ground position [X, Z]. */
  protect?: {at: (t: number) => P2; halfW: number; from: number; to: number}[];
  camX?: number;
};

/** Plan crosses on the given paths. Deterministic. */
export function planCrossers(o: CrossOpts): Walker[] {
  const seed = o.seed ?? 1, gs = o.groupShare ?? 0.55, out: Walker[] = [];
  const meanGap = 60 / Math.max(0.1, o.perMin);
  let gid = 0, i = 0;
  for (let pi = 0; pi < o.paths.length; pi++) {
    const path = o.paths[pi], L = len(path), Zmid = (path.a[1] + path.b[1]) / 2;
    const lod = o.lodAt ? o.lodAt(Math.min(path.a[1], path.b[1])) : 'rig';
    const lastOnLane: Record<string, {t0: number; speed: number}> = {};
    // pre-roll one full path length (at a slow walk) so someone is already crossing at `from`
    let t = o.from - (o.startInFrame === false ? 0 : L / 0.9) + h01(seed + pi, 1) * meanGap * 0.6;
    let prevDir: 1 | -1 = h01(seed, pi + 50) < 0.5 ? 1 : -1;
    while (t < o.to && i < 400) {
      // islands: sometimes a short gap (people arrive close together), sometimes a long one
      const u = h01(seed * 13 + pi, i * 3 + 7);
      const gap = u < 0.3 ? meanGap * (0.25 + u) : -Math.log(1 - 0.9 * h01(seed + pi * 3, i * 3 + 8)) * meanGap * o.paths.length;
      // counter-crosses: usually the opposite way from the last one on this path
      const dir: 1 | -1 = h01(seed, i * 3 + 9) < (o.bias !== undefined ? (prevDir === 1 ? o.bias * 0.7 : 1 - (1 - o.bias) * 0.7) : (prevDir === 1 ? 0.3 : 0.7)) ? 1 : -1;
      prevDir = dir;
      const n = h01(seed * 5, i * 3 + 10) < gs ? (h01(seed * 7, i) < 0.25 ? 3 : 2) : 1;
      const specs = Array.from({length: n}, (_, k) => o.cast(i + k * 101));
      // a group walks at its slowest member's pace, a little slower again per extra member (Moussaïd 2010)
      const per = specs.map((s) => lod === 'far' ? realSpeed(s.gait, s.heightM) : rigSpeed(s.gait, s.heightM, s.load, s.look.short ? 185 : 160));
      let v = Math.min(...per) * (1 - 0.06 * (n - 1)) * (o.speedK ?? 1);
      const lane = (path.laneGap ?? 0.9) / 2 * (dir === 1 ? -1 : 1);
      const key = `${dir}`;
      const prev = lastOnLane[key];
      if (prev) {
        // never overtake on the same lane: a faster walker behind slows to the one ahead's pace
        const exitPrev = prev.t0 + L / prev.speed;
        if (t + L / v < exitPrev + 1.2) v = Math.min(v, L / Math.max(0.5, exitPrev + 1.2 - t));
        v = Math.max(v, 0.35);
      }
      // protected background action (a boat crossing behind the speakers…): skip this cross if it would cover it
      const L0 = path.a, L1 = path.b, Lx = L1[0] - L0[0], Lz = L1[1] - L0[1], Ll = Math.hypot(Lx, Lz) || 1;
      const blocks = (o.protect ?? []).some((pr) => {
        for (let tt = Math.max(pr.from, t); tt <= Math.min(pr.to, t + L / v); tt += 0.25) {
          const d = (tt - t) * v, u = dir === 1 ? d / Ll : 1 - d / Ll;
          const wx = L0[0] + Lx * u, wz = L0[1] + Lz * u, [ox, oz] = pr.at(tt), cx = o.camX ?? 0;
          if (Math.abs((wx - cx) / wz - (ox - cx) / oz) < pr.halfW / oz + 0.45 / wz) return true;
        }
        return false;
      });
      if (blocks) { i++; t += gap * 0.5; continue; }
      lastOnLane[key] = {t0: t, speed: v};
      for (let k = 0; k < n; k++) {
        out.push({id: `w${pi}_${i}_${k}`, spec: specs[k], path, dir, t0: t + k * 0.12, speed: v,
          lateral: lane + (k - (n - 1) / 2) * 0.55 * (dir === 1 ? 1 : -1), groupId: gid, groupSize: n, lod, seed: seed * 1000 + i * 31 + k});
      }
      gid++; i++;
      t += gap * (n > 1 ? 1.3 : 1);
      void Zmid;
    }
  }
  return out;
}

export type WalkerFrame = {X: number; Z: number; active: boolean; u: number; dist: number; heading: P2; /** screen-ish facing: +1 = to the right (X+), −1 = left */ side: 1 | -1; /** walking away (into depth) */ away: boolean; /** walking toward the camera */ toward: boolean};

/** Where a walker is at time t (u 0..1 along the path; inactive outside it). */
export function walkerAt(w: Walker, t: number): WalkerFrame {
  const L = len(w.path), s = (t - w.t0) * w.speed, u = s / L;
  const [A, B] = w.dir === 1 ? [w.path.a, w.path.b] : [w.path.b, w.path.a];
  const hx = (B[0] - A[0]) / (L || 1), hz = (B[1] - A[1]) / (L || 1);
  const px = -hz, pz = hx;                                   // perpendicular (to the walker's left)
  const uc = Math.max(0, Math.min(1, u));
  const X = A[0] + (B[0] - A[0]) * uc + px * w.lateral, Z = A[1] + (B[1] - A[1]) * uc + pz * w.lateral;
  const depthShare = Math.abs(hz) / (Math.abs(hx) + Math.abs(hz) + 1e-6);
  return {X, Z, active: u >= 0 && u <= 1, u, dist: s, heading: [hx, hz], side: hx >= 0 ? 1 : -1, away: depthShare > 0.6 && hz > 0, toward: depthShare > 0.6 && hz < 0};
}

/* ------------------------------------------------ standing groups (F-formation) ------------------------------------------------ */
export type GroupMember = {spec: ExtraSpec; X: number; Z: number; /** −1..1 face turn toward the group centre (rig `turn`) */ turn: number; back: boolean; flip: boolean; seed: number};
export type StandingGroup = {centre: P2; members: GroupMember[]; /** [start, end, memberIndex] speaking windows */ talk: [number, number, number][]; seed: number};

/** A group of n standing in a ring around `centre` (radius ≈ 0.55–0.8 m), bodies turned in, nobody with the back fully to camera
 *  unless `allowBacks`. A speaking schedule rotates the talker every 2–5 s (and sometimes two overlap briefly — real talk). */
export function planGroup(o: {centre: P2; specs: ExtraSpec[]; seed?: number; from?: number; to?: number; radius?: number; allowBacks?: boolean}): StandingGroup {
  const seed = o.seed ?? 1, n = o.specs.length, r = o.radius ?? (n <= 2 ? 0.55 : 0.75);
  const members: GroupMember[] = o.specs.map((spec, i) => {
    // angles on the ring measured from the camera side: spread across the BACK half for small groups so faces stay visible
    const base = n === 1 ? Math.PI : n === 2 ? (i === 0 ? Math.PI * 0.5 : Math.PI * 1.5) : Math.PI * (0.45 + (1.1 * i) / Math.max(1, n - 1));
    const a = base + (h01(seed, i) - 0.5) * 0.35;
    const X = o.centre[0] + Math.sin(a) * r, Z = o.centre[1] - Math.cos(a) * r * 0.8;   // a = π → behind the centre
    const toCx = o.centre[0] - X, toCz = o.centre[1] - Z;
    const back = !!o.allowBacks && toCz > 0.45 * r;
    const flip = toCx < 0;                                    // faces left (toward the centre on the left)
    const turn = Math.min(0.75, 0.35 + Math.abs(toCx) / (r + 1e-6) * 0.45);
    return {spec, X, Z, turn, back, flip, seed: seed * 100 + i};
  });
  const talk: [number, number, number][] = [];
  let t = (o.from ?? 0) - h01(seed, 9) * 2, k = 0, who = Math.floor(h01(seed, 11) * n);
  while (t < (o.to ?? 60) && k < 200) {
    const d = 1.8 + h01(seed, 20 + k) * 3.2;
    talk.push([t, t + d, who]);
    t += d - (h01(seed, 40 + k) < 0.2 ? 0.35 : -0.25);       // short overlaps / short pauses
    who = (who + 1 + Math.floor(h01(seed, 60 + k) * Math.max(1, n - 1))) % n;
    k++;
  }
  return {centre: o.centre, members, talk, seed};
}
export const speakingNow = (g: StandingGroup, i: number, t: number) => g.talk.some(([a, b, m]) => m === i && t >= a && t < b);
/** who is talking at t (for the listeners' gaze) */
export const talkerAt = (g: StandingGroup, t: number) => g.talk.find(([a, b]) => t >= a && t < b)?.[2] ?? -1;

/* ------------------------------------------------ flocks that drift and graze ------------------------------------------------ */
export type FlockMember = {X: number; Z: number; dir: 1 | -1; graze: boolean; seed: number; moving: boolean};
/** Sheep/goats drifting slowly along `path` (m/s ≈ 0.1–0.3 while grazing), in loose clumps, never in rows. Each animal alternates
 *  grazing (head down, still) with a few steps to catch up. */
export function flockAt(t: number, o: {n: number; path: [P2, P2]; speed?: number; spread?: [number, number]; seed?: number; t0?: number}): FlockMember[] {
  const seed = o.seed ?? 3, sp = o.speed ?? 0.18, [A, B] = o.path, L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
  const s = Math.min(L, Math.max(0, (t - (o.t0 ?? 0)) * sp)), cx = A[0] + (B[0] - A[0]) * s / L, cz = A[1] + (B[1] - A[1]) * s / L;
  const dirX: 1 | -1 = B[0] >= A[0] ? 1 : -1;
  const [sx, sz] = o.spread ?? [3, 1.6];
  return Array.from({length: o.n}, (_, i) => {
    // clumps: 2–3 sub-groups
    const clump = Math.floor(h01(seed, i) * 3), cxo = (h01(seed, 100 + clump) - 0.5) * sx * 1.2, czo = (h01(seed, 110 + clump) - 0.5) * sz;
    const ox = cxo + (h01(seed, 200 + i) - 0.5) * sx * 0.6, oz = czo + (h01(seed, 300 + i) - 0.5) * sz * 0.6;
    // stop-and-go: each animal lags the flock centre and catches up in short walks
    const period = 4 + h01(seed, 400 + i) * 5, ph = ((t + h01(seed, 500 + i) * period) % period) / period;
    const moving = ph > 0.72;
    const lag = (moving ? (1 - (ph - 0.72) / 0.28) : 1) * sp * period * 0.28 * dirX;
    return {X: cx + ox - lag * 0.5, Z: cz + oz, dir: (h01(seed, 600 + i) < 0.85 ? dirX : (-dirX as 1 | -1)), graze: !moving && h01(seed, 700 + i + Math.floor(t / period)) < 0.75, seed: seed * 50 + i, moving};
  });
}

/* ------------------------------------------------ birds in the sky ------------------------------------------------ */
export type BirdKind = 'gull' | 'pigeon' | 'swift' | 'kite' | 'sparrow' | 'raven' | 'heron';
/** wingbeat Hz / gliding share / cruise speed in m/s (pigeon 5.5 Hz solo, Taylor et al. 2019 J R Soc Interface; gulls ≈ 3 Hz with
 *  long glides; kites soar with rare beats; swifts fast flicker; sparrows ≈ 12–15 Hz bounding) */
export const BIRD = {
  gull: {hz: 3.0, glide: 0.6, speed: 9, span: 1.2, color: '#EDEAE4', tip: '#2A2A2A'},
  pigeon: {hz: 5.5, glide: 0.25, speed: 15, span: 0.66, color: '#8A8C96', tip: '#3A3C44'},
  swift: {hz: 9, glide: 0.4, speed: 12, span: 0.42, color: '#2A2622', tip: '#1A1612'},
  kite: {hz: 2.2, glide: 0.88, speed: 7, span: 1.45, color: '#6A4A30', tip: '#2A1E14'},
  sparrow: {hz: 13, glide: 0.35, speed: 9, span: 0.24, color: '#7A5A3A', tip: '#3A2A1C'},
  raven: {hz: 3.6, glide: 0.45, speed: 10, span: 1.2, color: '#1E1C1E', tip: '#0E0C0E'},
  heron: {hz: 2.4, glide: 0.2, speed: 9, span: 1.8, color: '#9EA4AC', tip: '#3A3E44'},
} as const;

export type BirdFrame = {x: number; y: number; heading: number; wing: number; scale: number; i: number};
/** A flock wheeling in screen space around `centre` (px) at apparent distance `ppm` (px per metre). Soaring kinds circle wide and
 *  slow; pigeons wheel together; swifts dart. Deterministic; birds never sync their beats. */
export function birdFlockAt(t: number, o: {kind: BirdKind; n: number; centre: P2; radius: [number, number]; ppm: number; seed?: number; drift?: number}): BirdFrame[] {
  const B = BIRD[o.kind], seed = o.seed ?? 5, out: BirdFrame[] = [];
  const angSpeed = (B.speed * o.ppm) / Math.max(30, o.radius[0]);   // rad/s along the circle (screen)
  for (let i = 0; i < o.n; i++) {
    const together = o.kind === 'pigeon' || o.kind === 'swift' || o.kind === 'sparrow';
    const ph0 = together ? h01(seed, i) * 0.9 : h01(seed, i) * Math.PI * 2;
    const rr = 1 + (h01(seed, 20 + i) - 0.5) * (together ? 0.25 : 0.6);
    const w = angSpeed * (together ? 0.6 : 0.35 + h01(seed, 30 + i) * 0.3) * (h01(seed, 40) < 0.5 ? 1 : -1);
    const a = ph0 + t * w + Math.sin(t * 0.37 + i) * 0.15;
    const x = o.centre[0] + Math.cos(a) * o.radius[0] * rr + (o.drift ?? 0) * t + Math.sin(t * 0.9 + i * 2) * 8;
    const y = o.centre[1] + Math.sin(a) * o.radius[1] * rr + Math.sin(t * 1.3 + i) * 6;
    const heading = (Math.atan2(Math.cos(a) * o.radius[1] * w, -Math.sin(a) * o.radius[0] * w) * 180) / Math.PI;
    // flap bursts between glides: gate on a slow seeded cycle
    const cyc = (t * (0.25 + h01(seed, 50 + i) * 0.2) + h01(seed, 60 + i)) % 1;
    const flapping = cyc > B.glide;
    const beat = Math.sin((t + h01(seed, 70 + i)) * B.hz * Math.PI * 2);
    out.push({x, y, heading, wing: flapping ? beat : 0.15, scale: B.span * o.ppm * (0.9 + h01(seed, 80 + i) * 0.2), i});
  }
  return out;
}

/* ------------------------------------------------ ground birds (pigeons, sparrows, chickens) ------------------------------------------------ */
export type PeckFrame = {X: number; Z: number; dir: 1 | -1; head: number /* 0 up … 1 down (peck) */; hop: number /* m */; seed: number};
/** Birds on the ground: walk a few steps (pigeons bob the head: hold, then thrust), peck, look up, sometimes hop. */
export function peckersAt(t: number, o: {n: number; centre: P2; spread?: number; seed?: number}): PeckFrame[] {
  const seed = o.seed ?? 9, sp = o.spread ?? 1.5;
  return Array.from({length: o.n}, (_, i) => {
    const per = 1.6 + h01(seed, i) * 1.8, ph = ((t + h01(seed, 10 + i) * per) % per) / per, cyc = Math.floor((t + h01(seed, 10 + i) * per) / per);
    const dir: 1 | -1 = h01(seed, 20 + i + cyc) < 0.5 ? 1 : -1;
    const walkDist = 0.18 * Math.min(1, Math.max(0, (ph - 0.5) / 0.4));
    const prevX = (h01(seed, 30 + i) - 0.5) * sp + Array.from({length: cyc % 6}, (_, k) => (h01(seed, 40 + i + k) < 0.5 ? 0.18 : -0.18)).reduce((a, b) => a + b, 0) * 0.5;
    const X = o.centre[0] + prevX + dir * walkDist, Z = o.centre[1] + (h01(seed, 50 + i) - 0.5) * sp * 0.5;
    const head = ph < 0.35 ? Math.max(0, Math.sin((ph / 0.35) * Math.PI * 3)) : ph < 0.5 ? 0 : 0.15 * (Math.sin(ph * 60) > 0 ? 1 : 0);
    const hop = h01(seed, 60 + i + cyc) < 0.08 && ph > 0.5 && ph < 0.7 ? Math.sin(((ph - 0.5) / 0.2) * Math.PI) * 0.12 : 0;
    return {X, Z, dir, head, hop, seed: seed * 10 + i};
  });
}

/** A boat crossing at depth Z from X0 to X1 at `speed` m/s starting at t0 (sails ≈ 1.5–2.5 m/s, oars ≈ 1–1.5). */
export const boatX = (t: number, o: {X0: number; X1: number; speed: number; t0?: number}) => {
  const L = Math.abs(o.X1 - o.X0), s = Math.max(0, (t - (o.t0 ?? 0)) * o.speed);
  return o.X0 + Math.sign(o.X1 - o.X0) * Math.min(L, s);
};
