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
import {TempleMountView, CaesareaView, BasilicaInside, Ambo} from './HellCity';
import {HerodianLamp, LampGlow} from '../props/Period1st';
import {Label, Over, Stamp, Wrap, clamp, fr, lerp, punchAt, ramp, smooth} from '../joseph/JosephScenes';
import {Basilica, BAS, DAN, DanielRoom, OL, OlivesSet, olivesH} from './HellSets';
import {Boulder} from '../trinity/TrinityNature';
import {Callout, FireWall, Hourglass, INK, FONT, OneFlame, PapyrusEN, BottomFire, ScorchedGround, SpookAir, Prepared, SERIF, Shadows, ThroneVision, WordCard, mixC, layoutPage, ScripturePage, PageVerse, MarkStyle} from './HellProps';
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
  belt: '#8A7456', hair: '#A8A29A', hairStyle: 'short', beard: 'short', beardColor: '#9E988F', feet: '#6A4E34',
  // v3.4 (owner: "make sure the age of daniel is correct and the way he's depicted"): ~68, so a balding crown with grey
  // side hair and a medium grey beard — not a wizard's long white beard and helmet of hair; thinner, darker brows
  face: {eyeShape: 'deep', eyeGap: 44, nose: 'long', stache: 'full', brow: 0.85, blush: 0, hollowSoft: true}} as Look));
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
const NIGHT_D: PaintedPreset = {...PAINTED_PRESETS.lamp, keyColor: '#FFB070', keyI: 1.35, keyDir: [-0.35, 0.35, 0.9], fog: ['#2A1E16', '#22180F', '#1A120C']};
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
const EastSky: React.FC<{t: number; fire?: number; dark?: number; light?: number; horizon?: number; together?: boolean}> = ({t, fire = 0, dark = 0, light = 1, horizon = 1000, together = false}) => together ? (
  /* owner v2 (0:39): "the fire and darkness are meant to be together" — ONE black night across the whole sky, and the fire burning
     IN it from edge to edge: dull red tongues that light nothing (Basil's darksome fire; Matthew 8:12 + 25:41 in one picture) */
  <g>
    <rect width={1080} height={1920} fill="#040203" />
    <ellipse cx={540} cy={horizon - 40} rx={760} ry={260} fill="#3A0A04" opacity={0.55} style={{filter: 'blur(60px)'}} />
    <FireWall t={t} x0={-120} x1={1200} base={horizon + 40} height={440} light={light} seed={7} n={26} />
    <FireWall t={t + 0.7} x0={-60} x1={1140} base={horizon + 60} height={300} light={light * 0.7} seed={19} n={20} />
    {/* black smoke rolling over the flames: the dark is IN the fire, not beside it */}
    {Array.from({length: 9}).map((_, i) => {
      const x = ((i * 137 + t * (18 + (i % 3) * 7)) % 1300) - 110;
      const y = horizon - 300 - (i % 4) * 110 + Math.sin(t * 0.8 + i) * 14;
      return <ellipse key={i} cx={x} cy={y} rx={200 + (i % 3) * 60} ry={90 + (i % 2) * 30} fill={i % 2 ? "#2A0E07" : "#160604"} opacity={0.8} style={{filter: 'blur(26px)'}} />;
    })}
    <defs><linearGradient id="etop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#020101" stopOpacity={0.9} /><stop offset="0.55" stopColor="#020101" stopOpacity={0.6} /><stop offset="1" stopColor="#020101" stopOpacity={0} /></linearGradient></defs>
    <rect width={1080} height={horizon - 200} fill="url(#etop)" />
  </g>
) : (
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

/* ================= S2 (3.15 → 5.95): the page of Matthew 25 IN ENGLISH (owner v2: "actually show the Matthew verses and illustrate
   the gap"): 25:30 "the outer darkness" lights up → the camera pulls back over the whole page while a bracket runs down the
   margin past verses 31–40 counting the verses → 25:41 "the eternal fire" lights up: darkness … +11 verses … fire ================= */
const MATT_V: PageVerse[] = [
  {n: '30', size: 50, text: 'And cast the worthless servant into [dark:the outer darkness.] In that place there will be weeping and gnashing of teeth.'},
  {n: '31', size: 27, text: 'When the Son of Man comes in his glory, and all the angels with him, then he will sit on his glorious throne.'},
  {n: '32', size: 27, text: 'Before him will be gathered all the nations, and he will separate people one from another as a shepherd separates the sheep from the goats.'},
  {n: '33', size: 27, text: 'And he will place the sheep on his right, but the goats on the left.'},
  {n: '34', size: 27, text: 'Then the King will say to those on his right, ‘Come, you who are blessed by my Father, inherit the kingdom [prep34:prepared for you] from the foundation of the world.'},
  {n: '35', size: 27, text: 'For I was hungry and you gave me food, I was thirsty and you gave me drink, I was a stranger and you welcomed me,'},
  {n: '36', size: 27, text: 'I was naked and you clothed me, I was sick and you visited me, I was in prison and you came to me.’'},
  {n: '37', size: 27, text: 'Then the righteous will answer him, saying, ‘Lord, when did we see you hungry and feed you, or thirsty and give you drink?'},
  {n: '38', size: 27, text: 'And when did we see you a stranger and welcome you, or naked and clothe you?'},
  {n: '39', size: 27, text: 'And when did we see you sick or in prison and visit you?’'},
  {n: '40', size: 27, text: 'And the King will answer them, ‘Truly, I say to you, as you did it to one of the least of these my brothers, you did it to me.’'},
  {n: '41', size: 50, text: 'Then he will say to those on his left, ‘Depart from me, you cursed, into [fire:the eternal fire] [prep41:prepared for] [devil:the devil and his angels.’]'},
];
const PAGE_W = 900;
const MATT_L = layoutPage(MATT_V, PAGE_W - 140, 170);
const PAGE_H = MATT_L.bottom + 40;
const Desk: React.FC<{t: number; warm?: number}> = ({t, warm = 0.5}) => (
  <g>
    <rect width={1080} height={1920} fill="#2A1C12" />
    {Array.from({length: 14}).map((_, i) => <rect key={i} x={0} y={i * 140} width={1080} height={3} fill="#1E140C" opacity={0.6} />)}
    <ellipse cx={540} cy={900} rx={760} ry={900} fill="#FFB060" opacity={0.12 * warm + 0.02 * Math.sin(t * 9)} />
  </g>
);
const MATT_PAGE = (marks: Record<string, MarkStyle>, x: number, top: number, s: number, clipBottom = 1230, clipTop = 200, fadeTop = 0) => (
  <ScripturePage lines={MATT_L.lines} marks={marks} title="MATTHEW 25" sub="English Standard Version" x={x} top={top} s={s} w={PAGE_W} h={PAGE_H} rot={-0.6}
    clipTop={clipTop} clipBottom={clipBottom} fadeBottom={130} fadeTop={fadeTop} />
);
export const S2: React.FC<ShotProps> = ({t}) => {
  const yD = MATT_L.markY.dark - 16, yF = MATT_L.markY.fire - 16;
  // A: close on 25:30 → B: pull back to the whole page (the gap) → C: a slow push toward 25:41
  const sFit = Math.min(0.6, 900 / PAGE_H);
  // v3.3 (owner: "is it confusing at 0:05?"): the pull-back starts on "25" so the whole page — both highlights + the bracket —
  // is settled by "verses" and holds ~1 s before the cut (it used to settle on "apart", 0.6 s before the cut)
  const u = smooth((t - (T.matthew + 0.42)) / 0.78), c = smooth((t - 5.0) / 0.95);
  const sA = 1.0, topA = 720 - yD * sA;
  const topB = 735 - (PAGE_H * sFit) / 2;
  let s = lerp(sA, sFit, u), top = lerp(topA, topB, u);
  const x = lerp(540, 610, u);
  const sC = sFit * 1.06;   // push in around the fire line
  const fireScreen = topB + yF * sFit;
  s = lerp(s, sC, c); top = lerp(top, fireScreen - yF * sC, c);
  const kDark = ramp(t, T.matthew + 0.05, 0.45), kFire = ramp(t, T.eleven + 0.42, 0.35);
  const draw = ramp(t, T.eleven - 0.2, 0.75);
  const yA = top + yD * s, yB = top + yF * s;
  const yCur = lerp(yA, yB, draw);
  const n = Math.round(lerp(0, 11, draw));
  const bx = x - (PAGE_W * s) / 2 - 34;
  const showB = ramp(t, T.eleven - 0.28, 0.22);
  return (
    <Wrap t={t} seed="h2" grade="trial" particles={null}>
      <Over><Desk t={t} /></Over>
      {MATT_PAGE({dark: {k: kDark, col: 'rgba(110,130,170,0.55)', ink: '#14203A', bold: true}, fire: {k: kFire, col: 'rgba(255,128,40,0.6)', ink: '#5A1206', bold: true}}, x, top, s)}
      <Over>
        {showB > 0.01 && (
          <g opacity={showB}>
            {/* the bracket: from "outer darkness" down the margin past 31–40 to "eternal fire" */}
            <path d={`M ${bx + 26} ${yA} L ${bx} ${yA} L ${bx} ${yCur}${draw > 0.98 ? ` L ${bx + 26} ${yB}` : ''}`} stroke="#FFD93B" strokeWidth={8} fill="none" strokeLinejoin="round" strokeLinecap="round"
              style={{filter: 'drop-shadow(0 3px 6px rgba(0,0,0,0.6))'}} />
            {Array.from({length: 10}).map((_, i) => {
              const yy = top + (MATT_L.verseY[String(31 + i)] - 10) * s;
              return yy < yCur ? <line key={i} x1={bx - 12} y1={yy} x2={bx + 12} y2={yy} stroke="#FFD93B" strokeWidth={4} opacity={0.8} /> : null;
            })}
            <text x={bx - 26} y={(yA + yCur) / 2 + 26} textAnchor="end" fontFamily={FONT} fontWeight={900} fontSize={86} fill="#FFD93B" stroke={INK} strokeWidth={16} paintOrder="stroke" strokeLinejoin="round">+{n}</text>
            <text x={bx - 26} y={(yA + yCur) / 2 + 72} textAnchor="end" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke" strokeLinejoin="round">VERSES</text>
          </g>
        )}
        <Callout x={Math.max(170, bx - 120)} y={yA + 12} text="DARKNESS" sub="25:30" col="#B8C8E8" k={kDark * showB} size={40} />
        <Callout x={Math.max(170, bx - 120)} y={yB + 12} text="FIRE" sub="25:41" col="#FF9A4A" k={kFire} size={50} />
      </Over>
    </Wrap>
  );
};

/* ================= S3 (5.95 → 7.62): "But fire gives light." — v2 (owner: the building behind Peter "doesn't look completely
   done … or clear on what it actually is"): Peter on the Mount of Olives at sunset with the whole Temple Mount across the Kidron
   behind him (HellCity.tsx: Herodian east wall, Solomon's Portico, the Royal Stoa, the Antonia, the white-and-gold Sanctuary);
   a clay lamp on the rock ledge beside him catches and its flame lifts his face out of the dusk ================= */
export const S3: React.FC<ShotProps> = ({t}) => {
  const lit = ramp(t, T.fire2 - 0.1, 0.5);
  const push = smooth((t - 5.95) / 1.8);
  const z = lerp(1.0, 1.06, push);
  const bgX = lerp(0, -14, push);
  const LX = 540, LY = 1424;
  return (
    <Wrap t={t} seed="h3" grade="neutral" particles={null}>
      <Over>
        <g transform={`translate(420 820) scale(${1.14 + (z - 1) * 0.5}) translate(${-420 + bgX} -820)`}><TempleMountView t={t} dusk={0.12} /></g>
        <g transform={`translate(700 900) scale(${z}) translate(-700 -900)`}>
          {/* the lamp's light on the rock and on him */}
          <g style={{mixBlendMode: 'screen'}}><ellipse cx={LX + 120} cy={LY - 380} rx={420} ry={520} fill="#FFB060" opacity={0.3 * lit} style={{filter: 'blur(60px)'}} /></g>
          <g style={{filter: `brightness(${lerp(0.62, 1, lit)})`}}>
            <CharacterRig look={PETER} x={780} y={1730} scale={1.45} t={t} seed={71} acting={[[-1, 'curious', 0.6]]} turn={-0.4} aim={[-0.6, 0.45]} pitch={0.15}
              light={{color: mixC('#6A6A9A', '#FFB060', lit), angle: 210, strength: 0.4 + 0.6 * lit}} formLight bounce="#FFC890"
              handShape={{l: 'relaxed', r: 'relaxed'}} shadow={false} autoPose={false} roundShoulders feetHidden />
          </g>
          {/* the limestone ledge of the Mount of Olives in front of him */}
          <path d="M -60 1460 C 120 1410, 300 1400, 520 1420 C 700 1436, 860 1402, 1140 1420 L 1140 1980 L -60 1980 Z" fill="#3A2A26" />
          <path d="M -60 1460 C 120 1410, 300 1400, 520 1420 C 700 1436, 860 1402, 1140 1420" stroke="#8A6A58" strokeWidth={6} fill="none" opacity={0.7} />
          {[[150, 1500, 60], [640, 1520, 48], [920, 1490, 70], [330, 1560, 40]].map(([x, y, r], i) => (
            <ellipse key={i} cx={x} cy={y} rx={r} ry={r * 0.35} fill="#2A1E1C" opacity={0.6} />
          ))}
          <ellipse cx={LX + 30} cy={LY + 6} rx={260} ry={34} fill="#FFB060" opacity={0.22 * lit} style={{filter: 'blur(10px)'}} />
          <HerodianLamp x={LX} y={LY} s={11} t={t} lit={lit > 0.05} dir={1} seed={3} />
          <LampGlow x={LX + 24} y={LY - 24} r={300} t={t} o={0.15 + 0.4 * lit} />
        </g>
        <Label x={540} y={330} text="FIRE GIVES LIGHT" size={64} color="#FFE08A" t={t} at={T.light1 - 0.2} />
      </Over>
    </Wrap>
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

/* ================= S7b (v3, new line): 'Whatever "eternal" means for the life... it means for the punishment.' — two timelines
   on the same desk: ETERNAL LIFE draws out in gold on "life", ETERNAL PUNISHMENT draws out in red on "punishment" to the SAME
   length; both run off the right edge and fade (no end is drawn), and an equals sign locks them together. Uses the v3 clock (T3). ================= */
export const S7b: React.FC<ShotProps> = ({t, T: T3}) => {
  const a = T3.whatever - 0.08;
  /* slow push, then a quick 10 % push-in that STAYS on "punishment" (the second bar is the point of the line) */
  const z = 1.0 + 0.04 * smooth((t - a) / 4.2) + 0.1 * smooth(clamp((t - (T3.punishN - 0.2)) / 0.3));
  const kL = smooth(clamp((t - (T3.lifeN - 0.25)) / 0.9));
  const kP = smooth(clamp((t - (T3.punishN - 0.25)) / 0.9));
  const kEq = ramp(t, T3.punishEnd - 0.05, 0.25);
  const X0 = 110, X1 = 1180;
  const bar = (y: number, k: number, col: string, glow: string, label: string, at: number, labCol: string) => (
    <g>
      <text x={X0} y={y - 52} fontFamily={FONT} fontWeight={900} fontSize={50} fill={labCol} stroke={INK} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round"
        opacity={0.65 * ramp(t, T3.whatever - 0.05, 0.25) + 0.35 * ramp(t, at - 0.3, 0.2)}>{label}</text>
      <rect x={X0} y={y - 20} width={X1 - X0} height={40} rx={20} fill="#000" opacity={0.35} />
      <g mask="url(#h7bfade)">
        <rect x={X0} y={y - 20} width={(X1 - X0) * k} height={40} rx={20} fill={col} />
        <rect x={X0} y={y - 20} width={(X1 - X0) * k} height={40} rx={20} fill={glow} opacity={0.35} style={{filter: 'blur(14px)'}} />
        {/* small chevrons travelling right: it keeps going */}
        {k > 0.98 && Array.from({length: 5}).map((_, i) => {
          const x = X0 + 60 + (((t * 160) + i * 200) % (X1 - X0 - 60));
          return <path key={i} d={`M ${x} ${y - 12} L ${x + 14} ${y} L ${x} ${y + 12}`} stroke="#1A0C06" strokeWidth={5} fill="none" opacity={0.55} />;
        })}
      </g>
      <circle cx={X0} cy={y} r={26} fill={col} stroke={INK} strokeWidth={6} opacity={k > 0.01 ? 1 : 0} />
    </g>
  );
  return (
    <Wrap t={t} seed="h7b" grade="trial" particles={null}>
      <Over>
        <Desk t={t} warm={0.9} />
        <defs><linearGradient id="h7bg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff" /><stop offset="0.62" stopColor="#fff" /><stop offset="0.93" stopColor="#fff" stopOpacity={0} /></linearGradient>
          <mask id="h7bfade"><rect width={1080} height={1920} fill="url(#h7bg)" /></mask></defs>
        <Callout x={540} y={330} text="SAME WORD = SAME LENGTH" sub="“ETERNAL” · BOTH TIMES" k={ramp(t, T3.whatever - 0.05, 0.25)} size={52} col="#FFE08A" />
        <g transform={`translate(420 820) scale(${z}) translate(-420 -820)`}>
          {bar(640, kL, '#F2C24E', '#FFE7A0', 'ETERNAL LIFE', T3.lifeN, '#FFE08A')}
          {bar(990, kP, '#E2582E', '#FF9A60', 'ETERNAL PUNISHMENT', T3.punishN, '#FFB08A')}
          {/* the equals lock */}
          <g opacity={kEq} transform={`translate(${X0 + 50} 815) scale(${0.8 + 0.2 * kEq})`}>
            <rect x={-46} y={-26} width={92} height={16} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
            <rect x={-46} y={10} width={92} height={16} rx={8} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
          </g>
          <text x={X0 + 120} y={832} fontFamily={FONT} fontWeight={900} fontSize={44} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={kEq}>IF ONE LASTS, BOTH LAST</text>
        </g>
      </Over>
    </Wrap>
  );
};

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
  // v3.4: a wool blanket over his lap, soft mounds where his legs and knees are under it (a log-like roll and a hard box both
  // misread); the same purple wool as the blanket on the bed
  const z0 = DAN.bedZ + 0.25, y0 = DAN.bedTop + 0.06;
  return <group>
    <mesh position={[0.1, y0, z0]} scale={[0.78, 0.17, 0.4]}><sphereGeometry args={[1, 32, 20]} /><meshStandardMaterial color="#6A5880" roughness={0.95} /></mesh>
    <mesh position={[0.3, y0 + 0.07, z0 + 0.12]} scale={[0.34, 0.14, 0.26]}><sphereGeometry args={[1, 24, 16]} /><meshStandardMaterial color="#6A5880" roughness={0.95} /></mesh>
  </group>;
}
const visionLight = (t: number) => ({color: '#FFB050', angle: 270, strength: 0.55 + 0.35 * Math.sin(t * 7) * 0.2});
export const S9: React.FC<ShotProps> = ({t}) => {
  const a = 17.84, b = 18.62, c = T.fireR - 0.02, d = T.flowing - 0.04;
  if (t < c) {
    const close = t >= b;
    return (
      <View t={t} preset={NIGHT_D} seed="h9" grade="revelation" set={<DanielRoom />} fg3d={BLANKET} particles="embers"
        keys={close ? [fr(b, DH, 1.5, 800, 4, 1, 30), fr(c, DH, 1.35, 800, 4, 1, 30)] : [fr(a, DH, 3.3, 700, -14, -6, 34), fr(b, DH, 3.0, 700, -12, -6, 34)]}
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
        <g transform={`translate(540 700) scale(${1 + 0.06 * (t - c)}) translate(-540 -700)`}><ThroneVision t={t} river={ramp(t, c + 0.1, 0.9)} cy={520} /></g>
        <Stamp text="DANIEL 7:10" t={t} at={d} />
        <Callout x={540} y={470} text="THE FIRE COMES FROM GOD" k={ramp(t, T.god1 - 0.1, 0.25)} size={52} col="#FFE08A" />
      </Over>
    </Wrap>
  );
};

/* ================= S10 (20.92 → 24.32): "Hebrews says, 'Our God is a consuming fire.'" — v2: the verse IN ENGLISH on a papyrus
   leaf, read along word by word as the narrator says it; on "consuming" flames rise across the whole bottom edge, corner to
   corner, the frame warms slightly orange and tiny embers drift up — the words stay readable above the fire ================= */
const HEB_WORDS: [string, number, boolean?][] = [['for', 21.95], ['our', 22.06], ['God', 22.38], ['is', 22.76], ['a', 22.88], ['consuming', 22.98, true], ['fire.', 23.78, true]];
export const S10: React.FC<ShotProps> = ({t}) => {
  const heat = ramp(t, T.consuming - 0.08, 0.9);
  const z = 1 + 0.035 * smooth((t - 20.92) / 3.4);
  return (
    <AbsoluteFill>
    <Wrap t={t} seed="h10" grade="neutral" particles={null}>
      <Over>
        <rect width={1080} height={1920} fill="#1A0C07" />
        <ellipse cx={540} cy={860} rx={760} ry={700} fill="#FFB060" opacity={0.12} style={{filter: 'blur(60px)'}} />
      </Over>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${z})`, transformOrigin: '50% 45%'}}>
        <PapyrusEN t={t} words={HEB_WORDS} heat={heat} rot={-1.5 + (t - 21) * 0.25} />
      </div>
      <Over>
        <Callout x={540} y={330} text="HEBREWS 12:29" k={ramp(t, T.hebrews, 0.2)} size={52} col="#FFFFFF" />
      </Over>
    </Wrap>
    {/* the fire is drawn over the vignette so its yellow cores stay bright (a dark vignette over yellow reads as olive) */}
    <Over><BottomFire t={t} k={heat} /></Over>
    </AbsoluteFill>
  );
};

/* ================= S11 (24.32 → 28.76): "But in the 300s, a bishop named Basil saw fire's two powers:" — v2 (owner: "where is
   Basil? … change it to where he's from"): (A) his city — Caesarea in Cappadocia on its high plain under snowy Mount Argaeus,
   the basilica's red roof among the houses; (B) on "Basil": Basil preaching from the marble ambo inside his basilica — the
   apse mosaic beside him (never behind his head), polycandela, a window onto the same snowy mountain ================= */
export const S11: React.FC<ShotProps> = ({t}) => {
  const cut = T.basil - 0.05;
  if (t < cut) {
    const u = smooth((t - 24.32) / (cut - 24.32));
    const z = lerp(1.0, 1.12, u);
    return (
      <Wrap t={t} seed="h11a" grade="neutral" particles={null}>
        <Over>
          <g transform={`translate(510 1080) scale(${z}) translate(-510 -1080)`}><CaesareaView t={t} /></g>
          <Stamp text="IN THE 300s" t={t} at={T.s300} />
          <Callout x={600} y={300} text="CAESAREA" sub="CAPPADOCIA · TODAY'S TURKEY" k={ramp(t, 24.4, 0.25)} size={60} col="#FFFFFF" />
        </Over>
      </Wrap>
    );
  }
  const z = lerp(1.0, 1.05, smooth((t - cut) / 2.3));
  return (
    <Wrap t={t} seed="h11b" grade="neutral" particles="dust" light={{color: '#FFF0D0', angle: 60, strength: 0.6}}>
      <Over>
        <g transform={`translate(560 900) scale(${1 + (z - 1) * 0.5}) translate(-560 -900)`}><BasilicaInside t={t} /></g>
        <g transform={`translate(630 900) scale(${z}) translate(-630 -900)`}>
          <CharacterRig look={BASIL} x={630} y={1660} scale={1.28} t={t} seed={91} holy acting={[[-1, 'conviction', 0.55]]} pose="explain"
            handShape={{l: 'relaxed', r: 'palmUp'}} turn={-0.12} aim={[-0.05, 0.02]}
            light={{color: '#FFE8C0', angle: 50, strength: 0.8}} formLight bounce="#C8A880" shadow={false} roundShoulders feetHidden />
          <Ambo x={630} y={1420} s={0.82} />
        </g>
        <Label x={540} y={330} text="BASIL OF CAESAREA" size={56} color="#FFFFFF" t={t} at={T.basil} />
        <Label x={540} y={400} text="ON PSALM 29:7" size={38} color="#FFE08A" t={t} at={T.basil + 0.2} />
      </Over>
    </Wrap>
  );
};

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
  // v2 (owner: the man "facing away … looks strange"; restaged): ONE flame on a bronze stand in the middle; the woman on its LIT
  // side and the man on its DARK side, both turned toward it. On "divides" the flame parts: her half shines on her face, his half
  // burns dark red and gives no light — his face stays in shadow. A slow push-in, no truck (both stay in frame).
  const split = ramp(t, T.divides + 0.1, 0.7);
  const darkHalf = ramp(t, T.burning - 0.3, 0.6);
  const savedK = ramp(t, T.lightS - 0.45, 0.8), lostK = ramp(t, T.noLight - 0.4, 0.5);
  const z = lerp(1.0, 1.07, smooth((t - 30.9) / 6.6));
  const FX = 540, FY = 770;
  // v3 (owner: the man must NOT sit in darkness until the flame goes dark for him): both stand in the same warm light of the
  // whole flame until his half darkens on "the burning"; only then does the shadow fall over him
  const gone = Math.max(darkHalf, lostK);
  return (
    <Wrap t={t} seed="h13" grade="neutral" particles={null}>
      <Over>
        <rect width={1080} height={1920} fill="#050403" />
        <g transform={`translate(540 900) scale(${z}) translate(-540 -900)`}>
          {/* her side of the room takes the light; his stays black */}
          <rect x={-100} y={0} width={640} height={1920} fill="#2A1A0C" opacity={0.4 + 0.6 * split} />
          <ellipse cx={300} cy={850} rx={560} ry={760} fill="#FFC060" opacity={0.12 + 0.28 * savedK} style={{filter: 'blur(60px)'}} />
          <rect x={540} y={0} width={640} height={1920} fill="#2A1A0C" opacity={(0.4 + 0.6 * split) * (1 - gone)} />
          <ellipse cx={780} cy={850} rx={560} ry={760} fill="#FFC060" opacity={(0.12 + 0.14 * split) * (1 - gone)} style={{filter: 'blur(60px)'}} />
          <ellipse cx={860} cy={900} rx={380} ry={700} fill="#5A1A08" opacity={0.3 * lostK} style={{filter: 'blur(50px)'}} />
          {/* stone floor */}
          <rect x={-100} y={1660} width={1280} height={400} fill="#1A120C" />
          <rect x={-100} y={1660} width={640} height={400} fill="#3A2614" opacity={0.6 * Math.max(savedK, 0.5)} />
          <rect x={540} y={1660} width={640} height={400} fill="#3A2614" opacity={0.3 * (1 - gone)} />
          <g style={{filter: `brightness(${lerp(0.35, 1, Math.max(savedK, 0.8))})`}}>
            <CharacterRig look={SAVED} x={250} y={1650} scale={1.42} t={t} seed={33} acting={[[-1, 'serene', 0.7]]} turn={0.5} aim={[0.7, -0.3]} pitch={-0.15}
              light={{color: '#FFC870', angle: 20, strength: 1}} formLight bounce="#FFD8A0" handShape={{l: 'relaxed', r: 'relaxed'}} shadow={false} autoPose={false} roundShoulders />
          </g>
          <g style={{filter: `brightness(${lerp(0.92, 0.3, gone)}) saturate(${lerp(1, 0.45, gone)}) drop-shadow(-4px 0 7px rgba(200,60,20,${0.5 * darkHalf}))`}}>
            <CharacterRig look={LOST} x={830} y={1658} scale={1.42} t={t} seed={34} acting={[[-1, 'concern', 0.6]]} turn={-0.5} aim={[-0.7, -0.3]} pitch={-0.15}
              light={{color: mixC('#FFC870', '#3A1A10', gone), angle: 160, strength: lerp(1, 0.15, gone)}} formLight bounce="#FFD8A0" handShape={{l: 'relaxed', r: 'relaxed'}} shadow={false} autoPose={false} roundShoulders />
          </g>
          {/* the shadow lying over his face */}
          <ellipse cx={815} cy={840} rx={190} ry={210} fill="#050302" opacity={0.75 * gone} style={{filter: 'blur(40px)'}} />
          {/* v3.4 (owner: the dish must be "on a skinny stand … not just floating"): a real bronze lampstand — a deep bowl on a
              collar, a slender stem with two knops, a tripod with paw feet standing ON the floor, and its contact shadow */}
          <defs>
            <linearGradient id="lsStem" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#E8B868" /><stop offset="0.35" stopColor="#A87438" /><stop offset="1" stopColor="#4A2C12" /></linearGradient>
            <linearGradient id="lsBowl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C8924A" /><stop offset="1" stopColor="#5A3616" /></linearGradient>
          </defs>
          <ellipse cx={FX} cy={1672} rx={150} ry={16} fill="#000" opacity={0.7} style={{filter: 'blur(6px)'}} />
          <g stroke={INK} strokeWidth={4} strokeLinejoin="round">
            {/* tripod legs curving out to paw feet */}
            {[-1, 1].map((sd) => <path key={sd} d={`M ${FX + sd * 10} 1590 C ${FX + sd * 40} 1610, ${FX + sd * 90} 1630, ${FX + sd * 112} 1662`} stroke="#5A3616" strokeWidth={14} fill="none" strokeLinecap="round" />)}
            {[-1, 1].map((sd) => <path key={`h${sd}`} d={`M ${FX + sd * 10} 1590 C ${FX + sd * 40} 1610, ${FX + sd * 90} 1630, ${FX + sd * 112} 1662`} stroke="#C8924A" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />)}
            <path d={`M ${FX} 1592 L ${FX} 1668`} stroke="#4A2C12" strokeWidth={13} strokeLinecap="round" fill="none" />
            {[[FX - 116, 1664], [FX + 116, 1664], [FX, 1670]].map(([px, py], i) => <ellipse key={i} cx={px} cy={py} rx={20} ry={9} fill="#6A4220" />)}
            <ellipse cx={FX} cy={1590} rx={30} ry={11} fill="#8A5A28" />
            {/* the slender stem with two knops */}
            <rect x={FX - 11} y={FY + 96} width={22} height={1590 - FY - 96} fill="url(#lsStem)" />
            {[0.38, 0.66].map((u) => { const ky = FY + 96 + (1590 - FY - 96) * u; return <ellipse key={u} cx={FX} cy={ky} rx={24} ry={11} fill="url(#lsStem)" />; })}
            {/* the collar the bowl sits on */}
            <path d={`M ${FX - 22} ${FY + 100} L ${FX - 40} ${FY + 72} L ${FX + 40} ${FY + 72} L ${FX + 22} ${FY + 100} Z`} fill="url(#lsStem)" />
            {/* the deep bowl */}
            <path d={`M ${FX - 210} ${FY + 4} Q ${FX - 176} ${FY + 70} ${FX - 46} ${FY + 76} L ${FX + 46} ${FY + 76} Q ${FX + 176} ${FY + 70} ${FX + 210} ${FY + 4} Z`} fill="url(#lsBowl)" />
          </g>
          <path d={`M ${FX - 196} ${FY + 14} Q ${FX - 160} ${FY + 58} ${FX - 60} ${FY + 66}`} stroke="#F6CC80" strokeWidth={5} fill="none" opacity={0.75} />
          {/* the oil inside the rim */}
          <ellipse cx={FX} cy={FY + 4} rx={206} ry={20} fill="#2A1608" />
          <OneFlame x={FX} y={FY + 16} s={1.15} t={t} light={0.3} split={split * 0.42} darkHalf={darkHalf} bed={false} />
          {/* the bowl's front lip in front of the flame foot, so the flame sits IN the bowl */}
          <path d={`M ${FX - 212} ${FY + 4} Q ${FX} ${FY + 30} ${FX + 212} ${FY + 4} Q ${FX} ${FY + 48} ${FX - 212} ${FY + 4} Z`} fill="#8A5A28" stroke={INK} strokeWidth={4} />
          <path d={`M ${FX - 200} ${FY + 8} Q ${FX} ${FY + 32} ${FX + 200} ${FY + 8}`} stroke="#F6CC80" strokeWidth={4} fill="none" opacity={0.85} />
        </g>
        <Callout x={540} y={330} text="“DIVIDES THE FLAMES OF FIRE”" sub="PSALM 29:7 · BASIL" k={ramp(t, T.divides, 0.25) * (1 - ramp(t, T.lightS - 0.3, 0.2))} size={44} col="#FFE08A" />
        <Label x={250} y={430} text="SAVED" size={50} color="#FFE08A" t={t} at={T.saved - 0.1} />
        <Label x={830} y={430} text="LOST" size={50} color="#C8A0A0" t={t} at={T.lost - 0.1} />
      </Over>
    </Wrap>
  );
};

/* ================= S15 (37.52 → 39.34): "Fire and darkness." — CALLBACK: the frame-0 picture from a new angle, now understood:
   the fire still burns beyond the ridge, it lights nothing, the night stands beside it ================= */
export const S15: React.FC<ShotProps> = ({t}) => (
  <View t={t} preset={DUSK} seed="h15" grade="trial" set={<OlivesSet t={t} clearEast />} particles={null}
    keys={[fr(37.5, [JH[0] - 0.3, JH[1], JH[2]], 3.6, 1000, 24, -12, 32), fr(39.4, [JH[0] - 0.3, JH[1], JH[2]], 3.3, 990, 20, -11, 32)]}
    under={(cam) => <EastSky t={t} together light={0.3} horizon={eastHorizon(cam)} />}
    people={[jesus({acting: [[-1, 'conviction', 0.45]], turn: 0.25, aim: [0.3, -0.05], pose: 'idle', handShape: {l: 'relaxed', r: 'relaxed'}}), ...listeners([0, 0], true)]}
    fg3d={SEAT_FRONT}
    overlay={() => <Callout x={540} y={330} text="FIRE WITH NO LIGHT" sub="BOTH AT ONCE" k={ramp(t, T.dark3 - 0.05, 0.25)} size={60} col="#FFB060" />}
/>
);

/* ================= S16 (39.34 → 41.18): "Who was that fire prepared for?" — the English page again on 25:41: "the eternal fire"
   lit, "prepared for" lights up gold on the word, and who it is for still sits in shadow — the next shot answers ================= */
export const S16: React.FC<ShotProps> = ({t}) => {
  const k = ramp(t, T.prepared1 - 0.1, 0.4);
  const yF = MATT_L.markY.fire - 16;
  const s = lerp(1.1, 1.18, smooth((t - 39.3) / 1.9));
  const top = 880 - yF * s;
  return (
    <Wrap t={t} seed="h16" grade="trial" particles={null}>
      <Over><Desk t={t} /></Over>
      {MATT_PAGE({fire: {k: 1, col: 'rgba(255,128,40,0.6)', ink: '#5A1206', bold: true}, prep41: {k, col: 'rgba(255,214,74,0.75)', ink: '#3A2600', bold: true},
        devil: {k: 0, hide: 1}}, 540, top, s, 1230, 410, 90)}
      <Over>
        <Callout x={540} y={320} text="PREPARED FOR WHO?" k={ramp(t, T.prepared1, 0.25)} size={64} col="#FFE08A" />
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
        <g transform={`translate(540 1150) scale(${1 + 0.07 * smooth(k)}) translate(-540 -1150)`}>
          <ScorchedGround t={t} top={1372} />
          {/* v3.4: two layers of many narrower tongues (a darker, taller rank behind) so the fire reads as fire, not a row of teeth */}
          <FireWall t={t} x0={-120} x1={1200} base={1400} height={900} light={0.35} seed={21} n={30} noFloor o={0.85} />
          <FireWall t={t} x0={-80} x1={1160} base={1410} height={700} light={0.7} seed={13} n={34} noFloor />
          {/* the seam where the flames stand on the plain: white-hot, softened */}
          <ellipse cx={540} cy={1395} rx={760} ry={26} fill="#FFC060" opacity={0.55 + 0.15 * Math.sin(t * 4)} style={{filter: 'blur(14px)'}} />
          {/* a ragged rocky lip in front of the flame feet, rim-lit: the fire burns up from behind the near edge of the plain */}
          <path d={'M -120 1460 ' + Array.from({length: 25}).map((_, i) => `L ${-120 + i * 55} ${1418 + Math.sin(i * 2.7) * 10 + Math.sin(i * 1.3 + 1) * 8}`).join(' ') + ' L 1230 1460 Z'} fill="#24120B" />
          <path d={'M -120 ' + (1418 + Math.sin(1) * 8) + ' ' + Array.from({length: 25}).map((_, i) => `L ${-120 + i * 55} ${1418 + Math.sin(i * 2.7) * 10 + Math.sin(i * 1.3 + 1) * 8}`).join(' ')} stroke="#FFB050" strokeWidth={3} fill="none" opacity={0.75} />
          <SpookAir t={t} k={smooth(k)} top={1372} />
          <Shadows t={t} k={smooth(k)} />
        </g>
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

/* ================= S19 (45.55 → end): "That fire wasn't made for you." — v4 (owner: the seated ending felt flat): Jesus RISES
   on "That", the dark fire still burning beyond the ridge behind Him (the hook's picture, so the loop lands); on "made" one
   palm-up hand comes forward to the viewer at chest height, arriving on "you"; the fire sinks and the warm dusk returns as He
   offers it. Low angle (authority), camera rising with Him and pushing in; cut 0.4 s after "you" → whip into frame 0.
   Sit-to-stand (biomechanical-acting): 4-frame dip, eased rise ~0.6 s, 1.5 cm overshoot, settle. The whole figure rises with its world position; the rock in front hides the legs. */
const RISE0 = T.that - 0.16, RISE = 0.62;
const riseAt = (t: number) => {
  const dip = -0.025 * Math.sin(Math.PI * clamp((t - (RISE0 - 0.14)) / 0.14));          // anticipation: settle into the seat
  const u = clamp((t - RISE0) / RISE);
  const up = 1 - Math.pow(1 - u, 3);                                                     // ease-out: push hard, arrive softly
  const over = 0.035 * Math.sin(Math.PI * clamp((t - (RISE0 + RISE)) / 0.3)) * (u >= 1 ? 1 : 0);   // tiny overshoot → settle
  return (t < RISE0 ? dip : 0) + SIT * up + over;
};
export const S19: React.FC<ShotProps> = ({t}) => {
  const r = riseAt(t);
  const pos: V3 = [JP[0], JP[1] + r, JP[2]];
  const head0: V3 = [JH[0] + 0.3, JH[1], JH[2]], head1: V3 = [JH[0] + 0.3, JH[1] + SIT, JH[2]];
  // the offering hand: leaves the side on "made", arrives palm-up at chest height on "you", small settle
  const offer = smooth(clamp((t - (T.made - 0.22)) / 0.62));
  const settle = 1 + 0.04 * Math.sin(Math.PI * clamp((t - (T.made + 0.4)) / 0.3));
  const rH: [number, number] = [lerp(104, 200, offer * settle), lerp(-222, -330, offer)];
  const sink = ramp(t, T.made - 0.05, 0.7);
  return (
    <View t={t} preset={{...DUSK, keyI: 2.5 + 0.5 * sink}} seed="h19" grade="covenant" set={<OlivesSet t={t} clearEast />} particles={null}
      keys={[fr(45.5, head0, 2.5, 760, -8, -7, 30), fr(RISE0 + 0.05, head0, 2.45, 760, -8, -8, 30),
        fr(RISE0 + RISE + 0.15, head1, 2.5, 560, -9, -10, 30), fr(48.2, head1, 2.3, 520, -8, -10, 30)]}
      under={(cam) => <EastSky t={t} horizon={eastHorizon(cam)} fire={0.85 - 0.6 * sink} dark={0.45 - 0.3 * sink} light={0.35 + 0.25 * sink} />}
      fg3d={SEAT_FRONT}
      people={[jesus({pos, clipUp: 0.34 - r, acting: [[-1, 'warm', 0.45], [T.made, 'warm', 0.6]], turn: 0.08, aim: [0.02, 0.03],
        hands: {l: [-102, -222], r: rH}, handShape: {l: 'relaxed', r: offer > 0.35 ? 'palmUp' : 'relaxed'}})]} />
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
