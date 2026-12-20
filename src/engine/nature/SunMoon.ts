/* WHERE THE SUN AND THE MOON REALLY ARE (Ultra T20, 2026-12-19; research: 20_NATURE_RESEARCH.md §14.1-14.5).

   Until now each painted light preset had ONE fixed light direction, and the sun or moon was placed on the sky by hand.
   So "the third hour at Passover" and "noon in December" could be lit the same way. Here the day of the year and the
   hour give the sun's height and compass direction (latitude of Jerusalem, 31.8° N), and from those: the length of every
   shadow, the kind of twilight, the key-light direction for a 3D set, the true size of the disc on screen, and where a
   moon of a given phase is and which side of it is lit.

   Time is SUN TIME: 12 = the sun due south. `hourOfDay(3)` = "the third hour" = 9 sun time (the plain convention; pass
   `seasonal` for true twelfths of daylight). Pure functions. */

const RAD = Math.PI / 180, DEG = 180 / Math.PI, TILT = 23.44;
export const LAT_JERUSALEM = 31.8;
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const norm360 = (a: number) => ((a % 360) + 360) % 360;

const MONTH_START = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334];
/** Day of the year (1 = 1 January) from month 1-12 and day. */
export const dayOfYear = (month: number, day = 15) => MONTH_START[clamp(Math.round(month), 1, 12) - 1] + day;
/** Where the sun is along its yearly path, degrees (0 = the March equinox). */
export const sunLongitude = (n: number) => norm360((360 / 365.25) * (n - 79.5));
/** How far north (+) or south (−) of the equator the sun stands that day, degrees: +23.4 in June, −23.4 in December. */
export const declination = (n: number) => Math.asin(Math.sin(TILT * RAD) * Math.sin(sunLongitude(n) * RAD)) * DEG;

/** Named days. Passover moves between late March and late April; 5 April is the typical one. */
export const SEASONS = {equinox: {month: 3, day: 20}, passover: {month: 4, day: 5}, pentecost: {month: 5, day: 25}, june: {month: 6, day: 21}, tabernacles: {month: 10, day: 1}, december: {month: 12, day: 22}} as const;
export type SeasonName = keyof typeof SEASONS;
export type When = {month?: number; day?: number; season?: SeasonName; /** sun time, 12 = noon */ sunHour: number; lat?: number};

const nOf = (w: {month?: number; day?: number; season?: SeasonName}) => { const s = w.season ? SEASONS[w.season] : {month: w.month ?? 4, day: w.day ?? 5}; return dayOfYear(s.month, s.day); };

/** Height and compass direction of a point of the sky that has declination `dec` and is `H` degrees past the south line. */
function altAz(dec: number, H: number, lat: number) {
  const sl = Math.sin(lat * RAD), cl = Math.cos(lat * RAD), sd = Math.sin(dec * RAD), cd = Math.cos(dec * RAD);
  const sh = clamp(sl * sd + cl * cd * Math.cos(H * RAD), -1, 1), height = Math.asin(sh) * DEG;
  // compass direction: 0 north, 90 east, 180 south, 270 west
  const az = norm360(Math.atan2(-cd * Math.sin(H * RAD), (sd - sh * sl) / cl) * DEG);
  return {height, az};
}

export type SkyBody = {/** degrees above the horizon (negative = below) */ height: number; /** compass direction, 0 north, 90 east */ az: number};
export type Sun = SkyBody & {decl: number; dayLength: number; sunrise: number; sunset: number; noonHeight: number; riseAz: number; n: number; lat: number; sunHour: number};

/** The sun at that day and hour. */
export function sunAt(w: When): Sun {
  const lat = w.lat ?? LAT_JERUSALEM, n = nOf(w), decl = declination(n);
  const {height, az} = altAz(decl, 15 * (w.sunHour - 12), lat);
  // sunrise and sunset as SEEN (the air lifts the sun's image by 0.83°)
  const c = (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(decl * RAD)) / (Math.cos(lat * RAD) * Math.cos(decl * RAD));
  const half = Math.acos(clamp(c, -1, 1)) * DEG / 15;
  return {height, az, decl, dayLength: 2 * half, sunrise: 12 - half, sunset: 12 + half, noonHeight: 90 - lat + decl,
    riseAz: Math.acos(clamp(Math.sin(decl * RAD) / Math.cos(lat * RAD), -1, 1)) * DEG, n, lat, sunHour: w.sunHour};
}

/** "The third hour", "the sixth hour"… as sun time. Plain: 6 + n. `seasonal`: true twelfths of that day's daylight
    (an hour is about 50 minutes in December, 63 at Passover, 71 in June). */
export function hourOfDay(nth: number, o: {season?: SeasonName; month?: number; day?: number; seasonal?: boolean; lat?: number} = {}) {
  if (!o.seasonal) return 6 + nth;
  const s = sunAt({...o, sunHour: 12});
  return s.sunrise + (nth * s.dayLength) / 12;
}
/** The watches of the night (four Roman watches from sunset to sunrise), as sun time; 24+ = after midnight. */
export function watchOfNight(nth: 1 | 2 | 3 | 4, o: {season?: SeasonName; month?: number; day?: number; lat?: number} = {}) {
  const s = sunAt({...o, sunHour: 12}), night = 24 - s.dayLength;
  return {from: s.sunset + ((nth - 1) * night) / 4, to: s.sunset + (nth * night) / 4};
}

export type Twilight = 'day' | 'golden' | 'civil' | 'nautical' | 'astronomical' | 'night';
/** What kind of light it is, from the sun's height. golden: under 10°. civil (to −6°): still easy to see outdoors, about
    25 minutes. nautical (to −12°): the horizon still shows, first stars. astronomical (to −18°). night: fully dark. */
export const twilight = (height: number): Twilight => (height > 10 ? 'day' : height > 0 ? 'golden' : height > -6 ? 'civil' : height > -12 ? 'nautical' : height > -18 ? 'astronomical' : 'night');
/** 0 = full night … 1 = full day, smooth through the twilights (for mixing palettes). */
export const dayness = (height: number) => { const u = clamp((height + 18) / 28, 0, 1); return u * u * (3 - 2 * u); };

/** A shadow on level ground is this many times as long as the thing is tall. 64° (Passover noon): 0.48. 41°: 1.15. 10°: 5.7. */
export const shadowLength = (height: number) => (height <= 0.5 ? 115 : 1 / Math.tan(height * RAD));
/** Compass direction the shadows point (away from the sun). */
export const shadowAz = (b: SkyBody) => norm360(b.az + 180);

/** Angle between two points of the sky, degrees. */
export const skyAngle = (a: SkyBody, b: SkyBody) => Math.acos(clamp(Math.sin(a.height * RAD) * Math.sin(b.height * RAD) + Math.cos(a.height * RAD) * Math.cos(b.height * RAD) * Math.cos((a.az - b.az) * RAD), -1, 1)) * DEG;

export type Moon = SkyBody & {/** 0 new, 0.25 first quarter, 0.5 full, 0.75 last quarter */ phase: number; /** share of the disc that is lit, 0..1 */ lit: number;
  /** which way the lit side faces as seen in the sky: degrees clockwise from straight up (90 = the right side is lit) */ litAngle: number; /** above the horizon and the sun low enough for it to show well */ up: boolean};

/** The moon of a given phase at that day and hour. The full moon is opposite the sun: it rises at sunset, stands highest
    at midnight (52° at Passover, 82° in late December) and sets at sunrise. The lit side always faces the sun.
    (The moon's own 5° wander off the sun's path is left out.) */
export function moonAt(w: When & {phase: number}): Moon {
  const lat = w.lat ?? LAT_JERUSALEM, n = nOf(w), ls = sunLongitude(n), E = norm360(w.phase * 360);
  const lm = ls + E, dec = Math.asin(Math.sin(TILT * RAD) * Math.sin(lm * RAD)) * DEG;
  // right ascension of sun and moon along the tilted path, so the hour angle is right in every season
  const ra = (l: number) => Math.atan2(Math.cos(TILT * RAD) * Math.sin(l * RAD), Math.cos(l * RAD)) * DEG;
  const H = 15 * (w.sunHour - 12) - norm360(ra(lm) - ra(ls));
  const {height, az} = altAz(dec, H, lat), sun = sunAt(w);
  const da = (sun.az - az) * RAD, hs = sun.height * RAD, hm = height * RAD;
  const litAngle = norm360(Math.atan2(Math.cos(hs) * Math.sin(da), Math.sin(hs) * Math.cos(hm) - Math.cos(hs) * Math.sin(hm) * Math.cos(da)) * DEG);
  return {height, az, phase: w.phase, lit: (1 - Math.cos(E * RAD)) / 2, litAngle, up: height > 0 && sun.height < 6};
}
/** Passover (14-15 Nisan) is at full moon; a feast on the 1st of a month is at new moon. Day of the Jewish month → phase. */
export const phaseOnDay = (dayOfMonth: number) => clamp((dayOfMonth - 1) / 29.5, 0, 1);

/** The faintest star that still shows (its "magnitude": bigger = fainter). Full moon 4, half moon 5, dark night 6,
    a perfect ancient sky 7; dusk 2-3; none by day. */
export function starLimit(sun: SkyBody, moon?: Moon | null) {
  if (sun.height > -6) return 0;                       // the first stars show when the sun is about 6° down
  const dusk = sun.height > -8 ? 2 : sun.height > -10 ? 3 : sun.height > -12 ? 4.5 : sun.height > -18 ? 6 : 7;
  const m = moon && moon.height > 0 ? 7 - 3 * Math.sqrt(moon.lit) : 7;
  return Math.min(dusk, m);
}
/** How many stars fit in one frame of that view (whole sky: 3 x more for each step fainter; 513 at magnitude 4). */
export const starsInFrame = (limit: number, viewDeg: [number, number] = [32, 54]) => (limit <= 0 ? 0 : Math.round(513 * 3.03 ** (limit - 4) * ((viewDeg[0] * viewDeg[1]) / 41253)));

/** Pixels per degree of view for a camera with that vertical angle of view on a frame `H` px tall. */
export const pxPerDeg = (vfovDeg: number, H = 1920) => (H / 2 / Math.tan((vfovDeg / 2) * RAD)) * Math.tan(1 * RAD);
/** Vertical angle of view of the level 2D camera (`Ground2D.f` in px). */
export const vfovOfF = (f: number, H = 1920) => 2 * Math.atan(H / 2 / f) * DEG;
/** True width of the sun or moon on screen, px (both are 0.53° wide). `cheat` 1.5-2.5 is a normal film cheat; more only
    for a deliberate long-lens shot. At a 32°-wide frame the true disc is 17-18 px. */
export const discPx = (o: {viewDegWide?: number; vfov?: number; W?: number; H?: number; cheat?: number} = {}) => {
  const k = o.vfov != null ? pxPerDeg(o.vfov, o.H ?? 1920) : (o.W ?? 1080) / (o.viewDegWide ?? 32);
  return 0.53 * k * (o.cheat ?? 1);
};

/** The direction TO the light for a 3D set (`LightRig3D keyDir`), when the camera looks toward compass direction
    `camHeading` (0 north, 90 east). World: the camera looks along −z, +x is to its right, +y is up. */
export function keyDirFor(b: SkyBody, camHeading: number): [number, number, number] {
  const rel = (b.az - camHeading) * RAD, h = Math.max(2, b.height) * RAD;
  return [Math.cos(h) * Math.sin(rel), Math.sin(h), -Math.cos(h) * Math.cos(rel)];
}
/** Where that point of the sky lands on a level 2D frame: x from the centre line, y from the horizon line. Returns
    `inView` false when it is behind the camera or outside the frame. */
export function skyToScreen(b: SkyBody, o: {camHeading: number; f?: number; cx?: number; horizon: number; W?: number; H?: number}) {
  const f = o.f ?? 1250, rel = ((norm360(b.az - o.camHeading + 180) - 180)) * RAD, h = b.height * RAD;
  const z = Math.cos(h) * Math.cos(rel), x = (o.cx ?? 540) + (f * Math.cos(h) * Math.sin(rel)) / Math.max(1e-3, z), y = o.horizon - (f * Math.sin(h)) / Math.max(1e-3, z);
  return {x, y, inView: z > 0.05 && x > -80 && x < (o.W ?? 1080) + 80 && y > -80 && y < (o.H ?? 1920) + 80, front: z > 0.05, rel: rel * DEG};
}

/** One line a builder can read. */
export const describeSun = (s: Sun) => `sun ${s.height.toFixed(0)}° up toward compass ${s.az.toFixed(0)}° (${twilight(s.height)}); shadows ${shadowLength(s.height).toFixed(2)} x as long as things are tall; daylight ${s.dayLength.toFixed(1)} h`;
