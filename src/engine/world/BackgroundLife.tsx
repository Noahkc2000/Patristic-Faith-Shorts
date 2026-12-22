/* BACKGROUND LIFE KIT — people, animals and passive movers that make a place feel inhabited (living-world kit, 2026-12-18;
   owner: "people around that are walking by and things happening … two people talking but then you saw a boat on the water in the
   background moving … whatever is in the background … detailed and correctly fashioned").

   All opt-in, all deterministic (seed + time), all placed by a Ground2D camera so size, height on the ground and parallax are
   TRUE for their depth. Draw order = far → near; put a depth band (`zMin`/`zMax`) between your set layers so buildings occlude
   people correctly.

   LOD (level of detail, DETAIL_AT_DISTANCE.md): a person taller than `lodPx` (default 130 px) is the full storybook <Person>
   (faces, hands, mannerisms); smaller ones are <FarPerson> — the same costume at true body proportions, drawn as a clean
   silhouette with 4–6 crisp accents (head covering, mantle edge, belt, carried thing, feet). Never a blob, never a stick. */
import React from 'react';
import {Person, type Look, type RigLife} from '../../characters/Person';
import {personWalk, rigGait} from '../motion/Gait';
import {mannerismPlan, mannerismAt, type MannerismPlan} from '../motion/Mannerisms';
import {thermalParticles, quadrupedGait, buoyancy, plantedStride, type Wave} from '../PhysicsEngine';
import {makeWind, type Wind} from '../secondary/WindField';
import {Sheep} from '../../figtree/FigProps';
import {ScrollRolled, SpearHeld} from '../../lore/loreCast';
import {type Ground2D, toScreen, rigScaleAt, hazeAt, mixHex, h01} from './Ground2D';
import {type Walker, walkerAt, type StandingGroup, speakingNow, talkerAt, flockAt, birdFlockAt, BIRD, type BirdKind, peckersAt, type P2} from './LifePlan';
import type {ExtraSpec, CarryKind} from './Extras';

const INK = '#1B1611';
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/* =============================================== haze (aerial perspective) =============================================== */
/** Wraps anything in a flat haze tint (brightness + colour toward the sky haze) — far things paler, lower contrast. */
export const HazeTint: React.FC<{k: number; color: string; children: React.ReactNode}> = ({k, color, children}) => {
  const id = `hz${React.useId().replace(/:/g, '')}`;
  if (k < 0.04) return <>{children}</>;
  const c = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16) / 255);
  const a = 1 - k;
  return (
    <g filter={`url(#${id})`}>
      <defs>
        <filter id={id} colorInterpolationFilters="sRGB">
          <feColorMatrix type="matrix" values={`${a} 0 0 0 ${c[0] * k} 0 ${a} 0 0 ${c[1] * k} 0 0 ${a} 0 ${c[2] * k} 0 0 0 1 0`} />
        </filter>
      </defs>
      {children}
    </g>
  );
};

/* =============================================== contact shadow =============================================== */
export const Contact: React.FC<{x: number; y: number; ppm: number; w?: number; o?: number; lift?: number}> = ({x, y, ppm, w = 0.55, o = 0.32, lift = 0}) => (
  <ellipse cx={x} cy={y} rx={(w * ppm) / 2 * (1 - cl(lift * 0.6))} ry={w * ppm * 0.11} fill="#1A120A" opacity={o * (1 - cl(lift))} />
);

/* =============================================== FAR PERSON (true proportions) =============================================== */
/** A small, correctly fashioned person: height H px, feet at (x, y). `phase` = walk phase in cycles (0..1 per stride), `k` = walk
 *  amount (0 standing). `face` +1 right, −1 left, 0 toward the camera, 'away'. Body proportions from real people (head 1/7.3 of
 *  height, legs ≈ 0.47 H to the hip, shoulders ≈ 0.25 H wide). Ink thins with distance. */
export const FarPerson: React.FC<{x: number; y: number; H: number; spec: ExtraSpec; phase?: number; k?: number; face?: 1 | -1 | 0 | 'away'; haze?: number; hazeColor?: string; t?: number; seed?: number}> =
  ({x, y, H, spec, phase = 0, k = 0, face = 0, haze = 0, hazeColor = '#C8D0D8', t = 0, seed = 1}) => {
  const f = spec.far;
  const hz = (c: string) => mixHex(c, hazeColor, haze);
  const ink = hz(INK), sw = Math.max(0.6, H / 55);
  const side = face === 1 || face === -1 ? face : 0;
  const breath = Math.sin(t * 1.7 + seed) * 0.004 * H;
  const head = H / 7.3, hipY = -H * 0.5, shY = -H * 0.81 + breath, neckY = -H * 0.855;
  const hemY = f.short ? -H * 0.3 : spec.female ? -H * 0.05 : -H * 0.12;
  const sh = H * (spec.child ? 0.2 : spec.female ? 0.21 : 0.24) * (spec.build ?? 1) * (side ? 0.62 : 1), hem = H * (spec.female ? 0.25 : 0.2) * (side ? 0.75 : 1);
  const a = phase * Math.PI * 2, swing = Math.sin(a) * 0.42 * k, bob = Math.abs(Math.cos(a)) * 0.012 * H * k;
  // legs: hip → foot with the stride (side view swings fore-aft; front/back view only a little)
  const legDx = side ? H * 0.22 : H * 0.03;
  const leg = (s: number) => {
    const fx = side * 0 + s * legDx * swing * (side ? side : 1);
    const lift = Math.max(0, -Math.sin(a + (s > 0 ? 0 : Math.PI))) * 0.04 * H * k;
    return {fx: (side ? fx : s * H * 0.045 + fx * 0.3), fy: -lift};
  };
  const L = leg(1), R = leg(-1);
  const armSw = side ? -swing * H * 0.12 : 0;
  const carry = spec.carry;
  const dark = hz(mixHex(f.tunic, '#1A120A', 0.35));
  const tunic = hz(f.tunic), mantle = hz(f.mantle), skin = hz(f.skin), hair = hz(f.hair);
  const headCol = f.head ? hz(f.head) : null;
  const yb = y - bob;
  const hx = side * head * 0.18;   // the head leads a little in the travel direction
  return (
    <g>
      {/* legs + feet */}
      {[L, R].map((p, i) => (
        <g key={i}>
          <path d={`M ${x + (i ? -1 : 1) * H * 0.03} ${yb + hipY * 0.6} L ${x + p.fx} ${y + p.fy - H * 0.02}`} stroke={ink} strokeWidth={H * 0.07 + sw} strokeLinecap="round" />
          <path d={`M ${x + (i ? -1 : 1) * H * 0.03} ${yb + hipY * 0.6} L ${x + p.fx} ${y + p.fy - H * 0.02}`} stroke={skin} strokeWidth={H * 0.07 - sw * 0.6} strokeLinecap="round" />
          <path d={`M ${x + p.fx - (side ? -side : 1) * H * 0.01} ${y + p.fy} l ${(side || 1) * H * 0.07} 0`} stroke={hz('#4A3020')} strokeWidth={H * 0.035} strokeLinecap="round" />
        </g>
      ))}
      {/* back arm (behind the body in a side view) */}
      {side !== 0 && <path d={`M ${x} ${yb + shY + H * 0.03} q ${-armSw * 0.6} ${H * 0.16} ${-armSw} ${H * 0.3}`} stroke={dark} strokeWidth={H * 0.07} strokeLinecap="round" fill="none" />}
      {/* tunic body: shoulders → hem, a little flare, belt */}
      <path d={`M ${x - sh / 2} ${yb + shY} Q ${x - sh * 0.55} ${yb + (shY + hemY) / 2} ${x - hem / 2 - swing * H * 0.02} ${y + hemY} L ${x + hem / 2 - swing * H * 0.02} ${y + hemY} Q ${x + sh * 0.55} ${yb + (shY + hemY) / 2} ${x + sh / 2} ${yb + shY} Z`}
        fill={tunic} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      {/* shaded side of the tunic (key light from the upper left) */}
      <path d={`M ${x + sh * 0.12} ${yb + shY + H * 0.02} L ${x + sh / 2} ${yb + shY} Q ${x + sh * 0.55} ${yb + (shY + hemY) / 2} ${x + hem / 2} ${y + hemY} L ${x + hem * 0.15} ${y + hemY} Z`} fill={dark} opacity={0.32} />
      {!spec.female && <line x1={x - sh * 0.48} y1={yb + hipY - H * 0.04} x2={x + sh * 0.48} y2={yb + hipY - H * 0.04} stroke={hz(spec.look.belt ?? '#5A3E26')} strokeWidth={Math.max(1, H * 0.025)} />}
      {/* the mantle: men — over the left shoulder, a diagonal band; women — from the head down over the shoulders */}
      {!spec.female && spec.look.himation && (
        <path d={`M ${x - sh / 2} ${yb + shY} L ${x + sh * 0.1} ${yb + shY} L ${x + sh * 0.45} ${yb + hipY + H * 0.02} L ${x + sh * 0.1} ${yb + hipY + H * 0.12} Z`} fill={mantle} stroke={ink} strokeWidth={sw * 0.8} strokeLinejoin="round" />
      )}
      {/* front arm (or both arms in a front view) */}
      {side !== 0
        ? <path d={`M ${x} ${yb + shY + H * 0.03} q ${armSw * 0.6} ${H * 0.16} ${armSw} ${H * 0.3}`} stroke={ink} strokeWidth={H * 0.08} strokeLinecap="round" fill="none" />
        : [-1, 1].map((s) => <path key={s} d={`M ${x + s * sh * 0.45} ${yb + shY + H * 0.03} q ${s * H * 0.03} ${H * 0.16} ${s * H * 0.02} ${H * 0.3}`} stroke={ink} strokeWidth={H * 0.075} strokeLinecap="round" fill="none" />)}
      {side !== 0
        ? <path d={`M ${x} ${yb + shY + H * 0.03} q ${armSw * 0.6} ${H * 0.16} ${armSw} ${H * 0.3}`} stroke={hz(spec.look.sleeveColor ?? f.tunic)} strokeWidth={H * 0.08 - sw * 1.4} strokeLinecap="round" fill="none" />
        : [-1, 1].map((s) => <path key={s} d={`M ${x + s * sh * 0.45} ${yb + shY + H * 0.03} q ${s * H * 0.03} ${H * 0.16} ${s * H * 0.02} ${H * 0.3}`} stroke={hz(spec.look.sleeveColor ?? f.tunic)} strokeWidth={H * 0.075 - sw * 1.4} strokeLinecap="round" fill="none" />)}
      {/* neck + head */}
      <rect x={x - head * 0.2 + hx * 0.5} y={yb + neckY} width={head * 0.4} height={H * 0.05} fill={skin} />
      <ellipse cx={x + hx} cy={yb + neckY - head * 0.5} rx={head * (side ? 0.46 : 0.42)} ry={head * 0.52} fill={face === 'away' ? hair : skin} stroke={ink} strokeWidth={sw} />
      {face !== 'away' && f.beard && <path d={`M ${x + hx - head * 0.34} ${yb + neckY - head * 0.45} Q ${x + hx + side * head * 0.15} ${yb + neckY + head * 0.15} ${x + hx + head * 0.34} ${yb + neckY - head * 0.45} Z`} fill={hair} />}
      {side !== 0 && face !== 'away' && <circle cx={x + hx + side * head * 0.2} cy={yb + neckY - head * 0.58} r={Math.max(0.5, head * 0.06)} fill={ink} />}
      {/* head covering */}
      {f.headKind === 'mantle' && headCol && (
        <path d={`M ${x + hx - head * 0.55} ${yb + neckY - head * 0.35} Q ${x + hx - head * 0.6} ${yb + neckY - head * 1.15} ${x + hx} ${yb + neckY - head * 1.12} Q ${x + hx + head * 0.6} ${yb + neckY - head * 1.15} ${x + hx + head * 0.55} ${yb + neckY - head * 0.35} L ${x + sh * 0.62} ${yb + hipY + H * 0.08} L ${x - sh * 0.62} ${yb + hipY + H * 0.08} Z`}
          fill={headCol} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
      )}
      {f.headKind === 'mantle' && headCol && face !== 'away' && <ellipse cx={x + hx + side * head * 0.12} cy={yb + neckY - head * 0.52} rx={head * 0.3} ry={head * 0.36} fill={skin} />}
      {f.headKind === 'headcloth' && headCol && (
        <g>
          <path d={`M ${x + hx - head * 0.5} ${yb + neckY - head * 0.2} Q ${x + hx - head * 0.55} ${yb + neckY - head * 1.12} ${x + hx} ${yb + neckY - head * 1.1} Q ${x + hx + head * 0.55} ${yb + neckY - head * 1.12} ${x + hx + head * 0.5} ${yb + neckY - head * 0.2} L ${x + hx + head * 0.62} ${yb + shY + H * 0.03} L ${x + hx - head * 0.62} ${yb + shY + H * 0.03} Z`}
            fill={headCol} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          {face !== 'away' && <ellipse cx={x + hx + side * head * 0.12} cy={yb + neckY - head * 0.5} rx={head * 0.3} ry={head * 0.36} fill={skin} />}
          <line x1={x + hx - head * 0.47} y1={yb + neckY - head * 0.86} x2={x + hx + head * 0.47} y2={yb + neckY - head * 0.86} stroke={hz(spec.look.headBand ?? '#3A2A1C')} strokeWidth={Math.max(0.8, head * 0.12)} />
        </g>
      )}
      {f.headKind === 'helmet' && <path d={`M ${x + hx - head * 0.5} ${yb + neckY - head * 0.55} Q ${x + hx} ${yb + neckY - head * 1.35} ${x + hx + head * 0.5} ${yb + neckY - head * 0.55} Z`} fill={hz('#8A8A90')} stroke={ink} strokeWidth={sw} />}
      {f.headKind === 'turban' && <ellipse cx={x + hx} cy={yb + neckY - head * 0.92} rx={head * 0.48} ry={head * 0.3} fill={hz('#F4EFE2')} stroke={ink} strokeWidth={sw} />}
      {f.headKind === 'bare' && face !== 'away' && <path d={`M ${x + hx - head * 0.42} ${yb + neckY - head * 0.6} Q ${x + hx} ${yb + neckY - head * 1.18} ${x + hx + head * 0.42} ${yb + neckY - head * 0.6} Q ${x + hx} ${yb + neckY - head * 0.86} ${x + hx - head * 0.42} ${yb + neckY - head * 0.6} Z`} fill={hair} />}
      <CarryFar kind={carry} x={x + hx} y={yb} H={H} head={head} neckY={neckY} side={side} armSw={armSw} ink={ink} hz={hz} sw={sw} />
    </g>
  );
};

const CarryFar: React.FC<{kind: CarryKind; x: number; y: number; H: number; head: number; neckY: number; side: number; armSw: number; ink: string; hz: (c: string) => string; sw: number}> =
  ({kind, x, y, H, head, neckY, side, armSw, ink, hz, sw}) => {
  const top = y + neckY - head * 1.08;
  const hand: P2 = side ? [x + armSw, y - H * 0.81 + H * 0.33] : [x + H * 0.13, y - H * 0.47];
  switch (kind) {
    case 'jarHead': return (
      <g>
        <path d={`M ${x - head * 0.42} ${top} Q ${x - head * 0.55} ${top - head * 0.9} ${x - head * 0.15} ${top - head * 1.15} L ${x - head * 0.15} ${top - head * 1.4} L ${x + head * 0.15} ${top - head * 1.4} L ${x + head * 0.15} ${top - head * 1.15} Q ${x + head * 0.55} ${top - head * 0.9} ${x + head * 0.42} ${top} Z`} fill={hz('#B06A44')} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
        <path d={`M ${x - head * 0.25} ${top - head * 0.35} Q ${x} ${top - head * 0.25} ${x + head * 0.25} ${top - head * 0.35}`} stroke={hz('#E0A47A')} strokeWidth={sw} fill="none" />
      </g>
    );
    case 'basketHead': return <path d={`M ${x - head * 0.95} ${top - head * 0.15} L ${x + head * 0.95} ${top - head * 0.15} L ${x + head * 0.75} ${top + head * 0.12} L ${x - head * 0.75} ${top + head * 0.12} Z`} fill={hz('#B8925A')} stroke={ink} strokeWidth={sw} />;
    case 'sack': return <ellipse cx={x - (side || 1) * head * 0.55} cy={y - H * 0.84} rx={head * 0.95} ry={head * 0.62} transform={`rotate(${-(side || 1) * 20} ${x} ${y - H * 0.84})`} fill={hz('#C8B48A')} stroke={ink} strokeWidth={sw} />;
    case 'staff': return <line x1={hand[0] + (side || 1) * H * 0.02} y1={y - H * 1.02} x2={hand[0] + (side || 1) * H * 0.06} y2={y} stroke={hz('#7A5A34')} strokeWidth={Math.max(1, H * 0.022)} strokeLinecap="round" />;
    case 'spear': return <g><line x1={hand[0]} y1={y - H * 1.25} x2={hand[0]} y2={y} stroke={hz('#7A5A34')} strokeWidth={Math.max(1, H * 0.02)} /><path d={`M ${hand[0]} ${y - H * 1.34} l ${H * 0.02} ${H * 0.09} l ${-H * 0.04} 0 z`} fill={hz('#A8AEB4')} /></g>;
    case 'bundle': case 'fishBasket': return <ellipse cx={hand[0]} cy={hand[1] + H * 0.03} rx={H * 0.055} ry={H * 0.045} fill={hz(kind === 'bundle' ? '#A89070' : '#9A7A4A')} stroke={ink} strokeWidth={sw} />;
    case 'waterskin': return <ellipse cx={hand[0]} cy={hand[1] + H * 0.035} rx={H * 0.05} ry={H * 0.065} fill={hz('#6A4A2E')} stroke={ink} strokeWidth={sw} />;
    case 'basketHip': return <ellipse cx={x + (side || 1) * H * 0.13} cy={y - H * 0.5} rx={H * 0.08} ry={H * 0.05} fill={hz('#B8925A')} stroke={ink} strokeWidth={sw} />;
    case 'net': return <path d={`M ${x - H * 0.1} ${y - H * 0.8} Q ${x} ${y - H * 0.55} ${x + H * 0.1} ${y - H * 0.8} L ${x + H * 0.06} ${y - H * 0.45} Q ${x} ${y - H * 0.38} ${x - H * 0.06} ${y - H * 0.45} Z`} fill={hz('#8A7A5A')} opacity={0.85} stroke={ink} strokeWidth={sw * 0.6} />;
    case 'scroll': return <rect x={hand[0] - H * 0.02} y={hand[1] - H * 0.06} width={H * 0.04} height={H * 0.12} rx={H * 0.02} fill={hz('#EFE3C8')} stroke={ink} strokeWidth={sw * 0.6} />;
    default: return null;
  }
};

/* =============================================== held props for the full rig =============================================== */
const StaffHeld: React.FC = () => (
  <g>
    <path d="M 0 300 L 0 -330 Q 0 -380 34 -376" stroke={INK} strokeWidth={20} fill="none" strokeLinecap="round" />
    <path d="M 0 300 L 0 -330 Q 0 -380 34 -376" stroke="#8A6A44" strokeWidth={10} fill="none" strokeLinecap="round" />
  </g>
);
const BundleHeld: React.FC<{c?: string}> = ({c = '#A89070'}) => (
  <g><path d="M -40 6 Q -44 70 0 76 Q 44 70 40 6 Q 0 -8 -40 6 Z" fill={c} stroke={INK} strokeWidth={6} /><path d="M -10 -4 Q 0 -16 10 -4" stroke={INK} strokeWidth={5} fill="none" /></g>
);
const SkinHeld: React.FC = () => (
  <g><path d="M -26 8 Q -48 70 -8 104 Q 30 110 40 70 Q 44 30 18 8 Z" fill="#6A4A2E" stroke={INK} strokeWidth={6} /><path d="M -8 8 L 6 -8" stroke={INK} strokeWidth={8} /></g>
);
const BasketHeld: React.FC = () => (
  <g><path d="M -70 0 L 70 0 L 58 62 L -58 62 Z" fill="#B8925A" stroke={INK} strokeWidth={6} /><path d="M -64 22 L 64 22 M -60 42 L 60 42" stroke="#8A6A3A" strokeWidth={4} /></g>
);
/** an amphora-shaped water jar balanced on the head (no hands — Levantine women carried jars this way; rig units, head-top at 0) */
const JarOnHead: React.FC = () => (
  <g>
    <ellipse cx={0} cy={4} rx={70} ry={14} fill="#C9B08A" stroke={INK} strokeWidth={5} />
    <path d="M -62 0 Q -84 -110 -26 -150 L -26 -186 L 26 -186 L 26 -150 Q 84 -110 62 0 Z" fill="#B06A44" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M 18 -60 Q 52 -80 40 -120" stroke="#D08A5E" strokeWidth={10} fill="none" opacity={0.6} />
    <path d="M -26 -150 Q -52 -150 -54 -120" stroke={INK} strokeWidth={6} fill="none" />
    <path d="M -40 -40 Q 0 -30 40 -40" stroke="#8A4A2A" strokeWidth={5} fill="none" opacity={0.6} />
  </g>
);

/* =============================================== one extra, any LOD =============================================== */
export type ExtraDraw = {
  spec: ExtraSpec; x: number; y: number; ppm: number; t: number; seed: number;
  walking?: boolean; side?: 1 | -1; away?: boolean; toward?: boolean;
  turn?: number; flip?: boolean;
  mann?: MannerismPlan; talking?: boolean; lookTo?: number;
  lodPx?: number; haze?: number; hazeColor?: string;
  /** no 2D contact ellipse (the 3D adapter draws the shadow on the 3D floor instead) */
  noContact?: boolean;
  /** opt-in (2026-12-21): 'natural' = the rig's natural arm rule, so a carried staff or spear never folds the elbow into the chest */
  armSolve?: 'natural';
};

/** Draw one extra: full rig when big enough, else FarPerson. Walking extras face their travel direction (never backwards). */
export const Extra2D: React.FC<ExtraDraw> = (p) => {
  const H = p.spec.heightM * p.ppm;
  const lodPx = p.lodPx ?? 130;
  const haze = p.haze ?? 0;
  if (H < lodPx) {
    // stride phase from the distance walked: true legs → steps follow the ground (no skating)
    const stepLen = 0.71 * (p.spec.heightM / 1.75);
    const phase = p.walking ? (p.t * (p.spec.gait === 'elder' ? 1.73 : 1.83) / 2 + h01(p.seed, 3)) % 1 : 0;
    void stepLen;
    const face: 1 | -1 | 0 | 'away' = p.away ? 'away' : p.toward ? 0 : p.walking ? (p.side ?? 1) : (p.flip ? -1 : (p.turn ?? 0) > 0.3 ? 1 : 0);
    return (
      <g>
        {!p.noContact && <Contact x={p.x} y={p.y} ppm={p.ppm} w={0.5} o={0.28 * (1 - haze)} />}
        <FarPerson x={p.x} y={p.y} H={H} spec={p.spec} phase={phase} k={p.walking ? 1 : 0} face={face} haze={haze} hazeColor={p.hazeColor} t={p.t} seed={p.seed} />
      </g>
    );
  }
  const scale = (p.ppm * p.spec.heightM) / 700;
  const W = p.walking ? personWalk(rigGait(p.spec.gait, {maxStep: p.spec.look.short ? 185 : 160}), {load: p.spec.load}) : null;
  const m = p.mann ? mannerismAt(p.t, p.mann) : null;
  const life: RigLife = {groundShadow: false, poseBlend: 'inertial', ...(W ? {stepsPerSec: W.stepsPerSec, stride: W.stride} : {})} as RigLife;
  const flip = p.walking ? (p.side ?? 1) < 0 : !!p.flip;
  const turn = p.away || p.toward ? 0 : p.walking ? 0.75 : (p.turn ?? 0);
  const carry = p.spec.carry;
  const hold: {l?: React.ReactNode; r?: React.ReactNode} = {};
  if (carry === 'staff') hold.r = <StaffHeld />;
  else if (carry === 'spear') hold.r = <SpearHeld len={700} />;
  else if (carry === 'bundle' || carry === 'fishBasket') hold.r = <BundleHeld c={carry === 'bundle' ? '#A89070' : '#9A7A4A'} />;
  else if (carry === 'waterskin') hold.r = <SkinHeld />;
  else if (carry === 'scroll') hold.l = <ScrollRolled />;
  else if (carry === 'basketHip') hold.l = <BasketHeld />;
  // walking arms: the rig's own swing is tiny, so free arms get explicit targets that swing opposite their leg (≈ ±12°,
  // PERSON_ARM_K), reduced on the side that carries something (same recipe as the Goliath v2 walks)
  let walkArms: {l: [number, number]; r: [number, number]} | undefined;
  if (W && !['staff', 'spear', 'scroll', 'basketHip'].includes(carry)) {
    const st = plantedStride(p.t, {speed: W.walkSpeed, stepsPerSec: W.stepsPerSec, seed: p.seed % 97, duty: W.stride.duty, liftH: W.stride.liftH});
    const a = W.stride.arm, kr = carry === 'bundle' || carry === 'fishBasket' || carry === 'waterskin' ? 0.3 : 1, kl = 1;
    walkArms = {l: [-104 + st.armL * a * kl, -220 - Math.abs(st.armL * a * kl) * 0.25], r: [104 + st.armR * a * kr, -220 - Math.abs(st.armR * a * kr) * 0.25]};
  }
  const body = (
    <Person look={p.spec.look as Look} x={p.x} y={p.y} scale={scale} flip={flip} seed={p.seed % 97} t={p.t}
      walking={!!p.walking} walkSpeed={W?.walkSpeed} life={life} back={!!p.away} build={p.spec.build}
      turn={turn} turnMode="threeQuarter" roundShoulders talking={!!p.talking}
      pose={carry === 'staff' || carry === 'spear' ? 'staff' : 'idle'} hold={hold} {...(p.armSolve ? {armSolve: p.armSolve} : {})}
      {...(m && !p.walking ? {hands: m.hands, handShape: m.handShape, palmOut: m.palmOut, pitch: m.pitch, tilt: m.tilt, lookX: (p.lookTo ?? 0) + m.lookX, lookY: m.lookY} : {lookX: p.lookTo ?? 0, ...(walkArms ? {hands: walkArms} : {})})} />
  );
  return (
    <g>
      {!p.noContact && <Contact x={p.x} y={p.y} ppm={p.ppm} w={0.55} o={0.34 * (1 - haze)} />}
      <HazeTint k={haze} color={p.hazeColor ?? '#C8D0D8'}>{body}</HazeTint>
      {carry === 'jarHead' && !p.away && <g transform={`translate(${p.x} ${p.y - 690 * scale}) scale(${scale})`}><JarOnHead /></g>}
      {carry === 'basketHead' && <g transform={`translate(${p.x} ${p.y - 690 * scale}) scale(${scale * 1.1} ${scale * 0.8})`}><BasketHeld /></g>}
    </g>
  );
};

/* =============================================== walkers =============================================== */
/** All planned walkers that are on screen at t, inside the depth band [zMin, zMax), far → near. */
export const Walkers2D: React.FC<{g: Ground2D; walkers: Walker[]; t: number; zMin?: number; zMax?: number; lodPx?: number; hazeColor?: string; haze?: {near?: number; far?: number; max?: number}}> =
  ({g, walkers, t, zMin = 0, zMax = 1e9, lodPx, hazeColor, haze}) => {
  const items = walkers.map((w) => ({w, f: walkerAt(w, t)})).filter(({f}) => f.active && f.Z >= zMin && f.Z < zMax).sort((a, b) => b.f.Z - a.f.Z);
  return (
    <g>
      {items.map(({w, f}) => {
        const s = toScreen(g, f.X, f.Z);
        if (s.x < -200 || s.x > 1280) return null;
        return <Extra2D key={w.id} spec={w.spec} x={s.x} y={s.y} ppm={s.ppm} t={t} seed={w.seed} walking side={f.side} away={f.away} toward={f.toward}
          lodPx={lodPx} haze={hazeAt(f.Z, haze)} hazeColor={hazeColor} />;
      })}
    </g>
  );
};

/** A standing group (talkers, buyers at a stall, listeners): F-formation, the talker's mouth moves, listeners look at the talker,
 *  everyone has their OWN mannerisms (never in sync). */
export const StandingGroup2D: React.FC<{g: Ground2D; group: StandingGroup; t: number; from?: number; to?: number; lodPx?: number; hazeColor?: string}> =
  ({g, group, t, from = 0, to = 60, lodPx, hazeColor}) => {
  const plans = React.useMemo(() => group.members.map((m, i) => mannerismPlan({seed: m.seed, from, to, situation: 'listening', persona: i % 2 ? ['warm'] : ['thoughtful'],
    beard: m.spec.look.beard !== undefined && m.spec.look.beard !== 'none', build: m.spec.build, roundShoulders: true})), [group, from, to]);
  const talker = talkerAt(group, t);
  const order = group.members.map((m, i) => ({m, i})).sort((a, b) => b.m.Z - a.m.Z);
  return (
    <g>
      {order.map(({m, i}) => {
        const s = toScreen(g, m.X, m.Z);
        const tk = talker >= 0 && talker !== i ? group.members[talker] : null;
        const lookTo = tk ? Math.sign(tk.X - m.X) * 0.6 * (m.flip ? -1 : 1) : 0;
        return <Extra2D key={i} spec={m.spec} x={s.x} y={s.y} ppm={s.ppm} t={t} seed={m.seed} flip={m.flip} turn={m.turn} away={m.back}
          mann={plans[i]} talking={speakingNow(group, i, t)} lookTo={lookTo} lodPx={lodPx} haze={hazeAt(m.Z)} hazeColor={hazeColor} />;
      })}
    </g>
  );
};

/* =============================================== animals =============================================== */
/** A Levantine donkey (side view, faces right; `flip` = left): grey-brown, pale muzzle/belly/eye-ring, long ears, short upright mane,
 *  a dark shoulder cross-stripe, tufted tail; ≈ 1.1 m at the withers, 1.6 m long. 4-beat walk with planted hooves (quadrupedGait),
 *  head nods on the fore footfalls. Optional packs (two sacks over a folded blanket) and a lead rope to `rope` (screen px). */
export const Donkey: React.FC<{x: number; y: number; ppm: number; t: number; walk?: boolean; flip?: boolean; pack?: boolean; seed?: number; coat?: string; rope?: P2; haze?: number; hazeColor?: string}> =
  ({x, y, ppm, t, walk = false, flip = false, pack = false, seed = 1, coat = '#8E8274', rope, haze = 0, hazeColor = '#C8D0D8'}) => {
  const hz = (c: string) => mixHex(c, hazeColor, haze);
  const k = ppm / 100;              // drawn in cm
  const G = quadrupedGait(walk ? t : 0, 'walk', {hz: 1.05, size: 0.9, seed});
  const C = hz(coat), D = hz(mixHex(coat, '#2A221C', 0.35)), P = hz('#E2DACB'), ink = hz(INK);
  const nod = walk ? G.headNod * 0.8 : Math.sin(t * 0.7 + seed) * 2;
  const ear = Math.sin(Math.max(0, Math.sin(t * 0.9 + seed * 2)) ** 10 * 5) * 10;
  const tail = Math.sin(t * 1.6 + seed) * 8;
  const leg = (lx: number, L: {swing: number; lift: number}, back: boolean) => {
    const a = (L.swing * Math.PI) / 180;
    const kx = lx + Math.sin(a) * 36, ky = -40 - L.lift * 0.3, fx = lx + Math.sin(a) * 70, fy = -L.lift;
    return (
      <g>
        <path d={`M ${lx} -76 L ${kx} ${ky} L ${fx} ${fy - 4}`} stroke={ink} strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <path d={`M ${lx} -76 L ${kx} ${ky} L ${fx} ${fy - 4}`} stroke={back ? D : C} strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        <rect x={fx - 5} y={fy - 8} width={10} height={8} rx={2} fill={hz('#2A221C')} />
      </g>
    );
  };
  const sx = flip ? -1 : 1;
  const ropeLocal = rope ? [((rope[0] - x) / k) * sx, (rope[1] - y) / k] : null;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={78 * k} ry={9 * k} fill="#1A120A" opacity={0.28 * (1 - haze)} />
      <g transform={`translate(${x} ${y + G.bob * 0.4 * k}) scale(${k * sx} ${k})`}>
        {leg(-48, G.LH, true)}{leg(46, G.LF, true)}
        <path d={`M -70 -96 Q ${-84 - tail} -70 ${-80 - tail} -44`} stroke={ink} strokeWidth={4} fill="none" />
        <path d={`M ${-80 - tail} -48 l -5 14 l 10 0 z`} fill={D} />
        {/* barrel + chest + rump */}
        <path d="M -74 -102 Q -78 -124 -52 -126 Q 0 -122 40 -126 Q 62 -126 66 -108 Q 70 -86 58 -74 Q 20 -66 -40 -70 Q -72 -72 -74 -102 Z" fill={C} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
        <path d="M -60 -74 Q 0 -64 50 -76 Q 20 -82 -40 -80 Z" fill={P} opacity={0.8} />
        <path d="M 30 -126 L 34 -84" stroke={D} strokeWidth={4} opacity={0.7} />
        <path d="M -64 -118 L 40 -124" stroke={D} strokeWidth={3} opacity={0.6} />
        {/* neck + head (nods on the fore footfalls) */}
        <g transform={`rotate(${nod} 54 -112)`}>
          <path d="M 44 -118 Q 64 -150 84 -160 L 100 -150 Q 84 -128 70 -94 Z" fill={C} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 52 -124 Q 66 -150 86 -164" stroke={D} strokeWidth={6} strokeLinecap="round" />
          <path d="M 84 -164 Q 108 -162 122 -136 Q 126 -124 116 -122 Q 102 -124 92 -136 Q 84 -146 80 -154 Z" fill={C} stroke={ink} strokeWidth={3} strokeLinejoin="round" />
          <path d="M 110 -134 Q 124 -134 122 -124 Q 112 -120 106 -126 Z" fill={P} stroke={ink} strokeWidth={2} />
          <ellipse cx={96} cy={-152} rx={5} ry={4} fill={P} /><circle cx={97} cy={-152} r={2.2} fill={ink} />
          <g transform={`rotate(${-12 + ear} 86 -166)`}><path d="M 82 -166 Q 74 -204 86 -212 Q 94 -196 92 -166 Z" fill={C} stroke={ink} strokeWidth={2.5} /><path d="M 84 -172 Q 82 -196 86 -204" stroke={D} strokeWidth={3} /></g>
          <g transform={`rotate(${-4 + ear * 0.6} 90 -164)`}><path d="M 88 -164 Q 88 -200 100 -206 Q 104 -188 96 -162 Z" fill={C} stroke={ink} strokeWidth={2.5} /></g>
          {/* halter */}
          <path d="M 90 -150 L 112 -136 M 96 -162 L 104 -132" stroke={hz('#5A3A22')} strokeWidth={3} />
        </g>
        {pack && (
          <g>
            <path d="M -42 -132 L 30 -134 L 34 -112 L -46 -108 Z" fill={hz('#8A3A2A')} stroke={ink} strokeWidth={2.5} />
            <ellipse cx={-26} cy={-100} rx={26} ry={30} fill={hz('#C8B48A')} stroke={ink} strokeWidth={2.5} />
            <ellipse cx={16} cy={-102} rx={24} ry={28} fill={hz('#B8A27A')} stroke={ink} strokeWidth={2.5} />
            <path d="M -6 -134 L -4 -80" stroke={hz('#5A3A22')} strokeWidth={3} />
          </g>
        )}
        {leg(-36, G.RH, false)}{leg(58, G.RF, false)}
        {ropeLocal && <path d={`M 104 -132 Q ${(104 + ropeLocal[0]) / 2} ${Math.max(-132, ropeLocal[1]) + 26} ${ropeLocal[0]} ${ropeLocal[1]}`} stroke={hz('#6A4A2A')} strokeWidth={2.5} fill="none" />}
      </g>
    </g>
  );
};

/** A Canaan-type pariah dog (the native town and sheep dog of the region): sandy coat, pointed upright ears, tail curled over the
 *  back. `mode` trot | sniff | lie. Side view facing right (flip = left). Shoulder ≈ 0.55 m. */
export const Dog: React.FC<{x: number; y: number; ppm: number; t: number; mode?: 'trot' | 'sniff' | 'lie'; flip?: boolean; seed?: number; coat?: string; haze?: number; hazeColor?: string}> =
  ({x, y, ppm, t, mode = 'sniff', flip = false, seed = 2, coat = '#C9A878', haze = 0, hazeColor = '#C8D0D8'}) => {
  const hz = (c: string) => mixHex(c, hazeColor, haze);
  const k = ppm / 100, C = hz(coat), D = hz(mixHex(coat, '#3A2A1A', 0.35)), ink = hz(INK);
  const G = quadrupedGait(mode === 'trot' ? t : 0, 'trot', {hz: 2.2, size: 0.7, seed});
  const sniff = mode === 'sniff' ? (Math.sin(t * 9 + seed) > 0.6 ? 2 : 0) + 18 : 0;
  const tail = Math.sin(t * (mode === 'trot' ? 6 : 2) + seed) * 6;
  if (mode === 'lie') return (
    <g transform={`translate(${x} ${y}) scale(${k * (flip ? -1 : 1)} ${k})`}>
      <ellipse cx={0} cy={0} rx={46} ry={6} fill="#1A120A" opacity={0.3 * (1 - haze)} />
      <path d="M -40 -4 Q -44 -26 -20 -30 Q 10 -32 30 -24 Q 44 -18 42 -4 Z" fill={C} stroke={ink} strokeWidth={2.5} />
      <g transform={`rotate(${Math.sin(t * 0.5 + seed) * 3} 34 -22)`}>
        <path d="M 28 -22 Q 34 -40 50 -36 Q 62 -30 62 -22 Q 52 -16 36 -14 Z" fill={C} stroke={ink} strokeWidth={2.5} />
        <path d="M 34 -36 L 36 -50 L 44 -38 Z M 42 -38 L 46 -50 L 52 -36 Z" fill={C} stroke={ink} strokeWidth={2} />
        <circle cx={50} cy={-29} r={1.6} fill={ink} />
      </g>
      <path d={`M -40 -14 Q -54 ${-30 + tail} -44 -34`} stroke={C} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
  const leg = (lx: number, L: {swing: number; lift: number}) => {
    const a = (L.swing * Math.PI) / 180;
    return <path d={`M ${lx} -30 L ${lx + Math.sin(a) * 30} ${-L.lift * 0.5}`} stroke={C} strokeWidth={5.5} strokeLinecap="round" />;
  };
  return (
    <g transform={`translate(${x} ${y + G.bob * 0.3 * k}) scale(${k * (flip ? -1 : 1)} ${k})`}>
      <ellipse cx={0} cy={0} rx={40} ry={6} fill="#1A120A" opacity={0.28 * (1 - haze)} />
      {leg(-22, G.LH)}{leg(20, G.LF)}
      <path d="M -32 -50 Q -30 -60 -12 -60 Q 14 -60 28 -54 Q 34 -42 26 -30 Q 0 -28 -26 -32 Q -34 -38 -32 -50 Z" fill={C} stroke={ink} strokeWidth={2.4} strokeLinejoin="round" />
      <path d={`M -30 -52 Q -48 ${-70 + tail} -34 -74 Q -26 -70 -30 -58`} fill={C} stroke={ink} strokeWidth={2} />
      <g transform={`rotate(${sniff} 26 -52)`}>
        <path d="M 22 -54 Q 30 -72 44 -70 Q 58 -64 60 -54 Q 50 -48 34 -46 Z" fill={C} stroke={ink} strokeWidth={2.4} />
        <path d="M 28 -68 L 30 -84 L 38 -70 Z M 36 -70 L 42 -84 L 46 -68 Z" fill={C} stroke={ink} strokeWidth={2} />
        <circle cx={48} cy={-62} r={1.6} fill={ink} /><circle cx={60} cy={-55} r={2} fill={ink} />
        <path d="M 40 -52 Q 50 -48 58 -52" stroke={D} strokeWidth={2} fill="none" />
      </g>
      {leg(-16, G.RH)}{leg(26, G.RF)}
    </g>
  );
};

/** A flock drifting and grazing along a path (flockAt), drawn with the FigProps Sheep (sized by ppm). Far animals get the haze. */
export const Flock2D: React.FC<{g: Ground2D; t: number; n: number; path: [P2, P2]; seed?: number; speed?: number; spread?: [number, number]; wool?: string; hazeColor?: string}> =
  ({g, t, n, path, seed = 3, speed, spread, wool = '#EDE3CC', hazeColor = '#C8D0D8'}) => {
  const fl = flockAt(t, {n, path, seed, speed, spread}).sort((a, b) => b.Z - a.Z);
  return (
    <g>
      {fl.map((m) => {
        const s = toScreen(g, m.X, m.Z), hk = hazeAt(m.Z);
        return <g key={m.seed}><HazeTint k={hk} color={hazeColor}><Sheep x={s.x} y={s.y} ppm={s.ppm * 1.05} t={t} seed={m.seed} flip={m.dir < 0} graze={m.graze} wool={wool} /></HazeTint></g>;
      })}
    </g>
  );
};

/** Pigeons (rock doves) or sparrows pecking on the ground: walk-bob, peck, look up, a small hop now and then. */
export const Peckers2D: React.FC<{g: Ground2D; t: number; n: number; centre: P2; spread?: number; seed?: number; kind?: 'pigeon' | 'sparrow' | 'chicken'}> =
  ({g, t, n, centre, spread, seed = 9, kind = 'pigeon'}) => {
  const P = peckersAt(t, {n, centre, spread, seed}).sort((a, b) => b.Z - a.Z);
  const L = kind === 'chicken' ? 0.42 : kind === 'pigeon' ? 0.3 : 0.15;    // body length in metres
  const col = kind === 'pigeon' ? ['#8A8C96', '#6A6C76', '#5E7A6E'] : kind === 'sparrow' ? ['#8A6A4A', '#6A4E34', '#B8A080'] : ['#A85A2A', '#E8DCC8', '#3A2A20'];
  return (
    <g>
      {P.map((b) => {
        const s = toScreen(g, b.X, b.Z, b.hop), u = s.ppm * L / 30, c = col[b.seed % col.length];
        const hd = b.head;
        return (
          <g key={b.seed} transform={`translate(${s.x} ${s.y}) scale(${u * b.dir} ${u})`}>
            <ellipse cx={0} cy={1} rx={10} ry={2} fill="#1A120A" opacity={b.hop > 0 ? 0.1 : 0.25} />
            <path d="M -2 -2 L -3 2 M 3 -2 L 4 2" stroke="#C86A6A" strokeWidth={1.4} />
            <path d="M -14 -9 L -20 -13 L -18 -7 Z" fill={mixHex(c, '#000', 0.3)} />
            <ellipse cx={0} cy={-8} rx={13} ry={7} fill={c} stroke={INK} strokeWidth={1.2} />
            <path d="M -8 -10 Q 0 -14 8 -9" stroke={mixHex(c, '#000', 0.3)} strokeWidth={2} fill="none" />
            <g transform={`translate(10 -12) rotate(${hd * 70})`}>
              <circle cx={3} cy={-4} r={5} fill={kind === 'pigeon' ? '#6A6C78' : c} stroke={INK} strokeWidth={1.1} />
              <path d="M 7 -4 L 11 -3 L 7 -2 Z" fill={kind === 'chicken' ? '#E8B030' : '#3A3030'} />
              <circle cx={4} cy={-5} r={0.9} fill={INK} />
              {kind === 'chicken' && <path d="M 0 -9 Q 3 -13 6 -9" fill="#C82A2A" />}
            </g>
          </g>
        );
      })}
    </g>
  );
};

/** Birds in the sky (flocks wheeling). Shape by kind: gulls bent-wing M, pigeons pointed, swifts crescent, kites forked tail. */
export const SkyBirds: React.FC<{t: number; kind: BirdKind; n: number; centre: P2; radius: [number, number]; ppm: number; seed?: number; drift?: number; color?: string}> =
  ({t, kind, n, centre, radius, ppm, seed, drift, color}) => {
  const F = birdFlockAt(t, {kind, n, centre, radius, ppm, seed, drift});
  const B = BIRD[kind];
  return (
    <g>
      {F.map((b) => {
        const s = b.scale / 2, w = b.wing;            // half-span px
        const dir = Math.cos((b.heading * Math.PI) / 180) >= 0 ? 1 : -1;
        const col = color ?? B.color;
        if (s < 3.5) {   // a speck that still reads as a bird: a soft "m" that beats
          return <path key={b.i} d={`M ${b.x - s} ${b.y - w * s * 0.6} Q ${b.x - s * 0.4} ${b.y - s * 0.3} ${b.x} ${b.y} Q ${b.x + s * 0.4} ${b.y - s * 0.3} ${b.x + s} ${b.y - w * s * 0.6}`} stroke={kind === 'gull' ? '#4A4A4E' : B.tip} strokeWidth={Math.max(1, s * 0.4)} fill="none" strokeLinecap="round" />;
        }
        const tipY = -w * s * 0.7, wristY = -w * s * 0.35 + (kind === 'gull' ? s * 0.12 : 0);
        return (
          <g key={b.i} transform={`translate(${b.x} ${b.y}) scale(${dir} 1)`}>
            <path d={`M ${-s} ${tipY} Q ${-s * 0.55} ${wristY - s * 0.1} ${-s * 0.42} ${wristY} Q ${-s * 0.2} ${-s * 0.05} 0 0 Q ${s * 0.2} ${-s * 0.05} ${s * 0.42} ${wristY} Q ${s * 0.55} ${wristY - s * 0.1} ${s} ${tipY} Q ${s * 0.5} ${wristY + s * 0.22} 0 ${s * 0.12} Q ${-s * 0.5} ${wristY + s * 0.22} ${-s} ${tipY} Z`}
              fill={col} stroke={INK} strokeWidth={Math.max(0.6, s * 0.06)} strokeLinejoin="round" />
            {kind === 'gull' && <path d={`M ${-s} ${tipY} L ${-s * 0.78} ${tipY + s * 0.06} M ${s} ${tipY} L ${s * 0.78} ${tipY + s * 0.06}`} stroke={B.tip} strokeWidth={Math.max(1, s * 0.12)} strokeLinecap="round" />}
            <ellipse cx={s * 0.08} cy={s * 0.06} rx={s * 0.28} ry={s * 0.09} fill={col} stroke={INK} strokeWidth={Math.max(0.5, s * 0.05)} />
            {kind === 'kite' && <path d={`M ${-s * 0.18} ${s * 0.06} L ${-s * 0.42} ${-s * 0.02} L ${-s * 0.36} ${s * 0.1} L ${-s * 0.42} ${s * 0.18} Z`} fill={col} stroke={INK} strokeWidth={0.8} />}
          </g>
        );
      })}
    </g>
  );
};

/* =============================================== passive movers =============================================== */
/** Oven / hearth / altar smoke: soft blurred puffs rising and drifting with the wind (never hard ellipses — owner lesson). */
export const SmokePlume: React.FC<{x: number; y: number; ppm: number; t: number; seed?: number | string; wind?: number; color?: string; strength?: number; count?: number}> =
  ({x, y, ppm, t, seed = 'sm', wind = 0.6, color = '#D8D0C4', strength = 1, count = 12}) => {
  const id = `smk${React.useId().replace(/:/g, '')}`;
  const P = thermalParticles({seed, t, x, y, count, life: 4.5, rise: 0.35 * ppm, curl: 0.4 * ppm, spread: 0.08 * ppm, grow: 3.2, size: 0.12 * ppm, wind: wind * ppm * 0.012});
  return (
    <g filter={`url(#${id})`} opacity={0.55 * strength}>
      <defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={Math.max(1.2, ppm * 0.05)} /></filter></defs>
      {P.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={color} opacity={p.alpha * 0.7} />)}
    </g>
  );
};

/** Laundry on a line between two points (screen px): cloths hang from the sagging line and swing/flutter in the wind, base-to-tip,
 *  gusts arriving at the left cloth first (travelling gusts). Natural-dye colours. */
export const Laundry: React.FC<{a: P2; b: P2; ppm: number; t: number; wind?: Wind; seed?: number; colors?: string[]; n?: number}> =
  ({a, b, ppm, t, wind, seed = 4, colors = ['#E8DFCC', '#9A4A34', '#5E6E82', '#CDBE9E', '#B89A50'], n = 4}) => {
  const W = wind ?? makeWind({mean: 1.2, gustFactor: 1.6, seed});
  const sag = 0.18 * ppm;
  const lineY = (u: number) => a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * sag;
  return (
    <g>
      <path d={`M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + sag * 2} ${b[0]} ${b[1]}`} stroke={INK} strokeWidth={Math.max(0.8, ppm * 0.012)} fill="none" />
      {Array.from({length: n}).map((_, i) => {
        const u0 = 0.12 + (i / n) * 0.8 + (h01(seed, i) - 0.5) * 0.06, u1 = u0 + 0.12 + h01(seed, 10 + i) * 0.05;
        const x0 = a[0] + (b[0] - a[0]) * u0, x1 = a[0] + (b[0] - a[0]) * u1;
        const hgt = (0.45 + h01(seed, 20 + i) * 0.4) * ppm;
        const bend = W.bend(t, x0, 1, 1.4) * 0.9;                       // degrees at the tip
        const flut = Math.sin(t * 7 + i * 1.7 + x0 * 0.02) * W.gust(t, x0) * 0.05 * hgt;
        const dx = Math.sin((bend * Math.PI) / 180) * hgt + flut;
        const c = colors[(i + seed) % colors.length];
        const y0 = lineY(u0), y1 = lineY(u1);
        return (
          <path key={i} d={`M ${x0} ${y0} L ${x1} ${y1} Q ${x1 + dx * 0.4} ${y1 + hgt * 0.5} ${x1 + dx} ${y1 + hgt * Math.cos((bend * Math.PI) / 180)} L ${x0 + dx} ${y0 + hgt * 0.96 * Math.cos((bend * Math.PI) / 180)} Q ${x0 + dx * 0.4} ${y0 + hgt * 0.5} ${x0} ${y0} Z`}
            fill={c} stroke={INK} strokeWidth={Math.max(0.6, ppm * 0.01)} strokeLinejoin="round" />
        );
      })}
    </g>
  );
};

/** A stall awning: cloth stretched from a wall/beam (a, b) to two poles; the free front edge ripples with gusts. */
export const Awning: React.FC<{a: P2; b: P2; drop: number; depthPx: number; t: number; color?: string; stripe?: string; wind?: Wind; seed?: number; ppm: number}> =
  ({a, b, drop, depthPx, t, color = '#C9B08A', stripe = '#8A3A2A', wind, seed = 6, ppm}) => {
  const W = wind ?? makeWind({mean: 1.0, seed});
  const n = 10, edge: P2[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n, x = a[0] + (b[0] - a[0]) * u;
    const g = W.gust(t, x);
    edge.push([x, a[1] + (b[1] - a[1]) * u + drop + depthPx + Math.sin(t * 5.5 + u * 7 + seed) * g * 0.025 * ppm + Math.sin(u * Math.PI) * 0.06 * ppm]);
  }
  const d = `M ${a[0]} ${a[1]} L ${b[0]} ${b[1]} L ${edge[n][0]} ${edge[n][1]} ` + edge.slice().reverse().map((p) => `L ${p[0]} ${p[1]}`).join(' ') + ' Z';
  const scal = edge.map((p, i) => i % 2 ? `Q ${p[0]} ${p[1] + 0.06 * ppm} ` : `${p[0]} ${p[1]} `).join('');
  return (
    <g>
      <path d={d} fill={color} stroke={INK} strokeWidth={Math.max(0.8, ppm * 0.014)} strokeLinejoin="round" />
      {[0.33, 0.66].map((u) => <path key={u} d={`M ${a[0] + (b[0] - a[0]) * u} ${a[1] + (b[1] - a[1]) * u} L ${edge[Math.round(u * n)][0]} ${edge[Math.round(u * n)][1]}`} stroke={stripe} strokeWidth={0.08 * ppm} opacity={0.75} />)}
      <path d={`M ${edge[0][0]} ${edge[0][1]} ${scal}`} fill="none" stroke={mixHex(color, '#1A120A', 0.3)} strokeWidth={Math.max(0.6, ppm * 0.01)} opacity={0.5} />
      {[edge[0], edge[n]].map((p, i) => <line key={i} x1={p[0]} y1={p[1]} x2={p[0]} y2={p[1] + 1.6 * ppm} stroke="#6A4A2A" strokeWidth={Math.max(1, 0.06 * ppm)} />)}
    </g>
  );
};

/** A lamp-lit window or doorway at dusk/night: warm glow that breathes with a flame flicker (never a big disc). */
export const WindowGlow: React.FC<{x: number; y: number; w: number; h: number; t: number; seed?: number; on?: number}> = ({x, y, w, h, t, seed = 1, on = 1}) => {
  const f = 0.85 + 0.12 * Math.sin(t * 7.3 + seed) * Math.sin(t * 3.1 + seed * 2) + 0.05 * Math.sin(t * 17 + seed);
  return (
    <g opacity={on}>
      <rect x={x - w * 0.6} y={y - h * 0.4} width={w * 2.2} height={h * 1.8} rx={w} fill="#FFB860" opacity={0.12 * f} />
      <rect x={x} y={y} width={w} height={h} fill="#F2B060" opacity={0.85 * f} />
      <rect x={x} y={y + h * 0.55} width={w} height={h * 0.45} fill="#C8783A" opacity={0.5} />
    </g>
  );
};

/* =============================================== boats =============================================== */
/** Waves in "300 px per metre" units for buoyancy() — a calm lake (≈ 10 cm swell) and a breezy one. */
export const LAKE_WAVES: Record<'calm' | 'breeze', Wave[]> = {
  calm: [{amp: 30, length: 2400}, {amp: 12, length: 900, phase: 1.3}, {amp: 5, length: 360, phase: 2.1, dir: -1}],
  breeze: [{amp: 60, length: 3000, steep: 0.5}, {amp: 26, length: 1200, phase: 0.7}, {amp: 10, length: 450, phase: 2.6, dir: -1}],
};

/** A 1st-century Sea of Galilee fishing boat (the Ginosar boat: 8.3 × 2.3 m, ≈ 1.3 m deep, mortise-and-tenon cedar/oak hull, a mast
 *  with a square sail, a steering oar at the stern quarter, four oars; Magdala mosaic). Side view, bow to the RIGHT (`flip` = left).
 *  `X` world position (m) is only used for the wave phase. Sits IN the water: the hull is clipped at the waterline, a foam lip at the
 *  bow, a soft reflection, and (if `speed` > 0) a Kelvin wake (19.5°) squashed by perspective (camH/Z). */
export const GalileeBoat: React.FC<{x: number; y: number; ppm: number; t: number; X: number; Z: number; camH?: number; speed?: number; flip?: boolean;
  sail?: 'set' | 'furled' | 'none'; oars?: boolean; crew?: ExtraSpec[]; waves?: Wave[]; seed?: number; haze?: number; hazeColor?: string; water?: string;
  /** opt-in (Ultra T16): how the boat sits, from `floatAt()` in src/engine/physics/Float.ts (metres down, degrees bow-down), in
   *  place of the old slow bob. Give floatAt the same `wind` and seed as the <PremiumWater> the boat is on. */
  motion?: {heave: number; pitch: number}}> =
  ({x, y, ppm, t, X, Z, camH = 1.6, speed = 0, flip = false, sail = 'set', oars = false, crew = [], waves = LAKE_WAVES.calm, seed = 1, haze = 0, hazeColor = '#C8D0D8', water = '#4E7A86', motion}) => {
  const id = `bt${React.useId().replace(/:/g, '')}`;
  const hz = (c: string) => mixHex(c, hazeColor, haze);
  const k = ppm / 100;             // cm units
  const B = motion ? {y: motion.heave * 300, rot: motion.pitch} : buoyancy({x: X * 300, t, waves, baseY: 0, length: 8.3 * 300});
  const heave = (B.y / 300) * 100, rot = B.rot * (flip ? -1 : 1);
  const sx = flip ? -1 : 1, ink = hz(INK);
  const hull = hz('#6A4A30'), hullL = hz('#8A6644'), wale = hz('#3A2818');
  // hull profile in cm (bow at +415, stern at −415), freeboard ≈ 55 cm above the waterline, keel ≈ 70 cm below
  const H = 'M -430 -70 Q -420 -40 -380 0 L 360 0 Q 410 -10 440 -78 L 426 -84 Q 400 -40 350 -40 L -360 -40 Q -400 -40 -414 -76 Z';
  const sideP = 'M -420 -112 Q -404 -40 -360 -2 Q -360 40 -300 64 L 280 64 Q 360 44 384 -2 Q 424 -46 442 -118 Q 300 -84 0 -84 Q -300 -84 -420 -112 Z';
  const wakeLen = speed > 0 ? Math.min(14, 4 + speed * 4) : 0;   // m of visible wake
  const persp = camH / Math.max(1, Z);                           // lateral spread → vertical squash on screen
  const crewX = [-300, -120, 60, 220];
  return (
    <g>
      {/* wake: two Kelvin arms from the bow + a turbulent strip behind the stern (drawn under the hull) */}
      {wakeLen > 0 && (
        <g opacity={0.75 * (1 - haze)}>
          {[1, -1].map((side) => {
            const pts: string[] = [];
            for (let i = 0; i <= 12; i++) {
              const d = (i / 12) * wakeLen, lat = d * Math.tan((19.5 * Math.PI) / 180) * side;
              const px = x + sx * (4.2 - d) * ppm, py = y + lat * persp * ppm * 0.9 + Math.sin(t * 3 + i) * 0.4;
              pts.push(`${i ? 'L' : 'M'} ${px} ${py}`);
            }
            return <path key={side} d={pts.join(' ')} stroke="#F4F2EC" strokeWidth={Math.max(0.6, 0.05 * ppm)} fill="none" opacity={0.65} strokeDasharray={`${0.4 * ppm} ${0.25 * ppm}`} strokeDashoffset={-t * speed * ppm} />;
          })}
          <path d={`M ${x - sx * 4 * ppm} ${y} Q ${x - sx * (4 + wakeLen * 0.5) * ppm} ${y + 0.05 * ppm} ${x - sx * (4 + wakeLen * 0.8) * ppm} ${y}`} stroke="#E8EEEE" strokeWidth={0.18 * ppm * persp * 4} opacity={0.35} fill="none" />
        </g>
      )}
      {/* reflection: the hull mirrored, darker, broken by ripples */}
      <g transform={`translate(${x} ${y + heave * k}) scale(${k * sx} ${-k * 0.55}) rotate(${-B.rot})`} opacity={0.22 * (1 - haze)}>
        <path d={sideP} fill={hz('#2A1E14')} />
      </g>
      <defs><clipPath id={id}><rect x={x - 6 * ppm} y={y - 12 * ppm} width={12 * ppm} height={12 * ppm + heave * k} /></clipPath></defs>
      <g clipPath={`url(#${id})`}>
        <g transform={`translate(${x} ${y + heave * k}) rotate(${rot}) scale(${k * sx} ${k})`}>
          {/* mast + sail */}
          {sail !== 'none' && <line x1={40} y1={-70} x2={40} y2={-660} stroke={ink} strokeWidth={14} strokeLinecap="round" />}
          {sail !== 'none' && <line x1={40} y1={-70} x2={40} y2={-660} stroke={hz('#8A6A44')} strokeWidth={8} strokeLinecap="round" />}
          {sail === 'set' && (() => {
            const belly = 26 + Math.sin(t * 0.9 + seed) * 6;
            return (
              <g>
                <line x1={-150} y1={-600} x2={230} y2={-600} stroke={ink} strokeWidth={10} strokeLinecap="round" />
                <path d={`M -140 -598 L 220 -598 Q ${226 + belly} -400 214 -230 L -134 -230 Q ${-130 + belly * 0.6} -420 -140 -598 Z`} fill={hz('#E8DCC0')} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
                {[-60, 40, 140].map((bx) => <path key={bx} d={`M ${bx} -596 Q ${bx + belly * 0.7} -420 ${bx + 4} -232`} stroke={hz('#BFAE8A')} strokeWidth={4} fill="none" />)}
                <path d="M -134 -230 L -300 -50 M 214 -230 L 360 -50" stroke={ink} strokeWidth={2.5} />
              </g>
            );
          })()}
          {sail === 'furled' && <g><line x1={-130} y1={-560} x2={210} y2={-560} stroke={ink} strokeWidth={10} /><path d="M -120 -560 Q 40 -530 200 -560 L 200 -548 Q 40 -515 -120 -548 Z" fill={hz('#D8CCB0')} stroke={ink} strokeWidth={4} /></g>}
          {/* crew (true-proportion figures from the waist up, sitting/standing in the hull) */}
          {crew.slice(0, 4).map((c, i) => (
            <g key={i} transform={`translate(${crewX[i]} -70)`}>
              <FarPerson x={0} y={60} H={150 * (c.heightM / 1.7)} spec={c} face={i % 2 ? (flip ? -1 : 1) : 0} t={t} seed={seed * 10 + i} haze={0} />
            </g>
          ))}
          {/* hull: planking, wale, stem + stern posts */}
          <path d={sideP} fill={hull} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
          <path d="M -404 -92 Q -300 -68 0 -68 Q 300 -68 426 -96" stroke={wale} strokeWidth={14} fill="none" />
          {[-40, -10, 20].map((dy) => <path key={dy} d={`M -380 ${dy} Q 0 ${dy + 18} 400 ${dy - 14}`} stroke={hullL} strokeWidth={3} fill="none" opacity={0.7} />)}
          <path d="M 440 -112 Q 458 -150 444 -178" stroke={ink} strokeWidth={12} fill="none" strokeLinecap="round" />
          <path d="M -418 -108 Q -444 -150 -424 -186" stroke={ink} strokeWidth={12} fill="none" strokeLinecap="round" />
          <circle cx={384} cy={-52} r={10} fill={hz('#E8DCC0')} stroke={ink} strokeWidth={3} />
          {/* steering oar at the stern quarter */}
          <path d="M -360 -120 L -470 120" stroke={ink} strokeWidth={10} strokeLinecap="round" />
          <path d="M -452 80 L -486 150 L -462 160 L -436 94 Z" fill={hz('#8A6A44')} stroke={ink} strokeWidth={4} />
          {oars && [-200, -60, 80, 220].map((ox, i) => {
            const ph = (t * 0.55 + i * 0.02) % 1, a = Math.sin(ph * Math.PI * 2) * 22;
            return <path key={ox} d={`M ${ox} -60 L ${ox + Math.sin((a * Math.PI) / 180) * 260} 150`} stroke={ink} strokeWidth={7} strokeLinecap="round" />;
          })}
        </g>
      </g>
      {/* the waterline: foam lip, brightest at the bow, a little wave climbing the hull */}
      <path d={`M ${x - sx * 4.0 * ppm} ${y + heave * k + 0.02 * ppm} Q ${x} ${y + heave * k + 0.06 * ppm} ${x + sx * 4.1 * ppm} ${y + heave * k - 0.02 * ppm}`}
        stroke="#F4F4EE" strokeWidth={Math.max(0.8, 0.06 * ppm)} fill="none" opacity={0.7 * (1 - haze)} strokeLinecap="round" />
      {speed > 0 && <ellipse cx={x + sx * 4.15 * ppm} cy={y + heave * k} rx={0.35 * ppm} ry={0.08 * ppm} fill="#F8F8F4" opacity={0.7 * (1 - haze)} />}
      <path d={`M ${x - sx * 4.2 * ppm} ${y + heave * k + 0.1 * ppm} L ${x + sx * 4.2 * ppm} ${y + heave * k + 0.1 * ppm}`} stroke={water} strokeWidth={0.12 * ppm} opacity={0.5} />
    </g>
  );
};

/** Nets hung to dry on a rack of poles (Mark 1:19 mending nets): a sagging mesh that breathes in the wind, floats on the top rope,
 *  stone/lead sinkers along the bottom. a, b = the two pole tops (screen px). */
export const NetRack: React.FC<{a: P2; b: P2; ppm: number; t: number; wind?: Wind; seed?: number}> = ({a, b, ppm, t, wind, seed = 3}) => {
  const W = wind ?? makeWind({mean: 1.0, seed});
  const H = 1.4 * ppm, n = 12, sag = 0.12 * ppm;
  const top = (u: number): P2 => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * sag];
  const sway = (u: number) => Math.sin(t * 1.4 + u * 4 + seed) * W.gust(t, top(u)[0]) * 0.05 * ppm + 0.03 * ppm * Math.sin(t * 0.6 + u * 2);
  const bot = (u: number): P2 => [top(u)[0] + sway(u), top(u)[1] + H * (0.9 + 0.08 * Math.sin(u * 9 + seed))];
  const mesh: string[] = [];
  for (let i = 0; i <= n; i++) { const u = i / n, p = top(u), q = bot(u); mesh.push(`M ${p[0]} ${p[1]} Q ${(p[0] + q[0]) / 2 + sway(u) * 0.5} ${(p[1] + q[1]) / 2} ${q[0]} ${q[1]}`); }
  for (let j = 1; j < 6; j++) { const v = j / 6; mesh.push(Array.from({length: n + 1}, (_, i) => { const u = i / n, p = top(u), q = bot(u); return `${i ? 'L' : 'M'} ${p[0] + (q[0] - p[0]) * v} ${p[1] + (q[1] - p[1]) * v}`; }).join(' ')); }
  const sw = Math.max(0.5, 0.012 * ppm);
  return (
    <g>
      {[a, b].map((p, i) => <g key={i}><line x1={p[0]} y1={p[1] - 0.1 * ppm} x2={p[0] + (i ? 0.05 : -0.05) * ppm} y2={p[1] + 1.75 * ppm} stroke={INK} strokeWidth={0.08 * ppm + 2} /><line x1={p[0]} y1={p[1] - 0.1 * ppm} x2={p[0] + (i ? 0.05 : -0.05) * ppm} y2={p[1] + 1.75 * ppm} stroke="#7A5A3A" strokeWidth={0.08 * ppm} /></g>)}
      <path d={`M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + sag * 2} ${b[0]} ${b[1]}`} stroke="#5A4A34" strokeWidth={sw * 2.5} fill="none" />
      <path d={mesh.join(' ')} stroke="#6A5A40" strokeWidth={sw} fill="none" opacity={0.85} />
      {Array.from({length: n + 1}).map((_, i) => { const p = top(i / n); return <ellipse key={`f${i}`} cx={p[0]} cy={p[1] + sw * 2} rx={0.05 * ppm} ry={0.03 * ppm} fill="#C8A86A" stroke={INK} strokeWidth={sw * 0.6} />; })}
      {Array.from({length: n + 1}).map((_, i) => { const q = bot(i / n); return <circle key={`s${i}`} cx={q[0]} cy={q[1]} r={0.03 * ppm} fill="#4A4A4A" />; })}
    </g>
  );
};

/** Slow cloud drift for any sky layer: returns a px offset for depth-layer `k` (0 far … 1 near). Clouds move ≈ 5–15 m/s at 1–3 km,
 *  i.e. a few px per second on screen — never a visible slide. */
export const cloudDrift = (t: number, k = 0.5, wind = 1) => t * (2 + 6 * k) * wind;

export type {Walker, StandingGroup};

/** A fishing boat PULLED UP on the beach (round 2, 2026-12-18): the same 8.3 m Galilee hull (Ginosar boat proportions) resting on
 *  its keel in the sand, heeled over a little onto the bilge, no water clip, with its contact shadow, the wet dark sand under the
 *  stern, the steering oar lying in the sand, a coil of rope and a basket aboard. x,y = keel midpoint on the sand. */
export const BeachedBoat: React.FC<{x: number; y: number; ppm: number; flip?: boolean; heel?: number; haze?: number; hazeColor?: string}> =
  ({x, y, ppm, flip = false, heel = 5, haze = 0, hazeColor = '#C8D0D8'}) => {
  const hz = (c: string) => mixHex(c, hazeColor, haze);
  const k = ppm / 100, sx = flip ? -1 : 1, ink = hz(INK);
  const sideP = 'M -420 -112 Q -404 -40 -360 -2 Q -360 40 -300 64 L 280 64 Q 360 44 384 -2 Q 424 -46 442 -118 Q 300 -84 0 -84 Q -300 -84 -420 -112 Z';
  return (
    <g>
      {/* soft contact shadow and wet sand under the stern (it was dragged up from the water) */}
      <ellipse cx={x} cy={y + 0.05 * ppm} rx={4.6 * ppm} ry={0.32 * ppm} fill="#1A120A" opacity={0.28 * (1 - haze)} />
      <ellipse cx={x - sx * 3.2 * ppm} cy={y + 0.1 * ppm} rx={1.6 * ppm} ry={0.18 * ppm} fill="#8A7458" opacity={0.35 * (1 - haze)} />
      {/* drag furrow from the waterline to the keel */}
      <path d={`M ${x - sx * 4.2 * ppm} ${y - 0.02 * ppm} L ${x - sx * 7 * ppm} ${y - 0.22 * ppm}`} stroke="#9A8462" strokeWidth={0.12 * ppm} opacity={0.4} strokeLinecap="round" />
      <g transform={`translate(${x} ${y - 0.64 * ppm}) rotate(${heel * sx}) scale(${k * sx} ${k})`}>
        <path d={sideP} fill={hz('#6A4A30')} stroke={ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -404 -92 Q -300 -68 0 -68 Q 300 -68 426 -96" stroke={hz('#3A2818')} strokeWidth={14} fill="none" />
        {[-40, -10, 20, 46].map((dy) => <path key={dy} d={`M -380 ${dy} Q 0 ${dy + 18} 400 ${dy - 14}`} stroke={hz('#8A6644')} strokeWidth={3} fill="none" opacity={0.7} />)}
        {/* a dry band above the old waterline (sun-bleached) and dark wet wood below it */}
        <path d="M -360 -2 Q 0 6 384 -2 L 384 10 Q 0 18 -356 10 Z" fill={hz('#4A3220')} opacity={0.55} />
        <path d="M 440 -112 Q 458 -150 444 -178" stroke={ink} strokeWidth={12} fill="none" strokeLinecap="round" />
        <path d="M -418 -108 Q -444 -150 -424 -186" stroke={ink} strokeWidth={12} fill="none" strokeLinecap="round" />
        <circle cx={384} cy={-52} r={10} fill={hz('#E8DCC0')} stroke={ink} strokeWidth={3} />
        {/* gear aboard: a basket and a coil of rope just showing over the gunwale */}
        <path d="M -120 -84 Q -120 -132 -60 -134 Q 0 -132 0 -84 Z" fill={hz('#B08A52')} stroke={ink} strokeWidth={4} />
        <ellipse cx={140} cy={-90} rx={50} ry={14} fill="none" stroke={hz('#6A5232')} strokeWidth={9} />
        {/* the mast un-stepped and laid along the boat */}
        <line x1={-360} y1={-104} x2={330} y2={-112} stroke={ink} strokeWidth={16} strokeLinecap="round" />
        <line x1={-360} y1={-104} x2={330} y2={-112} stroke={hz('#8A6A44')} strokeWidth={9} strokeLinecap="round" />
      </g>
      {/* the steering oar lies in the sand beside the stern */}
      <path d={`M ${x - sx * 4.4 * ppm} ${y + 0.25 * ppm} L ${x - sx * 1.6 * ppm} ${y + 0.38 * ppm}`} stroke={ink} strokeWidth={0.1 * ppm} strokeLinecap="round" />
      <path d={`M ${x - sx * 4.4 * ppm} ${y + 0.25 * ppm} L ${x - sx * 1.6 * ppm} ${y + 0.38 * ppm}`} stroke={hz('#8A6A44')} strokeWidth={0.06 * ppm} strokeLinecap="round" />
      <path d={`M ${x - sx * 4.4 * ppm} ${y + 0.16 * ppm} l ${-sx * 0.9 * ppm} ${0.02 * ppm} l ${sx * 0.05 * ppm} ${0.2 * ppm} l ${sx * 0.9 * ppm} ${-0.02 * ppm} Z`} fill={hz('#8A6A44')} stroke={ink} strokeWidth={Math.max(1, 0.03 * ppm)} />
    </g>
  );
};
