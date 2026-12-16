/* SOUND KIT — an OPT-IN upgrade layer over the SoundEngine (skill `.claude/skills/channel-growth/`, references/SOUND_UPGRADE.md).
   The SoundEngine and every existing video are UNCHANGED; a video uses this kit only if it imports <SoundKit> instead of
   <SoundEngine>. Same cue lists, plus four things top channels do and we didn't:

   1. ROUND-ROBIN VARIANTS — whoosh / whip / pop / cloth / chime play a different recording each time (whoosh-1..4.mp3 …, built
      by `python3 tools/prep_sfx_variants.py`), never the same file twice in a row, with a seeded ±1.5 dB level change. One
      identical whoosh 20 times a video is the clearest "cheap sound" tell. Missing variants fall back to the single file.
   2. THE LAMPSTAND SIGNATURE (built by `python3 tools/make_sting.py`):
        verses   → sig-verse.mp3, "the Lampstand tone", ON the frame a Scripture reference appears (-21 dB). It replaces any pop
                   within 3 frames. Every video has Scripture on screen (channel rule), so every video carries the sound.
        loopSting→ sting-loop.mp3, a match strike + flame catching, placed so the strike lands 3 frames before the LoopWhip
                   starts (-19 dB): the lamp lights again as the video loops. Pass `loopSting` (true = auto position).
      Never at the start of a Short (an intro costs the swipe decision); never more than once per video for each.
   3. CHRISTIAN GUARD (default channel="christian", owner 2026-12-12): `impacts` thuds and `reveals` sub-bass hits are DROPPED
      with a warning — use the real recording of a visible heavy action via `extra` instead. Risers are capped at 1.
   4. FOLEY BUDGET — `foleyBudget()` counts one-shots per minute and warns in the render log when the sound gets busy
      (brainrot guard, CHANNEL_DIRECTION §8E): > 30 one-shots/min, > 8 pops/min, > 2 one-shots inside 4 frames, risers > 1.

   USE (Christian video composition — the same cue lists as SoundEngine):
     <Audio src={staticFile('x/voice.mp3')} />
     <SoundKit preset="cinematic" cues={{cuts: CUTS, pops: [...], verses: [f(T.john637)], loopSting: true,
                                         ambience: [...], silences: [...]}} />
     <MusicBed … />                                  // unchanged (or a carved bed from tools/music_carve.py)
   Beds, room tone and the Silence Rule are delegated to the SoundEngine itself, so they behave exactly as before. */
import React from 'react';
import {Audio, Sequence, getStaticFiles, staticFile, useVideoConfig} from 'remotion';
import {CINEMATIC_DB, FoleyCues, SFX_DB, SFX_FILES, SfxName, SoundEngine, dbToGain, foleyEvents} from './SoundEngine';

/** sounds that get round-robin variants (files `sfx/<name>-<n>.mp3`) and how many to look for */
export const VARIANT_COUNT: Partial<Record<SfxName, number>> = {whoosh: 4, whip: 4, pop: 4, cloth: 4, chime: 2};
export const SIGNATURE_FILES = {verse: 'sfx/sig-verse.mp3', loop: 'sfx/sting-loop.mp3', full: 'sfx/sting-full.mp3'};
export const SIGNATURE_DB = {verse: -21, loop: -19, full: -16};
/** ±dB of seeded level change on varied sounds */
export const LEVEL_JITTER_DB = 1.5;

export type KitCues = FoleyCues & {
  /** frames where a Scripture reference / verse card appears (the Lampstand tone) */
  verses?: number[];
  /** the loop-seam sting: true = auto (just before the LoopWhip), or an explicit frame */
  loopSting?: boolean | number;
};

export type KitEvent = {frame: number; name: string; file: string; db: number; fadeIn?: number};

/** deterministic 0..1 hash (no Math.random: renders must be identical every time) */
const hash01 = (n: number) => {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** Pure: cues → the kit's one-shot events (variants chosen, signature placed, Christian guard applied). `has` tells which
 *  files exist (pass () => true in tests). Same input = same output on every render. */
export const kitEvents = (
  cues: KitCues, fps: number, durationInFrames: number, opts: {preset?: 'polish' | 'cinematic'; channel?: 'christian' | 'any'; whip?: number; has?: (f: string) => boolean} = {},
): {events: KitEvent[]; notes: string[]} => {
  const {preset = 'polish', channel = 'christian', whip = 9, has = () => true} = opts;
  const DB = preset === 'cinematic' ? CINEMATIC_DB : SFX_DB;
  const notes: string[] = [];
  const c: FoleyCues = {...cues, ambience: [], silences: []};
  if (channel === 'christian') {
    if (c.impacts?.length) notes.push(`christian guard: dropped ${c.impacts.length} impact thud(s) — use the real recording of the action (extra)`);
    if (c.reveals?.length) notes.push(`christian guard: dropped ${c.reveals.length} sub-bass reveal(s) — the "bass boost" doesn't fit the channel`);
    if ((c.twists?.length ?? 0) > 1) notes.push(`christian guard: kept 1 of ${c.twists!.length} risers`);
    c.impacts = []; c.reveals = []; c.twists = c.twists?.slice(0, 1);
  }
  const base = foleyEvents(c, fps, DB);
  const verses = cues.verses ?? [];
  const lastIdx: Record<string, number> = {};
  const count: Record<string, number> = {};
  const events: KitEvent[] = [];
  base.forEach((e, i) => {
    if (e.sfx === 'pop' && verses.some((v) => Math.abs(v - e.frame) <= 3)) return; // the verse tone carries that moment
    let file = e.file ?? SFX_FILES[e.sfx];
    let db = e.db;
    const n = VARIANT_COUNT[e.sfx];
    if (n && !e.file) {
      const avail = Array.from({length: n}, (_, k) => `sfx/${e.sfx}-${k + 1}.mp3`).filter(has);
      if (avail.length) {
        const k = count[e.sfx] = (count[e.sfx] ?? -1) + 1;
        let pick = (k + Math.floor(hash01(e.frame) * avail.length)) % avail.length;
        if (avail.length > 1 && pick === lastIdx[e.sfx]) pick = (pick + 1) % avail.length; // never the same file twice running
        lastIdx[e.sfx] = pick;
        file = avail[pick];
        db += (hash01(e.frame * 7 + i) * 2 - 1) * LEVEL_JITTER_DB;
      }
    }
    events.push({frame: e.frame, name: e.sfx, file, db, fadeIn: e.fadeIn});
  });
  verses.slice(0, 3).forEach((f) => events.push({frame: f, name: 'sig-verse', file: SIGNATURE_FILES.verse, db: SIGNATURE_DB.verse}));
  if (verses.length > 3) notes.push(`signature tone used on the first 3 verse cards only (${verses.length} given) — more would wear it out`);
  if (cues.loopSting !== undefined && cues.loopSting !== false) {
    const f = typeof cues.loopSting === 'number' ? cues.loopSting : durationInFrames - whip - 3;
    events.push({frame: Math.max(0, f), name: 'sting-loop', file: SIGNATURE_FILES.loop, db: SIGNATURE_DB.loop});
  }
  return {events: events.sort((x, y) => x.frame - y.frame), notes};
};

/** Pure: is the foley getting busy? (brainrot guard). Returns per-minute counts and warnings. */
export const foleyBudget = (events: KitEvent[], durationInFrames: number, fps: number) => {
  const minutes = Math.max(1e-6, durationInFrames / fps / 60);
  const per = (pred: (e: KitEvent) => boolean) => events.filter(pred).length / minutes;
  const total = per(() => true), pops = per((e) => e.name === 'pop'), whooshes = per((e) => e.name === 'whoosh' || e.name === 'whip');
  const warnings: string[] = [];
  if (total > 30) warnings.push(`${total.toFixed(0)} one-shots per minute (> 30): the sound is getting busy — drop cut whooshes on minor cuts`);
  if (pops > 8) warnings.push(`${pops.toFixed(0)} pops per minute (> 8): pops are for labels/cards that matter, not every caption`);
  let stacks = 0;
  for (let i = 2; i < events.length; i++) if (events[i].frame - events[i - 2].frame <= 4) stacks++;
  if (stacks) warnings.push(`${stacks} place(s) with 3 one-shots inside 4 frames — keep one, the ear hears mush`);
  if (events.filter((e) => e.name === 'riser').length > 1) warnings.push('more than one riser');
  return {perMinute: {total, pops, whooshes}, warnings};
};

const fileSet = (() => {
  let set: Set<string> | null = null;
  return () => {
    if (!set) {
      try {
        set = new Set(getStaticFiles().map((f) => f.name));
      } catch {
        set = new Set();
      }
    }
    return set;
  };
})();
const logged = new Set<string>();
const logOnce = (msg: string) => {
  if (logged.has(msg)) return;
  logged.add(msg);
  console.warn(`[SoundKit] ${msg}`);
};

/** Drop-in for <SoundEngine>: same cues + `verses` / `loopSting`; variants, signature, Christian guard, foley budget. */
export const SoundKit: React.FC<{cues: KitCues; preset?: 'polish' | 'cinematic'; channel?: 'christian' | 'any'; whip?: number}> = ({cues, preset = 'polish', channel = 'christian', whip = 9}) => {
  const {fps, durationInFrames} = useVideoConfig();
  const has = (f: string) => fileSet().has(f);
  const {events, notes} = kitEvents(cues, fps, durationInFrames, {preset, channel, whip, has});
  notes.forEach(logOnce);
  foleyBudget(events, durationInFrames, fps).warnings.forEach(logOnce);
  return (
    <>
      {/* beds, room tone and the Silence Rule exactly as the SoundEngine does them */}
      <SoundEngine preset={preset} cues={{ambience: cues.ambience, silences: cues.silences}} />
      {events.map((e, i) => {
        if (!has(e.file)) {
          logOnce(`public/${e.file} is missing — skipped (tools/prep_sfx_variants.py / tools/make_sting.py build it)`);
          return null;
        }
        const g = dbToGain(e.db);
        return (
          <Sequence key={`${e.name}${e.frame}${i}`} from={e.frame} layout="none" name={`kit ${e.name}`}>
            <Audio src={staticFile(e.file)} volume={(f) => (e.fadeIn ? g * Math.min(1, f / e.fadeIn) : g)} />
          </Sequence>
        );
      })}
    </>
  );
};
