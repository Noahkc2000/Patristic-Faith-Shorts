/* "faith", version 2: THE NEW SHOTS that are not at the door.
     B05a, B05b  the reader's table: her hand lays down Luther's real portrait, then a real page of his German Bible
     B08b        the same table: a photograph of a real Greek copy of Paul's letter (Papyrus 40). It lies on HER table, today:
                 Luther never had it, and no picture says which words are on it or that it is the oldest (docs/faith2/claims.md)
     B08d, B22a  Luther's own face (the close shot of the first cut, with his own four words on his lips)
     B14         two cards: the wrong order struck out, the right one lit
     B20a        the ribbon of years: the warning is carried back, long before Luther
     B21         the preacher, held, with the plain words beside him
   THE REAL IMAGES are cropped and lit, never altered (docs/faith/images.md, docs/faith2/images.md). */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {FONT} from '../theme';
import {TextScan} from '../engine/words/WordsKit';
import {makePhonemeMouth, type PhoneTrack} from '../engine/face/PhonemeMouth';
import {LampPool, Plane, REAL, RealSheet, TableTop, planePoint, useFaithFonts, type PlaneCam, type Pt, type RealSrc} from '../faith/FaithPaper';
import {RestHand} from '../faith/FaithHand';
import {Shot12b} from '../faith/FaithShotsB';
import {Shot24} from '../faith/FaithShotsD';
import {FPS, OC, S, at, endOf, endOfShot, oldT, type ShotId} from './faith2Times';
import {Big, Card, Tag, popK} from './Faith2Words';
import phones2 from '../data/faith2_phones.json';
import {DOOR_SHOTS} from './Faith2Door';

const c01 = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => { const x = c01(v); return x * x * (3 - 2 * x); };
const sm = (a: number, b: number, t: number) => ease((t - a) / (b - a));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const INK = '#141110', RED = '#B3261A';
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>{children}</svg>;
export type NewShot = React.FC<{t: number; open?: 1 | 2 | 3}>;

/* ============================================================================================================ the reader's table */
const CRANACH: RealSrc = {...REAL.cranach, crop: [104, 40, 2052, 2170]};
const PAGE22: RealSrc = REAL.page1522Top;
/** Papyrus 40 (P. Heid. Inv. G 645), the piece whose letters are clearest, with the black of the museum's photograph round it */
const PAPYRUS: RealSrc = {file: 'faith2/real/papyrus40_rom3_26.jpg', size: [2664, 2143], crop: [560, 900, 1780, 1800]};
/** a photograph on the table: the scan with a thin pale border, as a print lies there */
const Print: React.FC<{src: RealSrc; w: number; x: number; y: number; rot: number; lift: number; id: string; border?: number}> = ({src, w, x, y, rot, lift, id, border = 0}) => {
  const h = (w * (src.crop[3] - src.crop[1])) / (src.crop[2] - src.crop[0]);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: 0, height: 0, transform: `rotate(${rot}deg)`}}>
      {border > 0 && <div style={{position: 'absolute', left: -border, top: -border, width: w + 2 * border, height: h + 2 * border, background: '#EFE6D0', boxShadow: `0 0 0 4px ${INK}, ${10 + 30 * lift}px ${16 + 46 * lift}px ${18 + 30 * lift}px rgba(8,5,3,0.6)`}} />}
      <RealSheet src={src} w={w} lift={lift} id={id} />
    </div>
  );
};
/** her right hand brings a sheet in from the lower right and goes back the way it came: 0 = out of the picture, 1 = the fingers lie on the sheet's edge */
/** `ride`: the right edge of the sheet now, in picture px. The thumb then rides on the sheet as it slides in, lets go at `on` and the sheet glides the last hand's width alone:
    only the thumb is ever in frame (at the portrait's camera the whole hand would stand in the picture with three of its fingers cut off by the frame) */
const LayHand: React.FC<{t: number; on: Pt; inAt: number; down: number; away: number; uid: string; ride?: number}> = ({t, on, inAt, down, away, uid, ride}) => {
  const come = sm(inAt, down, t), go = sm(away, away + 0.55, t), k = come * (1 - go);
  if (k <= 0.01) return null;
  const off = 1 - k, tip: Pt = ride !== undefined ? [Math.max(on[0], ride - 26) + 380 * go, on[1] + 300 * go] : [on[0] + 520 * off * off + 380 * go, on[1] + 420 * off * off + 300 * go];
  return <Svg><RestHand tip={tip} ang={-143 + 5 * go} L={880} t={t} press={come * (1 - go)} bend={-12} lift={0.5 * (1 - come) + 0.35 * go} uid={uid} joined /></Svg>;
};
const TABLE: PlaneCam = {look: [0, 0], to: [540, 760], s: 0.5, rx: 12, rz: -1.2, d: 3000};

/** B05a, then B05b: the portrait; then, a step nearer, the page of his German Bible that she lays beside it. One table, one lamp */
const TableLuther: NewShot = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const second = t >= S.B05b - 1e-4, T0 = S.B05a, T1 = S.B05b;
  // the portrait slides in under her fingers and lies still before the voice names him
  const slide = 1 - Math.pow(1 - c01((t - T0 + 0.25) / 0.7), 3), PW = 1000, px = lerp(900, -PW / 2, slide), py = -800, prot = lerp(7, -1.6, slide);
  // the page comes in the same way on "was translating"
  const s2 = 1 - Math.pow(1 - c01((t - T1 + 0.2) / 0.7), 3), GW = 1500, GH = GW * 0.679, gx = lerp(900, -GW / 2, s2), grot = lerp(-6, 1.2, s2);
  const u = sm(T0, endOfShot('B05b'), t), camA: PlaneCam = {...TABLE, to: [540, 800 - 10 * u], s: 0.5 + 0.012 * u}, camB: PlaneCam = {...TABLE, look: [0, GH / 2], to: [484, 828], s: 0.56 + 0.012 * u, rx: 10}, cam = second ? camB : camA;
  const pc = planePoint(cam, [px + PW / 2, py]), pb = planePoint(cam, [px + PW / 2, py + PW * 1.094]), gb = planePoint(cam, [gx + GW / 2, GH]);
  const name = at('Martin', 22.5) - 0.12, yr = at('1522', 20.5) - 0.05;
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" seed={5} />
        {!second && <Print src={CRANACH} w={PW} x={px} y={py} rot={prot} lift={0.35 * (1 - slide)} id="n5p" border={26} />}
        {second && <Print src={PAGE22} w={GW} x={gx} y={0} rot={grot} lift={0.35 * (1 - s2)} id="n5g" />}
      </Plane>
      <LampPool id="n5l" at={[540, second ? 860 : 760]} r={[1060, 1180]} dark={0.58} soft={0.5} warm={0.08} t={t} />
      {!second && <LayHand t={t} on={[892, pb[1] - 90]} ride={pc[0] + 250} inAt={T0 - 0.3} down={T0 - 0.1} away={T0 + 0.22} uid="n5h" />}
      {/* the print's narrow side notes run out into shade at the right: nothing half under the phone's buttons */}
      {second && <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(20,12,8,0) 0px, rgba(20,12,8,0) 600px, rgba(20,12,8,0.34) 850px, rgba(20,12,8,0.6) 1080px)'}} />}
      {second && <LayHand t={t} on={[gb[0] + 330, gb[1] - 80]} inAt={T1 - 0.3} down={T1 + 0.45} away={T1 + 0.8} uid="n5i" />}
      {!second && <>
        <Big lines={['1522']} y={262} size={112} t={t} at={yr} color="#FFD93B" g="year" />
        <Big lines={['MARTIN', 'LUTHER']} y={pb[1] + 26} x={340} w={400} size={70} t={t} at={name} g="name" />
      </>}
      {second && <Big lines={['HIS BIBLE', 'IN GERMAN']} y={270} size={84} t={t} at={at('Bible', 24.3) - 0.1} hot={['GERMAN']} g="page" />}
      <TextScan />
    </AbsoluteFill>
  );
};

/** B08b: a photograph of the Greek copy is laid on the same table. Held: this is the hardest line of the video */
const TablePapyrus: NewShot = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const T0 = S.B08b, slide = 1 - Math.pow(1 - c01((t - T0 + 0.3) / 0.55), 3), W = 1560, x = lerp(1000, -W / 2, slide), y = -520, rot = lerp(6, -1.2, slide);
  const cam: PlaneCam = {...TABLE, to: [540, 800], s: 0.52}, bot = planePoint(cam, [x + W / 2, y + W * 0.738]);
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" seed={5} /><Print src={PAPYRUS} w={W} x={x} y={y} rot={rot} lift={0.3 * (1 - slide)} id="n8p" border={30} /></Plane>
      <LampPool id="n8l" at={[540, 820]} r={[1080, 1200]} dark={0.56} soft={0.5} warm={0.08} t={t} />
      <LayHand t={t} on={[bot[0] + 330, bot[1] - 60]} inAt={T0 - 0.35} down={T0 + 0.25} away={T0 + 0.5} uid="n8h" />
      <Big lines={['PAUL WROTE', 'IN GREEK']} y={262} size={104} t={t} at={T0 + 0.1} hot={['GREEK']} g="greek" />
      <Tag lines={["A COPY OF PAUL'S LETTER,", 'FROM THE 200s']} y={bot[1] + 34} size={46} t={t} at={T0 + 0.3} g="src" />
      <TextScan />
    </AbsoluteFill>
  );
};

/* ============================================================================================================ Luther's face */
/* the shot is drawn at the first cut's clock (OC[12] + 2 + the time since this shot began), so his words are laid at THAT clock: before 2026-12-29 they lay at the new video's clock and his lips stayed shut on his own words */
const SAYS_GREEK = makePhonemeMouth(phones2 as unknown as PhoneTrack, {from: at('not', 43.4) - 0.02, to: endOf('Greek', 44) + 0.04, at: at('not', 43.4) - 0.02 + (OC[12] + 2 - S.B08d)});
/** B08d: he looks up and says it himself. The card brings his four words, then his reason takes its place */
const LutherAdmits: NewShot = ({t}) => {
  const up = sm(S.B08d + 0.05, at('admitted', 42.3) + 0.3, t), push = sm(S.B08d, endOfShot('B08d'), t), a = at('not', 43.4) - 0.1, b = at('but', 44.6) - 0.06;
  return (
    <AbsoluteFill>
      <Shot12b t={OC[12] + 2 + (t - S.B08d)} v2={{up, says: SAYS_GREEK, push}} />
      <Tag lines={['LUTHER, IN A LATER LETTER:']} y={280} size={46} t={t} at={S.B08d + 0.12} g="who" />
      <Card lines={['\u201C\u2026not in the Greek\u2026\u201D']} y={346} size={72} hot={['not', 'in', 'the', 'Greek\u2026\u201D', 'Greek']} t={t} at={a} until={b} g="admit" />
      <Card head="HIS REASON:" lines={['IT MADE THE MEANING CLEAR:', 'NOBODY EARNS IT']} y={346} size={50} hot={['NOBODY', 'EARNS']} t={t} at={b} g="reason" />
    </AbsoluteFill>
  );
};
/** B22a: "And Luther?" The same face, the same calm look, lips closed */
const LutherAgain: NewShot = ({t}) => <AbsoluteFill><Shot12b t={OC[12] + 2 + (t - S.B22a)} v2={{up: 0.55 + 0.45 * sm(S.B22a, S.B22a + 0.5, t), push: 0.5}} /></AbsoluteFill>;

/* ============================================================================================================ B14: two cards */
const TwoCards: NewShot = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const T0 = S.B14, no = Math.min(at("don't", 60) - 0.05, T0 + 0.3), strike = sm(no, no + 0.3, t), dim = sm(no + 0.15, no + 0.6, t), yes = at('God gives', 61.5) - 0.08, k2 = popK(t, yes), lit = sm(yes, yes + 0.5, t);
  const cam: PlaneCam = {...TABLE, s: 0.5 + 0.012 * sm(T0, endOfShot('B14'), t)}, card = (y: number, lines: string[], hot: string[], o: number, glow: number, sc: number) => (
    <div style={{position: 'absolute', left: 150, top: y, width: 740, boxSizing: 'border-box', padding: '26px 20px 30px', background: '#FBF5E4', borderRadius: 16, textAlign: 'center', opacity: o, transform: `scale(${sc.toFixed(4)})`,
      boxShadow: `0 0 0 6px ${INK}, 0 18px 38px rgba(0,0,0,0.55)${glow > 0.01 ? `, 0 0 ${(70 * glow).toFixed(0)}px ${(18 * glow).toFixed(0)}px rgba(255,214,110,${(0.75 * glow).toFixed(3)})` : ''}`}}>
      {lines.map((l, i) => <div key={i} data-txt="verse" data-g={`c${y}`} data-cap="0.7" style={{fontFamily: FONT.caption, fontWeight: 900, fontSize: 64, lineHeight: 1.1, color: INK, whiteSpace: 'nowrap'}}>{l.split(' ').map((w, j) => <span key={j} style={{color: hot.includes(w) ? RED : INK}}>{j ? ' ' : ''}{w}</span>)}</div>)}
    </div>);
  return (
    <AbsoluteFill style={{background: '#1A100A'}}>
      <Plane cam={cam}><TableTop tone="reader" seed={3} /></Plane>
      <LampPool id="n14l" at={[540, 900]} r={[1080, 1200]} dark={0.6} soft={0.5} warm={0.08} t={t} />
      <TextScan />
      {t >= T0 + 0.05 && card(330, ['GOOD WORKS', 'EARN THE GIFT'], [], 1 - 0.5 * dim, 0, 0.93 + 0.07 * popK(t, T0 + 0.05))}
      {/* the pencil line through the first card: from its left edge to its right, a little uphill, as a hand draws it */}
      <Svg><path d={`M 168 ${456 + 14} L ${168 + 704 * strike} ${456 + 14 - 30 * strike}`} stroke={RED} strokeWidth={18} strokeLinecap="round" fill="none" opacity={strike > 0.01 ? 0.95 : 0} /></Svg>
      {t >= yes && card(700, ['GOD GIVES IT', "SO WE'LL DO GOOD"], ['GOOD'], 1, lit, 0.93 + 0.07 * k2)}
    </AbsoluteFill>
  );
};

/* ============================================================================================================ B20a: the ribbon of years */
const Ribbon: NewShot = ({t}) => {
  const ok = useFaithFonts(); if (!ok) return null;
  const T0 = S.B20a, go = ease((t - T0 - 0.12) / 0.95), Y = 1100, X1 = 880, X0 = 260, x = lerp(X1, X0, go), n = 11;
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 46%, #3A2616 0%, #1F140B 62%, #120B06 100%)'}}>
      <TextScan />
      <Svg>
        {/* the ribbon: eleven hundred years, one notch a hundred; each notch lights as the warning passes it */}
        <path d={`M ${X0 - 70} ${Y} L ${X1 + 70} ${Y}`} stroke="#B9965A" strokeWidth={16} strokeLinecap="round" />
        {Array.from({length: n + 1}, (_, i) => { const nx = lerp(X1, X0, i / n), on = x <= nx + 4 ? 1 : 0; return <path key={i} d={`M ${nx} ${Y - 34} L ${nx} ${Y + 34}`} stroke={on ? '#FFD93B' : '#7A6038'} strokeWidth={i === 0 || i === n ? 12 : 8} strokeLinecap="round" />; })}
      </Svg>
      {/* Luther's real portrait, small, at his end of the ribbon */}
      <div style={{position: 'absolute', left: X1 - 105, top: Y - 330, width: 210, height: 230, overflow: 'hidden', boxShadow: `0 0 0 7px #EFE6D0, 0 0 0 12px ${INK}, 0 14px 26px rgba(0,0,0,0.6)`}}>
        <div style={{position: 'absolute', left: -14, top: -20, transform: 'scale(0.125)', transformOrigin: '0 0'}}><RealSheet src={CRANACH} w={1948} id="n20p" /></div>
      </div>
      {/* the other end: an empty frame of the same make, with a question in it. Who said it then? The next shot answers */}
      <div style={{position: 'absolute', left: X0 - 105, top: Y - 330, width: 210, height: 230, background: 'radial-gradient(ellipse at 50% 40%, #4A3320 0%, #24170D 100%)', boxShadow: `0 0 0 7px #EFE6D0, 0 0 0 12px ${INK}, 0 14px 26px rgba(0,0,0,0.6)`, opacity: c01((t - T0 - 0.6) * 5), display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT.caption, fontWeight: 900, fontSize: 150, color: '#FFD93B'}}>?</div>
      <Tag lines={['ABOUT 390']} y={Y - 474} x={90} w={450} size={56} t={t} at={T0 + 0.75} g="old" />
      {/* the warning travels back along the ribbon */}
      <div style={{position: 'absolute', left: lerp(370, 90, go), top: 300, width: 620}}><Big lines={['FAITH ALONE:', 'NOT ENOUGH']} y={0} x={0} w={620} size={82} t={t} at={T0} hot={['NOT', 'ENOUGH']} g="warn" /></div>
    </AbsoluteFill>
  );
};

/* ============================================================================================================ B21: the plain words */
/** the close shot of the preacher, after his own words: he is still, lips closed, the hand open to the people */
/* one take with the shot before it: the first cut's clock runs on from where B20c left it, at its real speed (he breathes and sways as before; at 0.12 of the speed he stood frozen) */
const T21 = oldT('B20c', S.B21 - 1 / FPS) + 1 / FPS;
const PlainWords: NewShot = ({t}) => <Shot24 t={T21 + (t - S.B21)} />;

export const NEW_SHOTS: Partial<Record<ShotId, NewShot>> = {B05a: TableLuther, B05b: TableLuther, B08b: TablePapyrus, B08d: LutherAdmits, B22a: LutherAgain, B14: TwoCards, B20a: Ribbon, B21: PlainWords, ...DOOR_SHOTS};
