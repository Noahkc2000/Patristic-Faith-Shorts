/* "Why Santa comes at night": shots 4 to 14 (the house next door, the three bags' first two, the two weddings).
   Brief: docs/nicholas/build_brief.md. Each export is one shot, a React.FC<{t: number}> (t = seconds of the whole video).

   S4  NextDoor   6.98 - 8.60   wide at night: his lit window and, wall to wall, the low house with one weak lamp; a slow push
   S5  BareRoom   8.60 - 9.50   inside the low house: the father at the bare table, his forehead on his fists; three asleep
   S6  Tablet     9.50 - 12.02  the wax tablet, his hand closes ("sell"); the camera lands on the three sleepers ("three")
   S7  Chest     12.02 - 14.05  young Nicholas lifts ONE bag from the chest and weighs it in his palm ("rich")
   S8  Throw     14.05 - 15.85  from behind him in the lane: the underhand toss, the bag's arc, IN through the window
   S9  Lands     15.85 - 16.70  inside, low: the bag lands, hops, two coins jump; the father jolts awake
   S10 AtNight   16.70 - 17.75  the lane, wide and still: his hooded back walking away
   S11 Gold      17.75 - 18.40  morning: the father's two hands tip the bag; the gold spills on the table
   S12 Bride1    18.40 - 19.90  the eldest steps out as a bride; her father's hand on her shoulder. 1 OF 3 SAFE
   S13 SecondBag 19.90 - 21.10  the same low view at night: the second bag; the father is awake and looks to the window
   S14 Bride2    21.10 - 22.35  the second bride; the father's hand on the youngest's shoulder, his eyes down the lane. 2 OF 3 SAFE

   ONE trajectory for a thrown bag (`bagAt`): released from his hand, a true gravity arc, IN through the small window high
   (the wall is 0.4 m thick, so it goes in descending at about 58 degrees), down onto the floor inside. The throw shot and
   the landing shot read the same function, so the landing lands where (and when) the throw sent it. */
import React from 'react';
import {LampRig} from '../engine/Lampstand';
import {BodyActor} from '../engine/BodyActions';
import type {BodyState, Plan} from '../engine/MotionLibrary';
import {frameExact} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import {V3} from '../engine/Stylized3DEnvironment';
import {Label} from '../engine/words/WordsKit';
import {planRoute, routeAt, locoRig, type Route} from '../engine/motion/Locomotion';
import {CUT, T} from './nicholasTimes';
import {ELDEST, FATHER, NICHOLAS, NICHOLAS_HOODED, SECOND, YOUNGEST, bride} from './NicholasCast';
import {DaughtersCorner, LOW_H, LOW_WALL, Lane, NICK_H, NICK_WALL, NickChest, NickRoom, PoorRoom, PoorTable, ROOM} from './NicholasWorld';
import {ClipQuad, Coin, INK, LYCIA_MORNING, LYCIA_NIGHT, NICK_ROOM, FloorSandals, HandDetail, NStage, P3, Purse, ROOM_LAMP, ROOM_MOON, VeilOnPeg, WaxTablet, c01, drift, ease, mix, mixCam, openingQuad, ring, scr} from './NicholasArt';

type PP = {x: number; y: number; scale: number};
type Pt = [number, number];
type Shot = React.FC<{t: number}>;
const never = (x: unknown) => x as never;
const U = 400;

/* ============================================================================================================ helpers */
/** where a figure of height `h` standing at `pos` is drawn (the same numbers the stage gives its people) */
const rigAt = (cam: Cam3, pos: V3, h = 1.75): PP => { const s = scr(cam, pos); return {x: s.x, y: s.y, scale: (s.ppm * h * h) / (700 * 1.75)}; };
/** a world point in a figure's own rig units (400 = 1 m at its depth): for hands that must land ON a thing */
const toRig = (cam: Cam3, p: PP, w: V3): Pt => { const q = projectPoint(cam, w); return [(q.x - p.x) / p.scale, (q.y - p.y) / p.scale]; };
const P2 = (cam: Cam3, w: V3): Pt => { const q = projectPoint(cam, w); return [q.x, q.y]; };
const lerp2 = (a: Pt, b: Pt, k: number): Pt => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
/** convex hull of picture points (for the table top's outline) */
const hull = (pts: Pt[]): Pt[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [], up: Pt[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
};
const poly = (pts: Pt[]) => pts.map((q, i) => `${i ? 'L' : 'M'} ${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' ') + ' Z';
/** svg art clipped to a picture path (evenodd: a hole can be cut) */
const ClipPath: React.FC<{id: string; d: string; children: React.ReactNode}> = ({id, d, children}) => (
  <g><defs><clipPath id={id}><path d={d} clipRule="evenodd" /></clipPath></defs><g clipPath={`url(#${id})`}>{children}</g></g>
);
/** a thrown bag reads against the night: a pale rim round it (a quarter larger than life is done by the caller) */
const RimPurse: React.FC<React.ComponentProps<typeof Purse> & {id: string; rim?: string}> = ({id, rim = '#DCE4FF', ...p}) => (
  <g>
    <defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feMorphology in="SourceAlpha" operator="dilate" radius={Math.max(2, p.s * 0.012)} result="d" /><feFlood floodColor={rim} floodOpacity={0.85} /><feComposite in2="d" operator="in" result="r" /><feGaussianBlur in="r" stdDeviation={1.2} result="rb" /><feMerge><feMergeNode in="rb" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs>
    <g filter={`url(#${id})`}><Purse {...p} /></g>
  </g>
);

/* --------------------------------------------------------------------------------------------- the table in the low room */
const TBL = {x0: ROOM.table[0] - 0.35, x1: ROOM.table[0] + 0.35, z0: ROOM.table[2] - 0.575, z1: ROOM.table[2] + 0.575, y: 0.74};
/** the table top's outline in the picture (its slab, both faces) */
const tableHull = (cam: Cam3) => hull([0.68, TBL.y].flatMap((y) => [[TBL.x0, TBL.z0], [TBL.x1, TBL.z0], [TBL.x1, TBL.z1], [TBL.x0, TBL.z1]].map(([x, z]) => P2(cam, [x, y, z]))));
/** where the father sits at the table (a little nearer the table than the room's seat, so his hands reach the top) */
const SEAT: V3 = [0.12, 0, ROOM.table[2]];
const SIT_DROP = 0.22;   // this figure's legs are short: seated, he is lowered 0.22 m (eyes about 1.28 m, shoulders above the table)
/** THE FATHER SEATED BEHIND THE TABLE (the table is in the set): his body is drawn everywhere except where the table top
    covers it, and down to the floor; his arms are drawn whole, on top of the table. One figure, one light. */
const seatedFather = (cam: Cam3, id: string, rig: (layer: 'body' | 'arms', p: PP) => React.ReactNode): P3 => ({
  id, pos: SEAT, noShadow: true, draw: (p: PP) => {
    const q: PP = {...p, y: p.y + SIT_DROP * U * p.scale};
    const floorY = p.y + 2, H = tableHull(cam);
    const d = `M -200 -200 L 1280 -200 L 1280 ${floorY.toFixed(1)} L -200 ${floorY.toFixed(1)} Z ${poly(H)}`;
    // where his robe meets the floor: the hem spreads on the boards, two shoe toes, a soft contact shadow (never a cut edge)
    const F = -SIT_DROP * U;
    const hem = (
      <g transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${q.scale.toFixed(4)})`}>
        <ellipse cx={0} cy={F + 6} rx={190} ry={26} fill="#000" opacity={0.28} />
        {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 30} ${F + 2} C ${sd * 30} ${F - 22}, ${sd * 78} ${F - 26}, ${sd * 92} ${F - 8} C ${sd * 98} ${F + 4}, ${sd * 80} ${F + 14}, ${sd * 58} ${F + 14} C ${sd * 40} ${F + 14}, ${sd * 30} ${F + 10}, ${sd * 30} ${F + 2} Z`} fill={FATHER.feet ?? '#6A4A2E'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />)}
        <path d={`M -122 ${F - 70} C -128 ${F - 36}, -140 ${F - 18}, -156 ${F - 4} C -120 ${F + 6}, -64 ${F - 2}, -40 ${F - 8} C -14 ${F - 14}, 14 ${F - 14}, 40 ${F - 8} C 64 ${F - 2}, 120 ${F + 6}, 156 ${F - 4} C 140 ${F - 18}, 128 ${F - 36}, 122 ${F - 70} Z`}
          fill={FATHER.robe} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
        <path d={`M 30 ${F - 60} C 60 ${F - 40}, 110 ${F - 20}, 140 ${F - 6}`} fill="none" stroke={FATHER.robeShade} strokeWidth={14} strokeLinecap="round" opacity={0.7} />
      </g>
    );
    return <g><ClipPath id={`${id}b`} d={d}>{rig('body', q)}</ClipPath>
      <ClipPath id={`${id}h`} d={`M -200 -200 L 1280 -200 L 1280 2200 L -200 2200 Z ${poly(H)}`}>{hem}</ClipPath>{rig('arms', q)}</g>;
  }});

/* --------------------------------------------------------------------------------------------- the three asleep on one mat */
const MAT = {x0: ROOM.mat[0] - 1.2, x1: ROOM.mat[0] + 1.2, z0: ROOM.mat[2] - 0.725, z1: ROOM.mat[2] + 0.725};
/** each girl lies on her back on the mat, feet toward the table, head toward the back wall (-z), seen from the east */
const SLEEP = [
  {look: ELDEST, x: -2.5, zf: -2.86, h: 1.5, seed: 61, tilt: -3},
  {look: SECOND, x: -1.82, zf: -2.88, h: 1.46, seed: 62, tilt: 2},
  {look: YOUNGEST, x: -1.15, zf: -2.9, h: 1.38, seed: 63, tilt: -2},
];
/** each girl's own wool blanket: body, shade, light, the colour of its woven stripes */
const BLANKETS = [['#7A5A44', '#5A4030', '#987458', '#D2B078'], ['#5E6474', '#464A58', '#7C8296', '#C4BC9C'], ['#8A7448', '#685632', '#AA9260', '#8A3E30']];
/** the sleepers, drawn as ONE figure group, the farthest girl first; a thin wool blanket over each from the chest down.
    Each girl is the standing rig laid down in the picture: turned so its head points along her body's line on the mat,
    squeezed along that line by the view (a girl seen from her feet is short, never thin). `n` = how many are on the mat. */
const sleepers = (cam: Cam3, t: number, n = 3, dz = 0): P3 => ({
  id: 'sleepers', pos: [ROOM.mat[0], 0, ROOM.mat[2] + dz], noShadow: true, draw: () => (
    <g>
      <defs><filter id="slpsh" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation={16} /></filter></defs>
      {SLEEP.slice(3 - n).map((g, i) => {
        const zf = g.zf + dz, feet: V3 = [g.x, 0.07, zf], head: V3 = [g.x, 0.07, zf - g.h * 0.93], mid: V3 = [g.x, 0.07, zf - g.h * 0.46];
        const f = scr(cam, feet), hd = scr(cam, head), m = scr(cam, mid), len = Math.hypot(hd.x - f.x, hd.y - f.y);
        const sw = (m.ppm * g.h * 0.93) / 700, ky = Math.min(1, len / (700 * sw));
        const ang = (Math.atan2(hd.y - f.y, hd.x - f.x) * 180) / Math.PI + 90 + g.tilt;   // the rig's up -> toward the head
        const lsg = Math.sin((ang * Math.PI) / 180) > 0 ? -1 : 1, lift = 112 * sw * ky;   // lifted off the line onto the mat
        const br = 1 + 0.02 * Math.sin(t * 1.6 + i * 2.1);
        return {depth: m.depth, el: (
          <g key={g.seed} transform={`translate(${f.x.toFixed(1)} ${f.y.toFixed(1)}) rotate(${ang.toFixed(2)}) translate(${(lsg * lift).toFixed(1)} 0) scale(1 ${ky.toFixed(4)})`}>
            {/* her weight on the mat: a soft shadow under her whole length, on the side away from the lamp (what lies on a floor shades it) */}
            <g transform={`scale(${sw.toFixed(4)})`} filter="url(#slpsh)" opacity={0.3}>
              <path d="M -150 40 C -190 -80, -196 -260, -176 -420 C -180 -520, -120 -560, -40 -556 L 40 -500 L 60 30 Z" fill="#1A1008" />
            </g>
            {/* the bolster under her head: a rolled cloth, wider than the head, low under the cheeks (never a disc round it) */}
            <g transform={`scale(${sw.toFixed(4)})`}>
              <path d="M -166 -452 C -182 -500, -130 -530, -56 -526 L 56 -526 C 130 -530, 182 -500, 166 -452 C 152 -410, 70 -404, 0 -404 C -70 -404, -152 -410, -166 -452 Z" fill="#B4A586" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
              <path d="M -126 -440 C -100 -424, -54 -416, -10 -416" fill="none" stroke="#8E8066" strokeWidth={7} strokeLinecap="round" opacity={0.7} />
            </g>
            <LampRig x={0} y={0} scale={sw} look={g.look} t={t} seed={g.seed} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} eyesClosed={1}
              acting={never([[-1, 'peaceful']])} hands={{l: [-60, -300], r: [70, -300]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />
            {(() => {
              const [B, BD, BL, BS] = BLANKETS[SLEEP.indexOf(g) % 3], gi = SLEEP.indexOf(g), top = -404 - 3 * (br - 1) * 50;
              return (
                <g transform={`scale(${sw.toFixed(4)})`}>
                  {/* the blanket: narrower at the feet (two toes lift it), full at the hips, breathing at the chest */}
                  <path d={`M -96 30 C -118 30, -128 10, -124 -20 C -134 -110, ${-150 * br} -190, ${-146 * br} -262 C -140 -336, -150 -384, -112 ${top} C -40 ${top - 16}, 60 ${top - 12}, 114 ${top + 4} C 150 -384, ${142 * br} -336, ${148 * br} -262 C 152 -190, 134 -110, 124 -20 C 128 10, 118 30, 96 30 C 74 44, 44 18, 24 30 C 8 40, -10 40, -24 30 C -44 18, -74 44, -96 30 Z`}
                    fill={B} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
                  {/* her shadow side and the folds that fall between the legs and off the hip */}
                  <path d={`M 60 ${top - 8} C 112 ${top}, 150 -384, ${142 * br} -336 C 150 -200, 134 -110, 124 -20 C 126 6, 118 26, 100 28 C 96 -60, 110 -220, 92 -320 C 86 -360, 76 -388, 60 ${top - 8} Z`} fill={BD} opacity={0.55} />
                  <path d="M -8 16 C -14 -70, 2 -150, -10 -236" fill="none" stroke={BD} strokeWidth={9} strokeLinecap="round" opacity={0.6} />
                  <path d="M -92 -300 C -70 -250, -76 -180, -58 -120" fill="none" stroke={BD} strokeWidth={7} strokeLinecap="round" opacity={0.45} />
                  <path d="M -120 -250 C -112 -180, -108 -90, -104 -20" fill="none" stroke={BL} strokeWidth={9} strokeLinecap="round" opacity={0.5} />
                  {/* two woven stripes near the foot, and the fringe along its edge */}
                  <path d="M -122 -44 C -60 -34, 60 -34, 122 -44 M -124 -72 C -60 -62, 60 -62, 124 -72" fill="none" stroke={BS} strokeWidth={8} strokeLinecap="round" opacity={0.85} />
                  {Array.from({length: 11}, (_, k) => <path key={k} d={`M ${-90 + k * 18} ${33 + ((k * 7) % 5)} l ${(k % 3) - 1} 15`} stroke={BL} strokeWidth={5} strokeLinecap="round" />)}
                  {/* the top edge turned back over her chest: the paler underside, one stripe */}
                  <path d={`M -116 ${top + 4} C -40 ${top - 16}, 60 ${top - 12}, 118 ${top + 8} C 122 ${top + 30}, 118 ${top + 44}, 110 ${top + 52} C 60 ${top + 34}, -40 ${top + 30}, -110 ${top + 50} C -120 ${top + 40}, -122 ${top + 22}, -116 ${top + 4} Z`} fill={BL} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
                  <path d={`M -106 ${top + 28} C -40 ${top + 10}, 60 ${top + 14}, 108 ${top + 32}`} fill="none" stroke={BS} strokeWidth={6} strokeLinecap="round" opacity={0.9} />
                  {/* a hand out over the edge: the eldest's lies on her chest, the youngest holds the blanket's edge */}
                  {gi === 0 && <g transform={`translate(34 ${top + 66}) rotate(-24)`}>
                    <path d="M -46 -10 C -30 -22, 6 -24, 26 -16 C 40 -10, 42 6, 28 12 C 8 18, -28 16, -46 8 Z" fill={g.look.skin} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
                    <path d="M 2 -18 q 6 10 2 26 M 14 -17 q 6 10 2 24" fill="none" stroke={g.look.skinShade} strokeWidth={4} strokeLinecap="round" />
                  </g>}
                  {gi === 2 && [0, 1, 2, 3].map((k) => <ellipse key={k} cx={-64 + k * 15} cy={top + 14 + (k % 2) * 2} rx={8.5} ry={12} fill={g.look.skin} stroke={INK} strokeWidth={5} />)}
                </g>
              );
            })()}
          </g>
        )};
      }).sort((a, b) => b.depth - a.depth).map((x) => x.el)}
    </g>
  )});

/* --------------------------------------------------------------------------------------------- the father sitting on the floor */
const FLOOR_DROP = 0.5;   // sitting on the floor: hips on the floor, the knees drawn up in front of him
/** draw the father sitting on the floor, his back to the wall, knees up (his tunic over them), his shoes in front.
    Body, then the knees, then the arms (forearms on the knees). Clipped at the floor. */
const floorFather = (id: string, rig: (layer: 'body' | 'arms', p: PP) => React.ReactNode) => (p: PP) => {
  const q: PP = {...p, y: p.y + FLOOR_DROP * U * p.scale}, F = -FLOOR_DROP * U;   // F = the floor in the lowered rig's units
  const k = (y: number) => F + y;
  const knees = (
    <g transform={`translate(${q.x.toFixed(1)} ${q.y.toFixed(1)}) scale(${q.scale.toFixed(4)})`}>
      {/* his feet, nearest the lens, flat on the floor, in the same soft leather shoes he wears in every shot: a rounded toe, the seam down the middle */}
      {[-1, 1].map((sd) => <g key={sd}>
        <path d={`M ${sd * 44} ${k(18)} C ${sd * 40} ${k(-6)}, ${sd * 60} ${k(-16)}, ${sd * 92} ${k(-8)} C ${sd * 122} ${k(0)}, ${sd * 126} ${k(22)}, ${sd * 100} ${k(30)} C ${sd * 80} ${k(36)}, ${sd * 52} ${k(34)}, ${sd * 44} ${k(18)} Z`} fill={FATHER.feet ?? '#6A4A2E'} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d={`M ${sd * 84} ${k(-10)} C ${sd * 88} ${k(2)}, ${sd * 88} ${k(16)}, ${sd * 84} ${k(30)}`} fill="none" stroke="#3A2414" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        <path d={`M ${sd * 50} ${k(24)} C ${sd * 70} ${k(34)}, ${sd * 98} ${k(32)}, ${sd * 116} ${k(22)}`} fill="none" stroke="#3A2414" strokeWidth={5} strokeLinecap="round" opacity={0.75} />
      </g>)}
      {/* the shins and the knees, under the tunic */}
      <path d={`M -150 ${k(4)} C -160 ${k(-120)}, -150 ${k(-196)}, -96 ${k(-206)} C -62 ${k(-212)}, -26 ${k(-196)}, -6 ${k(-170)} C 26 ${k(-200)}, 64 ${k(-214)}, 98 ${k(-206)} C 150 ${k(-194)}, 160 ${k(-120)}, 150 ${k(4)} L 120 ${k(10)} C 112 ${k(-60)}, 96 ${k(-110)}, 76 ${k(-120)} C 70 ${k(-60)}, 40 ${k(0)}, 0 ${k(6)} C -40 ${k(0)}, -70 ${k(-60)}, -76 ${k(-120)} C -96 ${k(-110)}, -112 ${k(-60)}, -120 ${k(10)} Z`}
        fill={FATHER.robe} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <path d={`M 30 ${k(-186)} C 60 ${k(-200)}, 110 ${k(-196)}, 130 ${k(-150)} C 142 ${k(-110)}, 146 ${k(-40)}, 140 ${k(0)} L 122 ${k(4)} C 118 ${k(-60)}, 104 ${k(-104)}, 80 ${k(-118)} Z`} fill={FATHER.robeShade} opacity={0.8} />
      <path d={`M -120 ${k(-150)} C -104 ${k(-188)}, -70 ${k(-200)}, -40 ${k(-192)}`} fill="none" stroke="#A8987E" strokeWidth={8} strokeLinecap="round" opacity={0.6} />
    </g>
  );
  return (
    <ClipPath id={id} d={`M -200 -200 L 1280 -200 L 1280 ${(p.y + 40 * p.scale).toFixed(1)} L -200 ${(p.y + 40 * p.scale).toFixed(1)} Z`}>
      {rig('body', q)}{knees}{rig('arms', q)}
    </ClipPath>
  );
};

/* ============================================================================================================ S4 NEXT DOOR */
const NW = NICK_H.win, LW = LOW_H.win;
const C4A: Cam3 = {pos: [-3.45, 3.75, 21.5], target: [-3.38, 1.78, 0], fov: 34};
const C4B: Cam3 = {pos: [-3.22, 3.2, 18.3], target: [-3.2, 1.72, 0], fov: 34};
export const NextDoor: Shot = ({t}) => {
  const u = t - CUT.s4, cam = mixCam(C4A, C4B, ease(u / (CUT.s5 - CUT.s4 + 0.02)));
  const people: P3[] = [
    {id: 'nick', pos: [NW.x, 0, -0.66], draw: (p: PP) => (
      // each man is seen through the whole thickness of his wall (the outer AND the inner edge of the opening): he is behind his sill, never over it
      <ClipQuad id="a4nw" cam={cam} quad={openingQuad({x: NW.x, y: NW.y, w: NW.w, h: NW.h}, 0)}><ClipQuad id="a4nwi" cam={cam} quad={openingQuad({x: NW.x, y: NW.y, w: NW.w, h: NW.h}, -NICK_WALL)}>
        <LampRig {...p} look={NICHOLAS} holy t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
          acting={never([[-1, 'concern']])} aim={[0.8, 0.1]} turn={0.3} pitch={0.04} hands={{l: [-104, -232], r: [100, -236]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />
      </ClipQuad></ClipQuad>
    )},
    {id: 'father', pos: [LW.x + 0.04, 0.24, -0.78], height: 1.8, draw: (p: PP) => (
      <ClipQuad id="a4lw" cam={cam} quad={openingQuad({x: LW.x, y: LW.y, w: LW.w, h: LW.h}, 0)}><ClipQuad id="a4lwi" cam={cam} quad={openingQuad({x: LW.x, y: LW.y, w: LW.w, h: LW.h}, -LOW_WALL)}>
        <LampRig {...p} look={FATHER} t={t} seed={41} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
          acting={never([[-1, 'grief']])} aim={[0, 0.8]} pitch={0.42 + 0.03 * Math.sin(t * 1.2)} headOffset={[0, 14]} hands={{l: [-104, -232], r: [100, -236]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />
      </ClipQuad></ClipQuad>
    )},
  ];
  return (
    <NStage t={t} cam={cam} seed="a4" preset={LYCIA_NIGHT} light="moon" people={people}
      lamps={[{kind: 'lamp', at: [NW.x + 0.8, 1.8, -1.3], n: 4}, {kind: 'lamp', at: [LW.x + 0.35, 1.6, -1.3], n: 1}]}
      set={<Lane t={t} hour="night" trees={false} lowLamp={0.5} />}>
      <Label text="LYCIA (TODAY TURKEY)" at={CUT.s4 + 0.12} until={CUT.s5} x={560} y={292} anchor="middle" size={54} t={t} g="where" />
      <Label text="ABOUT AD 300" at={CUT.s4 + 0.12} until={CUT.s5} x={560} y={364} anchor="middle" size={54} t={t} g="where" />
    </NStage>
  );
};

/* ============================================================================================================ S5 THE BARE ROOM */
const C5A: Cam3 = {pos: [5.5, 1.78, -2.15], target: [-1.1, 0.72, -2.5], fov: 35};        // closer and aimed low: his face and fists above the caption band; the mat is out of frame
const C5B: Cam3 = {pos: [4.85, 1.72, -2.2], target: [-1.1, 0.72, -2.52], fov: 35};
/** A HAND OVER HIS OWN EYES (owner 2026-12-22: "his hands seem to be flipped"): the palm lies on the face, so what WE see is
    the BACK of the hand, the fingers going up over the eye and the brow, the thumb toward the temple. Never a palm or the
    curled fingers of a fist turned to the lens. */
const OVER_EYE_L = {kind: 'relaxed', point: -84, palm: [0, -84]} as const, OVER_EYE_R = {kind: 'relaxed', point: -96, palm: [180, -84]} as const;
/** a hand lying on the table: palm down, the back of the hand up */
const ON_TABLE = {kind: 'rest', palm: [90, -66]} as const;
/** the father with his face in both hands, elbows on the table.
    THREE THINGS ARE PINNED (the motion check named 8.97 and 9.27 s; looked at frame by frame, 2026-12-22):
    1. the wrists. A hand given by `point` is solved by a search, and here two answers cost the same (wrist bent 54 degrees forward =
       a fist low on the cheek, or 45 back = the open hand over the eye). The 2-unit breath of the hands tipped it from one to the other
       a third of a second into the shot: the hand jumped and changed shape in one frame. The right answer's own numbers are given
       (`flex`, `dev`), so there is one answer for the whole shot.
    2. the mouth. The grief face sits exactly ON the rig's open-mouth line (open 3, drawn open above 3) and its trembling lip adds up to
       0.7, so the mouth flicked between a closed line and a dark open shape every few frames. At strength 0.8 it never reaches the line:
       the lip still trembles, it no longer pops. The head's bow that the strength took away is given back by hand (pitch, tilt, drop).
    3. the eyes. Shut: a man sobbing into his hands does not peer out between his fingers. */
const despair = (t: number, cam: Cam3, id: string) => seatedFather(cam, id, (layer, p) => (
  <HandDetail level="full"><LampRig {...p} layer={layer} look={FATHER} t={t} seed={41} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
    acting={never([[-1, 'grief', 0.8]])} eyesClosed={1} aim={[0, 0.9]} pitch={0.6 + 0.02 * Math.sin(t * 1.1)} headOffset={[0, 32.6]} tilt={-3.6}
    hands={{l: [-48, -472 + 2 * Math.sin(t * 1.1)], r: [44, -468 + 2 * Math.sin(t * 1.1)]}} elbows={never({l: [-108, -396], r: [110, -394]})}
    handShape={never({l: 'relaxed', r: 'relaxed'})} trueHand={never({l: {...OVER_EYE_L, flex: -30, dev: 26}, r: {...OVER_EYE_R, flex: -45, dev: 24}})} /></HandDetail>
));
/** the lamp on the table is nearly out; the tablet lies open in front of him */
const tabletAt: V3 = [0.62, 0.745, -2.36];
const TabletArt: React.FC<{cam: Cam3}> = ({cam}) => { const s = scr(cam, tabletAt); return <WaxTablet x={s.x} y={s.y} s={s.ppm * 1.05} rot={-4} />; };
const roomLamp = (k: number) => [{kind: 'lamp' as const, at: [ROOM.lamp[0], 1.3, ROOM.z0 + 0.2] as V3, n: 1}, {kind: 'lamp' as const, at: [0.87, 0.85, -2.88] as V3, n: k}];
export const BareRoom: Shot = ({t}) => {
  const u = t - CUT.s5, cam = mixCam(C5A, C5B, ease(u / (CUT.s6 - CUT.s5)));
  return (
    <NStage t={t} cam={cam} seed="a5" preset={ROOM_LAMP} light="lamp" lamps={roomLamp(1)} lampsOnly dim={0.35} sky={false}
      people={[despair(t, cam, 'a5f')]} set={<PoorRoom t={t} lamp={0.35}><PoorTable t={t} lamp={0.3} /></PoorRoom>}
      over={<TabletArt cam={cam} />} />
  );
};

/* ============================================================================================================ S6 THE TABLET */
// high in the south-east corner of the room: the father and the tablet, then a fast pan left onto the three asleep
const C6A: Cam3 = {pos: [0.9, 2.05, -0.5], target: [0.42, 0.85, -2.45], fov: 48};
// THE OWNER'S ANGLE, KEPT (owner 2026-12-22: "keep the angle of the scene of the 3 daughters sleeping the same and include minimal enhancements
// or changes because i like the angle you had"): the same camera and the same pan as the first version. What changed is only what is drawn in it:
// the girls' bedding, the veil as cloth, three pairs of sandals at the mat's foot, the lamp's light on the mat.
const C6B: Cam3 = {pos: [0.45, 2.05, -0.5], target: [-2.0, -0.3, -3.45], fov: 54};   // all three sleepers whole in frame
/** the dry wreath and the saffron veil hang on a peg on the west wall, above the mat (made ready; never worn) */
const PEG: V3 = [ROOM.x0 + 0.02, 1.35, -3.45];
const SANDALS6: [number, number, number, number][] = [[-2.34, 0.9, 0.3, 1], [-1.93, 0.96, -0.22, 0.93], [-1.53, 0.9, 0.34, 0.86]];
/** owner 2026-12-23 ("make them look more realistically lying on the floor ... the direction of sleep"): the mat lay against the back wall, so each
    head and bolster was drawn ON the wall and the girls read as propped up against it. The mat and the three on it are 0.34 m out from the wall:
    floor shows beyond their heads, and each has her own soft shadow on the mat. The camera and the pan are the first version's. */
const MAT6 = 0.34;
export const Tablet: Shot = ({t}) => {
  const k = ease((t - (T.three - 0.5)) / 0.5), cam0 = mixCam(C6A, C6B, k);
  const cam = drift(cam0, c01((t - CUT.s6) / (CUT.s7 - CUT.s6)), [-0.05, 0.02, 0.06]);
  const fist = ease((t - (T.sell - 0.06)) / 0.14);
  const all: P3[] = [
    seatedFather(cam, 'a6f', (layer, p) => {
      const hand = toRig(cam, {...p}, [0.6, 0.75, -2.72]);
      return (
        <LampRig {...p} layer={layer} look={FATHER} t={t} seed={41} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
          acting={never([[-1, 'grief'], [T.sell + 0.15, 'anguish']])} aim={[0.2, 0.9]} pitch={0.36} headOffset={[0, 16]}
          hands={{l: [-52, -470], r: [hand[0] - 6 * fist, hand[1] - 4 * fist]}} elbows={never({l: [-110, -394]})}
          handShape={never({l: 'relaxed', r: fist > 0.5 ? 'fist' : 'relaxed'})} trueHand={never({l: OVER_EYE_L, r: fist > 0.5 ? {kind: 'fist', palm: [90, -66]} : ON_TABLE})} />
      );
    }),
    sleepers(cam, t, 3, MAT6),
    // the veil hangs on the back wall, so it is sorted by its depth and drawn BEHIND the father and the girls
    {id: 'veil', pos: [PEG[0], 0, PEG[2]], raw: true, noShadow: true, draw: () => { const pg = scr(cam, PEG); return <VeilOnPeg x={pg.x} y={pg.y} s={pg.ppm} sway={1.0 * Math.sin(t * 0.9)} />; }},
    // three pairs of sandals left at the mat's edge, toes toward the mat: flat drawings on the floor (three little boxes read as wooden blocks)
    {id: 'sandals', pos: [-1.93, 0, ROOM.mat[2] + 0.92], raw: true, noShadow: true, draw: () => <g>{SANDALS6.map(([x, dz, r, s], i) => <FloorSandals key={i} cam={cam} at={[x, ROOM.mat[2] + MAT6 * 0.62 + dz]} rot={r} s={s} />)}</g>},
  ];
  // the pan carries the father out to the right: once only a sliver of him would be left at the frame's edge he is taken out
  // (the first version held a 40 px strip of his sleeve at the edge for the whole of the girls' framing)
  const people = scr(cam, [ROOM.seat[0] - 0.4, 1.0, ROOM.seat[2]]).x > 990 ? all.slice(1) : all;
  return (
    <NStage t={t} cam={cam} seed="a6" preset={ROOM_LAMP} light="lamp" lamps={roomLamp(0.8 + 0.2 * Math.sin(t * 7) * Math.sin(t * 2.3))} lampsOnly dim={0.35} sky={false}
      people={people} set={<PoorRoom t={t} lamp={0.35} matZ={ROOM.mat[2] + MAT6}><PoorTable t={t} lamp={0.3} /><DaughtersCorner matZ={ROOM.mat[2] + MAT6} /></PoorRoom>}
      over={<TabletArt cam={cam} />}>
      <Label text="THREE DAUGHTERS" at={10.9} until={CUT.s7} x={684} y={236} anchor="middle" size={52} t={t} g="dowry" />
      <Label text="NO DOWRY" at={10.9} until={CUT.s7} x={684} y={302} anchor="middle" size={52} t={t} g="dowry" />
    </NStage>
  );
};

/* ============================================================================================================ S7 THE CHEST */
const N7: V3 = [0.5, 0, 0.36];
const CH = {x0: 0.06, x1: 1.04, zb: 0.62, zf: 1.18, y: 0.525};
const C7A = frameExact(0, [N7[0], 1.5, N7[2]], 2.55, 720, 7, 4, 34, 400) as Cam3;
const C7B = frameExact(0, [N7[0], 1.5, N7[2]], 2.3, 730, 6, 4, 34, 410) as Cam3;
/** the bags in the chest, over its rim (flat art, true size; the near rim hides their bottoms) */
const PURSES: {at: V3; rot: number}[] = [
  {at: [0.24, 0.47, 0.74], rot: -12}, {at: [0.46, 0.48, 0.7], rot: 6}, {at: [0.7, 0.47, 0.76], rot: -4}, {at: [0.88, 0.46, 0.72], rot: 14},
  {at: [0.33, 0.44, 0.98], rot: 8}, {at: [0.6, 0.45, 1.0], rot: -10}, {at: [0.84, 0.44, 0.98], rot: 4},
];
export const Chest: Shot = ({t}) => {
  const u = t - CUT.s7, cam = mixCam(C7A, C7B, ease(u / (CUT.s8 - CUT.s7 + 0.3)));
  const lift = ease((t - 12.36) / 0.62), palm = ease((t - 12.98) / 0.16);
  const weigh = t > T.rich - 0.04 ? -0.045 * ring(t, T.rich - 0.04, 2.1, 4.2) : 0;   // the bag is weighed: the hand dips and comes back
  const away = ease((t - 13.52) / 0.12), head = ease((t - 13.6) / 0.32), close = ease((t - 13.86) / 0.12);
  // the hand's path in the world: in the chest, up out of it, and in front of him at the height of the belt
  const H0: V3 = [0.66, 0.36, 0.86], H1: V3 = [0.98, 1.0, 0.55];
  const hw: V3 = [mix(H0[0], H1[0], lift), mix(H0[1], H1[1], lift) + weigh, mix(H0[2], H1[2], lift)];
  const people: P3[] = [
    {id: 'nick', pos: N7, draw: (p: PP) => {
      const r = toRig(cam, p, hw), l = toRig(cam, p, [0.16, CH.y + 0.02, CH.zb + 0.04]);
      return (
        <LampRig {...p} look={NICHOLAS} holy t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
          acting={never([[-1, 'solemn'], [T.rich + 0.1, 'peaceful'], [13.62, 'concern']])}
          aim={[mix(0.15, 0.85, away), mix(mix(0.85, 0.55, lift), 0.05, away)]} pitch={mix(0.3, 0.12, lift) * (1 - 0.5 * head)} turn={mix(0.04, 0.3, head)}
          hands={{l, r: [r[0], r[1]]}} handShape={never({l: 'relaxed', r: palm < 0.5 ? 'fist' : close > 0.5 ? 'fist' : 'palmUp'})}
          hold={{r: palm < 0.5 ? <Purse x={0} y={64} s={400} rot={4 * Math.sin(t * 3)} /> : <Purse x={0} y={close > 0.5 ? 16 : 6} s={400} rot={-6} squash={0.1 * close} />}} />
      );
    }},
  ];
  const FL = P2(cam, [CH.x0, CH.y, CH.zf]), FR = P2(cam, [CH.x1, CH.y, CH.zf]);
  const inChest = `M ${FL[0]} ${FL[1]} L ${FR[0]} ${FR[1]} L ${FR[0]} -100 L ${FL[0]} -100 Z`;
  const bags = PURSES.map((b, i) => { const s = scr(cam, b.at); return <Purse key={i} x={s.x} y={s.y} s={s.ppm} rot={b.rot} glint={i === 2 ? 0.6 + 0.3 * Math.sin(t * 2) : 0} />; });
  return (
    <NStage t={t} cam={cam} seed="a7" preset={NICK_ROOM} light="lamp" lamps={[{kind: 'lamp', at: [2.3, 1.5, -0.3], n: 2}]} lampsOnly dim={0.3} close sky={false}
      people={people} set={<NickRoom t={t} />} front={<NickChest pos={[0.55, 0, 0.9]} />}
      over={<ClipPath id="a7c" d={inChest}>{bags}</ClipPath>}>
      <Label text="NICHOLAS" at={12.5} until={CUT.s8} x={800} y={330} anchor="middle" size={58} t={t} g="who" />
      <Label text="ABOUT 20" at={12.5} until={CUT.s8} x={800} y={402} anchor="middle" size={58} t={t} g="who" />
    </NStage>
  );
};

/* ============================================================================================================ THE THROWN BAG */
/** one bag's flight: released at R from S, IN through the small window's outer face at W (time TW), down to the floor */
type Flight = {R: number; S: V3; TW: number; W: V3};
const flightOf = (f: Flight) => {
  const D = f.TW - f.R, vx = (f.W[0] - f.S[0]) / D, vz = (f.W[2] - f.S[2]) / D, vy = (f.W[1] - f.S[1] + 4.9 * D * D) / D;
  const tLand = f.R + (vy + Math.sqrt(vy * vy + 19.6 * f.S[1])) / 9.8;
  const at = (t: number): V3 => { const u = Math.min(t, tLand) - f.R; return [f.S[0] + vx * u, Math.max(0, f.S[1] + vy * u - 4.9 * u * u), f.S[2] + vz * u]; };
  return {...f, at, tLand, land: at(tLand), vy};
};
/** bag one: released on "throws", in through the window, lands on "window" */
const N8: V3 = [-1.92, 0, 3.42];
const BAG1 = flightOf({R: 14.48, S: [N8[0] + 0.34, 1.3, N8[2] - 0.14], TW: 15.6, W: [LW.x, 2.12, 0]});
/** the bag on the floor after it lands: a squash on the landing frame, one small hop, settle; it turns a little each time */
const bagOnFloor = (t: number, tl: number) => {
  const u = t - tl;
  if (u < 0) return {dy: 0, squash: 0, rot: 0};
  const hop = u > 0.07 && u < 0.29 ? 0.055 * Math.sin((Math.PI * (u - 0.07)) / 0.22) : 0;
  const squash = c01(1 - u / 0.07) * 0.9 + (u > 0.29 ? c01(1 - (u - 0.29) / 0.06) * 0.35 : 0);
  return {dy: hop, squash, rot: mix(-24, 8, c01(u / 0.3))};
};
/** two coins jump out of the neck on the landing and settle beside the bag (world offsets from the landing spot) */
const COINS = [{v: [0.55, 1.25, 0.35], spin: 4.2}, {v: [-0.4, 1.0, 0.5], spin: 3.1}];
const coinsAt = (t: number, tl: number, at: V3) => COINS.map((c, i) => {
  const u = t - tl - 0.02 * i, T1 = (2 * c.v[1]) / 9.8;
  if (u < 0) return null;
  const k = Math.min(u, T1), roll = u > T1 ? 0.18 * (1 - Math.exp(-(u - T1) * 6)) : 0;
  const p: V3 = [at[0] + 0.02 + c.v[0] * k * 0.35 + roll * Math.sign(c.v[0]) * 0.5, 0.012 + c.v[1] * k - 4.9 * k * k + (u > T1 ? 0.03 * Math.abs(Math.sin((u - T1) * 18)) * Math.exp(-(u - T1) * 8) : 0), at[2] + 0.03 + c.v[2] * k * 0.35];
  const tilt = u < T1 ? (u * c.spin) % 1 : mix(0.9, 1, c01((u - T1) / 0.4)) ;
  return {p, tilt, rot: u < T1 ? u * 400 : 20 + i * 40};
});

/* ============================================================================================================ S8 THE THROW */
const C8A: Cam3 = {pos: [-3.9, 4.0, 8.2], target: [-1.6, 0.6, 1.6], fov: 46};       // aimed low: the thrower's head and arm stay ABOVE the caption band
const C8B: Cam3 = {pos: [-3.7, 3.85, 7.7], target: [-1.55, 0.65, 1.4], fov: 46};
/** his throwing hand (back view, screen right) through the toss: rest, wind-up, release, follow-through, lowered */
const throwHand = (t: number): Pt => {
  const keys: [number, Pt][] = [[14.0, [118, -250]], [14.18, [150, -176]], [14.32, [160, -196]], [14.48, [150, -470]], [14.66, [136, -560]], [14.98, [130, -520]], [15.3, [112, -250]]];
  for (let i = 0; i < keys.length - 1; i++) {
    const [a, A] = keys[i], [b, B] = keys[i + 1];
    if (t <= b) { const k = i === 2 ? c01((t - a) / (b - a)) ** 1.6 : ease((t - a) / (b - a)); return t < a ? A : lerp2(A, B, k); }
  }
  return keys[keys.length - 1][1];
};
export const Throw: Shot = ({t}) => {
  const u = t - CUT.s8, cam = mixCam(C8A, C8B, ease(u / (CUT.s9 - CUT.s8)));
  const back = ease((t - 15.28) / 0.5), dip = 12 * Math.sin(Math.PI * c01((t - 14.08) / 0.4)) - 6 * Math.sin(Math.PI * c01((t - 14.36) / 0.4));
  const pos: V3 = [N8[0] - 0.05 * back, 0, N8[2] + 0.2 * back];
  const hand = throwHand(t), held = t < BAG1.R;
  const people: P3[] = [
    {id: 'nick', pos, draw: (p: PP) => (
      <LampRig {...p} y={p.y + (dip + 8 * Math.sin(Math.PI * back)) * p.scale} look={NICHOLAS_HOODED} holy back t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false}
        pitch={-0.12 - 0.12 * c01((t - 14.4) / 0.3) * (1 - c01((t - 15.4) / 0.4))} hands={{l: [-120, -236], r: hand}} handShape={never({l: 'relaxed', r: held ? 'fist' : 'relaxed'})}
        hold={held ? {r: <RimPurse id="a8h" x={0} y={80} s={500} rot={6 * Math.sin(t * 5)} />} : undefined} />
    )},
  ];
  // the bag in flight: from the hand (picture) blended onto its world arc over the first frames; inside the wall it is
  // only seen through the opening
  let bag: React.ReactNode = null;
  if (!held) {
    const w = BAG1.at(t), s = scr(cam, w);
    const p = rigAt(cam, pos), hand0 = throwHand(BAG1.R), h0: Pt = [p.x + hand0[0] * p.scale, p.y + (hand0[1] + 80 * 1.25) * p.scale];
    const w0 = scr(cam, BAG1.S), blend = 1 - c01((t - BAG1.R) / 0.14);
    const x = s.x + (h0[0] - w0.x) * blend, y = s.y + (h0[1] - w0.y) * blend + 0.075 * 1.25 * s.ppm;
    const art = <RimPurse id="a8b" x={x} y={y} s={s.ppm * 1.25} rot={-(t - BAG1.R) * 160} />;
    bag = w[2] > 0.02 ? art : <ClipQuad id="a8w" cam={cam} quad={openingQuad({x: LW.x, y: LW.y, w: LW.w, h: LW.h}, 0)}>{art}</ClipQuad>;
  }
  return (
    <NStage t={t} cam={cam} seed="a8" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" trees={false} lowLamp={0.12} />}
      over={bag}>
      <Label text="FROM THE OLDEST LIFE" at={14.6} until={CUT.s9} x={372} y={640} anchor="middle" size={44} t={t} g="source" />
      <Label text="OF SAINT NICHOLAS" at={14.6} until={CUT.s9} x={372} y={698} anchor="middle" size={44} t={t} g="source" />
    </NStage>
  );
};

/* ============================================================================================================ S9 + S13 THE BAG LANDS */
const WATCH: V3 = [ROOM.watch[0], 0, ROOM.watch[2] - 0.08];
const RIGX = {roundShoulders: true, turnMode: 'threeQuarter', armSolve: 'natural'} as const;
const KNEEL9: Plan = [{at: -20, do: 'kneelDown', dur: 0.3}];
const C9: Cam3 = {pos: [0.9, 1.3, -4.05], target: [-1.6, 0.1, -0.5], fov: 62};        // from above the floor: the window, the father and the landing all above the caption band
/** the second bag is seen from the other side of the room and nearer (a callback never reuses the same framing) */
const C9B: Cam3 = {pos: [-2.9, 1.3, -4.1], target: [-1.5, 0.1, -0.5], fov: 68};
const MOON: [number, number] = [-1.0, -1.72];
/** the low view inside: the bag lands, hops, two coins; the father against the wall beside the window */
const LandsView: React.FC<{t: number; tl: number; flight: ReturnType<typeof flightOf>; dt: number; jolt: number; seed: string; second?: boolean}> = ({t, tl, flight, dt, jolt, seed, second}) => {
  const cam = drift(second ? C9B : C9, c01((t - (second ? CUT.s13 : CUT.s9)) / 1.2), [0.04, 0.015, 0.05]);
  const w = flight.at(t - dt), fl = bagOnFloor(t, tl), s = scr(cam, [w[0], w[1] + fl.dy, w[2]]);
  const inside = w[2] < -0.42;
  const coins = coinsAt(t, tl, flight.land);
  const j = ease((t - jolt) / 0.12), look = second ? ease((t - (tl + 0.1)) / 0.16) : 0;
  const people: P3[] = [
    {id: 'father', pos: WATCH, draw: (p: PP) => {
      // he kneels by the wall under the window (the rig's own kneel: a drawn seat with hands on raised knees read as paws)
      const fl2 = t >= tl ? Math.exp(-(t - tl) * 6) * c01((t - tl) / 0.05) : 0, up = second ? ease((t - (tl + 0.36)) / 0.2) : 0;
      const poseAdd = (st: BodyState): BodyState => (second
        ? {...st, hands: {l: [-82 - 16 * up, -262 - 46 * up], r: [82 + 16 * up, -262 - 46 * up]}, handShape: {l: up > 0.5 ? 'open' : 'relaxed', r: up > 0.5 ? 'open' : 'relaxed'}, pitch: mix(mix(-0.1, 0.3, look), -0.16, up), turn: mix(-0.12, -0.3, look), tilt: 0, headY: -10 * fl2}
        : {...st, hands: {l: [-82, -262], r: [82, -262 - 26 * j]}, handShape: {l: 'relaxed', r: 'relaxed'}, pitch: mix(0.42, 0.28, j), turn: mix(0.05, -0.28, j), tilt: mix(9, 0, j), headY: mix(14, 0, j) - 10 * fl2, eyesClosed: 1 - j});
      return <BodyActor {...(RIGX as object)} kneelSoft look={FATHER} x={p.x} y={p.y} scale={p.scale} t={t} seed={41} plan={KNEEL9} view="front" shadow={false} darts={false} weight={false}
        life={{blink: 0, poseBlend: 'inertial'} as never} poseAdd={poseAdd}
        acting={never(second ? [[-1, 'worried'], [tl + 0.04, 'wonder']] : [[-1, 'repose'], [jolt, 'wonder']])}
        aim={second ? [mix(-0.5, -0.6, look), mix(mix(-0.4, 0.6, look), -0.5, up)] : [mix(0, -0.6, j), mix(0.7, 0.6, j)]} />;
    }},
  ];
  const pr = scr(cam, flight.land);
  const bag = t < flight.R + dt ? null : inside || t >= tl
    ? <RimPurse id={`${seed}b`} x={s.x} y={s.y + 0.075 * 1.25 * s.ppm * fl.squash * 0.2} s={s.ppm * 1.25} rot={t >= tl ? fl.rot : -(t - flight.R - dt) * 160} squash={fl.squash} rim="#AFC0FF" />
    : <ClipQuad id={`${seed}w`} cam={cam} quad={openingQuad({x: LW.x, y: LW.y, w: LW.w, h: LW.h}, -0.4)}><RimPurse id={`${seed}b2`} x={s.x} y={s.y} s={s.ppm * 1.25} rot={-(t - flight.R - dt) * 160} rim="#AFC0FF" /></ClipQuad>;
  return (
    <NStage t={t} cam={cam} seed={seed} preset={ROOM_MOON} light="moon" dim={0.12} sky={false} people={people}
      set={<PoorRoom t={t} lamp={0} moon={MOON} />}
      over={<g>
        {t >= tl && <ellipse cx={pr.x} cy={pr.y + 2} rx={pr.ppm * 0.12} ry={pr.ppm * 0.03} fill="#0C0E18" opacity={0.45} />}
        {coins.map((c, i) => { if (!c) return null; const q = scr(cam, c.p); return <Coin key={i} x={q.x} y={q.y} s={q.ppm * 1.25} tilt={c.tilt} rot={c.rot} />; })}
        {bag}
      </g>} />
  );
};
export const Lands: Shot = ({t}) => <LandsView t={t} tl={BAG1.tLand} flight={BAG1} dt={0} jolt={BAG1.tLand + 0.2} seed="a9" />;
const DT2 = T.bag2 - BAG1.tLand + 0.02;
export const SecondBag: Shot = ({t}) => <LandsView t={t} tl={BAG1.tLand + DT2} flight={BAG1} dt={DT2} jolt={-1} seed="a13" second />;

/* ============================================================================================================ S10 AT NIGHT */
const C10A: Cam3 = {pos: [5.6, 3.2, 3.0], target: [-8.5, -0.4, 1.3], fov: 38};
const C10B: Cam3 = {pos: [5.6, 3.55, 3.05], target: [-8.5, -0.3, 1.3], fov: 38};
const W10A: V3 = [-0.9, 0, 2.25], W10B: V3 = [-3.6, 0, 1.75];
export const R10: Route = planRoute({t0: CUT.s10 - 0.9, x0: 0, legs: [{to: Math.hypot(W10B[0] - W10A[0], W10B[2] - W10A[2]) * U * 1.6, style: 'humble'}], seed: 12, facing0: 1});
export const AtNight: Shot = ({t}) => {
  const cam = mixCam(C10A, C10B, ease((t - CUT.s10) / (CUT.s11 - CUT.s10)));
  const f = routeAt(R10, t), L = Math.hypot(W10B[0] - W10A[0], W10B[2] - W10A[2]), d = f.x / U / 1.6;
  const pos: V3 = [W10A[0] + ((W10B[0] - W10A[0]) / L) * d, 0, W10A[2] + ((W10B[2] - W10A[2]) / L) * d];
  const people: P3[] = [
    {id: 'nick', pos, draw: (p: PP) => {
      const lr = locoRig(f, {scale: p.scale, groundY: p.y, originX: 0, front: true}), ft = lr.life.feet, kf = 0.1;
      return <LampRig {...p} look={NICHOLAS_HOODED} holy back t={t} seed={21} shadow={false} autoPose={false} darts={false} weight={false}
        hands={{l: [-112, -230], r: [114, -232]}} handShape={never({l: 'relaxed', r: 'relaxed'})}
        {...({headAdd: [lr.headAdd[0] * kf, lr.headAdd[1]], life: {...lr.life, feet: {...ft, l: {...ft.l, fwd: ft.l.fwd * kf}, r: {...ft.r, fwd: ft.r.fwd * kf}, armL: ft.armL * 0.5, armR: ft.armR * 0.5, travel: 1}}} as object)} />;
    }},
  ];
  return <NStage t={t} cam={cam} seed="a10" preset={LYCIA_NIGHT} light="moon" people={people} set={<Lane t={t} hour="night" lowLamp={0} calmFrom={[C10A.pos[0], C10A.pos[2]]} />} />;
};

/* ============================================================================================================ S11 THE GOLD */
const C11A: Cam3 = {pos: [3.1, 2.06, -1.45], target: [0.45, 0.8, -2.45], fov: 40};
const C11B: Cam3 = {pos: [2.92, 2.0, -1.52], target: [0.45, 0.82, -2.45], fov: 40};
/** the bag is held upside down over the table by its bottom; the gold runs out of its neck (17 cm below the hand) */
const HG: V3 = [0.5, 1.12, -2.5];
const gHash = (n: number) => { const s = Math.sin(n * 91.7 + 13.1) * 43758.5453; return s - Math.floor(s); };
/** one coin out of the neck: falls, lands on the wood, one small bounce; coin 4 rolls away and falls flat */
const goldCoin = (t: number, i: number) => {
  const t0 = 17.8 + i * 0.045, u = t - t0;
  if (u < 0) return null;
  const n0: V3 = [HG[0] + 0.01, HG[1] - 0.17, HG[2] + 0.02], v: V3 = [(gHash(i) - 0.5) * 0.5, -0.25, (gHash(i + 7) - 0.5) * 0.7];
  const top = TBL.y + 0.004 + 0.006 * (i % 3), drop = n0[1] - top, T1 = (v[1] + Math.sqrt(v[1] * v[1] + 19.6 * drop)) / 9.8;
  const k = Math.min(u, T1);
  const x = n0[0] + v[0] * k, z = n0[2] + v[2] * k;
  if (u < T1) return {p: [x, n0[1] + v[1] * k - 4.9 * k * k, z] as V3, tilt: (u * 6 + i * 0.3) % 1, rot: u * 520 + i * 40};
  const w = u - T1, hop = 0.012 * Math.abs(Math.sin(Math.min(w, 0.16) * Math.PI / 0.16)) * (w < 0.16 ? 1 : 0);
  if (i === 4) { const r = 0.22 * (1 - Math.exp(-w * 3)); return {p: [x + 0.04 * r, top + hop, z - r] as V3, tilt: w < 0.55 ? 0.08 : mix(0.08, 0.72, c01((w - 0.55) / 0.14)), rot: 90}; }
  return {p: [x, top + hop, z] as V3, tilt: 0.72, rot: 10 + i * 33};
};
export const Gold: Shot = ({t}) => {
  const u = t - CUT.s11, cam = mixCam(C11A, C11B, ease(u / (CUT.s12 - CUT.s11)));
  const tip = ease((t - (CUT.s11 - 0.1)) / 0.3), rot = mix(120, 168, tip) + 3 * Math.sin(t * 9);
  const shake = 3 * Math.sin(t * 31) * c01((t - 17.85) / 0.1);
  const people: P3[] = [
    seatedFather(cam, 'a11f', (layer, p) => {
      const r = toRig(cam, p, HG), l = toRig(cam, p, [0.42, TBL.y + 0.02, -2.18]);
      return (
        <LampRig {...p} layer={layer} look={FATHER} t={t} seed={41} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
          acting={never([[-1, 'awe'], [18.0, 'relief']])} aim={[0.15, 0.75]} pitch={0.3} headOffset={[0, 8]}
          hands={{l, r: [r[0] + shake, r[1]]}} handShape={never({l: 'open', r: 'grip'})}
          hold={{r: <Purse x={0} y={0} s={400} rot={rot} />}} />
      );
    }),
  ];
  const coins = Array.from({length: 12}, (_, i) => goldCoin(t, i));
  return (
    <NStage t={t} cam={cam} seed="a11" preset={LYCIA_MORNING} light="sun" dim={0.2} sky={false} grade="neutral" people={people}
      set={<PoorRoom t={t} lamp={0} door={1}><PoorTable t={t} lamp={0} /></PoorRoom>}
      over={<g>{coins.map((c, i) => { if (!c) return null; const q = scr(cam, c.p); return <Coin key={i} x={q.x} y={q.y} s={q.ppm * 1.05} tilt={c.tilt} rot={c.rot} />; })}</g>} />
  );
};

/* ============================================================================================================ THE WEDDINGS */
/** a wreath of green leaves on a bride's veil (drawn over the head; `x, y` = the top of the head in the picture) */
const Wreath: React.FC<{x: number; y: number; s: number; tilt?: number}> = ({x, y, s, tilt = 0}) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tilt.toFixed(2)}) scale(${s.toFixed(4)})`}>
    <path d="M -128 30 Q 0 -8 128 30" fill="none" stroke={INK} strokeWidth={30} strokeLinecap="round" />
    <path d="M -128 30 Q 0 -8 128 30" fill="none" stroke="#4E7A3A" strokeWidth={18} strokeLinecap="round" />
    {Array.from({length: 13}, (_, i) => { const k = i / 12, px = -128 + 256 * k, py = 30 - 38 * 4 * k * (1 - k), a = (k - 0.5) * 50 + (i % 2 ? 40 : -40);
      return <ellipse key={i} cx={px} cy={py - 6} rx={20} ry={9} transform={`rotate(${a.toFixed(0)} ${px.toFixed(1)} ${(py - 6).toFixed(1)})`} fill={i % 3 ? '#6A9A4A' : '#8AB45A'} stroke={INK} strokeWidth={4} />; })}
    {[-60, 0, 60].map((px) => <circle key={px} cx={px} cy={px === 0 ? -4 : 2} r={9} fill="#F2E6B0" stroke={INK} strokeWidth={3} />)}
  </g>
);
/** the bride's head top in the picture (her rig drawn at p): used to place the wreath */
const headTop = (p: PP): Pt => [p.x, p.y - 668 * p.scale];
const DOOR = LOW_H.door;
const doorClip = (cam: Cam3, id: string, children: React.ReactNode) => <ClipQuad id={id} cam={cam} quad={openingQuad({x: DOOR.x, y: 0.1, w: DOOR.w, h: DOOR.h - 0.1}, 0)}>{children}</ClipQuad>;

/* ============================================================================================================ S12 THE FIRST BRIDE */
/** the eldest steps out of the door and to the left; her father waits beside the door; her two sisters stay in the doorway */
const B12A: V3 = [1.72, 0, -0.12], B12B: V3 = [1.14, 0, 0.6], F12: V3 = [0.56, 0, 0.8];
const L12 = Math.hypot(B12B[0] - B12A[0], B12B[2] - B12A[2]);
// high enough that the field wall behind the camera never stands between the lens and their feet
const C12A = frameExact(0, [1.2, 1.45, 0.5], 4.5, 680, 8, 12, 34, 540) as Cam3;
const C12B = frameExact(0, [1.18, 1.45, 0.52], 4.25, 680, 7, 12, 34, 540) as Cam3;
export const R12: Route = planRoute({t0: CUT.s12 - 0.9, x0: 0, legs: [{to: L12 * U, style: 'joyful'}], seed: 13, facing0: 1});   // already stepping out when the shot opens; stops at 19.33
export const Bride1: Shot = ({t}) => {
  const cam = mixCam(C12A, C12B, ease((t - CUT.s12) / (CUT.s13 - CUT.s12)));
  const f = routeAt(R12, t), moving = t > R12.t0 && t < R12.tEnd, d = c01(f.x / U / L12);
  const bpos: V3 = [mix(B12A[0], B12B[0], d), 0, mix(B12A[2], B12B[2], d)];
  const reach = ease((t - 19.2) / 0.42), bp = rigAt(cam, bpos, 1.62);
  const people: P3[] = [
    {id: 'second', pos: [DOOR.x - 0.16, 0, -0.55], height: 1.58, shade: true, draw: (p: PP) => doorClip(cam, 'a12s',
      <LampRig {...p} look={SECOND} t={t} seed={62} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} acting={never([[-1, 'gentle'], [19.2, 'smile']])} aim={[-0.5, 0.1]} turn={-0.18}
        hands={{l: [-60, -330], r: [70, -320]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />)},
    {id: 'youngest', pos: [DOOR.x + 0.2, 0, -0.5], height: 1.45, shade: true, draw: (p: PP) => doorClip(cam, 'a12y',
      <LampRig {...p} look={YOUNGEST} t={t} seed={63} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} acting={never([[-1, 'worried'], [19.3, 'gentle']])} aim={[-0.6, 0.15]} turn={-0.2}
        hands={{l: [-40, -400], r: [96, -236]}} handShape={never({l: 'grip', r: 'relaxed'})} />)},
    {id: 'bride', pos: bpos, height: 1.62, draw: (p: PP) => {
      const wk = moving ? locoRig(f, {scale: p.scale, groundY: p.y, originX: 0, front: true}) : null, kf = 0.1;
      const walk = wk ? ({headAdd: [wk.headAdd[0] * kf, wk.headAdd[1]], life: {...wk.life, blink: 0, feet: {...wk.life.feet, l: {...wk.life.feet.l, fwd: wk.life.feet.l.fwd * kf}, r: {...wk.life.feet.r, fwd: wk.life.feet.r.fwd * kf}, armL: 0.3, armR: 0.3, travel: 1}}}) : {};
      const ht = headTop(p);
      return <g>
        <LampRig {...p} look={bride(ELDEST)} t={t} seed={61} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} acting={never([[-1, 'gentle'], [T.safe - 0.1, 'smile']])} aim={[mix(0.05, -0.3, reach), 0]} turn={mix(0.02, -0.12, reach)}
          hands={{l: [-40, -330], r: [34, -326]}} handShape={never({l: 'relaxed', r: 'relaxed'})} {...(walk as object)} />
        <Wreath x={ht[0]} y={ht[1] + 4 * p.scale} s={p.scale * 0.9} />
      </g>;
    }},
    {id: 'father', pos: F12, draw: (p: PP) => {
      // his right hand comes to rest on her left shoulder (the near side of her, toward him)
      const sh: Pt = [(bp.x - 100 * bp.scale - p.x) / p.scale, (bp.y - 420 * bp.scale - p.y) / p.scale];
      return <LampRig {...p} look={FATHER} t={t} seed={41} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        acting={never([[-1, 'awe'], [18.9, 'relief'], [T.safe, 'joy']])} aim={[mix(0.5, 0.35, reach), 0.05]} turn={0.28} pitch={0.04}
        hands={{l: [-104, -230], r: lerp2([104, -232], sh, reach)}} handShape={never({l: 'relaxed', r: reach > 0.6 ? 'grip' : 'relaxed'})} />;
    }},
  ];
  return (
    <NStage t={t} cam={cam} seed="a12" preset={LYCIA_MORNING} people={people} set={<Lane t={t} hour="morning" lowDoor={1} trees={false} />}>
      <Label text="1 OF 3 SAFE" at={CUT.s12 + 0.08} until={CUT.s13} x={540} y={300} anchor="middle" size={78} t={t} />
    </NStage>
  );
};

/* ============================================================================================================ S14 THE SECOND BRIDE */
// the bride nearest the lens; the youngest behind her; the father a little nearer than the youngest, so his hand is on top
const B14: V3 = [1.5, 0, 0.8], Y14: V3 = [2.02, 0, 0.3], F14: V3 = [2.64, 0, 0.5];
const C14A = frameExact(0, [2.04, 1.42, 0.5], 3.4, 740, -16, 3, 34, 540) as Cam3;
const C14B = frameExact(0, [2.04, 1.42, 0.5], 3.2, 740, -14, 3, 34, 540) as Cam3;
export const Bride2: Shot = ({t}) => {
  const cam = mixCam(C14A, C14B, ease((t - CUT.s14) / (CUT.s15 - CUT.s14)));
  const step = ease((t - CUT.s14) / 0.6), look = ease((t - 21.5) / 0.4);
  const bpos: V3 = [B14[0], 0, B14[2] - 0.35 * (1 - step)];
  const yp = rigAt(cam, Y14, 1.45);
  const people: P3[] = [
    {id: 'bride', pos: bpos, height: 1.6, draw: (p: PP) => { const ht = headTop(p); return <g>
      <LampRig {...p} y={p.y - 6 * Math.sin(Math.PI * step) * p.scale} look={bride(SECOND)} t={t} seed={62} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} acting={never([[-1, 'gentle'], [T.daughter2, 'smile']])} aim={[0.1, 0]} turn={0.05}
        hands={{l: [-100, -236], r: [44, -318]}} handShape={never({l: 'relaxed', r: 'grip'})} />
      <Wreath x={ht[0]} y={ht[1] + 4 * p.scale} s={p.scale * 0.9} /></g>; }},
    {id: 'youngest', pos: Y14, height: 1.45, draw: (p: PP) => (
      <LampRig {...p} look={YOUNGEST} t={t} seed={63} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}} acting={never([[-1, 'gentle'], [21.7, 'concern']])} aim={[-0.5, 0]} turn={-0.2}
        hands={{l: [-40, -352], r: [98, -236]}} handShape={never({l: 'grip', r: 'relaxed'})} />)},
    {id: 'father', pos: F14, draw: (p: PP) => {
      const sh: Pt = [(yp.x + 96 * yp.scale - p.x) / p.scale, (yp.y - 420 * yp.scale - p.y) / p.scale];   // her near shoulder
      return <LampRig {...p} look={FATHER} t={t} seed={41} shadow={false} autoPose={false} darts={false} weight={false} life={{blink: 0}}
        acting={never([[-1, 'relief'], [21.55, 'worried']])} aim={[mix(-0.4, -0.9, look), mix(0.05, 0, look)]} turn={mix(-0.2, -0.42, look)} pitch={0.02}
        hands={{l: sh, r: [104, -230]}} handShape={never({l: 'grip', r: 'relaxed'})} />;
    }},
  ];
  return (
    <NStage t={t} cam={cam} seed="a14" preset={LYCIA_MORNING} people={people} set={<Lane t={t} hour="morning" lowDoor={1} trees={false} />}>
      <Label text="2 OF 3 SAFE" at={CUT.s14 + 0.06} until={CUT.s15} x={540} y={300} anchor="middle" size={78} t={t} />
    </NStage>
  );
};
