/* CLEAR GROUND (stage 6, 2026-12-26): keep the figure clear of what is behind it, and put the detail where it belongs.
   Opt-in, a new file, pure functions (no drawing), used by no finished video.

   The pass over every shot found 97 shots with a bare one-colour background and 13 where the person had the value of the
   wall behind. Both have the same cure, and it is a PLAN, not a filter:

     valueOf(hex)                        how light a colour is, 0 (black) to 1 (white), as the eye sees it
     standsOut(figure, ground)           is the figure at least one clear value step from the ground behind it?
     groundFor(figure, ground)           the same ground, lighter or darker, until the figure stands out (hue kept)
     quietZone(cam, feet, height)        the part of the picture behind head and shoulders: nothing busy goes there
     keepQuiet(things, zones, cam)       takes dressing out of the quiet zones (a jar behind a face is a hat)
     dressNear(feet, room, n, seed)      where detail belongs: at the floor line near the person, on the wall side, never in a row

   The rule it serves (06_WORLD_RESEARCH.md, rules 1 to 5): three value groups, the strongest contrast at the head, the hands
   and the story object, detail where the figure touches the world, quiet behind the head. */
import type {Cam3, V3} from '../Stylized3DEnvironment';
import {projectPoint} from '../camera/Lens';
import {hash01} from '../physics/WorldMotion';

const hex3 = (hex: string): [number, number, number] => { const h = hex.replace('#', ''); const s = h.length === 3 ? h.split('').map((c) => c + c).join('') : h; return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16) / 255) as [number, number, number]; };
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('').toUpperCase();
const lin = (v: number) => (v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4));
/** How light a colour looks, 0 to 1 (CIE L* / 100: equal steps look equal). White 1, mid grey about 0.53, black 0. */
export const valueOf = (hex: string): number => { const [r, g, b] = hex3(hex).map(lin); const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b; return (Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y) / 100; };

/** One clear step of value. Under this a figure melts into its ground at phone size (our working number, not a measured law). */
export const VALUE_STEP = 0.18;
export type StandOut = {ok: boolean; /** the smallest difference of value between a figure tone and the ground */ least: number; /** the tone that is closest to the ground */ worst: string; note: string};
/** Does the figure stand out? `figure` = its biggest tones (robe, mantle, hair: NOT the skin, skin is never changed).
 *  It stands out when its LARGEST tone (the first) is a value step from the ground; a second tone may be closer. */
export function standsOut(figure: string[], ground: string, step = VALUE_STEP): StandOut {
  if (!figure.length) return {ok: true, least: 1, worst: '', note: 'no figure colours were given: nothing to compare'};
  const g = valueOf(ground), d = figure.map((c) => Math.abs(valueOf(c) - g));
  const least = Math.min(...d), worst = figure[d.indexOf(least)], main = d[0];
  return {ok: main >= step, least, worst, note: main >= step ? `the main tone is ${main.toFixed(2)} from the ground (a step is ${step})` : `the main tone ${figure[0]} is only ${main.toFixed(2)} from the ground ${ground}: change the ground, the light on it, or where the person stands`};
}
/** The ground a figure needs: the SAME hue, moved lighter or darker (whichever is the smaller change) until the figure's
 *  main tone is a value step away. The figure is never changed. Returns the ground unchanged when it already works. */
export function groundFor(figure: string[], ground: string, step = VALUE_STEP): {color: string; changed: boolean; by: number} {
  if (standsOut(figure, ground, step).ok) return {color: ground, changed: false, by: 0};
  const fv = valueOf(figure[0]), base = hex3(ground);
  const scaled = (k: number) => (k <= 1 ? base.map((v) => v * k) : base.map((v) => v + (1 - v) * (k - 1)));   // k < 1 darker, 1..2 lighter
  let best: {color: string; by: number} | null = null;
  for (let i = 1; i <= 200; i++) for (const k of [1 - i / 200, 1 + i / 200]) {
    const c = toHex(scaled(k));
    if (Math.abs(valueOf(c) - fv) >= step) { const by = valueOf(c) - valueOf(ground); if (!best || Math.abs(by) < Math.abs(best.by)) best = {color: c, by}; }
    if (best && i > 4 && Math.abs(valueOf(toHex(scaled(1 - i / 200))) - valueOf(ground)) > Math.abs(best.by) && Math.abs(valueOf(toHex(scaled(1 + i / 200))) - valueOf(ground)) > Math.abs(best.by)) return {...best, changed: true};
  }
  return best ? {...best, changed: true} : {color: ground, changed: false, by: 0};
}

export type Zone = {x0: number; y0: number; x1: number; y1: number};
/** The part of the picture behind a person's head and shoulders, in pixels: nothing with an outline of its own goes there
 *  (a jar, a lamp, a window edge, another head). `height` = the person's height in metres (a 2027 adult: 1.92 to the hair). */
export function quietZone(cam: Cam3, feet: V3, height = 1.92, pad = 1): Zone {
  const top = projectPoint(cam, [feet[0], feet[1] + height, feet[2]]), sh = projectPoint(cam, [feet[0], feet[1] + height * 0.72, feet[2]]);
  const px = Math.abs(sh.y - top.y) / (height * 0.28);                    // pixels a metre at the person
  const half = 0.34 * px * pad;                                           // head 0.2 m wide in this rig's proportions is drawn wider: 0.34 m covers hair and beard
  return {x0: top.x - half, x1: top.x + half, y0: top.y - 0.08 * px * pad, y1: sh.y + 0.06 * px};
}
/** Take out every thing whose picture falls in a quiet zone. A thing = a floor point and a height in metres. Things NEARER
 *  than the person are kept (they cannot be behind the head). Returns what stays and what was taken out, with the reason. */
export function keepQuiet<T extends {x: number; y?: number; z: number; h?: number}>(things: T[], zones: {zone: Zone; depth: number}[], cam: Cam3): {keep: T[]; out: T[]} {
  const keep: T[] = [], out: T[] = [];
  for (const it of things) {
    const a = projectPoint(cam, [it.x, it.y ?? 0, it.z]), b = projectPoint(cam, [it.x, (it.y ?? 0) + (it.h ?? 0.4), it.z]);
    const hit = zones.some(({zone, depth}) => a.depth > depth + 0.05 && Math.min(a.x, b.x) - 12 < zone.x1 && Math.max(a.x, b.x) + 12 > zone.x0 && b.y < zone.y1 && a.y > zone.y0);
    (hit ? out : keep).push(it);
  }
  return {keep, out};
}
/** How far a person is from the camera, for `keepQuiet` */
export const depthOf = (cam: Cam3, p: V3): number => projectPoint(cam, p).depth;

/** Where a few small things belong near a person so the floor is not bare: beside the feet toward the nearest wall, in an
 *  uneven group (never a row, never symmetric), none nearer than 0.45 m to the feet and none between the person and the lens.
 *  Returns floor points in metres; choose WHAT goes there from the place's scatter recipe (object-truth decides). */
export function dressNear(feet: V3, room: {x0: number; x1: number; z0: number; z1: number}, n: number, seed: number, cam?: Cam3): V3[] {
  const toLeft = feet[0] - room.x0, toRight = room.x1 - feet[0], side = toLeft < toRight ? -1 : 1, reach = Math.min(1.6, Math.max(0.6, Math.min(toLeft, toRight) - 0.2));
  const out: V3[] = [];
  for (let i = 0; i < n * 6 && out.length < n; i++) {
    const r = 0.5 + hash01(seed * 3.3 + i) * (reach - 0.5), a = (hash01(seed * 5.1 + i) - 0.5) * 1.5;
    const p: V3 = [feet[0] + side * r * Math.cos(a), feet[1], feet[2] - Math.abs(r * Math.sin(a)) - 0.1 - hash01(seed + i) * 0.5];
    if (p[0] < room.x0 + 0.15 || p[0] > room.x1 - 0.15 || p[2] < room.z0 + 0.15 || p[2] > room.z1 - 0.15) continue;
    if (out.some((q) => Math.hypot(q[0] - p[0], q[2] - p[2]) < 0.3)) continue;
    if (cam && projectPoint(cam, p).depth < projectPoint(cam, feet).depth) continue;
    out.push(p);
  }
  return out;
}
