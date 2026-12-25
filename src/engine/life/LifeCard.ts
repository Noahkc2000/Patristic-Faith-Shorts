/* =====================================================================================================================
   LifeCard — a PERSONALITY CARD: how THIS person moves (stage 2 "how alive the people are", 2026-12-25). OPT-IN. Pure.

   PLAIN WORDS: until now everybody on screen breathed, blinked, nodded and turned in the same way and at the same speed. A
   card gives each person their own way: quick or slow, big or small, a direct look or a shy one, restless or calm. The
   engine in ShotLife.ts reads the card and works out every move from it.

   WHERE THE NUMBERS COME FROM: docs/research/CHARACTERS_2026-12/02_raw_life_research.md, sections C2 (the dials) and C3 (age,
   status, mood). "S51" is a source number in that file. CRAFT = what practitioners say. OURS = our own starting value.
   TRUTH CHECK: these are STAGE SIGNS that viewers agree on. They are not facts about real kings, servants or old people
   (Hall 2005, S52; Thoresen 2012, S41).

   USE
     cardFor({seed: 11, age: 63})                 an elder, a little unlike every other elder
     lifeCard('king', {habit: 'adjustMantle'})     a preset with one dial changed
     withMood(lifeCard('mother'), 'grieving')      the same woman on a bad day
     checkCast({peter, john})                     says which two people move too much alike
   REVERENCE: `holyGuard` is applied LAST to a holy person, after any card, mood or override. It guards the CARD.
   The face has its own guard in FaceLife (`noLines`: no lines, no teeth, a gentle smile at most). What a scene types straight on the
   <LampRig> (turn, pitch, a viseme, a performance) is NOT guarded here: that stays the scene's duty.
   ===================================================================================================================== */
import {clamp, rand01} from '../face/faceMath';
import type {MannerismName} from '../motion/Mannerisms';

export type LifeCard = {
  /** 0.7 slow .. 1 .. 1.4 quick: divides the length of every move and gap; sets the breath rate */
  tempo: number;
  /** 0.5 small .. 1 .. 1.4 large: head degrees, gesture reach, weight shift */
  size: number;
  /** blinks a minute at rest: 9 calm authority .. 17 .. 30 nervous */
  blink: number;
  /** 0..1 share of time the eyes are ON the person or thing: 0.3 shy .. 0.55 .. 0.85 direct */
  gaze: number;
  /** frames from a cue to the first visible change: 6 quick .. 14 .. 30 weighs it first */
  reaction: number;
  /** small changes of posture a minute: 0 .. 3 .. 8 */
  restless: number;
  /** -1 bowed, closed .. 0 .. +1 upright, open */
  posture: number;
  /** 0 bound (no overshoot) .. 0.5 .. 1 free (10 to 12 % overshoot) */
  flow: number;
  listens: 'nods' | 'still' | 'tilts' | 'looksDown' | 'leansIn';
  /** ONE signature habit (a MannerismName), used once or twice a video */
  habit?: string;
  /** 0..1 how readily the head joins a look (Fuller 1992, S16: some people are "head movers", some are not) */
  headMover?: number;
};

const habit = (n: MannerismName): string => n;

export const LIFE_PRESETS: Record<'plain' | 'elder' | 'youth' | 'child' | 'king' | 'servant' | 'soldier' | 'mother' | 'scholar' | 'labourer', LifeCard> = {
  // the middle of every dial: C2. Blink 17 at rest: Bentivoglio 1997, S1. Reaction 12 to 21 f: S36, S37
  plain: {tempo: 1, size: 1, blink: 17, gaze: 0.55, reaction: 14, restless: 3, posture: 0, flow: 0.5, listens: 'nods', headMover: 0.5},
  // slower beat over 75: S51. Four times fewer weight transfers: S20. Smaller upper-chest breath: S26 (ShotLife reads tempo and
  // size for it). A slow tempo WITH a direct look reads as wisdom, with a wandering look as lost: OURS
  elder: {tempo: 0.8, size: 0.8, blink: 14, gaze: 0.68, reaction: 20, restless: 1, posture: -0.15, flow: 0.3, listens: 'nods', headMover: 0.6},
  // tempo 1.0 to 1.2, free flow, more weight shifts than elders: S20; the rest CRAFT
  youth: {tempo: 1.15, size: 1.1, blink: 18, gaze: 0.55, reaction: 11, restless: 5, posture: 0.15, flow: 0.75, listens: 'leansIn', headMover: 0.55},
  // preferred beat about twice as quick at 4 to 5 years: S51; restless, short delay: CRAFT
  child: {tempo: 1.4, size: 1.2, blink: 20, gaze: 0.45, reaction: 8, restless: 7, posture: 0.1, flow: 0.9, listens: 'tilts', headMover: 0.8},
  // looks as much while speaking as while listening: S53; few blinks read as clever: S6; slow, few but wide moves, answers late:
  // Johnstone, S70, CRAFT
  king: {tempo: 0.78, size: 1.15, blink: 10, gaze: 0.85, reaction: 26, restless: 0.8, posture: 0.9, flow: 0.2, listens: 'still', headMover: 0.7},
  // quick, small, near the body, eyes down with quick glances back: Johnstone, S70, CRAFT; low status looks less: S53
  servant: {tempo: 1.2, size: 0.65, blink: 22, gaze: 0.35, reaction: 8, restless: 3.5, posture: -0.6, flow: 0.3, listens: 'looksDown', headMover: 0.35},
  // direct, sustained, controlled = steady: Laban, tested in S50; upright, even weight, few fidgets: CRAFT
  soldier: {tempo: 1, size: 0.8, blink: 12, gaze: 0.8, reaction: 10, restless: 0.6, posture: 0.8, flow: 0.05, listens: 'still', headMover: 0.75},
  // light and sustained reads as agreeable: S50; the friendliest blink rate is 18: S6; the rest OURS
  mother: {tempo: 0.92, size: 0.95, blink: 18, gaze: 0.72, reaction: 11, restless: 2.2, posture: 0.05, flow: 0.6, listens: 'tilts', headMover: 0.6},
  // thinks before he answers and looks away to do it: Andrist 2013, S10; the head leads (Chekhov, S69, CRAFT)
  scholar: {tempo: 0.9, size: 0.75, blink: 11, gaze: 0.48, reaction: 19, restless: 2, posture: -0.2, flow: 0.35, listens: 'tilts', habit: habit('touchChin'), headMover: 0.65},
  // big, loose, from the body: Neff 2010, S34 (size and ease read as outgoing); the rest CRAFT
  labourer: {tempo: 1.05, size: 1.3, blink: 16, gaze: 0.6, reaction: 15, restless: 4, posture: 0.2, flow: 0.7, listens: 'nods', habit: habit('thumbsInBelt'), headMover: 0.4},
};

export type LifeMood = 'afraid' | 'grieving' | 'joyful' | 'angry' | 'awed' | 'weary';

/** keep every dial inside what the engines (and a real body) can do */
const tidy = (c: LifeCard): LifeCard => ({
  ...c,
  tempo: clamp(c.tempo, 0.55, 1.6), size: clamp(c.size, 0.4, 1.5), blink: clamp(c.blink, 3, 36), gaze: clamp(c.gaze, 0.15, 0.97),
  reaction: Math.round(clamp(c.reaction, 4, 40)), restless: clamp(c.restless, 0, 9), posture: clamp(c.posture, -1, 1), flow: clamp(c.flow, 0, 1),
  ...(c.headMover !== undefined ? {headMover: clamp(c.headMover)} : {}),
});

export function lifeCard(preset: keyof typeof LIFE_PRESETS | LifeCard, over: Partial<LifeCard> = {}): LifeCard {
  const base = typeof preset === 'string' ? LIFE_PRESETS[preset] : preset;
  if (!base) throw new Error(`LifeCard: no preset called "${String(preset)}". Known: ${Object.keys(LIFE_PRESETS).join(', ')}`);
  return tidy({...base, ...over});
}

/** [multiplier or absolute value] of each dial in a mood, at full strength (C3; afraid: S7, S27; joyful: Lasseter, S55; angry and
 *  its few blinks: S59; the rest CRAFT and OURS) */
const MOODS: Record<LifeMood, {tempo: number; size: number; blink: number; gaze: number; reaction: number; restless: number; posture: number; flow: number; listens?: LifeCard['listens']}> = {
  afraid:   {tempo: 1.2, size: 0.7, blink: 29, gaze: 0.6, reaction: 0.6, restless: 1.4, posture: -0.5, flow: 0.3, listens: 'still'},
  grieving: {tempo: 0.7, size: 0.7, blink: 12, gaze: 0.6, reaction: 1.4, restless: 0.5, posture: -0.7, flow: 0.6, listens: 'looksDown'},
  joyful:   {tempo: 1.2, size: 1.2, blink: 20, gaze: 1.1, reaction: 0.8, restless: 1.3, posture: 0.4, flow: 1.3},
  angry:    {tempo: 1.1, size: 1.1, blink: 8, gaze: 1.4, reaction: 0.7, restless: 0.5, posture: 0.3, flow: 0.3, listens: 'still'},
  awed:     {tempo: 0.8, size: 0.7, blink: 6, gaze: 1.6, reaction: 1.2, restless: 0.1, posture: 0.1, flow: 0.5, listens: 'still'},
  weary:    {tempo: 0.75, size: 0.8, blink: 22, gaze: 0.85, reaction: 1.4, restless: 0.7, posture: -0.4, flow: 0.7},
};

/** the same person in a mood. k 0..1 = how strong. */
export function withMood(card: LifeCard, mood: LifeMood, k = 1): LifeCard {
  const m = MOODS[mood], u = clamp(k), x = (v: number) => 1 + (v - 1) * u;
  return tidy({...card, tempo: card.tempo * x(m.tempo), size: card.size * x(m.size), blink: card.blink + (m.blink - card.blink) * 0.85 * u, gaze: card.gaze * x(m.gaze),
    reaction: card.reaction * x(m.reaction), restless: card.restless * x(m.restless), posture: card.posture + m.posture * u, flow: card.flow * x(m.flow),
    ...(m.listens && u >= 0.5 ? {listens: m.listens} : {})});
}

/* ------------------------------------------------ the holy card ------------------------------------------------ */
/** Christ, His mother, saints, angels: still, with life under it (section D2). Blinks 8 to 12: 9 reads as clever, 18 as friendly,
 *  so 10 keeps dignity without going cold (S6). Direct, light, sustained: S50. */
export const HOLY_CARD: LifeCard = {tempo: 0.75, size: 0.6, blink: 10, gaze: 0.85, reaction: 18, restless: 0, posture: 0.25, flow: 0.1, listens: 'still', headMover: 0.5};

/** The clamps of the reverence rule. Applied LAST, whatever the card, mood or override said. */
export function holyGuard(card: LifeCard): LifeCard {
  const {habit: _none, ...c} = card;
  void _none;
  return {...c, tempo: clamp(c.tempo, 0.65, 0.88), size: clamp(c.size, 0.45, 0.7), blink: clamp(c.blink, 8, 12), gaze: clamp(c.gaze, 0.75, 0.95),
    reaction: Math.round(clamp(c.reaction, 10, 26)), restless: clamp(c.restless, 0, 1), posture: clamp(c.posture, 0, 0.5), flow: clamp(c.flow, 0, 0.15),
    listens: 'still', headMover: clamp(c.headMover ?? 0.5, 0.3, 0.6)};
}

/* ------------------------------------------------ one person unlike the next ------------------------------------------------ */
/** The same seed gives the same person. Default spread 0.2: tempo and size up to 20 % either way, blinks 30 %, reaction 40 %. */
export function varyCard(card: LifeCard, seed: number, spread = 0.2): LifeCard {
  const r = (k: string) => 2 * rand01('card', seed, k) - 1;
  return tidy({...card, tempo: card.tempo * (1 + spread * r('tempo')), size: card.size * (1 + spread * r('size')), blink: card.blink * (1 + 1.5 * spread * r('blink')),
    gaze: card.gaze * (1 + spread * r('gaze')), reaction: card.reaction * (1 + 2 * spread * r('reaction')), restless: card.restless * (1 + 1.5 * spread * r('restless')),
    posture: card.posture + 1.25 * spread * r('posture'), flow: card.flow + spread * r('flow'), headMover: (card.headMover ?? 0.5) + 1.25 * spread * r('head')});
}

const LISTENS: LifeCard['listens'][] = ['nods', 'tilts', 'nods', 'leansIn', 'still'];

/** A card for a person you know only by age. Under 12 a child, 12 to 25 a youth, over 58 an elder, else plain; then varied by seed. */
export function cardFor(p: {seed: number; age?: number; sex?: 'm' | 'f'; holy?: boolean}, preset?: keyof typeof LIFE_PRESETS): LifeCard {
  if (p.holy) return holyGuard(varyCard(preset ? LIFE_PRESETS[preset] : HOLY_CARD, p.seed, 0.1));
  const name = preset ?? (p.age === undefined ? 'plain' : p.age < 12 ? 'child' : p.age <= 25 ? 'youth' : p.age > 58 ? 'elder' : 'plain');
  const c = varyCard(LIFE_PRESETS[name], p.seed);
  // an unnamed plain person also gets a way of listening of their own
  return preset || name !== 'plain' ? c : {...c, listens: LISTENS[Math.floor(rand01('card', p.seed, 'listens') * LISTENS.length)]};
}

/* ------------------------------------------------ are these two people different enough? ------------------------------------------------ */
const FAR = 0.2;
const ratio = (a: number, b: number) => Math.max(a, b) / Math.max(1e-6, Math.min(a, b));
const differs = (a: number, b: number) => Math.abs(a - b) >= FAR * Math.max(Math.abs(a), Math.abs(b)) - 1e-9 && a !== b;

/** how many of the nine dials differ by 20 % or more, and the tempo ratio (1.25 = one is a quarter quicker) */
export function contrastOf(a: LifeCard, b: LifeCard): {dials: number; tempo: number} {
  const n = [differs(a.tempo, b.tempo), differs(a.size, b.size), differs(a.blink, b.blink), differs(a.gaze, b.gaze), differs(a.reaction, b.reaction),
    Math.abs(a.restless - b.restless) >= 0.5 && differs(a.restless, b.restless),
    Math.abs(a.posture - b.posture) >= FAR * 2, Math.abs(a.flow - b.flow) >= FAR, a.listens !== b.listens].filter(Boolean).length;
  return {dials: n, tempo: ratio(a.tempo, b.tempo)};
}

/** one line for every pair that differs on fewer than 3 dials, or by less than 20 % in tempo (the contrast rule of C2) */
export function checkCast(cards: Record<string, LifeCard>): string[] {
  const ids = Object.keys(cards), out: string[] = [];
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => {
    const c = contrastOf(cards[a], cards[b]), why: string[] = [];
    if (c.dials < 3) why.push(`only ${c.dials} of 9 dials differ (3 needed)`);
    if (c.tempo < 1 + FAR - 1e-9) why.push(`tempo differs by ${Math.round((c.tempo - 1) * 100)} % (20 needed)`);
    if (why.length) out.push(`ALIKE ${a} and ${b}: ${why.join(', ')}`);
  }));
  return out;
}
