// Coal-miner props (OBJECT CARDS in jobs_channel/coal_miner/objects.md). Sizes at 360 rig units ≈ 1 m (the hand ≈ 62 ≈ 17 cm).
// Everything is drawn crisp with the channel's thin ink line; light/dark comes from the scene's lamp mask, not from here.
import React from 'react';
import {INK, mix, shadowOf} from '../rig/style';
import {hash01} from '../engine/presets';

type P = [number, number];
const LW = 3;

/** Safety lamp (Clanny type, common in South Wales c. 1890): brass oil pot, a GLASS ring where the flame sits (light shines
 *  out through it), a wire-gauze chimney above (stops the flame igniting gas outside), brass bonnet, 3 guard pillars and a
 *  hook ring on top. ~25 cm tall (90 units). `blue` 0..1 = the pale blue firedamp CAP above the flame (lengthens with gas).
 *  Origin = the hook ring (where a hand or a prop hook holds it); hangs straight down. */
export const SafetyLamp: React.FC<{x: number; y: number; s?: number; t: number; blue?: number; swing?: number; flame?: number}> = ({x, y, s = 1, t, blue = 0, swing = 0, flame = 1}) => {
  const fl = flame * (1 + 0.06 * Math.sin(t * 23) + 0.04 * Math.sin(t * 37 + 1.3));
  const brass = '#B88A3E', brassD = '#7E5A24';
  return (
    <g transform={`translate(${x} ${y}) rotate(${swing}) scale(${s})`}>
      <circle cx={0} cy={4} r={5} fill="none" stroke={INK} strokeWidth={2.4} />
      <path d="M-10 10 h20 l2 8 h-24z" fill={brass} stroke={INK} strokeWidth={LW * 0.8} />
      {/* gauze chimney */}
      <rect x={-9} y={18} width={18} height={28} fill="#5F625E" stroke={INK} strokeWidth={LW * 0.8} />
      {Array.from({length: 6}, (_, i) => <path key={i} d={`M-9 ${21 + i * 4.5}h18`} stroke="#8D918A" strokeWidth={0.9} />)}
      {Array.from({length: 4}, (_, i) => <path key={'v' + i} d={`M${-6 + i * 4} 18v28`} stroke="#8D918A" strokeWidth={0.9} />)}
      <path d="M-13 46 h26 v4 h-26z" fill={brass} stroke={INK} strokeWidth={LW * 0.8} />
      {/* glass with the flame */}
      <rect x={-11} y={50} width={22} height={20} rx={2} fill="#3B2A18" stroke={INK} strokeWidth={LW * 0.8} />
      <ellipse cx={0} cy={60} rx={11} ry={10} fill="#FFC864" opacity={0.35 * flame} />
      {blue > 0.01 && <path d={`M-3.5 ${64 - 6 * fl} Q0 ${64 - 6 * fl - 12 * blue - 4} 3.5 ${64 - 6 * fl} Z`} fill="#9FC8FF" opacity={0.85 * blue} />}
      <path d={`M-3 66 Q-3.2 ${64 - 3 * fl} 0 ${64 - 7 * fl} Q3.2 ${64 - 3 * fl} 3 66 Z`} fill="#FFE7A0" />
      <path d={`M-1.2 66 Q0 ${64 - 2 * fl} 1.2 66 Z`} fill="#FFFFFF" />
      <path d="M-10 52 v16" stroke="#FFFFFF" strokeWidth={1.4} opacity={0.35} />
      {/* pillars */}
      {[-11, 11].map((px) => <path key={px} d={`M${px} 46v24`} stroke={brassD} strokeWidth={2.2} />)}
      {/* oil pot */}
      <path d="M-13 70 h26 v14 q0 4 -4 4 h-18 q-4 0 -4 -4z" fill={brass} stroke={INK} strokeWidth={LW * 0.8} />
      <path d="M-12 76 h24" stroke={brassD} strokeWidth={1.4} />
      <path d="M-9 73 v12" stroke="#F3D58A" strokeWidth={2} opacity={0.5} />
    </g>
  );
};
/** Where the flame is, relative to the lamp origin (hook), for the light mask. */
export const LAMP_FLAME: P = [0, 62];

/** Miner's pick (South Wales "mandrel"): ash haft ~75 cm, iron head ~45 cm, both ends pointed, slightly curved.
 *  Given the butt (end of the haft) and the head eye (where the head is fitted), in any space. `face` 1/−1 flips the curve. */
export const MinerPick: React.FC<{butt: P; eye: P; s?: number; face?: number}> = ({butt, eye, s = 1, face = 1}) => {
  const dx = eye[0] - butt[0], dy = eye[1] - butt[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy * face, ny = ux * face;
  const hw = 80 * s, w = 9 * s;
  const tipA: P = [eye[0] + nx * hw - ux * 18 * s, eye[1] + ny * hw - uy * 18 * s], tipB: P = [eye[0] - nx * hw - ux * 18 * s, eye[1] - ny * hw - uy * 18 * s];
  const top: P = [eye[0] + ux * 10 * s, eye[1] + uy * 10 * s];
  return (
    <g>
      <path d={`M${butt[0] - nx * w * 0.5} ${butt[1] - ny * w * 0.5} L${eye[0] - nx * w * 0.55} ${eye[1] - ny * w * 0.55} L${eye[0] + nx * w * 0.55} ${eye[1] + ny * w * 0.55} L${butt[0] + nx * w * 0.5} ${butt[1] + ny * w * 0.5}Z`} fill="#9A6E3E" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      <path d={`M${tipA[0]} ${tipA[1]} Q${top[0] + nx * hw * 0.4} ${top[1] + ny * hw * 0.4} ${top[0]} ${top[1]} Q${top[0] - nx * hw * 0.4} ${top[1] - ny * hw * 0.4} ${tipB[0]} ${tipB[1]} Q${eye[0] - nx * hw * 0.35 - ux * 6 * s} ${eye[1] - ny * hw * 0.35 - uy * 6 * s} ${eye[0] - ux * 10 * s} ${eye[1] - uy * 10 * s} Q${eye[0] + nx * hw * 0.35 - ux * 6 * s} ${eye[1] + ny * hw * 0.35 - uy * 6 * s} ${tipA[0]} ${tipA[1]}Z`} fill="#5C6168" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      <path d={`M${tipA[0] * 0.8 + top[0] * 0.2} ${tipA[1] * 0.8 + top[1] * 0.2} Q${top[0] + nx * hw * 0.3} ${top[1] + ny * hw * 0.3} ${top[0]} ${top[1]}`} stroke="#AEB4BA" strokeWidth={2} fill="none" opacity={0.6} />
    </g>
  );
};

/** Coal shovel: ash haft with a D-grip, a broad flat steel blade (~30 cm). From the grip point to the blade tip. `tip` = how
 *  far the blade is turned over (deg, 0 = flat/level carrying), `load` 0..1 = coal heaped on it. */
export const Shovel: React.FC<{grip: P; tip: P; s?: number; load?: number; t?: number; turn?: number}> = ({grip, tip, s = 1, load = 0, turn = 0}) => {
  const dx = tip[0] - grip[0], dy = tip[1] - grip[1], L = Math.hypot(dx, dy) || 1;
  const ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
  const bl = 95 * s, bw = 22 * s * Math.max(0.25, Math.cos(turn * Math.PI / 180));
  const neck: P = [tip[0] - ux * bl, tip[1] - uy * bl];
  const sign = ny < 0 ? 1 : -1;   // blade face toward up
  return (
    <g>
      <path d={`M${grip[0] - nx * 4 * s} ${grip[1] - ny * 4 * s} L${neck[0] - nx * 4.5 * s} ${neck[1] - ny * 4.5 * s} L${neck[0] + nx * 4.5 * s} ${neck[1] + ny * 4.5 * s} L${grip[0] + nx * 4 * s} ${grip[1] + ny * 4 * s}Z`} fill="#A07444" stroke={INK} strokeWidth={LW} />
      <path d={`M${grip[0]} ${grip[1]} m${-ux * 6 * s - nx * 12 * s} ${-uy * 6 * s - ny * 12 * s} l${-ux * 22 * s} ${-uy * 22 * s} l${nx * 24 * s} ${ny * 24 * s} l${ux * 22 * s} ${uy * 22 * s}`} fill="none" stroke={INK} strokeWidth={5 * s} strokeLinejoin="round" />
      <path d={`M${grip[0]} ${grip[1]} m${-ux * 6 * s - nx * 12 * s} ${-uy * 6 * s - ny * 12 * s} l${-ux * 22 * s} ${-uy * 22 * s} l${nx * 24 * s} ${ny * 24 * s} l${ux * 22 * s} ${uy * 22 * s}`} fill="none" stroke="#A07444" strokeWidth={2.4 * s} strokeLinejoin="round" />
      <path d={`M${neck[0] - nx * 5 * s} ${neck[1] - ny * 5 * s} L${tip[0] - nx * bw * sign} ${tip[1] - ny * bw * sign} L${tip[0] + nx * 3 * s} ${tip[1] + ny * 3 * s} L${neck[0] + nx * 3 * s} ${neck[1] + ny * 3 * s}Z`} fill="#6B7077" stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {load > 0.05 && Array.from({length: 7}, (_, i) => {
        const k = 0.2 + i * 0.1, px = neck[0] + (tip[0] - neck[0]) * k - nx * bw * sign * (0.5 + 0.3 * Math.sin(i)), py = neck[1] + (tip[1] - neck[1]) * k - ny * bw * sign * (0.5 + 0.3 * Math.sin(i)) - 6 * s;
        return <circle key={i} cx={px} cy={py} r={(7 + (i % 3) * 2) * s * load} fill="#1C1917" stroke={INK} strokeWidth={1.5} />;
      })}
    </g>
  );
};

/** A heap of coal lumps (seeded), for the floor at the face, the tram top, the palm. `grey` = a few stone lumps mixed in. */
export const CoalHeap: React.FC<{x: number; y: number; w: number; h: number; n?: number; seed?: string; grey?: number; shine?: number}> = ({x, y, w, h, n = 26, seed = 'heap', grey = 0, shine = 1}) => (
  <g>
    <path d={`M${x - w / 2} ${y} Q${x - w * 0.25} ${y - h * 1.1} ${x} ${y - h} Q${x + w * 0.3} ${y - h * 1.05} ${x + w / 2} ${y}Z`} fill="#141210" stroke={INK} strokeWidth={LW} />
    {Array.from({length: n}, (_, i) => {
      const u = hash01(seed, i), v = hash01(seed, i + 99), r = (0.06 + 0.06 * hash01(seed, i + 7)) * w * 0.5;
      const px = x + (u - 0.5) * w * 0.85, top = y - h * (1 - Math.pow((px - x) / (w / 2), 2)) * 0.95;
      const py = top + v * (y - top) * 0.8 + r * 0.4;
      const isStone = hash01(seed, i + 300) < grey;
      const pts = Array.from({length: 5}, (_, k) => { const a = k / 5 * 6.283 + u * 3; const rr = r * (0.75 + 0.35 * hash01(seed, i * 9 + k)); return `${(px + Math.cos(a) * rr).toFixed(1)},${(py + Math.sin(a) * rr * 0.8).toFixed(1)}`; }).join(' ');
      return (
        <g key={i}>
          <polygon points={pts} fill={isStone ? '#8B8A86' : '#1E1B19'} stroke={INK} strokeWidth={1.4} strokeLinejoin="round" />
          {!isStone && <path d={`M${px - r * 0.4} ${py - r * 0.3} l${r * 0.5} ${-r * 0.25}`} stroke="#C9D2DC" strokeWidth={1.6} opacity={0.5 * shine} strokeLinecap="round" />}
        </g>
      );
    })}
  </g>
);

/** Coal tram / "dram" (side view): oak box with iron straps, four small cast-iron wheels on the rails, a coupling hook.
 *  ~1.5 m long, ~0.9 m high above the rail. x = back end (left), y = rail top. `roll` = wheel turn (deg). `chalk` = the
 *  hewer's tally number chalked on the side (how a hewer got credit for his tram). `heap` 0..1 = coal heaped on top. */
export const Tram: React.FC<{x: number; y: number; s?: number; roll?: number; chalk?: string; heap?: number; seed?: string; grey?: number; dir?: 1 | -1; strike?: number}> = ({x, y, s = 1, roll = 0, chalk, heap = 1, seed = 'tram', grey = 0, dir = 1, strike = 0}) => {
  const L = 520, H = 290, wr = 48, wy = -wr;
  const box = '#6B4A2E';
  return (
    <g transform={`translate(${x} ${y}) scale(${s * dir} ${s})`}>
      {heap > 0.02 && <CoalHeap x={L / 2} y={-H + 6} w={L * 0.96} h={95 * heap} n={34} seed={seed} grey={grey} />}
      <path d={`M0 ${-H} L${L} ${-H} L${L - 14} ${-wr * 1.3} L14 ${-wr * 1.3}Z`} fill={box} stroke={INK} strokeWidth={LW} strokeLinejoin="round" />
      {[0.33, 0.66].map((k) => <path key={k} d={`M${7 + k * 2} ${-H + k * (H - wr * 1.3)}H${L - 7 - k * 2}`} stroke={shadowOf(box, 0.5)} strokeWidth={2.2} />)}
      {[0.06, 0.5, 0.94].map((k) => <path key={k} d={`M${k * L} ${-H}V${-wr * 1.3}`} stroke="#3A332E" strokeWidth={10} />)}
      {[0.06, 0.5, 0.94].map((k) => [0.15, 0.85].map((j) => <circle key={`${k}${j}`} cx={k * L} cy={-H + j * (H - wr * 1.3)} r={2.6} fill="#8A8680" />))}
      <path d={`M0 ${-H}H${L}`} stroke="#3A332E" strokeWidth={8} />
      <path d={`M${L} ${-wr * 1.6} h22 v10 h-22`} fill="#3A332E" stroke={INK} strokeWidth={2} />
      {chalk && (
        <g transform={`translate(${L * 0.26} ${-H * 0.52}) scale(${dir} 1)`}>
          <text x={0} y={0} fontFamily="Patrick Hand, Fredoka" fontSize={92} fill="#F2F0EA" opacity={0.92} textAnchor="middle" dominantBaseline="middle" style={{fontWeight: 700}}>{chalk}</text>
          {strike > 0 && <path d={`M-70 26 L${-70 + 150 * Math.min(1, strike)} -30`} stroke="#F2F0EA" strokeWidth={10} strokeLinecap="round" />}
        </g>
      )}
      {[0.2, 0.8].map((k) => (
        <g key={k} transform={`translate(${k * L} ${wy}) rotate(${roll})`}>
          <circle r={wr} fill="#3D3936" stroke={INK} strokeWidth={LW} />
          <circle r={wr * 0.62} fill="#4E4945" stroke={INK} strokeWidth={1.6} />
          {[0, 60, 120].map((a) => <path key={a} d={`M${-wr * 0.6} 0H${wr * 0.6}`} transform={`rotate(${a})`} stroke={INK} strokeWidth={4} />)}
          <circle r={7} fill="#8A8680" stroke={INK} strokeWidth={1.4} />
        </g>
      ))}
    </g>
  );
};

/** Rails on sleepers in a mine roadway (side view strip). */
export const Rails: React.FC<{x0: number; x1: number; y: number; s?: number; offset?: number}> = ({x0, x1, y, s = 1, offset = 0}) => {
  const gap = 150 * s, start = Math.floor((x0 - offset) / gap) * gap + offset;
  const n = Math.ceil((x1 - start) / gap) + 1;
  return (
    <g>
      {Array.from({length: n}, (_, i) => <rect key={i} x={start + i * gap} y={y + 4 * s} width={60 * s} height={16 * s} rx={3} fill="#4A3826" stroke={INK} strokeWidth={2} />)}
      <rect x={x0} y={y - 6 * s} width={x1 - x0} height={10 * s} fill="#6E6C69" stroke={INK} strokeWidth={2} />
      <path d={`M${x0} ${y - 5 * s}H${x1}`} stroke="#B9BCC0" strokeWidth={2} opacity={0.6} />
    </g>
  );
};

/** One timber "set" (South Wales: two legs + a collar across the top, with a cap-piece/lid against the roof). Seen from the
 *  roadway (front) or, with side=true, as a single leg + collar end in a side cutaway. Wood with bark, split ends, wedges. */
export const TimberSet: React.FC<{x: number; floor: number; roof: number; w?: number; s?: number; side?: boolean; seed?: string; creak?: number}> = ({x, floor, roof, w = 520, s = 1, side = false, seed = 't', creak = 0}) => {
  const wood = mix('#7A5634', '#5C4128', hash01(seed, 1)), lw = 34 * s, sh = creak * Math.sin(creak * 40) * 1.5;
  if (side) return (
    <g transform={`translate(${sh} 0)`}>
      <rect x={x - lw / 2} y={roof + lw * 0.8} width={lw} height={floor - roof - lw * 0.8} fill={wood} stroke={INK} strokeWidth={LW} />
      <path d={`M${x - lw * 0.15} ${roof + lw * 1.2}V${floor - 10}`} stroke={shadowOf(wood, 0.5)} strokeWidth={3} opacity={0.7} />
      <rect x={x - lw * 1.4} y={roof} width={lw * 2.8} height={lw * 0.8} rx={4} fill={mix(wood, '#2A2018', 0.2)} stroke={INK} strokeWidth={LW} />
      <path d={`M${x - lw * 1.4} ${roof + lw * 0.8} l${lw * 0.5} ${lw * 0.35} l${lw * 0.3} ${-lw * 0.35}`} fill="#9B7A52" stroke={INK} strokeWidth={2} />
    </g>
  );
  const half = w / 2;
  return (
    <g transform={`translate(${sh} 0)`}>
      <path d={`M${x - half} ${floor} L${x - half + 22 * s} ${roof + lw} L${x - half + 22 * s + lw} ${roof + lw} L${x - half + lw} ${floor}Z`} fill={wood} stroke={INK} strokeWidth={LW} />
      <path d={`M${x + half} ${floor} L${x + half - 22 * s} ${roof + lw} L${x + half - 22 * s - lw} ${roof + lw} L${x + half - lw} ${floor}Z`} fill={wood} stroke={INK} strokeWidth={LW} />
      <rect x={x - half - 10 * s} y={roof} width={w + 20 * s} height={lw} rx={5} fill={mix(wood, '#2A2018', 0.15)} stroke={INK} strokeWidth={LW} />
      <path d={`M${x - half} ${roof + lw * 0.5}H${x + half}`} stroke={shadowOf(wood, 0.5)} strokeWidth={2.4} opacity={0.6} />
    </g>
  );
};

/** Coal seam wall texture (a cutaway band): bright cleat lines, layered "bands", a few shiny faces. */
export const SeamWall: React.FC<{x0: number; x1: number; y0: number; y1: number; seed?: string; rock?: boolean}> = ({x0, x1, y0, y1, seed = 'seam', rock = false}) => {
  const base = rock ? '#5A534B' : '#1B1917';
  return (
    <g>
      <rect x={x0} y={y0} width={x1 - x0} height={y1 - y0} fill={base} />
      {Array.from({length: 7}, (_, i) => { const yy = y0 + (y1 - y0) * (0.1 + i * 0.13 + 0.03 * hash01(seed, i)); return <path key={i} d={`M${x0} ${yy} Q${(x0 + x1) / 2} ${yy + 10 * (hash01(seed, i + 5) - 0.5)} ${x1} ${yy}`} stroke={rock ? '#6E665C' : '#2C2926'} strokeWidth={3 + 3 * hash01(seed, i + 9)} fill="none" />; })}
      {Array.from({length: Math.round((x1 - x0) / 70)}, (_, i) => { const xx = x0 + i * 70 + 30 * hash01(seed, i + 40); return <path key={'c' + i} d={`M${xx} ${y0 + 10} l${6 * (hash01(seed, i) - 0.5)} ${(y1 - y0) * (0.3 + 0.5 * hash01(seed, i + 3))}`} stroke={rock ? '#4A443D' : '#34312D'} strokeWidth={2} />; })}
      {!rock && Array.from({length: Math.round((x1 - x0) / 90)}, (_, i) => { const xx = x0 + i * 90 + 40 * hash01(seed, i + 70), yy = y0 + (y1 - y0) * hash01(seed, i + 80); return <path key={'g' + i} d={`M${xx} ${yy} l14 -6 l6 10z`} fill="#4A5058" opacity={0.7} />; })}
    </g>
  );
};
