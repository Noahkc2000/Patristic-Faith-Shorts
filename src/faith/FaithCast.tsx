/* THE CAST of "faith" (docs/faith/cards.md, CASTING CARDS): five people, five faces, one component each. They take every LampRig prop except
   `look` (x, y, scale, t, seed, turn, back, flip, acting, hands, layer ...) and stand inside <LampstandStyle people="2027">.
     <Reader/>       today, about 30; dark hair drawn back into one plait down her back; the dark green knitted jumper whose cuff is in every table shot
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
import {INK, c01, h1, lerp, mixHex} from './FaithPaper';
import {READER_KNIT, READER_SHADE, READER_SKIN} from './FaithHand';
import {ReaderFront, ReaderNapeBehind, ReaderNapeSkin, ReaderRear, ReaderShoulders} from './FaithReaderHands';

/** (the shade on her face is half as dark as on her hands: at full strength the rig's cheek shade falls in hard wedges) */
export const READER: Look = lampLook({skin: READER_SKIN, skinShade: mixHex(READER_SKIN, READER_SHADE, 0.55), robe: READER_KNIT, robeShade: '#233D30', sleeves: 'normal', sleeveColor: READER_KNIT, hair: '#2B1C15', hairStyle: 'none', beard: 'none', modern: {pants: '#3C4C66', shoes: '#4A4A52'},
  face: {eyeGap: 45, eyeScale: 0.92, nose: 'long', brow: 0.95, jaw: 0, long: 1.05, smile: 0.4, blush: 0.12, lines: false}} as Look);
export const LUTHER: Look = lampLook({skin: '#E2B38C', skinShade: '#C08F68', robe: '#33302F', robeShade: '#232120', sleeves: 'normal', sleeveColor: '#33302F', hair: '#2C1E16', hairStyle: 'short', hairLine: 'high', beard: 'full', beardColor: '#2F2018', modern: {pants: '#2A2624', shoes: '#241C16'},
  face: {eyeGap: 47, eyeScale: 0.9, eyeShape: 'deep', nose: 'long', stache: 'full', brow: 1.25, jaw: 0.1, long: 0.95, smile: 0.2, blush: 0, lines: false, clean: true}} as Look);
export const HUNGRY: Look = lampLook({skin: '#B98256', skinShade: '#94643E', robe: '#CDBF9E', robeShade: '#AD9E7C', sleeves: 'normal', sleeveColor: '#CDBF9E', himation: '#6E4E33', hair: '#4A3C31', hairStyle: 'bob', beard: 'short', beardCut: 'wisp', beardColor: '#7D746A', feet: '#6B4A2C',
  face: {eyeGap: 45, eyeShape: 'round', nose: 'hook', stache: 'thin', brow: 0.95, jaw: 0.85, long: 1.1, smile: 0.25, blush: 0, lines: false, hollow: true, hollowSoft: true, clean: true}} as Look);
export const HOUSEHOLDER: Look = lampLook({skin: '#C48E60', skinShade: '#9E6E45', robe: '#5E7488', robeShade: '#47596B', sleeves: 'normal', sleeveColor: '#5E7488', belt: '#4A3524', hair: '#574A40', hairStyle: 'short', hairLine: 'receding', beard: 'short', beardCut: 'round', beardColor: '#6A5C50', feet: '#C48E60', barefoot: true,
  face: {eyeGap: 49, eyeShape: 'almond', nose: 'button', stache: 'full', brow: 1.1, jaw: 0.05, long: 0.93, smile: 0.6, blush: 0.12, lines: false, clean: true}} as Look);
/** the rig gives the skull, the eyes, the nose and the mouth; the narrow jaw, the hollow cheeks, the thin beard, the ears and the short hair at the sides
    are drawn by <Chrysostom> (the rig's own trimmed beard is a full band and its head an egg: a wide round face; it stays on in the colour of his SKIN, because only a bearded look
    gets the fine mouth) */
const CHRYS_BEARD = '#5A4636';
export const CHRYSOSTOM_PRIEST: Look = lampLook({skin: '#D9AC82', skinShade: '#B68A62', robe: '#E9E1CE', robeShade: '#CBC0A6', sleeves: 'normal', sleeveColor: '#E9E1CE', himation: '#5A4A40', hair: '#4A3A2E', hairStyle: 'none', beard: 'trimmed', beardColor: '#D9AC82', feet: '#5A3E28', halo: false, bishop: false,
  face: {eyeGap: 47, eyeScale: 0.86, eyeShape: 'deep', nose: 'long', brow: 0.01, stache: 'thin', jaw: 0, long: 1.045, smile: 0.1, blush: 0, lines: false, hollow: false, clean: true}} as Look);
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
/* ---- Chrysostom's own head, in the units of the head group (skull: middle 0, -605; half width CH.rx; half height CH.ry; chin at -455) */
const CH = {headW: 0.86, rx: 91, ry: 147, cy: -605};
const skullX = (y: number) => CH.rx * Math.sqrt(Math.max(0, 1 - ((y - CH.cy) / CH.ry) ** 2));
/** half width of the face at y: the skull down to the cheekbone, then hollow, then a narrow jaw */
const jawX = (y: number) => { const K: [number, number][] = [[-590, 90.5], [-572, 87], [-552, 78], [-530, 69], [-510, 60], [-492, 49], [-476, 34], [-464, 18], [-458, 0]]; let i = 0; while (i < K.length - 2 && y > K[i + 1][0]) i++; return Math.min(skullX(y) + 1, lerp(K[i][1], K[i + 1][1], c01((y - K[i][0]) / (K[i + 1][0] - K[i][0])))); };
/** a point of the face that goes with a turned head: the middle slides, the edge of the skull stays */
const faceX = (x: number, turn: number, slide = 40) => x + turn * slide * (1 - Math.min(1, (x / 92) ** 2));
const JAW_Y = [-590, -572, -552, -530, -510, -492, -476, -464];
const jawLine = (turn: number) => { const L = (g: number, ys: number[]) => ys.map((y) => `${n1(faceX(g * jawX(y), turn))} ${y}`); return [...L(-1, JAW_Y), `${n1(faceX(0, turn))} -457`, ...L(1, [...JAW_Y].reverse())]; };
/** what is cut away from the rig's egg and its full beard: everything outside the narrow jaw, down to the shoulders */
const jawCut = (turn: number) => { const w = (g: number) => `M ${[...[...JAW_Y, -457].map((y) => `${n1(faceX(g * (y === -457 ? 3 : jawX(y)), turn))} ${y}`), `${g * 3} -454`, `${g * 48} -456`, `${g * 58} -468`, `${g * 104} -474`, `${g * 126} -484`, `${g * 126} -560`, `${g * 101} -592`].join(' L ')} Z`; return `M -900 -1200 H 900 V 400 H -900 Z ${w(-1)} ${w(1)}`; };
const ChrysNeck: React.FC<{shade: string; ink: number}> = ({shade, ink}) => <path d="M -37 -520 L -39 -482 Q -42 -466 -58 -460 L -40 -432 L 40 -432 L 58 -460 Q 42 -466 39 -482 L 37 -520 Z" fill={shade} stroke={INK} strokeWidth={ink * 0.8} />;
/** one short hair of the beard or the fringe */
const hairs = (pts: [number, number, number, number][]) => pts.map(([x, y, dx, dy]) => `M ${n1(x)} ${n1(y)} q ${n1(dx * 0.3 - dy * 0.12)} ${n1(dy * 0.55)} ${n1(dx)} ${n1(dy)}`).join(' ');
const ChrysFront: React.FC<{ink: number; turn: number}> = ({ink, turn}) => {
  const L = CHRYSOSTOM_PRIEST, hc = L.hair!, bc = CHRYS_BEARD, sk = L.skin, sh = L.skinShade!, lo = mixHex(bc, '#1A120C', 0.45), X = (x: number) => faceX(x, turn), M = (x: number) => faceX(x, turn, 52), E = (x: number) => faceX(x, turn, 66), line = jawLine(turn);
  const beard: [number, number, number, number][] = [];
  for (const g of [-1, 1]) for (let i = 0; i < 26; i++) { const u = i / 25, y = lerp(-562, -468, u), jx = jawX(y), n = u < 0.35 ? 1 : 2; for (let q = 0; q < n; q++) { const x = g * (jx - 3 - (6 + 13 * u) * h1(i * 3 + q, g + 2)); beard.push([X(x), y + 5 * h1(i, q + 4), -g * (2 + 7 * u), 11 + 5 * h1(i + 9, q)]); } }
  for (let i = 0; i < 19; i++) { const u = (i / 18) * 2 - 1, y = -484 + 5 * h1(i, 7) + 5 * (1 - u * u); beard.push([X(u * 33), y, -u * 6 + 3 * (h1(i, 8) - 0.5), 28 + 14 * (1 - u * u) * h1(i, 9) + 6 * (1 - Math.abs(u))]); }
  // the side the beard grows on: a thin tone the skin shows through, from the ear along the jaw to the chin
  const ys = [-566, -548, -528, -508, -490, -476], side = (g: number) => `M ${ys.map((y) => `${n1(X(g * jawX(y)))} ${y}`).join(' L ')} L ${n1(X(g * 12))} -459 L ${n1(X(g * 10))} -482 L ${n1(X(g * 24))} -490 L ${ys.slice(0, 5).reverse().map((y, i) => `${n1(X(g * (jawX(y) - [15, 17, 14, 11, 5][i])))} ${y - 4}`).join(' L ')} Z`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><filter id="chrB" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={5} /></filter><filter id="chrS" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={2.6} /></filter><clipPath id={`chrJ${Math.round(turn * 100)}`}><path d={`M ${line.join(' L ')} L ${[-600, -640, -680, -710, -735].map((y) => `${n1(skullX(y) - 2)} ${y}`).join(' L ')} L ${[-735, -710, -680, -640, -600].map((y) => `${n1(2 - skullX(y))} ${y}`).join(' L ')} Z`} /></clipPath></defs>
      {/* the hollow under each cheekbone and the temples: the same skin, darker */}
      <g clipPath={`url(#chrJ${Math.round(turn * 100)})`}>
        {[-1, 1].map((g) => <g key={g}>
          <path d={`M ${n1(X(g * 92))} -590 C ${n1(X(g * 70))} -580, ${n1(X(g * 50))} -562, ${n1(X(g * 44))} -540 C ${n1(X(g * 46))} -524, ${n1(X(g * 54))} -512, ${n1(X(g * 64))} -500 L ${n1(X(g * 92))} -520 Z`} fill={sh} opacity={0.72} filter="url(#chrB)" />
          <path d={`M ${n1(X(g * 62))} -586 Q ${n1(X(g * 76))} -596 ${n1(X(g * 88))} -598`} fill="none" stroke={mixHex(sk, '#FFF1DC', 0.4)} strokeWidth={6} opacity={0.5} filter="url(#chrB)" />
          <path d={`M ${n1(X(g * 92))} -690 C ${n1(X(g * 80))} -676, ${n1(X(g * 78))} -650, ${n1(X(g * 92))} -632 Z`} fill={sh} opacity={0.5} filter="url(#chrB)" />
        </g>)}
        <path d={`${side(-1)} ${side(1)}`} fill={bc} opacity={0.4} />
        <path d={`M ${n1(X(-34))} -486 Q ${n1(X(0))} -470 ${n1(X(34))} -486 L ${n1(X(22))} -455 L ${n1(X(-22))} -455 Z`} fill={bc} opacity={0.55} />
      </g>
      {/* two thin lines on the high forehead and one under each eye: a man who fasts */}
      <path d={`M ${n1(E(-30))} -694 Q ${n1(E(0))} -701 ${n1(E(30))} -694 M ${n1(E(-22))} -678 Q ${n1(E(0))} -683 ${n1(E(24))} -678`} fill="none" stroke={sh} strokeWidth={4} opacity={0.75} />
      <path d={`M ${n1(E(-50))} -571 Q ${n1(E(-36))} -566 ${n1(E(-24))} -572 M ${n1(E(26))} -572 Q ${n1(E(38))} -566 ${n1(E(52))} -571`} fill="none" stroke={sh} strokeWidth={3.6} opacity={0.8} />
      {/* the brows in his own brown; round the mouth plain skin over the lines of the rig's own beard (the mouth itself stays open to see) */}
      {[-1, 1].map((g) => <path key={g} d={`M ${n1(E(g * 6))} -659 C ${n1(E(g * 16))} -670, ${n1(E(g * 36))} -672, ${n1(E(g * 51))} -661 C ${n1(E(g * 50))} -655, ${n1(E(g * 47))} -654, ${n1(E(g * 44))} -656 C ${n1(E(g * 32))} -661, ${n1(E(g * 18))} -659, ${n1(E(g * 8))} -652 C ${n1(E(g * 5))} -652, ${n1(E(g * 4))} -656, ${n1(E(g * 6))} -659 Z`} fill="#43332A" />)}
      <path d={`M ${n1(M(-54))} -552 H ${n1(M(54))} V -500 L ${n1(M(40))} -478 H ${n1(M(-40))} L ${n1(M(-54))} -500 Z M ${n1(M(3) - 23)} -515 A 23 14 0 1 0 ${n1(M(3) + 23)} -515 A 23 14 0 1 0 ${n1(M(3) - 23)} -515 Z`} fill={sk} fillRule="evenodd" filter="url(#chrS)" />
      <path d={`M ${line.join(' L ')}`} fill="none" stroke={INK} strokeWidth={ink} />
      <path d={`M ${n1(X(-34))} -487 Q ${n1(X(0))} -473 ${n1(X(34))} -487 L ${n1(X(20))} -459 L ${n1(X(-20))} -459 Z`} fill={mixHex(sk, bc, 0.5)} />
      {/* the beard: short single hairs with skin between them, a few longer ones at the chin; a thin moustache with a gap in the middle */}
      <path d={hairs(beard)} fill="none" stroke={bc} strokeWidth={3.9} /><path d={hairs(beard.filter((_, i) => i % 3 === 0))} fill="none" stroke={lo} strokeWidth={2.4} />
      {[-1, 1].map((g) => <path key={g} d={`M ${n1(M(g * 4))} -541 C ${n1(M(g * 14))} -545, ${n1(M(g * 28))} -543, ${n1(M(g * 41))} -529 C ${n1(M(g * 46))} -520, ${n1(M(g * 46))} -508, ${n1(M(g * 43))} -499 C ${n1(M(g * 40))} -510, ${n1(M(g * 38))} -522, ${n1(M(g * 30))} -529 C ${n1(M(g * 20))} -534, ${n1(M(g * 12))} -533, ${n1(M(g * 4))} -533 Z`} fill={bc} stroke={lo} strokeWidth={1.4} />)}
      {/* ears, and the short hair cut close over and behind them */}
      {[-1, 1].map((g) => { const far = turn * g > 0.3; return far ? null : <g key={g} transform={`scale(${g} 1)`}>
        <path d="M 90 -622 C 96 -634, 109 -630, 109 -612 C 109 -594, 103 -574, 95 -566 C 91 -566, 89 -572, 89 -580 Z" fill={sk} stroke={INK} strokeWidth={ink * 0.8} />
        <path d="M 95 -614 C 101 -618, 103 -606, 97 -594" fill="none" stroke={sh} strokeWidth={4} />
        <path d="M 88 -562 C 85 -580, 88 -594, 86 -606 C 82 -618, 84 -632, 80 -646 C 80 -658, 76 -668, 76 -682 C 88 -676, 98 -656, 100 -632 C 95 -632, 91 -626, 91 -614 C 91 -596, 91 -578, 88 -562 Z" fill={hc} stroke={INK} strokeWidth={ink * 0.7} />
        <path d="M 84 -668 Q 91 -652 93 -640 M 84 -640 Q 88 -624 87 -608" fill="none" stroke={mixHex(hc, '#C79A6C', 0.35)} strokeWidth={ink * 0.4} opacity={0.8} />
      </g>; })}
    </g>
  );
};
/** from behind: a bare crown, two ears, and a LOW, SHORT fringe from ear to ear that follows the skull down to the nape */
const ChrysRear: React.FC<{ink: number}> = ({ink}) => {
  const hc = CHRYSOSTOM_PRIEST.hair!, sk = CHRYSOSTOM_PRIEST.skin, sh = CHRYSOSTOM_PRIEST.skinShade!, R = (y: number) => skullX(y) + 2.5, ys = [-594, -582, -570, -558, -544, -530, -516];
  // the bare crown runs far down; the hair is a band as high as an ear, thin at its upper edge, cut straight over the neck
  const topY = (u: number) => -604 + 34 * (1 - u * u), st: [number, number, number, number][] = [];
  for (let i = 0; i < 74; i++) { const u = (i / 73) * 1.94 - 0.97, y = topY(u) + 6 * (h1(i, 31) - 0.5); st.push([u * R(y), y, -u * 7, 17 + 9 * h1(i, 33)]); }
  for (let i = 0; i < 60; i++) { const u = h1(i, 35) * 1.84 - 0.92, y = lerp(topY(u) + 12, -532, h1(i, 36)); st.push([u * R(y), y, -u * 9, 16 + 7 * h1(i, 37)]); }
  const top = Array.from({length: 21}, (_, i) => { const u = (i / 20) * 2 - 1, y = topY(u) + 9; return `${n1(u * R(y))} ${n1(y)}`; }), nape = Array.from({length: 13}, (_, i) => { const u = 1 - (i / 12) * 2; return `${n1(u * R(-516) * 0.98)} ${n1(-514 + 8 * (1 - u * u) + (i % 2 ? 2.5 : 0))}`; });
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <path d="M -50 -520 L -46 -462 Q 0 -450 46 -462 L 50 -520 Z" fill={sh} />
      <path d={`M ${top.join(' L ')} L ${ys.map((y) => `${n1(R(y))} ${y}`).join(' L ')} L ${nape.join(' L ')} L ${[...ys].reverse().map((y) => `${n1(-R(y))} ${y}`).join(' L ')} Z`} fill={hc} />
      <path d={`M ${[...ys.map((y) => `${n1(-R(y))} ${y}`), ...[...nape].reverse(), ...[...ys].reverse().map((y) => `${n1(R(y))} ${y}`)].join(' L ')}`} fill="none" stroke={INK} strokeWidth={ink * 0.8} />
      <path d={hairs(st)} fill="none" stroke={hc} strokeWidth={ink * 0.6} />
      <path d={hairs(st.filter((_, i) => i % 2 === 0).map(([x, y, a, b]) => [x * 0.95, y + 5, a, b]))} fill="none" stroke={mixHex(hc, '#C79A6C', 0.3)} strokeWidth={ink * 0.36} opacity={0.7} />
    </g>
  );
};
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
/** the reader. Her hair is DRAWN here (FaithReaderHands), the rig gives a head without hair: in front a clean parting, the hair drawn back over the near ear, the plait behind her;
    from behind one clean shape with the plait down the middle of the back. So that it sits on the head, she only breathes and blinks (then the rig's own slow sway stands still at t 0);
    lean her with `tilt`, `turn` and `pitch`, never with `acting` that moves the head */
const readerXf = (p: Pick<P, 'x' | 'y' | 'scale' | 'flip' | 'seed' | 'turn' | 'tilt'>, fit: number) => {
  const sB = (p.scale ?? 1) * FAITH_BODY.reader.heightK, sd = p.seed ?? 0, base = `translate(${p.x ?? 0} ${p.y ?? 0}) scale(${p.flip ? -sB : sB} ${sB}) rotate(${(Math.sin(sd * 1.7) * 0.7).toFixed(3)})`;
  return {sB, base, head: `${base} rotate(${(Math.sin(sd * 2.3) * 1.6 + (p.turn ?? 0) * 3 + (p.tilt ?? 0)).toFixed(3)} 0 ${n1(-430 * fit)})`};
};
/** the round of her head to the middle of its ink line, for a clip: whatever is drawn over her (the jumper of the street shots) goes UNDER a second copy of her that is cut to this shape */
export const ReaderHeadClip: React.FC<{id: string; fit: number} & Pick<P, 'x' | 'y' | 'scale' | 'flip' | 'seed' | 'turn' | 'tilt'>> = ({id, fit, ...p}) => <clipPath id={id} clipPathUnits="userSpaceOnUse"><ellipse cx={0} cy={-605} rx={108} ry={143} transform={readerXf(p, fit).head} /></clipPath>;
export const Reader: React.FC<P> = (p) => {
  const fit = React.useContext(CharacterStyleContext).proportion?.fit ?? 1, turn = p.turn ?? 0, {sB, base, head} = readerXf(p, fit), ink = sB > 1.4 ? 5.5 : 7;
  const q = {...p, ...FAITH_BODY.reader, look: READER, weight: false, alive: p.alive === false ? false : 'breath'} as LampRigProps, hc = READER.hair!;
  if (p.layer === 'arms') return <LampRig {...q} />;
  if (p.back) return <g><LampRig {...q} /><g transform={head}><ReaderNapeSkin ink={ink} /></g><g transform={`${base} scale(${fit})`}><ReaderShoulders ink={ink} /></g><g transform={head}><ReaderRear hc={hc} ink={ink} t={p.t} /></g></g>;
  return <g><g transform={head}><ReaderNapeBehind hc={hc} ink={ink} /></g><LampRig {...q} /><g transform={head}><ReaderFront hc={hc} ink={ink} turn={turn} /></g></g>;
};
export const Luther: React.FC<P> = (p) => <Figure {...p} look={LUTHER} body={FAITH_BODY.luther} over={{rear: (i) => <RearHair hc={LUTHER.hair!} bc={LUTHER.beardColor!} nape={LUTHER.skinShade!} ink={i} curl={1.4} />,
  chest: () => <g><path d="M 0 -400 L 0 -196" stroke="#1D1B1A" strokeWidth={4} />{[-330, -296, -262, -228].map((y) => <circle key={y} cx={9} cy={y} r={6.4} fill="#5B5450" stroke={INK} strokeWidth={3} />)}</g>}} />;
/** `wet` 0..1: the rain has soaked his cloak, tunic and hair (darker cloth, never a darker skin) */
export const HungryMan: React.FC<P & {wet?: number}> = ({wet = 0, ...p}) => {
  const k = 0.34 * wet, d = (c: string) => mixHex(c, '#1E1A18', k), look = wet > 0 ? ({...HUNGRY, robe: d(HUNGRY.robe), robeShade: d(HUNGRY.robeShade!), sleeveColor: d(HUNGRY.sleeveColor!), himation: d(HUNGRY.himation as string), hair: d(HUNGRY.hair!)} as Look) : HUNGRY;
  return <Figure {...p} look={look} body={FAITH_BODY.hungry} over={{}} />;
};
export const Householder: React.FC<P> = (p) => <Figure {...p} look={HOUSEHOLDER} body={FAITH_BODY.householder} over={{rear: (i) => <RearHair hc={HOUSEHOLDER.hair!} bc={HOUSEHOLDER.beardColor!} nape={HOUSEHOLDER.skinShade!} ink={i} curl={0.3} seed={2} />}} />;
/** St John Chrysostom as a priest: gaunt, balding, a short sparse beard. `says` is his mouth track (only while his own words are heard). */
export const Chrysostom: React.FC<P> = (p) => {
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, ''), {build, heightK} = FAITH_BODY.chrysostom, sB = (p.scale ?? 1) * heightK, ink = sB > 1.4 ? 5 : 7, t = p.t ?? 0, sd = p.seed ?? 0, turn = p.turn ?? 0, fit = React.useContext(CharacterStyleContext).proportion?.fit ?? 1;
  const head = `translate(${p.x ?? 0} ${p.y ?? 0}) scale(${p.flip ? -sB : sB} ${sB}) rotate(${(Math.sin(t * 0.35 + sd * 1.7) * 0.7).toFixed(3)}) rotate(${(Math.sin(t * 0.27 + sd * 2.3) * 1.6 + turn * 3 + (p.tilt ?? 0)).toFixed(3)} 0 ${n1(-430 * fit)})`;
  const q = {...p, build, heightK, headW: CH.headW, holy: true, weight: false, alive: p.alive === false ? false : 'breath', look: CHRYSOSTOM_PRIEST} as LampRigProps;
  if (p.layer === 'arms') return <LampRig {...q} />;
  if (p.back) return <g><LampRig {...q} /><g transform={head}><ChrysRear ink={ink} /></g></g>;
  return (
    <g>
      <defs><clipPath id={`${id}c`} clipPathUnits="userSpaceOnUse"><path d={jawCut(turn)} clipRule="evenodd" transform={head} /></clipPath></defs>
      <g transform={head}><ChrysNeck shade={CHRYSOSTOM_PRIEST.skinShade!} ink={ink} /></g>
      <g clipPath={`url(#${id}c)`}><LampRig {...q} /></g>
      <g transform={head}>{[-1, 1].map((g) => <path key={g} d={`M ${g * 42} -459 Q ${g * 60} -465 ${g * 88} -465`} fill="none" stroke={INK} strokeWidth={ink * 1.1} strokeLinecap="round" />)}<ChrysFront ink={ink} turn={turn} /></g>
    </g>
  );
};
