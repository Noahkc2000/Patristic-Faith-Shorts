# NOTES: the nine world skills, tidied (a proposal)

Written 2026-12-24. Nothing under `.claude/` was changed. The proposed files are in `05_skills_proposed/`.
The owner says yes or no. If yes, use the list in the last section, HOW TO APPLY.

## 1. In plain words

- Every one of the nine skills now starts with "WHAT TO DO (ten lines)" and ends with "HONEST LIMITS". All nine have both blocks.
- Every one has the World Card line at the top.
- Ten build guides that no skill told you to read, or only named in passing, now have a pointer with their main rules.
- The two known contradictions are fixed: the over-the-shoulder camera, and lighting people by hand.
- `object-truth` starts with the era card and the reference board.
- The four faults from the blind review each have a plain rule in the right skill.
- No old rule was deleted. A replaced line is still there, with `(REPLACED 2026-12-20: ...)` in front of it.
- The other contradictions are only LISTED here (section 5). They are not changed in the proposal, because time was short.

## 2. Line counts of SKILL.md

| Skill | Now | Proposed | More |
|---|---|---|---|
| shot-design | 229 | 273 | 44 |
| scene-detail | 123 | 163 | 40 |
| painted-light | 312 | 352 | 40 |
| living-world | 101 | 135 | 34 |
| staging-logic | 137 | 172 | 35 |
| object-truth | 136 | 176 | 40 |
| illustrated-maps | 69 | 88 | 19 |
| pro-vfx | 126 | 149 | 23 |
| creative-visuals | 121 | 152 | 31 |

shot-design is 4 lines over the aim of about 40. It carries three guides.

How this was checked: a script compared each old file with its new one. The front matter is the same. Every old line is
still in the new file, or is there with a mark in front of it. Two lines of `pro-vfx` changed shape: "Results and limits:
<guide>" became the pointer "What goes wrong (from the guide ...)", and the heading "5. Known limits (honest)" became
"HONEST LIMITS" (its five points are all kept; the QA line that stood after them now stands before them).

## 3. What was added and what was marked, skill by skill

**object-truth.** Added: section 0 (era card and reference board, word for word from the brief), section 0b (pointer to
19b_PROPS_BUILD), the two blocks, one checklist line (a thing is drawn as its KIND; one-second test). Marked: nothing.

**shot-design.** Added: section 3b (pointers to 23b_CAMERA_R2, 24_ANIMATIC and 34_PROOF), the two blocks, a new table row.
Marked as replaced (the newer rule is 23b, section 5, rule 2, 2026-12-20):
- Section 3 table, OTS row: "`overShoulder` back 0.6–0.9 m, side ±0.32 m". New row under it: 3 m or more back,
  `otsShot(…, {back: 3.2, out: 0.9, mm})`, a long lens. 3.2 and 0.9 are the numbers the animatic tool itself uses
  (`src/engine/animatic/AnimaticPlan.ts`, lines 155 to 160).
- Section "MASTERY 6/7", `otsShot(…, {back: 1.45, out: 1.0})`: only the 1.45 is replaced.
- `references/PRO_PROMPTS.md`, prompt P3: `overShoulder(…, side, 0.75, 0.12, 30)`. New line under it.
- `references/VERTICAL_COMPOSITION.md`, rule 7: the same 1.45.
- `references/CAMERA_DOCTRINE.md`: only `python3` changed.

**painted-light.** Added: section 3a (pointer to 21b_LIGHT_COLOUR), section 3b (pointer to 20b_NATURE), the two blocks.
Marked as replaced for people in NEW videos (pointer: section 3a, which names the guide): the Rim cell in the five-pass
table; the Rim, Shadow side, Bounce and Light wrap points in section 1, point 9; the CHARACTERS row in the layer stack; the
`CharacterRig light={paintedCharLight(…)}` line in the code example; the paragraph "2D characters in the light";
`darkNoonCharLight`; "rim on characters" in the checklist. The advice for the SET is not touched.
`bounce` and `lightWrap` are on the "never by hand" list too: in `CharacterRig.tsx` (lines 147 and 148) a hand value wins
over the plan for those as well.

**scene-detail.** Added: section 0b (pointer to 18b_HERO_SETS), section 0c (pointer to 20b_NATURE), the two blocks,
checklist line 10 (a street has an END at both ends), and "no two floors at one height". Marked: nothing.
It also says that the code example in guide 18b still lights people the old way.

**staging-logic.** Added: section 4d (behind a sill, a table, a counter; pointer to 18b_HERO_SETS), one rule in section 7
(the same place keeps the same door, step, floor and lamp), two checklist lines, the two blocks. Marked: nothing.

**living-world.** Added: section 8 (pointer to 22b_LIVING_WORLD_R2), the two blocks. Marked: nothing.

**pro-vfx.** Added: "What goes wrong" in section 3b (from 26_SPECTACLE), the ten lines, three more limits. Marked: nothing.

**creative-visuals.** Added: section 6b (pointer to 25_WORDS), the two blocks. Marked: nothing.

**illustrated-maps.** Added: the two blocks. The skill had no limits text, so its limits come from what its own rules
say and from what no tool does. Marked: nothing.

## 4. python3

20 changed to `python`: shot-design SKILL 2, PRO_PROMPTS 7, CAMERA_DOCTRINE 4, VERTICAL_COMPOSITION 3, painted-light SKILL 4.
The other six skills had none. None is left in the proposed files.
(`python3 --version` on this PC prints "Python was not found".)

## 5. Other contradictions: LISTED ONLY, not marked in the proposal

The new top blocks and pointer sections already state the newer rule for most of these, but the old line still stands
unmarked. In A the newer side is clear, so each can be marked later in the same way. In B somebody must decide.

### A. The newer side is clear

| # | Old text (file) | Newer rule that wins |
|---|---|---|
| 1 | shot-design section 6: "rim colour = key colour"; `darkNoonCharLight(P, cam3)` on the characters. PRO_PROMPTS P5: "rim colour = key colour, bounce from the ground". pro-vfx: `LightWrapG` row and "`CharacterRig light / rim / lightWrap`" | One light plan per shot (T21, approved 2026-12-20) |
| 2 | shot-design section 3 table: FS 2.4–3.0, MS 1.4–1.8, MCU 1.0–1.2, CU 0.6–0.8 m. VERTICAL_COMPOSITION rule 7: `RIG_H` CU 1.4, MCU 2.0, MS 2.6, FS 2.9 | Picture heights for this figure: FS 3.8, MS 3.0, MCU 2.3, CU 1.9 (T24, 2026-12-20) |
| 3 | shot-design section 3 heading: "a person = 1.75 m" (used for framing) | Eyes about 1.5 m up, hair ends near 2.1 m (T23) |
| 4 | shot-design section 3 and 4, PRO_PROMPTS P3 and P10: `frameOn`, `camPath`, SceneWrapper drift and `focus` | `frameExact`, `camSpring`, `camShake`, `focusPull` in `CameraStd.ts` (T23) |
| 5 | shot-design section 7: "Caption at 38–45 % in the hook" | Its own next line (2026-12-10): `HookHeadline` from frame 0 |
| 6 | shot-design section 0 and 9, PRO_PROMPTS P1: shot table, then code | The animatic comes before any scene code (T24) |
| 7 | PRO_PROMPTS P6: "walks are planted (24-f cycle)" | A calm walk is 16 to 19 frames a STEP; 12 is hurried; `planRoute` (T13) |
| 8 | ANIMAL_CARDS, Ox: "the yoked pair walks in step" | The pair is OUT of step (`yokePair`, T17) |
| 9 | BACKGROUND_LIFE: "walk-bob, peck, look up, small hop" (pigeons) | Doves WALK with a head-bob, never hop (T17). Sparrows may hop |
| 10 | ANIMAL_CARDS (`quadrupedGait`, `wingFlap`), BACKGROUND_LIFE (`Donkey`, `Dog`, `Flock2D`), staging-logic section 1 (`Equine`, `walkSpeed / 400`) | New scenes: `src/engine/animals` (T17) and `planRoute` (T13) |
| 11 | living-world section 7: `walkers3D` / `group3D` / `place3D` placed by hand in a 3D set | `planCrowd` then `crowdChars3` (T22). Section 8 now says it comes first |
| 12 | pro-vfx: `Shake` + `traumaShake` | ONE shake, `camShake` with `{hits}` (T23) |
| 13 | pro-vfx: `ScrollUnroll` + `SheenText`, `KineticSlam`. creative-visuals: `KineticWords`, `Stamp`, `LayerTag`, `Callout` | Every word in a new video comes from the words kit; one `VerseCard` (T25). Section 6b now says it wins |
| 14 | pro-vfx: `GradeArc` as the "Colour script" and "Grade: ONE arc for the whole video" | A grade alone is refused: change the hour, place, weather, light or costume (T21) |
| 15 | creative-visuals CHECKLIST: "Labels readable (≥ 46 px cap height)". illustrated-maps section 3: "Town labels ≥ 18 px, region labels ≥ 22 px" | Cap heights in the finished picture: label 30, reference 26, note 22, key word 60 (T25) |
| 16 | creative-visuals CREATIVITY_BUDGET: "Big \"wow\" device … 1–2", and CHECKLIST: "1–2 \"wow\" devices" | ONE spectacle a video (T26); morph 1, zoom-through 1, match cuts 2 (T24) |
| 17 | scene-detail sections 3 to 5, PRO_PROMPTS P7: ranges and trees set by hand | `<LandscapeShot>` for a new outdoor view (T20), `heroSet` for the nine places (T18) |
| 18 | shot-design section 3 table, LOW row: elev "−10…−20 … Christ teaching" | A holy figure at most −18 degrees (CAMERA_DOCTRINE law 5, 2026-12-18; section 1 of the same skill) |

### B. Not clear: for you to decide

1. **The tomb stone.** scene-detail section 2: "a heavy disc stone (≥ 1.2 m across for the rare rolling-stone tombs)".
   OBJECT_CARDS: "A roughly squared plug stone, ≈ 0.6–0.9 m". Guide 18b section 6: over 98 % were plugs, "Owner to choose".
2. **The Last Supper.** Guide 18b section 6: older notes say Roman couches; the ready set draws mats and cushions. "Owner to confirm".
3. **How far a head turns in a conversation.** shot-design section 1: "`turn` ±0.35…0.6". Section 2: "rig `turn` 0.25–0.45".
4. **How high the camera is for a group.** Guide 22b: film a crowd from 2.5 m or more. CLAUDE.md, Cana v5 (the same day):
   "a crowd in a high wide shot is a pile of heads". staging-logic 4b: about 1.9 m for a named group. Likely all three hold:
   1.9 m for a few named people, 2.5 m and more only for a planned crowd. Nobody has written that down.
5. **The flash.** pro-vfx kit: `ImpactFlash` "peak ≤ 0.7". Spectacle: at most 0.5, and 0.35 with a holy figure. The first
   is for a blow, the second for the spectacle. One number would be simpler.
6. **Special transitions.** pro-vfx section 3: at most 2. Guide 24: at most 30 % of the cuts, with a limit for each kind.
7. **Far people and far places: soft or sharp.** DENSITY_GUIDE: "Close shots put the few extras FAR back and soft".
   CLAUDE.md, 2026-12-21: "a far background that the shot looks at is drawn SHARP". Both can hold; the first line needs
   "unless the shot looks at them".
8. **Labels on a map.** illustrated-maps: "At most ~10 labels". Words kit: never more than two FRESH things to read. Both
   can hold if the names come on one after another and go quiet. Nobody has tried it on a map.
9. **The Stickman channel** was paused on 2026-12-13. shot-design, painted-light and object-truth still name it, and
   scene-detail, staging-logic and illustrated-maps say "BOTH channels" in the front matter, which this task may not change.

## 6. Rules written in two or more of the nine

No repeat was replaced by a pointer. Most say more in one place than in the other, and time was short.

| Rule | Where it is written | The one place it should live |
|---|---|---|
| Sets at most 40 % saturation, the focus 80 to 100 % | painted-light (top and section 6), scene-detail section 1 | painted-light |
| Squint test, 3 to 4 value masses | painted-light, scene-detail section 8, shot-design section 5, living-world section 5 | painted-light |
| Nothing round or bright behind a holy head | staging-logic 4b, painted-light, scene-detail sections 4 and 5, pro-vfx section 1 | pro-vfx section 1 for light, staging-logic 4b for things |
| Everything has thickness, a base and something that holds it up | object-truth section 3, staging-logic section 4 | object-truth section 3 |
| People are drawn over the 3D set; `keepVisible` | staging-logic 4c, living-world section 5 | staging-logic 4c and 4d |
| Clouds, trees and mountains with real form | scene-detail 3 to 5, painted-light "Nature kit v2", OBJECT_CARDS part E | scene-detail |
| The rock-cut tomb | OBJECT_CARDS part B, scene-detail section 2, living-world section 7 | OBJECT_CARDS |
| Period houses | OBJECT_CARDS part D, living-world section 3, DETAIL_AT_DISTANCE | OBJECT_CARDS |
| Ropes at the wrists on every cross | scene-detail section 2, OBJECT_CARDS part A (already points there) | scene-detail section 2 |
| The picture ladder and the one-second test | VISUAL_STORYTELLING, creative-visuals section 4 | VISUAL_STORYTELLING for the ladder, creative-visuals for the test |
| Fill the frame only with what belongs | scene-detail section 6, staging-logic section 5, VISUAL_STORYTELLING | scene-detail section 6 |
| Boats sit IN the water | living-world section 4, OBJECT_CARDS part G, BACKGROUND_LIFE | living-world |
| No crossfades | CAMERA_DOCTRINE, pro-vfx, creative-visuals | CLAUDE.md section 4 |

## 7. Stale lines

Checked with a script: every file path in the nine skills and their references against the disk, every code name in
backticks against `src/` and `tools/`, and 14 named compositions against `src/Root.tsx`.

- No command names a missing tool. No named composition is missing. All 13 `public/props/*.glb` files exist.
- The only path names with no file are examples (`in.blend`, `public/props/x.glb`, `card.json`).
- Truly stale: `python3` (section 4), and the painted-light line `pip install --break-system-packages bpy==5.2.5`, which is
  for the cloud container and not for this PC. Left as it is.
- Stale in a GUIDE, not in a skill (not mine to change): 18b section 3 still lights people with `paintedCharLight`; 26
  section 7, limit 4 says the light plan still waits for the owner's yes (it was given on 2026-12-20).
- `overShoulder()` and `otsShot()` still have `back = 0.75` as their default in the code. Anyone who calls them with no
  number gets the old camera. That is code, so it is only noted here: always pass `back`.

## 8. What was not done

- The marks for the contradictions in section 5A, and the pointers for the repeats in section 6.
- Nobody has used the proposed skills on a real scene yet.
- The era cards are still being written: on 2026-12-24 at 01:39 `era_card.py find "furnace Babylon"` found no card.

## HOW TO APPLY

First the World Card. Without it the first line of all nine skills points at nothing:
- `docs/research/TOPTIER_2026-12/05_WORLD_CARD.md` becomes the NEW file `.claude/skills/scene-detail/references/WORLD_CARD.md`
  (its note in brackets, "Where this page should live", can then go)

Then, from `docs/research/TOPTIER_2026-12/05_skills_proposed/` to `.claude/skills/`. Each replaces the file of the same name:
- `object-truth/SKILL.md`
- `shot-design/SKILL.md`
- `shot-design/references/PRO_PROMPTS.md`
- `shot-design/references/VERTICAL_COMPOSITION.md`
- `shot-design/references/CAMERA_DOCTRINE.md`
- `painted-light/SKILL.md`
- `scene-detail/SKILL.md`
- `staging-logic/SKILL.md`
- `living-world/SKILL.md`
- `pro-vfx/SKILL.md`
- `creative-visuals/SKILL.md`
- `illustrated-maps/SKILL.md`

Before replacing, check that no other session has changed the skill file since 2026-12-24 01:40. If it has, its change must
be carried over by hand. Each skill can be taken alone, but `scene-detail`, `staging-logic`, `painted-light` and
`creative-visuals` are named by the others, so it is best to take all of them.
