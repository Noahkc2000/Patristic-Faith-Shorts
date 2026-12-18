/* LivingWorldTest — QA comp for the living-world kit (2026-12-18). Three 6-second scenes:
   1. a Judean town market, morning, medium shot: two people talk in front, life goes on behind (walkers in counter-crosses and
      small groups, a led donkey, stalls with awnings, pigeons, a dog, oven smoke, laundry, swifts, the town climbing the hill);
   2. the Sea of Galilee shore, morning: two fishermen talk on the sand while a fishing boat sails across behind them (buoyancy,
      wake, crew), gulls, nets drying, premium water with glitter, cat's-paws and swash, the Golan escarpment reflected;
   3. a garden with a rock-cut tomb at dawn: the planner says QUIET — no extras, only two sparrows and a pair of swifts.
   The small line at the top of each scene prints the planner's decision (QA only). */
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, Easing, interpolate} from 'remotion';
import {CharacterStyleContext} from '../../characters/Person';
import {ground2D, toScreen, hazeAt, mixHex, h01, visibleX, type Ground2D} from './Ground2D';
import {planDensity, describePlan, pickRole} from './Density';
import {extraFor, type ExtraSpec} from './Extras';
import {planCrossers, planGroup, rigSpeed, type P2, type WalkPath} from './LifePlan';
import {Walkers2D, StandingGroup2D, Extra2D, Donkey, Dog, Peckers2D, SkyBirds, SmokePlume, Awning, GalileeBoat, NetRack, BeachedBoat, LAKE_WAVES, cloudDrift} from './BackgroundLife';
import {PremiumWater, WATER_PALETTES, WaterContact} from './PremiumWater';
import {World3DStage, ground3D, walkers3D, group3D, groupPlans, place3D, House3D, Stall3D, Awning3D, Terrace3D, WearDecal, type House3DSpec} from './World3D';
import {InkBox, Hills, type V3, type Char3} from '../Stylized3DEnvironment';
import {PaintedSky, PaintedWorld, paintedRig, PAINTED_PRESETS} from '../PaintedLight';
import {CanopyTree, FarRange} from '../NatureKit';
import {PeriodTown, planTown, House2D, Cypress2D, Stall2D, smoothBlob, type HouseSpec} from './PeriodTown';
import {TexPath} from '../../components/Tex';
import {HillsideTomb2D, OliveTree2D, TerraceWall2D, Footpath2D} from './Garden2D';

const FPS = 30, SCENE = 180;
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const, hands: 'defined' as const, handModel: 'true' as const, handSize: 1.15, arms: 'real' as const};
const INK = '#1B1611';
const ease = Easing.bezier(0.45, 0, 0.55, 1);
export const truck = (t: number, a: number, b: number, dur = 6) => a + (b - a) * ease(Math.min(1, Math.max(0, t / dur)));

/* ------------------------------------------------ shared pieces ------------------------------------------------ */
const Sky: React.FC<{top: string; mid: string; low: string; horizon: number; t: number; clouds?: number; cloudCol?: string; seed?: number}> = ({top, mid, low, horizon, t, clouds = 4, cloudCol = '#FFFFFF', seed = 1}) => {
  const id = React.useId().replace(/:/g, '');
  return (
    <g>
      <defs>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="0" y2={horizon} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={top} /><stop offset="0.62" stopColor={mid} /><stop offset="1" stopColor={low} />
        </linearGradient>
        <filter id={`c${id}`} x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="7" /></filter>
      </defs>
      <rect x={0} y={0} width={1080} height={horizon + 4} fill={`url(#s${id})`} />
      <g filter={`url(#c${id})`}>
        {Array.from({length: clouds}, (_, i) => {
          const k = h01(seed, i), y = 120 + k * (horizon - 360), w = 220 + h01(seed, 10 + i) * 260;
          const x = ((h01(seed, 20 + i) * 1500 + cloudDrift(t, 0.3 + k * 0.5)) % 1500) - 240;
          return (
            <g key={i} opacity={0.75}>
              <ellipse cx={x} cy={y} rx={w / 2} ry={w * 0.09} fill={cloudCol} />
              <ellipse cx={x - w * 0.15} cy={y - w * 0.07} rx={w * 0.22} ry={w * 0.1} fill={cloudCol} />
              <ellipse cx={x + w * 0.14} cy={y - w * 0.05} rx={w * 0.18} ry={w * 0.08} fill={cloudCol} />
              <ellipse cx={x} cy={y + w * 0.03} rx={w * 0.42} ry={w * 0.04} fill={mixHex(cloudCol, '#8A9AB0', 0.35)} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

/** ground plane from the horizon down, colour by distance (aerial perspective) */
const GroundFill: React.FC<{g: Ground2D; near: string; far: string}> = ({g, near, far}) => {
  const id = React.useId().replace(/:/g, '');
  return (
    <g>
      <defs><linearGradient id={`g${id}`} x1="0" y1={g.horizon} x2="0" y2={1920} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={far} /><stop offset="0.25" stopColor={mixHex(far, near, 0.7)} /><stop offset="1" stopColor={near} /></linearGradient></defs>
      <rect x={0} y={g.horizon} width={1080} height={1920 - g.horizon} fill={`url(#g${id})`} />
    </g>
  );
};

/** flagstone paving drawn in true perspective: every near stone its own polygon with its own tone (worn limestone slabs), joints
 *  that thin with distance, a real stone texture over it, a smoother darker WEAR TRACK where feet and hooves pass, grime in the
 *  joints and at the walls. Far rows become joint lines only (detail by distance, DETAIL_AT_DISTANCE.md). */
const Paving: React.FC<{g: Ground2D; Z0: number; Z1: number; X0: number; X1: number; col: string; seed?: number; wear?: [number, number][]}> = ({g, Z0, Z1, X0, X1, col, seed = 3, wear}) => {
  const out: React.ReactNode[] = [];
  const tones = ['#C8B590', '#BCA984', '#D2C29E', '#B8A27C', '#C4B08A', '#CDBC96'];
  let Z = Z0, r = 0;
  const wearAt = (X: number, Z: number) => (wear ?? []).reduce((m, [wx, wz]) => Math.max(m, Math.exp(-((X - wx) ** 2) / 3) * Math.exp(-((Z - wz) ** 2) / 260)), 0);
  while (Z < Z1 && r < 60) {
    const step = 0.55 + h01(seed, r) * 0.35, Zn = Z + step * (1 + Z / 30);
    const a = toScreen(g, X0, Z), b = toScreen(g, X1, Z);
    const near = a.ppm > 60;
    const w = 0.7 + h01(seed, 100 + r) * 0.4;
    let i = 0;
    for (let X = X0 + (r % 2) * w * 0.5; X < X1; X += w * (1 + Z / 40), i++) {
      const X2 = Math.min(X1, X + w * (1 + Z / 40));
      const p = toScreen(g, X, Z), q = toScreen(g, X, Zn), p2 = toScreen(g, X2, Z), q2 = toScreen(g, X2, Zn);
      if (Math.max(p.x, p2.x) < -40 || Math.min(p.x, p2.x) > 1120) continue;
      if (near) {
        // a slab: inset from the joint, slightly irregular corners, its own tone; worn slabs smoother and darker
        const k = 0.06 * p.ppm, jit = (n: number) => (h01(seed + r, i * 7 + n) - 0.5) * 0.05 * p.ppm;
        const wr = wearAt((X + X2) / 2, (Z + Zn) / 2);
        const tone = mixHex(tones[(i * 3 + r * 5 + seed) % tones.length], '#8E7C60', 0.35 * wr);
        const d = `M ${p.x + k + jit(0)} ${p.y - k * 0.3} L ${p2.x - k + jit(1)} ${p2.y - k * 0.3} L ${q2.x - k * 0.6 + jit(2)} ${q2.y + k * 0.25} L ${q.x + k * 0.6 + jit(3)} ${q.y + k * 0.25} Z`;
        out.push(<path key={`s${r}_${i}`} d={d} fill={tone} />);
        // a lit front edge (the key light rakes the slight bevel) and a chip now and then
        out.push(<line key={`e${r}_${i}`} x1={q.x + k} y1={q.y + k * 0.3} x2={q2.x - k} y2={q2.y + k * 0.3} stroke="#E6D8B8" strokeWidth={Math.max(0.6, 0.02 * p.ppm)} opacity={0.5 - 0.3 * wr} />);
        if (h01(seed + 9, r * 31 + i) < 0.18) { const c = toScreen(g, X + (X2 - X) * 0.3, Z + (Zn - Z) * 0.5); out.push(<path key={`c${r}_${i}`} d={`M ${c.x} ${c.y} l ${0.12 * c.ppm} ${0.01 * c.ppm} l ${-0.04 * c.ppm} ${0.03 * c.ppm} Z`} fill="#8A7A5E" opacity={0.6} />); }
      }
      out.push(<line key={`v${r}_${i}`} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={col} strokeWidth={Math.max(0.3, 0.03 * p.ppm)} opacity={near ? 0.8 : 0.45} />);
    }
    out.push(<line key={`h${r}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={col} strokeWidth={Math.max(0.4, 0.035 * a.ppm)} opacity={near ? 0.85 : 0.55} />);
    Z = Zn; r++;
  }
  const top = toScreen(g, 0, Z1).y, bot = 1920;
  const box = `M 0 ${top} H 1080 V ${bot} H 0 Z`;
  return (
    <g>
      {out}
      <TexPath d={box} name="stone_grey" s={0.6} o={0.2} blend="multiply" />
      <TexPath d={box} name="grime" s={1.2} o={0.18} blend="multiply" />
    </g>
  );
};

const PlanLabel: React.FC<{text: string}> = ({text}) => (
  <text x={24} y={44} fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={22} fill="#FFFFFF" stroke="#000" strokeWidth={4} paintOrder="stroke">{text.length > 90 ? text.slice(0, 88) + '…' : text}</text>
);

/** a crossing path exactly as wide as the frame at depth Z (+ 1.5 m each side + the camera's truck range) */
const across = (horizon: number, Z: number, camH = 1.6, truckM = 0.25): WalkPath => {
  const v = visibleX(ground2D({horizon, f: 1250, camH, camX: 0}), Z, 1.5 + truckM);
  return {a: [v.X0, Z], b: [v.X1, Z]};
};

/* ------------------------------------------------ 1. MARKET ------------------------------------------------ */
export const MARKET = planDensity({place: 'market', hour: 'morning', mood: 'ordinary', shot: 'MS', purpose: 'dialogue'});
const marketCast = (i: number) => extraFor(pickRole(MARKET.roles, h01(77, i)), 300 + i, {region: 'judea'});
export const MARKET_WALKERS = planCrossers({
  paths: [across(700, 7.2), across(700, 10.4), across(700, 15), across(700, 21)],
  from: 0, to: 6, perMin: MARKET.crossesPerMin, groupShare: MARKET.groupShare, cast: marketCast, seed: 11,
  lodAt: (Z) => (Z > 12 ? 'far' : 'rig'), speedK: MARKET.speedK,
});
const MARKET_PAIR = planGroup({centre: [0, 2.05], specs: [
  {...extraFor('vendor', 41, {region: 'judea'}), heightM: 1.7},
  {...extraFor('woman', 52, {region: 'judea'}), heightM: 1.6, carry: 'none'},
], seed: 5, from: 0, to: 6, radius: 0.45});
export const BUYERS = planGroup({centre: [-1.4, 13.2], specs: [extraFor('buyer', 61), extraFor('woman', 62), extraFor('elder', 63)], seed: 8, from: 0, to: 6});
const TOWN = planTown({seed: 5, region: 'judea', X0: -70, X1: 70, Z0: 75, Z1: 150, rows: 6, rise: 22, density: 0.8, upperShare: 0.3});
const BACK_ROW: HouseSpec[] = [
  {X: -12, Z: 24, w: 6.5, d: 5, h: 3, region: 'judea', seed: 101, stair: 'right', laundry: true, jars: true},
  {X: -4.6, Z: 25, w: 7, d: 5, h: 5.2, region: 'judea', seed: 102, jars: true},
  {X: 2.8, Z: 24.5, w: 6.5, d: 5, h: 3.1, region: 'judea', seed: 103, upper: true, stair: 'left'},
  {X: 10, Z: 24, w: 6.8, d: 5, h: 2.9, region: 'judea', seed: 104, laundry: true, smoke: true},
  {X: 17.5, Z: 25, w: 6.5, d: 5, h: 4.9, region: 'judea', seed: 105},
  {X: -19.5, Z: 25, w: 6.6, d: 5, h: 2.8, region: 'judea', seed: 106, upper: true},
];

const MarketScene: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const g = ground2D({horizon: 700, f: 1250, camH: 1.6, camX: truck(t, -0.06, 0.06)});
  const haze = '#D4DCDC';
  // the led donkey: a man walks right at his own planted-foot speed, the donkey 1.7 m behind on the rope
  const vMan = rigSpeed('stroll', 1.7);
  const manX = -4.6 + vMan * t, manZ = 8.4;
  const man: ExtraSpec = {...extraFor('man', 88, {region: 'judea'}), gait: 'stroll', carry: 'staff'};
  const ms = toScreen(g, manX, manZ), ds = toScreen(g, manX - 1.75, manZ + 0.35);
  const hand: P2 = [ms.x - 0.22 * ms.ppm, ms.y - 0.95 * ms.ppm];
  // hill behind the town
  const hill: string = (() => {
    let d = '';
    for (let X = -90; X <= 90; X += 6) { const s = toScreen(g, X, 160, 26 + 4 * Math.sin(X * 0.09) - Math.abs(X) * 0.08); d += `${d ? 'L' : 'M'} ${s.x} ${s.y}`; }
    const a = toScreen(g, 90, 70), b = toScreen(g, -90, 70);
    return `${d} L ${a.x} ${a.y} L ${b.x} ${b.y} Z`;
  })();
  const stalls = [{X: -3.7, Z: 11.2, goods: ['figs', 'olives', 'grain'] as const}, {X: 4.4, Z: 11.8, goods: ['jars', 'bread'] as const}, {X: 7.6, Z: 18, goods: ['cloth', 'fish'] as const}];
  return (
    <AbsoluteFill style={{backgroundColor: '#C8D8E0'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Sky top="#7FA8C8" mid="#B8D0DC" low="#E4E4D8" horizon={700} t={t} seed={3} />
        <SkyBirds t={t} kind="swift" n={6} centre={[700, 260]} radius={[220, 70]} ppm={28} seed={4} />
        <path d={hill} fill={mixHex('#B8A47E', haze, 0.55)} />
        <PeriodTown g={g} plan={TOWN} t={t} light={{side: -1, haze}} />
        <GroundFill g={g} near="#BFA984" far={mixHex('#C8B490', haze, 0.4)} />
        {BACK_ROW.slice().sort((a, b) => b.Z - a.Z).map((h) => <House2D key={h.seed} g={g} h={h} t={t} light={{side: -1, haze, hazeFar: 120, castShadow: true}} />)}
        <Paving g={g} Z0={1.0} Z1={23} X0={-24} X1={24} col="#7A6A50" wear={[[0, 8.4], [1.5, 14], [-1.5, 3]]} />
        <Walkers2D g={g} walkers={MARKET_WALKERS} t={t} zMin={13} hazeColor={haze} />
        <Peckers2D g={g} t={t} n={5} centre={[1.8, 13]} spread={1.2} seed={14} />
        {stalls.slice().sort((a, b) => b.Z - a.Z).map((s, i) => {
          const a = toScreen(g, s.X - 1.4, s.Z + 0.6, 2.3), b = toScreen(g, s.X + 1.4, s.Z + 0.6, 2.3);
          return (
            <g key={i}>
              <Stall2D g={g} X={s.X} Z={s.Z} goods={[...s.goods]} seed={i + 2} haze={haze} />
              <Awning a={[a.x, a.y]} b={[b.x, b.y]} drop={0.15 * a.ppm} depthPx={0.12 * a.ppm} t={t} ppm={a.ppm} seed={i + 5} color={['#CDB892', '#B9A27A', '#D4C4A0'][i]} stripe={['#8A3A2A', '#3E5A7A', '#6A7A3A'][i]} />
            </g>
          );
        })}
        <StandingGroup2D g={g} group={BUYERS} t={t} hazeColor={haze} />
        <SmokePlume {...(() => { const s = toScreen(g, 13.5, 23, 1.2); return {x: s.x, y: s.y, ppm: s.ppm}; })()} t={t} seed="oven" />
        <Walkers2D g={g} walkers={MARKET_WALKERS} t={t} zMin={8.7} zMax={13} hazeColor={haze} />
        <Donkey x={ds.x} y={ds.y} ppm={ds.ppm} t={t} walk pack seed={3} rope={hand} />
        <Extra2D spec={man} x={ms.x} y={ms.y} ppm={ms.ppm} t={t} seed={88} walking side={1} haze={hazeAt(manZ)} hazeColor={haze} />
        <Dog {...(() => { const s = toScreen(g, -3.2, 7.4); return {x: s.x, y: s.y, ppm: s.ppm}; })()} t={t} mode="lie" seed={6} />
        <Walkers2D g={g} walkers={MARKET_WALKERS} t={t} zMax={8.7} hazeColor={haze} />
        <StandingGroup2D g={g} group={MARKET_PAIR} t={t} />
        <PlanLabel text={describePlan(MARKET)} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ 2. GALILEE SHORE ------------------------------------------------ */
export const SHORE = planDensity({place: 'shore', hour: 'morning', mood: 'ordinary', shot: 'MS', purpose: 'dialogue'});
const SH_HOR = 790, SH_CAMH = 1.1;
const BOAT_Z = 46, BOAT_X = (t: number) => -10.5 + 2.4 * t;
export const SHORE_WALKERS = planCrossers({
  paths: [across(SH_HOR, 7.4, SH_CAMH)],
  from: 0, to: 6, perMin: SHORE.crossesPerMin, groupShare: SHORE.groupShare, seed: 23, speedK: SHORE.speedK,
  cast: (i) => extraFor(pickRole(SHORE.roles, h01(91, i)), 500 + i, {region: 'galilee'}), lodAt: () => 'rig',
  // never walk in front of the boat that crosses behind the two speakers
  protect: [{at: (t) => [BOAT_X(t), BOAT_Z], halfW: 4.8, from: 0, to: 6}],
});
const FISHER_A = {...extraFor('fisherman', 21, {region: 'galilee'}), heightM: 1.7, carry: 'none' as const};
const FISHER_B0 = extraFor('fisherman', 34, {region: 'galilee'});
const FISHER_B: ExtraSpec = {...FISHER_B0, heightM: 1.64, carry: 'none',
  look: {...FISHER_B0.look, hair: '#7E7A74', beardColor: '#8E8A82', beard: 'short', head: 'headcloth', headColor: '#E2D6BC', robe: '#8A6A4A', robeShade: '#6E5238'}};
const SHORE_PAIR = planGroup({centre: [0, 2.6], specs: [FISHER_A, FISHER_B], seed: 9, from: 0, to: 6, radius: 0.78});
const CREW = [extraFor('fisherman', 71, {region: 'galilee'}), extraFor('fisherman', 72, {region: 'galilee'}), extraFor('fisherman', 73, {region: 'galilee'})];

/** a coil of rope on the sand and a wicker fish basket — foreground set dressing for a fishing shore */
const ShoreProps: React.FC<{g: Ground2D}> = ({g}) => {
  const c = toScreen(g, 0.95, 1.75), b = toScreen(g, -0.62, 1.8);
  return (
    <g>
      <ellipse cx={c.x} cy={c.y} rx={0.3 * c.ppm} ry={0.08 * c.ppm} fill="#1A120A" opacity={0.25} />
      {[0, 1, 2, 3].map((i) => <ellipse key={i} cx={c.x} cy={c.y - i * 0.035 * c.ppm} rx={(0.28 - i * 0.045) * c.ppm} ry={(0.07 - i * 0.01) * c.ppm} fill="none" stroke="#6A5232" strokeWidth={0.035 * c.ppm} />)}
      {[0, 1, 2, 3].map((i) => <ellipse key={`h${i}`} cx={c.x} cy={c.y - i * 0.035 * c.ppm - 2} rx={(0.28 - i * 0.045) * c.ppm} ry={(0.07 - i * 0.01) * c.ppm} fill="none" stroke="#9A7E52" strokeWidth={0.012 * c.ppm} opacity={0.8} />)}
      <path d={`M ${c.x + 0.28 * c.ppm} ${c.y} q ${0.2 * c.ppm} ${0.04 * c.ppm} ${0.42 * c.ppm} ${-0.02 * c.ppm}`} stroke="#6A5232" strokeWidth={0.035 * c.ppm} fill="none" strokeLinecap="round" />
      <ellipse cx={b.x} cy={b.y} rx={0.3 * b.ppm} ry={0.07 * b.ppm} fill="#1A120A" opacity={0.25} />
      <path d={`M ${b.x - 0.26 * b.ppm} ${b.y - 0.3 * b.ppm} L ${b.x + 0.26 * b.ppm} ${b.y - 0.3 * b.ppm} L ${b.x + 0.2 * b.ppm} ${b.y} L ${b.x - 0.2 * b.ppm} ${b.y} Z`} fill="#B08A52" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {[0.08, 0.16, 0.24].map((v) => <line key={v} x1={b.x - (0.26 - v * 0.2) * b.ppm} y1={b.y - 0.3 * b.ppm + v * b.ppm} x2={b.x + (0.26 - v * 0.2) * b.ppm} y2={b.y - 0.3 * b.ppm + v * b.ppm} stroke="#7A5A32" strokeWidth={3} />)}
      {/* musht (tilapia) in the basket: silver bodies with a dark eye */}
      {[-0.12, 0.02, 0.14].map((u, i) => <g key={i} transform={`translate(${b.x + u * b.ppm} ${b.y - 0.31 * b.ppm}) rotate(${(i - 1) * 18})`}><ellipse cx={0} cy={0} rx={0.11 * b.ppm} ry={0.04 * b.ppm} fill="#B8C0C4" stroke={INK} strokeWidth={3} /><path d={`M ${0.1 * b.ppm} 0 l ${0.05 * b.ppm} ${-0.03 * b.ppm} l 0 ${0.06 * b.ppm} z`} fill="#9AA4AA" stroke={INK} strokeWidth={2} /><circle cx={-0.07 * b.ppm} cy={-0.008 * b.ppm} r={0.008 * b.ppm} fill={INK} /></g>)}
      <ellipse cx={b.x - 0.26 * b.ppm} cy={b.y - 0.3 * b.ppm} rx={0.01 * b.ppm} ry={0.01 * b.ppm} fill="none" />
    </g>
  );
};

const ShoreScene: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const g = ground2D({horizon: SH_HOR, f: 1250, camH: SH_CAMH, camX: truck(t, -0.06, 0.06)});
  const P = WATER_PALETTES.galileeMorning, haze = '#C4D4DC';
  const shore = (x: number) => SH_HOR + 168 + 12 * Math.sin(x * 0.0045 + 0.8) - (x - 540) * 0.02;
  /* THE FAR SHORE, at its true size. From the north-west shore (Magdala / Capernaum) looking east across the lake, the eastern
     shore is ~8–13 km away. The Golan escarpment rises ~350–450 m above the water (the lake is −210 m), the plateau climbs on behind
     it, and far to the north-east (left of frame) Mount Hermon (2,814 m, ~55 km) shows snow above it. Height on screen =
     f · height / distance: escarpment 1250 · 420 / 11000 ≈ 48 px, Hermon 1250 · 3000 / 55000 ≈ 68 px. LOW, but there. Morning: the
     sun is behind those hills, so they are hazy blue silhouettes, a little lighter toward the sun, with soft gullies.
     Sources: Britannica "Sea of Galilee" (21 km × 13 km, −212 m); Britannica "Mount Hermon" (2,814 m); Hippos-Sussita excavations
     (University of Haifa: the city on a flat-topped spur ~350 m above the eastern shore, opposite Tiberias). */
  const pxAt = (hM: number, dM: number) => (1250 * hM) / dM;
  const ridgeLine = (x0: number, x1: number, h: (u: number, x: number) => number) => {
    let d = `M ${x0} ${SH_HOR + 1}`;
    for (let x = x0; x <= x1; x += 6) d += ` L ${x} ${SH_HOR + 1 - h((x - x0) / (x1 - x0), x)}`;
    return d + ` L ${x1} ${SH_HOR + 1} Z`;
  };
  const n1 = (x: number, s: number) => Math.sin(x * 0.011 + s) * 0.5 + Math.sin(x * 0.027 + s * 2) * 0.3 + Math.sin(x * 0.061 + s * 3) * 0.2;
  const hermon = ridgeLine(-40, 620, (u) => pxAt(3000, 55000) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 1.6) * (0.92 + 0.08 * n1(u * 900, 2)));
  const plateau = ridgeLine(-20, 1100, (u, x) => pxAt(620, 22000) + 4 * n1(x, 5) + 6 * u);
  const scarp = ridgeLine(-20, 1100, (u, x) => pxAt(420, 11000) + 5 * n1(x, 9) - (x > 600 && x < 760 ? 0 : 0));
  // Hippos: a flat-topped spur standing out from the escarpment, with the city's walls and buildings as a tiny broken skyline
  const hipX = 690, hipW = 120, hipH = pxAt(350, 9500);
  const hippos = `M ${hipX - hipW * 0.9} ${SH_HOR + 1} Q ${hipX - hipW * 0.55} ${SH_HOR - hipH * 0.95} ${hipX - hipW * 0.35} ${SH_HOR - hipH} L ${hipX + hipW * 0.35} ${SH_HOR - hipH * 1.02} Q ${hipX + hipW * 0.6} ${SH_HOR - hipH * 0.9} ${hipX + hipW} ${SH_HOR + 1} Z`;
  const farA = mixHex('#7E8AA0', haze, 0.55), farB = mixHex('#6E7A88', haze, 0.4), farC = mixHex('#66705E', haze, 0.3);
  const hills = (
    <g>
      <path d={hermon} fill={mixHex('#9AA6BC', haze, 0.6)} />
      {/* snow on the upper Hermon */}
      <path d={ridgeLine(60, 480, (u) => Math.max(0, pxAt(3000, 55000) * Math.pow(Math.sin(Math.PI * Math.min(1, (u * 420 + 100) / 660 * 1.15)), 1.6) - 0)) } fill="none" />
      <path d={(() => { let d = ''; for (let x = 40; x <= 520; x += 6) { const u = (x + 40) / 660, hh = pxAt(3000, 55000) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 1.6) * (0.92 + 0.08 * n1(u * 900, 2)); d += `${d ? 'L' : 'M'} ${x} ${SH_HOR + 1 - hh}`; } for (let x = 520; x >= 40; x -= 6) { const u = (x + 40) / 660, hh = pxAt(3000, 55000) * Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.15)), 1.6) * (0.92 + 0.08 * n1(u * 900, 2)); d += ` L ${x} ${SH_HOR + 1 - hh + Math.min(hh, 14 + 6 * n1(x, 4))}`; } return d + ' Z'; })()} fill={mixHex('#F2F2F4', haze, 0.35)} opacity={0.9} />
      <path d={plateau} fill={farA} />
      <g transform={`translate(${-g.camX * 0.15} 0)`}>
        <path d={scarp} fill={farB} />
        {/* gullies (wadis) cut into the escarpment face: soft darker wedges, lighter ridges between them */}
        {Array.from({length: 16}, (_, i) => {
          const x = 30 + i * 66 + 20 * n1(i * 50, 3), top = SH_HOR + 1 - pxAt(420, 11000) - 3 * n1(x, 9);
          return <path key={i} d={`M ${x} ${top + 4} Q ${x + 6} ${top + 22} ${x + 2} ${SH_HOR - 2} L ${x + 12} ${SH_HOR - 2} Q ${x + 12} ${top + 24} ${x + 4} ${top + 4} Z`} fill={mixHex('#56606E', haze, 0.45)} opacity={0.55} />;
        })}
        <path d={hippos} fill={farC} />
        {/* the city on its spur: a wall line, a few roofs and the colonnaded street's columns as a broken skyline */}
        {Array.from({length: 14}, (_, i) => {
          const x = hipX - hipW * 0.33 + i * (hipW * 0.66 / 13), hh = 2 + 3 * h01(17, i);
          return <rect key={i} x={x} y={SH_HOR - hipH - hh} width={hipW * 0.04} height={hh + 1} fill={mixHex('#C8C0B0', haze, 0.45)} />;
        })}
        <line x1={hipX - hipW * 0.36} y1={SH_HOR - hipH + 1} x2={hipX + hipW * 0.36} y2={SH_HOR - hipH + 1} stroke={mixHex('#B8AE9C', haze, 0.45)} strokeWidth={2} />
        {/* the shore strip under the escarpment: a band of fields and a village (Kursi) at the water */}
        <path d={`M -20 ${SH_HOR + 1} L -20 ${SH_HOR - 5} Q 540 ${SH_HOR - 9} 1100 ${SH_HOR - 4} L 1100 ${SH_HOR + 1} Z`} fill={mixHex('#76805E', haze, 0.35)} />
        {Array.from({length: 9}, (_, i) => <rect key={`k${i}`} x={880 + i * 7} y={SH_HOR - 6 - (i % 3)} width={5} height={4 + (i % 3)} fill={mixHex('#D0C4AC', haze, 0.4)} />)}
      </g>
    </g>
  );
  const bX = BOAT_X(t), bZ = BOAT_Z, bs = toScreen(g, bX, bZ);
  const fX = 16 - 0.7 * t, fZ = 260, fs = toScreen(g, fX, fZ);
  const post = toScreen(g, 3.2, 12);
  const nrA = toScreen(g, 1.9, 9.5, 1.7), nrB = toScreen(g, 3.9, 9.5, 1.7);
  return (
    <AbsoluteFill style={{backgroundColor: '#C8D8E0'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <Sky top="#86AECB" mid="#C2D6E0" low="#EEE6D4" horizon={SH_HOR} t={t} seed={7} clouds={6} />
        <ellipse cx={760} cy={SH_HOR - 60} rx={520} ry={170} fill="#FFF0D0" opacity={0.35} filter="blur(30px)" />
        <SkyBirds t={t} kind="gull" n={5} centre={[620, 520]} radius={[200, 70]} ppm={34} seed={9} />
        {hills}
        <GroundFill g={g} near="#CDB890" far="#BCA67E" />
        <TexPath d={`M 0 ${SH_HOR} H 1080 V 1920 H 0 Z`} name="dirt" s={0.7} o={0.3} blend="multiply" />
        {/* sand: pebbles, shells, footprints (the shore is used every day) */}
        {Array.from({length: 120}, (_, i) => {
          const X = (h01(31, i) - 0.5) * 7, Z = 1.1 + Math.pow(h01(32, i), 1.6) * 8, s = toScreen(g, X, Z);
          if (s.y < shore(s.x) + 14) return null;
          const r = (0.02 + h01(33, i) * 0.05) * s.ppm;
          return <ellipse key={i} cx={s.x} cy={s.y} rx={r} ry={r * 0.45} fill={['#8A8478', '#6E6A64', '#A89C88', '#E8E0D0'][i % 4]} stroke={INK} strokeWidth={Math.max(0.4, r * 0.1)} />;
        })}
        {Array.from({length: 14}, (_, i) => {
          const X = -0.4 + Math.sin(i * 0.5) * 0.3 + (i % 2 ? 0.12 : -0.12), Z = 2.8 + i * 0.45, s = toScreen(g, X, Z);
          if (s.y < shore(s.x) + 10) return null;
          return <ellipse key={`fp${i}`} cx={s.x} cy={s.y} rx={0.06 * s.ppm} ry={0.025 * s.ppm} fill="#A8946E" opacity={0.55} />;
        })}
        <PremiumWater g={g} t={t} yTop={SH_HOR + 1} shore={shore} palette={P} sunX={760} wind={0.6} reflect={hills} seed={4} />
        <GalileeBoat x={fs.x} y={fs.y} ppm={fs.ppm} t={t} X={fX} Z={fZ} camH={SH_CAMH} speed={0.7} flip sail="set" seed={3} haze={hazeAt(fZ, {far: 400, max: 0.6})} hazeColor={haze} />
        <GalileeBoat x={bs.x} y={bs.y} ppm={bs.ppm} t={t} X={bX} Z={bZ} camH={SH_CAMH} speed={2.4} sail="set" crew={CREW} waves={LAKE_WAVES.calm} seed={1} haze={hazeAt(bZ)} hazeColor={haze} />
        <line x1={post.x} y1={post.y - 1.1 * post.ppm} x2={post.x} y2={post.y + 0.1 * post.ppm} stroke="#5A4630" strokeWidth={0.12 * post.ppm} strokeLinecap="round" />
        <WaterContact x={post.x} y={post.y} w={0.14 * post.ppm} ppm={post.ppm} t={t} persp={g.camH / 12} seed={2} />
        {(() => { const bb = toScreen(g, 7.2, 15.5); return <BeachedBoat x={bb.x} y={bb.y} ppm={bb.ppm} flip heel={6} />; })()}
        <NetRack a={[nrA.x, nrA.y]} b={[nrB.x, nrB.y]} ppm={nrA.ppm} t={t} seed={5} />
        <Walkers2D g={g} walkers={SHORE_WALKERS} t={t} hazeColor={haze} />
        <StandingGroup2D g={g} group={SHORE_PAIR} t={t} />
        <ShoreProps g={g} />
        {(() => {
          // a stone ANCHOR (a shaped basalt slab with a rope hole — many found around the lake) and a piece of driftwood
          const a = toScreen(g, 0.12, 2.35), r = 0.14 * a.ppm;
          return (
            <g>
              <ellipse cx={a.x + r * 0.3} cy={a.y} rx={r * 1.3} ry={r * 0.22} fill="#1A120A" opacity={0.25} />
              <path d={`M ${a.x - r} ${a.y} Q ${a.x - r * 1.05} ${a.y - r * 0.9} ${a.x - r * 0.4} ${a.y - r * 1.25} Q ${a.x + r * 0.4} ${a.y - r * 1.35} ${a.x + r * 0.95} ${a.y - r * 0.8} Q ${a.x + r * 1.1} ${a.y - r * 0.2} ${a.x + r} ${a.y} Z`} fill="#4E4A48" stroke={INK} strokeWidth={4} />
              <ellipse cx={a.x} cy={a.y - r * 0.85} rx={r * 0.2} ry={r * 0.17} fill="#1E1A18" />
              <path d={`M ${a.x - r * 0.7} ${a.y - r * 0.95} Q ${a.x - r * 0.2} ${a.y - r * 1.2} ${a.x + r * 0.5} ${a.y - r * 1.05}`} stroke="#7A7672" strokeWidth={3} fill="none" />
              <path d={`M ${a.x + r * 0.05} ${a.y - r * 0.85} q ${r * 0.6} ${r * 0.5} ${r * 1.5} ${r * 0.7}`} stroke="#8A6E46" strokeWidth={0.04 * a.ppm} fill="none" strokeLinecap="round" />
            </g>
          );
        })()}
        <PlanLabel text={describePlan(SHORE)} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ 3. TOMB GARDEN AT DAWN (quiet) ------------------------------------------------ */
export const GARDEN = planDensity({place: 'tombGarden', hour: 'dawn', mood: 'sacred', shot: 'WS', purpose: 'establishing'});

/** red anemones (Anemone coronaria — the spring flower of the Judean hills at Passover) and low shrubs */
const Flowers: React.FC<{g: Ground2D; t: number; seed: number; n: number; X: [number, number]; Z: [number, number]}> = ({g, t, seed, n, X, Z}) => (
  <g>
    {Array.from({length: n}, (_, i) => {
      const s = toScreen(g, X[0] + (X[1] - X[0]) * h01(seed, i), Z[0] + (Z[1] - Z[0]) * Math.pow(h01(seed + 1, i), 0.8));
      const hgt = (0.18 + 0.12 * h01(seed + 2, i)) * s.ppm, sway = Math.sin(t * 1.2 + i * 0.9) * 0.08 * hgt, r = Math.max(1.6, 0.035 * s.ppm);
      const col = ['#C8283A', '#C8283A', '#E8E0F0', '#B83A8A', '#C8283A'][i % 5];
      return (
        <g key={i}>
          <path d={`M ${s.x} ${s.y} q ${sway} ${-hgt * 0.5} ${sway * 1.4} ${-hgt}`} stroke="#4E6A34" strokeWidth={Math.max(0.8, 0.012 * s.ppm)} fill="none" />
          {[0, 1, 2, 3, 4, 5].map((k) => <ellipse key={k} cx={s.x + sway * 1.4 + Math.cos(k * 1.047) * r * 0.9} cy={s.y - hgt + Math.sin(k * 1.047) * r * 0.55} rx={r * 0.7} ry={r * 0.45} fill={col} />)}
          <circle cx={s.x + sway * 1.4} cy={s.y - hgt} r={r * 0.42} fill="#1E1A24" />
        </g>
      );
    })}
  </g>
);

const GardenScene: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const g = ground2D({horizon: 860, f: 1250, camH: 1.5, camX: truck(t, 0.25, -0.25)});
  const haze = '#C8B8B4';
  const dawn = interpolate(t, [0, 6], [0.2, 1]);
  const S = (X: number, Z: number, Y = 0) => toScreen(g, X, Z, Y);
  const id = React.useId().replace(/:/g, '');
  return (
    <AbsoluteFill style={{backgroundColor: '#5A6A8A'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <defs>
          <linearGradient id={`fg${id}`} x1="0" y1="1300" x2="0" y2="1920" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#1A1626" stopOpacity={0} /><stop offset="1" stopColor="#1A1626" stopOpacity={0.32} /></linearGradient>
          <radialGradient id={`key${id}`} cx="0" cy="500" r="900" gradientUnits="userSpaceOnUse"><stop offset="0" stopColor="#FFD8A0" stopOpacity={0.22 * dawn} /><stop offset="1" stopColor="#FFD8A0" stopOpacity={0} /></radialGradient>
        </defs>
        <Sky top={mixHex('#2E3E66', '#4A6A96', dawn * 0.4)} mid="#9A8AA8" low={mixHex('#E8B898', '#F2CCA4', dawn)} horizon={860} t={t} seed={11} clouds={3} cloudCol="#E8C8C0" />
        <SkyBirds t={t} kind="swift" n={2} centre={[260, 300]} radius={[120, 40]} ppm={26} seed={2} />
        {/* the city wall far behind at the left, where the hill falls away (the garden lay outside it, John 19:41–42) */}
        <g>
          {(() => { const a = S(-80, 340), b = S(80, 340, 10); return <rect x={a.x - 200} y={b.y} width={b.x - a.x + 400} height={a.y - b.y} fill={mixHex('#8A7A78', haze, 0.62)} />; })()}
          {[-46, -22, 6, 30, 52].map((X) => { const a = S(X - 3.5, 340), b = S(X + 3.5, 340, 16); return <rect key={X} x={a.x} y={b.y} width={b.x - a.x} height={a.y - b.y} fill={mixHex('#7A6A6C', haze, 0.56)} />; })}
        </g>
        <GroundFill g={g} near="#6E7C4C" far={mixHex('#8E8A66', haze, 0.45)} />
        <TexPath d="M 0 860 H 1080 V 1920 H 0 Z" name="grass_dawn" s={0.9} o={0.45} blend="multiply" />
        <Cypress2D {...(() => { const s = S(-16, 44); return {x: s.x, y: s.y, ppm: s.ppm}; })()} t={t} h={11} seed={4} haze={0.35} hazeColor={haze} />
        <Cypress2D {...(() => { const s = S(-13.5, 48); return {x: s.x, y: s.y, ppm: s.ppm}; })()} t={t} h={9} seed={6} haze={0.38} hazeColor={haze} />
        {/* the hillside, quarried for the tomb: ledges of limestone, the cut forecourt, facade, low door, the stone in its channel */}
        <HillsideTomb2D g={g} X={3.4} Zf={15} X0={-15} X1={24} crestZ={42} crestH={13} stone="rolled" side={-1} warm={dawn} seed={8} haze={haze} />
        <OliveTree2D {...(() => { const s = S(13.5, 18.5); return {x: s.x, y: s.y, ppm: s.ppm}; })()} t={t} h={5.2} seed={7} haze={0.12} hazeColor={haze} />
        {/* the garden: a footpath up to the tomb, two low terrace walls, an old olive */}
        <Footpath2D g={g} pts={[[0.5, 1.4, 0.8], [0.7, 4, 0.7], [0.8, 6.5, 0.62], [1.7, 10.5, 0.56], [2.7, 13.2, 0.5], [3.4, 15.2, 0.48]]} />
        <TerraceWall2D g={g} X0={-14} X1={16} Z={10.6} h={0.5} gap={[1.05, 2.4]} seed={3} tread="#7E8C58" />
        <OliveTree2D {...(() => { const s = S(-2.7, 9.4); return {x: s.x, y: s.y, ppm: s.ppm}; })()} t={t} h={5.4} seed={3} />
        <TerraceWall2D g={g} X0={-12} X1={12} Z={6.6} h={0.45} gap={[0.15, 1.5]} seed={5} tread="#768650" />
        <Flowers g={g} t={t} seed={51} n={30} X={[-4, 4]} Z={[2.2, 6.2]} />
        {/* grass tufts in the foreground */}
        {Array.from({length: 70}, (_, i) => {
          const X = (h01(41, i) - 0.5) * 7, Z = 1.6 + h01(42, i) * 5, s = S(X, Z), hgt = (0.1 + h01(43, i) * 0.12) * s.ppm;
          if (Math.abs(X - 0.6) < 0.8) return null;
          const sway = Math.sin(t * 1.3 + X * 0.8) * 0.15 * hgt;
          return <path key={i} d={`M ${s.x - hgt * 0.3} ${s.y} Q ${s.x - hgt * 0.2 + sway} ${s.y - hgt * 0.6} ${s.x - hgt * 0.35 + sway} ${s.y - hgt} M ${s.x} ${s.y} Q ${s.x + sway} ${s.y - hgt * 0.7} ${s.x + sway * 1.2} ${s.y - hgt * 1.1} M ${s.x + hgt * 0.3} ${s.y} Q ${s.x + hgt * 0.25 + sway} ${s.y - hgt * 0.5} ${s.x + hgt * 0.42 + sway} ${s.y - hgt * 0.85}`} stroke={i % 3 ? '#4E6A34' : '#6A8040'} strokeWidth={Math.max(1, hgt * 0.07)} fill="none" strokeLinecap="round" />;
        })}
        <Peckers2D g={g} t={t} n={2} centre={[1.4, 5.0]} spread={0.6} seed={5} kind="sparrow" />
        {[[2.6, 3.6, 22]].map(([X, Z, sd]) => {
          const p = S(X, Z), r = 0.32 * p.ppm, sway = Math.sin(t * 1.1 + sd) * 0.02 * p.ppm;
          return (
            <g key={sd}>
              <ellipse cx={p.x + r * 0.6} cy={p.y} rx={r * 1.6} ry={r * 0.25} fill="#1A120A" opacity={0.24} />
              <path d={smoothBlob(p.x, p.y - r * 0.4, r * 1.2, r * 0.55, sd, 9, 0.3)} fill="#A8987E" stroke={INK} strokeWidth={4} />
              <path d={smoothBlob(p.x - r * 0.3, p.y - r * 0.6, r * 0.6, r * 0.25, sd + 1, 8, 0.3)} fill="#C4B49A" />
              <path d={smoothBlob(p.x + r * 0.9 + sway, p.y - r * 0.9, r * 0.8, r * 0.65, sd + 2, 10, 0.4)} fill="#4E6238" stroke={INK} strokeWidth={4} />
              <path d={smoothBlob(p.x + r * 0.8 + sway, p.y - r * 1.1, r * 0.5, r * 0.35, sd + 3, 9, 0.4)} fill="#6E8450" />
            </g>
          );
        })}
        {/* painted light: the low key warms the upper left, the foreground falls into shadow (value framing toward the door) */}
        <rect x={0} y={0} width={1080} height={1920} fill={`url(#key${id})`} />
        <rect x={0} y={1300} width={1080} height={620} fill={`url(#fg${id})`} />
        <PlanLabel text={describePlan(GARDEN)} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ 4. MARKET IN 3D (round 2: the same kit through the 3D camera) ------------------------------------------------ */
const M3_PRESET = {...PAINTED_PRESETS.noon, keyDir: [-0.62, 0.52, 0.42] as V3, fogNear: 22, fogFar: 170, fogAmt: 0.8};
const M3_RIG = paintedRig(M3_PRESET);
const M3_HAZE = {near: M3_PRESET.fogNear, far: M3_PRESET.fogFar, color: M3_PRESET.fog[1]};
export const m3Cam = (t: number) => ({pos: [truck(t, -0.3, 0.3), 2.05, 0] as V3, target: [truck(t, -0.12, 0.12), 1.05, -14] as V3, fov: 50});
const M3_PATHS = (g: Ground2D) => [8.4, 13.6, 19.4].map((Z) => {
  const v = visibleX(g, Z, 1.8);
  return {a: [v.X0, Z] as P2, b: [v.X1, Z] as P2};
});
const M3_G0 = ground3D(m3Cam(3));
export const M3_WALKERS = planCrossers({
  paths: M3_PATHS(M3_G0), from: 0, to: 6, perMin: MARKET.crossesPerMin, groupShare: MARKET.groupShare, cast: marketCast, seed: 12,
  lodAt: (Z) => (Z > 12 ? 'far' : 'rig'), speedK: MARKET.speedK,
});
const M3_PAIR = planGroup({centre: [0.1, 5.3], specs: [
  {...extraFor('vendor', 41, {region: 'judea'}), heightM: 1.7},
  {...extraFor('woman', 52, {region: 'judea'}), heightM: 1.6, carry: 'none'},
], seed: 5, from: 0, to: 6, radius: 0.5});
export const M3_BUYERS = planGroup({centre: [3.7, 10.7], specs: [extraFor('buyer', 61), extraFor('woman', 62), extraFor('elder', 63)], seed: 8, from: 0, to: 6, radius: 0.6});
const M3_HOUSES: House3DSpec[] = [
  // the back of the square
  {X: -10.5, Z: 23, w: 6, d: 5, h: 3.1, seed: 201, stair: 'right', jars: true},
  {X: -3.6, Z: 24, w: 6.6, d: 5, h: 3.3, seed: 202, upper: true, windows: 2},
  {X: 3.4, Z: 23.2, w: 6.2, d: 5, h: 3.0, seed: 203, stair: 'left', shade: true},
  {X: 10.2, Z: 23.6, w: 6.4, d: 5, h: 3.2, seed: 204, upper: true, jars: true},
  // the sides of the square (fronts turned toward the middle)
  {X: -9.6, Z: 14, w: 7, d: 5, h: 3.1, seed: 205, rotY: Math.PI / 2, door: 1.2, stair: 'left'},
  {X: 10.4, Z: 15, w: 7.5, d: 5, h: 3.3, seed: 206, rotY: -Math.PI / 2, door: -1.4, upper: true},
  // the town climbing the hill behind, on terraces
  {X: -12, Z: 34, w: 6, d: 5, h: 3, seed: 207, base: 2.4, upper: true},
  {X: -4.5, Z: 35, w: 6.4, d: 5, h: 3.1, seed: 208, base: 2.4, stair: 'right'},
  {X: 3, Z: 34.5, w: 6, d: 5, h: 2.9, seed: 209, base: 2.4, jars: true},
  {X: 10.4, Z: 35.2, w: 6.4, d: 5, h: 3.2, seed: 210, base: 2.4, upper: true},
  {X: -8, Z: 47, w: 6.4, d: 5, h: 3, seed: 211, base: 5.2},
  {X: 0, Z: 48, w: 6.8, d: 5, h: 3.3, seed: 212, base: 5.2, upper: true},
  {X: 8, Z: 47.5, w: 6, d: 5, h: 3, seed: 213, base: 5.2, stair: 'left'},
];
const M3_STALLS = [
  {X: -3.4, Z: 11.4, goods: ['figs', 'olives', 'grain'] as ('figs' | 'olives' | 'grain')[], col: '#D4C4A0', st: '#8A3A2A'},
  {X: 3.9, Z: 12.4, goods: ['bread', 'jars', 'pomegranates'] as ('bread' | 'jars' | 'pomegranates')[], col: '#CDB892', st: '#3E5A7A'},
  {X: 6.8, Z: 17.6, goods: ['cloth', 'lentils', 'figs'] as ('cloth' | 'lentils' | 'figs')[], col: '#D8CCAA', st: '#6A7A3A'},
];

const Market3DScene: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const cam = m3Cam(t), g = ground3D(cam);
  const pairPlans = React.useMemo(() => groupPlans(M3_PAIR, 0, 6), []);
  const buyerPlans = React.useMemo(() => groupPlans(M3_BUYERS, 0, 6), []);
  // the led donkey: the man walks at his own planted-foot speed, the donkey 1.75 m behind on the rope
  const vMan = rigSpeed('stroll', 1.7), manX = -5.8 + vMan * t, manZ = 9.0;
  const man: ExtraSpec = {...extraFor('man', 88, {region: 'judea'}), gait: 'stroll', carry: 'staff'};
  const ms = toScreen(g, manX, manZ);
  const hand: P2 = [ms.x - 0.22 * ms.ppm, ms.y - 0.95 * ms.ppm];
  const chars: Char3[] = [
    ...walkers3D(g, M3_WALKERS, t, {haze: M3_HAZE}),
    ...group3D(g, M3_PAIR, t, pairPlans, {haze: M3_HAZE, idPrefix: 'pair'}),
    ...group3D(g, M3_BUYERS, t, buyerPlans, {haze: M3_HAZE, idPrefix: 'buy'}),
    place3D('donkey', manX - 1.75, manZ + 0.3, (s) => <Donkey x={s.x} y={s.y} ppm={s.ppm} t={t} walk pack seed={3} rope={hand} haze={s.haze} hazeColor={M3_HAZE.color} />, {g, haze: M3_HAZE}),
    {id: 'man', pos: [manX, 0, -manZ], render: (p) => <Extra2D spec={man} x={p.x} y={p.y} ppm={p.scale * 400} t={t} seed={88} walking side={1} noContact />},
    place3D('dog', -2.7, 7.6, (s) => <Dog x={s.x} y={s.y} ppm={s.ppm} t={t} mode="lie" seed={6} />, {g}),
    place3D('pigeons', -0.9, 12.6, () => <Peckers2D g={g} t={t} n={5} centre={[-0.9, 12.6]} spread={1.1} seed={14} />, {g, shadow: false}),
    place3D('smoke', 12.2, 22.6, (s) => <SmokePlume x={s.x} y={s.y} ppm={s.ppm} t={t} seed="oven3" />, {g, Y: 3.45, shadow: false}),
    place3D('swifts', 3, 30, (s) => <SkyBirds t={t} kind="swift" n={6} centre={[s.x, s.y]} radius={[200, 60]} ppm={Math.max(22, s.ppm * 0.5)} seed={4} />, {g, Y: 16, shadow: false}),
  ];
  const wrap = (n: React.ReactNode) => <PaintedWorld preset={M3_PRESET} t={t}>{n}</PaintedWorld>;
  const horizonY = toScreen(g, cam.pos[0], 2000, cam.pos[1]).y;
  const set = (
    <group>
      {/* the paved square and the street rising behind it */}
      <InkBox pos={[0, -0.1, -30]} size={[70, 0.2, 70]} color="#C9B48A" edge={1} shadow={false} kind="painted" tex="stone" />
      <WearDecal X={0} Z={8} w={5} d={16} />
      <WearDecal X={-4} Z={13} w={14} d={3} opacity={0.14} rotY={0.1} />
      {M3_HOUSES.map((h) => <House3D key={h.seed} h={h} />)}
      {/* straw and dropped produce on the paving near the stalls (small, no ink hull) */}
      {Array.from({length: 26}, (_, i) => <mesh key={`st${i}`} position={[-5 + h01(301, i) * 11, 0.012, -(7 + h01(302, i) * 9)]} rotation={[-Math.PI / 2, 0, h01(303, i) * 3]}><planeGeometry args={[0.22, 0.025]} /><meshBasicMaterial color="#C8A860" /></mesh>)}
      <Terrace3D x0={-30} x1={30} Z={30.5} top={2.4} />
      <Terrace3D x0={-30} x1={30} Z={43} top={5.2} bottom={2.4} />
      <CanopyTree pos={[-15.5, 2.4, -38]} s={1.2} seed={11} kind="olive" t={t} />
      <CanopyTree pos={[15.5, 2.4, -37]} s={1.3} seed={23} kind="olive" t={t} />
      <CanopyTree pos={[-3.8, 5.2, -52]} s={1.1} seed={31} kind="cypress" t={t} />
      <CanopyTree pos={[14.5, 5.2, -50]} s={1.2} seed={41} kind="olive" t={t} />
      <CanopyTree pos={[-14.2, 0, -19.5]} s={0.95} seed={53} kind="olive" t={t} />
      {/* the hill the town climbs: olive terraces, then the ridge; the far range of the Judean hills in the haze */}
      <Hills pos={[0, 5.2, -70]} w={160} d={34} amp={15} color="#9C9466" seed={8} kind="painted" tex="grass" />
      <FarRange z={-125} amp={30} base={4} seed={3} color="#8E8A74" haze="#DCE6EC" hazeK={0.38} />
      <FarRange z={-170} amp={30} base={6} seed={7} color="#B4B0A0" haze="#DCE6EC" hazeK={0.65} />
    </group>
  );
  const mids = M3_STALLS.map((st, i) => ({z: st.Z - 0.9, node: (
    <group key={i}>
      {DBG !== 4 && <Stall3D X={st.X} Z={st.Z} goods={st.goods} seed={i + 2} />}
      <Awning3D X={st.X} Z={st.Z + 0.25} w={2.7} d={1.9} hBack={2.35} hFront={1.95} t={t} color={st.col} stripe={st.st} seed={i + 5} />
    </group>
  )}));
  return (
    <AbsoluteFill style={{backgroundColor: M3_PRESET.bg}}>
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><PaintedSky preset={M3_PRESET} t={t} horizon={horizonY} /></svg>
      <World3DStage camera={cam} light={M3_RIG.light} wrap={wrap} set={DBG === 1 ? <InkBox pos={[0, -0.1, -30]} size={[70, 0.2, 70]} color="#C9B48A" /> : set} mids={DBG >= 1 && DBG <= 3 ? [] : mids} characters={DBG === 3 ? [] : chars} shadowCasters={DBG !== 5} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}><PlanLabel text={'3D · ' + describePlan(MARKET)} /></svg>
    </AbsoluteFill>
  );
};

let DBG = 0;
export const LivingWorldTest: React.FC<{dbg?: number}> = ({dbg = 0}) => { DBG = dbg; return (
  <CharacterStyleContext.Provider value={STYLE}>
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <Sequence durationInFrames={SCENE}><MarketScene /></Sequence>
      <Sequence from={SCENE} durationInFrames={SCENE}><ShoreScene /></Sequence>
      <Sequence from={SCENE * 2} durationInFrames={SCENE}><GardenScene /></Sequence>
      <Sequence from={SCENE * 3} durationInFrames={SCENE}><Market3DScene /></Sequence>
    </AbsoluteFill>
  </CharacterStyleContext.Provider>
); };
export const LIVING_WORLD_FRAMES = SCENE * 4;
