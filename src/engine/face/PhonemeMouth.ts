/* =====================================================================================================================
   PhonemeMouth — a mouth that lands on the SOUNDS of the voice, frame by frame (stage 3, 2026-12-25). OPT-IN.

   WHY: measured on the finished videos (tools/qa_mouth.py). The three newest (Daniel, Cana, Furnace) open the mouth "in the
   middle of each caption word": it ran 1 to 4.5 frames late, did not follow the sounds (fit 0.0 to 0.5), showed 8 to 17
   one-frame shapes a line, and started up to 15 frames BEFORE the first sound where a caption word was too long. The older
   Rhubarb cue files were within about 1 frame but swap whole drawings.

   WHAT IT PLAYS: `src/data/<name>_phones.json`, made by `python tools/mouth_track.py <voice> <words.json> --out ...`:
   every sound (phoneme) with its start and end in the recording, and the loudness every 20 ms.

   HOW (numbers and sources: docs/research/CHARACTERS_2026-12/03_MOUTH_PHYSICS_RESEARCH.md; the table itself is
   src/data/mouth_shapes.json, shared with the check):
     • every sound has a target (jaw, lip spread, rounding, lips shut, lip on teeth). The mouth is a blend of the targets
       around `t`: a sound pulls harder the nearer it is (Cohen and Massaro's dominance), so a shape is COLOURED by its
       neighbours and never swaps.
     • T D N K G L and H do not shape the lips: they take the lips of the vowel beside them (JALI).
     • M B P are protected: the lips are SHUT on them, two frames at least, whatever the neighbours want. F V: the lower
       lip goes under the teeth. W, OO, OH round the lips, and the rounding starts about 4 frames early.
     • the whole track runs a little EARLY (`lead`): a late mouth is noticed at 45 ms, an early one only at 125 ms.
     • the jaw pops open and eases shut. It opens two frames before the first sound of a phrase, never sooner; after the
       last sound it is shut within three frames; in a pause of five frames or more it is shut (a blind reviewer found
       the first version open five frames early, a little open in pauses, and slow to shut).
     • louder and stressed vowels open wider (about a quarter wider for 10 dB); an unstressed "uh" barely opens.
     • a `style`: 'holy' (Christ, His mother, saints, angels) = small and calm, parted lips, never teeth, never a round or
       wide open mouth; 'calm', 'plain', 'strong' (a shout). `holy` on the RIG is enough: `mouthOf` brings any plan down to
       the holy size (review of stage 3: before that, a plan without `holy: true` opened Christ's mouth as wide as a shout).
     • TEETH ARE OFF. F and V are a narrow mouth with the lower lip tucked, S and Z a small mouth. `teeth: true` draws the
       upper teeth on F V S Z (built, and judged "a stark white sliver" by a blind reviewer: ask the owner before using it).
     • no flicker: a one-frame spike of the jaw is flattened.

   USE (a quoted line; the mouth of ONE speaker, on his own words only):
     import phones from '../data/cana_phones.json';
     const STEWARD = makePhonemeMouth(phones as PhoneTrack, {from: T.youHave - 0.1, to: T.now + 0.5});
     <LampRig look={...} says={STEWARD} ... />              // no `viseme`; everyone else gets nothing and stays shut
   In a test clip that plays the line at another moment: {from: 25.9, to: 28.1, at: 1.5} (recording time 25.9 is clip time 1.5).
   ===================================================================================================================== */
import type {FaceParams} from '../../characters/Person';
import shapesJson from '../../data/mouth_shapes.json';

export type PhoneTrack = {
  words: {w: string; s: number; e: number; ph: (string | number)[][]}[];
  loud?: {t0: number; dt: number; v: number[]};
};
export type MouthStyle = 'plain' | 'calm' | 'strong' | 'holy';
export type MouthShape = {
  /** jaw opening 0..1 */ jaw: number;
  /** lips pulled wide 0..1 */ spread: number;
  /** lips rounded forward 0..1 (OO, W, OH) */ round: number;
  /** lips shut and pressed 0..1 (M B P) */ press: number;
  /** lower lip under the upper teeth 0..1 (F V) */ tuck: number;
  /** upper teeth seen 0..1 */ teeth: number;
};
export type MouthFrame = MouthShape & {
  /** true while this is the speaker's own line (a little before the first sound to a little after the last) */
  says: boolean;
  /** the sound heard at this moment ('' = none) */
  sound: string;
  /** 0..1, smooth: 1 inside the line, easing in before the first sound and out after the last (the mouth of someone who is talking) */
  line: number;
};
export type SaysOpts = {
  /** the line, in seconds of the RECORDING (words whose SOUND has its middle inside). Default: the whole track. */
  from?: number; to?: number;
  /** the time in the VIDEO at which recording time `from` is heard. Default = `from` (the video plays the recording from 0). */
  at?: number;
  /** how big this speaker's mouth is (see mouth_shapes.json). Default 'plain'; `holy: true` forces 'holy'. */
  style?: MouthStyle; holy?: boolean;
  /** extra scale of the jaw on top of the style (0.8 quieter, 1.2 bigger) */
  amount?: number;
  /** draw the upper teeth on F V and S Z. OFF by default (our people are never toothy); never on a holy figure. */
  teeth?: boolean;
  fps?: number;
  /** seconds the mouth runs ahead of the sound (default: mouth_shapes.json timing.lead) */
  lead?: number;
};

type Sound = {jaw: number; spread: number; round: number; press?: number; tuck?: number; teeth?: number; lips: number; hold: number; shut?: boolean; to?: string};
const S = shapesJson as unknown as {sounds: Record<string, Sound>; stress: Record<string, number>; timing: Record<string, number>; styles: Record<string, {amount: number; cap: number; spread: number; round: number; teeth: number}>};
const TM = S.timing;
const baseOf = (p: string) => p.replace(/[012]$/, '');
const isVowel = (p: string) => /[012]$/.test(p);
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

type Seg = {s: number; e: number; p: string; jaw: number; spread: number; round: number; press: number; tuck: number; teeth: number; lips: number; hold: number; shut: boolean; vowel: boolean; rounded: boolean};

/** the loudness (0..1 of the voice's own range) at recording time t */
const loudAt = (tr: PhoneTrack, t: number): number => {
  const L = tr.loud;
  if (!L || !L.v.length) return 0.83;
  const i = Math.round((t - L.t0) / L.dt);
  return clamp((L.v[Math.max(0, Math.min(L.v.length - 1, i))] ?? 0) / 99);
};
/** louder = wider: about 1.28 times the jaw for 10 dB (measured on speakers who raise the voice). 0.83 of our scale (6 dB under
 *  the voice's loud end) is the ordinary level = 1. */
const loudJaw = (l: number): number => clamp(Math.pow(1.28, ((l - 1) * 36 + 6) / 10), 0.7, 1.15);

export function makePhonemeMouth(track: PhoneTrack, o: SaysOpts = {}) {
  const fps = o.fps ?? 30, lead = o.lead ?? TM.lead;
  const style = S.styles[o.holy ? 'holy' : o.style ?? 'plain'] ?? S.styles.plain;
  const amount = style.amount * (o.amount ?? 1);
  const teethK = o.teeth && !o.holy && o.style !== 'holy' ? style.teeth : 0;
  const from = o.from ?? -Infinity, to = o.to ?? Infinity;
  // a word belongs to the line when the middle of its SOUND lies inside (a caption word can begin long before its sound:
  // in Cana the caption word "You" starts 0.45 s before the voice, and by caption times the line lost its first word)
  const midOf = (w: PhoneTrack['words'][number]) => (Number(w.ph[0][1]) + Number(w.ph[w.ph.length - 1][2])) / 2;
  const words = track.words.filter((w) => w.ph.length && midOf(w) >= from && midOf(w) <= to);
  const shift = (o.at ?? (Number.isFinite(from) ? from : 0)) - (Number.isFinite(from) ? from : 0) - lead;   // recording time -> video time, run early
  // ---- 1. the sounds as segments in video time
  const segs: Seg[] = [];
  const raw: {p: string; s: number; e: number}[] = [];
  for (const w of words) for (const q of w.ph) raw.push({p: String(q[0]), s: Number(q[1]), e: Number(q[2])});
  raw.forEach((q, i) => {
    const b = baseOf(q.p), d = S.sounds[b];
    if (!d) return;
    const vowel = isVowel(q.p);
    const stress = vowel ? S.stress[q.p.slice(-1)] ?? 1 : 1;
    // a consonant between two vowels is the dip that makes the word's beat: a little smaller than the table, and scaled with
    // the style (blind review 2: the mouth "holds one small shape through runs of sounds" and "never marks word ends")
    const k = vowel ? stress * loudJaw(loudAt(track, (q.s + q.e) / 2)) * amount : (TM.consonant ?? 0.85) * Math.min(1, amount);
    // a STRESSED vowel is the beat of the word: it holds its shape against its neighbours a little harder, so a short one
    // ("come", "that", "you") still reads at phone size
    const strong = vowel && q.p.endsWith('1') ? TM.stressHold ?? 1.25 : 1;
    // a small vowel that carries the STRESS ("good", "until", "me") opens a little more than the same vowel unstressed
    const lift = (j: number) => (vowel && q.p.endsWith('1') ? j * (1 + (TM.stressLift ?? 0.35) * (1 - Math.min(1, j))) : j);
    const mk = (t: Sound, s: number, e: number, jawK = 1): Seg => ({s: s + shift, e: e + shift, p: q.p,
      jaw: Math.min(style.cap, lift(t.jaw) * k * jawK), spread: t.spread * style.spread, round: t.round * style.round, press: t.press ?? 0, tuck: t.tuck ?? 0,
      teeth: (t.teeth ?? (vowel ? 0.35 : 0)) * teethK, lips: t.lips * strong, hold: t.hold * strong, shut: !!t.shut, vowel, rounded: t.round >= 0.5});
    if (b === 'HH') {
      // H has no mouth of its own: it is breathed through the mouth of the vowel that follows
      const nx = raw[i + 1], nd = nx && S.sounds[baseOf(nx.p)];
      if (nd && isVowel(nx.p)) { segs.push({...mk(nd, q.s, q.e, 0.75), lips: 0.5, hold: 0.6, teeth: 0}); return; }
    }
    if (d.to && S.sounds[d.to]) {
      // a two-part vowel: the first 60 % is the sound itself, the last 40 % glides to its second shape
      const cut = q.s + (q.e - q.s) * 0.6, t2 = S.sounds[d.to];
      segs.push(mk(d, q.s, cut));
      segs.push({...mk({...t2, jaw: Math.max(t2.jaw, d.jaw * 0.45)}, cut, q.e), hold: 1});
      return;
    }
    segs.push(mk(d, q.s, q.e));
  });
  // the end of a phrase is where the VOICE ends: the aligner often draws the last sound (an L, an N, a vowel) out into the
  // silence, and the mouth then hangs open for two frames with nothing to hear. At most `quietTrim` is taken off.
  segs.forEach((g, i) => {
    const nx = segs[i + 1], L = track.loud;
    if (!L || !L.v.length || (nx && nx.s - g.e <= TM.pauseHold)) return;
    const lim = Math.max(g.s + 0.04, g.e - (TM.quietTrim ?? 0.067));
    let e = g.e;
    while (e - L.dt >= lim && loudAt(track, e - shift - L.dt) < 0.06) e -= L.dt;
    g.e = e;
  });
  const t0 = segs.length ? segs[0].s : 0, t1 = segs.length ? segs[segs.length - 1].e : 0;
  // the lips part a moment before the first sound of the line, and after a pause that shut them (not before M B P)
  const ready: Seg[] = [];
  segs.forEach((g, i) => {
    const gap = i === 0 ? Infinity : g.s - segs[i - 1].e;
    if (gap >= TM.pauseShut && !g.shut) ready.push({...g, s: g.s - TM.ready, e: g.s, p: '', jaw: Math.min(0.1, g.jaw), spread: 0, round: g.round * 0.5, press: 0, tuck: 0, teeth: 0, lips: 0.4, hold: 0.5, shut: false, vowel: false, rounded: false});
  });
  const all = [...segs, ...ready].sort((a, b) => a.s - b.s);
  // ---- 2. the blend at one moment
  const REST = 0.16;                                                // the pull of the shut, resting mouth
  const reach = (g: Seg, k: 'jaw' | 'lip' | 'round'): [number, number] =>
    k === 'jaw' ? (g.vowel ? [TM.open, TM.close] : [TM.open, TM.open]) : k === 'round' ? (g.rounded ? [TM.roundAhead, TM.roundAfter] : [TM.lipAhead, TM.lipAfter]) : [TM.lipAhead, TM.lipAfter];
  const dom = (g: Seg, t: number, r: [number, number]) => { const d = t < g.s ? (g.s - t) / r[0] : t > g.e ? (t - g.e) / r[1] : 0; return d > 8 ? 0 : Math.exp(-d); };
  const blend = (t: number): MouthShape => {
    let jn = 0, jd = REST, sn = 0, sd = REST, rn = 0, rd = REST, tn = 0, td = REST, pr = 0, tk = 0;
    for (const g of all) {
      if (g.e < t - 1.1 || g.s > t + 1.1) continue;
      const dj = g.hold * dom(g, t, reach(g, 'jaw'));
      jn += dj * g.jaw; jd += dj; tn += dj * g.teeth; td += dj;
      if (g.lips > 0) {
        const dl = g.lips * dom(g, t, reach(g, 'lip')), dr = g.lips * dom(g, t, reach(g, 'round'));
        sn += dl * g.spread; sd += dl; rn += dr * g.round; rd += dr;
      }
      if (g.press > 0) pr = Math.max(pr, g.press * dom(g, t, [0.03, 0.025]));
      if (g.tuck > 0) tk = Math.max(tk, g.tuck * dom(g, t, [TM.tuckAhead ?? 0.02, 0.03]));
    }
    return {jaw: jn / jd, spread: sn / sd, round: rn / rd, press: pr, tuck: tk, teeth: tn / td};
  };
  // the stretches in which the lips MUST be shut (M B P): from a little before the sound to its end, two frames at least.
  // P and B end in a burst with the lips already apart: the last 30 ms (P) or 10 ms (B) are not held shut.
  // `late` = the sound after it is not a vowel ("kept", "lamps"): the lips may stay shut INTO that sound, so a closure that
  // is too short to see is made longer at its END and the vowel before it keeps its frames. Before a vowel ("battle") the
  // lips must be apart at the burst, so the closure is made longer at its START.
  const shutWin: [number, number, boolean][] = segs.map((g, i) => ({g, nx: segs[i + 1]})).filter((q) => q.g.shut).map(({g, nx}) => {
    const b = baseOf(g.p), late = !!nx && !nx.vowel && nx.s - g.e < 0.05 && !nx.shut;
    const rel = late ? 0 : b === 'P' ? 0.03 : b === 'B' ? 0.01 : 0;
    const a = g.s - TM.shutAhead, e = Math.max(g.e - rel, a + TM.shutMin);
    return [a, e, late] as [number, number, boolean];
  });
  const tuckWin: [number, number][] = segs.filter((g) => g.tuck > 0).map((g) => [g.s, g.e] as [number, number]);
  // ---- 3. on the frame grid: protect, and take out one-frame spikes
  const f0 = Math.floor((t0 - 0.6) * fps), f1 = Math.ceil((t1 + 0.8) * fps), n = Math.max(0, f1 - f0 + 1);
  const grid: MouthShape[] = [];
  const locked: boolean[] = [];
  // the PHRASE GATE: before the first sound, after the last and in a pause the jaw is SHUT. It opens over `ready` (two frames)
  // before a phrase and closes over `settle` (under three frames) after it. A gap shorter than `pauseHold` is left alone
  // (the mouth does not close between two words said in one breath); from there the closing deepens up to `pauseShut`.
  const sm0 = (u: number) => { const q = clamp(u); return q * q * (3 - 2 * q); };
  const gaps: {a: number; b: number; depth: number}[] = [];
  segs.forEach((g, i) => {
    if (i === 0) return;
    const a = segs[i - 1].e, L = g.s - a;
    if (L > TM.pauseHold) gaps.push({a, b: g.s, depth: sm0((L - TM.pauseHold) / Math.max(0.01, TM.pauseShut - TM.pauseHold))});
  });
  const gate = (t: number): number => {
    if (t <= t0) return sm0((t - (t0 - TM.ready)) / TM.ready);
    if (t >= t1) return 1 - sm0((t - t1) / TM.settle);
    for (const q of gaps) if (t > q.a && t < q.b) {
      const L = q.b - q.a, cl = Math.min(TM.settle, L * 0.5), op = Math.min(TM.ready, L * 0.4);
      return 1 - q.depth * (1 - Math.max(1 - sm0((t - q.a) / cl), sm0((t - (q.b - op)) / op)));
    }
    return 1;
  };
  for (let i = 0; i < n; i++) {
    if (!segs.length) { grid.push({jaw: 0, spread: 0, round: 0, press: 0, tuck: 0, teeth: 0}); continue; }
    const t = (f0 + i) / fps, b = blend(t), k = gate(t);
    grid.push(k >= 1 ? b : {...b, jaw: b.jaw * k, teeth: b.teeth * k, round: b.round * (0.4 + 0.6 * k)});
  }
  for (const [a, e, late] of shutWin) {
    let ia = Math.ceil(a * fps - 1e-6) - f0, ie = Math.floor(e * fps + 1e-6) - f0;
    if (ie - ia + 1 < 2) { if (ie < ia) ie = ia; if (late) ie = ia + 1; else ia = ie - 1; }   // two frames at least
    for (let i = Math.max(0, ia); i <= Math.min(n - 1, ie); i++) { grid[i] = {...grid[i], jaw: 0, press: Math.max(grid[i].press, 0.95), tuck: 0, teeth: 0, spread: grid[i].spread * 0.5, round: grid[i].round * 0.6}; locked[i] = true; }
  }
  for (const [a, e] of tuckWin) {
    let ia = Math.ceil(a * fps - 1e-6) - f0; const ie = Math.floor(e * fps + 1e-6) - f0;
    if (ie < ia) ia = ie;
    for (let i = Math.max(0, ia); i <= Math.min(n - 1, ie); i++) if (!locked[i]) { grid[i] = {...grid[i], jaw: Math.min(grid[i].jaw, 0.16), tuck: Math.max(grid[i].tuck, 0.9), press: 0}; locked[i] = true; }
  }
  for (let pass = 0; pass < 2; pass++) for (let i = 1; i < n - 1; i++) {
    if (locked[i]) continue;
    const a = grid[i - 1].jaw, b = grid[i].jaw, c = grid[i + 1].jaw;
    // a one-frame spike up or down (not a lip closure) reads as a flicker: bring it to its neighbours
    // (a one-frame opening right beside a lip closure is a syllable, "at" in "come at me": it keeps more of itself)
    const keep = locked[i - 1] || locked[i + 1] ? 0.6 : 0.25;
    if ((b - a > 0.12 && b - c > 0.12) || (a - b > 0.12 && c - b > 0.12 && !locked[i - 1] && !locked[i + 1])) grid[i] = {...grid[i], jaw: (a + c) / 2 + (b - (a + c) / 2) * keep};
  }
  const lineA = t0 - (TM.flagBefore ?? 0.15), lineB = t1 + (TM.flagAfter ?? 0.3);   // the check reads the same two numbers
  const soundAt = (t: number): string => { for (const g of segs) if (t >= g.s && t < g.e) return g.p; return ''; };
  const at = (t: number): MouthFrame => {
    const says = segs.length > 0 && t >= lineA && t <= lineB;
    const x = t * fps - f0;
    const sm = (u: number) => { const q = clamp(u); return q * q * (3 - 2 * q); };
    const line = segs.length ? sm((t - (t0 - 0.2)) / 0.14) * (1 - sm((t - (t1 + 0.12)) / 0.35)) : 0;
    if (!segs.length || x <= 0 || x >= n - 1) return {jaw: 0, spread: 0, round: 0, press: 0, tuck: 0, teeth: 0, says, sound: '', line};
    const i = Math.floor(x + 1e-6), u = x - i;
    const A = grid[i], B = grid[Math.min(n - 1, i + 1)];
    const mix = (k: keyof MouthShape) => (u < 1e-6 ? A[k] : A[k] + (B[k] - A[k]) * u);
    return {jaw: mix('jaw'), spread: mix('spread'), round: mix('round'), press: mix('press'), tuck: mix('tuck'), teeth: mix('teeth'), says, sound: soundAt(t + lead), line};
  };
  /** numbers for a test: how the plan itself looks on the frame grid */
  const audit = () => {
    let spikes = 0, shutOk = 0;
    for (let i = 1; i < n - 1; i++) { const a = grid[i - 1].jaw, b = grid[i].jaw, c = grid[i + 1].jaw; if (!locked[i] && ((b - a > 0.15 && b - c > 0.15) || (a - b > 0.15 && c - b > 0.15))) spikes++; }
    for (const [a, e] of shutWin) { let k = 0; for (let i = 0; i < n; i++) { const t = (f0 + i) / fps; if (t >= a - 1 / fps && t <= e + 1e-6 && grid[i].jaw <= 0.02) k++; } if (k >= 2) shutOk++; }
    const peak = grid.reduce((m, g) => Math.max(m, g.jaw), 0);
    return {sounds: segs.length, shutSounds: shutWin.length, shutTwoFrames: shutOk, spikes, peakJaw: peak, start: t0, end: t1, lead};
  };
  return {at, audit, start: t0, end: t1, window: [lineA, lineB] as [number, number], holy: !!o.holy || o.style === 'holy', style: o.holy ? 'holy' : o.style ?? 'plain', teeth: teethK > 0,
    /** how big this plan was made (mouthOf uses it to bring it down for a holy rig) */ size: {amount, spread: style.spread, round: style.round}};
}
export type PhonemeMouth = ReturnType<typeof makePhonemeMouth>;

const SHUT: MouthFrame = {jaw: 0, spread: 0, round: 0, press: 0, tuck: 0, teeth: 0, says: false, sound: '', line: 0};
/** Several lines of the same speaker in one shot play as ONE mouth: the larger of each part, so nothing jumps where one line's
 *  window ends inside the next one's. `holyRig` = the figure is holy: every plan, also one made without `holy: true` or with a big
 *  `amount`, is brought down to the holy size and loses its teeth. */
export const mouthOf = (says: PhonemeMouth | PhonemeMouth[], t: number, holyRig = false): {m: MouthFrame; holy: boolean; teeth: boolean} => {
  const list = Array.isArray(says) ? says : [says];
  const holy = holyRig || list.some((q) => q.holy), H = S.styles.holy;
  let out = SHUT, act = -1;
  for (const q of list) {
    let m = q.at(t);
    if (holy && q.holy) m = {...m, teeth: 0};
    else if (holy) m = {...m, jaw: Math.min(H.cap, m.jaw * (H.amount / clamp(q.size.amount, H.amount, 1))), teeth: 0,
      spread: m.spread * Math.min(1, H.spread / Math.max(0.01, q.size.spread)), round: m.round * Math.min(1, H.round / Math.max(0.01, q.size.round))};
    if (list.length === 1) { out = m; break; }
    const a = m.jaw + m.press + m.tuck + (m.sound ? 0.01 : 0), big = a > act;
    if (big) act = a;
    out = {jaw: Math.max(out.jaw, m.jaw), spread: Math.max(out.spread, m.spread), round: Math.max(out.round, m.round), press: Math.max(out.press, m.press), tuck: Math.max(out.tuck, m.tuck),
      teeth: Math.max(out.teeth, m.teeth), says: out.says || m.says, sound: big ? m.sound : out.sound, line: Math.max(out.line, m.line)};
  }
  return {m: out, holy, teeth: !holy && list.some((q) => q.teeth)};
};

/**
 * Write the mouth into a rig face (for `facePost`). The feeling's own mouth (a smile, a set jaw) stays as the base and the
 * speech rides on it through ONE continuous drawing (the smooth mouth), so nothing swaps. Do NOT also pass `viseme`.
 * `holy`: no teeth and a smile that stays gentle, also before and after the line and whatever feeling the scene typed (the
 * smooth mouth draws teeth on a big smile and on a stretched mouth, so both are held back here). `teeth`: the line asked for
 * teeth on F V S Z (off by default).
 */
export function applyPhonemeMouth(face: FaceParams, m: MouthShape & {says?: boolean; line?: number}, o: {holy?: boolean; teeth?: boolean} = {}): FaceParams {
  const out = speak(face, m, o);
  if (!o.holy) return out;
  const x = {...out.x, teeth: 0, stretch: 0};
  delete x.teethDrop;
  return {...out, m: [out.m[0], Math.min(out.m[1], HOLY_CURVE), Math.min(out.m[2], HOLY_OPEN), out.m[3]], x};
}
/** the widest smile and the widest opening of a holy mouth that speaks (rig units: teeth show above a curve of 6; 16 = wide open) */
export const HOLY_CURVE = 5.5, HOLY_OPEN = 7.5;
function speak(face: FaceParams, m: MouthShape & {says?: boolean; line?: number}, o: {holy?: boolean; teeth?: boolean}): FaceParams {
  const x = {...(face.x ?? {})};
  const [w0, curve, open0, side] = face.m;
  // ONE drawing for the whole shot (the smooth mouth), also while this person is silent: nothing swaps when the line begins
  x.smooth = 1;
  const talk = clamp((m.jaw + m.press + m.tuck + m.round * 0.5) * 4);            // 0 = the mouth is at rest: the feeling's own mouth
  const own = Math.max(talk, m.line ?? (m.says ? 1 : 0));                         // inside the line the speech owns the mouth
  if (own <= 0) return {...face, x};
  const holy = !!o.holy, showTeeth = !holy && !!o.teeth;
  // a round sound (oo, w, oh) is also NARROWER: without this "You" and "good" were small flat ovals on a wide mouth
  const width = w0 * (1 + 0.2 * m.spread + 0.1 * m.jaw * (1 - m.round)) * (1 - 0.22 * m.round * (1 - m.press));
  // jaw 0..1 -> the rig's "open" (16 = wide open). M B P shut it. F V: a narrow gap with the teeth on the lip. S Z T D: the
  // lips part enough for the teeth to show. OO, W, OH: a small round o needs a little height.
  let open = m.jaw * 16 * (1 - 0.95 * m.press);
  open = Math.max(open * (1 - 0.6 * m.tuck), (showTeeth ? 5.6 : 2.4) * m.tuck);
  if (showTeeth) open = Math.max(open, 4.6 * clamp(m.teeth * 1.2) * (1 - m.press) * clamp(m.jaw * 12));
  open = Math.max(open, 5.2 * m.round * clamp(m.jaw * 6) * (1 - m.press));
  x.funnel = Math.max((x.funnel ?? 0) * (1 - talk), m.round * 0.85);
  x.press = Math.max((x.press ?? 0) * (1 - talk), m.press * 0.9 + m.tuck * 0.3);
  x.teeth = holy ? 0 : showTeeth ? Math.max((x.teeth ?? 0) * (1 - talk), m.teeth * clamp(0.6 + m.jaw * 2), m.tuck) : (x.teeth ?? 0) * (1 - talk);
  // F V: the upper teeth lie on the lower lip. S Z T D CH: the teeth are nearly shut, so they fill most of the small gap.
  if (showTeeth) {
    // F V: a SMALL opening with the lip line thinned, so the upper teeth show on the lower lip. S Z: the teeth nearly together.
    const sz = clamp((m.teeth - 0.36) * 2.5) * (1 - clamp(m.jaw * 2.2));
    const td = Math.max(0.5 * m.tuck, sz > 0.02 ? 0.5 + 0.25 * sz : 0);
    if (td > 0.01) x.teethDrop = td;
  }
  // the rig's closed mouth is a small smile (a U). A mouth that TALKS on that U opens as a bowl, which reads as a grin on
  // every sound: so the corners come level while the jaw works (as the AU face does), and an open vowel is an oval. A person
  // who really smiles (curve above 8) keeps the smile and talks through it. A holy face stays gentle and level.
  const cTalk = curve > 8 && !holy ? curve : Math.max(-8, holy ? Math.min(curve, 4) - 3 - 5 * m.jaw : Math.min(curve, 6) - 5 - 9 * m.jaw);
  return {...face, m: [w0 + (width - w0) * own, curve + (cTalk - curve) * own, open0 * (1 - own) + open, side], x};
}
