/* SHOTS A of "The fire burned one thing": the three before the king, the statue, the furnace made hotter, the king jumps up (10.28 to 27.54 s).
   Each shot is one component taking `t` (seconds of the whole video). Built on the opening's model (FurnaceOpen.tsx):
   one 3D world (Dura), the stage with ONE light plan, 2D people over it, words from the kit.

   STAGING (one geography for the whole exchange): the king stands at the front right corner of his dais (KING_AT); the
   three stand on the ground before it, on a line that runs AWAY from the furnace (about 42 degrees off it), so that
   behind them, seen from the king, is the open plain and the sky (no furnace edge, pier or arch through a head). The
   reverse shots look back at the king from where they stand.

   S5a Named     10.28 - 12.50  the three before the king, named one by one (a label lands on each man)
   S5b Statue    12.50 - 15.30  from behind the three: the crowd bows in a wave, the camera tilts up the gold statue
   S6a ToldHim   15.30 - 18.05  over the king's shoulder: Shadrach speaks, a palm lifted on "God"
   S6b EvenIf    18.05 - 19.59  close on Shadrach: "EVEN IF"
   S6c KingHears 19.59 - 21.22  the reverse: the king, low, disbelief turning to fury, a fist rising
   S7a Furious   21.22 - 22.14  the king's arm thrown out at the furnace
   S7b Hotter    22.14 - 24.92  the stokers feed the fire, x1 .. x7, the smoke goes over the sun, they shield and step back
   S8  JumpedUp  24.92 - 27.54  THE HOLD, THEN THE SNAP: the king peers into the fire, then is on his feet */
import React from 'react';
import {LampRig, LampstandStyle} from '../engine/Lampstand';
import {Over} from '../joseph/JosephScenes';
import {frameExact, springLead, springMove} from '../engine/camera/CameraStd';
import type {Cam3} from '../engine/camera/Lens';
import {OtsShoulder} from '../engine/OtsShoulder';
import {lightPlan3} from '../engine/light/LightPlan3';
import {handOnChest} from '../engine/hands/TwoHands';
import {KeyWord, Label} from '../engine/words/WordsKit';
import {V3} from '../engine/Stylized3DEnvironment';
import {CUT, T} from './furnaceTimes';
import {ABEDNEGO, KING, MESHACH, SHADRACH, bower, soldier} from './FurnaceCast';
import {Dura, STATUE} from './FurnaceWorld';
import {DURA_DAY, DURA_SMOKE, FStage, INK, P3, c01, drift, ease, mix, mixCam, mouthPath, outExpo, scr, visemeAt} from './FurnaceArt';

type Shot = React.FC<{t: number}>;
type PP = {x: number; y: number; scale: number};
type Pt = [number, number];
const never = (x: unknown) => x as never;
/** the camera's ground axes: forward (toward what it looks at) and screen-right, both flat */
const axes = (c: Cam3) => {
  const dx = c.target[0] - c.pos[0], dz = c.target[2] - c.pos[2], L = Math.hypot(dx, dz) || 1, f: Pt = [dx / L, dz / L];
  return {f, r: [-f[1], f[0]] as Pt};
};
/** a point ON THE GROUND placed from `S` by metres back (away from the lens) and to the screen-right */
const place = (c: Cam3, S: V3, back: number, right: number, y = 0): V3 => {
  const {f, r} = axes(c);
  return [S[0] + f[0] * back + r[0] * right, y, S[2] + f[1] * back + r[1] * right];
};
/** where the true horizon is in the picture (so the painted sky meets the land, never a black band) */
const horizonOf = (c: Cam3) => { const {f} = axes(c); return scr(c, [c.pos[0] + f[0] * 3000, c.pos[1], c.pos[2] + f[1] * 3000]).y + 4; };
const lerpPt = (a: Pt, b: Pt, k: number): Pt => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const pulse = (t: number, a: number, up: number, hold: number, down: number) => ease((t - a) / up) * (1 - ease((t - a - up - hold) / down));
/** a holy man's mouth on his own words: the lips part (B) and close (X), never the wide open shape with teeth */
const holyViseme = (t: number, a: number, b: number) => { const v = visemeAt(t, a, b); return v === 'X' ? 'X' : v === 'C' ? 'P' : 'A'; };   // (pass 2) shut at the edges of a word, PARTED LIPS ('P': a narrow lens) in its middle: the 'B' shape read as a small round "o" in a close shot
const HOLY = {holy: true, shadow: false, autoPose: false, darts: false, blinks: false} as const;

/* ------------------------------------------------------------------ the one geography of the exchange */
export const KING_AT: V3 = [1.6, 0.8, 16.4];
const TO_THREE: Pt = [-0.67, -0.742];                                // from the king toward the three (flat, unit)
const S8: V3 = [KING_AT[0] + TO_THREE[0] * 4.6, 0, KING_AT[2] + TO_THREE[1] * 4.6];
const YAW_THREE = (Math.atan2(-TO_THREE[0], -TO_THREE[1]) * 180) / Math.PI;           // camera yaw for a shot of the three from the king's side (~42)
const YAW_KING = YAW_THREE + 180;                                                       // and for a shot of the king from theirs

/* =====================================================================================================================
   S5a · 10.28 - 12.50 · "Shadrach, Meshach and Abednego"
   The three on the ground before the king, from the front (the king's side), in a triangle in depth: Shadrach nearest
   and in the middle, Meshach behind-left, Abednego behind-right. The open plain and the sky behind them. Each name
   lands ON its man; each man does one small thing as he is named: Shadrach's hand to his chest with a small nod,
   Meshach's eyes and open hands lift, Abednego nods once and his hand closes.
   ===================================================================================================================== */
const S5: V3 = S8;
const N5A = frameExact(0, [S5[0], 1.5, S5[2]], 3.8, 0.42 * 1920, YAW_THREE + 9, 0, 34, 540) as Cam3;
const N5B = frameExact(0, [S5[0], 1.5, S5[2]], 3.98, 0.42 * 1920, YAW_THREE + 9, 0, 34, 540) as Cam3;   // (pass 2) was 3.4: by the third name the frame edge cut Meshach and Abednego
const camNamed = (t: number) => drift(mixCam(N5A, N5B, ease((t - CUT.s6) / (CUT.s7 - CUT.s6))), c01((t - CUT.s6) / (CUT.s7 - CUT.s6)), [0.03, 0.01, -0.05]);
const M5 = place(N5A, S5, 2.0, -0.95), A5 = place(N5A, S5, 1.8, 0.95);
export const Named: Shot = ({t}) => {
  const cam = camNamed(t);
  // Shadrach: the hand goes to his chest as his name is said, a small nod with it
  const chest = handOnChest('r'), hk = ease((t - (T.shadrach + 0.05)) / 0.4);
  const sHands = {l: [-104, -218] as Pt, r: lerpPt([104, -218], chest.hands.r, hk)};
  const sNod = 0.16 * pulse(t, T.shadrach + 0.12, 0.18, 0.12, 0.3);
  // Meshach: his eyes lift (to heaven), his open hands turn a little out at his sides
  const mk = ease((t - (T.meshach + 0.05)) / 0.45);
  // Abednego: a slow firm nod, his right hand closing
  const aNod = 0.2 * pulse(t, T.abednego + 0.1, 0.2, 0.15, 0.35), ak = ease((t - (T.abednego + 0.1)) / 0.3);
  const people: P3[] = [
    {id: 'mesh', pos: M5, draw: (p) => <LampRig {...p} look={MESHACH} t={t + 1.1} seed={52} {...HOLY} viseme="X" weight={false} life={{blink: 0}}
      acting={never([[-1, 'solemn'], [T.meshach + 0.1, 'wonder', 0.4]])} turn={-0.12 * (1 - mk)} lookX={-0.45 * (1 - mk)} lookY={-0.75 * mk} pitch={-0.26 * mk}
      hands={{l: lerpPt([-104, -218], [-156, -252], mk), r: [104, -218]}} handShape={never(mk > 0.4 ? {l: 'palmUp', r: 'relaxed'} : {l: 'relaxed', r: 'relaxed'})} />},   // one open palm, on the side away from Shadrach (the other was hidden behind him)
    {id: 'abed', pos: A5, draw: (p) => <LampRig {...p} look={ABEDNEGO} t={t + 2.3} seed={53} {...HOLY} viseme="X" weight={false} life={{blink: 0}}
      acting={never([[-1, 'solemn']])} turn={-0.2} lookX={-0.5} lookY={0.05} pitch={aNod}
      hands={{l: [-104, -218], r: [104, -222]}} handShape={never({l: 'relaxed', r: ak > 0.5 ? 'fist' : 'relaxed'})} />},
    {id: 'shad', pos: S5, draw: (p) => <LampRig {...p} look={SHADRACH} t={t} seed={51} {...HOLY} viseme="X" weight={false} life={{blink: 0}}
      acting={never([[-1, 'solemn']])} turn={-0.16} lookX={-0.4} pitch={sNod}
      hands={sHands} handShape={never({l: 'relaxed', r: hk > 0.5 ? 'open' : 'relaxed'})} />},
  ];
  // the names, each ABOVE its own man's head (never across a face), landing on the spoken name; a series: the first goes quiet when the third lands
  const NAME_ATS = [T.shadrach - 0.02, T.meshach - 0.02, T.abednego - 0.02];
  const top = (q: V3, up: number) => { const s = scr(cam, [q[0], up, q[2]]); return {x: s.x, y: s.y - 84}; };
  const ls = top(S5, 2.08), lm = top(M5, 2.08), la = top(A5, 2.08);
  return (
    <FStage t={t} cam={cam} seed="f6" horizon={horizonOf(cam)} people={people} set={<Dura t={t} heat={0.2} />}>
      <Label text="SHADRACH" at={T.shadrach - 0.02} ats={NAME_ATS} i={0} until={CUT.s7} x={ls.x} y={ls.y} anchor="middle" size={66} t={t} />
      <Label text="MESHACH" at={T.meshach - 0.02} ats={NAME_ATS} i={1} until={CUT.s7} x={Math.max(285, lm.x)} y={lm.y} anchor="middle" size={66} t={t} />
      <Label text="ABEDNEGO" at={T.abednego - 0.02} ats={NAME_ATS} i={2} until={CUT.s7} x={Math.min(770, la.x)} y={la.y} anchor="middle" size={66} t={t} />
    </FStage>
  );
};

/* =====================================================================================================================
   S5b · 12.50 - 15.30 · "would not bow to the king's gold statue."
   Low and wide, from behind the three (standing, small, low in the frame). Between them and the gold statue the crowd:
   on "bow" they go down to the ground in a wave that runs from the statue's foot back toward us; the three stay
   standing. The camera tilts up the statue and settles ON "statue", the whole statue against clear sky.
   ===================================================================================================================== */
const CAM7: V3 = [-17.5, 1.3, 19.4];
const ST_AIM: V3 = [STATUE.pos[0] + 1.0, 0, STATUE.pos[2]];
const ST_D = Math.hypot(ST_AIM[0] - CAM7[0], ST_AIM[2] - CAM7[2]);
const Q7A: Cam3 = {pos: CAM7, target: [ST_AIM[0], CAM7[1] + ST_D * Math.tan((0.5 * Math.PI) / 180), ST_AIM[2]], fov: 60};
const Q7B: Cam3 = {pos: CAM7, target: [ST_AIM[0], CAM7[1] + ST_D * Math.tan((9.5 * Math.PI) / 180), ST_AIM[2]], fov: 60};
const camStatue = (t: number) => drift(springMove(t, T.statue - springLead(1.1), Q7A, Q7B, 1.1), c01((t - CUT.s7) / (CUT.s8 - CUT.s7)), [0.04, 0.0, 0.1]);
const S7: V3 = place(Q7A, CAM7, 9.2, 0.5);
const THREE7: {id: string; look: typeof SHADRACH; pos: V3; seed: number}[] = [
  {id: 'mesh', look: MESHACH, pos: place(Q7A, S7, 0.35, -0.9), seed: 52},
  {id: 'shad', look: SHADRACH, pos: S7, seed: 51},
  {id: 'abed', look: ABEDNEGO, pos: place(Q7A, S7, 0.25, 0.9), seed: 53},
];
/** a seeded number 0..1 */
const rnd = (i: number, k: number) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
/** the crowd on the plain: uneven groups between the three and the statue (laid out along the camera's own axes) */
const CROWD: {pos: V3; i: number; w: number; delay: number}[] = (() => {
  const out: {pos: V3; i: number; w: number; delay: number}[] = [];
  // [metres back from the camera, metres to the right, how many]
  const groups: [number, number, number][] = [[12.5, -4.2, 6], [13.5, 2.6, 5], [15.5, -1.2, 4], [17, 5.4, 6], [18.5, -6.5, 7], [21, 0.6, 7], [23, -3.6, 6],
    [24, 4.4, 5], [27, -8, 6], [28.5, 1.2, 8], [31, -4.6, 7], [33, 5.8, 6], [35, -1.4, 8], [37.5, 3.4, 6], [38, -7.4, 6]];
  groups.forEach(([gb, gr, n], g) => {
    for (let k = 0; k < n; k++) {
      const a = rnd(g, k) * Math.PI * 2, rr = 0.5 + rnd(g + 9, k) * 1.6;
      const back = gb + Math.sin(a) * rr * 0.9, right = gr + Math.cos(a) * rr * 1.2;
      if (back < 11.2 && Math.abs(right - 0.5) < 2.4) continue;                         // keep clear of the three
      out.push({pos: place(Q7A, CAM7, back, right), i: g * 3 + k, w: 0.92 + 0.18 * rnd(g + 3, k), delay: 0});
    }
  });
  // the wave: it starts at the statue's foot and runs back toward us; the nearest go down ON "bow"
  out.forEach((q) => { const back = Math.hypot(q.pos[0] - CAM7[0], q.pos[2] - CAM7[2]); q.delay = -0.62 * c01((back - 12) / 26) + 0.08 * rnd(q.i, 7) - 0.05; });
  return out;
})();
/** one of the crowd from behind, in px: standing (k 0) .. prostrate, forehead on the ground (k 1). (x, y) = the feet. */
const Bower: React.FC<{x: number; y: number; m: number; k: number; robe: string; shade: string; hair: string; band?: string}> = ({x, y, m, k, robe, shade, hair, band}) => {
  const h = mix(1.36, 0.6, k) * m, w = mix(0.24, 0.36, k) * m;                 // body height and half width
  const sh = mix(0.8, 0.22, k), cv = mix(1.03, 1.28, k);                        // where the sides turn into the round top, how round
  const hy = mix(1.53, 0.36, k) * m, hr = 0.115 * m;                            // the head goes down in FRONT of the body (hidden by the back)
  const sw = Math.max(1.4, 0.028 * m);
  const body = `M ${-w} 0 L ${-w * 0.96} ${-h * sh} C ${-w * 0.96} ${-h * cv}, ${w * 0.96} ${-h * cv}, ${w * 0.96} ${-h * sh} L ${w} 0 Z`;
  const head = <g><circle cx={0} cy={-hy} r={hr} fill={hair} stroke={INK} strokeWidth={sw} />{band && <path d={`M ${-hr} ${-hy + hr * 0.1} H ${hr}`} stroke={band} strokeWidth={0.035 * m} />}</g>;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {k > 0.55 && head}
      <path d={body} fill={robe} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      {/* ONE soft shadow tone: the sun is beyond them, so the backs we see are in shade; the top edge catches it */}
      <path d={body} fill={shade} opacity={0.6} transform={`translate(0 ${(-0.02 * h).toFixed(1)}) scale(0.86 0.9)`} />
      {k > 0.6 && <path d={`M ${-0.15 * m} 0 q 0 ${-0.07 * m} ${0.08 * m} ${-0.06 * m} M ${0.15 * m} 0 q 0 ${-0.07 * m} ${-0.08 * m} ${-0.06 * m}`} stroke="#6A4E34" strokeWidth={Math.max(1.5, 0.045 * m)} fill="none" strokeLinecap="round" />}
      {k <= 0.55 && head}
    </g>
  );
};
/* (pass 2) THE GOLD IMAGE, DRAWN: built from 3D cylinders and boxes it read as a tower with rocket boosters, twice. A far
   thing a shot LANDS on is painted and held in the world: one drawing, in metres, stood on the statue's own spot and
   scaled by the camera. 23 m of gold on a 4 m stepped stone base: 27 m in all, and narrow, as Daniel 3:1 gives it
   (60 cubits by 6). The sun is high and to the left.
   (pass 3, owner: "it almost looks like a regular man with beard") It is now an IDOL in the Babylonian manner, so nobody
   takes it for a portrait of a man. What it showed is NOT said in the text (Daniel 3:12, 14 and 18 set it beside "your
   gods"), so this is our choice, drawn from how Babylon drew its gods:
   - the HORNED crown: pairs of bull's horns stacked up the front of a tall feathered cap. In Mesopotamian art horns on
     the cap are the mark of a god; no man wears them;
   - wide INLAID eyes that stare (shell and blue lapis in the gold), under one joined brow;
   - a robe covered in star discs (as the statue of Marduk is drawn on the seal of Marduk-zakir-shumi, 9th century BC);
   - the ROD AND RING held at the chest (the sign a god holds on Babylonian reliefs);
   - a tall staff with the spade-shaped head that was Marduk's own emblem. */
const GOLD_L = '#F6D56A', GOLD_M = '#E2B03A', GOLD_D = '#B07E1E', GOLD_DD = '#7A5410', LAPIS = '#27489E';
const GoldImage: React.FC<{t: number}> = ({t}) => {
  const glint = 0.5 + 0.5 * Math.sin(t * 1.7);
  const O = {stroke: '#181512', strokeWidth: 0.16, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
  // the figure's outline, feet at y = -4 (on the base), the crown's feathers end at y = -27
  const robe = 'M -1.75 -4 L -1.62 -9.6 C -1.58 -12.4 -1.7 -14.2 -1.95 -15.6 L -2.25 -18.3 C -2.2 -19.4 -1.5 -19.9 -0.9 -20 L 0.9 -20 C 1.5 -19.9 2.2 -19.4 2.25 -18.3 L 1.95 -15.6 C 1.7 -14.2 1.58 -12.4 1.62 -9.6 L 1.75 -4 Z';
  const crown = 'M -1.3 -22.6 L -1.44 -26.05 Q 0 -26.45 1.44 -26.05 L 1.3 -22.6 Z';
  // one star disc of the robe: a ring, eight rays, a blue heart
  const disc = (x: number, y: number, k: number) => (
    <g key={k} transform={`translate(${x} ${y})`}>
      <circle r={0.46} fill={GOLD_L} stroke={GOLD_DD} strokeWidth={0.11} />
      {Array.from({length: 8}, (_, j) => { const a = (j * Math.PI) / 4; return <path key={j} d={`M ${(0.16 * Math.cos(a)).toFixed(3)} ${(0.16 * Math.sin(a)).toFixed(3)} L ${(0.4 * Math.cos(a)).toFixed(3)} ${(0.4 * Math.sin(a)).toFixed(3)}`} stroke={GOLD_DD} strokeWidth={0.07} />; })}
      <circle r={0.15} fill={LAPIS} stroke="#181512" strokeWidth={0.05} />
    </g>
  );
  // one pair of horns on the crown: each starts thick at the side of the cap and rises ALL the way to a point near the
  // middle (a horn, not an arch: the first try came down again at the middle and read as scallops of hair)
  const horns = (y: number, k: number) => (
    <g key={k}>
      {[-1, 1].map((d) => <path key={d} d={`M ${-1.46 * d} ${y} C ${-1.5 * d} ${y - 0.5} ${-0.98 * d} ${y - 0.86} ${-0.16 * d} ${y - 1.0} C ${-0.62 * d} ${y - 0.7} ${-0.8 * d} ${y - 0.38} ${-0.78 * d} ${y} Z`} fill="#FFF3C8" stroke="#181512" strokeWidth={0.12} strokeLinejoin="round" />)}
    </g>
  );
  return (
    <g>
      {/* the stepped stone base */}
      <path d="M -4.5 0 L -4.5 -2.3 L 4.5 -2.3 L 4.5 0 Z" fill="#C9B48E" {...O} />
      <path d="M -3.2 -2.3 L -3.2 -4 L 3.2 -4 L 3.2 -2.3 Z" fill="#BFA982" {...O} />
      <path d="M 1.6 -2.3 H 4.5 V 0 H 2.4 Z M 1.3 -4 H 3.2 V -2.3 H 1.7 Z" fill="#000" opacity={0.2} />
      {[-0.8, -1.55].map((y, i) => <path key={i} d={`M -4.5 ${y} H 4.5`} stroke="#8A7650" strokeWidth={0.06} opacity={0.6} />)}
      <path d="M -3.2 -3.15 H 3.2" stroke="#8A7650" strokeWidth={0.06} opacity={0.6} />
      {/* the staff: it stands on the base beside the figure and ends in the spade-shaped head, above the shoulder */}
      <path d="M 2.62 -4 L 2.62 -21.5 L 2.88 -21.5 L 2.88 -4 Z" fill={GOLD_D} {...O} strokeWidth={0.11} />
      <path d="M 2.75 -23.7 L 3.42 -21.75 L 2.08 -21.75 Z" fill={GOLD_L} {...O} strokeWidth={0.13} />
      <path d="M 2.75 -23.7 L 3.42 -21.75 L 2.75 -21.75 Z" fill={GOLD_D} opacity={0.6} />
      <path d="M 2.36 -21.72 H 3.14 V -21.3 H 2.36 Z" fill={GOLD_M} {...O} strokeWidth={0.1} />
      {/* the robe: a long column that widens a little to the hem, covered in star discs */}
      <path d={robe} fill={GOLD_M} {...O} />
      <clipPath id="giR"><path d={robe} /></clipPath>
      <g clipPath="url(#giR)">
        <path d="M 0.5 -20 L 0.7 -4 L 2.4 -4 L 2.4 -20 Z" fill={GOLD_D} opacity={0.75} />
        <path d="M -2.4 -20 L -1.2 -20 L -1.05 -4 L -2.4 -4 Z" fill={GOLD_L} opacity={0.6} />
        {[-6.15, -8.45, -10.75, -13.0].flatMap((y, r) => (r % 2 === 0 ? [-1.02, 0, 1.02] : [-0.52, 0.52]).map((x, c) => disc(x, y, r * 3 + c)))}
        {/* the fringed hem */}
        <path d="M -2.4 -5.0 Q 0 -4.68 2.4 -5.0" fill="none" stroke={GOLD_DD} strokeWidth={0.13} />
        {Array.from({length: 15}, (_, j) => <path key={j} d={`M ${-1.75 + j * 0.25} -4.86 v 0.42`} stroke={GOLD_DD} strokeWidth={0.07} opacity={0.75} />)}
        <path d="M -2.4 -4.42 Q 0 -4.1 2.4 -4.42 L 2.4 -4 L -2.4 -4 Z" fill={GOLD_D} />
        {/* the belt */}
        <path d="M -2.4 -14.5 Q 0 -14.1 2.4 -14.5 L 2.4 -13.75 Q 0 -13.35 -2.4 -13.75 Z" fill={GOLD_D} stroke="#181512" strokeWidth={0.1} />
      </g>
      {/* its left arm (our right): straight down, the fist closed on the staff */}
      <path d="M 2.25 -18.3 C 2.85 -17.6 3.05 -16.2 3.0 -14.75 C 2.8 -14.45 2.45 -14.45 2.3 -14.75 L 1.62 -18.2 Z" fill={GOLD_D} {...O} />
      <path d="M 2.28 -15.1 C 2.5 -15.3 3.0 -15.3 3.2 -15.1 L 3.2 -14.2 C 3.0 -13.98 2.5 -13.98 2.28 -14.2 Z" fill={GOLD_M} {...O} />
      {[-14.88, -14.6, -14.32].map((y, i) => <path key={i} d={`M 2.36 ${y} H 3.12`} stroke={GOLD_DD} strokeWidth={0.06} />)}
      {/* its right arm (our left): bent across the body, the fist at the chest holding the rod and ring */}
      <path d="M -2.25 -18.3 C -2.75 -17.4 -2.7 -15.9 -2.3 -15.1 C -1.7 -14.75 -0.9 -14.9 -0.35 -15.25 L -0.3 -16.1 C -0.9 -15.9 -1.35 -15.95 -1.6 -16.3 L -1.55 -18.2 Z" fill={GOLD_L} {...O} />
      <path d="M -1.02 -18.15 L -1.02 -15.9" stroke="#181512" strokeWidth={0.4} strokeLinecap="round" />
      <path d="M -1.02 -18.15 L -1.02 -15.9" stroke={GOLD_L} strokeWidth={0.2} strokeLinecap="round" />
      <circle cx={-0.28} cy={-17.2} r={0.52} fill="none" stroke="#181512" strokeWidth={0.42} />
      <circle cx={-0.28} cy={-17.2} r={0.52} fill="none" stroke={GOLD_L} strokeWidth={0.2} />
      <path d="M -1.3 -16.4 C -0.9 -16.7 0.05 -16.7 0.4 -16.4 L 0.4 -15.4 C 0.05 -15.15 -0.9 -15.15 -1.3 -15.4 Z" fill={GOLD_M} {...O} />
      {[-1.0, -0.66, -0.32, 0.02].map((x, i) => <path key={i} d={`M ${x} -16.5 V -15.3`} stroke={GOLD_DD} strokeWidth={0.06} />)}
      {/* the hair falling to the shoulders at both sides, the head, the long squared beard in rows of curls */}
      <path d="M -1.5 -22.3 C -1.75 -21.4 -1.8 -20.5 -1.55 -19.75 L -0.7 -19.75 L -0.7 -22.3 Z M 1.5 -22.3 C 1.75 -21.4 1.8 -20.5 1.55 -19.75 L 0.7 -19.75 L 0.7 -22.3 Z" fill={GOLD_D} {...O} />
      <path d="M -1.2 -22.7 L -1.2 -20.9 C -1.2 -20.2 1.2 -20.2 1.2 -20.9 L 1.2 -22.7 Z" fill={GOLD_L} {...O} />
      <path d="M 0.45 -22.7 L 1.2 -22.7 L 1.2 -20.9 C 1.2 -20.5 0.8 -20.3 0.45 -20.3 Z" fill={GOLD_D} opacity={0.6} />
      <path d="M -0.98 -21.2 L -0.88 -18.3 C -0.4 -18 0.4 -18 0.88 -18.3 L 0.98 -21.2 C 0.5 -20.92 -0.5 -20.92 -0.98 -21.2 Z" fill={GOLD_D} {...O} />
      {[-20.55, -19.95, -19.35, -18.75].map((y, i) => <g key={i}>{[-0.6, -0.2, 0.2, 0.6].map((x, j) => <path key={j} d={`M ${x - 0.2} ${y} q 0.2 0.3 0.4 0`} fill="none" stroke={GOLD_DD} strokeWidth={0.08} />)}</g>)}
      {/* the eyes: wide, inlaid, staring straight ahead; one joined brow; a short straight nose */}
      {[-0.56, 0.56].map((x, i) => <g key={i}>
        <ellipse cx={x} cy={-21.86} rx={0.4} ry={0.29} fill="#FFFDF2" stroke="#181512" strokeWidth={0.11} />
        <circle cx={x} cy={-21.86} r={0.2} fill={LAPIS} />
        <circle cx={x} cy={-21.86} r={0.09} fill="#0E0C0A" />
      </g>)}
      <path d="M -1.02 -22.28 Q -0.56 -22.6 0 -22.34 Q 0.56 -22.6 1.02 -22.28" fill="none" stroke="#181512" strokeWidth={0.15} strokeLinecap="round" />
      <path d="M 0 -22.2 L 0 -21.42 M -0.13 -21.4 H 0.13" fill="none" stroke={GOLD_DD} strokeWidth={0.1} strokeLinecap="round" />
      {/* the crown: a tall cap that widens upward, feathers standing along its top, three pairs of horns up its front, a band of blue stone */}
      {[-3, -2, -1, 0, 1, 2, 3].map((i) => { const x = i * 0.4, top = -26.95 + 0.07 * Math.abs(i); return <path key={i} d={`M ${x - 0.2} -26.0 L ${x - 0.2} ${top + 0.3} Q ${x} ${top - 0.12} ${x + 0.2} ${top + 0.3} L ${x + 0.2} -26.0 Z`} fill={i > 0 ? GOLD_M : GOLD_L} {...O} strokeWidth={0.09} />; })}
      <path d={crown} fill={GOLD_M} {...O} />
      <path d="M 0.55 -26.3 Q 1.1 -26.2 1.44 -26.05 L 1.3 -22.6 L 0.62 -22.6 Z" fill={GOLD_D} opacity={0.65} />
      <path d="M -1.42 -25.75 Q 0 -26.12 1.42 -25.75" fill="none" stroke={GOLD_DD} strokeWidth={0.09} />
      {[-25.0, -23.95, -22.9].map((y, i) => horns(y, i))}
      <path d="M -1.38 -23.2 L -1.38 -22.5 L 1.38 -22.5 L 1.38 -23.2 Z" fill={LAPIS} {...O} />
      {[-0.92, -0.46, 0, 0.46, 0.92].map((x, i) => <circle key={i} cx={x} cy={-22.85} r={0.13} fill={GOLD_L} />)}
      {/* the sun on the gold */}
      <path d="M -1.3 -12.2 L -1.34 -5.4" stroke="#FFF6D0" strokeWidth={0.2} strokeLinecap="round" opacity={0.35 + 0.3 * glint} />
      <path d="M -1.12 -25.5 L -1.06 -24.0" stroke="#FFF6D0" strokeWidth={0.16} strokeLinecap="round" opacity={0.5 + 0.3 * glint} />
    </g>
  );
};
/** the drawn statue as a person-layer item: it stands on the 3D ground at the statue's spot */
export const statueP3 = (cam: Cam3, t: number): P3 => ({id: 'statue', pos: STATUE.pos, raw: true, draw: () => {
  const s = scr(cam, STATUE.pos);
  return (
    <g transform={`translate(${s.x.toFixed(2)} ${s.y.toFixed(2)}) scale(${s.ppm.toFixed(4)})`}>
      <ellipse cx={1.6} cy={0.1} rx={7.5} ry={0.5} fill="#3A2A14" opacity={0.3} />
      <GoldImage t={t} />
    </g>
  );
}});
export const Statue: Shot = ({t}) => {
  const cam = camStatue(t);
  const crowd: P3[] = CROWD.map((q, n) => {
    const lk = bower(q.i), k = ease((t - (T.bow1 + q.delay)) / 0.45);
    return {id: `b${n}`, pos: q.pos, raw: true, draw: () => { const s = scr(cam, q.pos); return <Bower x={s.x} y={s.y} m={s.ppm * q.w} k={k} robe={lk.robe} shade={lk.robeShade ?? lk.robe} hair={lk.hair ?? '#2A1C12'} band={q.i % 3 === 0 ? '#8A2E2A' : undefined} />; }};
  });
  // the three: from behind, upright and still; their heads lift a little toward the statue as the crowd goes down
  const lift = ease((t - T.bow1) / 0.6);
  const three: P3[] = THREE7.map((m, n) => ({id: m.id, pos: m.pos, draw: (p: PP) => <LampRig {...p} look={m.look} t={t + n * 1.3} seed={m.seed} {...HOLY} back weight={false}
    pitch={-0.1 * lift} hands={{l: [-102, -216], r: [102, -216]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />}));
  return (
    <FStage t={t} cam={cam} seed="f7" horizon={horizonOf(cam)} people={[statueP3(cam, t), ...crowd, ...three]} set={<Dura t={t} heat={0.2} smoke={false} statue={false} />}>
      {/* (pass 2) beside the statue, in clear sky: one line across the top ran over the tip of its cap while the camera was still moving */}
      <Label text="90 FT OF GOLD" at={T.bow1 + 0.46} until={CUT.s8} x={268} y={300} anchor="middle" size={50} t={t} g="statue" />
      <Label text="DANIEL 3:1" at={T.bow1 + 0.46} until={CUT.s8} x={268} y={362} anchor="middle" size={50} t={t} g="statue" />
    </FStage>
  );
};

/* =====================================================================================================================
   S6a · 15.30 - 18.05 · "They told him: Our God can save us."
   Over the king's shoulder (his crown and shoulder, dark, big, lower left) to Shadrach at eye level, the other two a step
   behind him to the left. Behind them the plain and the sky. Shadrach speaks from "Our"; on "God" one open palm lifts
   toward heaven (on the side away from the others' faces) and stays up while he says what God can do.
   ===================================================================================================================== */
/* (pass 2) a little wider and Shadrach further right: Abednego's face was cut in half by the left edge */
const O8A = frameExact(0, [S8[0], 1.5, S8[2]], 3.6, 0.4 * 1920, YAW_THREE, 0, 34, 748) as Cam3;
const O8B = frameExact(0, [S8[0], 1.5, S8[2]], 3.45, 0.39 * 1920, YAW_THREE, 0, 34, 736) as Cam3;
const camTold = (t: number) => drift(mixCam(O8A, O8B, ease((t - CUT.s8) / (CUT.s9 - CUT.s8))), c01((t - CUT.s8) / (CUT.s9 - CUT.s8)), [0.02, 0.0, -0.05]);
const M8 = place(O8A, S8, 1.1, -0.62), A8 = place(O8A, S8, 1.5, -1.22);
export const ToldHim: Shot = ({t}) => {
  const cam = camTold(t);
  const palm = ease((t - (T.god1 - 0.22)) / 0.3);
  const people: P3[] = [
    {id: 'abed', pos: A8, draw: (p) => <LampRig {...p} look={ABEDNEGO} t={t + 2.3} seed={53} {...HOLY} viseme="X" weight={false} acting={never([[-1, 'solemn']])} turn={-0.1} lookX={-0.25}
      {...handOnChest('l')} handShape={never({l: 'open', r: 'relaxed'})} />},
    {id: 'mesh', pos: M8, draw: (p) => <LampRig {...p} look={MESHACH} t={t + 1.1} seed={52} {...HOLY} viseme="X" weight={false} acting={never([[-1, 'solemn']])} turn={-0.1} lookX={-0.3} lookY={0.05}
      hands={{l: [-104, -218], r: [104, -218]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />},
    {id: 'shad', pos: S8, draw: (p) => <LampRig {...p} look={SHADRACH} t={t} seed={51} {...HOLY} weight={false} life={{blink: 0}}
      acting={never([[-1, 'solemn'], [T.god1 + 0.1, 'warm', 0.4], [T.save + 0.3, 'solemn', 0.4]])} turn={-0.14} lookX={-0.4} lookY={0.06} pitch={-0.04 - 0.08 * palm}
      viseme={holyViseme(t, T.our - 0.02, 20.8)} hands={{l: [-104, -218], r: lerpPt([104, -218], [160, -498], palm)}} handShape={never({l: 'relaxed', r: palm > 0.35 ? 'point' : 'relaxed'})}
      {...(palm > 0.35 ? {trueHand: {r: {kind: 'point' as const, point: -88, palm: [180, -85] as [number, number]}}} : {})} />},   // (pass 2) ONE FINGER UP on "our God" (the back of the hand to us, the index at the outer edge): the open palm beside his head read as a wave
  ];
  return (
    <FStage t={t} cam={cam} seed="f8" horizon={horizonOf(cam)} people={people} set={<Dura t={t} heat={0.2} />}>
      <Over><LampstandStyle>
        <OtsShoulder look={KING} side="left" t={t} scale={2.5} y={3150} blur={4} dim={0.45} seed={71} drift={-30 * c01((t - CUT.s8) / 2.8)} />
      </LampstandStyle></Over>
    </FStage>
  );
};

/* =====================================================================================================================
   S6b · 18.05 - 19.59 · "But even if He doesn't,"
   Close on Shadrach, steady eyes at the king (the lens), his mouth on his own words, a very slow push. "EVEN IF" lands
   under his beard on "even". Sky and far plain behind his head.
   ===================================================================================================================== */
const E9A = frameExact(0, [S8[0], 1.5, S8[2]], 2.05, 0.325 * 1920, YAW_THREE + 12, 0, 34, 540) as Cam3;
const E9B = frameExact(0, [S8[0], 1.5, S8[2]], 1.92, 0.325 * 1920, YAW_THREE + 12, 0, 34, 540) as Cam3;
/** seconds in which the key word says the narration's words: the captions go quiet here */
export const EVEN_IF_KEY: [number, number] = [T.even - 0.02, CUT.s10];
export const EvenIf: Shot = ({t}) => {
  const k = c01((t - CUT.s9) / (CUT.s10 - CUT.s9)), cam = drift(mixCam(E9A, E9B, ease(k)), k, [0.01, 0, -0.02]);
  const people: P3[] = [
    {id: 'shad', pos: S8, draw: (p) => <LampRig {...p} look={SHADRACH} t={t} seed={51} {...HOLY} weight={false} life={{blink: 0}}
      acting={never([[-1, 'solemn']])} turn={-0.04} lookX={-0.06} lookY={-0.02} pitch={-0.03}
      viseme={holyViseme(t, T.our - 0.02, 20.8)} hands={{l: [-104, -218], r: [104, -218]}} handShape={never({l: 'relaxed', r: 'relaxed'})} />},
  ];
  return (
    <FStage t={t} cam={cam} seed="f9" horizon={horizonOf(cam)} people={people} close set={<Dura t={t} heat={0.25} />}>
      <KeyWord text="EVEN IF" at={EVEN_IF_KEY[0]} until={EVEN_IF_KEY[1]} y={1092} size={130} motion="slam" t={t} />
    </FStage>
  );
};

/* =====================================================================================================================
   S6c · 19.59 - 21.22 · "we will not bow."
   The reverse: the king from below, medium close, at the front corner of his dais, under the violet shade of the awning.
   Shadrach is still speaking (off screen), so the king's mouth stays shut. Disbelief on "not", fury on "bow": the brows
   come down and his fist comes up.
   ===================================================================================================================== */
const K10A = frameExact(0, [KING_AT[0], 0.8 + 1.5, KING_AT[2]], 2.4, 0.37 * 1920, YAW_KING, -15, 34, 540) as Cam3;
const K10B = frameExact(0, [KING_AT[0], 0.8 + 1.5, KING_AT[2]], 2.22, 0.36 * 1920, YAW_KING, -15, 34, 540) as Cam3;
const KING_FACE = [[-1, 'stern'], [T.not2 + 0.18, 'skepticism', 0.2], [T.bow2 + 0.2, 'angry', 0.3]];
export const KingHears: Shot = ({t}) => {
  const k = c01((t - CUT.s10) / (CUT.s11 - CUT.s10)), cam = drift(mixCam(K10A, K10B, ease(k)), k, [0.02, 0, 0.04]);
  const fist = ease((t - (T.bow2 + 0.12)) / 0.32);
  const people: P3[] = [
    {id: 'king', pos: KING_AT, shade: true, draw: (p) => <LampRig {...p} look={KING} t={t} seed={71} shadow={false} autoPose={false} darts={false} blinks={false} life={{blink: 0}}
      acting={never(KING_FACE)} viseme="X" turn={0.06} lookX={0.08} lookY={0.3} pitch={0.06}
      hands={{l: [-104, -222], r: lerpPt([108, -228], [150, -372], fist)}} handShape={never({l: 'relaxed', r: fist > 0.3 ? 'fist' : 'relaxed'})} />},
  ];
  return <FStage t={t} cam={cam} seed="f10" horizon={horizonOf(cam)} people={people} close set={<Dura t={t} heat={0.2} />} />;
};

/* =====================================================================================================================
   S7a · 21.22 - 22.14 · "Furious,"
   Wider, from the same side: the king's hand draws in to his chest, then his arm is thrown out at the furnace ON the word.
   ===================================================================================================================== */
const F11A = frameExact(0, [KING_AT[0], 0.8 + 1.5, KING_AT[2]], 3.15, 0.37 * 1920, YAW_KING - 8, -6, 34, 690) as Cam3;
const F11B = frameExact(0, [KING_AT[0], 0.8 + 1.5, KING_AT[2]], 3.0, 0.37 * 1920, YAW_KING - 8, -6, 34, 680) as Cam3;
export const Furious: Shot = ({t}) => {
  const k = c01((t - CUT.s11) / (CUT.s12 - CUT.s11)), cam = drift(mixCam(F11A, F11B, ease(k)), k, [0.02, 0, 0.03]);
  // anticipation: the hand draws in to the chest; then the thrust lands ON "Furious" and holds
  const wind = ease((t - (T.furious - 0.2)) / 0.14), thrust = outExpo((t - (T.furious + 0.0)) / 0.2);
  const rest: Pt = [-104, -226], back: Pt = [-50, -350], out: Pt = [-272, -470];
  const h = lerpPt(lerpPt(rest, back, wind), out, thrust);
  const people: P3[] = [
    {id: 'king', pos: KING_AT, shade: true, draw: (p) => <LampRig {...p} look={KING} t={t} seed={71} shadow={false} autoPose={false} darts={false} blinks={false} life={{blink: 0}}
      acting={never([[-1, 'angry']])} viseme="X" turn={-0.3 * thrust} lookX={-0.75 * thrust} lookY={0.1}
      hands={{l: h, r: [110, -232]}} handShape={never({l: thrust > 0.5 ? 'point' : 'fist', r: 'fist'})} />},   // (pass 2) the other fist hangs clenched at his side (at -300 it read as a hand on his hip)
  ];
  return <FStage t={t} cam={cam} seed="f11" horizon={horizonOf(cam)} people={people} set={<Dura t={t} heat={0.3} />} />;
};

/* =====================================================================================================================
   S7b · 22.14 - 24.92 · "he made the furnace seven times hotter."
   At the mouth, wide enough for the furnace top and the sky: two stokers from behind feed the fire, one heaves a log in
   (left of the mouth), one shovels charcoal (right of it). The fire grows in steps with a count x1 .. x7 that lands ON
   "seven", and the smoke goes up over the sun; on "hotter" both turn their faces from the heat and step back.
   ===================================================================================================================== */
const H12A: Cam3 = {pos: [2.3, 1.4, 10.6], target: [-0.32, 2.7, 0], fov: 50};      // (pass 2) aimed a little right and the shoveller a step in: the frame edge cut him in half
const H12B: Cam3 = {pos: [2.0, 1.4, 9.6], target: [-0.32, 2.65, 0], fov: 50};
/** the count's steps: x1 .. x6 quickly, x7 ON "seven" */
const STEPS = [0, 1, 2, 3, 4, 5, 6].map((i) => mix(T.made + 0.04, T.seven, i / 6));
const LOG_REL = T.furnace2 + 0.05;
const SHOVEL = [T.made + 0.1, T.seven + 0.2];
/** seconds in which "x7" is on screen (the narration says "seven times"): the captions may go quiet */
export const SEVEN_KEY: [number, number] = [T.seven - 0.02, CUT.s13];
export const Hotter: Shot = ({t}) => {
  const k = c01((t - CUT.s12) / (CUT.s13 - CUT.s12)), cam = drift(mixCam(H12A, H12B, ease(k)), k, [0.02, 0.02, 0.05]);
  const step = STEPS.filter((s) => t >= s).length;                    // 0..7
  const sinceStep = step ? t - STEPS[step - 1] : 9;
  const heat = 0.35 + 0.65 * c01((step - 1) / 6), burst = (step >= 7 ? 0.6 : 0.22) * Math.exp(-sinceStep * 7) + (step >= 7 ? 0.12 : 0);
  const smoke = t >= T.seven - 0.02;
  // the heat on "hotter": both turn from it and step back
  const recoil = ease((t - (T.hotter + 0.05)) / 0.35);
  const L1: V3 = [-1.7, 0, 1.6 + 0.7 * recoil], L2: V3 = [1.56, 0, 1.45 + 0.6 * recoil];
  const p1 = scr(cam, L1), p2 = scr(cam, L2), sc1 = (p1.ppm * 1.75) / 700, sc2 = (p2.ppm * 1.75) / 700;
  const toPx = (p: {x: number; y: number}, sc: number, u: Pt): Pt => [p.x + u[0] * sc, p.y + u[1] * sc];
  // stoker 1, the LOG (left of the mouth): held at his right side, dipped back, swung up toward the mouth and let go
  const lw = ease((t - (LOG_REL - 0.5)) / 0.25), lt = ease((t - (LOG_REL - 0.24)) / 0.24), lr = t >= LOG_REL, after = ease((t - LOG_REL) / 0.4);
  const hold1 = {l: [20, -300] as Pt, r: [150, -318] as Pt}, dip1 = {l: [-50, -262] as Pt, r: [80, -272] as Pt}, up1 = {l: [110, -462] as Pt, r: [228, -488] as Pt};
  let l1: {l: Pt; r: Pt} = {l: lerpPt(lerpPt(hold1.l, dip1.l, lw), up1.l, lt), r: lerpPt(lerpPt(hold1.r, dip1.r, lw), up1.r, lt)};
  if (lr) l1 = {l: lerpPt(up1.l, [-104, -228], after), r: lerpPt(up1.r, [104, -228], after)};
  if (recoil > 0.02) l1 = {l: lerpPt(l1.l, [-150, -520], recoil), r: lerpPt(l1.r, [130, -540], recoil)};
  // stoker 2, the SHOVEL (right of the mouth): the blade scoops low, swings up into the mouth, throws, comes back (twice)
  const sPhase = (() => { for (const s of SHOVEL) { const u = (t - (s - 0.45)) / 0.8; if (u >= 0 && u <= 1) return u; } return -1; })();
  const swing = sPhase < 0 ? 0 : sPhase < 0.56 ? ease(sPhase / 0.56) : 1 - ease((sPhase - 0.56) / 0.44);
  // (pass 2) seen from behind, the haft passes in FRONT of him: its end and his back hand show at his right hip, the front hand at his left
  // (the back hand was drawn on the middle of his back, a fist behind him)
  let l2: {l: Pt; r: Pt} = {l: lerpPt([-118, -246], [-150, -360], swing), r: lerpPt([98, -262], [94, -304], swing)};
  if (recoil > 0.02) l2 = {l: lerpPt(l2.l, [-150, -530], recoil), r: lerpPt(l2.r, [120, -510], recoil)};
  // the log: in his hands, then flying into the mouth on a gravity arc in the world, cut by the arch once it is inside
  const logTau = t - LOG_REL, flight = 0.42;
  const r0 = toPx(p1, sc1, up1.r);
  const start: V3 = [L1[0] + 0.45, 1.95, L1[2] - 0.1], end: V3 = [0.15, 0.9, -1.2];
  const u = c01(logTau / flight);
  const logW: V3 = [mix(start[0], end[0], u), mix(start[1], end[1], u) + 1.1 * 4 * u * (1 - u) * 0.5, mix(start[2], end[2], u)];
  const mp = mouthPath(cam);
  // the shovel: haft from the back hand through the front one, the broad blade beyond, toward the mouth
  const s2a = toPx(p2, sc2, l2.r), s2b = toPx(p2, sc2, l2.l);
  const dvx = s2b[0] - s2a[0], dvy = s2b[1] - s2a[1], dl = Math.hypot(dvx, dvy) || 1, ux = dvx / dl, uy = dvy / dl;
  const haftEnd: Pt = [s2b[0] + ux * 0.62 * p2.ppm, s2b[1] + uy * 0.62 * p2.ppm], haftStart: Pt = [s2a[0] - ux * 0.18 * p2.ppm, s2a[1] - uy * 0.18 * p2.ppm];
  const tip: Pt = [haftEnd[0] + ux * 0.3 * p2.ppm, haftEnd[1] + uy * 0.3 * p2.ppm];
  const mb = scr(cam, [0.2, 1.0, -0.3]);
  const coals = SHOVEL.map((s, j) => ({u: (t - (s - 0.45 + 0.8 * 0.5)) / 0.32, j})).filter((c) => c.u > 0 && c.u < 1);
  const loaded = sPhase >= 0 && sPhase < 0.5;
  const people: P3[] = [
    {id: 'st1', pos: L1, height: 1.86, draw: (p) => <LampRig {...p} look={soldier(0)} t={t} seed={61} back shadow={false} autoPose={false} darts={false} weight={false}
      hands={l1} handShape={never(!lr ? {l: 'grip', r: 'grip'} : recoil > 0.3 ? {l: 'palmOut', r: 'palmOut'} : {l: 'open', r: 'open'})} />},
    {id: 'st2', pos: L2, height: 1.86, draw: (p) => <LampRig {...p} look={soldier(1)} t={t + 1} seed={62} back shadow={false} autoPose={false} darts={false} weight={false}
      hands={l2} handShape={never(recoil > 0.3 ? {l: 'palmOut', r: 'palmOut'} : {l: 'grip', r: 'grip'})} />},
    // the log in his hands (just in front of him) or in the air
    {id: 'log', pos: !lr ? [L1[0], 0, L1[2] - 0.08] : [logW[0], 0, logW[2]], raw: true, draw: () => {
      if (!lr) {
        const a = toPx(p1, sc1, l1.l), b = toPx(p1, sc1, l1.r), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ex = (dx / L) * 0.34 * p1.ppm, ey = (dy / L) * 0.34 * p1.ppm;
        return <LogArt a={[a[0] - ex, a[1] - ey]} b={[b[0] + ex, b[1] + ey]} r={0.075 * p1.ppm} />;
      }
      if (logTau > flight + 0.05) return null;
      const c = scr(cam, logW), ang = -12 + logTau * 160, half = 0.42 * c.ppm, rad = (ang * Math.PI) / 180;
      void r0;
      return <g clipPath={logW[2] < 0.02 ? 'url(#hotMouth)' : undefined}><defs><clipPath id="hotMouth"><path d={mp} /></clipPath></defs>
        <LogArt a={[c.x - Math.cos(rad) * half, c.y - Math.sin(rad) * half]} b={[c.x + Math.cos(rad) * half, c.y + Math.sin(rad) * half]} r={0.075 * c.ppm} /></g>;
    }},
    {id: 'shovel', pos: [L2[0], 0, L2[2] - 0.08], raw: true, draw: () => recoil < 0.4 ? <ShovelArt a={haftStart} b={haftEnd} ux={ux} uy={uy} m={p2.ppm} full={loaded} /> : null},
  ];
  const top = (
    <g>
      {/* charcoal thrown off the blade into the mouth (a short arc, shrinking into the fire) */}
      {/* (pass 2) each lump leaves a moment after the one before, on its own arc and at its own size: seven dots in a
          row read as a black squiggle hanging in the fire */}
      {coals.map(({u: cu0, j}) => Array.from({length: 8}, (_, i) => {
        const cu = c01((cu0 - i * 0.035) / (1 - 7 * 0.035)); if (cu <= 0 || cu >= 1) return null;
        const jx = rnd(i + 3 * j, 11) - 0.5, jy = rnd(i + 3 * j, 12) - 0.5, big = 0.7 + 0.8 * rnd(i, 13 + j);
        const sx = tip[0] + jx * 30, sy = tip[1] + jy * 18, tx = mb.x + jx * 150, ty = mb.y + 30 + jy * 90;
        const x = mix(sx, tx, cu), y = mix(sy, ty, cu) - (70 + 70 * rnd(i, 14 + j)) * 4 * cu * (1 - cu), r = Math.max(3, (0.04 - 0.014 * cu) * p2.ppm * big);
        const hot = cu > 0.5;
        return <g key={`${j}-${i}`} opacity={1 - c01((cu - 0.86) / 0.14)} transform={`rotate(${(cu * 300 * (jx > 0 ? 1 : -1)).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})`}>
          <rect x={x - r} y={y - r * 0.8} width={2 * r} height={1.6 * r} rx={r * 0.45} fill="#241A14" stroke={hot ? '#FF9A3C' : '#0E0A08'} strokeWidth={hot ? 2.4 : 1.6} />
        </g>;
      }))}
      {/* the heat itself: a white-gold wash out of the mouth as the fire steps up */}
      <defs><radialGradient id="hotX"><stop offset="0" stopColor="#FFF1C0" stopOpacity={0.85} /><stop offset="1" stopColor="#FF9A30" stopOpacity={0} /></radialGradient></defs>
      <ellipse cx={mb.x} cy={mb.y - 40} rx={300 + 200 * heat} ry={380 + 240 * heat} fill="url(#hotX)" style={{mixBlendMode: 'screen'}} opacity={0.08 + 0.22 * c01(heat - 0.3) + 0.5 * burst} />
    </g>
  );
  return (
    <FStage t={t} cam={cam} seed="f12" horizon={horizonOf(cam)} preset={smoke ? DURA_SMOKE : DURA_DAY} people={people} fire={{heat, burst, white: c01((heat - 0.55) / 0.45)}} fireLight={0.5 + 0.4 * heat} particles="embers" top={top}
      set={<Dura t={t} heat={0.2 + 0.8 * heat} statue={false} dais={false} />}>
      {[1, 2, 3, 4, 5, 6].map((n) => <Label key={n} text={`×${n}`} at={STEPS[n - 1]} until={STEPS[n]} x={540} y={300} anchor="middle" size={110} g="times" t={t} />)}
      <KeyWord text="×7" at={SEVEN_KEY[0]} until={SEVEN_KEY[1]} y={300} x={540} size={210} motion="slam" t={t} />
    </FStage>
  );
};
/** a split log, round in section, bark and a pale cut end */
const LogArt: React.FC<{a: Pt; b: Pt; r: number}> = ({a, b, r}) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ang = (Math.atan2(dy, dx) * 180) / Math.PI;
  return (
    <g transform={`translate(${a[0].toFixed(1)} ${a[1].toFixed(1)}) rotate(${ang.toFixed(2)})`}>
      <rect x={0} y={-r} width={L} height={2 * r} rx={r * 0.5} fill="#7A5230" stroke={INK} strokeWidth={Math.max(2, r * 0.3)} />
      <path d={`M ${L * 0.15} ${-r * 0.4} H ${L * 0.6} M ${L * 0.3} ${r * 0.35} H ${L * 0.85}`} stroke="#5A3A20" strokeWidth={Math.max(1.5, r * 0.18)} />
      <ellipse cx={L} cy={0} rx={r * 0.45} ry={r} fill="#D8B486" stroke={INK} strokeWidth={Math.max(2, r * 0.3)} />
    </g>
  );
};
/** a wooden fire shovel: a long haft and a broad flat blade (with a heap of charcoal while it is loaded) */
const ShovelArt: React.FC<{a: Pt; b: Pt; ux: number; uy: number; m: number; full: boolean}> = ({a, b, ux, uy, m, full}) => {
  const w = Math.max(3, 0.04 * m), bw = 0.13 * m, bl = 0.3 * m, nx = -uy, ny = ux;
  const c0: Pt = [b[0], b[1]], c1: Pt = [b[0] + ux * bl, b[1] + uy * bl];
  const blade = `M ${c0[0] + nx * bw * 0.55} ${c0[1] + ny * bw * 0.55} L ${c1[0] + nx * bw} ${c1[1] + ny * bw} L ${c1[0] - nx * bw} ${c1[1] - ny * bw} L ${c0[0] - nx * bw * 0.55} ${c0[1] - ny * bw * 0.55} Z`;
  return (
    <g strokeLinecap="round">
      <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke={INK} strokeWidth={w + 6} />
      <path d={`M ${a[0]} ${a[1]} L ${b[0]} ${b[1]}`} stroke="#9A7046" strokeWidth={w} />
      <path d={blade} fill="#8A6038" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {full && <ellipse cx={(c0[0] + c1[0]) / 2} cy={(c0[1] + c1[1]) / 2 - bw * 0.15} rx={bw * 0.78} ry={bw * 0.5} fill="#221A14" stroke={INK} strokeWidth={3} />}
    </g>
  );
};

/* =====================================================================================================================
   S8 · 24.92 - 27.54 · "But when he looked into the fire, he jumped up."
   THE HOLD, THEN THE SNAP. The king on his throne under the awning, from the furnace side (the furnace is where the
   camera is), lit warm from the front by the fire far off. The rig has no sitting pose, so he is drawn from the hips up
   and his lap (knees in the robe, the hem, his feet on the footstool) is flat art in front of the throne. HOLD: he leans
   slowly forward, eyes narrowing, peering at us; nothing else moves. SNAP: ON "jumped" he is on his feet in five frames
   (overshoot, settle), eyes wide; one hand pushes off the throne arm, the other half lifts. The camera arrives three
   frames before the top and holds.
   ===================================================================================================================== */
const THRONE: V3 = [0, 0.8, 18.0];
const SEAT_DROP = 0.42;                                              // the seated man's head is this much lower than standing
const RISE0 = T.jumped - 0.02, RISE_TOP = RISE0 + 5 / 30;
const J13A = frameExact(0, [THRONE[0], 0.8 + 1.5 - SEAT_DROP, THRONE[2]], 2.1, 0.37 * 1920, 180, -4, 34, 540) as Cam3;
const J13B = frameExact(0, [THRONE[0], 0.8 + 1.5, THRONE[2]], 2.5, 0.345 * 1920, 180, -4, 34, 540) as Cam3;   // (pass 2) was 2.3: his lifted hand was cut by the frame edge
/** the rise: 0 seated .. 1 standing, 6 % past it at RISE_TOP, settled 8 frames later */
const riseK = (t: number) => {
  const u = (t - RISE0) / (RISE_TOP - RISE0);
  if (u <= 0) return 0;
  if (u <= 1) return 1.06 * (1 - Math.pow(1 - u, 3));
  return 1.06 - 0.06 * ease((t - RISE_TOP) / (8 / 30));
};
const JUMP_FACE = [[-1, 'stern'], [CUT.s13 + 0.4, 'determined', 1.0], [RISE0 - 0.12, 'shock', 0.08]];
/** the seated king's lap, in rig units (feet at 0, 0), drawn OVER the standing rig's robe below the hips: the thighs come
    toward us (two knees in the robe), the robe falls to the hem and the feet. `k` 1 = seated, 0 = gone (he has stood). */
const SeatedLap: React.FC<{k: number}> = ({k}) => {
  const robe = '#5A2466', shade = '#40184A', gold = '#D8A83A';
  if (k <= 0.02) return null;
  return (
    <g strokeLinejoin="round" transform={`translate(0 ${((1 - k) * 260).toFixed(1)})`}>
      <path d="M -122 -206 L -114 -26 L 114 -26 L 122 -206 Z" fill={robe} stroke={INK} strokeWidth={7} />
      <path d="M -6 -196 L -2 -32 M -62 -186 L -66 -36 M 60 -186 L 64 -36" stroke={shade} strokeWidth={8} fill="none" />
      <path d="M -114 -58 L -114 -26 L 114 -26 L 114 -58 Z" fill={gold} stroke={INK} strokeWidth={6} />
      <ellipse cx={-52} cy={-12} rx={40} ry={17} fill="#4A2E1E" stroke={INK} strokeWidth={6} />
      <ellipse cx={52} cy={-12} rx={40} ry={17} fill="#4A2E1E" stroke={INK} strokeWidth={6} />
      {/* the thighs and knees toward us: the lap, with a fold between the knees */}
      <g transform={`translate(0 -238) scale(1 ${k.toFixed(3)}) translate(0 238)`}>
        <path d="M -126 -240 Q 0 -250 126 -240 L 132 -210 Q 134 -180 100 -176 Q 56 -172 8 -186 Q 0 -180 -8 -186 Q -56 -172 -100 -176 Q -134 -180 -132 -210 Z" fill={robe} stroke={INK} strokeWidth={7} />
        <path d="M -104 -200 Q -60 -190 -16 -202 M 104 -200 Q 60 -190 16 -202" stroke={shade} strokeWidth={9} fill="none" strokeLinecap="round" />
      </g>
    </g>
  );
};
export const JumpedUp: Shot = ({t}) => {
  const hold = ease((t - (CUT.s13 + 0.15)) / (RISE0 - CUT.s13 - 0.3));          // the slow lean, 0..1 over almost two seconds
  const rk = riseK(t), up = c01(rk), seated = t < RISE0;

  // the camera: a slow drift through the hold, then the reframe for the standing man, ARRIVING 3 frames before the top
  const camK = ease((t - (RISE0 - 0.02)) / (RISE_TOP - 3 / 30 - RISE0 + 0.02));
  const cam = drift(mixCam(J13A, J13B, camK), c01((t - CUT.s13) / (CUT.s14 - CUT.s13)), [0, 0.01, -0.05]);
  const lean = hold * (1 - up);
  const pos: V3 = [THRONE[0], THRONE[1] - SEAT_DROP * (1 - rk) - 0.05 * lean, THRONE[2] - 0.35 * lean];
  const plans = [lightPlan3({cam, key: [0.08, 0.22, -1], kind: 'fire', t})];
  // his eyes narrow as he peers (heavier upper lids), then open wide
  const look = {...KING, face: {...KING.face, lids: seated ? 0.06 * hold : 0, eyeScale: (KING.face?.eyeScale ?? 1) * (1 + 0.12 * up)}};
  const people: P3[] = [
    {id: 'king', pos, noShadow: true, draw: (p) => {
      const rig = <LampRig {...p} look={look} t={t} seed={71} shadow={false} autoPose={false} darts={false} blinks={false} life={{blink: 0}}
        acting={never(JUMP_FACE)} pitch={0.06 * lean - 0.05 * up} lookY={-0.06 * lean} lookX={0} tilt={-2 * lean}
        /* (pass 2) seated, his hands lie on the throne's two arm rests and close on them as he leans in (before: both
           hands were tucked in under his beard and the sleeves crossed into an X); the left one pushes off as he rises */
        hands={{l: lerpPt([-156, -238], [-150, -236], up), r: lerpPt([156, -238], [150, -428], up)}}
        handShape={never(up < 0.3 ? {l: hold > 0.5 ? 'grip' : 'relaxed', r: hold > 0.5 ? 'grip' : 'relaxed'} : {l: 'fist', r: 'palmOut'})} />;
      // the lap goes as he stands: gone by the middle of the rise
      const lapK = 1 - c01(rk / 0.55);
      return (
        <g>
          {rig}
          <g transform={`translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) scale(${p.scale.toFixed(4)})`}><SeatedLap k={lapK} /></g>
        </g>
      );
    }},
  ];
  return <FStage t={t} cam={cam} seed="f13" horizon={horizonOf(cam)} plans={plans} people={people} close particles={null} set={<Dura t={t} heat={0.6} />} />;
};
