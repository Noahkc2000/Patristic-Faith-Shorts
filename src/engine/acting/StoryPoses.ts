/* STORY POSES (Ultra T14, 2026-12-19; opt-in) - bodies that ACT.

   A story pose is one clear picture of one thought: a wind-up (anticipation), the EXTREME the audience reads, a settle,
   and a hold that keeps living. Each pose is written as key body states; `storyAt(pose, t)` plays it with
     - thought first: the face changes about 6 frames before the body, the eyes and head lead, the hands arrive last;
     - the far hand a few frames behind the near one (no twins);
     - hands that travel on arcs, a small overshoot, then a moving hold (the pose keeps drifting 2 % while it is held);
     - a HOLY version for Christ, the Theotokos, saints and angels (upright, smaller, never fear / rage / collapse).

   Coordinates: the rig's upper-body frame (feet y 0, hips -236, shoulders +-94 at -405, head centre -545 radius 140,
   +x = the side the figure faces). The leading hand is 'r'. Rig facts that shape every pose:
     - a hand reaches 97 to 189 units from its own shoulder; the far hand ('l') only to about the body's centre line;
     - the head is 280 wide: a hand beside the head must be at |x| >= 160, or it sits on the face;
     - a hand that tells the story must be drawn CLEAR of the body's outline (T15 rule 9).
   Check: `npx tsx tools/qa_poses.ts` (reach, timing, holy rules), then the silhouette test on the sheet
   (`tools/qa_silhouette.py`). Guide: docs/research/ULTRA_2026-12/14b_ACTING_BUILD.md. */
import {BodyState, NEUTRAL, REST, P, HandKindName, KNEEL_DROP, SIT_DROP, Plan} from '../MotionLibrary';
import {rigArm} from '../hands/TwoHands';

export type Side = 'l' | 'r';
export type Key = Partial<Omit<BodyState, 'hands' | 'handShape' | 'palmOut'>> & {
  hands?: {l?: P; r?: P};
  shape?: {l?: HandKindName; r?: HandKindName};
  palmOut?: {l?: boolean; r?: boolean};
  /** draw this arm behind the body */
  behind?: {l?: boolean; r?: boolean};
};
export type Timing = {
  /** seconds of wind-up before the move (0 = none: a collapse, a flinch) */
  ant: number;
  /** seconds from the end of the wind-up to the extreme */
  go: number;
  /** how far past the extreme the body goes before it settles (0..0.12) */
  over?: number;
  /** seconds the extreme is held on the sheet / by default */
  hold: number;
  /** seconds back to rest */
  back: number;
};
export type StoryPose = {
  id: string;
  title: string;
  verse?: string;
  /** one line: the thought being acted */
  thought: string;
  group: 'feeling' | 'prayer' | 'meeting' | 'work' | 'wonder';
  /** the wind-up (optional) and the extreme */
  ant?: Key;
  ext: Key;
  /** the face at the extreme, and during the wind-up */
  expr?: string; exprAnt?: string;
  timing: Timing;
  /** how the figure is drawn: 'front' (bows foreshorten) or 'side' (three-quarter, bows rotate); head turn 0..1 */
  view?: 'front' | 'side'; turn?: number;
  /** what leads: 'head' (a look), 'hands', 'hips' (a fall), 'chest' */
  lead?: 'head' | 'hands' | 'hips' | 'chest';
  /** a library action plays under the keys (walks, prostration) */
  plan?: Plan;
  /** holy figures: 'same', a gentler key, another pose's id, or false = never used for a holy figure */
  holy: 'same' | false | {ext: Key; ant?: Key; expr?: string; use?: undefined; /** the holy version is a quiet pose (frame it close) */ quiet?: boolean} | {use: string};
  /** the silhouette is meant to be symmetric (prayer, orans) - the twin check is skipped */
  symmetric?: boolean;
  /** the hands are meant to be ON the body (hand on the heart) - the "hands clear" check is skipped */
  handsOnBody?: boolean;
  /** a QUIET pose: it is read from the head and the face, not from the outline. Frame it medium-close or closer (research 14, check P6). */
  quiet?: boolean;
  /** things the stage draws: a name and where (world rig units of this actor, +x = facing side) */
  props?: (st: BodyState, u: number, t: number) => Record<string, unknown>;
  /** a hand that is out of sight ON PURPOSE in this pose (round a person's back, under water, inside a bag): say why. The
   *  finger counter then notes it instead of failing it. */
  unseen?: {l?: string; r?: string};
  /** the same for the PARTNER's hands */
  unseenPartner?: {l?: string; r?: string};
  /** draw the arms once more OVER the things and the partner (the hands grip something drawn in front of the body) */
  armsOver?: boolean;
  /** held in a hand (the stage knows the names) */
  holds?: {l?: string; r?: string};
  /** a second person the stage draws: who, where (x offset in rig units), and their own key */
  partner?: {who: 'child' | 'adult' | 'elder'; x: number; key: Key; expr?: string; flip?: boolean; front?: boolean; size?: number};
};

/* ------------------------------------------------ curves ------------------------------------------------ */
const c01 = (x: number) => Math.max(0, Math.min(1, x));
/** minimum jerk: slow out, slow in (a reach, a bow) */
const mj = (u: number) => { const x = c01(u); return x * x * x * (10 - 15 * x + 6 * x * x); };
/** the move itself: fast out, a small overshoot at 78 %, back by 100 % */
const snap = (u: number, over: number) => {
  const x = c01(u);
  if (x < 0.78) { const k = x / 0.78; return (1 + over) * mj(Math.pow(k, 0.62)); }       // leaves the wind-up smoothly, fastest at about a third
  const k = (x - 0.78) / 0.22; return 1 + over * (1 - mj(k));
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const F = 1 / 30;

/* ------------------------------------------------ playing a pose ------------------------------------------------ */
export type StoryNow = {
  st: BodyState; shape: {l?: HandKindName; r?: HandKindName}; palmOut?: {l?: boolean; r?: boolean}; behind?: {l?: boolean; r?: boolean};
  expr?: string; phase: 'rest' | 'windup' | 'move' | 'settle' | 'hold' | 'release';
  /** 0..1 how much of the extreme is on screen (for props, partners, sound) */
  u: number;
};
const NUM: (keyof BodyState)[] = ['dx', 'dy', 'lean', 'hinge', 'drop', 'lift', 'headX', 'headY', 'pitch', 'tilt', 'turn', 'lookX', 'lookY', 'eyesClosed', 'hem', 'beard'];
const HEADISH = new Set(['headX', 'headY', 'pitch', 'tilt', 'turn', 'lookX', 'lookY', 'eyesClosed']);

/** the keys a figure really plays (the holy version if asked) */
export function keysOf(pose: StoryPose, holy?: boolean): {ant?: Key; ext: Key; expr?: string; exprAnt?: string; pose: StoryPose} | null {
  if (!holy || pose.holy === 'same') return {ant: pose.ant, ext: pose.ext, expr: pose.expr, exprAnt: pose.exprAnt, pose};
  if (pose.holy === false) return null;
  if ('use' in pose.holy && pose.holy.use) { const o = poseById(pose.holy.use); return o ? keysOf(o, o.holy === 'same' ? false : true) : null; }
  const h = pose.holy as {ext: Key; ant?: Key; expr?: string};
  return {ant: h.ant, ext: h.ext, expr: h.expr ?? pose.expr, exprAnt: undefined, pose};
}

/** total length of a pose played once: wind-up + move + hold + back */
export const poseDur = (p: StoryPose, hold = p.timing.hold) => p.timing.ant + p.timing.go + hold + p.timing.back;
/** the moment the extreme lands (put the WORD here) */
export const poseHit = (p: StoryPose) => p.timing.ant + p.timing.go;

/** the body at time t (seconds from the start of the wind-up). `hold` overrides the held time; `from` = the state before. */
export function storyAt(pose: StoryPose, t: number, o: {holy?: boolean; hold?: number; from?: BodyState} = {}): StoryNow {
  const K = keysOf(pose, o.holy);
  const base: BodyState = o.from ?? NEUTRAL;
  if (!K) return {st: base, shape: {}, phase: 'rest', u: 0};
  const T = K.pose.timing, hold = o.hold ?? T.hold, over = o.holy ? Math.min(0.03, T.over ?? 0.06) : T.over ?? 0.06;
  const tA = T.ant, tG = tA + T.go, tH = tG + hold, tE = tH + T.back;
  const lead = K.pose.lead ?? 'hands';
  // each part has its own clock: what leads is early, what follows is late
  const off = {head: lead === 'head' ? 3 * F : lead === 'hips' ? -2 * F : 1 * F, body: lead === 'hips' ? 2 * F : lead === 'chest' ? 1 * F : 0, hr: lead === 'hands' ? 0 : -2 * F, hl: lead === 'hands' ? -3 * F : -5 * F};
  // wind: 0 -> 1 over the wind-up (the body goes to the wind-up key), then it is carried into the move and is gone by the
  // extreme; g: 0 -> 1 (+ overshoot) over the move, drifts 2 % further through the hold, then back to 0
  const part = (dt: number) => {
    const tt = t + dt;
    const g = tt <= tA ? 0 : tt < tG ? snap((tt - tA) / T.go, over) : tt < tH ? 1 + 0.02 * mj((tt - tG) / Math.max(0.3, hold)) : 1.02 * (1 - mj((tt - tH) / Math.max(0.01, T.back)));
    const w0 = tA <= 0 ? 0 : tt <= 0 ? 0 : tt < tA ? mj(tt / tA) : tt < tG ? 1 : 0;
    return {wind: w0 * (1 - c01(g)), g};
  };
  const ext = K.ext, ant = K.ant ?? {};
  const st: BodyState = {...base};
  const val = (k: keyof BodyState, w: {wind: number; g: number}) => {
    const b = base[k] as number, a = (ant[k as keyof Key] as number | undefined) ?? b, e = (ext[k as keyof Key] as number | undefined) ?? b;
    return lerp(lerp(b, a, w.wind), e, w.g);
  };
  const wHead = part(off.head), wBody = part(off.body), wR = part(off.hr), wL = part(off.hl);
  for (const k of NUM) (st as Record<string, unknown>)[k] = val(k, HEADISH.has(k) ? wHead : wBody);
  // legs: the mode of the extreme as soon as the body starts to sink
  if (ext.legs && wBody.g > 0.02) st.legs = ext.legs;
  if (ext.flip !== undefined && wBody.g > 0.5) st.flip = ext.flip;
  if (ext.back !== undefined && wBody.g > 0.5) st.back = ext.back;
  if (!o.holy) { st.sx = lerp(1, ext.sx ?? 1, wBody.g); st.sy = lerp(1, ext.sy ?? 1, wBody.g); }
  // hands: on arcs (bulging away from the body), each on its own clock
  const b0 = base.hands ?? REST;
  const hand = (side: Side, w: {wind: number; g: number}): P => {
    const b = b0[side], a = ant.hands?.[side] ?? b, e = ext.hands?.[side] ?? b;
    const s0: P = [lerp(b[0], a[0], w.wind), lerp(b[1], a[1], w.wind)];
    const g = w.g, x = lerp(s0[0], e[0], g), y = lerp(s0[1], e[1], g);
    const d = Math.hypot(e[0] - b[0], e[1] - b[1]), bulge = Math.sin(Math.PI * c01(g)) * Math.min(26, d * 0.14);
    return [x + (side === 'r' ? 1 : -1) * bulge * 0.8, y - bulge * 0.35];
  };
  const moving = !!(ext.hands || ant.hands);
  if (moving) st.hands = {l: hand('l', wL), r: hand('r', wR)};
  const on = wR.g > 0.35, onA = wR.g <= 0.35 && wR.wind > 0.4;
  const shape = on ? ext.shape ?? {} : onA ? ant.shape ?? {} : {};
  const u = c01(wBody.g);
  const phase: StoryNow['phase'] = t <= 0 ? 'rest' : t < tA ? 'windup' : t < tA + T.go * 0.78 ? 'move' : t < tG ? 'settle' : t < tH ? 'hold' : t < tE ? 'release' : 'rest';
  const expr = t > tA - 6 * F && t < tH + T.back * 0.4 ? K.expr : t > -2 * F && t <= tA - 6 * F ? K.exprAnt : undefined;
  return {st, shape, palmOut: on ? ext.palmOut : onA ? ant.palmOut : undefined, behind: on ? ext.behind : undefined, expr, phase, u};
}

/* ------------------------------------------------ the library ------------------------------------------------ */
const kneel: Key = {legs: 'kneel', drop: KNEEL_DROP};
const T_SMALL: Timing = {ant: 0.17, go: 0.4, over: 0.05, hold: 1.4, back: 0.7};
const T_MED: Timing = {ant: 0.27, go: 0.5, over: 0.06, hold: 1.4, back: 0.8};
const T_BIG: Timing = {ant: 0.37, go: 0.6, over: 0.07, hold: 1.5, back: 0.9};
const T_SLOW: Timing = {ant: 0.3, go: 1.1, over: 0.02, hold: 1.8, back: 1.2};

export const STORY_POSES: StoryPose[] = [
  /* ---------------- meeting ---------------- */
  {id: 'welcomeArms', title: 'arms open in welcome', verse: 'Luke 15:20', thought: 'He is home!', group: 'meeting', view: 'front', turn: 0.25, lead: 'chest',
    ant: {hands: {l: [-70, -250], r: [70, -250]}, drop: 6, pitch: 0.06}, ext: {hands: {l: [-232, -318], r: [236, -356]}, shape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, lean: 2, pitch: -0.08, tilt: 3},
    expr: 'joy', timing: T_BIG, holy: {ext: {hands: {l: [-214, -300], r: [218, -322]}, shape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, pitch: -0.03}, expr: 'warm'}},
  {id: 'embraceHold', unseenPartner: {r: 'round the other person\'s back'}, title: 'holding someone close', verse: 'Gen 33:4', thought: 'I will not let you go.', group: 'meeting', view: 'side', turn: 0.7, lead: 'chest',
    ant: {hands: {l: [-170, -300], r: [190, -320]}}, ext: {hands: {l: [-6, -330], r: [150, -372]}, shape: {l: 'open', r: 'open'}, behind: {l: true}, lean: 5, hinge: 6, pitch: 0.16, tilt: -6, eyesClosed: 1},
    expr: 'relief', timing: {...T_MED, hold: 3}, holy: {ext: {hands: {l: [-6, -330], r: [150, -372]}, shape: {l: 'open', r: 'open'}, behind: {l: true}, lean: 3, hinge: 4, pitch: 0.1, tilt: -3}, expr: 'warm'},
    partner: {who: 'adult', x: 214, flip: true, key: {hands: {l: [-6, -330], r: [140, -372]}, behind: {l: true}, lean: 5, hinge: 6, pitch: 0.2, tilt: 6, eyesClosed: 1, shape: {r: 'open'}}, expr: 'grief'}},
  {id: 'accuse', title: 'pointing in accusation', verse: 'Matt 26:73', thought: 'YOU were with him.', group: 'meeting', view: 'side', turn: 0.8, lead: 'head',
    ant: {hands: {r: [70, -320]}, lean: -3, pitch: 0.05}, ext: {hands: {l: [-118, -232], r: [258, -392]}, shape: {r: 'point', l: 'fist'}, lean: 3, hinge: 3, pitch: -0.04, lookX: 0.8},
    expr: 'righteousAnger', timing: T_MED, holy: {ext: {hands: {r: [228, -360]}, shape: {r: 'point'}, lean: 2, lookX: 0.6}, expr: 'stern'}},
  {id: 'beckon', title: 'calling someone to come', verse: 'Matt 4:19', thought: 'Come, follow me.', group: 'meeting', view: 'side', turn: 0.6, lead: 'head',
    ant: {hands: {r: [214, -330]}, shape: {r: 'palmUp'}, lean: 2}, ext: {hands: {r: [232, -404]}, shape: {r: 'palmUp'}, tilt: 6, lean: -3, lookX: 0.7, pitch: -0.05},
    expr: 'warm', timing: T_SMALL, holy: 'same'},
  {id: 'kneelBeforeFather', title: 'kneeling to ask forgiveness', verse: 'Luke 15:21', thought: 'I am not worthy.', group: 'meeting', view: 'side', turn: 0.6, lead: 'hips',
    ext: {...kneel, hinge: 16, pitch: 0.5, hands: {l: [-70, -246], r: [156, -262]}, shape: {l: 'open', r: 'palmUp'}, eyesClosed: 0.6, lookY: 0.6},
    expr: 'grief', timing: {ant: 0.1, go: 0.7, over: 0.02, hold: 1.8, back: 1.2}, holy: false},
  {id: 'blessChild', title: 'a hand on a child\'s head', verse: 'Mark 10:16', thought: 'Let them come.', group: 'meeting', view: 'side', turn: 0.5, lead: 'head',
    ant: {hands: {r: [112, -296]}}, ext: {hands: {r: [232, -470]}, shape: {r: 'open'}, hinge: 3, pitch: 0.24, lookX: 0.6, lookY: 0.4, tilt: 4},
    expr: 'warm', timing: T_SLOW, holy: 'same',
    partner: {who: 'child', x: 262, flip: true, key: {pitch: -0.3, lookY: -0.5, lookX: 0.4}, expr: 'smile'}},
  {id: 'layHands', title: 'laying hands on the sick', verse: 'Luke 4:40', thought: 'Be made well.', group: 'meeting', view: 'side', turn: 0.55, lead: 'head',
    ant: {hands: {r: [130, -320]}}, ext: {hands: {l: [-4, -352], r: [206, -486]}, shape: {l: 'open', r: 'open'}, behind: {l: true}, hinge: 4, pitch: 0.26, lookY: 0.4, lookX: 0.5},
    expr: 'gentle', timing: T_SLOW, holy: 'same',
    partner: {who: 'adult', x: 384, flip: true, key: {...kneel, hinge: 22, pitch: 0.4, eyesClosed: 1}, expr: 'prayerful'}},
  {id: 'doubtReach', title: 'reaching out to be sure', verse: 'John 20:27', thought: 'Can it be true?', group: 'meeting', view: 'side', turn: 0.75, lead: 'head',
    ant: {hands: {r: [96, -300]}, lean: -3, pitch: 0.06}, ext: {hands: {l: [-78, -296], r: [238, -316]}, shape: {r: 'point', l: 'fist'}, lean: 3, hinge: 11, pitch: 0.14, lookX: 0.7, lookY: 0.3, tilt: -3},
    expr: 'wonder', exprAnt: 'curious', timing: {ant: 0.4, go: 1.0, over: 0, hold: 1.6, back: 0.9}, holy: false},
  {id: 'giftKneel', title: 'kneeling with a gift', verse: 'Matt 2:11', thought: 'This is for the King.', group: 'meeting', view: 'side', turn: 0.6, lead: 'hips',
    ext: {...kneel, hinge: 10, pitch: 0.3, hands: {l: [-2, -330], r: [176, -336]}, shape: {r: 'palmUp'}, behind: {l: true}, lookY: 0.35, lookX: 0.5},
    expr: 'awe', timing: T_SLOW, holy: 'same', holds: {r: 'giftBox'}},

  /* ---------------- feeling ---------------- */
  {id: 'fallToKnees', title: 'falling to the knees', verse: 'Luke 5:8', thought: 'I cannot stand before this.', group: 'feeling', view: 'front', turn: 0.2, lead: 'hips',
    ext: {...kneel, hinge: 12, pitch: 0.4, hands: {l: [-170, -238], r: [178, -262]}, shape: {l: 'open', r: 'open'}, lookY: 0.3},
    expr: 'awe', timing: {ant: 0, go: 0.45, over: 0.05, hold: 1.6, back: 1.2}, holy: {use: 'kneelPray'}},
  {id: 'lookBack', title: 'turning to look back', verse: 'Luke 22:61', thought: 'What have I done?', group: 'feeling', view: 'side', turn: 0.6, lead: 'head',
    ant: {turn: 0.15, lookX: -0.6}, ext: {turn: -1.5, lookX: -1, tilt: -5, lean: 3, pitch: 0.04, hands: {l: [-128, -246], r: [152, -278]}, shape: {l: 'open'}},
    expr: 'concern', timing: {ant: 0.13, go: 0.55, over: 0.03, hold: 1.5, back: 0.8}, holy: {ext: {turn: -1.4, lookX: -1, tilt: -3}, expr: 'gentle'}, quiet: true},
  {id: 'recoil', title: 'recoiling in fear', verse: 'Matt 14:26', thought: 'What IS that?', group: 'feeling', view: 'side', turn: 0.7, lead: 'chest',
    ant: {hinge: 4, pitch: 0.1}, ext: {dx: -46, lean: -9, hands: {l: [-150, -352], r: [196, -398]}, shape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, pitch: -0.1, headX: -8, lookX: 0.8},
    expr: 'fear', timing: {ant: 0.07, go: 0.27, over: 0.1, hold: 1.3, back: 0.9}, holy: {ext: {dx: -18, lean: -2, hands: {l: [-150, -270], r: [160, -286]}, shape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, pitch: -0.12}, expr: 'awe'}},
  {id: 'shieldEyes', title: 'shielding the eyes from light', verse: 'Acts 9:3', thought: 'Too bright to look at.', group: 'feeling', view: 'side', turn: 0.3, lead: 'hands',
    ant: {pitch: -0.1, lookY: -0.4}, ext: {hands: {l: [-118, -240], r: [176, -560]}, shape: {r: 'open', l: 'open'}, palmOut: {r: true}, lean: -5, turn: -0.5, pitch: 0.3, tilt: -7, eyesClosed: 0.75, dx: -14},
    expr: 'fear', timing: {ant: 0.07, go: 0.3, over: 0.08, hold: 1.4, back: 0.9}, holy: {ext: {hands: {r: [176, -520]}, shape: {r: 'open'}, palmOut: {r: true}, pitch: 0.18, eyesClosed: 0.5, turn: -0.3}, expr: 'awe'}},
  {id: 'tearGarment', title: 'tearing the garment', verse: 'Gen 37:34', thought: 'This cannot be borne.', group: 'feeling', view: 'front', turn: 0.1, lead: 'hands',
    ant: {hands: {l: [-20, -380], r: [24, -384]}, shape: {l: 'fist', r: 'fist'}, pitch: 0.2, hinge: 3}, ext: {hands: {l: [-62, -352], r: [80, -330]}, shape: {l: 'fist', r: 'fist'}, pitch: -0.34, tilt: 6, lean: -2, eyesClosed: 0.8},
    expr: 'grief', timing: {ant: 0.5, go: 0.33, over: 0.08, hold: 1.6, back: 1.1}, holy: false, handsOnBody: true, quiet: true,
    props: (st, u) => ({tear: u})},
  {id: 'weep', title: 'weeping', verse: 'Luke 22:62', thought: 'I am undone.', group: 'feeling', view: 'side', turn: 0.5, lead: 'head',
    ant: {pitch: 0.1}, ext: {hands: {l: [-104, -232], r: [152, -500]}, shape: {r: 'open', l: 'relaxed'}, hinge: 9, pitch: 0.62, tilt: 8, eyesClosed: 1, drop: 8},
    expr: 'grief', timing: {ant: 0.2, go: 0.7, over: 0.02, hold: 1.8, back: 1.1}, holy: {ext: {pitch: 0.4, tilt: 4, eyesClosed: 1, hands: {l: [-30, -322], r: [34, -326]}, shape: {l: 'open', r: 'open'}}, expr: 'grief', quiet: true}, handsOnBody: true},
  {id: 'coverMouth', title: 'a hand over the mouth', verse: 'Job 40:4', thought: 'I have no words.', group: 'feeling', view: 'side', turn: 0.45, lead: 'head',
    ant: {pitch: -0.06, headX: -4}, ext: {hands: {l: [-152, -300], r: [38, -496]}, shape: {l: 'open', r: 'open'}, palmOut: {l: true}, pitch: -0.05, lean: -3, lookX: 0.5, tilt: 4},
    expr: 'shock', timing: {ant: 0.1, go: 0.33, over: 0.06, hold: 1.4, back: 0.8}, holy: false, handsOnBody: true, quiet: true},
  {id: 'struckDown', title: 'struck to the ground', verse: 'Acts 9:4', thought: 'The light threw me down.', group: 'feeling', view: 'side', turn: 0.3, lead: 'chest',
    ant: {lean: -4, pitch: -0.2}, ext: {legs: 'sit', drop: 196, lean: -24, dx: -40, hands: {l: [-178, -300], r: [176, -520]}, shape: {l: 'open', r: 'open'}, palmOut: {r: true}, pitch: -0.3, turn: -0.3, eyesClosed: 0.7},
    expr: 'fear', timing: {ant: 0.07, go: 0.5, over: 0.04, hold: 1.6, back: 1.4}, holy: false},
  {id: 'riseHealed', title: 'rising, healed', verse: 'Acts 3:8', thought: 'I can stand!', group: 'feeling', view: 'front', turn: 0.2, lead: 'chest',
    ant: {...kneel, hinge: 14, pitch: 0.3, hands: {l: [-120, -250], r: [124, -262]}}, ext: {lift: 14, hands: {l: [-226, -470], r: [222, -520]}, shape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, pitch: -0.3, tilt: 4},
    expr: 'joy', timing: {ant: 0.6, go: 0.6, over: 0.08, hold: 1.4, back: 0.9}, holy: false},
  {id: 'beatBreast', title: 'beating the breast', verse: 'Luke 18:13', thought: 'God, be merciful to me.', group: 'feeling', view: 'side', turn: 0.4, lead: 'head',
    ant: {hands: {r: [150, -340]}, shape: {r: 'fist'}}, ext: {hands: {l: [-100, -228], r: [44, -330]}, shape: {r: 'fist'}, pitch: 0.55, hinge: 13, drop: 5, eyesClosed: 1, lookY: 0.7},
    expr: 'grief', timing: {ant: 0.2, go: 0.2, over: 0, hold: 1.6, back: 0.9}, holy: false, handsOnBody: true, quiet: true},
  {id: 'danceJoy', title: 'dancing for joy', verse: '2 Sam 6:14', thought: 'The LORD has done it!', group: 'feeling', view: 'front', turn: 0.3, lead: 'hips',
    ant: {drop: 20, hinge: 5, hands: {l: [-110, -250], r: [120, -260]}}, ext: {lift: 34, lean: 7, hands: {l: [-236, -330], r: [214, -540]}, shape: {l: 'open', r: 'grip'}, palmOut: {l: true}, pitch: -0.22, tilt: 9, sy: 1.03, sx: 0.98},
    expr: 'joy', timing: {ant: 0.2, go: 0.3, over: 0.06, hold: 0.5, back: 0.5}, holy: false, holds: {r: 'tambourine'}},

  /* ---------------- prayer ---------------- */
  {id: 'orans', title: 'praying with open hands', verse: '1 Tim 2:8', thought: 'To You I lift my hands.', group: 'prayer', view: 'front', turn: 0, lead: 'chest', symmetric: true,
    ant: {hands: {l: [-100, -260], r: [100, -260]}, drop: 4}, ext: {hands: {l: [-214, -404], r: [214, -412]}, shape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, pitch: -0.14},
    expr: 'prayerful', timing: T_SLOW, holy: 'same'},
  {id: 'handsLifted', title: 'hands lifted high', verse: 'Ps 63:4', thought: 'I will bless You while I live.', group: 'prayer', view: 'front', turn: 0, lead: 'chest', symmetric: true,
    ant: {hands: {l: [-110, -260], r: [110, -260]}, drop: 5}, ext: {hands: {l: [-204, -548], r: [208, -560]}, shape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, pitch: -0.36, lift: 5, lookY: -0.6},
    expr: 'joy', timing: T_SLOW, holy: {use: 'orans'}},
  {id: 'eyesLifted', title: 'eyes lifted to heaven', verse: 'John 17:1', thought: 'Father, the hour has come.', group: 'prayer', view: 'front', turn: 0, lead: 'head', symmetric: true,
    ext: {hands: {l: [-140, -262], r: [148, -278]}, shape: {l: 'palmUp', r: 'palmUp'}, pitch: -0.9, lookY: -1, headY: -6, lean: -1},
    expr: 'wonder', timing: T_SLOW, holy: 'same', quiet: true},
  {id: 'kneelPray', title: 'kneeling in prayer', verse: 'Luke 22:41', thought: 'Not my will, but Yours.', group: 'prayer', view: 'side', turn: 0.45, lead: 'hips', symmetric: true, handsOnBody: true,
    ext: {...kneel, hinge: 6, pitch: 0.3, hands: {l: [-16, -322], r: [20, -326]}, shape: {l: 'pray', r: 'pray'}, eyesClosed: 1},
    expr: 'prayerful', timing: T_SLOW, holy: 'same'},
  {id: 'headBowed', title: 'head bowed, hands clasped', verse: 'Gen 24:26', thought: 'Thank You.', group: 'prayer', view: 'front', turn: 0.1, lead: 'head', symmetric: true, handsOnBody: true,
    ext: {hands: {l: [-14, -262], r: [18, -266]}, shape: {l: 'grip', r: 'grip'}, pitch: 0.55, hinge: 9, eyesClosed: 1},
    expr: 'prayerful', timing: T_SLOW, holy: 'same', quiet: true},
  {id: 'prostrate', title: 'falling down in worship', verse: 'Matt 2:11', thought: 'My Lord and my God.', group: 'prayer', view: 'side', turn: 0.5, lead: 'hips',
    ext: {}, plan: [{at: 0, do: 'prostrate'}], expr: 'awe', timing: {ant: 0, go: 2.4, over: 0, hold: 1.6, back: 1.3}, holy: {use: 'kneelPray'}},

  /* ---------------- wonder: words with power ---------------- */
  {id: 'commandStill', title: 'commanding the storm', verse: 'Mark 4:39', thought: 'Peace. Be still.', group: 'wonder', view: 'side', turn: 0.6, lead: 'head',
    ant: {hands: {r: [110, -300]}, pitch: 0.04}, ext: {hands: {r: [244, -470]}, shape: {r: 'open'}, palmOut: {r: true}, lean: 1, pitch: -0.1, lookX: 0.7, lookY: -0.2},
    expr: 'serene', timing: {ant: 0.3, go: 0.6, over: 0.02, hold: 1.8, back: 1.0}, holy: 'same'},
  {id: 'sinking', unseen: {l: 'under the water'}, title: 'sinking, reaching up', verse: 'Matt 14:30', thought: 'Lord, save me!', group: 'wonder', view: 'side', turn: 0.6, lead: 'hands',
    ant: {drop: 10, hands: {l: [-126, -258], r: [130, -262]}}, ext: {dy: 150, lean: 6, hands: {l: [-200, -330], r: [196, -566]}, shape: {l: 'open', r: 'open'}, palmOut: {r: true}, pitch: -0.36, lookY: -0.7, lookX: 0.5},
    expr: 'fear', timing: {ant: 0.2, go: 0.6, over: 0.04, hold: 1.4, back: 1.0}, holy: false,
    props: (st, u) => ({water: u})},
  {id: 'dropStone', title: 'letting the stone fall', verse: 'John 8:9', thought: 'I am no better.', group: 'wonder', view: 'side', turn: 0.4, lead: 'head',
    ant: {hands: {r: [176, -548]}, shape: {r: 'grip'}, lean: -3, pitch: -0.1}, ext: {hands: {l: [-100, -226], r: [176, -250]}, shape: {r: 'open'}, pitch: 0.45, lookY: 0.6, hinge: 5, tilt: -4},
    expr: 'grief', exprAnt: 'righteousAnger', timing: {ant: 0.7, go: 0.9, over: 0, hold: 1.6, back: 0.8}, holy: false,
    props: (st, u, t) => ({stone: u})},

  /* ---------------- work ---------------- */
  {id: 'washFeet', title: 'washing feet', verse: 'John 13:5', thought: 'I am among you as one who serves.', group: 'work', view: 'side', turn: 0.5, lead: 'hips',
    ext: {...kneel, hinge: 30, pitch: 0.42, hands: {l: [-6, -300], r: [193, -269]}, shape: {l: 'cup', r: 'cup'}, behind: {l: true}, lookY: 0.6, lookX: 0.4},
    expr: 'gentle', timing: T_SLOW, holy: 'same',
    props: () => ({basin: [214, 0], feet: [214, 0]})},
  {id: 'anoint', title: 'anointing with oil', verse: '1 Sam 16:13', thought: 'The LORD has chosen this one.', group: 'work', view: 'side', turn: 0.55, lead: 'head',
    ant: {hands: {r: [130, -330]}}, ext: {hands: {l: [-104, -232], r: [196, -566]}, shape: {r: 'grip'}, hinge: 2, pitch: 0.0, lookX: 0.6, lookY: 0.1},
    expr: 'solemn', timing: T_SLOW, holy: 'same', holds: {r: 'oilHorn'},
    partner: {who: 'adult', x: 312, flip: true, key: {...kneel, pitch: 0.3, eyesClosed: 1}, expr: 'prayerful'}},
  {id: 'carryBeam', title: 'carrying the cross-beam', verse: 'John 19:17', thought: 'One more step.', group: 'work', view: 'side', turn: 0.5, lead: 'hips',
    ext: {hinge: 22, lean: 4, drop: 16, pitch: 0.4, hands: {l: [-8, -470], r: [178, -470]}, shape: {l: 'grip', r: 'grip'}, behind: {l: true}, lookY: 0.4, tilt: -6},
    expr: 'exhaustion', timing: {ant: 0, go: 0.8, over: 0, hold: 2, back: 1}, holy: {ext: {hinge: 18, lean: 3, drop: 12, pitch: 0.3, hands: {l: [-8, -470], r: [178, -470]}, shape: {l: 'grip', r: 'grip'}, behind: {l: true}, tilt: -4}, expr: 'anguish'},
    props: () => ({beam: 1})},
  {id: 'breakBread', title: 'breaking bread', verse: 'Luke 24:30', thought: 'Take, eat.', group: 'work', view: 'front', turn: 0, lead: 'hands', symmetric: true,
    ant: {hands: {l: [-30, -350], r: [34, -354]}, shape: {l: 'grip', r: 'grip'}, pitch: -0.1}, ext: {hands: {l: [-172, -366], r: [182, -392]}, shape: {l: 'grip', r: 'grip'}, pitch: 0.16, lookY: 0.3},
    expr: 'serene', timing: {ant: 0.6, go: 0.5, over: 0.02, hold: 1.6, back: 0.9}, holy: 'same', holds: {l: 'breadL', r: 'breadR'}},
  {id: 'liftChild', armsOver: true, title: 'lifting a child', verse: 'Mark 9:36', thought: 'Whoever receives one such child…', group: 'work', view: 'side', turn: 0.6, lead: 'hips',
    ant: {hinge: 22, drop: 30, hands: {r: [170, -280]}, pitch: 0.3}, ext: {hands: {l: [-6, -380], r: [206, -342]}, shape: {r: 'open'}, behind: {l: true}, lean: -2, pitch: -0.22, lookX: 0.8, lookY: -0.5, tilt: 5},
    expr: 'warm', timing: {ant: 0.5, go: 0.7, over: 0.03, hold: 1.6, back: 1.0}, holy: 'same',
    partner: {who: 'child', x: 262, flip: true, key: {lift: 250, pitch: 0.15, lookY: 0.3, lookX: 0.5}, expr: 'joy', size: 0.86}},
  {id: 'lambOnShoulders', armsOver: true, title: 'a lamb on the shoulders', verse: 'Luke 15:5', thought: 'I have found my sheep.', group: 'work', view: 'front', turn: 0.2, lead: 'chest', symmetric: true,
    ext: {hands: {l: [-150, -330], r: [154, -340]}, shape: {l: 'grip', r: 'grip'}, pitch: -0.06, tilt: 4, lean: 1},
    expr: 'joy', timing: T_MED, holy: {ext: {hands: {l: [-150, -330], r: [154, -340]}, shape: {l: 'grip', r: 'grip'}, tilt: 2}, expr: 'warm'},
    props: () => ({lamb: 1})},
  {id: 'sowSeed', unseen: {l: 'inside the seed bag'}, title: 'sowing seed', verse: 'Mark 4:3', thought: 'A sower went out to sow.', group: 'work', view: 'side', turn: 0.5, lead: 'hips',
    ant: {hands: {l: [-30, -300], r: [40, -300]}, lean: -2}, ext: {hands: {l: [-30, -296], r: [250, -330]}, shape: {r: 'open', l: 'grip'}, lean: 4, lookX: 0.6, lookY: 0.2, tilt: 3},
    expr: 'peaceful', timing: {ant: 0.33, go: 0.4, over: 0.06, hold: 0.9, back: 0.6}, holy: 'same', handsOnBody: false,
    props: (st, u) => ({seedBag: 1, seeds: u})},
  {id: 'castNet', title: 'casting a net', verse: 'Luke 5:5', thought: 'At Your word I will let down the net.', group: 'work', view: 'side', turn: 0.6, lead: 'hips',
    ant: {lean: -5, hands: {l: [-130, -330], r: [40, -300]}, shape: {l: 'grip', r: 'grip'}, hinge: -4}, ext: {lean: 4, hinge: 8, hands: {l: [-6, -380], r: [248, -452]}, shape: {l: 'open', r: 'open'}, behind: {l: true}, lookX: 0.7, pitch: -0.05},
    expr: 'determined', timing: {ant: 0.5, go: 0.3, over: 0.08, hold: 1.2, back: 0.8}, holy: false,
    props: (st, u) => ({netThrown: u})},
  {id: 'drawWater', title: 'drawing water', verse: 'John 4:7', thought: 'Give me a drink.', group: 'work', view: 'side', turn: 0.5, lead: 'hips',
    ext: {hinge: 12, lean: 2, hands: {l: [-4, -300], r: [168, -360]}, shape: {l: 'grip', r: 'grip'}, behind: {l: true}, pitch: 0.3, lookY: 0.5, lookX: 0.4},
    expr: 'neutral', timing: T_MED, holy: 'same',
    props: () => ({well: [196, 0]})},
];

export const poseById = (id: string) => STORY_POSES.find((p) => p.id === id);
export const poseIds = () => STORY_POSES.map((p) => p.id);
void SIT_DROP;

/* ------------------------------------------------ self-check (maths) ------------------------------------------------ */
/** every face name the rig or the acting layer knows */
const FACES = new Set(['neutral', 'smile', 'surprised', 'serious', 'thinking', 'sad', 'angry', 'fear', 'awe', 'determined', 'relief', 'peaceful', 'concern', 'solemn', 'gentle', 'repose', 'wonder', 'anguish',
  'serene', 'warm', 'joy', 'grief', 'worried', 'afraid', 'shocked', 'stern', 'disgust', 'smug', 'curious', 'confused', 'ashamed', 'prayerful', 'realization',
  'conviction', 'shock', 'skepticism', 'righteousAnger', 'confusion', 'exhaustion', 'humility', 'contempt']);
export type PoseFinding = {id: string; lvl: 'FAIL' | 'WARN'; what: string};
const reachGap = (p: P, side: Side) => { const H = rigArm(p as never, side === 'l' ? -1 : 1).H; return Math.hypot(H[0] - p[0], H[1] - p[1]); };
/** every key of every pose: hands within reach, hands off the face, timing inside the craft ranges, holy rules */
export function auditPoses(): PoseFinding[] {
  const out: PoseFinding[] = [];
  const HOLY_NEVER = new Set(['fear', 'terror', 'righteousAnger', 'contempt', 'shock', 'exhaustion']);
  for (const p of STORY_POSES) {
    const sets: [string, Key | undefined, boolean][] = [['ant', p.ant, false], ['ext', p.ext, false]];
    if (typeof p.holy === 'object' && 'ext' in p.holy) sets.push(['holy ext', p.holy.ext, true], ['holy ant', p.holy.ant, true]);
    for (const [name, k, holy] of sets) {
      if (!k) continue;
      for (const side of ['l', 'r'] as Side[]) {
        const h = k.hands?.[side]; if (!h) continue;
        if (k.behind?.[side]) continue;                                   // drawn behind the body: not seen, not checked
        const g = reachGap(h, side);
        if (g > 4) out.push({id: p.id, lvl: g > 12 ? 'FAIL' : 'WARN', what: `${name}: the ${side} hand is asked ${g.toFixed(0)} units beyond its reach`});
        // the head: centre (0,-545), radius 140, moved by the key's own head offsets (small). A hand ON the face is a fail
        // unless the pose says the hand belongs there.
        const dHead = Math.hypot(h[0], h[1] + 545);
        if (dHead < 118 && !p.handsOnBody) out.push({id: p.id, lvl: 'FAIL', what: `${name}: the ${side} hand sits on the face (${dHead.toFixed(0)} units from the head's centre)`});
      }
      if (holy) {
        if (Math.abs(k.lean ?? 0) > 6) out.push({id: p.id, lvl: 'FAIL', what: `${name}: a holy figure leans ${k.lean} degrees (limit 6)`});
        if ((k.sx ?? 1) !== 1 || (k.sy ?? 1) !== 1) out.push({id: p.id, lvl: 'FAIL', what: `${name}: squash and stretch on a holy figure`});
        if ((k.lift ?? 0) > 0) out.push({id: p.id, lvl: 'FAIL', what: `${name}: a holy figure jumps`});
      }
    }
    for (const e of [p.expr, p.exprAnt, typeof p.holy === 'object' && 'expr' in p.holy ? p.holy.expr : undefined, p.partner?.expr]) if (e && !FACES.has(e)) out.push({id: p.id, lvl: 'FAIL', what: `the rig has no face called '${e}'`});
    if (p.quiet && !p.expr) out.push({id: p.id, lvl: 'FAIL', what: 'a quiet pose is read from the face: give it an expression'});
    const T = p.timing;
    if (T.ant > 0 && (T.ant < 2 / 30 || T.ant > 0.75)) out.push({id: p.id, lvl: 'WARN', what: `wind-up of ${(T.ant * 30).toFixed(0)} frames (craft range 2 to 22)`});
    if (T.hold * 30 < 14) out.push({id: p.id, lvl: 'FAIL', what: `the extreme is held ${(T.hold * 30).toFixed(0)} frames: too short to read (14 or more: 8 to recognise a body's feeling + 6 for the eye to arrive)`});
    // TWIN: two visible hands that mirror each other within 30 units read as one stiff shape (research 14 section 1)
    const eh = p.ext.hands, vis = (sd: Side) => !!eh?.[sd] && !p.ext.behind?.[sd];
    if (eh?.l && eh?.r && vis('l') && vis('r') && !p.symmetric) { const d = Math.abs(eh.l[0] + eh.r[0]) + Math.abs(eh.l[1] - eh.r[1]); if (d < 30) out.push({id: p.id, lvl: 'FAIL', what: `the two hands mirror each other within ${d.toFixed(0)} units (a twin): move one 30 or more, or mark the pose symmetric`}); }
    // HANDS CLEAR: at least one visible story hand must sit outside the body's own outline by 24 units (0.12 of the body width)
    if (!p.handsOnBody && eh) {
      const clear = (h: P) => { const inTorso = Math.abs(h[0]) < 94 + 24 && h[1] > -415 && h[1] < -236 + 24; const inHead = Math.hypot(h[0] - (p.ext.headX ?? 0), h[1] + 545) < 140 + 24; return !inTorso && !inHead; };
      const hs = (['l', 'r'] as Side[]).filter(vis).map((sd) => eh[sd]!);
      if (hs.length && !hs.some(clear)) out.push({id: p.id, lvl: 'FAIL', what: 'no hand reads outside the body outline (every hand is within 24 units of the torso or the head)'});
    }
    if ((T.over ?? 0) > 0.12) out.push({id: p.id, lvl: 'WARN', what: `overshoot ${((T.over ?? 0) * 100).toFixed(0)} % (limit 12 %)`});
    if (p.holy === 'same' && p.expr && HOLY_NEVER.has(p.expr)) out.push({id: p.id, lvl: 'FAIL', what: `holy figures would play the face '${p.expr}'`});
    if (typeof p.holy === 'object' && 'use' in p.holy && p.holy.use && !poseById(p.holy.use)) out.push({id: p.id, lvl: 'FAIL', what: `holy version points at a pose that does not exist: ${p.holy.use}`});
    // the played pose must be smooth: no hand jumps more than 34 units in a frame
    // the played pose must be smooth: a POP is one frame that moves far more than both its neighbours
    for (const sd of ['l', 'r'] as Side[]) {
      const v: number[] = []; let last: P | null = null;
      for (let t = -0.1; t <= poseDur(p) + 0.1; t += 1 / 30) { const h = (storyAt(p, t).st.hands ?? REST)[sd]; if (last) v.push(Math.hypot(h[0] - last[0], h[1] - last[1])); last = h; }
      for (let i = 1; i < v.length - 1; i++) if (v[i] > 30 && v[i] > 2.4 * Math.max(v[i - 1], v[i + 1])) { out.push({id: p.id, lvl: 'FAIL', what: `the ${sd} hand pops ${v[i].toFixed(0)} units in one frame (neighbours ${v[i - 1].toFixed(0)} and ${v[i + 1].toFixed(0)})`}); break; }
      const top = Math.max(...v);
      if (top > 110) out.push({id: p.id, lvl: 'WARN', what: `the ${sd} hand moves ${top.toFixed(0)} units in one frame: needs motion blur (SubframeBlur)`});
    }
  }
  return out;
}
