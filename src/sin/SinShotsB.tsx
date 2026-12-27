/* "sin", SHOTS 13 TO 25 (32.97 to 62.33 s): the serpent, the reach finished, THE HERO MOMENT (Adam's bite, shot 17) and THE ONE
   SPECTACLE (the light leaves, shot 25). Brief: docs/sin/build_brief.md; the hero plan and the spectacle: docs/sin/hero.md;
   notes for the assembler: docs/sin/build_notes_B.md. One export, SinShotsB: it draws each shot on its own frames and nothing
   outside them. No captions and no sound here. The words on the picture are the cards of shots 14, 17, 21 and 23.

   What holds for all thirteen:
     - GOD IS THE LIGHT: broad rays from the UPPER RIGHT, never a figure, a ring or a disc. After the bite the gold leaves the
       LIGHT (the look of the garden, the rays); skin keeps its hue (the stage's light plan changes brightness only).
     - Nothing below the collarbone is seen from the front (a 2D cover drawn AFTER the people, its edge taken from the rig's own
       collar line), and from behind the leaves stand to the collar line as well. An arm that comes up out of a cover is DRAWN
       here (one tapering piece of skin + the rig's own hand model with the flesh look), never the rig's bare jointed arm.
     - A hand of the picture-left arm of a person who faces the lens is that person's RIGHT hand: `side` -1 in the hand model
       (the thumb then lies on the anatomically right side); the other hand is `side` 1.
     - Every time comes from a spoken word (sinTimes `at`). No Math.random; nothing living moves in a straight line. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FPS} from '../theme';
import {LampstandStyle} from '../engine/Lampstand';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import type {V3} from '../engine/Stylized3DEnvironment';
import {Lit} from '../engine/light/LightKit';
import {at3, lightPlan3} from '../engine/light/LightPlan3';
import {Label} from '../engine/words/WordsKit';
import type {AnyHandKind, HandOpts} from '../characters/HandModel';
import {Transformation} from '../fx/spectacle/Spectacle';
import {spectacleAt, spectacleTimes, type SpectaclePlan} from '../fx/spectacle/SpectaclePlan';
import {FigLeaf} from '../figtree/FigProps';
import {CUT, at, endOf, shotFrames} from './sinTimes';
import {ADAM_BODY, Adam, BODY, EVE_BODY, Eve, FIT, collarY, rigToPx} from './SinCast';
import {BRANCH_TIP, EVE_AT_TREE, FRUIT, FRUIT_D, Fruit, FruitBranch, Garden, GardenSky, GroundShadow, INK, LeafCover, PP, Rays, SinP3, SinStage, branchPose, c01, ease, gardenLook, lerp, mixLook, place, type GardenLook} from './SinWorld';
import {REACH_HAND, handCam} from './SinOpen';
import {Arm, Beams, Bush, BushShadow, D2R, Fly, LeafRow, LightPool, LimbArt, PaleGround, Pt, Shafts, TallGrass, TrunkArt, Tufts, bez2, cutBelow, drift, elbowIK, f1, fleshHand, handPose, hexMix, sm, snakeOn, spring, tipsOf, unit, wristFor, type Who} from './SinShotsBParts';

/* ============================================================================================================ times and constants */
/** the spoken words the thirteen shots act on (seconds) */
const W = {
  serpent: at('serpent', 33), offered: at('offered', 33.5), shortcut: at('shortcut', 34), you: at('you', 35), like: at('like', 35.5), god1: at('God', 36), without: at('without', 36.5), god2: at('God', 37.2),
  eve: at('Eve', 38), believed: at('believed', 38), him: at('him', 38.5),
  adam: at('Adam', 39.2), didnt: at('didn\'t', 39.5), scripture: at('Scripture', 40), says: at('says', 40.5), he1: at('he', 41), was: at('was', 41.3), not: at('not', 41.5), deceived: at('deceived', 41.7), deceivedEnd: endOf('deceived', 41.7),
  and: at('and', 42.6), ate: at('ate', 43), anyway: at('anyway', 43.3),
  their: at('Their', 44.2), eyes: at('eyes', 44.4), opened: at('opened', 44.9), but: at('but', 45.7), saw: at('saw', 46.2), themselves: at('themselves', 46.9), themselvesEnd: endOf('themselves', 46.9), naked: at('naked', 48),
  ran: at('ran', 49.1), leaves: at('leaves', 49.6), two: at('two', 50.7), notA: at('not', 51.5), ashamed: at('ashamed', 51.8), ashamedEnd: endOf('ashamed', 51.8), now: at('now', 52.7), hid: at('hid', 53), oneWho: at('one', 53.7), made: at('made', 54.1), them: at('them', 54.4),
  so: at('So', 55), changed: at('changed', 55.8), look: at('Look', 56.7), closely: at('closely', 57), bite: at('bite', 58.1), didnt2: at('didn\'t', 58.5), create: at('create', 58.9), thing: at('thing', 60), something: at('Something', 61), left: at('left', 61.4),
};
export const B_FRAMES: [number, number] = [shotFrames(13)[0], shotFrames(25)[1]];
const EK = EVE_BODY.heightK, AK = ADAM_BODY.heightK;
const ADAM_H = 1.88 * AK, EVE_H = 1.88 * EK, ADAM_EYE = (-BODY.eyes / 400) * AK, EVE_EYE = (-BODY.eyes / 400) * EK;
/** props the rig takes that its own type does not name here (acting cues, eye aim): passed through as they are.
    `aim`: where the eyes look, x positive = picture RIGHT, y negative = up. */
const rig = (o: Record<string, unknown>) => o as never as object;
type Pl = PP & {ppm: number};
const GREY = gardenLook('grey'), MORNING = gardenLook('morning');
/** the light of these shots: builder A's gold morning with `k` of the grey garden mixed in (0 = the morning of shots 4 to 12,
    1 = the grey garden). Shots 13 to 17 stand in the LEAF SHADE of the one tree (the colour script's act 2): k 0.1 to 0.3. */
const SHADE: GardenLook = {...MORNING, grass: hexMix(MORNING.grass, '#5F9450', 0.5), blade: [MORNING.blade[0], MORNING.blade[1], hexMix(MORNING.blade[2], '#7FAE5C', 0.5)]};   // under the tree the grass is green, not gold
const lightOf = (k: number): GardenLook => mixLook(SHADE, GREY, c01(k));
/** Adam beside her at the tree (Genesis 3:6, "her husband with her"): at the picture's right, a little nearer the lens */
const A16: V3 = [2.15, 0, 1.8];
/** THE RIG'S OWN DIP BEFORE A CHANGE OF FACE (coordinator, after builder A measured it): before every LATER cue of an `acting`
    list the rig squashes the whole body 2.5 % for 4 frames and lets go in 3 (FacialActingController, "anticipation"). On a
    whole figure that is nothing; on a close head it is 45 to 62 px down and back in a quarter of a second: a hiccup in a
    still picture. This is the lift in px that takes four fifths of it back (the same amount as builders A and D use).
    `tRig` and the cue times are in the rig's own time. */
const dipLift = (tRig: number, acting: unknown, pxPerUnit: number) => {
  let lift = 0; const list = (Array.isArray(acting) ? acting : []) as [number, string, number?][];
  for (let i = 1; i < list.length; i++) { const f = tRig * 30, f0 = list[i][0] * 30; if (f >= f0 - 4 && f < f0 + 3) lift = Math.max(lift, 0.8 * 25 * pxPerUnit * Math.sin((c01(f < f0 ? (f - (f0 - 4)) / 4 : 1 - (f - f0) / 3) * Math.PI) / 2)); }
  return lift;
};
/** the two of the cast with that lift applied: every person of these shots is drawn through these */
const liftRig = (C: typeof Eve, hk: number): typeof Eve => (q) => { const o = q as {acting?: unknown; y?: number; scale?: number; t?: number}; return <C {...q} y={(o.y ?? 0) - dipLift(o.t ?? 0, o.acting, (o.scale ?? 1) * FIT * hk)} />; };
const EveL = liftRig(Eve, EK), AdamL = liftRig(Adam, AK);
/** the tongue of the snake: out and in once for each time in `ats` (0.3 s each) */
const flick = (t: number, ats: number[]) => Math.max(0, ...ats.map((a) => { const x = (t - a) / 0.3; return x <= 0 || x >= 1 ? 0 : Math.pow(Math.sin(Math.PI * x), 0.7); }));
/** beside a neck the solid edge of a cover stands a little higher than the collarbone, so the top of a bare shoulder is never seen */
const neckBump = (d: number, un: number) => 22 * un * sm(38, 64, d);
/** the leaf line in front of ONE of the two: solid from the collarbone, a little higher over each shoulder */
const coverOf = (p: Pl, hk: number, lift = 0) => { const un = p.scale * hk, cy = collarY(p, hk) - lift * un; return (x: number) => cy - neckBump(Math.abs(x - p.x) / un, un); };
/** Adam's cover stands this much higher (rig units): under his beard a turned head showed a strip of neck and shoulder in a gap of the leaves */
const A_LIFT = 10;
/** A DRAWN ARM AND HAND THAT LIE OVER A LEAF COVER (the stage's `over` layer), in the light of the person they belong to: the
    same light plan and the same dimming as that person's own figure, so hand and face are one tone. */
const LitOver: React.FC<{t: number; cam: Cam3; look: GardenLook; pos: V3; height: number; dim: number; children: React.ReactNode}> = ({t, cam, look, pos, height, dim, children}) => (
  <LampstandStyle people="2027" close><Lit plan={lightPlan3({cam, key: look.preset.keyDir, kind: look.kind, t})} at={at3(cam, pos, height)} shadow={false} dim={dim} edge={2}>{children}</Lit></LampstandStyle>
);
/** THE HANDS OF THESE SHOTS (the rig's own hand model; chosen on the hands sheet, out/sin/B/hands). `side` -1 = a right hand. */
type HandDef = {kind: AnyHandKind; side: 1 | -1; roll: number};
const H_REACH: HandDef = {kind: REACH_HAND.kind, side: -1, roll: REACH_HAND.roll};          // her right hand, rising: the frame-0 hand
const H_TAKE: HandDef = {kind: 'ball', side: -1, roll: -34};                                 // her right hand closed round the fruit from below
const H_OFFER: HandDef = {kind: 'ball', side: 1, roll: -100};                                // her left hand, palm up under the fruit
const H_ADAM_REACH: HandDef = {kind: 'ball', side: -1, roll: 40};                            // his right hand coming to the fruit, its back to us, the thumb under
const H_HERO: HandDef = {kind: 'ball', side: -1, roll: 82};                                  // his right hand: the fruit held from below, the thumb in front
const H_SHOULDER_E: HandDef = {kind: 'relaxed', side: 1, roll: 20};                              // her left hand laid on her own right shoulder
const H_SHOULDER_A: HandDef = {kind: 'relaxed', side: -1, roll: 20};                             // his right hand laid on his own left shoulder
const H_TEAR: HandDef = {kind: 'ball', side: -1, roll: -34};                                 // her right hand closing round the foot of a fig leaf (the hand of shot 15; a two-finger pinch showed one long thumb)

/* ============================================================================================================ SHOT 13: the serpent */
/** THE LOW BRANCH OF THE ONE TREE, CLOSE, and on it a real snake, half in the tree's shade. No person is in this picture: it is
    the branch she stood under in frame 0, with its one fruit. On "serpent" the coils draw together; on "offered" the head
    comes down off the branch into the light, slowly, beside the fruit; its tongue tastes the air on "shortcut". It never
    strikes. No bird, no bee: the garden has gone quiet. The light is a step cooler than the morning's. A slow push. */
const Shot13: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[13]) / (CUT[14] - CUT[13])), k = drift(u), look = lightOf(lerp(0.1, 0.24, ease(u)));
  const cam: Cam3 = {pos: [lerp(0.5, 0.52, k), 1.72, lerp(2.95, 2.72, k)], target: [0.52, 1.72, 1.0], fov: 34};
  const stir = sm(W.serpent - 0.1, W.serpent + 0.5, t), down = sm(W.serpent + 0.12, W.shortcut + 0.42, t), g = Math.max(0, t - W.serpent);
  // the branch gives a little under the body that moves on it
  const pose = branchPose(cam, 0.5 * Math.sin(t * 1.3) + 1.6 * stir * Math.exp(-g * 1.4) * Math.sin(g * 5.2) + 1.1 * down, 1.4 * Math.sin(t * 1.1 + 1) + 2.4 * stir * Math.exp(-g * 1.2) * Math.sin(g * 4.4));
  const sn = snakeOn(pose, {id: 's13', t, drop: lerp(0.03, 0.24, down), reach: lerp(0.12, 0.07, down) + 0.006 * Math.sin(t * 1.3), headUp: lerp(-8, 8, down) + 2 * Math.sin(t * 0.9), lit: 0.2 + 0.75 * down,
    tongue: flick(t, [W.shortcut + 0.06]), from: 0.5, gap: lerp(0.125, 0.1, stir), slide: 0.26 * down, coils: 3});
  const people: SinP3[] = [{id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true, draw: () => <g><FruitBranch pose={pose} look={look} t={t} lit={0.8} id="fb13" /><LimbArt id="lm13" cam={cam} look={look} pose={pose} />{sn.front}</g>}];
  return (
    <SinStage t={t} cam={cam} look={look} seed="sB13" close people={people} clear={[[2.5, -6, 9]]} fruit={false}
      ground={<Rays id="r13" x={980} y={1500} ang={27} w={620} n={4} k={lerp(0.72, 0.56, u)} t={t} look={look} color="#FFF8DC" />}
      over={<>
        {/* the shade of the crown: the coils lie in it, the head comes down out of it */}
        <defs><linearGradient id="sh13" gradientUnits="userSpaceOnUse" x1={60} y1={200} x2={700} y2={980}><stop offset="0" stopColor="#0A1A10" stopOpacity={0.5} /><stop offset="0.55" stopColor="#0A1A10" stopOpacity={0.22} /><stop offset="1" stopColor="#0A1A10" stopOpacity={0} /></linearGradient></defs>
        <rect x={-40} y={-40} width={1160} height={2000} fill="url(#sh13)" style={{mixBlendMode: 'multiply'}} />
      </>} />
  );
};

/* ============================================================================================================ SHOT 14: like God, without God */
/** EVE LISTENS (the frame-0 picture, a step wider to the left). The snake's head hangs level with her ear, a hand's breadth
    from her hair; it never touches her. Her eyes are on the rays at the cut. On "like" they LEAVE the rays (eyes first, then
    the head turns to the voice, her brows lift). On "without God" the rays slide out of the picture and her face is in
    shade; the snake draws back up into the shade of the branch, and her hand comes up out of the leaves toward the fruit,
    her eyes still on that side. GENESIS 3:5, small, while the quoted words are heard. Camera: a slow drift to the left. */
const Shot14: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[14]) / (CUT[15] - CUT[14])), kd = drift(u), shade = sm(W.without - 0.1, W.without + 0.6, t), look = lightOf(0.24 + 0.08 * shade);
  // a step wider and a step left of the opening's frame, so that all of her hair stands inside the frame with 50 px of air or more at both sides (at 2.35 / 738 to 776 it ran out at the right edge)
  const cam = frameExact(0, [EVE_AT_TREE[0], EVE_EYE, EVE_AT_TREE[2]], 2.7, 705, 0, 0, 34, lerp(694, 708, kd)) as Cam3;
  const back = sm(W.without + 0.04, W.god2 + 0.22, t), kR = sm(W.without + 0.26, CUT[15] - 0.02, t), eyesTo = sm(W.like - 0.1, W.like + 0.08, t), headTo = sm(W.like - 0.02, W.like + 0.5, t);
  const pose = branchPose(cam, 0.5 * Math.sin(t * 1.3) + 1.0 * (1 - back), 1.3 * Math.sin(t * 1.1 + 1)), rest = branchPose(cam, 0, 0);
  const sn = snakeOn(pose, {id: 's14', t, drop: lerp(lerp(0.3, 0.37, sm(CUT[14] - 0.2, CUT[14] + 0.6, t)), 0.04, back), reach: lerp(0.0, 0.1, back) + 0.008 * Math.sin(t * 1.2) * (1 - back), headUp: lerp(6, -6, back) + 2.5 * Math.sin(t * 0.9) * (1 - back),
    lit: 0.9 * (1 - back), tongue: flick(t, [W.you + 0.1, W.like + 0.22]), from: 0.5, gap: 0.1, slide: 0.3 * (1 - back), coils: 3});
  const glow = 1 - shade;
  const people: SinP3[] = [
    {id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true, draw: () => <g><FruitBranch pose={pose} look={look} t={t} lit={0.55 + 0.3 * glow} id="fb14" /><LimbArt id="lm14" cam={cam} look={look} pose={pose} />{sn.front}</g>},
    {id: 'eve', pos: EVE_AT_TREE, height: EVE_H, dim: 0.1 + 0.34 * shade, draw: (p) => {
      // HER RIGHT ARM, drawn as in the opening (the rig's own arm hangs under the leaves): the same road from under the leaves to an inch from the fruit
      const k1 = p.scale * FIT * EK, Lh = 62 * k1 * 1.2, U = 111 * k1, F = 95 * k1, r = rest.r, gap = 44, fr: Pt = [pose.fruit[0], pose.fruit[1]], shut = 1 - sm(0.6, 0.97, kR);
      const hopts: HandOpts = {roll: H_REACH.roll, gripD: 2 * r * lerp(1.25, 1.08, kR), slender: true, curl: [3 + 14 * shut, 5 + 20 * shut, 7 + 27 * shut, 9 + 34 * shut]}, tips = tipsOf(handPose(H_REACH.kind, t, hopts, Lh), Lh, H_REACH.side), hr = tips.dist;
      const sh0 = rigToPx(p, [-84, -405], EK), d = unit(sh0[0] - fr[0], sh0[1] - fr[1]), far = r + gap + hr;
      const S: Pt = [fr[0] + d[0] * (far + 0.99 * (U + F)), fr[1] + d[1] * (far + 0.99 * (U + F))], end: Pt = [fr[0] + d[0] * far, fr[1] + d[1] * far], st: Pt = [S[0] - 0.3 * Lh, S[1] + 1.15 * Lh], cc: Pt = [S[0] - 1.05 * Lh, S[1] - 0.7 * Lh];
      const Wr = bez2(st, cc, end, kR), E = elbowIK(S, Wr, U, F, -1), fd = unit(Wr[0] - E[0], Wr[1] - E[1]), tf = unit(fr[0] - Wr[0], fr[1] - Wr[1]), q = 0.3 + 0.6 * kR, aim = unit(fd[0] * (1 - q) + tf[0] * q, fd[1] * (1 - q) + tf[1] * q);
      const ink = Math.max(5, Math.min(8.5, Lh * 0.062)), handAng = Math.atan2(aim[1], aim[0]) / D2R - tips.phi * (0.35 + 0.65 * kR);
      const hd = fleshHand({x: Wr[0], y: Wr[1], ang: handAng, side: H_REACH.side, kind: H_REACH.kind, t, L: Lh, ink, wristW: 0.158 * Lh, opts: hopts, uid: 'b14h', who: 'eve'});
      return (
        <g>
          <EveL state="bare" {...p} t={t} seed={12} turn={lerp(0.14, -0.36, headTo)} pitch={lerp(-0.3, lerp(-0.05, -0.22, back), headTo)} tilt={lerp(1.5, -4, headTo)} hairRim={0.6 * glow} hands={{l: [-98, -214], r: [98, -214]}}
            {...rig({aim: [lerp(0.6, -0.95, eyesTo), lerp(-0.9, lerp(0.02, -0.62, back), eyesTo)], acting: [[CUT[14] - 2, 'wonder', 0.35], [W.like + 0.04, 'wonder', 0.8], [W.without + 0.4, 'concern', 0.55]]})} />
          {kR > 0.01 && <><Arm id="b14a" S={S} E={E} W={Wr} ws={0.25 * Lh} we={0.2 * Lh} ww={0.158 * Lh} ink={ink} who="eve" lit={0.4 + 0.4 * glow} hand={handAng} />{hd.back}{hd.front}</>}
        </g>
      );
    }},
  ];
  const pe = place(cam, EVE_AT_TREE), line = collarY(pe, EK), z = pe.ppm / 937;
  const bushTop = (x: number) => line - c01((Math.abs(x - pe.x) - 250 * z) / (190 * z)) * (40 + 26 * Math.sin(x * 0.013 + 1)) * z;
  const rx = pe.x - 170 * z + 760 * shade, ra = 27, lowX = rx - (1820 - (line + 120)) * Math.tan(ra * D2R);
  return (
    <SinStage t={t} cam={cam} look={look} seed="sB14" close people={people} clear={[[2.5, -6, 9]]} fruit={false}
      ground={<Rays id="r14" x={rx} y={line + 120} ang={ra} w={640} n={5} k={0.72 * (1 - 0.9 * shade)} t={t} look={look} color="#FFFBE8" blur={15} />}
      over={<>
        <LeafCover id="lc14" top={bushTop} look={look} t={t} leaf={0.2 * pe.ppm} rise={30 * pe.scale} calm={[1080, 1330]} seed={2} lit={0.75 * glow + 0.1} lift={0.85 - 0.3 * shade} sprigs={[36, 150]} />
        <Rays id="r14o" x={lowX} y={1820} ang={ra} w={600} n={4} k={0.22 * (1 - shade)} t={t} look={look} clip={[-60, line + 30, 1140, 1980]} blur={30} />
      </>}>
      <Label text="GENESIS 3:5" at={W.you - 0.01} until={CUT[15]} x={700} y={314} t={t} />
    </SinStage>
  );
};

/* ============================================================================================================ SHOT 15: the reach finished */
/** THE SAME HAND, THE SAME FRUIT, THE SAME CLOSE FRAME AS THE OPENING (shot 2), and this time it does not stop. The hand rises
    the last inch; the fingers close round the fruit, the little finger first (the rig's ball grip, solved round a ball of
    the fruit's own size); on "believed" she draws it down: the branch bows after it, the stem lets go, the branch springs
    back and one leaf comes loose; the hand carries the fruit down and toward her. Whose hand it is was shown one frame
    earlier: the last picture of shot 14 is her face with this hand an inch from the fruit.
    It is her RIGHT hand (the picture-left arm of a woman who faces the lens), drawn as a right hand: the backs of the four
    fingers lie over the fruit's near side, the thumb is round its far side. */
const Shot15: React.FC<{t: number}> = ({t}) => {
  const tau = t - CUT[15], look = lightOf(0.3), cam = handCam(1.6, 0.07, -0.11), rest = branchPose(cam, 0, 0), s = rest.s, r = rest.r;
  const T_ON = 0.25, T_PULL = 0.36, T_SNAP = 0.62;
  const pull = sm(T_PULL, T_SNAP + 0.02, tau), free = tau >= T_SNAP, g = tau - T_SNAP;
  // the branch: it bows as she draws the fruit down, and springs back when the stem lets go (never still before the cut)
  const sway = 0.5 * Math.sin(t * 1.3) + (free ? 10.5 * spring(g, 14, 3.4) : 10.5 * pull * pull), swing = 1.2 * Math.sin(t * 1.1 + 1) * (free ? 1 : 1 - pull) + (free ? -16 * Math.exp(-g * 3) * Math.sin(g * 17) : 0);
  const pose = branchPose(cam, sway, swing), Lh = ((62 * FIT * EK) / 400) * s * 1.2, ink = Math.max(5, Math.min(8.5, Lh * 0.062));
  // the hand: open under the fruit at the cut (the opening's own place), then up round it
  const rise = sm(0, T_ON - 0.02, tau), grip = sm(0.02, T_ON, tau), press = sm(T_ON, T_ON + 0.1, tau), c0 = [9.4, 12.6, 15.8, 19];
  const curl = c0.map((c, i) => c * (1 - sm((3 - i) * 0.03, 0.14 + (3 - i) * 0.034, tau)) + 2.5 * press) as [number, number, number, number];
  const hopts: HandOpts = {roll: H_TAKE.roll, gripD: 2 * r * lerp(lerp(1.3, 1.0, grip), 0.97, press), slender: true, curl};
  const fa = 28.1 + 5 * pull + (free ? 7 * sm(0, 0.4, g) : 0), fdir: Pt = [Math.cos(fa * D2R), Math.sin(fa * D2R)], hAng = fa - 180 + (free ? 6 * sm(0.05, 0.5, g) : 0);
  // where the fruit is: on its stem until the stem lets go, then in the hand, which carries it down and toward her
  const snapAt = branchPose(cam, 10.5, 0).fruit, carry = free ? sm(0, 0.55, g) : 0, drop: Pt = bez2([0, 0], [0.02 * s, 0.1 * s], [0.085 * s, 0.135 * s], carry);
  const fr: Pt = free ? [snapAt[0] + drop[0] + Math.sin(t * 2.1) * 2 * carry, snapAt[1] + drop[1] + Math.sin(t * 2.7 + 1) * 2.5 * carry] : [pose.fruit[0], pose.fruit[1]];
  const hw = {ang: hAng, side: H_TAKE.side, kind: H_TAKE.kind, t, L: Lh, opts: hopts, held: true};
  const on = wristFor(fr, hw), open: Pt = [on[0] + 0.02 * Lh + Math.sin(t * 1.7) * 2.5, on[1] + 0.62 * Lh + Math.sin(t * 2.3 + 1) * 3];
  const Wr: Pt = [lerp(open[0], on[0], rise), lerp(open[1], on[1], rise)];
  const E: Pt = [Wr[0] + fdir[0] * 1.55 * Lh, Wr[1] + fdir[1] * 1.55 * Lh], ud = unit(fdir[0] * Math.cos(-0.24) - fdir[1] * Math.sin(-0.24), fdir[0] * Math.sin(-0.24) + fdir[1] * Math.cos(-0.24)), S: Pt = [E[0] + ud[0] * 3.3 * Lh, E[1] + ud[1] * 3.3 * Lh];
  const hd = fleshHand({...hw, x: Wr[0], y: Wr[1], ink, wristW: 0.158 * Lh, uid: 'b15h', who: 'eve'});
  const e0 = place(cam, [0.33, FRUIT[1], 0]).x + 12;
  // a leaf shaken loose when the branch springs back
  const lf = c01((g - 0.04) / 0.62), leafAt: Pt = [rest.tip[0] - 0.16 * s + Math.sin(lf * 8) * 22 * (0.4 + 0.6 * lf) + 30 * lf, lerp(rest.tip[1] - 0.04 * s, rest.tip[1] + 0.62 * s, lf * lf * 0.6 + lf * 0.4)];
  const people: SinP3[] = [
    {id: 'trunk', pos: [BRANCH_TIP[0] - 0.2, BRANCH_TIP[1], BRANCH_TIP[2]], raw: true, draw: () => <TrunkArt id="t15" e0={e0} lit={0.8} />},
    {id: 'branch', pos: [BRANCH_TIP[0], BRANCH_TIP[1], BRANCH_TIP[2] - 0.06], raw: true, draw: () => (
      <g>
        <FruitBranch pose={pose} look={look} t={t} fruit={false} lit={0.8} id="fb15" />
        {free && lf > 0 && lf < 1 && <g transform={`translate(${f1(leafAt[0])} ${f1(leafAt[1])}) rotate(${(150 + Math.cos(lf * 8) * 50).toFixed(1)})`}><path d={`M 0 0 C ${0.04 * s} ${-0.024 * s}, ${0.04 * s} ${-0.08 * s}, 0 ${-0.1 * s} C ${-0.04 * s} ${-0.08 * s}, ${-0.04 * s} ${-0.024 * s}, 0 0 Z`} fill={look.cover[2]} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" /></g>}
      </g>
    )},
    {id: 'hand', pos: [FRUIT[0] + 0.1, FRUIT[1] - 0.2, FRUIT[2] + 0.06], raw: true, draw: () => (
      <g>
        <Arm id="b15a" S={S} E={E} W={Wr} ws={0.25 * Lh} we={0.2 * Lh} ww={0.158 * Lh} ink={ink} who="eve" lit={0.85} hand={hAng} />
        {hd.back}
        <Fruit x={fr[0]} y={fr[1]} r={r} rot={free ? 4 * carry : pose.swing} lit={0.8} litFrom={-38} stem={free} id="f15" />
        {hd.front}
      </g>
    )},
  ];
  return (
    <SinStage t={t} cam={cam} look={look} seed="sB15" close people={people} clear={[[2.5, -6, 9]]} fruit={false}
      ground={<Rays id="r15" x={760} y={1500} ang={27} w={620} n={4} k={0.62} t={t} look={look} color="#FFF8DC" />} />
  );
};

/* ============================================================================================================ SHOT 16: Adam knows */
/** the two at the tree, from the collarbone up in the leaves: where they are in the picture, and the leaf line in front of them
    (it dips between the two, where there is no body, so a hand that comes out there is seen whole) */
const pair16 = (cam: Cam3, dip: number) => {
  const pe = place(cam, EVE_AT_TREE), pa = place(cam, A16), ce = coverOf(pe, EK), ca = coverOf(pa, AK, A_LIFT);
  const hairR = pe.x + 186 * pe.scale * EK, headL = pa.x - 0.345 * pa.ppm, gx = (hairR + headL) / 2;
  const top = (x: number) => { const e = ce(x), a = ca(x), w = sm(hairR - 10, headL + 20, x), base = lerp(e, a, w), mid = Math.max(0, 1 - Math.abs(x - gx) / ((headL - hairR) * 0.5 + 6)); return base + dip * Math.pow(Math.sin((Math.PI / 2) * mid), 1.3) + 4 * Math.sin(x * 0.031 + 1); };
  return {pe, pa, top, gx, hairR, headL};
};
/** ADAM KNOWS. Both from the collarbone up in the leaves under the tree; Adam nearer the lens and larger. Eve holds the fruit
    out to him on her open left hand, in the clear between them. His eyes are on it. On "didn't" they go UP to the light (the
    rays stand at the upper right, behind his shoulder) and his head follows; on "Scripture" they come back down to the fruit
    and his jaw sets. On "he was" his own right hand comes up out of the leaves and over the fruit: the cut falls as his
    fingers reach it. Camera: a slow arc toward his side. */
const Shot16: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[16]) / (CUT[17] - CUT[16])), kd = drift(u), look = lightOf(0.3);
  const cam = frameExact(0, [1.65, 1.5, 1.55], 3.58, 800, lerp(-1, 2, kd), 0, 30, 552) as Cam3, {pe, pa, top, gx} = pair16(cam, 74);
  const eyesUp = sm(W.didnt - 0.07, W.didnt + 0.1, t) * (1 - sm(W.scripture + 0.02, W.scripture + 0.2, t)), headUp = sm(W.didnt, W.didnt + 0.5, t) * (1 - sm(W.scripture + 0.08, W.scripture + 0.62, t));
  const take = sm(W.he1 - 0.14, CUT[17] + 0.1, t), offer = sm(CUT[16] - 0.3, CUT[16] + 0.45, t), set = sm(W.scripture + 0.2, W.says + 0.2, t);
  const r = FRUIT_D * 0.5 * lerp(pe.ppm, pa.ppm, 0.5), line = Math.min(top(gx - 40), top(gx + 40));
  // THE FRUIT is placed first (in the clear between the two, just over the leaves); her hand is under it, his comes to it
  const fr: Pt = [gx - 30 + 10 * offer + Math.sin(t * 1.5) * 1.5, line - 78 - r - 6 * offer + Math.sin(t * 1.9 + 1) * 2];
  const people: SinP3[] = [
    {id: 'eve', pos: EVE_AT_TREE, height: EVE_H, dim: 0.22, draw: (p) => {
      // HER LEFT ARM (the one on his side): the forearm comes up out of the leaves, the open hand UNDER the fruit, palm up
      const k1 = p.scale * FIT * EK, Lh = 62 * k1 * 1.2, ink = Math.max(4.2, Math.min(8, Lh * 0.062)), ang = -9 + 3 * Math.sin(t * 1.1), opts: HandOpts = {roll: H_OFFER.roll, gripD: 2 * r * 1.02, slender: true, curl: [0, 1, 3, 5]};
      const hw = {ang, side: H_OFFER.side, kind: H_OFFER.kind, t, L: Lh, opts, held: true};
      const Wr = wristFor(fr, hw), E: Pt = [Wr[0] - 1.22 * Lh, Wr[1] + 0.62 * Lh], S: Pt = [E[0] - 0.4 * Lh, E[1] + 1.3 * Lh];
      const hd = fleshHand({...hw, x: Wr[0], y: Wr[1], ink, wristW: 0.158 * Lh, uid: 'b16e', who: 'eve'});
      return (
        <g>
          <EveL state="bare" {...p} t={t} seed={12} turn={lerp(0.3, 0.22, take)} pitch={lerp(-0.12, 0.02, take)} tilt={2.5} hairRim={0.35} hands={{l: [-98, -214], r: [98, -214]}}
            {...rig({aim: [lerp(0.9, 0.75, take), lerp(-0.3, 0.45, take)], acting: [[CUT[16] - 2, 'wonder', 0.45], [W.scripture + 0.5, 'concern', 0.4]]})} />
          <Arm id="b16ea" S={S} E={E} W={Wr} ws={0.24 * Lh} we={0.2 * Lh} ww={0.158 * Lh} ink={ink} who="eve" lit={0.5} hand={ang} />
          {hd.back}
          {/* she has eaten (Genesis 3:6): her bite is on the side turned from the lens. On a fruit this small the kit's bite read as a white dot, like an eye. */}
          <Fruit x={fr[0]} y={fr[1]} r={r} rot={3} lit={0.75} litFrom={-38} id="f16" />
          {hd.front}
        </g>
      );
    }},
    {id: 'adam', pos: A16, height: ADAM_H, dim: 0.2 - 0.12 * headUp, draw: (p) => {
      // HIS RIGHT HAND comes up out of the leaves between the two, under the fruit's own side, its back to us, the thumb under,
      // open for it (the take is finished across the cut, in his hand). It stays left of his beard: never before his face.
      const k1 = p.scale * FIT * AK, Lh = 62 * 1.15 * k1, ink = Math.max(4.2, Math.min(8, Lh * 0.06)), ang = lerp(-98, -126, take), opts: HandOpts = {roll: H_ADAM_REACH.roll, gripD: 2 * r * lerp(1.5, 1.22, take), curl: [1, 3, 5, 7].map((cq) => cq + 9 * (1 - take)) as [number, number, number, number]};
      const hw = {ang, side: H_ADAM_REACH.side, kind: H_ADAM_REACH.kind, t, L: Lh, opts, held: false, seed: 3};
      const reachTo: Pt = [fr[0] + r * 1.05, fr[1] + r * 0.95], start: Pt = [reachTo[0] + 0.3 * Lh, reachTo[1] + 1.3 * Lh], tgt = bez2(start, [start[0] - 0.05 * Lh, reachTo[1] + 0.45 * Lh], reachTo, take);
      const Wr = wristFor(tgt, hw), fa = (ang + 180 + 22) * D2R, E: Pt = [Wr[0] + Math.cos(fa) * 1.45 * Lh, Wr[1] + Math.sin(fa) * 1.45 * Lh], S: Pt = [E[0] + 0.35 * Lh, E[1] + 1.2 * Lh];
      const hd = fleshHand({...hw, x: Wr[0], y: Wr[1], ink, wristW: 0.165 * Lh, uid: 'b16a', who: 'adam'});
      return (
        <g>
          <AdamL state="bare" {...p} t={t + 1.7} seed={3} turn={lerp(-0.2, 0.24, headUp)} pitch={lerp(0.2, -0.3, headUp) + 0.04 * set} tilt={lerp(-2.5, 2, headUp)} headOffset={[0, 3 * set]}
            {...rig({aim: [lerp(-0.8, 0.85, eyesUp), lerp(0.62, -0.85, eyesUp)], acting: [[CUT[16] - 2 + 1.7, 'concern', 0.55], [W.scripture + 0.25 + 1.7, 'solemn', 0.85]]})} />
          {take > 0.01 && <><Arm id="b16aa" S={S} E={E} W={Wr} ws={0.26 * Lh} we={0.21 * Lh} ww={0.165 * Lh} ink={ink} who="adam" lit={0.5} hand={ang} line={0.8} />{hd.back}{hd.front}</>}
        </g>
      );
    }},
  ];
  const rx = pa.x + 110, ry = Math.max(top(pa.x), top(pe.x)) + 60;
  return (
    <SinStage t={t} cam={cam} look={look} seed="sB16" close people={people} clear={[[2.5, -6, 9]]} fruit={false}
      ground={<Beams id="r16" x={rx} y={ry} ang={25} w={620} n={5} k={0.62 + 0.3 * headUp} t={t} blur={20} tint="#FBC748" paint={0.42} />}
      over={<>
        <LeafCover id="lc16" top={top} look={look} t={t} leaf={0.2 * pe.ppm} rise={28 * pe.scale} calm={[1150, 1400]} seed={5} lit={0.7} lift={0.6} />
        <Rays id="r16o" x={rx - 240} y={1900} ang={25} w={640} n={4} k={0.2 + 0.12 * headUp} t={t} look={look} clip={[-60, ry - 20, 1140, 1980]} blur={30} />
      </>} />
  );
};

/* ============================================================================================================ SHOT 17: he ate anyway */
/** THE HERO MOMENT (docs/sin/hero.md; holy: a level lens, no punch-in, no shake). Adam alone, close, from the collarbone up in
    the leaves, the fruit in his right hand, held up beside his face against the bright garden. Seconds from the cut:
      0.10  his EYES go up to the rays one last time; 0.25 the head follows a little; then the eyes come down to the fruit
      0.62  one slow breath in; the hand sinks a finger's width before it moves
      1.00  the hand brings the fruit across to his mouth; 1.52 (the word "ate") the fruit COVERS the mouth: no teeth, no open jaw
      1.82  the hand comes down an inch: a clean round bite is gone from the top of the fruit. No chewing, no juice.
      from "anyway" the gold begins to leave the LIGHT on him (never his skin's hue).
    The hand was placed FROM the fruit: a ball grip solved round a ball of the fruit's size, held from below, the thumb on
    the near side of the fruit, the fingers round its far side; the forearm comes up out of the leaves as one tapering piece
    of skin. THE HAND, THE WRIST AND THE FOREARM ARE DRAWN OVER THE LEAF COVER (in Adam's own light), so the whole hand is
    seen; a row of the cover's own dark leaves lies over the place where the arm comes out, above the caption band.
    NOT DECEIVED / 1 TIMOTHY 2:14 stands over his head while those words are heard and is gone before the hand moves.
    Camera: level; one slow push of three in a hundred that has arrived 3 frames before the bite; then it only breathes. */
const HERO = {see: 0.1, head: 0.25, windup: 0.62, go: 1.0, contact: 1.52, settled: 1.82, camArrive: 1.42};
const Shot17: React.FC<{t: number}> = ({t}) => {
  const tau = t - CUT[17], push = sm(0, HERO.camArrive, tau), drain = sm(W.anyway - 0.02, CUT[18] + 0.3, t), look = lightOf(0.3 + 0.25 * drain);
  const cam = frameExact(0, [A16[0], ADAM_EYE, A16[2]], lerp(2.16, 2.095, push) * (1 + 0.0015 * Math.sin(t * 1.7)), 780, -10, 0, 34, 560) as Cam3, pa = place(cam, A16) as Pl, un = pa.scale * AK, top = coverOf(pa, AK, A_LIFT), line = collarY(pa, AK);
  const eyesUp = sm(HERO.see, HERO.see + 0.14, tau) * (1 - sm(0.5, 0.64, tau)), headUp = sm(HERO.head, HERO.head + 0.3, tau) * (1 - sm(0.52, 0.98, tau));
  const wind = sm(HERO.windup, 0.94, tau) * (1 - sm(HERO.go - 0.04, HERO.go + 0.14, tau)), go = sm(HERO.go, HERO.contact, tau), bit = tau >= HERO.contact + 0.05, down = sm(HERO.contact + 0.1, HERO.settled + 0.12, tau), dim = 0.1 + 0.34 * drain;
  // THE HAND AND THE FRUIT (px; the same numbers the rig gets: pa is where the stage draws him)
  const k1 = pa.scale * FIT * AK, Lh = 62 * 1.15 * k1, ink = Math.max(5, Math.min(8.5, Lh * 0.058)), r = FRUIT_D * 0.5 * pa.ppm * 1.04;
  // the mouth (the rig's own face: 0.2 m under the eyes) and the two places of the fruit: held up beside his face, and at his mouth
  const mouth: Pt = [pa.x - 6 * un, pa.y + (BODY.eyes + 80) * un], hold: Pt = [pa.x - 0.41 * pa.ppm, line - 0.18 * pa.ppm], atMouth: Pt = [mouth[0] - 0.008 * pa.ppm, mouth[1] + 0.024 * pa.ppm];
  const road = bez2(hold, [lerp(hold[0], atMouth[0], 0.45), Math.max(hold[1], atMouth[1]) + 0.05 * pa.ppm], atMouth, go);
  const fr: Pt = [road[0] - 3 * wind - 0.016 * pa.ppm * down + Math.sin(t * 1.4) * 1.6 * (1 - go), road[1] + 0.016 * pa.ppm * wind + 0.062 * pa.ppm * down + Math.sin(t * 1.9 + 1) * 2 * (1 - go)];
  const ang = lerp(-40, -58, go) + 4 * down, opts: HandOpts = {roll: H_HERO.roll, gripD: 2 * r * 1.0, curl: [1, 2, 3, 5]};
  const hw = {ang, side: H_HERO.side, kind: H_HERO.kind, t, L: Lh, opts, held: true, seed: 3};
  // the forearm comes up from his own right side (the picture's left), steeper as the hand comes in
  const Wr = wristFor(fr, hw), fa = (lerp(118, 132, go) - 3 * down) * D2R, E: Pt = [Wr[0] + Math.cos(fa) * 1.5 * Lh, Wr[1] + Math.sin(fa) * 1.5 * Lh], S: Pt = [E[0] + 0.1 * Lh, E[1] + 1.2 * Lh];
  const hd = fleshHand({...hw, x: Wr[0], y: Wr[1], ink, wristW: 0.165 * Lh, uid: 'b17h', who: 'adam'});
  const ROW_Y = 1166, CLIP_Y = ROW_Y + 44;
  const people: SinP3[] = [
    {id: 'adam', pos: A16, height: ADAM_H, dim, draw: (p) => (
      <AdamL state="bare" {...p} t={t + 1.7} seed={3} turn={lerp(lerp(-0.3, 0.15, headUp), -0.03, go)} pitch={lerp(lerp(0.2, -0.2, headUp), 0.24, go) - 0.05 * down} tilt={lerp(-2, 1.5, headUp) * (1 - go)} headOffset={[0, -3 * sm(HERO.windup, 1.0, tau) * (1 - go) + 3 * go]}
        {...rig({aim: [lerp(lerp(-0.82, 0.72, eyesUp), -0.16, go), lerp(lerp(0.5, -0.85, eyesUp), 0.6, go) - 0.25 * down], acting: [[CUT[17] - 2 + 1.7, 'solemn', 0.85], [W.anyway + 0.12 + 1.7, 'sad', 0.5]]})} />
    )},
  ];
  const rx = pa.x + 0.36 * pa.ppm, ry = line + 70;
  return (
    <SinStage t={t} cam={cam} look={look} seed="sB17" close people={people} clear={[[2.5, -6, 9]]} fruit={false}
      ground={<Beams id="r17" x={rx} y={ry} ang={25} w={780} n={5} k={0.8 * (1 - 0.72 * drain)} t={t} blur={22} tint="#FBC748" paint={0.45} />}
      over={<>
        <LeafCover id="lc17" top={top} look={look} t={t} leaf={0.2 * pa.ppm} rise={30 * pa.scale} calm={[1190, 1400]} seed={7} lit={0.75 * (1 - drain)} lift={0.7 * (1 - drain)} />
        <defs><clipPath id="b17clip" clipPathUnits="userSpaceOnUse"><rect x={-200} y={-200} width={1500} height={CLIP_Y + 200} /></clipPath></defs>
        <LitOver t={t} cam={cam} look={look} pos={A16} height={ADAM_H} dim={dim}>
          <g clipPath="url(#b17clip)"><Arm id="b17a" S={S} E={E} W={Wr} ws={0.27 * Lh} we={0.215 * Lh} ww={0.165 * Lh} ink={ink} who="adam" lit={0.6 * (1 - drain)} hand={ang} line={0.8} /></g>
          {hd.back}
          <Fruit x={fr[0]} y={fr[1]} r={r} rot={lerp(-24, -40, go)} bitten={bit} biteAt={-35} lit={0.85 * (1 - 0.7 * drain)} litFrom={-38} id="f17" />
          {hd.front}
        </LitOver>
        <LeafRow x0={-40} x1={800} y={ROW_Y} leaf={112} look={look} t={t} seed={7} lift={0.7 * (1 - drain)} />
        <Rays id="r17o" x={rx - 300} y={1900} ang={25} w={700} n={4} k={0.22 * (1 - drain)} t={t} look={look} clip={[-60, line + 40, 1140, 1980]} blur={30} />
      </>}>
      <Label text="NOT DECEIVED" at={W.not - 0.01} until={W.and - 0.08} x={540} y={292} t={t} g="card17" />
      <Label text="1 TIMOTHY 2:14" at={W.not - 0.01} until={W.and - 0.08} x={540} y={364} size={46} t={t} g="card17" />
    </SinStage>
  );
};

/* ============================================================================================================ SHOT 18: their eyes opened */
/** BOTH FACES, and the glow goes out of the garden round them: the look of the garden runs from the last gold to the grey, the
    rays thin away to nothing. Their skin keeps its hue; only the light on it sinks. On "opened" both pairs of eyes widen;
    Adam's head draws back and down between his shoulders; Eve's eyes drop and her head turns from him. Camera: a slow drift. */
const Shot18: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[18]) / (CUT[19] - CUT[18])), kd = drift(u), drain = sm(CUT[18] - 0.5, W.opened + 0.3, t), look = lightOf(0.55 + 0.45 * drain);
  const cam = frameExact(0, [1.65, 1.5, 1.55], 3.72, 846, lerp(-6, -4, kd), 0, 30, 548) as Cam3, {pe, pa, top} = pair16(cam, 0);
  const open = sm(W.opened - 0.06, W.opened + 0.14, t), sink = sm(W.opened + 0.05, W.opened + 0.6, t);
  const people: SinP3[] = [
    {id: 'eve', pos: EVE_AT_TREE, height: EVE_H, dim: 0.36 + 0.1 * drain, draw: (p) => <EveL state="bare" {...p} t={t} seed={12} turn={lerp(0.2, -0.16, sink)} pitch={lerp(-0.02, 0.2, sink)} tilt={lerp(2, -2.5, sink)} headOffset={[-3 * sink, 5 * sink]} hands={{l: [-98, -214], r: [98, -214]}}
      {...rig({aim: [lerp(0.8, -0.2, sink), lerp(0.2, 0.75, sink)], acting: [[CUT[18] - 2, 'concern', 0.5], [W.opened, 'wonder', 0.9]]})} />},
    {id: 'adam', pos: A16, height: ADAM_H, dim: 0.36 + 0.1 * drain, draw: (p) => <AdamL state="bare" {...p} t={t + 1.7} seed={3} turn={lerp(-0.08, 0.1, sink)} pitch={lerp(0.2, 0.06, open) + 0.16 * sink} tilt={-1.5 * sink} headOffset={[2 * sink, 7 * sink - 3 * open * (1 - sink)]}
      {...rig({aim: [lerp(-0.5, 0.1, open), lerp(0.6, 0.1, open) + 0.6 * sink], acting: [[CUT[18] - 2 + 1.7, 'sad', 0.5], [W.opened + 1.7, 'wonder', 0.85]]})} />},
  ];
  const rx = pa.x + 110, ry = Math.max(top(pa.x), top(pe.x)) + 60;
  return (
    <SinStage t={t} cam={cam} look={look} seed="sB18" close people={people} clear={[[2.5, -6, 9]]} fruit={false}
      ground={<Beams id="r18" x={rx + 160 * drain} y={ry} ang={25} w={620} n={5} k={0.42 * (1 - drain)} t={t} blur={20} tint={hexMix('#FBC748', '#E9E2C4', drain)} paint={0.42} />}
      over={<LeafCover id="lc18" top={top} look={look} t={t} leaf={0.2 * pe.ppm} rise={28 * pe.scale} calm={[1150, 1400]} seed={5} lit={0.5 * (1 - drain)} lift={0.4 * (1 - drain)} />} />
  );
};

/* ============================================================================================================ SHOT 19: they saw themselves */
/** the second half of shot 19 (Adam alone) starts inside "themselves" */
const CUT19B = W.themselvesEnd - 0.2;
/** ONE OF THE TWO, ALONE IN THE FRAME FOR THE FIRST TIME, in the grey light, from the collarbone up in the leaves of the
    tree (the same cover as shot 18). The eyes go down to the body; then one arm comes across it: its hand comes up out of
    the leaves and is laid on the far shoulder, beside the neck, and the head turns away from the other and down toward that
    hand. The rig's head is large and its neck short: a hand laid ON the shoulder would lie under the leaf line, and one laid
    higher lay on the jaw. So the hand is drawn OVER the cover (in the person's own light), on the leaves at the shoulder,
    clear of the face: each hand lies level on the far shoulder, half in the leaves, the forearm crossing the chest under
    them; a row of the cover's own leaves lies over the place where it comes out. Nothing below the collarbone
    is in the picture. `who` picks the person. */
const Solo19: React.FC<{t: number; who: Who; from: number; cover: number; turnAt: number; seed: string}> = ({t, who, from, cover, turnAt, seed}) => {
  const eve = who === 'eve', hk = eve ? EK : AK, pos = eve ? EVE_AT_TREE : A16, sgn = eve ? -1 : 1, H = eve ? H_SHOULDER_E : H_SHOULDER_A;
  const u = c01((t - from) / 2.0), cam = frameExact(0, [pos[0], eve ? EVE_EYE : ADAM_EYE, pos[2]], lerp(eve ? 2.42 : 2.62, eve ? 2.34 : 2.54, drift(u)), eve ? 730 : 790, 0, 0, 34, eve ? 520 : 486) as Cam3;
  const p0 = place(cam, pos) as Pl, un = p0.scale * hk, top = coverOf(p0, hk, eve ? 0 : A_LIFT), line = collarY(p0, hk) - (eve ? 0 : A_LIFT * un), dim = 0.46;
  const lookDown = sm(W.themselves - 0.3, W.themselves - 0.1, t), headDown = sm(W.themselves - 0.22, W.themselves + 0.2, t), arm = sm(cover, cover + 0.4, t), away = sm(turnAt, turnAt + 0.5, t);
  // THE HAND (px): it comes to rest ON the far shoulder, at the leaf line, the fingers lying level along it (higher, it
  // read as a hand at the cheek or a hand in the air); the forearm crosses the chest under the leaves
  const k1 = p0.scale * FIT * hk, Lh = (eve ? 62 * 1.2 : 62 * 1.15) * k1, ink = Math.max(4.6, Math.min(8, Lh * 0.058)), ang = 90 - sgn * (82 - 4 * away) * lerp(1.25, 1, arm), dir: Pt = [Math.cos(ang * D2R), Math.sin(ang * D2R)];
  const restAt = rigToPx(p0, [sgn * (eve ? 122 : 118), eve ? -457 : -453], hk), from0: Pt = [restAt[0] - sgn * 0.5 * Lh, restAt[1] + 1.3 * Lh], knuck = bez2(from0, [restAt[0] - sgn * 0.55 * Lh, restAt[1] + 0.25 * Lh], [restAt[0], restAt[1] + 3 * Math.sin(t * 1.6)], arm);
  const opts: HandOpts = {roll: H.roll + 8 * (1 - arm), slender: eve}, hw = {ang, side: H.side, kind: H.kind, t, L: Lh, opts, held: false, seed: eve ? 12 : 3};
  // a relaxed hand has no grip to place it by: its knuckles lie on the shoulder, the wrist 0.45 of a hand back along it
  const Wr: Pt = [knuck[0] - dir[0] * 0.45 * Lh, knuck[1] - dir[1] * 0.45 * Lh], fa = (90 + sgn * 55) * D2R, E: Pt = [Wr[0] + Math.cos(fa) * 1.5 * Lh, Wr[1] + Math.sin(fa) * 1.5 * Lh], S: Pt = [E[0] - sgn * 0.6 * Lh, E[1] + 0.9 * Lh];
  const hd = fleshHand({...hw, x: Wr[0], y: Wr[1], ink, wristW: (eve ? 0.158 : 0.165) * Lh, uid: `b19${who}`, who});
  const leaf = 0.2 * p0.ppm, ROW_Y = line - 8, CLIP_Y = ROW_Y + 0.72 * leaf * 0.36 + 8;
  const people: SinP3[] = [{id: who, pos, height: eve ? EVE_H : ADAM_H, dim, draw: (p) => {
    const props = {...p, t: eve ? t : t + 1.7, seed: eve ? 12 : 3, turn: lerp(sgn * -0.18, sgn * -0.02, lookDown) + sgn * 0.34 * away, pitch: lerp(0.02, 0.34, headDown) + 0.08 * away, tilt: sgn * (2 + 4 * away), headOffset: [sgn * 4 * away, 6 * headDown + 4 * away] as [number, number], eyesClosed: 0.35 * away,
      ...rig({aim: [lerp(sgn * -0.85, 0, lookDown) + sgn * 0.5 * away, lerp(0.05, 0.9, lookDown)], acting: [[from - 2 + (eve ? 0 : 1.7), 'wonder', 0.75], [W.themselves - 0.05 + (eve ? 0 : 1.7), 'ashamed', 0.85]]})};
    return eve ? <EveL state="bare" {...props} hands={{l: [-98, -214], r: [98, -214]}} /> : <AdamL state="bare" {...props} />;
  }}];
  return (
    <SinStage t={t} cam={cam} look={GREY} seed={seed} close people={people} clear={[[2.5, -6, 9]]} fruit={false}
      over={<>
        <LeafCover id={`lc19${who}`} top={top} look={GREY} t={t} leaf={leaf} rise={28 * p0.scale} calm={[1190, 1400]} seed={eve ? 6 : 9} lit={0} lift={0} />
        {arm > 0.01 && <>
          <defs><clipPath id={`b19c${who}`} clipPathUnits="userSpaceOnUse"><rect x={-200} y={-200} width={1500} height={CLIP_Y + 200} /></clipPath></defs>
          <LitOver t={t} cam={cam} look={GREY} pos={pos} height={eve ? EVE_H : ADAM_H} dim={dim}>
            <g clipPath={`url(#b19c${who})`}><Arm id={`b19a${who}`} S={S} E={E} W={Wr} ws={0.26 * Lh} we={0.21 * Lh} ww={(eve ? 0.158 : 0.165) * Lh} ink={ink} who={who} lit={0.25} hand={ang} line={eve ? 1 : 0.8} />{hd.back}{hd.front}</g>
          </LitOver>
        </>}
        {/* there from the first frame: the hand comes up behind these leaves */}
        <LeafRow x0={restAt[0] - 330} x1={restAt[0] + 330} y={ROW_Y} leaf={0.72 * leaf} look={GREY} t={t} seed={eve ? 3 : 8} front />
      </>} />
  );
};
/** "BUT WHAT THEY SAW WAS THEMSELVES, NAKED". Eve, then (inside "themselves") Adam: each looks at the other for a moment, then
    down at the body, then covers it and turns away. The two are never again in one frame without something between them. */
const Shot19: React.FC<{t: number}> = ({t}) => (t < CUT19B
  ? <Solo19 key="e" t={t} who="eve" from={CUT[19]} cover={W.themselves - 0.12} turnAt={W.themselves - 0.02} seed="sB19e" />
  : <Solo19 key="a" t={t} who="adam" from={CUT19B} cover={W.naked - 0.3} turnAt={W.naked - 0.12} seed="sB19a" />);

/* ============================================================================================================ the hiding place (shots 20 to 23, 25) */
/** how far a crouching body is let down behind the bush (the feet go under the ground; the 2D bush hides everything below the collarbone) */
const SINK = -0.45;
/** the hiding place of builder D's shots 34 to 37 (Genesis 3:8, "among the trees of the garden"): the fig bush between two
    trunks. The two crouch 0.95 m apart here (0.15 m nearer each other than in D's shots, so both shadows stay in one frame). */
const HIDE_X = -7, BUSH_Z = -0.15, A_HIDE: V3 = [-7.45, SINK, -0.7], E_HIDE: V3 = [-6.5, SINK, -1.0], HIDE_MID: V3 = [-6.975, ADAM_EYE + SINK, -0.85];
const KEYG = GREY.preset.keyDir as V3, KFL = Math.hypot(KEYG[0], KEYG[2]) || 1;
/** which way a shadow falls in the grey garden (the rays stand low BEHIND the two): toward the lens */
const SH_DIR: Pt = [-KEYG[0] / KFL, -KEYG[2] / KFL], SH_AXIS = Math.atan2(SH_DIR[0], SH_DIR[1]) / D2R;
/** the fig bush in front of the two for one camera: a bush, not a hedge (an uneven top, both ends rounding down to the ground) */
const bushOf = (cam: Cam3, A: V3, E: V3) => {
  const pa = place(cam, A) as Pl, pe = place(cam, E) as Pl, ca = collarY(pa, AK), ce = collarY(pe, EK);
  const bl = place(cam, [HIDE_X - 1.72, 0, BUSH_Z]), br = place(cam, [HIDE_X + 1.72, 0, BUSH_Z]), bm = place(cam, [HIDE_X, 0, BUSH_Z + 0.12]), x0 = Math.min(bl.x, br.x), x1 = Math.max(bl.x, br.x), flip = pa.x > pe.x;
  const top = (x: number) => { const w = flip ? 1 - sm(pe.x + 60, pa.x - 60, x) : sm(pa.x + 60, pe.x - 60, x), base = lerp(ca, ce, w) - 16 + 4 * Math.sin(x * 0.023 + 1) + 3 * Math.sin(x * 0.011 + 2), e = c01(1 - Math.min(x - x0, x1 - x) / (0.3 * bm.ppm)); return base + (bm.y - 40 - base) * (1 - Math.sqrt(1 - e * e)); };
  return {pa, pe, ca, ce, top, x0, x1, foot: bm.y, leaf: 0.2 * bm.ppm, cutY: Math.max(ca, ce) + 0.55 * bm.ppm};
};

/* ============================================================================================================ SHOT 20: they ran for leaves */
/** HANDS TEAR FIG LEAVES, and the face they belong to is in the same frame: Eve has reached the fig bush (the leaf here is
    lobed, as big as a hand: not the one tree's oval leaf). Her right hand closes on the stalk of a broad leaf of a fig
    branch that stands up out of the bush; on "ran" she pulls: the branch bends after her hand; on "leaves" the stalk tears,
    the branch whips back and its other leaves shake; the hand carries the leaf down against herself, behind the bush.
    Her eyes never leave the leaf. Grey light. Camera: a small settle as she arrives. */
const Shot20: React.FC<{t: number}> = ({t}) => {
  const tau = t - CUT[20], arrive = 1 - sm(-0.25, 0.5, tau), E20: V3 = [E_HIDE[0] + 0.1 + 0.16 * arrive, -0.02 - 0.03 * Math.sin(Math.PI * c01(tau / 0.5)), -0.6];
  const cam = frameExact(0, [E_HIDE[0] + 0.1, EVE_EYE, -0.6], lerp(2.78, 2.68, drift(c01(tau / 1.7))), 640, 0, 0, 34, 668) as Cam3, pe = place(cam, E20) as Pl, line = collarY(pe, EK), s = pe.ppm;
  const T_GRIP = W.ran - CUT[20] - 0.04, T_SNAP = W.leaves - CUT[20] + 0.02, reach = sm(-0.2, T_GRIP, tau), pull = sm(T_GRIP + 0.05, T_SNAP, tau), free = tau >= T_SNAP, g = tau - T_SNAP, carry = free ? sm(0, 0.55, g) : 0;
  // the fig branch: from the bush up beside her; it bends after the hand and whips back when the stalk tears
  const bend = free ? 0.09 * s * spring(g, 17, 3.6) : 0.09 * s * pull * pull, B0: Pt = [208, line + 110], B2: Pt = [176 + bend * 1.7, line - 0.62 * s + bend * 0.5], B1: Pt = [150 + bend * 0.9, line - 0.24 * s];
  const BC: Pt = [2 * B1[0] - (B0[0] + B2[0]) / 2, 2 * B1[1] - (B0[1] + B2[1]) / 2], bAt = (q: number): Pt => bez2(B0, BC, B2, q), P = bAt(0.7), lsz = (0.2 * s) / 106, shake = free ? 16 * Math.exp(-g * 3) * Math.sin(g * 21) : 0;
  // the leaf she takes: on the branch until the stalk tears, then in her hand
  const pinch0: Pt = [P[0] + 0.03 * s, P[1] - 0.005 * s], gone: Pt = [P[0] + 0.09 * s + 0.2 * s * carry, P[1] + 0.06 * s + 0.36 * s * carry * carry + 0.1 * s * carry];
  const people: SinP3[] = [{id: 'eve', pos: E20, height: EVE_H, dim: 0.42, draw: (p) => {
    const k1 = p.scale * FIT * EK, Lh = 62 * k1 * 1.2, ink = Math.max(4.6, Math.min(8, Lh * 0.06)), ang = -140 + 10 * pull + (free ? 26 * carry : 0);
    const shut = sm(T_GRIP - 0.2, T_GRIP + 0.02, tau), c0 = [9.4, 12.6, 15.8, 19], curl = c0.map((c) => c * (1 - shut) + 2.5 * pull) as [number, number, number, number];
    const opts: HandOpts = {roll: H_TEAR.roll, slender: true, gripD: Lh * lerp(0.86, 0.5, shut), curl};
    const hw = {ang, side: H_TEAR.side, kind: H_TEAR.kind, t, L: Lh, opts, held: true};
    const from0: Pt = [pinch0[0] + 1.5 * Lh, pinch0[1] + 2.3 * Lh], tgt: Pt = free ? gone : bez2(from0, [pinch0[0] + 1.1 * Lh, pinch0[1] + 0.2 * Lh], pinch0, reach);
    const Wr = wristFor(tgt, hw), fa = (ang + 180 + 4) * D2R, E: Pt = [Wr[0] + Math.cos(fa) * 1.5 * Lh, Wr[1] + Math.sin(fa) * 1.5 * Lh], S: Pt = [E[0] + 0.25 * Lh, E[1] + 1.3 * Lh];
    const hd = fleshHand({...hw, x: Wr[0], y: Wr[1], ink, wristW: 0.158 * Lh, uid: 'b20h', who: 'eve'});
    const leafRot = free ? 38 + 30 * carry + 9 * Math.sin(g * 15) * Math.exp(-g * 2.4) : 34 - 16 * pull + Math.sin(t * 1.3) * 2 * (1 - pull), leafAt: Pt = free ? hd.anchor : [P[0], P[1]];
    const lk = sm(T_SNAP - 0.25, T_SNAP + 0.4, tau), bd = `M ${f1(B0[0])} ${f1(B0[1])} Q ${f1(BC[0])} ${f1(BC[1])} ${f1(B2[0])} ${f1(B2[1])}`;
    return (
      <g>
        <EveL state="leaves" {...p} t={t} seed={12} turn={lerp(-0.34, -0.2, lk)} pitch={lerp(-0.12, 0.3, lk)} tilt={lerp(-5, -2, lk) - 3 * arrive} headOffset={[-10 * arrive, 5 * lk]} hands={{l: [-98, -214], r: [98, -214]}}
          {...rig({aim: [lerp(-0.95, -0.55, lk), lerp(-0.35, 0.8, lk)], acting: [[CUT[20] - 2, 'worried', 0.7], [CUT[20] + T_SNAP + 0.1, 'ashamed', 0.6]]})} />
        {/* the fig branch and its leaves */}
        <path d={bd} fill="none" stroke={INK} strokeWidth={0.03 * s + 7} strokeLinecap="round" />
        <path d={bd} fill="none" stroke="#7E7A66" strokeWidth={0.03 * s} strokeLinecap="round" />
        <g style={{filter: 'saturate(0.5) brightness(0.95)'}}>
          {([[0.34, -74, 1.0, 1], [0.52, 62, 0.92, 2], [0.86, -52, 0.95, 2], [1.0, 6, 1.05, 3]] as number[][]).map(([q, rot, k, tone], i) => { const at0 = bAt(q); return <FigLeaf key={i} x={at0[0]} y={at0[1]} s={lsz * k} rot={rot + shake * (0.5 + 0.3 * i) + Math.sin(t * 1.4 + i * 2) * 2} tone={tone as 1 | 2 | 3} outline={4.2} flipX={i % 2 === 1} />; })}
        </g>
        <Arm id="b20a" S={S} E={E} W={Wr} ws={0.25 * Lh} we={0.2 * Lh} ww={0.158 * Lh} ink={ink} who="eve" lit={0.25} hand={ang} />
        {hd.back}
        <g style={{filter: 'saturate(0.5) brightness(0.95)'}}><FigLeaf x={leafAt[0]} y={leafAt[1]} s={lsz * 1.05} rot={leafRot} tone={3} outline={4.2} /></g>
        {hd.front}
      </g>
    );
  }}];
  const top = (x: number) => line - 4 + 5 * Math.sin(x * 0.017 + 1) + 4 * Math.sin(x * 0.041);
  return (
    <SinStage t={t} cam={cam} look={GREY} seed="sB20" close people={people}
      ground={<Rays id="r20" x={pe.x + 40} y={line + 200} ang={15} w={1.9 * s} n={4} k={0.72} t={t} look={GREY} color="#FFE9B0" blur={22} />}
      over={<Bush id="b20b" top={top} x0={-200} x1={1280} bottom={1990} leaf={0.2 * s} look={GREY} t={t} grey={1} seed={5} />} />
  );
};

/* ============================================================================================================ SHOTS 21 to 23: hidden */
/** the two behind the fig bush, facing the lens, backs to the low rays */
const hidden = (t: number, A: V3, E: V3, cutY: number, a: Record<string, unknown>, e: Record<string, unknown>, dim = 0.42): SinP3[] => [
  {id: 'adam', pos: A, height: ADAM_H, dim, draw: (p) => cutBelow('hca', cutY, <AdamL state="leaves" {...p} t={t + 1.7} seed={3} {...rig(a)} />)},
  {id: 'eve', pos: E, height: EVE_H, dim, draw: (p) => cutBelow('hce', cutY, <EveL state="leaves" {...p} t={t} seed={12} hands={{l: [-98, -214], r: [98, -214]}} {...rig(e)} />)},
];
/** "THE TWO WHO WERE NOT ASHAMED": they come in between the trunks, low behind the fig bush, and look back the way they came
    (toward the tree, the picture's right); on "ashamed" both heads go down and they sink a little lower. NOT ASHAMED /
    GENESIS 2:25 stands over them from "not" to the cut. The low rays are behind them. Camera: one slow sideways move. */
const Shot21: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[21]) / (CUT[22] - CUT[21])), kd = drift(u), cam = frameExact(0, [HIDE_X + 0.05, ADAM_EYE + SINK, -0.85], 4.0, 790, lerp(-7, -1, kd), 3, 34, 540) as Cam3;
  const come = 1 - sm(CUT[21] - 0.3, CUT[21] + 0.8, t), down = sm(W.ashamed - 0.08, W.ashamed + 0.5, t), step = Math.sin((t - CUT[21]) * 9) * come;
  const A: V3 = [A_HIDE[0] + 0.42 * come, SINK - 0.05 * down, A_HIDE[2]], E: V3 = [E_HIDE[0] + 0.5 * come, SINK - 0.05 * down, E_HIDE[2]];
  const b = bushOf(cam, [A[0], SINK, A[2]], [E[0], SINK, E[2]]), backA = sm(CUT[21] + 0.5, CUT[21] + 0.8, t) * (1 - sm(W.notA - 0.1, W.notA + 0.2, t));
  const people = hidden(t, A, E, b.cutY,
    {turn: lerp(lerp(-0.22, 0.3, backA), -0.04, down), pitch: lerp(0.08, 0.34, down), tilt: -2 + 2 * step, headOffset: [0, 3 * step + 5 * down], eyesClosed: 0.25 * down, aim: [lerp(lerp(-0.5, 0.9, backA), 0, down), lerp(-0.05, 0.75, down)], acting: [[CUT[21] - 2 + 1.7, 'worried', 0.7], [W.ashamed + 1.7, 'ashamed', 0.8]]},
    {turn: lerp(lerp(-0.3, -0.22, backA), 0.02, down), pitch: lerp(0.12, 0.36, down), tilt: 3 + 2 * step, headOffset: [0, -3 * step + 6 * down], eyesClosed: 0.35 * down, aim: [lerp(-0.75, 0, down), lerp(0, 0.75, down)], acting: [[CUT[21] - 2, 'worried', 0.6], [W.ashamed - 0.1, 'ashamed', 0.85]]});
  const mid = place(cam, [HIDE_X + 0.2, 0, -2.6]);
  return (
    <SinStage t={t} cam={cam} look={GREY} seed="sB21" people={people}
      ground={<>
        <PaleGround id="pg21" cam={cam} o={[HIDE_MID[0], 0, -0.4]} dir={SH_DIR} from={-0.4} to={10} half={2.3} light={0.14} />
        <Rays id="r21" x={mid.x} y={mid.y + 30} ang={15} w={2.6 * mid.ppm} n={4} k={0.34} len={1500} t={t} look={GREY} color="#FFE9B0" blur={20} />
        <BushShadow cam={cam} x0={HIDE_X - 1.75} x1={HIDE_X + 1.7} z={BUSH_Z} dir={SH_DIR} len={2.2} dark={0.2} />
      </>}
      over={<>
        <Bush id="b21" top={b.top} x0={b.x0} x1={b.x1} bottom={b.foot} leaf={b.leaf} look={GREY} t={t} grey={1} seed={4} />
        <TallGrass id="g21" top={(x: number) => 1668 + 16 * Math.sin(x * 0.012 + 1) + 9 * Math.sin(x * 0.031)} rise={64} blade={140} dense={1.05} look={GREY} t={t} seed={3} wind={2} />
      </>}>
      <Label text="NOT ASHAMED" at={W.notA - 0.01} until={CUT[22]} x={540} y={300} t={t} g="card21" />
      <Label text="GENESIS 2:25" at={W.notA - 0.01} until={CUT[22]} x={540} y={372} size={46} t={t} g="card21" />
    </SinStage>
  );
};
/** THE PLACE OF SHOTS 22 AND 23, for one camera: the two behind the fig bush, the pale ground before it, the light behind it.
    `gold` 1 = BEFORE (the gold morning: the two turned to the light, their backs to us, no long shadow); 0 = AFTER (grey: the
    two hidden, backs to the low rays, and `burst` 0..1 of the low rays breaking through: the two long hard shadows run out
    toward the lens as that light comes). Nothing else differs between the two: the same bush, trunks, ground. */
const HideWide: React.FC<{t: number; cam: Cam3; seed: string; gold: number; burst: number; sunk: number; clear?: [number, number, number][]; shLen?: number}> = ({t, cam, seed, gold, burst, sunk, clear, shLen = 4.9}) => {
  const before = gold > 0.5, look = before ? MORNING : GREY, A: V3 = [A_HIDE[0], SINK - 0.05 * sunk, A_HIDE[2]], E: V3 = [E_HIDE[0], SINK - 0.05 * sunk, E_HIDE[2]], b = bushOf(cam, A_HIDE, E_HIDE);
  const people: SinP3[] = before ? [
    {id: 'adam', pos: A_HIDE, height: ADAM_H, dim: 0.1, draw: (p) => cutBelow(`${seed}ca`, b.cutY, <AdamL state="bare" back {...p} t={t + 1.7} seed={3} turn={0.1} pitch={-0.12} tilt={1.5} />)},
    {id: 'eve', pos: E_HIDE, height: EVE_H, dim: 0.1, draw: (p) => cutBelow(`${seed}ce`, b.cutY, <EveL state="bare" back {...p} t={t} seed={12} turn={0.06} pitch={-0.12} tilt={-2} hands={{l: [-98, -214], r: [98, -214]}} />)},
  ] : hidden(t, A, E, b.cutY,
    {turn: -0.05, pitch: lerp(0.22, 0.38, sunk), tilt: -2, headOffset: [0, 4 * sunk], aim: [-0.1, 0.8], eyesClosed: 0.2 * sunk, acting: [[-1, 'ashamed', 0.75]]},
    {turn: 0.04, pitch: lerp(0.26, 0.4, sunk), tilt: 3, headOffset: [0, 5 * sunk], aim: [0.1, 0.8], eyesClosed: 0.3 * sunk, acting: [[-1, 'ashamed', 0.8]]}, 0.36 + 0.1 * burst);
  const mid = place(cam, [HIDE_X + 0.25, 0, -2.8]), o: V3 = [HIDE_MID[0], 0, -0.4], pour = lerp(0.42, 1, sm(0, 1, burst));
  return (
    <SinStage t={t} cam={cam} look={look} seed={seed} people={people} set={<Garden t={t} look={look} clear={clear} />}
      ground={before ? <>
        <PaleGround id={`${seed}pg`} cam={cam} o={o} dir={SH_DIR} from={-0.4} to={10} half={2.3} light={0.4} tone={['#D2C79A', '#DDD3A8']} />
        <LightPool id={`${seed}lp`} x={mid.x + 30} y={mid.y + 0.1 * mid.ppm} rx={2.4 * mid.ppm} ry={0.5 * mid.ppm} k={0.8} />
        <Beams id={`${seed}bm`} x={mid.x + 40} y={mid.y + 20} ang={24} w={3.3 * mid.ppm} n={5} k={0.95} t={t} blur={16} tint="#FFD45C" paint={0.5} />
        <BushShadow cam={cam} x0={HIDE_X - 1.7} x1={HIDE_X + 1.7} z={BUSH_Z} dir={SH_DIR} len={0.55} dark={0.16} />
      </> : <>
        <PaleGround id={`${seed}pg`} cam={cam} o={o} dir={SH_DIR} from={-0.4} to={10} half={2.3} light={0.12 + 0.3 * burst} />
        <Rays id={`${seed}r`} x={mid.x + 20} y={mid.y + 40} ang={16} w={3.6 * mid.ppm} n={5} k={0.25 + 0.75 * burst} len={1500} t={t} look={GREY} color="#FFE9B0" blur={18} />
        <Rays id={`${seed}q`} x={mid.x + 90} y={mid.y + 30} ang={16} w={2.4 * mid.ppm} n={3} k={0.1 + 0.6 * burst} len={1500} t={t + 3} look={GREY} color="#FFE9B0" blur={30} />
        <BushShadow cam={cam} x0={HIDE_X - 1.75} x1={HIDE_X + 1.7} z={BUSH_Z} dir={SH_DIR} len={lerp(0.9, 2.3, pour)} dark={0.14 + 0.24 * burst} />
        <GroundShadow id={`${seed}sa`} cam={cam} at={[A[0], 0, A[2]]} dir={SH_DIR} len={shLen * pour} h={ADAM_H} dark={0.16 + 0.44 * burst} wide={1.5} from={0.3} />
        <GroundShadow id={`${seed}se`} cam={cam} at={[E[0], 0, E[2]]} dir={SH_DIR} len={(shLen + 0.1) * pour} h={EVE_H} dark={0.16 + 0.44 * burst} wide={1.85} from={0.32} />
      </>}
      over={<Bush id={`${seed}b`} top={b.top} x0={b.x0} x1={b.x1} bottom={b.foot} leaf={b.leaf} look={look} t={t} grey={before ? 0 : 1} seed={4} />} />
  );
};
/** "NOW HID FROM THE ONE WHO MADE THEM": the same place, wide, from a little above, the lens on the shadows' own line. On "hid"
    the low rays break through between the trunks behind the two, and two long hard shadows run out in front of them down
    the pale ground, toward us, each ending in a plain head and shoulders above the caption band. They look into them. Locked,
    apart from a breath of a push. */
const CAM22 = (k: number) => frameExact(0, HIDE_MID, 7.2 - 0.12 * k, 420, SH_AXIS, 15, 42, 540) as Cam3;
const Shot22: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[22]) / (CUT[23] - CUT[22])), burst = sm(W.now + 0.12, W.hid + 0.22, t), sunk = sm(W.oneWho - 0.1, W.made + 0.2, t);
  return <HideWide t={t} cam={CAM22(drift(u))} seed="sB22" gold={0} burst={burst} sunk={sunk} />;
};
/** BEFORE / AFTER: the same spot twice, side by side, seen by one long lens from the same place (so both of the after's
    shadows stand inside its half). Left, the gold morning: the two turned to the light. Right, the grey garden: the two
    hidden, their backs to the low rays, their shadows before them. The same bush, the same trunks, the same ground: nothing
    has been added. A thin frame runs round each half in turn on "changed"; on "Look closely" both hold. The camera of both
    halves creeps in together. */
const Shot23: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[23]) / (CUT[24] - CUT[23])), cam = frameExact(0, HIDE_MID, 7.7 - 0.16 * drift(u), 470, SH_AXIS, 15, 25, 540) as Cam3, clear: [number, number, number][] = [[-7.6, 6, 4.6], [-8.1, 12, 4.6], [-8.4, 17, 4]];
  // PHONE: a tall iPhone cuts about 50 px off each side. Each half's picture is moved toward the middle (`dx`) so that the
  // two outer heads stand 60 px or more inside the frame, and the thin frames run from x 58 to 522 and from 558 to 1022.
  const half = (left: number, dx: number, el: React.ReactNode) => <div style={{position: 'absolute', left, top: 0, width: 540, height: 1920, overflow: 'hidden'}}><div style={{position: 'absolute', left: -270 + dx, top: 0, width: 1080, height: 1920}}>{el}</div></div>;
  const fr = (x: number, from: number) => { const k = sm(from, from + 0.42, t), L = 2 * (464 + 1010); return k <= 0.01 ? null : <rect x={x} y={236} width={464} height={1010} rx={10} fill="none" stroke="#F6F1DE" strokeWidth={6} strokeDasharray={`${f1(L * k)} ${L}`} opacity={0.92} />; };
  return (
    <AbsoluteFill style={{background: '#0F140F'}}>
      {half(0, 13, <HideWide t={t} cam={cam} seed="sB23b" gold={1} burst={0} sunk={0} clear={clear} />)}
      {half(540, -31, <HideWide t={t} cam={cam} seed="sB23a" gold={0} burst={1} sunk={1} clear={clear} shLen={4.4} />)}
      <AbsoluteFill><svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <rect x={534} y={0} width={12} height={1920} fill={INK} />
        {fr(58, W.changed - 0.05)}{fr(558, W.changed + 0.38)}
      </svg></AbsoluteFill>
      <Label text="BEFORE" at={CUT[23]} until={CUT[24]} x={290} y={306} t={t} g="ba23" />
      <Label text="AFTER" at={CUT[23]} until={CUT[24]} x={790} y={306} t={t} g="ba23" />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ SHOT 24: the bite made nothing */
/** THE BITTEN FRUIT, lying in the grass where it fell, very close, in the grey light: the clean round bite, the pale flesh.
    Nothing comes out of it: no smoke, no creature, no stain. A fly comes in on "didn't", is down on it on "create", walks a
    step, and leaves before the cut. Nothing else is in the picture. The lens creeps closer ("Look closely"). */
const FALLEN: V3 = [1.9, 0, 2.3];
/** the far grass behind it: the dark of the garden's own tall grass in this light */
const FAR24: GardenLook = {...GREY, blade: ['#343733', '#3A3D39', '#41453F']};
/** the ground of shot 24: the grey garden's ground a hair cooler, so that in this close view it is grey and not olive */
const GROUND24: GardenLook = {...GREY, grass: '#A0A4A4', path: '#B4B6B6'};
const Shot24: React.FC<{t: number}> = ({t}) => {
  const u = c01((t - CUT[24]) / (CUT[25] - CUT[24])), cam = frameExact(0, [FALLEN[0], 0.085, FALLEN[2]], lerp(0.8, 0.72, drift(u)), 800, 4, 9, 30, 540) as Cam3;
  const pf = place(cam, [FALLEN[0], 0.075, FALLEN[2]]), pg = place(cam, FALLEN), r = FRUIT_D * 0.5 * pf.ppm;
  // the fly: in from the upper right, down on the dark skin beside the bite, a step along it, and away to the upper left
  const tIn = W.didnt2 - 0.08, tOn = W.create, tOff = W.create + 0.46, tOut = Math.max(tOff + 0.3, CUT[25] - 0.02);
  const landAt: Pt = [pf.x - 0.42 * r, pf.y - 0.88 * r], walk = sm(tOn + 0.1, tOff - 0.08, t), on: Pt = [landAt[0] - 0.3 * r * walk, landAt[1] + 0.13 * r * walk * walk];
  const kin = sm(tIn, tOn, t), kout = c01((t - tOff) / (tOut - tOff)), flying = t < tOn ? 1 : t < tOff ? 0 : 1;
  const fly: Pt = t < tOn ? bez2([1180, 250], [760 + 60 * Math.sin(t * 9), landAt[1] - 330], landAt, kin) : t < tOff ? on : bez2(on, [on[0] - 60 + 50 * Math.sin(t * 11), on[1] - 420], [-120, 330], kout * kout * 0.6 + kout * 0.4);
  const flyRot = t < tOn ? lerp(150, 195, kin) : t < tOff ? 196 + 6 * Math.sin(t * 7) * (1 - walk) : lerp(200, 230, kout);
  const people: SinP3[] = [{id: 'fruit', pos: [FALLEN[0], 0.075, FALLEN[2]], raw: true, draw: () => (
    <g>
      <Tufts cam={cam} look={FAR24} t={t} seed={5} n={150} x={[FALLEN[0] - 1.5, FALLEN[0] + 1.5]} z={[FALLEN[2] - 3.4, FALLEN[2] - 1.5]} h={0.34} />
      <Tufts cam={cam} look={GREY} t={t} seed={3} n={46} x={[FALLEN[0] - 0.55, FALLEN[0] + 0.55]} z={[FALLEN[2] - 0.75, FALLEN[2] - 0.12]} h={0.085} />
      <ellipse cx={pg.x + 0.1 * r} cy={pg.y + 0.02 * r} rx={1.18 * r} ry={0.2 * r} fill="#0E120C" opacity={0.34} />
      <Fruit x={pf.x} y={pf.y} r={r} rot={-66} bitten biteAt={28} lit={0.22} litFrom={30} id="f24" />
      <Tufts cam={cam} look={GREY} t={t} seed={8} n={30} x={[FALLEN[0] - 0.55, FALLEN[0] + 0.55]} z={[FALLEN[2] + 0.06, FALLEN[2] + 0.34]} h={0.06} skip={(x) => Math.abs(x - FALLEN[0]) < 0.085} />
      {t > tIn && t < tOut && <Fly x={fly[0]} y={fly[1]} s={46} rot={flyRot} flying={flying} f={t * 70} />}
    </g>
  )}];
  return <SinStage t={t} cam={cam} look={GROUND24} seed="sB24" close people={people} clear={[[FALLEN[0], FALLEN[2], 0.7]]} fruit={false} />;
};

/* ============================================================================================================ SHOT 25: something left */
/** THE ONE SPECTACLE (docs/sin/hero.md; recipe `transformation`, no edge light, no flash, no shake; holy). The plan: */
export const SPECTACLE_B: SpectaclePlan = {kind: 'transformation', at: W.left - 0.04, turn: 1.2, hold: 0.8, flash: 0, shake: 0, holy: true,
  why: 'the script says "Something left": the gold light leaves the two and the grass round them, and nothing new arrives', layers: ['the travelling front (soft edge)', 'the rays lifting off their backs']};
const T25 = spectacleTimes(SPECTACLE_B);
/** the frame of the spectacle, from the side of the LIGHT, behind the two (LOCKED: both pictures of the turn use it) */
const CAM25 = frameExact(0, HIDE_MID, 4.2, 620, 180, 8, 34, 540) as Cam3;
/** ONE PICTURE OF THE SPECTACLE: the two from behind, between the two trunks, leaves standing to their collar lines, the grass
    of the garden before us. Both pictures are the grey garden. `gold` 1: the last rays still lie on it: broad soft shafts
    that come over our shoulder (this lens stands on the side of the light, so they lean the other way here) and stand on
    the leaves and the grass round the two, and the pool of their light on the grass; `lift` 0..1: those rays lifting off,
    back up the way they came. `gold` 0: the same garden without them. The shafts are laid UNDER the two and, a second time,
    over the leaves and the grass only: no paint of light ever lies on skin. */
const Scene25: React.FC<{t: number; gold: number; lift: number; seed: string}> = ({t, gold, lift, seed}) => {
  const on = gold > 0.5, look = on ? lightOf(0.84) : GREY, pa = place(CAM25, A_HIDE) as Pl, pe = place(CAM25, E_HIDE) as Pl, ca = collarY(pa, AK), ce = collarY(pe, EK), g = gold * (1 - lift);
  const sag = sm(T25.turn0 + 0.5, T25.peak + 0.3, t), nearL = place(CAM25, [HIDE_X - 1.7, 0, -1.9]), nearR = place(CAM25, [HIDE_X + 1.7, 0, -1.9]), x0 = Math.min(nearL.x, nearR.x) - 40, x1 = Math.max(nearL.x, nearR.x) + 40, foot = nearL.y + 20;
  const top = (x: number) => { const w = sm(pe.x + 70, pa.x - 70, x), base = lerp(ce, ca, w) - 8 + 4 * Math.sin(x * 0.02 + 1) + 3 * Math.sin(x * 0.011 + 2), e = c01(1 - Math.min(x - x0, x1 - x) / 150); return base + (foot - 50 - base) * (1 - Math.sqrt(1 - e * e)); };
  const people: SinP3[] = [
    {id: 'adam', pos: A_HIDE, height: ADAM_H, dim: on ? 0.1 + 0.3 * lift : 0.46, draw: (p) => cutBelow(`${seed}ca`, ca + 200, <AdamL state="leaves" back {...p} t={t + 1.7} seed={3} turn={0.06} pitch={0.1 + 0.2 * sag} tilt={1.5} headOffset={[0, 6 * sag]} />)},
    {id: 'eve', pos: E_HIDE, height: EVE_H, dim: on ? 0.1 + 0.3 * lift : 0.46, draw: (p) => cutBelow(`${seed}ce`, ce + 200, <EveL state="leaves" back {...p} t={t} seed={12} turn={-0.05} pitch={0.12 + 0.16 * sag} tilt={-2.5 - 1.5 * sag} headOffset={[-3 * sag, 5 * sag]} hands={{l: [-98, -214], r: [98, -214]}} />)},
  ];
  // the shafts: each of the two stands whole inside one of them; they stand on the grass before us and lift back up their own line
  const ANG = -11, up = 760 * lift, sy = foot + 250 - up * Math.cos(ANG * D2R), sx = up * Math.sin(ANG * D2R), fx = (x: number) => x + sx + (foot + 250 - ca) * Math.tan(-ANG * D2R);
  // TWO broad rays, one on each of the two, the grey garden between them (so they read as rays, not as a haze), and the edge of a third at each side
  const items = [{x: fx(pa.x) + 6, hw: 158}, {x: fx(pe.x) - 6, hw: 172}, {x: fx(1075), hw: 84, o: 0.6}, {x: fx(-30), hw: 70, o: 0.5}];
  const shafts = (id: string, k: number, paint: number) => <Shafts id={id} y={sy} ang={ANG} items={items} k={k * (1 - lift) * gold} t={t} blur={17} paint={paint} tint="#FFBE3C" />;
  const below = `M -40 ${f1(top(-40))} ${Array.from({length: 39}, (_, i) => `L ${i * 30 - 30} ${f1(top(i * 30 - 30))}`).join(' ')} L 1120 1960 L -40 1960 Z`;
  return (
    // ONE stage seed for both pictures of the turn: the stage's slow drift is keyed by its seed, and with two seeds the grey
    // picture stood 10 px beside the gold one inside the travelling front (every leaf drawn twice). The sky keeps its own id.
    <SinStage t={t} cam={CAM25} look={look} seed="sB25" sky={<GardenSky look={look} id={`sky${seed}`} />} people={people}
      ground={on ? <>{shafts(`${seed}s0`, 0.95, 0.5)}</> : undefined}
      over={<>
        <Bush id={`${seed}b`} top={top} x0={x0} x1={x1} bottom={foot} leaf={0.2 * nearL.ppm} look={GREY} t={t} grey={1 - 0.5 * g} bright={1 + 0.12 * g} seed={4} />
        <TallGrass id={`${seed}g`} top={(x: number) => foot + 86 + 16 * Math.sin(x * 0.011 + 1) + 10 * Math.sin(x * 0.027)} rise={74} blade={150} dense={1.05} look={GREY} t={t} seed={5} glow={0.85 * g} wind={-3} />
        {on && <>
          <defs><clipPath id={`${seed}cb`} clipPathUnits="userSpaceOnUse"><path d={below} /></clipPath></defs>
          <g clipPath={`url(#${seed}cb)`}>
            {shafts(`${seed}s1`, 0.85, 0.36)}
            <LightPool id={`${seed}lq`} x={560 + sx} y={foot + 150 - up * 0.5} rx={600} ry={150} k={0.5 * g} />
          </g>
        </>}
      </>} />
  );
};
/** "SOMETHING LEFT." Locked. The camera stands on the side of the LIGHT and looks at two backs. In the quiet before the turn
    the last gold lies on them and on the grass. Then the rays lift off their backs, and one soft front travels down the
    picture, from the far trees to the grass at our feet: gold before it, grey behind it. The last gold reaches the bottom
    of the picture as the voice says "left". Held 0.8 s: the same garden, grey; nothing has come, something has gone. */
const Shot25: React.FC<{t: number}> = ({t}) => {
  const s = spectacleAt(T25, t), lift = sm(T25.turn0 - 0.05, T25.turn0 + 0.8, t);
  // The kit's `Transformation` lays its quiet beat (12 % of black) over the picture only BEFORE the turn and drops it on the
  // first frame of the turn: the whole picture jumped 12 % brighter in one frame (measured: 95.7 to 107.7 of 255). The same
  // quiet beat is carried on here through the turn, on the kit's own curve (`s.hush`, gone by the peak), so nothing flashes.
  return (
    <AbsoluteFill>
      <Transformation t={t} times={T25} dir="down" soft={250} edge={false} seed="sinB25"
        a={s.k < 0.9995 ? <Scene25 t={t} gold={1} lift={lift} seed="sB25a" /> : null}
        b={s.k > 0.0005 ? <Scene25 t={t} gold={0} lift={1} seed="sB25b" /> : null} />
      {s.k > 0.0005 && s.hush > 0.001 && <AbsoluteFill style={{background: '#000', opacity: 0.12 * s.hush}} />}
    </AbsoluteFill>
  );
};

/* ============================================================================================================ the export */
const SHOTS: React.FC<{t: number}>[] = [Shot13, Shot14, Shot15, Shot16, Shot17, Shot18, Shot19, Shot20, Shot21, Shot22, Shot23, Shot24, Shot25];
/** shots 13 to 25 on their own frames (`frame` = the frame of the whole video); nothing outside them */
export const SinShotsB: React.FC<{frame: number}> = ({frame}) => {
  if (frame < B_FRAMES[0] || frame >= B_FRAMES[1]) return null;
  const t = frame / FPS, n = [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25].filter((s) => frame >= shotFrames(s)[0]).length + 13, S = SHOTS[n - 13];
  return <AbsoluteFill><S key={n} t={t} /></AbsoluteFill>;
};
/** the seconds in which a card of these shots says the words of the voice (the assembler keeps the caption quiet there) */
export const B_QUIET: [number, number][] = [[W.not - 0.05, W.and - 0.01], [W.notA - 0.05, CUT[22]]];
/** the cuts inside these shots (the caption of a finished phrase is cleared at each) */
export const B_CUTS: number[] = [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26].map((n) => CUT[n]).concat([CUT19B]).sort((a, b) => a - b);

/* ============================================================================================================ a sheet of hands (a builder's aid, not part of the video) */
/** candidates for the hands of these shots, drawn large side by side (out/sin/B/hands). `page` picks the set. */
export const HandSheetB: React.FC<{page?: number}> = ({page = 0}) => {
  const cells: React.ReactNode[] = [], L = 170, r = 0.4 * L;
  const cell = (i: number, label: string, who: Who, h: HandDef, ang: number, fruit: boolean, o: {curl?: [number, number, number, number]; bitten?: boolean; d?: number; fore?: number} = {}) => {
    const cx = 190 + (i % 3) * 350, cy = 250 + Math.floor(i / 3) * 440, cc: Pt = [cx, cy];
    const hw = {ang, side: h.side, kind: h.kind, t: 1, L, opts: {roll: h.roll, slender: who === 'eve', curl: o.curl, gripD: fruit ? 2 * r * (o.d ?? 1) : undefined} as HandOpts, held: fruit, seed: who === 'adam' ? 3 : 12};
    const Wr = wristFor(cc, hw), ink = L * 0.06, hd = fleshHand({...hw, x: Wr[0], y: Wr[1], ink, wristW: 0.16 * L, uid: `hs${page}_${i}`, who});
    const fa = (ang + 180 + (o.fore ?? 0)) * D2R, E: Pt = [Wr[0] + Math.cos(fa) * 1.25 * L, Wr[1] + Math.sin(fa) * 1.25 * L], S: Pt = [E[0] + Math.cos(fa) * 0.6 * L, E[1] + Math.sin(fa) * 0.6 * L + 40];
    cells.push(<g key={i}><Arm id={`hsa${page}_${i}`} S={S} E={E} W={Wr} ws={0.24 * L} we={0.2 * L} ww={0.16 * L} ink={ink} who={who} hand={ang} />{hd.back}{fruit && <Fruit x={cx} y={cy} r={r} bitten={o.bitten} biteAt={-72} id={`hsf${page}_${i}`} />}{hd.front}
      <text x={cx - 165} y={cy + 215} fontSize={22} fontFamily="monospace" fill="#111">{label}</text></g>);
  };
  if (page === 0) {
    [76, 82, 88].forEach((roll, i) => cell(i, `HERO A r${roll} a-50`, 'adam', {...H_HERO, roll}, -50, true, {curl: [1, 2, 3, 5], bitten: i === 1, fore: -4}));
    [-90, -100, -112].forEach((roll, i) => cell(3 + i, `OFFER E r${roll} a-9`, 'eve', {...H_OFFER, roll}, -9, true, {curl: [0, 1, 3, 5]}));
    [-28, -34, -40].forEach((roll, i) => cell(6 + i, `TAKE E r${roll} a-152`, 'eve', {...H_TAKE, roll}, -152, true, {curl: [2, 2, 2, 2]}));
    [30, 40, 50].forEach((roll, i) => cell(9 + i, `A REACH r${roll} a-120`, 'adam', {...H_ADAM_REACH, roll}, -120, false, {curl: [4, 6, 8, 10], fore: 22, d: 1.3}));
  }
  if (page === 1) {
    [10, 20, 32].forEach((roll, i) => cell(i, `SH E relaxed r${roll} a-142`, 'eve', {...H_SHOULDER_E, roll}, -142, false, {fore: -20}));
    [10, 20, 32].forEach((roll, i) => cell(3 + i, `SH A relaxed r${roll} a-38`, 'adam', {...H_SHOULDER_A, roll}, -38, false, {fore: 20}));
    [40, 52, 70].forEach((roll, i) => cell(6 + i, `TEAR E pinch r${roll} a-132`, 'eve', {...H_TEAR, roll}, -132, false, {fore: 4}));
    cell(9, 'SH E relaxed r20', 'eve', {kind: 'relaxed', side: 1, roll: 20}, -142, false, {fore: -20});
    cell(10, 'SH E cup r20', 'eve', {kind: 'cup', side: 1, roll: 20}, -142, false, {fore: -20});
    cell(11, 'REACH E r44 a-140', 'eve', H_REACH, -140, false, {curl: [3, 5, 7, 9]});
  }
  return <AbsoluteFill style={{background: '#C9D2B8'}}><svg viewBox="0 0 1080 1920" width={1080} height={1920}>{cells}</svg></AbsoluteFill>;
};
