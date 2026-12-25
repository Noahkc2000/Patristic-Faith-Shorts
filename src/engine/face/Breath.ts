/* =====================================================================================================================
   Breath — breathing that belongs to the moment: slow at peace, quick and shallow in fear, a catch in grief, and — the thing
   viewers feel without noticing — a short INHALE right before a character speaks (2026-12-18, face upgrade track T2). OPT-IN.

   WHAT REAL BREATHING DOES (doc §2.5)
   • QUIET breathing ≈ 12–16 breaths / min, inhale shorter than exhale (≈ 1 : 1.5–2); the exhale starts fast (passive recoil)
     and slows. Arousal speeds it and makes it shallower (fear 30–40 / min); sorrow is slow and deep with "catches".
   • SPEECH breathing: talk happens on the EXHALE; the inhale is quick and takes only ~9–19 % of the breath cycle (Loudon et al.
     1988, via Frontiers fpsyg 2017.00708); longer phrases tend to get a deeper breath (a modest effect — Winkworth 1994/95;
     Torreira, Bögels & Levinson). The lips part a few frames BEFORE the first word (the inhale), then the first sound comes.
   • SIGH (relief, resignation): a deeper-than-usual inhale, then a long exhale through the mouth (1–1.5 s).
   • GASP (shock, startle): a sharp inhale in 3–5 frames, then held high.
   • HOLD (suspense, awe, the moment before a miracle): the chest freezes.

   OUTPUT per frame: `fill` (lungs 0 empty … 1 full, > 1 for a sigh), `chest` rise in rig units (for a torso transform or the
   proposed `life.breathValue` patch), `head` rise (the shoulders carry the head up ~1 unit), `mouth` (rig "open" units to ADD
   while inhaling before speech / sighing), `nostril` flare 0..1, and the phase.

   USE:
     const Br = makeBreathTrack({seed: 'peter', modes: [[-1, 'calm'], [T.storm, 'fear']], phrases: phrasesOf(peterWords),
       sighs: [T.relief], gasps: [T.shock], holds: [[T.miracle - 0.4, T.miracle + 0.8]]});
     const b = Br.at(t);
     <CharacterRig … breathe={false} headAdd={[0, -b.head]} facePost={(f) => ({...f, m: [f.m[0], f.m[1], f.m[2] + b.mouth, f.m[3]]})} />
     (and translate the whole figure by −b.chest × 0.3 × scale for a visible shoulder lift until the torso patch lands)
   ===================================================================================================================== */
import {clamp, easeInOutSine, easeOutCubic, lerp, randLogNormal, rand01, smoothstep} from './faceMath';

export type BreathMode = 'calm' | 'peace' | 'talk' | 'effort' | 'fear' | 'grief' | 'tired' | 'awe' | 'anger';
/** breaths per minute, depth 0..1, inhale share of the cycle, catch (sob hitches) 0..1 */
export const BREATH_PROFILE: Record<BreathMode, {bpm: number; depth: number; inShare: number; catch: number}> = {
  calm:   {bpm: 14, depth: 0.45, inShare: 0.4, catch: 0},
  peace:  {bpm: 10, depth: 0.5, inShare: 0.42, catch: 0},
  talk:   {bpm: 14, depth: 0.45, inShare: 0.4, catch: 0},
  effort: {bpm: 24, depth: 0.8, inShare: 0.4, catch: 0},
  fear:   {bpm: 34, depth: 0.3, inShare: 0.45, catch: 0},
  grief:  {bpm: 11, depth: 0.7, inShare: 0.35, catch: 0.8},
  tired:  {bpm: 12, depth: 0.85, inShare: 0.4, catch: 0},
  awe:    {bpm: 8, depth: 0.75, inShare: 0.45, catch: 0},
  anger:  {bpm: 22, depth: 0.7, inShare: 0.38, catch: 0},
};

export type BreathPlan = {
  seed: string | number;
  fps?: number;
  modes?: [number, BreathMode][];
  /** this character's own phrases (faceMath.phrasesOf(words)) → speech breathing */
  phrases?: {start: number; end: number}[];
  sighs?: number[];
  gasps?: number[];
  holds?: [number, number][];
  /** multiply chest amplitude (holy figures 0.8: dignified) */
  amount?: number;
  /** opt-in (life engine 2026-12-25): multiply the quiet-breathing RATE (this person's own tempo; default 1) */
  rateScale?: number;
  /** opt-in (life engine 2026-12-25): multiply how deep the breath is, chest drawing included (an elder 0.75; default 1) */
  depth?: number;
  until?: number;
};
export type BreathFrame = {fill: number; chest: number; head: number; mouth: number; nostril: number; phase: 'in' | 'out' | 'hold' | 'speech'};

const modeAt = (m: [number, BreathMode][] | undefined, t: number): BreathMode => { let r: BreathMode = 'calm'; for (const [s, k] of m ?? []) if (s <= t) r = k; return r; };

export function makeBreathTrack(plan: BreathPlan) {
  const seed = String(plan.seed), until = plan.until ?? 180, amount = plan.amount ?? 1, rateK = plan.rateScale ?? 1, depthK = plan.depth ?? 1;
  // 1. quiet-breathing cycle starts (irregular: each cycle ±12 %)
  const cyc: {t: number; len: number; mode: BreathMode}[] = [];
  let t0 = -rand01(seed, 'ph') * 4, i = 0;
  while (t0 < until && i < 4000) {
    const m = modeAt(plan.modes, Math.max(0, t0)), P = BREATH_PROFILE[m];
    const len = randLogNormal(60 / (P.bpm * rateK), 0.12, seed, 'cy', i++);
    cyc.push({t: t0, len, mode: m}); t0 += len;
  }
  // 2. speech inhales: [inhale start, phrase start, phrase end, depth]
  const sp = (plan.phrases ?? []).map((p, k) => {
    const L = p.end - p.start;
    const dIn = clamp(0.28 + 0.05 * L, 0.3, 0.6) * (0.9 + 0.2 * rand01(seed, 'si', k));
    return {a: p.start - 0.05 - dIn, b: p.start - 0.05, c: p.start, e: p.end, depth: clamp(0.55 + 0.12 * L, 0.55, 1) * depthK};
  });
  const quiet = (t: number) => {
    let c = cyc[0];
    for (const q of cyc) { if (q.t <= t) c = q; else break; }
    const P = BREATH_PROFILE[c.mode];
    const u = (t - c.t) / c.len;
    let f = u < P.inShare ? easeInOutSine(u / P.inShare) : 1 - easeOutCubic((u - P.inShare) / (1 - P.inShare));
    if (P.catch > 0 && u < P.inShare) f -= P.catch * 0.12 * Math.max(0, Math.sin((u / P.inShare) * Math.PI * 3)) * (u / P.inShare);   // sob hitches
    return {f: f * P.depth * depthK, inhaling: u < P.inShare};
  };
  const at = (t: number): BreathFrame => {
    let fill: number, phase: BreathFrame['phase'], mouth = 0;
    const q = quiet(t);
    fill = q.f; phase = q.inhaling ? 'in' : 'out';
    // speech: inhale before each phrase, slow deflation through it, settle back to quiet after
    for (const s of sp) {
      if (t < s.a - 0.3 || t > s.e + 0.8) continue;
      let f: number, w: number;
      if (t < s.a) { w = smoothstep((t - (s.a - 0.3)) / 0.3); f = lerp(q.f, 0.15, w); }
      else if (t < s.b) { w = 1; f = lerp(0.15, s.depth, easeInOutSine((t - s.a) / (s.b - s.a))); mouth = 2.2 * Math.sin(Math.PI * clamp((t - s.a) / (s.c - s.a + 0.04))); phase = 'in'; }
      else if (t < s.e) { w = 1; f = lerp(s.depth, 0.18, easeInOutSine((t - s.b) / (s.e - s.b))); phase = 'speech'; }
      else { w = 1 - smoothstep((t - s.e) / 0.8); f = lerp(q.f, 0.18, w); }
      fill = lerp(fill, f, w);
    }
    // sighs and gasps
    for (const s of plan.sighs ?? []) {
      const d = t - s;
      if (d < 0 || d > 2.2) continue;
      const inh = d < 0.6 ? easeInOutSine(d / 0.6) : 1 - easeOutCubic((d - 0.6) / 1.4);
      fill = Math.max(fill, 1.15 * inh); mouth = Math.max(mouth, d > 0.6 ? 3.5 * (1 - easeOutCubic((d - 0.6) / 1.4)) : 1.2 * inh);
      phase = d < 0.6 ? 'in' : 'out';
    }
    for (const g of plan.gasps ?? []) {
      const d = t - g;
      if (d < 0 || d > 1.6) continue;
      const inh = d < 0.13 ? easeOutCubic(d / 0.13) : 1 - easeInOutSine(clamp((d - 0.9) / 0.7));
      fill = Math.max(fill, inh); mouth = Math.max(mouth, d < 0.3 ? 4 * Math.sin(Math.PI * d / 0.3) : 0);
      if (d < 0.13) phase = 'in';
    }
    // holds: freeze at the value it had when the hold started
    for (const [a, b] of plan.holds ?? []) if (t >= a && t <= b) { const h = at(a - 1e-3); return {...h, phase: 'hold', mouth: 0}; }
    const chest = fill * 3.2 * amount;
    return {fill, chest, head: chest * 0.35, mouth, nostril: phase === 'in' ? clamp(fill) * 0.4 : 0, phase};
  };
  return {at};
}
