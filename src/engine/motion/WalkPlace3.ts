/* A PLANNED WALK ON A 3D FLOOR, SEEN THROUGH THE SHOT'S OWN CAMERA (top-tier people, 2026-12-24, opt-in).

   The 2D people stand on the 3D floor: the stage projects each person's floor point through the camera and hands the rig
   {x, y, scale}. That is one point. A walker has three: the body and two feet. Until now the feet were drawn where the
   body is, so on any walk that goes toward the lens or away from it the planted foot travelled WITH the body (the walk
   check calls it CARRIED, and with bare legs it fails the draft).

   `routePlace3(cam, at)` gives `locoRig` the route as the camera sees it. Each foot is then projected from ITS OWN floor
   point, so a planted foot stays on its spot while the body comes on, whatever the camera does meanwhile.

     const at = lineAt([0, 0, -12], [0.6, 0, -3]);                 // the walk on the floor, metres: from, to
     const route = planRoute({t0: 1, x0: 0, legs: [{to: 3600, style: 'normal'}]});   // rig units along that line (400 = 1 m)
     const f = routeAt(route, t);
     characters = [{id: 'walker', pos: at(f.x), render: () =>
       <LampRig {...locoRig(f, {place: routePlace3(cam, at)})} look={...} t={t} pose="idle" autoPose={false} weight={false} />}]

   The render callback's own {x, y, scale} is not needed: `locoRig` returns the same place (plus the stairs' height).
   A walker who goes AWAY from the camera takes `back` on the rig. Check on the draft: probe every frame, then
   `npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json`: the planted feet must not slide and no line may say CARRIED.
   Proof page: comp `DepthWalkTest`. */
import {makeCamera, project, RIG_HEIGHT, type Cam3, type V3} from '../Stylized3DEnvironment';
import type {RoutePlace} from './Locomotion';

/** A straight walk on the floor: route x = 0 at `from`, running toward `to` (metres). 400 rig units = 1 m. */
export const lineAt = (from: V3, to: V3) => {
  const L = Math.hypot(to[0] - from[0], to[2] - from[2]) || 1, ux = (to[0] - from[0]) / L, uz = (to[2] - from[2]) / L;
  return (x: number): V3 => [from[0] + (ux * x) / 400, from[1], from[2] + (uz * x) / 400];
};

/** The route in the picture of THIS camera at THIS moment. `at(x)` = the floor point (metres) of the route's own x. */
export function routePlace3(cam: Cam3, at: (x: number) => V3): RoutePlace {
  const c = makeCamera(cam);
  return (x, up = 0) => {
    const p = at(x), y = p[1] + up / 400, a = project(c, [p[0], y, p[2]]), top = project(c, [p[0], y + 1.75, p[2]]);
    return {x: a.x, y: a.y, scale: Math.max(1e-6, a.y - top.y) / RIG_HEIGHT};
  };
}
