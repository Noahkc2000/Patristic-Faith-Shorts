# T01 — Baseline and gap ledger (2026-12-18)

This is the honest starting point for the Ultra Upgrade. Everything here was measured or looked at today.
Frames and sheets: `out/ultra/part3/` (test sheets `sheetA/B/C.jpg`, Goliath `goliath/sheet_1fps.jpg` + 14 frames).

## 1. The short version (plain words)

1. **Most of the new engines are not in the videos yet.** Of 110 engine files, **62 (56 %) have never been used by any
   video.** They work on a test sheet only. Even Goliath v3, the "every layer" rebuild, does not use the walk planner,
   foot lock, robe cloth, hair physics, held-prop weight, the contact solver, the camera operator, the shot presets, the
   camera plan checker, the world-sound planner, the premium water, the pro VFX kit, the creative kit or the pro look.
2. **The picture still reads young.** Characters are about **2.4–2.9 heads tall** (David 2.35, Goliath 2.85). A giant in
   bronze reads as a boy in a helmet. This is the strongest "kids' app" tell left.
3. **Almost every shot is still a front view at eye level in the centre.** The rig cannot truly turn, so it cannot be
   staged any other way.
4. **Colour does not move.** Goliath v3.3 is **85 % warm** (orange-brown + yellow-olive). Christmas v4 is 78 %, Santa v2
   64 %. No video has a cool or neutral act.
5. **The checks pass videos that still have mistakes the owner then finds by eye** (v3.1, v3.2, v3.3). Two mistakes of
   kinds he has corrected before are still in the v3.3 final (section 4).

## 2. Which upgrade each video really uses

`X` = the switch appears in that video's code. Read left to right as time: the newest videos are on the right.

| Switch | canon | prayer | figtree | war | trinity | moment | joseph | forgive | unforg. | hell | wisemen | christmas | santa | goliath v2 | goliath v3 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| `hairReal` | . | . | . | . | . | . | . | . | X | X | X | X | X | X | **.** |
| `roundShoulders` | . | . | . | . | . | . | . | . | X | X | X | X | X | X | X |
| `elbowsAtSides` | . | . | . | . | . | . | . | X | X | X | X | X | X | . | X |
| clean beard | . | . | . | X | . | . | . | X | X | X | X | X | X | X | **.** |
| `eyeTurn` physical | . | . | . | . | . | . | . | X | X | X | X | X | X | X | X |
| `threeQuarter` turn | . | . | . | . | . | . | X | X | X | X | X | X | X | X | X |
| `hands: 'defined'` | . | . | . | . | . | . | . | . | . | . | . | . | . | X | X |
| `handModel: 'true'` | . | . | . | . | . | . | . | . | . | . | . | . | . | . | X |
| `arms: 'real'` | . | . | . | . | . | . | . | . | . | . | . | . | . | . | X |
| `poseBlend` inertial | . | . | . | . | . | . | . | . | . | . | . | . | . | X | X |
| `makeFaceLife` | . | . | . | . | . | . | . | . | . | . | . | . | . | X | X |
| AU face | . | . | . | . | . | . | . | . | . | . | . | . | . | . | X |
| mannerisms | . | . | . | . | . | . | . | . | . | . | . | . | . | . | X |
| one wind (`makeWind`) | . | . | . | . | . | . | . | . | . | . | . | . | . | X | X |
| `impactSpec` | . | . | . | . | . | . | . | . | . | . | . | . | . | X | X |
| `gesturePlan` | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| `planWalk` / `walkAt` | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| `footLock` | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| `robeHem` cloth | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| `heldProp` | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| `planDensity` | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| `PremiumWater` | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| `planSound` / `SoundScene` | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| camera language / plan check | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| camera `operate()` | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| OTS shots | . | . | . | . | . | . | X | . | X | . | . | . | . | . | . |
| pro look | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| pro VFX kit (`src/fx/pro`) | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| creative kit (`src/creative`) | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| `BodyActor` / motion library | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| `performance=` (face acting) | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |
| reference motion (`refAt`) | . | . | . | . | . | . | . | . | . | . | . | . | . | . | . |

Two things to notice:
- **Switches get lost between videos.** Goliath v3 dropped `hairReal` and the clean beard that the five videos before it
  had. Nothing warns when a new video forgets an approved switch. (Fix: T04, one switch.)
- **The bottom half of the table is empty.** Those tools exist and are documented in skills, but no video calls them.

Notes on reading the table: Goliath v3 does use `personWalk` / `rigGait` from `Gait.ts` (real arm swing and step), just
not the distance-matched planner; its sound was planned with the world-sound tools at build time and mixed outside the
composition, so `SoundScene` does not appear in its code. The camera plan was checked with `tools/plan_camera.ts` from a
JSON card, not from scene code.

### 2b. Found while building T04: round shoulders were silently OFF in three videos
`roundShoulders` is a `Person` PROP. Three videos wrote it on the LOOK instead (`{...l, hairReal: true, roundShoulders: true} as Look`
in `src/goliath/GoliathCast.tsx:10`, `src/santa/SantaScenes.tsx:20`, and the Christmas cast). The rig never reads it there.

| Video | set on the Look (ignored) | passed as a real prop |
|---|---|---|
| Unforgivable | 1 | 2 |
| Hell | 0 | 5 |
| Wise men | 3 | 6 |
| Christmas | 1 | **0** |
| Santa | 1 | **0** |
| Goliath v2 + v3 | 2 | **0** (v3 only tells the mannerism planner) |

So the round shoulders the owner asked for on 2026-12-14 are missing from Christmas, Santa and Goliath. The finished videos
are not changed (they are published). The one switch (`04_ONE_SWITCH.md`) passes it as a real prop, and code_check now warns.

## 3. Engine files by real use (import graph of `src/`, test sheets not counted)

| Group | Count | What |
|---|---|---|
| Used by 3 or more videos | 18 | CharacterRig, SceneWrapper, Stylized3DEnvironment, PhysicsEngine, PaintedLight, HookHeadline, LoopBack, ViewerFocus, SoundEngine, NatureKit, FacialActingController … |
| Used by 1–2 videos | 30 | 26 of them only by Goliath (face engines, Gait, Mannerisms, Crowd, WindField, ImpactKit, world kit, Lens, Moves, Rigs) |
| Only on test sheets | 52 | see below |
| Imported by nothing at all | 10 | `creative/index.ts`, `engine/camera/index.ts`, `engine/motion/index.ts`, `engine/secondary/index.ts`, `fx/pro/index.ts`, `engine/RefMotion.ts`, `engine/SoundKit.tsx`, `engine/HandMasteryShapes.tsx`, `fx/FXLab.tsx`, `utils/OrganicFigure.tsx` |

**Only on test sheets (52):**
- Body: `motion/Balance`, `BodyTiming`, `Gesture`, `Inertialize`, `Interaction`, `PoseGraph`, `SecondOrder`; `MotionLibrary`,
  `BodyActions`, `MotionLab`.
- Secondary physics: `ClothStrip`, `HairBeard`, `JiggleBone`, `FootLock`, `PropCoupling`, `ContactSolver`, `CrowdJostle`,
  `AnimalSecondary`.
- Face: `Backchannel`.
- Camera: `CameraOperator`, `ShotPresets`, `CameraLanguage`, `Continuity`, `EditRhythm`, `Shake`, `CameraFrame`,
  `BlockingDiagram`, `SamplePlan`.
- World and sound: `PeriodTown`, `Garden2D`, `PremiumWater`, `planSound`, `SoundScene`, `WorldSounds`, `livingWorldSound`.
- Effects and creative: all of `fx/pro/` (Light, Depth, Grade, Particles, Elements, Impact, Text, Transitions) and all of
  `creative/` (KineticWords, MorphObject, StampCallout, TimelineRibbon, ZoomThrough).
- Other: `AtmosphericLighting`, `fx/Water`.

Why this happened: several engines are shown on their test sheets with **stick figures and plain shapes**, not the real
rig (the walk, the robe cloth, hair and beard, held props, the crowd press, hand-on-shoulder — see `sheetA.jpg` panel C
and `sheetB.jpg` right half). The maths is done; the connection to `Person.tsx` is not. The rig itself imports none of
the `secondary/` files.

**Owner task for each group** (what the Ultra tasks do about it):
| Unused group | Task that wires it in |
|---|---|
| `secondary/` cloth, hair, beard, foot lock | T12 (clothing and hair), T13 (locomotion) |
| `PropCoupling`, `ContactSolver`, `Interaction` | T15 (contact), T10 (hands) |
| `Gesture`, `Balance`, `PoseGraph`, `BodyTiming`, `MotionLibrary`, `BodyActions` | T06 (body), T14 (acting) |
| `Backchannel` and the rest of the face plumbing | T11 |
| camera operator, shot presets, continuity, edit rhythm, one shake | T23, T24 |
| `planSound`, `SoundScene`, world sounds | T30 |
| `PremiumWater`, `PeriodTown`, `Garden2D` | T18, T20 |
| `fx/pro`, pro look, atmospheric lighting | T21, T26 |
| `creative/` | T25, T27 |
| the five barrel `index.ts` files, `RefMotion`, `SoundKit` | T04 (one switch imports from the barrels), T14, T30 |
| `HandMasteryShapes`, `FXLab`, `OrganicFigure` | retire or fold in during T33 |

## 4. Goliath v3.3 looked at frame by frame

Scores are by eye against the pro-look and frame-critic rubrics, 0–2 each (0 = cheap, 1 = fine, 2 = top channel).

| Point | Score | What I saw |
|---|---|---|
| Idea, hook, proof on screen | 2 | Number in the headline, armour ledger by 3 s, the count of stones, the verse card. This is top-channel work. |
| Captions and text | 2 | Readable, in the safe band, ≤ 2 text items at a time. |
| Hands | 1 | Defined fingers, right size. David's open hand (0:46) is good. Goliath's hip hand is a tangle of outline. |
| Arms | 1 | No chicken wings. Still thin tubes with a sharp corner at the elbow; forearm on the spear is a short stub. |
| Faces | 1 | Clean, but Goliath's face is sleepy, not menacing: half lids and a small dash mouth through the whole film. |
| Proportion | 0 | 2.4–2.9 heads tall. Peg legs, tiny feet. |
| Turned views | 0 | Every head is a front disc with one ear added; no profile, no back except one back-view shot. |
| Staging and angles | 0–1 | About 20 of 24 shots are frontal, centred, eye level. The low 24 mm hook shot is the exception and it works. |
| Colour arc | 0 | 85 % warm. Tan ground and blue sky in every shot from first to last. |
| Light on characters | 1 | Contact shadows and a soft form shade. The shade is a hard vertical band on the face that reads as a stripe (0:46). |
| Sets and depth | 1 | The valley is a real 3D place with armies in the distance. Ground is a flat olive plane for the lower 40 % of most frames. |
| Background life | 1 | Soldiers and tents are there. In two shots extras stand in a row facing the lens. |
| Camera | 1 | Moves are motivated. Variety of shot size is good (qa_shots: average shot 2.09 s). Variety of angle is not. |
| Spectacle beat | 1 | The freeze and rewind of the stone. No light or transformation moment. |

**Mistakes of kinds the owner has already corrected, still in v3.3:**
- 0:46 — a dark tree trunk stands directly behind David's head (rule from Unforgivable v2: no trunks behind heads).
- 0:46 — the soldiers behind him stand in a row and look at the camera (channel-vision §3: extras never look at the lens).
- 0:00 and 0:38 — Goliath's "menace" is carried only by the headline; the face says bored.
- `qa_shots.py` on the final: 5 moments where a face sits in the caption band (3.5, 12.5, 21, 29–30, 42–43.5 s) and 3 shots
  longer than 3.5 s. These were WARN, so the video shipped with them.

## 5. Numbers to beat (re-measure after each group of tasks)

| Measure | How | Goliath v3.3 today |
|---|---|---|
| Heads tall (adult) | head height ÷ figure height on a full-body frame | 2.4–2.9 |
| Warm share of coloured pixels | `python3 tools/qa_hue.py final.mp4` (new today) | 85 % |
| Seconds over 60 % one hue family | same | 22 of 50 |
| Frontal, centred, eye-level shots | by eye on the 1-fps sheet | about 20 of 24 |
| Drawn views per character | rig | 1 (+ a back view) |
| Engine files used by the video | `usage` import graph | 48 of 110 |
| Average shot length | `qa_shots.py` | 2.09 s |
| Face in the caption band | `qa_shots.py` CAPFACE | 5 moments |
| Owner fix rounds after "final" | git log | 3 (v3.1, v3.2, v3.3) |

## 6. Rules that pull against each other (for T33)

- `CLAUDE.md` still carries the "UNRESOLVED" Style Bible block (7 heads tall, dark candlelit palette, crossfades, 0.5 s
  holds) beside the newer rules that replaced most of it. Proportion was never settled: the videos are ~2.5 heads tall,
  the Style Bible says 7. (T07 brings the owner a sample sheet so this is decided once.)
- Captions: three different caption rules are still in the file (top ≈ 430 px, top ≈ 1180 px, y 62–72 %). The last one wins
  (`docs/RULES_CURRENT.md`), but the older two are still written as rules.
- Sound: "no whooshes on cuts" (v2 standards §10) versus "a whoosh 2 frames before every cut" (viral polish) versus "no
  bass thuds" (2026-12-12). Current: whooshes yes, thuds no.
- Samples: "samples first" (2026-12-01) versus "samples waived" (2026-12-05). Current: waived, except for look changes.
- Engine choice: five spring implementations, three shake systems.

## 7. New tools made during this task

- `tools/stills_multi.mjs` — stills from many compositions with ONE bundle (the old tool bundled once per composition).
- `tools/qa_hue.py` — hue-family share per video and per section; warns on one family > 60 %, warm > 75 %, or no change
  between sections. Not yet inside `qa_all.py` (T21 does that after the colour-script work).
