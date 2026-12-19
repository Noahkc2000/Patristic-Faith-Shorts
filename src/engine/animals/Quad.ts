/* FOUR-LEGGED ANIMALS THAT WALK LIKE THE REAL ONES (Ultra T17, 2026-12-19; opt-in, Christian channel).

   What was wrong before (research: docs/research/ULTRA_2026-12/17_ANIMALS_RESEARCH.md section 0): a leg was a swinging
   ANGLE, so hooves slid unless a scene matched the speed by hand; one gait table served every species; the best old horse
   walked in the wrong order (hind AFTER the same-side fore, which is how monkeys walk); hind legs bent like fore legs.

   What this does:
     1. SPECIES as numbers (QUADS): real height, body length, where each joint sits, real gaits with their footfall
        order, how long each foot stays down, strides a second and stride length (research tables 1.3 and 2.1).
     2. A JOURNEY PLANNER that lays the HOOF PRINTS first (`planQuad` / `quadAt`), the same idea as the human
        `planRoute`: a foot that is down stays exactly on its print, so it cannot slide. Starts and stops are short
        steps; a standing animal has all four feet down.
     3. JOINTS for drawing (`quadPose`): the fore "knee" is a wrist and points FORWARD; the hock is a heel and points
        BACKWARD, in every frame. A straight fore leg in stance, a folding one in swing. The body rises and falls as
        measured: at the walk withers and croup each go up twice a stride, out of step (the back see-saws); at the
        trot they go together; one rocking wave at canter and gallop. The head is lowest 0.3 of a stride after each
        fore hoof lands.
     4. ANCHORS that move with the animal (seat, halter ring, bit, neck yoke, girth, pack, tail root), so riders,
        ropes and yokes connect where they really connect.
   Everything is a pure function of time. Units: rig units (400 = 1 m), x along travel, y DOWN, ground at y = 0. */

export type V2 = [number, number];
export type LegId = 'LH' | 'LF' | 'RH' | 'RF';
export const LEGS: LegId[] = ['LH', 'LF', 'RH', 'RF'];
export type QuadSpecies = 'donkey' | 'horse' | 'ox' | 'sheep' | 'goat' | 'camel' | 'lion' | 'dog';
export type GaitName = 'walk' | 'ploughWalk' | 'stalk' | 'trot' | 'pace' | 'canter' | 'gallop';

export type GaitDef = {
  /** when each foot LANDS, as a fraction of the stride */ phase: Record<LegId, number>;
  /** share of the stride each foot is down */ duty: {fore: number; hind: number};
  /** strides a second and metres a stride at this gait's own speed */ hz: number; stride: number;
  /** rises of withers and croup per stride */ bounces: 1 | 2;
  /** peak-to-peak rise in metres */ withersAmp: number; croupAmp: number; headAmp: number;
  /** true = withers and croup rise together (trot); false = see-saw (walk) */ inStep: boolean;
  /** degrees side to side (pace) */ roll?: number;
  /** degrees the back bends at the gallop */ spineFlex?: number;
  /** foot lift as a fraction of H */ lift: number;
  gallop?: 'transverse' | 'rotary';
};

export type QuadSpec = {
  species: QuadSpecies; label: string;
  /** withers height, metres */ H: number; massKg: number;
  // everything below: fractions of H
  bodyLen: number; croupH: number; chestDepth: number; width: number;
  headLen: number; headDepth: number; neckLen: number; /** degrees above level */ neckAngle: number; neckBase: number; neckTop: number;
  /** where the fore and hind hooves stand, measured from the middle of the body (+ = toward the head) */ foreX: number; hindX: number;
  elbowH: number; kneeH: number; stifleH: number; hockH: number; fetlockH: number;
  /** leg thickness at the top joint, the middle joint and the fetlock */ legW: [number, number, number];
  foot: 'hoof' | 'cloven' | 'pad' | 'paw';
  tail: {kind: 'hair' | 'tuft' | 'fat' | 'short' | 'curl'; len: number};
  ear: {len: number; set: 'up' | 'side' | 'hang' | 'round'};
  horns?: {len: number; kind: 'forward' | 'back' | 'spiral'};
  hump?: {x: number; h: number};
  /** shoulder-blade bump over the standing fore leg (cats) */ scapula: number;
  /** how far the belly line tucks up toward the flank */ tuck: number;
  colours: {coat: string; shade: string; belly: string; point: string; mane?: string; hoof: string};
  gaits: Partial<Record<GaitName, GaitDef>>;
  /** speeds (m/s) at which it changes from walk to its running gait and from that to the gallop */ change: [number, number];
  /** standing points for riders, ropes and straps: [along the body from the middle, height above the ground], fractions of H */
  anchors: {seat: V2; seatBack?: V2; girth: V2; neckYoke: V2; packTop: V2};
};

const sym = (lf: number): Record<LegId, number> => ({LH: 0, LF: lf, RH: 0.5, RF: (lf + 0.5) % 1});
const WALK = (lf: number, df: number, dh: number, hz: number, stride: number, amp: [number, number, number], lift = 0.07): GaitDef =>
  ({phase: sym(lf), duty: {fore: df, hind: dh}, hz, stride, bounces: 2, withersAmp: amp[0], croupAmp: amp[1], headAmp: amp[2], inStep: false, lift});
const TROT = (d: number, hz: number, stride: number, amp: number, lift = 0.13): GaitDef =>
  ({phase: {LH: 0, LF: 0.5, RH: 0.5, RF: 0}, duty: {fore: d + 0.02, hind: d - 0.02}, hz, stride, bounces: 2, withersAmp: amp, croupAmp: amp, headAmp: amp * 0.9, inStep: true, lift});

/* The species. Sizes: research table 2.1 (real heights are measured; the fractions are estimates checked on the sheet). */
export const QUADS: Record<QuadSpecies, QuadSpec> = {
  donkey: {
    species: 'donkey', label: 'Levantine donkey', H: 1.05, massKg: 160,
    bodyLen: 1.05, croupH: 1.02, chestDepth: 0.45, width: 0.32, headLen: 0.45, headDepth: 0.2, neckLen: 0.45, neckAngle: 30, neckBase: 0.36, neckTop: 0.2,
    foreX: 0.3, hindX: -0.4, elbowH: 0.55, kneeH: 0.3, stifleH: 0.58, hockH: 0.4, fetlockH: 0.075, legW: [0.12, 0.07, 0.055],
    foot: 'hoof', tail: {kind: 'tuft', len: 0.55}, ear: {len: 0.25, set: 'up'}, scapula: 0.01, tuck: 0.03,
    colours: {coat: '#8D8478', shade: '#6F675D', belly: '#D9D2C4', point: '#E8E2D6', mane: '#3A342E', hoof: '#2E2924'},
    gaits: {walk: WALK(0.25, 0.66, 0.64, 1.0, 1.1, [0.022, 0.05, 0.07]), trot: TROT(0.45, 1.75, 1.45, 0.045)},
    change: [1.7, 3.6],
    anchors: {seat: [-0.09, 1.02], girth: [0.2, 0.55], neckYoke: [0.36, 1.06], packTop: [-0.06, 1.03]},
  },
  horse: {
    species: 'horse', label: 'small Roman horse', H: 1.4, massKg: 400,
    bodyLen: 1.0, croupH: 1.0, chestDepth: 0.45, width: 0.33, headLen: 0.4, headDepth: 0.17, neckLen: 0.58, neckAngle: 45, neckBase: 0.34, neckTop: 0.17,
    foreX: 0.29, hindX: -0.38, elbowH: 0.55, kneeH: 0.3, stifleH: 0.58, hockH: 0.4, fetlockH: 0.07, legW: [0.12, 0.062, 0.05],
    foot: 'hoof', tail: {kind: 'hair', len: 0.7}, ear: {len: 0.11, set: 'up'}, scapula: 0.01, tuck: 0.05,
    colours: {coat: '#8A5A36', shade: '#6C4428', belly: '#9A6A44', point: '#2C221C', mane: '#2A211B', hoof: '#2A2420'},
    gaits: {
      walk: WALK(0.23, 0.63, 0.58, 0.9, 1.6, [0.03, 0.07, 0.09]), trot: TROT(0.42, 1.5, 2.2, 0.06),
      canter: {phase: {LH: 0, LF: 0.27, RH: 0.27, RF: 0.54}, duty: {fore: 0.36, hind: 0.36}, hz: 1.7, stride: 2.9, bounces: 1, withersAmp: 0.09, croupAmp: 0.1, headAmp: 0.11, inStep: false, lift: 0.16, spineFlex: 3},
      // The research's estimated row (duty 0.22, fores at 0.42 / 0.55) leaves a second gap in the air between the hind and the
      // fore feet, which a horse does not have (measured: ONE moment in the air, after the leading fore). So the first fore lands
      // just before the second hind leaves. Speed is a hand gallop (8 m/s), not a racehorse's.
      gallop: {phase: {LH: 0, LF: 0.38, RH: 0.12, RF: 0.5}, duty: {fore: 0.27, hind: 0.28}, hz: 2.1, stride: 3.8, bounces: 1, withersAmp: 0.1, croupAmp: 0.12, headAmp: 0.12, inStep: false, lift: 0.2, spineFlex: 5, gallop: 'transverse'},
    },
    change: [2.0, 4.5],
    anchors: {seat: [0.04, 1.0], girth: [0.2, 0.55], neckYoke: [0.34, 1.05], packTop: [-0.05, 1.01]},
  },
  ox: {
    species: 'ox', label: 'small short-horned ox', H: 1.15, massKg: 300,
    bodyLen: 1.25, croupH: 1.0, chestDepth: 0.55, width: 0.36, headLen: 0.4, headDepth: 0.2, neckLen: 0.35, neckAngle: 4, neckBase: 0.42, neckTop: 0.24,
    foreX: 0.4, hindX: -0.46, elbowH: 0.47, kneeH: 0.27, stifleH: 0.5, hockH: 0.33, fetlockH: 0.07, legW: [0.13, 0.075, 0.062],
    foot: 'cloven', tail: {kind: 'tuft', len: 0.7}, ear: {len: 0.12, set: 'side'}, horns: {len: 0.18, kind: 'forward'}, scapula: 0.012, tuck: 0.02,
    colours: {coat: '#7A5438', shade: '#5E3E28', belly: '#8E6848', point: '#E6DCCB', hoof: '#2C2622'},
    gaits: {walk: WALK(0.25, 0.68, 0.64, 0.87, 1.27, [0.025, 0.04, 0.03]), ploughWalk: WALK(0.25, 0.72, 0.68, 0.72, 0.97, [0.02, 0.035, 0.025], 0.05), trot: TROT(0.46, 1.5, 1.6, 0.04)},
    change: [1.6, 3.4],
    anchors: {seat: [0.0, 1.0], girth: [0.28, 0.47], neckYoke: [0.52, 1.02], packTop: [-0.05, 1.0]},
  },
  sheep: {
    species: 'sheep', label: 'Awassi ewe', H: 0.7, massKg: 60,
    bodyLen: 1.1, croupH: 1.0, chestDepth: 0.55, width: 0.4, headLen: 0.36, headDepth: 0.18, neckLen: 0.35, neckAngle: 34, neckBase: 0.36, neckTop: 0.2,
    foreX: 0.34, hindX: -0.4, elbowH: 0.48, kneeH: 0.27, stifleH: 0.5, hockH: 0.33, fetlockH: 0.07, legW: [0.1, 0.06, 0.05],
    foot: 'cloven', tail: {kind: 'fat', len: 0.5}, ear: {len: 0.2, set: 'hang'}, scapula: 0.008, tuck: 0.0,
    colours: {coat: '#E4DCC8', shade: '#C4BAA2', belly: '#D2C8B0', point: '#6E4A30', hoof: '#2E2824'},
    gaits: {walk: WALK(0.25, 0.58, 0.61, 1.3, 0.93, [0.014, 0.022, 0.025]), trot: TROT(0.45, 2.2, 1.1, 0.03)},
    change: [1.6, 3.2],
    anchors: {seat: [0.0, 1.0], girth: [0.22, 0.48], neckYoke: [0.36, 1.0], packTop: [0, 1.0]},
  },
  goat: {
    species: 'goat', label: 'black Syrian goat', H: 0.72, massKg: 45,
    bodyLen: 1.05, croupH: 1.02, chestDepth: 0.45, width: 0.3, headLen: 0.33, headDepth: 0.16, neckLen: 0.4, neckAngle: 56, neckBase: 0.3, neckTop: 0.16,
    foreX: 0.32, hindX: -0.38, elbowH: 0.55, kneeH: 0.29, stifleH: 0.55, hockH: 0.36, fetlockH: 0.07, legW: [0.095, 0.055, 0.045],
    foot: 'cloven', tail: {kind: 'short', len: 0.16}, ear: {len: 0.3, set: 'hang'}, horns: {len: 0.38, kind: 'back'}, scapula: 0.008, tuck: 0.04,
    colours: {coat: '#2E2A28', shade: '#1E1B1A', belly: '#3A3532', point: '#4A4440', hoof: '#1C1917'},
    // the research's estimated 1.1 m walking stride is longer than these legs can reach; a calm herd walk is 1.25 m/s
    gaits: {walk: WALK(0.25, 0.6, 0.6, 1.3, 0.96, [0.014, 0.022, 0.02]), trot: TROT(0.45, 2.5, 1.1, 0.03)},
    change: [1.8, 3.4],
    anchors: {seat: [0.0, 1.0], girth: [0.22, 0.55], neckYoke: [0.34, 1.0], packTop: [0, 1.0]},
  },
  camel: {
    species: 'camel', label: 'dromedary', H: 1.85, massKg: 500,
    bodyLen: 0.85, croupH: 0.93, chestDepth: 0.42, width: 0.25, headLen: 0.26, headDepth: 0.11, neckLen: 0.6, neckAngle: 58, neckBase: 0.26, neckTop: 0.12,
    foreX: 0.27, hindX: -0.36, elbowH: 0.58, kneeH: 0.31, stifleH: 0.55, hockH: 0.38, fetlockH: 0.06, legW: [0.1, 0.06, 0.05],
    foot: 'pad', tail: {kind: 'tuft', len: 0.28}, ear: {len: 0.045, set: 'round'}, hump: {x: -0.06, h: 0.15}, scapula: 0.008, tuck: 0.1,
    colours: {coat: '#C29A62', shade: '#A27E4C', belly: '#CDA871', point: '#8A6A40', hoof: '#6E583A'},
    gaits: {
      walk: {...WALK(0.12, 0.68, 0.68, 0.66, 1.75, [0.03, 0.04, 0.03], 0.06), roll: 2},
      pace: {phase: {LH: 0, LF: 0.04, RH: 0.5, RF: 0.54}, duty: {fore: 0.5, hind: 0.5}, hz: 1.0, stride: 2.5, bounces: 2, withersAmp: 0.04, croupAmp: 0.04, headAmp: 0.02, inStep: true, roll: 4, lift: 0.1},
    },
    change: [1.9, 6],
    anchors: {seat: [-0.08, 1.2], seatBack: [-0.3, 1.02], girth: [0.16, 0.58], neckYoke: [0.3, 1.0], packTop: [-0.08, 1.18]},
  },
  lion: {
    species: 'lion', label: 'Asiatic lion', H: 1.1, massKg: 160,
    bodyLen: 1.25, croupH: 0.95, chestDepth: 0.48, width: 0.28, headLen: 0.34, headDepth: 0.29, neckLen: 0.3, neckAngle: 10, neckBase: 0.4, neckTop: 0.3,
    foreX: 0.42, hindX: -0.46, elbowH: 0.5, kneeH: 0.14, stifleH: 0.5, hockH: 0.26, fetlockH: 0.045, legW: [0.15, 0.09, 0.08],
    foot: 'paw', tail: {kind: 'tuft', len: 0.75}, ear: {len: 0.07, set: 'round'}, scapula: 0.04, tuck: 0.08,
    colours: {coat: '#C29A5C', shade: '#A27C44', belly: '#D8BC8A', point: '#5A4028', mane: '#8A6436', hoof: '#B08A54'},
    gaits: {
      walk: WALK(0.22, 0.64, 0.62, 0.92, 1.25, [0.02, 0.025, 0.015], 0.055),
      stalk: WALK(0.22, 0.8, 0.8, 0.35, 0.9, [0.006, 0.008, 0.004], 0.035),
      trot: TROT(0.44, 1.7, 1.7, 0.035, 0.09),
      gallop: {phase: {LH: 0.08, LF: 0.5, RH: 0, RF: 0.58}, duty: {fore: 0.25, hind: 0.25}, hz: 2.3, stride: 3.4, bounces: 1, withersAmp: 0.1, croupAmp: 0.12, headAmp: 0.03, inStep: false, lift: 0.18, spineFlex: 16, gallop: 'rotary'},
    },
    change: [1.9, 3.6],
    anchors: {seat: [0, 1.0], girth: [0.3, 0.5], neckYoke: [0.4, 1.0], packTop: [0, 1.0]},
  },
  dog: {
    species: 'dog', label: 'Canaan-type dog', H: 0.55, massKg: 20,
    bodyLen: 1.0, croupH: 0.98, chestDepth: 0.46, width: 0.3, headLen: 0.42, headDepth: 0.25, neckLen: 0.3, neckAngle: 40, neckBase: 0.36, neckTop: 0.26,
    foreX: 0.3, hindX: -0.38, elbowH: 0.52, kneeH: 0.16, stifleH: 0.48, hockH: 0.26, fetlockH: 0.05, legW: [0.125, 0.08, 0.07],
    foot: 'paw', tail: {kind: 'curl', len: 0.42}, ear: {len: 0.2, set: 'up'}, scapula: 0.015, tuck: 0.1,
    colours: {coat: '#C8A46E', shade: '#A68450', belly: '#E0CDA4', point: '#3A2E24', hoof: '#B4905C'},
    gaits: {
      walk: WALK(0.2, 0.63, 0.6, 1.35, 0.74, [0.012, 0.016, 0.012], 0.06), trot: TROT(0.43, 2.4, 0.95, 0.022, 0.1),
      gallop: {phase: {LH: 0.08, LF: 0.5, RH: 0, RF: 0.58}, duty: {fore: 0.25, hind: 0.25}, hz: 3.0, stride: 2.2, bounces: 1, withersAmp: 0.05, croupAmp: 0.06, headAmp: 0.015, inStep: false, lift: 0.2, spineFlex: 18, gallop: 'rotary'},
    },
    change: [1.5, 3.4],
    anchors: {seat: [0, 1.0], girth: [0.22, 0.52], neckYoke: [0.32, 1.0], packTop: [0, 1.0]},
  },
};
/** smaller or larger members of a species: a ram, a lamb, a lioness, a foal (changes size and a few proportions) */
export const sized = (spec: QuadSpec, k: number, over: Partial<QuadSpec> = {}): QuadSpec => ({...spec, H: spec.H * k, massKg: spec.massKg * k * k * k, ...over});
/** young animals have longer legs and a bigger head for their size */
export const young = (spec: QuadSpec, k = 0.55): QuadSpec => ({...sized(spec, k), headLen: spec.headLen * 1.15, bodyLen: spec.bodyLen * 0.9, chestDepth: spec.chestDepth * 0.85, elbowH: Math.min(0.62, spec.elbowH * 1.1), stifleH: Math.min(0.62, spec.stifleH * 1.08), label: `young ${spec.label}`});

/** which gait this animal uses at a speed (m/s). Camels never trot: their running gait is the pace. */
export function pickGait(spec: QuadSpec, speed: number): GaitName {
  const run: GaitName = spec.gaits.pace ? 'pace' : 'trot';
  if (speed < spec.change[0] || !spec.gaits[run]) return 'walk';
  if (speed < spec.change[1] || !(spec.gaits.gallop || spec.gaits.canter)) return run;
  return spec.gaits.canter && speed < spec.change[1] * 1.5 ? 'canter' : spec.gaits.gallop ? 'gallop' : 'canter';
}

/* ------------------------------------------------ the journey ------------------------------------------------ */
export type QuadLeg = {to: number; gait?: GaitName; /** m/s; default the gait's own */ speed?: number; /** seconds standing at the end */ pause?: number};
type Run = {
  t0: number; t1: number; x0: number; dir: 1 | -1; D: number; gait: GaitName; g: GaitDef; S: number; v: number; ta: number; tb: number; tc: number;
  phi0: number; tab: number[]; step: number; phiEnd: number; S0: number;
};
export type QuadRoute = {spec: QuadSpec; U: number; t0: number; tEnd: number; x0: number; runs: Run[]; facing0: 1 | -1};

const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
const rampInt = (u: number) => { const x = clamp(u); return x * x * x - (x * x * x * x) / 2; };          // integral of smoothstep
const START_K = 0.35;        // the first and last steps are this share of a full stride
const STAND_K = 0.3;        // how far from square the feet of a standing animal are (0 = perfectly square)

/** Lay the footprints for a journey. Each leg of it is one start-to-stop run in one gait. */
export function planQuad(o: {spec: QuadSpec; t0?: number; x0: number; legs: QuadLeg[]; facing0?: 1 | -1; /** start half a stride out of step (the other hind foot goes first): a yoke-mate, the next animal in a string */ mirror?: boolean}): QuadRoute {
  const spec = o.spec, U = spec.H * 400;
  let t = o.t0 ?? 0, x = o.x0;
  const runs: Run[] = [];
  for (const leg of o.legs) {
    const D = Math.abs(leg.to - x), dir: 1 | -1 = leg.to >= x ? 1 : -1;
    if (D < 1) { t += leg.pause ?? 0; continue; }
    const g0 = spec.gaits.walk!, wantV = leg.speed ?? (leg.gait ? spec.gaits[leg.gait]!.hz * spec.gaits[leg.gait]!.stride : g0.hz * g0.stride);
    const gait = leg.gait ?? pickGait(spec, wantV), g = spec.gaits[gait] ?? g0;
    const kS = Math.pow(clamp(wantV / (g.hz * g.stride), 0.5, 1.5), 0.6);                 // faster = longer strides and a little quicker
    const S = g.stride * 400 * kS;
    let v = wantV * 400;
    // getting up to speed takes about a stride and a half; stopping about one
    let ta = Math.max(0.5, (1.4 * S) / v), tb = Math.max(0.45, (1.1 * S) / v), tc = (D - v * (ta + tb) / 2) / v;
    if (tc < 0) { const k = Math.sqrt(D / (v * (ta + tb) / 2)); v *= k; ta *= k; tb *= k; tc = 0; }
    // the stride grows from short first steps to its full length, and shrinks again into the stop; `tab` = phase by distance
    const step = Math.max(2, S / 96), n = Math.ceil(D / step) + 1, tab: number[] = [];
    const Sl = (d: number) => S * (START_K + (1 - START_K) * smooth(d / (0.9 * S))) * (START_K + (1 - START_K) * smooth((D - d) / (0.8 * S))) / 1;
    // start just after the right fore would have landed: at the walk the left HIND is then the foot waiting to go, and the
    // left fore follows it (hind first, then the fore on the same side: the order every walking quadruped uses)
    const phi0 = g.phase.RF + 0.01 + (o.mirror ? 0.5 : 0);
    let ph = phi0;
    for (let i = 0; i < n; i++) { tab.push(ph); const d = i * step; ph += step / Math.max(S * START_K * START_K, Sl(d + step / 2)); }
    runs.push({t0: t, t1: t + ta + tc + tb, x0: x, dir, D, gait, g, S, v, ta, tb, tc, phi0, tab, step, phiEnd: tab[n - 1], S0: Math.max(S * START_K * START_K, Sl(0))});
    t += ta + tc + tb + (leg.pause ?? 0); x = leg.to;
  }
  return {spec, U, t0: o.t0 ?? 0, tEnd: t, x0: o.x0, runs, facing0: o.facing0 ?? (runs[0]?.dir ?? 1)};
}

const distAt = (r: Run, t: number) => {
  const s = t - r.t0;
  if (s <= 0) return 0;
  if (s < r.ta) return r.v * r.ta * rampInt(s / r.ta);
  if (s < r.ta + r.tc) return r.v * (r.ta / 2 + (s - r.ta));
  if (s < r.ta + r.tc + r.tb) return r.D - r.v * r.tb * rampInt(1 - (s - r.ta - r.tc) / r.tb);
  return r.D;
};
const speedAt = (r: Run, t: number) => { const s = t - r.t0; return s <= 0 || s >= r.ta + r.tc + r.tb ? 0 : s < r.ta ? r.v * smooth(s / r.ta) : s < r.ta + r.tc ? r.v : r.v * smooth(1 - (s - r.ta - r.tc) / r.tb); };
// phase by distance, and distance by phase (the table is strictly rising); outside the run it carries on in a straight line
const phiOf = (r: Run, d: number) => { if (d <= 0) return r.phi0 + d / r.S0; const f = d / r.step, i = Math.min(r.tab.length - 2, Math.floor(f)); return d >= r.D ? r.phiEnd + (d - r.D) / r.S0 : r.tab[i] + (r.tab[i + 1] - r.tab[i]) * (f - i); };
const dOf = (r: Run, phi: number) => {
  if (phi <= r.phi0) return (phi - r.phi0) * r.S0;
  if (phi >= r.phiEnd) return r.D + (phi - r.phiEnd) * r.S0;
  let lo = 0, hi = r.tab.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (r.tab[m] <= phi) lo = m; else hi = m; }
  return (lo + (phi - r.tab[lo]) / (r.tab[hi] - r.tab[lo])) * r.step;
};

export type QuadFoot = {/** the TOE's place on the ground line (world) */ x: number; lift: number; planted: boolean; /** 0..1 through the swing */ u: number;
  /** toe-down degrees: the heel lifts late in the stance while the toe stays put, and the hoof trails toe-down as it leaves */ roll: number;
  /** the print it stands on or flies to */ print: number; /** 0..1 through its time on the ground */ s: number};
export type QuadFrame = {
  spec: QuadSpec; U: number; gait: GaitName; g: GaitDef; phase: number; /** rig units a second */ speed: number; /** 0..1 how fully it is moving */ k: number;
  facing: 1 | -1; /** the middle of the body on the ground line */ x: number;
  feet: Record<LegId, QuadFoot>;
  /** rise of the withers, croup and head in rig units (+ = up) */ withersUp: number; croupUp: number; headUp: number;
  /** degrees */ roll: number; spineFlex: number; moving: boolean;
};

const isFore = (l: LegId) => l === 'LF' || l === 'RF';
const restX = (spec: QuadSpec, l: LegId) => (isFore(l) ? spec.foreX : spec.hindX) * spec.H * 400;

const HEEL = {fore: 20, hind: 26};      // degrees the heel has risen by the time the toe leaves
function footAt(r: Run, spec: QuadSpec, l: LegId, d: number): QuadFoot {
  const U = spec.H * 400, fore = isFore(l), q = fore ? r.g.duty.fore : r.g.duty.hind, p = r.g.phase[l], phi = phiOf(r, d);
  // the stance this phase belongs to, or the one it is flying to
  const k = Math.floor(phi - p), into = phi - p - k;
  // A print lies where the body is over the foot in the MIDDLE of its time on the ground (a hind foot a little further
  // forward: it works under the hip, not under where it stands at rest). The prints the animal stands on before it starts
  // and after it stops are pulled in under the body, so it stands nearly square.
  const bias = fore ? 0 : 0.1 * U;
  const print = (kk: number) => {
    const dT = dOf(r, kk + p), dL = dOf(r, kk + p + q), n = (dT + dL) / 2;
    return {mid: dT < 0 ? n * STAND_K : dL > r.D ? r.D + (n - r.D) * STAND_K : n + bias * clamp(dT / (0.3 * r.S)) * clamp((r.D - dL) / (0.3 * r.S)), dT, dL};
  };
  const local = (m: number) => r.x0 + r.dir * (m + restX(spec, l));
  const R0 = (fore ? HEEL.fore : HEEL.hind) * clamp(d / (0.25 * r.S)) * clamp((r.D - d) / (0.25 * r.S));
  const down = (m: number, s: number): QuadFoot => ({x: local(m), lift: 0, planted: true, u: 0, roll: R0 * Math.pow(clamp((s - 0.68) / 0.32), 1.6), print: local(m), s});
  if (into < q) return down(print(k).mid, into / q);
  // in the air between print k and print k+1. Before the journey starts and after it ends every foot is DOWN: a foot that
  // would be in the air waits on its old print until the body moves, and lands before the body stops.
  const A = print(k), B = print(k + 1);
  const from = Math.max(A.dL, 0), to = Math.min(B.dT, r.D - 1e-3);
  if (d <= from || to <= from) return down(d <= from ? A.mid : B.mid, 0);
  if (d >= to) return down(B.mid, 0);
  const u = (d - from) / (to - from), e = 0.5 - 0.5 * Math.cos(Math.PI * u);
  const span = Math.abs(B.mid - A.mid), full = clamp(span / (0.5 * r.S), 0.35, 1);
  // the hoof leaves toe-last, trails toe-down, is carried highest a little before the middle, and comes down toe a little UP
  const roll = u < 0.7 ? (A.dL > 0 ? R0 : 0) * Math.cos((Math.PI / 2) * (u / 0.7)) + 16 * full * Math.sin(Math.PI * (u / 0.7)) : -7 * full * Math.sin(Math.PI * ((u - 0.7) / 0.3));
  return {x: local(A.mid + (B.mid - A.mid) * e), lift: r.g.lift * U * full * Math.pow(Math.sin(Math.PI * Math.pow(u, 0.85)), 0.9), planted: false, u, roll, print: local(B.mid), s: 1};
}

/** Everything about the animal at time t. */
export function quadAt(route: QuadRoute, t: number): QuadFrame {
  const {spec, U} = route;
  let r = route.runs[0];
  for (const q of route.runs) if (t >= q.t0) r = q;
  if (!r) throw new Error('quadAt: a route needs at least one leg that goes somewhere');
  const d = distAt(r, t), v = speedAt(r, t), k = clamp(v / r.v), phi = phiOf(r, d), g = r.g;
  const feet = Object.fromEntries(LEGS.map((l) => [l, footAt(r, spec, l, d)])) as Record<LegId, QuadFoot>;
  const TAU = Math.PI * 2, m = 400 * (spec.H / spec.H);
  let withersUp = 0, croupUp = 0, headUp = 0;
  if (g.bounces === 2 && !g.inStep) {
    // WALK: the withers are highest over each standing fore leg, the croup over each standing hind leg: a see-saw, twice a stride
    withersUp = (g.withersAmp * m / 2) * Math.cos(2 * TAU * (phi - (g.phase.LF + g.duty.fore / 2)));
    croupUp = (g.croupAmp * m / 2) * Math.cos(2 * TAU * (phi - (g.phase.LH + g.duty.hind / 2)));
    headUp = -(g.headAmp * m / 2) * Math.cos(2 * TAU * (phi - (g.phase.LF + 0.3)));                 // lowest 0.3 of a stride after each fore hoof lands
  } else if (g.bounces === 2) {
    // TROT and PACE: everything goes down together at the middle of each support and up at each push-off
    const b = -Math.cos(2 * TAU * (phi - (g.phase.LH + g.duty.hind / 2)));
    withersUp = (g.withersAmp * m / 2) * b; croupUp = (g.croupAmp * m / 2) * b; headUp = (g.headAmp * m / 2) * b;
  } else {
    // CANTER and GALLOP: one rocking wave. The croup rises as the hind feet reach under, the withers after the leading fore pushes off.
    const lead = Math.max(g.phase.LF, g.phase.RF), hind = Math.min(g.phase.LH, g.phase.RH);
    withersUp = (g.withersAmp * m / 2) * Math.cos(TAU * (phi - (lead + g.duty.fore + 0.08)));
    croupUp = (g.croupAmp * m / 2) * Math.cos(TAU * (phi - (hind - 0.12)));
    headUp = -(g.headAmp * m / 2) * Math.cos(TAU * (phi - (lead + 0.05)));
  }
  const roll = (g.roll ?? 0) * Math.sin(TAU * (phi - g.phase.LH - 0.25)) * k;
  // the back arches when the hind feet reach far under, and straightens when the animal is stretched out
  const spineFlex = (g.spineFlex ?? 0) * Math.cos(TAU * (phi - (Math.min(g.phase.LH, g.phase.RH) - 0.1))) * k;
  return {spec, U, gait: r.gait, g, phase: ((phi % 1) + 1) % 1, speed: v, k, facing: r.dir, x: r.x0 + r.dir * d, feet,
    withersUp: withersUp * k, croupUp: croupUp * k, headUp: headUp * k, roll, spineFlex, moving: v > 1};
}

/** an endless steady cycle for a background animal: a very long journey, read from its middle */
export function cycleRoute(spec: QuadSpec, gait: GaitName = 'walk', o: {x0?: number; dir?: 1 | -1; speed?: number} = {}): QuadRoute {
  const g = spec.gaits[gait] ?? spec.gaits.walk!, v = o.speed ?? g.hz * g.stride;
  return planQuad({spec, x0: o.x0 ?? 0, legs: [{to: (o.x0 ?? 0) + (o.dir ?? 1) * v * 400 * 600, gait, speed: v}]});
}

/** the worst drift of any planted foot over a route, in rig units (0 by construction; this proves it) */
export function measureQuadSkate(route: QuadRoute, fps = 30): {worst: number; foot: LegId; at: number} {
  let worst = 0, foot: LegId = 'LH', at = 0; const prev: Partial<Record<LegId, QuadFoot>> = {};
  for (let f = 0; f <= (route.tEnd - route.t0) * fps + 30; f++) {
    const t = route.t0 + f / fps, fr = quadAt(route, t);
    for (const l of LEGS) { const a = prev[l], b = fr.feet[l]; if (a && a.planted && b.planted && a.print === b.print && Math.abs(a.x - b.x) > worst) { worst = Math.abs(a.x - b.x); foot = l; at = t; } prev[l] = b; }
  }
  return {worst, foot, at};
}

/* ------------------------------------------------ joints for drawing ------------------------------------------------ */
export type LegPose = {id: LegId; fore: boolean; near: boolean; pivot: V2; top: V2; mid: V2; fet: V2; toe: V2; heel: V2; planted: boolean; roll: number; load: number};
export type QuadPose = {
  spec: QuadSpec; U: number; f: QuadFrame;
  /** all points are in the animal's own frame: x forward from the middle of the body, y down, ground at 0 */
  withers: V2; croup: V2; chest: V2; buttock: V2; bellyF: V2; bellyH: V2; neckBase: V2; poll: V2; muzzle: V2; headAng: number; neckAng: number;
  legs: Record<LegId, LegPose>; pitch: number;
  anchors: {seat: V2; seatBack?: V2; seatRot: number; girth: V2; neckYoke: V2; packTop: V2; halter: V2; bit: V2; tailRoot: V2; poll: V2; withers: V2; croup: V2};
};

const sub = (a: V2, b: V2): V2 => [a[0] - b[0], a[1] - b[1]];
const addV = (a: V2, b: V2): V2 => [a[0] + b[0], a[1] + b[1]];
const mulV = (a: V2, k: number): V2 => [a[0] * k, a[1] * k];
const len = (a: V2) => Math.hypot(a[0], a[1]);
/** two bones from a to b; `bend` +1 puts the middle joint toward +x (forward), -1 toward -x (backward) */
function ik2(a: V2, b: V2, l1: number, l2: number, bend: 1 | -1): V2 {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = clamp(Math.hypot(dx, dy), Math.abs(l1 - l2) + 0.01, l1 + l2 - 0.01);
  const along = (l1 * l1 - l2 * l2 + d * d) / (2 * d), off = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const ux = dx / Math.hypot(dx, dy), uy = dy / Math.hypot(dx, dy);
  // the two candidates are either side of the line a->b; take the one whose x is further toward `bend`
  const c1: V2 = [a[0] + ux * along - uy * off, a[1] + uy * along + ux * off], c2: V2 = [a[0] + ux * along + uy * off, a[1] + uy * along - ux * off];
  return (c1[0] - c2[0]) * bend >= 0 ? c1 : c2;
}

/** The joints of the animal for one frame. `head` lets a scene lower the neck to graze, look, or stretch (degrees added to the neck, + = down). */
export function quadPose(f: QuadFrame, o: {neckDown?: number; headTurn?: number; sink?: number; pitchAdd?: number;
  /** kneeling down (camel): 0 standing .. 0.5 on the front knees .. 1 folded on the ground; hind 0 .. 1 */ fold?: {fore: number; hind: number};
  /** a standing animal rests this hind leg on its toe */ restHind?: LegId} = {}): QuadPose {
  const s = f.spec, U = f.U, loc = (wx: number) => (wx - f.x) * f.facing;
  // a long stride lowers the body: legs at a slant reach less far down
  const half = ((f.g.duty.fore + f.g.duty.hind) / 4) * f.g.stride / s.H;
  const sink = ((o.sink ?? 0) + clamp((half - 0.28) * 0.3, 0, 0.07) * f.k) * U;
  // KNEELING (the camel). Each folding leg is a chain of fixed bones turned by angles (0 = straight down, + = forward), and the
  // body comes down exactly as far as the lowest joint allows, so a knee or a hock always rests ON the ground.
  const fold = o.fold ?? {fore: 0, hind: 0}, KR = 0.03 * U, fhU = s.fetlockH * U, dirA = (deg: number): V2 => [Math.sin((deg * Math.PI) / 180), Math.cos((deg * Math.PI) / 180)];
  const l1F = (s.elbowH - s.kneeH) * U, l2F = (s.kneeH - s.fetlockH) * U;
  const u1 = smooth(clamp(fold.fore) / 0.5), u2 = smooth((clamp(fold.fore) - 0.5) / 0.5), aF1 = 12 * u1 + 50 * u2, aF2 = -95 * u1;
  const elbowHgt = Math.max(l1F * dirA(aF1)[1] + KR * u1, l1F * dirA(aF1)[1] + l2F * dirA(aF2)[1] + fhU);
  const stS: V2 = [(s.hindX + 0.15) * U, -s.stifleH * U], hkS: V2 = [(s.hindX - 0.035) * U, -s.hockH * U], ftS: V2 = [(s.hindX - 0.01) * U, -s.fetlockH * U], pvS: V2 = [(s.hindX + 0.1) * U, -(s.croupH - 0.17) * U];
  const angOf = (a: V2, b: V2) => (Math.atan2(b[0] - a[0], b[1] - a[1]) * 180) / Math.PI, uH = smooth(clamp(fold.hind));
  const aH = [angOf(pvS, stS) + (50 - angOf(pvS, stS)) * uH, angOf(stS, hkS) + (-62 - angOf(stS, hkS)) * uH, angOf(hkS, ftS) + (88 - angOf(hkS, ftS)) * uH];
  const rSS = len(sub(stS, pvS)), l1S = len(sub(hkS, stS)), l2S = len(sub(ftS, hkS));
  const hS = mulV(dirA(aH[0]), rSS), hK = addV(hS, mulV(dirA(aH[1]), l1S)), hF = addV(hK, mulV(dirA(aH[2]), l2S));
  const hipHgt = Math.max(hK[1] + KR * uH, hF[1] + fhU * (1 - 0.5 * uH), hS[1] + KR * uH);
  const folding = fold.fore > 0 || fold.hind > 0;
  const wY = (fold.fore > 0 ? -(elbowHgt + (1 - s.elbowH) * U * (1 - 0.06 * u2)) : -(s.H * 400)) - (folding ? 0 : f.withersUp) + sink;
  const cY = (fold.hind > 0 ? -(hipHgt + 0.17 * U) : -(s.croupH * U)) - (folding ? 0 : f.croupUp) + sink;
  const wX = (s.foreX + 0.02) * U, cX = (s.hindX + 0.09) * U;
  const withers: V2 = [wX, wY], croup: V2 = [cX, cY];
  const pitch = (Math.atan2(-(f.withersUp - f.croupUp), wX - cX) * 180) / Math.PI + (o.pitchAdd ?? 0);
  // The back bends at the gallop: gathered, the hips swing forward under the body and the shoulders back; stretched, the reverse.
  const flex = (f.spineFlex * Math.PI) / 180, fx = Math.sin(flex) * 0.36 * U;
  // where the legs hang from: the turning point of the shoulder blade (fore) and the hip joint (hind) ride with the back
  const pivF: V2 = [(s.foreX + 0.05) * U - fx * 0.5, wY + 0.09 * U], pivH: V2 = [(s.hindX + 0.1) * U + fx, cY + 0.17 * U];
  const legs = {} as Record<LegId, LegPose>;
  const footLen = (s.foot === 'paw' ? 0.11 : s.foot === 'pad' ? 0.095 : 0.09) * U, fh = s.fetlockH * U;
  for (const id of LEGS) {
    const fore = isFore(id), ft = f.feet[id], near = id[0] === 'L' ? f.facing < 0 : f.facing > 0;     // the animal's RIGHT side is toward us when it faces right
    const ra = ((id === o.restHind && !f.moving ? 44 : ft.roll) * Math.PI) / 180;
    // the hoof turns about its TOE: planted, the toe is on the print and the heel rises; in the air the whole hoof is carried
    let toe: V2 = [loc(ft.x) + footLen * 0.5, -ft.lift];
    let heel: V2 = [toe[0] - footLen * Math.cos(ra), Math.min(0, toe[1] - footLen * Math.sin(ra))];
    let fet: V2 = [heel[0] + fh * Math.sin(ra) * 0.8 + footLen * 0.12, heel[1] - fh * Math.cos(ra * 0.8)];
    const pivot = fore ? pivF : pivH;
    let top: V2, mid: V2, l1: number, l2: number;
    if (fore && fold.fore > 0) {
      top = [(s.foreX + 0.0) * U, -elbowHgt + sink]; mid = addV(top, mulV(dirA(aF1), l1F)); fet = addV(mid, mulV(dirA(aF2), l2F));
      heel = addV(fet, mulV(dirA(aF2), fhU * 0.6)); toe = addV(heel, mulV(dirA(aF2 + 90 - 70 * u1), footLen)); l1 = l1F; l2 = l2F;
    } else if (!fore && fold.hind > 0) {
      const hip: V2 = [pivH[0], -hipHgt + sink];
      top = addV(hip, hS); mid = addV(hip, hK); fet = addV(hip, hF);
      heel = addV(fet, [mulV(dirA(aH[2]), fhU * 0.6)[0] * uH, fhU * (1 - uH) + mulV(dirA(aH[2]), fhU * 0.6)[1] * uH]); toe = [heel[0] + footLen, heel[1]]; l1 = l1S; l2 = l2S;
    } else if (fore) {
      // FORE: forearm and cannon are a straight column while the foot is down (the "knee" is a locked wrist). The elbow slides
      // along the line to the shoulder blade: that hidden part is two bones in a zig-zag that opens and closes, so its length
      // may change; the two bones we SEE never do. In the air the knee folds forward.
      l1 = (s.elbowH - s.kneeH) * U; l2 = (s.kneeH - s.fetlockH) * U;
      const rE = (s.H / s.H * 0.91 - s.elbowH) * U - 0.02 * U, v = sub(fet, pivot), D = len(v), ux = v[0] / D, uy = v[1] / D;
      const dE = Math.min(Math.max(rE * (ft.planted ? 0.94 : 1), D - (l1 + l2) + 0.02), D - Math.abs(l1 - l2) * 1.08 - 0.5);
      top = [pivot[0] + ux * dE, pivot[1] + uy * dE];
      mid = ik2(top, fet, l1, l2, 1);
    } else {
      // HIND: stifle forward of the hip, hock behind, always. The angles open and close; the bones never change length.
      const st0: V2 = [(s.hindX + 0.15) * U, -s.stifleH * U], hk0: V2 = [(s.hindX - 0.035) * U, -s.hockH * U], ft0: V2 = [(s.hindX - 0.01) * U, -s.fetlockH * U];
      l1 = len(sub(hk0, st0)); l2 = len(sub(ft0, hk0));
      const pv0: V2 = [(s.hindX + 0.1) * U, -(s.croupH - 0.17) * U], rS = len(sub(st0, pv0)), a0 = Math.atan2(st0[1] - pv0[1], st0[0] - pv0[0]);
      // the thigh swings with the leg, less than half as far as the line from hip to foot
      const aLeg0 = Math.atan2(ft0[1] - pv0[1], ft0[0] - pv0[0]), aLeg = Math.atan2(fet[1] - pivot[1], fet[0] - pivot[0]);
      let a = a0 + (aLeg - aLeg0) * 0.42;
      top = [pivot[0] + Math.cos(a) * rS, pivot[1] + Math.sin(a) * rS];
      // if the foot is out of reach the thigh turns further toward it
      for (let i = 0; i < 8 && len(sub(fet, top)) > (l1 + l2) * 0.992; i++) { a += (aLeg - a) * 0.3; top = [pivot[0] + Math.cos(a) * rS, pivot[1] + Math.sin(a) * rS]; }
      // still out of reach (a stride too long for this animal): the foot gives way, never the bone
      const dd = len(sub(fet, top));
      if (dd > (l1 + l2) * 0.998) { const k2 = ((l1 + l2) * 0.998) / dd, sh: V2 = [(fet[0] - top[0]) * (k2 - 1), (fet[1] - top[1]) * (k2 - 1)]; fet = [fet[0] + sh[0], fet[1] + sh[1]]; heel = [heel[0] + sh[0], heel[1] + sh[1]]; toe = [toe[0] + sh[0], toe[1] + sh[1]]; }
      const lo = Math.abs(l1 - l2) * 1.08 + 0.5, d3 = len(sub(fet, top));
      if (d3 < lo) { const k3 = lo / Math.max(1e-6, d3); fet = [top[0] + (fet[0] - top[0]) * k3, top[1] + (fet[1] - top[1]) * k3]; }
      mid = ik2(top, fet, l1, l2, -1);
    }
    legs[id] = {id, fore, near, pivot, top, mid, fet, toe, heel, planted: ft.planted, roll: ft.roll, load: ft.planted ? Math.sin(Math.PI * ft.s) : 0};
  }
  const chest: V2 = [(s.foreX + 0.17) * U, wY + (s.chestDepth * 0.62) * U], buttock: V2 = [(s.hindX - 0.1) * U, cY + 0.16 * U];
  const bellyF: V2 = [(s.foreX - 0.02) * U, wY + s.chestDepth * U], bellyH: V2 = [(s.hindX + 0.2) * U, cY + (s.chestDepth - s.tuck) * U * (s.croupH)];
  // neck and head: the neck leaves the body between the shoulder blades and carries the head; both nod with the gait
  const nodDeg = (-f.headUp / (s.neckLen * U)) * (180 / Math.PI);
  // a neck that comes right down (grazing, drinking, sniffing) swings from LOW on the shoulder, not from the withers: that
  // is how a short-necked sheep or ox reaches the ground. It never folds back past straight down.
  const nd = o.neckDown ?? 0, low = smooth(clamp(nd / 80));
  const neckAng = Math.max(-78, s.neckAngle - nd - nodDeg + pitch * 0.3), na = (neckAng * Math.PI) / 180;
  // the top of the neck leaves the back AT the withers, so a low thick neck (ox, lion) starts lower than a thin upright one
  const neckBase: V2 = [wX + (0.1 + 0.05 * low) * U, wY + (Math.max(0.1, s.neckBase * 0.5 - 0.03 - Math.sin((s.neckAngle * Math.PI) / 180) * s.neckBase * 0.16) + 0.2 * low) * U];
  const poll: V2 = [neckBase[0] + Math.cos(na) * s.neckLen * U, neckBase[1] - Math.sin(na) * s.neckLen * U];
  // the head hangs from the poll: steeper when the neck is high, more level when the neck is down (the face stays roughly the same way up)
  const headAng = clamp(58 - neckAng * 0.45 + (o.neckDown ?? 0) * 0.25, 18, 88) + (o.headTurn ?? 0), ha = (headAng * Math.PI) / 180;
  const muzzle: V2 = [poll[0] + Math.cos(ha) * s.headLen * U, poll[1] + Math.sin(ha) * s.headLen * U];
  // anchors ride on the back as it really is this frame (walking bob, a long stride's sink, a camel kneeling)
  const A = s.anchors, at = (p: V2): V2 => { const k = clamp((p[0] - s.hindX) / (s.foreX - s.hindX)); return [p[0] * U, cY + (wY - cY) * k - (p[1] - (s.croupH + (1 - s.croupH) * k)) * U]; };
  // the yoke lies ON the neck, a third of the way up it, in front of the shoulders
  const nW = (s.neckBase + (s.neckTop - s.neckBase) * 0.32) * U * 0.5, onNeck: V2 = [neckBase[0] + Math.cos(na) * 0.32 * s.neckLen * U - Math.sin(na) * nW, neckBase[1] - Math.sin(na) * 0.32 * s.neckLen * U - Math.cos(na) * nW];
  return {spec: s, U, f, withers, croup, chest, buttock, bellyF, bellyH, neckBase, poll, muzzle, headAng, neckAng, legs, pitch,
    anchors: {seat: at(A.seat), seatBack: A.seatBack ? at(A.seatBack) : undefined, seatRot: -pitch, girth: at(A.girth), neckYoke: onNeck, packTop: at(A.packTop),
      halter: [poll[0] + Math.cos(ha) * s.headLen * U * 0.62 - Math.sin(ha) * s.headDepth * U * 0.45, poll[1] + Math.sin(ha) * s.headLen * U * 0.62 + Math.cos(ha) * s.headDepth * U * 0.45],
      bit: [poll[0] + Math.cos(ha) * s.headLen * U * 0.84 - Math.sin(ha) * s.headDepth * U * 0.3, poll[1] + Math.sin(ha) * s.headLen * U * 0.84 + Math.cos(ha) * s.headDepth * U * 0.3],
      tailRoot: [buttock[0] + 0.03 * U, cY + 0.05 * U], poll, withers, croup}};
}
/** a point of the animal's own frame → the world */
export const quadWorld = (f: QuadFrame, p: V2): V2 => [f.x + f.facing * p[0], p[1]];

/* ------------------------------------------------ measuring a walk (the footfall test) ------------------------------------------------ */
export type Footfalls = {period: number; hz: number; phase: Record<LegId, number>; duty: Record<LegId, number>; minDown: number; maxDown: number; airFrac: number; airPeriods: number;
  strideLen: number; order: LegId[]; sequence: 'lateral' | 'diagonal' | 'trot' | 'pace' | 'other'; twoFootPairs: {diagonal: number; lateral: number; other: number}};
/** Measure footfall order, duty and support from any function that says which feet are down and where the body is. */
export function measureFootfalls(sample: (t: number) => {down: Record<LegId, boolean>; x: number}, t0: number, t1: number, fps = 120): Footfalls {
  const td: Record<LegId, number[]> = {LH: [], LF: [], RH: [], RF: []}, lo: Record<LegId, number[]> = {LH: [], LF: [], RH: [], RF: []};
  let prev = sample(t0), minDown = 4, maxDown = 0, air = 0, n = 0, airPeriods = 0, wasAir = false;
  const pairs = {diagonal: 0, lateral: 0, other: 0};
  for (let i = 1; i <= (t1 - t0) * fps; i++) {
    const t = t0 + i / fps, s = sample(t);
    for (const l of LEGS) { if (s.down[l] && !prev.down[l]) td[l].push(t); if (!s.down[l] && prev.down[l]) lo[l].push(t); }
    const c = LEGS.filter((l) => s.down[l]); minDown = Math.min(minDown, c.length); maxDown = Math.max(maxDown, c.length); n++;
    if (c.length === 0) { air++; if (!wasAir) airPeriods++; } wasAir = c.length === 0;
    if (c.length === 2) { const key = c.join(''); if (key === 'LHRF' || key === 'LFRH') pairs.diagonal++; else if (key === 'LHLF' || key === 'RHRF') pairs.lateral++; else pairs.other++; }
    prev = s;
  }
  const gaps = td.LH.slice(1).map((v, i) => v - td.LH[i]).sort((a, b) => a - b), period = gaps[Math.floor(gaps.length / 2)] ?? 0;
  const med = (a: number[]) => { const b = [...a].sort((x, y) => x - y); return b[Math.floor(b.length / 2)] ?? 0; };
  const phase = {} as Record<LegId, number>, duty = {} as Record<LegId, number>;
  for (const l of LEGS) {
    phase[l] = med(td[l].map((t) => { const ref = [...td.LH].reverse().find((r) => r <= t + 1e-6) ?? td.LH[0]; return (((t - ref) / period) % 1 + 1) % 1; }));
    duty[l] = med(td[l].map((t) => { const off = lo[l].find((x) => x > t); return off === undefined ? NaN : (off - t) / period; }).filter((x) => !isNaN(x)));
  }
  const order = [...LEGS].sort((a, b) => phase[a] - phase[b]);
  const lf = phase.LF;
  const sequence = lf < 0.08 || lf > 0.94 ? 'pace' : lf > 0.44 && lf < 0.56 ? 'trot' : lf >= 0.08 && lf <= 0.44 ? 'lateral' : lf >= 0.56 ? 'diagonal' : 'other';
  const xs = td.LH.map((t) => sample(t).x), strideLen = xs.length > 2 ? Math.abs(xs[xs.length - 1] - xs[1]) / (xs.length - 2) : 0;
  return {period, hz: period ? 1 / period : 0, phase, duty, minDown, maxDown, airFrac: air / n, airPeriods: period ? airPeriods / ((t1 - t0) / period) : 0, strideLen, order, sequence, twoFootPairs: pairs};
}
