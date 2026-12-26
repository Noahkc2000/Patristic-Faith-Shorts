/* WORLD FX (stage 6, 2026-12-26): the DRAWINGS for the object physics of src/engine/physics/WorldMotion.ts.
   Opt-in, a new file, used by no finished video. SVG, in rig units (400 = 1 m) scaled by `k` px per unit: inside a 3D set
   give `k` the scale of the Char3 the thing belongs to, so it is the right size beside the people.

     <RisingFire x y k t w h />        a fire whose tongues are born at the base, rise, neck and break off at the tip
     <LampFlame x y k t />             one small flame at a wick: pointed, nearly still
     <PourArt now k color />           a poured stream from pourAt(): tapered, beads below, drops before and after
     <SplashArt .../>                  where the stream lands: a first small crown, then rings and hopping drops while it runs
     <LiquidTop cx y rx color />       the surface in a vessel's mouth, at the level from fillAt()
     <Hang pivot now k>thing</Hang>    a thing on a cord, at the angle from swingAt()
     <ContactShade x y w now k />      the shadow under a thing being set down: it closes to the thing as it lands
     <SmokeArt x y k puffs />          smoke puffs from smokeAt()

   Colours: a fire is palest at its foot and reddest at its tips; smoke is a warm grey, never black; water is never a
   flat blue slab. No blur filters (they are slow to render and smear at phone size), no Math.random. */
import React from 'react';
import {waterSplash} from '../secondary/ImpactKit';
import {fireTongues, hash01, lampFlameAt, type FireOpts, type PourNow, type Puff, type SetDownNow, type SwingNow} from '../physics/WorldMotion';

const f = (n: number) => Math.round(n * 10) / 10;
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));

/* ------------------------------------------------------------------------------------------------ fire */
export const FIRE_COLORS = {edge: '#C8421A', outer: '#EE6A1E', mid: '#FF9D2A', inner: '#FFD257', core: '#FFF4C4'};
/** one tongue as a closed path: a pointed teardrop standing on its foot, pinched in under the tip when `neck` > 0 */
const tonguePath = (x: number, half: number, h: number, lean: number, neck: number, s = 1): string => {
  // the belly swings one way and the tip curls back the other: an S, never a spearhead
  // a round belly low down, a waist, then a tip that curls to one side: the belly swings one way and the tip the other (an S, never a spearhead)
  // (checker's repair: a short tongue may lean only a sixth of its height, or its tip folds over itself into a thin hair)
  const hw = half * s, hh = h * s, pin = 0.5 * (1 - 0.42 * neck), tx = x + clamp(lean * s * 1.7, -hh * 0.17, hh * 0.17), belly = clamp(-lean * s * 0.9, -hh * 0.1, hh * 0.1);
  return `M ${f(x - hw * 0.9)} 0 C ${f(x - hw * 1.75 + belly * 0.5)} ${f(-hh * 0.2)} ${f(x - hw * 1.2 + belly)} ${f(-hh * 0.5)} ${f(x - hw * pin + belly * 0.8)} ${f(-hh * 0.66)}`
    + ` C ${f(x - hw * pin * 0.5 + belly * 0.4)} ${f(-hh * 0.8)} ${f(tx - hw * 0.1)} ${f(-hh * 0.9)} ${f(tx)} ${f(-hh)}`
    + ` C ${f(tx + hw * 0.16)} ${f(-hh * 0.84)} ${f(x + hw * pin * 0.9 + belly * 0.6)} ${f(-hh * 0.7)} ${f(x + hw * pin + belly * 0.8)} ${f(-hh * 0.56)}`
    + ` C ${f(x + hw * 1.3 + belly)} ${f(-hh * 0.42)} ${f(x + hw * 1.75 + belly * 0.5)} ${f(-hh * 0.16)} ${f(x + hw * 0.9)} 0 Z`;
};
/** a broken-off piece: a thin curved sliver, pointed above and below (never a round drop) */
const lickPath = (x: number, y: number, w: number, h: number, curl: number): string =>
  `M ${f(x + curl)} ${f(-y - h)} C ${f(x + w * 0.9 + curl * 0.4)} ${f(-y - h * 0.62)} ${f(x + w * 0.7 - curl * 0.3)} ${f(-y - h * 0.24)} ${f(x - curl * 0.4)} ${f(-y)}`
  + ` C ${f(x - w * 0.5 - curl * 0.2)} ${f(-y - h * 0.3)} ${f(x - w * 0.36 + curl * 0.5)} ${f(-y - h * 0.66)} ${f(x + curl)} ${f(-y - h)} Z`;
/** The bed a fire stands on: a row of lumpy coals with charred logs lying across them. The coals breathe slowly (no two together). */
const FuelBed: React.FC<{w: number; h: number; t: number; seed: number}> = ({w, h, t, seed}) => {
  const n = Math.max(7, Math.round(w / 34)), r = (k: number) => hash01(seed * 11.3 + k);
  const coal = (i: number, row: number) => {
    const x = (-0.5 + (i + 0.5) / n) * w * (row ? 1.02 : 0.92), s = (w / n) * (0.62 + 0.3 * r(i + row * 50)), y = row ? 4 + 5 * r(i + 90) : -s * 0.42, hot = 0.5 + 0.5 * Math.sin(t * (0.9 + r(i) * 0.8) + r(i + 30) * 6.28);
    const P = Array.from({length: 7}).map((_, j) => { const a = (j / 7) * 6.283 + r(i * 7 + j) * 0.5, q = s * (0.82 + 0.3 * r(i * 5 + j + row * 9)); return `${f(x + Math.cos(a) * q)} ${f(y + Math.sin(a) * q * 0.66)}`; });
    return <g key={`${row}${i}`}><path d={`M ${P.join(' L ')} Z`} fill={(i + row) % 3 === 0 ? '#3A1C12' : '#6A2412'} stroke="#1E0E08" strokeWidth={f(Math.max(1.5, w * 0.006))} strokeLinejoin="round" />
      <path d={`M ${f(x - s * 0.5)} ${f(y - s * 0.1)} L ${f(x - s * 0.1)} ${f(y + s * 0.16)} L ${f(x + s * 0.46)} ${f(y - s * 0.12)}`} fill="none" stroke={hot > 0.5 ? '#FFB040' : '#F0641E'} strokeWidth={f(s * 0.16)} strokeLinecap="round" strokeLinejoin="round" opacity={f(0.55 + 0.45 * hot)} /></g>;
  };
  const th = Math.min(h * 0.07, w * 0.075);
  const log = (x: number, y: number, len: number, deg: number, key: string) => (
    <g key={key} transform={`translate(${f(x)} ${f(y)}) rotate(${f(deg)})`}>
      <path d={`M ${f(-len / 2)} ${f(-th / 2)} L ${f(-len * 0.1)} ${f(-th * 0.58)} L ${f(len / 2)} ${f(-th * 0.42)} L ${f(len / 2)} ${f(th * 0.5)} L ${f(len * 0.12)} ${f(th * 0.6)} L ${f(-len / 2)} ${f(th * 0.46)} Z`} fill="#3E2417" stroke="#1E0E08" strokeWidth={f(Math.max(2, w * 0.008))} strokeLinejoin="round" />
      <path d={`M ${f(-len * 0.36)} ${f(-th * 0.05)} L ${f(-len * 0.16)} ${f(th * 0.12)} M ${f(len * 0.02)} ${f(-th * 0.12)} L ${f(len * 0.26)} ${f(th * 0.06)}`} stroke="#E8601E" strokeWidth={f(th * 0.14)} strokeLinecap="round" fill="none" />
      <ellipse cx={f(len / 2)} cy={f(th * 0.04)} rx={f(th * 0.24)} ry={f(th * 0.46)} fill="#7A4A2A" stroke="#1E0E08" strokeWidth={f(Math.max(1.5, w * 0.006))} />
    </g>
  );
  return (
    <g>
      {Array.from({length: n}).map((_, i) => coal(i, 0))}
      {log(-w * 0.2, -th * 0.9, w * 0.52, -9, 'a')}{log(w * 0.21, -th * 0.7, w * 0.5, 8, 'b')}
      {Array.from({length: n + 1}).map((_, i) => coal(i, 1))}
    </g>
  );
};
export type RisingFireProps = FireOpts & {
  /** px: the middle of the fire's foot */ x: number; y: number; /** px per unit */ k?: number; t: number;
  /** a soft glow behind it (off when the scene lights the wall itself) */ glow?: boolean;
  /** rising sparks */ sparks?: number; id?: string; o?: number;
  /** what burns: 'logs' = charred logs with glowing coals in front of the foot (a hearth, a furnace mouth). Without it the foot is a
   *  flat cut: right only when something in front hides it (a torch head, a wall, a pot) */ fuel?: 'logs';
};
/** A fire that RISES. Give it the real width and height of the burning thing in units (a torch head 36 x 90, a hearth
 *  240 x 300, a furnace mouth 520 x 640). The foot stays where it is; everything above it travels up. */
export const RisingFire: React.FC<RisingFireProps> = ({x, y, k = 1, t, glow = true, sparks = 0, id = 'rf', o = 1, fuel, ...fo}) => {
  const F = fireTongues(t, fo), W = fo.w, H = fo.h, seed = fo.seed ?? 1, C = FIRE_COLORS;
  const layer = (s: number, sw: number) => F.tongues.map((g, i) => <path key={i} d={tonguePath(g.x, g.half * sw, g.h, g.lean, g.neck, s)} />);
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${k.toFixed(4)})`} opacity={o}>
      {glow && <>
        <defs><radialGradient id={`${id}-g`}><stop offset="0" stopColor="#FFC060" stopOpacity={0.55 * F.glow} /><stop offset="0.6" stopColor="#FF8A30" stopOpacity={0.18 * F.glow} /><stop offset="1" stopColor="#FF8A30" stopOpacity="0" /></radialGradient></defs>
        <ellipse cx={0} cy={f(-H * 0.42)} rx={f(W * 1.25)} ry={f(H * 1.0)} fill={`url(#${id}-g)`} style={{mixBlendMode: 'screen'}} />
      </>}
      {/* the pieces that broke off: reddest, drawn first so the standing tongues are in front */}
      {F.tongues.map((g, i) => g.lick && <path key={`l${i}`} d={lickPath(g.lick.x, g.lick.y, g.lick.w, g.lick.h, g.lean * 0.6)} fill={g.lick.o > 0.6 ? C.outer : C.edge} opacity={f(clamp(g.lick.o * 1.2))} />)}
      <g fill={C.edge}>{layer(1.05, 1.1)}</g>
      <g fill={C.outer}>{layer(1, 1)}</g>
      <g fill={C.mid}>{layer(0.74, 0.74)}</g>
      <g fill={C.inner}>{layer(0.5, 0.52)}</g>
      <g fill={C.core}>{layer(0.26, 0.3)}</g>
      {/* the bed the tongues stand on: one pale band, so there is never a gap at the foot */}
      <path d={`M ${f(-W * 0.47)} 0 Q ${f(-W * 0.44)} ${f(-H * 0.1)} 0 ${f(-H * 0.12)} Q ${f(W * 0.44)} ${f(-H * 0.1)} ${f(W * 0.47)} 0 Z`} fill={C.inner} />
      <path d={`M ${f(-W * 0.3)} 0 Q ${f(-W * 0.26)} ${f(-H * 0.05)} 0 ${f(-H * 0.06)} Q ${f(W * 0.26)} ${f(-H * 0.05)} ${f(W * 0.3)} 0 Z`} fill={C.core} />
      {fuel === 'logs' && <FuelBed w={W} h={H} t={t} seed={seed} />}
      {Array.from({length: sparks}).map((_, i) => {
        const life = 0.9 + hash01(seed * 3.1 + i) * 0.8, u = (((t / life + hash01(seed * 5.3 + i)) % 1) + 1) % 1;
        const sx = (hash01(seed * 7.7 + i) - 0.5) * W * 0.8 + Math.sin(u * 5 + i) * W * 0.06, sy = -H * (0.3 + 1.1 * u);
        return <circle key={`s${i}`} cx={f(sx)} cy={f(sy)} r={f(Math.max(1.4, W * 0.012) * (1 - u * 0.6))} fill={u < 0.5 ? C.inner : C.mid} opacity={f((1 - u) * 0.9)} />;
      })}
    </g>
  );
};
/** One lamp flame at a wick: a POINTED teardrop about 2.5 cm tall (s = 10 units), nearly still. Give (x, y) = the wick's tip. */
export const LampFlame: React.FC<{x: number; y: number; k?: number; t: number; s?: number; seed?: number; draft?: number; glow?: number; id?: string}> = ({x, y, k = 1, t, s = 10, seed = 1, draft = 0, glow = 1, id = 'lf'}) => {
  const L = lampFlameAt(t, {seed, draft}), h = s * L.h, w = s * 0.34 * L.w, lean = (L.lean * Math.PI) / 180, tx = Math.sin(lean) * h;
  const drop = (hh: number, ww: number, lx: number) => `M ${f(-ww)} ${f(-hh * 0.16)} C ${f(-ww * 1.1)} ${f(-hh * 0.5)} ${f(lx * 0.5 - ww * 0.35)} ${f(-hh * 0.72)} ${f(lx)} ${f(-hh)} C ${f(lx * 0.5 + ww * 0.35)} ${f(-hh * 0.72)} ${f(ww * 1.1)} ${f(-hh * 0.5)} ${f(ww)} ${f(-hh * 0.16)} Q 0 ${f(hh * 0.1)} ${f(-ww)} ${f(-hh * 0.16)} Z`;
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${k.toFixed(4)})`}>
      {glow > 0 && <>
        <defs><radialGradient id={`${id}-g`}><stop offset="0" stopColor="#FFD890" stopOpacity={0.5 * glow * L.bright} /><stop offset="0.5" stopColor="#FFAE50" stopOpacity={0.16 * glow} /><stop offset="1" stopColor="#FFAE50" stopOpacity="0" /></radialGradient></defs>
        <ellipse cx={0} cy={f(-h * 0.5)} rx={f(s * 3.4)} ry={f(s * 3.0)} fill={`url(#${id}-g)`} style={{mixBlendMode: 'screen'}} />
      </>}
      <path d={drop(h, w, tx)} fill="#FF9A2E" stroke="#C8641A" strokeWidth={0.9} strokeLinejoin="round" />
      <path d={drop(h * 0.7, w * 0.66, tx * 0.7)} fill="#FFD060" />
      <path d={drop(h * 0.4, w * 0.4, tx * 0.4)} fill="#FFF6D0" />
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ liquid */
export const LIQUID = {
  water: {body: '#8FC4DC', hi: '#D8F0F8', dark: '#5E9CBA', top: '#7DB6D0'},
  wine: {body: '#8E1F2E', hi: '#D46A72', dark: '#5E1220', top: '#7A1826'},
  oil: {body: '#D9B03A', hi: '#F6E08A', dark: '#A8821E', top: '#C89C2A'},
  milk: {body: '#F1EBDC', hi: '#FFFFFF', dark: '#CFC6B0', top: '#E6DECB'},
};
export type LiquidKind = keyof typeof LIQUID;
/** The stream from `pourAt()`: one tapered ribbon with a lighter line down its lit side, beads and drops as small stretched dots. */
export const PourArt: React.FC<{now: PourNow; x?: number; y?: number; k?: number; kind?: LiquidKind}> = ({now, x = 0, y = 0, k = 1, kind = 'water'}) => {
  const C = LIQUID[kind], P = now.pts;
  let body: React.ReactNode = null;
  if (P.length > 1) {
    const L: string[] = [], R: string[] = [], M: string[] = [];
    for (let i = 0; i < P.length; i++) {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n, w = now.w[i] / 2;
      L.push(`${f(P[i][0] + nx * w)} ${f(P[i][1] + ny * w)}`); R.unshift(`${f(P[i][0] - nx * w)} ${f(P[i][1] - ny * w)}`); M.push(`${f(P[i][0] + nx * w * 0.35)} ${f(P[i][1] + ny * w * 0.35)}`);
    }
    body = <g><path d={`M ${L.join(' L ')} L ${R.join(' L ')} Z`} fill={C.body} stroke={C.dark} strokeWidth={1.2} strokeLinejoin="round" /><path d={`M ${M.join(' L ')}`} fill="none" stroke={C.hi} strokeWidth={Math.max(1, now.w[0] * 0.18)} strokeLinecap="round" opacity={0.8} /></g>;
  }
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${k.toFixed(4)})`}>
      {body}
      {now.drops.map((d, i) => { const sp = Math.hypot(d.vx, d.vy), a = (Math.atan2(d.vy, d.vx) * 180) / Math.PI; return <ellipse key={i} cx={f(d.x)} cy={f(d.y)} rx={f(d.r * (1 + Math.min(1.4, sp / 900)))} ry={f(d.r)} transform={`rotate(${f(a)} ${f(d.x)} ${f(d.y)})`} fill={C.body} stroke={C.dark} strokeWidth={0.8} />; })}
    </g>
  );
};
/** The surface of the liquid in a vessel's mouth: an ellipse `rx` wide, with a pale crescent on the far side. Draw it
 *  INSIDE the vessel's mouth (clip it to the mouth yourself when the vessel's wall should hide part of it). */
export const LiquidTop: React.FC<{cx: number; y: number; rx: number; ry?: number; k?: number; kind?: LiquidKind; o?: number}> = ({cx, y, rx, ry, k = 1, kind = 'water', o = 1}) => {
  const C = LIQUID[kind], r2 = ry ?? rx * 0.24;
  return (
    <g opacity={o}>
      <ellipse cx={f(cx)} cy={f(y)} rx={f(rx * k)} ry={f(r2 * k)} fill={C.top} stroke={C.dark} strokeWidth={Math.max(1, 1.6 * k)} />
      <path d={`M ${f(cx - rx * k * 0.7)} ${f(y - r2 * k * 0.5)} Q ${f(cx)} ${f(y - r2 * k * 1.15)} ${f(cx + rx * k * 0.7)} ${f(y - r2 * k * 0.5)}`} fill="none" stroke={C.hi} strokeWidth={Math.max(1, 2.2 * k)} strokeLinecap="round" opacity={0.7} />
    </g>
  );
};
/** Where a stream lands on a liquid surface. `since` = seconds since the FIRST of it landed (negative: nothing yet);
 *  `running` = it is still landing. One small crown at first, then while it runs: rings that spread out every third of a
 *  second and three or four drops that hop up and fall back. `rx` = how far a ring can spread (the half width of the mouth). */
export const SplashArt: React.FC<{x: number; y: number; k?: number; since: number; running: boolean; stopped?: number; size?: number; rx: number; ry?: number; kind?: LiquidKind; seed?: number}> =
  ({x, y, k = 1, since, running, stopped, size = 16, rx, ry, kind = 'water', seed = 1}) => {
    if (since < 0) return null;
    const C = LIQUID[kind], r2 = ry ?? rx * 0.24, S = waterSplash({seed, tSince: since, x: 0, surfaceY: 0, size, energy: 0.7, g: 3920});
    const after = stopped !== undefined ? since - stopped : -1;         // seconds since the last of it landed
    const rings: {r: number; a: number}[] = [];
    for (let n = Math.floor(since / 0.32); n >= 0 && n > since / 0.32 - 5; n--) {
      const born = n * 0.32; if (stopped !== undefined && born > stopped) continue;
      const u = since - born, r = size * 0.5 + (rx - size * 0.5) * (1 - Math.exp(-u * 1.8));
      rings.push({r, a: clamp(0.75 - u * 0.5)});
    }
    const hops: {x: number; y: number; r: number}[] = [];
    if (running || (after >= 0 && after < 0.25)) for (let i = 0; i < 4; i++) {
      const P = 0.26 + hash01(seed * 2.3 + i) * 0.16, u = (((since / P + hash01(seed + i * 1.7)) % 1) + 1) % 1, n = Math.floor(since / P + hash01(seed + i * 1.7));
      const dir = hash01(seed * 4.1 + i + n * 0.37) - 0.5, hgt = size * (0.9 + hash01(seed * 6.3 + i + n) * 1.1);
      hops.push({x: dir * size * 2.2 * u, y: -hgt * 4 * u * (1 - u), r: size * 0.1 * (1 - u * 0.4)});
    }
    return (
      <g transform={`translate(${f(x)} ${f(y)}) scale(${k.toFixed(4)})`}>
        {rings.map((g, i) => g.a > 0.02 && <ellipse key={i} cx={0} cy={0} rx={f(Math.min(rx, g.r))} ry={f(Math.min(r2, g.r * (r2 / rx)))} fill="none" stroke={C.hi} strokeWidth={1.8} opacity={f(g.a)} />)}
        {S.crown && since < 0.5 && <path d={`M ${f(-S.crown.halfW)} 0 Q ${f(-S.crown.halfW * 1.1)} ${f(-S.crown.h)} ${f(-S.crown.halfW * 0.4)} ${f(-S.crown.h * 0.5)} Q 0 ${f(-S.crown.h * 1.2)} ${f(S.crown.halfW * 0.4)} ${f(-S.crown.h * 0.5)} Q ${f(S.crown.halfW * 1.1)} ${f(-S.crown.h)} ${f(S.crown.halfW)} 0 Z`} fill={C.hi} stroke={C.dark} strokeWidth={1} opacity={0.9} />}
        {(running || after < 0.15) && <ellipse cx={0} cy={0} rx={f(size * 0.55)} ry={f(size * 0.2)} fill={C.hi} opacity={0.85} />}
        {hops.map((h, i) => <circle key={`h${i}`} cx={f(h.x)} cy={f(h.y)} r={f(Math.max(1.2, h.r))} fill={C.body} stroke={C.dark} strokeWidth={0.7} />)}
      </g>
    );
  };

/* ------------------------------------------------------------------------------------------------ hang, set down */
/** A thing on a cord. `pivot` = where the cord is held or tied (px); `now` from swingAt(); the children are drawn with
 *  their own top-middle at the end of the cord and turn with it. */
export const Hang: React.FC<{pivot: [number, number]; now: SwingNow; k?: number; cord?: {w?: number; color?: string} | false; children?: React.ReactNode}> = ({pivot, now, k = 1, cord = {}, children}) => {
  const L = Math.hypot(now.x, now.y);
  return (
    <g transform={`translate(${f(pivot[0])} ${f(pivot[1])}) scale(${k.toFixed(4)}) rotate(${f(-now.angle)})`}>
      {cord !== false && <><path d={`M 0 0 L 0 ${f(L)}`} stroke="#1B1611" strokeWidth={(cord.w ?? 3) + 3} strokeLinecap="round" /><path d={`M 0 0 L 0 ${f(L)}`} stroke={cord.color ?? '#B79B66'} strokeWidth={cord.w ?? 3} strokeLinecap="round" /></>}
      <g transform={`translate(0 ${f(L)})`}>{children}</g>
    </g>
  );
};
/** The shadow under a thing that is being set down (from setDownAt()): wide and faint while the thing is in the air, as
 *  wide as the base and dark on the frame it touches. `w` = the width of the thing's base in units. */
export const ContactShade: React.FC<{x: number; y: number; w: number; now: Pick<SetDownNow, 'shadow' | 'shadowW'>; k?: number}> = ({x, y, w, now, k = 1}) => {
  const rx = (w / 2) * now.shadowW * 1.06 * k, ry = Math.max(2, Math.min(rx * 0.24, 20 * k + 3));
  return (
    <g>
      <ellipse cx={f(x)} cy={f(y + ry * 0.2)} rx={f(rx * 1.12)} ry={f(ry * 1.3)} fill="#000" opacity={f(0.14 * now.shadow)} />
      <ellipse cx={f(x)} cy={f(y + ry * 0.1)} rx={f(rx * 0.86)} ry={f(ry * 0.78)} fill="#000" opacity={f(0.26 * now.shadow * now.shadow)} />
    </g>
  );
};

/* ------------------------------------------------------------------------------------------------ smoke */
/** Smoke puffs from smokeAt(), drawn from (x, y) = where the smoke leaves the fire. Two flat tones, no blur. */
export const SmokeArt: React.FC<{x: number; y: number; k?: number; puffs: Puff[]; color?: string; shade?: string; o?: number; /** a name of its own when two smokes are in one picture */ id?: string}> = ({x, y, k = 1, puffs, color = '#B9AFA2', shade = '#8E857A', o = 1, id = 'wfxSmoke'}) => (
  <g transform={`translate(${f(x)} ${f(y)}) scale(${k.toFixed(4)})`} opacity={o}>
    {/* every puff fades to nothing at its rim: smoke has no outline (hard discs read as a stack of circles) */}
    <defs>
      <radialGradient id={`${id}S`}><stop offset="0" stopColor={shade} stopOpacity={0.85} /><stop offset="0.55" stopColor={shade} stopOpacity={0.5} /><stop offset="1" stopColor={shade} stopOpacity={0} /></radialGradient>
      <radialGradient id={`${id}C`}><stop offset="0" stopColor={color} stopOpacity={0.8} /><stop offset="0.5" stopColor={color} stopOpacity={0.4} /><stop offset="1" stopColor={color} stopOpacity={0} /></radialGradient>
    </defs>
    {[...puffs].sort((a, b) => b.age - a.age).map((p, i) => (
      <g key={i} opacity={f(p.o)}>
        <circle cx={f(p.x + p.r * 0.14)} cy={f(p.y + p.r * 0.12)} r={f(p.r * 1.25)} fill={`url(#${id}S)`} />
        <circle cx={f(p.x - p.r * 0.1)} cy={f(p.y - p.r * 0.12)} r={f(p.r * 1.05)} fill={`url(#${id}C)`} />
      </g>
    ))}
  </g>
);
