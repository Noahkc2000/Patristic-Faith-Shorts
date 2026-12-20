/* 2D ART for "Daniel was about eighty": the two kinds of lion, the storybook page, the red pen.
   Two lions on purpose (object card, docs/daniel80/cards.md):
     StoryLion  the friendly picture-book lion that sits up and smiles: it belongs to the MYTH picture (shots 1-2)
     RealLion   an Asiatic lion lying with its head up (sphinx pose), mouth shut: the real pit (shots 13 and 15)
   Reverence: a lion is never shown roaring, snarling or attacking (Dan 6:22: "God ... shut the lions' mouths"). */
import React from 'react';

export const INK = '#1B1611';
const c01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const ease = (x: number) => { const k = c01(x); return k * k * k * (k * (k * 6 - 15) + 10); };
const outBack = (x: number, s = 1.7) => { const k = c01(x) - 1; return 1 + k * k * ((s + 1) * k + s); };
const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/** a 2D camera for flat art: the world point (cx, cy) is put at the middle of the frame (or at `at`), zoomed by z */
export const Cam2: React.FC<{cx: number; cy: number; z: number; rot?: number; at?: [number, number]; children: React.ReactNode}> = ({cx, cy, z, rot = 0, at = [540, 960], children}) => (
  <g transform={`translate(${at[0]} ${at[1]}) rotate(${rot}) scale(${z}) translate(${-cx} ${-cy})`}>{children}</g>
);

/* ------------------------------------------------------------------------------------------------ the storybook lion */
const scallop = (cx: number, cy: number, r: number, n: number, bump: number, phase = 0) => {
  let d = '';
  for (let i = 0; i <= n; i++) {
    const a0 = ((i - 0.5) / n) * Math.PI * 2 + phase, a1 = ((i + 0.5) / n) * Math.PI * 2 + phase, am = (i / n) * Math.PI * 2 + phase;
    const p0 = [cx + Math.cos(a0) * r, cy + Math.sin(a0) * r], p1 = [cx + Math.cos(a1) * r, cy + Math.sin(a1) * r], pm = [cx + Math.cos(am) * (r + bump), cy + Math.sin(am) * (r + bump)];
    d += (i === 0 ? `M ${p0[0].toFixed(1)} ${p0[1].toFixed(1)} ` : '') + `Q ${pm[0].toFixed(1)} ${pm[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)} `;
  }
  return d + 'Z';
};

/** A picture-book lion sitting up (about 330 units tall at k = 1; origin = the ground under it). It faces the viewer and
    a little toward +x; `flip` mirrors it. Blinks, flicks an ear and sways its tail so the page is alive on frame 0. */
export const StoryLion: React.FC<{x: number; y: number; k?: number; flip?: boolean; t: number; seed?: number; sleepy?: boolean; lookX?: number}> = ({x, y, k = 1, flip, t, seed = 1, sleepy, lookX = 0}) => {
  const C = {fur: '#E8AE52', furD: '#CC8C38', belly: '#F6DFA8', mane: '#B8642A', maneD: '#964C1E', nose: '#5A2E1E'};
  const bl = (() => { const per = 3.4 + hash(seed) * 1.6, ph = (t + hash(seed * 3) * per) % per; return ph < 0.16 ? Math.sin((ph / 0.16) * Math.PI) : 0; })();
  const tail = Math.sin(t * 1.7 + seed) * 9, ear = Math.max(0, Math.sin(t * 0.9 + seed * 2.1)) ** 12 * 10, bob = Math.sin(t * 1.3 + seed * 1.3) * 1.6, breath = 1 + Math.sin(t * 1.9 + seed) * 0.012;
  const eyeOpen = (sleepy ? 0.42 : 1) * (1 - bl), ex = lookX * 3;
  const sw = 6;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`} strokeLinejoin="round" strokeLinecap="round">
      {/* tail with its tuft */}
      <g transform={`rotate(${tail * 0.5} 78 -20)`}>
        <path d="M 78 -24 C 140 -20 150 -84 118 -112" fill="none" stroke={INK} strokeWidth={22} />
        <path d="M 78 -24 C 140 -20 150 -84 118 -112" fill="none" stroke={C.fur} strokeWidth={11} />
        <path d={`M 118 -112 q -22 -8 -20 -34 q 16 -6 30 6 q 8 16 -10 28 Z`} fill={C.mane} stroke={INK} strokeWidth={sw} transform={`rotate(${tail} 118 -112)`} />
      </g>
      {/* haunch and the sitting body */}
      <g transform={`scale(1 ${breath})`}>
        <path d="M -80 0 C -100 -72 -74 -150 -32 -186 C 10 -212 62 -192 82 -140 C 102 -88 98 -30 86 0 Z" fill={C.fur} stroke={INK} strokeWidth={sw} />
        <ellipse cx={50} cy={-50} rx={50} ry={46} fill={C.fur} stroke={INK} strokeWidth={sw} />
        <path d="M 22 -30 C 40 -62 78 -64 92 -34" fill="none" stroke={C.furD} strokeWidth={5} opacity={0.7} />
        <ellipse cx={-20} cy={-112} rx={32} ry={54} fill={C.belly} />
      </g>
      <ellipse cx={72} cy={-12} rx={36} ry={15} fill={C.fur} stroke={INK} strokeWidth={sw} />
      {/* front legs and paws */}
      {[-58, -14].map((lx, i) => (
        <g key={i}>
          <path d={`M ${lx} -132 L ${lx - 3} -14 Q ${lx + 14} 2 ${lx + 32} -14 L ${lx + 30} -132 Z`} fill={i ? C.fur : C.furD} stroke={INK} strokeWidth={sw} />
          <ellipse cx={lx + 14} cy={-10} rx={24} ry={13} fill={C.fur} stroke={INK} strokeWidth={sw} />
          {[-7, 4].map((o) => <path key={o} d={`M ${lx + 14 + o} -14 v 9`} stroke={INK} strokeWidth={3} />)}
        </g>
      ))}
      {/* head: mane, ears, face */}
      <g transform={`translate(0 ${bob}) rotate(${bob * 0.8} -22 -180)`}>
        <path d={scallop(-22, -232, 80, 13, 24, 0.2)} fill={C.mane} stroke={INK} strokeWidth={sw} />
        <path d={scallop(-22, -230, 62, 11, 14, 0.5)} fill={C.maneD} opacity={0.55} />
        {[[-70, -284, -1], [26, -284, 1]].map(([ex0, ey0, sd], i) => (
          <g key={i} transform={`rotate(${i ? ear : -ear * 0.4} ${ex0} ${ey0 + 14})`}>
            <circle cx={ex0} cy={ey0} r={19} fill={C.fur} stroke={INK} strokeWidth={sw} />
            <circle cx={ex0 + sd * 1.5} cy={ey0 + 3} r={9} fill={C.maneD} />
          </g>
        ))}
        <ellipse cx={-22} cy={-228} rx={57} ry={54} fill={C.fur} stroke={INK} strokeWidth={sw} />
        <ellipse cx={-22} cy={-203} rx={33} ry={24} fill={C.belly} />
        {/* eyes: friendly dark ovals that blink */}
        {[-46, 2].map((e0) => (
          <g key={e0}>
            <ellipse cx={e0 + ex} cy={-238} rx={8.5} ry={Math.max(1.2, 10.5 * eyeOpen)} fill={INK} />
            {eyeOpen > 0.5 && <circle cx={e0 + ex + 2.6} cy={-241.5} r={2.8} fill="#FFF" />}
            <path d={`M ${e0 - 12} ${-254 - (sleepy ? -2 : 2)} q 12 -7 24 0`} fill="none" stroke={INK} strokeWidth={3.5} />
          </g>
        ))}
        <path d="M -33 -216 Q -22 -221 -11 -216 Q -22 -202 -33 -216 Z" fill={C.nose} stroke={INK} strokeWidth={3} />
        <path d="M -22 -205 v 7 M -38 -196 Q -30 -187 -22 -197 Q -14 -187 -6 -196" fill="none" stroke={INK} strokeWidth={3.5} />
        {[-1, 1].map((sd) => [0, 1, 2].map((j) => <circle key={`${sd}${j}`} cx={-22 + sd * (20 + j * 5)} cy={-204 + (j - 1) * 6} r={1.7} fill={INK} opacity={0.7} />))}
      </g>
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the real lion */
/** An Asiatic lion lying down with its head up, seen from the side (the head a little toward the viewer). About 600 units
    long and 300 high at k = 1; origin = the ground under the middle of the body; it faces +x, `flip` mirrors it.
    `lookUp` (0..1) lifts the head (toward a man standing beside it); `rim` paints a light edge along the back and head
    from a light above (the pit's mouth); `dark` (0..1) sinks it into the gloom, brightness only. */
export const RealLion: React.FC<{x: number; y: number; k?: number; flip?: boolean; t: number; seed?: number; lookUp?: number; rim?: string; rimK?: number; dark?: number; blink?: number; mane?: number}> =
({x, y, k = 1, flip, t, seed = 1, lookUp = 0, rim, rimK = 1, dark = 0, blink, mane = 1}) => {
  const C = {fur: '#B98A50', furD: '#9A6E3C', furL: '#D2AC72', belly: '#DCC090', mane: '#74502E', maneD: '#553820', nose: '#3A2218', eye: '#C8962E'};
  const breath = 1 + Math.sin(t * 1.25 + seed * 2) * 0.014, earF = Math.max(0, Math.sin(t * 0.7 + seed * 3.3)) ** 14 * 14, tailT = Math.sin(t * 0.9 + seed) * 7 + Math.max(0, Math.sin(t * 0.37 + seed * 5)) ** 10 * 16;
  const per = 4.6 + hash(seed) * 2, ph = (t + hash(seed * 7) * per) % per, bl = blink ?? (ph < 0.28 ? Math.sin((ph / 0.28) * Math.PI) : 0);
  const headRot = -lookUp * 16 + Math.sin(t * 0.5 + seed) * 1.2;
  const sw = 5.5, id = `rl${seed}`;
  const back = 'M -262 -64 C -268 -128 -214 -168 -140 -166 C -84 -164 -40 -150 10 -154 C 60 -158 96 -172 132 -180';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -k : k} ${k})`} strokeLinejoin="round" strokeLinecap="round" style={dark > 0 ? {filter: `brightness(${1 - 0.62 * dark}) saturate(${1 - 0.3 * dark})`} : undefined}>
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.furL} /><stop offset="0.45" stopColor={C.fur} /><stop offset="1" stopColor={C.furD} /></linearGradient>
      </defs>
      {/* tail: lying on the ground, curling forward, the dark tuft twitching */}
      <path d="M -250 -44 C -330 -40 -338 -8 -268 -8 C -232 -8 -206 -12 -184 -10" fill="none" stroke={INK} strokeWidth={24} />
      <path d="M -250 -44 C -330 -40 -338 -8 -268 -8 C -232 -8 -206 -12 -184 -10" fill="none" stroke={C.fur} strokeWidth={13} />
      <path d="M -186 -10 q 22 -16 44 -4 q -8 16 -40 14 Z" fill={C.maneD} stroke={INK} strokeWidth={4.5} transform={`rotate(${tailT} -186 -10)`} />
      {/* the far foreleg */}
      <path d="M 96 -46 C 150 -52 240 -40 286 -34 Q 306 -22 286 -8 L 110 -6 Z" fill={C.furD} stroke={INK} strokeWidth={sw} />
      {/* body */}
      <g transform={`scale(1 ${breath})`}>
        <path d={`${back} L 168 -60 L 150 -4 L -236 -4 C -256 -20 -262 -40 -262 -64 Z`} fill={`url(#${id}g)`} stroke={INK} strokeWidth={sw} />
        <path d="M -96 -8 C -40 -26 60 -26 120 -10" fill="none" stroke={C.belly} strokeWidth={14} opacity={0.75} />
        <path d="M -40 -150 C -30 -110 -34 -70 -52 -30" fill="none" stroke={C.furD} strokeWidth={4} opacity={0.5} />
        {/* the haunch and the hind foot */}
        <path d="M -250 -70 C -252 -140 -176 -160 -128 -124 C -92 -96 -92 -40 -112 -6 L -236 -4 C -252 -24 -250 -48 -250 -70 Z" fill={C.fur} stroke={INK} strokeWidth={sw} />
        <path d="M -200 -128 C -150 -128 -120 -92 -124 -52" fill="none" stroke={C.furL} strokeWidth={6} opacity={0.5} />
      </g>
      <path d="M -196 -34 C -150 -40 -92 -34 -58 -26 Q -40 -14 -58 -4 L -196 -4 Q -214 -18 -196 -34 Z" fill={C.fur} stroke={INK} strokeWidth={sw} />
      {[-70, -60].map((px, i) => <path key={i} d={`M ${px + i * 4} -22 v 14`} stroke={INK} strokeWidth={3} opacity={0.8} />)}
      {/* shoulder and the near foreleg, stretched out in front */}
      <path d="M 70 -150 C 120 -176 176 -150 170 -86 C 168 -60 150 -40 128 -30 L 84 -30 C 56 -70 52 -120 70 -150 Z" fill={C.fur} stroke={INK} strokeWidth={sw} />
      <path d="M 92 -56 C 160 -62 262 -48 310 -42 Q 334 -26 310 -6 L 104 -4 Q 80 -28 92 -56 Z" fill={C.fur} stroke={INK} strokeWidth={sw} />
      {[298, 310, 320].map((px, i) => <path key={i} d={`M ${px} ${-30 + i * 2} q 6 10 0 ${20 - i * 3}`} fill="none" stroke={INK} strokeWidth={3} opacity={0.8} />)}
      {/* neck, mane and head turn together */}
      <g transform={`rotate(${headRot} 150 -150)`}>
        {/* the mane: a short dark ruff round the neck and down the chest (Asiatic lions carry less mane than African) */}
        {mane > 0 && <path d={`M 150 -292 C 100 -290 72 -250 70 -206 C 68 -160 84 -120 110 -92 l 12 -22 l 14 26 l 12 -28 l 16 24 l 10 -30 l 18 18 C 212 -150 214 -190 206 -230 C 200 -262 184 -290 150 -292 Z`} fill={C.mane} stroke={INK} strokeWidth={sw} />}
        {mane > 0 && <path d="M 104 -236 C 96 -200 102 -160 122 -128 M 134 -262 C 122 -220 128 -170 150 -134" fill="none" stroke={C.maneD} strokeWidth={6} opacity={0.8} />}
        {/* the far ear, the skull, the near ear */}
        <g transform={`rotate(${-earF * 0.5} 196 -296)`}><ellipse cx={206} cy={-306} rx={17} ry={19} fill={C.furD} stroke={INK} strokeWidth={sw} /></g>
        <path d="M 158 -288 C 196 -312 250 -300 266 -262 C 292 -256 322 -240 330 -214 C 334 -196 322 -180 300 -176 C 270 -170 232 -170 206 -184 C 170 -200 144 -246 158 -288 Z" fill={C.fur} stroke={INK} strokeWidth={sw} />
        <g transform={`rotate(${earF} 166 -290)`}>
          <ellipse cx={164} cy={-298} rx={19} ry={21} fill={C.fur} stroke={INK} strokeWidth={sw} />
          <ellipse cx={166} cy={-296} rx={9} ry={11} fill={C.maneD} />
        </g>
        {/* muzzle (paler), chin, the nose, the mouth SHUT */}
        <path d="M 256 -244 C 290 -244 326 -232 330 -212 C 332 -196 320 -182 300 -178 C 276 -174 252 -178 240 -192 C 232 -212 238 -236 256 -244 Z" fill={C.belly} />
        <path d="M 306 -238 Q 326 -236 332 -222 Q 322 -212 308 -218 Z" fill={C.nose} stroke={INK} strokeWidth={3.5} />
        <path d="M 316 -214 C 312 -200 296 -194 276 -196 C 262 -198 252 -204 246 -212" fill="none" stroke={INK} strokeWidth={4} />
        {[0, 1, 2, 3].map((j) => <circle key={j} cx={270 + j * 11} cy={-208 - (j % 2) * 7} r={1.9} fill={INK} opacity={0.65} />)}
        {/* the eye: amber, calm, a heavy upper lid; it blinks slowly */}
        <path d="M 218 -258 Q 236 -274 256 -260 Q 238 -248 218 -258 Z" fill={C.eye} stroke={INK} strokeWidth={3.5} />
        <circle cx={238} cy={-260} r={5.2} fill={INK} />
        <circle cx={240} cy={-262} r={1.6} fill="#FFF" opacity={0.9} />
        <path d={`M 214 -259 Q 236 ${-280 + 20 * Math.max(0.28, bl)} 260 -261`} fill={C.fur} stroke={INK} strokeWidth={3.5} />
        <path d="M 210 -276 Q 236 -290 262 -276" fill="none" stroke={C.furD} strokeWidth={6} opacity={0.8} />
        {rim && <path d="M 160 -290 C 198 -314 250 -302 266 -264 C 290 -258 318 -244 328 -220" fill="none" stroke={rim} strokeWidth={7} opacity={0.75 * rimK} />}
      </g>
      {rim && <path d={back} fill="none" stroke={rim} strokeWidth={7} opacity={0.6 * rimK} />}
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the storybook page */
/** The page of a children's Bible storybook: cream paper, a rounded picture of a warm, tidy den, grey bars for the text
    under it. It must read as a PRINTED PICTURE, not as one of our real places. Give the people and lions as children:
    they are drawn inside the picture's frame. World = the 1080 x 1920 frame. */
export const PICTURE = {x: 64, y: 150, w: 952, h: 1330, r: 44};
export const StoryPage: React.FC<{t: number; children?: React.ReactNode}> = ({t, children}) => {
  const P = PICTURE, id = 'sp';
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><rect x={P.x} y={P.y} width={P.w} height={P.h} rx={P.r} /></clipPath>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE9A8" /><stop offset="0.55" stopColor="#F7C66A" /><stop offset="1" stopColor="#E9A54E" /></linearGradient>
        <radialGradient id={`${id}glow`} cx="0.5" cy="0.3" r="0.62"><stop offset="0" stopColor="#FFF6CF" stopOpacity="0.95" /><stop offset="0.6" stopColor="#FFE9A8" stopOpacity="0.35" /><stop offset="1" stopColor="#FFE9A8" stopOpacity="0" /></radialGradient>
        <linearGradient id={`${id}fl`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E4B062" /><stop offset="1" stopColor="#C98C42" /></linearGradient>
      </defs>
      {/* the paper, wider than the frame so a push-in never finds its edge */}
      <rect x={-300} y={-300} width={1680} height={2520} fill="#F6ECD4" />
      <rect x={-300} y={-300} width={1680} height={2520} fill="#E9DAB6" opacity={0.35} style={{mixBlendMode: 'multiply'}} />
      {/* the picture */}
      <g clipPath={`url(#${id}c)`}>
        <rect x={P.x} y={P.y} width={P.w} height={P.h} fill={`url(#${id}sky)`} />
        {/* friendly round rocks: a cosy cave, the way the books draw it */}
        <path d={`M ${P.x} ${P.y} h ${P.w} v 620 C 940 640 900 420 760 330 C 640 250 440 250 320 330 C 180 420 140 640 ${P.x} 770 Z`} fill="#D99A4A" />
        <path d={`M ${P.x} ${P.y} h ${P.w} v 470 C 960 520 930 330 780 250 C 650 180 430 180 300 250 C 150 330 120 520 ${P.x} 620 Z`} fill="#C98438" />
        {[[150, 300, 90], [930, 280, 100], [540, 150, 140], [300, 180, 70], [800, 170, 80]].map(([bx, by, br], i) => <ellipse key={i} cx={bx} cy={by} rx={br * 1.3} ry={br} fill="#B8742E" opacity={0.55} />)}
        <rect x={P.x} y={P.y} width={P.w} height={P.h} fill={`url(#${id}glow)`} />
        {/* three soft sunbeams from the top: every storybook den has them */}
        {[[-0.16, 150], [0.0, 190], [0.17, 150]].map(([sk, w], i) => (
          <path key={i} d={`M ${540 + sk * 700 - 46} ${P.y} L ${540 + sk * 700 + 46} ${P.y} L ${540 + sk * 2600 + w} ${P.y + P.h} L ${540 + sk * 2600 - w} ${P.y + P.h} Z`} fill="#FFF8D8" opacity={0.2 + 0.035 * Math.sin(t * 1.3 + i * 2)} />
        ))}
        {/* the floor, straw, a few pebbles */}
        <path d={`M ${P.x} 1220 Q 540 1150 ${P.x + P.w} 1220 V ${P.y + P.h} H ${P.x} Z`} fill={`url(#${id}fl)`} />
        {Array.from({length: 26}, (_, i) => { const sx = P.x + 30 + hash(i + 3) * (P.w - 60), sy = 1250 + hash(i * 5 + 1) * 190, a = (hash(i * 9) - 0.5) * 70; return <path key={i} d={`M ${sx} ${sy} l ${Math.cos((a * Math.PI) / 180) * 44} ${Math.sin((a * Math.PI) / 180) * 12 - 6}`} stroke="#F4D488" strokeWidth={5} strokeLinecap="round" opacity={0.8} />; })}
        {[[170, 1400, 26], [900, 1420, 30], [700, 1290, 16]].map(([px, py, pr], i) => <ellipse key={i} cx={px} cy={py} rx={pr * 1.4} ry={pr} fill="#B8742E" stroke={INK} strokeWidth={4} opacity={0.9} />)}
        {children}
        {/* print dots and a soft inner shade: it is a page */}
        <rect x={P.x} y={P.y} width={P.w} height={P.h} fill="none" stroke="#7A4A1E" strokeWidth={26} opacity={0.16} rx={P.r} />
      </g>
      <rect x={P.x} y={P.y} width={P.w} height={P.h} rx={P.r} fill="none" stroke={INK} strokeWidth={9} />
      <rect x={P.x - 16} y={P.y - 16} width={P.w + 32} height={P.h + 32} rx={P.r + 14} fill="none" stroke="#B8862E" strokeWidth={5} opacity={0.8} />
      {/* the story's text under the picture: bars, not words (the viewer reads our headline, not the book) */}
      {[0, 1, 2, 3].map((i) => <rect key={i} x={170} y={1566 + i * 62} width={[740, 690, 720, 420][i]} height={22} rx={11} fill="#8A7A5E" opacity={0.42} />)}
      <rect x={88} y={1552} width={58} height={98} rx={10} fill="#9E2B22" opacity={0.8} />
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ the red pen */
/** A hand-drawn red circle that draws itself round a point (a teacher's pen): `k` 0..1 = how much is drawn. */
export const RedCircle: React.FC<{cx: number; cy: number; rx: number; ry: number; k: number; w?: number}> = ({cx, cy, rx, ry, k, w = 13}) => {
  if (k <= 0) return null;
  const n = 46, pts: string[] = [];
  for (let i = 0; i <= n * 1.08; i++) {
    const a = (i / n) * Math.PI * 2 - 2.2, wob = 1 + 0.035 * Math.sin(i * 0.9) + 0.02 * (i / n);
    pts.push(`${(cx + Math.cos(a) * rx * wob).toFixed(1)},${(cy + Math.sin(a) * ry * wob).toFixed(1)}`);
  }
  const L = 2 * Math.PI * Math.sqrt((rx * rx + ry * ry) / 2) * 1.12;
  return <polyline points={pts.join(' ')} fill="none" stroke="#C8261C" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - c01(k))} opacity={0.94} />;
};

/** A red-pen question mark that lands with a small overshoot. `k` = seconds since it landed. */
export const RedMark: React.FC<{x: number; y: number; s?: number; since: number; rot?: number}> = ({x, y, s = 1, since, rot = 8}) => {
  if (since < 0) return null;
  const z = s * (since < 0.2 ? 0.5 + 0.5 * outBack(since / 0.2, 2.4) : 1);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${z})`} strokeLinecap="round" strokeLinejoin="round">
      <path d="M -52 -84 C -50 -150 52 -152 54 -84 C 56 -40 4 -36 2 16" fill="none" stroke="#FFF8EA" strokeWidth={46} />
      <circle cx={2} cy={74} r={30} fill="#FFF8EA" />
      <path d="M -52 -84 C -50 -150 52 -152 54 -84 C 56 -40 4 -36 2 16" fill="none" stroke="#C8261C" strokeWidth={28} />
      <circle cx={2} cy={74} r={17} fill="#C8261C" />
    </g>
  );
};

/** Red-pen tally marks (four strokes and a slash) racing across: "count the years". `n` strokes are drawn (a fraction
    draws part of the next one). */
export const Tally: React.FC<{x: number; y: number; n: number; h?: number; gap?: number; w?: number; perRow?: number; rowGap?: number}> = ({x, y, n, h = 96, gap = 30, w = 11, perRow = 25, rowGap = 130}) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < Math.ceil(n); i++) {
    const k = c01(n - i), row = Math.floor(i / perRow), j = i % perRow, g = Math.floor(j / 5), m = j % 5;
    const gx = x + g * gap * 5.9, yy = y + row * rowGap, lean = (hash(i + 11) - 0.5) * 8;
    if (m < 4) out.push(<path key={i} d={`M ${gx + m * gap + lean} ${yy} L ${gx + m * gap + lean * 0.2 - 4 * k} ${yy + h * k}`} stroke="#C8261C" strokeWidth={w} strokeLinecap="round" />);
    else out.push(<path key={i} d={`M ${gx - gap * 0.55} ${yy + h * 0.78} L ${gx - gap * 0.55 + gap * 4.1 * k} ${yy + h * 0.78 - h * 0.6 * k}`} stroke="#C8261C" strokeWidth={w} strokeLinecap="round" />);
  }
  return <g opacity={0.95}>{out}</g>;
};
