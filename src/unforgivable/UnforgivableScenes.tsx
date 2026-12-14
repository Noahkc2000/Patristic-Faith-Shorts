/* "The unforgivable sin" v2 (owner review 2026-12-14: name the sin + say WHY plainly; accusers that look like Pharisees and
   scribes; the believer troubled in every shot; the freed man celebrating; real hair, never boxes; fuller sets) — the shots. Stylized toon 3D sets with 2D CharacterRig people (SceneWrapper look).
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
import {PETER_GOSPEL, SCRIBE, PHARISEE_PRAYING, FISHERMAN, GALILEAN_WOMAN} from '../lore/loreCast';
import {PAUL_L} from '../prayer/PrayerScenes';
import {ScrollHeld} from '../canon/CanonProps';
import {ReedPenHeld, LampGlow} from '../props/Period1st';
import {DAY, DAWN_J, MOON, Label, Over, Stamp, clamp, fr, lerp, pop, punchAt, ramp, smooth, INK} from '../joseph/JosephScenes';
import {NazarethYard} from '../joseph/JosephSets';
import {PaulDesk, PaulRoomSet, LAMP_POS} from '../moment/MomentSets';
import {DEBTOR, SERVANT} from '../forgive/ForgiveScenes';
import {CHURCH, CharcoalFire, GalileeShore, Pew, TodayChurch} from './UnforgivableSets';
import {TorchHeld, TORCH_HAND} from '../war/WarScenes';
import {ShotProps, T, jesusLip, scribeLip} from './unforgivableTimes';

const R = (l: Look): Look => ({...l, hairReal: true} as Look);   // real hair (clumped, tapered locks) on everyone

/* ---------------- cast ---------------- */
export const CHRIST: Look = R(withCleanBeard(CHRIST_BASE));
/** the healed man (Matthew 12:22): a poor Galilean — undyed, worn tunic, unkempt dark hair, a rough short beard */
export const MAN: Look = R(withCleanBeard({skin: '#C48C5E', skinShade: '#A47048', robe: '#9C8A6A', robeShade: '#7E6C4E', sleeves: 'normal', sleeveColor: '#9C8A6A',
  belt: '#5A4030', hair: '#2A1E16', hairStyle: 'bob', beard: 'short', beardColor: '#2A1E16', feet: '#5A3E26',
  face: {eyeGap: 45, eyeScale: 1.0, eyeShape: 'round', nose: 'long', stache: 'thin', brow: 1.0, blush: 0, long: 1.02, hollowSoft: true}} as Look));
/** THE ACCUSERS (Matthew 12:24 "the Pharisees"; Mark 3:22 "the scribes who came down from Jerusalem"), dressed from the Gospels'
    own words — "they make their phylacteries broad and their fringes long" (Matthew 23:5), scribes "in long robes" (Mark 12:38):
    LEAD = an older scribe from Jerusalem: long robe, a cream headcloth, tefillin on the forehead, a dark blue mantle with woven
    bands and LONG tassels, a scroll of the Law; PHAR = a Pharisee with his white prayer mantle over his head, tefillin, long
    tassels. Serious, devout, learned men — never villain faces (stern / skeptical / calm only). */
export const LEAD: Look = withCleanBeard({...SCRIBE, head: 'headcloth', headColor: '#E4DAC4', hairStyle: 'none',
  himation: '#3E4A66', gammadia: '#C9A227', tefillin: true, tasselLen: 130, beard: 'long',
  face: {...SCRIBE.face, hollowSoft: true, hollow: false, smile: 0.3}} as Look);
export const PHAR: Look = withCleanBeard(PHARISEE_PRAYING);
export const PETER: Look = R(withCleanBeard(PETER_GOSPEL));
/** Saul before Damascus (Acts 9:1–2): the same man as the Paul who writes, younger, dark hair and beard, a Pharisee's mantle */
export const SAUL: Look = withCleanBeard({...PAUL_L, hair: '#241A12', beardColor: '#241A12', beard: 'short', himation: '#E8E0CC', tassels: '#F4F0E6'} as Look);
export const PAUL: Look = withCleanBeard(PAUL_L as Look);
const HELPER_A: Look = R(withCleanBeard(FISHERMAN)), HELPER_B: Look = R(withCleanBeard(SERVANT));
/** today's believer: modern clothes (present-day scene only). TROUBLED in every shot: no built-in smile at all */
const B0 = crowdLook(2);
export const BELIEVER: Look = R({...B0, face: {...(B0.face ?? {}), smile: 0}} as Look);
/** the high priest's courtyard at night (Mark 14:66–70): a servant girl, servants and officers warming themselves */
const GIRL: Look = {...GALILEAN_WOMAN, robe: '#6A4A3A', robeShade: '#503628'} as Look;
const OFFICER: Look = R(withCleanBeard({...SERVANT, robe: '#5A4A3E', robeShade: '#43362C', sleeveColor: '#5A4A3E'} as Look));
const SERVANT2: Look = R(withCleanBeard({...FISHERMAN, robe: '#7A6A52', robeShade: '#5E5040', hair: '#3A2A1E', beardColor: '#3A2A1E'} as Look));

/* ---------------- positions (the Nazareth-style courtyard house, used as the house of Mark 3:20) ---------------- */
const JP: V3 = [-0.25, 0, -1.9], JH: V3 = [JP[0], 1.5, JP[2]];
const MP: V3 = [1.05, 0, -1.3], MH: V3 = [MP[0], 1.5, MP[2]];
const MAN_FROM: V3 = [3.3, 0, -0.25];
const SC1: V3 = [3.05, 0, 0.3], SC1H: V3 = [SC1[0], 1.5, SC1[2]];
const SC2: V3 = [2.6, 0, -0.45];
/* the crowd in the house (Mark 3:20 "the crowd gathered again"): men and women of Galilee, standing in depth, never in a row */
const CROWD: {id: string; look: Look; pos: V3; seed: number}[] = [
  {id: 'c1', look: R(withCleanBeard(DEBTOR)), pos: [-2.3, 0, -2.6], seed: 21},
  {id: 'c2', look: GALILEAN_WOMAN, pos: [-1.65, 0, -3.0], seed: 22},
  {id: 'c3', look: R(withCleanBeard({...FISHERMAN, robe: '#8E7A5A', robeShade: '#6E5C40'} as Look)), pos: [-3.0, 0, -1.3], seed: 23},
  {id: 'c4', look: {...GALILEAN_WOMAN, robe: '#5A6A7A', robeShade: '#44525E'} as Look, pos: [0.65, 0, -2.95], seed: 24},
  {id: 'c5', look: withCleanBeard({...FISHERMAN, sleeves: 'normal', short: false, robe: '#A89878', robeShade: '#8A7A5C', hair: '#B8B0A6', hairStyle: 'baldSides', beard: 'medium', beardColor: '#C8C0B6', face: {eyeShape: 'deep', eyeGap: 44, nose: 'long', stache: 'full', lines: true}} as Look), pos: [-0.95, 0, -3.45], seed: 25},
  {id: 'c6', look: {...GALILEAN_WOMAN, robe: '#7A5A3A', robeShade: '#5E442A', headColor: '#C9B48A', headShade: '#A8946C'} as Look, pos: [-3.55, 0, -2.4], seed: 26},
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
  /** explicit hands with free elbows (big gestures: arms raised in joy) */
  freeElbows?: boolean;
  /** show the palm (not the back of the hand) toward the camera — raised, "stop", warming, cheering hands */
  palmOut?: {l?: boolean; r?: boolean};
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
          acting={w.acting ?? [[-1, 'neutral']]} pose={w.pose} hands={w.hands} handShape={w.handShape} hold={w.hold} elbowsAtSides={!!w.hands && !w.freeElbows}
          turn={w.turn} aim={w.aim} pitch={w.pitch} tilt={w.tilt} eyesClosed={w.eyesClosed} viseme={w.viseme ?? 'X'}
          walking={w.walking} walkSpeed={w.walkSpeed} back={w.back} turnMode={w.threeQ === false ? undefined : 'threeQuarter'}
          feetHidden={!!w.clipUp || w.layer === 'body'} layer={w.layer} light={cl} formLight bounce={bounce} autoPose={false}
          palmOut={w.palmOut} roundShoulders />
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
          set={<PaintedWorld preset={o.preset} t={t}>{o.set ?? <NazarethYard t={t} bench={false} seamless post={false} gate={0.85} lakeside />}</PaintedWorld>} characters={chars}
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
/* the lead scribe carries a rolled scroll of the Law in his far hand (held low at the side, the roller upright) */
const SCROLL_HAND: [number, number] = [118, -250];
const scribes = (t: number, extra1: Partial<Who> = {}, extra2: Partial<Who> = {}): Who[] => [
  {id: 'sc2', look: PHAR, pos: SC2, seed: 42, flip: true, acting: [[-1, 'skepticism', 0.6]], turn: -0.4, aim: [-0.6, 0.02], ...extra2},
  {id: 'sc1', look: LEAD, pos: SC1, seed: 41, flip: true, acting: [[-1, 'skepticism', 0.7]], turn: -0.45, aim: [-0.6, 0.02],
    hands: {l: REST.l, r: SCROLL_HAND}, handShape: {l: 'relaxed', r: 'grip'}, hold: {r: <ScrollHeld a={-82} s={1.25} />}, ...extra1},
];
const healedMan = (extra: Partial<Who> = {}): Who => ({id: 'man', look: MAN, pos: MP, seed: 31, flip: true, turn: -0.4, aim: [-0.6, 0.05], ...extra});

/* a raised index finger: "ONE sin" (reachable: elbow down at the side, hand at chest height) */
const ONE_UP = (k: number) => ({l: REST.l, r: [lerp(104, 128, k), lerp(-218, -405, k)] as [number, number]});

/* ================= S1 HOOK (0 → 2.17): CU — Jesus, in the crowded house, turns from the accusers to YOU ================= */
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  const turnK = smooth(t / 0.3);                           // already turning on frame 0; eyes on you by frame ~6
  const up = smooth((t - (T.one1 - 0.14)) / 0.3);          // the 1-second change: one finger rises on "one"
  return (
    <View t={t} preset={DAY} seed="u1" grade="covenant"
      keys={[fr(0, JH, 2.35, 690, 24, -5, 32), fr(2.3, JH, 2.1, 680, 20, -5, 32)]}
      punch={1 + 0.06 * ramp(t, T.one1 - 0.14, 0.25)}
      people={[...crowd([0.45, 0.05]), ...scribes(t),
        jesus({acting: [[-1, 'conviction', 0.55]], turn: lerp(0.5, 0.14, turnK), aim: [lerp(0.7, 0.02, turnK), 0.02], pitch: 0.02,
          hands: ONE_UP(up), handShape: {l: 'relaxed', r: up > 0.3 ? 'point' : 'relaxed'}})]} />
  );
};
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* S2 (2.17 → 3.32): the hook's subject stays — LOW, wider: Jesus facing the accusers at the gate; "…will never forgive." */
export const S2: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u2" grade="covenant"
    keys={[fr(2.17, JH, 3.3, 720, 14, -7, 36), fr(3.4, JH, 3.05, 715, 11, -7, 36)]}
    punch={punchAt(t, T.never, 0.05)}
    people={[...crowd([0.6, 0.02]), ...scribes(t),
      jesus({acting: [[-1, 'conviction', 0.6]], turn: 0.5, aim: [0.65, 0.02], pose: 'explain', handShape: {l: 'relaxed', r: 'palmUp'}})]} />
);

/* ================= TODAY: the worried believer alone in a pew — TROUBLED IN EVERY SHOT (no smile) ================= */
const CH_P: PaintedPreset = {...PAINTED_PRESETS.temple, keyDir: [-0.75, 0.5, 0.25], keyI: 3.0, fog: ['#B8A890', '#C8B8A0', '#D8CCB4'], fogNear: 6, fogFar: 26};
const BP: V3 = [0.25, -0.12, 0], BH: V3 = [BP[0], BP[1] + 1.5, BP[2]];
const believer = (extra: Partial<Who> = {}): Who => ({id: 'bel', look: BELIEVER, pos: BP, seed: 51, clipUp: 0.55, noShadow: true,
  acting: [[-1, 'fear', 0.45]], pitch: 0.38, turn: -0.12, aim: [0, 0.8], ...extra});
/* other people in the church, far back and to the side (the church is not empty, he is alone with his fear) */
const PEWFOLK: Who[] = [
  {id: 'pf1', look: {...crowdLook(4), face: {...(crowdLook(4).face ?? {}), smile: 0}} as Look, pos: [3.55, -0.12, -2.85], seed: 55, clipUp: 0.55, noShadow: true, acting: [[-1, 'calm', 0.6]], pitch: 0.3, turn: 0.1, aim: [0, 0.6]},
  {id: 'pf2', look: {...crowdLook(5), face: {...(crowdLook(5).face ?? {}), smile: 0}} as Look, pos: [-2.0, -0.12, -3.8], seed: 56, clipUp: 0.55, noShadow: true, acting: [[-1, 'calm', 0.6]], pitch: 0.25, turn: 0.05, aim: [0, 0.4], eyesClosed: 0.8},
];
const church = (fg = true) => ({set: <TodayChurch skipRows={[1, 2]} />, fg3d: fg ? <group><Pew z={CHURCH.rowGap} /><Pew z={2 * CHURCH.rowGap} /></group> : undefined,
  sky: false, bg: '#3A3228', bounce: '#B89C78'});

/* S3 (3.32 → 5.4): "Many Christians fear they've done it." — a church; one person, head down, frightened */
export const S3: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={CH_P} seed="u3" grade="grief" particles="dust" {...church()}
    keys={[{t: 3.32, pos: [1.0, 2.05, 4.2], target: [0.25, 0.95, -0.3], fov: 36}, {t: 5.5, pos: [0.82, 1.97, 3.6], target: [0.25, 0.98, -0.3], fov: 35}]}
    people={[...PEWFOLK, believer({acting: [[-1, 'concern', 0.8], [T.fear - 0.1, 'fear', 0.6]]})]}
    overlay={() => <Stamp text="TODAY" t={t} at={T.many} />} />
);

/* S4 (5.4 → 7.1): "One curse? One lie?" — two framings, one per question; his face gets more afraid */
export const S4: React.FC<ShotProps> = ({t}) => {
  const a = t < T.lie - 0.18;
  const keys: Cam3Key[] = a ? [fr(5.4, BH, 1.7, 700, -28, 12, 30), fr(T.lie - 0.18, BH, 1.58, 700, -26, 12, 30)]
    : [{t: T.lie - 0.18, pos: [1.6, 2.35, 1.7], target: [0.2, 0.95, -0.1], fov: 38}, {t: 7.2, pos: [1.47, 2.3, 1.52], target: [0.2, 0.95, -0.1], fov: 37}];
  return (
    <View t={t} preset={CH_P} seed="u4" grade="grief" {...church(true)} keys={keys}
      punch={a ? punchAt(t, T.curse, 0.06) : punchAt(t, T.lie, 0.06)}
      people={[...PEWFOLK, believer({acting: a ? [[-1, 'fear', 0.55]] : [[-1, 'grief', 0.6]], pitch: a ? 0.25 : 0.42,
        hands: a ? undefined : {l: [-70, -300], r: [62, -296]}, handShape: a ? undefined : {l: 'fist', r: 'grip'}})]}
      overlay={() => <>
        {a && <Label x={540} y={330} text="ONE CURSE?" size={70} color="#FFE08A" t={t} at={T.curse} />}
        {!a && <Label x={540} y={330} text="ONE LIE?" size={70} color="#FFE08A" t={t} at={T.lie} />}
      </>} />
  );
};

/* ================= the healing (Matthew 12:22) ================= */
/* v3 (owner: "make the bringing … a lot more realistic and clean … appropriate physics"): a blind man is LED — the friend walks
   one step ahead and the man's hand rests on the friend's back shoulder (how the blind are guided), a slow careful pace
   (≈ 0.6 m/s, eased start and stop, planted walk), the friend glancing back at him; the second friend follows behind. */
const LEAD_GAP = 0.62;   // metres between the man and the friend he holds on to
const manAt = (t: number): {pos: V3; k: number} => {
  const k = smooth((t - 7.15) / (9.05 - 7.15));
  return {pos: [lerp(2.2, MP[0], k), 0, lerp(-0.95, MP[2], k)], k};
};
/** the man's hand ON the leader's back shoulder (local rig units: the leader is LEAD_GAP ahead, shoulder 80 units off his centre) */
// (the big heads and beards cover the shoulder TOP, so the hand rests on the back of the shoulder / upper arm, below the beard)
const ON_SHOULDER: [number, number] = [LEAD_GAP * 400 - 94, -332];
const helpers = (pos: V3, walking: boolean, acting: RigP['acting'] = [[-1, 'concern', 0.6]], glance = 0): Who[] => [
  // the leader: ahead, a little farther from the camera, so the man's arm lies OVER his shoulder
  {id: 'h1', look: HELPER_A, seed: 32, pos: [pos[0] - LEAD_GAP, 0, pos[2] - 0.12], flip: true, walking, walkSpeed: 0.55, acting,
    turn: lerp(-0.4, -0.05, glance), aim: [lerp(-0.6, 0.35, glance), 0.04]},
  // the second friend follows behind, one hand ready at the man's back
  {id: 'h2', look: HELPER_B, seed: 33, pos: [pos[0] + 0.58, 0, pos[2] - 0.22], flip: true, walking, walkSpeed: 0.55, acting, turn: -0.4, aim: [-0.6, 0.05],
    hands: {l: REST.l, r: [150, -318]}, handShape: {l: 'relaxed', r: 'open'}, freeElbows: true},
];
/* S5 (7.12 → 8.97): "A man is brought to Jesus," — WIDE, a little high: the friend leads him in, the man's hand on his shoulder;
   the crowd turns to look */
export const S5: React.FC<ShotProps> = ({t}) => {
  const {pos, k} = manAt(t);
  const walking = k > 0.01 && k < 0.98;
  const glance = smooth((t - 7.7) / 0.35) * (1 - smooth((t - 8.35) / 0.35));   // the leader checks on him once
  return (
    <View t={t} preset={DAY} seed="u5" grade="neutral"
      keys={[{t: 7.1, pos: [0.3, 2.25, 5.5], target: [1.3, 0.98, -1.05], fov: 46}, {t: 9.1, pos: [0.2, 2.15, 5.1], target: [0.95, 1.02, -1.15], fov: 45}]}
      people={[...crowd([0.6, 0.02], [[-1, 'curious', 0.6]]),
        jesus({turn: 0.5, aim: [0.6, 0.0], acting: [[-1, 'calm'], [8.4, 'conviction', 0.35]]}),
        ...helpers(pos, walking, [[-1, 'concern', 0.6]], glance),
        healedMan({pos, walking, walkSpeed: 0.55, eyesClosed: 1, acting: [[-1, 'fear', 0.5]], pitch: 0.06,
          hands: {l: REST.l, r: ON_SHOULDER}, handShape: {l: 'relaxed', r: 'grip'}, freeElbows: true}),
      ]}
      overlay={() => <Stamp text="MATTHEW 12:22" t={t} at={T.man1 + 0.1} />} />
  );
};

/* S6 (9.0 → 11.9): "blind, mute, possessed by a demon." — MCU of the man, eyes shut, tormented (a shiver, head pulled down,
   a cold shadow around him); his hand still on his friend's shoulder; the three words stack in the order spoken */
export const S6: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u6" grade="grief"
    keys={[fr(8.97, MH, 2.5, 700, -32, -3, 32), fr(12.0, MH, 2.2, 700, -30, -3, 32)]}
    people={[...helpers(MP, false), healedMan({eyesClosed: 1, acting: [[-1, 'fear', 0.7], [T.demon, 'grief', 0.8]], pitch: 0.16, tilt: -4 + Math.sin(t * 5) * 1.5,
      hands: {l: [-92, -300], r: ON_SHOULDER}, handShape: {l: 'fist', r: 'grip'}, freeElbows: true})]}
    overlay={() => <>
      <defs><radialGradient id="u6sh" cx="50%" cy="40%" r="60%"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#0A0E18" stopOpacity={0.55} /></radialGradient></defs>
      <rect width={1080} height={1920} fill="url(#u6sh)" opacity={ramp(t, T.demon - 0.1, 0.4)} />
      <Label x={540} y={250} text="BLIND" size={60} color="#FFE08A" t={t} at={T.blind} />
      <Label x={540} y={322} text="MUTE" size={60} color="#FFE08A" t={t} at={T.mute} />
      <Label x={540} y={398} text="DEMON-POSSESSED" size={58} color="#FFFFFF" t={t} at={T.demon} />
    </>} />
);

/** the demon leaving: a cold shadow tears out of the man and thins into nothing in the light (evil shown only as shadow) */
const ShadowLeaving: React.FC<{x: number; y: number; px: number; t: number; t0: number; dir?: number}> = ({x, y, px, t, t0, dir = 1}) => {
  const u = clamp((t - t0) / 0.6);
  if (u <= 0 || u >= 1) return null;
  const fade = 1 - u * u;
  return (
    <g opacity={0.9 * fade}>
      <defs><filter id="u7blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={0.035 * px} /></filter></defs>
      <g filter="url(#u7blur)">
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const v = clamp(u * 1.35 - i * 0.08);           // a trail: the tail follows the head of the shadow
          const ex = x + dir * (0.25 + 1.6 * v) * px + Math.sin(i * 2.1 + t * 7) * 0.03 * px;
          const ey = y - (0.15 + 0.9 * v) * px;
          return <ellipse key={i} cx={ex} cy={ey} rx={(0.3 - i * 0.035) * px} ry={(0.18 - i * 0.02) * px} fill="#090B12"
            transform={`rotate(${-35 * dir} ${ex} ${ey})`} />;
        })}
      </g>
    </g>
  );
};
/* S7 (11.9 → 13.8): "Jesus drives the demon out." — (a) over the man's shoulder: Jesus steps to him and lifts His hand, palm
   toward him (a command, Mark 1:25 / 9:25); (b) on "out": reverse on the man — the shadow tears out of him, he jolts, the cold
   leaves the frame and warm light comes in */
export const S7: React.FC<ShotProps> = ({t}) => {
  const a = t < T.out - 0.2;
  const step = smooth((t - (T.heals - 0.2)) / 0.6);
  const lift = smooth((t - (T.drives - 0.15)) / 0.35);
  const JP2: V3 = [lerp(JP[0], 0.22, step), 0, lerp(JP[2], -1.12, step)];   // He steps in FRONT of the man's line, so His raised hand is seen
  const jolt = t > T.out - 0.05 ? Math.exp(-(t - T.out + 0.05) * 7) * Math.sin((t - T.out + 0.05) * 22) : 0;
  const christ = jesus({pos: JP2, walking: step > 0.02 && step < 0.98, walkSpeed: 0.5, acting: [[-1, 'calm'], [T.drives - 0.2, 'conviction', 0.8]], turn: 0.45, aim: [0.5, 0.02],
    hands: {l: REST.l, r: [lerp(104, 176, lift), lerp(-218, -392, lift)]}, handShape: {l: 'relaxed', r: lift > 0.4 ? 'open' : 'relaxed'}, palmOut: {r: lift > 0.4}});
  const man = healedMan({eyesClosed: 1, acting: [[-1, 'fear', 0.6], [T.out, 'shock', 0.5], [T.out + 0.4, 'relief', 0.5]],
    pitch: 0.1 - 0.12 * clamp((t - T.out) / 0.3) + 0.06 * jolt, tilt: -3 + 6 * jolt, hands: {l: [-92, -300], r: [96, -296]}, handShape: {l: 'fist', r: 'fist'}});
  if (a) return (
    <View t={t} preset={DAY} seed="u7" grade="revelation"
      keys={[{t: 11.9, pos: [0.5, 1.4, 3.1], target: [0.5, 1.2, -1.6], fov: 46}, {t: 13.2, pos: [0.52, 1.38, 2.75], target: [0.52, 1.22, -1.6], fov: 44}]}
      people={[...crowd([0.6, 0.02], [[-1, 'curious', 0.6], [T.drives, 'awe', 0.5]]), christ, man]} />
  );
  return (
    <View t={t} preset={DAY} seed="u7b" grade="revelation" punch={1 + 0.04 * ramp(t, T.out - 0.1, 0.3)}
      keys={[fr(T.out - 0.2, MH, 2.2, 690, -38, -2, 32), fr(14.0, MH, 2.05, 690, -36, -2, 32)]}
      people={[christ, man]}
      overlay={(cam) => {
        const c = project(cam, [MP[0], 1.05, MP[2]]), h = project(cam, [MP[0], 2.05, MP[2]]);
        const px = Math.abs(c.y - h.y);
        return <>
          <rect width={1080} height={1920} fill="#0A0E18" opacity={0.4 * (1 - clamp((t - T.out) / 0.5))} />
          <ShadowLeaving x={c.x} y={c.y} px={px} t={t} t0={T.out - 0.05} dir={1} />
          <rect width={1080} height={1920} fill="#FFE6B0" opacity={0.18 * Math.exp(-Math.max(0, t - T.out) * 5) * (t > T.out - 0.05 ? 1 : 0)} />
        </>;
      }} />
  );
};

/* the freed man's celebration: hands rise from his chest to above his head, PALMS FORWARD (thumbs on the inside), a small
   bounce on each pump (joy, not a pose) */
const cheer = (t: number, t0: number): {hands: {l: [number, number]; r: [number, number]}; k: number} => {
  const k = smooth((t - t0) / 0.5);
  const pump = k * Math.max(0, Math.sin((t - t0) * 7.5)) * 22;
  return {k, hands: {l: [lerp(-120, -168, k), lerp(-330, -628, k) + pump], r: [lerp(120, 170, k), lerp(-330, -640, k) + pump * 0.8]}};
};
/* S8 (13.8 → 16.0): "The man sees. He speaks," — CU: his eyes open on "sees" and the first thing he looks at is his own hands
   (palms up, in wonder); he looks up — his first words on "speaks" — and the joy breaks out: both hands go up, palms forward */
export const S8: React.FC<ShotProps> = ({t}) => {
  const open = smooth((t - (T.sees - 0.08)) / 0.18);
  const handsUp = smooth((t - (T.sees + 0.1)) / 0.4);            // his hands come up in front of him: he SEES them
  const lookUp = smooth((t - (T.speaks - 0.3)) / 0.35);
  const speak = t >= T.speaks - 0.02 && t < T.speaks + 0.55;
  const vis = speak ? (['B', 'C', 'D', 'C', 'B'] as const)[Math.floor((t - T.speaks) * 9) % 5] : 'X';
  const c = cheer(t, T.speaks + 0.3);
  const look: {l: [number, number]; r: [number, number]} = {l: [lerp(-92, -128, handsUp), lerp(-300, -415, handsUp)], r: [lerp(96, 132, handsUp), lerp(-296, -410, handsUp)]};
  return (
    <View t={t} preset={DAY} seed="u8" grade="revelation"
      keys={[fr(13.8, MH, 2.0, 690, -34, -2, 30), fr(16.1, MH, 2.25, 700, -32, -2, 30)]}
      punch={punchAt(t, T.sees, 0.05)}
      people={[healedMan({eyesClosed: 1 - open, acting: [[-1, 'fear', 0.4], [T.sees, 'awe', 0.9], [T.speaks + 0.2, 'joy', 0.85]],
        pitch: lerp(0.12, lerp(0.1 * handsUp, -0.12 * c.k - 0.04, lookUp), open), aim: [-0.3, lerp(0.25 * handsUp, -0.1, lookUp)], viseme: vis,
        hands: c.k > 0.01 ? c.hands : look,
        handShape: c.k > 0.01 ? {l: 'open', r: 'open'} : handsUp > 0.3 ? {l: 'open', r: 'open'} : {l: 'fist', r: 'fist'},
        palmOut: c.k > 0.01 ? {l: true, r: true} : undefined, freeElbows: true})]} />
  );
};

/* ================= the accusation (Matthew 12:24 · Mark 3:22) ================= */
/* S9 (14.62 → 16.02): "But the Pharisees say:" — LOW: a scribe from Jerusalem and a Pharisee in the gateway, unmoved,
   the freed man's joy out of focus beside them */
export const S9: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u9" grade="trial"
    keys={[{t: 16.00, pos: [0.9, 0.65, 3.2], target: [3.0, 1.42, -0.1], fov: 42}, {t: 17.48, pos: [1.05, 0.63, 2.9], target: [3.0, 1.46, -0.1], fov: 41}]}
    people={scribes(t, {acting: [[-1, 'skepticism', 0.8]]}, {acting: [[-1, 'stern', 0.5]]})}
    overlay={() => <>
      <Stamp text="MATTHEW 12:24 · MARK 3:22" t={t} at={T.but1 + 0.05} />
      <Label x={540} y={378} text="PHARISEES & SCRIBES" size={54} color="#FFFFFF" t={t} at={T.pharisees} />
      <Label x={540} y={446} text="FROM JERUSALEM" size={50} color="#FFE08A" t={t} at={T.pharisees + 0.3} />
    </>} />
);

/* S10 (16.02 → 18.54): "He does this by Satan's power." — the lead scribe says it, pointing at Jesus (only his mouth moves);
   the Pharisee beside him nods; then the room holds its breath */
export const S10: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u10" grade="trial"
    keys={[fr(17.44, SC1H, 2.6, 690, -34, -7, 32), fr(20.02, SC1H, 2.3, 690, -31, -7, 32)]}
    punch={punchAt(t, T.satan, 0.06)}
    people={[{id: 'sc2', look: PHAR, pos: SC2, seed: 42, flip: true, acting: [[-1, 'stern', 0.5]], turn: -0.35, aim: [-0.6, 0.02],
      pitch: T.satan < t && t < T.satan + 0.5 ? 0.08 * Math.sin((t - T.satan) * 12) : 0},
      {id: 'sc1', look: LEAD, pos: SC1, seed: 41, flip: true, pose: 'pointing', acting: [[-1, 'skepticism', 0.6], [T.satan - 0.15, 'stern', 0.8]],
        turn: -0.4, aim: [-0.6, 0.02], viseme: scribeLip(t)}]}
    overlay={() => <Label x={540} y={378} text="“BY SATAN”" size={64} color="#FF8A7A" t={t} at={T.satan} />} />
);

/* ================= the warning (Mark 3:28–29 · Matthew 12:31–32) ================= */
/* S11 (18.54 → 21.3): "Every sin can be forgiven," Jesus says — over the lead scribe's shoulder, Jesus answers them */
export const S11: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u11" grade="covenant"
    keys={[{t: 19.20, pos: [3.9, 2.4, 2.6], target: [-0.25, 1.3, -1.9], fov: 30}, {t: 22.06, pos: [3.6, 2.32, 2.3], target: [-0.25, 1.33, -1.9], fov: 28.5}]}
    people={[...crowd([0.6, 0.02]),
      jesus({acting: [[-1, 'conviction', 0.6]], turn: 0.42, aim: [0.55, 0.02], pose: 'explain', handShape: {l: 'relaxed', r: 'palmUp'}, viseme: jesusLip(t)}),
    ]}
    overlay={() => <>
      <Stamp text="MARK 3:28" t={t} at={T.every1} />
      <Label x={540} y={378} text="EVERY SIN" size={60} color="#FFFFFF" t={t} at={T.sinAll} />
      <Label x={540} y={452} text="CAN BE FORGIVEN" size={60} color="#FFE08A" t={t} at={T.forgiven1} />
    </>} />
);

/* S12 (21.3 → 23.08): "even words against Him." — MCU of Jesus from a new angle (low, the other side) */
export const S12: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u12" grade="covenant"
    keys={[fr(22.54, JH, 2.3, 690, 38, -9, 32), fr(24.39, JH, 2.15, 690, 35, -9, 32)]}
    people={[...crowd([0.6, 0.02]), jesus({acting: [[-1, 'conviction', 0.55], [T.him, 'calm', 0.8]], turn: 0.38, aim: [0.5, 0.02], viseme: jesusLip(t)})]}
    overlay={() => <>
      <Stamp text="MATTHEW 12:32" t={t} at={T.even} />
      <Label x={540} y={378} text="WORDS AGAINST JESUS" size={54} color="#FFFFFF" t={t} at={T.against} />
      <Label x={540} y={452} text="✓ FORGIVABLE" size={60} color="#9FE08A" t={t} at={T.him} />
    </>} />
);

/* S13 (23.08 → 26.4): "But blasphemy against the Holy Spirit... never." — the sin NAMED on screen, Jesus' eyes, a slow push;
   the room goes quiet before "never" */
export const S13: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u13" grade="trial"
    keys={[fr(24.24, JH, 1.7, 640, 16, -2, 30), fr(27.66, JH, 1.45, 640, 14, -2, 30)]}
    people={[jesus({acting: [[-1, 'conviction', 0.8], [T.never2 - 0.1, 'conviction', 1]], turn: 0.18, aim: [0.15, 0.02], viseme: jesusLip(t)})]}
    overlay={() => <>
      <Stamp text="MATTHEW 12:31" t={t} at={T.blasphemy} y={240} />
      <Label x={540} y={318} text="BLASPHEMY AGAINST" size={56} color="#FFFFFF" t={t} at={T.blasphemy} />
      <Label x={540} y={392} text="THE HOLY SPIRIT" size={66} color="#FFE08A" t={t} at={T.holy} />
      <Label x={540} y={474} text="NEVER FORGIVEN" size={78} color="#FF6A5A" t={t} at={T.never2} />
    </>} />
);

/* S14 (26.4 → 30.12): "Why? They said, 'He has an unclean spirit.'" — WHY? first, then the verse card (Mark 3:30, ESV),
   the quote lighting up word by word as it is spoken */
const MARK330 = ['because', 'they', 'were', 'saying,', '“He', 'has', 'an', 'unclean', 'spirit.”'];
export const S14: React.FC<ShotProps> = ({t}) => {
  const lit = [0, 0, 0, T.saidQ + 0.1, T.quote2, T.quote2 + 0.24, T.quote2 + 0.42, T.unclean, T.spirit1];
  const t0 = T.why + 0.28;   // the card arrives right after "Why?" (no murky empty second)
  const zoom = 1 + 0.05 * clamp((t - t0) / 3.2);
  const cardIn = smooth((t - t0) / 0.25);
  const whyUp = smooth((t - t0) / 0.3);                 // WHY? rises to become the card's heading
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
  const whyPop = pop(t, T.why);
  return (
    <SceneWrapper t={t} seed="u14" light={{color: '#FFD9A0', angle: 125, strength: 0.6}} grade="covenant" particles="dust" vignette={0.25} grain={0.035}>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #4A3A28 0%, #1E160E 75%)'}} />
      <Over>
        <g transform={`translate(540 ${lerp(760, 700, punch)}) scale(${zoom * lerp(0.94, 1, cardIn) * lerp(1, 1.12, punch)}) rotate(-1.2)`} opacity={cardIn}>
          <rect x={-430} y={-330} width={860} height={660} rx={14} fill="#EEE1C2" stroke={INK} strokeWidth={6} />
          <rect x={-410} y={-310} width={820} height={620} rx={8} fill="none" stroke="#B89A66" strokeWidth={3} opacity={0.7} />
          <text x={0} y={-230} textAnchor="middle" fontFamily="'Montserrat', 'Arial Black', sans-serif" fontWeight={800} fontSize={54} fill="#7A2A20" letterSpacing={4}>MARK 3:30</text>
          {row([0, 1, 2, 3], 72, false)}
          {row([4, 5, 6], 92, true)}
          {row([7, 8], 92, true)}
        </g>
        <g transform={`translate(540 ${lerp(820, 290, whyUp)}) scale(${whyPop * lerp(2.2, 1, whyUp)})`}>
          <text x={0} y={0} textAnchor="middle" fontFamily="'Montserrat', 'Arial Black', sans-serif" fontWeight={900} fontSize={88} fill="#FFE08A"
            stroke="#000" strokeWidth={10} paintOrder="stroke" strokeLinejoin="round">WHY?</text>
        </g>
      </Over>
      <FocusVignette strength={0.3} cy={0.42} />
    </SceneWrapper>
  );
};

/* S15 (30.12 → 32.96): "God's Spirit freed a man in front of them..." — WIDE: the freed man celebrating in the light, arms up,
   the crowd glad around him — and the two accusers right there in the gateway, watching it, unmoved */
export const S15: React.FC<ShotProps> = ({t}) => {
  const c = cheer(t, 31.08 - 0.6);
  return (
    <View t={t} preset={DAY} seed="u15" grade="revelation"
      keys={[{t: 31.08, pos: [0.9, 1.5, 6.6], target: [1.75, 1.12, -0.6], fov: 48}, {t: 33.96, pos: [1.0, 1.48, 5.9], target: [1.75, 1.15, -0.6], fov: 47}]}
      people={[...crowd([0.7, 0.0], [[-1, 'joy', 0.45]]),
        jesus({acting: [[-1, 'gentle', 0.7]], turn: 0.5, aim: [0.6, 0.0]}),
        healedMan({acting: [[-1, 'joy', 0.9]], pitch: -0.1, aim: [-0.3, -0.25], hands: c.hands, handShape: {l: 'open', r: 'open'}, freeElbows: true, palmOut: {l: true, r: true},
          pos: [MP[0], 0.04 * Math.max(0, Math.sin((t - 30.46) * 7.5)), MP[2]]}),
        ...helpers([MP[0] - 1.75, 0, MP[2] - 0.35], false, [[-1, 'joy', 0.6]]),
        ...scribes(t, {acting: [[-1, 'stern', 0.7]], aim: [-0.7, 0.02]}, {acting: [[-1, 'stern', 0.6]], aim: [-0.7, 0.02]})]}
      overlay={() => <>
        <Stamp text="MATTHEW 12:28" t={t} at={T.gods} />
        <Label x={540} y={378} text="GOD'S SPIRIT" size={60} color="#FFFFFF" t={t} at={T.gods} />
        <Label x={540} y={452} text="SET HIM FREE" size={62} color="#FFE08A" t={t} at={T.freed} />
      </>} />
  );
};

/* S16 (32.96 → 34.72): "...and they called it the devil's work." — LOW CU: the scribe's finger at the freed man; the label flips */
export const S16: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u16" grade="trial"
    keys={[fr(33.44, SC1H, 1.75, 580, -30, -14, 32), fr(35.28, SC1H, 1.6, 580, -28, -14, 32)]}
    punch={punchAt(t, T.devils, 0.06)}
    people={[{id: 'sc2', look: PHAR, pos: SC2, seed: 42, flip: true, acting: [[-1, 'stern', 0.6]], turn: -0.35, aim: [-0.6, 0.02]},
      {id: 'sc1', look: LEAD, pos: SC1, seed: 41, flip: true, pose: 'pointing', acting: [[-1, 'stern', 0.8]], turn: -0.4, aim: [-0.6, 0.02]}]}
    overlay={() => <>
      <Label x={540} y={378} text="GOD'S WORK" size={58} color="#FFE08A" t={t} at={T.called} until={T.devils - 0.05} />
      <Label x={540} y={378} text="“THE DEVIL'S WORK”" size={64} color="#FF6A5A" t={t} at={T.devils} />
    </>} />
);

/* S17 (34.86 → 38.04): "That's the sin, calling God's work evil." — (a) HIGH wide over the whole courtyard: the freed man and
   Jesus in the light, the accusers in the gateway; (b) on "calling": low, behind the freed man — the scribe across the yard
   points at him; GOD'S WORK over the healed man, EVIL stamped on the accusation */
export const S17: React.FC<ShotProps> = ({t}) => {
  const a = t < T.calling - 0.12;
  const people = [...crowd([0.6, 0.0], [[-1, 'concern', 0.5]]),
    jesus({acting: [[-1, 'conviction', 0.5]], turn: 0.5, aim: [0.6, 0.0]}),
    healedMan({acting: [[-1, 'joy', 0.5]], pitch: -0.05}),
    ...helpers(MP, false, [[-1, 'concern', 0.5]]),
    ...scribes(t, {acting: [[-1, 'stern', 0.75]], pose: a ? undefined : 'pointing', hands: a ? {l: REST.l, r: SCROLL_HAND} : undefined,
      handShape: a ? {l: 'relaxed', r: 'grip'} : undefined, hold: a ? {r: <ScrollHeld a={-82} s={1.25} />} : {l: undefined, r: undefined}},
      {acting: [[-1, 'stern', 0.6]]})];
  return a ? (
    <View t={t} preset={DAY} seed="u17" grade="trial"
      keys={[{t: 34.86, pos: [0.6, 5.2, 5.4], target: [1.2, 0.6, -1.0], fov: 48}, {t: 36.1, pos: [0.65, 4.95, 4.95], target: [1.2, 0.6, -1.0], fov: 47}]}
      people={people}
      overlay={() => <Label x={540} y={330} text="THAT'S THE SIN:" size={66} color="#FFFFFF" t={t} at={T.thats} />} />
  ) : (
    <View t={t} preset={DAY} seed="u17b" grade="trial" punch={punchAt(t, T.evilW, 0.06)}
      keys={[{t: T.calling - 0.12, pos: [1.95, 1.3, 3.5], target: [1.95, 1.12, -0.6], fov: 50}, {t: 38.1, pos: [1.98, 1.28, 3.2], target: [1.98, 1.14, -0.6], fov: 48}]}
      people={people}
      overlay={() => <>
        <Label x={540} y={300} text="CALLING" size={56} color="#FFFFFF" t={t} at={T.calling} />
        <Label x={540} y={374} text="GOD'S WORK" size={66} color="#FFE08A" t={t} at={T.workG} />
        <Label x={540} y={458} text="EVIL" size={84} color="#FF6A5A" t={t} at={T.evilW} />
      </>} />
  );
};

/* S18 (37.76 → 42.66): "It's not one bad word. Call the Healer evil, and you'll never come to be healed." — Jesus offers
   His open hand toward the accusers; on "won't come" they turn their faces away from Him, chins up */
export const S18: React.FC<ShotProps> = ({t}) => {
  const offer = smooth((t - (T.call - 0.3)) / 0.5);
  const away = smooth((t - (T.wont - 0.25)) / 0.45);   // they turn away on "never come"
  return (
    <View t={t} preset={DAY} seed="u18" grade="covenant"
      keys={[{t: 37.77, pos: [1.6, 1.55, 5.0], target: [2.25, 1.2, -0.45], fov: 44}, {t: 39.23, pos: [1.65, 1.54, 4.75], target: [2.25, 1.2, -0.45], fov: 44}, {t: 40.03, pos: [1.7, 1.42, 3.7], target: [2.05, 1.18, -0.6], fov: 40}, {t: 42.93, pos: [1.78, 1.4, 3.45], target: [2.1, 1.18, -0.6], fov: 39}]}
      people={[...crowd([0.6, 0.0], [[-1, 'concern', 0.45]]),
        jesus({pos: [1.55, 0, -0.95], acting: [[-1, 'gentle', 0.6], [T.wont, 'concern', 0.5]], turn: 0.55, aim: [0.7, 0.02],
          hands: {l: REST.l, r: [lerp(104, 190, offer), lerp(-218, -306, offer)]}, handShape: {l: 'relaxed', r: offer > 0.4 ? 'palmUp' : 'relaxed'}}),
        healedMan({pos: [0.75, 0, -1.55], flip: false, turn: 0.45, aim: [0.6, 0.02], acting: [[-1, 'joy', 0.4], [T.wont, 'concern', 0.4]], pitch: -0.02}),
        ...scribes(t,
          {acting: [[-1, 'skepticism', 0.6], [T.wont - 0.3, 'stern', 0.8]], turn: lerp(-0.45, 0.25, away), aim: [lerp(-0.6, 0.45, away), -0.03 * away], pitch: -0.06 * away},
          {acting: [[-1, 'stern', 0.5], [T.wont - 0.3, 'stern', 0.8]], turn: lerp(-0.4, 0.3, smooth((t - T.wont) / 0.45)), aim: [lerp(-0.6, 0.5, smooth((t - T.wont) / 0.45)), 0]})]}
      overlay={() => <>
        <Label x={540} y={378} text="NOT ONE BAD WORD" size={58} color="#FFFFFF" t={t} at={T.its + 0.15} until={T.call - 0.08} />
        <Label x={540} y={378} text="CALL THE HEALER EVIL" size={54} color="#FFFFFF" t={t} at={T.call} />
        <Label x={540} y={448} text="YOU WON'T COME" size={58} color="#FFE08A" t={t} at={T.wont} />
        <Label x={540} y={516} text="TO BE HEALED" size={58} color="#FFE08A" t={t} at={T.healed - 0.1} />
      </>} />
  );
};

/* ================= Peter (Mark 14:66–72 → John 21:15–17) ================= */
const PP: V3 = [1.25, 0, -0.45], PH: V3 = [PP[0], 1.5, PP[2]];
const FIRE: V3 = [0.45, 0, -0.55];
/* S19 (40.88 → 42.92): "Peter lied and cursed." (answers "One curse? One lie?") — night, the high priest's courtyard: the servant girl points at him,
   an officer with a torch and a servant warm themselves at the charcoal fire; Peter shakes his head, hands up — three ✕ */
export const S19: React.FC<ShotProps> = ({t}) => {
  const shake = t > T.lied - 0.1 && t < T.forgiven2 - 0.2 ? Math.sin((t - T.lied) * 13) * 0.14 * Math.min(1, (T.forgiven2 - 0.2 - t) * 2) : 0;
  const point = smooth((t - (T.peter - 0.01)) / 0.3);
  return (
    <View t={t} preset={MOON} seed="u19" grade="grief" particles="embers"
      keys={[{t: 42.66, pos: [0.95, 1.6, 4.5], target: [0.8, 1.12, -1.0], fov: 47}, {t: 44.78, pos: [1.0, 1.56, 3.95], target: [0.82, 1.14, -1.0], fov: 46}]}
      people={[
        {id: 'officer', look: OFFICER, pos: [2.0, 0, -1.7], seed: 27, flip: true, turn: -0.4, aim: [-0.6, 0], acting: [[-1, 'skepticism', 0.5]],
          hands: {l: TORCH_HAND, r: REST.r}, hold: {l: <TorchHeld t={t} seed={5} />}},
        {id: 'serv', look: SERVANT2, pos: [0.85, 0, -1.9], seed: 28, turn: 0.25, aim: [0.5, 0], acting: [[-1, 'curious', 0.6], [T.curses, 'skepticism', 0.6]],
          hands: {l: [-112, -306], r: [112, -306]}, handShape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}},
        {id: 'girl', look: GIRL, pos: [-0.05, 0, -1.05], seed: 26, turn: 0.45, aim: [0.6, 0], acting: [[-1, 'skepticism', 0.6]],
          hands: {l: REST.l, r: [lerp(104, 200, point), lerp(-218, -330, point)]}, handShape: {l: 'relaxed', r: point > 0.4 ? 'point' : 'relaxed'}},
        {id: 'peter', look: PETER, pos: PP, seed: 63, flip: true, turn: -0.35 + shake, aim: [-0.5, 0.05], acting: [[-1, 'fear', 0.7], [T.curses - 0.1, 'fear', 0.95]],
          hands: {l: [-138, -362], r: [142 + 10 * Math.sin(t * 9), -366]}, handShape: {l: 'open', r: 'open'}, palmOut: {l: true, r: true}, freeElbows: true},
      ]}
      overlay={(cam) => {
        const f = project(cam, FIRE), up = project(cam, [FIRE[0], 1, FIRE[2]]);
        return <>
          <CharcoalFire x={f.x} y={f.y} pxm={Math.abs(f.y - up.y)} t={t} />
          <Stamp text="MARK 14:71" t={t} at={T.peter + 0.1} />
          <Label x={540} y={378} text="LIED" size={66} color="#FF6A5A" t={t} at={T.lied} />
          <Label x={540} y={452} text="CURSED" size={66} color="#FF6A5A" t={t} at={T.curses} />
        </>;
      }} />
  );
};

/* S20 (42.92 → 43.72): "Forgiven." — dawn on the shore of Galilee (John 21): a new charcoal fire with fish on it; Jesus' hand on
   Peter's shoulder */
const SHORE_P: PaintedPreset = {...DAWN_J, fog: ['#E8C8A8', '#E8C8A8', '#F0D4B4'], fogNear: 14, fogFar: 60};
export const S20: React.FC<ShotProps> = ({t}) => {
  const J2: V3 = [-0.32, 0, -0.2], P2: V3 = [0.4, 0, -0.15], F2: V3 = [0.05, 0, 0.55];
  return (
    <View t={t} preset={SHORE_P} seed="u20" grade="revelation" set={<GalileeShore />}
      keys={[{t: 44.42, pos: [0.25, 1.2, 4.6], target: [0.05, 1.2, -0.2], fov: 36}, {t: 45.30, pos: [0.22, 1.18, 4.3], target: [0.05, 1.22, -0.2], fov: 35}]}
      people={[
        {id: 'christ', look: CHRIST, holy: true, seed: 61, pos: J2, pose: 'comfort', acting: [[-1, 'gentle', 0.8]], turn: 0.4, aim: [0.5, 0.02], glow: 0.25},
        {id: 'peter', look: PETER, holy: true, pos: P2, seed: 63, flip: true, turn: -0.4, aim: [-0.5, 0], pitch: 0.1, acting: [[-1, 'humility', 0.6], [T.forgiven2 + 0.1, 'awe', 0.6]]},
      ]}
      overlay={(cam) => {
        const f = project(cam, F2), up = project(cam, [F2[0], 1, F2[2]]);
        return <>
          <CharcoalFire x={f.x} y={f.y} pxm={Math.abs(f.y - up.y)} t={t} fish />
          <Stamp text="JOHN 21:17" t={t} at={T.forgiven2} />
          <Label x={540} y={378} text="FORGIVEN" size={74} color="#FFE08A" t={t} at={T.forgiven2} />
        </>;
      }} />
  );
};

/* ================= Paul (1 Timothy 1:13) ================= */
/* S21 (43.72 → 46.2): "Paul blasphemed. Forgiven." — Paul writes it about himself by lamplight */
const PAUL_POS: V3 = [0.0, 0, -0.9];
const LAMP_P: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [-0.55, 0.45, 0.65]};
export const S21: React.FC<ShotProps> = ({t}) => {
  const keys: Cam3Key[] = [{t: 45.16, pos: [0.95, 1.55, 1.75], target: [0.05, 1.05, -0.9], fov: 38}, {t: 47.74, pos: [0.78, 1.5, 1.42], target: [0.05, 1.08, -0.9], fov: 37}];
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
    handShape: {l: 'open' as const, r: 'pinch' as const}, light: cl, formLight: true as const, bounce: '#8A6A48', elbowsAtSides: true, roundShoulders: true};
  const lamp = project(cam, LAMP_POS(PAUL_POS[0], PAUL_POS[2]));
  const lup = project(cam, [LAMP_POS(PAUL_POS[0], PAUL_POS[2])[0], 1 + LAMP_POS(PAUL_POS[0], PAUL_POS[2])[1], PAUL_POS[2] + 0.18]);
  const pxm = Math.abs(lamp.y - lup.y);
  const nx = lamp.x + 0.08 * pxm, ny = lamp.y - 0.02 * pxm;   // the flame burns at the NOZZLE, not in the middle of the lamp
  const fl = 0.85 + Math.sin(t * 17) * 0.06 + Math.sin(t * 31) * 0.04;
  return (
    <Wrap t={t} seed="u21" grade="covenant" light={cl}>
      <Stylized3DEnvironment t={t} camera={cam3} light={PL.light} set={<PaintedWorld preset={LAMP_P} t={t}><PaulRoomSet /></PaintedWorld>}
        characters={[{id: 'paul', pos: PAUL_POS, noShadow: true, render: () => <CharacterRig {...common} layer="body" feetHidden />}]}
        foreground={<PaintedWorld preset={LAMP_P} t={t}><PaulDesk px={PAUL_POS[0]} pz={PAUL_POS[2]} /></PaintedWorld>} />
      <Over>
        <CharacterRig {...common} layer="arms" feetHidden hold={{r: <ReedPenHeld s={2.2} />}} />
        <LampGlow x={nx} y={ny} r={2.2 * pxm} t={t} o={0.3} />
        <path d={`M ${nx - 0.025 * pxm} ${ny} Q ${nx} ${ny - 0.11 * pxm * fl} ${nx + 0.025 * pxm} ${ny} Z`} fill="#FFD27A" stroke="#E07A2A" strokeWidth={Math.max(1.5, 0.008 * pxm)} />
        <Stamp text="1 TIMOTHY 1:13" t={t} at={T.paul} />
        <Label x={540} y={378} text="“I WAS A BLASPHEMER”" size={54} color="#FFFFFF" t={t} at={T.blasphemer} />
        <Label x={540} y={452} text="FORGIVEN" size={70} color="#FFE08A" t={t} at={T.forgiven3} />
      </Over>
    </Wrap>
  );
};

/* S22 (46.2 → 47.48): "Afraid you've done it? Then you haven't." — back to the believer: he looks up from the pew, afraid; on "haven't" relief */
export const S22: React.FC<ShotProps> = ({t}) => {
  const up = smooth((t - (T.afraid0 + 0.1)) / 0.5);
  return (
    <View t={t} preset={CH_P} seed="u22" grade="grief" {...church(true)}
      keys={[fr(47.10, BH, 2.35, 560, 20, 4, 30), fr(49.6, BH, 2.15, 560, 18, 4, 30)]}
      overlay={() => <><Stamp text="JOHN 6:37" t={t} at={T.then} /><Label x={540} y={378} text="THEN YOU HAVEN'T" size={64} color="#FFE08A" t={t} at={T.then} /></>}
      people={[...PEWFOLK, believer({acting: [[-1, 'grief', 0.5], [T.afraid0 + 0.1, 'fear', 0.55], [T.havent - 0.1, 'relief', 0.65]], pitch: lerp(0.4, 0.02, up), aim: [lerp(0, 0.1, up), lerp(0.8, 0.02, up)], turn: lerp(-0.12, 0.05, up)})]} />
  );
};

/* ================= the men He warned ================= */
/* S23 (47.48 → 50.36): "The men Jesus warned weren't afraid." — the two, calm and sure, turn and walk out of the gate */
export const S23: React.FC<ShotProps> = ({t}) => {
  const t0 = T.afraid - 0.25;
  const go = smooth((t - (t0 + 0.4)) / 1.6);
  const walking = t > t0 + 0.4;
  // turn around over ~0.4 s (through a front view), never a one-frame flip
  const tk = smooth((t - t0) / 0.4);
  const facing = {flip: tk < 0.5, turn: tk < 0.5 ? -0.3 * (1 - 2 * tk) : 0.3 * (2 * tk - 1), aim: [lerp(-0.4, 0.3, tk), 0] as [number, number]};
  return (
    <View t={t} preset={DAY} seed="u23" grade="trial"
      keys={[{t: 49.52, pos: [1.2, 1.6, 4.8], target: [3.35, 1.2, -0.45], fov: 42}, {t: 52.44, pos: [1.38, 1.58, 4.45], target: [3.6, 1.22, -0.45], fov: 41}]}
      people={scribes(t,
        {acting: [[-1, 'calm', 0.8]], pos: [lerp(SC1[0], 3.95, go), 0, SC1[2]], walking, walkSpeed: 0.6, ...facing},
        {acting: [[-1, 'calm', 0.7]], pos: [lerp(SC2[0], 4.25, go), 0, SC2[2]], walking, walkSpeed: 0.6, ...facing})}
    />
  );
};

/* S24 (52.12 → end): "They were certain Jesus was evil." — CU of the lead scribe at the gate: settled, chin up; on "Jesus" his
   eyes go to Him; on "evil" a slow push. Cut 0.4 s after, whip into frame 0 */
export const S24: React.FC<ShotProps> = ({t}) => {
  const lookJ = smooth((t - (T.jesusE - 0.1)) / 0.3);
  return (
    <View t={t} preset={DAY} seed="u24" grade="trial" punch={1 + 0.05 * ramp(t, T.evilE - 0.1, 0.5)}
      keys={[fr(51.74, SC1H, 2.0, 690, -24, -6, 30), fr(54.32, SC1H, 1.8, 690, -22, -6, 30)]}
      people={[{id: 'sc1', look: LEAD, pos: SC1, seed: 41, flip: true, turn: lerp(-0.25, -0.42, lookJ), aim: [lerp(-0.3, -0.7, lookJ), -0.02], pitch: -0.08,
        acting: [[-1, 'conviction', 0.45], [T.evilE - 0.1, 'stern', 0.7]],
        hands: {l: REST.l, r: SCROLL_HAND}, handShape: {l: 'relaxed', r: 'grip'}, hold: {r: <ScrollHeld a={-82} s={1.25} />}}]} />
  );
};
