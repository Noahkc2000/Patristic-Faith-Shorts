import React from 'react';
import {random} from 'remotion';
import {Layer} from '../components/Cam';
import {DustMotes} from '../props/Scenery';

/* Background "personality" pieces (owner 2026-12-01: "add a bit more personality to the backgrounds").
   Reusable: a living night city, crypt stonework with niches, a scroll library. All quiet ambient motion, no light sources of their own
   except tiny windows / an antenna lamp, so each scene keeps ONE motivated light. */

const INK = '#1B1611';

/** Night city life: crescent moon, drifting clouds, two near buildings (water tower, antenna with a blinking red lamp),
 *  windows that switch on and off, and a far plane crossing. Sits behind the ColdStage skyline floor (y < 1330). */
export const NightCityLife: React.FC<{t: number; part: 'sky' | 'near'}> = ({t, part}) => {
  const blink = Math.sin(t * Math.PI * 1.3) > 0.55 ? 1 : 0.15;
  const planeX = -150 + ((t * 70) % 1500);
  if (part === 'sky') return (
    <g>
      <Layer depth={0.15}>
        {/* crescent moon (soft, small, upper left: away from the captions and the opinion bubble) */}
        <circle cx={190} cy={880} r={70} fill="#9FB3CC" opacity={0.08} />
        <circle cx={190} cy={880} r={44} fill="#DCE6F2" opacity={0.85} />
        <circle cx={210} cy={868} r={40} fill="#16223A" />
        {Array.from({length: 26}).map((_, i) => (
          <circle key={i} cx={-200 + random(`ncs${i}`) * 1480} cy={620 + random(`nct${i}`) * 420} r={1.5 + random(`ncr${i}`) * 2}
            fill="#DCE6F2" opacity={0.25 + 0.35 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7))} />
        ))}
      </Layer>
      <Layer depth={0.22}>
        {[0, 1, 2].map((k) => {
          const x = ((k * 520 + t * (14 + k * 5)) % 1900) - 400;
          return (
            <g key={k} opacity={0.22}>
              <ellipse cx={x} cy={760 + k * 90} rx={210} ry={34} fill="#3A4C66" />
              <ellipse cx={x + 90} cy={740 + k * 90} rx={120} ry={30} fill="#3A4C66" />
            </g>
          );
        })}
        {/* a far plane: white strobe + red light */}
        <circle cx={planeX} cy={700} r={3} fill="#fff" opacity={Math.sin(t * 9) > 0.6 ? 0.9 : 0.15} />
        <circle cx={planeX - 10} cy={701} r={2.5} fill="#FF5A4A" opacity={0.6} />
      </Layer>
    </g>
  );
  return (
    <g>
      <Layer depth={0.42}>
        {/* left: a building with a wooden water tower */}
        <rect x={-120} y={1010} width={250} height={330} fill="#1E2B3E" stroke={INK} strokeWidth={4} />
        <path d="M -30 1010 L -30 960 M 50 1010 L 50 960 M -40 960 L 60 960" stroke="#16202E" strokeWidth={8} />
        <path d="M -44 960 L -44 900 Q 10 880 64 900 L 64 960 Z" fill="#2A3850" stroke={INK} strokeWidth={4} />
        <path d="M -54 902 L 10 868 L 74 902 Z" fill="#22304A" stroke={INK} strokeWidth={4} />
        {/* right: a taller building with an antenna and a slow blinking red lamp */}
        <rect x={900} y={980} width={230} height={360} fill="#1C283A" stroke={INK} strokeWidth={4} />
        <line x1={1000} y1={980} x2={1000} y2={850} stroke="#16202E" strokeWidth={6} />
        <line x1={986} y1={900} x2={1014} y2={900} stroke="#16202E" strokeWidth={4} />
        <circle cx={1000} cy={848} r={14} fill="#FF4A3A" opacity={0.25 * blink} />
        <circle cx={1000} cy={848} r={6} fill="#FF5A4A" opacity={blink} />
        {/* windows: a few switch on and off every few seconds */}
        {Array.from({length: 22}).map((_, i) => {
          const left = i < 9;
          const col = i % 3, row = Math.floor((left ? i : i - 9) / 3);
          const x = left ? -90 + col * 70 : 925 + col * 66;
          const y = (left ? 1040 : 1010) + row * 62;
          const on = random(`nw${i}-${Math.floor(t * 0.45 + random(`nwo${i}`) * 5)}`) > 0.45;
          return <rect key={i} x={x} y={y} width={26} height={30} fill={on ? '#F2C46D' : '#2A3850'} opacity={on ? 0.75 : 0.6} />;
        })}
      </Layer>
    </g>
  );
};

/** Crypt stonework: block courses on the walls and pillars, two wall niches (a small icon; stacked codices on a ledge),
 *  a cobweb in the arch, flagstones, and a slow incense thread. Drawn UNDER the scene's darkness, so only what the candle
 *  reaches is seen. */
export const CryptDetails: React.FC<{t: number}> = ({t}) => (
  <g>
    <Layer depth={0.4}>
      {Array.from({length: 14}).map((_, r) => (
        <g key={r} stroke="#3A2E22" strokeWidth={4} opacity={0.35}>
          <line x1={-300} y1={560 + r * 70} x2={1380} y2={560 + r * 70} />
          {Array.from({length: 13}).map((_, c) => {
            const x = -300 + c * 140 + (r % 2) * 70;
            return <line key={c} x1={x} y1={560 + r * 70} x2={x} y2={630 + r * 70} />;
          })}
        </g>
      ))}
      {/* niche 1: a small icon of a saint, gold leaf catching the candle */}
      <path d="M 200 1120 L 200 930 Q 200 860 260 860 Q 320 860 320 930 L 320 1120 Z" fill="#120D09" stroke="#4A3A2A" strokeWidth={6} />
      <rect x={226} y={930} width={68} height={92} rx={4} fill="#B8902E" stroke={INK} strokeWidth={4} />
      <ellipse cx={260} cy={962} rx={14} ry={16} fill="#C89A6A" />
      <path d="M 240 1018 Q 240 984 260 980 Q 280 984 280 1018 Z" fill="#7A1F1F" />
      <rect x={196} y={1120} width={128} height={12} fill="#4A3A2A" />
      {/* niche 2: old codices stacked on a ledge */}
      <path d="M 760 1120 L 760 930 Q 760 860 820 860 Q 880 860 880 930 L 880 1120 Z" fill="#120D09" stroke="#4A3A2A" strokeWidth={6} />
      <rect x={778} y={1086} width={84} height={30} rx={3} fill="#5A2A18" stroke={INK} strokeWidth={4} />
      <rect x={784} y={1058} width={74} height={28} rx={3} fill="#2F3E5A" stroke={INK} strokeWidth={4} />
      <rect x={790} y={1032} width={64} height={26} rx={3} fill="#6A4A22" stroke={INK} strokeWidth={4} />
      <rect x={756} y={1120} width={128} height={12} fill="#4A3A2A" />
      {/* a cobweb in the corner of the central arch */}
      <g stroke="#B8B0A4" strokeWidth={2} fill="none" opacity={0.35}>
        {[0, 18, 36, 54, 72, 90].map((a) => <line key={a} x1={352} y1={650} x2={352 + Math.cos((a * Math.PI) / 180) * 90} y2={650 + Math.sin((a * Math.PI) / 180) * 90} />)}
        {[30, 55, 80].map((r) => <path key={r} d={`M ${352 + r} 650 Q ${352 + r * 0.8} ${650 + r * 0.8} 352 ${650 + r}`} />)}
      </g>
    </Layer>
    {/* flagstones */}
    <g stroke="#2A2018" strokeWidth={5} opacity={0.6}>
      {[1560, 1650, 1770].map((y) => <line key={y} x1={-300} y1={y} x2={1380} y2={y} />)}
      {[-3, -2, -1, 0, 1, 2, 3].map((k) => <line key={k} x1={540 + k * 160} y1={1500} x2={540 + k * 300} y2={1900} />)}
    </g>
    {/* a thread of incense drifting across the room */}
    <path d={`M 880 1500 C ${860 + Math.sin(t) * 30} 1300, ${940 + Math.sin(t * 0.8) * 40} 1150, ${880 + Math.sin(t * 0.6) * 50} 900 S ${760 + Math.sin(t * 0.5) * 60} 650, ${820 + Math.sin(t * 0.7) * 40} 420`}
      fill="none" stroke="#CFC6BA" strokeWidth={10} strokeLinecap="round" opacity={0.12} />
  </g>
);

/** A small scroll library in the two side arches of the rulebook room: shelves with codices and scroll ends, dust in the light. */
export const ScrollLibrary: React.FC<{t: number}> = ({t}) => (
  <g>
    <Layer depth={0.5}>
      {[-1, 1].map((k) => {
        const cx = 540 + k * 420;
        return (
          <g key={k}>
            <path d={`M ${cx - 105} 1800 L ${cx - 105} 610 Q ${cx - 105} 460 ${cx} 460 Q ${cx + 105} 460 ${cx + 105} 610 L ${cx + 105} 1800 Z`} fill="#1E150C" opacity={0.8} />
            {[720, 900, 1080, 1260, 1440, 1620].map((y, r) => (
              <g key={y}>
                <rect x={cx - 105} y={y} width={210} height={14} fill="#5A4024" stroke={INK} strokeWidth={3} />
                {Array.from({length: 7}).map((_, i) => {
                  const kind = random(`lib${k}${r}${i}`);
                  const x = cx - 96 + i * 28;
                  if (kind < 0.35) return <circle key={i} cx={x + 12} cy={y - 16} r={13} fill="#E6D6AE" stroke={INK} strokeWidth={3} />;
                  const h = 70 + kind * 60;
                  const col = ['#6A2A1A', '#2F3E5A', '#6A4A22', '#3E4A2A'][Math.floor(kind * 40) % 4];
                  return <rect key={i} x={x} y={y - h} width={24} height={h} rx={3} fill={col} stroke={INK} strokeWidth={3} />;
                })}
              </g>
            ))}
          </g>
        );
      })}
    </Layer>
    <DustMotes t={t} x0={200} x1={880} y0={200} y1={1700} n={30} o={0.45} />
  </g>
);

/* ---------------- the closing shot props (owner 2026-12-02: "make the point to the church at the end look better") ---------------- */
const GOLD = '#C9A227';

/** A Byzantine church at night: rounded stone-and-brick facade, side wings (one with a bell gable and a swinging bell),
 *  a windowed drum under a blue starred dome with a three-bar cross, glowing arched windows, a door lantern and lit steps.
 *  Local coords: base (ground) at y = 0, about 1000 units tall to the top of the cross. */
export const ByzantineChurch: React.FC<{x: number; y: number; s?: number; glow: number; t: number}> = ({x, y, s = 1, glow, t}) => {
  const id = `bz${Math.round(x)}${Math.round(y)}`;
  const facade = 'M -330 0 L -330 -500 Q 0 -700 330 -500 L 330 0 Z';
  const bell = 7 * Math.sin(t * 2.3);
  const win = (cx: number, cy: number, w: number, h: number, k: string) => (
    <g key={k}>
      <path d={`M ${cx - w / 2 - 8} ${cy} L ${cx - w / 2 - 8} ${cy - h} Q ${cx} ${cy - h - w * 0.75} ${cx + w / 2 + 8} ${cy - h} L ${cx + w / 2 + 8} ${cy} Z`} fill="#8A6A48" stroke={INK} strokeWidth={5} />
      <path d={`M ${cx - w / 2} ${cy} L ${cx - w / 2} ${cy - h} Q ${cx} ${cy - h - w * 0.6} ${cx + w / 2} ${cy - h} L ${cx + w / 2} ${cy} Z`} fill="#F2C46D" opacity={0.55 + 0.4 * glow} />
      <line x1={cx} y1={cy} x2={cx} y2={cy - h - w * 0.3} stroke="#6A4A2A" strokeWidth={5} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A7A62" /><stop offset="1" stopColor="#CDB590" /></linearGradient>
        <radialGradient id={`${id}d`} cy="0.65"><stop offset="0" stopColor="#FFF4CC" /><stop offset="0.6" stopColor="#F2C46D" /><stop offset="1" stopColor="#C98A3A" /></radialGradient>
        <radialGradient id={`${id}g`}><stop offset="0" stopColor="#FFD98A" stopOpacity={0.55} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} /></radialGradient>
        <clipPath id={`${id}c`}><path d={facade} /></clipPath>
      </defs>
      {/* drum + dome + cross (behind the facade's rounded top) */}
      <rect x={-120} y={-790} width={240} height={220} fill="#B8A07C" stroke={INK} strokeWidth={6} />
      <rect x={-132} y={-800} width={264} height={22} fill="#8A4A2E" stroke={INK} strokeWidth={5} />
      {[-70, 0, 70].map((wx) => (
        <path key={wx} d={`M ${wx - 13} -640 L ${wx - 13} -720 Q ${wx} -740 ${wx + 13} -720 L ${wx + 13} -640 Z`} fill="#F2C46D" opacity={0.6 + 0.35 * glow} stroke={INK} strokeWidth={4} />
      ))}
      <path d="M -140 -800 Q -140 -930 0 -960 Q 140 -930 140 -800 Z" fill="#2F5A8A" stroke={INK} strokeWidth={7} />
      <path d="M -100 -815 Q -92 -900 -10 -935" fill="none" stroke="#5A86B6" strokeWidth={10} strokeLinecap="round" />
      {[[-80, -840], [-30, -890], [40, -870], [95, -830], [10, -830], [-60, -880]].map(([sx, sy], i) => <circle key={i} cx={sx} cy={sy} r={5} fill={GOLD} />)}
      <g transform="translate(0 -960)">
        <rect x={-6} y={-150} width={12} height={150} fill={GOLD} stroke={INK} strokeWidth={4} />
        <rect x={-22} y={-134} width={44} height={10} fill={GOLD} stroke={INK} strokeWidth={4} />
        <rect x={-38} y={-104} width={76} height={12} fill={GOLD} stroke={INK} strokeWidth={4} />
        <rect x={-27} y={-56} width={54} height={10} fill={GOLD} stroke={INK} strokeWidth={4} transform="rotate(-18 0 -51)" />
      </g>
      {/* side wings with half-barrel roofs; the left one carries a bell gable */}
      {[-1, 1].map((sd) => (
        <g key={sd}>
          <path d={`M ${sd * 470} 0 L ${sd * 470} -300 Q ${sd * 410} -390 ${sd * 330} -400 L ${sd * 330} 0 Z`} fill={`url(#${id}w)`} stroke={INK} strokeWidth={6} />
          <path d={`M ${sd * 474} -300 Q ${sd * 410} -394 ${sd * 330} -404`} fill="none" stroke="#8A4A2E" strokeWidth={12} strokeLinecap="round" />
          {win(sd * 400, -150, 34, 90, `w${sd}`)}
        </g>
      ))}
      <g transform="translate(-420 -365)">
        <path d="M -42 0 L -42 -110 Q 0 -150 42 -110 L 42 0" fill="none" stroke="#B8A07C" strokeWidth={16} />
        <path d="M -42 0 L -42 -110 Q 0 -150 42 -110 L 42 0" fill="none" stroke={INK} strokeWidth={4} />
        <g transform={`translate(0 -112) rotate(${bell})`}>
          <line x1={0} y1={0} x2={0} y2={14} stroke={INK} strokeWidth={4} />
          <path d="M -20 52 Q -20 14 0 12 Q 20 14 20 52 L 26 58 L -26 58 Z" fill="#B08A3A" stroke={INK} strokeWidth={4} />
        </g>
        <rect x={-3} y={-178} width={6} height={36} fill={GOLD} /><rect x={-12} y={-168} width={24} height={5} fill={GOLD} />
      </g>
      {/* the facade: stone courses with thin brick bands (Byzantine opus mixtum), warmer near the door */}
      <path d={facade} fill={`url(#${id}w)`} stroke={INK} strokeWidth={7} />
      <g clipPath={`url(#${id}c)`}>
        {Array.from({length: 9}).map((_, i) => (
          <g key={i}>{[0, 7, 14].map((d) => <line key={d} x1={-340} x2={340} y1={-70 * i - 40 - d} y2={-70 * i - 40 - d} stroke="#9A5A3A" strokeWidth={3} opacity={0.7} />)}</g>
        ))}
        <ellipse cx={0} cy={-120} rx={360} ry={300} fill={`url(#${id}g)`} opacity={glow} />
      </g>
      <path d="M -334 -500 Q 0 -704 334 -500" fill="none" stroke="#8A4A2E" strokeWidth={14} strokeLinecap="round" />
      {win(-225, -250, 44, 110, 'fl')}
      {win(225, -250, 44, 110, 'fr')}
      {/* icon in the tympanum over the door */}
      <path d="M -60 -335 L -60 -385 Q 0 -440 60 -385 L 60 -335 Z" fill="#D9B04A" stroke={INK} strokeWidth={5} />
      <circle cx={0} cy={-383} r={15} fill="#E8BC90" stroke={INK} strokeWidth={3} />
      <path d="M -26 -335 Q -24 -362 0 -366 Q 24 -362 26 -335 Z" fill="#8C2A24" stroke={INK} strokeWidth={3} />
      {/* doorway with a stone arch, the warm nave inside: icons and red lampadas */}
      <path d="M -132 0 L -132 -190 Q -132 -318 0 -318 Q 132 -318 132 -190 L 132 0 Z" fill="#8A6A48" stroke={INK} strokeWidth={7} />
      <path d="M -108 0 L -108 -186 Q -108 -292 0 -292 Q 108 -292 108 -186 L 108 0 Z" fill={`url(#${id}d)`} opacity={0.45 + 0.55 * glow} />
      <g opacity={0.3 + 0.4 * glow}>
        {[-62, 0, 62].map((ix, i) => (
          <g key={ix} transform={`translate(${ix} -150)`}>
            <rect x={-24} y={-44} width={48} height={72} fill="#C99A3A" stroke="#7A5A2A" strokeWidth={3} />
            <circle cx={0} cy={-20} r={10} fill="#E8BC90" />
            <path d="M -15 28 Q -14 -4 0 -7 Q 14 -4 15 28 Z" fill={i === 1 ? '#8C2A24' : '#1F3A5F'} />
          </g>
        ))}
        {[-40, 40].map((lx) => <g key={lx}><line x1={lx} y1={-292} x2={lx} y2={-248} stroke="#7A5A2A" strokeWidth={3} /><circle cx={lx} cy={-242} r={8} fill="#C83A2A" /><circle cx={lx} cy={-247} r={4 + Math.sin(t * 9 + lx) * 1.2} fill="#FFE08A" /></g>)}
      </g>
      {/* a lantern on an iron bracket beside the door */}
      <path d="M 132 -250 L 172 -250 L 172 -236" fill="none" stroke={INK} strokeWidth={5} />
      <path d="M 160 -236 L 184 -236 L 188 -196 L 156 -196 Z" fill="#FFD98A" stroke={INK} strokeWidth={4} opacity={0.8 + 0.2 * Math.sin(t * 7)} />
      <circle cx={172} cy={-214} r={34} fill="#FFD98A" opacity={0.18} />
      {/* steps, lit from the doorway */}
      {[0, 1, 2].map((k) => <rect key={k} x={-150 - k * 22} y={k * 16} width={300 + k * 44} height={16} fill={k === 0 ? '#C8B490' : k === 1 ? '#B09C78' : '#988462'} stroke={INK} strokeWidth={4} />)}
    </g>
  );
};

/** A dark cypress (night silhouette, gently swaying). */
export const Cypress: React.FC<{x: number; y: number; h: number; t: number; seed?: number}> = ({x, y, h, t, seed = 0}) => {
  const sway = Math.sin(t * 0.9 + seed) * 4;
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-6} y={-20} width={12} height={22} fill="#1A140E" />
      <path d={`M 0 ${-h} Q ${18 + sway} ${-h * 0.75} 30 ${-h * 0.35} Q 34 -10 0 -16 Q -34 -10 -30 ${-h * 0.35} Q ${-18 + sway} ${-h * 0.75} 0 ${-h} Z`} fill="#16241E" stroke={INK} strokeWidth={4} />
      <path d={`M 4 ${-h * 0.85} Q 14 ${-h * 0.6} 16 ${-h * 0.3}`} fill="none" stroke="#24382E" strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};

/** A Roman clay oil lamp carried by its ring handle, hanging beside the hand (hand-local coords for `hold`). */
export const ClayLampHeld: React.FC<{t: number; flame: React.ReactNode}> = ({flame}) => (
  <g transform="scale(1.35)">
    <path d="M 22 34 Q 34 4 8 -2 Q -10 0 -6 22" fill="none" stroke={INK} strokeWidth={13} strokeLinecap="round" />
    <path d="M 22 34 Q 34 4 8 -2 Q -10 0 -6 22" fill="none" stroke="#B5643A" strokeWidth={6} strokeLinecap="round" />
    <path d="M -84 42 Q -92 30 -80 26 L -34 30 Q -46 20 0 20 Q 48 22 50 44 Q 48 66 0 68 Q -40 68 -40 56 L -80 52 Q -92 50 -84 42 Z" fill="#B5643A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <ellipse cx={4} cy={32} rx={28} ry={7} fill="#C77A4A" stroke={INK} strokeWidth={3} />
    <ellipse cx={4} cy={32} rx={6} ry={2.5} fill="#5A2A18" />
    <path d="M -20 60 Q 10 66 40 52" fill="none" stroke="#8A4A2A" strokeWidth={4} opacity={0.7} />
    <ellipse cx={-80} cy={36} rx={6} ry={3} fill="#3A1A0E" />
    <g transform="translate(-82 30)">{flame}</g>
  </g>
);

/** A wide black monastic sleeve reaching in from off-frame to a wrist, with a bell cuff (for overhead insert shots). */
export const Sleeve: React.FC<{from: [number, number]; to: [number, number]; w0?: number; w1?: number; col?: string}> = ({from, to, w0 = 110, w1 = 56, col = '#1C1A22'}) => {
  const [x0, y0] = from, [x1, y1] = to;
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, nx = -uy, ny = ux;
  const c = [x1 - ux * 70, y1 - uy * 70];
  const cw = w1 * 1.45;
  const d = `M ${x0 + nx * w0} ${y0 + ny * w0} L ${c[0] + nx * w1} ${c[1] + ny * w1} L ${x1 + nx * cw} ${y1 + ny * cw} Q ${x1 + ux * 22} ${y1 + uy * 22} ${x1 - nx * cw} ${y1 - ny * cw} L ${c[0] - nx * w1} ${c[1] - ny * w1} L ${x0 - nx * w0} ${y0 - ny * w0} Z`;
  return (
    <g>
      <path d={d} fill={col} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d={`M ${x0 + nx * w0 * 0.4} ${y0 + ny * w0 * 0.4} L ${c[0] + nx * w1 * 0.4} ${c[1] + ny * w1 * 0.4}`} stroke="#34323E" strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${c[0] + nx * w1 * 1.2} ${c[1] + ny * w1 * 1.2} Q ${c[0] + ux * 16} ${c[1] + uy * 16} ${c[0] - nx * w1 * 1.2} ${c[1] - ny * w1 * 1.2}`} fill="none" stroke="#34323E" strokeWidth={6} />
    </g>
  );
};

/** An open codex seen from directly above that closes properly: the left leaf (front cover + its pages) swings over the spine
 *  onto the right page block. close: 0 = open flat, 1 = shut (front cover with a gold three-bar cross on top). */
export const OverheadCodex: React.FC<{x: number; y: number; s?: number; r?: number; close: number}> = ({x, y, s = 1, r = 0, close}) => {
  const cover = Math.cos((1 - close) * Math.PI); // -1 = leaf lying open on the left, +1 = shut over the right
  const lines = (k: string) => Array.from({length: 12}).map((_, i) => (
    <path key={k + i} d={`M 34 ${-236 + i * 40} L ${230 + random(`oc${k}${i}`) * 60} ${-236 + i * 40}`} stroke="#6A4A2E" strokeWidth={5} strokeLinecap="round" strokeDasharray={`${16 + random(`od${k}${i}`) * 22} 9`} opacity={0.55} />
  ));
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <rect x={Math.min(0, cover * 350) - 8} y={-300} width={358 - Math.min(0, cover * 350)} height={620} rx={24} fill="#000" opacity={0.25} transform="translate(14 18)" />
      {/* back cover + the right page block stay on the table */}
      <rect x={-8} y={-308} width={350} height={616} rx={16} fill="#4A1E12" stroke={INK} strokeWidth={8} />
      <path d="M 4 -292 Q 160 -304 322 -290 L 322 290 Q 160 278 4 292 Z" fill="#F4EAD0" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((k) => <line key={k} x1={324 + k * 4} y1={-286} x2={324 + k * 4} y2={286} stroke="#C8B894" strokeWidth={2} />)}
      {lines('r')}
      {/* the swinging leaf */}
      {Math.abs(cover) > 0.015 && (
        <g transform={`scale(${cover} 1)`}>
          {cover < 0 ? (
            <g>
              <rect x={-8} y={-308} width={350} height={616} rx={16} fill="#4A1E12" stroke={INK} strokeWidth={8} />
              <path d="M 4 -292 Q 160 -304 322 -290 L 322 290 Q 160 278 4 292 Z" fill="#F2E6C8" stroke={INK} strokeWidth={6} />
              {lines('l')}
              <rect x={232} y={-256} width={56} height={64} fill="#9E2B22" opacity={0.85} />
            </g>
          ) : (
            <g>
              <rect x={-8} y={-308} width={350} height={616} rx={16} fill="#6A2A18" stroke={INK} strokeWidth={8} />
              <rect x={60} y={-210} width={200} height={420} rx={10} fill="none" stroke={GOLD} strokeWidth={10} />
              <rect x={145} y={-140} width={30} height={280} fill={GOLD} />
              <rect x={122} y={-118} width={76} height={18} fill={GOLD} />
              <rect x={102} y={-74} width={116} height={26} fill={GOLD} />
              <rect x={122} y={46} width={76} height={18} fill={GOLD} transform="rotate(-20 160 55)" />
            </g>
          )}
        </g>
      )}
      <line x1={0} y1={-300} x2={0} y2={300} stroke="#3A1A0E" strokeWidth={6} />
    </g>
  );
};
