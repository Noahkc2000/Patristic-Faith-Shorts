/* THE CAST of "baptism". Casting cards: docs/baptism/cards.md (era roman_judea, about AD 28, a cold winter morning).
   Holy figures come from the finished looks (CHRIST, JOHN_BAPTIST); everyone else is cast with castPerson, then dressed to
   the card. Everyone is drawn through the one switch (LampstandStyle + LampRig). Sandals on all who stand on the bank. */
import React from 'react';
import type {Look} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {JOHN_BAPTIST, PHARISEE} from '../lore/loreCast';
import {castPerson, castRig, type CastSpec} from '../characters/Casting';
import {LampRig, lampLook, type LampRigProps} from '../engine/Lampstand';
import {INK} from '../nicholas/NicholasArt';

const SANDAL = '#6A4A2E';
/* ---------------------------------------------------------------- the holy figures (always passed `holy`) */
/** JESUS on the bank: the channel's own look, dark red tunic and blue cloak */
export const JESUS: Look = lampLook({...CHRIST, feet: SANDAL} as Look);
/** JESUS in the water: the red tunic only (the blue cloak lies on the tamarisk), barefoot */
export const JESUS_TUNIC: Look = lampLook({...CHRIST, himation: undefined, belt: '#5A3A22', barefoot: true} as Look);
/** JOHN, about thirty (Luke 1:36): dark hair and beard, one rough dark garment of camel hair, a leather belt (Matthew 3:4), bare
    lean arms. His icon's green mantle and sheepskin are left off: he is working in a river. */
export const JOHN: Look = lampLook({...JOHN_BAPTIST, himation: undefined, melote: undefined, sleeves: 'bare', skin: '#B98A5E', skinShade: '#926942', hairStyle: 'bob', beard: 'long', beardRear: 'full', robe: '#6E4E32', robeShade: '#4A3320', sleeveColor: '#6E4E32',
  belt: '#2E1C10', hair: '#1B1410', beardColor: '#261B13', barefoot: true, face: {...JOHN_BAPTIST.face, hollow: undefined, hollowSoft: true, blush: 0, smile: 0, lines: false, brow: 1.2}} as Look);
/** John's LONG rough hair (his look alone is a shaggy crown cut to the jaw; the rest is this): a mane behind the neck in uneven
    points, and two or three loose locks that lie on the shoulders. Rig units, drawn in the head's frame. Nothing like the smooth
    centre-parted hair of Jesus. `part` 'behind' goes before the rig, 'front' after it. */
export const JohnMane: React.FC<{part: 'behind' | 'front' | 'back'; turn?: number; tilt?: number}> = ({part, turn = 0, tilt = 0}) => {
  const hc = '#1B1410', lo = '#110C09', hi = '#4A3A2C', far = Math.sign(turn), k = Math.min(1, Math.abs(turn));
  if (part === 'back') { const d = 'M -127 -570 C -142 -525, -128 -486, -130 -452 L -118 -466 L -114 -414 L -98 -442 L -84 -384 L -66 -424 L -48 -366 L -28 -414 L -8 -358 L 14 -412 L 34 -370 L 52 -420 L 72 -380 L 86 -436 L 104 -402 L 112 -452 L 130 -440 C 126 -482, 142 -520, 127 -570'; return (
    <g transform={`rotate(${tilt} 0 -430)`} strokeLinejoin="round" strokeLinecap="round">
      <path d={`${d} C 100 -640, -100 -640, -128 -570 Z`} fill={hc} /><path d={d} fill="none" stroke={INK} strokeWidth={8} />
      <path d="M -100 -606 C -112 -540, -100 -490, -104 -446 M -58 -634 C -68 -560, -54 -480, -60 -416 M -14 -642 C -20 -560, -8 -470, -14 -396 M 34 -638 C 38 -560, 26 -480, 32 -404 M 82 -618 C 94 -540, 82 -490, 88 -444" fill="none" stroke={hi} strokeWidth={5} opacity={0.75} />
    </g>); }
  if (part === 'behind') return (
    <g transform={`rotate(${tilt} 0 -430)`} strokeLinejoin="round">
      <path d="M -140 -590 C -162 -540, -150 -500, -164 -452 L -150 -462 L -158 -404 L -134 -432 L -136 -372 L -112 -410 L -100 -366 L -80 -404 L -40 -380 L 0 -400 L 44 -378 L 78 -404 L 96 -360 L 112 -408 L 138 -384 L 134 -434 L 160 -412 L 150 -470 L 166 -462 C 150 -506, 160 -544, 140 -590 Z" fill={lo} stroke={INK} strokeWidth={8} />
      <path d="M -146 -520 C -138 -486, -146 -452, -142 -420 M 146 -520 C 138 -486, 146 -452, 142 -422" fill="none" stroke={hi} strokeWidth={5} strokeLinecap="round" opacity={0.6} />
    </g>
  );
  const lock = (sd: number, d: string, line: string, q: number) => <g key={`${sd}${q}`} transform={`scale(${sd} 1)`}><path d={d} fill={hc} /><path d={d.replace(' Z', '')} fill="none" stroke={INK} strokeWidth={6.5} strokeLinecap="round" /><path d={line} fill="none" stroke={hi} strokeWidth={4.5} strokeLinecap="round" opacity={0.75} /></g>;
  return (
    <g transform={`rotate(${tilt * 0.7} 0 -430)`} strokeLinejoin="round">
      {[-1, 1].map((sd) => (sd === far && k > 0.55 ? null : (
        <g key={sd}>
          {lock(sd, sd < 0 ? 'M 138 -500 C 150 -452, 138 -414, 142 -344 C 128 -362, 122 -376, 118 -400 L 106 -368 C 98 -400, 104 -440, 112 -488 Z' : 'M 138 -500 C 146 -462, 136 -430, 146 -384 C 130 -394, 124 -404, 122 -420 L 108 -352 C 98 -392, 106 -440, 112 -488 Z', 'M 126 -486 C 132 -444, 124 -414, 128 -380', 1)}
        </g>
      )))}
    </g>
  );
};
/** the garment of camel's hair (Matthew 3:4): short coarse strokes of hair over the plain robe, below the beard */
export const CamelHair: React.FC = () => <g strokeLinecap="round" fill="none">{Array.from({length: 74}).map((_, i) => { const r = Math.floor(i / 9), x = -92 + (i % 9) * 23 + (r % 2) * 11 + Math.sin(i * 5.3) * 5, y = -322 + r * 26 + Math.sin(i * 3.1) * 5; return (Math.abs(x) < 66 && y < -290) || (y > -276 && y < -222) ? null : <path key={i} d={`M ${x} ${y} q ${3 + Math.sin(i) * 4} 8 ${Math.sin(i * 2.2) * 5} 17`} stroke={i % 3 ? '#4A3320' : '#94704A'} strokeWidth={4.2} opacity={0.75} />; })}</g>;
/** his beard: full to the breastbone and ending in uneven points (over the rig's own long beard, which narrows to one smooth tip) */
const JohnBeard: React.FC<{turn?: number; tilt?: number}> = ({turn = 0, tilt = 0}) => (
  <g transform={`rotate(${tilt} 0 -430) translate(${(turn * 40).toFixed(1)} 0)`} strokeLinejoin="round" strokeLinecap="round">
    <path d="M -84 -440 C -96 -400, -94 -358, -78 -326 L -66 -300 L -56 -322 L -42 -276 L -26 -306 L -6 -252 L 12 -298 L 30 -266 L 42 -312 L 60 -286 C 78 -322, 96 -370, 84 -440 Z" fill={JOHN.beardColor} />
    <path d="M -84 -440 C -96 -400, -94 -358, -78 -326 L -66 -300 L -56 -322 L -42 -276 L -26 -306 L -6 -252 L 12 -298 L 30 -266 L 42 -312 L 60 -286 C 78 -322, 96 -370, 84 -440" fill="none" stroke={INK} strokeWidth={7} />
    <path d="M -62 -420 C -68 -380, -62 -350, -60 -334 M -34 -414 C -38 -370, -38 -330, -40 -304 M -6 -410 C -8 -360, -6 -320, -6 -282 M 24 -414 C 24 -370, 28 -330, 28 -294 M 56 -420 C 60 -380, 58 -350, 56 -316" fill="none" stroke="#54412F" strokeWidth={4.5} opacity={0.8} />
  </g>
);
/** JOHN, whole: every shot draws him with this, so his hair, beard and garment are the same in all of them. Order: the mane, the
    body, the hair garment, the beard, the locks on his shoulders, then the arms. */
export const John: React.FC<Omit<LampRigProps, 'look'>> = (p) => {
  const x = p.x ?? 0, y = p.y ?? 0, s = p.scale ?? 1, sx = p.flip ? -s : s, at = `translate(${x} ${y}) scale(${sx} ${s})`, turn = typeof p.turn === 'number' ? p.turn : 0, tilt = typeof p.tilt === 'number' ? p.tilt : 0, h = {turn, tilt};
  if (p.layer === 'arms') return <LampRig {...p} look={JOHN} />;
  // from BEHIND: his arms reach forward, away from us, so they go behind the body; the hair falls ON his back
  if (p.back) return <g><LampRig {...p} look={JOHN} /><g transform={at}><g transform="translate(0 40)"><CamelHair /></g><JohnMane part="back" {...h} /></g></g>;
  return (
    <g>
      <g transform={at}><JohnMane part="behind" {...h} /></g>
      <LampRig {...p} look={JOHN} layer="body" />
      <g transform={at}><CamelHair /><JohnBeard {...h} /><JohnMane part="front" {...h} /></g>
      {p.layer !== 'body' && <LampRig {...p} look={JOHN} layer="arms" feetHidden />}
    </g>
  );
};

/* ---------------------------------------------------------------- the line */
type Body = ReturnType<typeof castRig>;
const cast = (spec: Omit<CastSpec, 'era' | 'people'>, over: Partial<Look> = {}): Body => {
  const p = castPerson({era: 'herodianJudea', people: 'israelite', ...spec}), r = castRig(p);
  return {...r, look: {...r.look, feet: SANDAL, ...over, face: {...r.look.face, smile: 0, blush: Math.min(0.15, r.look.face?.blush ?? 0), ...(over.face ?? {})}}};
};
/** the bowed man, about 45, a labourer: undyed wool, wet hair (his side view is drawn in BaptismOpen) */
export const BOWED = {skin: '#C08C62', skinShade: '#9A6A44', robe: '#B7A685', robeShade: '#8E7E60', belt: '#6A4E30', hair: '#2A1D14', hairLight: '#54402E', beard: '#33251A', beardLight: '#6A5644'};
/** the tax collector, about 40: a better tunic with two narrow stripes, a dyed mantle, a trimmed beard (Luke 3:12) */
export const TAXMAN: Body = cast({sex: 'm', age: 40, cls: 'wealthy', role: 'official', seed: 412}, {robe: '#D9C9A2', robeShade: '#B6A47C', sleeveColor: '#D9C9A2', stripes: '#6A2E4A', himation: '#5C4A78', belt: '#4A3020', head: 'none',
  hair: '#2B2019', hairStyle: 'short', beard: 'trimmed', beardColor: '#2B2019', tassels: undefined, gammadia: undefined});
/** the soldier, about 25: a LOCAL soldier (Luke 3:14), short belted tunic, plain cloak; no plate, no crest, not red */
export const SOLDIER: Body = cast({sex: 'm', age: 25, cls: 'common', role: 'any', seed: 77}, {robe: '#A68D5E', robeShade: '#7E6A44', sleeveColor: '#A68D5E', himation: '#5E6A4E', belt: '#4A2E1A', short: true, head: 'none', stripes: undefined,
  hair: '#1F1712', hairStyle: 'short', beard: 'short', beardColor: '#241A14', tassels: undefined, gammadia: undefined});
export const WOMAN_OLD: Body = cast({sex: 'f', age: 55, cls: 'common', seed: 31}, {robe: '#7A5442', robeShade: '#5A3C2E', sleeveColor: '#7A5442', head: 'mantle', headColor: '#8E7F6E', headShade: '#6E6152', hair: '#8A8078'});
export const WOMAN_YOUNG: Body = cast({sex: 'f', age: 30, cls: 'common', seed: 52}, {robe: '#4E6478', robeShade: '#3A4C5E', sleeveColor: '#4E6478', head: 'mantle', headColor: '#A9583E', headShade: '#823F2C', hair: '#2E1E14'});
export const CHILD: Body = cast({sex: 'm', age: 8, cls: 'common', seed: 18}, {robe: '#B89A5E', robeShade: '#94793F', sleeveColor: '#B89A5E'});
export const FARMER: Body = cast({sex: 'm', age: 50, cls: 'common', role: 'farmer', seed: 91}, {robe: '#8A6E4E', robeShade: '#664E36', sleeveColor: '#8A6E4E', stripes: '#4E3A28', head: 'mantle', headColor: '#C9B88E', headShade: '#A39268'});
export const FISHERMAN: Body = cast({sex: 'm', age: 34, cls: 'poor', role: 'fisherman', seed: 63}, {robe: '#5F7A82', robeShade: '#465C64', sleeveColor: '#5F7A82', himation: undefined, head: 'none'});
export const POTTER: Body = cast({sex: 'm', age: 61, cls: 'common', role: 'craftsman', seed: 140}, {hairStyle: 'short', robe: '#93503C', robeShade: '#6E3A2A', sleeveColor: '#93503C', himation: '#C2B08A', head: 'none', face: {lines: false}});
export const SHEPHERD: Body = cast({sex: 'm', age: 28, cls: 'poor', role: 'shepherd', seed: 205}, {robe: '#A8977A', robeShade: '#80714F', sleeveColor: '#A8977A', himation: '#6E4A34', head: 'none'});
/** two Pharisees, about 50, far back at the top of the bank: serious men, never villains; never in the line (Luke 7:30) */
export const PHARISEE_1: Look = lampLook({...PHARISEE, head: 'mantle', headColor: '#E9E2D2', headShade: '#C9C0AC', feet: SANDAL, face: {...PHARISEE.face, smile: 0, lines: true}} as Look);
export const PHARISEE_2: Look = lampLook({...PHARISEE, robe: '#D8CDB8', robeShade: '#B8AC94', sleeveColor: '#D8CDB8', head: 'mantle', headColor: '#D9D2C2', headShade: '#B6AD98', beardColor: '#6E665C', hair: '#6E665C', feet: SANDAL, face: {...PHARISEE.face, nose: 'hook', eyeGap: 43, smile: 0, lines: true}} as Look);

/* ---------------------------------------------------------------- what they carry (rig units: 400 = 1 m) */
/** THE COIN BAG: soft leather, a fist wide, its neck in the fist, hanging from it. Origin: where the fist closes (the neck). */
export const CoinBag: React.FC<{rot?: number}> = ({rot = 0}) => (
  <g transform={`rotate(${rot})`}>
    <path d="M -10 -10 C -20 -24, -8 -30, 0 -24 C 8 -32, 22 -22, 11 -8 Z" fill="#8A5E36" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -10 -4 C -36 14, -40 48, -26 60 C -12 68, 14 68, 27 59 C 40 46, 35 12, 10 -4 Z" fill="#9A6A3C" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <path d="M 8 2 C 26 18, 28 44, 18 60 C 34 56, 38 40, 33 24 C 28 10, 18 2, 10 -4 Z" fill="#74502C" opacity={0.8} />
    <path d="M -24 40 C -28 28, -22 14, -14 8" fill="none" stroke="#C39460" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
    <path d="M -16 -4 Q 0 5 16 -4" fill="none" stroke="#3A2414" strokeWidth={6} strokeLinecap="round" />
  </g>
);
/** THE SWORD BELT, unbuckled: a leather belt folded in the fist, its two ends and a short sheathed sword hanging. Origin: the fist. */
export const SwordBelt: React.FC<{rot?: number}> = ({rot = 0}) => (
  <g transform={`rotate(${rot})`}>
    <path d="M -9 -4 C -20 40, -26 78, -20 116 L -6 114 C -10 80, -4 42, 4 -2 Z" fill="#5A3820" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <rect x={-22} y={112} width={18} height={16} rx={4} fill="#B98A46" stroke={INK} strokeWidth={4.5} />
    <g transform="translate(12 24) rotate(-5)">
      <path d="M -11 -4 L 11 -4 L 9 122 Q 0 140 -9 122 Z" fill="#6E4628" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
      <path d="M 3 2 L 8 2 L 6 118 Q 4 126 1 130 Z" fill="#4E2F18" opacity={0.7} />
      <rect x={-12} y={14} width={24} height={9} fill="#B98A46" stroke={INK} strokeWidth={3.5} /><rect x={-11} y={106} width={22} height={9} fill="#B98A46" stroke={INK} strokeWidth={3.5} />
      <rect x={-18} y={-14} width={36} height={11} rx={4} fill="#B98A46" stroke={INK} strokeWidth={4.5} />
      <rect x={-6} y={-44} width={12} height={31} rx={5} fill="#8A6A48" stroke={INK} strokeWidth={4.5} /><circle cy={-50} r={9} fill="#B98A46" stroke={INK} strokeWidth={4.5} />
    </g>
  </g>
);
/** THE HELMET: a plain bronze bowl with a small brim and a cheek flap, carried on the hip under the arm. Origin: its middle. */
export const Helmet: React.FC = () => (
  <g>
    <path d="M -52 26 C -60 -26, -30 -58, 4 -58 C 40 -58, 62 -24, 56 26 Z" fill="#B0813E" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 14 -57 C 44 -54, 60 -24, 56 26 L 26 26 C 34 -8, 30 -38, 14 -57 Z" fill="#83592A" opacity={0.75} />
    <path d="M -36 6 C -36 -20, -22 -38, -8 -44" fill="none" stroke="#E2BC74" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
    <path d="M -62 24 L 66 24 L 62 38 L -58 38 Z" fill="#C4944C" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 16 38 L 48 38 C 48 60, 40 74, 28 78 C 20 66, 16 54, 16 38 Z" fill="#A5773A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
  </g>
);

type RigP = Omit<LampRigProps, 'look'>;
/** the tax collector with his fist shut on the bag at his belt (his right fist, screen-left) */
export const TaxMan: React.FC<RigP & {open?: number}> = ({open = 0, ...p}) => (
  <LampRig {...TAXMAN} {...p} hands={{l: [-34, -262], r: [104, -222]}} trueHand={{l: {kind: open > 0.5 ? 'relaxed' : 'fist', palm: [90, -70]}, r: {kind: 'relaxed', roll: 30}}} hold={{l: <CoinBag rot={0} />}} />
);
/** THE SHORT SWORD, worn: in its sheath at his left hip (screen-right), hung from the belt. Origin: the middle of the grip. */
export const HipSword: React.FC = () => (
  <g transform="rotate(-11)">
    <path d="M -13 26 L 13 26 L 10 150 Q 0 170 -10 150 Z" fill="#5A3A22" stroke={INK} strokeWidth={5.5} strokeLinejoin="round" />
    <path d="M 5 34 L 4 144" stroke="#3A2616" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
    <path d="M -10.5 134 L 10.5 134 L 10 150 Q 0 170 -10 150 Z" fill="#B98A46" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={-14} y={24} width={28} height={13} rx={2} fill="#B98A46" stroke={INK} strokeWidth={4} />
    <rect x={-22} y={14} width={44} height={12} rx={4} fill="#B98A46" stroke={INK} strokeWidth={4.5} />
    <rect x={-7.5} y={-24} width={15} height={40} rx={5} fill="#8A6A48" stroke={INK} strokeWidth={4.5} />
    <circle cy={-32} r={12} fill="#B98A46" stroke={INK} strokeWidth={4.5} />
  </g>
);
/** the soldier: his left fist (screen-right) shut on the grip of the short sword at his hip, the other hand hanging. No helmet. */
export const Soldier: React.FC<RigP> = ({scale = 1, ...q}) => {
  // a shorter man than Jesus: his head is never the higher one (O5)
  const p = {...q, scale: scale * 0.92};
  const s = p.scale ?? 1, x = p.x ?? 0, y = p.y ?? 0, c = {hands: {l: [-106, -220] as [number, number], r: [98, -248] as [number, number]}, elbows: {r: [136, -326] as [number, number]}};
  return (
    <g>
      <LampRig {...SOLDIER} {...p} {...c} layer="body" />
      <g transform={`translate(${x} ${y}) scale(${s})`}><g transform="translate(97 -254)"><HipSword /></g></g>
      <LampRig {...SOLDIER} {...p} {...c} layer="arms" feetHidden trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'fist', palm: [180, -70]}}} />
    </g>
  );
};
/** JESUS FROM BEHIND: the rig's long hair falls straight to the waist like a cape from behind, so here it is drawn as it is in front:
    centre-parted, waved, resting on the shoulders. Rig frame; the same colours as his look. */
export const JesusBack: React.FC<Omit<LampRigProps, 'look'> & {look?: Look}> = ({look = JESUS, ...p}) => {
  const x = p.x ?? 0, y = p.y ?? 0, s = p.scale ?? 1, tilt = typeof p.tilt === 'number' ? p.tilt : 0, hc = look.hair ?? '#4A3224';
  const d = 'M -150 -560 C -152 -680, -84 -740, 0 -740 C 84 -740, 152 -680, 150 -560 C 156 -516, 140 -480, 144 -442 C 146 -412, 136 -392, 124 -372 C 118 -386, 110 -392, 98 -396 C 88 -376, 76 -362, 58 -354 C 52 -370, 42 -378, 30 -380 C 20 -364, 8 -354, -8 -350 C -14 -366, -24 -376, -36 -378 C -48 -364, -62 -358, -78 -358 C -82 -374, -90 -386, -100 -392 C -108 -382, -116 -376, -128 -374 C -140 -396, -148 -416, -144 -442 C -140 -480, -156 -516, -150 -560 Z';
  return (
    <g>
      <LampRig {...p} back look={{...look, hairStyle: 'short', beard: 'none'}} />
      <g transform={`translate(${x} ${y}) scale(${s}) rotate(${tilt} 0 -430)`} strokeLinejoin="round" strokeLinecap="round">
        <path d={d} fill={hc} stroke={INK} strokeWidth={8} />
        <path d="M 0 -732 C 2 -700, -2 -664, 0 -636 M -30 -698 C -90 -640, -116 -560, -106 -440 M -12 -626 C -48 -560, -56 -470, -46 -396 M 14 -626 C 46 -560, 32 -470, 42 -398 M 34 -698 C 94 -640, 118 -560, 104 -440" fill="none" stroke="#33221A" strokeWidth={5} opacity={0.75} />
        <path d="M -72 -672 C -104 -632, -122 -584, -124 -532 M 66 -676 C 90 -652, 106 -626, 114 -596" fill="none" stroke="#7A5C48" strokeWidth={7} opacity={0.6} />
      </g>
    </g>
  );
};
