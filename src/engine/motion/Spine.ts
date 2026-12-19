/* SPINE PRESETS (Ultra T06, 2026-12-18) — poses for <Person spine={…}> (src/characters/SpineWarp.tsx).
   Numbers: docs/research/ULTRA_2026-12/06_BODY_BEND_RESEARCH.md §B3 (measured anchors: the pelvis moves 5–8 cm over the
   standing foot; hip and shoulder tilt are estimates bounded by gait studies). Pure functions of time: no state, no random.

   Sign rule everywhere: + = toward SCREEN-RIGHT on an unflipped figure. `side` = the foot that carries the weight:
   'l' = the screen-left foot. */
import type {SpinePose} from '../../characters/SpineWarp';

export type SpineOpts = {
  /** Christ, the Theotokos, saints, angels: a quieter stance (strength capped at 0.55) */
  holy?: boolean;
  /** elders: capped at 0.4 */
  elder?: boolean;
};

// ordinary people may go to 1.4: the rig's body is short and wide, so a pose needs a little more than life to read
const cap = (k: number, o: SpineOpts = {}) => Math.max(0, Math.min(o.holy ? 0.55 : o.elder ? 0.4 : 1.4, k));
const sm = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };

/** Weight on one leg. k 0–1 = how far the person has settled into it (0.5 = a quiet shift, 1 = a full, relaxed lean:
 *  soldiers at ease, the young, the bored). The hips slide over the standing foot and that hip rises; the shoulders tilt
 *  the other way so the neck comes back over the foot; the pelvis sinks a little. */
export function contrapposto(k: number, side: 'l' | 'r', o: SpineOpts = {}): SpinePose {
  const kk = cap(k, o), s = side === 'l' ? -1 : 1;
  return {shift: 31 * kk * s, hipTilt: 7 * kk * s, shoulderTilt: -5 * kk * s, drop: 6 * kk};
}

/** A sideways reach or lean (toward something, or away from it): the waist bends, the hips push the other way to keep
 *  the balance. deg + = leans to screen-right. Everyday ≤ 12°; a far reach up to 25°. */
export function sideBend(deg: number, o: SpineOpts = {}): SpinePose {
  const d = Math.max(-30, Math.min(30, deg)) * (o.holy ? 0.65 : 1);
  return {bend: d, shift: -d * 1.1, hipTilt: -d * 0.22};
}

/** The chest turned toward someone while the feet stay put (deg + = toward screen-right). Past about 25° a real person
 *  turns the hips too, so a third of the turn goes to the pelvis. */
export function chestTurn(deg: number, o: SpineOpts = {}): SpinePose {
  const d = Math.max(-45, Math.min(45, deg)) * (o.holy ? 0.8 : 1);
  return {twist: d * 0.67, hipYaw: d * 0.33};
}

/** A small bow from the hips (deg 5–30) seen from the front: the chest shortens and the pelvis goes back. */
export function bowHinge(deg: number): SpinePose {
  return {hinge: Math.max(0, Math.min(60, deg))};
}

/** Add poses (a weight shift + a turn + a reach). */
export function spineAdd(...ps: (SpinePose | null | undefined)[]): SpinePose {
  const out: SpinePose = {};
  const keys = ['shift', 'hipTilt', 'shoulderTilt', 'bend', 'twist', 'hipYaw', 'hinge', 'curl', 'drop'] as const;
  for (const p of ps) {
    if (!p) continue;
    for (const k of keys) if (p[k]) out[k] = (out[k] ?? 0) + (p[k] as number);
    if (p.anchor) out.anchor = {...out.anchor, ...p.anchor};
  }
  return out;
}

/** Blend two poses (u 0 → a, 1 → b). */
export function spineMix(a: SpinePose | null | undefined, b: SpinePose | null | undefined, u: number): SpinePose {
  const out: SpinePose = {};
  const keys = ['shift', 'hipTilt', 'shoulderTilt', 'bend', 'twist', 'hipYaw', 'hinge', 'curl', 'drop'] as const;
  for (const k of keys) { const v = (a?.[k] ?? 0) * (1 - u) + (b?.[k] ?? 0) * u; if (v) out[k] = v; }
  const an = u < 0.5 ? a?.anchor : b?.anchor;
  if (an) out.anchor = an;
  return out;
}

export type StanceKey = {
  /** seconds */
  at: number;
  /** which foot takes the weight from this moment ('c' = square on both feet) */
  side: 'l' | 'r' | 'c';
  /** strength 0–1 (default 0.7) */
  k?: number;
};

/** A standing person over time: the weight moves from foot to foot at the given moments. The move is LED BY THE HIPS
 *  (they slide and tilt first, taking `dur` seconds), the shoulders answer about 2 frames later, and the body dips a
 *  touch in the middle of the move (the knees unlock). Nothing snaps. */
export function stanceAt(keys: StanceKey[], t: number, o: SpineOpts & {dur?: number; fps?: number} = {}): SpinePose {
  const dur = o.dur ?? 0.7, lag = 2 / (o.fps ?? 30);
  const target = (k: StanceKey): SpinePose => (k.side === 'c' ? {} : contrapposto(k.k ?? 0.7, k.side, o));
  const at = (tt: number): {pose: SpinePose; moving: number} => {
    let cur: SpinePose = keys.length ? target(keys[0]) : {}, moving = 0;
    for (let i = 1; i < keys.length; i++) {
      if (tt < keys[i].at) break;
      const u = (tt - keys[i].at) / dur;
      const nxt = target(keys[i]);
      if (u >= 1) cur = nxt;
      else { cur = spineMix(cur, nxt, sm(u)); moving = Math.sin(Math.PI * Math.max(0, Math.min(1, u))); }
    }
    return {pose: cur, moving};
  };
  const hips = at(t), chest = at(t - lag);
  return {
    shift: hips.pose.shift, hipTilt: hips.pose.hipTilt,
    shoulderTilt: chest.pose.shoulderTilt,
    drop: (hips.pose.drop ?? 0) + 5 * hips.moving,
  };
}

/** A person who simply stands for a while: shifts weight every `every` seconds or so (seeded, never on a beat), a little
 *  differently each time. Use it for listeners and anyone waiting. Holy figures shift rarely and slightly. */
export function idleStance(t: number, seed = 0, o: SpineOpts & {every?: number; k?: number; first?: 'l' | 'r'} = {}): SpinePose {
  const every = o.every ?? (o.holy ? 9 : 6);
  const rnd = (n: number) => { const x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453; return x - Math.floor(x); };
  const keys: StanceKey[] = [];
  let side: 'l' | 'r' = o.first ?? (rnd(0.5) < 0.5 ? 'l' : 'r');
  let at = -every * rnd(1.5);
  for (let i = 0; at < t + 1 && i < 400; i++) {
    keys.push({at, side, k: (o.k ?? 0.7) * (0.75 + 0.5 * rnd(i + 2.5))});
    at += every * (0.7 + 0.6 * rnd(i + 7.5));
    side = side === 'l' ? 'r' : 'l';
  }
  return stanceAt(keys, t, o);
}
