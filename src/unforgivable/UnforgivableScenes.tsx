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
          feetHidden={!!w.clipUp || w.layer === 'body'} layer={w.layer} light={cl} formLight bounce={bounce} autoPose={false} />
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
const manAt = (t: number): {pos: V3; k: number} => {
  const k = smooth((t - 7.2) / (8.95 - 7.2));
  return {pos: [lerp(MAN_FROM[0], MP[0], k), 0, lerp(MAN_FROM[2], MP[2], k)], k};
};
const helpers = (pos: V3, walking: boolean, acting: RigP['acting'] = [[-1, 'concern', 0.6]]): Who[] => [
  {id: 'h1', look: HELPER_A, seed: 32, pos: [pos[0] + 0.5, 0, pos[2] + 0.45], flip: true, walking, walkSpeed: 0.75, acting, turn: -0.4, aim: [-0.6, 0],
  },
  {id: 'h2', look: HELPER_B, seed: 33, pos: [pos[0] + 0.15, 0, pos[2] - 0.55], flip: true, walking, walkSpeed: 0.75, acting, turn: -0.4, aim: [-0.6, 0]},
];
/* S5 (7.1 → 9.0): "A man is brought to Jesus:" — WIDE, a little high: two friends lead him in through the gate (he holds
   one friend's arm: he cannot see); the crowd turns to look */
export const S5: React.FC<ShotProps> = ({t}) => {
  const {pos, k} = manAt(t);
  const walking = k > 0.01 && k < 0.99;
  return (
    <View t={t} preset={DAY} seed="u5" grade="neutral"
      keys={[{t: 7.1, pos: [0.3, 2.3, 5.6], target: [1.35, 0.95, -1.0], fov: 46}, {t: 9.1, pos: [0.22, 2.18, 5.15], target: [1.05, 1.0, -1.12], fov: 45}]}
      people={[...crowd([0.6, 0.02], [[-1, 'curious', 0.6]]),
        jesus({turn: 0.5, aim: [0.6, 0.0], acting: [[-1, 'calm'], [8.4, 'conviction', 0.35]]}),
        healedMan({pos, walking, walkSpeed: 0.75, eyesClosed: 1, acting: [[-1, 'fear', 0.55]], pitch: 0.1,
          hands: {l: [-150, -300], r: REST.r}, handShape: {l: 'grip', r: 'relaxed'}}),
        ...helpers(pos, walking),
      ]}
      overlay={() => <Stamp text="MATTHEW 12:22" t={t} at={T.man1 + 0.1} />} />
  );
};

/* S6 (9.0 → 11.4): "demon-possessed, blind, mute." — MCU of the man, eyes shut, tormented (a shiver, head pulled down,
   a cold shadow around him); the three words stack */
export const S6: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u6" grade="grief"
    keys={[fr(9.0, MH, 2.5, 700, -32, -3, 32), fr(11.5, MH, 2.25, 700, -30, -3, 32)]}
    people={[healedMan({eyesClosed: 1, acting: [[-1, 'fear', 0.8], [T.mute, 'grief', 0.7]], pitch: 0.16, tilt: -4 + Math.sin(t * 5) * 1.5,
      hands: {l: [-92, -300], r: [96, -296]}, handShape: {l: 'fist', r: 'fist'}}),
      ...helpers(MP, false)]}
    overlay={() => <>
      <defs><radialGradient id="u6sh" cx="50%" cy="40%" r="60%"><stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#0A0E18" stopOpacity={0.55} /></radialGradient></defs>
      <rect width={1080} height={1920} fill="url(#u6sh)" opacity={ramp(t, T.demon - 0.1, 0.4)} />
      <Label x={540} y={250} text="DEMON-POSSESSED" size={56} color="#FFFFFF" t={t} at={T.demon} />
      <Label x={540} y={318} text="BLIND" size={56} color="#FFE08A" t={t} at={T.blind} />
      <Label x={540} y={386} text="MUTE" size={56} color="#FFE08A" t={t} at={T.mute} />
    </>} />
);

/* S7 (11.4 → 12.74): "Jesus heals him." — over the man's shoulder to Jesus; one hand rises toward him, palm out */
export const S7: React.FC<ShotProps> = ({t}) => {
  const give = smooth((t - (T.heals - 0.35)) / 0.45);
  return (
    <View t={t} preset={DAY} seed="u7" grade="revelation"
      keys={[{t: 11.4, pos: [-1.55, 1.6, 2.7], target: [0.4, 1.32, -1.6], fov: 46}, {t: 12.8, pos: [-1.32, 1.58, 2.32], target: [0.4, 1.34, -1.6], fov: 45}]}
      people={[...crowd([0.6, 0.02], [[-1, 'curious', 0.6], [T.heals, 'awe', 0.5]]),
        jesus({acting: [[-1, 'calm'], [T.heals - 0.2, 'gentle', 0.8]], turn: 0.4, aim: [0.4, 0.02], glow: 0.35 * give,
          hands: {l: REST.l, r: [lerp(104, 168, give), lerp(-218, -300, give)]}, handShape: {l: 'relaxed', r: give > 0.4 ? 'open' : 'relaxed'}}),
        healedMan({eyesClosed: 1, acting: [[-1, 'fear', 0.5]]})]} />
  );
};

/* the freed man's celebration: hands rise from his chest to above his head, a small bounce on each pump (joy, not a pose) */
const cheer = (t: number, t0: number): {hands: {l: [number, number]; r: [number, number]}; k: number} => {
  const k = smooth((t - t0) / 0.5);
  const pump = k * Math.max(0, Math.sin((t - t0) * 7.5)) * 22;
  return {k, hands: {l: [lerp(-104, -168, k), lerp(-218, -628, k) + pump], r: [lerp(104, 170, k), lerp(-218, -640, k) + pump * 0.8]}};
};
/* S8 (12.74 → 14.62): "He sees. He speaks." — CU: his eyes open on "sees", wonder; his first word on "speaks"; then the
   joy breaks out — his hands start to rise */
export const S8: React.FC<ShotProps> = ({t}) => {
  const open = smooth((t - (T.sees - 0.08)) / 0.18);
  const speak = t >= T.speaks - 0.02 && t < T.speaks + 0.55;
  const vis = speak ? (['B', 'C', 'D', 'C', 'B'] as const)[Math.floor((t - T.speaks) * 9) % 5] : 'X';
  const c = cheer(t, T.speaks + 0.3);
  return (
    <View t={t} preset={DAY} seed="u8" grade="revelation"
      keys={[fr(12.74, MH, 1.9, 680, -34, -2, 30), fr(14.7, MH, 2.15, 700, -32, -2, 30)]}
      punch={punchAt(t, T.sees, 0.05)}
      people={[healedMan({eyesClosed: 1 - open, acting: [[-1, 'fear', 0.4], [T.sees, 'awe', 0.9], [T.speaks + 0.2, 'joy', 0.85]],
        pitch: lerp(0.12, -0.12 * c.k - 0.04, open), viseme: vis, hands: c.k > 0.01 ? c.hands : {l: [-92, -300], r: [96, -296]},
        handShape: c.k > 0.01 ? {l: 'open', r: 'open'} : {l: 'fist', r: 'fist'}, freeElbows: true})]} />
  );
};

/* ================= the accusation (Matthew 12:24 · Mark 3:22) ================= */
/* S9 (14.62 → 16.02): "But the Pharisees say:" — LOW: a scribe from Jerusalem and a Pharisee in the gateway, unmoved,
   the freed man's joy out of focus beside them */
export const S9: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u9" grade="trial"
    keys={[{t: 14.62, pos: [0.9, 0.65, 3.2], target: [3.0, 1.42, -0.1], fov: 42}, {t: 16.1, pos: [1.05, 0.63, 2.9], target: [3.0, 1.46, -0.1], fov: 41}]}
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
    keys={[fr(16.02, SC1H, 2.6, 690, -34, -7, 32), fr(18.6, SC1H, 2.3, 690, -31, -7, 32)]}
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
    keys={[{t: 18.54, pos: [3.9, 2.4, 2.6], target: [-0.25, 1.3, -1.9], fov: 30}, {t: 21.4, pos: [3.6, 2.32, 2.3], target: [-0.25, 1.33, -1.9], fov: 28.5}]}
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
    keys={[fr(21.3, JH, 2.3, 690, 38, -9, 32), fr(23.15, JH, 2.15, 690, 35, -9, 32)]}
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
    keys={[fr(23.08, JH, 1.7, 640, 16, -2, 30), fr(26.5, JH, 1.45, 640, 14, -2, 30)]}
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
  const t0 = T.saidQ - 0.2;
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
  const c = cheer(t, 30.12 - 0.6);
  return (
    <View t={t} preset={DAY} seed="u15" grade="revelation"
      keys={[{t: 30.12, pos: [0.9, 1.5, 6.6], target: [1.75, 1.12, -0.6], fov: 48}, {t: 33.0, pos: [1.0, 1.48, 5.9], target: [1.75, 1.15, -0.6], fov: 47}]}
      people={[...crowd([0.7, 0.0], [[-1, 'joy', 0.45]]),
        jesus({acting: [[-1, 'gentle', 0.7]], turn: 0.5, aim: [0.6, 0.0]}),
        healedMan({acting: [[-1, 'joy', 0.9]], pitch: -0.1, aim: [-0.3, -0.25], hands: c.hands, handShape: {l: 'open', r: 'open'}, freeElbows: true,
          pos: [MP[0], 0.04 * Math.max(0, Math.sin((t - 29.5) * 7.5)), MP[2]]}),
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
    keys={[fr(32.96, SC1H, 1.75, 580, -30, -14, 32), fr(34.8, SC1H, 1.6, 580, -28, -14, 32)]}
    punch={punchAt(t, T.devils, 0.06)}
    people={[{id: 'sc2', look: PHAR, pos: SC2, seed: 42, flip: true, acting: [[-1, 'stern', 0.6]], turn: -0.35, aim: [-0.6, 0.02]},
      {id: 'sc1', look: LEAD, pos: SC1, seed: 41, flip: true, pose: 'pointing', acting: [[-1, 'stern', 0.8]], turn: -0.4, aim: [-0.6, 0.02]}]}
    overlay={() => <>
      <Label x={540} y={378} text="GOD'S WORK" size={58} color="#FFE08A" t={t} at={T.called} until={T.devils - 0.05} />
      <Label x={540} y={378} text="“THE DEVIL'S WORK”" size={64} color="#FF6A5A" t={t} at={T.devils} />
    </>} />
);

/* S17 (34.72 → 35.84): "That's the sin." — HIGH wide over the whole courtyard: the healed man and Jesus in the light, the
   accusers in the gateway; the sin spelled out */
export const S17: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u17" grade="trial"
    keys={[{t: 34.72, pos: [0.6, 5.2, 5.4], target: [1.2, 0.6, -1.0], fov: 48}, {t: 35.9, pos: [0.65, 5.0, 5.0], target: [1.2, 0.6, -1.0], fov: 47}]}
    people={[...crowd([0.6, 0.0], [[-1, 'concern', 0.5]]),
      jesus({acting: [[-1, 'conviction', 0.5]], turn: 0.5, aim: [0.6, 0.0]}),
      healedMan({acting: [[-1, 'joy', 0.5]], pitch: -0.05}),
      ...helpers(MP, false, [[-1, 'concern', 0.5]]),
      ...scribes(t, {acting: [[-1, 'stern', 0.7]]}, {acting: [[-1, 'stern', 0.6]]})]}
    overlay={() => <>
      <Label x={540} y={300} text="THAT'S THE SIN:" size={58} color="#FFFFFF" t={t} at={T.thats} />
      <Label x={540} y={378} text="CALLING GOD'S WORK" size={56} color="#FFE08A" t={t} at={T.thats + 0.18} />
      <Label x={540} y={448} text="THE DEVIL'S" size={62} color="#FF6A5A" t={t} at={T.thats + 0.34} />
    </>} />
);

/* S18 (35.84 → 40.88): "Early Christians explained it: call the Healer evil, and you won't come to be healed." — Jesus offers
   His open hand toward the accusers; on "won't come" they turn their faces away from Him, chins up */
export const S18: React.FC<ShotProps> = ({t}) => {
  const offer = smooth((t - (T.call - 0.3)) / 0.5);
  const away = smooth((t - (T.wont - 0.2)) / 0.45);
  return (
    <View t={t} preset={DAY} seed="u18" grade="covenant"
      keys={[{t: 35.84, pos: [1.6, 1.55, 5.0], target: [2.25, 1.2, -0.45], fov: 44}, {t: 37.3, pos: [1.65, 1.54, 4.75], target: [2.25, 1.2, -0.45], fov: 44}, {t: 38.1, pos: [1.7, 1.42, 3.7], target: [2.05, 1.18, -0.6], fov: 40}, {t: 41.0, pos: [1.78, 1.4, 3.45], target: [2.1, 1.18, -0.6], fov: 39}]}
      people={[...crowd([0.6, 0.0], [[-1, 'concern', 0.45]]),
        jesus({pos: [1.55, 0, -0.95], acting: [[-1, 'gentle', 0.6], [T.wont, 'concern', 0.5]], turn: 0.55, aim: [0.7, 0.02],
          hands: {l: REST.l, r: [lerp(104, 190, offer), lerp(-218, -306, offer)]}, handShape: {l: 'relaxed', r: offer > 0.4 ? 'palmUp' : 'relaxed'}}),
        healedMan({pos: [0.75, 0, -1.55], flip: false, turn: 0.45, aim: [0.6, 0.02], acting: [[-1, 'joy', 0.4], [T.wont, 'concern', 0.4]], pitch: -0.02}),
        ...scribes(t,
          {acting: [[-1, 'skepticism', 0.6], [T.wont - 0.1, 'stern', 0.8]], turn: lerp(-0.45, 0.25, away), aim: [lerp(-0.6, 0.45, away), -0.03 * away], pitch: -0.06 * away},
          {acting: [[-1, 'stern', 0.5], [T.wont - 0.1, 'stern', 0.8]], turn: lerp(-0.4, 0.3, smooth((t - T.wont) / 0.45)), aim: [lerp(-0.6, 0.5, smooth((t - T.wont) / 0.45)), 0]})]}
      overlay={() => <>
        <Stamp text="EARLY CHRISTIANS:" t={t} at={T.early} />
        <Label x={540} y={378} text="CALL THE HEALER EVIL" size={54} color="#FFFFFF" t={t} at={T.call} />
        <Label x={540} y={448} text="YOU WON'T COME" size={58} color="#FFE08A" t={t} at={T.wont} />
        <Label x={540} y={516} text="TO BE HEALED" size={58} color="#FFE08A" t={t} at={T.healed - 0.1} />
      </>} />
  );
};

/* ================= Peter (Mark 14:66–72 → John 21:15–17) ================= */
const PP: V3 = [1.25, 0, -0.45], PH: V3 = [PP[0], 1.5, PP[2]];
const FIRE: V3 = [0.45, 0, -0.55];
/* S19 (40.88 → 42.92): "Peter denied Him with curses." — night, the high priest's courtyard: the servant girl points at him,
   an officer with a torch and a servant warm themselves at the charcoal fire; Peter shakes his head, hands up — three ✕ */
export const S19: React.FC<ShotProps> = ({t}) => {
  const shake = t > T.denied - 0.1 && t < T.forgiven2 - 0.2 ? Math.sin((t - T.denied) * 13) * 0.14 * Math.min(1, (T.forgiven2 - 0.2 - t) * 2) : 0;
  const point = smooth((t - (40.88 + 0.05)) / 0.3);
  return (
    <View t={t} preset={MOON} seed="u19" grade="grief" particles="embers"
      keys={[{t: 40.88, pos: [0.95, 1.6, 4.5], target: [0.8, 1.12, -1.0], fov: 47}, {t: 43.0, pos: [1.0, 1.56, 3.95], target: [0.82, 1.14, -1.0], fov: 46}]}
      people={[
        {id: 'officer', look: OFFICER, pos: [2.0, 0, -1.7], seed: 27, flip: true, turn: -0.4, aim: [-0.6, 0], acting: [[-1, 'skepticism', 0.5]],
          hands: {l: TORCH_HAND, r: REST.r}, hold: {l: <TorchHeld t={t} seed={5} />}},
        {id: 'serv', look: SERVANT2, pos: [0.85, 0, -1.9], seed: 28, turn: 0.25, aim: [0.5, 0], acting: [[-1, 'curious', 0.6], [T.curses, 'skepticism', 0.6]],
          hands: {l: [-110, -300], r: [110, -300]}, handShape: {l: 'open', r: 'open'}},
        {id: 'girl', look: GIRL, pos: [-0.05, 0, -1.05], seed: 26, turn: 0.45, aim: [0.6, 0], acting: [[-1, 'skepticism', 0.6]],
          hands: {l: REST.l, r: [lerp(104, 236, point), lerp(-218, -330, point)]}, handShape: {l: 'relaxed', r: point > 0.4 ? 'point' : 'relaxed'}},
        {id: 'peter', look: PETER, pos: PP, seed: 63, flip: true, turn: -0.35 + shake, aim: [-0.5, 0.05], acting: [[-1, 'fear', 0.7], [T.curses - 0.1, 'shock', 0.5], [T.curses + 0.4, 'fear', 0.8]],
          hands: {l: [-120, -300], r: [120, -300]}, handShape: {l: 'open', r: 'open'}},
      ]}
      overlay={(cam) => {
        const f = project(cam, FIRE), up = project(cam, [FIRE[0], 1, FIRE[2]]);
        return <>
          <CharcoalFire x={f.x} y={f.y} pxm={Math.abs(f.y - up.y)} t={t} />
          <Stamp text="MARK 14:71" t={t} at={T.peter + 0.1} />
          {[0, 1, 2].map((i) => <Label key={i} x={400 + i * 140} y={380} text="✕" size={86} color="#FF6A5A" t={t} at={T.denied + i * 0.3} />)}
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
      keys={[{t: 42.92, pos: [0.25, 1.2, 4.6], target: [0.05, 1.2, -0.2], fov: 36}, {t: 43.8, pos: [0.22, 1.18, 4.3], target: [0.05, 1.22, -0.2], fov: 35}]}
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
/* S21 (43.72 → 46.2): "Paul, a blasphemer. Forgiven." — Paul writes it about himself by lamplight */
const PAUL_POS: V3 = [0.0, 0, -0.9];
const LAMP_P: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [-0.55, 0.45, 0.65]};
export const S21: React.FC<ShotProps> = ({t}) => {
  const keys: Cam3Key[] = [{t: 43.72, pos: [0.95, 1.55, 1.75], target: [0.05, 1.05, -0.9], fov: 38}, {t: 46.3, pos: [0.78, 1.5, 1.42], target: [0.05, 1.08, -0.9], fov: 37}];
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

/* S22 (46.2 → 47.48): "Afraid you've done it?" — back to the believer: he looks up from the pew, still afraid */
export const S22: React.FC<ShotProps> = ({t}) => {
  const up = smooth((t - (T.afraid0 + 0.1)) / 0.5);
  return (
    <View t={t} preset={CH_P} seed="u22" grade="grief" {...church(true)}
      keys={[fr(46.2, BH, 1.95, 600, 20, 4, 30), fr(47.55, BH, 1.8, 600, 18, 4, 30)]}
      people={[...PEWFOLK, believer({acting: [[-1, 'grief', 0.5], [T.doneIt - 0.1, 'fear', 0.55]], pitch: lerp(0.4, 0.02, up), aim: [lerp(0, 0.1, up), lerp(0.8, 0.02, up)], turn: lerp(-0.12, 0.05, up)})]} />
  );
};

/* ================= the men He warned ================= */
/* S23 (47.48 → 50.36): "The men Jesus warned weren't afraid at all." — the two, calm and sure, turn and walk out of the gate */
export const S23: React.FC<ShotProps> = ({t}) => {
  const t0 = T.afraid - 0.25;
  const go = smooth((t - (t0 + 0.4)) / 1.6);
  const walking = t > t0 + 0.4;
  // turn around over ~0.4 s (through a front view), never a one-frame flip
  const tk = smooth((t - t0) / 0.4);
  const facing = {flip: tk < 0.5, turn: tk < 0.5 ? -0.3 * (1 - 2 * tk) : 0.3 * (2 * tk - 1), aim: [lerp(-0.4, 0.3, tk), 0] as [number, number]};
  return (
    <View t={t} preset={DAY} seed="u23" grade="trial"
      keys={[{t: 47.48, pos: [1.2, 1.6, 4.8], target: [3.35, 1.2, -0.45], fov: 42}, {t: 50.4, pos: [1.38, 1.58, 4.45], target: [3.6, 1.22, -0.45], fov: 41}]}
      people={scribes(t,
        {acting: [[-1, 'calm', 0.8]], pos: [lerp(SC1[0], 3.95, go), 0, SC1[2]], walking, walkSpeed: 0.6, ...facing},
        {acting: [[-1, 'calm', 0.7]], pos: [lerp(SC2[0], 4.25, go), 0, SC2[2]], walking, walkSpeed: 0.6, ...facing})}
    />
  );
};

/* S24 (50.36 → end): "They were certain." — CU of the lead scribe at the gate: settled, chin up. Cut 0.4 s after, whip into frame 0 */
export const S24: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DAY} seed="u24" grade="trial"
    keys={[fr(50.36, SC1H, 2.0, 690, -24, -6, 30), fr(51.9, SC1H, 1.82, 690, -22, -6, 30)]}
    people={[{id: 'sc1', look: LEAD, pos: SC1, seed: 41, flip: true, turn: -0.25, aim: [-0.3, -0.02], pitch: -0.08, acting: [[-1, 'conviction', 0.45]],
      hands: {l: REST.l, r: SCROLL_HAND}, handShape: {l: 'relaxed', r: 'grip'}, hold: {r: <ScrollHeld a={-82} s={1.25} />}}]} />
);
