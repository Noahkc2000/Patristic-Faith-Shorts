/* "Is hell everlasting fire?" — the shots. Stylized toon 3D sets with 2D CharacterRig people (Mount of Olives, Daniel's room,
   Basil's basilica) and crisp 2D inserts (Matthew page, word card, hourglass, Daniel's vision, Hebrews papyrus, one flame).
   Story: in one discourse (Matthew 24–25, on the Mount of Olives) Jesus calls hell "outer darkness" (25:30) and "eternal fire"
   (25:41). Fire gives light — so which? Forever? "eternal punishment … eternal life" (25:46), the same word. Where does that fire
   come from? Daniel 7:10, Hebrews 12:29. Basil (Homily on Psalm 28/29:7): fire has two powers, God divides them — the light for
   the saved, the burning with no light for the lost: fire AND darkness. It was prepared for the devil and his angels (25:41);
   the kingdom was prepared for you (25:34). Christ is `holy` (reverence guard); no halos; no figure of the Father.
   Mouths: only Jesus', only on His quote (jesusLip). Word times: hellTimes.ts. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {CharacterRig} from '../engine/CharacterRig';
import {GradeName} from '../engine/SceneWrapper';
import {Cam3Key, Char3, Stylized3DEnvironment, V3, camAt, makeCamera, project} from '../engine/Stylized3DEnvironment';
import {PaintedPreset, PaintedWorld, paintedCharLight, paintedRig, PAINTED_PRESETS} from '../engine/PaintedLight';
import {Look, withCleanBeard} from '../characters/Person';
import {CHRIST as CHRIST_BASE, BASIL as BASIL_BASE, LAYMAN_4C, WOMAN_4C} from '../characters/cast';
import {PETER_GOSPEL, FISHERMAN} from '../lore/loreCast';
import {JOHN_APOSTLE} from '../god/GodProps';
import {TempleFar} from '../figtree/FigProps';
import {HerodianLamp, LampGlow} from '../props/Period1st';
import {Label, Over, Stamp, Wrap, clamp, fr, lerp, punchAt, ramp, smooth} from '../joseph/JosephScenes';
import {Basilica, BAS, DAN, DanielRoom, OL, OlivesSet, olivesH} from './HellSets';
import {Boulder} from '../trinity/TrinityNature';
import {Callout, CodexPage, FireWall, Hourglass, INK, FONT, Line, OneFlame, Papyrus, Prepared, SERIF, Shadows, ThroneVision, WordCard, mixC} from './HellProps';
import {ShotProps, T, jesusLip} from './hellTimes';

const R = (l: Look): Look => ({...l, hairReal: true} as Look);   // real hair on everyone (never box hair)

/* ---------------- cast (docs/hell/research.md "Casting") ---------------- */
export const CHRIST: Look = R(withCleanBeard(CHRIST_BASE));
/** Mark 13:3 — Peter, James, John and Andrew asked Him privately: Galilean fishermen in natural wool, mantles, short hair */
export const PETER: Look = R(withCleanBeard(PETER_GOSPEL));
export const JOHN: Look = R(withCleanBeard({...JOHN_APOSTLE} as Look));
const ANDREW: Look = R(withCleanBeard({...FISHERMAN, sleeves: 'normal', short: false, robe: '#9A8664', robeShade: '#7A6848', sleeveColor: '#9A8664',
  himation: '#6A5A44', hair: '#3A2A1C', beardColor: '#3A2A1C', beard: 'medium'} as Look));
const JAMES: Look = R(withCleanBeard({...FISHERMAN, sleeves: 'normal', short: false, robe: '#7A6A58', robeShade: '#5E5040', sleeveColor: '#7A6A58',
  himation: '#8A5A3A', hair: '#2A1E14', beardColor: '#2A1E14', face: {eyeShape: 'almond', eyeGap: 44, nose: 'long', stache: 'full'}} as Look));
/** Daniel in Babylon (Daniel 7:1, first year of Belshazzar ≈ 553 BC; taken in 605 BC as a youth → about 65–70): grey hair and
    beard, a plain linen night tunic, bare head — never a halo */
export const DANIEL: Look = R(withCleanBeard({skin: '#C8946A', skinShade: '#A8764E', robe: '#E4DAC2', robeShade: '#C8BCA0', sleeves: 'normal', sleeveColor: '#E4DAC2',
  belt: '#8A7456', hair: '#B8B2A8', hairStyle: 'bob', beard: 'long', beardColor: '#C4BEB4', feet: '#6A4E34',
  face: {eyeShape: 'deep', eyeGap: 44, nose: 'long', stache: 'full', brow: 1.0, blush: 0, hollowSoft: true}} as Look));
/** Basil of Caesarea (bishop 370–379), as remembered: tall and thin, full dark hair, long dark pointed beard; a PLAIN
    phelonion over a white tunic, the white omophorion with crosses; bare-headed (no mitre in the 4th century) */
export const BASIL: Look = R(withCleanBeard({...BASIL_BASE, bishopPattern: 'plain', robe: '#F0EADC', robeShade: '#D8D0BE', phelonion: '#7A2A22',
  sleeveColor: '#F0EADC', build: 0.88, halo: false} as Look));
export const LISTENERS: Look[] = [R(withCleanBeard(LAYMAN_4C)), WOMAN_4C, R(withCleanBeard({...LAYMAN_4C, robe: '#9A8466', robeShade: '#7A6648', hair: '#5A4636', beardColor: '#5A4636'} as Look)),
  {...WOMAN_4C, robe: '#8A5A4A', robeShade: '#6A4436', headColor: '#B8A88A', headShade: '#988868'} as Look];
/** "the saved" / "the lost": timeless figures (no era markers) — calm joy in the light; turned away and unlit, no pain shown */
const SAVED: Look = {skin: '#D6A47C', skinShade: '#B8865E', robe: '#E8DCC0', robeShade: '#CCBE9E', sleeves: 'normal', sleeveColor: '#E8DCC0', belt: '#B8A27A',
  head: 'mantle', headColor: '#C8B48E', headShade: '#A8946E', beard: 'none', face: {eyeScale: 1.0, nose: 'button', brow: 0.9, smile: 0.5}} as Look;
const LOST: Look = R(withCleanBeard({skin: '#B8865E', skinShade: '#986A44', robe: '#5A4E42', robeShade: '#443A30', sleeves: 'normal', sleeveColor: '#5A4E42',
  belt: '#3A3028', hair: '#2A2018', hairStyle: 'short', beard: 'short', beardColor: '#2A2018', feet: '#3A2A1E'} as Look));

/* ---------------- light keys ---------------- */
/** dusk on the Mount of Olives: the low sun is in the WEST (over the Temple, behind the camera when we face Jesus) */
export const DUSK: PaintedPreset = {...PAINTED_PRESETS.golden, keyColor: '#F4A86A', keyI: 2.3, keyDir: [0.25, 0.24, 0.94],
  fog: ['#5A4A62', '#7A5E6A', '#A8786A'], fogNear: 9, fogFar: 46, bg: '#5A4A62', hemiSky: '#6A6A9A', hemiGround: '#5A4636', rim: 0.45};
const NIGHT_D: PaintedPreset = {...PAINTED_PRESETS.lamp, keyColor: '#FFB070', keyI: 1.9, keyDir: [0.1, 0.35, 0.95], fog: ['#2A1E16', '#22180F', '#1A120C']};
const CHURCH4: PaintedPreset = {...PAINTED_PRESETS.temple, keyColor: '#FFD7A0', keyI: 2.4, keyDir: [-0.4, 0.62, 0.68], fog: ['#7A6650', '#8A745A', '#A08A6C'], fogNear: 7, fogFar: 30};

/* ---------------- positions ---------------- */
const SIT = 0.46;   // metres a standing figure is lowered to sit on the rock / the ground
const gy = (p: V3) => olivesH(p[0], p[2]);
const seated = (p: V3, drop = SIT): V3 => [p[0], gy(p) - drop, p[2]];
export const JP: V3 = [OL.christ[0], olivesH(0, 0) - SIT + 0.12, OL.christ[2]];   // on the outcrop
export const JH: V3 = [JP[0], JP[1] + 1.5, JP[2]];
const PP = seated(OL.peter, 0.62), PH: V3 = [PP[0], PP[1] + 1.5, PP[2]];
const JNP = seated(OL.john, 0.62), JNH: V3 = [JNP[0], JNP[1] + 1.5, JNP[2]];

/* ---------------- people ---------------- */
type RigP = React.ComponentProps<typeof CharacterRig>;
type Who = {
  id: string; look: Look; pos: V3; seed: number; holy?: boolean; flip?: boolean; back?: boolean;
  acting?: RigP['acting']; pose?: RigP['pose']; hands?: RigP['hands']; handShape?: RigP['handShape'];
  turn?: number; aim?: [number, number]; pitch?: number; tilt?: number; eyesClosed?: number; viseme?: string;
  clipUp?: number; noShadow?: boolean; light?: {color: string; angle: number; strength: number};
};
const toChar = (w: Who, t: number, cl: {color: string; angle: number; strength: number}, bounce: string): Char3 => ({
  id: w.id, pos: w.pos, noShadow: w.noShadow ?? true, render: (p) => (
    <g>
      {w.clipUp ? <defs><clipPath id={`hc-${w.id}`}><rect x={-4000} y={-6000} width={9000} height={6000 + p.y - w.clipUp * 400 * p.scale} /></clipPath></defs> : null}
      <g clipPath={w.clipUp ? `url(#hc-${w.id})` : undefined}>
        <CharacterRig look={w.look} holy={w.holy} x={p.x} y={p.y} scale={p.scale} t={t} seed={w.seed} flip={w.flip} shadow={false}
          acting={w.acting ?? [[-1, 'neutral']]} pose={w.pose} hands={w.hands} handShape={w.handShape} elbowsAtSides={!!w.hands}
          turn={w.turn} aim={w.aim} pitch={w.pitch} tilt={w.tilt} eyesClosed={w.eyesClosed} viseme={w.viseme ?? 'X'} back={w.back}
          turnMode="threeQuarter" feetHidden={!!w.clipUp} light={w.light ?? cl} formLight bounce={bounce} autoPose={false} roundShoulders />
      </g>
    </g>
  )});

type ViewOpts = {
  t: number; keys: Cam3Key[]; preset: PaintedPreset; seed: string; grade?: GradeName; people: Who[];
  set: React.ReactNode; fg3d?: React.ReactNode; bounce?: string;
  under?: (cam: THREE.PerspectiveCamera) => React.ReactNode; overlay?: (cam: THREE.PerspectiveCamera) => React.ReactNode;
  punch?: number; particles?: 'dust' | 'embers' | null;
};
export const View: React.FC<ViewOpts> = (o) => {
  const {t} = o;
  const cam3 = camAt(t, o.keys);
  const cam = makeCamera(cam3);
  const PL = paintedRig(o.preset);
  const cl = paintedCharLight(o.preset, cam3);
  const chars = o.people.map((w) => toChar(w, t, cl, o.bounce ?? '#A88E6C'));
  return (
    <Wrap t={t} seed={o.seed} grade={o.grade} light={cl} particles={o.particles === undefined ? 'dust' : o.particles}>
      <AbsoluteFill style={{transform: `scale(${o.punch ?? 1})`, transformOrigin: '50% 42%'}}>
        <Over>{o.under ? o.under(cam) : <rect width={1080} height={1920} fill="#1A140F" />}</Over>
        <Stylized3DEnvironment t={t} camera={cam3} transparent light={PL.light}
          set={<PaintedWorld preset={o.preset} t={t}>{o.set}</PaintedWorld>} characters={chars}
          foreground={o.fg3d ? <PaintedWorld preset={o.preset} t={t}>{o.fg3d}</PaintedWorld> : undefined} />
        {o.overlay && <Over>{o.overlay(cam)}</Over>}
      </AbsoluteFill>
    </Wrap>
  );
};

/* the EASTERN sky behind Jesus at dusk (we face east when we face Him): deep blue-violet, a last warm band low down;
   `fire` raises a wall of flame beyond the ridge (viewer-right), `dark` floods black from the left, `light` = how much that
   fire still shines (1 → 0 = Basil's "darksome" fire: it keeps burning but lights nothing) */
const EastSky: React.FC<{t: number; fire?: number; dark?: number; light?: number; horizon?: number}> = ({t, fire = 0, dark = 0, light = 1, horizon = 1000}) => (
  <g>
    <defs>
      <linearGradient id="esky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#24305A" /><stop offset="0.45" stopColor="#4A4878" /><stop offset="0.7" stopColor="#8A6A84" /><stop offset="1" stopColor="#C08A78" />
      </linearGradient>
      <linearGradient id="edark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" /><stop offset="0.82" stopColor="#000" /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#esky)" />
    {Array.from({length: 40}).map((_, i) => (
      <circle key={i} cx={(i * 263) % 1080} cy={(i * 151) % 700} r={1.4 + (i % 3) * 0.6} fill="#E8E8FF" opacity={0.35 + 0.25 * Math.sin(t * 2 + i)} />
    ))}
    {fire > 0.001 && (
      <g>
        <FireWall t={t} x0={470} x1={1180} base={horizon + 40} height={140 + 520 * fire} light={light} seed={3} n={20} />
        {/* the sky over it takes the fire's colour only while it gives light */}
        <rect x={420} y={0} width={700} height={horizon} fill="#FF7A30" opacity={0.18 * fire * light} style={{mixBlendMode: 'screen'}} />
      </g>
    )}
    {dark > 0.001 && <rect x={-60} y={0} width={(620 + 60) * dark} height={1920} fill="url(#edark)" />}
  </g>
);

/* the WESTERN view (when we face the disciples): the sunset over the Temple across the Kidron valley */
const WestSky: React.FC<{t: number; horizon?: number}> = ({t, horizon = 980}) => (
  <g>
    <defs>
      <linearGradient id="wsky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3A3A6A" /><stop offset="0.45" stopColor="#B86A5A" /><stop offset="0.75" stopColor="#F2A462" /><stop offset="1" stopColor="#FFD08A" />
      </linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="url(#wsky)" />
    <circle cx={300} cy={horizon - 40} r={60} fill="#FFE2A0" opacity={0.85} style={{filter: 'blur(6px)'}} />
    <TempleFar x={560} y={horizon + 120} s={0.8} t={t} haze="#D89A70" night={0.35} />
  </g>
);

/* ---------------- the people on the Mount ---------------- */
const jesus = (extra: Partial<Who> = {}): Who => ({id: 'christ', look: CHRIST, holy: true, seed: 61, pos: JP, clipUp: 0.52,
  acting: [[-1, 'conviction', 0.5]], turn: 0.1, aim: [0.05, 0.02], ...extra});
const listeners = (aim: [number, number] = [0, 0], back = false): Who[] => [
  {id: 'peter', look: PETER, pos: PP, seed: 71, clipUp: 0.66, acting: [[-1, 'curious', 0.6]], back, turn: back ? 0 : 0.3, aim},
  {id: 'john', look: JOHN, pos: JNP, seed: 72, holy: true, clipUp: 0.66, acting: [[-1, 'curious', 0.6]], back, turn: back ? 0 : -0.3, aim},
  {id: 'andrew', look: ANDREW, pos: seated(OL.andrew, 0.62), seed: 73, clipUp: 0.66, acting: [[-1, 'curious', 0.5]], back, turn: back ? 0 : 0.45, aim},
  {id: 'james', look: JAMES, pos: seated(OL.james, 0.62), seed: 74, clipUp: 0.66, acting: [[-1, 'curious', 0.5]], back, turn: back ? 0 : -0.45, aim},
];
/** His lap hidden behind a low limestone ledge in front of the seat (foreground canvas) */
const SEAT_FRONT = <Boulder pos={[0.05, olivesH(0.05, 0.52) - 0.1, 0.52]} r={0.64} squash={0.52} color="#C6BBA0" seed={309} />;
/** screen y of the eastern skyline (the far slope), so the sky band behind the 3D slope lines up */
const eastHorizon = (cam: THREE.PerspectiveCamera) => project(cam, [0, olivesH(0, -24) + 0.4, -24]).y;

/* ================= S1 HOOK (0 → 2.35): LOW MCU — Jesus teaching at dusk, eyes on you; behind Him a fire beyond the ridge on
   one side and black night on the other. 1.0 s event: the fire surges on "fire"; on "darkness" the black floods in and the
   fire's LIGHT goes out while it keeps burning — the impossible image the video answers ================= */
const HOOK_AIM: V3 = [JH[0] + 0.32, JH[1], JH[2]];   // Jesus left of centre, the fire on the right
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  const DUSK_H: PaintedPreset = {...DUSK, keyI: 3.0};
  const fire = 0.3 + 0.7 * ramp(t, 0.82, 0.35);
  const dark = 0.25 + 0.75 * ramp(t, T.dark1 - 0.1, 0.55);
  const light = 1 - 0.85 * ramp(t, T.dark1 + 0.05, 0.6);
  return (
    <View t={t} preset={DUSK_H} seed="h1" grade="trial" set={<OlivesSet t={t} clearEast />} particles={null}
      keys={[fr(0, HOOK_AIM, 3.3, 860, -14, -14, 32), fr(2.4, HOOK_AIM, 3.0, 850, -12, -13, 32)]}
      punch={1 + 0.07 * ramp(t, 0.85, 0.25)}
      under={(cam) => <EastSky t={t} fire={fire} dark={dark} light={light} horizon={eastHorizon(cam)} />}
      people={[jesus({pose: 'explain', handShape: {l: 'relaxed', r: 'palmUp'}, acting: [[-1, 'conviction', 0.55]],
        light: {color: '#FFB070', angle: 330, strength: 1}})]}
      fg3d={SEAT_FRONT}
      overlay={() => <g style={{mixBlendMode: 'screen'}}><ellipse cx={760} cy={900} rx={520} ry={760} fill="#FF9A50" opacity={0.16 * light * fire} style={{filter: 'blur(70px)'}} /></g>} />
  );
};
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;
/* S1b (2.35 → 3.15): closer, the other side — still Him: "…and darkness." */
export const S1b: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DUSK} seed="h1b" grade="trial" set={<OlivesSet t={t} clearEast />} particles={null}
    keys={[fr(2.35, [JH[0] - 0.22, JH[1], JH[2]], 2.3, 780, 16, -12, 30), fr(3.2, [JH[0] - 0.22, JH[1], JH[2]], 2.1, 775, 14, -12, 30)]}
    under={(cam) => <EastSky t={t} fire={1} dark={1} light={1 - 0.85 * ramp(t, T.dark1 + 0.05, 0.6)} horizon={eastHorizon(cam)} />}
    fg3d={SEAT_FRONT}
    people={[jesus({pose: 'explain', handShape: {l: 'relaxed', r: 'palmUp'}, acting: [[-1, 'conviction', 0.6]], aim: [0.02, 0.02]})]} />
);

/* ================= S2 (3.15 → 5.95): the page of Matthew 25 — 25:30 OUTER DARKNESS, then down eleven verses to 25:41 ETERNAL FIRE */
const MATT: Line[] = [
  {n: '30', g: 'ΚΑΙ ΤΟΝ ΑΧΡΕΙΟΝ ΔΟΥΛΟΝ ΕΚΒΑΛΕΤΕ'}, {g: 'ΕΙΣ ΤΟ ΣΚΟΤΟΣ ΤΟ ΕΞΩΤΕΡΟΝ'}, {g: 'ΕΚΕΙ ΕΣΤΑΙ Ο ΚΛΑΥΘΜΟΣ ΚΑΙ Ο ΒΡΥΓΜΟΣ'},
  {n: '31', g: 'ΟΤΑΝ ΔΕ ΕΛΘΗ Ο ΥΙΟΣ ΤΟΥ ΑΝΘΡΩΠΟΥ'}, {g: 'ΕΝ ΤΗ ΔΟΞΗ ΑΥΤΟΥ ΚΑΙ ΠΑΝΤΕΣ ΟΙ ΑΓΓΕΛΟΙ'},
  {n: '32', g: 'ΚΑΙ ΣΥΝΑΧΘΗΣΟΝΤΑΙ ΕΜΠΡΟΣΘΕΝ ΑΥΤΟΥ'}, {g: 'ΠΑΝΤΑ ΤΑ ΕΘΝΗ'},
  {n: '34', g: 'ΔΕΥΤΕ ΟΙ ΕΥΛΟΓΗΜΕΝΟΙ ΤΟΥ ΠΑΤΡΟΣ ΜΟΥ'}, {g: 'ΚΛΗΡΟΝΟΜΗΣΑΤΕ ΤΗΝ ΗΤΟΙΜΑΣΜΕΝΗΝ'}, {g: 'ΥΜΙΝ ΒΑΣΙΛΕΙΑΝ'},
  {g: '· · ·  35–40  · · ·', gap: true},
  {n: '41', g: 'ΠΟΡΕΥΕΣΘΕ ΑΠ ΕΜΟΥ ΚΑΤΗΡΑΜΕΝΟΙ'}, {g: 'ΕΙΣ ΤΟ ΠΥΡ ΤΟ ΑΙΩΝΙΟΝ'}, {g: 'ΤΟ ΗΤΟΙΜΑΣΜΕΝΟΝ ΤΩ ΔΙΑΒΟΛΩ'}, {g: 'ΚΑΙ ΤΟΙΣ ΑΓΓΕΛΟΙΣ ΑΥΤΟΥ'},
];
const LINE_DARK = 1, LINE_FIRE = 12, LINE_PREP41 = 13, LINE_PREP34 = 8;
const Desk: React.FC<{t: number; warm?: number}> = ({t, warm = 0.5}) => (
  <g>
    <rect width={1080} height={1920} fill="#2A1C12" />
    {Array.from({length: 14}).map((_, i) => <rect key={i} x={0} y={i * 140} width={1080} height={3} fill="#1E140C" opacity={0.6} />)}
    <ellipse cx={540} cy={900} rx={760} ry={900} fill="#FFB060" opacity={0.12 * warm + 0.02 * Math.sin(t * 9)} />
  </g>
);
const PageWithLines: React.FC<{t: number; hl: Record<number, [number, string]>; y: number; s: number}> = ({t, hl, y, s}) => (
  <g clipPath="url(#pagewin)"><defs><clipPath id="pagewin"><rect x={0} y={230} width={1080} height={1250} /></clipPath></defs>
  <g transform={`translate(540 ${y}) scale(${Math.min(s, 0.92)}) translate(-540 0)`}>
    <CodexPage x={540} y={0} w={900} h={1500} t={t} refText="ΚΑΤΑ ΜΑΘΘΑΙΟΝ · 25" rot={-1.2}
      lines={MATT.map((l, i) => (hl[i] ? {...l, hl: hl[i][0], col: hl[i][1]} : l))} />
  </g></g>
);
export const S2: React.FC<ShotProps> = ({t}) => {
  const slide = smooth((t - (T.eleven - 0.1)) / 1.0);   // the camera travels down the page, eleven verses
  const y = lerp(1000, 520, slide);
  const kDark = ramp(t, T.matthew + 0.1, 0.4), kFire = ramp(t, T.apart - 0.3, 0.4);
  const n = Math.round(lerp(30, 41, slide));
  return (
    <Wrap t={t} seed="h2" grade="trial" particles={null}>
      <Over>
        <Desk t={t} />
        <PageWithLines t={t} y={y} s={1.18} hl={{[LINE_DARK]: [kDark, '#7A8AA8'], [LINE_FIRE]: [kFire, '#FF8A3A']}} />
        <Callout x={540} y={330} text="MATTHEW 25" k={ramp(t, T.matthew, 0.2)} size={58} col="#FFFFFF" />
        <Callout x={540} y={470} text={`+${n - 30} VERSES`} k={ramp(t, T.eleven - 0.1, 0.2)} size={50} />
        <Callout x={540} y={1000} text="OUTER DARKNESS" sub="25:30" col="#B8C8E8" k={kDark * (1 - ramp(t, T.eleven + 0.2, 0.3))} size={70} />
        <Callout x={540} y={1000} text="ETERNAL FIRE" sub="25:41" col="#FF9A4A" k={kFire} size={78} />
      </Over>
    </Wrap>
  );
};

/* ================= S3 (5.95 → 7.62): "But fire gives light." — the lamp's flame lifts Peter's face out of the dusk ================= */
const LAMP: V3 = [PP[0] + 0.42, gy(OL.peter) + 0.05, PP[2] + 0.18];
export const S3: React.FC<ShotProps> = ({t}) => {
  const lit = ramp(t, T.fire2 - 0.1, 0.5);
  return (
    <View t={t} preset={{...DUSK, keyI: 1.3, keyDir: [-0.2, 0.3, -0.9]}} seed="h3" grade="neutral" set={<OlivesSet t={t} />}
      keys={[fr(5.95, PH, 2.3, 760, 168, 2, 32), fr(7.7, PH, 2.1, 750, 172, 2, 32)]}
      under={() => <WestSky t={t} horizon={1020} />}
      people={[{id: 'peter', look: PETER, pos: PP, seed: 71, clipUp: 0.66, flip: true, acting: [[-1, 'curious', 0.6]], turn: 0.25, aim: [0.3, 0.05],
        light: {color: mixC('#6A6A9A', '#FFB060', lit), angle: 320, strength: 0.4 + 0.6 * lit}}]}
      overlay={(cam) => {
        const p = project(cam, LAMP), q = project(cam, [LAMP[0], LAMP[1] + 0.1, LAMP[2]]);
        const s = Math.max(0.6, (p.y - q.y) / 22);
        return <g>
          <g style={{mixBlendMode: 'screen'}}><ellipse cx={p.x - 120} cy={p.y - 300} rx={520} ry={620} fill="#FFB060" opacity={0.28 * lit} style={{filter: 'blur(60px)'}} /></g>
          <HerodianLamp x={p.x} y={p.y} s={s} t={t} lit dir={-1} seed={3} />
          <LampGlow x={p.x - 20 * s} y={p.y - 30 * s} r={160 * s} t={t} o={0.25 + 0.3 * lit} />
          <Label x={540} y={330} text="FIRE GIVES LIGHT" size={64} color="#FFE08A" t={t} at={T.light1 - 0.2} />
        </g>;
      }} />
  );
};

/* ================= S4 (7.62 → 9.98): "So, flames or black night?" — split comparison ================= */
export const S4: React.FC<ShotProps> = ({t}) => {
  const k = ramp(t, 7.62, 0.25);
  const wob = Math.sin(t * 2.2) * 6;
  return (
    <Wrap t={t} seed="h4" grade="trial" particles={null}>
      <Over>
        <rect width={1080} height={1920} fill="#000" />
        <g clipPath="url(#hl4)"><defs><clipPath id="hl4"><rect x={0} y={0} width={540 + wob} height={1920} /></clipPath></defs>
          <rect width={1080} height={1920} fill="#2A0C06" />
          <FireWall t={t} x0={-60} x1={600} base={1220} height={620 * k} light={1} seed={5} n={14} />
        </g>
        <g>
          <rect x={540 + wob} y={0} width={540} height={1920} fill="#020205" />
          {Array.from({length: 6}).map((_, i) => <circle key={i} cx={600 + ((i * 173) % 440)} cy={280 + ((i * 211) % 600)} r={1.2} fill="#8890B0" opacity={0.25} />)}
          <path d={`M ${540 + wob} 1230 C 700 1180, 860 1210, 1080 1160 L 1080 1920 L ${540 + wob} 1920 Z`} fill="#060608" />
        </g>
        <rect x={536 + wob} y={0} width={8} height={1920} fill="#E8DCC0" opacity={0.85} />
        <Label x={280} y={520} text="FLAMES?" size={74} color="#FFB040" t={t} at={T.flames - 0.15} />
        <Label x={800} y={520} text="BLACK NIGHT?" size={64} color="#C8D0F0" t={t} at={T.black - 0.15} />
      </Over>
    </Wrap>
  );
};

/* ================= S5 (9.98 → 11.42): "And does it burn forever?" — an hourglass that never empties, in front of the fire ================= */
export const S5: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="h5" grade="trial" particles="embers">
    <Over>
      <rect width={1080} height={1920} fill="#1A0804" />
      <FireWall t={t} x0={-80} x1={1160} base={1300} height={560} light={0.9} seed={9} n={18} />
      <g transform={`translate(0 ${(t - 10) * -8})`}><Hourglass x={540} y={860} s={1.05 + 0.03 * (t - 10)} t={t} rot={Math.sin(t * 0.8) * 2} /></g>
      <Label x={540} y={360} text="FOREVER?" size={92} color="#FFE08A" t={t} at={T.forever - 0.2} />
    </Over>
  </Wrap>
);

/* ================= S6 (11.42 → 14.92): OTS from John — Jesus says it Himself: "Eternal punishment… eternal life." (25:46) ================= */
export const S6: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DUSK} seed="h6" grade="trial" set={<OlivesSet t={t} clearEast />}
    keys={[{t: 11.4, pos: [JNH[0] + 0.75, JNH[1] + 0.35, JNH[2] + 2.3], target: [JH[0] - 0.1, JH[1] - 0.2, JH[2]], fov: 30},
      {t: 15.0, pos: [JNH[0] + 0.6, JNH[1] + 0.32, JNH[2] + 2.0], target: [JH[0] - 0.1, JH[1] - 0.18, JH[2]], fov: 30}]}
    under={(cam) => <EastSky t={t} horizon={eastHorizon(cam)} />}
    punch={punchAt(t, T.eternal2, 0.04)}
    people={[jesus({pose: 'explain', handShape: {l: 'relaxed', r: 'palmUp'}, acting: [[-1, 'conviction', 0.55]], turn: 0.32, aim: [0.4, -0.05], viseme: jesusLip(t)}),
      {id: 'peter', look: PETER, pos: PP, seed: 71, clipUp: 0.66, acting: [[-1, 'curious', 0.6]], turn: 0.5, aim: [-0.5, 0.05], flip: true},
      {id: 'john', look: JOHN, pos: JNP, seed: 72, holy: true, clipUp: 0.66, back: true}]}
    fg3d={SEAT_FRONT}
    overlay={() => <Stamp text="MATTHEW 25:46" t={t} at={T.eternal1} />} />
);

/* ================= S7 (14.92 → 16.08): "Same Greek word." ================= */
export const S7: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="h7" grade="trial" particles={null}>
    <Over>
      <Desk t={t} warm={0.9} />
      <ellipse cx={540} cy={560} rx={620} ry={420} fill="#E8C890" opacity={0.16} style={{filter: 'blur(40px)'}} />
      <g transform={`translate(540 430) scale(${1.12 + 0.04 * (t - 15)}) translate(-540 -560)`}><WordCard t={t} at={14.95} /></g>
    </Over>
  </Wrap>
);

/* ================= S8 (16.08 → 17.84): "Where does that fire come from?" — RE-HOOK: one spark rises off the Mount into the night ================= */
export const S8: React.FC<ShotProps> = ({t}) => {
  const u = clamp((t - 16.08) / 1.76);
  const tilt = smooth(u) * 700;
  const sy = 1080 - smooth(u) * 620;
  return (
    <Wrap t={t} seed="h8" grade="trial" particles={null}>
      <Over>
        <g transform={`translate(0 ${tilt})`}>
          <rect y={-800} width={1080} height={2800} fill="#141A38" />
          <ellipse cx={540} cy={1480} rx={900} ry={300} fill="#8A5A6A" opacity={0.55} style={{filter: 'blur(50px)'}} />
          {Array.from({length: 70}).map((_, i) => <circle key={i} cx={(i * 337) % 1080} cy={-780 + ((i * 197) % 1900)} r={1.2 + (i % 3) * 0.7} fill="#E8E8FF" opacity={0.55 + 0.35 * Math.sin(t * 3 + i)} />)}
          <path d="M 0 1540 C 200 1470, 380 1500, 560 1440 C 760 1380, 900 1420, 1080 1380 L 1080 2100 L 0 2100 Z" fill="#06070C" />
          {[[180, 1490], [420, 1470], [800, 1400], [960, 1395]].map(([x, y], i) => <ellipse key={i} cx={x} cy={y - 40} rx={70} ry={50} fill="#06070C" />)}
        </g>
        <g style={{mixBlendMode: 'screen'}}>
          {Array.from({length: 14}).map((_, i) => <circle key={i} cx={540 + Math.sin((t - i * 0.05) * 5) * 24} cy={sy + i * 34} r={13 - i * 0.8} fill="#FFB060" opacity={0.6 - i * 0.04} />)}
          <circle cx={540 + Math.sin(t * 5) * 24} cy={sy} r={110} fill="#FF9A40" opacity={0.35} style={{filter: 'blur(26px)'}} />
          <circle cx={540 + Math.sin(t * 5) * 24} cy={sy} r={20} fill="#FFF0C0" />
        </g>
        <Label x={540} y={360} text="WHERE DOES IT COME FROM?" size={56} color="#FFE08A" t={t} at={T.where} />
      </Over>
    </Wrap>
  );
};

/* ================= S9 (17.84 → 20.92): BURST — Daniel wakes in Babylon → his eyes → the throne of light → the river of fire ================= */
const DP: V3 = [DAN.daniel[0], -0.2, DAN.daniel[2]], DH: V3 = [DP[0], DP[1] + 1.5, DP[2]];
const daniel = (extra: Partial<Who> = {}): Who => ({id: 'daniel', look: DANIEL, pos: DP, seed: 81, clipUp: 0.66,
  acting: [[-1, 'awe', 0.8]], turn: 0.05, aim: [0, -0.15], pitch: -0.12, ...extra});
const BLANKET = <InkBlanket />;
function InkBlanket() {
  return <group><mesh position={[0.1, DAN.bedTop + 0.12, DAN.bedZ + 0.42]}><boxGeometry args={[1.3, 0.26, 0.3]} /><meshStandardMaterial color="#6E5A82" roughness={0.95} /></mesh></group>;
}
const visionLight = (t: number) => ({color: '#FFB050', angle: 270, strength: 0.55 + 0.35 * Math.sin(t * 7) * 0.2});
export const S9: React.FC<ShotProps> = ({t}) => {
  const a = 17.84, b = 18.62, c = T.fireR - 0.02, d = T.flowing - 0.04;
  if (t < c) {
    const close = t >= b;
    return (
      <View t={t} preset={NIGHT_D} seed="h9" grade="revelation" set={<DanielRoom />} fg3d={BLANKET} particles="embers"
        keys={close ? [fr(b, DH, 1.5, 800, 4, 1, 30), fr(c, DH, 1.35, 800, 4, 1, 30)] : [fr(a, DH, 1.9, 820, -8, -4, 34), fr(b, DH, 1.7, 820, -6, -4, 34)]}
        under={() => <rect width={1080} height={1920} fill="#120C08" />}
        people={[daniel({eyesClosed: close ? 0 : 1 - ramp(t, a + 0.25, 0.12), light: visionLight(t)})]}
        overlay={() => <g>
          <g style={{mixBlendMode: 'screen'}}><rect width={1080} height={1920} fill="#FF9A40" opacity={0.08 + 0.1 * ramp(t, a + 0.25, 0.3)} /></g>
          
          <Stamp text="DANIEL · BABYLON, 500s BC" t={t} at={a + 0.05} />
        </g>} />
    );
  }
  return (
    <Wrap t={t} seed="h9v" grade="revelation" particles={null}>
      <Over>
        <g transform={`translate(540 700) scale(${1 + 0.06 * (t - c)}) translate(-540 -700)`}><ThroneVision t={t} river={ramp(t, d, 0.6)} cy={560} /></g>
        <Stamp text="DANIEL 7:10" t={t} at={d} />
        <Callout x={540} y={1100} text="A RIVER OF FIRE" k={ramp(t, d + 0.05, 0.3)} size={74} col="#FFE08A" />
      </Over>
    </Wrap>
  );
};

/* ================= S10 (20.92 → 24.32): "Hebrews says, 'Our God is a consuming fire.'" ================= */
export const S10: React.FC<ShotProps> = ({t}) => {
  const k = ramp(t, T.consuming - 0.1, 0.4);
  return (
    <Wrap t={t} seed="h10" grade="revelation" particles="embers">
      <Over>
        <rect width={1080} height={1920} fill="#160A06" />
        <ellipse cx={540} cy={1500} rx={900} ry={600} fill="#FF8A30" opacity={0.25 + 0.15 * k} style={{filter: 'blur(40px)'}} />
        <g transform={`translate(540 860) rotate(${-2 + (t - 21) * 0.4}) scale(${0.98 + 0.02 * (t - 21)}) translate(-540 -860)`}><Papyrus x={540} y={860} t={t} k={k} /></g>
        <Callout x={540} y={330} text="HEBREWS 12:29" k={ramp(t, T.hebrews, 0.2)} size={52} col="#FFFFFF" />
        <Callout x={540} y={440} text="OUR GOD IS A CONSUMING FIRE" k={ramp(t, T.our, 0.25)} size={46} col="#FFE08A" />
      </Over>
    </Wrap>
  );
};

/* ================= S11 (24.32 → 28.76): "But in the 300s, a bishop named Basil saw fire's two powers:" — LOW: Basil preaching ================= */
const BP: V3 = BAS.basil, BH: V3 = [BP[0], BP[1] + 1.5, BP[2]];
export const S11: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={CHURCH4} seed="h11" grade="covenant" set={<Basilica />} bounce="#B89C78"
    keys={t < T.basil - 0.05 ? [fr(24.32, BH, 3.4, 780, -8, -12, 34), fr(T.basil, BH, 3.0, 775, -6, -11, 34)] : [fr(T.basil - 0.05, BH, 2.0, 760, 18, -6, 32), fr(28.8, BH, 1.8, 755, 16, -6, 32)]}
    under={() => <rect width={1080} height={1920} fill="#6A5640" />}
    people={[
      {id: 'basil', look: BASIL, pos: BP, seed: 91, holy: true, acting: [[-1, 'conviction', 0.55]], pose: 'explain', handShape: {l: 'relaxed', r: 'palmUp'}, turn: 0.08, aim: [0.05, 0.02], noShadow: false},
    ]}
    overlay={(cam) => {
      const lamps = [[-2.2, -3.6], [2.2, -3.6], [-2.2, -0.4], [2.2, -0.4]].map(([x, z]) => project(cam, [x, 1.6, z]));
      return <g>
        <g style={{mixBlendMode: 'screen'}}>{lamps.map((p, i) => <g key={i}><ellipse cx={p.x} cy={p.y} rx={7} ry={11} fill="#FFE2A0" /><circle cx={p.x} cy={p.y} r={60} fill="#FFB060" opacity={0.25} style={{filter: 'blur(14px)'}} /></g>)}</g>
        <Stamp text="IN THE 300s" t={t} at={T.s300} />
        <Label x={540} y={430} text="BASIL OF CAESAREA" size={56} color="#FFFFFF" t={t} at={T.basil} />
        <Label x={540} y={500} text="ON PSALM 29:7" size={38} color="#FFE08A" t={t} at={T.basil + 0.2} />
      </g>;
    }} />
);

/* ================= S12 (28.76 → 30.9): "it shines and it burns." — one flame: it lights the stones; it curls a dry leaf ================= */
export const S12: React.FC<ShotProps> = ({t}) => {
  const shine = ramp(t, T.shines - 0.1, 0.4);
  const leafU = clamp((t - (T.burns - 0.55)) / 0.9);
  const char = ramp(t, T.burns, 0.5);
  return (
    <Wrap t={t} seed="h12" grade="trial" particles={null}>
      <Over>
        <rect width={1080} height={1920} fill="#0A0806" />
        {/* rough stones round it — visible only by its light */}
        {/* an ashlar wall behind it: seen only where its light reaches (radius grows on "shines") */}
        {Array.from({length: 13}).map((_, r) => Array.from({length: 6}).map((__, c) => {
          const w = 230, h = 120, x = c * w - (r % 2 ? 115 : 0) - 40, y = 250 + r * h;
          const d = Math.hypot(x + w / 2 - 540, y + h / 2 - 1100);
          const lit = clamp(1 - d / (260 + 620 * shine));
          return <rect key={`${r}-${c}`} x={x + 4} y={y + 4} width={w - 8} height={h - 8} rx={10}
            fill={mixC('#120C08', '#B88A5A', lit * (0.5 + 0.5 * shine))} stroke="#0A0705" strokeWidth={6} />;
        }))}
        <ellipse cx={540} cy={1320} rx={520} ry={60} fill="#000" opacity={0.5} style={{filter: 'blur(14px)'}} />
        <OneFlame x={540} y={1150} s={1.15} t={t} light={0.3 + 0.7 * shine} />
        {/* a dry olive leaf drifts down into it and blackens */}
        {leafU > 0 && (() => {
          const lx = 640 - leafU * 90 + Math.sin(leafU * 9) * 30, ly = 600 + leafU * 380;
          return <g transform={`translate(${lx} ${ly}) rotate(${-30 + leafU * 80}) scale(${1 - 0.25 * char})`}>
            <path d="M -70 0 C -40 -26, 40 -26, 70 0 C 40 26, -40 26, -70 0 Z" fill={mixC('#9A9A5A', '#1A120C', char)} stroke={INK} strokeWidth={3} />
            <line x1={-66} y1={0} x2={66} y2={0} stroke={mixC('#6A6A3A', '#000', char)} strokeWidth={2} />
            {char > 0.3 && <path d="M 20 -12 C 40 -4, 50 4, 60 2" stroke="#FF8A30" strokeWidth={4} fill="none" opacity={1 - char} />}
          </g>;
        })()}
      </Over>
    </Wrap>
  );
};

/* ================= S13 + S14 (30.9 → 37.52): "God divides them… the light for the saved, the burning with no light for the lost." ================= */
export const S13: React.FC<ShotProps> = ({t}) => {
  const split = ramp(t, T.divides + 0.1, 0.7);
  const darkHalf = ramp(t, T.burning - 0.3, 0.6);
  const pan = smooth((t - (T.burning - 0.5)) / 0.9);            // truck from the light side to the dark side
  const camX = lerp(170, -170, pan);
  const savedK = ramp(t, T.lightS - 0.45, 0.8), lostK = ramp(t, T.noLight - 0.4, 0.5);
  return (
    <Wrap t={t} seed="h13" grade="trial" particles={null}>
      <Over>
        <rect width={1080} height={1920} fill="#050403" />
        <g transform={`translate(${camX} 0)`}>
          {/* light side: warm ground and the light poured on her face */}
          <rect x={-600} y={0} width={1140} height={1920} fill="#2A1A0C" opacity={split} />
          <ellipse cx={120} cy={1000} rx={700} ry={900} fill="#FFC060" opacity={0.35 * savedK} style={{filter: 'blur(60px)'}} />
          <g style={{filter: `brightness(${lerp(0.22, 1, savedK)})`}}>
            <CharacterRig look={SAVED} x={240} y={2330} scale={2.5} t={t} seed={33} acting={[[-1, 'awe', 0.7]]} turn={0.45} aim={[0.6, -0.5]} pitch={-0.3}
              light={{color: '#FFC870', angle: 20, strength: 1}} formLight bounce="#FFD8A0" handShape={{l: 'relaxed', r: 'relaxed'}} shadow={false} autoPose={false} roundShoulders />
          </g>
          {/* dark side: heat shimmer, no light — the man turned away is an unlit silhouette (no fire on him, no pain shown) */}
          <g>
            <ellipse cx={940} cy={1000} rx={420} ry={700} fill="#5A1A08" opacity={0.35 * lostK} style={{filter: 'blur(50px)'}} />
            <g style={{filter: 'brightness(0.5) saturate(0.55) drop-shadow(-6px 0 10px rgba(255,90,30,0.45))'}}>
              <CharacterRig look={LOST} x={880} y={2350} scale={2.5} t={t} seed={34} back acting={[[-1, 'neutral']]} pitch={0.25}
                light={{color: '#3A1A10', angle: 200, strength: 0.2}} shadow={false} autoPose={false} roundShoulders />
            </g>
            {Array.from({length: 7}).map((_, i) => <path key={i} d={`M ${760 + i * 55} 1900 C ${740 + i * 55 + Math.sin(t * 4 + i) * 20} 1600, ${780 + i * 55} 1300, ${760 + i * 55 + Math.sin(t * 3 + i) * 30} 900`} stroke="#3A1208" strokeWidth={12} fill="none" opacity={0.35 * lostK} />)}
          </g>
          <OneFlame x={560} y={600} s={0.72} t={t} light={1} split={split} darkHalf={darkHalf} />
        </g>
        <Callout x={540} y={330} text="“DIVIDES THE FLAMES OF FIRE”" sub="PSALM 29:7 · BASIL" k={ramp(t, T.divides, 0.25) * (1 - ramp(t, T.lightS - 0.3, 0.2))} size={44} col="#FFE08A" />
      </Over>
    </Wrap>
  );
};

/* ================= S15 (37.52 → 39.34): "Fire and darkness." — CALLBACK: the frame-0 picture from a new angle, now understood:
   the fire still burns beyond the ridge, it lights nothing, the night stands beside it ================= */
export const S15: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DUSK} seed="h15" grade="trial" set={<OlivesSet t={t} clearEast />} particles={null}
    keys={[fr(37.5, [JH[0] - 0.3, JH[1], JH[2]], 3.6, 1000, 24, -12, 32), fr(39.4, [JH[0] - 0.3, JH[1], JH[2]], 3.3, 990, 20, -11, 32)]}
    under={(cam) => <EastSky t={t} fire={1} dark={1} light={0.32} horizon={eastHorizon(cam)} />}
    people={[jesus({acting: [[-1, 'conviction', 0.45]], turn: 0.25, aim: [0.3, -0.05], pose: 'idle', handShape: {l: 'relaxed', r: 'relaxed'}}), ...listeners([0, 0], true)]}
    fg3d={SEAT_FRONT}
/>
);

/* ================= S16 (39.34 → 41.18): "Who was that fire prepared for?" — the page again: 25:41 "prepared" ================= */
export const S16: React.FC<ShotProps> = ({t}) => {
  const k = ramp(t, T.prepared1 - 0.1, 0.4);
  return (
    <Wrap t={t} seed="h16" grade="trial" particles={null}>
      <Over>
        <Desk t={t} />
        <PageWithLines t={t} y={lerp(440, 380, clamp((t - 39.3) / 1.9))} s={0.92} hl={{[LINE_FIRE]: [1, '#FF8A3A'], [LINE_PREP41]: [k, '#FFD24A']}} />
        <Callout x={540} y={340} text="PREPARED FOR WHO?" k={ramp(t, T.prepared1, 0.25)} size={64} col="#FFE08A" />
      </Over>
    </Wrap>
  );
};

/* ================= S17 (41.18 → 42.98): "The devil and his angels." — shadow shapes drawing back into the dark fire ================= */
export const S17: React.FC<ShotProps> = ({t}) => {
  const k = clamp((t - 41.18) / 1.8);
  return (
    <Wrap t={t} seed="h17" grade="trial" particles={null}>
      <Over>
        <rect width={1080} height={1920} fill="#0A0404" />
        <FireWall t={t} x0={-80} x1={1160} base={1380} height={820} light={0.7} seed={13} n={18} />
        <Shadows t={t} k={smooth(k)} />
        <Callout x={540} y={360} text="THE DEVIL & HIS ANGELS" sub="MATTHEW 25:41" k={ramp(t, T.devil - 0.15, 0.3)} size={56} col="#FF9A6A" />
      </Over>
    </Wrap>
  );
};

/* ================= S18 (42.98 → 45.55): "God's kingdom? Prepared for you." — 25:41 and 25:34 side by side, the same word ================= */
export const S18: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="h18" grade="covenant" particles={null}>
    <Over>
      <rect width={1080} height={1920} fill="#120C08" />
      <ellipse cx={540} cy={960} rx={700} ry={600} fill="#FFC860" opacity={0.18 * ramp(t, T.kingdom, 0.4)} style={{filter: 'blur(50px)'}} />
      <g transform={`translate(540 760) scale(${1.04 + 0.06 * (t - 43)}) translate(-540 -760)`}><Prepared t={t} at41={42.9} at34={T.kingdom} /></g>
    </Over>
  </Wrap>
);

/* ================= S19 (45.55 → end): "That fire wasn't made for you." — Jesus, eyes on you, one palm-up hand offered; the
   warm light of the west on His face; cut 0.4 s after "you", camera still moving → whip into frame 0 ================= */
export const S19: React.FC<ShotProps> = ({t}) => {
  const offer = ramp(t, T.made - 0.6, 0.6);
  return (
    <View t={t} preset={{...DUSK, keyI: 2.6}} seed="h19" grade="covenant" set={<OlivesSet t={t} clearEast />} particles={null}
      keys={[fr(45.5, JH, 2.7, 720, -6, -8, 30), fr(48.0, JH, 2.4, 710, -5, -8, 30)]}
      under={(cam) => <EastSky t={t} horizon={eastHorizon(cam)} />}
      fg3d={SEAT_FRONT}
      people={[jesus({acting: [[-1, 'warm', 0.5]], turn: 0.06, aim: [0.02, 0.02],
        hands: {l: [-104, -218], r: [lerp(104, 185, offer), lerp(-218, -305, offer)]}, handShape: {l: 'relaxed', r: offer > 0.3 ? 'palmUp' : 'relaxed'}})]} />
  );
};

/* the thumbnail: the hook picture, held */
export const HellThumb: React.FC = () => (
  <AbsoluteFill>
    <S1Picture t={2.2} />
    <Over>
      <text x={540} y={300} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={120} fill="#FF9A3A" stroke={INK} strokeWidth={22} paintOrder="stroke">FIRE.</text>
      <text x={540} y={440} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#FFFFFF" stroke={INK} strokeWidth={22} paintOrder="stroke">OR DARKNESS?</text>
    </Over>
  </AbsoluteFill>
);
export {SERIF};
