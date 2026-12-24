/* THE PROCESSION WALK, SEEN (top-tier task 4, second round, 2026-12-24).

   A procession, a burial, mourners behind a bier walk the plain style `procession` (src/engine/motion/Gait.ts). This page
   puts it on screen, ten seconds, the way a NEW video can use it today:

     row 1  a calm walk (`style: 'normal'`), the man faces the camera and is moved across by the planned walk
     row 2  the same man, `style: 'procession'`
     row 3  a funeral line: three mourners (`castPerson({role: 'mourner'})`: a torn neckline, bare feet, the mantle over
            the head, dust), one behind the other, each out of step with the next (`followRoute`). The first and the
            last walk `procession`; the woman walks `grief` (head bowed) at the same speed. Each walk is planned on that
            person's own leg length (`figureFit`), as the crowd planner does it
     row 4  the procession walk from the side. A side view needs the owner's yes for turned bodies (`yaw`), so it is here
            only to show the step; a new video cannot use it yet.

   MEASURED on the planned walk (this figure's legs are about two thirds of a real person's, so at a real rhythm it covers
   less ground): calm = a step every 16 frames, 0.71 m a second; procession = a step every 21 frames (84 a minute), 0.37 m
   a step, 0.51 m a second, the arms still. Three metres take about six seconds.

   WHY THERE IS NO SLOWER WALK. This page was first built for a mood `solemn` (66 steps a minute, 0.32 m a second). In the
   picture the walk check called every such walker SLOW-MO and GLIDE, and under a long robe he read as a figure sliding.
   The older style `procession` passes the same check, so `solemn` was taken out again.

   Checks:  GL=angle node tools/probe_scene.mjs ProcessionWalkTest --every 1
            npx tsx tools/qa_walk.ts out/qa/ProcessionWalkTest_probe.json      (no planted foot may slide; no SLOW-MO, no GLIDE)  */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampstandStyle, LampRig, lampLook} from '../../../engine/Lampstand';
import {planRoute, routeAt, locoRig, followRoute, type Route} from '../../../engine/motion/Locomotion';
import {PETER_GOSPEL} from '../../../lore/loreCast';
import {castPerson, castRig} from '../../../characters/Casting';
import {figureFit} from '../../../characters/Proportions';

const INK = '#1B1611';
const S = 0.5;
const ROWS = [480, 950, 1420, 1890];
export const PROCESSION_WALK_FRAMES = 300;

const CALM = planRoute({t0: 0.3, x0: -260, legs: [{to: 3200, style: 'normal'}]});
const PROC = planRoute({t0: 0.3, x0: -60, legs: [{to: 3200, style: 'procession'}]});

const mourner = (sex: 'm' | 'f', age: number, seed: number) => castRig(castPerson({era: 'herodianJudea', sex, age, seed, role: 'mourner'}));
const M1 = mourner('m', 52, 31), M2 = mourner('f', 36, 47), M3 = mourner('m', 27, 58);
// a cast person is a little taller or shorter than the average figure: plan each walk on that person's own leg
const fit = (r: {age: number; heightK: number}) => figureFit({age: r.age, heightK: r.heightK});
const LEAD = {t0: 0.3, x0: 420, legs: [{to: 3600, style: 'procession' as const, maxStep: 150 * fit(M1)}], legU: 236 * fit(M1)};
const WALK1 = planRoute({...LEAD, seed: 4});
const WALK2 = followRoute(LEAD, {gap: 300, lag: 0.35, style: 'grief', legU: 236 * fit(M2), seed: 9});
const WALK3 = followRoute(LEAD, {gap: 600, lag: 0.6, style: 'procession', legU: 236 * fit(M3), seed: 14});

// one seed per row: the walk check follows a PERSON by seed and robe; three figures with one seed would be one person to it
const Walker: React.FC<{route: Route; t: number; gy: number; rig: Record<string, unknown>; seed: number; side?: boolean}> = ({route, t, gy, rig, seed, side}) => {
  const f = routeAt(route, t, side ? {sideYaw: 68} : {});
  const r = locoRig(f, {scale: S, groundY: gy, front: !side});
  return <LampRig look={lampLook(PETER_GOSPEL)} t={t} seed={seed} pose="idle" autoPose={false} weight={false} {...r} {...rig} life={{...r.life}} />;
};
// the labels sit in the 65 px between the row above's ground and this row's heads
const Row: React.FC<{gy: number; a: string; b: string; children: React.ReactNode}> = ({gy, a, b, children}) => (
  <g>
    <rect x={0} y={gy} width={1080} height={30} fill="#B89F74" />
    <line x1={0} y1={gy} x2={1080} y2={gy} stroke="#5A4A38" strokeWidth={3} />
    {children}
    <text x={28} y={gy - 410} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={25} fill={INK}>{a}</text>
    <text x={28} y={gy - 386} fontFamily="Montserrat, Arial" fontWeight={600} fontSize={19} fill="#4A4036">{b}</text>
  </g>
);

export const ProcessionWalkTest: React.FC = () => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const peter = {look: lampLook(PETER_GOSPEL)};
  return (
    <AbsoluteFill style={{background: '#EFE3C8'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920">
        <LampstandStyle>
          <Row gy={ROWS[0]} a="A calm walk" b="a step every 16 frames, 0.71 m a second">
            <Walker route={CALM} t={t} gy={ROWS[0]} rig={peter} seed={3} />
          </Row>
          <Row gy={ROWS[1]} a="The same man in a procession" b="style 'procession': a step every 21 frames, 0.51 m a second, the arms still">
            <Walker route={PROC} t={t} gy={ROWS[1]} rig={peter} seed={5} />
          </Row>
          <Row gy={ROWS[2]} a="A funeral line: three mourners" b="torn neckline, bare feet, covered head, dust  ·  the woman walks 'grief'  ·  nobody in step">
            <Walker route={WALK3} t={t} gy={ROWS[2]} rig={M3} seed={58} />
            <Walker route={WALK2} t={t} gy={ROWS[2]} rig={M2} seed={47} />
            <Walker route={WALK1} t={t} gy={ROWS[2]} rig={M1} seed={31} />
          </Row>
          <Row gy={ROWS[3]} a="The procession walk from the side" b="needs the yes for turned bodies: shown for the step only">
            <Walker route={PROC} t={t} gy={ROWS[3]} rig={peter} seed={7} side />
          </Row>
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};
