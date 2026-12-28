/* PAPER of "faith": everything that is made of paper, each as ONE component, and the table it lies on.

   HOW A CLOSE SHOT OF THE TABLE IS BUILT (shots 1, 2, 3, 6, 10 to 14, 17, 25, 28, 29, 31):
     1. every sheet is drawn FLAT, in its own large units ("plane units"), as live type or a real scan;
     2. <Plane cam={cam}> lays that flat world under a camera (a tilt, a turn, a scale). planePoint(cam, [x, y]) gives the
        picture point (px) of any point of the sheet, so a fingertip or a pen lands ON the word, never by eye;
     3. over it, in the picture's own px: a hand (<TableHand>, FaithHand.tsx), then <LampPool> (the light), then the words.
   Rule of the owner (brief, section 11): what the viewer READS is plain English in clear letters. Old print, Greek and the
   German word are only proof, small. Never Math.random(); every value is a pure function of its props. */
import React from 'react';
import {Img, continueRender, delayRender, staticFile} from 'remotion';
import {FONT} from '../theme';

export type Pt = [number, number];
export const INK = '#1B1611';
export const PAGE = '#F3E8CC', PAGE_SHADE = '#DCCBA2', PAGE_EDGE = '#C9B486', PRINT = '#2A1F16', PRINT_QUIET = '#6E5E49', RED = '#A32A1E';
export const h1 = (n: number, s = 0) => { const v = Math.sin(n * 127.1 + s * 311.7 + 17.13) * 43758.5453; return v - Math.floor(v); };
export const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = (x: number) => { const u = c01(x); return u * u * (3 - 2 * u); };
/** 0 before a, 1 after b, eased between */
export const sm = (a: number, b: number, x: number) => ease((x - a) / (b - a));
const f1 = (v: number) => v.toFixed(1);

/* ------------------------------------------------------------------------------------------------ type */
/** The book face of the video: EB Garamond (OFL) in three weights, with real polytonic Greek. Loaded under its OWN name, so no
    other video's text changes. */
export const SERIF = "'FaithSerif', 'EB Garamond', serif";
const FILES: [string, string][] = [['latin', 'U+0000-02FF, U+2000-206F, U+2122'], ['greek', 'U+0370-03FF'], ['greek-ext', 'U+1F00-1FFF']];
let fontsReady = false;
let fontsWait: Promise<void> | null = null;
const loadFonts = () => {
  if (!fontsWait) {
    const all = [500, 600, 700].flatMap((w) => FILES.map(([n, range]) => new FontFace('FaithSerif', `url(${staticFile(`faith/fonts/eb-garamond-${n}-${w}-normal.woff2`)})`, {weight: String(w), unicodeRange: range})));
    fontsWait = Promise.all([...all.map((q) => q.load().then((x) => { document.fonts.add(x); })), document.fonts.load("800 90px 'Montserrat'")]).then(() => { fontsReady = true; });
  }
  return fontsWait;
};
/** true when the face is loaded; the frame waits for it. Call it at the top of every component that measures or sets type. */
export const useFaithFonts = (): boolean => {
  const [ok, setOk] = React.useState(fontsReady);
  const [handle] = React.useState(() => (fontsReady ? null : delayRender('faith: fonts')));
  React.useEffect(() => {
    if (handle === null) return;
    loadFonts().then(() => { setOk(true); continueRender(handle); }).catch((e) => { console.error('faith fonts', e); continueRender(handle); });
  }, [handle]);
  return ok;
};
let ctx: CanvasRenderingContext2D | null = null;
const measure = (s: string, size: number, weight: number, family = SERIF, tracking = 0) => {
  ctx = ctx ?? document.createElement('canvas').getContext('2d');
  if (!ctx) return s.length * size * 0.42;
  ctx.font = `${weight} ${size}px ${family}`;
  return ctx.measureText(s).width + tracking * s.length;
};
export type SetWord = {w: string; line: number; x: number; /** baseline */ y: number; width: number; size: number};
/** sets lines of words: each word with its own box, so a light, a ring or a finger can find it */
export const typeset = (lines: string[], o: {x: number; y: number; size: number; leading?: number; weight?: number; align?: 'left' | 'center'}): SetWord[] => {
  const out: SetWord[] = [], lead = (o.leading ?? 1.12) * o.size, wt = o.weight ?? 600, sp = measure(' ', o.size, wt);
  lines.forEach((l, li) => {
    const ws = l.split(' ').filter(Boolean), wd = ws.map((w) => measure(w, o.size, wt)), total = wd.reduce((a, b) => a + b, 0) + sp * (ws.length - 1);
    let x = o.align === 'center' ? o.x - total / 2 : o.x;
    ws.forEach((w, i) => { out.push({w, line: li, x, y: o.y + li * lead, width: wd[i], size: o.size}); x += wd[i] + sp; });
  });
  return out;
};
/** how one word looks: `k` 0..1 light behind it (a warm bar of lamp light), `ink` its colour, `bold`, `dim` 0..1 */
export type WordLook = {k?: number; glow?: string; ink?: string; bold?: boolean; dim?: number; blur?: number};
const Words: React.FC<{words: SetWord[]; look?: (i: number, w: SetWord) => WordLook | undefined; weight?: number; ink?: string; role?: string}> = ({words, look, weight = 600, ink = PRINT, role = 'verse'}) => {
  const L = words.map((w, i) => look?.(i, w) ?? {});
  return (
    <>
      {words.map((w, i) => { const k = c01(L[i].k ?? 0); if (k < 0.01) return null;
        return <div key={`g${i}`} style={{position: 'absolute', left: w.x - w.size * 0.16, top: w.y - w.size * 0.78, width: w.width + w.size * 0.32, height: w.size * 1.08, borderRadius: w.size * 0.2, background: L[i].glow ?? '#FFE58E', opacity: k, filter: `blur(${w.size * 0.07}px)`}} />; })}
      {words.map((w, i) => (
        <span key={i} data-txt={role} data-cap="0.65" data-g="page" style={{position: 'absolute', left: w.x, top: w.y - w.size, height: w.size * 1.3, lineHeight: `${w.size * 1.3}px`, whiteSpace: 'nowrap', fontFamily: SERIF, fontWeight: L[i].bold ? 700 : weight, fontSize: w.size,
          color: L[i].ink ?? ink, opacity: 1 - (L[i].dim ?? 0), ...(L[i].blur ? {filter: `blur(${L[i].blur}px)`} : {}), ...(L[i].bold ? {WebkitTextStroke: `${w.size * 0.012}px ${L[i].ink ?? ink}`} : {})}}>{w.w}</span>
      ))}
    </>
  );
};

/* ------------------------------------------------------------------------------------------------ the camera over a flat sheet */
/** `look`: the plane point that lies at the picture point `to` (px); `s`: px per plane unit there; `rz` turn, `rx` / `ry` tilt
    (degrees: rx > 0 = the far edge of the table goes back, ry > 0 = the right side goes back); `d`: lens distance (px) */
export type PlaneCam = {look: Pt; to: Pt; s: number; rz?: number; rx?: number; ry?: number; d?: number};
const R = Math.PI / 180;
/** where a plane point lands in the picture (px), and `k`: px per plane unit there */
export const planeAt = (c: PlaneCam, p: Pt): {x: number; y: number; k: number} => {
  const d = c.d ?? 2600, x0 = (p[0] - c.look[0]) * c.s, y0 = (p[1] - c.look[1]) * c.s, z = (c.rz ?? 0) * R, a = (c.ry ?? 0) * R, b = (c.rx ?? 0) * R;
  const x1 = x0 * Math.cos(z) - y0 * Math.sin(z), y1 = x0 * Math.sin(z) + y0 * Math.cos(z);
  const x2 = x1 * Math.cos(a), z2 = -x1 * Math.sin(a);
  const y3 = y1 * Math.cos(b) - z2 * Math.sin(b), z3 = y1 * Math.sin(b) + z2 * Math.cos(b), w = d / (d - z3);
  return {x: c.to[0] + x2 * w, y: c.to[1] + y3 * w, k: c.s * w};
};
export const planePoint = (c: PlaneCam, p: Pt): Pt => { const q = planeAt(c, p); return [q.x, q.y]; };
export const camLerp = (a: PlaneCam, b: PlaneCam, k: number): PlaneCam => ({look: [lerp(a.look[0], b.look[0], k), lerp(a.look[1], b.look[1], k)], to: [lerp(a.to[0], b.to[0], k), lerp(a.to[1], b.to[1], k)], s: lerp(a.s, b.s, k),
  rz: lerp(a.rz ?? 0, b.rz ?? 0, k), rx: lerp(a.rx ?? 0, b.rx ?? 0, k), ry: lerp(a.ry ?? 0, b.ry ?? 0, k), d: lerp(a.d ?? 2600, b.d ?? 2600, k)});
/** lays its children (drawn flat, in plane units, position: absolute) under the camera */
export const Plane: React.FC<{cam: PlaneCam; children: React.ReactNode; style?: React.CSSProperties}> = ({cam: c, children, style}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformOrigin: '0 0', transformStyle: 'preserve-3d',
    transform: `translate(${c.to[0].toFixed(3)}px, ${c.to[1].toFixed(3)}px) perspective(${c.d ?? 2600}px) rotateX(${(c.rx ?? 0).toFixed(4)}deg) rotateY(${(c.ry ?? 0).toFixed(4)}deg) rotateZ(${(c.rz ?? 0).toFixed(4)}deg) scale(${c.s.toFixed(6)}) translate(${(-c.look[0]).toFixed(3)}px, ${(-c.look[1]).toFixed(3)}px)`, ...style}}>{children}</div>
);

/* ------------------------------------------------------------------------------------------------ the table */
export type WoodTone = {base: string; dark: string; light: string; line: string};
export const WOOD: Record<'reader' | 'wartburg' | 'plain', WoodTone> = {
  reader: {base: '#7A4E2C', dark: '#5E3A1F', light: '#94643C', line: '#3A2212'},
  wartburg: {base: '#6B4A2C', dark: '#4C3320', light: '#86623C', line: '#2E1D10'},
  plain: {base: '#9A754A', dark: '#7C5B36', light: '#B48E60', line: '#4E3820'},
};
/** the table top, in plane units: boards across the picture with grain, a knot or two, a dark joint between boards */
export const TableTop: React.FC<{tone?: keyof typeof WOOD; x?: number; y?: number; w?: number; h?: number; board?: number; seed?: number}> = React.memo(({tone = 'reader', x = -4200, y = -3000, w = 11000, h = 10500, board = 1150, seed = 1}) => {
  const c = WOOD[tone], n = Math.ceil(h / board), out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const y0 = i * board, k = seed * 31 + i * 7, m = 9;
    out.push(<rect key={`b${i}`} x={0} y={y0} width={w} height={board} fill={h1(k) > 0.6 ? c.light : h1(k) > 0.28 ? c.base : c.dark} />);
    for (let q = 0; q < m; q++) {
      const yy = y0 + ((q + 0.5 + (h1(k + q, 2) - 0.5) * 0.7) * board) / m, a = 26 + 40 * h1(k + q, 3), kx = w * (0.2 + 0.6 * h1(k, 5)), near = Math.exp(-Math.pow((yy - y0 - board / 2) / (board * 0.22), 2));
      out.push(<path key={`g${i}-${q}`} d={`M 0 ${f1(yy)} C ${f1(w * 0.18)} ${f1(yy - a)}, ${f1(kx - 900)} ${f1(yy + a * 0.6)}, ${f1(kx)} ${f1(yy + (yy > y0 + board / 2 ? 1 : -1) * near * 120)} S ${f1(w * 0.86)} ${f1(yy - a * 0.7)}, ${w} ${f1(yy + a * 0.3)}`} fill="none" stroke={h1(k + q, 4) > 0.35 ? c.line : c.light} strokeOpacity={0.16 + 0.2 * h1(k + q, 6)} strokeWidth={6 + 16 * h1(k + q, 7)} />);
    }
    if (h1(k, 8) > 0.45) { const kx = w * (0.2 + 0.6 * h1(k, 5)), ky = y0 + board / 2; out.push(<g key={`k${i}`} transform={`translate(${f1(kx)} ${f1(ky)}) rotate(4)`}><ellipse rx={150} ry={62} fill={c.dark} /><ellipse rx={92} ry={36} fill={c.line} opacity={0.6} /></g>); }
    out.push(<rect key={`j${i}`} x={0} y={y0 - 12} width={w} height={24} fill={c.line} />, <rect key={`jl${i}`} x={0} y={y0 + 12} width={w} height={12} fill={c.light} opacity={0.5} />);
  }
  return <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>{out}</svg>;
});

/* ------------------------------------------------------------------------------------------------ light */
/** THE LAMP'S LIGHT over everything drawn so far, in the picture's px: full light inside the pool, shade outside.
    It multiplies with a neutral grey: only brightness changes, so skin and paper keep their own hue. `r`: [half width, half height] of the pool;
    `dark` 0..1 how deep the shade gets; `soft` 0..1 where the falloff starts (0.35 = early and soft); `top` more shade from the top edge
    down to that y (behind a headline). */
export const LampPool: React.FC<{id: string; at: Pt; r: Pt; dark?: number; soft?: number; top?: [number, number]; warm?: number; t?: number}> = ({id, at, r, dark = 0.72, soft = 0.4, top, warm = 0.16, t = 0}) => {
  const grey = (k: number) => { const v = Math.round(255 * (1 - dark * k)); return `rgb(${v}, ${v}, ${v})`; };
  const fl = 1 + 0.012 * Math.sin(t * 2.1) + 0.008 * Math.sin(t * 5.3 + 1);
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <radialGradient id={`${id}s`} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={1} gradientTransform={`translate(${f1(at[0])} ${f1(at[1])}) scale(${f1(r[0] * fl)} ${f1(r[1] * fl)})`}>
          <stop offset="0" stopColor={grey(0)} /><stop offset={soft} stopColor={grey(0)} /><stop offset={lerp(soft, 1, 0.5)} stopColor={grey(0.52)} /><stop offset="1" stopColor={grey(1)} />
        </radialGradient>
        <radialGradient id={`${id}w`} gradientUnits="userSpaceOnUse" cx={0} cy={0} r={1} gradientTransform={`translate(${f1(at[0])} ${f1(at[1])}) scale(${f1(r[0] * 0.85)} ${f1(r[1] * 0.85)})`}>
          <stop offset="0" stopColor="#FFD98A" stopOpacity={warm} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} />
        </radialGradient>
        {top && <linearGradient id={`${id}t`} gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={0} y2={top[0]}><stop offset="0.5" stopColor="#0C0805" stopOpacity={top[1]} /><stop offset="1" stopColor="#0C0805" stopOpacity={0} /></linearGradient>}
      </defs>
      <rect width={1080} height={1920} fill={`url(#${id}w)`} style={{mixBlendMode: 'soft-light'}} />
      <rect width={1080} height={1920} fill={`url(#${id}s)`} style={{mixBlendMode: 'multiply'}} />
      {top && <rect width={1080} height={top[0]} fill={`url(#${id}t)`} />}
    </svg>
  );
};

/* ------------------------------------------------------------------------------------------------ the open book */
/** an OPEN BOOK lying on the table, in plane units. Its right page is x 0 to `w`, y 0 to `h`; the left page is x -w to 0; the fold is
    x = 0. `right` / `left`: what is printed on each page (drawn in the page's own units: the page's left top corner is 0,0). `turn` 0..1: a leaf that is
    turned from right to left; `leaf`: [its front, its back]. */
export const BookBody: React.FC<{w: number; h: number; left?: React.ReactNode; right?: React.ReactNode; cover?: string; thick?: number; paper?: string; turn?: number; leaf?: [React.ReactNode, React.ReactNode]; shadow?: number}> =
  ({w, h, left, right, cover = '#4A1F1A', thick = 70, paper = PAGE, turn = 0, leaf, shadow = 1}) => {
    const abs = (x: number, y: number, ww: number, hh: number, s: React.CSSProperties = {}): React.CSSProperties => ({position: 'absolute', left: x, top: y, width: ww, height: hh, ...s});
    // the block of pages under the top page: thin lines of paper, seen along the lower edge and the side
    const block = (side: 1 | -1) => (
      <React.Fragment key={side}>
        <div style={abs(side > 0 ? 0 : -w - thick * 0.6, 20, w + thick * 0.6, h + thick - 20, {background: `repeating-linear-gradient(180deg, ${PAGE_EDGE} 0 9px, #A48E60 9px 13px)`, borderRadius: side > 0 ? '0 22px 26px 0' : '22px 0 0 26px', boxShadow: `0 0 0 9px ${INK}`})} />
        <div style={abs(side > 0 ? 0 : -w, 0, w, h, {background: paper, boxShadow: `0 0 0 8px ${INK}`, borderRadius: side > 0 ? '0 14px 18px 0' : '14px 0 0 18px'})} />
      </React.Fragment>
    );
    const page = (side: 1 | -1, el: React.ReactNode) => (
      <div style={abs(side > 0 ? 0 : -w, 0, w, h, {overflow: 'hidden', borderRadius: side > 0 ? '0 14px 18px 0' : '14px 0 0 18px'})}>
        <div style={abs(0, 0, w, h, {background: `linear-gradient(${side > 0 ? 90 : 270}deg, rgba(74,48,20,0.62) 0%, rgba(96,66,30,0.3) 3.5%, rgba(120,88,44,0.1) 9%, rgba(255,250,232,0.36) 24%, rgba(255,250,232,0) 52%, rgba(120,88,44,0.16) 100%)`})} />
        {el}
      </div>
    );
    return (
      <>
        <div style={abs(-w - thick * 1.5 + 60, -thick * 0.6 + 90, 2 * w + thick * 3, h + thick * 2.9, {background: '#0A0604', opacity: 0.6 * shadow, filter: 'blur(60px)', borderRadius: 60})} />
        <div style={abs(-w - thick * 1.5, -thick * 0.6, 2 * w + thick * 3, h + thick * 2.6, {background: `linear-gradient(180deg, ${cover}, ${mixHex(cover, '#000000', 0.45)})`, boxShadow: `0 0 0 10px ${INK}`, borderRadius: 40})} />
        {block(-1)}{block(1)}
        {page(-1, left)}{page(1, right)}
        <div style={abs(-5, 0, 10, h, {background: '#4A3114', opacity: 0.75})} />
        {turn > 0.002 && turn < 0.998 && leaf && <Leaf w={w} h={h} turn={turn} paper={paper} front={leaf[0]} back={leaf[1]} />}
      </>
    );
  };
/** one leaf on its way over: a bent sheet in eight strips, hinged at the fold (x = 0) */
const Leaf: React.FC<{w: number; h: number; turn: number; paper: string; front: React.ReactNode; back: React.ReactNode}> = ({w, h, turn, paper, front, back}) => {
  const N = 10, sw = w / N, bend = Math.sin(Math.PI * c01(turn)) * 62, base = -180 * turn + bend * 0.5;   // the free edge lags behind the hinge
  const strip = (i: number): React.ReactNode => {
    if (i >= N) return null;
    const face = (el: React.ReactNode, isBack: boolean) => (
      <div style={{position: 'absolute', left: 0, top: 0, width: sw + 1.5, height: h, overflow: 'hidden', backfaceVisibility: 'hidden', background: paper, ...(isBack ? {transform: 'rotateY(180deg)'} : {}), boxShadow: i === N - 1 ? `inset ${isBack ? 8 : -8}px 0 0 ${INK}` : undefined, borderTop: `8px solid ${INK}`, borderBottom: `8px solid ${INK}`, boxSizing: 'border-box'}}>
        <div style={{position: 'absolute', left: isBack ? -(w - (i + 1) * sw) : -i * sw, top: -8, width: w, height: h}}>{el}</div>
        <div style={{position: 'absolute', inset: 0, background: '#3A2410', opacity: (isBack ? 0.05 : 0.1) + 0.3 * Math.abs(Math.sin((base - (bend * (i + 0.5)) / N) * R)) * (isBack ? 0.6 : 1)}} />
      </div>
    );
    return (
      <div key={i} style={{position: 'absolute', left: i === 0 ? 0 : sw, top: 0, width: sw, height: h, transformOrigin: '0 50%', transformStyle: 'preserve-3d', transform: `rotateY(${(i === 0 ? base : -bend / N).toFixed(3)}deg)`}}>
        {face(front, false)}{face(back, true)}{strip(i + 1)}
      </div>
    );
  };
  return (
    <>
      <div style={{position: 'absolute', left: turn < 0.5 ? 0 : -w * Math.abs(Math.cos(turn * Math.PI)), top: 0, width: w * Math.abs(Math.cos(turn * Math.PI)) + 60, height: h, background: '#1A0E04', opacity: 0.28 * Math.sin(Math.PI * turn), filter: 'blur(50px)'}} />
      <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, transformStyle: 'preserve-3d'}}>{strip(0)}</div>
    </>
  );
};
/** a page of ordinary book print that nobody is meant to read: soft grey strokes in the rhythm of words */
export const GreyPrint: React.FC<{x: number; y: number; w: number; lines: number; size?: number; lead?: number; seed?: number; ink?: string; k?: number}> = React.memo(({x, y, w, lines, size = 40, lead = 74, seed = 1, ink = '#7A6A52', k = 0.62}) => {
  const out: React.ReactNode[] = [];
  for (let l = 0; l < lines; l++) {
    let cx = l % 7 === 0 ? size * 1.6 : 0, i = 0; const end = l % 7 === 6 ? w * (0.4 + 0.4 * h1(l, seed)) : w;
    while (cx < end - size) { const ww = Math.min(end - cx, size * (1.1 + 3.4 * h1(l * 31 + i, seed))); out.push(<rect key={`${l}-${i}`} x={f1(cx)} y={l * lead + (h1(l * 17 + i, seed + 2) - 0.5) * 2} width={f1(ww)} height={size * 0.5} rx={size * 0.2} />); cx += ww + size * 0.5; i++; }
  }
  return <svg style={{position: 'absolute', left: x, top: y, overflow: 'visible'}} width={w} height={lines * lead}><g fill={ink} opacity={k}>{out}</g></svg>;
});

/* ------------------------------------------------------------------------------------------------ BiblePage */
/** James 2:24, ESV, in the four lines of the page. The words are numbered 0 to 13; V24 names the ones the shots need. */
export const VERSE_24 = ['You see that a', 'person is justified', 'by works and', 'not by faith alone.'];
export const V24 = {You: 0, person: 4, is: 5, justified: 6, by: 7, works: 8, and: 9, not: 10, by2: 11, faith: 12, alone: 13} as const;
/** the page in plane units: w, h, the size of its type, the first baseline of verse 24, the left edge of the column */
export const BIBLE = {w: 2420, h: 3330, size: 240, x: 268, lead: 1.13, y24: 2060} as const;
/** the boxes of verse 24 in plane units (call after useFaithFonts() is true) */
export const verseWords = (): SetWord[] => typeset(VERSE_24, {x: BIBLE.x, y: BIBLE.y24, size: BIBLE.size, leading: BIBLE.lead});
/** plane point: `u` 0..1 along word i, `v` in type sizes below (+) or above (-) its baseline */
export const wordPoint = (words: SetWord[], i: number, u = 0.5, v = 0): Pt => { const w = words[i]; return [w.x + w.width * u, w.y + v * w.size]; };
/** THE OPEN ENGLISH BIBLE on the reader's table, in plane units: put it inside <Plane cam>. Its right page holds the end of the page with
    James 2:23 and 24. `look(i)` styles each word of verse 24 (light, ink, bold). `quiet` 0..1 how far the print above is dimmed. Above verse 24 there
    are only soft lines in the rhythm of print: words there stood under the phone's clock and icons, cut off. `header`: the page's own JAMES 2. */
export const BiblePage: React.FC<{look?: (i: number) => WordLook | undefined; quiet?: number; blurAbove?: number; num?: boolean; header?: boolean}> = ({look, quiet = 0.35, blurAbove = 0, num = true, header = false}) => {
  const ok = useFaithFonts();
  if (!ok) return null;
  const v24 = verseWords(), pitch = BIBLE.size * BIBLE.lead, rows = 5;
  return (
    <BookBody w={BIBLE.w} h={BIBLE.h} thick={86} cover="#23272E"
      left={<GreyPrint x={260} y={300} w={1900} lines={11} size={130} lead={270} seed={5} />}
      right={<>
        {header && <div style={{position: 'absolute', left: 0, top: 210, width: BIBLE.w, textAlign: 'center', fontFamily: SERIF, fontWeight: 600, fontSize: 130, letterSpacing: 26, color: PRINT_QUIET}}>JAMES 2</div>}
        <div style={{position: 'absolute', left: 0, top: 0, width: BIBLE.w, height: BIBLE.y24, opacity: 1 - quiet, ...(blurAbove ? {filter: `blur(${blurAbove}px)`} : {})}}><GreyPrint x={BIBLE.x} y={BIBLE.y24 - pitch * (rows + 0.32) - BIBLE.size * 0.52} w={1880} lines={rows} size={150} lead={pitch} seed={11} /></div>
        {num && <span style={{position: 'absolute', left: BIBLE.x - 150, width: 130, textAlign: 'right', top: BIBLE.y24 - 205, fontFamily: SERIF, fontWeight: 700, fontSize: 112, color: RED}}>24</span>}
        <Words words={v24} look={look} />
      </>} />
  );
};

/* ------------------------------------------------------------------------------------------------ BookSpread */
/** AN OPEN PICTURE BOOK (the history book of shot 6), in plane units: right page x 0 to 1500, y 0 to 2050. `picture` = the real scan printed ON
    the right page (`crop` in the scan's own px), `caption` under it in clear capitals. `turn` 0..1 turns the leaf that lay over it. */
export const SPREAD = {w: 1500, h: 2050, pic: {x: 260, y: 170, w: 980}} as const;
export const BookSpread: React.FC<{picture?: RealSrc; caption?: string; sub?: string; /** where the picture comes from: one short line each */ source?: string[]; turn?: number; left?: React.ReactNode; right?: React.ReactNode; cover?: string}> = ({picture, caption, sub, source, turn = 1, left, right, cover = '#2F4458'}) => {
  useFaithFonts();
  const text = (seed: number) => <GreyPrint x={170} y={230} w={1160} lines={21} size={44} lead={78} seed={seed} />;
  const pw = SPREAD.pic.w, ph = picture ? (pw * (picture.crop[3] - picture.crop[1])) / (picture.crop[2] - picture.crop[0]) : 0;
  return (
    <BookBody w={SPREAD.w} h={SPREAD.h} thick={64} cover={cover} turn={turn} leaf={[text(9), text(12)]} left={left ?? text(4)}
      right={right ?? (picture ? <>
        <Scan src={picture} x={SPREAD.pic.x} y={SPREAD.pic.y} w={pw} frame />
        {caption && <div style={{position: 'absolute', left: 60, width: SPREAD.w - 120, top: SPREAD.pic.y + ph + 28, display: 'flex', flexDirection: 'column', alignItems: 'center', whiteSpace: 'nowrap', color: PRINT, lineHeight: 1.05}}>
          <span data-txt="label" data-cap="0.65" data-g="name" style={{fontFamily: SERIF, fontWeight: 700, fontSize: 104, letterSpacing: 4}}>{caption}</span>
          {sub && <span data-txt="label" data-cap="0.65" data-g="name" style={{fontFamily: SERIF, fontWeight: 700, fontSize: 96, letterSpacing: 3, color: '#4E4030'}}>{sub}</span>}
          {source?.map((s, i) => <span key={s} data-txt="note" data-cap="0.7" data-g="source" style={{fontFamily: FONT.caption, fontWeight: 800, fontSize: 66, letterSpacing: 1, lineHeight: 1.1, marginTop: i ? 0 : 14, color: '#4E4030'}}>{s}</span>)}</div>}
        {/* the page's own bend lies over the picture too: shade at the fold, a soft light where the paper rises */}
        <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(90deg, rgba(40,24,8,0.6) 0%, rgba(40,24,8,0.26) 7%, rgba(40,24,8,0) 20%, rgba(255,240,205,0.16) 34%, rgba(255,240,205,0) 56%, rgba(40,24,8,0.16) 100%)'}} />
      </> : text(7))} />
  );
};

/* ------------------------------------------------------------------------------------------------ RealSheet */
export type RealSrc = {file: string; /** the scan's own size */ size: [number, number]; /** the part shown: x0, y0, x1, y1 in the scan's px */ crop: [number, number, number, number]};
/** THE TWO REAL IMAGES (docs/faith/images.md). Never altered: only cropped, lit and laid on a sheet. */
export const REAL = {
  /** Luther by Cranach, 1528: the dark strips at both sides of the photograph are cropped off */
  cranach: {file: 'faith/real/luther_cranach_1528.jpg', size: [2148, 3400], crop: [104, 40, 2052, 2500]} as RealSrc,
  /** Das Newe Testament Deutzsch, 1522, Romans 3: the whole leaf */
  page1522: {file: 'faith/real/luther_nt_1522_p245.jpg', size: [1500, 2100], crop: [96, 104, 1392, 2010]} as RealSrc,
  /** the same leaf, only the top half: the letters are big (shot 12) */
  page1522Top: {file: 'faith/real/luther_nt_1522_p245.jpg', size: [1500, 2100], crop: [150, 120, 1240, 860]} as RealSrc,
};
/** "alleyn durch de glawben" (Romans 3:28), and "alleyn" alone, in the px of the 1522 scan */
export const RING_1522: [number, number, number, number] = [592, 555, 908, 590];
export const RING_ALLEYN: [number, number, number, number] = [592, 555, 668, 590];
const Scan: React.FC<{src: RealSrc; x: number; y: number; w: number; frame?: boolean}> = ({src, x, y, w, frame}) => {
  const [x0, y0, x1, y1] = src.crop, k = w / (x1 - x0);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: (y1 - y0) * k, overflow: 'hidden', ...(frame ? {boxShadow: `0 0 0 7px ${INK}`} : {})}}>
      <Img src={staticFile(src.file)} style={{position: 'absolute', left: -x0 * k, top: -y0 * k, width: src.size[0] * k, height: src.size[1] * k, maxWidth: 'none'}} />
    </div>
  );
};
/** a point of the scan (its own px) on the sheet, in plane units */
export const scanPoint = (src: RealSrc, w: number, p: Pt): Pt => { const k = w / (src.crop[2] - src.crop[0]); return [(p[0] - src.crop[0]) * k, (p[1] - src.crop[1]) * k]; };
/** A REAL SCAN ON A SHEET that lies on the table, in plane units: its left top corner is 0,0 and it is `w` wide (`<div>` it where you want it, or
    use `x`, `y`, `rot`). Thickness, a bent corner's shade, its shadow on the wood. `lift` 0..1: it is still in the hand (0 = it lies down).
    `ring`: a ring of light that closes on a box of the scan (k 0..1); all the rest of the sheet goes a little darker with it.
    `plain`: the large plain-English line that goes with the proof, on its own white slip under the ringed line ("ALONE THROUGH FAITH"), k 0..1.
    `label`: the small source label along the sheet's lower edge. Both may also be drawn by the shot, in the picture's px, with <PlainLine>. */
export const RealSheet: React.FC<{src: RealSrc; w: number; x?: number; y?: number; rot?: number; lift?: number; ring?: {box: [number, number, number, number]; k: number}; plain?: {text: string; k?: number; size?: number; gap?: number}; label?: string; labelSize?: number; id?: string}> =
  ({src, w, x = 0, y = 0, rot = 0, lift = 0, ring, plain, label, labelSize, id = 'rs'}) => {
    useFaithFonts();
    const k = w / (src.crop[2] - src.crop[0]), h = (src.crop[3] - src.crop[1]) * k, th = w * 0.006, u = w / 100;
    const rk = ring ? c01(ring.k) : 0, B = ring ? ([...scanPoint(src, w, [ring.box[0], ring.box[1]]), ...scanPoint(src, w, [ring.box[2], ring.box[3]])] as [number, number, number, number]) : [0, 0, 0, 0];
    const grow = 1 + 1.6 * Math.pow(1 - ease(rk), 2), bw = (B[2] - B[0]) / 2 + u * 1.5, bh = (B[3] - B[1]) / 2 + u * 0.45, cx = (B[0] + B[2]) / 2, cy = (B[1] + B[3]) / 2, rw = bw * grow, rh = bh * (1 + 3 * Math.pow(1 - ease(rk), 2)), rr = Math.min(rw, rh);
    const lab = labelSize ?? u * 3.6, pk = plain ? c01(plain.k ?? 1) : 0, ps = plain?.size ?? u * 7.6;
    return (
      <div style={{position: 'absolute', left: x, top: y, width: w, height: h, transform: `rotate(${rot}deg)`, transformOrigin: '50% 50%'}}>
        <div style={{position: 'absolute', left: u * (1.2 + 5 * lift), top: u * (1.8 + 8 * lift), width: w, height: h, background: '#0A0604', opacity: 0.55 - 0.2 * lift, filter: `blur(${u * (1.2 + 3 * lift)}px)`}} />
        {/* the sheet's thickness: a light edge below and at the right */}
        <div style={{position: 'absolute', left: th * 0.6, top: th, width: w, height: h, background: '#B9A47A', boxShadow: `0 0 0 ${u * 0.3}px ${INK}`}} />
        <div style={{position: 'absolute', left: 0, top: 0, width: w, height: h, overflow: 'hidden', boxShadow: `0 0 0 ${u * 0.3}px ${INK}`}}>
          <Scan src={src} x={0} y={0} w={w} />
          {/* lamp light and the sheet's own waves: only light and shade, the print is untouched */}
          <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(104deg, rgba(255,226,160,0.16) 0%, rgba(255,226,160,0) 34%, rgba(60,36,12,0.1) 52%, rgba(255,232,180,0.08) 68%, rgba(50,30,10,0.22) 100%)'}} />
          {ring && rk > 0 && (
            <svg style={{position: 'absolute', left: 0, top: 0}} width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
              <defs>
                <mask id={`${id}m`}><rect width={w} height={h} fill="#fff" /><rect x={cx - rw} y={cy - rh} width={2 * rw} height={2 * rh} rx={rr} fill="#000" filter={`url(#${id}b)`} /></mask>
                <filter id={`${id}b`} x="-30%" y="-80%" width="160%" height="260%"><feGaussianBlur stdDeviation={u * 0.5} /></filter>
                <filter id={`${id}g`} x="-40%" y="-120%" width="180%" height="340%"><feGaussianBlur stdDeviation={u * 0.9} /></filter>
              </defs>
              <rect width={w} height={h} fill="#120B05" opacity={0.52 * ease(rk)} mask={`url(#${id}m)`} />
              <rect x={cx - rw} y={cy - rh} width={2 * rw} height={2 * rh} rx={rr} fill="none" stroke="#FFC84A" strokeWidth={u * 1.5} opacity={0.75 * ease(rk * 1.6)} filter={`url(#${id}g)`} />
              <rect x={cx - rw} y={cy - rh} width={2 * rw} height={2 * rh} rx={rr} fill="none" stroke="#FFDF7E" strokeWidth={u * 0.55} opacity={ease(rk * 2)} />
            </svg>
          )}
        </div>
        {plain && pk > 0.01 && (
          <div data-txt="key" data-cap="0.7" style={{position: 'absolute', left: cx || w / 2, top: (B[3] || h * 0.5) + (plain.gap ?? u * 5), transform: `translate(-50%, 0) scale(${lerp(0.9, 1, ease(pk * 1.5)).toFixed(4)})`, transformOrigin: '50% 0', opacity: pk >= 0.05 ? 1 : 0, background: '#FBF5E4', boxShadow: `0 0 0 ${u * 0.35}px ${INK}, 0 ${u}px ${u * 2.4}px rgba(0,0,0,0.5)`, borderRadius: u, padding: `${ps * 0.18}px ${ps * 0.42}px`, fontFamily: FONT.caption, fontWeight: 800, fontSize: ps, lineHeight: 1.1, whiteSpace: 'nowrap', color: INK}}>{plain.text}</div>
        )}
        {label && <div data-txt="label" data-cap="0.7" style={{position: 'absolute', left: 0, width: w, top: h + u * 1.6, textAlign: 'center', fontFamily: FONT.caption, fontWeight: 800, fontSize: lab, letterSpacing: lab * 0.04, color: '#FFF6DE', WebkitTextStroke: `${lab * 0.16}px ${INK}`, paintOrder: 'stroke fill', whiteSpace: 'nowrap'}}>{label}</div>}
      </div>
    );
  };
/** the plain-English line that goes with a proof, in the PICTURE's px (upright to the viewer): a white slip with bold capitals. `words` that are in
    `strong` are red. `k` 0..1 pops it in. */
export const PlainLine: React.FC<{text: string; x?: number; y: number; size?: number; k?: number; strong?: string[]; sub?: string}> = ({text, x = 540, y, size = 72, k = 1, strong = [], sub}) => {
  useFaithFonts();
  if (k <= 0.01) return null;
  return (
    <div style={{position: 'absolute', left: x, top: y, transform: `translate(-50%, 0) scale(${lerp(0.9, 1, ease(k * 1.4)).toFixed(4)})`, transformOrigin: '50% 0', background: '#FBF5E4', borderRadius: 14, boxShadow: `0 0 0 5px ${INK}, 0 16px 34px rgba(0,0,0,0.5)`, padding: `${size * 0.2}px ${size * 0.42}px`, textAlign: 'center', whiteSpace: 'nowrap'}}>
      <div data-txt="key" data-cap="0.7" style={{fontFamily: FONT.caption, fontWeight: 800, fontSize: size, lineHeight: 1.1, color: INK}}>{text.split(' ').map((w, i) => <span key={i} style={{color: strong.includes(w) ? RED : INK}}>{i ? ' ' : ''}{w}</span>)}</div>
      {sub && <div data-txt="note" data-cap="0.7" style={{fontFamily: FONT.caption, fontWeight: 800, fontSize: Math.max(40, size * 0.5), marginTop: size * 0.08, color: '#6B5E4C'}}>{sub}</div>}
    </div>
  );
};

/* ------------------------------------------------------------------------------------------------ QuillLine */
type Stroke = string; // "M x y C ..." in a box: cap height 100, baseline 0, y down (capitals from -100 to 0)
/** plain pen capitals, drawn stroke by stroke in the order a hand writes them (width of the letter, strokes) */
const CAPS: Record<string, [number, Stroke[]]> = {
  A: [84, ['M 6 0 C 18 -32, 32 -72, 43 -101', 'M 43 -101 C 52 -70, 66 -34, 79 1', 'M 20 -35 C 36 -38, 52 -37, 67 -35']],
  L: [62, ['M 12 -101 C 10 -66, 11 -34, 11 -3 C 28 0, 42 -2, 58 -5']],
  O: [94, ['M 50 -100 C 18 -102, 6 -74, 7 -48 C 8 -20, 24 2, 47 1 C 74 0, 87 -24, 86 -52 C 85 -80, 70 -100, 46 -99']],
  N: [84, ['M 11 1 C 12 -34, 11 -68, 11 -100', 'M 11 -100 C 32 -70, 52 -34, 73 0', 'M 73 0 C 72 -34, 73 -68, 74 -101']],
  E: [66, ['M 58 -97 C 42 -101, 26 -100, 12 -98 C 11 -66, 11 -34, 11 -3 C 28 1, 44 -1, 60 -4', 'M 13 -52 C 28 -54, 40 -53, 51 -52']],
  T: [74, ['M 4 -97 C 26 -101, 50 -100, 71 -97', 'M 38 -98 C 37 -66, 38 -32, 37 1']],
  H: [82, ['M 11 -101 C 10 -66, 12 -32, 11 1', 'M 71 -101 C 70 -66, 72 -32, 71 1', 'M 12 -51 C 32 -53, 52 -52, 70 -51']],
  R: [76, ['M 11 1 C 12 -34, 11 -68, 11 -99 C 36 -106, 63 -98, 62 -74 C 61 -52, 36 -46, 13 -47', 'M 34 -47 C 46 -32, 58 -14, 72 1']],
  U: [80, ['M 10 -101 C 9 -66, 5 -22, 24 -5 C 40 6, 62 0, 68 -24 C 72 -48, 70 -76, 71 -101']],
  G: [90, ['M 80 -80 C 68 -100, 40 -106, 22 -84 C 2 -58, 4 -18, 30 -3 C 50 7, 74 -2, 80 -18 C 81 -28, 81 -36, 81 -45 C 72 -46, 62 -46, 52 -45']],
  F: [62, ['M 58 -97 C 42 -101, 26 -100, 12 -98 C 11 -66, 12 -34, 11 1', 'M 13 -52 C 28 -54, 38 -53, 49 -52']],
  I: [28, ['M 13 -101 C 12 -66, 14 -34, 13 1']],
  P: [70, ['M 11 1 C 12 -34, 11 -68, 11 -99 C 38 -107, 65 -98, 64 -73 C 63 -49, 36 -42, 13 -44']],
  M: [104, ['M 9 1 C 12 -34, 15 -68, 19 -100', 'M 19 -100 C 30 -72, 41 -46, 52 -22 C 63 -46, 74 -72, 85 -101', 'M 85 -101 C 89 -68, 92 -34, 95 0']],
  W: [116, ['M 5 -101 C 14 -66, 22 -34, 31 0 C 41 -32, 49 -62, 58 -92 C 66 -62, 75 -32, 85 0 C 94 -34, 102 -68, 110 -101']],
  K: [76, ['M 11 -101 C 10 -66, 12 -32, 11 1', 'M 66 -100 C 50 -80, 32 -62, 14 -47 C 34 -34, 54 -16, 70 0']],
  C: [82, ['M 76 -80 C 62 -104, 34 -104, 18 -82 C 0 -56, 4 -18, 28 -3 C 48 7, 68 -2, 77 -20']],
  J: [50, ['M 38 -101 C 37 -66, 40 -30, 32 -10 C 26 3, 10 3, 3 -8']],
  S: [68, ['M 58 -84 C 46 -106, 12 -104, 11 -78 C 10 -54, 58 -56, 58 -28 C 58 4, 18 6, 6 -16']],
  B: [72, ['M 11 1 C 12 -34, 11 -68, 11 -99 C 34 -105, 56 -96, 54 -76 C 53 -58, 34 -53, 14 -53 C 40 -56, 66 -46, 64 -26 C 62 -2, 34 2, 11 0']],
  Y: [74, ['M 5 -101 C 14 -80, 24 -62, 37 -50', 'M 70 -101 C 58 -74, 42 -50, 38 -30 C 37 -20, 37 -8, 37 1']],
  D: [86, ['M 11 1 C 12 -34, 11 -68, 11 -99 C 50 -106, 78 -84, 78 -50 C 78 -14, 48 4, 11 0']],
};
type PenPt = {x: number; y: number; a: number};
const CURVES = new Map<string, PenPt[][]>();
/** samples each stroke into points (cubic pieces and lines only: exactly what CAPS uses) */
const strokesOf = (ch: string): PenPt[][] => {
  const m = CURVES.get(ch); if (m) return m;
  const out = (CAPS[ch]?.[1] ?? []).map((d) => {
    const n = d.match(/-?\d+(\.\d+)?/g)!.map(Number), pts: PenPt[] = []; let p: Pt = [n[0], n[1]];
    for (let i = 2; i + 5 < n.length + 0; i += 6) {
      const [ax, ay, bx, by, cx, cy] = n.slice(i, i + 6);
      for (let q = pts.length ? 1 : 0; q <= 18; q++) { const u = q / 18, v = 1 - u; pts.push({x: v * v * v * p[0] + 3 * v * v * u * ax + 3 * v * u * u * bx + u * u * u * cx, y: v * v * v * p[1] + 3 * v * v * u * ay + 3 * v * u * u * by + u * u * u * cy, a: 0}); }
      p = [cx, cy];
    }
    pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)]; q.a = Math.atan2(b.y - a.y, b.x - a.x); });
    return pts;
  });
  CURVES.set(ch, out); return out;
};
export type InkWord = {text: string; /** left end and baseline, plane units */ x: number; y: number; /** height of the capitals */ cap: number; /** extra space between letters (in cap/100) */ gap?: number};
type InkStroke = {pts: PenPt[]; len: number; s0: number};
const inkStrokes = (w: InkWord): {strokes: InkStroke[]; total: number; width: number} => {
  const k = w.cap / 100, strokes: InkStroke[] = []; let cx = 0, s = 0;
  [...w.text].forEach((ch, ci) => {
    if (ch === ' ') { cx += 46; return; }
    const dy = (h1(ci, w.text.length) - 0.5) * 4, tilt = (h1(ci, w.text.length + 3) - 0.5) * 0.05;   // a hand, not a stamp
    strokesOf(ch).forEach((st) => {
      const pts = st.map((q) => ({x: w.x + (cx + q.x - q.y * tilt) * k, y: w.y + (q.y + dy) * k, a: q.a}));
      let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      strokes.push({pts, len, s0: s}); s += len + w.cap * 0.42;   // the pen is in the air between two strokes: that takes a moment too
    });
    cx += (CAPS[ch]?.[0] ?? 50) + 15 + (w.gap ?? 0);
  });
  return {strokes, total: Math.max(1, s - w.cap * 0.42), width: (cx - 15) * k};
};
export const inkWidth = (text: string, cap: number, gap = 0) => inkStrokes({text, x: 0, y: 0, cap, gap}).width;
/** half the width of the pen's line where it runs at angle a: broad on the way down, fine across (a cut quill held at 35 degrees) */
const nib = (a: number, cap: number) => cap * (0.034 + 0.05 * Math.abs(Math.sin(a + 0.6)));
/** WHERE THE PEN IS when the word is written to `k` (0..1): the nib's point in plane units, and `down` (false = in the air between two strokes).
    Put the quill's nib here, through planePoint(). */
export const penAt = (w: InkWord, k: number): {p: Pt; down: boolean} => {
  const {strokes, total} = inkStrokes(w), s = c01(k) * total;
  for (let i = 0; i < strokes.length; i++) {
    const st = strokes[i];
    if (s <= st.s0 + st.len) {
      if (s < st.s0) { const a = strokes[i - 1].pts[strokes[i - 1].pts.length - 1], b = st.pts[0], u = (s - (strokes[i - 1].s0 + strokes[i - 1].len)) / (st.s0 - strokes[i - 1].s0 - strokes[i - 1].len); return {p: [lerp(a.x, b.x, ease(u)), lerp(a.y, b.y, ease(u)) - w.cap * 0.1 * Math.sin(Math.PI * u)], down: false}; }
      let d = s - st.s0; for (let j = 1; j < st.pts.length; j++) { const a = st.pts[j - 1], b = st.pts[j], l = Math.hypot(b.x - a.x, b.y - a.y); if (d <= l) return {p: [lerp(a.x, b.x, d / (l || 1)), lerp(a.y, b.y, d / (l || 1))], down: true}; d -= l; }
    }
  }
  const e = strokes[strokes.length - 1].pts; return {p: [e[e.length - 1].x, e[e.length - 1].y], down: true};
};
export const INK_WET = '#17100C', INK_DRY = '#3E2A1A', INK_PALE = '#A08A66';
const mixHex = (a: string, b: string, k: number) => { const q = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), A = q(a), B = q(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], c01(k))).toString(16).padStart(2, '0')).join(''); };
export {mixHex};
/** ONE WORD IN INK, as plain pen capitals, SVG content in plane units. `write` 0..1 how much is written; `wet` 1 = wet and shining, 0 = dry and
    dull; `pale` 0..1 the ink loses its colour; `dust` 0..1 it lifts off the paper in grains from the first letter to the last (1 = gone). `t` moves
    the shine and the grains. */
export const InkWordArt: React.FC<{w: InkWord; write?: number; wet?: number; pale?: number; dust?: number; t?: number; color?: string; seed?: number}> = ({w, write = 1, wet = 0, pale = 0, dust = 0, t = 0, color, seed = 1}) => {
  const {strokes, total, width} = inkStrokes(w), s = c01(write) * total, col = color ?? mixHex(mixHex(INK_DRY, INK_WET, wet), INK_PALE, pale), cap = w.cap;
  const body: string[] = [], shine: string[] = [], grains: React.ReactNode[] = [];
  // dust: every piece of line has its own moment to go, earlier at the left; a piece that has gone is a grain in the air
  const gone = (x: number, i: number) => c01(dust * 1.9 - 0.62 * ((x - w.x) / width) - 0.28 * h1(i, seed));
  strokes.forEach((st, si) => {
    let d = st.s0; const L: string[] = [], Rr: string[] = [];
    const flush = () => { if (L.length > 1) body.push(`M ${L.join(' L ')} L ${Rr.reverse().join(' L ')} Z`); L.length = 0; Rr.length = 0; };
    st.pts.forEach((q, i) => {
      if (i) d += Math.hypot(q.x - st.pts[i - 1].x, q.y - st.pts[i - 1].y);
      if (d > s) { flush(); return; }
      const id = si * 100 + i, g = dust > 0 ? gone(q.x, si * 40 + Math.floor(i / 3)) : 0, end = Math.min(i, st.pts.length - 1 - i), hw = nib(q.a, cap) * (end === 0 ? 0.72 : 1) * (1 + 0.05 * Math.sin(i * 0.55 + si * 2 + seed)) * (1 - g);
      if (g >= 0.98) flush();
      else { const nx = -Math.sin(q.a) * hw, ny = Math.cos(q.a) * hw; L.push(`${f1(q.x + nx)} ${f1(q.y + ny)}`); Rr.push(`${f1(q.x - nx)} ${f1(q.y - ny)}`); }
      if (g > 0.01 && g < 1 && i % 2 === 0) {
        const up = g * g * cap * (0.9 + 1.3 * h1(id, seed + 2)), drift = cap * (0.5 * g * (0.4 + h1(id, seed + 3)) + 0.07 * Math.sin(t * 2.6 + id)), r = cap * (0.018 + 0.03 * h1(id, seed + 4)) * (1 - g * 0.6);
        grains.push(<ellipse key={id} cx={f1(q.x + drift)} cy={f1(q.y - up)} rx={f1(r * 1.3)} ry={f1(r)} transform={`rotate(${f1(360 * h1(id, 5) + 90 * g)} ${f1(q.x + drift)} ${f1(q.y - up)})`} fill={mixHex(col, '#D8B878', g * 0.5)} opacity={1 - g * g} />);
      }
      if (wet > 0.05 && i > 1 && i < st.pts.length - 2) shine.push(`${shine.length && i > 2 ? 'L' : 'M'} ${f1(q.x - nib(q.a, cap) * 0.3)} ${f1(q.y - nib(q.a, cap) * 0.34)}`);
    });
    flush();
  });
  return (
    <g>
      {wet > 0.02 && <path d={body.join(' ')} fill="#3A2410" opacity={0.3 * wet} transform={`translate(${cap * 0.018} ${cap * 0.024})`} />}
      <path d={body.join(' ')} fill={col} stroke={col} strokeWidth={cap * 0.012} strokeLinejoin="round" opacity={1 - 0.25 * pale} />
      {wet > 0.05 && <path d={shine.join(' ')} fill="none" stroke="#FFE2A4" strokeWidth={cap * 0.018} strokeLinecap="round" strokeDasharray={`${cap * 0.3} ${cap * 0.9}`} strokeDashoffset={-cap * (0.22 + 0.06 * Math.sin(t * 1.4))} opacity={0.5 * wet * (0.8 + 0.2 * Math.sin(t * 7.3))} />}
      {grains}
    </g>
  );
};
/** THE WRITTEN LINE, the prop of the video (shots 11, 28, 29): his sheet of rag paper with ALONE (large) over THROUGH FAITH, in plain pen capitals, and the
    old words small and grey beside them as the proof. ONE shared piece, so the three shots show the same line. Plane units: the sheet is x 0 to 1500,
    y 0 to 1100; ALONE stands on y 430, THROUGH FAITH on y 800. */
export const QL = {
  w: 1500, h: 1100,
  alone: {text: 'ALONE', x: 184, y: 430, cap: 240, gap: 4} as InkWord,
  through: {text: 'THROUGH', x: 98, y: 800, cap: 118, gap: 0} as InkWord,
  faith: {text: 'FAITH', x: 958, y: 800, cap: 118, gap: 0} as InkWord,
} as const;
export const QuillLine: React.FC<{/** ALONE is written to here, 0..1 */ alone?: number; /** 1 = wet, 0 = dry */ wet?: number; pale?: number; dust?: number; /** THROUGH FAITH written to here, 0..1 */ through?: number; faith?: number; /** warm light on FAITH 0..1 */ faithK?: number; /** the small old words: 0..1 */ old?: number; /** hide everything but the sheet and FAITH */ only?: 'faith'; t?: number; sheet?: boolean; children?: React.ReactNode}> =
  ({alone = 1, wet = 0, pale = 0, dust = 0, through = 1, faith = 1, faithK = 0, old = 1, only, t = 0, sheet = true, children}) => {
    useFaithFonts();
    const oldInk = {fontFamily: SERIF, fontWeight: 600, fill: '#7C6748'};
    return (
      <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={QL.w} height={QL.h} viewBox={`0 0 ${QL.w} ${QL.h}`}>
        <defs>
          <linearGradient id="qlp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#F1E4C2" /><stop offset="0.6" stopColor="#E8D8AF" /><stop offset="1" stopColor="#D3BE8E" /></linearGradient>
          <filter id="qlb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={26} /></filter>
          <radialGradient id="qlf" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFD873" stopOpacity={0.95} /><stop offset="0.6" stopColor="#FFD873" stopOpacity={0.45} /><stop offset="1" stopColor="#FFD873" stopOpacity={0} /></radialGradient>
        </defs>
        {sheet && <g>
          <path d="M 24 30 L 1520 24 L 1532 1134 L 20 1140 Z" fill="#0A0604" opacity={0.55} filter="url(#qlb)" />
          <path d="M 4 6 L 420 0 L 900 7 L 1496 2 L 1500 420 L 1494 760 L 1500 1096 L 980 1100 L 460 1094 L 2 1100 L 6 640 L 0 300 Z" fill="url(#qlp)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          {/* laid lines of rag paper, and three ruled guide lines so faint that they only say "a hand wrote here" */}
          {Array.from({length: 17}, (_, i) => <path key={i} d={`M ${60 + i * 86} 12 L ${58 + i * 86} 1090`} stroke="#B79E6C" strokeWidth={2.4} opacity={0.22} />)}
          <path d={`M 90 ${QL.alone.y + 12} L 1410 ${QL.alone.y + 8} M 90 ${QL.through.y + 10} L 1410 ${QL.through.y + 8}`} stroke="#A88C5C" strokeWidth={3} opacity={0.35} />
        </g>}
        {faithK > 0.01 && <ellipse cx={QL.faith.x + 225} cy={QL.faith.y - 58} rx={330} ry={150} fill="url(#qlf)" opacity={faithK} />}
        {only !== 'faith' && <InkWordArt w={QL.alone} write={alone} wet={wet} pale={pale} dust={dust} t={t} seed={3} />}
        {only !== 'faith' && <InkWordArt w={QL.through} write={through} t={t} seed={5} />}
        <InkWordArt w={QL.faith} write={faith} t={t} seed={7} color={mixHex(INK_DRY, '#2A1708', faithK)} />
        {old > 0.01 && only !== 'faith' && <text x={QL.alone.x + 8} y={QL.alone.y + 92} fontSize={62} opacity={0.9 * old * (1 - dust)} {...oldInk}>alleyn</text>}
        {old > 0.01 && <text x={QL.through.x + 4} y={QL.through.y + 92} fontSize={62} opacity={0.9 * old} {...oldInk}>{only === 'faith' ? '' : 'durch den'}</text>}
        {old > 0.01 && <text x={QL.faith.x + 4} y={QL.faith.y + 92} fontSize={62} opacity={0.9 * old} {...oldInk}>glawben</text>}
        {children}
      </svg>
    );
  };

/* ------------------------------------------------------------------------------------------------ PapyrusLetter */
/** A FOLDED LETTER of the first century, SVG content around its own middle (0,0), `w` wide (its height is 0.36 w): a papyrus sheet folded to a
    strip and tied with a cord; the name on the outside in plain letters. `lift` 0..1 raises its near edge off the table (its shadow parts from it),
    `glow` 0..1 lamp light through the sheet: the ink warms. */
export const PapyrusLetter: React.FC<{name: string; x?: number; y?: number; w?: number; rot?: number; lift?: number; glow?: number; seed?: number}> = ({name, x = 0, y = 0, w = 420, rot = 0, lift = 0, glow = 0, seed = 1}) => {
  useFaithFonts();
  const W = 420, H = 152, k = w / W, id = `pl${name}${seed}`, e = (i: number, a = 3) => (h1(i, seed) - 0.5) * 2 * a;
  const edge = `M ${-W / 2 + e(1)} ${-H / 2 + e(2)} L ${-W * 0.2} ${-H / 2 + e(3)} L ${W * 0.16} ${-H / 2 + e(4)} L ${W / 2 + e(5)} ${-H / 2 + e(6)} L ${W / 2 + e(7)} ${-H * 0.1} L ${W / 2 - 5 + e(8)} ${H * 0.18} L ${W / 2 + e(9)} ${H / 2 + e(10)} L ${W * 0.1} ${H / 2 + e(11)} L ${-W * 0.3} ${H / 2 + e(12)} L ${-W / 2 + e(13)} ${H / 2 + e(14)} L ${-W / 2 + 6 + e(15)} ${H * 0.1} Z`;
  const cap = 74, tw = inkWidth(name, cap, 6), cordX = tw / 2 + 34;
  return (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${k.toFixed(4)})`}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mixHex('#E3CB92', '#FFE7A6', glow)} /><stop offset="0.7" stopColor={mixHex('#D2B577', '#FFD98A', glow)} /><stop offset="1" stopColor={mixHex('#B5955A', '#F0BC66', glow)} /></linearGradient>
        <filter id={`${id}b`} x="-20%" y="-40%" width="140%" height="190%"><feGaussianBlur stdDeviation={6 + 12 * lift} /></filter>
        <clipPath id={`${id}c`}><path d={edge} /></clipPath>
      </defs>
      <path d={edge} transform={`translate(${8 + 20 * lift} ${12 + 46 * lift})`} fill="#0A0604" opacity={0.55 - 0.22 * lift} filter={`url(#${id}b)`} />
      <g transform={`translate(0 ${f1(-26 * lift)}) scale(1 ${f1(1 - 0.06 * lift)})`}>
        {/* the folds: two more layers of the sheet under the top one */}
        <path d={edge} transform="translate(5 11)" fill="#A98A52" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d={edge} transform="translate(2 5)" fill="#C4A668" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <path d={edge} fill={`url(#${id}g)`} stroke={INK} strokeWidth={4.6} strokeLinejoin="round" />
        <g clipPath={`url(#${id}c)`}>
          {Array.from({length: 15}, (_, i) => <path key={`h${i}`} d={`M ${-W / 2} ${f1(-H / 2 + 5 + i * 10.4 + e(i + 20))} Q 0 ${f1(-H / 2 + 5 + i * 10.4 + e(i + 40, 4))} ${W / 2} ${f1(-H / 2 + 5 + i * 10.4 + e(i + 60))}`} fill="none" stroke="#8C6C38" strokeWidth={1.4 + h1(i, seed + 1)} opacity={0.34} />)}
          {Array.from({length: 30}, (_, i) => <path key={`v${i}`} d={`M ${f1(-W / 2 + i * 14.4 + e(i + 80))} ${-H / 2} L ${f1(-W / 2 + i * 14.4 + e(i + 99))} ${H / 2}`} stroke="#F6E6BC" strokeWidth={1.6} opacity={0.3} />)}
          <rect x={-W / 2} y={H * 0.26} width={W} height={H} fill="#5E431C" opacity={0.2 * (1 - glow)} />
          {glow > 0.01 && <ellipse cx={0} cy={0} rx={W * 0.5} ry={H * 0.62} fill="#FFF0B8" opacity={0.42 * glow} />}
        </g>
        <InkWordArt w={{text: name, x: -tw / 2, y: cap / 2 + 1, cap, gap: 6}} color={mixHex('#2A1B10', '#6E2E0A', glow)} seed={seed + 2} />
        {/* the cord: once round each side of the name, tied at the left */}
        {[-cordX, cordX].map((cx, i) => <g key={i}><path d={`M ${cx + 3} ${-H / 2 - 3} Q ${cx - 5} 0 ${cx + 2} ${H / 2 + 9}`} fill="none" stroke={INK} strokeWidth={11} strokeLinecap="round" /><path d={`M ${cx + 3} ${-H / 2 - 3} Q ${cx - 5} 0 ${cx + 2} ${H / 2 + 9}`} fill="none" stroke="#8E6B3C" strokeWidth={5.6} strokeLinecap="round" /><path d={`M ${cx + 3} ${-H / 2 - 3} Q ${cx - 5} 0 ${cx + 2} ${H / 2 + 9}`} fill="none" stroke="#C9A468" strokeWidth={2.4} strokeDasharray="5 7" /></g>)}
        <g transform={`translate(${-cordX} 6)`}><path d="M 0 0 C -26 -22, -34 8, 0 0 C 24 -24, 34 6, 0 0 M 0 0 C -8 14, -18 24, -22 36 M 0 0 C 8 12, 12 24, 10 38" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d="M 0 0 C -26 -22, -34 8, 0 0 C 24 -24, 34 6, 0 0 M 0 0 C -8 14, -18 24, -22 36 M 0 0 C 8 12, 12 24, 10 38" fill="none" stroke="#A9824C" strokeWidth={4.6} strokeLinecap="round" /></g>
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ GreekBook and GreekSheet */
/** Romans 3:28 as in the Greek text Luther worked from (brief, section 10), word by word with its plain English. The gap after `faith` is where "alone"
    would stand: there is no such word. */
export const GREEK_328: {g: string; e: string}[] = [
  {g: 'λογιζόμεθα', e: 'we hold'}, {g: 'οὖν', e: 'then'}, {g: 'πίστει', e: 'by faith'}, {g: 'δικαιοῦσθαι', e: 'is justified'}, {g: 'ἄνθρωπον', e: 'a person'}, {g: 'χωρὶς', e: 'apart from'}, {g: 'ἔργων', e: 'works'}, {g: 'νόμου', e: 'of the law'}];
export const GREEK_LINE = GREEK_328.map((q) => q.g).join(' ');
/** the open printed Greek book on Luther's table, plane units: right page x 0 to 1500, y 0 to 2050. The one real line stands on y GB.y, all other print is
    grey strokes. `k` 0..1: light on that line. Finger target: greekLinePoint(u), u 0..1 along the line. */
export const GB = {w: 1500, h: 2050, x: 160, y: 930, size: 74} as const;
export const GreekBook: React.FC<{k?: number}> = ({k = 0}) => {
  const ok = useFaithFonts();
  if (!ok) return null;
  const words = typeset([GREEK_328.slice(0, 4).map((q) => q.g).join(' '), GREEK_328.slice(4).map((q) => q.g).join(' ')], {x: GB.x, y: GB.y, size: GB.size, leading: 1.34, weight: 600});
  const col = (seed: number, y: number, n: number) => <GreyPrint x={GB.x} y={y} w={1180} lines={n} size={50} lead={99} seed={seed} ink="#6B5A42" k={0.55} />;
  return (
    <BookBody w={GB.w} h={GB.h} thick={80} cover="#5A3A22" paper="#EEDFBB"
      left={<><GreyPrint x={170} y={250} w={1150} lines={16} size={50} lead={99} seed={21} ink="#6B5A42" k={0.55} /></>}
      right={<>{col(22, 250, 6)}{/* drawn only when it is lit: an unlit line is not on the page, and the probe must not report words nobody can see */ k > 0.01 && <Words words={words} weight={600} role="far" look={() => ({k: 0.9 * k})} />}{col(23, GB.y + 160, 9)}</>} />
  );
};
export const greekLinePoint = (u: number, v = 0.3): Pt => [GB.x + 1050 * u, GB.y + v * GB.size];
/** PAUL'S LINE ON A PLAIN SHEET (shot 12), plane units: x 0 to 1500, y 0 to 1000. Its head says what it is, large. What the viewer READS is the plain English, in
    four rows; over each English word stands its Greek word, small. After BY FAITH there is a visible empty place, framed by a broken line: no word there says
    "alone". It is clean type, never called a real image. `lit` 0..5: how many of the five pairs have been lit, one after another (a fraction = on its way);
    `gapK` 0..1 lights the empty place and its small mark. */
export const GS = {w: 1500, h: 1000} as const;
type GPair = {g: string; e: string; x: number; y: number; w: number; gap?: boolean};
const GROWS: {g: string; e: string; gap?: boolean}[][] = [[{g: 'δικαιοῦσθαι', e: 'JUSTIFIED'}], [{g: 'πίστει', e: 'BY FAITH'}, {g: '', e: '', gap: true}], [{g: 'χωρὶς', e: 'APART FROM'}, {g: 'ἔργων', e: 'WORKS'}], [{g: 'νόμου', e: 'OF THE LAW'}]];
export const greekPairs = (): GPair[] => {
  const out: GPair[] = [], size = 104;
  GROWS.forEach((row, r) => { let x = 96; row.forEach((q) => { const w = q.gap ? 500 : measure(q.e, size, 800, FONT.caption); out.push({...q, x, y: 352 + r * 200, w}); x += w + 66; }); });
  return out;
};
export const GreekSheet: React.FC<{lit?: number; gapK?: number; gapText?: string}> = ({lit = 0, gapK = 0, gapText = 'NO “ALONE”'}) => {
  const ok = useFaithFonts();
  if (!ok) return null;
  const P = greekPairs(); let n = 0;
  return (
    <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={GS.w} height={GS.h} viewBox={`0 0 ${GS.w} ${GS.h}`}>
      <defs><filter id="gsb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={24} /></filter>
        <linearGradient id="gsp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FAF1D8" /><stop offset="1" stopColor="#E6D6AE" /></linearGradient></defs>
      <rect x={24} y={34} width={GS.w} height={GS.h} fill="#0A0604" opacity={0.5} filter="url(#gsb)" />
      <path d={`M 0 4 L 760 0 L ${GS.w} 5 L ${GS.w - 4} ${GS.h} L 640 ${GS.h - 5} L 3 ${GS.h} Z`} fill="url(#gsp)" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <text data-txt="label" data-cap="0.7" data-g="greekhead" x={96} y={128} fontFamily={FONT.caption} fontWeight={800} fontSize={102} fill="#7A2A1C">PAUL'S GREEK</text>
      <text data-txt="ref" data-cap="0.7" data-g="greekhead" x={GS.w - 70} y={128} textAnchor="end" fontFamily={FONT.caption} fontWeight={800} fontSize={66} fill="#7A2A1C">ROMANS 3:28</text>
      <path d={`M 90 160 L ${GS.w - 70} 157`} stroke="#7A2A1C" strokeWidth={6} opacity={0.55} />
      {P.map((q, i) => { if (q.gap) return (
        <g key={i}>
          <rect x={q.x} y={q.y - 102} width={q.w} height={124} rx={18} fill="#FFD873" fillOpacity={0.55 * gapK} stroke={mixHex('#A08A62', RED, gapK)} strokeWidth={7} strokeDasharray="26 18" />
          {gapK > 0.02 && <text data-txt="label" data-cap="0.7" data-g="gap" x={q.x + q.w / 2} y={q.y - 15} textAnchor="middle" fontFamily={FONT.caption} fontWeight={800} fontSize={72} fill={RED} opacity={ease(gapK * 1.6)}>{gapText}</text>}
        </g>
      ); const k = ease(lit - n++); return (
        <g key={i}>
          {k > 0.01 && <rect x={q.x - 22} y={q.y - 90} width={q.w + 44} height={112} rx={20} fill="#FFDB66" opacity={0.85 * k} />}
          <text x={q.x + 4} y={q.y - 100} fontFamily={SERIF} fontWeight={600} fontSize={82} fill="#6B573A">{q.g}</text>
          <text data-txt="label" data-cap="0.7" data-g="greek" x={q.x} y={q.y} fontFamily={FONT.caption} fontWeight={800} fontSize={104} fill={INK}>{q.e}</text>
        </g>
      ); })}
    </svg>
  );
};
