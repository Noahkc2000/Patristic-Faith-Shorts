/* "Why did Jesus have to die?" — the 2D inserts (top-down, hands from the BOTTOM edge = the viewer's own hands, POV).
   The object of the whole video is a WAX WRITING TABLET (object-truth card): a wooden frame ≈ 14 × 10 cm with a recessed
   bed of dark wax; letters are scratched with a bronze stylus whose other end is a flat spatula used to smooth the wax
   (that is how a debt was "wiped"). v5 (owner: "make it say debt … instead of those rando letters"): the tablet reads DEBT in
   big letters + "1 YEAR'S WAGES" (≈ 300 denarii: a denarius = a day's wage, Matthew 20:2) in the VIEWER'S language — the
   meaning has to land on mute in half a second; the real Greek (ΟΦΕΙΛΕΙ) read as random letters. Colossians 2:14 uses this picture ("blotting out the
   handwriting … nailing it to his cross"). Nothing floats: the tablet always rests in a hand or on the table. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PovHand} from '../war/WarScenes';
import {FocusVignette} from '../engine/ViewerFocus';
import {SceneWrapper} from '../engine/SceneWrapper';
import {Label, Stamp, clamp, ramp, lerp, punchAt, smooth, easeOut, INK} from '../joseph/JosephScenes';
import {ShotProps, T, W} from './forgiveTimes';

const SERIF = "'EB Garamond', 'Times New Roman', serif";
export const SKIN = {skin: '#D8A47C', shade: '#B8845C', sleeve: '#8A6E4E', sleeveShade: '#6C5436'};

/** a wax tablet drawn face-on in its own frame (w × h px). `wiped` 0–1 = how far the spatula has smoothed the wax (left → right);
    `ghost` 0–1 = the old writing rising off the wax as a faint lifted image; `ash` 0–1 = the wax greys and crumbles;
    `text` = the two lines; `fresh` 0–1 = new writing carving itself in (left → right) */
export const WaxTablet: React.FC<{w: number; h: number; id: string; wiped?: number; ash?: number; text?: [string, string]; fresh?: number; dim?: number; strike?: number}> = ({w, h, id, wiped = 0, ash = 0, strike = 0, text = ['DEBT', "1 YEAR'S WAGES"], fresh = 1, dim = 0}) => {
  const fw = w * 0.075;                                  // frame width
  const ix = -w / 2 + fw, iy = -h / 2 + fw, iw = w - 2 * fw, ih = h - 2 * fw;
  const wax = ash > 0 ? mix3('#2C2218', '#7C7672', ash) : '#2C2218';
  const wipeX = ix + iw * clamp(wiped);
  const freshX = ix + iw * clamp(fresh);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}fr`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#B08A5C" /><stop offset="0.55" stopColor="#94704A" /><stop offset="1" stopColor="#7A5A3A" /></linearGradient>
        <linearGradient id={`${id}wx`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={wax} /><stop offset="1" stopColor={mix3(wax, '#000000', 0.25)} /></linearGradient>
        <clipPath id={`${id}txt`}><rect x={wipeX} y={iy} width={Math.max(0, ix + iw - wipeX)} height={ih} /></clipPath>
        <clipPath id={`${id}fresh`}><rect x={ix} y={iy} width={Math.max(0, freshX - ix)} height={ih} /></clipPath>
      </defs>
      {/* contact shadow under the tablet */}
      <rect x={-w / 2 + 10} y={-h / 2 + 18} width={w} height={h} rx={w * 0.03} fill="#000" opacity={0.35} style={{filter: `blur(${w * 0.02}px)`}} />
      {/* wooden frame with grain + a hinge-hole on the left edge (tablets were tied in pairs) */}
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.03} fill={`url(#${id}fr)`} stroke={INK} strokeWidth={Math.max(3, w * 0.008)} />
      {Array.from({length: 7}).map((_, i) => (
        <path key={i} d={`M ${-w / 2 + 6} ${-h / 2 + 8 + i * (h / 7)} Q 0 ${-h / 2 + 14 + i * (h / 7)} ${w / 2 - 6} ${-h / 2 + 6 + i * (h / 7)}`} stroke="#6A4C30" strokeWidth={2} fill="none" opacity={0.35} />
      ))}
      {[-0.22, 0.22].map((k) => <circle key={k} cx={-w / 2 + fw * 0.45} cy={k * h} r={fw * 0.14} fill="#3A2A1A" />)}
      {/* the recessed wax bed (inner bevel = the frame's lip throws a shadow on the wax) */}
      <rect x={ix} y={iy} width={iw} height={ih} rx={4} fill={`url(#${id}wx)`} stroke="#4A3626" strokeWidth={3} />
      <rect x={ix} y={iy} width={iw} height={ih * 0.06} fill="#000" opacity={0.35} />
      {/* the writing: scratched through the dark wax, so the letters read pale (the wood/light wax beneath) */}
      <g clipPath={`url(#${id}txt)`} opacity={1 - ash * 0.9}>
        <g clipPath={`url(#${id}fresh)`}>
          {/* v5: DEBT big and centred (reads at phone size), the amount small under it, a scratched underline */}
          <text x={ix + iw * 0.5} y={iy + ih * 0.52} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={ih * 0.46} fill="#E2CFA4" letterSpacing={ih * 0.04}>{text[0]}</text>
          <path d={`M ${ix + iw * 0.16} ${iy + ih * 0.62} L ${ix + iw * 0.84} ${iy + ih * 0.605}`} stroke="#BFAA80" strokeWidth={ih * 0.018} strokeLinecap="round" opacity={0.8} />
          <text x={ix + iw * 0.5} y={iy + ih * 0.84} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={ih * 0.15} fill="#D8C49C" letterSpacing={ih * 0.01}>{text[1]}</text>
        </g>
      </g>
      {/* the smoothed band behind the spatula: a soft sheen on fresh wax */}
      {wiped > 0.01 && wiped < 0.999 && <rect x={wipeX - iw * 0.06} y={iy + 4} width={iw * 0.06} height={ih - 8} fill="#5A4836" opacity={0.6} style={{filter: 'blur(6px)'}} />}
      {wiped > 0.01 && <rect x={ix + 6} y={iy + ih * 0.12} width={Math.max(0, wipeX - ix - 12)} height={ih * 0.05} fill="#6A5640" opacity={0.25} />}
      {/* ash: cracks + crumbs */}
      {ash > 0.05 && <g opacity={clamp(ash * 1.4)}>
        {[[0.2, 0.1, 0.45, 0.6], [0.45, 0.6, 0.38, 0.95], [0.45, 0.6, 0.8, 0.5], [0.8, 0.5, 0.92, 0.1], [0.62, 0.55, 0.7, 0.9]].map(([a, b, c, d], i) => (
          <path key={i} d={`M ${ix + iw * a} ${iy + ih * b} L ${ix + iw * c} ${iy + ih * d}`} stroke="#1A1612" strokeWidth={4} strokeLinecap="round" />
        ))}
      </g>}
      {dim > 0 && <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={w * 0.03} fill="#000" opacity={dim} />}
      {/* v5 `strike` 0–1: the debt CANCELLED (Colossians 2:14) — one hard stroke drawn through DEBT, left → right */}
      {strike > 0.001 && <path d={`M ${ix + iw * 0.1} ${iy + ih * 0.42} L ${ix + iw * (0.1 + 0.8 * clamp(strike))} ${iy + ih * (0.42 - 0.08 * clamp(strike))}`} stroke="#B3261E" strokeWidth={ih * 0.075} strokeLinecap="round" />}
    </g>
  );
};
const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
export const mix3 = (a: string, b: string, k: number) => {
  const A = hex(a), B = hex(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * clamp(k)).toString(16).padStart(2, '0')).join('');
};

/** the bronze stylus: pointed end + flat spatula end (length in px, drawn along +x from the spatula) */
const Stylus: React.FC<{x: number; y: number; ang: number; len: number}> = ({x, y, ang, len}) => (
  <g transform={`translate(${x} ${y}) rotate(${ang})`}>
    <path d={`M 0 ${-len * 0.05} L ${len * 0.12} ${-len * 0.018} L ${len} ${-len * 0.008} L ${len * 1.05} 0 L ${len} ${len * 0.008} L ${len * 0.12} ${len * 0.018} L 0 ${len * 0.05} Z`}
      fill="#B8884A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d={`M ${len * 0.14} ${-len * 0.006} L ${len * 0.98} ${-len * 0.003}`} stroke="#E8C080" strokeWidth={3} opacity={0.8} />
  </g>
);

/** table top seen from above (dark worn planks, warm lamp pool) */
const TableTop: React.FC<{cold?: number}> = ({cold = 0}) => (
  <g>
    <rect x={-200} y={-200} width={1480} height={2320} fill={mix3('#4A3424', '#2E3238', cold)} />
    {Array.from({length: 7}).map((_, i) => (
      <g key={i}>
        <rect x={-200 + i * 230} y={-200} width={226} height={2320} fill={mix3(i % 2 ? '#5A402C' : '#523A28', '#363A40', cold)} />
        {Array.from({length: 9}).map((_, k) => <path key={k} d={`M ${-180 + i * 230 + k * 24} -200 Q ${-170 + i * 230 + k * 24 + Math.sin(k + i) * 20} 960 ${-180 + i * 230 + k * 24} 2120`} stroke={mix3('#3E2C1E', '#2A2E34', cold)} strokeWidth={2} fill="none" opacity={0.45} />)}
        <rect x={-200 + i * 230 + 224} y={-200} width={6} height={2320} fill="#1E140C" opacity={0.7} />
      </g>
    ))}
    <ellipse cx={420} cy={700} rx={760} ry={820} fill={cold > 0.5 ? '#9AB0C8' : '#FFC878'} opacity={0.22 * (cold > 0.5 ? 0.6 : 1)} style={{filter: 'blur(90px)', mixBlendMode: 'screen'}} />
  </g>
);

/** a silver stack seen from above (a coin face with a profile, rim, and the stack's side showing a little) */
const CoinTop: React.FC<{x: number; y: number; r: number; n: number; o?: number; s?: number}> = ({x, y, r, n, o = 1, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <rect x={-r} y={0} width={r * 2} height={Math.min(n, 12) * r * 0.09} fill="#8E9296" stroke={INK} strokeWidth={3} />
    {Array.from({length: Math.min(n, 12)}).map((_, i) => <line key={i} x1={-r} x2={r} y1={i * r * 0.09} y2={i * r * 0.09} stroke="#6E7276" strokeWidth={1.5} />)}
    <ellipse cx={0} cy={0} rx={r} ry={r * 0.92} fill="#CDD0D3" stroke={INK} strokeWidth={4} />
    <ellipse cx={0} cy={0} rx={r * 0.78} ry={r * 0.72} fill="none" stroke="#9EA2A6" strokeWidth={2.5} />
    {/* a tiny laureate head in profile (Tiberius' denarius) */}
    <path d={`M ${-r * 0.2} ${r * 0.4} Q ${-r * 0.35} ${-r * 0.1} ${-r * 0.05} ${-r * 0.42} Q ${r * 0.3} ${-r * 0.45} ${r * 0.28} ${-r * 0.05} L ${r * 0.38} ${r * 0.05} L ${r * 0.24} ${r * 0.14} Q ${r * 0.2} ${r * 0.42} ${-r * 0.2} ${r * 0.4} Z`} fill="#AEB2B6" />
    <ellipse cx={-r * 0.2} cy={-r * 0.3} rx={r * 0.35} ry={r * 0.18} fill="#E6E8EA" opacity={0.6} />
  </g>
);

const Wrap2: React.FC<{t: number; seed: string; cold?: boolean; children: React.ReactNode}> = ({t, seed, cold, children}) => (
  <SceneWrapper t={t} seed={seed} light={cold ? {color: '#B8C8DA', angle: 120, strength: 0.4} : {color: '#FFD9A0', angle: 125, strength: 0.7}} grade={cold ? 'grief' : 'neutral'} particles="dust" vignette={0.25} grain={0.035}>
    {children}
    <FocusVignette strength={0.35} cy={0.42} />
  </SceneWrapper>
);
const Svg: React.FC<{children: React.ReactNode; cam?: {x: number; y: number; z: number; r?: number}}> = ({children, cam = {x: 540, y: 960, z: 1}}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <g transform={`translate(540 960) scale(${cam.z}) rotate(${cam.r ?? 0}) translate(${-cam.x} ${-cam.y})`}>{children}</g>
  </svg>
);

/* ======================= I4 (6.82 → 8.58): "so you wipe his tablet clean." ======================= */
export const I4: React.FC<ShotProps> = ({t}) => {
  const w = clamp((t - (T.wipe - 0.05)) / (T.clean + 0.32 - T.wipe));     // the spatula sweeps from "wipe" to just after "clean"
  const ws = smooth(w);
  const TX = 540, TY = 900, TW = 780, TH = 540;
  const ix = TX - TW / 2 + TW * 0.075, iw = TW * 0.85;
  const sx = ix + iw * ws, sy = TY + Math.sin(ws * Math.PI * 3) * 26;       // the stroke rides up and down a little (a real hand)
  const cam = {x: 540, y: lerp(930, 900, ramp(t, W(6.9), 1.6)), z: lerp(1.0, 1.06, ramp(t, W(6.9), 1.6)), r: -1.5};
  return (
    <AbsoluteFill>
      <Wrap2 t={t} seed="f4">
        <Svg cam={cam}>
          <TableTop />
          {/* the debtor's tablet lies on the table; your left hand holds its near edge steady */}
          <g transform={`translate(${TX} ${TY}) rotate(-3)`}><WaxTablet w={TW} h={TH} id="t4" wiped={ws} /></g>
          <PovHand arm={{entry: [120, 2000], wrist: [215, 1250], twist: 0}} side={-1} palm="down" s={1.5} skin={SKIN.skin} shade={SKIN.shade} sleeve={SKIN.sleeve} sleeveShade={SKIN.sleeveShade} />
          {/* your right hand pushes the stylus's flat end across the wax */}
          <Stylus x={sx} y={sy} ang={58} len={360} />
          <PovHand arm={{entry: [980, 2000], wrist: [sx + 150, sy + 300], twist: -8}} side={1} palm="down" s={1.5} curl={0.55} skin={SKIN.skin} shade={SKIN.shade} sleeve={SKIN.sleeve} sleeveShade={SKIN.sleeveShade} />
          {/* wax curls pushed ahead of the spatula */}
          {w > 0.05 && w < 0.98 && [0, 1, 2].map((i) => <ellipse key={i} cx={sx + 14 + i * 9} cy={sy - 40 + i * 38} rx={7} ry={4} fill="#3E3024" />)}
        </Svg>
      </Wrap2>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Label x={540} y={300} text="DEBT: WIPED" size={58} color="#FFE08A" t={t} at={T.clean} />
      </svg>
    </AbsoluteFill>
  );
};

/* ======================= ISilver (v6, "…in silver."): your silver on the counting cloth =======================
   Owner v6 review: the line said "silver" but the shot showed a dark table. A crisp top-down close-up of YOUR counting cloth:
   nine stacks of denarii (≈ 300 = a year's wages, Matthew 20:2) in the lamplight (no tablet here: the label already says
   what it is, and two text blocks fought), and your right hand sliding the nearest stack forward — "this is what he owes". Hard cut in and out. */
export const ISilver: React.FC<ShotProps> = ({t}) => {
  const a = T.silver1 - 0.16;
  const k = clamp((t - a) / 0.9);
  const push = smooth((t - (a + 0.12)) / 0.5);                                // the hand slides the front stack forward
  const cam = {x: 545, y: lerp(1010, 990, smooth(k)), z: lerp(1.1, 1.16, smooth(k)), r: 1.2};
  const grid = Array.from({length: 9}).map((_, i) => ({x: 330 + (i % 3) * 210 + ((i / 3) | 0) * 18, y: 700 + ((i / 3) | 0) * 175, n: 8 + ((i * 5) % 4)}));
  const sweep = lerp(-200, 1300, smooth((t - (a + 0.05)) / 0.7));            // the lamp's glint travels across the coin faces
  return (
    <AbsoluteFill>
      <Wrap2 t={t} seed="fsv">
        <Svg cam={cam}>
          <TableTop />
          {/* the leather counting cloth */}
          <path d="M 170 520 L 960 500 L 990 1290 L 150 1310 Z" fill="#5E3E26" stroke={INK} strokeWidth={5} />
          <path d="M 196 546 L 934 528 L 962 1264 L 176 1282 Z" fill="none" stroke="#7A5638" strokeWidth={3} strokeDasharray="10 9" opacity={0.7} />
          {grid.map((g, i) => <CoinTop key={i} x={g.x} y={g.y - (i === 7 ? 40 * push : 0)} r={70} n={g.n} />)}
          {/* the glint: a soft band of lamplight sliding over the coin faces */}
          <g style={{mixBlendMode: 'screen'}}>
            {grid.map((g, i) => {
              const d = Math.abs(g.x - sweep) / 260;
              const o = Math.max(0, 1 - d) * 0.75;
              return o > 0.01 ? <ellipse key={i} cx={g.x - 18} cy={g.y - (i === 7 ? 40 * push : 0) - 22} rx={34} ry={12} fill="#FFFFFF" opacity={o} style={{filter: 'blur(4px)'}} /> : null;
            })}
          </g>
          {/* a few loose coins */}
          {[[230, 1210], [880, 1180], [905, 1235]].map(([x, y], i) => <CoinTop key={'l' + i} x={x} y={y} r={56} n={1} />)}
          {/* your right hand reaches in from the side (a short visible forearm, never a long tube from the bottom), fingertips
              behind the front stack, sliding it forward */}
          <PovHand arm={{entry: [1230, 1640], wrist: [760, 1250 - 40 * push], twist: -30}} side={1} palm="down" s={1.45} curl={0.35} skin={SKIN.skin} shade={SKIN.shade} sleeve={SKIN.sleeve} sleeveShade={SKIN.sleeveShade} />
        </Svg>
      </Wrap2>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Label x={540} y={300} text="OWES YOU:" size={46} t={t} at={T.wages1 - 0.3} />
        <Label x={540} y={372} text="1 YEAR'S WAGES" size={64} color="#FFE08A" t={t} at={T.wages1} />
      </svg>
    </AbsoluteFill>
  );
};

/* ======================= I6 (9.92 → 14.78): "but the silver didn't vanish. The debt moved off his tablet… onto you." ======================= */
export const I6: React.FC<ShotProps> = ({t}) => {
  const lift = ramp(t, T.silver2 - 0.1, 0.5);                // the old writing lifts off his (clean) tablet: it still exists
  const move = smooth((t - T.moved) / (T.onto + 0.15 - T.moved));   // …drifts across …
  const carve = ramp(t, T.onto - 0.05, 0.45);                // … and carves itself into YOUR tablet
  const loss = ramp(t, T.onto, 0.9);                         // your silver goes
  const A = {x: 290, y: 690}, B = {x: 790, y: 690};          // his tablet (left) · yours (right) — both lying on your table
  const gx = lerp(A.x, B.x, move), gy = lerp(A.y, B.y, move) - 150 * Math.sin(move * Math.PI) - 60 * lift * (1 - move);
  // two framings: both tablets side by side, then on "onto" a hard reframe close on YOUR tablet as the debt carves into it
  // three framings: CLOSE on HIS wiped tablet (the writing lifts off: it didn't vanish) → WIDE on both tablets as it moves
  // ("off his tablet") → CLOSE on YOURS as it carves in ("onto you")
  const first = t < T.moved - 0.05, close = t >= T.onto - 0.05;
  const cam = close
    ? {x: 700, y: 840, z: 1.3 + 0.04 * smooth((t - T.onto) / 1.2), r: 1.2}
    : first
      ? {x: 380, y: 800, z: 1.32 + 0.05 * smooth((t - T.but1) / 2.8), r: -1}
      : {x: 540, y: lerp(870, 850, smooth((t - T.moved) / 1.0)), z: 1.0, r: 0.6};
  // your silver, in front of YOUR tablet: it goes, stack by stack, as the debt lands on you
  const stacks = [[660, 935], [755, 960], [850, 935], [710, 1015], [805, 1020]];
  const lab = (x: number, text: string, at: number, color = '#FFFFFF') => {
    const k = easeOut((t - at) / 0.2);
    return k <= 0 ? null : <text x={x} y={520} textAnchor="middle" fontFamily="Montserrat" fontWeight={900} fontSize={50} fill={color} stroke={INK} strokeWidth={12} paintOrder="stroke" opacity={k} transform={`translate(${x} 520) scale(${0.9 + 0.1 * k}) translate(${-x} -520)`}>{text}</text>;
  };
  return (
    <AbsoluteFill>
      <Wrap2 t={t} seed="f6">
        <Svg cam={cam}>
          <TableTop />
          {stacks.map(([x, y], i) => {
            const k = clamp(loss * stacks.length - (stacks.length - 1 - i));
            return <CoinTop key={i} x={x} y={y} r={44} n={8 + (i % 3) * 2} o={1 - k} s={1 - 0.3 * k} />;
          })}
          {/* his tablet (wiped smooth) */}
          <g transform={`translate(${A.x} ${A.y}) rotate(-5)`}><WaxTablet w={400} h={280} id="t6a" wiped={1} /></g>
          {/* your tablet (blank until the debt carves itself into it) */}
          <g transform={`translate(${B.x} ${B.y}) rotate(4)`}><WaxTablet w={400} h={280} id="t6b" fresh={carve} /></g>
          {/* the lifted writing: a warm ghost of the same letters travelling from his tablet to yours */}
          {lift > 0.01 && carve < 0.99 && (
            <g transform={`translate(${gx} ${gy}) rotate(${lerp(-5, 4, move)})`} opacity={lift * Math.pow(1 - carve, 2)}>
              {/* v5: same size and baseline as the tablet's own DEBT (ih = 220 → y 4.4, size 101), so it lands exactly ON the carving */}
              <text x={0} y={4.4} textAnchor="middle" fontFamily={SERIF} fontWeight={800} fontSize={101} fill="#FFE2A0" letterSpacing={8.8} style={{filter: 'drop-shadow(0 0 14px #FFB040)'}}>DEBT</text>
            </g>
          )}
        </Svg>
      </Wrap2>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {!close && !first && lab(290, 'HIS', T.moved - 0.05)}
        {!close && !first && lab(790, 'YOURS', T.moved - 0.05, '#FFE08A')}
        <Label x={540} y={300} text="IT DIDN'T VANISH" size={54} color="#FFFFFF" t={t} at={T.vanish} until={T.moved - 0.1} />
        <Label x={540} y={300} text="THE DEBT → YOU" size={62} color="#FFE08A" t={t} at={T.onto} />
      </svg>
    </AbsoluteFill>
  );
};

/* ======================= I13 (26.36 → 28.08): "But our debt isn't silver." — cold light; the silver turns to ash ======================= */
export const I13: React.FC<ShotProps> = ({t}) => {
  const ash = ramp(t, T.silver4 - 0.15, 0.6);
  const cam = {x: 540, y: 960, z: 1.0 + 0.08 * ramp(t, T.but2, 1.7), r: -2};
  return (
    <AbsoluteFill>
      <Wrap2 t={t} seed="f13" cold>
        <Svg cam={cam}>
          <TableTop cold={1} />
          <g transform="translate(540 900) rotate(-3)"><WaxTablet w={760} h={520} id="t13" ash={ash} dim={0.15} text={['DEBT', 'OURS']} /></g>
          {/* one silver stack beside it greys and falls to dust */}
          {[[230, 1330], [330, 1370]].map(([x, y], i) => <CoinTop key={i} x={x} y={y + 40 * ash} r={52} n={9} o={1 - ash} s={1 - 0.2 * ash} />)}
          {ash > 0.05 && Array.from({length: 26}).map((_, i) => {
            const k = clamp(ash * 1.3 - (i % 5) * 0.06), a = i * 2.4;
            return <circle key={i} cx={280 + Math.cos(a) * 60 * k + (i % 7) * 8} cy={1340 + k * 120 + Math.sin(a) * 20} r={3 + (i % 3)} fill="#8A8682" opacity={k * (1 - k * 0.5)} />;
          })}
        </Svg>
      </Wrap2>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Label x={540} y={300} text="NOT SILVER" size={60} color="#FFFFFF" t={t} at={T.silver4} />
      </svg>
    </AbsoluteFill>
  );
};

/** the tablet you hold out in the POV hook (S1), drawn in perspective (tilted back) — used by ForgiveScenes */
export const PovTablet: React.FC<{t: number; x: number; y: number; s?: number; wiped?: number; id?: string}> = ({t, x, y, s = 1, wiped = 0, id = 't1'}) => {
  const bob = Math.sin(t * 2.1) * 4;
  return (
    <g>
      <PovHand arm={{entry: [x + 360 * s, 2010], wrist: [x + 150 * s, y + 160 * s + bob], twist: 4}} side={1} palm="up" s={1.45 * s} curl={0.55} skin={SKIN.skin} shade={SKIN.shade} sleeve={SKIN.sleeve} sleeveShade={SKIN.sleeveShade} />
      <g transform={`translate(${x} ${y + bob}) rotate(-7) scale(1 0.82)`}><WaxTablet w={520 * s} h={360 * s} id={id} wiped={wiped} /></g>
      {/* thumb over the near edge */}
      <path d={`M ${x + 120 * s} ${y + 150 * s + bob} Q ${x + 150 * s} ${y + 112 * s + bob} ${x + 190 * s} ${y + 128 * s + bob} Q ${x + 196 * s} ${y + 160 * s + bob} ${x + 160 * s} ${y + 172 * s + bob} Z`} fill={SKIN.skin} stroke={INK} strokeWidth={6} />
    </g>
  );
};
export {Stamp, punchAt, easeOut, Stylus};

/* ======================= TombInside (S17, from "power"): "…to break its power over us." =======================
   v5 (owner: "is the scene at 0:44 fitting?"): after the stone rolls back, a HARD CUT inside the rock-cut tomb — the burial
   bench (an arched niche, arcosolium) is EMPTY: the linen cloths lie flat where the body was and the face cloth is folded by
   itself at the head end (John 20:5–7). Light pours in from the open doorway (behind us, left). It shows "death could not
   hold Him" without showing the Resurrection itself. No figure, no halo, no glow disc. */
export const TombInside: React.FC<{t: number; at: number}> = ({t, at}) => {
  const k = clamp((t - at) / 1.6);
  const cam = {x: lerp(555, 580, smooth(k)), y: lerp(1030, 1040, smooth(k)), z: lerp(1.18, 1.27, smooth(k)), r: 0.6};
  const chisel = Array.from({length: 70}).map((_, i) => {
    const x = (i * 157) % 1180 - 50, y = 180 + ((i * 97) % 820);
    return <path key={i} d={`M ${x} ${y} l ${18 + (i % 4) * 6} ${-10 - (i % 3) * 4}`} stroke="#3A2E22" strokeWidth={4} strokeLinecap="round" opacity={0.35} />;
  });
  const motes = Array.from({length: 22}).map((_, i) => {
    const ph = (i * 0.137) % 1, u = (ph + t * 0.05 * (0.6 + (i % 5) * 0.15)) % 1;
    const x = lerp(-40, 760, u) + (i % 7) * 30, y = lerp(260, 1000, u) + Math.sin(t * 1.3 + i) * 14 + (i % 4) * 40;
    return <circle key={i} cx={x} cy={y} r={2.5 + (i % 3)} fill="#FFF1D0" opacity={0.55} />;
  });
  return (
    <AbsoluteFill>
      <SceneWrapper t={t} seed="f17b" light={{color: '#FFD9A0', angle: 135, strength: 0.7}} grade="revelation" particles={null} vignette={0.3} grain={0.035}>
        <Svg cam={cam}>
          {/* the chamber: rough-hewn limestone with chisel marks, darker toward the ceiling */}
          <defs>
            <linearGradient id="tiWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E241A" /><stop offset="0.5" stopColor="#5E4C38" /><stop offset="1" stopColor="#6A5640" /></linearGradient>
            <linearGradient id="tiNiche" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2018" /><stop offset="1" stopColor="#4A3A2A" /></linearGradient>
            <linearGradient id="tiCloth" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#F6EEDC" /><stop offset="1" stopColor="#CFC4AC" /></linearGradient>
            <linearGradient id="tiBeam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFE9B8" stopOpacity={0.55} /><stop offset="1" stopColor="#FFE9B8" stopOpacity={0} /></linearGradient>
          </defs>
          <rect x={-200} y={-100} width={1480} height={2200} fill="url(#tiWall)" />
          {chisel}
          {/* the arched niche cut into the back wall over the bench (arcosolium) */}
          <path d="M 150 965 L 150 700 Q 560 440 970 700 L 970 965 Z" fill="url(#tiNiche)" stroke={INK} strokeWidth={6} />
          <path d="M 178 955 L 178 712 Q 560 478 942 712" fill="none" stroke="#7A6448" strokeWidth={5} opacity={0.5} />
          {/* the bench: a block left in the rock — top surface then front face */}
          <path d="M 150 962 L 970 962 L 1050 1120 L 70 1120 Z" fill="#8A7458" stroke={INK} strokeWidth={6} />
          <path d="M 70 1120 L 1050 1120 L 1050 1380 L 70 1380 Z" fill="#5A4834" stroke={INK} strokeWidth={6} />
          {Array.from({length: 9}).map((_, i) => <path key={i} d={`M ${120 + i * 100} ${1170 + (i % 3) * 60} l 26 -14`} stroke="#3A2E22" strokeWidth={4} opacity={0.4} />)}
          {/* the floor of the chamber */}
          <path d="M -200 1380 L 1280 1380 L 1280 2200 L -200 2200 Z" fill="#4A3C2C" />
          {/* the linen cloths, lying FLAT where the body was — collapsed (nothing inside them), creased, one end draped over the
              bench edge; never a puffy wrapped shape (that read as a body still lying there) */}
          <path d="M 300 990 L 860 986 L 905 1104 L 270 1110 Z" fill="#1E160E" opacity={0.25} style={{filter: 'blur(10px)'}} />
          <path d="M 296 984 Q 450 974 600 980 Q 760 972 866 984 L 892 1060 Q 900 1096 884 1112 L 812 1114 Q 804 1180 788 1214 Q 740 1226 690 1212 Q 650 1222 610 1210 Q 596 1160 590 1116 L 300 1112 Q 276 1080 284 1040 Z"
            fill="#ECE3CC" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          {/* creases: long shallow folds along the sheet, a few short pleats where it slumps */}
          {['M 320 1010 Q 480 1000 620 1012 Q 760 1004 860 1016', 'M 310 1052 Q 470 1044 600 1058 Q 740 1050 878 1062', 'M 330 1090 Q 470 1084 580 1094',
            'M 640 1120 Q 650 1160 640 1200', 'M 700 1120 Q 716 1166 704 1208', 'M 760 1118 Q 770 1160 762 1206'].map((d, i) => (
            <path key={i} d={d} stroke="#C2B596" strokeWidth={4} fill="none" strokeLinecap="round" />
          ))}
          <path d="M 590 1114 L 812 1114" stroke="#B4A688" strokeWidth={5} opacity={0.8} />
          {/* the face cloth, folded up by itself at the head end (John 20:7) */}
          <g transform="translate(258 1040) scale(1.25)">
            <path d="M -48 10 L 40 4 L 50 26 L -40 32 Z" fill="#EFE6D2" stroke={INK} strokeWidth={4} />
            <path d="M -44 0 L 36 -6 L 44 12 L -38 18 Z" fill="#F7F0E0" stroke={INK} strokeWidth={4} />
            <path d="M -30 4 L 30 0" stroke="#C8BCA4" strokeWidth={3} />
          </g>
          {/* daylight from the open doorway (behind us, left): a soft shaft across the bench, the cloths catch it */}
          <g style={{mixBlendMode: 'screen'}}>
            <path d="M -200 120 L 260 40 L 1020 1060 L 300 1260 Z" fill="url(#tiBeam)" style={{filter: 'blur(26px)'}} />
            <ellipse cx={575} cy={1045} rx={330} ry={70} fill="#FFE2A8" opacity={0.28} style={{filter: 'blur(20px)'}} />
            <ellipse cx={200} cy={1700} rx={520} ry={200} fill="#FFE2A8" opacity={0.18} style={{filter: 'blur(40px)'}} />
            {motes}
          </g>
        </Svg>
        <FocusVignette strength={0.35} cy={0.5} />
      </SceneWrapper>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <Label x={540} y={300} text="DEATH: BROKEN" size={60} color="#FFE08A" t={t} at={at + 0.05} />
      </svg>
    </AbsoluteFill>
  );
};
