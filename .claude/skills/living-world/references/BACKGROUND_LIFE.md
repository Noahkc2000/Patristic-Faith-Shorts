# Background life — what moves, and how (living-world)

Code: `src/engine/world/LifePlan.ts` (plans) + `BackgroundLife.tsx` (drawing). All seeded; never Math.random.

## 1. Walkers (`planCrossers` → `Walkers2D`)
- Paths frame-wide (`pathAcross(g0, Z, margin)`), set at an angle when you can (a path from far-left to mid-right reads
  more natural than one parallel to the lens).
- Pre-rolled: someone is already crossing at the first frame (DGA "start someone in the frame").
- Counter-crosses: the next cross usually goes the other way. Islands: gaps are irregular (some arrive close together).
- Groups of 2–3 walk side by side (0.55 m apart), at the slowest member's pace, −6 % per extra member.
- One lane per direction; a faster walker never overtakes on the same lane.
- `protect: [{at: t => [X, Z], halfW, from, to}]` — a walker who would pass in front of a key background action (the boat,
  the donkey being led, the speaker's gesture) is not sent.
- Speeds: rig-sized people walk at the rig's planted-foot speed (no sliding feet); far `FarPerson`s at real 1.1–1.5 m/s.
- Drawing: walkers face where they go (`flip` for left), 3/4 head turn, arms swing opposite the legs (less on the carrying
  side), contact shadow, haze by depth. Depth bands (`zMin`/`zMax`) so stalls and walls hide them correctly.

## 2. Standing groups (`planGroup` → `StandingGroup2D`)
- F-formation: a ring/arc around a shared spot, bodies turned in, faces visible to camera unless `allowBacks`.
- One talker at a time (changes every 2–5 s, sometimes a short overlap); the talker's mouth moves; listeners look at him.
- Each person gets their own `mannerismPlan` (workstream 2) — never two people doing the same gesture at once.

## 3. Animals
| Animal | Component | Notes |
|---|---|---|
| Donkey | `Donkey` | 1.1 m at the withers; grey-brown, pale muzzle/belly, long ears, shoulder cross; 4-beat walk, head nods on fore footfalls; `pack` (blanket + two sacks), `rope` to the leader's hand. Led from the left, a little behind. |
| Dog | `Dog` | Canaan pariah dog: sandy, pointed ears, curled tail; `lie`, `sniff`, `trot`. Half-wild town dogs, never pets on laps. |
| Sheep | `Flock2D` (FigProps `Sheep`) | the flock drifts in clumps, most heads down grazing, stop-and-go. |
| Pigeons, sparrows, chickens | `Peckers2D` | walk-bob, peck, look up, small hop. |
| Birds in the sky | `SkyBirds` | gull (bent wings, glides, 3 Hz), pigeon (5.5 Hz), swift (crescent, 9 Hz, dawn/dusk), kite (forked tail, soaring), raven, heron, sparrow. Tiny birds become a beating "m" speck, never a dot. |

## 4. Passive movers
- `GalileeBoat` — Ginosar proportions (8.3 × 2.3 m), mast + square sail with belly, steering oar, crew, heave + pitch from
  `buoyancy`, hull clipped at the waterline, bow foam, Kelvin wake (19.5°) squashed by perspective, soft reflection.
  A sailing boat crosses at ≈ 2–3 m/s; a far boat almost still.
- `SmokePlume` — ovens, hearths, altars: soft blurred puffs that rise and drift with the wind (never hard ellipses).
- `Laundry`, `Awning`, `NetRack` — cloth/nets driven by ONE `makeWind()` per shot (gusts travel left→right, base-to-tip).
- `WindowGlow` — lamp-lit windows and doors at dusk/night, breathing with a flame flicker; light pooled, never a big disc.
- `cloudDrift` — clouds move a few px per second; never a visible slide.

## 5. Rules
- Background moves on background: big moves in the pauses, nothing crosses a face during a key line.
- Closer background = smaller, slower movements (DGA). Calm beats × 0.7 speed.
- Nothing in sync: every walker, flag, bird and cloth has its own seed/phase.
- Period truth: no pigs in Jewish towns, no stirrups, donkeys not horses for ordinary travel, chickens OK (1st c.),
  women carry jars on the head or shoulder, Sabbath = no carrying.
