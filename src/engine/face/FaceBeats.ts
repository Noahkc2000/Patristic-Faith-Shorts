/* =====================================================================================================================
   FaceBeats — STORY BEATS for a face: a change of thought or feeling, phrased over time the way an actor plays it
   (Ultra T11, 2026-12-19). OPT-IN. Pure data + pure functions.

   PLAIN WORDS: "doubt turning to belief" is not two faces with a blend between them. A person first STOPS (the eyes go
   still or drop away: the thought is working), then BLINKS (the old thought ends), then the new feeling arrives in order:
   eyes, brows, mouth, breath, head. Often the true feeling flickers for a quarter of a second before the controlled face
   closes over it. Each beat below is that whole phrase, timed around ONE moment: `land` = the second the feeling lands
   (the word in the voice-over). Everything before `land` is the thinking beat; everything after is the settle.

   WHERE THE TIMING COMES FROM
   • The thought comes first, then the face, then the body (Ed Hooks, "Acting for Animators": thinking leads to conclusions,
     emotion leads to action; Thomas & Johnston's "thinking character" — the change of expression is shown, not skipped).
   • People blink where a thought ends (Walter Murch, "In the Blink of an Eye"; Nakano & Kitazawa 2010: blinks fall at
     breakpoints of attention). So each beat puts ONE blink just before the new face and holds the eyes OPEN through the
     moment itself.
   • Looking away while thinking, looking back when done (gaze aversion lowers mental load: Glenberg et al. 1998;
     Doherty-Sneddon & Phelps 2005).
   • A masked feeling leaks for 1/25–1/2 s before control returns (micro-expressions: Ekman & Friesen 1969; Yan et al. 2013
     measured most under 0.5 s; Porter & ten Brinke 2008: leaks are usually PARTIAL — upper OR lower face). We use 0.2–0.3 s.
   • The face is ready 4–8 frames before the line (channel rule, biomechanical-acting): the main cue sits 0.05–0.3 s before
     `land` so the brows have arrived when the word is heard.
   • Breath: a gasp with a sudden recognition, a held breath while a feeling is being controlled, a long breath out when the
     tension goes (relief). A tear needs time: the eye fills first (AUFace channel W), the tear rolls ~0.5 s later (T).

   WHERE TO PUT `land`: for a feeling the person BRINGS (resolve, compassion) = the stressed word of the line. For a
   REACTION to something heard or seen = that word's END + about 0.2 s (nobody reacts before they have heard it).

   USE
     import {beat, withBeats} from './FaceBeats';
     const plan = withBeats(basePlan, [['doubtToBelief', T.myLord, {target: 'him'}]]);   // a FaceLifePlan with `au`
   or, with Conversation.ts: parties: [{id: 'thomas', beats: [['doubtToBelief', T.myLord]]}].

   REVERENCE: beats marked `holy: 'no'` are human reactions (fear of God, shame, being convicted, suspicion). If one is asked
   for on a holy figure it is played as a quiet, guarded version (no startle flicker, no turning away, 60 % strength) and
   `beat()` reports it in `notes`. The AU reverence guard still runs on every frame.
   ===================================================================================================================== */
import type {AUCue, AURecipe} from './AUFace';
import type {GazeMode, GazeSegment, GazeTarget} from './GazeEngine';
import type {BlinkMode} from './BlinkModel';
import type {HeadCue, HeadMove} from './HeadMoves';
import type {FaceLifePlan} from './FaceLife';

type BlinkKind = 'half' | 'double' | 'slow';
export type BeatDef = {
  /** what the viewer should read, in plain words */
  what: string;
  /** a Bible moment that is played this way */
  where: string;
  /** seconds before `land` that the beat starts, and seconds after `land` until it has settled */
  lead: number; settle: number;
  holy: 'ok' | 'no';
  /** muscle cues, seconds relative to `land`: [dt, recipe, strength, {micro, add}] */
  au: [number, string | AURecipe, number?, {micro?: number; add?: boolean}?][];
  /** eye behaviour: [dt, mode, {side}] — `end` = when the scene's own gaze takes over again (omit = the beat's last mode stays) */
  gaze?: [number, GazeMode, {side?: -1 | 1; amp?: number}?][];
  gazeEnd?: number;
  blinkModes?: [number, BlinkMode][];
  blinkEnd?: number;
  /** windows with NO blink (the stare at the moment itself) and hand-placed blinks */
  holdOpen?: [number, number][];
  blinks?: (number | [number, BlinkKind])[];
  sighs?: number[]; gasps?: number[]; holds?: [number, number][];
  head?: [number, HeadMove, number?, (-1 | 1)?][];
};

const BELIEF: AURecipe = {1: 0.4, 2: 0.15, 12: 0.35, 6: 0.15, 43: 0.1, W: 0.45};
const HUMBLED: AURecipe = {1: 0.55, 2: 0.2, 43: 0.45, 25: 0.15, 17: 0.15};
const SEEN_JOY: AURecipe = {6: 0.55, 12: 0.85, 25: 0.3, 1: 0.25, W: 0.55};   // cheeks only part-way: the eyes stay OPEN and wet (he is looking at the one he knows)
const WIDEN: AURecipe = {1: 0.3, 2: 0.4, 5: 0.35};
const SORROW_AFTER: AURecipe = {1: 0.6, 4: 0.3, 15: 0.35, 43: 0.3, W: 0.5};
const SWALLOW: AURecipe = {17: 0.8, 24: 0.6};
const WATCHING: AURecipe = {4: 0.45, 7: 0.6, '14R': 0.35, 43: 0.2, 24: 0.35, 17: 0.2};   // pressed lips: no friendly mouth under watching eyes
const MOVED: AURecipe = {1: 0.5, 4: 0.2, 12: 0.2, 43: 0.15, W: 0.3};

export const FACE_BEATS: Record<string, BeatDef> = {
  doubtToBelief: {
    what: 'he does not believe it, weighs it, and then it lands: brows lift, the eyes fill, a breath goes out',
    where: 'Thomas, John 20:27–28 · the father of the boy, Mark 9:24',
    lead: 1.7, settle: 2.2, holy: 'no',
    au: [[-1.7, 'doubt', 0.85], [-0.75, 'thinking', 0.7], [-0.12, 'quietAwe', 0.85], [1.2, BELIEF, 1]],
    gaze: [[-1.7, 'attend'], [-0.75, 'recall', {side: -1}], [-0.15, 'stare'], [1.2, 'attend']], gazeEnd: 2.2,
    holdOpen: [[-0.1, 1.15]], blinks: [-0.22, [1.25, 'slow']],
    gasps: [-0.1], sighs: [1.3],
    head: [[-0.75, 'tilt', 0.6, -1], [-0.12, 'level'], [1.2, 'bow', 0.25], [2.2, 'level']],
  },
  griefHeldBack: {
    what: 'the grief shows for a quarter of a second, then he shuts it in: chin tight, lips pressed, eyes wet, looks away',
    where: 'Joseph before his brothers, Genesis 42:24; 43:30–31',
    lead: 0.9, settle: 2.4, holy: 'ok',
    au: [[-0.9, 'concern', 0.7], [-0.3, 'grief', 0.8, {micro: 0.28}], [-0.02, 'heldBackTears', 0.9], [0.5, SWALLOW, 1, {micro: 0.3, add: true}]],
    gaze: [[-0.3, 'lowered', {side: 1}]], gazeEnd: 2.0,
    blinkModes: [[-0.3, 'grief']], blinkEnd: 2.4,
    blinks: [[0.35, 'slow'], 0.95], holds: [[0, 1.1]], sighs: [1.25],
    head: [[-0.25, 'away', 0.7, 1], [1.9, 'level']],
  },
  fearOfGod: {
    what: 'a start, wide eyes that cannot look away, then they drop and the head bows: he knows who is in front of him',
    where: 'Isaiah 6:5 · Peter in the boat, Luke 5:8 · the shepherds, Luke 2:9',
    lead: 0.5, settle: 1.8, holy: 'no',
    au: [[-0.45, 'surprise', 0.65, {micro: 0.22}], [-0.2, 'awe', 0.9], [0.9, HUMBLED, 1]],
    gaze: [[-0.45, 'stare'], [0.9, 'lowered', {amp: 0.7}]],
    blinkModes: [[-0.45, 'awe'], [0.9, 'prayer']],
    holdOpen: [[-0.45, 0.85]], blinks: [[0.9, 'slow']],
    gasps: [-0.4], holds: [[-0.1, 0.8]],
    head: [[-0.4, 'lift', 0.4], [0.85, 'bow', 0.9]],
  },
  recognition: {
    what: 'a puzzled look goes still, the eyes widen, and joy breaks over the whole face',
    where: 'Mary Magdalene, John 20:16 · Emmaus, Luke 24:31 · Jacob and Joseph, Genesis 46:29–30',
    lead: 1.0, settle: 1.6, holy: 'ok',
    au: [[-1.0, 'doubt', 0.45], [-0.3, WIDEN, 1], [0.02, 'surprise', 0.75], [0.4, SEEN_JOY, 1]],
    gaze: [[-1.0, 'attend'], [-0.3, 'stare']], gazeEnd: 1.4,
    holdOpen: [[-0.3, 0.45]], blinks: [[0.5, 'double']], gasps: [0],
    head: [[-0.3, 'tilt', 0.4, 1], [0.05, 'lift', 0.5], [1.3, 'level']],
  },
  shame: {
    what: 'caught: a flash of alarm, then the eyes and the head go down and away, the cheeks colour',
    where: 'Peter when the Lord turned and looked, Luke 22:61–62 · Adam, Genesis 3:10',
    lead: 0.35, settle: 2.0, holy: 'no',
    au: [[-0.3, 'surprise', 0.6, {micro: 0.2}], [-0.08, 'shame', 0.95], [1.7, 'heldBackTears', 0.6]],
    gaze: [[-0.3, 'stare'], [-0.05, 'lowered', {side: 1}]],
    blinkModes: [[-0.05, 'grief']], blinks: [[0.3, 'slow']],
    holds: [[-0.1, 0.9]], sighs: [1.4],
    head: [[-0.05, 'away', 1, 1]],
  },
  relief: {
    what: 'the held face lets go: brows drop back, the eyes close for a moment, a long breath out, then warmth',
    where: 'the father seeing his son far off, Luke 15:20 · Jairus, Mark 5:42 · the storm stilled, Mark 4:39',
    lead: 0.7, settle: 1.6, holy: 'ok',
    au: [[-0.7, 'concern', 0.85], [-0.22, 'relief', 1], [1.2, 'warm', 0.7]],
    gaze: [[-0.2, 'lowered', {amp: 0.6}], [0.5, 'attend']], gazeEnd: 0.5,
    blinks: [[-0.05, 'slow']], sighs: [-0.15],
    head: [[-0.1, 'bow', 0.3], [0.8, 'level']],
  },
  dawningRealization: {
    what: 'he looks away to think, blinks, and comes back with it understood',
    where: '"Then they understood", Matthew 16:12 · the Emmaus road, Luke 24:32',
    lead: 1.2, settle: 1.0, holy: 'no',
    au: [[-1.2, 'thinking', 0.8], [-0.1, 'quietAwe', 0.7], [0.9, 'curious', 0.6]],
    gaze: [[-1.2, 'think'], [-0.12, 'attend']], gazeEnd: 0.2,
    holdOpen: [[-0.1, 0.7]], blinks: [-0.18],
    head: [[-1.2, 'tilt', 0.5, 1], [-0.1, 'level']],
  },
  convicted: {
    what: 'the defended face cracks for an instant, then the eyes drop and sorrow comes',
    where: '"cut to the heart", Acts 2:37 · David, 2 Samuel 12:13',
    lead: 0.7, settle: 1.8, holy: 'no',
    au: [[-0.7, 'resolve', 0.5], [-0.34, 'fear', 0.5, {micro: 0.22}], [-0.1, 'shame', 0.8], [1.4, SORROW_AFTER, 1]],
    gaze: [[-0.7, 'attend'], [-0.06, 'lowered']],
    blinks: [[0.3, 'slow']], holds: [[0, 0.8]], sighs: [1.0],
    head: [[-0.02, 'bow', 0.7]],
  },
  compassionMoved: {
    what: 'he keeps looking at the person; the brows soften up and in, the head tilts, a slow blink',
    where: '"He saw her and had compassion", Luke 7:13 · the Samaritan, Luke 10:33',
    lead: 0.6, settle: 1.4, holy: 'ok',
    au: [[-0.6, 'curious', 0.4], [-0.05, 'compassion', 1], [1.0, MOVED, 1]],
    gaze: [[-0.6, 'attend']], gazeEnd: 1.4,
    holdOpen: [[-0.2, 0.5]], blinks: [[0.55, 'slow']], sighs: [0.5],
    head: [[0, 'tilt', 0.5, 1]],
  },
  resolveHardens: {
    what: 'eyes down while he decides, one blink, then the head comes up and the look is fixed',
    where: '"He set his face to go to Jerusalem", Luke 9:51 · Daniel 1:8',
    lead: 0.8, settle: 1.5, holy: 'ok',
    au: [[-0.8, 'concern', 0.5], [-0.1, 'resolve', 0.95]],
    gaze: [[-0.8, 'lowered', {amp: 0.7}], [-0.12, 'stare']], gazeEnd: 1.2,
    holdOpen: [[-0.1, 1.5]], blinks: [-0.16], holds: [[-0.1, 0.6]],
    head: [[-0.8, 'bow', 0.3], [-0.1, 'lift', 0.3], [1.4, 'level']],
  },
  temptationResisted: {
    what: 'a half look of wanting, the eyes pull away, a slow blink, and the face sets',
    where: 'Joseph, Genesis 39:8–12',
    lead: 1.3, settle: 1.2, holy: 'no',
    au: [[-1.3, 'temptation', 0.8], [-0.65, 'concern', 0.6], [-0.25, 'resolve', 0.9]],
    gaze: [[-1.3, 'attend'], [-0.65, 'lowered', {side: -1}], [-0.2, 'attend']], gazeEnd: 0.4,
    blinks: [[-0.65, 'slow']],
    head: [[-0.65, 'away', 0.6, -1], [-0.2, 'level']],
  },
  aweAtMiracle: {
    what: 'a start, then a long open stare with held breath; nobody blinks',
    where: 'the crowd, Mark 2:12; Luke 5:26 · the disciples in the boat, Mark 4:41',
    lead: 0.35, settle: 2.2, holy: 'no',
    au: [[-0.3, 'surprise', 0.95], [0.5, 'awe', 0.9], [1.8, 'quietAwe', 0.8]],
    gaze: [[-0.3, 'stare']], gazeEnd: 2.2,
    blinkModes: [[-0.3, 'awe']], blinkEnd: 2.4,
    holdOpen: [[-0.3, 1.6]], blinks: [1.65], gasps: [-0.25], holds: [[0, 1.0]],
    head: [[-0.25, 'lift', 0.35], [2.2, 'level']],
  },
  suspicion: {
    what: 'narrowed eyes that watch without blinking, a small sideways tilt, a glance to a colleague and back',
    where: 'those watching to accuse Him, Mark 3:2; Luke 14:1',
    lead: 0.6, settle: 1.4, holy: 'no',
    au: [[-0.6, WATCHING, 1]],
    gaze: [[-0.6, 'stare'], [0.6, 'scan'], [1.1, 'stare']], gazeEnd: 2.0,
    blinkModes: [[-0.6, 'focus']], blinkEnd: 2.0,
    head: [[-0.6, 'tilt', 0.4, -1]],
  },
  betrayalFelt: {
    what: 'he does not look away: a small start, then sorrow, then mercy',
    where: 'the kiss, Luke 22:48 · Psalm 41:9',
    lead: 0.4, settle: 1.8, holy: 'ok',
    au: [[-0.4, 'surprise', 0.3, {micro: 0.2}], [-0.1, 'sadness', 0.75], [1.5, 'compassion', 0.6]],
    gaze: [[-0.4, 'attend']], gazeEnd: 1.8,
    holdOpen: [[-0.1, 0.9]], blinks: [[0.95, 'slow']], sighs: [1.0],
  },
};
export type FaceBeatName = keyof typeof FACE_BEATS;

export type BeatOpts = {
  /** overall strength (default 1) */
  k?: number;
  holy?: boolean;
  /** what the eyes hold on in attend / stare / listen modes (a GazePlan target name or look units) */
  target?: GazeTarget | string;
  /** mirror the sides (which way the eyes and head turn away) */
  side?: -1 | 1;
};
export type BeatCue = [string, number, BeatOpts?];
export type BeatOut = {
  name: string; from: number; to: number; land: number;
  au: AUCue[];
  gaze: GazeSegment[]; gazeEnd?: number;
  blinkModes: [number, BlinkMode][]; blinkEnd?: number;
  holdOpen: [number, number][]; blinks: (number | [number, BlinkKind])[];
  sighs: number[]; gasps: number[]; holds: [number, number][];
  head: HeadCue[];
  notes: string[];
};

const STARTLE = new Set(['surprise', 'fear']);

/** One beat with real times. `land` = the second the feeling lands (the word). */
export function beat(name: string, land: number, o: BeatOpts = {}): BeatOut {
  const d = FACE_BEATS[name];
  if (!d) throw new Error(`FaceBeats: no beat called "${name}". Known: ${Object.keys(FACE_BEATS).join(', ')}`);
  const notes: string[] = [];
  const guarded = !!o.holy && d.holy === 'no';
  if (guarded) notes.push(`"${name}" is a human reaction; on a holy figure it is played quiet (no startle, no turning away, 60 %)`);
  const k = (o.k ?? 1) * (guarded ? 0.6 : o.holy ? 0.85 : 1), sd = o.side ?? 1;
  const au: AUCue[] = d.au
    .filter((c) => !(o.holy && c[3]?.micro !== undefined && typeof c[1] === 'string' && STARTLE.has(c[1])))
    .map((c) => [land + c[0], c[1], (c[2] ?? 1) * k, c[3]] as AUCue);
  const gaze: GazeSegment[] = (d.gaze ?? []).map((g) => {
    const needs = g[1] !== 'down';
    return [land + g[0], g[1], {...(needs && o.target !== undefined ? {target: o.target} : {}), ...(g[2]?.side ? {side: (g[2].side * sd) as -1 | 1} : {}), ...(g[2]?.amp ? {amp: g[2].amp} : {})}] as GazeSegment;
  });
  const head: HeadCue[] = (d.head ?? [])
    .filter((h) => !(guarded && h[1] === 'away'))
    .map((h) => [land + h[0], h[1], (h[2] ?? 1) * (o.k ?? 1), h[3] ? ((h[3] * sd) as -1 | 1) : undefined] as HeadCue);
  const sh = (x: number) => land + x;
  return {
    name, land, from: land - d.lead, to: land + d.settle, au, gaze, gazeEnd: d.gazeEnd !== undefined ? land + d.gazeEnd : undefined,
    blinkModes: (d.blinkModes ?? []).map(([t, m]) => [sh(t), m] as [number, BlinkMode]), blinkEnd: d.blinkEnd !== undefined ? land + d.blinkEnd : undefined,
    holdOpen: (d.holdOpen ?? []).map(([a, b]) => [sh(a), sh(b)] as [number, number]),
    blinks: (d.blinks ?? []).map((b) => (typeof b === 'number' ? sh(b) : ([sh(b[0]), b[1]] as [number, BlinkKind]))),
    sighs: (d.sighs ?? []).map(sh), gasps: (d.gasps ?? []).map(sh), holds: (d.holds ?? []).map(([a, b]) => [sh(a), sh(b)] as [number, number]),
    head, notes,
  };
}

const stateAt = <T extends [number, ...unknown[]]>(list: T[], t: number): T | undefined => {
  let r: T | undefined;
  for (const c of [...list].sort((a, b) => a[0] - b[0])) if (c[0] <= t) r = c;
  return r;
};
/** put timed segments into a "holds until the next one" list, handing back to the scene's own state at `end` */
function splice<T extends [number, ...unknown[]]>(base: T[], add: T[], to: number, end: number | undefined): T[] {
  if (!add.length) return base;
  const back = end !== undefined ? stateAt(base, end) : undefined;
  const lo = add[0][0], hi = end ?? to;   // no hand-back time: the beat's last state stays until the scene's next cue after it
  const kept = base.filter((c) => c[0] < lo || c[0] > hi);
  const restored = back && end !== undefined ? [[end, ...back.slice(1)] as unknown as T] : [];
  return [...kept, ...add, ...restored].sort((a, b) => a[0] - b[0]);
}

/** Merge beats into a FaceLifePlan that already has `au` (and usually `gaze`, `blink`, `breath`). The scene's own muscle
 *  cues that fall INSIDE a beat are dropped (the beat owns the face for its length); brow flashes that ride on top stay. */
export function withBeats(plan: FaceLifePlan, beats: BeatCue[], o: {target?: GazeTarget | string} = {}): FaceLifePlan & {beatNotes: string[]; beatList: BeatOut[]} {
  const bs = beats.map(([n, t, bo]) => beat(n, t, {holy: plan.holy, target: o.target, ...(bo ?? {})})).sort((a, b) => a.land - b.land);
  let p: FaceLifePlan = {...plan};
  for (const b of bs) {
    if (p.au) {
      const cues = p.au.cues.filter((c) => c[0] < b.from || c[0] > b.to || (c[3]?.micro !== undefined && c[3]?.add));
      p = {...p, au: {...p.au, cues: [...cues, ...b.au].sort((x, y) => x[0] - y[0])}};
    }
    if (p.gaze && b.gaze.length) p = {...p, gaze: {...p.gaze, segments: splice(p.gaze.segments, b.gaze, b.to, b.gazeEnd)}};
    if (p.blink) p = {...p, blink: {...p.blink,
      modes: splice(p.blink.modes ?? [[-1, 'rest']], b.blinkModes, b.to, b.blinkEnd),
      holdOpen: [...(p.blink.holdOpen ?? []), ...b.holdOpen], extra: [...(p.blink.extra ?? []), ...b.blinks]}};
    if (p.breath) p = {...p, breath: {...p.breath, sighs: [...(p.breath.sighs ?? []), ...b.sighs], gasps: [...(p.breath.gasps ?? []), ...b.gasps],
      holds: [...(p.breath.holds ?? []), ...b.holds]}};
    p = {...p, head: [...(p.head ?? []), ...b.head]};
  }
  return {...p, beatNotes: bs.flatMap((b) => b.notes), beatList: bs};
}

/** the table as text (docs and the QA sheet) */
export const beatTable = (): string => Object.entries(FACE_BEATS)
  .map(([n, d]) => `${n.padEnd(20)} ${String(d.lead).padStart(4)} s before · ${String(d.settle).padStart(4)} s after · holy ${d.holy.padEnd(2)} · ${d.what}  [${d.where}]`).join('\n');
