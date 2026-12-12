---
name: wardrobe-and-environments
description: JOBS CHANNEL ONLY — reusable wardrobe, lighting and atmosphere presets so every occupation scene looks grounded: how heavy wool, leather aprons, loose linen, oilskins/rain slickers, canvas, rubber and tool belts lag and sway behind the body (secondary-motion numbers); era lighting + colour palettes (Forge Firelight, Dim Lantern/Candle, Smoggy Victorian Street, Harsh Fluorescent Surgical, Overcast Freezing Ocean, Underground Headlamp, and more) with hex values and the matching src/ code; and the particle/atmosphere library (dust motes, embers, sparks, coal dust, breath vapour in cold air, sweat, smoke, steam, sea spray, snow) plus grime building up over a shift. Load it with master-director for every Jobs scene; the job's own look comes from occupations-database.
---

# Wardrobe & Environments — the Jobs channel's look presets

The owner is a beginner: explain in plain words. The house LOOK still comes from `jobs-channel` (CHARACTER_BIBLE: our
own Storybook Ink characters; VISUAL_STYLE: sets, value plan, depth). This skill adds the WORK-WEAR, LIGHT and AIR that
make an occupation feel real. Borrow the shared `painted-light` (light design), `scene-detail` (clean accurate sets),
`object-truth` (OBJECT CARD before any garment/tool/machine) and `src/fx/` (sky, weather, smoke, water) — tools only.
Rule from CLAUDE.md: shared tools gain OPTIONS, their defaults never change.

---

## 1. Clothing secondary motion (follow-through by material)
Cloth is the last thing to stop. Every garment below has a **lag** (frames behind the body part it hangs from), a
**swing** (how far it overshoots), a **spring** for the follow-through and what it does in wind/wet. Drive hems, aprons,
coat tails, straps and hanging tools with `src/engine/VerletChain.ts` `chainAt` / `MotionLab.tsx` (a short chain
anchored to the hip/shoulder point) or `dragLag` (organicPhysics) — never a sine wobble on something hanging from a
moving body.

| Material / item | Weight feel | Lag | Swing | Spring {m, k, c} (ζ) | Tells |
|---|---|---|---|---|---|
| **Heavy wool** (greatcoat, sailor's pea coat, miner's jacket) | heavy, damped | 4–6 f | small, 1 overshoot | {1.6, 80, 18} (0.80) | hem swings late and low; thick folds; dark when wet, steams by a fire |
| **Leather apron** (smith, farrier, tanner, butcher) | stiff slab | 3–4 f | almost none; flaps at the hem edge only | {1.2, 160, 24} (0.87) | hangs from neck strap + waist ties; scorch marks; creases at the waist; knocks against the thighs on each step |
| **Loose linen / cotton shirt** | light, lively | 2–3 f | 2–3 overshoots | {0.4, 90, 6} (0.50) | sleeves billow in wind; sticks to the back when sweaty (darker patches) |
| **Canvas / duck** (work trousers, sail, tarps) | medium-stiff | 3 f | 1 overshoot | {0.8, 140, 12} (0.57) | holds big angular folds; knees bag out |
| **Oilskin / rain slicker / sou'wester** (fishermen, lifeboat, crab boats) | stiff shell | 2–3 f | snaps rather than flows | {0.6, 220, 14} (0.61) | glossy highlights that streak; rain beads and runs; crackly sound |
| **Rubber** (diving suit, waders, modern bibs) | heavy, bouncy | 3–5 f | slow jiggle | {1.4, 100, 10} (0.42) | folds at the joints only; sheen; water sheets off |
| **Tool belt / pouches** | rigid lumps on a strap | 2 f | each tool knocks once | `chainAt` 3 links per tool | tools clink on each heel strike ('clank' cue, quiet) |
| **Hanging tools/lanterns** (miner's lamp, keys, lineman's hooks) | pendulum | 2–4 f | true pendulum (period ∝ √length) | `<HangingLamp>` / `chainAt` | swing opposite to the body's acceleration |
| **Hard hat / helmet / brimmed hat** | rigid | 0 (on the head) | brim flutters only in strong wind | — | never wobbles on its own; strap under the chin |
| **Skirts/aprons (mill girls, matchgirls)** | light cotton/wool | 3–4 f | 1–2 | {0.6, 100, 10} (0.65) | hem swings past the knees on turns |
Rules: (1) cloth follows the BODY with lag, never leads; (2) wet cloth is heavier (+50 % mass, ×0.5 swing) and darker;
(3) in wind, cloth on the WINDWARD side presses to the body, the leeward side flaps (`wind` + `clothWave` from
PhysicsEngine); (4) things hanging from a moving hand use the hand's acceleration (`/haul-load`, `/climb-ladder` props).

## 2. Era lighting & colour presets
Each preset: key light (colour, direction, quality), fill/ambient, shadow tint, rim, fog, the living light element and
the code. Always ONE motivated key (painted-light §Klaus 5 passes), cool coloured shadows on sets, characters keep their
skin hue (light changes value, not hue, ±5°). Write the scene's one-line colour key BEFORE building.

| Preset | Key light | Ambient / shadow | Rim | Fog / air | Living element | Palette (key → mid → shadow) |
|---|---|---|---|---|---|---|
| **Forge Firelight** | the forge mouth, low, hard, flickering orange `#FF8A2B`, falls off fast (inverse-square feel) | near-black brown `#1E140F`, shadows warm-violet `#3A2230` | hot orange on the side toward the fire | smoke haze, glowing embers | `flameFlicker` on the key intensity (±12 %), sparks on every strike | `#FFB15C → #8A4A2A → #1E140F` |
| **Dim Lantern / Candle** | one small warm point `#F2C46D` at hand height; radius ~1.5 m of light | deep umber `#1B140E`; everything outside the pool falls to near-black | soft amber on the near cheek | none / dust in the beam | flame flicker 0.5–2 Hz, the pool sways with a carried lantern | `#F2C46D → #6B4A2E → #120D09` |
| **Smoggy Victorian Street** | diffuse overcast sun through coal smoke, yellow-grey `#C9B98A`; gas lamps `#F0C060` at dusk | brown-grey `#4A4238`, shadows olive-grey | weak | thick yellow-brown fog, density rising with distance (colour-by-distance to `#8C7E62`) | soot flecks drifting down, chimney smoke columns, a lamplighter's flame | `#C9B98A → #6E6352 → #2E2922` |
| **Harsh Fluorescent Surgical** | overhead cool white `#EAF4F2` + the surgical lamp's hot white circle on the field | blue-green `#9FC2BC` bounced off tiles, short hard shadows straight down | white edge on caps and shoulders | none (clean); a faint flicker on old tubes | monitor glow pulse, the lamp's tiny drift | `#FFFFFF → #9FC2BC → #2C4A48` |
| **Overcast Freezing Ocean** | flat grey sky `#B9C3C8`, no hard shadows | slate `#4C5A63`, water darker `#24323A` | cold white on wet oilskins | sea smoke, spray, sleet; horizon lost in haze | swell (`seaPath`), spray bursts on bow impacts, breath vapour | `#B9C3C8 → #5E6E76 → #1C2830` |
| **Underground Headlamp** | the worker's own lamp: a cone from the forehead, sharp-edged ellipse that MOVES with the head | true black outside the cone; rock catches only where lit | none (or the next miner's lamp behind) | coal/rock dust visible ONLY inside the beam | dust motes swirling in the cone, water drips | `#FFF1C4 → #5A4E3C → #000000` |
| **Golden Field / Harvest** | low sun `#F7C46A` from the side, long shadows | sky-blue shadows `#6F8FB0` | strong warm rim | chaff and dust glowing | swaying crop (`swayBend`) | `#F7C46A → #B98A45 → #4A5A6A` |
| **Industrial Mill Floor** | rows of tall windows, grey-white daylight in shafts | dusty grey-blue `#6C7378` | — | cotton lint hanging in the shafts | belts and shafts turning overhead (constant BPM) | `#DDE3E3 → #8A9094 → #3A3F43` |
| **Night Bombing Run / Cockpit** | dim red/green instrument glow, searchlights and flak flashes from outside | blue-black `#0C1018` | cold blue from moonlight | breath vapour, frost on glass | flak flashes (2–4 f), engine vibration | `#7AC2FF → #2A3448 → #05070B` |
| **Arc / High-Voltage Night** | bucket-truck work lights hard white; an arc flash = a 2-frame white-violet `#E8E6FF` blowout | sodium orange street `#E0943A` | violet-white rim on the arc | rain or mist catching the light | wires humming (a 2 px vibration), sparks | `#FFFFFF → #6A6A8A → #0E1016` |
| **Deep Water / Saturation** | the helmet lamp + the bell's light from above, blue-green falloff | `#0B2A33` deep teal, nothing beyond 5 m | — | suspended particles (marine snow) | bubbles from the exhaust, umbilical sway | `#9FE3E0 → #1E5560 → #031014` |
| **Orbit / EVA** | hard unfiltered sun `#FFFFFF` from one side, no fill except Earthshine `#8FB4E8` | pure black space; shadows on the suit are near-black | blue Earth rim | none (no air → no haze, no soft light) | the terminator line sweeping (16 sunrises a day), tether drift | `#FFFFFF → #8FB4E8 → #000000` |
| **Wildfire Front** | the fire line `#FF6A1A` low and huge, sky smoke-orange `#C2572A` | brown-red `#3A1A10` | hot orange | thick smoke, falling ash, embers rising | flame wall `flameFlicker`, ember storm, heat shimmer | `#FFB04A → #A0401C → #24100A` |
Code: `paintedRig` / `PaintedSky` presets (src/fx, painted-light skill) for 3D sets; `LightRig3D` + fog for toon 3D;
for 2D diorama sets a layered gradient + `Glow` behind + hue-neutral `Shade` over. New presets are OPTIONS on the
shared tools, never new defaults.

## 3. Particle & atmosphere library (seeded, physical, never Math.random)
| Particle | Physics | Where | Code |
|---|---|---|---|
| **Dust motes** | float, Brownian drift 2–6 px/s, visible only inside light beams | barns, mills, mines, workshops | `thermalParticles` (low lift) / `DustMotes` |
| **Embers** | rise (heat) with a curving drift, cool from yellow → orange → red → grey, die in 0.8–2 s | forges, fires, foundries | `thermalParticles`, `flameFlicker` |
| **Sparks** (grinding, striking hot iron, welding) | ballistic: fast out, gravity ½gt², bright streaks (motion trail 1–2 f), bounce once off the floor and die | anvils, grinders, arcs | `ImpactBurst spark` (src/jobs/engine/WorkProps.tsx) |
| **Chips / debris** (stone, wood, coal) | ballistic, tumble, land, one small bounce (stone 0.2, wood 0.45 restitution) | quarry, mine, axe work | `ImpactBurst`, `impactBurst` (PhysicsEngine) |
| **Coal / rock dust cloud** | puffs out from impacts, slow spread, hangs, settles over seconds; reduces contrast | mines, coal holes, stokeholds | layered soft circles, opacity 0.2–0.4, `SteamJet` with a grey colour |
| **Breath vapour** | a short puff (0.6–1 s) from the mouth on each EXHALE, rises a little and spreads, colder = bigger | cold air below ~7 °C: ice harvest, Arctic, ocean, ironworkers in winter | puff on `breath` falling edge (`breathPhase`), 2–4 circles |
| **Sweat** | a sheen highlight on forehead/temples first, then droplets that run DOWN slowly and drip; dark patches on the shirt back/armpits | hot work, late in a shift | `shiftProgression(k).sweat` → sheen + 1–3 drops |
| **Smoke** | thermal: rises fast then slows, widens, curls (noise), drifts with wind, fades | chimneys, lamps, fires, steam engines | `thermalParticles`, src/fx smoke |
| **Steam** | white, rises FAST and disappears quickly (condenses/evaporates) — unlike smoke, it vanishes near its source | locomotives, boilers, laundries, valves | `SteamJet` (burst = hazard), soft wisps |
| **Sea spray** | flung up on bow impacts, ballistic, wind-carried, splatters on the lens sometimes | crab boats, rigging, lifeboats | `splash` (PhysicsEngine) + droplets |
| **Rain / sleet / snow** | rain falls fast with wind slant + splashes; snow drifts, settles on shoulders/hats | street, ocean, ice harvest | `src/fx/Weather` |
| **Lint / fibres** | floats, barely falls, catches the light | textile mills | dust motes, larger and paler |
| **Marine snow / silt** | drifts slowly UP/down in deep water; kicked-up silt clouds behind fins/boots | divers | slow motes, teal |
Rules: particles live in the LIGHT (visible where the key hits them); fewer, bigger, readable at phone size beats
many tiny ones; nothing crosses a face or the caption band at the key word; every particle stream has a cause on screen.

## 4. Grime over a shift (`/shift-progression`)
One number k from 0 (clock-in) to 1 (end of shift) drives the whole look and motion of the worker across cuts:
| k | Clothes | Skin | Body | Motion |
|---|---|---|---|---|
| 0 | clean colours | clean | upright | crisp, tempo 1.0 |
| 0.3 | dust at knees, cuffs, apron front | a smudge on the cheek/forehead where the hand wipes | — | — |
| 0.6 | everything dulled toward the job's dirt colour (`withShift(look, 0.6)` mixes clothes toward soot) | sweat sheen, soot in the creases | shoulders lower | tempo 0.87, deeper breaths |
| 1.0 | nearly the dirt colour; wet patches | grime mask (coal miners, sweeps: only eyes and teeth clean) | slump 10° | tempo 0.78, long recoveries, slow blinks |
Code: `shiftProgression(k)` (numbers) + `withShift(look, k, soot)` (clothes) in `src/jobs/engine/commands.ts`.
Dirt colour per job: coal `#2E261F`, soot `#1F1C1A`, forge `#3A2A20`, mud `#5A4632`, flour `#E8E1D2` (bakers get
LIGHTER), oil `#1C1E22`, sea salt (white crust on dark cloth `#DCDCD2`), lime/mortar `#CFC8B8`. Skin dirt is drawn as
decals (smudges), never by changing the skin colour. **Continuity**: one k per story moment, used in every shot of that
moment; k only increases unless the script washes them. Face-decal slot on the Jobs rig: not built yet — build it the
first time a coal, sweep or forge video needs it (log it in jobs-channel LESSONS).

## 5. Checklist
- [ ] Each garment matched to the job's profile (occupations-database) with its OBJECT CARD; period-correct fastenings.
- [ ] Hanging/trailing items simulated (chain/pendulum), cloth lags by its material's frames.
- [ ] One lighting preset per scene, written as a colour key line first; one motivated key; skin hue safe.
- [ ] Particles have a cause, live in the light, stay off faces and captions.
- [ ] Grime k set per moment and continuous across cuts.
