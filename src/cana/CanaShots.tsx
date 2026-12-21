/* THE SHOTS of "How much wine did Jesus make?" (cana).
   Plan: docs/cana/animatic.json (version 2), cards.md, colour_script.json. Each shot is one component taking the video
   clock `t` (seconds). People: the one switch (LampstandStyle + LampRig + lampLook). Light: ONE light plan per shot, every
   figure inside <Lit> (never `light` / `rim` / `formLight` by hand). Words: the words kit.
   Close shots draw the people flat over the 3D courtyard (so the faces, hands and the pour can be placed exactly); wide
   shots stand them on the 3D floor. The camera's idea: the AMOUNT. Small things first (a cup, a juglet, three jugs), then the
   jars grow in the frame shot by shot until they fill the picture and the count. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Over, Wrap} from '../joseph/JosephScenes';
import {SceneWrapper} from '../engine/SceneWrapper';
import {Char3, Stylized3DEnvironment, V3} from '../engine/Stylized3DEnvironment';
import {PAINTED_PRESETS, PaintedPreset, PaintedSky, PaintedWorld, paintedRig} from '../engine/PaintedLight';
import {LampRig, LampstandStyle} from '../engine/Lampstand';
import {lightPlan, pickPlan, type LightKind} from '../engine/light/LightPlan';
import {at3, charKey3, lightPlan3} from '../engine/light/LightPlan3';
import {Lit, atOfPx, viewFromFigure} from '../engine/light/LightKit';
import {projectPoint, type Cam3} from '../engine/camera/Lens';
import {OtsShoulder} from '../engine/OtsShoulder';
import {foldedHands, rigProps} from '../engine/hands/TwoHands';
import {heldKit, KitHeld, KitProp} from '../props/kit/PropKit';
import {KeyWord, Label, VerseCard} from '../engine/words/WordsKit';
import {LandscapeShot, type LandscapeSpec} from '../engine/nature/Landscape';
import {terraceThings, villageThings, riseAhead} from '../engine/nature/Built';
import {Transformation} from '../fx/spectacle/Spectacle';
import {checkSpectacle, spectacleTimes, type SpectaclePlan} from '../fx/spectacle/SpectaclePlan';
import {CUT, T, wordsC} from './canaTimes';
import {ANDREW, GRM, GUESTS, JESUS, JOHN, MARY, PETER, SA, SB, STW} from './CanaCast';
import {CanaYard, GUEST_SPOTS, JARS, JAR_TOP, SPOT} from './CanaSets';
import {BottleWall, CountPop, GuessTable, JarCutaway, JarMouth, Juglet, RedCross, Stream, ease, juglet} from './CanaArt';

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixCam = (a: Cam3, b: Cam3, k: number): Cam3 => ({
  pos: [0, 1, 2].map((i) => a.pos[i] + (b.pos[i] - a.pos[i]) * k) as V3,
  target: [0, 1, 2].map((i) => a.target[i] + (b.target[i] - a.target[i]) * k) as V3, fov: a.fov + (b.fov - a.fov) * k});
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/** mouth shapes from the word times (only the speaker's OWN words) */
const visemeAt = (t: number, from: number, to: number) => {
  if (t < from || t > to) return 'X';
  const w = wordsC.find((q) => q.start <= t && t < q.end);
  if (!w) return 'X';
  const p = (t - w.start) / Math.max(0.05, w.end - w.start), opens = w.end - w.start > 0.42 ? 2 : 1, ph = (p * opens) % 1;
  return ph < 0.25 || ph > 0.75 ? 'B' : 'C';
};

/* =====================================================================================================================
   THE LIGHT. Late afternoon (the feast is on; the sun low in the west, over the left wall), going to sunset by "that day".
   ===================================================================================================================== */
const AFTERNOON: PaintedPreset = {...PAINTED_PRESETS.golden, keyDir: [0.45, 0.6, 0.65], keyI: 2.6};
/** late winter (the season of the wedding, shortly before Passover, John 2:13): a cloud bank over the sun while the wine is
    gone and the jars stand empty; the sun comes back out with the wine. A change of WEATHER, not a filter. */
const CLOUDY: PaintedPreset = {...PAINTED_PRESETS.noon, keyDir: [0.3, 0.8, 0.5], keyColor: '#D6E0E8', keyI: 2.3, hemiSky: '#A4B4C2', hemiGround: '#5E6266',
  litTint: [0.86, 0.95, 1.1], shadowTint: [0.76, 0.86, 1.06], termTint: [1.0, 1.0, 1.0], termAmt: 0.1, rim: 0.05,
  fog: ['#A8B4BE', '#B4C0CA', '#C0CCD6'], fogNear: 2.5, fogFar: 22, clouds: 0.62, bg: '#B4C0CA'};
const SUNSET: PaintedPreset = {...PAINTED_PRESETS.golden, keyDir: [0.8, 0.22, 0.3], keyI: 2.2, keyColor: '#FF9A4E'};

export type P3 = {id: string; pos: V3; height?: number; shade?: boolean; draw: (p: {x: number; y: number; scale: number}) => React.ReactNode};
type Grade = React.ComponentProps<typeof Wrap>['grade'];
/** the 3D courtyard with people standing on its floor (one light plan; every person inside <Lit>) */
const Stage: React.FC<{t: number; cam: Cam3; preset: PaintedPreset; seed: string; grade?: Grade; kind?: LightKind; dim?: number; close?: boolean;
  set: React.ReactNode; people?: P3[]; children?: React.ReactNode; particles?: 'dust' | null}> =
({t, cam, preset, seed, grade = 'neutral', kind = 'lowSun', dim = 0.42, close, set, people = [], children, particles = 'dust'}) => {
  const PL = paintedRig(preset), all = [lightPlan3({cam, key: preset.keyDir, kind, t})];
  const chars: Char3[] = people.map((q) => {
    const at = at3(cam, q.pos, q.height ?? 1.75), plan = pickPlan(all, at);
    return {id: q.id, pos: q.pos, height: q.height, keyDir: charKey3(plan, q.pos, cam, preset.keyDir),
      render: (p) => <LampstandStyle close={close}><Lit plan={plan} at={at} shadow={false} shade={q.shade} dim={dim}>{q.draw(p)}</Lit></LampstandStyle>};
  });
  return (
    <Wrap t={t} seed={seed} grade={grade} particles={particles}>
      <AbsoluteFill>
        <Over><PaintedSky preset={preset} t={t} horizon={760} /></Over>
        <Stylized3DEnvironment t={t} camera={cam as never} transparent light={PL.light} set={<PaintedWorld preset={preset} t={t}>{set}</PaintedWorld>} characters={chars} />
      </AbsoluteFill>
      {children}
    </Wrap>
  );
};
/** a person drawn flat over the picture, lit by ONE light plan made for where they stand (the low sun from the left) */
const Lit2: React.FC<{x: number; y: number; k: number; az?: number; height?: number; kind?: LightKind; close?: boolean; children: React.ReactNode}> =
({x, y, k, az = 55, height = 24, kind = 'lowSun', close, children}) => {
  const view = viewFromFigure(x, y, k), plan = lightPlan({view, from: {az, height, kind}});
  return <LampstandStyle close={close}><Lit plan={plan} at={atOfPx(view, x, y)} shadow={false} dim={false}>{children}</Lit></LampstandStyle>;
};
/** the courtyard as a soft background for the close shots (no people in it), a slow drift */
const yardCam = (k: number, a: Cam3, b: Cam3) => mixCam(a, b, k);
const CLOSE_BG: Cam3 = {pos: [-0.6, 1.35, 3.6], target: [-2.6, 1.25, -3.0], fov: 30};
const HANDS = foldedHands();

/* =====================================================================================================================
   SHOTS 1 and 2 · 0 - 3.8 s · THE WINE APPEARS  ·  "Jesus' first miracle made far too much wine."
   Frame 0: Jesus at the wedding (medium, a little from below), a big white stone jar in front of Him at the lower left, a
   servant at the right edge pouring from a dipper-juglet into it. ON "miracle" the water leaving the juglet turns to wine,
   and the change runs down the stream into the jar. His eyes go from the jar to us on "made". The headline is up from
   frame 0. 2.1 s ("far"): cut IN closer and lower on the same jar, the same pour, now red, Jesus behind it.
   ===================================================================================================================== */
const HOOK = {jesus: {x: 640, y: 1728, k: 1.6}, servant: {x: 112, y: 1850, k: 1.78}, jar: {x: 318, y: 1860, k: 1.85}};
/** shot 2: closer and lower. The jar is nearer the lens (its mouth higher in the picture), so the pour sits ABOVE the caption band */
const HOOK2 = {jesus: {x: 630, y: 2050, k: 2.4}, servant: {x: -95, y: 2190, k: 3.3}, jar: {x: 330, y: 2120, k: 3.55}};
export const WineAppears: React.FC<{t: number}> = ({t}) => {
  const close = t >= CUT.s2;
  // frame 0 to the cut: a steady push; the first cut goes IN closer on the same jar, the same pour and Jesus behind it
  const punch = t >= T.miracle ? 0.06 * Math.exp(-(t - T.miracle) * 5) * c01((t - T.miracle) / 0.12) : 0;
  const z = close ? mix(1.0, 1.06, c01((t - CUT.s2) / 1.7)) : mix(1.0, 1.08, ease(t / CUT.s2)) + punch;
  const fx = close ? 520 : 470, fy = close ? 900 : 1060;
  const bg = yardCam(c01(t / 3.8), CLOSE_BG, {...CLOSE_BG, pos: [-0.8, 1.32, 3.4]});
  const H = close ? HOOK2 : HOOK, J = H.jesus, S = H.servant, Jr = H.jar;
  const jarTop = Jr.y - 288 * Jr.k + 10;
  // the servant's hand (seen from behind): steady over the jar's mouth, a small rise and fall as he pours
  const hx = 128, hy = -372 + 5 * Math.sin(t * 2.2);
  const handX = S.x + hx * S.k, handY = S.y + hy * S.k, tilt = 112 + 4 * Math.sin(t * 1.7);
  const js = 0.46 * S.k, jb: [number, number] = [handX + 6, handY + 30], lip = juglet.lip(tilt, js), lipX = jb[0] + lip[0], lipY = jb[1] + lip[1];
  const look = ease((t - (T.made1 - 0.15)) / 0.3);
  return (
    <Stage t={t} cam={bg} preset={AFTERNOON} seed="c1" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <g transform={`translate(${fx} ${fy}) scale(${z}) translate(${-fx} ${-fy})`}>
          <Lit2 x={J.x} y={J.y} k={J.k} close>
            <LampRig look={JESUS} x={J.x} y={J.y} scale={J.k} t={t} seed={11} holy autoPose={false} darts={false}
              acting={[[-1, 'peaceful']] as never} lookX={-0.6 * (1 - look)} lookY={0.55 * (1 - look)} pitch={0.1 * (1 - look)} turn={-0.15 * (1 - look)} {...rigProps(HANDS)} />
          </Lit2>
          <Lit2 x={S.x} y={S.y} k={S.k}>
            <LampRig {...SB} x={S.x} y={S.y} scale={S.k} t={t} seed={31} back autoPose={false} weight={false}
              hands={{l: [-100, -222], r: [hx, hy]}} handShape={{l: 'relaxed', r: 'grip'}} />
          </Lit2>
          <KitProp id="stoneJar" x={Jr.x} groundY={Jr.y} k={Jr.k} />
          <Stream t={t} x0={lipX} y0={lipY} x1={Jr.x + 10} y1={jarTop + 8} w={7.5 * S.k} redAt={T.miracle - 0.06} fall={0.2} seed={2} />
          <Juglet x={jb[0]} y={jb[1]} tilt={tilt} s={js} wine={t > T.miracle + 0.1 ? 1 : 0} />
        </g>
      </Over>
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 3 · 3.8 - 7.3 s · THE GUESS  ·  "You picture a few clay jugs, enough for one wedding,"
   The viewer's own picture, drawn plainly: a little table, three clay jugs set down one by one (on "few", "clay", "jugs"),
   a cup, bread. A soft pale room, as a thought looks. On "wedding" the camera has settled; a red cross strikes the jugs.
   ===================================================================================================================== */
export const TheGuess: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s3, CUT.s4), z = mix(1.0, 1.1, k);
  return (
    <SceneWrapper t={t} seed="c3" grade="neutral" particles={null} vignette={0.28} grain={0.03} light={{color: '#FFE2B0', angle: 110, strength: 0.3}}>
      <AbsoluteFill><Over>
        <g transform={`translate(540 1100) scale(${z}) translate(-540 -1100)`}>
          <rect width={1080} height={1920} fill="#E6D5B4" />
          <rect y={1180} width={1080} height={740} fill="#CDB792" />
          <rect y={1176} width={1080} height={10} fill="#B49C76" />
          {/* a soft window of light on the wall, a garland */}
          <rect x={620} y={520} width={300} height={380} rx={14} fill="#F4E7CB" opacity={0.7} />
          <path d="M 140 640 Q 540 760 940 640" fill="none" stroke="#6E8A4A" strokeWidth={16} strokeLinecap="round" opacity={0.7} />
          <GuessTable t={t} x={540} y={1440} k={2.55} drop={[T.few, T.clay, T.jugs]} />
        </g>
        <RedCross x={540} y={1000} s={2.5} at={T.wedding - 0.05} t={t} />
      </Over></AbsoluteFill>
    </SceneWrapper>
  );
};

/* =====================================================================================================================
   SHOT 4 · 7.3 - 10.9 s · SIX STONE JARS (the first proof)  ·  "but John counted six stone jars,"
   The real thing: low along the courtyard wall, SIX big white stone jars in a row going back into depth, a servant at the
   near one for size, another at the far end. The camera trucks along the row; the count 1-6 pops over them as he counts.
   The Scripture page JOHN 2:6 is up from the cut ("six water pots of stone" lights as it is spoken).
   ===================================================================================================================== */
const C4A: Cam3 = {pos: [-2.15, 0.95, 1.95], target: [-3.72, 0.62, -1.75], fov: 40}, C4B: Cam3 = {pos: [-2.0, 1.02, 1.55], target: [-3.75, 0.66, -1.95], fov: 38};
const V26 = 'Now there were six water pots of stone set there after the Jews\' way of purifying, containing two or three metretes apiece.';
export const SixJars: React.FC<{t: number}> = ({t}) => {
  const cam = mixCam(C4A, C4B, span(t, CUT.s4, CUT.s5 + 0.3));
  const jug = heldKit('jug', {t, side: 'r'});
  const people: P3[] = [
    {id: 'sa', pos: [-3.35, 0, -3.35], height: 1.66, draw: (p) => <LampRig {...p} {...SA} t={t} seed={21} shadow={false} autoPose={false} acting={[[-1, 'neutral']] as never} turn={-0.4} lookX={-0.6} lookY={0.4}
      {...(jug ? {...rigProps(jug.plan), hold: jug.hold} : {})} />},
    {id: 'sb', pos: [-2.55, 0, -3.25], height: 1.7, shade: true, draw: (p) => <LampRig {...p} {...SB} t={t + 1.3} seed={31} shadow={false} autoPose={false} acting={[[-1, 'neutral']] as never} turn={-0.3} />},
  ];
  // the count: one number over each jar, from the near jar back (he counts as we look along them)
  const order = [5, 4, 3, 2, 1, 0], step = (T.jars1 - T.six1 + 0.25) / 6;
  return (
    <Stage t={t} cam={cam} preset={CLOUDY} kind="overcast" grade="exile" seed="c4" set={<CanaYard t={t} />} people={people}>
      <Over>
        {order.map((j, i) => { const p = projectPoint(cam, [JARS[j][0], JAR_TOP + 0.2, JARS[j][2]]);
          return <CountPop key={j} x={p.x} y={p.y} n={i + 1} at={T.six1 - 0.05 + i * step} t={t} s={1.05} />; })}
      </Over>
      <VerseCard refText="JOHN 2:6" text={V26} words={wordsC} from={T.six1 - 0.05} to={T.jars1 + 0.3} at={CUT.s4 + 0.1} until={CUT.s5} y={0.25 * 1920} note="WORLD ENGLISH BIBLE" t={t} />
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 5 · 10.9 - 13.4 s · ONE JAR  ·  "20 to 30 gallons each."
   One jar beside a servant: it stands as high as his hip. A window in its side shows the water rising inside as the
   numbers are said. Two labels add what the voice does not say: the litres, and what the jars were for.
   ===================================================================================================================== */
export const OneJar: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s5, CUT.s6), lv = span(t, T.twenty - 0.1, T.each + 0.2);
  const bg = mixCam({pos: [-1.5, 1.0, 2.0], target: [-3.6, 0.8, -1.6], fov: 34}, {pos: [-1.6, 1.0, 1.8], target: [-3.6, 0.8, -1.7], fov: 33}, k);
  const S = {x: 700, y: 1660, k: 1.5};
  const z = mix(1.0, 1.06, k);
  return (
    <Stage t={t} cam={bg} preset={CLOUDY} kind="overcast" grade="exile" seed="c5" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <g transform={`translate(520 1200) scale(${z}) translate(-520 -1200)`}>
          <JarCutaway x={420} y={S.y} k={S.k} level={0.1 + 0.88 * lv} />
          <Lit2 x={S.x} y={S.y} k={S.k} kind="overcast" height={60} close>
            <LampRig {...SA} x={S.x} y={S.y} scale={S.k} t={t} seed={21} autoPose={false} acting={[[-1, 'neutral']] as never} turn={-0.3} lookX={-0.7} lookY={0.45}
              hands={{l: [-150, -262], r: [100, -220]}} handShape={{l: 'open', r: 'relaxed'}} />
          </Lit2>
        </g>
      </Over>
      <Label text="75 TO 115 LITRES EACH" at={T.gallons - 0.05} until={CUT.s6} x={540} y={300} anchor="middle" size={54} t={t} />
      <Label text="FOR WASHING · JOHN 2:6" at={CUT.s5 + 0.15} until={CUT.s6} x={540} y={212} anchor="middle" size={46} t={t} />
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 6 · 13.4 - 14.8 s · NO WINE  ·  "When the wine ran out,"
   A servant tips the wineskin over a cup, shakes it: one last drop falls (on "out") and nothing more. His face: trouble.
   ===================================================================================================================== */
export const NoWine: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s6, CUT.s7), S = {x: 560, y: 2160, k: 2.4};
  const bg = mixCam({pos: [0.4, 1.5, 3.0], target: [1.6, 1.2, -2.5], fov: 30}, {pos: [0.5, 1.5, 2.9], target: [1.6, 1.2, -2.5], fov: 30}, k);
  const shake = Math.sin(t * 7) * 3 * c01((t - CUT.s6 - 0.1) / 0.3);
  const drop = t - T.out, dy = drop > 0 ? 0.5 * 9.8 * 400 * 0.6 * drop * drop : 0;
  return (
    <Stage t={t} cam={bg} preset={CLOUDY} kind="overcast" grade="exile" seed="c6" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <g transform={`translate(0 ${mix(0, -20, k)})`}>
          <Lit2 x={S.x} y={S.y} k={S.k} kind="overcast" height={60} close>
            <KitHeld id="wineskin" look={SB.look} build={SB.build} heightK={SB.heightK} headW={SB.headW} x={S.x + shake} y={S.y} scale={S.k} t={t} seed={31} tilt={mix(60, 150, ease((t - CUT.s6) / 0.4))}
              autoPose={false} darts={false} acting={[[-1, 'concern'], [T.out, 'worried']] as never} lookX={0.3} lookY={0.7} pitch={0.18} />
          </Lit2>
          <KitProp id="cup" x={790} groundY={1560} k={2.4} />
          {drop > 0 && drop < 0.5 && <circle cx={784} cy={1180 + dy} r={9} fill="#7A1424" stroke="#1B1611" strokeWidth={3} />}
        </g>
      </Over>
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 7 · 14.8 - 17.3 s · HIS MOTHER  ·  "his mother told him, "They have no wine.""
   Two-shot at eye level: His mother at His shoulder, turned to Him, telling Him; her mouth moves on her own words only.
   He listens, then His eyes go to the jars (the next shot). JOHN 2:3.
   ===================================================================================================================== */
export const HisMother: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s7, CUT.s8), z = mix(1.0, 1.07, k);
  const bg = mixCam({pos: [-0.2, 1.5, 3.3], target: [-1.8, 1.3, -3.0], fov: 32}, {pos: [-0.3, 1.5, 3.1], target: [-1.8, 1.3, -3.0], fov: 32}, k);
  const M = {x: 360, y: 1800, k: 1.78}, J = {x: 700, y: 1840, k: 1.86};
  const toJars = ease((t - (T.noWine + 0.2)) / 0.35);
  return (
    <Stage t={t} cam={bg} preset={CLOUDY} kind="overcast" grade="exile" seed="c7" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}>
          <Lit2 x={J.x} y={J.y} k={J.k} kind="overcast" height={60} close>
            <LampRig look={JESUS} x={J.x} y={J.y} scale={J.k} t={t} seed={11} holy autoPose={false} darts={false}
              acting={[[-1, 'peaceful'], [T.noWine, 'solemn', 0.6]] as never} turn={-0.38 + 0.1 * toJars} lookX={-0.85 + 0.2 * toJars} lookY={0.1 + 0.3 * toJars} {...rigProps(HANDS)} />
          </Lit2>
          <Lit2 x={M.x} y={M.y} k={M.k} kind="overcast" height={60} close>
            <LampRig look={MARY} x={M.x} y={M.y} scale={M.k} t={t} seed={12} holy autoPose={false} darts={false}
              acting={[[-1, 'concern']] as never} turn={0.42} lookX={0.9} lookY={-0.1} viseme={visemeAt(t, T.they - 0.02, T.noWine + 0.3)}
              hands={{l: [-90, -250], r: [96, -292]}} handShape={{l: 'relaxed', r: 'open'}} />
          </Lit2>
        </g>
      </Over>
      <Label text="JOHN 2:3" at={CUT.s7 + 0.15} until={CUT.s8} x={540} y={230} anchor="middle" size={54} t={t} />
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 8 · 17.3 - 20.5 s · FILL THE JARS  ·  "Jesus said, Fill those jars with water,"
   Over a servant's shoulder (lower left), Jesus a little from below, calm. His own words on His own mouth. On "Fill" His
   open hand lifts toward the jars (off to the left, where the servant stands), palm up.
   ===================================================================================================================== */
export const FillJars: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s8, CUT.s9), J = {x: 640, y: 1980, k: 2.3};
  const bg = mixCam({pos: [-1.0, 1.2, 3.2], target: [-2.4, 1.6, -3.0], fov: 30}, {pos: [-1.0, 1.2, 3.0], target: [-2.4, 1.6, -3.0], fov: 30}, k);
  const lift = ease((t - (T.fill - 0.3)) / 0.35) * (1 - ease((t - (T.water + 0.5)) / 0.4));
  const z = mix(1.0, 1.06, k);
  return (
    <Stage t={t} cam={bg} preset={CLOUDY} kind="overcast" grade="exile" seed="c8" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <g transform={`translate(600 900) scale(${z}) translate(-600 -900)`}>
          <Lit2 x={J.x} y={J.y} k={J.k} kind="overcast" height={60} close>
            <LampRig look={JESUS} x={J.x} y={J.y} scale={J.k} t={t} seed={11} holy autoPose={false} darts={false}
              acting={[[-1, 'peaceful']] as never} turn={-0.3} lookX={-0.7} lookY={0.15} viseme={visemeAt(t, T.fill - 0.02, T.water + 0.3)}
              hands={{l: [mix(-92, -205, lift), mix(-226, -330, lift)], r: [92, -226]}} handShape={{l: lift > 0.4 ? 'palmUp' : 'relaxed', r: 'relaxed'}} />
          </Lit2>
        </g>
        <LampstandStyle><OtsShoulder look={SB.look} side="left" t={t} scale={2.6} y={3700} blur={4} dim={0.3} seed={31} /></LampstandStyle>
      </Over>
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 9 · 20.5 - 21.6 s · TO THE BRIM  ·  "to the brim."
   Looking down into a jar: the water climbs the last finger to the rim and trembles there; the jug's stream stops.
   ===================================================================================================================== */
export const ToTheBrim: React.FC<{t: number}> = ({t}) => {
  const fill = span(t, CUT.s9 - 0.1, T.brim + 0.15), pour = 1 - ease((t - (T.brim + 0.1)) / 0.2);
  const z = mix(1.0, 1.05, span(t, CUT.s9, CUT.s10));
  return (
    <SceneWrapper t={t} seed="c9" grade="exile" particles={null} vignette={0.3} grain={0.03} light={{color: '#E8EEF2', angle: 60, strength: 0.25}} background="#5E6A70">
      <AbsoluteFill><Over>
        <rect width={1080} height={1920} fill="#66727A" />
        <g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}><JarMouth t={t} fill={fill} pour={pour} cy={980} R={430} /></g>
      </Over></AbsoluteFill>
    </SceneWrapper>
  );
};

/* =====================================================================================================================
   SHOT 10 · 21.6 - 23.6 s · DRAWN OUT  ·  "The servants drew out wine."
   The older servant lifts the juglet out of the jar in front of him: it comes up red, wine running off it back into the
   jar. His face goes still with awe ON "wine"; the younger one behind him a moment later, another way (a step back).
   ===================================================================================================================== */
export const DrawnOut: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s10, CUT.s11), up = ease((t - (T.drew - 0.1)) / 0.5);
  const bg = mixCam({pos: [-1.3, 1.4, 3.2], target: [-3.2, 1.3, -2.6], fov: 32}, {pos: [-1.35, 1.4, 3.0], target: [-3.2, 1.3, -2.6], fov: 32}, k);
  const S = {x: 520, y: 1960, k: 2.0}, A = {x: 230, y: 1760, k: 1.6}, Jr = {x: 820, y: 2080};
  const hx = mix(124, 118, up), hy = mix(-250, -360, up);
  const handX = S.x + hx * S.k, handY = S.y + hy * S.k, js = 0.46 * S.k, jarTop = Jr.y - 288 * 2.0 + 8;
  const z = mix(1.0, 1.06, k);
  return (
    <Stage t={t} cam={bg} preset={AFTERNOON} seed="c10" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}>
          <Lit2 x={A.x} y={A.y} k={A.k}>
            <LampRig {...SA} x={A.x} y={A.y} scale={A.k} t={t} seed={21} autoPose={false} acting={[[-1, 'neutral'], [T.wine3 + 0.25, 'awe']] as never} turn={0.3} lookX={0.7} lookY={0.2} {...rigProps(HANDS)} />
          </Lit2>
          <Lit2 x={S.x} y={S.y} k={S.k} close>
            <LampRig {...SB} x={S.x} y={S.y} scale={S.k} t={t} seed={31} autoPose={false} darts={false}
              acting={[[-1, 'neutral'], [T.wine3, 'awe']] as never} turn={0.25} lookX={0.7} lookY={0.5 - 0.6 * up}
              hands={{l: [-96, -222], r: [hx, hy]}} handShape={{l: 'relaxed', r: 'grip'}} />
          </Lit2>
          <KitProp id="stoneJar" x={Jr.x} groundY={Jr.y} k={2.0} />
          {up > 0.05 && <Stream t={t} x0={handX + 4} y0={handY + 40} x1={Jr.x - 10} y1={jarTop + 8} w={5 * S.k * (1 - 0.5 * up)} on={c01((up - 0.05) / 0.35)} redAt={-1} fall={0.2} seed={6} />}
          <Juglet x={handX + 4} y={handY + 40} tilt={8} s={js} wine={1} />
        </g>
      </Over>
    </Stage>
  );
};

/* =====================================================================================================================
   SHOTS 11 and 12 · 23.6 - 28.6 s · THE GOOD WINE  ·  "The man running the feast tasted it. "You have kept the good wine
   until now.""  He tastes (the cup at his lips on "tasted"), his brows lift; then he turns to the bridegroom and tells
   him, cup raised; the bridegroom has no idea where it came from (John 2:9). JOHN 2:10.
   ===================================================================================================================== */
export const Tastes: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s11, CUT.s12), S = {x: 540, y: 2060, k: 2.45};
  const bg = mixCam({pos: [3.2, 1.5, 2.6], target: [0.6, 1.3, -2.6], fov: 30}, {pos: [3.1, 1.5, 2.4], target: [0.6, 1.3, -2.6], fov: 30}, k);
  const sip = ease((t - (T.tasted - 0.35)) / 0.35) * (1 - ease((t - (T.tasted + 0.55)) / 0.3));
  const cup = heldKit('cup', {t, side: 'r'});
  return (
    <Stage t={t} cam={bg} preset={AFTERNOON} seed="c11" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <Lit2 x={S.x} y={S.y} k={S.k} close>
          <LampRig {...STW} x={S.x} y={S.y} scale={S.k} t={t} seed={41} autoPose={false} darts={false}
            acting={[[-1, 'neutral'], [T.tasted + 0.45, 'surprised'], [T.tasted + 0.9, 'awe']] as never} turn={0.1} lookY={0.3 * sip} pitch={-0.06 * sip}
            {...(cup ? {...rigProps(cup.plan), hold: cup.hold} : {})} hands={{l: [-96, -222], r: [mix(110, 40, sip), mix(-300, -500, sip)]}} handShape={{l: 'relaxed', r: 'grip'}} />
        </Lit2>
      </Over>
    </Stage>
  );
};
export const GoodWine: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s12, CUT.s13), z = mix(1.0, 1.08, k);
  const bg = mixCam({pos: [3.6, 1.5, 2.8], target: [0.8, 1.25, -2.6], fov: 32}, {pos: [3.5, 1.5, 2.6], target: [0.8, 1.25, -2.6], fov: 32}, k);
  const S = {x: 380, y: 1880, k: 1.95}, G = {x: 760, y: 1840, k: 1.86};
  const raise = ease((t - (T.good - 0.3)) / 0.3);
  const cup = heldKit('cup', {t, side: 'r'});
  return (
    <Stage t={t} cam={bg} preset={AFTERNOON} seed="c12" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <g transform={`translate(560 1000) scale(${z}) translate(-560 -1000)`}>
          <Lit2 x={G.x} y={G.y} k={G.k} close>
            <LampRig {...GRM} x={G.x} y={G.y} scale={G.k} t={t} seed={51} autoPose={false} darts={false}
              acting={[[-1, 'neutral'], [T.good + 0.3, 'confusion']] as never} turn={-0.4} lookX={-0.85} {...rigProps(HANDS)} />
          </Lit2>
          <Lit2 x={S.x} y={S.y} k={S.k} close>
            <LampRig {...STW} x={S.x} y={S.y} scale={S.k} t={t} seed={41} autoPose={false} darts={false}
              acting={[[-1, 'awe'], [T.youHave + 0.2, 'joy']] as never} turn={0.42} lookX={0.9} viseme={visemeAt(t, T.youHave - 0.02, T.now + 0.36)}
              {...(cup ? {...rigProps(cup.plan), hold: cup.hold} : {})} hands={{l: [-96, -222], r: [mix(150, 175, raise), mix(-300, -380, raise)]}} handShape={{l: 'relaxed', r: 'grip'}} />
          </Lit2>
        </g>
      </Over>
      <Label text="JOHN 2:10" at={CUT.s12 + 0.15} until={CUT.s13} x={540} y={230} anchor="middle" size={54} t={t} />
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 13 · 28.6 - 30.0 s · WHY SO MUCH?  ·  "Why so much?"
   From above the courtyard, rising: a small village wedding (eleven people) and, along the wall, the six full jars.
   ===================================================================================================================== */
export const WhySoMuch: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s13, CUT.s14 + 0.2);
  const cam = mixCam({pos: [1.2, 5.0, 4.4], target: [-2.6, 0.7, -1.5], fov: 46}, {pos: [1.35, 5.8, 4.7], target: [-2.6, 0.6, -1.6], fov: 50}, k);
  const g = (i: number, rot = 0): P3 => ({id: `g${i}`, pos: GUEST_SPOTS[i], height: 1.66, draw: (p) => <LampRig {...p} {...GUESTS[i]} t={t + i * 0.7} seed={60 + i} shadow={false} autoPose={false}
    acting={[[-1, i % 2 ? 'joy' : 'peaceful']] as never} turn={rot} lookX={rot * 1.5} {...rigProps(HANDS)} />});
  const people: P3[] = [
    {id: 'jesus', pos: SPOT.jesus, draw: (p) => <LampRig {...p} look={JESUS} t={t} seed={11} holy shadow={false} autoPose={false} acting={[[-1, 'peaceful']] as never} {...rigProps(HANDS)} />},
    {id: 'mary', pos: [-2.15, 0, -0.62], height: 1.6, draw: (p) => <LampRig {...p} look={MARY} t={t} seed={12} holy shadow={false} autoPose={false} acting={[[-1, 'peaceful']] as never} turn={-0.3} lookX={-0.5} {...rigProps(HANDS)} />},
    {id: 'sa', pos: SPOT.servantA, height: 1.66, draw: (p) => <LampRig {...p} {...SA} t={t} seed={21} shadow={false} autoPose={false} acting={[[-1, 'awe']] as never} {...rigProps(HANDS)} />},
    {id: 'sb', pos: SPOT.servantB, height: 1.7, draw: (p) => <LampRig {...p} {...SB} t={t} seed={31} shadow={false} autoPose={false} acting={[[-1, 'awe']] as never} {...rigProps(HANDS)} />},
    {id: 'stw', pos: SPOT.steward, height: 1.7, draw: (p) => <LampRig {...p} {...STW} t={t} seed={41} shadow={false} autoPose={false} acting={[[-1, 'joy']] as never} turn={0.3} lookX={0.5} {...rigProps(HANDS)} />},
    {id: 'grm', pos: SPOT.groom, height: 1.68, draw: (p) => <LampRig {...p} {...GRM} t={t} seed={51} shadow={false} autoPose={false} acting={[[-1, 'confusion']] as never} turn={-0.3} lookX={-0.5} {...rigProps(HANDS)} />},
    {id: 'peter', pos: [-2.0, 0, -2.25], height: 1.74, draw: (p) => <LampRig {...p} look={PETER} t={t + 0.4} seed={71} holy shadow={false} autoPose={false} acting={[[-1, 'awe']] as never} turn={-0.3} lookX={-0.6} {...rigProps(HANDS)} />},
    {id: 'andrew', pos: [-1.35, 0, -1.55], height: 1.72, draw: (p) => <LampRig {...p} look={ANDREW} t={t + 1.1} seed={72} holy shadow={false} autoPose={false} acting={[[-1, 'awe']] as never} turn={-0.35} lookX={-0.7} {...rigProps(HANDS)} />},
    {id: 'john', pos: [-3.0, 0, -1.95], height: 1.66, draw: (p) => <LampRig {...p} look={JOHN} t={t + 0.8} seed={73} holy shadow={false} autoPose={false} acting={[[-1, 'awe']] as never} turn={-0.2} lookX={-0.5} {...rigProps(HANDS)} />},
    g(0, 0.3), g(1, -0.3), g(2, -0.2), g(4, 0.1),
  ];
  return <Stage t={t} cam={cam} preset={AFTERNOON} seed="c13" set={<CanaYard t={t} wine />} people={people} />;
};

/* =====================================================================================================================
   SHOT 14 · 30.0 - 33.4 s · A SIGN  ·  "John calls it a sign. It points to something."
   Low behind the full jars, Jesus beside them; SIGN lands on "sign"; the camera pushes in on Him through the whole shot. JOHN 2:11.
   ===================================================================================================================== */
export const ASign: React.FC<{t: number}> = ({t}) => {
  /* "It points to something": a slow, steady push in on Jesus beside the full jars (the camera moves toward Him, not away) */
  const A: Cam3 = {pos: [-2.1, 0.95, 1.6], target: [-3.15, 1.05, -2.0], fov: 40}, B: Cam3 = {pos: [-2.4, 1.15, 0.55], target: [-2.95, 1.3, -2.2], fov: 40};
  const cam = mixCam(A, B, ease((t - CUT.s14) / (CUT.s15 - CUT.s14 + 0.4)));
  const people: P3[] = [
    {id: 'jesus', pos: [-2.8, 0, -2.2], draw: (p) => <LampRig {...p} look={JESUS} t={t} seed={11} holy shadow={false} autoPose={false} acting={[[-1, 'peaceful']] as never} turn={-0.2} lookX={-0.4} {...rigProps(HANDS)} />},
  ];
  return (
    <Stage t={t} cam={cam} preset={SUNSET} seed="c14" set={<CanaYard t={t} wine />} people={people}>
      <Label text="JOHN 2:11" at={CUT.s14 + 0.15} until={CUT.s15} x={540} y={230} anchor="middle" size={54} t={t} />
      <KeyWord text="SIGN" at={T.sign - 0.02} until={T.points + 0.1} y={0.66 * 1920} size={170} motion="slam" t={t} />
    </Stage>
  );
};

/* =====================================================================================================================
   SHOT 15 · 33.4 - 39.9 s · THE PROMISE (the one spectacle)  ·  "The prophets had promised, when God comes to rescue his
   people, the hills will flow with wine."
   The hills of Galilee in the evening, terraced with vines, a village on the ridge. The page of Amos 9:13 at the top. On
   "flow" a red-gold light runs DOWN the terraces from the ridge (a transformation: the same camera, the change travels
   downhill the way wine would pour). The held result keeps a slow drift.
   ===================================================================================================================== */
export const PROMISE: SpectaclePlan = {kind: 'transformation', at: T.flow, why: 'the hills will flow with wine'};
export const promiseCheck = () => checkSpectacle([PROMISE], {dur: T.end});
/* the hill country of Israel (Amos speaks of the land's mountains and hills, not one place): terraced slopes, a village on the
   ridge, an evening in late winter, the season of the wedding (shortly before Passover, John 2:13) */
const HILLS: LandscapeSpec = {land: 'judeanHills', seed: 4, want: 'across', season: 'equinox', month: 3, sunHour: 17.4, heading: 20, air: 'clear', wind: 'breeze', f: 2700, horizon: 1160,
  clouds: [{kind: 'cumulus', cover: 0.2, seed: 5}]};
const hillsExtra = (c: Parameters<NonNullable<React.ComponentProps<typeof LandscapeShot>['extra']>>[0]) => {
  const r = riseAhead(c, {zMin: 160, zMax: 1500});
  return [...terraceThings(c, {zMin: 60, zMax: 1400, every: 7}), ...villageThings(c, {X: r.X + 30, Z: r.Z * 0.9, n: 22, spreadX: 70, spreadZ: 40, seed: 3})];
};
const V913 = 'The days come... when sweet wine will drip from the mountains, and flow from the hills.';
const WineLight: React.FC<{t: number}> = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <defs>
        <linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0.3" stopColor="#C04060" stopOpacity={0} /><stop offset="0.5" stopColor="#B83050" stopOpacity={0.2} /><stop offset="1" stopColor="#8A1430" stopOpacity={0.32} /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#wl)" style={{mixBlendMode: 'multiply'}} />
      <rect width={1080} height={1920} fill="#FF9088" opacity={0.1} style={{mixBlendMode: 'screen'}} />
    </svg>
  </AbsoluteFill>
);
export const ThePromise: React.FC<{t: number}> = ({t}) => {
  const times = spectacleTimes(PROMISE);
  const k = span(t, CUT.s15, CUT.s16), z = mix(1.0, 1.13, k);
  const land = (wine: boolean) => (
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 60%'}}>
      <LandscapeShot t={t} spec={HILLS} extra={hillsExtra} />
      {wine && <WineLight t={t} />}
    </AbsoluteFill>
  );
  return (
    <SceneWrapper t={t} seed="c15" grade="neutral" particles={null} vignette={0.2} grain={0.03}>
      <Transformation t={t} times={times} a={land(false)} b={land(true)} dir="down" />
      <VerseCard refText="AMOS 9:13" text={V913} words={wordsC} from={T.prophets - 0.05} to={T.wine4 + 0.3} at={CUT.s15 + 0.15} until={CUT.s16} y={0.25 * 1920} note="WORLD ENGLISH BIBLE" t={t} />
    </SceneWrapper>
  );
};

/* =====================================================================================================================
   SHOT 16 · 39.9 - 42.6 s · THAT DAY  ·  "With Jesus, that day had come."
   Jesus a little from below in the last sun, the wedding rejoicing behind Him; His eyes come to us on "day".
   ===================================================================================================================== */
export const ThatDay: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s16, CUT.s17), J = {x: 540, y: 1960, k: 2.3}, z = mix(1.0, 1.07, k);
  const bg = mixCam({pos: [-0.5, 0.9, 1.6], target: [1.6, 1.7, -2.4], fov: 40}, {pos: [-0.55, 0.9, 1.45], target: [1.6, 1.7, -2.4], fov: 40}, k);
  const look = ease((t - (T.day - 0.25)) / 0.3);
  const g = (i: number): P3 => ({id: `g${i}`, pos: GUEST_SPOTS[i], height: 1.66, draw: (p) => <LampRig {...p} {...GUESTS[i]} t={t + i} seed={60 + i} shadow={false} autoPose={false}
    acting={[[-1, 'joy']] as never} turn={i % 2 ? 0.3 : -0.3} lookX={i % 2 ? 0.5 : -0.5} {...rigProps(HANDS)} />});
  const d = (id: string, look: typeof PETER, pos: V3, seed: number, turn: number): P3 => ({id, pos, height: 1.72, draw: (p) => <LampRig {...p} look={look} t={t + seed * 0.1} seed={seed} holy shadow={false} autoPose={false}
    acting={[[-1, 'awe']] as never} turn={turn} lookX={turn * 1.6} lookY={0.05} {...rigProps(HANDS)} />});
  return (
    <Stage t={t} cam={bg} preset={SUNSET} seed="c16" set={<CanaYard t={t} wine />} people={[d('peter', PETER, [2.2, 0, -2.08], 71, -0.35), d('andrew', ANDREW, [2.39, 0, -3.12], 72, -0.3), d('john', JOHN, [0.95, 0, -2.72], 73, -0.25)]} dim={0.55}>
      <Over>
        <g transform={`translate(540 800) scale(${z}) translate(-540 -800)`}>
          <Lit2 x={J.x} y={J.y} k={J.k} az={72} height={12} close>
            <LampRig look={JESUS} x={J.x} y={J.y} scale={J.k} t={t} seed={11} holy autoPose={false} darts={false}
              acting={[[-1, 'peaceful'], [T.day, 'gentle', 0.6]] as never} turn={0.25 * (1 - look)} lookX={0.6 * (1 - look)} lookY={0} {...rigProps(HANDS)} />
          </Lit2>
        </g>
      </Over>
    </Stage>
  );
};

/* =====================================================================================================================
   SHOTS 17 and 18 · 42.6 - 48.7 s · FAR TOO MUCH, THE COUNT  ·  "That's why He made far too much wine. Six jars, six to
   nine hundred bottles."
   The guess comes back: the little table with its three jugs. On "made" the six stone jars slide in beside it, towering.
   Then the sum, and the bottles stack up from the floor (600 dark, the next 300 pale: the range), the total landing on
   "nine hundred". The last frame hands back to frame 0 (the stone jar).
   ===================================================================================================================== */
const BOARD_BG = '#DDE2E5';
const Board: React.FC<{t: number; seed: string; children: React.ReactNode; over?: React.ReactNode}> = ({t, seed, children, over}) => (
  <SceneWrapper t={t} seed={seed} grade="neutral" particles={null} vignette={0.22} grain={0.03} light={{color: '#F2F4F6', angle: 110, strength: 0.25}} background={BOARD_BG}>
    <AbsoluteFill><Over>
      <rect width={1080} height={1920} fill={BOARD_BG} />
      <rect y={1120} width={1080} height={800} fill="#BAC2C7" /><rect y={1116} width={1080} height={10} fill="#9AA5AB" />
      {children}
    </Over></AbsoluteFill>
    {over}
  </SceneWrapper>
);
export const FarTooMuch: React.FC<{t: number}> = ({t}) => {
  const slide = ease((t - (T.made2 - 0.2)) / 0.55), z = mix(1.12, 1.0, span(t, CUT.s17, CUT.s18));
  return (
    <Board t={t} seed="c17">
      <g transform={`translate(540 1200) scale(${z}) translate(-540 -1200)`}>
        {[0, 1, 2].map((i) => <KitProp key={i} id="jug" x={70 + i * 78} groundY={1330} k={1.0} seed={i} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => <KitProp key={i} id="stoneJar" x={mix(1700, 400, slide) + i * 150} groundY={1330 + (i % 2) * 14} k={1.0 * 1.08} seed={i} />)}
      </g>
    </Board>
  );
};
export const TheCount: React.FC<{t: number}> = ({t}) => {
  const n = 900 * ease((t - (T.six3 - 0.05)) / (T.hundred + 0.25 - T.six3));
  return (
    <Board t={t} seed="c18" over={<>
      <Label text="6 JARS × 20 TO 30 GALLONS" at={T.six2 - 0.02} until={CUT.end + 1} x={540} y={226} anchor="middle" size={52} t={t} />
      <KeyWord text="600-900 BOTTLES" x={470} at={T.nine - 0.02} until={CUT.end + 1} y={0.68 * 1920} size={70} motion="grow" t={t} />
    </>}>
      {[0, 1, 2, 3, 4, 5].map((i) => <KitProp key={i} id="stoneJar" x={232 + i * 124} groundY={600} k={0.62} seed={i} />)}
      <BottleWall x={200} y={1100} cols={50} n={n} s={0.48} gap={14} />
    </Board>
  );
};

export const SHOT_NAMES = ['the wine appears', 'the red dipper', 'the guess', 'six stone jars', 'one jar', 'no wine', 'his mother', 'fill the jars', 'to the brim',
  'drawn out', 'he tastes', 'the good wine', 'why so much', 'a sign', 'the promise', 'that day', 'far too much', 'the count'];
void JarMouth; void CountPop; void lightPlan;
