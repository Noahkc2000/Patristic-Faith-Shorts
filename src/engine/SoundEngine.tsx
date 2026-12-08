/* SOUND ENGINE — frame-accurate procedural foley + a ducked music bed, inside the Remotion render
   (owner, 2026-12-08, skill `.claude/skills/viral-polish/`). Sounds live in public/sfx/ (git-ignored mp3s; the list of the 10
   files to drop in is public/sfx/NEEDED_SOUNDS.txt). A missing file is skipped with a warning, never a crash.

   AUTOMATIC RULES (from the cue lists you pass — keyed to frames, which come from word times):
     cuts    → a soft whoosh 2 frames BEFORE every scene cut         (-22 dB)
     whips   → a faster whip whoosh 2 frames before every whip-pan   (-18 dB)
     pops    → a crisp pop ON the frame a label / icon / name card appears (-20 dB)   — NOT on every caption swap
     impacts → a deep thud ON every heavy impact                      (-16 dB)
     twists  → a tension riser that ENDS on the twist word (1–2 per video) (-22 dB)
     ambience→ a looping room bed under a frame range                 (-24 dB)
   Effects sit at -14…-22 dB so they never cover the voice. Spacing guard: no two transition whooshes within 6 frames, and a
   whoosh is dropped when an impact lands within 3 frames of it (the thud carries the moment).

   MUSIC: <MusicBed> plays at -28 dB and ducks to -38 dB while the voiceover is speaking (from the word timings), easing down
   in 0.08 s before a word and swelling back up in 0.18 s during pauses of 0.3 s or more.

   USE (in a video composition):
     <Audio src={staticFile('war/voice.mp3')} />
     <SoundEngine cues={{cuts: SHOT_STARTS, pops: [f(T.basil)], impacts: [f(T.ear1)], twists: [f(T.last)],
                         ambience: [{from: 0, to: 420, sfx: 'ambient-fire'}]}} />
     <MusicBed src={staticFile('music/score.mp3')} words={WORDS} />
   Then master the render's OWN audio: `bash tools/master_polish.sh render.mp4 final.mp4` (-14 LUFS, TP <= -1 dBTP + QA). */
import React from 'react';
import {Audio, Sequence, getStaticFiles, staticFile, useVideoConfig} from 'remotion';

export type SfxName = 'whoosh' | 'whip' | 'pop' | 'parchment' | 'thud' | 'riser' | 'ambient-fire' | 'ambient-wind' | 'cloth' | 'chime';
/** file in public/sfx/ for each sound */
export const SFX_FILES: Record<SfxName, string> = {
  whoosh: 'sfx/whoosh.mp3', whip: 'sfx/whip.mp3', pop: 'sfx/pop.mp3', parchment: 'sfx/parchment.mp3', thud: 'sfx/thud.mp3',
  riser: 'sfx/riser.mp3', 'ambient-fire': 'sfx/ambient-fire.mp3', 'ambient-wind': 'sfx/ambient-wind.mp3', cloth: 'sfx/cloth.mp3',
  chime: 'sfx/chime.mp3',
};
/** default level of each sound in dB (0 dB = the file as recorded; files are expected peak-normalised to about -1 dBFS) */
export const SFX_DB: Record<SfxName, number> = {
  whoosh: -22, whip: -18, pop: -20, parchment: -18, thud: -16, riser: -22, 'ambient-fire': -24, 'ambient-wind': -24, cloth: -20,
  chime: -21,
};
/** riser length in seconds (it ends exactly on the twist word) */
export const RISER_SEC = 1.6;
export const dbToGain = (db: number) => Math.pow(10, db / 20);

export type FoleyEvent = {frame: number; sfx: SfxName; db: number; fadeIn?: number};
export type AmbienceCue = {from: number; to: number; sfx: SfxName; db?: number};
export type FoleyCues = {
  /** frames where a new shot starts (hard cuts) */
  cuts?: number[];
  /** frames where a whip-pan lands */
  whips?: number[];
  /** frames where a label / icon / name card / prop pops on */
  pops?: number[];
  /** frames of heavy impacts (a block lands, a door slams, a sword strikes) */
  impacts?: number[];
  /** frames of major plot twists (the riser ends here) */
  twists?: number[];
  /** any other one-off sound, e.g. {frame, sfx: 'parchment'} when a scroll opens */
  extra?: {frame: number; sfx: SfxName; db?: number}[];
  ambience?: AmbienceCue[];
};

/** Pure: the cue lists → the list of sounds to play (same input = same output on every render). */
export const foleyEvents = (cues: FoleyCues, fps: number): FoleyEvent[] => {
  const ev: FoleyEvent[] = [];
  const impacts = cues.impacts ?? [];
  const nearImpact = (f: number) => impacts.some((i) => Math.abs(i - f) <= 3);
  const transitions = [
    ...(cues.cuts ?? []).map((f) => ({frame: f - 2, sfx: 'whoosh' as SfxName})),
    ...(cues.whips ?? []).map((f) => ({frame: f - 2, sfx: 'whip' as SfxName})),
  ].filter((e) => e.frame >= 0 && !nearImpact(e.frame + 2)).sort((a, b) => a.frame - b.frame);
  let last = -999;
  for (const e of transitions) {
    if (e.frame - last < 6) continue;
    ev.push({...e, db: SFX_DB[e.sfx]});
    last = e.frame;
  }
  (cues.pops ?? []).forEach((f) => ev.push({frame: f, sfx: 'pop', db: SFX_DB.pop}));
  impacts.forEach((f) => ev.push({frame: f, sfx: 'thud', db: SFX_DB.thud}));
  (cues.twists ?? []).forEach((f) => {
    const len = Math.round(RISER_SEC * fps);
    ev.push({frame: Math.max(0, f - len), sfx: 'riser', db: SFX_DB.riser, fadeIn: Math.round(0.4 * fps)});
  });
  (cues.extra ?? []).forEach((e) => ev.push({frame: e.frame, sfx: e.sfx, db: e.db ?? SFX_DB[e.sfx]}));
  return ev.sort((a, b) => a.frame - b.frame);
};

const available = (() => {
  let set: Set<string> | null = null;
  return (file: string) => {
    if (!set) {
      try {
        set = new Set(getStaticFiles().map((f) => f.name));
      } catch {
        set = new Set();
      }
    }
    return set.has(file);
  };
})();
const warned = new Set<string>();
const has = (file: string) => {
  const ok = available(file);
  if (!ok && !warned.has(file)) {
    warned.add(file);
    console.warn(`[SoundEngine] public/${file} is missing — skipped (see public/sfx/NEEDED_SOUNDS.txt)`);
  }
  return ok;
};

/** Plays every foley event at its frame (+ looping ambience beds). Put it once in the video composition. */
export const SoundEngine: React.FC<{cues: FoleyCues}> = ({cues}) => {
  const {fps} = useVideoConfig();
  const events = foleyEvents(cues, fps);
  return (
    <>
      {events.map((e, i) => {
        const file = SFX_FILES[e.sfx];
        if (!has(file)) return null;
        const g = dbToGain(e.db);
        return (
          <Sequence key={`${e.sfx}${e.frame}${i}`} from={e.frame} layout="none" name={`sfx ${e.sfx}`}>
            <Audio src={staticFile(file)} volume={(f) => (e.fadeIn ? g * Math.min(1, f / e.fadeIn) : g)} />
          </Sequence>
        );
      })}
      {(cues.ambience ?? []).map((a, i) => {
        const file = SFX_FILES[a.sfx];
        if (!has(file)) return null;
        const g = dbToGain(a.db ?? SFX_DB[a.sfx]);
        const len = a.to - a.from, fade = Math.round(0.4 * fps); // 300–500 ms crossfades at space changes
        return (
          <Sequence key={`amb${i}`} from={a.from} durationInFrames={len} layout="none" name={`ambience ${a.sfx}`}>
            <Audio src={staticFile(file)} loop volume={(f) => g * Math.min(1, f / fade, (len - f) / fade)} />
          </Sequence>
        );
      })}
    </>
  );
};

/* ---------------- music bed with automatic ducking ---------------- */
export type Word = {word: string; start: number; end: number};
/** Speech intervals from the word timings: words closer than `bridge` seconds are merged (a pause shorter than 0.3 s
    keeps the music ducked; a dramatic pause of 0.3 s or more lets it swell). */
export const speechIntervals = (words: Word[], bridge = 0.3): [number, number][] => {
  const out: [number, number][] = [];
  for (const w of [...words].sort((a, b) => a.start - b.start)) {
    const lastI = out[out.length - 1];
    if (lastI && w.start - lastI[1] < bridge) lastI[1] = Math.max(lastI[1], w.end);
    else out.push([w.start, w.end]);
  }
  return out;
};
const smooth = (x: number) => {
  const k = Math.min(1, Math.max(0, x));
  return k * k * (3 - 2 * k);
};
/** Music level in dB at time t: `duck` while speaking, `base` in pauses, eased in/out (pure function of time). */
export const musicDbAt = (t: number, speech: [number, number][], base = -28, duck = -38, attack = 0.08, release = 0.18) => {
  let k = 1; // 1 = full (base), 0 = ducked
  for (const [a, b] of speech) {
    if (t >= a && t <= b) return duck;
    if (t < a) k = Math.min(k, smooth((a - t) / attack));
    else k = Math.min(k, smooth((t - b) / release));
  }
  return duck + (base - duck) * k;
};
/** The story score under the voice, ducking automatically (`from` = the frame it starts). */
export const MusicBed: React.FC<{src: string; words: Word[]; base?: number; duck?: number; from?: number; endFade?: number}> = ({src, words, base = -28, duck = -38, from = 0, endFade = 0.25}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const speech = React.useMemo(() => speechIntervals(words), [words]);
  return (
    <Sequence from={from} layout="none" name="music bed">
      <Audio src={src} volume={(f) => {
        const t = (f + from) / fps;
        const tail = Math.min(1, (durationInFrames - (f + from)) / (endFade * fps)); // 0.25 s micro-fade (hidden ending)
        const head = Math.min(1, f / (0.3 * fps));
        return dbToGain(musicDbAt(t, speech, base, duck)) * Math.max(0, Math.min(head, tail));
      }} />
    </Sequence>
  );
};

/** Frame numbers of every shot start (pass the shot list's start times in seconds) — feed to `cues.cuts`. */
export const cutsFromStarts = (startsSec: number[], fps: number) => startsSec.filter((s) => s > 0).map((s) => Math.round(s * fps));
