# 03 — Walking, running, jumping, sitting, kneeling, picking up, falling, getting up

All at 30 fps. REPLACED 2026-12-24 (see the last section of this file, "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)": a walk of more than two steps is planned with `planRoute`): Use `walkCycle` / `plantedStride` / `walkTravel` (src/engine/PhysicsEngine.ts) for Christian-channel walks;
the Stickman biomechanical locomotion module for Stickman. Ground speed must match the foot (no moonwalking): the planted
foot's world position stays fixed while the body travels over it.

---

## Part A — The walk
REPLACED 2026-12-24 (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"): **Key poses per step (one step = 15–16 f at a normal 1.4 m/s; a stride = two steps):**
1. **Contact** (f 0): front heel touches, leg straight-ish, back toes still on the ground, legs at their widest. Arms at
   their widest swing (opposite arm forward). Body at medium height.
2. **Down / recoil** (f 3–4): the front foot goes flat, the knee bends to absorb weight — the LOWEST point of the hips.
   The back foot's heel lifts. Arms continue a little (drag).
3. **Passing** (f 7–8): the weight-bearing leg straight under the body, the free leg swings past with the knee bent and
   the foot lifted 5–10 cm (toes pointing down a bit). Arms pass the hips.
4. **Up / high point** (f 10–12): the standing leg pushes on the ball of the foot, heel up — the HIGHEST point of the hips.
   The free leg reaches forward.
5. Next contact (f 15–16) on the other foot.

**Body parts in a walk:**
- **Hips** bob up and down TWICE per stride (5–8 % of leg length, ≈ 4–5 cm for an adult), tilt down on the side of the
  swinging leg (4–6°), and rotate forward with the swinging leg (5–8°). Move sideways over the standing foot (2–4 cm).
- **Shoulders** counter-rotate against the hips (opposition) and tilt opposite to the hips.
- REPLACED 2026-12-24 (owner 2026-12-18, Goliath v2: about 25° of arm swing in all, fed by `personWalk(rigGait())`, src/engine/motion/Gait.ts): **Arms** swing opposite to the legs, 20–30° forward / 10–15° back; forearm lags 2–3 f; elbows slightly bent.
- **Head** bobs less than the hips, stays level, lags 1–2 f behind the hips' bob.
- **Feet** roll heel → flat → ball → toes; toes bend at push-off; the feet land almost on one line (not two wide tracks).
- **Lean** slightly forward in proportion to speed (2–5° normal walk).
- **Cloth and hair** bounce twice per stride, lagging 2–4 f.

**Walk variations:**
| Walk | Step | Character |
|---|---|---|
| REPLACED 2026-12-24 (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"): Normal | 15–16 f | as above |
| Brisk / purposeful | 12–13 f | longer stride, more arm swing, forward lean 5–8° |
| REPLACED 2026-12-24 (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; keep the rhythm, SHORTEN the step): Slow / tired / old | 20–28 f | short steps, feet barely lift (shuffle), head down, knees bent, maybe a staff (3-point gait: staff then weak leg then strong leg) |
| Sad | 18–24 f | slumped, arms barely swing, head down, feet drag |
| Happy / bouncy | 12–14 f | bigger up-and-down, up on the toes, arms swing high |
| Proud / swagger | 16–18 f | chest out, shoulders rotate a lot, slow wide arm swing |
| Sneak / tiptoe | 20–30 f | crouched, on the toes or heel-to-toe very slowly, arms up for balance, head forward, long hold at each contact; big careful steps or tiny ones; the body's weight shifts fully before each step |
| Carrying weight | file 04 | shorter, slower, wider stance, counter-lean |
| Injured / limp | uneven | short fast step on the hurt leg (less weight time), longer on the good leg, the head bobs DOWN when the good foot lands |
| On slopes | — | uphill: lean forward, shorter steps, knees high, on the toes; downhill: lean back, knees bent, small braking steps |
| Stairs up | 18–24 f per step | the whole foot (or ball) on the step, lean forward, push with the front leg, hand on the rail |
| Stairs down | 15–20 f per step | lead with the toes, the standing knee bends to lower the body, look down at the steps |

**Turning while walking:** the head and eyes turn first, the next step lands rotated (the foot points into the turn),
the body follows; sharp turns pivot on the ball of the foot.
**Starting:** lean forward → the first step is shorter → full stride by step 3.
**Stopping:** a braking step with the foot planted ahead, the body rocks forward then back, the other foot comes beside it,
cloth and hair swing forward and settle (6–12 f).

## Part B — Running
- A run has a **flight phase** (both feet off the ground) — a walk never does.
- Key poses (one step 7–8 f at a jog/run): **contact** (foot lands UNDER the hips, slightly ahead, on the mid/forefoot) →
  **down** (lowest, knee bent, absorbs) → **push-off** (back leg fully extended, ankle pushes) → **flight** (both feet off,
  the body highest; the swinging leg's knee drives forward and up, the heel kicks up toward the buttock).
- Lean forward 5–15° (more while accelerating, `leanDeg(accel/g)`), from the ankles, not bent at the waist.
- Arms bent ~90° at the elbow, swing forward-and-back (not across the body), hands loose fists, reaching chin height
  forward and hip back. Opposition is stronger than in a walk.
- Head steady, eyes forward; the body bobs vertically 5–10 cm.
- Speeds: jog 2.5–3.5 m/s (9–10 f per step), run 4–6 m/s (7–8 f), sprint 7–10 m/s (5–6 f, knees very high, big lean).
- **Starting a run:** a dip and a strong lean, the first steps short and fast with a big forward lean, straightening up
  over 4–6 steps. **Stopping:** 2–4 braking steps with the body leaning BACK, the feet landing ahead of the hips, arms
  forward for balance; dust kicks up (`KickUp`).
- Cloth trails horizontally behind; hair streams back.

## Part C — Jumping and landing
1. **Anticipation:** crouch (knees bend 60–90°, hips back, arms swing BACK and down) 6–10 f.
2. **Launch:** arms swing forward and up, legs extend explosively, the ankles push, toes last to leave 3–4 f.
3. **Airborne:** the body follows a parabola (gravity!) — height h needs time 2√(2h/g): a 30 cm jump ≈ 15 f in the air,
   60 cm ≈ 21 f. The body tucks a little at the top (knees up), then reaches the legs down before landing. Hang time is
   real; don't float.
4. **Landing:** toes then heels touch, knees bend deeply to absorb (6–10 f), the hips drop below standing height,
   arms swing forward for balance, the head and cloth continue down 2–3 f after the body, then a recovery rise. A hard
   landing adds a hand touching the ground and a camera shake for heavy bodies (`impactShake` 3–6 px, 5 f).
- Long jump: a forward lean, the arms reach forward, landing with the feet ahead and falling forward.

## Part D — Sitting down and standing up
REPLACED 2026-12-24 for the WHOLE action (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; measured: sitting down takes 2 to 2.8 s, lying to standing 4.2 s for a young adult; kneel and floor times by age are in src/engine/motion/Transitions.tsx): **Sit down (30–40 f):** look back at the seat (or feel it with the back of the legs) → feet placed close to the seat →
the body leans forward from the hips (the head goes forward over the knees to keep the COM over the feet) → hips go back
and down, knees bend → hands may touch the thighs or the armrests → contact (hips land, 1–2 f settle, the body and cloth
compress) → the back straightens and leans back into the chair. Old/tired: hands on the armrests take the weight, a
final "drop" of the last 5 cm.
REPLACED 2026-12-24 for the WHOLE action (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; measured: sitting down takes 2 to 2.8 s, lying to standing 4.2 s for a young adult; kneel and floor times by age are in src/engine/motion/Transitions.tsx): **Stand up (30–45 f):** feet pulled back under the knees → lean the chest forward until the nose is over the toes
(this is ESSENTIAL: nobody stands straight up from a chair without leaning forward) → push (hands on thighs/armrests if
tired) → hips lift → the body straightens, the head rises last → a small settle and a weight shift.
**Sitting idle:** weight on the sitting bones, the back slumps a bit over time, legs crossed/uncrossed every 20–60 s,
hands rest on the thighs, table or armrests; feet on the floor (they don't dangle unless the seat is high or the
person is a child).
**Sitting on the ground:** cross-legged, kneeling back on the heels, side-sitting with the legs folded to one side;
getting down goes through a kneel or a hand on the ground.

## Part E — Kneeling, crouching, lying down
- **Kneel down (25–40 f):** one foot steps forward, the body lowers (the back knee bends) with the back straight, the back
  knee touches the ground softly (no thud unless in anguish), then the other knee joins (double kneel). The hands may touch
  the front knee or the ground for support. **Kneeling posture:** knees under the hips, shins on the ground, the toes
  either tucked or flat, the bottom above the heels (upright kneel) or resting on the heels (sitting kneel).
- **Getting up from a kneel:** one foot forward (lunge), hand on that knee, push up, the head rises last.
- **Crouch/squat:** heels down (or up on the balls for a quick crouch), knees over the toes, hips back, back straight or
  rounded forward, arms forward for balance or resting on the knees.
- **Lying down:** sit → lean back on one elbow → lower the back → the head last. Lying still: the body sinks into soft
  surfaces, the arms and legs fall to the sides with gravity, hair spreads, breathing visible in the belly.
- REPLACED 2026-12-24 for the WHOLE action (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; measured: sitting down takes 2 to 2.8 s, lying to standing 4.2 s for a young adult; kneel and floor times by age are in src/engine/motion/Transitions.tsx): **Getting up from lying (45–90 f):** roll to the side → push up on the arm → sit → hands and knees or a kneel → stand.
  Fast (startled) version 20–30 f, but still through those stages.

## Part F — Bending to pick something up (detail in file 04)
- **Light object:** bend at the hips with slightly bent knees (a "hinge"), one hand reaches down, the other hand may rest
  on the knee or swing back for balance, one leg can lift behind as a counterweight (golfer's pick-up).
- **Heavy object:** squat (knees bend, back straight, the object close between the feet), both hands, lift with the legs,
  the head and chest come up together.
- The eyes look at the object BEFORE and DURING the reach, and leave it only once it is held.

## Part G — Pushing, pulling, climbing
- **Push:** lean INTO the object 15–45° (more for heavy), arms extended or bent at the chest, back leg extended behind,
  front knee bent, feet dig in (a foot may slip). The object starts slowly (`heavyMove`: no bounce, slow start).
  The harder the push, the more lean and the lower the hips. If the object suddenly gives, the pusher stumbles forward.
- **Pull:** lean BACK away from the object, arms straight, hips low, feet ahead pressing, the grip tight; walking
  backward in small steps. If a rope snaps: fall backward.
- **Climb a ladder/wall:** three points of contact at all times; hand-hand-foot-foot rhythm, the body close to the wall,
  arms pull and legs push; knees go up high.
- **Climb over a wall/fence:** hands on top, a jump/pull, a knee or foot goes on top, the body rolls/swings over, the
  landing on the far side.
- **Opening a door:** reach to the handle (the eyes find it), turn the wrist, pull/push with the body leaning, the door
  swings on its hinges (an arc), the other hand may push; walk through as it opens.

## Part H — Falling
**Always:** gravity is constant. A body falling from standing (trip) hits the ground in ~0.5–0.7 s (15–20 f) because it
rotates around the feet. A free fall from h metres takes √(2h/9.8) s: 1 m = 14 f, 2 m = 19 f, 3 m = 23 f, 5 m = 30 f.
Things never drift down slowly (except feathers, leaves, paper, cloth).

| Fall | What happens |
|---|---|
| **Trip forward** | the foot catches (stops), the upper body keeps moving forward, the arms fly forward to catch, 1–2 stumbling steps try to get the feet under the COM; if that fails: hands hit first, elbows bend, then knees, then the chest; the head is held up; a slide on smooth ground |
| **Slip backward** (ice, banana) | the feet shoot forward (the slipping foot fast!), the body goes horizontal in the air for 2–4 f, arms flail up and back, the bottom lands first, then the back, the head whips back last (cartoon/Stickman can exaggerate the airtime) |
| **Faint / collapse** | the knees buckle first, the body folds down roughly straight (not stiff like a plank), the hips go back, the body tips to the side or back, the head falls last and limply; arms don't break the fall; the eyes roll up/close before |
| **Knocked out, falls forward** (Goliath, 1 Sam 17:49 "fell on his face") | (CORRECTED 2026-12-18 from knockout video research — Medical Research Archives 2023: muscle tone is lost "within tens of milliseconds" of the hit and the body sinks under gravity; NO stunned sway, no stagger) the head snaps back from the hit for 2–4 f → ALL tone goes at once: the knees fold in near free fall (hips drop ~1 m in ≈ 0.4 s) and he drops onto them (`pose="kneel"`) → the trunk tips forward FROM THE KNEES under gravity (`topple` in secondary/ImpactKit, no bracing) → the arms stay limp (they don't catch him) → the head lags and lands last → dust, a 3–6 px shake, a 2° settle, then stillness. Held things drop: a spear lands on one end and slaps flat; a helmet rolls with no bounce. Never a stiff plank rotating from the feet (Stickman comedy only). Christian channel: no wound; dust covers the face on the ground. Built: Goliath S13b |
| **Pushed/hit backward** | the impact point moves first (chest), the head and arms lag (whiplash), back-steps try to recover, then the bottom → back → head |
| **Fall from a height** | the body rotates slowly (keeps its spin from the moment it left), arms and legs flail or spread; landing: feet → knees bend → roll (a trained fall: feet, side of the calf, hip, back of the shoulder) |
| **Stiff plank fall** (comedy, Stickman only) | rotates around the feet as a rigid body: ~20–25 f for an adult (it speeds up as it goes), a bounce of the whole body on impact (restitution 0.1–0.2) |

**Impact:** the first contact point stops; everything else keeps going and piles on (the head, the arms, hair, cloth
follow 1–4 f later); a small bounce of soft parts (2–3 % squash on flesh), dust (`impactBurst`), a camera shake for
heavy falls. Then STILLNESS for 10–30 f (stunned) before any movement — never pop straight back up.

**Falling objects** use `fall` + `impactSquash` + `bounce` with `RESTITUTION` (stone/metal 0.2, wood/scroll 0.45, rubber
0.8). Long things (poles, swords) land on one end, then slap flat; round things roll and slow; paper and cloth glide and
rock side to side (falling-leaf motion) before settling.

## Part I — Getting up after a fall
stillness → a groan, the head lifts → hands under the shoulders → push up to the hands and knees (or sit up) → check the
hurt place (a hand to the head/elbow/knee) → one foot forward → push up on the knee → stand, maybe unsteady (a balance
correction step), brush off the dust (two quick sweeps of the hand on the clothes). Time: 45–90 f; faster if in danger.

## Part J — Being hit / bumped (never graphic)
- The hit point moves first and fastest; the body curls around it; the head whips the other way 2–3 f later.
- Recoil size scales with the hit: a bump = a step and a sway; a heavy blow = lifted off the feet only for huge forces.
- Bumping into a wall/door: the face/hands stop, the body compresses 2–3 f, a bounce back, the hand goes to the hurt spot.
- Christian channel: show the idea symbolically, no graphic violence (CLAUDE.md §11).

## REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)

**A walk toward the camera or away from it (2026-12-24): plant the feet in depth.** A planned walk used to plant its feet
only ACROSS the picture. In a walk at the lens the feet were drawn where the body is, so each "planted" foot rode along
with the body (the walk check: `CARRIED`), and the rule was to frame such a walk from the knees up. Now the scene tells
the planner where the route lies in the picture, and each foot is drawn on its own floor point:

    const at = lineAt(from, to);            // the route on the floor: rig units along it -> metres [x, y, z]
    const f = routeAt(route, t);
    {id, pos: at(f.x), render: () =>
      <LampRig {...locoRig(f, {place: routePlace3(cam, at)})} look={...} t={t} seed={n} pose="idle" autoPose={false} weight={false} />}

(`src/engine/motion/WalkPlace3.ts`. `cam` is the shot's own camera at THIS frame, so a camera that moves is fine. A shot
drawn in 2D: `placeLine2(a, b, len)` from two marks read off the picture, a = {x, y, scale} of the figure standing at the
route's start, b at its end.) Give `locoRig` nothing beside `place`: the figure's place and size come from it. Plan the
route as always, so styles, moods, loads, stops and `followRoute` all work; `back` on the rig for someone who walks away.
What changes in the picture: the foot nearer the camera is drawn lower and its bare leg longer, the farther one higher;
the hem of a long robe follows the nearer foot down, so no floor shows between hem and shoe; the hips' dip no longer moves
a planted bare foot (it used to ride the hips, about 10 units up and down); the leg, or under a long robe the shoe,
whose foot stands farther from the camera is drawn first, so where two legs cross the near one lies over the far foot;
the arms swing toward and away from the lens, which is a little up and down in the picture and never into the body; the
head turns by the walk's sideways share ON THE FLOOR, so a man who walks straight at the lens from one side of the
picture keeps his face to it.
Measured on the proof page (comp `DepthWalkTest`, 19 seconds: three men walk at a still camera, then two cross under a
camera that rises): planted feet slide 0.1 to 0.2 px a frame; the same walk on carried feet 5.1 px a frame.
Limits, so nobody expects more: the figure is still the front or the back drawing, so such a walk reads by its feet, its
growing size and the floor, not by a turning body; on a walk at an angle the bare legs open wide on one step and cross
on the next (the feet follow the way, the drawn hips face the camera); the two feet stand about 20 px apart, up and
down, at 8 m from a camera at eye height and 10 px at 12 m (true, but hard to see: bring the camera nearer or higher
when the walk matters); a figure drawn smaller than the standard (a child) is not proven yet.
On every draft with such a walk: probe every frame and run the walk check. It measures in depth since the same day.

**Several people carry ONE thing (a bier, a litter, a beam, a pole with a load; 2026-12-24).** The people side is
`carryParty({t0, x0, to, side, spots})` (src/engine/motion/CarryParty.ts): one planned walk for each carrier, all at the
same pace to the last digit, so the thing they share is never stretched. They keep one beat, each on the other foot from
his neighbour. The walk is `procession` under a shared load (on this figure 0.42 m a second, 78 steps a minute). Each
carrier is drawn with his feet planted in depth (the paragraph above). People who walk behind take
`followRoute(party.men[i].plan, {gap, lag, style})`: they keep the carriers' speed with their own step.
Six things the proof page taught, each seen in a picture before it was fixed:
- SIZE THE THING TO THIS FIGURE. The head is 0.7 m wide, wider than the shoulders. A bier of true width (0.55 m) with a
  body of real proportions was a toy stretcher between the heads. What is carried is sized to the drawn people: a wrapped
  body as long as a bearer is tall, with a head as big as theirs; a bed a head wide; the shoulders 2.7 m apart along it
  (`bierSpots(len, half)`).
- DRAW THE THING THROUGH THE DRAWN SHOULDERS (`shoulderAt`), never projected by itself. The figures are flat and face the
  camera while the party walks at an angle, so a pole projected truly lands 15 to 63 rig units beside the shoulder.
  `carried(feet)` takes the lean and the sideways sway out, so the shoulders stay on those points.
- THE CARRYING HAND COMES FROM THE HAND PLANNER, AND THE POLE IS IN IT. `poleGrip(side, direction, {build, ahead})` gives
  a shaft hold at the pole's own angle: spread `rigProps(grip.plan)` on the rig, and pass a short piece of the pole as
  `hold={{[side]: <piece angle={grip.angle} />}}`, so the fingers are drawn OVER the pole and the rig knows the hand is
  full. With a bare `grip` shape and no `hold` the first proof page broke two checks at once: the rig audit said
  EMPTY-GRIP on all four bearers and the acting check counted idle hands at 100 %. With the planner: no such row, 0 %.
  (`handOnPole` is the plain point on the pole, for a hand that only steadies it.)
- ALL ON THE LEADING SHOULDER, as the picture shows it (`leadSide`). On the shoulder toward the thing, a pole lay across
  a chest.
- THE ORDER OF DRAWING: the far pole, the FARTHEST carrier, the thing, the near pole, then the other carriers. So every
  pole passes behind a head and every hand is over its pole. All of it is one entry of `characters`; an entry that draws
  nothing (`render: () => null`) gives each carrier his floor shadow. Do not draw the far man's arm once more over the
  thing: on a wrapped body it read as an arm coming out of the wrapping. His carrying hand may be hidden by a tall load;
  that is the smaller fault.
- A HIGH CAMERA, AT ABOUT 45 DEGREES TO THE WAY. From 5 m up the load and the far man's head lay on top of each other,
  and the near man's head hid the rest. From 9 m up and 12 m back all four carriers and the load read. Straighter at the lens the back
  pair hides behind the front pair; more across the picture the party is too wide for the tall frame.
Measured on the proof page (comp `BierProcessionTest`, ten seconds: four bearers and a wrapped body on a bier walk out of
a gate, three mourners behind, the camera travelling with them): seven walkers, every planted foot 0.00 px a frame.
Limits: the bier on that page is a plain stand-in (a bier and a double pipe belong to the prop kit); the party walks one
straight way at one pace; on a walk at an angle the bare legs open wide on one step and cross on the next (the limit
of the paragraph above); nothing checks that the thing you draw clears the heads: look.

**A procession, a burial, mourners behind a bier (2026-12-24): `style: 'procession'`.** It is the plain gait of that name
(src/engine/motion/Gait.ts): upright, 84 steps a minute, the arms still. Measured on this figure, whose legs are about two
thirds of a real person's: a step every 21 frames, 0.37 m a step, 0.51 m a second, so three metres take about six seconds
(a calm walk: a step every 16 frames, 0.71 m a second). Why the arms are still: under about half a metre a second people stop
swinging the arms against the legs, and the chest no longer turns against the hips (a review of walking studies, J. Human
Kinetics 76, 2021; strong). So let the hands hang, or give them a mantle or a thing to hold; a slow walk with clear arm
swing is a strut. A bowed mourner walks `grief` or `sad` (head down) at the same speed in the same line (`followRoute`: each
starts on the other foot, a little later, so no two are in step). A bearer of a bier or a litter adds
`load: {kind: 'beam', mass: 0.3, side}`: 0.43 m a second, the carrying arm still, the body leaning under it (the walk check
prints one SLOW-MO note there, and it is right for a man under a load). Holy figures: `holy: true` on the leg as always.
DO NOT GO SLOWER. A mood `solemn` (66 steps a minute, 0.32 m a second) was built and taken out on the same day: once it was
seen, the walk check called every such walker SLOW-MO and GLIDE, and under a long robe he read as a figure sliding. Never
slow a walk down or speed it up to fit a line: change the distance, or cut into and out of the walk.
Proof page: comp `ProcessionWalkTest` (ten seconds: calm, procession, a funeral line of three, the side view).
Checks: `npx tsx tools/qa_locomotion.ts`; on the draft `npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json`.

**Who walks in it: mourners (2026-12-24).** `castPerson({era, role: 'mourner'})`, or `mourning(look)` on any look, a named
one too (src/characters/Casting.ts). What it puts on a person of Israel or Judea: the garment TORN down from the neckline, on
the wearer's left, down to the heart (keriah: Gen 37:34; 2 Sam 1:11; the later written rule, Babylonian Talmud, Moed Katan
22b: both a man and a woman tear, for a parent "until he reveals his heart"; strong for the act, likely for the manner in
the first century); a woman's tear shows her under-tunic, never skin (`under: true`; the same rule); bare feet (2 Sam 15:30;
Ezek 24:17); the mantle over the head on most; dust on the head on some (2 Sam 1:2; Job 2:12); no smile built into the
mouth. NEVER black (later and Western). The dress only says who these people are: the grief is ACTED (a face cue; the story
poses `beatBreast`, `tearGarment`). On a walk the hands act it too, and they come from the hand planner: a closed hand on
the breast, `oneHand('r', [40, -356], {kind: 'fist', palm: [90, -72]})` (beating the breast in grief: said outright in
Luke 23:48 and 18:13, Nahum 2:7, Isaiah 32:12; the Greek word for the mourning women of Luke 23:27 and 8:52 means the
same act; strong for the act); clasped hands at the chest, `claspedHands([0, -338], 'l')`
(our choice, no verse); one mourner in three with still hands, so the group is not a row of one gesture. A hand laid on
the head (2 Sam 13:19; Jer 2:37) is NOT drawn: this figure's arm does not reach the top of its own big head, and a
mourner's head is under the mantle. Mind the size of the shot: a chest gesture placed for a close shot (y -330) sits at
the BELT in a wide one, and the rig audit reads it as a hand on the hip; in a wide shot the breast is near y -356.
A long beard hides the tear, as it would in life, so such a man always has the dust.
The tear reads beside a short or medium beard from a medium shot inward: put such a man where the camera looks. The one who
does NOT mourn keeps a whole neckline and his sandals: that contrast is what the viewer reads. Not for a holy figure drawn
after an icon, and not for the dead. Proof page: comp `PeopleUpgradeSheet`, frame 800. Check: `npx tsx tools/qa_cast.ts`.

Measured on real people (sources in `docs/research/ULTRA_2026-12/13_LOCOMOTION_RESEARCH.md`):

| What | Number |
|---|---|
| Adult walk, slow / preferred / fast | 96 / 112 / 126 steps a minute = 19 / 16 / 14 frames a step at 30 fps; step 0.59 / 0.71 / 0.84 m |
| "24-frame walk cycle" (12 frames a step) | 150 steps a minute: a HURRIED walk. Calm scenes: 16 to 19 frames a step |
| Walk becomes a run | about 2.0 m/s |
| Old people | keep the rhythm (102 to 114 a minute), SHORTEN the step, feet stay down longer |
| A child of six | 145 steps a minute; about three steps to an adult's two at the same speed |
| Starting | the weight shifts onto the standing leg for 0.36 to 0.38 s before the first foot lifts |
| Turning round on the spot | three or four small steps, 1.7 to 3.1 s; the head leads the chest by about 20 degrees |
| Walking backward | 70 to 75 % of the forward speed, shorter steps, toes land first |
| Stairs | 0.57 m/s going up, 0.77 coming down; one tread per step |
| A load on the head | about 0.85 m/s, no lean, the head glides |
| Mood | speed changes first, then head and trunk, then arms. Sad: slow, head down, arms still, MORE side rock. Fear: quick short steps |
| Sit to stand / sitting down | 1.5 to 2 s young, 2.6 s old / 2 to 2.8 s |
| Lying to standing | child 2.1 to 2.4 s, young adult 4.2 s, old 6.0 s |
| Foot slide a viewer notices | about 2 cm (8 rig units) |

Code: `planRoute` / `routeAt` / `locoRig` in `src/engine/motion/Locomotion.ts`, floor actions and the donkey ride in
`src/engine/motion/Transitions.tsx`. How to use them and their limits: `docs/research/ULTRA_2026-12/13b_LOCOMOTION_BUILD.md`.
Checks: `npx tsx tools/qa_locomotion.ts` (the engine) and `npx tsx tools/qa_walk.ts <probe.json>` (the finished picture).

**Reading the walk check (2026-12-24).** It prints one line for each time a person is on screen, with the frames. It follows
the PERSON (seed and robe), not the rig id, and on a 3D set it takes the recorded camera out exactly: a push-in on a man
who stands still is not a slide, and a walker who skates under a travelling camera is found. Three things it can say:
- `CARRIED`: the planted foot travels with the body: a walk toward or away from the lens, or a front-view walker who is
  moved across the floor, with the feet drawn where the body is. Since later the same day the check measures this in
  depth too (a walk straight at the lens moves its feet DOWN the picture, and the sideways measure alone let it through).
  With the legs in view (a short tunic, trousers) it is a FAIL. The cure: plant each foot on its own floor point,
  `locoRig(f, {place: routePlace3(cam, at)})` (the paragraph "A walk toward the camera or away from it" above); or frame
  the walk from the knees up; or stage it side-on with the planned walk. Under a long robe it is a WARN: look at the hem
  and the shoe tips against the floor at the frame it names, or plant the feet. A robed figure that is moved while it
  does not walk at all is a FAIL (it glides), and so is a walker drawn side-on whose feet are dragged along.
- `RUN`: the body moves faster than anyone can walk (about 2.4 m/s on this figure's legs). The feet are not judged there.
  A run needs its own drawing, or the feet out of the picture.
- A slide with neither word is the plain skate: the step cycle runs at another speed than the body, mostly where a move
  eases in or out. Use the planned walk (`planRoute`), which lays the footprints first.
`--steps` lists every step that slid; `--by-id` is the check as it was before that day; `--self-test` runs its planted cases.

## FOLDED BODIES AND BACK VIEWS (2026-12-24)
The rule: **a rig that is tipped over or squashed is never a new view.** A body that folds, or is seen from a side the
drawing does not have, is its OWN drawing, with the SAME head code so the person stays the person and the face still acts.
Studios that work with cut-out rigs do the same (Archer puts one head rig on every drawn body; a feature crew calls
knowing when to redraw the core skill: docs/research/TOPTIER_2026-12/04_PEOPLE_RESEARCH.md, finding 10; strong).

**Draw it new when any ONE is true** (our working test, our guess): the torso leans more than about 25 degrees; a thigh
lifts toward level; the outline gets a new part in front (knees, the back, the soles); the camera sees a side the current
drawing does not have. Otherwise use the rig. Only the first 3 degrees of a lean tip the whole body; the rest is head and
upper back.

| Position | Use | Never |
|---|---|---|
| A robed figure kneels | `kneelSoft="dressed"` (2026-12-24): a drawn rounded lap in the person's OWN cloth (the outer robe's colour, the stripes, the border at the hem, the pattern). It works on `<BodyActor>` and, since the same day, on `<StoryScene>`, `<FloorActor>`, `<TouchScene>` and `<TouchActor>`, so a story pose, a floor action and a touch no longer kneel as a box. Plain `kneelSoft` (the first build: the inner robe's colour, no trim) stays for the videos made with it. The rig's own `<LampRig pose="kneel">` (the older videos: the robe spreads on the floor as a pool) also reads as a kneel from the front and is not a box, but below the hips its cloth is plain (stripes, a pattern and a hem border stop at the belt) and both arms hang as a mirror pair: keep it for a far, plain-robed figure seen from the front. Proof pages: comp `PeopleUpgradeSheet`, frames 600 and 700 | the robe squashed to a box with a round cap on top; a lap in another colour than the robe above it (plain `kneelSoft` on someone who wears an outer robe) |
| A short tunic kneels | `kneelLegs` (+ `kneelTip` to fall from the knees) | the long-robe pool |
| A deep bow, a prostration, a crawl | a SIDE-VIEW drawing: a back that rounds, hands that reach the ground first, one smooth leg from hip to ankle, a foot that turns about its toes (models `src/nicholas/NicholasBow.tsx`, `NicholasRun.tsx`); check it on a pose sheet first | the front rig rotated about the hips |
| A body lying from its knees | the shot draws the lower legs and feet (`kneelCaps={false}`) | a body that ends at the knees |
| A man seen from behind | look field `beardRear: 'full'` (the beard leaves the ear and follows the jaw to the collar); `trueHand={{r: {mirror: true}}}` (or `l`; that hand only) on a hand that reaches, holds or is laid on something, and NOT on a hand that hangs (it keeps the front-view drawing: thumb toward the body); a mantle is ONE cloth from the crown down the back | a round tuft under the head; a reaching hand with its thumb on the wrong side; a hanging hand mirrored, its thumb pointing away from the body |
| A hood that comes off | it falls back and DOWN behind the head, drawn before the figure | anything that rises above a holy head |
| A person seen through a window or a door | clipped to BOTH faces of the wall (the outer face AND the inner face, two nested clips) | clipped to the outer edge only: the body is painted over the sill |

**A second drawing of a person is checked against his FRONT view, feature by feature, before it is used:** where the hair
ends, where the beard STARTS (at the ears) and how wide it is, the moustache's tone, the ears, the clothes, the shoes; and
again in the pose's extreme (a head turned down shows the jaw as its biggest shape).

**The checks.** `node tools/qa_rig.mjs out/qa/<Comp>_probe.json` warns BOARD-TILT (a body tipped 14 degrees or more as one
straight piece, its legs in the picture), KNEEL-BOX (a kneel that is a box), EMPTY-GRIP (a closed hand with nothing in it)
and BACK-VIEW (a back view without `beardRear`; a reaching hand that is not mirrored; a hanging hand that is). Each prints
a boxed picture: look at it. Three things the check cannot decide are printed as NOTES under the counts, not as rows: a
tipped body falling past, two closed hands low at both sides, a back-view hand between hanging and reaching. Look at each.

LIMITS: the checks read the rig's numbers, so a folded body drawn by the shot itself is not judged; a long robe kneeling
through `CharacterRig` is not caught; the 25-degree line is our guess.
