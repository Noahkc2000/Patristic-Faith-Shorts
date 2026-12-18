/* Crowd.ts — background people who look ALIVE and DIFFERENT (T1 body-motion upgrade, 2026-12-18; opt-in, new file).

   Problems it fixes (seen in the marketplace / council / mourners shots): background people breathe and blink on the same
   rhythm, react on the same frame, and stare at the camera or at nothing.
   What real groups do (numbers used below):
     · each person has their own tempo: breathing 12–20 / min, idle sway 0.2–0.45 Hz, posture differences (lean, head tilt)
     · small idle events arrive at random-looking times (a Poisson process): glance away, weight shift, adjust clothing,
       scratch / touch face, whisper to a neighbour — about one every 3–8 s per person
     · gaze: listeners look at the SPEAKER ~60–75 % of the time, fixations last 1–4 s, glances away 0.3–1.2 s
     · reaction to an event: simple reaction time 0.15–0.3 s for the nearest, then it SPREADS (contagion) — people further
       away / looking elsewhere react later (+0.1–0.6 s), and the strength varies (0.6–1.0)
   Everything comes from a seeded hash — deterministic, frame-accurate, never random at render time. */

export type Vec2 = [number, number];

/** Deterministic hash → [0,1). Same (seed, i) always gives the same number. */
export function hash01(seed: number, i = 0): number {
  let h = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul((i | 0) + 0x632be5ab, 0xc2b2ae35);
  h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; h = Math.imul(h, 0x297a2d39); h ^= h >>> 15;
  return (h >>> 0) / 4294967296;
}
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const smooth = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * x * (x * (6 * x - 15) + 10); };

export type Traits = {
  seed: number;
  breathHz: number;      // 0.2–0.33 Hz (12–20 breaths/min)
  swayHz: number;        // 0.2–0.45 Hz
  swayAmp: number;       // rig units, 1.5–4
  phase: number;         // 0..1 (golden-ratio spread so neighbours never sync)
  lean: number;          // resting lean (deg) −2..2
  headTilt: number;      // resting head tilt (deg) −4..4
  attention: number;     // 0.5–0.9: share of time looking at the speaker
  reactiveness: number;  // 0.6–1.0: strength of reactions
  latency: number;       // own reaction time (s) 0.15–0.3
  fidget: number;        // idle events per second 0.12–0.33 (one every 3–8 s)
};

const PHI = 0.6180339887;
/** Traits for person i of a crowd. `calm` (0..1) lowers fidget and sway — mourners, a council, a liturgy. */
export function traitsFor(i: number, seed = 1, o: {calm?: number} = {}): Traits {
  const c = o.calm ?? 0, s = seed * 977 + i * 131;
  const r = (k: number) => hash01(s, k);
  return {
    seed: s,
    breathHz: lerp(0.2, 0.33, r(1)),
    swayHz: lerp(0.2, 0.45, r(2)),
    swayAmp: lerp(1.5, 4, r(3)) * (1 - 0.5 * c),
    phase: (i * PHI + r(4) * 0.1) % 1,
    lean: lerp(-2, 2, r(5)),
    headTilt: lerp(-4, 4, r(6)),
    attention: lerp(0.5, 0.9, r(7)) + 0.08 * c,
    reactiveness: lerp(0.6, 1, r(8)),
    latency: lerp(0.15, 0.3, r(9)),
    fidget: lerp(0.12, 0.33, r(10)) * (1 - 0.6 * c),
  };
}

export type IdleKind = 'glance' | 'shift' | 'adjust' | 'touchFace' | 'whisper' | 'nod';
export type IdleEvent = {kind: IdleKind; at: number; dur: number; dir: number};
const KINDS: [IdleKind, number, number][] = [ // kind, weight, duration (s)
  ['glance', 0.34, 0.8], ['shift', 0.22, 1.1], ['nod', 0.16, 0.6], ['adjust', 0.12, 1.3], ['touchFace', 0.08, 1.4], ['whisper', 0.08, 1.8],
];

/** The person's idle events between t0 and t1 — a seeded Poisson process (exponential gaps with mean 1/fidget). */
export function idleEvents(tr: Traits, t0: number, t1: number): IdleEvent[] {
  const out: IdleEvent[] = [];
  let t = t0 + tr.phase * 2, k = 0;
  while (t < t1 && k < 500) {
    const gap = -Math.log(1 - 0.98 * hash01(tr.seed, 100 + k)) / tr.fidget;
    t += Math.max(1.2, gap);
    const pick = hash01(tr.seed, 300 + k);
    let acc = 0, kind: IdleKind = 'glance', dur = 0.8;
    for (const [kk, w, d] of KINDS) { acc += w; if (pick <= acc) { kind = kk; dur = d; break; } }
    if (t < t1) out.push({kind, at: t, dur: dur * lerp(0.8, 1.25, hash01(tr.seed, 500 + k)), dir: hash01(tr.seed, 700 + k) < 0.5 ? -1 : 1});
    k++;
  }
  return out;
}

export type CrowdReaction = {
  at: number;            // time of the event (the spoken word / the impact)
  origin?: Vec2;         // where it happens (world/rig x,y) — nearer people react first
  kind?: 'startle' | 'lean-in' | 'recoil' | 'look' | 'murmur';
  spread?: number;       // extra delay per 100 units of distance (s), default 0.06
  strength?: number;     // 0..1
};

export type CrowdFrame = {
  dx: number; dy: number;          // body offset (rig units): sway, weight shift, breathing rise
  lean: number;                    // deg (+ forward)
  tilt: number;                    // head tilt (deg)
  lookX: number; lookY: number;    // eye/head target −1..1 (feed to lookX/lookY or `turn`)
  headOffset: Vec2;                // recoil / nod
  breath: number;                  // 0..1 breathing phase value (chest rise)
  handNearFace: number;            // 0..1 — for touchFace/adjust: blend a hand target up (caller decides which hand)
  reacting: number;                // 0..1 strength of the current reaction (feed into a face cue such as 'shock' / 'awe')
};

/** One crowd member at time t. `speakerX` = x of the person they listen to (relative to this person; −1..1 look units). */
export function crowdAt(i: number, t: number, o: {seed?: number; calm?: number; pos?: Vec2; speakerLook?: number;
  reactions?: CrowdReaction[]; holy?: boolean} = {}): CrowdFrame {
  const tr = traitsFor(i, o.seed ?? 1, {calm: o.calm});
  const tau = 2 * Math.PI;
  const breath = 0.5 + 0.5 * Math.sin(tau * (tr.breathHz * t + tr.phase));
  let dx = tr.swayAmp * Math.sin(tau * (tr.swayHz * t + tr.phase)) + 0.6 * tr.swayAmp * Math.sin(tau * (tr.swayHz * 0.37 * t + tr.phase * 3));
  let dy = -2 * breath, lean = tr.lean + 0.4 * Math.sin(tau * (tr.swayHz * 0.5 * t + tr.phase)), tilt = tr.headTilt;
  // gaze: looks at the speaker; glances away during 'glance' events; slow drift otherwise
  const sp = o.speakerLook ?? 0;
  let lookX = sp + 0.08 * Math.sin(tau * 0.13 * t + tr.phase * 7), lookY = 0;
  let headOffset: Vec2 = [0, 0], handNearFace = 0;
  for (const e of idleEvents(tr, Math.max(0, t - 3), t + 0.01)) {
    const u = (t - e.at) / e.dur;
    if (u < 0 || u > 1) continue;
    const bell = Math.sin(Math.PI * smooth(u));       // in and out, eased
    if (e.kind === 'glance') { lookX = lerp(lookX, e.dir * 0.8, bell); lookY = lerp(lookY, 0.15, bell); }
    if (e.kind === 'shift') dx += e.dir * 7 * smooth(u * 1.4);   // weight moves to one foot and stays (until the next shift)
    if (e.kind === 'nod') headOffset = [0, 5 * Math.sin(Math.PI * Math.min(1, u * 2))];
    if (e.kind === 'adjust' || e.kind === 'touchFace') handNearFace = bell * (e.kind === 'touchFace' ? 1 : 0.5);
    if (e.kind === 'whisper') { lookX = lerp(lookX, e.dir, bell); lean += 3 * bell; tilt += e.dir * 5 * bell; }
  }
  // attention share: outside the events, look away for a while if this person is a low-attention listener
  const away = hash01(tr.seed, 900 + Math.floor(t / 2.5)) > tr.attention;
  if (away) lookX = lerp(lookX, (hash01(tr.seed, 950 + Math.floor(t / 2.5)) - 0.5) * 1.4, 0.6);
  // reactions: own latency + distance spread + contagion jitter; anticipation dip is left to the face controller
  let reacting = 0;
  for (const r of o.reactions ?? []) {
    const dist = r.origin && o.pos ? Math.hypot(r.origin[0] - o.pos[0], r.origin[1] - o.pos[1]) : 0;
    const delay = tr.latency + (dist / 100) * (r.spread ?? 0.06) + (away ? 0.25 : 0) + 0.2 * hash01(tr.seed, 1200);
    const u = t - (r.at + delay);
    if (u < 0) continue;
    const env = Math.min(1, u / 0.12) * Math.exp(-Math.max(0, u - 0.4) / 1.6);   // fast attack, ~1.6 s decay
    const k = env * tr.reactiveness * (r.strength ?? 1) * (o.holy ? 0.5 : 1);
    reacting = Math.max(reacting, k);
    const toward = r.origin && o.pos ? Math.sign(r.origin[0] - o.pos[0]) : 0;
    switch (r.kind ?? 'look') {
      case 'startle': headOffset = [headOffset[0] - toward * 6 * k, headOffset[1] - 6 * k]; lean -= 4 * k; dy -= 4 * k; break;
      case 'recoil': dx -= toward * 10 * k; lean -= 5 * k; break;
      case 'lean-in': lean += 5 * k; dx += toward * 5 * k; break;
      case 'murmur': tilt += (hash01(tr.seed, 1300) < 0.5 ? -1 : 1) * 6 * k; lookX = lerp(lookX, -toward, 0.5 * k); break;
      default: break;
    }
    if (toward) lookX = lerp(lookX, toward, Math.min(1, k * 1.2));
  }
  return {dx, dy, lean, tilt, lookX: Math.max(-1, Math.min(1, lookX)), lookY, headOffset, breath, handNearFace, reacting};
}

/** Stage a crowd in DEPTH (never a row): rows that alternate offset, scale with depth, jitter in x and z. */
export function stagedCrowd(n: number, o: {seed?: number; rows?: number; width?: number; depth?: number; frontZ?: number} = {}):
  {x: number; z: number; scale: number; i: number}[] {
  const rows = o.rows ?? Math.max(1, Math.round(Math.sqrt(n / 2))), per = Math.ceil(n / rows);
  const W = o.width ?? 900, D = o.depth ?? 3, seed = o.seed ?? 1, out: {x: number; z: number; scale: number; i: number}[] = [];
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / per), col = i % per;
    const x = -W / 2 + (col + 0.5 + (row % 2 ? 0.5 : 0)) * (W / per) + (hash01(seed, i * 3) - 0.5) * (W / per) * 0.45;
    const z = (o.frontZ ?? 0) + row * (D / rows) + (hash01(seed, i * 3 + 1) - 0.5) * (D / rows) * 0.5;
    out.push({x, z, scale: 1 / (1 + z * 0.18), i});
  }
  return out.sort((a, b) => b.z - a.z); // draw far → near
}
