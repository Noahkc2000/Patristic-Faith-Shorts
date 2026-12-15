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

export const FireWall: React.FC<{t: number; x0: number; x1: number; base: number; height: number; light?: number; seed?: number; n?: number; o?: number; noFloor?: boolean}> =
  ({t, x0, x1, base, height, light = 1, seed = 1, n = 22, o = 1, noFloor = false}) => {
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
      <ellipse cx={(x0 + x1) / 2} cy={base} rx={(x1 - x0) * 0.75} ry={height * 1.5} fill={`url(#${id}g)`} opacity={noFloor ? 0.6 : 1} />
      <rect x={x0 - 40} y={base - height * 0.25} width={x1 - x0 + 80} height={noFloor ? height * 0.25 + 22 : height * 0.6} fill={`url(#${id}b)`} />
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

/** Daniel 7:9–10 v2 (owner 2026-12-15: "make the river of fire … way more detailed … closest to a river of fire depiction …
   fix the carriage and anything that is too irrelevant … make the river of fire very cool"): a throne OF FLAMES with blinding
   light on it (NO figure — CLAUDE.md §2), the countless host as tiers of lights, and the river of fire issuing from before it,
   pouring over a fall and flowing down toward the viewer in perspective: a molten surface with flow streaks that speed up as
   they come near, dark crust plates drifting and cracking, flames licking off the surface, glowing basalt banks, sparks and heat.
   `river` 0 → 1 = the river's front pours from the throne to the bottom of the frame. (The burning wheels of 7:9 are left out:
   on screen they read as a carriage.) */
export const ThroneVision: React.FC<{t: number; river: number; cy?: number}> = ({t, river, cy = 520}) => {
  const Y0 = cy + 150, Y1 = 1960;                                    // river source (under the throne) → bottom edge
  const yv = (v: number) => Y0 + (Y1 - Y0) * Math.pow(v, 1.55);
  const cxv = (v: number) => 540 + Math.sin(v * 4.6 - 0.4) * 230 * Math.pow(v, 0.8);
  const hwv = (v: number) => 46 + 520 * Math.pow(v, 1.7);
  const P = (v: number, lat: number) => [cxv(v) + lat * hwv(v), yv(v)] as const;
  const front = sm(river);                                          // how far down the frame the river has poured
  const edge = (side: 1 | -1, v0: number, v1: number, n = 30) =>
    Array.from({length: n + 1}).map((_, i) => { const v = v0 + (v1 - v0) * (i / n); const [x, y] = P(v, side); return `${x.toFixed(1)} ${y.toFixed(1)}`; });
  const riverPath = (v1: number) => {
    const L = edge(-1, 0, v1), R = edge(1, 0, v1).reverse();
    return `M ${L.join(' L ')} L ${R.join(' L ')} Z`;
  };
  const flowV = (u: number, speed: number) => (u + t * speed) % 1;
  return (
    <g>
      <defs>
        <radialGradient id="tvSky" cx="0.5" cy="0.22" r="0.9"><stop offset="0" stopColor="#5A1A0C" /><stop offset="0.45" stopColor="#220806" /><stop offset="1" stopColor="#070303" /></radialGradient>
        <radialGradient id="tvCore" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#FFFFFF" /><stop offset="0.3" stopColor="#FFF6D8" /><stop offset="0.6" stopColor="#FFD070" stopOpacity={0.7} /><stop offset="1" stopColor="#FF8A2A" stopOpacity={0} /></radialGradient>
        <linearGradient id="tvRiv" x1="0" y1={Y0} x2="0" y2={Y1} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFFBE0" /><stop offset="0.12" stopColor="#FFE07A" /><stop offset="0.4" stopColor="#FF9A2A" /><stop offset="0.75" stopColor="#E0461A" /><stop offset="1" stopColor="#A82410" />
        </linearGradient>
        <linearGradient id="tvBank" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E0E0A" /><stop offset="0.5" stopColor="#1C0907" /><stop offset="1" stopColor="#0E0504" /></linearGradient>
        <linearGradient id="tvFall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFFFFF" /><stop offset="1" stopColor="#FFC24A" /></linearGradient>
        <clipPath id="tvRivClip"><path d={riverPath(Math.max(0.001, front))} /></clipPath>
      </defs>
      <rect width={1080} height={1920} fill="url(#tvSky)" />
      {/* a far horizon of dark ridges lit from behind by the glory */}
      <path d={`M 0 ${cy + 120} ${Array.from({length: 19}).map((_, i) => `L ${i * 60} ${cy + 100 - 50 * Math.abs(Math.sin(i * 1.3)) - 30 * hash01(i + 40)}`).join(' ')} L 1080 ${cy + 120} L 1080 ${cy + 260} L 0 ${cy + 260} Z`} fill="#2A0C08" />
      <path d={`M 0 ${cy + 120} ${Array.from({length: 19}).map((_, i) => `L ${i * 60} ${cy + 100 - 50 * Math.abs(Math.sin(i * 1.3)) - 30 * hash01(i + 40)}`).join(' ')}`} stroke="#FF8A3A" strokeWidth={3} fill="none" opacity={0.6} />
      {/* rays of light from the throne */}
      <g style={{mixBlendMode: 'screen'}} opacity={0.5}>
        {Array.from({length: 18}).map((_, i) => {
          const a = (i / 18) * Math.PI * 2 + t * 0.05;
          const w = 0.05 + 0.03 * Math.sin(i * 2.3);
          return <path key={i} d={`M 540 ${cy - 80} L ${540 + Math.cos(a - w) * 1500} ${cy - 80 + Math.sin(a - w) * 1500} L ${540 + Math.cos(a + w) * 1500} ${cy - 80 + Math.sin(a + w) * 1500} Z`} fill="#FFB050" opacity={0.18} />;
        })}
      </g>
      {/* "thousands upon thousands … ten thousand times ten thousand" — the host as curving tiers of light on both sides */}
      {Array.from({length: 7}).map((_, row) => (
        <g key={row}>
          {Array.from({length: 26}).map((_, i) => {
            const side = i % 2 ? 1 : -1, k = Math.floor(i / 2) / 12;
            const R = 300 + row * 62;
            const a = Math.PI * (0.06 + k * 0.42);
            const px = 540 + side * Math.cos(a) * R * 1.15, py = cy - 60 - Math.sin(a) * R * 0.5 + row * 26;
            const tw = 0.45 + 0.45 * Math.sin(t * 3.4 + i * 1.7 + row);
            return <g key={i}><circle cx={px} cy={py} r={9 - row * 0.7} fill="#FFB050" opacity={0.22 * tw} style={{filter: 'blur(4px)'}} /><circle cx={px} cy={py} r={2.6 - row * 0.15} fill="#FFF2C8" opacity={0.5 + 0.5 * tw} /></g>;
          })}
        </g>
      ))}
      {/* THE THRONE OF FIERY FLAMES (7:9): a high back and arms made of fire on a stepped dais of fire; blinding light upon it */}
      <g>
        {[0, 1, 2].map((st) => (
          <path key={st} d={`M ${540 - 250 + st * 50} ${cy + 150 - st * 40} L ${540 + 250 - st * 50} ${cy + 150 - st * 40} L ${540 + 230 - st * 50} ${cy + 120 - st * 40} L ${540 - 230 + st * 50} ${cy + 120 - st * 40} Z`}
            fill={['#E8601E', '#FF9A30', '#FFD070'][st]} opacity={0.95} />
        ))}
        <FireWall t={t} x0={300} x1={780} base={cy + 140} height={120} light={1} seed={7} n={16} o={0.85} />
        {/* the back: an arch of rising flame */}
        <path d={`M ${540 - 150} ${cy + 40} L ${540 - 150} ${cy - 220} Q 540 ${cy - 330} ${540 + 150} ${cy - 220} L ${540 + 150} ${cy + 40} Z`} fill="#FF7A22" opacity={0.85} />
        {Array.from({length: 13}).map((_, i) => {
          const a = Math.PI * (i / 12);
          const bx = 540 - Math.cos(a) * 150, by = cy - 220 - Math.sin(a) * 105;
          const h = 90 + 40 * (0.5 + 0.5 * nz(t * 2.6 + i, 9));
          const lean = nz(t * 3 + i, 4) * 16;
          return <g key={i} transform={`translate(${bx} ${by}) rotate(${(-Math.cos(a)) * 40})`}>
            <path d={tongue(0, 20, 64, h, lean)} fill="#FF9A2E" /><path d={tongue(0, 20, 36, h * 0.66, lean * 0.7)} fill="#FFE7A0" />
          </g>;
        })}
        {/* blinding light on the seat — no figure is drawn */}
        <ellipse cx={540} cy={cy - 70} rx={330} ry={300} fill="url(#tvCore)" />
        <ellipse cx={540} cy={cy - 60} rx={120} ry={150} fill="#FFFFFF" opacity={0.95} style={{filter: 'blur(18px)'}} />
      </g>
      {/* the river: dark basalt banks first, glowing at their lips */}
      <path d={`M 0 ${cy + 200} L ${edge(-1, 0, 1).join(' L ')} L 0 1920 Z`} fill="url(#tvBank)" />
      <path d={`M 1080 ${cy + 200} L ${edge(1, 0, 1).join(' L ')} L 1080 1920 Z`} fill="url(#tvBank)" />
      {/* the river's light on its banks */}
      <path d={riverPath(Math.max(0.001, front))} fill="none" stroke="#FF6A1A" strokeWidth={160} opacity={0.45 * Math.min(1, front * 4)} style={{filter: 'blur(50px)'}} />
      {Array.from({length: 16}).map((_, i) => {
        const v = 0.12 + (i / 16) * 0.85, side = i % 2 ? 1 : -1;
        const [x, y] = P(v, side * (1.08 + 0.1 * hash01(i)));
        const r = 14 + hwv(v) * 0.09;
        const rx = x + side * r * 0.5;
        const rock = Array.from({length: 7}).map((_, k) => { const a = Math.PI + (k / 6) * Math.PI; const rr = r * (0.75 + 0.5 * hash01(i * 7 + k + 900)); return `${(rx + Math.cos(a) * rr * 1.4).toFixed(1)} ${(y + Math.sin(a) * rr * 0.9).toFixed(1)}`; });
        return <g key={i}><path d={`M ${rock.join(' L ')} Z`} fill="#200C0A" /><path d={`M ${rock.slice(side < 0 ? 3 : 0, side < 0 ? 7 : 4).join(' L ')}`} stroke="#FF8A3A" strokeWidth={2 + r * 0.06} fill="none" opacity={0.7 * front} /></g>;
      })}
      {/* the scorched channel it pours into (seen before the fire reaches it) */}
      <path d={riverPath(1)} fill="#2A0D08" />
      {Array.from({length: 9}).map((_, i) => { const v = 0.1 + i * 0.1; const [x, y] = P(v, -0.3 + 0.6 * hash01(i + 77)); return <ellipse key={i} cx={x} cy={y} rx={hwv(v) * 0.4} ry={hwv(v) * 0.05} fill="#1A0806" />; })}
      {front > 0.001 && (
        <g>
          {/* glow thrown on the banks and the air */}
          <path d={riverPath(front)} fill="#FF7A2A" opacity={0.55} style={{filter: 'blur(40px)'}} />
          <path d={riverPath(front)} fill="url(#tvRiv)" />
          <g clipPath="url(#tvRivClip)">
            {/* deep red channels between the bright currents */}
            {Array.from({length: 7}).map((_, i) => {
              const lat = -0.75 + i * 0.25 + Math.sin(t * 0.7 + i) * 0.04;
              const pts = Array.from({length: 24}).map((_, j) => { const v = j / 23; const [x, y] = P(v, lat + Math.sin(v * 9 + i + t * 1.2) * 0.05); return `${x.toFixed(1)} ${y.toFixed(1)}`; });
              return <path key={i} d={`M ${pts.join(' L ')}`} stroke="#B82A0E" strokeWidth={18} fill="none" opacity={0.35} style={{filter: 'blur(6px)'}} />;
            })}
            {/* cooling crust rafts drifting down: dark, soft-edged, split by glowing cracks */}
            {Array.from({length: 34}).map((_, i) => {
              const v = flowV(hash01(i + 7), 0.13);
              if (v > front) return null;
              const lat = -0.8 + 1.6 * hash01(i + 31);
              const [x, y] = P(v, lat);
              const sz = hwv(v) * (0.1 + 0.12 * hash01(i + 3));
              const fade = Math.min(1, v * 6) * Math.min(1, (1 - v) * 10);
              const pts = Array.from({length: 9}).map((_, k) => { const a = (k / 9) * Math.PI * 2; const r = sz * (0.6 + 0.5 * hash01(i * 9 + k)); return `${(Math.cos(a) * r).toFixed(1)} ${(Math.sin(a) * r * 0.36).toFixed(1)}`; });
              const cr = Array.from({length: 3}).map((_, k) => { const a = hash01(i * 3 + k + 50) * Math.PI; return `M 0 0 L ${(Math.cos(a) * sz * 0.8).toFixed(1)} ${(Math.sin(a) * sz * 0.28).toFixed(1)}`; }).join(' ');
              return (
                <g key={i} transform={`translate(${x} ${y})`} opacity={fade * 0.85}>
                  <path d={`M ${pts.join(' L ')} Z`} fill="#4A1206" style={{filter: `blur(${Math.max(1, sz * 0.06)}px)`}} />
                  <path d={cr} stroke="#FFC040" strokeWidth={Math.max(1.2, sz * 0.04)} fill="none" />
                </g>
              );
            })}
            {/* molten swirls: bright eddies turning in the current */}
            {Array.from({length: 18}).map((_, i) => {
              const v = flowV(hash01(i + 151), 0.18);
              if (v > front) return null;
              const [x, y] = P(v, -0.6 + 1.2 * hash01(i + 171));
              const r = hwv(v) * (0.06 + 0.05 * hash01(i));
              const a0 = t * 2 + i;
              return <path key={i} d={`M ${x + Math.cos(a0) * r} ${y + Math.sin(a0) * r * 0.35} A ${r} ${r * 0.35} 0 1 1 ${x + Math.cos(a0 + 4) * r * 0.5} ${y + Math.sin(a0 + 4) * r * 0.18}`}
                stroke="#FFD080" strokeWidth={Math.max(1.5, r * 0.08)} fill="none" opacity={0.35 * Math.min(1, v * 6)} />;
            })}
            {/* brighter and darker patches so the surface churns */}
            {Array.from({length: 14}).map((_, i) => {
              const v = flowV(hash01(i + 251), 0.1);
              if (v > front) return null;
              const [x, y] = P(v, -0.6 + 1.2 * hash01(i + 271));
              return <ellipse key={i} cx={x} cy={y} rx={hwv(v) * 0.3} ry={hwv(v) * 0.07} fill={i % 2 ? '#FFF0A0' : '#9A1E08'} opacity={0.3} style={{filter: 'blur(10px)'}} />;
            })}
            {/* bright flow streaks — they speed up as they come toward us */}
            {Array.from({length: 60}).map((_, i) => {
              const v = flowV(hash01(i + 101), 0.3);
              if (v > front) return null;
              const lat = -0.9 + 1.8 * hash01(i + 201);
              const v2 = Math.min(1, v + 0.05);
              const pts = [0, 0.33, 0.66, 1].map((q) => { const vv = v + (v2 - v) * q; const [x, y] = P(vv, lat + Math.sin(vv * 12 + i) * 0.03); return `${x.toFixed(1)} ${y.toFixed(1)}`; });
              const w = 1.5 + hwv(v) * 0.012;
              const fade = Math.min(1, v * 10) * (1 - v * 0.4);
              return <path key={i} d={`M ${pts.join(' L ')}`} stroke={i % 3 ? '#FFF0A0' : '#FFFFFF'} strokeWidth={w} strokeLinecap="round" fill="none" opacity={0.75 * fade} />;
            })}
            {/* standing waves: bright crescents where the current rolls */}
            {Array.from({length: 22}).map((_, i) => {
              const v = flowV(hash01(i + 301), 0.22);
              if (v > front) return null;
              const [x, y] = P(v, -0.7 + 1.4 * hash01(i + 401));
              const r = hwv(v) * 0.08;
              return <path key={i} d={`M ${x - r} ${y} Q ${x} ${y - r * 0.5} ${x + r} ${y}`} stroke="#FFF8D0" strokeWidth={Math.max(1.5, r * 0.12)} fill="none" opacity={0.8 * Math.min(1, v * 6)} />;
            })}
          </g>
          {/* flames licking up off the surface */}
          {Array.from({length: 26}).map((_, i) => {
            const v = 0.08 + 0.9 * hash01(i + 501);
            if (v > front) return null;
            const [x, y] = P(v, -0.9 + 1.8 * hash01(i + 601));
            const sc = hwv(v) / 500;
            const h = (60 + 80 * (0.5 + 0.5 * nz(t * 3 + i, 12))) * sc;
            const lean = nz(t * 2.5 + i * 0.7, 2) * 20 * sc;
            return <g key={i} opacity={0.9}><path d={tongue(x, y, 34 * sc, h, lean)} fill="#FF8A22" /><path d={tongue(x, y, 16 * sc, h * 0.6, lean * 0.6)} fill="#FFE7A0" /></g>;
          })}
          {/* the fall where it issues from before the throne */}
          <path d={`M ${540 - 70} ${Y0 - 30} L ${540 + 70} ${Y0 - 30} L ${cxv(0.04) + hwv(0.04)} ${yv(0.04)} L ${cxv(0.04) - hwv(0.04)} ${yv(0.04)} Z`} fill="url(#tvFall)" opacity={Math.min(1, front * 8)} />
          {Array.from({length: 8}).map((_, i) => <line key={i} x1={470 + i * 20} y1={Y0 - 30 + ((t * 300 + i * 17) % 40)} x2={466 + i * 21} y2={Y0 - 10 + ((t * 300 + i * 17) % 40)} stroke="#FFFFFF" strokeWidth={3} opacity={0.7 * Math.min(1, front * 8)} />)}
          <ellipse cx={540} cy={Y0 + 10} rx={160} ry={40} fill="#FFFFFF" opacity={0.55 * Math.min(1, front * 8)} style={{filter: 'blur(16px)'}} />
          {/* the advancing front: a bright rolling lip while it pours toward us */}
          {front < 0.999 && (() => { const [x, y] = P(front, 0); return <ellipse cx={x} cy={y} rx={hwv(front) * 0.95} ry={10 + hwv(front) * 0.04} fill="#FFF2B0" opacity={0.6} style={{filter: 'blur(14px)'}} />; })()}
        </g>
      )}
      {/* sparks and embers rising off the river, heat in the air */}
      {Array.from({length: 70}).map((_, i) => {
        const life = (t * (0.35 + 0.3 * hash01(i)) + hash01(i + 900)) % 1;
        const v = 0.1 + 0.88 * hash01(i + 700);
        if (v > front) return null;
        const [x0, y0] = P(v, -1 + 2 * hash01(i + 800));
        const sc = hwv(v) / 500;
        return <circle key={i} cx={x0 + nz(t + i, 6) * 40 * sc} cy={y0 - life * 420 * sc} r={(1.5 + 2.5 * hash01(i + 5)) * (0.6 + sc)} fill="#FFD27A" opacity={(1 - life) * 0.9} />;
      })}
      <g style={{mixBlendMode: 'screen'}}><rect x={0} y={cy + 200} width={1080} height={1920} fill="#FF5A1A" opacity={0.06 * front} /></g>
    </g>
  );
};
const hash01 = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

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
export const OneFlame: React.FC<{x: number; y: number; s: number; t: number; light?: number; split?: number; darkHalf?: number; bed?: boolean}> = ({x, y, s, t, light = 1, split = 0, darkHalf = 0, bed = true}) => {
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
      {bed && <ellipse cx={0} cy={10} rx={160 + gap} ry={26} fill="#3A1A0E" />}
      {split <= 0.001 ? one(0, light, undefined, '#FFB040', 'w')
        : [one(-gap, 1, 'url(#ofL)', '#FFB040', 'l'), one(gap, 1 - darkHalf, 'url(#ofR)', '#000', 'r')]}
    </g>
  );
};

/** "the devil and his angels" — dark shadow shapes only (CLAUDE.md §2: never horned cartoons or gore), drawing back into the dark fire */
/** v3.4 (owner: "make the devils and angels in the fire part better … mainly the demons and how they are depicted"): the fallen
 *  angels as in Last Judgment icons — crisp black winged figures (ragged bat-like wings with finger bones, small swept-back horns,
 *  thin limbs, a thin tail), backlit by the fire so only a hot rim outlines them; heads bowed, they are drawn down and back into
 *  the flames (shrinking with depth). Never gory: no faces but two faint ember eyes on the devil looking back. */
const Fallen: React.FC<{t: number; s: number; flap: number; eyes?: boolean; seed: number}> = ({t, s, flap, eyes, seed}) => {
  const W = 'M 0 0 L 120 -96 L 236 -66 Q 204 -26 222 18 Q 184 26 172 70 Q 134 58 104 84 Q 76 44 18 92 Z';
  const bones = 'M 0 0 L 120 -96 M 120 -96 L 236 -66 M 120 -96 L 222 18 M 120 -96 L 172 70 M 120 -96 L 104 84';
  const tail = nz(t * 1.4 + seed, 4) * 18;
  return (
    <g transform={`scale(${s})`}>
      {[1, -1].map((sd) => (
        <g key={sd} transform={`translate(${sd * 26} -150) scale(${sd} 1) rotate(${-flap})`}>
          <path d={W} fill="#080404" />
          <path d={bones} stroke="#2A120A" strokeWidth={7} strokeLinecap="round" fill="none" />
        </g>
      ))}
      <path d={`M 0 40 C 30 100, ${60 + tail} 150, ${96 + tail} 120`} stroke="#080404" strokeWidth={9} strokeLinecap="round" fill="none" />
      <path d="M -26 -176 C -58 -150, -62 -80, -44 -10 C -40 20, -36 40, -30 60 L -42 150 L -22 152 L -8 72 L 8 72 L 22 152 L 42 150 L 30 60 C 36 40, 40 20, 44 -10 C 62 -80, 58 -150, 26 -176 Z" fill="#080404" />
      {[1, -1].map((sd) => <path key={sd} d={`M ${sd * 44} -140 Q ${sd * 74} -80 ${sd * 66} -20 L ${sd * 58} 28 M ${sd * 58} 28 l ${sd * 10} 16 M ${sd * 58} 28 l 0 18 M ${sd * 58} 28 l ${sd * -8} 15`}
        stroke="#080404" strokeWidth={11} strokeLinecap="round" fill="none" />)}
      <g transform="translate(0 -196) rotate(14)">
        <ellipse cx={0} cy={0} rx={30} ry={33} fill="#080404" />
        <path d="M -14 -24 Q -48 -36 -56 -78 Q -34 -52 -2 -34 Z M 14 -24 Q 48 -36 56 -78 Q 34 -52 2 -34 Z" fill="#080404" />
        {eyes && <g opacity={0.55 + 0.25 * Math.sin(t * 3 + seed)}><ellipse cx={-11} cy={4} rx={5} ry={2.6} fill="#FF9A30" /><ellipse cx={11} cy={4} rx={5} ry={2.6} fill="#FF9A30" /></g>}
      </g>
    </g>
  );
};

export const Shadows: React.FC<{t: number; k: number}> = ({t, k}) => {
  // x, y, scale, delay — the devil in the middle (larger, looking back), his angels around him; all above the caption band
  const F: [number, number, number, number][] = [[310, 560, 0.46, 0.15], [775, 545, 0.46, 0.05], [150, 740, 0.56, 0.25], [935, 730, 0.56, 0.2],
    [545, 430, 0.34, 0.3], [540, 800, 0.85, 0]];
  return (
    <g style={{filter: 'drop-shadow(0 0 3px #FFB050) drop-shadow(0 0 12px rgba(255,100,30,0.55))'}}>
      {F.map(([x, y, sc, d], i) => {
        const u = cl((k - d) / (1 - d));
        const e = u * u * (3 - 2 * u);
        const dep = 1 - 0.3 * e;                      // drawn down and back into the fire: smaller with depth
        const yy = y + 200 * e * sc + nz(t * 0.8 + i, 6) * 8;
        const flap = 18 + Math.sin(t * 5.5 + i * 1.7) * 14 - 10 * e;
        return <g key={i} transform={`translate(${x + nz(t * 0.5 + i, 2) * 10} ${yy})`}>
          <Fallen t={t} s={sc * dep} flap={flap} eyes={i === 5} seed={i} />
        </g>;
      })}
    </g>
  );
};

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

/* ===================== v2: ENGLISH SCRIPTURE PAGE (owner 2026-12-15: "the paper isn't in English … the paper can be a good way of
   keeping the viewer engaged and following along"). Real HTML text (exact wrapping + exact highlight widths); verse text in
   ESV wording; phrases marked [id:phrase] get a highlighter sweep / colour / shadow per mark at render time. ===================== */
export type PageVerse = {n: string; text: string; size: number};
type Run = {s: string; m?: string};
export type PageLine = {y: number; size: number; n?: string; runs: Run[]; verse: string};
/** wrap verses into lines (EB Garamond ≈ 0.46 em per character, conservative) → lines with page-y, plus each verse's top y */
export const layoutPage = (verses: PageVerse[], width: number, top: number) => {
  const lines: PageLine[] = [];
  const verseY: Record<string, number> = {};
  const markY: Record<string, number> = {};
  let y = top;
  for (const v of verses) {
    const toks: {w: string; m?: string}[] = [];
    v.text.replace(/\[(\w+):([^\]]+)\]|([^\s\[]+)/g, (_a, id, ph, w) => {
      if (id) ph.split(/\s+/).forEach((p: string) => toks.push({w: p, m: id})); else toks.push({w});
      return '';
    });
    const maxCh = width / (v.size * 0.46);
    const lh = v.size * 1.36;
    y += v.size * 0.5;
    verseY[v.n] = y;
    let cur: {w: string; m?: string}[] = [], len = 0;
    const flush = (first: boolean) => {
      const runs: Run[] = [];
      cur.forEach((tk, i) => {
        const s = (i ? ' ' : '') + tk.w;
        const last = runs[runs.length - 1];
        if (last && last.m === tk.m) last.s += s; else runs.push({s, m: tk.m});
      });
      runs.forEach((r) => { if (r.m && markY[r.m] === undefined) markY[r.m] = y; });
      lines.push({y, size: v.size, n: first ? v.n : undefined, runs, verse: v.n});
      y += lh; cur = []; len = 0;
    };
    let first = true;
    for (const tk of toks) {
      if (len + tk.w.length + 1 > maxCh && cur.length) { flush(first); first = false; }
      cur.push(tk); len += tk.w.length + 1;
    }
    if (cur.length) flush(first);
  }
  return {lines, verseY, markY, bottom: y};
};
export type MarkStyle = {k: number; col?: string; ink?: string; bold?: boolean; hide?: number};
/** the page drawn in HTML at screen position: page centre x, page top y (screen px), scale s, rotation */
export const ScripturePage: React.FC<{lines: PageLine[]; marks: Record<string, MarkStyle>; title: string; sub?: string; x: number; top: number; s: number;
  w: number; h: number; rot?: number; clipTop?: number; clipBottom?: number; fadeBottom?: number; fadeTop?: number}> =
  ({lines, marks, title, sub, x, top, s, w, h, rot = 0, clipTop = 0, clipBottom = 1920, fadeBottom = 0, fadeTop = 0}) => (
  <div style={{position: 'absolute', left: 0, top: clipTop, width: 1080, height: clipBottom - clipTop, overflow: 'hidden',
    ...(fadeBottom > 0 || fadeTop > 0 ? {WebkitMaskImage: `linear-gradient(to bottom, ${fadeTop > 0 ? `transparent 0%, #000 ${(fadeTop / (clipBottom - clipTop)) * 100}%, ` : ''}#000 ${100 - (fadeBottom / (clipBottom - clipTop)) * 100}%, transparent 100%)`} : {})}}>
    <div style={{position: 'absolute', left: x - w / 2, top: top - clipTop, width: w, height: h, transformOrigin: '50% 0', transform: `scale(${s}) rotate(${rot}deg)`,
      background: 'linear-gradient(160deg, #F1E3BE 0%, #E6D3A6 55%, #D2B886 100%)', borderRadius: 12, border: '3px solid #8A6E48',
      boxShadow: '0 22px 40px rgba(0,0,0,0.55), inset 0 0 80px rgba(120,80,30,0.28)'}}>
      {/* worn stains */}
      <div style={{position: 'absolute', left: w * 0.12, top: h * 0.78, width: 140, height: 60, borderRadius: '50%', background: '#B89868', opacity: 0.22, filter: 'blur(6px)'}} />
      <div style={{position: 'absolute', left: w * 0.74, top: h * 0.07, width: 90, height: 44, borderRadius: '50%', background: '#B89868', opacity: 0.18, filter: 'blur(5px)'}} />
      <div style={{position: 'absolute', left: 0, top: 34, width: w, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 46, letterSpacing: 6, color: '#7A2A1E'}}>{title}</div>
      {sub && <div style={{position: 'absolute', left: 0, top: 92, width: w, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 24, color: '#8A6E48'}}>{sub}</div>}
      <div style={{position: 'absolute', left: 60, top: 128, width: w - 120, height: 2, background: '#A88A5A', opacity: 0.6}} />
      {lines.map((l, i) => (
        <div key={i} style={{position: 'absolute', left: 70, top: l.y - l.size * 0.95, whiteSpace: 'nowrap', fontFamily: SERIF, fontSize: l.size, lineHeight: `${l.size * 1.3}px`, color: '#33251A'}}>
          {l.n && <span style={{position: 'absolute', left: -46, top: l.size * 0.08, width: 38, textAlign: 'right', fontSize: l.size * 0.62, fontWeight: 700, color: '#9A3A24'}}>{l.n}</span>}
          {l.runs.map((r, j) => {
            const mk = r.m ? marks[r.m] : undefined;
            if (!mk) return <span key={j}>{r.s}</span>;
            const lead = r.s.startsWith(' ') ? ' ' : '';
            const body = lead ? r.s.slice(1) : r.s;
            const k = cl(mk.k);
            const hide = cl(mk.hide ?? 0);
            return (
              <React.Fragment key={j}>{lead}
                <span style={{
                  backgroundImage: mk.col ? `linear-gradient(${mk.col}, ${mk.col})` : undefined, backgroundRepeat: 'no-repeat',
                  backgroundSize: `${k * 100}% 82%`, backgroundPosition: '0 70%', borderRadius: 6, padding: '0 4px', margin: '0 -4px',
                  color: mk.ink && k > 0.3 ? mk.ink : undefined, fontWeight: mk.bold && k > 0.3 ? 700 : undefined,
                  opacity: 1 - hide * 0.72, filter: hide > 0.01 ? `blur(${hide * 4.5}px)` : undefined}}>{body}</span>
              </React.Fragment>
            );
          })}
        </div>
      ))}
    </div>
  </div>
);

/** v2: Hebrews 12:28–29 on a papyrus leaf IN ENGLISH, read along word by word (owner 2026-12-15: "show Hebrews being read out on
   the papers so the viewer can follow along … I need the language English"). `words` = [word, spoken-at seconds, fire?];
   each word darkens + underlines the moment it is said; fire words catch a flame glow. `heat` 0 → 1 lights the leaf from below. */
export const PapyrusEN: React.FC<{t: number; words: [string, number, boolean?][]; heat: number; rot?: number}> = ({t, words, heat, rot = -1.5}) => {
  const W = 880, H = 820;
  return (
    <div style={{position: 'absolute', left: 540 - W / 2, top: 440, width: W, height: H, transform: `rotate(${rot}deg)`, transformOrigin: '50% 50%'}}>
      <div style={{position: 'absolute', inset: 0, borderRadius: '14px 22px 10px 18px',
        background: 'repeating-linear-gradient(0deg, rgba(150,110,60,0.16) 0 3px, transparent 3px 17px), repeating-linear-gradient(90deg, rgba(140,100,55,0.12) 0 2px, transparent 2px 21px), linear-gradient(170deg, #E6CF98 0%, #D9BE84 60%, #C9A86C 100%)',
        boxShadow: `0 24px 46px rgba(0,0,0,0.6), inset 0 0 70px rgba(110,70,25,0.35), inset 0 -${120 * heat}px ${160 * heat}px rgba(255,120,30,${0.45 * heat})`,
        clipPath: 'polygon(1% 2%, 18% 0%, 46% 1.5%, 70% 0%, 99% 1.2%, 100% 30%, 98.5% 62%, 100% 98%, 70% 99.5%, 40% 98%, 12% 100%, 0% 97%, 1.5% 60%, 0% 30%)'}} />
      <div style={{position: 'absolute', left: 0, top: 40, width: W, textAlign: 'center', fontFamily: SERIF, fontWeight: 700, fontSize: 50, letterSpacing: 6, color: '#7A2A1E'}}>HEBREWS 12</div>
      <div style={{position: 'absolute', left: 0, top: 104, width: W, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 24, color: '#7A5E3A'}}>English Standard Version</div>
      <div style={{position: 'absolute', left: 80, top: 160, width: W - 160, fontFamily: SERIF, fontSize: 31, lineHeight: '42px', color: '#4A3826', opacity: 0.6}}>
        <span style={{fontWeight: 700, color: '#9A3A24', fontSize: 22, marginRight: 8}}>28</span>
        Therefore let us be grateful for receiving a kingdom that cannot be shaken, and thus let us offer to God acceptable worship, with reverence and awe,
      </div>
      <div style={{position: 'absolute', left: 76, top: 350, width: W - 140, fontFamily: SERIF, fontSize: 96, lineHeight: '124px', color: '#2A1C12'}}>
        <span style={{fontWeight: 700, color: '#9A3A24', fontSize: 36, marginRight: 14, verticalAlign: '38%'}}>29</span>
        {words.map(([w, at, fire], i) => {
          const k = cl((t - at + 0.05) / 0.12);
          const glow = fire ? k : 0;
          const flick = 0.85 + 0.15 * Math.sin(t * 13 + i * 2);
          return (
            <React.Fragment key={i}>
              <span style={{
                opacity: 0.38 + 0.62 * k, fontWeight: k > 0.5 ? 700 : 500,
                color: fire && k > 0.3 ? mixC('#2A1C12', '#B8320C', k) : '#2A1C12',
                textShadow: glow > 0 ? `0 0 ${18 * glow * flick}px rgba(255,150,40,${0.9 * glow}), 0 0 ${40 * glow}px rgba(255,90,20,${0.6 * glow})` : undefined,
                backgroundImage: 'linear-gradient(#B8320C, #B8320C)', backgroundRepeat: 'no-repeat', backgroundPosition: '0 92%',
                backgroundSize: `${k * 100}% 5px`}}>{w}</span>{' '}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

/** flames rising along the whole bottom edge, corner to corner (with a heat tint over the frame and tiny embers) */
export const BottomFire: React.FC<{t: number; k: number}> = ({t, k}) => {
  if (k <= 0.001) return null;
  const h = 520 * sm(k);
  return (
    <g>
      <g style={{mixBlendMode: 'screen'}}><rect width={1080} height={1920} fill="#FF6A1A" opacity={0.13 * sm(k)} /></g>
      <rect x={0} y={1920 - h * 1.6} width={1080} height={h * 1.6} fill="url(#bfGlow)" />
      <defs><linearGradient id="bfGlow" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor="#FF5A10" stopOpacity={0.75} /><stop offset="1" stopColor="#FF5A10" stopOpacity={0} /></linearGradient></defs>
      {[0, 1].map((layer) => {
        const n = layer ? 22 : 30, base = 1960 + layer * 30, H = h * (layer ? 0.72 : 1);
        return (
          <g key={layer}>
            {Array.from({length: n}).map((_, i) => {
              const x = -120 + (1320 * i) / (n - 1) + nz(i, 30 + layer) * 20;
              const hh = H * (0.5 + 0.5 * (0.5 + 0.5 * nz(t * 2.6 + i * 0.8, 40 + i + layer)));
              const w = (1320 / n) * 2.3;
              const lean = nz(t * 3.3 + i, 50 + layer) * w * 0.4;
              return (
                <g key={i}>
                  <path d={tongue(x, base, w, hh, lean)} fill={layer ? '#E2380C' : '#FF4E12'} />
                  <path d={tongue(x, base, w * 0.62, hh * 0.72, lean * 0.75)} fill="#FF8C1C" />
                  <path d={tongue(x, base, w * 0.3, hh * 0.42, lean * 0.45)} fill="#FFC83A" />
                </g>
              );
            })}
          </g>
        );
      })}
      <g style={{mixBlendMode: 'screen'}} opacity={0.55}>
        <ellipse cx={540} cy={1960} rx={900} ry={h * 0.95} fill="#FF7A1A" style={{filter: 'blur(40px)'}} />
      </g>
      {Array.from({length: 46}).map((_, i) => {
        const life = (t * (0.28 + 0.25 * ((i * 0.37) % 1)) + i * 0.173) % 1;
        const x = ((i * 0.6180339) % 1) * 1080 + nz(t * 0.8 + i, 3) * 60;
        const y = 1900 - life * (1300 + 300 * ((i * 0.29) % 1));
        return <circle key={i} cx={x} cy={y} r={1.6 + (i % 3) * 0.9} fill={i % 4 ? '#FFC060' : '#FFF0B0'} opacity={(1 - life) * 0.95 * sm(k)} />;
      })}
    </g>
  );
};

/* ===================== v2 (owner 2026-12-15, 0:42: "make the ground … some earthly surface … more detailed … keep the demons and
   add something to keep the spooky vibe"): a SCORCHED BASALT PLAIN in perspective running up to the fire — cracked plates with
   embers glowing in the fissures (brightest near the fire), loose rocks rim-lit from the flames, ash drifting, the shadow shapes'
   long shadows reaching toward the viewer, smoke curling between them. Nothing gory: shapes, glow and smoke only. */
const GX = (u: number, v: number) => 540 + u * (420 + 1300 * Math.pow(v, 1.25));
/** subdivide a crack polyline into a jagged one (perpendicular jitter ∝ segment length), deterministic */
const jag = (d: string, key: number) => {
  const nums = d.replace(/[ML]/g, ' ').trim().split(/\s+/).map(Number);
  const P: number[][] = [];
  for (let i = 0; i + 1 < nums.length; i += 2) P.push([nums[i], nums[i + 1]]);
  const out: string[] = [];
  P.forEach((p, i) => {
    if (i === 0) { out.push(`M ${p[0].toFixed(1)} ${p[1].toFixed(1)}`); return; }
    const q = P[i - 1], dx = p[0] - q[0], dy = p[1] - q[1], L = Math.hypot(dx, dy) || 1;
    for (let k = 1; k <= 3; k++) {
      const f = k / 4, off = (hash01(key * 7 + i * 3 + k) - 0.5) * L * 0.32;
      out.push(`L ${(q[0] + dx * f - (dy / L) * off).toFixed(1)} ${(q[1] + dy * f + (dx / L) * off).toFixed(1)}`);
    }
    out.push(`L ${p[0].toFixed(1)} ${p[1].toFixed(1)}`);
  });
  return out.join(' ');
};
export const ScorchedGround: React.FC<{t: number; top: number; seed?: number}> = ({t, top, seed = 5}) => {
  const Y = (v: number) => top + (1920 + 260 - top) * Math.pow(v, 1.7);
  const pulse = (i: number) => 0.7 + 0.3 * Math.sin(t * (1.3 + hash01(i + seed) * 1.4) + i * 2.1);
  // crack network: jagged "rows" across the plain + jagged "rays" running toward the viewer
  const rows = [0.08, 0.17, 0.28, 0.41, 0.56, 0.73, 0.92];
  const rays = [-0.95, -0.7, -0.48, -0.27, -0.08, 0.12, 0.31, 0.52, 0.74, 0.96];
  const cracks: {d: string; v: number; i: number}[] = [];
  rows.forEach((v, r) => {
    const pts: string[] = [];
    for (let k = 0; k <= 16; k++) {
      const u = -1.15 + (2.3 * k) / 16;
      const vv = v + (hash01(r * 31 + k + seed) - 0.5) * 0.1 * (0.4 + v);
      pts.push(`${GX(u + (hash01(r * 17 + k) - 0.5) * 0.06, vv).toFixed(1)} ${Y(vv).toFixed(1)}`);
    }
    // break each row into segments so it reads as plates, not stripes
    for (let a = 0; a < 16; a += 3) cracks.push({d: 'M ' + pts.slice(a, a + 3 + (hash01(r + a) > 0.5 ? 1 : 0)).join(' L '), v, i: r * 20 + a});
  });
  rays.forEach((u0, r) => {
    const pts: string[] = [];
    for (let k = 0; k <= 9; k++) {
      const v = 0.02 + (0.98 * k) / 9;
      const u = u0 + (hash01(r * 13 + k + seed) - 0.5) * 0.16;
      pts.push(`${GX(u, v).toFixed(1)} ${Y(v).toFixed(1)}`);
    }
    for (let a = 0; a < 9; a += 2) if (hash01(r * 7 + a) > 0.3) cracks.push({d: 'M ' + pts.slice(a, a + 3).join(' L '), v: (a + 1) / 9, i: 200 + r * 10 + a});
  });
  const rocks = Array.from({length: 11}).map((_, i) => {
    const v = 0.12 + 0.86 * hash01(i * 5 + 1), u = -1 + 2 * hash01(i * 9 + 4);
    const r = (22 + 60 * hash01(i * 3)) * (0.35 + 1.6 * v);
    const n = 7, pts = Array.from({length: n}).map((__, k) => {
      const a = Math.PI + (Math.PI * k) / (n - 1);
      const rr = r * (0.75 + 0.35 * hash01(i * 11 + k));
      return [GX(u, v) + Math.cos(a) * rr * 1.3, Y(v) + Math.sin(a) * rr * 0.8];
    });
    return {pts, x: GX(u, v), y: Y(v), r, v, i};
  }).sort((a, b) => a.v - b.v);
  return (
    <g>
      <defs>
        <linearGradient id="sgG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5A1E0A" /><stop offset="0.12" stopColor="#3A1409" /><stop offset="0.45" stopColor="#1C0C07" /><stop offset="1" stopColor="#0A0605" />
        </linearGradient>
        <radialGradient id="sgPool" cx="0.5" cy="0" r="0.9"><stop offset="0" stopColor="#FF7A2A" stopOpacity={0.55} /><stop offset="1" stopColor="#FF7A2A" stopOpacity={0} /></radialGradient>
      </defs>
      <rect x={-200} y={top} width={1480} height={1920 - top + 200} fill="url(#sgG)" />
      {/* the fire's light lying on the near plain */}
      <ellipse cx={540} cy={top} rx={900} ry={260} fill="url(#sgPool)" opacity={0.85 + 0.15 * Math.sin(t * 3.1)} />
      {/* plate texture: slightly lighter worn tops between the cracks */}
      {rows.slice(0, -1).map((v, r) => (
        <path key={r} d={`M ${GX(-1.2, v + 0.03)} ${Y(v + 0.03)} L ${GX(1.2, v + 0.03)} ${Y(v + 0.03)} L ${GX(1.2, rows[r + 1] - 0.02)} ${Y(rows[r + 1] - 0.02)} L ${GX(-1.2, rows[r + 1] - 0.02)} ${Y(rows[r + 1] - 0.02)} Z`}
          fill="#2A1610" opacity={0.18 + 0.1 * (r % 2)} />
      ))}
      {/* glowing fissures: wide soft glow, then a hot thin core; brighter and finer toward the fire */}
      {cracks.map((c0) => {
        const c = {...c0, d: jag(c0.d, c0.i)};
        const heat = (1 - c.v) * 0.8 + 0.2;
        const w = 3 + 15 * c.v;
        return (
          <g key={c.i} opacity={pulse(c.i)}>
            <path d={c.d} stroke="#140806" strokeWidth={w * 2.4} fill="none" strokeLinejoin="round" strokeLinecap="round" />
            <path d={c.d} stroke="#FF5A14" strokeWidth={w * 2.2} fill="none" strokeLinejoin="round" opacity={0.55 * heat} style={{filter: `blur(${5 + 8 * c.v}px)`}} />
            <path d={c.d} stroke="#FF8A2A" strokeWidth={w * 0.7} fill="none" strokeLinejoin="round" opacity={0.85 * heat} />
            <path d={c.d} stroke="#FFD27A" strokeWidth={Math.max(1, w * 0.25)} fill="none" strokeLinejoin="round" opacity={0.9 * heat} />
          </g>
        );
      })}
      {/* loose basalt rocks, the side facing the fire rim-lit */}
      {rocks.map((r) => (
        <g key={r.i}>
          <ellipse cx={r.x} cy={r.y + r.r * 0.15} rx={r.r * 1.5} ry={r.r * 0.35} fill="#050302" opacity={0.6} />
          <polygon points={r.pts.map((p) => p.join(',')).join(' ')} fill="#1A0F0B" stroke="#050302" strokeWidth={2} />
          <polygon points={[r.pts[2], r.pts[3], r.pts[4], [r.x, r.y]].map((p) => p.join(',')).join(' ')} fill="#3A1A0E" opacity={0.7 * (1 - r.v * 0.4)} />
          <polygon points={[r.pts[4], r.pts[5], r.pts[6], [r.x, r.y]].map((p) => p.join(',')).join(' ')} fill="#080504" opacity={0.6} />
          <path d={`M ${r.pts[1][0]} ${r.pts[1][1]} L ${r.pts[3][0]} ${r.pts[3][1]} L ${r.pts[5][0]} ${r.pts[5][1]}`} stroke="#FF8A3A" strokeWidth={2 + r.r * 0.08} fill="none" opacity={0.55 * (1 - r.v * 0.5)} strokeLinecap="round" />
        </g>
      ))}
    </g>
  );
};

/** spooky extras for the shadow shapes: their long shadows on the plain, smoke curling up between them, falling ash, and a dark
 *  that breathes in from the edges of the frame */
export const SpookAir: React.FC<{t: number; k: number; top: number}> = ({t, k, top}) => (
  <g>
    {Array.from({length: 7}).map((_, i) => {
      const x = 160 + i * 130, depth = 0.55 + (i % 3) * 0.2;
      return <path key={i} d={`M ${x - 60 * depth} ${top + 10} L ${x + 60 * depth} ${top + 10} L ${x + 150 * depth + (x - 540) * 0.5} ${top + 420 * depth} L ${x - 150 * depth + (x - 540) * 0.5} ${top + 420 * depth} Z`}
        fill="#030202" opacity={(0.55 - 0.25 * k) * depth} style={{filter: 'blur(14px)'}} />;
    })}
    {Array.from({length: 10}).map((_, i) => {
      const ph = (t * 0.22 + hash01(i + 40)) % 1;
      const x = 80 + hash01(i + 7) * 920 + Math.sin(t * 0.9 + i) * 40 + ph * 60;
      const y = top - 40 - ph * 900;
      return <ellipse key={`s${i}`} cx={x} cy={y} rx={70 + ph * 160} ry={40 + ph * 90} fill="#1A0D0A" opacity={0.55 * Math.sin(ph * Math.PI)} style={{filter: 'blur(22px)'}} />;
    })}
    {Array.from({length: 40}).map((_, i) => {
      const ph = (t * (0.08 + hash01(i) * 0.06) + hash01(i + 90)) % 1;
      const x = hash01(i + 3) * 1080 + Math.sin(t * 1.3 + i) * 30;
      const y = ph * 1920;
      return <circle key={`a${i}`} cx={x} cy={y} r={1.5 + hash01(i + 5) * 2.5} fill="#8A7A72" opacity={0.35 + 0.25 * hash01(i + 9)} />;
    })}
    <rect width={1080} height={1920} fill="url(#spkV)" opacity={0.75 + 0.2 * Math.sin(t * 1.6)} />
    <defs><radialGradient id="spkV" cx="0.5" cy="0.55" r="0.75"><stop offset="0.55" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.9} /></radialGradient></defs>
  </g>
);
