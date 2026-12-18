/* CAMERA SHAKE PROFILES BY CAUSE (T4 camera upgrade 2026-12-18; doc docs/research/2026-12-18_UPGRADE/04_CAMERA.md §Shake).
   Every shake has a CAUSE you could name on screen; the cause decides the frequency, the axis and the decay.
   Pure, seeded functions of time (fractal value noise from src/fx/noise — never Math.random), so every render is identical.

   Plain words: a hand-held camera sways slowly (the operator breathing and balancing), a heavy footstep gives one short
   bump, an earthquake rumbles for seconds, a boat rolls very slowly. Using the right one makes the world feel physical;
   using the wrong one (fast jitter on a calm shot) makes it feel cheap. qa_motion M3 flags jitter that has no cause.

   Research basis (sources in the doc): real hand-held shake is mostly YAW and PITCH (rotation), not sliding
   (Lensrentals 2013 gyro study, 27 people); stabiliser patents put hand-held tremor at ~1–15 Hz with a big 3–5 Hz peak
   when standing still — far too busy for drama, so film "handheld" is the operator's slow sway (0.2–1.5 Hz) with a little
   tremor on top. Impacts use the Eiserloh "trauma" model (GDC 2016): trauma 0–1 added per hit, decays linearly,
   shake = trauma² × smooth noise, so small hits are tiny and big hits are big.

   USE (3D):  const cam2 = applyShake3(cam, shake3(t, [{profile: 'handheld'}, {profile: 'impact', hits: [{at: 4.2, trauma: 0.6}]}]));
              …and pass cam2.roll to <CameraFrame roll> (dutch/roll lives in 2D because Cam3 has no roll).
   USE (2D):  const s = shake2D(t, layers) → translate(s.dx px, s.dy px) rotate(s.rot deg) on a wrapper.
   REVERENCE: pass `reverent` (any shot whose focal subject is Christ, the Theotokos, a saint or an angel): only 'breath' and a
   gentle 'handheld' survive, impacts lose their rotation and are halved. Holy moments get LIGHT, not shake (pro-vfx §1). */
import {fbm1, noise1} from '../../fx/noise';
import {Cam3, aimRotate, clamp} from './Lens';

export type ShakeProfile = 'handheld' | 'breath' | 'walk' | 'footstep' | 'impact' | 'quake' | 'sea' | 'cart';
export type ShakeHit = {at: number; trauma?: number};
export type ShakeLayer = {
  profile: ShakeProfile;
  /** strength multiplier (1 = the preset) */
  amp?: number;
  /** active window (seconds); outside it the layer is 0 (with 0.3 s soft edges) */
  from?: number; to?: number;
  /** impacts / footfalls (impact + footstep profiles) */
  hits?: ShakeHit[];
  /** walking cadence in steps per second (walk profile; 1.8 normal, 2.4 hurried) */
  cadence?: number;
  seed?: string;
};
/** Rotation in DEGREES (yaw = pan, pitch = tilt, roll = dutch) + position in METRES (3D) and the 2D equivalents. */
export type ShakeSample = {yaw: number; pitch: number; roll: number; pos: [number, number, number]};

/** The presets — amplitudes in degrees / metres at amp 1. Every number is small on purpose ("if a viewer can name the effect,
    it is too strong" — pro-vfx §1). */
export const SHAKE_LIBRARY: Record<ShakeProfile, {use: string; freq: string; amp: string; never: string}> = {
  handheld: {use: 'a moment caught, intimacy, unease; documentary feel (The Chosen, Arcane fights)', freq: '0.25–1.4 Hz sway + faint 4 Hz tremor', amp: 'yaw/pitch ±0.35°, roll ±0.15°', never: 'on a locked tripod moment (icon, verse card)'},
  breath: {use: 'keeps a still shot alive: holy figures, verse cards, the held shot before the payoff', freq: '0.22 Hz (a calm breath)', amp: 'pitch ±0.12°, rise 4 mm', never: '—'},
  walk: {use: 'the camera walks WITH someone (a follow on foot, a POV walk)', freq: 'cadence 1.6–2.4 Hz vertical bob, roll alternates per step', amp: 'bob 1.5 cm, roll ±0.25°', never: 'a dolly/crane move (they glide)'},
  footstep: {use: 'something HEAVY lands near the camera (Goliath, an elephant, a stone block)', freq: '9 Hz, decays in ~0.3 s', amp: 'pitch 0.6° × trauma²', never: 'ordinary footsteps; holy figures'},
  impact: {use: 'a real heavy physical event: the stone rolls home, gates break, a wall falls (≤ 2 per video)', freq: '15 Hz trauma noise, decays 0.4–0.8 s', amp: 'yaw/pitch 1.2°, roll 0.8°, 3 cm × trauma²', never: 'cut-punches, reveals, words, holy faces (Christian channel: no "bass-boost" punches)'},
  quake: {use: 'the earthquake at the cross / at the tomb (Matt 27:51, 28:2), Jericho, Sinai', freq: '3–7 Hz rumble + 0.8 Hz sway, sustained', amp: 'yaw/pitch 0.7°, roll 0.5°', never: 'longer than the event itself'},
  sea: {use: 'on a boat (Jonah, the storm on Galilee, Paul\'s shipwreck)', freq: 'roll 0.12 Hz, pitch 0.17 Hz, heave 0.09 Hz', amp: 'roll ±2.5°, pitch ±1.2°, heave 12 cm (storm: amp 2–3)', never: 'mixed with handheld at full strength'},
  cart: {use: 'riding a cart, chariot or donkey (Pharaoh\'s chariots, the flight to Egypt)', freq: '5–8 Hz buzz + bumps every ~0.7 s', amp: 'pitch 0.3°, bob 8 mm', never: 'on a still shot'},
};

const win = (t: number, from = -1e9, to = 1e9) => {
  const a = clamp((t - from) / 0.3, 0, 1), b = clamp((to - t) / 0.3, 0, 1);
  const s = (x: number) => x * x * (3 - 2 * x);
  return s(a) * s(b);
};
/** trauma at t from hits (each hit adds its trauma, decaying linearly at `decay` per second) */
export const traumaAt = (t: number, hits: ShakeHit[] = [], decay = 1.6) => {
  let tr = 0;
  for (const h of hits) if (t >= h.at) tr += Math.max(0, (h.trauma ?? 0.6) - decay * (t - h.at));
  return clamp(tr, 0, 1);
};

const layerSample = (t: number, L: ShakeLayer): ShakeSample => {
  const a = (L.amp ?? 1) * win(t, L.from, L.to);
  const s = L.seed ?? L.profile;
  const z: ShakeSample = {yaw: 0, pitch: 0, roll: 0, pos: [0, 0, 0]};
  if (a <= 0) return z;
  switch (L.profile) {
    case 'handheld': {
      // operator sway (fBm, mostly yaw/pitch) + a faint tremor; Lensrentals: rotation dominates
      const sway = (k: string, f: number) => fbm1(t * f, `${s}${k}`, 3, 0.45);
      return {
        yaw: a * (0.3 * sway('y', 0.55) + 0.04 * noise1(t * 4.1, `${s}ty`)),
        pitch: a * (0.26 * sway('p', 0.47) + 0.035 * noise1(t * 3.7, `${s}tp`)),
        roll: a * 0.13 * sway('r', 0.33),
        pos: [a * 0.012 * sway('x', 0.31), a * 0.01 * sway('h', 0.27), a * 0.008 * sway('z', 0.21)],
      };
    }
    case 'breath': {
      const ph = 2 * Math.PI * 0.22 * t + noise1(t * 0.1, `${s}ph`) * 0.8;
      return {yaw: a * 0.03 * noise1(t * 0.18, `${s}y`), pitch: a * 0.12 * Math.sin(ph), roll: a * 0.02 * Math.sin(ph * 0.5), pos: [0, a * 0.004 * Math.sin(ph), 0]};
    }
    case 'walk': {
      const c = L.cadence ?? 1.8;
      const ph = 2 * Math.PI * (c / 2) * t;          // one full sin cycle = 2 steps
      const bob = Math.abs(Math.sin(ph));            // dips at each heel strike
      return {
        yaw: a * (0.12 * Math.sin(ph) + 0.08 * fbm1(t * 0.5, `${s}y`, 2)),
        pitch: a * (0.18 * (bob - 0.64) + 0.06 * fbm1(t * 0.6, `${s}p`, 2)),
        roll: a * 0.25 * Math.sin(ph),
        pos: [a * 0.008 * Math.sin(ph), a * 0.015 * (bob - 0.64), 0],
      };
    }
    case 'footstep': {
      let p = 0, h = 0;
      for (const hit of L.hits ?? []) {
        const dt = t - hit.at;
        if (dt < 0 || dt > 0.6) continue;
        const tr = (hit.trauma ?? 0.6) ** 2;
        const env = Math.exp(-dt / 0.09);
        p += -tr * 0.6 * env * Math.cos(2 * Math.PI * 9 * dt);
        h += -tr * 0.02 * env * Math.cos(2 * Math.PI * 9 * dt);
      }
      return {yaw: 0, pitch: a * p, roll: 0, pos: [0, a * h, 0]};
    }
    case 'impact': {
      const k = traumaAt(t, L.hits, 1.6) ** 2;
      if (k <= 0) return z;
      const n = (q: string, off: number) => noise1(t * 15 + off, `${s}${q}`);
      return {yaw: a * k * 1.2 * n('y', 0), pitch: a * k * 1.2 * n('p', 50), roll: a * k * 0.8 * n('r', 99), pos: [a * k * 0.03 * n('x', 7), a * k * 0.03 * n('h', 13), 0]};
    }
    case 'quake': {
      const n = (q: string, f: number) => noise1(t * f, `${s}${q}`);
      return {yaw: a * (0.5 * n('y', 5.2) + 0.25 * n('Y', 0.8)), pitch: a * (0.55 * n('p', 4.4) + 0.2 * n('P', 0.7)), roll: a * 0.5 * n('r', 3.1), pos: [a * 0.02 * n('x', 6.3), a * 0.025 * n('h', 5.7), 0]};
    }
    case 'sea': {
      const tw = 2 * Math.PI * t;
      return {
        yaw: a * 0.3 * Math.sin(tw * 0.07 + 1.3),
        pitch: a * (1.2 * Math.sin(tw * 0.17 + 0.4) + 0.2 * noise1(t * 0.6, `${s}p`)),
        roll: a * (2.5 * Math.sin(tw * 0.12) + 0.3 * noise1(t * 0.5, `${s}r`)),
        pos: [0, a * 0.12 * Math.sin(tw * 0.09 + 2.1), 0],
      };
    }
    case 'cart': {
      const bump = Math.max(0, Math.sin(2 * Math.PI * t / 0.7 + noise1(t * 0.4, `${s}b`) * 2)) ** 8;
      return {yaw: a * 0.06 * noise1(t * 6, `${s}y`), pitch: a * (0.3 * noise1(t * 7, `${s}p`) + 0.4 * bump), roll: a * 0.15 * noise1(t * 5, `${s}r`), pos: [0, a * (0.008 * noise1(t * 6.5, `${s}h`) - 0.01 * bump), 0]};
    }
  }
  return z;
};

/** Sum of all layers at time t. `reverent` = the shot's focal subject is holy (see header). */
export const shake3 = (t: number, layers: ShakeLayer[], o: {reverent?: boolean} = {}): ShakeSample => {
  const out: ShakeSample = {yaw: 0, pitch: 0, roll: 0, pos: [0, 0, 0]};
  for (const L0 of layers) {
    let L = L0;
    if (o.reverent) {
      if (L.profile === 'handheld') L = {...L, amp: Math.min(0.5, L.amp ?? 1)};
      else if (L.profile === 'impact' || L.profile === 'footstep' || L.profile === 'quake') L = {...L, amp: (L.amp ?? 1) * 0.5};
      else if (L.profile !== 'breath' && L.profile !== 'sea') continue;
    }
    const s = layerSample(t, L);
    out.yaw += s.yaw; out.pitch += s.pitch;
    out.roll += o.reverent && (L.profile === 'impact' || L.profile === 'quake') ? 0 : s.roll;
    out.pos = [out.pos[0] + s.pos[0], out.pos[1] + s.pos[1], out.pos[2] + s.pos[2]];
  }
  return out;
};

/** Apply a 3D shake sample to a camera. Returns the shaken Cam3 + the roll in degrees (give it to <CameraFrame roll>). */
export const applyShake3 = (cam: Cam3, s: ShakeSample): Cam3 & {roll: number} => {
  const moved: Cam3 = {pos: [cam.pos[0] + s.pos[0], cam.pos[1] + s.pos[1], cam.pos[2] + s.pos[2]], target: [cam.target[0] + s.pos[0], cam.target[1] + s.pos[1], cam.target[2] + s.pos[2]], fov: cam.fov};
  const r = aimRotate(moved, (s.yaw * Math.PI) / 180, (s.pitch * Math.PI) / 180);
  return {...r, roll: s.roll};
};

/** 2D version for flat (SVG/HTML) shots: degrees of yaw/pitch become pixels with the shot's lens (fov), roll stays degrees. */
export const shake2D = (t: number, layers: ShakeLayer[], o: {reverent?: boolean; fov?: number} = {}) => {
  const s = shake3(t, layers, o);
  const fov = o.fov ?? 40;
  const pxPerDeg = 1920 / fov;
  return {dx: s.yaw * pxPerDeg + s.pos[0] * 400, dy: -s.pitch * pxPerDeg - s.pos[1] * 400, rot: s.roll};
};

/** How much to scale a 2D frame up so a roll of `deg` (plus `px` of shake) never shows an edge. */
export const rollCover = (deg: number, px = 0) => {
  const a = Math.abs(deg) * Math.PI / 180;
  const w = 1080, h = 1920;
  const need = Math.max((w * Math.cos(a) + h * Math.sin(a)) / w, (w * Math.sin(a) + h * Math.cos(a)) / h);
  return need + (2 * Math.abs(px)) / w;
};
