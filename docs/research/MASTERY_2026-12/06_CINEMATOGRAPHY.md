# Mastery 6/7 — CINEMATOGRAPHY: what makes camera work exceptional, and how we do it every time (2026-12-18)

Owner's brief: "one more super hard look over and search on what would make this channel exceptionally above others with how
the camerawork is in each video and how to approach that each time … learn all crucial and majorly important and game changing
aspects of filming/cinematography."

**Short answer, in plain words.** Top films don't just "move the camera a lot". They decide, before shooting, a CAMERA LANGUAGE
for the story — which heights, lenses and moves belong to which character — and then let that language get bolder exactly where
the story gets more intense, and calmer where it rests. Our videos did the opposite: the same push-in on almost every shot,
everyone facing the lens at eye level, and a plan on paper that the picture never actually showed. The fix is a per-video
CAMERA LANGUAGE CARD, a checker that measures it, real lens maths in 3D (crane reveals, foreground wipes, rack focus, scale
shots), and an eye-trace checker for every cut.

What was built (all opt-in; old videos unchanged):
- `src/engine/camera/CameraLanguage.ts` + `tools/plan_camera.ts` — grammars, card, `planShots`, `checkCameraPlan`, `--audit`.
- `src/engine/camera/Rigs.ts` — `jibArc`, `craneReveal`, `wipeWalker`/`wipeCoverage`/`wipeTime`, `rackFocus`/`stageFocus`,
  `RIG_H` (shot sizes for our big-headed rig), scale kit `scaleFrame`/`scaleReads`/`giantTime`/`giantRenderScale`/`hazeAmount`.
- `World3DStage focus={…}` (opt-in depth of field per canvas and per character) + a bug fix in its shadow-only canvases
  (late-loading glTF props drew as black objects over people).
- `tools/qa_eyetrace.py` — the focal point before vs after every cut.
- QA comp `CinematographyTest` (6 scenes). Skill refs: shot-design/references/CAMERA_DOCTRINE.md, CAMERA_LANGUAGE_CARD.md,
  VERTICAL_COMPOSITION.md, LENS_AND_MOVE_MEANING.md. Goliath: `docs/goliath/camera_card_v3.json`, `docs/goliath/camera_plan_v3.md`.

---
## 1. Research — the game-changing ideas (with how strong the evidence is)

### 1.1 The camera has a planned personality that follows the story (STRONG — primary sources)
- **Pixar, *Inside Out*** — Patrick Lin, "The Ins and Outs of Inside Out's Camera Structure", SIGGRAPH 2015 Talks
  (https://history.siggraph.org/wp-content/uploads/2022/10/2015-Talks-Lin_The-Ins-and-Outs-of-Inside-Outs-Camera-Structure.pdf):
  the camera's arc parallels the emotional ups and downs; two visual languages built by CONTRAST (the Mind World: controlled
  dolly/track/crane, idealised lenses; the Real World: handheld/Steadicam, imperfect focus pulls, real lens distortion);
  every scene rated 0–10 for visual intensity; the SCALE progression flips in Act 2.
- **Bruce Block, *The Visual Story*** (Focal Press; chapter "Contrast and Affinity":
  https://www.oreilly.com/library/view/the-visual-story/9780240807799/009_9780080551692_chapter2.html; UT Austin teaching wiki
  "Graphing Visual Structure": https://cloud.wikis.utexas.edu/wiki/spaces/rtf318/pages/80021989/Graphing+Visual+Structure):
  seven visual components (space, line, shape, tone, colour, movement, rhythm); the more contrast, the more visual intensity;
  plan an intensity graph against the story graph.
- → BUILT: `CameraLanguageCard.sections[].intensity`, `cameraContrast()`, Spearman check `INTENSITY` (ρ ≥ 0.3), `intensityGraph`.

### 1.2 Every move needs a reason; stillness is a tool (STRONG — practitioners)
- **Roger Deakins**: "if the camera moves it's got to be for a reason"; he admires Bresson's stillness; the held shots in
  *Sicario* build tension (Hazlitt interview https://hazlitt.net/node/10611811; NPR 2009
  https://www.npr.org/2009/10/29/114249616/roger-deakins-keeping-an-eye-on-the-small-things).
- **Hayao Miyazaki** on "ma" — the emptiness between the claps; non-stop action is just busyness (Roger Ebert interview 2002,
  https://www.rogerebert.com/interviews/hayao-miyazaki-interview).
- → BUILT: `MOVE_MEANING` (why + energy + holy-ok for 19 moves), `NO_REASON`, `NO_STILLNESS`, `MOVE_MONOTONY` (> 40 %).

### 1.3 Editing: emotion first, eye-trace guards the cut (STRONG — editors + eye-tracking science)
- **Walter Murch, Rule of Six** (*In the Blink of an Eye*): emotion 51 %, story 23 %, rhythm 10 %, eye-trace 7 %, 2D plane 5 %,
  3D space 4 % (summary: https://studiobinder.com/blog/walter-murch-rule-of-six). In fast cutting eye-trace matters far more
  (No Film School 2018 with editor Jeff Bartsch: https://nofilmschool.com/2018/08/editing-eye-trace-mind-rule-six-incorrect).
- **Tim J. Smith 2012**, "The Attentional Theory of Cinematic Continuity", *Projections* 6(1):1–27
  (https://ualresearchonline.arts.ac.uk/id/eprint/21187/): motion, gaze, pointing, sound and turn-taking pull attention across a
  cut, which is why continuity editing feels invisible. **Smith & Henderson 2008**, "Edit Blindness", *Journal of Eye Movement
  Research* 2(2) (https://doi.org/10.16910/jemr.2.2.6): cuts that follow continuity rules are missed more often.
- **Mital, Smith, Hill & Henderson 2011**, *Cognitive Computation* 3:5–24 — gaze clustering in dynamic scenes is predicted best
  by motion/flicker (https://homepages.inf.ed.ac.uk/rhill2/pubs/Mital_(2011)_Clustering_of_gaze_during_dynamic_scene_viewing.pdf).
  **Loschky, Larson, Magliano & Smith 2015**, "What Would Jaws Do? The Tyranny of Film", *PLoS ONE* — viewers look at the same
  place at the same time (https://pmc.ncbi.nlm.nih.gov/articles/PMC4659561). **Tseng et al. 2009**, *Journal of Vision* 9(7):4 —
  a strong centre bias right after cuts in fast-cut clips (https://ilab.usc.edu/publications/Tseng_etal09jov.html).
- → BUILT: `tools/qa_eyetrace.py` (motion + contrast + skin saliency, centre prior, caption band masked) and `EYE_JUMP` in the planner.

### 1.4 Lens, height and angle carry meaning (MIXED — practice strong, lab effects smaller)
- **Emmanuel Lubezki**: *The Revenant* mostly on very wide lenses close to the actors to keep the land and the person together;
  Malick–Lubezki rules: natural light, backlight, deep focus, wide primes close, no zooms (ASC Nomadland blog
  https://theasc.com/blog/the-film-book/nomadland-1-new-naturalism).
- **Janusz Kamiński**, *Saving Private Ryan*: 45°/90° shutter, about 90 % handheld (ASC Aug 1998 https://theasc.com/magazine/aug98/saving/pg3.htm;
  DGA https://www.dga.org/craft/dgaq/issues/1103-fall-2011/shot-to-remember-saving-private-ryan).
- **Hoyte van Hoytema**, *Oppenheimer*: faces as landscape; when everything is a close-up the extreme close-up must be saved
  (CineD https://www.cined.com/emotional-close-ups-of-oppenheimer-conversation-with-cinematographer-hoyte-van-hoytema/).
- **Kurosawa**: long lenses and several cameras from *Seven Samurai* on; compression stacks layers (https://akirakurosawa.info/?p=9487).
- **Bryan, Perona & Adolphs 2012**, *PLoS ONE* 7(9):e45301 — faces photographed from close (wide lens, inside personal space) are
  judged less trustworthy and competent (https://pmc.ncbi.nlm.nih.gov/articles/PMC3448657) → holy/trusted faces on 65–85 mm from further back.
- **Kraft 1987**, *Memory & Cognition* 15:291–307 — low angles make subjects seem stronger; **Baranowski & Hecht 2018** found the
  effects smaller and mixed (https://experimental.psychologie.uni-mainz.de/files/2024/06/2018BaranowskiHecht_Camera_Angle.pdf).
  We use angles for meaning but never expect them alone to carry a scene.
- → BUILT: grammar role rules (sizes, elev, mm, camera height), `LENS_AND_MOVE_MEANING.md`.

### 1.5 Scale is made by the camera (STRONG — practice)
- *Godzilla* (2014): monsters shown from the humans' ground-level vantage, with recognisable foreground objects
  (ASC https://theasc.com/article/king-of-the-monsters-2014/). PremiumBeat "illusion of scale": low angle, crop the subject by the
  frame, reference objects, atmospheric haze, slower motion — *Pacific Rim* slowed giant actions (1–2 s vs 0.5 s for a human)
  (https://www.premiumbeat.com/blog/cinematography-tip-creating-the-illusion-of-scale/). Dynamic similarity (Froude number,
  Alexander & Jayes 1983): a body L times bigger moves √L times slower at the same effort.
- → BUILT: `scaleFrame`, `scaleReads` (camera below his eyes AND ≥ 1.35× a reference man at the same depth or crown cut by the
  frame top), `giantTime`, `hazeAmount`, and the `scale-contrast` grammar with a FLIP.

### 1.6 Staging in depth (STRONG — practice)
Spielberg's long takes stage people at different depths and move them instead of cutting (No Film School breakdowns of
*Close Encounters* and *Raiders*); Kurosawa's layered frames; the triangle. In 9:16 depth is the only generous axis.
→ `VERTICAL_COMPOSITION.md`; checker keeps `ROW`/`FRONTAL` from Continuity.ts.

### 1.7 Animation cinematography (STRONG — makers)
*Spider-Verse*: a virtual camera with a real sensor, focal length and aperture, out-of-focus as a style; *Arcane*: storyboards
bind the camera, simulated handheld, shakes, lens flares and smears; *Klaus*: painted light; Ghibli: restraint and "ma";
*The Prince of Egypt*: the burning bush shown by light and the world reacting, the Red Sea mixed 2D/3D. → our camera works in
real millimetres (`Lens.ts`), DOF is real thin-lens maths (`dofBlurPx`), reverence = restraint.

### 1.8 Vertical 9:16 (WEAK evidence — practitioner guides)
StudioBinder (https://www.studiobinder.com/blog/vertical-video/), an IAFOR EuroMedia 2019 paper
(https://papers.iafor.org/wp-content/uploads/papers/euromedia2019/EuroMedia2019_52556.pdf): depth over width, push-ins along z,
split two-shots, faces higher. Treated as craft advice, combined with the strong eye-tracking findings above.

### 1.9 Top Shorts vs premium
Top Shorts channels cut fast and centre everything (smooth eye-trace, low craft). Premium animation adds: a planned language,
stillness at the key beat, depth layers with foreground, motivated light, reserved extremes. Our edge must be the second set
while keeping the first set's pace (ASL ~2–2.5 s).

---
## 2. The doctrine
See `.claude/skills/shot-design/references/CAMERA_DOCTRINE.md` (12 laws + the approach checklist) — the version Claude loads.

---
## 3. Audit — David vs Goliath v2 (`out/goliath/goliath_v2_final.mp4`, 50.2 s, 19 planned shots)
Evidence: 2-fps contact sheets `out/mastery/cine/audit/sheet_1.jpg`, `sheet_2.jpg`; frames at every cut
`out/mastery/cine/audit/cuts/`, `cutpairs_1..3.jpg`; eye-trace sheet `out/mastery/cine/audit/goliath_v2_eyetrace.png`.
Score per shot (0–10): meaning of angle/size, motivated move, depth layers, scale, cut in/out.

| shot | time | plan said | the picture shows | score | note |
|---|---|---|---|---|---|
| S1 hook | 0–1.8 | FS worm's-eye −48°, push | frontal eye-level Goliath, centred, a slow push | 5 | headline good; no low angle visible; no reference man → no scale |
| S1b coat | 1.8–4.2 | insert, push | coat + shekel card, push | 6 | good proof; the 3rd push in a row |
| S2 flash-fwd | 4.2–6.7 | CU, push | CU frontal + stone | 5 | eye level (scale lost); flash-forward idea good |
| S3 ledger | 6.7–11.0 | FS, push | full figure, gear list | 5 | 4.4 s, long; frontal |
| S4 forty days | 11.0–15.0 | WS high 24°, truck | wide, Goliath barely taller than his bearer | 4 | scale fails in the shot meant to show it |
| S5 nobody went | 15.0–16.1 | MS, push | soldiers frontal | 5 | a row; a push where a hold says "shame" better |
| S6 David arrives | 16.1–19.1 | FS, truck | David walking, facing the lens | 4 | eye jump 0.50 into it; walking but facing camera (direction unclear) |
| S7 Saul's armour | 19.1–21.4 | MS low, push | Saul + David frontal | 5 | good idea, flat staging |
| S7b off | 21.4–22.7 | MCU, push | helmet off | 6 | the action reads |
| S8 stones | 22.7–25.8 | POV insert, hold | overhead hand + stones | 7 | the one POV; strong |
| S9 OTS | 25.8–30.3 | OTS, push | David's huge shoulder, Goliath small and far | 3 | scale INVERTED; eye jump 0.35 |
| S10 sling | 30.3–32.4 | MS low, push | David frontal + sling | 5 | eye jump 0.40 |
| S11 Judges card | 32.4–36.0 | insert, push | verse card + hair | 6 | readable; eye jump 0.38 |
| S12 except here | 36.0–40.0 | CU, push | forehead ring, dimming | 6 | the answer reads; near jump-cut with S13 |
| S13 the hit | 40.0–41.6 | MCU, hold | eyes shut, stone | 5 | eye level (scale); a hold — good |
| S13b the fall | 41.6–43.6 | FS, hold | a tiny figure falling in an empty wide | 4 | the climax is one of the calmest shots |
| S14 never thanked | 43.6–45.8 | MCU, push | David frontal | 5 | eye jump 0.40 |
| S15 why | 45.8–47.7 | MS arc | David points up | 5 | near jump-cut (MS → MS) |
| S16 payoff | 47.7–50.1 | CU low push + loop whip | David CU, whip into frame 0 | 5 | a whip on David (reverence guard says no) |

Numbers: `plan_camera --audit` — pushIn 12/19 (63 %; the checker counts S16 "slow push … LoopWhip" as its whip), holds 3,
SCALE WARN on S2/S4/S9/S13, EYE_JUMP WARN on S10/S11, REVERENCE FAIL on S16 (the loop whip-pans off David's face — the v3 plan
replaces it with an eye-trace match cut), camera-vs-story ρ = −0.23. Result: 1 FAIL, 8 WARN. `qa_eyetrace --plan`: mean jump 0.23 frame widths, 50 % smooth, 5 WARN cuts (16.10, 25.83, 30.33,
32.40, 43.63), score 38/100. `qa_shots`: ASL 2.28 s, 5 shots > 3.5 s, REPEAT #3/#5, CAPFACE at 8 moments.

**The key finding:** the camera PLAN was decent and passed `qa_continuity`, but the flat 2D set cannot show a low angle, a 3/4
turn or an OTS — so the plan and the picture disagreed. Plans must be checked against the picture (step 5 of the checklist), and
Goliath v3 should be built in 3D (`docs/goliath/camera_plan_v3.md`).

### Older video — Christmas v4 (`christmas_v4_final`, 54.6 s; 1-fps sheet `out/mastery/cine/audit/xmas_sheet.jpg`)
Mostly frontal document inserts and frontal people; the Saturnalia shot stands six people in a row facing the lens; no foreground
layers, no stillness by design, no change of height or lens to mark the answer. Same family of faults: one camera behaviour for
the whole video.

---
## 4. Verification of what was built
- `CinematographyTest` rendered (stills `out/mastery/cine/test1..3/`, video `out/mastery/cine/render/cinematography_test.mp4`)
  and looked at at full size and phone size: see the report at the end of this file (§6).
- Pixel-identical checks with every new option off: see §6.

## 5. Honest limits
- Depth of field is per CANVAS (back set, each mid band, foreground) and per character, not per pixel: the floor under a sharp
  person is blurred like the whole back set. Good enough for racks between layers; not for a slow focus walk across the floor.
- `qa_eyetrace.py` is a saliency model (motion + contrast + skin colour + centre), not real eye tracking; it found the focal
  point correctly on the Goliath v2 cuts we checked by eye, but it can pick a bright prop over a face. Read its sheet.
- `checkCameraPlan` checks the PLAN. Only the picture proves the plan (look at the cut pairs).
- The storybook rig's big heads mean real-world shot-size tables frame too tight: use `RIG_H`.
- Vertical-video composition evidence is practitioner advice, not experiments.

## 6. Verification log
**Pixel-identical (every new option off):** re-rendered with `GL=angle node tools/stills.mjs` into `out/mastery/cine/after/` and
compared with `out/mastery/cine/before/` (rendered before any change): LivingWorldTest frame 600, GoliathVideo frame 400,
CameraUpgradeTest frames 0 and 90 — mean abs diff 0.000000, max 0, 0 differing pixels on all four. (The ShadowOnly `useFrame` fix
in World3D did not change LivingWorldTest 600.)

**Rig maths (tsx script):** `scaleFrame` for a 2.9 m man from 1.5 m eye height on 24 mm → 2.25 m away, crown at −0.03, feet at
0.84 of the frame height (exactly as asked); `scaleReads` → ok, 1.88× the reference man, elev −28°; the same pair from an
eye-level camera → not ok ("camera at/above his eye line"). `wipeTime` finds the frame the wiper crosses screen x 0.5 exactly
(1.500 s → x 0.500). `rackFocus` holds then eases between keys (1.30 … 4.10 … 5.30 … 22.0). `jibArc` swings and booms on its arm.

**CinematographyTest** (900 f): stills `out/mastery/cine/test1..4/`, video `out/mastery/cine/render/cinematography_test_v2.mp4`,
phone-size sheet `out/mastery/cine/render/ph/_phone.jpg`. Looked at full size and at 270×480:
1 dolly-zoom — face stays MCU while the street grows behind (works). 2 crane — starts on the wall, rises over it at ~1 s and lands
on the stall + town (works). 3 foreground wipe — the near porter (now out of focus) covers 100 % of the frame at the cut, the
cut is invisible (works). 4 rack focus — jar sharp/pair soft → pair sharp → town sharp; the jar was first too big and central
(fixed: smaller, lower right). 5 OTS both ways, same side of the line — shoulder frames the face both ways (shot 2's near
headcloth is large but reads). 6 scale — WRONG (eye level, alone) reads as a normal soldier; RIGHT (1.5 m, 24 mm, crown cut,
reference man) reads giant.
- `qa_motion.py`: M1 camera pops none · M2 linear none · M6 all-stop none (v1 had 3 — fixed with a slow drift after the crane
  and a dolly through the rack-focus shot) · M4 "snaps" at 17.6/22.3/28.6/29.9 s = blinks and mouth changes (checked by eye at
  full size, `out/mastery/cine/m4/`) — not pops · M3/M7 at 12.0–12.5 s = the wiping porter crossing the lens (intended; now blurred).
- `qa_shots.py`: the only FAIL is "first cut at 5.0 s" — the test comp is six 5-second demos, not a Short; ASL 3.75 s for the same reason.
- `qa_eyetrace.py --cuts …`: mean jump 0.19 frame widths, 0 WARN, score 99/100.
- `plan_camera.ts`: Goliath v3 card PASS (0 FAIL, 0 WARN, ρ 0.85); Goliath v2 shots.json audit 1 FAIL (whip on David), 8 WARN, ρ −0.23.
- Christmas v4 eye-trace: mean jump 0.22, 4 WARN cuts (12.37, 45.17, 48.60, 51.67 s), score 50.
- Type check: no errors in the touched files. Code-check hook: clean.
