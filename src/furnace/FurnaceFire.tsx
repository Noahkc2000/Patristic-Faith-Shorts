/* THE SHOTS INSIDE THE FIRE of "The fire burned one thing": four walking (S9b), the fourth (S9c, the one spectacle), and
   the ropes (S12: the hero moment, the answer, and the picture that loops into frame 0).
   The fourth figure (Dan 3:25) is light and an outline: never a face, never a ring round a head. */
import React from 'react';
import {LampRig} from '../engine/Lampstand';
import type {Cam3} from '../engine/camera/Lens';
import {Flame} from '../fx/pro/Elements';
import {KeyWord, Label} from '../engine/words/WordsKit';
import {V3} from '../engine/Stylized3DEnvironment';
import {lampPlans3, lightPlan3} from '../engine/light/LightPlan3';
import {CUT, T} from './furnaceTimes';
import {ABEDNEGO, MESHACH, SHADRACH} from './FurnaceCast';
import {Dura} from './FurnaceWorld';
import {DURA_DAY, DURA_SMOKE, FStage, LightFigure, P3, TIED_HANDS, c01, drift, ease, fireRow, mix, mixCam, mouthPath, outExpo, scr, tiedGroup} from './FurnaceArt';
import {InnerArch} from './FurnaceOpen';

type PP = {x: number; y: number; scale: number};
type Shot = React.FC<{t: number}>;
const never = (x: unknown) => x as never;

/* =====================================================================================================================
   S9b · 29.70 - 32.13 s · "I see four, walking in the fire."
   What the king sees: through the white-hot mouth, FOUR figures walking, their arms free. The count lands on them:
   1, 2, 3 ... and "4" ON the word, on the one who is made of light.
   ===================================================================================================================== */
const F1: Cam3 = {pos: [0.1, 1.62, 6.3], target: [0, 1.2, 0], fov: 44};   // (pass 2) aimed lower: the faces sit above mid-height, clear of YouTube's button column on the right
const WALKERS = [{id: 'mesh', look: MESHACH, x: -1.12, z: -2.1, seed: 52, ph: 0}, {id: 'shad', look: SHADRACH, x: -0.36, z: -1.7, seed: 51, ph: 1.3}, {id: 'abed', look: ABEDNEGO, x: 1.14, z: -2.0, seed: 53, ph: 2.2}];
const FOURTH = {x: 0.42, z: -2.3, h: 2.3};
/** a man walking toward us in the fire, loose: the body rides the step, the arms swing, the eyes lift */
const walkerP3 = (cam: Cam3, t: number, w: typeof WALKERS[number], z: number, clip: string, o: {lookX?: number; turn?: number; face?: unknown; arms?: 'swing' | 'up' | 'chest'; upW?: number} = {}): P3 => {
  const st = t * 3.3 + w.ph, bob = Math.abs(Math.sin(st)) * 0.03, sw = Math.sin(st) * 16, uw = o.upW ?? 150;
  const hands = o.arms === 'up' ? {l: [-uw, -470] as [number, number], r: [uw, -476] as [number, number]}
    : o.arms === 'chest' ? {l: [-102, -220 + sw * 0.4] as [number, number], r: [30, -340] as [number, number]}
    : {l: [-102, -220 + sw] as [number, number], r: [102, -220 - sw] as [number, number]};
  return {id: w.id, pos: [w.x, bob, z], noShadow: true, draw: (p: PP) => (
    <g clipPath={`url(#${clip})`}>
      <LampRig {...p} look={w.look} t={t + w.ph} seed={w.seed} holy shadow={false} autoPose={false} darts={false} weight={false} acting={never(o.face ?? [[-1, 'peaceful']])}
        lookX={o.lookX ?? 0} turn={o.turn ?? 0} lookY={-0.25} hands={hands} handShape={never(o.arms === 'up' ? {l: 'palmUp', r: 'palmUp'} : o.arms === 'chest' ? {l: 'relaxed', r: 'open'} : {l: 'relaxed', r: 'relaxed'})} />
    </g>)};
};
const lightP3 = (cam: Cam3, t: number, pos: V3, h: number, clip: string, o = 1, id = 'lf'): P3 => ({id: 'fourth', pos, raw: true, draw: () => {
  const s = scr(cam, pos), H = s.ppm * h;
  // (pass 2) the white-hot fire is pale gold, so a white figure needs something deeper behind it: the heart of the fire, a soft amber round him
  return <g clipPath={`url(#${clip})`}>
    <defs><radialGradient id={`${id}core`}><stop offset="0" stopColor="#CC6A16" stopOpacity={0.8 * o} /><stop offset="0.6" stopColor="#DA8222" stopOpacity={0.5 * o} /><stop offset="1" stopColor="#E89A30" stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={s.x} cy={s.y - H * 0.52} rx={H * 0.5} ry={H * 0.78} fill={`url(#${id}core)`} />
    <LightFigure x={s.x} y={s.y} h={H} t={t} o={o} id={id} /></g>; }});

export const Four: Shot = ({t}) => {
  const k = c01((t - CUT.s15) / (CUT.s16 - CUT.s15)), cam = drift(F1, ease(k), [0, 0, -0.9]);
  const mp = mouthPath(cam), adv = 0.5 * k;
  const men = WALKERS.map((w, i) => walkerP3(cam, t, w, w.z + adv, 'f4Mouth', {arms: i === 2 ? 'up' : 'swing', lookX: i === 0 ? 0.3 : i === 1 ? 0.35 : -0.4, turn: i === 2 ? -0.2 : 0.15}));
  const fourth = lightP3(cam, t, [FOURTH.x, 0, FOURTH.z + adv], FOURTH.h, 'f4Mouth', 1);
  const clip: P3 = {id: 'clip', pos: [0, 0, -6], raw: true, draw: () => <defs><clipPath id="f4Mouth"><path d={mp} /></clipPath></defs>};
  // the count: a number over each head; "4" on the word
  const heads = [...WALKERS.map((w) => scr(cam, [w.x, 2.02, w.z + adv])), scr(cam, [FOURTH.x, FOURTH.h + 0.2, FOURTH.z + adv])];
  const order = [0, 1, 3, 2];                                           // left to right on the screen: Meshach, Shadrach, the fourth, Abednego
  const at = [T.isee - 0.02, T.isee + 0.12, T.four, T.isee + 0.26];
  return (
    <FStage t={t} cam={cam} preset={DURA_SMOKE} seed="f15" grade="neutral" people={[clip, fourth, ...men]} fire={{heat: 1, burst: 0.1, id: 'f4', frontK: 0.42, glowK: 0.35, white: 1}} fireLight={1} particles={null} set={<Dura t={t} heat={1} dais={false} statue={false} />}>
      {order.map((i, n) => i === 3
        ? <KeyWord key={i} text="4" at={T.four} until={CUT.s16} x={heads[3].x} y={heads[3].y - 70} size={170} t={t} />
        : <Label key={i} text={String(n === 3 ? 3 : n + 1)} at={at[n === 3 ? 3 : n]} until={CUT.s16} x={heads[i].x} y={heads[i].y - 40} anchor="middle" size={84} g="count" t={t} />)}
    </FStage>
  );
};

/* =====================================================================================================================
   S9c · 32.13 - 34.60 s · "And the fourth looks like a god."  ·  THE ONE SPECTACLE (a light reveal)
   We go through the mouth. The three have turned to the fourth, who is taller than a man and made of light. A quiet
   beat (the picture a little darker), then the light swells and peaks ON "god", and is held. No shake, no flash above 0.35.
   ===================================================================================================================== */
/* (pass 2) ALL THREE are here with the fourth (Shadrach was missing: three walked in the shot before, two stood in this
   one), and the push stops farther back: at its end the frame edge cut Meshach on the left and Abednego's raised hand
   on the right. Left to right as in the shot before: Meshach, Shadrach, the fourth, Abednego. */
const G1: Cam3 = {pos: [0.12, 1.62, 5.3], target: [0.18, 1.2, 0], fov: 43}, G2: Cam3 = {pos: [0.16, 1.66, 4.8], target: [0.16, 1.2, -2.3], fov: 43};   // four across need the width: a short push only, and the fourth stands in clear fire between them
export const Fourth: Shot = ({t}) => {
  const k = c01((t - CUT.s16) / (CUT.s17 - CUT.s16)), cam = drift(mixCam(G1, G2, ease(k * 1.1)), k, [0, 0.02, -0.2]);
  const mp = mouthPath(cam);
  const quiet = ease((t - (T.fourth + 0.1)) / 0.4) * (1 - ease((t - (T.god2 - 0.42)) / 0.3)), swell = ease((t - (T.god2 - 0.45)) / 0.45);
  const fz = -2.3, fpos: V3 = [0.5, 0, fz];   // in front of the fire's own back plane (z -2.4): one step deeper and the figure of light was hidden by it
  const men: P3[] = [
    walkerP3(cam, t, {...WALKERS[0], x: -0.86, ph: 0}, -1.6, 'f5Mouth', {lookX: 0.75, turn: 0.42, face: [[-1, 'peaceful'], [T.god2 - 0.25, 'gentle']]}),   // the youngest: no round open mouth on a holy face
    walkerP3(cam, t, {...WALKERS[1], x: -0.2, ph: 1.3}, -2.0, 'f5Mouth', {lookX: 0.8, turn: 0.46, arms: 'chest', face: [[-1, 'peaceful'], [T.god2 - 0.3, 'warm']]}),   // Shadrach, nearest the fourth, his hand on his chest
    walkerP3(cam, t, {...WALKERS[2], x: 1.18, ph: 2.2}, -1.75, 'f5Mouth', {lookX: -0.75, turn: -0.42, arms: 'up', upW: 122, face: [[-1, 'peaceful'], [T.god2 - 0.2, 'wonder']]}),
  ];
  // the quiet beat darkens the FIRE behind the fourth, never the fourth itself (a dark veil over the whole frame turned the figure of light grey)
  const dimBehind: P3 = {id: 'dim', pos: [fpos[0], 0, fz - 0.07], raw: true, draw: () => <g clipPath="url(#f5Mouth)"><rect x={0} y={0} width={1080} height={1920} fill="#1A0C06" opacity={0.3 * quiet} /></g>};
  const fourth = lightP3(cam, t, fpos, 2.3, 'f5Mouth', 1, 'lf2');
  const clip: P3 = {id: 'clip', pos: [0, 0, -6], raw: true, draw: () => <defs><clipPath id="f5Mouth"><path d={mp} /></clipPath></defs>};
  const s = scr(cam, [fpos[0], 1.3, fz]);
  // broad rays from behind the WHOLE figure (never a ring round the head): they grow as the light swells
  const rays: P3 = {id: 'rays', pos: [fpos[0], 0, fz - 0.04], raw: true, draw: () => (
    <g clipPath="url(#f5Mouth)" style={{mixBlendMode: 'screen'}} opacity={0.25 + 0.6 * swell}>
      <defs><radialGradient id="f5X"><stop offset="0" stopColor="#FFFFFF" stopOpacity={0.9} /><stop offset="0.4" stopColor="#FFF0C0" stopOpacity={0.45} /><stop offset="1" stopColor="#FFD890" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={s.x} cy={s.y} rx={330 + 260 * swell} ry={640 + 380 * swell} fill="url(#f5X)" />
      {Array.from({length: 11}, (_, i) => { const a = -Math.PI / 2 + (i - 5) * 0.3, L = (700 + 600 * swell) * (0.8 + 0.2 * Math.sin(t * 1.3 + i));
        return <path key={i} d={`M ${s.x} ${s.y} L ${s.x + Math.cos(a - 0.045) * L} ${s.y + Math.sin(a - 0.045) * L} L ${s.x + Math.cos(a + 0.045) * L} ${s.y + Math.sin(a + 0.045) * L} Z`} fill="#FFF3CC" opacity={0.5 * swell} />; })}
    </g>)};
  const top = (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#1A0C06" opacity={0.08 * quiet} />
      <rect x={0} y={0} width={1080} height={1920} fill="#FFF6DC" opacity={0.3 * c01((t - (T.god2 - 0.06)) / 0.06) * (1 - c01((t - T.god2 - 0.02) / 0.3))} />
    </g>
  );
  return <FStage t={t} cam={cam} preset={DURA_SMOKE} seed="f16" people={[clip, dimBehind, rays, fourth, ...men]} fire={{heat: 1, burst: 0.1, noLick: true, id: 'f5', frontK: 0.36, glowK: 0.3, white: 1}} fireLight={1} particles={null} top={top} close set={<Dura t={t} heat={1} dais={false} statue={false} />} />;
};

/* =====================================================================================================================
   S12 · 43.50 - 47.75 s · "On those three, the fire burned one thing: the ropes."  ·  THE HERO MOMENT AND THE ANSWER
   Inside the fire again, the SAME view as frame 0 (we look out through the arch), but now the three stand IN the fire,
   facing us, still tied. The ropes glow, char, part coil by coil and fall as ash; ON "the ropes" their freed hands rise.
   The answer lands where the question stood. The video cuts while the camera still moves and loops into frame 0.
   ===================================================================================================================== */
const R1: Cam3 = {pos: [0.1, 1.64, -6.25], target: [0, 1.3, 0.4], fov: 53};
/** the freed hands, each man his own way: Shadrach lifts both (orans), Abednego opens his out to the sides, palms up, Meshach holds
    his open hands out in front of him and looks at them */
const MEN_R = [{id: 'abed', look: ABEDNEGO, x: 0.86, z: -1.2, seed: 53, d: 0.1, up: [162, -322] as [number, number], shape: 'palmUp', look2: -0.3, joy: 'relief'},
  {id: 'mesh', look: MESHACH, x: -0.84, z: -1.15, seed: 52, d: 0.18, up: [74, -352] as [number, number], shape: 'palmUp', look2: 0.7, joy: 'gentle'},
  {id: 'shad', look: SHADRACH, x: 0.02, z: -0.82, seed: 51, d: 0, up: [150, -604] as [number, number], shape: 'palmOut', look2: -0.5, joy: 'relief'}];
/** how far the ropes have burned: glowing from "the fire", charred on "burned", parting coil by coil, gone on "the ropes" */
const burnAt = (t: number) => t < T.burned3 ? 0.44 * ease((t - (T.fire4 - 0.2)) / (T.burned3 - T.fire4 + 0.2)) : t < T.the9 ? mix(0.44, 0.8, c01((t - T.burned3) / (T.the9 - T.burned3))) : mix(0.8, 1, c01((t - T.the9) / 0.17));
export const RopesBurn: Shot = ({t}) => {
  const k = c01((t - CUT.s22) / (CUT.end - CUT.s22)), cam = drift(R1, k, [0.06, 0.03, 0.22]);
  const plans = [lightPlan3({cam, key: DURA_DAY.keyDir, kind: 'sun', t}), ...lampPlans3({cam, lamps: [never({kind: 'fire', at: [0, 1.3, -4.2], flames: 40})], t})];
  const men: P3[] = MEN_R.map((m) => {
    const burn = burnAt(t - m.d * 0.35), free = outExpo((t - (T.ropes - 0.14) - m.d * 0.5) / 0.42), dip = c01((t - (T.ropes - 0.3)) / 0.12) * (1 - c01((t - (T.ropes - 0.16)) / 0.1));
    const hx = mix(98, m.up[0], free), hy = mix(-214, m.up[1], free) + 10 * dip;
    return {id: m.id, pos: [m.x, 0, m.z] as V3, noShadow: true, draw: (p: PP) => (
      <g>
        {tiedGroup(p, <LampRig {...p} look={m.look} t={t + m.d * 9} seed={m.seed} holy shadow={false} autoPose={false} darts={false} weight={false}
          acting={never([[-1, 'solemn'], [T.burned3 + 0.3, 'peaceful'], [T.ropes - 0.05, m.joy]])} lookY={mix(0.3 * c01((t - T.burned3) / 0.4) * (1 - free), m.look2, free)} pitch={(m.look2 > 0 ? 0.14 : -0.08) * free}
          hands={{l: [-hx, hy], r: [hx, hy - 6]}} handShape={never(free > 0.25 ? {l: m.shape, r: m.shape} : {l: 'fist', r: 'fist'})} />, {seed: m.seed - 50, burn})}
        {/* small flames run along the rope while it burns; what is left of it falls as ash */}
        <g transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${p.scale.toFixed(4)})`}>
          {burn > 0.12 && burn < 0.97 && [[-78, -392], [16, -362], [84, -334], [-30, -322]].map(([fx, fy], i) => <Flame key={`f${i}`} t={t + i * 1.3 + m.d * 5} x={fx} y={fy} w={44} h={96 * c01((burn - 0.12) / 0.2) * (1 - c01((burn - 0.6 - i * 0.08) / 0.14))} tongues={1} glow={false} noBase soft={1.2} seed={`rf${m.id}${i}`} />)}
          {Array.from({length: 12}, (_, i) => { const t0 = T.burned3 + 0.25 + (i % 4) * 0.32 + m.d * 0.3 + (i % 3) * 0.07, u = (t - t0) / 0.9; if (u <= 0 || u >= 1) return null;
            const x = -110 + ((i * 53 + m.seed * 7) % 220), y = -400 + (i % 4) * 27 + 300 * u * u + 40 * u;
            return <rect key={i} x={x + Math.sin(u * 9 + i) * 10} y={y} width={12} height={7} rx={3} fill={i % 3 ? '#2A1A10' : '#E8832A'} opacity={1 - u} transform={`rotate(${(i * 40 + u * 200) % 360} ${x} ${y})`} />; })}
        </g>
      </g>)};
  });
  const arch: P3 = {id: 'arch', pos: [0, 0, -0.6], raw: true, draw: () => <InnerArch cam={cam} t={t} glow={0.3} />};
  const behind: P3 = {id: 'behind', pos: [0, 0, -1.0], raw: true, draw: () => <g>{fireRow(cam, t + 4, -1.0, {n: 7, spread: 3.0, w: 0.7, h: 1.25, seed: 'rb', tongues: 1})}</g>};
  const top = (
    <g>
      <defs><linearGradient id="rbG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFE9A0" stopOpacity={0.95} /><stop offset="0.5" stopColor="#FF9A2E" stopOpacity={0.5} /><stop offset="1" stopColor="#FF7A20" stopOpacity={0} /></linearGradient></defs>
      <rect x={0} y={1330} width={1080} height={590} fill="url(#rbG)" />
      <Flame t={t + 0.4} x={150} y={1990} w={520} h={860} tongues={5} glow={false} seed="of1" />
      <Flame t={t + 1.9} x={930} y={2000} w={520} h={820} tongues={5} glow={false} seed="of2" />
      <Flame t={t + 3.3} x={540} y={2010} w={760} h={540} tongues={7} glow={false} palette="holy" seed="of3" />
      <Flame t={t + 5.1} x={-30} y={1500} w={300} h={1000} tongues={3} glow={false} o={0.85} seed="of4" />
      <Flame t={t + 6.2} x={1110} y={1460} w={300} h={980} tongues={3} glow={false} o={0.85} seed="of5" />
    </g>
  );
  return (
    <FStage t={t} cam={cam} seed="f22" plans={plans} dim={0.2} people={[arch, behind, ...men]} particles="embers" close top={top} set={<Dura t={t} heat={0.3} smoke={false} />}>
      <KeyWord text="THE ROPES" at={T.ropes} x={540} y={300} size={150} t={t} />
    </FStage>
  );
};
