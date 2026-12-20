/* THE SKY KIT (Ultra T20, 2026-12-19; research: 20_NATURE_RESEARCH.md §14). Three opt-in 2D pieces for NEW landscapes:

     <SkyDome2D>   the sky's colour from the sun's real height: lighter toward the horizon AND lighter and warmer toward
                   the sun (two gradients at once), the pink band opposite a low sun, the thin afterglow at dusk, a dust
                   day, and the sun as a TRUE-SIZE disc (a small cheat allowed) with no ring and never behind a head.
     <NightSky>    the stars the eye would really see: about 20 in the frame under the Passover full moon, about 200 on a
                   dark night, thinning toward the horizon, fixed in place; the moon where it really is, lit on the side
                   that faces the sun.
     <CloudField>  clouds with FORM and true perspective: flat bases all at one height, big and showing their undersides
                   when near, thin level slivers when far, closing up toward the horizon; six kinds.

   All three take the same view (`SkyView`: the level camera of Ground2D plus the compass direction it looks in), the
   same sun (`sunAt`), the same air (`airFor`) and the shot's one wind. Pure functions of t and a seed. Old skies
   (`TimeSky`, `PaintedSky`, `CloudBank`, `DarkeningSky`) are not changed. */
import React from 'react';
import {mixHex, airK, valueOf, type Air} from './Air';
import {discPx, skyToScreen, starLimit, dayness, type SkyBody, type Moon} from './SunMoon';
import {windMs} from './WindUse';
import type {Wind} from '../secondary/WindField';

const RAD = Math.PI / 180, DEG = 180 / Math.PI;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sst = (a: number, b: number, v: number) => { const u = clamp((v - a) / (b - a)); return u * u * (3 - 2 * u); };
const h1 = (s: number, i = 0) => { const x = Math.sin(s * 127.1 + i * 311.7 + 74.7) * 43758.5453123; return x - Math.floor(x); };

/** The camera of a flat landscape: Ground2D's level camera + the compass direction it looks toward (0 north, 90 east). */
export type SkyView = {/** focal length px */ f: number; cx?: number; /** screen y of the horizon */ horizon: number; /** compass direction the camera looks */ heading: number; W?: number; H?: number};
export type Box = {x: number; y: number; w: number; h: number};
const VW = (v: SkyView) => v.W ?? 1080, VH = (v: SkyView) => v.H ?? 1920, VCX = (v: SkyView) => v.cx ?? VW(v) / 2;
/** How many degrees wide the frame is. */
export const viewDegWide = (v: SkyView) => 2 * Math.atan(VW(v) / 2 / v.f) * DEG;

// ───────────────────────────── colours of the sky by the sun's height (research §14.7; all hex are estimates) ─────────────────────────────
type Row = {h: number; zenith: string; mid: string; hzSun: string; hzFar: string};
const ROWS: Row[] = [
  {h: -18, zenith: '#05070F', mid: '#0A1226', hzSun: '#141E38', hzFar: '#141E38'},
  {h: -10, zenith: '#0C1A44', mid: '#2A3F7A', hzSun: '#4A4A78', hzFar: '#1C2850'},
  {h: -6, zenith: '#0F2050', mid: '#2B4A8C', hzSun: '#6C6A96', hzFar: '#3A4A78'},
  {h: -3, zenith: '#3E6FB4', mid: '#9DB7D8', hzSun: '#F7C98A', hzFar: '#8E9AB8'},
  {h: 1, zenith: '#4F86C6', mid: '#A9C4E0', hzSun: '#FFC56E', hzFar: '#C9B7C4'},
  {h: 6, zenith: '#4A86C8', mid: '#9FC0E2', hzSun: '#F6D9A8', hzFar: '#BFD3E6'},
  {h: 20, zenith: '#3F80CC', mid: '#8AB5E0', hzSun: '#CFDFEC', hzFar: '#B9D4EC'},
  {h: 40, zenith: '#3B7BD0', mid: '#7FAEE0', hzSun: '#B5D3EE', hzFar: '#B5D3EE'},
  {h: 64, zenith: '#3A78CC', mid: '#7CABDD', hzSun: '#BCD6EC', hzFar: '#BCD6EC'},
];
const MOONLIT = {zenith: '#0E1B3A', mid: '#1A2B52', hzSun: '#2A3C64', hzFar: '#24365C'};
const DUST = {zenith: '#C9B98F', mid: '#D0BF95', hzSun: '#D8C59A', hzFar: '#D8C59A'};
const OVERCAST = {zenith: '#8C97A4', mid: '#A3ADB8', hzSun: '#BFC7CE', hzFar: '#B6BEC6'};
const STORM = {zenith: '#2E3844', mid: '#3A4756', hzSun: '#A9B8C6', hzFar: '#77848F'};

export type SkyWeather = 'clear' | 'dust' | 'overcast' | 'storm';
export type SkyColours = {zenith: string; mid: string; hzSun: string; hzFar: string; /** colour of direct sunlight */ light: string; /** colour that fills the shadows (the blue sky) */ shade: string;
  /** the disc */ discColour: string; /** cloud: sunlit, shaded side, flat base */ cloudLit: string; cloudShade: string; cloudBase: string; /** 0 night … 1 day */ day: number};

/** The sky's colours for a sun at that height. `moon`: a lit moon above the horizon lifts a night sky to blue.
    `weather`: a dust day turns everything tan; overcast and storm set the cloud-deck colours behind the clouds.
    `summer`: the milky, flatter noon of a humid summer day. */
export function skyColours(sunHeight: number, o: {moon?: Moon | null; weather?: SkyWeather; dust?: number; summer?: boolean} = {}): SkyColours {
  const h = clamp(sunHeight, -18, 64);
  let i = 0; while (i < ROWS.length - 2 && ROWS[i + 1].h < h) i++;
  const a = ROWS[i], b = ROWS[i + 1], u = clamp((h - a.h) / (b.h - a.h));
  let c = {zenith: mixHex(a.zenith, b.zenith, u), mid: mixHex(a.mid, b.mid, u), hzSun: mixHex(a.hzSun, b.hzSun, u), hzFar: mixHex(a.hzFar, b.hzFar, u)};
  const mix = (t: typeof c, k: number) => ({zenith: mixHex(c.zenith, t.zenith, k), mid: mixHex(c.mid, t.mid, k), hzSun: mixHex(c.hzSun, t.hzSun, k), hzFar: mixHex(c.hzFar, t.hzFar, k)});
  const night = 1 - dayness(sunHeight);
  if (o.moon && o.moon.height > 0) c = mix(MOONLIT, night * Math.sqrt(o.moon.lit) * sst(0, 12, o.moon.height));
  if (o.summer && sunHeight > 30) c = mix({zenith: '#4A88D4', mid: '#8DB6E2', hzSun: '#D5E2EA', hzFar: '#D5E2EA'}, sst(30, 55, sunHeight));
  const day = dayness(sunHeight);
  if (o.weather === 'dust' || o.dust) { const k = o.dust ?? 0.85; c = mix({zenith: mixHex('#1A1812', DUST.zenith, day), mid: mixHex('#201C14', DUST.mid, day), hzSun: mixHex('#2A241A', DUST.hzSun, day), hzFar: mixHex('#2A241A', DUST.hzFar, day)}, k); }
  if (o.weather === 'overcast') c = mix({zenith: mixHex('#10141A', OVERCAST.zenith, day), mid: mixHex('#141920', OVERCAST.mid, day), hzSun: mixHex('#1A2028', OVERCAST.hzSun, day), hzFar: mixHex('#1A2028', OVERCAST.hzFar, day)}, 0.9);
  if (o.weather === 'storm') c = mix({zenith: mixHex('#0A0D12', STORM.zenith, day), mid: mixHex('#0E1218', STORM.mid, day), hzSun: mixHex('#1C222A', STORM.hzSun, day), hzFar: mixHex('#161B22', STORM.hzFar, day)}, 0.92);
  // sunlight: about 2,000 K at the horizon, 3,000-3,500 K in the golden hour, 5,500-6,000 K high up
  const light = sunHeight <= 0 ? mixHex('#3A4668', '#FF8912', sst(-6, 0, sunHeight)) : sunHeight < 2 ? mixHex('#FF8912', '#FF9A4A', sunHeight / 2) : sunHeight < 10 ? mixHex('#FF9A4A', '#FFC489', (sunHeight - 2) / 8) : mixHex('#FFC489', '#FFECE0', sst(10, 40, sunHeight));
  const shade = mixHex('#1A2440', sunHeight < 12 ? '#6F86B5' : '#8FA2C4', day);
  const dusty = o.weather === 'dust' || !!o.dust;
  const discColour = dusty ? '#F4F1E4' : sunHeight < 3 ? '#FFD27A' : sunHeight < 12 ? '#FFE9B8' : '#FFFBEA';
  const grey = o.weather === 'storm' ? 0.85 : o.weather === 'overcast' ? 0.6 : dusty ? 0.5 : 0;
  const cloudLit = mixHex(mixHex('#2A3350', mixHex('#FFF6E8', light, sunHeight < 12 ? 0.55 : 0.12), day), o.weather === 'storm' ? '#8A96A2' : '#C9CDD0', grey);
  const cloudShade = mixHex(mixHex('#141B30', sunHeight < 8 ? '#8E8FB0' : '#A9B6C8', day), o.weather === 'storm' ? '#2A323E' : '#8A929C', grey);
  const cloudBase = mixHex(mixHex('#0E1424', sunHeight < 4 ? '#B98A7A' : '#8E9BB0', day), o.weather === 'storm' ? '#3A4756' : '#7C858F', grey);
  return {...c, light, shade, discColour, cloudLit, cloudShade, cloudBase, day};
}

// ───────────────────────────── the dome ─────────────────────────────
export type SkyModel = SkyColours & {
  /** screen x of the point of the horizon under the sun (may be far off-frame) and whether the sun is in front of the camera */ sunX: number; sunFront: boolean;
  /** 0..1: how much warmer / lighter the horizon is on the sun's side of THIS frame, left edge and right edge */ warmL: number; warmR: number;
  /** the disc: where, how big, and whether it is drawn (and why not) */ disc: {x: number; y: number; r: number; trueR: number; draw: boolean; why: string};
  /** pink band + grey-blue band on the horizon OPPOSITE a low sun, 0..1 */ antiBand: number; /** thin afterglow on the horizon toward a sun that has set, 0..1 */ afterglow: number;
  /** colour at the horizon in the middle of the frame (what far land fades to) */ horizonMid: string;
};

/** Everything the dome needs, as numbers (the self-test reads this; the component only draws it). */
export function skyModel(o: {view: SkyView; sun: SkyBody; moon?: Moon | null; weather?: SkyWeather; dust?: number; summer?: boolean; cheat?: number; protect?: Box[]}): SkyModel {
  const v = o.view, W = VW(v), c = skyColours(o.sun.height, o), cheat = clamp(o.cheat ?? 2, 1, 2.5);
  const p = skyToScreen(o.sun, {camHeading: v.heading, f: v.f, cx: VCX(v), horizon: v.horizon, W, H: VH(v)});
  // how far (in compass degrees) each frame edge is from the sun: 0 = looking straight at it, 180 = straight away
  const half = viewDegWide(v) / 2, relOf = (side: number) => Math.abs(((o.sun.az - (v.heading + side * half) + 540) % 360) - 180);
  const low = 1 - sst(18, 45, o.sun.height), up = sst(-14, -2, o.sun.height), warmOf = (rel: number) => (1 - sst(20, 150, rel)) * (0.35 + 0.65 * low) * up;
  const trueR = discPx({viewDegWide: viewDegWide(v), W}) / 2, r = trueR * cheat;
  let draw = p.inView && o.sun.height > -0.6 && p.y < v.horizon + r, why = draw ? '' : !p.front ? 'the sun is behind the camera' : o.sun.height <= -0.6 ? 'the sun is below the horizon' : 'the sun is outside the frame';
  if (draw && (o.weather === 'storm' || o.weather === 'overcast')) { draw = false; why = 'the sun is behind cloud'; }
  if (draw) for (const b of o.protect ?? []) { const dx = Math.max(b.x - p.x, 0, p.x - (b.x + b.w)), dy = Math.max(b.y - p.y, 0, p.y - (b.y + b.h)); if (Math.hypot(dx, dy) < b.w * 1.5) { draw = false; why = 'the disc would sit beside or behind a head'; } }
  const away = relOf(0) > 120;
  return {...c, sunX: p.x, sunFront: p.front, warmL: warmOf(relOf(-1)), warmR: warmOf(relOf(1)), disc: {x: p.x, y: p.y, r, trueR, draw, why},
    antiBand: away && o.weather !== 'storm' && o.weather !== 'overcast' ? sst(-7, -3, o.sun.height) * (1 - sst(1.5, 5, o.sun.height)) : 0,
    afterglow: !away && o.sun.height < 0.5 ? sst(-14, -8, o.sun.height) * (1 - sst(-3, 0.5, o.sun.height)) * (1 - sst(60, 120, relOf(0))) : 0,
    horizonMid: mixHex(c.hzFar, c.hzSun, warmOf(relOf(0)))};
}

/** The sky for a NEW landscape. Draw it first; clouds, far land and everything else go over it. */
export const SkyDome2D: React.FC<{view: SkyView; sun: SkyBody; moon?: Moon | null; weather?: SkyWeather; dust?: number; summer?: boolean; cheat?: number; protect?: Box[]; id?: string; model?: SkyModel}> = (p) => {
  const v = p.view, W = VW(v), H = VH(v), m = p.model ?? skyModel(p), id = p.id ?? 'sky', hz = v.horizon;
  const five = v.f * Math.tan(5 * RAD), ten = v.f * Math.tan(10 * RAD), top = Math.min(0, hz - v.f * Math.tan(55 * RAD));
  const midAt = clamp((hz - v.f * Math.tan(22 * RAD) - top) / (hz - top), 0.05, 0.9);
  return (
    <g>
      <defs>
        <linearGradient id={`${id}V`} x1="0" y1={top} x2="0" y2={hz} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={m.zenith} /><stop offset={midAt} stopColor={m.mid} /><stop offset="1" stopColor={m.hzFar} />
        </linearGradient>
        {/* the second gradient: lighter and warmer toward the sun, across the frame, strongest at the horizon */}
        <linearGradient id={`${id}S`} x1="0" y1="0" x2={W} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor={m.hzSun} stopOpacity={m.warmL} /><stop offset="1" stopColor={m.hzSun} stopOpacity={m.warmR} />
        </linearGradient>
        <linearGradient id={`${id}M`} x1="0" y1={hz - v.f * Math.tan(30 * RAD)} x2="0" y2={hz} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset="0.55" stopColor="#fff" stopOpacity="0.35" /><stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id={`${id}Mk`} maskUnits="userSpaceOnUse" x="0" y={top} width={W} height={hz - top + 4}><rect x="0" y={top} width={W} height={hz - top + 4} fill={`url(#${id}M)`} /></mask>
        <filter id={`${id}B`} x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation={Math.max(6, five * 0.22)} /></filter>
        <filter id={`${id}D`} x="-200%" y="-200%" width="500%" height="500%"><feGaussianBlur stdDeviation={Math.max(1.2, m.disc.r * 0.45)} /></filter>
      </defs>
      <rect x="0" y={top} width={W} height={hz - top + 2} fill={`url(#${id}V)`} />
      <rect x="0" y={top} width={W} height={hz - top + 2} fill={`url(#${id}S)`} mask={`url(#${id}Mk)`} />
      {/* opposite a low sun: the Earth's own shadow as a grey-blue band on the horizon, a pink band above it */}
      {m.antiBand > 0.02 && <g opacity={m.antiBand} filter={`url(#${id}B)`}>
        <rect x={-40} y={hz - ten * 1.5} width={W + 80} height={ten * 1.1} fill="#D9A0A8" opacity={0.55} />
        <rect x={-40} y={hz - five * 0.9} width={W + 80} height={five * 1.2} fill="#4A5A82" opacity={0.6} />
      </g>}
      {/* toward a sun that has set: a thin afterglow lying ON the horizon (under 5° tall, never a disc) */}
      {m.afterglow > 0.02 && <ellipse cx={clamp(m.sunX, -W, 2 * W)} cy={hz} rx={v.f * Math.tan(34 * RAD)} ry={five * 0.8} fill={mixHex('#C8643C', '#E08A5A', 0.5)} opacity={0.8 * m.afterglow} filter={`url(#${id}B)`} />}
      {/* the sun: a small crisp disc with a small soft edge. No ring, no rays, no wide glow. */}
      {m.disc.draw && <g>
        <circle cx={m.disc.x} cy={m.disc.y} r={m.disc.r * 1.9} fill={m.discColour} opacity={0.32} filter={`url(#${id}D)`} />
        <circle cx={m.disc.x} cy={m.disc.y} r={m.disc.r} fill={m.discColour} />
      </g>}
    </g>
  );
};

// ───────────────────────────── the night ─────────────────────────────
export type Star = {x: number; y: number; r: number; o: number; warm: boolean; /** twinkle: share of the brightness that flickers, and its own rhythm */ tw: number; rate: number; ph: number; mag: number; elev: number};

/** The stars the eye would see in this frame. A fixed catalogue for the seed (so the same stars are there at every
    limit and on every frame), thinned toward the horizon as the air dims them, none in the lowest 2.5°.
    `limit` = the faintest star that shows (`starLimit(sun, moon)`: 4 under a full moon, 6 on a dark night). */
export function starField(o: {view: SkyView; limit: number; seed?: number; max?: number; /** no dimming by the air (for checks) */ noAir?: boolean}): Star[] {
  const v = o.view, W = VW(v), seed = o.seed ?? 11, out: Star[] = [];
  if (o.limit <= 0) return out;
  const halfW = Math.atan(W / 2 / v.f) * DEG, topE = Math.min(89, Math.atan(Math.max(1, v.horizon) / v.f) * DEG);
  // whole sky: 14,000 stars to magnitude 7 over 41,253 square degrees
  const areaDeg = 2 * halfW * DEG * (Math.sin(topE * RAD)), N7 = Math.round((14000 / 41253) * areaDeg * 1.0);
  let warm = 0;
  for (let i = 0; i < N7; i++) {
    const mag = 7 + Math.log(Math.max(1e-6, h1(seed, i * 3 + 1))) / Math.log(3.03);
    if (mag > o.limit) continue;
    const elev = Math.asin(h1(seed, i * 3 + 2) * Math.sin(topE * RAD)) * DEG, azr = (h1(seed, i * 3) * 2 - 1) * halfW;
    if (elev < 2.5 && !o.noAir) continue;
    const ext = o.noAir ? 0 : 0.33 * (1 / Math.sin(Math.max(1, elev) * RAD) - 1), seen = mag + ext;
    if (seen > o.limit) continue;
    const z = Math.cos(elev * RAD) * Math.cos(azr * RAD), x = VCX(v) + (v.f * Math.cos(elev * RAD) * Math.sin(azr * RAD)) / z, y = v.horizon - (v.f * Math.sin(elev * RAD)) / z;
    if (x < -4 || x > W + 4 || y < -4) continue;
    const b = o.limit - seen, isWarm = b > 3 && warm < 3 && h1(seed + 5, i) > 0.72; if (isWarm) warm++;
    out.push({x, y, r: b > 3.2 ? 1.9 : b > 2 ? 1.05 : 0.62, o: clamp(b > 2 ? 0.95 : 0.3 + 0.32 * b), warm: isWarm, tw: 0.05 + 0.32 * (1 - sst(8, 45, elev)), rate: 2.2 + h1(seed + 9, i) * 4, ph: h1(seed + 3, i) * 6.283, mag, elev});
  }
  return o.max && out.length > o.max ? out.sort((p, q) => p.mag - q.mag).slice(0, o.max) : out;
}

/** The night sky's lights: stars and the moon. Draw it OVER <SkyDome2D> (which gives the night its colour). */
export const NightSky: React.FC<{view: SkyView; t: number; sun: SkyBody; moon?: Moon | null; seed?: number; limit?: number; cheat?: number; milkyWay?: boolean; protect?: Box[]; id?: string}> = ({view: v, t, sun, moon, seed = 11, limit, cheat = 2, milkyWay, protect = [], id = 'ns'}) => {
  const W = VW(v), lim = limit ?? starLimit(sun, moon), stars = starField({view: v, limit: lim, seed});
  const mp = moon && moon.height > -1 ? skyToScreen(moon, {camHeading: v.heading, f: v.f, cx: VCX(v), horizon: v.horizon, W, H: VH(v)}) : null;
  const r = (discPx({viewDegWide: viewDegWide(v), W}) / 2) * clamp(cheat, 1, 2.5);
  const near = (x: number, y: number, k: number) => protect.some((b) => Math.hypot(Math.max(b.x - x, 0, x - (b.x + b.w)), Math.max(b.y - y, 0, y - (b.y + b.h))) < b.w * k);
  const showMoon = !!(mp && mp.inView && moon && moon.lit > 0.01 && !near(mp.x, mp.y, 1.5));
  const mw = (milkyWay ?? true) && lim >= 6 && !(moon && moon.height > 0 && moon.lit > 0.25);
  const L = moon?.lit ?? 0, rx = r * Math.abs(1 - 2 * L);
  return (
    <g>
      <defs>
        <filter id={`${id}G`} x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation={Math.max(2, r * 0.9)} /></filter>
        <filter id={`${id}W`} x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="58" /></filter>
      </defs>
      {mw && <g opacity={0.11} filter={`url(#${id}W)`}>
        {Array.from({length: 9}).map((_, i) => { const u = i / 8, x0 = W * (0.02 + h1(seed, 91) * 0.25), x1 = W * (0.75 + h1(seed, 92) * 0.3), bow = v.horizon * 0.12;
          const x = x0 + (x1 - x0) * u + (h1(seed, 100 + i) - 0.5) * 60, y = v.horizon - 120 - (v.horizon + 40) * u + Math.sin(u * Math.PI) * bow, rr = v.f * Math.tan(5.5 * RAD) * (0.6 + 0.8 * h1(seed, 110 + i));
          return <ellipse key={i} cx={x} cy={y} rx={rr * 1.5} ry={rr} fill="#C8D2F0" opacity={0.45 + 0.55 * h1(seed, 120 + i)} transform={`rotate(-52 ${x} ${y})`} />; })}
      </g>}
      {stars.map((s, i) => near(s.x, s.y, 0.2) ? null : <circle key={i} cx={s.x} cy={s.y} r={s.r} fill={s.warm ? '#FFD9B0' : '#F2F5FF'} opacity={clamp(s.o * (1 + s.tw * Math.sin(t * s.rate + s.ph)))} />)}
      {showMoon && mp && moon && <g>
        {/* a small soft edge of light, never a wide ring */}
        <circle cx={mp.x} cy={mp.y} r={r * 1.7} fill="#DDE6FA" opacity={0.2 * Math.sqrt(L)} filter={`url(#${id}G)`} />
        <g transform={`translate(${mp.x} ${mp.y}) rotate(${moon.litAngle - 90})`}>
          {/* the unlit part faintly, then the lit part: a half disc toward the sun plus (or minus) an ellipse */}
          <circle r={r} fill="#3A4668" opacity={0.3} />
          <path d={`M 0 ${-r} A ${r} ${r} 0 0 1 0 ${r} A ${Math.max(0.01, rx)} ${r} 0 0 ${L > 0.5 ? 1 : 0} 0 ${-r} Z`} fill={moon.height < 6 ? '#F4DDB0' : '#F3F1E6'} />
          {L > 0.6 && r > 9 && <g opacity={0.16} fill="#7C8498"><ellipse cx={r * 0.18} cy={-r * 0.3} rx={r * 0.3} ry={r * 0.22} /><ellipse cx={-r * 0.12} cy={r * 0.22} rx={r * 0.26} ry={r * 0.2} /><ellipse cx={r * 0.42} cy={r * 0.2} rx={r * 0.16} ry={r * 0.14} /></g>}
        </g>
      </g>}
    </g>
  );
};

// ───────────────────────────── clouds ─────────────────────────────
export type CloudKind = 'cumulus' | 'towers' | 'stormDeck' | 'stratocumulus' | 'altocumulus' | 'cirrus';
const KINDS: Record<CloudKind, {base: number; w: [number, number]; thick: [number, number]; cover: number; /** masses across the base */ across: number; shade: number; minKm: number; maxKm: number}> = {
  /** fair-weather heaps: about as wide as the base is high, wider than tall, flat bases */
  cumulus: {base: 1200, w: [0.7, 1.7], thick: [0.34, 0.56], cover: 0.22, across: 3.2, shade: 1, minKm: 0, maxKm: 60},
  /** towering heaps before showers: taller than wide, dark bases; far enough away to be seen whole */
  towers: {base: 1100, w: [1.4, 2.8], thick: [1.15, 1.9], cover: 0.3, across: 3.4, shade: 1.25, minKm: 14, maxKm: 80},
  /** a winter storm deck: one dark lumpy roof seen from below, lighter slits toward the horizon */
  stormDeck: {base: 700, w: [3.2, 6.5], thick: [0.05, 0.09], cover: 0.97, across: 6, shade: 1.5, minKm: 0, maxKm: 45},
  /** a lumpy grey-white sheet with gaps */
  stratocumulus: {base: 1100, w: [1.8, 3.6], thick: [0.1, 0.17], cover: 0.7, across: 5, shade: 0.8, minKm: 0, maxKm: 60},
  /** small high pads in rows ("mackerel sky") */
  altocumulus: {base: 4200, w: [0.1, 0.2], thick: [0.16, 0.26], cover: 0.45, across: 2.2, shade: 0.35, minKm: 0, maxKm: 90},
  /** high white streaks with no shading */
  cirrus: {base: 9000, w: [1.2, 3.2], thick: [0.02, 0.04], cover: 0.25, across: 2, shade: 0, minKm: 0, maxKm: 160},
};
export type CloudSpec = {id: number; kind: CloudKind; /** ground distance m and sideways m */ Z: number; X: number; /** base height m, width m, thickness m */ base: number; Wm: number; Tm: number;
  /** on screen */ x: number; yBase: number; w: number; th: number; /** height of the visible underside, px */ under: number; seed: number; /** 0..1 share of its own colour left through the air */ k: number};

/** Where every cloud of the field is. The clouds live on ONE flat level (`base` metres up); a jittered grid on that level
    is seen through the shot's camera, so size, spacing, and how much underside shows all follow from the distance. */
export function cloudField(o: {view: SkyView; kind: CloudKind; cover?: number; base?: number; seed?: number; t?: number; wind?: Wind | null; air?: Air; max?: number}): CloudSpec[] {
  const v = o.view, K = KINDS[o.kind], base = o.base ?? K.base, cover = clamp(o.cover ?? K.cover, 0.02, 1), seed = o.seed ?? 3, W = VW(v), cx = VCX(v);
  const wm = ((K.w[0] + K.w[1]) / 2) * (o.kind === 'altocumulus' || o.kind === 'cirrus' ? base : 1000), cell = wm / Math.sqrt(cover) * (o.kind === 'stormDeck' ? 0.62 : 1);
  // the wind aloft carries the whole field sideways (screen right = wind direction 0)
  const U = o.wind ? windMs(o.wind) * 1.6 : 0, dir = (o.wind?.spec.dir ?? 0) * RAD, drift = U * Math.cos(dir) * (o.t ?? 0);
  // nearest cloud that can be in frame: its base must be below the top of the frame
  const topTan = Math.max(0.05, v.horizon / v.f), zMin = Math.max(cell * 0.5, base / (topTan * 1.35), K.minKm * 1000), zMax = K.maxKm * 1000;
  const out: CloudSpec[] = [];
  const j0 = Math.floor(zMin / cell), j1 = Math.ceil(zMax / cell);
  for (let j = j1; j >= j0; j--) {
    const zc = (j + 0.5) * cell, halfX = ((W / 2 + 900) / v.f) * (zc + cell) + cell;
    const i0 = Math.floor((-halfX - drift) / cell), i1 = Math.ceil((halfX - drift) / cell);
    for (let i = i0; i <= i1; i++) {
      const s = seed * 131 + i * 17.13 + j * 91.7;
      if (h1(s, 0) > Math.min(1, cover * 1.35 + 0.08) && o.kind !== 'stormDeck') continue;
      const Wm = (K.w[0] + (K.w[1] - K.w[0]) * h1(s, 1)) * (o.kind === 'altocumulus' || o.kind === 'cirrus' ? base : 1000);
      const Z = zc + (h1(s, 2) - 0.5) * cell * 0.7, X = (i + 0.5) * cell + (h1(s, 3) - 0.5) * cell * 0.7 + drift;
      if (Z - Wm / 2 < zMin * 0.6) continue;
      const Tm = Wm * (K.thick[0] + (K.thick[1] - K.thick[0]) * h1(s, 4));
      const x = cx + (v.f * X) / Z, w = (v.f * Wm) / Z, yBase = v.horizon - (v.f * base) / Z, th = (v.f * Tm) / Z;
      if (x + w < -60 || x - w > W + 60 || yBase - th > v.horizon || yBase < -th * 0.2 - 400) continue;
      const under = v.f * base * (1 / Math.max(zMin * 0.5, Z - Wm / 2) - 1 / (Z + Wm / 2));
      out.push({id: i * 1000 + j, kind: o.kind, Z, X, base, Wm, Tm, x, yBase, w, th, under: Math.min(under, Math.max(th * 1.5, w * 0.22)), seed: s, k: o.air ? airK(Math.hypot(Z, base), o.air.V) : 1});
    }
  }
  // too many to draw: keep the biggest on screen. The far ones that are dropped merge into one band anyway (see `farBand`).
  if (o.max && out.length > o.max) return out.sort((p, q) => q.w - p.w).slice(0, o.max).sort((p, q) => q.Z - p.Z);
  return out;
}

/** Far rows of a broken or full layer overlap and merge into ONE level band above the horizon. Where it starts (the
    distance of the farthest cloud still drawn as a shape) and how tall it is on screen. */
export function farBand(o: {view: SkyView; kind: CloudKind; base?: number; clouds: CloudSpec[]; cover?: number}) {
  const K = KINDS[o.kind], base = o.base ?? K.base, cover = clamp(o.cover ?? K.cover, 0.02, 1);
  if (cover < 0.5 || !o.clouds.length) return null;
  const zFar = Math.max(...o.clouds.map((c) => c.Z)), h = (o.view.f * base) / zFar;
  return {y: o.view.horizon - h, h, o: clamp((cover - 0.4) / 0.5)};
}

/** The shape of one cloud. A pile of rounded masses of uneven size (big ones below, smaller ones crowding the top, the
    highest point off the middle) standing on a FLAT base. The base itself is seen from below as a level slab: tall when
    the cloud is near, a hairline when it is far. Never a ball, never a row of equal balls, never fingers.
    Returned as points too, so the self-test can measure it. */
export function cloudOutline(c: CloudSpec): {top: [number, number][]; near: [number, number][]; path: string; body: string; yFar: number; lobes: {x: number; y: number; rx: number; ry: number}[]} {
  const K = KINDS[c.kind], N = c.w > 260 ? 84 : c.w > 90 ? 56 : 30, yFar = c.yBase + c.under / 2, half = c.w / 2;
  const peakAt = 0.3 + h1(c.seed, 11) * 0.4, flat = K.thick[1] < 0.3;
  // the masses: rows from the base up; each row narrower, its masses smaller
  const r0 = c.w / (2 * K.across), rows = Math.max(1, Math.min(7, Math.round(c.th / (r0 * 0.95))));
  const L: {x: number; up: number; rx: number; ry: number}[] = [];
  for (let r = 0; r < rows; r++) {
    const q = rows === 1 ? 0 : r / rows, tall = c.th > c.w * 0.8, rowHalf = half * (tall ? (1 - 0.7 * q) * (0.78 + 0.34 * h1(c.seed, 300 + r)) : Math.pow(1 - Math.pow(q, 1.35), 0.62) * (r === 0 ? 0.9 : 0.86)), rr = r0 * (1 - (tall ? 0.5 : 0.38) * q);
    const n = Math.max(1, Math.round((rowHalf * 2) / (rr * 1.25))), cxRow = c.x + (peakAt - 0.5) * c.w * 0.5 * q + (tall ? (h1(c.seed, 320 + r) - 0.5) * rr * 0.9 : 0);
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1, jx = (h1(c.seed, 20 + r * 17 + i) - 0.5) * rr * 0.7;
      const rx = rr * (0.74 + 0.62 * h1(c.seed, 40 + r * 13 + i)), ry = Math.min(rx * (flat ? 0.5 : 0.8), flat ? c.th * 0.95 : 9e9);
      L.push({x: cxRow + u * (rowHalf - rr * 0.6) + jx, up: q * c.th * 0.86 + (r === 0 ? ry * 0.08 : ry * 0.25) + (h1(c.seed, 60 + r * 11 + i) - 0.5) * rr * 0.3, rx, ry});
    }
  }
  const P = (u: number) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 4)), 0.25);
  const top: [number, number][] = [], near: [number, number][] = [], far: [number, number][] = [];
  for (let k = 0; k <= N; k++) {
    const x = c.x - half + (k / N) * c.w, u = (x - c.x) / half;
    let hgt = 0;
    for (const l of L) { const d = (x - l.x) / l.rx; if (Math.abs(d) < 1) hgt = Math.max(hgt, l.up + l.ry * Math.sqrt(1 - d * d)); }
    hgt *= Math.min(1, P(u) * 1.15);                          // the pile comes down to the base at both ends
    const yN = yFar - c.under * P(u);
    near.push([x, yN]); top.push([x, yN - hgt]);
    // the far edge of the base: level, but never ruled (soft lumps, more of them on a big near cloud)
    far.push([x, yFar - (1 - P(u)) * Math.min(c.under, 6) * 0.5 - Math.min(c.under * 0.07, 6) * (0.5 + 0.5 * Math.sin(k * (0.16 + h1(c.seed, 201) * 0.12) + h1(c.seed, 202) * 6))]);
  }
  const ln = (pts: [number, number][]) => pts.map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L ');
  return {top, near, yFar, path: `M ${ln(top)} L ${ln([...far].reverse())} Z`, body: `M ${ln(top)} L ${ln([...near].reverse())} Z`,
    lobes: L.map((l) => ({x: l.x, y: yFar - c.under * P((l.x - c.x) / half) - l.up, rx: l.rx, ry: l.ry}))};
}

/** Clouds with form, in true perspective. Draw over the dome, under the far land. One wind, one air, one sun. */
export const CloudField: React.FC<{view: SkyView; kind: CloudKind; t: number; sun: SkyBody; colours: SkyColours; cover?: number; base?: number; seed?: number; wind?: Wind | null; air?: Air; horizonColour?: string; max?: number; o?: number; id?: string;
  /** keep clouds out of these boxes (a face): any cloud whose bright part would touch one is dropped */ protect?: Box[]}> = ({view: v, kind, t, sun, colours: C, cover, base, seed = 3, wind = null, air, horizonColour, max = 46, o = 1, id = 'cf', protect = []}) => {
  const W = VW(v), clouds = cloudField({view: v, kind, cover, base, seed, t, wind, air, max}), K = KINDS[kind];
  const sp = skyToScreen(sun, {camHeading: v.heading, f: v.f, cx: VCX(v), horizon: v.horizon, W, H: VH(v)});
  const hzC = horizonColour ?? C.hzFar, high = kind === 'cirrus' || kind === 'altocumulus';
  const band = farBand({view: v, kind, base, clouds, cover});
  return (
    <g opacity={o}>
      <defs>
        <filter id={`${id}a`} x="-10%" y="-30%" width="120%" height="160%"><feGaussianBlur stdDeviation="2.2" /></filter>
        <filter id={`${id}b`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        <filter id={`${id}c`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="22" /></filter>
      </defs>
      {band && <rect x={-40} y={band.y - 6} width={W + 80} height={band.h + 8} fill={mixHex(hzC, mixHex(C.cloudShade, C.cloudBase, 0.5), 0.45)} opacity={band.o} filter={`url(#${id}b)`} />}
      {kind === 'stormDeck' && <StormRolls view={v} t={t} colours={C} hz={hzC} base={base ?? K.base} seed={seed} wind={wind} air={air} id={id} />}
      {kind !== 'stormDeck' && clouds.map((c) => {
        if (kind !== 'cirrus' && c.w > W * 0.62) return null;                       // a heap too near to be seen whole is only a ceiling: leave it out
        if (protect.some((b) => c.x + c.w / 2 > b.x - 10 && c.x - c.w / 2 < b.x + b.w + 10 && c.yBase > b.y - 10 && c.yBase - c.th < b.y + b.h + 10) && c.w < 500) return null;
        // through the air a cloud goes toward the horizon colour: far and low clouds are less white and warmer
        const kk = 0.25 + 0.75 * c.k, lit = mixHex(hzC, C.cloudLit, kk), shade = mixHex(hzC, mixHex(C.cloudLit, C.cloudShade, clamp(0.55 * K.shade + 0.2)), kk), under = mixHex(hzC, mixHex(C.cloudShade, C.cloudBase, clamp(0.5 + 0.3 * K.shade)), kk);
        if (kind === 'cirrus') { // streaks: thin tapered hairs that hook upward at one end, no shading
          const n = 4 + Math.floor(h1(c.seed, 3) * 5), dirS = h1(seed, 2) > 0.5 ? 1 : -1;
          return <g key={c.id} filter={`url(#${id}a)`} opacity={0.5 + 0.4 * c.k}>{Array.from({length: n}).map((_, i) => { const y = c.yBase - i * Math.max(4, c.th * 1.6) - h1(c.seed, 30 + i) * 14, len = c.w * (0.45 + 0.55 * h1(c.seed, 40 + i)), x0 = c.x - (dirS * len) / 2 + (h1(c.seed, 50 + i) - 0.5) * c.w * 0.3, x1 = x0 + dirS * len;
            const hook = len * (0.02 + 0.05 * h1(c.seed, 60 + i)), tk = Math.max(2.4, Math.min(13, c.th * (0.6 + 0.8 * h1(c.seed, 70 + i)))), mx = x0 + (x1 - x0) * 0.55;
            return <path key={i} d={`M ${x0} ${y} Q ${mx} ${y + hook * 0.3} ${x1} ${y - hook} Q ${mx} ${y + hook * 0.3 + tk} ${x0} ${y} Z`} fill={lit} opacity={0.5 + 0.5 * h1(c.seed, 80 + i)} />; })}</g>;
        }
        const shp = cloudOutline(c), cid = `${id}k${c.id}`.replace('-', 'm');
        const side = sp.front ? clamp((sp.x - c.x) / 900, -1, 1) : (h1(seed, 1) > 0.5 ? 0.6 : -0.6), dx = side * Math.min(c.w * 0.06, 22), dy = -Math.min(c.th * 0.14, 20) * (sun.height > 3 ? 1 : 0.2);
        const small = c.w < 40 || c.th + c.under < 6, lowSun = sun.height < 5 && sun.height > -8, big = c.w > 300;
        if (small || high) return <path key={c.id} d={shp.path} fill={mixHex(shade, lit, high ? 0.85 : 0.5)} opacity={high ? 0.55 + 0.25 * h1(c.seed, 9) : 1} filter={high ? `url(#${id}a)` : undefined} />;
        const underC = lowSun ? mixHex(under, C.light, 0.5) : under;
        return (
          <g key={c.id}>
            <defs><clipPath id={cid}><path d={shp.path} /></clipPath><clipPath id={cid + 'b'}><path d={shp.body} /></clipPath></defs>
            {/* the whole shape in the colour of its flat underside (grey-blue; lit orange from below at sunset) */}
            <path d={shp.path} fill={high ? lit : underC} />
            {!high && <g clipPath={`url(#${cid})`}>
              {/* the body above the base: shaded side first, then the lit side = the same form moved toward the sun and softened */}
              <path d={shp.body} fill={shade} filter={`url(#${id}a)`} />
              <g clipPath={`url(#${cid}b)`} opacity={sun.height > -6 ? 0.97 : 0.45}>
                {c.w > 110 && shp.lobes.length > 2
                  /* each mass lit on its own sun side, a shaded rim left on the other: the cauliflower look */
                  ? <g filter={`url(#${big ? id + 'b' : id + 'a'})`}>{shp.lobes.map((l, i) => <ellipse key={i} cx={l.x + dx * 0.8} cy={l.y + dy * 0.7 - l.ry * 0.08} rx={l.rx * 0.84} ry={l.ry * 0.84} fill={lit} />)}</g>
                  : <path d={shp.body} fill={lit} transform={`translate(${dx} ${dy})`} filter={`url(#${id}a)`} />}
              </g>
              {/* where the body meets its base it is darkest */}
              <path d={`M ${shp.near.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L ')}`} stroke={mixHex(underC, '#1E242C', 0.25 + 0.12 * K.shade)} strokeWidth={Math.max(2, Math.min(c.th * 0.22, 46))} fill="none" filter={`url(#${big ? id + 'c' : id + 'b'})`} opacity={0.75} />
              {K.shade > 1.1 && <rect x={c.x - c.w * 0.6} y={shp.yFar - c.under * 0.6} width={c.w * 1.2} height={c.under * 0.6 + 8} fill={mixHex(under, '#1E242C', 0.5)} filter={`url(#${id}c)`} opacity={0.6} />}
            </g>}
          </g>
        );
      })}
    </g>
  );
};

/** A storm deck from below: one dark roof made of rolls. Each row of rolls is nearer and higher than the one behind it,
    its lower edge lumpy; far rows are smaller, closer together and paler, and under the last one a slit of light is
    left on the horizon. */
const StormRolls: React.FC<{view: SkyView; t: number; colours: SkyColours; hz: string; base: number; seed: number; wind: Wind | null; air?: Air; id: string}> = ({view: v, t, colours: C, hz, base, seed, wind, air, id}) => {
  const W = VW(v), rows = 10, zMin = base / Math.max(0.2, (v.horizon / v.f) * 1.25), zMax = 42000, U = wind ? windMs(wind) * 1.6 : 0, dir = (wind?.spec.dir ?? 0) * RAD;
  const out: React.ReactNode[] = [];
  for (let k = rows - 1; k >= 0; k--) {
    const Z = zMin * Math.pow(zMax / zMin, k / (rows - 1)), y = v.horizon - (v.f * base) / Z, ppm = v.f / Z, roll = 1500 * ppm, amp = Math.min(150, roll * 0.16), shift = U * Math.cos(dir) * t * ppm;
    const kk = air ? airK(Z, air.V * 4) : Math.exp(-Z / 30000), dark = mixHex(hz, mixHex(C.cloudBase, '#232A34', 0.55), 0.3 + 0.7 * kk), seam = mixHex(hz, mixHex(C.cloudShade, C.cloudBase, 0.35), 0.3 + 0.7 * kk);
    const pts: string[] = []; const N = 64;
    for (let i = 0; i <= N; i++) { const x = -40 + (i / N) * (W + 80), X = (x - shift) / roll;
      const lump = 0.5 + 0.5 * Math.sin(X * 6.283 + h1(seed, k) * 6) * (0.6 + 0.4 * Math.sin(X * 2.1 + k)) + 0.22 * Math.sin(X * 17.3 + h1(seed, k + 9) * 6);
      pts.push(`${x.toFixed(1)} ${(y + amp * (0.5 - lump) * 1.2).toFixed(1)}`); }
    const gid = `${id}r${k}`, up = Math.max(60, (v.f * base) / Z * 0.42);
    out.push(<g key={k}>
      <defs><linearGradient id={gid} x1="0" y1={y - up} x2="0" y2={y + amp} gradientUnits="userSpaceOnUse"><stop offset="0" stopColor={seam} /><stop offset="0.55" stopColor={dark} /><stop offset="1" stopColor={mixHex(dark, '#161B22', 0.35)} /></linearGradient></defs>
      <path d={`M -40 ${-20} L ${pts.join(' L ')} L ${W + 40} ${-20} Z`} fill={`url(#${gid})`} filter={k < 3 ? `url(#${id}b)` : `url(#${id}a)`} />
    </g>);
  }
  return <g>{out}</g>;
};

/** How bright the sky is behind the main subject, 0..100 (painted-light value plan: sky 75-95 by day). */
export const skyValue = (m: SkyModel) => valueOf(mixHex(m.mid, m.horizonMid, 0.6));
