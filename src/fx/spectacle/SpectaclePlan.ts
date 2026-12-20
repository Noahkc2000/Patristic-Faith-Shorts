/* THE ONE SPECTACLE BEAT: plan and budget (Ultra T26, 2026-12-20, Christian channel; opt-in; pure maths).

   A video gets ONE moment that people remember. It is planned at SCRIPT time, it has a shape (a quiet beat, the turn,
   the peak ON a word, a held result), it uses at most three effect layers at its peak, and everything round it is
   calm so that it stands out. This file holds the five recipes as data, the timing of a spectacle, and the check
   that keeps them rare and reverent. The drawings are in Spectacle.tsx. */

export type SpectacleKind = 'lightReveal' | 'transformation' | 'scaleReveal' | 'morph' | 'zoomThrough';
export type SpectacleRecipe = {
  says: string;
  /** use it when the script says ... */ useWhen: string[];
  /** never use it for ... */ never: string[];
  /** whole length in seconds, [shortest, longest] */ dur: [number, number];
  /** the quiet beat before, seconds */ hush: number;
  /** the turn itself (the change), seconds: [normal, reverent] */ turn: [number, number];
  /** the result is HELD this long after the peak, seconds (never under 0.8 = 24 frames) */ hold: number;
  /** may the THING that changes be a holy figure? */ holySubject: boolean;
  /** layers this recipe may put on at its peak (the budget is three) */ layers: string[];
  camera: string; sound: string;
  /** where it is built */ built: string;
};
export const SPECTACLE: Record<SpectacleKind, SpectacleRecipe> = {
  lightReveal: {
    says: 'something hidden is shown by light arriving: a door opens, a stone is rolled away, clouds part, a lamp is uncovered',
    useWhen: ['the resurrection morning, the open tomb', 'a vision, a voice from heaven, the Transfiguration (light from behind the WHOLE figure)', 'a truth uncovered: a scroll opened, a veil torn', 'a dark room when the door opens'],
    never: ['as decoration on an ordinary shot', 'as a ring, disc or glow centred on a head (it reads as a halo)', 'twice in one video', 'with a white-out longer than 4 frames'],
    dur: [2.4, 5], hush: 0.6, turn: [0.9, 1.4], hold: 1.0, holySubject: true,
    layers: ['rays from the opening', 'a broad bloom at the opening', 'a warm lift of the whole picture'],
    camera: 'a slow push toward the opening that ARRIVES 2 to 4 frames before the peak, then holds 20 frames; never a punch-in on a holy figure',
    sound: 'the room tone thins for the quiet beat (0.55 s); a soft rising air and one clear bell-like tone on the peak; no deep hit',
    built: 'src/fx/spectacle/Spectacle.tsx <LightReveal>',
  },
  transformation: {
    says: 'the SAME place or thing becomes different in front of the eyes: night to morning, storm to calm, sick to well, water to wine, withered to green',
    useWhen: ['a healing, a calming, a change of state the script names', 'time passing over one place (night to dawn, winter to spring)', 'before and after of one object, in the identical frame'],
    never: ['as a plain crossfade (the change must have a FRONT that travels across the picture)', 'between two different framings', 'on a face in close-up (a face changes by acting, not by an effect)', 'to show a holy figure turning into something'],
    dur: [2.5, 5], hush: 0.5, turn: [1.1, 1.6], hold: 1.0, holySubject: false,
    layers: ['the travelling front (soft edge)', 'a thin light on the front', 'small motes just behind the front'],
    camera: 'LOCKED or a very slow drift: the frame must be identical before and after so that only the change reads',
    sound: 'the first place\'s sound gives way to the second\'s as the front passes (wind to stillness, night insects to birds); no whoosh',
    built: 'src/fx/spectacle/Spectacle.tsx <Transformation>',
  },
  scaleReveal: {
    says: 'how big (or how small) something really is: start on a person or a detail and pull back until the whole is seen',
    useWhen: ['the Temple, the city wall, the army, the sea, the crowd of five thousand, the stars', 'one person against something vast ("who am I?")', 'a small thing that turns out to be part of a huge one'],
    never: ['when there is nothing in the frame to give the size (keep a PERSON in view from start to end)', 'faster than a crane can travel (3.5 m/s) unless it is a deliberate jump of scale', 'ending on an empty wide shot (the eye must still find the person)'],
    dur: [3, 5], hush: 0.4, turn: [1.8, 2.4], hold: 1.0, holySubject: true,
    layers: ['the pull-back itself', 'air between the camera and the far parts', 'one size label'],
    camera: 'a pull-back whose zoom changes at an even rate (each half second shows the same share more); it settles on the word',
    sound: 'the close sound (cloth, breath) opens into the place (wind, far crowd); a long soft swell that ends on the word',
    built: 'src/fx/spectacle/SpectaclePlan.ts scaleRevealCam + the camera standard',
  },
  morph: {
    says: 'this BECOMES that: two things the script says are the same thing in another form',
    useWhen: ['a symbol and what it stands for (the lamb and the Lamb is said in WORDS, not morphed)', 'an object across time (a scroll to a book, a seed to a tree)', 'a number becoming its picture'],
    never: ['a holy figure as either end', 'two things that only look alike', 'more than once in a video', 'slower than 0.7 s (it turns into a melt)'],
    dur: [1.8, 4], hush: 0.4, turn: [0.5, 0.7], hold: 1.0, holySubject: false,
    layers: ['the outline that changes', 'a ring of light at the half-way moment'],
    camera: 'locked; both things the same size and place in the frame',
    sound: 'one soft two-tone chime across the change',
    built: 'src/creative/MorphObject.tsx <MorphShape> / <MorphSwap>, timed by spectacleTimes',
  },
  zoomThrough: {
    says: 'a jump of scale THROUGH a real opening: into a window, a letter, an eye of a needle, a map, a seed',
    useWhen: ['from a map into the town, from the town into the house', 'into the page of a scroll to the scene it tells', 'from the sky down to one person'],
    never: ['through a holy figure or toward a holy face', 'without a real opening to pass through', 'more than three levels', 'more than once in a video'],
    dur: [2.1, 4.5], hush: 0.3, turn: [1.0, 1.2], hold: 0.9, holySubject: false,
    layers: ['the levels themselves', 'short speed streaks while passing', 'a soft edge on the opening'],
    camera: 'the zoom IS the camera: nothing else moves; it lands still',
    sound: 'a breath of air that rises while passing and stops dead on arrival',
    built: 'src/creative/ZoomThrough.tsx <ZoomThrough>, timed by spectacleTimes',
  },
};

export type SpectaclePlan = {
  kind: SpectacleKind;
  /** the second its PEAK lands on (the start of the key word) */ at: number;
  /** what changes, in the script's own words: a spectacle with no reason is decoration */ why: string;
  /** a holy figure is in the shot (the reverent version is used) */ holy?: boolean;
  /** the thing that changes IS a holy figure (only some recipes allow it) */ holySubject?: boolean;
  /** seconds of the turn, if not the recipe's own */ turn?: number;
  /** seconds the result is held */ hold?: number;
  /** the effect layers on at the peak (default: the recipe's) */ layers?: string[];
  /** brightest flash of the whole picture, 0..1 (default 0.3; a holy shot is capped at 0.35) */ flash?: number;
  /** shake at the peak in px (a holy shot: none) */ shake?: number;
};
export type SpectacleTimes = {t0: number; hush0: number; turn0: number; peak: number; held: number; end: number; holy: boolean};
/** The times of a spectacle, counted back from the word its peak lands on. */
export const spectacleTimes = (p: SpectaclePlan): SpectacleTimes => {
  const R = SPECTACLE[p.kind], turn = p.turn ?? R.turn[p.holy ? 1 : 0], hold = Math.max(0.8, p.hold ?? R.hold);
  const turn0 = p.at - turn, hush0 = turn0 - R.hush;
  return {t0: hush0, hush0, turn0, peak: p.at, held: p.at + hold, end: p.at + hold, holy: !!p.holy};
};
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const smooth = (x: number) => { const k = clamp01(x); return k * k * (3 - 2 * k); };
/** slow in, slow out, a little faster in the middle: the curve of every turn (never linear, never a pop) */
export const turnEase = (x: number) => { const k = clamp01(x); return k * k * k * (k * (6 * k - 15) + 10); };
/** Where a spectacle is at second t.
    hush  0..1  how deep the quiet beat is (rises before the turn, gone by the peak)
    k     0..1  how far the change has come (0 before, 1 from the peak on)
    glow  0..1  the short pulse round the peak (up over the last third of the turn, never under 0.4 s; down over 0.5 s, 0.8 s when holy)
    rest  0..1  1 while the result is held */
export const spectacleAt = (T: SpectacleTimes, t: number) => {
  const turn = T.peak - T.turn0, k = turnEase((t - T.turn0) / turn);
  const hush = t < T.turn0 ? smooth((t - T.hush0) / Math.max(0.05, T.turn0 - T.hush0)) : 1 - smooth((t - T.turn0) / (turn * 0.6));
  const rise = Math.max(0.4, turn * 0.34), up = smooth((t - (T.peak - rise)) / rise), down = 1 - smooth((t - T.peak) / (T.holy ? 0.8 : 0.5));
  return {hush: clamp01(hush), k, glow: clamp01(Math.min(up, down)), rest: t >= T.peak && t <= T.held ? 1 : 0};
};

/* ------------------------------------------------------------------ the pull-back of a scale reveal ------------------------------------------------------------------ */
type V3 = [number, number, number];
type Cam = {pos: V3; target: V3; fov: number; far?: number};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** A pull-back from a close view to a wide one in which the picture grows at an EVEN rate: the camera's distance from
    the subject is interpolated as a ratio (each tenth of the move shows the same share more), not as metres, so it
    does not crawl at the start and rush at the end. `keep` = the subject's place; the camera keeps looking at a point
    that slides from the close target to the wide one IN STEP WITH THE METRES travelled (while the camera is still near,
    its aim stays on the person; a target that slid evenly in time would swing the near view wildly).
    `drift` (opt-in, share of the distance a second, try 0.02): after the peak the camera keeps easing away a little,
    so the held result is never a frozen frame. */
export const scaleRevealCam = (t: number, a: {t0: number; t1: number; detail: Cam; wide: Cam; keep: V3; drift?: number}): Cam => {
  const k = turnEase((t - a.t0) / (a.t1 - a.t0));
  const off = (c: Cam): V3 => [c.pos[0] - a.keep[0], c.pos[1] - a.keep[1], c.pos[2] - a.keep[2]], len = (v: V3) => Math.hypot(v[0], v[1], v[2]) || 1e-6;
  const A = off(a.detail), B = off(a.wide), dA = len(A), dB = len(B), after = Math.max(0, t - a.t1);
  const d = dA * Math.pow(dB / dA, k) * (1 + (a.drift ?? 0) * (1 - Math.exp(-after / 1.6)) * 1.6), m = Math.min(1, Math.max(0, (dA * Math.pow(dB / dA, k) - dA) / (dB - dA || 1)));
  const dir: V3 = [lerp(A[0] / dA, B[0] / dB, k), lerp(A[1] / dA, B[1] / dB, k), lerp(A[2] / dA, B[2] / dB, k)], dl = len(dir);
  return {pos: [a.keep[0] + (dir[0] / dl) * d, a.keep[1] + (dir[1] / dl) * d, a.keep[2] + (dir[2] / dl) * d],
    target: [lerp(a.detail.target[0], a.wide.target[0], m), lerp(a.detail.target[1], a.wide.target[1], m), lerp(a.detail.target[2], a.wide.target[2], m)],
    fov: lerp(a.detail.fov, a.wide.fov, k), far: a.wide.far};
};
/** how many times more of the world the wide view shows than the close one (the "size" of a scale reveal) */
export const scaleRatio = (detail: Cam, wide: Cam, keep: V3) => {
  const d = (c: Cam) => Math.hypot(c.pos[0] - keep[0], c.pos[1] - keep[1], c.pos[2] - keep[2]) * Math.tan((c.fov * Math.PI) / 360);
  return d(wide) / d(detail);
};

/* ------------------------------------------------------------------ the check ------------------------------------------------------------------ */
export type SpectacleIssue = {level: 'FAIL' | 'WARN'; rule: string; what: string};
export const SPECTACLE_BUDGET = {perVideo: 1, layers: 3, flash: 0.5, flashHoly: 0.35, minHold: 0.8, calmBefore: 2, hookEnd: 7} as const;
/** Check a video's spectacle plan(s) at SCRIPT time.
    video.dur = length in seconds; video.hero = the second of the hero moment (T14), if it has one;
    video.busy = seconds of other strong effects or fast transitions (a spectacle needs calm before it). */
export const checkSpectacle = (plans: SpectaclePlan[], video: {dur: number; hero?: number; busy?: number[]}): SpectacleIssue[] => {
  const out: SpectacleIssue[] = [], add = (level: 'FAIL' | 'WARN', rule: string, what: string) => out.push({level, rule, what});
  if (plans.length === 0) add('WARN', 'NONE', 'the video has no spectacle beat: fine for a quiet video, but say so on purpose');
  if (plans.length > SPECTACLE_BUDGET.perVideo) add('FAIL', 'RARE', `${plans.length} spectacle beats in one video: the budget is one (the second one halves the first)`);
  for (const p of plans) {
    const R = SPECTACLE[p.kind], T = spectacleTimes(p), len = T.end - T.t0, name = `${p.kind} at ${p.at.toFixed(1)} s`;
    if (!p.why || p.why.trim().split(/\s+/).length < 3) add('FAIL', 'WHY', `${name}: no reason given (say what the script says changes)`);
    if (len < R.dur[0] - 1e-6) add('FAIL', 'TIME', `${name}: ${len.toFixed(1)} s is too short for this recipe (${R.dur[0]} to ${R.dur[1]} s): it will read as a glitch`);
    if (len > R.dur[1] + 1e-6) add('WARN', 'TIME', `${name}: ${len.toFixed(1)} s is long for this recipe (${R.dur[0]} to ${R.dur[1]} s)`);
    if ((p.hold ?? R.hold) < SPECTACLE_BUDGET.minHold) add('FAIL', 'HOLD', `${name}: the result is held ${(p.hold ?? R.hold).toFixed(1)} s; it needs ${SPECTACLE_BUDGET.minHold} s (24 frames) to be seen`);
    if (T.t0 < 0) add('FAIL', 'TIME', `${name}: it would have to start before the video does`);
    if (T.t0 < SPECTACLE_BUDGET.hookEnd) add('WARN', 'HOOK', `${name}: it starts inside the first ${SPECTACLE_BUDGET.hookEnd} s, where the hook has its own rules; a spectacle that early leaves nothing to build to`);
    if (T.end > video.dur - 0.3) add('FAIL', 'END', `${name}: its held result runs past the end (the video ends ${video.dur.toFixed(1)} s); move it earlier or the hidden ending is lost`);
    if ((p.layers ?? R.layers).length > SPECTACLE_BUDGET.layers) add('FAIL', 'LAYERS', `${name}: ${(p.layers ?? R.layers).length} effect layers at the peak; the budget is ${SPECTACLE_BUDGET.layers}`);
    const flash = p.flash ?? 0.3;
    if (flash > (p.holy ? SPECTACLE_BUDGET.flashHoly : SPECTACLE_BUDGET.flash)) add('FAIL', p.holy ? 'REVERENCE' : 'FLASH', `${name}: a flash of ${flash} washes the picture out (most allowed ${p.holy ? SPECTACLE_BUDGET.flashHoly + ' with a holy figure' : SPECTACLE_BUDGET.flash})`);
    if (p.holy && (p.shake ?? 0) > 0) add('FAIL', 'REVERENCE', `${name}: no shake on a shot with a holy figure`);
    if (p.holy && (p.turn ?? R.turn[1]) < R.turn[1] - 1e-6) add('FAIL', 'REVERENCE', `${name}: with a holy figure the turn takes at least ${R.turn[1]} s (it must arrive, not pop)`);
    if (p.holySubject && !R.holySubject) add('FAIL', 'REVERENCE', `${name}: a holy figure is never the thing that is ${p.kind === 'morph' ? 'morphed' : p.kind === 'zoomThrough' ? 'zoomed through' : 'transformed by an effect'}`);
    if (video.hero !== undefined && Math.abs(video.hero - p.at) > 0.6 && Math.abs(video.hero - p.at) < 6) add('WARN', 'HERO', `${name}: the hero moment is at ${video.hero.toFixed(1)} s, ${Math.abs(video.hero - p.at).toFixed(1)} s away: put the spectacle ON the hero moment or well away from it`);
    for (const b of video.busy ?? []) if (b > T.t0 - SPECTACLE_BUDGET.calmBefore && b < T.t0) add('WARN', 'CALM', `${name}: another strong effect at ${b.toFixed(1)} s, inside the ${SPECTACLE_BUDGET.calmBefore} s before it; the spectacle needs calm before it to stand out`);
  }
  return out;
};
/** the sound cues a spectacle asks for (never a deep hit: channel rule) */
export const spectacleSound = (p: SpectaclePlan) => { const T = spectacleTimes(p); return {thinFrom: T.hush0, thinTo: T.turn0, swellFrom: T.turn0, peak: T.peak, note: SPECTACLE[p.kind].sound}; };
/** when the camera must have arrived (2 to 4 frames before the peak) and how long it then holds */
export const spectacleCamera = (p: SpectaclePlan, fps = 30) => { const T = spectacleTimes(p); return {arriveBy: T.peak - 3 / fps, holdUntil: T.peak + 20 / fps, note: SPECTACLE[p.kind].camera}; };
/** every recipe in plain words (for the guide and for `--say`) */
export const describeSpectacle = (): string[] => (Object.keys(SPECTACLE) as SpectacleKind[]).map((k) => { const R = SPECTACLE[k]; return `${k}: ${R.says}. ${R.dur[0]}-${R.dur[1]} s, turn ${R.turn[0]} s (${R.turn[1]} s reverent), hold ${R.hold} s. Built: ${R.built}`; });
