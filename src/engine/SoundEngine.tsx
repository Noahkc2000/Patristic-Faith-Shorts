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
     <MusicBed src={staticFile('sfx/music_score.mp3')} fileDb={-20} words={WORDS} />   // copy made by tools/prep_music_bed.sh
   Then master the render's OWN audio: `bash tools/master_polish.sh render.mp4 final.mp4` (-14 LUFS, TP <= -1 dBTP + QA).

   CINEMATIC PRESET (Christian channel, owner 2026-12-08 — `preset="cinematic"`; the default 'polish' levels are unchanged):
     swishes  → a whoosh on rapid gestures (and whips) at -14 dB          gestures → a cloth rustle on arm gestures / turns (-20 dB)
     steps    → surface-matched footsteps on foot-plant frames (-22 dB; stone / sand / wood, 4 variations each — get the
                frames from footPlantTimes() in src/engine/CinematicLife.ts)
     reveals  → a low sub-bass hit on a major plot turn / theological reveal (-10 dB; 1–2 per video)
     ambience beds at -28 dB · silences → THE SILENCE RULE: music + ambience drop out for 0.55 s right BEFORE each pivotal
                line (pass the line's first frame; MusicBed takes the same `silences`). A near-inaudible room tone (≈ -60 dBFS)
                fills the gap, so the master never has a digital hole (owner rule: "never digital silence"). */
import React from 'react';
import {Audio, Sequence, getStaticFiles, staticFile, useVideoConfig} from 'remotion';
import {silenceAt} from './CinematicLife';

export type SfxName = 'whoosh' | 'whip' | 'pop' | 'parchment' | 'thud' | 'riser' | 'ambient-fire' | 'ambient-wind' | 'cloth' | 'chime'
  | 'subhit' | 'step-stone' | 'step-sand' | 'step-wood' | 'roomtone';
export type Surface = 'stone' | 'sand' | 'wood';
export const STEP_VARIANTS = 4;
/** file in public/sfx/ for each sound */
export const SFX_FILES: Record<SfxName, string> = {
  whoosh: 'sfx/whoosh.mp3', whip: 'sfx/whip.mp3', pop: 'sfx/pop.mp3', parchment: 'sfx/parchment.mp3', thud: 'sfx/thud.mp3',
  riser: 'sfx/riser.mp3', 'ambient-fire': 'sfx/ambient-fire.mp3', 'ambient-wind': 'sfx/ambient-wind.mp3', cloth: 'sfx/cloth.mp3',
  chime: 'sfx/chime.mp3', subhit: 'sfx/subhit.mp3', roomtone: 'sfx/roomtone.mp3',
  'step-stone': 'sfx/step-stone-1.mp3', 'step-sand': 'sfx/step-sand-1.mp3', 'step-wood': 'sfx/step-wood-1.mp3',
};
/** default level of each sound in dB (0 dB = the file as recorded; files are expected peak-normalised to about -1 dBFS) */
export const SFX_DB: Record<SfxName, number> = {
  whoosh: -22, whip: -18, pop: -20, parchment: -18, thud: -16, riser: -22, 'ambient-fire': -24, 'ambient-wind': -24, cloth: -20,
  chime: -21, subhit: -10, 'step-stone': -22, 'step-sand': -22, 'step-wood': -22, roomtone: -54,
};
/** Christian-channel cinematic levels (cinematic-polish rule): whips / rapid-gesture swishes -14, cloth -20, beds -28, sub hit -10 */
export const CINEMATIC_DB: Record<SfxName, number> = {...SFX_DB, whip: -14, cloth: -20, 'ambient-fire': -28, 'ambient-wind': -28};
/** level of the near-inaudible room tone that fills a Silence-Rule gap (≈ -67 dBFS before mastering: silent to the ear on a phone, but never a
 *  digital hole — owner rule "never digital silence"; tools/master_polish.sh flags anything under -70 dBFS) */
export const SILENCE_FLOOR_DB = -54;
export const SILENCE_SEC = 0.55;
/** dB already baked into a file by tools/prep_sfx_polish.py. WHY: Remotion rounds every <Audio> volume to steps of 1/97
 *  (≈ 0.0103), so a volume under ≈ 0.005 (-46 dB) becomes SILENT and quiet fades move in coarse steps. Quiet beds are therefore
 *  stored 20 dB down in the file and played 20 dB higher — same loudness, fine control. Same idea for music: MusicBed `fileDb`. */
export const FILE_DB: Partial<Record<SfxName, number>> = {'ambient-fire': -20, 'ambient-wind': -20, roomtone: -20};
const playGain = (sfx: SfxName, db: number) => dbToGain(db - (FILE_DB[sfx] ?? 0));
/** riser length in seconds (it ends exactly on the twist word) */
export const RISER_SEC = 1.6;
export const dbToGain = (db: number) => Math.pow(10, db / 20);

export type FoleyEvent = {frame: number; sfx: SfxName; db: number; fadeIn?: number; file?: string};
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
  /* --- cinematic additions (work with either preset) --- */
  /** frames of rapid gestures (a fast whoosh, at the whip level) */
  swishes?: number[];
  /** frames of arm gestures / turns (a cloth rustle) */
  gestures?: number[];
  /** foot-plant frames with the ground surface */
  steps?: {frame: number; surface: Surface}[];
  /** frames of major plot turns / theological reveals (a sub-bass hit; 1–2 per video) */
  reveals?: number[];
  /** first frames of pivotal lines — the Silence Rule cuts beds + music for 0.55 s before each */
  silences?: number[];
};

/** Pure: the cue lists → the list of sounds to play (same input = same output on every render). */
export const foleyEvents = (cues: FoleyCues, fps: number, DB: Record<SfxName, number> = SFX_DB): FoleyEvent[] => {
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
    ev.push({...e, db: DB[e.sfx]});
    last = e.frame;
  }
  (cues.pops ?? []).forEach((f) => ev.push({frame: f, sfx: 'pop', db: DB.pop}));
  impacts.forEach((f) => ev.push({frame: f, sfx: 'thud', db: DB.thud}));
  (cues.swishes ?? []).forEach((f) => ev.push({frame: Math.max(0, f - 2), sfx: 'whip', db: DB.whip}));
  (cues.gestures ?? []).forEach((f) => ev.push({frame: f, sfx: 'cloth', db: DB.cloth}));
  (cues.steps ?? []).forEach((s, i) => {
    const sfx = `step-${s.surface}` as SfxName;
    ev.push({frame: s.frame, sfx, db: DB[sfx] + (i % 3 === 1 ? -1.5 : 0), file: `sfx/step-${s.surface}-${(i % STEP_VARIANTS) + 1}.mp3`});
  });
  (cues.reveals ?? []).forEach((f) => ev.push({frame: f, sfx: 'subhit', db: DB.subhit}));
  (cues.twists ?? []).forEach((f) => {
    const len = Math.round(RISER_SEC * fps);
    ev.push({frame: Math.max(0, f - len), sfx: 'riser', db: DB.riser, fadeIn: Math.round(0.4 * fps)});
  });
  (cues.extra ?? []).forEach((e) => ev.push({frame: e.frame, sfx: e.sfx, db: e.db ?? DB[e.sfx]}));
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
export const SoundEngine: React.FC<{cues: FoleyCues; preset?: 'polish' | 'cinematic'}> = ({cues, preset = 'polish'}) => {
  const {fps} = useVideoConfig();
  const DB = preset === 'cinematic' ? CINEMATIC_DB : SFX_DB;
  const events = foleyEvents(cues, fps, DB);
  const silenceLen = Math.round(SILENCE_SEC * fps);
  return (
    <>
      {events.map((e, i) => {
        const file = e.file ?? SFX_FILES[e.sfx];
        if (!has(file)) return null;
        const g = playGain(e.sfx, e.db);
        return (
          <Sequence key={`${e.sfx}${e.frame}${i}`} from={e.frame} layout="none" name={`sfx ${e.sfx}`}>
            <Audio src={staticFile(file)} volume={(f) => (e.fadeIn ? g * Math.min(1, f / e.fadeIn) : g)} />
          </Sequence>
        );
      })}
      {/* the Silence Rule's room tone: fills each gap at ≈ -60 dBFS (2-frame edges) */}
      {has(SFX_FILES.roomtone) && (cues.silences ?? []).map((s, i) => (
        <Sequence key={`rt${i}`} from={Math.max(0, s - silenceLen - 2)} durationInFrames={silenceLen + 4} layout="none" name="silence room tone">
          <Audio src={staticFile(SFX_FILES.roomtone)} volume={(f) => playGain('roomtone', SILENCE_FLOOR_DB) * Math.min(1, f / 2, (silenceLen + 4 - f) / 2)} />
        </Sequence>
      ))}
      {(cues.ambience ?? []).map((a, i) => {
        const file = SFX_FILES[a.sfx];
        if (!has(file)) return null;
        const g = playGain(a.sfx, a.db ?? DB[a.sfx]);
        const len = a.to - a.from, fade = Math.round(0.4 * fps); // 300–500 ms crossfades at space changes
        const quiet = (f: number) => silenceAt((f + a.from) / fps, cues.silences?.map((s) => s / fps), SILENCE_SEC, fps);
        return (
          <Sequence key={`amb${i}`} from={a.from} durationInFrames={len} layout="none" name={`ambience ${a.sfx}`}>
            <Audio src={staticFile(file)} loop volume={(f) => g * Math.min(1, f / fade, (len - f) / fade) * quiet(f)} />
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
/** The story score under the voice, ducking automatically (`from` = the frame it starts).
 *  For smooth ducking, play a copy stored 20 dB down: `bash tools/prep_music_bed.sh score.mp3 public/sfx/music_<name>.mp3`
 *  and pass `fileDb={-20}` (Remotion rounds volumes to ~1/97 steps, so -38 dB on a full-level file is only 4 steps above zero). */
export const MusicBed: React.FC<{src: string; words: Word[]; base?: number; duck?: number; from?: number; endFade?: number; silences?: number[]; fileDb?: number}> = ({src, words, base = -28, duck = -38, from = 0, endFade = 0.25, silences, fileDb = 0}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const speech = React.useMemo(() => speechIntervals(words), [words]);
  return (
    <Sequence from={from} layout="none" name="music bed">
      <Audio src={src} volume={(f) => {
        const t = (f + from) / fps;
        const tail = Math.min(1, (durationInFrames - (f + from)) / (endFade * fps)); // 0.25 s micro-fade (hidden ending)
        const head = Math.min(1, f / (0.3 * fps));
        const q = silenceAt(t, silences?.map((s) => s / fps), SILENCE_SEC, fps);   // Silence Rule: music out before a pivotal line
        return Math.min(1, dbToGain(musicDbAt(t, speech, base, duck) - fileDb)) * Math.max(0, Math.min(head, tail)) * q;
      }} />
    </Sequence>
  );
};

/** Frame numbers of every shot start (pass the shot list's start times in seconds) — feed to `cues.cuts`. */
export const cutsFromStarts = (startsSec: number[], fps: number) => startsSec.filter((s) => s > 0).map((s) => Math.round(s * fps));
