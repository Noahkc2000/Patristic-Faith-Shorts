/* ART FOR BAKED PHYSICS (Ultra T16) - the drawings that ride on the baked poses. All in rig units, y down, floor y = 0;
   put them inside a group that places the stage (translate + scale). Nothing here simulates anything: it reads a Bake. */
import React from 'react';
import {Bake, BakedBody, BodyAt, V2, bakeAt, bakeEvents, bakeT, h01, shapePts} from './Bake';
import {BOX, COIN, CUP, JAR_HANDLE, JAR_PROFILE, STONE, TABLE, jarOutline, stoneOutline, stoneTrackY} from './scenes';
import {dustPlume} from '../secondary/ImpactKit';

export const INK = '#1B1611';
export const polyD = (pts: V2[]) => 'M' + pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('L') + 'Z';
const shapesD = (b: BakedBody) => (b.outline ? polyD(b.outline) : b.shapes.map((s) => polyD(shapePts(s, 18))).join(''));

/** soft dust from every hard hit of a bake (and a bigger cloud where something broke) */
export const BakeDust: React.FC<{bake: Bake; t: number; floorY?: number; color?: string; minV?: number; k?: number; only?: (e: {a: string; b: string}) => boolean}> = ({bake, t, floorY = 0, color = '#CDBFA6', minV = 1.4, k = 1, only}) => (
  <g style={{filter: 'blur(5px)'}}>
    {bakeEvents(bake, t, {maxAge: 2.2, minV}).filter((e) => (only ? only(e) : true) && e.y > floorY - 40).map((e, i) =>
      dustPlume({seed: e.f * 3.1 + i, tSince: e.age, x: e.x, groundY: floorY, count: e.kind === 'break' ? 7 : 4, power: Math.min(1.4, e.v / 3.4) * k, size: e.kind === 'break' ? 15 : 12, life: e.kind === 'break' ? 1.2 : 0.9})
        .map((p, j) => <circle key={`${i}_${j}`} cx={p.x} cy={p.y} r={p.r} fill={color} opacity={p.alpha * 0.4} />))}
  </g>
);

/** a soft contact shadow that fades as the thing leaves the floor */
export const FloorShadow: React.FC<{x: number; y: number; w: number; floorY?: number; o?: number}> = ({x, y, w, floorY = 0, o = 0.28}) => {
  const h = Math.max(0, floorY - y), k = 1 / (1 + h / 140);
  return <ellipse cx={x} cy={floorY + 3} rx={w * (0.5 + 0.2 * (1 - k))} ry={Math.max(3, w * 0.09)} fill="#000" opacity={o * k * k} style={{filter: 'blur(4px)'}} />;
};

/* ================= the clay jar ================= */
const JAR = {clay: '#BE7A50', light: '#D9976A', dark: '#8D5234', inner: '#A8643F', slip: '#7C2F22', edge: '#E2A679'};
/** the jar's own picture in its own frame (origin = its middle). `inside` = the plain inner face (for pieces that land
 *  inner side up). No outline: the caller strokes the shape it clips this to. */
const JarPaint: React.FC<{uid: string; inside?: boolean}> = ({uid, inside}) => (
  <g>
    <defs>
      <linearGradient id={`${uid}g`} x1="0" x2="1" y1="0" y2="0" gradientUnits="objectBoundingBox">
        <stop offset="0" stopColor={inside ? '#93573A' : JAR.clay} /><stop offset="0.28" stopColor={inside ? JAR.inner : JAR.light} />
        <stop offset="0.62" stopColor={inside ? JAR.inner : JAR.clay} /><stop offset="1" stopColor={JAR.dark} />
      </linearGradient>
    </defs>
    <rect x={-60} y={-80} width={120} height={160} fill={`url(#${uid}g)`} />
    {!inside && <>
      <rect x={-60} y={-33} width={120} height={4.2} fill={JAR.slip} opacity={0.85} />
      <rect x={-60} y={-25} width={120} height={2.2} fill={JAR.slip} opacity={0.7} />
      <path d={Array.from({length: 9}, (_, i) => `M${-52 + i * 13} -21 l6 7 l6 -7`).join('')} stroke={JAR.slip} strokeWidth={1.6} fill="none" opacity={0.6} />
      <rect x={-60} y={-72} width={120} height={6} fill={JAR.dark} opacity={0.35} />
      <ellipse cx={-16} cy={0} rx={9} ry={34} fill="#FFF" opacity={0.1} />
    </>}
    {inside && Array.from({length: 5}, (_, i) => <rect key={i} x={-60} y={-52 + i * 26} width={120} height={1} fill="#7B4529" opacity={0.22} />)}
  </g>
);
const handleD = JAR_HANDLE.map((s) => polyD(shapePts(s))).join('');

/** the whole jar (before it breaks) */
export const JarWhole: React.FC<{uid?: string}> = ({uid = 'jar'}) => (
  <g>
    <path d="M30 -58 C52 -60 56 -34 44 -28" stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
    <path d="M30 -58 C52 -60 56 -34 44 -28" stroke={JAR.clay} strokeWidth={6.5} fill="none" strokeLinecap="round" />
    <clipPath id={`${uid}c`}><path d={polyD(jarOutline())} /></clipPath>
    <g clipPath={`url(#${uid}c)`}><JarPaint uid={uid} /></g>
    <path d={polyD(jarOutline())} fill="none" stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
    <ellipse cx={0} cy={JAR_PROFILE[0][0] + 1} rx={JAR_PROFILE[0][1] - 1} ry={4.2} fill="#3A2216" stroke={INK} strokeWidth={2.2} />
  </g>
);

/** every piece of a broken jar, each carrying its part of the jar's picture; about half land inner side up */
export const JarSherds: React.FC<{bake: Bake; t: number; uid?: string}> = ({bake, t, uid = 'sh'}) => {
  const pieces = bake.bodies.filter((b) => b.tag === 'sherd').map((b, i) => ({b, i, s: bakeAt(bake, b.id, t)})).filter((q) => q.s.live);
  pieces.sort((p, q) => (p.b.lane ?? 0) - (q.b.lane ?? 0));
  return (
    <g>
      {pieces.map(({b, i, s}) => {
        if (b.id.endsWith('handle')) return (
          <g key={b.id} transform={bakeT(s)}>
            <path d="M-8 -14 C14 -16 18 10 6 16" stroke={INK} strokeWidth={11} fill="none" strokeLinecap="round" />
            <path d="M-8 -14 C14 -16 18 10 6 16" stroke={JAR.clay} strokeWidth={6.5} fill="none" strokeLinecap="round" />
          </g>);
        const inside = h01(i * 5.17 + 2.3) > 0.52, d = shapesD(b), id = `${uid}${i}`;
        return (
          <g key={b.id} transform={bakeT(s)}>
            <path d={d} fill={INK} stroke={INK} strokeWidth={3.4} strokeLinejoin="round" />
            <clipPath id={id}><path d={d} /></clipPath>
            <g clipPath={`url(#${id})`}>
              <g transform={`translate(${-(b.home?.x ?? 0)} ${-(b.home?.y ?? 0)})`}><JarPaint uid={id} inside={inside} /></g>
              {/* the fresh break: a lighter rim just inside the edge */}
              <path d={d} fill="none" stroke={JAR.edge} strokeWidth={2.6} opacity={0.75} />
            </g>
          </g>);
      })}
    </g>
  );
};

/** grit thrown out where something broke: tiny seeded bits that fly, land and STAY (debris never fades away) */
export const Crumbs: React.FC<{bake: Bake; t: number; floorY?: number; n?: number; color?: string; g?: number}> = ({bake, t, floorY = 0, n = 26, color = '#9C5C3A', g = 9.8 * 400}) => (
  <g>
    {bakeEvents(bake, t, {kind: 'break'}).map((e, k) => Array.from({length: n}, (_, i) => {
      const a = (-0.12 - 0.76 * h01(i * 3.3 + k)) * Math.PI, sp = (90 + 520 * h01(i * 7.7 + k + 4) ** 1.6) * Math.min(1.3, e.v / 4);
      const vx = Math.cos(a) * sp * (h01(i * 1.9 + 7) > 0.5 ? 1 : -1) * 1.25, vy = Math.sin(a) * sp, y0 = Math.min(floorY - 2, e.y - 4 - 30 * h01(i + 0.5));
      const tf = (-vy + Math.sqrt(vy * vy + 2 * g * (floorY - y0))) / g, a2 = Math.min(e.age, tf);
      const slide = e.age > tf ? vx * 0.12 * (1 - Math.exp(-(e.age - tf) * 7)) : 0;
      const x = e.x + vx * a2 + slide, y = Math.min(floorY, y0 + vy * a2 + 0.5 * g * a2 * a2) + (i % 3) * 2.5, r = 1.1 + 2.2 * h01(i * 9.9);
      return <rect key={`${k}_${i}`} x={x - r} y={y - r} width={r * 2} height={r * 1.5} fill={i % 4 === 0 ? '#C98B62' : color} stroke={INK} strokeWidth={0.6} transform={`rotate(${(e.age < tf ? e.age * 900 : tf * 900) * (i % 2 ? 1 : -1)} ${x} ${y})`} />;
    }))}
  </g>
);

/* ================= the table and what stood on it ================= */
const WOOD = {top: '#A87848', side: '#8A5F38', dark: '#6B4526', grain: '#74502E'};
export const TableArt: React.FC<{far?: boolean}> = ({far}) => {
  const {w, top, h, legX, legW} = TABLE;
  const leg = (x: number) => <g key={x}><rect x={x - legW / 2} y={-h + top} width={legW} height={h - top} fill={far ? WOOD.dark : WOOD.side} stroke={INK} strokeWidth={3} />
    {!far && <path d={`M${x - 3} ${-h + top + 14} V-12 M${x + 4} ${-h + top + 40} V-60`} stroke={WOOD.grain} strokeWidth={1.3} opacity={0.6} />}</g>;
  return (
    <g>
      <rect x={-legX} y={-97} width={legX * 2} height={10} fill={WOOD.dark} stroke={INK} strokeWidth={2.6} />
      {leg(-legX)}{leg(legX)}
      {!far && <>
        <rect x={-w / 2} y={-h} width={w} height={top} rx={3} fill={WOOD.side} stroke={INK} strokeWidth={3.2} />
        {/* the plank's end grain: growth rings */}
        <path d={`M${-w / 2 + 12} ${-h + 11} q30 -9 62 -1 t70 -2 t40 1 M${-w / 2 + 20} ${-h + 5} q40 -4 80 1 t64 -1`} stroke={WOOD.grain} strokeWidth={1.4} fill="none" opacity={0.7} />
      </>}
    </g>
  );
};
/** how far the table's far end is drawn up and to the right of its near end (it is 1.1 m long, seen a little from above) */
export const TABLE_DEPTH: V2 = [104, -70];
const hull = (pts: V2[]): V2[] => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o: V2, a: V2, b: V2) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: V2[] = [], up: V2[] = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
/** the whole table at a baked pose: far end, the long top between the two ends, near end (the baked body IS the near end) */
export const TableSolid: React.FC<{s: BodyAt}> = ({s}) => {
  const {w, top, h} = TABLE, D = TABLE_DEPTH, th = (s.a * Math.PI) / 180, c = Math.cos(th), sn = Math.sin(th);
  const W = (q: V2): V2 => [s.x + q[0] * c - q[1] * sn, s.y + q[0] * sn + q[1] * c];
  const corners: V2[] = [[-w / 2, -h], [w / 2, -h], [w / 2, -h + top], [-w / 2, -h + top]].map((q) => W(q as V2));
  const slab = hull([...corners, ...corners.map((q) => [q[0] + D[0], q[1] + D[1]] as V2)]);
  // which broad face of the top looks at us: its upper side while it stands, its underside once it is over
  const upper = D[0] * sn - D[1] * c > 0;        // the face whose outward side looks toward the viewer (who stands at the near end, a little above)
  return (
    <g>
      <g transform={`translate(${D[0]} ${D[1]})`}><g transform={bakeT(s)}><TableArt far /></g></g>
      <path d={polyD(slab)} fill={upper ? WOOD.top : WOOD.dark} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" />
      {upper && [0.3, 0.62].map((u) => { const a = W([-w / 2 + w * u, -h]); return <path key={u} d={`M${a[0]} ${a[1]} l${D[0]} ${D[1]}`} stroke={WOOD.grain} strokeWidth={1.5} opacity={0.55} />; })}
      <g transform={bakeT(s)}><TableArt /></g>
    </g>
  );
};
/** a silver coin. We look a little from above, so a coin lying flat is a small oval and a coin on edge is a sliver:
 *  `a` = its baked angle. Drawn 1.8x its true size: a true 25 mm coin is 3 pixels of a phone screen. */
export const CoinArt: React.FC<{a?: number}> = ({a = 0}) => {
  const flat = Math.abs(Math.cos((a * Math.PI) / 180)), rx = COIN.w * 0.9, ry = 1.9 + 3.3 * flat;
  return <g><ellipse rx={rx} ry={ry} fill="#E6E9EC" stroke={INK} strokeWidth={1.5} /><ellipse cx={-rx * 0.25} cy={-ry * 0.3} rx={rx * 0.42} ry={ry * 0.3} fill="#FFF" opacity={0.85} /></g>;
};
export const BoxArt: React.FC = () => (
  <g>
    <rect x={-BOX.w / 2} y={-BOX.h / 2} width={BOX.w} height={BOX.h} rx={2} fill="#7C5230" stroke={INK} strokeWidth={2.8} />
    <path d={`M${-BOX.w / 2} ${-BOX.h / 2 + 9} H${BOX.w / 2}`} stroke={INK} strokeWidth={1.8} />
    <rect x={-BOX.w / 2 + 7} y={-BOX.h / 2} width={5} height={BOX.h} fill="#B08A3E" stroke={INK} strokeWidth={1} /><rect x={BOX.w / 2 - 12} y={-BOX.h / 2} width={5} height={BOX.h} fill="#B08A3E" stroke={INK} strokeWidth={1} />
    <rect x={-4} y={-BOX.h / 2 + 6} width={8} height={8} fill="#C9A227" stroke={INK} strokeWidth={1} />
  </g>
);
export const CupArt: React.FC = () => (
  <g><path d={`M${-CUP.w / 2} ${-CUP.h / 2} H${CUP.w / 2} L${CUP.w * 0.34} ${CUP.h / 2} H${-CUP.w * 0.34} Z`} fill="#B9744C" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
    <path d={`M${-CUP.w / 2 + 3} ${-CUP.h / 2 + 5} H${CUP.w / 2 - 3}`} stroke="#7C2F22" strokeWidth={1.6} /></g>
);

/** the table, the box, the cup and the coins of the tableFlip bake, in depth order. Things in depth lane k (0..3) are
 *  drawn that much nearer: lane 3 at the near end, lane 0 three quarters of the way to the far end. */
export const TableFlipArt: React.FC<{bake: Bake; t: number}> = ({bake, t}) => {
  const P = (id: string) => bakeAt(bake, id, t), D = TABLE_DEPTH;
  const off = (u: number) => `translate(${(D[0] * u).toFixed(1)} ${(D[1] * u).toFixed(1)})`;
  const depthOf = (b: BakedBody) => 0.86 - 0.24 * (b.lane ?? 0);
  const coins = bake.bodies.filter((b) => b.tag === 'coin');
  const coin = (b: BakedBody) => {
    const s = P(b.id), tr = bake.tracks[b.id], tRest = (tr.from + tr.x.length - 1) / bake.fps, age = t - tRest;
    // the last ringing wobble of a coin is far too fast for 30 pictures a second: it is DRAWN (a flattening blur), never sampled
    const ring = s.y > -30 && age > 0 && age < 0.8 ? (1 - age / 0.8) ** 2 : 0;
    return <g key={b.id} transform={off(depthOf(b))}><g transform={bakeT(s)}>{ring > 0.02 && <ellipse cx={0} cy={-1} rx={COIN.w * 0.85} ry={2.5 + 5 * ring} fill="#F1F3F5" opacity={0.55 * ring} />}<CoinArt a={s.a} /></g></g>;
  };
  const tb = P('table'), bx = P('moneybox'), cp = P('cup');
  const onTable = (s: {y: number}) => s.y < -200;
  const sh = (x: number, y: number, w: number) => <path d={`M${x - w / 2} ${y + 4} l${D[0]} ${D[1]} h${w} l${-D[0]} ${-D[1]} Z`} fill="#000" opacity={0.2} style={{filter: 'blur(7px)'}} />;
  const lay = Math.abs(Math.sin((tb.a * Math.PI) / 180));
  return (
    <g>
      {sh(tb.x + 60 * lay, 0, TABLE.w * (1 + 0.5 * lay))}
      {coins.filter((b) => depthOf(b) > 0.5 && !onTable(P(b.id))).map(coin)}
      <TableSolid s={tb} />
      {coins.filter((b) => depthOf(b) > 0.5 && onTable(P(b.id))).map(coin)}
      <g transform={off(0.5)}><FloorShadow x={bx.x} y={bx.y + BOX.h / 2} w={BOX.w} o={0.2} /><g transform={bakeT(bx)}><BoxArt /></g></g>
      <g transform={off(0.38)}><g transform={bakeT(cp)}><CupArt /></g></g>
      {coins.filter((b) => depthOf(b) <= 0.5).map(coin)}
    </g>
  );
};

/* ================= the stone and the tomb ================= */
const ROCK = {face: '#AFA188', lit: '#CDC2AA', shade: '#8E826C', dark: '#6F6553', stone: '#A2957C'};
/** the hillside with the hewn doorway and the track's back wall (draw BEHIND the stone) */
export const TombBack: React.FC<{x0?: number; x1?: number}> = ({x0 = -900, x1 = 1300}) => (
  <g>
    <path d={`M${x0} 40 V-1180 C${x0 + 300} -1250 ${x0 + 520} -1150 ${x0 + 800} -1230 S${x0 + 1400} -1330 ${x0 + 1700} -1260 S${x1 - 100} -1200 ${x1} -1290 V40 Z`} fill={ROCK.face} />
    {/* scrub along the top of the scarp */}
    {Array.from({length: 16}, (_, i) => { const x = x0 + 60 + (x1 - x0 - 120) * (i / 15) + 40 * h01(i * 3.3), y = -1205 - 60 * Math.sin(i * 0.9) - 20 * h01(i); return <g key={`b${i}`}><ellipse cx={x} cy={y} rx={46 + 30 * h01(i * 7)} ry={22 + 12 * h01(i * 2)} fill={i % 3 ? '#6F7F4E' : '#86925C'} /><ellipse cx={x + 12} cy={y - 8} rx={24} ry={12} fill="#93A066" opacity={0.7} /></g>; })}
    {/* bedding of the limestone: long, slightly dipping lines, broken */}
    {Array.from({length: 12}, (_, i) => { const y = -1100 + i * 96 + 20 * h01(i); return <path key={i} d={`M${x0} ${y} C${x0 + 500} ${y - 14} ${x0 + 900} ${y + 16} ${x0 + 1300} ${y - 6} S${x1 - 200} ${y + 12} ${x1} ${y - 4}`} stroke={ROCK.shade} strokeWidth={2.2} fill="none" opacity={0.5} strokeDasharray={`${260 + 160 * h01(i * 3)} ${40 + 70 * h01(i * 5)}`} />; })}
    {/* the hewn, smoothed facade round the door, set back into the rock */}
    <path d={`M${STONE.x0 - 300} 0 V-520 Q${STONE.x0 - 300} -560 ${STONE.x0 - 260} -560 H${STONE.x0 + 760} V0 Z`} fill={ROCK.lit} stroke={ROCK.shade} strokeWidth={4} />
    <path d={`M${STONE.x0 - 300} -520 Q${STONE.x0 - 300} -560 ${STONE.x0 - 260} -560 H${STONE.x0 + 760} v26 H${STONE.x0 - 250} q-26 0 -26 26 V0 h-24 Z`} fill="#000" opacity={0.13} />
    {/* the low doorway: dark, with a cut rebate round it */}
    <path d={`M${STONE.x0 - 150} 0 V-372 H${STONE.x0 + 150} V0 Z`} fill={ROCK.shade} />
    <path d={`M${STONE.x0 - 128} 0 V-350 H${STONE.x0 + 128} V0 Z`} fill="#17120E" />
    <path d={`M${STONE.x0 - 128} 0 V-350 H${STONE.x0 + 128}`} stroke="#000" strokeWidth={5} fill="none" opacity={0.5} />
    {/* tool marks on the facade */}
    {Array.from({length: 46}, (_, i) => { const x = STONE.x0 - 270 + 1010 * h01(i * 2.7), y = -30 - 500 * h01(i * 5.1); return <path key={i} d={`M${x} ${y} l${10 + 8 * h01(i)} ${-5 + 3 * h01(i * 3)}`} stroke={ROCK.shade} strokeWidth={1.6} opacity={0.45} />; })}
  </g>
);
/** the ground and the track's front kerb (draw IN FRONT of the stone's foot: the stone stands in a cut slot) */
export const TombFront: React.FC<{x0?: number; x1?: number}> = ({x0 = -900, x1 = 1300}) => (
  <g>
    <path d={`M${STONE.x0 - 330} ${stoneTrackY(STONE.x0 - 330) + 2} L${STONE.x0 + 800} ${stoneTrackY(STONE.x0 + 800) + 2} v-26 L${STONE.x0 - 330} ${stoneTrackY(STONE.x0 - 330) - 22} Z`} fill={ROCK.lit} stroke={ROCK.dark} strokeWidth={3} />
    <path d={`M${x0} 0 H${x1} V900 H${x0} Z`} fill="#A39479" />
    <path d={`M${x0} 0 H${x1}`} stroke={ROCK.dark} strokeWidth={3} />
    {Array.from({length: 60}, (_, i) => <ellipse key={i} cx={x0 + (x1 - x0) * h01(i * 1.7 + 3)} cy={26 + 560 * h01(i * 4.3) ** 1.4} rx={8 + 16 * h01(i * 7)} ry={3 + 4 * h01(i * 2)} fill={i % 3 ? '#8F8168' : '#B8AB90'} opacity={0.7} />)}
  </g>
);
/** the disc stone's FACE in its own frame (it turns): hand-dressed, flat, with tool marks that show the turning */
export const StoneArt: React.FC = () => (
  <g>
    <path d={polyD(stoneOutline())} fill={ROCK.stone} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <circle r={STONE.r - 30} fill="none" stroke={ROCK.dark} strokeWidth={2.5} opacity={0.4} />
    {Array.from({length: 90}, (_, i) => { const a = h01(i * 3.1) * 6.283, r = 30 + (STONE.r - 50) * Math.sqrt(h01(i * 7.3 + 1)), x = Math.cos(a) * r, y = Math.sin(a) * r, l = 10 + 12 * h01(i * 1.3); return <path key={i} d={`M${x} ${y} l${Math.cos(a + 1.2) * l} ${Math.sin(a + 1.2) * l}`} stroke={i % 4 ? ROCK.dark : '#C9BEA6'} strokeWidth={2} opacity={0.45} strokeLinecap="round" />; })}
    {/* one dark vein, a pale patch and a chipped notch on the rim: the eye follows them round */}
    <path d={`M-150 -120 C-60 -150 20 -40 120 -70 S210 20 226 60`} stroke={ROCK.dark} strokeWidth={5} fill="none" opacity={0.55} />
    <ellipse cx={-70} cy={90} rx={60} ry={34} fill="#C4B89F" opacity={0.5} transform="rotate(-20 -70 90)" />
    <path d={`M${STONE.r - 4} -22 l-22 10 l4 16 l18 6 Z`} fill={ROCK.dark} opacity={0.8} />
    <path d={`M-60 ${STONE.r - 60} q30 16 70 4`} stroke={ROCK.dark} strokeWidth={3} fill="none" opacity={0.45} />
  </g>
);
/** the stone at its baked pose, with light that does NOT turn with it, a contact shadow and grit at its foot */
export const StoneBaked: React.FC<{bake: Bake; t: number}> = ({bake, t}) => {
  const s = bakeAt(bake, 'stone', t), speed = Math.abs(s.vx), foot = stoneTrackY(s.x);
  return (
    <g>
      <ellipse cx={s.x} cy={foot + 2} rx={STONE.r * 0.7} ry={16} fill="#000" opacity={0.3} style={{filter: 'blur(6px)'}} />
      {/* its thickness (0.3 m): the rim seen a little from the side, behind the face */}
      <circle cx={s.x + 30} cy={s.y - 16} r={STONE.r - 2} fill={ROCK.dark} stroke={INK} strokeWidth={5} />
      <g transform={bakeT(s)}><StoneArt /></g>
      {/* light that does NOT turn with the stone: a flat face lit evenly from the upper left, a little darker low down */}
      <g transform={`translate(${s.x} ${s.y})`}>
        <defs><linearGradient id="stoneLit" x1="0.2" y1="0" x2="0.8" y2="1"><stop offset="0" stopColor="#FFF6DD" stopOpacity={0.2} /><stop offset="0.55" stopColor="#FFF6DD" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.2} /></linearGradient></defs>
        <circle r={STONE.r - 3} fill="url(#stoneLit)" />
      </g>
      {/* grit ground out under the foot while it rolls: more with speed, thrown behind it */}
      {speed > 14 && <g style={{filter: 'blur(4px)'}}>{Array.from({length: 7}, (_, i) => { const ph = (t * 2.2 + i / 7) % 1, dir = -Math.sign(s.vx); return <circle key={i} cx={s.x + dir * (20 + 90 * ph) + 14 * h01(i + Math.floor(t * 2.2 + i / 7))} cy={foot - 6 - 26 * ph * (0.5 + h01(i * 3))} r={7 + 16 * ph} fill="#CBBFA7" opacity={0.42 * (1 - ph) * Math.min(1, speed / 90)} />; })}</g>}
    </g>
  );
};
