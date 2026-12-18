/* PROP COUPLING — held and carried things with MASS (T3 secondary physics, 2026-12-18; opt-in).

   The owner's most repeated complaints about props were "floating", "falling through", "the hands floating while the table
   kept rising by itself" and "invisible book". Holding rules exist (animation-physics 04, tool-handling); the code to make a
   prop BEHAVE like it has weight did not: today a held prop is glued to the hand (`hold={{l, r}}`) — no lag, no swing, no
   weight transfer at a hand-off, no settle when it is set down. This file adds those, all pure functions of time:

     heldProp      a prop gripped in a hand: firm (staff, sword, codex — the wrist resists, it only lags a little on fast
                   moves), loose (a lamp by its handle, a bundle by its knot — swings) or hanging (a bucket / lantern on a
                   bail — a true pendulum: period 2π√(L/g)).
     handOff       giver → receiver with the 4–8 frame SHARED contact, the receiver's arm dipping as the weight transfers
                   (animation-physics 04 G4), no pop in the prop's position.
     setDown       carry to just above the surface, slow the last 2–5 cm, contact, soft things squash, tippable things
                   rock and settle (low restitution), fingers open after (04 G3). The prop never sinks into the surface.
     loadPosture   the load ladder as numbers (shoulder drop, counter-lean, speed and step multipliers; 04 Part E).
   Gravity is real: pxPerM = 400 × the figure's scale (rig units = 400 / m). */
import {DEG, V2, Xform, clamp, lerp, smoother} from './SimCore';
import {jiggle} from './JiggleBone';

/* ------------------------------------------------ 1. a prop in one hand ------------------------------------------------ */
export type Grip = 'firm' | 'loose' | 'hanging';
export type HeldPropSpec = {
  /** the hand's world transform over time: x/y = the grip point on screen, rot = forearm/hand angle (SVG degrees), s = scale */
  hand: (t: number) => Xform;
  grip?: Grip;
  massKg?: number;           // 0.3 lamp · 1 codex · 2 staff · 10 water jar · 2.5 sword
  /** distance from the grip to the prop's centre of mass, rig units (staff held at the middle ≈ 0; lamp on a bail ≈ 60) */
  comDist?: number;
  /** the prop's groomed angle in the hand frame, degrees (0 = hanging down from the grip) */
  rest?: number;
  pxPerM?: number; fps?: number;
  holy?: boolean;            // holy hands: no wobble (ζ 0.9), smaller lag
};
export type HeldProp = {grip: V2; rot: number; lagDeg: number; com: V2};

/** Pendulum frequency of a hanging load: f = (1/2π)·√(g/L). A lantern on a 15 cm bail ≈ 1.3 Hz; a bucket on a 40 cm rope 0.8 Hz. */
export const pendulumHz = (lengthM: number) => Math.sqrt(9.8 / Math.max(0.02, lengthM)) / (2 * Math.PI);

export function heldProp(t: number, o: HeldPropSpec): HeldProp {
  const g = o.grip ?? 'firm', m = o.massKg ?? 1, s = o.hand(t).s ?? 1;
  const L = Math.max(10, o.comDist ?? (g === 'hanging' ? 60 : 40));
  // firm: the wrist is a stiff spring that softens with mass (f ∝ 1/√m); loose: a weak spring + gravity; hanging: gravity only
  const spec = g === 'firm' ? {hz: 4.2 / Math.sqrt(Math.max(0.3, m)), zeta: o.holy ? 0.95 : 0.55, gravityK: 0.15, maxDeg: o.holy ? 4 : 10}
    : g === 'loose' ? {hz: 1.6, zeta: o.holy ? 0.9 : 0.3, gravityK: 0.8, maxDeg: 30}
    : {hz: 0.05, zeta: o.holy ? 0.6 : 0.08, gravityK: 1, maxDeg: 75};
  const j = jiggle(t, {parent: o.hand, pivot: [0, 0], length: L, rest: o.rest ?? 0, pxPerM: o.pxPerM ?? 400 * s, fps: o.fps, ...spec});
  const H = o.hand(t);
  // a hanging load always hangs plumb at rest, whatever the hand's angle (04 Part I: "it hangs plumb under the grip point")
  const rot = g === 'hanging' ? -j.angle : (H.rot ?? 0) + j.svgRot;
  return {grip: [H.x, H.y], rot, lagDeg: j.svgRot, com: j.tip};
}

/* ------------------------------------------------ 2. the hand-off ------------------------------------------------ */
export type HandOffSpec = {
  /** giver's and receiver's grip points over time (world px) */
  giver: (t: number) => V2; receiver: (t: number) => V2;
  /** the moment of SHARED contact (centre of the overlap), from the word time */
  at: number;
  overlap?: number;          // seconds both hands hold it (default 0.2 = 6 f; holy/solemn 0.3)
  massKg?: number;
  scale?: number;
  /** where on the prop each hand holds it, relative to the prop's origin (px): the giver holds one end, the receiver the other */
  giverOffset?: V2; receiverOffset?: V2;
};
export type HandOff = {pos: V2; holder: 'giver' | 'both' | 'receiver'; giverWeight: number; receiverDip: number; giverRelease: number};
/** Where the prop is (its origin), who holds it, and how much the receiver's hand dips (add `receiverDip` to the receiver's
 *  hand target y as well — the hand and the prop dip TOGETHER as the weight arrives; heavy: also bend the receiver's knees).
 *  `giverRelease` 0..1 = how open the giver's fingers are (use it to switch the giver's hand shape grip → open). */
export function handOff(t: number, o: HandOffSpec): HandOff {
  const ov = o.overlap ?? 0.2, t1 = o.at - ov / 2, t2 = o.at + ov / 2;
  const gO = o.giverOffset ?? [0, 0], rO = o.receiverOffset ?? [0, 0];
  const fromG = (tt: number): V2 => { const h = o.giver(tt); return [h[0] - gO[0], h[1] - gO[1]]; };
  const fromR = (tt: number): V2 => { const h = o.receiver(tt); return [h[0] - rO[0], h[1] - rO[1]]; };
  // the weight moves across the overlap on a smootherstep (no pop); after it the giver's fingers open over 4 frames
  const w = 1 - smoother((t - t1) / Math.max(1e-3, t2 - t1));
  const m = o.massKg ?? 1, s = o.scale ?? 1;
  // receiver dip: the arm sags as the load arrives, then recovers on a spring (≈ 0.25 s), bigger for heavier things
  const dipAmp = clamp(2 + m * 1.6, 2, 22) * s;
  const u = t - t1;
  const dip = u <= 0 ? 0 : u < ov ? dipAmp * smoother(u / ov) : dipAmp * Math.exp(-(u - ov) * 7) * Math.cos((u - ov) * 9);
  const pos: V2 = [lerp(fromR(t)[0], fromG(t)[0], w), lerp(fromR(t)[1], fromG(t)[1], w) + (u > 0 ? dip * (1 - w) : 0)];
  return {pos, holder: t < t1 ? 'giver' : t <= t2 ? 'both' : 'receiver', giverWeight: w, receiverDip: dip, giverRelease: clamp((t - t2) / (4 / 30))};
}

/* ------------------------------------------------ 3. setting something down ------------------------------------------------ */
export type SetDownSpec = {
  /** the carry path of the prop's BASE point (world px) until contact — usually the hand path + the grip offset */
  carry: (t: number) => V2;
  surfaceY: number;          // world y of the table top / floor / altar
  tContact: number;          // the frame it touches (land it on the word)
  material?: 'rigid' | 'tippable' | 'soft' | 'heavy';   // jar/codex · a tall jar or cup · bread, a bag, a bundle · a stone, a chest
  scale?: number; fps?: number;
};
export type SetDown = {pos: V2; contact: boolean; sx: number; sy: number; rock: number; release: number; shake: number};
/** Before contact the prop follows the carry path but SLOWS over the last 2–5 cm (the carry is re-timed so it arrives
 *  gently; heavy things drop the last 1 cm). After contact it stays exactly where it landed (never slides, never sinks).
 *  sx/sy = squash about the base (soft only), rock = degrees (tippable: wobble settle, restitution-like decay),
 *  release 0..1 = the fingers opening (index first) 3–7 frames after contact, shake = px of camera micro-shake (heavy only). */
export function setDown(t: number, o: SetDownSpec): SetDown {
  const s = o.scale ?? 1, fps = o.fps ?? 30, mat = o.material ?? 'rigid';
  const P = o.carry(Math.min(t, o.tContact)), land = o.carry(o.tContact);
  let y = P[1];
  const slowZone = (mat === 'heavy' ? 4 : 14) * s;            // the last ~2–5 cm (rig 400/m: 14 units ≈ 3.5 cm)
  if (t < o.tContact) {
    const gap = o.surfaceY - y;
    // compress the last slowZone: the base approaches on an ease-out (precision), never undershoots the surface
    if (gap < slowZone * 2.5) { const k = clamp(gap / (slowZone * 2.5)); y = o.surfaceY - slowZone * 2.5 * (k * k * (3 - 2 * k)) * (gap > 0 ? 1 : 0); }
  }
  const u = t - o.tContact;
  const contact = u >= 0;
  let sx = 1, sy = 1, rock = 0, shake = 0;
  if (contact) {
    y = o.surfaceY;
    if (mat === 'soft') { const q = 0.08 * Math.exp(-u * 10) * Math.cos(u * 26); sy = 1 - q; sx = 1 / sy; }
    if (mat === 'tippable') rock = 2.4 * Math.exp(-u * 8) * Math.sin(u * 28);          // ≈ 3–6 f wobble
    if (mat === 'heavy') shake = u * fps < 5 ? 4 * Math.pow(1 - (u * fps) / 5, 2) : 0;   // 3–6 px over 5 frames (CLAUDE.md)
  }
  return {pos: [contact ? land[0] : P[0], y], contact, sx, sy, rock, release: clamp((u - 3 / fps) / (4 / fps)), shake};
}

/* ------------------------------------------------ 4. the load ladder as numbers ------------------------------------------------ */
/** animation-physics 04 Part E. `side` = which hand carries a one-hand load (+1 right, −1 left); `front` = load in front.
 *  shoulderDrop rig units (2–5 cm ≈ 8–20 u), lean degrees (+ = toward +x, away from the load), elbowStraight for hanging loads. */
export function loadPosture(massKg: number, o: {oneHand?: boolean; side?: 1 | -1; front?: boolean; back?: boolean} = {}) {
  const m = Math.max(0, massKg);
  const tier = m < 0.5 ? 'feather' : m < 2 ? 'light' : m < 15 ? 'medium' : m < 30 ? 'heavy' : 'veryHeavy';
  const k = clamp((m - 2) / 28);                                // 0 at 2 kg → 1 at 30 kg
  const sd = o.side ?? 1;
  const lean = o.oneHand ? -sd * lerp(0, 10, clamp((m - 2) / 13)) : o.front ? -lerp(0, 8, k) : o.back ? lerp(0, 12, k) : 0;
  return {
    tier,
    shoulderDrop: o.oneHand ? lerp(0, 20, clamp((m - 2) / 13)) : 0,
    lean,                                                       // one-hand: away from the load; front: lean back; back: forward
    freeArmOut: o.oneHand && m >= 5 ? lerp(10, 35, clamp((m - 5) / 10)) : 0,   // degrees the free arm lifts for balance
    elbowStraight: m >= 5,                                      // hanging loads straighten the elbow
    speedMul: m < 5 ? 1 : m < 15 ? 0.75 : m < 30 ? 0.6 : 0.4,
    stepMul: m < 5 ? 1 : m < 15 ? 0.85 : m < 30 ? 0.7 : 0.5,
    kneeBend: m >= 15 ? lerp(6, 18, clamp((m - 15) / 25)) : 0,  // rig units of extra hip drop under load
    tremor: m >= 30 ? 0.6 : 0,                                  // px of fine shake at the limit (hands, held load)
    hitchEvery: o.front && m >= 5 ? 3.5 : 0,                    // seconds between "hitch it back up" bounces (4–6 f)
  };
}

/** A carried load that creeps down and is hitched back up (04 Part E): returns a y offset (rig units, + = lower). */
export function hitchCycle(t: number, every = 3.5, sag = 10, fps = 30) {
  const ph = ((t % every) + every) % every;
  const hitchF = 5 / fps;
  if (ph < hitchF) { const u = ph / hitchF; return sag * (1 - u) - Math.sin(u * Math.PI) * 3; }   // quick lift-and-catch
  return sag * smoother((ph - hitchF) / (every - hitchF));                                      // slow creep down
}

/** The pendulum jiggle of anything hanging from a walking hand (bucket, lamp on a bail, a sling pouch): SVG rotate degrees
 *  about the grip. Real pendulum frequency from the length (pendulumHz), light damping. */
export const hangingSwing = (t: number, hand: (t: number) => Xform, lengthRig: number, o: {fps?: number; zeta?: number} = {}) => {
  const s = hand(t).s ?? 1;
  const j = jiggle(t, {parent: hand, pivot: [0, 0], length: lengthRig, rest: 0, hz: 0.05, zeta: o.zeta ?? 0.06, gravityK: 1, maxDeg: 70, pxPerM: 400 * s, fps: o.fps, window: 3});
  return -j.angle;   // world SVG rotation (plumb = 0)
};
export const DEG_TO_RAD = DEG;
