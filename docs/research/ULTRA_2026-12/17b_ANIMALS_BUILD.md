# 17b. Animals that move like animals: what was built and how to use it

Ultra Upgrade task T17, built 2026-12-19. Research: `17_ANIMALS_RESEARCH.md` (same folder).
Everything here is **opt-in**. No finished video changes (golden frames checked).

Code: `src/engine/animals/`. Self-test: `npx tsx tools/qa_animals.ts` (482 checks).
Sheets: composition `AnimalSheet` (pages 0-7) and `AnimalWalkTest`.

---

## 1. The idea in plain words

Before this task an animal was a drawing that slid along with its legs swinging. Its feet skated, every animal walked
the same way, and nothing could ride it, lead it or be yoked to it without being placed by eye.

Now an animal is handled the way the people are (task T13):

1. **The hoof prints are laid first.** The planner decides where every foot lands for the whole journey. A planted
   foot stays exactly on its print. The body is then carried over the feet.
2. **Each kind of animal has its own real rhythm.** Which foot lands when, how long it stays down, how many feet are on
   the ground. A walk is four beats, hind foot first, then the fore foot on the SAME side. A trot is diagonal pairs.
   A camel moves both legs of one side together and never trots.
3. **The animal carries anchor points** that move with its body: seat, halter, bit, neck (for a yoke), girth, pack,
   tail root. Riders, ropes and yokes are attached to those points, so they stay on when the animal moves.
4. **Birds, fish and snakes** have their own maths, because none of them walks on four legs.

---

## 2. Four-legged animals

### The eight animals (`QUADS` in `Quad.ts`)

| Name | What it is | Height at the shoulder | Gaits |
|---|---|---|---|
| `donkey` | Levantine donkey | 1.05 m | walk, trot |
| `horse` | small Roman horse | 1.40 m | walk, trot, canter, gallop |
| `ox` | small short-horned ox | 1.15 m | walk |
| `sheep` | Awassi fat-tailed ewe | 0.70 m | walk, trot |
| `goat` | black Syrian goat | 0.72 m | walk, trot |
| `camel` | dromedary (one hump) | 1.85 m | walk, pace (never trot) |
| `lion` | Asiatic lion | 1.10 m | walk, trot, gallop |
| `dog` | Canaan-type dog | 0.55 m | walk, trot, gallop |

Other sizes: `sized(QUADS.donkey, 0.9)`. A young one: `young(QUADS.sheep, 0.6)` (shorter body, longer legs for its
size, bigger head).

### A journey

```tsx
import {QUADS, planQuad, quadAt} from '../engine/animals/Quad';
import {QuadAnimal} from '../engine/animals/QuadRig';
import {idleAt} from '../engine/animals/AnimalLife';

const route = planQuad({spec: QUADS.donkey, t0: 1, x0: 200, legs: [{to: 900}, {to: 500, pause: 2}]});
const f = quadAt(route, t);                       // t in seconds
<QuadAnimal frame={f} view={{x: 0, groundY: 1500, k: 0.6, yaw: 25}} t={t} seed={3}
  life={f.moving ? undefined : idleAt(QUADS.donkey, t, {seed: 3, rest: true})} tack={{halter: true, cloth: true}} />
```

- `legs`: where to go, in rig units along the ground (400 units = 1 m). Each leg may give `gait`, `speed`, `pause`.
  With no gait given, `pickGait` chooses one from the speed (small animals jog to keep up with a man).
- `view.k` is the size on screen (pixels per rig unit); use the SAME `k` as the people in the shot, so sizes are true.
- `view.yaw` turns the animal toward the camera (0 = side view, about 20-40 looks natural). Past about 55 it is not
  drawn well (see limits).
- The animal starts with a hind foot, takes a short first stride, and stops with its feet gathered under it.

### Standing life (`AnimalLife.ts`)

`idleAt(spec, t, {seed, graze, cud, rest, bray, mood})` gives the small habits: ears that turn one at a time, a tail
that swishes, a slow blink, the head going down to graze and coming up to look, chewing the cud (ox about 65 chews a
minute, sheep about 100, goat 79, camel 68), a rested hind leg (horse, donkey), a donkey's bray. A grazing muzzle really
reaches the ground for every animal (`grazeNeck`; checked).

### With people (`AnimalLife.ts`, `AnimalTack.tsx`)

| Job | Use | Notes |
|---|---|---|
| A person LEADS an animal | `leadQuad(personRoute, spec, {gap})` then `ropePath(hand, halter, length)` | The animal's route is planned from the person's own route (task T13 `planRoute`). It starts and stops a moment after the person. The rope keeps a sag. |
| A rider | `<QuadRider at={f} t view look seed holy />` | Hips follow the seat anchor; the upper body is 3 frames late and moves less. Use a long-robed rider (see limits). |
| Two oxen under a yoke | `yokePair({spec: QUADS.ox, x0, legs})` gives `near` and `far`; draw `<OxYoke part="back">`, the far ox, the near ox, then `<OxYoke part="front">` | The two are out of step with each other, never twins. The beam lies on the NECKS. |
| A string of animals | `leadQuad(..., {mirror: i % 2 === 1, gap: ...})` | `mirror` starts the next animal on the other hind foot so the string is not a row of copies. |
| A flock | several `leadQuad` routes behind the shepherd, different gaps and seeds | The shepherd walks IN FRONT. The dog is at the rear or the edge. A goat often leads the sheep. |
| A camel kneels or rises | `camelCouch(t, {t0, dir: 'down' | 'up'})` gives `fold` (for `life.fold`) and `riderLean` | Down: front knees, then hind legs, then it settles. Up: onto the front knees, a pause, the hind legs straighten (the rider leans BACK), then the front legs. About 4 s each way. |

---

## 3. Birds (`Creatures.ts`, `CreatureArt.tsx`)

Six birds in `BIRDS`: `dove` (wild blue-grey rock dove, two black wing bars), `whiteDove`, `turtleDove`, `raven`,
`eagle` (golden eagle), `griffon` (griffon vulture, the "eagle" of many Bible verses).

| Motion | Call | What it does |
|---|---|---|
| Sitting | `perchAt(spec, t, {at, facing, seed})` | The head looks about in quick steps and holds. Never a slow sweep. |
| Perch to perch | `birdHop(spec, t, {t0, from, to})` | Crouch, jump, climb with fast beats, level, glide with wings in a V, brake with the tail spread and legs out, touch, fold. `hopTimes` gives the length. |
| Across the sky | `birdCross(spec, t, {t0, from, to, speed})` | A raven's slow rowing beats; a big bird beats a few times and glides. |
| Walking | `birdWalk(spec, t, {t0, x0, x1, y, peck})` | Doves WALK; they never hop. The feet are planted in turn and the head holds still in the world, then shoots forward, once a step. |
| Soaring | `soarAt(spec, t, {centre, radius, period})` drawn with `<BirdSoarArt>` | Wings held still, tip feathers spread like fingers, one slow circle in about 20 s. |

Draw with `<BirdArt spec pose k shadowY />`. `pose.x, pose.y` is where the FEET are.

Rules that matter:

- **A white dove is only for the Holy Spirit** (and Noah's dove if the owner wants it white). A wild flock is blue-grey.
- **A real dove beats its wings about 8 times a second. That cannot be shown at 30 frames a second**, it would flicker.
  The engine caps every wing at 7.5 beats a second (`safeWingHz`). Small fast birds are best shown gliding or landing.
- **Big birds barely flap.** An eagle or vulture overhead circles on still wings.

---

## 4. Fish

Three fish of the Sea of Galilee in `FISH`: `tilapia` (deep body, about 25 cm, the "St Peter's fish"), `bleak` (the
small silver "Kinneret sardine", 14 cm), `barbel` (long, with whiskers, 65 cm).

| Use | Call |
|---|---|
| One fish | `<FishArt spec t x y k heading view="side" | "top" speedBL />` |
| A school from above | `schoolAt(t, {n, L, centre, heading})` drawn with `<SchoolArt>` |
| The catch on the boat floor | `heapAt(t, {n, width})` drawn with `<HeapArt>` |

- The swimming wave grows toward the tail; the head hardly moves. The tail beats faster the faster the fish swims
  (`tailHz`).
- A tilapia mostly HOVERS, fanning its side fins. A bleak never stops.
- A school turns as a wave: the fish at the front turn first.
- Landed fish lie on their sides. Only about one in four flaps at any moment, in short bursts, and they tire.
  They are never shown cut or bleeding.
- Seen from the SIDE a swimming fish shows almost no wave (the wave is toward and away from us). Use the view from
  above for a school beside a boat.

---

## 5. Snakes

Two snakes in `SNAKES`: `palestineViper` (stout, wide head, zig-zag, about 80 cm; the snake of Acts 28 in most
pictures) and `hornedViper` (sand-coloured, a horn over each eye, 45 cm; the desert).

| Motion | Call | What it does |
|---|---|---|
| The S-crawl | `planCrawl(spec, {t0, from, heading, dist})` then `crawlAt(plan, t)` | The head lays a wavy path; every part of the body follows that same path. Nothing slides sideways (checked). |
| Sidewinding | `sidewindAt(spec, t, {t0, from, heading, speed})` | The body touches the sand in a few stretches that hold still while the rest is lifted and thrown forward. It leaves separate slanted tracks. |
| Threat posture | `threatAt(spec, t, {at, aim, raise})` | Coiled as an anchor, the front lifted in an S, the head level, a slow sway, tongue flicks. |

Draw with `<SnakeArt spec f x y k />`.

**A strike is never animated.** It takes about a twentieth of a second, which is one or two frames, so it cannot be
shown well; and a snake striking a person is not shown on this channel. For Acts 28:3 show the viper already hanging
from Paul's hand, and him shaking it off into the fire.

---

## 6. Period rules for anything on or near an animal

From research section 7. These are easy to get wrong.

| Never | Draw instead |
|---|---|
| Stirrups | Legs hanging loose; a cloth or a horned saddle |
| Nailed horseshoes | Bare hooves |
| A padded horse collar, or shafts either side of one horse | A yoke and a pole |
| A leather saddle on a donkey | A folded cloth or cloaks (Matthew 21:7), one belly strap |
| A yoke on the ox's back or chest | A beam across both NECKS, in front of the shoulders, a cord under each neck |
| A shepherd driving the flock from behind | The shepherd in front, the flock following; the dog guards |
| A two-humped camel | One hump |
| A camel rider on a tall frame saddle in Genesis | A cushion BEHIND the hump (`seat="seatBack"`); the frame saddle on top is fair for the first century |
| Tall heavy horses | Small ones: the shoulder reaches a soldier's collarbone |
| White farm sheep with thin tails | Fat-tailed Awassi sheep, black goats |

The donkey's rider sits BACK, over the loins, not in the middle of the back. The engine's seat anchor is set there.

---

## 7. Checks

| Check | Run | What it measures |
|---|---|---|
| Engine self-test | `npx tsx tools/qa_animals.ts` | 482 checks, no rendering. For every animal and gait: the order the feet land, how long each stays down, how many are on the ground, planted hooves hold (under half a unit), joints bend the right way, no bone stretches, no foot jumps; grazing reaches the ground; a led animal arrives with its person; yoked oxen stay level and out of step; the camel's kneel and rise in the right order; wing beats showable; a dove's planted foot holds and its head holds still; fish wave grows to the tail; a snake's body stays on its head's path; a sidewinder's contact holds still; the threat posture never darts. |
| By eye | `AnimalWalkTest` with props `{animal, gait, yaw, slow}` | The animal walks on a ruler of ground with a chart of which feet are down. Slow it with `slow: 0.25`. |
| On a draft | `python tools/qa_motion.py clip.mp4` | One-frame jumps in the finished picture. All eight sheet pages: none. |

The research's first guesses for four gaits did not survive measurement and were corrected in `Quad.ts`: the horse's
gallop (footfall times and time in the air, so that it has ONE moment with all feet off the ground, not two), the
goat's walking stride, the camel's pace, and the lion's gallop.

---

## 8. Old code this replaces for NEW scenes (old code is not changed)

- `Equine` in `src/sack/SackSets.tsx`, the donkey in `src/engine/motion/Transitions.tsx` (`DonkeyRide`), the animals in
  finished videos: left exactly as they are. New scenes use `QuadAnimal`.
- `quadrupedGait` in `PhysicsEngine.ts` still works. It gives leg swing without planted feet, so feet skate. Use it
  only for far-off background animals.
- The dove in the Trinity video and `PIGEON` in `AnimalSecondary.ts` stay. New doves use `BirdArt`.

---

## 9. Limits, honestly

1. **Turned views stop at about 55 degrees.** There is no front view, back view or view from above of a four-legged
   animal. An animal walking straight toward the camera cannot be drawn yet.
2. **Riders are simple.** The rider is the seated figure with one robed leg and a loose foot drawn down the animal's
   near side. It reads in a wide or medium shot; do not hold a close shot on the lap. It needs a long robe (a short
   tunic is not drawn). Riders do not hold reins yet; the hands rest.
3. **Tack is simple.** A halter, a riding cloth and the ox yoke are drawn. A bridle with reins, pack loads, the Roman
   horned saddle, the camel's frame saddle and chariot harness are named in the code but not drawn yet.
4. **No ploughman.** The oxen pull a plough but the man holding it is not posed (task T15's touch system can do it).
5. **The gallop is for wide shots.** At the gathered moment the legs cross under the belly and the belly line gets
   bumpy. It reads at speed; do not hold a close shot on it.
6. **No lying down for most animals.** Only the camel folds its legs. A sheep or an ox lying in a field is not built.
7. **Animals do not turn round on the spot** with planned steps; a route that reverses flips the animal during a pause.
8. **Birds are side view only** (plus the soaring view from below). No bird flying toward the camera. Wings are flat
   shapes; a close-up of a landing dove will look simple.
9. **Fish from the side barely show the swimming wave**, by design (section 4).
10. **Snakes are seen from one fixed height** (a ground view tipped about 25 degrees). A snake climbing a branch or a
    hand is not built.
11. **Sounds are not part of this.** Hooves, brays, wing claps and bleats come from the sound library (the sound tasks, later).
12. **The sheets are plain test pages**, not finished art. Colours and line weights match the rig, but no animal has
    been lit into a scene yet.
