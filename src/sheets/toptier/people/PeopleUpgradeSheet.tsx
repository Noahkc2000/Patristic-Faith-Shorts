/* PEOPLE UPGRADE SHEET (top-tier people upgrade, 2026-12-24). A QA sheet, never part of a video.

   Four looks that are BUILT and WAITING for the owner's yes, each shown TODAY against WITH THE SWITCH on the same figures:
     page 0  eyes that show where they look      <LampstandStyle gaze="read">
     page 1  rest attitudes (no twin arms)       <LampstandStyle rest="natural">  /  <LampRig rest="natural">
     page 2  a formed shoe                       <LampstandStyle shoes="formed">
     page 3  a formed limb (an arm with an elbow) <LampstandStyle limbs="formed">
     page 4  all four together, holy figures included, at the sizes people have in a shot
     page 6  kneeling in a long robe: the squashed robe, the plain drawn lap, the lap in the person's own cloth (kneelSoft="dressed")
     page 7  the two kneels a new video can ask for, side by side: the rig's own pose="kneel" (a pool) and the drawn lap
     page 5  the eye look under a SMILE (a raised lower lid): a warm smile still shows the look, an eye that a felt smile
             narrows is left as it is (the look fades out as the eye closes, from either lid)

   One page per 100 frames:  GL=angle node tools/stills.mjs PeopleUpgradeSheet out/toptier/people/sheet 0,100,200,300,400,500,600 1
   The pictures of the same switches inside REAL finished shots are made by PeopleDecisionShots (same folder). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {type Look, type Pose, type HandKind} from '../../../characters/Person';
import {CHRIST, MONK} from '../../../characters/cast';
import {PETER_GOSPEL, GALILEAN_WOMAN, PHARISEE, FISHERMAN, JOHN_ELDER, SCRIBE, ROMAN_AUXILIARY, THEOTOKOS, ANDREW, SAMARITAN} from '../../../lore/loreCast';
import {LampstandStyle, LampRig, lampLook, type LampRigProps} from '../../../engine/Lampstand';
import {StoryScene} from '../../../engine/acting/StoryStage';
import {poseById} from '../../../engine/acting/StoryPoses';
import {type KneelSoft} from '../../../engine/BodyActions';
import {castPerson, castRig, mourning, type CastRole} from '../../../characters/Casting';

const INK = '#1B1611', RED = '#8E2A22', GREEN = '#1F5A32', BG = '#EDE3CC';
const FONT = 'Montserrat, Arial, sans-serif';
type P2 = [number, number];
type StyleP = {gaze?: 'read'; shoes?: 'formed'; limbs?: 'formed'; rest?: 'natural'};
type Fig = {look: Look; seed: number; holy?: boolean; turn?: number; aim?: P2; pose?: Pose; hands?: {l: P2; r: P2}; handShape?: {l?: HandKind; r?: HandKind};
  note?: string; rest?: LampRigProps['rest']; pitch?: number; face?: string; perf?: string};

const T = (p: {x: number; y: number; s?: number; c?: string; w?: number; a?: 'start' | 'middle' | 'end'; children: React.ReactNode}) => (
  <text x={p.x} y={p.y} textAnchor={p.a ?? 'middle'} fontFamily={FONT} fontWeight={p.w ?? 700} fontSize={p.s ?? 26} fill={p.c ?? INK}>{p.children}</text>
);

/** one figure, standing with its feet at (x, y) */
const One: React.FC<{f: Fig; x: number; y: number; scale: number; t: number}> = ({f, x, y, scale, t}) => (
  <LampRig look={lampLook(f.look)} x={x} y={y} scale={scale} t={t} seed={f.seed} holy={f.holy} turn={f.turn ?? 0} aim={f.aim} pose={f.pose} hands={f.hands}
    handShape={f.handShape} rest={f.rest} pitch={f.pitch} life={{blink: 0}} shadow
    acting={f.face ? [[-1, f.face]] as LampRigProps['acting'] : undefined} performance={f.perf ? [[-1, f.perf]] as LampRigProps['performance'] : undefined} />
);

/** a row of figures; `clip` shows only a window of each (heads, feet) */
const Row: React.FC<{figs: Fig[]; y: number; scale: number; t: number; style: StyleP; close?: boolean; x0?: number; x1?: number; label: string; labelC: string;
  clip?: {top: number; h: number}; notes?: boolean}> = ({figs, y, scale, t, style, close, x0 = 60, x1 = 1020, label, labelC, clip, notes}) => {
  const n = figs.length, dx = (x1 - x0) / n;
  const id = `c${Math.round(y)}${label.length}`;
  return (
    <g>
      <T x={Math.max(30, x0 - 30)} y={clip ? y - clip.top + 30 : y - 740 * scale - 18} a="start" s={24} c={labelC} w={800}>{label}</T>
      {clip && <clipPath id={id}><rect x={0} y={y - clip.top} width={1080} height={clip.h} /></clipPath>}
      <g clipPath={clip ? `url(#${id})` : undefined}>
        <LampstandStyle close={close} {...style}>
          {figs.map((f, i) => <One key={i} f={f} x={x0 + dx * (i + 0.5)} y={y} scale={scale} t={t} />)}
        </LampstandStyle>
      </g>
      {notes && figs.map((f, i) => f.note ? <T key={`n${i}`} x={x0 + dx * (i + 0.5)} y={clip ? y - clip.top + clip.h + 22 : y + 30} s={17} w={600} c="#4A4238">{f.note}</T> : null)}
    </g>
  );
};

const Title: React.FC<{a: string; b: string}> = ({a, b}) => (
  <g>
    <rect x={0} y={0} width={1080} height={104} fill="#2A2420" />
    <T x={540} y={46} s={34} c="#F4E9D0" w={800}>{a}</T>
    <T x={540} y={84} s={21} c="#E6C65C" w={600}>{b}</T>
  </g>
);

/* ---------------- page 0: gaze ---------------- */
const GAZE_A: Fig[] = [-1, -0.5, 0, 0.5, 1].map((v, i) => ({look: [PETER_GOSPEL, GALILEAN_WOMAN, JOHN_ELDER, SCRIBE, ANDREW][i], seed: 3 + i, aim: [v, 0] as P2, note: v === 0 ? 'straight ahead' : `look ${v < 0 ? 'left' : 'right'} ${Math.abs(v)}`}));
const GAZE_B: Fig[] = [
  {look: GALILEAN_WOMAN, seed: 21, aim: [0, -0.9], note: 'eyes up'},
  {look: PETER_GOSPEL, seed: 22, aim: [0, 0.9], note: 'eyes down'},
  {look: SCRIBE, seed: 23, aim: [-0.8, -0.5], note: 'up and left'},
  {look: JOHN_ELDER, seed: 24, turn: 0.4, aim: [0.8, 0], note: 'head + eyes right'},
  {look: CHRIST, seed: 25, holy: true, aim: [0.7, 0], note: 'holy: a quiet look'},
];
const GAZE_TWO: Fig[] = [
  {look: PETER_GOSPEL, seed: 31, turn: 0.35, aim: [0.8, 0]},
  {look: GALILEAN_WOMAN, seed: 32, turn: -0.35, aim: [-0.8, 0.1]},
  {look: FISHERMAN, seed: 33, turn: 0.3, aim: [0.85, -0.5]},
  {look: JOHN_ELDER, seed: 34, turn: -0.3, aim: [-0.85, 0.5]},
];
const PageGaze: React.FC = () => (
  <g>
    <Title a="1 · EYES THAT SHOW WHERE THEY LOOK" b='gaze="read"  ·  straight ahead it is the eye of today' />
    <Row figs={GAZE_A} y={690} scale={0.62} t={2} style={{}} close label="TODAY" labelC={RED} clip={{top: 560, h: 300}} />
    <Row figs={GAZE_A} y={1000} scale={0.62} t={2} style={{gaze: 'read'}} close label="WITH THE SWITCH" labelC={GREEN} clip={{top: 560, h: 300}} notes />
    <Row figs={GAZE_B} y={1370} scale={0.62} t={2} style={{}} close label="TODAY" labelC={RED} clip={{top: 560, h: 300}} />
    <Row figs={GAZE_B} y={1680} scale={0.62} t={2} style={{gaze: 'read'}} close label="WITH THE SWITCH" labelC={GREEN} clip={{top: 560, h: 300}} notes />
    <T x={540} y={1500} s={22} w={800}>AT THE SIZE OF A SHOT: who is looking at whom?</T>
    <g>
      <LampstandStyle>{GAZE_TWO.map((f, i) => <One key={i} f={f} x={90 + i * 118 + (i > 1 ? 30 : 0)} y={1900} scale={0.3} t={2} />)}</LampstandStyle>
      <LampstandStyle gaze="read">{GAZE_TWO.map((f, i) => <One key={i} f={f} x={590 + i * 118 + (i > 1 ? 30 : 0)} y={1900} scale={0.3} t={2} />)}</LampstandStyle>
      <T x={280} y={1540} s={20} c={RED} w={800}>TODAY</T><T x={780} y={1540} s={20} c={GREEN} w={800}>WITH THE SWITCH</T>
    </g>
  </g>
);

/* ---------------- page 1: rest ---------------- */
const REST: Fig[] = [
  {look: PHARISEE, seed: 41}, {look: PETER_GOSPEL, seed: 42}, {look: GALILEAN_WOMAN, seed: 43}, {look: JOHN_ELDER, seed: 44}, {look: SCRIBE, seed: 46}, {look: CHRIST, seed: 47, holy: true},
];
const REST_FIX: Fig[] = [
  {look: PHARISEE, seed: 51, rest: {attitude: 'hang', side: 'l'}, note: 'hang'},
  {look: PETER_GOSPEL, seed: 52, rest: {attitude: 'gather', side: 'l'}, note: 'gather'},
  {look: GALILEAN_WOMAN, seed: 53, rest: {attitude: 'sling', side: 'l'}, note: 'sling'},
  {look: JOHN_ELDER, seed: 54, rest: {attitude: 'sling', side: 'r'}, note: 'sling, other side'},
  {look: SCRIBE, seed: 55, rest: {attitude: 'gather', side: 'r'}, note: 'gather, other side'},
  {look: CHRIST, seed: 56, holy: true, rest: 'natural', note: 'holy: hang'},
];
const PageRest: React.FC = () => (
  <g>
    <Title a="2 · ARMS THAT REST LIKE A PERSON'S" b='rest="natural"  ·  only when the scene gave the arms nothing to do' />
    <Row figs={REST} y={540} scale={0.5} t={3} style={{}} label="TODAY: every arm hangs the same way, both sides alike" labelC={RED} />
    <Row figs={REST} y={980} scale={0.5} t={3} style={{rest: 'natural'}} label="WITH THE SWITCH, at 3 seconds" labelC={GREEN} />
    <Row figs={REST} y={1420} scale={0.5} t={24} style={{rest: 'natural'}} label="THE SAME PEOPLE at 24 seconds (an attitude is held for 12 to 20 s)" labelC={GREEN} />
    <Row figs={REST_FIX} y={1860} scale={0.5} t={3} style={{}} label="THE THREE ATTITUDES: hang, gather the robe, hand in the mantle" labelC={INK} notes />
  </g>
);

/* ---------------- page 2: shoes ---------------- */
const SHOES: Fig[] = [
  {look: PETER_GOSPEL, seed: 61}, {look: GALILEAN_WOMAN, seed: 62}, {look: FISHERMAN, seed: 63}, {look: ROMAN_AUXILIARY, seed: 64}, {look: CHRIST, seed: 65, holy: true},
];
const PageShoes: React.FC = () => (
  <g>
    <Title a="3 · A SHOE THAT STANDS ON THE GROUND" b='shoes="formed"  ·  same place, same size, same colour' />
    <Row figs={SHOES} y={600} scale={0.6} t={2} style={{}} label="TODAY: a dark oval" labelC={RED} />
    <Row figs={SHOES} y={1110} scale={0.6} t={2} style={{shoes: 'formed'}} label="WITH THE SWITCH: a flat sole and a rounded toe" labelC={GREEN} />
    <T x={540} y={1180} s={22} w={800}>THE FEET, CLOSE</T>
    <Row figs={SHOES.slice(0, 3)} y={1470} scale={1.5} t={2} style={{}} close label="TODAY" labelC={RED} clip={{top: 250, h: 300}} x0={-40} x1={1120} />
    <Row figs={SHOES.slice(0, 3)} y={1800} scale={1.5} t={2} style={{shoes: 'formed'}} close label="WITH THE SWITCH" labelC={GREEN} clip={{top: 250, h: 300}} x0={-40} x1={1120} />
  </g>
);

/* ---------------- page 3: limbs ---------------- */
const LIMBS: Fig[] = [
  {look: PHARISEE, seed: 71, pose: 'explain', note: 'sleeve, explaining'},
  {look: FISHERMAN, seed: 72, hands: {l: [-104, -222], r: [150, -330]}, handShape: {l: 'relaxed', r: 'palmUp'}, note: 'bare arm, offering'},
  {look: MONK, seed: 73, pose: 'handOnHeart', note: 'wide sleeve'},
  {look: PETER_GOSPEL, seed: 74, pose: 'stop', note: 'palm raised'},
  {look: ROMAN_AUXILIARY, seed: 75, hands: {l: [-150, -300], r: [108, -222]}, handShape: {l: 'fist', r: 'relaxed'}, note: 'bare arm, bent'},
];
const PageLimbs: React.FC = () => (
  <g>
    <Title a="4 · AN ARM WITH AN ELBOW" b='limbs="formed"  ·  one limb that bends, not two bars and a disc' />
    <Row figs={LIMBS} y={590} scale={0.5} t={2} style={{}} label="TODAY" labelC={RED} />
    <Row figs={LIMBS} y={1090} scale={0.5} t={2} style={{limbs: 'formed'}} label="WITH THE SWITCH" labelC={GREEN} notes />
    <T x={540} y={1180} s={22} w={800}>THE ELBOWS, CLOSE</T>
    <Row figs={[LIMBS[1], LIMBS[0], LIMBS[4]]} y={1770} scale={1.25} t={2} style={{}} close label="TODAY" labelC={RED} clip={{top: 570, h: 345}} x0={-10} x1={1090} />
    <Row figs={[LIMBS[1], LIMBS[0], LIMBS[4]]} y={2125} scale={1.25} t={2} style={{limbs: 'formed'}} close label="WITH THE SWITCH" labelC={GREEN} clip={{top: 570, h: 345}} x0={-10} x1={1090} />
  </g>
);

/* ---------------- page 4: all four ---------------- */
const ALL: Fig[] = [
  {look: CHRIST, seed: 81, holy: true, turn: 0.3, aim: [0.7, 0]},
  {look: THEOTOKOS, seed: 82, holy: true, turn: -0.3, aim: [-0.7, 0.2]},
  {look: PETER_GOSPEL, seed: 83, turn: 0.35, aim: [0.8, 0]},
  {look: FISHERMAN, seed: 84, turn: -0.3, aim: [-0.8, 0], pose: 'explain'},
  {look: GALILEAN_WOMAN, seed: 85, turn: -0.35, aim: [-0.8, 0.3]},
];
const ALL4: StyleP = {gaze: 'read', shoes: 'formed', limbs: 'formed', rest: 'natural'};
const PageAll: React.FC = () => (
  <g>
    <Title a="5 · ALL FOUR TOGETHER" b="holy figures stay calm · the look stays simple and the same on everyone" />
    <Row figs={ALL} y={620} scale={0.62} t={4} style={{}} label="TODAY" labelC={RED} />
    <Row figs={ALL} y={1150} scale={0.62} t={4} style={ALL4} label="WITH ALL FOUR SWITCHES" labelC={GREEN} />
    <T x={540} y={1202} s={22} w={800}>AT THE SIZE PEOPLE HAVE IN A WIDE SHOT (about 310 px tall)</T>
    <Row figs={ALL} y={1550} scale={0.42} t={4} style={{}} label="TODAY" labelC={RED} />
    <Row figs={ALL} y={1900} scale={0.42} t={4} style={ALL4} label="WITH ALL FOUR" labelC={GREEN} />
  </g>
);

/* ---------------- page 5: the eye look under a smile ---------------- */
// a raised LOWER lid (a warm or felt smile) with the eyes aimed aside or up: the one lid state the other pages do not show.
// First render (2026-12-24): under 'gratitude' and 'warmJoy' the white took over the small arch that was left and the eye read
// as rolled. The rig now fades the look out as the eye closes from EITHER lid, so the last three columns must match TODAY.
const LIDS = (aim: P2): Fig[] => [
  {look: PETER_GOSPEL, seed: 61, aim, note: 'calm'},
  {look: GALILEAN_WOMAN, seed: 62, aim, face: 'warm', note: 'a warm smile'},
  {look: THEOTOKOS, seed: 63, aim, holy: true, perf: 'tender', note: 'tender (holy)'},
  {look: JOHN_ELDER, seed: 64, aim, perf: 'gratitude', note: 'thankful'},
  {look: ANDREW, seed: 65, aim, perf: 'warmJoy', note: 'a felt smile'},
];
const PageLids: React.FC = () => (
  <g>
    <Title a="6 · THE EYE LOOK UNDER A SMILE" b="a warm smile still shows the look  ·  an eye that a smile narrows is left as it is" />
    <Row figs={LIDS([0.8, 0])} y={690} scale={0.62} t={2} style={{}} close label="TODAY: all five look to the right" labelC={RED} clip={{top: 560, h: 300}} />
    <Row figs={LIDS([0.8, 0])} y={1000} scale={0.62} t={2} style={{gaze: 'read'}} close label="WITH THE SWITCH" labelC={GREEN} clip={{top: 560, h: 300}} notes />
    <Row figs={LIDS([-0.7, -0.7])} y={1370} scale={0.62} t={2} style={{}} close label="TODAY: all five look up and to the left" labelC={RED} clip={{top: 560, h: 300}} />
    <Row figs={LIDS([-0.7, -0.7])} y={1680} scale={0.62} t={2} style={{gaze: 'read'}} close label="WITH THE SWITCH" labelC={GREEN} clip={{top: 560, h: 300}} notes />
  </g>
);

/* ---------------- page 6: kneeling in a long robe ---------------- */
// The story poses, the floor actions and the planned touches draw a kneeling body as the STANDING robe squashed to half its
// height (the rig audit's KNEEL-BOX row). The drawn lap (`kneelSoft`) could only be asked for on a bare BodyActor, and it was
// one plain colour, so an outer robe, a hem border, stripes or a pattern stopped at the hips. Row 3 = `kneelSoft="dressed"`.
const K_BASE: Look = {...SAMARITAN, himation: undefined, gammadia: undefined, tassels: undefined, head: 'none', hairStyle: 'short', hair: '#2A1E16'};
const K_STRIPE: Look = {...K_BASE, robe: '#D8CCB0', robeShade: '#B8AC8E', sleeveColor: '#D8CCB0', stripes: '#6A3A2A', belt: '#4A3020'};
const K_HEM: Look = {...K_BASE, robe: '#3E5A8A', robeShade: '#2E4468', sleeveColor: '#3E5A8A', stripes: undefined, belt: '#C9A86A', hemBand: '#C8A040'};
const K_PAT: Look = {...K_BASE, stripes: undefined, belt: undefined, robe: '#E9E0CC', robeShade: '#CFC4AA', sleeveColor: '#E9E0CC', robePattern: {kind: 'zigzag', colors: ['#8E2A22', '#2F4A7A', '#B9853A']}};
const KNEELERS: {look: Look; pose: string; holy?: boolean; x: number; note: string}[] = [
  {look: CHRIST, pose: 'kneelPray', holy: true, x: 120, note: 'an outer robe (holy)'},
  {look: PETER_GOSPEL, pose: 'kneelBeforeFather', x: 330, note: 'an outer robe'},
  {look: K_STRIPE, pose: 'giftKneel', x: 545, note: 'stripes and a belt'},
  {look: K_PAT, pose: 'kneelPray', x: 760, note: 'patterned cloth'},
  {look: K_HEM, pose: 'kneelBeforeFather', x: 960, note: 'a border at the hem'},
];
const KRow: React.FC<{y: number; soft?: KneelSoft; label: string; labelC: string; notes?: boolean}> = ({y, soft, label, labelC, notes}) => (
  <g>
    <T x={30} y={y - 400} a="start" s={23} c={labelC} w={800}>{label}</T>
    <LampstandStyle>
      {KNEELERS.map((f, i) => (
        <StoryScene key={i} pose={poseById(f.pose)!} t={4} hold={30} x={f.x} groundY={y} k={0.44} look={lampLook(f.look)} holy={f.holy} seed={90 + i} kneelSoft={soft} />
      ))}
    </LampstandStyle>
    {notes && KNEELERS.map((f, i) => <T key={`n${i}`} x={f.x} y={y + 34} s={17} w={600} c="#4A4238">{f.note}</T>)}
  </g>
);
const PageKneel: React.FC = () => (
  <g>
    <Title a="7 · KNEELING IN A LONG ROBE" b="the lap in the person's own cloth  ·  now also for story poses, floor actions and touches" />
    <KRow y={600} label="TODAY IN A STORY POSE: the standing robe, squashed flat (a box)" labelC={RED} />
    <KRow y={1150} soft label="FIRST BUILD: a plain lap. Outer robe and trim stop at the hips" labelC="#8A6A1E" />
    <KRow y={1700} soft="dressed" label={'THE DRAWN LAP IN THE PERSON\'S OWN CLOTH: kneelSoft="dressed"'} labelC={GREEN} notes />
  </g>
);

/* ---------------- page 7: the rig's own kneel beside the drawn lap ---------------- */
// `<LampRig pose="kneel">` is the kneel of the older videos (Daniel, Forgive, Christmas): the body sinks and the robe is a
// drawn POOL that widens to the floor. The rig audit's KNEEL-BOX row does not look at it (it is another drawing than the
// squashed robe). This page puts it beside the drawn lap, the same five people, so that the two can be judged by eye.
const PageKneelTwo: React.FC = () => (
  <g>
    <Title a="8 · TWO WAYS TO KNEEL IN A LONG ROBE" b={'the rig\'s own pose="kneel" (a pool)  ·  the drawn lap in the person\'s own cloth'} />
    <T x={30} y={300} a="start" s={23} c="#8A6A1E" w={800}>{'THE RIG\'S OWN KNEEL: <LampRig pose="kneel"> (Daniel, Forgive, Christmas)'}</T>
    <LampstandStyle>
      {KNEELERS.map((f, i) => (
        <LampRig key={i} look={lampLook(f.look)} x={f.x} y={700} scale={0.44} t={4} seed={90 + i} holy={f.holy} pose="kneel" actionAt={0.3} />
      ))}
    </LampstandStyle>
    <KRow y={1500} soft="dressed" label={'THE DRAWN LAP IN THE PERSON\'S OWN CLOTH: kneelSoft="dressed"'} labelC={GREEN} notes />
  </g>
);

/* ---------------- page 8: mourners ---------------- */
// MOURNING (opt-in look fields `tornNeck`, `tornUnder`, `barefoot`, `ashes`, and the mantle drawn over the head; `mourning()`
// and the cast role 'mourner' in src/characters/Casting.ts; the evidence is src/lore/01 section 3.7 and Moed Katan 22b).
// The same six people twice: as they are, and in mourning. Then two closer strips, because the torn neckline must read at
// the size of a medium shot: in the next video a WHOLE neckline is the silent sign that the son's father has not died.
// A man's tear shows skin; a woman's shows her under-tunic; a long beard hides the tear, so that man always has ashes.
const MOURN_WHO: {sex: 'm' | 'f'; age: number; seed: number; role?: CastRole}[] = [
  {sex: 'm', age: 24, seed: 412, role: 'farmer'}, {sex: 'm', age: 38, seed: 433}, {sex: 'm', age: 57, seed: 451},
  {sex: 'm', age: 72, seed: 476}, {sex: 'f', age: 36, seed: 492}, {sex: 'f', age: 63, seed: 517}];
const mournRig = (i: number, on: boolean) => {
  const w = MOURN_WHO[i];
  // a working man (a bearer of the bier): any look, cast or named, can be put in mourning with `mourning(look)`
  if (w.role) { const r = castRig(castPerson({era: 'herodianJudea', sex: w.sex, age: w.age, seed: w.seed, role: w.role})); return on ? {...r, look: mourning(r.look, {ashes: true})} : r; }
  return castRig(castPerson({era: 'herodianJudea', sex: w.sex, age: w.age, seed: w.seed, role: on ? 'mourner' : 'any'}));
};
const MournRow: React.FC<{y: number; scale: number; on: boolean; who: number[]; clip?: {top: number; h: number}; label: string; labelC: string}> = ({y, scale, on, who, clip, label, labelC}) => {
  const dx = 1000 / who.length, id = `mo${Math.round(y)}${on ? 1 : 0}`;
  return (
    <g>
      <T x={30} y={clip ? y - clip.top - 14 : y - 800 * scale - 16} a="start" s={21} c={labelC} w={800}>{label}</T>
      {clip && <clipPath id={id}><rect x={0} y={y - clip.top} width={1080} height={clip.h} /></clipPath>}
      <g clipPath={clip ? `url(#${id})` : undefined}>
        <LampstandStyle close={scale > 0.8}>
          {who.map((k, i) => <LampRig key={i} {...mournRig(k, on)} x={40 + dx * (i + 0.5)} y={y} scale={scale} t={4} seed={300 + k} life={{blink: 0}} />)}
        </LampstandStyle>
      </g>
    </g>
  );
};
const PageMourning: React.FC = () => (
  <g>
    <Title a="9 · MOURNERS" b="a torn neckline, bare feet, the mantle over the head, ashes  ·  never black" />
    <MournRow y={570} scale={0.42} on={false} who={[0, 1, 2, 3, 4, 5]} label="AS THEY ARE: six people of first-century Judea" labelC="#8A6A1E" />
    <MournRow y={1000} scale={0.42} on who={[0, 1, 2, 3, 4, 5]} label={"IN MOURNING: castPerson({role: 'mourner'}), or mourning(look) on any look"} labelC={GREEN} />
    <MournRow y={1700} scale={0.8} on who={[0, 1, 2, 4]} clip={{top: 640, h: 460}} label="CLOSER: a short beard, a medium beard, a long beard (it hides the tear), a woman" labelC={GREEN} />
    <MournRow y={1884} scale={0.8} on who={[0, 2, 4]} clip={{top: 150, h: 180}} label="FEET: bare, no strap" labelC={GREEN} />
  </g>
);

export const PEOPLE_UPGRADE_PAGES = 9;
export const PeopleUpgradeSheet: React.FC = () => {
  const page = Math.min(PEOPLE_UPGRADE_PAGES - 1, Math.floor(useCurrentFrame() / 100));
  return (
    <AbsoluteFill style={{backgroundColor: BG}}>
      <svg width={1080} height={1920}>
        {page === 0 && <PageGaze />}
        {page === 1 && <PageRest />}
        {page === 2 && <PageShoes />}
        {page === 3 && <PageLimbs />}
        {page === 4 && <PageAll />}
        {page === 5 && <PageLids />}
        {page === 6 && <PageKneel />}
        {page === 7 && <PageKneelTwo />}
        {page === 8 && <PageMourning />}
      </svg>
    </AbsoluteFill>
  );
};
