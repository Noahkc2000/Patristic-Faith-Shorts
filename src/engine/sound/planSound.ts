/* SCENE SOUND PLANNER — "what is SEEN is HEARD" (sound-design skill, 2026-12-18; owner: "whatever makes the viewer feel more
   engaged, entertained, and present in the video").

   It takes the SAME plans the picture uses (living-world kit: planDensity → DensityPlan, planCrossers → walkers, standing
   groups, animals, boats, birds, fires) plus the narration's word timings and the shot cuts, and returns a list of layered
   SOUND CUES. Pure and deterministic (seeded, no Math.random): same input → same cues on every render.

   The rules it applies (evidence + numbers: docs/research/MASTERY_2026-12/05_SOUND.md, skill references/):
   1. BEDS by place × hour (WorldSounds.SOUNDSCAPES) — continuous, looped, crossfaded; the same place across a cut keeps ONE
      bed (no restart on a cut = continuity); a new place arrives as a J-CUT (its bed leads the picture by `jFrames`) and the
      old one tails as an L-CUT (`lFrames`) — sound bridges, not whooshes.
   2. WALLA from the crowd density (level + mood: tense crowds get the uneasy murmur, quiet beats none) and a local murmur at
      each standing group within ~10 m. Walla is never intelligible speech.
   3. SPOT FOLEY for visible movers: footsteps on the exact heel-strike frames of near walkers (same maths as the rig's
      plantedStride / footPlantTimes), hooves, boat creak/oar strokes, fire near the camera, bird calls; distant movers (> spotMaxM)
      are NOT spotted — they are part of the bed (Murch: the far world is "embodied" texture, the near world is "encoded" detail).
   4. PERSPECTIVE: level −6 dB per doubling of distance beyond the reference (inverse-distance law), a low-pass that falls with
      distance (film convention, exaggerating air absorption ISO 9613-1), a reverb send that grows with distance in the place's
      SPACE (direct-to-reverb ratio), and a gentle pan from the screen x (±0.5 max — phones are nearly mono).
   5. MURCH'S 2½ RULE: at any moment at most 2 foreground spot STREAMS at full level and a 3rd at −6 dB; the rest are muted for
      that moment (they never stop being visible, they just stop competing). Priority = story action > near steps of the focus >
      animals > boats > birds, closer and nearer the focus first.
   6. THE VOICE WINS: spots duck 5 dB under narration, beds sit 19 LU under the voice and rise 5 dB in pauses ≥ 0.5 s; every VOCAL
      spot (bray, bleat, crow, gull, gasp) is moved INTO a narration pause (≥ 0.45 s) or dropped — never on top of a word.
   7. CHANNEL RULES: nothing under the hook sentence but the voice (world sound starts after `hookEnd`, 0.3 s fade); the Silence
      Rule (beds + walla out 0.55 s before a pivotal line, room tone under it); no thuds / sub hits / risers exist here at all.
   8. ROOM TONE: every scene has a floor (its place's room tone or bed) so there is never digital silence. */
import type {DensityPlan, Hour, PlaceKind} from '../world/Density';
import type {Walker} from '../world/LifePlan';
import {walkerAt} from '../world/LifePlan';
import {personWalk, rigGait} from '../motion/Gait';
import {footPlantTimes} from '../CinematicLife';
import {GAITS} from '../PhysicsEngine';
import {SLOTS, SOUNDSCAPES, SPACES, wallaSlot, type SpaceName} from './WorldSounds';

export type P2 = [number, number];
export type Surface = 'stone' | 'dirt' | 'sand' | 'wood' | 'grass';
export type Word = {word: string; start: number; end: number};

export type SoundCue = {
  id: string;
  slot: string;
  /** variant index (1-based) of the slot file */
  variant: number;
  /** use the pre-filtered "-far" file in the Remotion-only path */
  far: boolean;
  kind: 'bed' | 'walla' | 'spot' | 'roomtone';
  /** first frame (absolute, in the composition) and length in frames */
  from: number;
  dur: number;
  /** level relative to the voice (LU) before ducking/fades; the renderer converts it to a gain from the file loudness */
  rel: number;
  /** level automation [frame (absolute), dB offset] — distance changes of movers, 2½-rule gating; linear between keys */
  env?: [number, number][];
  /** extra dB while the narration speaks (negative) */
  duck: number;
  /** pauses this long (s) or more lift the bed back up (`duck` released) */
  liftGap: number;
  pan: number;
  lpfHz: number;
  /** reverb send in dB relative to the dry level (premix only) */
  wetDb: number;
  space: SpaceName;
  loop: boolean;
  fadeIn: number;
  fadeOut: number;
  /** where in the file to start (frames, ≤ 3 s so it is inside the shortest bed) — a seeded offset so two scenes never sound identical */
  trim: number;
  priority: number;
  stream: string;
  why: string;
};

export type SoundSceneInput = {
  id: string;
  /** absolute frame range of the scene in the composition */
  from: number;
  to: number;
  place: PlaceKind;
  hour: Hour;
  density?: DensityPlan;
  weather?: 'clear' | 'wind' | 'rain' | 'storm' | 'heat';
  /** override the space (reverb) of the place */
  space?: SpaceName;
  surface?: Surface;
  /** scene-local seconds → camera X (m), for distance + pan of movers (default 0) */
  camX?: (t: number) => number;
  camH?: number;
  /** world (X, Z) → screen x px at scene time t (for pan). Default: a 1250 px focal length, centre 540. */
  screenX?: (X: number, Z: number, t: number) => number;
  /** the planned background walkers (same objects the picture draws) */
  walkers?: Walker[];
  /** story people walking (their own heel-strike times, scene-local s) */
  people?: {id: string; at: (t: number) => P2; steps: number[]; surface?: Surface; focus?: boolean}[];
  groups?: {id: string; centre: P2; n: number}[];
  animals?: {id: string; kind: 'donkey' | 'sheep' | 'goat' | 'dog' | 'chicken' | 'camel' | 'ox' | 'horse'; at: (t: number) => P2;
    /** hoof-fall times (scene-local s) when it walks */ steps?: number[]; /** calls per minute (vocal spots, pause-seeking) */ calls?: number}[];
  boats?: {id: string; at: (t: number) => P2; oars?: boolean; strokeHz?: number}[];
  birds?: {kind: 'pigeon' | 'sparrow' | 'swift' | 'gull' | 'lark' | 'raven' | 'kite'; n: number; distM: number; screenX?: number}[];
  fires?: {id: string; at: P2}[];
  /** visible story actions with their own sound (a jar set down, a scroll unrolled) — scene-local seconds */
  actions?: {t: number; slot: string; at?: P2; db?: number; id?: string}[];
  /** what the viewer looks at (ground X, Z) — streams near it win the 2½ rule */
  focus?: P2;
  seed?: number;
  /** spot movers up to this far (m) in THIS scene (default PlanOpts.spotMaxM). Calm water carries sound: a lake shore may use 60. */
  spotMaxM?: number;
};

export type PlanOpts = {
  fps: number;
  scenes: SoundSceneInput[];
  words?: Word[];
  /** seconds: the end of the hook sentence — no world sound before it (owner 2026-12-14) */
  hookEnd?: number;
  /** first frames of pivotal lines (Silence Rule) */
  silences?: number[];
  /** frames of extra cuts inside scenes (camera angle changes in the same place keep the bed) */
  cuts?: number[];
  /** sound bridge at a change of place: 'j' (next place leads, default), 'l' (old place tails), 'hard' */
  bridge?: 'j' | 'l' | 'hard';
  jFrames?: number;
  lFrames?: number;
  /** spot streams allowed at once (Murch 2½): full + half */
  maxFull?: number;
  maxHalf?: number;
  /** room-tone floor under everything (default on) */
  floor?: boolean;
  /** how many prepared files exist per slot (public/sfx_lib/world/available.json). Slots with 0 are skipped and listed as
   *  gaps in the report; without it the SLOTS table's variant counts are assumed. */
  available?: Record<string, number>;
  /** don't spot sources further than this (m) — they belong to the bed */
  spotMaxM?: number;
};

export type SoundPlan = {cues: SoundCue[]; report: string[]; speech: [number, number][]; fps: number};

/* ------------------------------------------------ helpers ------------------------------------------------ */
/** walla sits LOWER than beds under the narration (WALLA_UNDER): it is human voice in the same 1–4 kHz band as the consonants
 *  (informational masking — measured: a soft sentence-final "him" was masked by market walla at −5 dB; qa_phone_mix 2026-12-18) */
export const WALLA_DUCK = -6;
/** walla sits this many dB BELOW its slot level while the narrator speaks (voices mask voices) */
export const WALLA_UNDER = 4;
/** beds: the SLOT level (WorldSounds rel) is the level UNDER SPEECH; in pauses ≥ 0.5 s they rise by −BED_DUCK (6 dB) */
export const BED_DUCK = -6;
const h01 = (seed: number, i = 0) => {
  const x = Math.sin(seed * 127.1 + i * 311.7 + 74.7) * 43758.5453123;
  return x - Math.floor(x);
};
const clamp = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const strHash = (s: string) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 100003; return h; };

/** speech intervals (s) from word timings; gaps shorter than `bridge` stay "speaking" */
export function speechOf(words: Word[] = [], bridge = 0.3): [number, number][] {
  const out: [number, number][] = [];
  for (const w of [...words].sort((a, b) => a.start - b.start)) {
    const l = out[out.length - 1];
    if (l && w.start - l[1] < bridge) l[1] = Math.max(l[1], w.end);
    else out.push([w.start, w.end]);
  }
  return out;
}
/** true if t (s) is inside speech (with `pad` s either side) */
export const speakingAt = (speech: [number, number][], t: number, pad = 0) => speech.some(([a, b]) => t >= a - pad && t <= b + pad);
/** the narration pauses (s) of at least `min` seconds inside [t0, t1] */
export function pausesIn(speech: [number, number][], t0: number, t1: number, min = 0.45): [number, number][] {
  const out: [number, number][] = [];
  let prev = t0;
  for (const [a, b] of speech) {
    if (b < t0) continue;
    if (a > t1) break;
    if (a - prev >= min) out.push([prev, Math.min(a, t1)]);
    prev = Math.max(prev, b);
  }
  if (t1 - prev >= min) out.push([prev, t1]);
  return out;
}

/** distance model: level (dB) rel. to the reference distance, low-pass (Hz), reverb send (dB rel. dry) */
export function perspective(distM: number, refM: number, space: SpaceName) {
  const d = Math.max(0.5, distM);
  const atten = d <= refM ? 0 : -20 * Math.log10(d / refM);           // −6 dB per doubling beyond the reference
  // air + ground + "film perspective": ~16 kHz at 2 m, ~8 kHz at 10 m, ~4.5 kHz at 25 m, ~3 kHz at 50 m
  const lpfHz = clamp(18000 / (1 + d / 6), 2800, 18000);
  const sp = SPACES[space];
  const wetDb = Math.min(-3, sp.wetAt2m + 10 * Math.log10(d / 2));     // reverb ratio grows 3 dB per doubling
  return {atten, lpfHz, wetDb};
}

/* ------------------------------------------------ sync helpers (same maths as the drawing code) ------------------------------------------------ */
/** heel strikes (scene-local s) of a rig person drawn with Extra2D/plantedStride: personWalk(rigGait(gait)) + seed % 97 */
export function personStepTimes(spec: {gait: Parameters<typeof rigGait>[0]; load: number; look: {short?: boolean}}, seed: number, t0: number, t1: number) {
  const W = personWalk(rigGait(spec.gait, {maxStep: spec.look.short ? 185 : 160}), {load: spec.load});
  return footPlantTimes(t0, t1, {stepsPerSec: W.stepsPerSec, seed: seed % 97});
}
/** hoof-falls (scene-local s) of a quadruped drawn with quadrupedGait(t, gait, {hz, seed}): a hoof lands when its leg phase wraps */
export function hoofTimes(t0: number, t1: number, o: {gait?: keyof typeof GAITS; hz?: number; seed?: number} = {}) {
  const G = GAITS[o.gait ?? 'walk'], hz = o.hz ?? G.hz, s0 = (o.seed ?? 0) * 0.21, out: number[] = [];
  for (const off of [G.LH, G.LF, G.RH, G.RF]) {
    for (let k = Math.ceil(t0 * hz + s0 - off); ; k++) {
      const t = (k + off - s0) / hz;
      if (t > t1) break;
      if (t >= t0) out.push(t);
    }
  }
  return out.sort((a, b) => a - b);
}

/* ------------------------------------------------ the planner ------------------------------------------------ */
export function planSound(o: PlanOpts): SoundPlan {
  const fps = o.fps, report: string[] = [], cues: SoundCue[] = [];
  const speech = speechOf(o.words);
  const hookEnd = o.hookEnd ?? 0;
  const jF = o.jFrames ?? 10, lF = o.lFrames ?? 8;
  const spotMax = o.spotMaxM ?? 14;
  const gaps = new Set<string>();
  const nVar = (slot: string) => {
    const n = o.available ? (o.available[slot] ?? 0) : (SLOTS[slot]?.variants ?? 0);
    if (!n) gaps.add(slot);
    return n;
  };
  const scenes = [...o.scenes].sort((a, b) => a.from - b.from);
  const hookFrame = Math.round(hookEnd * fps);
  if (hookEnd > 0) report.push(`hook: world sound starts after ${hookEnd.toFixed(2)} s (frame ${hookFrame}) — nothing under the hook sentence but the voice`);

  // ---------------- 1. beds per place family, merged across same-place cuts, J/L bridges at place changes ----------------
  type BedRun = {key: string; slots: string[]; from: number; to: number; space: SpaceName; scenes: string[]};
  const runs: BedRun[] = [];
  for (const s of scenes) {
    const sc = SOUNDSCAPES[s.place];
    let beds = sc.hourBeds?.[s.hour] ?? sc.beds;
    if (s.weather === 'rain') beds = [...beds, 'bed.rain'];
    if (s.weather === 'storm') beds = ['bed.storm'];
    if (s.weather === 'wind' && !beds.includes('bed.desert.wind')) beds = [...beds, 'bed.desert.wind'];
    const key = beds.join('+') + '@' + (s.space ?? sc.space);
    const last = runs[runs.length - 1];
    if (last && last.key === key && s.from - last.to <= 1) { last.to = s.to; last.scenes.push(s.id); }
    else runs.push({key, slots: beds, from: s.from, to: s.to, space: s.space ?? sc.space, scenes: [s.id]});
  }
  runs.forEach((r, ri) => {
    const next = runs[ri + 1], prev = runs[ri - 1];
    // J-cut: the next place's bed starts jF frames before its picture; L-cut: this bed tails lF frames into the next
    const lead = prev && o.bridge !== 'hard' && o.bridge !== 'l' ? jF : 0;
    const tail = next && o.bridge !== 'hard' && o.bridge !== 'j' ? lF : 0;
    let from = Math.max(0, r.from - lead), to = r.to + tail;
    if (from < hookFrame) from = hookFrame;
    if (to <= from) return;
    r.slots.forEach((slot, k) => {
      const S = SLOTS[slot];
      if (!S || !nVar(slot)) return;
      const seed = strHash(r.key) + ri * 13 + k;
      const v = 1 + Math.floor(h01(seed, 1) * nVar(slot));
      cues.push({id: `bed${ri}_${k}`, slot, variant: v, far: false, kind: S.kind === 'roomtone' ? 'roomtone' : 'bed', from, dur: to - from,
        rel: S.rel - (k > 0 ? 3 : 0) - (S.kind === 'roomtone' ? 0 : BED_DUCK), duck: S.kind === 'roomtone' ? 0 : BED_DUCK, liftGap: 0.5, pan: 0, lpfHz: 20000, wetDb: -40, space: r.space,
        loop: true, fadeIn: lead ? lead : (from === hookFrame && hookFrame > 0 ? Math.round(0.3 * fps) : Math.round(0.4 * fps)),
        fadeOut: tail ? tail : Math.round(0.4 * fps), trim: Math.round(h01(seed, 2) * 3 * fps), priority: 0, stream: `bed:${slot}`,
        why: `${slot} — ${S.what} (${r.scenes.join(', ')}${lead ? `, J-cut ${lead} f early` : ''}${tail ? `, L-cut ${tail} f tail` : ''})`});
    });
    if (lead) report.push(`J-cut: ${r.scenes[0]} — its bed arrives ${lead} frames (${(lead / fps).toFixed(2)} s) before the picture`);
  });

  // the FLOOR: a room tone ~38 LU under the voice for the whole piece (≈ −54 LUFS, inaudible on a phone) so there is never
  // digital silence — not under the hook sentence, not inside the Silence Rule's dip (SoundEngine's room-tone rule, kept here)
  if (o.floor !== false && nVar('bed.interior.stone')) {
    const f0 = Math.min(...scenes.map((s) => s.from)), f1 = Math.max(...scenes.map((s) => s.to));
    cues.push({id: 'floor', slot: 'bed.interior.stone', variant: 1, far: false, kind: 'roomtone', from: f0, dur: f1 - f0, rel: -38, duck: 0, liftGap: 9,
      pan: 0, lpfHz: 20000, wetDb: -60, space: 'openField', loop: true, fadeIn: 0, fadeOut: 0, trim: 0, priority: 0, stream: 'bed:floor',
      why: 'room-tone floor −38 LU (never digital silence; inaudible on phones)'});
  }

  // ---------------- 2. per scene: walla, spots ----------------
  type Spot = SoundCue & {t: number; dist: number; focusD: number; vocal: boolean};
  const spots: Spot[] = [];
  for (const s of scenes) {
    const sc = SOUNDSCAPES[s.place], space = s.space ?? sc.space, seed = s.seed ?? strHash(s.id);
    const camH = s.camH ?? 1.6, camX = s.camX ?? (() => 0);
    const sx = s.screenX ?? ((X: number, Z: number, t: number) => 540 + (X - camX(t)) * 1250 / Math.max(0.3, Z));
    const distOf = (X: number, Z: number, t: number) => Math.hypot(X - camX(t), Z, camH - 1);
    const panOf = (X: number, Z: number, t: number) => clamp((sx(X, Z, t) / 1080 - 0.5) * 2, -1, 1) * 0.5;
    const focusD = (X: number, Z: number) => (s.focus ? Math.hypot(X - s.focus[0], Z - s.focus[1]) : 6);
    const t0 = Math.max(s.from, hookFrame) / fps, t1 = s.to / fps;     // absolute seconds
    const local = (tAbs: number) => tAbs - s.from / fps;
    const D = s.density;
    const quiet = !!D?.quiet;
    const spotMaxS = s.spotMaxM ?? spotMax;

    // walla from the density plan
    if (sc.walla && D && !quiet) {
      const slot = wallaSlot(D.level, D.mood);
      if (slot && nVar(slot)) {
        const farShare = (D.extras.far + 0.5 * D.extras.mid) / Math.max(1, D.extras.near + D.extras.mid + D.extras.far);
        const rel = SLOTS[slot].rel - WALLA_UNDER - WALLA_DUCK - 3 * farShare - (D.mood === 'sacred' || D.mood === 'intimate' ? 4 : 0);
        const from = Math.max(s.from, hookFrame);
        if (s.to > from) cues.push({id: `walla_${s.id}`, slot, variant: 1 + Math.floor(h01(seed, 3) * nVar(slot)), far: farShare > 0.6,
          kind: 'walla', from, dur: s.to - from, rel, duck: WALLA_DUCK, liftGap: 0.5, pan: 0, lpfHz: Math.round(16000 - 9000 * farShare), wetDb: SPACES[space].wetAt2m + 6,
          space, loop: true, fadeIn: Math.round(0.4 * fps), fadeOut: Math.round(0.4 * fps), trim: Math.round(h01(seed, 4) * 3 * fps), priority: 0,
          stream: `walla:${s.id}`, why: `${slot} for ${D.level} crowd (${D.extras.near}/${D.extras.mid}/${D.extras.far} near/mid/far, ${D.mood}) at ${rel.toFixed(1)} LU`});
      }
    }
    // standing groups: a local murmur loop at the group's place
    for (const g of s.groups ?? []) {
      const d = distOf(g.centre[0], g.centre[1], local(t0));
      if (d > 12 || quiet || !nVar('walla.group')) continue;
      const p = perspective(d, SLOTS['walla.group'].refM ?? 3, space);
      const from = Math.max(s.from, hookFrame);
      if (s.to > from) cues.push({id: `grp_${s.id}_${g.id}`, slot: 'walla.group', variant: 1 + (strHash(g.id) % Math.max(1, nVar('walla.group'))), far: d > spotMax, kind: 'walla', from, dur: s.to - from,
        rel: SLOTS['walla.group'].rel - WALLA_UNDER - WALLA_DUCK + p.atten + Math.min(0, 10 * Math.log10(g.n / 3)), duck: WALLA_DUCK, liftGap: 0.5, pan: panOf(g.centre[0], g.centre[1], local(t0)),
        lpfHz: p.lpfHz, wetDb: p.wetDb, space, loop: true, fadeIn: 12, fadeOut: 12, trim: Math.round(h01(seed, 5 + strHash(g.id)) * 3 * fps), priority: 0,
        stream: `group:${g.id}`, why: `group of ${g.n} talking ${d.toFixed(1)} m away`});
    }

    const pushSpot = (slot: string, tAbs: number, X: number, Z: number, stream: string, prio: number, why: string, extraDb = 0) => {
      const S = SLOTS[slot];
      if (!S || tAbs < t0 || tAbs > t1 || !nVar(slot)) return;
      const tl = local(tAbs), d = distOf(X, Z, tl);
      if (d > spotMaxS && !S.vocal) return;                                 // far non-vocal movers belong to the bed
      const p = perspective(d, S.refM ?? 2, space);
      // the first frame on which the picture shows the contact (a heel strike between frames is drawn on the NEXT frame)
      const fr = Math.ceil(tAbs * fps - 1e-6);
      if (fr >= s.to) return;
      stream = `${stream}@${s.id}`;
      spots.push({id: `${stream}@${fr}`, slot, variant: 0, far: d > 14, kind: 'spot', from: fr, dur: Math.round(2.5 * fps),
        rel: S.rel + p.atten + extraDb, duck: -5, liftGap: 9, pan: panOf(X, Z, tl), lpfHz: p.lpfHz, wetDb: p.wetDb, space, loop: false, fadeIn: 0, fadeOut: 3, trim: 0,
        priority: prio - d * 1.5 - focusD(X, Z) * 0.8, stream, why, t: tAbs, dist: d, focusD: focusD(X, Z), vocal: !!S.vocal});
    };
    const sAbs = (tl: number) => tl + s.from / fps;

    // background walkers: footsteps on their heel strikes (nearest few only)
    const surface = s.surface ?? sc.surface;
    const stepSlot = `step.${surface}`;
    const walkers = (s.walkers ?? []).filter((w) => w.lod === 'rig');
    for (const w of walkers) {
      const W = personWalk(rigGait(w.spec.gait, {maxStep: w.spec.look.short ? 185 : 160}), {load: w.spec.load});
      const L = Math.hypot(w.path.b[0] - w.path.a[0], w.path.b[1] - w.path.a[1]);
      const ta = Math.max(local(t0), w.t0), tb = Math.min(local(t1), w.t0 + L / w.speed);
      if (tb <= ta) continue;
      // the rig's heel strikes: plantedStride(t, {stepsPerSec, seed: seed % 97}) → footPlantTimes (identical maths)
      for (const tl of footPlantTimes(ta, tb, {stepsPerSec: W.stepsPerSec, seed: w.seed % 97})) {
        const f = walkerAt(w, tl);
        if (!f.active) continue;
        pushSpot(stepSlot, sAbs(tl), f.X, f.Z, `steps:${w.id}`, 50, `${w.spec.role} walking (${surface})`, w.spec.child ? -3 : w.spec.female ? -1.5 : 0);
      }
    }
    for (const p of s.people ?? []) {
      for (const tl of p.steps) {
        const [X, Z] = p.at(tl);
        pushSpot(`step.${p.surface ?? surface}`, sAbs(tl), X, Z, `steps:${p.id}`, p.focus ? 75 : 58, `${p.id} walking`);
      }
    }
    // animals
    for (const a of s.animals ?? []) {
      const hoof = a.kind === 'horse' || a.kind === 'camel' || a.kind === 'ox' ? 'hoof.horse' : 'hoof.donkey';
      for (const tl of a.steps ?? []) { const [X, Z] = a.at(tl); pushSpot(hoof, sAbs(tl), X, Z, `hoof:${a.id}`, 42, `${a.kind} hooves`, a.kind === 'sheep' || a.kind === 'goat' ? -5 : 0); }
      const callSlot = {donkey: 'vox.donkey', sheep: 'vox.sheep', goat: 'vox.goat', dog: 'vox.dog', chicken: 'vox.hen', camel: 'vox.camel', ox: 'vox.cattle', horse: 'vox.horse'}[a.kind];
      const n = Math.floor(((a.calls ?? 0) * (t1 - t0)) / 60 + h01(seed, strHash(a.id)));
      for (let i = 0; i < n; i++) {
        const tl = local(t0) + (i + 0.3 + 0.4 * h01(seed, 20 + i + strHash(a.id))) * (t1 - t0) / Math.max(1, n);
        const [X, Z] = a.at(tl);
        pushSpot(callSlot, sAbs(tl), X, Z, `call:${a.id}`, 40, `${a.kind} call`);
      }
    }
    // boats: hull/rope creak every ~2.5–4 s, oar strokes at the stroke rate, wavelets on the hull
    for (const b of s.boats ?? []) {
      let tl = local(t0) + h01(seed, strHash(b.id)) * 1.5;
      for (let i = 0; tl < local(t1) && i < 60; i++) {
        const [X, Z] = b.at(tl);
        pushSpot(i % 3 === 2 ? 'rope.creak' : 'boat.creak', sAbs(tl), X, Z, `boat:${b.id}`, 36, 'boat timbers / rigging');
        tl += 2.5 + 1.5 * h01(seed, 40 + i);
      }
      if (b.oars) {
        const hz = b.strokeHz ?? 0.45;
        for (let tl2 = local(t0) + 0.2; tl2 < local(t1); tl2 += 1 / hz) { const [X, Z] = b.at(tl2); pushSpot('boat.oar', sAbs(tl2), X, Z, `oars:${b.id}`, 38, 'oar stroke'); }
      }
      let tw = local(t0) + 0.7;
      for (let i = 0; tw < local(t1) && i < 60; i++) { const [X, Z] = b.at(tw); pushSpot('water.slap', sAbs(tw), X, Z, `hull:${b.id}`, 30, 'wavelets on the hull'); tw += 1.6 + 1.4 * h01(seed, 70 + i); }
    }
    // fires near the camera: a crackle every ~1.5–3 s
    for (const fi of s.fires ?? []) {
      let tl = local(t0) + 0.3;
      for (let i = 0; tl < local(t1) && i < 80; i++) { pushSpot('fire.crackle', sAbs(tl), fi.at[0], fi.at[1], `fire:${fi.id}`, 28, 'fire crackle'); tl += 1.5 + 1.5 * h01(seed, 90 + i); }
    }
    // birds seen in the sky: calls (vocal → pause-seeking)
    for (const bd of s.birds ?? []) {
      const slot = `bird.${bd.kind}`;
      if (!SLOTS[slot]) continue;
      const perMin = bd.kind === 'swift' ? 4 : bd.kind === 'gull' ? 5 : bd.kind === 'pigeon' ? 4 : bd.kind === 'sparrow' ? 6 : 1.5;
      const n = Math.max(1, Math.round(perMin * Math.sqrt(bd.n) * (t1 - t0) / 60));
      for (let i = 0; i < n; i++) {
        const tl = local(t0) + (i + h01(seed, 120 + i + strHash(slot))) * (t1 - t0) / n;
        const X = (((bd.screenX ?? 540) - 540) / 1250) * bd.distM;
        pushSpot(slot, sAbs(tl), X, bd.distM, `bird:${bd.kind}`, 22, `${bd.n} ${bd.kind}(s) in view`);
      }
    }
    // ambient (unseen but belonging) spots from the soundscape — sparse, always pause-seeking, never in quiet scenes for loud ones
    const amb = [...(sc.ambientSpots ?? []), ...(sc.hourSpots?.[s.hour] ?? [])].filter(([sl]) => SLOTS[sl]?.kind === 'spot');
    for (const [slot, perMin] of amb) {
      const k = quiet ? 0.35 : 1;
      const n = Math.floor(perMin * k * (t1 - t0) / 60 + h01(seed, strHash(slot)));
      for (let i = 0; i < n; i++) {
        const tl = local(t0) + (i + 0.15 + 0.7 * h01(seed, 200 + i + strHash(slot))) * (t1 - t0) / Math.max(1, n);
        const Z = 18 + 25 * h01(seed, 300 + i), X = (h01(seed, 400 + i) - 0.5) * Z * 0.8;
        pushSpot(slot, sAbs(tl), X, Z, `amb:${slot}`, 12, `${slot} off-screen in the world (${perMin}/min)`, -3);
      }
    }
    // story actions: always kept, highest priority
    for (const a of s.actions ?? []) {
      const [X, Z] = a.at ?? [0, 2];
      pushSpot(a.slot, sAbs(a.t), X, Z, `action:${a.id ?? a.slot}`, 120, `visible action: ${a.slot}`, a.db ?? 0);
    }
  }

  // ---------------- 3. the voice wins: vocal spots move into pauses (or are dropped) ----------------
  const kept: Spot[] = [];
  let moved = 0, dropped = 0;
  for (const sp of spots.sort((a, b) => a.t - b.t)) {
    if (sp.vocal && !sp.stream.startsWith('action:')) {
      const len = 1.2;
      // a call far enough to be texture (≤ −27 LU after distance) may sit under the words, 3 dB lower; nearer calls wait for a pause
      if (sp.rel <= -27 && (speakingAt(speech, sp.t, 0.12) || speakingAt(speech, sp.t + len * 0.6, 0))) { sp.rel -= 3; sp.why += ' — far texture under the voice (−3 dB)'; }
      else if (speakingAt(speech, sp.t, 0.12) || speakingAt(speech, sp.t + len * 0.6, 0)) {
        const scene = scenes.find((s) => sp.from >= s.from && sp.from < s.to)!;
        const ps = pausesIn(speech, Math.max(scene.from, hookFrame) / fps, scene.to / fps, 0.45);
        const best = ps.map(([a, b]) => ({a, b, d: Math.abs((a + b) / 2 - sp.t)})).sort((x, y) => x.d - y.d)[0];
        if (!best || best.d > 3) { dropped++; continue; }
        sp.t = best.a + 0.12;
        sp.from = Math.round(sp.t * fps);
        sp.id = `${sp.stream}@${sp.from}`;
        sp.why += ' — moved into a narration pause';
        moved++;
      }
    }
    kept.push(sp);
  }
  // two calls of the same stream never overlap (keep the first)
  const dedup: Spot[] = [];
  const lastByStream: Record<string, number> = {};
  for (const sp of kept.sort((a, b) => a.from - b.from)) {
    const gap = sp.vocal ? Math.round(1.2 * fps) : 3;
    if (lastByStream[sp.stream] !== undefined && sp.from - lastByStream[sp.stream] < gap) continue;
    lastByStream[sp.stream] = sp.from;
    dedup.push(sp);
  }
  if (moved || dropped) report.push(`voice wins: ${moved} call(s) moved into narration pauses, ${dropped} dropped (no pause near)`);

  // ---------------- 4. Murch 2½ (per CATEGORY) + 5 layers in all ----------------
  // Murch, "Dense Clarity – Clear Density": the ear tracks about two-and-a-half things of ONE kind (two sets of footsteps in
  // sync, a third is just "footsteps"); different kinds spread across the encoded↔embodied spectrum can stack to ~5 layers.
  // So per 0.25 s window: in each category the 2 best streams play at full level, the 3rd at −6 dB, the rest are muted (they
  // fold into the bed/walla); and no more than 5 spot streams play in all.
  const maxFull = o.maxFull ?? 2, maxHalf = o.maxHalf ?? 1, maxAll = 5;
  const catOf = (k: string) => k.startsWith('action:') ? 'action' : k.startsWith('steps:') || k.startsWith('hoof:') ? 'feet'
    : k.startsWith('call:') || k.startsWith('bird:') || (k.startsWith('amb:') && /vox|bird|human/.test(k)) ? 'calls' : 'things';
  const win = Math.round(0.25 * fps);
  const streams = new Map<string, Spot[]>();
  dedup.forEach((sp) => { const a = streams.get(sp.stream) ?? []; a.push(sp); streams.set(sp.stream, a); });
  const spans = new Map([...streams].map(([k, arr]) => [k, arr.map((x) => [x.from, x.from + Math.round((x.vocal ? 1.2 : 0.5) * fps)] as [number, number])]));
  const prioOf = (k: string, f: number) => {
    let best = -1e9;
    for (const x of streams.get(k)!) if (Math.abs(x.from - f) < 2 * fps) best = Math.max(best, x.priority);
    return best;
  };
  let gatedHalf = 0, gatedMute = 0, maxAt = 0;
  const decision = new Map<string, number>();   // `${stream}|${window}` → dB
  const allFrames = dedup.map((x) => x.from);
  const f0 = allFrames.length ? Math.min(...allFrames) : 0, f1 = (allFrames.length ? Math.max(...allFrames) : 0) + 2 * fps;
  for (let w = Math.floor(f0 / win); w <= Math.ceil(f1 / win); w++) {
    const fa = w * win, fb = fa + win;
    const act = [...spans].filter(([, sp]) => sp.some(([a, b]) => a < fb && b > fa)).map(([k]) => k);
    maxAt = Math.max(maxAt, act.length);
    const byCat = new Map<string, string[]>();
    act.forEach((k) => { const c = catOf(k); byCat.set(c, [...(byCat.get(c) ?? []), k]); });
    const playing: [string, number][] = [];
    for (const [, ks] of byCat) {
      ks.sort((a, b) => prioOf(b, fa) - prioOf(a, fa)).forEach((k, i) => {
        const db = i < maxFull ? 0 : i < maxFull + maxHalf ? -6 : -99;
        decision.set(`${k}|${w}`, db);
        if (db > -99) playing.push([k, prioOf(k, fa) + db]);
      });
    }
    playing.sort((a, b) => b[1] - a[1]).slice(maxAll).forEach(([k]) => decision.set(`${k}|${w}`, -99));
  }
  for (const sp of dedup) {
    const db = decision.get(`${sp.stream}|${Math.floor(sp.from / win)}`) ?? 0;
    if (db <= -99 && !sp.stream.startsWith('action:')) { gatedMute++; continue; }
    if (db < 0) { gatedHalf++; sp.rel += db; sp.why += ' — 3rd of its kind (½ level, Murch 2½ rule)'; }
    cues.push(sp);
  }
  report.push(`Murch 2½: up to ${maxAt} spot streams wanted at once → per kind ${maxFull} full + ${maxHalf} at −6 dB, ≤ ${maxAll} in all; ${gatedHalf} hits halved, ${gatedMute} folded into the bed`);

  // round-robin variants per slot, never the same file twice in a row
  const rr: Record<string, number> = {};
  for (const c of cues.filter((c) => c.kind === 'spot').sort((a, b) => a.from - b.from)) {
    const n = Math.max(1, nVar(c.slot)), k = rr[c.slot] = ((rr[c.slot] ?? Math.floor(h01(strHash(c.slot), 1) * n)) + 1 + (h01(c.from, 3) < 0.3 ? 1 : 0)) % n;
    c.variant = k + 1;
    c.rel += (h01(c.from, 5) - 0.5) * 2;   // ±1 dB humanising
  }
  const mins = Math.max(1e-6, (Math.max(...scenes.map((s) => s.to)) - Math.min(...scenes.map((s) => s.from))) / fps / 60);
  const spotCues = cues.filter((c) => c.kind === 'spot');
  const feet = spotCues.filter((c) => c.slot.startsWith('step.') || c.slot.startsWith('hoof.')).length;
  report.push(`${cues.filter((c) => c.kind === 'bed' || c.kind === 'roomtone').length} bed(s), ${cues.filter((c) => c.kind === 'walla').length} walla, ${spotCues.length} spots: ${feet} footfalls (texture, ${(feet / mins).toFixed(0)}/min) + ${spotCues.length - feet} events (${((spotCues.length - feet) / mins).toFixed(0)}/min; the 8–12/min effects budget counts THESE)`);
  if (gaps.size) report.push(`gaps (no prepared file, skipped): ${[...gaps].sort().join(', ')} — see sound-design LIBRARY.md`);
  return {cues: cues.sort((a, b) => a.from - b.from || a.id.localeCompare(b.id)), report, speech, fps};
}

/** dB offset of a cue at absolute frame f (fades, env, speech duck + lift in pauses, Silence Rule). Pure. */
export function cueDbAt(c: SoundCue, f: number, plan: SoundPlan, silences: number[] = [], silenceSec = 0.55): number {
  const fps = plan.fps, local = f - c.from;
  if (local < 0 || local >= c.dur) return -120;
  let db = c.rel;
  const fadeK = Math.min(1, c.fadeIn > 0 ? local / c.fadeIn : 1, c.fadeOut > 0 ? (c.dur - local) / c.fadeOut : 1);
  if (fadeK <= 0) return -120;
  db += 20 * Math.log10(Math.max(1e-4, fadeK));
  if (c.env && c.env.length) {
    const e = c.env;
    if (f <= e[0][0]) db += e[0][1];
    else if (f >= e[e.length - 1][0]) db += e[e.length - 1][1];
    else for (let i = 0; i < e.length - 1; i++) if (f >= e[i][0] && f < e[i + 1][0]) { const k = (f - e[i][0]) / (e[i + 1][0] - e[i][0]); db += e[i][1] + (e[i + 1][1] - e[i][1]) * k; break; }
  }
  if (c.duck < 0) {
    const t = f / fps;
    // duck while speaking; a bed lifts back only in pauses ≥ liftGap (eased over 0.15 s in, 0.35 s out)
    let k = 0;
    for (const [a, b] of plan.speech) {
      if (t >= a - 0.08 && t <= b + 0.2) { k = 1; break; }
    }
    if (!k && c.kind !== 'spot') {
      // inside a short pause (< liftGap) the bed stays down
      const prev = plan.speech.filter(([, b]) => b < t).pop(), next = plan.speech.find(([a]) => a > t);
      if (prev && next && next[0] - prev[1] < c.liftGap) k = 1;
      else {
        const dPrev = prev ? t - prev[1] - 0.2 : 9, dNext = next ? next[0] - 0.08 - t : 9;
        k = Math.max(0, 1 - Math.min(dPrev / 0.35, dNext / 0.15));
      }
    }
    db += c.duck * k;
  }
  if ((c.kind === 'bed' || c.kind === 'walla') && silences.length) {
    const t = f / fps;
    for (const s of silences) {
      const ts = s / fps;
      if (t >= ts - silenceSec && t < ts) {
        const e = Math.min(1, (t - (ts - silenceSec)) / (2 / fps), (ts - t) / (2 / fps));
        db += 20 * Math.log10(Math.max(1e-4, 1 - e));
      }
    }
  }
  return db;
}

/** One line per cue for the shot list / QA log. */
export const describeSound = (p: SoundPlan) => [
  ...p.report,
  ...p.cues.filter((c) => c.kind !== 'spot').map((c) => `  ${c.kind.padEnd(8)} ${String(c.from).padStart(5)}–${String(c.from + c.dur).padEnd(5)} ${c.slot.padEnd(20)} ${c.rel.toFixed(1)} LU  ${c.why}`),
  `  spots: ${p.cues.filter((c) => c.kind === 'spot').length} (first: ${p.cues.filter((c) => c.kind === 'spot').slice(0, 6).map((c) => `${c.slot}@${c.from}`).join(', ')}…)`,
];
