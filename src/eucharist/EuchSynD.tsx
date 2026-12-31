/* "eucharist", GROUP D: the synagogue at Capernaum after the hard word (docs/eucharist/build_brief.md, sections 2 and 3).
   Shots S08, S09, S09b (frames 651 to 893) and S13, S13b, S14, S15, S15b, S16, S16b, S16c (frames 1181 to 1717).
     EuchShotsD   draws the shot of the video frame `frame`, nothing on any other frame. No captions, no sound.
     QUIET_D      seconds without captions: a verse card or big words say the same words there.
   THE ROOM, ITS LIGHT, THE BASKET, THE SCRAP AND THE CROWD are group A's (EuchSynA.tsx): the same hall without the carved stone, the
   same stage (one light plan, columns that hide people, the daylight of the door), the same people at the same places (SYN_PEOPLE),
   the same walk-out (leavingCrowd, by the clock of the opening). Ours here:
     - `Sitter`: a person on a bench step who can be seen near and can get up (A's seatedDraw is for far people only);
     - `FloorSitter` and TWELVE: where each of the Twelve stands or sits (Peter at the plan's place);
     - three places changed for ONE shot each, said at the shot: the woman of S08, the mother and her boy of S09b, Peter in S16c. */
import React from 'react';
import type {Look} from '../characters/Person';
import {PROPORTIONS, figureFit} from '../characters/Proportions';
import {LAMP_STEP_2027, LampRig, type LampRigProps} from '../engine/Lampstand';
import type {V3} from '../engine/Stylized3DEnvironment';
import type {Cam3} from '../engine/camera/Lens';
import {projectPoint} from '../engine/camera/Lens';
import {foldedHands, forearmAngle, handOnChest, handOnShoulder, rigProps, type Placed, type TH} from '../engine/hands/TwoHands';
import {locoRig, planRoute, routeAt} from '../engine/motion/Locomotion';
import {lineAt, routePlace3} from '../engine/motion/WalkPlace3';
import {Label, VerseCard, WORD_COL} from '../engine/words/WordsKit';
import {APOSTLE_BODIES, Apostle, Jesus, Peter, SAYS} from './EuchCast';
import {FPS, S, at, fr, wordsE} from './euchTimes';
import {EuchSynStage, GreyWords, JESUS_AT, PETER_AT, SYN_PEOPLE, basketP, leaver, leaverP, leavingCrowd, scrapP, turnedFor, type Leaver, type SynP, type SynWho} from './EuchSynA';

/* ============================================================================================================ small tools */
type PP = {x: number; y: number; scale: number};
type Body = SynWho['body'];
type Rig = Partial<LampRigProps>;
type Pt = [number, number];
const INK = '#1B1611';
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpP = (a: Pt, b: Pt, k: number): Pt => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
const turnTo = (a: number, b: number, k: number) => a + (((((b - a) % 360) + 540) % 360) - 180) * k;
/** where an OPEN hand points while its arm is still on the way (k 0..1): along its own forearm first, and only over the last half on
    to `to`. (With the final direction from the first frame the wrist bent a right angle while the arm still hung: clip, 2026-12-30.) */
const openAlong = (H: Pt, side: number, to: number, k: number, E?: Pt): number =>
  turnTo(E ? (Math.atan2(H[1] - E[1], H[0] - E[0]) * 180) / Math.PI : forearmAngle(H, side), to, sm(0.45, 1, k));
/** an eased 0..1 between two moments (never linear) */
const sm = (a: number, b: number, t: number) => { const x = c01((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const mixHex = (a: string, b: string, k: number) => { const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], k)).toString(16).padStart(2, '0')).join(''); };
const fitOf = (b: {age?: number; heightK?: number}) => figureFit({age: b.age, heightK: b.heightK}, PROPORTIONS.grown);
const camLerp = (a: Cam3, b: Cam3, k: number): Cam3 => ({pos: [lerp(a.pos[0], b.pos[0], k), lerp(a.pos[1], b.pos[1], k), lerp(a.pos[2], b.pos[2], k)], target: [lerp(a.target[0], b.target[0], k), lerp(a.target[1], b.target[1], k), lerp(a.target[2], b.target[2], k)], fov: lerp(a.fov, b.fov, k)});
const rigOf = (b: Body) => b as unknown as LampRigProps;
/** the hanging hands of a person who stands: the back of the hand shows, the thumb toward the body */
/* two hands that hang are never one shape mirrored: the right one is turned further in and curled more, and hangs a little higher */
const HANG_R: TH = {kind: 'relaxed', roll: 46, curl: [4, 10, 16, 24]};
const HANG: Rig = {hands: {l: [-104, -232], r: [101, -224]}, trueHand: {l: {kind: 'relaxed', roll: 30}, r: HANG_R}};
const REST: TH = {kind: 'rest', palm: [90, -74]}, LOOSE: TH = {kind: 'relaxed', roll: 30};
/** is this person in the picture? Background people whose head the border of the frame would cut are left out (`wide`: keep them). */
const inView = (cam: Cam3, pos: V3, wide = false) => { const q = projectPoint(cam, [pos[0], pos[1] + 1, pos[2]]); return q.depth > 0.7 && (wide ? q.x > -260 && q.x < 1340 : q.x > 105 && q.x < 975); };
const who = (key: string) => SYN_PEOPLE.find((w) => w.key === key) as SynWho;

/* ============================================================================================================ people who stand and sit */
/* SITTING ON A STONE STEP, seen from the front. The rig is lowered until its hips are on the step and cut at the knees; the lap, the shins
   and the feet are drawn here in the person's own cloth. `k` 1 = seated, 0 = standing (a rise passes through: the lap gets thin, then the
   rig's own legs carry the body). Numbers are rig units above the floor point of the FEET. */
const SIT = {drop: 96, knee: 128, lap: 186};
const Sitter: React.FC<{id: string; p: PP; body: Body; k?: number; t: number; seed: number; rig?: Rig}> = ({id, p, body, k = 1, t, seed, rig = {}}) => {
  const look = body.look as Look, u = p.scale * fitOf(body), seated = k >= 0.5, drop = SIT.drop * k * u;
  const cloth = (look.himation as string | undefined) ?? look.robe ?? '#8A7A64', dark = mixHex(cloth, '#17120E', 0.32), light = mixHex(cloth, '#F2E2C2', 0.16), skin = look.skin, skinD = mixHex(look.skin, '#5A3A22', 0.3);
  const hands: Rig = seated ? {hands: {l: [-54, -284], r: [50, -280]}, trueHand: {l: REST, r: REST}} : HANG;
  const props = {...rigOf(body), x: p.x, y: p.y + drop, scale: p.scale, t, seed, shadow: false, alive: 'breath' as const, acting: moodOf(seed), ...hands, ...rig};
  if (!seated) return <g><defs><clipPath id={id}><rect x={p.x - 900 * u} y={p.y - 1400 * u} width={1800 * u} height={1400 * u + 3 * u} /></clipPath></defs><g clipPath={`url(#${id})`}><LampRig {...props} /></g></g>;
  const thin = c01((k - 0.5) * 2), lapTop = lerp(SIT.knee + 16, SIT.lap, thin), kn = SIT.knee;
  return (
    <g>
      <defs><clipPath id={id}><rect x={p.x - 900 * u} y={p.y - 1400 * u} width={1800 * u} height={1400 * u - (kn + 14) * u} /></clipPath></defs>
      <g clipPath={`url(#${id})`}><LampRig {...props} /></g>
      <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${u.toFixed(4)})`} strokeLinejoin="round" strokeLinecap="round">
        {look.short ? <>
          {[-1, 1].map((sd) => <path key={sd} d={`M ${sd * 68} ${-kn} L ${sd * 26} ${-kn} L ${sd * 30} -18 L ${sd * 62} -18 Z`} fill={sd < 0 ? skin : skinD} stroke={INK} strokeWidth={7} />)}
        </> : <>
          <path d={`M -90 ${-kn} L 90 ${-kn} L 84 -12 Q 0 0 -84 -12 Z`} fill={dark} stroke={INK} strokeWidth={7} />
          <path d={`M -34 ${-kn + 6} Q -30 -60 -36 -14 M 30 ${-kn + 6} Q 36 -60 30 -12`} fill="none" stroke={INK} strokeOpacity={0.28} strokeWidth={5} />
        </>}
        {[-1, 1].map((sd) => <g key={sd} transform={`translate(${sd * 46} 0) scale(${sd} 1)`}>
          <path d="M -24 -20 Q -30 -4 -22 2 L 26 2 Q 36 0 32 -10 Q 20 -22 2 -24 Z" fill={skin} stroke={INK} strokeWidth={6} />
          <path d="M -6 -22 L 14 0 M 12 -18 L -14 0" fill="none" stroke="#5A3E26" strokeWidth={5} />
        </g>)}
        <path d={`M -100 ${-kn - 22} C -106 ${-lapTop + 10}, -90 ${-lapTop}, -62 ${-lapTop} L 62 ${-lapTop} C 90 ${-lapTop}, 106 ${-lapTop + 10}, 100 ${-kn - 22} C 98 ${-kn - 2}, 82 ${-kn + 8}, 54 ${-kn + 6} C 30 ${-kn + 4}, 12 ${-kn + 10}, 0 ${-kn + 10} C -12 ${-kn + 10}, -30 ${-kn + 4}, -54 ${-kn + 6} C -82 ${-kn + 8}, -98 ${-kn - 2}, -100 ${-kn - 22} Z`} fill={cloth} stroke={INK} strokeWidth={7} />
        <path d={`M -86 ${-kn - 16} Q -56 ${-kn - 34} -24 ${-kn - 16} M 24 ${-kn - 16} Q 56 ${-kn - 34} 86 ${-kn - 16}`} fill="none" stroke={light} strokeWidth={6} opacity={0.75 * thin} />
        <path d={`M 0 ${-lapTop + 8} L 0 ${-kn + 6}`} stroke={dark} strokeWidth={6} opacity={0.6} />
      </g>
      <LampRig {...props} layer="arms" />
    </g>
  );
};
/** one of the crowd on his bench seat (`w.spot` = the floor point in front of the seat). `fwd`: metres he has come off the bench. */
const sit = (w: SynWho, t: number, o: {k?: number; rig?: Rig; blur?: number; dim?: number; fwd?: number} = {}): SynP => {
  const pos: V3 = [w.spot[0] - Math.sign(w.spot[0]) * (o.fwd ?? 0), 0, w.spot[2]];
  return {id: w.key, pos, blur: o.blur, dim: o.dim, shadowPose: (o.k ?? 1) >= 0.5 ? 'sit' : undefined, draw: (p) => <Sitter id={`sit-${w.key}`} p={p} body={w.body} k={o.k} t={t} seed={w.seed} rig={o.rig} />};
};
/** getting up from a step, by eye from a real rise: the head comes forward and down first, then the legs push */
const riseAt = (t: number, t0: number, dur = 0.8) => {
  const u = c01((t - t0) / dur), k = 1 - sm(0.22, 1, u), lean = Math.sin(Math.PI * c01(u / 0.7)) * (1 - 0.4 * u);
  return {k, fwd: 0.22 * sm(0.3, 1, u), rig: {pitch: 0.42 * lean, headOffset: [0, 16 * lean] as Pt} as Rig};
};
/* SITTING ON THE FLOOR with crossed legs, seen from the front (disciples sat on the floor at a teacher's feet). The rig is lowered until
   its hips are on the floor and cut under the belt; the crossed legs under the long tunic are drawn here, in the man's own cloth; the
   hands lie on the knees (the arms are drawn once more on top). Numbers are rig units above the floor. Only for men in long tunics. */
const FLOOR = {drop: 205, cut: 70};
const FloorSitter: React.FC<{id: string; p: PP; body: Body; t: number; seed: number; rig?: Rig; holy?: boolean}> = ({id, p, body, t, seed, rig = {}, holy}) => {
  const look = body.look as Look, u = p.scale * fitOf(body), D = FLOOR.drop;
  const cloth = look.robe ?? '#8A7A64', dark = mixHex(cloth, '#17120E', 0.3), fold = mixHex(cloth, '#17120E', 0.48), light = mixHex(cloth, '#F2E2C2', 0.18), skin = look.skin;
  const props = {...rigOf(body), x: p.x, y: p.y + D * u, scale: p.scale, t, seed, shadow: false, holy, alive: 'breath' as const, acting: [[-1, 'repose', 1]] as LampRigProps['acting'],
    hands: {l: [-94, -(102 + D)] as Pt, r: [92, -(100 + D)] as Pt}, trueHand: {l: REST, r: REST}, ...rig};
  return (
    <g>
      <defs><clipPath id={id}><rect x={p.x - 900 * u} y={p.y - 1500 * u} width={1800 * u} height={1500 * u - FLOOR.cut * u} /></clipPath></defs>
      <ellipse cx={p.x} cy={p.y + 2 * u} rx={206 * u} ry={18 * u} fill="#15100C" opacity={0.2} />
      <g clipPath={`url(#${id})`}><LampRig {...props} /></g>
      <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${u.toFixed(4)})`} strokeLinejoin="round" strokeLinecap="round">
        <g transform="translate(84 -11) rotate(-7)">
          <path d="M -30 -8 Q -35 7 -18 9 L 24 9 Q 36 6 31 -5 Q 14 -15 -8 -15 Z" fill={skin} stroke={INK} strokeWidth={6} />
          <path d="M -6 -14 L 10 9 M 12 -12 L -12 8" fill="none" stroke="#5A3E26" strokeWidth={5} />
        </g>
        <path d="M -70 -76 C -100 -114, -168 -116, -192 -74 C -206 -42, -188 -6, -142 0 L 62 0 C 112 0, 152 -2, 174 -12 C 200 -26, 204 -48, 192 -74 C 168 -116, 100 -114, 70 -76 C 40 -64, -40 -64, -70 -76 Z" fill={cloth} stroke={INK} strokeWidth={7} />
        <path d="M -196 -46 C -200 -16, -178 -3, -142 -2 L 62 -2 C 110 -2, 150 -4, 172 -13 C 120 -24, -120 -18, -196 -46 Z" fill={dark} opacity={0.6} />
        <path d="M -176 -62 C -110 -46, -30 -30, 60 -14" fill="none" stroke={fold} strokeWidth={6} opacity={0.8} />
        <path d="M 178 -64 C 120 -54, 58 -44, 6 -30" fill="none" stroke={fold} strokeWidth={6} opacity={0.8} />
        <path d="M -150 -106 Q -178 -96 -188 -72 M 150 -106 Q 178 -96 188 -74" fill="none" stroke={light} strokeWidth={6} opacity={0.75} />
        <path d="M -44 -66 Q 0 -52 44 -66" fill="none" stroke={fold} strokeWidth={5} opacity={0.5} />
      </g>
      <LampRig {...props} layer="arms" />
    </g>
  );
};
/** the face of a listener after the hard word: troubled, grave or set; never a smile (the cast's resting face has one), never one face for all */
/* (the rig adds its storybook smile to every face: only a mouth of -5 or lower ends LEVEL. 'solemn' and 'serious' still smiled in the stills.) */
function moodOf(seed: number): LampRigProps['acting'] { const k = ((seed % 3) + 3) % 3; return [[-1, k === 0 ? 'worried' : k === 1 ? 'repose' : 'stern', 1]]; }
/** THE FULL ROOM for this camera: everyone of SYN_PEOPLE at his place (A's places), except `skip` and the man with the bread, whom
    no shot of the full room shows (as in A's shots). Seated people sit, standing people face Christ. */
const fullRoom = (t: number, cam: Cam3, o: {skip?: string[]; blur?: number; dim?: number} = {}): SynP[] =>
  SYN_PEOPLE.filter((w) => w.key !== 'bread' && !(o.skip ?? []).includes(w.key) && inView(cam, w.spot)).map((w) => {
    if (w.seated) return sit(w, t, {blur: o.blur, dim: o.dim});
    return {id: w.key, pos: w.spot, blur: o.blur, dim: o.dim, draw: (p: PP) => <LampRig {...rigOf(w.body)} {...p} t={t} seed={w.seed} turned={turnedFor(cam, w.spot, JESUS_AT)} shadow={false} acting={moodOf(w.seed)} />};
  });

/* ============================================================================================================ Christ and the Twelve */
/* HIS HELD STANCE (the lead's note, 2026-12-30): one hand rests over the other at the waist, the shoulders down and level; never two
   arms hanging straight. HELD has the right hand on top (the right hand is free to rise), HELD_L the left hand on top. */
type Held = {hands: {l: Pt; r: Pt}; trueHand: {l: TH; r: TH}};
const HELD = rigProps(foldedHands([0, -296])) as unknown as Held, HELD_L = rigProps(foldedHands([0, -296], 'l')) as unknown as Held;
/** Christ at His place. His face is calm in every shot: never a grin, never anger. */
const christ = (t: number, rig: Rig = {}, o: {dim?: number; blur?: number} = {}): SynP =>
  ({id: 'jesus', pos: JESUS_AT, dim: o.dim ?? 0.3, blur: o.blur, draw: (p) => <Jesus {...p} t={t} seed={61} shadow={false} acting={[[-1, 'peaceful']]} {...HELD} {...rig} />});
/** THE TWELVE who stayed: Peter at the plan's place; six stand behind and five sit on the floor before them, at the Teacher's feet. i = the Apostle index of EuchCast (0 Andrew,
    1 John). Placed for the wide shot S15 so that all twelve faces can be counted; the same places in S16. */
export const TWELVE: {i: number; pos: V3; sit?: boolean; tilt?: number; look?: number}[] = [
  /* (2026-12-30, the lead's note: eye level, heads 150 px or more.) Two rows that the camera of S15 sees one ABOVE the other: six
     stand at the back, five sit on the floor before them, Peter stands in front at the right. Each row is a line across the view. */
  {i: 4, pos: [-3.02, 0, -0.61], tilt: 2}, {i: 6, pos: [-2.58, 0, -0.94]}, {i: 2, pos: [-2.15, 0, -1.26], tilt: -3}, {i: 7, pos: [-1.74, 0, -1.57], tilt: 2},
  {i: 3, pos: [-1.33, 0, -1.86]}, {i: 1, pos: [-0.91, 0, -2.1], tilt: 2},
  {i: 9, pos: [-1.94, 0, -0.31], sit: true}, {i: 8, pos: [-1.57, 0, -0.64], sit: true, tilt: -2}, {i: 10, pos: [-1.21, 0, -0.96], sit: true, tilt: 2}, {i: 0, pos: [-0.85, 0, -1.27], sit: true},
  {i: 5, pos: [-0.51, 0, -1.57], sit: true, tilt: -2},
];
/** a turn the rig has a drawing for: between the three-quarter view and the profile it stays at the three-quarter view */
const soft = (tn: number) => (Math.abs(tn) > 36 && Math.abs(tn) < 140 ? Math.sign(tn) * 36 : tn);
const SIDE_HANDS = true;
const eleven = (t: number, cam: Cam3, o: {blur?: number; dim?: number; standing?: boolean} = {}): SynP[] => TWELVE.filter((a) => inView(cam, a.pos, true) && !(o.standing && a.sit)).map((a) => {
  const tn = soft(turnedFor(cam, a.pos, JESUS_AT)), acting: LampRigProps['acting'] = [[-1, a.i % 3 === 0 ? 'worried' : a.i % 3 === 1 ? 'repose' : 'concern', a.i % 3 === 0 ? 0.9 : 1]];
  if (a.sit) {
    /* the hands rest in the lap or on the man's OWN thighs (never out on the knees: from the side they landed on the next man) */
    const D = FLOOR.drop, lapL: Pt = [-34, -(82 + D)], lapR: Pt = [28, -(80 + D)];
    const lap0: Rig = a.i === 8 || a.i === 9 ? {hands: {l: lapL, r: lapR}} : a.i === 10 ? {hands: {l: [-94, -(102 + D)], r: lapR}} : a.i === 5 ? {hands: {l: lapL, r: [92, -(100 + D)]}} : {};
    /* (round 7 of the hands: with the hands in the lap the arm is folded toward us and the rig ends the sleeve in a round tube with the cuff band inside it; both blind reviewers named it every round. The arms now hang at his sides, the hands by his hips: a straight sleeve, the cuff at its end, the hand below it.) */
    const lap: Rig = SIDE_HANDS ? {hands: {l: [-98, -(36 + D)], r: [95, -(34 + D)]}, trueHand: HANG.trueHand} : lap0;
    return {id: `ap${a.i}`, pos: a.pos, blur: o.blur, dim: o.dim, noShadow: true,
      draw: (p: PP) => <FloorSitter id={`fl-${a.i}`} p={p} body={APOSTLE_BODIES[a.i] as Body} holy t={t} seed={20 + a.i} rig={{lookX: Math.sign(tn) * 0.6, tilt: a.tilt ?? 0, acting, ...lap}} />};
  }
  return {id: `ap${a.i}`, pos: a.pos, blur: o.blur, dim: o.dim,
    draw: (p: PP) => <Apostle i={a.i} {...p} t={t} seed={20 + a.i} shadow={false} turned={tn} tilt={a.tilt ?? 0} acting={acting} {...HANG} />};
});
const peterP = (t: number, rig: Rig = {}, o: {blur?: number; dim?: number; pos?: V3} = {}): SynP =>
  ({id: 'peter', pos: o.pos ?? PETER_AT, blur: o.blur, dim: o.dim, draw: (p) => <Peter {...p} t={t} seed={71} shadow={false} acting={[[-1, 'worried', 0.55]]} {...rig} />});

/* ============================================================================================================ the shots */
const T = {S08: S.S08, S09: S.S09, S09b: S.S09b, END1: S.S10, S13: S.S13, S13b: S.S13b, S14: S.S14, S15: S.S15, S15b: S.S15b, S16: S.S16, S16b: S.S16b, S16c: S.S16c, END2: S.S17};
type ShotP = {t: number};

/* ---- S08: "He said it harder." Three faces among those who argued: the man who asked puts his hand to his collar, the woman behind
        them opens her eyes wide (her hand goes to her chest), the older man's brows knit, his hand on the fold of his cloak. Locked.
        (The woman, c10, stands 1.2 m nearer to them than in A's wide shots, so that her face is seen between the two men.) */
const CAM08: Cam3 = {pos: [-0.6, 1.4, -2.6], target: [-2.14, 1.4, 3.17], fov: 44};
const WOMAN08: V3 = [-2.02, 0, 3.44];
const Shot08: React.FC<ShotP> = ({t}) => {
  const cam = CAM08, u = t - T.S08, up = sm(0.04, 0.5, u), A = who('argA'), B = who('argB'), W = who('c10'), wc = handOnChest('l', [-8, -350]);
  const face = (pos: V3) => turnedFor(cam, pos, JESUS_AT), wq = projectPoint(cam, WOMAN08), wh = projectPoint(cam, [WOMAN08[0], 1.75, WOMAN08[2]]);
  let wp: PP | null = null;
  const woman = (p: PP, layer: 'body' | 'arms') => <LampRig {...rigOf(W.body)} {...p} t={t} seed={W.seed} shadow={false} lookX={Math.sign(face(WOMAN08)) * 0.5} acting={[[T.S08 - 0.5, 'repose', 1], [T.S08 + 0.08, 'worried', 1]]}
    hands={{l: lerpP([-104, -232], wc.hands.l as Pt, sm(0.1, 0.6, u)), r: [103, -228]}} trueHand={{l: sm(0.1, 0.6, u) > 0.6 ? wc.trueHand.l : LOOSE, r: LOOSE}} layer={layer} />;
  const people: SynP[] = [
    ...fullRoom(t, cam, {skip: ['argA', 'argB', 'c10'], blur: 2.2, dim: 0.5}),
    {id: 'c10', pos: WOMAN08, draw: (p) => { wp = p; return woman(p, 'body'); }},
    /* her arms once more OVER her mantle: the hand lies on the cloth at her chest, whole (it used to slip under the mantle's edge) */
    {id: 'c10arms', pos: [WOMAN08[0] + 0.02, 0, WOMAN08[2] - 0.06], noShadow: true, draw: () => woman(wp ?? {x: wq.x, y: wq.y, scale: Math.max(0, wq.y - wh.y) / 700}, 'arms')},
    {id: 'argB', pos: B.spot, draw: (p) => <LampRig {...rigOf(B.body)} {...p} t={t} seed={B.seed} shadow={false} turned={face(B.spot)} acting={[[T.S08 - 0.5, 'repose', 1], [T.S08 + 0.05, 'stern', 1]]}
      hands={{l: [-104, -232], r: [30, -372]}} trueHand={{l: LOOSE, r: REST}} />},
    /* his hand comes up to the neck of his tunic and takes hold of it */
    {id: 'argA', pos: A.spot, draw: (p) => <LampRig {...rigOf(A.body)} {...p} t={t} seed={A.seed} shadow={false} turned={face(A.spot)} acting={[[T.S08 - 0.5, 'worried', 0.95]]}
      hands={{l: [-126, -236], r: lerpP([103, -228], [30, -446], up)}} trueHand={{l: LOOSE, r: up > 0.6 ? REST : LOOSE}} />},
  ];
  return <EuchSynStage t={t} cam={cam} people={people} setBlur={2} doorLight={0.6} />;
};

/* ---- S09: "Unless you eat the flesh of the Son of Man and drink his blood," Christ from below, speaking, His open hand lifted; the
        daylight of the door behind Him on the left. A slow level push (about 2 % a second). */
const CAM09A: Cam3 = {pos: [1.05, 0.85, -3.75], target: [-0.02, 1.47, 1.2], fov: 50}, CAM09B: Cam3 = {pos: [0.97, 0.85, -3.36], target: [-0.02, 1.47, 1.2], fov: 50};
const Shot09: React.FC<ShotP> = ({t}) => {
  const cam = camLerp(CAM09A, CAM09B, sm(T.S09 - 0.2, T.S09b + 0.2, t)), beat = Math.sin((t - T.S09) * 2.6), up = sm(T.S09 - 0.2, T.S09 + 0.35, t);
  /* the hand swings down and out on a curve (never straight across: half way the forearm pointed at the lens and the sleeve looked empty) */
  const A9 = HELD.hands.r as Pt, B9: Pt = [212 + 3 * beat, -352 - 5 * beat], C9: Pt = [150, -258];
  const hr: Pt = [(1 - up) * (1 - up) * A9[0] + 2 * up * (1 - up) * C9[0] + up * up * B9[0], (1 - up) * (1 - up) * A9[1] + 2 * up * (1 - up) * C9[1] + up * up * B9[1]];
  const people: SynP[] = [
    ...fullRoom(t, CAM09A, {blur: 2, dim: 0.5}),
    /* the open hand goes out to His side, palm up: shoulder, elbow and wrist are all seen; the other hand stays at His waist */
    christ(t, {says: SAYS.unless, pitch: 0.02, hands: {l: HELD.hands.l, r: hr}, trueHand: {l: HELD.trueHand.l, r: up > 0.06 ? {kind: 'open', point: openAlong(hr, 1, 14, up), palm: [-90, 44]} : HELD.trueHand.r}}),
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} setBlur={1.5}>
      <VerseCard refText="John 6:53" text="Unless you eat the flesh of the Son of Man and drink his blood," note="Son of Man = His name for Himself" words={wordsE} from={T.S09 - 0.1} to={T.S09b} at={T.S09} until={T.S09b} y={474} t={t} />
    </EuchSynStage>
  );
};

/* ---- S09b: "you have no life in you." The listeners on the bench side: a fisherman on the bench gets to his feet; a mother draws
        her boy against her. Locked.
        (The mother, c1, and her boy, c7, stand 1 m nearer to the bench than in A's wide shots, where they are behind Christ and no
        camera can show them with anyone on a bench; she stands where c9 stands there, so he is not in this picture.) */
const CAM09C: Cam3 = {pos: [-0.6, 1.25, -0.5], target: [4.02, 1.0, 2.75], fov: 62};
const MOTHER: V3 = [2.9, 0, 2.52], BOY0: V3 = [2.95, 0, 1.59], BOY1: V3 = [3.07, 0, 2.01];
const SH_DX = -14, SH_DY = 30;
const Shot09b: React.FC<ShotP> = ({t}) => {
  const cam = CAM09C, u = t - T.S09b, rise = riseAt(t, T.S09b + 0.3, 0.85), pull = sm(0.55, 1.35, u), F = who('c11'), M = who('c1'), K = who('c7');
  const boy: V3 = [lerp(BOY0[0], BOY1[0], pull), 0, lerp(BOY0[2], BOY1[2], pull)], mq = projectPoint(cam, MOTHER), mh = projectPoint(cam, [MOTHER[0], 1.75, MOTHER[2]]);
  const mScale = Math.max(0, mq.y - mh.y) / 700, bq = projectPoint(cam, boy), dxU = (bq.x - mq.x) / (mScale * fitOf(M.body));
  /* the mother's near hand is laid on the boy's near shoulder (the rig's own plan, `handOnShoulder`) and she draws him in against her side (her other hand hangs);
     her arms are drawn once more OVER him. The hands follow the boy (dxU = where he is, in her own rig units). */
  const bh = projectPoint(cam, [boy[0], 1.75, boy[2]]);
  const onSh = handOnShoulder({x: mq.x, y: mq.y, scale: mScale * fitOf(M.body)} as Placed, {x: bq.x, y: bq.y, scale: (Math.max(0, bq.y - bh.y) / 700) * fitOf(K.body)} as Placed).a;
  /* (she is drawn from the front: a TURNED body has its own arms, and the front-view arms laid over the boy made a second hand behind the first) */
  const mRig: Rig = {lookX: -0.4 * (1 - pull), tilt: -4 * pull, lookY: 0.35 * pull * (1 - sm(1.5, 2.0, u)), acting: [[-1, 'repose', 1], [T.S09b + 0.4, 'worried', 1]],
    /* (the final: two blind reviewers read the hand as hanging under the boy's chin. A child's head is big, so the top of his shoulder is right under his jaw: the hand now lies lower and farther round, on the shoulder cap and upper arm) */
    hands: {l: lerpP([-104, -232], [(onSh.hands.l as Pt)[0] + SH_DX, (onSh.hands.l as Pt)[1] + SH_DY], sm(0.25, 0.75, u)), r: [101, -224]},
    trueHand: {l: sm(0.25, 0.75, u) > 0.5 ? (onSh.trueHand.l as TH) : LOOSE, r: HANG_R}};
  let mp: PP | null = null;
  const mother = (p: PP, layer: 'body' | 'arms') => <LampRig {...rigOf(M.body)} {...p} t={t} seed={M.seed} shadow={false} {...mRig} layer={layer} />;
  const people: SynP[] = [
    ...fullRoom(t, cam, {skip: ['c11', 'c1', 'c7', 'c9', 'c15'], blur: 1.4, dim: 0.5}),
    sit(F, t, {k: rise.k, fwd: rise.fwd, rig: {...rise.rig, lookX: Math.sign(turnedFor(cam, F.spot, JESUS_AT)) * 0.5, acting: [[-1, 'repose', 1], [T.S09b + 0.2, 'stern', 1]]}}),
    {id: 'c1', pos: MOTHER, draw: (p) => { mp = p; return mother(p, 'body'); }},
    {id: 'c7', pos: boy, draw: (p) => <LampRig {...rigOf(K.body)} {...p} t={t} seed={K.seed} shadow={false} turned={turnedFor(cam, boy, JESUS_AT)} tilt={5 * pull} acting={[[-1, 'worried', 0.95]]} {...HANG} />},
    /* her arms over the boy: the same figure at the same place and size, the arms only, drawn after him */
    {id: 'c1arms', pos: [boy[0] - 0.1, 0, boy[2] - 0.07], noShadow: true, draw: () => mother(mp ?? {x: mq.x, y: mq.y, scale: mScale}, 'arms')},
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} doorLight={0}>
      <Label text="YOU HAVE NO" at={T.S09b} until={T.END1} x={540} y={318} size={86} anchor="middle" t={t} g="nolife" />
      <Label text="LIFE IN YOU." at={T.S09b} until={T.END1} x={540} y={420} size={86} anchor="middle" color={WORD_COL.yellow} t={t} g="nolife" />
    </EuchSynStage>
  );
};

/* ---- S13: "For my flesh is true food," From the side of the hall, a little below His eyes: Christ, His hand laid on His own chest (the
        same hand as on "my flesh" in S04); beyond Him the bench with the basket of loaves in the daylight. Locked. */
const CAM13: Cam3 = {pos: [-4.3, 1.2, 0.4], target: [0.35, 1.385, 1.2], fov: 54};
const chestHand = (t: number, t0: number, at: Pt = [-34, -356]): Rig => {
  const lay = sm(t0, t0 + 0.7, t), c = handOnChest('l', at);
  return {hands: {l: lerpP(HELD_L.hands.l, c.hands.l as Pt, lay), r: HELD_L.hands.r}, trueHand: {l: lay > 0.08 ? c.trueHand.l : HELD_L.trueHand.l, r: HELD_L.trueHand.r}};
};
/** the hand starts up so that it lies on His chest as "my flesh" is said */
const CHEST_AT = at('my flesh', 39) - 0.45;
const Shot13: React.FC<ShotP> = ({t}) => {
  const cam = CAM13;
  const people: SynP[] = [
    basketP(),
    ...fullRoom(t, cam, {blur: 1.2, dim: 0.5}),
    /* (in this turned view the fold of His cloak lies over the place of the front view: the hand lies a little nearer His middle, so that the thumb is seen) */
    christ(t, {says: SAYS.trueFood, turned: -28, ...chestHand(t, CHEST_AT, [-18, -352])}),
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} setBlur={1} doorLight={0}>
      <VerseCard refText="John 6:55" text="For my flesh is true food, and my blood is true drink." words={wordsE} from={T.S13 - 0.1} to={T.S14} at={T.S13} until={T.S14} y={446} t={t} />
    </EuchSynStage>
  );
};

/* ---- S13b: "and my blood is true drink." From the front: He goes on, His hand still on His chest; behind Him the first of them turn
        their backs and go toward the bright door. Locked. The card of S13 stays. */
const CAM13B: Cam3 = {pos: [-1.1, 1.0, -4.4], target: [0.05, 1.27, 1.2], fov: 50};
/** who goes first, and when (seconds after the cut): [key, the door point he makes for, the moment, the walk] */
const GO13: [string, number, number, 'normal' | 'brisk' | 'stroll' | 'elder' | 'child8'][] = [['c2', -0.2, 0.15, 'brisk'], ['c10', -0.45, 0.6, 'normal'], ['c13', -0.1, 0.72, 'child8'], ['c0', 0.3, 1.05, 'normal'], ['argB', -0.35, 1.45, 'elder'], ['c8', 0.35, 1.8, 'normal']];
let GOERS: {l: Leaver; spot: V3; seed: number; lead: number}[] | null = null;
const goers = () => (GOERS ??= GO13.map(([key, dx, lead, style]) => ({l: leaver(key, who(key).spot, dx, style, {back: 0.02, lead}), spot: who(key).spot, seed: who(key).seed, lead})));
const Shot13b: React.FC<ShotP> = ({t}) => {
  const cam = CAM13B, Tc = t - T.S13b;
  const going = goers().map((g) => leaverP(g.l, Tc, cam, (lr) => {
    // he stood facing Christ; first his head, then his body come round to the door, and he goes
    const from = turnedFor(cam, g.spot, JESUS_AT), to = (lr.turned as number | undefined) ?? 180, go = Math.abs(to - from) > 180 ? to - Math.sign(to - from) * 360 : to;
    return {turned: lerp(from, go, sm(g.lead - 0.1, g.lead + 0.5, Tc)), turnedHead: lerp(from, go, sm(g.lead - 0.3, g.lead + 0.25, Tc)), acting: moodOf(g.seed)} as Rig;
  })).filter((q): q is SynP => q !== null).map((q) => ({...q, blur: 1.2, dim: 0.5}));
  const people: SynP[] = [
    ...fullRoom(t, cam, {skip: GO13.map((g) => g[0]), blur: 1.6, dim: 0.5}),
    ...going,
    christ(t, {says: SAYS.trueFood, pitch: 0.02, ...chestHand(t, CHEST_AT)}),
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} setBlur={1.2}>
      <VerseCard refText="John 6:55" text="For my flesh is true food, and my blood is true drink." words={wordsE} from={T.S13 - 0.1} to={T.S14} at={T.S13} until={T.S14} y={446} t={t} />
    </EuchSynStage>
  );
};

/* ---- S14: "So many left for good." From low by the side of the hall (0.9 m, looking a little up, as the main view of the room does):
        Christ whole and still at the left third, His hands one over the other; backs go out through the bright door (the walk-out of
        the opening, two seconds on); the scrap of bread lies on the floor in front of Him. A slow level move toward the door. */
const CAM14A: Cam3 = {pos: [-1.9, 0.9, -2.9], target: [0.21, 1.27, 4.0], fov: 56}, CAM14B: Cam3 = {pos: [-1.83, 0.9, -2.65], target: [0.28, 1.28, 4.25], fov: 56};
/** the clock of the walk-out (EuchSynA) at the first frame of this shot: the opening shows 0 to 4 */
const CLOCK14 = 2.0;
let BREAD14: Leaver | null = null;
/** the man who dropped the bread, on his way to the door (the way he takes in the opening) */
const bread14 = () => (BREAD14 ??= leaver('bread', [1.1, 0, 0.4], 0.3, 'normal', {back: 3}));
const Shot14: React.FC<ShotP> = ({t}) => {
  const cam = camLerp(CAM14A, CAM14B, sm(T.S14 - 0.4, T.S15 + 0.4, t)), Tc = CLOCK14 + (t - T.S14), b = leaverP(bread14(), Tc, cam);
  const people: SynP[] = [
    scrapP(),
    ...leavingCrowd(Tc, cam),
    ...(b ? [b] : []),
    christ(t, {pitch: 0.05, lookY: 0.25, acting: [[-1, 'solemn', 0.45]]}),
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people}>
      <VerseCard refText="John 6:66" text="Many of his disciples turned back." words={wordsE} allLit at={T.S14} until={T.S15} y={404} t={t} />
    </EuchSynStage>
  );
};

/* ---- S15: "He asked the twelve who stayed," The twelve, seen from beside Him at the eye height of the men who sit (1.0 m, level):
        six stand at the back, five sit on the floor before them, Peter stands in front at the right, whole. All look at Him: He is
        just out of the picture on the left. Behind them the bare wall and the empty hall. Locked.
        (Twelve whole heads of 150 px do not fit one row of a tall frame, and a camera above them looks down on them: so two rows,
        seen level, one above the other. The door is in the wall they FACE: it cannot be behind them while their faces are seen.) */
/* (the camera is at 1.4 m, just under the eyes of the men who stand; its axis dips 3.4 degrees, only to keep the sitters' hands above the caption band) */
const CAM15: Cam3 = {pos: [3.2, 1.4, 2.0], target: [-0.49, 1.1, -1.38], fov: 71.2};
const Shot15: React.FC<ShotP> = ({t}) => {
  const cam = CAM15;
  return (
    <EuchSynStage t={t} cam={cam} people={[scrapP(), ...eleven(t, cam), peterP(t, {turned: soft(turnedFor(cam, PETER_AT, JESUS_AT)), lookX: -0.45, ...HANG})]} doorLight={0}>
      <Label text="THE TWELVE" at={T.S15 + 0.1} until={T.S15b} x={540} y={440} size={84} anchor="middle" t={t} />
    </EuchSynStage>
  );
};

/* ---- S15b: "Do you want to go away as well?" From among the Twelve, at the eye height of those who sit at His feet (0.9 m, looking a
        little up): Christ asks it straight at us; His hand opens out to His side, toward the bright door. Locked. */
const CAM15B: Cam3 = {pos: [0.3, 0.9, -0.75], target: [-0.05, 1.2, 1.2], fov: 86};
const Shot15b: React.FC<ShotP> = ({t}) => {
  const cam = CAM15B, go = at('go away', 48.5), open = sm(go - 0.35, go + 0.3, t);
  /* the hand on the door's side leaves the other, goes out to His side and opens, palm up, toward the door; the other stays at His waist */
  /* the hand swings DOWN and out, then up (a curve through a point low at His side). The straight line passed close under the
     shoulder, where the arm had to fold double: for two or three frames the sleeve hung straight and the hand showed behind it. */
  const A0 = HELD_L.hands.l as [number, number], B0: [number, number] = [-204, -372], C0: [number, number] = [-150, -258];
  const hl: [number, number] = [(1 - open) * (1 - open) * A0[0] + 2 * open * (1 - open) * C0[0] + open * open * B0[0], (1 - open) * (1 - open) * A0[1] + 2 * open * (1 - open) * C0[1] + open * open * B0[1]];
  const people: SynP[] = [
    christ(t, {says: SAYS.goAway, pitch: 0.02, hands: {l: hl, r: HELD_L.hands.r},
      trueHand: {l: open > 0.08 ? {kind: 'open', point: openAlong(hl, -1, 172, open), palm: [-90, 46]} : HELD_L.trueHand.l, r: HELD_L.trueHand.r}}),
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} setBlur={1.5}>
      <VerseCard refText="John 6:67" text="Do you want to go away as well?" words={wordsE} from={T.S15b - 0.1} to={T.S16} at={T.S15b} until={T.S16} y={400} t={t} />
    </EuchSynStage>
  );
};

/* ---- S16 / S16b: "Peter didn't say, 'I understand.'" / "He said," Peter close. He looks past Him at the door, down at the floor, back
        to Him: his mouth is SHUT. Then his breath goes in and one hand comes up, open, toward Him. Locked.
        ("Lord," is heard at 54.3 s, while this close shot is still on: his mouth opens on his own word, never before it.) */
const CAM16: Cam3 = {pos: [2.6, 1.5, 3.3], target: [0.6, 1.17, -1.3], fov: 26};
const Shot16: React.FC<ShotP> = ({t}) => {
  const cam = CAM16, u = t - T.S16, toDoor = sm(0.15, 0.5, u) * (1 - sm(0.85, 1.15, u)), toFloor = sm(0.95, 1.3, u) * (1 - sm(1.6, 1.95, u));
  const b = t >= T.S16b ? t - T.S16b : -1, breath = b < 0 ? 0 : sm(0.1, 0.75, b), lift = b < 0 ? 0 : sm(0.25, 0.95, b);
  const said = at('I understand', 51.5);
  const rig: Rig = {turn: -0.42 + 0.12 * toDoor, lookX: -0.5 + 0.3 * toDoor + 0.2 * toFloor, lookY: 0.95 * toFloor, pitch: 0.45 * toFloor - 0.08 * breath, tilt: 3 * toFloor,
    headOffset: [0, -5 * breath], acting: [[-1, 'worried', 0.55], [T.S16 + 1.75, 'concern', 0.6], [T.S16b + 0.3, 'concern', 0.9]], says: SAYS.peter,
    hands: {l: lerpP([-104, -232], [-160, -376], lift), r: [101, -224]}, elbows: {l: lerpP([-104, -307.5], [-118, -322], lift)},
    trueHand: {l: lift > 0.1 ? {kind: 'open', point: openAlong(lerpP([-104, -232], [-160, -376], lift), -1, 172, lift, lerpP([-104, -307.5], [-118, -322], lift)), palm: [-90, 46]} : LOOSE, r: HANG_R}};
  /* behind his shoulder, soft: the one who stands next to him in the line (the men who sit are below this picture's faces and are not drawn) */
  /* Peter alone before the wall: from this side the other eleven stand and sit out of the picture on the left (their places of S15) */
  const people: SynP[] = [peterP(t, rig)];
  return (
    <EuchSynStage t={t} cam={cam} people={people} setBlur={3} doorLight={0}>
      {t >= said - 0.05 && t < T.S16b && <GreyWords lines={['I UNDERSTAND.']} x={540} y={302} size={52} strike />}
    </EuchSynStage>
  );
};

/* ---- S16c: "Lord, to whom shall we go?" The two of them, from low at the side (0.9 m, looking a little up): Peter has stepped out of
        the line to Him and speaks, his open hand toward Him; Christ has turned to him and listens, His mouth shut, His hands one over
        the other. The scrap lies on the floor between them. Locked.
        (Peter stands 1 m from Him so that both are whole and large in one picture. The Twelve are drawn only in S15 and S16.) */
const CAM16C: Cam3 = {pos: [4.3, 0.9, 0.7], target: [0, 1.135, 0.645], fov: 52.5};
const P16C_FROM: V3 = [0.2, 0, -0.4], P16C_TO: V3 = [0.05, 0, 0.17];
const LINE16C = lineAt(P16C_FROM, P16C_TO);
const ROUTE16C = planRoute({t0: T.S16c - 0.9, x0: 0, legs: [{to: Math.hypot(P16C_TO[0] - P16C_FROM[0], P16C_TO[2] - P16C_FROM[2]) * 400, style: 'normal', maxStep: LAMP_STEP_2027}], legU: 236 * fitOf({age: 40, heightK: 0.99}), seed: 77});
const Shot16c: React.FC<ShotP> = ({t}) => {
  const cam = CAM16C, f = routeAt(ROUTE16C, t), pos = LINE16C(f.x), lr = locoRig(f, {place: routePlace3(cam, LINE16C), turned: true}) as Rig;
  /* his step toward Him ends as the shot begins: he has come round to a three-quarter view and stands whole in the picture when he speaks */
  const stop = sm(T.S16c - 0.45, T.S16c + 0.05, t), side = (lr.turned as number | undefined) ?? -90, tn = lerp(side, -36, stop);
  const people: SynP[] = [
    scrapP(),
    christ(t, {turned: 28, lookX: 0.4}),
    {id: 'peter', pos, draw: () => <Peter {...lr} t={t} seed={71} says={SAYS.peter} pose="idle" autoPose={false} weight={false} shadow={false} turned={tn} turnedHead={tn} lookX={-0.5 * stop} acting={[[-1, 'concern', 0.9]]}
      hands={{l: lerpP([-104, -232], [-158, -372], stop), r: [101, -224]}} trueHand={{l: stop > 0.5 ? {kind: 'open', point: 172, palm: [-90, 46]} : LOOSE, r: HANG_R}} />},
  ];
  return (
    <EuchSynStage t={t} cam={cam} people={people} doorLight={0}>
      <VerseCard refText="John 6:68" text="Lord, to whom shall we go?" words={wordsE} from={T.S16c - 0.3} to={T.END2} at={T.S16c} until={T.END2} y={404} t={t} />
    </EuchSynStage>
  );
};

/* ============================================================================================================ the group */
/** seconds without captions: the verse card (or the big line) says the same words that are heard */
export const QUIET_D: [number, number][] = [[S.S09, S.S10], [S.S13, S.S14], [S.S15b, S.S16], [S.S16c, S.S17]];
/** for checks: the camera of each shot (the first frame's) */
export const D_CAMS = {S08: CAM08, S09: CAM09A, S09b: CAM09C, S13: CAM13, S13b: CAM13B, S14: CAM14A, S15: CAM15, S15b: CAM15B, S16: CAM16, S16c: CAM16C};
export const EuchShotsD: React.FC<{frame: number}> = ({frame}) => {
  const t = frame / FPS, f = (s: number) => fr(s);
  if (frame < f(T.S08) || (frame >= f(T.END1) && frame < f(T.S13)) || frame >= f(T.END2)) return null;
  if (frame < f(T.S09)) return <Shot08 t={t} />;
  if (frame < f(T.S09b)) return <Shot09 t={t} />;
  if (frame < f(T.END1)) return <Shot09b t={t} />;
  if (frame < f(T.S13b)) return <Shot13 t={t} />;
  if (frame < f(T.S14)) return <Shot13b t={t} />;
  if (frame < f(T.S15)) return <Shot14 t={t} />;
  if (frame < f(T.S15b)) return <Shot15 t={t} />;
  if (frame < f(T.S16)) return <Shot15b t={t} />;
  if (frame < f(T.S16c)) return <Shot16 t={t} />;
  return <Shot16c t={t} />;
};
