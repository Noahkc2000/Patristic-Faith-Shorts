/* "TOLD BY NOAH" v3 (owner 2026-12-06): Noah sitting at a slight angle in a CLEAN 3D CHAIR (Blender render of a CC0
   Poly Haven model, blender_scripts/stickman_noah_chair.py), three designs + a sheet of friendlier faces.
   Layers: chair bg plate → Noah's body (no rig legs) → his legs drawn to the 3D knee/foot points → the book-holding arm
   (behind the book) → book + that hand's grip on its edge → near-armrest fg plate → the near arm + mug.
   Book grip (owner: "holding the book more realistically… just a tad"): the arm goes BEHIND the book, never across the
   pages; the hand wraps the outer edge with the thumb on the page (or on the cover when held up). Anchors (pixels in the 1200×1200 plates) come from src/data/tbn_chairs.json. */
import React, {useEffect, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, staticFile} from 'remotion';
import {Stick, Mitten, INK, LIMB, shade, type Expr, type Pt} from './Stick';
import {NOAH, Mug} from './Brand';
import chairs from '../data/tbn_chairs.json';

type Plate = {chair: string; yaw: number; res: number; color: string; px_per_m: number; hip: Pt; knee: {l: Pt; r: Pt};
  foot: {l: Pt; r: Pt}; armTop: Pt; farArmTop: Pt; lap: Pt};
const P = chairs as unknown as Record<string, Plate>;
const M_PER_UNIT = 0.0031; // one rig unit ≈ 3.1 mm (a 560-unit stick adult ≈ 1.75 m)

/** An open book seen from the front (pages toward the viewer). */
const OpenBook: React.FC = () => (
  <g>
    <path d="M -100 -52 Q -50 -66 0 -50 Q 50 -66 100 -52 L 104 52 Q 50 40 0 56 Q -50 40 -104 52 Z" fill="#7A2E2A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -92 -54 Q -46 -70 0 -52 L 0 50 Q -46 34 -94 44 Z" fill="#FFFBF0" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d="M 92 -54 Q 46 -70 0 -52 L 0 50 Q 46 34 94 44 Z" fill="#F4ECDA" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    {Array.from({length: 5}, (_, i) => (
      <g key={i}>
        <path d={`M -78 ${-36 + i * 15} Q -46 ${-44 + i * 15} -12 ${-36 + i * 15}`} stroke="#A89C8C" strokeWidth={4} fill="none" strokeLinecap="round" />
        <path d={`M 12 ${-36 + i * 15} Q 46 ${-44 + i * 15} ${i === 4 ? 46 : 78} ${-36 + i * 15}`} stroke="#B9AE9C" strokeWidth={4} fill="none" strokeLinecap="round" />
      </g>
    ))}
    <path d="M 0 -52 L 0 52" stroke={shade('#F4ECDA', -0.35)} strokeWidth={4} />
    <path d="M 30 -60 L 30 -8 L 38 -18 L 46 -8 L 46 -62" fill="#D2343B" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
  </g>
);

/** The back of an open book he is reading (cover toward the viewer): "TRUE STORIES". */
const BookCover: React.FC = () => (
  <g>
    <path d="M -112 -78 L 112 -78 L 112 74 L -112 74 Z" fill="#F4ECDA" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -118 -70 L -6 -74 L -6 82 L -118 78 Z" fill={shade('#2E5E8C', -0.12)} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M 118 -70 L 6 -74 L 6 82 L 118 78 Z" fill="#2E5E8C" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-8} y={-76} width={16} height={160} rx={6} fill={shade('#2E5E8C', -0.3)} stroke={INK} strokeWidth={5} />
    <text x={54} y={-20} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={30} fill="#FFC83D">TRUE</text>
    <text x={54} y={10} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={20} fill="#FFFBF0">STORIES</text>
    <path d="M 26 28 L 82 28" stroke="#FFC83D" strokeWidth={4} strokeLinecap="round" />
  </g>
);

const Shoe: React.FC<{p: Pt; s: number; color: string; dir: number}> = ({p, s, color, dir}) => (
  <g transform={`translate(${p[0]} ${p[1]}) scale(${s}) rotate(${dir * 8})`}>
    <path d={`M ${-24 + dir * 8} 2 Q ${-24 + dir * 8} -20 ${dir * 8} -20 Q ${28 + dir * 8} -18 ${28 + dir * 8} 2 Z`} fill={color} stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    <path d={`M ${-22 + dir * 8} -1 L ${26 + dir * 8} -1`} stroke={shade(color, 0.55)} strokeWidth={4} strokeLinecap="round" />
  </g>
);

/** SVG <image> is not waited for by the renderer: load + decode the chair plates first, so a still never misses its chair. */
const usePlates = (urls: string[]) => {
  const [handle] = useState(() => delayRender('chair plates'));
  useEffect(() => {
    Promise.all(urls.map((u) => {
      const im = new Image();
      im.src = u;
      return im.decode().catch(() => undefined);
    })).then(() => continueRender(handle));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handle]);
};

type Design = {
  plate: string;
  expr: Expr;
  turn?: number; lookX?: number; lookY?: number; tilt?: number;
  pose: 'lapBook' | 'cheers' | 'readCover';
};

/** Noah sitting in one of the rendered chairs, cropped as a square profile picture. */
export const NoahInChair: React.FC<Design & {size?: number}> = ({plate, expr, turn, lookX = 0, lookY = 0, tilt = 3, pose, size = 800}) => {
  const C = P[plate];
  const bgUrl = staticFile(`stickman/brand/${plate}_bg.png`), fgUrl = staticFile(`stickman/brand/${plate}_fg.png`);
  usePlates([bgUrl, fgUrl]);
  const s = C.px_per_m * M_PER_UNIT;
  const side = C.yaw >= 0 ? 1 : -1; // +1: chair seen from its +x side → near arm on screen-right (rig 'r')
  const near = side > 0 ? 'r' : 'l', far = side > 0 ? 'l' : 'r';
  const sit = 130;
  const X = C.hip[0], Y = C.hip[1] + sit * s;
  const loc = (q: Pt): Pt => [(q[0] - X) / s, (q[1] - Y) / s];

  // crop: from the top of the head to just below the knees, a little wider than tall
  const headTop = C.hip[1] - (261 + 128) * s;
  const bottom = Math.max(C.knee.l[1], C.knee.r[1]) + 34 * s;
  const crop = (bottom - headTop) * 1.12;
  const cx = X - side * 12 * s, cy = (headTop + bottom) / 2 + 6 * s;
  const k = size / crop;

  // props + hands (body units)
  const lapL = loc(C.lap);
  const arm = loc(C.armTop);
  const hands: {l?: Pt; r?: Pt} = {};
  const held: {l?: React.ReactNode; r?: React.ReactNode} = {};
  const mugByHandle = (
    <g transform={`translate(${-60 * side} 4) scale(${-side} 1)`}><Mug steam={0.7} /></g>
  );
  // a hand wrapping a book edge, drawn over the book in the book's own coordinates (wrist just outside the edge,
  // mitten pointing in across it, thumb on the page)
  const BS = 0.74, BR = -side * 5; // lap book: a real-size hardcover (≈ 45 cm open), tilted a little toward him
  const grip = (w: Pt, inward: number, sc = 1) => <Mitten W={w} ang={inward > 0 ? -0.3 : Math.PI + 0.3} shape="hold" s={1.22 / sc} up={-1} />;
  const bookPt = (bx: number, by: number, q: Pt): Pt => {
    const r = (BR * Math.PI) / 180, x = q[0] * BS, y = q[1] * BS;
    return [bx + x * Math.cos(r) - y * Math.sin(r), by + x * Math.sin(r) + y * Math.cos(r)];
  };
  let book: React.ReactNode = null;
  let armMug: React.ReactNode = null;
  let gripSides: ('l' | 'r')[] = [];
  const elbows: {l?: Pt; r?: Pt} = {};
  if (pose === 'lapBook' || pose === 'cheers') {
    // the book rests open on his lap, centred on his body; the far arm hangs relaxed at his side and that hand wraps the
    // book's outer edge (fingers behind, thumb on the page) — the arm never crosses the pages. The near hand has the mug.
    const bx = -side * 8, by = lapL[1] + 8;
    const w: Pt = [-side * 116, 10];
    book = (
      <g transform={`translate(${bx} ${by}) rotate(${BR}) scale(${BS})`}>
        <OpenBook />
        {grip(w, side, BS)}
      </g>
    );
    hands[far] = bookPt(bx, by, w);
    elbows[far] = [-side * 82, -198];
    gripSides = [far];
    if (pose === 'lapBook') hands[near] = [arm[0] + side * 2, arm[1] - 40];
    else {
      // "cheers": the mug raised to the side at shoulder height (elbow down and out, forearm up), clear of his face
      hands[near] = [side * 194, -296];
      elbows[near] = [side * 125, -226];
    }
    held[near] = mugByHandle;
  } else {
    // reading: both hands hold the open book up at the chest (cover to the viewer), fingers wrapped round its side
    // edges; a big book hides most of the arms (as in real life), the forearms show below the hands going down to the
    // elbows. No mug here (it only crowded the lap).
    const cy = -246, CS = 0.85;
    book = (
      <g transform={`translate(0 ${cy}) scale(${CS})`}>
        <BookCover />
        {grip([-134, 40], 1, CS)}
        {grip([134, 40], -1, CS)}
      </g>
    );
    hands.l = [-134 * CS, cy + 40 * CS];
    hands.r = [134 * CS, cy + 40 * CS];
    elbows.l = [-124, -196];
    elbows.r = [124, -196];
    gripSides = ['l', 'r'];
  }
  const common = {look: NOAH, x: X, y: Y, scale: s, t: 0.3, seed: 4, sit, expression: expr, turn: turn ?? -0.18 * side,
    lookX, lookY, tilt: tilt * -side, hands, elbows, handShape: {l: 'hold' as const, r: 'hold' as const}, hold: held, shadow: false, noLegs: true};
  const legW = 13.5 * s;
  const hipJ = (sg: number): Pt => [X + sg * 30 * s, C.hip[1] + 6 * s];
  const inBody = (n: React.ReactNode) => <g transform={`translate(${X} ${Y}) scale(${s})`}>{n}</g>;
  const lap = pose !== 'readCover';
  return (
    <AbsoluteFill style={{background: C.color}}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        <g transform={`scale(${k}) translate(${-(cx - crop / 2)} ${-(cy - crop / 2)})`}>
          <image href={bgUrl} x={0} y={0} width={C.res} height={C.res} />
          <Stick {...common} layer="body" />
          {/* legs: thighs forward to the knees at the seat front, shins down to the floor */}
          {(['l', 'r'] as const).map((sd) => {
            const h = hipJ(sd === 'l' ? -1 : 1), kn: Pt = [C.knee[sd][0], C.knee[sd][1] + 14 * s], ft = C.foot[sd];
            return (
              <g key={sd}>
                <path d={`M ${h[0]} ${h[1]} L ${kn[0]} ${kn[1]} L ${ft[0]} ${ft[1] - 8 * s}`} stroke={LIMB} strokeWidth={legW} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                <Shoe p={ft} s={s} color={NOAH.shoes} dir={-side} />
              </g>
            );
          })}
          {lap && <Stick {...common} layer="arms" armSides={gripSides} handOff={gripSides} />}
          {lap && inBody(book)}
          <image href={fgUrl} x={0} y={0} width={C.res} height={C.res} />
          {armMug}
          {lap ? <Stick {...common} layer="arms" armSides={[near]} /> : <Stick {...common} layer="arms" handOff={gripSides} />}
          {!lap && inBody(book)}
        </g>
      </svg>
    </AbsoluteFill>
  );
};

// ───────── the three designs (warm face) ─────────
export const TBNChairA: React.FC = () => <NoahInChair plate="lounge_r" expr="warm" pose="lapBook" />;
export const TBNChairB: React.FC = () => <NoahInChair plate="lounge_l" expr="beam" pose="cheers" />;
export const TBNChairC: React.FC = () => <NoahInChair plate="modern_r" expr="storyteller" pose="readCover" />;

// ───────── face options on design A ─────────
export const FACE_OPTIONS: {e: Expr; label: string}[] = [
  {e: 'warm', label: '1  Warm smile'},
  {e: 'storyteller', label: '2  "Listen to this"'},
  {e: 'beam', label: '3  Big grin'},
  {e: 'content', label: '4  Cosy & calm'},
  {e: 'curious', label: '5  Curious'},
  {e: 'proud', label: '6  Old one (smirk)'},
];
export const TBNFaceSheet: React.FC = () => (
  <AbsoluteFill style={{background: '#FFFFFF'}}>
    {FACE_OPTIONS.map((f, i) => (
      <div key={f.e} style={{position: 'absolute', left: 30 + (i % 3) * 610, top: 30 + Math.floor(i / 3) * 690, width: 580, height: 660}}>
        <div style={{width: 580, height: 580, borderRadius: 290, overflow: 'hidden', position: 'relative'}}>
          <div style={{transform: 'scale(0.725)', transformOrigin: '0 0', width: 800, height: 800, position: 'absolute'}}>
            <NoahInChair plate="lounge_r" expr={f.e} pose="lapBook" />
          </div>
        </div>
        <div style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, color: '#1B1611', textAlign: 'center', marginTop: 14}}>{f.label}</div>
      </div>
    ))}
  </AbsoluteFill>
);
