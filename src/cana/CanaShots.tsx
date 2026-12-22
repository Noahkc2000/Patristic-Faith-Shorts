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
import {foldedHands, rigProps} from '../engine/hands/TwoHands';
import {heldKit, KitHeld, KitProp} from '../props/kit/PropKit';
import {KeyWord, Label, VerseCard} from '../engine/words/WordsKit';
import {LandscapeShot, type LandscapeSpec} from '../engine/nature/Landscape';
import {terraceThings, villageThings, riseAhead} from '../engine/nature/Built';
import {canSee, slopeAt} from '../engine/nature/Land';
import type {LandThing} from '../engine/nature/LandKit';
import {Transformation} from '../fx/spectacle/Spectacle';
import {checkSpectacle, spectacleTimes, type SpectaclePlan} from '../fx/spectacle/SpectaclePlan';
import {CUT, T, wordsC} from './canaTimes';
import {GRM, JESUS, JOHN, MARY, PETER, SA, SB, STW} from './CanaCast';
import {CanaYard, JARS, JAR_S} from './CanaSets';
import {BottleWall, CountPop, GuessTable, JarCutaway, JarMouth, JarTop, Juglet, RedCross, Stream, WINE, YardFloor, ease, juglet} from './CanaArt';

const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const mixCam = (a: Cam3, b: Cam3, k: number): Cam3 => ({
  pos: [0, 1, 2].map((i) => a.pos[i] + (b.pos[i] - a.pos[i]) * k) as V3,
  target: [0, 1, 2].map((i) => a.target[i] + (b.target[i] - a.target[i]) * k) as V3, fov: a.fov + (b.fov - a.fov) * k});
const span = (t: number, a: number, b: number) => ease((t - a) / (b - a));

/** mouth shapes from the word times (only the speaker's OWN words) */
const visemeAt = (t: number, from: number, to: number, soft = false) => {
  if (t < from || t > to) return 'X';
  const w = wordsC.find((q) => q.start <= t && t < q.end);
  if (!w) return 'X';
  const p = (t - w.start) / Math.max(0.05, w.end - w.start), opens = w.end - w.start > 0.42 ? 2 : 1, ph = (p * opens) % 1;
  /* `soft` (Christ and His mother): the lips only part a little: never teeth (the wide shape read as a shout) and never a round
     open mouth (shape H drew a dark "O" under His moustache) */
  if (soft) return ph < 0.2 || ph > 0.8 ? 'A' : 'B';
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
/* the sun is still about 30 degrees up (an hour and a half before sunset): at 14 degrees the east wall's shadow covered the whole
   yard and the floor went black on a phone */
const SUNSET: PaintedPreset = {...PAINTED_PRESETS.golden, keyDir: [0.8, 0.5, 0.3], keyI: 2.2, keyColor: '#FF9A4E'};

export type P3 = {id: string; pos: V3; height?: number; shade?: boolean; draw: (p: {x: number; y: number; scale: number}) => React.ReactNode};
type Grade = React.ComponentProps<typeof Wrap>['grade'];
/** the 3D courtyard with people standing on its floor (one light plan; every person inside <Lit>) */
const Stage: React.FC<{t: number; cam: Cam3; preset: PaintedPreset; seed: string; grade?: Grade; kind?: LightKind; dim?: number; close?: boolean;
  set: React.ReactNode; people?: P3[]; things?: Char3[]; children?: React.ReactNode; particles?: 'dust' | null}> =
({t, cam, preset, seed, grade = 'neutral', kind = 'lowSun', dim = 0.42, close, set, people = [], things = [], children, particles = 'dust'}) => {
  const PL = paintedRig(preset), all = [lightPlan3({cam, key: preset.keyDir, kind, t})];
  const chars: Char3[] = people.map((q) => {
    const at = at3(cam, q.pos, q.height ?? 1.75), plan = pickPlan(all, at);
    return {id: q.id, pos: q.pos, height: q.height, keyDir: charKey3(plan, q.pos, cam, preset.keyDir),
      render: (p) => <LampstandStyle hands="classic" close={close}><Lit plan={plan} at={at} shadow={false} shade={q.shade} dim={dim}>{q.draw(p)}</Lit></LampstandStyle>};
  });
  return (
    <Wrap t={t} seed={seed} grade={grade} particles={particles}>
      <AbsoluteFill>
        <Over><PaintedSky preset={preset} t={t} horizon={760} /></Over>
        <Stylized3DEnvironment t={t} camera={cam as never} transparent light={PL.light} set={<PaintedWorld preset={preset} t={t}>{set}</PaintedWorld>} characters={[...chars, ...things]} />
      </AbsoluteFill>
      {children}
    </Wrap>
  );
};
/** a person drawn flat over the picture, lit by ONE light plan made for where they stand (the low sun from the left) */
const Lit2: React.FC<{x: number; y: number; k: number; az?: number; height?: number; kind?: LightKind; close?: boolean; children: React.ReactNode}> =
({x, y, k, az = 55, height = 24, kind = 'lowSun', close, children}) => {
  const view = viewFromFigure(x, y, k), plan = lightPlan({view, from: {az, height, kind}});
  return <LampstandStyle hands="classic" close={close}><Lit plan={plan} at={atOfPx(view, x, y)} shadow={false} dim={false}>{children}</Lit></LampstandStyle>;
};
/** the courtyard as a soft background for the close shots (no people in it), a slow drift */
const yardCam = (k: number, a: Cam3, b: Cam3) => mixCam(a, b, k);
const CLOSE_BG: Cam3 = {pos: [-0.6, 1.35, 3.6], target: [-2.6, 1.25, -3.0], fov: 30};
const HANDS = foldedHands();
/** THE SIX STONE JARS as kit drawings standing on the 3D floor: one clean outline each, sorted by distance, so a row of them
    can be COUNTED (the 3D ones, seen along the row, merged into one jagged wall). `wine` = a red surface at each mouth. */
const jarThings = (o: {wine?: boolean; t?: number} = {}): Char3[] => JARS.map((pos, i) => ({id: `jar${i}`, pos, noShadow: true,
  render: ({x, y, scale}: {x: number; y: number; scale: number}) => {
    const k = scale * JAR_S, my = y - 288 * k, rx = 82.8 * k * 0.9, ry = 18.2 * k * 0.8, g = 0.5 + 0.5 * Math.sin((o.t ?? 0) * 1.4 + i * 1.9);
    return (
      <g>
        <KitProp id="stoneJar" x={x} groundY={y} k={k} seed={i} exact />
        {o.wine && <g>
          <ellipse cx={x} cy={my} rx={rx} ry={ry} fill={WINE.deep} stroke="#1B1611" strokeWidth={Math.max(1.4, 2.4 * k)} />
          <ellipse cx={x - rx * 0.12} cy={my - ry * 0.1} rx={rx * 0.72} ry={ry * 0.55} fill={WINE.body} opacity={0.85} />
          <path d={`M ${x - rx * 0.6} ${my - ry * 0.25} Q ${x - rx * 0.1} ${my - ry * 0.7} ${x + rx * 0.45} ${my - ry * 0.35}`} fill="none" stroke={WINE.hi} strokeWidth={Math.max(1.2, 2.6 * k)} strokeLinecap="round" opacity={0.4 + 0.35 * g} />
        </g>}
      </g>
    );
  }}));
/** the floor point a camera shows at picture x `sx`, at `ppm` picture pixels per metre (so a person standing there is that big) */
const floorAt = (cam: Cam3, sx: number, ppm: number): V3 => {
  const f = 960 / Math.tan((cam.fov * Math.PI) / 360), D = f / ppm, dx = cam.target[0] - cam.pos[0], dz = cam.target[2] - cam.pos[2], L = Math.hypot(dx, dz), fx = dx / L, fz = dz / L;
  const lat = ((sx - 540) / f) * D;
  return [cam.pos[0] + fx * D - fz * lat, 0, cam.pos[2] + fz * D + fx * lat];
};

/* =====================================================================================================================
   SHOTS 1 and 2 · 0 - 3.8 s · THE WINE APPEARS  ·  "Jesus' first miracle made far too much wine."
   Frame 0: Jesus at the wedding (medium, a little from below), a big white stone jar in front of Him at the lower left, a
   servant at the right edge pouring from a dipper-juglet into it. ON "miracle" the water leaving the juglet turns to wine,
   and the change runs down the stream into the jar. His eyes go from the jar to us on "made". The headline is up from
   frame 0. 2.1 s ("far"): cut IN closer and lower on the same jar, the same pour, now red, Jesus behind it.
   ===================================================================================================================== */
const HOOK = {jesus: {x: 640, y: 1728, k: 1.6}, servant: {x: -42, y: 1850, k: 1.78}, jar: {x: 318, y: 1860, k: 1.85}};
/** shot 2: closer and lower. The jar is nearer the lens (its mouth higher in the picture), so the pour sits ABOVE the caption band */
const HOOK2 = {jesus: {x: 690, y: 2050, k: 2.4}, servant: {x: -445, y: 2190, k: 3.3}, jar: {x: 330, y: 2120, k: 3.55}};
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
  /* his arm REACHES out over the jar (the hand 125-145 units from the shoulder): folded up against the shoulder, as it was, the
     cuff hung under the fist like a tag */
  const hx = close ? 230 : 200, hy = (close ? -395 : -372) + 5 * Math.sin(t * 2.2);
  const handX = S.x + hx * S.k, handY = S.y + hy * S.k, tilt = 112 + 4 * Math.sin(t * 1.7);
  /* the dipper hangs from his fist by its loop handle (the handle is on top when it pours); the wine leaves the low edge of its mouth */
  const js = 0.46 * S.k, jb = juglet.baseFor(handX, handY, tilt, js), lip = juglet.pour(tilt, js), lipX = jb[0] + lip[0], lipY = jb[1] + lip[1];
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
          {/* the dipper hangs from his fist by its handle, on our side of the hand */}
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
    /* the guess is a THOUGHT, so it is the same cool pale room as the count page at the end (where these three jugs come back);
       the clay jugs and the wooden table are the only warm things in it. (It was cream: one more warm picture in a warm video.) */
    <SceneWrapper t={t} seed="c3" grade="neutral" particles={null} vignette={0.26} grain={0.03} light={{color: '#F2F4F6', angle: 110, strength: 0.25}}>
      <AbsoluteFill><Over>
        <g transform={`translate(540 1100) scale(${z}) translate(-540 -1100)`}>
          <rect width={1080} height={1920} fill={BOARD_BG} />
          <rect y={1180} width={1080} height={740} fill="#BAC2C7" />
          <rect y={1176} width={1080} height={10} fill="#9AA5AB" />
          {/* a soft window of light on the wall, a garland */}
          {/* a small deep-set window (no glass): the thick wall's reveal in shadow, the sky, a sill; its light falls on the wall */}
          <g>
            <rect x={640} y={420} width={230} height={270} rx={8} fill="#A9B2B8" stroke="#1B1611" strokeWidth={6} />
            <rect x={668} y={448} width={202} height={242} fill="#CFE1EA" />
            <path d="M 668 448 H 870 V 690 H 846 V 472 H 668 Z" fill="#6F7B83" opacity={0.55} />
            <rect x={626} y={686} width={258} height={20} rx={5} fill="#C3CBD0" stroke="#1B1611" strokeWidth={5} />
            <path d="M 150 720 L 600 720 L 520 1176 L 60 1176 Z" fill="#FFFFFF" opacity={0.3} />
          </g>
          {/* a garland of olive leaves hung from two pegs */}
          <path d="M 110 470 Q 330 600 560 470" fill="none" stroke="#1B1611" strokeWidth={22} strokeLinecap="round" />
          <path d="M 110 470 Q 330 600 560 470" fill="none" stroke="#6E8A4A" strokeWidth={14} strokeLinecap="round" />
          {[0.12, 0.3, 0.5, 0.7, 0.88].map((u, i) => { const x = 110 + 450 * u, y = 470 + 260 * u * (1 - u); return <ellipse key={i} cx={x} cy={y + 16} rx={15} ry={7} fill="#86A25A" stroke="#1B1611" strokeWidth={3} transform={`rotate(${i % 2 ? 40 : -40} ${x} ${y + 16})`} />; })}
          {[110, 560].map((x) => <circle key={x} cx={x} cy={466} r={10} fill="#6B4320" stroke="#1B1611" strokeWidth={4} />)}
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
/* The camera stands out in the yard, a little above head height, and looks ACROSS at the row: each jar is a step further
   along the wall and a step higher in the picture, so all six mouths show and the eye can count them. (Low and along the
   row, as it was, the six merged into one jagged white wall.) The jars are kit drawings on the 3D floor. */
const C4A: Cam3 = {pos: [0.15, 1.85, 1.75], target: [-3.78, 0.3, -1.5], fov: 54}, C4B: Cam3 = {pos: [-0.1, 1.85, 1.5], target: [-3.78, 0.3, -1.48], fov: 54};
const V26 = 'Now there were six water pots of stone set there after the Jews\' way of purifying, containing two or three metretes apiece.';
export const SixJars: React.FC<{t: number}> = ({t}) => {
  const cam = mixCam(C4A, C4B, span(t, CUT.s4, CUT.s5 + 0.3));
  // the count: one number ON each jar, from the near jar back (he counts as we look along them)
  const order = [5, 4, 3, 2, 1, 0], step = (T.jars1 - T.six1 + 0.25) / 6;
  return (
    <Stage t={t} cam={cam} preset={CLOUDY} kind="overcast" grade="exile" seed="c4" set={<CanaYard t={t} jars={false} />} things={jarThings()}>
      <Over>
        {order.map((j, i) => { const p = projectPoint(cam, [JARS[j][0], 0.34, JARS[j][2]]);
          return <CountPop key={j} x={p.x} y={p.y} n={i + 1} at={T.six1 - 0.05 + i * step} t={t} s={mix(1.25, 0.9, i / 5)} />; })}
      </Over>
      <VerseCard refText="JOHN 2:6" text={V26} words={wordsC} from={T.six1 - 0.05} to={T.jars1 + 0.3} at={CUT.s4 + 0.1} until={CUT.s5} y={0.215 * 1920} note="WORLD ENGLISH BIBLE" t={t} />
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
    <Stage t={t} cam={bg} preset={CLOUDY} kind="overcast" grade="exile" seed="c5" set={<CanaYard t={t} jars={false} />} particles={null}>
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
  /* he stands so that his hands and the skin are in the middle of the picture (they were down under YouTube's title) */
  const k = span(t, CUT.s6, CUT.s7), S = {x: 500, y: 1520, k: 1.6}, AT: [number, number] = [0, -345];
  const bg = mixCam({pos: [0.4, 1.5, 3.0], target: [1.6, 1.2, -2.5], fov: 30}, {pos: [0.5, 1.5, 2.9], target: [1.6, 1.2, -2.5], fov: 30}, k);
  const shake = Math.sin(t * 7) * 3 * c01((t - CUT.s6 - 0.1) / 0.3);
  /* the skin is turned over until its neck (the spout) points straight down. The skin's middle is held at AT; the tip
     of the neck is at (-133, -31) from the middle before it is turned. The last drop hangs there, then falls from THERE. */
  const tilt = mix(-50, -128, ease((t - CUT.s6) / 0.45)), a = (tilt * Math.PI) / 180;
  const nx = -133 * Math.cos(a) + 31 * Math.sin(a), ny = -133 * Math.sin(a) - 31 * Math.cos(a);
  const tipX = S.x + shake + (AT[0] + nx) * S.k, tipY = S.y + (AT[1] + ny) * S.k;
  const hang = c01((t - (T.out - 0.25)) / 0.25), drop = t - T.out, dy = drop > 0 ? 0.5 * 9.8 * 400 * S.k * drop * drop : 0;
  return (
    <Stage t={t} cam={bg} preset={CLOUDY} kind="overcast" grade="exile" seed="c6" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <g transform={`translate(0 ${mix(0, -16, k)})`}>
          <Lit2 x={S.x} y={S.y} k={S.k} kind="overcast" height={60} close>
            <KitHeld id="wineskin" look={SB.look} build={SB.build} heightK={SB.heightK} headW={SB.headW} x={S.x + shake} y={S.y} scale={S.k} t={t} seed={31} tilt={tilt} at={AT}
              autoPose={false} darts={false} acting={[[-1, 'concern'], [T.out, 'worried']] as never} lookX={0.25} lookY={0.75} pitch={0.18} />
          </Lit2>
          {hang > 0 && dy < 700 && <path transform={`translate(${tipX.toFixed(1)} ${(tipY + 6 + dy).toFixed(1)}) scale(${(0.5 + 0.5 * hang).toFixed(2)})`} d="M 0 -16 Q 11 2 9 10 Q 6 20 0 20 Q -6 20 -9 10 Q -11 2 0 -16 Z" fill={WINE.body} stroke="#1B1611" strokeWidth={3} />}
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
  /* side by side and turned to each other: she stood in front of Him and covered half His face. Both whole heads are in the
     picture, hers a little lower (she is shorter), and her speaking hand is above the caption band. */
  const M = {x: 268, y: 1570, k: 1.3}, J = {x: 792, y: 1570, k: 1.4};
  const toJars = ease((t - (T.noWine + 0.2)) / 0.35);
  /* her open hand comes up as she tells Him (it lands on "They"), and stays: an appeal, not a demand */
  const tell = ease((t - (T.they - 0.4)) / 0.4);
  return (
    <Stage t={t} cam={bg} preset={CLOUDY} kind="overcast" grade="exile" seed="c7" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <g transform={`translate(540 760) scale(${z}) translate(-540 -760)`}>
          <Lit2 x={J.x} y={J.y} k={J.k} kind="overcast" height={60} close>
            <LampRig look={JESUS} x={J.x} y={J.y} scale={J.k} t={t} seed={11} holy autoPose={false} darts={false}
              acting={[[-1, 'peaceful'], [T.noWine, 'solemn', 0.6]] as never} turn={-0.38 + 0.1 * toJars} lookX={-0.85 + 0.2 * toJars} lookY={0.1 + 0.3 * toJars} {...rigProps(HANDS)} />
          </Lit2>
          <Lit2 x={M.x} y={M.y} k={M.k} kind="overcast" height={60} close>
            <LampRig look={MARY} x={M.x} y={M.y} scale={M.k} t={t} seed={12} holy autoPose={false} darts={false}
              acting={[[-1, 'concern']] as never} turn={0.42} lookX={0.9} lookY={-0.1} viseme={visemeAt(t, T.they - 0.02, T.noWine + 0.3, true)}
              hands={{l: [-92, -240], r: [mix(96, 128, tell), mix(-250, -338, tell)]}} handShape={{l: 'relaxed', r: tell > 0.4 ? 'palmUp' : 'relaxed'}} />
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
  /* a medium close shot: His whole gesture is in the picture and above the caption band (the hand was under the caption and
     touched the frame edge; a dark shoulder blob at the bottom is gone) */
  const k = span(t, CUT.s8, CUT.s9), J = {x: 640, y: 1650, k: 1.75};
  const bg = mixCam({pos: [-1.0, 1.2, 3.2], target: [-2.4, 1.6, -3.0], fov: 30}, {pos: [-1.0, 1.2, 3.0], target: [-2.4, 1.6, -3.0], fov: 30}, k);
  const lift = ease((t - (T.fill - 0.3)) / 0.35) * (1 - ease((t - (T.water + 0.5)) / 0.4));
  const z = mix(1.0, 1.06, k);
  return (
    <Stage t={t} cam={bg} preset={CLOUDY} kind="overcast" grade="exile" seed="c8" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <g transform={`translate(600 760) scale(${z}) translate(-600 -760)`}>
          <Lit2 x={J.x} y={J.y} k={J.k} kind="overcast" height={60} close>
            <LampRig look={JESUS} x={J.x} y={J.y} scale={J.k} t={t} seed={11} holy autoPose={false} darts={false}
              acting={[[-1, 'peaceful']] as never} turn={-0.3} lookX={-0.7} lookY={0.15} viseme={visemeAt(t, T.fill - 0.02, T.water + 0.3, true)}
              hands={{l: [mix(-92, -198, lift), mix(-226, -352, lift)], r: [92, -226]}} handShape={{l: lift > 0.4 ? 'palmUp' : 'relaxed', r: 'relaxed'}} />
          </Lit2>
        </g>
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
        <g transform={`translate(540 1000) scale(${z}) translate(-540 -1000)`}>
          <YardFloor wallY={150} seed={3} />
          <JarMouth t={t} fill={fill} pour={pour} cy={980} R={430} />
        </g>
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
  /* everything that matters is ABOVE the caption band: the jar's mouth at 58 % of the height, and the red dipper lifted to
     47 % (they were at 79 % and behind the caption). The jar stands a step nearer the camera than he does; the younger
     servant a few steps behind, smaller, his feet higher on the floor. */
  const S = {x: 560, y: 1560, k: 1.5}, A = {x: 196, y: 1300, k: 1.0}, Jr = {x: 852, y: 1620, k: 1.74};
  const jarTop = Jr.y - 288 * Jr.k, mrx = 82.8 * Jr.k, mry = 18.2 * Jr.k;
  const hx = mix(165, 150, up), hy = mix(-300, -440, up);
  const handX = S.x + hx * S.k, handY = S.y + hy * S.k, js = 0.46 * S.k, jb = juglet.baseFor(handX, handY, 8, js);
  const z = mix(1.0, 1.06, k);
  return (
    <Stage t={t} cam={bg} preset={AFTERNOON} seed="c10" set={<CanaYard t={t} jars={false} />} particles={null}>
      <Over>
        <g transform={`translate(540 800) scale(${z}) translate(-540 -800)`}>
          <Lit2 x={A.x} y={A.y} k={A.k}>
            <LampRig {...SA} x={A.x} y={A.y} scale={A.k} t={t} seed={21} autoPose={false} acting={[[-1, 'neutral'], [T.wine3 + 0.25, 'awe']] as never} turn={0.3} lookX={0.8} lookY={0.25} {...rigProps(HANDS)} />
          </Lit2>
          <Lit2 x={S.x} y={S.y} k={S.k} close>
            <LampRig {...SB} x={S.x} y={S.y} scale={S.k} t={t} seed={31} autoPose={false} darts={false}
              acting={[[-1, 'neutral'], [T.wine3, 'awe']] as never} turn={0.3} lookX={0.75} lookY={mix(0.75, 0.4, up)} pitch={mix(0.14, 0.06, up)}
              hands={{l: [-96, -222], r: [hx, hy]}} handShape={{l: 'relaxed', r: 'grip'}} />
          </Lit2>
          <KitProp id="stoneJar" x={Jr.x} groundY={Jr.y} k={Jr.k} />
          {/* the jar is full of wine now */}
          <ellipse cx={Jr.x} cy={jarTop} rx={mrx * 0.9} ry={mry * 0.8} fill={WINE.deep} stroke="#1B1611" strokeWidth={4} />
          <ellipse cx={Jr.x - 14} cy={jarTop - 2} rx={mrx * 0.64} ry={mry * 0.44} fill={WINE.body} opacity={0.85} />
          {/* the dipper comes up OUT of the jar: what is still below the rim is hidden by the jar's own wall */}
          <clipPath id="c10dip"><rect x={0} y={-200} width={1080} height={jarTop + 200} /><ellipse cx={Jr.x} cy={jarTop} rx={mrx * 0.9} ry={mry * 0.8} /></clipPath>
          <g clipPath="url(#c10dip)">
            {up > 0.05 && <Stream t={t} x0={jb[0]} y0={jb[1]} x1={jb[0] - 4} y1={jarTop + 2} w={5 * S.k * (1 - 0.5 * up)} on={c01((up - 0.05) / 0.35)} redAt={-1} fall={0.2} seed={6} />}
            <Juglet x={jb[0]} y={jb[1]} tilt={8} s={js} wine={1} />
          </g>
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
  const k = span(t, CUT.s11, CUT.s12), S = {x: 520, y: 1850, k: 2.0};
  const bg = mixCam({pos: [3.2, 1.5, 2.6], target: [0.6, 1.3, -2.6], fov: 30}, {pos: [3.1, 1.5, 2.4], target: [0.6, 1.3, -2.6], fov: 30}, k);
  const sip = ease((t - (T.tasted - 0.35)) / 0.35) * (1 - ease((t - (T.tasted + 0.55)) / 0.3));
  const cup = heldKit('cup', {t, side: 'r'});
  return (
    <Stage t={t} cam={bg} preset={AFTERNOON} seed="c11" set={<CanaYard t={t} />} particles={null}>
      <Over>
        <Lit2 x={S.x} y={S.y} k={S.k} close>
          <LampRig {...STW} x={S.x} y={S.y} scale={S.k} t={t} seed={41} autoPose={false} darts={false}
            acting={[[-1, 'neutral'], [T.tasted + 0.45, 'surprised'], [T.tasted + 0.9, 'awe']] as never} turn={0.1} lookY={0.3 * sip} pitch={-0.06 * sip}
            {...(cup ? {...rigProps(cup.plan), hold: cup.hold} : {})} hands={{l: [-96, -222], r: [mix(128, 40, sip), mix(-345, -500, sip)]}} handShape={{l: 'relaxed', r: 'grip'}} />
        </Lit2>
      </Over>
    </Stage>
  );
};
export const GoodWine: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s12, CUT.s13), z = mix(1.0, 1.08, k);
  const bg = mixCam({pos: [3.6, 1.5, 2.8], target: [0.8, 1.25, -2.6], fov: 32}, {pos: [3.5, 1.5, 2.6], target: [0.8, 1.25, -2.6], fov: 32}, k);
  const S = {x: 352, y: 1880, k: 1.95}, G = {x: 726, y: 1840, k: 1.86};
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
   From above, along the row: SIX jars, every one full of red wine to the brim, the picture pulling back from the nearest to
   show them all. (It was a high wide shot of the whole wedding: thirteen people stacked in one pile of heads, His mother in
   front of His face, and the jars hidden behind them. The question is about the wine, so the picture is the wine. It
   answers the shot "to the brim": the same look down into a jar, now red, now six.)
   ===================================================================================================================== */
const ROW13: [number, number, number][] = [[472, 214, 78], [490, 318, 97], [512, 447, 121], [538, 608, 151], [570, 808, 189], [606, 1058, 236]];
export const WhySoMuch: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s13, CUT.s14 + 0.2), z = mix(1.16, 1.0, k);
  return (
    <SceneWrapper t={t} seed="c13" grade="neutral" particles="dust" vignette={0.24} grain={0.03} light={{color: '#FFD9A0', angle: 60, strength: 0.3}} background="#B99A6E">
      <AbsoluteFill><Over>
        <g transform={`translate(560 700) scale(${z}) translate(-560 -700)`}>
          <YardFloor warm wallY={96} seed={5} />
          {/* the side wall the jars stand along (its face in shade: the low sun is behind it), and its shadow on the floor */}
          <path d="M -40 -40 L 214 -40 L 252 96 L 10 1500 L -40 1760 Z" fill="#A88E66" stroke="#1B1611" strokeWidth={7} strokeLinejoin="round" />
          {[0.3, 0.62].map((u, i) => <path key={i} d={`M ${252 * u - 20} ${-40 + 136 * u} L ${-40 + 20 * u} ${1500 * u + 120}`} stroke="#8A7450" strokeWidth={5} opacity={0.5} />)}
          <path d="M 252 96 L 900 96 L 560 1960 L -40 1960 L -40 1760 L 10 1500 Z" fill="#2A1C12" opacity={0.3} />
          <path d="M 900 96 L 930 96 L 600 1960 L 560 1960 Z" fill="#2A1C12" opacity={0.14} />
          {ROW13.map(([x, y, R], i) => <JarTop key={i} t={t} cx={x} cy={y} R={R} wine seed={i} fill={1} />)}
        </g>
      </Over></AbsoluteFill>
    </SceneWrapper>
  );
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
    <Stage t={t} cam={cam} preset={SUNSET} seed="c14" set={<CanaYard t={t} jars={false} />} people={people} things={jarThings({wine: true, t})}>
      <Label text="JOHN 2:11" at={CUT.s14 + 0.15} until={CUT.s15} x={300} y={300} anchor="middle" size={54} t={t} />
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
const HILLS: LandscapeSpec = {land: 'judeanHills', seed: 4, want: 'floor', season: 'equinox', month: 3, sunHour: 17.4, heading: 20, air: 'clear', wind: 'breeze', f: 4000, horizon: 1150,
  clouds: [{kind: 'cumulus', cover: 0.16, seed: 5}]};
type LCtx = Parameters<NonNullable<React.ComponentProps<typeof LandscapeShot>['extra']>>[0];
const hillsExtra = (c: LCtx) => {
  const r = riseAhead(c, {zMin: 160, zMax: 1500});
  return [...terraceThings(c, {zMin: 60, zMax: 1400, every: 7}), ...villageThings(c, {X: r.X + 30, Z: r.Z * 0.9, n: 22, spreadX: 70, spreadZ: 40, seed: 3})];
};
/** THE HILLS FLOW WITH WINE. Streams of wine that start high on the slopes facing us and run DOWN them the way water finds
    its way: each follows the steepest way down the land's own height map, and widens as it comes nearer. They are cut into
    short pieces, each drawn at its own distance, so a nearer hill hides the part of a stream behind it. The glints on them
    travel downhill. (Before, the "flow" was only a pink tint over the picture: nothing could be seen to flow.) */
const wineStreams = (c: LCtx, t: number): LandThing[] => {
  const out: LandThing[] = [], camH = c.view.camH ?? 1.7, f = c.view.f, cx = c.view.cx ?? 540;
  type Pt = {x: number; y: number; k: number; Z: number; ok: boolean};
  const at = (x: number, Z: number): Pt => { const X = ((x - cx) * Z) / f, sp = c.spot(X, Z); return {x: sp.x, y: sp.y, k: sp.k, Z, ok: canSee(c.land, camH, X, Z)}; };
  /* one path, cut into short pieces that are each drawn at their own distance (a nearer rise hides what is behind it). No ink
     edge: an edge on every piece made a chain of beads, and with square ends a stepped saw edge */
  const draw = (pts: Pt[], id: string, wm: number, wMin: number, wMax: number) => {
    for (let a = 0; a < pts.length - 1; a += 4) {
      // the visible part of this piece (a stream goes out of sight behind a rise and comes back below it)
      const all = pts.slice(a, a + 6); let run: Pt[] = [], cur: Pt[] = [];
      for (const q of all) { if (q.ok) { cur.push(q); if (cur.length > run.length) run = cur; } else cur = []; }
      if (run.length < 2) continue;
      const m = run[Math.floor(run.length / 2)], w = Math.max(wMin, Math.min(wMax, wm * m.k));
      const d = 'M ' + run.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L ');
      out.push({Z: m.Z, el: <g key={`${id}-${a}`} fill="none" strokeLinejoin="round">
        <path d={d} stroke={WINE.body} strokeWidth={w} strokeLinecap="round" />
        <path d={d} stroke={WINE.hi} strokeWidth={Math.max(1.2, w * 0.14)} strokeLinecap="round" strokeDasharray={`${(w * 0.7 + 5).toFixed(1)} ${(w * 2.4 + 14).toFixed(1)}`} strokeDashoffset={(-t * (34 + w * 1.6)).toFixed(1)} opacity={0.6} transform={`translate(${(-w * 0.2).toFixed(1)} 0)`} />
      </g>});
    }
  };
  const FAR = [-430, -250, -70, 110, 290, 440];
  const tops = FAR.map((px) => riseAhead(c, {x: (px * 400) / f, zMin: 140, zMax: 1500}).Z * 0.9);
  /* the river in the valley: it winds toward us and leaves the picture at the bottom left */
  const ZR0 = Math.min(...tops) * 0.42, ZR1 = 7.5, N = 420;
  const riverX = (u: number) => cx + 40 + 150 * Math.sin(u * 5.2 + 0.5) * (0.35 + 0.65 * u) - 330 * u * u;
  const riverZ = (u: number) => ZR0 * Math.pow(ZR1 / ZR0, u);
  /* six streams run straight down the slopes that face us, each with its own small wander; where a rise hides the ground
     the stream is out of sight, as a real one would be */
  FAR.forEach((px, si) => {
    const Z0 = tops[si] / 0.9 * 0.975, Z1 = ZR0 * 0.8, n = 160, pts: Pt[] = [];
    for (let i = 0; i <= n; i++) {
      const v = i / n;
      pts.push(at(cx + px + Math.sin(v * 13 + si * 2.1) * 30 * Math.min(1, v * 4) + Math.sin(v * 31 + si) * 7, Z0 * Math.pow(Z1 / Z0, v)));
    }
    draw(pts, `s${si}`, 2.6, 7, 18);
  });
  const river: Pt[] = [];
  for (let i = 0; i <= N; i++) { const u = i / N; river.push(at(riverX(u), riverZ(u))); }
  draw(river, 'r', 4.5, 12, 58);
  return out;
};
const V913 = 'Behold, the days come... and sweet wine will drip from the mountains, and flow from the hills.';
/** the evening light warms a little when the wine comes (a light change, not a filter that makes the picture: the streams do that) */
const WineLight: React.FC<{t: number}> = () => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect width={1080} height={1920} fill="#FF9A70" opacity={0.08} style={{mixBlendMode: 'screen'}} />
    </svg>
  </AbsoluteFill>
);
export const ThePromise: React.FC<{t: number}> = ({t}) => {
  const times = spectacleTimes(PROMISE);
  const k = span(t, CUT.s15, CUT.s16), z = mix(1.0, 1.13, k);
  const land = (wine: boolean) => (
    <AbsoluteFill style={{transform: `scale(${z})`, transformOrigin: '50% 60%'}}>
      <LandscapeShot t={t} spec={HILLS} extra={(c) => [...hillsExtra(c), ...(wine ? wineStreams(c, t) : [])]} />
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
/* All three stand on the 3D floor (so their feet, sizes and shadows agree), placed from the PICTURE (`floorAt`): Jesus in the middle,
   Peter behind His right shoulder and young John behind His left, both whole faces inside the frame and above the caption
   band, turned to Him. (The disciples' faces were cut by both frame edges and lay under the captions.) */
const C16A: Cam3 = {pos: [-0.88, 1.5, 2.2], target: [-0.9, 0.61, -3.5], fov: 58}, C16B: Cam3 = {pos: [-0.88, 1.5, 1.98], target: [-0.9, 0.63, -3.5], fov: 58};
const AT16 = {jesus: floorAt(C16A, 548, 548), peter: floorAt(C16A, 170, 372), john: floorAt(C16A, 908, 372)};
export const ThatDay: React.FC<{t: number}> = ({t}) => {
  const k = span(t, CUT.s16, CUT.s17), cam = mixCam(C16A, C16B, k);
  const look = ease((t - (T.day - 0.25)) / 0.3);
  const d = (id: string, lk: typeof PETER, pos: V3, seed: number, turn: number, height: number): P3 => ({id, pos, height, draw: (p) => <LampRig {...p} look={lk} t={t + seed * 0.1} seed={seed} holy shadow={false} autoPose={false} darts={false}
    acting={[[-1, 'wonder']] as never} turn={turn} lookX={turn * 2.2} lookY={-0.12} {...rigProps(HANDS)} />});
  const people: P3[] = [
    d('peter', PETER, AT16.peter, 71, 0.36, 1.74), d('john', JOHN, AT16.john, 73, -0.36, 1.68),
    {id: 'jesus', pos: AT16.jesus, draw: (p) => <LampRig {...p} look={JESUS} t={t} seed={11} holy shadow={false} autoPose={false} darts={false}
      acting={[[-1, 'peaceful'], [T.day, 'gentle', 0.6]] as never} turn={0.22 * (1 - look)} lookX={0.6 * (1 - look)} lookY={0} {...rigProps(HANDS)} />},
  ];
  /* the camera is at eye height and looks at the house door, which is hidden behind Him: all three heads have plain wall
     behind them (the top of the wall is above His hair; no pole, lamp stand or door edge stands behind a head) */
  return <Stage t={t} cam={cam} preset={SUNSET} seed="c16" set={<CanaYard t={t} jars={false} lamps={false} awning={false} />} people={people} dim={0.5} close />;
};

/* =====================================================================================================================
   SHOTS 17 and 18 · 42.6 - 48.7 s · FAR TOO MUCH, THE COUNT  ·  "That's why He made far too much wine. Six jars, six to
   nine hundred bottles."
   The guess comes back: the little table with its three jugs. On "made" the six stone jars slide in beside it, towering.
   Then the sum, and the bottles stack up from the floor (600 dark, the next 300 pale: the range), the total landing on
   "nine hundred". The last frame hands back to frame 0 (the stone jar).
   ===================================================================================================================== */
const BOARD_BG = '#DDE2E5';
const Board: React.FC<{t: number; seed: string; children: React.ReactNode; over?: React.ReactNode; floorY?: number}> = ({t, seed, children, over, floorY = 1120}) => (
  <SceneWrapper t={t} seed={seed} grade="neutral" particles={null} vignette={0.22} grain={0.03} light={{color: '#F2F4F6', angle: 110, strength: 0.25}} background={BOARD_BG}>
    <AbsoluteFill><Over>
      <rect width={1080} height={1920} fill={BOARD_BG} />
      <rect y={floorY} width={1080} height={1920 - floorY} fill="#BAC2C7" /><rect y={floorY - 4} width={1080} height={10} fill="#9AA5AB" />
      {children}
    </Over></AbsoluteFill>
    {over}
  </SceneWrapper>
);
export const FarTooMuch: React.FC<{t: number}> = ({t}) => {
  /* the three jugs of the guess on the left; on "made" the six stone jars slide in beside them, in two rows of three, towering.
     All of it sits between 36 % and 58 % of the height and inside the side margins (jugs and jars were cut by both frame
     edges and the jars stood in the caption band). */
  const slide = ease((t - (T.made2 - 0.2)) / 0.55), z = mix(1.07, 1.0, span(t, CUT.s17, CUT.s18)), off = mix(1150, 0, slide);
  const back = [470, 668, 866], front = [372, 574, 776];
  return (
    <Board t={t} seed="c17" floorY={960} over={<>
      <Label text="GUESS" at={CUT.s17 + 0.1} until={CUT.s18} x={152} y={905} anchor="middle" size={50} t={t} />
      <Label text="WHAT JOHN COUNTED" at={T.made2 + 0.25} until={CUT.s18} x={610} y={610} anchor="middle" size={48} t={t} />
    </>}>
      <g transform={`translate(500 900) scale(${z}) translate(-500 -900)`}>
        {back.map((x, i) => <KitProp key={`b${i}`} id="stoneJar" x={x + off} groundY={1000} k={0.96} seed={i} />)}
        {front.map((x, i) => <KitProp key={`f${i}`} id="stoneJar" x={x + off * 1.06} groundY={1112} k={1.12} seed={i + 3} />)}
        {[0, 1, 2].map((i) => <KitProp key={i} id="jug" x={76 + i * 64} groundY={1104 + (i % 2) * 8} k={1.12} seed={i} />)}
      </g>
    </Board>
  );
};
export const TheCount: React.FC<{t: number}> = ({t}) => {
  const n = 900 * ease((t - (T.six3 - 0.05)) / (T.hundred + 0.25 - T.six3));
  return (
    <Board t={t} seed="c18" floorY={1140} over={<>
      <Label text="6 JARS × 20 TO 30 GALLONS" at={T.six2 - 0.02} until={CUT.end + 1} x={540} y={214} anchor="middle" size={52} t={t} />
      {/* at its smallest allowed size this line is 871 px wide: x 488 is the one place where it clears both the left margin and YouTube's buttons */}
      <KeyWord text="600-900 BOTTLES" x={488} at={T.nine - 0.02} until={CUT.end + 1} y={0.68 * 1920} size={64} motion="grow" t={t} />
    </>}>
      {/* the six jars of the sum stand on a shelf line (they hung in the air above the floor) */}
      <rect x={96} y={498} width={888} height={12} rx={6} fill="#9AA5AB" stroke="#1B1611" strokeWidth={3} />
      {[0, 1, 2, 3, 4, 5].map((i) => <KitProp key={i} id="stoneJar" x={196 + i * 138} groundY={498} k={0.66} seed={i} shadow={false} />)}
      {/* the wall of bottles: 50 across, bigger than before (each bottle is still small: the point is how MANY) */}
      <BottleWall x={96} y={1118} cols={50} n={n} s={0.56} gap={16.5} />
    </Board>
  );
};

export const SHOT_NAMES = ['the wine appears', 'the red dipper', 'the guess', 'six stone jars', 'one jar', 'no wine', 'his mother', 'fill the jars', 'to the brim',
  'drawn out', 'he tastes', 'the good wine', 'why so much', 'a sign', 'the promise', 'that day', 'far too much', 'the count'];
void JarMouth; void CountPop; void lightPlan; void JarTop;
