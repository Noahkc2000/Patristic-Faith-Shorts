/* THE CAST of "sin": Adam and Eve in their three states. Cards: docs/sin/cards.md (ERA before_abraham; the look is OUR
   CHOICE, confidence C). St Basil's look lives in SinBasil.tsx (another file, another builder).

   THREE STATES (the costume line of the cards):
     'bare'    beats 1 to 14  Genesis 2:25. The rig's plain skin torso and bare arms. It is NEVER seen below the collarbone
                               from the front: every shot covers it with a 2D layer from SinWorld (LeafCover, GrassCover) drawn
                               AFTER the people, or cuts it with the frame. From behind: `back`, grass to the shoulder blades.
     'leaves'  beats 15 to 31 Genesis 3:7. The same body with a covering of fig leaves drawn here, between the body and
                               the arms. They still stand behind the fig bush, trunks or grass from the chest down.
     'tunic'   beats 32, 33   Genesis 3:21. A plain long tunic of pale hide. May stand at full length and may turn.
   A bare or leaf look cannot use `turned=`, cannot take a `stance` and cannot walk (the kilt body has no such drawing):
   film it from the front or from behind, turn the HEAD (`turn`, `pitch`, `aim`), keep the legs out of the picture.

   USE:  <Eve state="bare" {...p} t={t} seed={12} hands={...} />   inside <LampstandStyle people="2027"> (SinStage does that).
   Adam and Eve are honoured: pass `holy` (the reverence guard), never a toothy or goofy face. */
import React from 'react';
import {useVideoConfig} from 'remotion';
import {actingAt, type Cue} from '../engine/FacialActingController';
import type {Look} from '../characters/Person';
import {CharacterStyleContext} from '../characters/Person';
import {LampRig, lampLook, type LampRigProps} from '../engine/Lampstand';
import {FigLeaf} from '../figtree/FigProps';

export const INK = '#1B1611';
export type SinState = 'bare' | 'leaves' | 'tunic';

/* ---------------------------------------------------------------- skin: it NEVER changes hue (light changes brightness only) */
export const ADAM_SKIN = '#A9744A', ADAM_SKIN_SHADE = '#855634';
export const EVE_SKIN = '#B98558', EVE_SKIN_SHADE = '#94643E';
/** pale tan dressed hide (Genesis 3:21): heavy, plain, no fur, no pattern */
export const HIDE = '#BD9C6A', HIDE_SHADE = '#96784C';

/* ---------------------------------------------------------------- the looks */
const adamBase: Look = {skin: ADAM_SKIN, skinShade: ADAM_SKIN_SHADE, robe: HIDE, robeShade: HIDE_SHADE, hair: '#1E1611', hairStyle: 'short', hairLine: 'high',
  beard: 'trimmed', beardCut: 'round', beardColor: '#231914', feet: ADAM_SKIN, barefoot: true,
  face: {eyeShape: 'deep', eyeGap: 47, nose: 'long', brow: 1.18, jaw: 0.55, long: 1.03, smile: 0.35, blush: 0, lines: false, clean: true}};
const eveBase: Look = {skin: EVE_SKIN, skinShade: EVE_SKIN_SHADE, robe: HIDE, robeShade: HIDE_SHADE, hair: '#241812', hairStyle: 'womanLong', hairLen: 1.15,
  beard: 'none', feet: EVE_SKIN, barefoot: true,
  face: {eyeGap: 43, eyeScale: 0.88, nose: 'dot', brow: 0.9, jaw: 0.45, long: 1.08, smile: 0.4, blush: 0.14, lashes: 0.8, lids: 0, lines: false}};
const bare = (l: Look): Look => lampLook({...l, kilt: true, loincloth: true, sleeves: 'bare'} as Look);
const tunic = (l: Look): Look => lampLook({...l, sleeves: 'normal', sleeveColor: HIDE} as Look);
/** Adam, about 30: medium brown skin, thick dark hair, a short full dark beard, broad shoulders */
export const ADAM_BARE = bare(adamBase), ADAM_TUNIC = tunic(adamBase);
/** Eve, about 28: the same skin family a little lighter, long dark centre-parted hair past the shoulders, a calm oval face */
export const EVE_BARE = bare(eveBase), EVE_TUNIC = tunic(eveBase);
export const SIN_LOOKS = {adam: {bare: ADAM_BARE, leaves: ADAM_BARE, tunic: ADAM_TUNIC}, eve: {bare: EVE_BARE, leaves: EVE_BARE, tunic: EVE_TUNIC}} as const;
/** Adam is the broader and a little the taller of the two */
export const ADAM_BODY = {build: 1.06, heightK: 1.03}, EVE_BODY = {build: 0.9, heightK: 0.96};

/* ---------------------------------------------------------------- the rig's own points (use these, never the eye) */
/** How the grown body of 2027 is laid out, in the units of the `scale` a shot passes to the rig (px per unit; a 3D stage gives
    scale = px per metre / 400). Measured on the cast sheet (out/sin/cast): feet at 0, y grows downward. */
export const BODY = {top: -752, eyes: -612, chin: -484, shoulderTop: -458, collar: -402, shoulder: -438, chest: -380, waist: -300, knee: -120, headW: 217};
type PP = {x: number; y: number; scale: number};
/** px: the line of the collarbone of a figure placed at p. A front view before the tunics is cut HERE. `heightK` of the person. */
export const collarY = (p: PP, heightK = 1) => p.y + BODY.collar * p.scale * heightK;
export const shoulderY = (p: PP, heightK = 1) => p.y + BODY.shoulder * p.scale * heightK;
export const eyesY = (p: PP, heightK = 1) => p.y + BODY.eyes * p.scale * heightK;
export const headTopY = (p: PP, heightK = 1) => p.y + BODY.top * p.scale * heightK;

/* ---------------------------------------------------------------- the fig-leaf coverings (Genesis 3:7) */
const h1 = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** Broad fig leaves joined by their own stalks: rough, uneven, some torn, never tailored. Drawn in the rig's own units over the
    body and under the arms. `from`/`to`: rig y of its top and bottom edge; `w`: half width at the top. */
const FigCovering: React.FC<{from: number; to: number; w: number; seed: number; back?: boolean}> = ({from, to, w, seed, back}) => {
  const rows = Math.max(2, Math.round((to - from) / 46)), out: React.ReactNode[] = [];
  // a dark leaf mass under the leaves, so no gap between two leaves ever shows the body
  const wb = w + 16, edge = (k: number) => 9 * Math.sin(k * 2.4 + seed);
  out.push(<path key="base" d={`M ${-w - 4} ${from + 6} Q 0 ${from - 4} ${w + 4} ${from + 6} L ${wb + edge(1)} ${(from + to) / 2} L ${wb - 4 + edge(2)} ${to - 6} Q ${wb / 2} ${to + 12 + edge(3)} 0 ${to + 2} Q ${-wb / 2} ${to + 14 + edge(4)} ${-wb + 4 + edge(5)} ${to - 6} L ${-wb + edge(6)} ${(from + to) / 2} Z`} fill="#2F4A22" stroke={INK} strokeWidth={6} strokeLinejoin="round" />);
  for (let r = rows - 1; r >= 0; r--) {
    const y = from + 26 + (r * (to - from - 30)) / Math.max(1, rows - 1), half = w + 10 + 8 * (r / rows), n = 4 + (r % 2);
    for (let i = 0; i < n; i++) {
      const k = seed * 13 + r * 7 + i, u = n === 1 ? 0.5 : i / (n - 1), x = -half + u * 2 * half + (h1(k) - 0.5) * 16;
      out.push(<FigLeaf key={`${r}-${i}`} x={x} y={y - 34 + (h1(k + 3) - 0.5) * 14} s={0.6 + h1(k + 5) * 0.2} rot={180 + (u - 0.5) * 50 + (h1(k + 7) - 0.5) * 34} tone={(k + (back ? 1 : 0)) % 3 + (h1(k + 9) > 0.7 ? 1 : 0)} outline={3.2} flipX={h1(k + 11) > 0.5} />);
    }
  }
  // the stalks pushed through the next leaf: short pale stitches along the top edge
  for (let i = 0; i < 5; i++) { const x = -w + 8 + (i * (2 * w - 16)) / 4 + (h1(seed + i * 3.1) - 0.5) * 8; out.push(<path key={`s${i}`} d={`M ${x - 7} ${from + 13} l 14 ${4 * (h1(i + seed) - 0.5)}`} stroke="#A8B070" strokeWidth={4} strokeLinecap="round" />); }
  return <g strokeLinejoin="round">{out}</g>;
};
/** where each covering sits on the body (classic rig units, before the grown body's fit) */
const COVER = {adam: {from: -262, to: -112, w: 92}, eve: {from: -398, to: -112, w: 82}};

/* ---------------------------------------------------------------- Eve's hair and the bare shoulder (drawn here, over the rig) */
const mixH = (a: string, b: string, k: number) => { const h = (q: string) => [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16)), A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };
/** EVE'S LONG HAIR. The rig's own long hair ('womanLong', src/characters/WomenHair.tsx, a shared file) is one smooth slab with
    straight sides; the owner's rule is that hair is never a box. So the rig draws only the hair ON the head (hairLen 0.2) and
    the fall is drawn here in the units of BODY: `back` a waved mass behind the body with uneven tips, `front` two locks over
    the slab's straight edges (the picture-left one ends on the shoulder and goes behind it, the picture-right one falls in
    FRONT of the shoulder to the chest), `rear` the fall seen from behind. `rim` 0..1: gold light on the picture-right lock. */
const EveHair: React.FC<{part: 'back' | 'front' | 'rear'; hc: string; ink: number; t?: number; rim?: number; rimColor?: string}> = ({part, hc, ink, t = 0, rim = 0, rimColor = '#E6CC62'}) => {
  const lo = mixH(hc, '#000000', 0.2), hi = mixH(hc, '#FFFFFF', 0.3), dk = mixH(hc, '#000000', 0.4), w = Math.sin(t * 0.8) * 2.2, w2 = Math.sin(t * 0.8 + 1.3) * 2.2;
  if (part === 'back') return (
    <g strokeLinejoin="round" transform="scale(0.86 1)">
      <path d={`M -150 -560 C -198 -520, -164 -470, -186 -420 C -198 -380, -174 -350, ${-166 + w} -316 Q -150 -352 -136 -330 Q -124 -296 ${-110 + w2} -290 Q -96 -330 -80 -318 Q -62 -300 ${-50 + w} -300 Q -30 -330 ${-10 + w2} -294 Q 14 -326 ${40 + w} -302 Q 60 -292 78 -322 Q 96 -288 ${112 + w2} -294 Q 130 -334 ${150 + w} -308 C 176 -350, 200 -390, 188 -430 C 168 -470, 200 -520, 150 -560 Z`} fill={lo} stroke={INK} strokeWidth={ink} />
      <path d={`M -170 -500 C -160 -450, -178 -400, -160 -340 M 168 -505 C 160 -450, 180 -400, 160 -338 M -118 -420 C -124 -380, -112 -350, -116 -312 M 104 -430 C 112 -390, 100 -350, 106 -316`} fill="none" stroke={dk} strokeOpacity={0.6} strokeWidth={ink * 0.5} strokeLinecap="round" />
    </g>
  );
  if (part === 'rear') return (
    <g strokeLinejoin="round">
      {/* the whole fall from behind: filled first with no line across the head, then only its sides and tips are inked */}
      <path d={`M -66 -722 C -120 -712, -160 -650, -168 -574 C -170 -544, -176 -516, -172 -490 C -182 -440, -150 -390, -140 -330 C -134 -300, -124 -280, ${-116 + w} -258 Q -104 -292 -92 -272 Q -82 -240 ${-70 + w2} -234 Q -58 -274 -46 -262 Q -34 -246 ${-24 + w} -244 Q -12 -272 ${0 + w2} -224 Q 14 -266 ${28 + w} -242 Q 40 -236 52 -264 Q 64 -234 ${76 + w2} -238 Q 90 -280 ${116 + w} -256 C 126 -280, 136 -300, 142 -330 C 152 -390, 186 -440, 174 -490 C 176 -516, 170 -544, 168 -574 C 160 -650, 120 -712, 66 -722 Z`} fill={hc} />
      <path d={`M -66 -722 C -120 -712, -160 -650, -168 -574 C -170 -544, -176 -516, -172 -490 C -182 -440, -150 -390, -140 -330 C -134 -300, -124 -280, ${-116 + w} -258 Q -104 -292 -92 -272 Q -82 -240 ${-70 + w2} -234 Q -58 -274 -46 -262 Q -34 -246 ${-24 + w} -244 Q -12 -272 ${0 + w2} -224 Q 14 -266 ${28 + w} -242 Q 40 -236 52 -264 Q 64 -234 ${76 + w2} -238 Q 90 -280 ${116 + w} -256 C 126 -280, 136 -300, 142 -330 C 152 -390, 186 -440, 174 -490 C 176 -516, 170 -544, 168 -574 C 160 -650, 120 -712, 66 -722`} fill="none" stroke={INK} strokeWidth={ink} strokeLinecap="round" />
      <path d={`M -96 -600 C -116 -520, -96 -440, -92 -320 M -40 -590 C -30 -500, -52 -400, -36 -290 M 22 -596 C 36 -500, 12 -410, 24 -290 M 88 -604 C 110 -520, 90 -430, 88 -316`} fill="none" stroke={dk} strokeOpacity={0.55} strokeWidth={ink * 0.5} strokeLinecap="round" />
      <path d={`M -130 -560 C -142 -500, -128 -450, -140 -400 M 128 -566 C 140 -500, 126 -450, 138 -396`} fill="none" stroke={hi} strokeOpacity={0.24} strokeWidth={ink * 0.6} strokeLinecap="round" />
    </g>
  );
  // the two locks start at the parting on top of the head and run down OVER the rig's hair, so the outline of the head's
  // hair is theirs: waved, wider at the cheek, never a straight side
  return (
    <g strokeLinejoin="round">
      <path d={`M -10 -752 C -70 -772, -150 -732, -166 -642 C -176 -582, -160 -542, -176 -492 C -184 -464, -160 -438, -128 -446 C -118 -480, -104 -520, -104 -580 C -104 -640, -96 -722, -10 -752 Z`} fill={hc} stroke={INK} strokeWidth={ink} />
      <path d={`M 10 -752 C 70 -772, 150 -734, 164 -648 C 174 -592, 158 -546, 178 -496 C 186 -456, 166 -390, ${140 + w} -336 C 132 -380, 116 -420, 118 -462 C 120 -510, 102 -540, 104 -590 C 104 -650, 96 -722, 10 -752 Z`} fill={hc} stroke={INK} strokeWidth={ink} />
      <path d={`M -138 -676 C -156 -620, -144 -560, -156 -498 M 136 -684 C 154 -626, 142 -566, 156 -502 M 150 -462 C 154 -420, 146 -392, 140 -366 M -44 -748 C -96 -738, -124 -706, -134 -660 M 44 -748 C 96 -738, 124 -708, 132 -664`} fill="none" stroke={dk} strokeOpacity={0.6} strokeWidth={ink * 0.5} strokeLinecap="round" />
      <path d={`M -62 -734 C -104 -716, -126 -680, -132 -630 M 62 -734 C 104 -716, 126 -682, 132 -632`} fill="none" stroke={hi} strokeOpacity={0.26} strokeWidth={ink * 0.7} strokeLinecap="round" />
      {rim > 0.01 && <path d={`M 118 -738 C 146 -714, 160 -680, 162 -640 M 164 -560 C 176 -530, 180 -498, 174 -462`} fill="none" stroke={rimColor} strokeOpacity={0.8 * rim} strokeWidth={ink * 0.8} strokeLinecap="round" />}
    </g>
  );
};
const lerpH = (a: number, b: number, k: number) => a + (b - a) * k;
/** THE BACK OF ADAM'S HEAD (fresh eyes of draft 4, F12). The rig's own back view of short hair ends in a point in the middle of
    the skull, over a skin-coloured round with the jaw's outline: "a man facing us with a blank face and a cap pulled over his
    eyes". Here the hair covers the whole back of the skull from the crown to the nape and ends there in uneven locks; the
    rig's ears stay at the sides; a dark edge of his beard shows at each jaw corner under the ear; no jaw line is left. In the
    units of BODY, a hair's breadth wider than the rig's head so nothing of that drawing shows round it. */
const AdamRear: React.FC<{hc: string; bc: string; nape: string; ink: number}> = ({hc, bc, nape, ink}) => {
  const lock = mixH(hc, '#8A6242', 0.15), hi = mixH(hc, '#C79A6C', 0.4), n1 = (v: number) => v.toFixed(1);
  // the outline from ear to ear over the crown: soft waves of thick hair, no two the same (the front view has the same waved edge)
  const top = Array.from({length: 61}, (_, i) => { const a = ((-101 + (i * 202) / 60) * Math.PI) / 180, k = 2.5 + 4.2 * Math.abs(Math.sin(a * 2.55 + 0.7 + 0.35 * Math.sin(a * 3))); return `${n1((108.5 + k) * Math.sin(a))} ${n1(-605 - (139.5 + k) * Math.cos(a))}`; }).join(' L ');
  // ... and behind the ears down to the nape, where it ends in locks of uneven length
  const edge = `M ${top} C 106 -558, 97 -536, 87 -516 C 85 -500, 78 -488, 66 -480 Q 60 -486 52 -487 Q 47 -470 34 -462 Q 29 -471 20 -473 Q 13 -460 -1 -455 Q -8 -467 -17 -470 Q -26 -460 -38 -462 Q -43 -473 -50 -483 Q -58 -478 -68 -482 C -80 -490, -87 -501, -88 -516 C -97 -536, -106 -558, -108 -578 Z`;
  // short waved locks that fall away from the whorl at the crown, row under row, each a little different: short thick hair, not combed long hair
  const cx = 12, cy = -692, locks: string[] = [], shine: string[] = [];
  for (let r = 0; r < 5; r++) {
    const R = 14 + r * 33, m = [6, 10, 12, 11, 9][r], wide = [165, 140, 104, 72, 52][r];
    for (let q = 0; q < m; q++) {
      const k = r * 17 + q * 5 + 3, a = ((((q + 0.5 + 0.5 * (r % 2 ? 0.5 : -0.5)) / m) * 2 - 1) * wide + (h1(k) - 0.5) * 9) * (Math.PI / 180), R0 = R + (h1(k + 1) - 0.5) * 12, L = 46 + 16 * h1(k + 2), b = a - 0.42 + 0.22 * h1(k + 4);
      const x0 = cx + Math.sin(a) * R0, y0 = cy + Math.cos(a) * R0, x1 = x0 + Math.sin(b) * L, y1 = y0 + Math.cos(b) * L, w = 7.5 + 4 * h1(k + 3), mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = Math.cos(b), ny = -Math.sin(b);
      if (Math.hypot(x1 / 104, (y1 + 605) / 131) > 1 || Math.hypot(x0 / 104, (y0 + 605) / 131) > 1) continue;
      locks.push(`M ${n1(x0)} ${n1(y0)} Q ${n1(mx + nx * w * 1.5)} ${n1(my + ny * w * 1.5)} ${n1(x1)} ${n1(y1)} Q ${n1(mx - nx * w * 0.5)} ${n1(my - ny * w * 0.5)} ${n1(x0)} ${n1(y0)} Z`);
      if (h1(k + 6) > 0.5) shine.push(`M ${n1(x0 + nx * 3)} ${n1(y0 + ny * 3 + 4)} Q ${n1(mx + nx * w * 0.95)} ${n1(my + ny * w * 0.95)} ${n1(lerpH(mx, x1, 0.55) + nx * 2)} ${n1(lerpH(my, y1, 0.55) + ny * 2)}`);
    }
  }
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      {/* the nape under the locks: it lies over the round's lower line, so no chin is left there */}
      <path d="M -52 -502 L 52 -502 L 50 -468 Q 0 -454 -50 -468 Z" fill={nape} />
      {/* a dark edge of the beard at each jaw corner, close under the ear */}
      {[-1, 1].map((g) => <path key={g} d={`M ${g * 104} -574 C ${g * 115} -566, ${g * 109} -548, ${g * 92} -530 C ${g * 88} -516, ${g * 84} -502, ${g * 72} -494 L ${g * 78} -548 Z`} fill={bc} stroke={INK} strokeWidth={ink} />)}
      <path d={edge} fill={hc} stroke={INK} strokeWidth={ink} />
      <path d={locks.join(' ')} fill={lock} />
      <path d={shine.join(' ')} fill="none" stroke={hi} strokeOpacity={0.42} strokeWidth={ink * 0.42} />
      <path d="M -58 -722 C -42 -734, -26 -739, -12 -740 M 40 -734 C 56 -728, 68 -719, 78 -706" fill="none" stroke={hi} strokeOpacity={0.5} strokeWidth={ink * 0.75} />
      {/* the partings between the locks at the nape */}
      <path d="M 52 -487 C 57 -500, 59 -510, 59 -522 M 20 -473 C 24 -486, 25 -498, 23 -510 M -17 -470 C -20 -484, -20 -496, -18 -508 M -50 -483 C -56 -496, -58 -506, -58 -518" fill="none" stroke={INK} strokeWidth={ink * 0.6} />
    </g>
  );
};
/** THE BARE SHOULDER AS ONE SKIN. With bare arms the rig draws the arm's round end with a full outline on the chest: a doll's
    ball joint (its `shoulderLook: 'joined'` leaves bare sleeves out; a shared file). This covers the part of that outline that
    lies on the body with skin and a soft shade, in the rig's classic units. Drawn after the arms. */
const ShoulderJoin: React.FC<{skin: string; shade: string; build: number; uid: string}> = ({skin, shade, build, uid}) => {
  // The round end of the arm lies ON the chest with its own outline and light edge: the doll's joint. A band along the part
  // of that outline that is inside the body is clamped to the skin's own two tones: "darken" with the skin colour takes the
  // light edge away, "lighten" with the shade colour turns the black line into a soft crease. Lit skin and shaded skin
  // under the band stay as they are, so it is right whichever side the light is on. Nothing above the chest's top line is
  // touched (the clip), so the outer outline stays whole.
  const J = 94 * build, R = 22, arc = (sd: number) => Array.from({length: 13}, (_, i) => { const th = ((30 + i * 8.5) * Math.PI) / 180; return `${(sd * (J - R * Math.sin(th))).toFixed(1)} ${(-405 - R * Math.cos(th)).toFixed(1)}`; }).join(' L ');
  return (
    <g clipPath={`url(#${uid}sc)`}>
      <defs>
        <filter id={`${uid}sj`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation={1.1} /></filter>
        <clipPath id={`${uid}sc`}><rect x={-240} y={-419} width={480} height={90} /></clipPath>
      </defs>
      {(['darken', 'lighten'] as const).map((mode) => (
        <g key={mode} style={{mixBlendMode: mode}} filter={`url(#${uid}sj)`}>
          {[-1, 1].map((sd) => <path key={sd} d={`M ${arc(sd)}`} fill="none" stroke={mode === 'darken' ? skin : shade} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" />)}
        </g>
      ))}
    </g>
  );
};

/* ---------------------------------------------------------------- the two people */
type RigP = Omit<LampRigProps, 'look'> & {state?: SinState; /** 0..1: gold light on the picture-right lock of Eve's hair (the rays' side) */ hairRim?: number};
const Person2: React.FC<RigP & {who: 'adam' | 'eve'}> = ({who, state = 'bare', hairRim = 0, ...p}) => {
  const fit = React.useContext(CharacterStyleContext).proportion?.fit ?? 1, body = who === 'adam' ? ADAM_BODY : EVE_BODY, eve = who === 'eve', front = !p.back;
  // ADAM FROM BEHIND: the rig drops a `headOffset` (only its `headAdd` moves the head), and leans the whole figure over one foot. The shots draw
  // a still neck and shoulders under him, so here the shift he is given really moves his head and the lean is off: head, hair and neck stay together.
  const own = p as {headOffset?: [number, number]; headAdd?: [number, number]}, add: [number, number] = [(own.headAdd?.[0] ?? 0) + (own.headOffset?.[0] ?? 0), (own.headAdd?.[1] ?? 0) + (own.headOffset?.[1] ?? 0)];
  const rearQ = !eve && !front ? ({headAdd: add, weight: false} as object) : {};
  const look0 = SIN_LOOKS[who][state], look = eve ? ({...look0, hairLen: 0.2} as Look) : look0, q = {...body, holy: true, shadow: false, autoPose: false, ...p, ...rearQ} as LampRigProps & {build?: number};
  const x = p.x ?? 0, y = p.y ?? 0, sB = (p.scale ?? 1) * (q.heightK ?? 1), s = sB * fit, c = COVER[who], w = c.w * (q.build ?? 1);
  const tfB = `translate(${x} ${y}) scale(${p.flip ? -sB : sB} ${sB})`, tfC = `translate(${x} ${y}) scale(${p.flip ? -s : s} ${s})`, ink = sB > 1.7 ? 4.4 : 7.5, hc = look0.hair ?? '#241812', headRot = `rotate(${(p.tilt ?? 0).toFixed(2)} 0 -480)`;
  // THE DRAWN HAIR AND THE SHOULDER COVER FOLLOW THE RIG'S ACTING. Before each `acting` cue the rig dips the whole body for
  // 4 frames (about 50 px on a close head) and breathes it; hair that stays where it was opens a gap at the crown. The
  // same frame is worked out here and laid on everything this file draws over the rig.
  const {fps} = useVideoConfig(), sg = p.flip ? -1 : 1;
  const act = p.acting ? actingAt(p.t ?? 0, fps, p.acting as Cue[], {holy: true, facing: sg, seed: p.seed ?? 0}).out : null;
  const follow = act ? `translate(${x} ${(y + act.bodyDy * s).toFixed(2)}) rotate(${act.bodyRot.toFixed(3)}) scale(${act.bodySx.toFixed(4)} ${act.bodySy.toFixed(4)}) translate(${-x} ${-y})` : undefined;
  const headShift = act ? `translate(${(act.headOffset[0] * sg * fit).toFixed(2)} ${(act.headOffset[1] * fit).toFixed(2)})` : '';
  // the rig's own idle sway, head tilt and head shift, for the back of Adam's head (it is laid over the rig's head and has to sit on it exactly)
  const tr = p.t ?? 0, sd = p.seed ?? 0, hx = ((act?.headOffset[0] ?? 0) + add[0]) * sg, hy = (act?.headOffset[1] ?? 0) + add[1];
  const rearTf = `${tfB} rotate(${(Math.sin(tr * 0.35 + sd * 1.7) * 0.7).toFixed(3)}) rotate(${(Math.sin(tr * 0.27 + sd * 2.3) * 1.6 + (p.turn ?? 0) * 3 + (p.tilt ?? 0) + (act?.tilt ?? 0) * sg).toFixed(3)} 0 ${(-430 * fit).toFixed(1)}) translate(${(hx * fit).toFixed(2)} ${(hy * fit).toFixed(2)})`;
  // order: [the hair behind] the body, the leaves ON the body, the arms (an arm lies over the leaves), the shoulder as one skin, [the locks]
  const rig = state !== 'leaves' || p.layer === 'arms' ? <LampRig {...q} look={look} /> : (
    <>
      <LampRig {...q} look={look} layer="body" />
      <g transform={tfC}><FigCovering from={c.from} to={c.to} w={w} seed={who === 'adam' ? 3 : 8} back={!!p.back} /></g>
      {p.layer !== 'body' && <LampRig {...q} look={look} layer="arms" feetHidden />}
    </>
  );
  return (
    <g>
      {eve && front && p.layer !== 'arms' && <g transform={follow}><g transform={`${tfB} translate(4 0) ${headShift} ${headRot}`}><EveHair part="back" hc={hc} ink={ink} t={p.t} /></g></g>}
      {rig}
      {state !== 'tunic' && p.layer !== 'body' && <g transform={follow}><g transform={tfC}><ShoulderJoin skin={look0.skin} shade={look0.skinShade ?? EVE_SKIN_SHADE} build={q.build ?? 1} uid={`${who}${state}`} /></g></g>}
      {!eve && !front && p.layer !== 'arms' && <g transform={follow}><g transform={rearTf}><AdamRear hc={hc} bc={look0.beardColor ?? '#231914'} nape={ADAM_SKIN_SHADE} ink={ink} /></g></g>}
      {eve && p.layer !== 'body' && <g transform={follow}><g transform={`${tfB} translate(${front ? 4 : 0} 0) ${headShift} ${headRot}`}><EveHair part={front ? 'front' : 'rear'} hc={hc} ink={ink} t={p.t} rim={hairRim} /></g></g>}
    </g>
  );
};
/** ADAM. `state`: 'bare' (default) | 'leaves' | 'tunic'. Every other prop is LampRig's. */
export const Adam: React.FC<RigP> = (p) => <Person2 who="adam" {...p} />;
/** EVE. `state`: 'bare' (default) | 'leaves' | 'tunic'. Every other prop is LampRig's. */
export const Eve: React.FC<RigP> = (p) => <Person2 who="eve" {...p} />;

/* ---------------------------------------------------------------- from the picture to the rig's own units */
/** the grown body of 2027 is drawn this many times the classic rig (PROPORTIONS.grown.fit) */
export const FIT = 1.0805;
/** A point of the PICTURE (px) as a `hands` / `elbows` target of the figure placed at p. Use it for a hand that must land on a
    thing drawn elsewhere (the fruit): hands={{l: handAt(p, [x, y], EVE_BODY.heightK), r: ...}}. A flipped figure: negate x. */
export const handAt = (p: PP, at: [number, number], heightK = 1, fit = FIT): [number, number] => [(at[0] - p.x) / (p.scale * fit * heightK), (at[1] - p.y) / (p.scale * fit * heightK)];
/** the other way: a rig point (classic units, as in `hands`) in the picture */
export const rigToPx = (p: PP, r: [number, number], heightK = 1, fit = FIT): [number, number] => [p.x + r[0] * p.scale * fit * heightK, p.y + r[1] * p.scale * fit * heightK];
