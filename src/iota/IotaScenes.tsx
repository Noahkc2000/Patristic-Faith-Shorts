import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import land50 from 'world-atlas/land-50m.json';
import {C, FPS} from '../theme';
import {ramp} from '../lib/anim';
import {Cam, CamKey} from '../components/Cam';
import {uidOf} from '../props/Nature';
import {Person, Look} from '../characters/Person';
import {ATHANASIUS, BISHOP_HIST, CHRIST, EMPEROR, ISRAELITE_MAN, ISRAELITE_WOMAN, ISRAELITE_YOUTH, MONK} from '../characters/cast';
import {Camera3D} from '../lib/camera3d';
import {useSetCamera} from '../sets/SetShot';
import {Dim} from '../sets/SetTests';
import {crowdLook, Flame} from '../moral/MoralProps';
import {GospelHeld} from '../moral/MoralV2Scenes';
import {PalmTree} from '../props/Scenery';
import {Ship} from '../jonah/JonahProps';
import {THEOTOKOS} from '../god/GodProps';
import {Glow, Shade} from '../god2/God2Scenes';
import mouthJson from '../data/iota_mouth.json';

/* "One Letter" — homoousios vs homoiousios (Arius, Nicaea 325, the compromise creeds, St. Jerome, St. Athanasius).
   Teaching devices that repeat so viewers can follow: (1) the two Greek words with the extra iota lit up; (2) the
   Creator/creation LINE diagram (where is the Son — above the line with the Father, or below it with creatures?);
   (3) a real map of the Roman world. Every shot is keyed to the word timings. */
const INK = C.ink;
export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
const pad = (n: number) => String(n).padStart(4, '0');
const lin = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const eo = (x: number) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);

/* ---------- lip sync: only the monk, only in his own shots ---------- */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => {
  let lo = 0, hi = CUES.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < CUES[m].start) hi = m - 1; else if (t >= CUES[m].end) lo = m + 1; else return CUES[m].value;
  }
  return 'X';
};
export const lip = (t: number, _T: Times, who: 'narrator') => (who === 'narrator' ? cueAt(t) : 'X');

/* ---------- the cast (every man has his own face) ---------- */
export const ARIUS: Look = {skin: '#D2A07A', skinShade: '#B5825C', robe: '#5E544A', robeShade: '#463E36', sleeves: 'normal', sleeveColor: '#5E544A',
  himation: '#8E826C', beard: 'medium', beardColor: '#3A3430', hair: '#3A3430', hairStyle: 'short',
  face: {eyeShape: 'almond', eyeGap: 40, nose: 'long', stache: 'thin', hollow: true, brow: 1.2}};
export const JEROME: Look = {skin: '#E2B48C', skinShade: '#C49670', robe: '#5A3E2A', robeShade: '#3F2B1D', sleeves: 'wide', sleeveColor: '#5A3E2A',
  beard: 'long', beardColor: '#E8E4DC', hair: '#E8E4DC', hairStyle: 'baldSides', face: {eyeShape: 'deep', nose: 'hook', stache: 'droop', lines: true, hollow: true}};
export const PIT_MAN: Look = {...ISRAELITE_MAN, head: 'none', hairStyle: 'short', hair: '#3A2A1C', face: {eyeShape: 'round', eyeGap: 44, nose: 'long', stache: 'full'}};
export const ATHAN: Look = {...ATHANASIUS, face: {eyeShape: 'round', eyeGap: 42, nose: 'button', stache: 'full', lines: true}};
const CONSTANTINE: Look = {...EMPEROR, beard: 'none', face: {eyeShape: 'round', eyeGap: 48, nose: 'long', brow: 0.9}};
const CONSTANTIUS: Look = {...EMPEROR, beard: 'none', robe: '#4A2A5E', robeShade: '#341E43', chlamys: '#5B2A6E', hair: '#3A2A1C', face: {eyeShape: 'almond', eyeGap: 44, nose: 'dot'}};
const BISHOPS: Look[] = [
  {...BISHOP_HIST, beardColor: '#D8D2C6', hair: '#D8D2C6', face: {eyeShape: 'deep', nose: 'long', stache: 'full', lines: true}},
  {...BISHOP_HIST, phelonion: '#C9B48A', beard: 'pointed', beardColor: '#4A3A2C', hair: '#4A3A2C', hairStyle: 'short', face: {eyeShape: 'almond', nose: 'hook', stache: 'thin'}},
  {...BISHOP_HIST, phelonion: '#2F4A6A', beard: 'long', beardColor: '#9A9288', face: {eyeShape: 'round', nose: 'button', stache: 'droop', lines: true}},
  {...BISHOP_HIST, phelonion: '#6A4A2A', beard: 'short', beardColor: '#2A2420', hair: '#2A2420', hairStyle: 'short', skin: '#B98A5E', skinShade: '#9A6E48', face: {eyeShape: 'round', nose: 'long', stache: 'full'}},
  {...BISHOP_HIST, phelonion: '#7A1F1F', beard: 'forked', beardColor: '#BDB5AA', face: {eyeShape: 'deep', nose: 'dot', stache: 'droop', hollow: true}},
  {...BISHOP_HIST, phelonion: '#E8DCC0', beard: 'medium', beardColor: '#6A5A4A', hair: '#6A5A4A', face: {eyeShape: 'almond', nose: 'button', stache: 'thin', lines: true}},
];

/* =============================== shared teaching pieces =============================== */
/** Old parchment filling the frame: fibres, stains, faint ruled lines with John 1:1 in Greek uncials, warm candle side light. */
export const Parchment: React.FC<{t: number; text?: number}> = ({t, text = 0.1}) => {
  const id = uidOf();
  const lines = ['ΕΝΑΡΧΗΗΝΟΛΟΓΟΣΚΑΙΟΛΟΓΟΣΗΝ', 'ΠΡΟΣΤΟΝΘΕΟΝΚΑΙΘΕΟΣΗΝΟΛΟΓΟΣ', 'ΟΥΤΟΣΗΝΕΝΑΡΧΗΠΡΟΣΤΟΝΘΕΟΝ', 'ΠΑΝΤΑΔΙΑΥΤΟΥΕΓΕΝΕΤΟΚΑΙ', 'ΧΩΡΙΣΑΥΤΟΥΕΓΕΝΕΤΟΟΥΔΕΕΝ', 'ΟΓΕΓΟΝΕΝΕΝΑΥΤΩΖΩΗΗΝ', 'ΚΑΙΗΖΩΗΗΝΤΟΦΩΣΤΩΝ', 'ΑΝΘΡΩΠΩΝΚΑΙΤΟΦΩΣ'];
  return (
    <g>
      <defs>
        <radialGradient id={`${id}p`} cx="0.35" cy="0.3" r="0.9"><stop offset="0" stopColor="#F4E8CC" /><stop offset="0.6" stopColor="#E6D3AA" /><stop offset="1" stopColor="#B99A66" /></radialGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${id}p)`} />
      {Array.from({length: 60}).map((_, i) => <line key={i} x1={random(`pf${i}`) * 1200 - 60} y1={random(`pg${i}`) * 2000} x2={random(`pf${i}`) * 1200 + 40} y2={random(`pg${i}`) * 2000 + random(`ph${i}`) * 12 - 6} stroke="#B89C6E" strokeWidth={1.4} opacity={0.35} />)}
      {[[220, 1500, 130], [860, 380, 90], [700, 1700, 160]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill="#A8865A" opacity={0.08} />)}
      {lines.map((l, i) => <text key={i} x={80} y={250 + i * 210} fontFamily="'EB Garamond', serif" fontSize={54} letterSpacing={5} fill="#5A3A22" opacity={text}>{l}</text>)}
      <circle cx={-80} cy={200} r={900} fill="#FFD9A0" opacity={0.12 + 0.02 * Math.sin(t * 9)} />
    </g>
  );
};
/** A goose quill held as if writing (no hand: a close insert), nib at (x, y). */
const Quill: React.FC<{x: number; y: number; a?: number; s?: number}> = ({x, y, a = -38, s = 1}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <path d="M 0 0 L 10 -40 L 18 -330 Q 60 -470 30 -620 Q -10 -480 -6 -330 L -2 -40 Z" fill="#F4EEE2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M 6 -40 L 12 -600" stroke="#C9BFA8" strokeWidth={4} />
    {[0, 1, 2, 3, 4, 5].map((k) => <path key={k} d={`M 12 ${-360 - k * 40} L ${40 - k * 2} ${-390 - k * 40}`} stroke="#D9D0BE" strokeWidth={3} />)}
    <path d="M 0 0 L 10 -40 L -2 -40 Z" fill="#2A1C12" />
  </g>
);
/** A Greek word written in iron-gall ink, revealed left → right; `glowIdx` lights one letter in gold. */
const LETTERS = {homo: ['ὁ', 'μ', 'ο', 'ο', 'ύ', 'σ', 'ι', 'ο', 'ς'], homoi: ['ὁ', 'μ', 'ο', 'ι', 'ο', 'ύ', 'σ', 'ι', 'ο', 'ς']};
const ADV: Record<string, number> = {'ὁ': 72, 'μ': 80, 'ο': 70, 'ύ': 68, 'σ': 70, 'ι': 38, 'ς': 58};
const W_LET = 70;
export const GreekWord: React.FC<{x: number; y: number; word: 'homo' | 'homoi'; p?: number; glow?: number; lift?: number; gap?: number; size?: number; col?: string}> = ({x, y, word, p = 1, glow = 0, lift = 0, gap = 0, size = 150, col = '#2A1A10'}) => {
  const L = LETTERS[word];
  const k = size / 150;
  const total = L.reduce((a, ch) => a + ADV[ch] * k, 0) + (word === 'homo' ? gap * 46 * k : 0);
  let cx = x - total / 2;
  const nodes: React.ReactNode[] = [];
  L.forEach((ch, i) => {
    if (word === 'homo' && i === 3 && gap > 0) {      // the place where the iota would go: a soft dotted gap
      nodes.push(<g key="gap" opacity={gap}><rect x={cx + 2 * k} y={y - 96 * k} width={42 * k} height={110 * k} rx={8} fill="none" stroke="#9E2B22" strokeWidth={4} strokeDasharray="8 8" /></g>);
      cx += gap * 46 * k;
    }
    const vis = Math.min(1, Math.max(0, p * L.length - i));
    const isI = word === 'homoi' && i === 3;
    nodes.push(
      <g key={i} opacity={vis} transform={isI ? `translate(0 ${-lift})` : undefined}>
        {isI && glow > 0 && <ellipse cx={cx + ADV[ch] * k / 2} cy={y - 40 * k} rx={60 * k * (1 + glow * 0.5)} ry={90 * k * (1 + glow * 0.5)} fill="#FFD27A" opacity={0.5 * glow} />}
        <text x={cx + ADV[ch] * k / 2} y={y} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={size} fill={isI && glow > 0 ? lin(0, 1, glow) > 0.5 ? '#B8860B' : col : col}>{ch}</text>
      </g>,
    );
    cx += ADV[ch] * k;
  });
  return <g>{nodes}</g>;
};
export const Translit: React.FC<{x: number; y: number; text: string; sub?: string; o?: number; hi?: [number, number]}> = ({x, y, text, sub, o = 1, hi}) => (
  <g opacity={o}>
    <text x={x} y={y} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={54} letterSpacing={4} fill="#5A3A22">
      {hi ? <>{text.slice(0, hi[0])}<tspan fill="#B8231A">{text.slice(hi[0], hi[1])}</tspan>{text.slice(hi[1])}</> : text}
    </text>
    {sub && <text x={x} y={y + 62} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={46} fill="#6A4A2E">{sub}</text>}
  </g>
);

/** A small icon of Christ (bust on gold, rectangular panel — never a disc at the head). */
const SonCard: React.FC<{x: number; y: number; s?: number; t: number; shine?: number; label?: boolean}> = ({x, y, s = 1, t, shine = 0, label = true}) => {
  const id = uidOf();
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {shine > 0 && <ellipse cx={0} cy={0} rx={190 * (1 + shine * 0.2)} ry={230 * (1 + shine * 0.2)} fill="#FFE7A0" opacity={0.35 * shine} />}
      <rect x={-104} y={-134} width={208} height={268} rx={8} fill="#7A4A1E" stroke={INK} strokeWidth={6} />
      <defs><clipPath id={`${id}c`}><rect x={-90} y={-120} width={180} height={240} /></clipPath></defs>
      <rect x={-90} y={-120} width={180} height={240} fill="#D9B04A" />
      <g clipPath={`url(#${id}c)`}><Person look={CHRIST} x={0} y={340} scale={0.5} t={t} seed={61} expression="serene" pose="iconBlessing" hold={{r: <GospelHeld />}} /></g>
      {label && <text x={0} y={190} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={40} fill="#F4E8CC" stroke={INK} strokeWidth={8} paintOrder="stroke">THE SON</text>}
    </g>
  );
};
/** The line between the uncreated God (above) and everything created (below). sonY = where the Son is placed. */
/** The line between the uncreated God (above) and everything made (below) — the channel's diagram for WHO the Son is.
 *  Clear by design (owner 2026-12-03): a title naming whose view it is, big labels on BOTH sides of the line, the Son's card in
 *  its own empty slot (x 720, never on top of other creatures), and one verdict label under the card.
 *  sonY = card centre; raise = gold pedestal under the card (Arius: "the greatest creature"); glory = broad rays behind the card;
 *  bump = the card pushes up against the line and is stopped; lock = the line becomes a solid barrier; verdict = label text. */
export const LineDiagram: React.FC<{t: number; sonY: number; sonShine?: number; lock?: number; wobble?: number; gapMark?: number; father?: number;
  title?: string; titleO?: number; raise?: number; glory?: number; bump?: number; verdict?: string; verdictO?: number; verdictCol?: string; verdictAt?: 'left' | 'between'}> =
  ({t, sonY, sonShine = 0, lock = 0, wobble = 0, gapMark = 0, father = 1, title, titleO = 1, raise = 0, glory = 0, bump = 0, verdict, verdictO = 0, verdictCol = '#FF8A7A', verdictAt = 'left'}) => {
  const id = uidOf();
  const LY = DIAG.LY, SX = DIAG.SX, K = 1.15;
  const cy = sonY - raise * 60 - Math.max(0, Math.sin(Math.min(1, bump) * Math.PI)) * 40;
  return (
    <g>
      <defs>
        <linearGradient id={`${id}u`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A2A10" /><stop offset="1" stopColor="#7A5A22" /></linearGradient>
        <linearGradient id={`${id}d`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C2A3A" /><stop offset="1" stopColor="#0E141C" /></linearGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={LY + 300} fill={`url(#${id}u)`} />
      <rect x={-300} y={LY} width={1680} height={1200} fill={`url(#${id}d)`} />
      {/* above the line: the Father, shown only as light (never as an old man) */}
      <g opacity={father}>
        {Array.from({length: 14}).map((_, i) => {
          const a = (i / 14) * Math.PI * 2 + t * 0.05;
          return <path key={i} d={`M 250 900 L ${250 + Math.cos(a - 0.06) * 280} ${900 + Math.sin(a - 0.06) * 280} L ${250 + Math.cos(a + 0.06) * 280} ${900 + Math.sin(a + 0.06) * 280} Z`} fill="#FFE7A0" opacity={0.12} />;
        })}
        <ellipse cx={250} cy={900} rx={120} ry={108} fill="#FFF1C4" opacity={0.55} />
        <ellipse cx={250} cy={900} rx={58} ry={52} fill="#FFFBEA" opacity={0.9} />
        <text x={250} y={1036} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={36} fill="#FFF1C4" stroke={INK} strokeWidth={7} paintOrder="stroke">THE FATHER</text>
      </g>
      {title && <text x={540} y={752} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={52} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke" opacity={titleO} letterSpacing={3}>{title}</text>}
      {/* created things along the bottom-left (the Son's column on the right stays clear) */}
      <circle cx={95} cy={1590} r={40} fill="#F2C24A" stroke={INK} strokeWidth={5} />
      <path d="M 190 1552 A 38 38 0 1 0 226 1622 A 30 30 0 1 1 190 1552 Z" fill="#E8E4D0" stroke={INK} strokeWidth={5} />
      {[[275, 1545], [300, 1610], [250, 1640]].map(([x, y], i) => <path key={i} d={`M ${x} ${y - 13} L ${x + 4} ${y - 4} L ${x + 13} ${y} L ${x + 4} ${y + 4} L ${x} ${y + 13} L ${x - 4} ${y + 4} L ${x - 13} ${y} L ${x - 4} ${y - 4} Z`} fill="#F4E8B0" />)}
      <g transform="translate(400 1760) scale(0.4)">
        <path d="M -40 -330 Q -260 -420 -300 -200 Q -180 -260 -60 -250 Z M 40 -330 Q 260 -420 300 -200 Q 180 -260 60 -250 Z" fill="#E8E0CC" stroke={INK} strokeWidth={10} />
        <Person look={{...ISRAELITE_YOUTH, robe: '#E8E4DA', robeShade: '#CFC8B8', sleeveColor: '#E8E4DA', hair: '#C99A5A'}} x={0} y={0} scale={0.9} t={t} seed={88} pose="idle" expression="serene" />
      </g>
      <Person look={ISRAELITE_MAN} x={520} y={1760} scale={0.26} t={t} seed={89} pose="idle" lookY={-0.4} />
      <Person look={ISRAELITE_WOMAN} x={585} y={1760} scale={0.24} t={t} seed={90} pose="idle" lookY={-0.4} />
      <g transform="translate(140 1760)"><ellipse cx={0} cy={0} rx={46} ry={30} fill="#F2EEE4" stroke={INK} strokeWidth={5} /><ellipse cx={46} cy={-10} rx={18} ry={14} fill="#3A3430" />{[-28, -10, 18, 32].map((lx) => <rect key={lx} x={lx} y={24} width={7} height={22} fill="#3A3430" />)}</g>
      <g transform="translate(270 1780)"><rect x={-9} y={-80} width={18} height={80} fill="#6A4A2A" stroke={INK} strokeWidth={4} /><circle cx={0} cy={-104} r={48} fill="#5E7D3A" stroke={INK} strokeWidth={5} /></g>
      {/* the two labels that explain the line, one on each side of it */}
      <text x={70} y={LY - 26} fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={42} fill="#F2D27A" stroke={INK} strokeWidth={8} paintOrder="stroke">GOD · UNCREATED</text>
      <text x={70} y={LY + 62} fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={42} fill="#9FB8D0" stroke={INK} strokeWidth={8} paintOrder="stroke">CREATION · MADE</text>
      {/* glory: broad rays fanning UP behind the whole card (never a disc at the head) */}
      {glory > 0 && (
        <g opacity={glory}>
          {Array.from({length: 9}).map((_, i) => {
            const a = -Math.PI / 2 + (i - 4) * 0.22 + Math.sin(t * 0.8 + i) * 0.02;
            return <path key={i} d={`M ${SX} ${cy + 40} L ${SX + Math.cos(a - 0.07) * 380} ${cy + 40 + Math.sin(a - 0.07) * 380} L ${SX + Math.cos(a + 0.07) * 380} ${cy + 40 + Math.sin(a + 0.07) * 380} Z`} fill="#FFE7A0" opacity={0.3} />;
          })}
        </g>
      )}
      {/* the gold pedestal: highest of all creatures, still below the line */}
      {raise > 0 && (
        <g opacity={Math.min(1, raise * 2)}>
          <rect x={SX - 130} y={cy + 178} width={260} height={36} fill="#C9A227" stroke={INK} strokeWidth={5} />
          <rect x={SX - 165} y={cy + 214} width={330} height={36} fill="#B88A1A" stroke={INK} strokeWidth={5} />
        </g>
      )}
      {/* THE LINE (a solid gold barrier when locked) */}
      <rect x={-300} y={LY - 7 - lock * 8} width={1680} height={14 + lock * 16} fill={lock > 0 ? '#E0BE4A' : '#E6D6A8'} />
      {lock > 0 && <rect x={-300} y={LY - 34} width={1680} height={68} fill="#FFE7A0" opacity={0.22 * lock} />}
      {bump > 0 && bump < 1 && <path d={`M ${SX - 80} ${LY + 24} l 22 -14 M ${SX + 80} ${LY + 24} l -22 -14 M ${SX} ${LY + 20} l 0 -18`} stroke="#FFF1C4" strokeWidth={7} strokeLinecap="round" opacity={Math.sin(bump * Math.PI)} />}
      {gapMark > 0 && <line x1={SX - 150} y1={LY + 14} x2={SX - 150} y2={cy - 100} stroke="#E8574A" strokeWidth={6} strokeDasharray="12 10" opacity={gapMark} />}
      <SonCard x={SX + Math.sin(t * 7) * 10 * wobble} y={cy} s={K} t={t} shine={sonShine} />
      {verdict && verdictO > 0 && (
        <text x={verdictAt === 'left' ? 330 : 470} y={verdictAt === 'left' ? 1330 : 826} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={48}
          fill={verdictCol} stroke={INK} strokeWidth={10} paintOrder="stroke" opacity={verdictO}>
          {verdict.split('\n').map((ln, i) => <tspan key={i} x={verdictAt === 'left' ? 330 : 470} dy={i ? 58 : 0}>{ln}</tspan>)}
        </text>
      )}
    </g>
  );
};
export const DIAG = {LY: 1150, SX: 770, ABOVE: 930, BELOW: 1420};

/** The Roman world: real coastlines (Natural Earth 1:50m via world-atlas), old-map colours. */
const landGeo = feature(land50 as never, (land50 as never as {objects: {land: never}}).objects.land) as never;
const proj = geoMercator().center([21.4, 39.5]).scale(2040).translate([540, 1000]);   // Trier (W) to Antioch (E) all in frame
const mapPath = geoPath(proj);
const LAND_D = mapPath(landGeo) ?? '';
export const P = (lon: number, lat: number) => proj([lon, lat]) as [number, number];
export const CITIES: Record<string, [number, number]> = {
  Alexandria: [29.92, 31.2], Nicaea: [29.72, 40.43], Constantinople: [28.98, 41.01], Rome: [12.5, 41.9], Antioch: [36.2, 36.2],
  Trier: [6.64, 49.75], Ariminum: [12.57, 44.06], Sirmium: [19.6, 44.97], Seleucia: [33.93, 36.38], Milan: [9.19, 45.46],
  Jerusalem: [35.21, 31.77], Carthage: [10.32, 36.85], Athens: [23.73, 37.98], Caesarea: [35.48, 38.73],
};
export const RomanMap: React.FC<{t: number; children?: React.ReactNode; labels?: string[]; dim?: number}> = ({t, children, labels = [], dim = 0}) => {
  const id = uidOf();
  return (
    <g>
      <defs><radialGradient id={`${id}s`} cx="0.5" cy="0.45" r="0.8"><stop offset="0" stopColor="#3A5A72" /><stop offset="1" stopColor="#1C2E3E" /></radialGradient></defs>
      <rect x={-300} y={-300} width={1680} height={2520} fill={`url(#${id}s)`} />
      {/* gentle sea ripples so the water is alive */}
      {Array.from({length: 26}).map((_, i) => {
        const x = random(`mx${i}`) * 1080, y = 700 + random(`my${i}`) * 800;
        return <path key={i} d={`M ${x - 18} ${y} q 9 -6 18 0 t 18 0`} stroke="#6A8AA2" strokeWidth={2.5} fill="none" opacity={0.25 + 0.2 * Math.sin(t * 1.4 + i)} />;
      })}
      <path d={LAND_D} fill="#D9C49A" stroke="#6A4E2E" strokeWidth={3} />
      <path d={LAND_D} fill="none" stroke="#B89A6A" strokeWidth={14} opacity={0.25} />
      {dim > 0 && <rect x={-300} y={-300} width={1680} height={2520} fill="#0A0A10" opacity={dim} />}
      {labels.map((n) => {
        const [x, y] = P(...CITIES[n]);
        return (
          <g key={n}>
            <circle cx={x} cy={y} r={12} fill="#5A3A22" stroke="#F4E8CC" strokeWidth={4} />
            <text x={x > 700 ? x - 14 : x + 14} y={n === 'Ariminum' ? y + 44 : y - 12} textAnchor={x > 700 ? 'end' : 'start'} fontFamily="'Cinzel', serif" fontWeight={900} fontSize={40} fill="#3A2614" stroke="#F4E8CC" strokeWidth={8} paintOrder="stroke">{n.toUpperCase()}</text>
          </g>
        );
      })}
      {children}
    </g>
  );
};
const ScrollIcon: React.FC<{x: number; y: number; s?: number; a?: number}> = ({x, y, s = 1, a = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}>
    <rect x={-30} y={-20} width={60} height={40} fill="#F2E6C8" stroke={INK} strokeWidth={4} />
    <rect x={-38} y={-24} width={12} height={48} rx={6} fill="#C9A26A" stroke={INK} strokeWidth={4} />
    <rect x={26} y={-24} width={12} height={48} rx={6} fill="#C9A26A" stroke={INK} strokeWidth={4} />
    {[-8, 2, 12].map((ly) => <line key={ly} x1={-18} x2={18} y1={ly - 4} y2={ly - 4} stroke="#8A6A44" strokeWidth={3} />)}
  </g>
);
const arc = (a: [number, number], b: [number, number], k: number) => {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2 - Math.hypot(b[0] - a[0], b[1] - a[1]) * 0.25;
  const q = (u: number): [number, number] => [(1 - u) ** 2 * a[0] + 2 * (1 - u) * u * mx + u * u * b[0], (1 - u) ** 2 * a[1] + 2 * (1 - u) * u * my + u * u * b[1]];
  const pts = Array.from({length: 24}, (_, i) => q((i / 23) * k));
  return {d: 'M ' + pts.map((p) => p.join(' ')).join(' L '), end: q(k)};
};
const TitleCard: React.FC<{place: string; year: string; o: number}> = ({place, year, o}) => (
  <g opacity={o}>
    <rect x={190} y={1300} width={700} height={150} rx={14} fill="#1B1611" opacity={0.72} />
    <text x={540} y={1370} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={60} fill="#F2D27A" letterSpacing={6}>{place}</text>
    <text x={540} y={1425} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={40} fill="#EFE3C8" letterSpacing={4}>{year}</text>
  </g>
);

/* =============================== the shots =============================== */
/* S1 hook (0–2.5 s): the quill finishes ONE golden iota; pull back: it is the smallest letter on the page */
export const S1: React.FC<ShotProps> = ({t, T}) => {
  const w = lin(0.45, 1, ramp(t, 0, 0.45));   // frame 1 already shows the glowing stroke being written
  const ABC = ['α', 'β', 'γ', 'δ', 'ε', 'ζ', 'η', 'θ', 'ι', 'κ', 'λ', 'μ'];
  const X = (i: number) => 120 + i * 76;
  const keys: CamKey[] = [{t: 0, x: X(8), y: 1020, z: 3.4}, {t: 0.6, z: 3.15, ease: 'sine'}, {t: T.smallest + 0.1, x: 540, y: 1000, z: 1.2, ease: 'expo'}, {t: T.and1, z: 1.14, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Parchment t={t} text={0.06} />
      {/* the Greek alphabet α…μ: the iota takes its place, the smallest letter of all */}
      {ABC.map((ch, i) => i === 8 ? null : <text key={i} x={X(i)} y={1060} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={120} fill="#2A1A10" opacity={ramp(t, 0.7 + i * 0.03, 1.1 + i * 0.03)}>{ch}</text>)}
      <ellipse cx={X(8)} cy={1030} rx={34 + 14 * ramp(t, 0.4, 1.2)} ry={62} fill="#FFD27A" opacity={0.45 + 0.2 * ramp(t, 0, 0.6)} />
      <defs><clipPath id="iota1"><rect x={X(8) - 40} y={1062 - 90 * w} width={80} height={90 * w + 8} /></clipPath></defs>
      <text x={X(8)} y={1060} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={120} fill="#A8780A" clipPath="url(#iota1)">ι</text>
      {/* a wet ink glint on the fresh stroke */}
      <ellipse cx={X(8) + 3} cy={lin(990, 1050, w)} rx={4} ry={7} fill="#FFF4D0" opacity={w < 1 ? 0.9 : Math.max(0, 1 - (t - 0.5) * 2)} />
      <text x={X(8)} y={1150} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={30} fill="#9E2B22" opacity={ramp(t, 1.1, 1.4)}>IOTA</text>
    </Cam>
  );
};
/* S1b (2.5–6.6 s): "it almost changed who Christians believe Jesus is" — a crack races through the gold of an icon of Christ
   and stops just short of His face */
export const S1b: React.FC<ShotProps> = ({t, T}) => {
  const crack = ramp(t, T.and1 + 0.3, T.jesus - 0.1, (x) => 1 - Math.pow(1 - x, 2));
  const pts = [[20, 40], [70, 120], [50, 210], [120, 280], [100, 360], [150, 420]];
  const n = Math.max(1, Math.round(crack * (pts.length - 1)));
  const keys: CamKey[] = [{t: T.and1, x: 540, y: 960, z: 1.05}, {t: T.jesus - 0.1, x: 560, y: 940, z: 1.12, ease: 'sine'}, {t: T.jesus + 0.2, x: 600, y: 900, z: 1.32, ease: 'expo'}, {t: T.listen, z: 1.35, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys} shake={[[T.changed, 5, 0.3]]}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#2A1C12" />
      {/* the icon on a church wall, two candles before it */}
      <rect x={110} y={240} width={860} height={1180} rx={10} fill="#5A3A1E" stroke={INK} strokeWidth={10} />
      <rect x={150} y={280} width={780} height={1100} fill="#D9B04A" />
      {Array.from({length: 40}).map((_, i) => <rect key={i} x={150 + (i % 8) * 97.5} y={280 + Math.floor(i / 8) * 220} width={97.5} height={220} fill="none" stroke="#C99A3A" strokeWidth={1.5} opacity={0.4} />)}
      <Person look={CHRIST} x={560} y={1760} scale={1.25} t={t} seed={61} expression="serene" pose="iconBlessing" hold={{r: <GospelHeld />}} />
      <text x={330} y={420} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={70} fill="#7A1F1F">IC</text>
      <text x={790} y={420} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={70} fill="#7A1F1F">XC</text>
      <g transform="translate(150 280)">
        <path d={'M ' + pts.slice(0, n + 1).map((p) => p.join(' ')).join(' L ')} stroke="#F6DC8A" strokeWidth={14} fill="none" strokeLinejoin="round" />
        <path d={'M ' + pts.slice(0, n + 1).map((p) => p.join(' ')).join(' L ')} stroke="#2A1A10" strokeWidth={6} fill="none" strokeLinejoin="round" />
      </g>
      {[300, 820].map((x, i) => (
        <g key={i}><rect x={x - 10} y={1480} width={20} height={200} fill="#E9C77A" stroke={INK} strokeWidth={4} /><Flame x={x} y={1478} s={0.7} t={t} seed={i} /></g>
      ))}
      <rect x={-200} y={1680} width={1480} height={600} fill="#1A120C" />
      <Shade lights={[{x: 560, y: 900, r: 900}, {x: 300, y: 1450, r: 300}, {x: 820, y: 1450, r: 300}]} dark={0.35} />
    </Cam>
  );
};

/* the storyteller in his cell (Blender cell frames + the rig) — used four times with different framings */
const MonkShot: React.FC<ShotProps & {start: number; frame: {dx: number; dy: number; z: number; z2?: number; r?: number}; expressions: [number, string][]; poses?: [number, string][]; hands?: {l: [number, number]; r: [number, number]}; turn?: number; punch?: number}> = ({t, start, frame, expressions, poses, hands, turn = -0.15, punch}) => {
  const cj = useSetCamera('cell_corner');
  if (!cj) return null;
  const f = Math.min(cj.frames.length - 1, Math.max(0, Math.round((t - start) * FPS) + 30));
  const cam = Camera3D.fromBlender(cj, f);
  const p = cam.placePerson([1.35, 2.15]);
  const cx = p.x + frame.dx, cy = p.y - 560 * p.scale - 110 + frame.dy;
  const keys: CamKey[] = punch !== undefined
    ? [{t: start, x: cx, y: cy, z: frame.z, r: frame.r ?? 0}, {t: punch - 0.08, z: frame.z + 0.04, ease: 'sine'}, {t: punch + 0.18, y: cy - 40, z: frame.z2 ?? frame.z + 0.25, ease: 'expo'}, {t: start + 4, z: (frame.z2 ?? frame.z + 0.25) + 0.03, ease: 'sine'}]
    : [{t: start, x: cx, y: cy, z: frame.z, r: frame.r ?? 0}, {t: start + 3, x: cx + 10, z: frame.z2 ?? frame.z + 0.06, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys} shake={punch !== undefined ? [[punch, 6, 0.25]] : []}>
      <foreignObject x={0} y={0} width={1080} height={1920}><Img src={staticFile(`sets/cell_corner/bg/${pad(f + 1)}.png`)} style={{width: 1080, height: 1920, display: 'block'}} /></foreignObject>
      <Glow x={p.x + 160} y={p.y - 520 * p.scale} r={520 * p.scale} o={0.5} />
      <Dim id="iomonk" k={0.9}>
        <Person look={MONK} x={p.x} y={p.y} scale={p.scale} t={t} seed={21} viseme={lip(t, {}, 'narrator')} turn={turn} lookX={turn} lookY={0}
          expressions={expressions as never} poses={poses as never} hands={hands} />
      </Dim>
    </Cam>
  );
};
export const S2: React.FC<ShotProps> = ({t, T}) => (
  <MonkShot t={t} T={T} start={T.listen} frame={{dx: 60, dy: -40, z: 1.7, z2: 1.78}} expressions={[[-1, 'curious']]} hands={{l: [-120, -330], r: [96, -640]}} turn={0.2} />
);
/* S3 (7.6–11 s): the two words written one under the other */
export const S3: React.FC<ShotProps> = ({t, T}) => {
  const p1 = ramp(t, T.homo1 - 0.1, T.homo1 + 0.9), p2 = ramp(t, T.homoi1 - 0.1, T.homoi1 + 1.0);
  const quillAt = t < T.homoi1 - 0.1 ? {x: lin(220, 860, p1), y: 880} : {x: lin(200, 880, p2), y: 1240};
  return (
    <Cam t={t} keys={[{t: T.homo1, x: 540, y: 1020, z: 1.05}, {t: T.hear, x: 540, y: 1040, z: 1.12, ease: 'sine'}]}>
      <Parchment t={t} />
      <GreekWord x={540} y={880} word="homo" p={p1} />
      <Translit x={540} y={960} text="HOMOOUSIOS" o={ramp(t, T.homo1 + 0.5, T.homo1 + 0.9)} />
      <GreekWord x={540} y={1240} word="homoi" p={p2} />
      <Translit x={540} y={1320} text="HOMOIOUSIOS" o={ramp(t, T.homoi1 + 0.5, T.homoi1 + 0.9)} />
      {(p1 < 1 || (p2 > 0 && p2 < 1)) && <Quill x={quillAt.x} y={quillAt.y + Math.sin(t * 40) * 6} s={0.8} />}
    </Cam>
  );
};
/* S4 (11–14 s): "Hear the difference? One tiny I." — line the words up, the extra iota lights and lifts, the gap shows */
export const S4: React.FC<ShotProps> = ({t, T}) => {
  const g = ramp(t, T.hear + 0.2, T.diff + 0.4), lift = ramp(t, T.tiny, T.i + 0.2) * 40;
  const big = ramp(t, T.i, T.i + 0.35, eo);
  const keys: CamKey[] = [{t: T.hear, x: 540, y: 1060, z: 1.0}, {t: T.tiny - 0.1, x: 520, y: 1040, z: 1.1, ease: 'sine'}, {t: T.i + 0.2, x: 520, y: 1040, z: 1.32, ease: 'expo'}, {t: T.in300, z: 1.36, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <Parchment t={t} text={0.12} />
      <GreekWord x={540} y={880} word="homo" gap={g} />
      <Translit x={540} y={960} text="HOMOOUSIOS" sub="“same essence”" o={1 - big * 0.6} />
      <GreekWord x={540} y={1240} word="homoi" glow={g} lift={lift} />
      <Translit x={540} y={1320} text="HOMOIOUSIOS" hi={[4, 5]} sub="“similar essence”" o={1 - big * 0.6} />
      {big > 0 && <text x={466} y={1180 - lift} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={46} fill="#B8231A" opacity={big}>IOTA</text>}
    </Cam>
  );
};
/* S5 (14–15.1 s): Alexandria, AD 300s — the harbour and the Pharos lighthouse */
const Alexandria: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  return (
    <g>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#6AA8D8" /><stop offset="0.7" stopColor="#F2E2C0" /><stop offset="1" stopColor="#F6E8CC" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={1380} fill={`url(#${id}s)`} />
      {[[200, 300, 50], [760, 220, 40]].map(([x, y, r], i) => <g key={i} transform={`translate(${((x + t * 12) % 1300) - 100} ${y})`}>{[[0, 0, 1], [60, 10, 0.8], [-55, 14, 0.7]].map(([dx, dy, k], j) => <circle key={j} cx={dx} cy={dy} r={r * k} fill="#FFFFFF" />)}</g>)}
      {/* the Pharos: square base, octagonal middle, round top with the fire */}
      <g transform="translate(820 1180)">
        <rect x={-90} y={-330} width={180} height={330} fill="#E8DCC4" stroke={INK} strokeWidth={6} />
        {[0, 1, 2, 3].map((k) => <rect key={k} x={-60} y={-300 + k * 70} width={18} height={30} fill="#5A4A3A" />)}
        <path d="M -62 -330 L -50 -520 L 50 -520 L 62 -330 Z" fill="#DCCFB4" stroke={INK} strokeWidth={6} />
        <rect x={-34} y={-610} width={68} height={90} fill="#D2C4A6" stroke={INK} strokeWidth={6} />
        <Flame x={0} y={-612} s={0.9} t={t} />
      </g>
      {/* the city: flat roofs, a colonnade, a temple front, palms */}
      <path d="M -200 1180 L -200 1010 L 60 1010 L 60 960 L 200 960 L 200 1030 L 360 1030 L 360 980 L 520 980 L 520 1060 L 620 1060 L 620 1180 Z" fill="#E2D2B2" stroke={INK} strokeWidth={5} />
      {Array.from({length: 7}).map((_, i) => <rect key={i} x={220 + i * 40} y={1060} width={14} height={120} fill="#F2E8D4" stroke={INK} strokeWidth={3} />)}
      <path d="M 200 1060 L 500 1060 L 350 1000 Z" fill="#EADFC8" stroke={INK} strokeWidth={4} />
      {/* the harbour */}
      <rect x={-200} y={1180} width={1480} height={1100} fill="#2E6E8E" />
      {Array.from({length: 18}).map((_, i) => <path key={i} d={`M ${random(`hx${i}`) * 1080} ${1220 + random(`hy${i}`) * 600} q 14 -8 28 0 t 28 0`} stroke="#9FD0E6" strokeWidth={3} fill="none" opacity={0.5 + 0.3 * Math.sin(t * 2 + i)} />)}
      <Ship x={300 + t * 6 - 84} y={1360} s={0.55} t={t} water={0.45} waterColor="#2E6E8E" />
      <PalmTree x={60} y={1190} s={0.9} t={t} seed={1} />
      <PalmTree x={600} y={1190} s={0.7} t={t} seed={2} />
    </g>
  );
};
export const S5: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.in300, x: 540, y: 1000, z: 1.0}, {t: T.priest, x: 600, y: 1010, z: 1.06, ease: 'sine'}]}>
    <Alexandria t={t} />
    <TitleCard place="ALEXANDRIA" year="AD 300s" o={ramp(t, T.in300 + 0.05, T.in300 + 0.25)} />
  </Cam>
);
/* S6 (15.1–16.4 s): the priest Arius teaching in a portico; listeners */
export const S6: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.priest, x: 540, y: 1180, z: 1.15}, {t: T.arius - 0.05, z: 1.18, ease: 'sine'}, {t: T.arius + 0.25, x: 470, y: 1060, z: 1.45, ease: 'expo'}, {t: T.taught, z: 1.48, ease: 'sine'}]}>
    <Alexandria t={t} />
    <rect x={-200} y={-200} width={1480} height={2400} fill="#000" opacity={0.08} />
    {/* portico columns (foreground frame) */}
    {[40, 1000].map((x) => <g key={x}><rect x={x - 44} y={500} width={88} height={1500} fill="#EFE4CC" stroke={INK} strokeWidth={6} /><rect x={x - 60} y={470} width={120} height={40} fill="#E2D6BC" stroke={INK} strokeWidth={6} /></g>)}
    <rect x={-200} y={420} width={1480} height={60} fill="#E2D6BC" stroke={INK} strokeWidth={6} />
    <rect x={-200} y={1700} width={1480} height={500} fill="#CDBB98" />
    <Person look={ARIUS} x={430} y={1820} scale={0.95} t={t} seed={171} build={0.88} turn={0.35} lookX={0.5} lookY={0.05} expression="stern" poses={[[-1, 'idle'], [T.priest + 0.2, 'explain']]} />
    <Person look={{...ISRAELITE_YOUTH, robe: '#7A5A3A', robeShade: '#5E442C', sleeveColor: '#7A5A3A', hair: '#2A1E16'}} x={830} y={1900} scale={0.9} t={t} seed={172} turn={-0.5} lookX={-0.6} lookY={-0.1} pose="idle" expression="curious" />
    <Person look={{...ISRAELITE_MAN, robe: '#8A6A4A', robeShade: '#6A5038'}} x={700} y={1960} scale={0.95} t={t + 1} seed={173} turn={-0.4} lookX={-0.5} pose="idle" expression="neutral" back />
  </Cam>
);
/* S7 (16.4–21 s): Arius' idea on the line diagram: the Son made, glorious — but placed below the line, with creatures */
export const S7: React.FC<ShotProps> = ({t, T}) => {
  const drop = ramp(t, T.created - 0.1, T.created + 0.45, eo);
  const gl = ramp(t, T.glorious - 0.05, T.glorious + 0.35);
  const ng = ramp(t, T.notGod, T.notGod + 0.3);
  const keys: CamKey[] = [{t: T.taught, x: 540, y: 1000, z: 1.0}, {t: T.created, x: 540, y: 1010, z: 1.02, ease: 'sine'}, {t: T.notGod - 0.05, x: 540, y: 1030, z: 1.03, ease: 'sine'}, {t: T.notGod + 0.2, x: 545, y: 1050, z: 1.08, ease: 'expo'}, {t: T.in325, z: 1.09, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys} shake={[[T.notGod + 0.08, 6, 0.3]]}>
      <LineDiagram t={t} sonY={lin(DIAG.ABOVE, DIAG.BELOW, drop)} title="ARIUS TAUGHT:" raise={gl} glory={gl * (1 - 0.7 * ng)} bump={ramp(t, T.notGod - 0.25, T.notGod + 0.2)} lock={ng}
        verdict={ng > 0 ? '✕ NOT GOD' : 'THE GREATEST\nCREATURE'} verdictO={ng > 0 ? ng : gl} verdictCol={ng > 0 ? '#FF7A6A' : '#F2D27A'} />
    </Cam>
  );
};
/* S8 (21–22.1 s): Nicaea, AD 325 — the lake, the city walls, the imperial hall */
const NicaeaExt: React.FC<{t: number}> = ({t}) => {
  const id = uidOf();
  return (
    <g>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#7AB4E0" /><stop offset="1" stopColor="#EAF2F2" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={1300} fill={`url(#${id}s)`} />
      <path d="M -200 980 Q 100 820 400 900 Q 700 800 1280 940 L 1280 1100 L -200 1100 Z" fill="#8FA88A" />
      <path d="M -200 1040 Q 300 960 700 1010 Q 1000 980 1280 1020 L 1280 1100 L -200 1100 Z" fill="#7A9A6E" />
      <rect x={-200} y={1100} width={1480} height={300} fill="#5E8EAE" />
      {Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${random(`lx${i}`) * 1080} ${1130 + random(`ly${i}`) * 240} q 12 -6 24 0 t 24 0`} stroke="#B8DCEC" strokeWidth={3} fill="none" opacity={0.4 + 0.3 * Math.sin(t * 2 + i)} />)}
      {/* city walls with towers along the shore, the palace hall with its gabled roof */}
      <rect x={-200} y={1400} width={1480} height={900} fill="#CDB892" />
      <path d={`M -200 1520 ${Array.from({length: 14}).map((_, i) => `L ${-200 + i * 110} 1440 L ${-160 + i * 110} 1440 L ${-160 + i * 110} 1470 L ${-90 + i * 110} 1470 L ${-90 + i * 110} 1440`).join(' ')} L 1280 1440 L 1280 1520 Z`} fill="#BFA77E" stroke={INK} strokeWidth={5} />
      {[60, 420, 800].map((x) => <rect key={x} x={x} y={1380} width={90} height={140} fill="#B39A70" stroke={INK} strokeWidth={5} />)}
      <path d="M 260 1440 L 260 1250 L 840 1250 L 840 1440 Z" fill="#E8DCC4" stroke={INK} strokeWidth={6} />
      <path d="M 230 1255 L 550 1110 L 870 1255 Z" fill="#B0563A" stroke={INK} strokeWidth={6} />
      {Array.from({length: 6}).map((_, i) => <path key={i} d={`M ${310 + i * 90} 1420 L ${310 + i * 90} 1320 Q ${345 + i * 90} 1280 ${380 + i * 90} 1320 L ${380 + i * 90} 1420 Z`} fill="#4A3A2C" />)}
    </g>
  );
};
export const S8: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.in325, x: 540, y: 1160, z: 1.0}, {t: T.church, x: 540, y: 1230, z: 1.1, ease: 'sine'}]}>
    <NicaeaExt t={t} />
    <TitleCard place="NICAEA" year="AD 325" o={ramp(t, T.in325 + 0.05, T.in325 + 0.25)} />
  </Cam>
);
/* S9 (22.1–24.9 s): the Council — bishops on benches both sides, the Gospel enthroned in the middle, Constantine on a low seat;
   the confession is written on a scroll */
const Council: React.FC<{t: number; T: Times; raise?: number}> = ({t, T, raise = 0}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#3A2A1C" />
    {/* apse wall, windows over the lake, columns */}
    <path d="M -200 1300 L -200 600 Q 540 120 1280 600 L 1280 1300 Z" fill="#6A5038" />
    {[200, 540, 880].map((x) => <g key={x}><path d={`M ${x - 60} 820 L ${x - 60} 640 Q ${x} 560 ${x + 60} 640 L ${x + 60} 820 Z`} fill="#9FC6DA" stroke={INK} strokeWidth={6} /><line x1={x} y1={580} x2={x} y2={820} stroke={INK} strokeWidth={4} /></g>)}
    {[40, 370, 710, 1040].map((x) => <rect key={x} x={x - 30} y={560} width={60} height={760} fill="#C9B48A" stroke={INK} strokeWidth={5} />)}
    {Array.from({length: 5}).map((_, i) => <g key={i} transform={`translate(${140 + i * 200} 520)`}><line x1={0} y1={-200} x2={0} y2={0} stroke="#8A6A2A" strokeWidth={3} /><ellipse cx={0} cy={10} rx={30} ry={12} fill="#C99A3A" stroke={INK} strokeWidth={3} /><Flame x={0} y={4} s={0.3} t={t} seed={i} /></g>)}
    <rect x={-200} y={1300} width={1480} height={900} fill="#8A7458" />
    {Array.from({length: 8}).map((_, i) => <line key={i} x1={-200} x2={1280} y1={1340 + i * 70} y2={1340 + i * 70} stroke="#7A6448" strokeWidth={3} />)}
    {/* the Gospel book enthroned on a seat in the centre */}
    <g transform="translate(540 1430)">
      <rect x={-90} y={-60} width={180} height={140} fill="#C9A24A" stroke={INK} strokeWidth={6} />
      <rect x={-110} y={-200} width={220} height={150} rx={10} fill="#C9A24A" stroke={INK} strokeWidth={6} />
      <rect x={-54} y={-128} width={108} height={70} fill="#7A1F1F" stroke={INK} strokeWidth={5} />
      <path d="M 0 -122 L 0 -64 M -20 -100 L 20 -100" stroke="#E0BE4A" strokeWidth={6} />
    </g>
    {/* bishops seated on benches, both sides, two rows (rear row smaller) */}
    {[0, 1].map((row) => [0, 1, 2].map((k) => [-1, 1].map((sd) => {
      const i = row * 6 + k * 2 + (sd > 0 ? 1 : 0);
      const x = 540 + sd * (190 + k * 120 + row * 40), y = 1460 - row * 110, s = 0.42 - row * 0.08;
      return <Person key={`${row}${k}${sd}`} look={BISHOPS[i % 6]} x={x} y={y} scale={s} t={t + i} seed={180 + i} hideBelow turn={-sd * 0.5} lookX={-sd * 0.4} lookY={0.1}
        expression={i % 3 === 0 ? 'serene' : 'neutral'} pose={i === 2 ? 'explain' : 'idle'} />;
    })))}
    {/* Constantine on a low gilded stool to the side (Eusebius, Life of Constantine III.10) */}
    <rect x={850} y={1560} width={140} height={60} fill="#C9A24A" stroke={INK} strokeWidth={5} />
    <Person look={CONSTANTINE} x={920} y={1700} scale={0.5} t={t} seed={190} turn={-0.5} lookX={-0.5} hideBelow pose="idle" expression="neutral" />
    {/* the presiding bishop raises the written confession */}
    <Person look={BISHOPS[0]} x={330} y={1820} scale={0.62} t={t} seed={191} turn={0.35} lookX={0.4} lookY={-0.2} expression="serene"
      hands={raise > 0 ? {l: [-120, -330], r: [lin(150, 200, raise), lin(-420, -700, raise)]} : undefined}
      hold={raise > 0 ? {r: <ScrollIcon x={0} y={-60} s={3.2} a={-8} />} : undefined} />
  </g>
);
export const S9: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.church, x: 540, y: 1200, z: 1.0}, {t: T.oneWord - 0.1, x: 520, y: 1260, z: 1.08, ease: 'sine'}, {t: T.oneWord + 0.4, x: 420, y: 1300, z: 1.45, ease: 'cubic'}, {t: T.homo2, z: 1.5, ease: 'sine'}]}>
    <Council t={t} T={T} raise={ramp(t, T.oneWord - 0.2, T.oneWord + 0.4)} />
  </Cam>
);
/* S10 (24.9–26.3 s): the word of Nicaea on the scroll */
export const S10: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.homo2, x: 540, y: 1000, z: 1.2}, {t: T.same, x: 540, y: 990, z: 1.28, ease: 'sine'}]}>
    <Parchment t={t} text={0.12} />
    <GreekWord x={540} y={1000} word="homo" p={ramp(t, T.homo2 - 0.1, T.homo2 + 0.7)} />
    <Translit x={540} y={1080} text="HOMOOUSIOS" sub="“of one essence”" o={ramp(t, T.homo2 + 0.3, T.homo2 + 0.6)} />
    <text x={540} y={1300} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={36} fill="#7A5A3A" opacity={0.8}>COUNCIL OF NICAEA · 325</text>
  </Cam>
);
/* S11 (26.3–28.6 s): "the same essence as the Father" — Light from Light (the Creed): a lamp lit from a lamp is the SAME fire */
const LampLight: React.FC<{x: number; y: number; t: number; lit: number; seed?: number}> = ({x, y, t, lit, seed = 0}) => (
  <g transform={`translate(${x} ${y})`}>
    <ellipse cx={0} cy={6} rx={150} ry={22} fill="#000" opacity={0.35} />
    {/* ring handle, round body, the nozzle with its wick */}
    <path d="M -120 -40 Q -170 -60 -160 -100 Q -150 -130 -118 -110" fill="none" stroke={INK} strokeWidth={22} strokeLinecap="round" />
    <path d="M -120 -40 Q -170 -60 -160 -100 Q -150 -130 -118 -110" fill="none" stroke="#B5643A" strokeWidth={12} strokeLinecap="round" />
    <path d="M 40 -70 L 150 -58 Q 178 -50 168 -28 Q 158 -8 130 -12 L 40 -6 Z" fill="#B5643A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={0} cy={-36} rx={130} ry={44} fill="#B5643A" stroke={INK} strokeWidth={6} />
    <ellipse cx={0} cy={-54} rx={86} ry={20} fill="#9A5230" stroke={INK} strokeWidth={4} />
    <circle cx={-10} cy={-54} r={9} fill="#2A140A" />
    <path d="M -70 -20 Q 0 -4 70 -20" stroke="#D07A4A" strokeWidth={5} fill="none" opacity={0.7} />
    <circle cx={152} cy={-46} r={7} fill="#3A2A20" />
    <Flame x={154} y={-50} s={1.25} t={t} seed={seed} o={lit} />
  </g>
);
export const S11: React.FC<ShotProps> = ({t, T}) => {
  const lit2 = ramp(t, T.same + 0.15, T.essence + 0.45);
  return (
    <Cam t={t} keys={[{t: T.same, x: 540, y: 1100, z: 1.0}, {t: T.fully, x: 540, y: 1080, z: 1.1, ease: 'sine'}]}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#1E140C" />
      <Glow x={354} y={1220} r={520} o={0.85} />
      <Glow x={834} y={1220} r={520 * Math.max(0.01, lit2)} o={0.85} />
      <rect x={-200} y={1300} width={1480} height={900} fill="#3A2A1C" />
      <LampLight x={200} y={1300} t={t} lit={1} seed={1} />
      <LampLight x={680} y={1300} t={t} lit={lit2} seed={4} />
      {/* the flame passes from the first lamp to the second: the same fire */}
      {lit2 > 0.02 && lit2 < 0.98 && <Flame x={lin(354, 834, lit2)} y={1250 - Math.sin(lit2 * Math.PI) * 160} s={0.6} t={t} seed={7} />}
      <text x={260} y={1440} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={40} fill="#F4E8CC">THE FATHER</text>
      <text x={740} y={1440} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={40} fill="#F4E8CC" opacity={lit2}>THE SON</text>
      <text x={540} y={1010} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={72} fill="#FFE7A8" opacity={ramp(t, T.essence, T.essence + 0.3)}>“Light from Light”</text>
      <text x={540} y={1070} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={32} fill="#C9B48A" opacity={ramp(t, T.essence, T.essence + 0.3)}>THE NICENE CREED</text>
      <text x={540} y={1560} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={46} fill="#FFD93B" opacity={ramp(t, T.father, T.father + 0.25)}>THE SAME FIRE</text>
    </Cam>
  );
};
/* S12 (28.6–29.9 s): "fully God" — the Son rises above the line, beside the Father */
export const S12: React.FC<ShotProps> = ({t, T}) => {
  const up = ramp(t, T.fully - 0.15, T.fully + 0.45, eo);
  return (
    <Cam t={t} keys={[{t: T.fully, x: 540, y: 1000, z: 1.02}, {t: T.then, x: 545, y: 980, z: 1.07, ease: 'sine'}]}>
      <LineDiagram t={t} sonY={lin(DIAG.BELOW, DIAG.ABOVE, up)} sonShine={up} title="NICAEA:" glory={up * 0.6} verdict="✓ FULLY GOD" verdictAt="between" verdictO={ramp(t, T.fully + 0.2, T.fully + 0.45)} verdictCol="#8EE68A" />
    </Cam>
  );
};
/* S13 (29.9–32.1 s): compromise creeds spread from the councils of Sirmium, Antioch, Ariminum and Seleucia (357–359) */
export const S13: React.FC<ShotProps> = ({t, T}) => {
  const from = ['Sirmium', 'Antioch', 'Ariminum', 'Seleucia'];
  const to = ['Rome', 'Alexandria', 'Carthage', 'Constantinople', 'Athens', 'Milan', 'Jerusalem', 'Trier'];
  return (
    <Cam t={t} keys={[{t: T.then, x: 560, y: 1000, z: 1.1}, {t: T.homoi2, x: 540, y: 1010, z: 1.0, ease: 'sine'}]}>
      <RomanMap t={t} labels={[...from]}>
        {from.map((f, i) => to.slice(i * 2, i * 2 + 2).concat(to[(i * 3 + 5) % to.length]).map((d, j) => {
          const k = ramp(t, T.compromise + i * 0.18 + j * 0.12, T.spread + 0.4 + i * 0.18 + j * 0.12);
          if (k <= 0) return null;
          const a = arc(P(...CITIES[f]), P(...CITIES[d]), k);
          return <g key={`${i}${j}`}><path d={a.d} stroke="#F2E6C8" strokeWidth={4} strokeDasharray="10 8" fill="none" opacity={0.8} /><ScrollIcon x={a.end[0]} y={a.end[1]} s={0.95} /></g>;
        }))}
      </RomanMap>
    </Cam>
  );
};
/* S14 (32.1–33.6 s): the compromise word */
export const S14: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.homoi2, x: 540, y: 1020, z: 1.25}, {t: T.notSame, x: 540, y: 1010, z: 1.32, ease: 'sine'}]}>
    <Parchment t={t} text={0.12} />
    <GreekWord x={540} y={1000} word="homoi" p={ramp(t, T.homoi2 - 0.1, T.homoi2 + 0.7)} glow={ramp(t, T.homoi2 + 0.6, T.homoi2 + 1.0)} />
    <Translit x={540} y={1080} text="HOMOIOUSIOS" hi={[4, 5]} sub="“of similar essence”" o={ramp(t, T.homoi2 + 0.3, T.homoi2 + 0.6)} />
  </Cam>
);
/* S15 (33.6–36.4 s): "not the same essence, just similar" — a gold solidus and a gilded copy: same look, different stuff */
const Solidus: React.FC<{x: number; y: number; t: number; scratch?: number; fake?: boolean}> = ({x, y, t, scratch = 0, fake}) => (
  <g transform={`translate(${x} ${y})`}>
    <circle cx={0} cy={10} r={190} fill="#000" opacity={0.25} />
    <circle cx={0} cy={0} r={190} fill="#D9A93A" stroke="#7A5A1A" strokeWidth={10} />
    <circle cx={0} cy={0} r={160} fill="none" stroke="#B88A2A" strokeWidth={5} strokeDasharray="4 8" />
    {/* emperor's profile bust with a diadem */}
    <path d="M -40 110 Q -90 40 -60 -30 Q -40 -110 30 -100 Q 80 -80 70 -20 L 90 10 L 66 20 Q 70 60 40 70 L 50 110 Z" fill="#C9962E" stroke="#7A5A1A" strokeWidth={6} />
    <path d="M -50 -60 Q 10 -100 70 -60" stroke="#F2D27A" strokeWidth={8} fill="none" />
    <path d={`M -120 -140 A 180 180 0 0 1 120 -140`} fill="none" stroke="none" />
    {fake && scratch > 0 && (
      <g>
        <path d={`M ${-110} ${-30} L ${-110 + 220 * scratch} ${40 * scratch - 30}`} stroke="#7C8086" strokeWidth={34} strokeLinecap="round" />
        <path d={`M ${-110} ${-30} L ${-110 + 220 * scratch} ${40 * scratch - 30}`} stroke="#9AA0A6" strokeWidth={14} strokeLinecap="round" />
      </g>
    )}
    <ellipse cx={-70} cy={-90} rx={40} ry={18} fill="#FFF1C4" opacity={0.35 + 0.1 * Math.sin(t * 2)} transform="rotate(-30 -70 -90)" />
  </g>
);
/** One coin, face on; `split` cuts it across the middle and pulls the halves apart to show what it is made of inside. */
const CutCoin: React.FC<{x: number; y: number; t: number; split: number; core: string; skin?: boolean}> = ({x, y, t, split, core, skin}) => {
  const R = 160, gap = split * 46, th = 34;
  const id = uidOf();
  const face = (
    <g>
      <circle cx={0} cy={0} r={R} fill="#D9A93A" stroke="#7A5A1A" strokeWidth={10} />
      <circle cx={0} cy={0} r={R - 28} fill="none" stroke="#B88A2A" strokeWidth={5} strokeDasharray="4 8" />
      <path d="M -38 96 Q -82 34 -54 -26 Q -36 -98 26 -90 Q 72 -72 62 -18 L 80 9 L 58 18 Q 62 54 36 62 L 44 96 Z" fill="#C9962E" stroke="#7A5A1A" strokeWidth={6} />
      <path d="M -46 -54 Q 8 -90 62 -54" stroke="#F2D27A" strokeWidth={8} fill="none" />
      <ellipse cx={-62} cy={-82} rx={36} ry={16} fill="#FFF1C4" opacity={0.35 + 0.1 * Math.sin(t * 2)} transform="rotate(-30 -62 -82)" />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx={0} cy={R + 18 + gap} rx={R * 0.9} ry={14} fill="#000" opacity={0.3} />
      <defs>
        <clipPath id={`${id}t`}><rect x={-R - 12} y={-R - 12} width={2 * R + 24} height={R + 12} /></clipPath>
        <clipPath id={`${id}b`}><rect x={-R - 12} y={0} width={2 * R + 24} height={R + 12} /></clipPath>
      </defs>
      {/* the cut face: what the coin is made of, all the way across */}
      {split > 0.02 && (
        <g>
          <rect x={-R + 4} y={-gap} width={2 * R - 8} height={2 * gap} fill={core} stroke={INK} strokeWidth={6} />
          {skin && <rect x={-R + 4} y={-gap} width={2 * R - 8} height={Math.min(th / 4, gap)} fill="#E0B44A" />}
          {skin && <rect x={-R + 4} y={gap - Math.min(th / 4, gap)} width={2 * R - 8} height={Math.min(th / 4, gap)} fill="#E0B44A" />}
          {!skin && <rect x={-R + 20} y={-gap + 6} width={2 * R - 40} height={Math.max(0, 2 * gap - 12)} fill="#F2CF6A" opacity={0.35} />}
        </g>
      )}
      <g transform={`translate(0 ${-gap})`}><g clipPath={`url(#${id}t)`}>{face}</g></g>
      <g transform={`translate(0 ${gap})`}><g clipPath={`url(#${id}b)`}>{face}</g></g>
    </g>
  );
};
export const S15: React.FC<ShotProps> = ({t, T}) => {
  const sp = ramp(t, T.similar - 0.25, T.similar + 0.25, eo);
  const lab = (x: number, y: number, txt: string, col: string, size = 44) =>
    <text x={x} y={y} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={size} fill={col} stroke={INK} strokeWidth={8} paintOrder="stroke">{txt}</text>;
  const sweep = ramp(t, T.similar - 0.3, T.similar - 0.05);
  return (
    <Cam t={t} keys={[{t: T.notSame, x: 540, y: 1040, z: 1.0}, {t: T.extra, x: 540, y: 1030, z: 1.05, ease: 'sine'}]}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#2A1E14" />
      <rect x={-200} y={1380} width={1480} height={900} fill="#4A3424" />
      {Array.from({length: 10}).map((_, i) => <line key={i} x1={-200} x2={1280} y1={1390 + i * 60} y2={1410 + i * 60} stroke="#3A281A" strokeWidth={4} />)}
      <Glow x={540} y={900} r={700} o={0.5} />
      <text x={540} y={770} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={54} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke" letterSpacing={3}>SAME vs SIMILAR</text>
      <CutCoin x={290} y={1040} t={t} split={sp} core="#D9A93A" />
      <CutCoin x={790} y={1040} t={t} split={sp} core="#7C8086" skin />
      {/* the blade's light sweeping across both coins just before they part */}
      {sweep > 0 && sweep < 1 && <line x1={80 + sweep * 900} y1={1040} x2={160 + sweep * 900} y2={1040} stroke="#FFFFFF" strokeWidth={6} strokeLinecap="round" opacity={0.9} />}
      {lab(290, 1300, 'SAME', '#F2D27A', 50)}
      <text x={290} y={1346} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={40} fill="#F4E8CC" stroke={INK} strokeWidth={6} paintOrder="stroke">ὁμοούσιος</text>
      {lab(790, 1300, 'SIMILAR', '#D9DDE2', 50)}
      <text x={790} y={1346} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={40} fill="#F4E8CC" stroke={INK} strokeWidth={6} paintOrder="stroke">ὁμοιούσιος</text>
      <g opacity={ramp(t, T.similar + 0.1, T.similar + 0.4)}>
        {lab(290, 1418, 'GOLD ALL THE', '#F2D27A', 34)}{lab(290, 1458, 'WAY THROUGH', '#F2D27A', 34)}
        {lab(790, 1418, 'GOLD ON THE', '#FF9A8A', 34)}{lab(790, 1458, 'OUTSIDE ONLY', '#FF9A8A', 34)}
      </g>
    </Cam>
  );
};
/* S16 (36.4–37.5 s): "One extra letter" — the little iota hops in its word */
export const S16: React.FC<ShotProps> = ({t, T}) => {
  const hop = Math.max(0, Math.sin(Math.min(1, (t - T.extra) / 0.5) * Math.PI)) * 60 + Math.max(0, Math.sin(Math.min(1, Math.max(0, (t - T.extra - 0.55) / 0.35)) * Math.PI)) * 24;
  return (
    <Cam t={t} keys={[{t: T.extra, x: 470, y: 1010, z: 1.55}, {t: T.harmless, x: 470, y: 1010, z: 1.62, ease: 'sine'}]}>
      <Parchment t={t} text={0.12} />
      <GreekWord x={540} y={1060} word="homoi" glow={0.8} lift={hop} size={130} />
    </Cam>
  );
};
/* S17 / S18: "Harmless, right?" (shrug) → "Wrong." (stern, punch-in) */
export const S17: React.FC<ShotProps> = ({t, T}) => (
  <MonkShot t={t} T={T} start={T.harmless} frame={{dx: -30, dy: 40, z: 1.25, z2: 1.3}} expressions={[[-1, 'confused']]} poses={[[-1, 'shrug']]} turn={-0.1} />
);
export const S18: React.FC<ShotProps> = ({t, T}) => (
  <MonkShot t={t} T={T} start={T.wrong} frame={{dx: 30, dy: -40, z: 1.9, z2: 2.25}} expressions={[[-1, 'stern']]} poses={[[-1, 'stop']]} turn={0} punch={T.wrong + 0.05} />
);
/* S19 (39.8–43.1 s): "Similar leaves room for a Christ who isn't quite God" — the Son wobbles on the line, then slips just below */
export const S19: React.FC<ShotProps> = ({t, T}) => {
  const slip = ramp(t, T.isnt - 0.1, T.quite + 0.3, eo);
  return (
    <Cam t={t} keys={[{t: T.similar2, x: 540, y: 1000, z: 1.02}, {t: T.quite, x: 545, y: 1030, z: 1.07, ease: 'sine'}, {t: T.while1, z: 1.08, ease: 'sine'}]}>
      <LineDiagram t={t} sonY={lin(DIAG.LY, DIAG.BELOW, slip)} wobble={1 - slip} title="“SIMILAR” MEANS:" gapMark={ramp(t, T.quite, T.quite + 0.3)}
        verdict={'✕ NOT QUITE\nGOD'} verdictO={ramp(t, T.quite, T.quite + 0.3)} />
    </Cam>
  );
};
/* S20 (43.2–46 s): "the compromises were winning" — city after city goes grey */
const LIGHTS = ['Rome', 'Milan', 'Trier', 'Ariminum', 'Sirmium', 'Athens', 'Constantinople', 'Nicaea', 'Caesarea', 'Antioch', 'Seleucia', 'Jerusalem', 'Carthage', 'Alexandria'];
const CityLights: React.FC<{t: number; t0: number; t1: number; keepAlex?: boolean}> = ({t, t0, t1, keepAlex}) => (
  <g>
    {LIGHTS.map((n, i) => {
      const [x, y] = P(...CITIES[n]);
      const grey = ramp(t, t0 + (i / LIGHTS.length) * (t1 - t0), t0 + (i / LIGHTS.length) * (t1 - t0) + 0.25);
      const alex = keepAlex && n === 'Alexandria';
      return (
        <g key={n}>
          <circle cx={x} cy={y} r={46} fill="#FFD27A" opacity={(alex ? 0.6 : 0.5 * (1 - grey)) * (0.8 + 0.2 * Math.sin(t * 3 + i))} />
          <circle cx={x} cy={y} r={17} fill={alex ? '#FFE7A0' : grey > 0.5 ? '#6A6E74' : '#FFE7A0'} stroke={INK} strokeWidth={3} />
        </g>
      );
    })}
  </g>
);
export const S20: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.while1, x: 520, y: 1000, z: 1.0}, {t: T.jerome, x: 520, y: 990, z: 1.08, ease: 'sine'}]}>
    <RomanMap t={t} labels={['Rome', 'Constantinople', 'Antioch', 'Alexandria']} dim={0.25 * ramp(t, T.while1, T.winning + 0.5)}>
      <CityLights t={t} t0={T.while1 + 0.3} t1={T.winning + 0.4} />
    </RomanMap>
  </Cam>
);
/* S21 (46–48 s): St. Jerome writing in his cell at Bethlehem */
export const S21: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.jerome, x: 600, y: 1250, z: 1.1}, {t: T.groaned, x: 620, y: 1230, z: 1.22, ease: 'sine'}]}>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#3A2C20" />
    {/* rock-cut cell: rough stone, a small window on the Judean hills, a niche with codices */}
    {Array.from({length: 22}).map((_, i) => <path key={i} d={`M ${random(`rk${i}`) * 1200 - 60} ${random(`rl${i}`) * 1400} q 60 -30 120 0 q 30 30 0 60 q -70 20 -120 -20 Z`} fill="#4A3A2A" opacity={0.6} />)}
    <path d="M 700 380 L 700 600 L 940 600 L 940 380 Q 820 300 700 380 Z" fill="#9AC0D8" stroke={INK} strokeWidth={8} />
    <path d="M 700 560 Q 780 520 860 550 Q 900 530 940 545 L 940 600 L 700 600 Z" fill="#B8A07A" />
    <rect x={120} y={420} width={260} height={300} fill="#2A2018" stroke={INK} strokeWidth={6} />
    {[0, 1, 2].map((k) => <rect key={k} x={140 + k * 80} y={600 - k * 6} width={70} height={110 + k * 6} fill={['#7A1F1F', '#1F3A5F', '#6A4A2A'][k]} stroke={INK} strokeWidth={4} />)}
    <rect x={-200} y={1500} width={1480} height={700} fill="#2A2018" />
    {/* Jerome seated behind his desk, writing; the desk, codex, inkpot and lamp in front of him */}
    <Person look={JEROME} x={600} y={1700} scale={0.95} t={t} seed={201} turn={0.15} lookX={0.1} lookY={0.7} pitch={0.35} expression="sad" pose="writing" />
    <rect x={240} y={1420} width={800} height={60} fill="#6A4A2A" stroke={INK} strokeWidth={6} />
    <rect x={260} y={1480} width={760} height={300} fill="#4A3220" stroke={INK} strokeWidth={6} />
    <path d="M 450 1420 L 760 1420 L 790 1386 L 420 1386 Z" fill="#F2E6C8" stroke={INK} strokeWidth={5} />
    {[440, 470, 500, 640, 670, 700].map((x) => <line key={x} x1={x} x2={x + 60} y1={1404} y2={1404} stroke="#8A6A44" strokeWidth={3} />)}
    <line x1={605} y1={1388} x2={605} y2={1420} stroke="#C9B890" strokeWidth={4} />
    <rect x={820} y={1376} width={34} height={46} fill="#2A2A30" stroke={INK} strokeWidth={4} />
    <g><path d={`M 900 1420 Q 890 1380 930 1376 L 980 1378 Q 1010 1390 990 1420 Z`} fill="#B5643A" stroke={INK} strokeWidth={5} /><Flame x={992} y={1392} s={0.55} t={t} seed={3} /></g>
    <Shade lights={[{x: 980, y: 1340, r: 760}, {x: 820, y: 480, r: 400}]} dark={0.45} />
  </Cam>
);
/* S22 (48–50.9 s): "the whole world groaned and found itself Arian" — the Roman world, every light grey (only Alexandria glows) */
export const S22: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.groaned, x: 540, y: 960, z: 1.15, r: 0}, {t: T.bishop, x: 540, y: 1020, z: 1.0, r: -3, ease: 'sine'}]}>
    <RomanMap t={t} labels={['Alexandria']} dim={0.35}>
      <CityLights t={t} t0={T.groaned - 3} t1={T.groaned - 2} keepAlex />
    </RomanMap>
  </Cam>
);
/* S23 (50.9–52.7 s): "One bishop wouldn't bend" — bishops bow their heads and sign before the Arian emperor Constantius; one stands upright */
export const S23: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.bishop, x: 540, y: 1200, z: 1.0}, {t: T.bend - 0.1, x: 600, y: 1180, z: 1.06, ease: 'sine'}, {t: T.bend + 0.25, x: 800, y: 1080, z: 1.4, ease: 'expo'}, {t: T.athan, z: 1.42, ease: 'sine'}]}>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#3A2438" />
    <path d="M -200 1250 L -200 500 L 1280 500 L 1280 1250 Z" fill="#5A3A52" />
    {[100, 540, 980].map((x) => <rect key={x} x={x - 34} y={500} width={68} height={760} fill="#C9B48A" stroke={INK} strokeWidth={5} />)}
    <rect x={-200} y={1250} width={1480} height={950} fill="#6A5048" />
    {/* the emperor enthroned, left */}
    <rect x={20} y={1000} width={240} height={300} rx={10} fill="#C9A24A" stroke={INK} strokeWidth={6} />
    <Person look={CONSTANTIUS} x={140} y={1560} scale={0.62} t={t} seed={210} turn={0.4} lookX={0.6} pose="idle" expression="stern" />
    {/* the table with the condemnation, bishops bowing their heads to sign */}
    <rect x={280} y={1380} width={360} height={30} fill="#6A4A2A" stroke={INK} strokeWidth={5} />
    <rect x={330} y={1360} width={260} height={24} fill="#F2E6C8" stroke={INK} strokeWidth={4} />
    {[0, 1, 2].map((k) => <Person key={k} look={BISHOPS[k + 1]} x={350 + k * 130} y={1640 - (k % 2) * 30} scale={0.55} t={t + k} seed={211 + k} turn={-0.2} lookX={-0.3} lookY={0.8} pitch={0.6} tilt={-14} expression="ashamed" pose={k === 1 ? 'writing' : 'idle'} />)}
    {/* Athanasius, upright, holding the Gospel */}
    <Person look={ATHAN} x={850} y={1680} scale={0.66} t={t} seed={220} build={0.9} turn={-0.35} lookX={-0.4} lookY={0} expression="stern" pose="book" hold={{l: <GospelHeld />}} />
  </Cam>
);
/* S24 (52.7–54.1 s): St. Athanasius — low angle, steady; name card */
export const S24: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  return (
    <Cam t={t} keys={[{t: T.athan, x: 540, y: 1250, z: 1.15}, {t: T.exiled, x: 540, y: 1230, z: 1.22, ease: 'sine'}]}>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E3A52" /><stop offset="1" stopColor="#C9925A" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
      <path d="M -200 1500 Q 300 1380 700 1440 Q 1000 1400 1280 1460 L 1280 2200 L -200 2200 Z" fill="#7A5A3A" />
      <Glow x={540} y={1100} r={700} o={0.5} col="#FFD98A" />
      <Person look={ATHAN} x={540} y={1960} scale={1.25} t={t} seed={220} build={0.9} lookY={-0.05} expression="stern" pose="book" hold={{l: <GospelHeld />}} />
      <g opacity={ramp(t, T.athan + 0.15, T.athan + 0.35)}>
        <rect x={140} y={720} width={800} height={120} rx={14} fill="#1B1611" opacity={0.72} />
        <text x={540} y={798} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={50} fill="#F2D27A">ST. ATHANASIUS</text>
      </g>
    </Cam>
  );
};
/* S25 (54.1–56.2 s): exiled five times — each exile drawn on the map with its year */
const EXILES: [string, [number, number], string][] = [['1', [6.64, 49.75], '335 TRIER'], ['2', [12.5, 41.9], '339 ROME'], ['3', [31.2, 27.4], '356 DESERT'], ['4', [32.3, 29.2], '362 DESERT'], ['5', [30.2, 30.9], '365 NEAR THE CITY']];
export const S25: React.FC<ShotProps> = ({t, T}) => {
  const alex = P(...CITIES.Alexandria);
  return (
    <Cam t={t} keys={[{t: T.exiled, x: 520, y: 1000, z: 1.0}, {t: T.against, x: 540, y: 1040, z: 1.06, ease: 'sine'}]}>
      <RomanMap t={t} labels={['Alexandria']}>
        {EXILES.map(([n, ll, lab], i) => {
          const k = ramp(t, T.exiled + i * 0.36, T.exiled + i * 0.36 + 0.42);
          if (k <= 0) return null;
          const a = arc(alex, P(ll[0], ll[1]), k);
          return (
            <g key={n}>
              <path d={a.d} stroke="#E8574A" strokeWidth={6} fill="none" strokeDasharray="14 8" />
              <circle cx={a.end[0]} cy={a.end[1]} r={30} fill="#9E2B22" stroke="#F4E8CC" strokeWidth={4} />
              <text x={a.end[0]} y={a.end[1] + 12} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={34} fill="#fff">{n}</text>
              {k >= 1 && <text x={a.end[0] + (i >= 2 ? -40 : 40)} y={a.end[1] + (i >= 2 ? 70 + (i - 2) * 0 : -40)} textAnchor={i >= 2 ? 'end' : 'start'} fontFamily="'Cinzel', serif" fontWeight={900} fontSize={38} fill="#F4E8CC" stroke={INK} strokeWidth={8} paintOrder="stroke">{lab}</text>}
            </g>
          );
        })}
        <text x={430} y={1690} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={64} fill="#FFD93B" stroke={INK} strokeWidth={10} paintOrder="stroke">
          {`EXILED ${Math.min(5, Math.max(0, Math.floor((t - T.exiled) / 0.36) + 1))}×`}
        </text>
      </RomanMap>
    </Cam>
  );
};
/* S26 (56.2–58.8 s): "Athanasius against the world" — alone on the rock; the dark world opposite */
export const S26: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  return (
    <Cam t={t} keys={[{t: T.against, x: 640, y: 940, z: 1.15, r: 0}, {t: T.why, x: 600, y: 930, z: 1.22, ease: 'sine'}]}>
      <defs><linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141820" /><stop offset="1" stopColor="#3A3A44" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}s)`} />
      {/* storm clouds over the world (left), dawn behind the saint (right) */}
      {Array.from({length: 10}).map((_, i) => <ellipse key={i} cx={((random(`cc${i}`) * 900 + t * 30) % 1100) - 100} cy={300 + random(`cd${i}`) * 500} rx={220} ry={70} fill="#22262E" opacity={0.85} />)}
      <Glow x={860} y={1100} r={600} o={0.7} col="#FFC56A" />
      {/* the crowd of the world: dark silhouettes */}
      {Array.from({length: 9}).map((_, i) => <path key={i} transform={`translate(${-40 + i * 70} ${1560 - (i % 3) * 18}) scale(${0.9 + (i % 2) * 0.15})`} d="M -30 0 L -26 -150 Q -30 -200 0 -210 Q 30 -200 26 -150 L 30 0 Z M -22 -220 A 26 28 0 1 1 22 -220 A 26 28 0 1 1 -22 -220" fill="#0E1014" />)}
      <path d="M -200 1580 L 1280 1580 L 1280 2200 L -200 2200 Z" fill="#1A1A20" />
      {/* the rock */}
      <path d="M 640 1600 L 700 1380 L 860 1340 L 1000 1400 L 1080 1600 Z" fill="#4A4038" stroke={INK} strokeWidth={6} />
      <Person look={ATHAN} x={850} y={1380} scale={0.82} t={t} seed={220} build={0.9} turn={-0.4} lookX={-0.6} expression="stern" pose="book" hold={{l: <GospelHeld />}} />
      <g opacity={ramp(t, T.against + 0.3, T.against + 0.6)}>
        <text x={560} y={480} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={58} fill="#F2D27A" letterSpacing={4}>ATHANASIUS</text>
        <text x={560} y={545} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={46} fill="#EFE3C8" letterSpacing={6}>CONTRA MUNDUM</text>
      </g>
    </Cam>
  );
};
/* S27: the monk asks "Why fight over one letter?" */
export const S27: React.FC<ShotProps> = ({t, T}) => (
  <MonkShot t={t} T={T} start={T.why} frame={{dx: 90, dy: -30, z: 1.5, z2: 1.58, r: 2}} expressions={[[-1, 'curious']]} poses={[[-1, 'thinkChin']]} turn={0.25} />
);
/* S28 (60.7–62.9 s): "a creature can't save you" — a man in a pit; another man (a creature too) tries to lift him and both slide back */
const Pit: React.FC<{t: number; light?: number}> = ({t, light = 0}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#120E0A" />
    {light > 0 && (
      <g>
        <path d={`M 360 -200 L 720 -200 L 860 1900 L 220 1900 Z`} fill="#FFE7A8" opacity={0.25 * light} />
        <Glow x={540} y={200} r={700} o={light} col="#FFE7A8" />
      </g>
    )}
    {/* pit walls (rough earth and stone), the opening far above */}
    <path d="M -200 -200 L 260 -200 Q 300 600 200 1900 L -200 1900 Z" fill="#3A2C20" stroke={INK} strokeWidth={8} />
    <path d="M 1280 -200 L 820 -200 Q 780 600 880 1900 L 1280 1900 Z" fill="#33271C" stroke={INK} strokeWidth={8} />
    {Array.from({length: 14}).map((_, i) => <ellipse key={i} cx={i % 2 ? 60 + random(`ps${i}`) * 140 : 900 + random(`ps${i}`) * 140} cy={200 + random(`pt${i}`) * 1500} rx={40} ry={26} fill="#4A3A2A" stroke={INK} strokeWidth={4} />)}
    <path d="M 200 1700 Q 540 1640 880 1700 L 880 1920 L 200 1920 Z" fill="#2A2018" />
  </g>
);
export const S28: React.FC<ShotProps> = ({t, T}) => {
  const slip = ramp(t, T.save - 0.1, T.save + 0.3);
  return (
    <Cam t={t} keys={[{t: T.because, x: 540, y: 1300, z: 1.2, r: 0}, {t: T.only, x: 540, y: 1360, z: 1.28, r: 2, ease: 'sine'}]}>
      <Pit t={t} />
      <Person look={PIT_MAN} x={420} y={1760 + slip * 20} scale={0.72} t={t} seed={231} turn={0.3} lookX={0.3} lookY={-0.7} pitch={-0.3} expression="worried" pose="reachUp" />
      <Person look={{...ISRAELITE_YOUTH, robe: '#5A6A3A', robeShade: '#44522C', sleeveColor: '#5A6A3A'}} x={660} y={1745 + slip * 30} scale={0.7} t={t + 0.7} seed={232} turn={-0.3} lookX={-0.2} lookY={-0.7} pitch={-0.3} expression="afraid" pose="reachUp" />
      {/* scrape marks where they tried to climb and slid back */}
      {[[250, 1300], [262, 1360], [830, 1280], [842, 1340]].map(([x, y], i) => <path key={i} d={`M ${x} ${y} l 8 90`} stroke="#5A4630" strokeWidth={6} strokeLinecap="round" opacity={ramp(t, T.creature, T.creature + 0.3)} />)}
      <text x={540} y={1010} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={44} fill="#E8D8C0" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={ramp(t, T.creature, T.creature + 0.3)}>BOTH ARE CREATURES</text>
    </Cam>
  );
};
/* S29 (62.9–65.2 s): "Only God can unite us to God" — light opens above, Christ comes down and takes him by the wrist */
export const S29: React.FC<ShotProps> = ({t, T}) => {
  const down = ramp(t, T.only - 0.25, T.only + 0.3, eo), up = ramp(t, T.unite, T.unite + 0.9, (x) => x * x * (3 - 2 * x));
  const ms = 0.72, mx = 420, my = 1760 - up * 330;                 // the man
  const wrist: [number, number] = [mx + 120 * ms, my - 680 * ms];    // his raised right hand (the reachUp target, rig units → screen)
  const cs = 0.78, cx = wrist[0] + 230 * cs, cy = lin(-300, wrist[1] + 200 * cs, down);   // Christ comes down the light to that hand
  const toC = (p: [number, number]): [number, number] => [(p[0] - cx) / cs, (p[1] - cy) / cs];
  const grip = down > 0.95;
  return (
    <Cam t={t} keys={[{t: T.only, x: 540, y: 1150, z: 1.15}, {t: T.unite, x: 540, y: 1010, z: 1.1, ease: 'sine'}, {t: T.andIf, x: 540, y: 860, z: 1.06, ease: 'sine'}]}>
      <Pit t={t} light={down} />
      <Person look={PIT_MAN} x={mx} y={my} scale={ms} t={t} seed={231} turn={0.3} lookX={0.5} lookY={-0.7} pitch={-0.25} expression={up > 0.3 ? 'awe' : 'worried'}
        hands={{l: [-100, -230], r: [120, -680]}} handShape={{r: grip ? 'grip' : 'open'}} />
      <Person look={CHRIST} x={cx} y={cy} scale={cs} t={t} seed={61} turn={-0.2} lookX={-0.4} lookY={0.55} pitch={0.15} expression="warm"
        hands={{l: grip ? toC(wrist) : [-210, -300], r: [92, -245]}} handShape={{l: grip ? 'grip' : 'open'}} />
    </Cam>
  );
};
/* S30 (65.2–67 s): "And if Christ is truly God" — Christ in light, low angle, symmetric */
export const S30: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  return (
    <Cam t={t} keys={[{t: T.andIf, x: 540, y: 1300, z: 1.0}, {t: T.truly - 0.05, z: 1.03, ease: 'sine'}, {t: T.truly + 0.25, x: 540, y: 1100, z: 1.35, ease: 'expo'}, {t: T.became, z: 1.38, ease: 'sine'}]}>
      <defs><linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1A3A" /><stop offset="1" stopColor="#3A2A22" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}a)`} />
      {Array.from({length: 16}).map((_, i) => { const a = (i / 16) * Math.PI * 2 + t * 0.04; return <path key={i} d={`M 540 1250 L ${540 + Math.cos(a - 0.05) * 1200} ${1250 + Math.sin(a - 0.05) * 1200} L ${540 + Math.cos(a + 0.05) * 1200} ${1250 + Math.sin(a + 0.05) * 1200} Z`} fill="#FFE7A0" opacity={0.08} />; })}
      <ellipse cx={540} cy={1300} rx={420} ry={600} fill="#FFE7A0" opacity={0.25} />
      <rect x={-200} y={1700} width={1480} height={500} fill="#3A2A22" />
      <Person look={CHRIST} x={540} y={1880} scale={1.22} t={t} seed={61} lookY={0.12} expression="serene" pose="iconBlessing" hold={{r: <GospelHeld />}} />
    </Cam>
  );
};
/* S31 (67–68.6 s): "God became man" — the Nativity (icon composition: cave, manger, the Theotokos, ox and donkey, the star's ray) */
export const S31: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.became, x: 540, y: 1200, z: 1.0}, {t: T.soThat, x: 560, y: 1260, z: 1.12, ease: 'sine'}]}>
    <rect x={-200} y={-200} width={1480} height={2400} fill="#1A2440" />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={random(`ns${i}`) * 1080} cy={random(`nt${i}`) * 700} r={1.5 + random(`nu${i}`) * 2} fill="#fff" opacity={0.5 + 0.4 * Math.sin(t * 2 + i)} />)}
    <path d="M 540 120 L 600 1180 L 480 1180 Z" fill="#FFF1C4" opacity={0.35} />
    <path d="M 540 90 l 10 22 l 24 4 l -18 16 l 6 24 l -22 -12 l -22 12 l 6 -24 l -18 -16 l 24 -4 Z" fill="#FFF1C4" />
    {/* the hill and the dark cave */}
    <path d="M -200 1900 L -200 900 Q 200 600 540 640 Q 880 600 1280 900 L 1280 1900 Z" fill="#B89A6A" stroke={INK} strokeWidth={8} />
    <path d="M 220 1600 Q 220 900 540 880 Q 860 900 860 1600 Z" fill="#1A120C" />
    {/* the ox and the donkey (Isaiah 1:3) looking over the manger */}
    <g transform="translate(470 1120)">
      <path d="M -60 -40 Q -100 -80 -80 -110" stroke="#E8DCC0" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M 40 -40 Q 80 -80 60 -110" stroke="#E8DCC0" strokeWidth={14} fill="none" strokeLinecap="round" />
      <path d="M -70 -50 Q -10 -80 50 -50 L 40 30 Q -10 60 -60 30 Z" fill="#7A4A2A" stroke={INK} strokeWidth={6} />
      <ellipse cx={-10} cy={30} rx={46} ry={28} fill="#C99A7A" stroke={INK} strokeWidth={5} />
      <circle cx={-26} cy={30} r={5} fill={INK} /><circle cx={6} cy={30} r={5} fill={INK} />
      <circle cx={-40} cy={-16} r={6} fill={INK} /><circle cx={22} cy={-16} r={6} fill={INK} />
    </g>
    <g transform="translate(640 1110)">
      <path d="M -30 -50 L -50 -150 L -10 -60 Z M 20 -50 L 30 -150 L 44 -56 Z" fill="#8A847A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -40 -60 Q 10 -80 50 -56 L 46 50 Q 10 70 -30 50 Z" fill="#8A847A" stroke={INK} strokeWidth={6} />
      <ellipse cx={8} cy={52} rx={36} ry={22} fill="#C9C2B4" stroke={INK} strokeWidth={5} />
      <circle cx={-14} cy={-14} r={6} fill={INK} /><circle cx={30} cy={-14} r={6} fill={INK} />
    </g>
    {/* the manger (stone crib) with the swaddled Child */}
    <rect x={400} y={1180} width={280} height={150} fill="#9A8A6A" stroke={INK} strokeWidth={7} />
    <path d="M 430 1200 Q 540 1150 650 1200 Q 640 1240 540 1240 Q 440 1240 430 1200 Z" fill="#F4EFE4" stroke={INK} strokeWidth={6} />
    {[470, 510, 550, 590].map((x) => <path key={x} d={`M ${x} 1188 Q ${x + 12} 1210 ${x} 1234`} stroke="#C9BFA8" strokeWidth={5} fill="none" />)}
    <circle cx={640} cy={1196} r={30} fill="#EBC197" stroke={INK} strokeWidth={5} />
    <path d="M 626 1196 q 6 4 12 0 M 644 1196 q 6 4 12 0" stroke={INK} strokeWidth={3} fill="none" />
    <Person look={THEOTOKOS} x={300} y={1720} scale={0.78} t={t} seed={62} turn={0.45} lookX={0.6} lookY={0.4} pitch={0.2} expression="serene" pose="praying" />
    <rect x={-200} y={1600} width={1480} height={600} fill="#8A7050" />
  </Cam>
);
/* S32 (68.6–71.7 s): "so that man could become God by grace" — the man lifted from the pit stands in Christ's light and glows
   with it (like iron in fire): the light is Christ's, given to him */
export const S32: React.FC<ShotProps> = ({t, T}) => {
  const g = ramp(t, T.become, T.grace + 0.4);
  return (
    <Cam t={t} keys={[{t: T.soThat, x: 540, y: 1200, z: 1.0}, {t: T.grace, x: 640, y: 1150, z: 1.15, ease: 'sine'}, {t: T.every, z: 1.18, ease: 'sine'}]}>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#2A2232" />
      <Glow x={330} y={1100} r={700} o={0.9} col="#FFE7A0" />
      <Glow x={740} y={1180} r={520 * (0.3 + g)} o={0.8 * g} col="#FFD27A" />
      {Array.from({length: 7}).map((_, i) => <path key={i} d={`M 380 ${1000 + i * 30} L 720 ${1100 + i * 30 - 60}`} stroke="#FFE7A0" strokeWidth={10} opacity={0.18 * ramp(t, T.grace - 0.2, T.grace + 0.3)} strokeLinecap="round" />)}
      <rect x={-200} y={1700} width={1480} height={500} fill="#4A3A30" />
      <Person look={CHRIST} x={330} y={1880} scale={1.0} t={t} seed={61} turn={0.35} lookX={0.5} lookY={0.1} expression="warm" pose="iconBlessing" hold={{r: <GospelHeld />}} />
      <Person look={PIT_MAN} x={760} y={1880} scale={0.95} t={t} seed={231} turn={-0.35} lookX={-0.5} lookY={-0.1} expression={g > 0.5 ? 'wonder' : 'awe'} pose="handOnHeart" />
      <text x={760} y={1560} textAnchor="middle" fontFamily="'Montserrat', sans-serif" fontWeight={800} fontSize={44} fill="#FFE7A8" stroke={INK} strokeWidth={8} paintOrder="stroke" opacity={ramp(t, T.grace, T.grace + 0.25)}>BY GRACE</text>
    </Cam>
  );
};
/* S33 (71.7–76.8 s): Sunday — the Liturgy; the people confess the Creed; "of one essence with the Father" */
const SUNDAY: [number, number, number][] = [[-1.2, 8.4, 0.25], [0.9, 8.0, -0.2], [-0.2, 7.2, 0.1], [1.7, 6.8, -0.35], [-2.0, 6.6, 0.35], [0.5, 5.9, 0], [-1.1, 5.4, 0.2], [1.4, 5.0, -0.2]];
export const S33: React.FC<ShotProps> = ({t, T}) => {
  const cj = useSetCamera('church_pascha');
  if (!cj) return null;
  const cam = Camera3D.fromBlender(cj, 0);
  const ppl = SUNDAY.map(([x, y, turn], i) => ({i, turn, p: cam.placePerson([x, y])})).filter((q) => q.p.visible && q.p.x > 120 && q.p.x < 960).sort((a, b) => b.p.depth - a.p.depth);
  const txt = ramp(t, T.ofOne - 0.1, T.ofOne + 0.3);
  return (
    <Cam t={t} keys={[{t: T.every, x: 540, y: 1000, z: 1.28}, {t: T.ofOne, x: 540, y: 980, z: 1.36, ease: 'sine'}, {t: T.oneEnd, z: 1.4, ease: 'sine'}]}>
      <foreignObject x={0} y={0} width={1080} height={1920}><Img src={staticFile('sets/church_pascha/bg/0001.png')} style={{width: 1080, height: 1920, display: 'block'}} /></foreignObject>
      <rect x={-200} y={-200} width={1480} height={2400} fill="#000" opacity={0.1} />
      {ppl.map(({i, turn, p}) => <Person key={i} look={crowdLook(i + 1)} x={p.x} y={p.y} scale={p.scale} t={t + i} seed={140 + i} turn={turn} lookY={-0.1} lookX={turn * 0.4}
        expression="serene" pose={i % 3 === 0 ? 'handOnHeart' : 'idle'} />)}
      <g opacity={txt}>
        <rect x={90} y={700} width={900} height={250} rx={20} fill="#1B1611" opacity={0.7} />
        <text x={540} y={800} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={62} fill="#FFF1C4">“of one essence with the Father”</text>
        <text x={540} y={880} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={56} fill="#E0BE4A">ὁμοούσιον τῷ Πατρί</text>
        <text x={540} y={928} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={28} fill="#C9B48A">THE NICENE CREED</text>
      </g>
    </Cam>
  );
};
/* S34 (76.8 s → end): "One letter." — back to the golden iota, from a new angle; held, so it loops to frame 1 */
export const S34: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.oneEnd, x: 575, y: 1000, z: 1.6, r: -4}, {t: T.end, x: 575, y: 1000, z: 2.6, r: 0, ease: 'sine'}]}>
    <Parchment t={t} text={0.05} />
    <ellipse cx={575} cy={1010} rx={60} ry={100} fill="#FFD27A" opacity={0.55 + 0.1 * Math.sin(t * 3)} />
    <text x={575} y={1060} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={150} fill="#B8860B">ι</text>
  </Cam>
);
