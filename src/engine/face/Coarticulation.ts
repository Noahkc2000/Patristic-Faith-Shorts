/* =====================================================================================================================
   Coarticulation — lip sync that moves like a real mouth, not a flip-book (2026-12-18, face upgrade track T2). OPT-IN.

   THE PROBLEM IT FIXES: the rig's `viseme` prop SWAPS mouth drawings instantly on every Rhubarb cue. Real mouths don't: the
   shape of each sound is coloured by the sounds around it (COARTICULATION), the lips start rounding for an "oo" before it
   is heard, an M/B/P must CLOSE fully (the most visible lip-sync error when it doesn't — animation-physics 02 Part D), very
   short shapes blur into their neighbours instead of flickering, and the jaw opens wider on loud syllables.

   TWO WAYS TO USE IT
   1. DISCRETE (works with today's rig, zero risk): `refineCues(cues)` → a cleaned Rhubarb list — shapes shifted 1.5 frames
      EARLY (mouth anticipates the sound), flickers shorter than 2 frames merged, every A (M/B/P) held ≥ 2 frames, and the
      in-betweens Rhubarb's own docs ask for inserted (A/B→D via C, C/D→F via E). Then `visemeAt(t)` → the `viseme` prop.
   2. CONTINUOUS (smoother; draws through the FACS mouth): `mouthAt(t)` → jaw / spread / round / press / tuck curves from a
      Cohen–Massaro style DOMINANCE blend (each sound pulls the mouth toward its target with an exponential reach; rounding
      reaches far ahead, the jaw only a little; M/B/P "resist" — they always close, Cosi's resistance fix). Then
      `applyMouth(face, m)` writes it into FaceParams (open, width) + FaceX (funnel, press) — do NOT pass `viseme` then.
      The emotion's mouth corners stay, so a warm character can smile while talking.

   NUMBERS: anticipation 1.5 f (50 ms) for the discrete path; dominance reach (time constants) jaw 45 ms, spread 60 ms,
   ROUND 110 ms ahead / 70 ms after (lip rounding is anticipated early), press 30 ms; minimum hold 2 f; A closure ≥ 2 f.
   Sources: Rhubarb docs (github.com/DanielSWolf/rhubarb-lip-sync), Cohen & Massaro 1993, JALI (Edwards et al. 2016:
   jaw and lips as two separate controls). Doc §2.4.

   USE (continuous):
     const M = makeMouthTrack(mouthJson.mouthCues, {speaking: [[T.quoteStart, T.quoteEnd]], loud: (t) => rms(t)});
     <CharacterRig … facePost={(f) => applyMouth(f, M.mouthAt(t))} />        // no `viseme` prop
   USE (discrete):  <CharacterRig … viseme={M.visemeAt(t)} />
   ===================================================================================================================== */
import type {FaceParams} from '../../characters/Person';
import {clamp} from './faceMath';
import type {MouthCue} from './faceMath';

export type MouthParams = {
  /** jaw opening 0..1 */ jaw: number;
  /** lip spread −1 (pursed) … +1 (wide) */ spread: number;
  /** lip rounding / funnel 0..1 (OO, W, O) */ round: number;
  /** lips pressed together 0..1 (M, B, P) */ press: number;
  /** lower lip tucked under the upper teeth 0..1 (F, V) */ tuck: number;
  /** upper teeth showing 0..1 (B "clenched", C, D) — for a future rig patch */ teeth: number;
};
const P = (jaw: number, spread: number, round: number, press: number, tuck: number, teeth: number): MouthParams => ({jaw, spread, round, press, tuck, teeth});
/** target shape of each Rhubarb viseme (Rhubarb's own descriptions, as continuous controls) */
export const VISEME_TARGET: Record<string, MouthParams> = {
  X: P(0, 0, 0, 0, 0, 0),          // idle, lips relaxed and closed
  A: P(0, 0, 0, 0.85, 0, 0),       // M B P — lips pressed
  B: P(0.16, 0.3, 0, 0, 0, 0.6),   // K S T, EE — slightly open, teeth together
  C: P(0.48, 0.18, 0, 0, 0, 0.5),  // EH, AE — open
  D: P(0.92, 0.12, 0, 0, 0, 0.4),  // AA — wide open
  E: P(0.36, -0.2, 0.45, 0, 0, 0), // AO, ER — slightly rounded
  F: P(0.16, -0.6, 0.95, 0, 0, 0), // UW OW W — puckered
  G: P(0.12, 0.1, 0, 0.15, 1, 0.8),// F V — lower lip under the upper teeth
  H: P(0.6, 0.1, 0, 0, 0, 0.4),    // long L — open between C and D
};
type Key = keyof MouthParams;
const KEYS: Key[] = ['jaw', 'spread', 'round', 'press', 'tuck', 'teeth'];
/** dominance reach (seconds) before / after a segment, per control */
const REACH: Record<Key, [number, number]> = {jaw: [0.045, 0.045], spread: [0.06, 0.06], round: [0.11, 0.07], press: [0.03, 0.03], tuck: [0.04, 0.04], teeth: [0.05, 0.05]};
/** how strongly each viseme holds each control (Cohen–Massaro α). M/B/P and F/V dominate the lips; open vowels the jaw. */
const ALPHA = (v: string, k: Key): number => {
  if (v === 'A') return k === 'press' || k === 'jaw' ? 6 : 1.5;
  if (v === 'G') return k === 'tuck' ? 5 : k === 'jaw' ? 2 : 1;
  if (v === 'F' || v === 'E') return k === 'round' ? 3 : 1;
  if (v === 'D' || v === 'C' || v === 'H') return k === 'jaw' ? 2 : 1;
  if (v === 'X') return 0.6;
  return 1;
};

export type MouthOpts = {
  fps?: number;
  /** windows where THIS character speaks (their own quoted words); outside → closed and relaxed. Omit = always. */
  speaking?: [number, number][];
  /** loudness 0..1 at time t (voice RMS) → jaw scales 0.65…1.25 (loud syllables open wider) */
  loud?: (t: number) => number;
  /** discrete-path anticipation in frames (default 1.5) */
  anticipation?: number;
  /** minimum frames any shape is shown (default 2) */
  minHold?: number;
  /** overall jaw amplitude (0.8 = a restrained, dignified speaker such as Christ; 1.1 = an excited one) */
  amount?: number;
};

const inSpeech = (t: number, w?: [number, number][]) => !w || w.some(([a, b]) => t >= a - 0.08 && t <= b + 0.08);

/** Clean a Rhubarb cue list for the discrete `viseme` prop (see the header). Pure. */
export function refineCues(cues: MouthCue[], o: MouthOpts = {}): MouthCue[] {
  const fps = o.fps ?? 30, ant = (o.anticipation ?? 1.5) / fps, minH = (o.minHold ?? 2) / fps;
  let c = cues.map((q) => ({start: Math.max(0, q.start - ant), end: Math.max(0, q.end - ant), value: q.value})).filter((q) => q.end > q.start);
  // 1. A (M/B/P) closures at least 2 frames: grow into the neighbours symmetrically
  c = c.map((q, i) => {
    if (q.value !== 'A' || q.end - q.start >= minH) return q;
    const need = (minH - (q.end - q.start)) / 2;
    return {...q, start: Math.max(i > 0 ? c[i - 1].start + 1 / fps : 0, q.start - need), end: q.end + need};
  });
  for (let i = 1; i < c.length; i++) if (c[i].start < c[i - 1].end) {
    if (c[i].value === 'A') c[i - 1] = {...c[i - 1], end: c[i].start}; else c[i] = {...c[i], start: c[i - 1].end};
  }
  c = c.filter((q) => q.end - q.start > 1e-4);
  // 2. merge flickers (< minHold) that are not closures into the longer neighbour
  const out: MouthCue[] = [];
  for (let i = 0; i < c.length; i++) {
    const q = c[i];
    if (q.value !== 'A' && q.end - q.start < minH && out.length) { out[out.length - 1] = {...out[out.length - 1], end: q.end}; continue; }
    if (out.length && out[out.length - 1].value === q.value) { out[out.length - 1] = {...out[out.length - 1], end: q.end}; continue; }
    out.push({...q});
  }
  // 3. Rhubarb's in-betweens: A/B → D passes C; C/D → F passes E — two frames of the tween at the start of the target,
  //    only when the target is long enough to keep ≥ 3 frames of its own (a 1-frame tween would itself be a flicker)
  const tw: MouthCue[] = [];
  out.forEach((q, i) => {
    const prev = out[i - 1]?.value;
    const tween = (q.value === 'D' && (prev === 'A' || prev === 'B')) ? 'C' : (q.value === 'F' && (prev === 'C' || prev === 'D')) ? 'E' : null;
    if (tween && q.end - q.start >= 5 / fps) { tw.push({start: q.start, end: q.start + 2 / fps, value: tween}); tw.push({...q, start: q.start + 2 / fps}); }
    else tw.push(q);
  });
  return tw;
}

/** Problems a QA pass should flag in a raw or refined cue list. */
export function auditVisemes(cues: MouthCue[], fps = 30): {flickers: number; shortClosures: number; longOpenPauses: number; notes: string[]} {
  let flickers = 0, shortClosures = 0, longOpenPauses = 0;
  const notes: string[] = [];
  for (const q of cues) {
    const fr = (q.end - q.start) * fps;
    if (q.value === 'A' && fr < 2) { shortClosures++; if (notes.length < 8) notes.push(`M/B/P closure only ${fr.toFixed(1)} f at ${q.start.toFixed(2)} s`); }
    else if (q.value !== 'X' && fr < 1.5) flickers++;
    if (['C', 'D', 'H'].includes(q.value) && fr > 0.6 * fps) { longOpenPauses++; if (notes.length < 8) notes.push(`open "${q.value}" held ${(fr / fps).toFixed(2)} s at ${q.start.toFixed(2)} s (a held vowel or a pause left open?)`); }
  }
  return {flickers, shortClosures, longOpenPauses, notes};
}

export function makeMouthTrack(cues: MouthCue[], o: MouthOpts = {}) {
  const refined = refineCues(cues, o);
  const amount = o.amount ?? 1;
  const visemeAt = (t: number): string => {
    if (!inSpeech(t, o.speaking)) return 'X';
    for (const q of refined) if (t >= q.start && t < q.end) return q.value;
    return 'X';
  };
  /** continuous mouth: dominance-weighted blend of the targets of the cues around t */
  const mouthAt = (t: number): MouthParams => {
    if (!inSpeech(t, o.speaking)) return VISEME_TARGET.X;
    const out = {...VISEME_TARGET.X};
    for (const k of KEYS) {
      let num = 0, den = 0;
      for (const q of cues) {
        if (q.end < t - 0.4 || q.start > t + 0.4) continue;
        const [ra, rc] = REACH[k];
        const d = t < q.start ? (q.start - t) / ra : t > q.end ? (t - q.end) / rc : 0;
        const D = ALPHA(q.value, k) * Math.exp(-d);
        num += D * (VISEME_TARGET[q.value] ?? VISEME_TARGET.B)[k]; den += D;
      }
      out[k] = den > 0 ? num / den : 0;
    }
    const L = o.loud ? clamp(o.loud(t)) : 0.5;
    out.jaw = clamp(out.jaw * (0.65 + 1.2 * L) * amount, 0, 1);
    // resistance (Cosi): inside an M/B/P the lips CLOSE whatever the neighbours want (applied last, after loudness)
    const cur = cues.find((q) => t >= q.start && t < q.end);
    if (cur?.value === 'A') { out.jaw = Math.min(out.jaw, 0.03); out.press = Math.max(out.press, 0.7); }
    if (cur?.value === 'G') out.tuck = Math.max(out.tuck, 0.8);
    return out;
  };
  return {refined, visemeAt, mouthAt, audit: auditVisemes(cues, o.fps ?? 30), auditRefined: auditVisemes(refined, o.fps ?? 30)};
}

/**
 * Write a mouth into a rig face (for `facePost`). Keeps the emotion's corners/curve (a smile can talk), sets the opening and
 * width, and the FACS funnel / press. Uses the FaceX mouth path (rig `mouthX`), so do NOT also pass `viseme`.
 * `weight` 0..1 fades the speech in/out (e.g. 0 while the character is silent).
 */
/** `o.teeth` (opt-in, MASTERY 3/7): also write the upper-teeth amount into FaceX.teeth for the smooth mouth (FaceX.smooth). */
export function applyMouth(face: FaceParams, m: MouthParams, weight = 1, o: {teeth?: boolean} = {}): FaceParams {
  const w = clamp(weight);
  if (w <= 0) return face;
  const x = {...(face.x ?? {})};
  const [w0, curve, open0, side] = face.m;
  const width = w0 * (1 + 0.18 * m.spread - 0.32 * m.round);
  // jaw 0..1 → rig "open" 0..19 (≈ the rig's viseme D height); M/B/P and F/V keep it shut
  const open = open0 * (1 - w) + m.jaw * 19 * (1 - 0.9 * m.press) * (1 - 0.6 * m.tuck) * w;
  x.funnel = Math.max(x.funnel ?? 0, m.round * 0.9 * w);
  x.press = Math.max((x.press ?? 0) * (1 - w * m.jaw), (m.press * 0.9 + m.tuck * 0.35) * w);
  if (o.teeth) x.teeth = Math.max((x.teeth ?? 0) * (1 - w), m.teeth * w);
  // a big smile curve (> 8) with an open jaw draws the open smile (teeth); otherwise keep the curve modest while talking so
  // the rig draws the round talking mouth, not a grin
  const c = curve > 8 ? curve : Math.min(curve, 4);
  return {...face, m: [face.m[0] + (width - face.m[0]) * w, curve + (c - curve) * w, open, side], x};
}
