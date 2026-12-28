/* THE CAST of "faith" (docs/faith/cards.md, CASTING CARDS): five people, five faces, one component each. They take every LampRig prop except
   `look` (x, y, scale, t, seed, turn, back, flip, acting, hands, layer ...) and stand inside <LampstandStyle people="2027">.
     <Reader/>       today, about 30; dark hair in one low braid over her shoulder; the dark green knitted jumper whose cuff is in every table shot
     <Luther/>       38, the Wartburg winter: broad face, dark curls, a full dark beard to the collar; a knight's plain dark doublet with buttons
                     and a pale shirt edge, dark hose. Never a monk's robe. He sits at his table: do not show his feet (the rig's shoe is of today)
     <HungryMan/>    about 45, thin, grey in the short beard, worn brown cloak, undyed tunic. `wet`: rain-dark cloth and hair (0..1)
     <Householder/>  about 50, sturdy, trimmed beard, dry blue-grey tunic, bare feet
     <Chrysostom/>   about 40, a PRIEST at Antioch: high bald forehead, short sparse beard, hollow cheeks. No halo, nothing round behind his head; `holy`
   Seen from behind (`back`) everyone has hair down to the nape, for the men drawn here over the rig's own (whose short hair ends above it and leaves a blank face). So that this hair sits on the
   head exactly, a back view and Chrysostom only breathe and blink (`alive` 'breath'); do not give them `acting`, `spine` or a moving `headOffset`. */
import React from 'react';
import {useVideoConfig} from 'remotion';
import type {Look} from '../characters/Person';
import {CharacterStyleContext} from '../characters/Person';
import {LampRig, lampLook, type LampRigProps} from '../engine/Lampstand';
import {INK, h1, lerp, mixHex} from './FaithPaper';
import {READER_KNIT, READER_SHADE, READER_SKIN} from './FaithHand';

export const READER: Look = lampLook({skin: READER_SKIN, skinShade: READER_SHADE, robe: READER_KNIT, robeShade: '#233D30', sleeves: 'normal', sleeveColor: READER_KNIT, hair: '#2B1C15', hairStyle: 'braid', hairLen: 0.72, beard: 'none', modern: {pants: '#3C4C66', shoes: '#4A4A52'},
  face: {eyeGap: 45, eyeScale: 0.92, nose: 'long', brow: 0.95, jaw: 0.5, long: 1.05, smile: 0.4, blush: 0.12, lines: false}} as Look);
export const LUTHER: Look = lampLook({skin: '#E2B38C', skinShade: '#C08F68', robe: '#33302F', robeShade: '#232120', sleeves: 'normal', sleeveColor: '#33302F', hair: '#2C1E16', hairStyle: 'short', hairLine: 'high', beard: 'full', beardColor: '#2F2018', modern: {pants: '#2A2624', shoes: '#241C16'},
  face: {eyeGap: 47, eyeScale: 0.9, eyeShape: 'deep', nose: 'long', stache: 'full', brow: 1.25, jaw: 0.1, long: 0.95, smile: 0.2, blush: 0, lines: false, clean: true}} as Look);
export const HUNGRY: Look = lampLook({skin: '#B98256', skinShade: '#94643E', robe: '#CDBF9E', robeShade: '#AD9E7C', sleeves: 'normal', sleeveColor: '#CDBF9E', himation: '#6E4E33', hair: '#4A3C31', hairStyle: 'bob', beard: 'short', beardCut: 'wisp', beardColor: '#7D746A', feet: '#6B4A2C',
  face: {eyeGap: 45, eyeShape: 'round', nose: 'hook', stache: 'thin', brow: 0.95, jaw: 0.85, long: 1.1, smile: 0.25, blush: 0, lines: false, hollow: true, hollowSoft: true, clean: true}} as Look);
export const HOUSEHOLDER: Look = lampLook({skin: '#C48E60', skinShade: '#9E6E45', robe: '#5E7488', robeShade: '#47596B', sleeves: 'normal', sleeveColor: '#5E7488', belt: '#4A3524', hair: '#574A40', hairStyle: 'short', hairLine: 'receding', beard: 'short', beardCut: 'round', beardColor: '#6A5C50', feet: '#C48E60', barefoot: true,
  face: {eyeGap: 49, eyeShape: 'almond', nose: 'button', stache: 'full', brow: 1.1, jaw: 0.05, long: 0.93, smile: 0.6, blush: 0.12, lines: false, clean: true}} as Look);
/** the bald crown is the rig's; the hair at the sides and the nape is drawn here (the rig's own bald style puts a small ring on the crown) */
export const CHRYSOSTOM_PRIEST: Look = lampLook({skin: '#D9AC82', skinShade: '#B68A62', robe: '#E9E1CE', robeShade: '#CBC0A6', sleeves: 'normal', sleeveColor: '#E9E1CE', himation: '#5A4A40', hair: '#4A3A2E', hairStyle: 'none', beard: 'trimmed', beardColor: '#4F3E31', feet: '#5A3E28', halo: false, bishop: false,
  face: {eyeGap: 46, eyeShape: 'deep', nose: 'hook', stache: 'thin', brow: 1.05, jaw: 1, long: 1.12, smile: 0.1, blush: 0, lines: true, hollow: true, hollowSoft: true, clean: true}} as Look);
export const FAITH_BODY = {reader: {build: 0.9, heightK: 0.96}, luther: {build: 1.14, heightK: 1}, hungry: {build: 0.84, heightK: 1.02}, householder: {build: 1.14, heightK: 0.97}, chrysostom: {build: 0.86, heightK: 1}} as const;

const n1 = (v: number) => v.toFixed(1);
/** thick short hair from behind: ear to ear over the crown and down to the nape, with a dark edge of the beard at each jaw (the pattern of SinCast's AdamRear) */
const RearHair: React.FC<{hc: string; bc: string; nape: string; ink: number; curl?: number; seed?: number}> = ({hc, bc, nape, ink, curl = 1, seed = 0}) => {
  const lock = mixHex(hc, '#8A6242', 0.15), hi = mixHex(hc, '#C79A6C', 0.4), locks: string[] = [], shine: string[] = [], cx = 12, cy = -692;
  const top = Array.from({length: 61}, (_, i) => { const a = ((-101 + (i * 202) / 60) * Math.PI) / 180, k = 2.5 + (1 + 3.2 * curl) * Math.abs(Math.sin(a * (2.55 + 1.6 * curl) + 0.7 + 0.35 * Math.sin(a * 3))); return `${n1((108.5 + k) * Math.sin(a))} ${n1(-605 - (139.5 + k) * Math.cos(a))}`; }).join(' L ');
  const edge = `M ${top} C 106 -558, 97 -536, 87 -516 C 85 -500, 78 -488, 66 -480 Q 60 -486 52 -487 Q 47 -470 34 -462 Q 29 -471 20 -473 Q 13 -460 -1 -455 Q -8 -467 -17 -470 Q -26 -460 -38 -462 Q -43 -473 -50 -483 Q -58 -478 -68 -482 C -80 -490, -87 -501, -88 -516 C -97 -536, -106 -558, -108 -578 Z`;
  for (let r = 0; r < 5; r++) {
    const R0 = 14 + r * 33, m = [6, 10, 12, 11, 9][r], wide = [165, 140, 104, 72, 52][r];
    for (let q = 0; q < m; q++) {
      const k = r * 17 + q * 5 + 3 + seed * 50, a = ((((q + 0.5 + 0.5 * (r % 2 ? 0.5 : -0.5)) / m) * 2 - 1) * wide + (h1(k) - 0.5) * 9) * (Math.PI / 180), R = R0 + (h1(k + 1) - 0.5) * 12, L = 46 + 16 * h1(k + 2), b = a - 0.42 * curl + 0.22 * h1(k + 4);
      const x0 = cx + Math.sin(a) * R, y0 = cy + Math.cos(a) * R, x1 = x0 + Math.sin(b) * L, y1 = y0 + Math.cos(b) * L, w = 7.5 + 4 * h1(k + 3), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = Math.cos(b), ny = -Math.sin(b);
      if (Math.hypot(x1 / 104, (y1 + 605) / 131) > 1 || Math.hypot(x0 / 104, (y0 + 605) / 131) > 1) continue;
      locks.push(`M ${n1(x0)} ${n1(y0)} Q ${n1(mx + nx * w * 1.5)} ${n1(my + ny * w * 1.5)} ${n1(x1)} ${n1(y1)} Q ${n1(mx - nx * w * 0.5)} ${n1(my - ny * w * 0.5)} ${n1(x0)} ${n1(y0)} Z`);
      if (h1(k + 6) > 0.5) shine.push(`M ${n1(x0 + nx * 3)} ${n1(y0 + ny * 3 + 4)} Q ${n1(mx + nx * w * 0.95)} ${n1(my + ny * w * 0.95)} ${n1(lerp(mx, x1, 0.55) + nx * 2)} ${n1(lerp(my, y1, 0.55) + ny * 2)}`);
    }
  }
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M -52 -502 L 52 -502 L 50 -468 Q 0 -454 -50 -468 Z" fill={nape} />
      {[-1, 1].map((g) => <path key={g} d={`M ${g * 104} -574 C ${g * 115} -566, ${g * 109} -548, ${g * 92} -530 C ${g * 88} -516, ${g * 84} -502, ${g * 72} -494 L ${g * 78} -548 Z`} fill={bc} stroke={INK} strokeWidth={ink} />)}
      <path d={edge} fill={hc} stroke={INK} strokeWidth={ink} />
      <path d={locks.join(' ')} fill={lock} /><path d={shine.join(' ')} fill="none" stroke={hi} strokeOpacity={0.42} strokeWidth={ink * 0.42} />
      <path d="M 52 -487 C 57 -500, 59 -510, 59 -522 M 20 -473 C 24 -486, 25 -498, 23 -510 M -17 -470 C -20 -484, -20 -496, -18 -508 M -50 -483 C -56 -496, -58 -506, -58 -518" fill="none" stroke={INK} strokeWidth={ink * 0.6} />
    </g>
  );
};
/** a bald crown from behind: a wreath of hair from ear to ear, its top edge high and uneven, its lower edge in short locks at the nape */
const RearFringe: React.FC<{hc: string; nape: string; ink: number}> = ({hc, nape, ink}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    <path d="M -52 -502 L 52 -502 L 50 -468 Q 0 -454 -50 -468 Z" fill={nape} />
    <path d="M -110 -640 C -96 -654, -88 -632, -74 -640 C -60 -628, -44 -634, -30 -622 C -14 -628, 6 -618, 22 -626 C 40 -620, 56 -634, 72 -632 C 86 -646, 98 -640, 110 -648 C 114 -610, 110 -570, 98 -540 C 92 -510, 82 -492, 66 -482 Q 58 -488 50 -487 Q 44 -470 32 -464 Q 26 -472 18 -473 Q 10 -460 -2 -457 Q -10 -468 -18 -470 Q -28 -461 -38 -463 Q -44 -474 -52 -484 Q -60 -479 -68 -484 C -84 -494, -92 -512, -98 -540 C -110 -570, -114 -606, -110 -640 Z" fill={hc} stroke={INK} strokeWidth={ink} />
    <path d="M -86 -622 Q -92 -580 -78 -536 M -52 -616 Q -58 -566 -46 -510 M -16 -606 Q -20 -556 -12 -498 M 22 -608 Q 26 -558 18 -500 M 56 -616 Q 62 -566 50 -510 M 88 -626 Q 94 -580 80 -536" fill="none" stroke={mixHex(hc, '#C79A6C', 0.3)} strokeWidth={ink * 0.7} opacity={0.6} />
  </g>
);
/** the same man from the front: thin hair at the temples, cut close; nothing on the crown */
const SideHair: React.FC<{hc: string; ink: number}> = ({hc, ink}) => (
  <g strokeLinejoin="round" strokeLinecap="round">
    {[-1, 1].map((g) => <g key={g} transform={`scale(${g} 1)`}><path d="M 101 -548 C 116 -560, 122 -600, 116 -634 C 113 -660, 104 -680, 88 -694 C 92 -676, 91 -664, 86 -652 C 96 -642, 97 -628, 92 -616 C 100 -600, 98 -572, 101 -548 Z" fill={hc} stroke={INK} strokeWidth={ink} /><path d="M 104 -650 Q 110 -620 106 -586" fill="none" stroke={mixHex(hc, '#C79A6C', 0.35)} strokeWidth={ink * 0.6} opacity={0.7} /></g>)}
  </g>
);
type P = Omit<LampRigProps, 'look'>;
type Over = {front?: (ink: number, t: number) => React.ReactNode; rear?: (ink: number, t: number) => React.ReactNode; chest?: (ink: number) => React.ReactNode};
const Figure: React.FC<P & {look: Look; body: {build: number; heightK: number}; over: Over; holyOne?: boolean}> = ({look, body, over, holyOne, ...p}) => {
  const fit = React.useContext(CharacterStyleContext).proportion?.fit ?? 1, {fps} = useVideoConfig();
  void fps;
  const back = !!p.back, q = {...body, ...(holyOne ? {holy: true} : {}), ...p, ...(back || over.front ? {weight: false, alive: p.alive === false ? false : 'breath'} : {})} as LampRigProps & {build?: number}, sB = (p.scale ?? 1) * (q.heightK ?? 1), t = p.t ?? 0, sd = p.seed ?? 0, ink = sB > 1.4 ? 5 : 7.5;
  const base = `translate(${p.x ?? 0} ${p.y ?? 0}) scale(${p.flip ? -sB : sB} ${sB}) rotate(${(Math.sin(t * 0.35 + sd * 1.7) * 0.7).toFixed(3)})`, tilt = Math.sin(t * 0.27 + sd * 2.3) * 1.6 + (p.turn ?? 0) * 3 + (p.tilt ?? 0);
  const head = `${base} rotate(${tilt.toFixed(3)} 0 ${n1(-430 * fit)})`;
  const chest = !back && over.chest && !p.layer;
  return (
    <g>
      {chest ? <><LampRig {...q} look={look} layer="body" /><g transform={`${base} scale(${fit})`}>{over.chest!(ink)}</g><LampRig {...q} look={look} layer="arms" shadow={false} /></> : <LampRig {...q} look={look} />}
      {back && over.rear && p.layer !== 'arms' && <g transform={head}>{over.rear(ink, t)}</g>}
      {!back && over.front && p.layer !== 'arms' && <g transform={head}>{over.front(ink, t)}</g>}
    </g>
  );
};
export const Reader: React.FC<P> = (p) => <Figure {...p} look={READER} body={FAITH_BODY.reader} over={{}} />;
export const Luther: React.FC<P> = (p) => <Figure {...p} look={LUTHER} body={FAITH_BODY.luther} over={{rear: (i) => <RearHair hc={LUTHER.hair!} bc={LUTHER.beardColor!} nape={LUTHER.skinShade!} ink={i} curl={1.4} />,
  chest: () => <g><path d="M 0 -400 L 0 -196" stroke="#1D1B1A" strokeWidth={4} />{[-330, -296, -262, -228].map((y) => <circle key={y} cx={9} cy={y} r={6.4} fill="#5B5450" stroke={INK} strokeWidth={3} />)}</g>}} />;
/** `wet` 0..1: the rain has soaked his cloak, tunic and hair (darker cloth, never a darker skin) */
export const HungryMan: React.FC<P & {wet?: number}> = ({wet = 0, ...p}) => {
  const k = 0.34 * wet, d = (c: string) => mixHex(c, '#1E1A18', k), look = wet > 0 ? ({...HUNGRY, robe: d(HUNGRY.robe), robeShade: d(HUNGRY.robeShade!), sleeveColor: d(HUNGRY.sleeveColor!), himation: d(HUNGRY.himation as string), hair: d(HUNGRY.hair!)} as Look) : HUNGRY;
  return <Figure {...p} look={look} body={FAITH_BODY.hungry} over={{}} />;
};
export const Householder: React.FC<P> = (p) => <Figure {...p} look={HOUSEHOLDER} body={FAITH_BODY.householder} over={{rear: (i) => <RearHair hc={HOUSEHOLDER.hair!} bc={HOUSEHOLDER.beardColor!} nape={HOUSEHOLDER.skinShade!} ink={i} curl={0.3} seed={2} />}} />;
export const Chrysostom: React.FC<P> = (p) => <Figure {...p} look={CHRYSOSTOM_PRIEST} body={FAITH_BODY.chrysostom} holyOne over={{rear: (i) => <RearFringe hc={CHRYSOSTOM_PRIEST.hair!} nape={CHRYSOSTOM_PRIEST.skinShade!} ink={i} />, front: (i) => <SideHair hc={CHRYSOSTOM_PRIEST.hair!} ink={i} />}} />;
