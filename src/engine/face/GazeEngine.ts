/* =====================================================================================================================
   GazeEngine — where a character LOOKS, moment by moment, the way people really move their eyes and head
   (2026-12-18, face upgrade track T2). OPT-IN: pure functions; nothing changes until a scene uses it.

   PLAIN WORDS: you tell it WHAT the character is doing ("listening to Peter", "speaking to Mary", "thinking", "staring at the
   tomb") and it writes the eye movements a real person would make — quick jumps (saccades) between spots on the other
   person's face, a glance away now and then, looking away to think, looking away when starting to speak and back at the
   listener to finish, the head joining in only for big looks, the eyes lying a little low when looking down (the lid follows),
   and the tiny never-still drift of a living eye.

   THE NUMBERS (docs/research/2026-12-18_UPGRADE/02_FACE.md §2.3)
   • SACCADE duration grows with size: D ≈ 2.2 ms/° × A + 21 ms (main sequence; arXiv 1906.07183) → a 10° jump ≈ 43 ms
     (1–2 frames), 40° ≈ 110 ms (3–4 frames). Fast start, softer landing. Big ones (> 20°) undershoot ~8 % and a small
     CORRECTIVE saccade follows 120–180 ms later.
   • EYES LEAD, HEAD FOLLOWS: the head starts 20–40 ms after the eye (≈ 1 frame); gaze shifts under ~20° use almost no head;
     above that the head does more and more; the eye in its socket rarely goes past ~35° (Freedman & Sparks). After the eye
     lands, the head keeps turning and the eye counter-rotates (VOR) so the GAZE stays put — automatic here.
   • CONVERSATION (Kendon 1967; Argyle & Cook 1976): LISTENERS hold long looks at the speaker broken by brief glances away;
     SPEAKERS look away at the start of most utterances (> 70 %) and back at the listener as they finish (> 70 %).
     Face-to-face, people look at the partner's FACE ~60 % of the time in bouts of ~2.2 s (Rogers et al. 2018) — moving
     between the eyes and the mouth.
   • THINKING = GAZE AVERSION (Glenberg et al. 1998; Doherty-Sneddon & Phelps 2005): eyes leave the face, up or to one side,
     held, drifting — never back to the partner until the thought lands.
   • LID–EYE COUPLING (Becker & Fuchs 1988): the upper lid follows the eye vertically — looking DOWN lowers the lid (reads as
     modest / sad / reading), looking UP lifts it.
   • VERGENCE: both eyes turn in for a near target (half-angle = atan(3.15 cm / distance)): 4.5° each at 40 cm, ~1° at 2 m.
     The rig shares one lookX for both eyes, so this is OUTPUT for a future per-eye patch (see the doc) — capped so it never
     reads cross-eyed.

   UNITS (rig): eye-in-orbit = `lookX/lookY` look units (x + = toward the faced side, y + = down), head = `turn` (yaw) and
   `pitch` (+ = down). Default conversions: 1 look unit = 30° of eye, turn 1 = 40° of head (threeQuarter mode), pitch 1 = 25°.

   USE:
     const G = makeGazeTrack({seed: 'mary', targets: {peter: [0.55, 0.02], tomb: [-0.4, 0.2]},
       segments: [[-1, 'listen', {target: 'peter'}], [T.think, 'think'], [T.reveal, 'stare', {target: 'tomb'}]], until: 30});
     const g = G.at(t);
     <CharacterRig … turnMode="threeQuarter" darts={false} life={{dart: [0, 0]}} aim={g.eye} turn={g.head.yaw} pitch={g.head.pitch}
       facePost={(f) => ({...f, lid: [Math.min(0.95, f.lid[0] + g.lidAdd), f.lid[1], f.lid[2]]})} />
     Feed G.shifts into BlinkModel (`gazeShifts`) so big looks carry their blink.
   ===================================================================================================================== */
import {clamp, easeInOutSine, flowCurve, lerp, noise1, rand01, randLogNormal, saccadeProfile} from './faceMath';

export type XY = [number, number];
/** a gaze target: look units (facing-relative, y + = down), optionally with a distance in metres (vergence) */
export type GazeTarget = XY | {x: number; y: number; dist?: number};
export type GazeMode =
  | 'attend'   // fixate a person: small saccades eyes ↔ eyes ↔ mouth
  | 'listen'   // attend + brief glances away every few seconds (Kendon's listener)
  | 'speak'    // look away as each phrase starts, back to the listener before it ends (Kendon's speaker) — needs `phrases`
  | 'think'    // gaze aversion: up/side, held, drifting
  | 'recall'   // down and to the side, defocused
  | 'scan'     // searching the surroundings (fear, looking for someone): bigger jumps, short fixations
  | 'stare'    // locked on the target: no micro-saccades (terror, stunned, the miracle)
  | 'down'     // reading / looking at the hands or an object below: small reading saccades
  | 'lowered'; // eyes cast DOWN and held (shame, a bowed head, grief): almost still, a slow drift, a little to one side (Ultra T11)
export type GazeSegment = [number, GazeMode, {target?: GazeTarget | string; side?: -1 | 1; amp?: number;
  /** opt-in (life engine 2026-12-25): where the HEAD goes with this look, in look units (absolute, not a share) */
  headTo?: XY}?];
/** opt-in (life engine 2026-12-25): this person's own way of moving the head */
export type HeadStyle = {
  /** divides the length of every head move (0.7 slow … 1.4 quick) */
  tempo: number;
  /** wind-up and overshoot as a share of the move (holy: 0 and at most 0.03) */
  antic: number; over: number;
  /** frames the head starts after the eyes (default 2) */
  lag?: number;
};

export type GazePlan = {
  seed: string | number;
  fps?: number;
  /** named targets (look units, facing-relative) */
  targets?: Record<string, GazeTarget>;
  segments: GazeSegment[];
  /** explicit one-off looks [seconds, target, headShare 0..1?] — hold until the next look or segment */
  looks?: [number, GazeTarget | string, number?][];
  /** this character's own phrases (seconds) for 'speak' mode — phrasesOf(words) from faceMath */
  phrases?: {start: number; end: number}[];
  /** holy figures: calmer — longer fixations, smaller aversions, no frantic scanning */
  holy?: boolean;
  /** 1 = normal head share; 0 = eyes only (a still icon-like figure); 1.5 = a head-led, animated person */
  headShare?: number;
  /** opt-in (life engine 2026-12-25): the head moves in this person's own tempo and flow; moves add up, so a look that comes
   *  in the middle of a head turn never stops it. Absent = as before. */
  headStyle?: HeadStyle;
  /** opt-in (life engine 2026-12-25): looks over 4° take this many times longer (holy eyes glide, they never dart). Default 1. */
  eyeSlow?: number;
  degPerLook?: number;
  degPerTurn?: number;
  degPerPitch?: number;
  until?: number;
};

type Fix = {t: number; g: XY; dist: number; micro: boolean; mode: GazeMode; head?: number; headTo?: XY};
export type GazeShift = {t: number; deg: number; head: boolean};

const tgt = (plan: GazePlan, v: GazeTarget | string | undefined, fallback: XY = [0, 0]): {g: XY; dist: number} => {
  const r = typeof v === 'string' ? plan.targets?.[v] : v;
  if (!r) return {g: fallback, dist: 2};
  if (Array.isArray(r)) return {g: [r[0], r[1]], dist: 2};
  return {g: [r.x, r.y], dist: r.dist ?? 2};
};

/** Build the fixation list (pure). Each fixation = where the GAZE (eye + head) points from time t. */
function buildFixations(plan: GazePlan): Fix[] {
  const seed = String(plan.seed), until = plan.until ?? 180, holy = !!plan.holy;
  const slow = holy ? 1.4 : 1, small = holy ? 0.65 : 1;
  const segs = [...plan.segments].sort((a, b) => a[0] - b[0]);
  const looks = [...(plan.looks ?? [])].sort((a, b) => a[0] - b[0]);
  // boundaries where the behaviour changes
  const bounds = [...segs.map((s) => ({t: s[0], seg: s as GazeSegment | null, look: null as null | [number, GazeTarget | string, number?]})),
    ...looks.map((l) => ({t: l[0], seg: null, look: l}))].sort((a, b) => a.t - b.t);
  const fx: Fix[] = [];
  const side = (rand01(seed, 'side') < 0.5 ? -1 : 1) as -1 | 1;      // each person has a favourite side to look away to
  for (let b = 0; b < bounds.length; b++) {
    const B = bounds[b], tEnd = Math.min(until, b + 1 < bounds.length ? bounds[b + 1].t : until);
    let t = Math.max(B.t, -1);
    if (B.look) {
      const T = tgt(plan, B.look[1]);
      fx.push({t, g: T.g, dist: T.dist, micro: true, mode: 'attend', head: B.look[2]});
      continue;
    }
    const [, mode, o = {}] = B.seg!;
    const T = tgt(plan, o.target);
    const sd = o.side ?? side, amp = (o.amp ?? 1) * small;
    let k = 0;
    const firstFix = fx.length;
    const face = (j: number): XY => {
      // a person's face: two eyes and the mouth (≈ 2–4° apart at conversation distance)
      const r = rand01(seed, 'fp', b, j);
      return r < 0.38 ? [T.g[0] - 0.035, T.g[1] - 0.02] : r < 0.76 ? [T.g[0] + 0.035, T.g[1] - 0.02] : [T.g[0], T.g[1] + 0.05];
    };
    const push = (tt: number, g: XY, m: GazeMode, micro = true, dist = T.dist) => { if (tt < tEnd) fx.push({t: tt, g, dist, micro, mode: m, ...(o.headTo && fx.length === firstFix ? {headTo: o.headTo} : {})}); };
    if (mode === 'stare') { push(t, T.g, mode, false); continue; }
    if (mode === 'speak') {
      const ph = (plan.phrases ?? []).filter((p) => p.end > t && p.start < tEnd);
      // before the first phrase: attend the listener
      let tt0 = t;
      const firstStart = ph.length ? ph[0].start - 0.15 : tEnd;
      while (tt0 < firstStart && k < 4000) { push(tt0, face(k++), 'attend'); tt0 += randLogNormal(0.55 * slow, 0.5, seed, 'spa', k); }
      ph.forEach((p, n) => {
        const len = p.end - p.start;
        const stop = Math.min(tEnd, n + 1 < ph.length ? ph[n + 1].start - 0.15 : tEnd);   // until the next phrase's look-away
        let tt = Math.max(t, p.start - 0.1);
        if (rand01(seed, 'sp', p.start) < 0.72 && len > 0.6) {
          // look AWAY as the phrase starts (planning), come BACK to the listener before it ends (Kendon: > 70 % each)
          const away: XY = [T.g[0] - sd * (0.3 + 0.2 * rand01(seed, 'sx', p.start)) * amp, T.g[1] + (rand01(seed, 'sy', p.start) < 0.5 ? -0.25 : 0.22) * amp];
          push(tt, away, 'think', true, 3);
          tt = Math.min(Math.max(p.start + 0.45, p.start + len * (0.35 + 0.3 * rand01(seed, 'sb', p.start))), p.end - 0.3);
        }
        while (tt < stop && k < 4000) { push(tt, face(k++), 'attend'); tt += randLogNormal(0.5 * slow, 0.5, seed, 'spf', k); }
      });
      continue;
    }
    while (t < tEnd && k < 4000) {
      switch (mode) {
        case 'attend':
          push(t, face(k), mode); t += randLogNormal(0.55 * slow, 0.5, seed, 'af', b, k); break;
        case 'listen': {
          // long looks at the speaker's face; every ~4–7 s a brief glance away (0.4–1 s)
          const glanceDue = rand01(seed, 'lg', b, k) < 0.12 / slow && k > 2;
          if (glanceDue) {
            const away: XY = [T.g[0] - sd * (0.25 + 0.25 * rand01(seed, 'lx', b, k)) * amp, T.g[1] + (0.1 + 0.2 * rand01(seed, 'ly', b, k)) * amp];
            push(t, away, 'listen', true, 3); t += randLogNormal(0.7, 0.4, seed, 'lgd', b, k);
          } else { push(t, face(k), 'attend'); t += randLogNormal(0.6 * slow, 0.5, seed, 'lf', b, k); }
          break;
        }
        case 'think': {
          const up = rand01(seed, 'tu', b) < 0.6 ? -1 : 1;
          const base: XY = [T.g[0] - sd * 0.45 * amp, (up < 0 ? -0.45 : 0.4) * amp];
          const drift: XY = [base[0] + (rand01(seed, 'tdx', b, k) - 0.5) * 0.18 * amp, base[1] + (rand01(seed, 'tdy', b, k) - 0.5) * 0.14 * amp];
          push(t, k === 0 ? base : drift, mode, true, 4); t += randLogNormal(1.6 * slow, 0.4, seed, 'tf', b, k); break;
        }
        case 'recall': {
          const base: XY = [T.g[0] - sd * 0.5 * amp, 0.45 * amp];
          push(t, k === 0 ? base : [base[0] + (rand01(seed, 'rdx', b, k) - 0.5) * 0.12, base[1] + (rand01(seed, 'rdy', b, k) - 0.5) * 0.08], mode, true, 6);
          t += randLogNormal(1.4 * slow, 0.4, seed, 'rf', b, k); break;
        }
        case 'scan': {
          const r = holy ? 0.35 : 0.75;
          push(t, [T.g[0] + (rand01(seed, 'scx', b, k) - 0.5) * 2 * r * amp, T.g[1] + (rand01(seed, 'scy', b, k) - 0.5) * 0.7 * amp], mode, false, 6);
          t += randLogNormal(0.38 * slow, 0.4, seed, 'sf', b, k); break;
        }
        case 'lowered': {
          const base: XY = [T.g[0] * 0.3 - sd * 0.14 * amp, 0.55 * amp];
          push(t, k === 0 ? base : [base[0] + (rand01(seed, 'ldx', b, k) - 0.5) * 0.06, base[1] + (rand01(seed, 'ldy', b, k) - 0.5) * 0.05], mode, false, 3);
          t += randLogNormal(2.2 * slow, 0.35, seed, 'lw', b, k); break;
        }
        case 'down': {
          // reading-like: small steps left → right along a line, then a return sweep
          const col = k % 5, row = Math.floor(k / 5) % 3;
          const g0: XY = o.target !== undefined ? T.g : [0, 0.6];
          push(t, [g0[0] - 0.12 + col * 0.06, g0[1] + row * 0.025], mode, false, 0.45);
          t += randLogNormal(0.26 * slow, 0.35, seed, 'df', b, k); break;
        }
      }
      k++;
    }
  }
  return fx.sort((a, b) => a.t - b.t);
}

/** head share of a gaze shift of `deg` degrees: ~0 under 15°, then growing; the eye takes at most `eyeMax`. */
export const headShareFor = (deg: number, eyeMax = 35) => {
  const share = clamp((deg - 15) / 45) * 0.75;
  return Math.max(share, deg > eyeMax ? (deg - eyeMax) / deg : 0);
};
/** saccade duration in seconds from its amplitude (main sequence) */
export const saccadeDuration = (deg: number) => (2.2 * deg + 21) / 1000;

export type GazeFrame = {
  /** eye-in-orbit (look units, facing-relative) → `aim` on ActingPerson / CharacterRig */
  eye: XY;
  /** head yaw / pitch in RIG units (`turn`, `pitch`) — add to whatever the scene already sets */
  head: {yaw: number; pitch: number};
  /** where the gaze actually points (eye + head), look units */
  gaze: XY;
  /** upper-lid closure to ADD (lid follows the eye down; lifts a little looking up) */
  lidAdd: number;
  /** per-eye inward turn in look units for a near target (needs a per-eye rig patch to show) */
  vergence: number;
  /** true during a saccade's flight (motion-blur-free: eyes have no in-betweens beyond 1–3 frames) */
  saccading: boolean;
  mode: GazeMode;
};

export function makeGazeTrack(plan: GazePlan) {
  const fps = plan.fps ?? 30, seed = String(plan.seed);
  const dL = plan.degPerLook ?? 30, dT = plan.degPerTurn ?? 40, dP = plan.degPerPitch ?? 25;
  const hs = plan.headShare ?? 1;
  const raw = buildFixations(plan);
  // expand big shifts into primary (undershoot) + corrective saccade, and compute head targets
  type Mv = {t: number; from: XY; to: XY; dur: number; headTo: XY; headDur: number; dist: number; micro: boolean; mode: GazeMode};
  const mv: Mv[] = [];
  const shifts: GazeShift[] = [];
  let cur: XY = raw.length ? raw[0].g : [0, 0];
  let headCur: XY = [0, 0];
  const HS = plan.headStyle, eyeSlow = plan.eyeSlow ?? 1;
  const hms: {t: number; d: XY; dur: number}[] = [];
  raw.forEach((f, i) => {
    const dx = (f.g[0] - cur[0]) * dL, dy = (f.g[1] - cur[1]) * dL;
    const deg = Math.hypot(dx, dy);
    if (i > 0 && deg < 0.3) return;
    const share = clamp((f.head ?? headShareFor(deg)) * hs, 0, 0.95);
    // head aims at a fraction of the NEW gaze position (it keeps part of what it already had for small shifts)
    const headTo: XY = f.headTo ? f.headTo : deg < 15 && f.head === undefined ? headCur : [headCur[0] + (f.g[0] - headCur[0]) * share * 1.0, headCur[1] + (f.g[1] - headCur[1]) * share * 0.7];
    const headDeg = Math.hypot((headTo[0] - headCur[0]) * dL, (headTo[1] - headCur[1]) * dL);
    const headDur = (200 + 4 * headDeg) / 1000 * (plan.holy ? 1.3 : 1);
    if (HS && headDeg > 0.05) {
      // a turn of 30° takes about 19 frames at tempo 1 (14 to 23 in life); a holy one 45 frames at most and never over ~1° a frame
      const sec = plan.holy ? Math.max(0.8, (1.5 * headDeg) / fps) : (0.44 + 0.0075 * headDeg) / HS.tempo;
      hms.push({t: i === 0 ? -1e6 : f.t + (HS.lag ?? 2) / fps, d: [headTo[0] - headCur[0], headTo[1] - headCur[1]], dur: sec});
    }
    const slow = deg > 4 ? eyeSlow : 1;
    if (deg > 20 && i > 0 && slow === 1) {
      const u = 0.92;
      const mid: XY = [lerp(cur[0], f.g[0], u), lerp(cur[1], f.g[1], u)];
      mv.push({t: f.t, from: cur, to: mid, dur: saccadeDuration(deg * u), headTo, headDur, dist: f.dist, micro: f.micro, mode: f.mode});
      const tc = f.t + 0.12 + rand01(seed, 'corr', i) * 0.06;
      mv.push({t: tc, from: mid, to: f.g, dur: saccadeDuration(deg * (1 - u)), headTo, headDur: 0, dist: f.dist, micro: f.micro, mode: f.mode});
    } else {
      mv.push({t: f.t, from: cur, to: f.g, dur: Math.max(1 / fps, saccadeDuration(deg) * slow), headTo, headDur, dist: f.dist, micro: f.micro, mode: f.mode});
    }
    if (i > 0) shifts.push({t: f.t, deg, head: headDeg > 8});
    cur = f.g; headCur = headTo;
  });

  const at = (t: number): GazeFrame => {
    if (!mv.length) return {eye: [0, 0], head: {yaw: 0, pitch: 0}, gaze: [0, 0], lidAdd: 0, vergence: 0, saccading: false, mode: 'attend'};
    // find the last movement started
    let i = -1;
    for (let j = 0; j < mv.length; j++) { if (mv[j].t <= t) i = j; else break; }
    const m = mv[Math.max(0, i)];
    let gaze: XY, saccading = false;
    if (i < 0) gaze = m.from;
    else {
      const u = (t - m.t) / m.dur;
      saccading = u < 1;
      const k = saccadeProfile(u);
      gaze = [lerp(m.from[0], m.to[0], k), lerp(m.from[1], m.to[1], k)];
    }
    // head: eased toward its target, starting ~1 frame after the eye; walk back to the last head move
    let head: XY = [0, 0];
    if (HS) {
      for (const h of hms) {
        if (h.t > t) break;
        const u = (t - h.t) / h.dur, k = u >= 1 ? 1 : plan.holy ? easeInOutSine(u) : flowCurve(u, HS.antic, HS.over);
        head = [head[0] + h.d[0] * k, head[1] + h.d[1] * k];
      }
    } else {
      let hPrev: XY = [0, 0];
      for (let j = 0; j <= i; j++) {
        const h = mv[j];
        if (h.headDur <= 0) continue;
        const u = (t - h.t - 1 / fps) / h.headDur;
        const k = easeInOutSine(u);
        head = [lerp(hPrev[0], h.headTo[0], k), lerp(hPrev[1], h.headTo[1], k)];
        hPrev = u >= 1 ? h.headTo : head;
      }
    }
    // fixational life: slow drift + tiny micro-saccades (none in stare / scan)
    if (m.micro && !saccading) {
      const amp = plan.holy ? 0.006 : 0.01;
      gaze = [gaze[0] + noise1(t * 0.9, seed, 'dx') * amp, gaze[1] + noise1(t * 0.8, seed, 'dy') * amp * 0.7];
      const ms = Math.floor(t / 0.7);
      if (rand01(seed, 'ms', ms) < 0.5) {
        const f0 = (t - ms * 0.7) * fps;
        const k = f0 < 1 ? f0 : 1;
        gaze = [gaze[0] + (rand01(seed, 'msx', ms) - 0.5) * 0.024 * k, gaze[1] + (rand01(seed, 'msy', ms) - 0.5) * 0.016 * k];
      }
    }
    // eye in orbit = gaze − head (VOR keeps the gaze on target while the head catches up); clamp to ±35°
    const lim = 35 / dL;
    const eye: XY = [clamp(gaze[0] - head[0], -lim, lim), clamp(gaze[1] - head[1], -lim, lim)];
    // rig units: head yaw (turn) and pitch from degrees
    const yaw = (head[0] * dL) / dT, pitch = (head[1] * dL) / dP;
    // lid follows the eye vertically: + down
    const vy = eye[1] + head[1] * 0.25;
    const lidAdd = vy > 0 ? 0.22 * clamp(vy / 0.7) : -0.05 * clamp(-vy / 0.7);
    // vergence (per-eye inward, look units), capped so it never reads cross-eyed
    const verDeg = (Math.atan(0.0315 / Math.max(0.15, m.dist)) * 180) / Math.PI;
    const vergence = Math.min(0.06, verDeg / dL) * (plan.holy ? 0.5 : 1);
    return {eye, head: {yaw: clamp(yaw, -0.9, 0.9), pitch: clamp(pitch, -0.8, 0.8)}, gaze, lidAdd, vergence, saccading, mode: m.mode};
  };
  return {at, shifts, fixations: raw};
}

/** The built-in gaze bias of a FacePerformance preset (so `aim` can cancel it when GazeEngine should be in full charge):
 *  aim = eye − presetGaze. Pass the preset's st.gaze. */
export const aimCancelling = (eye: XY, presetGaze: {x: number; y: number}, keep = 0.25): XY =>
  [eye[0] - presetGaze.x * (1 - keep), eye[1] - presetGaze.y * (1 - keep)];
