/* NAMED SHOTS — size × angle presets with a real lens, a camera height, a default move and the MEANING each conveys
   (T4 camera upgrade 2026-12-18; doc docs/research/2026-12-18_UPGRADE/04_CAMERA.md §Presets + §Shot menu).

   Plain words: instead of guessing numbers, a scene says `shot(t, 'CU', 'low', {h: christFace})` and gets a close-up from a
   slightly low angle with an 65 mm portrait lens, the eyes on the upper-third line and clear of the captions. Each preset
   says what it MEANS, so the choice is a storytelling choice, not a random one. Reverence presets (HOLY) are the only
   angles used on Christ, the Theotokos, saints and angels for their key lines.

   Numbers come from the shot-design §3 table (picture height H for a 1.75 m person), converted to lenses (Lens.ts), plus
   classical grammar (Mascelli's camera angles, Katz's coverage, Block's contrast/affinity) — sources in the doc. */
import {Cam3Key, FRAME_H, FRAME_W, V3, fovFromMM} from './Lens';
import {Frame, frameCam} from './Moves';

export type ShotSize = 'EWS' | 'WS' | 'FS' | 'MS' | 'MCU' | 'CU' | 'ECU' | 'INSERT';
export type ShotAngle = 'eye' | 'low' | 'worm' | 'high' | 'overhead' | 'dutch' | 'ots' | 'pov' | 'profile';

/** Size table: H = metres of picture height at the subject; eyeY = where the subject point (eyes) sits (fraction of frame
    height: always outside the caption band 0.60–0.74); mm = default lens; meaning. */
export const SIZE: Record<ShotSize, {H: number; eyeY: number; mm: number; means: string; hold: [number, number]}> = {
  EWS: {H: 24, eyeY: 0.45, mm: 28, means: 'place, time of day, scale; the world before the person', hold: [1.8, 3.2]},
  WS: {H: 7, eyeY: 0.36, mm: 35, means: 'geography: who is where; groups; journeys', hold: [1.6, 3.0]},
  FS: {H: 2.7, eyeY: 0.24, mm: 40, means: 'the whole body acting: walking, kneeling, falling, a gesture with weight', hold: [1.4, 2.8]},
  MS: {H: 1.6, eyeY: 0.29, mm: 50, means: 'gesture + face together; teaching, explaining, a hand on a shoulder', hold: [1.4, 2.6]},
  MCU: {H: 1.1, eyeY: 0.32, mm: 60, means: 'speaking; the default for a line of dialogue', hold: [1.2, 2.4]},
  CU: {H: 0.7, eyeY: 0.34, mm: 65, means: 'emotion; a realisation; the face the line is about', hold: [1.0, 2.2]},
  ECU: {H: 0.32, eyeY: 0.36, mm: 85, means: 'the eyes; a single feeling at its peak; a tear (never on holy figures for shock)', hold: [0.6, 1.4]},
  INSERT: {H: 0.4, eyeY: 0.42, mm: 85, means: 'the small thing that matters: a hand, a rope, a coin, a seal, the verse', hold: [0.6, 1.2]},
};
/** Angle table: elev in degrees (− = camera below = LOW), default yaw off the face, dutch roll, meaning, and whether it may
    be used on a holy figure (reverence). */
export const ANGLE: Record<ShotAngle, {elev: number; yaw: number; roll?: number; means: string; holy: 'yes' | 'no' | 'context'}> = {
  eye: {elev: 2, yaw: 25, means: 'neutral, equal, honest', holy: 'yes'},
  low: {elev: -14, yaw: 22, means: 'authority, power, hope; the one who has the answer', holy: 'yes'},
  worm: {elev: -35, yaw: 15, means: 'overwhelming power / a giant / a towering threat (Goliath, Pharaoh)', holy: 'context'},
  high: {elev: 32, yaw: 25, means: 'smallness, loss, vulnerability, seen from above (by God, by a crowd)', holy: 'context'},
  overhead: {elev: 82, yaw: 0, means: 'a pattern, a map-like truth, a body laid out, the table seen from above', holy: 'context'},
  dutch: {elev: 2, yaw: 25, roll: 8, means: 'unease, chaos, a world off its axis (5–12°)', holy: 'no'},
  ots: {elev: 4, yaw: 0, means: 'listening, confrontation; we stand with the listener', holy: 'yes'},
  pov: {elev: 0, yaw: 0, means: 'immersion: we see through their eyes', holy: 'context'},
  profile: {elev: 1, yaw: 85, means: 'two sides facing off; a silhouette against light', holy: 'yes'},
};

export type ShotOpts = {
  /** subject point (eyes) in world metres */
  h: V3;
  /** override yaw (deg). Sign = which side of the face we film (keep one side per conversation: the 180° line). */
  yaw?: number;
  /** override elevation */
  elev?: number;
  /** override lens */
  mm?: number;
  /** override H (metres) */
  H?: number;
  /** horizontal placement: 'center' | 'left' | 'right' (thirds) or a px value */
  place?: 'center' | 'left' | 'right' | number;
  /** override where the subject point sits vertically (fraction of frame height; keep it outside 0.60–0.74) */
  eyeY?: number;
};
/** The frame for a size + angle (use with Moves.frameMove / pushIn etc.). */
export const shotFrame = (size: ShotSize, angle: ShotAngle, o: ShotOpts): Frame => {
  const S = SIZE[size], A = ANGLE[angle];
  const screenX = typeof o.place === 'number' ? o.place : o.place === 'left' ? FRAME_W * 0.37 : o.place === 'right' ? FRAME_W * 0.63 : FRAME_W / 2;
  return {h: o.h, H: o.H ?? S.H, faceY: (o.eyeY ?? S.eyeY) * FRAME_H, screenX, yaw: o.yaw ?? A.yaw, elev: o.elev ?? A.elev, mm: o.mm ?? S.mm};
};
/** A camera key for a named shot. `roll` (dutch) is returned separately — pass it to <CameraFrame roll>. */
export const shot = (t: number, size: ShotSize, angle: ShotAngle, o: ShotOpts): Cam3Key & {roll: number} => ({...frameCam(t, shotFrame(size, angle, o)), roll: ANGLE[angle].roll ?? 0});

/* ---------------- over-the-shoulder that RESPECTS the 180° line ---------------- */
/** OTS camera behind `listener`, looking at `speaker`. `lineSide` (+1 / −1) is the side of the LISTENER→SPEAKER line *as
    seen for the pair (a, b) sorted by id* — so passing the SAME lineSide for both reverse OTS shots keeps the camera on ONE
    side of the line. (Caution: Stylized3DEnvironment.overShoulder's `side` is relative to each listener's own right
    shoulder, so the SAME `side` on both reverses CROSSES the line — see the doc's proposed patch.) */
export const otsShot = (t: number, listener: V3, speaker: V3, lineSide: 1 | -1 = 1, o: {back?: number; out?: number; up?: number; mm?: number; aimY?: number} = {}): Cam3Key => {
  const dx = speaker[0] - listener[0], dz = speaker[2] - listener[2];
  const L = Math.hypot(dx, dz) || 1;
  const fx = dx / L, fz = dz / L;
  // the line's normal is fixed by the pair's spatial order (left-most first), not by who is speaking
  const swap = listener[0] > speaker[0] || (listener[0] === speaker[0] && listener[2] > speaker[2]);
  const nx = (swap ? fz : -fz) * lineSide, nz = (swap ? -fx : fx) * lineSide;
  const back = o.back ?? 0.75, out = o.out ?? 0.34;
  const pos: V3 = [listener[0] - fx * back + nx * out, listener[1] + (o.up ?? 0.1), listener[2] - fz * back + nz * out];
  const target: V3 = [speaker[0], speaker[1] + (o.aimY ?? -0.06), speaker[2]];
  return {t, pos, target, fov: fovFromMM(o.mm ?? 60)};
};

/* ---------------- reverence presets (holy figures) ---------------- */
/** How the channel films Christ, the Theotokos, saints and angels. Researched from The Passion of the Christ (Caravaggio
    light, faces), The Chosen (scenes "shrink" around Jesus: closer, quieter, the focus on the person He speaks to), The
    Prince of Egypt (the burning bush: God shown by light, sound and the world reacting, never a face), plus icon practice
    (frontal stillness). Rules: no dutch, no whip INTO a holy close-up, no impact shake, no punch-ins (slow pushes only),
    no ECU of a holy face for shock, never cut at the neck, light from behind/above, stillness wins. */
export const HOLY = {
  /** teaching / the key line: low 3/4, portrait lens, a slow push landing on the key word */
  teach: {size: 'MCU' as ShotSize, angle: 'low' as ShotAngle, elev: -12, yaw: 22, mm: 65, move: 'pushIn ×0.85 over 2.5–4 s', light: 'soft 3/4 front key + warm rim', shake: 'breath only'},
  /** a promise / verdict spoken to one person: OTS from the hearer, then the hearer's CU */
  promise: {size: 'CU' as ShotSize, angle: 'ots' as ShotAngle, elev: -6, yaw: 0, mm: 65, move: 'hold, 1 % breathe', light: 'key behind Him, rim on the hair', shake: 'breath only'},
  /** glory / resurrection / transfiguration: low wide, light behind, crane up as He rises or steps */
  glory: {size: 'FS' as ShotSize, angle: 'low' as ShotAngle, elev: -18, yaw: 15, mm: 35, move: 'crane up + slow push', light: 'radiance from behind the whole figure (never a disc at the head)', shake: 'none'},
  /** icon moment: frontal, symmetric, still — for a direct gaze at the viewer (frame 0 / payoff) */
  icon: {size: 'MCU' as ShotSize, angle: 'eye' as ShotAngle, elev: -4, yaw: 0, mm: 65, move: 'very slow push (≤ 5 %)', light: 'soft frontal + rim', shake: 'breath only'},
  /** the cross: close = low 3/4 looking up (never down at Him in mockery); far = high wide for the loneliness of the hill */
  crossClose: {size: 'MS' as ShotSize, angle: 'low' as ShotAngle, elev: -20, yaw: 25, mm: 50, move: 'slow arc 10–15°', light: 'darkening noon, backlit', shake: 'none (quake only on Matt 27:51, halved)'},
  crossFar: {size: 'WS' as ShotSize, angle: 'high' as ShotAngle, elev: 22, yaw: 30, mm: 35, move: 'slow pull-out', light: 'storm deck, a torn band of light', shake: 'none'},
  /** prayer (Gethsemane): from slightly behind the shoulder or a 3/4 profile, stillness, the moon/key light rim */
  prayer: {size: 'MS' as ShotSize, angle: 'profile' as ShotAngle, elev: 6, yaw: 70, mm: 65, move: 'hold or tiny push', light: 'moonlight rim', shake: 'breath only'},
  /** a miracle: show the WITNESSES react first (CU, eyes), then the work, then Him calm — the camera stays steady */
  miracle: {size: 'MCU' as ShotSize, angle: 'low' as ShotAngle, elev: -10, yaw: 25, mm: 60, move: 'push on the witness, hold on Him', light: 'warm rising light on the healed', shake: 'none'},
} as const;
/** Reverence check for a planned shot on a holy subject. Returns the problems in plain words (empty = fine). */
export const reverenceIssues = (p: {angle: ShotAngle; size: ShotSize; move?: string; shake?: string; roll?: number; tags?: string[]}) => {
  const out: string[] = [];
  const tags = p.tags ?? [];
  if (p.angle === 'dutch' || Math.abs(p.roll ?? 0) > 0.5) out.push('dutch / roll on a holy figure — keep the horizon level');
  if ((p.angle === 'high' || p.angle === 'overhead') && !tags.some((x) => ['cross', 'grief', 'prayer', 'tomb'].includes(x))) out.push('high angle on a holy figure outside the cross/grief/prayer beats reads as diminishing Him');
  if (p.angle === 'worm') out.push('worm\'s-eye on a holy figure reads as a threat; use HOLY.glory (low −18°) instead');
  if (p.move && /punch|whip|dolly ?zoom/i.test(p.move)) out.push(`"${p.move}" on a holy figure — use a slow push or a hold`);
  if (p.shake && /impact|footstep/i.test(p.shake)) out.push('impact shake on a holy figure — holy moments get light, not shake');
  if (p.size === 'ECU' && !tags.includes('eyes-gentle')) out.push('ECU of a holy face — only for a gentle look (tag eyes-gentle), never for shock');
  return out;
};

/** Lens → fov convenience for scenes that still pass fov to camAt keys. */
export const fovOfSize = (size: ShotSize) => fovFromMM(SIZE[size].mm);
/** Size class from a picture height H (m) — used by the continuity checker. */
export const sizeFromH = (H: number): ShotSize => (H >= 14 ? 'EWS' : H >= 4.2 ? 'WS' : H >= 2.1 ? 'FS' : H >= 1.35 ? 'MS' : H >= 0.9 ? 'MCU' : H >= 0.5 ? 'CU' : 'ECU');
export const SIZE_ORDER: ShotSize[] = ['EWS', 'WS', 'FS', 'MS', 'MCU', 'CU', 'ECU', 'INSERT'];
/** Angle class from an elevation (deg). */
export const angleFromElev = (elev: number): ShotAngle => (elev <= -25 ? 'worm' : elev <= -7 ? 'low' : elev >= 60 ? 'overhead' : elev >= 15 ? 'high' : 'eye');
