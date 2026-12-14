/* "The unforgivable sin" — the shots. Stylized toon 3D sets with 2D CharacterRig people (SceneWrapper look).
   Story (Matthew 12:22–32 · Mark 3:20–30): in a Galilean courtyard house Jesus heals a blind, mute, demon-possessed man; scribes
   from Jerusalem say He does it by Satan's power; Jesus warns them. Then Peter (Mark 14:71 → John 21:15–17) and Paul
   (Acts 9:1 → 1 Timothy 1:13) are forgiven; the men He warned stay certain. Today's worried believer sits in a church pew.
   Christ is `holy` (reverence guard); no halos; divine light = a broad soft light behind the whole figure.
   Mouths: only a QUOTED speaker's mouth moves, only during his quote (scribeLip / jesusLip); the healed man forms his first
   word on "He speaks." Word times: unforgivableTimes.ts. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {CharacterRig} from '../engine/CharacterRig';
import {SceneWrapper, GradeName} from '../engine/SceneWrapper';
import {FocusVignette} from '../engine/ViewerFocus';
import {Cam3Key, Char3, Stylized3DEnvironment, V3, camAt, makeCamera, overShoulder, project} from '../engine/Stylized3DEnvironment';
import {PaintedPreset, PaintedSky, PaintedWorld, paintedCharLight, paintedRig, PAINTED_PRESETS} from '../engine/PaintedLight';
import {Look, withCleanBeard} from '../characters/Person';
import {CHRIST as CHRIST_BASE} from '../characters/cast';
import {crowdLook} from '../moral/MoralProps';
import {PETER_GOSPEL, SCRIBE, PHARISEE, FISHERMAN, GALILEAN_WOMAN} from '../lore/loreCast';
import {PAUL_L} from '../prayer/PrayerScenes';
import {ScrollHeld} from '../canon/CanonProps';
import {ReedPenHeld, LampGlow} from '../props/Period1st';
import {DAY, DAWN_J, MOON, Label, Over, Stamp, clamp, fr, lerp, punchAt, ramp, smooth, INK} from '../joseph/JosephScenes';
import {NazarethYard} from '../joseph/JosephSets';
import {PaulDesk, PaulRoomSet, LAMP_POS} from '../moment/MomentSets';
import {DEBTOR, SERVANT} from '../forgive/ForgiveScenes';
import {CHURCH, CharcoalFire, Pew, TodayChurch} from './UnforgivableSets';
import {ShotProps, T, jesusLip, scribeLip} from './unforgivableTimes';

/* ---------------- cast ---------------- */
export const CHRIST: Look = withCleanBeard(CHRIST_BASE);
/** the healed man (Matthew 12:22): a poor Galilean — undyed, worn tunic, unkempt dark hair, a rough short beard */
export const MAN: Look = withCleanBeard({skin: '#C48C5E', skinShade: '#A47048', robe: '#9C8A6A', robeShade: '#7E6C4E', sleeves: 'normal', sleeveColor: '#9C8A6A',
  belt: '#5A4030', hair: '#2A1E16', hairStyle: 'bob', beard: 'short', beardColor: '#2A1E16', feet: '#5A3E26',
  face: {eyeGap: 45, eyeScale: 1.0, eyeShape: 'round', nose: 'long', stache: 'thin', brow: 1.0, blush: 0, long: 1.02, hollowSoft: true}} as Look);
/** the lead scribe "from Jerusalem" (Mark 3:22) and his companion — serious, learned men, never villain faces */
export const SCRIBE_L: Look = withCleanBeard({...SCRIBE, beard: 'long', face: {...SCRIBE.face, hollowSoft: true, hollow: false}} as Look);
export const SCRIBE_2: Look = withCleanBeard(PHARISEE);
export const PETER: Look = withCleanBeard(PETER_GOSPEL);
/** Saul before Damascus (Acts 9:1–2): the same man as the Paul who writes, younger, dark hair and beard, a Pharisee's mantle */
export const SAUL: Look = withCleanBeard({...PAUL_L, hair: '#241A12', beardColor: '#241A12', beard: 'short', himation: '#E8E0CC', tassels: '#F4F0E6'} as Look);
export const PAUL: Look = withCleanBeard(PAUL_L as Look);
const HELPER_A: Look = withCleanBeard(FISHERMAN), HELPER_B: Look = withCleanBeard(SERVANT);
/** today's believer: modern clothes (present-day scene only) */
export const BELIEVER: Look = crowdLook(2);

/* ---------------- positions (the Nazareth-style courtyard house, used as the house of Mark 3:20) ---------------- */
const JP: V3 = [-0.25, 0, -1.9], JH: V3 = [JP[0], 1.5, JP[2]];
const MP: V3 = [1.05, 0, -1.3], MH: V3 = [MP[0], 1.5, MP[2]];
const MAN_FROM: V3 = [3.3, 0, -0.25];
const SC1: V3 = [3.05, 0, 0.3], SC1H: V3 = [SC1[0], 1.5, SC1[2]];
const SC2: V3 = [2.6, 0, -0.45];
const CROWD: {id: string; look: Look; pos: V3; seed: number}[] = [
  {id: 'c1', look: withCleanBeard(DEBTOR), pos: [-2.3, 0, -2.6], seed: 21},
  {id: 'c2', look: GALILEAN_WOMAN, pos: [-1.65, 0, -3.0], seed: 22},
  {id: 'c3', look: withCleanBeard({...FISHERMAN, robe: '#8E7A5A', robeShade: '#6E5C40'} as Look), pos: [-3.0, 0, -1.3], seed: 23},
  {id: 'c4', look: {...GALILEAN_WOMAN, robe: '#5A6A7A', robeShade: '#44525E'} as Look, pos: [0.65, 0, -2.95], seed: 24},
];

/* ---------------- people ---------------- */
type RigP = React.ComponentProps<typeof CharacterRig>;
type Who = {
  id: string; look: Look; pos: V3; seed: number; holy?: boolean; flip?: boolean;
  acting?: RigP['acting']; pose?: RigP['pose']; hands?: RigP['hands']; handShape?: RigP['handShape']; hold?: RigP['hold'];
  turn?: number; aim?: [number, number]; pitch?: number; tilt?: number; eyesClosed?: number; viseme?: string;
  walking?: boolean; walkSpeed?: number; back?: boolean; threeQ?: boolean; glow?: number;
  /** clip everything below this many metres above the feet (seated people lowered behind a pew) */
  clipUp?: number; noShadow?: boolean; layer?: 'all' | 'body' | 'arms';
};
const toChar = (w: Who, t: number, cl: {color: string; angle: number; strength: number}, bounce: string): Char3 => ({
  id: w.id, pos: w.pos, noShadow: w.noShadow, render: (p) => (
    <g>
      {w.clipUp ? <defs><clipPath id={`uc-${w.id}`}><rect x={-4000} y={-6000} width={9000} height={6000 + p.y - w.clipUp * 400 * p.scale} /></clipPath></defs> : null}
      <g clipPath={w.clipUp ? `url(#uc-${w.id})` : undefined}>
        {w.glow ? <g style={{mixBlendMode: 'screen'}}>
          <defs><radialGradient id={`ug-${w.id}`}><stop offset="0" stopColor="#FFF4D0" stopOpacity={0.75} /><stop offset="0.5" stopColor="#FFD98A" stopOpacity={0.3} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={p.x} cy={p.y - 380 * p.scale} rx={520 * p.scale} ry={720 * p.scale} fill={`url(#ug-${w.id})`} opacity={w.glow} />
        </g> : null}
        <CharacterRig look={w.look} holy={w.holy} x={p.x} y={p.y} scale={p.scale} t={t} seed={w.seed} flip={w.flip} shadow={false}
          acting={w.acting ?? [[-1, 'neutral']]} pose={w.pose} hands={w.hands} handShape={w.handShape} hold={w.hold} elbowsAtSides={!!w.hands}
          turn={w.turn} aim={w.aim} pitch={w.pitch} tilt={w.tilt} eyesClosed={w.eyesClosed} viseme={w.viseme ?? 'X'}
          walking={w.walking} walkSpeed={w.walkSpeed} back={w.back} turnMode={w.threeQ === false ? undefined : 'threeQuarter'}
          feetHidden={!!w.clipUp || w.layer === 'body'} layer={w.layer} light={cl} formLight bounce={bounce} />
      </g>
    </g>
  )});

const Wrap: React.FC<{t: number; seed: string; grade?: GradeName; light: {color: string; angle: number; strength: number}; particles?: 'dust' | 'embers' | null; children: React.ReactNode}> = ({t, seed, grade = 'neutral', light, particles = 'dust', children}) => (
  <SceneWrapper t={t} seed={seed} light={light} grade={grade} particles={particles} vignette={0.2} grain={0.035}>
    {children}
    <FocusVignette strength={0.35} cy={0.42} />
  </SceneWrapper>
);

type ViewOpts = {
  t: number; keys: Cam3Key[]; preset: PaintedPreset; seed: string; grade?: GradeName; people: Who[];
  /** the 3D set (default: the courtyard house) */
  set?: React.ReactNode; fg3d?: React.ReactNode; sky?: boolean; bg?: string; bounce?: string;
  overlay?: (cam: THREE.PerspectiveCamera) => React.ReactNode; under?: (cam: THREE.PerspectiveCamera) => React.ReactNode;
  punch?: number; particles?: 'dust' | 'embers' | null;
};
/** one view: sky (or a flat backdrop) → 3D set with people → foreground pieces → overlay */
export const View: React.FC<ViewOpts> = (o) => {
  const {t} = o;
  const cam3 = camAt(t, o.keys);
  const cam = makeCamera(cam3);
  const PL = paintedRig(o.preset);
  const cl = paintedCharLight(o.preset, cam3);
  const chars = o.people.map((w) => toChar(w, t, cl, o.bounce ?? '#A88E6C'));
  return (
    <Wrap t={t} seed={o.seed} grade={o.grade} light={cl} particles={o.particles === undefined ? 'dust' : o.particles}>
      <AbsoluteFill style={{transform: `scale(${o.punch ?? 1})`, transformOrigin: '50% 45%'}}>
        <Over>
          {o.sky === false ? <rect width={1080} height={1920} fill={o.bg ?? '#2A2018'} /> : <PaintedSky preset={o.preset} t={t} horizon={900} />}
          {o.under && o.under(cam)}
        </Over>
        <Stylized3DEnvironment t={t} camera={cam3} transparent light={PL.light}
          set={<PaintedWorld preset={o.preset} t={t}>{o.set ?? <NazarethYard t={t} bench={false} seamless post={false} gate={0.85} />}</PaintedWorld>} characters={chars}
          foreground={o.fg3d ? <PaintedWorld preset={o.preset} t={t}>{o.fg3d}</PaintedWorld> : undefined} />
        {o.overlay && <Over>{o.overlay(cam)}</Over>}
      </AbsoluteFill>
    </Wrap>
  );
};

/* ---------------- shared people builders ---------------- */
const REST = {l: [-104, -218] as [number, number], r: [104, -218] as [number, number]};
const jesus = (extra: Partial<Who> = {}): Who => ({id: 'christ', look: CHRIST, holy: true, seed: 61, pos: JP, acting: [[-1, 'calm']], turn: 0.45, aim: [0.55, 0.02], ...extra});
const crowd = (look: [number, number] = [0.5, 0], acting: RigP['acting'] = [[-1, 'curious', 0.6]]): Who[] =>
  CROWD.map((c) => ({...c, acting, turn: c.pos[0] < 0 ? 0.45 : -0.35, aim: c.pos[0] < 0 ? look : [-look[0], look[1]]}));
const scribes = (t: number, extra1: Partial<Who> = {}, extra2: Partial<Who> = {}): Who[] => [
  {id: 'sc2', look: SCRIBE_2, pos: SC2, seed: 42, flip: true, acting: [[-1, 'skepticism', 0.7]], turn: -0.4, aim: [-0.6, 0.02], ...extra2},
  {id: 'sc1', look: SCRIBE_L, pos: SC1, seed: 41, flip: true, acting: [[-1, 'skepticism', 0.8]], turn: -0.45, aim: [-0.6, 0.02], ...extra1},
];
const healedMan = (extra: Partial<Who> = {}): Who => ({id: 'man', look: MAN, pos: MP, seed: 31, flip: true, turn: -0.4, aim: [-0.6, 0.05], ...extra});

/* a raised index finger: "ONE sin" (reachable: elbow down at the side, hand at chest height) */
const ONE_UP = (k: number) => ({l: REST.l, r: [lerp(104, 128, k), lerp(-218, -405, k)] as [number, number]});

/* ================= S1 HOOK (0 → 2.17): CU — Jesus, in the crowded house, turns from the accusers to YOU ================= */
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  const turnK = smooth(t / 0.3);                           // already turning on frame 0; eyes on you by frame ~6
  const up = smooth((t - 0.86) / 0.3);                     // the 1-second change: one finger rises on "one"
  return (
    <View t={t} preset={DAY} seed="u1" grade="covenant"
      keys={[fr(0, JH, 2.35, 690, 24, -5, 32), fr(2.3, JH, 2.1, 680, 20, -5, 32)]}
      punch={1 + 0.06 * ramp(t, 0.86, 0.25)}
      people={[...crowd([0.45, 0.05]), ...scribes(t),
        jesus({acting: [[-1, 'conviction', 0.55]], turn: lerp(0.5, 0.14, turnK), aim: [lerp(0.7, 0.02, turnK), 0.02], pitch: 0.02,
          hands: ONE_UP(up), handShape: {l: 'relaxed', r: up > 0.3 ? 'point' : 'relaxed'}})]} />
  );
};
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* S2 (2.17 → 3.6): the hook's subject stays (test variable) — LOW, wider: Jesus facing the scribes at the gate, the crowd
   between; "…will never forgive." */
export const S2: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u2" grade="covenant"
    keys={[fr(2.17, JH, 3.3, 720, 14, -7, 36), fr(3.7, JH, 3.0, 715, 11, -7, 36)]}
    punch={punchAt(t, T.never, 0.05)}
    people={[...crowd([0.6, 0.02]), ...scribes(t),
      jesus({acting: [[-1, 'conviction', 0.6]], turn: 0.5, aim: [0.65, 0.02], pose: 'explain', handShape: {l: 'relaxed', r: 'palmUp'}})]} />
);

/* ================= TODAY: the worried believer alone in a pew ================= */
const CH_P: PaintedPreset = {...PAINTED_PRESETS.temple, keyDir: [-0.75, 0.5, 0.25], keyI: 3.0, fog: ['#B8A890', '#C8B8A0', '#D8CCB4'], fogNear: 6, fogFar: 26};
const BP: V3 = [0.25, -0.12, 0], BH: V3 = [BP[0], BP[1] + 1.5, BP[2]];
const believer = (extra: Partial<Who> = {}): Who => ({id: 'bel', look: BELIEVER, pos: BP, seed: 51, clipUp: 0.55, noShadow: true,
  acting: [[-1, 'humility', 0.9]], pitch: 0.38, turn: -0.12, aim: [0, 0.8], ...extra});
const church = (fg = true) => ({set: <TodayChurch skipRows={[1, 2]} />, fg3d: fg ? <group><Pew z={CHURCH.rowGap} /><Pew z={2 * CHURCH.rowGap} /></group> : undefined,
  sky: false, bg: '#3A3228', bounce: '#B89C78'});

/* S3 (3.6 → 6.62): "Many Christians quietly fear they've done it." — an empty church, one person, head down */
export const S3: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={CH_P} seed="u3" grade="grief" particles="dust" {...church()}
    keys={[{t: 3.6, pos: [1.0, 2.05, 4.2], target: [0.25, 0.95, -0.3], fov: 36}, {t: 6.7, pos: [0.8, 1.95, 3.5], target: [0.25, 0.98, -0.3], fov: 35}]}
    people={[believer({acting: [[-1, 'humility', 0.9], [T.fear - 0.1, 'grief', 0.45]]})]}
    overlay={() => <Stamp text="TODAY" t={t} at={T.many} />} />
);

/* S4 (6.62 → 10.3): "One curse? One lie? One dark thought in church?" — three framings, one per question */
export const S4: React.FC<ShotProps> = ({t}) => {
  const a = t < 7.62, b = !a && t < 8.55;
  const keys: Cam3Key[] = a ? [fr(6.62, BH, 1.7, 700, -28, 12, 30), fr(7.62, BH, 1.55, 700, -26, 12, 30)]
    : b ? [{t: 7.62, pos: [1.6, 2.35, 1.7], target: [0.2, 0.95, -0.1], fov: 38}, {t: 8.55, pos: [1.45, 2.3, 1.5], target: [0.2, 0.95, -0.1], fov: 37}]
    : [{t: 8.55, pos: [-2.2, 4.4, 4.6], target: [0.4, 0.6, -1.0], fov: 46}, {t: 10.4, pos: [-2.0, 4.6, 4.9], target: [0.4, 0.6, -1.0], fov: 46}];
  return (
    <View t={t} preset={CH_P} seed="u4" grade="grief" {...church(true)} keys={keys}
      punch={a ? punchAt(t, T.curse, 0.06) : b ? punchAt(t, T.lie, 0.06) : 1}
      people={[believer({acting: a ? [[-1, 'grief', 0.5]] : b ? [[-1, 'humility', 1]] : [[-1, 'grief', 0.6]],
        eyesClosed: a ? 0 : b ? 0.2 : ramp(t, T.dark, 0.2), pitch: a ? 0.25 : 0.42})]}
      overlay={() => <>
        {a && <Label x={540} y={330} text="ONE CURSE?" size={70} color="#FFE08A" t={t} at={T.curse} />}
        {b && <Label x={540} y={330} text="ONE LIE?" size={70} color="#FFE08A" t={t} at={T.lie} />}
        {!a && !b && <Label x={540} y={330} text="ONE DARK THOUGHT?" size={64} color="#FFE08A" t={t} at={T.dark} />}
      </>} />
  );
};

/* ================= the healing (Matthew 12:22) ================= */
const manAt = (t: number): {pos: V3; k: number} => {
  const k = smooth((t - 10.45) / (13.25 - 10.45));
  return {pos: [lerp(MAN_FROM[0], MP[0], k), 0, lerp(MAN_FROM[2], MP[2], k)], k};
};
/* S5 (10.3 → 13.4): "Right before He said it, a man is brought to Him," — WIDE, a little high: two men lead him in through
   the gate toward Jesus; the crowd turns to look */
export const S5: React.FC<ShotProps> = ({t}) => {
  const {pos, k} = manAt(t);
  const walking = k > 0.01 && k < 0.99;
  return (
    <View t={t} preset={DAY} seed="u5" grade="neutral"
      keys={[{t: 10.3, pos: [0.3, 2.3, 5.6], target: [1.35, 0.95, -1.0], fov: 46}, {t: 13.5, pos: [0.2, 2.15, 5.0], target: [1.0, 1.0, -1.15], fov: 45}]}
      people={[...crowd([0.6, 0.02]),
        jesus({turn: 0.5, aim: [0.6, 0.0], acting: [[-1, 'calm'], [12.3, 'concern', 0.5]]}),
        healedMan({pos, walking, walkSpeed: 0.75, eyesClosed: 1, acting: [[-1, 'fear', 0.55]], pitch: 0.1}),
        {id: 'h1', look: HELPER_A, seed: 32, pos: [pos[0] + 0.5, 0, pos[2] + 0.45], flip: true, walking, walkSpeed: 0.75, acting: [[-1, 'concern', 0.6]], turn: -0.4, aim: [-0.6, 0]},
        {id: 'h2', look: HELPER_B, seed: 33, pos: [pos[0] + 0.15, 0, pos[2] - 0.55], flip: true, walking, walkSpeed: 0.75, acting: [[-1, 'concern', 0.6]], turn: -0.4, aim: [-0.6, 0]},
      ]}
      overlay={() => <Stamp text="MATTHEW 12:22" t={t} at={T.right + 0.1} />} />
  );
};

/* S6 (13.4 → 16.2): "demon-possessed, blind, mute." — MCU of the man, eyes shut, tormented; the three words stack */
export const S6: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u6" grade="grief"
    keys={[fr(13.4, MH, 2.5, 700, -32, -3, 32), fr(16.3, MH, 2.25, 700, -30, -3, 32)]}
    people={[healedMan({eyesClosed: 1, acting: [[-1, 'fear', 0.8]], pitch: 0.12, tilt: -4 + Math.sin(t * 5) * 1.5}),
      {id: 'h1', look: HELPER_A, seed: 32, pos: [MP[0] + 0.5, 0, MP[2] + 0.45], flip: true, acting: [[-1, 'concern', 0.6]], turn: -0.4, aim: [-0.6, 0]}]}
    overlay={() => <>
      <Label x={540} y={250} text="DEMON-POSSESSED" size={56} color="#FFFFFF" t={t} at={T.demon} />
      <Label x={540} y={318} text="BLIND" size={56} color="#FFE08A" t={t} at={T.blind} />
      <Label x={540} y={386} text="MUTE" size={56} color="#FFE08A" t={t} at={T.mute} />
    </>} />
);

/* S7 (16.2 → 17.7): "Jesus heals him." — over the man's shoulder to Jesus; one hand rises toward him, palm out */
export const S7: React.FC<ShotProps> = ({t}) => {
  const give = smooth((t - (T.heals - 0.35)) / 0.45);
  return (
    <View t={t} preset={DAY} seed="u7" grade="revelation"
      keys={[{t: 16.2, pos: [-1.55, 1.6, 2.7], target: [0.4, 1.32, -1.6], fov: 46}, {t: 17.8, pos: [-1.3, 1.58, 2.3], target: [0.4, 1.34, -1.6], fov: 45}]}
      people={[jesus({acting: [[-1, 'calm'], [T.heals - 0.2, 'gentle', 0.8]], turn: 0.4, aim: [0.4, 0.02], glow: 0.35 * give,
        hands: {l: REST.l, r: [lerp(104, 168, give), lerp(-218, -300, give)]}, handShape: {l: 'relaxed', r: give > 0.4 ? 'open' : 'relaxed'}}),
        healedMan({eyesClosed: 1, acting: [[-1, 'fear', 0.5]]})]} />
  );
};

/* S8 (17.7 → 19.6): "He sees, he speaks." — CU: his eyes open on "sees", wonder; his first word on "speaks" */
export const S8: React.FC<ShotProps> = ({t}) => {
  const open = smooth((t - (T.sees - 0.08)) / 0.18);
  const speak = t >= T.speaks - 0.02 && t < T.speaks + 0.55;
  const vis = speak ? (['B', 'C', 'D', 'C', 'B'] as const)[Math.floor((t - T.speaks) * 9) % 5] : 'X';
  return (
    <View t={t} preset={DAY} seed="u8" grade="revelation"
      keys={[fr(17.7, MH, 1.9, 680, -34, -2, 30), fr(19.7, MH, 1.75, 680, -32, -2, 30)]}
      punch={punchAt(t, T.sees, 0.05)}
      people={[healedMan({eyesClosed: 1 - open, acting: [[-1, 'fear', 0.4], [T.sees, 'awe', 0.9], [T.speaks + 0.3, 'joy', 0.6]], pitch: lerp(0.12, -0.08, open), viseme: vis})]} />
  );
};

/* ================= the accusation (Mark 3:22) ================= */
/* S9 (19.6 → 22.1): "But religious teachers from Jerusalem say," — LOW: two scribes stand in the gateway, unmoved */
export const S9: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u9" grade="trial"
    keys={[{t: 19.6, pos: [0.9, 0.65, 3.2], target: [3.25, 1.4, -0.1], fov: 42}, {t: 22.2, pos: [1.1, 0.62, 2.8], target: [3.25, 1.45, -0.1], fov: 41}]}
    people={scribes(t, {acting: [[-1, 'skepticism', 0.8]]}, {acting: [[-1, 'stern', 0.5]]})}
    overlay={() => <>
      <Stamp text="MARK 3:22" t={t} at={T.teachers} />
      <Label x={540} y={378} text="SCRIBES FROM JERUSALEM" size={52} color="#FFFFFF" t={t} at={T.jerusalem} />
    </>} />
);

/* S10 (22.1 → 24.4): "He does this by Satan's power." — CU: the lead scribe says it, pointing at Jesus (his mouth moves) */
export const S10: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u10" grade="trial"
    keys={[fr(22.1, SC1H, 2.6, 690, -34, -7, 32), fr(24.5, SC1H, 2.35, 690, -32, -7, 32)]}
    punch={punchAt(t, T.satan, 0.06)}
    people={[{id: 'sc1', look: SCRIBE_L, pos: SC1, seed: 41, flip: true, pose: 'pointing', acting: [[-1, 'skepticism', 0.6], [T.satan - 0.15, 'stern', 0.8]],
      turn: -0.4, aim: [-0.6, 0.02], viseme: scribeLip(t)}]} />
);

/* ================= the warning (Mark 3:28–29) ================= */
/* S11 (24.4 → 29.5): "Then Jesus says it: 'Every sin, every blasphemy can be forgiven,'" — over the lead scribe's shoulder,
   Jesus facing them; His mouth moves on His words */
export const S11: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u11" grade="covenant"
    keys={[{t: 24.4, pos: [3.9, 2.4, 2.6], target: [-0.25, 1.3, -1.9], fov: 30}, {t: 29.6, pos: [3.5, 2.3, 2.2], target: [-0.25, 1.33, -1.9], fov: 28}]}
    people={[...crowd([0.6, 0.02]),
      jesus({acting: [[-1, 'conviction', 0.6]], turn: 0.42, aim: [0.55, 0.02], pose: 'explain', handShape: {l: 'relaxed', r: 'palmUp'}, viseme: jesusLip(t)}),
    ]}
    overlay={() => <>
      <Stamp text="MARK 3:28" t={t} at={T.every1} />
      <Label x={540} y={378} text="CAN BE FORGIVEN" size={60} color="#FFE08A" t={t} at={T.forgiven1} />
    </>} />
);

/* S12 (29.5 → 32.2): "even words against Jesus Himself," — MCU of Jesus from a new angle (low, the other side) */
export const S12: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u12" grade="covenant"
    keys={[fr(29.5, JH, 2.3, 690, 38, -9, 32), fr(32.3, JH, 2.1, 690, 34, -9, 32)]}
    people={[...crowd([0.6, 0.02]), jesus({acting: [[-1, 'conviction', 0.55], [T.himself, 'calm', 0.8]], turn: 0.38, aim: [0.5, 0.02], viseme: jesusLip(t)})]}
    overlay={() => <>
      <Stamp text="MATTHEW 12:32" t={t} at={T.even} />
      <Label x={540} y={378} text="WORDS AGAINST JESUS" size={54} color="#FFFFFF" t={t} at={T.against} />
      <Label x={540} y={452} text="✓ FORGIVABLE" size={60} color="#9FE08A" t={t} at={T.himself} />
    </>} />
);

/* S13 (32.2 → 33.58): "…but not this one." — hard cut to Jesus' eyes, a slow push */
export const S13: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u13" grade="trial"
    keys={[fr(32.2, JH, 1.15, 690, 16, -2, 30), fr(33.7, JH, 1.0, 690, 14, -2, 30)]}
    people={[jesus({acting: [[-1, 'conviction', 0.9]], turn: 0.18, aim: [0.15, 0.02], viseme: jesusLip(t)})]} />
);

/* S14 (33.58 → 38.1): "Mark tells you why. They were saying, 'He has an unclean spirit.'" — the verse card (Mark 3:30, ESV),
   the quote lighting up word by word as it is spoken */
const MARK330 = ['because', 'they', 'were', 'saying,', '“He', 'has', 'an', 'unclean', 'spirit.”'];
export const S14: React.FC<ShotProps> = ({t}) => {
  const lit = [0, 0, 0, T.saying, T.quote2, T.quote2 + 0.24, T.quote2 + 0.42, T.unclean, T.spirit1];
  const zoom = 1 + 0.05 * clamp((t - 33.58) / 4.5);
  const cardIn = smooth((t - 33.58) / 0.25);
  // a visible framing change half-way (the 4.6 s card needs one): push in on the quote as it is spoken
  const punch = smooth((t - (T.quote2 - 0.12)) / 0.3);
  const rowY = [-80, 50, 180];
  const row = (idxs: number[], size: number, quote: boolean) => (
    <text x={0} y={rowY[quote ? (idxs[0] === 4 ? 1 : 2) : 0]} textAnchor="middle" fontFamily="'EB Garamond', 'Times New Roman', serif"
      fontStyle="italic" fontWeight={quote ? 700 : 500} fontSize={size}>
      {idxs.map((i, k) => {
        const on = quote && t >= lit[i];
        return <tspan key={i} fill={on ? '#9E2B22' : '#3A2C1E'}>{(k ? ' ' : '') + MARK330[i]}</tspan>;
      })}
    </text>
  );
  return (
    <SceneWrapper t={t} seed="u14" light={{color: '#FFD9A0', angle: 125, strength: 0.6}} grade="covenant" particles="dust" vignette={0.25} grain={0.035}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #4A3A28 0%, #1E160E 75%)'}} />
      <Over>
        <g transform={`translate(540 ${lerp(760, 700, punch)}) scale(${zoom * lerp(0.94, 1, cardIn) * lerp(1, 1.12, punch)}) rotate(-1.2)`} opacity={cardIn}>
          {/* parchment page */}
          <rect x={-430} y={-330} width={860} height={660} rx={14} fill="#EEE1C2" stroke={INK} strokeWidth={6} />
          <rect x={-410} y={-310} width={820} height={620} rx={8} fill="none" stroke="#B89A66" strokeWidth={3} opacity={0.7} />
          <text x={0} y={-230} textAnchor="middle" fontFamily="'Montserrat', 'Arial Black', sans-serif" fontWeight={800} fontSize={54} fill="#7A2A20" letterSpacing={4}>MARK 3:30</text>
          {row([0, 1, 2, 3], 72, false)}
          {row([4, 5, 6], 92, true)}
          {row([7, 8], 92, true)}
        </g>
      </Over>
      <FocusVignette strength={0.3} cy={0.42} />
    </SceneWrapper>
  );
};

/* S15 (38.1 → 41.0): "They watched God's Spirit set a man free…" — the healed man in full light, free */
export const S15: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u15" grade="revelation"
    keys={[fr(38.1, MH, 3.0, 720, -30, -6, 34), fr(41.1, MH, 2.7, 710, -28, -6, 34)]}
    people={[healedMan({acting: [[-1, 'joy', 0.7]], pose: 'welcome', pitch: -0.05, aim: [-0.5, -0.05]}),
      {id: 'h1', look: HELPER_A, seed: 32, pos: [MP[0] + 0.55, 0, MP[2] + 0.5], flip: true, acting: [[-1, 'joy', 0.5]], turn: -0.5, aim: [-0.7, 0]}]}
    overlay={() => <>
      <Label x={540} y={300} text="GOD'S WORK:" size={56} color="#FFFFFF" t={t} at={T.gods} />
      <Label x={540} y={376} text="A MAN SET FREE" size={62} color="#FFE08A" t={t} at={T.free} />
    </>} />
);

/* S16 (41.0 → 42.4): "…and called it evil." — LOW CU: the scribe's finger at the freed man; the label flips */
export const S16: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u16" grade="trial"
    keys={[fr(41.0, SC1H, 2.5, 700, -38, -10, 32), fr(42.5, SC1H, 2.3, 700, -36, -10, 32)]}
    punch={punchAt(t, T.evil, 0.06)}
    people={[{id: 'sc1', look: SCRIBE_L, pos: SC1, seed: 41, flip: true, pose: 'pointing', acting: [[-1, 'stern', 0.8]], turn: -0.4, aim: [-0.6, 0.02]}]}
    overlay={() => <>
      <Label x={540} y={300} text="GOD'S WORK →" size={56} color="#FFFFFF" t={t} at={T.called} />
      <Label x={540} y={378} text="“EVIL”" size={74} color="#FF6A5A" t={t} at={T.evil} />
    </>} />
);

/* ================= Peter (Mark 14:66–72 → John 21:15–17) ================= */
const PP: V3 = [1.25, 0, -0.45], PH: V3 = [PP[0], 1.5, PP[2]];
const FIRE: V3 = [0.45, 0, -0.55];
/* S17 (42.4 → 45.4): "Peter cursed and denied Him three times," — night, by the charcoal fire in a courtyard; a servant
   girl and a man stare at him; he shakes his head; three ✕ marks */
export const S17: React.FC<ShotProps> = ({t}) => {
  const shake = t > T.cursed - 0.1 && t < T.three ? Math.sin((t - T.cursed) * 13) * 0.14 * Math.min(1, (T.three - t) * 2) : 0;
  return (
    <View t={t} preset={MOON} seed="u17" grade="grief" particles="embers"
      keys={[fr(42.4, PH, 3.0, 700, -42, -4, 34), fr(45.5, PH, 2.6, 700, -38, -4, 34)]}
      people={[
        {id: 'girl', look: {...GALILEAN_WOMAN, robe: '#6A4A3A', robeShade: '#503628'} as Look, pos: [-0.35, 0, -1.25], seed: 26, turn: 0.45, aim: [0.6, 0], acting: [[-1, 'skepticism', 0.6]]},
        {id: 'peter', look: PETER, pos: PP, seed: 63, flip: true, turn: -0.35 + shake, aim: [-0.5, 0.05], acting: [[-1, 'fear', 0.7], [T.cursed - 0.1, 'shock', 0.5], [T.three, 'fear', 0.8]],
          hands: {l: [-120, -268], r: [120, -268]}, handShape: {l: 'open', r: 'open'}},
      ]}
      overlay={(cam) => {
        const f = project(cam, FIRE), up = project(cam, [FIRE[0], 1, FIRE[2]]);
        return <>
          <CharcoalFire x={f.x} y={f.y} pxm={Math.abs(f.y - up.y)} t={t} />
          <Stamp text="MARK 14:71" t={t} at={T.peter + 0.1} />
          {[0, 1, 2].map((i) => <Label key={i} x={400 + i * 140} y={380} text="✕" size={86} color="#FF6A5A" t={t} at={T.three + i * 0.2} />)}
        </>;
      }} />
  );
};

/* S18 (45.4 → 46.3): "Forgiven." — dawn: Jesus' hand on Peter's shoulder (John 21:15–17) */
export const S18: React.FC<ShotProps> = ({t}) => {
  const J2: V3 = [-0.25, 0, 1.4], P2: V3 = [0.45, 0, 1.45];
  return (
    <View t={t} preset={DAWN_J} seed="u18" grade="revelation"
      keys={[{t: 45.4, pos: [0.15, 1.1, 6.1], target: [0.1, 1.25, 1.4], fov: 36}, {t: 46.4, pos: [0.15, 1.08, 5.8], target: [0.1, 1.27, 1.4], fov: 35}]}
      people={[
        {id: 'christ', look: CHRIST, holy: true, seed: 61, pos: J2, pose: 'comfort', acting: [[-1, 'gentle', 0.8]], turn: 0.4, aim: [0.5, 0.02], glow: 0.3},
        {id: 'peter', look: PETER, holy: true, pos: P2, seed: 63, flip: true, turn: -0.4, aim: [-0.5, 0], pitch: 0.12, acting: [[-1, 'humility', 0.6], [T.forgiven2 + 0.1, 'awe', 0.6]]},
      ]}
      overlay={() => <>
        <Stamp text="JOHN 21:17" t={t} at={T.forgiven2} />
        <Label x={540} y={378} text="FORGIVEN" size={74} color="#FFE08A" t={t} at={T.forgiven2} />
      </>} />
  );
};

/* ================= Paul (Acts 9:1–2 → 1 Timothy 1:13) ================= */
const SAP: V3 = [2.9, 0, 0.2], SAH: V3 = [SAP[0], 1.5, SAP[2]];
/* S19 (46.3 → 48.0): "Paul hunted Christians," — Saul in the gateway with the arrest letters (Acts 9:2) */
export const S19: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u19" grade="trial"
    keys={[fr(46.3, SAH, 3.0, 720, -24, -10, 34), fr(48.1, SAH, 2.7, 710, -22, -10, 34)]}
    people={[{id: 'saul', look: SAUL, pos: SAP, seed: 81, flip: true, turn: -0.3, aim: [-0.4, 0.02], acting: [[-1, 'righteousAnger', 0.5]],
      hands: {l: REST.l, r: [150, -300]}, handShape: {l: 'relaxed', r: 'grip'}, hold: {r: <ScrollHeld a={-75} s={1.5} />}}]}
    overlay={() => <>
      <Stamp text="ACTS 9:1–2" t={t} at={T.paul + 0.05} />
      <Label x={540} y={378} text="SAUL" size={60} color="#FFFFFF" t={t} at={T.paul + 0.05} />
    </>} />
);

/* S20 (48.0 → 50.95): "a self-confessed blasphemer, forgiven." — years later, Paul writes it about himself (1 Timothy 1:13) */
const PAUL_POS: V3 = [0.0, 0, -0.9];
const LAMP_P: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [-0.55, 0.45, 0.65]};
export const S20: React.FC<ShotProps> = ({t}) => {
  const keys: Cam3Key[] = [{t: 48.0, pos: [0.95, 1.55, 1.75], target: [0.05, 1.05, -0.9], fov: 38}, {t: 51.0, pos: [0.8, 1.5, 1.45], target: [0.05, 1.08, -0.9], fov: 37}];
  const cam3 = camAt(t, keys);
  const cam = makeCamera(cam3);
  const PL = paintedRig(LAMP_P);
  const cl = paintedCharLight(LAMP_P, cam3);
  const feet = project(cam, PAUL_POS), head = project(cam, [PAUL_POS[0], PAUL_POS[1] + 1.75, PAUL_POS[2]]);
  const sc = Math.max(0, feet.y - head.y) / 700;
  const writing = Math.sin(t * 7) * 6 + Math.sin(t * 2.3) * 10;
  const common = {look: PAUL, x: feet.x, y: feet.y, scale: sc, t, seed: 81, acting: [[-1, 'humility', 0.5], [T.forgiven3 - 0.1, 'gentle', 0.7]] as RigP['acting'],
    aim: [0.15, 0.7] as [number, number], pitch: 0.42, turn: 0.2, turnMode: 'threeQuarter' as const,
    hands: {l: [-76, -232] as [number, number], r: [66 + writing * 0.6, -236 + writing * 0.25] as [number, number]},
    handShape: {l: 'open' as const, r: 'pinch' as const}, light: cl, formLight: true as const, bounce: '#8A6A48', elbowsAtSides: true};
  const lamp = project(cam, LAMP_POS(PAUL_POS[0], PAUL_POS[2]));
  const lup = project(cam, [LAMP_POS(PAUL_POS[0], PAUL_POS[2])[0], 1 + LAMP_POS(PAUL_POS[0], PAUL_POS[2])[1], PAUL_POS[2] + 0.18]);
  const pxm = Math.abs(lamp.y - lup.y);
  const nx = lamp.x + 0.08 * pxm, ny = lamp.y - 0.02 * pxm;   // the flame burns at the NOZZLE, not in the middle of the lamp
  const fl = 0.85 + Math.sin(t * 17) * 0.06 + Math.sin(t * 31) * 0.04;
  return (
    <Wrap t={t} seed="u20" grade="covenant" light={cl}>
      <Stylized3DEnvironment t={t} camera={cam3} light={PL.light} set={<PaintedWorld preset={LAMP_P} t={t}><PaulRoomSet /></PaintedWorld>}
        characters={[{id: 'paul', pos: PAUL_POS, noShadow: true, render: () => <CharacterRig {...common} layer="body" feetHidden />}]}
        foreground={<PaintedWorld preset={LAMP_P} t={t}><PaulDesk px={PAUL_POS[0]} pz={PAUL_POS[2]} /></PaintedWorld>} />
      <Over>
        <CharacterRig {...common} layer="arms" feetHidden hold={{r: <ReedPenHeld s={2.2} />}} />
        <LampGlow x={nx} y={ny} r={2.2 * pxm} t={t} o={0.3} />
        <path d={`M ${nx - 0.025 * pxm} ${ny} Q ${nx} ${ny - 0.11 * pxm * fl} ${nx + 0.025 * pxm} ${ny} Z`} fill="#FFD27A" stroke="#E07A2A" strokeWidth={Math.max(1.5, 0.008 * pxm)} />
        <Stamp text="1 TIMOTHY 1:13" t={t} at={T.self} />
        <Label x={540} y={378} text="“I WAS A BLASPHEMER”" size={54} color="#FFFFFF" t={t} at={T.blasphemer} />
        <Label x={540} y={452} text="FORGIVEN" size={70} color="#FFE08A" t={t} at={T.forgiven3} />
      </Over>
    </Wrap>
  );
};

/* ================= the men He warned ================= */
/* S21 (50.95 → 53.7): "The men Jesus warned weren't afraid at all." — the two scribes, calm and sure, turn and walk out */
export const S21: React.FC<ShotProps> = ({t}) => {
  const go = smooth((t - 52.5) / 1.3);
  const walking = t > 52.5;
  // turn around over ~0.4 s (through a front view), never a one-frame flip
  const tk = smooth((t - 52.25) / 0.4);
  const facing = {flip: tk < 0.5, turn: tk < 0.5 ? -0.3 * (1 - 2 * tk) : 0.3 * (2 * tk - 1),
    aim: [lerp(-0.4, 0.3, tk), 0] as [number, number]};
  return (
    <View t={t} preset={DAY} seed="u21" grade="trial"
      keys={[{t: 50.95, pos: [1.2, 1.6, 4.8], target: [3.35, 1.2, -0.45], fov: 42}, {t: 53.8, pos: [1.35, 1.58, 4.5], target: [3.55, 1.22, -0.45], fov: 41}]}
      people={scribes(t,
        {acting: [[-1, 'calm', 0.8]], pos: [lerp(SC1[0], 3.9, go), 0, SC1[2]], walking, walkSpeed: 0.6, ...facing},
        {acting: [[-1, 'calm', 0.7]], pos: [lerp(SC2[0], 4.2, go), 0, SC2[2]], walking, walkSpeed: 0.6, ...facing})}
    />
  );
};

/* S22 (53.7 → end): "They were certain." — CU of the lead scribe: settled, chin up. Cut 0.4 s after, whip into frame 0 */
export const S22: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u22" grade="trial"
    keys={[fr(53.7, SC1H, 2.0, 690, -24, -6, 30), fr(55.1, SC1H, 1.8, 690, -22, -6, 30)]}
    people={[{id: 'sc1', look: SCRIBE_L, pos: SC1, seed: 41, flip: true, turn: -0.25, aim: [-0.3, -0.02], pitch: -0.08, acting: [[-1, 'calm', 0.9]]}]} />
);
