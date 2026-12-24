/* FEET PLANTED IN DEPTH (top-tier task 4, second round, 2026-12-24).

   Until today a planned walk could plant its feet only ACROSS the picture. On a walk toward the lens or away from it the
   feet were drawn where the body is, so the planted foot travelled with the body (the walk check: CARRIED; with bare legs
   a FAIL; the rule was "frame such a walk from the knees up"). `locoRig(f, {place})` now draws each foot at its own floor
   point, seen through the shot's own camera (`routePlace3`, src/engine/motion/WalkPlace3.ts).

   Part 1 (frames 0 to 284), a camera that stands still, three men walk straight at it over a floor with a line every
   half metre:
       left    TODAY: the feet step in place and ride with the body (what finished videos do)
       middle  NEW: the same man, each foot on its own floor point
       right   NEW: a man in a long robe (the hem follows the nearer foot down)
   Part 2 (frames 285 to 569), a camera that rises and moves in while two people cross the floor at an angle: a robed man
   comes toward the lens, a bare-legged man goes away from it (`back`). Both planted.

   Checks:  GL=angle node tools/probe_scene.mjs DepthWalkTest --every 1
            npx tsx tools/qa_walk.ts out/qa/DepthWalkTest_probe.json
   The left man of part 1 must be named CARRIED and FAIL (he is the fault, kept on the page on purpose: 5.1 px a frame);
   nobody else may slide (measured: 0.1 to 0.2 px a frame). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Stylized3DEnvironment, InkBox, camPath, type Cam3, type V3, type Char3} from '../../../engine/Stylized3DEnvironment';
import {LampstandStyle, LampRig, lampLook} from '../../../engine/Lampstand';
import {planRoute, routeAt, locoRig, type Route} from '../../../engine/motion/Locomotion';
import {routePlace3, lineAt} from '../../../engine/motion/WalkPlace3';
import {FISHERMAN, PETER_GOSPEL} from '../../../lore/loreCast';
import type {Look} from '../../../characters/Person';

const INK = '#1B1611';
const SEG = 285;
export const DEPTH_WALK_FRAMES = SEG * 2;

type Lane = {id: string; from: V3; to: V3; look: Look; seed: number; mode: 'carried' | 'planted'; back?: boolean; t0?: number};
const len = (l: Lane) => Math.hypot(l.to[0] - l.from[0], l.to[2] - l.from[2]) * 400;
const routeOf = (l: Lane): Route => planRoute({t0: l.t0 ?? 0.4, x0: 0, legs: [{to: len(l), style: 'normal'}], seed: l.seed});

/* part 1: straight at a camera that stands still */
const CAM_1: Cam3 = {pos: [0, 1.6, 0.5], target: [0, 0.9, -8], fov: 46};
const LANES_1: Lane[] = [
  {id: 'today', from: [-1.0, 0, -11.8], to: [-1.0, 0, -6.3], look: FISHERMAN, seed: 21, mode: 'carried'},
  {id: 'bare', from: [0, 0, -11.8], to: [0, 0, -6.3], look: FISHERMAN, seed: 22, mode: 'planted'},
  {id: 'robe', from: [1.0, 0, -11.8], to: [1.0, 0, -6.3], look: PETER_GOSPEL, seed: 23, mode: 'planted'},
];
/* part 2: across the floor at an angle, under a camera that rises and moves in */
const camOf2 = (t: number): Cam3 => camPath(t, [{t: 0, pos: [2.2, 1.6, 0.6], target: [0, 0.9, -7.5], fov: 46}, {t: 9.5, pos: [3.0, 3.5, -0.4], target: [0, 0.5, -7.5], fov: 46}], 'inOut');
const LANES_2: Lane[] = [
  {id: 'toward', from: [-1.9, 0, -10.6], to: [0.3, 0, -5.6], look: PETER_GOSPEL, seed: 31, mode: 'planted'},
  {id: 'away', from: [1.3, 0, -5.2], to: [0.3, 0, -10.6], look: FISHERMAN, seed: 32, mode: 'planted', back: true, t0: 0.9},
];
const ROUTES_1 = LANES_1.map(routeOf), ROUTES_2 = LANES_2.map(routeOf);

const walker = (ln: Lane, route: Route, t: number, cam: Cam3): Char3 => {
  const at = lineAt(ln.from, ln.to), f = routeAt(route, t);
  return {id: ln.id, pos: at(f.x), render: (p) => {
    if (ln.mode === 'carried') {
      // what a finished video does today for a walk at the lens (the Forgive rebuild): the stage's one point, the feet
      // stepping almost in place
      const lr = locoRig(f, {scale: p.scale, groundY: p.y, originX: 0, front: true}), ft = lr.life.feet;
      const feet = {...ft, l: {...ft.l, fwd: ft.l.fwd * 0.1}, r: {...ft.r, fwd: ft.r.fwd * 0.1}, armL: ft.armL * 0.4, armR: ft.armR * 0.4, travel: 1};
      return <LampstandStyle><LampRig {...p} look={lampLook(ln.look)} t={t} seed={ln.seed} pose="idle" autoPose={false} weight={false} shadow={false}
        pitch={lr.pitch} headAdd={[lr.headAdd[0] * 0.1, lr.headAdd[1]]} life={{...lr.life, feet}} /></LampstandStyle>;
    }
    const lr = locoRig(f, {place: routePlace3(cam, at)});
    return <LampstandStyle><LampRig {...lr} turn={ln.back ? 0 : lr.turn} look={lampLook(ln.look)} t={t} seed={ln.seed} pose="idle" autoPose={false} weight={false} shadow={false}
      back={ln.back} life={{...lr.life}} /></LampstandStyle>;
  }};
};

/* a sand floor with a line across every half metre, so a foot that stays on its spot can be seen to stay */
const Floor: React.FC = () => (
  <>
    <InkBox pos={[0, -0.1, -10]} size={[26, 0.2, 44]} color="#CDB98E" kind="matte" edge={0} shadow={false} />
    {/* lines only where the walks are: far thin lines would flicker under the moving camera of part 2 */}
    {Array.from({length: 21}, (_, i) => <InkBox key={i} pos={[0, 0.012, -3.5 - i * 0.5]} size={[14, 0.024, i % 2 ? 0.03 : 0.06]} color={i % 2 ? '#B29C70' : '#93805A'} kind="matte" edge={0} shadow={false} />)}
  </>
);
const Cap: React.FC<{x: number; y: number; a: string; b?: string; c?: string}> = ({x, y, a, b, c = INK}) => (
  <g>
    <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={800} fontSize={34} fill={c} stroke="#F6EEDC" strokeWidth={7} paintOrder="stroke">{a}</text>
    {b && <text x={x} y={y + 38} textAnchor="middle" fontFamily="Montserrat, Arial" fontWeight={600} fontSize={25} fill="#3E352B" stroke="#F6EEDC" strokeWidth={6} paintOrder="stroke">{b}</text>}
  </g>
);

export const DepthWalkTest: React.FC = () => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig();
  const part = frame < SEG ? 0 : 1, t = (frame - part * SEG) / fps;
  const cam = part === 0 ? CAM_1 : camOf2(t);
  const lanes = part === 0 ? LANES_1 : LANES_2, routes = part === 0 ? ROUTES_1 : ROUTES_2;
  return (
    <AbsoluteFill style={{background: '#D8C4A2'}}>
      <Stylized3DEnvironment t={t} camera={cam} set={<Floor />} characters={lanes.map((l, i) => walker(l, routes[i], t, cam))}
        light={{bg: '#D8C4A2', fog: ['#D8C4A2', 16, 46], keyDir: [-0.5, 0.75, 0.45]}} />
      <AbsoluteFill>
        <svg width={1080} height={1920} viewBox="0 0 1080 1920">
          {part === 0 ? (
            <>
              <Cap x={540} y={150} a="A WALK STRAIGHT AT THE CAMERA" b="watch each foot against the floor lines" />
              <Cap x={170} y={1640} a="TODAY" b="feet ride with the body" c="#9E2B22" />
              <Cap x={540} y={1640} a="NEW" b="each foot on its spot" c="#1F6B3A" />
              <Cap x={910} y={1640} a="NEW" b="a long robe" c="#1F6B3A" />
            </>
          ) : (
            <>
              <Cap x={540} y={150} a="THE CAMERA RISES AND MOVES IN" b="one comes toward us, one goes away: both planted" />
            </>
          )}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
