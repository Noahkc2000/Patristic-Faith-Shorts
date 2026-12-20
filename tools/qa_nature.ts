/* NATURE SELF-TEST (Ultra T20). Checks the nature kit against the numbers in docs/research/ULTRA_2026-12/20_NATURE_RESEARCH.md.
   Run:  npx tsx tools/qa_nature.ts            (all parts that exist)
         npx tsx tools/qa_nature.ts --say      (also print what each preset wind, hour and air MEANS in plain words)
   It prints PASS only when nothing failed. */
import {NATURE_WINDS, windFor, windMs, beaufort, lakeSea, lakeSeaFor, whiteShare, whiteDrawn, rainSlant, dropFall, glitterHalfWidth, cloudDriftPx, describeWind, grainWaves, type WindName} from '../src/engine/nature/WindUse';
import {sunAt, moonAt, hourOfDay, watchOfNight, twilight, shadowLength, discPx, keyDirFor, starLimit, starsInFrame, skyToScreen, describeSun, skyAngle, SEASONS, type SeasonName} from '../src/engine/nature/SunMoon';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {skyColours, skyModel, SkyDome2D, NightSky, starField, cloudField, cloudOutline, CloudField, viewDegWide, type SkyView, type CloudKind} from '../src/engine/nature/SkyKit';
import {AIR, airFor, airK, hazeMix, fogForRig, rigFogAt, distanceForK, valueOf, inkAt, describeAir, type AirName} from '../src/engine/nature/Air';
import {landFor, LAND_NAMES, isWater, greenness, standSpot, canSee, type Land} from '../src/engine/nature/Land';
import {landSlices, type LandView, type LandThing} from '../src/engine/nature/LandKit';
import {TREE_SPECIES, NEVER_PLANT, GROUND_SIZE, REGION_PLANTS, planTree, scatterSpots, Tree2D, plantCtx, grainLean, type SpeciesName} from '../src/engine/nature/PlantKit';
import {seaHeight, seaRide, crestRows, mirrorMix, waterRegion, openWater, RoughWater2D, RiverWater, riverCells} from '../src/engine/nature/WaterKit';
import {RainFall, RainShafts, RainRings, DustBand, DustDevil, Mirage, LakeMist, wetGround, mistAllowed, streakLen} from '../src/engine/nature/WeatherKit';
import {LandscapeShot, landscapeCtx, type LandscapeSpec, type LandscapeCtx} from '../src/engine/nature/Landscape';
import {villageThings, terraceThings, riseAhead, openSpot} from '../src/engine/nature/Built';
import {LANDSCAPE_STILLS} from '../src/engine/nature/LandscapeStills';
import {WATER_PAGES, WEATHER_PAGES} from '../src/engine/nature/NatureTest';

let n = 0, fails = 0, warns = 0;
const ok = (c: boolean, msg: string) => { n++; if (!c) { fails++; console.log('  FAIL  ' + msg); } };
const warn = (c: boolean, msg: string) => { n++; if (!c) { warns++; console.log('  WARN  ' + msg); } };
const near = (v: number, want: number, tol: number, msg: string) => ok(Math.abs(v - want) <= tol, `${msg}: got ${v.toFixed(3)}, research says ${want} (allowed ± ${tol})`);
const pct = (v: number, want: number, p: number, msg: string) => ok(Math.abs(v - want) <= Math.abs(want) * p + 1e-9, `${msg}: got ${v.toFixed(3)}, research says ${want} (allowed ${p * 100} %)`);
const say = process.argv.includes('--say');

// ───────────────────────────── 1. ONE WIND ─────────────────────────────
console.log('1. one wind (WindUse.ts)');
// research §13.1: 12 rows [fetch km, wind, Hs, T, L, c]. The table is printed to 2 figures, so 5 % + the rounding step.
const ROWS: number[][] = [[5, 5, 0.18, 1.8, 5, 2.9], [5, 12, 0.43, 2.4, 9, 3.8], [5, 25, 0.90, 3.1, 15, 4.9], [10, 5, 0.26, 2.3, 8, 3.6], [10, 8, 0.41, 2.7, 11, 4.2], [10, 12, 0.61, 3.1, 15, 4.8],
  [10, 18, 0.92, 3.5, 19, 5.5], [10, 25, 1.28, 3.9, 24, 6.1], [20, 8, 0.58, 3.4, 18, 5.3], [20, 12, 0.87, 3.9, 24, 6.1], [20, 18, 1.30, 4.4, 31, 6.9], [20, 25, 1.81, 5.0, 38, 7.7]];
for (const [F, U, Hs, T, L, c] of ROWS) { const s = lakeSea({U, fetchKm: F}), tag = `lake ${F} km, wind ${U} m/s`;
  ok(Math.abs(s.Hs - Hs) <= Hs * 0.05 + 0.006, `${tag}: wave height ${s.Hs.toFixed(3)} m, research ${Hs}`); ok(Math.abs(s.T - T) <= T * 0.05 + 0.06, `${tag}: period ${s.T.toFixed(2)} s, research ${T}`);
  ok(Math.abs(s.L - L) <= L * 0.05 + 0.6, `${tag}: length ${s.L.toFixed(1)} m, research ${L}`); ok(Math.abs(s.c - c) <= c * 0.05 + 0.06, `${tag}: speed ${s.c.toFixed(2)} m/s, research ${c}`);
  ok(s.steep > 0.025 && s.steep < 0.07, `${tag}: lake waves are short and steep (height / length ${s.steep.toFixed(3)})`); ok(s.c < U, `${tag}: waves travel slower than the wind`); }
// research §13.3: the presets [name, U, Beaufort, Hs at 10 km, T, white %]
const PRE: [WindName, number, number, number, number, number][] = [['still', 0, 0, 0, 0, 0], ['draught', 0.75, 1, 0.04, 1.2, 0], ['breeze', 3.6, 3, 0.18, 2.1, 0.03], ['desert', 7.2, 4, 0.37, 2.6, 0.3], ['rushing', 10.5, 5, 0.54, 2.9, 1.2], ['squall', 16.5, 7, 0.84, 3.4, 5], ['storm', 24, 9, 1.23, 3.9, 20]];
for (const [name, U, B, Hs, T, W] of PRE) { const w = windFor(name), s = lakeSeaFor(w);
  near(windMs(w), U, 0.06, `${name}: wind speed m/s`); ok(beaufort(windMs(w)) === B, `${name}: force ${beaufort(windMs(w))}, research says ${B}`);
  ok(Math.abs(s.Hs - Hs) <= Hs * 0.05 + 0.012, `${name}: lake wave height ${s.Hs.toFixed(3)} m, research ${Hs}`); if (T) ok(Math.abs(s.T - T) <= T * 0.05 + 0.06, `${name}: period ${s.T.toFixed(2)} s, research ${T}`);
  ok(Math.abs(s.white * 100 - W) <= W * 0.12 + 0.012, `${name}: white share ${(s.white * 100).toFixed(3)} %, research ${W} %`); }
near(whiteShare(10) * 100, 1.0, 0.2, 'white share at 10 m/s, %'); near(whiteShare(15) * 100, 4, 0.5, 'white share at 15 m/s, %'); near(whiteShare(25) * 100, 22, 2, 'white share at 25 m/s, %');
ok(whiteDrawn(3.6) === 0 && whiteDrawn(3.8) > 0, 'no white horses are drawn under 3.7 m/s');
// research §15.1-15.2: fall speeds and slants
for (const [D, v] of [[0.5, 2.0], [1, 4.0], [2, 6.5], [3, 8.0], [5, 9.1]]) near(dropFall(D), v, 0.12, `a ${D} mm drop falls at (m/s)`);
for (const [U, a, b, c] of [[3, 56, 25, 18], [5, 68, 38, 29], [8, 76, 51, 41], [12, 81, 62, 53], [18, 84, 70, 63]]) { near(rainSlant(U, 0.5), a, 2, `drizzle slant in ${U} m/s wind`); near(rainSlant(U, 2), b, 2, `rain slant in ${U} m/s wind`); near(rainSlant(U, 5), c, 2, `big-drop slant in ${U} m/s wind`); }
ok(rainSlant(0) === 0, 'in still air rain falls straight down');
// research §13.6: glitter half-widths, degrees [U, at 10°, 30°, 60°]
for (const [U, a, b, c] of [[1, 1.8, 5.9, 17], [3, 2.7, 8.7, 25], [8, 4.0, 13, 35]]) { pct(glitterHalfWidth(U, 10), a, 0.08, `glitter half-width, wind ${U}, sun 10° up`); pct(glitterHalfWidth(U, 30), b, 0.08, `glitter half-width, wind ${U}, sun 30° up`); pct(glitterHalfWidth(U, 60), c, 0.08, `glitter half-width, wind ${U}, sun 60° up`); }
ok(glitterHalfWidth(8, 30) > glitterHalfWidth(1, 30) && glitterHalfWidth(3, 60) > glitterHalfWidth(3, 10), 'more wind = a wider path; a higher sun = a broader patch');
// research §14.11: cloud drift
near(cloudDriftPx(10, 2), 8, 2, 'cloud 2 km away in 10 m/s wind drifts (px/s)'); near(cloudDriftPx(10, 10), 2, 0.5, 'cloud 10 km away drifts (px/s)'); near(cloudDriftPx(10, 20), 1, 0.3, 'cloud 20 km away drifts (px/s)');
{ const gw = grainWaves(8); ok(gw.gap >= 3 && gw.gap <= 8 && gw.speed > 0, 'grain waves are 3-8 m apart'); ok(grainWaves(0).speed === 0, 'no wind, no waves in the grain'); }
// the wind object is ONE object: the same gust reaches every piece
{ const w = windFor('breeze', {seed: 7}); ok(w.speed(2.3, 400, 0) === w.speed(2.3, 400, 0), 'the wind is a pure function of time and place'); ok(windFor('still').speed(1, 0, 0) === 0, 'a still wind is still'); }

// ───────────────────────────── 2. SUN AND MOON ─────────────────────────────
console.log('2. sun and moon (SunMoon.ts)');
const NOON: [SeasonName, number, number, number, number][] = [['equinox', 58.2, 90, 12 + 7 / 60, 0], ['passover', 64.4, 82, 12 + 38 / 60, 6], ['june', 81.7, 62, 14 + 14 / 60, 23.4], ['december', 34.8, 117, 10 + 4 / 60, -23.4]];
for (const [season, noon, rise, len, dec] of NOON) { const s = sunAt({season, sunHour: 12});
  near(s.height, noon, 0.5, `${season}: noon height`); near(s.riseAz, rise, 2, `${season}: sunrise compass direction`); near(s.dayLength, len, 0.12, `${season}: hours of daylight`); near(s.decl, dec, 0.6, `${season}: declination`);
  near(s.az, 180, 0.5, `${season}: the noon sun is due south`); near(sunAt({season, sunHour: s.sunrise}).height, -0.83, 0.3, `${season}: at the sunrise hour the sun is on the horizon`);
  near(sunAt({season, sunHour: s.sunrise + 0.01}).az, rise, 2.5, `${season}: it rises where the formula says`); ok(sunAt({season, sunHour: 9}).az < 180 && sunAt({season, sunHour: 15}).az > 180, `${season}: morning sun in the east, afternoon sun in the west`); }
// research §14.2: sun height by hour [hour, equinox, passover, june, december (null = below)]
for (const [h, e, p, j, d] of [[6, 0, 3, 12, null], [8, 25, 28.5, 37, 10], [10, 47, 52, 62, 28], [12, 58, 64, 82, 35], [14, 47, 52, 62, 28], [16, 25, 28.5, 37, 10], [18, 0, 3, 12, null]] as [number, number, number, number, number | null][]) {
  near(sunAt({season: 'equinox', sunHour: h}).height, e, 1.3, `equinox, hour ${h}: height`); near(sunAt({season: 'passover', sunHour: h}).height, p, 1.3, `Passover, hour ${h}: height`); near(sunAt({season: 'june', sunHour: h}).height, j, 1.3, `June, hour ${h}: height`);
  if (d == null) ok(sunAt({season: 'december', sunHour: h}).height < 0, `December, hour ${h}: the sun is below the horizon`); else near(sunAt({season: 'december', sunHour: h}).height, d, 1.3, `December, hour ${h}: height`); }
near(sunAt({season: 'passover', sunHour: hourOfDay(3)}).height, 41, 1.5, 'Passover, the third hour: sun height'); near(sunAt({season: 'passover', sunHour: hourOfDay(6)}).height, 64, 1.5, 'Passover, the sixth hour: sun height'); near(sunAt({season: 'passover', sunHour: hourOfDay(9)}).height, 41, 1.5, 'Passover, the ninth hour: sun height');
{ const dH = hourOfDay(1, {season: 'december', seasonal: true}) - hourOfDay(0, {season: 'december', seasonal: true}), jH = hourOfDay(1, {season: 'june', seasonal: true}) - hourOfDay(0, {season: 'june', seasonal: true});
  near(dH * 60, 50, 2, 'a December hour, minutes'); near(jH * 60, 71, 2, 'a June hour, minutes'); const w = watchOfNight(4, {season: 'passover'}); near(w.to - 24, sunAt({season: 'passover', sunHour: 12}).sunrise, 0.02, 'the fourth watch ends at sunrise'); }
// research §14.5: shadows
for (const [h, k] of [[3, 19], [5, 11], [10, 5.7], [28, 1.9], [35, 1.4], [41, 1.15], [58, 0.62], [64, 0.48], [82, 0.15]]) ok(Math.abs(shadowLength(h) - k) <= k * 0.04 + 0.012, `shadow length at sun height ${h}°: got ${shadowLength(h).toFixed(3)}, research says ${k}`);
// research §14.3: twilight
ok(twilight(30) === 'day' && twilight(5) === 'golden' && twilight(-3) === 'civil' && twilight(-9) === 'nautical' && twilight(-15) === 'astronomical' && twilight(-25) === 'night', 'twilight names by sun height');
{ const s = sunAt({season: 'passover', sunHour: 12}), t6 = [0.2, 0.3, 0.4, 0.5, 0.6].map((d) => sunAt({season: 'passover', sunHour: s.sunset + d}).height); ok(t6[0] > -6 && t6[4] < -6, `it stays easy to see for about 25 minutes after sunset (sun at ${t6.map((v) => v.toFixed(1)).join(', ')})`); }
// research §14.4: disc size, moon
near(discPx({viewDegWide: 32}), 17, 1, 'true sun disc at a 32° wide frame, px'); near(discPx({viewDegWide: 20}), 28, 1.2, 'true disc at a 20° view, px'); near(discPx({viewDegWide: 60}), 9, 1, 'true disc at a 60° view, px');
near(moonAt({season: 'passover', sunHour: 24, phase: 0.5}).height, 52, 5, 'full moon at midnight, Passover: height'); near(moonAt({season: 'december', sunHour: 24, phase: 0.5}).height, 82, 5, 'full moon at midnight, late December: height'); near(moonAt({season: 'june', sunHour: 24, phase: 0.5}).height, 35, 5, 'full moon at midnight, late June: height');
for (const season of ['equinox', 'passover', 'june', 'december'] as SeasonName[]) { const s = sunAt({season, sunHour: 12}), mr = moonAt({season, sunHour: s.sunset, phase: 0.5}), ms = moonAt({season, sunHour: s.sunrise + 24, phase: 0.5});
  ok(Math.abs(mr.height) < 7 && mr.az < 180, `${season}: the full moon rises in the east at sunset (height ${mr.height.toFixed(1)}°, compass ${mr.az.toFixed(0)}°)`); ok(Math.abs(ms.height) < 7 && ms.az > 180, `${season}: the full moon sets in the west at sunrise (height ${ms.height.toFixed(1)}°)`);
  near(moonAt({season, sunHour: 24, phase: 0.5}).lit, 1, 0.001, `${season}: a full moon is fully lit`); near(skyAngle(sunAt({season, sunHour: 20}), moonAt({season, sunHour: 20, phase: 0.5})), 180, 3, `${season}: the full moon is opposite the sun`); }
near(moonAt({season: 'passover', sunHour: 19, phase: 0.25}).lit, 0.5, 0.001, 'a first-quarter moon is half lit'); ok(moonAt({season: 'passover', sunHour: 12, phase: 0}).lit < 0.001, 'a new moon is dark');
{ const m = moonAt({season: 'passover', sunHour: 19, phase: 0.08}); ok(m.height > 0 && m.az > 230, `a young crescent hangs low in the west after sunset (height ${m.height.toFixed(0)}°, compass ${m.az.toFixed(0)}°)`);
  ok(m.litAngle > 90 && m.litAngle < 180, `its lit side faces down and to the right, toward the set sun (${m.litAngle.toFixed(0)}° clockwise from straight up)`); const aut = moonAt({season: 'tabernacles', sunHour: 18.6, phase: 0.08}), spr = moonAt({season: 'passover', sunHour: 19, phase: 0.08});
  const lie = (a: number) => Math.abs(180 - a); warn(lie(spr.litAngle) < lie(aut.litAngle), `the spring evening crescent lies more on its back than the autumn one (spring ${spr.litAngle.toFixed(0)}°, autumn ${aut.litAngle.toFixed(0)}°)`); }
// research §14.8: stars in one 32° x 54° frame
for (const [lim, cnt] of [[2, 2], [3, 7], [4, 20], [5, 70], [6, 200], [7, 600]]) pct(starsInFrame(lim), cnt, 0.25, `stars in frame to magnitude ${lim}`);
{ const night = sunAt({season: 'passover', sunHour: 24}); near(starLimit(night, moonAt({season: 'passover', sunHour: 24, phase: 0.5})), 4, 0.3, 'faintest star under the Passover full moon'); near(starLimit(night, moonAt({season: 'passover', sunHour: 24, phase: 0.25})), 5, 0.3, 'faintest star under a half moon');
  near(starLimit(night, null), 7, 0.01, 'faintest star on a dark ancient night'); ok(starLimit(sunAt({season: 'passover', sunHour: 12})) === 0 && starLimit(sunAt({season: 'passover', sunHour: 18.2})) === 0, 'no stars by day or just after sunset'); }
// the key light for a 3D set, and the sky on a 2D frame
{ const s = sunAt({season: 'passover', sunHour: 9}), k = keyDirFor(s, 180); near(Math.hypot(...k), 1, 1e-6, 'the key direction is one unit long'); near(Math.asin(k[1]) * 180 / Math.PI, s.height, 0.01, 'its height is the sun\'s height');
  ok(k[0] < 0 && k[2] < 0, 'camera looking south at 9 in the morning: the sun is ahead and to the LEFT (east)'); const k2 = keyDirFor(s, 0); ok(k2[0] > 0 && k2[2] > 0, 'camera looking north: the same sun is behind and to the right');
  const p = skyToScreen(sunAt({season: 'december', sunHour: 12}), {camHeading: 180, horizon: 1100, f: 1883}); ok(p.front && Math.abs(p.x - 540) < 2 && p.y < 0, 'December noon sun, camera looking south: straight ahead and above the top of this frame (35° up)');
  const r = skyToScreen(sunAt({season: 'passover', sunHour: 6.2}), {camHeading: 90, horizon: 1100, f: 1883}); ok(r.inView && r.y < 1100 && r.y > 850, `Passover sunrise, camera looking east: the sun is in frame just above the horizon (y ${r.y.toFixed(0)})`);
  ok(!skyToScreen(sunAt({season: 'passover', sunHour: 17}), {camHeading: 90, horizon: 1100}).front, 'an afternoon sun is behind a camera that looks east'); }

// ───────────────────────────── 3. AIR ─────────────────────────────
console.log('3. air (Air.ts)');
// research §16: 30 cells [distance m, V=100 km, 40, 15, 4, 1]
for (const [d, a, b, c, e, f] of [[100, 1.0, 0.99, 0.97, 0.91, 0.68], [500, 0.98, 0.95, 0.88, 0.61, 0.14], [2000, 0.92, 0.82, 0.59, 0.14, 0], [5000, 0.82, 0.61, 0.27, 0.01, 0], [10000, 0.68, 0.38, 0.07, 0, 0], [30000, 0.31, 0.05, 0, 0, 0]])
  [[100, a], [40, b], [15, c], [4, e], [1, f]].forEach(([V, k]) => near(airK(d, V * 1000), k, 0.02, `contrast left at ${d} m when you can see ${V} km`));
{ const air = airFor('clear'); ok(hazeMix('#3A5A2A', 0, air) === '#3a5a2a', 'at no distance a colour is itself'); ok(hazeMix('#3A5A2A', air.V * 10, air) === air.tint.toLowerCase(), 'at ten times the visual range it is the horizon colour');
  const vals = [0, 500, 2000, 8000, 30000].map((d) => valueOf(hazeMix('#2A3A22', d, air))); ok(vals.every((v, i) => i === 0 || v >= vals[i - 1] - 1e-6), `a dark hill gets lighter with every step of distance (${vals.map((v) => v.toFixed(0)).join(', ')})`);
  const dk = valueOf(hazeMix('#20301C', 6000, air)) - valueOf('#20301C'), lt = valueOf('#E8E0C8') - valueOf(hazeMix('#E8E0C8', 6000, air)); ok(dk > Math.abs(lt), `darks lift more than lights change (dark +${dk.toFixed(1)}, light ${(-lt).toFixed(1)})`);
  ok(inkAt(0, air).w === 4 && inkAt(2500, air).w === 0 && inkAt(800, air).w < inkAt(100, air).w, 'ink lines thin with distance and stop past 2 km'); }
for (const name of Object.keys(AIR) as AirName[]) { const air = airFor(name), fog = fogForRig(air);
  near(rigFogAt(distanceForK(0.5, air.V), fog), 0.5, 0.01, `${name}: the 3D fog is half way where half the contrast is gone`); ok(rigFogAt(0, fog) === 0, `${name}: no 3D fog at the camera`); ok(fog[2] > fog[1] && fog[1] >= 0, `${name}: fog distances are in order`);
  const worst = Math.max(...[0.05, 0.1, 0.2, 0.3].map((u) => Math.abs(rigFogAt(u * air.V, fog) - (1 - airK(u * air.V, air.V))))); ok(worst < 0.27, `${name}: the 3D fog stays within a quarter of the real law (worst ${worst.toFixed(2)})`); }
{ const far = 10_000; near(airK(far, airFor('summerHaze').V), 0.07, 0.02, 'the far shore of the lake (10 km) on a hazy summer day keeps 7 % of its contrast'); ok(airK(far, airFor('clearWinter').V) > 0.55, 'on a clear winter morning the far shore is crisp'); ok(airFor('dust').V >= 2000 && airFor('dust').V <= 10000, 'a dust day: you can see 2-10 km'); }

// ───────────────────────────── 4. THE SKY DOME ─────────────────────────────
console.log('4. sky dome (SkyKit.tsx)');
const V32: SkyView = {f: 540 / Math.tan(16 * Math.PI / 180), horizon: 1100, heading: 180};      // a frame 32° wide, looking south
near(viewDegWide(V32), 32, 0.01, 'the test frame is 32° wide');
for (const h of [1, 6, 20, 40, 64]) { const c = skyColours(h); ok(valueOf(c.hzFar) > valueOf(c.zenith) && valueOf(c.mid) > valueOf(c.zenith), `sun ${h}° up: the horizon is lighter than the zenith`); if (h < 20) ok(valueOf(c.hzSun) >= valueOf(c.hzFar), `sun ${h}° up: the horizon is lighter on the sun's side`); }
for (const h of [-18, -10, -6]) ok(valueOf(skyColours(h).hzFar) >= valueOf(skyColours(h).zenith) && valueOf(skyColours(h).zenith) > 1, `sun ${h}°: the night sky is never pure black and the horizon is a little lighter`);
ok(valueOf(skyColours(-18, {moon: moonAt({season: 'passover', sunHour: 24, phase: 0.5})}).mid) > valueOf(skyColours(-18).mid), 'a full moon lifts the night sky');
{ const d = skyColours(50, {weather: 'dust'}), cl = skyColours(50); const sat = (h: string) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return (Math.max(...c) - Math.min(...c)) / Math.max(...c); };
  ok(sat(d.zenith) < sat(cl.zenith) * 0.6 && parseInt(d.zenith.slice(1, 3), 16) > parseInt(d.zenith.slice(5, 7), 16), 'a dust day: a milky tan sky, not blue'); }
{ // the sun ahead and low: drawn, small; the same sun beside a head: not drawn
  const east: SkyView = {...V32, heading: 84}, sun = sunAt({season: 'passover', sunHour: 6.45}), m = skyModel({view: east, sun});
  ok(m.disc.draw, `a sun ${sun.height.toFixed(1)}° up straight ahead is drawn (${m.disc.why})`); ok(m.disc.r <= m.disc.trueR * 2.5 + 1e-6 && m.disc.r >= m.disc.trueR, `the disc is at most 2.5 x its true size (${(m.disc.r * 2).toFixed(0)} px across, true ${(m.disc.trueR * 2).toFixed(0)} px)`);
  ok(skyModel({view: east, sun, cheat: 9}).disc.r <= m.disc.trueR * 2.5 + 1e-6, 'a bigger cheat is refused'); near(m.disc.trueR * 2, 17, 1.2, 'true disc at this view, px');
  const head = {x: m.disc.x - 40, y: m.disc.y - 20, w: 120, h: 150}, g = skyModel({view: east, sun, protect: [head]}); ok(!g.disc.draw && /head/.test(g.disc.why), 'no disc beside or behind a head');
  const farHead = {x: m.disc.x + 420, y: m.disc.y + 300, w: 120, h: 150}; ok(skyModel({view: east, sun, protect: [farHead]}).disc.draw, 'a head far from the sun does not hide it');
  ok(!skyModel({view: {...V32, heading: 264}, sun}).disc.draw, 'no disc when the sun is behind the camera'); ok(!skyModel({view: east, sun, weather: 'storm'}).disc.draw, 'no disc through a storm deck');
  const svg = renderToStaticMarkup(React.createElement('svg', null, React.createElement(SkyDome2D, {view: east, sun})));
  ok(!/radialGradient/.test(svg), 'the dome has no round glow at all'); ok((svg.match(/<circle/g) ?? []).length <= 2, 'the sun is one disc and one small soft edge, nothing more'); ok(!/<circle[^>]*fill="none"/.test(svg) && !/<circle[^>]*stroke=/.test(svg), 'no ring element');
  const side = skyModel({view: {...V32, heading: 174}, sun}); ok(side.warmL > side.warmR + 0.05, `camera looking south at sunrise: the left (east) side of the sky is the warm one (${side.warmL.toFixed(2)} against ${side.warmR.toFixed(2)})`);
  const pre = sunAt({season: 'passover', sunHour: 5.55}); ok(skyModel({view: {...V32, heading: 264}, sun: pre}).antiBand > 0.5, `before sunrise (sun ${pre.height.toFixed(1)}°), looking west: the pink band is there`); ok(skyModel({view: east, sun: pre}).antiBand === 0, 'looking toward the sun there is no pink band');
  ok(skyModel({view: {...V32, heading: 264}, sun: sunAt({season: 'passover', sunHour: 9})}).antiBand === 0, 'no pink band by day');
  const dusk = sunAt({season: 'passover', sunHour: 18.95}); ok(skyModel({view: {...V32, heading: 278}, sun: dusk}).afterglow > 0.3, `at dusk (sun ${dusk.height.toFixed(1)}°), looking west: a thin afterglow lies on the horizon`); ok(skyModel({view: {...V32, heading: 98}, sun: dusk}).afterglow === 0, 'no afterglow in the east at dusk'); }

// ───────────────────────────── 5. THE NIGHT ─────────────────────────────
console.log('5. night sky (SkyKit.tsx)');
{ const up: SkyView = {...V32, horizon: 1900}, topE = Math.atan(1900 / up.f) * 180 / Math.PI, area = 32 * Math.sin(topE * Math.PI / 180) * 180 / Math.PI, seeds = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
  for (const [lim, whole] of [[4, 513], [5, 1602], [6, 4800], [7, 14000]]) { const want = whole * area / 41253, got = seeds.reduce((a, sd) => a + starField({view: up, limit: lim, seed: sd, noAir: true}).length, 0) / seeds.length;
    pct(got, want, 0.25, `stars to magnitude ${lim} in a frame of ${area.toFixed(0)} square degrees (the research table scaled to this frame)`); }
  const band = (a: number, b: number) => seeds.reduce((s2, sd) => s2 + starField({view: up, limit: 6, seed: sd}).filter((s) => s.elev >= a && s.elev < b).length, 0) / (Math.sin(b * Math.PI / 180) - Math.sin(a * Math.PI / 180));
  ok(band(8, 12) < band(38, 45) * 0.5, `stars thin toward the horizon: the density 10° up is under half the density high up (${(band(8, 12) / band(38, 45)).toFixed(2)})`);
  ok(seeds.every((sd) => starField({view: up, limit: 7, seed: sd}).every((s) => s.elev >= 2.5)), 'no star in the lowest 2.5°'); ok(starField({view: up, limit: 0}).length === 0, 'no stars when the limit is zero (day)');
  ok(JSON.stringify(starField({view: up, limit: 6, seed: 4})) === JSON.stringify(starField({view: up, limit: 6, seed: 4})), 'stars keep their places on every frame');
  const s4 = starField({view: up, limit: 4, seed: 4}), s6 = starField({view: up, limit: 6, seed: 4}); ok(s4.every((a) => s6.some((b) => b.x === a.x && b.y === a.y)), 'the stars of a moonlit night are the brightest stars of the dark night, in the same places');
  ok(seeds.every((sd) => starField({view: up, limit: 7, seed: sd}).filter((s) => s.warm).length <= 3), 'at most three warm stars in a frame'); ok(s6.every((s) => s.r <= 2 && s.r > 0.5), 'stars are 1 to 4 px across');
  const lowTw = s6.filter((s) => s.elev < 12).map((s) => s.tw), highTw = s6.filter((s) => s.elev > 40).map((s) => s.tw); ok(Math.min(...lowTw, 1) > Math.max(...highTw, 0), 'stars near the horizon twinkle more than stars overhead');
  // Passover night, the real case
  const sun = sunAt({season: 'passover', sunHour: 23}), full = moonAt({season: 'passover', sunHour: 23, phase: 0.5}), geth: SkyView = {...V32, heading: 150}, nPass = seeds.reduce((a, sd) => a + starField({view: geth, limit: starLimit(sun, full), seed: sd}).length, 0) / seeds.length;
  ok(nPass >= 2 && nPass <= 26, `Passover night under the full moon: a handful of stars in the frame (${nPass.toFixed(1)} on average with the horizon at mid-frame), not hundreds`);
  const mk = (moon: ReturnType<typeof moonAt> | null) => renderToStaticMarkup(React.createElement('svg', null, React.createElement(NightSky, {view: geth, t: 1, sun, moon})));
  ok(!/C8D2F0/.test(mk(full)), 'no Milky Way under a full moon'); ok(/C8D2F0/.test(mk(null)), 'a dark night with no moon shows the Milky Way'); ok(!/C8D2F0/.test(mk(moonAt({season: 'passover', sunHour: 23, phase: 0.3}))), 'no Milky Way when the moon is more than a quarter lit');
  // the lit side of the moon faces the sun, as measured on the SCREEN
  const eve = 18.9, west: SkyView = {...V32, heading: 262}, m = moonAt({season: 'passover', sunHour: eve, phase: 0.1}), s2 = sunAt({season: 'passover', sunHour: eve});
  const pm = skyToScreen(m, {camHeading: west.heading, f: west.f, horizon: west.horizon}), ps = skyToScreen(s2, {camHeading: west.heading, f: west.f, horizon: west.horizon});
  const scr = (Math.atan2(ps.x - pm.x, -(ps.y - pm.y)) * 180 / Math.PI + 360) % 360; ok(Math.abs(((scr - m.litAngle + 540) % 360) - 180) <= 10, `the moon's lit side points at the sun on screen (drawn ${m.litAngle.toFixed(0)}°, measured ${scr.toFixed(0)}°)`); }

// ───────────────────────────── 6. CLOUDS ─────────────────────────────
console.log('6. clouds (SkyKit.tsx)');
{ const view: SkyView = {...V32, horizon: 1500}, fld = cloudField({view, kind: 'cumulus', cover: 0.3, seed: 5});
  ok(fld.length >= 8, `a cumulus sky has clouds in frame (${fld.length})`);
  for (const [km, px] of [[5, 370], [10, 190], [20, 95], [40, 48]]) pct(view.f * 1000 / (km * 1000), px, 0.15, `a 1 km cloud ${km} km away is this wide, px`);
  warn(Math.abs(view.f * 1000 / 2000 - 800) <= 800 * 0.2, `a 1 km cloud 2 km away: ${(view.f * 1000 / 2000).toFixed(0)} px on the flat picture; the research table (800) measured the angle`);
  ok(fld.every((c) => Math.abs(c.w - view.f * c.Wm / c.Z) < 1e-6), 'every cloud is as wide on screen as its distance says'); ok(fld.every((c) => Math.abs((view.horizon - c.yBase) * c.Z / view.f - c.base) <= c.base * 0.03), 'all bases of the layer stand at ONE height');
  const byZ = [...fld].sort((a, b) => a.Z - b.Z); ok(byZ.every((c, i) => i === 0 || c.yBase >= byZ[i - 1].yBase - 1e-6), 'farther clouds sit lower, toward the horizon'); ok(byZ.every((c, i) => i === 0 || c.w / c.Wm <= byZ[i - 1].w / byZ[i - 1].Wm + 1e-9), 'a cloud never gets bigger with distance');
  const farOnes = fld.filter((c) => c.Z > 3 * c.Wm && c.under < c.th * 2.2); ok(farOnes.length > 3 && farOnes.every((c) => Math.abs(c.under / c.w - c.base / c.Z) <= (c.base / c.Z) * 0.2), 'the underside you can see is base height / distance of the width');
  const gaps = (lo: number, hi: number) => { const r = fld.filter((c) => c.Z >= lo && c.Z < hi).sort((a, b) => a.x - b.x); return r.length < 2 ? 9e9 : (r[r.length - 1].x - r[0].x) / (r.length - 1); }; ok(gaps(20000, 60000) < gaps(3000, 9000), 'gaps close up toward the horizon');
  for (const c of fld.filter((q) => q.w > 80).slice(0, 12)) { const {top} = cloudOutline(c), pts: [number, number][] = [...top, [c.x + c.w / 2, c.yBase], [c.x - c.w / 2, c.yBase]], gx = pts.reduce((a, p2) => a + p2[0], 0) / pts.length, gy = pts.reduce((a, p2) => a + p2[1], 0) / pts.length, rr = pts.map((p2) => Math.hypot(p2[0] - gx, p2[1] - gy));
    ok((Math.max(...rr) - Math.min(...rr)) / (rr.reduce((a, b) => a + b, 0) / rr.length) > 0.12, 'a cloud is never a circle'); ok(top.every((p2) => p2[1] <= c.yBase + c.under / 2 + 0.5), 'the heaps rise from a flat base'); ok(c.th / c.w < 1, 'a fair-weather heap is wider than tall');
    // no fingers: between its two ends the top never falls back to the base, and it has more than one hump but not a comb
    const hg = top.map((p2, k) => (c.yBase + c.under / 2) - p2[1]).slice(6, -6), mx = Math.max(...hg); let humps = 0; for (let k = 1; k < hg.length - 1; k++) if (hg[k] > hg[k - 1] && hg[k] >= hg[k + 1] && hg[k] > mx * 0.3) humps++;
    ok(Math.min(...hg) > mx * 0.12, `no gaps down to the base inside a cloud (lowest inner point ${(Math.min(...hg) / mx * 100).toFixed(0)} % of its height)`); ok(humps >= 1 && humps <= 9, `a cloud has a few rounded tops, not a comb (${humps})`);
    const tallest = hg.indexOf(mx) / (hg.length - 1); warn(Math.abs(tallest - 0.5) > 0.03, `the highest point is off the middle (${tallest.toFixed(2)})`); }
  const tw = cloudField({view, kind: 'towers', seed: 5}); ok(tw.some((c) => c.Tm > c.Wm), 'towering heaps are taller than wide');
  const deck = cloudField({view, kind: 'stormDeck', seed: 5}); ok(deck.length >= 6 && deck.every((c) => c.base < 1000), 'a storm deck is low and covers the sky');
  for (const kind of ['cumulus', 'towers', 'stormDeck', 'stratocumulus', 'altocumulus', 'cirrus'] as CloudKind[]) { const f2 = cloudField({view, kind, seed: 9, max: 46}); ok(f2.length > 0 && f2.length <= 46, `${kind}: 1 to 46 clouds in frame (${f2.length})`);
    const svg = renderToStaticMarkup(React.createElement('svg', null, React.createElement(CloudField, {view, kind, t: 2, sun: sunAt({season: 'passover', sunHour: 9}), colours: skyColours(41), seed: 9}))); ok(!/<circle/.test(svg) && !/stroke="#1/.test(svg), `${kind}: no ball shapes and no ink outline`); }
  // drift: along the wind, slow, and exactly what the distance gives
  const w = windFor('breeze', {dir: 0}), a0 = cloudField({view, kind: 'cumulus', cover: 0.3, seed: 5, t: 0, wind: w}), a1 = cloudField({view, kind: 'cumulus', cover: 0.3, seed: 5, t: 1, wind: w}), pairs = a0.map((c) => [c, a1.find((d) => d.id === c.id)] as const).filter((p2) => p2[1]);
  ok(pairs.length > 5 && pairs.every(([c, d]) => d!.x > c.x), 'clouds drift the way the wind blows'); ok(pairs.every(([c, d]) => Math.abs((d!.x - c.x) - view.f * windMs(w) * 1.6 / c.Z) < 0.05), 'each cloud drifts as fast as its distance says');
  ok(pairs.filter(([c]) => c.Z > 10000).every(([c, d]) => d!.x - c.x < 4), 'clouds beyond 10 km move under 4 px a second in a breeze: they hardly move in one shot');
  const hazy = cloudField({view, kind: 'cumulus', seed: 5, air: airFor('summerHaze')}); ok(hazy.filter((c) => c.Z > 30000).every((c) => c.k < 0.05) && hazy.filter((c) => c.Z < 5000).every((c) => c.k > 0.25), 'far clouds sink into the haze, near ones keep their white'); }

// ───────────────────────────── 7. THE LAND ─────────────────────────────
console.log('7. the land (Land.ts, LandKit.tsx)');
{ const stat = (a: number[]) => { const m = a.reduce((x, y) => x + y, 0) / a.length; return {m, sd: Math.sqrt(a.reduce((x, y) => x + (y - m) * (y - m), 0) / a.length), min: Math.min(...a), max: Math.max(...a)}; };
  const line = (land: Land, Z: number, half: number, nn = 200) => Array.from({length: nn}, (_, i) => land.H(-half + (2 * half * i) / (nn - 1), Z));
  const tops = (h: number[]) => h.filter((v, i) => i > 1 && i < h.length - 2 && v > h[i - 1] && v >= h[i + 1] && v > h[i - 2] && v >= h[i + 2]);
  for (const id of LAND_NAMES) for (const seed of [1, 4, 9]) { const land = landFor(id, {seed});
    const hs = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => land.H(i * 311 - 900, 200 + i * 700)); ok(hs.every((v) => Number.isFinite(v)), `${id} seed ${seed}: heights are numbers`);
    ok(Math.abs(land.H(120, 340) - landFor(id, {seed}).H(120, 340)) < 1e-9, `${id}: the same seed gives the same land`); ok(land.far >= 3000 && land.look.length > 20, `${id}: has a far limit and a plain-words look`);
    // no ruler-straight ridges, no mirror-image hills (research §10, checklist 17)
    const h = line(land, 2500, 3000), sl = h.slice(1).map((v, i) => Math.atan2(v - h[i], 6000 / 199) * 57.3); let run = 1, longest = 1; for (let i = 1; i < sl.length; i++) { run = Math.abs(sl[i] - sl[i - 1]) < 0.4 && Math.abs(sl[i]) > 1.5 ? run + 1 : 1; longest = Math.max(longest, run); }
    ok(longest < 50, `${id} seed ${seed}: no ruler-straight slope longer than a quarter of the view (${longest} of 199 samples)`);
    const s = stat(h); if (s.sd > 3) { const peak = h.indexOf(s.max), w = Math.min(peak, h.length - 1 - peak, 40); if (w > 10) { let a = 0, b = 0, c2 = 0; for (let k = 1; k <= w; k++) { const l = h[peak - k] - s.m, r = h[peak + k] - s.m; a += l * r; b += l * l; c2 += r * r; } const flank = stat(Array.from({length: w}, (_, k) => Math.abs(h[peak - k - 1] - h[peak + k + 1]))).m;
      const local = Math.max(...h.slice(peak - w, peak + w + 1)) - Math.min(...h.slice(peak - w, peak + w + 1));
      // a flat-topped ridge has two level sides: only a hill with real flanks can be a mirror image
      if (local > 0.25 * (s.max - s.min)) ok(flank > 0.02 * local, `${id} seed ${seed}: the two sides of the highest hill differ (mean gap ${flank.toFixed(1)} m of ${local.toFixed(0)} m)`); } } }
  { const land = landFor('judeanHills', {seed: 4}), t = tops(line(land, 1800, 6000, 400)).concat(tops(line(land, 4200, 6000, 400))), big = t.filter((v) => v > stat(t).m), s = stat(big);
    ok(big.length >= 3 && s.sd / Math.max(1, s.max - Math.min(...line(land, 1800, 6000, 400))) < 0.3, `Judean hills: the tops stand near one level (${big.length} tops, spread ${s.sd.toFixed(0)} m)`); }
  { const land = landFor('tabor', {seed: 1}), top = land.H(250, 6200), around = [0, 1, 2, 3, 4, 5].map((i) => land.H(250 + Math.cos(i) * 2600, 6200 + Math.sin(i) * 2600)), rise = top - Math.max(...around);
    ok(rise > 300 && rise < 520, `Tabor stands about 430 m above its plain (${rise.toFixed(0)} m)`); const half = land.H(250 + 750, 6200) - Math.max(...around); ok(half > rise * 0.6, `Tabor is a dome, not a cone: half-way out it still has ${(100 * half / rise).toFixed(0)} % of its height`); }
  { const land = landFor('galileeBasin', {seed: 2, at: [0, -9]}); ok(land.water === 0 && !isWater(land, 0, 4) && isWater(land, 0, 40), 'the lake: dry at the camera, water 40 m out'); let z = 4; while (!isWater(land, 0, z) && z < 60) z += 0.25; ok(z > 9 && z < 25, `the waterline lies ${z.toFixed(1)} m ahead`);
    ok(isWater(land, 0, 6000) && !isWater(land, 0, 16000), 'the lake is about 13 km across to the far shore'); const far = Math.max(...[13000, 15000, 18000, 22000].map((Z) => land.H(0, Z))); ok(far > 250 && far < 600, `the far plateau stands a few hundred metres above the lake (${far.toFixed(0)} m)`); }
  { const land = landFor('jordanValley', {seed: 2}); ok(!!land.wet, 'the Jordan has a river'); const widths: number[] = []; for (let Z = 200; Z < 4000; Z += 380) { let w = 0; for (let X = -3000; X < 3000; X += 2) if (land.wet!(X, Z)) w += 2; if (w > 0) widths.push(w); }
    ok(widths.length >= 4, 'the river crosses most lines across the valley'); warn(widths.every((w) => w >= 18 && w <= 140), `river width across a straight line 18-140 m, wider only where it is cut on a slant (${widths.map((w) => w.toFixed(0)).join(', ')})`); }
  { const land = landFor('judeanDesert', {seed: 3}); ok(land.water === -440 || (land.water ?? 0) < -300, 'the desert falls to the Dead Sea, far below sea level'); const top = [0, 1, 2, 3, 4].map((i) => land.H(i * 700 - 1400, 500)).reduce((a, b) => a + b, 0) / 5; ok(top - land.water! > 400 && land.H(0, 25000) < land.water!, `the wilderness stands far above the Dead Sea and falls to it (${(top - land.water!).toFixed(0)} m above; real fall from the desert edge about 900 m)`); }
  { const land = landFor('sinai', {seed: 2}), t = tops(line(land, 5000, 6000, 400)); ok(t.length >= 4 && stat(t).sd > 40, `Sinai: many peaks of different heights (${t.length}, spread ${stat(t).sd.toFixed(0)} m)`); }
  ok(greenness(3) > 0.9 && greenness(8) < 0.1 && greenness(11) > greenness(9), 'the land is green in March, burnt in August, greening again after the first rain');
  // the slices: far to near, every near band thin, the water flat, the far land hazed
  const view: LandView = {f: 1883, horizon: 900, heading: 110, camH: 1.7}, land = landFor('galileeBasin', {seed: 2, at: [0, -9]}), sun = sunAt({season: 'passover', sunHour: 9}), m = skyModel({view, sun}), air = airFor('spring');
  const sl = landSlices({view, land, sun, air, light: m, horizonColour: m.horizonMid, month: 4}); ok(sl.length > 100 && sl.length < 420, `the land is cut into ${sl.length} slices`); ok(sl.every((s, i) => i === 0 || s.Z >= sl[i - 1].Z), 'slices are in order of distance');
  const wat = sl.flatMap((s) => s.pts.filter((p) => p.water)); ok(wat.length > 500 && wat.every((p) => p.h === 0), 'every water sample lies at the water level'); ok(sl.every((s) => s.pts.every((p) => /^#[0-9a-f]{6}$/i.test(p.colour) && Number.isFinite(p.y))), 'every sample has a colour and a place');
  const nearS = sl.filter((s) => s.Z < 30).map((s) => view.horizon + (view.f * 1.7) / s.Z).sort((a, b) => a - b); let gap = 0; for (let i = 1; i < nearS.length; i++) if (nearS[i] < 1920) gap = Math.max(gap, nearS[i] - nearS[i - 1]); ok(gap < 40, `near ground bands are thin (largest ${gap.toFixed(0)} px)`);
  const nearC = sl[0].pts[50].colour, farC = sl[sl.length - 1].pts[50].colour, dF = Math.abs(valueOf(farC) - valueOf(m.horizonMid)), dN = Math.abs(valueOf(nearC) - valueOf(m.horizonMid)); ok(dF < dN + 3, `far land sits closer to the horizon's value than near land (${dF.toFixed(0)} against ${dN.toFixed(0)})`);
  ok(canSee(land, 1.7, 0, 30) && standSpot('judeanHills', 4, {want: 'across'}).every(Number.isFinite), 'the camera can see the water; a standing spot is found'); }

// ───────────────────────────── 8. PLANTS ─────────────────────────────
console.log('8. plants in one wind (PlantKit.tsx)');
{ const names = Object.keys(TREE_SPECIES) as SpeciesName[];
  for (const sp of names) { const S = TREE_SPECIES[sp]; for (const seed of [1, 7, 23]) for (const age of [0.3, 0.9]) { const p = planTree(sp, seed, 4, age);
      ok(p.H >= S.h[0] * 0.5 && p.H <= S.h[1] * 1.05, `${S.name}: height ${p.H.toFixed(1)} m inside its real range ${S.h[0]}-${S.h[1]} m`); ok(p.W / p.H > S.wide * 0.55 && p.W / p.H < S.wide * 1.6, `${S.name}: crown width / height ${(p.W / p.H).toFixed(2)} near ${S.wide}`);
      if (S.habit === 'round' || S.habit === 'parasol') { ok(p.clumps.length >= 4, `${S.name}: a crown of several leaf masses (${p.clumps.length})`); ok(p.clumps.every((c) => c.y <= p.H * 1.02 && c.y > p.H * S.trunk * 0.5), `${S.name}: leaf masses sit in the crown, not on the trunk or above the tree`);
        const kids = p.segs.filter((s) => s.order === 1); ok(kids.length >= 2 && kids.every((s) => s.w0 < p.segs[0].w0), `${S.name}: limbs are thinner than the trunk`); } } }
  ok(TREE_SPECIES.olive.wide >= 1 && TREE_SPECIES.olive.wide <= 1.5 && TREE_SPECIES.cypress.wide >= 0.1 && TREE_SPECIES.cypress.wide <= 0.2 && TREE_SPECIES.acacia.wide >= 2 && TREE_SPECIES.acacia.wide <= 4, 'crown shapes: olive 1.0-1.5 wide, cypress column 0.1-0.2, acacia 2-4');
  ok(planTree('fig', 1, 2, 0.6).bare && !planTree('fig', 1, 5, 0.6).bare, 'the fig is bare in February and in leaf in May'); ok(planTree('almond', 1, 2, 0.6).blossom && !planTree('almond', 1, 4, 0.6).blossom, 'the almond blossoms in February on bare wood'); ok(!planTree('olive', 1, 1, 0.6).bare && !planTree('datePalm', 1, 1, 0.6).bare, 'olive and palm keep their leaves all year');
  ok(TREE_SPECIES.datePalm.h[0] >= 10 && TREE_SPECIES.olive.h[1] <= 9 && GROUND_SIZE.mustard[1] <= 3, 'sizes: palms tall, olives low, mustard a tall herb and not a tree');
  for (const bad of ['prickly pear', 'eucalyptus', 'agave', 'maize']) ok(NEVER_PLANT.includes(bad), `the never-plant list has ${bad}`);
  for (const id of LAND_NAMES) { const kinds = REGION_PLANTS[id].map((r) => r.kind as string); ok(kinds.every((k) => k in TREE_SPECIES || k in GROUND_SIZE), `${id}: every plant in its list exists`); }
  ok(!REGION_PLANTS.judeanDesert.some((r) => ['olive', 'fig', 'taborOak', 'poplar'].includes(r.kind)) && !REGION_PLANTS.sinai.some((r) => ['olive', 'taborOak', 'poplar', 'datePalm'].includes(r.kind)), 'no orchard or woodland trees in the desert lists'); ok(!REGION_PLANTS.judeanHills.some((r) => r.kind === 'datePalm' || r.kind === 'acacia'), 'no palms or acacias on the cold high ridges');
  // scatter: nothing in the water, nothing in a kept-clear box, in groups, the same every time
  const view: LandView = {f: 1883, horizon: 900, heading: 110, camH: 1.7}, lake = landFor('galileeBasin', {seed: 2, at: [0, -9]}), sp1 = scatterSpots({view, land: lake, rules: REGION_PLANTS.galileeBasin, seed: 2});
  ok(sp1.length > 40, `the shore gets its plants and stones (${sp1.length})`); ok(sp1.every((p) => !isWater(lake, p.at.X!, p.at.Z!)), 'nothing is planted in the water'); ok(JSON.stringify(sp1.map((p) => [p.Z, p.seed])) === JSON.stringify(scatterSpots({view, land: lake, rules: REGION_PLANTS.galileeBasin, seed: 2}).map((p) => [p.Z, p.seed])), 'the same seed plants the same land the same way');
  const hills = landFor('judeanHills', {seed: 4, at: standSpot('judeanHills', 4, {want: 'across'})}), keep = [{x: [-6, 6] as [number, number], z: [3, 30] as [number, number]}], sp2 = scatterSpots({view, land: hills, rules: REGION_PLANTS.judeanHills, seed: 4, keep});
  ok(sp2.every((p) => !(p.at.X! > -6 && p.at.X! < 6 && p.Z > 3 && p.Z < 30)), 'the acting floor is left clear'); const olives = sp2.filter((p) => p.kind === 'olive'); ok(olives.length >= 6, `olives on the hills (${olives.length})`);
  if (olives.length >= 6) { const nn = olives.map((a) => Math.min(...olives.filter((b) => b !== a).map((b) => Math.hypot(a.at.X! - b.at.X!, a.Z - b.Z)))), mean = nn.reduce((x, y) => x + y, 0) / nn.length, sd = Math.sqrt(nn.reduce((x, y) => x + (y - mean) * (y - mean), 0) / nn.length); ok(sd / mean > 0.3, `trees stand in groups and gaps, not in a grid (spacing varies ${(100 * sd / mean).toFixed(0)} %)`); }
  // one wind: still air = no motion at all; a breeze moves the crown and never the foot
  const sun = sunAt({season: 'passover', sunHour: 9}), m = skyModel({view, sun}), air = airFor('clear'), at = {x: 540, y: 1200, k: 60, dist: 30, fore: 0.06};
  const draw = (wname: WindName, t: number, sp: SpeciesName = 'olive') => renderToStaticMarkup(React.createElement('svg', null, React.createElement(Tree2D, {species: sp, at, ctx: plantCtx({view, sun, light: m, air, horizonColour: m.horizonMid, month: 4, t, wind: windFor(wname)}), seed: 3})));
  for (const sp of ['olive', 'datePalm', 'cypress', 'tamarisk', 'acacia'] as SpeciesName[]) { ok(draw('still', 0, sp) === draw('still', 1.3, sp), `${TREE_SPECIES[sp].name}: no motion at all in still air`); ok(draw('breeze', 0, sp) !== draw('breeze', 1.3, sp), `${TREE_SPECIES[sp].name}: moves in a breeze`); ok(!/NaN|undefined|Infinity/.test(draw('squall', 0.7, sp)), `${TREE_SPECIES[sp].name}: draws cleanly in a squall`); ok(draw('breeze', 1.3, sp).match(/translate\(540(\.0)? 1200(\.0)?\)/) !== null, `${TREE_SPECIES[sp].name}: the foot stays where it is planted`); }
  for (const U of [2, 4, 8]) { const g = grainWaves(U); ok(g.gap >= 3 && g.gap <= 8, `grain: bright bands ${g.gap.toFixed(1)} m apart at ${U} m/s (3-8 m)`); ok(Math.abs(g.speed - 1.8 * U * 0.67 * 0.55) < 0.3 * g.speed + 0.05, `grain: bands travel at 1.8 x the wind over the crop (${g.speed.toFixed(2)} m/s)`); }
  ok(grainLean(0) === 0 && grainLean(3) > 5 && grainLean(12) <= 45, 'grain stands straight in still air and leans, at most 45 degrees, in wind'); }

// ───────────────────────────── 9. WATER ─────────────────────────────
console.log('9. water by the wind (WaterKit.tsx)');
{ for (const U of [4, 9, 18]) { const sea = lakeSea({U, fetchKm: 10}), hs: number[] = []; for (let i = 0; i < 4000; i++) hs.push(seaHeight(sea, (i % 63) * 7.3 + i * 0.11, Math.floor(i / 63) * 9.1, (i % 17) * 0.37, -55, 3));
    const mean = hs.reduce((a, b) => a + b, 0) / hs.length, sd = Math.sqrt(hs.reduce((a, b) => a + (b - mean) * (b - mean), 0) / hs.length); ok(Math.abs(4 * sd - sea.Hs) < sea.Hs * 0.2, `wind ${U} m/s: the drawn surface is as high as the formula says (${(4 * sd).toFixed(2)} against ${sea.Hs.toFixed(2)} m)`); ok(Math.abs(mean) < sea.Hs * 0.06, 'the surface averages its still level');
    ok(Math.max(...hs.map(Math.abs)) < sea.Hmax * 1.25, `no wave taller than the biggest real one (${Math.max(...hs.map(Math.abs)).toFixed(2)} m, limit ${(sea.Hmax * 1.25).toFixed(2)})`);
    let steep = 0; for (let i = 0; i < 600; i++) { const X = i * 1.7, Z = 20 + (i % 9) * 3; steep = Math.max(steep, Math.abs(seaHeight(sea, X + 0.1, Z, 1, 0, 3) - seaHeight(sea, X, Z, 1, 0, 3)) / 0.1); } ok(steep < 1, `no looping crests (steepest slope ${steep.toFixed(2)})`);
    const rows = crestRows({f: 1883, camAbove: 1.7, L: sea.L, zNear: 6}); ok(rows.length >= 3, `rows of crests (${rows.length})`); ok(rows.every((r) => r.gap >= 2 - 1e-6), 'no row is drawn where rows would be under 2 px apart'); ok(rows.every((r, i) => i === 0 || r.Z < rows[i - 1].Z), 'rows run far to near');
    ok(rows.every((r) => Math.abs(r.gap - (r.y * r.y * sea.L) / (1883 * 1.7)) < r.gap * 0.15 + 0.01), 'the gap between rows on screen = y² x L / (f x h)'); ok(rows.slice(1).every((r, i) => Math.abs(rows[i].Z - r.Z - sea.L) < 1e-6), 'crests are one real wavelength apart');
    const r = seaRide(sea, 12, 30, 2.2, {dir: -55, seed: 3}); ok(Math.abs(r.lift) <= sea.Hmax && Math.abs(r.pitch) < 35 && Math.abs(r.roll) < 45, `a boat rides it: lift ${r.lift.toFixed(2)} m, pitch ${r.pitch.toFixed(1)}°`); }
  ok(seaHeight(lakeSea({U: 0}), 5, 5, 1) === 0, 'still air: flat water'); ok(mirrorMix(0.5) > 0.8 && mirrorMix(60) < 0.1 && mirrorMix(2) > mirrorMix(10) && mirrorMix(10) > mirrorMix(30), 'the mirror rule: far water shows the sky, near water its own colour');
  ok(glitterHalfWidth(4, 10) < glitterHalfWidth(4, 50) && glitterHalfWidth(8, 20) > glitterHalfWidth(1, 20), 'the glitter path: narrow for a low sun, wider for a high sun and in more wind');
  const view: LandView = {f: 1883, horizon: 900, heading: 110, camH: 1.7}, land = landFor('galileeBasin', {seed: 2, at: [0, -9]}), reg = waterRegion(view, land); ok(reg.has && reg.zMin > 9 && reg.zMin < 25 && Math.abs(reg.camAbove - (land.H(0, 0) + 1.7)) < 1e-6, `the lake is found in the picture, nearest water ${reg.zMin.toFixed(1)} m`);
  ok(!waterRegion(view, landFor('judeanHills', {seed: 4})).has, 'no water where the land has none'); const open = openWater(view, 1.9); ok(open.has && open.cols[0].yFar === 900, 'open water starts at the horizon');
  const sun = sunAt({season: 'passover', sunHour: 9}), m = skyModel({view, sun}), air = airFor('spring'), draw = (U: number, t: number, moon = false) => renderToStaticMarkup(React.createElement('svg', null, React.createElement(RoughWater2D, {view, region: reg, t, U, sun: moon ? sunAt({season: 'passover', sunHour: 22}) : sun, moon: moon ? moonAt({season: 'passover', sunHour: 22, phase: 0.5}) : null, colours: moon ? skyModel({view, sun: sunAt({season: 'passover', sunHour: 22}), moon: moonAt({season: 'passover', sunHour: 22, phase: 0.5})}) : m, air, horizonColour: m.horizonMid, seed: 2})));
  for (const U of [0, 2, 9, 20]) { const s = draw(U, 1.3); ok(!/NaN|undefined|Infinity/.test(s), `wind ${U} m/s: the water draws cleanly`); ok(s === draw(U, 1.3), 'the same frame draws the same water'); if (U > 0) ok(s !== draw(U, 1.8), `wind ${U} m/s: the water moves`); }
  const foam = (U: number) => [0.4, 1.1, 1.9, 2.6, 3.3].reduce((a, t) => a + (draw(U, t).match(/stroke-dasharray="[0-9.]+ [0-9.]+" fill="none" opacity="0.6"/g) ?? []).length, 0); ok(foam(3) === 0, 'no white horses under 3.7 m/s'); ok(foam(12) > 0 && foam(20) > foam(9), `white horses grow with the wind (${foam(9)}, ${foam(12)}, ${foam(20)} over five frames)`);
  ok(!/NaN/.test(draw(1, 0.5, true)), 'moonlit water draws cleanly');
  const jl = landFor('jordanValley', {seed: 2, at: [-800, 800], turn: 65}), jv: LandView = {...view, camH: 2}, rv = (t: number) => renderToStaticMarkup(React.createElement('svg', null, React.createElement(RiverWater, {view: jv, land: jl, t, current: 1.2, air, colours: m, horizonColour: m.horizonMid, seed: 2})));
  ok((rv(0).match(/<line/g) ?? []).length > 25 && !/NaN/.test(rv(0)) && rv(0) !== rv(1), `the river has moving streaks (${(rv(0).match(/<line/g) ?? []).length})`);
  const cells = riverCells(jv, jl); ok(cells.length > 20 && cells.every((c) => jl.wet!(c.X, c.Z)), `every streak cell lies on the water (${cells.length} cells)`); warn(cells.filter((c) => c.Z > 60).every((c) => c.w >= 8 && c.w <= 160), 'the river is tens of metres wide where it is cut across'); }

// ───────────────────────────── 10. WEATHER ─────────────────────────────
console.log('10. weather (WeatherKit.tsx)');
{ const view: LandView = {f: 1883, horizon: 900, heading: 110, camH: 1.7}, sun = sunAt({season: 'december', sunHour: 11}), m = skyModel({view, sun, weather: 'overcast'}), mk = (el: React.ReactElement) => renderToStaticMarkup(React.createElement('svg', null, el));
  for (const U of [0, 8, 16]) { const s = mk(React.createElement(RainFall, {view, t: 1.1, U, colours: m, rate: 0.6})), seg = [...s.matchAll(/l (-?[0-9.]+) ([0-9.]+)/g)].slice(0, 40).map((q) => Math.atan2(+q[1], +q[2]) * 57.2958); ok(seg.length > 10, 'rain has streaks');
    ok(seg.every((a) => Math.abs(a - rainSlant(U)) < 3), `rain leans as the wind says at ${U} m/s (${seg[0].toFixed(0)}°, formula ${rainSlant(U).toFixed(0)}°)`); ok(!/NaN/.test(s), 'rain draws cleanly'); }
  ok(mk(React.createElement(RainFall, {view, t: 1, U: 6, colours: m})) !== mk(React.createElement(RainFall, {view, t: 1.2, U: 6, colours: m})), 'rain falls');
  const lenNear = streakLen(1883 / 3), lenFar = streakLen(1883 / 26); ok(lenNear > lenFar * 5, 'near rain draws longer streaks than far rain'); near(dropFall(2), 6.5, 0.4, 'a 2 mm drop falls at');
  for (const kind of ['soil', 'stone', 'sand'] as const) { const d = valueOf('#B8A888') - valueOf(wetGround('#B8A888', 1, kind)); ok(d > 8 && d < 32, `wet ${kind} is darker by ${d.toFixed(0)} of 100`); } ok(wetGround('#B8A888', 0) === '#B8A888' || valueOf(wetGround('#B8A888', 0)) === valueOf('#B8A888'), 'dry ground keeps its colour');
  ok(mistAllowed(0.5, 0.5) && !mistAllowed(4, 0.5) && !mistAllowed(0.5, 3.5), 'mist only in still air within two hours of sunrise');
  const air = airFor('dust'); ok(mk(React.createElement(DustBand, {view, t: 1, U: 0, air})) === '<svg></svg>', 'no blown dust in still air'); ok(mk(React.createElement(DustBand, {view, t: 1, U: 8, air})).length > 200, 'dust blows in wind');
  ok(mk(React.createElement(Mirage, {view, t: 1, colours: m, sunHeight: 20})) === '<svg></svg>' && mk(React.createElement(Mirage, {view, t: 1, colours: m, sunHeight: 60})).length > 100, 'a mirage needs a high sun');
  const mir = mk(React.createElement(Mirage, {view, t: 1, colours: m, sunHeight: 70})), ys = [...mir.matchAll(/[0-9.]+ ([0-9.]+)/g)].map((q) => +q[1]).filter((y) => y > 800 && y < 1000); ok(Math.max(...ys) - 900 <= 18, `the mirage strip is thin (${(Math.max(...ys) - 900).toFixed(0)} px, at most half a degree)`);
  const rings = mk(React.createElement(RainRings, {view, t: 1.3, yTop: 920, yBottom: 1900, colours: m})), rx = [...rings.matchAll(/rx="([0-9.]+)"/g)].map((q) => +q[1]); ok(rx.length > 5 && Math.max(...rx) <= 30.01, `rain rings stay small (largest ${Math.max(...rx).toFixed(0)} px)`);
  const dd = mk(React.createElement(DustDevil, {x: 500, y: 900, k: 6, t: 1, air: airFor('clear')})); ok(!/NaN/.test(dd) && (dd.match(/<ellipse/g) ?? []).length >= 12, 'a dust devil is a leaning column of soft discs');
  for (const el of [React.createElement(RainShafts, {view, t: 1, U: 6, colours: m, horizonColour: m.horizonMid}), React.createElement(LakeMist, {view, t: 1, colours: m})]) ok(!/NaN|undefined/.test(mk(el)), 'far rain and lake mist draw cleanly'); }

// ───────────────────────────── 11. WHOLE SHOTS ─────────────────────────────
console.log('11. whole landscape shots (Landscape.tsx, Built.tsx, LandscapeStills.tsx)');
{ let biggest = 0, bigName = '';
  const pages: {name: string; spec: LandscapeSpec; extra?: (c: LandscapeCtx) => LandThing[]}[] = [...LANDSCAPE_STILLS.map((s) => ({name: 'still ' + s.id, spec: s.spec, extra: s.extra})), ...WATER_PAGES.map((p, i) => ({name: 'water page ' + i, spec: p.spec})), ...WEATHER_PAGES.map((p, i) => ({name: 'weather page ' + i, spec: p.spec}))];
  for (const p of pages) { const c = landscapeCtx(p.spec, 1.3), s = renderToStaticMarkup(React.createElement(LandscapeShot, {spec: p.spec, t: 1.3, extra: p.extra}));
    ok(!/NaN|undefined|Infinity/.test(s), `${p.name}: draws cleanly`); if (s.length > biggest) { biggest = s.length; bigName = p.name; } ok(s.length < 6_000_000, `${p.name}: the drawing stays a workable size (${(s.length / 1e6).toFixed(1)} MB)`);
    // one sun, one air, one wind for every piece
    ok(c.plants.wind === c.wind && c.plants.air === c.air && Math.abs(c.plants.sunHeight - (c.sun.height > 0 || !c.moon || c.moon.height < 2 ? c.sun.height : c.moon.height)) < 1e-9, `${p.name}: plants, water and sky share one wind, one air and one light`);
    ok(Math.abs(c.sea.U - c.U) < 1e-9, `${p.name}: the waves are sized by the shot's own wind`);
    // weather that cannot happen is not asked for
    if (p.spec.mist) ok(c.U < 2, `${p.name}: mist only in still air`); if (p.spec.mirage) ok(c.sun.height > 35, `${p.name}: a mirage only under a high sun`); if (p.spec.rain) ok(p.spec.weather === 'storm' || p.spec.weather === 'overcast', `${p.name}: rain falls from a covered sky`);
    if (c.sun.height < -6) ok(c.sky.day < 0.15 && !c.sky.disc.draw, `${p.name}: at night there is no sun disc and the sky is dark`);
    // nothing bright and round behind a head: no ring drawn anywhere in the sky
    ok(!/<circle[^>]*fill="none"/.test(s), `${p.name}: no ring in the sky`); }
  console.log(`     largest drawing: ${bigName}, ${(biggest / 1e6).toFixed(2)} MB`);
  const st = LANDSCAPE_STILLS; ok(st.length === 8 && new Set(st.map((s) => s.id)).size === 8, 'eight different stills'); ok(new Set(st.map((s) => s.spec.land)).size >= 4 && new Set(st.map((s) => Math.round(s.spec.sunHour))).size >= 5, 'the stills cover at least four regions and five hours');
  const night = landscapeCtx(st.find((s) => s.id === 'night')!.spec, 0); ok(night.moon !== null && night.moon.height > 40 && night.moon.lit > 0.95, `Passover night: the full moon is high (${night.moon!.height.toFixed(0)}°)`);
  const dawn = landscapeCtx(st.find((s) => s.id === 'dawn')!.spec, 0); ok(dawn.sun.height > -3 && dawn.sun.height < 5 && Math.abs(dawn.sun.az - 90) < 12, `dawn: the sun is on the eastern horizon (${dawn.sun.height.toFixed(1)}° up, compass ${dawn.sun.az.toFixed(0)}°)`);
  const storm = landscapeCtx(st.find((s) => s.id === 'storm')!.spec, 0); ok(storm.sea.Hs > 0.9 && storm.sea.Hs < 1.6 && storm.sea.whiteDraw > 0.03, `storm: about a metre of sea with white horses (${storm.sea.Hs.toFixed(2)} m)`); ok(storm.region.has && storm.region.camAbove > 1 && storm.region.camAbove < 3, 'the storm is seen from a boat, a man\'s height above the water');
  // built things: a village is real houses of real size; an open spot is open
  const hill = landscapeCtx(st.find((s) => s.id === 'village')!.spec, 0), rise = riseAhead(hill, {zMin: 130, zMax: 1200}); ok(rise.Z >= 130 && rise.Z <= 1200 && canSee(hill.land, 1.7, rise.X, rise.Z * 0.92), `the village hill is found ${rise.Z.toFixed(0)} m off and can be seen`);
  const vt = villageThings(hill, {X: rise.X, Z: rise.Z * 0.92, n: 34, spreadX: 70, spreadZ: 45, seed: 5}); ok(vt.length >= 10 && vt.length <= 34, `a village of ${vt.length} houses in frame`);
  const tt = terraceThings(hill, {zMin: 50, zMax: 1200, every: 6}); ok(tt.length >= 4, `terrace walls found on the slopes (${tt.length} runs)`); ok(!/NaN/.test(renderToStaticMarkup(React.createElement('svg', null, ...tt.map((q, i) => React.createElement('g', {key: i}, q.el))))), 'terraces draw cleanly');
  const sp = openSpot(hill, {zMin: 45, zMax: 600, maxSlope: 6}); if (sp) ok(canSee(hill.land, 1.7, sp[0], sp[1]), 'the threshing floor stands on open ground that the camera can see'); }

if (say) {
  console.log('\nWHAT THE PRESETS MEAN');
  for (const name of Object.keys(NATURE_WINDS) as WindName[]) console.log(`  wind "${name}": ${describeWind(windFor(name))}`);
  for (const season of Object.keys(SEASONS) as SeasonName[]) for (const h of [6.5, 9, 12, 16.5]) console.log(`  ${season}, ${h} sun time: ${describeSun(sunAt({season, sunHour: h}))}`);
  for (const name of Object.keys(AIR) as AirName[]) console.log(`  air "${name}": ${describeAir(airFor(name))}`);
}

console.log(`\nRESULT: ${fails ? 'FAIL' : 'PASS'} - ${n} checks, ${fails} failed, ${warns} warnings`);
process.exit(fails ? 1 : 0);
