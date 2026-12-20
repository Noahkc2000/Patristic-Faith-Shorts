/* ONE WIND FOR THE WHOLE SHOT (Ultra T20, 2026-12-19; research: docs/research/ULTRA_2026-12/20_NATURE_RESEARCH.md §1, §13, §15).

   The shot's `Wind` (src/engine/secondary/WindField.ts, `makeWind`) is a PUSH on cloth, in m/s². Nothing turned it into
   weather: the water, the rain, the clouds and the grass each took a number typed by hand, so a calm lake could sit
   under bent trees. This file is the link. Give it the shot's wind and it says how fast the air really moves, how high
   the lake's waves are, how much of the water is white, how far the rain leans and how wide the sun's path on the water is.

   The link itself is an ESTIMATE (research §13.3, marked C): wind speed in m/s = 3 x the wind's `mean`. It puts the six
   presets on sensible places of the sailors' scale (still 0, draught 1, breeze 3, desert 4, rushing 5, squall 7).
   Everything after it is a published formula. Pure functions, no randomness. */
import {makeWind, WIND_PRESETS, type Wind, type WindSpec} from '../secondary/WindField';

const G = 9.81, RAD = Math.PI / 180;

/** A storm preset the wind file does not have (research §13.3: a winter east-wind storm on the lake, about 24 m/s). */
export const STORM_WIND: WindSpec = {mean: 8, gustFactor: 1.7, gustLen: 2.0, turbulence: 0.7, travel: 1100, lift: 0.18};
export const NATURE_WINDS = {...WIND_PRESETS, storm: STORM_WIND} as const;
export type WindName = keyof typeof NATURE_WINDS;

/** The shot's wind from a name or a spec (one object, handed to every piece in the shot). */
export const windFor = (w: WindName | WindSpec, o: Partial<WindSpec> = {}): Wind => makeWind({...(typeof w === 'string' ? NATURE_WINDS[w] : w), ...o});

/** Mean wind speed in m/s at 10 m height (estimate: 3 x the push). */
export const windMs = (w: Wind | WindSpec | number): number => 3 * (typeof w === 'number' ? w : ('spec' in w ? (w.spec.mean ?? 1.5) : (w.mean ?? 1.5)));
/** Wind speed right now, right here (gusts included), m/s. */
export const windMsAt = (w: Wind, t: number, x = 0, y = 0) => 3 * w.speed(t, x, y);
/** Near the ground the wind is about two thirds of its 10 m value (research §15.2). */
export const groundWind = (U: number) => U * 0.67;

/** The sailors' scale 0..12 (Beaufort), from the wind speed in m/s: B = (U / 0.836)^(2/3). */
export const beaufort = (U: number) => Math.max(0, Math.min(12, Math.round((U / 0.836) ** (2 / 3))));
const SIGNS: [string, string][] = [
  ['mirror', 'smoke rises straight'], ['ripples like scales, no foam', 'smoke drifts'], ['small wavelets, glassy crests', 'leaves rustle'],
  ['large wavelets, a few white horses', 'leaves and small twigs move all the time'], ['small waves, fairly frequent white horses', 'dust and loose straw raised, small branches move'],
  ['many white horses, some spray', 'small leafy trees sway'], ['large waves, white crests everywhere', 'large branches move'],
  ['sea heaps up, foam blown in streaks', 'whole trees move, hard to walk'], ['high waves, dense streaks', 'twigs break off'],
  ['dense foam streaks, spray cuts the view', 'slight damage to roofs'], ['very high waves, the surface white', 'trees uprooted'],
  ['exceptionally high waves', 'widespread damage'], ['air filled with foam and spray', 'devastation']];
/** What that wind looks like on water and on land (the standard descriptions, shortened). */
export const windSigns = (U: number) => { const b = beaufort(U); return {beaufort: b, water: SIGNS[b][0], land: SIGNS[b][1]}; };

/** Share of the water that is white, 0..1: W = 3.84e-6 x U^3.41 (open-sea formula; an estimate on a lake). */
export const whiteShare = (U: number) => Math.min(0.6, 3.84e-6 * Math.max(0, U) ** 3.41);
/** The same for DRAWING: no white horses at all under 3.7 m/s (the first ones appear there). */
export const whiteDrawn = (U: number) => (U < 3.7 ? 0 : whiteShare(U));

export type LakeSea = {
  /** wind m/s */ U: number; /** fetch km */ fetchKm: number;
  /** wave height (the average of the highest third), m */ Hs: number;
  /** the biggest single wave now and then, about 1.9 x Hs, m */ Hmax: number;
  /** seconds between crests */ T: number; /** metres between crests */ L: number; /** how fast the crests travel, m/s */ c: number;
  /** height / length: lake waves are short and steep (0.04-0.05) */ steep: number;
  /** share of the surface that is white, 0..1 (formula) and the share to DRAW (0 under 3.7 m/s) */ white: number; whiteDraw: number;
  /** metres between foam streaks that lie along the wind (0 = none) */ streakGap: number;
  /** typical tilt of the little faces of the water, degrees (it sets the glitter) */ tilt: number;
  beaufort: number;
};

/** How big the waves are on a lake, from the wind and the open water upwind (the "fetch").
    Hs = 0.0016 U sqrt(F/g) · T = 0.286 (F U / g²)^(1/3) · L = 1.56 T² · c = 1.56 T  (research §13.1).
    The Sea of Galilee is 21 km x 13 km: fetch 10 km in the middle, up to 20 km at the downwind shore. */
export function lakeSea(o: {U: number; fetchKm?: number}): LakeSea {
  const U = Math.max(0, o.U), fetchKm = o.fetchKm ?? 10, F = fetchKm * 1000;
  const Hs = 0.0016 * U * Math.sqrt(F / G), T = U > 0 ? 0.286 * Math.cbrt((F * U) / (G * G)) : 0, L = 1.56 * T * T, c = 1.56 * T;
  return {U, fetchKm, Hs, Hmax: Hs * 1.9, T, L, c, steep: L > 0 ? Hs / L : 0, white: whiteShare(U), whiteDraw: whiteDrawn(U),
    streakGap: U < 3 ? 0 : Math.min(25, 3 + (U - 3) * 1.1), tilt: Math.atan(Math.sqrt(0.003 + 0.00512 * U)) / RAD, beaufort: beaufort(U)};
}
/** The lake's waves straight from the shot's wind. */
export const lakeSeaFor = (w: Wind | WindSpec, fetchKm = 10) => lakeSea({U: windMs(w), fetchKm});

/** How fast a rain drop of that width (mm) falls, m/s: v = 9.65 − 10.3 e^(−0.6 D). Drizzle 0.5, rain 2, downpour 5. */
export const dropFall = (dropMm: number) => Math.max(0.3, 9.65 - 10.3 * Math.exp(-0.6 * dropMm));
/** How far rain leans from straight down, degrees: tan = wind / fall speed (research §15.2). */
export const rainSlant = (U: number, dropMm = 2) => Math.atan2(Math.max(0, U), dropFall(dropMm)) / RAD;

/** Half the width of the sun's (or moon's) glittering path on the water, in degrees of view:
    atan(2 x tilt of the water's faces x tan(sun height)). A low sun: a tall thin column. A high sun: a broad patch.
    Calm water: almost a clean image of the disc. */
export const glitterHalfWidth = (U: number, sunHeightDeg: number) =>
  Math.atan(2 * Math.sqrt(0.003 + 0.00512 * Math.max(0, U)) * Math.tan(Math.min(85, Math.max(0, sunHeightDeg)) * RAD)) / RAD;

/** Clouds hardly move in one shot. Pixels a second for a cloud that far away, in wind `U` aloft (research §14.11). */
export const cloudDriftPx = (U: number, distKm: number, pxPerDeg = 33.75) => (Math.atan2(U, distKm * 1000) / RAD) * pxPerDeg;

/** Bands of wind running through standing grain ("honami"): they move at about 1.8 x the wind at the top of the crop,
    3-8 m apart, lying across the wind (research §12.5). */
export const grainWaves = (U: number) => { const top = groundWind(U) * 0.55; return {speed: 1.8 * top, gap: Math.max(3, Math.min(8, 3 + top * 0.9))}; };

/** One line a builder can read: what this wind is. */
export const describeWind = (w: Wind | WindSpec, fetchKm = 10) => { const U = windMs(w), s = lakeSea({U, fetchKm}), g = windSigns(U);
  return `wind ${U.toFixed(1)} m/s (force ${g.beaufort}): ${g.land}; water: ${g.water}; lake waves ${s.Hs.toFixed(2)} m every ${s.T.toFixed(1)} s, ${(s.white * 100).toFixed(s.white < 0.01 ? 2 : 1)} % white`; };
