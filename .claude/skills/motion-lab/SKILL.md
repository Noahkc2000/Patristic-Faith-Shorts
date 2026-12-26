---
name: motion-lab
description: The MEASURE → REFERENCE → SIMULATE → VERIFY loop for motion on BOTH channels — load it whenever a beat has an important body action (lift, kneel, reach, turn, throw, embrace, fall), anything that hangs or trails (censer, lamp, rope, tassel, chain, strap, reins, banner), a fast move that needs motion blur, or when the owner says physics, movement, "looks stiff", "floaty", "robotic", "snappy", "pops" or "jitter". Turns the owner's phone video of himself acting a beat into rig animation (tools/ref_motion.py + src/engine/RefMotion.ts), simulates real secondary motion (src/engine/VerletChain.ts + MotionLab.tsx), adds sub-frame motion blur, and MEASURES the motion of every render (tools/qa_motion.py: camera pops, un-eased moves, jitter, one-frame snaps, frozen subjects). Works with animation-physics (what real bodies do) and biomechanical-acting (timing rules).
---

# Motion Lab — measure it, film it, simulate it, check it (2026-12-10)

## WHAT TO DO (nine lines)
1. Pick the 1 to 3 actions the video's meaning rests on. (section 1)
2. Ask for a phone clip if one would help (references/FILMING_REFERENCE.md). (section 1)
3. Run `python tools/ref_motion.py clip.mp4 --name <beat> --sheet out/ref_<beat>.png`; look at the sheet. (section 1)
4. Drive the rig with `refAt()`, or key by the times it prints. (section 1)
5. Things that hang: `chainAt`, never a sine. (section 2)
6. Things that hit each other: bake them, `npx tsx tools/bake_physics.ts`. (the 2026-12-19 section)
7. A fast limb: `<SubframeBlur>`, only on the moving part. (section 3)
8. Measure: `python tools/qa_motion.py draft.mp4 --plot out/motion.png`, with `--shake`, `--freeze` and `--probe`. (section 4)
9. Look at every frame it names. Fix the video or fix the check. (section 4)

On every draft with a person, walk the one-page people card: `.claude/skills/animation-physics/references/PEOPLE_CARD.md`.
A rule written in several skills has ONE owner: `animation-physics/SKILL.md` "Who owns which rule (2026-12-24)".

The owner asked for "almost secret, game-changing" physics. Honest answer: top studios don't have secret formulas — they
have four HABITS our pipeline was missing. animation-physics + biomechanical-acting already say WHAT real bodies do; this
skill is the machinery that makes it actually happen and proves it on the render. Plain words for the owner: **we stop
guessing motion and start copying it from life, simulating what hangs, and measuring the result.**

## The four habits (and the tool for each)
| Habit of top studios | Why it matters | Our tool |
|---|---|---|
| **1. Video reference for every key action** (Pixar/Disney animators film themselves) | real timing, real arcs, which body part leads — the #1 cure for "stiff" and "robotic" | `tools/ref_motion.py` → `src/data/ref_<name>.json` → `refAt()` in `src/engine/RefMotion.ts` |
| **2. Simulate what hangs and trails** (cloth/rope sims, never hand-keyed wobble) | a censer, lamp or tassel that LAGS, overshoots and settles is what makes the person holding it feel heavy and real | `chainAt()` in `src/engine/VerletChain.ts` + `<HangingCenser>`, `<HangingLamp>`, `<PrayerRopeHang>`, `<VerletRope>` in `src/engine/MotionLab.tsx` |
| **3. Motion blur on fast moves** (every film camera has a shutter) | a 4-frame arm swing without blur strobes; with blur it reads as speed | `<SubframeBlur>` (MotionLab.tsx), only while the move is fast; whip-pans keep `<WhipCut>` |
| **4. Read the motion curves** (the animator's graph editor / spacing chart) | pops, linear moves and dead holds are invisible on a still frame and obvious in playback | `python tools/qa_motion.py draft.mp4 --plot out/motion.png` on EVERY draft |

## 1. Act it out → animation (video reference)
- Which beats get reference: the 1–3 actions the video's meaning rests on (Christ lifting the man at the gate, a kneel, a
  reach, an embrace, a fall, a throw, a head turn toward someone). Not idles, not walks (REPLACED 2026-12-24 (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; walks are planned with `planRoute`): PhysicsEngine has those).
- The owner films (`references/FILMING_REFERENCE.md`: phone at chest height, 3–4 m, whole body, plain wall, the VO line
  playing out loud, 3–5 takes) and uploads the clip. Then:
  `python tools/ref_motion.py clip.mp4 --name <beat> --start 1.2 --end 4.8 --sheet out/ref_<beat>.png` → look at the sheet
  (the tracked skeleton must sit on the body; the rig stick-figure must match the pose).
- In the scene: `const r = refAt(ref, t - T.word, {mix, holy, exaggerate: 0.15})` → `hands={r.hands}`, `tilt`, `turn`,
  `pitch`; `r.lean` / `r.hip` on the character's wrapper `<g>`. Every target passes `ikLimited` (rig limits win over the actor).
- Use the ACTOR'S TIMING even where you hand-key: the tool prints anticipation / move / overshoot frames per move
  (`refTiming()`); key your pose changes to those numbers and land the peak frame ON the stressed word.
- Retime, don't redraw: `speed` 0.8–1.2 (slower = heavier, holy figures never > 1.0); `exaggerate` 0.1–0.2 pushes the
  extremes the way animators do (reference is a start, not a cage). `mirror` if the character faces the other way.
- Reverence: `holy` softens extremes, caps lean 6° and head roll 8°. Never use reference of mocking or comic acting on
  holy figures. Stickman: `toStick()` rescales the arm directions to the stick rig.

## 2. Simulate what hangs (secondary motion that follows the REAL motion)
- Anything hanging from something that moves → `chainAt` (never a sine wobble): censers, church lamps on a quake or a door
  slam, prayer ropes and tassels (`tassels` on Pharisees too), belt ends, rope lashings falling off a wrist (`end` pins
  both ends; `floorY` lets it land), slings, reins, bell pulls, net corners, banners on a pole, Stickman scarves/straps.
- Material table (`references/SECONDARY_MOTION.md`): metal chain + censer `tipMass 7 damping 0.5`, lamp `9 / 0.45`,
  wool rope `2 / 2.2 stiffness 0.15`, leather strap `1 / 1.5 stiffness 0.6`, cloth tassel `1.5 / 3 stiffness 0.2`.
- Real lengths (`pxPerM` = 400 × scale for the rig): censer chain 0.6–0.7 m, lamp chain 0.3–1 m, prayer rope ~0.3 m.
  REPLACED 2026-12-24 (see animation-physics/references/09_HANDS_MASTERY.md "2. Size — hands are sized to the FOREARM, never to the big head"): The hanging OBJECT is sized to our oversized HANDS (frame-critic), so `HangingCenser size` defaults to 1.45.
- Hot gas rises: a tilting lamp's flame stays upright (built in). Smoke trails the swing (built into the censer).
- Deterministic (seeded, re-simulated from `t0`, cached per `key`) — use a unique key per object per scene.

## 3. Motion blur only where it earns it
- `<SubframeBlur t active={speed > ~25 px/frame} render={(tt) => …}>` — the subject is rendered at 6 sub-frame times over a
  180° shutter and averaged. Wrap only the moving part (an arm layer, a thrown stone, a falling cup), only for the frames it
  is fast (it multiplies render cost). Never on faces at rest, never on captions. WebGL sets: use the 2D layer, not the canvas.
- qa_motion M7 lists camera moves faster than 40 px/frame: those need a WhipCut or blur.

## 4. Measure every draft — `tools/qa_motion.py`
It runs BY ITSELF after every render (AUTO-QA hook → `tools/qa_all.py`, 2026-12-10); fix what it flags without being asked.
`python tools/qa_motion.py draft.mp4 --plot out/motion.png [--shake 3.2,7.5] [--freeze 12.0-12.4]`
| Check | Means | Usual fix |
|---|---|---|
| M1 camera POP (FAIL) | the frame jumps in ONE frame with stillness on both sides | a camera key without easing, a clamp hitting the edge, a hold that snaps; ease it or make it a real cut |
| M2 LINEAR move (warn) | constant camera speed with a hard start/stop | easeInOutCubic / Sine on that move |
| M3 JITTER (warn/FAIL ≥ 6 windows) | fast zig-zag shake outside impacts | slow the handheld (< 1 Hz), lower its amplitude; pass real impacts with `--shake` |
| M4 SUBJECT snap | a one-frame burst in the action area that is not a cut | a pose/prop/expression switching without a blend, a prop appearing with no entrance, a sim reset |
| M5 frozen subject (warn) | 2 s where the camera moves but nothing in the action area moves by itself | idle life (breath, blinks, weight shift) missing or too small to read |
| M6 ALL-STOP (FAIL) | 0.7 s of nothing moving at all | add drift, or declare a deliberate freeze with `--freeze` |

**Always tell it what you planned (2026-12-21, Goliath double check).** Give every planned impact shake and every deliberate
freeze: `--shake 40.78,42.52 --freeze 0.4-6.3` (`qa_all.py` passes both through). Then LOOK at each frame it still names:
on Goliath the leftovers were a counting label that swapped numbers in one frame (roll it over three), a blink that landed
under a moving light (switch the blink off for that shot) and a five-frame reach (real, and kept). A travelling camera is
not a foot slide: `tools/qa_walk.ts` takes the camera out. On a 3D set it does so exactly, from the camera the probe
recorded (since 2026-12-24: a push-in, a pan or a crane is no slide, and a skate under a travelling camera is found); in a
shot drawn in 2D it still takes out the ground's own middle movement, so a walker who skates on EVERY step at one steady
speed reads there as a travelling camera. Look at such a walk yourself.

**Give it the recorded camera when there is one (2026-12-21, the furnace).** The camera numbers are guessed from pixels. A
fire that fills the frame, a big close figure or a key word slamming in moves many pixels and was called a camera pop or a
shaky camera (four "pops" and eleven "jitter" windows on a video whose camera never jumped). `--probe
out/qa/<Comp>_probe.json` (the rig probe of the same composition; `qa_all.py --comp` passes it by itself) reads the camera
the scene really used and every kit text: a pixel mark where the RECORDED camera moves evenly, or only eases, is printed as
a `note` naming the text that lands there, and is still to be LOOKED at; a real jump or zig-zag in the recorded path
still fails; M4 snaps on a frame where a kit text appears, leaves or changes are notes. Without the option nothing changed.
| M7 speed spike | camera > 40 px/frame | WhipCut / SubframeBlur |
Captions (both bands) and the bottom UI band are masked out, and caption swaps are ignored. The plot shows the camera
speed (top) and the subject motion per frame + per 1/3 s (bottom) with every flag marked: LOOK at it — a good shot's
curves are smooth hills (ease in, ease out), never spikes, plateaus with cliffs, or flat zero.
Calibrated on moment_v3_1: it found a real one-frame 17 px camera jump at 14.23 s (under "NOT SOMEDAY").

## 5. The "secret" list — small things that separate pro motion from ours (check them on every action beat)
1. **Spacing, not just timing**: the same 12 frames feel heavy (slow out, fast in) or light (fast out, slow in). Decide per action.
2. **Moving holds**: a held pose drifts 1–3 % (breath, settle, eye dart) — never a dead hold (qa_motion M5/M6).
3. **Offset everything**: no two body parts start or stop on the same frame (eyes → head 2–4 f → torso → arms → cloth/props 2–6 f).
4. **Contact frames are sacred**: the frame a hand meets an object or a foot meets the floor gets no blur, no squash on holy figures, and a held pose of ≥ 2 frames.
5. **Weight = timing**: heavy things accelerate slowly and stop hard; light things accelerate fast and float to a stop.
6. **Arcs**: wrists, head and hanging things travel on curves — check the ref sheet / the tracked path.
7. **Favoring**: between two keys, the in-between sits closer to one of them (ease), never at 50 %.
8. **The one-frame camera rule**: the camera never jumps in a single frame unless it is a cut (M1).
9. **Exaggerate reference 10–20 %**, keep its timing. Real life filmed and played back looks slightly weaker than it felt.
10. **Secondary motion carries the weight story**: a censer that lags tells you the hand is moving; one that is glued tells you it is a sticker.

11. **Whole-body actions come from the Motion Library** (animation-physics 08): kneel, sit, bow, prostrate, turn, walk styles,
    stop, carry, embrace, give — `<BodyActor plan=…>` keyed to word times, never a standing figure slid down or a head-pitch
    "bow". After changing an action or writing a new one: `npx tsx tools/qa_motion_library.ts` (0 FAIL: no unreachable hand,
    no hand > 40 u/frame, no elbow above the shoulder) and look at `MotionLibrarySheet` at full size. REPLACED 2026-12-24 (see animation-physics/references/03_LOCOMOTION_FALLS_LIFTING.md "REAL NUMBERS AND THE PLANNED WALK (Ultra T13, 2026-12-19)"; a walk of more than two steps is planned with `planRoute`): A walk that starts or
    stops uses `walk` → `stop` (root speed = foot speed, stride ramps out) — never `walking={u < 0.98}`.

## Files
- `references/FILMING_REFERENCE.md` — how the owner films himself (setup, per-action tips, what to send).
- `references/SECONDARY_MOTION.md` — what hangs/trails on our characters and props, material numbers, recipes.
- Commands: `/act-it-out <beat>` (reference → animation), `/physics-audit <draft.mp4> [Comp] [scenes.tsx]` (all motion checks).
- QA comp: `MotionLabTest` (censer, lamp jolt, prayer rope, blur on/off).
- SEE ALSO 2026-12-24 (HONEST LIMITS below: this line is for the Linux cloud; on the owner's Windows PC mediapipe is not installed, so `tools/ref_motion.py` cannot run there yet): Setup (new container): `pip install --break-system-packages mediapipe` and `apt-get install -y libegl1 libgles2`; the pose model
  (9 MB) downloads itself to `tools/models/` (git-ignored).

## Not used (owner confirmed 2026-12-10)
No full 3D motion-capture suits, no AI-generated video, no paid animation plugins. Motion comes from the owner's own phone
reference, our code simulations and our own QA tools. Don't suggest these again unless the owner brings them up.

## 2026-12-18 PRO UPGRADE
Simulated secondary motion now has a full kit: `src/engine/secondary/` (XPBD/Verlet core, one `makeWind` per shot, `robeHem`, `clothStrip`/`clothSheet`, jiggle bones, `footLock` + `measureSkate`, `heldProp`/`handOff`/`setDown`, ContactSolver, ImpactKit, AnimalSecondary, `crowdJostle`). Pro tips and numbers: `docs/research/2026-12-18_UPGRADE/03_SECONDARY_PHYSICS.md`. Reference clips (`/act-it-out`) still beat everything for a hero action; drive them through `poseAt` / `poseTrack` so blends never pop.

## Cloth on the characters (Ultra T12, 2026-12-19, Christian channel, opt-in)

Robes, beards, veils and wide sleeves that arrive late and settle: `<LampRig cloth>` (fabric name or `{wet, track}`), one `makeWind` per shot, `gustOnly()` for a planned gust. The cloth reads the figure's history, so give travel as `motion={(t) => [x, y]}` and a turn as `cloth.track`. Check with `npx tsx tools/qa_cloth.ts`; sheet `ClothTest`. Guide and limits: `docs/research/ULTRA_2026-12/10_CLOTH_HAIR.md`. Waiting for the owner's yes before it is on for every new video.

## Things that fall, tip, break, roll, pour and float (Ultra T16, 2026-12-19, Christian channel, opt-in)

Never hand-write the curve of something that HITS something. Pick the right tool:

| Event | Tool | File |
|---|---|---|
| a jar breaks, a table goes over, coins spill, a stone rolls | BAKE it once, play it back | `tools/bake_physics.ts`, `src/engine/physics/scenes.ts`, `bakeAt()` in `Bake.ts` |
| water poured, a basin filling | a formula of time | `pourStream`, `BasinWater` in `Fluids.tsx`; NEW videos: `pourAt`, `fillAt` (`WorldMotion.ts`) |
| a net or rope from a moving boat | its own small solver | `netAt()` in `Net.ts`, touch `haulOverSide` |
| a boat on the lake | a spring that answers the waves | `floatAt()` in `Float.ts` → `<GalileeBoat motion>` (same `wind` as the water) |
| fire, smoke, dust, sand, rain | the existing effects | which one for what: guide section 6 |

The THING moves first; the hands are solved onto it (`PhysTouch.ts` + `<TouchScene renderThings>`).
Change a scene, then bake again (`npx tsx tools/bake_physics.ts --all`). On every scene that uses these:
`npx tsx tools/qa_physics.ts` (58 checks) and strips of consecutive frames round each event.

Seven rules: a rolling thing is a true circle; stops are low ramps; small things get depth lanes; a broken thing is
swapped for its pieces on the contact frame (cracks are never animated) and each piece is outlined once; hands push with
a force that ends; a body that heaves needs follow-through; thin dust never hides the object.
The reason (2026-12-19): a heave is fastest as it leaves the hands.

QA comp `PhysicsTest` (pages 0-5). Guide + limits: `docs/research/ULTRA_2026-12/16b_PHYSICS_BUILD.md`.

## HONEST LIMITS
- Filmed reference gives no fingers and no faces. (references/FILMING_REFERENCE.md)
- Two people touching must be filmed one at a time.
- Very fast spins are not tracked. It is reference, not motion capture.
- On the owner's Windows PC mediapipe is not installed (checked 2026-12-24): the reference tool needs
  `python -m pip install mediapipe` first. Not done: nobody has sent a clip yet.
- Blur multiplies the render time and does not work on the 3D canvas.
- Without `--probe` the camera is guessed from pixels, and a key word or a big figure can be called a jump. (section 4)
- Cloth on the characters is opt-in and waits for the owner's yes.
