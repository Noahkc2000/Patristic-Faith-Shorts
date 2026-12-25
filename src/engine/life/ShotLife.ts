/* =====================================================================================================================
   ShotLife — ONE call that makes everybody in a shot alive (stage 2 "how alive the people are", 2026-12-25). OPT-IN. Pure.

   PLAIN WORDS: you say who is in the shot, where their faces are, what is heard (the narrator, or a line one of them says) and
   where the attention goes. From each person's CARD (LifeCard.ts) this works out who looks where and when, who nods, who
   shifts the weight, whose hand moves, how fast each one breathes and blinks, and it takes care that no two people ever start
   a move on the same moment. It invents no new way of drawing: it drives the engines that were built and never used
   (conversation, FaceLife, GazeEngine, BlinkModel, Breath, Backchannel, HeadMoves, Mannerisms, Spine, Gesture).

   USE (once, outside the component; seconds are the video's own seconds)
     const L = shotLife({from: 12.4, until: 20.4,
       people: {jesus: {seed: 61, holy: true, facing: 1, at: [330, 700]},
                peter: {seed: 11, card: 'labourer', facing: -1, at: [700, 760]},
                john:  {seed: 27, card: 'youth', facing: -1, at: [900, 720], mantle: true}},
       narration: {words: WORDS.filter((w) => w.start > 12 && w.start < 21), stress: ['water']},
       focus: [[12.4, 'jesus'], [16.1, [520, 1500]]],            // everybody turns to the jars at 16.1, each after their own delay
       events: [{t: 18, who: 'peter'}], quiet: [[18.6, 20.4]]});
     <LampstandStyle people="2027"> … <LampRig look={PETER} t={t} seed={11} flip alive={L.peter} … /> … </LampstandStyle>
     console.log(L.$report()); L.$check → [] when nothing is wrong

   WHAT IT NEVER DOES
     • a mouth moves only from that person's OWN `turns`; the narrator moves nobody's mouth.
     • a holy person gets `holyGuard` after every card and override: no startle, no fidget, no nod on every phrase, eyes that
       glide and rest, one slow gesture a sentence at most.
     • inside `quiet` only breath, eyes, lids and blinks live.

   THE NUMBERS: docs/research/CHARACTERS_2026-12/02_raw_life_research.md (S = source number there).
   ===================================================================================================================== */
import {conversation, type Party, type Turn} from '../face/Conversation';
import {makeFaceLife, type FaceLifePlan} from '../face/FaceLife';
import {makeGazeTrack, type GazeSegment, type GazeTarget, type HeadStyle, type XY} from '../face/GazeEngine';
import {BLINK_PROFILE, blinkEvents} from '../face/BlinkModel';
import {BREATH_PROFILE} from '../face/Breath';
import {stressEvents, type AUCue, type AURecipe} from '../face/AUFace';
import type {HeadCue} from '../face/HeadMoves';
import type {BeatCue, BeatOut} from '../face/FaceBeats';
import {clamp, phrasesOf, rand01, randLogNormal, type Word} from '../face/faceMath';
import {flowTime, MANNERISMS, mannerismPlan, type MannerismEvent, type MannerismName, type MannerismPlan, type Persona} from '../motion/Mannerisms';
import type {StanceKey} from '../motion/Spine';
import {cuesFromWords, gesturePlan, type GestureCue, type GestureKind, type GesturePlan} from '../motion/Gesture';
import {cardFor, checkCast, HOLY_CARD, holyGuard, lifeCard, LIFE_PRESETS, type LifeCard} from './LifeCard';

export type FaceLife = ReturnType<typeof makeFaceLife>;

export type ShotPerson = {
  seed: number;
  /** default: cardFor({seed, holy}) */
  card?: LifeCard | keyof typeof LIFE_PRESETS;
  holy?: boolean;
  /** +1 faces screen-right (default), −1 screen-left */
  facing?: 1 | -1;
  /** where this person's FACE is on screen, px (1080 x 1920). Used to work out who looks where. */
  at?: [number, number];
  /** where the OTHERS look when they look at this person, px (default: `at`). Someone nearer the camera is lower on the SCREEN but not
   *  lower in the world: with `at` alone a man of the same height is looked DOWN at, under heavy lids. Give `seenAt` at the looker's
   *  own eye height, a little out to the side. Leave it out for a child or a kneeling person: they really are lower. */
  seenAt?: [number, number];
  /** years, and man or woman: they choose the habits that fit (no belt pose for a child or a woman, no beard to stroke) and, when no
   *  `card` is given, the card. Left out, they are read from the card's name where it says so ('child', 'mother', 'king' ...). */
  age?: number; sex?: 'm' | 'f';
  /** drawn from behind: no habit of the hands and no talking hands (they would be drawn in front of the back): breath, head, weight */
  back?: boolean;
  /** seconds at which this person nods. The engine gives each nod its size and shape, and leaves out the nods it would have chosen itself.
   *  A nod never falls while the person looks away or down: it waits until the eyes are back. */
  nod?: number[];
  /** the resting face (an AU recipe name from AUFace.ts) and its strength; default 'serene' for holy, else 'curious' */
  base?: string; baseK?: number;
  /** what this person feels and when [seconds, recipe, strength], and the story beats (FaceBeats.ts) */
  feel?: [number, string, number?][]; beats?: BeatCue[];
  /** default 'listener' when there is narration or a turn, else 'waiting' */
  role?: 'listener' | 'waiting' | 'praying' | 'walking';
  /** 'busy' = the scene places the hands itself: no mannerisms and no gestures from here */
  hands?: 'free' | 'busy';
  /** 'bare' = no weight-on-one-leg stance (a bare-legged soldier looked as if he was tipping over) */
  legs?: 'robe' | 'bare';
  mantle?: boolean;
  /** a beard that covers the chest: no hand on the chest (it lay half hidden under the beard, a loose palm) */
  longBeard?: boolean;
  /** this person's own looks: [second, a person's id or a screen point] */
  look?: [number, string | [number, number]][];
  /** ONE small thing of the hands this scene wants at this second (a name from Mannerisms.ts); it takes the place of a habit that lies there */
  does?: [number, MannerismName][];
};
export type ShotLifeSpec = {
  from?: number; until: number; fps?: number;
  people: Record<string, ShotPerson>;
  /** the narrator: everyone hears it, nobody says it */
  narration?: {words: Word[]; stress?: string[]};
  /** quoted lines said BY a person on screen */
  turns?: Turn[];
  /** where the group's attention goes and when */
  focus?: [number, string | [number, number]][];
  /** something happens: the others react, late, small, and one after another */
  events?: {t: number; who?: string; at?: [number, number]; big?: boolean}[];
  /** stretches where only breath, eyes and blinks live */
  quiet?: [number, number][];
};
export type LifeStart = {t: number; kind: 'look' | 'head' | 'hand' | 'weight' | 'gesture'};
export type PersonLife = {
  id: string; card: LifeCard; holy: boolean;
  fl: FaceLife;
  mann?: MannerismPlan;
  stance?: StanceKey[];
  gestures?: GesturePlan;
  timetable: {t: number; what: string}[];
  /* ---- what LampRig also reads ---- */
  seed: number; facing: 1 | -1; legs: 'robe' | 'bare';
  /** seconds one change of the standing leg takes */
  stanceDur: number;
  /** a small lean toward the one who speaks: [second, degrees toward the faced side] */
  lean?: [number, number][];
  /** every moment something of this person STARTS to move (for the checks) */
  starts: LifeStart[];
};
export type ShotLifeResult = Record<string, PersonLife> & {$report: () => string; $check: string[]; $spec: ShotLifeSpec};

/* ------------------------------------------------ who looks where ------------------------------------------------ */
/** Screen pixels → look units (1 unit = 30° of eye), in the person's own facing (x + = the way they face, y + = down).
 *  Two people on a phone screen stand about 300 to 600 px apart, and a drawn 3/4 face that looks at its neighbour turns its gaze
 *  15 to 23°, so 300 px = 0.51 and 600 px = 0.75; beyond that it flattens out and never passes 0.85 (26°), well inside the ±35°
 *  the eye can go in GazeEngine (and the ±1 the rig can draw). Down is flatter: 300 px = 0.29, never past 0.6 (18°). */
export const lookFrom = (me: [number, number], to: [number, number], facing: number): XY =>
  [facing * 0.85 * Math.tanh((to[0] - me[0]) / 430), 0.6 * Math.tanh((to[1] - me[1]) / 560)];

/** where the HEAD goes for a gaze at `g`: nothing for a small look, more and more for a wide one (Freedman & Sparks), and more
 *  for a "head mover" (S16). At phone size a head turn tells more than an eye move, so it starts earlier than in life (OURS). */
/** the most a holy person's EYES turn (look units: 0.25 = 7.5° aside, 0.15 = 4.5° down); the head carries the rest, slowly, and the
 *  upper lid never covers more than about a fifth of the eye. Lowered lids and eyes in the corner read as tired, bored or sly. */
const HOLY_EYE = {side: 0.25, down: 0.15, up: 0.15}, HOLY_LID = 0.1, LID = 0.06;
const headForHoly = (g: XY): XY => [Math.sign(g[0]) * Math.max(0, Math.abs(g[0]) - 0.19), Math.sign(g[1]) * Math.max(0, Math.abs(g[1]) - 0.1)];
/** a feeling in which the lids may sink (the guard on the lids steps aside) */
const LOW_LIDS = /pray|grief|sorrow|weep|tear|awe|worship|repent|humil/i, LOW_LIDS_ALL = /pray|grief|weep|tear|worship|repent|exhaust|sleep/i;

const headFor = (g: XY, mover: number): XY => {
  const deg = Math.hypot(g[0], g[1]) * 30, share = clamp((deg - 5) / 14) * (0.34 + 0.4 * mover);
  let hx = g[0] * share;
  if (Math.abs(g[0] - hx) > 0.5) hx = g[0] - 0.5 * Math.sign(g[0]);          // the eyes never sit in the corner
  return [hx, g[1] * share * 0.8];
};
const mixXY = (a: XY, b: XY, k: number): XY => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

/* ------------------------------------------------ is this face still? ------------------------------------------------ */
const HALF = 5;                       // the same window as tools/qa_life.py: a third of a second, 5 frames to either side
/** per frame: can anything on this face or head be SEEN to move? (the thresholds of tools/qa_life.py) */
export function faceMoves(fl: Pick<FaceLife, 'at'>, from: number, until: number, fps = 30, back = false): boolean[] {
  const N = Math.max(1, Math.round((until - from) * fps)), rows: number[][] = [];
  const F0 = {bl: [0, 0, -7], br: [0, 0, -7], lid: [0.12, 0, 0], pupil: 15, m: [20, 4, 0, 0]} as Parameters<ReturnType<FaceLife['at']>['facePost']>[0];
  for (let i = 0; i < N; i++) {
    const f = fl.at(from + i / fps), p = f.facePost(F0);
    if (back) { rows.push([(f.pitch * 25) / 2, f.tilt / 2]); continue; }      // from behind only the nod and the tilt of the head show
    rows.push([f.aim[0] / 0.1, f.aim[1] / 0.1, p.lid[0] / 0.06, p.lid[1] / 3, p.bl[0] / 2, p.bl[1] / 2, p.br[0] / 2, p.br[1] / 2, p.m[0] / 2, p.m[1] / 2, p.m[2] / 2,
      (f.turn * 40) / 2, (f.pitch * 25) / 2, f.tilt / 2, (f.life.blink ?? 0) / 0.5]);
  }
  return rows.map((_, i) => {
    const w = rows.slice(Math.max(0, i - HALF), i + HALF + 1);
    return rows[0].some((_c, d) => { let lo = Infinity, hi = -Infinity; for (const r of w) { if (r[d] < lo) lo = r[d]; if (r[d] > hi) hi = r[d]; } return hi - lo >= 1; });
  });
}
const runsOf = (flags: boolean[], v: boolean): [number, number][] => {
  const out: [number, number][] = []; let s = -1;
  flags.forEach((x, i) => { if (x === v && s < 0) s = i; if (x !== v && s >= 0) { out.push([s, i - 1]); s = -1; } });
  if (s >= 0) out.push([s, flags.length - 1]);
  return out;
};
/** the stretches where a whole face is still: [first second, last second, frames], as qa_life counts them */
export const faceHolds = (moves: boolean[], from: number, fps = 30): [number, number, number][] => runsOf(moves, false).map(([a, b]) => {
  const x = Math.max(0, a - HALF), y = Math.min(moves.length - 1, b + HALF);
  return [from + x / fps, from + y / fps, y - x + 1];
});

/* ------------------------------------------------ small helpers ------------------------------------------------ */
const SEP = 4;                        // frames between two people's starts (the rule is "never within 3"; the drawn start is soft)
const sentencesOf = (words: Word[]): {start: number; end: number; words: Word[]}[] => {
  const out: {start: number; end: number; words: Word[]}[] = []; let cur: Word[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const nxt = words[i + 1];
    if (!nxt || /[.?!]["'”’)]*$/.test(w.word) || nxt.start - w.end > 0.6) { out.push({start: cur[0].start, end: w.end, words: cur}); cur = []; }
  });
  return out;
};
const inAny = (w: [number, number][], a: number, b = a) => w.some(([x, y]) => a < y && b > x);
const lastAt = <T extends [number, ...unknown[]]>(list: T[], t: number): T | undefined => { let r: T | undefined; for (const c of list) if (c[0] <= t) r = c; return r; };
const byTime = <T extends [number, ...unknown[]]>(a: T, b: T) => a[0] - b[0];

const personaOf = (c: LifeCard): Persona[] => [
  ...(c.posture > 0.6 && c.tempo < 0.95 ? ['authoritative' as const] : []), ...(c.posture > 0.15 ? ['confident' as const] : []),
  ...(c.posture < -0.3 ? ['humble' as const, 'shy' as const] : []), ...(c.blink > 25 ? ['nervous' as const] : []),
  ...(c.reaction >= 18 && c.posture < 0.5 ? ['thoughtful' as const] : []), ...(c.tempo < 0.85 ? ['calm' as const] : [])];

/** what the hand does on a word (Gesture.ts kinds) */
const kindFor = (w: string, holy: boolean, n: number, r: number): GestureKind => {
  const x = w.toLowerCase().replace(/[^a-z']/g, '');
  if (/^(i|me|my|mine|myself|heart|soul|love)$/.test(x)) return 'heart';
  if (/^(you|your|yours|him|her|them|those|that|this|there|here)$/.test(x)) return holy ? 'offer' : r < 0.4 ? 'point' : 'offer';
  if (/^(all|every|everyone|everything|whole|many|much|both)$/.test(x)) return holy ? 'present' : 'sweep';
  if (/^(no|not|never|none|nothing|stop|without)$/.test(x)) return holy ? 'offer' : 'stop';
  if (/^(one|two|three|four|five|six|seven|first|second|third)$/.test(x)) return holy ? 'offer' : 'count';
  if (holy) return n % 2 ? 'present' : 'offer';
  return (['offer', 'beat', 'present', 'beat'] as const)[(n + Math.floor(r * 4)) % 4];
};
const HAND_WORDS: Partial<Record<GestureKind, string>> = {offer: 'an open hand', present: 'both hands open', heart: 'a hand to the chest', beat: 'a small beat', point: 'points', sweep: 'a sweep', stop: 'a palm', count: 'counts', raise: 'a raised hand', shrug: 'palms up'};
const MANN_WORDS: Record<string, string> = {touchChin: 'a hand to the chin', handsBehindBack: 'hands behind the back', claspFront: 'clasps the hands in front', holdWrist: 'holds one wrist', handOnChest: 'a hand on the chest',
  adjustMantle: 'settles the mantle', handOnHip: 'a hand on the hip', smoothRobe: 'smooths the robe', rubHands: 'rubs the hands', wringHands: 'wrings the hands', thumbsInBelt: 'thumbs in the belt', lookDownUp: 'looks down and up', beardStroke: 'strokes the beard'};

/** Habits the rig draws wrongly today. The engine never picks one, and a card that names one goes without it. Take a line out when it is
 *  repaired and seen at full size (all found 2026-12-25). */
export const BROKEN_HABITS: Partial<Record<MannerismName, string>> = {
  touchChin: 'the elbow flips to the other side on the way up',
  smoothRobe: 'both elbows flip while the hands go down the robe',
  handsBehindBack: 'the arms end as stumps at the edge of the robe',
};
/** what a card's name says about its person, when the spec does not say it */
const CARD_WHO: Partial<Record<string, {age?: number; sex?: 'm' | 'f'}>> = {child: {age: 8}, youth: {age: 20}, elder: {age: 70}, mother: {sex: 'f'}, king: {sex: 'm'}, soldier: {sex: 'm'}, labourer: {sex: 'm'}, scholar: {sex: 'm'}};
/** habits that do not fit this person: a child strokes no beard and strikes no man's pose; only a man of that world stands with his thumbs in
 *  his belt or a fist on his hip (not known = not done) */
export const unfitHabits = (age: number | undefined, sex: 'm' | 'f' | undefined): MannerismName[] =>
  age !== undefined && age < 14 ? ['beardStroke', 'thumbsInBelt', 'handOnHip', 'holdWrist'] : sex === 'm' ? [] : ['beardStroke', 'thumbsInBelt', 'handOnHip'];

type Ev = {id: string; t: number; lags: number[]; dur: number; kind: LifeStart['kind']; body: boolean; what: () => string; move: (t: number) => void; fixed?: boolean; prio: number;
  /** the latest second it may be pushed to */ max: number; drop?: () => void; loud?: boolean; fidget?: boolean; also?: LifeStart['kind']; dead?: boolean; seg?: GazeSegment; mate?: Ev; done?: boolean;
  /** a nod (never while the eyes are away or down) */ nod?: HeadCue; /** seconds this one keeps the eyes down: no nod in there */ lowFor?: number};
type Seg = GazeSegment;
type Meta = {why: 'start' | 'focus' | 'own' | 'speaker' | 'speak' | 'event' | 'back' | 'away'; name: string; pair?: Seg; place?: string};

/* ===================================================== the call ===================================================== */
export function shotLife(spec: ShotLifeSpec): ShotLifeResult {
  const fps = spec.fps ?? 30, from = spec.from ?? 0, until = spec.until, ids = Object.keys(spec.people), quiet = spec.quiet ?? [];
  const fr = (n: number) => n / fps, check: string[] = [], R = (id: string, ...k: (string | number)[]) => rand01('life', spec.people[id].seed, id, ...k);
  const near = (w: Word[]) => w.filter((x) => x.end > from - 1 && x.start < until + 0.5);
  const turns = (spec.turns ?? []).map((t) => ({...t, words: near(t.words)})).filter((t) => t.words.length);
  const spans = turns.map((t) => ({who: t.who, start: t.words[0].start, end: t.words[t.words.length - 1].end, turn: t})).sort((a, b) => a.start - b.start);
  turns.forEach((t) => { if (!spec.people[t.who]) check.push(`UNKNOWN speaker "${t.who}": nobody in people has that id`); });
  const heardAll = spec.narration ? near(spec.narration.words) : [];
  const narStress = spec.narration?.stress?.length ? spec.narration.stress : stressEvents(heardAll, {minGap: 3}).map((e) => e.word.toLowerCase().replace(/[^a-z']/g, ''));

  /* ---- 1. the cards ---- */
  const cards: Record<string, LifeCard> = {}, holy: Record<string, boolean> = {}, facing: Record<string, 1 | -1> = {};
  for (const id of ids) {
    const p = spec.people[id];
    holy[id] = !!p.holy; facing[id] = p.facing ?? 1;
    const c = p.card === undefined ? cardFor({seed: p.seed, holy: p.holy, age: p.age, sex: p.sex}) : lifeCard(p.card);
    cards[id] = p.holy ? holyGuard(typeof p.card === 'string' ? {...HOLY_CARD, headMover: c.headMover} : c) : c;       // the guard comes last
  }
  if (ids.length > 1) check.push(...checkCast(cards));
  const roleOf = (id: string) => spec.people[id].role ?? (heardAll.length || turns.length ? 'listener' : 'waiting');
  const whoOf = (id: string) => { const p = spec.people[id], n = typeof p.card === 'string' ? CARD_WHO[p.card] : undefined; return {age: p.age ?? n?.age, sex: p.sex ?? n?.sex}; };
  const mover = (id: string) => cards[id].headMover ?? 0.5;
  const style = (id: string): HeadStyle => {
    const c = cards[id];
    return holy[id] ? {tempo: c.tempo, antic: 0, over: Math.min(0.03, 0.2 * c.flow), lag: 4 + Math.round(2 * R(id, 'lag'))}
      : {tempo: c.tempo, antic: 0.05 + 0.04 * c.flow, over: c.flow < 0.08 ? 0 : 0.03 + 0.08 * c.flow, lag: 2 + Math.round(R(id, 'lag'))};
  };

  /* ---- 2. named places: every other person, every focus point ---- */
  const places: Record<string, [number, number] | undefined> = {};
  ids.forEach((id) => { places[id] = spec.people[id].at; });
  const nameOf = (v: string | [number, number]): string => {
    if (typeof v === 'string') { if (!spec.people[v]) check.push(`UNKNOWN place "${v}": not the id of a person in this shot`); return v; }
    const k = `the place at ${Math.round(v[0])}, ${Math.round(v[1])}`; places[k] = v; return k;
  };
  const focus = (spec.focus ?? []).map(([t, v]) => [t, nameOf(v)] as [number, string]).sort(byTime);
  const events = (spec.events ?? []).map((e) => ({...e, place: e.at ? nameOf(e.at) : e.who ?? ''})).filter((e) => e.place);
  const ownLooks: Record<string, [number, string][]> = {};
  ids.forEach((id) => { ownLooks[id] = (spec.people[id].look ?? []).map(([t, v]) => [t, nameOf(v)] as [number, string]).sort(byTime); });
  const AHEAD = 'ahead';
  const others = (id: string) => ids.filter((x) => x !== id);
  const distTo = (id: string, name: string) => { const a = places[id], b = places[name]; return a && b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 400; };
  const nearest = (id: string) => [...others(id)].sort((a, b) => distTo(id, a) - distTo(id, b))[0];
  const targets: Record<string, Record<string, XY>> = {};
  for (const id of ids) {
    const me = places[id], T: Record<string, XY> = {[AHEAD]: [0.4, 0.03]};
    Object.keys(places).forEach((n) => {
      if (n === id) return;
      const to = spec.people[n]?.seenAt ?? places[n];
      T[n] = me && to ? lookFrom(me, to, facing[id]) : [0.5 - 0.12 * Math.max(0, others(id).indexOf(n)), 0];          // no place given: the way they face
    });
    targets[id] = T;
  }

  /* ---- 3. where each person's attention is, and when ---- */
  const beatsOf: Record<string, BeatCue[]> = {}, segs: Record<string, Seg[]> = {}, metas = new Map<Seg, Meta>();
  const headAt = (id: string, g: XY) => (holy[id] ? headForHoly(g) : headFor(g, mover(id)));
  const seg = (id: string, t: number, name: string, why: Meta['why'], mode: 'attend' | 'speak' = 'attend'): Seg => {
    const g = targets[id][name] ?? targets[id][AHEAD], s: Seg = [t, mode, {target: g, headTo: headAt(id, g)}];
    metas.set(s, {why, name}); return s;
  };
  for (const id of ids) {
    const c = cards[id], role = roleOf(id), own = ownLooks[id], list: Seg[] = [], late = fr(c.reaction);
    const holyOne = ids.find((x) => x !== id && holy[x]);
    const def = role === 'walking' ? AHEAD : holyOne ?? nearest(id) ?? AHEAD;
    if (role === 'praying') {
      const s: Seg = [from - 1, 'lowered', {target: [0.12, 0.45], headTo: [0.04, 0.3]}]; metas.set(s, {why: 'start', name: 'the hands'}); list.push(s);
      own.filter(([t]) => t > from).forEach(([t, n]) => list.push(seg(id, t, n, 'own')));
    } else {
      const own0 = lastAt(own, from + 0.01), foc0 = lastAt(focus.filter(([, n]) => n !== id), from + 0.01);
      const spk0 = spans.find((s) => s.start <= from + 0.3 && s.end > from);
      const cues: {t: number; name: string; why: Meta['why']; mode?: 'speak'}[] = [];
      focus.filter(([t, n]) => t > from + 0.01 && n !== id).forEach(([t, n]) => {
        if (own.some(([o]) => o <= t + late && o > t - 1)) return;                                     // their own look says otherwise
        cues.push({t: t + late + fr(Math.min(3, distTo(id, n) / 300)), name: n, why: 'focus'});          // attention ripples: S42
      });
      own.filter(([t]) => t > from + 0.01).forEach(([t, n]) => cues.push({t, name: n, why: 'own'}));
      spans.forEach((s) => {
        if (s.who === id) return;
        if (s.start > from + 0.3 && targets[id][s.who] && !focus.some(([t]) => Math.abs(t - s.start) < 0.8) && !own.some(([t]) => t > s.start - 1 && t < s.end))
          cues.push({t: s.start + 0.6 * late, name: s.who, why: 'speaker'});
      });
      cues.sort((a, b) => a.t - b.t);
      const start = own0?.[1] ?? (spk0 && spk0.who !== id && targets[id][spk0.who] ? spk0.who : foc0?.[1]) ?? def;
      list.push(seg(id, from - 1, start, 'start'));
      cues.forEach((q) => list.push(seg(id, q.t, q.name, q.why)));
      // their own lines: away as a phrase starts, back before it ends (Kendon); a holy speaker simply looks at the person
      spans.filter((s) => s.who === id).forEach((s) => {
        const st = lastAt([...list].sort(byTime), s.start), nm = st ? metas.get(st)!.name : def, to = spec.people[nm] && nm !== id ? nm : nearest(id) ?? nm;
        list.push(seg(id, Math.max(from - 0.9, s.start - 0.2), to, 'speak', holy[id] ? 'attend' : 'speak'), seg(id, s.end + 0.05, to, 'back'));
      });
      list.sort(byTime);
      // something happens: eyes to the place, late, then back to where the attention is
      events.filter((e) => e.who !== id && targets[id][e.place]).forEach((e, k) => {
        if (spans.some((s) => s.who === id && e.t > s.start - 0.3 && e.t < s.end) && !e.big) return;
        const t = e.t + late * (e.big && !holy[id] ? 0.55 : 1) + fr(Math.min(6, distTo(id, e.place) / 180)), back = t + (holy[id] ? 2.4 : 1.2 + 0.9 * R(id, 'eb', k)) / c.tempo ** 0.5;
        const st = lastAt(list, back), nm = st ? metas.get(st)!.name : def;
        list.push(seg(id, t, e.place, 'event'));
        if (nm !== e.place && !list.some((q) => q[0] > t && q[0] < back + 0.4)) list.push(seg(id, back, nm, 'back'));
        list.sort(byTime);
      });
    }
    // the same place twice in a row is no look
    const kept: Seg[] = [];
    list.forEach((s) => { const p = kept[kept.length - 1]; if (p && metas.get(p)!.name === metas.get(s)!.name && p[1] === s[1]) return; kept.push(s); });
    segs[id] = kept;
    beatsOf[id] = (spec.people[id].beats ?? []).map(([n, t, o]) => { const st = lastAt(kept, t); return [n, t, {...(st ? {target: st[2]!.target} : {}), ...(o ?? {})}]; });
  }

  /* ---- 4. looking away now and then (Andrist 2013, S10: speaking 2 s away, 4.75 s between; listening 1.1 s and 7.2 s) ---- */
  /** a place to look away TO from `T`: aside 58 %, down 29 %, up 14 % (S10), sometimes another person; never into the lens */
  const awayFrom = (id: string, T: XY, name: string, key: string | number): {g: XY; place: string} => {
    const c = cards[id], r = R(id, 'aw', key), other = others(id).filter((x) => x !== name && Math.hypot(targets[id][x][0] - T[0], targets[id][x][1] - T[1]) > 0.15);
    if (other.length && r < (holy[id] ? 0.55 : 0.32)) { const o = other[Math.floor(R(id, 'ao', key) * other.length)]; return {g: targets[id][o], place: `to ${o}`}; }
    const q = R(id, 'ad', key), q2 = R(id, 'ae', key), low = c.posture < -0.3 || c.listens === 'looksDown';
    if (holy[id] || q < (low ? 0.75 : 0.34)) return {g: [T[0] * 0.75, Math.max(T[1] + 0.18, 0.34 + 0.12 * q2)], place: 'down'};
    if (q > 0.88) return {g: [T[0] - 0.14 * Math.sign(T[0] || 1), Math.min(T[1] - 0.2, -0.26)], place: 'up'};
    const sd = T[0] > 0.6 || (T[0] > 0.2 && R(id, 'as') < 0.6) ? -1 : T[0] < -0.4 ? 1 : R(id, 'at', key) < 0.5 ? -1 : 1;
    const g: XY = [clamp(T[0] + sd * (0.24 + 0.16 * q2), -0.9, 0.9), T[1] + 0.07];
    if (Math.abs(g[0]) < 0.14 && Math.abs(g[1]) < 0.14) g[1] = 0.24;                                    // straight ahead = into the lens
    return {g, place: 'aside'};
  };
  const addAway = (id: string, t: number, len: number, key: string | number): Seg | null => {
    const list = segs[id], cur = lastAt(list, t);
    if (!cur || cur[1] !== 'attend') return null;
    const m = metas.get(cur)!, next = list.find((s) => s[0] > t);
    if (list.some((q) => metas.get(q)?.why === 'away' && Math.abs(q[0] - t) < (holy[id] ? 10 : 2.6 / cards[id].tempo + len))) return null;      // not two in a row
    if (m.why === 'away' || (next && next[0] < t + len + 0.45) || t < cur[0] + 0.8) return null;
    const T = cur[2]!.target as XY, a = awayFrom(id, T, m.name, key), h0 = cur[2]!.headTo ?? headAt(id, T);
    const s: Seg = [t, 'attend', {target: a.g, headTo: mixXY(h0, headAt(id, a.g), holy[id] ? 0.5 : 0.12 + 0.4 * mover(id))}], b: Seg = [t + len, 'attend', {...cur[2]}];
    metas.set(s, {why: 'away', name: m.name, pair: b, place: a.place}); metas.set(b, {why: 'back', name: m.name});
    list.push(s, b); list.sort(byTime);
    return s;
  };
  const lastAway: Record<string, number> = {};
  for (const id of ids) {
    const c = cards[id];
    lastAway[id] = -99;
    if (roleOf(id) === 'praying') continue;
    const k = c.gaze / 0.55, between = (holy[id] ? 13 : 7.2 * k) / Math.sqrt(c.tempo), len = holy[id] ? 1.9 : clamp((1.1 * k ** -0.8) / c.tempo, 0.5, 2.6);
    let t = from + (holy[id] ? 3 + 7 * R(id, 'a0') : 0.8 + between * 0.75 * R(id, 'a0'));
    for (let i = 0; t < until - 0.4 && i < 200; i++) {
      const L = len * (0.75 + 0.5 * R(id, 'al', i)), s = addAway(id, t, L, i);
      if (s) { lastAway[id] = t; t += L + Math.max(holy[id] ? 9 : 1.6, randLogNormal(between, 0.35, spec.people[id].seed, id, 'ab', i)); } else t += 0.5;
    }
  }

  /* ---- 5. the head of a speaker, alive all through the line (S28: 90 % of speaking time); talking hands ---- */
  const speechHead: Record<string, HeadCue[]> = {}, gestures: Record<string, GesturePlan | undefined> = {}, gestWords: Record<string, {t: number; word: string; kind: GestureKind}[]> = {};
  for (const id of ids) {
    const c = cards[id], mine = spans.filter((s) => s.who === id), cues: HeadCue[] = [], g: GestureCue[] = [];
    gestWords[id] = [];
    mine.forEach((s, si) => {
      const words = s.turn.words, sents = sentencesOf(words);
      const st = stressEvents(words, {stress: s.turn.stress, minGap: 1.7}), more = stressEvents(words, {minGap: 0.9 / c.tempo});
      // the marked words first, then the strongest word of each other phrase
      const all = [...st, ...more.filter((m) => !st.some((x) => Math.abs(x.t - m.t) < 0.8 / c.tempo))].sort((a, b) => a.t - b.t);
      let side: -1 | 1 = R(id, 'sd', si) < 0.5 ? -1 : 1, held = false;
      if (holy[id]) sents.forEach((q) => {
        const w = all.filter((x) => x.t >= q.start && x.t <= q.end);
        if (!w.length) return;
        cues.push([w[w.length - 1].t - 0.12, 'nod', 1.1]);                                    // one clear nod a sentence, on its last strong word
        if (w.length > 1 && w[w.length - 1].t - w[0].t > 1.2) { cues.push([w[0].t - 0.2, 'tilt', 0.55, side]); side = -side as -1 | 1; held = true; }
      });
      else all.forEach((x, k) => {
        if (inAny(quiet, x.t)) return;
        const amp = c.size * (0.8 + 0.4 * R(id, 'sa', si, k));
        if ((k + (si % 2)) % 2 === 0) cues.push([x.t - 0.12, 'nod', clamp(1.25 * amp, 0.7, 2)]);
        else { cues.push([x.t - 0.18, 'tilt', clamp(0.85 * amp, 0.45, 1.2), side]); side = -side as -1 | 1; held = true; }
      });
      if (held) cues.push([s.end + 0.3 + 0.3 * R(id, 'sl', si), 'level']);
      if (spec.people[id].hands === 'busy' || spec.people[id].back) return;
      // one gesture a phrase at most, 1 to 2 a sentence by the card (S34); a holy speaker one a sentence at most
      let last = -9;
      sents.forEach((q, qi) => {
        const cand = all.filter((x) => x.t >= q.start - 0.01 && x.t <= q.end && !inAny(quiet, x.t - 0.6, x.t + 0.8)).sort((a, b) => b.strength - a.strength || a.t - b.t);
        // THE HAND DOES NOT PUMP (round 3): a sentence under 3.5 s has ONE gesture, held until its phrase is out; the same gesture never comes
        // again within 2.5 s, and the next one waits until the hand has come home
        const many = holy[id] || q.end - q.start < 3.5 ? 1 : R(id, 'gn', si, qi) < 0.25 + 0.4 * (c.size - 0.6) + 0.06 * c.restless ? 2 : 1;
        const phr = phrasesOf(q.words, 0.3), used = new Set<number>();
        for (const x of cand) {
          if (used.size >= many) break;
          const ph = phr.findIndex((p) => x.t >= p.start - 0.01 && x.t <= p.end);
          if ((used.has(ph) && phr.length > 1) || g.some((o) => Math.abs(o.at - x.t) < 1.1) || (holy[id] && x.t - last < 2.6)) continue;
          const wi = words.findIndex((w) => Math.abs(w.start - x.t) < 1e-6), kind = kindFor(x.word, holy[id], g.length, R(id, 'gk', si, g.length));
          const [cue] = cuesFromWords(words, [[Math.max(0, wi), kind === 'beat' ? 'offer' : kind]]);      // Gesture's own `beat` draws the back of the hand with the thumb down: a small open hand says the same
          const out = clamp((ph < 0 ? q.end : phr[ph].end) + 0.12 - x.t, 0, 2.2), hold = Math.max(holy[id] ? 1.1 : (kind === 'beat' ? 0.35 : 0.65) / c.tempo, holy[id] ? out / 1.3 : out);
          if (g.some((o) => { const [a, b] = o.at < x.t ? [o.at + (o.hold ?? 0), x.t] : [x.t + hold, o.at]; return b - a < 1 || (o.kind === cue.kind && Math.abs(o.at - x.t) < 2.5); })) continue;
          used.add(ph); last = x.t;
          g.push({...cue, size: holy[id] ? 0.9 : clamp((kind === 'beat' ? 0.78 : 1) * (0.55 + 0.45 * c.size), 0.55, 1.2), hold});
          gestWords[id].push({t: x.t, word: x.word.replace(/[^\p{L}']/gu, ''), kind});
        }
      });
    });
    gestWords[id].sort((a, b) => a.t - b.t);                 // the plan sorts its cues by time: the names must follow
    speechHead[id] = cues;
    if (g.length) gestures[id] = gesturePlan(g, {holy: holy[id], prep: 0.36 / (holy[id] ? 1 : c.tempo), stroke: 0.18 / (holy[id] ? 0.8 : c.tempo), retract: 0.6 / (holy[id] ? 0.8 : c.tempo),
      space: c.posture < -0.35 ? 'closed' : c.posture > 0.5 && !holy[id] ? 'open' : 'neutral', partial: true, asym: true, fluid: true});
  }

  /* ---- 6. the parties, and conversation() ---- */
  const calmBlink = (id: string) => holy[id] || cards[id].blink < 12;
  const parties: Party[] = ids.map((id) => {
    const p = spec.people[id], c = cards[id], mode = holy[id] ? 'peace' : 'calm', bpm = BREATH_PROFILE[mode].bpm;
    // breath: this person's own tempo (12 to 18 a minute; holy 10 to 13), smaller in a slow, small body such as an elder's (S26)
    const own = bpm * c.tempo * (0.94 + 0.12 * R(id, 'br')), rate = (holy[id] ? clamp(own * 1.45, 10, 13) : clamp(own, 9.5, 21)) / bpm;
    return {id, seed: `${id}${p.seed}`, holy: holy[id], facing: facing[id], base: p.base, baseK: p.baseK, feel: p.feel, beats: beatsOf[id].length ? beatsOf[id] : undefined,
      target: (segs[id][0][2]!.target as XY), targets: targets[id] as Record<string, GazeTarget>, gaze: segs[id],
      attitude: holy[id] ? 'holy' : c.listens === 'looksDown' && c.posture < -0.5 ? 'grief' : 'agree', amount: clamp({nods: 0.75, tilts: 0.55, leansIn: 0.65, looksDown: 0.35, still: 0.15}[c.listens] * (0.7 + 0.3 * c.size)),
      reactionDelay: Math.max(0, fr(c.reaction - 9)) * 0.8, mirrorHead: c.listens !== 'still' || holy[id],
      head: speechHead[id], headStyle: style(id), headShare: 0.6 + 0.8 * mover(id), ...(holy[id] ? {eyeSlow: 6} : {}),
      headRest: {pitch: (c.posture < 0 ? -0.13 : -0.06) * c.posture + (holy[id] ? 0 : 0.09 * (R(id, 'pt') - 0.5)), tilt: (2 * R(id, 'tl') - 1) * (holy[id] ? 0.8 : 1.6 + (c.listens === 'tilts' ? 1.6 : 0))},
      headDrift: {seed: `${id}${p.seed}`, amp: holy[id] ? 0.7 : clamp(1.3 * c.size, 0.8, 1.7), hz: 0.6 * c.tempo, windows: spans.filter((s) => s.who === id).map((s) => [s.start, s.end] as [number, number])},
      breath: {rateScale: rate, depth: clamp(0.35 + 0.65 * c.size * Math.min(1, c.tempo + 0.1), 0.6, 1.15)},
      emphasis: {nod: 0, minGap: 1.7, amount: 0.45 * (0.6 + 0.4 * c.size)}};
  });

  const mann: Record<string, MannerismPlan | undefined> = {}, stance: Record<string, StanceKey[] | undefined> = {}, lean: Record<string, [number, number][]> = {};
  const tables: Record<string, {t: number; what: string}[]> = {}, starts: Record<string, LifeStart[]> = {};
  ids.forEach((id) => { tables[id] = []; starts[id] = []; lean[id] = []; });

  const adjust = (plans: Record<string, FaceLifePlan>, beats: Record<string, BeatOut[]>) => {
    const inBeat = (id: string, t: number) => beats[id].some((b) => t >= b.from - 0.05 && t <= (b.gazeEnd ?? b.to) + 0.05);
    const E: Ev[] = [];
    /** when a small thing is already happening on a face */
    const slots: Record<string, [number, number][]> = {};
    ids.forEach((id) => { slots[id] = []; });

    /* ---- no nod while the eyes are away or down: weigh it first, then nod ---- */
    const NOD = 0.46, isLow = (s: Seg): boolean => { const m = metas.get(s), g = s[2]?.target as XY | undefined;
      return s[1] === 'lowered' || s[1] === 'think' || m?.why === 'away' || (Array.isArray(g) && g[1] > 0.24 && !(m && spec.people[m.name])); };
    /** when does the look that lies over a nod at t end? null = the eyes are where they belong */
    const lowUntil = (id: string, list: Seg[], t: number): number | null => {
      const L = [...list].sort(byTime), end = t + NOD / cards[id].tempo;
      let r: number | null = null;
      L.forEach((s, i) => { const b = L[i + 1]?.[0] ?? 1e9; if (s[0] < end && b > t - 0.12 && isLow(s)) r = b; });
      return r;
    };
    /** the first second from t on at which a nod fits, or null */
    const nodTime = (id: string, list: Seg[], t: number): number | null => { for (let i = 0; i < 6; i++) { const e = lowUntil(id, list, t); if (e === null) return t < until - 0.3 ? t : null; t = e + 0.22; if (t > until) return null; } return null; };
    const isNod = (h: HeadCue) => (h[1] === 'nod' || h[1] === 'nods') && (h[2] ?? 1) >= 0.1;
    const nodIn = (id: string, a: number, b: number) => (plans[id].head ?? []).some((h) => isNod(h) && h[0] > a - 0.6 && h[0] < b + 0.12);

    /* ---- 7. what the listener does with what he hears: nods by the card ---- */
    for (const id of ids) {
      const c = cards[id], P = plans[id], mineAt = (h: HeadCue) => speechHead[id].includes(h), out: HeadCue[] = [];
      const apart = (ids.length > 3 ? 4.2 : 3.4) / Math.sqrt(c.tempo);          // on a phone a few clear moves with rests between them beat constant nodding
      let n = 0, lastNod = -99;
      const asked = spec.people[id].nod;
      // the reverence and the mouth guards (they go into the plan, so nothing after this line gets round them)
      P.raiseIn = true;
      P.mouthOnly = spans.filter((s) => s.who === id).map((s) => [s.start - 0.1, s.end + 0.1] as [number, number]);
      // THE LIDS (round 3): NOTHING narrows an ordinary person's eyes except a blink. The upper lid follows a look down by 0.06 of the eye at
      // most (0.26, then 0.12 plus short cues, still read as sleepy) and the lower one stays down. A look down is the eye and the head going
      // down. Only a prayer or a grief the scene names may lower the lids; an old person gets age lines, not narrow eyes.
      P.lidMax = holy[id] ? HOLY_LID : LID; if (holy[id]) { P.eyeCap = HOLY_EYE; P.noLines = true; }
      { const LOW = holy[id] ? LOW_LIDS : LOW_LIDS_ALL, feel = [...(spec.people[id].feel ?? [])].sort(byTime);
        P.lidFree = roleOf(id) === 'praying' || LOW.test(spec.people[id].base ?? '') ? [[from - 9, until + 9]] : [...feel.flatMap((q, i) => (LOW.test(q[1]) ? [[q[0], feel[i + 1]?.[0] ?? until + 9] as [number, number]] : [])), ...beats[id].filter((b) => LOW.test(b.name)).map((b) => [b.from, b.to] as [number, number])]; }
      for (const h of P.head ?? []) {
        if (mineAt(h) || (h[1] !== 'nod' && h[1] !== 'nods') || (h[2] ?? 1) < 0.3 || inBeat(id, h[0])) { if (mineAt(h) || !isNod(h) || inBeat(id, h[0]) || lowUntil(id, segs[id], h[0]) === null) out.push(h); continue; }      // a copied nod (work order 7) and a beat stay
        if (asked) { n++; continue; }
        const r = R(id, 'nd', n), keep = {nods: 1, leansIn: 0.8, tilts: 0.9, looksDown: 0.55, still: 0.4}[c.listens];
        if ((holy[id] ? n % 2 === 1 : r > keep) || h[0] - lastNod < apart) { n++; continue; }
        const tilts = !holy[id] && c.listens === 'tilts' && n % 2 === 0, tn = tilts ? h[0] : nodTime(id, segs[id], h[0]);
        if (tn === null || tn - lastNod < apart) { n++; continue; }
        lastNod = tn;
        const amp = (holy[id] ? 1.1 : 1.35 * c.size) * (0.85 + 0.3 * R(id, 'na', n));                      // a listener's nod is about 4°: S29
        if (tilts) {
          const sd: -1 | 1 = R(id, 'ns', n) < 0.5 ? -1 : 1;
          out.push([h[0], 'tilt', clamp(0.95 * c.size, 0.6, 1.2), sd], [h[0] + 1.6 + 1.6 * R(id, 'nl', n), 'level']);
        } else out.push([tn, h[1], clamp(amp, 0.8, 1.9)]);
        n++;
      }
      asked?.filter((t) => t > from && t < until).forEach((t0, k) => {
        // a nod the scene asked for beats a look away the engine made up: that look goes
        const isAway = (s: Seg) => metas.get(s)?.why === 'away', t1 = nodTime(id, segs[id].filter((s) => !isAway(s)), t0);
        if (t1 !== null) segs[id].filter((s) => isAway(s) && s[0] < t1 + 1.3 && (metas.get(s)!.pair?.[0] ?? 1e9) > t1 - 0.3).forEach((s) => { const gone = [s, metas.get(s)!.pair], at = gone.map((q) => q?.[0]);
          segs[id] = segs[id].filter((q) => !gone.includes(q)); P.gaze!.segments = P.gaze!.segments.filter((q) => !(q[1] === 'attend' && at.includes(q[0]))); });
        const t = nodTime(id, segs[id], t0); if (t !== null) out.push([t, 'nod', clamp((holy[id] ? 1.1 : 1.35 * c.size) * (0.9 + 0.2 * R(id, 'an', k)), 0.8, 1.9)]); else check.push(`NOD ${t0.toFixed(2)} s of ${id}: the eyes are away or down there and do not come back in time`); });
      P.head = out;
      // not everybody lifts the brow at the same word
      const dropFlash = (q: AUCue, k: number) => !(q[3]?.micro !== undefined && q[3]?.add && !inBeat(id, q[0]) && R(id, 'fl', k) > (c.listens === 'still' ? 0.25 : 0.6));
      P.au = {...P.au!, cues: P.au!.cues.filter(dropFlash)};
      // a big thing happens: a startle; on a holy face the eyes go, then a slow warm change
      events.forEach((e, k) => {
        if (e.who === id || inBeat(id, e.t)) return;
        const t = e.t + fr(c.reaction) * (e.big && !holy[id] ? 0.55 : 1) + fr(2);
        if (t > until) return;
        slots[id].push(holy[id] ? [t + 0.35, t + 2.05] : [t, t + 0.5]);
        if (holy[id]) P.au!.cues.push([t + 0.35, {1: 0.32, 12: 0.34, 6: 0.12}, 1, {micro: 1.7, add: true, slow: true}]);
        else if (e.big) { P.au!.cues.push([t, {1: 0.7, 2: 0.75, 5: 0.75}, clamp(0.75 * c.size, 0.45, 1), {micro: 0.45, add: true}]); if (!inAny(quiet, t)) P.head!.push([t + fr(1), 'lift', 0.7 * c.size], [t + 1.1 + 0.6 * R(id, 'bl', k), 'level']); }
        else P.au!.cues.push([t, k % 2 ? {4: 0.4, 7: 0.3} : {1: 0.45, 2: 0.5}, clamp(c.size, 0.7, 1.2), {micro: 0.5, add: true, slow: true}]);
        tables[id].push({t: t + (holy[id] ? 0.35 : 0), what: holy[id] ? 'the face warms slowly' : e.big ? 'starts back a little, brows up' : 'the brow answers'});
      });
      P.au.cues.sort(byTime);
      P.head.sort(byTime);
      if (c.listens === 'leansIn' && spec.people[id].legs !== 'bare' && roleOf(id) === 'listener') {
        const a = [...sentencesOf(heardAll), ...spans.filter((s) => s.who !== id)].map((s) => s.start).filter((t) => t > from + 0.4 && t < until - 1.5).sort((x, y) => x - y)[0];
        if (a !== undefined) lean[id].push([a + fr(c.reaction), clamp(2.8 * c.size, 1.6, 3.6)]);
      }
    }

    /* ---- 8. the body: a held stance that changes on a new thought; small habits of the hands ---- */
    const thoughts = [...sentencesOf(heardAll), ...spans].map((s) => s.start).filter((t) => t > from + 0.5 && t < until - 0.6).sort((a, b) => a - b);
    const phraseStarts = [...phrasesOf(heardAll, 0.25), ...spans.flatMap((q) => phrasesOf(q.turn.words, 0.25))].map((s) => s.start).filter((t) => t > from + 0.5 && t < until - 0.6);
    for (const id of ids) {
      const p = spec.people[id], c = cards[id], role = roleOf(id), dur = until - from;
      if (p.legs !== 'bare' && role !== 'walking') {
        // people stand on one leg (Smith: 1,423 of 1,810) and change about 3 to 4 times a minute, ten times likelier at a new topic (S39)
        const k0 = clamp((0.3 + 0.26 * c.size) * (c.posture > 0.6 ? 0.6 : 1), 0.22, 0.7) * (holy[id] ? 0.55 : c.tempo < 0.88 && c.restless < 1.6 ? 0.55 : 1);
        let side: 'l' | 'r' = R(id, 'leg') < 0.5 ? 'l' : 'r', last = from - 4 * R(id, 'st0');
        const keys: StanceKey[] = [{at: from - 5, side, k: k0}], rate = holy[id] ? Math.min(1, c.restless) : 1.1 * c.restless;
        // a new sentence is a new thought; a new phrase is half of one. The wish to move grows with time at this person's own rate
        // and is let out at the next thought.
        const cand: [number, number][] = thoughts.length ? [...thoughts.map((t) => [t, 1] as [number, number]), ...phraseStarts.filter((t) => !thoughts.some((x) => Math.abs(x - t) < 0.5)).map((t) => [t, 1.25] as [number, number])].sort(byTime)
          : Array.from({length: Math.floor(dur / 2.5)}, (_, i) => [from + 2.5 * (i + 0.2 + 0.7 * R(id, 'tt', i)), 1] as [number, number]);
        let wish = holy[id] ? 0.5 * R(id, 'w0') : 0.1 + 0.75 * R(id, 'w0'), seen = from;
        cand.forEach(([t, need], i) => {
          wish += (rate * (t - seen)) / 60; seen = t;
          if (t - last < 4 || wish < need || inAny(quiet, t - 0.2, t + 2)) return;
          wish = Math.min(0.5, wish - 1); side = side === 'l' ? 'r' : 'l'; last = t;
          keys.push({at: t + fr(c.reaction) * (0.3 + 0.5 * R(id, 'sr', i)), side, k: k0 * (0.8 + 0.4 * R(id, 'sk', i))});
        });
        stance[id] = keys;
      }
      if (holy[id] || p.back || p.hands === 'busy' || role === 'walking' || c.restless < 0.3) continue;
      const unfit = unfitHabits(whoOf(id).age, whoOf(id).sex), rate = clamp(1.5 * c.restless, 0.6, 8), flow = style(id), listen = role === 'listener';
      const plan = mannerismPlan({seed: p.seed, from: from - 3.5, to: until + 7, situation: listen ? 'listening' : role === 'praying' ? 'praying' : 'waiting', persona: personaOf(c), rate, armsReal: true, roundShoulders: true,
        tempo: c.tempo, flow: {antic: flow.antic, over: Math.min(0.06, flow.over)}, // two people never stand in the same pose at once (a held wrist and clasped hands look the same)
        avoid: ids.flatMap((o) => (mann[o]?.events ?? []).flatMap((e) => (e.name === 'claspFront' || e.name === 'holdWrist' ? [{...e, name: 'claspFront' as const}, {...e, name: 'holdWrist' as const}] : [e]))),
        exclude: [...(p.legs === 'bare' ? [] : ['shiftWeight' as const]), 'scratchHead', 'beardStroke', ...(Object.keys(BROKEN_HABITS) as MannerismName[]), ...unfit, ...(p.mantle ? [] : ['adjustMantle' as const]), ...(p.longBeard ? ['handOnChest' as const] : []), ...(c.blink > 25 || c.posture < -0.6 ? [] : ['wringHands' as const, 'rubHands' as const]),
          ...(ids.some((x) => holy[x]) ? ['handOnHip' as const] : []), ...(c.posture < 0 ? ['thumbsInBelt' as const, 'handOnHip' as const] : [])],
        busy: [...quiet, ...spans.filter((s) => s.who === id).map((s) => [s.start - 0.9, s.end + 0.7] as [number, number])]});
      plan.events = plan.events.filter((e) => e.at < until - 0.7 && e.at + e.inS + e.hold + e.outS > from && !(e.at < from && e.at + e.inS > from));
      if (c.habit && !BROKEN_HABITS[c.habit as MannerismName] && !unfit.includes(c.habit as MannerismName)) {
        const h = c.habit as MannerismName, d = MANNERISMS[h];
        if (!d) check.push(`UNKNOWN habit "${c.habit}" of ${id}`);
        else {
          // once: it takes the place of the first habit of the hands, or it gets a place of its own. The same slow way in and out as the others
          const first = plan.events.find((e) => e.at > from + 0.3), at = first?.at ?? from + clamp(dur * (0.25 + 0.3 * R(id, 'hb')), 0.6, 6), slow = 1 / c.tempo, way = (sec: number) => (d.kind === 'head' ? sec * slow : flowTime(sec, c.tempo));
          const ev: MannerismEvent = {name: h, at, inS: way(d.inS), hold: (d.hold[0] + (d.hold[1] - d.hold[0]) * R(id, 'hh')) * slow, outS: way(d.outS), side: d.side ?? 'r'};
          const end = at + ev.inS + ev.hold + ev.outS, busy = inAny([...quiet, ...spans.filter((s) => s.who === id).map((s) => [s.start - 0.9, s.end + 0.7] as [number, number])], at, end);
          if (!busy && at < until - 1) plan.events = [...plan.events.filter((e) => e.name !== h && (e.at + e.inS + e.hold + e.outS < at - 0.4 || e.at > end + 0.6)), ev].sort((a, b) => a.at - b.at);
        }
      }
      // what the scene asked for by name and second
      for (const [at, h] of p.does ?? []) {
        const d = MANNERISMS[h];
        if (!d || BROKEN_HABITS[h]) { check.push(`HABIT "${h}" of ${id}: ${d ? 'draws wrongly, left out' : 'unknown'}`); continue; }
        const slow = 1 / c.tempo, way = (sec: number) => (d.kind === 'head' ? sec * slow : flowTime(sec, c.tempo)), ev: MannerismEvent = {name: h, at, inS: way(d.inS), hold: (d.hold[0] + (d.hold[1] - d.hold[0]) * R(id, 'dh')) * slow, outS: way(d.outS), side: d.side ?? 'r'};
        const end = at + ev.inS + ev.hold + ev.outS;
        plan.events = [...plan.events.filter((e) => e.at + e.inS + e.hold + e.outS < at - 0.3 || e.at > end + 0.6), ev].sort((a, b) => a.at - b.at);
      }
      if (plan.events.length) mann[id] = plan;
    }

    /* ---- 9. every start of every person on one list, then no two together ---- */
    const lagS = (id: string) => fr(style(id).lag ?? 2), deadSegs = new Set<Seg>();
    const say = (id: string, s: Seg, m: Meta | undefined, headMoves: boolean) => {
      const tail = headMoves ? `, head follows ${style(id).lag} frames later` : '';
      if (!m) return `eyes move (a beat or a thought)${tail}`;
      return m.why === 'away' ? `looks away, ${m.place}${tail}` : m.why === 'back' ? `eyes back to ${m.name}${tail}` : m.why === 'event' ? `eyes to ${m.name} (it happened there)${tail}` : `eyes to ${m.name}${tail}`;
    };
    const lookEv = (id: string, s: Seg, prev: Seg | undefined): Ev | null => {
      const g = s[2]?.target as XY | undefined, g0 = prev?.[2]?.target as XY | undefined, m = metas.get(s), h = s[2]?.headTo, h0 = prev?.[2]?.headTo;
      if (Array.isArray(g) && Array.isArray(g0) && Math.hypot(g[0] - g0[0], g[1] - g0[1]) < 0.08 && s[1] === prev?.[1]) return null;
      const deg = h && h0 ? 30 * Math.hypot(h[0] - h0[0], h[1] - h0[1]) : 0, turns = deg > 1.2;
      return {id, t: s[0], lags: turns ? [0, lagS(id)] : [0], dur: turns ? (0.44 + 0.0075 * deg) / cards[id].tempo : 0.15, kind: 'look', ...(turns ? {also: 'head' as const} : {}), body: turns, prio: m?.why === 'away' || m?.why === 'back' ? 4 : m ? 0 : 1,
        what: () => say(id, s, m, turns), move: (t) => { s[0] = t; }, fixed: m?.why === 'own' || m?.why === 'speak' || inBeat(id, s[0]), max: s[0] + (m?.why === 'back' ? 2 : 1.2), seg: s, ...(m?.why === 'back' && prev?.[1] !== 'speak' ? {drop: () => { deadSegs.add(s); plans[id].gaze!.segments = plans[id].gaze!.segments.filter((q) => q !== s); }} : {}),
        ...(m?.why === 'away' ? {drop: () => { const L = plans[id].gaze!, gone = m.pair; deadSegs.add(s); if (gone) deadSegs.add(gone); L.segments = L.segments.filter((q) => q !== s && q !== gone); }} : {})};
    };
    const quietHead = (id: string) => {                                         // in a quiet stretch the eyes may go, the head stays
      const P = plans[id].gaze!; let h: XY | undefined;
      P.segments.sort(byTime).forEach((s) => { if (h && s[2] && inAny(quiet, s[0], s[0] + 0.5)) s[2] = {...s[2], headTo: h}; h = s[2]?.headTo ?? h; });
    };
    // the plan holds its own copies of the looks: join them to what we know about each
    for (const id of ids) {
      const mine = segs[id], known = new Map(mine.map((s) => [`${s[0].toFixed(5)}|${s[1]}`, s]));
      plans[id].gaze!.segments = plans[id].gaze!.segments.map((s) => { const k = known.get(`${s[0].toFixed(5)}|${s[1]}`); return k && JSON.stringify(k[2]) === JSON.stringify(s[2]) ? k : s; });
      quietHead(id);
    }
    for (const id of ids) {
      const G = plans[id].gaze!, list = G.segments;
      list.forEach((s, i) => { if (s[0] <= from || s[0] >= until) return; const e = lookEv(id, s, list[i - 1]); if (e) E.push(e); });
      // the looks away inside their own lines are tied to their words
      makeGazeTrack({fps, holy: holy[id], headStyle: style(id), ...G}).shifts.forEach((q) => {
        if (q.deg > 3.3 && q.t > from && q.t < until && spans.some((s) => s.who === id && q.t > s.start - 0.15 && q.t < s.end) && !list.some((s) => Math.abs(s[0] - q.t) < 0.02))
          E.push({id, t: q.t, lags: q.head ? [0, lagS(id)] : [0], dur: 0.3, kind: 'look', body: q.head, prio: -1, fixed: true, what: () => (q.deg > 7 ? 'eyes leave and come back with the phrase' : 'eyes move'), move: () => undefined, max: q.t});
      });
      const P = plans[id];
      P.head = (P.head ?? []).filter((h) => !inAny(quiet, h[0], h[0] + 0.6) || h[1] === 'level');
      P.head.forEach((h) => { const q = quiet.find(([a, b]) => h[0] + 0.6 > a && h[0] < b); if (q) h[0] = q[1] + 0.15 + 0.4 * R(id, 'ql', Math.round(h[0] * 10)); });      // a held tilt is let go when the quiet is over
      P.head = P.head.filter((h) => {                                        // the looks are final here: a nod waits for the eyes
        if (!isNod(h) || h[0] < from || speechHead[id].includes(h) || inBeat(id, h[0])) return true;
        const t = nodTime(id, G.segments, h[0]); if (t === null) return false;
        h[0] = t; return true;
      });
      P.head.sort(byTime);
      P.head.forEach((h) => {
        if (h[0] <= from || h[0] >= until || (h[1] !== 'level' && (h[2] ?? 1) < 0.3)) return;
        const speech = speechHead[id].some((q) => q[0] === h[0] && q[1] === h[1]), what = {nod: 'nods', nods: 'nods twice', tilt: 'tilts the head', level: 'the head comes level', bow: 'bows the head', lift: 'the head goes up', away: 'the head turns away', shake: 'shakes the head'}[h[1]];
        E.push({id, t: h[0], lags: [0], dur: h[1] === 'nod' ? 0.46 : 0.7, kind: 'head', body: true, prio: spec.people[id].nod && isNod(h) ? 0 : 1, what: () => what + (speech ? ' on the strong word' : ''), move: (t) => { h[0] = t; }, fixed: speech || inBeat(id, h[0]), max: h[0] + (h[1] === 'level' ? 6 : 0.9), ...(isNod(h) && !speech && !inBeat(id, h[0]) ? {nod: h} : {}),
          drop: h[1] === 'level' ? undefined : () => { P.head = P.head!.filter((q) => q !== h); }});
      });
      (stance[id] ?? []).slice(1).forEach((k) => {
        E.push({id, t: k.at, lags: [0], dur: 0.8 / cards[id].tempo, kind: 'weight', body: true, prio: 2, what: () => `the weight goes to the ${k.side === 'l' ? 'left' : 'right'} leg (screen side)`, move: (t) => { k.at = t; }, max: k.at + 1.2,
          drop: () => { stance[id] = stance[id]!.filter((q) => q !== k); }});
      });
      lean[id].forEach((k) => E.push({id, t: k[0], lags: [0], dur: 1.1 / cards[id].tempo, kind: 'weight', body: true, prio: 2, what: () => 'leans in to hear', move: (t) => { k[0] = t; }, max: k[0] + 1.2, drop: () => { lean[id] = lean[id].filter((q) => q !== k); }}));
      (gestures[id]?.cues ?? []).forEach((q, i) => {
        const key = gestures[id]!.keys, first = Math.min(...(['l', 'r'] as const).flatMap((s) => key[s].filter((x) => (x.ease === 'prepF' || x.ease === 'prep') && x.t < q.apex && x.t > q.apex - 0.6).map(() => q.apex - 0.54 / (holy[id] ? 0.7 : cards[id].tempo))), q.at);
        E.push({id, t: first, lags: [0], dur: Math.min(q.end - first, q.apex + 0.5 - first), /* a held hand is at rest */ kind: 'gesture', body: true, prio: -1, fixed: true, what: () => `hand: ${HAND_WORDS[gestWords[id][i]?.kind ?? q.kind] ?? q.kind} on "${gestWords[id][i]?.word ?? ''}"`, move: () => undefined, max: first});
      });
      (mann[id]?.events ?? []).forEach((ev) => {
        const drop = () => { mann[id]!.events = mann[id]!.events.filter((q) => q !== ev); };
        if (ev.at < from) {                                                     // already there when the shot opens: only its way out is a start
          const out = ev.at + ev.inS + ev.hold;
          if (out > from && out < until) E.push({id, t: out, lags: [0], dur: ev.outS, kind: 'hand', body: true, prio: 3, fidget: true, what: () => 'lets the hands go again', move: (t) => { ev.hold = t - ev.at - ev.inS; }, max: out + 1.2, drop});
          else tables[id].push({t: from, what: `stands with ${MANN_WORDS[ev.name] ?? ev.name}`});
          return;
        }
        // (a thing the scene asked for by name is no fidget: it is placed before the small habits, which make room for it)
        const asked = (spec.people[id].does ?? []).some(([t, h]) => h === ev.name && Math.abs(t - ev.at) < 0.01);
        const move = {id, lags: [0, 0.1], kind: 'hand' as const, body: true, prio: asked ? 0 : 3, fidget: !asked};
        const isHead = MANNERISMS[ev.name].kind === 'head', gone = {dead: false};
        E.push({...move, ...(isHead ? {kind: 'head' as const, lags: [0]} : {}), t: ev.at, dur: ev.inS + (MANNERISMS[ev.name].kind === 'action' ? ev.hold + ev.outS : 0), what: () => MANN_WORDS[ev.name] ?? ev.name, move: (t) => { ev.hold = Math.max(0.3, ev.hold - (t - ev.at)); ev.at = t; }, max: ev.at + 1.5, drop: () => { gone.dead = true; drop(); }, ...(ev.name === 'lookDownUp' ? {lowFor: ev.inS + ev.hold + ev.outS} : {})});
        if (MANNERISMS[ev.name].kind !== 'action') {
          const e2: Ev = {...move, ...(isHead ? {kind: 'head' as const, lags: [0]} : {}), t: ev.at + ev.inS + ev.hold, dur: ev.outS, what: () => 'and lets go', move: (t) => { ev.hold = Math.max(0.3, t - ev.at - ev.inS); }, max: ev.at + ev.inS + ev.hold + 3};
          Object.defineProperty(e2, 'dead', {get: () => gone.dead});
          E.push(e2);
        }
      });
    }
    /** does it fit at t? every start at least SEP frames from every start of somebody else; never everybody moving at once */
    const placed: Ev[] = [];
    const busyAt = (e: Ev, t: number, sep = SEP): string | null => {
      for (const o of placed) {
        if (o.id === e.id) continue;
        for (const a of e.lags) for (const b of o.lags) if (Math.abs(t + a - o.t - b) * fps < sep - 0.01) return `${o.id}`;
        if (e.fidget && o.fidget && t < o.t + o.dur + 0.1 && t + e.dur + 0.1 > o.t) return `${o.id}`;       // one fidget in the group at a time
      }
      if (e.body && e.prio > 0 && ids.length > 2) {
        for (let s = t; s < t + e.dur; s += 0.1) if (ids.every((x) => x === e.id || placed.some((o) => o.id === x && o.body && s >= o.t && s <= o.t + o.dur))) return 'everybody';
      }
      return null;
    };
    const unsolved: string[] = [];
    const put = (e: Ev): boolean => {
      if (e.dead || e.done || (e.seg && deadSegs.has(e.seg))) return true;
      const own = placed.filter((o) => o.id === e.id && o.kind === e.kind);
      if (!e.fixed && ids.length > 1) {
        // first where it wants to be, then 4 to 8 frames on (seeded), then onward
        const j = 4 + Math.floor(5 * R(e.id, 'push', Math.round(e.t * 100)));
        const tries = [0, j, ...Array.from({length: Math.max(44, Math.ceil((e.max - e.t) * fps))}, (_, i) => i + 1)];
        const mate = e.mate;
        if (mate && !mate.dead) {
          // a look away and its way back are placed together: both fit, or there is no look away
          const L = mate.t - e.t, lim = mate.max;
          for (const d of tries) for (const q of [0, 2, -2, 4, -4, 6, 8, 11, 14, 18]) {
            const a = e.t + fr(d), b = a + L + fr(q);
            if (a > e.max || b > lim || b - a < 0.5 || busyAt(e, a) || busyAt(mate, b) || (e.seg && isLow(e.seg) && nodIn(e.id, a, b)) || inAny(quiet, a, a + 0.5) !== inAny(quiet, e.t, e.t + 0.5)) continue;
            e.t = a; e.move(a); mate.t = b; mate.move(b); placed.push(e, mate); mate.done = true; return true;
          }
          e.drop?.(); return false;
        }
        const t0 = e.t, okAt = tries.map((d) => t0 + fr(d)).find((t) => t <= e.max && ((e.kind === 'look' && e.lags.length < 2) || !inAny(quiet, t, t + (e.fidget ? e.dur : Math.min(0.6, e.dur)))) && !busyAt(e, t) && !(e.nod && lowUntil(e.id, plans[e.id].gaze!.segments, t) !== null) && !(e.lowFor && nodIn(e.id, t, t + e.lowFor)) && !own.some((o) => Math.abs(o.t - t) < 0.3 && o.kind !== 'look'));
        const tight = okAt === undefined && !e.drop ? tries.map((d) => t0 + fr(d)).find((t) => t <= e.max + 0.5 && !busyAt(e, t, 3.2) && !inAny(quiet, t, t + 0.6)) : undefined;      // a full room: a little closer, still apart
        if (tight !== undefined) { e.t = tight; e.move(tight); }
        else if (okAt === undefined) {
          if (e.drop) { e.drop(); return false; }
          const w = busyAt(e, t0);
          if (w) unsolved.push(`TOGETHER ${t0.toFixed(2)} s: ${e.id} (${e.what()}) starts with ${w}, and could not be moved`);
        } else if (okAt !== t0) { e.t = okAt; e.move(okAt); }
      } else if (e.fixed && ids.length > 1) {
        const o = placed.find((q) => q.id !== e.id && e.lags.some((a) => q.lags.some((b) => Math.abs(e.t + a - q.t - b) * fps < 3.99)));
        if (o) unsolved.push(`TOGETHER ${e.t.toFixed(2)} s: ${e.id} (${e.what()}) starts with ${o.id} (${o.what()}); both are tied to a word or were asked for`);
      }
      placed.push(e); return true;
    };
    const marry = (list: Ev[]) => list.forEach((e) => {
      const b = e.seg && metas.get(e.seg)?.why === 'away' ? metas.get(e.seg)!.pair : undefined, m = b && list.find((x) => x.seg === b);
      if (!m || !b) return;
      const L = plans[e.id].gaze!.segments, nx = L[L.indexOf(b) + 1];
      e.mate = m; m.max = Math.min(m.t + 1.6, nx ? nx[0] - 0.3 : 1e9);
    });
    marry(E);
    E.sort((a, b) => a.prio - b.prio || a.t - b.t);
    E.filter((e) => e.fixed).forEach(put);
    // the looks of one person keep their order: a look that was pushed may not pass the next one
    E.filter((e) => !e.fixed).forEach((e) => {
      if (e.kind === 'look' && !e.mate && !e.done && !(e.seg && deadSegs.has(e.seg))) {
        const list = plans[e.id].gaze!.segments, i = list.findIndex((s) => s[0] === e.t), nx = list[i + 1], pv = list[i - 1];
        if (pv && e.t < pv[0] + 0.35) { e.t = pv[0] + 0.35; e.move(e.t); }
        if (nx) e.max = Math.max(e.t, Math.min(e.max, nx[0] - 0.3));
      }
      put(e);
    });
    // a look that was pushed may have come to lie over a nod: that nod waits again, or goes
    placed.filter((e) => e.nod && !e.dead).forEach((e) => {
      const L = plans[e.id].gaze!.segments;
      if (lowUntil(e.id, L, e.t) === null) return;
      const t0 = nodTime(e.id, L, e.t), t = t0 === null ? undefined : Array.from({length: 24}, (_, i) => t0 + fr(i)).find((x) => x < until - 0.3 && lowUntil(e.id, L, x) === null && !busyAt(e, x));
      if (t === undefined) { e.dead = true; e.drop?.(); placed.splice(placed.indexOf(e), 1); } else { e.t = t; e.move(t); }
    });
    ids.forEach((id) => { plans[id].gaze!.segments.sort(byTime); plans[id].head!.sort(byTime); stance[id]?.sort((a, b) => a.at - b.at); });

    /* ---- 10. blinks: this person's own rate, uneven, at phrase ends and with wide looks ---- */
    const tuneBlinks = (id: string) => {
      const P = plans[id], B = P.blink!, c = cards[id], modes = B.modes ?? [], dur = until - from;
      // the rate of the card, times what the moment does to it (more while speaking: 26 against 17, S1; few in awe)
      let want = 0; const step = 0.25;
      for (let t = from; t < until; t += step) {
        const m = lastAt(modes as [number, string][], t)?.[1] as keyof typeof BLINK_PROFILE | undefined ?? 'rest';
        want += (step / 60) * (holy[id] ? c.blink * (m === 'awe' ? 0.8 : 1) : (c.blink * BLINK_PROFILE[m].perMin) / (m === 'speaking' ? 20 : m === 'listening' ? 18 : m === 'peace' ? 10 : 17));
      }
      const pauses = (P.blink!.pauses ?? []).filter((t) => t > from - 0.5 && t < until), keep = clamp((0.45 * want) / Math.max(0.1, 0.4 * pauses.length));
      B.pauses = pauses.filter((_, k) => R(id, 'pz', k) < keep);
      B.phraseEnds = (B.phraseEnds ?? []).filter((t) => t > from - 0.5 && t < until);
      const shifts = makeGazeTrack({fps, holy: holy[id], headStyle: P.headStyle, ...P.gaze!}).shifts;
      // the engine adds blinks for looks and pauses on top of its own rhythm: try rhythms until the sum is this person's rate
      let best = {cost: 1e9, k: 1, seed: B.seed};
      for (let j = 0; j < (dur < 25 ? 6 : 2); j++) for (let k = 0.15; k < 2.8; k *= 1.12) {
        const sd = j ? `${B.seed}#${j}` : B.seed;
        const ev = blinkEvents({fps, ...B, seed: sd, rateScale: k, gazeShifts: [...(B.gazeShifts ?? []), ...shifts]}).filter((e) => e.t >= from && e.t < until - 0.1), n = ev.filter((e) => e.amp > 0.6).length;
        const ts = [from, ...ev.map((e) => e.t), until], gap = Math.max(...ts.slice(1).map((t, i) => t - ts[i])), mean = dur / Math.max(1, want);
        const cost = Math.abs(n - want) + 0.4 * Math.max(0, gap / mean - 1.9) + 0.05 * Math.abs(Math.log(k)) + (holy[id] ? 3 * Math.max(0, n - Math.max(1, (12 * dur) / 60)) : 0);
        if (cost < best.cost) best = {cost, k, seed: sd};
      }
      B.rateScale = best.k; B.seed = best.seed;
    };
    ids.forEach((id) => {
      if (calmBlink(id)) plans[id].blink = {...plans[id].blink!, maxGap: 9};
      // a holy person's blink is whole, and never over His own open mouth (words closer than a blink are one stretch)
      if (holy[id]) plans[id].blink = {...plans[id].blink!, whole: true, notDuring: spans.filter((s) => s.who === id).flatMap((s) => phrasesOf(s.turn.words, 0.4)).map((q) => [q.start - 0.08, q.end + 0.08] as [number, number])};
      else plans[id].blink = {...plans[id].blink!, crisp: true};
      tuneBlinks(id);
    });

    /* ---- 11. no dead face: where a whole face would stand still too long, one small thing happens on it ---- */
    const moves: Record<string, boolean[]> = {}, filled: Record<string, number> = {};
    const measure = (id: string) => { moves[id] = faceMoves(makeFaceLife(plans[id]), from, until, fps, spec.people[id].back); };
    ids.forEach((id) => { measure(id); filled[id] = Math.floor(4 * R(id, 'f0')); });
    const LIMIT = (id: string) => (spec.people[id].back ? 50 : holy[id] ? 41 : 32);
    const AUX: Record<string, {r: AURecipe; s: [number, number]; what: string}> = {
      brow: {r: {1: 0.46, 2: 0.52}, s: [0.7, 1.2], what: 'the brows lift: a thought'}, weigh: {r: {4: 0.52}, s: [0.7, 1], what: 'the brow draws in: weighs it'},
      soft: {r: {12: 0.46, 6: 0.22, 1: 0.32, 2: 0.3}, s: [0.9, 1.35], what: 'the face softens'}, lips: {r: {24: 0.46, 17: 0.22}, s: [0.7, 1.1], what: 'the lips press'},
      hSoft: {r: {1: 0.3, 12: 0.42, 6: 0.12}, s: [1.1, 1.45], what: 'the face warms a little, slowly'}, hLids: {r: {1: 0.36, 2: 0.26, 12: 0.14}, s: [1, 1.35], what: 'the brows move softly: a thought'},
    };
    const fill = (id: string, t: number, last = t + 0.5, first = t - 0.5): boolean => {
      const c = cards[id], n = filled[id]++, q = inAny(quiet, t - 0.2, t + 0.8), sadBase = /sad|grief|sorrow|concern|shame|fear|worr|tears|anger/i.test(`${spec.people[id].base ?? ''} ${lastAt((spec.people[id].feel ?? []) as [number, string][], t)?.[1] ?? ''}`);
      if (beats[id].some((b) => t > b.from && t < b.to)) return false;
      const order = holy[id] ? (q ? ['hLids', 'hSoft'] : ['hSoft', 'hLids', 'incline']) : q ? ['brow', 'glance', 'lips'] : ['glance', 'brow', c.listens === 'tilts' ? 'tilt' : 'weigh', sadBase ? 'lips' : 'soft', 'tilt', 'weigh'];
      let kind = spec.people[id].back ? 'tilt' : order[n % order.length];
      const dur = until - from, looks = plans[id].gaze!.segments.filter((s) => s[0] > from && s[0] < until).length;
      if (kind === 'glance' && ((looks / dur) * 10 > 4 || nodIn(id, t - 0.1, t + 1.9))) kind = 'weigh';
      if (kind === 'glance') {
        const mine = plans[id].gaze!.segments, keepSegs = segs[id];
        segs[id] = mine; mine.forEach((s) => { if (!metas.has(s)) metas.set(s, {why: 'back', name: AHEAD}); });
        const s = addAway(id, t, clamp((0.9 + 0.6 * R(id, 'gl', n)) / c.tempo, 0.6, 1.8), `f${n}`);
        segs[id] = keepSegs;
        if (s) {
          const b = metas.get(s)!.pair!; quietHead(id);
          const pre = (x: Seg) => { const L = plans[id].gaze!.segments; return L[L.indexOf(x) - 1]; };
          const pair = [s, b].map((x) => (x[0] < until ? lookEv(id, x, pre(x)) : null)).filter((e): e is Ev => !!e);
          marry(pair); pair.forEach((e) => { if (e.seg === s) e.max = s[0] + 0.3; });
          pair.forEach(put);
          plans[id].gaze!.segments.sort(byTime);
          if (!deadSegs.has(s)) return true;
        }
        kind = 'brow';
      }
      if (kind === 'tilt' || kind === 'incline') {
        const H = plans[id].head!, nearHold = H.some((h) => ['tilt', 'bow', 'lift', 'away', 'level'].includes(h[1]) && Math.abs(h[0] - t) < (spec.people[id].back ? 1.1 : 2.2)), sd: -1 | 1 = R(id, 'fs', n) < 0.5 ? -1 : 1;
        if (!nearHold && !spans.some((s) => s.who === id && t > s.start - 0.5 && t < s.end)) {
          const h: HeadCue = [t, 'tilt', holy[id] ? 0.85 : clamp(0.95 * c.size, 0.7, 1.15), sd], back: HeadCue = [t + (holy[id] ? 3 : 1.7) + R(id, 'fb', n), 'level'];
          const mk = (x: HeadCue, what: string): Ev => ({id, t: x[0], lags: [0], dur: 0.7, kind: 'head', body: true, prio: 1, what: () => what, move: (tt) => { x[0] = tt; }, max: x[0] + 0.4, drop: () => { plans[id].head = plans[id].head!.filter((y) => y !== x); }});
          plans[id].head!.push(h);
          if (put(mk(h, holy[id] ? 'inclines the head a little, slowly' : 'tilts the head'))) {
            plans[id].head!.push(back); if (back[0] < until && !inAny(quiet, back[0])) { const e = mk(back, 'the head comes level'); delete e.drop; e.max = back[0] + 6; put(e); }
            plans[id].head!.sort(byTime); return true;
          }
        }
        if (spec.people[id].back) return false;                // no face to fill: a feeling on it would be seen by nobody
        kind = holy[id] ? 'hSoft' : 'weigh';
      }
      const A = AUX[kind] ?? AUX.brow; let len = A.s[0] + (A.s[1] - A.s[0]) * R(id, 'fd', n);
      // two of these never lie on top of each other (together they would hold the face in a new place instead of moving it), and
      // no two people do one at the same moment
      const free = (x: number, l: number, near: number) => !slots[id].some(([a, b]) => x < b + 0.3 && x + l > a - 0.3) && !ids.some((o) => o !== id && (slots[o].some(([a]) => Math.abs(a - x) < fr(near + 1)) || placed.some((e) => e.id === o && e.body && Math.abs(e.t - x) < fr(near - 1))));
      let found: [number, number] | undefined;
      for (const [l, near] of [[len, 4], [A.s[0], 4], [A.s[0], 2]]) for (let d = 0; d < 45 && !found; d++) for (const sg of [1, -1]) { const x = t + sg * fr(d); if (!found && x > first && x < last && free(x, l, near)) found = [x, l]; }
      if (!found) return false;
      [t, len] = found;
      slots[id].push([t, t + len]);
      plans[id].au!.cues.push([t, A.r, (holy[id] ? 0.85 + 0.25 * R(id, 'fk', n) : (1 + 0.2 * R(id, 'fk', n)) * clamp(0.8 + 0.25 * c.size, 0.97, 1.15)), {micro: len, add: true, slow: true}]);
      plans[id].au!.cues.sort(byTime);
      tables[id].push({t, what: A.what});
      return true;
    };
    for (let round = 0; round < 11; round++) {
      let any = false;
      for (const id of ids) {
        const holds = faceHolds(moves[id], from, fps).filter((h) => h[2] > LIMIT(id) - (h[0] <= from + 0.01 ? 8 : 0));      // a shot never opens on a dead face
        if (!holds.length) continue;
        let did = false;
        holds.forEach(([a, b, L]) => { const into = Math.min(L * (0.42 + 0.14 * R(id, 'fi', round, Math.round(a * 10))), LIMIT(id) - 15 - 6 * R(id, 'fj', round)) * (a <= from + 0.01 ? 0.7 : 1); const t = a + fr(into); if (t < b - 0.1) for (let k = 0, hit = false; k < 3 && !hit; k++) { hit = fill(id, spec.people[id].back ? Math.min(b - 0.3, t + 0.5 * k) : t, b - 0.25, a + 0.12); did = hit || did; } });
        if (did) { any = true; measure(id); }
      }
      if (!any) break;
    }
    // nothing fitted there: a plain blink does (only where the person has not just blinked)
    ids.forEach((id) => {
      const B = plans[id].blink!, ev = makeFaceLife(plans[id]).tracks.blink?.events ?? [], n = ev.filter((e) => e.t >= from && e.t < until).length, room = Math.ceil((1.35 * cards[id].blink * (until - from)) / 60);
      faceHolds(moves[id], from, fps).filter((h) => h[2] > LIMIT(id) + 1).slice(0, Math.max(holy[id] ? 0 : 1, room - n)).forEach(([a, b]) => { B.extra = [...(B.extra ?? []), (a + b) / 2]; });
      if (B.extra?.length) measure(id);
    });
    // never the whole group at rest for more than 20 frames
    if (ids.length > 1) for (let round = 0; round < 5; round++) {
      const all = moves[ids[0]].map((_, i) => ids.every((id) => !moves[id][i])), bad = runsOf(all, true).filter(([a, b]) => b - a + 1 > 20);
      if (!bad.length) break;
      const touched = new Set<string>();
      bad.forEach(([a, b]) => {
        const t = from + (a + Math.min(12, (b - a) / 2)) / fps, id = [...ids].sort((x, y) => Number(holy[x]) - Number(holy[y]) || filled[x] - filled[y] || cards[y].restless - cards[x].restless)[0];
        if (fill(id, t)) touched.add(id);
      });
      touched.forEach(measure);
      if (!touched.size) break;
    }
    // what is left is said, not hidden
    ids.forEach((id) => faceHolds(moves[id], from, fps).forEach(([a, b, L]) => { if (L > LIMIT(id) + 4) check.push(`STILL ${a.toFixed(2)} to ${b.toFixed(2)} s: nothing on the face of ${id} moves for ${L} frames`); }));
    if (ids.length > 1) runsOf(moves[ids[0]].map((_, i) => ids.every((id) => !moves[id][i])), true).forEach(([a, b]) => { if (b - a + 1 > 20) check.push(`ALL STILL ${(from + a / fps).toFixed(2)} s: nobody's face moves for ${b - a + 1} frames`); });
    check.push(...unsolved);
    ids.forEach((id) => (plans[id].head ?? []).forEach((h) => { if (isNod(h) && (h[2] ?? 1) >= 0.3 && h[0] > from && h[0] < until && !speechHead[id].includes(h) && !inBeat(id, h[0]) && lowUntil(id, plans[id].gaze!.segments, h[0]) !== null) check.push(`NOD ${h[0].toFixed(2)} s: ${id} nods while the eyes are away or down`); }));

    placed.forEach((e) => {
      if (e.dead || e.t < from || e.t > until) return;
      tables[e.id].push({t: e.t, what: e.what()});
      e.lags.forEach((l, i) => starts[e.id].push({t: e.t + l, kind: i && e.also ? e.also : e.kind}));
    });
  };

  const C = conversation(parties, turns, {until: until + 0.5, from, fps, ...(heardAll.length ? {narration: {words: heardAll, stress: narStress}} : {}), adjust});
  check.push(...C.$notes);

  ids.forEach((id) => (spec.people[id].does ?? []).forEach(([t, h]) => { const e = mann[id]?.events.find((x) => x.name === h); if (!e) check.push(`HABIT "${h}" of ${id} at ${t.toFixed(2)} s found no free moment there: move it`); else if (Math.abs(e.at - t) > 0.5) check.push(`HABIT "${h}" of ${id} was moved from ${t.toFixed(2)} to ${e.at.toFixed(2)} s`); }));

  /* ---- 12. hand it over ---- */
  const out = {} as ShotLifeResult;
  for (const id of ids) {
    const p = spec.people[id], c = cards[id];
    const L: PersonLife = {id, card: c, holy: holy[id], fl: C[id], ...(mann[id]?.events.length ? {mann: mann[id]} : {}), ...(stance[id] ? {stance: stance[id]} : {}), ...(gestures[id] ? {gestures: gestures[id]} : {}),
      timetable: tables[id].sort((a, b) => a.t - b.t), seed: p.seed, facing: facing[id], legs: p.legs ?? 'robe', stanceDur: holy[id] ? 1.6 : clamp(0.85 / c.tempo, 0.6, 1.3), ...(lean[id].length ? {lean: lean[id]} : {}), starts: starts[id].sort((a, b) => a.t - b.t)};
    (out as Record<string, PersonLife>)[id] = L;
  }
  const report = () => {
    const lines = ids.map((id) => {
      const c = cards[id], n = (C[id].tracks.blink?.events ?? []).filter((e) => e.t >= from && e.t < until).length;
      return `${id}: tempo ${c.tempo.toFixed(2)}, size ${c.size.toFixed(2)}, ${n} blinks, reacts after ${c.reaction} frames, listens: ${c.listens}${holy[id] ? ', HOLY' : ''}`;
    });
    ids.flatMap((id) => out[id].timetable.map((x) => ({...x, id}))).sort((a, b) => a.t - b.t).forEach((x) => lines.push(`${x.t.toFixed(2)} s ${x.id}: ${x.what}`));
    return lines.join('\n');
  };
  Object.defineProperty(out, '$report', {value: report, enumerable: false});
  Object.defineProperty(out, '$check', {value: check, enumerable: false});
  Object.defineProperty(out, '$spec', {value: spec, enumerable: false});
  return out;
}

/** one person alone */
export function soloLife(p: ShotPerson & {until: number; from?: number; narration?: ShotLifeSpec['narration']}): PersonLife {
  const {until, from, narration, ...person} = p;
  return shotLife({from, until, narration, people: {me: person}}).me;
}
