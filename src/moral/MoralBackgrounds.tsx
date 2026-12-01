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
