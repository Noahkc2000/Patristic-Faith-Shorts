/* Prop kit drawings, part 2: bread and the farm, spinning and weaving, writing, the trades, money (Ultra T19). */
import React from 'react';
import {P, INK, K, f, cr, lw, rnd, PotArt, Stick, Cord, Blob, Lines} from './artKit';
import type {Art} from './ArtVessels';

/** an upright drum (a mill stone, a coin, a roll): its base centre at (cx, y0) */
const Drum: React.FC<{cx?: number; y0: number; rx: number; h: number; ry?: number; fill: string; dark: string; top?: string; sw?: number}> = ({cx = 0, y0, rx, h, ry = rx * 0.22, fill, dark, top, sw = 3}) => (
  <g>
    <path d={`M ${f(cx - rx)} ${f(y0 - h)} L ${f(cx - rx)} ${f(y0)} Q ${f(cx)} ${f(y0 + ry * 2)} ${f(cx + rx)} ${f(y0)} L ${f(cx + rx)} ${f(y0 - h)} Z`} fill={fill} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
    <path d={`M ${f(cx + rx * 0.4)} ${f(y0 - h)} L ${f(cx + rx * 0.4)} ${f(y0 + ry * 0.84)} Q ${f(cx + rx * 0.8)} ${f(y0 + ry * 0.5)} ${f(cx + rx)} ${f(y0)} L ${f(cx + rx)} ${f(y0 - h)} Z`} fill={dark} opacity={0.6} />
    <ellipse cx={f(cx)} cy={f(y0 - h)} rx={f(rx)} ry={f(ry)} fill={top ?? fill} stroke={INK} strokeWidth={sw} />
  </g>
);
const fishShape = (x: number, y: number, L: number, a: number, i: number) => (
  <g key={i} transform={`translate(${f(x)} ${f(y)}) rotate(${a})`}>
    <path d={`M ${f(-L / 2)} 0 Q ${f(-L * 0.2)} ${f(-L * 0.2)} ${f(L * 0.3)} ${f(-L * 0.04)} L ${f(L / 2)} ${f(-L * 0.16)} L ${f(L * 0.44)} 0 L ${f(L / 2)} ${f(L * 0.16)} L ${f(L * 0.3)} ${f(L * 0.04)} Q ${f(-L * 0.2)} ${f(L * 0.2)} ${f(-L / 2)} 0 Z`} fill={i % 2 ? K.fish : '#B8C0C2'} stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
    <path d={`M ${f(-L * 0.3)} ${f(-L * 0.11)} Q ${f(-L * 0.24)} 0 ${f(-L * 0.3)} ${f(L * 0.11)}`} fill="none" stroke={K.fishD} strokeWidth={1.4} /><circle cx={f(-L * 0.38)} cy={f(-L * 0.03)} r={1.8} fill={INK} />
  </g>
);

const handMill: Art = (W, H) => {
  const sw = lw(W, H), r = W * 0.44, sh = H * 0.3;
  return (
    <g>
      {/* the cloth and the ring of flour that falls round the rim */}
      <ellipse cx={0} cy={-2} rx={f(W * 0.62)} ry={f(H * 0.17)} fill={K.linenD} stroke={INK} strokeWidth={sw * 0.8} />
      <ellipse cx={0} cy={-4} rx={f(W * 0.53)} ry={f(H * 0.13)} fill="#F0E8D4" opacity={0.9} />
      <Drum y0={-H * 0.08} rx={r} h={sh} fill={K.basalt} dark={K.basaltD} sw={sw} />
      <Drum y0={-H * 0.08 - sh - 2} rx={r * 0.94} h={sh} fill={K.basaltL} dark={K.basaltD} top={K.basalt} sw={sw} />
      {/* the hole the grain is fed into, and the upright handle near the edge */}
      <ellipse cx={0} cy={f(-H * 0.08 - sh * 2 - 2)} rx={f(r * 0.2)} ry={f(r * 0.06)} fill="#1E1A18" />
      <Stick a={[r * 0.68, -H * 0.08 - sh * 2 - 2]} b={[r * 0.68, -H]} w={7} fill={K.woodL} sw={sw * 0.7} />
      <Lines d={`M ${f(-r * 0.7)} ${f(-H * 0.3)} l 6 3 M ${f(-r * 0.3)} ${f(-H * 0.2)} l 7 2 M ${f(-r * 0.5)} ${f(-H * 0.56)} l 6 2 M ${f(-r * 0.1)} ${f(-H * 0.5)} l 6 3`} c="#8A8480" w={2} />
    </g>
  );
};
const mortar: Art = (W, H) => (
  <g>
    <PotArt W={W} H={H} s={{prof: [[0.46, 0], [0.54, 0.1], [0.9, 0.5], [1, 1]], fill: K.basalt, dark: K.basaltD, light: K.basaltL, mouth: '#221E1C'}} />
    <g transform={`translate(${f(W * 0.08)} ${f(-H * 0.8)}) rotate(28)`}><Blob d={`M -6 0 L -8 ${f(-H * 0.9)} Q 0 ${f(-H * 1.06)} 8 ${f(-H * 0.9)} L 7 0 Z`} fill={K.stone} sw={2.8} /><path d={`M 3 -2 L 5 ${f(-H * 0.88)}`} stroke={K.stoneD} strokeWidth={3} opacity={0.6} /></g>
  </g>
);
const breadStack: Art = (W, H) => {
  const th = H / 3.2;
  return (
    <g>
      {[0, 1, 2, 3].map((i) => { const y = -i * th * 0.74, dx = [0, 5, -4, 3][i], w = W * (1 - i * 0.03); return (
        <g key={i} transform={`translate(${dx} ${f(y)})`}>
          <path d={`M ${f(-w / 2)} ${f(-th * 0.5)} Q ${f(-w / 2)} ${f(-th * 1.05)} 0 ${f(-th * 1.1)} Q ${f(w / 2)} ${f(-th * 1.05)} ${f(w / 2)} ${f(-th * 0.5)} Q ${f(w / 2)} 0 0 0 Q ${f(-w / 2)} 0 ${f(-w / 2)} ${f(-th * 0.5)} Z`} fill={K.bread} stroke={INK} strokeWidth={2.8} strokeLinejoin="round" />
          <path d={`M ${f(w * 0.1)} ${f(-th * 0.06)} Q ${f(w * 0.46)} ${f(-th * 0.1)} ${f(w * 0.46)} ${f(-th * 0.56)} Q ${f(w * 0.3)} ${f(-th * 0.3)} ${f(w * 0.1)} ${f(-th * 0.06)} Z`} fill={K.breadD} opacity={0.6} />
          {i === 3 && [[-0.22, -0.84], [0.06, -0.92], [0.24, -0.78], [-0.04, -0.7], [-0.32, -0.66]].map(([u, v], j) => <ellipse key={j} cx={f(w * u)} cy={f(th * v)} rx={4} ry={1.6} fill="#8E6630" opacity={0.75} />)}
        </g>); })}
    </g>
  );
};
const sickle: Art = (W, H) => (
  <g>
    <Blob d={`M ${f(-W * 0.2)} ${f(-H * 0.3)} C ${f(-W * 0.08)} ${f(-H * 0.86)} ${f(W * 0.32)} ${f(-H * 1.1)} ${f(W * 0.5)} ${f(-H * 0.5)} C ${f(W * 0.3)} ${f(-H * 0.86)} ${f(W * 0.02)} ${f(-H * 0.7)} ${f(-W * 0.1)} ${f(-H * 0.2)} Z`} fill={K.iron} sw={2.8} />
    <Lines d={`M ${f(-W * 0.1)} ${f(-H * 0.36)} C ${f(W * 0.0)} ${f(-H * 0.76)} ${f(W * 0.28)} ${f(-H * 0.94)} ${f(W * 0.44)} ${f(-H * 0.62)}`} c={K.ironL} w={2} />
    <Stick a={[-W * 0.48, -H * 0.06]} b={[-W * 0.15, -H * 0.26]} w={9} fill={K.wood} sw={2.4} />
  </g>
);
const winnowingFork: Art = (W, H) => (
  <g>
    {[-0.42, -0.15, 0.15, 0.42].map((u, i) => <Cord key={i} pts={[[0, -H * 0.6], [W * u * 0.5, -H * 0.76], [W * u, -H]]} w={5.4} fill={i > 1 ? K.woodD : K.woodL} sw={2.4} />)}
    <Stick a={[0, 0]} b={[0, -H * 0.62]} w={8.4} fill={K.woodL} sw={2.6} />
    {[0.585, 0.605, 0.625].map((y) => <path key={y} d={`M -8 ${f(-H * y)} L 8 ${f(-H * y - 3)}`} stroke={K.rope} strokeWidth={3.2} strokeLinecap="round" />)}
  </g>
);
const plough: Art = (W, H) => (
  <g>
    {/* the ONE upright handle at the back */}
    <Cord pts={[[-W * 0.34, -14], [-W * 0.4, -H * 0.5], [-W * 0.44, -H * 0.94]]} w={11} fill={K.wood} sw={3.2} />
    <Stick a={[-W * 0.47, -H * 0.94]} b={[-W * 0.4, -H * 0.96]} w={9} fill={K.woodD} sw={2.8} />
    {/* the long pole that goes forward to the yoke */}
    <Cord pts={[[-W * 0.3, -18], [-W * 0.1, -H * 0.3], [W * 0.2, -H * 0.46], [W * 0.5, -H * 0.56]]} w={12} fill={K.woodL} sw={3.2} />
    <Stick a={[-W * 0.22, -H * 0.2]} b={[-W * 0.2, -10]} w={7} fill={K.woodD} sw={2.6} />
    {/* the sole, and the iron tip that only scratches the soil */}
    <Blob d={`M ${f(-W * 0.38)} -22 L ${f(-W * 0.14)} -16 L ${f(-W * 0.11)} -2 L ${f(-W * 0.37)} -2 Z`} fill={K.wood} sw={3.2} />
    <Blob d={`M ${f(-W * 0.15)} -17 L ${f(-W * 0.055)} 4 L ${f(-W * 0.12)} -1 Z`} fill={K.iron} sw={2.8} />
    <path d={`M ${f(W * 0.46)} ${f(-H * 0.5)} L ${f(W * 0.46)} ${f(-H * 0.64)}`} stroke={K.woodD} strokeWidth={6} strokeLinecap="round" />
  </g>
);
const yoke: Art = (W, H) => (
  <g>
    {[-1, 1].map((sd) => <g key={sd}>
      {[0.2, 0.4].map((u) => <Stick key={u} a={[sd * W * u, -H * 0.86]} b={[sd * W * u, -H * 0.12]} w={6} fill={K.woodD} sw={2.4} />)}
      <Cord pts={[[sd * W * 0.2, -H * 0.16], [sd * W * 0.3, 0], [sd * W * 0.4, -H * 0.16]]} w={3.4} fill={K.rope} />
    </g>)}
    <Cord pts={[[-W * 0.5, -H * 0.78], [-W * 0.3, -H * 0.98], [-W * 0.1, -H * 0.8], [0, -H * 0.78], [W * 0.1, -H * 0.8], [W * 0.3, -H * 0.98], [W * 0.5, -H * 0.78]]} w={15} fill={K.woodL} sw={3.4} />
    <ellipse cx={0} cy={f(-H * 0.56)} rx={10} ry={13} fill="none" stroke={INK} strokeWidth={8} /><ellipse cx={0} cy={f(-H * 0.56)} rx={10} ry={13} fill="none" stroke={K.rope} strokeWidth={4} />
  </g>
);
const loom: Art = (W, H) => {
  const n = 11, x0 = -W * 0.36, dx = (W * 0.72) / (n - 1);
  return (
    <g>
      {[-1, 1].map((sd) => <Stick key={sd} a={[sd * W * 0.46, 0]} b={[sd * W * 0.44, -H]} w={12} fill={sd > 0 ? K.woodD : K.wood} sw={3.4} />)}
      {/* warp threads hanging in bunches to the row of clay weights */}
      {Array.from({length: n}).map((_, i) => { const x = x0 + i * dx, sway = Math.sin(i * 1.7) * 2; return (
        <g key={i}>
          {[-5, 0, 5].map((o) => <path key={o} d={`M ${f(x + o)} ${f(-H * 0.6)} L ${f(x + o * 0.3 + sway)} ${f(-H * 0.15)}`} stroke="#A8966E" strokeWidth={2.2} />)}
          <Blob d={`M ${f(x + sway - 9)} ${f(-H * 0.045)} Q ${f(x + sway - 12)} ${f(-H * 0.12)} ${f(x + sway)} ${f(-H * 0.15)} Q ${f(x + sway + 12)} ${f(-H * 0.12)} ${f(x + sway + 9)} ${f(-H * 0.045)} Q ${f(x + sway)} ${f(-H * 0.03)} ${f(x + sway - 9)} ${f(-H * 0.045)} Z`} fill={i % 3 === 1 ? K.clayD : K.clay} sw={2.4} />
          <circle cx={f(x + sway)} cy={f(-H * 0.12)} r={2.2} fill="#3A2018" />
        </g>); })}
      {/* the finished cloth at the TOP (it is woven downward and beaten up) */}
      <Blob d={`M ${f(-W * 0.39)} ${f(-H * 0.93)} L ${f(W * 0.39)} ${f(-H * 0.93)} L ${f(W * 0.39)} ${f(-H * 0.6)} L ${f(-W * 0.39)} ${f(-H * 0.6)} Z`} fill="#C9B48A" sw={2.8} />
      <Lines d={Array.from({length: 9}).map((_, i) => `M ${f(-W * 0.38)} ${f(-H * (0.63 + i * 0.033))} L ${f(W * 0.38)} ${f(-H * (0.63 + i * 0.033))}`).join(' ')} c="#A08A5E" w={1.6} />
      <path d={`M ${f(-W * 0.39)} ${f(-H * 0.72)} L ${f(W * 0.39)} ${f(-H * 0.72)} M ${f(-W * 0.39)} ${f(-H * 0.75)} L ${f(W * 0.39)} ${f(-H * 0.75)}`} stroke={K.red} strokeWidth={3.4} opacity={0.8} />
      {/* the top beam the cloth rolls onto, the heddle rod on its two brackets, the lower rod */}
      <Stick a={[-W * 0.52, -H * 0.94]} b={[W * 0.52, -H * 0.94]} w={15} fill={K.woodL} sw={3.4} />
      <Stick a={[-W * 0.5, -H * 0.47]} b={[W * 0.5, -H * 0.47]} w={8} fill={K.wood} sw={2.8} />
      <Stick a={[-W * 0.47, -H * 0.3]} b={[W * 0.47, -H * 0.3]} w={7} fill={K.woodD} sw={2.6} />
    </g>
  );
};
const spindle: Art = (W, H) => (
  <g>
    <Stick a={[0, 0]} b={[0, -H]} w={3.4} fill={K.woodL} sw={2} />
    <Blob d={`M ${f(-W * 0.34)} ${f(-H * 0.2)} Q ${f(-W * 0.5)} ${f(-H * 0.3)} ${f(-W * 0.12)} ${f(-H * 0.68)} L ${f(W * 0.12)} ${f(-H * 0.68)} Q ${f(W * 0.5)} ${f(-H * 0.3)} ${f(W * 0.34)} ${f(-H * 0.2)} Z`} fill="#D8CDB4" sw={2.2} />
    <Lines d={[0.28, 0.36, 0.44, 0.52, 0.6].map((y) => `M ${f(-W * (0.44 - (y - 0.28) * 0.9))} ${f(-H * y)} L ${f(W * (0.44 - (y - 0.28) * 0.9))} ${f(-H * (y - 0.03))}`).join(' ')} c="#A8997A" w={1.3} />
    <ellipse cx={0} cy={f(-H * 0.14)} rx={f(W * 0.5)} ry={f(W * 0.17)} fill={K.clayD} stroke={INK} strokeWidth={2.2} />
    <path d={`M 0 ${f(-H)} Q ${f(W * 0.4)} ${f(-H * 1.08)} ${f(W * 0.2)} ${f(-H * 1.2)}`} fill="none" stroke="#D8CDB4" strokeWidth={1.8} strokeLinecap="round" />
  </g>
);
/** a rolled leather scroll standing on end: NO wooden rollers (1st century) */
const scroll: Art = (W, H) => {
  const r = W / 2, sw = lw(W, H);
  return (
    <g>
      <Drum y0={-2} rx={r} h={H - 6} ry={r * 0.26} fill={K.parch} dark={K.parchD} top="#EAD9B0" sw={sw} />
      <path d={`M ${f(-r * 0.62)} ${f(-H + 4)} a ${f(r * 0.62)} ${f(r * 0.16)} 0 1 1 ${f(r * 1.1)} ${f(r * 0.04)} a ${f(r * 0.36)} ${f(r * 0.1)} 0 1 1 ${f(-r * 0.66)} ${f(-r * 0.02)}`} fill="none" stroke={K.parchD} strokeWidth={1.6} />
      <path d={`M ${f(r * 0.5)} ${f(-H + 6)} L ${f(r * 0.52)} ${f(-4)}`} stroke={K.parchD} strokeWidth={1.6} opacity={0.8} />
      <path d={`M ${f(-r)} ${f(-H * 0.5)} Q 0 ${f(-H * 0.5 + r * 0.5)} ${f(r)} ${f(-H * 0.5)}`} fill="none" stroke={INK} strokeWidth={6} /><path d={`M ${f(-r)} ${f(-H * 0.5)} Q 0 ${f(-H * 0.5 + r * 0.5)} ${f(r)} ${f(-H * 0.5)}`} fill="none" stroke={K.leather} strokeWidth={3} />
      <path d={`M ${f(-r * 0.2)} ${f(-H * 0.5 + r * 0.44)} l -5 12 M ${f(-r * 0.2)} ${f(-H * 0.5 + r * 0.44)} l 6 11`} stroke={K.leather} strokeWidth={2.6} strokeLinecap="round" />
    </g>
  );
};
const waxTablet: Art = (W, H) => (
  <g transform={`translate(0 ${f(-H * 0.06)})`}>
    <Blob d={`M ${f(-W / 2 + 7)} ${f(-H - 5)} L ${f(W / 2 + 7)} ${f(-H - 5)} L ${f(W / 2 + 7)} -5 L ${f(-W / 2 + 7)} -5 Z`} fill={K.woodD} sw={2.4} />
    <Blob d={`M ${f(-W / 2)} ${f(-H)} L ${f(W / 2)} ${f(-H)} L ${f(W / 2)} 0 L ${f(-W / 2)} 0 Z`} fill={K.woodL} sw={2.6} />
    <rect x={f(-W / 2 + 6)} y={f(-H + 6)} width={f(W - 12)} height={f(H - 12)} fill={K.wax} stroke={K.woodD} strokeWidth={1.6} />
    <Lines d={[0.3, 0.46, 0.62].map((y, i) => `M ${f(-W / 2 + 11)} ${f(-H * y)} L ${f(W / 2 - 12 - i * 9)} ${f(-H * y)}`).join(' ')} c="#B8A88C" w={1.4} o={0.85} />
    {[0.3, 0.7].map((y) => <path key={y} d={`M ${f(-W / 2 - 3)} ${f(-H * y)} L ${f(-W / 2 + 5)} ${f(-H * y)}`} stroke={K.rope} strokeWidth={2.8} strokeLinecap="round" />)}
    <g transform={`translate(${f(W * 0.1)} ${f(H * 0.16)}) rotate(-8)`}><Stick a={[-22, 0]} b={[20, 0]} w={2.6} fill={K.bronze} sw={1.6} /><path d="M 20 -3 L 26 0 L 20 3 Z" fill={K.bronze} stroke={INK} strokeWidth={1.2} /></g>
  </g>
);
const inkwell: Art = (W, H, o) => (
  <g>
    {!o.held && <PotArt W={W} H={H} s={{prof: [[0.7, 0], [1, 0.3], [1, 0.7], [0.5, 0.9], [0.56, 1]], fill: '#6A5A4A', dark: '#4A3E32', light: '#8E7C68', mouth: '#0E0C0A'}} />}
    {/* the reed pen: a cut reed with a split nib, never a feather */}
    <g transform={`translate(${f(W * 0.12)} ${f(-H * 0.6)}) rotate(25)`}>
      <Blob d="M -2.6 -88 L 2.8 -88 L 3 -14 L 0.8 0 L -1 0 L -2.8 -14 Z" fill="#D8C08A" sw={1.8} />
      <path d="M -2.8 -52 Q 0 -50 3 -52" fill="none" stroke="#9C8250" strokeWidth={1.6} /><path d="M 3 -14 L 0.8 0 L -1 0 L -0.4 -9 Z" fill="#2A1C12" />
    </g>
  </g>
);
const letter: Art = (W, H) => (
  <g>
    <Blob d={`M ${f(-W / 2)} ${f(-H)} L ${f(W / 2)} ${f(-H * 0.92)} L ${f(W / 2)} 0 L ${f(-W / 2)} ${f(-H * 0.06)} Z`} fill={K.papyrus} sw={2.2} />
    <Lines d={`M ${f(-W * 0.44)} ${f(-H * 0.66)} L ${f(W * 0.46)} ${f(-H * 0.6)} M ${f(-W * 0.44)} ${f(-H * 0.34)} L ${f(W * 0.46)} ${f(-H * 0.3)}`} c="#B8A46C" w={1.1} />
    <Lines d={`M ${f(-W * 0.4)} ${f(-H * 0.5)} L ${f(-W * 0.12)} ${f(-H * 0.48)} M ${f(W * 0.16)} ${f(-H * 0.46)} L ${f(W * 0.4)} ${f(-H * 0.44)}`} c="#3A2A1E" w={1.5} />
    {[-2.4, 2.4].map((d) => <path key={d} d={`M ${f(d)} ${f(-H - 1.5)} L ${f(d)} 1.5`} stroke={K.ropeD} strokeWidth={2} />)}
    <ellipse cx={0} cy={f(-H * 0.5)} rx={5.4} ry={4.6} fill="#8E5A3A" stroke={INK} strokeWidth={1.6} /><path d={`M -2 ${f(-H * 0.5)} L 2 ${f(-H * 0.5)}`} stroke="#5E3822" strokeWidth={1.2} />
  </g>
);
const adze: Art = (W, H) => (
  <g>
    <Stick a={[W * 0.1, 0]} b={[W * 0.1, -H * 0.94]} w={9} fill={K.woodL} sw={2.6} />
    {/* the head curves over and the blade sits CROSSWISE, like a hoe */}
    <Blob d={`M ${f(W * 0.2)} ${f(-H * 0.9)} Q ${f(W * 0.22)} ${f(-H * 1.0)} ${f(-W * 0.06)} ${f(-H)} Q ${f(-W * 0.42)} ${f(-H * 0.98)} ${f(-W * 0.5)} ${f(-H * 0.76)} L ${f(-W * 0.26)} ${f(-H * 0.76)} Q ${f(-W * 0.2)} ${f(-H * 0.9)} ${f(W * 0.02)} ${f(-H * 0.9)} Z`} fill={K.iron} sw={2.8} />
    <Lines d={`M ${f(-W * 0.44)} ${f(-H * 0.79)} L ${f(-W * 0.3)} ${f(-H * 0.79)}`} c={K.ironL} w={2.2} />
    {[0.86, 0.88].map((y) => <path key={y} d={`M ${f(W * 0.1 - 7)} ${f(-H * y)} L ${f(W * 0.1 + 7)} ${f(-H * y)}`} stroke={K.rope} strokeWidth={2.6} />)}
  </g>
);
const bowSaw: Art = (W, H) => (
  <g>
    {/* the twisted cord and its toggle keep the blade tight */}
    <path d={`M ${f(-W * 0.46)} ${f(-H * 0.92)} L ${f(W * 0.46)} ${f(-H * 0.92)}`} stroke={INK} strokeWidth={6} /><path d={`M ${f(-W * 0.46)} ${f(-H * 0.92)} L ${f(W * 0.46)} ${f(-H * 0.92)}`} stroke={K.rope} strokeWidth={3} strokeDasharray="5 3" />
    <Stick a={[W * 0.04, -H * 0.98]} b={[W * 0.0, -H * 0.46]} w={5} fill={K.woodD} sw={2} />
    {/* the thin blade, teeth DOWN */}
    <path d={`M ${f(-W * 0.46)} ${f(-H * 0.14)} L ${f(W * 0.46)} ${f(-H * 0.14)} L ${f(W * 0.46)} ${f(-H * 0.07)} ${Array.from({length: 23}).map((_, i) => `L ${f(W * 0.46 - (i + 0.5) * W * 0.04)} ${f(-H * 0.01)} L ${f(W * 0.46 - (i + 1) * W * 0.04)} ${f(-H * 0.07)}`).join(' ')} Z`} fill={K.ironL} stroke={INK} strokeWidth={2} strokeLinejoin="round" />
    <Stick a={[-W * 0.42, -H * 0.5]} b={[W * 0.42, -H * 0.5]} w={8} fill={K.wood} sw={2.6} />
    {[-1, 1].map((sd) => <Stick key={sd} a={[sd * W * 0.46, -H * 0.04]} b={[sd * W * 0.46, -H]} w={9} fill={sd > 0 ? K.woodD : K.woodL} sw={2.6} />)}
  </g>
);
const mallet: Art = (W, H) => (
  <g>
    <Stick a={[0, 0]} b={[0, -H * 0.68]} w={8} fill={K.woodL} sw={2.6} />
    <Blob d={`M ${f(-W / 2)} ${f(-H * 0.64)} L ${f(W / 2)} ${f(-H * 0.64)} L ${f(W * 0.46)} ${f(-H)} L ${f(-W * 0.46)} ${f(-H)} Z`} fill={K.wood} sw={3} />
    <path d={`M ${f(W * 0.2)} ${f(-H * 0.64)} L ${f(W / 2)} ${f(-H * 0.64)} L ${f(W * 0.46)} ${f(-H)} L ${f(W * 0.2)} ${f(-H)} Z`} fill={K.woodD} opacity={0.6} />
    <Lines d={`M ${f(-W * 0.3)} ${f(-H * 0.74)} L ${f(W * 0.1)} ${f(-H * 0.74)} M ${f(-W * 0.34)} ${f(-H * 0.86)} L ${f(W * 0.06)} ${f(-H * 0.86)}`} c={K.woodD} w={1.6} />
  </g>
);
const bowDrill: Art = (W, H) => (
  <g>
    <Cord pts={[[-W * 0.5, -H * 0.56], [-W * 0.1, -H * 0.86], [W * 0.5, -H * 0.66]]} w={7} fill={K.woodL} sw={2.4} />
    <path d={`M ${f(-W * 0.5)} ${f(-H * 0.56)} L ${f(W * 0.5)} ${f(-H * 0.66)}`} stroke={K.ropeD} strokeWidth={2.4} />
    <Stick a={[W * 0.12, -H * 0.1]} b={[W * 0.12, -H * 0.92]} w={7} fill={K.wood} sw={2.4} cap="butt" />
    <path d={`M ${f(W * 0.12 - 6)} ${f(-H * 0.6)} L ${f(W * 0.12 + 6)} ${f(-H * 0.64)}`} stroke={K.ropeD} strokeWidth={2.4} />
    <Blob d={`M ${f(W * 0.12 - 2.6)} ${f(-H * 0.1)} L ${f(W * 0.12 + 2.6)} ${f(-H * 0.1)} L ${f(W * 0.12)} 0 Z`} fill={K.iron} sw={1.8} />
    <Blob d={`M ${f(W * 0.12 - 15)} ${f(-H * 0.9)} Q ${f(W * 0.12)} ${f(-H * 1.06)} ${f(W * 0.12 + 15)} ${f(-H * 0.9)} Z`} fill={K.woodD} sw={2.4} />
  </g>
);
const castNet: Art = (W, H) => {
  const top: P[] = [[-W * 0.5, -H * 0.1], [-W * 0.34, -H * 0.62], [-W * 0.1, -H * 0.94], [W * 0.14, -H * 0.8], [W * 0.36, -H * 0.56], [W * 0.5, -H * 0.08]];
  return (
    <g>
      <Blob d={`M ${f(top[0][0])} ${f(top[0][1])} ${cr(top)} Q ${f(W * 0.3)} ${f(H * 0.04)} 0 0 Q ${f(-W * 0.36)} ${f(H * 0.04)} ${f(top[0][0])} ${f(top[0][1])} Z`} fill="#CFC6AE" sw={3} />
      {/* the mesh: crossing lines that follow the heap */}
      <Lines d={Array.from({length: 9}).map((_, i) => { const u = -0.4 + i * 0.1; return `M ${f(W * u)} ${f(-H * 0.06)} Q ${f(W * (u + 0.06))} ${f(-H * 0.4)} ${f(W * (u * 0.5 + 0.12))} ${f(-H * (0.84 - Math.abs(u) * 0.9))}`; }).join(' ')} c="#8E866E" w={1.3} />
      <Lines d={Array.from({length: 9}).map((_, i) => { const u = -0.4 + i * 0.1; return `M ${f(W * u)} ${f(-H * 0.06)} Q ${f(W * (u - 0.06))} ${f(-H * 0.4)} ${f(W * (u * 0.5 - 0.12))} ${f(-H * (0.84 - Math.abs(u) * 0.9))}`; }).join(' ')} c="#8E866E" w={1.3} />
      <Lines d={`M ${f(-W * 0.3)} ${f(-H * 0.5)} Q ${f(-W * 0.06)} ${f(-H * 0.3)} ${f(W * 0.1)} ${f(-H * 0.56)} M ${f(W * 0.04)} ${f(-H * 0.4)} Q ${f(W * 0.24)} ${f(-H * 0.2)} ${f(W * 0.4)} ${f(-H * 0.34)}`} c="#6E6650" w={2.6} o={0.7} />
      {/* the small weights round the rim */}
      {Array.from({length: 11}).map((_, i) => <ellipse key={i} cx={f(-W * 0.44 + i * W * 0.088)} cy={f(-3 - rnd(i) * 5)} rx={4.6} ry={3.6} fill={K.ironD} stroke={INK} strokeWidth={1.6} />)}
      <Cord pts={[[-W * 0.08, -H * 0.9], [-W * 0.3, -H * 1.1], [-W * 0.56, -H * 0.4], [-W * 0.62, -4]]} w={3} fill={K.rope} sw={2} />
    </g>
  );
};
const stoneAnchor: Art = (W, H) => (
  <g>
    <Blob d={`M ${f(-W * 0.4)} 0 Q ${f(-W * 0.54)} ${f(-H * 0.4)} ${f(-W * 0.3)} ${f(-H * 0.9)} Q 0 ${f(-H * 1.04)} ${f(W * 0.3)} ${f(-H * 0.9)} Q ${f(W * 0.54)} ${f(-H * 0.4)} ${f(W * 0.42)} 0 Z`} fill={K.lime} sw={3.4} />
    <path d={`M ${f(W * 0.12)} -2 Q ${f(W * 0.5)} ${f(-H * 0.4)} ${f(W * 0.28)} ${f(-H * 0.88)} Q ${f(W * 0.2)} ${f(-H * 0.5)} ${f(W * 0.12)} -2 Z`} fill={K.limeD} opacity={0.7} />
    <Lines d={`M ${f(-W * 0.3)} ${f(-H * 0.3)} l 10 -6 M ${f(-W * 0.1)} ${f(-H * 0.16)} l 12 -3 M ${f(-W * 0.26)} ${f(-H * 0.56)} l 8 -8`} c={K.limeD} w={2} />
    <ellipse cx={0} cy={f(-H * 0.74)} rx={f(W * 0.11)} ry={f(W * 0.1)} fill="#3A342A" stroke={INK} strokeWidth={2.6} />
    <Cord pts={[[0, -H * 0.72], [-W * 0.2, -H * 0.5], [-W * 0.56, -H * 0.3], [-W * 0.66, -5]]} w={5} fill={K.rope} sw={2.4} />
  </g>
);
const oar: Art = (W, H) => (
  <g>
    <Stick a={[0, 0]} b={[0, -H * 0.74]} w={9} fill={K.woodL} sw={2.8} />
    <Blob d={`M -5 ${f(-H * 0.72)} Q ${f(-W * 0.5)} ${f(-H * 0.8)} ${f(-W * 0.42)} ${f(-H * 0.97)} Q 0 ${f(-H * 1.01)} ${f(W * 0.42)} ${f(-H * 0.97)} Q ${f(W * 0.5)} ${f(-H * 0.8)} 5 ${f(-H * 0.72)} Z`} fill={K.wood} sw={3} />
    <path d={`M ${f(W * 0.1)} ${f(-H * 0.74)} Q ${f(W * 0.44)} ${f(-H * 0.8)} ${f(W * 0.38)} ${f(-H * 0.96)} L ${f(W * 0.1)} ${f(-H * 0.98)} Z`} fill={K.woodD} opacity={0.55} />
    {[0.3, 0.315].map((y) => <path key={y} d={`M -7 ${f(-H * y)} L 7 ${f(-H * y)}`} stroke={K.rope} strokeWidth={3} />)}
  </g>
);
const staff: Art = (W, H) => (
  <g>
    <Cord pts={[[0, 0], [W * 0.06, -H * 0.4], [-W * 0.04, -H * 0.8], [W * 0.1, -H * 0.97], [W * 0.42, -H]]} w={8.6} fill={K.woodL} sw={2.8} />
    <Lines d={`M 2 ${f(-H * 0.2)} l 0 -22 M 3 ${f(-H * 0.55)} l -1 -24`} c={K.woodD} w={1.6} />
    <path d={`M -4 -3 L 4 -3`} stroke={K.woodD} strokeWidth={5} strokeLinecap="round" />
  </g>
);
const rod: Art = (W, H) => (
  <g>
    <Stick a={[0, 0]} b={[0, -H * 0.72]} w={10} fill={K.wood} sw={2.8} />
    <Blob d={`M -6 ${f(-H * 0.66)} Q ${f(-W * 0.56)} ${f(-H * 0.76)} ${f(-W * 0.46)} ${f(-H * 0.92)} Q 0 ${f(-H * 1.06)} ${f(W * 0.46)} ${f(-H * 0.92)} Q ${f(W * 0.56)} ${f(-H * 0.76)} 6 ${f(-H * 0.66)} Z`} fill={K.woodD} sw={3} />
    {[[-0.2, 0.84], [0.16, 0.9], [0.24, 0.78], [-0.06, 0.74]].map(([u, v], i) => <circle key={i} cx={f(W * u)} cy={f(-H * v)} r={3} fill={K.ironD} stroke={INK} strokeWidth={1.2} />)}
    <path d={`M 0 -6 Q -22 -2 -18 20 Q -8 30 0 12`} fill="none" stroke={K.leather} strokeWidth={3} strokeLinecap="round" />
  </g>
);
const sling: Art = (W, H) => (
  <g>
    <Cord pts={[[-W * 0.12, -H * 0.5], [-W * 0.26, -H * 0.9], [-W * 0.4, -H * 0.3], [-W * 0.47, -H * 0.5]]} w={2.8} fill="#6E5A46" sw={1.8} />
    <ellipse cx={f(-W * 0.48)} cy={f(-H * 0.5)} rx={6} ry={5} fill="none" stroke={INK} strokeWidth={5} /><ellipse cx={f(-W * 0.48)} cy={f(-H * 0.5)} rx={6} ry={5} fill="none" stroke="#6E5A46" strokeWidth={2.4} />
    <Cord pts={[[W * 0.12, -H * 0.5], [W * 0.26, -H * 0.1], [W * 0.4, -H * 0.7], [W * 0.48, -H * 0.4]]} w={2.8} fill="#6E5A46" sw={1.8} />
    <circle cx={f(W * 0.49)} cy={f(-H * 0.4)} r={3.6} fill="#6E5A46" stroke={INK} strokeWidth={1.6} />
    <Blob d={`M ${f(-W * 0.13)} ${f(-H * 0.5)} Q 0 ${f(-H * 1.1)} ${f(W * 0.13)} ${f(-H * 0.5)} Q 0 ${f(H * 0.1)} ${f(-W * 0.13)} ${f(-H * 0.5)} Z`} fill="#8C7458" sw={2.2} />
    <Lines d={`M ${f(-W * 0.08)} ${f(-H * 0.5)} L ${f(W * 0.08)} ${f(-H * 0.5)} M ${f(-W * 0.05)} ${f(-H * 0.7)} L ${f(W * 0.05)} ${f(-H * 0.7)} M ${f(-W * 0.05)} ${f(-H * 0.3)} L ${f(W * 0.05)} ${f(-H * 0.3)}`} c="#5E4A38" w={1.3} />
  </g>
);
const shepherdBag: Art = (W, H) => (
  <g>
    <Cord pts={[[-W * 0.36, -H * 0.84], [-W * 0.16, -H * 1.3], [0, -H * 1.5], [W * 0.16, -H * 1.3], [W * 0.36, -H * 0.84]]} w={5} fill={K.leatherD} sw={2.2} />
    <Blob d={`M ${f(-W * 0.44)} ${f(-H * 0.86)} Q ${f(-W * 0.56)} ${f(-H * 0.3)} ${f(-W * 0.3)} ${f(-H * 0.04)} Q 0 ${f(H * 0.04)} ${f(W * 0.3)} ${f(-H * 0.04)} Q ${f(W * 0.56)} ${f(-H * 0.3)} ${f(W * 0.44)} ${f(-H * 0.86)} Z`} fill={K.leather} sw={3} />
    <path d={`M ${f(W * 0.1)} ${f(-H * 0.02)} Q ${f(W * 0.5)} ${f(-H * 0.24)} ${f(W * 0.42)} ${f(-H * 0.84)} L ${f(W * 0.22)} ${f(-H * 0.84)} Q ${f(W * 0.28)} ${f(-H * 0.3)} ${f(W * 0.1)} ${f(-H * 0.02)} Z`} fill={K.leatherD} opacity={0.6} />
    <Blob d={`M ${f(-W * 0.46)} ${f(-H * 0.88)} L ${f(W * 0.46)} ${f(-H * 0.88)} Q ${f(W * 0.3)} ${f(-H * 0.4)} 0 ${f(-H * 0.36)} Q ${f(-W * 0.3)} ${f(-H * 0.4)} ${f(-W * 0.46)} ${f(-H * 0.88)} Z`} fill={K.leatherL} sw={2.8} />
    <path d={`M 0 ${f(-H * 0.4)} L 0 ${f(-H * 0.22)}`} stroke={K.rope} strokeWidth={3} strokeLinecap="round" /><circle cx={0} cy={f(-H * 0.4)} r={3.4} fill={K.woodD} stroke={INK} strokeWidth={1.4} />
  </g>
);
const fishBasket: Art = (W, H) => (
  <g>
    {[[-0.22, -1.02, 58, -8, 0], [0.18, -1.08, 62, 172, 1], [-0.02, -1.24, 56, 6, 2], [0.3, -0.98, 44, -14, 3], [-0.34, -0.94, 42, 186, 4]].map(([u, v, L, a, i]) => fishShape(W * u, H * v, L, a, i))}
    <PotArt W={W} H={H} s={{prof: [[0.72, 0], [0.86, 0.3], [1, 1]], fill: K.reed, dark: K.reedD, light: K.reedL, solid: true, ribs: [0.14, 0.3, 0.46, 0.62, 0.78], handles: [{y0: 0.6, y1: 0.96, out: 0.16, w: 5}]}} />
    <path d={`M ${f(-W / 2)} ${f(-H)} Q 0 ${f(-H + 14)} ${f(W / 2)} ${f(-H)}`} fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" /><path d={`M ${f(-W / 2)} ${f(-H)} Q 0 ${f(-H + 14)} ${f(W / 2)} ${f(-H)}`} fill="none" stroke={K.reedL} strokeWidth={4.4} strokeLinecap="round" />
  </g>
);
/** a small pile, TRUE size: three silver denarii in a stack, one thick Temple shekel, a few tiny dark bronze lepta */
const coins: Art = (W, H) => {
  const coin = (x: number, y: number, r: number, fill: string, dark: string, th: number, key: string) => (
    <g key={key}><path d={`M ${f(x - r)} ${f(y - th)} L ${f(x - r)} ${f(y)} Q ${f(x)} ${f(y + r * 0.5)} ${f(x + r)} ${f(y)} L ${f(x + r)} ${f(y - th)} Z`} fill={dark} stroke={INK} strokeWidth={1.1} strokeLinejoin="round" />
      <ellipse cx={f(x)} cy={f(y - th)} rx={f(r)} ry={f(r * 0.3)} fill={fill} stroke={INK} strokeWidth={1.1} /></g>
  );
  return (
    <g>
      {coin(W * 0.26, -1.4, 5.8, '#C9CDD2', '#8D949C', 1.6, 'sh')}
      {[0, 1, 2].map((i) => coin(-W * 0.2 + (i === 2 ? 1 : 0), -1.2 - i * 1.5, 3.6, '#D4D7DB', '#9AA0A8', 1.2, `d${i}`))}
      {[[0.02, -0.8], [-0.44, -0.6], [0.46, -0.5], [0.08, -0.2]].map(([u, v], i) => coin(W * u, v * 2, 2.6, '#7A5A34', '#553C20', 0.9, `l${i}`))}
    </g>
  );
};
const balance: Art = (W, H, o) => !o.held ? (
  /* put down: the beam lies flat, the two pans rest on the table, the cords lie slack */
  <g>
    {[-1, 1].map((sd) => <g key={sd}>
      {[-0.1, 0.02, 0.12].map((u) => <path key={u} d={`M ${f(sd * W * 0.44)} -5 Q ${f(sd * W * (0.36 + u))} ${f(-14 - u * 30)} ${f(sd * W * 0.3 + W * u)} -7`} fill="none" stroke={K.ropeD} strokeWidth={1.4} />)}
      <ellipse cx={f(sd * W * 0.3)} cy={-5} rx={f(W * 0.16)} ry={5} fill={K.bronze} stroke={INK} strokeWidth={2.2} />
      <ellipse cx={f(sd * W * 0.3)} cy={-6} rx={f(W * 0.11)} ry={2.6} fill={K.bronzeD} opacity={0.7} />
    </g>)}
    <Stick a={[-W * 0.46, -4]} b={[W * 0.46, -6]} w={3.6} fill={K.bronzeL} sw={1.8} />
    <ellipse cx={0} cy={-11} rx={5} ry={4} fill="none" stroke={INK} strokeWidth={4.4} /><ellipse cx={0} cy={-11} rx={5} ry={4} fill="none" stroke={K.bronze} strokeWidth={2} />
  </g>
) : (
  <g>
    {[-1, 1].map((sd) => <g key={sd}>
      {[-0.11, 0, 0.11].map((u) => <path key={u} d={`M ${f(sd * W * 0.44)} ${f(-H * 0.84)} L ${f(sd * W * 0.36 + W * u)} ${f(-H * (sd > 0 ? 0.16 : 0.24))}`} stroke={K.ropeD} strokeWidth={1.4} />)}
      <path d={`M ${f(sd * W * 0.36 - W * 0.15)} ${f(-H * (sd > 0 ? 0.16 : 0.24))} Q ${f(sd * W * 0.36)} ${f(-H * (sd > 0 ? 0.16 : 0.24) + 15)} ${f(sd * W * 0.36 + W * 0.15)} ${f(-H * (sd > 0 ? 0.16 : 0.24))} Z`} fill={K.bronze} stroke={INK} strokeWidth={2.2} strokeLinejoin="round" />
    </g>)}
    <g transform={`rotate(-4 0 ${f(-H * 0.84)})`}><Stick a={[-W * 0.46, -H * 0.84]} b={[W * 0.46, -H * 0.84]} w={3.6} fill={K.bronzeL} sw={1.8} /></g>
    <path d={`M 0 ${f(-H * 0.86)} L 0 ${f(-H * 0.97)}`} stroke={K.bronzeD} strokeWidth={2.4} />
    <ellipse cx={0} cy={f(-H)} rx={5} ry={6} fill="none" stroke={INK} strokeWidth={4.4} /><ellipse cx={0} cy={f(-H)} rx={5} ry={6} fill="none" stroke={K.bronze} strokeWidth={2} />
  </g>
);

export const ART_WORK: Record<string, Art> = {
  handMill, mortar, breadStack, sickle, winnowingFork, plough, yoke, loom, spindle, scroll, waxTablet, inkwell, letter,
  adze, bowSaw, mallet, bowDrill, castNet, stoneAnchor, oar, staff, rod, sling, shepherdBag, fishBasket, coins, balance,
};
