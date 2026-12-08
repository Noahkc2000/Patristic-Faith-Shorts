/* STICKMAN VIDEOS channel — the "Doodle Folk" character rig (original design; see .claude/skills/stickman-videos/).
   One component draws every character: big round head with a real face (white eyes + pupils + lids, thick brows, soft nose,
   ears), a clothed bean torso, rubber-hose stick limbs with MITTEN hands (thumb), little coloured shoes.
   Coordinates: origin = between the feet on the ground, y up is negative. Adult ≈ 640 units tall at scale 1.
   Everything animatable is driven by `t` (seconds): blinks, breathing, eye darts, pose/expression blends, visemes. */
import React from 'react';

// ───────────────────────── colour helpers ─────────────────────────
const hx = (c: string) => {
  const h = c.replace('#', '');
  const n = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
};
const toHex = (r: number[]) => '#' + r.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a: string, b: string, t: number) => {
  const A = hx(a), B = hx(b);
  return toHex(A.map((v, i) => v + (B[i] - v) * t));
};
export const shade = (c: string, amt: number) => (amt >= 0 ? mix(c, '#FFFFFF', amt) : mix(c, '#1A1020', -amt));

export const INK = '#2A1F2E'; // outline colour (warm plum-black)
export const LIMB = '#2E2433'; // stick limbs + mittens

// ───────────────────────── types ─────────────────────────
export type Viseme = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'X';
export type Expr =
  | 'neutral' | 'happy' | 'joy' | 'sad' | 'cry' | 'worried' | 'angry' | 'furious' | 'shocked' | 'smug'
  | 'tired' | 'determined' | 'love' | 'thinking' | 'scared' | 'curious' | 'proud'
  // friendly faces with NO raised lower lids (owner 2026-12-06: lifted lower lids read as "up to no good")
  | 'warm' | 'storyteller' | 'beam' | 'content'
  // Rick's-Clips pacing controller (owner 2026-12-07): instant readable states
  | 'skeptical' | 'confused';
export type HandShape = 'fist' | 'open' | 'point' | 'thumb' | 'hold';
export type HairStyle = 'none' | 'tufts' | 'puff' | 'bob' | 'short' | 'spiky' | 'combover' | 'bun' | 'curly' | 'long';
export type HatStyle = 'none' | 'cap' | 'beanie' | 'tricorn' | 'bowler' | 'chef' | 'crown' | 'hardhat' | 'bandana'
  | 'fedora' | 'garrison' | 'officer' // 1940s: felt fedora, Army side/overseas cap, Navy officer's peaked cap
  | 'surgical' // a cloth surgeon's cap
  | 'kepi' | 'tophat' | 'slouch' | 'pickelhaube' | 'shako' // 1850s–1870s: US Army 1858 forage cap, top hat, farmer's slouch hat, Prussian spiked helmet, Royal Marines shako
  | 'headset'; // airline pilot's lightweight headset (thin band over the crown, ear cups, boom mic to the mouth) — worn on the flight deck
export type TopStyle = 'tee' | 'cardigan' | 'polo' | 'hoodie' | 'suit' | 'coat' | 'dress' | 'apron' | 'stripes' | 'vest'
  | 'shirt' | 'overalls'; // collared uniform shirt (pilots, crew, police) · work overalls with a chest pocket (mechanics, ground crew)
export type Pt = [number, number];

export type Look = {
  name: string;
  skin: string;
  height?: number; // 1 adult, ~0.8 kid
  build?: number; // torso width ×
  headSize?: number; // head radius × (default 1)
  hair?: {style: HairStyle; color: string; accent?: string};
  hat?: {style: HatStyle; color: string; accent?: string};
  brows?: {color: string; thick?: number};
  mustache?: {style: 'walrus' | 'pencil' | 'handlebar'; color: string};
  beard?: {style: 'full' | 'chin' | 'stubble'; color: string};
  glasses?: 'round' | 'square';
  cheeks?: string; // blush colour
  freckles?: boolean;
  earrings?: string;
  lashes?: boolean;
  nose?: 'button' | 'round' | 'long';
  eyeGap?: number; // default 31
  eyeSize?: number; // default 1
  top: {style: TopStyle; color: string; color2?: string; accent?: string};
  bottom: string; // trousers / skirt colour
  shoes: string;
  necklace?: string;
  headMirror?: boolean; // a doctor's/dentist's head mirror on a band across the forehead
  tie?: string; // bow tie / necktie colour on suit/vest
  epaulettes?: {n: number; color?: string; base?: string}; // rank stripes on the shoulders (airline captain 4, first officer 3; gold on navy)
  nameTag?: boolean; // small badge on the chest (crew, staff)
  mask?: string; // surgical mask colour (covers nose + mouth, ties go back to the ears)
};

type ExprP = {
  browY: number; browA: number; browAsym?: number; lid: number; lidA: number; low: number;
  pupil: number; eyeS: number; mouth: MouthKind; smile: number; happyEyes?: boolean; squint?: boolean;
  fx?: ('steam' | 'sweat' | 'tears' | 'blush' | 'sparkle')[]; tint?: number;
};
type MouthKind = 'line' | 'smile' | 'grin' | 'o' | 'teeth' | 'wobble' | 'smirk' | 'open' | 'small';

export const EXPR: Record<Expr, ExprP> = {
  neutral: {browY: 0, browA: 0, lid: 0.14, lidA: 0, low: 0.05, pupil: 1, eyeS: 1, mouth: 'line', smile: 0.25},
  happy: {browY: -5, browA: -3, lid: 0.06, lidA: 0, low: 0.38, pupil: 1, eyeS: 1, mouth: 'smile', smile: 0.9},
  joy: {browY: -11, browA: -4, lid: 0, lidA: 0, low: 0, pupil: 1, eyeS: 1, mouth: 'grin', smile: 1, happyEyes: true},
  proud: {browY: -3, browA: 2, lid: 0.32, lidA: 0, low: 0.3, pupil: 1, eyeS: 1, mouth: 'smile', smile: 0.7},
  warm: {browY: -6, browA: -4, lid: 0.05, lidA: 0, low: 0.04, pupil: 1.04, eyeS: 1.04, mouth: 'smile', smile: 0.85},
  storyteller: {browY: -11, browA: -3, browAsym: -5, lid: 0.03, lidA: 0, low: 0.02, pupil: 1.05, eyeS: 1.07, mouth: 'smile', smile: 0.55},
  beam: {browY: -9, browA: -4, lid: 0.02, lidA: 0, low: 0.06, pupil: 1.05, eyeS: 1.06, mouth: 'grin', smile: 1},
  content: {browY: -4, browA: -3, lid: 0.2, lidA: -2, low: 0.03, pupil: 1, eyeS: 1, mouth: 'smile', smile: 0.6},
  sad: {browY: -3, browA: -15, lid: 0.36, lidA: -12, low: 0.05, pupil: 1, eyeS: 1, mouth: 'line', smile: -0.7},
  cry: {browY: -4, browA: -17, lid: 0.5, lidA: -14, low: 0.25, pupil: 1, eyeS: 1, mouth: 'open', smile: -0.9, squint: true, fx: ['tears']},
  worried: {browY: -7, browA: -13, lid: 0.04, lidA: 0, low: 0, pupil: 0.8, eyeS: 1.05, mouth: 'wobble', smile: -0.3, fx: ['sweat']},
  scared: {browY: -13, browA: -15, lid: 0, lidA: 0, low: 0, pupil: 0.55, eyeS: 1.16, mouth: 'teeth', smile: -0.6, fx: ['sweat']},
  angry: {browY: 6, browA: 17, lid: 0.3, lidA: 15, low: 0.12, pupil: 0.9, eyeS: 1, mouth: 'line', smile: -0.6},
  furious: {browY: 9, browA: 21, lid: 0.34, lidA: 18, low: 0.15, pupil: 0.75, eyeS: 1, mouth: 'teeth', smile: -0.5, fx: ['steam'], tint: 0.6},
  shocked: {browY: -17, browA: -4, lid: 0, lidA: 0, low: 0, pupil: 0.5, eyeS: 1.25, mouth: 'o', smile: 0},
  smug: {browY: -1, browA: 7, browAsym: -8, lid: 0.46, lidA: 5, low: 0.12, pupil: 1, eyeS: 1, mouth: 'smirk', smile: 0.6},
  tired: {browY: 2, browA: -5, lid: 0.58, lidA: -3, low: 0.1, pupil: 1, eyeS: 1, mouth: 'line', smile: -0.05},
  determined: {browY: 4, browA: 12, lid: 0.22, lidA: 9, low: 0.1, pupil: 1, eyeS: 1, mouth: 'line', smile: 0.05},
  love: {browY: -8, browA: -6, lid: 0, lidA: 0, low: 0, pupil: 1, eyeS: 1, mouth: 'smile', smile: 1, happyEyes: true, fx: ['blush']},
  thinking: {browY: -3, browA: 3, browAsym: -10, lid: 0.22, lidA: 0, low: 0.05, pupil: 1, eyeS: 1, mouth: 'small', smile: -0.1},
  curious: {browY: -9, browA: -2, browAsym: -6, lid: 0.04, lidA: 0, low: 0, pupil: 1.05, eyeS: 1.08, mouth: 'small', smile: 0.2},
  // furrowed inner brows + ONE brow cocked up, narrowed lids, a flat sideways mouth ("yeah, right")
  skeptical: {browY: 4, browA: 10, browAsym: -14, lid: 0.36, lidA: 7, low: 0.16, pupil: 0.95, eyeS: 1, mouth: 'smirk', smile: -0.15},
  // brows at odds (one up, one down), small wobbly mouth, pupils a touch small ("wait, what?")
  confused: {browY: -4, browA: 5, browAsym: -16, lid: 0.08, lidA: 0, low: 0, pupil: 0.85, eyeS: 1.06, mouth: 'wobble', smile: -0.2},
};

// ───────────────────────── poses (hand targets relative to each shoulder; 'l' = screen-left) ─────────────────────────
type PoseDef = {l: Pt; r: Pt; hl: HandShape; hr: HandShape; anchor?: {l?: 'head' | 'hip' | 'chest'; r?: 'head' | 'hip' | 'chest'}};
export const POSES: Record<string, PoseDef> = {
  idle: {l: [-16, 171], r: [16, 171], hl: 'fist', hr: 'fist'},
  relaxed: {l: [-30, 164], r: [30, 164], hl: 'open', hr: 'open'},
  wave: {l: [-16, 171], r: [124, -100], hl: 'fist', hr: 'open'},
  point: {l: [-16, 171], r: [172, 8], hl: 'fist', hr: 'point'},
  pointUp: {l: [-16, 171], r: [84, -150], hl: 'fist', hr: 'point'},
  shrug: {l: [-92, 46], r: [92, 46], hl: 'open', hr: 'open'},
  armsUp: {l: [-112, -132], r: [112, -132], hl: 'open', hr: 'open'},
  cheer: {l: [-96, -142], r: [96, -142], hl: 'fist', hr: 'fist'},
  present: {l: [-16, 171], r: [132, 50], hl: 'fist', hr: 'open'},
  explain: {l: [-16, 171], r: [104, 74], hl: 'fist', hr: 'open'},
  fistPump: {l: [-16, 171], r: [82, -148], hl: 'fist', hr: 'fist'},
  thumbsUp: {l: [-16, 171], r: [104, 30], hl: 'fist', hr: 'thumb'},
  hips: {l: [8, 0], r: [-8, 0], hl: 'fist', hr: 'fist', anchor: {l: 'hip', r: 'hip'}},
  phone: {l: [-16, 171], r: [0, 0], hl: 'fist', hr: 'hold', anchor: {r: 'head'}},
  think: {l: [-16, 171], r: [0, 0], hl: 'fist', hr: 'fist', anchor: {r: 'head'}},
  facepalm: {l: [-16, 171], r: [0, 0], hl: 'fist', hr: 'open', anchor: {r: 'head'}},
  holdFront: {l: [0, 0], r: [0, 0], hl: 'hold', hr: 'hold', anchor: {l: 'chest', r: 'chest'}},
  handsUp: {l: [-128, -78], r: [128, -78], hl: 'open', hr: 'open'},
  stop: {l: [-16, 171], r: [146, -24], hl: 'fist', hr: 'open'},
  cover: {l: [0, 0], r: [0, 0], hl: 'open', hr: 'open', anchor: {l: 'head', r: 'head'}}, // hands to cheeks (shock)
  reach: {l: [-16, 171], r: [174, -40], hl: 'fist', hr: 'open'},
  presentL: {l: [-132, 50], r: [16, 171], hl: 'open', hr: 'fist'},
  pointL: {l: [-172, 8], r: [16, 171], hl: 'point', hr: 'fist'},
  pointUpL: {l: [-124, -112], r: [16, 171], hl: 'point', hr: 'fist'},
  waveL: {l: [-124, -100], r: [16, 171], hl: 'open', hr: 'fist'},
  // an OPEN scroll held by both rollers at chest height, hands a scroll-width apart (draw the scroll with StickScroll)
  holdScroll: {l: [-36, -6], r: [36, -6], hl: 'hold', hr: 'hold', anchor: {l: 'chest', r: 'chest'}},
  // recoil / "whoa": both palms up in front of the chest, elbows down
  recoil: {l: [-40, -64], r: [40, -64], hl: 'open', hr: 'open', anchor: {l: 'chest', r: 'chest'}},
  // walking arm swing is automatic with `walk`; this is the neutral carriage for it (hands slightly forward)
  walkArms: {l: [-22, 160], r: [22, 160], hl: 'fist', hr: 'fist'},
};

// ───────────────────────── small maths ─────────────────────────
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpP = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];

/** SNAP spring (owner 2026-12-07, Rick's-Clips pacing): mass 0.6, stiffness 180, damping 14 → ω0 = 17.3 rad/s, ζ = 0.67:
    reaches the new pose in ≈ 0.12 s, overshoots ≈ 6 %, settles by ≈ 0.35 s. Closed-form step response (deterministic per frame). */
export const SNAP = {mass: 0.6, stiffness: 180, damping: 14};
export function snapK(dt: number, c = SNAP): number {
  if (dt <= 0) return 0;
  const w0 = Math.sqrt(c.stiffness / c.mass), z = c.damping / (2 * Math.sqrt(c.stiffness * c.mass));
  if (z >= 1) return 1 - Math.exp(-w0 * dt) * (1 + w0 * dt);
  const wd = w0 * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w0 * dt) * (Math.cos(wd * dt) + (z * w0 / wd) * Math.sin(wd * dt));
}
/** Blend a keyed timeline [[t, value], …] with smooth transitions of `dur` seconds (or the SNAP spring). Returns [from, to, k]. */
function keyed<T>(keys: [number, T][] | undefined, t: number, dur: number, fallback: T, snap = false): [T, T, number] {
  if (!keys || !keys.length) return [fallback, fallback, 1];
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  if (keys[0][0] > t) return [keys[0][1], keys[0][1], 1];
  const prev = i > 0 ? keys[i - 1][1] : keys[i][1];
  const k = snap ? snapK(t - keys[i][0]) : ease((t - keys[i][0]) / dur);
  return [prev, keys[i][1], k];
}

/** 2-bone IK. side = +1 for the screen-right arm. Elbow bends outward and down (never up into a chicken wing). */
export function ik(S: Pt, T: Pt, a: number, b: number, side: number): {E: Pt; T: Pt} {
  let dx = T[0] - S[0], dy = T[1] - S[1];
  let d = Math.hypot(dx, dy);
  const maxD = (a + b) * 0.995, minD = Math.abs(a - b) + 4;
  if (d > maxD) { dx *= maxD / d; dy *= maxD / d; d = maxD; }
  if (d < minD) { dx *= minD / Math.max(d, 1e-3); dy *= minD / Math.max(d, 1e-3); d = minD; }
  const th = Math.atan2(dy, dx);
  const al = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
  const c1: Pt = [S[0] + a * Math.cos(th + al), S[1] + a * Math.sin(th + al)];
  const c2: Pt = [S[0] + a * Math.cos(th - al), S[1] + a * Math.sin(th - al)];
  const score = (E: Pt) => (E[0] - S[0]) * side * 0.7 + (E[1] - S[1]);
  return {E: score(c1) >= score(c2) ? c1 : c2, T: [S[0] + dx, S[1] + dy]};
}

// ───────────────────────── mittens ─────────────────────────
/** Mitten hand at the wrist W pointing along `ang` (radians). `up` = which side the thumb is on (±1). */
export const Mitten: React.FC<{W: Pt; ang: number; shape: HandShape; s?: number; up?: number; color?: string}> = ({W, ang, shape, s = 1, up = -1, color = LIMB}) => {
  const deg = (ang * 180) / Math.PI;
  const flipY = Math.cos(ang) < 0 ? -1 : 1; // keep the thumb on the upper side whichever way the hand points
  const u = up * flipY;
  const sw = 3.2;
  const edge = shade(color, 0.28);
  return (
    <g transform={`translate(${W[0]} ${W[1]}) rotate(${deg}) scale(${s} ${s * u * -1})`}>
      {shape === 'open' && (
        <>
          <ellipse cx={8} cy={12} rx={7} ry={11} transform="rotate(-38 8 12)" fill={color} />
          <rect x={-2} y={-13} width={36} height={26} rx={13} fill={color} />
          <path d="M 14 -4 L 30 -4 M 14 4 L 30 4" stroke={edge} strokeWidth={sw * 0.8} strokeLinecap="round" opacity={0.7} />
        </>
      )}
      {(shape === 'fist' || shape === 'hold') && (
        <>
          <rect x={-3} y={-13} width={29} height={26} rx={12} fill={color} />
          <ellipse cx={14} cy={11} rx={8} ry={6} fill={color} stroke={edge} strokeWidth={sw * 0.7} />
        </>
      )}
      {shape === 'point' && (
        <>
          <rect x={-3} y={-13} width={26} height={26} rx={12} fill={color} />
          <rect x={14} y={-12} width={30} height={11} rx={5.5} fill={color} />
          <ellipse cx={12} cy={11} rx={7.5} ry={5.5} fill={color} stroke={edge} strokeWidth={sw * 0.7} />
        </>
      )}
      {shape === 'thumb' && (
        <>
          <rect x={-3} y={-13} width={28} height={26} rx={12} fill={color} />
          <rect x={4} y={-40} width={12} height={32} rx={6} fill={color} />
          <path d="M 10 -10 L 24 -10" stroke={edge} strokeWidth={sw * 0.8} strokeLinecap="round" opacity={0.7} />
        </>
      )}
    </g>
  );
};

// ───────────────────────── mouth ─────────────────────────
const MOUTH_IN = '#45182A', TONGUE = '#E36F7E', TEETH = '#FFFDF6';
function openMouth(w: number, h: number, smile: number, opts: {teeth?: boolean; tongue?: boolean; topTeethOnly?: boolean; id: string}) {
  const full = `M ${-w} 0 Q 0 ${-smile * 5 - h * 0.15} ${w} 0 Q ${w * 1.02} ${h} 0 ${h * 1.05 + smile * 4} Q ${-w * 1.02} ${h} ${-w} 0 Z`;
  return (
    <g>
      <defs>
        <clipPath id={opts.id}>
          <path d={full} />
        </clipPath>
      </defs>
      <path d={full} fill={MOUTH_IN} />
      <g clipPath={`url(#${opts.id})`}>
        {opts.teeth && <rect x={-w} y={-h} width={w * 2} height={h * 0.32 + h * 0.15 + 4} fill={TEETH} />}
        {opts.tongue && <ellipse cx={0} cy={h * 1.02} rx={w * 0.62} ry={h * 0.42} fill={TONGUE} />}
      </g>
      <path d={full} fill="none" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    </g>
  );
}

function Mouth({kind, smile, viseme, id}: {kind: MouthKind; smile: number; viseme: Viseme; id: string}) {
  const sm = smile;
  if (viseme !== 'X') {
    switch (viseme) {
      case 'A': return <path d={`M -13 0 Q 0 ${sm * 4} 13 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
      case 'B': return openMouth(17, 7, sm * 0.6, {teeth: true, id});
      case 'C': return openMouth(17, 14, sm * 0.5, {teeth: true, tongue: true, id});
      case 'D': return openMouth(19, 23, sm * 0.4, {teeth: true, tongue: true, id});
      case 'E': return (<g><ellipse cx={0} cy={9} rx={10} ry={13} fill={MOUTH_IN} stroke={INK} strokeWidth={4} /><ellipse cx={0} cy={16} rx={6} ry={4} fill={TONGUE} /></g>);
      case 'F': return <ellipse cx={0} cy={5} rx={6.5} ry={7.5} fill={MOUTH_IN} stroke={INK} strokeWidth={4} />;
      case 'G': return openMouth(15, 8, sm * 0.5, {teeth: true, id});
      case 'H': return openMouth(16, 16, sm * 0.5, {teeth: true, tongue: true, id});
    }
  }
  switch (kind) {
    case 'line':
    case 'smile':
      return (
        <g>
          <path d={`M -18 ${-sm * 3} Q 0 ${sm * 13} 18 ${-sm * 3}`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />
          {kind === 'smile' && sm > 0.5 && <path d={`M -21 ${-sm * 6} Q -18 ${-sm * 3} -16 ${-sm * 1}  M 21 ${-sm * 6} Q 18 ${-sm * 3} 16 ${-sm * 1}`} stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />}
        </g>
      );
    case 'small':
      return <path d={`M -9 0 Q 0 ${sm * 6} 9 0`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
    case 'grin':
      return openMouth(23, 20, 1, {teeth: true, tongue: true, id});
    case 'o':
      return (<g><ellipse cx={0} cy={8} rx={9} ry={12} fill={MOUTH_IN} stroke={INK} strokeWidth={4} /></g>);
    case 'open':
      return openMouth(15, 15, -1.2, {tongue: true, id});
    case 'teeth':
      return (
        <g>
          <rect x={-20} y={-2} width={40} height={17} rx={7} fill={TEETH} stroke={INK} strokeWidth={4} />
          <path d="M -18 6.5 L 18 6.5 M -7 -1 L -7 14 M 7 -1 L 7 14" stroke={INK} strokeWidth={2.2} />
        </g>
      );
    case 'wobble':
      return <path d="M -17 4 Q -11 -3 -5 3 Q 0 8 5 3 Q 11 -3 17 4" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />;
    case 'smirk':
      return <path d={`M -14 4 Q 4 ${8} 19 -6`} stroke={INK} strokeWidth={5} fill="none" strokeLinecap="round" />;
  }
}

// ───────────────────────── hair & hats (head space, R = 100) ─────────────────────────
function HairBack({style, color}: {style: HairStyle; color: string}) {
  const st = {fill: color, stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const};
  switch (style) {
    case 'bob':
      return <path d="M -104 -10 Q -112 -112 0 -114 Q 112 -112 104 -10 L 108 52 Q 90 68 70 58 L -70 58 Q -90 68 -108 52 Z" {...st} />;
    case 'long':
      return <path d="M -104 -10 Q -112 -112 0 -114 Q 112 -112 104 -10 L 112 120 Q 80 140 50 120 L -50 120 Q -80 140 -112 120 Z" {...st} />;
    case 'puff':
      return (
        <g>
          <path d="M -62 -86 C -104 -118 -86 -186 -34 -182 C -18 -212 30 -210 42 -180 C 94 -184 104 -118 62 -86 Z" {...st} />
        </g>
      );
    case 'bun':
      return <circle cx={0} cy={-118} r={34} {...st} />;
    case 'curly':
      return (
        <path d="M -100 10 C -130 -20 -118 -70 -96 -84 C -100 -130 -50 -140 -30 -118 C -18 -146 26 -146 34 -118 C 60 -140 106 -122 96 -82 C 122 -66 128 -20 100 10 Z" {...st} />
      );
    default:
      return null;
  }
}

function HairFront({style, color, accent}: {style: HairStyle; color: string; accent?: string}) {
  const st = {fill: color, stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const};
  const hi = shade(color, 0.28);
  switch (style) {
    case 'tufts':
      return (
        <g>
          <path d="M -96 -30 C -120 -44 -116 -70 -100 -72 C -104 -92 -80 -98 -72 -84 C -66 -98 -46 -92 -52 -76 C -60 -58 -78 -44 -84 -24 Z" {...st} />
          <path d="M 96 -30 C 120 -44 116 -70 100 -72 C 104 -92 80 -98 72 -84 C 66 -98 46 -92 52 -76 C 60 -58 78 -44 84 -24 Z" {...st} />
          <path d="M -10 -99 Q -4 -112 6 -104" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'puff':
      return (
        <g>
          <path d="M -88 -46 Q -92 -102 -26 -106 Q 40 -110 90 -60 Q 92 -40 84 -36 Q 46 -76 0 -70 Q -50 -66 -88 -46 Z" {...st} />
          <path d="M -56 -104 Q 0 -88 56 -104 L 52 -90 Q 0 -76 -52 -90 Z" fill={accent ?? '#E2558A'} stroke={INK} strokeWidth={4} />
          <path d="M -40 -84 Q 0 -96 40 -84" stroke={hi} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case 'bob':
      return (
        <g>
          <path d="M -98 -14 Q -104 -104 -10 -106 Q 92 -108 98 -14 Q 70 -60 30 -66 Q 10 -40 -30 -48 Q -70 -54 -98 -14 Z" {...st} />
          <path d="M -60 -84 Q -20 -96 20 -88" stroke={hi} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} />
        </g>
      );
    case 'long':
      return (
        <g>
          <path d="M -98 -10 Q -104 -104 -4 -106 Q 98 -106 98 -10 Q 86 -64 8 -72 Q -76 -66 -98 -10 Z" {...st} />
          <path d="M -54 -88 Q -14 -98 26 -92" stroke={hi} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.55} />
        </g>
      );
    case 'short':
      return (
        <g>
          <path d="M -97 -22 Q -104 -106 0 -108 Q 104 -106 97 -22 Q 92 -56 70 -66 Q 30 -56 -8 -70 Q -60 -62 -88 -48 Q -94 -36 -97 -22 Z" {...st} />
          <path d="M -50 -90 Q -10 -100 30 -94" stroke={hi} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.5} />
        </g>
      );
    case 'spiky':
      return (
        <g>
          <path d="M -96 -30 L -112 -76 L -80 -78 L -86 -120 L -46 -100 L -32 -140 L -4 -108 L 20 -146 L 34 -104 L 70 -126 L 70 -88 L 108 -86 L 94 -40 Q 70 -70 30 -66 Q -40 -76 -96 -30 Z" {...st} />
        </g>
      );
    case 'combover':
      return (
        <g>
          <path d="M -98 -24 Q -100 -90 -40 -104 Q 40 -114 92 -70 Q 96 -50 96 -30 Q 70 -78 -10 -84 Q -66 -82 -98 -24 Z" {...st} />
          <path d="M -60 -92 Q 0 -104 60 -86 M -50 -84 Q 0 -96 56 -78" stroke={hi} strokeWidth={3.5} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case 'bun':
      return <path d="M -96 -26 Q -100 -104 0 -106 Q 100 -104 96 -26 Q 70 -70 0 -72 Q -70 -70 -96 -26 Z" {...st} />;
    case 'curly':
      return (
        <path d="M -98 -20 C -110 -50 -96 -76 -76 -78 C -76 -100 -46 -110 -30 -94 C -20 -112 14 -114 24 -96 C 42 -110 76 -100 76 -78 C 98 -76 110 -48 98 -20 C 90 -46 70 -56 50 -50 C 30 -62 -10 -64 -30 -52 C -50 -60 -80 -50 -98 -20 Z" {...st} />
      );
    default:
      return null;
  }
}

function Hat({style, color, accent}: {style: HatStyle; color: string; accent?: string}) {
  const st = {fill: color, stroke: INK, strokeWidth: 5, strokeLinejoin: 'round' as const};
  const dk = shade(color, -0.25), hi = shade(color, 0.25);
  switch (style) {
    case 'cap':
      return (
        <g>
          <path d="M -94 -40 Q -98 -118 0 -120 Q 98 -118 94 -40 Z" {...st} />
          <path d="M -94 -40 Q 0 -54 94 -40 Q 120 -36 138 -24 Q 100 -10 60 -22 Q 0 -32 -94 -40 Z" fill={accent ?? dk} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={0} cy={-118} r={8} fill={dk} stroke={INK} strokeWidth={4} />
          <path d="M -50 -100 Q -10 -112 30 -106" stroke={hi} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />
        </g>
      );
    case 'beanie':
      return (
        <g>
          <circle cx={0} cy={-142} r={18} fill={accent ?? hi} stroke={INK} strokeWidth={4.5} />
          <path d="M -96 -44 Q -100 -132 0 -132 Q 100 -132 96 -44 Z" {...st} />
          <rect x={-104} y={-64} width={208} height={30} rx={14} fill={dk} stroke={INK} strokeWidth={5} />
          {[-80, -56, -32, -8, 16, 40, 64, 88].map((x) => <path key={x} d={`M ${x} -60 L ${x} -38`} stroke={shade(color, -0.45)} strokeWidth={3} opacity={0.6} />)}
        </g>
      );
    case 'tricorn':
      return (
        <g>
          <path d="M -142 -58 Q -80 -84 0 -86 Q 80 -84 142 -58 Q 120 -130 60 -122 Q 0 -160 -60 -122 Q -120 -130 -142 -58 Z" {...st} />
          <path d="M -142 -58 Q -80 -84 0 -86 Q 80 -84 142 -58" stroke={accent ?? '#D9A93B'} strokeWidth={7} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'bowler':
      return (
        <g>
          <ellipse cx={0} cy={-66} rx={128} ry={22} {...st} />
          <path d="M -80 -70 Q -86 -160 0 -160 Q 86 -160 80 -70 Z" {...st} />
          <path d="M -80 -84 Q 0 -94 80 -84 L 80 -70 Q 0 -80 -80 -70 Z" fill={accent ?? dk} stroke={INK} strokeWidth={4} />
        </g>
      );
    case 'chef':
      return (
        <g>
          <path d="M -70 -70 C -130 -90 -110 -190 -50 -170 C -40 -220 40 -220 50 -170 C 110 -190 130 -90 70 -70 Z" fill="#FFFFFF" stroke={INK} strokeWidth={5} />
          <rect x={-76} y={-86} width={152} height={36} rx={8} fill="#F3F0EA" stroke={INK} strokeWidth={5} />
        </g>
      );
    case 'crown':
      return (
        <g>
          <path d="M -70 -84 L -84 -160 L -40 -118 L 0 -172 L 40 -118 L 84 -160 L 70 -84 Z" fill={color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <circle cx={0} cy={-104} r={9} fill={accent ?? '#D2384B'} stroke={INK} strokeWidth={3.5} />
        </g>
      );
    case 'fedora':
      return (
        <g>
          <path d="M -132 -58 Q -70 -80 0 -80 Q 70 -80 132 -58 Q 112 -44 70 -52 Q 0 -60 -70 -52 Q -112 -44 -132 -58 Z" {...st} />
          <path d="M -78 -64 Q -86 -150 -36 -156 Q 0 -138 36 -156 Q 86 -150 78 -64 Q 0 -74 -78 -64 Z" {...st} />
          <path d="M -79 -78 Q 0 -90 79 -78 L 78 -64 Q 0 -74 -78 -64 Z" fill={accent ?? dk} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -36 -150 Q 0 -128 36 -150" stroke={dk} strokeWidth={5} fill="none" strokeLinecap="round" />
          <path d="M -56 -128 Q -52 -108 -48 -94" stroke={hi} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5} />
        </g>
      );
    case 'garrison':
      return (
        <g transform="rotate(-6)">
          <path d="M -88 -66 Q -84 -120 -20 -128 L 70 -122 Q 96 -112 92 -66 Q 0 -80 -88 -66 Z" {...st} />
          <path d="M -86 -70 Q 0 -84 90 -70" stroke={dk} strokeWidth={6} fill="none" />
          <path d="M -20 -126 Q 20 -106 70 -120" stroke={dk} strokeWidth={4} fill="none" strokeLinecap="round" />
          {accent && <circle cx={-56} cy={-86} r={7} fill={accent} stroke={INK} strokeWidth={3} />}
        </g>
      );
    case 'headset':
      // thin steel band over the crown, padded cups OVER the ears (ears at ±99, y 0…20), a boom mic from the left cup to the
      // corner of the mouth (mouth ≈ y 40), coiled cord dropping from the right cup
      return (
        <g>
          <path d="M -104 -6 Q -112 -118 0 -124 Q 112 -118 104 -6" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
          <path d="M -104 -6 Q -112 -118 0 -124 Q 112 -118 104 -6" fill="none" stroke={color} strokeWidth={6} strokeLinecap="round" />
          <path d="M -60 -112 Q 0 -126 60 -112" fill="none" stroke={hi} strokeWidth={3} strokeLinecap="round" opacity={0.7} />
          {[-1, 1].map((sg) => (
            <g key={sg}>
              <rect x={sg > 0 ? 94 : -120} y={-22} width={26} height={60} rx={12} fill={dk} stroke={INK} strokeWidth={5} />
              <rect x={sg > 0 ? 92 : -104} y={-14} width={12} height={44} rx={5} fill={accent ?? '#6B7380'} stroke={INK} strokeWidth={3} />
            </g>
          ))}
          <path d="M -110 26 Q -104 64 -46 58" fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" />
          <path d="M -110 26 Q -104 64 -46 58" fill="none" stroke={dk} strokeWidth={3.5} strokeLinecap="round" />
          <ellipse cx={-40} cy={57} rx={11} ry={8} fill="#1A1C22" stroke={INK} strokeWidth={3} />
        </g>
      );
    case 'officer':
      return (
        <g>
          <path d="M -100 -96 Q -110 -150 0 -152 Q 110 -150 100 -96 Q 0 -110 -100 -96 Z" fill={accent ?? '#F7F5EE'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <rect x={-86} y={-100} width={172} height={36} rx={10} fill={color} stroke={INK} strokeWidth={5} />
          <path d="M -88 -66 Q 0 -54 88 -66 Q 70 -36 0 -38 Q -70 -36 -88 -66 Z" fill="#1A1A22" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -12 -94 L 0 -82 L 12 -94 L 6 -72 L -6 -72 Z" fill="#E3B33C" stroke={INK} strokeWidth={2.5} strokeLinejoin="round" />
        </g>
      );
    case 'surgical':
      return (
        <g>
          <path d="M -100 -46 Q -108 -142 0 -146 Q 108 -142 100 -46 Q 50 -60 0 -60 Q -50 -60 -100 -46 Z" {...st} />
          <path d="M -98 -50 Q 0 -70 98 -50" stroke={dk} strokeWidth={5} fill="none" />
          <path d="M -40 -136 Q -20 -96 -30 -64 M 30 -138 Q 40 -100 28 -64" stroke={dk} strokeWidth={3.5} fill="none" opacity={0.55} />
          <path d="M -70 -118 Q -62 -98 -60 -80" stroke={hi} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.5} />
        </g>
      );
    case 'hardhat':
      return (
        <g>
          <path d="M -92 -54 Q -96 -138 0 -138 Q 96 -138 92 -54 Z" {...st} />
          <rect x={-116} y={-62} width={232} height={18} rx={9} fill={color} stroke={INK} strokeWidth={5} />
          <path d="M -10 -136 L -10 -62 M 10 -136 L 10 -62" stroke={dk} strokeWidth={5} />
        </g>
      );
    case 'bandana':
      return (
        <g>
          <path d="M -98 -40 Q -100 -116 0 -116 Q 100 -116 98 -40 Q 0 -60 -98 -40 Z" {...st} />
          <path d="M 92 -50 Q 128 -40 138 -6 Q 116 -14 104 -28 Q 112 4 96 24 Q 92 -10 86 -38 Z" {...st} />
          {[-60, -20, 20, 60].map((x) => <circle key={x} cx={x} cy={-84 + Math.abs(x) * 0.15} r={6} fill={accent ?? '#FFFFFF'} />)}
        </g>
      );
    case 'kepi':
      return (
        <g>
          <path d="M -86 -66 L -94 -150 Q -90 -176 -40 -178 L 52 -172 Q 92 -166 90 -140 L 86 -66 Z" {...st} />
          <path d="M -90 -150 Q -4 -160 90 -140" stroke={dk} strokeWidth={4} fill="none" opacity={0.6} />
          <rect x={-90} y={-100} width={180} height={36} rx={8} fill={dk} stroke={INK} strokeWidth={5} />
          <path d="M -86 -66 Q 0 -54 86 -66 Q 64 -40 0 -42 Q -64 -40 -86 -66 Z" fill="#17141C" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          {accent && <path d="M -22 -122 q 10 -14 22 -2 q 12 12 24 -2 M -10 -112 l 20 0" stroke={accent} strokeWidth={5} fill="none" strokeLinecap="round" />}
          <path d="M -70 -150 Q -66 -124 -66 -104" stroke={hi} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.45} />
        </g>
      );
    case 'tophat':
      return (
        <g>
          <path d="M -124 -60 Q -120 -80 -84 -78 L 84 -78 Q 120 -80 124 -60 Q 100 -66 0 -66 Q -100 -66 -124 -60 Z" {...st} />
          <path d="M -76 -76 L -82 -232 Q 0 -244 82 -232 L 76 -76 Q 0 -86 -76 -76 Z" {...st} />
          <ellipse cx={0} cy={-234} rx={82} ry={13} fill={hi} stroke={INK} strokeWidth={5} />
          <path d="M -78 -104 Q 0 -114 78 -104 L 77 -82 Q 0 -92 -77 -82 Z" fill={accent ?? dk} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -50 -210 Q -52 -160 -50 -116" stroke={hi} strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.35} />
        </g>
      );
    case 'slouch':
      return (
        <g>
          <path d="M -150 -46 Q -146 -78 -80 -84 Q 0 -92 80 -84 Q 146 -78 154 -40 Q 128 -30 96 -48 Q 0 -66 -96 -48 Q -130 -28 -150 -46 Z" {...st} />
          <path d="M -80 -76 Q -92 -150 -20 -150 Q 0 -140 22 -150 Q 92 -150 80 -76 Q 0 -86 -80 -76 Z" {...st} />
          <path d="M -81 -92 Q 0 -102 81 -92 L 80 -76 Q 0 -86 -80 -76 Z" fill={accent ?? dk} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -20 -148 Q 0 -128 22 -148" stroke={dk} strokeWidth={4} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'pickelhaube':
      return (
        <g>
          <path d="M -6 -150 L 0 -214 L 6 -150 Z" fill="#D9B24A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <rect x={-18} y={-160} width={36} height={18} rx={5} fill="#D9B24A" stroke={INK} strokeWidth={4} />
          <path d="M -92 -60 Q -100 -152 0 -152 Q 100 -152 92 -60 Z" {...st} />
          <path d="M -26 -128 Q 0 -140 26 -128 L 22 -86 Q 0 -74 -22 -86 Z" fill="#D9B24A" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <path d="M -12 -112 L 0 -100 L 12 -112" stroke={INK} strokeWidth={3} fill="none" />
          <path d="M -96 -62 Q 0 -48 96 -62 Q 76 -40 0 -42 Q -76 -40 -96 -62 Z" fill={dk} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -60 -132 Q -70 -110 -70 -82" stroke={hi} strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.45} />
        </g>
      );
    case 'shako':
      return (
        <g>
          <path d="M -84 -66 L -92 -176 Q 0 -190 92 -176 L 84 -66 Z" {...st} />
          <ellipse cx={0} cy={-178} rx={92} ry={12} fill={hi} stroke={INK} strokeWidth={4.5} />
          <circle cx={0} cy={-196} r={13} fill={accent ?? '#F2EEE4'} stroke={INK} strokeWidth={4} />
          <path d="M -86 -96 Q 0 -106 86 -96 L 85 -74 Q 0 -84 -85 -74 Z" fill={dk} stroke={INK} strokeWidth={4} />
          <path d="M 0 -150 L 14 -128 L 0 -106 L -14 -128 Z" fill="#D9B24A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d="M -86 -66 Q 0 -54 86 -66 Q 64 -42 0 -44 Q -64 -42 -86 -66 Z" fill="#17141C" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      );
    default:
      return null;
  }
}

// ───────────────────────── torso clothing ─────────────────────────
function TorsoClothes({top, bottom, tw, bw, topY, botY, clipId, skirt, tie, necklace, epaulettes, nameTag}: {top: Look['top']; bottom: string; tw: number; bw: number; topY: number; botY: number; clipId: string; skirt?: boolean; tie?: string; necklace?: string; epaulettes?: Look['epaulettes']; nameTag?: boolean}) {
  const H = botY - topY;
  const c = top.color, c2 = top.color2 ?? '#F4EEDF', acc = top.accent ?? '#D9A93B';
  const dk = shade(c, -0.22);
  const band = botY - H * 0.24;
  const midX = 0;
  return (
    <g clipPath={`url(#${clipId})`}>
      {/* trousers band */}
      <rect x={-bw} y={band} width={bw * 2} height={H} fill={bottom} />
      <path d={`M ${-bw} ${band} L ${bw} ${band}`} stroke={shade(bottom, -0.35)} strokeWidth={5} />
      {epaulettes && [-1, 1].map((sg) => (
        <g key={'ep' + sg} transform={`translate(${sg * tw * 0.36} ${topY + 6}) rotate(${sg * 12})`}>
          <rect x={-17} y={-8} width={34} height={20} rx={3} fill={epaulettes.base ?? '#1C2340'} stroke={INK} strokeWidth={2.6} />
          {Array.from({length: epaulettes.n}, (_, i) => <rect key={i} x={-15} y={-6 + i * (16 / epaulettes.n)} width={30} height={Math.max(2, 16 / epaulettes.n - 1.6)} fill={epaulettes.color ?? '#E2B33C'} />)}
        </g>
      ))}
      {nameTag && <rect x={-tw * 0.34} y={topY + 40} width={30} height={12} rx={2} fill="#E9E4D6" stroke={INK} strokeWidth={2} />}
      {/* soft form shade on the right side */}
      {top.style === 'cardigan' && (
        <g>
          <rect x={-22} y={topY - 10} width={44} height={band - topY + 10} fill={c2} />
          <path d={`M -22 ${topY - 10} L -22 ${band} M 22 ${topY - 10} L 22 ${band}`} stroke={INK} strokeWidth={3.5} />
          {[0.3, 0.52, 0.74].map((k) => <circle key={k} cx={-29} cy={topY + (band - topY) * k} r={5} fill={acc} stroke={INK} strokeWidth={2.5} />)}
          <rect x={-tw * 0.42} y={topY + (band - topY) * 0.58} width={tw * 0.2} height={(band - topY) * 0.26} rx={4} fill="none" stroke={dk} strokeWidth={3.5} />
          <rect x={tw * 0.22} y={topY + (band - topY) * 0.58} width={tw * 0.2} height={(band - topY) * 0.26} rx={4} fill="none" stroke={dk} strokeWidth={3.5} />
        </g>
      )}
      {top.style === 'polo' && (
        <g>
          <path d={`M -26 ${topY - 4} L -4 ${topY + 26} L -16 ${topY + 30} L -36 ${topY + 8} Z M 26 ${topY - 4} L 4 ${topY + 26} L 16 ${topY + 30} L 36 ${topY + 8} Z`} fill={shade(c, 0.18)} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M 0 ${topY + 26} L 0 ${topY + 64}`} stroke={dk} strokeWidth={3.5} />
          <circle cx={0} cy={topY + 40} r={3.5} fill={INK} />
          <circle cx={0} cy={topY + 54} r={3.5} fill={INK} />
          <rect x={tw * 0.12} y={topY + 46} width={30} height={16} rx={3} fill={acc} stroke={INK} strokeWidth={3} />
        </g>
      )}
      {top.style === 'hoodie' && (
        <g>
          <path d={`M -34 ${topY + 4} Q 0 ${topY + 40} 34 ${topY + 4}`} fill="none" stroke={dk} strokeWidth={5} />
          <path d={`M -12 ${topY + 22} L -14 ${topY + 66} M 12 ${topY + 22} L 14 ${topY + 66}`} stroke={c2} strokeWidth={4} strokeLinecap="round" />
          <path d={`M ${-tw * 0.32} ${band - 4} L ${-tw * 0.24} ${band - (band - topY) * 0.36} L ${tw * 0.24} ${band - (band - topY) * 0.36} L ${tw * 0.32} ${band - 4}`} fill={dk} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        </g>
      )}
      {top.style === 'shirt' && (
        <g>
          {/* pointed collar, button placket, two breast pockets with flaps */}
          <path d={`M -30 ${topY - 6} L -6 ${topY + 20} L -26 ${topY + 26} L -40 ${topY + 2} Z M 30 ${topY - 6} L 6 ${topY + 20} L 26 ${topY + 26} L 40 ${topY + 2} Z`} fill={shade(c, 0.12)} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          <path d={`M 0 ${topY + 18} L 0 ${band}`} stroke={dk} strokeWidth={3} />
          {[-1, 1].map((sg) => <path key={sg} d={`M ${sg * tw * 0.14} ${topY + 52} h ${sg * tw * 0.2} v 26 h ${-sg * tw * 0.2} Z M ${sg * tw * 0.14} ${topY + 52} h ${sg * tw * 0.2} l ${-sg * tw * 0.02} 10 h ${-sg * tw * 0.16} Z`} fill="none" stroke={dk} strokeWidth={2.6} strokeLinejoin="round" />)}
          {tie && <path d={`M -7 ${topY + 14} L 7 ${topY + 14} L 10 ${topY + 58} L 0 ${topY + 70} L -10 ${topY + 58} Z`} fill={tie} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
          {tie && <path d={`M -8 ${topY + 6} L 8 ${topY + 6} L 6 ${topY + 16} L -6 ${topY + 16} Z`} fill={tie} stroke={INK} strokeWidth={2.6} />}
        </g>
      )}
      {top.style === 'overalls' && (
        <g>
          <rect x={-tw * 0.28} y={topY + 30} width={tw * 0.56} height={band - topY} fill={shade(c, -0.06)} stroke={INK} strokeWidth={3} />
          <rect x={-tw * 0.16} y={topY + 44} width={tw * 0.32} height={34} rx={4} fill="none" stroke={dk} strokeWidth={3} />
          {[-1, 1].map((sg) => <circle key={sg} cx={sg * tw * 0.22} cy={topY + 36} r={5} fill={acc} stroke={INK} strokeWidth={2.2} />)}
        </g>
      )}
      {(top.style === 'suit' || top.style === 'coat' || top.style === 'vest') && (
        <g>
          <path d={`M -30 ${topY - 6} L 0 ${topY + 58} L 30 ${topY - 6} Z`} fill={c2} />
          {tie && top.style !== 'vest' && <path d={`M -7 ${topY + 6} L 7 ${topY + 6} L 10 ${topY + 48} L 0 ${topY + 60} L -10 ${topY + 48} Z`} fill={tie} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
          {tie && top.style === 'vest' && <path d={`M -20 ${topY + 2} L -20 ${topY + 22} L 0 ${topY + 12} L 20 ${topY + 22} L 20 ${topY + 2} L 0 ${topY + 12} Z`} fill={tie} stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
          <path d={`M -30 ${topY - 6} L -6 ${topY + 70} L -${tw * 0.36} ${topY + 34} Z M 30 ${topY - 6} L 6 ${topY + 70} L ${tw * 0.36} ${topY + 34} Z`} fill={top.style === 'vest' ? c : shade(c, -0.1)} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          {top.style === 'coat' && [0.42, 0.6, 0.78].map((k) => (
            <g key={k}>
              <circle cx={-18} cy={topY + (band - topY) * k} r={5.5} fill={acc} stroke={INK} strokeWidth={2.5} />
              <circle cx={18} cy={topY + (band - topY) * k} r={5.5} fill={acc} stroke={INK} strokeWidth={2.5} />
            </g>
          ))}
          {top.style !== 'coat' && [0.62, 0.8].map((k) => <circle key={k} cx={-4} cy={topY + (band - topY) * k} r={4} fill={top.style === 'vest' ? shade(c, 0.35) : INK} />)}
          {top.style === 'coat' && <path d={`M ${-bw} ${band - 6} L ${bw} ${band - 6}`} stroke={acc} strokeWidth={6} />}
        </g>
      )}
      {top.style === 'apron' && (
        <g>
          <path d={`M -34 ${topY + 20} L 34 ${topY + 20} L 40 ${botY + 10} L -40 ${botY + 10} Z`} fill={c2} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          <path d={`M -34 ${topY + 22} L -${tw * 0.4} ${topY - 6} M 34 ${topY + 22} L ${tw * 0.4} ${topY - 6}`} stroke={c2} strokeWidth={6} />
          <rect x={-18} y={topY + (band - topY) * 0.55} width={36} height={24} rx={4} fill="none" stroke={shade(c2, -0.2)} strokeWidth={3} />
        </g>
      )}
      {top.style === 'stripes' && (
        <g>
          {[0.18, 0.38, 0.58, 0.78].map((k) => <rect key={k} x={-bw} y={topY + (band - topY) * k} width={bw * 2} height={(band - topY) * 0.1} fill={c2} />)}
        </g>
      )}
      {top.style === 'tee' && <path d={`M -28 ${topY - 2} Q 0 ${topY + 22} 28 ${topY - 2}`} fill="none" stroke={dk} strokeWidth={4.5} />}
      {top.style === 'dress' && (
        <g>
          <path d={`M -30 ${topY - 2} Q 0 ${topY + 26} 30 ${topY - 2}`} fill="none" stroke={dk} strokeWidth={4.5} />
          <path d={`M ${-bw} ${band - 10} Q 0 ${band} ${bw} ${band - 10}`} stroke={dk} strokeWidth={4} fill="none" />
        </g>
      )}
      {necklace && <path d={`M -30 ${topY + 2} Q 0 ${topY + 30} 30 ${topY + 2}`} fill="none" stroke={necklace} strokeWidth={5} strokeDasharray="0.1 9" strokeLinecap="round" />}
      {/* form shading: light from upper-left */}
      <ellipse cx={tw * 0.55} cy={(topY + botY) / 2} rx={tw * 0.32} ry={H * 0.75} fill="#1A1020" opacity={0.13} />
      <ellipse cx={-tw * 0.35} cy={topY + H * 0.2} rx={tw * 0.18} ry={H * 0.25} fill="#FFFFFF" opacity={0.08} />
      {skirt && null}
    </g>
  );
}

/** px per second the character must move for a walk with no foot-skating: the planted foot slides back at 4·stride·walk */
export const noSkateSpeed = (walk: number, stride: number, scale: number) => 4 * stride * walk * scale;

/** Static body metrics (standing, no breathing) — for framing close-ups and placing props. Units at scale 1. */
export function stickMetrics(L: Look) {
  const ht = L.height ?? 1, kid = ht < 0.9;
  const legL = (kid ? 132 : 176) * (kid ? 1 : ht);
  const TH = kid ? 150 : 196 * Math.min(1.1, ht);
  const R = (kid ? 104 : 110) * (L.headSize ?? 1);
  const topY = -legL + 14 - TH;
  return {headY: topY - R * 0.72, R, chestY: topY + 80, hipY: -legL, top: topY - R * 1.72};
}

// ───────────────────────── the character ─────────────────────────
export type StickProps = {
  look: Look;
  x: number; y: number; scale?: number;
  t: number; seed?: number;
  expression?: Expr; expressions?: [number, Expr][];
  pose?: keyof typeof POSES; poses?: [number, keyof typeof POSES][];
  hands?: {l?: Pt; r?: Pt}; handShape?: {l?: HandShape; r?: HandShape};
  hold?: {l?: React.ReactNode; r?: React.ReactNode};
  /** GRIP a held handle in the fist (magnifier, torch, bat…): the held node is drawn in a frame centred in the fist whose
   *  −y axis runs ALONG THE HANDLE, perpendicular to the forearm and on the upward side; the number = extra wrist tilt in
   *  degrees (+ = tip leans clockwise). Draw the prop with the grip point at (0, 0) and its business end toward −y. */
  holdGrip?: {l?: number; r?: number};
  viseme?: Viseme;
  lookX?: number; lookY?: number; turn?: number; tilt?: number;
  flip?: boolean;
  sit?: number; // seat height in units (0 = standing)
  walk?: number; // walk phase speed (cycles per second); 0 = stand
  eyesClosed?: boolean;
  light?: {color: string; amount: number}; // scene light tint (multiply-ish)
  shadow?: boolean;
  id?: string;
  bounce?: number; // squash/stretch impulse 0..1 (comedy beats)
  layer?: 'all' | 'body' | 'arms'; // draw body and arms in separate passes (a table/desk top can go between them)
  noLegs?: boolean; // skip the rig's legs (the scene draws its own, e.g. knees forward in an angled 3D chair)
  armSides?: ('l' | 'r')[]; // with layer 'arms': draw only these arms (e.g. one arm behind a held book, the other in front)
  handOff?: ('l' | 'r')[]; // skip these mittens (the scene draws its own grip, e.g. fingers wrapping a book edge)
  elbows?: {l?: Pt; r?: Pt};
  stride?: number; // walking foot swing in units (default 10 = shuffle; 34–40 = a real stride). Travel speed = noSkateSpeed()
  snap?: boolean; // pose + expression changes use the SNAP spring (crisp, ~6 % overshoot) instead of the slow ease — default for timeline videos
  cast?: ('l' | 'r')[]; // a white plaster cast along the FOREARM (from below the elbow over the wrist onto the hand) — follows the bone, never rotated
  bandage?: ('l' | 'r')[]; // a gauze-wrapped hand (frostbite / a broken thumb)
  hatOff?: number; // 0..1: the hat lifts off the head (comedy shock) // place the elbow yourself (body units) instead of IK: lets a forearm come forward toward the camera (foreshortened)
};

export const Stick: React.FC<StickProps> = (p) => {
  const L = p.look;
  const s = p.scale ?? 1, t = p.t, seed = p.seed ?? 1;
  const uid = (p.id ?? L.name.replace(/[^a-z0-9]/gi, '') + seed).replace(/[^a-zA-Z0-9_-]/g, '');
  const ht = L.height ?? 1, build = L.build ?? 1;
  const kid = ht < 0.9;

  // ── expression blend ──
  const [eA, eB, ekRaw] = keyed(p.expressions, t, 0.25, p.expression ?? 'neutral', p.snap);
  const ek = Math.min(1.04, ekRaw); // faces may overshoot a hair, never more
  const A = EXPR[eA], B = EXPR[eB];
  const E = (key: keyof ExprP) => lerp((A[key] as number) ?? 0, (B[key] as number) ?? 0, ek);
  const ex = ek > 0.5 ? B : A;

  // ── geometry ──
  const sitH = p.sit ?? 0;
  const legL = (kid ? 132 : 176) * (ht < 0.9 ? 1 : ht);
  const TH = kid ? 150 : 196 * Math.min(1.1, ht);
  const R = (kid ? 104 : 110) * (L.headSize ?? 1);
  const tw = (kid ? 112 : 126) * build, bw = (kid ? 126 : 142) * build;
  const breath = Math.sin((t + seed * 0.37) * Math.PI * 2 / 3.4) * 0.5 + 0.5;
  const walkPh = (p.walk ?? 0) > 0 ? t * (p.walk ?? 0) * Math.PI * 2 : 0;
  const bob = (p.walk ?? 0) > 0 ? -Math.abs(Math.sin(walkPh)) * 10 : 0;
  const hipY = (sitH > 0 ? -sitH : -legL) + bob;
  const botY = hipY + 14;
  const topY = botY - TH - breath * 2.2;
  const headCY = topY - R * 0.72 + Math.sin((t + seed) * 1.3) * 1.5;
  const headCX = Math.sin((t * 0.9 + seed * 1.7)) * 2;
  const shY = topY + 26;
  const shX = tw * 0.4;
  const upper = (kid ? 74 : 92), fore = (kid ? 70 : 88);

  // ── pose blend ──
  const [pA, pB, pk] = keyed(p.poses, t, 0.32, p.pose ?? 'idle', p.snap);
  const anchorPt = (pd: PoseDef, side: 'l' | 'r'): Pt => {
    const sg = side === 'l' ? -1 : 1;
    const a = pd.anchor?.[side];
    const off = pd[side];
    if (a === 'head') {
      const name = Object.entries(POSES).find(([, v]) => v === pd)?.[0];
      if (name === 'phone') return [headCX + sg * R * 0.92, headCY + R * 0.18];
      if (name === 'think') return [headCX + sg * R * 0.26, headCY + R * 0.66];
      if (name === 'facepalm') return [headCX + sg * R * 0.25, headCY + R * 0.05];
      if (name === 'cover') return [headCX + sg * R * 0.78, headCY + R * 0.42];
      return [headCX + sg * R, headCY];
    }
    if (a === 'hip') return [sg * (bw * 0.5 + 6) + off[0], botY - 34 + off[1]];
    if (a === 'chest') return [sg * 26 + off[0], shY + 82 + off[1]];
    const k = kid ? 0.8 : 1;
    return [sg * shX + off[0] * k, shY + off[1] * k];
  };
  const PA = POSES[pA as string] ?? POSES.idle, PB = POSES[pB as string] ?? POSES.idle;
  const sway = Math.sin((t + seed * 0.7) * 1.7) * 3;
  const tgt = (side: 'l' | 'r'): Pt => {
    const o = p.hands?.[side];
    if (o) return [o[0], o[1] + bob];
    const q = lerpP(anchorPt(PA, side), anchorPt(PB, side), pk);
    const cur = pk < 0.5 ? PA : PB;
    const idleish = cur === POSES.idle;
    // walking: arms swing OPPOSITE to the legs (pendulum from the shoulder, ≈ ±22° → ±30 units at the hand)
    if ((p.walk ?? 0) > 0 && (cur === POSES.idle || cur === POSES.walkArms || cur === POSES.relaxed)) {
      const ph = walkPh + (side === 'l' ? Math.PI : 0); // left arm moves with the RIGHT leg
      return [q[0] + Math.sin(ph) * 30, q[1] - Math.abs(Math.sin(ph)) * 8];
    }
    return [q[0] + (idleish ? sway * (side === 'l' ? -1 : 1) : 0), q[1] + (idleish ? breath * 2 : 0)];
  };
  const shapeOf = (side: 'l' | 'r'): HandShape => p.handShape?.[side] ?? (pk > 0.5 ? (side === 'l' ? PB.hl : PB.hr) : (side === 'l' ? PA.hl : PA.hr));

  // ── eyes: blinks + darts ──
  const blinkPeriod = 2.6 + hash(seed) * 2.2;
  const bt = (t + hash(seed * 3) * 5) % blinkPeriod;
  const dbl = hash(Math.floor((t + hash(seed * 3) * 5) / blinkPeriod) + seed) > 0.8;
  const blinkAt = (x: number) => (x < 0.06 ? x / 0.06 : x < 0.13 ? 1 - (x - 0.06) / 0.07 : 0);
  const blink = Math.max(blinkAt(bt), dbl ? blinkAt(bt - 0.2) : 0);
  const dartI = Math.floor((t + seed) / 1.7);
  const dart: Pt = [(hash(dartI + seed * 5) - 0.5) * 0.35, (hash(dartI * 3 + seed) - 0.5) * 0.25];
  const lx = clamp((p.lookX ?? 0) + dart[0], -1, 1), ly = clamp((p.lookY ?? 0) + dart[1], -1, 1);

  // ── colours ──
  const tint = E('tint');
  const skin = tint > 0 ? mix(L.skin, '#9B3B6E', tint * 0.75) : L.skin;
  const skinHi = shade(skin, 0.3), skinSh = shade(skin, -0.22);
  const turn = p.turn ?? 0;

  // ── arms (computed in body space) ──
  const arm = (side: 'l' | 'r') => {
    const sg = side === 'l' ? -1 : 1;
    const S: Pt = [sg * shX, shY];
    const eh = p.elbows?.[side];
    // elbow hint: keep the upper arm its real length in the hinted direction; the forearm may look shorter (pointing at us)
    const r = eh ? (() => {
      const dx = eh[0] - S[0], dy = eh[1] - S[1], d = Math.hypot(dx, dy) || 1;
      return {E: [S[0] + (dx / d) * upper, S[1] + (dy / d) * upper] as Pt, T: tgt(side)};
    })() : ik(S, tgt(side), upper, fore, sg);
    const Eb = r.E, T = r.T;
    const C: Pt = [2 * Eb[0] - (S[0] + T[0]) / 2, 2 * Eb[1] - (S[1] + T[1]) / 2];
    const ang = Math.atan2(T[1] - Eb[1], T[0] - Eb[0]);
    return {S, Eb, T, C, ang, sg};
  };
  const arms = [arm('l'), arm('r')];

  const legs = () => {
    const out: React.ReactNode[] = [];
    [-1, 1].forEach((sg) => {
      const hip: Pt = [sg * bw * 0.22, hipY];
      let foot: Pt = [sg * bw * 0.27, 0];
      let knee: Pt | null = null;
      if (sitH > 0) {
        knee = [sg * bw * 0.34, hipY + 22];
        foot = [sg * bw * 0.32, 0];
      } else if ((p.walk ?? 0) > 0) {
        const ph = walkPh + (sg > 0 ? Math.PI : 0);
        const st = p.stride ?? 10; // foot swing (units): realistic walk ≈ 34–40; the body must travel 4·stride·walk·scale px/s or the feet skate
        // with an explicit stride the foot lifts while it SWINGS FORWARD (velocity > 0), planted while the body passes over it;
        // the old default shuffle (no stride prop) keeps its original look for earlier videos
        foot = p.stride == null
          ? [sg * bw * 0.25 + Math.sin(ph) * 10, -Math.max(0, Math.sin(ph)) * 18]
          : [sg * bw * 0.25 + Math.sin(ph) * st, -Math.max(0, Math.cos(ph)) * Math.min(28, 8 + st * 0.5)];
      }
      const d = knee ? `M ${hip[0]} ${hip[1]} L ${knee[0]} ${knee[1]} L ${foot[0]} ${foot[1] - 8}` : `M ${hip[0]} ${hip[1]} L ${foot[0]} ${foot[1] - 8}`;
      out.push(<path key={'l' + sg} d={d} stroke={LIMB} strokeWidth={kid ? 12 : 13.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />);
      out.push(
        <g key={'s' + sg}>
          <path d={`M ${foot[0] - 22 + sg * 6} ${foot[1] + 2} Q ${foot[0] - 22 + sg * 6} ${foot[1] - 22} ${foot[0] + sg * 6} ${foot[1] - 20} Q ${foot[0] + 26 + sg * 6} ${foot[1] - 18} ${foot[0] + 26 + sg * 6} ${foot[1] + 2} Z`} fill={L.shoes} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
          <path d={`M ${foot[0] - 20 + sg * 6} ${foot[1] - 1} L ${foot[0] + 24 + sg * 6} ${foot[1] - 1}`} stroke={shade(L.shoes, 0.55)} strokeWidth={4} strokeLinecap="round" />
        </g>,
      );
    });
    return out;
  };

  // ── head ──
  const gap = L.eyeGap ?? 31;
  const es = (L.eyeSize ?? 1) * (kid ? 1.08 : 1);
  const fx = turn * 22; // face features slide with `turn`
  const eyeY = -6;
  const lid = Math.max(clamp(E('lid'), 0, 1), blink, p.eyesClosed ? 1 : 0);
  const head = () => {
    const eye = (sg: number) => {
      const cx = fx + sg * gap * (1 - Math.abs(turn) * 0.12) + (sg === Math.sign(turn) ? 0 : 0);
      const far = turn !== 0 && sg === -Math.sign(turn) ? 1 - Math.abs(turn) * 0.18 : 1;
      const rx = 15.5 * E('eyeS') * es * far, ry = 18.5 * E('eyeS') * es;
      const cid = `${uid}-e${sg}`;
      if (ex.happyEyes && !p.eyesClosed) {
        return <path key={sg} d={`M ${cx - 14} ${eyeY + 4} Q ${cx} ${eyeY - 14} ${cx + 14} ${eyeY + 4}`} stroke={INK} strokeWidth={6} fill="none" strokeLinecap="round" />;
      }
      if (lid > 0.96) {
        const dn = ex.squint ? -1 : 1;
        return <path key={sg} d={`M ${cx - 14} ${eyeY + 2} Q ${cx} ${eyeY + 2 + 9 * dn} ${cx + 14} ${eyeY + 2}`} stroke={INK} strokeWidth={5.5} fill="none" strokeLinecap="round" />;
      }
      // lid slant: positive lidA = inner end lower (angry); inner side is toward the centre (−sg)
      const la = E('lidA') * -sg;
      const lidTop = eyeY - ry - 2;
      const lidEdge = eyeY - ry + lid * ry * 2;
      const low = clamp(E('low'), 0, 1);
      const lowEdge = eyeY + ry - low * ry * 1.1;
      const px = cx + lx * rx * 0.38, py = eyeY + ly * ry * 0.34 + 2;
      const pr = 10 * E('pupil') * es;
      return (
        <g key={sg}>
          <defs>
            <clipPath id={cid}>
              <ellipse cx={cx} cy={eyeY} rx={rx} ry={ry} />
            </clipPath>
          </defs>
          <ellipse cx={cx} cy={eyeY} rx={rx} ry={ry} fill="#FFFFFF" />
          <g clipPath={`url(#${cid})`}>
            <circle cx={px} cy={py} r={pr} fill="#231A26" />
            <circle cx={px - pr * 0.35} cy={py - pr * 0.4} r={pr * 0.34} fill="#FFFFFF" />
            <circle cx={px + pr * 0.35} cy={py + pr * 0.35} r={pr * 0.14} fill="#FFFFFF" opacity={0.8} />
            {/* lower lid (smiling eyes) */}
            {low > 0.02 && <path d={`M ${cx - rx - 4} ${eyeY + ry + 6} L ${cx - rx - 4} ${lowEdge + 4} Q ${cx} ${lowEdge - low * 10} ${cx + rx + 4} ${lowEdge + 4} L ${cx + rx + 4} ${eyeY + ry + 6} Z`} fill={skin} />}
            {/* upper lid */}
            {lid > 0.01 && (
              <g transform={`rotate(${la} ${cx} ${eyeY})`}>
                <rect x={cx - rx - 8} y={lidTop - 10} width={rx * 2 + 16} height={lidEdge - lidTop + 10} fill={skin} />
                <path d={`M ${cx - rx - 6} ${lidEdge} L ${cx + rx + 6} ${lidEdge}`} stroke={INK} strokeWidth={4.5} />
              </g>
            )}
            {low > 0.02 && <path d={`M ${cx - rx - 4} ${lowEdge + 4} Q ${cx} ${lowEdge - low * 10} ${cx + rx + 4} ${lowEdge + 4}`} stroke={INK} strokeWidth={3} fill="none" opacity={0.7} />}
          </g>
          <ellipse cx={cx} cy={eyeY} rx={rx} ry={ry} fill="none" stroke={INK} strokeWidth={4.2} />
          {L.lashes && <path d={`M ${cx + sg * rx * 0.75} ${eyeY - ry * 0.62} l ${sg * 9} ${-7} M ${cx + sg * rx * 0.95} ${eyeY - ry * 0.25} l ${sg * 10} ${-3}`} stroke={INK} strokeWidth={4} strokeLinecap="round" />}
        </g>
      );
    };
    const brow = (sg: number) => {
      const bc = L.brows?.color ?? shade(L.hair?.color ?? '#3A2A22', -0.1);
      const th = (L.brows?.thick ?? 1) * 7.5;
      const cx = fx + sg * gap * (1 - Math.abs(turn) * 0.12);
      const y0 = eyeY - 30 * Math.max(1, E('eyeS') * 0.96) + E('browY') + (sg > 0 ? E('browAsym') : 0);
      const a = E('browA');
      const inner: Pt = [cx - sg * 13, y0 + a * 0.5], outer: Pt = [cx + sg * 15, y0 - a * 0.5];
      const dBrow = `M ${inner[0]} ${inner[1]} Q ${cx} ${y0 - 5 - Math.abs(a) * 0.05} ${outer[0]} ${outer[1]}`;
      const light = hx(bc).reduce((q, v) => q + v, 0) / 765 > 0.62; // pale brows get an ink edge so they read
      return (<g key={sg}>{light && <path d={dBrow} stroke={INK} strokeWidth={th + 4.5} fill="none" strokeLinecap="round" />}<path d={dBrow} stroke={bc} strokeWidth={th} fill="none" strokeLinecap="round" /></g>);
    };
    const vis = p.viseme ?? 'X';
    const nose = L.nose ?? 'button';
    return (
      <g transform={`translate(${headCX} ${headCY}) rotate(${p.tilt ?? 0}) scale(${R / 100})`}>
        <defs>
          <radialGradient id={`${uid}-hg`} cx="0.36" cy="0.3" r="0.78">
            <stop offset="0" stopColor={skinHi} />
            <stop offset="0.55" stopColor={skin} />
            <stop offset="1" stopColor={skinSh} />
          </radialGradient>
          <clipPath id={`${uid}-hc`}>
            <circle cx={0} cy={0} r={100} />
          </clipPath>
        </defs>
        {L.hair && <HairBack style={L.hair.style} color={L.hair.color} />}
        {/* ears */}
        {[-1, 1].map((sg) => (turn * sg > 0.6 ? null : (
          <g key={sg}>
            <ellipse cx={sg * 97 - fx * 0.2} cy={10} rx={17} ry={21} fill={skin} stroke={INK} strokeWidth={5} />
            <path d={`M ${sg * 99 - fx * 0.2} ${2} Q ${sg * 90} ${10} ${sg * 98 - fx * 0.2} ${20}`} stroke={skinSh} strokeWidth={4} fill="none" strokeLinecap="round" />
            {L.earrings && <circle cx={sg * 98 - fx * 0.2} cy={36} r={7} fill="none" stroke={L.earrings} strokeWidth={4} />}
          </g>
        )))}
        <circle cx={0} cy={0} r={100} fill={`url(#${uid}-hg)`} stroke={INK} strokeWidth={6} />
        {/* rim shade crescent (form) */}
        <g clipPath={`url(#${uid}-hc)`}>
          <circle cx={-26} cy={-20} r={104} fill="none" stroke={skinSh} strokeWidth={22} opacity={0.35} />
          {L.beard?.style === 'stubble' && <path d="M -86 30 Q -70 92 0 100 Q 70 92 86 30 Q 50 60 0 62 Q -50 60 -86 30 Z" fill={L.beard.color} opacity={0.22} />}
        </g>
        {L.beard && L.beard.style !== 'stubble' && (
          L.beard.style === 'full'
            ? <path d="M -96 6 Q -98 96 -36 122 Q 0 136 36 122 Q 98 96 96 6 Q 74 50 40 58 Q 0 96 -40 58 Q -74 50 -96 6 Z" fill={L.beard.color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            : <path d="M -34 58 Q 0 74 34 58 Q 30 104 0 112 Q -30 104 -34 58 Z" fill={L.beard.color} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        )}
        {(ex.fx?.includes('blush') || L.cheeks) && (
          <g opacity={ex.fx?.includes('blush') ? 0.75 : 0.45}>
            <ellipse cx={fx - gap - 14} cy={30} rx={15} ry={9} fill={L.cheeks ?? '#F08A8A'} />
            <ellipse cx={fx + gap + 14} cy={30} rx={15} ry={9} fill={L.cheeks ?? '#F08A8A'} />
          </g>
        )}
        {L.freckles && [[-44, 26], [-36, 34], [-52, 34], [44, 26], [36, 34], [52, 34]].map(([a, b], i) => <circle key={i} cx={fx + a} cy={b} r={2.6} fill={shade(L.skin, -0.35)} />)}
        {eye(-1)}
        {eye(1)}
        {brow(-1)}
        {brow(1)}
        {/* nose */}
        {nose === 'button' && <g><ellipse cx={fx * 1.15} cy={22} rx={8.5} ry={6.5} fill={skinSh} /><ellipse cx={fx * 1.15 - 2.5} cy={20} rx={2.6} ry={1.8} fill="#FFFFFF" opacity={0.5} /></g>}
        {nose === 'round' && <g><circle cx={fx * 1.15} cy={22} r={12} fill={shade(skin, -0.08)} stroke={INK} strokeWidth={4} /><circle cx={fx * 1.15 - 4} cy={18} r={3} fill="#FFFFFF" opacity={0.5} /></g>}
        {nose === 'long' && <path d={`M ${fx * 1.15 - 2} 4 Q ${fx * 1.15 + 14} 26 ${fx * 1.15 - 4} 30`} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />}
        <g transform={`translate(${fx * 1.05} 48) scale(1.2)`}>
          <Mouth kind={ex.mouth} smile={E('smile')} viseme={vis} id={`${uid}-m`} />
        </g>
        {L.mustache && (
          L.mustache.style === 'walrus'
            ? <path d={`M ${fx - 34} 46 Q ${fx - 30} 26 ${fx} 34 Q ${fx + 30} 26 ${fx + 34} 46 Q ${fx + 18} 42 ${fx} 46 Q ${fx - 18} 42 ${fx - 34} 46 Z`} fill={L.mustache.color} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            : L.mustache.style === 'handlebar'
              ? <path d={`M ${fx} 36 Q ${fx - 26} 28 ${fx - 36} 40 Q ${fx - 46} 30 ${fx - 40} 24 Q ${fx - 50} 26 ${fx - 48} 40 Q ${fx - 30} 50 ${fx} 42 Q ${fx + 30} 50 ${fx + 48} 40 Q ${fx + 50} 26 ${fx + 40} 24 Q ${fx + 46} 30 ${fx + 36} 40 Q ${fx + 26} 28 ${fx} 36 Z`} fill={L.mustache.color} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              : <path d={`M ${fx - 22} 38 Q ${fx} 32 ${fx + 22} 38`} stroke={L.mustache.color} strokeWidth={6} fill="none" strokeLinecap="round" />
        )}
        {L.mask && (
          <g>
            <path d={`M ${fx - 66} 14 L -104 -2 M ${fx + 66} 14 L 104 -2 M ${fx - 64} 62 L -100 52 M ${fx + 64} 62 L 100 52`} stroke={shade(L.mask, -0.3)} strokeWidth={4} />
            <path d={`M ${fx - 68} 10 Q ${fx} 0 ${fx + 68} 10 L ${fx + 62} 66 Q ${fx} 92 ${fx - 62} 66 Z`} fill={L.mask} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
            <path d={`M ${fx - 58} 30 Q ${fx} 22 ${fx + 58} 30 M ${fx - 56} 48 Q ${fx} 42 ${fx + 56} 48`} stroke={shade(L.mask, -0.18)} strokeWidth={3.5} fill="none" />
          </g>
        )}
        {L.glasses && (
          <g>
            {[-1, 1].map((sg) => (L.glasses === 'round'
              ? <circle key={sg} cx={fx + sg * gap} cy={eyeY} r={24} fill="#FFFFFF" fillOpacity={0.12} stroke={INK} strokeWidth={4.5} />
              : <rect key={sg} x={fx + sg * gap - 24} y={eyeY - 19} width={48} height={38} rx={9} fill="#FFFFFF" fillOpacity={0.12} stroke={INK} strokeWidth={4.5} />))}
            <path d={`M ${fx - gap + 24} ${eyeY - 3} Q ${fx} ${eyeY - 12} ${fx + gap - 24} ${eyeY - 3}`} stroke={INK} strokeWidth={4} fill="none" />
            <path d={`M ${fx - gap - 24} ${eyeY - 4} L -94 ${eyeY - 10} M ${fx + gap + 24} ${eyeY - 4} L 94 ${eyeY - 10}`} stroke={INK} strokeWidth={4} />
            <path d={`M ${fx - gap - 12} ${eyeY - 14} l 8 -5 M ${fx + gap - 12} ${eyeY - 14} l 8 -5`} stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
          </g>
        )}
        {L.hair && <HairFront style={L.hair.style} color={L.hair.color} accent={L.hair.accent} />}
        {L.headMirror && (
          <g>
            <path d="M -104 -58 Q 0 -86 104 -58" stroke="#2C2C34" strokeWidth={12} fill="none" />
            <circle cx={-34} cy={-82} r={30} fill="#D9E4EC" stroke={INK} strokeWidth={5} />
            <circle cx={-34} cy={-82} r={20} fill="#F4F8FB" />
            <circle cx={-34} cy={-82} r={6} fill="#2C2C34" />
            <path d="M -50 -94 Q -42 -102 -30 -102" stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" />
          </g>
        )}
        {L.hat && (
          <g transform={`translate(${(p.hatOff ?? 0) * 40} ${-(p.hatOff ?? 0) * 150}) rotate(${(p.hatOff ?? 0) * 24})`}>
            <Hat style={L.hat.style} color={L.hat.color} accent={L.hat.accent} />
          </g>
        )}
        {/* effects */}
        {ex.fx?.includes('sweat') && (
          <path d={`M 84 -44 Q 98 -22 88 -14 Q 76 -12 78 -26 Q 80 -34 84 -44 Z`} fill="#9FD8F5" stroke={INK} strokeWidth={3.5} transform={`translate(0 ${(t * 14) % 10})`} />
        )}
        {ex.fx?.includes('tears') && [-1, 1].map((sg) => {
          const k = (t * 1.6 + (sg > 0 ? 0.5 : 0)) % 1;
          return <path key={sg} d={`M ${fx + sg * (gap + 6)} ${eyeY + 16} Q ${fx + sg * (gap + 16)} ${eyeY + 40 + k * 40} ${fx + sg * (gap + 8)} ${eyeY + 50 + k * 50}`} stroke="#8FD0F2" strokeWidth={7} fill="none" strokeLinecap="round" opacity={0.9} />;
        })}
        {ex.fx?.includes('steam') && [-1, 1].map((sg) => {
          const k = (t * 1.3 + (sg > 0 ? 0.45 : 0)) % 1;
          const sc = 0.6 + k * 0.9;
          return (
            <g key={sg} opacity={1 - k} transform={`translate(${sg * (96 + k * 30)} ${-70 - k * 70}) scale(${sc})`}>
              <path d="M -22 8 C -32 -4 -20 -20 -8 -14 C -4 -28 16 -28 18 -14 C 32 -18 36 2 22 8 Z" fill="#FFFFFF" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            </g>
          );
        })}
      </g>
    );
  };

  const filterId = `${uid}-lt`;
  const lt = p.light;
  const ltRGB = lt ? hx(lt.color).map((v) => lerp(1, v / 255, lt.amount)) : null;
  const bounce = p.bounce ?? 0;
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${s * (p.flip ? -1 : 1) * (1 + bounce * 0.06)} ${s * (1 - bounce * 0.08)})`}>
      <defs>
        <clipPath id={`${uid}-tc`}>
          <path d={`M ${-tw / 2} ${topY + 34} C ${-tw / 2} ${topY - 8} ${tw / 2} ${topY - 8} ${tw / 2} ${topY + 34} L ${bw / 2} ${botY - 30} C ${bw / 2} ${botY + 10} ${-bw / 2} ${botY + 10} ${-bw / 2} ${botY - 30} Z`} />
        </clipPath>
        {ltRGB && (
          <filter id={filterId} colorInterpolationFilters="sRGB">
            <feColorMatrix type="matrix" values={`${ltRGB[0]} 0 0 0 0  0 ${ltRGB[1]} 0 0 0  0 0 ${ltRGB[2]} 0 0  0 0 0 1 0`} />
          </filter>
        )}
      </defs>
      {(p.shadow ?? true) && (p.layer ?? 'all') !== 'arms' && <ellipse cx={0} cy={2} rx={bw * 0.75} ry={14} fill="#120A18" opacity={0.22} />}
      <g filter={ltRGB ? `url(#${filterId})` : undefined}>
        {(p.layer ?? 'all') !== 'arms' && <>
        {!p.noLegs && legs()}
        {/* torso */}
        {L.top.style === 'hoodie' && <path d={`M -44 ${topY + 6} Q 0 ${topY - 30} 44 ${topY + 6} Z`} fill={shade(L.top.color, -0.15)} stroke={INK} strokeWidth={5} />}
        <path d={`M ${-tw / 2} ${topY + 34} C ${-tw / 2} ${topY - 8} ${tw / 2} ${topY - 8} ${tw / 2} ${topY + 34} L ${bw / 2} ${botY - 30} C ${bw / 2} ${botY + 10} ${-bw / 2} ${botY + 10} ${-bw / 2} ${botY - 30} Z`} fill={L.top.color} />
        <TorsoClothes top={L.top} bottom={L.bottom} tw={tw} bw={bw} topY={topY} botY={botY} clipId={`${uid}-tc`} tie={L.tie} necklace={L.necklace} epaulettes={L.epaulettes} nameTag={L.nameTag} />
        {L.top.style === 'dress' && (
          <path d={`M ${-bw / 2 - 2} ${botY - 44} L ${-bw / 2 - 26} ${botY + 26} Q 0 ${botY + 40} ${bw / 2 + 26} ${botY + 26} L ${bw / 2 + 2} ${botY - 44} Z`} fill={L.bottom} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        )}
        <path d={`M ${-tw / 2} ${topY + 34} C ${-tw / 2} ${topY - 8} ${tw / 2} ${topY - 8} ${tw / 2} ${topY + 34} L ${bw / 2} ${botY - 30} C ${bw / 2} ${botY + 10} ${-bw / 2} ${botY + 10} ${-bw / 2} ${botY - 30} Z`} fill="none" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
        {head()}
        </>}
        {/* arms on top; held props parented to the hand */}
        {(p.layer ?? 'all') !== 'body' && arms.map((a, i) => {
          const side = i === 0 ? 'l' : 'r';
          if (p.armSides && !p.armSides.includes(side)) return null;
          const shape = shapeOf(side);
          const held = p.hold?.[side];
          return (
            <g key={side}>
              <path d={`M ${a.S[0]} ${a.S[1]} Q ${a.C[0]} ${a.C[1]} ${a.T[0]} ${a.T[1]}`} stroke={LIMB} strokeWidth={kid ? 12 : 13.5} fill="none" strokeLinecap="round" />
              {held && (() => {
                const cx = a.T[0] + Math.cos(a.ang) * 14, cy = a.T[1] + Math.sin(a.ang) * 14;
                const grip = p.holdGrip?.[side];
                if (grip == null) return <g transform={`translate(${cx} ${cy})`}>{held}</g>;
                const th = (Math.cos(a.ang) >= 0 ? a.ang : a.ang + Math.PI) * 180 / Math.PI + grip;
                return <g transform={`translate(${cx} ${cy}) rotate(${th})`}>{held}</g>;
              })()}
              {!p.handOff?.includes(side) && <Mitten W={a.T} ang={a.ang} shape={shape} s={kid ? 1.05 : 1.22} up={-1} color={p.bandage?.includes(side) ? '#F2EFE6' : LIMB} />}
              {p.bandage?.includes(side) && <path d={`M ${a.T[0] - 10} ${a.T[1] - 12} l 20 22 M ${a.T[0] + 8} ${a.T[1] - 14} l -18 26 M ${a.T[0] - 16} ${a.T[1] + 2} l 30 4`} stroke="#C9C3B4" strokeWidth={3} strokeLinecap="round" />}
              {p.cast?.includes(side) && (() => {
                // sample the forearm part of the arm curve (u 0.58 → 1) and run past the wrist ~16 units onto the hand
                const q = (u: number): Pt => [(1 - u) * (1 - u) * a.S[0] + 2 * (1 - u) * u * a.C[0] + u * u * a.T[0], (1 - u) * (1 - u) * a.S[1] + 2 * (1 - u) * u * a.C[1] + u * u * a.T[1]];
                const pts: Pt[] = [0.6, 0.7, 0.8, 0.9, 1].map(q);
                pts.push([a.T[0] + Math.cos(a.ang) * 16, a.T[1] + Math.sin(a.ang) * 16]);
                const d = `M ${pts.map((v) => v.join(' ')).join(' L ')}`;
                return (
                  <g>
                    <path d={d} stroke={INK} strokeWidth={34} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={d} stroke="#F6F4EE" strokeWidth={26} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    <path d={d} stroke="#DAD4C6" strokeWidth={4} fill="none" strokeLinecap="round" strokeDasharray="2 16" transform="translate(0 6)" />
                  </g>
                );
              })()}
            </g>
          );
        })}
      </g>
    </g>
  );
};
