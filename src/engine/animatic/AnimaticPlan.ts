/* ANIMATIC FIRST, THEN BUILD (Ultra T24, 2026-12-20, Christian channel; opt-in, a planning tool: it draws no finished frame).

   An animatic is the whole video in rough form: block figures, the real camera, the real captions and the voice, made in
   minutes from the script's shot list and the word timings. It exists so that weak shots are found BEFORE hours are spent
   drawing them. This file is the pure part:

     resolvePlan(author, words)   the shot list written at script time -> exact times and cameras
     reviewAnimatic(plan)         the review: clarity, rhythm, coverage, the hook, every cut (Murch's six questions)
     TRANSITIONS / checkTransition the library of planned transitions and the rule for when each fits
     planShots(plan)              the same plan as a shots.json for the camera checks
     diffPlans(a, b)              what changed between two versions (the record of the review)

   Drawing: Animatic.tsx. Tool: tools/make_animatic.ts. Self-test: tools/qa_animatic.ts.
   Guide: docs/research/ULTRA_2026-12/24_ANIMATIC_BUILD.md. */
import {Cam3, V3, add, clamp, dist, len, lerp, lerpV, mul, norm, projectPoint} from '../camera/Lens';
import {frameExact} from '../camera/CameraStd';
import type {ShotEntry} from '../camera/Continuity';
import {Timeline, Word, norm as normWord} from '../../lib/timing';

/* ------------------------------------------------------------------ 1. the figure and the sizes ------------------------------------------------------------------ */
/** The storybook figure as the camera sees it (measured in T23): eyes 1.5 m up, hair ends near 2.1 m, the head is about
    0.85 m wide. A child is about 0.7 of that. Block figures are drawn to these numbers so a framing that crops a head
    in the animatic will crop it in the video. The FACE (brow to chin) runs from 0.18 m above the eyes to 0.38 m below. */
export const FIG = {eye: 1.5, top: 2.1, headR: 0.43, headY: 1.62, bodyTop: 1.22, bodyW: 0.62, child: 0.7, faceUp: 0.18, faceDown: 0.38, faceW: 0.33} as const;

export type ASize = 'EWS' | 'WS' | 'FS' | 'MS' | 'MCU' | 'CU' | 'ECU' | 'INSERT';
/** Picture height in metres at the subject, for THIS figure in the tall frame, and where its eyes sit (fraction of the
    frame height; close sizes keep the eyes at 30-38 % so the face stays out of the caption band). */
export const ANIM_SIZE: Record<ASize, {H: number; eyeY: number; fov: number; means: string}> = {
  EWS: {H: 26, eyeY: 0.5, fov: 46, means: 'the place before the person'},
  WS: {H: 9, eyeY: 0.4, fov: 44, means: 'who is where; groups; journeys'},
  FS: {H: 3.8, eyeY: 0.3, fov: 38, means: 'the whole body acting'},
  MS: {H: 3.0, eyeY: 0.32, fov: 32, means: 'gesture and face together (down to the knees)'},
  MCU: {H: 2.3, eyeY: 0.35, fov: 30, means: 'a spoken line: head and chest (the head is two thirds of the width)'},
  CU: {H: 1.9, eyeY: 0.36, fov: 30, means: 'a feeling: the head is four fifths of the width (closer cuts the head)'},
  ECU: {H: 1.2, eyeY: 0.38, fov: 28, means: 'the face only, hair and jaw cut (never a shock on a holy figure)'},
  INSERT: {H: 0.7, eyeY: 0.42, fov: 28, means: 'the small thing that matters'},
};
export const SIZE_RANK: ASize[] = ['EWS', 'WS', 'FS', 'MS', 'MCU', 'CU', 'ECU', 'INSERT'];
export type AAngle = 'low' | 'eye' | 'high' | 'top';
export const ANGLE_ELEV: Record<AAngle, number> = {low: -12, eye: 2, high: 22, top: 68};
const elevOf = (a: AAngle | number | undefined): number => (a === undefined ? ANGLE_ELEV.eye : typeof a === 'number' ? a : ANGLE_ELEV[a]);
const angleName = (elev: number): AAngle => (elev <= -4 ? 'low' : elev >= 55 ? 'top' : elev >= 14 ? 'high' : 'eye');

/* ------------------------------------------------------------------ 2. what the author writes ------------------------------------------------------------------ */
export type CastDef = {name: string; colour?: string; holy?: boolean; child?: boolean; /** words in the narration that mean this person */ aliases?: string[]};
export type PlaceDef = {label: string; ground: string; sky: string;
  /** big simple things, drawn as labelled blocks: at = [x, z] metres, w wide, h high */
  props?: {id: string; at: [number, number]; w: number; h: number; colour?: string}[]};
export type TransitionId = 'cut' | 'action' | 'match' | 'wipe' | 'morph' | 'zoomThrough' | 'whip' | 'smash' | 'flash' | 'loop' | 'crossfade';
/** The rung of the picture ladder (shot-design VISUAL_STORYTELLING): how this picture carries the line. */
export type Device = 'literal' | 'evidence' | 'example' | 'comparison' | 'time' | 'metaphor' | 'symbol';
export type AuthorShot = {
  id: string;
  /** where the shot starts: a phrase of the narration ("phrase", "phrase#2" = the second time it is said after the shot
      before, "phrase@+0.2" / "phrase@-0.1" = seconds later or earlier), or seconds. Shot 1 starts at 0. */
  from?: string | number;
  place?: string;
  /** scene = people in a place, filmed by the camera; the others are flat graphics and are drawn as a storyboard panel */
  kind?: 'scene' | 'card' | 'insert' | 'split' | 'map';
  /** what the picture shows (the meaning, not just the noun) */
  shows: string;
  /** why this shot, this size, this move */
  why?: string;
  /** what the viewer should feel here (Murch's first question; only the author can answer it) */
  feel?: string;
  /** who the shot is about (a cast id), or a point to frame */
  subject?: string; at?: V3;
  size?: ASize; angle?: AAngle | number; yaw?: number;
  /** where the subject's eyes sit, as a fraction of the frame height (default: the size's own; a hook with a headline
      wants the face higher, about 0.24) */
  eyeY?: number;
  /** the camera's move inside the shot: hold drift pushIn punchIn pullOut craneUp craneDown truck arc pan tilt follow */
  move?: string;
  /** the framing the move ends on (defaults follow from the move) */
  to?: {size?: ASize; angle?: AAngle | number; yaw?: number; subject?: string; at?: V3};
  /** the camera IS this person's eyes / stands behind this person's shoulder */
  pov?: string; ots?: string;
  /** who is in the place: [x, z] metres, optional facing in degrees (0 = toward +z, where a yaw-0 camera stands),
      optional height of the feet above the ground (someone on a boat, a step, a cross) */
  actors?: Record<string, [number, number] | [number, number, number] | [number, number, number, number]>;
  /** words on screen besides the caption (at most two) */
  text?: string[];
  /** things that happen inside the shot: a phrase (or seconds) and what changes */
  beats?: {at: string | number; what: string}[];
  /** the transition INTO this shot, and what it needs */
  in?: TransitionId;
  inNote?: {match?: string; action?: string; by?: string; through?: string; from?: string; to?: string; memory?: boolean};
  /** hook proof rehook answer turn payoff hero dialogue burst example crossline eyejump establishing */
  tags?: string[];
  /** story intensity 1-10 */
  intensity?: number;
  device?: Device;
};
export type AuthorPlan = {
  video: string; fps?: number;
  /** version label of this shot list, e.g. "v1" */
  version?: string;
  cast: Record<string, CastDef>;
  places: Record<string, PlaceDef>;
  shots: AuthorShot[];
  /** caption options passed to the real caption component */
  captions?: {maxWords?: number; maxChars?: number; emphasis?: string[]; keep?: string[]};
  /** seconds the last shot runs after the last word (hidden ending: 0.3-0.6) */
  tail?: number;
  /** pauses to ASK THE NARRATOR for, found in the review: after a phrase, so many seconds. With estimated timings the
      animatic already plays them; with a real recording they are only listed (re-voice that line or leave it). */
  pauses?: {after: string; add: number; why?: string}[];
};

/* ------------------------------------------------------------------ 3. the resolved plan ------------------------------------------------------------------ */
export type RActor = {id: string; pos: V3; facing: number; holy: boolean; child: boolean; colour: string; name: string};
export type RShot = Omit<AuthorShot, 'from' | 'actors' | 'beats' | 'to' | 'angle'> & {
  n: number; t0: number; t1: number; kind: 'scene' | 'card' | 'insert' | 'split' | 'map';
  cam: Cam3; camEnd: Cam3; elev: number; /** the angle the author asked for (a low angle is flattened when the camera would go under the ground) */ elevAsked: number; sizeEnd: ASize | undefined;
  /** the point the shot is about, at its start and at its end */
  p0: V3; p1: V3;
  actors: RActor[]; beats: {t: number; what: string}[]; words: string; nWords: number; in: TransitionId;
};
export type AnimPlan = {
  video: string; version: string; fps: number; dur: number; estimated: boolean; wpm: number;
  words: Word[]; cast: Record<string, CastDef>; places: Record<string, PlaceDef>; shots: RShot[];
  captions: NonNullable<AuthorPlan['captions']>; voice?: string;
  /** things the plan asks of the recording (pauses) and anything the resolver could not do */
  notes: string[];
};

const PALETTE = ['#B5533C', '#3D6B8E', '#6B8E3D', '#8E6B3D', '#7A4E8E', '#3D8E7F', '#8E3D5F', '#5F6B7A'];
const q = (t: number, fps: number) => Math.round(t * fps) / fps;
const eyesOf = (a: RActor): V3 => [a.pos[0], a.pos[1] + FIG.eye * (a.child ? FIG.child : 1), a.pos[2]];

/** Estimated timings are slower than the narrator. Rescale a word list to a speaking pace (words a minute). */
export const rescaleWords = (words: Word[], wpm: number): Word[] => {
  if (!words.length) return words;
  const end = words[words.length - 1].end, want = (words.length / wpm) * 60, k = want / end;
  return words.map((w) => ({word: w.word, start: +(w.start * k).toFixed(3), end: +(w.end * k).toFixed(3)}));
};

const whenOf = (tl: Timeline, v: string | number, after: number): number => {
  if (typeof v === 'number') return v;
  // "phrase", "phrase#2" (the second time it is said after the shot before), "phrase@+0.2" (seconds later)
  const m = /^(.*?)(?:#(\d+))?(?:@([+-]?\d*\.?\d+))?$/.exec(v)!;
  let t = tl.at(m[1].trim(), after);
  for (let k = 1; k < Number(m[2] ?? 1); k++) t = tl.at(m[1].trim(), t + 0.02);
  return t + (m[3] ? Number(m[3]) : -0.02);
};

const camFor = (s: {kind: string; size?: ASize; yaw?: number; pov?: string; ots?: string; eyeY?: number}, P: V3, elev: number, actors: RActor[], H?: number): Cam3 => {
  const size = s.size ?? 'MS', Z = ANIM_SIZE[size], eyeY = s.eyeY ?? Z.eyeY;
  const byId = (id?: string) => actors.find((a) => a.id === id);
  // aim a camera that stands at a fixed place so the subject's eyes sit at eyeY (the aim drops below the eyes)
  const aim = (pos: V3, fov: number): Cam3 => { const d = dist(pos, P), Hh = 2 * d * Math.tan((fov * Math.PI) / 360); return {pos, target: [P[0], P[1] - (0.5 - eyeY) * Hh, P[2]], fov}; };
  if (s.pov && byId(s.pov)) return aim(eyesOf(byId(s.pov)!), 42);
  if (s.ots && byId(s.ots)) {
    // behind the near person's shoulder: 3.2 m back and 0.9 m to the side. Nearer than that, in the tall frame, the near
    // head covers the person the shot is about (T23).
    // The lens is as long as the size asks (a real over-the-shoulder is a long-lens shot); the camera slides sideways until
    // the near head sits in the outer part of the frame.
    const O = eyesOf(byId(s.ots)!), flat: V3 = [P[0] - O[0], 0, P[2] - O[2]], d = norm(flat), side: V3 = [d[2], 0, -d[0]], sg = s.yaw !== undefined && s.yaw < 0 ? -1 : 1;
    const back = 3.2, D = len(flat) + back, fov = clamp((2 * Math.atan((H ?? Z.H) / 2 / D) * 180) / Math.PI, 14, 40), halfW = Math.atan(Math.tan((fov * Math.PI) / 360) * 0.5625);
    let off = 0.7;
    for (; off < 1.85; off += 0.1) if (Math.atan(off / back) - Math.atan(off / D) - Math.atan(FIG.headR / Math.hypot(back, off)) >= 0.3 * halfW) break;
    return aim(add(add(O, mul(d, -back)), add(mul(side, off * sg), [0, 0.3, 0])), fov);
  }
  const k = frameExact(0, P, H ?? Z.H, eyeY * 1920, s.yaw ?? (SIZE_RANK.indexOf(size) >= 3 ? 16 : 0), elev, Z.fov);
  return {pos: k.pos, target: k.target, fov: k.fov};
};

/** The author's shot list + the word timings -> exact times, cameras and people. Throws with a plain message when a
    phrase is not in the narration or a shot starts before the one before it. */
export const resolvePlan = (a: AuthorPlan, wordsIn: Word[], o: {estimated?: boolean; wpm?: number; voice?: string} = {}): AnimPlan => {
  const fps = a.fps ?? 30, notes: string[] = [];
  let words = o.wpm ? rescaleWords(wordsIn, o.wpm) : wordsIn;
  for (const ps of a.pauses ?? []) {
    const [, k] = new Timeline(words, fps).range(ps.after);
    if (o.estimated) words = words.map((w, i) => (i > k ? {word: w.word, start: +(w.start + ps.add).toFixed(3), end: +(w.end + ps.add).toFixed(3)} : w));
    notes.push(`${o.estimated ? 'ASK THE NARRATOR for' : 'WANTED (the recording does not have it)'}: a pause of ${ps.add.toFixed(1)} s after "${ps.after}"${ps.why ? ' (' + ps.why + ')' : ''}`);
  }
  const tl = new Timeline(words, fps);
  const end = words.length ? words[words.length - 1].end : 0, dur = q(end + (a.tail ?? 0.4), fps);
  const castIds = Object.keys(a.cast);
  const starts: number[] = [];
  a.shots.forEach((s, i) => {
    const t = i === 0 ? 0 : s.from === undefined ? NaN : q(Math.max(0, whenOf(tl, s.from, starts[i - 1] ?? 0)), fps);
    if (Number.isNaN(t)) throw new Error(`shot "${s.id}" has no "from" (only the first shot may leave it out)`);
    if (i > 0 && t <= starts[i - 1] + 1e-6) throw new Error(`shot "${s.id}" starts at ${t.toFixed(2)} s, not after "${a.shots[i - 1].id}" (${starts[i - 1].toFixed(2)} s): check its "from" phrase`);
    starts.push(t);
  });
  const shots: RShot[] = a.shots.map((s, i) => {
    const t0 = starts[i], t1 = i + 1 < starts.length ? starts[i + 1] : dur, kind = s.kind ?? 'scene';
    const actors: RActor[] = Object.entries(s.actors ?? {}).map(([id, p]) => {
      const c = a.cast[id]; if (!c) throw new Error(`shot "${s.id}": "${id}" is not in the cast`);
      return {id, pos: [p[0], p[3] ?? 0, p[1]] as V3, facing: p[2] ?? 0, holy: !!c.holy, child: !!c.child, colour: c.colour ?? PALETTE[castIds.indexOf(id) % PALETTE.length], name: c.name};
    });
    const subj = actors.find((x) => x.id === s.subject);
    if (kind === 'scene' && s.subject && !subj && !s.at) throw new Error(`shot "${s.id}": its subject "${s.subject}" is not among its actors`);
    const P: V3 = s.at ?? (subj ? eyesOf(subj) : [0, 1.3, 0]);
    const elevAsked = elevOf(s.angle), plain = kind === 'scene' && !s.pov && !s.ots;
    let elev = elevAsked, cam = kind === 'scene' ? camFor({...s, kind}, P, elev, actors) : {pos: [0, 1.5, 5] as V3, target: [0, 1.5, 0] as V3, fov: 30};
    // the lowest a camera can stand is on the ground: flatten a low angle until it does (the review says so)
    while (plain && elev < 0 && cam.pos[1] < 0.3) { elev += 1; cam = camFor({...s, kind}, P, elev, actors); }
    // where the move ends
    let camEnd = cam, sizeEnd = s.size, p1: V3 = P;
    if (kind === 'scene') {
      const mv = s.move ?? 'drift', Z = ANIM_SIZE[s.size ?? 'MS'];
      const P2: V3 = s.to?.at ?? (s.to?.subject && actors.find((x) => x.id === s.to!.subject) ? eyesOf(actors.find((x) => x.id === s.to!.subject)!) : P);
      p1 = P2;
      const kH: Record<string, number> = {hold: 1, drift: 0.97, pushIn: 0.84, punchIn: 0.88, pullOut: 1.2, craneUp: 1.12, craneDown: 0.92, truck: 1, arc: 1, pan: 1, tilt: 1, follow: 1};
      const dYaw: Record<string, number> = {truck: 10, arc: 22}, dEl: Record<string, number> = {craneUp: 12, craneDown: -10};
      if (s.pov || s.ots) {
        // a point-of-view WALK: with to.size the camera travels until the subject is that size
        const dNow = dist(cam.pos, P2), dWant = s.to?.size ? ANIM_SIZE[s.to.size].H / (2 * Math.tan((cam.fov * Math.PI) / 360)) : 0;
        const k = s.to?.size && s.pov ? clamp(1 - dWant / dNow, -0.5, 0.85) : mv === 'pushIn' ? 0.16 : mv === 'punchIn' ? 0.12 : mv === 'pullOut' ? -0.18 : mv === 'hold' ? 0 : 0.03;
        if (s.to?.size && s.pov) sizeEnd = s.to.size;
        camEnd = {pos: lerpV(cam.pos, P2, k), target: mv === 'pan' || mv === 'tilt' ? P2 : cam.target, fov: cam.fov};
      } else {
        sizeEnd = s.to?.size ?? s.size;
        const H2 = s.to?.size ? ANIM_SIZE[s.to.size].H : Z.H * (kH[mv] ?? 1);
        camEnd = camFor({kind, eyeY: s.eyeY, size: s.to?.size ?? s.size, yaw: (s.to?.yaw ?? ((s.yaw ?? (SIZE_RANK.indexOf(s.size ?? 'MS') >= 3 ? 16 : 0)) + (dYaw[mv] ?? 0)))}, P2,
          s.to?.angle !== undefined ? elevOf(s.to.angle) : elev + (dEl[mv] ?? 0), actors, H2);
        if (mv === 'pan' || mv === 'tilt') camEnd = {pos: cam.pos, target: P2, fov: cam.fov};
        else if (camEnd.pos[1] < 0.3 && s.to?.angle === undefined) camEnd = {...camEnd, pos: [camEnd.pos[0], 0.3, camEnd.pos[2]]};
      }
    }
    const inShot = words.filter((w) => w.start >= t0 - 0.03 && w.start < t1 - 0.03);
    const beats = (s.beats ?? []).map((b) => ({t: q(typeof b.at === 'number' ? b.at : whenOf(tl, b.at, Math.max(0, t0 - 0.3)), fps), what: b.what}));
    const {from: _f, actors: _a, beats: _b, to: _t, angle: _g, ...rest} = s;
    return {...rest, n: i + 1, t0, t1, kind, cam, camEnd, elev, elevAsked, sizeEnd, p0: P, p1, actors, beats, words: inShot.map((w) => w.word).join(' '), nWords: inShot.length, in: i === 0 ? 'cut' : s.in ?? 'cut'};
  });
  const wpm = words.length ? (words.length / Math.max(0.1, end)) * 60 : 0;
  return {video: a.video, version: a.version ?? 'v1', fps, dur, estimated: !!o.estimated, wpm, words, cast: a.cast, places: a.places, shots, captions: a.captions ?? {}, voice: o.voice, notes};
};

/** The camera inside a shot at time t (eased; a punch-in lands in a third of a second). */
export const camAtShot = (s: RShot, t: number): Cam3 => {
  const L = Math.max(1e-3, s.t1 - s.t0), u = Math.min(1, Math.max(0, (t - s.t0) / (s.move === 'punchIn' ? Math.min(L, 0.33) : L)));
  const k = s.move === 'punchIn' ? 1 - Math.pow(1 - u, 4) : u * u * (3 - 2 * u);
  return {pos: lerpV(s.cam.pos, s.camEnd.pos, k), target: lerpV(s.cam.target, s.camEnd.target, k), fov: lerp(s.cam.fov, s.camEnd.fov, k)};
};
export const shotAtTime = (p: AnimPlan, t: number): RShot => p.shots.find((s) => t >= s.t0 - 1e-6 && t < s.t1 - 1e-6) ?? p.shots[p.shots.length - 1];
/** Is this person really IN THE PICTURE when the shot starts (not merely in the place)? */
export const inFrame = (s: RShot, id: string): boolean => {
  const a = s.actors.find((x) => x.id === id); if (!a || s.kind !== 'scene' || s.pov === id) return false;
  const e = projectPoint(s.cam, eyesOf(a)), e2 = projectPoint(s.camEnd, eyesOf(a));
  const ok = (q: {x: number; y: number; depth: number}) => q.depth > 0.3 && q.x > -30 && q.x < 1110 && q.y > 20 && q.y < 1500;
  return ok(e) || ok(e2);
};
/** Where the shot's subject sits on the screen (0-1) at the start and the end of the shot. Flat graphics sit in the middle. */
export const subjScreen = (s: RShot): {a: [number, number]; b: [number, number]} => {
  if (s.kind !== 'scene') return {a: [0.5, 0.42], b: [0.5, 0.42]};
  const A = projectPoint(s.cam, s.p0), B = projectPoint(s.camEnd, s.p1);
  return {a: [A.x / 1080, A.y / 1920], b: [B.x / 1080, B.y / 1920]};
};

/* ------------------------------------------------------------------ 4. the transition library ------------------------------------------------------------------ */
export type TransitionDef = {
  id: TransitionId; name: string;
  /** what it tells the viewer */ says: string;
  /** when it fits */ fits: string;
  /** what the plan must name for it (a field of inNote) */ needs?: keyof NonNullable<AuthorShot['inNote']>;
  /** the most times a video may use it (undefined = no limit) */ max?: number;
  /** counts as a FAST transition (never three in a row; never into or out of a close shot of a holy figure) */ fast?: boolean;
  /** shortest shot on each side, seconds */ minSide?: number;
  /** where the real one lives, for the build */ build: string;
};
export const TRANSITIONS: Record<TransitionId, TransitionDef> = {
  cut: {id: 'cut', name: 'hard cut on the beat', says: 'and now this', fits: 'the default: on a word edge or a stress, to something NEW (subject, size, place or words)', build: 'two sequences back to back'},
  action: {id: 'action', name: 'cut on action', says: 'the same movement, seen better', fits: 'a movement that starts in one shot and finishes in the next (a hand reaching, a body turning, a stone leaving the sling): cut a third of the way into the move', needs: 'action', minSide: 0.5, build: 'two sequences; the pose at the cut is the same pose from the new angle'},
  match: {id: 'match', name: 'match cut', says: 'these two things are the same thing', fits: 'two things the script SAYS are linked (a parallel named in words): same place on screen, same size, same outline', needs: 'match', max: 2, minSide: 0.8, build: 'MatchCut in src/fx/pro/Transitions.tsx'},
  wipe: {id: 'wipe', name: 'foreground wipe', says: 'time or place moves on', fits: 'a body, a pillar or a sail crosses the lens and the next place is behind it; the move continues the same way after it', needs: 'by', max: 2, minSide: 1, build: 'wipeWalker + wipeTime in src/engine/camera/Rigs.ts (never a holy figure as the wiper)'},
  morph: {id: 'morph', name: 'morph', says: 'this BECOMES that', fits: 'one idea turning into another whose outline is close (a stone into a loaf, a seed into a tree); half a second on screen', needs: 'from', max: 1, minSide: 1.2, build: 'MorphShape / MorphSwap in src/creative/MorphObject.tsx'},
  zoomThrough: {id: 'zoomThrough', name: 'zoom-through', says: 'inside this, or far beyond it', fits: 'a jump of scale or of time through an opening that is really in the picture (a doorway, a window, a page, a map)', needs: 'through', max: 1, fast: true, minSide: 1, build: 'ZoomThrough in src/creative/ZoomThrough.tsx (never ghost the old level over the new)'},
  whip: {id: 'whip', name: 'whip pan', says: 'meanwhile, or cause and effect', fits: 'two places or two people tied by ONE thought; the pan goes the way the eye was already going', fast: true, max: 3, minSide: 0.8, build: 'WhipCut in src/engine/SceneWrapper.tsx'},
  smash: {id: 'smash', name: 'smash to black', says: 'the blow lands', fits: 'one big impact in a video: 4 to 8 black frames and the sound of the real thing (no deep bass hit on this channel)', fast: true, max: 1, minSide: 1, build: 'a black sequence of 4-8 frames'},
  flash: {id: 'flash', name: 'light flash', says: 'revelation', fits: 'light breaking in: 2 to 4 pale gold frames; broad light from behind the whole figure, never a ring round a head', fast: true, max: 2, minSide: 0.8, build: 'a pale gold sequence of 2-4 frames'},
  loop: {id: 'loop', name: 'loop whip', says: 'and so it begins again', fits: 'only the last cut of the video, back into frame 1', max: 1, build: 'LoopWhip in src/engine/LoopBack.tsx'},
  crossfade: {id: 'crossfade', name: 'crossfade', says: 'a memory or a dream', fits: 'banned, except a deliberate memory or dream that is marked as one', needs: 'memory', max: 1, minSide: 1.5, build: 'do not'},
};

export type Issue = {level: 'FAIL' | 'WARN' | 'INFO'; area: 'clarity' | 'rhythm' | 'coverage' | 'hook' | 'cut' | 'transition'; shot: string; msg: string; fix: string};
const isClose = (s: RShot) => s.kind === 'scene' && SIZE_RANK.indexOf(s.size ?? 'MS') >= 4;
const holySubject = (s: RShot) => !!s.actors.find((a) => a.id === s.subject)?.holy;

/** Does the transition INTO shot b fit? */
export const checkTransition = (p: AnimPlan, i: number): Issue[] => {
  const out: Issue[] = [], b = p.shots[i], a = p.shots[i - 1]; if (!a) return out;
  const T = TRANSITIONS[b.in], add_ = (level: Issue['level'], msg: string, fix: string) => out.push({level, area: 'transition', shot: b.id, msg, fix});
  if (b.in === 'cut') return out;
  if (T.needs && !(b.inNote && b.inNote[T.needs])) add_('FAIL', `${T.name} into "${b.id}" does not say its "${T.needs}"`, `write inNote.${T.needs}: ${T.fits}`);
  if (T.minSide && (a.t1 - a.t0 < T.minSide || b.t1 - b.t0 < T.minSide)) add_('WARN', `${T.name} between two short shots (${(a.t1 - a.t0).toFixed(1)} s and ${(b.t1 - b.t0).toFixed(1)} s; it needs ${T.minSide} s each side)`, 'use a hard cut, or lengthen the shots');
  if (T.fast && ((isClose(a) && holySubject(a)) || (isClose(b) && holySubject(b)))) add_('FAIL', `${T.name} into or out of a close shot of a holy figure`, 'hard cut, or a slow move');
  if (b.in === 'loop' && i !== p.shots.length - 1) add_('FAIL', 'the loop whip is only for the last cut', 'hard cut');
  if (b.in === 'crossfade') add_(b.inNote?.memory ? 'WARN' : 'FAIL', 'a crossfade', 'crossfades are banned except a marked memory or dream');
  if (b.in === 'match') {
    const A = subjScreen(a).b, B = subjScreen(b).a, d = Math.hypot(A[0] - B[0], (A[1] - B[1]) * 1.78);
    if (d > 0.14) add_('WARN', `match cut, but the two subjects are ${Math.round(d * 100)} % of the frame width apart`, 'put the second one where the first one was (same place, same size)');
    if (a.kind === 'scene' && b.kind === 'scene' && Math.abs(SIZE_RANK.indexOf(a.sizeEnd ?? a.size ?? 'MS') - SIZE_RANK.indexOf(b.size ?? 'MS')) > 1) add_('WARN', 'match cut between two very different sizes', 'match the size as well as the place');
  }
  if (b.in === 'action' && a.place !== b.place) add_('WARN', 'cut on action across two places', 'a cut on action keeps the mover and the place; for a new place use a wipe or a whip');
  if (b.in === 'zoomThrough' && a.place === b.place && a.kind === b.kind && (a.size ?? '') === (b.size ?? '')) add_('WARN', 'zoom-through that arrives at the same place and size', 'a zoom-through must change the scale or the time');
  return out;
};

/* ------------------------------------------------------------------ 5. the review ------------------------------------------------------------------ */
const median = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return s.length ? (s.length % 2 ? s[(s.length - 1) / 2] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2) : 0; };
const ranks = (a: number[]) => { const idx = a.map((v, i) => [v, i] as [number, number]).sort((x, y) => x[0] - y[0]); const r = new Array<number>(a.length); for (let i = 0; i < idx.length;) { let j = i; while (j + 1 < idx.length && idx[j + 1][0] === idx[i][0]) j++; for (let k = i; k <= j; k++) r[idx[k][1]] = (i + j) / 2 + 1; i = j + 1; } return r; };
export const spearman = (x: number[], y: number[]) => { const a = ranks(x), b = ranks(y), n = a.length, ma = a.reduce((s, v) => s + v, 0) / n, mb = b.reduce((s, v) => s + v, 0) / n; let sxy = 0, sx = 0, sy = 0; for (let i = 0; i < n; i++) { sxy += (a[i] - ma) * (b[i] - mb); sx += (a[i] - ma) ** 2; sy += (b[i] - mb) ** 2; } return sx && sy ? sxy / Math.sqrt(sx * sy) : 0; };
const has = (s: RShot, tag: string) => !!s.tags?.includes(tag);
const sameFrame = (a: RShot, b: RShot) => a.kind === 'scene' && b.kind === 'scene' && a.subject === b.subject && a.place === b.place && (a.size ?? 'MS') === (b.size ?? 'MS') && !a.pov === !b.pov && !a.ots === !b.ots
  && Math.abs((a.yaw ?? 0) - (b.yaw ?? 0)) <= 12 && Math.abs(a.elev - b.elev) <= 6;
const sideOfLine = (cam: Cam3, A: V3, B: V3) => Math.sign((B[0] - A[0]) * (cam.pos[2] - A[2]) - (B[2] - A[2]) * (cam.pos[0] - A[0]));

/** Murch's six questions for a cut, with his weights. Emotion can only be answered by the author (`feel`). */
export const MURCH = {emotion: 51, story: 23, rhythm: 10, eyeTrace: 7, plane: 5, space: 4} as const;
export type CutNote = {at: number; from: string; to: string; transition: TransitionId; eye: number; score: number; lost: string[]};

export type Review = {
  issues: Issue[]; cuts: CutNote[];
  stats: {shots: number; dur: number; mean: number; median: number; min: number; max: number; sizes: string[]; angles: string[]; kinds: Record<string, number>; devices: Record<string, number>; fancy: number; cutScore: number; firstCut: number; proofAt: number | null; answerAt: number | null};
};

export const reviewAnimatic = (p: AnimPlan): Review => {
  const issues: Issue[] = [], S = p.shots, n = S.length;
  const say = (level: Issue['level'], area: Issue['area'], shot: string, msg: string, fix: string) => issues.push({level, area, shot, msg, fix});
  const lens = S.map((s) => s.t1 - s.t0);

  /* ---- clarity ---- */
  const wordsOf = (s: RShot) => s.words.split(/\s+/).map(normWord).filter(Boolean);
  S.forEach((s, i) => {
    const L = lens[i];
    if (!s.shows || s.shows.trim().length < 12) say('FAIL', 'clarity', s.id, 'the shot does not say what the picture shows', 'write "shows": the meaning of the picture, not just the noun');
    if (s.kind === 'scene' && !s.subject && !s.at) say('WARN', 'clarity', s.id, 'no subject: the camera has nothing to frame', 'name who or what the shot is about');
    if ((s.text?.length ?? 0) > 2) say('WARN', 'clarity', s.id, `${s.text!.length} text items on screen besides the caption`, 'two at most: cut one or give it its own shot');
    const tw = (s.text ?? []).join(' ').split(/\s+/).filter(Boolean).length;
    if (tw && L < 0.4 + 0.2 * tw && !has(s, 'burst')) say('WARN', 'clarity', s.id, `${tw} words of text in ${L.toFixed(1)} s: not readable`, `give it ${(0.4 + 0.2 * tw).toFixed(1)} s or fewer words`);
    // words on screen that only repeat what the caption already shows (the hook headline is the exception: it replaces the caption)
    if (!(has(s, 'hook') && i === 0)) for (const line of s.text ?? []) {
      const tw2 = line.split(/\s+/).map(normWord).filter((x) => x.length > 1), spoken = wordsOf(s);
      if (tw2.length >= 2 && tw2.filter((x) => spoken.includes(x)).length / tw2.length >= 0.75) say('WARN', 'clarity', s.id, `the words on screen ("${line}") repeat what the caption already shows`, 'on-screen words ADD something (the verse, a label, a number); cut the repeat');
    }
    // somebody the shot lists who is never in the picture
    if (s.kind === 'scene') {
      const feetIn = (x: RActor) => [s.cam, s.camEnd].some((c) => { const q = projectPoint(c, x.pos); return q.depth > 0.3 && q.x > -60 && q.x < 1140 && q.y > 0 && q.y < 1920 * 0.78; });
      const out = s.actors.filter((x) => x.id !== s.pov && x.id !== s.ots && !inFrame(s, x.id) && !feetIn(x));
      // (a) the picture's own description names them
      const low = ' ' + s.shows.toLowerCase().replace(/[^a-z ]/g, ' ') + ' ', told = new Set<string>();
      for (const x of out) {
        const keys = [x.name, ...(p.cast[x.id].aliases ?? [])].map((nm) => nm.toLowerCase().split(/\s+/).pop()!).filter(Boolean);
        if (keys.some((k2) => (k2.length >= 6 ? low.includes(' ' + k2.slice(0, 6)) : low.includes(' ' + k2 + ' '))) && !told.has(x.name)) { told.add(x.name);
          say('WARN', 'clarity', s.id, `the picture is said to show ${x.name}, and ${x.name} is outside the frame`, 'the tall frame is narrow (about 24 degrees): bring them within it, turn the camera, or change what the picture shows'); }
      }
      // (b) a wide shot with other people, and not one of them in it
      const others = s.actors.filter((x) => x.id !== s.subject);
      if (!told.size && !s.pov && !s.ots && SIZE_RANK.indexOf(s.size ?? 'MS') <= 2 && others.length && others.every((x) => out.includes(x)))
        say('WARN', 'clarity', s.id, `a ${s.size} shot with ${others.length} other ${others.length > 1 ? 'people' : 'person'} in the place, and none of them in the picture`, 'the camera looks the other way: turn it, or move them into the view');
    }
    if (s.nWords > 16 && (s.move ?? 'drift') === 'hold' && !s.beats.length) say('WARN', 'clarity', s.id, `${s.nWords} words spoken over one still picture`, 'split the line across two pictures, or add an event inside the shot');
    // a person the line names should be in the picture (unless the picture is an example or a comparison on purpose)
    if (s.kind === 'scene' && (!s.device || s.device === 'literal')) {
      const w = wordsOf(s);
      for (const [id, c] of Object.entries(p.cast)) {
        const named = (c.aliases ?? []).some((al) => { const t = al.split(/\s+/).map(normWord); return w.some((_, k) => t.every((x, j) => w[k + j] === x)); });
        if (named && !inFrame(s, id) && s.pov !== id) say('WARN', 'clarity', s.id, `the line names ${c.name}, and ${c.name} is not in the picture`, `show ${c.name}, or mark the shot's device (example, comparison, time, metaphor) if the picture carries the line another way`);
      }
    }
    if (s.intensity !== undefined && s.intensity >= 7 && !s.feel) say('INFO', 'clarity', s.id, 'a high point with no "feel" written', 'say what the viewer should feel here: it decides the size and the cut');
  });
  const devices: Record<string, number> = {}; S.forEach((s) => { const d = s.device ?? (s.kind === 'scene' ? 'literal' : s.kind); devices[d] = (devices[d] ?? 0) + 1; });
  const nonLiteral = S.filter((s) => s.device && s.device !== 'literal').length;
  if (n >= 8 && nonLiteral < 3) say('WARN', 'clarity', '*', `only ${nonLiteral} picture(s) that are not the literal thing`, 'at least three: an example, a comparison, time made visible, a metaphor (shot-design VISUAL_STORYTELLING)');

  /* ---- rhythm ---- */
  S.forEach((s, i) => {
    const L = lens[i], mv = s.move ?? 'drift', still = mv === 'hold' || mv === 'drift';
    const marks = [s.t0, ...s.beats.map((b) => b.t).filter((t) => t > s.t0 && t < s.t1).sort((x, y) => x - y), s.t1];
    const gap = Math.max(...marks.slice(1).map((t, k) => t - marks[k]));
    if (gap > 4.0 && still) say('FAIL', 'rhythm', s.id, `nothing changes for ${gap.toFixed(1)} s`, 'cut it, move the camera with a reason, or add an event (beats)');
    else if (gap > 4.0) say('WARN', 'rhythm', s.id, `${gap.toFixed(1)} s with only a camera move`, 'give it one event inside the shot, or cut');
    else if (gap > 3.0 && still) say('WARN', 'rhythm', s.id, `${gap.toFixed(1)} s on a still picture`, 'an event, a move or a cut by 3 s');
    if (L < 0.4 && !has(s, 'burst')) say('WARN', 'rhythm', s.id, `a ${L.toFixed(2)} s shot`, 'under 0.4 s nobody reads it: lengthen it, or tag it burst if it is one of a run');
    if (i > 0) {
      const w = p.words.find((x) => s.t0 > x.start + 0.07 && s.t0 < x.end - 0.07);
      if (w && w.end - w.start > 0.2) say('WARN', 'rhythm', s.id, `the cut at ${s.t0.toFixed(2)} s lands inside the word "${w.word}"`, 'cut on the edge of a word (just before the word the new picture belongs to)');
    }
  });
  for (let i = 0; i + 3 < n; i++) { const w = lens.slice(i, i + 4), m = w.reduce((s, v) => s + v, 0) / 4; if (w.every((v) => Math.abs(v - m) <= 0.12 * m) && !S.slice(i, i + 4).some((s) => has(s, 'burst'))) { say('WARN', 'rhythm', S[i].id, `four shots in a row of about ${m.toFixed(1)} s: a metronome`, 'vary the length: a short one before a long one makes the long one land'); break; } }
  const mean = lens.reduce((s, v) => s + v, 0) / Math.max(1, n);
  if (mean > 3.2) say('WARN', 'rhythm', '*', `the average shot is ${mean.toFixed(1)} s`, 'the target is 1.8 to 2.8 s; find the long shots and split them');
  if (mean < 1.3) say('WARN', 'rhythm', '*', `the average shot is ${mean.toFixed(1)} s`, 'too fast to follow a thought: let the key pictures hold');
  const withI = S.filter((s) => s.intensity !== undefined && !has(s, 'hero'));
  if (withI.length >= 6) { const rho = spearman(withI.map((s) => s.intensity!), withI.map((s) => 1 / (s.t1 - s.t0))); if (rho < -0.25) say('WARN', 'rhythm', '*', `the cutting gets SLOWER as the story gets stronger (rank link ${rho.toFixed(2)})`, 'shorter shots toward the turn; one long held shot on the payoff is the exception, tag it hero'); }

  /* ---- coverage ---- */
  const scene = S.filter((s) => s.kind === 'scene');
  const sizes = [...new Set(scene.map((s) => s.size ?? 'MS'))], angles = [...new Set(scene.map((s) => (s.pov ? 'pov' : s.ots ? 'ots' : angleName(s.elev))))];
  if (scene.length >= 6 && sizes.length < 4) say('WARN', 'coverage', '*', `only ${sizes.length} shot sizes (${sizes.join(', ')})`, 'at least four: a wide to place us, a full body for an action, a close one for the feeling, an insert for the thing');
  if (scene.length >= 6 && angles.length < 3) say('WARN', 'coverage', '*', `only ${angles.length} kinds of angle (${angles.join(', ')})`, 'at least three, each for its meaning: low for authority, high for smallness, over the shoulder for listening, point of view to stand in their place');
  for (let i = 1; i < n; i++) if (sameFrame(S[i - 1], S[i]) && S[i].in === 'cut') say('WARN', 'coverage', S[i].id, `a jump cut: the same subject, size and angle as "${S[i - 1].id}"`, 'change the size by a clear step or the angle by 30 degrees, or do not cut');
  const seen: RShot[][] = []; scene.forEach((s) => { const g = seen.find((x) => sameFrame(x[0], s)); if (g) g.push(s); else seen.push([s]); });
  seen.filter((g) => g.length >= 3).forEach((g) => say('WARN', 'coverage', g[0].id, `the same shot ${g.length} times (${g.map((s) => s.id).join(', ')})`, 'a callback uses a new angle or size; a face seen five times the same way stops meaning anything'));
  const talk = scene.filter((s) => has(s, 'dialogue'));
  if (talk.length >= 2) {
    if (!talk.some((s) => !s.ots && !s.pov && s.actors.filter((x) => inFrame(s, x.id)).length >= 2)) say('WARN', 'coverage', talk[0].id, 'a conversation with no two-shot', 'one shot that holds both people in the frame, so we know where they stand');
    if (!talk.some((s) => s.ots || s.pov)) say('WARN', 'coverage', talk[0].id, 'a conversation with no over-the-shoulder or point-of-view shot', 'film the listener\'s side at least once');
  }
  if (n >= 8 && !S.some((s) => s.kind === 'insert' || s.size === 'INSERT' || s.size === 'ECU')) say('WARN', 'coverage', '*', 'no insert: nothing small is ever shown close', 'one small thing that matters (a hand, a word on a page, a coin)');
  for (let i = 1; i < n; i++) {
    // the line only matters across a straight cut: a wipe, a whip or a zoom-through says that time or place has moved on
    const a = S[i - 1], b = S[i]; if (a.kind !== 'scene' || b.kind !== 'scene' || a.place !== b.place || a.pov || b.pov || (b.in !== 'cut' && b.in !== 'action')) continue;
    const both = a.actors.filter((x) => b.actors.some((y) => y.id === x.id)); if (both.length < 2) continue;
    const A = both[0].pos, B = both[1].pos;
    if (sideOfLine(a.camEnd, A, B) * sideOfLine(b.cam, A, B) < 0 && !has(b, 'crossline')) say('FAIL', 'coverage', b.id, `the camera crosses the line between ${both[0].name} and ${both[1].name}: they swap sides of the screen`, 'stay on one side of the two people, cut to a neutral shot first, or tag the cut crossline if the jolt is wanted');
  }

  /* ---- staging, as the camera really sees it ---- */
  scene.forEach((s) => {
    const others = s.actors.filter((x) => x.id !== s.pov), subj = s.actors.find((x) => x.id === s.subject);
    if (s.elevAsked < s.elev - 3) say('WARN', 'coverage', s.id, `the low angle was flattened from ${s.elevAsked} to ${s.elev} degrees: the camera cannot go under the ground`, 'for this figure a true low angle needs a close size (MCU or CU); from farther away ask for a few degrees only');
    if (Math.min(s.cam.pos[1], s.camEnd.pos[1]) < 0.2) say('FAIL', 'coverage', s.id, `the camera is ${Math.min(s.cam.pos[1], s.camEnd.pos[1]) < 0 ? 'under' : 'on'} the ground (${Math.min(s.cam.pos[1], s.camEnd.pos[1]).toFixed(1)} m)`, 'a low angle needs a close size: from far away a camera that looks up has to stand below the floor. Use FS or closer, or a gentler angle');
    for (const c of [s.cam, s.camEnd]) {
      const hit = others.find((x) => Math.hypot(c.pos[0] - x.pos[0], c.pos[2] - x.pos[2]) < 0.6 && c.pos[1] < FIG.top + 0.2 && x.id !== s.ots);
      if (hit) { say('FAIL', 'coverage', s.id, `the camera stands inside ${hit.name}`, 'move the camera off the line between the two people (change yaw by 30 degrees or more), or move the person'); break; }
    }
    if (subj) {
      const k = subj.child ? FIG.child : 1, E = eyesOf(subj), e = projectPoint(s.cam, E), pxM = Math.abs(projectPoint(s.cam, [E[0], E[1] + 1, E[2]]).y - e.y);
      const head = {x: e.x, y: e.y - 0.12 * k * pxM, r: FIG.headR * k * pxM};
      if (head.r * 2 > 1080 * 0.98 && !s.pov) say('WARN', 'coverage', s.id, `the head is wider than the frame (${Math.round((head.r * 2 / 1080) * 100)} % of its width)`, 'for this big-headed figure a close-up is CU (1.9 m of picture height); closer cuts the head at both sides');
      // somebody nearer, in front of the subject's face
      const block = others.find((x) => { if (x.id === subj.id) return false; const q = projectPoint(s.cam, eyesOf(x)); if (q.depth < 0.3 || q.depth > e.depth - 0.3) return false;
        const kk = (x.child ? FIG.child : 1), p2 = Math.abs(projectPoint(s.cam, [x.pos[0], x.pos[1] + 1, x.pos[2]]).y - projectPoint(s.cam, x.pos).y), feet = projectPoint(s.cam, x.pos);
        const hx = q.x, hy = q.y - 0.12 * kk * p2, hr = FIG.headR * kk * p2, bw = (FIG.bodyW * kk * p2) / 2;
        const overHead = Math.hypot(hx - e.x, hy - e.y) < hr + 0.25 * pxM, overBody = Math.abs(feet.x - e.x) < bw + 0.2 * pxM && e.y > feet.y - FIG.bodyTop * kk * p2 && e.y < feet.y;
        return overHead || overBody; });
      if (block) say(block.id === s.ots ? 'WARN' : 'FAIL', 'coverage', s.id, `${block.name} stands between the camera and ${subj.name}'s face`, block.id === s.ots ? 'move the camera farther back and more to the side: the near head must sit in the outer third' : 'move the camera or the person: the face the shot is about must be clear');
      // words on the face
      const faceTop = e.y - FIG.faceUp * k * pxM, faceBot = e.y + FIG.faceDown * k * pxM, hookS = has(s, 'hook') && !!s.text?.length;
      if (e.depth > 0.3 && Math.abs(e.x - 540) < 330 + FIG.faceW * k * pxM) {
        if (hookS && faceBot > 768 - 110 && faceTop < 768 + 70) say('WARN', 'hook', s.id, 'the headline sits on the face', 'frame the face higher (eyeY about 0.24) and wider, or the headline hides the eyes and mouth');
        if (!hookS && s.text?.length && faceTop < 300 + (s.text.length - 1) * 150 + 40 && faceBot > 250) say('WARN', 'clarity', s.id, 'the words on screen sit on the face', 'frame the face lower or smaller, or keep one short label');
        if (!hookS && faceBot > 1920 * 0.62 && faceTop < 1920 * 0.72) say('WARN', 'clarity', s.id, 'the caption band crosses the face', 'eyes at 30 to 38 % of the height for close sizes');
      }
    }
    // a row: three or more people at almost one depth, side by side
    const vis = others.filter((x) => inFrame(s, x.id)).map((x) => ({x, q: projectPoint(s.cam, x.pos)})).sort((a, b) => a.q.depth - b.q.depth);
    for (let i = 0; i + 2 < vis.length; i++) if (vis[i + 2].q.depth - vis[i].q.depth < 0.7 && Math.abs(vis[i + 2].q.y - vis[i].q.y) < 60) { say('WARN', 'coverage', s.id, `${vis.slice(i, i + 3).map((v) => v.x.name).join(', ')} stand in a row`, 'stage in depth: one near, one middle, one far, on a diagonal'); break; }
  });

  /* ---- the hook, 0 to 7 s ---- */
  const s1 = S[0], firstCut = n > 1 ? S[1].t0 : p.dur;
  const sentEnd = p.words.findIndex((w) => /[.?!]["”']?$/.test(w.word)), line1 = p.words.slice(0, sentEnd < 0 ? p.words.length : sentEnd + 1);
  if (s1) {
    if (s1.kind === 'card') say('FAIL', 'hook', s1.id, 'the video opens on a card', 'frame 0 is a person or a thing in the middle of something');
    if ((s1.move ?? 'drift') === 'hold') say('WARN', 'hook', s1.id, 'the camera is still on frame 0', 'push in from the first frame');
    if (!s1.text?.length) say('WARN', 'hook', s1.id, 'no words on screen in the first shot', 'the whole hook as a headline from frame 0 (readable on mute)');
    if (line1.length > 11) say('WARN', 'hook', s1.id, `line 1 is ${line1.length} words`, '11 at most, 8 is better');
    if (!s1.beats.some((b) => b.t >= 0.6 && b.t <= 1.5)) say('WARN', 'hook', s1.id, 'no event on the subject at about one second', 'something HAPPENS to the subject at 1 s (not only a zoom)');
    if (firstCut < 1.9 || firstCut > 2.9) say('WARN', 'hook', n > 1 ? S[1].id : s1.id, `the first cut is at ${firstCut.toFixed(2)} s`, 'between 2.0 and 2.8 s');
    if (n > 1 && s1.subject && !inFrame(S[1], s1.subject) && S[1].pov !== s1.subject) say('WARN', 'hook', S[1].id, `the first cut drops the subject (${p.cast[s1.subject]?.name ?? s1.subject})`, 'the first cut goes CLOSER on the same subject, or to the same subject from a new side');
    const l1 = line1.map((w) => normWord(w.word));
    const subjNamed = s1.subject && (p.cast[s1.subject]?.aliases ?? []).some((al) => al.split(/\s+/).map(normWord).every((x) => l1.includes(x)));
    const anyNamed = s1.actors.some((x) => (p.cast[x.id]?.aliases ?? []).some((al) => al.split(/\s+/).map(normWord).every((y) => l1.includes(y)))) || (s1.pov && (p.cast[s1.pov]?.aliases ?? []).some((al) => al.split(/\s+/).map(normWord).every((y) => l1.includes(y))));
    if (!subjNamed && !anyNamed) say('WARN', 'hook', s1.id, 'nobody in the first picture is named in line 1', 'frame-0 subject = line-1 subject');
  }
  const proof = S.find((s) => has(s, 'proof')), answer = S.find((s) => has(s, 'answer')), rehook = S.find((s) => has(s, 'rehook')), payoff = S.find((s) => has(s, 'payoff'));
  if (!proof) say('WARN', 'hook', '*', 'no shot is tagged proof', 'the first checkable proof on screen by 7 s (a verse card, a ledger, a date)');
  else if (proof.t0 > 7.0) say('WARN', 'hook', proof.id, `the first proof arrives at ${proof.t0.toFixed(1)} s`, 'by 7 s');
  if (answer && answer.t0 < 8) say('FAIL', 'hook', answer.id, `the answer is given at ${answer.t0.toFixed(1)} s`, 'nothing answered before 8 s');
  if (answer && (answer.t0 / p.dur < 0.55 || answer.t0 / p.dur > 0.8)) say('WARN', 'hook', answer.id, `the answer lands at ${Math.round((answer.t0 / p.dur) * 100)} % of the video`, '60 to 75 %');
  if (!answer) say('INFO', 'hook', '*', 'no shot is tagged answer', 'tag the shot where the question is answered');
  if (rehook && (rehook.t0 / p.dur < 0.3 || rehook.t0 / p.dur > 0.62)) say('WARN', 'hook', rehook.id, `the re-hook is at ${Math.round((rehook.t0 / p.dur) * 100)} %`, '35 to 60 %');
  if (!rehook && n >= 8) say('INFO', 'hook', '*', 'no shot is tagged rehook', 'tag the new information that changes the size of the story (35-60 %)');
  if (payoff && payoff !== S[n - 1] && !(S[n - 1].in === 'loop')) say('WARN', 'hook', payoff.id, 'something comes after the payoff', 'the payoff is the last line: hidden ending');
  if (p.dur > 55.5) say(p.estimated ? 'WARN' : 'FAIL', 'rhythm', '*', `the video is ${p.dur.toFixed(1)} s${p.estimated ? ' (estimated timings)' : ''}`, '55 s at most');

  /* ---- every cut: Murch's six questions ---- */
  const cuts: CutNote[] = [];
  let fastRun = 0; const used: Record<string, number> = {};
  for (let i = 1; i < n; i++) {
    const a = S[i - 1], b = S[i], lost: string[] = []; let score = 100;
    // emotion (51): only the author can answer; without it the tool cannot give the points
    if (!a.feel && !b.feel) { score -= MURCH.emotion * 0.5; lost.push('emotion: neither shot says what to feel'); }
    // story (23): does the cut bring something new?
    const fresh = a.subject !== b.subject || (a.size ?? '') !== (b.size ?? '') || a.place !== b.place || a.kind !== b.kind || (b.text?.length ?? 0) > 0 || !!a.pov !== !!b.pov || !!a.ots !== !!b.ots || Math.abs(a.elev - b.elev) > 10;
    if (!fresh) { score -= MURCH.story; lost.push('story: the cut brings nothing new'); say('WARN', 'cut', b.id, `the cut from "${a.id}" brings nothing new (same subject, size, place, no new words)`, 'cut only to show something new; otherwise let the shot run'); }
    // rhythm (10): on a word edge
    const mid = p.words.find((x) => b.t0 > x.start + 0.07 && b.t0 < x.end - 0.07 && x.end - x.start > 0.2);
    if (mid) { score -= MURCH.rhythm; lost.push(`rhythm: inside "${mid.word}"`); }
    // eye trace (7)
    const A = subjScreen(a).b, B = subjScreen(b).a, eye = Math.hypot(A[0] - B[0], (A[1] - B[1]) * 1.78);
    if (eye > 0.36 && !has(b, 'eyejump') && b.in !== 'whip' && b.in !== 'zoomThrough') { score -= MURCH.eyeTrace; lost.push(`eye trace: the eye must jump ${Math.round(eye * 100)} % of the frame width`); say('WARN', 'cut', b.id, `the eye must jump ${Math.round(eye * 100)} % of the frame width to find the new subject`, 'put the new subject where the old one was, lead the eye (a look, a point), or tag eyejump'); }
    // the flat picture (5): screen sides; the space (4): nobody teleports
    if (issues.some((x) => x.shot === b.id && x.area === 'coverage' && x.level === 'FAIL')) { score -= MURCH.plane; lost.push('screen direction: the line is crossed'); }
    if (a.kind === 'scene' && b.kind === 'scene' && a.place === b.place && b.in === 'cut') {
      const moved = a.actors.filter((x) => { const y = b.actors.find((z) => z.id === x.id); return y && dist(x.pos, y.pos) > 1.5; });
      if (moved.length) { score -= MURCH.space; lost.push(`space: ${moved.map((x) => x.name).join(', ')} moved more than 1.5 m across a straight cut`); say('WARN', 'cut', b.id, `${moved.map((x) => x.name).join(', ')} is somewhere else after a straight cut`, 'show the move, or use a wipe or a time cut'); }
    }
    cuts.push({at: b.t0, from: a.id, to: b.id, transition: b.in, eye, score: Math.round(score), lost});
    checkTransition(p, i).forEach((x) => issues.push(x));
    const T = TRANSITIONS[b.in]; used[b.in] = (used[b.in] ?? 0) + 1;
    fastRun = T.fast ? fastRun + 1 : 0;
    if (fastRun === 3) say('WARN', 'transition', b.id, 'three fast transitions in a row', 'a plain cut between them: fast only reads as fast next to calm');
  }
  for (const [id, c] of Object.entries(used)) { const T = TRANSITIONS[id as TransitionId]; if (T.max !== undefined && c > T.max) say('WARN', 'transition', '*', `${T.name} used ${c} times (${T.max} at most)`, 'keep it for the cut it fits best; hard cuts for the rest'); }
  const fancy = S.filter((s, i) => i > 0 && s.in !== 'cut' && s.in !== 'action').length;
  if (n >= 8 && fancy / (n - 1) > 0.3) say('WARN', 'transition', '*', `${fancy} of ${n - 1} cuts are special transitions`, 'the hard cut on the beat is the default: 30 % special at most');

  const kinds: Record<string, number> = {}; S.forEach((s) => { kinds[s.kind] = (kinds[s.kind] ?? 0) + 1; });
  return {issues, cuts, stats: {shots: n, dur: p.dur, mean, median: median(lens), min: Math.min(...lens), max: Math.max(...lens), sizes, angles, kinds, devices, fancy,
    cutScore: cuts.length ? Math.round(cuts.reduce((s, c) => s + c.score, 0) / cuts.length) : 100, firstCut, proofAt: proof ? proof.t0 : null, answerAt: answer ? answer.t0 : null}};
};

/* ------------------------------------------------------------------ 6. out to the camera checks, and the record of changes ------------------------------------------------------------------ */
/** The plan as a shot table (docs/<video>/shots.json): the camera checks read it now, and later the finished picture is
    compared with it. */
export const planShots = (p: AnimPlan): ShotEntry[] => p.shots.map((s) => ({
  id: `${String(s.n).padStart(2, '0')} ${s.id}`, t0: s.t0, t1: s.t1, scene: s.place, cam: s.cam, ...(dist(s.cam.pos, s.camEnd.pos) > 0.02 || dist(s.cam.target, s.camEnd.target) > 0.02 ? {camEnd: s.camEnd} : {}),
  actors: s.kind === 'scene' ? s.actors.filter((x) => x.id !== s.pov).map((x) => ({id: x.id, head: eyesOf(x), ...(x.holy ? {holy: true} : {})})) : [],
  ...(s.subject && s.kind === 'scene' ? {subject: s.subject} : {}),
  tags: [...(s.tags ?? []), ...(s.pov ? ['pov'] : []), ...(s.ots ? ['ots'] : []), ...(s.kind !== 'scene' ? ['insert'] : []), ...(s.size === 'EWS' || s.size === 'WS' ? ['establishing'] : [])].filter((x, i, a) => a.indexOf(x) === i),
  move: s.kind === 'scene' ? ({pan: 'reveal', tilt: 'tiltReveal'} as Record<string, string>)[s.move ?? 'drift'] ?? s.move ?? 'drift' : 'hold',
}));

/** What changed between two versions of a plan, in plain lines (the record the review leaves). */
export const diffPlans = (a: AnimPlan, b: AnimPlan): string[] => {
  const out: string[] = [], A = new Map(a.shots.map((s) => [s.id, s])), B = new Map(b.shots.map((s) => [s.id, s]));
  for (const s of a.shots) if (!B.has(s.id)) out.push(`REMOVED  "${s.id}" (${s.t0.toFixed(1)}-${s.t1.toFixed(1)} s): ${s.shows}`);
  for (const s of b.shots) {
    const o = A.get(s.id);
    if (!o) { out.push(`ADDED    "${s.id}" (${s.t0.toFixed(1)}-${s.t1.toFixed(1)} s): ${s.shows}`); continue; }
    const ch: string[] = [];
    if (Math.abs(o.t0 - s.t0) > 0.05) ch.push(`starts ${o.t0.toFixed(2)} -> ${s.t0.toFixed(2)} s`);
    if (Math.abs((o.t1 - o.t0) - (s.t1 - s.t0)) > 0.1) ch.push(`length ${(o.t1 - o.t0).toFixed(1)} -> ${(s.t1 - s.t0).toFixed(1)} s`);
    for (const k of ['kind', 'size', 'subject', 'move', 'place', 'in', 'pov', 'ots', 'device', 'shows', 'feel'] as const) if ((o[k] ?? '') !== (s[k] ?? '')) ch.push(k === 'shows' || k === 'feel' ? `${k}: "${o[k] ?? ''}" -> "${s[k] ?? ''}"` : `${k} ${o[k] ?? 'none'} -> ${s[k] ?? 'none'}`);
    if (Math.abs((o.yaw ?? 0) - (s.yaw ?? 0)) > 5) ch.push(`camera side ${o.yaw ?? 0} -> ${s.yaw ?? 0} degrees`);
    const moved = s.actors.filter((x) => { const y = o.actors.find((z) => z.id === x.id); return y && dist(x.pos, y.pos) > 0.3; }).map((x) => x.name);
    const cast = (r: RShot) => r.actors.map((x) => x.id).sort().join();
    if (cast(o) !== cast(s)) ch.push(`people in the place ${o.actors.length} -> ${s.actors.length}`);
    if (moved.length) ch.push(`restaged: ${[...new Set(moved)].join(', ')}`);
    if (Math.abs(o.elev - s.elev) > 3) ch.push(`angle ${angleName(o.elev)} (${o.elev}) -> ${angleName(s.elev)} (${s.elev})`);
    if ((o.text ?? []).join(' | ') !== (s.text ?? []).join(' | ')) ch.push(`text [${(o.text ?? []).join(' | ')}] -> [${(s.text ?? []).join(' | ')}]`);
    if (o.beats.length !== s.beats.length) ch.push(`events inside ${o.beats.length} -> ${s.beats.length}`);
    if ((o.tags ?? []).join() !== (s.tags ?? []).join()) ch.push(`tags [${(o.tags ?? []).join(', ')}] -> [${(s.tags ?? []).join(', ')}]`);
    if (ch.length) out.push(`CHANGED  "${s.id}": ${ch.join('; ')}`);
  }
  return out;
};
