/* QA sheet (Ultra T10, hands round two, 2026-12-19): THIRTY HAND JOBS, each at three sizes.
   props: {page: 0..5, detail?: 'auto' | 'full', only?: job id}
   Each row = one job: CLOSE (a hand about 150 px long) · MEDIUM (about 60 px) · FULL BODY, small (about 33 px).
   Every hand comes from the grip library (Grips.ts) or the two-hand solver (TwoHands.ts) - none is placed by eye.
   page 0  shafts + a hanging load:   staff · spear · sword · torch · bucket
   page 1  small things:              hanging lamp · reed pen · coin · key · stone
   page 2  round and flat things:     cup · bowl on the palm · book on the palm · cloth · the blessing
   page 3  hands alone / together:    pointing · praying · hands clasped · hands folded · hand on the heart
   page 4  two hands, one thing:      staff in both hands · spear in both hands · hauling a rope · water jar · open scroll
   page 5  with another person:       baby · breaking bread · handshake · taken by the wrist · hand on a shoulder
   In probe mode (tools/qa_fingers.mjs) every hand, cell and promised contact also reports its true screen position. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Look} from '../../characters/Person';
import {LampRig, lampLook, LAMPSTAND_STYLE} from '../Lampstand';
import {RigProbeMarks, probeOn} from '../qa/RigProbe';
import {DAVID, SAUL} from '../../goliath/GoliathCast';
import {CHRIST} from '../../characters/cast';
import {FISHERMAN, GALILEAN_WOMAN, SCRIBE, PETER_GOSPEL, ROMAN_AUXILIARY, PHARISEE, ANDREW, ZEALOT} from '../../lore/loreCast';
import {ReedPenHeld} from '../../props/Period1st';
import {gripFor} from './Grips';
import {TrueHand, AnyHandKind} from '../../characters/HandModel';
import {HandPlan, Pt, Placed, rigProps, shaftHold, prayerHands, claspedHands, foldedHands, handOnChest, jarHold, scrollOpen, breadHands, cradle,
  handshake, leadByWrist, handOnShoulder, oneHand, forearmAngle} from './TwoHands';
import {bothHands, Shaft, SpearHead, Sword, TorchHead, Bucket, HangingLampProp, Coin, Key, Stone, Cup, Bowl, BookOnPalm, ClothHung, Jar, OpenScroll, Rope, Swaddled, BreadHalf} from './HeldProps';

const INK = '#1B1611';
const L_ = (l: Look) => lampLook(l);
const MAN = L_(DAVID), FISHER = L_(FISHERMAN), WOMAN = L_(GALILEAN_WOMAN), WRITER = L_(SCRIBE), PETER = L_(PETER_GOSPEL), SOLDIER = L_(ROMAN_AUXILIARY),
  READER = L_(PHARISEE), ELDER = L_(SAUL), BROTHER = L_(ANDREW), ROUGH = L_(ZEALOT), JESUS = L_(CHRIST);

type RigX = Partial<React.ComponentProps<typeof LampRig>>;
/** one figure standing at the origin of its own frame (feet at 0,0), with the contact marks its plan promises */
const Fig: React.FC<{look: Look; t: number; seed?: number; plan?: HandPlan; at?: Placed; job: string; who?: string} & RigX> = ({look, t, seed = 3, plan, at, job, who = 'a', ...rest}) => {
  const p: Placed = at ?? {x: 0, y: 0, scale: 1};
  return (
    <g transform={`translate(${p.x} ${p.y}) scale(${p.scale})`}>
      <LampRig look={look} t={t} seed={seed} x={0} y={0} scale={1} pose="idle" weight={false} rim={false} darts={false} {...(plan ? rigProps(plan) : {})} {...rest} />
      {probeOn() && plan && plan.contacts.map((c, i) => (
        <RigProbeMarks key={i} rid={`${job}.${who}.${i}`} part="contact" info={{job, name: c.name, side: c.side, tol: c.tol}} pts={{c: c.at}} />
      ))}
    </g>
  );
};

type Job = {
  id: string; label: string; grip: string; note: string;
  /** centre of the close view and its width in rig units */
  focus: Pt; closeW?: number;
  /** the medium and full views as [x, y, width] (the height follows from the cell) */
  mid?: [number, number, number]; full?: [number, number, number];
  draw: (t: number) => React.ReactNode;
};

const one = (id: string, label: string, shape: Parameters<typeof gripFor>[0], look: Look, at: Pt, prop: (t: number) => React.ReactNode,
  o: {k?: 'l' | 'r'; th?: Record<string, unknown>; holdOver?: boolean; closeW?: number; focus?: Pt; seed?: number; rig?: RigX; note?: string} = {}): Job => {
  const g = gripFor(shape), k = o.k ?? 'r';
  const plan = oneHand(k, at, {kind: g.kind, ...g.opts, ...(o.th ?? {})});
  return {
    id, label, grip: `${g.name} · ${g.family}`, note: o.note ?? g.why, focus: o.focus ?? [at[0], at[1] + 10], closeW: o.closeW,
    draw: (t) => <Fig job={id} look={look} t={t} seed={o.seed ?? 3} plan={plan} hold={{[k]: prop(t)} as {l?: React.ReactNode; r?: React.ReactNode}}
      {...(o.holdOver ?? g.layer === 'on' ? {holdOver: {[k]: true}} : {})} {...(o.rig ?? {})} />,
  };
};
const shaft1 = (id: string, label: string, look: Look, through: Pt, angle: number, d: number, prop: (t: number) => React.ReactNode, o: {closeW?: number; seed?: number; note?: string} = {}): Job => {
  const plan = shaftHold({through, angle, d, at: {r: 0}}), g = gripFor({shape: 'shaft', d});
  return {id, label, grip: `${g.name} · ${g.family}`, note: o.note ?? g.why, focus: [through[0], through[1]], closeW: o.closeW,
    draw: (t) => <Fig job={id} look={look} t={t} seed={o.seed ?? 3} plan={plan} hold={{r: prop(t)}} />};
};

/* ------------------------------------------------ the thirty jobs ------------------------------------------------ */
const A: Placed = {x: -160, y: 0, scale: 1}, B: Placed = {x: 160, y: 0, scale: 0.96};
const PAIR_MID: [number, number, number] = [-330, -690, 660], PAIR_FULL: [number, number, number] = [-420, -760, 840];

const staff2 = shaftHold({through: [10, -300], angle: 90, d: 14, at: {l: -50, r: 14}});
const spear2 = shaftHold({through: [0, -236], angle: -14, d: 13, at: {l: -84, r: 84}});
const rope2 = shaftHold({through: [40, -290], angle: 55, d: 9, at: {l: -42, r: 40}, shape: 'rope'});
const jar2 = jarHold([0, -292], 104);
const scroll2 = scrollOpen([0, -300], 116, 11);
const baby2 = cradle('l');
const bread2 = breadHands([0, -300], 16, 34);
const shake = handshake(A, B);
const lead = leadByWrist(A, B);
// the blessing: palm to the viewer (roll 180), the forearm nearly upright so the fingers stand up; the elbow a little out
const bless2: HandPlan = {...oneHand('l', [-204, -388], {kind: 'bless', roll: 180, point: -94}), elbows: {l: [-154, -328]}};
const coinAt: Pt = [160, -372];
const comfort = handOnShoulder(A, B);
const pray2 = prayerHands([0, -372]);
const clasp2 = claspedHands([0, -338], 'r');
const fold2 = foldedHands([0, -226], 'r');
const heart2 = handOnChest('r');
// a scribe at his desk: both forearms forward on the desk, the pen hand on the sheet, the other hand flat on it
const desk = oneHand('r', [66, -236], {kind: 'tripod'}, {at: [-76, -232], th: {kind: 'rest', palm: [90, -70]}});
const keyAt: Pt = [172, -334], keyAng = forearmAngle(keyAt, 1);

const layered = (id: string, look: Look, seed: number, plan: HandPlan, between: React.ReactNode, rig: RigX = {}) => (t: number) => (
  <g>
    <Fig job={id} look={look} t={t} seed={seed} layer="body" {...rig} />
    {between}
    <Fig job={id} look={look} t={t} seed={seed} plan={plan} layer="arms" feetHidden {...rig} />
  </g>
);
const Desk: React.FC = () => (
  <g>
    <path d="M -230 -250 L 230 -250 L 262 -176 L -262 -176 Z" fill="#8A5A2B" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-262} y={-176} width={524} height={22} fill="#6B4320" stroke={INK} strokeWidth={4} />
    <rect x={-236} y={-154} width={26} height={160} fill="#6B4320" stroke={INK} strokeWidth={4} /><rect x={210} y={-154} width={26} height={160} fill="#6B4320" stroke={INK} strokeWidth={4} />
    <path d="M -104 -244 L 104 -244 L 118 -188 L -118 -188 Z" fill="#EBDDB8" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    {[0, 1, 2].map((i) => <path key={i} d={`M ${-78 + i * 3} ${-234 + i * 12} L ${40 - i * 10} ${-234 + i * 12}`} stroke="#5A4630" strokeWidth={2.2} opacity={0.7} />)}
    <g transform="translate(150 -226)"><path d="M -12 0 Q -15 18 0 20 Q 15 18 12 0 Z" fill="#3A2A20" stroke={INK} strokeWidth={3} /><ellipse cx={0} cy={0} rx={12} ry={4} fill="#14100C" stroke={INK} strokeWidth={2.4} /></g>
  </g>
);

export const HAND_JOBS: Job[] = [
  // ---- page 0: shafts + a hanging load
  shaft1('staff', 'STAFF', MAN, [170, -306], 90, 14, () => <Shaft angle={90} a={-268} b={306} />),
  shaft1('spear', 'SPEAR (upright)', SOLDIER, [166, -310], -84, 13, () => <Shaft angle={-84} d={13} a={-310} b={300} tip={<SpearHead />} />),
  shaft1('sword', 'SWORD', SOLDIER, [152, -240], -32, 13, () => <Sword angle={-32} />, {seed: 6}),
  shaft1('torch', 'TORCH', ROUGH, [166, -324], -80, 15, (t) => <Shaft angle={-80} d={15} a={-70} b={96} fill="#6B4320" tip={<TorchHead t={t} />} />),
  one('bucket', 'BUCKET', {shape: 'handle', d: 8}, MAN, [116, -212], () => <Bucket />, {focus: [116, -176], closeW: 300}),
  // ---- page 1: small things
  one('lamp', 'HANGING LAMP', {shape: 'handle', d: 6}, MAN, [184, -320], (t) => <HangingLampProp t={t} />, {th: {palm: [-90, 30]}, focus: [190, -286], closeW: 290}),
  {id: 'pen', label: 'REED PEN (writing)', grip: `${gripFor({shape: 'pen'}).name} · precision`, note: gripFor({shape: 'pen'}).why, focus: [40, -250], closeW: 290,
    draw: layered('pen', WRITER, 5, desk, <Desk />, {hold: {r: <ReedPenHeld s={1} />}})},
  one('coin', 'COIN (shown)', {shape: 'small'}, ELDER, coinAt, () => <g transform="translate(5 -6)"><Coin /></g>, {seed: 9, th: {roll: 172}, focus: [166, -384]}),
  one('key', 'KEY', {shape: 'slab', use: 'carry'}, PETER, keyAt, () => <Key angle={keyAng} />, {seed: 7, focus: [190, -344]}),
  one('stone', 'STONE', {shape: 'ball', d: 26}, MAN, [150, -262], () => <Stone d={26} />),
  // ---- page 2: round and flat things
  one('cup', 'CUP', {shape: 'cup', d: 28}, BROTHER, [180, -316], () => <Cup d={28} />, {seed: 8}),
  one('bowl', 'BOWL ON THE PALM', {shape: 'bowl', d: 50}, MAN, [188, -298], () => <Bowl w={96} />, {th: {point: 0}, focus: [188, -322], closeW: 290}),
  one('book', 'BOOK ON THE PALM', {shape: 'slab'}, PETER, [-34, -292], () => <BookOnPalm />, {k: 'l', th: {point: 0}, focus: [-40, -336], closeW: 300, seed: 7}),
  one('cloth', 'CLOTH', {shape: 'sheet'}, MAN, [176, -336], (t) => <ClothHung t={t} />, {focus: [176, -290], closeW: 300}),
  {id: 'bless', label: 'THE BLESSING', grip: 'IC XC · gesture', note: 'index straight, middle curved, the thumb crossing to the ring finger, little finger curved; palm to the viewer', focus: [-168, -424],
    draw: (t) => <Fig job="bless" look={JESUS} holy t={t} seed={5} plan={bless2} />},
  // ---- page 3: hands alone and on each other
  {id: 'point', label: 'POINTING', grip: 'index out · gesture', note: 'the index leads, the other three fold, the thumb closes over them', focus: [206, -356],
    draw: (t) => <Fig job="point" look={MAN} t={t} seed={3} pose="pointing" />},
  {id: 'pray', label: 'PRAYING (palms together)', grip: 'palm to palm · contact', note: 'palms pressed, fingers up, held at the upper chest so the forearms rise to it', focus: [0, -392], closeW: 250,
    draw: (t) => <Fig job="pray" look={MAN} t={t} seed={4} plan={pray2} />},
  {id: 'clasp', label: 'HANDS CLASPED', grip: 'hand over fist · contact', note: 'one hand is a fist, the other wraps over it; low on the chest, the forearms rising', focus: [0, -338], closeW: 250,
    draw: (t) => <Fig job="clasp" look={ELDER} t={t} seed={9} plan={clasp2} />},
  {id: 'fold', label: 'HANDS FOLDED', grip: 'hand over hand · contact', note: 'standing at ease: one hand lies over the back of the other at the belt', focus: [0, -222], closeW: 250,
    draw: (t) => <Fig job="fold" look={MAN} t={t} seed={8} plan={fold2} />},
  {id: 'heart', label: 'HAND ON THE HEART', grip: 'laid hand · contact', note: 'the whole palm flat on the chest, fingers toward the centre, the elbow low (Luke 18:13)', focus: [44, -366], closeW: 260,
    draw: (t) => <Fig job="heart" look={FISHER} t={t} seed={6} plan={heart2} />},
  // ---- page 4: two hands on one thing
  {id: 'staff2', label: 'STAFF IN BOTH HANDS', grip: 'power grip x2', note: 'both fists on one upright shaft, thumbs up; the staff ends below the chin, never across the face', focus: [10, -316], closeW: 270,
    draw: (t) => <Fig job="staff2" look={ELDER} t={t} seed={9} plan={staff2} hold={bothHands(staff2.hands, <g transform="translate(10 -300)"><Shaft angle={90} a={-100} b={300} /></g>, 'hj-staff2')} />},
  {id: 'spear2', label: 'SPEAR IN BOTH HANDS', grip: 'power grip x2', note: 'a level shaft is carried LOW, at the hips, so the forearms hang square to it', focus: [0, -236], closeW: 330,
    draw: (t) => <Fig job="spear2" look={SOLDIER} t={t} seed={6} plan={spear2} hold={bothHands(spear2.hands, <g transform="translate(0 -236)"><Shaft angle={-14} d={13} a={-250} b={250} tip={<SpearHead />} /></g>, 'hj-spear2')} />},
  {id: 'rope2', label: 'HAULING A ROPE', grip: 'rope grip x2', note: 'two fists on the rope, hand over hand; the load is below, the slack falls behind the upper hand', focus: [40, -290], closeW: 330,
    draw: (t) => <Fig job="rope2" look={FISHER} t={t} seed={6} plan={rope2} hold={bothHands(rope2.hands, <Rope through={[40, -290]} angle={55} a={-120} b={420} sag={-70} />, 'hj-rope2')} />},
  {id: 'jar2', label: 'WATER JAR', grip: 'two-hand hold · contact', note: gripFor({shape: 'jar'}).why, focus: [0, -296], closeW: 330,
    draw: layered('jar2', WOMAN, 4, jar2, <Jar c={[0, -292]} d={104} />)},
  {id: 'scroll2', label: 'OPEN SCROLL', grip: 'roller grip x2', note: gripFor({shape: 'roller'}).why, focus: [0, -300], closeW: 330,
    draw: (t) => <Fig job="scroll2" look={READER} t={t} seed={5} plan={scroll2} hold={bothHands(scroll2.hands, <OpenScroll c={[0, -300]} w={116} />, 'hj-scroll2')} />},
  // ---- page 5: with another person
  {id: 'baby', label: 'BABY (cradle hold)', grip: 'cradle · contact', note: gripFor({shape: 'bundle'}).why, focus: [10, -316], closeW: 330,
    draw: (t) => <Fig job="baby" look={WOMAN} t={t} seed={4} plan={baby2}
      hold={{l: <g transform={`translate(${-baby2.hands.l[0]} ${-baby2.hands.l[1]})`}><Swaddled head={baby2.obj.head as Pt} feet={baby2.obj.feet as Pt} /></g>}} />},
  {id: 'bread', label: 'BREAKING BREAD', grip: 'spherical grip x2', note: 'each hand holds a half, fingers under and thumbs on top; the break opens between the thumbs', focus: [0, -300], closeW: 270,
    draw: (t) => <Fig job="bread" look={JESUS} holy t={t} seed={5} plan={bread2} hold={{l: <BreadHalf side={-1} />, r: <BreadHalf side={1} />}} />},
  {id: 'shake', label: 'HANDSHAKE', grip: 'handshake · power', note: gripFor({shape: 'hand'}).why, focus: [0, -262], closeW: 300, mid: PAIR_MID, full: PAIR_FULL,
    draw: (t) => <g><Fig job="shake" who="a" look={MAN} t={t} seed={3} at={A} plan={shake.a} turn={0.3} /><Fig job="shake" who="b" look={ELDER} t={t} seed={9} at={B} plan={shake.b} turn={-0.3} /></g>},
  {id: 'lead', label: 'TAKEN BY THE WRIST', grip: 'wrist grip · power', note: 'the hand closes round the WRIST from above (as Adam and Eve are raised in the icon), never the fingertips', focus: [30, -350], closeW: 300, mid: PAIR_MID, full: PAIR_FULL,
    draw: (t) => <g><Fig job="lead" who="b" look={BROTHER} t={t} seed={8} at={B} plan={lead.b} turn={-0.3} /><Fig job="lead" who="a" look={PETER} t={t} seed={7} at={A} plan={lead.a} turn={0.3} /></g>},
  {id: 'shoulder', label: 'HAND ON A SHOULDER', grip: 'laid hand · contact', note: 'the whole palm on the shoulder, below the beard line; the fingers follow its round', focus: [66, -388], closeW: 300, mid: PAIR_MID, full: PAIR_FULL,
    draw: (t) => <g><Fig job="shoulder" who="b" look={FISHER} t={t} seed={6} at={B} turn={-0.3} /><Fig job="shoulder" who="a" look={ELDER} t={t} seed={9} at={A} plan={comfort.a} turn={0.3} /></g>},
];
/** everything the solver had to change or warn about, per job (for the docs and the numeric check) */
export const HAND_PLAN_NOTES: Record<string, string[]> = {staff2: staff2.notes, spear2: spear2.notes, rope2: rope2.notes, jar2: jar2.notes, scroll2: scroll2.notes,
  shake: [...shake.a.notes, ...shake.b.notes], lead: [...lead.a.notes, ...lead.b.notes], shoulder: comfort.a.notes, pray: pray2.notes, clasp: clasp2.notes, fold: fold2.notes, heart: heart2.notes};

/* ------------------------------------------------------ the sheet ------------------------------------------------------ */
const PAGES = ['SHAFTS + A HANGING LOAD', 'SMALL THINGS', 'ROUND AND FLAT THINGS', 'HANDS ALONE AND TOGETHER', 'TWO HANDS, ONE THING', 'WITH ANOTHER PERSON'];
const COLS = [{key: 'close', x: 16, w: 470, name: 'CLOSE'}, {key: 'mid', x: 494, w: 330, name: 'MEDIUM'}, {key: 'full', x: 832, w: 232, name: 'FULL BODY (small)'}] as const;
const ROW_H = 356, HEAD = 104, LABEL = 38, CELL_H = ROW_H - LABEL - 8;

/** page 6: every grip seen from eight sides (the forearm comes in from the left; this is the arm on screen right) */
const VIEW_ROWS: {k: AnyHandKind; d?: number; name: string}[] = [
  {k: 'grip', d: 14, name: 'grip 14'}, {k: 'grip', d: 34, name: 'grip 34'}, {k: 'ball', d: 28, name: 'ball 28'}, {k: 'lateral', name: 'lateral'},
  {k: 'platform', name: 'platform'}, {k: 'hug', d: 50, name: 'hug 50'}, {k: 'hug', d: 200, name: 'hug 200'}, {k: 'hook', d: 8, name: 'hook'}, {k: 'fist', name: 'fist'}, {k: 'rest', name: 'rest'}, {k: 'pray', name: 'pray'}, {k: 'cup', name: 'cup'},
];
const VIEW_ROLLS = [-135, -90, -45, 0, 45, 90, 135, 180];
/** page 8: the pinch (with a coin) and the blessing, forearm rising at 50 degrees, wrist bends down the rows */
const VIEW2: {name: string; k: AnyHandKind; flex: number; coin?: boolean}[] = [
  {name: 'pinch f-40', k: 'pinch', flex: -40, coin: true}, {name: 'pinch f0', k: 'pinch', flex: 0, coin: true}, {name: 'pinch f40', k: 'pinch', flex: 40, coin: true},
  {name: 'bless f-40', k: 'bless', flex: -40}, {name: 'bless f0', k: 'bless', flex: 0}, {name: 'bless f40', k: 'bless', flex: 40},
  {name: 'open f-40', k: 'open', flex: -40}, {name: 'open f0', k: 'open', flex: 0},
];
const ViewFinder2: React.FC = () => (
  <AbsoluteFill style={{background: '#EFE6D2'}}>
    <svg width={1080} height={1920}>
      <text x={20} y={40} fontFamily="Arial, sans-serif" fontWeight={800} fontSize={28} fill={INK}>VIEW FINDER 2 · forearm rising 50° · roll →</text>
      {VIEW_ROLLS.map((r, c) => <text key={r} x={150 + c * 116} y={76} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={20} fill="#8A2B22">{r}</text>)}
      {VIEW2.map((row, i) => (
        <g key={row.name}>
          <text x={8} y={130 + i * 200} fontFamily="Arial, sans-serif" fontWeight={700} fontSize={17} fill={INK}>{row.name}</text>
          {VIEW_ROLLS.map((r, c) => {
            const x = 110 + c * 116, y = 250 + i * 200;
            return (
              <g key={r}>
                <g transform={`translate(${x} ${y}) rotate(-50)`}><rect x={-46} y={-13} width={46} height={26} fill="#DCA47A" stroke={INK} strokeWidth={4} /></g>
                <TrueHand x={x} y={y} ang={-50} side={1} kind={row.k} skin="#DCA47A" L={62} opts={{roll: r, flex: row.flex}} uid={`vg${i}_${c}`}>
                  {row.coin ? <circle r={9} fill="#C9A227" stroke={INK} strokeWidth={2.6} /> : undefined}
                </TrueHand>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);
const ViewFinder: React.FC<{side: 1 | -1}> = ({side}) => (
  <AbsoluteFill style={{background: '#EFE6D2'}}>
    <svg width={1080} height={1920}>
      <text x={20} y={40} fontFamily="Arial, sans-serif" fontWeight={800} fontSize={28} fill={INK}>HAND VIEW FINDER · arm on screen {side > 0 ? 'right' : 'left'} · roll →</text>
      {VIEW_ROLLS.map((r, c) => <text key={r} x={150 + c * 116} y={76} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={700} fontSize={20} fill="#8A2B22">{r}</text>)}
      {VIEW_ROWS.map((row, i) => (
        <g key={row.name}>
          <text x={8} y={160 + i * 150} fontFamily="Arial, sans-serif" fontWeight={700} fontSize={17} fill={INK}>{row.name}</text>
          {VIEW_ROLLS.map((r, c) => {
            const x = 120 + c * 116, y = 150 + i * 150;
            return (
              <g key={r} transform={side < 0 ? `translate(${2 * x + 40} 0) scale(-1 1)` : undefined}>
                <rect x={x - 46} y={y - 13} width={46} height={26} fill="#DCA47A" stroke={INK} strokeWidth={4} />
                <TrueHand x={x} y={y} ang={0} side={1} kind={row.k} skin="#DCA47A" L={62} opts={{roll: r, ...(row.d ? {gripD: row.d} : {})}} uid={`vf${i}_${c}`}>
                  {row.d && row.k !== 'hug' ? <circle r={row.d / 2} fill="#8A5A2B" stroke={INK} strokeWidth={3} opacity={0.9} /> : undefined}
                </TrueHand>
              </g>
            );
          })}
        </g>
      ))}
    </svg>
  </AbsoluteFill>
);

export const HandJobsTest: React.FC<{page?: number; detail?: 'auto' | 'full'; only?: string}> = ({page = 0, detail = 'auto', only}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  if (page === 9) return <ViewFinder side={1} />;
  if (page === 8) return <ViewFinder2 />;
  const jobs = only ? HAND_JOBS.filter((j) => j.id === only) : HAND_JOBS.slice(page * 5, page * 5 + 5);
  return (
    <AbsoluteFill style={{background: '#EFE6D2'}}>
      <svg width={1080} height={1920}>
        <text x={20} y={44} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={34} fill={INK}>HAND JOBS {page + 1}/6 · {PAGES[page] ?? ''}</text>
        <text x={20} y={74} fontFamily="Arial, sans-serif" fontSize={19} fill="#5A4A36">Every hand solved from the object (Grips.ts, TwoHands.ts). Small hands: {detail === 'auto' ? 'simplified by size (the new rule)' : 'full detail at every size (the old way)'}.</text>
        {COLS.map((c) => <text key={c.key} x={c.x + 4} y={98} fontFamily="Arial, sans-serif" fontWeight={700} fontSize={17} fill="#8A2B22">{c.name}</text>)}
        {jobs.map((job, r) => {
          const y0 = HEAD + r * ROW_H;
          return (
            <g key={job.id}>
              <text x={20} y={y0 + 24} fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={23} fill={INK}>{page * 5 + r + 1}. {job.label}
                <tspan dx={16} fontFamily="Arial, sans-serif" fontWeight={400} fontSize={16} fill="#5A4A36">{job.grip} — {job.note.length > 78 ? job.note.slice(0, 76) + '…' : job.note}</tspan></text>
              {COLS.map((c) => {
                const cy = y0 + LABEL;
                let vb: [number, number, number, number];
                if (c.key === 'close') { const w = job.closeW ?? 240, h = (w * CELL_H) / c.w; vb = [job.focus[0] - w / 2, job.focus[1] - h / 2, w, h]; }
                else if (c.key === 'mid') { const m = job.mid ?? [-262, -706, 524]; vb = [m[0], m[1], m[2], (m[2] * CELL_H) / c.w]; }
                else { const m = job.full ?? [-290, -750, 580]; vb = [m[0], m[1], m[2], (m[2] * CELL_H) / c.w]; }
                const zoom = c.w / vb[2];
                return (
                  <g key={c.key}>
                    <rect x={c.x} y={cy} width={c.w} height={CELL_H} fill="#F8F2E4" stroke="#C9B78E" strokeWidth={2} />
                    <svg x={c.x} y={cy} width={c.w} height={CELL_H} viewBox={vb.join(' ')}>
                      <CharacterStyleContext.Provider value={{...LAMPSTAND_STYLE, ...(c.key === 'close' ? {handSize: 1.0} : {}), ...(detail === 'auto' ? {} : {handDetail: undefined}), viewZoom: zoom}}>
                        {job.draw(t)}
                      </CharacterStyleContext.Provider>
                      {probeOn() && <RigProbeMarks rid={`${job.id}.${c.key}`} part="cell" info={{job: job.id, label: job.label, size: c.key, zoom}} pts={{a: [vb[0], vb[1]], b: [vb[0] + vb[2], vb[1] + vb[3]]}} />}
                    </svg>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
