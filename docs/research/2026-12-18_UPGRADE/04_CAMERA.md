# 04 — CAMERA, SHOT DESIGN AND EDIT RHYTHM (upgrade track T4, 2026-12-18)

Christian channel only (Lampstand: 2D rig characters inside stylised Three.js sets, 1080×1920, 30–55 s Shorts).
Everything built here is **opt-in, in new files only** (`src/engine/camera/`, `tools/qa_continuity.ts`). No existing file was
changed, so every old video renders exactly as before. Reverence rules always win over anything in this file.

---

## 0. In plain English (for the owner)

- **What was wrong.** Our camera code could place a camera and slide it between positions, and the shot-design skill told
  Claude *which* shots to use. But nothing *checked* the shots once they were planned (did we cross "the line" in a
  conversation? are two cuts in a row nearly the same picture? is a face under the captions?), nothing followed a walking
  person like a real camera operator does, the "lens" was just a number with no meaning, and cut timing was chosen by feel.
- **What I built.**
  1. **A real lens kit** — say "50 mm" or "85 mm" like a film crew; the code works out the angle, the blur behind the
     subject and the dolly-zoom ("Vertigo") effect exactly.
  2. **A camera operator** — the camera follows a walking person smoothly, keeps space in front of them, and stops
     without bouncing, like a Hollywood operator or a video-game camera (Unity Cinemachine method).
  3. **A shot menu** — `shot(t, 'CU', 'low', {h: eyes})` gives a correctly framed close-up from below in one line, plus
     special reverent presets for Christ (`HOLY.teach`, `HOLY.glory`, `HOLY.cross…`).
  4. **Camera shake by cause** — a walk, a footstep, an earthquake, a boat, handheld breathing — each shakes differently;
     holy moments automatically get only the gentlest kind.
  5. **A continuity checker** — reads the plan of shots and flags line jumps, jump cuts, faces in the caption band,
     "school photo" frontal shots, shots that are too long, everyone in a row, and reverence mistakes.
  6. **A cut planner** — reads the voiceover word times and proposes where to cut so the rhythm varies like a good editor's
     (not a metronome), with four rhythm "profiles" that fit the variation engine.
  7. **A test video** (`CameraUpgradeTest`) that shows all of it working, and a top-down "blocking diagram" drawing.
- **What it means for your videos.** Conversations will cut back and forth correctly, close-ups will feel like real
  lenses, walks will be followed smoothly, and Claude will catch camera mistakes *before* you see them.

---

## 1. Audit — what we have (strong / missing / wrong)

| # | Area | Status | Where | Notes |
|---|------|--------|-------|-------|
| A1 | Coverage menu per beat (two-shot, OTS both ways, inserts, POV, angles by meaning) | **Strong** | `.claude/skills/shot-design/SKILL.md` §2–§8, `references/PRO_PROMPTS.md` | Good director's thinking. Missing: lens *mm* language, a numeric jump-cut rule, a checker. |
| A2 | 3D camera helpers `camAt`, `orbit`, `camPath` (Catmull-Rom), `frameOn`, `overShoulder` | **Strong** | `src/engine/Stylized3DEnvironment.tsx` | Pure functions of time — correct foundation. |
| A3 | Handheld drift, grain, vignette, rack focus, `WhipCut` | **Strong** | `src/engine/SceneWrapper.tsx`, `src/engine/CinematicLife.tsx` | Handheld is 2D px only (±12 px / ±0.23°), not tied to a cause. |
| A4 | Loop whip back into frame 1 | **Strong** | `src/engine/LoopBack.tsx` | Keep. |
| A5 | Shot QA (static shots, repeats, hook, captions on faces) | **Strong** | `tools/qa_shots.py`, `tools/qa_motion.py` (M1–M7), `tools/qa_captions.py` | Works on the rendered video; nothing checks the *plan* (geometry) before rendering. |
| A6 | Camera grammar + edit rhythm as variation dimensions | **Strong** | `.claude/skills/variation-engine/references/DIMENSIONS.md` | Names steady / accelerate / breath-burst / pulse-hold, but no code turns them into cut times. |
| A7 | Impact shake (trauma) | **Strong** | `src/fx/pro/Impact.tsx` `traumaShake` | 2D only. |
| M1 | Camera **operator** (follow with dead zone, soft zone, damping, look-ahead, lead room) | **Missing** | — | Every follow was hand-keyed; walks drift out of frame or the camera "rubber-bands". Built: `CameraOperator.ts`. |
| M2 | Real **lens** language (mm → fov), depth-of-field from distance and f-stop, dolly-zoom solver | **Missing** | — | fov 28–32 was used for CUs (= 63–72 mm on our convention) without anyone knowing it. Built: `Lens.ts`, `Moves.dollyZoom`. |
| M3 | **Continuity checker** (180° line, eyeline, 30° rule, screen direction, caption band, headroom, lead room, rows, reverence, coverage budget) | **Missing** | — | The moment v3.1 "school photo" problems were only found by eye. Built: `Continuity.ts` + `tools/qa_continuity.ts`. |
| M4 | **Edit-rhythm planner** from word times | **Missing** | — | Built: `EditRhythm.ts`. |
| M5 | J-cut / L-cut / cut-on-action helpers | **Missing** | — | Built in `Moves.ts`. |
| M6 | Shake **by cause** (walk, footstep, sea, cart, quake, breath) with a reverence filter | **Missing** | — | Built: `Shake.ts`. |
| M7 | Top-down **blocking diagram** | **Missing** | — | Built: `BlockingDiagram.tsx` (+ ASCII in the CLI). |
| M8 | Camera **roll** for 3D shots (dutch) | **Missing** | — | Built: `CameraFrame.tsx` (roll with cover-scale, whip blur). |
| M9 | Reverent camera presets for Christ | **Missing** | — | Built: `ShotPresets.HOLY` + `reverenceIssues`. |
| W1 | `overShoulder(side)` docstring "keep the same side for the whole exchange" | **Wrong** | `Stylized3DEnvironment.tsx` | `side` is relative to *each listener's own* right shoulder. Using the same `side` on both reverse OTS shots puts the camera on opposite sides of the line → **crosses the 180° line**. Our `otsShot(…, lineSide)` is line-relative. Patch P1 below. |
| W2 | `frameOn` places the face at `faceY` by shifting world Y | **Slightly wrong** | `Stylized3DEnvironment.tsx` | Exact only at elevation 0; at −20° (low angle) the face lands ~6 % off. `frameAt` in `Lens.ts` shifts along the camera's own up vector (exact). |
| W3 | Three shake systems with three units | **Inconsistent** | `components/Cam.tsx shakeAt`, `PhysicsEngine shakeAt/impactShake`, `fx/pro/Impact traumaShake` | Hard to keep ≤ 2 impacts per video and reverence-safe. `Shake.ts` is one system with a `reverent` switch. |
| W4 | Side-by-side two-shot in 9:16 | **Wrong habit** | many scenes | At MS the frame is only 0.56 × its height wide — two people side by side never fit. Stage the pair **in depth** (camera ~45–50° off the line); see the demo two-shot. |

---

## 2. Research (sources + confidence)

Confidence: **High** = primary source or many agreeing pros · **Medium** = good secondary sources · **Low** = single blog / unverified.

| Finding | Use for us | Source(s) | Conf. |
|---|---|---|---|
| The **180° rule**: keep the camera on one side of the line between two people so their screen directions stay consistent; cross only on a visible move, a neutral shot or a deliberate story break. | `LINE` check; `otsShot(lineSide)`; tag `crossLine` when on purpose. | Mascelli, *The Five C's of Cinematography* (Silman-James); adobe.com/creativecloud/video/discover/180-degree-rule.html | High |
| The **30° rule**: a cut to the same subject needs ≥ 30° change of angle *or* a clear size change, or it reads as a **jump cut**. | `JUMPCUT` = angle < 30° **and** size ratio < 1.45. | en.wikipedia.org/wiki/30-degree_rule; Katz, *Shot by Shot* (Michael Wiese) | High |
| Empirical work suggests viewers often don't notice 180° violations as much as textbooks claim — **emotion and story matter more**. | Line jumps are WARN, never auto-FAIL. | nofilmschool.com (2018 eye-trace critique); Murch below | Medium |
| **Murch's Rule of Six**: a cut is judged by emotion 51 %, story 23 %, rhythm 10 %, eye-trace 7 %, 2D plane 5 %, 3D space 4 %. | Cut planner scores sentence starts / turns first; continuity rules are lower priority than the emotional beat. | Murch, *In the Blink of an Eye* (Silman-James); studiobinder.com/blog/walter-murch-rule-of-six | High (book) |
| **Average shot length** in films fell from ~8–10 s (1960s) to ~3–4 s (2005), and good editing has **1/f-like variation** (shot lengths correlated, not random, not uniform). | `rhythmStats` reports ASL, CV and lag-1 autocorrelation; a metronome (CV < 0.15) is flagged. | Cutting, DeLong & Nothelfer 2010, *Psychological Science* — pmc.ncbi.nlm.nih.gov/articles/PMC3485803; news.cornell.edu | High |
| Shorts cut-rate advice ("a change every 1.5–3 s", "MrBeast 38 → 23 cuts/min") comes only from vendor blogs, **no rigorous study**. | Keep our own measured numbers (Joseph 70.3 % with ASL ~2 s) as the guide; don't chase faster cutting. | vidiq.com, opus.pro, air.io blog posts | Low |
| **Cinemachine** composer: dead zone (no camera reaction), soft zone (camera eases), hard limit, per-axis damping, look-ahead with smoothing and "ignore Y". | `CameraOperator.ts` uses the same parameters and names. | docs.unity3d.com/Packages/com.unity.cinemachine@3.1/manual/CinemachinePositionComposer.html, …/CinemachineRotationComposer.html | High |
| **John Nesky, "50 Camera Mistakes"** (GDC 2014): never let the camera fight the player, avoid rotation the subject didn't cause, smooth with springs, keep the horizon level. | Operator damping on position before rotation; no roll unless asked. | gdcvault.com/play/1020460 | High |
| **Squirrel Eiserloh, "Juicing Your Cameras with Math"** (GDC 2016): shake = trauma² × smooth noise, trauma decays linearly; rotational shake reads stronger than translation. | `traumaAt`, `shake3` (noise, not `Math.random`). | gdcvault.com/play/1023146 | High |
| Real handheld motion is mostly **yaw and pitch** (rotation), small translation, energy ~1–15 Hz with a peak near 3–5 Hz; breathing ~0.25 Hz. | `handheld` / `breath` profiles are rotation-dominant. | Lensrentals blog 2013 (stabiliser tests); image-stabiliser patents | Medium |
| **Critically damped spring** step that is exact for any time step. | `critStep`, `smooth`, `smoothCam`. | ryanjuckett.com/damped-springs | High |
| **Dolly zoom**: keep the subject's frame height constant by moving the camera while changing focal length: distance = H / (2·tan(fov/2)). | `dollyZoom` (revelation beats, never on a holy face). | en.wikipedia.org/wiki/Dolly_zoom (Irmin Roberts, *Vertigo*) | High |
| **Pixar** picks real lens sets per film/character (Inside Out: Ultra Primes vs Cooke S4; Toy Story 4: a virtual Cooke look, spherical vs anamorphic). | Use a small consistent lens set (24/35/50/65/85) and give meaning to each. | theasc.com/articles/toy-story-4-creating-a-virtual-cooke-look; nofilmschool.com (2016 Pixar lenses) | High |
| **Arcane** (Fortiche): a written "camera bible", deliberate handheld imperfections in a CG camera, storyboards treated as binding. | Our `SHAKE_LIBRARY` + this doc = our camera bible. | awn.com interview (**fetch blocked here**: awn.com is not in the environment's allowed hosts — only the search snippet was read) | Medium |
| **Spider-Verse**: CG cameras behave like real rigs, with intentional lens choices and graphic framing. | Lens language + framed thirds. | theasc.com podcast/interview | Medium |
| **Block, *The Visual Story***: contrast and affinity of space, line, shape, tone, colour, movement, rhythm — build intensity toward the climax by increasing contrast. | Rhythm profile "accelerate"; sizes/angles widen in range toward the turn. | Bruce Block, *The Visual Story* (Routledge) | High |
| **Spielberg oners**: staging people in depth so one moving shot becomes several framings. | Stage two-shots in depth; `camPath` + operator for oners. | nofilmschool.com (Close Encounters oner); Every Frame a Painting | High |
| **Cut on action**, **J-cuts / L-cuts** hide cuts and carry emotion across them. | `cutOnAction` (cut 1/3 into the action), `jCut`, `lCut`. | adobe.com/creativecloud/video/discover/j-cut-and-l-cut.html; premiumbeat.com | High |
| **Reverent biblical film camera**: *The Passion of the Christ* (Deschanel: Caravaggio light, faces); *The Chosen* (handheld, intimate; around Jesus the scene "shrinks" — closer, quieter, the focus on the one He speaks to); *The Prince of Egypt* (the burning bush: God shown by light, sound and the world reacting). | `HOLY` presets: slow pushes, low 3/4, light from behind, steady camera, witnesses react first. | theasc.com/magazine/mar04/cover; creativecow.net and britishcinematographer.co.uk (The Chosen DP Akis Konstantakopoulos); blogs.umb.edu, decentfilms.com | Medium–High |
| Katz's "triangle system" for group conversations | Not used — only found in an AI summary, **unverified**. | — | Low |
| Official YouTube guidance on editing pace | **Not found**; only third-party claims. | — | — |

---

## 3. SHOT MENU per Bible-video beat

Sizes: EWS/WS/FS/MS/MCU/CU/ECU/INSERT (`ShotPresets.SIZE`). Lenses on our convention (vertical frame, 36 mm sensor height):
24 wide · 35 wide-normal · 50 normal · 65 portrait · 85 tele. Captions live at y 62–72 % → **eyes at y 30–38 %**.

| Beat | Shots (in order) | Lens / angle | Move | Avoid |
|---|---|---|---|---|
| **Hook (0–3 s)** | CU or MCU of the familiar figure/object the line names, eyes open → first cut **closer or a new angle** on the same subject (never wider) | 50–65 mm, eye or low 3/4 | push-in already moving on frame 0; landOn the key word | calm wide opener, frontal centred "school photo", a stranger |
| **Establishing a place** | EWS (place + hour) → WS with people in it → cut in on the subject | 24–35 mm, eye or slight high | slow truck/crane or `revealFromBehind` a foreground pillar/tree | empty void, a flat painted backdrop, holding > 3 s |
| **Dialogue between two** | two-shot **in depth** (camera ~45–50° off the line) → OTS A→B → OTS B→A (same `lineSide`!) → CU of whoever *reacts* → insert | 35 two-shot, 60–65 OTS/CU | hold, 1 % breathe; push on the turning line | side-by-side two-shot (won't fit 9:16), both facing the lens, cutting OTS with < 30° change |
| **Miracle** | CU witness eyes (reaction first) → MS/WS of the work → MCU of Christ calm (low 3/4) → insert of the healed hand/eye | 65 on witnesses, 35–50 on the work | push on the witness, **hold on Him**; light rises | shake, whip or punch on Christ; a disc of light at His head |
| **Teaching** | WS crowd + Christ (low, in depth) → `HOLY.teach` MCU low 3/4 → listener CU reacting → insert (the seed, the coin, the lamp) | 35 → 65 | slow push landing on the key word | eye-level frontal lecture; cutting away during His quote for > 2 s |
| **Crowd** | high WS (pattern, size) → FS group in depth (3 depth layers) → CU of one face in it | 24–35 high → 50 | slow arc 10–15° on the WS | a row of people; everyone looking the same way with no reason |
| **Journey** | EWS with the path (direction left→right kept for the whole trip) → FS tracking (`operate` follow, lead room) → feet/donkey insert | 24 → 35–40 | operator follow; truck parallel | changing screen direction mid-journey (`DIRECTION`), walking backwards |
| **Battle / threat** | worm or low WS of the threat (Goliath, Pharaoh's army) → MCU of the threatened (high) → impact on the clash | 24 worm, 50 high | `impact` shake ≤ 2 per video; whip ≤ 2 per video | gore; dutch on a holy figure; more than two impacts |
| **Death / grief** | high WS (smallness) → MS profile against light → CU of the mourner → insert (cloth, hand) | 35 high → 65 | slow pull-out, or a hold; `breath` only | ECU for shock; shake; fast cutting (use `breath-burst` rhythm: long holds) |
| **The cross** | `HOLY.crossFar` (high WS, storm) ↔ `HOLY.crossClose` (low MS 3/4 looking up), witness CUs, titulus insert | 35 / 50 | slow arc; quake only on Matt 27:51, halved | looking down at Him in mockery, dutch, punch-ins |
| **Revelation / the turn** | CU of the one who realises → `dollyZoom` (on a *non-holy* subject or a place) or a slow push → the proof insert | 65 → 85 | dolly-zoom 35→65 mm over 1.5–2.5 s, or crane up | revealing the answer before ~8 s; whip into a holy close-up |
| **Scripture on screen** | INSERT of the page/scroll squared to camera, words lit as spoken → back to the face that hears it | 85 insert | `rackTo` from page to face; slow push on the page | page cut off by the frame, under captions, angled so it can't be read |
| **Payoff / loop** | one shot on the last line (subject = frame-0 subject), camera still moving → `LoopWhip` into frame 1 | same lens as frame 0 | landOn the last word; cut 0.3–0.6 s after it | held tableau, fade, recap, a different subject from frame 0 |

---

## 4. What was built (files + how to use)

All in `src/engine/camera/` (import from `src/engine/camera`), pure functions of time, deterministic (no `Math.random`,
no linear easing). Typecheck: `npx tsc --noEmit -p . | grep src/engine/camera` → **clean**.

| File | What it does |
|---|---|
| `Lens.ts` | `fovFromMM` / `mmFromFov` (50 mm → 39.6°, 65 → 31°, 85 → 23.9°), `LENSES` + `LENS_MEANING`, `distanceForHeight`, `dofBlurPx` / `hyperfocal` / `dofLimits` (thin-lens), `projectPoint` (same maths as three.js), `frameAt` (exact screen placement at any elevation), `yawElevOf`. |
| `CameraOperator.ts` | `operate(t, spec)` — Cinemachine-style follow/aim: dead zone, soft zone, hard limit, critically damped springs (exact Juckett step, fixed 1/120 s from the shot start → deterministic on any frame), look-ahead `'auto'` (= 2/ω, cancels spring lag by reading the subject's *future* position), lead room, optional handheld/shake, `reverent`. `operateDebug` returns the zones in px for overlays. Also `smooth` / `smoothCam`. |
| `ShotPresets.ts` | `SIZE` + `ANGLE` tables with meaning and hold times, `shot(t, size, angle, opts)`, `otsShot(t, listener, speaker, lineSide)` (line-relative — safe across reverses), `HOLY` presets, `reverenceIssues`, `sizeFromH`, `angleFromElev`. |
| `Moves.ts` | `pushIn`, `punchIn`, `pullOut`, `arc`, `crane`, `tiltReveal`, `dollyZoom`, `lensZoom`, `translate` (truck/pedestal/dolly), `revealFromBehind`, `whipPan` (cam + blur), `rackTo`, `landOn` (a move ends on its word), `cutOnAction`, `jCut`, `lCut`, `moveCurve` (anticipation/overshoot), `MOVE_MENU`, `move2D` for 2D scenes. |
| `Shake.ts` | `shake3(t, layers, {reverent})` with profiles `handheld · breath · walk · footstep · impact · quake · sea · cart`, `traumaAt` (trauma² decay), `applyShake3`, `shake2D`, `SHAKE_LIBRARY` (use / frequency / amplitude / never). |
| `Continuity.ts` | `checkContinuity(shots)` → findings CAPFACE, HEADROOM, OFFFRAME (FAIL), LEADROOM, FRONTAL, ROW, REVERENCE (FAIL), LONG, JUMPCUT, MONOTONE, SIZEJUMP, DIRECTION, LINE, EYELINE, BUDGET; `blockingAscii`. |
| `EditRhythm.ts` | `planCuts(words, {profile, sections, firstCut})` → cut times (2 frames before the word), inner changes for long shots, stats; `rhythmStats` (ASL, CV, longest, lag-1), `checkRhythm(cuts, dur)`. Profiles: steady · accelerate · breath-burst · pulse-hold. |
| `CameraFrame.tsx` | `<CameraFrame roll dx dy blur>` — roll (dutch) with cover-scale so no edges show, whip blur. Identity at defaults. |
| `BlockingDiagram.tsx` | SVG top-down plan: actors (holy in red), gaze lines, numbered camera wedges with mm, dashed 180° lines. |
| `SamplePlan.ts` | John 21 shore demo: `DEMO_BAD` (line jump + jump cut) and `DEMO_GOOD` (passes). |
| `CameraUpgradeTest.tsx` | QA comp: live 3D follow of Peter walking (with dead/soft-zone overlays + caption band), a dolly-zoom, shake plots, blocking diagram + live findings, move curves, lens table. Stills checked at frames 60, 90, 255. |
| `tools/qa_continuity.ts` | CLI (see below). Exit code 1 on any FAIL. |

### Snippets

```tsx
import {shot, otsShot, operate, pushIn, shotFrame, dollyZoom, shake3, applyShake3, HOLY} from './engine/camera';

// 1. A low 3/4 close-up of Peter, eyes at y 34 %, 65 mm:
const cam = shot(t, 'CU', 'low', {h: PETER_EYES});

// 2. The reverse pair of a conversation — SAME lineSide on both, so the line is never crossed:
const a = otsShot(t, PETER_EYES, JESUS_EYES, 1);   // over Peter's shoulder onto Jesus
const b = otsShot(t, JESUS_EYES, PETER_EYES, 1);   // over Jesus' shoulder onto Peter

// 3. Follow a walking person like an operator (deterministic on any frame):
const follow = operate(t, {t0: 2.0, subject: (s) => peterHead(s), H: 2.9, yaw: 16, elev: 4, mm: 35,
  screen: {x: 0.5, y: 0.3}, lead: 0.13, deadZone: {x: 0.08, y: 0.06}, softZone: {x: 0.55, y: 0.4}, handheld: 0.5});

// 4. A slow push on Christ's key line that lands on the word:
const F = shotFrame('MCU', 'low', {h: JESUS_EYES, mm: HOLY.teach.mm, yaw: HOLY.teach.yaw, elev: HOLY.teach.elev});
const push = pushIn(t, {t0: T.line - 3, t1: T.keyWord, from: F, by: 0.85});

// 5. A cause-based shake, automatically gentle on holy beats:
const s = shake3(t, [{profile: 'quake', at: T.earthquake, amount: 0.6}], {reverent: true});
const shaken = applyShake3(cam, s);   // .roll → <CameraFrame roll={shaken.roll}>
```

### CLI

```bash
npx tsx tools/qa_continuity.ts --demo bad          # shows LINE + JUMPCUT + BUDGET findings
npx tsx tools/qa_continuity.ts --demo good --map   # PASS, with ASCII blocking maps
npx tsx tools/qa_continuity.ts docs/<video>/shots.json            # check a real shot plan
npx tsx tools/qa_continuity.ts --rhythm src/data/<name>_words.json --profile pulse-hold   # propose cuts
npx tsx tools/qa_continuity.ts --cuts 2.17,4.6,6.9 --dur 42.2     # check an existing cut list
npx tsx tools/qa_continuity.ts --write-demo out/shots_demo.json   # example JSON format
```

Results today: `--demo bad` → 4 WARN (line jump on the OTS, cascade, jump cut 8° ×1.13, only one insert);
`--demo good` → PASS 0/0/0 (9 shots, ASL 1.78 s, CV 0.32, 6 sizes, 4 angles). Joseph's real cut list → one WARN
(a 4.6 s shot). Operator test: a walking subject stays between x 0.37–0.43 of the frame with no overshoot at the stop.

### Root registration (proposed — `src/Root.tsx` was not edited)

```tsx
import {CameraUpgradeTest} from './engine/camera/CameraUpgradeTest';
<Composition id="CameraUpgradeTest" component={CameraUpgradeTest} durationInFrames={300} fps={FPS} width={W} height={H} />
```
Render a still in the cloud with `--gl=swangle`.

---

## 5. Prioritised next steps + proposed patches

1. **P1 (fix, small) — `overShoulder` docstring / line-relative side.** In `src/engine/Stylized3DEnvironment.tsx`, change the
   comment "Keep the same side for the whole exchange" to: *"`side` is relative to the listener's own right shoulder. For a
   reverse pair, FLIP `side` (or use `otsShot(…, lineSide)` from src/engine/camera, which is line-relative)."* Optionally add
   a `lineSide` parameter that computes `side` from the line normal. Default output unchanged.
2. **P2 — register `CameraUpgradeTest` in Root** (lines above).
3. **P3 — hook `qa_continuity` into `tools/qa_all.py`**: when `docs/<video>/shots.json` exists, run
   `npx tsx tools/qa_continuity.ts docs/<video>/shots.json` in FULL and FINAL modes; FAIL blocks delivery.
4. **P4 — shot plans as JSON**: have the shot table (retention-script §3.6 / shot-design) emit `docs/<video>/shots.json`
   (format: `--write-demo`), so the checker runs before any render.
5. **P5 — shot-design skill**: add a lens-mm column to §3 (EWS 28 · WS 35 · FS 40 · MS 50 · MCU 60 · CU 65 · ECU/insert 85),
   the "two-shot in depth, not side by side" rule, and the "same `lineSide` on both OTS shots" rule.
6. **P6 — `frameOn` exact variant**: an opt-in `exact: true` that uses `frameAt` (camera-up shift) so low/high angles put
   the eyes exactly at `faceY`. Default unchanged.
7. **P7 — unify shakes**: new scenes use `Shake.ts` only; keep the three old systems for old videos (pixel-identical).
8. **P8 — variation engine**: map its camera-grammar + edit-rhythm dimensions directly to `planCuts(profile)` and
   operator/`HOLY` presets, and log the measured ASL/CV per video in `docs/variation_log.md`.
9. **P9 — DOF from lens**: feed `dofBlurPx(distance, {mm, fStop, focus})` into `SceneWrapper`'s focus planes instead of
   hand-set blur numbers.
10. **Network note**: add `awn.com` to the environment's allowed hosts if more Arcane/animation-camera interviews are wanted.

---

## 6. Rules for Claude (checklist for every Christian-channel video)

- [ ] Plan shots per beat from the **SHOT MENU** (§3); every move has a reason and **lands on its word** (`landOn`).
- [ ] Name a **lens** for every shot (24/35/50/65/85); CUs are 60–85 mm, never a wide lens on a face.
- [ ] **Eyes at y 30–38 %** (never in the caption band 60–74 %); headroom kept in MS and closer.
- [ ] Conversations: two-shot **in depth** + OTS both ways with the **same `lineSide`**; cross the line only on purpose
      (tag `crossLine`) with a visible move or neutral shot.
- [ ] Cutting to the same subject: **≥ 30°** angle change or a clear size change (×1.45), else it's a jump cut.
- [ ] Journeys keep one **screen direction**; walks use `operate` with lead room.
- [ ] No frontal centred "school photo" except deliberate icon/address shots (tag `icon`/`address`).
- [ ] Coverage budget: ≥ 3 angles, ≥ 4 sizes, ≥ 2 inserts per video.
- [ ] Rhythm: first cut 1.8–3.2 s; no shot > ~3.5 s without an inner change; CV ≥ 0.2 (not a metronome);
      choose the profile with the variation engine.
- [ ] Shake by **cause** only; ≤ 2 impacts and ≤ 2 whips per video; **`reverent: true`** on every holy beat.
- [ ] Holy figures: `HOLY` presets; no dutch, no punch/whip/dolly-zoom, no impact shake, no ECU for shock, no high angle
      outside cross/grief/prayer; witnesses react first; light from behind, never a disc at the head.
- [ ] Run `npx tsx tools/qa_continuity.ts docs/<video>/shots.json` before rendering and fix every FAIL and real WARN;
      then the usual `qa_shots.py` / `qa_motion.py` on the draft.

---

## 7. Honest limits

- The continuity checker works on the **planned cameras and actor positions**, not on the rendered pixels; a wrong plan
  file gives wrong results. `qa_shots.py` / `qa_motion.py` still check the real video.
- The 2D rig characters face the lens more than a real actor would; `FRONTAL` will fire often until scenes use
  `turnMode="threeQuarter"`.
- Shorts cut-rate numbers from blogs are weak evidence; our own retention numbers decide.
