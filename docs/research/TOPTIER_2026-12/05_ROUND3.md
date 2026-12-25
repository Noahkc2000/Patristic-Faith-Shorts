# Area 05 "worlds", round 3 (2026-12-24)

Nothing was rendered, committed or pushed. No finished video changed. No switch was turned on.

## 1. DONE, with the proof

**1. Every planned video now has its era card.** All 50 titles of `VIDEO_IDEAS_TOP50_2027.md` and all 50 question titles are covered.
Before, many titles found no card, and "Daniel in the Lions' Den" found Babylon instead of Persia.
- `python tools/era_card.py videos --check` printed: `100 planned videos, 0 with no card: PASS`
- 62 of the 100 titles find a right card from their words alone. For the other 38 the title says nothing about the time ("Who Made God?").
  So the cards for all 100 were chosen by hand and stand in `src/lore/eras/planned_videos.json`, with ten bench titles.
  They are my reading of each title, not a rule. Change a row if the script goes elsewhere.

**2. The finder (`tools/era_card.py`) understands more.** A verse works (`find "Judges 7"`). A planned video's folder name or title works.
"Lions' Den" and "Gideon's" match. Loose words such as "prison" or "letter" no longer name a card.
- `python tools/era_card.py --self-test` printed: `56 of 56 checks passed` (it was 28 of 28; 28 checks are new).
- One old check was changed on purpose: "2000 BC" now names three cards, because three lands have one.

**3. Two new cards for periods that had none.**
- `egypt_middle_kingdom`, Joseph's Egypt: `PASS 74 lines 88 % cited A 52 B 10 C 7 39 real things 13 traps`
- `before_abraham`, Genesis 1 to 11: `PASS 69 lines 80 % cited A 42 B 11 C 11 29 real things 14 traps`
  This card says first that no museum object belongs to Eden or Noah and that the look is our choice. Its confidence is C.
- `python tools/era_card.py check --all`: 20 of 20 cards PASS. The index `src/lore/eraCards.ts` was written again (20 cards) and compiles.
- The verses behind the two new cards were opened and read.
- Links: all 39 of the Egypt card answer. 28 of 29 answer for `before_abraham`; the tool could not reach the PBS page (R25), but a second request got it (code 200).

**4. Weak lines raised or corrected, each with a source that was opened.**

| Card | Was | Now | Source |
|---|---|---|---|
| apostles_world | C: soldiers' soles have iron nails | A for soldiers in AD 70; plain travellers can have plain soles (C) | Josephus, War 6.1.8, Gutenberg 2850 |
| medieval_west | C: American plants | B, with hot peppers, tobacco and cocoa added | overview article |
| medieval_west | C: Carthusian dress | A for the off-white hooded habit; the side bands stay C | portrait of 1446, The Met 49.7.19 (picture looked at) |
| constantine_fathers | C: children's tunics | A | child's tunic, V&A T.7-1947 |
| constantine_fathers | C: small bronze coins | B | overview article |
| constantine_fathers | (new line) | A: candles lit at the Gospel, even in daylight | Jerome, Against Vigilantius 7 |
| persia | gold daric, no start given | B: first struck under Darius the First | overview article |

**5. Older notes corrected.** 24 of the 25 rows of "RULES THAT LOSE" (`05_HANDOVER.md`) now stand as a dated correction at the top of the
section they concern, in notes 02, 05, 06 and 07. The old text was not deleted. Row 2 (the many-cross cloak) concerns only CLAUDE.md.

**6. Card keywords cleaned** in twelve older cards. Example: "now" and "prison" no longer point at `today`; "potiphar" points at Joseph's Egypt.

**7. Work order: two floors at one height in the synagogue set (not applied).** File `src/engine/sets/places/Synagogue.tsx`, line 59.
`Ground` and `Paving` both have their top at height 0, the fault that made the Nicholas floor flash. Replace
```
      <Ground x0={-x - 0.4} x1={x + 0.4} z0={-z - 0.4} z1={z + 0.4} color={S.floor} tex="stone" noClouds />
```
with
```
      <Ground x0={-x - 0.4} x1={x + 0.4} z0={-z - 0.4} z1={z + 0.4} y={-0.02} color={S.floor} tex="stone" noClouds />
```
Colour and texture stay the same. I read the other sets in that folder and saw no second pair like it. This comes from reading the code;
no flicker was measured. After the change: the golden check, then `python tools/qa_flicker.py` on the first draft that uses the set.

## 2. SKIPPED, and why

- Pictures for W1 to W4, joined shadows, looks in motion, later-period markets, lamps for the other places: they need renders or engine edits.
- Philistine ox carts (wheels) and the Byzantine monk's scapular stay C: the pages that would settle them refused to open.
- The other C lines: most say "no picture is known" or describe our own choice. That is honest, so they stay.
- Traps: no card had a thin list (12 or more each), so none was padded.
- A card for Christians outside the empire (Armenia, Ethiopia, the Copts, Syria and Persia): not written. No planned video needs it. It is the next gap.
- Reading a cut from the video's own picture in the camera table: low value now, and it belongs with the camera tools.
- Links were tested for five cards only. `medieval_west` R70 timed out. Seven links in two older cards refuse robots and need opening by hand.

## 3. FILES (created or changed)

Created:
- src/lore/eras/before_abraham.md
- src/lore/eras/egypt_middle_kingdom.md
- src/lore/eras/planned_videos.json
- docs/research/TOPTIER_2026-12/05_skills_proposed/round3/round3.fix.txt
- docs/research/TOPTIER_2026-12/05_ROUND3.md

Changed:
- tools/era_card.py
- src/lore/README.md
- src/lore/02_architecture_and_cities.md
- src/lore/05_old_testament_eras.md
- src/lore/06_everyday_life_customs.md
- src/lore/07_new_testament_world_and_acts.md
- src/lore/eraCards.ts
- src/lore/eras/README.md
- src/lore/eras/apostles_world.md
- src/lore/eras/babylon.md
- src/lore/eras/constantine_fathers.md
- src/lore/eras/early_church.md
- src/lore/eras/egypt_new_kingdom.md
- src/lore/eras/greek_maccabees.md
- src/lore/eras/judges_early_kings.md
- src/lore/eras/medieval_west.md
- src/lore/eras/patriarchs.md
- src/lore/eras/persia.md
- src/lore/eras/roman_judea.md
- src/lore/eras/today.md

Outside git: picture boards in `out/refs/r3-*` (museum open-access pictures only).

## 4. STAGED SKILL BLOCKS (`05_skills_proposed/round3/round3.fix.txt`)

- R3-1, object-truth SKILL.md: the finder also takes a verse or a planned video.
- R3-2, object-truth SKILL.md: the same, plus Joseph's Egypt is not Moses' Egypt, and Genesis 1 to 11 is our choice of look.
- R3-3, scene-detail WORLD_CARD.md: the finder also takes a verse or a planned video.

`python tools/apply_skill_fixes.py --check` FAILS on all three: "not a file this fix set may touch". Its list of allowed files does not hold
these two skills. I did not widen that guard. Each OLD text is in its file exactly once, so they can be placed by hand.

## 5. MERGE ITEMS

**tools/checklist.py**, step B3E. One claim there is now wrong. Replace
`a story before Abraham has no card: write `ERA: none` and why`
with
`a verse or the video's folder name also finds it; Genesis 1 to 11 is before_abraham, Joseph in Egypt is egypt_middle_kingdom`
and in the same step replace `find "<story or year>"` with `find "<story, verse, year or {v}>"`. Then run `python tools/checklist.py --write-md`.

**docs/RULES_CURRENT.md**, row "Period facts" (line 118). Replace `find "<story or year>"` with `find "<story, verse, year or planned video>"`,
and add at the end of the row: ` Genesis 1 to 11 (card before_abraham) is our choice of look: never narrated as how it was`

**tools/qa_all.py**: nothing to add. The card check belongs to planning, not to a draft.

**src/lore/eraPresets.ts** (not edited, because the casting code imports it). These texts still carry the old facts:
- line 296, `Black Obelisk of Shalmaneser III (Jehu, 841 BC)`: set up in 825 BC, shows the tribute of 841.
- line 340, `king: tall rounded cap, long robe`: tall POINTED cap, long staff.
- line 376, Yehud coins `(owl, YHD)`: also a lily and a falcon.
- line 408, `stone vessels begin`: mostly from Herod's time to AD 70.
- line 549, `plain phelonion + omophorion`: no band on unnamed bishops before about 400.
