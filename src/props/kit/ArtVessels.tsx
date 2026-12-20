/* Prop kit drawings, part 1: jars, pots, lamps, baskets, sacks, boxes (Ultra T19). Sizes come in from the object cards. */
import React from 'react';
import {P, INK, K, f, cr, lw, rnd, rAt, Pot, PotArt, Stick, Cord, Blob, Lines, Flame} from './artKit';

export type ArtOpts = {t: number; lit?: boolean; seed?: number; /** drawn in a hand: only the part that is carried (the pen without its inkwell) */ held?: boolean};
export type Art = (W: number, H: number, o: ArtOpts) => React.ReactNode;

const pot = (s: Pot): Art => (W, H) => <PotArt W={W} H={H} s={s} />;

/** a woven basket: a turned profile with weave rows and upright stakes */
const woven = (prof: P[], o: {rows?: number; fill?: string; dark?: string; light?: string; handles?: Pot['handles']} = {}): Art => (W, H) => {
  const rows = o.rows ?? 7, h = W / 2, dark = o.dark ?? K.reedD, top = prof[prof.length - 1];
  return (
    <g>
      <PotArt W={W} H={H} s={{prof, fill: o.fill ?? K.reed, dark, light: o.light ?? K.reedL, mouth: '#4A3A22', ribs: Array.from({length: rows}).map((_, i) => 0.08 + (i * 0.8) / rows), handles: o.handles}} />
      {Array.from({length: 9}).map((_, i) => { const u = (i - 4) / 4.6; return <path key={i} d={`M ${f(rAt(prof, 0.04) * h * u)} ${f(-0.04 * H)} Q ${f(rAt(prof, 0.5) * h * u * 1.02)} ${f(-0.5 * H)} ${f(rAt(prof, 0.9) * h * u)} ${f(-0.9 * H)}`} fill="none" stroke={dark} strokeWidth={1.5} opacity={0.55} />; })}
      {/* the thick plaited rim */}
      <path d={`M ${f(-top[0] * h)} ${f(-H)} Q 0 ${f(-H + top[0] * h * 0.3)} ${f(top[0] * h)} ${f(-H)}`} fill="none" stroke={INK} strokeWidth={lw(W, H) * 2.4} strokeLinecap="round" />
      <path d={`M ${f(-top[0] * h)} ${f(-H)} Q 0 ${f(-H + top[0] * h * 0.3)} ${f(top[0] * h)} ${f(-H)}`} fill="none" stroke={o.light ?? K.reedL} strokeWidth={lw(W, H) * 1.1} strokeLinecap="round" />
    </g>
  );
};

/** the Herodian lamp, side view: round body, filling hole, the flared nozzle to the RIGHT with the wick and flame at its tip */
export const lampArt: Art = (W, H, {t, lit, seed = 0}) => {
  const sw = lw(W, H) * 0.9, b = W * 0.64;
  return (
    <g>
      <path d={`M ${f(-W / 2)} ${f(-H * 0.5)} Q ${f(-W / 2)} ${f(-H)} ${f(-W / 2 + b * 0.5)} ${f(-H)} Q ${f(-W / 2 + b)} ${f(-H)} ${f(W * 0.26)} ${f(-H * 0.66)} L ${f(W / 2)} ${f(-H * 0.74)} L ${f(W / 2)} ${f(-H * 0.4)} L ${f(W * 0.22)} ${f(-H * 0.2)} Q ${f(-W / 2 + b * 0.8)} 0 ${f(-W / 2 + b * 0.5)} 0 Q ${f(-W / 2)} 0 ${f(-W / 2)} ${f(-H * 0.5)} Z`} fill={K.buff} stroke={INK} strokeWidth={sw} strokeLinejoin="round" />
      <path d={`M ${f(-W / 2 + b * 0.5)} ${f(-H * 0.06)} Q ${f(W * 0.1)} ${f(-H * 0.08)} ${f(W * 0.46)} ${f(-H * 0.42)} L ${f(W * 0.2)} ${f(-H * 0.3)} Z`} fill={K.buffD} opacity={0.7} />
      <ellipse cx={f(-W / 2 + b * 0.5)} cy={f(-H)} rx={f(b * 0.2)} ry={f(Math.max(1.2, H * 0.1))} fill="#3A2018" stroke={INK} strokeWidth={sw * 0.7} />
      <path d={`M ${f(W * 0.34)} ${f(-H * 0.74)} L ${f(W / 2)} ${f(-H * 0.76)} L ${f(W / 2)} ${f(-H * 0.5)}`} fill="none" stroke={K.soot} strokeWidth={sw * 1.2} opacity={0.6} />
      <path d={`M ${f(W * 0.44)} ${f(-H * 0.74)} L ${f(W * 0.47)} ${f(-H * 0.98)}`} stroke={K.linen} strokeWidth={Math.max(1.4, W * 0.04)} strokeLinecap="round" />
      {lit && <Flame x={W * 0.47} y={-H * 1.0} s={W / 62} t={t} seed={seed} />}
    </g>
  );
};

const lampstandVillage: Art = (W, H, o) => (
  <g>
    <PotArt W={W} H={H * 0.88} s={{prof: [[1, 0], [0.96, 0.05], [0.34, 0.13], [0.24, 0.5], [0.28, 0.84], [0.8, 0.94], [0.86, 1]], fill: K.grey, dark: K.greyD, light: '#B4AC9C', mouth: '#4A4338'}} />
    <g transform={`translate(${f(-W * 0.02)} ${f(-H * 0.875)})`}>{lampArt(36, H * 0.12 < 11 ? 12.8 : 12.8, o)}</g>
  </g>
);
const lampstandBronze: Art = (W, H, o) => {
  const sw = lw(W, H);
  return (
    <g>
      {[-1, 1].map((sd) => <g key={sd}><Stick a={[0, -H * 0.1]} b={[sd * W * 0.46, -3]} w={7} fill={sd > 0 ? K.bronzeD : K.bronze} sw={sw * 0.7} />
        <Blob d={`M ${f(sd * W * 0.46 - 9)} 0 L ${f(sd * W * 0.46 + 9)} 0 L ${f(sd * W * 0.46 + 5)} -8 L ${f(sd * W * 0.46 - 6)} -8 Z`} fill={K.bronzeD} sw={sw * 0.7} /></g>)}
      <Stick a={[0, -H * 0.1]} b={[0, -5]} w={7} fill={K.bronze} sw={sw * 0.7} /><Blob d="M -8 0 L 8 0 L 5 -8 L -5 -8 Z" fill={K.bronze} sw={sw * 0.7} />
      <Stick a={[0, -H * 0.09]} b={[0, -H * 0.93]} w={6.5} fill={K.bronze} sw={sw * 0.7} cap="butt" />
      <path d={`M 2.2 ${f(-H * 0.1)} L 2.2 ${f(-H * 0.92)}`} stroke={K.bronzeD} strokeWidth={2.4} opacity={0.8} />
      {[0.1, 0.5, 0.9].map((y) => <ellipse key={y} cx={0} cy={f(-H * y)} rx={9} ry={5.5} fill={K.bronzeL} stroke={INK} strokeWidth={sw * 0.7} />)}
      <Blob d={`M ${f(-W * 0.2)} ${f(-H * 0.955)} L ${f(W * 0.2)} ${f(-H * 0.955)} L ${f(W * 0.07)} ${f(-H * 0.925)} L ${f(-W * 0.07)} ${f(-H * 0.925)} Z`} fill={K.bronze} sw={sw * 0.8} />
      <ellipse cx={0} cy={f(-H * 0.955)} rx={f(W * 0.2)} ry={4.5} fill={K.bronzeL} stroke={INK} strokeWidth={sw * 0.7} />
      <g transform={`translate(-2 ${f(-H * 0.957)})`}>{lampArt(36, 12.8, o)}</g>
    </g>
  );
};
const stoneMug: Art = (W, H) => (
  <g>
    <Blob d={`M ${f(W * 0.4)} ${f(-H * 0.72)} L ${f(W * 0.72)} ${f(-H * 0.72)} L ${f(W * 0.72)} ${f(-H * 0.4)} L ${f(W * 0.4)} ${f(-H * 0.4)} Z`} fill={K.chalkD} sw={2.6} />
    <ellipse cx={f(W * 0.58)} cy={f(-H * 0.56)} rx={f(W * 0.07)} ry={f(H * 0.07)} fill="#5A5446" />
    <PotArt W={W} H={H} s={{prof: [[0.78, 0], [0.82, 0.5], [0.9, 1]], fill: K.chalk, dark: K.chalkD, light: '#F6F2E6', mouth: '#8E8672'}} />
    <Lines d={[-0.28, -0.08, 0.14, 0.34].map((u) => `M ${f(W * u)} ${f(-H * 0.06)} L ${f(W * u * 1.1)} ${f(-H * 0.92)}`).join(' ')} c={K.chalkD} w={1.6} o={0.9} />
  </g>
);
const alabaster: Art = (W, H) => (
  <g>
    <PotArt W={W} H={H} s={{prof: [[0.56, 0], [0.9, 0.09], [1, 0.32], [0.88, 0.54], [0.42, 0.68], [0.32, 0.88], [0.5, 0.94], [0.5, 1]], fill: '#EFE6D2', dark: '#C9BC9E', light: '#FFFBF0', solid: true}} />
    <Lines d={`M ${f(-W * 0.4)} ${f(-H * 0.2)} Q 0 ${f(-H * 0.27)} ${f(W * 0.42)} ${f(-H * 0.18)} M ${f(-W * 0.44)} ${f(-H * 0.4)} Q 0 ${f(-H * 0.33)} ${f(W * 0.4)} ${f(-H * 0.44)}`} c="#B9A47E" w={1.3} o={0.8} />
    <Blob d={`M ${f(-W * 0.22)} ${f(-H)} L ${f(W * 0.22)} ${f(-H)} L ${f(W * 0.16)} ${f(-H * 1.06)} L ${f(-W * 0.16)} ${f(-H * 1.06)} Z`} fill="#7A5236" sw={2.2} />
  </g>
);
const wineskin: Art = (W, H) => {
  const sw = lw(W, H);
  return (
    <g>
      {/* the tied leg stubs */}
      {[[-0.34, -0.78, -18], [0.26, -0.84, 14], [-0.3, -0.08, 200], [0.3, -0.06, 160]].map(([x, y, a], i) => <g key={i} transform={`translate(${f(W * x)} ${f(H * y)}) rotate(${a})`}><Blob d="M -9 4 L -6 -16 Q 0 -22 6 -16 L 9 4 Z" fill={K.leatherD} sw={sw * 0.8} /><path d="M -7 -8 L 7 -8" stroke={K.rope} strokeWidth={3} /></g>)}
      <Blob d={`M ${f(-W * 0.46)} ${f(-H * 0.34)} Q ${f(-W * 0.5)} ${f(-H * 0.82)} ${f(-W * 0.2)} ${f(-H * 0.86)} Q ${f(W * 0.1)} ${f(-H * 0.96)} ${f(W * 0.36)} ${f(-H * 0.82)} Q ${f(W * 0.5)} ${f(-H * 0.66)} ${f(W * 0.46)} ${f(-H * 0.3)} Q ${f(W * 0.4)} 0 ${f(W * 0.08)} ${f(-H * 0.02)} Q ${f(-W * 0.36)} ${f(H * 0.02)} ${f(-W * 0.46)} ${f(-H * 0.34)} Z`} fill={K.leather} sw={sw} />
      <path d={`M ${f(W * 0.1)} ${f(-H * 0.06)} Q ${f(W * 0.42)} ${f(-H * 0.1)} ${f(W * 0.44)} ${f(-H * 0.4)} Q ${f(W * 0.4)} ${f(-H * 0.7)} ${f(W * 0.2)} ${f(-H * 0.82)} Q ${f(W * 0.34)} ${f(-H * 0.4)} ${f(W * 0.1)} ${f(-H * 0.06)} Z`} fill={K.leatherD} opacity={0.6} />
      <Lines d={`M ${f(-W * 0.36)} ${f(-H * 0.5)} Q ${f(-W * 0.1)} ${f(-H * 0.62)} ${f(W * 0.16)} ${f(-H * 0.56)}`} c={K.leatherL} w={5} o={0.6} />
      {/* the neck = the spout, tied */}
      <g transform={`translate(${f(-W * 0.44)} ${f(-H * 0.6)}) rotate(-52)`}><Blob d="M -10 6 L -8 -26 Q 0 -32 8 -26 L 10 6 Z" fill={K.leather} sw={sw * 0.9} /><path d="M -9 -14 L 9 -14 M -9 -19 L 9 -19" stroke={K.rope} strokeWidth={2.6} /></g>
      <Cord pts={[[-W * 0.36, -H * 0.84], [-W * 0.1, -H * 1.16], [W * 0.2, -H * 0.94]]} w={3.4} fill={K.ropeD} />
    </g>
  );
};
const wellBucket: Art = (W, H) => {
  const sw = lw(W, H), bw = W * 0.74;
  return (
    <g>
      {/* the rope coil lying behind */}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={f(W * 0.3)} cy={f(-8 - i * 7)} rx={f(W * 0.34 - i * 3)} ry={9} fill="none" stroke={INK} strokeWidth={8} />)}
      {[0, 1, 2].map((i) => <ellipse key={i} cx={f(W * 0.3)} cy={f(-8 - i * 7)} rx={f(W * 0.34 - i * 3)} ry={9} fill="none" stroke={i % 2 ? K.rope : K.ropeD} strokeWidth={4.4} />)}
      <g transform={`translate(${f(-W * 0.12)} 0)`}>
        <Blob d={`M ${f(-bw * 0.5)} ${f(-H * 0.7)} Q ${f(-bw * 0.56)} ${f(-H * 0.2)} ${f(-bw * 0.3)} ${f(-H * 0.02)} Q 0 ${f(H * 0.03)} ${f(bw * 0.3)} ${f(-H * 0.02)} Q ${f(bw * 0.56)} ${f(-H * 0.2)} ${f(bw * 0.5)} ${f(-H * 0.7)} Z`} fill={K.leather} sw={sw} />
        <path d={`M ${f(bw * 0.12)} ${f(-H * 0.03)} Q ${f(bw * 0.5)} ${f(-H * 0.16)} ${f(bw * 0.47)} ${f(-H * 0.68)} L ${f(bw * 0.2)} ${f(-H * 0.68)} Z`} fill={K.leatherD} opacity={0.6} />
        <Lines d={`M ${f(-bw * 0.2)} ${f(-H * 0.62)} Q ${f(-bw * 0.26)} ${f(-H * 0.3)} ${f(-bw * 0.12)} ${f(-H * 0.1)} M ${f(bw * 0.06)} ${f(-H * 0.64)} L ${f(bw * 0.04)} ${f(-H * 0.12)}`} c={K.leatherD} w={1.8} />
        <ellipse cx={0} cy={f(-H * 0.7)} rx={f(bw * 0.5)} ry={f(H * 0.07)} fill="#33231A" stroke={INK} strokeWidth={sw * 0.85} />
        {/* the cross-stick that holds the mouth open, and the rope tied to it */}
        <Stick a={[-bw * 0.56, -H * 0.7]} b={[bw * 0.56, -H * 0.7]} w={4.4} fill={K.woodL} sw={2.2} />
        <Cord pts={[[0, -H * 0.7], [W * 0.06, -H * 0.98], [W * 0.3, -H * 0.72], [W * 0.38, -26]]} w={3.6} fill={K.rope} />
      </g>
    </g>
  );
};
const sack: Art = (W, H) => {
  const sw = lw(W, H);
  return (
    <g>
      <Blob d={`M ${f(-W * 0.44)} ${f(-H * 0.1)} Q ${f(-W * 0.54)} ${f(-H * 0.5)} ${f(-W * 0.3)} ${f(-H * 0.8)} L ${f(-W * 0.12)} ${f(-H * 0.86)} L ${f(W * 0.14)} ${f(-H * 0.86)} L ${f(W * 0.32)} ${f(-H * 0.78)} Q ${f(W * 0.54)} ${f(-H * 0.46)} ${f(W * 0.46)} ${f(-H * 0.08)} Q ${f(W * 0.3)} ${f(H * 0.02)} 0 0 Q ${f(-W * 0.34)} ${f(H * 0.02)} ${f(-W * 0.44)} ${f(-H * 0.1)} Z`} fill={K.sack} sw={sw} />
      <path d={`M ${f(W * 0.1)} ${f(-H * 0.02)} Q ${f(W * 0.46)} ${f(-H * 0.1)} ${f(W * 0.46)} ${f(-H * 0.44)} Q ${f(W * 0.4)} ${f(-H * 0.66)} ${f(W * 0.24)} ${f(-H * 0.8)} Q ${f(W * 0.3)} ${f(-H * 0.4)} ${f(W * 0.1)} ${f(-H * 0.02)} Z`} fill={K.sackD} opacity={0.7} />
      <Lines d={`M ${f(-W * 0.3)} ${f(-H * 0.66)} Q ${f(-W * 0.4)} ${f(-H * 0.4)} ${f(-W * 0.3)} ${f(-H * 0.14)} M ${f(-W * 0.06)} ${f(-H * 0.8)} Q ${f(-W * 0.1)} ${f(-H * 0.4)} ${f(-W * 0.02)} ${f(-H * 0.06)}`} c={K.sackL} w={2.4} o={0.7} />
      {/* the gathered neck, tied, with two ears */}
      <Blob d={`M ${f(-W * 0.14)} ${f(-H * 0.85)} Q ${f(-W * 0.3)} ${f(-H * 1.0)} ${f(-W * 0.12)} ${f(-H * 0.99)} L ${f(W * 0.02)} ${f(-H * 0.93)} L ${f(W * 0.18)} ${f(-H * 1.0)} Q ${f(W * 0.3)} ${f(-H * 0.96)} ${f(W * 0.15)} ${f(-H * 0.85)} Z`} fill={K.sackL} sw={sw * 0.9} />
      <path d={`M ${f(-W * 0.15)} ${f(-H * 0.86)} Q 0 ${f(-H * 0.83)} ${f(W * 0.16)} ${f(-H * 0.86)}`} fill="none" stroke={K.rope} strokeWidth={4.4} strokeLinecap="round" />
    </g>
  );
};
const purse: Art = (W, H) => (
  <g>
    <Blob d={`M ${f(-W * 0.44)} ${f(-H * 0.2)} Q ${f(-W * 0.52)} ${f(-H * 0.52)} ${f(-W * 0.16)} ${f(-H * 0.68)} L ${f(W * 0.16)} ${f(-H * 0.68)} Q ${f(W * 0.52)} ${f(-H * 0.52)} ${f(W * 0.44)} ${f(-H * 0.2)} Q ${f(W * 0.3)} ${f(H * 0.02)} 0 0 Q ${f(-W * 0.3)} ${f(H * 0.02)} ${f(-W * 0.44)} ${f(-H * 0.2)} Z`} fill={K.leather} sw={2.6} />
    <path d={`M ${f(W * 0.08)} ${f(-H * 0.03)} Q ${f(W * 0.44)} ${f(-H * 0.14)} ${f(W * 0.4)} ${f(-H * 0.46)} Q ${f(W * 0.26)} ${f(-H * 0.3)} ${f(W * 0.08)} ${f(-H * 0.03)} Z`} fill={K.leatherD} opacity={0.7} />
    <Blob d={`M ${f(-W * 0.18)} ${f(-H * 0.66)} L ${f(-W * 0.3)} ${f(-H)} L ${f(-W * 0.06)} ${f(-H * 0.86)} L ${f(W * 0.1)} ${f(-H)} L ${f(W * 0.3)} ${f(-H * 0.94)} L ${f(W * 0.18)} ${f(-H * 0.66)} Z`} fill={K.leatherL} sw={2.2} />
    <path d={`M ${f(-W * 0.2)} ${f(-H * 0.68)} L ${f(W * 0.2)} ${f(-H * 0.68)}`} stroke={K.rope} strokeWidth={2.8} strokeLinecap="round" />
  </g>
);
const chest: Art = (W, H) => {
  const sw = lw(W, H), lid = H * 0.16, ft = H * 0.07;
  return (
    <g>
      {[-1, 1].map((sd) => <Blob key={sd} d={`M ${f(sd * W * 0.44 - 9)} 0 L ${f(sd * W * 0.44 + 9)} 0 L ${f(sd * W * 0.44 + 9)} ${f(-ft - 4)} L ${f(sd * W * 0.44 - 9)} ${f(-ft - 4)} Z`} fill={K.woodD} sw={sw * 0.8} />)}
      <Blob d={`M ${f(-W / 2)} ${f(-ft)} L ${f(W / 2)} ${f(-ft)} L ${f(W / 2)} ${f(-H + lid)} L ${f(-W / 2)} ${f(-H + lid)} Z`} fill={K.wood} sw={sw} />
      <path d={`M ${f(W * 0.3)} ${f(-ft)} L ${f(W / 2)} ${f(-ft)} L ${f(W / 2)} ${f(-H + lid)} L ${f(W * 0.3)} ${f(-H + lid)} Z`} fill={K.woodD} opacity={0.5} />
      <Lines d={[0.36, 0.62].map((y) => `M ${f(-W / 2 + 4)} ${f(-H * y)} L ${f(W / 2 - 4)} ${f(-H * y)}`).join(' ')} c={K.woodD} w={2} />
      {/* pegged corner battens */}
      {[-1, 1].map((sd) => <g key={sd}><path d={`M ${f(sd * W * 0.42)} ${f(-ft - 2)} L ${f(sd * W * 0.42)} ${f(-H + lid + 2)}`} stroke={K.woodD} strokeWidth={2.2} />{[0.26, 0.5, 0.7].map((y) => <circle key={y} cx={f(sd * W * 0.46)} cy={f(-H * y)} r={2.2} fill={K.woodD} />)}</g>)}
      <Blob d={`M ${f(-W / 2 - 5)} ${f(-H + lid)} L ${f(W / 2 + 5)} ${f(-H + lid)} L ${f(W / 2 + 5)} ${f(-H)} L ${f(-W / 2 - 5)} ${f(-H)} Z`} fill={K.woodL} sw={sw} />
      <path d={`M ${f(W * 0.3)} ${f(-H + lid)} L ${f(W / 2 + 5)} ${f(-H + lid)} L ${f(W / 2 + 5)} ${f(-H)} L ${f(W * 0.3)} ${f(-H)} Z`} fill={K.wood} opacity={0.6} />
      {/* the cord and wooden toggle that close it: no iron lock */}
      <path d={`M 0 ${f(-H + lid * 0.5)} Q -8 ${f(-H + lid + 14)} 0 ${f(-H + lid + 24)} Q 8 ${f(-H + lid + 14)} 0 ${f(-H + lid * 0.5)}`} fill="none" stroke={K.rope} strokeWidth={3} />
      <Stick a={[-9, -H + lid + 24]} b={[9, -H + lid + 24]} w={4} fill={K.woodD} sw={1.8} />
    </g>
  );
};

export const ART_VESSELS: Record<string, Art> = {
  storageJar: pot({prof: [[0.3, 0], [0.78, 0.05], [0.98, 0.2], [1, 0.36], [0.9, 0.58], [0.66, 0.77], [0.42, 0.87], [0.36, 0.94], [0.46, 1]], fill: K.buff, dark: K.buffD, light: K.buffL, ribs: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7], handles: [{y0: 0.7, y1: 0.84, out: 0.3}]}),
  waterJar: pot({prof: [[0.34, 0], [0.8, 0.08], [1, 0.34], [0.94, 0.56], [0.62, 0.75], [0.36, 0.85], [0.33, 0.93], [0.46, 1]], ribs: [0.6], handles: [{y0: 0.66, y1: 0.92, out: 0.46}]}),
  amphora: pot({prof: [[0.12, 0], [0.16, 0.05], [0.56, 0.13], [0.8, 0.3], [0.84, 0.5], [0.78, 0.62], [0.46, 0.7], [0.28, 0.755], [0.26, 0.93], [0.36, 0.985], [0.36, 1]], fill: '#C98A56', dark: '#9E6436', light: '#E4B286', handles: [{y0: 0.685, y1: 0.945, out: 0.56, w: 7}]}),
  cookingPot: pot({prof: [[0.3, 0], [0.76, 0.07], [1, 0.36], [0.97, 0.6], [0.76, 0.81], [0.66, 0.9], [0.74, 1]], fill: K.cook, dark: K.cookD, light: '#A8684A', soot: 0.52, handles: [{y0: 0.76, y1: 0.97, out: 0.26, w: 5}]}),
  jug: pot({prof: [[0.5, 0], [0.9, 0.1], [1, 0.34], [0.86, 0.56], [0.46, 0.74], [0.38, 0.86], [0.52, 1]], handles: [{y0: 0.52, y1: 0.95, out: 0.62, side: 1}]}),
  juglet: pot({prof: [[0.42, 0], [0.9, 0.12], [1, 0.36], [0.8, 0.58], [0.36, 0.73], [0.3, 0.9], [0.48, 1]], handles: [{y0: 0.52, y1: 0.94, out: 0.7, side: 1, w: 3}]}),
  bowl: pot({prof: [[0.34, 0], [0.4, 0.12], [0.8, 0.56], [1, 1]], mouth: '#7A4226'}),
  cup: pot({prof: [[0.6, 0], [0.68, 0.1], [0.92, 0.6], [1, 1]], mouth: '#4A2418'}),
  lamp: lampArt,
  lampstandVillage, lampstandBronze, stoneMug,
  stoneJar: pot({prof: [[0.62, 0], [0.64, 0.035], [0.36, 0.09], [0.3, 0.15], [0.5, 0.21], [0.9, 0.34], [1, 0.6], [0.97, 0.82], [0.86, 0.95], [0.9, 1]], fill: K.chalk, dark: K.chalkD, light: '#F8F4E8', mouth: '#6E6A5C', ribs: [0.035, 0.3, 0.44, 0.76, 0.9]}),
  perfumeFlask: pot({prof: [[0.5, 0], [0.95, 0.1], [1, 0.27], [0.62, 0.45], [0.3, 0.55], [0.26, 0.9], [0.62, 0.97], [0.62, 1]], fill: K.glass, dark: K.glassD, light: '#D6EEE4', mouth: '#4E7A6E'}),
  alabasterFlask: alabaster, wineskin, wellBucket,
  basket: woven([[0.66, 0], [0.82, 0.3], [0.98, 0.86], [1, 1]], {handles: [{y0: 0.78, y1: 0.98, out: 0.22, w: 4}]}),
  hamper: woven([[0.7, 0], [0.98, 0.2], [1, 0.56], [0.9, 0.9], [0.92, 1]], {rows: 9, fill: '#B9A066', dark: '#8C7644', light: '#D8C48C', handles: [{y0: 0.62, y1: 0.9, out: 0.2, w: 6}]}),
  sack, purse, chest,
  scrollJar: pot({prof: [[0.74, 0], [0.9, 0.07], [1, 0.28], [1, 0.66], [0.88, 0.82], [0.72, 0.9]], fill: K.buff, dark: K.buffD, light: K.buffL, lid: 'bowl', ribs: [0.3, 0.62], handles: [{y0: 0.7, y1: 0.82, out: 0.2, w: 4}]}),
};
export {P, INK, K, f, cr, lw, rnd, Stick, Cord, Blob, Lines, Flame};
