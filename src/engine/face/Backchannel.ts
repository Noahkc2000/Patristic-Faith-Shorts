/* =====================================================================================================================
   Backchannel — LISTENERS that listen: small nods at the speaker's phrase ends, a brow flash on the stressed word, a mirrored
   feeling a beat later, a blink in the speaker's pause (2026-12-18, face upgrade track T2). OPT-IN.

   PLAIN WORDS: in a good film the person NOT talking is half the scene. Today our listeners use the `listening` preset's
   idle: nods on a timer (every 2.6–4.4 s) that ignore what is being said. Real listeners answer the SPEAKER: they nod when
   the speaker's sentence lands (in the little pause after it), lift their brows on the word that surprises them, and their
   face catches the speaker's feeling a moment later (we mimic faces without thinking — Dimberg et al. 2000, within ~0.5 s).

   THE NUMBERS (doc §2.6)
   • Backchannels come at the speaker's phrase ends / pauses: in English a low-pitch region of ≥ 110 ms is a cue and ~700 ms
     after it is a good moment (Ward & Tsukahara 2000; Ward's "backchannel facts"). Without pitch data we use the pause after a
     phrase: a nod 0.2–0.5 s after the last word ends.
   • Not every phrase: a listener nods at ~45–60 % of phrase ends, at most one every ~1.8 s, and never stays still > ~5 s.
   • Brow flash ≈ 1/5–1/6 s on a stressed/new word (12 frames, the FacePerformance `browFlash` beat).
   • Facial mimicry: the listener's face moves toward the speaker's emotion at 35–55 % intensity, 0.3–0.6 s after the
     speaker's change (Dimberg & Thunberg 1998/2000: within 500 ms).
   • Blink entrainment: listeners blink 0.25–0.5 s after the speaker's blink at a pause (Nakano & Kitazawa 2010) →
     `pausesForBlinks()` feeds BlinkModel's `pauses`.
   • Questions (?) → the listener looks up/aside to think (`thinkBeat`) instead of nodding.
   • Groups RIPPLE: each person 2–6 frames apart, different strengths, never in sync (animation-physics 02 Part E).

   OUTPUT: FacePerformance cues ([seconds, name, intensity]) — add them to the listener's `performance` list:
     const bc = backchannelCues(peterWords, {seed: 'mary', stress: ['risen', 'alive'], speakerEmotion: [[T.grief, 'quietSorrow']]});
     <CharacterRig look={MARY} performance={[[-1, 'listening'], ...bc]} … />
   ===================================================================================================================== */
import type {PerfCue} from '../FacePerformance';
import {phrasesOf, rand01} from './faceMath';
import type {Word} from './faceMath';

export type BackchannelOpts = {
  seed: string | number;
  /** words (or their indices) the speaker STRESSES → a brow flash (attitude 'awe' → a small startle instead) */
  stress?: (string | number)[];
  /** the speaker's own emotion cues [[seconds, preset]] → the listener mirrors them, weaker and later */
  speakerEmotion?: [number, string][];
  /** how this listener takes it: 'agree' nods, 'doubt' few nods + lip press, 'awe' still + brows, 'grief' slow nods,
   *  'holy' (Christ / saints listening) — few, slow, dignified nods, no flashes */
  attitude?: 'agree' | 'doubt' | 'awe' | 'grief' | 'holy';
  /** 0..1 how responsive (default 0.6) */
  amount?: number;
  /** pause that counts as a phrase end (s, default 0.25) */
  gap?: number;
};

/** the listener's emotion when mirroring a speaker's preset (holy listeners keep their dignity) */
const MIRROR: Record<string, string> = {
  joy: 'warmJoy', warmJoy: 'warmJoy', radiantJoy: 'warmJoy', grief: 'compassion', openGrief: 'compassion', suppressedGrief: 'compassion',
  quietSorrow: 'compassion', fear: 'soberConcern', terror: 'soberConcern', dread: 'anxiousWorry', anxiousWorry: 'soberConcern',
  awe: 'quietAwe', quietAwe: 'quietAwe', worship: 'quietAwe', anger: 'soberConcern', indignant: 'soberConcern', holyZeal: 'soberConcern',
  doubtful: 'curious', skepticalSquint: 'curious', dawningRealization: 'curious', resolute: 'resolute', pleading: 'compassion',
};

export function backchannelCues(words: Word[], o: BackchannelOpts): PerfCue[] {
  const seed = String(o.seed), amt = o.amount ?? 0.6, att = o.attitude ?? 'agree';
  const holy = att === 'holy';
  const out: PerfCue[] = [];
  const phrases = phrasesOf(words, o.gap ?? 0.25);
  let last = -10;
  const nodP = holy ? 0.3 : att === 'doubt' ? 0.15 : att === 'awe' ? 0.2 : att === 'grief' ? 0.35 : 0.55;
  phrases.forEach((p, k) => {
    const next = phrases[k + 1];
    const pause = next ? next.start - p.end : 1;
    const isQ = /\?["'”’)]*$/.test(p.last);
    const when = p.end + 0.2 + rand01(seed, 'bd', k) * Math.min(0.3, Math.max(0.05, pause - 0.25));
    if (isQ && !holy) { out.push([p.end + 0.15, 'thinkBeat', 0.6 * amt + 0.2]); last = when; return; }
    const forced = when - last > 4;                       // never a statue for more than ~5–6 s
    if ((rand01(seed, 'bn', k) < nodP * (0.6 + amt * 0.7) || forced) && when - last > 1.8) {
      const big = p.end - p.start > 2.2 && !holy && att !== 'doubt';
      out.push([when, big && rand01(seed, 'bb', k) < 0.4 ? 'nods' : 'nod', (holy ? 0.5 : att === 'grief' ? 0.55 : 0.75) * (0.7 + 0.5 * amt)]);
      if (att === 'doubt') out.push([when + 0.1, 'lipPress', 0.6]);
      last = when;
    }
  });
  // stressed words → brow flash (or, in awe, a small startle) 0.15–0.3 s after the word starts
  (o.stress ?? []).forEach((s, k) => {
    const w = typeof s === 'number' ? words[s] : words.find((x) => x.word.toLowerCase().replace(/[^a-z']/g, '') === String(s).toLowerCase());
    if (!w || holy) return;
    out.push([w.start + 0.15 + rand01(seed, 'sf', k) * 0.15, att === 'awe' ? 'startle' : 'browFlash', att === 'awe' ? 0.35 : 0.8]);
  });
  // mirrored feelings, weaker and later (they become the listener's new state)
  (o.speakerEmotion ?? []).forEach(([t, e], k) => {
    const m = MIRROR[e];
    if (!m) return;
    out.push([t + 0.3 + rand01(seed, 'mm', k) * 0.3, m as PerfCue[1], (holy ? 0.35 : 0.45) * (0.7 + 0.5 * amt)]);
  });
  return out.sort((a, b) => a[0] - b[0]);
}

/** the speaker's pauses (ends of phrases followed by ≥ 0.3 s) — feed to a listener's BlinkModel `pauses` (entrainment) */
export const pausesForBlinks = (words: Word[]) => phrasesOf(words, 0.3).map((p) => p.end);

/** A group of listeners: the same cues rippled 2–6 frames apart, each with its own strength (never in sync). */
export function rippleCues(cues: PerfCue[], count: number, seed: string | number, fps = 30): PerfCue[][] {
  return Array.from({length: count}, (_, i) => cues.map((c, k) => {
    const d = i === 0 ? 0 : (2 + Math.floor(rand01(seed, 'rp', i, k) * 5)) / fps * i ** 0.5;
    const s = 0.75 + 0.5 * rand01(seed, 'rs', i, k);
    return [c[0] + d, c[1], (c[2] ?? 1) * s] as PerfCue;
  }));
}
