/* STICKMAN VIDEOS — the physics library (owner 2026-12-07: "precise physics for most of everything", speed in every way,
   shadows, water, ships, planes, sizes). Every function works in SI units (metres, seconds, kg, radians) and converts to
   pixels only at the end with `pxPerM`. The WHY behind each formula, the numbers and the sources are in
   .claude/skills/stickman-videos/references/WORLD_PHYSICS.md — read it before animating anything that moves.
   Rule: if a moving thing is NOT covered here, research it (2 sources), write the maths + numbers into WORLD_PHYSICS.md,
   then add a helper here. Never animate a physical motion "by eye". */

export const G = 9.81; // m/s²
export const RHO_AIR = 1.225; // kg/m³ at sea level, 15 °C
export const RHO_WATER = 1025; // kg/m³ sea water (fresh 1000)
export const C_SOUND = 343; // m/s at 20 °C (≈ 295 m/s at 11 km altitude)
export const FPS = 30;

// ───────────── units ─────────────
export const kmh = (v: number) => v / 3.6; // km/h → m/s
export const mph = (v: number) => v * 0.44704;
export const knots = (v: number) => v * 0.514444;
export const ft = (v: number) => v * 0.3048;
export const toKmh = (ms: number) => ms * 3.6;
export const toKnots = (ms: number) => ms / 0.514444;
/** pixels per metre for a character drawn at `scale` (rig adult ≈ 640 units = 1.75 m tall at scale 1) */
export const pxPerMFromStick = (scale: number, heightM = 1.75) => (640 * scale) / heightM;
/** on-screen speed in px per FRAME — the number that decides motion blur and smear (see motionBlurPx) */
export const pxPerFrame = (speedMs: number, pxPerM: number, fps = FPS) => (speedMs * pxPerM) / fps;

// ───────────── springs (follow-through, bobbing, settling) ─────────────
/** closed-form damped spring step response 0→1 (overshoots when ζ < 1). Owner's SNAP = {m: 0.6, k: 180, c: 14}. */
export function springStep(t: number, m = 0.6, k = 180, c = 14): number {
  if (t <= 0) return 0;
  const w0 = Math.sqrt(k / m), z = c / (2 * Math.sqrt(k * m));
  if (z >= 1) return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
  const wd = w0 * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w0 * t) * (Math.cos(wd * t) + ((z * w0) / wd) * Math.sin(wd * t));
}
/** decaying wobble after an impulse (hat on a bump, a sign after a door slam): amplitude × e^(−ζω t) sin(ω t) */
export const wobble = (t: number, amp: number, freqHz = 3, decay = 5) => (t < 0 ? 0 : amp * Math.exp(-decay * t) * Math.sin(2 * Math.PI * freqHz * t));

// ───────────── falling, throwing, drag ─────────────
/** height fallen after t seconds in vacuum */
export const fallDist = (t: number) => 0.5 * G * t * t;
/** time to fall h metres (no drag): 1 m → 0.45 s, 2 m → 0.64 s, 10 m → 1.43 s, 100 m → 4.5 s */
export const fallTime = (h: number) => Math.sqrt((2 * h) / G);
/** impact speed after falling h metres (no drag): √(2gh) */
export const impactSpeed = (h: number) => Math.sqrt(2 * G * h);
/** terminal velocity √(2mg / ρ Cd A). Skydiver belly-down ≈ 53 m/s (190 km/h), head-down ≈ 80–90 m/s */
export const terminalVelocity = (massKg: number, cd: number, areaM2: number, rho = RHO_AIR) => Math.sqrt((2 * massKg * G) / (rho * cd * areaM2));
/** fall with quadratic drag from rest: v(t) = vt·tanh(g t / vt), y(t) = vt²/g · ln cosh(g t / vt) */
export const dragFallSpeed = (t: number, vt: number) => vt * Math.tanh((G * t) / vt);
export const dragFallDist = (t: number, vt: number) => ((vt * vt) / G) * Math.log(Math.cosh((G * t) / vt));
/** projectile position (no drag) — y up positive; convert with pxPerM and flip y for SVG */
export const projectile = (t: number, v0: number, angleRad: number, x0 = 0, y0 = 0) => ({
  x: x0 + v0 * Math.cos(angleRad) * t,
  y: y0 + v0 * Math.sin(angleRad) * t - 0.5 * G * t * t,
});
/** drag force ½ρv²CdA (N). Typical Cd: person upright 1.0–1.3, car 0.25–0.35, sphere 0.47, flat plate 1.28, airliner ≈ 0.03 (wing ref) */
export const dragForce = (v: number, cd: number, area: number, rho = RHO_AIR) => 0.5 * rho * v * v * cd * area;
/** wind pressure on a surface (Pa) — 100 km/h wind ≈ 470 Pa ≈ 48 kg pushing on each square metre */
export const windPressure = (v: number) => 0.5 * RHO_AIR * v * v;

// ───────────── speed: energy, stopping, g-forces, damage ─────────────
/** kinetic energy ½mv² (J). Doubling speed = 4× the energy = 4× the stopping distance = 4× the damage energy */
export const kineticEnergy = (m: number, v: number) => 0.5 * m * v * v;
/** braking distance v²/(2μg). Dry asphalt μ≈0.7–0.8, wet 0.4–0.5, snow 0.2, ice 0.05–0.1 */
export const brakingDistance = (v: number, mu = 0.7) => (v * v) / (2 * mu * G);
/** total stopping distance incl. reaction time (1.5 s typical driver; 0.7 s alert) */
export const stoppingDistance = (v: number, mu = 0.7, reaction = 1.5) => v * reaction + brakingDistance(v, mu);
/** average deceleration in g when stopping from v over a crush/stop distance d: v²/(2 d g) */
export const decelG = (v: number, stopDistM: number) => (v * v) / (2 * stopDistM * G);
/** average impact force F = m v² / (2 d) (N) */
export const impactForce = (m: number, v: number, stopDistM: number) => (m * v * v) / (2 * stopDistM);
/** centripetal acceleration in g for a turn: v²/(r g) — a car at 50 km/h on a 20 m radius corner ≈ 0.98 g (it slides) */
export const turnG = (v: number, radius: number) => (v * v) / (radius * G);
/** max cornering speed before sliding: √(μ g r) */
export const maxCornerSpeed = (radius: number, mu = 0.7) => Math.sqrt(mu * G * radius);
/** how a body reacts to sustained g (seated, head-up, +Gz) — for faces, cheeks and blackouts */
export function gEffect(g: number): string {
  const a = Math.abs(g);
  if (a < 1.5) return 'normal: barely noticed';
  if (a < 3) return 'heavy: pressed into the seat, arms hard to lift';
  if (a < 4.5) return 'grey-out: colour drains from vision (+Gz, no g-suit)';
  if (a < 6) return 'tunnel vision then blackout within seconds (+Gz, untrained, no g-suit)';
  if (a < 9.5) return 'trained pilot with g-suit + straining manoeuvre only; cheeks sag, face strains';
  return 'brief spikes only (crash/ejection, ms): 12–20 g ejection seats, 46 g Stapp rocket-sled stop (1954, eyes-out braking, ~1.4 s)';
}
/** Mach number + regime: <0.8 subsonic, 0.8–1.2 transonic (shock waves, vapour cones), >1.2 supersonic (sonic boom) */
export const mach = (v: number, c = C_SOUND) => v / c;
/** Doppler: heard frequency of a source moving TOWARD (+) / away (−) the listener at v */
export const doppler = (f: number, vSource: number, c = C_SOUND) => (f * c) / (c - vSource);
/** Mach cone half-angle asin(1/M) — the V of shock lines behind anything supersonic */
export const machAngle = (M: number) => (M <= 1 ? Math.PI / 2 : Math.asin(1 / M));

/** Beaufort: wind speed (m/s) → force, name, sea look and land look — drive trees, flags, hair, sea state from ONE value */
export const BEAUFORT = [
  {f: 0, max: 0.5, name: 'calm', sea: 'mirror flat', land: 'smoke rises straight up'},
  {f: 1, max: 1.5, name: 'light air', sea: 'scaly ripples, no foam', land: 'smoke drifts, flags still'},
  {f: 2, max: 3.3, name: 'light breeze', sea: 'small wavelets, glassy crests', land: 'leaves rustle, wind felt on face'},
  {f: 3, max: 5.5, name: 'gentle breeze', sea: 'large wavelets, crests begin to break, scattered whitecaps', land: 'leaves and twigs in constant motion, light flags extend'},
  {f: 4, max: 7.9, name: 'moderate breeze', sea: 'small waves ~1 m, FAIRLY FREQUENT whitecaps', land: 'dust and loose paper lift, small branches move'},
  {f: 5, max: 10.7, name: 'fresh breeze', sea: 'moderate waves ~2 m, MANY whitecaps, some spray', land: 'small trees sway'},
  {f: 6, max: 13.8, name: 'strong breeze', sea: 'large waves ~3 m, white foam crests everywhere, spray', land: 'large branches move, umbrellas hard to use, wires whistle'},
  {f: 7, max: 17.1, name: 'near gale', sea: 'sea heaps up ~4 m, foam blown in STREAKS', land: 'whole trees move, walking against it is hard'},
  {f: 8, max: 20.7, name: 'gale', sea: '~5.5 m, crests break into spindrift, well-marked streaks', land: 'twigs break off, walking impeded'},
  {f: 9, max: 24.4, name: 'strong gale', sea: '~7 m, crests topple and roll over, spray cuts visibility', land: 'slight structural damage, tiles blow off'},
  {f: 10, max: 28.4, name: 'storm', sea: '~9 m, sea WHITE with foam, heavy tumbling', land: 'trees uprooted'},
  {f: 11, max: 32.6, name: 'violent storm', sea: '~11.5 m, ships hidden behind waves', land: 'widespread damage'},
  {f: 12, max: 1e9, name: 'hurricane', sea: '14 m+, air full of foam and spray, sea completely white', land: 'devastation'},
];
export const beaufort = (windMs: number) => BEAUFORT.find((b) => windMs <= b.max)!;

// ───────────── what breaks at what speed (rough, see WORLD_PHYSICS.md §Speed for sources + caveats) ─────────────
export const BREAK_SPEEDS = {
  windowGlassWind: 'ordinary windows fail at ~1.5–3 kPa (gusts ~180–250 km/h or debris impact first)',
  pressurisedWindscreen: 'a pressurised cabin pushes out on a cockpit window with several TONNES of force at altitude — BA5390\'s blew out because of wrong bolts, not speed',
  waterEntry: 'hitting water from 20 m ≈ 72 km/h: serious injury likely; ~75 m ≈ 140 km/h is usually fatal (water does not move away fast enough)',
  humanFall: 'falls of ~1 storey sprain/break; 4 storeys (~12 m, ~55 km/h) ≈ 50 % fatal for adults (rough, many factors)',
  carCrash: '30 km/h ≈ falling 3.5 m; 50 km/h ≈ falling 10 m (3rd floor); 100 km/h ≈ falling 39 m (13th floor)',
  pedestrian: 'pedestrian death risk rises steeply with speed: low at 30 km/h, several times higher at 50 km/h, most die above ~70–80 km/h (WHO; exact % varies by study and age)',
  birdStrike: 'a 1.8 kg (4 lb) bird at 250 km/h carries ~4.3 kJ; airliner windscreens are certified to survive a 4 lb bird at cruise speed (CS/FAR 25.775)',
  treesWind: 'branches snap from ~75 km/h gusts (Beaufort 8), healthy trees uproot ~90–100 km/h+ on wet soil (Beaufort 10)',
  bulletVsSound: 'most rifle bullets 700–1000 m/s (supersonic: crack before the bang); pistol 250–400 m/s',
};
/** speed equivalence: the height you would have to fall from to hit the ground at v (v²/2g) */
export const equivalentFallHeight = (v: number) => (v * v) / (2 * G);

// ───────────── motion blur, smear and the picture of speed ─────────────
/** blur length for a 180° shutter (half the frame interval) — the cinema standard look */
export const motionBlurPx = (pxPerFrameSpeed: number, shutterDeg = 180) => pxPerFrameSpeed * (shutterDeg / 360);
/** decide how to DRAW speed from on-screen px/frame: */
export function speedLook(pxFrame: number): {blur: number; streaks: boolean; smear: boolean; note: string} {
  const b = motionBlurPx(pxFrame);
  if (pxFrame < 8) return {blur: 0, streaks: false, smear: false, note: 'slow: crisp, no blur'};
  if (pxFrame < 40) return {blur: b, streaks: false, smear: false, note: 'medium: directional blur only'};
  if (pxFrame < 120) return {blur: b, streaks: true, smear: false, note: 'fast: blur + 2–4 speed lines behind'};
  return {blur: b, streaks: true, smear: true, note: 'whip/impact: smear frame (stretched copy) + lines, ≤ 2 frames'};
}

// ───────────── shadows ─────────────
/** Shadow length on flat ground for an object of height h with the sun at elevation e: h / tan(e).
    Sun 60° → 0.58 h · 45° → 1 h · 30° → 1.73 h · 15° → 3.7 h · 5° → 11 h (golden hour = long shadows) */
export const shadowLength = (h: number, sunElevRad: number) => h / Math.tan(Math.max(0.02, sunElevRad));
/** penumbra (soft edge) width = gap × (light diameter / light distance). Sun: 0.0093 × gap (its disc is 0.53°).
    A foot on the floor → razor sharp; a head 1.7 m up → ~1.6 cm soft edge; a plane at 1 km → 9.3 m of blur. */
export const penumbraWidth = (gapM: number, lightDiameterM = 0.0093, lightDistanceM = 1) => gapM * (lightDiameterM / lightDistanceM);
/** an object whose size is less than ~107 × its height above the ground (in sunlight) casts NO dark core, only a faint blur */
export const hasUmbra = (sizeM: number, heightAboveGroundM: number) => sizeM > heightAboveGroundM * 0.0093;
/** point light (lamp, candle, fire): the shadow is a projection FROM the light — it grows with distance and fans out */
export function pointShadowScale(lightHeight: number, objHeight: number): number {
  return lightHeight <= objHeight ? Infinity : lightHeight / (lightHeight - objHeight); // > 1, ∞ when the object is taller than the lamp
}
/** Contact shadow under a jumping/floating character (height above the floor in metres):
    gets SMALLER (the sun-shadow size stays, but the dark contact core vanishes), FAINTER and BLURRIER as it rises. */
export function contactShadow(heightM: number, baseWidthPx: number) {
  const k = 1 / (1 + heightM * 1.6);
  return {rx: baseWidthPx * (0.55 + 0.45 * k), opacity: 0.55 * k, blur: 4 + heightM * 22};
}
/** 2D cast-shadow transform for a flat side-on ground: skew the character's silhouette away from the light and squash it.
    azimuthDeg: 0 = light from camera-right, 180 = from camera-left, 90 = light behind the camera (shadow goes UP-screen/back). */
export function castShadowMatrix(sunElevRad: number, azimuthDeg: number, groundTilt = 0.32) {
  const len = Math.min(6, 1 / Math.tan(Math.max(0.05, sunElevRad))); // shadow length per unit of height
  const az = (azimuthDeg * Math.PI) / 180;
  const dx = -Math.cos(az) * len; // horizontal lean away from the light (+ = to screen-right)
  let dy = Math.sin(az) * len * groundTilt; // + = shadow runs AWAY from camera (up-screen), − = toward camera
  if (Math.abs(dy) < 0.12) dy = 0.12 * (dy < 0 ? -1 : 1); // a side-lit shadow still has a little depth so it reads as lying ON the ground
  // body point at height H (SVG y = −H) → ground point (x + dx·H, −dy·H): SVG matrix(a b c d e f) about the feet (0, 0)
  return {a: 1, b: 0, c: -dx, d: dy, e: 0, f: 0, len};
}
/** Shadow colour: never pure black. Sunlit day → shadow tinted by the blue sky fill; sunset → violet/blue; indoor warm lamp → warm-brown;
    overcast → no cast shadow at all, only soft contact (ambient occlusion). Returns {color, opacity} for the shadow layer. */
export function shadowTone(kind: 'day' | 'golden' | 'overcast' | 'night' | 'lamp' | 'snow' | 'water') {
  return {
    day: {color: '#2A3550', opacity: 0.42},
    golden: {color: '#3B2B55', opacity: 0.5},
    overcast: {color: '#2A2A30', opacity: 0.22},
    night: {color: '#0E1224', opacity: 0.35},
    lamp: {color: '#2B1A12', opacity: 0.55},
    snow: {color: '#5A78B8', opacity: 0.4},
    water: {color: '#0B2233', opacity: 0.18},
  }[kind];
}

// ───────────── water and waves ─────────────
/** deep-water dispersion ω² = g k → wave speed c = g T / 2π ≈ 1.56 T m/s; wavelength λ = g T² / 2π ≈ 1.56 T² m */
export const waveLength = (periodS: number) => (G * periodS * periodS) / (2 * Math.PI);
export const waveSpeed = (periodS: number) => (G * periodS) / (2 * Math.PI);
export const wavePeriodFromLength = (lambda: number) => Math.sqrt((2 * Math.PI * lambda) / G);
/** shallow water (depth < λ/20): c = √(g d) — waves slow, bunch up, steepen and break near the shore */
export const shallowWaveSpeed = (depth: number) => Math.sqrt(G * depth);
/** waves break when height > ~1/7 of wavelength (deep water) or > ~0.78 × depth (shallow) */
export const breaks = (H: number, lambda: number, depth = Infinity) => H > lambda / 7 || H > 0.78 * depth;
/** fully developed sea for a wind (Pierson–Moskowitz, U at 19.5 m): Hs ≈ 0.21 U²/g, peak ω = 0.877 g/U → Tp ≈ 7.2 U/g
    (U 10 m/s → Hs 2.1 m, Tp 7.3 s · U 20 m/s → Hs 8.6 m, Tp 14.6 s). Needs a long fetch and many hours; short fetch = smaller. */
export const seaForWind = (U: number) => ({Hs: (0.21 * U * U) / G, Tp: (2 * Math.PI * U) / (0.877 * G)});
export type Wave = {A: number; lambda: number; dirDeg: number; phase: number; Q?: number};
/** a natural sea = several waves with different lengths/directions (never one sine). Seeded, wind-driven. */
export function seaWaves(windMs: number, n = 5, seed = 1): Wave[] {
  const {Hs, Tp} = seaForWind(Math.max(1, windMs));
  const rnd = (i: number) => {
    const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
    return s - Math.floor(s);
  };
  return Array.from({length: n}, (_, i) => {
    const T = Tp * (0.55 + 0.6 * rnd(i + 1));
    return {A: (Hs / 2) * (0.35 + 0.65 * rnd(i + 7)) / Math.sqrt(n / 2), lambda: waveLength(T), dirDeg: (rnd(i + 13) - 0.5) * 50, phase: rnd(i + 19) * Math.PI * 2, Q: 0.35 + 0.4 * Math.min(1, windMs / 20)};
  });
}
/** Gerstner (trochoidal) surface along a 1D section: returns displaced (x, height). Sharp crests, wide troughs — real sea shape.
    Q (0..1) = steepness; keep Σ Q·k·A < 1 or crests loop. */
export function gerstner(x: number, t: number, waves: Wave[]): {x: number; y: number} {
  let dx = 0, y = 0;
  for (const w of waves) {
    const k = (2 * Math.PI) / w.lambda, om = Math.sqrt(G * k);
    const c = Math.cos(((w.dirDeg ?? 0) * Math.PI) / 180);
    const th = k * c * x - om * t + w.phase;
    dx -= (w.Q ?? 0.5) * w.A * c * Math.sin(th);
    y += w.A * Math.cos(th);
  }
  return {x: x + dx, y};
}
/** slope (for tilting floaters/boats to the wave) — numeric derivative of gerstner height */
export function seaSlope(x: number, t: number, waves: Wave[], dx = 0.5) {
  return (gerstner(x + dx, t, waves).y - gerstner(x - dx, t, waves).y) / (2 * dx);
}
/** Kelvin wake: every ship in deep water trails a V of half-angle 19.47°, whatever its speed */
export const KELVIN_DEG = 19.47;
/** splash: droplets fly on parabolas; max rise of a splash ≈ v²/2g of the entry speed × 0.1–0.3 (most energy goes into the cavity) */
export const splashHeight = (entrySpeed: number, k = 0.2) => (k * entrySpeed * entrySpeed) / (2 * G);

// ───────────── ships ─────────────
/** displacement hull speed ≈ 1.34 √(LWL in feet) knots — a longer hull is faster; push past it and the boat climbs its own bow wave */
export const hullSpeedKnots = (lwlM: number) => 1.34 * Math.sqrt(lwlM / 0.3048);
/** natural roll period T ≈ 0.8 · B / √GM (B beam m, GM metacentric height m): small boats snap (3–5 s), big ships roll slowly (10–20 s) */
export const rollPeriod = (beamM: number, gmM: number) => (0.8 * beamM) / Math.sqrt(gmM);
/** pitch period roughly ≈ 0.5–0.6 × roll period for normal hulls; heave follows the waves */
export const pitchPeriod = (rollT: number) => 0.55 * rollT;
/** how deep a floating box sits: draft = mass / (ρ · L · B · Cb) (Cb block coefficient: barge 0.9, cargo 0.7–0.8, yacht 0.4) */
export const draft = (massKg: number, L: number, B: number, cb = 0.7, rho = RHO_WATER) => massKg / (rho * L * B * cb);
/** ships respond to waves LONGER than themselves; waves much shorter than the hull barely move it (use the low-pass) */
export const shipResponse = (shipLen: number, waveLen: number) => Math.min(1, Math.max(0, (waveLen / shipLen - 0.3) / 1.2));

// ───────────── aircraft ─────────────
/** level turn: radius r = v² / (g tan φ), rate ω = g tan φ / v. Airliners turn at ≤ 25–30° bank (standard rate 3°/s on small planes) */
export const turnRadius = (v: number, bankRad: number) => (v * v) / (G * Math.tan(bankRad));
export const turnRateDegS = (v: number, bankRad: number) => ((G * Math.tan(bankRad)) / v) * (180 / Math.PI);
/** load factor in a level turn n = 1/cos φ (60° bank = 2 g) */
export const loadFactor = (bankRad: number) => 1 / Math.cos(bankRad);
/** cabin altitude / outside air: temperature drops 6.5 °C per km to 11 km; ISA −56.5 °C above that */
export const airTempC = (altM: number) => (altM < 11000 ? 15 - 0.0065 * altM : -56.5);
export const airDensity = (altM: number) => 1.225 * Math.pow(1 - 2.25577e-5 * Math.min(altM, 11000), 4.2559);
/** typical phases (airliner jet): use these numbers for picture and narration checks */
export const AIRLINER = {
  rotateKts: [130, 160], liftOffPitchDeg: [10, 15], initialClimbDeg: [12, 18], climbFpm: [1500, 3000],
  cruiseKts: [450, 490], cruiseAltFt: [31000, 41000], approachKts: [130, 150], glideSlopeDeg: 3, flareFtAgl: [20, 30],
  touchdownPitchDeg: [2, 6], maxNormalBankDeg: 30, crabInCrosswind: true,
};
/** light aircraft (Cessna-class) */
export const LIGHT_PLANE = {rotateKts: [50, 60], cruiseKts: [110, 125], approachKts: [60, 70], glideSlopeDeg: 3, bankStdRateDeg: 15};
/** crosswind crab angle: asin(crosswind / airspeed) — the nose points INTO the wind while the plane tracks the runway */
export const crabAngle = (crossMs: number, airspeedMs: number) => Math.asin(Math.min(1, crossMs / airspeedMs));
/** wind chill (°C), valid for ordinary winds (5–80 km/h). Far beyond that (e.g. a person in a 300 kt airstream at −17 °C)
    the formula breaks down — just say frostbite comes fast; BA5390's captain had frostbite after ~20 minutes. */
export const windChill = (tC: number, windKmh: number) => 13.12 + 0.6215 * tC - 11.37 * Math.pow(windKmh, 0.16) + 0.3965 * tC * Math.pow(windKmh, 0.16);

// ───────────── gaits, pendulums, everyday motion ─────────────
/** pendulum period 2π√(L/g): a swinging sign 0.5 m → 1.4 s; a leg 0.9 m (physical pendulum) ≈ 1.6 s → natural walk */
export const pendulumPeriod = (L: number) => 2 * Math.PI * Math.sqrt(L / G);
/** walking: cadence ≈ 100–120 steps/min (≈ 0.9–1 stride/s per leg pair), speed ≈ 1.4 m/s adults, 1.0 elderly, 0.9 kids;
    running 2.5–6 m/s at 150–180 steps/min; sprint 9–10 m/s (elite 12). Froude walk-run switch at v ≈ √(0.5 g · leg) */
export const walkToRunSpeed = (legM: number) => Math.sqrt(0.5 * G * legM);
export const GAIT = {
  stroll: {speed: 1.0, cyclesPerSec: 0.8}, walk: {speed: 1.4, cyclesPerSec: 0.95}, brisk: {speed: 1.8, cyclesPerSec: 1.05},
  jog: {speed: 3.0, cyclesPerSec: 1.35}, run: {speed: 5.0, cyclesPerSec: 1.45}, sprint: {speed: 9.0, cyclesPerSec: 2.2},
  kidWalk: {speed: 1.1, cyclesPerSec: 1.15}, elderly: {speed: 0.9, cyclesPerSec: 0.85},
};
/** Stick `walk` prop (cycles/s) for a gait, and the px/s the character must travel so the feet don't skate */
export const gaitFor = (g: keyof typeof GAIT, pxPerM: number) => ({walk: GAIT[g].cyclesPerSec, pxPerSec: GAIT[g].speed * pxPerM});
/** jump: take-off speed for height h is √(2gh); a standing jump ≈ 0.4–0.5 m (≈ 0.6 s in the air); airtime = 2√(2h/g) */
export const jumpAirtime = (h: number) => 2 * Math.sqrt((2 * h) / G);

// ───────────── real sizes (metres) — the SCALE table; never guess relative sizes ─────────────
export const SIZE = {
  // people
  adultMan: 1.75, adultWoman: 1.62, kid4: 1.02, kid8: 1.28, kid12: 1.5, teen16: 1.7, toddler2: 0.86, baby: 0.6,
  headAdult: 0.23, handAdult: 0.19, footAdult: 0.26, shoulderWidth: 0.45, doorHeight: 2.03, doorWidth: 0.82, ceiling: 2.45,
  tableHeight: 0.75, chairSeat: 0.45, counter: 0.91, bed: 0.55, stairStep: 0.18,
  // vehicles
  car: {len: 4.5, h: 1.45, w: 1.8, wheel: 0.65}, suv: {len: 4.9, h: 1.75}, bus: {len: 12, h: 3.1}, truckSemi: {len: 21, h: 4.1},
  bicycle: {len: 1.75, wheel: 0.7}, motorbike: {len: 2.1, h: 1.15},
  trainCar: {len: 25, h: 4.0}, steamLoco: {len: 20, h: 4.6, driver: 1.9},
  // aircraft
  cessna172: {len: 8.28, span: 11.0, h: 2.72}, b737_800: {len: 39.5, span: 35.8, h: 12.5}, a320: {len: 37.6, span: 35.8, h: 11.8},
  b747_400: {len: 70.7, span: 64.4, h: 19.4}, a380: {len: 72.7, span: 79.8, h: 24.1},
  bac111_500: {len: 32.61, span: 28.5, h: 7.47, note: 'T-tail, two rear-mounted Rolls-Royce Spey engines, 5-abreast cabin (BA5390 type)'},
  spitfire: {len: 9.12, span: 11.23}, b17: {len: 22.66, span: 31.62}, f16: {len: 15.06, span: 9.96}, uh60: {len: 19.76, rotor: 16.36},
  // ships
  rowboat: {len: 4}, fishingTrawler: {len: 25}, tugboat: {len: 30}, yacht: {len: 12, mast: 17},
  hmsVictory: {len: 69, beam: 15.8, mainmast: 62}, titanic: {len: 269, beam: 28, h: 53}, libertyShip: {len: 135},
  aircraftCarrierNimitz: {len: 333, beam: 77}, container_ULCV: {len: 400, beam: 61}, cruiseShipOasis: {len: 362},
  // buildings + nature
  storey: 3.0, house2storey: 8, telephonePole: 10, streetLight: 9, oakTree: 20, palm: 15, giantSequoia: 85,
  eiffel: 330, empireState: 443, burjKhalifa: 828, statueLiberty: 93, bigBen: 96,
  // animals
  dog_lab: {len: 1.1, shoulder: 0.57}, cat: {len: 0.46, shoulder: 0.25}, horse: {len: 2.4, shoulder: 1.6}, cow: {shoulder: 1.4},
  pig: {len: 1.2, shoulder: 0.85}, elephant: {shoulder: 3.2}, blueWhale: {len: 25}, seagull: {span: 1.3}, pigeon: {span: 0.65},
  bat_mexFreeTail: {span: 0.3, massG: 12},
};
/** pixels for a real size at a scene scale */
export const px = (metres: number, pxPerM: number) => metres * pxPerM;
/** perspective size of something at distance d for a camera with vertical FOV — matches a Blender plate's lens */
export const perspectivePx = (sizeM: number, distM: number, focalMm = 35, sensorHmm = 36, frameHpx = 1920) => (sizeM * focalMm * frameHpx) / (distM * sensorHmm);
