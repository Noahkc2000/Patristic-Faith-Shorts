/* WEATHER + LIGHT FX KIT — rain, splashes, puddles with reflections, wet-ground light pillars, lightning, fog, snow, smoke,
   embers, light shafts with dust, bloom. All deterministic in `t` (seconds). Research: docs/research/VISUAL_RESEARCH.md.
   Physics used:
   - Rain falls at ~9 m/s; at a 1/30 s "exposure" a drop smears into a streak ≈ 0.3 m long, so NEAR drops are long, thick and
     few (and slightly out of focus), FAR drops are short, thin, faint and dense. 3–4 depth layers (as in film/game rain).
   - Rain is mostly visible where it is BACKLIT (against a light or a dark background lit from behind) → drops near a light
     source are brighter.
   - Wet ground = splashes (crown + ring), puddles that mirror the scene darker and bluer with ripples, and long vertical
     "light pillars" under every light (a wet road stretches reflections vertically).
   - Lightning = a branching channel; one flash = 3–5 return strokes over ~0.3–0.4 s (studies: mean 3.7–4.4 strokes), each
     a sharp spike that decays in a few hundredths of a second, so the light FLICKERS rather than fading once.
   - Skin-hue protection: flashes and darkness change BRIGHTNESS only (neutral white / neutral black). */
import React from 'react';
import {uidOf} from '../props/Nature';
import {clamp01, mixc, noise1, rnd} from './noise';

const fmt = (n: number) => n.toFixed(1);

/* ───────────── RAIN ───────────── */
export type RainProps = {t: number; w?: number; h?: number; amount?: number; wind?: number; layers?: number; color?: string;
  light?: {x: number; y: number; r: number}; speed?: number; o?: number; seed?: string; y0?: number; y1?: number};

/** Layered rain. amount ≈ 1 (steady rain) … 2.5 (downpour). wind = slant in degrees (+ = falling to the right). Put it OVER
    the scene but under captions; for rain in front of AND behind a character, draw `layers={2}` behind and a near layer in front. */
export const Rain: React.FC<RainProps> = ({t, w = 1080, h = 1920, amount = 1, wind = 10, layers = 4, color = '#C8D4E0', light, speed = 1, o = 1, seed = 'rain', y0 = 0, y1}) => {
  const id = uidOf();
  const Y1 = y1 ?? h;
  const tan = Math.tan((wind * Math.PI) / 180);
  const out: React.ReactNode[] = [];
  for (let L = 0; L < layers; L++) {
    const d = layers === 1 ? 1 : L / (layers - 1);            // 0 far … 1 near
    const n = Math.round((180 - 130 * d) * amount);
    const len = 26 + 120 * d * d;                             // streak length (px)
    const wid = 1.1 + 2.6 * d;
    const vy = (1500 + 2600 * d) * speed;                     // px / s
    const op = (0.22 + 0.28 * d) * o;
    const H = Y1 - y0 + len;
    let dim = '', bright = '';
    for (let i = 0; i < n; i++) {
      const ph = rnd(`${seed}${L}p${i}`);
      const yy = y0 + ((ph * H + t * vy) % H) - len;
      const x0 = rnd(`${seed}${L}x${i}`) * (w + Math.abs(tan) * h + 40) - (tan > 0 ? tan * h : 0) - 20;
      const x = x0 + (yy - y0) * tan;
      const seg = `M ${fmt(x)} ${fmt(yy)} L ${fmt(x + len * tan)} ${fmt(yy + len)} `;
      if (light && Math.hypot(x - light.x, yy - light.y) < light.r) bright += seg; else dim += seg;
    }
    const blur = d > 0.8 ? `url(#${id}b)` : undefined;
    out.push(<path key={`d${L}`} d={dim} stroke={color} strokeWidth={wid} strokeLinecap="round" opacity={op} filter={blur} />);
    if (bright) out.push(<path key={`b${L}`} d={bright} stroke={mixc(color, '#FFFFFF', 0.7)} strokeWidth={wid * 1.1} strokeLinecap="round" opacity={Math.min(1, op * 2.2)} filter={blur} />);
  }
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs><filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={1.6} /></filter></defs>
      {out}
    </g>
  );
};

/** Splashes on a ground plane between y0 (far) and y1 (near): a little crown of droplets that jumps up and falls, then a
    ring that spreads and fades. Near splashes are bigger (perspective). */
export const Splashes: React.FC<{t: number; x0?: number; x1?: number; y0: number; y1: number; n?: number; color?: string; o?: number; seed?: string}> =
  ({t, x0 = 0, x1 = 1080, y0, y1, n = 40, color = '#DCE6EE', o = 1, seed = 'spl'}) => {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < n; i++) {
    const per = 0.35 + rnd(`${seed}T${i}`) * 0.6;
    const c = Math.floor((t + rnd(`${seed}P${i}`) * per) / per);
    const age = ((t + rnd(`${seed}P${i}`) * per) % per) / per;      // 0..1 through this splash's life
    const fy = rnd(`${seed}y${i}c${c}`) ** 0.7;                      // more splashes near the camera
    const y = y0 + (y1 - y0) * fy, x = x0 + (x1 - x0) * rnd(`${seed}x${i}c${c}`);
    const s = 0.35 + 1.15 * fy;
    if (age < 0.35) {                                                  // crown of droplets
      const a = age / 0.35;
      const drops = [-1, -0.5, 0, 0.5, 1].map((k) => {
        const dx = k * 14 * s * a, dy = -(22 * s * Math.sin(a * Math.PI)) * (1 - Math.abs(k) * 0.35);
        return <circle key={k} cx={x + dx} cy={y + dy} r={1.6 * s} fill={color} opacity={o * (1 - a * 0.6)} />;
      });
      out.push(<g key={i}>{drops}<ellipse cx={x} cy={y} rx={9 * s * a + 2} ry={2.5 * s * a + 0.6} fill="none" stroke={color} strokeWidth={1.4 * s} opacity={o * 0.8} /></g>);
    } else {                                                           // spreading ring
      const a = (age - 0.35) / 0.65;
      out.push(<ellipse key={i} cx={x} cy={y} rx={(9 + 26 * a) * s} ry={(2.5 + 6 * a) * s} fill="none" stroke={color} strokeWidth={1.3 * s} opacity={o * 0.55 * (1 - a)} />);
    }
  }
  return <g style={{pointerEvents: 'none'}}>{out}</g>;
};

/** A puddle that mirrors whatever you pass as children (draw the SAME scene elements again as children). The reflection is
    flipped about `mirrorY` (the ground line where the reflected objects stand), darker and bluer, wobbling with ripples. */
export const Puddle: React.FC<{d: string; mirrorY: number; t: number; children: React.ReactNode; tint?: string; dark?: number; ripples?: number; seed?: string; base?: string}> =
  ({d, mirrorY, t, children, tint = '#1C2A3E', dark = 0.45, ripples = 6, seed = 'pud', base = '#2A3442'}) => {
  const id = uidOf();
  const bf = 0.012 + 0.002 * Math.sin(t * 2.1);
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><path d={d} /></clipPath>
        <filter id={`${id}w`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency={`${bf} ${bf * 4}`} numOctaves={2} seed={3} />
          <feDisplacementMap in="SourceGraphic" scale={7} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </defs>
      <g clipPath={`url(#${id}c)`}>
        <path d={d} fill={base} />
        <g filter={`url(#${id}w)`} transform={`translate(0 ${2 * mirrorY}) scale(1 -1)`}>{children}</g>
        <path d={d} fill={tint} opacity={dark} />
        {Array.from({length: ripples}).map((_, i) => {
          const per = 0.9 + rnd(`${seed}r${i}`) * 0.8, age = ((t + rnd(`${seed}q${i}`) * per) % per) / per;
          const c = Math.floor((t + rnd(`${seed}q${i}`) * per) / per);
          // ripple centres are spread over the puddle's bounding box; the clip keeps them inside
          return <ellipse key={i} cx={rnd(`${seed}x${i}${c}`) * 1080} cy={mirrorY + 10 + rnd(`${seed}y${i}${c}`) * 260} rx={6 + 40 * age} ry={2 + 9 * age} fill="none" stroke="#DDE6EE" strokeWidth={1.5} opacity={0.5 * (1 - age)} />;
        })}
      </g>
      <path d={d} fill="none" stroke="#0E141C" strokeWidth={2} opacity={0.35} />
    </g>
  );
};

/** The long vertical streak a light makes on wet ground (a lamp, a window, lightning on a road). (x, y) = where the light's
    reflection starts on the ground; `len` = how far toward the camera it stretches. Broken into ripple bands. */
export const WetPillar: React.FC<{x: number; y: number; len: number; w?: number; col?: string; t: number; o?: number; seed?: string}> = ({x, y, len, w = 26, col = '#FFD08A', t, o = 1, seed = 'wp'}) => {
  const id = uidOf();
  const bands = Math.round(len / 9);
  return (
    <g style={{mixBlendMode: 'screen'}} opacity={o}>
      <defs><filter id={`${id}b`} x="-100%" y="-10%" width="300%" height="120%"><feGaussianBlur stdDeviation={2.2} /></filter></defs>
      <g filter={`url(#${id}b)`}>
        {Array.from({length: bands}).map((_, i) => {
          const p = i / bands;
          const wob = noise1(i * 0.7 + t * 3, seed) * w * 0.35 * (0.4 + p);
          const ww = w * (0.6 + 0.8 * p) * (0.6 + 0.4 * Math.abs(noise1(i * 1.3 - t * 4, `${seed}w`)));
          return <rect key={i} x={x - ww / 2 + wob} y={y + p * len} width={ww} height={5 + 3 * p} rx={2} fill={col} opacity={(1 - p) ** 1.3 * 0.9} />;
        })}
      </g>
    </g>
  );
};

/* ───────────── LIGHTNING ───────────── */
/** Brightness of a lightning flash that starts at `at` (0..1): 4 return strokes, each a spike with a fast decay. */
export const lightningLevel = (t: number, at: number, seed = 'lt') => {
  const dt = t - at;
  if (dt < 0 || dt > 0.6) return 0;
  const strokes = [0, 0.06 + rnd(`${seed}a`) * 0.04, 0.16 + rnd(`${seed}b`) * 0.05, 0.3 + rnd(`${seed}c`) * 0.06];
  const amps = [1, 0.7, 0.85, 0.5];
  let v = 0;
  strokes.forEach((s, i) => { const k = dt - s; if (k >= 0) v = Math.max(v, amps[i] * Math.exp(-k / 0.035)); });
  return clamp01(v);
};

const boltPath = (x0: number, y0: number, x1: number, y1: number, rough: number, seed: string, depth: number): {main: string; branches: string[]} => {
  // midpoint displacement: split the segment, push the middle sideways, recurse
  let pts: [number, number][] = [[x0, y0], [x1, y1]];
  let r = rough;
  for (let k = 0; k < depth; k++) {
    const next: [number, number][] = [pts[0]];
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, ay] = pts[i], [bx, by] = pts[i + 1];
      const mx = (ax + bx) / 2 + (rnd(`${seed}${k}m${i}`) - 0.5) * r, my = (ay + by) / 2 + (rnd(`${seed}${k}n${i}`) - 0.5) * r * 0.3;
      next.push([mx, my], [bx, by]);
    }
    pts = next; r *= 0.55;
  }
  const main = 'M ' + pts.map(([a, b]) => `${fmt(a)} ${fmt(b)}`).join(' L ');
  const branches: string[] = [];
  pts.forEach(([a, b], i) => {
    if (i < 3 || i > pts.length - 4 || rnd(`${seed}br${i}`) > 0.09) return;
    const dir = rnd(`${seed}bd${i}`) > 0.5 ? 1 : -1, L = (y1 - y0) * (0.12 + rnd(`${seed}bl${i}`) * 0.2);
    const sub = boltPath(a, b, a + dir * L * 0.7, b + L, rough * 0.35, `${seed}s${i}`, depth - 2);
    branches.push(sub.main);
  });
  return {main, branches};
};

/** A branching lightning bolt from (x, yTop) down to yBottom, flickering with its 4 strokes. Draw it IN the sky layer
    (behind hills/buildings), and use `lightningLevel` to brighten the scene (LightningFlash). */
export const Lightning: React.FC<{t: number; at: number; x: number; yTop: number; yBottom: number; seed?: string; width?: number; col?: string}> =
  ({t, at, x, yTop, yBottom, seed = 'bolt', width = 5, col = '#F4F6FF'}) => {
  const id = uidOf();
  const v = lightningLevel(t, at, seed);
  if (v < 0.02) return null;
  const {main, branches} = boltPath(x, yTop, x + (rnd(`${seed}end`) - 0.5) * 160, yBottom, 220, seed, 7);
  return (
    <g opacity={v}>
      <defs><filter id={`${id}g`} x="-50%" y="-10%" width="200%" height="120%"><feGaussianBlur stdDeviation={10} /></filter></defs>
      <g filter={`url(#${id}g)`}>
        <path d={main} stroke="#B8C8FF" strokeWidth={width * 6} fill="none" opacity={0.8} />
        {branches.map((b, i) => <path key={i} d={b} stroke="#B8C8FF" strokeWidth={width * 3} fill="none" opacity={0.6} />)}
      </g>
      {branches.map((b, i) => <path key={`c${i}`} d={b} stroke={col} strokeWidth={width * 0.45} fill="none" strokeLinejoin="round" />)}
      <path d={main} stroke={col} strokeWidth={width} fill="none" strokeLinejoin="round" />
    </g>
  );
};

/** Whole-frame flash for lightning: neutral white light added over the scene (brightness only, hue unchanged). */
export const LightningFlash: React.FC<{t: number; at: number; strength?: number; seed?: string; w?: number; h?: number}> = ({t, at, strength = 0.55, seed = 'bolt', w = 1080, h = 1920}) => {
  const v = lightningLevel(t, at, seed);
  if (v < 0.01) return null;
  return <rect x={-100} y={-100} width={w + 200} height={h + 200} fill="#FFFFFF" opacity={v * strength} style={{mixBlendMode: 'soft-light'}} />;
};

/* ───────────── FOG, MIST, SNOW ───────────── */
/** Soft drifting mist bands (valley fog, sea mist, a cold morning). Each band = a long blurred ellipse moving slowly
    sideways; bands at different heights drift at different speeds. */
export const Fog: React.FC<{t: number; y: number; h?: number; n?: number; col?: string; o?: number; speed?: number; w?: number; seed?: string; blur?: number}> =
  ({t, y, h = 260, n = 6, col = '#E8ECEE', o = 0.35, speed = 14, w = 1080, seed = 'fog', blur = 28}) => {
  const id = uidOf();
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs><filter id={`${id}b`} x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation={blur} /></filter></defs>
      <g filter={`url(#${id}b)`} opacity={o}>
        {Array.from({length: n}).map((_, i) => {
          const span = w + 1200, v = speed * (0.5 + rnd(`${seed}v${i}`));
          const cx = ((rnd(`${seed}x${i}`) * span + t * v) % span) - 600;
          const cy = y + (rnd(`${seed}y${i}`) - 0.5) * h;
          return <ellipse key={i} cx={cx} cy={cy} rx={380 + rnd(`${seed}w${i}`) * 300} ry={h * (0.12 + rnd(`${seed}h${i}`) * 0.12)} fill={col} opacity={0.6 + 0.4 * rnd(`${seed}o${i}`)} />;
        })}
      </g>
    </g>
  );
};

/** Ground fog: a soft layer hugging the ground up to `top`, thickest at `bottom`. */
export const GroundFog: React.FC<{top: number; bottom: number; col?: string; o?: number; w?: number}> = ({top, bottom, col = '#DDE3E6', o = 0.5, w = 1080}) => {
  const id = uidOf();
  return (
    <g>
      <defs><linearGradient id={`${id}g`} x1="0" y1={top} x2="0" y2={bottom} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={col} stopOpacity={0} /><stop offset="0.6" stopColor={col} stopOpacity={o * 0.7} /><stop offset="1" stopColor={col} stopOpacity={o} /></linearGradient></defs>
      <rect x={-100} y={top} width={w + 200} height={bottom - top} fill={`url(#${id}g)`} />
    </g>
  );
};

/** Snow in depth layers: flakes drift down slowly and sway sideways; near flakes are bigger and softer. */
export const Snow: React.FC<{t: number; w?: number; h?: number; amount?: number; wind?: number; o?: number; seed?: string}> = ({t, w = 1080, h = 1920, amount = 1, wind = 20, o = 1, seed = 'snow'}) => {
  const id = uidOf();
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs><filter id={`${id}b`}><feGaussianBlur stdDeviation={1.8} /></filter></defs>
      {[0, 1, 2].map((L) => {
        const d = L / 2, n = Math.round((150 - 90 * d) * amount), vy = 60 + 120 * d, r = 2 + 5 * d;
        return (
          <g key={L} filter={L === 2 ? `url(#${id}b)` : undefined} opacity={o * (0.55 + 0.35 * d)}>
            {Array.from({length: n}).map((_, i) => {
              const yy = ((rnd(`${seed}${L}p${i}`) * (h + 40) + t * vy) % (h + 40)) - 20;
              const x = ((rnd(`${seed}${L}x${i}`) * (w + 200) + t * wind * (0.5 + d) + Math.sin(t * 1.2 + i) * 18 * (0.5 + d)) % (w + 200)) - 100;
              return <circle key={i} cx={x} cy={yy} r={r * (0.6 + 0.6 * rnd(`${seed}${L}r${i}`))} fill="#F6F8FC" />;
            })}
          </g>
        );
      })}
    </g>
  );
};

/* ───────────── FIRE, SMOKE, EMBERS ───────────── */
/** A smoke column from (x, y): puffs are born at the source, rise, swell, drift downwind more as they climb, and fade. */
export const Smoke: React.FC<{t: number; x: number; y: number; height?: number; col?: string; o?: number; wind?: number; width?: number; n?: number; seed?: string}> =
  ({t, x, y, height = 600, col = '#5A5A5E', o = 0.55, wind = 60, width = 60, n = 14, seed = 'smk'}) => {
  const id = uidOf();
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs><filter id={`${id}b`} x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation={width * 0.35} /></filter></defs>
      <g filter={`url(#${id}b)`}>
        {Array.from({length: n}).map((_, i) => {
          const life = (t * 0.22 + i / n + rnd(`${seed}${i}`) * 0.05) % 1;
          const px = x + wind * life * life * 3 + noise1(life * 4 + i, seed) * width * (0.3 + life);
          const py = y - life * height;
          const r = width * (0.5 + life * 2.2);
          return <circle key={i} cx={px} cy={py} r={r} fill={col} opacity={o * Math.sin(Math.min(1, life * 1.4) * Math.PI) * (1 - life * 0.5)} />;
        })}
      </g>
    </g>
  );
};

/** Embers rising from a fire: small bright sparks that flicker, curve with the wind and burn out as they climb. */
export const Embers: React.FC<{t: number; x: number; y: number; spread?: number; height?: number; n?: number; wind?: number; o?: number; seed?: string}> =
  ({t, x, y, spread = 120, height = 700, n = 40, wind = 40, o = 1, seed = 'emb'}) => (
  <g style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
    {Array.from({length: n}).map((_, i) => {
      const per = 1.6 + rnd(`${seed}T${i}`) * 2.2, life = ((t + rnd(`${seed}P${i}`) * per) % per) / per;
      const px = x + (rnd(`${seed}x${i}`) - 0.5) * spread + wind * life * 2 + Math.sin(life * 9 + i) * 14;
      const py = y - life * height * (0.6 + 0.4 * rnd(`${seed}h${i}`));
      const fl = 0.6 + 0.4 * Math.sin(t * 25 + i * 3);
      return <circle key={i} cx={px} cy={py} r={1.6 + 1.6 * (1 - life)} fill={life < 0.5 ? '#FFD27A' : '#FF8A3A'} opacity={o * fl * (1 - life) ** 1.2} />;
    })}
  </g>
);

/* ───────────── LIGHT ───────────── */
/** Shafts of light from a window (x, y, w, h) travelling in direction (dx, dy) for `len` px, fading with distance, with dust
    motes drifting inside the beam only. Use in interiors (a single motivated light source). */
export const LightShafts: React.FC<{t: number; x: number; y: number; w: number; h: number; dx: number; dy: number; len: number; col?: string; o?: number; dust?: number; seed?: string; bars?: number}> =
  ({t, x, y, w, h, dx, dy, len, col = '#FFE6B0', o = 0.35, dust = 50, seed = 'sh', bars = 0}) => {
  const id = uidOf();
  const m = Math.hypot(dx, dy), ux = (dx / m) * len, uy = (dy / m) * len;
  // the beam = convex hull of the window and the window moved along the light direction
  const P0: [number, number][] = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const cand = [...P0, ...P0.map(([a, b]) => [a + ux, b + uy] as [number, number])].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: number[][] = [], upper: number[][] = [];
  for (const p of cand) { while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop(); lower.push(p); }
  for (const p of [...cand].reverse()) { while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop(); upper.push(p); }
  const hull = [...lower.slice(0, -1), ...upper.slice(0, -1)];
  const quad = 'M ' + hull.map(([a, b]) => `${a.toFixed(1)} ${b.toFixed(1)}`).join(' L ') + ' Z';
  const breathe = 0.9 + 0.1 * Math.sin(t * 0.7);
  return (
    <g style={{mixBlendMode: 'screen', pointerEvents: 'none'}}>
      <defs>
        <linearGradient id={`${id}g`} x1={x + w / 2} y1={y + h / 2} x2={x + w / 2 + ux} y2={y + h / 2 + uy} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={col} stopOpacity={o} /><stop offset="0.6" stopColor={col} stopOpacity={o * 0.35} /><stop offset="1" stopColor={col} stopOpacity={0} />
        </linearGradient>
        <filter id={`${id}b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={9} /></filter>
        <clipPath id={`${id}c`}><path d={quad} /></clipPath>
      </defs>
      <path d={quad} fill={`url(#${id}g)`} filter={`url(#${id}b)`} opacity={breathe} />
      {bars > 0 && Array.from({length: bars}).map((_, i) => {
        const bx = x + ((i + 1) * w) / (bars + 1);
        return <path key={i} d={`M ${bx - 4} ${y} L ${bx + 4} ${y} L ${bx + 4 + ux} ${y + h + uy} L ${bx - 4 + ux} ${y + h + uy} Z`} fill="#000" opacity={0.25} filter={`url(#${id}b)`} style={{mixBlendMode: 'multiply'}} />;
      })}
      <g clipPath={`url(#${id}c)`}>
        {Array.from({length: dust}).map((_, i) => {
          const p = (rnd(`${seed}p${i}`) + t * 0.015 * (0.5 + rnd(`${seed}v${i}`))) % 1;
          const q = rnd(`${seed}q${i}`);
          const px = x + q * w + ux * p + Math.sin(t * 0.6 + i) * 12, py = y + rnd(`${seed}r${i}`) * h + uy * p + Math.cos(t * 0.5 + i) * 10;
          const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * (0.8 + q) + i));
          return <circle key={i} cx={px} cy={py} r={1 + rnd(`${seed}s${i}`) * 2.2} fill="#FFF6DA" opacity={tw * (1 - p) * 0.9} />;
        })}
      </g>
    </g>
  );
};

/** BLOOM: soft glow around the brightest parts of whatever you wrap (lamps, windows, the sun, gold). Wrap ONLY light
    sources and bright props, never characters (skin-hue protection). */
export const Bloom: React.FC<{children: React.ReactNode; r?: number; strength?: number; threshold?: number}> = ({children, r = 14, strength = 0.9, threshold = 0.6}) => {
  const id = uidOf();
  const lo = threshold;
  return (
    <g>
      <defs>
        <filter id={`${id}f`} x="-50%" y="-50%" width="200%" height="200%">
          <feComponentTransfer in="SourceGraphic" result="hi">
            <feFuncR type="linear" slope={1 / (1 - lo)} intercept={-lo / (1 - lo)} /><feFuncG type="linear" slope={1 / (1 - lo)} intercept={-lo / (1 - lo)} /><feFuncB type="linear" slope={1 / (1 - lo)} intercept={-lo / (1 - lo)} />
          </feComponentTransfer>
          <feGaussianBlur in="hi" stdDeviation={r} result="g" />
          <feComponentTransfer in="g"><feFuncA type="linear" slope={strength} /></feComponentTransfer>
        </filter>
      </defs>
      {children}
      <g filter={`url(#${id}f)`} style={{mixBlendMode: 'screen'}}>{children}</g>
    </g>
  );
};

/** Wet-surface sheen: a horizontal gloss band on a wet stone/wood surface catching the sky or a light (subtle!). */
export const WetSheen: React.FC<{d: string; y0: number; y1: number; col?: string; o?: number}> = ({d, y0, y1, col = '#B8C8D8', o = 0.25}) => {
  const id = uidOf();
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs><linearGradient id={`${id}g`} x1="0" y1={y0} x2="0" y2={y1} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={col} stopOpacity={o} /><stop offset="0.35" stopColor={col} stopOpacity={0} /><stop offset="0.8" stopColor={col} stopOpacity={o * 0.4} /><stop offset="1" stopColor={col} stopOpacity={0} /></linearGradient></defs>
      <path d={d} fill={`url(#${id}g)`} />
    </g>
  );
};
