# 22b — Living world, round two: crowds that are people (BUILD GUIDE)

Ultra Upgrade task T22, 2026-12-20. Christian channel. Everything here is OPT-IN: a video that does not call it is unchanged.

## 1. In plain words

Until now a background "crowd" was a few figures placed by hand, in 2D only. In a 3D set there was nothing at all, and
when there were several people they tended to stand in a row, share a walk, or stare at the camera.

Now you describe the FLOOR of a place once (where people can walk, where they can stand, where the story's own person
stands), and the crowd planner fills it:

- it asks the existing density planner how many people this place, hour, mood and shot size should have (it can say
  QUIET, and then nothing is added);
- it casts every person from the cast pack (age, sex, class, dress, a face nobody else has);
- it gives every person their own business: selling, buying, talking in a small group, waiting, praying, working
  (mending a net, sweeping, guarding a gate), or walking somewhere with a real planned walk, alone or with a companion,
  some carrying something;
- it adds small stories: a boat crossing the lake, a child running after a goat that always gets away, a woman drawing
  water at a well, a man leading a lamb, doves walking and pecking;
- it keeps everybody out of the main person's space, never in front of them, never behind their head;
- it draws near people with the full rig and far people as simple figures, and fades far people into the air.

## 2. How to use it

```tsx
import {planCrowd, checkCrowd, describeCrowd} from 'src/engine/world/Crowd';
import {crowdChars3} from 'src/engine/world/Crowd3D';
import {MARKET_CAM, MARKET_FLOOR, MARKET_STORIES} from 'src/engine/world/CrowdFloors';

// once, outside the component (the plan is pure: the same spec and seed always give the same crowd)
const plan = planCrowd({place: 'market', hour: 'morning', shot: 'WS', purpose: 'dialogue',
  floor: MARKET_FLOOR, cam: MARKET_CAM, stories: MARKET_STORIES, seed: 7, dur: 10});
console.log(describeCrowd(plan).join('\n'));      // who is there and what each one does
console.log(checkCrowd(plan).issues);              // must have no FAIL

// in the shot: the crowd is just more characters on the 3D floor
<HeroSetShot def={heroSet('cityStreet')} angle="up" hour="noon" t={t} camera={MARKET_CAM}
  characters={[heroChar, ...crowdChars3(plan, t, MARKET_CAM, {hazeColor: '#E4D6B8'})]} />
```

Three floors are ready to copy (`src/engine/world/CrowdFloors.ts`): the stepped street as a market, the Galilee shore
with its pier, and the outer court of the Temple at the barrier. QA composition: `CrowdTest` (pages 0 market, 1 shore,
2 Temple court, 3 QUIET; props `crowd: false` = the same shot empty, `debug: true` = lanes and spots drawn on top).

### Describing a floor (`CrowdFloor`)

| Field | What it is |
|---|---|
| `y(x, z)` | the height of the ground at a point (steps, a pier, a slope) |
| `keep` | `{at, r}`: where the story's own people stand. The FIRST one is the main person. Nobody else comes inside. |
| `lanes` | ways people walk: `{id, a, b, via?, width, weight?}`. `turnAtB`: the far end is in the picture, so the walker stops there, waits a few seconds, turns and comes back. `stay`: both ends are in the picture (one trip there and back). Without either, the walker comes in at one end and leaves at the other, so BOTH ends must be out of the picture. |
| `spots` | hand-placed standing places: `talk` (a group of 2-3), `trade` (a seller behind `goods`, buyers in front), `wait`, `pray` (give `face`), `work` (`mendNet`, `sweep`, `guard`, `sort`) |
| `areas` | `{id, poly}`: open ground where the planner may find its own standing places for talkers and waiters |
| `props` | things from the prop kit that lie on the floor: `{id, at}` |

### The small stories (`StorySpec`)

`boatCrossing {from, to, speed?}` · `childChasesGoat {path}` · `drawsWater {at, side?}` · `ledAnimal {animal, from, to}`
· `doves {at, n?, spread?}`. A story counts against the motion budget like a person does.

### Laying a floor out from the PICTURE

Do not guess metres. `crowdUnproject(cam, pictureX, pictureY, floor.y)` gives the floor point under a picture point, and
`crowdProject(cam, [x, y, z])` gives the picture point and the size (`ppm`, pixels per metre) of a floor point. Render
`CrowdTest` with `debug: true` (and `grid: true`) to see lanes, spots and keep zones on the picture.

## 3. What the planner guarantees (and the self-test measures)

`npx tsx tools/qa_crowd.ts` (466 checks over three places and six seeds; `--say` prints each crowd):

1. Never more people than the density planner asked for, and never more things moving at once than its budget.
2. QUIET is honoured: a man alone at prayer before sunrise gets nobody and no stories.
3. Nobody inside the main person's space, in front of them, or behind their head.
4. Nobody faces the lens: everyone looks at who they talk to, at their work, at the goods, or along their way.
5. No piles: two standing groups may not overlap in the picture (the tall narrow frame stacks people at different depths
   into one column of heads, so the planner works in picture boxes, not only in metres).
6. No rows: standing places are not on one line at even gaps.
7. No look-alikes: the cast pack's distance between any two people stays above its limit.
8. Nobody in step: no two walkers put the same foot down together; walking companions share a speed, not a rhythm.
9. Nobody walks through anybody: start times are shifted until every pair stays more than 0.55 m apart.
10. A walker is never drawn bigger than the main person (no leaving past the camera).
11. A standing person is never cut by the side of the frame.
12. A child walks with an adult; a priest, Levite, Pharisee or scribe walks alone or with men of his own kind.
13. In a talking group one person speaks at a time, with pauses; listeners look at the speaker.
14. Every stall has one seller behind the goods and buyers in front of them.
15. The goat is always ahead of the child and is never caught; the led animal stays 0.6-2.6 m behind its man; the boat
    never moves backwards; doves stay near their place and out from under the main person's feet.
16. The same spec and seed give the same crowd; different seeds give different crowds.
17. A standing body keeps its facing for the whole shot (it never flips between front and back view), and a head takes
    half a second to turn to a new look (never one frame).
18. A walker, and a companion walking beside him, stay a body's width (0.7 m or more) from everybody who stands.

## 4. Rules learned while building (follow them in new floors)

1. **Film a crowd from above eye level.** A camera at 1.5 m squeezes the whole floor into a thin band and every head is
   on one line. The three test cameras are 2.5 to 5.6 m up (a first-floor window, a roof, a step).
2. **Lay the floor out from the picture**, not from a map. What matters is where a place lands on the screen.
3. **Lanes end out of sight or turn back.** A walker who leaves past the camera grows bigger than the main person.
4. **Keep 2D people clear of nearer 3D things.** People are always drawn over the set, so a post, a net rack or a well
   kerb between them and the camera does not hide them. Stand people beside such things, or draw the near part again in
   front (the well's front kerb is drawn again).
5. **A carried thing must not cover a face.** A sack on the shoulder did: seen from the front it is now hugged at the
   belly, seen from behind it rides on the back.
6. **People who work on the ground sit down.** Net menders stood with hands at the chest and looked like men waiting;
   they now sit on low seats by the net heap (see limit 6: they do not work the net yet).
7. **A story must be where it can be seen.** A lamb led behind the main person's head is invisible; its way now ends in
   clear floor, and it enters early enough to be in view for most of the shot.
8. **An animal's way goes ACROSS the picture.** The animal rig has no front or back view, so a story whose way runs
   toward or away from the camera is left out, with a note.
9. **A child's run is a run.** The first chase used a jog with a short step: 0.65 m/s, slower than the goat's walk. It
   now uses the run with a long step (about 1.7 m/s) and the goat darts away just before the child arrives.
10. **Use a place once.** A talking group and a waiting person were given the same self-found place.
11. **Check the whole shot, not one frame.** A still at 3 s looked fine while two people crossed through each other at
    7 s; the self-test walks every frame.
12. **A body keeps its facing; only the head looks round.** A buyer whose look went from the seller to the goods flipped
    from front view to back view in one frame, five times in ten seconds. The motion check found it; the planner now
    fixes each standing body toward its business and eases the head.
13. **Walkers pass a body's width from standing people.** Two flat figures that overlap in the picture swap which one is
    in front in a single frame as one passes the other. Talking groups now stand clear of the lanes, and a lane line
    that would brush somebody is not used.

## 5. Measured results

- Planner self-test: 466 checks, 0 failed, 0 warnings.
- Market (busy, mid-morning): 19 of 22 planned people; 10 mid, 9 far; 6 walkers; 3 stalls; at most 10 things moving.
  One stall is left empty on purpose (its people would stack behind others in the picture).
- Shore (medium, late afternoon): 7 of 7 people; two menders, a talking pair at the waterline, walkers on the pier, a
  boat crossing.
- Temple court (busy, afternoon): 14 of 15 people; a Levite at the gate, two men praying at the barrier, a talking
  group, walkers (a priest with a scribe, a Pharisee alone, women with baskets), a man leading a lamb, doves.
- Moving clips of the three places (10 s each) checked with the motion check; see PROGRESS.md for the numbers.

## 6. Honest limits

1. **One fixed camera per plan.** The plan is made for one camera. A camera that moves a little is fine; a cut to another
   angle needs its own check (`checkCrowd` with that camera), because "no piles" and "not behind the head" are picture
   facts.
2. **Front and back views only.** People walk toward or away from the camera, or across it with the front or back view
   and a turned head. True side and three-quarter bodies wait for the owner's yes on turned views (T05).
3. **Far people are simple figures** (below about 84 px tall). They walk and carry, but have no faces or hands.
4. **Light.** Crowd people are muted and faded with distance, but they do not yet read the shot's light plan (T21).
   Wrap them with `<Lit>` by hand if the shot uses one.
5. **Work is thin.** Mending, sweeping, guarding and sorting are loops; there is no hammering, kneading, weighing or
   paying with coins yet. Trade is talk across the goods.
6. **Seated workers only sit.** The seated pose is a three-quarter view with the hands on the knees; two menders sit
   side by side with the net heap between them and do not pull twine. A real mending action is not built.
7. **Animals only cross the picture** (no front view), and the small stories are five. More (a cart, a litter, a
   funeral, soldiers on the march) are not built.
8. **No 2D adapter.** The task asked for 3D sets as well as 2D. The 2D side keeps the existing `castExtras` /
   `BackgroundLife` pieces; the new planner draws only onto a 3D floor.
9. **No sound.** The crowd makes no noise by itself; give the shot a crowd bed with the sound planner.
10. **Density depends on the floor.** If a floor has few lanes and spots, fewer people than planned get a place, and the
    plan says so in `plan.notes`. It never squeezes people in.
11. **Cost.** Twenty full figures and a 3D set render at about 2 to 3 frames a second on this PC, and four render
    threads ran out of memory once (use `--concurrency=2`).
12. **A turn-back is a flip.** A walker who stops and turns back (`turnAtB`) changes from front view to back view in one
    frame during the turn on the spot. It is small and far in the three test shots; keep turn-back ends far away.
13. **The motion check's all-stop reading.** In the wide Temple court the movers are small, so `qa_motion.py` can report
    a moment where nothing moves although walkers and doves do. Read the numbers in PROGRESS.md.

## 7. Files

- `src/engine/world/Crowd.ts` — the planner (pure maths, no drawing): `planCrowd`, `crowdAt`, `checkCrowd`,
  `describeCrowd`, `crowdProject`, `crowdUnproject`, `walkSteps`, `inStepPairs`.
- `src/engine/world/Crowd3D.tsx` — the drawing: `crowdChars3`, `CrowdDebug`.
- `src/engine/world/CrowdFloors.ts` — three ready floors, cameras and stories.
- `src/engine/world/CrowdTest.tsx` — the QA composition `CrowdTest`.
- `tools/qa_crowd.ts` — the self-test.
