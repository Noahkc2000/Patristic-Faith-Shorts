# WORLD PHYSICS — how real things look, move, break and cast shadows (Stickman channel)

Owner (2026-12-07): "precise physics for most of everything … speed in every way … all the physics of shadows … oceans,
water, grass, dirt, skies, clouds, proportions, ships and planes." The cartoon characters stay simple; **the world they
live in obeys physics**. Code: `src/stickman/engine/physics.ts` (all formulas below), `Sea.tsx`, `Terrain.tsx`,
`Shadows.tsx`, `Speed.tsx`, `CameraRig.tsx`. Numbers are standard textbook / agency figures; "≈" = typical, varies.

## 0. The LEARN-IT protocol (every prompt — owner rule)
When a video needs a moving thing that is not in this file:
1. **Research** it from ≥ 2 independent sources (agency/engineering/physics references first: NASA, FAA/EASA/AAIB,
   NOAA/Met Office, engineering handbooks, university pages; Wikipedia only as a pointer to them).
2. **Write the physics down here** in a new section: what forces drive it, the equation(s), real numbers (sizes, speeds,
   periods, accelerations), what it LOOKS like (pose, tilt, blur, debris, sound), and the common animation mistake.
3. **Add a helper** to `physics.ts` (SI units in, pixels out with `pxPerM`) and use it in the scene.
4. **Check the picture** against reference footage/photos (frame-step the timing), then log it in LESSONS.md.
Never animate a physical motion by eye; never guess a size — use `SIZE` (physics.ts) or add the real number.

## 1. Scale & proportions (the first thing viewers notice)
- One `pxPerM` per depth plane, from the Blender plate anchor (`<set>_cams.json`) or `pxPerMFromStick(scale)`.
  Everything at that depth uses the same pxPerM: a door = 2.03 m, table 0.75 m, a car 1.45 m tall, an adult 1.75 m.
- Size with distance: `perspectivePx(size, dist, focal)`; things shrink toward the horizon; the horizon sits at the
  camera's eye height (standing ≈ 1.6 m) — people's heads on flat ground line up near the horizon at all distances.
- Real sizes (more in `SIZE`): BAC One-Eleven 500 = 32.6 m long, 28.5 m span (T-tail, two rear Spey engines);
  737-800 39.5 m; 747-400 70.7 m; Cessna 172 8.3 m; HMS Victory 69 m; Titanic 269 m; container ship 400 m; car 4.5 m;
  bus 12 m; horse 1.6 m at the shoulder; a pig ≈ 0.85 m; a house storey 3 m.
- Kids: 2 y ≈ 0.86 m (head ≈ ¼ of height), 4 y ≈ 1.0 m, 8 y ≈ 1.28 m, 12 y ≈ 1.5 m; adults' head ≈ ⅐–⅛ of height (our
  rig exaggerates heads on purpose — keep the RATIO between characters right instead).

## 2. SPEED — everything it does (owner priority)
### 2.1 What speed means on screen
- Px per frame decides the look (`speedLook`): < 8 crisp · 8–40 directional blur · 40–120 blur + speed lines ·
  > 120 smear frame (≤ 2 frames). Blur length = speed × shutter (180° = half a frame).
- Faster things **lean into the motion** (runner 5–12° steady, 25–45° at a sprint start; cyclist in a turn leans
  atan(v²/rg)); cars **squat at the rear accelerating, dive at the nose braking**; trailing parts (hair, coat tails, ties,
  flags, smoke) stream BEHIND; dust/spray kicks up BEHIND and falls back on parabolas (`KickUp`).
- **Inertia:** a sudden stop throws loose things FORWARD (passengers, cargo, a coffee); a sudden start leaves them
  behind (heads snap back). Turning throws things to the OUTSIDE of the turn.
- Sound: Doppler (higher pitch approaching, lower leaving); a supersonic object arrives BEFORE its sound (bullet crack
  then the bang; a sonic boom trails a supersonic jet; Mach cone half-angle asin(1/M)).
### 2.2 Energy grows with the SQUARE of speed
- KE = ½mv². Twice the speed = **4×** the energy, 4× the braking distance, 4× the damage energy.
- Crash ≈ falling from v²/2g: 30 km/h ≈ 3.5 m · 50 km/h ≈ 10 m (3rd floor) · 100 km/h ≈ 39 m (13th floor).
- Stopping: reaction distance (v × 1.5 s) + braking v²/(2μg) (dry μ ≈ 0.7, wet 0.4–0.5, snow 0.2, ice 0.05–0.1).
  50 km/h: ≈ 21 m reaction + 14 m braking. 100 km/h: ≈ 42 m + 56 m.
- Impact force ≈ mv²/(2d): crumple zones/airbags/sand/water depth all work by making the stopping distance d longer.
### 2.3 g-forces on people (`gEffect`)
1 g normal · 2–3 g pressed into the seat, arms heavy · 4–5 g grey-out, tunnel vision (untrained, sitting) · ~5–6 g
blackout for most without a g-suit · fighter pilots 9 g with suit + straining · ejection 12–20 g for a split second ·
Stapp's sled stop 46 g. Faces under g: cheeks sag, eyes squint, straining. Turning: n = 1/cos(bank) (60° bank = 2 g).
### 2.4 Air at speed
- Drag = ½ρv²CdA: drag QUADRUPLES when speed doubles (power needed ×8). Wind pressure at 100 km/h ≈ 470 Pa.
- Terminal velocity: skydiver belly-down ≈ 53 m/s (≈ 190 km/h), head-down ≈ 80–90 m/s; a cat ≈ 27 m/s; a raindrop
  ≈ 9 m/s; a coin ≈ 10 m/s. Falls reach ~95 % of terminal in ≈ 12 s for a person (`dragFallSpeed`).
- Wind on people/things by Beaufort (§6): 40 km/h umbrellas fail; 60 km/h walking is hard; 90+ km/h people fall over.
- A person exposed to a 300+ knot airstream (BA5390's captain): body pinned against the fuselage, clothes torn back,
  severe cold (−17 °C outside at ~17 000 ft) → frostbite; breathing is hard. Show: clothes and hair streaming straight
  back, body flattened against the metal, no flapping slow-motion.
### 2.5 What breaks at what speed (rough, varies a lot — say "about")
| Thing | Breaks / is damaged |
|---|---|
| Branches / trees | twigs from ~62 km/h (F8), healthy trees uproot ~90–100 km/h+ on wet ground (F10) |
| Roof tiles | lift from ~75–90 km/h gusts (F9) |
| House windows | rarely by wind pressure alone; flying debris breaks them in storms |
| People hitting water | from 20 m (≈ 72 km/h) serious injury likely; ≈ 75 m (≈ 140 km/h) usually fatal |
| People falling | 1 storey sprains/fractures; ~4 storeys (~12 m) ≈ 50 % fatal for adults |
| Pedestrian hit by a car | risk rises steeply: low at 30 km/h, several times higher at 50 km/h, most fatal above ~70–80 km/h |
| Bird strike | 1.8 kg bird at 250 km/h ≈ 4.3 kJ; airliner windscreens are certified to survive a 4 lb bird |
| Bullets | rifles 700–1000 m/s (supersonic), pistols 250–400 m/s |
**Breaking looks like:** crack line first → shards/splinters fly OUTWARD along the impact direction and fall on
parabolas (big pieces fall slower-looking because they're bigger, not because gravity changes) → dust puff → settle.
Glass: radial + concentric cracks, then shards. Wood: splinters along the grain. Metal: bends/dents before it tears.
### 2.6 Everyday speeds (use them for move distances per frame)
walk 1.4 m/s · jog 3 · run 5 · sprint 9–10 · bike 5–8 · horse trot 4, gallop 12–15 · car in town 13 (50 km/h),
motorway 31 (110 km/h) · train 30–80 (high speed 83, 300 km/h) · ship 7–12 (14–24 kn) · light plane 55–65 (110–125 kn)
· airliner take-off 70–80 (140–160 kn), cruise ≈ 250 (≈ 480 kn) · sound 343 · rifle bullet 900 · ISS 7 660 m/s.

## 3. SHADOWS — the physics (owner priority)
1. **One sun = parallel shadows, all pointing the same way** (away from the light). Lamps/candles/fires = shadows FAN
   OUT from the light and grow as the object gets closer to it (`pointShadowScale`). Two lamps → two lighter shadows.
2. **Length** = height / tan(sun elevation): 60° → 0.6 h, 45° → 1 h, 30° → 1.7 h, 15° → 3.7 h, 5° → 11 h.
   Noon in summer = short, under the feet; golden hour = very long.
3. **Softness (penumbra)** grows with the distance from the contact point: width ≈ gap × 0.0093 in sunlight (the sun's
   disc is 0.53°). Feet = razor sharp, the head's shadow 1.7 m away ≈ 1.6 cm soft; a plane 1 km up → no dark core at
   all (anything higher than ~107× its own size casts only a faint blur). A big soft light (overcast sky, softbox, big
   window) → very soft shadows; overcast → NO cast shadow, only contact darkening (ambient occlusion) under things.
4. **Contact shadow**: the darkest, tightest bit right where things touch; under a jumper it shrinks, fades and blurs as
   they rise (`contactShadow`) — the cast shadow keeps its size in sunlight but separates from the feet.
5. **Colour**: shadows are filled by the rest of the sky → blue-ish outdoors in daytime, violet at sunset, warm brown
   under lamps, blue on snow; never pure black (`shadowTone`). Darkest in the contact core.
6. **Shadows lie ON surfaces**: they bend over steps and kerbs, climb up a wall where they meet it, stretch over slopes,
   ripple on water (and water itself shows little shadow — mostly a darkening of the reflection). **Never on the sky.**
7. **Off-screen shadows** (blinds, window bars, leaves, a doorway) tell you where the light is and give the background
   depth; leaf shadows move in the wind; blinds stripes follow the window's angle (light elevation).
8. A moving light (car headlights, a torch, sunrise time-lapse) swings every shadow around the object's base.
9. Self-shadow on the character: the side away from the light is darker (RimLit shade), rim highlight on the lit edge.

## 4. Water & oceans
- A real sea = **several waves** of different lengths and directions summed (never one sine). Deep-water dispersion:
  λ = 1.56 T² m, speed = 1.56 T m/s (a 10 s swell is 156 m long and moves 56 km/h). Crests SHARP, troughs WIDE
  (Gerstner/trochoid: `gerstner`). Steeper than 1/7 → the crest breaks (whitecap).
- Wind sets the sea (`seaForWind`, Beaufort table): F3 scattered whitecaps · F4 frequent · F5 many + spray · F7 foam
  in streaks along the wind · F9 spray cuts visibility · F12 the sea is white.
- Look: deep blue-green looking down, the sky's colour near the horizon (Fresnel: water mirrors more at grazing angles),
  a sun-glitter path under the sun, foam only on crests and in thinning streaks, darker on the wave faces turned away
  from the sky. Perspective: rows bunch up and shrink toward a straight horizon line; far water is paler and smoother.
- Near shore (depth < λ/20) waves slow (√(g d)), bunch up, steepen and break ~0.78 × depth tall; foam sheets slide up
  the beach and drain back.
- **Floating things sit IN the water**: draft = mass/(ρ L B Cb); a boat shows half or more of the hull underwater; it
  heaves with the surface and pitches with the slope (`floatAt`); short chop barely moves a big ship (`shipResponse`).
- Wakes: a V of half-angle **19.47°** (Kelvin), whatever the speed; foam at the bow and a churned white trail.
- Splashes: droplets on parabolas (gravity), a crown + a central jet for drops, rings spreading outward; heavier
  splashes = more drops, not slower ones.

## 5. Ships
- Hull speed ≈ 1.34 √(waterline ft) knots; above it the boat climbs its own bow wave (only planing boats exceed it).
- Roll period ≈ 0.8 B/√GM: dinghy 2–4 s (snappy), trawler 6–8 s, big ships 10–20 s (slow, majestic). Pitch ≈ half
  of roll. Big ships move SLOWLY — fast bobbing makes them look like toys.
- Sails fill on the downwind side; flags stream downwind; smoke from funnels drifts downwind; all three agree.
- Period accuracy: steam funnels + paddle wheels (1830s–1870s mixed sail/steam), Victorian warships with sail rigs,
  WWII grey + numbers on the bow, modern container stacks. Anchors chain down at an angle into the water.

## 6. Wind (Beaufort, `beaufort`)
0 smoke straight up · 2 leaves rustle · 3 flags extend · 4 dust/paper lift, small branches · 5 small trees sway · 6 big
branches move, umbrellas hard · 7 whole trees move · 8 twigs break · 9 tiles blow off · 10 trees uprooted. ONE wind
direction for clouds, smoke, flags, hair, grass, rain. Gusts TRAVEL across a field as a visible wave (`GrassField`).

## 7. Skies & clouds
- Gradient: deep blue at the zenith → pale, whiter near the horizon (more air to look through); the sky near the sun is
  brighter/whiter; the opposite side is deeper blue. At sunset: orange/red near the horizon, the shadow of the Earth
  (blue-grey band) rising in the east with a pink "Belt of Venus" above it.
- Clouds by height: cumulus 0.5–2 km (flat grey bases all at ONE height, lit cauliflower tops, they shrink and bunch in
  perspective toward the horizon); stratus low grey sheet; altocumulus 2–6 km (rows of puffs); cirrus 6–12 km (wispy
  streaks, ice); cumulonimbus up to 12–15 km with a flat anvil. Lit from the sun's side, darker on the far side and
  bases; thin edges glow when back-lit (silver lining). They drift slowly (on screen: a few px per second in wides).
- Sun colour: white-yellow high, gold < 15°, orange-red at the horizon (and it looks flattened right at the horizon).
- Time of day sets everything at once: sky, sun colour, shadow length + colour, window glow — use `src/fx/Sky.tsx` SKY.

## 8. Ground — grass & dirt (`Terrain.tsx`)
Grass: blades shrink + pack tighter toward the horizon until they merge into tone; colour varies in clumps (sunlit
yellower, dense clumps darker, worn paths brown); tips lighter (lit), bases darker; far field paler and bluer; gusts
travel across it. Dirt: warm base, darker damp patches, pebbles with a lit top + a tiny contact shadow, clods, ruts and
footprints in perspective, grass invading the edges; dry dirt puffs dust when stepped on, wet dirt splashes and shines.

## 9. Aircraft
- Lift-off (airliner 130–160 kn) rotates nose-up 10–15° FIRST, then the main wheels leave; climb 12–18° nose-up;
  gear folds up after positive climb. Approach on a 3° slope, nose slightly UP (2–6°), flare at 20–30 ft, main wheels
  first, puff of tyre smoke, nose wheel down after. Turns: bank first, then the nose swings (r = v²/(g tanφ), airliners
  ≤ 25–30°). Crosswind: the nose points INTO the wind (crab) while the plane tracks the runway.
- Cockpit: two pilots side by side (captain on the LEFT seat), windscreen panels in front; airliners at 17 000 ft fly
  in thin, cold air (≈ −17 °C at that altitude by ISA; `airTempC`). Decompression: a bang, fog (condensation) fills
  the cabin instantly, loose paper/dust blasts toward the hole, oxygen masks drop.
- Period: 1990 British Airways = Landor livery (grey/midnight-blue belly, red speedwing), BAC One-Eleven: T-tail, two
  rear-mounted engines, five-abreast cabin.

## 10. People & animals in motion
- Walk: 1.4 m/s, ~110 steps/min; arms swing OPPOSITE to the legs; body bobs twice per stride; heel strikes first.
  The body must travel exactly as fast as the planted foot slides back (`noSkateSpeed`) or the feet skate.
- Run: a flight phase (both feet off), lean forward, arms bent 90°; sprint start low and leaning.
- Jump: crouch (anticipation) → take-off speed √(2gh) → airtime 2√(2h/g) (0.5 m jump ≈ 0.64 s) → land, knees bend.
- Falling things accelerate (never constant speed): 1 m in 0.45 s, 2 m in 0.64 s, 10 m in 1.43 s (`fallTime`).
- Pendulums (hanging signs, lamps, a dangling body part of a prop): period 2π√(L/g) — a 0.5 m sign 1.4 s.
- Animals: quadrupeds walk in a 4-beat pattern (left hind, left fore, right hind, right fore); a pig trots short and
  quick; birds flap faster the smaller they are (pigeon ≈ 5–8 beats/s, gull ≈ 2–3).

## 11. Lighting basics that go with physics
One key light per scene (sun / window / lamp) decides: highlight side, rim side, shadow direction, shadow softness and
colour, the glow on faces. Indoors: warm lamps vs cool window light; light falls off with distance (∝ 1/d²) so the
corners of rooms are darker. Night: moonlight is blue-white and soft; streetlights make pools with hard edges.
