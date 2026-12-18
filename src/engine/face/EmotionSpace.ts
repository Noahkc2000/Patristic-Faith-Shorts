/* =====================================================================================================================
   EmotionSpace — CONTINUOUS emotions: blend any presets, place a feeling by valence / arousal / dominance, and move between
   feelings smoothly with each part of the face on its own clock (2026-12-18, face upgrade track T2). OPT-IN.

   PLAIN WORDS: a real face is rarely ONE emotion. Peter at the charcoal fire is 60 % shame, 30 % grief, 10 % fear. Before,
   a cue could only name one preset; now you can write {blend: {ashamed: 0.6, suppressedGrief: 0.3, dread: 0.1}} — or one of
   the 26 ready BIBLE EMOTIONS below ('repentance', 'fearOfGod', 'recognition', 'temptationResisted' …) — or even three numbers
   (how pleasant, how stirred up, how in-control) and the engine finds the nearest faces and mixes them.

   • VALENCE / AROUSAL / DOMINANCE (Russell 1980 circumplex; Mehrabian & Russell PAD): every one of the 55 FacePerformance
     presets has a VAD place (`VAD`, our own placements, informed by those models — see the doc §3 for how to read them).
   • BLENDING mixes the full acting state (brows, lids, pupils, mouth, FACS extras, head, gaze, body, micro-details) by weight.
   • TRANSITIONS: tension rises fast and lets go slowly (attack by arousal: 4–26 frames; release 14 f), and the channels are
     staggered — eyes −3 f, brows −1, lids 0, mouth +2, head +3, body +6 — the same overlapping action as FacePerformance.
   • REVERENCE GUARD: `holy` swaps each preset for its holy version (PERF[…].holy) before blending, then runs guardHoly() on the
     result — inner brows never below level (except the zeal of the Temple), no smirk, no sneer, no laugh, no fear stretch.

   USE (any ActingPerson / CharacterRig — the result REPLACES the face via `facePost`):
     const E = makeEmotionTrack([[-1, 'listening'], [T.rooster, 'repentance'], [T.look, {blend: {ashamed: 0.5, sorrowfulGaze: 0.5}}]], {holy: false});
     const e = E.at(t);
     <CharacterRig … acting={[[-1, 'neutral']]} facePost={() => e.face} pitch={e.head.pitch} tilt={e.head.tilt * facing}
        headAdd={[-facing * e.head.recoil, e.head.drop]} aim={[e.gaze.x, e.gaze.y]} />
   (Don't combine with CharacterRig's `emotion=` prop — that biomechanical layer owns `facePost` when it is on.)
   ===================================================================================================================== */
import type {FaceParams, FaceX} from '../../characters/Person';
import type {ActingState} from '../FacialActingController';
import {PERF, PerfName, PERF_NAMES, guardHoly} from '../FacePerformance';
import {clamp, easeInOutSine, easeOutCubic} from './faceMath';

/* ------------------------------------------------ VAD places of the 55 presets ------------------------------------------------ */
/** [valence −1 unpleasant … +1 pleasant, arousal −1 calm … +1 stirred, dominance −1 overwhelmed … +1 in control] */
export const VAD: Record<PerfName, [number, number, number]> = {
  guardedHope: [0.35, 0.1, 0], dawningHope: [0.55, 0.3, 0.1], quietAwe: [0.4, 0.45, -0.4], worship: [0.7, 0.2, -0.5],
  tender: [0.75, -0.3, 0.1], compassion: [0.1, 0.1, 0.2], serenePeace: [0.6, -0.7, 0.3], gratitude: [0.75, 0.2, -0.2],
  bittersweet: [0.1, -0.2, -0.1], warmJoy: [0.8, 0.3, 0.3], radiantJoy: [0.95, 0.8, 0.5], relief: [0.55, -0.4, 0.1],
  forgiving: [0.5, -0.2, 0.4], invitation: [0.65, 0.2, 0.4],
  listening: [0.1, 0, 0], thinking: [0, 0.15, 0.1], pondering: [0.05, -0.2, 0.15], recalling: [0, -0.2, -0.05],
  dawningRealization: [0.2, 0.55, -0.1], stunnedSilence: [-0.1, 0.75, -0.5], curious: [0.3, 0.35, 0.1], puzzled: [-0.1, 0.35, -0.1],
  doubtful: [-0.25, 0.1, 0.25], skepticalSquint: [-0.3, 0.25, 0.4], impressed: [0.4, 0.3, 0.1], reluctantAgreement: [-0.1, -0.2, -0.2],
  resolute: [0.2, 0.4, 0.7], steeled: [-0.1, 0.6, 0.6], holyAuthority: [0.3, -0.1, 0.8], holyZeal: [-0.4, 0.75, 0.8],
  coldAnger: [-0.7, 0.6, 0.7], indignant: [-0.6, 0.75, 0.5],
  hardHearted: [-0.4, 0.1, 0.7], smugPride: [0.3, 0.1, 0.8], contempt: [-0.5, 0.1, 0.7], revulsion: [-0.8, 0.5, 0.3],
  suppressedGrief: [-0.7, 0.3, -0.2], openGrief: [-0.9, 0.4, -0.6], quietSorrow: [-0.6, -0.4, -0.3], betrayed: [-0.8, 0.6, -0.5],
  sorrowfulGaze: [-0.4, -0.2, 0.3], ashamed: [-0.7, 0.1, -0.8], guilty: [-0.6, 0.35, -0.6], repentantPrayer: [-0.4, -0.3, -0.7],
  weary: [-0.4, -0.8, -0.4],
  dread: [-0.7, 0.55, -0.6], terror: [-0.9, 0.95, -0.9], soberConcern: [-0.3, 0.2, 0.3], anxiousWorry: [-0.5, 0.6, -0.5],
  dismay: [-0.65, 0.4, -0.5],
  tempted: [0.3, 0.4, -0.3], resistingTemptation: [-0.2, 0.6, 0.4], pleading: [-0.3, 0.55, -0.7], wideEyedWonder: [0.6, 0.7, -0.2],
  shyEmbarrassed: [0.2, 0.3, -0.6],
};

/* ------------------------------------------------ the 26 Bible-story emotions ------------------------------------------------ */
export type BibleEmotion = {
  /** what a human shows (preset weights, summed to 1 by the engine) */
  blend: Partial<Record<PerfName, number>>;
  /** what Christ / the Theotokos / saints / angels show instead (then guardHoly) */
  holy: Partial<Record<PerfName, number>>;
  /** the FACS recipe in action units */
  aus: string;
  /** a Scripture moment it fits */
  example: string;
  /** body / breath / timing notes the face alone can't carry */
  body: string;
};
export const BIBLE_EMOTIONS: Record<string, BibleEmotion> = {
  awe: {blend: {quietAwe: 0.8, wideEyedWonder: 0.2}, holy: {quietAwe: 1}, aus: 'AU1+2+5 (soft), AU25/26 lips parted; blinks almost stop',
    example: 'the shepherds at the angel (Luke 2:9)', body: 'held breath, then a slow deep inhale; head tips back; stillness'},
  wonder: {blend: {wideEyedWonder: 0.55, quietAwe: 0.45}, holy: {quietAwe: 0.7, warmJoy: 0.3}, aus: 'AU1+2+5+25(+18 round "ooh")',
    example: 'the crowd at the loaves (John 6:14)', body: 'rise onto the toes, lean in; children bounce slightly'},
  fearOfGod: {blend: {quietAwe: 0.5, soberConcern: 0.3, repentantPrayer: 0.2}, holy: {quietAwe: 0.6, holyAuthority: 0.4},
    aus: 'AU1+2 with AU4 light (reverent fear), lids lowered, mouth closed; NOT AU20 (terror)',
    example: 'Isaiah: "Woe is me" (Isa 6:5); Peter: "Depart from me" (Luke 5:8)', body: 'head bows, knees give, slow careful breath — awe, not panic'},
  terror: {blend: {terror: 0.8, dread: 0.2}, holy: {soberConcern: 1}, aus: 'AU1+2+4+5+7+20+26 (Ekman fear prototype)',
    example: 'the guards at the tomb "became like dead men" (Matt 28:4)', body: 'freeze 2–10 f, recoil, shiver, fast shallow breath; no blinks'},
  grief: {blend: {openGrief: 0.55, suppressedGrief: 0.45}, holy: {quietSorrow: 0.6, compassion: 0.4},
    aus: 'AU1+4+15 (+17 chin), tears; Darwin\'s grief muscles', example: 'Jesus wept (John 11:35) — holy version; Mary at the tomb (John 20:11)',
    body: 'slow onset 20–30 f, shoulders round, shaky inhales, never snap out'},
  repentance: {blend: {repentantPrayer: 0.45, ashamed: 0.3, suppressedGrief: 0.25}, holy: {quietSorrow: 1},
    aus: 'AU1+4 (knit, raised inner), AU43 eyes closing/lowered, AU24 press, AU17', example: 'Peter weeps bitterly (Luke 22:62); the tax collector (Luke 18:13)',
    body: 'head bowed, chest sinks, a sob-catch in the breath; turns away from people, toward God'},
  shame: {blend: {ashamed: 0.85, guilty: 0.15}, holy: {quietSorrow: 1}, aus: 'AU54 head down + AU64 eyes down, AU24, flush',
    example: 'Adam hiding (Gen 3:10); the woman caught (John 8:9)', body: 'shrinks, can\'t meet the gaze, blush spreads over 1–2 s'},
  guilt: {blend: {guilty: 0.8, anxiousWorry: 0.2}, holy: {soberConcern: 1}, aus: 'AU24 + gaze aversion + darting (no AU6)',
    example: 'Judas at the supper, "Is it I?" (Matt 26:25)', body: 'swallows, fidgets, blinks up to 30–50/min'},
  compassion: {blend: {compassion: 0.8, sorrowfulGaze: 0.2}, holy: {compassion: 0.8, sorrowfulGaze: 0.2},
    aus: 'AU1 (+4 light), soft lids, AU24 light, wet eyes', example: '"He had compassion on them" (Mark 6:34); the father runs (Luke 15:20)',
    body: 'leans in, head tilts toward the other, slow blinks, a reaching hand'},
  holyAnger: {blend: {indignant: 0.5, resolute: 0.5}, holy: {holyZeal: 1},
    aus: 'holy: AU4 knit with LEVEL inner ends (zeal brows), AU7, AU24 press, AU17; never AU9/10 snarl, never open shout',
    example: 'the Temple cleansing (John 2:15–17); "with anger, grieved at their hardness" (Mark 3:5)', body: 'upright, decisive, nostrils flare; strong but never wild'},
  doubt: {blend: {skepticalSquint: 0.5, doubtful: 0.5}, holy: {pondering: 0.6, curious: 0.4},
    aus: 'unilateral AU2 (one brow up) + AU4 other side, unilateral AU7, AU14 one-sided', example: 'Thomas: "Unless I see…" (John 20:25)',
    body: 'head draws back, weight on the back foot, arms may fold'},
  confusion: {blend: {puzzled: 0.7, thinking: 0.3}, holy: {curious: 0.6, pondering: 0.4}, aus: 'AU4 + one-sided AU1+2, AU7 one eye, mouth to one side',
    example: 'Nicodemus: "How can these things be?" (John 3:9)', body: 'head tilt 10–15°, hand to chin, slow'},
  recognition: {blend: {dawningRealization: 0.45, gratitude: 0.3, dawningHope: 0.25}, holy: {dawningRealization: 0.5, warmJoy: 0.5},
    aus: 'freeze → AU1+2+5 widen → AU6+12 arrives slowly; wet eyes', example: 'Emmaus: "their eyes were opened" (Luke 24:31); "Rabboni!" (John 20:16)',
    body: 'stillness, a held breath, then the head lifts and the breath releases'},
  relief: {blend: {relief: 1}, holy: {relief: 0.6, serenePeace: 0.4}, aus: 'AU1 release, AU43 brief close, AU25 exhale',
    example: 'the disciples when the storm stills (Mark 4:39–41, after the fear)', body: 'shoulders DROP, long exhale 1–1.5 s'},
  joy: {blend: {warmJoy: 0.6, radiantJoy: 0.4}, holy: {warmJoy: 1}, aus: 'AU6+12 (Duchenne) (+25 for humans); crow\'s feet',
    example: 'the women "with fear and great joy" (Matt 28:8)', body: 'chest up, buoyant; eyes crinkle 2–3 f after the mouth starts'},
  longing: {blend: {pleading: 0.35, quietSorrow: 0.3, dawningHope: 0.35}, holy: {sorrowfulGaze: 0.5, compassion: 0.5},
    aus: 'AU1 (raised inner brows) + soft AU12 attempt + wet eyes; eyes up and far', example: 'Simeon waiting for the consolation of Israel (Luke 2:25); "How long, O Lord?" (Ps 13:1)',
    body: 'slow breath, gaze to the distance, stillness'},
  hope: {blend: {guardedHope: 0.5, dawningHope: 0.5}, holy: {dawningHope: 0.6, serenePeace: 0.4}, aus: 'AU1+2 light + AU12 starting (one side first)',
    example: 'the woman touching the hem (Mark 5:28)', body: 'head lifts, an inhale, lean toward'},
  determination: {blend: {resolute: 0.7, steeled: 0.3}, holy: {holyAuthority: 0.6, resolute: 0.4},
    aus: 'AU4 level + AU7 + AU17+24 (set jaw)', example: 'He "set His face to go to Jerusalem" (Luke 9:51)', body: 'deep breath first, chest up, a decisive step'},
  exhaustion: {blend: {weary: 1}, holy: {weary: 0.7, serenePeace: 0.3}, aus: 'AU43 heavy lids, AU41, slack AU25/26, under-eye shadow',
    example: 'Elijah under the broom tree (1 Kgs 19:4); Jesus asleep in the boat (Mark 4:38)', body: 'slumped, long slow breaths, long blinks'},
  betrayal: {blend: {betrayed: 0.7, suppressedGrief: 0.3}, holy: {sorrowfulGaze: 1}, aus: 'snap AU1+2+5 → AU1+4 + AU15 uneven + wet',
    example: '"Judas, would you betray the Son of Man with a kiss?" (Luke 22:48) — holy version', body: 'recoil, then the shoulders fall'},
  temptationResisted: {blend: {resistingTemptation: 0.7, resolute: 0.3}, holy: {holyAuthority: 0.7, resolute: 0.3},
    aus: 'AU43 eyes squeezed/turned away, AU4, AU24 hard press, AU17', example: 'Joseph flees (Gen 39:12); Christ in the wilderness (Matt 4:10) — holy version',
    body: 'head turns away from the object, a breath held then released, a step back'},
  temptation: {blend: {tempted: 1}, holy: {holyAuthority: 1}, aus: 'unilateral AU12 + heavy lids (AU43 light) + gaze fixed on the object',
    example: 'Eve and the fruit (Gen 3:6); David on the roof (2 Sam 11:2); Judas\'s coins', body: 'leans toward it, swallows'},
  worship: {blend: {worship: 1}, holy: {worship: 1}, aus: 'soft AU1+2, light AU6, lids soft (never cutting the lifted pupils), wet',
    example: 'the Magi fall down and worship (Matt 2:11)', body: 'very slow breath, kneeling, head lifted or bowed'},
  peace: {blend: {serenePeace: 1}, holy: {serenePeace: 1}, aus: 'neutral brows, lids at rest, faintest AU6+12', example: '"Peace be with you" (John 20:19)',
    body: 'slow breath, almost no movement, slow blinks'},
  humility: {blend: {repentantPrayer: 0.3, tender: 0.3, serenePeace: 0.4}, holy: {serenePeace: 0.6, tender: 0.4},
    aus: 'AU1 light, AU43 lowered lids, AU54 head down, closed soft mouth', example: 'the Theotokos: "Behold the handmaid of the Lord" (Luke 1:38)',
    body: 'head bowed, hands still, quiet breath'},
  forgiveness: {blend: {forgiving: 0.8, compassion: 0.2}, holy: {forgiving: 0.8, compassion: 0.2}, aus: 'AU1 soft, AU6+12 gentle, wet eyes',
    example: '"Father, forgive them" (Luke 23:34); "Neither do I condemn you" (John 8:11)', body: 'a small nod, an open hand, slow exhale'},
  anguish: {blend: {steeled: 0.4, suppressedGrief: 0.4, pleading: 0.2}, holy: {steeled: 0.4, suppressedGrief: 0.4, pleading: 0.2},
    aus: 'AU4 knit with near-level inner brows + AU1 light, AU7, AU24, sweat (Luke 22:44); earnest, strong — never helpless puppy brows',
    example: 'Gethsemane (Luke 22:42–44) — holy version', body: 'kneeling, effortful breath, forehead may sweat'},
  scorn: {blend: {contempt: 0.6, smugPride: 0.4}, holy: {holyAuthority: 1}, aus: 'unilateral AU14 + AU12 one side, head back, lids heavy',
    example: 'the rulers scoffing at the cross (Luke 23:35) — villains only', body: 'weight back, arms folded, a nose exhale'},
};
export type BibleEmotionName = keyof typeof BIBLE_EMOTIONS;

/* ------------------------------------------------ vector maths over an acting state ------------------------------------------------ */
const XK = ['cornerL', 'cornerR', 'press', 'chin', 'jawX', 'funnel', 'stretch', 'nasolabial', 'cheekL', 'cheekR', 'squintL', 'squintR', 'lidL', 'lidR', 'knit', 'wet'] as const;
type Grp = 'eyes' | 'brows' | 'lids' | 'mouth' | 'head' | 'body' | 'fx';
/** slot → channel group (for the staggered transition) */
const G: Grp[] = [
  'brows', 'brows', 'brows', 'brows', 'brows', 'brows', 'lids', 'lids', 'lids', 'lids', 'mouth', 'mouth', 'mouth', 'mouth',
  'head', 'head', 'head', 'head', 'eyes', 'eyes', 'eyes', 'body', 'body', 'body', 'body', 'body', 'body', 'body',
  'fx', 'fx', 'fx', 'fx', 'fx', 'fx', 'fx', 'fx',
  // FaceX: corners/press/chin/jaw/funnel/stretch/nasolabial = mouth · cheeks = lids, but a felt smile's cheek lifts 2–3 f
  // AFTER the mouth starts (animation-physics 02, joy) → we give cheeks the 'mouth' clock + 2 below · squint/lid = lids · knit = brows · wet = lids
  'mouth', 'mouth', 'mouth', 'mouth', 'mouth', 'mouth', 'mouth', 'mouth', 'mouth', 'mouth', 'lids', 'lids', 'lids', 'lids', 'brows', 'lids',
];
const OFFSET: Record<Grp, number> = {eyes: -3, brows: -1, lids: 0, mouth: 2, fx: 2, head: 3, body: 6};
const CHEEK_SLOTS = new Set([36 + 8, 36 + 9]);

export type Vec = number[];
const toVec = (st: ActingState, x: FaceX): Vec => [
  ...st.face.bl, ...st.face.br, ...st.face.lid, st.face.pupil, ...st.face.m,
  st.head.tilt, st.head.pitch, st.head.recoil, st.head.drop, st.gaze.x, st.gaze.y, st.gaze.tremble,
  st.body.lean, st.body.rise, st.body.slump, st.body.bounce, st.body.shiver, st.body.breathRate, st.body.breathDepth,
  st.fx.sweat, st.fx.tears, st.fx.glisten, st.fx.flush, st.fx.furrow, st.fx.underEye, st.fx.nostril, st.fx.mouthTremble,
  ...XK.map((k) => x[k] ?? 0),
];
export type EmotionState = {
  face: FaceParams;   // includes `x` (FaceX) → draws with the FACS mouth/folds
  head: ActingState['head'];
  gaze: ActingState['gaze'];
  body: ActingState['body'];
  fx: ActingState['fx'];
};
const fromVec = (v: Vec): EmotionState => {
  let i = 0;
  const n = (k: number) => v.slice(i, (i += k));
  const bl = n(3), br = n(3), lid = n(3), [pupil] = n(1), m = n(4);
  const [tilt, pitch, recoil, drop] = n(4), [gx, gy, tremble] = n(3);
  const [lean, rise, slump, bounce, shiver, breathRate, breathDepth] = n(7);
  const [sweat, tears, glisten, flush, furrow, underEye, nostril, mouthTremble] = n(8);
  const xs = n(XK.length);
  const x: FaceX = {};
  XK.forEach((k, j) => { x[k] = xs[j]; });
  return {
    face: {bl, br, lid: [clamp(lid[0]), lid[1], clamp(lid[2])], pupil, m, x},
    head: {tilt, pitch, recoil, drop}, gaze: {x: gx, y: gy, tremble},
    body: {lean, rise, slump: clamp(slump), bounce: clamp(bounce), shiver: clamp(shiver), breathRate: Math.max(0.05, breathRate), breathDepth: clamp(breathDepth)},
    fx: {sweat: clamp(sweat), tears: clamp(tears), glisten: clamp(glisten), flush: clamp(flush), furrow: clamp(furrow), underEye: clamp(underEye), nostril: clamp(nostril), mouthTremble: clamp(mouthTremble)},
  };
};
/** what a cue can name */
export type EmotionSpec = PerfName | BibleEmotionName | {blend: Partial<Record<PerfName, number>>} | {vad: [number, number, number]};

/** weights of the k nearest presets to a VAD point (inverse-distance²). Holy: only presets that pass the guard as they are. */
export function nearestByVAD(vad: [number, number, number], k = 3, holy = false): Partial<Record<PerfName, number>> {
  const pool = PERF_NAMES.filter((n) => !holy || PERF[n].holy === 'ok' || PERF[n].holy === 'zeal');
  const d = pool.map((n) => ({n, d: Math.hypot(VAD[n][0] - vad[0], VAD[n][1] - vad[1], (VAD[n][2] - vad[2]) * 0.6)})).sort((a, b) => a.d - b.d).slice(0, k);
  if (d[0].d < 1e-3) return {[d[0].n]: 1};
  const w: Partial<Record<PerfName, number>> = {};
  d.forEach((e) => { w[e.n] = 1 / (e.d * e.d + 1e-3); });
  return w;
}

/** resolve a spec to normalised preset weights (holy → each preset replaced by its holy version) */
export function weightsOf(spec: EmotionSpec, holy = false): Partial<Record<PerfName, number>> {
  let w: Partial<Record<PerfName, number>>;
  if (typeof spec === 'string') {
    if (spec in PERF) w = {[spec]: 1};
    else if (spec in BIBLE_EMOTIONS) w = holy ? BIBLE_EMOTIONS[spec].holy : BIBLE_EMOTIONS[spec].blend;
    else w = {listening: 1};
  } else if ('blend' in spec) w = spec.blend;
  else w = nearestByVAD(spec.vad, 3, holy);
  // holy substitution
  const out: Partial<Record<PerfName, number>> = {};
  for (const [n, v] of Object.entries(w) as [PerfName, number][]) {
    let name = n;
    if (holy) { const h = PERF[n].holy; if (h !== 'ok' && h !== 'zeal' && h in PERF) name = h as PerfName; }
    out[name] = (out[name] ?? 0) + Math.max(0, v);
  }
  const s = Object.values(out).reduce((a, b) => a + (b ?? 0), 0) || 1;
  for (const k of Object.keys(out) as PerfName[]) out[k] = (out[k] ?? 0) / s;
  return out;
}

const NEUTRAL_V: Vec = toVec({
  face: {bl: [0, 0, -7], br: [0, 0, -7], lid: [0.12, 0, 0], pupil: 15, m: [20, 4, 0, 0]},
  head: {tilt: 0, pitch: 0, recoil: 0, drop: 0}, gaze: {x: 0, y: 0, tremble: 0},
  body: {lean: 0, rise: 0, slump: 0, bounce: 0, shiver: 0, breathRate: 0.28, breathDepth: 0.35},
  fx: {sweat: 0, tears: 0, glisten: 0, flush: 0, furrow: 0, underEye: 0, nostril: 0, mouthTremble: 0},
}, {});

/** the blended vector of a spec at an intensity (0 = neutral, 1 = full, up to 1.5) */
export function blendVec(spec: EmotionSpec, intensity = 1, holy = false): Vec {
  const w = weightsOf(spec, holy);
  const v = NEUTRAL_V.map(() => 0);
  for (const [n, k] of Object.entries(w) as [PerfName, number][]) {
    const p = PERF[n];
    const pv = toVec(p.st, p.x);
    pv.forEach((x, i) => { v[i] += x * k; });
  }
  return v.map((x, i) => NEUTRAL_V[i] + (x - NEUTRAL_V[i]) * intensity);
}
/** mean arousal of a spec (sets how fast it arrives) */
export function arousalOf(spec: EmotionSpec, holy = false): number {
  const w = weightsOf(spec, holy);
  return Object.entries(w).reduce((s, [n, k]) => s + VAD[n as PerfName][1] * (k ?? 0), 0);
}
const zealOf = (spec: EmotionSpec, holy: boolean) => holy && (weightsOf(spec, holy).holyZeal ?? 0) >= 0.5;

/** one blended face (no timing) — handy for stills and sheets */
export function emotionState(spec: EmotionSpec, opts: {intensity?: number; holy?: boolean} = {}): EmotionState {
  const holy = !!opts.holy;
  const s = fromVec(blendVec(spec, opts.intensity ?? 1, holy));
  if (holy) { const g = guardHoly(s.face, s.face.x ?? {}, zealOf(spec, holy)); s.face = {...g.face, x: g.x}; s.body.shiver = 0; s.fx.sweat = Math.min(s.fx.sweat, 0.35); }
  return s;
}

/** tension of a vector (how far from neutral the face is) — decides attack (tensing) vs release (letting go) */
const tension = (v: Vec) => v.slice(0, 14).reduce((s, x, i) => s + Math.abs(x - NEUTRAL_V[i]), 0) + v.slice(36).reduce((s, x, i) => s + Math.abs(x - NEUTRAL_V[36 + i]) * 8, 0);

export type EmotionKey = [number, EmotionSpec, number?];

/**
 * A timed emotion track. Keys = [seconds (the WORD time), spec, intensity?]. The face starts `lead` frames before the word
 * (default 5), tenses in attack frames set by arousal (calm 26 f … stirred 4 f, slight overshoot only when fast) and lets
 * go in 14 f; each channel runs on its own offset (eyes first, body last).
 */
export function makeEmotionTrack(keys: EmotionKey[], opts: {holy?: boolean; fps?: number; lead?: number} = {}) {
  const holy = !!opts.holy, fps = opts.fps ?? 30, lead = opts.lead ?? 5;
  const ks = [...keys].sort((a, b) => a[0] - b[0]);
  const V = ks.map((k) => blendVec(k[1], k[2] ?? 1, holy));
  const A = ks.map((k) => arousalOf(k[1], holy));
  const Z = ks.map((k) => zealOf(k[1], holy));
  const attackOf = (a: number) => Math.round(26 - 22 * clamp((a + 0.4) / 1.3));     // arousal −0.4 → 26 f, ≥ 0.9 → 4 f
  const at = (t: number): EmotionState & {active: number; zeal: boolean} => {
    const frame = t * fps;
    if (!ks.length) return {...fromVec(NEUTRAL_V), active: -1, zeal: false};
    const v = V[0].slice();
    let active = 0;
    for (let i = 1; i < ks.length; i++) {
      const f0 = ks[i][0] * fps - lead;
      if (frame >= f0) active = i;
      const up = tension(V[i]) >= tension(V[i - 1]);
      const att = attackOf(A[i]), ov = att <= 6 ? 0.08 : att <= 9 ? 0.04 : 0;
      for (let j = 0; j < v.length; j++) {
        const off = CHEEK_SLOTS.has(j) ? OFFSET.mouth + 2 : OFFSET[G[j]];
        const fl = frame - (f0 + off * (att <= 5 ? 0.5 : 1));
        if (fl <= 0) continue;
        let k: number;
        if (!up) k = easeInOutSine(fl / 14);
        else if (ov === 0) k = easeInOutSine(fl / att);
        else k = fl < att ? (1 + ov) * easeOutCubic(fl / att) : fl < att + 7 ? 1 + ov * (1 - easeInOutSine((fl - att) / 7)) : 1;
        v[j] += (V[i][j] - V[i - 1][j]) * k;
      }
    }
    const s = fromVec(v);
    const zeal = Z[active];
    if (holy) { const g = guardHoly(s.face, s.face.x ?? {}, zeal); s.face = {...g.face, x: g.x}; s.body.shiver = 0; s.fx.sweat = Math.min(s.fx.sweat, 0.35); s.head.recoil = Math.min(s.head.recoil, 4); }
    return {...s, active, zeal};
  };
  return {at};
}

/** A Markdown table of the Bible emotions with their recipes (used by qa_face.ts to print the doc table). */
export function bibleEmotionTable(): string {
  const rows = Object.entries(BIBLE_EMOTIONS).map(([n, e]) => {
    const w = (b: Partial<Record<PerfName, number>>) => Object.entries(b).map(([k, v]) => `${k} ${(v ?? 0).toFixed(2)}`).join(' + ');
    const s = emotionState(n as BibleEmotionName);
    const f = s.face, x = f.x ?? {};
    const rig = `brows in/out ${f.bl[0].toFixed(0)}/${f.bl[1].toFixed(0)} · lid ${f.lid[0].toFixed(2)} · pupil ${f.pupil.toFixed(1)} · mouth w${f.m[0].toFixed(0)} c${f.m[1].toFixed(0)} o${f.m[2].toFixed(0)} · press ${(x.press ?? 0).toFixed(2)} cheek ${(((x.cheekL ?? 0) + (x.cheekR ?? 0)) / 2).toFixed(2)} wet ${(x.wet ?? 0).toFixed(2)} · head pitch ${s.head.pitch.toFixed(2)}`;
    return `| \`${n}\` | ${e.aus} | ${w(e.blend)} | ${w(e.holy)} | ${rig} | ${e.example} | ${e.body} |`;
  });
  return ['| emotion | FACS (action units) | human blend | holy blend (then guardHoly) | resulting rig numbers (human, intensity 1) | Scripture moment | body / breath / timing |',
    '|---|---|---|---|---|---|---|', ...rows].join('\n');
}
