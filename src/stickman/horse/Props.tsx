/* Sets + props for "The Horse That Could Count".
   PLACE: the courtyard of von Osten's tenement, Griebenowstraße 10, Berlin (the shows and the 1904 commission tests were
   held in the yard; crowds watched, people leaned out of the windows). A Wilhelmine Hinterhof: 4–5 storey plastered
   walls, tall double windows with white frames, a carriage arch to the street, a cast-iron drainpipe, cobbles (Berlin
   "Katzenkopf" stones). Light: one sun from the upper right; the lower yard sits in the walls' shade (courtyards do).
   Everything here is code-drawn vector art (crisp at phone size). */
import React from 'react';
import {INK, shade} from '../Stick';
import {Hans} from './Hans';

type Pt = [number, number];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
export const CHALK = 'Caveat, "Patrick Hand", cursive';
export const SKY = '#A9CBE0';

/** the back wall of the yard + cobbles. floor = y of the near feet line; wallBase = y where wall meets the cobbles. */
export const Courtyard: React.FC<{t: number; wallBase: number; x0?: number; x1?: number; top?: number; heads?: boolean; arch?: number | null; pipe?: number | null; grey?: number; night?: number; sunlit?: boolean}> = ({t, wallBase, x0 = -500, x1 = 1600, top = -900, heads = true, arch = 150, pipe = 820, grey = 0, sunlit = true}) => {
  const plaster = '#D9C59E', plasterDk = '#BFA982', plinth = '#8E8172';
  const colW = 230, rowH = 250;
  const cols: number[] = [];
  for (let x = x0 + 60; x < x1; x += colW) cols.push(x);
  const rows: number[] = [];
  for (let y = wallBase - 330; y > top - rowH; y -= rowH) rows.push(y);
  return (
    <g style={{filter: grey > 0 ? `saturate(${1 - grey})` : undefined}}>
      {/* sky strip above the roof cornice */}
      <rect x={x0} y={top - 1200} width={x1 - x0} height={1200} fill={SKY} />
      {[0, 1, 2].map((i) => <ellipse key={i} cx={x0 + 300 + i * 520 + ((t * 8) % 200)} cy={top - 140 - i * 60} rx={170} ry={40} fill="#FFFFFF" opacity={0.75} />)}
      {/* wall */}
      <rect x={x0} y={top} width={x1 - x0} height={wallBase - top} fill={plaster} />
      {/* storey cornices */}
      {rows.map((y, i) => <rect key={i} x={x0} y={y + 205} width={x1 - x0} height={14} fill={plasterDk} />)}
      <rect x={x0} y={top} width={x1 - x0} height={34} fill="#A8927A" stroke={INK} strokeWidth={4} />
      {/* windows */}
      {rows.map((y, ri) => cols.map((x, ci) => {
        if (arch !== null && ri === 0 && Math.abs(x - arch) < colW * 0.6) return null;
        if (pipe !== null && Math.abs(x + 55 - pipe) < 40) return null;
        const id = ri * 37 + ci * 11;
        const open = hash(id) > 0.82, flowers = hash(id + 3) > 0.7, head = heads && hash(id + 5) > 0.8 && ri < 3;
        return (
          <g key={`${ri}-${ci}`} transform={`translate(${x} ${y})`}>
            <rect x={-12} y={-18} width={134} height={14} fill={plasterDk} stroke={INK} strokeWidth={3} />
            <rect x={0} y={0} width={110} height={168} fill="#F2EBDC" stroke={INK} strokeWidth={4} />
            <rect x={8} y={8} width={94} height={152} fill={open ? '#2A2630' : '#5E7C92'} />
            {!open && <path d="M 8 60 L 102 22 L 102 40 L 8 88 Z" fill="#9CB8CA" opacity={0.6} />}
            {head && (
              <g transform={`translate(55 ${118 + Math.sin(t * 1.3 + id) * 2})`}>
                <circle r={26} fill={hash(id + 9) > 0.5 ? '#EFC9AA' : '#D9AE8A'} stroke={INK} strokeWidth={3} />
                <circle cx={-8} cy={-2} r={4} fill={INK} /><circle cx={8} cy={-2} r={4} fill={INK} />
                <path d="M -26 -6 Q 0 -40 26 -6 Z" fill={hash(id + 7) > 0.5 ? '#3A2A1E' : '#8A6A3E'} />
              </g>
            )}
            <path d="M 55 8 V 160 M 8 62 H 102" stroke="#F2EBDC" strokeWidth={7} />
            <rect x={-10} y={164} width={130} height={12} fill={plasterDk} stroke={INK} strokeWidth={3} />
            {flowers && (
              <g transform="translate(55 164)">
                <rect x={-50} y={-22} width={100} height={22} fill="#8A5A3A" stroke={INK} strokeWidth={3} />
                {[-36, -18, 0, 18, 36].map((fx) => <g key={fx}><circle cx={fx} cy={-30} r={9} fill="#3E6B32" /><circle cx={fx} cy={-34} r={6} fill="#D6453A" /></g>)}
              </g>
            )}
          </g>
        );
      }))}
      {/* carriage arch to the street (light beyond) */}
      {arch !== null && (
        <g transform={`translate(${arch} ${wallBase})`}>
          <path d="M -110 0 L -110 -230 Q -110 -330 0 -330 Q 110 -330 110 -230 L 110 0 Z" fill="#3A3238" stroke={INK} strokeWidth={6} />
          <path d="M -60 0 L -60 -180 Q -60 -240 0 -240 Q 60 -240 60 -180 L 60 0 Z" fill="#E9DCC0" opacity={0.85} />
          <rect x={-60} y={-60} width={120} height={60} fill="#B8A88A" opacity={0.9} />
          <path d="M -110 -230 Q -110 -330 0 -330 Q 110 -330 110 -230" fill="none" stroke="#A8927A" strokeWidth={18} />
        </g>
      )}
      {/* cast-iron drainpipe */}
      {pipe !== null && (
        <g>
          <rect x={pipe - 11} y={top} width={22} height={wallBase - top} fill="#5A5E66" stroke={INK} strokeWidth={4} />
          {Array.from({length: Math.ceil((wallBase - top) / 260)}, (_, i) => <rect key={i} x={pipe - 16} y={top + 120 + i * 260} width={32} height={14} fill="#4A4E56" stroke={INK} strokeWidth={3} />)}
          <path d={`M ${pipe - 11} ${wallBase - 30} q 0 30 -40 30`} fill="none" stroke={INK} strokeWidth={26} strokeLinecap="round" />
          <path d={`M ${pipe - 11} ${wallBase - 30} q 0 30 -40 30`} fill="none" stroke="#5A5E66" strokeWidth={16} strokeLinecap="round" />
        </g>
      )}
      {/* plinth */}
      <rect x={x0} y={wallBase - 70} width={x1 - x0} height={70} fill={plinth} stroke={INK} strokeWidth={4} />
      {Array.from({length: Math.ceil((x1 - x0) / 120)}, (_, i) => <path key={i} d={`M ${x0 + i * 120} ${wallBase - 70} V ${wallBase}`} stroke="#7A6E60" strokeWidth={3} />)}
      {/* the sun: a warm wedge on the upper storeys; the yard floor in the walls' shade */}
      {sunlit && <path d={`M ${x0} ${top} L ${x1} ${top} L ${x1} ${wallBase - 420} L ${x0} ${wallBase - 980} Z`} fill="#FFE7B0" opacity={0.28} />}
      <rect x={x0} y={top} width={x1 - x0} height={wallBase - top} fill="#2A2234" opacity={0.08} />
    </g>
  );
};

/** cobbles from the wall base down to `bottom` — rows of rounded stones that grow toward the camera */
export const Cobbles: React.FC<{wallBase: number; bottom?: number; x0?: number; x1?: number; grey?: number}> = ({wallBase, bottom = 2100, x0 = -500, x1 = 1600, grey = 0}) => {
  const rowsY: number[] = [];
  let y = wallBase, h = 16;
  while (y < bottom) { rowsY.push(y); y += h; h *= 1.09; }
  return (
    <g style={{filter: grey > 0 ? `saturate(${1 - grey})` : undefined}}>
      <rect x={x0} y={wallBase} width={x1 - x0} height={bottom - wallBase} fill="#9C917F" />
      {rowsY.map((ry, i) => {
        const rh = (rowsY[i + 1] ?? ry + h) - ry;
        const sw = rh * 1.5;
        const n = Math.ceil((x1 - x0) / sw) + 1;
        return (
          <g key={i}>
            {Array.from({length: n}, (_, j) => {
              const cx = x0 + j * sw + (i % 2) * sw * 0.5 + (hash(i * 31 + j) - 0.5) * sw * 0.15;
              const tone = 0.85 + hash(i * 13 + j * 7) * 0.25;
              return <rect key={j} x={cx - sw * 0.44} y={ry + rh * 0.1} width={sw * 0.88} height={rh * 0.8} rx={rh * 0.35} fill={shade('#8E8371', (tone - 1) * 0.6)} stroke="#5E5446" strokeWidth={Math.max(1, rh * 0.06)} />;
            })}
          </g>
        );
      })}
      {/* the shade gradient: darker near the wall */}
      <defs>
        <linearGradient id="cobshade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2A2234" stopOpacity={0.35} />
          <stop offset="0.35" stopColor="#2A2234" stopOpacity={0.05} />
          <stop offset="1" stopColor="#2A2234" stopOpacity={0} />
        </linearGradient>
      </defs>
      <rect x={x0} y={wallBase} width={x1 - x0} height={bottom - wallBase} fill="url(#cobshade)" />
    </g>
  );
};

/** small background spectators at the wall (simple Doodle heads + shoulders behind a rope) */
export const RopeCrowd: React.FC<{t: number; y: number; x0: number; x1: number; s?: number; seed?: number; react?: number}> = ({t, y, x0, x1, s = 1, seed = 1, react = 0}) => {
  const n = Math.floor((x1 - x0) / (70 * s));
  const hats = ['#2A2620', '#4A3E34', '#1E1C22', null, '#5A5650'];
  return (
    <g>
      {Array.from({length: n}, (_, i) => {
        const x = x0 + (i + 0.5) * ((x1 - x0) / n);
        const k = hash(i * 7 + seed);
        const bob = Math.sin(t * 2 + i) * 2 * s - react * 10 * s * (0.5 + k);
        const skin = ['#EFC9AA', '#E2B590', '#F4D2B8', '#D9AE8A'][i % 4];
        const coat = ['#3A3A44', '#5A4A3C', '#4F6E8A', '#6A4A5A', '#2E3440', '#5A5A3A'][(i + seed) % 6];
        const hat = hats[(i + seed * 3) % 5];
        return (
          <g key={i} transform={`translate(${x} ${y + bob}) scale(${s * (0.92 + k * 0.16)})`}>
            <path d="M -34 0 Q -34 -46 0 -48 Q 34 -46 34 0 Z" fill={coat} stroke={INK} strokeWidth={4} />
            <circle cx={0} cy={-72} r={26} fill={skin} stroke={INK} strokeWidth={4} />
            <circle cx={-8} cy={-74} r={3.6 + react * 1.4} fill={INK} /><circle cx={8} cy={-74} r={3.6 + react * 1.4} fill={INK} />
            {react > 0.3 && <ellipse cx={0} cy={-60} rx={4} ry={5} fill={INK} />}
            {hat ? <path d="M -30 -84 L 30 -84 L 22 -96 Q 22 -116 0 -116 Q -22 -116 -22 -96 Z" fill={hat} stroke={INK} strokeWidth={4} strokeLinejoin="round" /> : <path d="M -26 -78 Q 0 -112 26 -78 Q 10 -88 -26 -78 Z" fill="#6A4A2A" />}
          </g>
        );
      })}
      <path d={`M ${x0} ${y - 30 * s} Q ${(x0 + x1) / 2} ${y - 10 * s} ${x1} ${y - 30 * s}`} stroke="#8A6A3E" strokeWidth={8 * s} fill="none" />
    </g>
  );
};

/** a school slate on an easel; chalk lines (`lines`) and an optional answer that writes itself on at `answerT` */
export const Easel: React.FC<{x: number; y: number; s?: number; t: number; lines: string[]; answer?: string; answerT?: number; tick?: number; cross?: number; legs?: boolean; fs?: number}> = ({x, y, s = 1, t, lines, answer, answerT = 0, tick, cross, legs = true, fs = 72}) => {
  const W = 420, H = 300;
  const ak = answer ? clamp((t - answerT) / 0.25, 0, 1) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {legs && (
        <g stroke={INK} strokeWidth={6} strokeLinecap="round">
          <path d={`M ${-W * 0.38} ${H + 20} L ${-W * 0.48} ${H + 330}`} />
          <path d={`M ${W * 0.38} ${H + 20} L ${W * 0.48} ${H + 330}`} />
          <path d={`M 0 ${-10} L 0 ${H + 300}`} stroke="#6A4A2E" strokeWidth={14} />
          <path d={`M ${-W * 0.38} ${H + 20} L ${-W * 0.48} ${H + 330} M ${W * 0.38} ${H + 20} L ${W * 0.48} ${H + 330}`} stroke="#8A6040" strokeWidth={12} />
        </g>
      )}
      <rect x={-W / 2 - 18} y={-18} width={W + 36} height={H + 36} rx={10} fill="#8A6040" stroke={INK} strokeWidth={6} />
      <rect x={-W / 2} y={0} width={W} height={H} fill="#2E3A34" stroke={INK} strokeWidth={4} />
      <rect x={-W / 2} y={0} width={W} height={H} fill="#FFFFFF" opacity={0.04} />
      {legs && <rect x={-W / 2 - 24} y={H + 16} width={W + 48} height={18} rx={4} fill="#7A5236" stroke={INK} strokeWidth={4} />}
      {lines.map((l, i) => <text key={i} x={0} y={fs * 1.05 + i * fs * 1.08} textAnchor="middle" fontFamily={CHALK} fontWeight={700} fontSize={fs} fill="#F2F0E6" opacity={0.95}>{l}</text>)}
      {answer && ak > 0 && (
        <g>
          <defs><clipPath id={`ans-${x}-${y}`}><rect x={-W / 2} y={0} width={W * ak} height={H} /></clipPath></defs>
          <text clipPath={`url(#ans-${x}-${y})`} x={0} y={fs * 1.05 + lines.length * fs * 1.08} textAnchor="middle" fontFamily={CHALK} fontWeight={700} fontSize={fs * 1.05} fill="#FFE27A">{answer}</text>
        </g>
      )}
      {tick !== undefined && t >= tick && (
        <g transform={`translate(${W / 2 - 60} ${H - 70}) scale(${Math.min(1, (t - tick) / 0.12) * 1.1})`}>
          <circle r={46} fill="#3DA35D" stroke={INK} strokeWidth={6} />
          <path d="M -20 0 L -5 16 L 22 -16" stroke="#FFFFFF" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {cross !== undefined && t >= cross && (
        <g transform={`translate(${W / 2 - 60} ${H - 70}) scale(${Math.min(1, (t - cross) / 0.12) * 1.1})`}>
          <circle r={46} fill="#D93A2B" stroke={INK} strokeWidth={6} />
          <path d="M -17 -17 L 17 17 M 17 -17 L -17 17" stroke="#FFFFFF" strokeWidth={11} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

/** a month calendar chalked on the slate: "8 = TUE", find FRIDAY → 11 */
export const CalendarSlate: React.FC<{x: number; y: number; s?: number; t: number; t8: number; tFri: number; t11: number; tick?: number}> = ({x, y, s = 1, t, t8, tFri, t11, tick}) => {
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const cw = 74, ch = 62, x0 = -(cw * 7) / 2;
  // week of the 8th (Tuesday): Mon 7 … Sun 13
  const nums = [7, 8, 9, 10, 11, 12, 13];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={x0 - 30} y={-40} width={cw * 7 + 60} height={300} rx={10} fill="#8A6040" stroke={INK} strokeWidth={6} />
      <rect x={x0 - 14} y={-24} width={cw * 7 + 28} height={268} fill="#2E3A34" stroke={INK} strokeWidth={4} />
      {days.map((d, i) => (
        <text key={d} x={x0 + i * cw + cw / 2} y={30} textAnchor="middle" fontFamily={CHALK} fontWeight={700} fontSize={34} fill={(i === 1 && t >= t8) || (i === 4 && t >= tFri) ? '#FFE27A' : '#E8E6DC'}>{d}</text>
      ))}
      <path d={`M ${x0} 46 H ${x0 + cw * 7}`} stroke="#E8E6DC" strokeWidth={3} opacity={0.6} />
      {nums.map((n, i) => {
        const show = (i === 1 && t >= t8) || (i === 4 && t >= t11);
        const q = i === 4 && t >= tFri && t < t11;
        return (
          <g key={n}>
            <rect x={x0 + i * cw + 6} y={60} width={cw - 12} height={ch + 40} rx={6} fill="none" stroke="#E8E6DC" strokeWidth={2.5} opacity={0.45} />
            {show && <text x={x0 + i * cw + cw / 2} y={136} textAnchor="middle" fontFamily={CHALK} fontWeight={700} fontSize={i === 4 ? 66 : 54} fill={i === 4 ? '#FFE27A' : '#F2F0E6'}>{n}</text>}
            {q && <text x={x0 + i * cw + cw / 2} y={136} textAnchor="middle" fontFamily={CHALK} fontWeight={700} fontSize={60} fill="#FFE27A">?</text>}
            {i === 1 && t >= t8 && <ellipse cx={x0 + i * cw + cw / 2} cy={116} rx={34} ry={36} fill="none" stroke="#FFE27A" strokeWidth={4} />}
          </g>
        );
      })}
      {tick !== undefined && t >= tick && (
        <g transform={`translate(${x0 + 4 * cw + cw / 2} 210) scale(${Math.min(1, (t - tick) / 0.12)})`}>
          <circle r={34} fill="#3DA35D" stroke={INK} strokeWidth={5} />
          <path d="M -15 0 L -4 12 L 16 -12" stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

/** a gentleman's pocket watch on its chain (held up by a hand drawn by the scene) */
export const PocketWatch: React.FC<{x: number; y: number; s?: number; h?: number; m?: number; swing?: number}> = ({x, y, s = 1, h = 3, m = 0, swing = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`}>
    <path d="M 0 -170 Q 6 -120 0 -86" stroke="#C9A23A" strokeWidth={6} fill="none" strokeDasharray="8 5" />
    <circle cx={0} cy={-82} r={12} fill="none" stroke="#C9A23A" strokeWidth={6} />
    <rect x={-10} y={-74} width={20} height={14} rx={3} fill="#C9A23A" stroke={INK} strokeWidth={3} />
    <circle r={64} fill="#D9B24A" stroke={INK} strokeWidth={6} />
    <circle r={52} fill="#FBF6E8" stroke={INK} strokeWidth={3} />
    {Array.from({length: 12}, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return <path key={i} d={`M ${Math.sin(a) * 42} ${-Math.cos(a) * 42} L ${Math.sin(a) * 48} ${-Math.cos(a) * 48}`} stroke={INK} strokeWidth={i % 3 ? 2.5 : 5} />;
    })}
    <path d="M 0 0 L 0 -26" stroke={INK} strokeWidth={6} strokeLinecap="round" transform={`rotate(${(h % 12) * 30 + m * 0.5})`} />
    <path d="M 0 0 L 0 -40" stroke={INK} strokeWidth={4} strokeLinecap="round" transform={`rotate(${m * 6})`} />
    <circle r={5} fill={INK} />
    <path d="M -36 -28 Q -20 -44 4 -46" stroke="#FFFFFF" strokeWidth={5} fill="none" opacity={0.6} strokeLinecap="round" />
  </g>
);

/** a broadsheet front page (1904 New York Times style masthead in blackletter-ish serif) */
export const Newspaper: React.FC<{x: number; y: number; s?: number; r?: number}> = ({x, y, s = 1, r = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <rect x={-300 + 10} y={-390 + 14} width={600} height={780} fill="#120A14" opacity={0.25} />
    <rect x={-300} y={-390} width={600} height={780} fill="#F3EEDD" stroke={INK} strokeWidth={6} />
    <text x={0} y={-322} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={700} fontSize={56} fill="#1A1414">The New-York Times.</text>
    <path d="M -270 -300 H 270 M -270 -290 H 270" stroke="#1A1414" strokeWidth={3} />
    <text x={-270} y={-272} fontFamily="'EB Garamond', serif" fontSize={18} fill="#3A3434">SUNDAY, SEPTEMBER 4, 1904.</text>
    <text x={270} y={-272} textAnchor="end" fontFamily="'EB Garamond', serif" fontSize={18} fill="#3A3434">NEW YORK</text>
    <text x={0} y={-206} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={700} fontSize={50} fill="#1A1414">BERLIN'S WONDERFUL</text>
    <text x={0} y={-150} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={700} fontSize={50} fill="#1A1414">HORSE</text>
    <text x={0} y={-108} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={22} fill="#3A3434">He Can Do Almost Everything but Talk</text>
    {/* the front-page photograph: the SAME Hans as in the video, in black and white, beside his chalkboard */}
    <defs><clipPath id="np-photo"><rect x={-240} y={-80} width={480} height={260} /></clipPath></defs>
    <g clipPath="url(#np-photo)" style={{filter: 'grayscale(1) contrast(1.12) brightness(1.04)'}}>
      <rect x={-240} y={-80} width={480} height={260} fill="#CFC8B4" />
      <rect x={-240} y={100} width={480} height={80} fill="#9C968A" />
      {Array.from({length: 7}, (_, i) => <rect key={'w' + i} x={-232 + i * 70} y={-70} width={40} height={60} fill="#B4AE9E" stroke="#8A8478" strokeWidth={2} />)}
      <g transform="translate(-200 -46)">
        <rect x={0} y={0} width={104} height={74} fill="#2E3430" stroke="#4A4440" strokeWidth={5} />
        <text x={52} y={46} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={30} fill="#E8E4D8">3 + 2</text>
        <path d="M 18 74 L 6 150 M 86 74 L 98 150" stroke="#4A4440" strokeWidth={5} />
      </g>
      <Hans x={70} y={164} pm={118} t={0} taps={[]} id="np-hans" lookX={-0.6} ears={0.6} shadow={false} />
    </g>
    <rect x={-240} y={-80} width={480} height={260} fill="none" stroke="#3A3434" strokeWidth={3} />
    {Array.from({length: 9}, (_, i) => <rect key={i} x={-270 + (i % 3) * 186} y={214 + Math.floor(i / 3) * 52} width={170} height={8} fill="#8A8478" />)}
    {Array.from({length: 9}, (_, i) => <rect key={'b' + i} x={-270 + (i % 3) * 186} y={234 + Math.floor(i / 3) * 52} width={140} height={8} fill="#8A8478" />)}
  </g>
);

/** the commission's report sheet with a wax seal and the verdict */
export const Report: React.FC<{x: number; y: number; s?: number; t: number; tVerdict: number; r?: number}> = ({x, y, s = 1, t, tVerdict, r = -3}) => {
  const k = clamp((t - tVerdict) / 0.14, 0, 1);
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <rect x={-270 + 10} y={-360 + 12} width={540} height={720} fill="#120A14" opacity={0.25} />
      <rect x={-270} y={-360} width={540} height={720} fill="#FBF6E6" stroke={INK} strokeWidth={6} />
      <text x={0} y={-290} textAnchor="middle" fontFamily="'EB Garamond', serif" fontWeight={700} fontSize={34} fill="#1A1414">GUTACHTEN</text>
      <text x={0} y={-250} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={22} letterSpacing={2} fill="#6A6060">COMMISSION REPORT · 12 SEPT 1904</text>
      {Array.from({length: 8}, (_, i) => <rect key={i} x={-220} y={-200 + i * 34} width={i % 3 === 2 ? 300 : 440} height={9} rx={4} fill="#A8A096" />)}
      {Array.from({length: 13}, (_, i) => <path key={'s' + i} d={`M ${-220 + (i % 5) * 92} ${150 + Math.floor(i / 5) * 46} q 18 -18 36 0 t 36 0`} stroke="#3A3A5A" strokeWidth={3} fill="none" />)}
      <text x={-220} y={128} fontFamily="Montserrat" fontWeight={800} fontSize={18} letterSpacing={1} fill="#6A6060">SIGNED: 13 MEMBERS</text>
      <g transform={`translate(0 ${-30}) rotate(-8) scale(${k > 0 ? 1.6 - 0.6 * k : 0})`} opacity={k}>
        <rect x={-210} y={-60} width={420} height={120} rx={12} fill="none" stroke="#C8352B" strokeWidth={10} />
        <text x={0} y={22} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={62} letterSpacing={3} fill="#C8352B">NO TRICK</text>
      </g>
      <circle cx={190} cy={290} r={44} fill="#B8243A" stroke={INK} strokeWidth={5} />
      <circle cx={190} cy={290} r={26} fill="none" stroke="#8A1A2A" strokeWidth={4} />
    </g>
  );
};

/** a brass hand magnifier; `lens` children are drawn magnified inside the glass */
export const Magnifier: React.FC<{x: number; y: number; s?: number; r?: number; id: string; children?: React.ReactNode; zoom?: number; cx?: number; cy?: number}> = ({x, y, s = 1, r = -30, id, children, zoom = 1.8, cx, cy}) => {
  const R = 90;
  return (
    <g>
      {children && (
        <g>
          <defs><clipPath id={`mg-${id}`}><circle cx={x} cy={y} r={R * s} /></clipPath></defs>
          <g clipPath={`url(#mg-${id})`}>
            <g transform={`translate(${x} ${y}) scale(${zoom}) translate(${-(cx ?? x)} ${-(cy ?? y)})`}>{children}</g>
          </g>
        </g>
      )}
      <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
        <rect x={-14} y={R} width={28} height={140} rx={12} fill="#5A3A26" stroke={INK} strokeWidth={6} />
        <rect x={-18} y={R - 6} width={36} height={22} rx={5} fill="#C9A23A" stroke={INK} strokeWidth={5} />
        <circle r={R} fill={children ? 'none' : '#CFE6F2'} fillOpacity={children ? 0 : 0.35} stroke="#C9A23A" strokeWidth={16} />
        <circle r={R} fill="none" stroke={INK} strokeWidth={4} />
        <circle r={R - 9} fill="none" stroke={INK} strokeWidth={3} />
        <path d={`M ${-R * 0.55} ${-R * 0.3} Q ${-R * 0.4} ${-R * 0.6} ${-R * 0.05} ${-R * 0.66}`} stroke="#FFFFFF" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.65} />
      </g>
    </g>
  );
};

/** whisper bubble with a hidden number (a blurred "?") */
export const Whisper: React.FC<{x: number; y: number; t: number; t0: number; flip?: boolean; text?: string}> = ({x, y, t, t0, flip = false, text = '?'}) => {
  const k = clamp((t - t0) / 0.15, 0, 1);
  if (k <= 0) return null;
  const sc = k < 1 ? 0.6 + 0.48 * k : 1.08 - 0.08 * clamp((t - t0 - 0.15) / 0.15, 0, 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * sc} ${sc})`}>
      <path d="M -80 -60 Q -80 -110 0 -110 Q 80 -110 80 -60 Q 80 -10 10 -12 L -14 18 L -14 -12 Q -80 -10 -80 -60 Z" fill="#FFFDF6" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <text x={0} y={-36} textAnchor="middle" transform={flip ? 'scale(-1 1)' : undefined} fontFamily="Fredoka" fontWeight={700} fontSize={70} fill="#8A7F86">{text}</text>
      <text x={flip ? -40 : 40} y={-80} transform={flip ? 'scale(-1 1)' : undefined} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={20} fill="#B0A6AC">psst</text>
    </g>
  );
};

/** the 31-try score grid: tries fill in left→right, top→bottom; only 3 are green */
export const ScoreGrid: React.FC<{x: number; y: number; t: number; t0: number; t1: number; tMark: number; s?: number}> = ({x, y, t, t0, t1, tMark, s = 1}) => {
  const right = new Set([6, 17, 26]); // positions of the 3 correct tries (illustrative order; the book reports totals)
  const n = 31, cols = 6, cell = 112;
  const shown = Math.floor(clamp((t - t0) / (t1 - t0), 0, 1) * n);
  const mk = clamp((t - tMark) / 0.2, 0, 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: n}, (_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const cxp = (c - (cols - 1) / 2) * cell, cyp = r * cell;
        const on = i < shown;
        const good = right.has(i);
        const pop = on ? clamp((t - (t0 + ((i + 1) / n) * (t1 - t0))) / 0.08 + 1, 0, 1) : 0;
        const col = mk > 0 ? (good ? '#3DA35D' : shade('#D93A2B', -0.15 * mk)) : '#E8E2D4';
        return (
          <g key={i} transform={`translate(${cxp} ${cyp}) scale(${on ? 0.85 + 0.15 * pop : 0.6})`} opacity={on ? 1 : 0.25}>
            <rect x={-48} y={-48} width={96} height={96} rx={16} fill={col} stroke={INK} strokeWidth={6} />
            {mk > 0 && (good
              ? <path d="M -20 0 L -6 14 L 22 -16" stroke="#FFFFFF" strokeWidth={11} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              : <path d="M -16 -16 L 16 16 M 16 -16 L -16 16" stroke="#FFFFFF" strokeWidth={10} strokeLinecap="round" opacity={mk} />)}
            {mk === 0 && <text x={0} y={14} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={36} fill="#8A7F86">{i + 1}</text>}
          </g>
        );
      })}
    </g>
  );
};

/** an up-arrow + highlight ring that marks the questioner's tiny head lift */
/** a yellow arrow aimed at a target point (x, y): it comes in from angle `deg` (−40 = from the upper right), its HEAD stops
 *  `gap` units from the target (e.g. the circle radius + a little), the tail slides out as it appears; optional label at the tail */
export const AimArrow: React.FC<{x: number; y: number; t: number; t0: number; gap: number; deg?: number; len?: number; w?: number; label?: string; fs?: number}> = ({x, y, t, t0, gap, deg = -40, len = 140, w = 1, label, fs = 44}) => {
  const k = clamp((t - t0) / 0.15, 0, 1);
  if (k <= 0) return null;
  const e = 1 - (1 - k) * (1 - k);
  const a = (deg * Math.PI) / 180, c = Math.cos(a), sn = Math.sin(a);
  const r0 = gap, r1 = gap + len * (0.45 + 0.55 * e), hl = 30 * w;
  const P = (r: number, dx = 0) => `${x + c * r - sn * dx} ${y + sn * r + c * dx}`;
  const d = `M ${P(r1)} L ${P(r0)} M ${P(r0 + hl, -hl * 0.8)} L ${P(r0)} L ${P(r0 + hl, hl * 0.8)}`;
  return (
    <g opacity={Math.min(1, k * 1.5)}>
      <path d={d} stroke={INK} strokeWidth={24 * w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d={d} stroke="#FFD93B" strokeWidth={12 * w} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {label && <text x={x + c * (r1 + 24)} y={y + sn * (r1 + 24) + (sn < 0 ? -fs * 0.3 : fs)} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={fs} fill="#FFFFFF" stroke={INK} strokeWidth={fs * 0.22} paintOrder="stroke">{label}</text>}
    </g>
  );
};

/** "this person's head lifts": a dashed circle CENTRED on the face (x, y = the head centre, r = circle radius) and an arrow
 *  aimed straight at that face; optional label at the arrow's tail */
export const LiftMark: React.FC<{x: number; y: number; r: number; t: number; t0: number; deg?: number; label?: string; w?: number; len?: number; fs?: number}> = ({x, y, r, t, t0, deg = -40, label, w = 1, len = 140, fs}) => {
  const k = clamp((t - t0) / 0.12, 0, 1);
  if (k <= 0) return null;
  const pulse = 1 + 0.04 * Math.sin((t - t0) * 14);
  return (
    <g>
      <circle cx={x} cy={y} r={r * (k < 1 ? 0.7 + 0.35 * k : pulse)} fill="none" stroke="#FFD93B" strokeWidth={10 * w} strokeDasharray={`${20 * w} ${12 * w}`} />
      <AimArrow x={x} y={y} t={t} t0={t0} gap={r + 14 * w} deg={deg} label={label} w={w} len={len} fs={fs} />
    </g>
  );
};
