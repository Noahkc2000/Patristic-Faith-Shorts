/* <CharacterRig> — the BASE character for every Christian-channel scene (owner 2026-12-08, "Cinematic Animation & Polish
   Standards"; skill .claude/skills/apostolic-shorts/SKILL.md). It is <ActingPerson> (same look, same word-keyed acting,
   same reverence guard) with the cinematic life switched ON BY DEFAULT:

   • CONTACT SHADOW — a soft dark oval under the feet (opacity 0.35–0.55) that shrinks, fades and softens with `lift`
     (a jump or a step: pass the feet's height above the ground in px).
   • RIM LIGHT — a 1.5–3 px edge highlight on the side facing the scene's light, tinted to the light (warm #FFB347 /
     cool #7FA6C9 from the surrounding <SceneWrapper>; `rim={false}` to turn off).
   • BREATHING — a steady 3.5 s chest/shoulder cycle (±1.5 % vertical torso scale) on top of the emotion's own breath.
   • BLINKS — every 2.5–5 s, different for each character (seeded); slow 8-frame blinks while sad / exhausted / humbled;
     a rapid 3-frame DOUBLE blink right after a shock or realisation cue.
   • EYE DARTS — the eyes never sit still for more than 1.5 s (tiny 2–3 frame flicks around where the character looks).
   • WEIGHT SHIFTS — every 4–6 s the hips move to the other foot (small shift + lean about the feet; softer on holy figures).
   • FOLLOW-THROUGH — the robe hem and beard trail the body's lean / turns by 3–5 frames on a spring (stiffness 120, damping 14).
   • ANTICIPATION + OVERSHOOT — every pose change dips 3–4 frames the opposite way first and settles with a 2–3 frame
     overshoot (half strength on holy figures: dignified, never jerky).
   Everything can be turned off one by one (shadow, rim, breathe, blinks, darts, weight, follow, snap = false).

   BIOMECHANICAL ACTING (owner 2026-12-09, .claude/skills/biomechanical-acting/SKILL.md, src/hooks/useBiomechanics.ts) —
   switched on when a scene passes `emotion` and/or one of the biomechanical poses (or bio={true}); scenes that pass
   neither render EXACTLY as before.
     emotion="skeptical" | "grief" | "awe" | "resolve" | "shock"   (or any controller emotion; or [[seconds, name], …])
       → FACS face: brows peak in 4 frames / relax over 15, inner-brow asymmetry (skeptical, grief, questioning), brow →
         eyelid coupling, blinks that shut in 2 frames and open in 5, a blink at frame 2 of each quick head turn (`turns`),
         saccade snaps + 25–60 frame holds, the face leading each word by 6 frames, lips pressing before a line (`lines`),
         and (only while `speaking`, with `voiceAmp` from useVoiceRms) a jaw that opens 0–14° with the voice + ±1.5° nods.
     pose="contraposto" | "walk" | "kneel" | "gesturePoint" | "flinch"   (any normal rig pose name still works)
       contraposto  — weight on one leg (body leans over it, head counter-tilts), shifting every 4–6 s over 6 frames
       walk         — the rig's planted walk at the 24-frame cycle (2.5 steps/s); move the figure with `motion` at walkSpeed
       kneel        — from `actionAt`: hips sink over 12 frames, torso hinges forward then straightens, robe pools on the knees
       gesturePoint — from `actionAt`: hips pre-shift, torso leads, then upper arm +2, forearm +4, wrist +6 (hand turns into
                      a point), cloth +8, on a curved arc with anticipation and overshoot; aim with `pointAt` / `pointHand`
       flinch       — at `actionAt`: 4-frame hunch (head sinks 8 px into the shoulders), chin tuck, elbows in, eyes shut
     In this mode the emotion no longer picks an arm pose by itself (the grief preset's arms read as crossed/folded):
     arms rest relaxed unless the scene passes autoPose, pose/poses, hands or hold.
     Reverence guard: holy figures get half the anticipation, more damping, asymmetry that only RAISES an inner brow, and
     no flinch (they stay in contrapposto). Explicit `hands`/`handShape` from the scene always win.

   USE (exactly like ActingPerson):
     <CharacterRig look={PETER_ICON} t={t} x={660} y={1720} scale={0.62} flip
       acting={[[-1, 'neutral'], [T.dead, 'shock'], [T.roots + 0.4, 'grief']]} poses={[[T.point, 'pointing']]} />
   In a Stylized3DEnvironment `characters` render function, pass shadow={false} (the 3D floor already draws its shadow). */
import React from 'react';
import {LitContext} from './light/LitContext';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ActingPerson, ActingPersonProps, actingAt, Cue} from './FacialActingController';
import {ikLimited, HandKind, Pose, type FaceParams} from '../characters/Person';
import {KNEEL_DROP} from '../prayer/PrayerProps';
import {useFacialPhysics, useBodyBalance, useGestureArc, toActingEmotion, BioEmotion, Stance} from '../hooks/useBiomechanics';
import {useScene} from './SceneWrapper';
import {blinkAt, dartAt, weightAt, lagOf, contactShadowFor, blurForPlane} from './CinematicLife';
import {ProBody, useProLook} from './ProLook';   // opt-in Pro Look (pro ink + pro shade); off = unchanged

const SLOW_BLINK = new Set(['grief', 'exhaustion', 'humility', 'sad', 'sorrow', 'repose', 'prayerful', 'ashamed', 'anguish']);
const SHOCK_BLINK = new Set(['shock', 'surprised', 'realization']);
const emotionAt = (cues: Cue[], t: number) => {
  let e: string = 'neutral';
  for (const c of [...cues].sort((a, b) => a[0] - b[0])) if (c[0] <= t) e = c[1];
  return e;
};

export type BioPose = 'contraposto' | 'walk' | 'kneel' | 'gesturePoint' | 'flinch';
const BIO_POSES = new Set<string>(['contraposto', 'walk', 'kneel', 'gesturePoint', 'flinch']);
const INK = '#1B1611';

export type CharacterRigProps = Omit<ActingPersonProps, 'acting' | 'pose'> & {
  /** word-keyed acting cues (as before). Optional when `emotion` is given. */
  acting?: Cue[];
  /** a rig pose, or a biomechanical pose: contraposto · walk · kneel · gesturePoint · flinch */
  pose?: Pose | BioPose;
  /** high-level emotion (turns the biomechanical FACS face on): one name, or [[seconds, name], …] keyed to words */
  emotion?: BioEmotion | string | [number, BioEmotion | string][];
  /** seconds: when the gesture / flinch / kneel starts (default 0.3) */
  actionAt?: number;
  /** gesturePoint: hand target in rig units (default [215, −360], the rig's pointing reach) and which hand (default 'r') */
  pointAt?: [number, number];
  pointHand?: 'l' | 'r';
  /** this character's OWN words are playing (jaw + nods follow `voiceAmp`) */
  speaking?: boolean;
  /** frame → voice RMS (useVoiceRms from src/hooks/useBiomechanics) */
  voiceAmp?: (frame: number) => number;
  /** seconds at which a quick head turn (> 20°) starts → blink at its frame 2 */
  turns?: number[];
  /** seconds at which this character's lines start → lips press / brows knit 4–8 frames before */
  lines?: number[];
  /** force the biomechanical layer on/off (default: on when emotion or a biomechanical pose is given) */
  bio?: boolean;
  /** feet height above the ground in screen px (jumps, steps) — the shadow stays on the ground */
  lift?: number;
  shadow?: boolean;
  /** opt-in (2026-12-10): the feet are hidden behind furniture / a wall / a rail, or this is the `layer="arms"` half of a desk
   *  shot → no contact shadow (it would float on the occluder's front). The occluder carries its own shadow. Also hangs off
   *  the rig's own faint ground ellipse. ALWAYS pass it on `layer="arms"` and when a desk/table/rail hides the feet. */
  feetHidden?: boolean;
  /** opt-in (2026-12-18, Goliath v2): kneel for a SHORT tunic (`look.short`) — a knee-length tunic resting on the folded thighs
   *  and two knees on the ground (bronze greave caps when `look.greaves`), instead of the ground-length robe pool (which turned
   *  a soldier's short tunic into a long skirt). Ignored without `look.short`; off = the robe pool, unchanged. */
  kneelLegs?: boolean;
  /** with `kneelLegs`: screen degrees the body tips about the KNEES (− = toward screen-left). The knees stay planted on the
   *  ground; thighs, tunic, torso and arms rotate (a limp fall forward from kneeling). 0 = upright. */
  kneelTip?: number;
  /** with `kneelLegs`: `false` leaves out the two knee caps drawn on the ground, for a shot that draws the knees, shins and
   *  feet itself (a body that ends face-down needs its lower legs: Goliath's fall, `B18x`). Default = drawn, as before. */
  kneelCaps?: boolean;
  /** contact-shadow darkness (0.35–0.55) */
  shadowOpacity?: number;
  rim?: boolean;
  /** rim width in screen px (1.5–3) */
  rimWidth?: number;
  breathe?: boolean;
  blinks?: boolean;
  darts?: boolean;
  weight?: boolean;
  follow?: boolean;
  snap?: boolean;
  /** optional path of the character over time (screen px) — its speed feeds the robe/beard follow-through */
  motion?: (t: number) => [number, number];
  /** rack-focus plane (0 fore · 1 characters · 2 background) */
  plane?: number;
  /** PAINTED LIGHT (opt-in, 2026-12-09): soft volume shading that follows the scene light — the side of every form facing
      away from the key darkens (brightness only, skin-hue safe), like Klaus's key/shadow passes. 'cel' = a crisper 2-tone
      step. true = 'soft'. */
  formLight?: boolean | 'soft' | 'cel';
  /** how dark the shadow side gets (0.15–0.45, default 0.3) */
  formDepth?: number;
  /** opt-in (2026-12-21): soften the EDGE of the shadow side by this many rig px (times the figure's scale). The cel shade is
   *  cut from an 8-bit height map, so at full size its edge is a staircase of 6 to 8 px steps; 2 makes it one smooth edge.
   *  Default 0 = exactly as before. Also read from the light plan (`<Lit edge>`). */
  formEdge?: number;
  /** floor bounce: a faint floor-coloured lift on down-facing edges (sleeve undersides, hem), e.g. warm sand '#E8C890' */
  bounce?: string;
  /** light wrap: when the character stands in front of a bright sky/window, that colour bleeds a few px over the silhouette */
  lightWrap?: string;
  /** the scene light for this character (overrides the surrounding SceneWrapper's) — in 3D sets use
      `paintedCharLight(preset, camera)` from PaintedLight so the rim/form light match the 3D key light */
  light?: {color: string; angle: number; strength: number};
  /** THE MOUTH ON THE SOUND (stage 3, 2026-12-25, opt-in): written into the finished face LAST, after the acting, the
   *  performance and the face engines, so a speaker's own words always reach the mouth. Set by `<LampRig says=...>`
   *  (src/engine/face/PhonemeMouth.ts). Absent = nothing changes. */
  mouthPost?: (face: FaceParams) => FaceParams;
  /** stage 3 (2026-12-25, opt-in): frames the kneel (pose="kneel") takes. Default 12, as before. Per shot:
   *  `kneelFramesFor(age)`; `<LampstandStyle bodyTime="aged">` sets it from the person's age. */
  kneelFrames?: number;
};

export const CharacterRig: React.FC<CharacterRigProps> = ({
  lift = 0, shadow: shadowIn = true, feetHidden = false, shadowOpacity: shadowOpacityIn, rim: rimIn, rimWidth: rimWidthIn, breathe = true, blinks = true, darts = true,
  weight = true, follow = true, snap = true, motion, plane = 1, formLight: formLightIn, formDepth: formDepthIn, formEdge: formEdgeIn, bounce: bounceIn, lightWrap: lightWrapIn, light: lightIn,
  acting, pose: poseIn, emotion, actionAt, pointAt, pointHand = 'r', speaking = false, voiceAmp, turns, lines, bio: bioIn, kneelLegs, kneelTip = 0, kneelCaps = true, mouthPost, kneelFrames, ...p
}) => {
  /** the speaker's mouth goes on after whatever wrote the face before it (without `mouthPost` this returns its argument untouched) */
  const post = (fp?: (face: FaceParams) => FaceParams) => (mouthPost ? (fp ? (face: FaceParams) => mouthPost(fp(face)) : mouthPost) : fp);
  const shadow = shadowIn && !feetHidden;
  // LIGHT PLAN (opt-in, T21): inside a <Lit> wrapper the plan supplies what the props leave out; with no plan the old defaults stand
  const lit = React.useContext(LitContext);
  const shadowOpacity = shadowOpacityIn ?? lit?.shadowOpacity ?? 0.5, rim = rimIn ?? lit?.rim ?? true, rimWidth = rimWidthIn ?? (lit && lit.rimWidth > 0 ? lit.rimWidth : 2.4);
  const formLight = formLightIn ?? lit?.formLight ?? false, formDepth = formDepthIn ?? lit?.formDepth ?? 0.3, formEdge = formEdgeIn ?? lit?.formEdge ?? 0, bounce = bounceIn ?? lit?.bounce, lightWrap = lightWrapIn ?? lit?.lightWrap;
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = useScene();
  const pro = useProLook();
  const uid = React.useId().replace(/:/g, '');
  const t = p.t ?? frame / fps;
  const seed = p.seed ?? 0;
  const holy = !!p.holy;
  const dir = p.facing ?? (p.flip ? -1 : 1);
  const scale = p.scale ?? 1;
  const [x, y] = motion ? motion(t) : [p.x ?? 0, p.y ?? 0];
  // --- biomechanical layer (opt-in) ---
  const bioPose = poseIn && BIO_POSES.has(poseIn) ? (poseIn as BioPose) : undefined;
  const rigPose = bioPose ? undefined : (poseIn as Pose | undefined);
  const bio = bioIn ?? (emotion !== undefined || bioPose !== undefined);
  const cues: Cue[] = acting ?? (emotion === undefined ? [[-1, 'neutral']]
    : typeof emotion === 'string' ? [[-1, toActingEmotion(emotion) as Cue[1]]]
    : emotion.map(([s0, e]) => [s0, toActingEmotion(e) as Cue[1]] as Cue));
  const fKeys: [number, string][] = typeof emotion === 'string' ? [[-1e9, emotion]]
    : emotion ? emotion.map(([s0, e]) => [s0 * fps, e] as [number, string]) : cues.map((c) => [c[0] * fps, c[1]] as [number, string]);
  const ppu = scale * 1.12;
  const F = bio ? useFacialPhysics(frame, fps, fKeys, speaking, voiceAmp ?? 0, {
    seed, holy, pxPerUnit: ppu, turns: turns?.map((s0) => s0 * fps), lines: lines?.map((s0) => s0 * fps),
  }) : undefined;
  const stance: Stance = bioPose ?? 'contraposto';
  const actF = (actionAt ?? 0.3) * fps;
  const side = pointHand === 'l' ? -1 : 1;                              // in the rig's own (unflipped) frame
  const trig = stance === 'gesturePoint' || stance === 'flinch' || stance === 'kneel' ? actF : undefined;
  const balance = (fr: number) => useBodyBalance(fr, fps, stance, trig, {seed, holy, supportLeg: (side * (p.flip ? -1 : 1)) as -1 | 1, stanceStart: stance === 'walk' ? (actionAt ?? 0) * fps : actF, ...(kneelFrames ? {stanceFrames: kneelFrames} : {})});
  const B = bio ? balance(frame) : undefined;
  const lean = (b: ReturnType<typeof balance>) => (b.hipX / 9) * 1.0;      // body leans over the weight foot (deg, screen space)
  const sgnFlip = p.flip ? -1 : 1;
  let handsBio: {l: [number, number]; r: [number, number]} | undefined;
  let shapeBio: {l?: HandKind; r?: HandKind} | undefined;
  let torsoRot = 0, clothKick = 0, headAdd: [number, number] = [0, 0], pitchAdd = 0, sq = {sx: 1, sy: 1};
  const build = p.build ?? 1;
  const limit = (tgt: [number, number], sd: number): [number, number] => ikLimited([sd * 80 * build, -405], tgt, sd, false).H as [number, number];
  const REST_L: [number, number] = [-92, -217], REST_R: [number, number] = [92, -217];
  if (B && !p.hands) {
    if (stance === 'gesturePoint') {
      const from = side > 0 ? REST_R : REST_L;
      const to: [number, number] = pointAt ? [pointAt[0], pointAt[1]] : [side * 215, -360];
      const g = useGestureArc(frame, fps, actF, from, to, {holy});
      const h = limit(g.hand, side);
      handsBio = side > 0 ? {l: REST_L, r: h} : {l: h, r: REST_R};
      const k = g.wrist > 0.5 ? 'point' : 'relaxed';
      shapeBio = side > 0 ? {l: 'relaxed', r: k} : {l: k, r: 'relaxed'};
      torsoRot = side * sgnFlip * 0.9 * g.torso;                         // the torso leads the arm toward the point
      clothKick = (g.cloth - g.wrist) * 4;                               // sleeves / hem keep going after the wrist settles
    } else if (stance === 'flinch' && B.elbowsIn > 0) {
      const inL: [number, number] = [-58, -318], inR: [number, number] = [58, -318];
      const e = B.elbowsIn;
      handsBio = {l: limit([REST_L[0] + (inL[0] - REST_L[0]) * e, REST_L[1] + (inL[1] - REST_L[1]) * e], -1),
                  r: limit([REST_R[0] + (inR[0] - REST_R[0]) * e, REST_R[1] + (inR[1] - REST_R[1]) * e], 1)};
      shapeBio = {l: e > 0.5 ? 'fist' : 'relaxed', r: e > 0.5 ? 'fist' : 'relaxed'};
    }
  }
  if (B) {
    if (stance === 'flinch') {
      headAdd = [0, B.shoulderLift / Math.max(0.05, scale)];             // the head sinks into the hunched shoulders
      pitchAdd += 0.35 * B.chinTuck;
      sq = B.squash;
      torsoRot -= dir * 2 * B.chinTuck;                                  // a small recoil away from what it faces
    }
    if (stance === 'kneel') { pitchAdd += 0.4 * (B.hinge / 18); headAdd = [0, 6 * (B.hinge / 18)]; }
    pitchAdd += F ? F.headNod / 25 : 0;
  }

  // --- eyes ---
  const blink0 = blinks ? blinkAt(t, `blink${seed}`, {
    fps, slowAt: (tb) => SLOW_BLINK.has(emotionAt(cues, tb)),
    shocks: cues.filter((c) => SHOCK_BLINK.has(c[1])).map((c) => c[0]),
  }) : undefined;
  const blink = F && blinks ? Math.max(F.blink, B?.eyesShut ?? 0) : blink0;
  const dart = F && darts ? F.saccade : darts ? dartAt(t, `dart${seed}`, {fps}) : undefined;

  // --- body ---
  const w = B ? {x: 0, rot: weight && stance === 'contraposto' || stance === 'gesturePoint' ? lean(B) * dir + torsoRot * dir : torsoRot * dir}
    : weight ? weightAt(t, `w${seed}`, holy ? 0.6 : 1) : {x: 0, rot: 0};
  let hemLag = 0, beardLag = 0;
  if (follow) {
    const driver = (tt: number) => {
      const o = actingAt(tt, fps, cues, {holy, facing: dir, seed}).out;
      const ws = B ? (stance === 'contraposto' || stance === 'gesturePoint' ? lean(balance(tt * fps)) : 0) : weight ? weightAt(tt, `w${seed}`, holy ? 0.6 : 1).rot : 0;
      const v = motion ? (motion(tt + 0.5 / fps)[0] - motion(tt - 0.5 / fps)[0]) * fps : 0;   // px/s
      return o.bodyRot + ws + o.tilt * 0.4 + v * 0.012;
    };
    const lag = lagOf(t, driver, {fps});
    const sgn = p.flip ? -1 : 1;                                   // Person mirrors itself when flipped
    hemLag = Math.max(-6, Math.min(6, lag * 1.6 + clothKick)) * sgn;
    beardLag = Math.max(-8, Math.min(8, lag * 2.2)) * sgn;
  }
  const life = {
    ...(p.life ?? {}),
    ...(blink !== undefined ? {blink} : {}),
    ...(dart ? {dart} : {}),
    ...(breathe ? {breathDepth: 1.875, breathPeriod: 3.5} : {}),
    ...(follow ? {hemLag, beardLag} : {}),
    ...(snap ? {gestureSnap: holy ? 0.5 : 1} : {}),
    ...(shadow || feetHidden ? {groundShadow: false} : {}),
    ...(B && stance === 'walk' ? {stepsPerSec: 2.5} : {}),
  };

  // --- light ---
  const L = lightIn ?? lit?.light ?? scene?.light ?? {color: '#FFB347', angle: 135, strength: 0.8};
  const fx = !!(formLight || bounce || lightWrap);   // painted-light filter (opt-in); otherwise the original rim filter
  const th = (L.angle * Math.PI) / 180;
  const ox = -Math.cos(th) * rimWidth, oy = Math.sin(th) * rimWidth;   // shift the silhouette AWAY from the light
  const sh = contactShadowFor(lift, {base: shadowOpacity});
  const rx = 150 * scale * (p.build ?? 1) * sh.scale, ry = Math.max(5, rx * 0.2);
  const focusBlur = scene ? blurForPlane(plane, scene.focus) : 0;

  return (
    <g style={{filter: focusBlur > 0 ? `blur(${focusBlur.toFixed(2)}px)` : undefined}}>
      <defs>
        {shadow && (
          <>
            <filter id={`${uid}csb`} x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation={sh.blur * 0.55} /></filter>
            <filter id={`${uid}csc`} x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation={1 + sh.blur * 0.15} /></filter>
          </>
        )}
        {fx && (() => {
          // PAINTED LIGHT filter: blurred silhouette = a height map → lit by a distant light from the scene's key direction →
          // mapped to a brightness multiplier (never a colour) → bounce from the floor on down-facing edges → light wrap → rim.
          const br = Math.max(2, 15 * scale), az = -L.angle;
          const d = Math.max(0.05, Math.min(0.6, formDepth));
          const table = formLight === 'cel' ? `${(1 - d).toFixed(3)} ${(1 - d).toFixed(3)} 1 1 1` : `${(1 - d).toFixed(3)} ${(1 - d * 0.5).toFixed(3)} 1 1 1 1`;
          const fType = formLight === 'cel' ? 'discrete' : 'table';
          return (
            <filter id={`${uid}fx`} x="-10%" y="-8%" width="120%" height="116%" colorInterpolationFilters="sRGB">
              {formLight ? (
                <>
                  <feGaussianBlur in="SourceAlpha" stdDeviation={br} result="hmap" />
                  <feDiffuseLighting in="hmap" surfaceScale={br * 1.1} diffuseConstant={1} lightingColor="#ffffff" result="diff">
                    <feDistantLight azimuth={az} elevation={35} />
                  </feDiffuseLighting>
                  <feComponentTransfer in="diff" result="shade">
                    <feFuncR type={fType} tableValues={table} /><feFuncG type={fType} tableValues={table} /><feFuncB type={fType} tableValues={table} />
                  </feComponentTransfer>
                  {formEdge > 0 && <feGaussianBlur in="shade" stdDeviation={Math.max(0.6, formEdge * scale)} result="shadeS" />}
                  <feBlend in="SourceGraphic" in2={formEdge > 0 ? 'shadeS' : 'shade'} mode="multiply" result="sh0" />
                  <feComposite in="sh0" in2="SourceAlpha" operator="in" result="body0" />
                </>
              ) : <feMerge result="body0"><feMergeNode in="SourceGraphic" /></feMerge>}
              {bounce ? (
                <>
                  <feGaussianBlur in="SourceAlpha" stdDeviation={br} result="hmapB" />
                  <feDiffuseLighting in="hmapB" surfaceScale={br * 1.1} diffuseConstant={1} lightingColor={bounce} result="bdiff">
                    <feDistantLight azimuth={90} elevation={10} />
                  </feDiffuseLighting>
                  <feComponentTransfer in="bdiff" result="bsel">
                    <feFuncR type="linear" slope={0.22} intercept={-0.04} /><feFuncG type="linear" slope={0.22} intercept={-0.04} /><feFuncB type="linear" slope={0.22} intercept={-0.04} />
                  </feComponentTransfer>
                  <feComposite in="bsel" in2="SourceAlpha" operator="in" result="bIn" />
                  <feBlend in="body0" in2="bIn" mode="screen" result="body1" />
                </>
              ) : <feMerge result="body1"><feMergeNode in="body0" /></feMerge>}
              {lightWrap ? (
                <>
                  <feMorphology in="SourceAlpha" operator="erode" radius={Math.max(1.5, 5 * scale)} result="inner" />
                  <feComposite in="SourceAlpha" in2="inner" operator="out" result="ring" />
                  <feGaussianBlur in="ring" stdDeviation={Math.max(1, 3 * scale)} result="ringS" />
                  <feFlood floodColor={lightWrap} floodOpacity={0.3} />
                  <feComposite in2="ringS" operator="in" result="wrapC" />
                  <feComposite in="wrapC" in2="SourceAlpha" operator="in" result="wrapIn" />
                  <feBlend in="body1" in2="wrapIn" mode="screen" result="body2" />
                </>
              ) : <feMerge result="body2"><feMergeNode in="body1" /></feMerge>}
              {rim ? (
                <>
                  <feOffset in="SourceAlpha" dx={ox} dy={oy} result="shifted" />
                  <feComposite in="SourceAlpha" in2="shifted" operator="out" result="edge" />
                  <feGaussianBlur in="edge" stdDeviation={0.5} result="soft" />
                  <feFlood floodColor={L.color} floodOpacity={L.strength} />
                  <feComposite in2="soft" operator="in" result="lit" />
                  <feComposite in="lit" in2="SourceAlpha" operator="in" result="rimIn" />
                  <feMerge><feMergeNode in="body2" /><feMergeNode in="rimIn" /></feMerge>
                </>
              ) : <feMerge><feMergeNode in="body2" /></feMerge>}
            </filter>
          );
        })()}
        {rim && !fx && (
          <filter id={`${uid}rim`} x="-8%" y="-6%" width="116%" height="112%" colorInterpolationFilters="sRGB">
            <feOffset in="SourceAlpha" dx={ox} dy={oy} result="shifted" />
            <feComposite in="SourceAlpha" in2="shifted" operator="out" result="edge" />
            <feGaussianBlur in="edge" stdDeviation={0.5} result="soft" />
            <feFlood floodColor={L.color} floodOpacity={L.strength} />
            <feComposite in2="soft" operator="in" result="lit" />
            <feComposite in="lit" in2="SourceAlpha" operator="in" result="rimIn" />
            <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="rimIn" /></feMerge>
          </filter>
        )}
      </defs>
      {shadow && !p.hideBelow && (
        <g>
          {/* soft outer shadow + a darker core right under the feet (where the contact is) */}
          <ellipse cx={x + w.x * scale} cy={y + 2} rx={rx} ry={ry} fill="#0A0705" opacity={sh.opacity * 0.85} filter={`url(#${uid}csb)`} />
          <ellipse cx={x + w.x * scale} cy={y + 1} rx={rx * 0.78} ry={ry * 0.7} fill="#0A0705" opacity={sh.opacity} filter={`url(#${uid}csc)`} />
        </g>
      )}
      <ProBody pro={pro} uid={uid} scale={scale} x={x} y={y - lift} light={L}>
      <g transform={`translate(${w.x * scale} 0) rotate(${w.rot * dir} ${x} ${y})${sq.sx !== 1 || sq.sy !== 1 ? ` translate(${x} ${y}) scale(${sq.sx} ${sq.sy}) translate(${-x} ${-y})` : ''}`} filter={fx ? `url(#${uid}fx)` : rim ? `url(#${uid}rim)` : undefined}>
        {B && stance === 'kneel' && B.descent > 0 ? (() => {
          // KNEEL: the body above the hips sinks KNEEL_DROP over 12 frames (hinging forward, then straightening), the robe
          // pools over the folded knees (scaled so its top always meets the hip line), and the arms are drawn over the robe.
          const k = B.descent, hingeK = B.hinge / 18;
          const drop = KNEEL_DROP * k * scale;
          const hipY = y + (-236 + KNEEL_DROP * k) * scale;
          const poolSy = (236 - KNEEL_DROP * k) / 150;
          const look = p.look;
          const shade = look.robeShade ?? '#00000040';
          const torso = `translate(0 ${drop}) translate(${x} ${hipY - drop}) scale(1 ${1 - 0.1 * hingeK}) translate(${-x} ${-(hipY - drop)})`;
          const common = {...p, autoPose: false, pose: rigPose, x, y: y - lift, t, life, facePost: post(F?.apply), headAdd, pitch: (p.pitch ?? 0) + pitchAdd,
            hands: p.hands ?? handsBio, handShape: p.handShape ?? shapeBio, hideBelow: true} as const;
          const KL = kneelLegs && look.short;
          const tipT = KL && kneelTip ? `rotate(${kneelTip} ${x} ${y - 24 * scale})` : '';
          return (
            <g>
              {KL && kneelCaps && <g transform={`translate(${x} ${y}) scale(${scale * sgnFlip} ${scale})`}>{[-1, 1].map((sd) => <g key={sd}>
                <ellipse cx={sd * 57} cy={-24} rx={38} ry={24} fill={look.greaves ?? look.skin} stroke={INK} strokeWidth={7} />
                {look.greaves && <path d={`M ${sd * 57 - 22} -34 Q ${sd * 57} -44 ${sd * 57 + 22} -34`} fill="none" stroke="#E8C07A" strokeWidth={5} strokeLinecap="round" opacity={0.85} />}
                {look.greaves && <path d={`M ${sd * 57 - 28} -12 Q ${sd * 57} -2 ${sd * 57 + 28} -12`} fill="none" stroke="#7A5222" strokeWidth={6} strokeLinecap="round" opacity={0.6} />}
              </g>)}</g>}
              <g transform={tipT}>
              <defs><clipPath id={`${uid}kc`}><rect x={x - 4000} y={hipY - 4000} width={8000} height={4000} /></clipPath></defs>
              <g clipPath={`url(#${uid}kc)`}><g transform={torso}><ActingPerson {...common} acting={cues} holy={holy} layer="body" /></g></g>
              {kneelLegs && look.short ? (() => {
                // front view, sitting back on the heels: the thighs come TOWARD the camera (foreshortened), the knees rest on the
                // ground in front, the shins run back out of sight. The tunic lies on the thighs and ends above the knees.
                const hy = -236 + KNEEL_DROP * k, hem = hy + 0.62 * (-22 - hy);
                return (
                  <g transform={`translate(${x} ${y}) scale(${scale * sgnFlip} ${scale})`}>
                    {[-1, 1].map((sd) => <g key={sd}>
                      <path d={`M ${sd * 22} ${hem - 10} L ${sd * 92} ${hem - 10} L ${sd * 90} -30 L ${sd * 24} -30 Z`} fill={look.skin} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                      <path d={`M ${sd * 74} ${hem - 4} L ${sd * 76} -34`} stroke={look.skinShade ?? '#00000030'} strokeWidth={10} strokeLinecap="round" opacity={0.7} />
                    </g>)}
                    <path d={`M -126 ${hy - 4} Q -136 ${(hy + hem) / 2} -140 ${hem} Q 0 ${hem + 16} 140 ${hem} Q 136 ${(hy + hem) / 2} 126 ${hy - 4} Z`} fill={look.robe} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
                    <path d={`M 40 ${hy} Q 110 ${(hy + hem) / 2} 128 ${hem} Q 136 ${(hy + hem) / 2} 126 ${hy - 4} Z`} fill={shade} opacity={0.85} />
                    {[-60, 0, 58].map((fx, i) => <path key={i} d={`M ${fx * 0.8} ${hy + 6} Q ${fx * 0.95} ${(hy + hem) / 2} ${fx * 1.05} ${hem + 4}`} fill="none" stroke={shade} strokeWidth={6} strokeLinecap="round" opacity={0.9} />)}
                  </g>
                );
              })() : <g transform={`translate(${x} ${y}) scale(${scale * sgnFlip} ${scale * poolSy})`}>
                <path d="M -116 -150 Q -150 -96 -176 -10 Q -178 6 -150 8 L 150 8 Q 178 6 176 -10 Q 150 -96 116 -150 Q 0 -128 -116 -150 Z" fill={look.robe} stroke={INK} strokeWidth={8 / poolSy} strokeLinejoin="round" />
                <path d="M 30 -140 Q 120 -96 150 6 L 176 -10 Q 150 -96 116 -150 Z" fill={shade} opacity={0.85} />
                {[-70, -20, 34, 84].map((fx, i) => <path key={i} d={`M ${fx * 0.6} -132 Q ${fx * 0.9} -70 ${fx * 1.25} 2`} fill="none" stroke={shade} strokeWidth={6} strokeLinecap="round" opacity={0.9} />)}
                {look.himation && <g>
                  <path d="M 116 -150 Q 60 -112 -40 -96 Q -130 -70 -172 -8 Q -120 8 -40 8 Q 40 -40 128 -60 Q 160 -96 116 -150 Z" fill={look.himation} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                  <path d="M 116 -150 Q 60 -112 -40 -96 Q 40 -70 128 -60 Q 160 -96 116 -150 Z" fill="#000" opacity={0.2} />
                </g>}
              </g>}
              <g transform={torso}><ActingPerson {...common} acting={cues} holy={holy} layer="arms" /></g>
              </g>
            </g>
          );
        })() : (
          <ActingPerson {...p} acting={cues} holy={holy} pose={rigPose} x={x} y={y - lift} t={t} life={life}
            {...(B ? {autoPose: stance === 'gesturePoint' || stance === 'flinch' ? false : p.autoPose ?? false, facePost: post(F?.apply), headAdd, pitch: (p.pitch ?? 0) + pitchAdd, hands: p.hands ?? handsBio, handShape: p.handShape ?? shapeBio,
              walking: p.walking ?? (stance === 'walk')} : F ? {facePost: post(F.apply), pitch: (p.pitch ?? 0) + pitchAdd} : mouthPost ? {facePost: post(p.facePost)} : {})} />
        )}
      </g>
      </ProBody>
    </g>
  );
};
