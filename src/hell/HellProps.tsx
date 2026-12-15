/* "Is hell everlasting fire?" — the 2D picture pieces (crisp inserts, the picture ladder in shot-design VISUAL_STORYTELLING.md).
   FireWall: a wall of flame whose LIGHT can go out while it keeps burning (light 1 = bright, light 0 = Basil's "darksome" fire:
   deep red-brown tongues that light nothing). CodexPage: a page of Matthew in Greek uncials (the real text of 25:30 / 25:34 /
   25:41 / 25:46) with big English callouts for mute viewers. Hourglass, WordCard (αἰώνιον = αἰώνιον), ThroneVision (Daniel 7:9–10:
   a throne of light with burning wheels and a river of fire — NO figure of the Father, CLAUDE.md §2), Papyrus (Hebrews 12:29),
   OneFlame (it shines / it burns / it divides), Shadows (the devil and his angels as shadow only), Prepared (25:34 vs 25:41).
   All motion is a pure function of t (no Math.random). */
import React from 'react';

export const INK = '#16110C';
export const FONT = "'Montserrat', 'Arial Black', sans-serif";
export const SERIF = "'EB Garamond', 'Times New Roman', serif";
const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sm = (x: number) => { const k = cl(x); return k * k * (3 - 2 * k); };
export const hx = (h: string) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const mixC = (a: string, b: string, k: number) => {
  const A = hx(a), B = hx(b), q = cl(k);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * q).toString(16).padStart(2, '0')).join('');
};
/** smooth deterministic noise in [−1, 1] */
const nz = (x: number, s: number) => Math.sin(x * 1.7 + s * 12.9) * 0.5 + Math.sin(x * 3.1 + s * 7.3) * 0.3 + Math.sin(x * 5.3 + s * 3.7) * 0.2;

/** one flame tongue: base (x, y), width w, height h, lean (px at the tip) */
const tongue = (x: number, y: number, w: number, h: number, lean: number) =>
  `M ${x - w / 2} ${y} C ${x - w * 0.55} ${y - h * 0.35}, ${x - w * 0.15 + lean * 0.4} ${y - h * 0.6}, ${x + lean} ${y - h}`
  + ` C ${x + w * 0.2 + lean * 0.4} ${y - h * 0.6}, ${x + w * 0.6} ${y - h * 0.35}, ${x + w / 2} ${y} Z`;

/* bright and dark ("darksome") fire colours: outer, middle, core */
const LIT = ['#E8551A', '#FF9A2E', '#FFE7A0'], DIM = ['#2A0A06', '#46140A', '#5E2210'];
export const fireCols = (light: number) => [0, 1, 2].map((i) => mixC(DIM[i], LIT[i], light));

export const FireWall: React.FC<{t: number; x0: number; x1: number; base: number; height: number; light?: number; seed?: number; n?: number; o?: number}> =
  ({t, x0, x1, base, height, light = 1, seed = 1, n = 22, o = 1}) => {
  const [c0, c1, c2] = fireCols(light);
  const id = `fw${seed}`;
  const tongues = Array.from({length: n}).map((_, i) => {
    const u = i / (n - 1);
    const x = x0 + (x1 - x0) * u + nz(i, seed) * 18;
    const h = height * (0.55 + 0.45 * (0.5 + 0.5 * nz(t * 2.4 + i * 0.9, seed + i)));
    const w = ((x1 - x0) / n) * 2.4;
    const lean = nz(t * 3.1 + i, seed * 2) * w * 0.35;
    return {x, h, w, lean, i};
  });
  return (
    <g opacity={o}>
      <defs>
        <radialGradient id={`${id}g`} cx="0.5" cy="1" r="0.8"><stop offset="0" stopColor="#FFB040" stopOpacity={0.7 * light} /><stop offset="1" stopColor="#FF6020" stopOpacity={0} /></radialGradient>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={c0} stopOpacity={0} /><stop offset="0.5" stopColor={c0} /><stop offset="1" stopColor={c1} /></linearGradient>
      </defs>
      {/* the glow it casts — this is what goes out when the fire gives no light */}
      <ellipse cx={(x0 + x1) / 2} cy={base} rx={(x1 - x0) * 0.75} ry={height * 1.5} fill={`url(#${id}g)`} />
      <rect x={x0 - 40} y={base - height * 0.25} width={x1 - x0 + 80} height={height * 0.6} fill={`url(#${id}b)`} />
      {tongues.map((q) => <path key={`a${q.i}`} d={tongue(q.x, base + 20, q.w, q.h, q.lean)} fill={c0} />)}
      {tongues.map((q) => <path key={`b${q.i}`} d={tongue(q.x, base + 20, q.w * 0.62, q.h * 0.7, q.lean * 0.7)} fill={c1} />)}
      {tongues.map((q) => <path key={`c${q.i}`} d={tongue(q.x, base + 20, q.w * 0.3, q.h * 0.38, q.lean * 0.4)} fill={c2} opacity={0.4 + 0.6 * light} />)}
      {/* embers rising */}
      {Array.from({length: 26}).map((_, i) => {
        const life = ((t * 0.45 + i * 0.137) % 1);
        const ex = x0 + (x1 - x0) * ((i * 0.381) % 1) + nz(t + i, 4) * 30;
        const ey = base - life * height * 2.1;
        return <circle key={`e${i}`} cx={ex} cy={ey} r={2.5 + (i % 3)} fill={light > 0.4 ? '#FFD27A' : '#7A2A10'} opacity={(1 - life) * (0.3 + 0.7 * light)} />;
      })}
    </g>
  );
};

/** a parchment codex page (top-down) with Greek uncial lines; `hl` lines get a coloured underline glow */
export type Line = {g: string; hl?: number; col?: string; n?: string; gap?: boolean};
export const CodexPage: React.FC<{x: number; y: number; w: number; h: number; lines: Line[]; t: number; refText?: string; rot?: number}> = ({x, y, w, h, lines, t, refText, rot = 0}) => {
  const lh = (h - 150) / lines.length;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <defs>
        <linearGradient id="parch" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#EEDDB4" /><stop offset="0.6" stopColor="#E2CC9C" /><stop offset="1" stopColor="#CDB27E" /></linearGradient>
        <filter id="pshadow" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="14" stdDeviation="16" floodColor="#000" floodOpacity="0.55" /></filter>
      </defs>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="url(#parch)" stroke="#8A6E48" strokeWidth={3} filter="url(#pshadow)" />
      {/* worn edges and a few stains */}
      <ellipse cx={-w * 0.3} cy={h * 0.36} rx={60} ry={28} fill="#B89868" opacity={0.25} />
      <ellipse cx={w * 0.34} cy={-h * 0.4} rx={40} ry={20} fill="#B89868" opacity={0.2} />
      {refText && <text x={0} y={-h / 2 + 70} textAnchor="middle" fontFamily={SERIF} fontSize={40} fontWeight={700} fill="#7A2A1E" letterSpacing={6}>{refText}</text>}
      {lines.map((l, i) => {
        const ly = -h / 2 + 130 + i * lh;
        return (
          <g key={i}>
            {l.hl ? <rect x={-w / 2 + 40} y={ly - lh * 0.62} width={(w - 80) * cl(l.hl)} height={lh * 0.78} rx={8} fill={l.col ?? '#FFD24A'} opacity={0.45} /> : null}
            {l.n && <text x={-w / 2 + 34} y={ly} textAnchor="end" fontFamily={SERIF} fontSize={26} fontWeight={700} fill="#9A3A24">{l.n}</text>}
            {l.gap ? <text x={0} y={ly} textAnchor="middle" fontFamily={SERIF} fontSize={30} fill="#8A6E48" fontStyle="italic">{l.g}</text>
              : <text x={-w / 2 + 50} y={ly} fontFamily={SERIF} fontSize={Math.min(40, lh * 0.62)} fill="#3A2A1C" letterSpacing={3} {...(l.g.length >= 24 ? {textLength: w - 100, lengthAdjust: 'spacingAndGlyphs'} : {})}>{l.g}</text>}
          </g>
        );
      })}
    </g>
  );
};

/** big English callout tag (mute viewers): a dark pill with bold caps */
export const Callout: React.FC<{x: number; y: number; text: string; sub?: string; col?: string; k: number; size?: number}> = ({x, y, text, sub, col = '#FFD93B', k, size = 62}) => {
  if (k <= 0.01) return null;
  const s = 0.85 + 0.15 * sm(k * 1.4);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={sm(k * 2)}>
      <rect x={-(text.length * size * 0.36 + 30)} y={-size * (sub ? 1.55 : 1.0)} width={2 * (text.length * size * 0.36 + 30)} height={size * (sub ? 1.95 : 1.4)} rx={size * 0.35}
        fill="#0E0A07" opacity={0.72} />
      {sub && <text x={0} y={-size * 0.95} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={size * 0.5} fill="#FFFFFF" stroke={INK} strokeWidth={size * 0.12} paintOrder="stroke" strokeLinejoin="round">{sub}</text>}
      <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={size} fill={col} stroke={INK} strokeWidth={size * 0.2} paintOrder="stroke" strokeLinejoin="round"
        style={{filter: 'drop-shadow(0 5px 8px rgba(0,0,0,0.5))'}}>{text}</text>
    </g>
  );
};

/** an hourglass whose top never empties (sand keeps falling: "forever?") */
export const Hourglass: React.FC<{x: number; y: number; s: number; t: number; rot?: number}> = ({x, y, s, t, rot = 0}) => {
  const fall = (t * 1.3) % 1;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <rect x={-130} y={-250} width={260} height={30} rx={8} fill="#6A4A2E" stroke={INK} strokeWidth={6} />
      <rect x={-130} y={220} width={260} height={30} rx={8} fill="#6A4A2E" stroke={INK} strokeWidth={6} />
      {[-110, 110].map((px) => <rect key={px} x={px - 9} y={-222} width={18} height={444} fill="#5A3E26" stroke={INK} strokeWidth={5} />)}
      <path d="M -85 -220 C -85 -80, -14 -30, -12 0 C -14 30, -85 80, -85 220 L 85 220 C 85 80, 14 30, 12 0 C 14 -30, 85 -80, 85 -220 Z" fill="#D8E6F0" fillOpacity={0.25} stroke="#F4F8FA" strokeOpacity={0.7} strokeWidth={5} />
      <path d="M -70 -110 C -50 -60, -16 -30, -8 -4 L 8 -4 C 16 -30, 50 -60, 70 -110 Z" fill="#E2B46A" />
      <path d="M -80 214 C -60 150, -20 120, 0 112 C 20 120, 60 150, 80 214 Z" fill="#E2B46A" />
      <line x1={0} y1={-4} x2={0} y2={112} stroke="#E2B46A" strokeWidth={5} strokeDasharray="8 7" strokeDashoffset={-fall * 30} />
      <path d="M -60 -200 C -50 -120, -30 -60, -20 -20" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={6} fill="none" strokeLinecap="round" />
    </g>
  );
};

/** αἰώνιον = αἰώνιον (Matthew 25:46): the same Greek adjective in one sentence */
export const WordCard: React.FC<{t: number; at: number}> = ({t, at}) => {
  const k = sm((t - at) / 0.3), k2 = sm((t - at - 0.35) / 0.3), k3 = sm((t - at - 0.6) / 0.3);
  return (
    <g>
      <g opacity={k} transform={`translate(0 ${(1 - k) * 20})`}>
        <text x={290} y={640} textAnchor="middle" fontFamily={SERIF} fontSize={92} fill="#FFE9B0" fontStyle="italic" style={{filter: 'drop-shadow(0 0 14px rgba(255,200,90,0.55))'}}>αἰώνιον</text>
        <text x={790} y={640} textAnchor="middle" fontFamily={SERIF} fontSize={92} fill="#FFE9B0" fontStyle="italic" style={{filter: 'drop-shadow(0 0 14px rgba(255,200,90,0.55))'}}>αἰώνιον</text>
        <text x={290} y={730} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke">ETERNAL</text>
        <text x={290} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#F08A5A" stroke={INK} strokeWidth={8} paintOrder="stroke">PUNISHMENT</text>
        <text x={790} y={730} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke">ETERNAL</text>
        <text x={790} y={790} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={40} fill="#FFD93B" stroke={INK} strokeWidth={8} paintOrder="stroke">LIFE</text>
      </g>
      <g opacity={k2} transform={`translate(540 615) scale(${0.6 + 0.4 * k2})`}>
        <text x={0} y={22} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={110} fill="#FFD93B" stroke={INK} strokeWidth={16} paintOrder="stroke">=</text>
      </g>
      <g opacity={k2}>
        <text x={540} y={440} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={58} fill="#FFFFFF" stroke={INK} strokeWidth={12} paintOrder="stroke">SAME GREEK WORD</text>
      </g>
      <g opacity={k3 * 0.95}>
        <text x={540} y={930} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#E8DCC4" stroke={INK} strokeWidth={6} paintOrder="stroke">MOST CHRISTIANS: NEVER-ENDING</text>
        <text x={540} y={975} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={30} fill="#C8BCA4" stroke={INK} strokeWidth={6} paintOrder="stroke">SOME: A FINAL END</text>
      </g>
    </g>
  );
};

/** Daniel 7:9–10: a throne of blinding light (no figure), wheels of burning fire, myriads as points of light, the river of fire */
export const ThroneVision: React.FC<{t: number; river: number; cy?: number}> = ({t, river, cy = 520}) => (
  <g>
    <defs>
      <radialGradient id="thr" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.35" stopColor="#FFF2C8" /><stop offset="0.7" stopColor="#FFC860" stopOpacity={0.6} /><stop offset="1" stopColor="#FF9030" stopOpacity={0} /></radialGradient>
      <linearGradient id="riv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFF0B0" /><stop offset="0.3" stopColor="#FFB040" /><stop offset="1" stopColor="#D8481A" /></linearGradient>
    </defs>
    <rect width={1080} height={1920} fill="#0C0806" />
    {/* the countless host (7:10 "a thousand thousands") as points of light in rising tiers */}
    {Array.from({length: 160}).map((_, i) => {
      const row = i % 8, a = ((i * 0.6180339) % 1) * Math.PI * 2;
      const R = 260 + row * 70;
      const px = 540 + Math.cos(a) * R * 1.1, py = cy + Math.sin(a) * R * 0.55;
      return <circle key={i} cx={px} cy={py} r={2 + (i % 3)} fill="#FFE6A8" opacity={0.35 + 0.35 * Math.sin(t * 3 + i)} />;
    })}
    {/* the throne: a block of white-gold light, flames for its edges (7:9 "his throne was fiery flames") */}
    <ellipse cx={540} cy={cy} rx={420} ry={380} fill="url(#thr)" />
    <FireWall t={t} x0={330} x1={750} base={cy + 160} height={130} light={1} seed={7} n={14} o={0.9} />
    <rect x={400} y={cy - 150} width={280} height={300} rx={30} fill="#FFFBEA" opacity={0.92} />
    {/* its wheels, burning fire (7:9) — seen side-on below the throne, turning */}
    {[-1, 1].map((sd) => (
      <g key={sd} transform={`translate(${540 + sd * 250} ${cy + 220})`}>
        <ellipse rx={95} ry={95} fill="none" stroke="#FF9A2E" strokeWidth={16} opacity={0.9} />
        {Array.from({length: 8}).map((_, i) => {
          const a = t * 2.2 * sd + (i * Math.PI) / 4;
          return <line key={i} x1={0} y1={0} x2={Math.cos(a) * 90} y2={Math.sin(a) * 90} stroke="#FFD27A" strokeWidth={7} />;
        })}
        <circle r={20} fill="#FFE7A0" />
      </g>
    ))}
    {/* the river of fire, issuing and coming out from before Him (7:10), pouring down toward us */}
    {river > 0 && (
      <g>
        <path d={`M 450 ${cy + 260} C 430 ${cy + 600}, 300 ${cy + 900}, 160 ${cy + 1500} L 920 ${cy + 1500} C 780 ${cy + 900}, 650 ${cy + 600}, 630 ${cy + 260} Z`}
          fill="url(#riv)" opacity={sm(river)} transform={`translate(0 ${(1 - sm(river)) * -600})`} />
        {Array.from({length: 18}).map((_, i) => {
          const u = ((t * 0.7 + i / 18) % 1);
          const y = cy + 300 + u * 1150, half = 90 + u * 300;
          return <path key={i} d={`M ${540 - half} ${y} Q 540 ${y - 30 - 20 * Math.sin(i)} ${540 + half} ${y}`} stroke="#FFF0B0" strokeWidth={6} fill="none" opacity={0.5 * sm(river) * (1 - u)} />;
        })}
      </g>
    )}
  </g>
);

/** a papyrus leaf with Greek uncials (Hebrews 12:29) lit by firelight */
export const Papyrus: React.FC<{x: number; y: number; t: number; k: number}> = ({x, y, t, k}) => (
  <g transform={`translate(${x} ${y})`}>
    <defs>
      <pattern id="papx" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="#D8BE86" /><line x1="0" y1="9" x2="18" y2="9" stroke="#C4A66C" strokeWidth={3} /></pattern>
      <pattern id="papy" width="22" height="22" patternUnits="userSpaceOnUse"><line x1="11" y1="0" x2="11" y2="22" stroke="#B89A62" strokeWidth={2} opacity={0.6} /></pattern>
    </defs>
    <path d="M -380 -420 L 370 -430 L 392 -120 L 376 200 L 386 430 L -372 440 L -392 120 L -380 -200 Z" fill="url(#papx)" stroke="#7A5A30" strokeWidth={4} style={{filter: 'drop-shadow(0 16px 24px rgba(0,0,0,0.6))'}} />
    <path d="M -380 -420 L 370 -430 L 392 -120 L 376 200 L 386 430 L -372 440 L -392 120 L -380 -200 Z" fill="url(#papy)" />
    {['ΚΑΙ ΓΑΡ Ο ΘΕΟΣ', 'ΗΜΩΝ ΠΥΡ', 'ΚΑΤΑΝΑΛΙΣΚΟΝ'].map((l, i) => (
      <text key={i} x={-310} y={-140 + i * 120} fontFamily={SERIF} fontSize={84} fill="#2E1E12" letterSpacing={8} opacity={0.88}>{l}</text>
    ))}
    {/* the word "fire" (ΠΥΡ) catches the light */}
    <rect x={-60} y={-52} width={200} height={86} rx={10} fill="#FFB040" opacity={0.35 * k + 0.08 * Math.sin(t * 9)} />
  </g>
);

/** a single flame at (x, y): `light` = how much it shines; `split` 0 → 1 parts it into a gold half (left) and a dark half (right) */
export const OneFlame: React.FC<{x: number; y: number; s: number; t: number; light?: number; split?: number; darkHalf?: number}> = ({x, y, s, t, light = 1, split = 0, darkHalf = 0}) => {
  const sw = nz(t * 3.3, 2) * 14, h = 380 * (0.94 + 0.06 * nz(t * 5, 3));
  const one = (dx: number, lt: number, clip: string | undefined, glowCol: string, key: string) => {
    const [c0, c1, c2] = fireCols(lt);
    return (
      <g key={key} transform={`translate(${dx} 0)`} clipPath={clip}>
        <path d={tongue(0, 0, 200, h, sw)} fill={c0} />
        <path d={tongue(0, 0, 130, h * 0.72, sw * 0.7)} fill={c1} />
        <path d={tongue(0, 0, 66, h * 0.42, sw * 0.4)} fill={c2} opacity={0.4 + 0.6 * lt} />
        <circle cx={0} cy={-h * 0.3} r={h * 1.2} fill={glowCol} opacity={0.0} />
      </g>
    );
  };
  const gap = split * 230;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id="ofg" cx="0.5" cy="0.6" r="0.5"><stop offset="0" stopColor="#FFC060" stopOpacity={0.75} /><stop offset="1" stopColor="#FF8030" stopOpacity={0} /></radialGradient>
        <clipPath id="ofL"><rect x={-400} y={-900} width={400} height={1200} /></clipPath>
        <clipPath id="ofR"><rect x={0} y={-900} width={400} height={1200} /></clipPath>
      </defs>
      {/* the light it gives */}
      <ellipse cx={-gap} cy={-h * 0.35} rx={900} ry={900} fill="url(#ofg)" opacity={light} />
      {/* the wick-bed of embers */}
      <ellipse cx={0} cy={10} rx={160 + gap} ry={26} fill="#3A1A0E" />
      {split <= 0.001 ? one(0, light, undefined, '#FFB040', 'w')
        : [one(-gap, 1, 'url(#ofL)', '#FFB040', 'l'), one(gap, 1 - darkHalf, 'url(#ofR)', '#000', 'r')]}
    </g>
  );
};

/** "the devil and his angels" — dark shadow shapes only (CLAUDE.md §2: never horned cartoons or gore), drawing back into the dark fire */
export const Shadows: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    {Array.from({length: 7}).map((_, i) => {
      const x = 160 + i * 130 + nz(t * 0.6 + i, 5) * 20, depth = 0.55 + (i % 3) * 0.2;
      const y = 1180 - (i % 3) * 60 - k * 140 * depth;
      const s = (1 - k * 0.35) * depth;
      return (
        <g key={i} transform={`translate(${x} ${y}) scale(${s})`} opacity={0.85 - k * 0.3}>
          <path d={`M 0 -360 C 70 -340, 95 -250, 80 -170 C 140 -110, 150 40, 120 200 C 60 240, -60 240, -120 200 C -150 40, -140 -110, -80 -170 C -95 -250, -70 -340, 0 -360 Z`}
            fill="#050304" style={{filter: 'blur(6px)'}} />
          <path d={`M -120 200 C -110 260, -60 300, ${-20 + nz(t + i, 2) * 30} 360 M 120 200 C 110 260, 60 300, ${20 + nz(t * 1.3 + i, 3) * 30} 360`} stroke="#050304" strokeWidth={40} fill="none" strokeLinecap="round" style={{filter: 'blur(10px)'}} />
        </g>
      );
    })}
  </g>
);

/** Matthew 25:34 and 25:41 side by side — the SAME word "prepared" */
export const Prepared: React.FC<{t: number; at41: number; at34: number}> = ({t, at41, at34}) => {
  const a = sm((t - at41) / 0.3), b = sm((t - at34) / 0.3);
  return (
    <g>
      <g opacity={a} transform={`translate(540 560)`}>
        <rect x={-460} y={-170} width={920} height={330} rx={26} fill="#1E0A06" stroke="#7A2A10" strokeWidth={5} />
        <text x={0} y={-105} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#E09A7A" letterSpacing={3}>MATTHEW 25:41</text>
        <text x={0} y={-30} textAnchor="middle" fontFamily={SERIF} fontSize={48} fill="#F0D8C8">"the eternal fire</text>
        <text x={0} y={35} textAnchor="middle" fontFamily={SERIF} fontSize={48} fill="#F0D8C8"><tspan fill="#FF8A5A" fontWeight={700}>prepared</tspan> for the devil</text>
        <text x={0} y={100} textAnchor="middle" fontFamily={SERIF} fontSize={48} fill="#F0D8C8">and his angels"</text>
      </g>
      <g opacity={b} transform={`translate(540 ${960 + (1 - b) * 40})`}>
        <rect x={-460} y={-150} width={920} height={280} rx={26} fill="#2A2008" stroke="#E8C050" strokeWidth={6} style={{filter: 'drop-shadow(0 0 30px rgba(255,210,90,0.5))'}} />
        <text x={0} y={-85} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#FFE08A" letterSpacing={3}>MATTHEW 25:34</text>
        <text x={0} y={-10} textAnchor="middle" fontFamily={SERIF} fontSize={50} fill="#FFF4D8">"the kingdom</text>
        <text x={0} y={58} textAnchor="middle" fontFamily={SERIF} fontSize={50} fill="#FFF4D8"><tspan fill="#FFD93B" fontWeight={700}>prepared</tspan> for you"</text>
      </g>
    </g>
  );
};
