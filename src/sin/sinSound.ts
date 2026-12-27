/* "Where did sin come from?" (sin): THE SOUND PLAN, keyed to the picture's own times (word times, CUT[n], the shots' constants).
   Nothing here is a typed second. A small number added to a word or a cut is the shot file's own offset, or the short way a sound
   takes after its action. Three things carry the film:
     - line 1 is the voice ALONE (nothing starts before HOOK_END);
     - every bird stops at once on "opened";
     - THE HARD SILENCE: from the end of "a new thing" to the cut to St Basil there is no bed, no effect and no music, only the
       quiet of a room under "Something left." (`hush`; tools/sfx_sin.py closes a gate over everything but the voice).
   Export for the mix:  npx tsx tools/sin_sound_export.ts  ->  src/data/sin_sound.json, read by tools/sfx_sin.py.

   `db` of a spot = how far its loudest 50 ms sits UNDER the voice's speech level as heard (10 to 14 = clear); the mix takes it 4 dB lower when
   it lands on a word. `db` of a bed = its average under the voice, before the 4 dB duck under every spoken word.
   `confirm: true` = the shot was still being changed when this was written: compare the time with the finished picture. (None is left: on
   2026-12-26 every such cue of shots 13 to 25 and 29 to 33 was set to the finished scene code, or taken out. On 2026-12-27 every cue
   was compared again with the redrawn picture, out/sin_v3.mp4. Later that day the shots were redrawn once more (the fifth draft): every
   cue was looked at again on clips of the new shots (out/sin/fix/SND2, sheets with the frame numbers on them), and the notes below say so.) */
import {foleyActions, type FoleyAction} from '../engine/sound/Foley';
import {CUT, SIN_FRAMES, at, endOf} from './sinTimes';

export const DUR = SIN_FRAMES / 30;
/** the hook sentence ends here: before it only the voice */
export const HOOK_END = endOf('sin', 2.5);
/** THE HARD SILENCE [from, to] */
export const hush: [number, number] = [endOf('thing', 60), CUT[26]];

/** the word times the shot files use (same names as in their W tables) */
const W = {
  test: at('test', 6), exactly: at('exactly'), warningEnd: endOf('warning', 21), tree: at('tree', 23), no: at('no', 26.8), refuse: at('refuse', 28), isnt: at("isn't", 29),
  serpent: at('serpent', 33), offered: at('offered', 33), shortcut: at('shortcut', 34), without: at('without', 36), god2: at('God', 37.2), he1: at('he', 41), ate: at('ate', 43), opened: at('opened', 45),
  themselves: at('themselves', 46.9), naked: at('naked', 48), ran: at('ran', 49), leaves: at('leaves', 49), ashamed: at('ashamed', 51), hid: at('hid', 53), hidEnd: endOf('them', 54), didnt2: at("didn't", 58), create: at('create', 59),
  explained: at('explained', 63), eyeA: at('eye', 64), not: at('not', 66), sight: at('sight', 69), gone: at('gone', 69), goneEnd: endOf('gone', 69), blocks: at('blocks', 73),
  death: at('death', 80),
  where: at('Where', 86), blamed: at('blamed', 88), andGod: at('and', 90), god36: at('God', 90), whom: at('whom', 91), youGave: at('you', 92), toBe: at('to', 92.5), meEnd: endOf('me', 93), clothed: at('clothed', 94), anyway: at('anyway', 94), sinEnd: endOf('sin', 96),
};

/** The lines of the shot files these times repeat (checked by tools/sin_sound_export.ts). `soft` files were still being changed:
 *  there a changed line is a warning, not a stop. */
export const MIRRORS: {file: string; line: string; soft?: boolean}[] = [
  {file: 'src/sin/SinOpen.tsx', line: 'turnLeaf={sm(tTest, tTest + 0.4, t)}'},
  {file: 'src/sin/SinOpen.tsx', line: "tDrop = at('exactly')"},
  {file: 'src/sin/SinOpen.tsx', line: 'dy = 0.5 * G * fall * fall'},
  {file: 'src/sin/SinShotsA.tsx', line: 'c01((t - (W.no - 0.62)) / 1.25)'},
  {file: 'src/sin/SinShotsA.tsx', line: 'const tip = sm(W.refuse - 0.1, W.refuse + 0.45, t)'},
  {file: 'src/sin/SinShotsB.tsx', line: 'const stir = sm(W.serpent - 0.1, W.serpent + 0.5, t), down = sm(W.serpent + 0.12, W.shortcut + 0.42, t)', soft: true},
  {file: 'src/sin/SinShotsB.tsx', line: 'const back = sm(W.without + 0.04, W.god2 + 0.22, t), kR = sm(W.without + 0.26, CUT[15] - 0.02, t)', soft: true},
  {file: 'src/sin/SinShotsB.tsx', line: 'const T_ON = 0.25, T_PULL = 0.36, T_SNAP = 0.62,', soft: true},
  {file: 'src/sin/SinShotsB.tsx', line: 'const take = sm(W.he1 - 0.14, CUT[17] + 0.1, t)', soft: true},
  {file: 'src/sin/SinShotsB.tsx', line: 'windup: 0.62, go: 1.0, contact: 1.52,', soft: true},
  {file: 'src/sin/SinShotsB.tsx', line: 'T_SNAP = W.leaves - CUT[20] - 0.06', soft: true},
  {file: 'src/sin/SinShotsB.tsx', line: 'Math.sin((Math.PI * c01(tau / 0.45)) * 2) ** 2', soft: true},
  {file: 'src/sin/SinShotsB.tsx', line: 'cover={W.themselves - 0.12}', soft: true},
  {file: 'src/sin/SinShotsB.tsx', line: 'cover={W.naked - 0.3}', soft: true},
  {file: 'src/sin/SinShotsB.tsx', line: 'const come = 1 - sm(CUT[21] - 0.3, CUT[21] + 0.8, t), down = sm(W.ashamed - 0.08, W.ashamed + 0.5, t), step = Math.sin((t - CUT[21]) * 9) * come', soft: true},
  {file: 'src/sin/SinShotsB.tsx', line: 'const tIn = W.didnt2 - 0.08, tOn = W.create, tOff = W.create + 0.46,', soft: true},
  {file: 'src/sin/SinBasil.tsx', line: 'land = WD.explained - 0.04, writeEnd = WD.eyeA - 0.27;'},
  {file: 'src/sin/SinBasil.tsx', line: 'const up0 = WD.eyeA, up1 = up0 + 0.46, lo0 = up1 + 0.2, lo1 = lo0 + 0.4, ir0 = lo1 + 0.12, ir1 = ir0 + 0.3'},
  {file: 'src/sin/SinBasil.tsx', line: 'arm={ease((t - (WD.not - 0.2)) / 0.75)}'},
  {file: 'src/sin/SinBasil.tsx', line: 'const away = seg(t, WD.sight - 0.24, WD.sight + 0.2) * (1 - seg(t, WD.gone - 0.24, WD.gone + 0.2))'},
  {file: 'src/sin/SinShotsC.tsx', line: 'const t0 = W.something - 0.3, t1 = W.blocks + 0.3', soft: true},
  {file: 'src/sin/SinShotsC.tsx', line: 'sm(W.death + 0.15, CUT[34] - 0.1, t)', soft: true},
  {file: 'src/sin/SinShotsD.tsx', line: 'const T_STOP = W.where + 0.5;'},
  {file: 'src/sin/SinShotsD.tsx', line: '0.011 * Math.sin((t - CUT[34]) * 2 * Math.PI * 1.8) * going'},
  {file: 'src/sin/SinShotsD.tsx', line: 'const out = sm(CUT[36] + 0.04, W.blamed + 0.2, t), up = sm(W.andGod - 0.14, W.god36 + 0.06, t)'},
  {file: 'src/sin/SinShotsD.tsx', line: 'const open = sm(W.whom - 0.02, W.youGave + 0.06, t), sink = sm(W.toBe + 0.1, W.meEnd + 0.1, t)'},
  {file: 'src/sin/SinShotsD.tsx', line: 'const draw = sm(W.clothed - 0.12, W.anyway + 0.06, t), hold38 = sm(W.anyway - 0.11, W.anyway + 0.34, t)'},
];

/* ------------------------------------------------------------------ when the picture shows it */
/** the first frame that shows what happens at second `t` (a sound set on `t` itself could come up to a frame before its picture) */
const frame = (t: number) => Math.ceil(t * 30 - 1e-6) / 30;
/** a move of the scene code that eases from second `a` to second `b`: the first frame past the share `k` of its time. At a fifth
 *  of its time an eased move has gone 6 % of its way: that is where the eye first sees it go. */
const under = (a: number, b: number, k = 0.2) => frame(a + k * (b - a));

/* ------------------------------------------------------------------ the feet in the grass */
const act = (ts: number[], slot: string, id: string): FoleyAction[] => ts.map((t) => ({t, slot, id} as unknown as FoleyAction));
/** the light walks between the trees (shots 34 and 35): 1.8 steps a second, and it stops on "Where are you?" */
export const T_STOP = W.where + 0.5;
const PACE = 1.8;
const godSteps = Array.from({length: 12}, (_, n) => CUT[34] + (n + 0.5) / PACE).filter((t) => t < T_STOP - 0.3);
export const steps = {
  shift: [W.refuse + 0.15, W.isnt + 0.2],
  // shot 20 (redrawn 2026-12-27): Eve runs in; her body rises and falls twice in 0.45 s, and she stands on the second fall
  runIn: [frame(CUT[20] + 0.225), frame(CUT[20] + 0.45)],
  // shot 21: the heads bob with sin(9 t) as the two come in: the two beats before they stand still
  halt: [frame(CUT[21] + Math.PI / 18), frame(CUT[21] + Math.PI / 6)],
  god: godSteps,
};
const kept = foleyActions([act(steps.shift, 'step.shift', 'shift'), act(steps.runIn, 'step.run', 'runIn'), act(steps.halt, 'step.run', 'halt'), act(steps.god, 'step.grass', 'god')], {hookEnd: HOOK_END, dur: DUR});
export const foleyReport = kept.report;
const heard = (id: string) => kept.actions.filter((a) => a.id === id).map((a) => a.t);

/* ------------------------------------------------------------------ what is seen */
export type Cue = {id: string; /** when the thing happens in the picture */ at: number; /** when it is heard (never before `at`) */ t: number; slot: string; n?: number; db: number; /** seconds into the clip to start */ from?: number; dur?: number; fi?: number; fo?: number;
  lp?: number; /** -1 left to 1 right, or [at its start, at its end] */ pan?: number | [number, number]; confirm?: true; seen: string};
const T_DROP = frame(W.exactly + 0.21) /* it lets go on "exactly" and falls 0.21 s: first seen on the ground on frame 276 */, T_BEE = frame(W.no - 0.57), T_STEM = frame(CUT[15] + 0.65), T_BITE = Math.max(CUT[17] + 1.52, W.ate), T_LEAF = frame(W.leaves);
// (2026-12-27, measured on out/sin_v3.mp4 after the shots were redrawn) the bee's head is in the picture from frame 792; the stem is seen broken from 1161; the fig leaf is off its branch from 1494
/** the snake's coils and head (shots 13, 14), the hands when they clear the leaves (14, 16), the two sinking (21) */
const T_COILS = under(W.serpent - 0.1, W.serpent + 0.5), T_HEAD = under(W.serpent + 0.12, W.shortcut + 0.42), T_BACK = under(W.without + 0.04, W.god2 + 0.22, 0.25);
const T_HAND_E = under(W.without + 0.26, CUT[15] - 0.02, 0.25), T_HAND_A = under(W.he1 - 0.14, CUT[17] + 0.1, 0.48), T_SINK = under(W.ashamed - 0.08, W.ashamed + 0.5);
/** the fly of shot 24: whole inside the frame, down on the fruit, off it */
const FLY = {in: under(W.didnt2 - 0.08, W.create, 0.4), on: frame(W.create), off: frame(W.create + 0.49)};   // first seen on frame 1764, off the fruit on 1786
/** the bough of shot 33 (its leaves curl from W.death + 0.15 to CUT[34] - 0.1, the tip first): most leaves curling at once; the last ones, by the cut */
const T_CURL = under(W.death + 0.15, CUT[34] - 0.1, 0.36), T_LAST = under(W.death + 0.15, CUT[34] - 0.1, 0.585);
/** the two holding themselves (shot 19): the first frame with a hand out of the leaves (Eve 1415, Adam 1442) */
const T_ARMS_E = frame(W.themselves + 0.05), T_ARMS_A = frame(W.naked - 0.13);
/** St Basil's left arm: into the picture (2004), drawn back for "sight" (seen to go from 2071), over the lamp again for "gone" (from 2090) */
const T_SLEEVE = frame(W.not + 0.12), T_SL_BACK = under(W.sight - 0.24, W.sight + 0.2), T_SL_DOWN = under(W.gone - 0.24, W.gone + 0.2, 0.25);
/** Adam's arm: out of the leaves (2670), open to God (2706), open again in shot 37 (2759), down into the leaves (2790) */
const T_ARM = {out: frame(W.blamed - 0.03), up: frame(W.andGod - 0.06), open: frame(W.whom + 0.12), down: frame(W.toBe + 0.25)};
/** the garments of shot 38: Eve draws the corner of hers up to her shoulder (seen to go from 2827), Adam lifts his a little nearer (from 2844) */
const T_HIDE_E = under(W.clothed - 0.12, W.anyway + 0.06), T_HIDE_A = under(W.anyway - 0.11, W.anyway + 0.34);
const PEN = {land: W.explained - 0.04, stop: W.eyeA - 0.27, up: W.eyeA, lo: W.eyeA + 0.66, iris: W.eyeA + 1.18};
const CUES: Cue[] = [
  // shots 2 to 10: the garden at ease
  {id: 'leaf', at: under(W.test, W.test + 0.4), t: under(W.test, W.test + 0.4), slot: 'leafturn', db: 11, dur: 0.5, fo: 0.2, seen: 'shot 2: one leaf by the still hand turns over'},
  // no sound for the hand of shots 1 and 2 (it moves in the air and touches nothing) nor for the fruit's small sway.
  {id: 'drop', at: T_DROP, t: T_DROP, slot: 'drop', db: 20, dur: 0.16, fi: 0.004, fo: 0.08, pan: 0.1, seen: 'shot 3: the one drop of juice lands beside the bitten fruit, on the word "exactly"'},
  {id: 'birdsUp', at: CUT[4] + 0.05, t: CUT[4] + 0.06, slot: 'grassup', db: 13, dur: 0.55, fo: 0.25, pan: 0.15, seen: 'shot 4: two birds go up out of the far meadow'},
  {id: 'oneBird', at: W.warningEnd, t: W.warningEnd + 0.03, slot: 'birdcall', db: 15, dur: 0.44, fo: 0.08, pan: -0.25, seen: 'shot 8: the tree stands apart; one bird, outside the picture'},
  // no sound for the leafy spray in shot 9: since 2026-12-27 Adam's hand is not on the tree; he only listens, and no branch moves
  {id: 'bee', at: T_BEE, t: T_BEE, slot: 'bee', db: 13, dur: 1.0, fi: 0.2, fo: 0.3, pan: [0.5, -0.5], seen: 'shot 10: a bee crosses in front of the fruit, right to left'},
  // no sound in shots 6 and 7: the arms open in the air above the grass
  // shot 11
  ...heard('shift').map((t, i): Cue => ({id: `shift${i + 1}`, at: t, t, slot: 'step.grass', n: 3 + i, db: 16, dur: 0.3, fi: 0.008, fo: 0.15, pan: i ? 0.2 : -0.2, seen: i ? 'shot 11: Adam leans (his weight moves in the grass)' : "shot 11: Eve's weight moves in the grass; nobody walks"})),
  // shots 13 to 17
  {id: 'coils', at: T_COILS, t: T_COILS, slot: 'scales', n: 1, db: 13, dur: 0.36, fi: 0.05, fo: 0.12, seen: 'shot 13: the coils draw together round the branch (scales on bark)'},
  {id: 'slide', at: T_HEAD, t: T_HEAD, slot: 'scales', n: 3, db: 13, dur: 0.64, fi: 0.08, fo: 0.2, seen: 'shot 13: the head comes down along the bark'},
  {id: 'drawBack', at: T_BACK, t: T_BACK, slot: 'scales', n: 2, from: 0.2, db: 15, dur: 0.55, fi: 0.05, fo: 0.2, pan: 0.2, seen: 'shot 14: the serpent draws back'},
  {id: 'handUp', at: T_HAND_E, t: T_HAND_E, slot: 'handleaf', n: 1, db: 13, dur: 0.6, fi: 0.05, fo: 0.25, seen: "shot 14: Eve's hand rises out of the leaves"},
  {id: 'stem', at: T_STEM, t: T_STEM, slot: 'snap', db: 10, dur: 0.15, fi: 0.003, fo: 0.06, seen: 'shot 15: the stem of the fruit gives'},
  {id: 'springs', at: T_STEM + 1 / 30, t: T_STEM + 1 / 30, slot: 'spring', db: 13, dur: 0.6, fo: 0.3, seen: 'shot 15: the branch springs back'},
  {id: 'adamHand', at: T_HAND_A, t: T_HAND_A, slot: 'handleaf', n: 2, db: 20, dur: 0.6, fo: 0.25, seen: "shot 16: Adam's hand comes up out of the leaves"},
  // no breath in shot 17: Adam's mouth stays shut, his shoulders are under the leaves, and at the wind-up only the fruit sinks and his head turns; nothing in the picture reads as a breath
  {id: 'bite', at: frame(CUT[17] + 1.52), t: frame(T_BITE), slot: 'bite', db: 9, dur: 0.18, fi: 0.004, fo: 0.08, seen: 'shot 17: one soft bite, on the word "ate"'},
  // shot 19 (2026-12-27: the arms are new)
  {id: 'armsEve', at: T_ARMS_E, t: T_ARMS_E, slot: 'handleaf', n: 1, from: 0.1, db: 16, dur: 0.38, fi: 0.04, fo: 0.18, pan: -0.1, seen: "shot 19: Eve's arms come up out of the leaves and close round her (she holds herself)"},
  {id: 'armsAdam', at: T_ARMS_A, t: T_ARMS_A, slot: 'handleaf', n: 2, db: 16, dur: 0.38, fi: 0.04, fo: 0.18, pan: 0.1, seen: "shot 19: Adam's arms come up out of the leaves and close round him (he holds himself)"},
  // shots 20, 21, 24
  ...heard('runIn').map((t, i): Cue => ({id: `runIn${i + 1}`, at: t, t, slot: 'step.run', n: 1 + i, db: 15 + i, dur: 0.3, fi: 0.006, fo: 0.14, pan: i ? 0.1 : 0.3, seen: i ? 'shot 20: her second step; she stands at the fig tree' : 'shot 20: Eve runs in from the right: her first step in the grass and leaves'})),
  {id: 'tear', at: T_LEAF, t: T_LEAF, slot: 'tear', db: 10, dur: 0.42, fi: 0.006, fo: 0.2, seen: 'shot 20: the fig leaf tears off its branch'},
  // no breath in shot 20: Eve's mouth stays shut and her head goes down after the leaf; nothing in the picture reads as a breath
  ...heard('halt').map((t, i): Cue => ({id: `halt${i + 1}`, at: t, t, slot: 'step.run', n: 2 - i, db: 13 + i, dur: 0.3, fo: 0.12, seen: i ? 'shot 21: the last step among the trees; then they stop dead' : 'shot 21: a step among the trees'})),
  {id: 'sinkDown', at: T_SINK, t: T_SINK, slot: 'duck', db: 13, dur: 0.55, fo: 0.25, seen: 'shot 21: the two sink down behind the leaves'},
  {id: 'flyIn', at: FLY.in, t: FLY.in, slot: 'fly', from: 0.42, db: 13, dur: FLY.on - FLY.in, fi: 0.12, fo: 0.02, pan: [0.5, 0], seen: 'shot 24: a fly comes in and settles on the bitten fruit (its hum stops as it lands)'},
  {id: 'flyOff', at: FLY.off, t: FLY.off, slot: 'fly', from: 0.55, db: 14, dur: 0.42, fi: 0.02, fo: 0.25, pan: [0, -0.5], seen: 'shot 24: the fly leaves'},
  // shots 26 to 28: St Basil's table
  {id: 'writes', at: PEN.land, t: PEN.land + 0.01, slot: 'penwrite', db: 11, dur: PEN.stop - PEN.land, fo: 0.05, seen: 'shot 26: his reed pen writes the last letters of a line'},
  {id: 'lidUp', at: PEN.up, t: PEN.up + 0.01, slot: 'penline', n: 1, db: 11.5, dur: 0.4, fo: 0.05, seen: 'shot 26: the pen draws the upper lid of an eye'},
  {id: 'lidLow', at: PEN.lo, t: PEN.lo + 0.01, slot: 'penline', n: 2, db: 11, dur: 0.38, fo: 0.05, seen: 'shot 26: the pen draws the lower lid'},
  {id: 'iris', at: PEN.iris, t: PEN.iris + 0.02, slot: 'penline', n: 3, db: 11, dur: 0.26, fo: 0.05, seen: 'shot 27: the pen draws the round of the eye'},
  {id: 'sleeve', at: T_SLEEVE, t: T_SLEEVE, slot: 'sleeve', db: 12, dur: 0.5, fi: 0.06, fo: 0.2, pan: [-0.4, -0.1], seen: 'shot 27: his left arm and its sleeve come in over the page and take the lamp light away'},
  // no flame flutter in shot 28: no flame is in the picture. What is seen is his arm: it draws back on "sight" and comes over the page again on "gone"
  {id: 'sleeveBack', at: T_SL_BACK, t: T_SL_BACK, slot: 'sleeve', from: 0.3, db: 14, dur: 0.24, fi: 0.04, fo: 0.12, pan: [-0.1, -0.4], seen: 'shot 28: his arm draws back on "sight"; the light comes on the eye'},
  {id: 'sleeveDown', at: T_SL_DOWN, t: T_SL_DOWN, slot: 'sleeve', from: 0.55, db: 14, dur: 0.26, fi: 0.04, fo: 0.12, pan: [-0.4, -0.1], seen: 'shot 28: his arm comes over the page again on "gone"'},
  // shots 29 to 33: the grey garden
  {id: 'dryLeaf', at: frame(W.blocks + 0.3), t: frame(W.blocks + 0.3) + 0.01, slot: 'dryleaf', db: 13, dur: 0.19, fi: 0.004, fo: 0.08, seen: 'shot 30: a dry leaf comes to rest on the ground'},
  // no breath in shot 32: Adam's mouth stays shut, his shoulders are under the leaves and his head has already come to rest; nothing in the picture reads as a breath
  // no crow in shot 33: no bird is in the picture, and the birds that stopped on "opened" must stay silent until one sings again in shot 39
  {id: 'wither1', at: T_CURL, t: T_CURL, slot: 'wither', n: 1, db: 15, dur: 0.42, fi: 0.04, fo: 0.2, seen: 'shot 33: the cut bough withers; its leaves dry and curl'},
  {id: 'wither2', at: T_LAST, t: T_LAST, slot: 'wither', n: 2, from: 0.42, db: 18, dur: 0.35, fi: 0.04, fo: 0.12, seen: 'shot 33: the last leaves of the cut bough curl'},
  // shots 34 to 41: the evening
  ...heard('god').map((t, i): Cue => ({id: `coming${i + 1}`, at: t, t, slot: 'step.grass', n: 1 + (i % 5), db: 16 - i, dur: 0.45, fi: 0.006, fo: 0.2, lp: 2600 + 700 * i, seen: 'shots 34 and 35: the light walks nearer between the trees: unhurried steps in the grass, a little closer each time, until it stops'})),
  {id: 'armOut', at: T_ARM.out, t: T_ARM.out, slot: 'figleaf', n: 1, db: 12, dur: 0.5, fo: 0.25, seen: "shot 36: Adam's arm comes out of the fig leaves and points at Eve"},
  {id: 'armUp', at: T_ARM.up, t: T_ARM.up, slot: 'figleaf', n: 2, db: 14, dur: 0.45, fo: 0.22, seen: 'shot 36: the arm swings away from her and opens upward, palm up, to God; the leaves under it move'},
  {id: 'armOpen', at: T_ARM.open, t: T_ARM.open, slot: 'figleaf', n: 2, from: 0.4, db: 16, dur: 0.42, fi: 0.04, fo: 0.22, seen: 'shot 37: the pointing arm opens upward again on "whom You gave"'},
  {id: 'armDown', at: T_ARM.down, t: T_ARM.down, slot: 'figleaf', n: 1, from: 0.3, db: 16, dur: 0.45, fi: 0.05, fo: 0.2, seen: 'shot 37: the arm sinks into the leaves'},
  // no 'breathShort': shot 37 is Adam alone, and a breath from someone outside the picture is a sound nobody sees
  // shot 38 (redrawn 2026-12-27: the giving of the garments; before, a hand moved on a sleeve)
  {id: 'hideEve', at: T_HIDE_E, t: T_HIDE_E, slot: 'hide', db: 12, dur: 0.8, fi: 0.04, fo: 0.35, pan: 0.2, seen: 'shot 38: Eve draws the corner of the folded hide up to her shoulder'},
  {id: 'hideAdam', at: T_HIDE_A, t: T_HIDE_A, slot: 'hide', from: 0.75, db: 17, dur: 0.4, fi: 0.05, fo: 0.2, pan: -0.25, seen: 'shot 38: Adam lifts his folded hide a little nearer'},
  {id: 'birdAgain', at: W.sinEnd, t: W.sinEnd + 0.03, slot: 'birdcall', db: 13, dur: 0.42, fo: 0.08, pan: 0.25, seen: 'shot 39: the dark draws back; one bird sings again, outside the picture'},
];
export const cues: Cue[] = CUES.sort((a, b) => a.t - b.t);

/* ------------------------------------------------------------------ the places */
export type Bed = {slot: string; from: number; to: number; db: number; xf: number; /** seconds into the recording to start */ start?: number; lp?: number; pan?: number; /** extra dB over the video's clock, straight lines */ shape?: [number, number][]; what: string};
const AIR = HOOK_END + 0.02;
export const beds: Bed[] = [
  // the morning
  {slot: 'bed.breeze', from: AIR, to: W.opened, db: 22, xf: 0.06, what: 'a light breeze in the grass; it drops while she is warned and swells once in shot 12. The recording has far meadow birds in it, so it stops with the birds',
    shape: [[AIR, -15], [AIR + 0.27, 0], [CUT[3] - 0.05, 0], [CUT[3] + 0.15, -5], [CUT[4] - 0.05, -5], [CUT[4] + 0.1, 0], [CUT[9] - 0.2, 0], [CUT[9] + 0.4, -6], [CUT[11], -4], [CUT[12], 1], [CUT[12] + 1.3, 3], [CUT[13], -1], [CUT[17], -4], [W.opened, -4]]},
  {slot: 'bed.birds', from: AIR, to: W.opened, db: 25, xf: 0.03, start: 2.6, what: 'the birds of the first morning; thinner from the tree on, far off once the serpent speaks, and ALL of them stop at once on "opened"',
    shape: [[AIR, -20], [AIR + 0.25, -2], [CUT[3] - 0.05, -2], [CUT[3] + 0.15, -9], [CUT[4] - 0.05, -9], [CUT[4] + 0.1, 1], [CUT[8] - 0.2, 1], [CUT[8] + 0.3, -9], [CUT[11] - 0.3, -9], [CUT[12], -3], [CUT[13], -3], [W.offered, -8], [CUT[17], -8], [CUT[17] + 1.9, -6], [CUT[18] - 0.2, 3], [W.opened, 3]]},
  {slot: 'bed.stream', from: CUT[4], to: CUT[8], db: 25, xf: 0.2, pan: 0.2, what: 'the small stream in the meadow'},
  {slot: 'bed.bees', from: CUT[9], to: CUT[11], db: 25, xf: 0.4, what: 'a low hum of bees in the leaves'},
  // the grey garden
  {slot: 'bed.wind', from: W.opened - 0.1, to: hush[0] + 0.1, db: 24, xf: 0.7, what: 'wind in the trees (no bird in this recording): it comes up as the colour goes, moves the leaves they hide in, and is cut off with the word "thing"',
    shape: [[W.opened, -4], [CUT[21], 0], [W.hid, 2], [W.hidEnd, 0], [CUT[23], -3], [hush[0], -3]]},
  // St Basil's room
  {slot: 'bed.flame', from: CUT[26], to: CUT[29], db: 23, xf: 0.3, what: "the small sounds of a lamp flame in a quiet room"},
  // the grey garden again
  {slot: 'bed.wind', from: CUT[29], to: CUT[34], db: 25, xf: 0.4, start: 26, what: 'low wind over the grey garden'},
  // the evening
  {slot: 'bed.evening', from: CUT[34], to: DUR, db: 22, xf: 0.5, start: 14, what: 'the cool of the day: evening wind in grass and leaves; it holds its breath while the question is asked, and comes back lighter',
    shape: [[CUT[34], 0], [W.where, 0], [T_STOP, -8], [CUT[36] - 0.15, -8], [CUT[36] + 0.5, -2], [CUT[38], -2], [CUT[39], 0], [DUR, 0]]},
  {slot: 'bed.birds', from: CUT[40], to: DUR, db: 26, xf: 1, start: 22, what: 'a few birds, far off, as the shadow shrinks; the end runs into the first frame'},
];
/** extra dB on all beds, straight lines between the points */
export const bedShape: [number, number][] = [[0, 0], [T_BITE - 0.5, 0], [T_BITE - 0.05, -3], [T_BITE + 0.25, -3], [T_BITE + 0.8, 0], [DUR, 0]];

/* ------------------------------------------------------------------ the score
   Made 2026-12-26 (docs/sin/score_pick.md): the third take, a kalimba that never stops with a viola and a bass clarinet over it.
   The file's own clock is the video's clock (onset 0, lands 0): its long notes enter at 13.4 s, on the cut to "God walking", and
   leave at 88.5 s, on the cut to the pointing finger; the kalimba alone carries the end into the kalimba alone of the start. */
export const score = {
  file: 'public/sfx_lib/scores/sin_score2_v1.mp3',
  onset: 0, lands: 0,
  /** dB over the video's clock */
  shape: [
    [0, -34], [HOOK_END, -34], [CUT[2] + 0.9, 1], [CUT[4], 3], [CUT[5], 3], [CUT[5] + 1.5, 0], [CUT[9], -3], [CUT[13], 0], [T_BITE - 0.6, 0], [T_BITE - 0.08, -9], [T_BITE + 0.4, -9], [CUT[18] + 0.4, -3], [CUT[23], -3],
    [hush[0] - 0.02, -5], [hush[0] + 0.04, -80], [hush[1], -80], [CUT[27], -5], [CUT[29], -3], [CUT[34], -3], [W.where - 0.1, -10], [CUT[36] - 0.2, -10], [CUT[36] + 0.6, 3], [DUR, 3],
  ] as [number, number][],
};
