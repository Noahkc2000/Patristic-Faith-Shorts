// Coal-miner SETS (scene-detail: research first — South Wales steam-coal pits c. 1890: brick-lined shaft with wooden guides,
// an iron cage, a brick-arched pit bottom, timbered roadways with "collar and legs" sets, rails for the drams, low stalls at
// the coal face with round pit props, the pit-head above with the wheel on its headframe, terraced houses up the valley).
// All world coordinates; the shot's camera frames them. Light comes from the lamps (Kit LampDark).
import React from 'react';
import {INK, mix} from '../rig/style';
import {hash01} from '../engine/presets';
import {TimberSet, Rails, SeamWall} from './Props';

const LW = 3;

/** Brick shaft wall scrolling vertically (the cage drops → the wall streams UP). */
export const ShaftWall: React.FC<{off: number; x0?: number; x1?: number; y0?: number; y1?: number; blur?: number}> = ({off, x0 = -200, x1 = 1280, y0 = -400, y1 = 2300, blur = 0}) => {
  const bh = 46, bw = 120;
  const rows = Math.ceil((y1 - y0) / bh) + 2;
  const base = Math.floor(off / bh);
  return (
    <g filter={blur > 0.5 ? 'url(#vblur)' : undefined}>
      <defs><filter id="vblur" x="0" y="-10%" width="100%" height="120%"><feGaussianBlur stdDeviation={`0 ${blur}`} /></filter></defs>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill="#5B3F31" />
      {Array.from({length: rows}, (_, r) => {
        const ri = base + r, y = y1 - (r * bh) + (off % bh) - bh;
        const shift = (ri % 2) * bw / 2;
        return (
          <g key={ri}>
            <path d={`M${x0} ${y}H${x1}`} stroke="#33231B" strokeWidth={6} />
            {Array.from({length: Math.ceil((x1 - x0) / bw) + 1}, (_, c) => {
              const x = x0 + c * bw - shift, k = hash01('br', ri * 31 + c);
              return <g key={c}>
                <path d={`M${x} ${y}v${-bh}`} stroke="#33231B" strokeWidth={5} />
                {k > 0.7 && <rect x={x + 6} y={y - bh + 6} width={bw - 12} height={bh - 12} fill={k > 0.85 ? '#6E4C3B' : '#4C3428'} opacity={0.7} />}
              </g>;
            })}
          </g>
        );
      })}
      {/* wet streaks */}
      {[180, 420, 700, 860].map((x, i) => <path key={x} d={`M${x} ${y0}V${y1}`} stroke="#8A9AA0" strokeWidth={10 + i * 4} opacity={0.08} />)}
    </g>
  );
};

/** Overhead look DOWN the shaft: a square tube converging to the dark, lit only around the cage at depth zc. */
export const ShaftDown: React.FC<{zc: number; vp?: [number, number]; t: number}> = ({zc, vp = [540, 1000], t}) => {
  const H0 = 760;
  const rings = Array.from({length: 26}, (_, i) => 0.06 + i * 0.34);
  const half = (z: number) => H0 / (1 + z);
  const lit = (z: number) => Math.max(0, 1 - Math.abs(z - zc) / 1.6) * (1 / (1 + zc * 0.25));
  const walls: React.ReactNode[] = [];
  for (let i = rings.length - 2; i >= 0; i--) {
    const a = half(rings[i]), b = half(rings[i + 1]), L = lit((rings[i] + rings[i + 1]) / 2);
    const col = mix('#050407', '#7A5541', Math.min(1, L * 1.1));
    const [cx, cy] = vp;
    const quads = [
      [[cx - a, cy - a], [cx + a, cy - a], [cx + b, cy - b], [cx - b, cy - b]],
      [[cx + a, cy - a], [cx + a, cy + a], [cx + b, cy + b], [cx + b, cy - b]],
      [[cx + a, cy + a], [cx - a, cy + a], [cx - b, cy + b], [cx + b, cy + b]],
      [[cx - a, cy + a], [cx - a, cy - a], [cx - b, cy - b], [cx - b, cy + b]],
    ];
    quads.forEach((q, k) => walls.push(<polygon key={`${i}-${k}`} points={q.map((p) => p.join(',')).join(' ')} fill={mix(col, '#000', k === 1 ? 0.25 : k === 3 ? 0.1 : 0)} stroke={mix('#050407', '#2E2018', Math.min(1, L * 1.4))} strokeWidth={3} />));
  }
  const c = half(zc) * 0.86, [cx, cy] = vp;
  return (
    <g>
      <rect x={-400} y={-400} width={1900} height={2800} fill="#050407" />
      {walls}
      {/* guide rails down two walls */}
      {[-1, 1].map((sd) => <path key={sd} d={`M${cx + sd * H0 / 1.06} ${cy}L${cx + sd * half(9)} ${cy}`} stroke="#3A2A1E" strokeWidth={10} opacity={0.6} />)}
      {/* cage roof (iron frame + plates) with the lamp glow coming up through it */}
      <circle cx={cx} cy={cy} r={c * 1.6} fill="#FFB44A" opacity={0.16} />
      <rect x={cx - c} y={cy - c * 0.7} width={c * 2} height={c * 1.4} fill="#2C2A28" stroke={INK} strokeWidth={LW} />
      {[-0.5, 0, 0.5].map((k) => <path key={k} d={`M${cx + k * c * 2} ${cy - c * 0.7}v${c * 1.4}`} stroke="#4A4642" strokeWidth={Math.max(1, c * 0.06)} />)}
      <rect x={cx - c * 0.35} y={cy - c * 0.25} width={c * 0.7} height={c * 0.5} fill="#FFC064" opacity={0.55} />
      <circle cx={cx + c * 0.05} cy={cy} r={c * 0.16} fill="#3F3833" stroke={INK} strokeWidth={2} />
      {/* winding ropes from above (camera side) down to the cage's bridle chains */}
      {[-1, 1].map((sd) => <path key={'r' + sd} d={`M${cx + sd * 30} ${-300}L${cx + sd * c * 0.15} ${cy - c * 0.1}`} stroke="#8D8A86" strokeWidth={5} />)}
      {/* water drops falling past the camera */}
      {Array.from({length: 6}, (_, i) => { const ph = (t * 1.4 + hash01('drop', i)) % 1; const r = 300 * (1 - ph); const a = hash01('drop', i + 9) * 6.28;
        return <path key={i} d={`M${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r}l${Math.cos(a) * 30 * (1 - ph)} ${Math.sin(a) * 30 * (1 - ph)}`} stroke="#9FB6C2" strokeWidth={3} opacity={0.5 * (1 - ph)} />; })}
    </g>
  );
};

/** A side-cutaway mine roadway: rock above the roof line, timber sets (legs + lids), rails, back wall. `roofAt(x)` gives the
 *  roof height (world y) along x so it can slope down into the low seam. Draws x0..x1. */
export const RoadwaySide: React.FC<{x0: number; x1: number; floor: number; roofAt: (x: number) => number; seed?: string; rails?: boolean; timbers?: boolean; seamBack?: boolean; propEvery?: number}> = ({x0, x1, floor, roofAt, seed = 'rw', rails = true, timbers = true, seamBack = true, propEvery = 330}) => {
  const step = 24, pts: string[] = [];
  for (let x = x0; x <= x1 + step; x += step) pts.push(`${x},${roofAt(x) + 6 * Math.sin(x * 0.05 + hash01(seed, 3) * 6)}`);
  const props = [];
  for (let x = Math.ceil(x0 / propEvery) * propEvery; x < x1; x += propEvery) props.push(x + 40 * (hash01(seed, x) - 0.5));
  return (
    <g>
      {/* back wall: coal seam band on rock */}
      {seamBack ? <SeamWall x0={x0} x1={x1} y0={-1200} y1={floor} seed={seed} /> : <SeamWall x0={x0} x1={x1} y0={-1200} y1={floor} seed={seed} rock />}
      {/* rock strata above the roof (cut edge) */}
      <path d={`M${x0} -2000 L${x1} -2000 L${x1} ${roofAt(x1)} L${pts.reverse().join(' L')} Z`} fill="#3E3934" stroke={INK} strokeWidth={LW} />
      {Array.from({length: 6}, (_, i) => <path key={i} d={`M${x0} ${roofAt(x0) - 60 - i * 70} Q${(x0 + x1) / 2} ${roofAt((x0 + x1) / 2) - 60 - i * 70 + 20} ${x1} ${roofAt(x1) - 60 - i * 70}`} stroke="#4C463F" strokeWidth={5} fill="none" />)}
      {/* floor */}
      <rect x={x0} y={floor} width={x1 - x0} height={900} fill="#231F1B" stroke={INK} strokeWidth={LW} />
      <path d={`M${x0} ${floor + 30}H${x1}`} stroke="#2E2924" strokeWidth={8} />
      {Array.from({length: Math.round((x1 - x0) / 60)}, (_, i) => { const x = x0 + i * 60 + 40 * hash01(seed, i + 500); return <ellipse key={i} cx={x} cy={floor + 6} rx={6 + 6 * hash01(seed, i)} ry={4} fill="#14110F" />; })}
      {rails && <Rails x0={x0} x1={x1} y={floor} />}
      {timbers && props.map((x, i) => <TimberSet key={i} x={x} floor={floor} roof={roofAt(x)} side seed={`${seed}${i}`} />)}
    </g>
  );
};

/** Round pit prop (a log wedged between floor and roof with a lid) — foreground framing at the coal face. */
export const PitProp: React.FC<{x: number; floor: number; roof: number; w?: number; seed?: string}> = ({x, floor, roof, w = 46, seed = 'pp'}) => {
  const wood = mix('#6E4E30', '#5A3E26', hash01(seed, 0));
  return (
    <g>
      <rect x={x - w / 2} y={roof + 18} width={w} height={floor - roof - 18} fill={wood} stroke={INK} strokeWidth={LW} />
      <path d={`M${x - w * 0.2} ${roof + 30}V${floor - 10}`} stroke="#8A6844" strokeWidth={4} opacity={0.5} />
      <path d={`M${x + w * 0.25} ${roof + 60}V${floor - 30}`} stroke="#3E2A18" strokeWidth={3} opacity={0.6} />
      <rect x={x - w * 1.1} y={roof} width={w * 2.2} height={20} rx={3} fill={mix(wood, '#000', 0.15)} stroke={INK} strokeWidth={LW} />
    </g>
  );
};

/* ----------------------------------------------------------- surface ----------------------------------------------------------- */
/** Welsh valley pit-head, overcast day (or `dusk`): sky, the valley sides with rows of terraced houses, the headframe and
 *  its winding wheel, the engine-house chimney with smoke, the weigh-house. */
export const PitHead: React.FC<{t: number; dusk?: number; wheel?: number}> = ({t, dusk = 0, wheel = 0}) => {
  const sky0 = mix('#AEB8BE', '#6A5E6E', dusk), sky1 = mix('#DCDDD8', '#E4A06A', dusk);
  const hill = (k: number) => mix(mix('#7F8A76', '#4F5A52', k), '#3A3340', dusk * 0.6);
  return (
    <g>
      <defs><linearGradient id="phsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky0} /><stop offset="1" stopColor={sky1} /></linearGradient></defs>
      <rect x={-600} y={-800} width={2300} height={2600} fill="url(#phsky)" />
      {/* clouds */}
      {[[-100, 200, 1.2], [520, 120, 1], [980, 260, 1.4]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x + t * 6} ${y}) scale(${s})`} opacity={0.55}>
          <path d="M-160 40 Q-150 -20 -80 -10 Q-50 -60 20 -30 Q80 -70 130 -10 Q190 0 180 40Z" fill={mix('#EDEDEA', '#F2C9A0', dusk)} />
        </g>
      ))}
      {/* far valley side + terraces */}
      <path d="M-600 820 Q-200 520 200 610 Q600 470 1000 560 Q1400 620 1700 520 L1700 1400 L-600 1400Z" fill={hill(0)} stroke={INK} strokeWidth={LW} />
      {Array.from({length: 4}, (_, r) => Array.from({length: 14}, (_, c) => {
        const x = -500 + c * 160 + r * 40, y = 640 + r * 70 - 40 * Math.sin(c * 0.5 + r);
        return <g key={`${r}-${c}`} opacity={0.9}>
          <rect x={x} y={y} width={150} height={44} fill={mix('#8C8680', '#5A5058', dusk * 0.5)} stroke={INK} strokeWidth={1.6} />
          <path d={`M${x - 4} ${y}L${x + 75} ${y - 20}L${x + 154} ${y}Z`} fill={mix('#4E5560', '#3A3340', dusk)} stroke={INK} strokeWidth={1.6} />
          {[0, 1, 2].map((k) => <rect key={k} x={x + 14 + k * 46} y={y + 12} width={14} height={14} fill={dusk > 0.3 ? '#FFD38A' : '#3C3A38'} />)}
        </g>;
      }))}
      <path d="M-600 1000 Q0 880 500 940 Q1100 1010 1700 900 L1700 1500 L-600 1500Z" fill={hill(0.5)} stroke={INK} strokeWidth={LW} />
      {/* chimney + smoke */}
      <rect x={880} y={430} width={60} height={560} fill={mix('#7A4A38', '#3A2A2A', dusk * 0.5)} stroke={INK} strokeWidth={LW} />
      {Array.from({length: 8}, (_, i) => { const ph = (t * 0.25 + i / 8) % 1; return <circle key={i} cx={910 + ph * 220 + 20 * Math.sin(i)} cy={420 - ph * 320} r={30 + ph * 70} fill={mix('#5E5C5A', '#4A3E44', dusk)} opacity={0.5 * (1 - ph)} />; })}
      {/* headframe (lattice) + wheel */}
      <g transform="translate(250 0)">
        <path d="M60 1000 L170 330 L230 330 L340 1000" fill="none" stroke="#3A332E" strokeWidth={22} strokeLinejoin="round" />
        {Array.from({length: 6}, (_, i) => { const y = 400 + i * 100, k = (y - 330) / 670; return <path key={i} d={`M${170 - 110 * k} ${y}L${230 + 110 * k} ${y}`} stroke="#3A332E" strokeWidth={10} />; })}
        <path d="M130 600 L340 1000 M270 600 L60 1000" stroke="#3A332E" strokeWidth={8} />
        <g transform={`translate(200 300) rotate(${wheel})`}>
          <circle r={110} fill="none" stroke="#2A2522" strokeWidth={16} />
          {Array.from({length: 8}, (_, i) => <path key={i} d="M0 0L0 -105" transform={`rotate(${i * 45})`} stroke="#2A2522" strokeWidth={7} />)}
          <circle r={16} fill="#2A2522" />
        </g>
        <path d="M200 300 L700 420" stroke="#4A4642" strokeWidth={4} opacity={0.8} />
      </g>
      {/* yard ground */}
      <rect x={-600} y={1180} width={2300} height={1200} fill={mix('#4A4540', '#2E2A2C', dusk * 0.5)} stroke={INK} strokeWidth={LW} />
      <path d="M-600 1240 H1700" stroke="#3A3530" strokeWidth={6} />
    </g>
  );
};

/** The colliery weighing machine: an iron platform in the rails, a cast-iron pillar with a STEELYARD beam (a sliding poise
 *  on a graduated arm; the beam floats level when balanced). `beam` = tip angle (deg), `poise` 0..1 along the arm. */
export const WeighMachine: React.FC<{x: number; y: number; beam: number; poise: number; s?: number}> = ({x, y, beam, poise, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-40} y={-6} width={700} height={26} fill="#4A4642" stroke={INK} strokeWidth={LW} />
    <path d="M-40 7 H660" stroke="#6E6A66" strokeWidth={3} />
    <path d="M-150 20 L-130 -470 L-90 -470 L-70 20Z" fill="#3B3734" stroke={INK} strokeWidth={LW} />
    <rect x={-160} y={-500} width={110} height={40} rx={6} fill="#4A4642" stroke={INK} strokeWidth={LW} />
    <g transform={`translate(-110 -500) rotate(${beam})`}>
      <rect x={-60} y={-14} width={420} height={22} rx={4} fill="#5A5652" stroke={INK} strokeWidth={LW} />
      {Array.from({length: 13}, (_, i) => <path key={i} d={`M${i * 28} -14v${i % 2 ? 8 : 14}`} stroke="#D9D4C8" strokeWidth={2.4} />)}
      <rect x={poise * 330 - 14} y={-30} width={34} height={52} rx={5} fill="#7A6A4A" stroke={INK} strokeWidth={LW} />
      <path d="M360 -3 l18 0 l0 30" stroke="#3B3734" strokeWidth={8} fill="none" />
      <circle r={9} fill="#2A2522" />
    </g>
    <path d="M-120 -320 h-10 M-120 -300 h-10" stroke="#3B3734" strokeWidth={4} />
  </g>
);
