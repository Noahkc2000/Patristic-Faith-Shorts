/* STORY STAGE (Ultra T14, 2026-12-19; opt-in): draws a story pose from StoryPoses.ts.
     <StoryScene pose={poseById('welcomeArms')!} t={seconds} x={540} groundY={1500} k={0.9} look={LOOK} holy? partnerLook? />
   `t` = seconds from the start of the wind-up; put the WORD at `poseHit(pose)`. The scene draws the figure, the small
   things the pose needs (a basin, a beam, a lamb, a tear in the cloth) and a second person when the pose has one. */
import React from 'react';
import {BodyActor, type KneelSoft} from '../BodyActions';
import {Look} from '../../characters/Person';
import {LampRig} from '../Lampstand';
import {Plan, BodyState, NEUTRAL, REST, actorXf, P} from '../MotionLibrary';
import {RigProbeMarks, probeOn} from '../qa/RigProbe';
import {StoryPose, storyAt, keysOf, poseHit, Key} from './StoryPoses';

const INK = '#1B1611';
const IDLE: Plan = [{at: -9, do: 'idle'}];
const CLAY = '#B9764A', CLAY_D = '#8E5432', WOOD = '#8A6238', WOOD_D = '#62421F', STONE = '#B8AC96', STONE_D = '#8F8470', WATER = '#5E93A8', ROPE = '#C9B07A', WOOL = '#EFE8DA', WOOL_D = '#CFC4AE';

/* ---------- things held in a hand (drawn at the palm, in rig units) ---------- */
const HELD: Record<string, React.ReactNode> = {
  giftBox: (<g transform="translate(0 -34) scale(1.45)"><rect x={-30} y={-22} width={60} height={44} rx={5} fill="#C9A227" stroke={INK} strokeWidth={5} /><rect x={-30} y={-22} width={60} height={13} fill="#E0BE4A" stroke={INK} strokeWidth={4} /><circle cx={0} cy={2} r={5} fill="#9E2B22" stroke={INK} strokeWidth={3} /></g>),
  tambourine: (<g transform="translate(0 -34)"><ellipse cx={0} cy={0} rx={44} ry={40} fill="#E9DFC8" stroke={INK} strokeWidth={6} /><ellipse cx={0} cy={0} rx={30} ry={27} fill="none" stroke={WOOD_D} strokeWidth={3} opacity={0.5} />{[0, 72, 144, 216, 288].map((a) => <circle key={a} cx={44 * Math.cos((a * Math.PI) / 180)} cy={40 * Math.sin((a * Math.PI) / 180)} r={6} fill="#C9A227" stroke={INK} strokeWidth={3} />)}</g>),
  oilHorn: (<g transform="rotate(118) translate(0 -8)"><path d="M -14 -6 Q 10 -70 46 -84 Q 30 -40 16 4 Z" fill="#E4D6B4" stroke={INK} strokeWidth={5} strokeLinejoin="round" /><path d="M -14 -6 L 16 4" stroke="#C9A227" strokeWidth={8} strokeLinecap="round" /></g>),
  breadL: (<g transform="translate(-6 -14) scale(1.5)"><path d="M -34 -6 Q -30 -30 6 -28 L 14 -22 L 6 -12 L 14 -2 L 6 8 Q -28 14 -34 -6 Z" fill="#D9A862" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>),
  breadR: (<g transform="translate(6 -14) scale(1.5)"><path d="M 34 -6 Q 30 -30 -6 -28 L -14 -20 L -6 -10 L -14 0 L -6 8 Q 28 14 34 -6 Z" fill="#D9A862" stroke={INK} strokeWidth={5} strokeLinejoin="round" /></g>),
};

/** the acting cues of a pose: neutral, then the face of the wind-up, then the face of the extreme 6 frames before the body */
const useCues = (pose: StoryPose, holy?: boolean) => React.useMemo(() => {
  const K = keysOf(pose, holy), base = holy ? 'peaceful' : 'neutral';
  const cues: [number, string][] = [[-1, base]];
  if (!K) return cues;
  if (K.exprAnt) cues.push([0, K.exprAnt]);
  if (K.expr) cues.push([Math.max(0.02, K.pose.timing.ant - 0.2), K.expr]);
  const T = K.pose.timing; cues.push([T.ant + T.go + T.hold + T.back * 0.4, base]);
  return cues;
}, [pose, holy]);

export type StoryStageT = {ox: number; gy: number; k: number};

/** a static body from a key (the second person of a pose) */
const keyState = (k: Key): BodyState => ({...NEUTRAL, ...(k as Partial<BodyState>), hands: k.hands ? {l: k.hands.l ?? REST.l, r: k.hands.r ?? REST.r} : undefined, handShape: undefined, palmOut: undefined} as BodyState);

export const StoryScene: React.FC<{pose: StoryPose; t: number; x: number; groundY: number; k: number; look: Look; holy?: boolean; partnerLook?: Look; childLook?: Look; hold?: number; seed?: number; flip?: boolean; ground?: boolean;
  /** opt-in (Ultra T34): the caller's own face plan, in POSE time (0 = the pose starts), instead of neutral -> the pose's face.
   *  For a figure that was drawn by another rig up to this moment, so the face does not jump at the hand-over. */
  acting?: [number, string, number?][];
  /** opt-in (2026-12-24): a kneeling ROBED figure (and a kneeling partner) gets the drawn lap in place of the squashed robe:
   *  `true` = plain, `'dressed'` = in the person's own cloth (BodyActor `kneelSoft`). The rig audit's KNEEL-BOX row asks for it. */
  kneelSoft?: KneelSoft}> =
({pose, t, x, groundY, k, look, holy, partnerLook, childLook, hold, seed = 7, flip, ground = true, acting, kneelSoft}) => {
  const K = keysOf(pose, holy);
  const P0 = K?.pose ?? pose;
  const cues = useCues(pose, holy);
  const now = storyAt(pose, t, {holy, hold});
  const view = P0.view ?? 'side', frontK = view === 'front' ? 1 : 0, turn = P0.turn ?? 0.6;
  const dir = flip ? -1 : 1;
  const xf = actorXf(now.st, {x, y: groundY, scale: k, flip, frontK, holy});
  const W = (p: P): P => [x + dir * p[0] * k, groundY + p[1] * k];                    // world (rig units from the feet) → screen
  const things = P0.props ? P0.props(now.st, now.u, t) : {};
  const heldL = P0.holds?.l ? HELD[P0.holds.l] : undefined, heldR = P0.holds?.r ? HELD[P0.holds.r] : undefined;
  const hands = now.st.hands ?? REST;
  const Hs = (side: 'l' | 'r') => xf.fwd(hands[side]);
  const actor = (
    <BodyActor look={look} plan={P0.plan ?? IDLE} t={t} seed={seed} x={x} y={groundY} scale={k} flip={flip} turn={turn} view={view} seat={false} holy={holy}
      poseAdd={P0.plan ? undefined : () => now.st} handShape={now.shape} palmOut={now.palmOut} armsBehind={now.behind}
      hold={heldL || heldR ? {l: now.u > 0.02 || (P0.ant && t > 0) ? heldL : heldL, r: heldR} : undefined}
      life={{poseBlend: 'inertial'}} roundShoulders armSolve="natural" turnMode="threeQuarter" weight={false} darts={false} rim={false} acting={(acting ?? cues) as never}
      {...(kneelSoft ? {kneelSoft} : {})} />
  );
  const pt = P0.partner;
  const partner = pt ? (() => {
    const px = x + dir * pt.x * k, pflip = pt.flip ? !flip : !!flip, pl = pt.who === 'child' ? childLook ?? partnerLook ?? look : partnerLook ?? look;
    const ks = keyState(pt.key), u = now.u;
    if (pt.who === 'child') {
      const lift = (ks.lift ?? 0) * u * k;
      return <LampRig look={pl} age={5} t={t} seed={seed + 11} x={px} y={groundY - lift} scale={k * (pt.size ?? 1)} flip={pflip} turn={0.5} pitch={ks.pitch * u} aim={[ks.lookX * u, ks.lookY * u]}
        hands={pt.key.hands && u > 0.3 ? {l: pt.key.hands.l ?? REST.l, r: pt.key.hands.r ?? REST.r} : undefined} handShape={pt.key.shape as never} acting={[[-1, 'neutral'], [0.2, pt.expr ?? 'smile']] as never}
        life={{poseBlend: 'inertial', ...(lift >= 4 ? {groundShadow: false} : {})}} shadow={lift < 4} />;
    }
    return <BodyActor look={pl} plan={IDLE} t={t} seed={seed + 11} x={px} y={groundY} scale={k} flip={pflip} turn={0.6} view="side" seat={false}
      poseAdd={() => ks} handShape={pt.key.shape as never} armsBehind={pt.key.behind} life={{poseBlend: 'inertial'}} roundShoulders armSolve="natural" turnMode="threeQuarter"
      weight={false} darts={false} rim={false} acting={[[-1, pt.expr ?? 'neutral']] as never} {...(kneelSoft ? {kneelSoft} : {})} />;
  })() : null;

  /* ---------- things behind the figure ---------- */
  const back: React.ReactNode[] = [];
  const front: React.ReactNode[] = [];
  if (things.beam) {                                              // a cross-beam across the shoulders, behind the head
    const a = xf.fwd([-250, -452]), b = xf.fwd([300, -492]);
    back.push(<g key="beam"><path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={INK} strokeWidth={50 * k} strokeLinecap="butt" /><path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={WOOD} strokeWidth={38 * k} strokeLinecap="butt" /><path d={`M ${a[0]} ${a[1] + 9 * k} L ${b[0]} ${b[1] + 9 * k}`} stroke={WOOD_D} strokeWidth={9 * k} opacity={0.6} /></g>);
  }
  if (things.lamb) {                                              // a lamb round the neck: its body shows on both sides of the head, legs to the hands
    const c = xf.fwd([0, -462]), hl = Hs('l'), hr = Hs('r'), s = k;
    back.push(<g key="lamb" transform={`translate(${c[0]} ${c[1]}) scale(${s * dir} ${s})`}>
      <ellipse cx={0} cy={0} rx={268} ry={84} fill={WOOL} stroke={INK} strokeWidth={8} />
      <path d="M -236 -30 Q -206 -70 -168 -52 M 168 -52 Q 206 -70 236 -30 M -226 24 Q -196 50 -160 38 M 160 38 Q 196 50 226 24" fill="none" stroke={WOOL_D} strokeWidth={6} strokeLinecap="round" />
      <path d="M -262 -8 Q -300 -24 -292 14 Q -280 30 -258 20" fill={WOOL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <g transform="translate(276 -58) rotate(14)"><ellipse cx={0} cy={0} rx={56} ry={46} fill={WOOL} stroke={INK} strokeWidth={8} /><ellipse cx={32} cy={14} rx={30} ry={23} fill="#EAD9C6" stroke={INK} strokeWidth={6} /><circle cx={20} cy={-6} r={6.5} fill={INK} /><path d="M 44 18 q 6 6 12 0" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" /><path d="M -30 -34 Q -58 -44 -52 -10" fill="#EAD9C6" stroke={INK} strokeWidth={6} strokeLinejoin="round" /></g>
    </g>);
    front.push(<g key="lambLegs">{[[hl, -1], [hr, 1]].map(([h, sd], i) => { const top = xf.fwd([(sd as number) * 168, -418]); const hh = h as P; const d = `M ${top[0]} ${top[1]} L ${hh[0]} ${hh[1] + 34 * k}`; return <g key={i}><path d={d} stroke={INK} strokeWidth={40 * k} strokeLinecap="round" /><path d={d} stroke={WOOL} strokeWidth={28 * k} strokeLinecap="round" /><ellipse cx={hh[0]} cy={hh[1] + 44 * k} rx={13 * k} ry={10 * k} fill="#5A4636" stroke={INK} strokeWidth={4 * k} /></g>; })}</g>);
  }
  if (things.basin) {                                             // a seated person's leg in a basin (the washer kneels before it)
    const b = W(things.basin as P);
    back.push(<g key="seat" transform={`translate(${b[0]} ${b[1]}) scale(${k * dir} ${k})`}>
      <rect x={-10} y={-176} width={230} height={176} rx={8} fill={STONE} stroke={INK} strokeWidth={7} /><rect x={-10} y={-176} width={230} height={26} fill={STONE_D} opacity={0.5} />
      <path d="M 8 -236 L 214 -236 L 214 -176 L 52 -176 L 46 -118 L -30 -118 L -22 -190 Q -18 -232 8 -236 Z" fill="#8C6E48" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d="M 60 -226 L 56 -184 M 120 -230 L 118 -182" stroke="#6E5434" strokeWidth={5} strokeLinecap="round" opacity={0.7} />
    </g>);
    front.push(<g key="basin" transform={`translate(${b[0]} ${b[1]}) scale(${k * dir} ${k})`}>
      <path d="M -112 -52 L 96 -52 L 74 0 L -90 0 Z" fill={CLAY} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={-8} cy={-52} rx={104} ry={15} fill={WATER} stroke={INK} strokeWidth={6} />
      <path d="M -26 -120 L 28 -120 L 22 -56 Q 0 -48 -22 -56 Z" fill="#C58A58" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={-2} cy={-54} rx={40} ry={7} fill="none" stroke="#DCEBEE" strokeWidth={4} />
    </g>);
  }
  if (things.well) {
    const w = W(things.well as P), hr = Hs('r');
    back.push(<g key="well" transform={`translate(${w[0]} ${w[1]}) scale(${k})`}><rect x={-96} y={-150} width={192} height={150} rx={10} fill={STONE} stroke={INK} strokeWidth={7} /><path d="M -96 -100 L 96 -100 M -96 -50 L 96 -50 M -30 -150 L -30 -100 M 40 -100 L 40 -50 M -10 -50 L -10 0" stroke={STONE_D} strokeWidth={4} /><ellipse cx={0} cy={-150} rx={96} ry={17} fill="#3A3128" stroke={INK} strokeWidth={6} /></g>);
    front.push(<g key="rope"><path d={`M ${hr[0]} ${hr[1]} L ${w[0]} ${w[1] - 150 * k}`} stroke={INK} strokeWidth={11 * k} strokeLinecap="round" /><path d={`M ${hr[0]} ${hr[1]} L ${w[0]} ${w[1] - 150 * k}`} stroke={ROPE} strokeWidth={6.5 * k} strokeLinecap="round" /></g>);
  }
  if (things.seedBag) {
    const sh = xf.fwd([96, -400]), bag = xf.fwd([-36, -276]);
    front.push(<g key="bag"><path d={`M ${sh[0]} ${sh[1]} L ${bag[0]} ${bag[1] - 30 * k}`} stroke={INK} strokeWidth={9 * k} strokeLinecap="round" /><path d={`M ${sh[0]} ${sh[1]} L ${bag[0]} ${bag[1] - 30 * k}`} stroke="#7A5E3A" strokeWidth={5 * k} strokeLinecap="round" />
      <g transform={`translate(${bag[0]} ${bag[1]}) scale(${k})`}><path d="M -44 -34 L 44 -34 Q 54 30 0 40 Q -54 30 -44 -34 Z" fill="#A88A5C" stroke={INK} strokeWidth={6} strokeLinejoin="round" /><ellipse cx={0} cy={-34} rx={44} ry={9} fill="#6E5636" stroke={INK} strokeWidth={5} /></g></g>);
    const u = (things.seeds as number) ?? 0, hr = Hs('r');
    if (u > 0.55) front.push(<g key="seeds">{Array.from({length: 11}, (_, i) => { const a = (i * 137.5) % 60 - 20, d = (40 + i * 13) * (u - 0.5) * 2.2 * k, rad = (a * Math.PI) / 180; return <circle key={i} cx={hr[0] + dir * Math.cos(rad) * d} cy={hr[1] + Math.sin(rad) * d + d * d * 0.0016 / k} r={3.4 * k} fill="#7A5A2E" stroke={INK} strokeWidth={1.4 * k} />; })}</g>);
  }
  if (things.netThrown !== undefined) {
    const u = things.netThrown as number, hr = Hs('r');
    if (u > 0.2) { const o = Math.min(1, (u - 0.2) * 1.4), cx = hr[0] + dir * (70 + 130 * o) * k, cy = hr[1] - (10 + 40 * o * (1 - o) * 4 - 60 * o * o) * k, r = (36 + 80 * o) * k;
      front.push(<g key="net"><path d={`M ${hr[0]} ${hr[1]} Q ${(hr[0] + cx) / 2} ${hr[1] - 30 * k} ${cx - dir * r * 0.7} ${cy}`} fill="none" stroke={ROPE} strokeWidth={5 * k} /><ellipse cx={cx} cy={cy} rx={r} ry={r * 0.62} fill="#C9B07A33" stroke={INK} strokeWidth={5 * k} />{[-0.6, -0.2, 0.2, 0.6].map((f) => <path key={f} d={`M ${cx + f * r} ${cy - r * 0.62 * Math.sqrt(1 - f * f)} L ${cx + f * r} ${cy + r * 0.62 * Math.sqrt(1 - f * f)} M ${cx - r * Math.sqrt(1 - f * f)} ${cy + f * r * 0.62} L ${cx + r * Math.sqrt(1 - f * f)} ${cy + f * r * 0.62}`} stroke="#8E7440" strokeWidth={2.6 * k} />)}</g>); }
  }
  if (things.stone !== undefined) {
    const u = things.stone as number, hr = Hs('r');
    const fall = Math.max(0, u - 0.55) / 0.45, y = Math.min(groundY - 14 * k, hr[1] + 20 * k + fall * fall * (groundY - hr[1]));
    front.push(<g key="stone" transform={`translate(${hr[0] + dir * 6 * k} ${u > 0.55 ? y : hr[1] + 4 * k}) scale(${k})`}><path d="M -26 4 Q -24 -22 4 -22 Q 28 -18 26 6 Q 14 22 -10 20 Q -24 16 -26 4 Z" fill={STONE} stroke={INK} strokeWidth={5} /><path d="M -8 -10 Q 6 -14 14 -4" fill="none" stroke={STONE_D} strokeWidth={3} /></g>);
  }
  if (things.tear !== undefined) {                                // keriah: torn at the front neckline, downward, about a hand's breadth
    // a handbreadth is 32-38 units (research 14, card 4.8), pushed a quarter so it reads; the two fists hold its edges
    const u = Math.max(0, ((things.tear as number) - 0.25) / 0.75), n1 = xf.fwd([-16 - 12 * u, -402]), n2 = xf.fwd([16 + 12 * u, -402]), bt = xf.fwd([0, -402 + 50 * u]), hl = Hs('l'), hr = Hs('r');
    if (u > 0.02) front.push(<g key="tear">
      <path d={`M ${n1[0]} ${n1[1]} L ${bt[0] - 3 * k} ${n1[1] + (bt[1] - n1[1]) * 0.55} L ${bt[0]} ${bt[1]} L ${bt[0] + 4 * k} ${n2[1] + (bt[1] - n2[1]) * 0.5} L ${n2[0]} ${n2[1]} Z`} fill="#EADFC8" stroke={INK} strokeWidth={4 * k} strokeLinejoin="round" />
      <path d={`M ${n1[0]} ${n1[1] + 6 * k} L ${hl[0] + 16 * k} ${hl[1] - 8 * k} M ${n2[0]} ${n2[1] + 6 * k} L ${hr[0] - 16 * k} ${hr[1] - 8 * k}`} fill="none" stroke={INK} strokeWidth={3 * k} strokeLinecap="round" opacity={0.45 * u} />
    </g>);
  }
  const water = things.water !== undefined ? (() => {             // Peter sinking: the sea rises over the legs and waist
    const u = things.water as number, top = groundY - 330 * k + (1 - u) * 280 * k;
    return <g key="water"><rect x={x - 420 * k} y={top} width={840 * k} height={groundY - top + 80 * k} fill={WATER} opacity={0.93} /><path d={`M ${x - 420 * k} ${top} q ${52 * k} ${-16 * k} ${105 * k} 0 t ${105 * k} 0 t ${105 * k} 0 t ${105 * k} 0 t ${105 * k} 0 t ${105 * k} 0 t ${105 * k} 0 t ${105 * k} 0`} fill="none" stroke="#DCEBEE" strokeWidth={7 * k} strokeLinecap="round" /><ellipse cx={x} cy={top + 6 * k} rx={150 * k * u} ry={13 * k} fill="none" stroke="#DCEBEE" strokeWidth={5 * k} opacity={0.8 * u} /></g>;
  })() : null;

  return (
    <g>
      {ground && !water && <rect x={x - 330 * k} y={groundY} width={660 * k} height={30 * k} fill="#A89068" />}
      {back}
      {partner && !(pt!.who === 'child' && (pt!.key.lift ?? 0) > 0) && partner}
      {actor}
      {partner && pt!.who === 'child' && (pt!.key.lift ?? 0) > 0 && partner}
      {front}
      {P0.armsOver && React.cloneElement(actor, {armsOnly: true})}
      {water}
      {probeOn() && pt && pt.who !== 'child' && now.u > 0.5 && (['l', 'r'] as const).map((sd) => { const why = P0.unseenPartner?.[sd]; if (!why) return null; const ks = keyState(pt.key), pf = pt.flip ? !flip : !!flip;
        const c = actorXf(ks, {x: x + dir * pt.x * k, y: groundY, scale: k, flip: pf, frontK: 0}).fwd((ks.hands ?? REST)[sd]); return <RigProbeMarks key={'p' + sd} rid={`unseenP${seed}${sd}`} part="unseen" info={{why}} pts={{c, r: [c[0] + 120 * k, c[1]]}} />; })}
      {(['l', 'r'] as const).map((sd) => probeOn() && P0.unseen?.[sd] && now.u > 0.5 ? (() => { const c = Hs(sd); return <RigProbeMarks key={sd} rid={`unseen${seed}${sd}`} part="unseen" info={{why: P0.unseen![sd]}} pts={{c, r: [c[0] + 120 * k, c[1]]}} />; })() : null)}
    </g>
  );
};
export {poseHit};
