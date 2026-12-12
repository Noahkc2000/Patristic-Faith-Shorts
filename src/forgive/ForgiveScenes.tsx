/* "Why did Jesus have to die? Couldn't God just forgive?" — the 3D shots (stylized toon 3D sets + 2D CharacterRig people,
   inside SceneWrapper). Sets: ForgiveSets.tsx (the lender's room, the throne hall) + the Golgotha set from the Moment video
   (crosses, the rock-cut tomb, Jerusalem beyond). Christ is `holy` (reverence guard); no halos; divine light = broad light.
   Nobody's mouth moves: every line is the narrator (off screen), and "to give his life as a ransom" is reported speech.
   Word times: forgiveTimes.ts. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {CharacterRig} from '../engine/CharacterRig';
import {Cam3Key, Char3, Stylized3DEnvironment, V3, camAt, makeCamera, project} from '../engine/Stylized3DEnvironment';
import {OtsShoulder} from '../engine/OtsShoulder';
import {PaintedPreset, PaintedWorld, paintedCharLight, paintedRig, PAINTED_PRESETS} from '../engine/PaintedLight';
import {Look, withCleanBeard} from '../characters/Person';
import {CHRIST as CHRIST_BASE} from '../characters/cast';
import {CHRIST_CROSS} from '../god/GodProps';
import {PETER_GOSPEL as PETER_BASE} from '../lore/loreCast';
/** owner 2026-12-11: CLEAN facial hair on every bearded man (lips + smile readable, beard follows the turned face) */
const CHRIST = withCleanBeard(CHRIST_BASE);
const PETER_ICON = withCleanBeard(PETER_BASE);   // v5: Peter at ~30 (dark hair), not the old man of the icons
import {JOHN_APOSTLE} from '../god/GodProps';
import {HerodianLamp, LampGlow} from '../props/Period1st';
import {DAY, Label, Over, Stamp, Wrap, YardView, clamp, easeOut, fr, lerp, punchAt, ramp, shakeAt, smooth, INK} from '../joseph/JosephScenes';
import {GolView, GLOOM, EVENING, DAWN, HEAD} from '../moment/MomentScenes';
import {CROSS, TOMBS, TOMB_Z, DOOR_Z, feetY, golgothaH} from '../moment/MomentSets';
import {CountingRoom, HALL, ROOM, ThroneHall} from './ForgiveSets';
import {PovTablet, WaxTablet} from './ForgiveInserts';
import {ShotProps, T, W} from './forgiveTimes';

/* ---------------- looks ---------------- */
/** the debtor: a poor working man — undyed, mended wool tunic, rope belt, short hair, a short beard, no mantle */
export const DEBTOR: Look = withCleanBeard({skin: '#C99064', skinShade: '#A8744C', robe: '#A8946E', robeShade: '#8A7652', sleeves: 'normal', sleeveColor: '#A8946E',
  belt: '#6B4A2B', stripes: '#7C6A4C', hair: '#2E2219', hairStyle: 'short', beard: 'short', beardColor: '#2E2219', feet: '#5A3E26',   // v5: faint woven clavi (Bar Kokhba-cave tunics)
  face: {eyeGap: 44, eyeScale: 1.0, eyeShape: 'round', nose: 'button', stache: 'thin', brow: 1.05, blush: 0, long: 0.98}} as Look);
/** the lender ("you"): a well-off townsman — a dyed blue-grey tunic with dark clavi, a striped mantle, a white headcloth.
    Seen ONLY from behind (it is the viewer's own place in the story) */
export const LENDER: Look = withCleanBeard({skin: '#D6A27A', skinShade: '#B8845C', robe: '#4E6478', robeShade: '#3A4C5C', sleeves: 'normal', sleeveColor: '#4E6478',
  stripes: '#2A2A30', belt: '#7A5A30', himation: '#B89A62', tassels: '#ECE4D0', hairStyle: 'short',
  beard: 'trimmed', beardColor: '#3A2A1E', hair: '#2E2219'} as Look);
/** the king of the parable (Matthew 18:23): a Near-Eastern king — purple robe, gold belt, a gold diadem, a deep red mantle */
export const KING: Look = withCleanBeard({skin: '#D4A07A', skinShade: '#B6825C', robe: '#5A2A62', robeShade: '#442050', sleeves: 'normal', sleeveColor: '#5A2A62',
  belt: '#C9A24A', himation: '#8A2420', head: 'diadem', headColor: '#D8B048', hair: '#5A4636', hairStyle: 'short',
  beard: 'full', beardColor: '#6A5646', face: {eyeGap: 46, eyeScale: 0.94, eyeShape: 'almond', nose: 'long', stache: 'full', lines: true, brow: 1.1, blush: 0, smile: 0.2, long: 1.04}} as Look);
/** the servant who owes 10,000 talents: a steward's plain linen tunic and a short dark cloak */
export const SERVANT: Look = withCleanBeard({skin: '#CC9468', skinShade: '#AC7650', robe: '#D2C4A2', robeShade: '#B4A682', sleeves: 'normal', sleeveColor: '#D2C4A2',
  belt: '#6B4A2B', himation: '#5A4A3A', stripes: '#9A8A68', tassels: '#E6DECA', hair: '#2A1E16', hairStyle: 'short', beard: 'trimmed', beardColor: '#2A1E16',   // v5: clavi + tzitzit (a Jewish steward, Numbers 15:38)
  face: {eyeGap: 43, eyeShape: 'deep', nose: 'hook', stache: 'thin', blush: 0}} as Look);

/* ---------------- light presets ---------------- */
/** the lender's room: one warm lamp on the table + the bright doorway behind the debtor (rim on his edges) */
export const LAMP_F: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [-0.55, 0.42, 0.7], keyI: 2.6, fog: ['#3A2A1E', '#2E2018', '#22180F']};
/** the king's hall: warm lamplight + a high window shaft from the left */
export const HALL_P: PaintedPreset = {...PAINTED_PRESETS.temple, keyDir: [-0.6, 0.65, 0.4], keyI: 3.2, shadowVal: 0.56};   // v5: a little brighter so the silver reads

/* ---------------- people ---------------- */
type Who = {
  id: string; look: Look; pos: V3; seed: number; holy?: boolean; flip?: boolean;
  acting?: React.ComponentProps<typeof CharacterRig>['acting']; pose?: React.ComponentProps<typeof CharacterRig>['pose'];
  hands?: {l: [number, number]; r: [number, number]}; handShape?: React.ComponentProps<typeof CharacterRig>['handShape'];
  turn?: number; aim?: [number, number]; pitch?: number; tilt?: number; walking?: boolean; walkSpeed?: number; back?: boolean;
  threeQ?: boolean; actionAt?: number; feetHidden?: boolean; glow?: number;
};
const toChar = (w: Who, t: number, cl: {color: string; angle: number; strength: number}, bounce = '#A88E6C'): Char3 => ({
  id: w.id, pos: w.pos, render: (p) => (
    <g>
      {w.glow ? <g style={{mixBlendMode: 'screen'}}><ellipse cx={p.x} cy={p.y - 380 * p.scale} rx={330 * p.scale} ry={560 * p.scale} fill="#FFF0C8" opacity={0.3 * w.glow} style={{filter: `blur(${60 * p.scale}px)`}} /></g> : null}
      <CharacterRig look={w.look} holy={w.holy} x={p.x} y={p.y} scale={p.scale} t={t} seed={w.seed} flip={w.flip} shadow={false}
        acting={w.acting ?? [[-1, 'neutral']]} pose={w.pose} hands={w.hands} handShape={w.handShape} elbowsAtSides actionAt={w.actionAt}
        turn={w.turn} aim={w.aim} pitch={w.pitch} tilt={w.tilt} viseme="X" walking={w.walking} walkSpeed={w.walkSpeed} back={w.back}
        turnMode={w.threeQ ? 'threeQuarter' : undefined} feetHidden={w.feetHidden} light={cl} formLight bounce={bounce} />
    </g>
  )});

type ViewOpts = {
  t: number; keys: Cam3Key[]; preset: PaintedPreset; seed: string; people: Who[]; set: React.ReactNode; bg: string;
  overlay?: (cam: THREE.PerspectiveCamera) => React.ReactNode; punch?: number; shake?: [number, number];
  lamp?: {pos: V3; flare?: number} | null; grade?: React.ComponentProps<typeof Wrap>['grade']; particles?: 'dust' | 'embers' | null;
  /** painted 2D layer BEHIND the 3D set (seen only through openings, e.g. the sunlit street through the door) */
  under?: (cam: THREE.PerspectiveCamera) => React.ReactNode;
};
/** one interior view: dark backdrop → 3D set with people → the table lamp (2D, at its 3D spot) → overlay */
export const RoomView: React.FC<ViewOpts> = (o) => {
  const {t} = o;
  const cam3 = camAt(t, o.keys);
  const cam = makeCamera(cam3);
  const PL = paintedRig(o.preset);
  const cl = paintedCharLight(o.preset, cam3);
  const chars = o.people.map((w) => toChar(w, t, cl));
  let lampEl: React.ReactNode = null;
  if (o.lamp) {
    const lp = project(cam, o.lamp.pos);
    const pxm = Math.abs(project(cam, [o.lamp.pos[0], o.lamp.pos[1] + 1, o.lamp.pos[2]]).y - lp.y);
    const fl = 1 + (o.lamp.flare ?? 0) * 0.6;
    lampEl = <g><LampGlow x={lp.x + 0.07 * pxm} y={lp.y - 0.05 * pxm} r={2.6 * pxm * fl} t={t} o={0.36 * fl} /><HerodianLamp x={lp.x} y={lp.y} s={pxm / 100} t={t} /></g>;
  }
  const [sx, sy] = o.shake ?? [0, 0];
  return (
    <Wrap t={t} seed={o.seed} grade={o.grade ?? 'neutral'} light={cl} particles={o.particles === undefined ? 'dust' : o.particles}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${o.punch ?? 1})`, transformOrigin: '50% 45%'}}>
        <Over><rect width={1080} height={1920} fill={o.bg} />{o.under && o.under(cam)}</Over>
        <Stylized3DEnvironment t={t} camera={cam3} transparent light={PL.light}
          set={<PaintedWorld preset={o.preset} t={t}>{o.set}</PaintedWorld>} characters={chars} />
        <Over>{lampEl}{o.overlay && o.overlay(cam)}</Over>
      </AbsoluteFill>
    </Wrap>
  );
};

/** the sunlit street seen through the lender's door: bright sky, the sunlit house wall opposite, the lane — painted, behind the
    3D set, framed by the projected door opening so it only fills that hole (the opening's 3D edges stay crisp in front) */
const StreetBeyond: React.FC<{cam: THREE.PerspectiveCamera}> = ({cam}) => {
  const {doorX, doorW, doorH, backZ} = ROOM;
  const P = (x: number, y: number) => project(cam, [x, y, backZ - 0.45]);
  const a = P(doorX - doorW / 2 - 0.05, doorH + 0.05), b = P(doorX + doorW / 2 + 0.05, -0.2);
  const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = a.y, y1 = b.y, w = x1 - x0, h = y1 - y0;
  if (w <= 1 || h <= 1) return null;
  return (
    <g>
      <defs>
        <linearGradient id="strSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#BFE0F2" /><stop offset="1" stopColor="#F4EEDA" /></linearGradient>
      </defs>
      <rect x={x0} y={y0} width={w} height={h} fill="url(#strSky)" />
      {/* the house opposite in full sun (warm plaster, a doorway in shade, a vine) */}
      <rect x={x0} y={y0 + h * 0.16} width={w} height={h * 0.62} fill="#F3DDB0" />
      <rect x={x0 + w * 0.58} y={y0 + h * 0.4} width={w * 0.22} height={h * 0.38} fill="#B8946A" />
      <path d={`M ${x0} ${y0 + h * 0.16} L ${x1} ${y0 + h * 0.16}`} stroke="#C8A87A" strokeWidth={Math.max(2, h * 0.012)} />
      {/* the lane, bright stone */}
      <rect x={x0} y={y0 + h * 0.78} width={w} height={h * 0.22} fill="#E8D4AA" />
      <rect x={x0} y={y0 + h * 0.78} width={w} height={h * 0.03} fill="#C4A880" opacity={0.6} />
    </g>
  );
};
/** daylight from the door laid on the floor inside (screen, behind nobody's face) */
const DoorSpill: React.FC<{cam: THREE.PerspectiveCamera; o?: number}> = ({cam, o = 0.28}) => {
  const {doorX, doorW, backZ} = ROOM;
  const q = [[doorX - doorW / 2, backZ + 0.05], [doorX + doorW / 2, backZ + 0.05], [doorX + doorW * 0.9, backZ + 1.6], [doorX - doorW * 0.3, backZ + 1.6]].map(([x, z]) => project(cam, [x, 0.01, z]));
  return <g style={{mixBlendMode: 'screen'}}><path d={`M ${q.map((p) => `${p.x} ${p.y}`).join(' L ')} Z`} fill="#FFE2A8" opacity={o} style={{filter: 'blur(14px)'}} /></g>;
};

/* ---------------- the lender's room ---------------- */
const D = ROOM.debtor, DH: V3 = [D[0], 1.5, D[2]];
const LAMP_ON_TABLE: V3 = [ROOM.table[0] + 0.35, ROOM.tableTop + 0.02, ROOM.table[2] + 0.28];
/** the debtor pleading (hands half-raised, empty) — reachable targets: elbows down, hands at chest height */
const PLEAD = {l: [-124, -260] as [number, number], r: [124, -260] as [number, number]};   // owner 2026-12-11: elbows at his sides, palms up at the waist (was hands crossed at the belt)
const OPEN = {l: [-152, -266] as [number, number], r: [152, -266] as [number, number]};    // wider "empty hands" — elbows stay at the sides (elbowsAtSides)
const REST = {l: [-104, -218] as [number, number], r: [104, -218] as [number, number]};
const mixH = (a: {l: [number, number]; r: [number, number]}, b: {l: [number, number]; r: [number, number]}, k: number) => ({
  l: [lerp(a.l[0], b.l[0], k), lerp(a.l[1], b.l[1], k)] as [number, number], r: [lerp(a.r[0], b.r[0], k), lerp(a.r[1], b.r[1], k)] as [number, number]});
const debtor = (t: number, extra: Partial<Who> = {}): Who => ({id: 'debtor', look: DEBTOR, pos: D, seed: 81, ...extra});

/* S1 HOOK (0 → 2.17): POV — your hand holds out his debt tablet; he stands before you, pleading, eyes on you.
   v6 (owner: "is the opening engaging enough?"): the tablet sits in the CLEAR middle band (it was in the bottom 22 %, under
   YouTube's title); on "forgive" your hand lifts it toward him (the 1.0 s beat), his eyes drop to the debt and come back to
   you; the camera pushes IN the whole time (no decaying start); the wall around his lamp-lit face goes darker. */
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  const open = ramp(t, 0.95, 0.3);                                          // frame 30: his empty hands open toward you
  const lift = smooth((t - 0.84) / 0.32);                                    // your hand lifts the tablet on "forgive"
  const over = Math.sin(clamp((t - 1.16) / 0.22) * Math.PI) * 0.025;         // a small overshoot as it settles
  const look = ramp(t, 1.0, 0.16) * (1 - ramp(t, 1.5, 0.2));                 // eyes drop to the tablet, then back to you
  return (
    <RoomView t={t} preset={LAMP_F} seed="f1" bg="#1A120C" grade="trial" particles="dust"
      keys={[fr(0, DH, 2.35, 600, -22, -4, 34), fr(W(2.3), DH, 2.02, 600, -20, -4, 34)]}
      punch={1 + 0.045 * ramp(t, 0.86, 0.28)}
      set={<CountingRoom />} lamp={{pos: LAMP_ON_TABLE, flare: 0.25 * ramp(t, 1.0, 0.25)}}
      people={[debtor(t, {acting: [[-1, 'plea', 0.85]], aim: [0.02 - 0.08 * look, 0.02 + 1.1 * look], turn: -0.12, threeQ: true,
        pitch: -0.02 + 0.14 * look, hands: mixH(PLEAD, OPEN, open), handShape: {l: 'palmUp', r: 'palmUp'}})]}
      overlay={() => <>
        <FaceFocus cx={540} cy={880} r={520} o={0.58} />
        <PovTablet t={t} x={lerp(600, 572, lift)} y={lerp(1330, 1232, lift) - over * 400} s={0.92 + 0.1 * lift + over} />
      </>} />
  );
};
/** darkens the frame AROUND a lit face (a soft focus vignette; the face stays untouched) — the face is the brightest thing */
const FaceFocus: React.FC<{cx: number; cy: number; r: number; o?: number}> = ({cx, cy, r, o = 0.4}) => (
  <g>
    <defs><radialGradient id={`ff${cx}${cy}`} cx={cx} cy={cy} r={r * 2.4} gradientUnits="userSpaceOnUse">
      <stop offset="0.38" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#0A0603" stopOpacity={o} /></radialGradient></defs>
    <rect width={1080} height={1920} fill={`url(#ff${cx}${cy})`} />
  </g>
);
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* v8 (owner 2026-12-12: only 50 % stayed past the first seconds): frame 0 was a beige room and an unknown man holding a sign —
   nobody scrolling could tell in 0.5 s that the video is about Jesus, and nothing surprising was happening. The question
   "Couldn't God just forgive us?" now sits over the one picture every Christian knows: Jesus on the cross, LOW angle, close,
   in the bright late-morning light before the darkness (Mark 15:25, 33), His eyes on YOU. The picture asks the question on
   mute: if God can just forgive… why this? On "forgive" (0.92 s) the camera punches in and a gust lifts His hair; the cut at
   2.17 s drops you into the lender's room ("Try it yourself"). The video's last shot (the cross with the cancelled debt
   tablet) whips back into this frame — the loop now closes on the same cross. */
const NOON_F: PaintedPreset = {...PAINTED_PRESETS.noon, keyDir: [0.5, 0.62, 0.62], keyI: 3.1, rim: 0.35,
  fog: ['#C8D2D8', '#D2DEE8', '#DCE8F2'], fogNear: 9, fogFar: 70};
const CHH = HEAD('christ');
/** the wrapped hip cloth (object card A3), not the old square band */
const CHRIST_CROSS_W: Look = withCleanBeard({...CHRIST_CROSS, perizoma: true} as Look);
/** the darkness beginning (Luke 23:44): a low brown-grey cloud bank slides in over the late-morning sun from 0.8 s — the
    1-second change, in the sky, so the lit face stays the brightest thing */
const CloudBank: React.FC<{t: number}> = ({t}) => {
  const k = smooth((t - 0.6) / 0.9);
  if (k <= 0) return null;
  const x = lerp(1500, 620, k);
  return (
    <g>
      <defs>
        <filter id="cbB" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="34" /></filter>
        <linearGradient id="cbDim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1E1A18" stopOpacity={0.42 * k} /><stop offset="0.55" stopColor="#1E1A18" stopOpacity={0.12 * k} /><stop offset="0.8" stopColor="#1E1A18" stopOpacity={0} /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#cbDim)" />
      <g filter="url(#cbB)">
        {[[0, 150, 520, 150, '#4A4440', 0.9], [-260, 330, 460, 120, '#5A524C', 0.8], [180, 40, 600, 140, '#3A3532', 0.9], [-420, 90, 380, 110, '#625A52', 0.65]].map(([dx, y, rx, ry, c, op], n) => (
          <ellipse key={n} cx={x + (dx as number)} cy={y as number} rx={rx as number} ry={ry as number} fill={c as string} opacity={(op as number) * k} />
        ))}
      </g>
    </g>
  );
};
export const S1CrossPicture: React.FC<{t: number}> = ({t}) => {
  const k = smooth(t / W(2.3));
  return (
    <GolView t={t} preset={NOON_F} seed="f1x" grade="covenant" thief={null} other={null} roll={[0, 0, 0, 0, 0]}
      skySun={[1340, 160]} noDust
      under={() => <CloudBank t={t} />}
      keys={[fr(0, CHH, 3.3, 1000, 24, -16, 34), fr(W(2.3), CHH, 2.95, 1000, 21, -14, 34)]}
      punch={1 + 0.015 * k + 0.09 * ramp(t, 0.8, 0.22)}
      christ={{look: CHRIST_CROSS_W, acting: [[-1, 'anguish', 0.35]], turn: -0.32, tilt: -5, aim: [0.55, 0.16], pitch: 0.08, flip: true}} />
  );
};
export const S1Cross: React.FC<ShotProps> = ({t}) => <S1CrossPicture t={t} />;

/* S2 (2.17 → "silver."): OTS from behind YOU — v6: your head + shoulder really fill the lower-left corner (v5 left them
   below the frame edge, so the shot read as an empty wide); across your table he waits. "silver." = the ISilver insert. */
export const S2: React.FC<ShotProps> = ({t}) => {
  const keys: Cam3Key[] = [{t: W(2.17), pos: [-1.5, 1.52, 1.7], target: [0.2, 1.18, -1.25], fov: 42}, {t: T.silver1 - 0.17, pos: [-1.42, 1.5, 1.5], target: [0.2, 1.2, -1.25], fov: 40.5}];
  return (
    <RoomView t={t} preset={LAMP_F} seed="f2" bg="#1A120C" grade="trial"
      keys={keys} set={<CountingRoom />} lamp={{pos: LAMP_ON_TABLE}}
      people={[debtor(t, {acting: [[-1, 'plea', 0.7], [T.wages1, 'concern', 0.8]], aim: [-0.35, 0.05], turn: -0.4, threeQ: true, hands: PLEAD, handShape: {l: 'palmUp', r: 'palmUp'}})]}
      overlay={(cam) => <>
        <OtsShoulder look={LENDER} t={t} side="left" scale={2.9} y={3400} blur={5} dim={0.4} drift={22 * ramp(t, 2.2, 2.6)} />
        <Label x={540} y={300} text="OWES YOU:" size={46} t={t} at={T.wages1 - 0.3} />
        <Label x={540} y={372} text="1 YEAR'S WAGES" size={64} color="#FFE08A" t={t} at={T.wages1} />
      </>} />
  );
};

/* S3 (5.52 → 6.82): CU — "His hands are empty," — he lifts them, palms up, nothing in them */
export const S3: React.FC<ShotProps> = ({t}) => {
  const up = smooth((t - (T.hands - 0.25)) / 0.5);                   // eased in AND out (an ease-out start snapped in 1 frame)
  return (
    <RoomView t={t} preset={LAMP_F} seed="f3" bg="#1A120C" grade="trial"
      keys={[fr(W(5.52), DH, 2.85, 400, -28, 10, 34), fr(W(6.9), DH, 2.74, 400, -24, 11, 34)]}   // v6: a little HIGH (his smallness), wide enough that both open palms stay in frame, above the captions (say it → see it)
      set={<CountingRoom />} lamp={{pos: LAMP_ON_TABLE}}
      people={[debtor(t, {acting: [[-1, 'concern', 0.8], [T.empty, 'plea', 0.9]], aim: [-0.4, 0.15], turn: -0.45, threeQ: true, pitch: 0.05,
        hands: mixH(REST, OPEN, up), handShape: {l: up > 0.35 ? 'palmUp' : 'relaxed', r: up > 0.35 ? 'palmUp' : 'relaxed'}})]} />
  );
};

/* S5 (8.58 → 9.92): "He walks out free," — he goes out through the door into the sunlit street (seen from behind) */
export const S5: React.FC<ShotProps> = ({t}) => {
  const k = smooth((t - W(8.5)) / (W(10.0) - W(8.5)));
  const pos: V3 = [lerp(D[0], 1.5, k), 0, lerp(D[2], -2.72, k)];
  return (
    <RoomView t={t} preset={LAMP_F} seed="f5" bg="#1A120C" grade="neutral"
      keys={[{t: W(8.58), pos: [-1.7, 1.75, 2.3], target: [1.0, 1.15, -2.3], fov: 40}, {t: W(10.0), pos: [-1.5, 1.7, 2.05], target: [1.15, 1.2, -2.4], fov: 38}]}
      set={<CountingRoom />} lamp={{pos: LAMP_ON_TABLE}} under={(cam) => <StreetBeyond cam={cam} />}
      people={[debtor(t, {pos, back: true, walking: true, walkSpeed: 1.2, acting: [[-1, 'relief']], hands: REST})]}
      overlay={(cam) => <>
        <DoorSpill cam={cam} />
        <Label x={540} y={300} text="FREE" size={70} color="#FFE08A" t={t} at={T.free} />
      </>} />
  );
};

/* S7 (14.78 → 16.2): "Jesus told this story." — a courtyard in Capernaum (Matthew 17:24–18:1), Peter listening */
export const S7: React.FC<ShotProps> = ({t}) => (
  <YardView t={t} preset={DAY} seed="f7" grade="neutral" bench={false} seamless
    keys={[{t: W(14.78), pos: [0.25, 1.95, 4.9], target: [0.35, 1.2, -0.8], fov: 46}, {t: W(16.3), pos: [0.3, 1.9, 4.6], target: [0.35, 1.22, -0.8], fov: 44.5}]}   // v5: a little above eye level, people staged in depth (John's face shows over the others), all fully in frame
    people={[
      {id: 'christ', look: CHRIST, holy: true, seed: 61, pos: [-0.2, 0, -0.9], pose: 'explain', handShape: {l: 'relaxed', r: 'palmUp'}, acting: [[-1, 'calm']], turn: 0.35, threeQ: true, aim: [0.5, 0.05]},
      {id: 'john', look: JOHN_APOSTLE, holy: true, seed: 64, pos: [0.45, 0, -2.5], acting: [[-1, 'curious', 0.6]], turn: -0.5, threeQ: true, aim: [-0.6, 0],
        hands: {l: [-104, -218], r: [104, -218]}, handShape: {l: 'relaxed', r: 'relaxed'}},
      {id: 'peter', look: PETER_ICON, holy: true, seed: 63, pos: [0.95, 0, 0.3], acting: [[-1, 'curious', 0.55]], turn: -0.5, threeQ: true, aim: [-0.6, -0.05],
        hands: {l: [-104, -218], r: [104, -218]}, handShape: {l: 'relaxed', r: 'relaxed'}},
    ]}
    overlay={() => <Stamp text="MATTHEW 18" t={t} at={T.story} />} />
);

/* ---------------- the king's hall ---------------- */
const KING_POS: V3 = [HALL.dais[0], HALL.daisH, HALL.dais[2] + 0.1];
const KH: V3 = [KING_POS[0], KING_POS[1] + 1.5, KING_POS[2]];
const SV = HALL.servant, SVH: V3 = [SV[0], 1.05, SV[2]];
const king = (t: number, extra: Partial<Who> = {}): Who => ({id: 'king', look: KING, pos: KING_POS, seed: 91, acting: [[-1, 'solemn']], hands: REST, ...extra});
const servant = (t: number, extra: Partial<Who> = {}): Who => ({id: 'servant', look: SERVANT, pos: SV, seed: 92, pose: 'kneel', actionAt: -2, acting: [[-1, 'fear', 0.7]], ...extra});

/* S8 (16.2 → 19.12): "A servant owes a king 10,000 talents," — LOW, from behind the kneeling servant up to the king */
export const S8: React.FC<ShotProps> = ({t}) => (
  <RoomView t={t} preset={HALL_P} seed="f8" bg="#2A1E14" grade="covenant"
    keys={[{t: W(16.2), pos: [1.25, 0.75, 1.3], target: [0.0, 1.55, -4.2], fov: 42}, {t: W(19.2), pos: [1.05, 0.7, 0.9], target: [0.0, 1.65, -4.2], fov: 40}]}
    set={<ThroneHall t={t} heap={1} />}
    people={[king(t, {acting: [[-1, 'solemn'], [T.talents, 'stern', 0.6]], aim: [0.05, 0.35], pitch: 0.3}),
      servant(t, {back: true})]}
    overlay={() => <>
      <Label x={540} y={300} text="10,000 TALENTS" size={66} color="#FFE08A" t={t} at={T.talents} />
    </>} />
);

/* S9 (19.12 → 20.58): "a mountain of silver," — CRANE up the heap beside the dais */
export const S9: React.FC<ShotProps> = ({t}) => (
  <RoomView t={t} preset={HALL_P} seed="f9" bg="#2A1E14" grade="covenant"
    keys={[{t: W(19.12), pos: [0.6, 0.45, 0.4], target: [2.2, 0.7, -3.2], fov: 44}, {t: W(20.7), pos: [0.4, 2.9, 0.9], target: [2.25, 1.5, -3.3], fov: 44}]}
    set={<ThroneHall t={t} heap={1} />}
    people={[king(t, {aim: [0.4, 0.3]}), servant(t, {back: true})]}
    overlay={() => <>
      {/* the high window's shaft falling across the silver (value range + a lit focal area), and coins catching it */}
      <g style={{mixBlendMode: 'screen'}}>
        <path d="M 120 -40 L 520 -40 L 980 1500 L 420 1500 Z" fill="#FFD9A0" opacity={0.16} style={{filter: 'blur(40px)'}} />
        {HEAP_GLINTS.map(([x, y, ph], i) => {
          const k = Math.max(0, Math.sin(t * 2.6 + ph * 6.3)) ** 6;
          return <path key={i} d={`M ${x - 14} ${y} L ${x} ${y - 3} L ${x + 14} ${y} L ${x} ${y + 3} Z M ${x} ${y - 14} L ${x + 3} ${y} L ${x} ${y + 14} L ${x - 3} ${y} Z`} fill="#FFF6DE" opacity={0.85 * k} />;
        })}
      </g>
      <rect width={1080} height={1920} fill="url(#heapVig)" />
      <defs><radialGradient id="heapVig" cx="0.55" cy="0.45" r="0.75"><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.55} /></radialGradient></defs>
    </>} />
);
const HEAP_GLINTS: [number, number, number][] = [[430, 820, 0.1], [610, 960, 0.5], [520, 1120, 0.8], [700, 760, 0.3], [380, 1040, 0.65], [760, 1010, 0.9], [560, 880, 0.2], [650, 1180, 0.45]];

/* S10 (20.58 → 22.84): "60 million days of wages." — WIDE high: the heap dwarfs the man on his knees; the count runs up */
const WIDE_HALL: Cam3Key[] = [{t: W(20.58), pos: [-2.6, 2.9, 4.4], target: [1.4, 1.0, -3.2], fov: 46}, {t: W(22.9), pos: [-2.35, 2.8, 4.0], target: [1.4, 1.05, -3.2], fov: 45}];
export const S10: React.FC<ShotProps> = ({t}) => {
  const n = Math.round(60000000 * easeOut((t - T.sixty) / (T.wages2 - T.sixty + 0.2)) / 10000) * 10000;
  return (
    <RoomView t={t} preset={HALL_P} seed="f10" bg="#2A1E14" grade="covenant" keys={WIDE_HALL}
      set={<ThroneHall t={t} heap={1} />}
      people={[king(t, {aim: [0.4, 0.4], turn: 0.2, threeQ: true}), servant(t, {turn: 0.5, threeQ: true, aim: [0.4, -0.4]})]}
      overlay={() => <>
        <Label x={540} y={310} text={`≈ ${n.toLocaleString('en-US')}`} size={78} color="#FFE08A" t={t} at={T.sixty} />
        <Label x={540} y={390} text="DAYS' WAGES" size={50} t={t} at={T.days} />
      </>} />
  );
};

/* S11 (22.84 → 24.28): "The king forgives all of it" — LOW CU: he looks down at the servant, one open hand lowers toward him */
export const S11: React.FC<ShotProps> = ({t}) => {
  const give = easeOut((t - (T.forgives - 0.2)) / 0.45);
  return (
    <RoomView t={t} preset={HALL_P} seed="f11" bg="#2A1E14" grade="revelation"
      keys={[fr(W(22.84), KH, 2.05, 640, 24, -16, 34), fr(W(24.4), KH, 1.85, 640, 20, -15, 34)]}
      set={<ThroneHall t={t} heap={1} />}
      people={[king(t, {acting: [[-1, 'solemn'], [T.forgives - 0.15, 'gentle', 0.9]], aim: [0.25, 0.55], pitch: 0.35, turn: 0.15, threeQ: true,
        hands: {l: REST.l, r: [lerp(104, 168, give), lerp(-218, -262, give)]}, handShape: {l: 'relaxed', r: give > 0.4 ? 'palmUp' : 'relaxed'}})]}
      overlay={() => <Stamp text="MATTHEW 18:27" t={t} at={T.forgives} />} />
  );
};

/* S12 (24.28 → 26.36): "and takes the whole loss himself." — the SAME wide as S10: the heap is gone; he stands alone */
export const S12: React.FC<ShotProps> = ({t}) => (
  <RoomView t={t} preset={HALL_P} seed="f12" bg="#2A1E14" grade="covenant"
    // v9: truly the SAME frame as S10's last frame (same camera, same king spot), so the eye sees only one change: the heap and
    // the servant are gone — the before/after reads as "the loss is his" (v8 drifted to a new framing and lost the comparison)
    keys={[{...WIDE_HALL[1], t: W(24.28)}, {...WIDE_HALL[1], t: W(26.5), pos: [-2.25, 2.76, 3.85]}]}
    set={<ThroneHall t={t} heap={0} />}
    people={[king(t, {acting: [[-1, 'solemn', 0.8]], aim: [0.55, 0.5], turn: 0.3, threeQ: true, pitch: 0.25})]}
    overlay={() => <Label x={540} y={300} text="HE TAKES THE LOSS" size={56} color="#FFE08A" t={t} at={T.loss} />} />
);

/* ---------------- Golgotha (the Moment set) ---------------- */
/** the evening sky continued down to the ground (a low camera looking up sees below the painted sky's horizon: never black) */
const EveningFill: React.FC = () => (
  <g><defs><linearGradient id="eveFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E3A272" stopOpacity={0} /><stop offset="0.3" stopColor="#E3A272" /><stop offset="1" stopColor="#B07A58" /></linearGradient></defs>
    <rect x={0} y={950} width={1080} height={970} fill="url(#eveFill)" /></g>
);
const T0 = TOMBS[0], TF = golgothaH(T0.x, TOMB_Z + 0.6);
const DOOR: V3 = [T0.x, TF + 0.55, DOOR_Z];

/* S14 (28.08 → 31.12): "Paul says sin pays one wage, death." — the gloom; a sealed rock tomb; push into the dark doorway */
export const S14: React.FC<ShotProps> = ({t}) => (
  <GolView t={t} preset={GLOOM} seed="f14" grade="grief" thief={null} christ={null} other={null} roll={[0, 0, 0, 0, 0]}
    keys={[{t: W(28.08), pos: [T0.x + 2.2, TF + 1.5, TOMB_Z + 6.2], target: [T0.x - 0.2, TF + 0.9, DOOR_Z], fov: 40},
      {t: T.death1, pos: [T0.x + 1.1, TF + 1.15, TOMB_Z + 3.6], target: [T0.x - 0.3, TF + 0.75, DOOR_Z], fov: 38},
      {t: W(31.2), pos: [T0.x + 0.95, TF + 1.1, TOMB_Z + 3.3], target: [T0.x - 0.3, TF + 0.74, DOOR_Z], fov: 37}]}
    punch={punchAt(t, T.death1, 0.09)}
    overlay={() => <>
      <Stamp text="ROMANS 6:23" t={t} at={T.paul} />
      <Label x={540} y={372} text="DEATH" size={74} color="#FFFFFF" t={t} at={T.death1} />
    </>} />
);

/* S15 (31.12 → 34.34): "So forgiving us means someone has to take death." — evening; the three crosses stand empty */
export const S15: React.FC<ShotProps> = ({t}) => (
  <GolView t={t} preset={EVENING} seed="f15" under={() => <EveningFill />} grade="grief" thief={null} christ={null} other={null} roll={[0, 0, 0, 0, 0]}
    sun={{x: 300, y: 640, o: 0.9}}
    keys={[{t: W(31.12), pos: [1.2, golgothaH(1.2, 10.8) + 0.95, 10.8], target: [0, 1.8, 0], fov: 55}, // v9: a steady dolly toward the centre cross the whole time (v8 sat nearly still for 3 s at the predicted drop-off point)
      {t: T.death2 - 0.17, pos: [0.8, golgothaH(0.8, 8.0) + 0.8, 8.0], target: [0, 2.0, 0], fov: 49},
      // v3 (slower voice made this shot 3.7 s): hard reframe on "death." — LOW, close, looking up at the empty centre cross
      {t: T.death2 - 0.16, pos: [0.7, golgothaH(0.7, 5.6) + 0.55, 5.6], target: [0, 2.3, 0], fov: 44}, {t: T.jesus2, pos: [0.62, golgothaH(0.62, 5.2) + 0.55, 5.2], target: [0, 2.35, 0], fov: 43}]}
    punch={punchAt(t, T.take, 0.06)} />
);

/* S16 (34.34 → 37.66): "Jesus said he came to give his life as a ransom for many," — He walks the road toward the city */
export const S16: React.FC<ShotProps> = ({t}) => {
  const k = (t - W(34.34)) / (W(37.74) - W(34.34));
  const x = lerp(-3.2, -0.7, k), z = 4.3;
  // v9: the camera tracks WITH Him (target a little ahead of Him, in His walking direction) so He stays in frame — v8's
  // camera outran Him and the end of the shot cut Him in half at the left edge
  const keys: Cam3Key[] = [{t: W(34.34), pos: [-3.1, golgothaH(-3.1, 10.4) + 0.8, 10.4], target: [-2.95, 1.4, 3.8], fov: 40},
    {t: W(37.7), pos: [-0.75, golgothaH(-0.75, 10.2) + 0.75, 10.2], target: [-0.6, 1.45, 3.8], fov: 38}];
  return (
    <GolView t={t} preset={EVENING} seed="f16" under={() => <EveningFill />} grade="covenant" thief={null} christ={null} other={null} roll={[0, 0, 0, 0, 0]}
      sun={{x: 860, y: 620, o: 0.7}} keys={keys}
      extra={(cl) => [{id: 'christ', pos: [x, golgothaH(x, z), z], render: (p) => (
        <CharacterRig look={CHRIST} holy x={p.x} y={p.y} scale={p.scale} t={t} seed={61} walking walkSpeed={0.75} flip={false}
          acting={[[-1, 'conviction', 0.7]]} turn={0.35} turnMode="threeQuarter" aim={[0.5, 0]} light={cl} formLight bounce="#C8A888" />
      )}]}
      overlay={() => <Stamp text="MARK 10:45" t={t} at={T.give} />} />
  );
};

/* S17 (37.66 → 41.7): "but Hebrews says he went into death to break its power over us." — light inside the tomb grows;
   on "break" the stone rolls back hard (shake + a 3-frame gold flash) and the light pours out */
export const S17: React.FC<ShotProps> = ({t}) => {
  // v7 (owner 2026-12-12: the empty bench + grave cloths "hard to understand … what it represents"): on "power" a HARD CUT
  // (hidden behind the stone's light flash) to the picture everyone knows — the risen Christ standing in front of the open, lit tomb
  if (t >= T.power - 0.1) return <S17Risen t={t} />;
  const glow = 0.15 + 0.5 * ramp(t, T.into, 1.4) + 0.45 * ramp(t, T.break, 0.25);
  const roll = easeOut((t - T.break) / 0.45);
  const flash = clamp(1 - (t - T.break) * 16) * (t >= T.break ? 1 : 0);   // a 2-frame light flash (never a dissolve)
  return (
    <GolView t={t} preset={DAWN} seed="f17" grade="revelation" thief={null} christ={null} other={null}
      roll={[roll, 0, 0, 0, 0]} glow={[glow, 0, 0, 0, 0]}
      keys={[{t: W(37.66), pos: [T0.x + 2.2, TF + 1.5, TOMB_Z + 6.4], target: [T0.x - 0.2, TF + 0.95, DOOR_Z], fov: 42},
        {t: T.into - 0.17, pos: [T0.x + 1.95, TF + 1.45, TOMB_Z + 5.9], target: [T0.x - 0.2, TF + 0.95, DOOR_Z], fov: 42},
        // hard reframe on "into death": lower and closer, the sealed doorway big in frame
        {t: T.into - 0.16, pos: [T0.x + 1.1, TF + 0.85, TOMB_Z + 4.3], target: [T0.x - 0.3, TF + 0.85, DOOR_Z], fov: 40},
        {t: W(41.8), pos: [T0.x + 0.9, TF + 0.8, TOMB_Z + 3.8], target: [T0.x - 0.3, TF + 0.85, DOOR_Z], fov: 39}]}
      shake={shakeAt(t, T.break, 6)} punch={punchAt(t, T.break, 0.08)}
      overlay={(cam) => {
        const d = project(cam, DOOR);
        const pxm = Math.abs(project(cam, [DOOR[0], DOOR[1] + 1, DOOR[2]]).y - d.y);
        const out = ramp(t, T.break, 0.15);                  // the light bursts out (fast: not a dissolve)
        return <>
        {/* the opening has DEPTH: dark sides + lintel shadow (multiply) and a warm glow deep inside, brightest low in the middle */}
        {(() => {
          const fy = TF, a2 = project(cam, [T0.x - 0.4, fy + 1.18, DOOR_Z]), b2 = project(cam, [T0.x + 0.4, fy + 0.1, DOOR_Z]);
          const x0 = Math.min(a2.x, b2.x), w = Math.abs(b2.x - a2.x), y0 = a2.y, h = b2.y - a2.y;
          const k = clamp(glow), open = roll * roll;               // only once the stone has rolled clear (never over the stone)
          if (open < 0.02) return null;
          return <g opacity={open}>
            <defs>
              <radialGradient id="tdIn" cx="0.5" cy="0.62" r="0.62"><stop offset="0" stopColor="#FFF0C8" stopOpacity={0.75 * k} /><stop offset="0.55" stopColor="#F2C880" stopOpacity={0.35 * k} /><stop offset="1" stopColor="#F2C880" stopOpacity={0} /></radialGradient>
              <linearGradient id="tdSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2A1E14" stopOpacity={0.7} /><stop offset="0.25" stopColor="#2A1E14" stopOpacity={0} /><stop offset="0.75" stopColor="#2A1E14" stopOpacity={0} /><stop offset="1" stopColor="#2A1E14" stopOpacity={0.6} /></linearGradient>
              <linearGradient id="tdTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A1E14" stopOpacity={0.75} /><stop offset="0.3" stopColor="#2A1E14" stopOpacity={0} /></linearGradient>
            </defs>
            <rect x={x0} y={y0} width={w} height={h} fill="url(#tdSide)" style={{mixBlendMode: 'multiply'}} />
            <rect x={x0} y={y0} width={w} height={h} fill="url(#tdTop)" style={{mixBlendMode: 'multiply'}} />
            <rect x={x0} y={y0} width={w} height={h} fill="url(#tdIn)" style={{mixBlendMode: 'screen'}} />
          </g>;
        })()}
        {/* light pouring out of the doorway: a broad soft bloom + rays fanning out (never a disc at anyone's head) */}
        <g style={{mixBlendMode: 'screen'}}>
          <ellipse cx={d.x} cy={d.y} rx={pxm * (0.45 + 0.35 * out)} ry={pxm * (0.55 + 0.3 * out)} fill="#FFE7B0" opacity={0.22 * glow + 0.2 * out} style={{filter: `blur(${pxm * 0.25}px)`}} />
          {[-62, -38, -16, 8, 30, 54].map((a, i) => (
            <path key={i} d={`M ${d.x} ${d.y} L ${d.x + Math.sin(((a - 5) * Math.PI) / 180) * pxm * 6} ${d.y + Math.cos(((a - 5) * Math.PI) / 180) * pxm * 6 * -0.2 + pxm * 2.2} L ${d.x + Math.sin(((a + 5) * Math.PI) / 180) * pxm * 6} ${d.y + Math.cos(((a + 5) * Math.PI) / 180) * pxm * 6 * -0.2 + pxm * 2.2} Z`}
              fill="#FFE3A0" opacity={0.12 * out} style={{filter: 'blur(10px)'}} />
          ))}
        </g>
        <rect width={1080} height={1920} fill="#FFE6A8" opacity={0.55 * flash} />
        <Stamp text="HEBREWS 2:14–15" t={t} at={T.hebrews} />
      </>;
      }} />
  );
};

/* S17Risen (from "power" → "God did"): "…to break its power over us." — v7: LOW and frontal (angle by meaning: triumph); the
   risen Christ (white chiton, gold himation) stands in front of the rolled-back stone and the lit doorway, the light BEHIND Him
   (a broad bloom behind the whole figure, never a disc at the head); He looks at us, and on "over us" one hand rises palm-up
   toward the lens (He receives the viewer — the "us"); the other hangs relaxed. No ghost fade: He is simply there after the cut. */
const CHRIST_RISEN_F: Look = {...CHRIST, robe: '#F7F2E4', robeShade: '#E2D8C0', sleeveColor: '#F7F2E4', himation: '#EADBA8'} as Look;
const risenHands = (t: number): {l: [number, number]; r: [number, number]} => {
  const u = clamp((t - (T.over - 0.18)) / 0.6), k = u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 2.2) : 1;
  const ex = Math.min(1.06, k);
  return {l: [-102, -220], r: [lerp(104, 150, ex), lerp(-218, -282, ex)]};
};
export const S17Risen: React.FC<{t: number}> = ({t}) => {
  const fy = TF, cz = TOMB_Z + 1.25, cx = T0.x + 0.72;   // beside the doorway (never blocking it); the stone rolled to the other side
  const keys: Cam3Key[] = [{t: T.power - 0.1, pos: [T0.x + 0.55, fy + 0.7, TOMB_Z + 7.4], target: [T0.x + 0.3, fy + 1.0, TOMB_Z + 0.6], fov: 40},
    {t: T.god2 + 0.1, pos: [T0.x + 0.55, fy + 0.68, TOMB_Z + 6.8], target: [T0.x + 0.32, fy + 1.02, TOMB_Z + 0.6], fov: 39}];
  return (
    <GolView t={t} preset={DAWN} seed="f17r" grade="revelation" thief={null} christ={null} other={null}
      roll={[1, 0, 0, 0, 0]} glow={[1, 0, 0, 0, 0]} keys={keys}
      extra={(_cl) => [
        // the open doorway glows from inside (drawn in the character layer at the door's depth, so it sits BEHIND Him);
        // sizes from the projection scale (400 rig units = 1 m): door 0.8 m wide, sill 0.1 m → lintel 1.18 m
        {id: 'doorglow', pos: [T0.x, fy, DOOR_Z + 0.02], noShadow: true, render: (p) => {
          const m = 400 * p.scale, x0 = p.x - 0.4 * m, y0 = p.y - 1.18 * m, w = 0.8 * m, h = 1.08 * m;
          return <g style={{mixBlendMode: 'screen'}}>
            <defs><radialGradient id="f17door" cx="0.5" cy="0.7" r="0.75"><stop offset="0" stopColor="#FFF6DA" stopOpacity={0.95} /><stop offset="0.5" stopColor="#FFD890" stopOpacity={0.6} /><stop offset="1" stopColor="#E8B060" stopOpacity={0.25} /></radialGradient></defs>
            <rect x={x0} y={y0} width={w} height={h} fill="url(#f17door)" />
            <ellipse cx={p.x} cy={p.y - 0.55 * m} rx={0.9 * m} ry={0.95 * m} fill="#FFE3A8" opacity={0.28} style={{filter: `blur(${0.3 * m}px)`}} />
            <ellipse cx={p.x + 0.2 * m} cy={p.y + 0.15 * m} rx={1.3 * m} ry={0.22 * m} fill="#FFDFA0" opacity={0.3} style={{filter: `blur(${0.12 * m}px)`}} />
          </g>;
        }},
        {id: 'risen', pos: [cx, golgothaH(cx, cz), cz], render: (p) => (
        <g>
          <g style={{mixBlendMode: 'screen'}}>
            <defs><radialGradient id="f17bloom"><stop offset="0" stopColor="#FFF4D0" stopOpacity={0.8} /><stop offset="0.5" stopColor="#FFD98A" stopOpacity={0.34} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} /></radialGradient></defs>
            <ellipse cx={p.x} cy={p.y - 380 * p.scale} rx={560 * p.scale} ry={760 * p.scale} fill="url(#f17bloom)" />
          </g>
          <CharacterRig look={CHRIST_RISEN_F} holy x={p.x} y={p.y} scale={p.scale} t={t} seed={61} acting={[[-1, 'calm']]}
            pose="idle" hands={risenHands(t)} handShape={{l: 'relaxed', r: t > T.over - 0.16 ? 'palmUp' : 'relaxed'}} elbowsAtSides
            aim={[0.05, 0.05]} light={{color: '#FFE2A8', angle: 200, strength: 0.9}} formLight bounce="#E8D0A8" />
        </g>
      )}]}
      overlay={() => <>
        <Label x={540} y={440} text="DEATH: BROKEN" size={66} color="#FFE08A" t={t} at={T.power - 0.05} />
        <Stamp text="HEBREWS 2:14–15" t={t} at={T.power - 0.1} />
      </>} />
  );
};

/* S18 (41.7 → end): "God did just forgive. The cross is what it costs to forgive." — backlit evening; the empty cross with the
   debt tablet nailed to it (Colossians 2:14) — v5: it still reads DEBT, and on "forgive." one red stroke CANCELS it; the camera tilts up from the tablet to the crossbeam against the sky */
const CF = feetY('christ');
const TAB: V3 = [CROSS.christX + 0.0, CF + 0.62, CROSS.z - 0.14 + 0.085];
export const S18Picture: React.FC<{t: number}> = ({t}) => {
  const CUT = T.cross - 0.16;                                   // hard cut on "The cross…"
  const tilt = t >= CUT ? 1 : 0;
  const keys: Cam3Key[] = [
    {t: W(41.7), pos: [1.25, CF + 0.55, 2.1], target: [TAB[0], TAB[1] + 0.05, TAB[2]], fov: 34},
    {t: CUT - 0.001, pos: [1.1, CF + 0.55, 1.85], target: [TAB[0], TAB[1] + 0.05, TAB[2]], fov: 33},
    // the low wide: the whole cross against the evening sky, the tablet nailed low on the upright; push in on "costs"
    {t: CUT, pos: [2.0, CF + 0.2, 3.8], target: [0, CF + 1.35, -0.1], fov: 40},
    {t: W(45.9), pos: [1.7, CF + 0.25, 3.2], target: [0, CF + 1.3, -0.1], fov: 39},
  ];
  return (
    <GolView t={t} preset={EVENING} seed="f18" under={() => <EveningFill />} grade="revelation" thief={null} christ={null} other={null} roll={[0, 0, 0, 0, 0]}
      sun={{x: 420, y: lerp(560, 760, tilt), o: 1}} keys={keys} punch={punchAt(t, T.costs, 0.07)}
      overlay={(cam) => {
        // the tablet on the upright, nailed through its top frame: project its four corners so it sits ON the wood in perspective
        const c = (dx: number, dy: number) => project(cam, [TAB[0] + dx, TAB[1] + dy, TAB[2]]);
        const a = c(-0.18, 0.13), b = c(0.18, 0.13), d = c(-0.18, -0.13), e = c(0.18, -0.13);
        const w = Math.hypot(b.x - a.x, b.y - a.y), h = Math.hypot(d.x - a.x, d.y - a.y);
        const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
        const cx = (a.x + e.x) / 2, cy = (a.y + e.y) / 2;
        const nail = c(0, 0.095);
        return <>
          <g transform={`translate(${cx} ${cy}) rotate(${ang})`}>
            <WaxTablet w={w} h={h} id="t18" dim={0.08} text={['DEBT', 'OURS']} strike={easeOut((t - T.forgive2 + 0.05) / 0.3)} />
          </g>
          {/* the nail: a square iron head with a soft shadow */}
          <rect x={nail.x - w * 0.035} y={nail.y - w * 0.035} width={w * 0.07} height={w * 0.07} fill="#2A2624" stroke={INK} strokeWidth={Math.max(2, w * 0.008)} transform={`rotate(${ang + 8} ${nail.x} ${nail.y})`} />
          <Stamp text="COLOSSIANS 2:14" t={t} at={T.cross} />
        </>;
      }} />
  );
};
export const S18: React.FC<ShotProps> = ({t}) => <S18Picture t={t} />;
