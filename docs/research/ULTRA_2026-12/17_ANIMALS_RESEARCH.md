# 17 — Animals research: gaits, proportions, behaviour, tack (for Ultra T17 "Animals")

Written 2026-12-19. Research only. No code was changed.

**What this file is for.** T17 will build rigs for 13 animals: donkey, sheep, goat, ox, camel, horse, lion, dog, dove,
raven, eagle, fish, snake. Each needs real proportions, a correct gait, idle life, and tack that connects where it
really connects. This file gives the numbers and a build plan.

**How to read the tags.**
- **[M]** = measured or published. The source number (S1, S2 ...) is right beside it. The source list is at the end.
- **[E]** = my estimate. I say how I got it. Do not treat an [E] as a fact. Check it against photos or video.
- "not opened" = I know the paper exists but could not read it. The number then comes from memory or from a search
  summary, and it is tagged [E] unless a second source confirms it.

**Units.** 400 rig units = 1 m. 30 frames = 1 second. "H" always means height at the withers (top of the shoulders).
Our storybook people stand about 690 units, which is a 1.72 m person. So an animal drawn at 400 units per metre is the
right size beside a person's BODY. Never size an animal to the person's big head (existing rule in
`src/engine/motion/Transitions.tsx`: the donkey's back is 430 units).

---

## 0. What the repo already has (read first, so T17 builds on it)

### 0.1 Motion code

| File | What exists | How good is the structure |
|---|---|---|
| `src/engine/PhysicsEngine.ts` `GAITS`, `quadrupedGait` | One table for walk, trot, canter, gallop (footfall offsets, duty, Hz). Each leg gets a swing ANGLE (+18 to -22 degrees), a lift, and an on-ground flag. Body gets bob, pitch, spine flex, head nod. | Footfall order is right (lateral-sequence walk; right-lead canter; transverse gallop). But the foot is an angle, not a planted point, so hooves slide unless the scene matches speed by hand. One table for every species. No pace, no rotary gallop. |
| `src/engine/MotionLibrary.ts` `ANIMAL_GAITS`, `paceRoll`, `doveFlight` | Extra tables: donkey walk, sheep walk, sheep trot, camel pace. Dove take-off, cruise, landing. | Good numbers to start from. Same angle-based legs. |
| `src/engine/secondary/AnimalSecondary.ts` | Stride rate from body mass, head nod on fore footfalls, ears, tail swish, fat tail, camel pace roll, dove head-bob, safe wing rate, fish body wave, fish flop. | Good and reusable. All pure functions of time. T17 should keep these and feed them from the new gait. |
| `src/engine/motion/Locomotion.ts` `planRoute`, `routeAt` | Human walks planned footprints-first, so planted feet cannot slide. | This is the model for the animal planner (section 9). |
| `src/engine/motion/Transitions.tsx` `DonkeyRide` | A 12 s mount, ride, dismount test using the background donkey. | Rider seat is a fixed offset from the donkey's x. No real seat point on the animal. |
| `src/engine/world/LifePlan.ts` `flockAt`, `birdFlockAt` | Flock drift and sky-bird paths. | Reusable for crowds of animals. |

### 0.2 Drawn animals (found by grep)

| File and component | What it is | Structure |
|---|---|---|
| `src/sack/SackSets.tsx` `Equine` | Horse and mule, side view, walk with planted hooves, 2-bone IK legs that bend the right way (fore one way, hind the other), muscle lines, packs. | The best quadruped in the repo. **But its walk order is wrong** (see 0.3). One fixed size; no 3/4 view. |
| `src/engine/world/BackgroundLife.tsx` `Donkey` | Small grey Levantine donkey with cross stripe, pale muzzle, pack, lead rope. | Good look for a background animal. Legs are one bent stroke. All four legs bend the same way, so the hind leg has no hock. Hooves are not planted. |
| `src/engine/world/BackgroundLife.tsx` `Dog` | Canaan-type dog: trot, sniff, lie. | Fine far away. Stick legs with no joints. |
| `src/engine/world/BackgroundLife.tsx` `SkyBirds`, `Flock2D` | Far birds (gull, pigeon, swift, kite, sparrow, raven, heron) and a drifting flock. | Silhouettes only. |
| `src/figtree/FigProps.tsx` `Sheep` | A scalloped oval body, four straight legs, grazing head, startle hop. | A "woolly cloud" with stick legs. No walk. No visible fat tail. Background only. |
| `src/figtree/FigProps.tsx` `Ox` | One-piece body, straight legs, horns, tail, startle. | Stands only. No walk, no yoke. |
| `src/figtree/FigProps.tsx` `Dove`, `DoveCage`; `src/figtree/FigScenes2.tsx` `DoveR`, `DoveBurst` | Small market doves and a burst of doves on a banked path. | Small and simple. Good enough far away. |
| `src/trinity/TrinitySets.tsx` `Dove` | Rock-dove drawn from above with notched primaries and a fan tail. | The best bird drawing. Wingbeat set to 2.4 per second, which is far slower than a real dove (fine as a gliding symbol, wrong as a live bird). |
| `src/manger/MangerSets.tsx` `OxHead`, `DonkeyHead` | Close-up heads at the manger. | Heads only. |
| `src/props/Chariot.tsx` `SideHorse` | Older cartoon chariot horse. | Ellipse body, sine legs. Old style; do not reuse. |
| `src/santa/SantaSets.tsx` `Reindeer`; `src/jonah/JonahProps.tsx` `GreatFish`; `src/ark/ArkProps.tsx` `Animal`; `src/moral/MoralProps.tsx` `WolfSil`, `DeerSil`; `src/sack/SackScenes.tsx` `BronzeHorse` | One-off animals for single videos. | Not general rigs. |

I found **no drawn camel, lion, goat, eagle, snake or small fish** anywhere in `src`. "camel" and "goat" appear only as
names in `src/engine/world/Density.ts`.

### 0.3 Things in the repo that conflict with this research

1. **`Equine` walks in the wrong order.** Its phase table is near-fore 0, far-hind 0.25, far-fore 0.5, near-hind 0.75,
   used as `ph + o`. That makes each hind foot land a quarter stride AFTER the fore foot on the same side. That is a
   diagonal-sequence walk (monkeys walk like that). Horses use the lateral sequence: hind, then the same-side fore
   [M] (S1). This is my reading of the code; the footfall test in section 8 will confirm it. Do not copy this table.
2. **`quadrupedGait` pitch and bob at the walk.** It uses one bob for the whole body and a pitch once per stride. In a
   real walk the withers and the croup each rise and fall TWICE per stride and are out of step with each other [M]
   (S4, S16). So the back see-saws twice per stride.
3. **`foreFootNod` is a little early.** It dips the head about 0.17 of a stride after a fore hoof lands. Measured:
   the head is lowest at about the middle of each fore leg's stance (46-48 % of stance) and highest late in stance
   (86-88 %) [M] (S4). With a duty factor near 0.63 the low point is about 0.30 of a stride after the hoof lands.
4. **`ANIMAL_CARDS.md` says "usually only ONE foot is in the air at a time".** Not so. A walk alternates between three
   feet and two feet on the ground [M] (S1, S8). In healthy cows three-leg support is only about 18 % of the cycle
   [M] (S17). Fix the card.
5. **`doveHeadBob` default is slow.** It bobs 2.6 times per second. A walking pigeon bobs once per step, about 5 to 8
   times a second [M, popular source] (S37). 2.6 only suits a slow pecking stroll.
6. **`fishBody` tail rate.** It uses f = 1.5 x speed (in body lengths per second). Bainbridge's measured rule is
   speed/length = 0.75 x (f - 4/3), so f = 1.33 x (speed + 1) [M] (S33). At 1 body length per second that is about
   2.7 beats per second, not 1.5. (Bainbridge's rule was fitted above about 5 beats per second, so at slow speeds
   it is an extrapolation.)
7. **`ANIMAL_MASS_KG`** uses modern big breeds: ox 600, donkey 200, lion 180. Small ancient animals were lighter:
   ox about 250-350 kg [E], donkey about 130-180 kg [E], Asiatic lion male 160 kg [M] (S26).
8. **Background `Donkey`**: the comment says "planted hooves" but the legs are driven by an angle. Hind legs bend
   forward like fore legs. `DonkeyRide` inherits both problems.
9. **`ANIMAL_CARDS.md` donkey ears "about a third of the head length"** looks too short. Donkey ears are roughly half
   the head length or more [E, from breed photos; check on the sheet].
10. Minor: `camelPace` uses 0.75 strides per second for everything. My estimate is about 0.66 at a caravan walk and
    about 0.95 at a jog (section 1.3).

None of these change finished videos. They matter for the new rigs.

---

## 1. Quadruped gaits, with numbers

### 1.1 The words

- **Stride** = one full cycle; every leg has stepped once [M] (S8).
- **Beat** = a footfall you could hear. Walk 4, trot 2, pace 2, canter 3, gallop 4 [M] (S1, S8).
- **Duty factor** = the share of the stride that one foot is on the ground. Above 0.5 is a walk; below 0.5 is a run
  [M] (S2, S5).
- **Limb phase** = how long after the LEFT HIND lands the LEFT FORE lands, as a fraction of the stride [M] (S2, S3).
- **Lead** (canter, gallop) = the fore leg that lands last, just before the moment in the air [M] (S8).
- **Symmetrical gaits** (walk, trot, pace): the right legs do what the left legs did, half a stride later.
  **Asymmetrical gaits** (canter, gallop, bound): they do not [M] (S2).

### 1.2 Hildebrand's gait diagram (how to name any symmetrical gait)

Milton Hildebrand (1965) plotted every symmetrical gait on two axes [M] (S3, S5; the 1965 paper itself not opened):

- across: duty factor of the hind foot (how long it stays down);
- up: limb phase (how long after the hind foot the same-side fore foot lands).

| Limb phase | Name | Who |
|---|---|---|
| 0.00-0.06 | pace (same-side legs together) | camel at speed, giraffe, some dogs [M] (S3, S8, S20) |
| 0.06-0.19 | lateral sequence, lateral couplets | dog walk about 0.15 [E, as noted from S3; not re-checked, see Gaps 4]; alpaca walk, and so probably camel walk [M alpaca] (S11) |
| 0.19-0.31 | lateral sequence, single-foot (even 4 beats) | horse walk, ideal 0.25, most a little under [M] (S3); cow walk about 0.245 [M-derived] (S16, my sum) |
| 0.31-0.44 | lateral sequence, diagonal couplets | slow "trotty" walks |
| 0.44-0.56 | trot (diagonal legs together) | horse, donkey, dog, sheep, goat [M] (S3) |
| 0.56-1.00 | diagonal sequence | monkeys; NOT our animals [M] (S2) |

The first and fifth rows are confirmed by S3 (pace -0.06 to 0.06, trot 0.44 to 0.56). The bin edges between them are
Hildebrand's eighths, written from memory [E].

**Rule for the rig:** every hoofed animal, dog and cat in our list walks in LATERAL sequence: left hind, left fore,
right hind, right fore [M] (S1, S2, S15). Lateral-sequence walks are the common pattern in mammals [M] (S2).

Muybridge's 1878 photographs settled the gallop: all four feet are off the ground only when the legs are GATHERED
under the body, never when they are stretched out front and back as old paintings showed [M] (S21). A drawing-guide
says the same: when a horse's legs are extended, at least one is on the ground [M] (S45).

### 1.3 The gait table (this can drive a rig directly)

Columns: offsets are the moment each foot LANDS, as a fraction of the stride, with the left hind (LH) as zero unless
noted. "f/stride" = frames per stride at 30 fps. Stride length is how far the body moves in one stride.

How the [E] rows were made. Where no measurement was opened, I used the dynamic-similarity rule from Alexander and
Jayes (1983, not opened, from memory): stride length / hip height is about 2.3 x Fr^0.3, where Fr = speed^2 /
(9.81 x hip height). I checked it against four measured sets before using it: dairy cow 1.64 m predicted vs 1.68 m
measured (S17); big horse 1.74 vs 1.57-1.93 (S7); sheep 0.90 vs 0.81-0.87 (S15); dog 0.71 vs 0.74 (S10). It holds for
walks. It over-predicts trot stride a little, so trots are scaled from the measured horse and dog trots instead.

| Animal (size used) | Gait | LH | LF | RH | RF | Duty | Strides/s | f/stride | Stride length | Speed | Tag |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Horse**, small Roman/Arab type, H 1.40 m | walk | 0 | 0.23 | 0.50 | 0.73 | 0.62 (fore 0.63, hind 0.58) | 0.90 | 33 | 1.6 m (640 u) | 1.45 m/s | duty, phase, range 0.77-1.0 /s, speed 1.4-1.8 [M] (S3, S4); stride scaled [E] from 1.57-1.93 m [M] (S7) |
| | trot | 0 | 0.50 | 0.50 | 0 | 0.42 | 1.5 | 20 | 2.2 m (880 u) | 3.3 m/s | duty 0.39-0.49, 1.28-1.69 /s, air time about 9 % [M] (S3, S4); stride [E] |
| | canter, right lead | 0 | 0.27 | 0.27 | 0.54 | 0.36 | 1.7 | 18 | 2.9 m (1,160 u) | 5 m/s | order [M] (S1, S8); speed 3.3-6.0 [M] (S3); offsets, duty, rate [E] |
| | gallop, right lead (transverse) | 0 | 0.42 | 0.12 | 0.55 | 0.22 | 2.3 | 13 | 5 m (2,000 u) | 11.5 m/s | order [M] (S8); racehorses 40-48 km/h, stride 7.5 m [M] (S1); small-horse numbers [E] |
| **Donkey**, H 1.05 m | walk | 0 | 0.25 | 0.50 | 0.75 | 0.65 | 1.0 | 30 | 1.1 m (440 u) | 1.1 m/s | loaded speed 1.0-1.1 m/s [M] (repo file 13, section 17); rest [E] |
| | trot | 0 | 0.50 | 0.50 | 0 | 0.45 | 1.75 | 17 | 1.45 m (580 u) | 2.5 m/s | [E]; donkeys are slower than horses at the same gait [M] (S51) |
| **Ox**, small, H 1.15 m | walk on a road | 0 | 0.25 | 0.50 | 0.75 | 0.66 (fore 0.68, hind 0.64) | 0.87 | 34 | 1.27 m (510 u) | 1.1 m/s | duty [M] (S16); cow speed 1.11-1.2 m/s, 43 strides/min, stride 1.68 m for big dairy cows [M] (S17); scaled [E] |
| | walk at the plough | 0 | 0.25 | 0.50 | 0.75 | 0.70 | 0.72 | 42 | 0.97 m (390 u) | 0.7 m/s | [E]; plough speed about 2.5 km/h from memory, not opened |
| **Sheep**, Awassi, H 0.70 m | walk | 0 | 0.25 | 0.50 | 0.75 | 0.60 (fore 0.58, hind 0.61) | 1.3 | 23 | 0.93 m (370 u) | 1.2 m/s | 1.17 m/s, 1.40 /s, 0.81-0.87 m, duty [M] for 26-42 kg sheep (S15); scaled up [E] |
| | trot | 0 | 0.50 | 0.50 | 0 | 0.45 | 2.2 | 14 | 1.1 m (440 u) | 2.4 m/s | [E] |
| | stot (lambs, kids) | 0 | 0 | 0 | 0 | 0.30 | 2.5 | 12 | 0.6 m | slow | all four feet leave and land together, legs stiff; young sheep and goats [M] (S48, S20); numbers [E] |
| **Goat**, H 0.72 m | walk | 0 | 0.25 | 0.50 | 0.75 | 0.60 | 1.3 | 23 | 1.1 m (440 u) | 1.4 m/s | pygmy goats walked 1.6-2.0 m/s on a runway [M] (S18); a calm herd walk is slower [E] |
| | trot | 0 | 0.50 | 0.50 | 0 | 0.45 | 2.5 | 12 | 1.1 m | 2.7 m/s | speed 2.2-3.5 [M] (S18); rest [E] |
| | gallop | 0 | 0.45 | 0.10 | 0.55 | 0.28 | 3.0 | 10 | 1.35 m | 4.0 m/s | speed 2.8-6.2 [M] (S18); rest [E] |
| **Camel**, shoulder 1.85 m | walk (caravan) | 0 | 0.12 | 0.50 | 0.62 | 0.68 | 0.66 | 45 | 1.75 m (700 u) | 1.15 m/s | about 4 km/h [M] (S12); same-side legs nearly together [M] (S12, S13); numbers [E] |
| | pace (jog) | 0 | 0.04 | 0.50 | 0.54 | 0.50 | 0.95 | 32 | 2.9 m (1,160 u) | 2.8 m/s | jog 8-12 km/h [M] (S12); pace phase within 0.06 [M] (S3); rest [E] |
| | gallop | rare | | | | | | | | 4-5 m/s; racing bursts 65 km/h | [M] (S12, S13); camels gallop seldom [M] (S11) |
| **Dog**, Canaan type, H 0.55 m, 20 kg | walk | 0 | 0.20 | 0.50 | 0.70 | 0.61 (fore 0.63, hind 0.60) | 1.35 | 22 | 0.74 m (296 u) | 1.0 m/s | [M] (S10) for 22 kg dogs; phase 0.15-0.20 [E, see Gaps 4] |
| | trot | 0 | 0.50 | 0.50 | 0 | 0.43 | 2.4 | 12.5 | 0.95 m (380 u) | 2.3 m/s | small dogs: duty 0.47 fore, 0.40 hind [M] (S10); rest [E] |
| | gallop, ROTARY (lead right fore) | 0.08 | 0.50 | 0 (ref) | 0.58 | 0.25 | 3.0 | 10 | 2.2 m (880 u) | 6.5 m/s | order RH, LH, air, LF, RF, air [M] (S8); numbers [E] |
| **Lion**, Asiatic male, H 1.10 m | walk | 0 | 0.22 | 0.50 | 0.72 | 0.63 | 0.92 | 33 | 1.25 m (500 u) | 1.15 m/s | [E]; no lion stride data opened |
| | stalk | 0 | 0.22 | 0.50 | 0.72 | 0.80 | 0.35 | 86 | 0.9 m (360 u) | 0.3 m/s | [E]; body lowered, long freezes |
| | gallop, ROTARY | 0.08 | 0.50 | 0 (ref) | 0.58 | 0.25 | 2.6 | 11.5 | 5.4 m (2,160 u) | 14 m/s | bursts 48-59 km/h [M] (S26); carnivores use the rotary gallop [M] (S8); rest [E] |

Notes on the table.

- **Canter** = three beats: one hind; then the other hind with its diagonal fore together; then the leading fore; then
  (at speed) a moment in the air [M] (S1, S8). Right lead means the right fore lands last.
- **Transverse gallop** (horse, cattle, big hoofed animals): the canter's diagonal pair splits, hind first. ONE moment
  in the air, after the leading fore leaves the ground [M] (S8). The first hind foot down after the air time is the one
  diagonal to the leading fore [M] (S8).
- **Rotary gallop** (dogs, cats, small hoofed animals, pigs): the footfalls go round the body: right hind, left hind,
  AIR (stretched out), left fore, right fore, AIR (gathered) [M] (S8). TWO moments in the air per stride [M] (S8).
  Dogs can also use the transverse gallop [M] (S8).
- **Camels do not trot** [M] (S11, S20). Their medium gait is the pace. The pace makes the trunk rock side to side
  [M] (S8). At a slow walk the same-side legs land close together but not at once (that is my reading of the alpaca
  result in S11 and of "legs nearly together" in S12; no dromedary phase numbers were opened).
- **Gait changes with speed** (ponies): walk to trot at about 2 m/s, trot to gallop at 4-5 m/s [M] (S3).
- **Stride rate and size.** At matching speeds, stride rate scales with body mass to the power -0.15 [M] (S19).
  That is what `strideHzFor` already does. It agrees with the measured sheep (1.40 /s) and dog (1.35 /s) walks.

### 1.4 What the body does in each gait

| Gait | Withers and croup | Head and neck | Spine | Tag |
|---|---|---|---|---|
| Walk (horse) | Each rises and falls TWICE per stride, out of step with each other. Withers 27-36 mm, croup 66-79 mm. Croup is highest at the middle of each hind leg's stance; withers at the middle of each fore leg's stance. | Nods twice per stride, 79-117 mm. Lowest at mid-stance of each fore leg, highest late in that stance. | Almost straight. | [M] (S4) |
| Walk (cow) | Sacrum and withers 40-50 mm; the hip bones (tuber coxae) about 100 mm each, alternately. Sacrum peaks at 25 % and 75 % of the stride. | 20-100 mm, irregular; some cows barely nod. | Straight. | [M] (S16) |
| Trot (horse) | Head, withers and croup rise and fall TOGETHER, twice per stride. Withers 47-92 mm, croup 56-89 mm. Lowest at mid-stance, highest at push-off. | Moves with the body (61-78 mm). No separate nod. | Straight and stiff. | [M] (S4); "need not make major balancing motions" [M] (S1) |
| Canter, gallop (horse) | ONE rocking wave per stride: croup up as the hinds reach under, withers up after the leading fore pushes off. | One nod per stride: down and forward as the leading fore lands. | Bends a little, mostly just in front of the hips. | [E] (standard riding knowledge; the nuchal ligament does 31-33 % of head-neck work at trot and canter, 55 % at walk [M] (S4 search set)) |
| Pace (camel) | Rolls side to side once per stride; small double bob. | Neck pumps forward twice per stride; head stays nearly level. | Straight. | roll [M] (S8); amounts [E] (repo `camelPace`: roll about 4 degrees) |
| Gallop (dog, lion) | Big rise and fall, once per stride. | Head held steady on a reaching neck. | Bends strongly: arched when the hind feet reach far ahead of the fore prints, straight when stretched. This makes the stride longer than the legs alone allow. | [M] (S8, S52) |
| Gallop (horse, ox) | Once per stride. | One nod. | Much stiffer than a carnivore's. Horses rely on springy lower legs, not a bending back. | [M] (S8, S52) |

In rig units for the small horse (measured values x 0.875 for size) [E from M]: walk withers 11 u, croup 25 u, head
34 u; trot about 24 u for all three. The walk see-saw is about +/-2.4 degrees, twice per stride [E, worked from the
two amplitudes over a 1.1 m back].

**Weight.** Fore legs carry about 60 % of the weight in horses [M] (S22), dogs (30 % per fore leg, 20 % per hind)
[M] (S10) and sheep (31 % and 19 %) [M] (S15). So the fore hooves press harder and the front end drops more on
landing. The hind legs push.

**Hind foot placement at the walk.** The hind foot lands on or near the print the same-side fore foot just left
[M, for dogs] (S8). For horses this "tracking up" is normal too [E].

### 1.5 Leg joints: what bends which way

This is the most common drawing mistake, so here it is as a table. A quadruped's leg is a human arm or leg standing
on its fingers or toes.

| Part (horse name) | Human part | Where it sits | Which way the point of the joint faces |
|---|---|---|---|
| Shoulder blade (scapula) | shoulder blade | Flat on the side of the ribs, sloping forward and down from the withers. Shoulder angle 40-55 degrees [M] (S23). | It slides and swings on the ribs; there is no collarbone holding it [E, standard anatomy]. |
| Point of shoulder | shoulder joint | Front of the chest. | Forward. |
| Elbow | elbow | Tight against the body, at the level of the chest floor (the belly line). | Backward. |
| "Knee" (carpus) | WRIST [M] (S22, S45) | Half-way down the fore leg. | Forward. The lower leg folds BACK and up. |
| Fetlock | knuckles | Just above the hoof. | Backward; it sinks under weight. |
| Hoof | fingertip / toenail [M] (S45) | Ground. | |
| Hip | hip | Hidden inside the rump. | |
| Stifle | KNEE | At the flank, about level with the belly line; mostly hidden in the body in horses and cattle. | Forward. |
| Hock | ANKLE / heel | Half-way down the hind leg. | BACKWARD. The lower leg folds FORWARD and up. |
| Hind cannon, fetlock, hoof | foot bones, toes | Below the hock. Hind cannons are longer than fore cannons [M] (S23). | Fetlock backward. |

So: the fore "knee" bends like a wrist and the hind "knee" people think they see is the heel, pointing backward.
A fore leg never gets a backward-pointing joint half-way down. A hind leg never gets a forward-pointing one there.

**Dogs and lions** walk on their toes (digitigrade), so the wrist sits LOW, about 0.13-0.16 H above the ground, and the
hock about 0.26 H [E]. **Hoofed animals** walk on the tip of one or two toes, so the "knee" and hock sit high: 0.27-0.33
H and 0.33-0.40 H [E]. The camel stands on a broad pad but is still digitigrade with long cannon bones [M] (S12).

**Joint angles through a stride** [E, read from Muybridge-type sequences; check against video]:

| Joint | Standing | Stance (walk) | Mid-swing (walk) | Mid-swing (trot) |
|---|---|---|---|---|
| Whole leg swing about its top | 0 | +20 (forward) to -22 (back) degrees | passes through 0 | +25 to -25 |
| "Knee" (carpus) | 180 (straight) | 180, locked | folds to about 110-120 | folds to about 90 |
| Hock | 150-160 | opens slightly to 160 | closes to about 115 | closes to about 100 |
| Fetlock / pastern | pastern 50 degrees to the ground [M 40-55] (S23) | sinks to about 35 at mid-stance | hoof tips back, sole shows behind | more so |
| Shoulder blade | 50 degrees | rotates about +/-10 | | +/-12 |

The repo's +18 / -22 degree swing is in line with this.

**Shoulder blades in cats.** A lion's shoulder blades rise above the line of the back one after the other as it walks,
because the trunk hangs between them in a muscle sling [E, standard anatomy; ANIMAL_CARDS says the same]. Show it as a
bump on the back line above the planted fore leg, about 0.03-0.05 H high [E].

### 1.6 Tails and ears while moving

- A hair tail (horse) or tufted tail (donkey, ox, lion) hangs from the dock and swings with the hips; the wave runs
  from root to tip (repo `tailSwish` does this).
- Horses in fly season swish about 29 times a minute [M] (S36); 36-37 a minute in another small trial [M] (S36).
  That is one swish every 2 seconds. With no flies it is far less [E]: use one every 5-10 s.
- Ears turn separately toward sounds; both forward = alert; both flat back = angry or straining [E, common
  knowledge]. No measured ear-flick rate was found. Use one flick per ear every 3-7 s (repo `earPair`) [E].
- A lion's tail tip twitches when it is intent; the dark tuft is a key mark [M tuft] (S26).

---

## 2. Real proportions, breed by breed (side view drawing spec)

Real sizes are [M] where a source is given. The **fractions of H in the tables are all [E]**: I set them from standard
skeleton and conformation diagrams and the few measured rules below. They are a starting point for the sheet. Check
each animal against three photographs before it is called done.

Measured rules for the horse that anchor the rest [M] (S23): body length (point of shoulder to point of buttock) =
height at the withers (the body fits a square); the croup is as high as the withers; the neck is about 1.5 times the
head length; the back is one third of the body length; shoulder and pastern slope 40-55 degrees. Drawing guides
disagree on heads-per-height (2.5 to 3) [M that they disagree] (S45, S53).

### 2.1 The eight quadrupeds

Heights of joints are above the ground, as a fraction of H. "Chest depth" is withers to chest floor.

| Measure | Horse | Donkey | Ox | Sheep (Awassi) | Goat (black Syrian) | Camel (dromedary) | Lion (Asiatic male) | Dog (Canaan type) |
|---|---|---|---|---|---|---|---|---|
| H used | 1.40 m = 560 u | 1.05 m = 420 u | 1.15 m = 460 u | 0.70 m = 280 u | 0.72 m = 290 u | 1.85 m = 740 u (hump top 2.15 m = 860 u) | 1.10 m = 440 u | 0.55 m = 220 u |
| H source | Roman army horses averaged 139-143 cm [M] (S44) | 0.9-1.5 m across breeds [M] (S24); small working donkey [E] | small short-horned humpless local cattle [M type] (S49); size [E] | 50 and 76 cm quoted [M, source muddles the sexes] (S25); 0.65-0.80 [E] | [E] | males 1.8-2.4 m, females 1.7-1.9 m; 1.85 and 2.15 typical [M] (S12, S14) | males 107-120 cm, females 80-107 [M] (S26) | males 50-60 cm, females 45-50 [M] (S27) |
| Weight | 350-450 kg [E] | 130-180 kg [E] | 250-350 kg [E] | ewes 60-70 kg [M] (S25) | 35-55 kg [E] | 400-600 kg [M] (S13) | 160 kg, to 190; females 100-130 [M] (S26) | 18-25 kg [M] (S27) |
| Body length (shoulder point to buttock) | 1.00 H [M rule] | 1.05 H | 1.25 H | 1.10 H | 1.05 H | 0.85 H | 1.25 H (head-and-body 1.98 m [M]) | 1.00 H ("square" [M]) |
| Croup / hip height | 1.00 H [M] | 1.00-1.03 H | 1.00 H (hip bones stick out) | 1.00 H | 1.02 H | 0.93 H (rump slopes down) | 0.95 H | 0.98 H |
| Head length | 0.40 H | 0.45 H | 0.40 H | 0.36 H | 0.33 H | 0.26 H | 0.30 H (bigger with mane) | 0.40 H |
| Neck length and carriage | 0.55-0.60 H, 40-50 degrees up | 0.45 H, 25-35 degrees up | 0.35 H, level or below the back | 0.35 H, 30-40 degrees, or down grazing | 0.40 H, 50-60 degrees (head high) | 0.60 H, a deep U: out low, down, then up | 0.30 H, level, head carried low | 0.35 H, 45 degrees |
| Chest depth | 0.45 H | 0.45 H | 0.55 H | 0.55 H with fleece | 0.45 H | 0.42 H | 0.48 H | 0.45 H |
| Elbow height | 0.55 H | 0.55 H | 0.47 H | 0.48 H (in the wool) | 0.55 H | 0.58 H | 0.50 H | 0.52 H |
| "Knee" / wrist height | 0.30 H | 0.30 H | 0.27 H | 0.27 H | 0.29 H | 0.33 H (big and knobbly) | 0.13 H | 0.16 H |
| Stifle height | 0.58 H, in the flank | 0.58 H | 0.50 H | 0.50 H | 0.55 H | 0.55 H, hanging FREE below the belly | 0.50 H | 0.48 H |
| Hock height | 0.40 H | 0.40 H | 0.33 H | 0.33 H | 0.36 H | 0.37 H | 0.26 H | 0.26 H |
| Tail | hair from the dock, to the fetlocks | thin, tuft at the end, to the hock | to below the hock, with a switch | FAT tail, broad pad to the hocks with a thin tip | short, 12 cm, turned up | 45-55 cm [M] (S13), thin, small tuft | 0.79-0.89 m [M], big dark tuft [M] (S26) | curls over the back when alert [M] (S27) |
| Ears | 15 cm, upright | 25-28 cm, very long | sideways, below the horns | hang down ("pendulous" [M]) about 15 cm | hang down 20-25 cm, past the jaw | small, rounded [M] (S12) | round, ALWAYS visible in Asiatic males [M] (S26) | upright, broad base, rounded tips [M] (S27) |
| Horns | none | none | short, 15-30 cm, curving forward | rams: big spirals; ewes mostly none [M] (S25) | both sexes, sweeping back, 20-40 cm | none | none | none |
| Feet | one hoof | one small upright hoof | cloven, with dew claws | cloven | cloven | two toes on a broad pad; fore 19 x 18 cm, hind 17 x 16 cm [M] (S12) | big paws, about 12 cm | small oval paws |

Other measured facts to draw from:

- **Donkey**: most have a dark stripe down the back and one across the shoulders, forming a cross [M] (S24). Typical
  colour is dun, a dull grey-brown [M] (S24). The bray lasts about 20 seconds and carries over 3 km [M] (S24).
  Damascus was known for large white riding asses [M] (S24), so a white donkey is a rich person's mount.
- **Awassi sheep**: white fleece with a brown head and legs; the face can be white, grey, black or spotted; convex
  ("Roman") nose; hanging ears [M] (S25). The fat tail is the animal's food store and shrinks in hard times [M] (S25).
  Shepherds dyed backs and tail roots red, green, blue or violet as marks [M] (S25) — a useful, true detail.
- **Camel**: hump at least 20 cm high and made of fat [M] (S12). A thick pad on the breastbone (the "pedestal") holds
  the chest off the ground when it lies down [M] (S14). Split upper lip; nostrils are slits that close; long double
  lashes; a bony ridge over each eye [M] (S12, S13). Coat usually brown, from near black to near white [M] (S12).
- **Asiatic lion**: a fold of skin runs along the belly — the most striking mark; the mane is thin on top so the ears
  always show; cheek and throat mane only about 10 cm long; colour ruddy-tawny to sandy grey [M] (S26). Lions lived in
  the Levant until the Middle Ages [M] (S26).
- **Canaan dog**: wedge-shaped head; sand, gold, red or cream; came from the half-wild pariah dogs of the region,
  which Bedouin used to guard camps and flocks [M] (S27).

### 2.2 Five tells and three mistakes for each animal

| Animal | 5 tells that make it read | 3 commonest mistakes |
|---|---|---|
| **Donkey** | Very long ears. Big head on a short, low neck. Flat back with no real withers. Thin tail with an end tuft; short upright mane, no forelock. Shoulder cross, pale muzzle, pale eye rings and belly. | Drawn as a small horse (arched neck, flowing mane and tail). Legs too long: the belly should be about half-way up. A backward-bending joint on the fore leg. |
| **Sheep (Awassi)** | Broad fat tail hanging behind. Brown head on a white body. Long face with a curved-out nose. Ears hang down. Thin dark legs showing well below a fleece with a flat underside. | A cloud with a face (no shoulder, no hip, no belly line). Short pig-like legs. A thin modern tail, or pure white wool (real fleece is grey-cream and dirty). |
| **Goat** | Black, long hair hanging below the belly. Long hanging ears. Horns sweeping back, and a beard. Short tail held UP. Bony, with hip bones showing; head carried high. | A sheep with horns (round woolly body). Tail hanging down. White "farm" goat; ears small and upright. |
| **Ox** | Body longer than tall, deep chest, short legs. Level back from withers to tail head, with square hip bones. Loose skin under the neck (dewlap). Head carried level with or below the back. Cloven hooves, tail with a switch. | A horse body with horns (long legs, arched neck). The yoke drawn on the back instead of the neck. A big Indian hump on a Levantine ox (local cattle were humpless [M] (S49)). |
| **Camel** | One hump over the middle of the back. Deep U neck with a small head held high and level. Very long legs; the belly cuts UP to the groin. The thigh hangs free of the belly with a gap behind it. Broad two-toed pads; big knobbly knees with bare pads. | Horse legs and horse hindquarters (thigh joined to the belly). A trotting, diagonal step. Two humps, or the hump over the shoulders. |
| **Horse** | Square body. Long sloping shoulder and clear withers. Neck rises at 40-50 degrees with a mane on the crest. Long cannon bones, with all the muscle ABOVE the knee and hock. Tail hair from the dock. | A "knee" bending backward on the hind leg or forward-pointing hock. All four legs stretched out in a gallop [M] (S21, S45). Legs like tubes, the same width top to bottom. |
| **Lion** | Long low body, back nearly level, shoulders slightly higher. Heavy fore legs with low wrists and big paws. Head carried low, in line with the back. Belly skin fold; tail with a dark tuft. Thin mane with the ears showing (Asiatic). | A huge African mane hiding the ears. Dog legs (thin, long from the wrist down). Standing tall and upright like a statue: lions walk loose and low. |
| **Dog (Canaan)** | Square, lean body with a tucked belly. Wedge head, upright ears. Tail curled over the back. Sandy coat. Low wrists, small oval feet. | A modern breed (lop ears, heavy muzzle). Too clean and plump. Tail hanging like a wolf's when it is alert. |

### 2.3 Birds

| Bird | Size [M] | Rig units | Tells | Commonest mistakes |
|---|---|---|---|---|
| **Rock dove** (the temple and market dove) | 30-35 cm long, wingspan 62-68 cm, 238-380 g, bill 1.8 cm (S28) | 128 u long, 260 u span | Blue-grey with TWO black bars on each pale wing; white lower back; black band at the tail tip; green-purple shine on the neck; small bill with a small pale cere; red-brown eye; red-pink legs (S28). Small round head, plump chest. | A smiling curved beak. A pure white bird everywhere (white doves are bred birds; fine for the Holy Spirit, wrong for a wild flock). Eyes on the front of the face. |
| **Turtle dove** (the poor family's offering, Luke 2:24) | 26-28 cm, span 47-53 cm, 100-156 g (S28) | 108 u, 200 u | Smaller and slimmer. Black-and-white striped patch on the side of the neck; cinnamon wings scaled with black; pinkish breast; wedge tail, dark with a white edge; red eye ring (S28). | Drawn as a small rock dove. No neck patch. Square tail. |
| **Brown-necked raven** (desert) | 52-56 cm (S28); span about 1.1-1.3 m [E] | 216 u, about 480 u | All black with a brownish head and neck; heavy bill; long fingered wings, a little pointed (S28); wedge-shaped tail [E]. | A crow (small bill, square tail). A hooked beak. |
| **Fan-tailed raven** (cliffs, Dead Sea) | 47-51 cm (S28) | 196 u | Very SHORT tail and very broad wings; thick bill; soars on thermals like a small vulture (S28). | A long tail. |
| **Golden eagle** | 66-102 cm, span 1.8-2.34 m; males 3.6 kg, females 5.1 kg (S28) | 340 u, 840 u | Dark brown with a golden nape; legs feathered to the toes; yellow feet and cere; long broad wings with spread "fingers", held in a shallow V; fairly long tail (S28). | Bald-eagle white head and tail (an American bird). Wings flat and pointed like a gull's. |
| **Griffon vulture** (most likely the Bible's *nesher*) | 93-122 cm, span 2.3-2.8 m, 6-10.5 kg (S28) | 420 u, 1,020 u (wider than the whole frame at true size) | White downy head and neck with a white ruff; buff body; dark flight feathers; short tail; very long, broad, deeply fingered wings (S28). | A red, wrinkled turkey-vulture head. A long tail. Constant flapping: it soars. |

On *nesher*: the Hebrew Wikipedia article linked from the griffon page is titled "Biblical nesher" [M] (S28). The
reading "griffon vulture" fits "make yourself bald as the nesher" (Micah 1:16) and "where the carcass is" (Matthew
24:28) [E, standard scholarship; no scholarly source opened]. "Eagle" is the traditional English word. For "wings like
eagles" (Isaiah 40:31) either big soaring bird is honest; draw the soaring shape.

### 2.4 Fish

| Fish | Size | Rig units | Shape and tells |
|---|---|---|---|
| **Mango tilapia** (*Sarotherodon galilaeus*, "St Peter's fish") | up to 41 cm and 1.6 kg [M] (S29); usual catch 20-30 cm [E] | 100 u (max 164 u) | Deep, flat-sided body, depth about 0.40-0.45 of length [E]. One long back fin, spiny in front and soft behind [E]. Blunt head, small mouth, rounded tail [E]. Pale silvery grey [M "white"] (S29). A mouthbrooder [M] (S29). |
| **Kinneret bleak** (*Acanthobrama terraesanctae*, the lake "sardine") | about 14 cm [M] (S29) | 56 u | Slim, silvery, forked tail [E]. Lives near the surface in LARGE schools [M] (S29). This is the "small fish" of the feeding miracles and the big net hauls. |
| **Jordan barbel** (*Luciobarbus longiceps*) | to about 60-70 cm [E] | 240-280 u | Long body, long pointed head, whisker-like barbels at the mouth, large scales [E]. Lives in the lake and the Jordan [M range] (S29). |

Mistakes: a sea fish (tuna, shark fin); a perfectly symmetrical "Christian fish symbol" body; a tail that wags like a
board; every fish in the net the same size and angle.

### 2.5 Snakes

| Snake | Size [M] | Rig units | Tells | Mistakes |
|---|---|---|---|---|
| **Palestine viper** (*Daboia palaestinae*), hills and farmland | usually 70-90 cm, to 130 cm (S30) | 320 u | Stout body [E]; triangular head clearly wider than the neck (S30); a row of dark diamond blotches joined into a zig-zag down the back (S30); short thin tail [E]. | A cobra hood. A long thin whip of a body. A smooth, unmarked green snake. |
| **Desert horned viper** (*Cerastes cerastes*; *C. gasperettii* in Arabia), sand | usually 30-60 cm, to 85 cm (S30) | 180 u | A horn over each eye (sometimes missing) (S30); sand-coloured with rows of darker blotches (S30); buries itself in sand with only eyes and horns showing (S30); moves by sidewinding (S30); when threatened makes a C shape and rubs its coils with a rasping sound (S30). | Sliding straight like a grass snake. Too big. Horns on the nose. |

The serpent of Genesis 3 is not a named species. Reverence rule: a snake is never shown striking at a person; the
threat is posture only (section 6.5).

---

## 3. Three-quarter view of a quadruped in 2D

### 3.1 How illustrators build it

1. **Three masses.** A big egg or box for the ribcage, a smaller tilted block for the pelvis, a wedge for the skull.
   One common teaching method makes the ribcage about half the torso length and the pelvis about a quarter, and
   draws the torso as a sagging sausage between them, never a ball [M] (S45).
2. **A box around the whole trunk.** Draw the trunk as a box in perspective: length L, height (chest depth), width W.
   The four legs hang from the four lower corners. This is what keeps the feet on the right ground lines.
3. **Shoulder and thigh masses** are flat pads on the SIDES of the box, not underneath it. Legs are chains of tapered
   cylinders, drawn through (each form overlaps the next) [M method] (S45).
4. **Neck** comes out of the front top of the box, between the shoulder blades, not from the front face centre.
5. **Overlap tells the depth.** Near legs in front of the body's lower edge; far legs behind it and starting higher
   on the page; the far legs are a touch smaller and darker.

### 3.2 The numbers a rig needs

Turn the animal by an angle `yaw` (0 = pure side view, 90 = facing the camera).

- Drawn body length = L x cos(yaw) + W x sin(yaw).
- Sideways gap on screen between the near and far foot of a pair = track width x sin(yaw).
- The far feet sit higher on the screen by track width x sin(yaw) x tan(camera tilt). With our usual camera a little
  above eye level this is small but must not be zero, or the animal looks flat.

Trunk width W is about 0.30-0.36 H for horse, donkey and ox; 0.40 H for a fleeced sheep; 0.25 H for the camel
(narrow chest [M] (S12)); 0.28 H for lion and dog [E, from conformation photos]. Track width (left foot to right foot)
is about 0.6 x W in front and 0.7 x W behind [E].

| yaw | cos | Body length drawn (horse, L = 1.0 H, W = 0.33 H) | What appears |
|---|---|---|---|
| 0 | 1.00 | 1.00 H | Pure side. Far legs hidden except where they swing clear. |
| 30 | 0.87 | 1.03 H | Chest front begins to show; the two fore legs separate. The best "3/4" for story shots. |
| 45 | 0.71 | 0.94 H | Classic 3/4. Chest shows as a broad shape between the fore legs; far hind half hidden by the belly. |
| 60 | 0.50 | 0.79 H | Body strongly foreshortened; the head and chest dominate. |
| 90 | 0 | 0.33 H | Front view: an upright oval, fore legs in front of hind legs. |

Note that at 30 degrees the body does not get shorter, because its width starts to count. Beginners squash it.

### 3.3 Draw order (animal turned toward the camera, head to the right)

1. far hind leg; 2. far fore leg; 3. tail (it is on the far end); 4. belly and trunk; 5. far ear; 6. neck and head;
7. near hind leg and its thigh pad; 8. near fore leg and its shoulder pad; 9. mane, near ear, tack.

Turned AWAY from the camera (3/4 rear), swap: fore legs first, then trunk, then the rump face with the tail on top,
then near hind leg. Riders and packs go between steps 6 and 7; the rider's far leg goes before step 4.

### 3.4 What a 2D cut-out rig needs

- **Do not swap drawings; project a small skeleton.** Keep every joint as a 3D point: x along the body, y up, z across.
  Legs swing only in the x-y plane, so the gait code is the same in every view. Then project to the screen with `yaw`.
  This is the same idea the people rig uses in `src/characters/Turnaround.ts`.
- **Near and far legs are the same leg** with z = +track/2 or -track/2, a size factor (far about 0.96) and a darker
  fill (the repo's `Equine` already darkens the far legs).
- **Body outline**: blend two authored outlines (side and 3/4 at 40 degrees) by `yaw`, with the same number of path
  points, as the people rig blends head shapes. A full front view is a third authored outline and can wait.
- **Head** is its own turnable part (side, 3/4, front) on the neck, because animals look at things.
- T17 only asks for side and 3/4. Limit `yaw` to 0-50 degrees at first and say so in the code.

---

## 4. Behaviour and idle life

An animal that only stands and breathes looks stuffed. Each needs two or three true habits.

### 4.1 Rates that can be used as they are

| Behaviour | Rate | Frames at 30 fps | Tag |
|---|---|---|---|
| Cattle chewing cud | 40-85 chews a minute, usually 60-70; about 55-60 chews per mouthful of cud | one chew = 26-30 frames; a cud lasts about 50-60 s | [M] (S35) |
| Camel chewing cud | 68 chews a minute; each cud chewed about 45 s; about 9 s pause to swallow and bring up the next | 26 frames a chew | [M] (S35) |
| Sheep chewing cud | about 100 chews a minute | 18 frames | [M] (S35) |
| Goat chewing cud | about 79 chews a minute | 23 frames | [M] (S35) |
| Sheep and goats eating | 128 (sheep) and 154 (goats) jaw moves a minute | 14 and 12 frames | [M] (S35) |
| Camels: time spent | graze or browse 6-8 hours and chew cud 6-8 hours a day | | [M] (S13) |
| Horse tail swish, fly season | 29-37 a minute | one every 50-60 frames | [M] (S36) |
| Lions resting | about 20 hours a day | | [M] (S26) |
| Flock travel | 6-8 km a day grazing; rest about 2 hours at midday | | [M] (S25) |
| Grazing bite rate | sheep and cattle roughly 30-70 bites a minute | 26-60 frames | [E]; no source opened |
| Ear flick | one per ear every 3-7 s, never both together | | [E] |

**How cud chewing looks.** The lower jaw swings SIDEWAYS in a slow oval, on one side for a while, then the other; the
lips stay nearly closed; then a pause, a swallow (a lump goes down the neck), and a new cud comes up (a lump goes up
the neck) [E, common knowledge for the sideways motion; the pause and timing are M for camels (S35)]. Camels do it
most visibly. An animal chewing cud is at rest: standing still or lying down, eyes half closed.

**Grazing posture.** Front feet a little apart, one ahead of the other; neck down; the muzzle tears a bite with a
small jerk of the head; after 5-10 bites one front foot steps forward and the others follow one at a time [E]. A
grazing flock moves forward together without spreading out [M] (S25).

### 4.2 By animal

- **Horse, donkey: resting a hind leg.** Horses lock their joints with a "stay apparatus" and can stand asleep. They
  put their weight on three legs and rest the fourth hind leg bent, on the toe, with that hip dropped, and swap legs
  now and then [M] (S22). Cattle have a similar system but do not sleep standing [M] (S22). Rig: one hind hoof
  tipped on its toe, hock bent 20 degrees more, croup tilted 3-4 degrees to that side [E].
- **Donkey bray.** Neck stretched forward and up, mouth open, ears laid back, flanks heaving; the "hee" is drawn in,
  the "haw" pushed out [E, common knowledge]. It lasts up to about 20 s [M] (S24). A balking donkey plants its fore
  feet and leans back (ANIMAL_CARDS).
- **Sheep flock.** Awassi have a close flocking instinct. The shepherd gives a sharp call and the whole flock moves
  after him, one animal after another. A few castrated males are raised as bellwethers: bonded to the shepherd as
  lambs and trained to come when he raises his arm. Dogs GUARD the flock; they do not herd it. Goats in the flock
  liven up the slow summer sheep [M] (S25). So in our world the shepherd WALKS IN FRONT (John 10:4), a bellwether or
  a goat is right behind him, and the dog is at the side or rear.
- **Goats.** Climb rocks and walls and stand on their hind legs against a bush or tree to browse, fore feet on the
  trunk [E, common knowledge]. More scattered than sheep, heads up, quick.
- **Ox.** Slow in everything. Tail swings, ears flick, tongue wipes the nostrils, cud. A yoked pair steps together
  only roughly [E].
- **Camel: kneeling and rising** — see 4.3.
- **Dog.** Trots with its tail up and curled; sniffs with nose down and tail level; lies curled or on its side in
  shade; alert = ears forward, tail high; afraid = ears back, tail down, body low [E]. Dogs of the Bible world are
  half-wild guards and scavengers, not pets.
- **Lion.** Walking: head low, shoulder blades rising in turn, tail hanging in a low curve with the tip up. Resting:
  lying on its chest with fore legs out, or flat on its side. Stalking: belly low, head and back in one line, one
  foot at a time, frozen for seconds [M that it stalks from cover] (S26). Roaring: usually standing or lying with the
  head pushed forward and down, mouth open, flanks pumping [E]. Never draw the kill.

### 4.3 Camel kneeling and rising (asked to verify)

**Verified, with a caution about the quality of the sources.** Two popular sources and one riding guide agree on the
order; I found no biomechanics paper.

Lying down ("couching") [M, popular sources] (S46):

1. It folds its FRONT legs and drops onto its front knees. The body tips forward.
2. It folds its HIND legs and the rear settles to the ground. The body tips back to level.
3. The front slides down and it settles on its chest pad, legs folded under it.

Getting up [M, popular sources] (S46):

1. It throws its neck back and heaves up onto its front KNEES (a small lift at the front), pauses for nearly a second.
2. The HIND legs straighten fully. The rump shoots up and the body tips steeply FORWARD. Riding guides tell the rider
   to lean BACK here.
3. The front legs unfold one after the other. The front comes up and the body levels. The rider comes forward again.

So "hindquarters rise first" is right for the big movement, after a small first hitch onto the knees. The rider
always leans against the tilt (ANIMAL_CARDS already says this).

Timings [E, no measured source; time real footage before a hero shot]:

| Phase | Seconds | Frames | Body pitch |
|---|---|---|---|
| Down 1: onto front knees | 1.2 | 36 | nose-down 20-25 degrees |
| pause | 0.4 | 12 | |
| Down 2: hind legs fold | 1.5 | 45 | back to level, with a small rear thump |
| Down 3: settle on the chest | 1.0 | 30 | level |
| Up 1: neck throw, onto front knees | 0.8 | 24 | nose-up 5 degrees |
| pause | 0.8 | 24 | [M "nearly a second"] (S46) |
| Up 2: hind legs straighten | 1.2 | 36 | nose-down 25-30 degrees |
| Up 3: front legs unfold | 1.5 | 45 | back to level, small overshoot |

The load a camel can carry is limited by what it can RISE with: about 200 kg [M] (S13). A loaded camel rises slower
and groans.

---

## 5. Birds

### 5.1 Wing-beat rates

One warning first. At 30 frames a second a wing that beats 8 times a second gets fewer than 4 frames per beat. Above
about 7.5 beats a second the wing cannot be shown as a smooth up-and-down; it will flicker or seem to stand still.
The repo already has `safeWingHz` for this. For a dove close to the camera, draw the fast wing as two positions with a
soft blurred fan between them, or slow it to 7.5 beats a second [E].

| Bird | Beats per second | Frames per beat | Style | Tag |
|---|---|---|---|---|
| Rock dove, level flight | about 8 (8.3 +/- 0.3 measured in turning flight) | 3.6-3.75 | Non-stop flapping, fast and direct. Glides only to land, wings held up in a V. | [M] (S38, S28) |
| Rock dove, take-off | about 10, highest on the first beats and falling with each beat | 3 | Loud wing clap as the wings meet over the back. | pattern [M] (S38); clap [M] (S28); 10.3 is the repo's own figure, source not re-opened |
| Rock dove, landing | rises again through the landing | 3-3.5 | Body tipped up, tail fanned. | [M] (S38) |
| Turtle dove | 9-11 | about 3 | Quicker, flickering, with tilts side to side. | [E], scaled from the rock dove by size |
| Rook (a crow the size of a small raven) | 3.4 +/- 0.4 | 9 | Steady rowing beats. | [M, search summary only] (S38) |
| Jackdaw | 4.2 +/- 0.3 | 7 | | [M, search summary only] (S38) |
| Raven (brown-necked, fan-tailed) | 3-3.5 | 9-10 | Slow deep beats; soars and tumbles; fan-tailed ravens soar like small vultures [M] (S28). | rate [E], from the rook; no raven figure found |
| Golden eagle | about 2.5 when flapping | 12 | 6-8 deep beats, then a 2-3 second glide. Soars at 45-52 km/h. | pattern and speed [M] (S28); rate [M, search summary only] (S38) |
| Griffon vulture | about 2-2.5, and seldom | 12-15 | Almost never flaps once up. Circles in rising warm air. | [E]; no figure found |

A pigeon's wing-beat rate changes little with speed [M, search summary] (S38). So do not speed up the wings to show a
faster dove. Move the bird faster and flatten the body.

### 5.2 The wing through one beat

- The DOWNSTROKE does most of the work. It gives most of the lift and the push forward [M] (S40).
- On the UPSTROKE the wing is partly folded: the wrist bends and the tip trails, so the wing is shorter [M] (S40).
- Big soaring birds (eagles, vultures) have deep slots between the tip feathers. The "fingers" spread and bend up
  under load [M] (S40, S28).
- The small "thumb" feather group (the alula) lifts at slow speed, most of all on landing [M] (S40).
- The repo's `wingFlap` makes the downstroke 40 % of the beat and `PIGEON` says 55 %. I did not find a measured share
  for a cruising pigeon. Keep 0.45-0.55 [E]. The body rises on each downstroke and sinks on each upstroke; that is
  already in `wingFlap`.

Four key drawings for a dove's beat [E]: (1) top: wings up and back, nearly touching, tips spread; (2) mid-down: wings
level and at full span, tips bent up; (3) bottom: wings forward and down past the chest; (4) mid-up: wrists up, tips
hanging and folded in. At 8 beats a second you only get drawings 1, 2, 3, 4 once each. That is enough.

### 5.3 Take-off and landing (dove)

Timings are [E] unless tagged; check against slow-motion footage for a hero shot.

| Step | Frames | What happens |
|---|---|---|
| Crouch | 3-4 | Legs bend, head pulls in, wings lift. Small birds JUMP into the air with their legs [M] (S40). |
| Jump and first beat | 2-3 | Legs straighten; wings clap over the back [M clap] (S28). Body steep, 50-60 degrees. |
| Climb | 15-25 | About 10 beats a second, falling toward 8 [M pattern] (S38). Tail fanned. Legs tuck by the fifth beat. |
| Level flight | | Body near level, tail closed, feet hidden. |
| Approach | 12-20 | A short glide with the wings in a V [M] (S28), then the body tips up to 60-80 degrees. |
| Brake | 6-10 | Wings beat forward against the air, tail spread and pushed down, alula up [M alula] (S40), legs reach forward. |
| Touch and fold | 8-12 | Feet land, knees give, one or two balancing flicks, wings fold one a little after the other. |

Eagles and vultures are too heavy to jump into flight from flat ground easily. They run and flap, or drop off a rock
or branch into the wind [E, common knowledge]. A vulture's take-off from the ground is slow and laboured.

A flying dove is fast: about 15-20 m/s in open flight [E, from memory]. At our scale that is 6,000-8,000 units a
second, several frame-widths. So a dove that stays in frame is either taking off, landing, or far away and small.

### 5.4 On the ground and on a perch

- **Pigeons and doves WALK; they do not hop** [E, common knowledge]. Their head "bobs": it is held still in space
  while the body moves forward (hold phase), then it shoots forward to a new place (thrust phase). One cycle per
  step [M] (S39). Studies differ on the exact moment: the hold starts about when a foot lifts or lands [M] (S39).
  About 5-8 cycles a second at a normal walk [M, popular source] (S37). The bob fades at the fastest speeds [M, as I
  recorded it from S39]. The repo's `doveHeadBob` has the right shape; raise its rate to match the steps.
- A slow pecking stroll is about 2-3 steps a second [E]. That is where the repo's 2.6 fits.
- **Ravens** walk with a swagger and also hop two-footed when hurrying [E]. **Sparrows** hop [E].
- **Eagles and vultures** on the ground walk awkwardly, body nearly level, and hop with half-open wings [E].
- **Perching.** Three toes forward and one back grip the branch [E, standard anatomy]. A dove sits at about 45
  degrees with its chest out; an eagle sits upright with its shoulders high; a vulture hunches with its head sunk
  into the ruff [E].
- Idle life on a perch [E]: head turns in quick steps (never a slow sweep), a wing-and-leg stretch to one side, a tail
  flick after landing, puffing up, preening under a wing.

### 5.5 Soaring (eagle, vulture, fan-tailed raven)

- Wings held still and spread; tips fingered. The golden eagle holds its wings in a shallow V [M] (S28). The griffon
  holds them nearly flat with the tips curled up [E].
- They circle in rising warm air. Worked example [E]: at 11 m/s in a circle of 35 m radius the bank is about 19
  degrees and one circle takes about 20 seconds. The repo's `flight()` already works out the bank from speed and
  curve, so give it a circular path and the tilt comes out right.
- The only motion is small: tips flex, the tail twists to steer, the head looks down and around.
- For "wings like eagles": a rising spiral with no flapping at all is the true picture.

### 5.6 What goes wrong most often with birds

1. Wings flapping like a hinged board, equal up and down, with no fold on the upstroke.
2. A big bird flapping fast or a small bird flapping slow (a dove at 2 beats a second reads as a gull).
3. Legs hanging in level flight; a landing with no braking pose.

---

## 6. Fish and snakes

### 6.1 How fish swim

The names for swimming styles describe how much of the body bends [M] (S31):

- **Subcarangiform** (trout, and I judge the barbel and the bleak [E]): the rear half of the body does most of the
  work.
- **Carangiform** (jacks): nearly all the movement is in the very rear and the tail.
- **Labriform** (wrasses): the fish rows with its side (pectoral) fins and holds the body still.

A tilapia is a deep-bodied fish like other cichlids. It hovers, turns and creeps with its side fins and uses a tail
beat only to dart [E, common aquarium knowledge; not sourced]. So an idle tilapia should fan its side fins and barely
move its tail. A school of bleak swims with the tail all the time.

### 6.2 Tail-beat rate and speed (Bainbridge)

Bainbridge (1958) measured dace, trout and goldfish and found one rule for all sizes [M] (S33):

    speed = 1/4 x length x (3 x f - 4)        f = tail beats per second

Turned round: **f = 1.33 x (speed in body lengths per second + 1)**. The rule was fitted to tail rates above about 5
beats a second, so the slow rows below are an extrapolation [M for the rule; E below 5].

| Speed (body lengths a second) | Tail beats a second | Frames per beat | Tilapia 25 cm (100 u) | Bleak 14 cm (56 u) |
|---|---|---|---|---|
| 0.5 (idling) | 2.0 | 15 | 50 u/s | 28 u/s |
| 1 (cruising) | 2.7 | 11 | 100 u/s | 56 u/s |
| 2 (a school travelling) | 4.0 | 7.5 | 200 u/s | 112 u/s |
| 3 | 5.3 | 5.6 | 300 u/s | 168 u/s |
| 5 (fleeing) | 8.0 | 3.75 | 500 u/s | 280 u/s |

- The tail tip swings about 0.2 of the body length from side to side (peak to peak) at speed [E, from memory of
  Bainbridge; the pages I opened did not give it]. The repo's `fishBody` uses this.
- The wave grows from nose to tail: almost nothing at the head, largest at the tail. The repo's envelope
  (0.02 at the nose rising to 0.10 of the length at the tail) is a reasonable shape [E].
- The head turns slightly AWAY from the tail's side on each beat. A fish is never a stiff body with a wagging tail.
- From the rule, a fish moves about 0.6 of its length per tail beat at speed [E, worked from the rule].

### 6.3 Schools

- Neighbours in a school keep most often 1-2 body lengths apart in one tracking study [M] (S32). The classic figure
  of under one body length for tight schools is from Partridge's work, which I could not open [E].
- All fish point the same way and keep the same speed. A turn passes through the school as a wave, front to back, in
  well under a second [E].
- Rig: place fish on a jittered grid 1.2 body lengths apart, give each a small seeded phase and depth offset, and
  delay each fish's turn by its distance from the leader (about 0.05 s per body length) [E].
- The Kinneret bleak makes LARGE schools near the surface [M] (S29). A net haul is mostly these, with some tilapia
  and a few barbel. Mix three sizes.

### 6.4 Fish out of water (the net, the catch, the boat floor)

No measured source found. All [E], from common observation:

- A landed fish lies on its SIDE. It flaps by bending the whole body into a C one way, then the other.
- Bursts of 3-5 flaps a second lasting 1-2 seconds, then a pause. Pauses grow longer: 1 s, 3 s, 6 s. After about a
  minute only the gill cover and the tail tip move.
- The gill covers pump and the mouth opens and closes about twice a second at first.
- In a heap of fish only a few move at once, mostly on top. Never animate the whole heap together.
- Wet shine: one moving highlight per fish. No blood, no gutting (reverence rule).

The repo's `fishFlop` already does bursts with decay. Feed it these timings.

### 6.5 How snakes move

Snakes use lateral undulation, sidewinding, rectilinear movement and concertina movement [M names] (S34).

| Mode | How it works | Numbers | Use it for |
|---|---|---|---|
| **Lateral undulation** (the ordinary S-crawl) | Waves run back along the body and push against stones and stems. Every part of the body follows the same path the head took. The snake does not slide sideways. | About 2-3 waves along the body; each wave about 0.3-0.4 of the body length; side swing about 0.08-0.10 of the length; a viper cruises at 0.2-0.5 m/s = 80-200 u/s. All [E]. | Palestine viper moving off quickly. The serpent in Genesis 3. |
| **Sidewinding** | The body touches the ground in only two or three short stretches. Those stretches stay STILL on the ground while the rest is lifted and thrown forward. The head traces an oval in the air. The tracks are separate, parallel, J-shaped lines, each about as long as the snake. The desert horned viper does this. | Track length about one snake length [M] (S34). Tracks lie at roughly 30-45 degrees to the direction of travel [E]. | Horned viper on sand. |
| **Rectilinear** (straight creep) | The body stays almost straight. The belly skin ripples forward and pulls the snake along. Heavy vipers use it, most of all when stalking. | 0.01-0.06 m/s = 4-24 u/s [M] (S34). A 320 u Palestine viper takes 13-80 seconds to move its own length. | A viper easing out of firewood (Acts 28:3). |
| **Concertina** | Bunch up, anchor, stretch forward. Used in burrows and when climbing. | | Rarely needed. |

Rig rule for the S-crawl: record the path the head takes. Put each body point on that same path, further back. Then
the body cannot slip sideways, in the same way that planted feet cannot slide.

Rig rule for sidewinding: the contact stretches are the snake's "footprints". Lay the track lines first, then lift
and arc the body between them.

### 6.6 Threat and strike (posture only)

- **Palestine viper threat** [E]: the front third lifts into a tight S, head level and aimed, neck drawn back, body
  coiled behind as an anchor. Slow tongue flicks.
- **Horned viper threat**: it forms C-shaped coils and rubs them against each other, which makes a rasping sound
  [M] (S30). It may also sink into the sand until only the eyes and horns show [M] (S30).
- **Strike**: vipers strike at about 2.7-3.0 m/s and reach the target in about 48-84 thousandths of a second
  [M] (S34). That is 1.5-2.5 frames. So a strike cannot be animated at 30 fps: one frame coiled, the next extended.
  Reach is about a third to a half of the body length [E].
- **Tongue**: quick in-and-out bursts of about half a second, every 2-5 seconds [E].
- **Reverence and all-ages rule**: never show a strike landing on a person. Show the coiled threat, cut to the
  person's reaction, or show the moment after (in Acts 28 the viper hangs from Paul's hand and he shakes it off into
  the fire). In Numbers 21 show snakes on the ground among the tents and people drawing back.

Commonest snake mistakes: sliding forward as a stiff wavy line (the wave must travel BACK along the body while the
body moves forward); a cobra hood on a viper; a forked tongue held out like a flag.

---

## 7. Riders, handlers, harness and tack

Period: Old Testament times and the first century. The safest rule: **cloth, wood, rope and rawhide; few buckles; no
stirrups; nothing nailed to a hoof.**

### 7.1 Donkey

- **Saddle.** The earliest "saddle" anywhere was a blanket held on by a strap round the belly (a surcingle)
  [M] (S41). A donkey "saddle" in Bible times was probably a cloth or a skin [M, popular source] (S41). At the
  entry into Jerusalem the disciples put their cloaks on the animal (Matthew 21:7). So draw a folded cloth or cloaks,
  with or without one belly strap. No saddle tree, no pommel, no stirrups.
- **Seat.** The rider sits BACK, over the loins and hips, legs hanging forward of that, feet loose (already in repo
  file 13, section 17). On a 1.05 m donkey the back is 420 units up. The repo's `DONKEY_BACK = 430` agrees.
- **Control.** A rope halter round the nose and behind the ears, with one lead rope, and a light stick. A walking
  handler holds the rope 0.5-1 m from the halter [E]. Donkeys WERE sometimes bitted: a Middle Bronze Age donkey
  burial at Tel Haror had a metal bit and marks of saddlebag fastenings [M] (S41). For an ordinary village donkey a
  halter is the safer picture [E].
- **Pack.** Two sacks, baskets or jars hung one each side over a pad so the load balances, tied over the top
  [E]. Assyrian reliefs of about 700 BC show riding cloths held by a girth, a breast strap and a strap under the
  tail (crupper) [M] (S41). Use those three straps on a loaded donkey in hills: the breast strap stops the load
  sliding back uphill and the tail strap stops it sliding forward downhill [E].
- **Who rides.** Women and children ride while a man walks and leads. Sitting sideways with both legs on one side is
  common in later art [E]. A woman carrying a child sits astride or sideways with the child in front.

### 7.2 Ox: yoke, plough, goad, cart

- **Yoke.** Three kinds exist: the withers (neck) yoke, the bow yoke and the head yoke [M] (S43). In the withers yoke
  a wooden beam lies across both necks just in front of the shoulder blades and is held by straps [M] (S43). In the
  Holy Land the yoke lay on the necks and was held by a cord under each neck [M] (S43). A bow yoke uses a U-shaped
  wooden bow under each neck [M] (S43). So: the beam sits ON THE NECK IN FRONT OF THE WITHERS, never on the back and
  never round the chest.
- **Size** [E]: beam 1.2-1.5 m long (480-600 u) for two small oxen standing 0.5-0.6 m apart; about 8-10 cm thick.
- **Pole.** One pole runs from the plough or cart forward BETWEEN the two oxen and is lashed to the middle of the
  yoke [E, standard]. The oxen push the yoke with the tops of their necks; the pole is pulled along by the yoke.
- **Plough.** A light wooden scratch plough with an iron point, pulled by a pair of oxen [M] (S43). It has one
  upright handle. The ploughman holds it with ONE hand and presses down; the other hand holds the goad
  (compare Luke 9:62) [E for the one-hand detail; the sources opened describe the plough and the goad].
- **Goad.** A long pointed stick [M] (S43). Often described as about 2.4 m long with a point at one end and a small
  blade at the other for scraping the share [E, traditional description, not checked].
- **Pace.** About 0.7 m/s at the plough (table in 1.3) [E]. The pair's steps are only roughly together.
- **Threshing** (Deuteronomy 25:4): oxen walk in a circle over the grain, unmuzzled, sometimes pulling a board [E].

### 7.3 Camel

- **Saddles** [M, one magazine source] (S47):
  - The **South Arabian** kind is a pad BEHIND the hump. The rider sits behind the hump.
  - The **North Arabian** kind has two wooden arches shaped like an upside-down Y, one in front of the hump and one
    behind, joined by side bars, with pads each side. The rider sits ON TOP, over the hump, with a leather rest for
    the legs in front. Saddlebags hang from the frame. The source dates it to about 500-100 BC, which is a weak date.
  - The first saddles of all were probably a blanket or mats. Camel saddles set toward the back were in use by about
    1200 BC [M] (S14).
- **What to draw when** [E, from those dates]: patriarchs and Judges-era Midianites: loads and a cushion behind the
  hump. First century (the Magi's journey, caravans): the North Arabian frame saddle is fair.
- **Control** [E]: a halter with a single rope, and a thin stick tapped on the neck. Many dromedaries today wear a
  peg through one nostril with a cord; I did not check that for the period, so leave it out.
- **Girths** [E]: one behind the fore legs; on a frame saddle a second in front of the hind legs.
- **Mounting.** The camel is made to kneel (4.3). The rider gets on while it is down and holds on through the two
  big tilts of the rise: lean back, then forward, then level.
- **A caravan.** Camels are tied nose to tail in a string and led by a man on foot or on a donkey [E, common
  practice]. Loads of about 200 kg at most [M] (S13).
- **Rider height.** The seat is about 2.0-2.2 m up (800-880 u). A rider's head is near 2.9 m (1,160 u). In a
  1,920-unit-tall frame a mounted camel needs a wide shot.

### 7.4 Roman cavalry horse (first century)

- **Saddle.** The Romans used a solid "four-horn" saddle from about the first century BC, with no stirrups
  [M] (S41). In the reconstruction, two front horns lean out over the rider's thighs and two rear horns stand behind
  the buttocks, so the four horns hold the rider in. The horns had bronze plates and the saddle was covered in
  leather [M] (S41).
- **Straps** [E, from reliefs as I remember them]: a girth; a breast strap; a strap round the hindquarters. Round
  metal discs (phalerae) and small pendants hang at the strap junctions. A fringed saddle cloth lies under the
  saddle.
- **Bridle** [E]: a simple leather headstall with a metal bit and two reins. No modern nosebands with buckles
  everywhere; keep it plain.
- **No stirrups.** Paired stirrups appear in China by AD 322 and reach Europe in the late sixth or seventh century
  [M] (S42). So the rider's legs hang long, toes a little down, and grip the horse. He mounts by vaulting, from a
  block, or with a leg-up.
- **No nailed horseshoes.** The Romans had the hipposandal, a strap-on iron-soled boot for sore feet and hard roads.
  Nailed shoes are not securely known until centuries later [M] (S42). Draw bare hooves.
- **No horse collar.** Ancient horses pulled with a strap round the throat and a girth. The rigid padded collar
  arrives in Europe about AD 800-1000 [M] (S42).
- **Size.** Roman army horses averaged about 139-143 cm at the withers [M] (S44). Beside a 172 cm soldier the
  withers come to about his collarbone. Do not draw a tall modern warhorse.

### 7.5 Chariots (Egypt, Assyria; for Exodus and Kings)

- **Egyptian New Kingdom chariot**: light wood and leather; the axle set at the very BACK of the floor; a crew of two,
  a driver and an archer; in some reliefs the reins are tied round the archer's waist to free his hands [M] (S54).
- **Harness**: two horses, one each side of a single pole. A yoke is fixed to the front of the pole. It rests on the
  two necks by forked "yoke saddles", held by a neck strap and a girth. Bridles had blinkers [M, as I recorded it
  from the Tutankhamun chariot study] (S54).
- The repo already says six-spoke wheels and plumed horses for the New Kingdom (CLAUDE.md). I did not find the horse
  size or the bit type in the pages opened [gap].
- **Assyrian chariots** later became heavier with larger crews [E, from memory]. Assyrian riders sat on fringed
  cloths with a girth, breast strap and crupper [M] (S41).

### 7.6 Sheep and goats: shepherd, rod, staff, sling, lamb

- **Led, not driven.** The shepherd calls and the flock follows in a line [M] (S25). See 4.2.
- **Staff**: 5-6 feet long (1.5-1.8 m = 600-730 u), sometimes with a crook [M, popular source] (S50). It is a
  walking stick taller than the shoulder, held upright or leaned on.
- **Rod**: a club about 3 feet long (0.9 m = 360 u) with a knob at one end, carried in the belt [M, popular
  source] (S50). It is a weapon against wild animals. "Your rod and your staff" (Psalm 23) are two different things.
- **Sling**: two cords and a leather pouch [M] (S50). Whirled and released, never a forked catapult.
- **Bag** (scrip) at the hip [M] (S50).
- **Carrying a lamb** [E; the texts are Luke 15:5 and Isaiah 40:11, the picture is the early Christian "Good
  Shepherd"]: across the shoulders behind the neck, with the fore legs held in one hand and the hind legs in the
  other in front of the chest; or cradled in one arm against the chest. A new lamb weighs about 4-5 kg and a
  month-old lamb about 10-12 kg [E]. Use the repo's `cradle` hand plan for the arm carry.
- **The dog** guards at the edge of the flock [M] (S25).

### 7.7 How the rider's body moves

No measured rider data was opened. These are [E] from standard riding teaching. The animal's own numbers are from
section 1.4.

| Mount and gait | Per stride | What the rider's body does | Rig numbers [E] |
|---|---|---|---|
| Donkey or horse, walk | 2 small rises; back swings side to side once | The hips follow the back: forward-and-back twice per stride, side to side once. The waist bends; shoulders and head stay nearly level. | Seat rise 10-15 u (horse), 8-10 u (donkey). Hips rock +/-2 degrees side to side, +/-1.5 degrees fore and aft. Head moves a third as much as the hips. |
| Horse, trot (no stirrups: a sitting trot) | 2 bounces, about 3 a second | The seat bounces; the lower back soaks it up; the legs grip. The horn saddle holds a Roman rider in. Tiring. | Seat bounce about 24 u; shoulders half of that; arms and reins shake slightly. |
| Donkey, trot | 2 bounces, about 3.5 a second | Quick, jolting. A rider on a cloth bounces visibly and holds the mane or the cloth. | Seat bounce 12-15 u. |
| Horse, canter | 1 rocking wave | The hips scoop forward as the leading fore leg lands. The upper body stays nearly upright while the horse tips under it. | Horse pitch +/-4 to 6 degrees; rider torso +/-2 degrees. |
| Horse, gallop | 1 | Rider crouches forward and low, hands forward with the horse's reaching neck. | |
| Camel, walk or pace | body rolls side to side once; pitches twice | A slow, long sway from side to side and a nod forward and back. The rider sits loose and lets the waist swing. | Roll +/-4 degrees (repo `camelPace`). With the seat 0.9 m above the roll centre the head swings about 25 u each way. |

Two rules for every mount:

1. **The rider is late.** The upper body follows the animal 2-3 frames behind and moves less than the seat [E].
2. **The reins and rope move with the head.** When the head nods down at the walk, a held rein must give or the
   hand must follow. A lead rope keeps a sag; it goes tight only when the animal balks.

### 7.8 Period traps

| Trap | Why it is wrong | Draw instead |
|---|---|---|
| Stirrups | Not in the West until about the 6th-7th century AD [M] (S42) | Legs hanging; horn saddle or cloth |
| Nailed horseshoes | Not securely known in the first century [M] (S42) | Bare hooves |
| Padded horse collar, shafts either side of one horse | About AD 800-1000 [M] (S42) | Yoke and pole; throat-and-girth straps |
| Modern leather saddle with a pommel on a donkey | Bible-era donkeys carried a cloth or skin [M] (S41) | Folded cloth, cloaks, one belly strap |
| Yoke on the ox's back or chest | It sits on the neck in front of the withers [M] (S43) | Beam across both necks, cord under each neck |
| Western bridle with many buckles; a lead chain; a nylon-looking halter | Modern | Rope or plain leather, knotted |
| A shepherd driving the flock from behind with a dog | Local flocks follow the shepherd; dogs guard [M] (S25) | Shepherd in front, flock in a line |
| Camel rider on a tall framed saddle in Genesis | The frame saddle is later [M, weak date] (S47) | Cushion behind the hump, or a pack load |
| Two-humped camel | The Levant animal is the dromedary [M] (S12) | One hump |
| Tall heavy horses | Roman horses about 1.4 m [M] (S44) | Small, compact horses |
| Farm-white sheep and goats, thin-tailed sheep | Awassi fat-tails, black goats [M sheep] (S25) | Section 2 |

---

## 8. The checks

### 8.1 "Real animal, real proportions" checklist

Run on the animal sheet (side view, standing square). Measure on the rig's own joints, not by eye. A check passes if
the value is within 10 % of the target in the table in 2.1 unless a range is given here. The targets are [E] values
(section 2), so if a check fails, first compare the drawing with three photographs; the target may be what is wrong.

| # | Check | Pass |
|---|---|---|
| 1 | Withers height in rig units matches the species (400 u = 1 m) | donkey 420, horse 560, ox 460, sheep 280, goat 290, camel 740 (hump 860), lion 440, dog 220; within 8 % |
| 2 | Size beside a 690 u person: withers height / person height | donkey 0.61, horse 0.81, ox 0.67, sheep 0.41, camel 1.07 (hump 1.25), lion 0.64, dog 0.32; within 8 % |
| 3 | Body length / H | horse 1.00, donkey 1.05, ox 1.25, sheep 1.10, goat 1.05, camel 0.85, lion 1.25, dog 1.00 |
| 4 | Croup height / H | 0.93-1.03 by species; the camel's rump is LOWER than its shoulder |
| 5 | Head length / H | donkey 0.45 (largest), horse and ox and dog 0.40, sheep 0.36, goat 0.33, lion 0.30, camel 0.26 (smallest) |
| 6 | Neck length = about 1.5 x head for the horse | 1.35-1.65 [M rule] (S23) |
| 7 | Belly line (chest floor) height / H | ox and sheep 0.45; horse, donkey, goat, dog 0.55; camel 0.58; lion 0.52. Fail if the belly is below 0.40 or above 0.62 |
| 8 | Fore "knee" height / H | hoofed 0.27-0.33; dog and lion 0.13-0.16 |
| 9 | Hock height / H | hoofed 0.33-0.40; dog and lion 0.26 |
| 10 | Hock is higher than the fore "knee" | always, by 0.06-0.12 H |
| 11 | Joint direction | fore mid-joint points FORWARD, hind mid-joint points BACKWARD, in every frame of every gait |
| 12 | Fore mid-joint never bends backward past straight (180 degrees) in stance | always |
| 13 | Leg taper: width at the cannon / width at the forearm | hoofed 0.45-0.60; never above 0.75 (no tube legs) |
| 14 | Ear length / head length | donkey 0.50-0.62; horse 0.25-0.30; camel under 0.20; lion round and VISIBLE outside the mane |
| 15 | Tail | sheep: fat-tail pad at least 0.25 H wide reaching to the hocks; goat: tail up; donkey, ox, lion: end tuft; horse: hair from the dock |
| 16 | Marks present | donkey shoulder cross and pale muzzle; Awassi brown head; goat black with hanging ears; lion belly fold and tail tuft; dove two wing bars; viper zig-zag |
| 17 | Feet | horse and donkey one hoof; ox, sheep, goat two toes with a visible split; camel a broad pad wider than the leg; dog and lion paws with the wrist low |
| 18 | Camel only | one hump over the middle; neck a U; thigh hanging free with a gap between thigh and belly |
| 19 | Standing weight | fore feet under the shoulder, hind feet under or just behind the hip; fore legs vertical from the front "knee" down |
| 20 | Three-quarter view | drawn body length = L cos(yaw) + W sin(yaw) within 5 %; far legs behind the body and higher on screen; near legs in front |
| 21 | Birds | wingspan / body length: rock dove about 2.0, golden eagle about 2.3-2.7, griffon about 2.3-2.5; dove bill under 0.07 of body length; vulture tail short |
| 22 | Fish | tilapia body depth 0.40-0.45 of length; bleak slim with a forked tail; three sizes in any catch |
| 23 | Snake | viper head wider than the neck; body stout (width about 0.04-0.05 of length [E]); horned viper under 240 u long |
| 24 | Tack | every strap starts and ends ON something; yoke on the neck; rider's seat on the reported seat point; no stirrups, shoes or collar |
| 25 | Black-shape test | filled black, each animal is named correctly by someone who has not seen the sheet (same idea as `tools/qa_silhouette.py`) |

### 8.2 Footfall-order test (software)

**What the rig must report each frame** (through the existing rig probe, like the walk check):

- for each foot LH, LF, RH, RF: world x and y of the hoof, and `planted` (true or false);
- body x; withers y; croup y; head y;
- species, gait name, and travel direction.

If `planted` is not reported, work it out: a foot is down when it is within 2 u of the ground and moves less than
1 u per frame against the ground.

**Steps**

1. Sample every frame over at least 4 full strides at constant speed.
2. Find each foot's touchdowns (not planted, then planted) and lift-offs.
3. Stride time P = the median gap between touchdowns of the left hind. Stride rate = 1 / P.
4. For each foot, phase = ((touchdown time - left-hind touchdown time) / P) wrapped into 0..1. Take the median over
   the strides.
5. Duty of each foot = (lift-off - touchdown) / P.
6. Count feet on the ground in every frame.

**Pass or fail**

| Check | Walk | Trot | Pace | Canter | Gallop |
|---|---|---|---|---|---|
| Order of touchdowns | LH, LF, RH, RF (may start anywhere). LF phase must lie between 0.05 and 0.45. A phase above 0.5 is a diagonal-sequence walk: FAIL | LF phase 0.44-0.56 | LF phase 0.00-0.08 or 0.94-1.00 | hind; other hind with its diagonal fore within 0.06 of each other; leading fore | transverse or rotary, as the species needs |
| Right side mirrors left | RH phase 0.50 +/- 0.04; RF = LF + 0.50 +/- 0.04 | same | same | not required | not required |
| Phase against the species table (1.3) | within 0.05 | within 0.05 | within 0.04 | within 0.06 | within 0.06 |
| Duty factor | above 0.50; within 0.06 of the table | below 0.55 | 0.45-0.70 | below 0.50 | below 0.40 |
| Feet on the ground | never fewer than 2; both 2 and 3 must occur | never 3 or 4 for more than 15 % of frames | same | 0 to 3 | 0 to 2 (horse can reach 3 briefly) |
| Which pairs carry the weight | not checked | when exactly 2 feet are down they are a DIAGONAL pair in at least 90 % of those frames | a SAME-SIDE pair in at least 90 % | | |
| Air time (0 feet down) | none | 0-15 % of the stride | 0-10 % | 0-15 % | horse, ox: ONE airborne period per stride; dog, lion: TWO |
| Rises of withers and croup per stride | 2 each, and not in step with each other | 2 each, in step | 2 | 1 | 1 |

More checks for every gait:

- **Gallop type.** Note which hind lands first (left or right) and which fore lands first. Same side first in both
  pairs = transverse. Opposite = rotary. Horse, donkey, ox, camel must be transverse; dog and lion must be rotary
  [M] (S8). Sheep and goats: either passes (small hoofed animals are listed with the rotary users [M] (S8); my table
  uses transverse offsets for the goat, which is an estimate).
- **No sliding.** While a foot is planted its world x may drift at most 2 u in total (half a centimetre) and its y
  at most 1 u. Use the same limit as `tools/qa_walk.ts` if that is stricter.
- **Stride length is real.** Distance between two prints of the same foot = speed x P, within 3 %.
- **Tracking up (walk).** Each hind print lands within 0.15 H of the same-side fore print.
- **Head nod (walk).** The head is lowest between 0.20 and 0.40 of a stride after each fore touchdown, twice per
  stride (measured value about 0.30, section 0.3 item 3). At the trot the head must move in step with the withers
  (peaks within 0.08 of a stride).
- **Stride rate** within 15 % of the table for that species and speed.
- **Joint direction** (check 11 above) in every frame.

Run the test first on the repo's `Equine` as a known case. If my reading in 0.3 is right it will report a
diagonal-sequence walk. If it reports a lateral sequence, my reading of that code was wrong and item 1 in 0.3 should
be struck out.

---

## 9. BUILD SPEC for T17

Everything is a pure function of time. No randomness (use the repo's seeded `hash1`). No state. All new code is
opt-in; finished videos must stay pixel-identical (`GL=angle node tools/qa_golden.mjs`).

### 9.1 Files (all under `src/engine/animals/`)

| File | Holds |
|---|---|
| `AnimalTypes.ts` | All the types below. |
| `Gaits.ts` | The gait tables from 1.3 as data, per species; `pickGait(spec, speed)`; `gaitCycle()`. |
| `QuadPlan.ts` | The footprints-first planner: `planQuadRoute`, `quadAt`, `measureQuadSkate`, `leadAnimal`, `yokePair`. |
| `QuadPose.ts` | Turns a frame into joints: 3-bone leg IK with the right bend direction, body bob and see-saw, head nod, spine, shoulder-blade bump, projection for the 3/4 view. |
| `QuadRig.tsx` | Draws any quadruped from a spec and a pose in the inked style; side to 50 degrees of yaw; draw order from 3.3. |
| `specs/donkey.ts`, `horse.ts`, `ox.ts`, `sheep.ts`, `goat.ts`, `camel.ts`, `lion.ts`, `dog.ts` | One `QuadSpec` each (numbers from section 2) plus the species' outline paths and marks. |
| `AnimalIdle.ts` | Idle behaviours as a seeded schedule: graze, cud, rest a hind leg, ear, tail, head shake, look, bray, lie down. Uses `earPair`, `tailSwish`, `fatTailBounce` from `secondary/AnimalSecondary.ts`. |
| `CamelCouch.ts` | The kneel and rise sequences from 4.3, with the rider's counter-lean. |
| `Anchors.ts` | Seat, rein, rope, yoke and pack points; `riderOn`, `leadRope`, `reinsTo`. |
| `Tack.tsx` | Rope halter, riding cloth, pack and panniers, ox yoke and pole, plough, Roman horn saddle and straps, camel cushion and frame saddles, chariot yoke. Each piece is drawn between anchors. |
| `BirdTypes.ts`, `BirdFlight.ts`, `BirdRig.tsx`, `specs/dove.ts`, `raven.ts`, `eagle.ts` | Flight path (uses `flight`), flap, glide, take-off and landing, walk with head-bob, perch. `eagle.ts` also holds the griffon. |
| `Fish.ts`, `FishRig.tsx`, `specs/fish.ts` | Body wave by Bainbridge's rule, side-fin hover, school layout, flop. Three species. |
| `Snake.ts`, `SnakeRig.tsx`, `specs/snake.ts` | Path-following crawl, sidewinding with track "footprints", creep, threat pose. Two species. |
| `index.ts` | Exports. |

Outside that folder: `tools/qa_animals.ts` (engine self-test, no rendering), `tools/qa_footfall.ts` (the picture test
in 8.2, reading a rig-probe file), and two QA compositions, `AnimalSheet` (side and 3/4, pages by animal) and
`AnimalWalkTest`.

### 9.2 Types

```ts
export type LegId = 'LH' | 'LF' | 'RH' | 'RF';
export type QuadSpecies = 'donkey' | 'horse' | 'ox' | 'sheep' | 'goat' | 'camel' | 'lion' | 'dog';
export type GaitName = 'walk' | 'ploughWalk' | 'stalk' | 'trot' | 'pace' | 'canter' | 'gallop' | 'stot';
export type Tag = 'M' | 'E';               // measured or estimate, carried into the data so a sheet can show it

export interface GaitDef {
  name: GaitName;
  phase: Record<LegId, number>;            // touchdown of each foot, fraction of the stride (table 1.3)
  duty: {fore: number; hind: number};      // share of the stride each foot is down
  hz: number;                              // strides per second at `speed`
  stride: number;                          // metres the body travels per stride at `speed`
  speed: number;                           // m/s; must equal hz * stride
  speedRange: [number, number];            // m/s this gait may be used over
  bounces: 1 | 2;                          // rises of withers and croup per stride
  withersAmp: number;                      // metres, peak to peak
  croupAmp: number;
  headAmp: number;
  inStep: boolean;                         // true = withers and croup rise together (trot); false = see-saw (walk)
  roll: number;                            // degrees side to side (pace)
  spineFlex: number;                       // degrees of back bend at the gallop (0 for stiff-backed animals)
  gallop?: 'transverse' | 'rotary';
  airborne: 0 | 1 | 2;                     // airborne periods per stride
  tag: Tag;
}

export interface LegSpec {                 // heights above the ground as fractions of H, standing square
  topH: number;                            // elbow (fore) or stifle (hind)
  midH: number;                            // "knee" (fore) or hock (hind)
  fetlockH: number;
  x: number;                               // where the leg hangs along the body, fraction of body length from the chest
  track: number;                           // left-to-right foot gap, fraction of H
  width: [number, number, number];         // drawn width at top, mid, fetlock (fraction of H) for the taper
}

export interface QuadSpec {
  species: QuadSpecies;
  label: string;                           // "Levantine donkey", "Awassi ewe" ...
  H: number;                               // withers height, metres
  massKg: number;
  bodyLen: number; croupH: number; chestDepth: number; width: number;      // fractions of H
  headLen: number; neckLen: number; neckAngle: number;                     // neckAngle in degrees above level
  fore: LegSpec; hind: LegSpec;
  stance: 'hoof' | 'cloven' | 'pad' | 'paw';
  tail: {kind: 'hair' | 'tuft' | 'fat' | 'short' | 'curl'; len: number};
  ear: {len: number; set: 'up' | 'side' | 'hang' | 'round'};
  horns?: {len: number; kind: 'forward' | 'back' | 'spiral'};
  hump?: {x: number; h: number};
  scapulaSlide: number;                    // shoulder-blade bump as a fraction of H (cats 0.04, others about 0.01)
  marks: string[];                         // 'shoulderCross', 'paleMuzzle', 'brownHead', 'bellyFold' ...
  colours: {coat: string; shade: string; belly?: string; point?: string};
  gaits: Partial<Record<GaitName, GaitDef>>;
  change: {walkToRun: number; runToGallop: number};     // m/s
  idle: IdleBehaviour[];
  anchors: AnchorSpec;                     // where seat, girth, halter and so on sit on THIS animal
  sizes?: Record<string, Partial<QuadSpec>>;            // 'ram', 'ewe', 'lamb', 'lioness', 'foal' ...
}

export interface IdleBehaviour {
  id: 'graze' | 'cud' | 'restHind' | 'earFlick' | 'tailSwish' | 'headShake' | 'look' | 'bray' | 'sniff'
    | 'scratch' | 'lie' | 'browseUp' | 'yawn' | 'tailTwitch';
  every: [number, number];                 // seconds between starts (seeded pick inside the range)
  lasts: [number, number];                 // seconds
  rate?: number;                           // repeats per minute inside it (chews, swishes)
  blocks?: IdleBehaviour['id'][];          // cannot run together (cud blocks graze)
  tag: Tag;
}

export type V2 = [number, number];

export interface QuadFoot {
  x: number; y: number;                    // world position of the hoof, rig units
  planted: boolean;
  lift: number;                            // height above the ground
  roll: number;                            // hoof tilt in degrees (toe down at lift-off, level at landing)
  load: number;                            // 0..1 share of weight, for fetlock sink and paw spread
}

export interface QuadFrame {
  species: QuadSpecies;
  gait: GaitName;
  phase: number;                           // 0..1 within the stride
  speed: number;                           // m/s now
  facing: 1 | -1;
  x: number; y: number;                    // body centre (mid-back), world, rig units
  feet: Record<LegId, QuadFoot>;
  withersDy: number; croupDy: number;      // rise and fall, rig units
  pitch: number; roll: number;             // degrees
  spineFlex: number;                       // degrees
  neck: number;                            // degrees added to the spec's neck angle
  headDy: number; headNod: number;         // rig units, degrees
  scapula: {L: number; R: number};         // 0..1 bump over each shoulder
  moving: boolean;
  anchors: AnimalAnchors;                  // world positions this frame
}

export interface AnchorSpec {              // positions on the standing animal, fractions of H from the withers
  seat: V2; seatBack?: V2; girth: V2; breast: V2; breech: V2; neckYoke: V2;
  poll: V2; halterRing: V2; bit: V2; packL: V2; packR: V2; tailRoot: V2;
}

export interface AnimalAnchors {           // the same points in the world, moving with the animal
  seat: {p: V2; rot: number};              // where the rider's pelvis sits, and the back's tilt there
  seatBack?: {p: V2; rot: number};         // a second rider, or behind the hump
  withers: V2; croup: V2; poll: V2;
  halterRing: V2;                          // under the jaw: lead ropes tie here
  bit: V2;                                 // corner of the mouth: reins start here
  neckYoke: V2;                            // top of the neck just in front of the withers
  girth: V2; breast: V2; breech: V2;       // strap points
  packL: V2; packR: V2; tailRoot: V2;
}

export interface QuadLeg {                 // one leg of a JOURNEY (same idea as the human route legs)
  to: number;                              // x to reach, rig units
  gait?: GaitName;                         // default: picked from the speed
  speed?: number;                          // m/s; default the gait's own
  pause?: number;                          // seconds to stand at the end
  idle?: IdleBehaviour['id'];              // what to do in the pause
  load?: 'none' | 'rider' | 'pack' | 'plough' | 'cart';
  balk?: number;                           // seconds of refusing before it moves (donkey)
}

export interface QuadRoute { /* footprints for all four feet, the timing of every step, the body path */ }
```

### 9.3 Functions

```ts
/** An endless cycle at a steady speed. For background animals and for the walk test. Feet are still real planted
 *  points: the foot sits on the ground at the place where it landed and the body moves over it. */
export function gaitCycle(spec: QuadSpec, gait: GaitName, t: number,
  o?: {x0?: number; speed?: number; facing?: 1 | -1; ground?: Ground; seed?: number}): QuadFrame;

/** Lays the FOOTPRINTS first, like the human planRoute: a weight shift, a short first step, full strides at the
 *  gait's stride length, a short last step, feet squared up at the stop, gait changes at the species' speeds. */
export function planQuadRoute(o: {
  spec: QuadSpec; t0: number; x0: number; legs: QuadLeg[];
  ground?: Ground; facing0?: 1 | -1; firstFoot?: LegId; seed?: number;
}): QuadRoute;

/** Everything about the animal at time t: each foot's position, the body bob, see-saw, roll, nod, and anchors. */
export function quadAt(route: QuadRoute, t: number): QuadFrame;

/** The same check the human planner has: the worst drift of any planted foot, in rig units. */
export function measureQuadSkate(route: QuadRoute, o?: {fps?: number}): {worst: number; foot: LegId; at: number};

/** Joints for drawing. yaw 0 = side view; up to 50 degrees. */
export function quadPose(spec: QuadSpec, f: QuadFrame, o?: {yaw?: number; camTilt?: number}): QuadPose;

/** Picks walk, trot or pace, canter, gallop for a speed, using the species' change speeds. Camels never trot. */
export function pickGait(spec: QuadSpec, speed: number): GaitName;

/** A person leading the animal: the animal's route is planned FROM the person's route so the halter stays a rope's
 *  length behind the hand and the two share one speed. Returns the animal's route. */
export function leadAnimal(human: Route, spec: QuadSpec,
  o?: {rope?: number; side?: 'near' | 'far'; lag?: number; balkAt?: number[]}): QuadRoute;

/** Two oxen from ONE plan: same speed, steps loosely together, the yoke beam between their neckYoke anchors. */
export function yokePair(o: {spec: QuadSpec; t0: number; x0: number; legs: QuadLeg[]; gap?: number; seed?: number}):
  {near: QuadRoute; far: QuadRoute; yoke: (t: number) => {a: V2; b: V2; mid: V2; rot: number}};

/** Where the rider goes: pelvis on the seat anchor, tilted with the back, upper body 2-3 frames late and moving less.
 *  Returns props to spread onto LampRig (position, lean, hip rock, leg pose) plus hand targets for reins or mane. */
export function riderOn(f: QuadFrame, o?: {
  style?: 'astrideBack' | 'astride' | 'side' | 'onHump' | 'behindHump';
  lagFrames?: number; holds?: 'reins' | 'mane' | 'rope' | 'none'; holy?: boolean; scale?: number;
}): RiderRig;

/** A rope from the halter ring (or a rein from the bit) to a hand point, with sag. Uses the repo's chain solver, so
 *  it swings and tightens as the head nods and the hand moves. */
export function leadRope(from: V2, to: V2, t: number, o?: {length?: number; seed?: number}): V2[];

/** The camel's kneel and rise as a function of time, with pitch, each leg's fold, and the rider's counter-lean. */
export function camelCouch(t: number, o: {t0: number; dir: 'down' | 'up'; loaded?: boolean}): CouchFrame;

/** Idle life for a standing animal: which behaviours are running now and how far through each. */
export function idleAt(spec: QuadSpec, t: number, o?: {seed?: number; mood?: 'calm' | 'alert' | 'hot'}): IdleFrame;
```

Birds, fish and snakes follow the same pattern: a spec, a pure `...At(t)` function that returns a frame with
positions and anchors, and a rig that draws it.

```ts
export function birdAt(spec: BirdSpec, plan: BirdPlan, t: number): BirdFrame;      // perch, take-off, fly, soar, land, walk
export function schoolAt(spec: FishSpec, o: {n: number; path: (t: number) => V2; seed: number}, t: number): FishFrame[];
export function snakeAt(spec: SnakeSpec, o: {mode: 'crawl' | 'sidewind' | 'creep' | 'threat';
  head: (t: number) => V2; seed?: number}, t: number): SnakeFrame;                  // body follows the head's path
```

### 9.4 How the planner should work (short)

1. From the journey, work out the body's x over time with eased starts and stops, as the human planner does.
2. Choose the gait for each stretch from the speed. Change gait only at a stride boundary.
3. For each stride, place each foot's print at: body position at that foot's touchdown + the foot's rest offset
   along the body + half of (duty x stride length). That puts the body over the middle of the foot's stance.
4. A foot stays EXACTLY on its print from touchdown to lift-off. In swing it travels on an arc to the next print:
   lift about 0.06-0.10 H at the walk and 0.12-0.18 H at the trot [E]; the hoof tips toe-down as it leaves and
   lands flat (or heel first for the horse).
5. Solve each leg from its top joint down to the print with 3 bones and the bend directions in 1.5. If the print is
   out of reach, shorten the stride; never stretch a bone.
6. Body height comes from the legs (it is lowest at the middle of stance), then add the measured bob sizes scaled by
   H / 1.6 m from the horse data.
7. Head: at the walk drive the nod from the fore feet (lowest at about 0.30 of a stride after each touchdown).
   At the trot the head rides with the withers.
8. Report anchors last, after bob, pitch and roll, so riders and ropes get the final positions.

### 9.5 Build order for the 13 animals

| # | Animal | Why here | New things it adds |
|---|---|---|---|
| 1 | Donkey | Needed most often (journeys, Bethlehem, Jerusalem). | The planner, 3-bone legs, walk and trot, halter and rope, riding cloth, rider, pack, balk, bray. |
| 2 | Horse | Same family; reuses nearly everything. | Canter, transverse gallop, Roman tack, chariot pair. Run the footfall test on the old `Equine` here. |
| 3 | Ox | Simple slow walk; needed for ploughing and the manger. | Cloven feet, dewlap, yoke pair from one plan, plough and goad, cud. |
| 4 | Sheep | Flocks are everywhere in Scripture. | Small-ruminant body, fat tail, grazing, flock following a shepherd, lamb size and carry, stot. |
| 5 | Goat | Reuses the sheep rig with new proportions. | Long hair, tail up, browsing on hind legs, climbing. |
| 6 | Dog | First toe-walker. | Low wrists, paws, flexible back, rotary gallop, sniff and lie. |
| 7 | Lion | Reuses the dog's legs and gallop. | Shoulder-blade bump, stalk, rest poses, mane and belly fold. (Daniel 6, Samson, 1 Peter 5:8.) |
| 8 | Camel | Most unlike the others, so last of the quadrupeds. | Pace and couplet walk, roll, U neck, pads, kneel and rise, two saddle types, a caravan string. It depends only on the planner, so it can move up if a video needs it. |
| 9 | Dove | The most used bird. | Flight path, flap, take-off and landing, walk with head-bob, perch. Rock dove and turtle dove. |
| 10 | Raven | Reuses the dove with slower beats. | Fingered wings, hop, soar. (Elijah, Noah.) |
| 11 | Eagle and griffon vulture | Reuses the raven. | Soaring circles, glide, big-bird take-off. |
| 12 | Fish | Separate small system. | Body wave, side-fin hover, school, net heap, flop. Three species. |
| 13 | Snake | Separate small system. | Path-following crawl, sidewinding tracks, creep, threat pose. Two species. |

### 9.6 A test for each animal

Every quadruped: checklist 8.1 on `AnimalSheet`; footfall test 8.2 on `AnimalWalkTest` for each gait it has;
`measureQuadSkate` under 2 u; the black-shape test.

| Animal | Its own test |
|---|---|
| Donkey | Walk and trot pass 8.2. A rider's pelvis stays within 3 u of the seat anchor through a 10 s ride with a start and a stop. A led donkey's rope never stretches past its length and never passes through the neck. |
| Horse | Walk, trot, canter and gallop pass 8.2; the gallop is transverse with one airborne period; no frame has all four legs stretched out in the air. |
| Ox | Walk duty 0.60-0.72; two yoked oxen keep the yoke beam's length constant within 1 %; the beam sits on both `neckYoke` anchors. |
| Sheep | Walk passes; fat tail present and swinging; a flock of 12 follows a shepherd's route in a line with no two sheep overlapping by more than half a body; a lamb at 0.55 size does not slide. |
| Goat | Walk and trot pass; tail up in every frame; the browse pose keeps both hind feet planted. |
| Dog | Walk, trot and gallop pass; the gallop is rotary with two airborne periods; wrist height 0.13-0.18 H. |
| Lion | Walk and stalk pass (stalk duty above 0.75); shoulder bump appears over the planted fore leg; ears visible; no frame shows an attack on a person or animal. |
| Camel | Walk LF phase 0.08-0.18; pace within 0.06; no trot is ever picked at any speed; roll once per stride; kneel order front, hind, settle; rise order front knees, hind legs, front legs; the rider leans against each tilt. |
| Dove | Flap rate after `safeWingHz` at most 7.5 on screen, or the blurred-fan drawing is used; take-off has a crouch and landing has a brake pose; head-bob holds the head still in the world within 2 u during each hold. |
| Raven | 3-3.5 beats a second; upstroke wing shorter than downstroke wing. |
| Eagle and vulture | Soaring frames have zero flapping; bank matches `flight()`; wingspan to body ratio in range. |
| Fish | Tail rate follows f = 1.33 x (speed + 1) within 15 %; head swing under a quarter of tail swing; school neighbours 1-2 lengths apart; in a net heap under a third of the fish move at once. |
| Snake | Crawl: every body point stays within 1.5 u of the head's recorded path. Sidewind: contact stretches do not move while down. No strike frame aimed at a person. |

---

## 10. Gaps (what I could not confirm)

1. **Camel gait numbers.** Dagg's 1974 paper on camel locomotion was not opened. Camel walk phase, duty factor and
   stride rate in 1.3 are estimates. A 2023 study of dromedary gaits was opened but gave no stride numbers.
2. **Camel kneeling and rising.** Order confirmed only by popular sources and one forum account; they agree on the
   sequence in 4.3. All timings are estimates.
3. **Donkey gait numbers.** No donkey kinematics paper was opened. Donkey rows in 1.3 are scaled from the horse.
   The line "donkeys are slower than horses at the same gait" (S51) rests on a search summary only.
4. **Lion and dog gallop numbers, and the dog's walk phase.** No lion stride data. Dog gallop numbers are
   estimates. The dog walk phase of about 0.15 is as I noted it from the horse-gait review (S3); I could not
   re-check the passage, so treat it as an estimate.
5. **Back bending in degrees** for galloping dogs, cats and horses: described in words only.
6. **Joint angles through a stride** (table in 1.5): read from memory of photo sequences, not from a paper.
7. **Body-part fractions in section 2**: all estimates. The 1843 "Normal Proportions of the Horse" was only
   available as scanned images.
8. **Local breeds.** Sizes for Baladi-type cattle and the black Syrian (Mamber) goat were not found; one cattle
   breed page refused access. The Awassi height figures on the encyclopedia page mix up the sexes.
9. **Bird wing-beat rates** for ravens and griffon vultures were not found. Rook, jackdaw and golden-eagle figures
   come from search summaries, not opened papers. The big radar compilation of wing-beat rates was not opened.
10. **Pigeon downstroke share** and the exact head-bob rate at each walking speed were not found.
11. **Fish.** Tail swing (0.2 of length), burst speeds, and Partridge's school spacing are from memory. The size of
    the Jordan barbel was not on its page. How tilapia swim is from general knowledge.
12. **Fish out of water** and **snake wave sizes and crawl speeds**: no measured sources.
13. **Behaviour rates.** Grazing bite rates and ear-flick rates were not found.
14. **Tack details not confirmed**: camel nose pegs in the period; the dates of the North Arabian saddle (one
    magazine source); Egyptian chariot horse size and bit; Roman bridle and strap details beyond the saddle; the
    two-ended goad; side-saddle riding on donkeys; how a lamb was carried (art convention only).
15. **Three-quarter view.** One drawing course could not be opened (certificate error). Section 3 is mostly my own
    geometry.
16. **Rider motion** (7.7): no measured data opened.
17. **Pages that refused or failed**: the Heglund and Taylor 1988 paper (403; its results are from a search
    summary), one journal article that returned the wrong paper (so the Robilliard 2007 gait numbers are missing),
    an encyclopedia page on camel saddles (404), a cattle breed page (403).

---

## 11. Sources

"Opened" means I read the page. "Summary" means I only saw a search-engine summary of it.

- **S1** Horse gait, Wikipedia. Opened. https://en.wikipedia.org/wiki/Horse_gait
- **S2** Gait, Wikipedia (Hildebrand's scheme; lateral and diagonal sequence). Opened. https://en.wikipedia.org/wiki/Gait
- **S3** Clayton and Hobbs, review of horse gait biomechanics (limb phase ranges, speeds, pony gait changes). Opened.
  https://pmc.ncbi.nlm.nih.gov/articles/PMC6826507
- **S4** Rhodin and others 2022, vertical movement of head, withers and pelvis in walk, trot, tolt and pace. Opened.
  https://pmc.ncbi.nlm.nih.gov/articles/PMC9657284 . The nuchal-ligament percentages came with the search results on
  this topic and are also discussed in S3.
- **S5** Starke and others 2009, walk-run classification by duty factor. Opened. https://pmc.ncbi.nlm.nih.gov/articles/PMC2658658
- **S6** Hildebrand 1965, "Symmetrical gaits of horses", Science 150. NOT opened; known through S2, S3, S5.
- **S7** Clayton 1995, collected, medium and extended walk. Summary only.
- **S8** University of Minnesota veterinary anatomy, gait pages (walk, canter, transverse gallop, rotatory gallop,
  pace, glossary). Opened. https://vanat.ahc.umn.edu/gaits/index.html
- **S9** Canine gait, Wikipedia. Opened. https://en.wikipedia.org/wiki/Canine_gait
- **S10** Dog walk and trot timing and limb loads. Opened. https://pmc.ncbi.nlm.nih.gov/articles/PMC5015230
- **S11** Camelid gaits: (a) Pfau and others, alpaca gaits, summary only; (b) dromedary gait survey 2023, opened.
  https://pmc.ncbi.nlm.nih.gov/articles/PMC10826703/
- **S12** Dromedary, Wikipedia. Opened. https://en.wikipedia.org/wiki/Dromedary
- **S13** San Diego Zoo Wildlife Alliance library, camel fact sheets. Opened.
  https://ielc.libguides.com/sdzg/factsheets/extantcamels/behavior and .../extantcamels/characteristics
- **S14** Camel, Wikipedia. Opened. https://en.wikipedia.org/wiki/Camel
- **S15** Sheep walking kinematics and forces (Santa Ines sheep). Opened. https://pmc.ncbi.nlm.nih.gov/articles/PMC3418207
- **S16** Cattle walking, trunk and limb movement. Opened. https://pmc.ncbi.nlm.nih.gov/articles/PMC8294546
  (the paper's wording on "one cycle per stride" and its peak timings do not agree; I used the peak timings).
- **S17** Cows walking: Flower and others 2005 (healthy and lame cows) and a treadmill study. Summaries only.
- **S18** Pygmy goat walk, trot and gallop speeds. Opened. https://pmc.ncbi.nlm.nih.gov/articles/PMC3667127
- **S19** Heglund and Taylor 1988, stride rate and body size. Page refused (403); summary only.
- **S20** Dagg 1973, "Gaits in mammals". Opened.
  https://www.originalwisdom.com/wp-content/uploads/bsk-pdf-manager/2019/03/Dagg_1973_Gaits-in-mammals.pdf
- **S21** The Horse in Motion (Muybridge), Wikipedia. Opened. https://en.wikipedia.org/wiki/The_Horse_in_Motion
- **S22** Limbs of the horse, and Stay apparatus, Wikipedia. Opened. https://en.wikipedia.org/wiki/Limbs_of_the_horse ,
  https://en.wikipedia.org/wiki/Stay_apparatus
- **S23** University of Minnesota Extension, conformation of the horse. Opened.
  https://extension.umn.edu/horse-care-and-management/conformation-horse
- **S24** Donkey, Wikipedia. Opened. https://en.wikipedia.org/wiki/Donkey
- **S25** Awassi, Wikipedia, opened, https://en.wikipedia.org/wiki/Awassi ; FAO monograph on the Awassi (Epstein),
  opened in part and through a summary, https://www.fao.org/4/aj003e/AJ003E05.htm
- **S26** Asiatic lion and Lion, Wikipedia. Opened. https://en.wikipedia.org/wiki/Asiatic_lion , https://en.wikipedia.org/wiki/Lion
- **S27** Canaan Dog, Wikipedia. Opened. https://en.wikipedia.org/wiki/Canaan_Dog
- **S28** Bird species pages, Wikipedia. Opened. https://en.wikipedia.org/wiki/Rock_dove ,
  https://en.wikipedia.org/wiki/European_turtle_dove , https://en.wikipedia.org/wiki/Brown-necked_raven ,
  https://en.wikipedia.org/wiki/Fan-tailed_raven , https://en.wikipedia.org/wiki/Golden_eagle ,
  https://en.wikipedia.org/wiki/Griffon_vulture
- **S29** Fish species pages, Wikipedia. Opened. https://en.wikipedia.org/wiki/Mango_tilapia ,
  https://en.wikipedia.org/wiki/Acanthobrama_terraesanctae , https://en.wikipedia.org/wiki/Luciobarbus_longiceps
- **S30** Snake species pages, Wikipedia. Opened. https://en.wikipedia.org/wiki/Daboia_palaestinae ,
  https://en.wikipedia.org/wiki/Cerastes_cerastes
- **S31** Fish locomotion, Wikipedia. Opened (no numbers). https://en.wikipedia.org/wiki/Fish_locomotion
- **S32** Fish school neighbour distances. Opened. https://pmc.ncbi.nlm.nih.gov/articles/PMC5541530
- **S33** Bainbridge 1958 formula, as given by the US Geological Survey fish-passage library. Opened.
  https://www.umesc.usgs.gov/data_library/fisheries/fish_passage/bainbridge.html
- **S34** Snake movement and strike: https://en.wikipedia.org/wiki/Sidewinding ,
  https://en.wikipedia.org/wiki/Rectilinear_locomotion (both opened); viper and rat-snake strike speeds,
  https://pmc.ncbi.nlm.nih.gov/articles/PMC4843225 (summary); Snake, Wikipedia (lead only).
- **S35** Chewing rates: cattle, https://www.ncbi.nlm.nih.gov/pmc/articles/PMC4560880/ (summary); goats and sheep,
  British Journal of Nutrition, "Efficiency of chewing during eating and ruminating in goats and sheep" (summary);
  camels, https://agris.fao.org/search/en/records/65df4aa60f3e94b9e5d6fd49 (summary).
- **S36** Horse tail swishing: https://animalethics.ku.dk/companion-animals/behavior/insect-repelling-behaviour-in-horses/
  and https://extension.umn.edu/horse-care-and-management/fly-control-around-horses . Summaries.
- **S37** Why pigeons bob their heads, LiveScience (popular). Summary. https://www.livescience.com/why-pigeons-bob-heads.html
- **S38** Bird wing-beat rates: Berg and Biewener 2010, pigeon take-off and landing,
  https://biewenerlab.oeb.harvard.edu/publications/wing-and-body-kinematics-takeoff-and-landing-flight-pigeon-columba-livia
  (abstract); pigeon turning flight, Tobalske and Dial 1996, rook and jackdaw figures, golden-eagle figure
  (https://arxiv.org/pdf/2412.00231): summaries only.
- **S39** Head-bobbing: https://www.ncbi.nlm.nih.gov/pmc/articles/PMC3987125/ and a search summary of the older
  studies (Dunlap and Mowrer 1930; Frost 1978; Davies and Green 1988; Fujita 2002-2003). Summaries.
- **S40** Bird flight, Wikipedia. Opened. https://en.wikipedia.org/wiki/Bird_flight
- **S41** Saddles and donkey gear: Saddle, Wikipedia, opened, https://en.wikipedia.org/wiki/Saddle ; the Roman
  cavalry saddle (Connolly and van Driel-Murray, Britannia), abstract,
  https://www.cambridge.org/core/journals/britannia/article/roman-cavalry-saddle/B94F665AA39C169357EB255B87796211 ,
  and https://exarc.net/ark:/88735/10554 ; donkey saddles (popular), https://bible-history.com/linkpage/donkey-saddles ;
  the Tel Haror donkey burial, https://doaj.org/article/afe071e6f28549509853f1b2d514fba9 (abstract).
- **S42** Stirrup, Horseshoe, Horse collar, Wikipedia. Opened. https://en.wikipedia.org/wiki/Stirrup ,
  https://en.wikipedia.org/wiki/Horseshoe , https://en.wikipedia.org/wiki/Horse_collar
- **S43** Yokes and ploughing: https://en.wikipedia.org/wiki/Yoke (opened);
  https://www.jewishencyclopedia.com/articles/12212-plowing.html ;
  https://ancient-hebrew.org/manners/growing-and-harvesting-grain.htm (popular).
- **S44** Roman horse sizes (Bokonyi's mean 142.9 cm; Tac-Gorsium 139.07 cm). Summary.
  https://library.hungaricana.hu/en/view/ORSZ_BPTM_Mon_2003_Forschungen/?pg=215
- **S45** Drawing guides: horses, anatomy and poses (opened),
  https://design.tutsplus.com/articles/how-to-draw-animals-horses-their-anatomy-and-poses--vector-18887 ; a
  quadruped construction lesson, https://drawabox.com/lesson/5 (NOT opened, certificate error; summary only).
- **S46** Camel kneeling and rising (popular): https://rangerrick.org/zoobooks/the-body-of-a-dromedary-is-a-little-strange-looking/ ;
  a field-volunteer forum account, https://talk.snapshotserengeti.org/boards/BSG0000007/discussions/DSG0001njc ;
  camel-riding guides (summaries).
- **S47** The art of saddling a camel, AramcoWorld (magazine). Opened. https://www.aramcoworld.com/articles/2018/the-art-of-saddling-a-camel
- **S48** Stotting, Wikipedia. Opened. https://en.wikipedia.org/wiki/Stotting
- **S49** Baladi-type local cattle. Breed page refused (403); summary only.
- **S50** Shepherd's gear (popular): https://www.ancient-hebrew.org/manners/shepherd-life-the-care-of-sheep-and-goats.htm ;
  https://www.biblegateway.com/resources/encyclopedia-of-the-bible/Rod
- **S51** Donkey gait compared with the horse. Search summaries only; no page opened. Weak.
- **S52** University of Minnesota veterinary anatomy, running: hoofed animals compared with carnivores. Opened.
  https://vanat.ahc.umn.edu/run/plate1.html
- **S53** A horse drawing guide in three-quarter view, and search summaries of other guides (they give 2.5 to 3
  heads for the height). https://sketchok.com/animals/other-animals/detailed-guide-how-to-draw-a-standing-horse-in-3-4-perspective/
- **S54** Egyptian chariots: https://en.wikipedia.org/wiki/Chariotry_in_ancient_Egypt (opened; no harness detail);
  a study of Tutankhamun's chariots, https://www.sidestone.com/openaccess/9789088904660.pdf (as recorded from a
  partial read).

Repo files read for this report: `src/engine/PhysicsEngine.ts`, `src/engine/MotionLibrary.ts`,
`src/engine/secondary/AnimalSecondary.ts`, `src/engine/motion/Locomotion.ts`, `src/engine/motion/Transitions.tsx`,
`src/engine/world/BackgroundLife.tsx`, `src/sack/SackSets.tsx`, `src/figtree/FigProps.tsx`,
`src/trinity/TrinitySets.tsx`, `.claude/skills/object-truth/references/ANIMAL_CARDS.md`,
`docs/research/ULTRA_2026-12/13_LOCOMOTION_RESEARCH.md`.
