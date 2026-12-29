/* "faith", version 2: THE SOUND PLAN. A kept shot keeps its own sounds: each is carried to the new voice with the same word-by-word map as its
   picture (faith2Times.oldT, turned round), so a knock is still heard on the frame the knuckles land. New shots get new cues, from the same
   recordings (public/sfx_lib/faith). Rules as in the first cut: the hook sentence ("...in the Bible once.") is the voice ALONE; what is seen
   is heard, never early; no deep hit, no riser; THE HARD SILENCE from the cut to the last day until its light turns; never digital silence.
   The music is the same people-made piece, "Intervention" by Scott Buckley (CC BY 4.0, docs/faith/music.md), cut to this story.
   Export for the mix:  npx tsx tools/faith2_sound_export.ts  ->  src/data/faith2_sound.json, read by tools/sfx_faith2.py. */
import {cues as oldCues, type Bed, type Cue} from '../faith/faithSound';
import {LAMP_OUT} from '../faith/FaithShotsC';
import {F2_SEC, FPS, OC, S, at, atO, endOf, endOfShot, oldT, warp, type ShotId} from './faith2Times';
import {OPEN_SHUT} from './Faith2Door';

export const DUR = F2_SEC;
/** the hook sentence ends here: before it only the voice */
export const HOOK_END = endOf('once', 1.5);
const frame = (t: number) => Math.ceil(t * FPS - 1e-6) / FPS;
/** the second of version 2 at which kept shot `id` shows the first cut's second `o` */
const inv = (id: ShotId, o: number) => { let a = S[id], b = endOfShot(id); for (let i = 0; i < 44; i++) { const m = (a + b) / 2; if (oldT(id, m) < o) a = m; else b = m; } return b; };
export const dropped: string[] = [];
/** a sound of the first cut, in its own shot */
const keep = (oldId: string, shot: ShotId, o: Partial<Cue> = {}): Cue[] => {
  const c = oldCues.find((x) => x.id === oldId);
  if (!c) { dropped.push(`${oldId}: not in the first cut's plan`); return []; }
  if (c.at < oldT(shot, S[shot]) - 0.02 || c.at > oldT(shot, endOfShot(shot) - 1 / FPS) + 0.02) { dropped.push(`${oldId}: its action (${c.at.toFixed(2)} s of the first cut) is not shown in ${shot}`); return []; }
  const n = inv(shot, c.at); return [{...c, at: n, t: frame(n), ...o}];
};
const cue = (id: string, t: number, slot: string, db: number, seen: string, o: Partial<Cue> = {}): Cue => ({id, at: t, t: frame(t), slot, db, seen, ...o});

/** the hard silence: the cut to the last day, until its light turns */
export const hush: [number, number] = [S.B24a, inv('B24a', OC[26] + 0.97)];
/** the lamp goes out (the first cut's second, carried over) */
const LAMP2 = warp([[at("doesn't", 114.6), atO("doesn't", 90)], [at('breathe', 115.2), atO('breathe', 90)]], 0) && (() => { let a = S.B28a, b = S.B28b; const f = (t: number) => warp([[S.B28a, OC[30]], [at('nothing', 113), atO('nothing', 88)], [at('body', 114), atO('body', 89)], [at("doesn't", 114.6), atO("doesn't", 90)], [at('breathe', 115.2), atO('breathe', 90)], [S.B28b - 1 / 30, OC[31] - 1 / 60]], t); for (let i = 0; i < 44; i++) { const m = (a + b) / 2; if (f(m) < LAMP_OUT) a = m; else b = m; } return b; })();

export const cues: Cue[] = [
  // THE OPENING: the door meets its frame in the pause after "once."
  cue('shutOpen', OPEN_SHUT, 'shut', 10, 'the opening: the door meets its frame on the hungry man', {dur: 0.36, fi: 0.002, fo: 0.15}),
  ...keep('pageHand', 'B02'),
  ...keep('thumb', 'B04p'),
  // the reader's table: the portrait, then the page
  cue('portraitDown', S.B05a + 0.12, 'sheet', 14, 'her hand lays the portrait of Luther on the table', {n: 1, dur: 0.46, fi: 0.02, fo: 0.18, pan: [0.5, 0.1]}),
  cue('pageDown', S.B05b + 0.14, 'sheet', 14, 'she lays the page of his German Bible under it', {n: 2, dur: 0.45, fi: 0.03, fo: 0.2, pan: [0.5, 0.1]}),
  ...keep('sinks', 'B06a'), ...keep('grip', 'B06b'), ...keep('fingerDown', 'B07'), ...keep('fingerTap', 'B07'),
  ...keep('penAL', 'B08a'), ...keep('penO', 'B08a'), ...keep('penN', 'B08a'), ...keep('penE', 'B08a'),
  cue('papyrusDown', S.B08b + 0.1, 'sheet', 14, 'she lays the photograph of the Greek copy on the table', {n: 1, dur: 0.42, fi: 0.02, fo: 0.18, pan: [0.5, 0.1]}),
  ...keep('greekIn', 'B08c'),
  ...keep('giftLands', 'B12'), ...keep('giftOpens', 'B12'), ...keep('loaf1', 'B13'), ...keep('loaf2', 'B13'), ...keep('loaf3', 'B13'),
  // two cards: the pencil line through the first
  cue('strike', Math.min(at("don't", 60) - 0.05, S.B14 + 0.3) + 0.03, 'scratch', 11, 'a line is drawn through the first card', {n: 2, dur: 0.3, fi: 0.01, fo: 0.08}),
  ...keep('lettersMeet', 'B15'), ...keep('jamesUp', 'B15'),
  ...keep('knock1', 'B16a'), ...keep('knock2', 'B16a'), ...keep('knock3', 'B16a'), ...keep('hinge', 'B16b'),
  ...keep('pat1', 'B17'), ...keep('pat2', 'B17'), ...keep('shut', 'B17'),
  cue('writes', S.B22b + 0.05, 'write', 15, 'his pen runs along the line', {dur: S.B24a - S.B22b - 0.1, fi: 0.03, fo: 0.06}),
  ...keep('bread', 'B24c'), ...keep('taken', 'B24c'),
  cue('thumbOff', at('not', 117) - 0.02, 'skin', 14, 'the last page: her thumb slides off the small word in front', {from: 0.4, dur: 0.3, fi: 0.02, fo: 0.08}),
].sort((a, b) => a.t - b.t);

const ROOM = {slot: 'bed.street', db: 31, lp: 700, xf: 0.12} as const;
const WINTER = {slot: 'bed.chimney', hp: 300, db: 24, xf: 0.1} as const;
export const beds: Bed[] = [
  {...ROOM, from: OPEN_SHUT + 0.1, to: S.B04a, start: 14, what: "the reader's quiet room"},
  {slot: 'bed.street', from: S.B04a, to: S.B05a, db: 21, xf: 0.06, start: 5, what: 'a street of today, people walking by', shape: [[S.B04a, 0], [S.B04p, 0], [S.B04p + 0.3, -3], [S.B04b, -3], [S.B04b + 0.3, 0], [S.B05a, 0]]},
  {...ROOM, from: S.B05a, to: S.B06a, start: 10, what: "the reader's quiet room"},
  {...WINTER, from: S.B06a, to: S.B08b, what: 'wind at the window of the winter room'},
  {slot: 'bed.flame', from: S.B06b, to: S.B08b, db: 27, xf: 0.2, what: 'the small sounds of his candle'},
  {...ROOM, from: S.B08b, to: S.B08d, start: 18, what: "the reader's quiet room"},
  {...WINTER, from: S.B08d, to: S.B11, start: 6, what: 'his winter room: he looks up'},
  {slot: 'bed.flame', from: S.B08d, to: S.B11, db: 27, xf: 0.15, start: 3, what: 'his candle'},
  {...ROOM, from: S.B11, to: S.B16a, what: "the reader's quiet room and the plain home corner"},
  {slot: 'bed.rain', from: S.B16a, to: S.B16b, db: 19, xf: 0.06, what: 'rain on the yard'},
  {slot: 'bed.rain', from: S.B16b, to: (cues.find((c) => c.id === 'shut')?.t ?? S.B18) + 0.05, db: 23, xf: 0.06, lp: 4500, what: 'the same rain through the open door'},
  {slot: 'bed.flame', from: S.B16b, to: S.B18, db: 28, xf: 0.1, what: 'the clay lamp'},
  {slot: 'bed.rainin', from: cues.find((c) => c.id === 'shut')?.t ?? S.B18, to: S.B18, db: 26, xf: 0.06, what: 'the rain behind the shut door'},
  {slot: 'bed.rain', from: S.B18, to: S.B19, db: 19, xf: 0.06, start: 9, what: 'outside again: the full rain'},
  {slot: 'bed.wind', from: S.B19, to: S.B20a, db: 25, xf: 0.3, start: 6, what: 'the dark empty place of the three shadows: a low wind, no rain'},
  {...ROOM, from: S.B20a, to: S.B20b, start: 22, what: 'the ribbon of years: a quiet room'},
  {slot: 'bed.church', from: S.B20b, to: S.B22a, db: 25, xf: 0.1, what: 'the hush of a large church with people standing in it'},
  {...WINTER, db: 26, from: S.B22a, to: S.B24a, start: 12, what: 'his winter room again'},
  {slot: 'bed.flame', from: S.B22a, to: S.B24a, db: 27, xf: 0.1, start: 5, what: 'the candle on the desk'},
  {slot: 'bed.wind', from: hush[1], to: S.B24c, db: 22, xf: 0.9, start: 14, what: 'wind over the hill as the light comes; the crowd stands still'},
  {slot: 'bed.rain', from: S.B24c, to: S.B27b, db: 20, xf: 0.06, start: 3, what: 'the rain at the open door, easing as the bread is given', shape: [[S.B24c, 1], [at('gave', 102.5), 0], [S.B24e, -3], [S.B27b, -4]]},
  {slot: 'bed.flame', from: S.B24e, to: S.B27b, db: 28, xf: 0.1, start: 7, what: 'the lamp in the doorway'},
  {slot: 'bed.rain', from: S.B27b, to: S.B28a, db: 19, xf: 0.06, start: 12, what: 'the full rain at the shut door'},
  {slot: 'bed.flame', from: S.B28a, to: LAMP2, db: 25, xf: 0.08, start: 2, what: 'the clay lamp; its small crackle STOPS when the flame goes out'},
  {slot: 'bed.rainin', from: S.B28a, to: S.B28b, db: 26, xf: 0.1, start: 11, what: 'rain, far off, behind the shut door'},
  {...ROOM, from: S.B28b, to: DUR, start: 20, what: "the reader's quiet room; the end runs into frame 0"},
];
/** extra dB on all beds: everything steps back in the pause before "Alone" */
const WE = endOf('word', 36.5), AE = endOf('alone', 37.4);
export const bedShape: [number, number][] = [[0, 0], [WE - 0.15, 0], [WE + 0.05, -14], [AE, -14], [S.B08b, -4], [S.B08b + 0.3, 0], [DUR, 0]];

/* the music: nothing under the first line; the piano melody (track second 18.9) lands on "In 1522"; the rain night plays the mix WITHOUT the
   melody and steps back in the piece so that it reaches the piece's lift (track second 84.6) exactly at the hard silence; after the silence
   the lift itself; behind the shut door the melody is gone again; cut on the last second, unresolved. */
const MELODY_IN = 18.9, TRACK_LIFT = 84.6, V0 = endOf('front', 3.9) + 0.12, T0 = MELODY_IN - S.B05a + V0;
export const score = {
  dir: 'C:/Users/user/SFX_Library/music_scott_buckley_intervention', full: 'sb_intervention.mp3', bare: 'sb_intervention_nomelody.mp3',
  segs: [
    {v0: V0, v1: S.B16a, T0, mix: 'full', fi: 1.4, fo: 0.3},
    {v0: S.B16a, v1: S.B20b, T0: TRACK_LIFT - (hush[0] - S.B16a), mix: 'bare', fi: 0.3, fo: 0.3},
    {v0: S.B20b, v1: hush[0], T0: TRACK_LIFT - (hush[0] - S.B20b), mix: 'full', fi: 0.3, fo: 0.14},
    {v0: hush[1], v1: S.B27b, T0: TRACK_LIFT, mix: 'full', fi: 0.012, fo: 0.2},
    {v0: S.B27b, v1: DUR, T0: TRACK_LIFT + S.B27b - hush[1], mix: 'bare', fi: 0.2, fo: 0.25},
  ] as {v0: number; v1: number; T0: number; mix: 'full' | 'bare'; fi: number; fo: number}[],
  shape: [[0, 4], [S.B05a - 1, 4], [S.B05a + 1.5, 0], [S.B16a, 0], [S.B16a + 0.6, -1], [S.B20b, -1], [S.B20b + 0.6, 0], [hush[0], 0], [hush[1], -2], [S.B27b, -2], [S.B27b + 0.5, -3.5], [DUR, -3.5]] as [number, number][],
};
