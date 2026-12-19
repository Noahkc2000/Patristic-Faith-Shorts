/* =====================================================================================================================
   Conversation — ONE call that makes every face in a conversation alive: whoever speaks, and whoever listens
   (Ultra T11, 2026-12-19). OPT-IN. Pure.

   PLAIN WORDS: you say who is in the scene and who says which words. This builds, for each person, the whole face plan:
     • while THEY speak: eyes leave at the start of each phrase and come back before it ends, a breath in before the
       phrase, the mouth follows their own words (and keeps its feeling), brows flash on the stressed word;
     • while SOMEONE ELSE speaks: eyes on the speaker's face with short glances away, small nods in the speaker's pauses,
       a brow lift on the surprising word, the speaker's feeling caught a moment later (weaker), blinks in the pauses,
       mouth closed;
     • at the change of speaker: the one who stops looks AT the other (handing over), the one who starts looks away first
       (Kendon 1967) and breathes in;
     • story beats (FaceBeats.ts) dropped in at the second they land.
   The result per person is a FaceLife — give it to <LampRig fl={…}>.

   USE
     const C = conversation(
       [{id: 'peter', facing: 1, base: 'concern'}, {id: 'mary', facing: -1, attitude: 'awe', beats: [['recognition', T.risen]]}],
       [{who: 'peter', words: peterWords, cues: peterMouth, stress: ['risen']}, {who: 'mary', words: maryWords, cues: maryMouth}],
       {until: 12});
     <LampRig look={PETER} t={t} fl={C.peter} … />   <LampRig look={MARY} t={t} fl={C.mary} flip … />

   NARRATED VIDEOS: the narrator is not a person in the scene. Give `turns` only the QUOTED lines (each to the person
   quoted); during narration everybody listens to nobody: use `narration: words` so they still breathe, blink in the
   narrator's pauses and react to the stressed words, with their eyes on each other (or on `target`).
   ===================================================================================================================== */
import {makeFaceLife, FaceLifePlan} from './FaceLife';
import type {AUCue, AURecipe} from './AUFace';
import type {GazeSegment, XY} from './GazeEngine';
import type {BlinkMode} from './BlinkModel';
import type {BreathMode} from './Breath';
import type {HeadCue} from './HeadMoves';
import {backchannelCues, pausesForBlinks, BackchannelOpts} from './Backchannel';
import {withBeats, BeatCue, BeatOut} from './FaceBeats';
import {phrasesOf} from './faceMath';
import type {Word, MouthCue} from './faceMath';

export type Party = {
  id: string;
  seed?: string | number;
  holy?: boolean;
  /** +1 faces screen-right, −1 screen-left */
  facing?: number;
  /** where the OTHER person's face is, in this person's look units (x + = the way they face, y + = down). Default [0.5, 0]. */
  target?: XY;
  /** the resting face (a recipe name from AUFace or a recipe) and its strength */
  base?: string | AURecipe; baseK?: number;
  /** how they take what they hear: 'agree' nods · 'doubt' few nods + pressed lips · 'awe' still + brows · 'grief' slow nods ·
   *  'holy' few, slow, dignified nods (set automatically for holy figures) */
  attitude?: BackchannelOpts['attitude'];
  /** 0..1 how responsive a listener (default 0.6) */
  amount?: number;
  /** the feeling of what THEY say or go through: [seconds, recipe name, strength] — it becomes their face and the other
   *  people catch it a moment later, weaker */
  feel?: [number, string, number?][];
  /** story beats: [name, the second it lands, {k, side}] (FaceBeats.ts) */
  beats?: BeatCue[];
  /** extra muscle cues, added as they are */
  au?: AUCue[];
  /** extra head cues */
  head?: HeadCue[];
};
export type Turn = {who: string; words: Word[]; cues?: MouthCue[]; stress?: string[]};
export type ConversationOpts = {
  until: number; fps?: number;
  /** narrator words nobody on screen says: everyone treats them as something heard */
  narration?: {words: Word[]; stress?: string[]};
  /** 'continuous' (default) = the smooth mouth; 'discrete' = the old viseme shapes */
  mouth?: 'continuous' | 'discrete';
};
export type ConversationResult = Record<string, ReturnType<typeof makeFaceLife>> & {
  /** the plans and the beats placed, for checks and HUDs */
  $plans: Record<string, FaceLifePlan>; $beats: Record<string, BeatOut[]>; $notes: string[]; $turns: {who: string; start: number; end: number}[];
};

const FLASH: AURecipe = {1: 0.45, 2: 0.55};
const STARTLE: AURecipe = {1: 0.5, 2: 0.5, 5: 0.5};
const PRESS: AURecipe = {24: 0.6, 17: 0.3};
const THINK: AURecipe = {4: 0.3, 7: 0.2, 17: 0.15};
const HEAD_BEATS = new Set(['nod', 'nods']);

export function conversation(parties: Party[], turns: Turn[], o: ConversationOpts): ConversationResult {
  const fps = o.fps ?? 30, until = o.until;
  const tw = turns.filter((t) => t.words.length).map((t) => ({who: t.who, start: t.words[0].start, end: t.words[t.words.length - 1].end, turn: t}))
    .sort((a, b) => a.start - b.start);
  const out = {} as ConversationResult;
  const plans: Record<string, FaceLifePlan> = {}, beatsOut: Record<string, BeatOut[]> = {}, notes: string[] = [];
  for (const P of parties) {
    const seed = String(P.seed ?? P.id), holy = !!P.holy, target: XY = P.target ?? [0.5, 0];
    const mine = tw.filter((t) => t.who === P.id), theirs = tw.filter((t) => t.who !== P.id);
    const ownWords = mine.flatMap((t) => t.turn.words);
    const heardWords = [...theirs.flatMap((t) => t.turn.words), ...(o.narration?.words ?? [])].sort((a, b) => a.start - b.start);
    const ownPhrases = phrasesOf(ownWords, 0.3);
    const speaking = ownPhrases.map((p) => [p.start, p.end] as [number, number]);
    const firstIsMine = tw.length > 0 && tw[0].who === P.id;

    // ---- eyes and blinks follow who has the floor ----
    const gaze: GazeSegment[] = [[-1, firstIsMine ? 'speak' : 'listen', {target: 'them'}]];
    const blinkModes: [number, BlinkMode][] = [[-1, firstIsMine ? 'speaking' : holy ? 'peace' : 'listening']];
    const breathModes: [number, BreathMode][] = [[-1, holy ? 'peace' : 'calm']];
    tw.forEach((t, i) => {
      const isMine = t.who === P.id;
      if (i > 0) {
        // the new speaker looks away ~0.2 s before the first word; the listener is already looking
        gaze.push([t.start - (isMine ? 0.2 : 0.05), isMine ? 'speak' : 'listen', {target: 'them'}]);
        blinkModes.push([t.start - 0.1, isMine ? 'speaking' : holy ? 'peace' : 'listening']);
      }
      breathModes.push([Math.max(0, t.start - 0.6), isMine ? 'talk' : holy ? 'peace' : 'calm']);
      // handing over: at the end of a turn the speaker's eyes are ON the listener
      if (isMine) gaze.push([t.end + 0.05, 'attend', {target: 'them'}]);
    });
    const lastEnd = tw.length ? tw[tw.length - 1].end : 0;
    gaze.push([lastEnd + 0.4, 'attend', {target: 'them'}]);

    // ---- the listener's answers (from what is HEARD) ----
    const heardStress = [...theirs.flatMap((t) => t.turn.stress ?? []), ...(o.narration?.stress ?? [])];
    const otherFeel = parties.filter((q) => q.id !== P.id).flatMap((q) => q.feel ?? []).map(([t, n]) => [t, n] as [number, string]);
    const bc = heardWords.length ? backchannelCues(heardWords, {seed, stress: heardStress, speakerEmotion: otherFeel,
      attitude: P.attitude ?? (holy ? 'holy' : 'agree'), amount: P.amount}) : [];
    const head: HeadCue[] = [...(P.head ?? [])];
    const au: AUCue[] = [[-1, P.base ?? (holy ? 'serene' : 'curious'), P.baseK ?? (P.base ? 1 : 0.6)]];
    (P.feel ?? []).forEach(([t, n, k]) => au.push([t - 0.2, n, k ?? 1]));
    for (const c of bc) {
      const [t, n, k = 1] = c as [number, string, number?];
      // never answer while talking yourself
      if (speaking.some(([a, b]) => t > a - 0.2 && t < b + 0.15)) continue;
      if (HEAD_BEATS.has(n)) head.push([t, n as 'nod' | 'nods', k]);
      else if (n === 'browFlash') au.push([t, FLASH, k, {micro: 0.2, add: true}]);
      else if (n === 'startle') au.push([t, STARTLE, k, {micro: 0.25, add: true}]);
      else if (n === 'lipPress') au.push([t, PRESS, k, {micro: 0.5, add: true}]);
      else if (n === 'thinkBeat') {
        const back = t + 0.75;
        gaze.push([t, 'think', {target: 'them'}], [back, 'listen', {target: 'them'}]);
        au.push([t, THINK, k, {micro: 0.7, add: true}]);
        head.push([t, 'tilt', 0.4 * k], [back, 'level']);
      } else au.push([t, n, k]);          // a mirrored feeling: it becomes the listener's state
    }
    (P.au ?? []).forEach((c) => au.push(c));

    // ---- the mouth: only their own words ----
    const cues = mine.flatMap((t) => (t.turn.cues ?? []).filter((c) => c.end > t.start - 0.1 && c.start < t.end + 0.1));
    const ownStress = mine.flatMap((t) => t.turn.stress ?? []);

    let plan: FaceLifePlan = {
      facing: P.facing ?? 1, holy, fps, chest: true,
      gaze: {seed, targets: {them: target}, segments: gaze.sort((a, b) => a[0] - b[0]), phrases: ownPhrases, until},
      blink: {seed, modes: blinkModes.sort((a, b) => a[0] - b[0]), phraseEnds: ownPhrases.map((p) => p.end), pauses: pausesForBlinks(heardWords), calm: 0.9, until},
      breath: {seed, phrases: ownPhrases, modes: breathModes.sort((a, b) => a[0] - b[0]), until},
      ...(cues.length ? {mouth: {cues, speaking, mode: o.mouth ?? 'continuous'}} : {}),
      au: {seed, until, cues: au.sort((a, b) => a[0] - b[0]), ...(ownWords.length ? {emphasis: {words: ownWords, ...(ownStress.length ? {stress: ownStress} : {})}} : {})},
      head,
    };
    if (P.beats?.length) {
      const w = withBeats(plan, P.beats, {target: 'them'});
      notes.push(...w.beatNotes.map((n) => `${P.id}: ${n}`));
      beatsOut[P.id] = w.beatList;
      const {beatNotes: _n, beatList: _l, ...rest} = w;
      void _n; void _l;
      plan = rest;
    } else beatsOut[P.id] = [];
    plans[P.id] = plan;
    (out as Record<string, unknown>)[P.id] = makeFaceLife(plan);
  }
  Object.defineProperty(out, '$plans', {value: plans, enumerable: false});
  Object.defineProperty(out, '$beats', {value: beatsOut, enumerable: false});
  Object.defineProperty(out, '$notes', {value: notes, enumerable: false});
  Object.defineProperty(out, '$turns', {value: tw.map((t) => ({who: t.who, start: t.start, end: t.end})), enumerable: false});
  return out;
}

/** who has the floor at time t (undefined in the gaps) */
export const speakerAt = (C: ConversationResult, t: number): string | undefined => C.$turns.find((x) => t >= x.start && t <= x.end)?.who;
