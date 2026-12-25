/* =====================================================================================================================
   AUFace — the FACS ACTION-UNIT face layer (MASTERY 3/7, 2026-12-17, faces). OPT-IN: nothing calls it unless a scene does.

   Plain words for the owner: a real face is moved by ~20 small muscles. Scientists (Ekman & Friesen's FACS) gave each
   muscle movement a number — AU1 lifts the inner brows, AU12 pulls the lip corners up, AU6 lifts the cheeks and makes the
   eyes "smile". This file lets a scene say WHICH feeling, WHEN — and it works out every muscle, in the order and at the
   speed real faces move (brows first, mouth a little later, the cheeks of a real smile last; feelings come on in about
   half a second and fade slower than they came), with the tiny left/right differences of a living face, plus the small
   eyebrow lift and head nod real speakers make on stressed words. Then it turns the muscles into the storybook rig's
   numbers (FaceParams + FaceX), including the new skin lines and the smooth mouth in Person.tsx.

   Use (pure, deterministic — the same frame always gives the same face):
     const A = makeAUTrack([[-1, 'neutral'], [2.0, 'grief', 0.8], [5.2, 'compassion']], {seed: 'peter', until: 10,
                           emphasis: {words, stress: ['forgiven', 'never']}});
     <ActingPerson … facePost={() => A.faceAt(t)} pitch={basePitch + A.headAt(t).pitch} />
   or through makeFaceLife({ …, au: {cues, emphasis} }) (src/engine/face/FaceLife.ts) — then gaze, blinks, breath and the
   coarticulated mouth from the other face modules all ride on top. Research + every number's source:
   docs/research/MASTERY_2026-12/03_FACES.md; rules for every video: .claude/skills/face-acting/references/FACE_ANATOMY_FACS.md.
   ===================================================================================================================== */
import type {FaceParams, FaceX} from '../../characters/Person';
import {guardHoly} from '../FacePerformance';
import {clamp, rand01, randNorm, envelope, Word} from './faceMath';

/* ------------------------------------------------ the action units ------------------------------------------------ */
/** bilateral AUs (each side moves on its own) and centre AUs. Values 0..1 (FACS intensity A–E ≈ .2 .4 .6 .8 1). */
export const SIDED = ['1', '2', '4', '6', '7', '10', '12', '14', '15'] as const;
export const CENTRE = ['W', 'T', 'S', 'F', '5', '9', '17', '18', '20', '23', '24', '25', '26', '27', '43'] as const;
type Sided = typeof SIDED[number];
type Centre = typeof CENTRE[number];
/** a recipe: `'12': .8` = both sides, `'14R': .6` = one side only (R = screen-right of an unflipped rig, like `br`) */
export type AURecipe = Partial<Record<Sided | `${Sided}L` | `${Sided}R` | Centre, number>>;
export type AUState = Record<string, number>;   // keys AU1L, AU1R, …, AU5, AU9, …

export const CHANNELS: string[] = [...SIDED.flatMap((a) => [`AU${a}L`, `AU${a}R`]), ...CENTRE.map((a) => `AU${a}`)];

/** muscle names (FACS manual; Ekman, Friesen & Hager 2002) — for docs/QA labels */
export const AU_MUSCLE: Record<string, string> = {
  'W': 'NOT a FACS AU — wet, glistening eyes (tears welling); a companion channel so tears ease in/out like the face',
  'T': 'NOT a FACS AU - a tear that rolls (comes after the wet eye, Ultra T11)',
  'S': 'NOT a FACS AU - sweat at the temple (fear, effort, pain; never on holy figures)',
  'F': 'NOT a FACS AU - flush on the cheeks (shame, anger, exertion; slow to come, slower to go)',
  '1': 'inner brow raiser — frontalis, pars medialis', '2': 'outer brow raiser — frontalis, pars lateralis',
  '4': 'brow lowerer — corrugator supercilii, depressor supercilii, procerus', '5': 'upper lid raiser — levator palpebrae superioris',
  '6': 'cheek raiser — orbicularis oculi, pars orbitalis', '7': 'lid tightener — orbicularis oculi, pars palpebralis',
  '9': 'nose wrinkler — levator labii superioris alaeque nasi', '10': 'upper lip raiser — levator labii superioris',
  '12': 'lip corner puller — zygomaticus major', '14': 'dimpler — buccinator', '15': 'lip corner depressor — depressor anguli oris',
  '17': 'chin raiser — mentalis', '18': 'lip pucker — incisivii labii', '20': 'lip stretcher — risorius (+ platysma)',
  '23': 'lip tightener — orbicularis oris', '24': 'lip pressor — orbicularis oris', '25': 'lips part — depressor labii / relaxed mentalis',
  '26': 'jaw drop — masseter relaxed, temporalis/pterygoids', '27': 'mouth stretch — pterygoids, digastric', '43': 'eyes closed / lids drooping — levator relaxed',
};

/* ------------------------------------------------ emotion recipes ------------------------------------------------ */
/** EMFACS prototypes (Ekman & Friesen; Wikipedia FACS table) tuned for the storybook rig, plus the channel's Bible
 *  emotions. Gaze and head are NOT here (GazeEngine / EmotionSpace own them). */
export const AU_RECIPES: Record<string, AURecipe> = {
  neutral: {},
  serene: {12: 0.15, 43: 0.12},                                         // calm, kind face (Christ default)
  warm: {12: 0.4, 6: 0.25},                                             // gentle felt smile
  joy: {6: 0.85, 12: 0.9, 25: 0.35},                                    // Duchenne smile 6+12 (EMFACS happiness)
  radiantJoy: {6: 0.9, 12: 1, 25: 0.6, 26: 0.3, 1: 0.15, 2: 0.1, F: 0.25},
  politeSmile: {12: 0.5},                                               // 12 without 6 — the social smile
  sadness: {1: 0.7, 4: 0.4, 15: 0.6, 17: 0.2, 43: 0.2, W: 0.3},                 // 1+4+15 (EMFACS sadness)
  grief: {1: 0.9, 4: 0.6, 15: 0.8, 17: 0.3, 6: 0.2, 25: 0.35, 26: 0.15, 43: 0.4, W: 0.75, T: 0.7},
  heldBackTears: {1: 0.65, 4: 0.4, 15: 0.4, 17: 0.7, 24: 0.45, 43: 0.3, W: 0.7},         // the chin raiser fighting the crying mouth
  surprise: {1: 0.9, 2: 0.95, 5: 0.85, 25: 0.4, 26: 0.9},                // 1+2+5B+26
  fear: {1: 0.8, 2: 0.5, 4: 0.5, 5: 0.8, 7: 0.3, 20: 0.6, 25: 0.4, 26: 0.7, S: 0.6},   // 1+2+4+5+7+20+26
  anger: {4: 0.85, 5: 0.45, 7: 0.6, 23: 0.6, 24: 0.5, 17: 0.2, F: 0.45},         // 4+5+7+23
  coldAnger: {4: 0.6, 7: 0.5, 24: 0.6, 17: 0.3},
  disgust: {9: 0.9, '10L': 0.9, '10R': 0.4, 15: 0.3, 17: 0.35, 4: 0.6, 7: 0.55, 6: 0.4},        // 9+15+16 / 10
  contempt: {'12R': 0.3, '14R': 0.7, '2L': 0.3, '4R': 0.25, '7R': 0.25, 43: 0.35},                                   // R12A+R14A — ONE side only
  concern: {1: 0.55, 4: 0.3, 15: 0.2, 24: 0.2},
  awe: {1: 0.7, 2: 0.7, 5: 0.35, 25: 0.4, 26: 0.55},
  quietAwe: {1: 0.5, 2: 0.45, 5: 0.2, 25: 0.3, 26: 0.2},
  thinking: {4: 0.35, 7: 0.2, '14L': 0.25, 17: 0.2, 24: 0.15},
  doubt: {'2R': 0.7, '4L': 0.5, '7L': 0.6, '14R': 0.45, 17: 0.25},
  curious: {1: 0.3, 2: 0.35, '2R': 0.15, 12: 0.1},
  resolve: {4: 0.45, 7: 0.35, 24: 0.5, 17: 0.4},
  shame: {1: 0.35, 4: 0.3, 15: 0.4, 17: 0.3, 43: 0.35, F: 0.7},
  compassion: {1: 0.45, 4: 0.18, 12: 0.25, 6: 0.1, 43: 0.1},
  relief: {1: 0.3, 12: 0.35, 43: 0.2, 25: 0.15},
  pain: {4: 0.7, 6: 0.5, 7: 0.6, 9: 0.2, 10: 0.3, 43: 0.3, 20: 0.2, S: 0.45},   // PSPI pain units: 4, 6/7, 9/10, 43
  exhaustion: {43: 0.45, 1: 0.2, 15: 0.25, 25: 0.15, S: 0.4},
  prayer: {43: 0.55, 1: 0.2, 12: 0.08},
  holyZeal: {4: 0.4, 7: 0.25, 24: 0.35, 17: 0.2},                       // righteous anger, reverent form (guard allows `zeal`)
  temptation: {'12L': 0.3, 7: 0.2, 43: 0.15},
  hope: {1: 0.35, 2: 0.2, 12: 0.3, 6: 0.1},
  longing: {1: 0.5, 4: 0.15, 12: 0.1, 43: 0.15, 25: 0.1},
};
/** every other name the project uses (FacePerformance PERF names, EmotionSpace Bible emotions, rig expressions) → a recipe */
export const AU_ALIAS: Record<string, string> = {
  peace: 'serene', peaceful: 'serene', serenePeace: 'serene', gentle: 'warm', smile: 'warm', tender: 'warm', gratitude: 'warm',
  warmJoy: 'joy', recognition: 'joy', forgiveness: 'compassion', forgiving: 'compassion', invitation: 'warm',
  sad: 'sadness', quietSorrow: 'sadness', sorrowfulGaze: 'sadness', bittersweet: 'longing', openGrief: 'grief',
  suppressedGrief: 'heldBackTears', betrayed: 'sadness', betrayal: 'sadness', repentance: 'shame', repentantPrayer: 'prayer',
  ashamed: 'shame', guilty: 'shame', guilt: 'shame', shyEmbarrassed: 'shame', surprised: 'surprise', stunnedSilence: 'surprise',
  wideEyedWonder: 'awe', wonder: 'quietAwe', worship: 'prayer', fearOfGod: 'quietAwe', afraid: 'fear', terror: 'fear', dread: 'fear',
  angry: 'anger', indignant: 'anger', holyAnger: 'holyZeal', righteousAnger: 'holyZeal', steeled: 'resolve', resolute: 'resolve',
  determined: 'resolve', determination: 'resolve', holyAuthority: 'resolve', hardHearted: 'coldAnger', revulsion: 'disgust',
  scorn: 'contempt', smugPride: 'contempt', skeptical: 'doubt', skepticism: 'doubt', skepticalSquint: 'doubt', doubtful: 'doubt',
  puzzled: 'doubt', confusion: 'doubt', reluctantAgreement: 'doubt', pondering: 'thinking', recalling: 'thinking',
  dawningRealization: 'quietAwe', impressed: 'curious', listening: 'curious', worried: 'concern', soberConcern: 'concern',
  anxiousWorry: 'concern', dismay: 'concern', pleading: 'concern', guardedHope: 'hope', dawningHope: 'hope',
  anguish: 'pain', weary: 'exhaustion', tempted: 'temptation', resistingTemptation: 'resolve', temptationResisted: 'resolve',
  humility: 'prayer', solemn: 'serene', repose: 'serene',
};
export const recipeOf = (name: string): AURecipe => AU_RECIPES[name] ?? AU_RECIPES[AU_ALIAS[name] ?? ''] ?? AU_RECIPES.neutral;

/* ------------------------------------------------ timing (research numbers) ------------------------------------------------ */
/** per region: T90 onset / offset (s, time to 90 % of the change), damping ζ, and delay in frames after the cue.
 *  Spontaneous smile onset ≈ 0.55–0.6 s, offset ≈ 0.55–0.65 s (Schmidt et al. 2006); spontaneous brow raise onset ≈ 0.74 s
 *  vs posed 0.49 s (Schmidt et al. 2009); slower onsets/offsets read as more genuine (Krumhuber & Kappas 2005); the
 *  Duchenne cheek raise (AU6) follows the lip corners; brows lead the face (animation practice: Osipa, Lango). ζ < 1 only
 *  on brows and jaw (a 2–3 % overshoot); everything else critically damped — no wobble. */
type Region = {on: number; off: number; zeta: number; delay: number};
export const REGION: Record<string, Region> = {
  brow: {on: 0.5, off: 0.7, zeta: 0.78, delay: 0},
  lid: {on: 0.3, off: 0.45, zeta: 1, delay: 1},
  cheek: {on: 0.62, off: 0.8, zeta: 1, delay: 4},
  nose: {on: 0.4, off: 0.6, zeta: 1, delay: 2},
  mouth: {on: 0.55, off: 0.7, zeta: 1, delay: 2},
  // Ultra T11 companions. A tear needs the eye to fill first (it starts ~0.5 s after the face); a blush reaches its peak
  // seconds after its cause and fades slower still (Shearn et al. 1990: cheek blood flow peaks ~15 s; shortened for a Short)
  tear: {on: 1.1, off: 1.6, zeta: 1, delay: 14},
  skin: {on: 1.4, off: 2.8, zeta: 1, delay: 8},
  jaw: {on: 0.3, off: 0.45, zeta: 0.8, delay: 3},   // +3 f: the fast jaw must still visibly start AFTER the brows
};
const REGION_OF: Record<string, keyof typeof REGION> = {
  'W': 'cheek', 'T': 'tear', 'S': 'skin', 'F': 'skin', '1': 'brow', '2': 'brow', '4': 'brow', '5': 'lid', '7': 'lid', '43': 'lid', '6': 'cheek', '9': 'nose', '10': 'nose',
  '12': 'mouth', '14': 'mouth', '15': 'mouth', '17': 'mouth', '18': 'mouth', '20': 'mouth', '23': 'mouth', '24': 'mouth',
  '25': 'jaw', '26': 'jaw', '27': 'jaw',
};
const auOf = (ch: string) => ch.replace(/^AU/, '').replace(/[LR]$/, '');

/** ω·T90 for a unit step of a 2nd-order system with damping ζ (found once by simulation, deterministic) */
const K90 = new Map<number, number>();
function k90(zeta: number): number {
  const hit = K90.get(zeta); if (hit !== undefined) return hit;
  let y = 0, v = 0, t = 0; const dt = 0.0005;
  while (y < 0.9 && t < 20) { const a = (1 - y) - 2 * zeta * v; v += a * dt; y += v * dt; t += dt; }
  K90.set(zeta, t); return t;
}

/** cue: [time s, emotion name or an explicit AU recipe, intensity 0..1 (default 1), options] */
/** `micro` (s) = a flicker: on, then back to what was. `add` (Ultra T11) = the flicker rides ON TOP of the current face
 *  (a listener's brow flash keeps his smile) instead of replacing it. */
export type AUCue = [number, string | AURecipe, number?, {posed?: boolean; micro?: number; add?: boolean;
  /** opt-in (life engine 2026-12-25), with `micro`: it comes and goes at the normal speed of a felt face, not as a quick flicker */
  slow?: boolean}?];

export type AUPlan = {
  fps?: number; seed?: string | number; holy?: boolean; zeal?: boolean; until?: number;
  /** opt-in (life engine 2026-12-25): the track starts at this second, already settled in its first face (saves work in a late shot) */
  from?: number;
  /** opt-in (life engine 2026-12-25): the only stretches in which this face may open the mouth (their own words). Outside them the
   *  jaw and the lips (AU 10, 25, 26, 27) stay shut, whatever a feeling asks. `[]` = never: a listener. */
  mouthOnly?: [number, number][];
  /** deliberate (posed) faces move faster and symmetric — use for a performed / social face, not a felt one */
  posed?: boolean;
  /** spontaneous left/right difference, fraction of amplitude (default 0.06; holy ×0.3; posed 0) */
  asym?: number;
  /** eyebrow flash + small head nod on stressed words (Flecha-García 2010: brow raises lead pitch accents by ~60 ms;
   *  Krahmer & Swerts 2007; Hadar et al. 1983: rapid head movements mark stress) */
  emphasis?: {words: Word[]; stress?: string[]; minGap?: number; amount?: number; nod?: number};
};

/** the muscles that part the lips or drop the jaw */
const OPENS = new Set(['10', '25', '26', '27']);
const STOP = new Set('a an and are as at be but by for from had has have he her his i if in into is it its me my no not of on or our she so that the their them then there they this to was we were what when which who will with you your'.split(' '));

/** pick the stressed words: the listed ones, else the longest content word of each phrase; never closer than minGap s.
 *  Most pitch accents carry NO brow raise (Flecha-García 2010) — so this is sparse on purpose (≈ one per 1.6–2.5 s). */
export function stressEvents(words: Word[], o: {stress?: string[]; minGap?: number} = {}): {t: number; word: string; strength: number}[] {
  const minGap = o.minGap ?? 1.7;
  const clean = (w: string) => w.toLowerCase().replace(/[^a-z']/g, '');
  const listed = new Set((o.stress ?? []).map(clean));
  const cands: {t: number; word: string; strength: number}[] = [];
  if (listed.size) words.forEach((w) => { if (listed.has(clean(w.word))) cands.push({t: w.start, word: w.word, strength: 1}); });
  else {
    let bestI = -1, best = 0, lastEnd = -9;
    const flush = () => { if (bestI >= 0) cands.push({t: words[bestI].start, word: words[bestI].word, strength: 0.8}); bestI = -1; best = 0; };
    words.forEach((w, i) => {
      if (w.start - lastEnd > 0.3) flush();
      const c = clean(w.word);
      const score = STOP.has(c) ? 0 : (w.end - w.start) * (1 + c.length / 10);
      if (score > best) { best = score; bestI = i; }
      lastEnd = w.end;
      if (/[.?!;:,]$/.test(w.word)) flush();
    });
    flush();
  }
  cands.sort((a, b) => a.t - b.t);
  const out: typeof cands = [];
  cands.forEach((c) => { if (!out.length || c.t - out[out.length - 1].t >= minGap) out.push(c); });
  return out;
}

/** build the track (precomputed per frame → pure lookups; same output every render) */
export function makeAUTrack(cues: AUCue[], plan: AUPlan = {}) {
  const fps = plan.fps ?? 30, seed = String(plan.seed ?? 'au'), holy = !!plan.holy;
  const until = plan.until ?? Math.max(10, ...cues.map((c) => c[0] + 4));
  const F0 = plan.from !== undefined ? Math.floor(plan.from * fps) : 0;
  const N = Math.max(2, Math.ceil(until * fps) + 2 - F0);
  const sorted = [...cues].sort((a, b) => a[0] - b[0]);
  const asymAmt = (plan.posed ? 0 : plan.asym ?? 0.06) * (holy ? 0.3 : 1);

  // per-cue AU targets (with spontaneous asymmetry baked into the bilateral channels)
  const targets = sorted.map((c, i) => {
    const r = typeof c[1] === 'string' ? recipeOf(c[1]) : c[1];
    const k = c[2] ?? 1;
    const out: AUState = {};
    CHANNELS.forEach((ch) => (out[ch] = 0));
    Object.entries(r).forEach(([key, v]) => {
      if (v === undefined) return;
      const m = /^(\d+|[WTSF])([LR]?)$/.exec(key); if (!m) return;
      const [, au, sd] = m;
      if ((SIDED as readonly string[]).includes(au)) {
        const a = clamp(asymAmt * randNorm(seed, i, au, 'asym'), -2 * asymAmt, 2 * asymAmt);
        if (sd !== 'R') out[`AU${au}L`] = Math.max(out[`AU${au}L`], v * k * (1 + a));
        if (sd !== 'L') out[`AU${au}R`] = Math.max(out[`AU${au}R`], v * k * (1 - a));
      } else out[`AU${au}`] = Math.max(out[`AU${au}`] ?? 0, v * k);
    });
    return out;
  });
  const targetAt = (ch: string, f: number): number => {
    const t = f / fps;
    let v = 0;
    if (plan.mouthOnly && OPENS.has(auOf(ch)) && !plan.mouthOnly.some(([a, b]) => t >= a && t <= b)) return 0;
    for (let i = 0; i < sorted.length; i++) {
      const c = sorted[i];
      if (c[0] > t) break;
      const micro = c[3]?.micro;
      if (micro !== undefined) { if (t < c[0] + micro) v = c[3]?.add ? Math.max(v, targets[i][ch]) : targets[i][ch]; }   // a micro-expression: on, then back to what was
      else v = targets[i][ch];
    }
    return v;
  };
  const posedK = plan.posed ? 0.6 : 1;
  // which side lags (0–2 frames) — a living face's halves don't start on the same frame
  const lagSide = rand01(seed, 'lagside') < 0.5 ? 'L' : 'R', lagF = holy || plan.posed ? 0 : Math.floor(rand01(seed, 'lag') * 3);
  const microAt = (f: number) => sorted.some((c) => c[3]?.micro !== undefined && !c[3]?.slow && f / fps >= c[0] - 0.05 && f / fps < c[0] + (c[3]!.micro ?? 0) + 0.2);
  const data: Record<string, Float32Array> = {};
  CHANNELS.forEach((ch) => {
    const R = REGION[REGION_OF[auOf(ch)]];
    const delay = R.delay + (ch.endsWith(lagSide) && SIDED.includes(auOf(ch) as Sided) ? lagF : 0);
    const arr = new Float32Array(N);
    let y = targetAt(ch, plan.from !== undefined ? F0 - 1 : -1e6), v = 0;
    const sub = 4, dt = 1 / fps / sub, K = k90(R.zeta);
    for (let i = 0; i < N; i++) {
      const f = i + F0;
      const x = targetAt(ch, f - delay);
      const fast = microAt(f) ? 0.25 : 1;           // micro-expressions: onset ≈ 1/10 s (Yan et al. 2013: < 0.26 s)
      for (let s = 0; s < sub; s++) {
        const T = (x >= y ? R.on : R.off) * posedK * fast;
        const w = K / Math.max(0.03, T);
        const a = w * w * (x - y) - 2 * R.zeta * w * v;
        v += a * dt; y += v * dt;
      }
      arr[i] = clamp(y, -0.05, 1.08);
    }
    data[ch] = arr;
  });

  const em = plan.emphasis ? stressEvents(plan.emphasis.words, plan.emphasis) : [];
  const emAmt = (plan.emphasis?.amount ?? 0.45) * (holy ? 0.65 : 1);
  const nodAmt = (plan.emphasis?.nod ?? 0.07) * (holy ? 0.6 : 1);
  /** eyebrow flash: up in ~0.1 s, peak ~60 ms BEFORE the stressed word, down in ~0.3 s (flash total ≈ 0.2 s + release) */
  const flashAt = (t: number) => em.reduce((acc, e) => {
    const f0 = (e.t - 0.06 - 0.1) * fps;
    return Math.max(acc, e.strength * envelope(t * fps - f0, 0.1 * fps, 0.08 * fps, 0.3 * fps));
  }, 0);
  /** head nod: a small down-and-back dip landing on the word (beat gesture) */
  const nodAt = (t: number) => em.reduce((acc, e) => {
    const u = (t - (e.t - 0.08)) / 0.36;
    return u <= 0 || u >= 1 ? acc : acc + e.strength * Math.sin(Math.PI * u) ** 2;
  }, 0);

  const sample = (arr: Float32Array, t: number) => {
    const x = clamp(t * fps - F0, 0, N - 1), i = Math.floor(x), k = x - i;
    return i >= N - 1 ? arr[N - 1] : arr[i] * (1 - k) + arr[i + 1] * k;
  };
  const at = (t: number): AUState => {
    const s: AUState = {};
    CHANNELS.forEach((ch) => (s[ch] = sample(data[ch], t)));
    const fl = flashAt(t) * emAmt;
    if (fl > 0) { s.AU1L += fl * 0.8; s.AU1R += fl * 0.8; s.AU2L += fl; s.AU2R += fl; }
    return s;
  };
  const faceAt = (t: number): FaceParams => auToFace(at(t), {holy, zeal: plan.zeal});
  const headAt = (t: number) => ({pitch: nodAt(t) * nodAmt});
  /** Ultra T11: tears, sweat and flush on the SAME clock as the muscles (pass to the rig as `fxAdd`). Reverence: a holy
   *  face may weep quietly (John 11:35) but never sweats from fear or flushes. */
  const fxAt = (t: number) => {
    const w = clamp(sample(data.AUW, t)), tr = clamp(sample(data.AUT, t)), sw = clamp(sample(data.AUS, t)), fl = clamp(sample(data.AUF, t));
    return holy ? {tears: Math.min(tr, 0.5), glisten: 0.4 * Math.min(w, 0.7), sweat: 0, flush: 0} : {tears: tr, glisten: 0.5 * w, sweat: sw, flush: fl};   // the wet shine INSIDE the eye is FaceX.wet; this is only the line on the lower lid
  };
  return {at, faceAt, headAt, fxAt, stress: em, channels: CHANNELS, fps, N};
}

/* ------------------------------------------------ AUs → the storybook rig ------------------------------------------------ */
/** Turn muscle values into the rig's numbers. Every new FaceX field is set, so Person.tsx uses the MASTERY drawing:
 *  smooth mouth, lid that follows the eye, lid-wipe blinks, grief brow, forehead / glabella / nose lines. */
export function auToFace(s: AUState, o: {holy?: boolean; zeal?: boolean} = {}): FaceParams {
  const g = (k: string) => s[k] ?? 0;
  const avg = (a: string) => (g(`AU${a}L`) + g(`AU${a}R`)) / 2;
  const brow = (sd: 'L' | 'R') => {
    const a1 = g(`AU1${sd}`), a2 = g(`AU2${sd}`), a4 = g(`AU4${sd}`);
    // gains calibrated against the FacePerformance presets (surprise ≈ [-18,-12], grief ≈ [-19, +9], anger ≈ [+10..16, -6])
    const inner = -24 * a1 - 2 * a2 + 15 * a4 * (1 - 0.7 * a1);   // AU1 wins the inner head in grief (AU1+4 → oblique)
    const outer = -18 * a2 + 4 * a4 + 6 * a1 * (1 - a2);          // AU1 alone lets the tail sit low → the sad slant
    const arch = -7 - 9 * a2 + 5 * a4 + 4 * a1 * (1 - a2);        // AU2 arches the brow (surprise)
    return [inner, outer, arch];
  };
  const a1 = avg('1'), a2 = avg('2'), a4 = avg('4'), a15 = avg('15');
  // the SYMMETRIC part of the smile bends the whole mouth; the one-sided rest goes to that corner only (contempt, half smile)
  const a12 = Math.min(g('AU12L'), g('AU12R')), uni14 = Math.abs(g('AU14L') - g('AU14R'));
  const a6 = avg('6');
  const lid0 = clamp(0.12 - 0.12 * g('AU5') + 0.62 * g('AU43') + 0.06 * a4 + 0.1 * a6, 0, 0.88);
  const lidAng = 9 * a4 - 13 * a1 * (1 - 0.6 * a2);
  const pupil = 15 - 8 * g('AU5') + 0.5 * g('AU43');
  const jaw = g('AU26') + g('AU27');
  const m: number[] = [
    // a dropped jaw without a smile narrows the mouth into an oval; AU20 pulls it wide; AU23/24 tighten it
    20 + 3 * a12 + 5 * g('AU20') - 3 * g('AU23') - 1.5 * g('AU24') - 2 * jaw * (1 - a12),   // a dropped jaw narrows the mouth only a little: a relaxed oval, not a whistle
    // the rig has a built-in smile (+5 storybook): a dropped jaw, a raised upper lip or pressed lips cancel it
    4 + 9 * a12 - 16 * a15 - 4 * g('AU17') - 2 * g('AU20') - 6 * avg('10') - 7 * g('AU24') - 5 * g('AU23') - 14 * jaw * (1 - a12) - 5 * uni14,
    3 * g('AU25') + 21 * g('AU26') + 26 * g('AU27') + 3 * Math.max(g('AU10L'), g('AU10R')),   // a strong AU10 parts the lips
    0,
  ];
  const oblique = clamp(1.7 * Math.min(a1, a4));
  const x: FaceX = {
    cornerL: 5 * (g('AU12L') - a12) + 1.5 * a12 + 4.5 * g('AU14L') - 4 * (g('AU15L') - a15),
    cornerR: 5 * (g('AU12R') - a12) + 1.5 * a12 + 4.5 * g('AU14R') - 4 * (g('AU15R') - a15),
    press: clamp(g('AU24') + 0.3 * g('AU23')), chin: clamp(g('AU17')), funnel: clamp(g('AU18')), stretch: clamp(g('AU20')),
    nasolabial: clamp(0.9 * avg('10') + 0.5 * g('AU9') + 0.25 * a12),
    cheekL: clamp(g('AU6L')), cheekR: clamp(g('AU6R')), squintL: clamp(g('AU7L')), squintR: clamp(g('AU7R')),
    knit: clamp(Math.max(g('AU4L'), g('AU4R'))),
    wet: clamp(g('AUW')),
    smooth: 1, gazeLid: 1, lidWipe: 1,
    oblique,
    foreheadH: clamp(1.35 * Math.min(a1, a2) - 0.08),
    foreheadC: clamp(1.3 * Math.max(0, a1 - 0.8 * a2) + 0.4 * oblique - 0.1),
    glabella: clamp(1.15 * a4 - 0.12),
    noseWrinkle: clamp(1.2 * g('AU9') - 0.1),
    upperLip: clamp(Math.max(g('AU10L'), g('AU10R'))),
    upperLipSide: clamp((g('AU10R') - g('AU10L')) / Math.max(0.05, g('AU10R') + g('AU10L')), -1, 1),
    lidRaise: clamp(1.5 * g('AU5') - 0.35),
    teeth: clamp(0.7 * Math.max(g('AU10L'), g('AU10R')) + 0.6 * Math.max(0, a12 - 0.5) + 0.5 * g('AU20')),
  };
  let face: FaceParams = {bl: brow('L'), br: brow('R'), lid: [lid0, lidAng, 0], pupil, m, x};
  if (o.holy) face = guardHolyAU(face, !!o.zeal);
  return face;
}

/** REVERENCE GUARD at muscle level: the existing guardHoly (matching brows, no smirk / sneer / laugh) plus caps on the new
 *  marks — no nose wrinkle or upper-lip raise (disgust) on a holy face, a dignified grief brow, soft lines only. */
export function guardHolyAU(face: FaceParams, zeal = false): FaceParams {
  const g = guardHoly(face, face.x ?? {}, zeal);
  const x: FaceX = {
    ...g.x,
    oblique: Math.min(g.x.oblique ?? 0, 0.35), foreheadH: Math.min(g.x.foreheadH ?? 0, 0.4), foreheadC: Math.min(g.x.foreheadC ?? 0, 0.25),
    glabella: Math.min(g.x.glabella ?? 0, zeal ? 0.6 : 0.35), noseWrinkle: 0, upperLip: 0, upperLipSide: 0, teeth: Math.min(g.x.teeth ?? 0, 0.35),
    lidRaise: Math.min(g.x.lidRaise ?? 0, 0.4),
    press: Math.min(g.x.press ?? 0, 0.6), chin: Math.min(g.x.chin ?? 0, 0.5),
  };
  return {...g.face, x};
}

/** turn the MASTERY drawing on for ANY face (e.g. a FacePerformance face) without the AU layer: smooth mouth, lid that
 *  follows the eye, lid-wipe blinks. Use inside facePost: facePost={(f) => masteryRender(f)} */
export function masteryRender(f: FaceParams): FaceParams {
  return {...f, x: {...(f.x ?? {}), smooth: 1, gazeLid: 1, lidWipe: 1}};
}
