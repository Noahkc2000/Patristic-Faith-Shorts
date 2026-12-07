/* STICKMAN VIDEOS — "The navy surgeon who never went to medical school" (true story, 1951). Voice: the owner's own
   recording (tightened). Script: voiceover/scripts/stick_surgeon.txt. Every shot is keyed to the STT word timings
   (src/data/stick_surgeon_words.json). House style: the Clock (his fake ID card + a draining COVER bar), 5 Decision stamps
   with a tally (2 grades), 3 Receipts, one silence drop, a loop (the last picture = frame 1).
   Claims shown on screen: Demara used the real Dr. Joseph Cyr's name and papers; joined the Royal Canadian Navy in 1951 as a
   surgeon-lieutenant; HMCS Cayuga (pennant 218); pulled the captain's tooth (officer Peter Chance's account, Memory Project);
   operated on wounded South Korean soldiers; the navy's own report (TIME, 1951): a bullet ¼ inch from the heart; the navy gave
   the story to the newspapers; the real Dr. Cyr's mother read it; Dr. Cyr practised in Grand Falls, New Brunswick.
   The speed-reading is hedged on screen ("THE STORY GOES"), as in the VO. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {Stick, Mitten, INK, type Pt, type Expr, type Look} from '../Stick';
import {StickCaptions, type Word} from '../StickCaptions';
import words from '../../data/stick_surgeon_words.json';
import {clamp, ease, easeOut, ramp, camAt, shakeAt, Cam, whipIn} from './kit';
import {DEMARA, DEMARA_TEACHER, DEMARA_BROTHER, DEMARA_NAVY, DEMARA_SURGEON, DEMARA_MASKED, DEMARA_DOC, CYR, CYR_CLINIC, RECRUITER, CAPTAIN, SAILOR, SAILOR_2, MOTHER} from './cast';
import {
  SeaBack, Destroyer, Bulkhead, Porthole, Pipes, OpLamp, Cabinet, OpTable, InstrumentTray, DeckDoor, LifeRing, Stretcher,
  KoreaMap, kxy, PacificMap, ClinicStreet, DeskPapers, RecruitOffice, RecruitDesk, CaptainCabin, Forceps, BunkRoom, Textbook,
  ChestXray, Newspaper, PAPER_PHOTO, Kitchen, KitchenTable, CyrRoom,
} from './ShipSets';
import {ArmIn} from '../bats/StoryProps';
import {Stamps, Receipts, Labels, track, type Decision, type Receipt, type LabelDef} from '../bats/BatsHUD';
import {CoverCard} from './CoverHUD';

const W = words as Word[];
const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
/** start time of the first `word` at or after `after` seconds */
const w = (word: string, after = 0) => W.find((x) => norm(x.word) === word && x.start >= after - 0.001)?.start ?? 0;
const we = (word: string, after = 0) => W.find((x) => norm(x.word) === word && x.start >= after - 0.001)?.end ?? 0;

const LAST = W[W.length - 1].end;
export const SURGEON_END = LAST + 0.4; // cut 0.4 s after "doesn't", camera still moving
export const SURGEON_FRAMES = Math.round(SURGEON_END * 30);

/** world position of a body-unit point on a character standing at (x, y) with scale s */
const toW = (x: number, y: number, s: number, p: Pt, flip = false): Pt => [x + (flip ? -1 : 1) * p[0] * s, y + p[1] * s];
const toB = (x: number, y: number, s: number, q: Pt, flip = false): Pt => [((q[0] - x) / s) * (flip ? -1 : 1), (q[1] - y) / s];
const lerpP = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

// ───────────── shot boundaries (cut ~2 frames before the first word of each line) ─────────────
const T = {
  deck: w('and', 3.5) - 0.06,
  rewind: w('months') - 0.06,
  imp: w('earlier') + 0.02,
  meet: w('meets') - 0.06,
  papers: w('he', 11.5) - 0.06,
  map: w('it', 14.8) - 0.06,
  recruit: w('and', 18) - 0.06,
  join: w('so', 19.5) - 0.06,
  ship: w('on', 22.7) - 0.06,
  captain: w('his', 24.7) - 0.06,
  pull: w('he', 28.2) - 0.06,
  pacific: w('the', 30.4) - 0.06,
  aboard: w('wounded', 32) - 0.06,
  book: w('the', 34.7) - 0.06,
  operate: w('then', 38) - 0.06,
  xray: w('one', 39.5) - 0.06,
  out: w('it', 41.6) - 0.06,
  delight: w('the', 42.6) - 0.06,
  paper: w('so', 44.3) - 0.06,
  drop: we('newspapers') + 0.05,
  hinge: w('less') - 0.06,
  kitchen: w('in', 47.2) - 0.06,
  split: w('her', 49.7) - 0.06,
  knows: w('so', 53) - 0.06,
  loop: w('whole', 54.2) - 0.04,
};

// ───────────── Clock (COVER), stamps, receipts, labels ─────────────
const COVER: [number, number][] = [
  [0, 0.12], [T.rewind + 0.05, 1], [w('borrows'), 0.85], [w('joins'), 0.7], [w('pulls'), 0.55], [w('operates'), 0.4],
  [w('tells'), 0.15], [w('knows'), 0.04], [T.loop, 0.12],
];
const DECISIONS: Decision[] = [
  {t: w('borrows'), n: 1, line: "BORROW A DOCTOR'S NAME"},
  {t: w('joins'), n: 2, line: 'JOIN THE NAVY'},
  {t: w('pulls'), n: 3, line: "PULL THE CAPTAIN'S TOOTH", grade: {t: w('ambitious'), good: true}},
  {t: w('operates'), n: 4, line: 'OPERATE'},
  {t: w('tells'), n: 5, line: 'TELL THE NEWSPAPERS', grade: {t: w('less'), good: false}},
];
const RECEIPTS: Receipt[] = [
  {t: w('cayuga') + 0.05, dur: 2.2, top: '1951', main: 'ROYAL CANADIAN NAVY', sub: "Surg.-Lt. 'Joseph Cyr', HMCS Cayuga"},
  {t: w('captain', 25) + 0.3, dur: 2.0, top: 'MEMORY PROJECT', main: "THE CAPTAIN'S TOOTH", sub: "recalled by officer Peter Chance"},
  {t: w('heart') + 0.1, dur: 2.3, top: 'TIME · 1951', main: '¼ INCH FROM THE HEART', sub: "the navy's own report"},
];
const LABELS: LabelDef[] = [
  {t0: w('surgeon') - 0.04, t1: T.deck, text: "SHIP'S SURGEON", x: 540, y: 470, kind: 'name'},
  {t0: w('never') - 0.03, t1: T.deck, text: 'MEDICAL SCHOOL: NEVER', x: 540, y: 590, kind: 'tag', rot: -2},
  {t0: T.rewind, t1: T.imp + 0.75, text: '◀◀ MONTHS EARLIER', x: 540, y: 600, kind: 'tag', rot: -2},
  {t0: w('fred') - 0.04, t1: T.meet, text: 'FRED DEMARA', sub: 'SERIAL IMPOSTOR', x: 540, y: 560, kind: 'name'},
  {t0: w('joseph') - 0.04, t1: T.papers, text: 'DR. JOSEPH CYR', sub: 'A REAL DOCTOR', x: 640, y: 600, kind: 'name'},
  {t0: w('1951') - 0.03, t1: w('there', 16.5), text: '1951', x: 540, y: 640, kind: 'big', rot: -3},
  {t0: w('korea', 17) - 0.03, t1: T.recruit, text: 'KOREAN WAR', x: 540, y: 600},
  {t0: w('royal') - 0.04, t1: T.ship, text: 'SURGEON-LIEUTENANT', sub: "'JOSEPH CYR'", x: 540, y: 1392, kind: 'name'},
  {t0: w('cayuga') - 0.03, t1: T.captain, text: 'HMCS CAYUGA', x: 420, y: 640},
  {t0: w('captain', 25) - 0.03, t1: w('infected') - 0.1, text: 'THE CAPTAIN', x: 360, y: 640, kind: 'name'},
  {t0: w('korea', 31) - 0.03, t1: T.aboard, text: 'TO KOREA', x: 330, y: 620, kind: 'tag', rot: -3},
  {t0: w('story', 34.9) - 0.03, t1: T.operate, text: 'THE STORY GOES', x: 540, y: 470, kind: 'tag', rot: -2},
  {t0: w('newspapers') - 0.03, t1: T.drop, text: 'IN THE NEWSPAPERS', x: 540, y: 1420, kind: 'tag', rot: -2},
  {t0: w('brunswick') - 0.04, t1: T.split, text: 'NEW BRUNSWICK', x: 540, y: 600},
  {t0: w('real', 50.5) - 0.03, t1: T.knows, text: 'THE REAL DR. CYR', sub: 'GRAND FALLS, N.B.', x: 700, y: 600, kind: 'name'},
];

// ───────────── shared sets ─────────────
/** the ship's sick bay: steel bulkhead, porthole, cabinet, the operating lamp (lit 0..1), the empty table */
const SickBay: React.FC<{t: number; lit: number; id: string; table?: boolean; lamp?: boolean}> = ({t, lit, id, table = true, lamp = true}) => (
  <g>
    <Bulkhead x={-300} y={-300} w={1680} h={1720} col="#B7C6BC" />
    <Pipes y={150} />
    <Porthole x={840} y={600} r={88} t={t} id={id + 'p'} />
    <Cabinet x={30} y={560} s={1.0} />
    <rect x={-300} y={1420} width={1680} height={800} fill="#6E7C74" />
    <rect x={-300} y={1410} width={1680} height={16} fill="#46524C" />
    {Array.from({length: 8}, (_, k) => <path key={k} d={`M ${-260 + k * 210} 1426 L ${-460 + k * 260} 1920`} stroke="#62706A" strokeWidth={4} />)}
    {lamp && <OpLamp x={470} y={470} s={1.0} t={t} lit={lit} />}
    {table && <OpTable x={560} y={1640} s={1.15} t={t} />}
  </g>
);

/** Frame 1 (and the last frames): Demara as the ship's surgeon, scrubbed-in hands up, worried; the lamp clicks on. */
const HOOK_CAM0 = {z: 1.15, x: 520, y: 1000};
const HookPicture: React.FC<{t: number; lit: number}> = ({t, lit}) => {
  const s = 1.15, gx = 520, gy = 1500;
  return (
    <g>
      <SickBay t={t} lit={lit} id="hk" table={false} />
      <Stick look={DEMARA_SURGEON} x={gx} y={gy} scale={s} t={t} seed={3} expression="worried"
        hands={{l: [-98, -300], r: [98, -300]}} elbows={{l: [-100, -236], r: [100, -236]}} handShape={{l: 'open', r: 'open'}}
        lookX={-0.45 + Math.sin(t * 1.7) * 0.25} lookY={0.05} turn={-0.08} light={{color: '#E8F4EC', amount: 0.08}} />
      <OpTable x={540} y={1345} s={1.15} t={t} />
    </g>
  );
};

/** a destroyer deck: sea + sky, rail with stanchions, steel deck, the deckhouse wall at the left with its watertight door */
const DeckSet: React.FC<{t: number; id: string; door?: boolean}> = ({t, id, door = true}) => (
  <g>
    <SeaBack t={t} horizon={860} id={id} />
    {/* rail (behind the deck edge) */}
    <path d="M -300 1150 L 1380 1150 M -300 1200 L 1380 1200" stroke={INK} strokeWidth={4} />
    {Array.from({length: 16}, (_, k) => <path key={k} d={`M ${-260 + k * 110} 1140 L ${-260 + k * 110} 1262`} stroke="#5E6A70" strokeWidth={10} strokeLinecap="round" />)}
    <LifeRing x={880} y={1196} s={0.62} />
    <path d="M -300 1252 L 1380 1252 L 1380 2200 L -300 2200 Z" fill="#8E969A" />
    <rect x={-300} y={1248} width={1680} height={14} fill="#6E767A" />
    {Array.from({length: 7}, (_, k) => <path key={k} d={`M -300 ${1320 + k * 95 + k * k * 6} L 1380 ${1320 + k * 95 + k * k * 6}`} stroke="#7E868A" strokeWidth={3} />)}
    {/* deckhouse wall */}
    <rect x={-300} y={640} width={560} height={620} fill="#B9C4C8" stroke={INK} strokeWidth={6} />
    {Array.from({length: 9}, (_, k) => <circle key={k} cx={240} cy={680 + k * 64} r={4.5} fill="#8E9A9E" />)}
    <rect x={-300} y={620} width={580} height={30} fill="#9AA6AA" stroke={INK} strokeWidth={5} />
    {door && <DeckDoor x={170} y={1262} s={0.86} open={1} />}
  </g>
);

/** a wooden chair seen from the front (seat at y, back behind the sitter) */
const Chair: React.FC<{x: number; y: number; s: number; part: 'back' | 'seat'}> = ({x, y, s, part}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {part === 'back' ? (
      <g>
        <rect x={-110} y={-300} width={220} height={300} rx={18} fill="#6A4430" stroke={INK} strokeWidth={6} />
        <rect x={-86} y={-276} width={172} height={200} rx={12} fill="#7E5640" />
      </g>
    ) : (
      <g>
        <path d="M -100 30 L -104 210 M 100 30 L 104 210" stroke="#4E3224" strokeWidth={16} strokeLinecap="round" />
        <rect x={-128} y={-6} width={256} height={40} rx={10} fill="#7E5640" stroke={INK} strokeWidth={6} />
      </g>
    )}
  </g>
);

/** a small puff of smoke for costume changes */
const Puff: React.FC<{x: number; y: number; t: number; at: number; s?: number}> = ({x, y, t, at, s = 1}) => {
  const a = t - at;
  if (a < 0 || a > 0.3) return null;
  const k = a / 0.3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - k * k}>
      {Array.from({length: 9}, (_, i) => {
        const an = (i / 9) * Math.PI * 2;
        const d = 60 + easeOut(k) * 170;
        return <circle key={i} cx={Math.cos(an) * d} cy={Math.sin(an) * d * 0.8} r={90 * (1 - k * 0.5)} fill="#F6F6F2" />;
      })}
      <circle r={150 * (1 - k)} fill="#FFFFFF" />
    </g>
  );
};

/** two mittens gripping the side edges of something held in front (drawn over it, in the character's body space) */
const GripHands: React.FC<{x: number; y: number; s: number; l: Pt; r: Pt}> = ({x, y, s, l, r}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <Mitten W={[l[0] - 16, l[1]]} ang={0.15} shape="hold" s={1.22} />
    <Mitten W={[r[0] + 16, r[1]]} ang={Math.PI - 0.15} shape="hold" s={1.22} />
  </g>
);

/** portrait for the newspaper photo (clipped to the photo window), newspaper-grey */
const PaperPhoto: React.FC<{t: number; id: string}> = ({t, id}) => (
  <g>
    <defs><clipPath id={id}><rect x={PAPER_PHOTO.x} y={PAPER_PHOTO.y} width={PAPER_PHOTO.w} height={PAPER_PHOTO.h} /></clipPath></defs>
    <g clipPath={`url(#${id})`} style={{filter: 'saturate(0.15) contrast(1.05)'}}>
      <rect x={PAPER_PHOTO.x} y={PAPER_PHOTO.y} width={PAPER_PHOTO.w} height={PAPER_PHOTO.h} fill="#A8A296" />
      <Stick look={DEMARA_NAVY} x={-150} y={330} scale={0.78} t={0} seed={7} expression="proud" pose="idle" shadow={false} id={id + 's'} />
    </g>
  </g>
);

// ───────────── the shots ─────────────
const S_Hook: React.FC<{t: number}> = ({t}) => {
  const su = w('surgeon'), nv = w('never'), sc = w('school');
  const c = camAt([
    {t: 0, ...HOOK_CAM0}, {t: su - 0.03, z: 1.17, x: 520, y: 998}, {t: su + 0.2, z: 1.3, x: 516, y: 990, ease: 'expo'},
    {t: nv - 0.03, z: 1.31, x: 516, y: 990}, {t: nv + 0.2, z: 1.45, x: 515, y: 985, ease: 'expo'},
    {t: sc - 0.02, z: 1.46, x: 515, y: 985}, {t: sc + 0.22, z: 1.52, x: 512, y: 980, ease: 'expo'}, {t: T.deck, z: 1.54, x: 512, y: 980},
  ], t);
  const lit = t < 0.1 ? 0 : t < 0.16 ? 0.5 : t < 0.2 ? 0.2 : 1; // click + flicker on frame ~3
  return <Cam c={c} shake={shakeAt(t, nv, 7, 0.22)}><HookPicture t={t} lit={lit} /></Cam>;
};

/** "and the wounded are already coming aboard": stretchers across the deck; Demara watches from the doorway */
type Team = {front: number; y: number; s: number; seed: number; dir: 1 | -1; gap?: number};
const STR_GAP = 480;
const StretcherTeam: React.FC<{t: number; tm: Team; looks: [Look, Look]; idp: string}> = ({t, tm, looks, idp}) => {
  const {front, y, s, seed, dir} = tm;
  // dir −1: walking LEFT (front carrier at the left). dir 1: walking RIGHT (front carrier at the right).
  const rear = front - dir * (tm.gap ?? STR_GAP);
  const flip = dir < 0; // flipped characters face screen-left
  const grip: Pt = [120, -184];
  // front carrier: stretcher BEHIND him (body −x); rear carrier: stretcher IN FRONT (body +x)
  const fH: Pt = [-grip[0], grip[1]], rH: Pt = [grip[0], grip[1]];
  const bob = Math.sin(t * 9.5 + seed) * 4;
  const fW = toW(front, y, s, fH, flip), rW = toW(rear, y, s, rH, flip);
  const cx = (fW[0] + rW[0]) / 2, cy = (fW[1] + rW[1]) / 2 + bob + 6 * s;
  const len = Math.abs(fW[0] - rW[0]) / s + 30;
  const common = {t, scale: s, walk: 1.7, expression: 'determined' as Expr, lookX: 0.65, turn: 0.32};
  return (
    <g>
      <Stick {...common} look={looks[1]} x={rear} y={y} seed={seed + 1} flip={flip} hands={{r: [rH[0], rH[1] + bob / s]}} handShape={{r: 'hold'}} id={idp + 'r'} />
      {/* head end leads the way */}
      <g transform={dir < 0 ? '' : `translate(${2 * cx} 0) scale(-1 1)`}><Stretcher x={cx} y={cy} s={s} t={t} len={len} seed={seed} /></g>
      <Stick {...common} look={looks[0]} x={front} y={y} seed={seed} flip={flip} hands={{l: [fH[0], fH[1] + bob / s]}} handShape={{l: 'hold'}} id={idp + 'f'} />
    </g>
  );
};
const S_Deck: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.deck;
  const c = camAt([{t: T.deck, z: 1.12, x: 520, y: 1040}, {t: w('wounded') + 0.15, z: 1.18, x: 505, y: 1035, ease: 'expo'}, {t: T.rewind, z: 1.22, x: 490, y: 1030}], t);
  const sp = 150; // px per second
  return (
    <AbsoluteFill {...whipIn(t, T.deck, 1)}>
      <Cam c={c}>
        <DeckSet t={t} id="dk" />
        <Stick look={DEMARA_SURGEON} x={172} y={1258} scale={0.7} t={t} seed={4} expressions={[[0, 'worried'], [w('already') + 0.1, 'scared']]}
          pose="idle" lookX={0.85} lookY={0.1} turn={0.35} />
        <StretcherTeam t={t} tm={{front: 690 - lt * sp, y: 1300, s: 0.7, seed: 21, dir: -1}} looks={[SAILOR, SAILOR_2]} idp="ta" />
        <StretcherTeam t={t} tm={{front: 1330 - lt * sp, y: 1530, s: 0.78, seed: 31, dir: -1}} looks={[SAILOR_2, SAILOR]} idp="tb" />
      </Cam>
    </AbsoluteFill>
  );
};

const S_Rewind: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, T.rewind, T.imp);
  const c = {z: 1.22 - k * 0.2, x: 520, y: 1030};
  return (
    <AbsoluteFill style={{background: '#2A2430'}}>
      <AbsoluteFill style={{transform: `rotate(${-k * 300}deg) scale(${1 + k * 0.9})`, filter: `blur(${2 + k * 12}px) saturate(${1 - k * 0.6})`}}>
        <Cam c={c}><DeckSet t={T.rewind - k * 2} id="rw" /></Cam>
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'repeating-linear-gradient(0deg, rgba(255,255,255,0.09) 0 3px, rgba(0,0,0,0) 3px 9px)'}} />
    </AbsoluteFill>
  );
};

/** "a serial impostor named Fred Demara": three quick costume changes in front of a cork board of old aliases */
const S_Imp: React.FC<{t: number}> = ({t}) => {
  const se = w('serial'), im = w('impostor'), na = w('named');
  const c = camAt([{t: T.imp, z: 1.06, x: 540, y: 1000}, {t: im - 0.03, z: 1.1, x: 540, y: 995}, {t: im + 0.2, z: 1.22, x: 540, y: 985, ease: 'expo'},
    {t: w('demara') - 0.02, z: 1.24, x: 540, y: 982}, {t: w('demara') + 0.2, z: 1.32, x: 540, y: 975, ease: 'expo'}, {t: T.meet, z: 1.34, x: 540, y: 975}], t);
  const look = t < se ? DEMARA : t < im ? DEMARA_TEACHER : t < na ? DEMARA_BROTHER : DEMARA;
  const s = 1.18, gx = 540, gy = 1560;
  const pinned = [se, im, na].map((at) => ramp(t, at, at + 0.2));
  return (
    <AbsoluteFill {...whipIn(t, T.imp, -1)}>
      <Cam c={c}>
        <rect x={-300} y={-300} width={1680} height={2600} fill="#2F7F7A" />
        <rect x={-300} y={1300} width={1680} height={900} fill="#E9DCC0" />
        <rect x={-300} y={1290} width={1680} height={14} fill="#B9A882" />
        {/* the cork board */}
        <rect x={110} y={330} width={860} height={560} rx={14} fill="#C9935E" stroke={INK} strokeWidth={7} />
        {Array.from({length: 40}, (_, k) => <circle key={k} cx={140 + ((k * 197) % 800)} cy={360 + ((k * 131) % 500)} r={3} fill="#A8743E" />)}
        {pinned.map((p, k) => p > 0 && (
          <g key={k} transform={`translate(${250 + k * 290} ${600 + (k % 2) * 40}) rotate(${[-6, 4, -3][k]}) scale(${0.6 + p * 0.4})`} opacity={p}>
            <rect x={-110} y={-140} width={220} height={280} rx={6} fill="#FFFDF6" stroke={INK} strokeWidth={5} />
            <rect x={-80} y={-110} width={160} height={150} fill="#C9C2B4" />
            <circle cx={0} cy={-56} r={34} fill="#8C8478" /><path d="M -60 40 Q -60 -16 0 -14 Q 60 -16 60 40 Z" fill="#8C8478" />
            <text x={0} y={92} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#241A28">ALIAS #{k + 1}</text>
            <circle cx={0} cy={-132} r={10} fill="#D93A2B" stroke={INK} strokeWidth={3} />
          </g>
        ))}
        <Stick look={look} x={gx} y={gy} scale={s} t={t} seed={5}
          expressions={[[0, 'smug'], [se, 'proud'], [im, 'smug'], [na, 'content']]}
          poses={[[0, 'idle'], [se, 'explain'], [im, 'idle'], [na, 'hips']]} lookX={0} lookY={0} bounce={[se, im, na].some((a) => t >= a && t < a + 0.2) ? 0.6 : 0} />
        <Puff x={gx} y={gy - 300} t={t} at={se - 0.05} s={1.1} />
        <Puff x={gx} y={gy - 300} t={t} at={im - 0.05} s={1.1} />
        <Puff x={gx} y={gy - 300} t={t} at={na - 0.05} s={1.1} />
      </Cam>
    </AbsoluteFill>
  );
};

/** "meets a real doctor, Joseph Cyr": a handshake outside the doctor's house-office */
const S_Meet: React.FC<{t: number}> = ({t}) => {
  const m = w('meets'), jo = w('joseph');
  const c = camAt([{t: T.meet, z: 1.25, x: 545, y: 1150}, {t: jo - 0.03, z: 1.27, x: 552, y: 1150}, {t: jo + 0.2, z: 1.36, x: 590, y: 1180, ease: 'expo'}, {t: T.papers, z: 1.38, x: 592, y: 1182}], t);
  const s = 0.85, dx = 410, cx = 670, gy = 1500;
  const shake = t > m + 0.3 && t < m + 1.3 ? Math.sin((t - m - 0.3) * 18) * 12 * (1 - (t - m - 0.3)) : 0;
  const reach = ramp(t, T.meet + 0.05, m + 0.3);
  const meet: Pt = [540, gy - 238 * s + shake];
  const dRest: Pt = [66, -161], cRest: Pt = [66, -161];
  const dH = lerpP(dRest, toB(dx, gy, s, meet), reach);
  const cH = lerpP(cRest, toB(cx, gy, s, [meet[0] + 4, meet[1]], true), reach);
  return (
    <AbsoluteFill {...whipIn(t, T.meet, 1)}>
      <Cam c={c}>
        <ClinicStreet t={t} id="cs" />
        <Stick look={DEMARA} x={dx} y={gy} scale={s} t={t} seed={6} expressions={[[0, 'warm'], [jo, 'smug']]} hands={{r: dH}} handShape={{r: reach > 0.8 ? 'hold' : 'fist'}}
          lookX={0.7} lookY={0} turn={0.35} />
        <Stick look={CYR} x={cx} y={gy} scale={s} t={t} seed={8} flip expression="happy" hands={{r: cH}} handShape={{r: reach > 0.8 ? 'hold' : 'fist'}}
          lookX={0.7} lookY={0} turn={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/** "He borrows the doctor's name and his papers.": an overhead desk; his hand takes the diploma, then the licence */
const S_Papers: React.FC<{t: number}> = ({t}) => {
  const nm = w('name', 12.8), pa = w('papers');
  const c = camAt([{t: T.papers, z: 1.06, x: 560, y: 960}, {t: nm - 0.03, z: 1.08, x: 570, y: 950}, {t: nm + 0.2, z: 1.18, x: 600, y: 930, ease: 'expo'}, {t: nm + 0.55, z: 1.18, x: 600, y: 930}, {t: pa - 0.1, z: 1.3, x: 430, y: 1180, ease: 'cubic'}, {t: T.map, z: 1.26, x: 520, y: 1100}], t);
  const take = ramp(t, nm - 0.1, nm + 0.55), papers = ramp(t, pa - 0.05, pa + 0.5);
  // hand 1 comes in for the diploma, grabs its right edge, slides out with it
  const reach1 = ramp(t, T.papers + 0.15, nm - 0.12);
  const grab1: Pt = [540 + 330 + take * 1300, 880 - take * 80];
  const w1: Pt = t < nm - 0.1 ? lerpP([1260, 960], grab1, reach1) : grab1;
  // hand 2 for the papers
  const reach2 = ramp(t, nm + 0.5, pa - 0.08);
  const grab2: Pt = [340 + 140 + papers * 1300, 1180 - papers * 120];
  const w2: Pt = t < pa - 0.05 ? lerpP([1260, 1300], grab2, reach2) : grab2;
  return (
    <Cam c={c}>
      <DeskPapers t={t} take={take} papers={papers} />
      {t < nm + 0.6 && <ArmIn from={[w1[0] + 420, w1[1] + 120]} wrist={w1} sleeve="#6E6458" s={2.4} shape={reach1 > 0.9 ? 'hold' : 'open'} />}
      {t > nm + 0.45 && <ArmIn from={[w2[0] + 420, w2[1] + 160]} wrist={w2} sleeve="#6E6458" s={2.4} shape={reach2 > 0.9 ? 'hold' : 'open'} />}
    </Cam>
  );
};

/** "It is 1951. There is a war in Korea" — the map, then a dive in */
const S_Map: React.FC<{t: number}> = ({t}) => {
  const th = w('there', 16.5), wa = w('war');
  const kc = kxy(127.4, 38.0);
  const c = camAt([{t: T.map, z: 1.0, x: 540, y: 960}, {t: th - 0.05, z: 1.04, x: 545, y: 955}, {t: th + 0.5, z: 1.5, x: kc[0], y: kc[1], ease: 'cubic'}, {t: T.recruit, z: 1.62, x: kc[0], y: kc[1] - 10}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.map, -1)}>
      <Cam c={c} shake={shakeAt(t, wa + 0.1, 8, 0.25)} filter={t > wa ? 'saturate(0.8)' : undefined}><KoreaMap t={t} war={ramp(t, wa, wa + 0.8)} /></Cam>
    </AbsoluteFill>
  );
};

/** "and the Navy needs doctors" — the recruiting poster */
const S_Recruit: React.FC<{t: number}> = ({t}) => {
  const d = w('doctors', 18.9);
  const c = camAt([{t: T.recruit, z: 1.2, x: 460, y: 760}, {t: d - 0.03, z: 1.3, x: 400, y: 700}, {t: d + 0.2, z: 1.6, x: 320, y: 640, ease: 'expo'}, {t: T.join, z: 1.62, x: 318, y: 640}], t);
  return <Cam c={c}><RecruitOffice t={t} /></Cam>;
};

/** "So, Dr. Cyr joins the Royal Canadian Navy" — ACCEPTED; a puff, and he is in uniform */
const S_Join: React.FC<{t: number}> = ({t}) => {
  const jn = w('joins'), nv = w('navy', 22.2);
  const c = camAt([{t: T.join, z: 1.06, x: 520, y: 1000}, {t: jn - 0.03, z: 1.08, x: 530, y: 990}, {t: jn + 0.2, z: 1.18, x: 560, y: 980, ease: 'expo'}, {t: T.ship, z: 1.14, x: 500, y: 1000}], t);
  // recruiter seated behind the desk (body → desk → arms)
  const rs = 1.0, rx = 660, ry = 1440, sit = 250;
  const deskY = ry - 268 * rs;
  const up = t < jn - 0.25 ? 0 : t < jn - 0.02 ? ease((t - (jn - 0.25)) / 0.23) : t < jn + 0.05 ? 1 - easeOut((t - jn + 0.02) / 0.07) : 0;
  const off = ramp(t, jn + 0.25, jn + 0.5);
  const stampHand: Pt = [24 + off * 76, -306 - up * 70 + off * 6];
  const rCommon = {look: RECRUITER, x: rx, y: ry, scale: rs, t, seed: 10, sit, shadow: false, noLegs: true,
    hands: {l: [-88, -292] as Pt, r: stampHand}, elbows: {l: [-104, -330] as Pt, r: [96, -330] as Pt}, handShape: {l: 'open' as const, r: 'hold' as const},
    hold: {r: <g><rect x={-9} y={-6} width={18} height={40} rx={6} fill="#7A4E30" stroke={INK} strokeWidth={3.5} /><rect x={-22} y={30} width={44} height={14} rx={3} fill="#3A3036" stroke={INK} strokeWidth={3} /></g>},
    expressions: [[0, 'neutral'], [jn + 0.1, 'happy']] as [number, Expr][], lookX: -0.6, lookY: up > 0 ? 0.6 : 0.1};
  const walk = ramp(t, T.join, T.join + 0.55);
  const ds = 1.0, dgx = 40 + walk * 190, dgy = 1520;
  const look = t < nv ? DEMARA : DEMARA_NAVY;
  return (
    <AbsoluteFill {...whipIn(t, T.join, 1)}>
      <Cam c={c} shake={shakeAt(t, jn + 0.04, 9, 0.22)}>
        <RecruitOffice t={t} posterX={500} posterY={560} posterS={0.7} windowX={830} />
        <Stick {...rCommon} id="rcB" layer="body" />
        <RecruitDesk x={600} y={deskY} stamp={t >= jn + 0.03 ? Math.min(1, (t - jn - 0.03) * 3) : 0} t={t} />
        <Stick {...rCommon} id="rcA" layer="arms" />
        <Stick look={look} x={dgx} y={dgy} scale={ds} t={t} seed={6} walk={walk < 1 ? 1.6 : 0}
          expressions={[[0, 'warm'], [jn + 0.1, 'proud'], [nv + 0.1, 'smug']]} pose="idle" lookX={0.6} lookY={0} turn={0.35}
          bounce={t >= nv && t < nv + 0.2 ? 0.6 : 0} />
        <Puff x={dgx} y={dgy - 280} t={t} at={nv - 0.05} s={1.0} />
      </Cam>
    </AbsoluteFill>
  );
};

/** "on a destroyer called the Cayuga" */
const S_Ship: React.FC<{t: number}> = ({t}) => {
  const d = w('destroyer');
  const c = camAt([{t: T.ship, z: 1.04, x: 620, y: 1000}, {t: d - 0.03, z: 1.06, x: 600, y: 1000}, {t: d + 0.22, z: 1.18, x: 560, y: 1010, ease: 'expo'}, {t: T.captain, z: 1.22, x: 520, y: 1010}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.ship, -1)}>
      <Cam c={c}>
        <SeaBack t={t} horizon={960} id="sh" sky={['#8FB4CC', '#E2ECEE']} />
        <Destroyer x={520} y={1110} s={0.86} t={t} id="ds" />
        {/* near waves in front of the waterline */}
        {Array.from({length: 9}, (_, k) => <path key={k} d={`M ${-100 + k * 150 + ((t * 40) % 150)} ${1150 + (k % 2) * 24} q 40 -14 80 0`} stroke="#E6F0F2" strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.6} />)}
      </Cam>
    </AbsoluteFill>
  );
};

/** the captain, seated, holding his swollen cheek; Demara (white coat, head mirror) looks in */
const CAP = {x: 370, y: 1560, s: 1.0, sit: 160};
const capHead = (): Pt => [CAP.x, CAP.y + (-CAP.sit + 14 - 196 * 1.03 - 110 * 0.72) * CAP.s];
const CaptainSeated: React.FC<{t: number; expr: [number, Expr][]; hand?: Pt; swell: number; lookX: number; idp: string; turn?: number}> = ({t, expr, hand, swell, lookX, idp, turn = 0.3}) => {
  const [hx, hy] = capHead();
  const R = 110 * CAP.s;
  const pulse = 1 + Math.max(0, Math.sin(t * 8)) * 0.08 * swell;
  return (
    <g>
      <Chair x={CAP.x} y={CAP.y - CAP.sit * CAP.s + 10} s={CAP.s} part="back" />
      <Chair x={CAP.x} y={CAP.y - CAP.sit * CAP.s + 10} s={CAP.s} part="seat" />
      <Stick look={CAPTAIN} x={CAP.x} y={CAP.y} scale={CAP.s} t={t} seed={12} sit={CAP.sit} expressions={expr}
        hands={hand ? {l: hand} : undefined} handShape={hand ? {l: 'open'} : undefined} lookX={lookX} lookY={0} turn={turn} id={idp} />
      {swell > 0 && (
        <g opacity={swell}>
          <ellipse cx={hx - R * 0.66} cy={hy + R * 0.32} rx={R * 0.3 * pulse} ry={R * 0.26 * pulse} fill="#E99A8A" stroke={INK} strokeWidth={4} />
          <ellipse cx={hx - R * 0.72} cy={hy + R * 0.24} rx={R * 0.08} ry={R * 0.05} fill="#FFFFFF" opacity={0.5} />
          {[0, 1, 2].map((k) => {
            const a = Math.PI * (0.85 + k * 0.18);
            const r0 = R * 1.08 + (pulse - 1) * 120;
            return <path key={k} d={`M ${hx - R * 0.66 + Math.cos(a) * R * 0.3} ${hy + R * 0.32 + Math.sin(a) * R * 0.3} l ${Math.cos(a) * (r0 * 0.25)} ${Math.sin(a) * (r0 * 0.25)}`} stroke="#D93A2B" strokeWidth={6} strokeLinecap="round" />;
          })}
        </g>
      )}
    </g>
  );
};
const S_Captain: React.FC<{t: number}> = ({t}) => {
  const cp = w('captain', 25), inf = w('infected');
  const [hx, hy] = capHead();
  const R = 110 * CAP.s;
  const c = camAt([{t: T.captain, z: 1.06, x: 560, y: 1040}, {t: inf - 0.03, z: 1.1, x: 540, y: 1030}, {t: inf + 0.22, z: 1.65, x: hx - R * 0.4, y: hy + 60, ease: 'expo'}, {t: T.pull, z: 1.7, x: hx - R * 0.4, y: hy + 58}], t);
  // his left hand (screen-left) cups the swollen cheek — elbow down
  const cheek: Pt = toB(CAP.x, CAP.y, CAP.s, [hx - R * 1.02, hy + R * 0.42]);
  return (
    <AbsoluteFill {...whipIn(t, T.captain, 1)}>
      <Cam c={c} shake={shakeAt(t, inf + 0.05, 6, 0.25)}>
        <CaptainCabin t={t} id="cc" />
        <CaptainSeated t={t} expr={[[0, 'sad'], [inf, 'worried']]} hand={cheek} swell={1} lookX={0.6} idp="capA" />
        <Stick look={DEMARA_DOC} x={800} y={1560} scale={1.0} t={t} seed={13} flip expressions={[[0, 'curious'], [inf, 'thinking']]}
          poses={[[0, 'idle'], [cp + 0.2, 'think']]} lookX={0.7} lookY={0.15} turn={0.35} />
      </Cam>
    </AbsoluteFill>
  );
};

/** "He pulls it out. Ambitious." */
const S_Pull: React.FC<{t: number}> = ({t}) => {
  const pl = w('pulls'), ot = w('out', 28.9), am = w('ambitious');
  const [hx, hy] = capHead();
  const R = 110 * CAP.s;
  const mouth: Pt = [hx + R * 0.12, hy + R * 0.5];
  const ds = 1.0, dx = 720, dy = 1560;
  const tipOff = 14 + 132; // hand → tooth (forceps local units, scale 1)
  const atMouth: Pt = toB(dx, dy, ds, [mouth[0] + tipOff, mouth[1]], true);
  const yank = ramp(t, pl + 0.05, ot + 0.04); // pull back
  const pulled: Pt = [atMouth[0] - 70, atMouth[1] + 6];
  const show: Pt = [150, -404]; // raised beside his face (outside it), turned to camera
  const toShow = ramp(t, am - 0.15, am + 0.25);
  const reachIn = ramp(t, T.pull, T.pull + 0.25);
  const rest: Pt = [66, -170];
  const hand: Pt = toShow > 0 ? lerpP(pulled, show, toShow) : yank > 0 ? lerpP(atMouth, pulled, yank) : lerpP(rest, atMouth, reachIn);
  const hasTooth = t >= ot;
  const c = camAt([{t: T.pull, z: 1.32, x: 560, y: 1110}, {t: ot - 0.03, z: 1.36, x: 555, y: 1100}, {t: ot + 0.2, z: 1.46, x: 540, y: 1095, ease: 'expo'},
    {t: am - 0.05, z: 1.47, x: 545, y: 1095}, {t: am + 0.3, z: 1.6, x: 660, y: 1080, ease: 'cubic'}, {t: T.pacific, z: 1.62, x: 664, y: 1080}], t);
  const toCam = t > am - 0.1;
  return (
    <Cam c={c} shake={shakeAt(t, ot + 0.02, 12, 0.3)}>
      <CaptainCabin t={t} id="cp" />
      <CaptainSeated t={t} expr={[[0, 'scared'], [ot + 0.1, 'shocked'], [ot + 0.5, 'content']]} swell={1 - ramp(t, ot, ot + 0.6)} lookX={0.55} idp="capB" turn={0.35} />
      <Stick look={DEMARA_DOC} x={dx} y={dy} scale={ds} t={t} seed={13} flip hands={{r: hand}} handShape={{r: 'hold'}}
        hold={{r: <g transform={`rotate(${-80 * toShow})`}><Forceps s={1} open={hasTooth ? 0.05 : 0.25} tooth={hasTooth} /></g>}}
        expressions={[[0, 'determined'], [ot, 'happy'], [am - 0.1, 'smug']]} lookX={toCam ? 0 : 0.8} lookY={toCam ? 0 : 0.2} turn={toCam ? 0 : 0.35} />
      {/* the tooth "pop" */}
      {t > ot && t < ot + 0.25 && <g transform={`translate(${mouth[0] + 20} ${mouth[1]})`} opacity={1 - (t - ot) / 0.25}>
        {Array.from({length: 6}, (_, k) => <path key={k} d={`M ${Math.cos(k) * 30} ${Math.sin(k) * 30} l ${Math.cos(k) * 30} ${Math.sin(k) * 30}`} stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" />)}
      </g>}
    </Cam>
  );
};

const S_Pacific: React.FC<{t: number}> = ({t}) => {
  const k = ramp(t, T.pacific + 0.05, T.aboard - 0.1);
  const c = camAt([{t: T.pacific, z: 1.12, x: 640, y: 820}, {t: T.aboard, z: 1.18, x: 460, y: 840}], t);
  return <AbsoluteFill {...whipIn(t, T.pacific, -1)}><Cam c={c}><PacificMap t={t} k={k} /></Cam></AbsoluteFill>;
};

/** "Wounded South Korean soldiers are brought aboard." — into the sick bay; Demara freezes */
const S_Aboard: React.FC<{t: number}> = ({t}) => {
  const lt = t - T.aboard;
  const c = camAt([{t: T.aboard, z: 1.2, x: 540, y: 1120}, {t: w('aboard', 34) - 0.03, z: 1.22, x: 550, y: 1120}, {t: w('aboard', 34) + 0.2, z: 1.3, x: 600, y: 1140, ease: 'expo'}, {t: T.book, z: 1.32, x: 604, y: 1140}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.aboard, 1)}>
      <Cam c={c}>
        <SickBay t={t} lit={1} id="ab" table={false} />
        <DeckDoor x={130} y={1426} s={0.95} open={1} />
        {/* bunks along the back wall */}
        <path d="M 336 1000 L 336 1426 M 744 1000 L 744 1426" stroke="#5E6A70" strokeWidth={12} strokeLinecap="round" />
        {[0, 1].map((k) => <g key={k}><rect x={330 + k * 0} y={1060 + k * 190} width={420} height={30} fill="#7E8A90" stroke={INK} strokeWidth={5} /><rect x={340} y={1030 + k * 190} width={400} height={34} rx={10} fill="#E8E4DA" stroke={INK} strokeWidth={4} /></g>)}
        <StretcherTeam t={t} tm={{front: 540 + lt * 64, y: 1440, s: 0.7, seed: 41, dir: 1, gap: 410}} looks={[SAILOR, SAILOR_2]} idp="tc" />
        <Stick look={DEMARA_SURGEON} x={880} y={1480} scale={0.8} t={t} seed={4} flip
          expressions={[[0, 'neutral'], [T.aboard + 0.5, 'shocked'], [T.aboard + 1.4, 'scared']]}
          poses={[[0, 'idle'], [T.aboard + 0.5, 'handsUp'], [T.aboard + 1.3, 'idle']]} lookX={0.8} lookY={0.2} turn={0.3} />
      </Cam>
    </AbsoluteFill>
  );
};

/** "The story goes, he speed-reads a surgery textbook," */
const S_Book: React.FC<{t: number}> = ({t}) => {
  const sr = w('speedreads'), tb = w('textbook');
  const c = camAt([{t: T.book, z: 1.14, x: 540, y: 1090}, {t: sr - 0.03, z: 1.16, x: 540, y: 1085}, {t: sr + 0.2, z: 1.32, x: 540, y: 1070, ease: 'expo'}, {t: tb - 0.03, z: 1.33, x: 540, y: 1075}, {t: tb + 0.22, z: 1.24, x: 540, y: 1150, ease: 'expo'}, {t: T.operate, z: 1.26, x: 540, y: 1150}], t);
  const s = 1.15, gx = 540, gy = 1560;
  const flip = ramp(t, sr, sr + 0.2);
  const common = {look: DEMARA_NAVY, x: gx, y: gy, scale: s, t, seed: 14, shadow: false,
    hands: {l: [-165, -209] as Pt, r: [165, -209] as Pt}, handShape: {l: 'open' as const, r: 'open' as const},
    expressions: [[0, 'thinking'], [sr, 'worried']] as [number, Expr][], lookX: flip > 0 ? Math.sin(t * 22) * 0.6 : 0.1, lookY: 0.75};
  return (
    <AbsoluteFill {...whipIn(t, T.book, -1)}>
      <Cam c={c}>
        <BunkRoom t={t} id="br" />
        <Stick {...common} id="bkB" layer="body" />
        {/* a small fold-down desk */}
        <rect x={150} y={1400} width={780} height={34} rx={6} fill="#7E5A3C" stroke={INK} strokeWidth={6} />
        <path d="M 200 1434 L 260 1700 M 880 1434 L 820 1700" stroke="#5E6660" strokeWidth={12} strokeLinecap="round" />
        <Textbook x={540} y={1380} s={0.95} t={t} flip={flip} />
        <Stick {...common} id="bkA" layer="arms" />
      </Cam>
    </AbsoluteFill>
  );
};

/** "then he operates." — masked, over the patient, the sick-berth attendant beside him */
const S_Operate: React.FC<{t: number}> = ({t}) => {
  const op = w('operates');
  const c = camAt([{t: T.operate, z: 1.12, x: 540, y: 1060}, {t: op - 0.03, z: 1.14, x: 540, y: 1055}, {t: op + 0.2, z: 1.38, x: 550, y: 1010, ease: 'expo'}, {t: T.xray, z: 1.4, x: 550, y: 1005}], t);
  const s = 1.1, gx = 560, gy = 1540;
  const work = Math.sin(t * 6) * 6;
  const common = {look: DEMARA_MASKED, x: gx, y: gy, scale: s, t, seed: 15, shadow: false,
    hands: {l: [-150, -214 + work * 0.4] as Pt, r: [146, -208 - work * 0.4] as Pt}, handShape: {l: 'open' as const, r: 'hold' as const},
    hold: {r: <path d="M 0 0 L 26 -8" stroke="#C9D0D6" strokeWidth={5} strokeLinecap="round" />},
    expressions: [[0, 'worried'], [op, 'determined']] as [number, Expr][], lookX: -0.2, lookY: 0.8};
  return (
    <AbsoluteFill {...whipIn(t, T.operate, 1)}>
      <Cam c={c}>
        <SickBay t={t} lit={0} id="op" table={false} lamp={false} />
        <OpLamp x={560} y={720} s={1.0} t={t} lit={1} />
        <InstrumentTray x={960} y={1330} s={0.9} />
        <Stick look={SAILOR_2} x={850} y={1560} scale={0.86} t={t} seed={22} flip expression="worried" pose="idle" lookX={0.7} lookY={0.4} turn={0.3} />
        <Stick {...common} id="opB" layer="body" />
        <OpTable x={540} y={1340} s={1.1} t={t} patient />
        <Stick {...common} id="opA" layer="arms" />
      </Cam>
    </AbsoluteFill>
  );
};

/** "One man has a bullet near his heart." */
const S_Xray: React.FC<{t: number}> = ({t}) => {
  const bu = w('bullet');
  const c = camAt([{t: T.xray, z: 1.0, x: 540, y: 960}, {t: bu - 0.03, z: 1.04, x: 545, y: 940}, {t: bu + 0.22, z: 1.55, x: 690, y: 800, ease: 'expo'}, {t: T.out, z: 1.62, x: 692, y: 796}], t);
  return <AbsoluteFill {...whipIn(t, T.xray, -1)}><Cam c={c}><ChestXray t={t} show={ramp(t, T.xray, T.xray + 0.2)} pull={0} /></Cam></AbsoluteFill>;
};
/** "It comes out." — forceps come down, take the bullet out */
const S_Out: React.FC<{t: number}> = ({t}) => {
  const cm = w('comes'), ot = w('out', 42);
  const pull = ramp(t, cm + 0.05, ot + 0.15);
  const bx = 742 + pull * 180, by = 762 - pull * 380;
  const come = ramp(t, T.out, cm + 0.05);
  const th = (135 * Math.PI) / 180;
  const org: Pt = [bx - Math.cos(th) * 136 + (1 - come) * 320, by - Math.sin(th) * 136 - (1 - come) * 320];
  const c = camAt([{t: T.out, z: 1.7, x: 700, y: 790}, {t: ot + 0.2, z: 1.25, x: 720, y: 680, ease: 'cubic'}, {t: T.delight, z: 1.22, x: 720, y: 670}], t);
  return (
    <Cam c={c} shake={shakeAt(t, ot + 0.12, 8, 0.25)}>
      <ChestXray t={t} show={1} pull={pull} />
      <g transform={`translate(${org[0]} ${org[1]}) rotate(135)`} opacity={0.95}><Forceps s={1} open={pull > 0 ? 0.05 : 0.3} /></g>
      {t > ot + 0.1 && t < ot + 0.35 && <circle cx={bx} cy={by} r={30 + (t - ot - 0.1) * 300} fill="none" stroke="#FFD93B" strokeWidth={6} opacity={1 - (t - ot - 0.1) / 0.25} />}
    </Cam>
  );
};

/** "The Navy is delighted," — the captain (cheek fine now) and a sailor cheer; Demara beams */
const S_Delight: React.FC<{t: number}> = ({t}) => {
  const de = w('delighted');
  const c = camAt([{t: T.delight, z: 1.1, x: 540, y: 1040}, {t: de - 0.03, z: 1.12, x: 540, y: 1035}, {t: de + 0.2, z: 1.24, x: 540, y: 1020, ease: 'expo'}, {t: T.paper, z: 1.26, x: 540, y: 1018}], t);
  const s = 0.86, gy = 1460;
  return (
    <AbsoluteFill {...whipIn(t, T.delight, 1)}>
      <Cam c={c}>
        <DeckSet t={t} id="dl" door={false} />
        <Stick look={CAPTAIN} x={280} y={gy} scale={s} t={t} seed={12} expressions={[[0, 'happy'], [de, 'joy']]} poses={[[0, 'idle'], [de - 0.2, 'thumbsUp']]} lookX={0.6} turn={0.3} />
        <Stick look={DEMARA_NAVY} x={560} y={gy + 20} scale={s} t={t} seed={6} expressions={[[0, 'content'], [de, 'proud']]} poses={[[0, 'idle'], [de + 0.1, 'hips']]} lookX={0} />
        <Stick look={SAILOR} x={830} y={gy} scale={s} t={t} seed={23} flip expressions={[[0, 'happy'], [de, 'joy']]} poses={[[0, 'idle'], [de - 0.1, 'cheer']]} lookX={0.6} turn={0.3}
          bounce={t > de && t < de + 0.3 ? 0.5 : 0} />
      </Cam>
    </AbsoluteFill>
  );
};

/** "so it tells the newspapers." — the paper spins in. Then the silence drop (frozen, grey). */
const PaperOnDesk: React.FC<{t: number; spin: number; grey: number}> = ({t, spin, grey}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={2600} fill="#2E2630" />
    <circle cx={540} cy={980} r={900} fill="#5A4A50" opacity={0.6} />
    <g transform={`translate(540 1000) rotate(${(1 - spin) * -540}) scale(${0.08 + spin * 0.88})`}>
      <Newspaper t={t} photo={<PaperPhoto t={t} id="npA" />} grey={grey} />
    </g>
  </g>
);
const S_Paper: React.FC<{t: number}> = ({t}) => {
  const spin = easeOut((t - T.paper) / 0.42);
  const c = camAt([{t: T.paper, z: 1.0, x: 540, y: 960}, {t: T.drop, z: 1.08, x: 540, y: 960}], t);
  return <Cam c={c} shake={shakeAt(t, T.paper + 0.42, 10, 0.25)}><PaperOnDesk t={t} spin={clamp(spin, 0, 1)} grey={0} /></Cam>;
};
const S_Drop: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.drop, z: 1.08, x: 540, y: 960}, {t: T.hinge, z: 1.1, x: 540, y: 950}], t);
  return <Cam c={c} filter="saturate(0) contrast(1.05)"><PaperOnDesk t={T.drop} spin={1} grey={0} /></Cam>;
};

/** "Less ideal." — Demara in his cabin sees his own face in the paper */
const S_Hinge: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.hinge, z: 1.18, x: 540, y: 1050}, {t: T.kitchen, z: 1.32, x: 540, y: 1030, ease: 'sine'}], t);
  const s = 1.1, gx = 540, gy = 1500;
  const pc: Pt = [540, 1290], ps = 0.36;
  const hands = {l: toB(gx, gy, s, [pc[0] - 370 * ps, pc[1] + 20]), r: toB(gx, gy, s, [pc[0] + 370 * ps, pc[1] + 20])};
  const common = {look: DEMARA_NAVY, x: gx, y: gy, scale: s, t, seed: 16, hands, handShape: {l: 'hold' as const, r: 'hold' as const},
    expressions: [[0, 'worried'], [w('ideal') + 0.1, 'scared']] as [number, Expr][], lookX: 0, lookY: 0.7};
  return (
    <Cam c={c}>
      <BunkRoom t={t} id="hg" />
      <Stick {...common} id="hgB" handOff={['l', 'r']} />
      <g transform={`translate(${pc[0]} ${pc[1]}) scale(${ps})`}><Newspaper t={t} photo={<PaperPhoto t={t} id="npB" />} /></g>
      <GripHands x={gx} y={gy} s={s} l={hands.l} r={hands.r} />
    </Cam>
  );
};

/** the real Dr. Cyr's mother at her kitchen table, reading the paper. `lower` 0..1 = how far she lowers it. */
const MOM = {x: 420, y: 1500, s: 1.0, sit: 210};
const MotherReading: React.FC<{t: number; lower: number; expr: [number, Expr][]; idp: string; look?: number}> = ({t, lower, expr, idp, look = 0.6}) => {
  const pc: Pt = [MOM.x, 1300 + lower * 120], ps = 0.32;
  const hands = {l: toB(MOM.x, MOM.y, MOM.s, [pc[0] - 372 * ps, pc[1] + 30]), r: toB(MOM.x, MOM.y, MOM.s, [pc[0] + 372 * ps, pc[1] + 30])};
  const common = {look: MOTHER, x: MOM.x, y: MOM.y, scale: MOM.s, t, seed: 18, sit: MOM.sit, shadow: false, noLegs: true, hands,
    handShape: {l: 'hold' as const, r: 'hold' as const}, expressions: expr, lookX: 0, lookY: look};
  return (
    <g>
      <Stick {...common} id={idp + 'B'} handOff={['l', 'r']} />
      <KitchenTable x={540} y={1440} t={t} />
      <g transform={`translate(${pc[0]} ${pc[1]}) scale(${ps})`}><Newspaper t={t} photo={<PaperPhoto t={t} id={idp + 'ph'} />} /></g>
      <GripHands x={MOM.x} y={MOM.y} s={MOM.s} l={hands.l} r={hands.r} />
    </g>
  );
};
const S_Kitchen: React.FC<{t: number}> = ({t}) => {
  const st = w('story', 49);
  const c = camAt([{t: T.kitchen, z: 1.1, x: 520, y: 1020}, {t: st - 0.03, z: 1.14, x: 500, y: 1030}, {t: st + 0.22, z: 1.5, x: 400, y: 1180, ease: 'expo'}, {t: T.split, z: 1.52, x: 398, y: 1182}], t);
  return (
    <AbsoluteFill {...whipIn(t, T.kitchen, -1)}>
      <Cam c={c}>
        <Kitchen t={t} id="kt" />
        <MotherReading t={t} lower={0} expr={[[0, 'content'], [st, 'curious']]} idp="mrA" />
      </Cam>
    </AbsoluteFill>
  );
};

/** "Her son, the real Dr. Joseph Cyr, is at home," — split: the mother | Dr. Cyr in his own consulting room */
const S_Split: React.FC<{t: number}> = ({t}) => {
  const z = 1.3;
  const cL = camAt([{t: T.split, z, x: 600, y: 1020}, {t: T.knows, z: z + 0.04, x: 600, y: 1010}], t);
  const cR = camAt([{t: T.split, z, x: 640, y: 1030}, {t: T.knows, z: z + 0.04, x: 640, y: 1020}], t);
  const open = easeOut((t - T.split) / 0.25);
  const xL = 540 - 30, xR = 540 + 30; // diagonal divider
  const polyL = `polygon(0px 0px, ${xL + 40 + (1 - open) * 600}px 0px, ${xL - 40 + (1 - open) * 600}px 1920px, 0px 1920px)`;
  const polyR = `polygon(${xR + 40 + (1 - open) * 600}px 0px, 1080px 0px, 1080px 1920px, ${xR - 40 + (1 - open) * 600}px 1920px)`;
  const hm = w('home');
  return (
    <AbsoluteFill style={{background: '#FFF8EC'}}>
      <AbsoluteFill style={{clipPath: polyL}}>
        <Cam c={cL}><Kitchen t={t} id="ks" /><MotherReading t={t} lower={0} expr={[[0, 'curious'], [w('cyr', 51.5), 'thinking']]} idp="mrB" /></Cam>
      </AbsoluteFill>
      <AbsoluteFill style={{clipPath: polyR}}>
        <Cam c={cR}>
          <CyrRoom t={t} />
          <Stick look={CYR_CLINIC} x={850} y={1500} scale={0.95} t={t} seed={8} expressions={[[0, 'neutral'], [hm, 'happy']]}
            poses={[[0, 'idle'], [hm - 0.1, 'wave'], [hm + 0.8, 'idle']]} lookX={-0.2} lookY={0} turn={-0.15} />
        </Cam>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** "so she knows something the whole ship doesn't." — she lowers the paper. */
const S_Knows: React.FC<{t: number}> = ({t}) => {
  const kn = w('knows');
  const lower = ramp(t, T.knows + 0.05, kn + 0.1);
  const c = camAt([{t: T.knows, z: 1.3, x: 440, y: 1100}, {t: kn - 0.03, z: 1.34, x: 430, y: 1100}, {t: kn + 0.2, z: 1.62, x: 420, y: 1070, ease: 'expo'}, {t: T.loop, z: 1.66, x: 420, y: 1068}], t);
  return (
    <Cam c={c}>
      <Kitchen t={t} id="kk" />
      <MotherReading t={t} lower={lower} expr={[[0, 'thinking'], [kn, 'smug']]} idp="mrC" look={lower > 0.5 ? 0 : 0.6} />
    </Cam>
  );
};

/** The loop: whip down into the frame-1 picture (lamp off, ready to click on), still moving at the cut. */
const S_Loop: React.FC<{t: number}> = ({t}) => {
  const c = camAt([{t: T.loop, z: 1.17, x: 520, y: 640}, {t: SURGEON_END + 0.12, ...HOOK_CAM0, ease: 'cubic'}], t);
  const k = (t - T.loop) / 0.22;
  return <Cam c={c} filter={k < 1 ? 'url(#whipblurV)' : undefined}><HookPicture t={t} lit={0} /></Cam>;
};

const SHOTS: [number, React.FC<{t: number}>][] = [
  [0, S_Hook], [T.deck, S_Deck], [T.rewind, S_Rewind], [T.imp, S_Imp], [T.meet, S_Meet], [T.papers, S_Papers], [T.map, S_Map],
  [T.recruit, S_Recruit], [T.join, S_Join], [T.ship, S_Ship], [T.captain, S_Captain], [T.pull, S_Pull], [T.pacific, S_Pacific],
  [T.aboard, S_Aboard], [T.book, S_Book], [T.operate, S_Operate], [T.xray, S_Xray], [T.out, S_Out], [T.delight, S_Delight],
  [T.paper, S_Paper], [T.drop, S_Drop], [T.hinge, S_Hinge], [T.kitchen, S_Kitchen], [T.split, S_Split], [T.knows, S_Knows],
  [T.loop, S_Loop],
];
export const SURGEON_SHOT_STARTS = SHOTS.map(([s]) => s);
export const SURGEON_T = T;

export const SurgeonVideo: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  let idx = 0;
  while (idx + 1 < SHOTS.length && SHOTS[idx + 1][0] <= t) idx++;
  const Shot = SHOTS[idx][1];
  const cover = track(COVER, t, 0.35);
  let lastDrop = -99;
  for (let i = 1; i < COVER.length; i++) if (COVER[i][0] <= t && COVER[i][1] < COVER[i - 1][1]) lastDrop = COVER[i][0];
  const greyHud = t >= T.drop && t < T.hinge ? 0.9 : 0;
  const alarm = t >= w('knows') && t < T.loop;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <svg width={0} height={0} style={{position: 'absolute'}}>
        <defs>
          <filter id="whipblur" x="-20%" y="-5%" width="140%" height="110%"><feGaussianBlur stdDeviation="34 0" /></filter>
          <filter id="whipblurV" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="0 30" /></filter>
        </defs>
      </svg>
      <Shot t={t} />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <Labels t={t} list={LABELS} />
        <Receipts t={t} list={RECEIPTS} />
        <CoverCard t={t} cover={cover} dropAge={t - lastDrop} grey={greyHud} alarm={alarm} />
        <Stamps t={t} list={DECISIONS} grey={greyHud} />
      </svg>
      <StickCaptions words={W} keys={['never', 'impostor', '1951', 'tooth', 'heart', 'newspapers', 'knows']} hideFrom={[[T.drop, T.hinge]]} />
      <Audio src={staticFile('stickman/surgeon/voice.mp3')} />
    </AbsoluteFill>
  );
};

/** Review helper: one still per shot (the middle of each shot). */
export const surgeonShotMids = () => SHOTS.map(([s], i) => (s + (i + 1 < SHOTS.length ? SHOTS[i + 1][0] : SURGEON_END)) / 2);
