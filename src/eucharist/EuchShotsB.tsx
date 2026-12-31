import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Over, Wrap} from '../joseph/JosephScenes';
import {ReedPenHeld} from '../props/Period1st';
import {KeyWord, Label, WORD_COL} from '../engine/words/WordsKit';
import {FPS, S, at, fr} from './euchTimes';
import {CloseHand, INK, type Pt, ease, h1} from './EuchWorldC';
import {EuchHillB, QUIET_HILL} from './EuchHillB';
/* Group B of the eucharist video (docs/eucharist/build_brief.md):
     S03              the hillside, five loaves and five thousand (EuchHillB.tsx)
     S10              a hand writes the Gospel in Greek, by lamplight
     S11 (S11b)       the sheet from above: the plain word EAT, then the rough word CHEW
     S12              further down the same column: that word four times, John 6:54, 56, 57, 58
     S19              the map: Jerusalem, Antioch, Rome
   THE GREEK is the text itself, in capitals, as proof and not for reading (the readable words are the English beside it):
     John 6:53  ἐὰν μὴ φάγητε τὴν σάρκα            "unless you eat the flesh"
     John 6:54  ὁ τρώγων μου τὴν σάρκα             "the one who chews my flesh"      (the same opening in 6:56)
     John 6:57  ὁ τρώγων με                        "the one who chews me"
     John 6:58  ὁ τρώγων τοῦτον τὸν ἄρτον          "the one who chews this bread"
   Words are spaced for the viewer; the old copies ran them together. No face is drawn: the writer is a hand and a sleeve. */

const cl = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;
const outExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * cl(x)));

const T_EAT = at('eat', 34), T_TURN = at('turns into', 34.5), T_ROUGH = at('rough', 35.4), T_CHEW = at('chewing', 36), T_FOUR = at('four', 38.3);

/** seconds without captions: the big words on the sheet say it */
export const QUIET_B: [number, number][] = [...QUIET_HILL, [T_EAT - 0.2, S.S13]];

/* ------------------------------------------------------------------ the sheet */
const PAGE = {x0: 70, x1: 1010, y0: 226, y1: 1580};
const G_SIZE = 64, G_INK = '#2B1D12';
const GF = {fontFamily: "'Times New Roman', Georgia, 'DejaVu Serif', serif", fontWeight: 700, fontSize: G_SIZE, fill: G_INK} as const;
type Chunk = {s: string; x: number; w: number};
/** one written line: each chunk has a fixed width, so a word's place on the sheet is known */
const GLine: React.FC<{y: number; num?: string; chunks: Chunk[]; clip?: string}> = ({y, num, chunks, clip}) => (
  <g>
    {num && <text x={158} y={y - 4} textAnchor="end" fontFamily="Georgia, serif" fontWeight={700} fontSize={46} fill={WORD_COL.red}>{num}</text>}
    <g clipPath={clip ? `url(#${clip})` : undefined}>
      {chunks.map((c, i) => <text key={i} x={c.x} y={y} textLength={c.w} lengthAdjust="spacing" {...GF}>{c.s}</text>)}
    </g>
  </g>
);
/** a line we do not quote: strokes of ink */
const Dashes: React.FC<{y: number; k?: number; seed: number}> = ({y, k = 1, seed}) => (
  <path d={`M 190 ${y} L ${190 + 760 * k * (0.84 + 0.16 * h1(seed))} ${y}`} stroke={G_INK} strokeWidth={7} strokeLinecap="round" strokeDasharray="46 16 84 18 30 16 62 20" opacity={0.5} />
);
/** the marker over one word: our mark, plainly not ink */
const Mark: React.FC<{x: number; y: number; w: number; k: number; col: string}> = ({x, y, w, k, col}) => k <= 0 ? null : (
  <rect x={x - 12} y={y - G_SIZE * 0.86} width={(w + 24) * k} height={G_SIZE * 1.12} rx={9} fill={col} stroke={INK} strokeWidth={4} />
);
const Papyrus: React.FC<{children: React.ReactNode}> = ({children}) => (
  <g>
    <rect x={PAGE.x0 + 8} y={PAGE.y0 + 12} width={PAGE.x1 - PAGE.x0} height={PAGE.y1 - PAGE.y0} fill="#00000050" />
    <rect x={PAGE.x0} y={PAGE.y0} width={PAGE.x1 - PAGE.x0} height={PAGE.y1 - PAGE.y0} fill="#E7D6A8" stroke={INK} strokeWidth={6} />
    {/* the reed fibres: across, then a few down */}
    {Array.from({length: 34}, (_, i) => <path key={i} d={`M ${PAGE.x0 + 5} ${PAGE.y0 + 20 + i * 40 + h1(i) * 8} L ${PAGE.x1 - 5} ${PAGE.y0 + 20 + i * 40 + h1(i + 7) * 8}`} stroke="#CDB984" strokeWidth={1.6} opacity={0.55} />)}
    {Array.from({length: 9}, (_, i) => <path key={i} d={`M ${PAGE.x0 + 60 + i * 104 + h1(i + 30) * 30} ${PAGE.y0 + 4} l ${h1(i + 40) * 10 - 5} ${PAGE.y1 - PAGE.y0 - 8}`} stroke="#D8C692" strokeWidth={2.2} opacity={0.4} />)}
    <path d={`M ${PAGE.x0} ${PAGE.y0 + 300} q 14 30 0 60 M ${PAGE.x1} ${PAGE.y0 + 820} q -12 24 0 52`} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
    {children}
  </g>
);
const Table: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill="#4E3523" />
    {Array.from({length: 26}, (_, i) => <path key={i} d={`M ${-180 + h1(i + 60) * 300} ${-150 + i * 86 + h1(i + 64) * 40} l ${700 + h1(i + 68) * 700} ${-6 + h1(i + 72) * 12}`} stroke="#3C2717" strokeWidth={5} strokeLinecap="round" opacity={0.7} />)}
    <path d="M -200 610 L 1280 600 M -200 1500 L 1280 1492" stroke="#2E1D10" strokeWidth={7} opacity={0.6} />
    {/* the lamp stands off the frame, up and to the left: its light lies warm across the table and breathes a little */}
    <defs><radialGradient id="euchBLamp" cx="0.16" cy="0.1" r="1.05"><stop offset="0" stopColor="#FFC774" stopOpacity={0.42 + 0.03 * Math.sin(t * 5.1) + 0.02 * Math.sin(t * 8.7)} /><stop offset="0.55" stopColor="#FFB45A" stopOpacity="0.08" /><stop offset="1" stopColor="#1A0E06" stopOpacity="0.5" /></radialGradient></defs>
  </g>
);
const LampLight: React.FC = () => <rect x={-200} y={-200} width={1480} height={2320} fill="url(#euchBLamp)" style={{mixBlendMode: 'soft-light'}} />;
const LampShade: React.FC = () => <rect x={-200} y={-200} width={1480} height={2320} fill="url(#euchBLamp)" opacity={0.55} />;

/** the writer's right hand with the reed pen: the nib is at `nib` (the grip is the one proved on the ship's letter) */
const SKIN = '#CFA27C', SKIN2 = '#A87E5C', SLEEVE = {color: '#E3DCCB', shade: '#BDB49F', from: 0.5};
const PenHand: React.FC<{nib: Pt; t: number}> = ({nib, t}) => (
  <CloseHand uid="jnR" wrist={[nib[0] + 180, nib[1] + 178]} ang={-122} side={-1} kind="tripod" L={230} skin={SKIN} shade={SKIN2} sleeve={SLEEVE} arm={4} t={t} seed={4} opts={{roll: 80}}
    /* the hand model closes the thumb with an outline right round its root, so it read as laid on the hand (both blind hand reviewers, round 4): a patch of skin opens the root into the hand */
    over={<ellipse cx={59} cy={12.5} rx={21} ry={23.5} transform="rotate(3 59 12.5)" fill={SKIN} />}
    held={<g transform="rotate(95) scale(3.4)"><ReedPenHeld s={1} /></g>} />
);

/* The lines as they stand on the sheet (a copyist breaks a line wherever the column ends):
     53 | ΕΑΝ ΜΗ ΦΑΓΗΤΕ        54 | Ο ΤΡΩΓΩΝ ΜΟΥ
        | ΤΗΝ ΣΑΡΚΑ ...           | ΤΗΝ ΣΑΡΚΑ                                  */
const A_Y = 500, A2_Y = 606, B_Y = 742, B2_Y = 848;
const EAT_W: Chunk = {s: 'ΦΑΓΗΤΕ', x: 478, w: 292}, CHEW_W: Chunk = {s: 'ΤΡΩΓΩΝ', x: 266, w: 300};
const SARKA: Chunk = {s: 'ΣΑΡΚΑ', x: 384, w: 244};
const PageTop: React.FC<{markA?: number; markB?: number; written?: number}> = ({markA = 0, markB = 0, written = 1}) => (
  <Papyrus>
    <Dashes y={318} seed={1} /><Dashes y={406} seed={2} k={0.8} />
    <Mark x={EAT_W.x} y={A_Y} w={EAT_W.w} k={markA} col="#FFF3B0" />
    <Mark x={CHEW_W.x} y={B_Y} w={CHEW_W.w} k={markB} col={WORD_COL.yellow} />
    <GLine y={A_Y} num="53" chunks={[{s: 'ΕΑΝ ΜΗ', x: 190, w: 252}, EAT_W]} />
    <GLine y={A2_Y} chunks={[{s: 'ΤΗΝ ΣΑΡΚΑ', x: 190, w: 410}]} />
    <path d={`M 640 ${A2_Y - 16} L 930 ${A2_Y - 16}`} stroke={G_INK} strokeWidth={8} strokeLinecap="round" strokeDasharray="60 18 96 20 40 18" opacity={0.5} />
    <GLine y={B_Y} num="54" chunks={[{s: 'Ο', x: 190, w: 40}, CHEW_W, {s: 'ΜΟΥ', x: 604, w: 150}]} />
    <GLine y={B2_Y} chunks={[{s: 'ΤΗΝ', x: 190, w: 152}]} />
    <defs><clipPath id="euchBWr"><rect x={SARKA.x - 8} y={B2_Y - 80} width={(SARKA.w + 20) * written} height={116} /></clipPath></defs>
    <GLine y={B2_Y} chunks={[SARKA]} clip="euchBWr" />
  </Papyrus>
);

/* ------------------------------------------------------------------ S10: he writes */
const S10: React.FC<{t: number}> = ({t}) => {
  const u = cl((t - S.S10) / (S.S11 - S.S10));
  // five letters, one after another: the nib rests a moment between them, as a hand does
  const w0 = S.S10 + 0.2, per = (S.S11 - 0.35 - w0) / 5, n = cl((t - w0) / per, 0, 5), k = Math.min(4, Math.floor(n)), f = ease(cl((n - k) / 0.72));
  const done = cl((k + f) / 5), nx = SARKA.x + SARKA.w * done, live = n < 5 && n > 0 && (n - k) < 0.72;
  const nib: Pt = [nx + 6, B2_Y - 20 + (live ? 16 * Math.sin((n - k) * 17) : 0)];
  // the frame goes along the line with the pen, steadily (already under way at the cut): the whole hand stays in the picture
  // (the frame stays wide enough that every line of the page starts inside the picture: no letter is cut by the left edge of a phone)
  const fx = mix(SARKA.x - 10, 505, u), fy = mix(700, 760, 1 - Math.pow(1 - u, 1.6)), z = 1.12;
  return (
    <AbsoluteFill style={{background: '#3A2616'}}>
      <Wrap t={t} seed="euchB10" grade="neutral" particles={null} light={{color: '#FFC98A', angle: 140, strength: 0.5}}>
        <Over>
          <g transform={`translate(500 860) scale(${z}) translate(${-fx} ${-fy})`}>
            <Table t={t} />
            <PageTop written={done} />
            <LampLight />
            <PenHand nib={nib} t={t} />
            <LampShade />
          </g>
        </Over>
      </Wrap>
      <Label text="THE GOSPEL OF JOHN" at={S.S10 + 0.1} until={S.S11} x={540} y={300} size={62} anchor="middle" t={t} />
      <Label text="WRITTEN IN GREEK" at={at('Greek', 31) - 0.5} until={S.S11} x={540} y={376} size={50} anchor="middle" color={WORD_COL.yellow} t={t} />
    </AbsoluteFill>
  );
};

const REST: Pt = [760, 1372];

/* ------------------------------------------------------------------ S11: EAT, then CHEW */
const S11: React.FC<{t: number}> = ({t}) => {
  const z = 1;   // LOCKED: the proof shot. Only the marks, the words, the lamp and a breath in the hand move.
  const mA = outExpo((t - (at('plain', 33) - 0.1)) * FPS / 7), mB = outExpo((t - (T_ROUGH - 0.1)) * FPS / 7);
  return (
    <AbsoluteFill style={{background: '#3A2616'}}>
      <Wrap t={t} seed="euchB11" grade="neutral" particles={null} light={{color: '#FFC98A', angle: 140, strength: 0.5}}>
        <Over>
          <g transform={`translate(540 760) scale(${z}) translate(-540 -760)`}>
            <Table t={t} />
            <PageTop markA={mA} markB={mB} />
            <LampLight />
            <PenHand nib={[REST[0] + 1.5 * Math.sin(t * 1.1), REST[1] + 2.5 * Math.sin(t * 0.8)]} t={t} />
            <LampShade />
          </g>
        </Over>
      </Wrap>
      {/* the plain word, big; then it steps back to a small note beside its own Greek word and the rough word takes its place */}
      <KeyWord text="EAT" at={T_EAT} until={T_TURN} x={500} y={1030} size={220} color={WORD_COL.white} motion="grow" t={t} />
      <Label text="THE ORDINARY WORD" at={T_EAT + 0.15} until={T_TURN} x={500} y={1170} size={50} anchor="middle" t={t} />
      <Label text="= EAT" ats={[T_TURN, T_ROUGH, T_CHEW]} i={0} at={T_TURN} until={S.S12} x={800} y={478} size={56} anchor="start" t={t} />
      <Label text="THE ROUGH WORD" at={T_ROUGH} until={S.S12} x={500} y={1176} size={54} anchor="middle" t={t} />
      <KeyWord text="CHEW" at={T_CHEW} until={S.S12} x={500} y={1034} size={230} color={WORD_COL.yellow} motion="slam" t={t} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ S12: four times */
const ROWS: {num: string; y: number; next: Chunk}[] = [
  {num: '54', y: 480, next: {s: 'ΜΟΥ', x: 604, w: 150}},
  {num: '56', y: 626, next: {s: 'ΜΟΥ', x: 604, w: 150}},
  {num: '57', y: 772, next: {s: 'ΜΕ', x: 604, w: 92}},
  {num: '58', y: 918, next: {s: 'ΤΟΥΤΟΝ', x: 604, w: 292}},
];
const S12: React.FC<{t: number}> = ({t}) => {
  const z = 1;   // LOCKED: counted things need a still frame
  // one after another down the column; the fourth lands on the word "four"
  const t0 = S.S12 + 0.12, step = (T_FOUR - t0) / 3, hit = (i: number) => t0 + i * step;
  return (
    <AbsoluteFill style={{background: '#3A2616'}}>
      <Wrap t={t} seed="euchB12" grade="neutral" particles={null} light={{color: '#FFC98A', angle: 140, strength: 0.5}}>
        <Over>
          <g transform={`translate(540 760) scale(${z}) translate(-540 -760)`}>
            <Table t={t} />
            <Papyrus>
              {ROWS.map((r, i) => (
                <g key={r.num}>
                  <Mark x={CHEW_W.x} y={r.y} w={CHEW_W.w} k={outExpo((t - hit(i)) * FPS / 6)} col={WORD_COL.yellow} />
                  <GLine y={r.y} num={r.num} chunks={[{s: 'Ο', x: 190, w: 40}, CHEW_W, r.next]} />
                  <path d={`M ${r.next.x + r.next.w + 34} ${r.y - 16} L 950 ${r.y - 16}`} stroke={G_INK} strokeWidth={8} strokeLinecap="round" strokeDasharray="50 18 80 20" opacity={0.5} />
                </g>
              ))}
            </Papyrus>
            <LampLight />
            <PenHand nib={[REST[0] + 1.5 * Math.sin(t * 1.1), REST[1] + 30 + 2.5 * Math.sin(t * 0.8)]} t={t} />
            <LampShade />
          </g>
        </Over>
      </Wrap>
      <Label text="JOHN 6" at={S.S12} until={S.S13} x={540} y={330} size={60} anchor="middle" t={t} />
      <KeyWord text="CHEW ×4" at={T_FOUR} until={S.S13} x={480} y={1110} size={180} color={WORD_COL.yellow} motion="slam" t={t} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ S19: the map
   Not to scale and no coastline: three towns in their true directions from each other (Rome far to the west, Antioch
   north of Jerusalem), the sea between. The loaf travels the way the story does. */
const JER: Pt = [806, 1000], ANT: Pt = [836, 640], ROM: Pt = [226, 596];
const qPt = (a: Pt, c: Pt, b: Pt, k: number): Pt => [(1 - k) * (1 - k) * a[0] + 2 * (1 - k) * k * c[0] + k * k * b[0], (1 - k) * (1 - k) * a[1] + 2 * (1 - k) * k * c[1] + k * k * b[1]];
const Town: React.FC<{p: Pt; k: number}> = ({p, k}) => (
  <g transform={`translate(${p[0]} ${p[1]})`} opacity={0.4 + 0.6 * k}>
    {/* a few roofs behind the mark, so a town reads as a town */}
    <path d="M -46 -8 L -46 -34 L -30 -46 L -14 -34 L -14 -8 Z M -10 -8 L -10 -44 L 8 -58 L 26 -44 L 26 -8 Z M 30 -8 L 30 -30 L 44 -40 L 58 -30 L 58 -8 Z" fill="#D9C08A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle r={22 + 6 * k} fill={k > 0.5 ? WORD_COL.red : '#B9A174'} stroke={INK} strokeWidth={6} />
    <circle r={8} fill="#F4EAD3" />
  </g>
);
const LoafSign: React.FC<{p: Pt; t: number; dy?: number}> = ({p, t, dy = -98}) => (
  <g transform={`translate(${p[0]} ${p[1] + dy + 2 * Math.sin(t * 6)})`}>
    <ellipse cx={0} cy={0} rx={52} ry={32} fill="#C79A56" stroke={INK} strokeWidth={7} />
    <path d="M -36 -7 Q 0 -29 36 -7" fill="none" stroke="#E6C68C" strokeWidth={8} strokeLinecap="round" />
    <path d="M -26 12 Q 0 22 26 12" fill="none" stroke="#9A7238" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
  </g>
);
const Hills: React.FC<{x: number; y: number; n: number; seed: number}> = ({x, y, n, seed}) => (
  <g fill="none" stroke="#A88F5C" strokeWidth={5} strokeLinecap="round" opacity={0.75}>
    {Array.from({length: n}, (_, i) => { const hx = x + (h1(seed + i) - 0.5) * 300, hy = y + (h1(seed + i + 50) - 0.5) * 150; return <path key={i} d={`M ${hx - 26} ${hy} q 26 -34 52 0 M ${hx - 6} ${hy - 12} l 8 10`} />; })}
  </g>
);
const S19: React.FC<{t: number}> = ({t}) => {
  const u = cl((t - S.S19) / (S.S20 - S.S19));
  const tA0 = S.S19 + 0.45, tA1 = at('first', 64.5) + 0.1, tR0 = tA1 + 0.3, tR1 = at('those', 65.5);
  // a town and its year are ONE thing to read; when the third town comes the first goes quiet (six fresh labels at once failed the few-words check)
  const MAP_ATS = [S.S19, tA1 - 0.1, tR1 - 0.1];
  const kA = ease((t - tA0) / (tA1 - tA0)), kR = ease((t - tR0) / (tR1 - tR0));
  const C1: Pt = [900, 830], C2: Pt = [540, 800];
  const loaf = kR > 0 ? qPt(ANT, C2, ROM, kR) : qPt(JER, C1, ANT, kA);
  const dA = `M ${JER[0]} ${JER[1]} Q ${C1[0]} ${C1[1]} ${ANT[0]} ${ANT[1]}`, dR = `M ${ANT[0]} ${ANT[1]} Q ${C2[0]} ${C2[1]} ${ROM[0]} ${ROM[1]}`;
  const ship = 300 + 60 * u;
  // THE CAMERA GOES WITH THE LOAF: near on Jerusalem and Antioch first; as the loaf leaves for Rome the frame travels west with
  // it and opens to the whole map, at rest when the loaf lands. One eased move, never linear.
  const kc = ease((t - (tR0 - 0.6)) / (tR1 + 0.5 - (tR0 - 0.6))),   /* a longer, slower move: at 13 px a frame the town names smeared on a phone (phone check, draft 9) */ z = mix(1.42, 1.02, kc) + 0.012 * u, fx = mix(742, 540, kc), fy = mix(872, 800, kc);
  const P = (p: Pt, dx = 0, dy = 0): Pt => [540 + z * (p[0] - fx) + dx, 760 + z * (p[1] - fy) + dy];
  // the names keep ONE place beside their town (a name that slides while the camera moves smears on a phone), and Jerusalem's sits left of the app's buttons
  const jl = P(JER, -170, 96), al = P(ANT, -40, -168), rl = P(ROM, 30, -150);
  return (
    <AbsoluteFill style={{background: '#E2CD9B'}}>
      <Wrap t={t} seed="euchB19" grade="neutral" particles={null} light={{color: '#FFE2B0', angle: 125, strength: 0.35}}>
        <Over>
          <g transform={`translate(540 760) scale(${z}) translate(${-fx} ${-fy})`}>
            <rect x={-300} y={-300} width={1680} height={2520} fill="#E2CD9B" />
            {Array.from({length: 40}, (_, i) => <path key={i} d={`M -80 ${i * 50 + h1(i) * 20} L 1160 ${i * 50 + h1(i + 9) * 20}`} stroke="#CDB67F" strokeWidth={2} opacity={0.5} />)}
            {/* the map's own drawn border */}
            <rect x={52} y={236} width={976} height={1500} fill="none" stroke="#8C7444" strokeWidth={7} opacity={0.75 * kc} />
            <rect x={68} y={252} width={944} height={1468} fill="none" stroke="#8C7444" strokeWidth={2.5} opacity={0.75 * kc} />
            {/* the sea between them: a wash, no coast drawn */}
            <path d="M 110 770 C 250 700 430 742 580 730 C 690 722 742 770 756 860 C 774 980 716 1100 736 1210 C 720 1330 560 1420 380 1420 C 240 1420 140 1340 100 1220 C 70 1080 60 880 110 770 Z" fill="#9DBFC9" opacity={0.62} />
            {Array.from({length: 16}, (_, i) => <path key={i} d={`M ${160 + h1(i + 20) * 440} ${800 + i * 38} q 26 -8 52 0 q 26 8 52 0`} fill="none" stroke="#6E9AA8" strokeWidth={4} strokeLinecap="round" opacity={0.6} />)}
            {/* a ship on it, a compass under it, hills on the land */}
            <g transform={`translate(${ship} ${1010 + 3 * Math.sin(t * 2)})`}>
              <path d="M -60 0 Q -40 34 0 34 Q 44 34 66 -6 Z" fill="#8A5A34" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
              <path d="M 0 0 L 0 -88" stroke={INK} strokeWidth={6} strokeLinecap="round" />
              <path d="M -40 -80 Q 4 -64 -34 -20 L 40 -20 Q 60 -56 40 -80 Z" fill="#F0E6CC" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
            </g>
            <g transform="translate(250 1560)" opacity={0.8}>
              <circle r={84} fill="none" stroke="#8C7444" strokeWidth={5} />
              <path d="M 0 -108 L 20 0 L 0 108 L -20 0 Z" fill="#B99A5E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <path d="M -108 0 L 0 -20 L 108 0 L 0 20 Z" fill="#D9C08A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
              <text x={0} y={-122} textAnchor="middle" fontFamily="Georgia, serif" fontWeight={700} fontSize={44} fill="#5E4A26">N</text>
            </g>
            <Hills x={860} y={1320} n={7} seed={3} /><Hills x={520} y={500} n={6} seed={21} /><Hills x={900} y={840} n={3} seed={44} /><Hills x={700} y={1560} n={6} seed={61} />
            {/* the road the story takes */}
            <path d={dA} pathLength={1} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeDasharray="0.045 0.04" opacity={0.25} />
            <path d={dR} pathLength={1} fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeDasharray="0.03 0.026" opacity={0.25} />
            {kA > 0 && <path d={dA} pathLength={1} fill="none" stroke={WORD_COL.red} strokeWidth={11} strokeLinecap="round" strokeDasharray={`${kA} 2`} />}
            {kR > 0 && <path d={dR} pathLength={1} fill="none" stroke={WORD_COL.red} strokeWidth={11} strokeLinecap="round" strokeDasharray={`${kR} 2`} />}
            <Town p={JER} k={1} /><Town p={ANT} k={cl(kA * 3 - 2)} /><Town p={ROM} k={cl(kR * 3 - 2)} />
            {/* (the final: four blind reviewers saw the loaf come to rest BEHIND the town names, a brown patch under the letters. It now comes down onto the road as it leaves Jerusalem and rests on each town's mark, under the name) */}
            <LoafSign p={loaf} t={t} dy={mix(-98, 30, ease(cl(kA / 0.55)))} />
          </g>
        </Over>
      </Wrap>
      <Label text="JERUSALEM" g="jer" ats={MAP_ATS} i={0} at={S.S19} until={S.S20} x={jl[0]} y={jl[1]} size={62} anchor="middle" t={t} />
      <Label text="AD 30" g="jer" ats={MAP_ATS} i={0} at={S.S19 + 0.1} until={S.S20} x={jl[0]} y={jl[1] + 68} size={54} anchor="middle" color={WORD_COL.yellow} t={t} />
      <Label text="ANTIOCH" g="ant" ats={MAP_ATS} i={1} at={tA1 - 0.1} until={S.S20} x={al[0]} y={al[1]} size={62} anchor="middle" t={t} />
      <Label text="AD 110" g="ant" ats={MAP_ATS} i={1} at={tA1} until={S.S20} x={al[0]} y={al[1] + 68} size={54} anchor="middle" color={WORD_COL.yellow} t={t} />
      <Label text="ROME" g="rom" ats={MAP_ATS} i={2} at={tR1 - 0.1} until={S.S20} x={rl[0]} y={rl[1] + 68} size={62} anchor="middle" t={t} />
      <Label text="AD 155" g="rom" ats={MAP_ATS} i={2} at={tR1} until={S.S20} x={rl[0]} y={rl[1]} size={54} anchor="middle" color={WORD_COL.yellow} t={t} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the group's frames */
const SHOTS: [number, number, React.FC<{t: number}>][] = [
  [S.S03, S.S04, EuchHillB], [S.S10, S.S11, S10], [S.S11, S.S12, S11], [S.S12, S.S13, S12], [S.S19, S.S20, S19],
];
export const EuchShotsB: React.FC<{frame: number}> = ({frame}) => {
  const hit = SHOTS.find(([a, b]) => frame >= fr(a) && frame < fr(b));
  if (!hit) return null;
  const Shot = hit[2];
  return <AbsoluteFill style={{backgroundColor: '#000'}}><Shot t={frame / FPS} /></AbsoluteFill>;
};
