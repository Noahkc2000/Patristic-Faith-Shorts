# 06 · A BODY THAT BENDS LIKE A BODY — research for task T06 (2026-12-18)

Christian channel (Lampstand). This is the RESEARCH half of T06. No code was changed. A programmer should be able to build
from Section B and C without opening the sources.

**How to read the numbers.** Every number carries one of these labels:

| Label | Meaning |
|---|---|
| **M** | Measured in a published study or reference table (link given) |
| **R** | Rule of thumb from drawing or animation teaching (link given), no measurement behind it |
| **G** | Worked out by geometry from the rig's own segment lengths (thigh 118, shank 110, ankle 8, trunk 200). Exact for the rig, not a fact about people |
| **E** | My estimate. No source found. Tune by eye on the QA sheet |

Rig facts used throughout (`src/characters/Person.tsx`, `src/engine/motion/Gait.ts`, `Balance.ts`): 400 u = 1 m, feet y 0, hip
joints y −236 (x ±40), waist vertex of the robe path y −300 (x ±122), shoulder joints y −405 (x ±80, or ±94 with
`roundShoulders`), neck pit y −436, head centre y −545, head radius 125, hem ±138 at y −8, feet centres x ±52, arm reach 189
(upper 97 + forearm 92). Up is negative y. "Screen-left" = negative x on an unflipped figure (the same side `Balance.ts` calls `'l'`).

---

## SECTION A — What the sources say

### A0. What the repo already covers, and what is missing

| Topic | Already recorded (do not redo) | Missing until now |
|---|---|---|
| Contrapposto | Qualitative rule in `animation-physics/references/01_BODY_MECHANICS.md` Part F; "pelvis 3°, shoulders −3°, shift every 4–6 s" in `biomechanical-acting/SKILL.md` §3; `weightShift()` in `Balance.ts` returns `hipTilt 5·k`, `shoulderTilt −3·k`, `headTilt −2.4·k` — but the rig cannot draw them, so today contrapposto is a whole-body lean | Offsets in rig units, where the neck lands over the foot, the free knee, what the flank does, a preset |
| Spine | "Most twist is thoracic; a forward look is 60 % hips, 30 % lower back, 10 % neck" (`01_BODY_MECHANICS.md` Part C); look-turn chain measured on CMU mocap: chest ≈ 52 % of the head turn, hips ≈ 42 % (`docs/research/MASTERY_2026-12/02`) | Degrees per region and per direction; a comfortable range |
| Pelvis in gait | `Gait.ts gaitAngles()` already outputs `pelvisYaw ±4`, `pelvisDrop ±5`, `trunkYaw ∓2.5`, bob 5 cm, sway 5 cm; nothing draws them | A check of those numbers against measurements (done below: they are inside the measured ranges) |
| Sit, kneel, crouch, prostrate | Step-by-step descriptions in `03_LOCOMOTION_FALLS_LIFTING.md` Parts D–E and `05_ACTIVITIES.md` Part F; `MotionLibrary.ts` has `SIT_DROP 84`, `KNEEL_DROP 104`, `CROUCH_DROP 42`, `prostrate` fold 52° | Joint angles, joint positions, a real drawn body for each |
| Reclining at table | Staging in `src/lore/02`, `04`, `06` and `05_ACTIVITIES.md` Part G (left elbow, right hand, feet away) | Body geometry, which side of the screen the head is on, sources |
| Drapery | Fold names and one line each in `01_BODY_MECHANICS.md` Part I | Where each fold goes on a belted tunic + mantle per pose; a drawing recipe |
| Rig technique | `docs/research/2026-12-18_UPGRADE/01_BODY_MOTION.md` (d) lists patches P4 hem stride (built, opt-in `robeStride`), P5 pelvis/shoulder layer, P8 corrective shapes, P9 legs mode; `02_BENCHMARK.md` C4, C5 say "split pelvis and ribcage, weight the robe to leg bones" | How to do it in SVG, in numbers |
| Silhouette | `frame-critic` and `07_RIG_ARMS…` mention it in passing | A test procedure and pass rules |

### A1. Contrapposto and the line of action

| # | Finding | Value | Label | Source |
|---|---|---|---|---|
| 1 | Pelvis and ribcage tilt opposite ways; one leg straight and loaded, the other bent and loose | qualitative | R | [Osti, Understanding contrapposto](https://robertoosti.com/understanding-contrapposto/) · [Life Drawing Academy](https://lifedrawing.academy/drawing-lessons/contrapposto) |
| 2 | The hip over the loaded leg goes UP; the shoulder on that side goes DOWN | qualitative | R | [Life Drawing Academy](https://lifedrawing.academy/drawing-lessons/contrapposto) |
| 3 | Head, ribcage and pelvis are three axes that zigzag | qualitative | R | same |
| 4 | The loaded leg is never vertical; it slants | qualitative. In our rig it works out to 4.7° inward at full contrapposto | R + G | same |
| 5 | A contrapposto figure is slightly shorter than the same figure standing square | qualitative. In our rig the pelvis centre drops 6 u | R + G | same |
| 6 | Balance check: a plumb line from the pit of the neck lands on the loaded foot. Standing square, it lands midway between the feet | position rule | R | Bridgman and Erik Gist, via [search summary of figure-drawing texts](https://ia600707.us.archive.org/24/items/BridgmansCompleteGuideToDrawingFromLife_201812/Bridgman%27s%20Complete%20Guide%20To%20Drawing%20From%20Life_text.pdf) · [Life Drawing Academy](https://lifedrawing.academy/drawing-lessons/how-to-draw-person) |
| 7 | **No source gives the tilt in degrees.** Five life-drawing and animation sources all say "measure by eye" | — | — | see Section D |
| 8 | Measured anchor: side-to-side pelvic tilt in ordinary walking, total swing | 6–11° in the literature; one lab: mean 7.4°, SD 2.5°, range 1.9–12.5°. So ±3 to ±5.5° each way | M | [Lewis et al., The human pelvis in gait (PMC5545133)](https://pmc.ncbi.nlm.nih.gov/articles/PMC5545133) |
| 9 | Measured anchor: standing with even weight, the pelvis is level | ≈ 0° | M | same (citing Michaud 2000) |
| 10 | Measured anchor: "level" standing in healthy adults on X-ray | 0–5.6°, median 2.0° | M | [Slight pelvic obliquity is normal (PMC10229507)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10229507) |
| 11 | Pelvis slides sideways over the standing foot before the other foot lifts | 5–8 cm (already in the repo: `Balance.ts` header, `01_BODY_MECHANICS.md` Part G) | M (repo) | repo |
| 12 | Tilt that reads with our 8 u outline: the height difference across the part should be at least 1.5 × the outline | pelvis (250 u wide) ≥ 2.8°; shoulders (188–234 u) ≥ 3–3.7° | E | my arithmetic |

**What to take from A1.** Use 7° pelvis / 5° shoulders at full strength (Section B3). That is above the walking range (row 8), which is
right for a held, relaxed stance, and above the visibility floor (row 12). The repo's current 3°/−3° and the default output of
`weightShift()` (3° / −1.8° at its default amount 0.6) sit AT or UNDER the visibility floor, which is one reason nobody would
see a contrapposto even after the rig can draw it.

### A2. Spine range of motion

One side, in degrees. "Max" is the upper end for healthy young adults. "Comfortable" is one third to one half of max (the
brief's rule; label R) and is what everyday acting should use.

| Region | Flexion (forward) max | Extension (back) max | Side bend max, each side | Rotation max, each side | Label | Source |
|---|---|---|---|---|---|---|
| Neck (cervical) | 64 | 63 | 49 | 85 | M | [Anatomy Standard, ROM of spine](https://anatomystandard.com/biomechanics/spine/rom-of-spine.html) (compiled from in-vivo studies; reference list includes White & Panjabi 1990 and Kapandji 1974) |
| Mid back (thoracic) | 26 | 22 | 30 | 47 | M | same |
| Lower back (lumbar) | 65 | 31 | 30 | 15 | M | same |
| Clinical "normal" tables (lower, older adults included): neck 45–60 / 45–75 / 45 / 80; lower back 60 / 25 / 25 | | | | | M | [ROM normal values table](https://www.sncc.ca/resources/Documents/Dragon%20Boat/2024%20CCWCs/range%20of%20motion%20normal%20values.pdf) |

| Region | Comfortable flexion | Comfortable extension | Comfortable side bend | Comfortable rotation |
|---|---|---|---|---|
| Neck | 20–30 | 20–30 | 15–25 | 30–40 |
| Mid back | 9–13 | 7–11 | 10–15 | 15–23 |
| Lower back | 20–32 | 10–15 | 10–15 | 5–8 |
| **Chest relative to pelvis (mid + lower)** | **30–45** | **18–26** | **20–30** | **20–30** |

Two facts that change how the rig should bend:

- **Twist lives in the chest and neck, not the waist.** Lower back 15° max against 47° mid back and 85° neck (row values above).
  So a "twist" control should turn the ribcage and leave the belt almost still.
- **Forward bend: the spine goes first, the hips take over.** The lower back contributes about 2.5 × the hips in the first 30° of
  a forward bend and about 1.3 × at 90–120°; over a full bend the hips supply about 65 % (M, from search summaries of
  [PMC7064356](https://pmc.ncbi.nlm.nih.gov/articles/PMC7064356) and [PMC5637395](https://pmc.ncbi.nlm.nih.gov/articles/PMC5637395); not read in full, see D).
  This corrects the repo's "60 % hips" for SMALL leans: for a lean under 30° curve the back (about two thirds) and hinge the hips
  a little (about one third). Keep "hips dominate" for deep bows.

### A3. Pelvis motion

| Action | Finding | Value | Label | Source |
|---|---|---|---|---|
| Walking | Rotation seen from above (yaw), total swing | literature 3–14°; one lab mean 9.5°, SD 2.9°, range 4.0–16.8°. So about ±5° | M | [PMC5545133](https://pmc.ncbi.nlm.nih.gov/articles/PMC5545133) |
| Walking | Side tilt (list), total swing | 6–11°; mean 7.4° (±3.7°) | M | same |
| Walking | Front-back tilt, total swing | 2–5°; mean 4.3° | M | same |
| Walking | The pelvis drops on the side of the leg that is in the air, just after the other foot lands | direction only | M | [Univ. of Oklahoma gait pages](https://ouhsc.edu/bserdac/dthompso/web/gait/knmatics/detdrop.htm) |
| Walking | Body centre moves up-down / side-side | about 5 cm / about 6 cm (the repo's `Gait.ts` uses 5 / 5; a second source in the repo says 4) | M | [Univ. of Oklahoma](https://ouhsc.edu/bserdac/dthompso/web/gait/knmatics/gait.htm) |
| Standing | Resting forward tilt of the pelvis | 11–13° | M | PMC5545133 |
| Sitting on a chair | The pelvis rolls BACK and the hollow of the lower back halves: sacral slope 34° → 19.5°, pelvic tilt 14° → 34°, lumbar curve 43° → 21° | pelvis rolls back about 15–20°; lower-back hollow loses about 22–25° | M | [Standing vs sitting alignment, 2,020 patients (PMC10999916)](https://pmc.ncbi.nlm.nih.gov/articles/PMC10999916) · [review](https://link.springer.com/content/pdf/10.1007/s00264-022-05365-6.pdf) |
| Sitting on a step stool | Hip flexion / spread | 90° / 11.5° each side | M | [Hip in ten sitting positions (PMC8276444)](https://pmc.ncbi.nlm.nih.gov/articles/PMC8276444) |
| Sit ↔ stand timing | trunk leans 10–15° before the hips leave; hips rise in 0.35 s; sitting takes 0.46–0.53 s | — | M (repo) | `docs/research/MASTERY_2026-12/02`, CMU mocap |
| Cross-legged on the ground | Hip flexion / spread / outward roll of the thigh | 88° / 29° (10–46) / 62° (38–82) | M | PMC8276444 |
| Kneeling, upright | Hip flexion | 52° (toes tucked) / 67° (insteps flat) | M | PMC8276444 |
| Kneeling down and back | Largest knee bend / ankle bend / hip bend | knee 142.5° (young), 146° (older); ankle 40°; hip 81° (young, upright torso), 110° (older, leaning on hands) | M | [Zhou et al. 2012 (PMC3468826)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3468826) |
| Sitting back on the heels | Knee bend | 157° ± 10° | M (snippet only, see D) | candidate page, not opened: [J. Biomech. Sci. Eng. 2015](https://www.jstage.jst.go.jp/article/jbse/10/4/10_15-00452/_article) |
| Deep squat | Knee bend, heels up | 157° ± 6° | M | [Hemmerich et al. 2006, abstract](https://pubmed.ncbi.nlm.nih.gov/16514664/) |
| Deep squat | Hip bend, heels flat | 95° ± 27° (Hemmerich); median 100°, range 47–122° (PMC8276444) | M | both |
| Prostration, forehead to the ground | Hip bend | 119° (Muslim *sujud*, 60 young men, goniometer); 95° (Thai prostration) | M (the first is from a search summary; the paper was not opened, see D) | candidate pages for the first: [core.ac.uk](https://core.ac.uk/download/300430695.pdf), [IIUM repository](https://irep.iium.edu.my/38600/) · second: PMC8276444 |
| Bow from the waist | Hip bend | 74° (*ruku*) | M (search summary) | same |
| Lying on the side | — | no measured source found | — | D |
| Reclining at table | Lean on the LEFT elbow, right arm free | — | historical | [Smith's Dictionary, "Triclinium" (LacusCurtius)](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/secondary/SMIGRA*/Triclinium.html) |
| Reclining | Usually three to a couch (Greeks two, sometimes four) | — | historical | same |
| Reclining | Each man's head is near the chest of the man behind him ("in the bosom") | — | historical | same |
| Reclining | To eat, a diner lay nearly flat on his chest and reached; when satisfied he turned onto his left side on the elbow (Plutarch) | two phases | historical | same |
| Reclining | The couches stand higher than the table | — | historical | same |
| Reclining | Couch tops slope down away from the table | about 10° | historical, weak (article flagged for citations) | [Wikipedia, Triclinium](https://en.wikipedia.org/wiki/Triclinium) |
| Reclining | Feet point away from the table, behind the diner; this is why the woman in Luke 7:38 can reach Jesus' feet from behind, and John 13:23–25 uses the ordinary reclining verbs | — | historical + Scripture | [Strathearn, BYU Religious Studies Center](https://rsc.byu.edu/household-god/communal-settings-meals-new-testament) |
| Reclining in Judea | Three excavated dining rooms with fixed couches, all in rich houses (Jericho, Jerusalem's Western Hill, Tiberias, Sepphoris, Khirbet el-Muraq) | — | historical | same (citing Keddie) |

**Which way does a reclining diner face on screen?** Geometry, not a source: a person lying on the LEFT side and facing the
camera has the **head at screen-right and the feet at screen-left**. The camera for a Last Supper shot is normally on the table
side, so every diner's head is at the right end of his own body, and the row overlaps right-to-left with each head near the
chest of the man behind. A flipped figure (head at screen-left) is lying on the RIGHT elbow and is wrong. (G)

### A4. How front-view 2D rigs fake a bending, twisting torso

| Tool | What it does | Source |
|---|---|---|
| Live2D | The body turns separately from the head: standard body angle ±10 against head ±30 | [Live2D standard parameter list](https://docs.live2d.com/en/cubism-editor-manual/standard-parameter-list/) (benchmark source S3) |
| Toon Boom Harmony | Hierarchy: torso → neck → head, arms on the torso, **legs on the hips** (two roots, not one) | [How to rig a cut-out character](https://docs.toonboom.com/help/harmony-24/premium/getting-started/character-building.html) |
| Toon Boom Harmony | Joints: draw each piece complete with a round overlapping end; a "patch" (a fill-only copy of the upper piece's colour) is drawn over the join to hide the outline that would cross it | [Patch articulation](https://docs.toonboom.com/help/harmony-12-2/premium/rigging/patch-articulation.html) · [Auto-patch node](https://docs.toonboom.com/help/harmony-22/premium/reference/node/filter/auto-patch-node.html) |
| Toon Boom Harmony | Torso pivot at the waist; an envelope or curve deformer bends it at the navel | third-party course, [Udemy](https://www.udemy.com/course/learn-toon-boom-harmony-essentials/) (weak) |
| Spine | Mesh points are weighted to several bones; set weights while a test animation plays, parent bone first | [Spine weights](https://esotericsoftware.com/spine-weights) · [Mesh weight workflows](https://esotericsoftware.com/blog/Mesh-weight-workflows) |
| Moho | A small extra "elbow" or "knee" bone, or a smart bone on the lower limb, corrects the joint shape as it bends; clothing detail bunching at the elbow is a known problem | [Moho limb tips](https://users.monash.edu.au/~myless/catnap/mohotips/limbs.html) · [Lost Marble forum](https://www.lostmarble.com/forum/viewtopic.php?p=171792) |
| Cartoon Animator | Separate sliders for hip rotation and torso tilt | [Reallusion manual](https://manual.reallusion.com/cartoon-animator/content/resources/4.4/08_Animation/Using-3D-Motions/Posture-Adjustment.htm) |

Cheapest tricks that read with thick outlines (my synthesis of the above; label E unless noted). Ranked by value for cost:

1. **Two blocks, two tilts.** Pelvis block and chest block each rotate about their own pivot. The **belt tilts with the hips; the
   neckline and shoulder line tilt with the chest.** Two lines that stop being parallel are the whole read.
2. **One shared flank curve per side** (the Toon Boom "patch" idea done as one path): the loaded side shortens and gets one or
   two pinch creases, the other side stretches smooth. For every 1° of difference between the two tilts each flank changes
   length by 2.1 u (G: 122 · tan 1°). At 12° of difference that is 26 u shorter on one side, 26 u longer on the other.
3. **Twist = slide the centre line.** Everything on the body's midline (neckline V, mantle edge, sternum shade, belt knot) slides
   toward the turn by `55 · sin(angle)` u, and the block narrows to `sqrt((94·cos)² + (55·sin)²)` (G, assuming a chest 55 u deep,
   E). At 25°: slide 23 u, width 94 %. At 40°: slide 35 u, width 85 %. At 60°: slide 48 u, width 71 %.
4. **Far shoulder smaller and tucked, near shoulder bigger and lower** (by about 10 % / 5 %, and 3–5 u).
5. **Forward bend in a front view = shortening.** The trunk's drawn height is `200 · cos(lean)`: 193 at 15°, 181 at 25°, 153 at
   40° (G). The head drops over the chest, the neck disappears, the shoulders sit nearer the ears.
6. **The neck base moves with the chest; the head rolls back toward level.**

### A5. Drapery

The seven folds are Bridgman's list: pipe, zigzag, spiral, half-lock, diaper, drop, inert
([Bridgman, *Drawing the Draped Figure*](https://mitpressbookstore.mit.edu/book/9780486418025); summaries:
[slides](https://pt.slideshare.net/cjoyce104/fabric)). Proko teaches a different seven (pipe, diaper, half-lock, spiral,
compression, flag, inert: [Proko](https://www.proko.com/lesson/a-review-of-the-7-folds)), so "compression" in other texts = our zigzag.

Rules that hold for every fold:

- Three things decide a fold: gravity, the points of support and tension, and the shape underneath (R,
  [Famous Artists Course, "Drawing the clothes"](https://www.scribd.com/doc/45918613/07-Drawing-the-Clothes)).
- A bent elbow or knee is a tension point and the folds fan out from it (R, same).
- Folds point back at their anchor (R, [Life Drawing Academy](https://lifedrawing.academy/drawing-lessons/how-to-draw-folds-and-drapery)).
- Anchors are the bony landmarks, plus seams and garment edges (R, [Proko, Intro to drapery](https://www.proko.com/course-lesson/intro-to-drapery)).
- A pipe fold hangs from a line of support points; a diaper fold hangs between two (R, [Proko](https://www.proko.com/course-lesson/intro-to-pipe-folds-and-diaper-folds)).
- Find the tension points first and edit; copying every fold hides the figure. Design folds as big, medium, small (R,
  [Proko, Drawing the folds on figures](https://www.proko.com/course-lesson/drawing-the-folds-on-figures)).

Where each fold sits on a belted ankle-length tunic with a mantle over the left shoulder (my mapping from those rules; R + E):

| Fold | What it is | Standing in contrapposto | Knee forward (step) | Sitting | Kneeling | Arm raised | Elbow bent |
|---|---|---|---|---|---|---|---|
| **Pipe** | Tubes hanging from a line of support | Below the belt, hem to belt; more and deeper on the free-leg side | From the forward knee straight down to the hem | From both knees down to the hem | Short, from the belt to the thighs | From the raised wrist, the wide sleeve hangs as one or two pipes | From the forearm, the sleeve's lower edge |
| **Zigzag** | Cloth crushed on itself on the inside of a bend | At the loaded-side waist where hip and ribs close | Behind the forward knee | At the hip crease (lap meets belly) and behind the knees | Behind the knees, deep | Top of the shoulder, where sleeve meets neck | Inside of the elbow, 2 lines |
| **Spiral** | Cloth wrapping a round form | Mantle around the torso; faint, from the free hip to the loaded shoulder if there is any twist | Around the rear thigh as it trails | Around a forearm resting on the lap | — | Around the upper arm of a narrow sleeve | Around the forearm, rolled or pushed-up sleeve |
| **Half-lock** | A sharp change of direction, cloth folding over a corner | Over the belt (the blouse of cloth above it) | At the knee's top edge where taut cloth turns down | **At the knee**: lap turns to drop. The key seated fold | Where the cloth leaves the knee and meets the ground | At the armpit | At the elbow's outer point |
| **Diaper** | A sag between two support points | Mantle across the chest, left shoulder to right hip | Between the forward knee and the rear calf (side view) | **Between the two knees** across the lap | Between the two knees, low | From the raised hand back to the shoulder (underside of a wide sleeve) | Mantle from shoulder to forearm |
| **Drop** | Free fall from one point | Mantle end off the left shoulder or forearm | Hem corner behind the trailing heel | Mantle end off the knee or seat edge | Mantle end to the ground | Sleeve end from the wrist | Sleeve end or mantle from the forearm |
| **Inert** | Cloth lying on a surface | Only if the hem touches the ground | — | Hem and mantle end on the floor or seat | **The pool around the knees and shins** | — | — |

How stylized 2D reduces this. I found no studio document (Cartoon Saloon, Klaus, BibleProject) that states a number; see D. The
rule below is mine, built on Proko's "tension points first, big–medium–small" (E):

- **Per garment region draw 2 to 4 lines: one big, one or two medium, at most one small.** Regions: chest, each sleeve, waist,
  skirt front, hem, mantle.
- A line is allowed only if it starts at an anchor (shoulder point, belt, bent knee, elbow, hip crease, a hand holding cloth).
- Taut cloth = straight lines. Slack cloth = curves. Never both in the same span.
- One shade shape per region, on the side away from the key light, and it follows a fold line rather than floating.
- Fewer lines on holy figures and on anyone small in frame: below 150 px tall keep only the big line per region.

### A6. How a knee and thigh show under an ankle-length robe

No single source describes this; it follows from "the knee is a tension point" (A5) and "sitting: cloth pulls tight over the
thighs, bunches at the hip crease, drapes from the knees" (repo, `01_BODY_MECHANICS.md` Part I). The recipe (E, built on R):

1. **Taut span.** From the belt anchor on that side to the knee the cloth is stretched: draw the contour as a STRAIGHT line
   (side view) or two straight, slightly converging lines to either side of the kneecap (front view).
2. **Knee cap.** A rounded corner of radius about 30 u where the taut span ends. On the front view, a short "∩" arc 50–60 u wide.
3. **Plumb drop.** From the knee the cloth falls vertically to the hem as a pipe fold. It does NOT follow the shin back to the ankle.
4. **Hem.** The hem lifts over the instep on the forward side. The existing `robeStride` code already uses `0.32 × hem opening`
   for the leading side and `0.16 ×` for the trailing side; keep those.
5. **One shade shape**: the hollow under the taut span, between the plumb line of the forward knee and the other leg — a tall
   triangle from the crotch height (about y −200) to the hem.

### A7. Corrective shapes at joints

| Joint | Fact | Value | Label | Source |
|---|---|---|---|---|
| Shoulder | Arm and shoulder blade move together about 2 : 1; 180° of arm = 120° at the ball joint + 60° of shoulder-blade turn | ratio | M | [Scapulohumeral rhythm review (PMC3377910)](https://pmc.ncbi.nlm.nih.gov/articles/PMC3377910) |
| Shoulder | First 30° of lift is almost all ball joint; the shoulder does not rise yet | 30° | M | [Univ. of Oklahoma](https://ouhsc.edu/bserdac/dthompso/web/namics/scapryme.htm) |
| Shoulder | Shoulder-blade upward turn during a free overhead reach | 11° at the start → 49° at the top (arm at about 133°); ratio 2.3 : 1 going up, 2.7 : 1 coming down | M | [Braman et al. 2009 (PMC2841046)](https://pmc.ncbi.nlm.nih.gov/articles/PMC2841046) |
| Joints in general | Draw both pieces whole, overlap them in a round end, cover the join with a fill-only patch | method | R | Toon Boom links in A4 |
| Elbow, knee | An extra corrective bone or smart bone keeps the volume as the joint bends | method | R | Moho links in A4 |

What to draw and when (thresholds are E, chosen to match the facts above):

| Joint | Trigger | Draw |
|---|---|---|
| Elbow | bend > 45° | Sharpen the OUTER contour to a point (corner radius 6 u instead of 16 u) |
| Elbow | bend > 90° | Inner crease: one line 14–18 u long from the inside of the bend toward the point, stopping short. On a sleeve: two zigzag lines inside, one half-lock ring just above the elbow |
| Shoulder | arm lifted < 30° from hanging | Nothing. The shoulder point stays |
| Shoulder | 30° → 150° | Raise the shoulder point by about `0.18 u × (lift − 30)` (6 u at 60°, 11 u at 90°, 22 u at 150°) and move it 6–10 u toward the neck. Shorten the visible neck on that side by half the rise. The rig's `riseL` / `riseR` (opt-in `arms: 'real'`) already does a version of this: calibrate it to these numbers rather than adding a second system |
| Shoulder | lift > 60° | Deltoid cap: a rounded cap that overlaps the root of the upper arm (the round overlapping end of the patch method) |
| Hip (bare legs, short tunic) | thigh lifted > 30° | Groin crease: one line 24–30 u from the hip corner toward the crotch. The tunic hem tilts up over the raised thigh |
| Hip (long robe) | sitting, kneeling | Half-lock fold at the hip crease |
| Knee (bare) | bend 20–90° | Kneecap: a small "∩" arc 22 u wide at the top front of the knee, soft shade under it |
| Knee (bare) | bend > 90° | Knee front becomes a broad rounded square: widen 10 %, flatten the top. Thigh and calf touch: draw the contact line and widen the calf 10 % |
| Knee | bend > 30°, side or back view | Back-of-knee crease: two short lines |

### A8. The silhouette test

| Rule | Label | Source |
|---|---|---|
| Fill the pose flat black, hide every inside line, shrink it. If the action still reads, the pose works | R | [Readable poses, silhouettes, line of action](https://cursa.app/en/page/character-animation-starter-kit-readable-poses-silhouettes-and-line-of-action) · [Stanchfield, "Line and silhouette"](https://www.taylorfrancis.com/chapters/mono/10.4324/9780080928234-10/line-silhouette-walt-stanchfield-hahn) |
| Hunt for merges: hand fused to torso, forearm fused to thigh, head fused to the shoulder line. Fix by spacing, never by adding detail | R | cursa.app |
| A limb is either clearly overlapping or clearly apart. "Almost touching" (a tangent) is the failure | R | same |
| Gaps between limbs and body: make one big, one medium, one small | R | same |
| One line of action from the supporting foot through the torso to the head or reaching hand. Relaxed = C or soft S; tense = straighter with corners | R | same |
| If you cannot say the pose in one sentence, it is not clear enough | R | same |
| Score each pose 0–2 on silhouette, negative space, line of action; fix the lowest first | R | same |
| Staging, and avoiding "twins" (both arms or legs mirrored) | R | [Twelve basic principles](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation) (benchmark source S16) |

What makes the three hard poses read (E, from the rules above):

- **Seated:** show the L-shape. In a front view the lap disappears, so use a 3/4 view for the QA sheet and any shot where sitting
  matters; in a front view the read comes from the two knee bumps being HIGHER and WIDER than a standing figure's knees and
  from the feet being apart. One foot pulled back, hands doing two different things.
- **Kneeling:** the body must look shorter by a thigh-and-a-half and stand on a base wider than its hips. One-knee kneeling
  reads best: it is asymmetric by nature.
- **Reclining:** a long low shape that climbs to the head at one end. Keep a triangle of empty space between the propping upper
  arm and the chest. The free arm must break the outline. One knee raised, or the legs read as a log.

---

## SECTION B — Build spec proposal (rig units)

Everything here is opt-in. With the new props absent the rig must render pixel-identical (the repo's standing rule).

### B1. Body landmarks to add as named constants

| Landmark | Position (standing square) | Note |
|---|---|---|
| Pelvis centre `P` | (0, −236) | pivot for `hipTilt` |
| Hip joints | (±40, −236) | already where the short-tunic legs start |
| Hip corners (robe outline at the hips) | (±125, −246) | interpolated on the existing side line |
| Waist centre `W` | (0, −300) | pivot for the chest block. **The existing `robePath` already has a vertex at (±122, −300): split the path there** |
| Shoulder joints | (±80, −405), ±94 round | chest block |
| Neck pit `N` | (0, −436) | chest block |
| Head centre | (0, −545), radius 125 | |
| Knee, standing | (±44, −118) | thigh 118, shank 110, ankle 8 (same as `legToFoot`) |
| Ankle | (±52, −8) | |
| Body height | about 670 | head top |

Lengths: `P→W` 64, `W→shoulder line` 105, `W→N` 136, `N→head centre` 109 (use 104 when the head is rolled; the difference is
inside the neck), trunk `P→N` 200.

### B2. The prop

```ts
/** Opt-in. All angles in degrees, + = toward SCREEN-RIGHT on an unflipped figure. Absent = today's body, pixel-identical. */
type SpinePose = {
  shift?: number;         // u. Pelvis centre sideways from the mid-point of the feet.
  hipTilt?: number;       // Pelvis roll in the picture plane. + = screen-right hip HIGHER.
  shoulderTilt?: number;  // Chest roll about the waist. + = screen-right shoulder HIGHER.
  bend?: number;          // Extra side bend of the chest on top of shoulderTilt (a C-curve reach). + = leans toward screen-right.
  twist?: number;         // Chest yaw relative to the pelvis. + = chest faces screen-right.
  hipYaw?: number;        // Pelvis yaw relative to the feet.
  hinge?: number;         // Forward bend at the hip joints (+ = forward).
  curl?: number;          // Forward bend spread over the back (+ = rounded, − = arched).
  drop?: number;          // u. Pelvis lowered (knees bend). Today's MotionLibrary `drop`.
  head?: 'level' | 'zigzag' | 'withChest';   // default 'level'
};

type LegsPose = {
  mode?: 'auto' | 'stand' | 'sit' | 'kneel' | 'kneelOne' | 'crossLegged' | 'squat' | 'lieSide' | 'prostrate' | 'recline';
  l?: {foot?: [number, number]; fwd?: number; knee?: [number, number]};   // fwd = toward the camera, u
  r?: {foot?: [number, number]; fwd?: number; knee?: [number, number]};
  seat?: number;           // u. Seat top height for 'sit'
};

<Person spine={…} legs={…} />   // CharacterRig passes both through; LampRig turns them on once approved
```

Recommended ranges:

| Field | Everyday | Hard limit in the rig | Holy figures | Basis |
|---|---|---|---|---|
| `shift` | 16–36 u | ±52 (pelvis centre over a foot) | ≤ 29 (0.55 × 52, the cap `weightShift` already uses) | A1 row 11: 5–8 cm = 20–32 u |
| `hipTilt` | 3–7° standing; ±4° walking | ±10° | ≤ 4° | A1 rows 8, 12 |
| `shoulderTilt` | 2–5°, opposite sign to `hipTilt`, about 0.7 × its size | ±10° | ≤ 3° | A1 rows 2, 12 |
| `bend` | ≤ 12° | ±30° | ≤ 8° | A2 comfortable side bend 20–30 (shared with `shoulderTilt`) |
| `twist` | ≤ 25° | ±45°; beyond that turn the pelvis or step | ≤ 20° | A2 comfortable rotation 20–30; chest ≈ 52 % of a head turn (repo) |
| `hipYaw` | ≤ 15° standing; ±5° walking | ±35° with planted feet | ≤ 10° | A3 walking ±5 (M); 35 is E |
| `hinge` | 5–30° | 0–120° | bow ≤ 30° unless the story is a prostration | A3 |
| `curl` | −10 to +30° | −25 to +45° | −5 to +15° | A2 chest-to-pelvis flexion 30–45, extension 18–26 |
| `drop` | 0–42 standing | 0–214 | — | existing constants |

How the body is built from it (order matters):

1. **Legs first.** Feet are world targets. Solve each leg hip → ankle with the existing 2-bone solver (`legToFoot`, thigh 118,
   shank 110). The pelvis height is whatever the straighter leg allows, minus `drop`.
2. **Pelvis block** = everything between y −300 and the hip line. `translate(shift, pelvisY) rotate(hipTilt about P)`. The belt
   is drawn in this block.
3. **Waist centre** `W = P + rotate(hipTilt)·(0, −64)`.
4. **Chest block** = the existing `SHL … SHR` shoulder part of `robePath` above y −300, plus neckline, mantle top and arm roots.
   `rotate(shoulderTilt + bend about W)`. Shoulder joints, and therefore the arms and their IK, ride on this block.
5. **Flanks.** One cubic per side from the chest block's lower corner `W + rotate(b)·(±122, 0)` to the pelvis block's hip corner
   `P + rotate(a)·(±125, −10)`, with each control point along its own block's side direction. If a flank is shorter than
   0.8 × its rest length (54 u), add one or two pinch creases 18–26 u long pointing at the spine. Draw the fill for both blocks
   and the flanks as ONE path so no outline crosses the waist.
6. **Skirt.** Side lines fall from the hip corners. The hem stays level (gravity) and its centre follows the pelvis by 0.6 ×
   `shift` (E). Knees push it (B5).
7. **Twist.** In the chest block slide the midline features by `55·sin(twist + hipYaw)` and scale the block's width by
   `sqrt(cos² + 0.34·sin²)`; in the pelvis block do the same with `hipYaw` alone. Far shoulder × 0.9 and up 4 u; near shoulder
   × 1.05 and down 4 u.
8. **Hinge and curl in a front view** shorten the chest block: `scaleY = cos(hinge + curl)` about `W`, and the head drops by
   `304·(1 − cos)` (the existing `bowDrop` does this for 3/4 views; reuse it).
9. **Head.** `'level'`: roll the head by `−(shoulderTilt + bend)` relative to the chest so the eye line stays within ±2° of
   level. `'zigzag'`: add 2° back toward the pelvis's tilt (relaxed, casual people only). `'withChest'`: no correction (a
   sleeping or unconscious head).
10. **Cascade.** Feed `shift` and `hipTilt` first; `shoulderTilt` 2 frames later; head 3; hands 5; cloth 8 (the cascade
    `PoseGraph.ts` already defines).
11. **Make the chest lag in SPACE, not only in angle.** The chest block rides on the pelvis, so if only the angles are delayed
    the neck still slides sideways on the same frame as the hips and nothing "leads". Instead keep a world-space target for
    the neck pit, delay THAT by 2–3 frames, and solve the extra side bend that reaches it:
    `bend = asin((W.x − neckTarget.x) / 136) − shoulderTilt`. During a shift this adds a few degrees of lean back toward the
    old side for a few frames, then it drains away.

One recommended change to existing code: `Balance.weightShift()` returns `hipTilt = 5·k` and `shoulderTilt = −3·k` with
`k = hipX / 52`, so at its default amount it gives 3° and −1.8°. Add an option (do not change the default) that returns
`11.5·k` and `−8·k`, which gives 7° and −5° at the default amount, matching the preset below.

### B3. Preset `contrapposto(k, side, {holy})`

`k` 0–1 is strength; `side` is the foot that carries the weight. Values for `side = 'l'` (screen-left); mirror the signs for `'r'`.

| Output | Formula | At k = 1 | Label |
|---|---|---|---|
| `shift` | −31·k | −31 u (4.6 % of body height; 0.6 of the way to the foot) | M-anchored (5–8 cm) |
| `hipTilt` | −7·k (loaded hip UP) | −7° | E, bounded by A1 rows 8 and 12 |
| `shoulderTilt` | +5·k (loaded shoulder DOWN) | +5° | E |
| head | `'level'`; optional `'zigzag'` +2·k | 0° | E |
| Free knee | bend 20°·k with the foot flat; 45°·k with the heel lifted | 20° / 45° | G |
| Free foot | x = +52 + 14·k, turned out 15–20°; heel-up option: ankle at (60, −24) | (66, 0) | E |
| Stance leg slant | follows from the pose | 4.7° inward | G |
| Pelvis centre drop | follows from the pose | 6 u | G |
| Loaded flank | 2.1 u × 12° | 26 u shorter; the other 26 u longer | G |
| Hands | loaded-side hand hangs 14 u lower than the other and 6–10 u farther from the hip | — | G + E |
| Caps | `holy`: k ≤ 0.55. Elders: k ≤ 0.4 with both knees soft. Soldiers at ease, the young, the impatient: 0.8–1 | — | repo + E |

Joint positions at k = 1, weight on the screen-left foot (front view; round-shoulder values in brackets):

| Joint | Position |
|---|---|
| Feet | L (−52, 0) flat and straight ahead; R (66, 0) turned out |
| Knees | L (−61, −118) straight; R about (40, −112), drawn as a soft forward bump |
| Hip joints | L (−71, −235); R (9, −225) |
| Hip corners | L (−155, −245); R (93, −215): 30 u apart in height |
| Pelvis centre | (−31, −230) |
| Waist centre | (−23, −294) |
| Neck pit | (−35, −429): over the inner half of the loaded foot (which spans x −78 to −26) |
| Shoulders | L (−112, −392) [−126, −390]; R (47, −406) [61, −407]: 14 u apart in height |
| Head centre | (−38, −533) |

At k = 0.55 (holy cap): pelvis (−17, −233), neck pit (−22, −433), shoulders L (−100, −398), R (60, −406), head (−24, −537).

### B4. The poses

"Front" = the rig's home view. "Side" = profile frame: +x is the way the figure faces, origin on the ground under the named
anchor. All positions G unless marked; joint ANGLES quoted from A3 are M. With the rig's head radius of 125 the head is about
2.7 × life size, which matters in poses 11–13 (see the note after the table).

**1 · Relaxed contrapposto stand, weight left (front).** See B3. Silhouette: a soft S from the loaded foot up through the hip
that juts to the left, the waist that kinks right, to the head back over the foot; the free knee breaks the right-hand outline;
shoulders visibly not level.

**2 · Weight shift, mid-way (front; left → right, the middle frame of a 24-frame shift).**

| Joint | Position | Note |
|---|---|---|
| Pelvis centre | (0, −226) | passing centre, 8–10 u low: both knees bent 10–15° |
| `hipTilt` | 0° | crossing level |
| `shoulderTilt` | +2.5° | still half-way in the OLD pose: it starts 2–4 frames after the pelvis |
| `bend` from the lag (B2 step 11) | about +6° | so the chest leans about 8° back toward the old side on this one frame |
| Neck pit | about (−20, −424) | lags the pelvis by 20 u: a 3-frame delay at the shift's top speed of about 7 u a frame |
| Head centre | about (−25, −528) | lags most |
| Feet | (−52, 0), (60, 0) both flat | |

Silhouette: for a few frames the body is a reversed S — hips ahead, chest and head behind. That lag IS the "starts in the
pelvis" read. Timing: pelvis travels −31 → +31 over frames 2–18; frames 0–4 are a 3 u sink. Test for "done when": on the
frame where the pelvis centre has moved 8 u, the neck pit has moved 3 u or less.

**3 · Mid-stride walk in a long robe (the contact frame: front heel just down).**

Side view, origin under the pelvis:

| Joint | Position | Note |
|---|---|---|
| Hip joint | (0, −224) | 12 u lower than standing (G, step 150 u) |
| Front knee, ankle | (38, −117), (75, −8) | knee almost straight (5°); foot pitched toe-up 15–20° |
| Rear knee, ankle | about (−30, −112), (−75, −30) | heel lifted, toes on the ground |
| Trunk | 2° forward | `Gait.ts` normal lean |
| Arms | forward arm (on the rear-leg side) 20–30° ahead, the other 10–15° behind | repo |

Front view at the same frame: pelvis centre 6 u toward the landing foot; `hipYaw` 5° (landing-leg side forward), `twist` −5° to
−8° (chest turns the other way: the repo's `trunkYaw` −2.5 plus the pelvis's own 5); `hipTilt` 0 now, reaching ±4° a quarter
cycle later with the hip of the leg in the air LOW; `shoulderTilt` ∓2–3°; feet at x ±40 (E: a walking base is narrower than a
standing one). Silhouette: the forward knee and shin make a clear bulge and the hem opens toward the forward foot; the rear
hem trails; opposite arm forward. The `Gait.ts` numbers (`pelvisYaw ±4`, `pelvisDrop ±5`) are inside the measured ranges (A3).

**4 · Leaning forward to look (25° in all).**

Side view, origin under the ankle:

| Joint | Position | Note |
|---|---|---|
| Ankle, knee | (0, −8), (8, −117) | knees soft, 8° |
| Hip joint | (−18, −232) | hips go BACK 18 u as the chest goes forward |
| Waist | (−3, −294) | pelvis block inclined 14° |
| Shoulder joint | (42, −389) | chest inclined 25°: hip hinge 9°, lower back 10°, mid back 6° (spine leads for a small lean, A2) |
| Neck pit | (55, −417) | |
| Head centre | (73, −520) | neck tips BACK 15° so the face stays up |
| Hands | hang PLUMB from the shoulder, about (42, −205) | not along the body: this opens a gap between arm and torso |

Front view: trunk height 200 → 181, head 28 u lower and about 4 % larger, neck hidden, shoulders nearer the ears. Silhouette
(side): a shallow C from heels to head, bottom pushed back, chin leading, arms hanging clear.

**5 · Twisting to look behind (front view, looking over the screen-right shoulder).**

| Part | Value | Note |
|---|---|---|
| Head | 90° (profile, T05's view), eyes a further 30° | |
| Chest (`hipYaw + twist`) | 45° | about half the head, as measured (repo: 52 %) |
| Pelvis (`hipYaw`) | 25° | feet stay planted; the screen-right foot may pivot out 20–30° |
| Chest width, midline slide | 82 % of normal; 39 u to the right | G |
| Pelvis width, belt-knot slide | 94 %; 23 u | G |
| Weight | onto the foot on the turning side: `shift` +15 to +20, `hipTilt` +3° | E |
| Shoulders | near (screen-left) × 1.05 and 4 u low, coming forward; far × 0.9, 4 u high, half behind the neck | E |

Silhouette: narrow chest over a wider pelvis, head in profile, the near arm swinging across the front and the far arm hidden
behind. Three spiral lines climb from the screen-left hip to the screen-right shoulder.

**6 · Sitting on a low stool.** Seat top 70 u (0.6 × knee height; E).

Side or 3/4, origin on the ground under the hip joint:

| Joint | Position | Note |
|---|---|---|
| Hip joint | (0, −88) | hips BELOW the knees |
| Knee | (115, −116) | thigh slopes UP 14° toward the knee |
| Ankle | (95, −8) | shin leans 10° back toward the stool |
| Waist | (−17, −150) | pelvis rolled back 15° (M: 15–20°) |
| Shoulder joint | (5, −253) | chest 12° forward: the back is a C |
| Neck pit, head centre | (12, −283), (21, −386) | |
| Hip and knee bend | about 114° each | G; a chair-height seat gives 90° / 90° (M) |

Front view: pelvis centre (0, −88); knees (±78, −116), knee tops at −136, spread about 20° each; feet (±84, 0) toes out 15°;
shoulders (±80 [94], −253); head centre (0, −386). The robe sags 20–28 u between the knees. Break the symmetry: one foot
pulled back 30 u with the heel up, `hipTilt` 2–3°, one hand on a knee and the other on the lap or the seat edge. Silhouette
(3/4): a clear chair-less L, back rounded, knees higher than the lap. For the existing bench (`SIT_DROP 84`): hip (0, −152),
knee (113, −118), thighs sloping DOWN 17°.

**7 · Sitting on the ground cross-legged (front).**

| Joint | Position | Note |
|---|---|---|
| Pelvis centre, hip joints | (0, −22), (±40, −22) | sitting bones on the ground |
| Knees | (±130, −52) | 15° above the hips (stiff adults); a supple person (±130, −25) |
| Ankles | L at (+38, −16), R at (−38, −30) | each ankle under the opposite thigh; one shin in front |
| Waist | (0, −82) | in side view (−27, −80): pelvis rolled back about 25° (E) |
| Shoulders | (±80 [94], −183) | |
| Neck pit, head centre | (0, −212), (0, −316) | |
| Hip angles | flexion 88°, spread 29°, thigh rolled out 62° | M |

Silhouette: a broad triangle about 300 u wide at the knees with the trunk rising from its middle; hands on the knees
(±118, −70) or in the lap. Break symmetry with the hands and a 2–3° `hipTilt`.

**8 · Kneeling upright on both knees.**

| Joint | Side view (origin under the knees) | Front view |
|---|---|---|
| Knees | (0, −14) | (±44, −14) |
| Ankles | (−110, −10), insteps flat; or toes tucked, heel at (−118, −44) | hidden behind |
| Hip joint / pelvis centre | (0, −132) | (0, −132) |
| Waist, shoulders, neck pit, head | (0, −196), (0, −301), (0, −332), (0, −441) | same heights |
| Knee bend | 90° | |

So an upright kneel is the standing body lowered by 104 u — exactly `KNEEL_DROP`. (Its comment in `MotionLibrary.ts` says "hips
on the heels", but by this geometry 104 is the UPRIGHT kneel. Sitting back on the heels is hip (−102, −73), drop 163, knee
bend 150° (M: 140–157°), head centre about (−92, −382).) Silhouette (front): a figure cut short at the thigh on a pooled base
150–176 u wide each side (the existing `Kneeling` component's pool shape is right).

**9 · Kneeling on one knee (side view, facing +x, origin under the down knee).**

| Joint | Position | Note |
|---|---|---|
| Down knee | (0, −14) | bend about 95° |
| Down ankle | (−104, −30) | toes tucked |
| Hip joint | (10, −131) | |
| Front knee | (127, −118) | thigh nearly level; bend about 96° |
| Front ankle | (127, −8) | shin vertical, foot flat |
| Waist, shoulder, neck pit, head | (14, −195), (23, −299), (26, −330), (35, −438) | trunk 5° forward |
| A hand | on the front knee, about (110, −150) | |

Front or 3/4: down knee (−44, −14); raised knee toward the camera at (50, −118) with its foot at (56, 0); `hipTilt` +3°.
Silhouette: a strong zigzag — raised thigh as a level bar, upright trunk, trailing shin. The easiest kneel to read.

**10 · Crouching.**

| Joint | Half crouch (`CROUCH_DROP 42`), side | Deep squat, side | Deep squat, front |
|---|---|---|---|
| Ankle | (0, −8) | (0, −8) | feet (±60, 0) turned out 25° |
| Knee | (45, −108), bend 68° | (63, −98), bend 145° (M: up to 157° heels up) | (±95, −98) |
| Hip joint | (−36, −194) | (−48, −58) | pelvis (0, −58) |
| Waist | (−14, −254) | (−26, −118) | |
| Neck pit | (64, −365) | (61, −222) | shoulders (±80 [94], −198) |
| Head centre | (82, −467) | (79, −324) | (0, −324) |
| Trunk lean | 35° | 40°; hip bend 95–100° (M) | |

Silhouette (side): a folded Z — shins forward, thighs back, trunk forward, head up. In a robe (front) it becomes a rounded block
with the two knees as its top corners; the arms must come out of it (on the knees or reaching) or it is a blob.

**11 · Lying on the side (front view, body along the ground, head to one end; origin under the pelvis).**

| Part | Position | Note |
|---|---|---|
| Pelvis centre, top hip | (0, −95), (0, −190) | the body's WIDTH is now its height on screen |
| Waist, top contour | (−64, −160) | dips 20–30 u between shoulder and hip |
| Under shoulder, top shoulder | (−169, −20), (−160, −180) | the top shoulder rolls forward and down (E) |
| Neck pit, head centre | (−200, −100), (−300, −125) | head on the under arm or a cushion |
| Top knee, under knee | (95, −40), (110, −20) | hips bent 30–45°, knees 45–90° (E) |
| Ankles | (185, −30), (215, −15) | |

All E beyond the segment lengths. Silhouette: a long low shape with two bumps (shoulder, hip) and a dip between; the bent
knees step forward; the top arm lies along the body or rests on the ground in front WITH a gap. A slightly raised camera
(3/4 from above) reads better than a level front view.

**12 · Prostrate, forehead to the ground (side view, facing +x, origin under the knees).**

| Joint | Position | Note |
|---|---|---|
| Knees | (0, −14) | bend about 110° |
| Ankles | (−110, −10) | |
| Hip joint | (−40, −125) | thighs 20° behind vertical; the back's top is at about y −165 |
| Waist | (24, −122) | |
| Shoulder joint | (112, −112) | upper arm (97) reaches the ground from here |
| Elbows, hands | (150, −12), (215, −6) | forearms and palms flat beside the head |
| Head centre | (234, −110) | forehead down, head pitched 60–70° |
| Hip bend | 112° | G; measured 95–119° (A3) |
| Trunk | within 3° of level, back rounded | matches the "fold ~78°" in `MotionLibrary.prostrate` |

Low version (hips back on the heels): hip (−102, −73), head centre about (170, −110). Full-length version (face down, body
flat): body thickness about 60–70 u, arms stretched ahead. Silhouette: a ramp from the hips down to the head with the feet
behind — never show it from the front (it is a lump); side or 3/4 only.

**13 · Reclining at table on the left elbow (seen from the table side; origin on the couch top under the pelvis; +x = screen-right = the head end).**

| Part | Position | Note |
|---|---|---|
| Pelvis centre | (0, −65) | lying on the left hip, rolled up 20–30° |
| Trunk axis | rises 40° from the couch, side-bent 20–30° with the upper (right) side shortened | within the comfortable side bend (A2) |
| Shoulder-line centre | (130, −174) | |
| Left shoulder (down side) | (181, −112) | hiked toward the ear |
| Left elbow | (181, −15) | **directly under the shoulder**, on a cushion or bolster about 15 u thick |
| Left forearm, hand | along the cushion to about (240, −20) | toward the table |
| Right shoulder | (78, −235) | |
| Neck pit, head centre | (153, −194), (189, −292) | head held near upright |
| Right arm | FREE: reaching to the table at about (150 to 240, −120), or resting on the raised right knee | the eating hand |
| Left hip, knee, ankle | (0, −25), (−105, −20), (−190, −15) | legs trail to screen-left and away from the table |
| Right knee, ankle | (−85, −95), (−160, −20) | raised and bent |
| Couch | top higher than the table; slopes down about 10° toward the feet (weak source) | |

Second phase for the eating beat (Plutarch, A3): the diner rolls toward the table, chest nearly down, both forearms forward,
right hand at the dish. Silhouette: a long shape climbing to the head at the right; a triangle of empty space under the left
armpit; the right arm and the right knee each break the top outline. In a row, each man's head overlaps the chest of the man
to screen-left of him (the man "behind" him on the couch).

**Note on the head.** Head radius 125 is about 2.7 × life size. Standing, this is the storybook look. In poses 11–13 the head
becomes the tallest thing in the picture (prostrate: head top at about y −235 against hips at −165). Either run those poses with
the adult proportion preset from T07, or accept it and make sure the hips still read by keeping the back line clear of the head.

### B5. Legs for every garment length

- Always solve invisible leg bones (hip → knee → ankle) from the feet, for every garment.
- Garment length decides how much is DRAWN bare: ankle-length (hem −8): feet only. Calf-length (hem about −60): shins from −60
  down. Knee-length (today's `short`, hem −114 to −122): knee and shin. Thigh-length (hem about −170): half the thigh too.
  Kilt and trousers keep their own drawing.
- Under cloth the bones drive three things: (1) the hem corners (the existing `strideHem`); (2) the knee recipe in A6 whenever
  a knee is more than 20 u ahead of the hip plane or the thigh is lifted more than 20°; (3) the side outline whenever a knee
  goes outside the robe's side line — push that side's control point out to `knee x + 22`.
- In a front view a leg needs depth. Give each foot a `fwd` (toward the camera). Project by dropping depth, scale parts by
  `1 + fwd / 1200` (E), draw nearer parts later. A thigh pointing at the camera keeps its 60 u width and becomes an oval.

### B6. QA sheet and pass rules for "done when"

- One comp, the thirteen poses above (the brief says twelve: put pose 2 on a strip of five frames beside the sheet, since it is a
  motion test). Each pose twice: normal, and filled flat black.
- Pass rules on the black version (E, from A8): the action can be named in one sentence by someone who has not seen the
  coloured version; every arm-to-body gap is either ≥ 20 u or a clear overlap; no pose has both hands AND both feet mirrored
  (at least two of hands, knees, feet, shoulders differ left to right by ≥ 15 u); the figure's width-to-height box is clearly
  different for stand, sit, kneel, crouch, lie, prostrate and recline.
- Motion rule: pose 2's lag test (when the pelvis has moved 8 u the neck pit has moved 3 u or less).
- Old videos: three finished comps re-rendered, zero changed pixels.

---

## SECTION C — Drapery recipes per pose

Belted ankle-length tunic; mantle (himation) over the left shoulder where the Look has one. "Anchor → end". Counts are the
lines to draw at a full-body framing; halve them below 150 px tall. Shade goes on the side away from the key light unless said.

| Pose | Fold lines (2–4 per region) | Shade shape |
|---|---|---|
| **1 Contrapposto** | Waist, loaded side: 2 short pinch creases (zigzag) pointing at the spine. Free side: 1 long shallow line armpit → hip (taut). Skirt: 1 pipe line from the loaded hip corner straight to the hem; 2 pipe lines on the free side starting at the free knee bump. Mantle: 2 diaper curves, left shoulder → right hip | Down the free-leg side of the skirt from the knee bump to the hem; a thin band under the belt's blouse |
| **2 Mid shift** | Same lines as 1, cross-faded to their mirror; at the middle frame only the two central pipe lines remain | Centre of the skirt, narrow |
| **3 Walk, contact** | Forward leg: 2 straight lines belt → either side of the knee; 1 plumb pipe knee → hem. Rear leg (side view): 1 long diagonal buttock → rear ankle. Between the legs: 1 diaper curve from the forward knee to the rear calf. Hem lifted over the forward instep | The tall triangle between the forward knee's plumb line and the rear leg |
| **4 Lean to look** | Back (side view): 1 taut line from the shoulder blade to the buttock. Front: the tunic hangs AWAY from the belly — 2 pipe lines from the chest falling plumb to the belt, a gap of 10–20 u from the body line. Belt blouse sags forward (half-lock). Sleeves hang plumb from the wrists | Under the hanging chest cloth, on the belly |
| **5 Twist** | Chest: 3 spiral lines from the screen-left hip up to the screen-right shoulder. Waist: 2 pinch creases on the side being turned toward. Skirt: pipes stay vertical (the hem has not turned) but their tops lean 10–15 u toward the turn. Mantle wraps tighter: 1 extra diaper curve | Along the far side of the chest, widening toward the far shoulder |
| **6 Low stool** | Hip crease: 2 zigzag lines where lap meets belly. Lap: taut, no lines, except 1 diaper sag between the knees. Each knee: 1 half-lock corner, then 2 pipe lines knee → hem. Hem rides up 10–30 u and shows the ankles (E). Mantle end drops off the seat edge (drop fold) | Under the lap between the knees; a band under each knee's overhang |
| **7 Cross-legged** | Cloth stretched knee to knee like a tabletop: 2 diaper curves sagging between the knees. From each knee 2 short lines fan toward the belt. Hem and mantle end lie on the ground as 2–3 inert S-curves around the shins | The hollow of the lap; a rim along the ground |
| **8 Kneel, both knees** | Belt → each knee: 1 taut line. At the knees: half-lock where the cloth meets the ground. Pool: 4 inert curves fanning outward on the ground (the existing `Kneeling` fan: start x −70, −20, 34, 84). Behind: soles show | On the pool, the side away from the light; under the belt blouse |
| **9 Kneel, one knee** | Raised thigh: top contour straight belt → knee; 2 pipe lines knee → hem; 1 diaper curve from the raised knee across to the down thigh. Down side: 1 taut line belt → down knee, then a small pool (2 inert curves) | Under the raised thigh: a large triangle. The darkest shape in the pose and what makes it read |
| **10 Crouch** | Cloth tight over both knees: 1 diaper sag between them, low. Back (side view): taut over the buttocks, 1 line. Behind the knees: 2 zigzag lines. Excess cloth bunches on the ground between the feet: 2 inert curves | Between the knees down to the ground |
| **11 Lie on the side** | Cloth falls from the top contour toward the ground: 3 short drop lines from the top hip, 2 from the top shoulder, all pointing DOWN (gravity has turned 90° relative to the body). Waist dip: 1 diaper curve shoulder → hip. Skirt over the bent knees: 2 lines fanning from the top knee. The rest lies inert | Along the ground line under the whole body; in the waist dip |
| **12 Prostrate** | Back: taut hip → shoulders, 1 line only. From the hips the skirt falls over the heels: 2 pipe lines buttocks → ground, then a pool behind (2 inert curves). Sleeves spread flat on the ground, inert. Mantle slides forward off the shoulders toward the head: 1 drop curve | Under the belly and chest (the tunnel between trunk and ground): keep it dark so the ramp shape reads |
| **13 Recline** | From the right (top) shoulder to the left elbow: 2 diaper curves across the chest. Waist: 2 pinch creases on the upper (right, shortened) side. Hip: the cloth pulls taut over the top hip, 1 line, then falls to the couch. Over the raised right knee: half-lock, then 2 lines to the couch. The mantle pools on the cushion and couch, inert | Under the raised knee; under the left armpit triangle (keep it open and darker than the couch) |
| **Arm raised** (any pose) | Sleeve: 1 diaper curve under the arm from wrist toward armpit; wide sleeve slides back toward the elbow above shoulder height (repo); 1 zigzag at the top of the shoulder; chest cloth pulls: 1 taut line from the raised armpit toward the opposite hip | Inside the sleeve opening |
| **Elbow bent** (any pose) | 2 zigzag lines inside the bend; 1 half-lock ring just above the elbow; 1 spiral line round the forearm if the sleeve is narrow; the sleeve's lower edge hangs as 1 pipe from the forearm | Inside the bend |

---

## SECTION D — Could not verify

| # | Item | What happened | Effect on the spec |
|---|---|---|---|
| 1 | Contrapposto tilt in degrees | No drawing, animation or science source found states it (Osti, Life Drawing Academy, Clip Studio, an animator's Substack, and a search of the 2019 contrapposto attractiveness study all say "by eye" or give none) | 7° / 5° are my estimates, bounded by measured walking tilt and the outline-width floor. Tune on the QA sheet |
| 2 | Pelvis and trunk angles when standing relaxed on one leg | The one study found (Prior et al. 2014) reports muscle activity, not angles, in its abstract | Same as 1 |
| 3 | The textbook "4° each way rotation, 5° list" (Saunders and Inman 1953) | Could not reach the original; two teaching pages give no degrees | Used the measured ranges in PMC5545133 instead; they bracket the textbook numbers |
| 4 | Hemmerich 2006 full tables (kneeling, cross-legged knee bend) | Abstract only | Kneeling from Zhou 2012; cross-legged knee bend is not given anywhere in this file |
| 5 | Sitting back on the heels, 157° knee bend | From a search snippet; the paper was not opened | Treat as "140–157°" |
| 6 | Prostration: 119° hip bend; knee and lower-back angles | The goniometer study's PDF refused the fetch (403); the hip number is from a search summary. No knee or back number found | Pose 12's knee bend (110°) is geometry only |
| 7 | Lumbar-to-hip ratios in forward bending (2.5 early, 1.3 late; hips 65 %) | From search summaries of two PMC papers, not read in full | The "spine leads small leans" rule rests on this. Low risk |
| 8 | Side-lying joint angles | No source found | Pose 11 is estimate throughout |
| 9 | Couch size and height | A Getty blog (6–7 ft long for three) appeared in a search summary but the page would not load. No height found | Scale the couch to the figures by eye; the repo's lore files do not give sizes either |
| 10 | Couch slope of 10° | Wikipedia only, in an article flagged as short of citations | Optional detail |
| 11 | Whether the Last Supper room had built couches or cushions and mats on the floor | The BYU article shows fixed couches only in rich houses and says nothing about poorer rooms | Pose 13 works on either: the origin is "the surface under the pelvis". Scholar-script claim ledger should mark it "debated" |
| 12 | Collarbone lift in degrees as the arm rises | The study fetched (Braman 2009) reports the shoulder blade, not the collarbone | Shoulder-rise formula in A7 is an estimate |
| 13 | How Cartoon Saloon, Klaus or BibleProject reduce folds | No studio source found | "2–4 lines per region" is my rule from Proko's general advice |
| 14 | Hogarth, *Dynamic Wrinkles and Drapery*; Vilppu | Not reachable online | Not used. Bridgman's list is the one in the task text anyway |
| 15 | Proko's fold lessons | Premium; only the overviews were readable | Fold placement table (A5) is my mapping |
| 16 | Physiopedia's range-of-motion table | 403 | Used Anatomy Standard and a clinical table instead |
| 17 | Neff and Fiume's paper on expressive stance (UC Davis preprint) | The PDF downloaded but could not be read here (no PDF tool) | Worth reading before the build: it is about exactly this, for animation. https://www.cs.ucdavis.edu/~neff/papers/stancePrePrint.pdf |
| 18 | After Effects Duik | Not researched | Not needed for an SVG rig |
| 19 | Chest depth 55 u, perspective divisor 1200, hem follow 0.6, seat 70 u, walking foot spacing ±40 | Mine | Marked E where used |
| 20 | Numbers taken from a search engine's summary of a paper, with the paper itself not opened | A1 row 6 (Bridgman / Gist plumb line), A1 row 10 (PMC10229507), A2 clinical table, A3 sitting alignment (PMC10999916), A7 row 1 (PMC3377910) | All are standard figures; open the page before quoting any of them in a video |
| 21 | `KNEEL_DROP = 104` comment says "hips on the heels" | By the rig's own leg lengths 104 is an upright kneel and heels-sitting is about 163 | Someone should look at the kneel in a side view before reusing the constant |
