/**
 * Sequences.ts: the named camera patterns of three to five shots (camera upgrade, 2026-12-28). OPT-IN: no finished video imports it.
 *
 * WHAT IT IS. One data file holds the patterns, `docs/ideas/camera_sequences.json`. The planner reads it in Python
 * (`python tools/camera_pick.py plan <video>`) and scene code reads it here, so the two can never disagree.
 * The page for people: docs/ideas/CAMERA_SEQUENCES.md. How to use a pattern: skill shot-design, references/SEQUENCES.md.
 *
 * HOW A SCENE USES IT
 *   const shots = sequenceShots('question_to_proof', {start: tl.at('Paul'), length: 11.5, holy: false});
 *   // shots[i] = {n, size, angle, move, recipe, lens, from, to, what, tag, sameAs, holyOk}
 *   // build each shot with the recipe it names (Recipes.ts: lockOff, pushIn, pullOut, ...), from `from` to `to` seconds
 *   const report = checkSequence('question_to_proof', shots);     // report.ok, report.issues
 *
 * It gives sizes, heights, moves and times. It does NOT place a camera: the place, the people and the walls are the scene's, and
 * every recipe still checks its own frame (checkRecipes). Start times come from spoken phrases (tl.at), never typed seconds.
 *
 * HONEST LIMITS: the patterns are film practice, not tested on our viewers. The check reads the list (order, size, height, lens,
 * length). It cannot see whether two "twin" frames really look alike: look at the stills.
 */
import data from '../../../docs/ideas/camera_sequences.json';

export type SeqSize = 'ECU' | 'CU' | 'MCU' | 'MS' | 'FS' | 'WS' | 'EWS' | 'INSERT';
export type SeqTag = 'far' | 'reveal' | 'sign' | 'map' | 'proof' | 'twin' | 'count' | 'two' | 'still' | 'holy' | 'witness';
export type SeqShotDef = {size: SeqSize; angle: string; move: string; seconds: number; what: string; tag?: SeqTag; same_as?: number; turned?: number;
  key?: boolean; no_holy?: boolean; holy_swap?: {size?: SeqSize; angle?: string; move?: string}};
export type SeqDef = {id: string; name: string; feel: string; from: string; cam: number; words: string[]; situations: string[]; shots: SeqShotDef[];
  check: string; rules: (string | number)[][]; holy: boolean; holy_note: string; total: number; spare?: boolean};
export type SeqShot = {
  /** 1, 2, 3 ... inside the pattern */ n: number; size: SeqSize; angle: string; move: string;
  /** the function of Recipes.ts (or Moves.ts) that builds this move */ recipe: string;
  /** degrees, the field of view our lens table gives this size */ lens: number;
  /** seconds on the video's clock */ from: number; to: number; what: string; tag?: SeqTag;
  /** this shot must be framed like shot number `sameAs` (same size, height and lens) */ sameAs?: number;
  /** degrees to turn a flat person for this shot, when the pattern asks for it */ turned?: number;
  /** the thing the line names is seen here: centred, the camera at rest */ key?: boolean;
  /** false: no holy figure may stand in this frame (it looks down or rises) */ holyOk: boolean;
};
export type SeqIssue = {level: 'FAIL' | 'WARN'; what: string};

const LIB = data as unknown as {holy_limits: {min_move_s: number; top_speed_mps: number; max_push_m: number; max_arc_deg: number; max_low_deg: number}; sequences: SeqDef[]};

/** the limits of a camera move with a holy figure in the frame (one place for the numbers) */
export const HOLY_LIMITS = LIB.holy_limits;
export const SEQUENCES: SeqDef[] = LIB.sequences;
export const SEQUENCE_IDS = SEQUENCES.map((q) => q.id);
export const sequenceById = (id: string): SeqDef => {
  const q = SEQUENCES.find((x) => x.id === id);
  if (!q) throw new Error(`Sequences: no pattern "${id}". There are: ${SEQUENCE_IDS.join(', ')}`);
  return q;
};

/** move name (docs/ideas/camera_when.json) -> the function that builds it */
export const RECIPE_FOR: Record<string, string> = {
  hold: 'lockOff', 'slow push in': 'pushIn', 'punch in': 'punchIn', 'pull out': 'pullOut', 'follow behind': 'followWalker', 'follow lead': 'followWalker',
  'follow beside': 'followWalker', 'pan with': 'panWith', 'pan reveal': 'panReveal', 'tilt up': 'tiltUp', 'crane up': 'craneUp', arc: 'arcSmall',
  'rack focus': 'rackBetween', 'enter by a doorway': 'enterByDoor', handheld: 'camShake',
};
const LENS: Record<SeqSize, number> = {EWS: 24, WS: 28, FS: 35, MS: 50, MCU: 65, CU: 85, ECU: 85, INSERT: 50};
const RANK: Record<SeqSize, number> = {EWS: 0, WS: 1, FS: 2, MS: 3, MCU: 4, CU: 5, ECU: 6, INSERT: 5};
/** moves that may never be used with a holy figure in the frame */
const NOT_HOLY = ['punch in', 'whip pan', 'handheld', 'dolly zoom', 'crane up'];

/**
 * The shot list of one pattern, stretched to `length` seconds from `start`.
 * `holy`: a holy figure is in these shots. The pattern's own swaps are applied, and a shot that may not hold one says `holyOk: false`.
 */
export function sequenceShots(id: string, o: {start: number; length?: number; holy?: boolean}): SeqShot[] {
  const q = sequenceById(id);
  const len = o.length ?? q.total;
  let t = o.start;
  return q.shots.map((s, i) => {
    const sw = o.holy && s.holy_swap ? s.holy_swap : {};
    const size = (sw.size ?? s.size) as SeqSize, angle = sw.angle ?? s.angle, move = sw.move ?? s.move;
    const d = (len * s.seconds) / q.total;
    const shot: SeqShot = {n: i + 1, size, angle, move, recipe: RECIPE_FOR[move] ?? move, lens: LENS[size], from: t, to: t + d, what: s.what, tag: s.tag,
      sameAs: s.same_as, turned: s.turned, key: s.key, holyOk: !s.no_holy};
    t += d;
    return shot;
  });
}

/** The pattern's own rules, read on a shot list (the same rules tools/qa_cine.py reads on the plan). */
export function checkSequence(id: string, shots: SeqShot[], o: {holy?: boolean} = {}): {ok: boolean; issues: SeqIssue[]; check: string} {
  const q = sequenceById(id);
  const issues: SeqIssue[] = [];
  const fail = (what: string) => issues.push({level: 'FAIL', what: `${q.name}: ${what}`});
  const at = (n: number) => shots.find((s) => s.n === n);
  for (const r of q.rules) {
    const [kind, a, b] = r;
    if (kind === 'same_as') {
      const x = at(a as number), y = at(b as number);
      if (x && y && (x.size !== y.size || x.angle !== y.angle || x.lens !== y.lens)) fail(`shots ${b} and ${a} must share size, height and lens`);
    } else if (kind === 'before') {
      const k = shots.findIndex((s) => s.tag === a);
      if (k < (b as number)) fail(`${b} shot(s) must come before the ${a}`);
    } else if (kind === 'locked') {
      for (const s of shots) if (s.tag === a && s.move !== 'hold') fail(`the ${a} shot must be locked, it has "${s.move}"`);
    } else if (kind === 'not_first') {
      if (shots[0]?.tag === a) fail(`the ${a} must not come first`);
    } else if (kind === 'first_tag') {
      if (shots[0]?.tag !== a) fail(`the first shot must be the ${a}`);
    } else if (kind === 'tighter') {
      const rk = shots.filter((s) => s.size !== 'INSERT').map((s) => RANK[s.size]);
      if (rk.some((v, i) => i > 0 && v < rk[i - 1])) fail(`each shot must be as tight as the last or tighter (${shots.map((s) => s.size).join(' ')})`);
    } else if (kind === 'last_longest') {
      const L = shots.map((s) => s.to - s.from);
      if (L.length && L[L.length - 1] + 0.05 < Math.max(...L)) fail('the last shot must be the longest');
    } else if (kind === 'has_tag') {
      if (!shots.some((s) => s.tag === a)) fail(`no ${a} shot`);
    }
  }
  if (o.holy) {
    for (const s of shots) {
      if (!s.holyOk) issues.push({level: 'WARN', what: `${q.name}: shot ${s.n} may hold no holy figure (the land or the sky only)`});
      else if (NOT_HOLY.includes(s.move)) fail(`shot ${s.n}: "${s.move}" is never used with a holy figure in the frame`);
      else if (s.angle === 'high' || s.angle === 'overhead') fail(`shot ${s.n}: a holy figure is never seen from above`);
      else if (s.move !== 'hold' && s.to - s.from < HOLY_LIMITS.min_move_s) fail(`shot ${s.n}: a move of ${(s.to - s.from).toFixed(1)} s with a holy figure (${HOLY_LIMITS.min_move_s} s or more)`);
    }
  }
  return {ok: !issues.some((i) => i.level === 'FAIL'), issues, check: q.check};
}

/** Which patterns fit a situation of the WHEN table ("arrives", "comparison", "holy" ...), without the two used last. */
export const sequencesFor = (situation: string, lastUsed: string[] = []): SeqDef[] =>
  SEQUENCES.filter((q) => q.situations.includes(situation) && !lastUsed.includes(q.id)).sort((a, b) => Number(!!a.spare) - Number(!!b.spare));
