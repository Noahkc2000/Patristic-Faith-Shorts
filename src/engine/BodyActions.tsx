/* =====================================================================================================================
   <BodyActor> — draws a character doing the MotionLibrary plan (src/engine/MotionLibrary.ts) with the normal <CharacterRig>,
   so every look, face, acting cue, blink, breath, rim light and painted light is unchanged (body-motion, 2026-12-16).

     <BodyActor look={MAGUS} x={400} y={1640} scale={0.9} t={t} seed={41} turn={0.45} turnMode="threeQuarter"
       acting={[[-1, 'awe']]} plan={[{at: 15.6, do: 'walk', style: 'procession'}, {at: 16.9, do: 'prostrate'}]}
       hold={{r: <GoldCasket …/>}} />

   HOW THE BODY BENDS (the rig itself is one piece): when the plan needs it, the character is drawn in three passes —
     1. the LOWER body (robe below the hips, feet) — squashed toward the ground for kneeling (×0.56) / sitting (×0.64),
     2. a hip cap in the robe colour (fills the gap behind the hips when the torso bends; it reads as the seat of a bow),
     3. the UPPER body + arms, moved down by the hip sink and rotated about the hips by the bow (side / 3-4 view) or lowered
        and pitched (front view, `view`).
   With no bend (standing, walking, gestures) it is ONE ordinary CharacterRig. Old scenes are untouched: this is a new
   component, and the only shared-file changes are opt-in (`life.stride` in Person, `duty`/`limp` in plantedStride).
   ===================================================================================================================== */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterRig, CharacterRigProps} from './CharacterRig';
import {contactShadowFor} from './CinematicLife';
import {bodyAt, clothLag, Plan, BodyState, HIP, SIT_DROP, KNEEL_DROP, bowDrop, clamp, fromUpper, P, Ctx, REST, actorXf, ActorXf} from './MotionLibrary';
export {actorXf};
export type {ActorXf};
import {CharacterStyleContext, type Look} from '../characters/Person';
import {mannerismAt, MannerismPlan} from './motion/Mannerisms';

const INK = '#1B1611';

export type BodyActorProps = Omit<CharacterRigProps, 'pose' | 'lift' | 'shadow' | 'follow'> & {
  plan: Plan;
  /** how a forward bow is seen: 'side' (3/4 view: the torso rotates toward the facing side), 'front' (it lowers and
   *  foreshortens toward the camera), or 'auto' (from `turn`: |turn| ≥ 0.6 → side) */
  view?: 'auto' | 'side' | 'front';
  /** elder timing (slower kneel/sit/stand, elder walk by default) */
  elder?: boolean;
  /** draw a simple stone seat under the hips when the plan sits (scenes with their own bench: false) */
  seat?: boolean;
  /** robe fabric for the follow-through: linen 1.2, wool 0.8 (default 1) */
  fabric?: number;
  /** draw something the plan carries / hands over at the point the plan reports (world screen px) */
  propAt?: (pos: [number, number], state: BodyState) => React.ReactNode;
  /** draw the shadow (default true; off inside a Stylized3DEnvironment, which draws its own) */
  shadow?: boolean;
  /** QA: show the hip pivot, hand targets and the plan's state as text */
  debug?: boolean;
  /** QA sheets: walk on the spot (ignore the plan's travel) */
  inPlace?: boolean;
  /** mastery 2026-12-17 (opt-in): idle mannerisms (src/engine/motion/Mannerisms.ts) — used only while the plan leaves the hands
   *  at rest (no action is using them). Plan them with the SAME seed as this actor. */
  mannerisms?: MannerismPlan;
  /** Ultra T15 (opt-in): change the body state the plan gives before it is drawn (add a lean against a load, a bend, a step) */
  poseAdd?: (st: BodyState, t: number) => BodyState;
  /** Ultra T15 (opt-in): where the hands must be ON SCREEN (px) this frame; a side left out keeps the plan's hand. The actor
   *  turns the point back through its own lean, bend, sink and breath, so the hand lands exactly there if the arm can reach. */
  handsAt?: (st: BodyState, xf: ActorXf) => {l?: P; r?: P} | null | undefined;
  /** Ultra T15 (opt-in): draw ONLY the arms and hands (a second pass over something held in front of the body) */
  armsOnly?: boolean;
  /** 2026-12-22 (opt-in): a kneeling ROBED figure gets a drawn lap (the robe over the thighs, rounded, with folds) in place of
   *  the squashed robe, which read as a box the man stood behind (flat top, square corners, the belt stretched across it) */
  kneelSoft?: boolean | 'dressed';
};
/** `kneelSoft` on anything that draws its people with BodyActor. `true` = the plain lap as first built (robe colour only);
 *  `'dressed'` (opt-in 2026-12-24) = the lap in the person's OWN cloth: an outer robe (`himation`) covers it as it covers the
 *  standing figure below the hips, and a hem band, shoulder stripes or a woven pattern carry on over the thighs. */
export type KneelSoft = boolean | 'dressed';

/** the lap of a kneeling robed figure, front view: from the hips the robe swells over the thighs and pools at the knees */
const KneelLap: React.FC<{X: number; Y: number; s: number; dir: number; hip: number; build: number; fill: string; shade: string; /** how far down he is (1 = kneeling, 0.4 = the moment the standing robe takes over) */ k?: number;
  /** 'dressed' only: the person's look (its outer robe, hem band, stripes and pattern are drawn on the lap) and an id for the clip */ look?: Look; uid?: string}> = ({X, Y, s, dir, hip, build, fill, shade, k = 1, look, uid}) => {
  // 2026-12-23: as he gets up the lap draws in toward the standing robe's own hem (138 wide, square corners), so the hand-over to
  // the rig's robe at k = 0.4 is not a jump from a round bag to a square skirt
  const e0 = clamp((k - 0.4) / 0.35), e = e0 * e0 * (3 - 2 * e0);
  const W = 112 * build, K = (144 + 14 * e) * build, top = hip - 18, m = hip * 0.55, cy = -6 - 20 * e, cx = 8 + 22 * e, bl = 8 * e;
  const d = `M ${-W} ${top} C ${-W - 10 * e} ${hip + 34}, ${-K + 6} ${m}, ${-K} ${cy} Q ${-K - 2 * e} 2 ${-K + cx} 3 Q ${-K * 0.5} ${bl} 0 ${bl * 0.5} Q ${K * 0.5} ${bl} ${K - cx} 3 Q ${K + 2 * e} 2 ${K} ${cy} C ${K - 6} ${m}, ${W + 10 * e} ${hip + 34}, ${W} ${top} Z`;
  if (look && uid) {
    // THE LAP IN THE PERSON'S OWN CLOTH. Standing, an outer robe covers everything below the hips (Person: the himation shape
    // is the full width from y -230 down), so a kneeling Christ or apostle has a lap of that colour, with its folds in the
    // same soft black the standing drape uses. Without one, what the standing robe carries to its hem carries on over the
    // thighs: the woven pattern in rows, the two shoulder stripes, the border at the hem (now lying round the knees).
    const him = look.himation, fl = him ? '#000000' : shade, fk = him ? 0.3 : 1, pat = look.robePattern;
    return (
      <g transform={`translate(${X} ${Y}) scale(${s * dir} ${s})`}>
        <clipPath id={`${uid}lap`}><path d={d} /></clipPath>
        <path d={d} fill={him ?? fill} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <g clipPath={`url(#${uid}lap)`}>
          {!him && pat && [5, 6, 7, 8].map((i) => {
            const y = -400 + i * 50, c = pat.colors[i % pat.colors.length];
            return pat.kind === 'zigzag'
              ? <polyline key={i} points={Array.from({length: 17}).map((__, j) => `${-200 + j * 25},${y + (j % 2 ? 14 : -4)}`).join(' ')} fill="none" stroke={c} strokeWidth={9} strokeLinejoin="miter" opacity={0.9} />
              : <rect key={i} x={-200} y={y} width={400} height={i % 3 === 0 ? 16 : 8} fill={c} opacity={0.9} />;
          })}
          {!him && look.stripes && [-1, 1].map((sd) => (
            <path key={sd} d={`M ${sd * 60 * build} ${top - 4} L ${sd * 76 * build} ${top - 4} L ${sd * 90 * build} 12 L ${sd * 72 * build} 12 Z`} fill={look.stripes} />
          ))}
          {!him && look.hemBand && (
            <g>
              <rect x={-240} y={-30} width={480} height={60} fill={look.hemBand} />
              <rect x={-240} y={-36} width={480} height={5} fill={INK} opacity={0.35} />
            </g>
          )}
          <path d={`M ${K * 0.44} ${hip + 30} C ${K * 0.64} ${m}, ${K * 0.82} -44, ${K - 12} -8 L ${K * 0.52} -5 C ${K * 0.52} -50, ${K * 0.48} ${m}, ${K * 0.44} ${hip + 30} Z`} fill={fl} opacity={0.5 * fk} />
          <path d={`M 0 ${hip + 42} C -3 ${m}, 3 -50, 0 -8`} fill="none" stroke={fl} strokeWidth={7} strokeLinecap="round" opacity={0.9 * fk} />
          <path d={`M ${-K * 0.56} ${hip + 48} C ${-K * 0.62} ${m}, ${-K * 0.66} -40, ${-K * 0.62} -10`} fill="none" stroke={fl} strokeWidth={5} strokeLinecap="round" opacity={0.6 * fk} />
        </g>
      </g>
    );
  }
  return (
    <g transform={`translate(${X} ${Y}) scale(${s * dir} ${s})`}>
      <path d={d} fill={fill} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${K * 0.44} ${hip + 30} C ${K * 0.64} ${m}, ${K * 0.82} -44, ${K - 12} -8 L ${K * 0.52} -5 C ${K * 0.52} -50, ${K * 0.48} ${m}, ${K * 0.44} ${hip + 30} Z`} fill={shade} opacity={0.5} />
      <path d={`M 0 ${hip + 42} C -3 ${m}, 3 -50, 0 -8`} fill="none" stroke={shade} strokeWidth={7} strokeLinecap="round" opacity={0.9} />
      <path d={`M ${-K * 0.56} ${hip + 48} C ${-K * 0.62} ${m}, ${-K * 0.66} -40, ${-K * 0.62} -10`} fill="none" stroke={shade} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
    </g>
  );
};

export const BodyActor: React.FC<BodyActorProps> = ({plan, view = 'auto', elder, seat = true, fabric = 1, propAt, shadow = true, debug, inPlace, mannerisms, poseAdd, handsAt, armsOnly, kneelSoft, ...p}) => {
  const styleCtx = React.useContext(CharacterStyleContext);
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = p.t ?? frame / fps;
  const uid = React.useId().replace(/:/g, '');
  const s = p.scale ?? 1;
  const X = p.x ?? 0, Y = p.y ?? 0;
  const turn0 = p.turn ?? 0;
  const frontK = view === 'front' ? 1 : view === 'side' ? 0 : clamp(1 - Math.abs(turn0) / 0.6);
  const realArms = p.armsReal ?? styleCtx.arms === 'real';
  const ctx: Ctx = {holy: !!p.holy, elder, seed: p.seed ?? 0, roundShoulders: !!p.roundShoulders, build: p.build ?? 1, frontK, ...(realArms ? {realArms: true} : {})};
  const st0 = bodyAt(t, plan, ctx);
  // idle mannerisms fill the hands only while the plan is not using them
  const mf = mannerisms && !st0.hands && st0.legs === 'stand' && !st0.walk?.k ? mannerismAt(t, mannerisms) : null;
  const st1: BodyState = mf && mf.w > 0 ? {...st0, hands: mf.hands ?? st0.hands, handShape: mf.hands ? {...(st0.handShape ?? {}), ...(mf.handShape ?? {})} : st0.handShape,
    palmOut: mf.hands ? mf.palmOut : st0.palmOut, pitch: st0.pitch + mf.pitch, tilt: st0.tilt + mf.tilt, lookX: st0.lookX + mf.lookX,
    lookY: st0.lookY + mf.lookY, lean: st0.lean + mf.lean, dx: st0.dx + mf.dx} : st0;
  const st: BodyState = poseAdd ? poseAdd(st1, t) : st1;
  const flip = !!p.flip !== st.flip;
  const dir = flip ? -1 : 1;
  const dir0 = p.flip ? -1 : 1;                       // dx is measured along the ORIGINAL facing
  const lag = clothLag(t, plan, ctx, {fabric});
  // ---- where things are on screen ----
  const rx = X + (inPlace ? 0 : st.dx) * s * dir0, ry = Y + st.dy * s;              // the root (between the feet), on the ground
  const lift = st.lift * s;
  const look = p.look;
  const holy = !!p.holy;
  const sx = holy ? 1 : st.sx, sy = holy ? 1 : st.sy;
  // root: lean about the feet (+ toward the facing side), squash about the feet, width (turnaround) about the root
  // a small lean-in (≤ 10°, standing) is drawn as a whole-body lean — splitting at the hips would show a seam across a draped
  // himation for no visible gain; real bends (kneel, sit, crouch, bows) split
  const split = st.legs !== 'stand' || Math.abs(st.hinge) > 10 || st.drop > 6;
  // the first 10° of a bow lean the whole figure 5° (no hip split → no seam across a draped himation); beyond 10° the upper
  // body ALSO rotates at the hips by the rest — continuous at the hand-over
  const smallHinge = clamp(st.hinge, -10, 10) * 0.5 * (1 - frontK);
  const rootT = `translate(${rx - X} ${ry - Y - lift + (split ? 0 : st.drop * s)}) rotate(${(st.lean + smallHinge) * dir} ${X} ${Y}) translate(${X} ${Y}) scale(${(sx * st.widthK).toFixed(4)} ${sy.toFixed(4)}) translate(${-X} ${-Y})`;
  const walking = !!st.walk && st.walk.k > 0.001;
  const life = {
    ...(p.life ?? {}),
    hemLag: (p.life?.hemLag ?? 0) + lag.hem + st.hem,
    beardLag: (p.life?.beardLag ?? 0) + lag.beard + st.beard,
    ...(walking ? {stepsPerSec: st.walk!.sps, stride: {k: st.walk!.k, liftH: st.walk!.liftH, duty: st.walk!.duty, limp: st.walk!.limp, arm: st.walk!.arm, lean: st.walk!.lean}} : {}),
  };
  const common: CharacterRigProps = {
    ...p, t, x: X, y: Y, flip, follow: false, shadow: false, life,
    walking, walkSpeed: walking ? st.walk!.speed : p.walkSpeed,
    hands: st.hands ?? p.hands, handShape: st.hands ? {...(p.handShape ?? {}), ...(st.handShape ?? {})} : p.handShape,
    palmOut: st.palmOut ?? p.palmOut, elbowsAtSides: p.elbowsAtSides ?? true,
    pitch: (p.pitch ?? 0) + st.pitch, tilt: (p.tilt ?? 0) + st.tilt, turn: clamp(turn0 + st.turn, -1, 1),
    aim: [(p.aim?.[0] ?? 0) + st.lookX, (p.aim?.[1] ?? 0) + st.lookY],
    eyesClosed: Math.min(1, (p.eyesClosed ?? 0) + st.eyesClosed), back: st.back || p.back,
    autoPose: st.hands ? false : p.autoPose,
    ...(mf?.armsBehind ? {armsBehind: mf.armsBehind} : {}),
  } as CharacterRigProps;
  // Ultra T15: hands pinned to points on screen (a door, a stone, another person). The targets are turned back through this
  // actor's own transforms; the rig then removes its breath and sway (life.handsGround); the idle weight shift is off.
  if (handsAt) {
    const want = handsAt(st, actorXf(st, {x: X, y: Y, scale: s, flip: p.flip, frontK, holy, inPlace}));
    if (want && (want.l || want.r)) {
      const xf = actorXf(st, {x: X, y: Y, scale: s, flip: p.flip, frontK, holy, inPlace});
      const cur = (common.hands ?? REST) as {l: P; r: P};
      common.hands = {l: want.l ? xf.inv(want.l) : cur.l, r: want.r ? xf.inv(want.r) : cur.r};
      common.life = {...(common.life ?? {}), handsGround: true};
      common.weight = false; common.autoPose = false;
    }
  }
  // the facial-acting head offset is added in screen terms (ActingPerson mirrors it)
  (common as {headAdd?: [number, number]}).headAdd = [st.headX * dir, st.headY];

  const k = st.legs === 'kneel' ? clamp(st.drop / KNEEL_DROP) : st.legs === 'sit' ? clamp(st.drop / SIT_DROP) : 0;
  const legDrop = st.drop;
  // kneeling: the shins fold under, so the robe from hip to floor gets shorter (squash). Sitting: the thighs point at the camera
  // (hidden behind the lap) but the shins keep their full length — no squash, the robe is cut at the knees instead
  const sitting = st.legs === 'sit';
  const sK = sitting ? 1 : (-HIP - legDrop) / -HIP;
  const cutY = HIP + (sitting ? legDrop : 0);                       // top of the lower piece (rig units, before the squash)
  const wK = 1 + (st.legs === 'kneel' ? 0.1 : st.legs === 'sit' ? 0.07 : 0.02 * clamp(legDrop / 40)) * Math.max(k, clamp(legDrop / 40));
  const hingeRot = Math.sign(st.hinge) * Math.max(0, Math.abs(st.hinge) - 10) * (1 - frontK) * dir;
  const bd = bowDrop(st.hinge, frontK);
  const hipY = Y + (HIP + legDrop) * s;                            // the hip line after the sink (screen)
  const upperT = `translate(0 ${(legDrop + bd) * s}) rotate(${hingeRot} ${X} ${Y + HIP * s})`;
  const lowerT = `translate(${X} ${Y}) scale(${wK.toFixed(4)} ${sK.toFixed(4)}) translate(${-X} ${-Y})`;
  const robeCol = look.bishop ? (look.phelonion ?? '#EFE3C8') : look.robe;
  const sh = contactShadowFor(lift, {base: 0.5});
  const shW = 150 * s * (p.build ?? 1) * sh.scale * (st.legs === 'kneel' ? 1.15 : 1) * (1 + 0.2 * Math.abs(Math.sin((st.hinge * (1 - frontK) * Math.PI) / 180)));

  // the held/handed-over prop (world rig → screen)
  // (body-relative rig units → screen: follows the root, the lift and the lean about the feet)
  const propPt = st.prop ? ((): [number, number] => {
    const a = (st.lean * dir * Math.PI) / 180, px = st.prop![0] * s * dir, py = st.prop![1] * s;
    return [rx + px * Math.cos(a) - py * Math.sin(a), ry - lift + px * Math.sin(a) + py * Math.cos(a)];
  })() : undefined;

  if (armsOnly) {
    const arms = <CharacterRig {...common} layer="arms" feetHidden />;
    return <g transform={rootT}>{split ? <g transform={upperT}>{arms}</g> : arms}</g>;
  }
  return (
    <g>
      <defs>
        <filter id={`${uid}sb`} x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation={sh.blur * 0.55} /></filter>
        {split && <>
          {/* the lower piece's top is rounded like a seat (no square robe corners poking out behind a bowed torso) */}
          <clipPath id={`${uid}lo`}><path d={`M ${X - 4000} ${Y + 4000} L ${X - 4000} ${Y + (cutY + 6) * s} L ${X - 150 * s} ${Y + (cutY + 6) * s} Q ${X} ${Y + (cutY - 66) * s} ${X + 150 * s} ${Y + (cutY + 6) * s} L ${X + 4000} ${Y + (cutY + 6) * s} L ${X + 4000} ${Y + 4000} Z`} /></clipPath>
          <clipPath id={`${uid}up`}><rect x={X - 4000} y={Y + (HIP - 10) * s - 4000} width={8000} height={4000} /></clipPath>
          <clipPath id={`${uid}ar`}><rect x={X - 4000} y={Y + (HIP - 12) * s} width={8000} height={4000} /></clipPath>
          <clipPath id={`${uid}cap`}><rect x={X - 4000} y={hipY - 4000} width={8000} height={4000} /></clipPath>
        </>}
      </defs>
      {shadow && !p.hideBelow && (
        <ellipse cx={rx} cy={ry + 2} rx={shW} ry={Math.max(5, shW * 0.2)} fill="#0A0705" opacity={sh.opacity * 0.8} filter={`url(#${uid}sb)`} />
      )}
      {split && seat && st.legs === 'sit' && (
        <g transform={`translate(${rx} ${ry}) scale(${s})`} opacity={clamp(k * 3)}>
          <path d={`M -175 ${HIP + SIT_DROP + 14} L 175 ${HIP + SIT_DROP + 14} L 160 0 L -160 0 Z`} fill="#8C7A62" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d={`M -175 ${HIP + SIT_DROP + 14} L 175 ${HIP + SIT_DROP + 14} L 172 ${HIP + SIT_DROP + 34} L -172 ${HIP + SIT_DROP + 34} Z`} fill="#000" opacity={0.18} />
        </g>
      )}
      <g transform={rootT}>
        {!split ? <CharacterRig {...common} /> : (
          <>
            {/* 1. lower body: robe below the hips + feet, squashed toward the ground */}
            {kneelSoft && st.legs === 'kneel' && k > 0.4 && !look.short
              ? <KneelLap X={X} Y={Y} s={s} dir={dir} hip={HIP + legDrop} build={p.build ?? 1} fill={robeCol} shade={look.robeShade ?? '#00000030'} k={k} {...(kneelSoft === 'dressed' ? {look, uid} : {})} />
              : (
                <g transform={lowerT}>
                  <g clipPath={`url(#${uid}lo)`}><CharacterRig {...common} layer="body" hideBelow={p.hideBelow || (st.legs === 'kneel' && k > 0.4)} rim={p.rim} /></g>
                </g>
              )}
            {st.legs === 'sit' && k > 0.05 && (
              // the lap: the robe pulled over the knees makes a soft horizontal fold at knee height
              <g transform={`translate(${X} ${hipY}) scale(${s * dir} ${s})`} opacity={clamp(k * 2)}>
                <path d="M -112 30 Q 0 46 112 30" fill="none" stroke={look.robeShade ?? '#00000040'} strokeWidth={9} strokeLinecap="round" opacity={0.9} />
              </g>
            )}
            {st.legs === 'kneel' && k > 0.4 && (
              // the soles of the feet showing behind the knees
              <g transform={`translate(${X} ${Y}) scale(${s * dir} ${s})`} opacity={clamp((k - 0.4) * 3) * (1 - frontK)}>
                {[-1, 1].map((sd) => <ellipse key={sd} cx={sd * 74} cy={-4} rx={28} ry={12} fill={look.barefoot ? look.skin : look.feet ?? '#5a3a22'} stroke={INK} strokeWidth={5} transform={`rotate(${sd * 8} ${sd * 74} -4)`} />)}
              </g>
            )}
            {/* 2. the hip cap: fills behind the hips when the torso bends (the seat of a bow) */}
            {Math.abs(hingeRot) > 0.5 && (
              <g clipPath={`url(#${uid}cap)`}>
                <ellipse cx={X} cy={hipY} rx={118 * (p.build ?? 1) * s * wK} ry={70 * s} fill={kneelSoft === 'dressed' && look.himation ? look.himation : robeCol} stroke={INK} strokeWidth={8 * s} />
              </g>
            )}
            {/* 3. the upper body (with the arms above the hip line, beard layering intact) + the rest of the arms */}
            <g transform={upperT}>
              <g clipPath={`url(#${uid}up)`}><CharacterRig {...common} /></g>
              <g clipPath={`url(#${uid}ar)`}><CharacterRig {...common} layer="arms" /></g>
            </g>
          </>
        )}
      </g>
      {propAt && propPt && propAt(propPt, st)}
      {debug && (
        <g fontFamily="monospace" fontSize={22} fill="#fff" stroke="#000" strokeWidth={4} paintOrder="stroke">
          <circle cx={X} cy={hipY} r={7} fill="#f0f" />
          {st.hands && (['l', 'r'] as const).map((sd) => {
            const w = fromUpper(st.hands![sd] as P, st, frontK);
            return <circle key={sd} cx={rx + w[0] * s * dir} cy={ry - lift + w[1] * s} r={8} fill={sd === 'l' ? '#0cf' : '#fc0'} />;
          })}
          <text x={rx - 150} y={ry + 50}>{`hinge ${st.hinge.toFixed(0)} drop ${st.drop.toFixed(0)} ${st.legs}${walking ? ` walk k${st.walk!.k.toFixed(2)}` : ''}`}</text>
        </g>
      )}
    </g>
  );
};
