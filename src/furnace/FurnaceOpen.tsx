/* THE OPENING of "The fire burned one thing" (built FIRST: seconds 0 to 3.5). Opening gate: docs/furnace/hook_verdict.json.
   Three versions of the first-second event were drawn and compared (docs/furnace/hook_lab.md): the rope pulled tight
   (this one), thrown toward the lens from inside the fire (kept as the SECOND shot), and a wide view from outside.

   H1a · 0 - 1.79 s · "Three men were tied up and"  ·  THE ROPE.  The answer to the video's question is in the first
     picture: a soldier's fist hauls the last coil of rope tight across Shadrach's chest (it travels a quarter of the
     frame), his eyes come up from the rope to US, the other two are tied behind him, the furnace burns at the left.
     On "up" the knot is yanked and he is hauled toward the fire.
   H1b · 1.79 - 3.52 s · "thrown into a furnace."  ·  FROM INSIDE THE FIRE.  The three are heaved in toward the lens,
     one after another, through the arch; on "furnace" the flames rush OUT of the mouth at the soldiers. */
import React from 'react';
import {LampRig} from '../engine/Lampstand';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {Flame} from '../fx/pro/Elements';
import {Label} from '../engine/words/WordsKit';
import {V3} from '../engine/Stylized3DEnvironment';
import {CUT, T} from './furnaceTimes';
import {ABEDNEGO, KING, MESHACH, SHADRACH, soldier} from './FurnaceCast';
import {Dura, MOUTH} from './FurnaceWorld';
import {FStage, INK, P3, ROPE, ROPE_D, ROPE_Y, TIED_HANDS, c01, drift, ease, fireRow, mix, mouthPath, outExpo, scr, tiedGroup} from './FurnaceArt';

type PP = {x: number; y: number; scale: number};
const never = (x: unknown) => x as never;

/* =====================================================================================================================
   H1a · THE ROPE
   ===================================================================================================================== */
const S0: V3 = [1.0, 0, 2.4], M0: V3 = [0.5, 0, 1.25], A0: V3 = [1.86, 0, 1.45], SOL1: V3 = [0.33, 0, 3.05], SOL2: V3 = [2.75, 0, 1.2];
const A1 = frameExact(0, [S0[0], 1.5, S0[2]], 2.45, 0.385 * 1920, -14, 2, 34, 548) as Cam3;
/** the haul: 0 at frame 0 (the fist is at his chest, the rope slack) .. 1 (the coil is tight) */
const haulK = (t: number) => outExpo((t + 0.02) / 0.5);
/** the yank that ties it, on "up", and the drag toward the fire after it */
const yank = (t: number) => c01((t - (T.tied + 0.3)) / 0.07) * (1 - c01((t - (T.tied + 0.37)) / 0.28));
const drag = (t: number) => ease((t - (T.tied + 0.42)) / 0.5);

export const OpenRope: React.FC<{t: number}> = ({t}) => {
  const k = c01(t / 1.8), cam = drift(A1, k, [-0.05, 0.01, -0.22]);
  const h = haulK(t), y = yank(t), d = drag(t);
  // Shadrach is hauled a step toward the mouth (left and back) once the knot is tied
  const sPos: V3 = [S0[0] - 0.42 * d - 0.05 * y, 0, S0[2] - 0.6 * d];
  // his eyes: down on the rope, then up to us as the coil bites
  const up = ease((t - 0.34) / 0.2);
  // where the last coil lies on him (rig units), and where the fist is: it starts on his chest and hauls LEFT to the soldier
  const coilY = ROPE_Y[3];
  const sp = scr(cam, sPos), sc = sp.ppm * 1.75 / 700;                    // px per rig unit for him
  const anchor = {x: sp.x + 124 * sc, y: sp.y + (coilY - 6) * sc}, near = {x: sp.x - 128 * sc, y: sp.y + (coilY + 4) * sc};
  const fist = {x: mix(sp.x + 40 * sc, sp.x - 560 * sc, h) - 60 * sc * y, y: mix(sp.y + (coilY + 34) * sc, sp.y + (coilY - 30) * sc, h) + 14 * sc * y};
  const people: P3[] = [
    {id: 'sol2', pos: SOL2, height: 1.86, draw: (p) => <LampRig {...p} look={soldier(1)} t={t + 2} seed={62} shadow={false} autoPose={false} darts={false} acting={never([[-1, 'stern']])} turn={-0.4} lookX={-0.7}
      hands={{l: [-150, -372], r: [96, -214]}} handShape={never({l: 'grip', r: 'relaxed'})} />},
    {id: 'mesh', pos: M0, draw: (p) => tiedGroup(p, <LampRig {...p} look={MESHACH} t={t + 1.1} seed={52} holy shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
      acting={never([[-1, 'concern']])} turn={0.28} lookX={0.5} lookY={0.25} {...TIED_HANDS} />, {seed: 2})},
    {id: 'abed', pos: A0, draw: (p) => tiedGroup(p, <LampRig {...p} look={ABEDNEGO} t={t + 2.3} seed={53} holy shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
      acting={never([[-1, 'solemn']])} turn={-0.2} lookX={-0.3} lookY={-0.2} {...TIED_HANDS} />, {seed: 3})},
    {id: 'shad', pos: sPos, draw: (p) => tiedGroup(p, <LampRig {...p} look={SHADRACH} t={t} seed={51} holy shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
      acting={never([[-1, 'solemn']])} lookY={0.78 * (1 - up)} pitch={0.2 * (1 - up) + 0.05 * y} lookX={-0.12 * (1 - up)} {...TIED_HANDS} />, {seed: 1, n: 3, knot: t > T.tied + 0.3})},
    /* the LIVE coil: from his far side, across his chest, to the soldier's fist. Slack at first, then tight. */
    {id: 'liveRope', pos: [sPos[0], 0, sPos[2] + 0.12], raw: true, draw: () => {
      const sag = 46 * sc * (1 - h) * (1 - h);
      const d1 = `M ${anchor.x.toFixed(1)} ${anchor.y.toFixed(1)} Q ${((anchor.x + near.x) / 2).toFixed(1)} ${((anchor.y + near.y) / 2 + sag + 10 * sc).toFixed(1)} ${near.x.toFixed(1)} ${near.y.toFixed(1)}`;
      const d2 = `M ${near.x.toFixed(1)} ${near.y.toFixed(1)} Q ${((near.x + fist.x) / 2).toFixed(1)} ${((near.y + fist.y) / 2 + sag * 1.4).toFixed(1)} ${fist.x.toFixed(1)} ${fist.y.toFixed(1)}`;
      const on = h > 0.02 || t < 0.05;
      return (
        <g fill="none" strokeLinecap="round" opacity={on ? 1 : 0}>
          <path d={d1} stroke={INK} strokeWidth={21 * sc} /><path d={d1} stroke={ROPE} strokeWidth={14 * sc} />
          <path d={d2} stroke={INK} strokeWidth={21 * sc} /><path d={d2} stroke={ROPE} strokeWidth={14 * sc} />
          {Array.from({length: 7}, (_, i) => { const u = (i + 0.5) / 7, x = anchor.x + (near.x - anchor.x) * u, yy = anchor.y + (near.y - anchor.y) * u + (sag + 10 * sc) * 2 * u * (1 - u);
            return <path key={i} d={`M ${x - 5 * sc} ${yy + 6 * sc} l ${9 * sc} ${-11 * sc}`} stroke={ROPE_D} strokeWidth={3 * sc} />; })}
        </g>
      );
    }},
    /* the soldier who ties him: seen from behind at the left edge, his right arm hauling the rope toward himself */
    {id: 'sol1', pos: SOL1, height: 1.9, shade: true, draw: (p: PP) => {
      const hx = (fist.x - p.x) / p.scale, hy = (fist.y - p.y) / p.scale;
      return <LampRig {...p} look={soldier(0)} t={t} seed={61} back shadow={false} autoPose={false} darts={false} weight={false}
        hands={{l: [-102, -220], r: [hx, hy]}} handShape={never({l: 'relaxed', r: 'fist'})} />;
    }},
  ];
  return <FStage t={t} cam={cam} seed="f1" people={people} fire={{heat: 0.5, burst: 0.12}} fireLight={0.35} close set={<Dura t={t} heat={0.2} dais={false} statue={false} />} />;
};

/* =====================================================================================================================
   H1a · 0 - 2.23 s · FROM INSIDE THE FIRE (THE OPENING)
   We stand in the furnace and look out through its mouth: the three stand tied on the sill, the soldiers behind them,
   the king's dais far off. One, two, three: they are heaved in toward the lens. Frame 0: the first is already tipping.
   ===================================================================================================================== */
const B1: Cam3 = {pos: [0.12, 1.66, -4.3], target: [0, 1.22, 0.4], fov: 52};
/** a man heaved in: where his feet are `tau` seconds after he leaves the sill, and how far he has tipped (degrees).
    A film fall (about half of real gravity): the eye needs the half second to read a body in the air. */
const heave = (tau: number, from: V3, dx: number, L = 0.42, pre = 0): {pos: V3; tip: number} => {
  if (tau <= 0) { const lean = pre + (1 - pre) * ease((tau + L) / L); return {pos: [from[0], 0, from[2] - 0.16 * lean], tip: 9 * lean}; }
  return {pos: [from[0] + dx * tau, 0.7 * tau - 2.6 * tau * tau, from[2] - 0.16 - 2.0 * tau], tip: 9 + 14 * c01(tau / 0.7)};
};
/** when each man leaves the sill. Frame 0: the first is ALREADY in the air (he plunges past the lens by 0.6 s); the second
    is in the air at 1 s; the third goes ON "thrown". One, two, three: the viewer counts with the picture. */
export const GO = {shad: -0.12, mesh: 0.72, abed: T.thrown - 0.02};
const MEN_B = [
  {id: 'shad', look: SHADRACH, from: [0.05, 0, 0.42] as V3, t0: GO.shad, dx: 0.14, seed: 51, side: -1, L: 0.42, pre: 0},
  {id: 'mesh', look: MESHACH, from: [-0.62, 0, 0.6] as V3, t0: GO.mesh, dx: 0.75, seed: 52, side: -1, L: 0.4, pre: 0},
  {id: 'abed', look: ABEDNEGO, from: [0.7, 0, 0.66] as V3, t0: GO.abed, dx: -0.4, seed: 53, side: 1, L: 0.42, pre: 0},
];
/** a soldier's fingers over a man's shoulders, from behind (rig units): he is being shoved */
const ShoveFingers: React.FC<{skin?: string}> = ({skin = '#BC8A5E'}) => (
  <g>{[-1, 1].map((sd) => <g key={sd}>{[0, 1, 2, 3].map((i) => <rect key={i} x={sd * 104 - 7 + (i - 1.5) * 15 * sd} y={-470 + Math.abs(i - 1.5) * 3} width={14} height={36} rx={7} fill={skin} stroke={INK} strokeWidth={4} />)}</g>)}</g>
);
/** the brick round the mouth, seen from INSIDE: drawn as flat art (an opaque mask with the arch cut out of it), because the
    2D people outside must be seen only THROUGH the arch */
export const InnerArch: React.FC<{cam: Cam3; t: number; glow: number}> = ({cam, t, glow}) => {
  const hole = mouthPath(cam, -0.6), fl = 0.5 + 0.5 * Math.sin(t * 11) * Math.sin(t * 4.3);
  const rows = Array.from({length: 22}, (_, i) => scr(cam, [0, 0.24 * i, -0.6]).y);
  return (
    <g>
      <defs>
        <radialGradient id="iaG" cx="50%" cy="78%" r="80%"><stop offset="0" stopColor="#B4532A" /><stop offset="0.55" stopColor="#6E2E18" /><stop offset="1" stopColor="#2E1109" /></radialGradient>
        <clipPath id="iaC"><path d={`M -40 -40 H 1120 V 1960 H -40 Z ${hole}`} clipRule="evenodd" /></clipPath>
      </defs>
      <path d={`M -40 -40 H 1120 V 1960 H -40 Z ${hole}`} fill="url(#iaG)" fillRule="evenodd" />
      <g clipPath="url(#iaC)" stroke="#2A0F08" strokeWidth={5} opacity={0.55}>
        {rows.map((y, i) => <path key={i} d={`M -40 ${y.toFixed(1)} H 1120`} />)}
        {rows.slice(0, -1).map((y, i) => Array.from({length: 9}, (_, j) => <path key={`${i}-${j}`} d={`M ${-30 + j * 150 + (i % 2) * 75} ${y.toFixed(1)} V ${rows[i + 1].toFixed(1)}`} />))}
      </g>
      {/* the rim of the arch catches the fire */}
      <path d={hole} fill="none" stroke="#FFB45A" strokeWidth={10} opacity={0.5 + 0.25 * fl + 0.25 * glow} />
      <path d={hole} fill="none" stroke={INK} strokeWidth={5} />
    </g>
  );
};

export const OpenInside: React.FC<{t: number}> = ({t}) => {
  const k = c01((t - CUT.s1) / (CUT.s2 - CUT.s1)), cam = drift(B1, k, [0, 0.03, -0.42]);
  const men: P3[] = MEN_B.map((m) => {
    const tau = t - m.t0, f = heave(tau, m.from, m.dx, m.L, m.pre), air = tau > 0, shoved = tau > -m.L && tau < 0.06;
    // Meshach, the youngest, watches the first man go, then lifts his eyes
    const watch = m.id === 'mesh' ? ease((t - 0.04) / 0.2) * (1 - ease((t - 0.42) / 0.16)) : 0;
    return {id: m.id, pos: f.pos, noShadow: true, draw: (p: PP) => (
      <g transform={`rotate(${(f.tip * m.side).toFixed(2)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
        {tiedGroup(p, <LampRig {...p} look={m.look} t={t} seed={m.seed} holy shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
          acting={never(m.id === 'mesh' ? [[-1, 'solemn'], [0.08, 'concern'], [0.46, 'solemn']] : [[-1, 'solemn']])}
          lookY={air ? -0.55 : 0.75 * watch} lookX={0.7 * watch} turn={0.3 * watch} pitch={air ? -0.12 : 0.12 * watch} {...TIED_HANDS} />, {seed: m.seed - 50})}
        {shoved && <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.scale.toFixed(4)})`}><ShoveFingers /></g>}
      </g>)};
  });
  // the two soldiers who throw them stand behind; after each heave the thrower's arms are still out
  const lastGo = Math.max(...MEN_B.filter((m) => t > m.t0 - 0.1).map((m) => m.t0), -9), push = c01((t - lastGo + 0.1) / 0.12) * (1 - ease((t - lastGo - 0.25) / 0.3));
  const sol: P3[] = [{x: -0.5, i: 0, s: 61}, {x: 0.58, i: 1, s: 62}].map((q) => ({id: `sol${q.i}`, pos: [q.x, 0, 1.42] as V3, height: 1.88,
    draw: (p: PP) => <LampRig {...p} look={soldier(q.i)} t={t + q.i} seed={q.s} shadow={false} autoPose={false} darts={false} acting={never([[-1, 'stern']])}
      hands={{l: [mix(-104, -70, push), mix(-230, -350, push)], r: [mix(104, 70, push), mix(-230, -352, push)]}} handShape={never(push > 0.3 ? {l: 'palmOut', r: 'palmOut'} : {l: 'relaxed', r: 'relaxed'})} />}));
  // the king, far off on his dais, watching (seen once the first man has gone)
  const king: P3 = {id: 'king', pos: [0.15, 0.8, 15.7], shade: true, draw: (p: PP) => <LampRig {...p} look={KING} t={t} seed={71} shadow={false} autoPose={false} darts={false} acting={never([[-1, 'stern']])} hands={{l: [-104, -225], r: [150, -380]}} handShape={never({l: 'relaxed', r: 'point'})} />};
  const arch: P3 = {id: 'arch', pos: [0, 0, -0.6], raw: true, draw: () => <InnerArch cam={cam} t={t} glow={0} />};
  const top = (
    <g>
      {/* the fire we are standing in: across the bottom, up both sides, drawn after the grade so it stays fire-coloured */}
      <defs><linearGradient id="obG" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FFE9A0" stopOpacity={0.95} /><stop offset="0.5" stopColor="#FF9A2E" stopOpacity={0.5} /><stop offset="1" stopColor="#FF7A20" stopOpacity={0} /></linearGradient></defs>
      <rect x={0} y={1330} width={1080} height={590} fill="url(#obG)" />
      <Flame t={t + 0.4} x={150} y={1990} w={520} h={860} tongues={5} glow={false} seed="of1" />
      <Flame t={t + 1.9} x={930} y={2000} w={520} h={820} tongues={5} glow={false} seed="of2" />
      <Flame t={t + 3.3} x={540} y={2010} w={760} h={540} tongues={7} glow={false} palette="holy" seed="of3" />
      {MEN_B.map((m, i) => { const ts = m.t0 + 0.5, u = c01((t - ts) / 0.09) * (1 - c01((t - ts - 0.09) / 0.5)); if (u <= 0.01) return null;
        return <Flame key={m.id} t={t + i} x={[400, 560, 500][i]} y={2000} w={430} h={760 + 620 * u} tongues={4} glow={false} noBase soft={3} palette="holy" o={Math.min(1, u * 2)} seed={`pl${i}`} />; })}
      <Flame t={t + 5.1} x={-30} y={1500} w={300} h={1000} tongues={3} glow={false} o={0.85} seed="of4" />
      <Flame t={t + 6.2} x={1110} y={1460} w={300} h={980} tongues={3} glow={false} o={0.85} seed="of5" />
    </g>
  );
  return <FStage t={t} cam={cam} seed="f2" people={[king, ...sol, ...men, arch]} fireLight={0.9} particles="embers" close top={top} set={<Dura t={t} heat={0.2} smoke={false} />} />;
};

/* =====================================================================================================================
   H1b · 2.23 - 3.52 s · "into a furnace."  ·  THE FLAMES COME OUT
   A match cut on the arch: the same mouth, now from OUTSIDE and full of fire, two soldiers dark in front of it. The last
   of the three is still going in (the movement carries over the cut); ON "furnace" the fire rushes out of the mouth over
   the men who threw them (Dan 3:22). What happens to them is not shown: the flames cover them and we cut.
   H2 · 3.52 - 5.34 s · "They walked out alive."  ·  The SAME framing, later: three heads come out of the glare toward us.
   The fire still stands chest-high in front of them, so what the fire did to the ropes is not seen yet.
   ===================================================================================================================== */
const X1: Cam3 = {pos: [0.12, 1.5, 5.3], target: [0, 1.72, 0], fov: 51};
export const OpenBurst: React.FC<{t: number}> = ({t}) => {
  const k = c01((t - CUT.s2) / (CUT.s3 - CUT.s2)), cam = drift(X1, k, [0, 0.02, 0.5]);
  const burst = outExpo((t - (T.furnace1 - 0.06)) / 0.3), away = ease((t - (T.furnace1 - 0.02)) / 0.6);
  const shove = 1 - ease((t - CUT.s2 - 0.08) / 0.34);          // their arms are still out from the last shove when we cut
  // Abednego, seen from behind, going in: the same heave, now away from us
  const tau = t - GO.abed, f = {pos: [0.35 - 0.3 * tau, 0.7 * tau - 2.6 * tau * tau, 0.5 - 2.0 * tau] as V3, tip: 9 + 14 * c01(tau / 0.7)};
  const mp = mouthPath(cam);
  const abed: P3 = {id: 'abed', pos: f.pos, noShadow: true, draw: (p: PP) => (
    <g clipPath={f.pos[2] < 0.1 ? 'url(#obMouth)' : undefined}>
      <defs><clipPath id="obMouth"><path d={mp} /></clipPath></defs>
      <g transform={`rotate(${(-f.tip).toFixed(2)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
        {tiedGroup(p, <LampRig {...p} look={ABEDNEGO} t={t} seed={53} holy back shadow={false} autoPose={false} darts={false} weight={false} {...TIED_HANDS} />, {seed: 3, knot: false})}
      </g>
    </g>)};
  // the two who threw them: dark against the fire, thrown back and aside when it comes out
  const sol: P3[] = [{x: -0.9, z: 1.55, i: 0, s: 61, dir: -1}, {x: 0.98, z: 1.75, i: 1, s: 62, dir: 1}].map((q) => ({id: `sol${q.i}`, pos: [q.x + 0.75 * q.dir * away, -0.5 * away * away, q.z + 1.5 * away] as V3, height: 1.88,
    draw: (p: PP) => <g transform={`rotate(${(q.dir * 24 * away).toFixed(2)} ${p.x.toFixed(1)} ${p.y.toFixed(1)})`}>
      <LampRig {...p} look={soldier(q.i)} t={t + q.i} seed={q.s} back shadow={false} autoPose={false} darts={false}
        hands={{l: [mix(mix(-104, -150, shove), -170, burst), mix(mix(-232, -402, shove), -520, burst)], r: [mix(mix(104, 146, shove), 165, burst), mix(mix(-232, -396, shove), -500, burst)]}} handShape={never({l: 'open', r: 'open'})} />
    </g>}));
  const wall: P3 = {id: 'wall', pos: [0, 0, 0.5], raw: true, draw: () => burst <= 0.01 ? null : <g opacity={c01(burst * 2)}>{fireRow(cam, t, 0.5, {n: 6, spread: 1.2 + 2.6 * burst, w: 1.05, h: 1.4 + 3.2 * burst, seed: 'xa'})}</g>};
  const wave: P3 = {id: 'wave', pos: [0, 0, 1.2 + 2.6 * burst], raw: true, draw: () => burst <= 0.01 ? null : <g opacity={c01(burst * 2)}>{fireRow(cam, t + 3, 1.2 + 2.6 * burst, {n: 6, spread: 1.6 + 2.4 * burst, w: 0.9, h: 0.5 + 1.5 * burst, seed: 'xb'})}</g>};
  const top = burst > 0.02 ? (
    <g style={{mixBlendMode: 'screen'}} opacity={0.42 * burst}>
      <defs><radialGradient id="obX"><stop offset="0" stopColor="#FFD27A" stopOpacity={0.9} /><stop offset="1" stopColor="#FF7A20" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={540} cy={1050} rx={900} ry={1150} fill="url(#obX)" />
    </g>) : null;
  return <FStage t={t} cam={cam} seed="f3" people={[abed, wall, ...sol, wave]} fire={{heat: 0.5 + 0.5 * burst, burst}} fireLight={0.6} particles="embers" top={top}
    set={<Dura t={t} heat={0.3} dais={false} statue={false} />} />;
};

const X2: Cam3 = {pos: [0.12, 1.52, 5.6], target: [0, 0.95, 0], fov: 45};
export const WalkOut: React.FC<{t: number}> = ({t}) => {
  const k = c01((t - CUT.s3) / (CUT.s4 - CUT.s3)), cam = drift(X2, ease(k), [0, 0.02, -0.7]);
  const mp = mouthPath(cam), out = ease((t - (CUT.s3 - 0.1)) / 1.5);
  const men: P3[] = [{id: 'mesh', look: MESHACH, x: -0.66, z0: -2.3, z1: 0.25, seed: 52, d: 0.1}, {id: 'shad', look: SHADRACH, x: 0.02, z0: -2.1, z1: 0.95, seed: 51, d: 0}, {id: 'abed', look: ABEDNEGO, x: 0.7, z0: -2.32, z1: 0.2, seed: 53, d: 0.2}]   /* all three start IN FRONT of the deep fire layer (z -2.4): a man who crossed it popped in in one frame */.map((m) => {
    const u = ease((t - (CUT.s3 - 0.1) - m.d) / 1.5), z = mix(m.z0, m.z1, u), bob = Math.abs(Math.sin((t + m.d) * 6.2)) * 0.035 * (u < 0.97 ? 1 : 0);
    return {id: m.id, pos: [m.x, bob, z] as V3, noShadow: true, draw: (p: PP) => (
      <g clipPath={z < 0.05 ? 'url(#woMouth)' : undefined}>
        <defs><clipPath id="woMouth"><path d={mp} /></clipPath></defs>
        <LampRig {...p} look={m.look} t={t + m.d * 7} seed={m.seed} holy shadow={false} autoPose={false} darts={false} weight={false} acting={never([[-1, 'peaceful'], [T.alive - 0.1, 'warm']])} hands={{l: [-100, -214], r: [100, -214]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />
      </g>)};
  });
  // the fire still stands chest-high between us and them (what it did to the ropes is not seen yet)
  const low: P3 = {id: 'low', pos: [0, 0, 1.5], raw: true, draw: () => <g>{fireRow(cam, t, 1.5, {n: 13, spread: 3.8, w: 0.62, h: 1.32, seed: 'wl', sink: 0.2, tongues: 1})}</g>};
  const top = (
    <g style={{mixBlendMode: 'screen'}} opacity={0.3 * (1 - out)}>
      <defs><radialGradient id="woX"><stop offset="0" stopColor="#FFE9B0" stopOpacity={1} /><stop offset="1" stopColor="#FF9A30" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={540} cy={1000} rx={900} ry={1200} fill="url(#woX)" />
    </g>);
  return (
    <FStage t={t} cam={cam} seed="f4" people={[...men, low]} fire={{heat: 0.75, burst: 0.25, frontK: 0, noLick: true}} fireLight={0.8} particles={null} top={top} close set={<Dura t={t} heat={0.4} dais={false} statue={false} />}>
      <Label text="DANIEL 3:26" at={CUT.s3 + 0.22} until={CUT.s4} x={540} y={236} anchor="middle" size={62} t={t} />
    </FStage>
  );
};

/* =====================================================================================================================
   THE THIRD VERSION (drawn only to be compared, never in the video): a wide view from outside. The three stand tied in
   front of the blazing mouth, two soldiers shove them back toward it.
   ===================================================================================================================== */
const C1 = frameExact(0, [0, 1.5, 1.7], 4.3, 0.44 * 1920, 8, 3, 36, 540) as Cam3;
export const OpenWide: React.FC<{t: number}> = ({t}) => {
  const cam = drift(C1, c01(t / 2), [0, 0, -0.3]);
  const men: P3[] = [{id: 'mesh', look: MESHACH, pos: [-0.62, 0, 1.2] as V3, t0: 0.5, seed: 52}, {id: 'shad', look: SHADRACH, pos: [0, 0, 1.6] as V3, t0: -0.1, seed: 51}, {id: 'abed', look: ABEDNEGO, pos: [0.62, 0, 1.25] as V3, t0: 0.9, seed: 53}].map((m) => {
    const tau = t - m.t0, back = tau > 0 ? ease(tau / 0.7) : 0;
    return {id: m.id, pos: [m.pos[0], -0.4 * back * back, m.pos[2] - 1.9 * back] as V3, noShadow: back > 0.2, draw: (p: PP) => tiedGroup(p, <LampRig {...p} look={m.look} t={t} seed={m.seed} holy shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
      acting={never([[-1, 'solemn']])} lookY={-0.4 * back} {...TIED_HANDS} />, {seed: m.seed - 50})};
  });
  const sol: P3[] = [{x: -1.7, i: 0}, {x: 1.7, i: 1}].map((q) => ({id: `sol${q.i}`, pos: [q.x, 0, 2.3] as V3, height: 1.88, draw: (p: PP) => <LampRig {...p} look={soldier(q.i)} t={t + q.i} seed={61 + q.i} back shadow={false} autoPose={false} darts={false}
    hands={{l: [-104, -230], r: [104, -230]}} />}));
  return <FStage t={t} cam={cam} seed="f1c" people={[...men, ...sol]} fire={{heat: 0.5, burst: 0.2}} fireLight={0.3} set={<Dura t={t} heat={0.2} dais={false} statue={false} />} />;
};
