/* PROOF PAGES of "sin" (never part of the video): the cast as it will be FRAMED, and the garden in every light state.
   SinCastSheet: one frame a page. SinSetTest: one frame a light state or piece. Stills: out/sin/cast, out/sin/set. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampstandStyle} from '../engine/Lampstand';
import {lightPlan} from '../engine/light/LightPlan';
import {Lit} from '../engine/light/LightKit';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {Adam, Eve, ADAM_BODY, EVE_BODY, EVE_SKIN, EVE_SKIN_SHADE, BODY, collarY} from './SinCast';
import {TrueHand} from '../characters/HandModel';
import {BRANCH_TIP, branchPose, CUT, CUT_BRANCH_AT, CUT_SCAR, CutBranch, CutScar, EVE_AT_TREE, FORK, FigBushCover, Fruit, FruitBranch, GardenSky, GrassCover, GroundShadow, HIDE, LeafCover, MEADOW, RAYS_HOME, Rays, RaysAt, SinP3, SinStage, TREE, gardenLook, mixLook, place} from './SinWorld';

const VIEW = {f: 1883, horizon: 700, cx: 540, camH: 1.6, heading: 0};
const Tag: React.FC<{text: string; y?: number}> = ({text, y = 300}) => <text x={100} y={y} fontFamily="Georgia, serif" fontSize={40} fontWeight={700} fill="#1B1611" stroke="#FFF8E0" strokeWidth={8} paintOrder="stroke">{text}</text>;
/** ruler: the BODY lines of a figure placed at p */
const Guide: React.FC<{p: {x: number; y: number; scale: number}; k: number; side?: 1 | -1}> = ({p, k, side = 1}) => (
  <g>{(Object.entries(BODY) as [string, number][]).filter(([n]) => n !== 'headW').map(([n, v]) => { const y = p.y + v * p.scale * k; return <g key={n}><line x1={p.x - 190 * side} x2={p.x + 250 * side} y1={y} y2={y} stroke="#C2261E" strokeWidth={2} strokeDasharray="10 8" /><text x={p.x + 255 * side} y={y + 8} textAnchor={side > 0 ? 'start' : 'end'} fontSize={24} fontFamily="monospace" fill="#C2261E">{n} {v}</text></g>; })}</g>
);

export const SIN_CAST_PAGES = 8;
export const SinCastSheet: React.FC = () => {
  const f = useCurrentFrame(), t = 1.2, look = gardenLook('morning'), plan = lightPlan({view: VIEW, from: {az: 35, height: 42, kind: 'sun'}});
  const L = (X: number, el: React.ReactNode) => <Lit plan={plan} at={{X, Z: 6}} shadow={false} edge={2}>{el}</Lit>;
  const two = (s: number, y: number, xa = 310, xe = 770) => ({a: {x: xa, y, scale: s}, e: {x: xe, y, scale: s}});
  let body: React.ReactNode = null, over: React.ReactNode = null, tag = '';
  if (f === 0) { // bare, front, as framed: cut at the collarbone by the leaf cover
    const {a, e} = two(1.55, 1650); tag = '1 bare, front: leaves from the collarbone';
    const ca = collarY(a, ADAM_BODY.heightK), ce = collarY(e, EVE_BODY.heightK);
    body = <>{L(-0.5, <Adam state="bare" {...a} t={t} seed={3} />)}{L(0.5, <Eve state="bare" {...e} t={t} seed={12} />)}</>;
    over = <LeafCover id="c0" top={(x) => ca + (ce - ca) * Math.min(1, Math.max(0, (x - 400) / 280))} look={look} t={t} seed={2} />;
  } else if (f === 1) { // bare, from behind: grass to the shoulder blades
    const {a, e} = two(1.55, 1650); tag = '2 bare, from behind: grass to the shoulder blades';
    body = <>{L(-0.5, <Adam state="bare" back {...a} t={t} seed={3} />)}{L(0.5, <Eve state="bare" back {...e} t={t} seed={12} />)}</>;
    const ga = a.y + (BODY.shoulder + 26) * a.scale * ADAM_BODY.heightK, ge = e.y + (BODY.shoulder + 26) * e.scale * EVE_BODY.heightK;
    over = <GrassCover id="g1" top={(x) => ga + (ge - ga) * Math.min(1, Math.max(0, (x - 400) / 280))} look={look} t={t} seed={4} />;
  } else if (f === 2) { // the fig-leaf coverings, whole (to judge them; in the video they stand behind the bush)
    const {a, e} = two(1.3, 1560); tag = '3 fig-leaf coverings (judging page: never framed like this)';
    body = <>{L(-0.5, <Adam state="leaves" {...a} t={t} seed={3} />)}{L(0.5, <Eve state="leaves" {...e} t={t} seed={12} />)}<Guide p={a} k={ADAM_BODY.heightK} side={-1} /></>;
    over = <GrassCover id="g2" top={1560 - 190} look={look} t={t} seed={5} blade={120} />;
  } else if (f === 3) { // the fig-leaf state as framed: behind the fig bush from the chest down
    const {a, e} = two(1.5, 1640); tag = '4 fig-leaf state as framed: behind the fig bush';
    body = <>{L(-0.5, <Adam state="leaves" {...a} t={t} seed={3} />)}{L(0.5, <Eve state="leaves" {...e} t={t} seed={12} />)}</>;
    over = <FigBushCover id="b3" x0={40} x1={1040} top={e.y + BODY.chest * e.scale * EVE_BODY.heightK + 30} bottom={1700} look={look} t={t} seed={3} leaf={150} />;
  } else if (f === 4) { // tunics of skin, full length, front
    const {a, e} = two(1.3, 1560); tag = '5 tunics of skin, full length';
    body = <>{L(-0.5, <Adam state="tunic" {...a} t={t} seed={3} />)}{L(0.5, <Eve state="tunic" {...e} t={t} seed={12} />)}<Guide p={e} k={EVE_BODY.heightK} /></>;
  } else if (f === 5) { // tunics from behind
    const {a, e} = two(1.3, 1560); tag = '6 tunics from behind';
    body = <>{L(-0.5, <Adam state="tunic" back {...a} t={t} seed={3} />)}{L(0.5, <Eve state="tunic" back {...e} t={t} seed={12} />)}</>;
  } else if (f === 6) { // the reaching hand: kinds (rows) by roll (columns), to pick by eye
    tag = '7 hand kinds x roll 0 60 100 150 (last row: mirrored ball)';
    const kinds = ['relaxed', 'open', 'cup', 'ball', 'ball'] as const, rolls = [0, 60, 100, 150];
    body = <>{kinds.map((kd, r) => rolls.map((ro, c) => <g key={`${r}-${c}`}><Fruit x={150 + c * 250} y={420 + r * 300} r={45} id={`hg${r}${c}`} /><TrueHand x={235 + c * 250} y={610 + r * 300} ang={-115} side={r === 4 ? -1 : 1} kind={kd} t={t} skin={EVE_SKIN} shade={EVE_SKIN_SHADE} L={125} uid={`g${r}${c}`} seed={12} opts={{roll: ro, ...(kd === 'ball' ? {gripD: 62 * 125 / 62} : {})}} /></g>))}</>;
  } else { // faces close: two different grown faces
    const a = {x: 290, y: 2260, scale: 2.2}, e = {x: 800, y: 2200, scale: 2.2}; tag = '8 the two faces';
    body = <>{L(-0.5, <Adam state="bare" {...a} t={t} seed={3} />)}{L(0.5, <Eve state="bare" {...e} t={t} seed={12} />)}</>;
    const ca = collarY(a, ADAM_BODY.heightK), ce = collarY(e, EVE_BODY.heightK);
    over = <LeafCover id="c7" top={(x) => ca + (ce - ca) * Math.min(1, Math.max(0, (x - 440) / 220))} look={look} t={t} seed={7} leaf={190} />;
  }
  return (
    <AbsoluteFill style={{background: '#E9E2C4'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <GardenSky look={look} id="cs" />
        <LampstandStyle people="2027" close={f >= 6}>{body}</LampstandStyle>
        {over}
        <Tag text={tag} />
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------------------------------------ the set test */
const cam = (h: [number, number, number], H: number, faceY: number, yaw = 0, elev = 0, fov = 34, sx = 540) => frameExact(0, h, H, faceY, yaw, elev, fov, sx) as Cam3;
export const SIN_SET_PAGES = 12;
export const SinSetTest: React.FC = () => {
  const f = useCurrentFrame(), t = 1.2 + f * 0.01;
  const eve = (state: 'bare' | 'leaves' | 'tunic', pos: [number, number, number], extra: object = {}): SinP3 => ({id: 'eve', pos, height: 1.8 * EVE_BODY.heightK, draw: (p) => <Eve state={state} {...p} t={t} seed={12} {...extra} />});
  const adam = (state: 'bare' | 'leaves' | 'tunic', pos: [number, number, number], extra: object = {}): SinP3 => ({id: 'adam', pos, height: 1.8 * ADAM_BODY.heightK, draw: (p) => <Adam state={state} {...p} t={t} seed={3} {...extra} />});
  const branch = (look: ReturnType<typeof gardenLook>, c: Cam3, fruit = true): SinP3 => ({id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true, draw: () => <FruitBranch pose={branchPose(c)} look={look} t={t} fruit={fruit} id="sb" />});
  if (f === 0) { // dawn: the one tree, apart, wide
    const look = gardenLook('dawn'), c = cam([0.3, 1.9, 0], 9.5, 800, 8, 4, 34);
    return <SinStage t={t} cam={c} look={look} seed="t0" people={[branch(look, c)]} ground={<RaysAt id="r0" cam={c} at={[4.5, 0, -1]} t={t} look={look} wM={4} />} top={<Tag text="set 0  dawn: the one tree, apart" />} />;
  }
  if (f === 1) { // morning: Eve at the tree behind the leaf cover (shot 4 size), short soft shadow
    const look = gardenLook('morning'), c = cam([EVE_AT_TREE[0] - 0.2, 1.55, EVE_AT_TREE[2]], 2.6, 760, 0, 0, 34);
    const pe = place(c, EVE_AT_TREE);
    return <SinStage t={t} cam={c} look={look} seed="t1" people={[branch(look, c), eve('bare', EVE_AT_TREE)]} over={<LeafCover id="lc1" top={collarY(pe, EVE_BODY.heightK)} look={look} t={t} leaf={0.2 * pe.ppm} />} top={<Tag text="set 1  morning: at the tree, leaf cover from the collarbone" />} />;
  }
  if (f === 2) { // morning: the two in the meadow from behind, grass to the shoulder blades, rays ahead
    const look = gardenLook('morning'), A: [number, number, number] = [5.6, 0, 6], E: [number, number, number] = [6.5, 0, 6.1], c = cam([6.05, 1.5, 6], 3.4, 820, 0, 2, 34);
    const pa = place(c, A), pe = place(c, E), ga = pa.y + (BODY.shoulder + 26) * pa.scale * ADAM_BODY.heightK, ge = pe.y + (BODY.shoulder + 26) * pe.scale * EVE_BODY.heightK;
    return <SinStage t={t} cam={c} look={look} seed="t2" people={[adam('bare', A, {back: true}), eve('bare', E, {back: true})]} ground={<RaysAt id="r2" cam={c} at={[6.4, 0, -2]} t={t} look={look} wM={5} />}
      over={<GrassCover id="gc2" top={(x) => ga + (ge - ga) * Math.min(1, Math.max(0, (x - pa.x) / (pe.x - pa.x)))} look={look} t={t} blade={0.3 * pe.ppm} />} top={<Tag text="set 2  morning: from behind, grass to the shoulder blades" />} />;
  }
  if (f === 3) { // morning, wide: the path that splits
    const look = gardenLook('morning'), c: Cam3 = {pos: [3.2, 3.4, 20], target: [3.6, 0.6, 6], fov: 34};
    return <SinStage t={t} cam={c} look={look} seed="t3" people={[]} ground={<RaysAt id="r3" cam={c} at={RAYS_HOME} t={t} look={look} wM={5} />} top={<Tag text="set 3  the wide path splits: tree left, rays right" />} />;
  }
  if (f === 4) { // the gold draining to grey, halfway
    const look = mixLook(gardenLook('morning'), gardenLook('grey'), 0.5), c = cam([0.3, 1.9, 0], 9.5, 800, 8, 4, 34);
    return <SinStage t={t} cam={c} look={look} seed="t4" people={[branch(look, c, false)]} top={<Tag text="set 4  the light goes: halfway to grey" />} />;
  }
  if (f === 5) { // grey: the long hard shadow toward the lens, the two behind the fig bush
    const look = gardenLook('grey'), A: [number, number, number] = [HIDE[0] - 0.4, 0, HIDE[2] + 0.3], E: [number, number, number] = [HIDE[0] + 0.45, 0, HIDE[2] + 0.35], c: Cam3 = {pos: [HIDE[0] + 0.2, 2.6, HIDE[2] + 11], target: [HIDE[0], 0.5, HIDE[2] + 2.6], fov: 34};
    const pe = place(c, E);
    return <SinStage t={t} cam={c} look={look} seed="t5" people={[adam('leaves', A), eve('leaves', E)]}
      ground={<><GroundShadow id="s5a" cam={c} at={A} dir={[0.04, 1]} len={6.6} h={1.85} from={0.25} /><GroundShadow id="s5e" cam={c} at={E} dir={[0.04, 1]} len={6.3} h={1.73} from={0.25} /></>}
      over={<FigBushCover id="fb5" x0={pe.x - 2.0 * pe.ppm} x1={pe.x + 1.1 * pe.ppm} top={pe.y + BODY.chest * pe.scale + 0.05 * pe.ppm} bottom={pe.y + 0.12 * pe.ppm} look={look} t={t} leaf={0.24 * pe.ppm} />} top={<Tag text="set 5  grey: the long hard shadow, the fig bush" />} />;
  }
  if (f === 6) { // grey, close: the fig-leaf state behind the bush (shot 22 size)
    const look = gardenLook('grey'), A: [number, number, number] = [HIDE[0] - 0.4, 0, HIDE[2] + 0.3], E: [number, number, number] = [HIDE[0] + 0.45, 0, HIDE[2] + 0.35], c = cam([HIDE[0], 1.5, HIDE[2] + 0.3], 3.0, 800, 0, 0, 34);
    const pe = place(c, E);
    return <SinStage t={t} cam={c} look={look} seed="t6" people={[adam('leaves', A), eve('leaves', E)]}
      over={<FigBushCover id="fb6" x0={-40} x1={1120} top={pe.y + BODY.chest * pe.scale + 0.02 * pe.ppm} bottom={1980} look={look} t={t} leaf={0.24 * pe.ppm} />} top={<Tag text="set 6  grey: behind the fig bush, chest down" />} />;
  }
  if (f === 7) { // grey: the cut branch beside its green trunk
    const look = gardenLook('grey'), c: Cam3 = {pos: [CUT[0] + 0.9, 1.3, CUT[2] + 4.2], target: [CUT[0] + 0.4, 0.7, CUT[2]], fov: 34};
    const pb = place(c, CUT_BRANCH_AT), ps = place(c, CUT_SCAR);
    return <SinStage t={t} cam={c} look={look} seed="t7" people={[{id: 'cut', pos: CUT_BRANCH_AT, raw: true, draw: () => <><CutScar x={ps.x} y={ps.y} s={ps.ppm} /><CutBranch x={pb.x} y={pb.y} s={pb.ppm * 1.6} wither={0.55} look={look} /></>}]} top={<Tag text="set 7  the cut branch beside the green trunk" />} />;
  }
  if (f === 8) { // evening blue, cold
    const look = gardenLook('evening'), A: [number, number, number] = [5.6, 0, 6], E: [number, number, number] = [6.5, 0, 6.1], c: Cam3 = {pos: [6.0, 2.2, 13.5], target: [6.1, 1.1, 6], fov: 34};
    return <SinStage t={t} cam={c} look={look} seed="t8" people={[adam('tunic', A, {back: true}), eve('tunic', E, {back: true})]} top={<Tag text="set 8  evening blue: tunics, from behind" />} />;
  }
  if (f === 9) { // evening, warmed by the rays that have come back
    const look = gardenLook('evening', {warm: 0.85}), A: [number, number, number] = [5.6, 0, 6], E: [number, number, number] = [6.5, 0, 6.1], c: Cam3 = {pos: [6.0, 2.2, 13.5], target: [6.1, 1.1, 6], fov: 34};
    return <SinStage t={t} cam={c} look={look} seed="t9" people={[adam('tunic', A, {back: true}), eve('tunic', E, {back: true})]} ground={<><RaysAt id="r9" cam={c} at={[6.2, 0, 2.5]} t={t} look={look} wM={5} /><GroundShadow id="s9a" cam={c} at={A} dir={[0, 1]} len={5} h={1.85} dark={0.4} /><GroundShadow id="s9e" cam={c} at={E} dir={[0, 1]} len={4.7} h={1.73} dark={0.4} /></>} top={<Tag text="set 9  evening warmed: the rays are back" />} />;
  }
  if (f === 10) { // morning: the two full length in tunics is NOT a morning state; this page: the short soft shadows of shot 4
    const look = gardenLook('morning'), A: [number, number, number] = [5.6, 0, 6], E: [number, number, number] = [6.5, 0, 6.1], c: Cam3 = {pos: [6.0, 3.0, 13], target: [6.1, 0.9, 6], fov: 34};
    const pa = place(c, A), pe = place(c, E), top = (x: number) => { const ya = pa.y + BODY.shoulder * pa.scale * ADAM_BODY.heightK, ye = pe.y + BODY.shoulder * pe.scale * EVE_BODY.heightK; return ya + (ye - ya) * Math.min(1, Math.max(0, (x - pa.x) / (pe.x - pa.x))); };
    return <SinStage t={t} cam={c} look={look} seed="t10" people={[adam('bare', A), eve('bare', E)]}
      ground={<><GroundShadow id="s10a" cam={c} at={[A[0], 0, A[2] + 0.9]} dir={[-0.5, 0.9]} len={1.3} h={1.85} dark={0.2} soft={10} /><GroundShadow id="s10e" cam={c} at={[E[0], 0, E[2] + 0.9]} dir={[-0.5, 0.9]} len={1.2} h={1.73} dark={0.2} soft={10} /></>}
      over={<GrassCover id="gc10" x0={pa.x - 1.6 * pa.ppm} x1={pe.x + 1.6 * pe.ppm} bottom={pa.y + 0.9 * pa.ppm} top={top} look={look} t={t} blade={0.3 * pe.ppm} />} top={<Tag text="set 10  morning: shoulder-deep grass, short soft shadows" />} />;
  }
  // the 2D pieces alone, big
  const look = gardenLook('dawn');
  return (
    <AbsoluteFill style={{background: '#101010'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <GardenSky look={look} id="p11" />
        <Rays id="r11" x={760} y={1100} t={t} look={look} w={520} />
        <FruitBranch pose={branchPose({pos: [0.9, 1.75, 2.6], target: [0.6, 1.8, 1], fov: 34})} look={look} t={t} id="fb11" turnLeaf={0.8} />
        <Fruit x={240} y={980} r={120} id="f11a" /><Fruit x={560} y={980} r={120} bitten id="f11b" />
        <CutBranch x={130} y={1330} s={900} wither={0} look={look} /><CutBranch x={130} y={1520} s={900} wither={0.6} look={look} />
        <Tag text="set 11  the 2D pieces: branch, fruit, bitten fruit, rays, cut branch" y={1700} />
      </svg>
    </AbsoluteFill>
  );
};
void TREE; void FORK; void MEADOW;
