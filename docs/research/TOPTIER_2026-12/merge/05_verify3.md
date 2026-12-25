**INSTALL WITH THESE CHANGES** (area 05, worlds and time periods, round 3; independent check, 2026-12-24)

The cards and the finder work, and the raised grades have real sources. Two corrections in the older notes need new words, the finder
points some loose words at the wrong age, and one skill block is reworded. Use `merge/05_APPROVED3.fix.txt`.

I changed nothing except this file and `05_APPROVED3.fix.txt`. No render, no probe, no commit.

## 1. Re-run table

| Proof | Result |
|---|---|
| `era_card.py --self-test` | same: 56 of 56 |
| `era_card.py videos --check` | same: 100 planned videos, 0 with no card, PASS |
| `era_card.py check --all` | same: 20 of 20 PASS |
| `egypt_middle_kingdom` | same: 74 lines, 88 % cited, A 52 B 10 C 7, 39 real things, 13 traps |
| `before_abraham` | same: 69 lines, 80 % cited, A 42 B 11 C 11, 29 real things, 14 traps |
| `src/lore/eraCards.ts` compiles | same (strict, no error) |
| `apply_skill_fixes.py --check` on the three blocks | the refusal is by design; each OLD text is in its file exactly once |
| All links answer | not run again. The Met's pages refused me (too many requests); its open data service answered |

## 2. Card lines checked at the source

| Line | Source | Result |
|---|---|---|
| Soldiers' shoes thick with nails (A) | Josephus, War 6.1.8 | says it, of him and "every one of the other soldiers"; he slips on the temple pavement |
| Candles at the Gospel in the East (A) | Jerome, Against Vigilantius 7 | says it: even at dawn, as a sign of joy |
| Child's tunic (A) | V&A T.7-1947 | says it: Egypt, 450 to 650, 62 cm, waist tuck. Most of that span is after this card ends (AD 500) |
| Carthusian portrait (A) | The Met 49.7.19 | object, date and size are right. I could not open the picture, so habit, beard and hair rest on the helper's eye |
| American plants (B) | overview article | all nine are listed |
| Daric (B) | overview article | Darius the First, 8.4 g, a king with a bow |
| Small coins (B) | overview article | "small change", copper; it does not say "everyday buying" in those words. B is fair |
| 95 servants, 45 from Canaan or near (B) | article on the Brooklyn papyrus | says it, 1809 to 1743 BC |
| Statue of the man from Canaan (B) | Ancient World Magazine | says it: seated, red mushroom hair, yellow skin, fringed robe, throwstick; nothing about Joseph |
| The tower at Ur (B) | overview article | 64 x 45 m, mud brick, burnt brick in bitumen; only the lower part is old. The page read does not mention three stairs |
| Reed house on the trough (A) | the museum's page | says it: 3300 to 3000 BC, 96.5 cm, two lambs |
| No picture of early chariots in Egypt (B) | overview article | says it |
| Twelve Met objects in the two new cards (R2, R3, R5, R19, R21, R28; R2, R5, R12, R13, R16, R24) | the museum's data | number, date and size right for all twelve. What each figure wears was not checked |

**No grade was raised without a source that says it.**

## 3. Lookups of my own

| Asked | Landed on | Right? |
|---|---|---|
| Judges 7 · Genesis 41:14 · Daniel 6:16 · 1 Kings 18 · Matthew 26:39 | judges · Joseph's Egypt · Persia · Assyria · Roman Judea | yes, all five |
| "She Thought He Was the Gardener..." · "276 People, 14 Nights..." · "Who Wrote Amazing Grace?" · "Who Were the Giants Before the Flood?" · "Why Did an 11-Day Walk Take 40 Years?" | Roman Judea · apostles · 1700s to 1800s · before Abraham · wilderness | yes, all five |
| 44 more, many of them hard on purpose | 37 right | four wrong, three found nothing (section 4) |

I also read all 110 hand-chosen rows of `planned_videos.json`. I found none on a wrong card.

## 4. Faults, worst first

**W1. "Joseph the carpenter" finds Joseph's Egypt.** The Egypt and patriarch cards own the bare word "joseph", and the Gospel card has only "mary and joseph". Add to the
keywords of `src/lore/eras/roman_judea.md`: `joseph the carpenter, joseph of nazareth, joseph of arimathea, the carpenter`.

**W2. "Dream of Pharaoh" finds Moses' Egypt.** Add to `egypt_middle_kingdom.md`: `dream of pharaoh, dreams of pharaoh` ("pharaoh's dream" is there already).

**W3. Psalm 137 finds David's age.** "By the rivers of Babylon" is the exile; our own note 05 says so. In `tools/era_card.py`, table `BIBLE`, take `psalm|psalms|ps` out of
the shared line and give it its own: `('psalm|psalms|ps', [(1, 136, 'judges_early_kings'), (137, 137, 'babylon'), (138, 999, 'judges_early_kings')]),`

**W4. The correction on front courts is one-sided** (`src/lore/02_architecture_and_cities.md` line 198). The same text it uses for the wooden lattice at Tyre also
describes a large front court with pillars on all four sides and fountains in the middle (Eusebius, Church History 10.4.39 to 40). Replace the line with:
`> - A columned front court with fountains is certain for Tyre, about 315 (the same text describes it). It is not certain for every early church; one account puts the one at Old St Peter's in the 500s.`

**W5. Dura is stated too firmly** (02 and 07). "No longer lived in" rests on one new study, and the helper's own table calls it debated. Add `[B, one new study]` to
both lines. The advice to draw no beds or ovens there is good.

**W6. Joseph is still sent to the wrong Egypt in one place.** The era map at the top of `src/lore/05_old_testament_eras.md` (table 0, row 2) still lists "Joseph in Egypt" under
`egyptNewKingdom`. In that row write: `Moses, plagues, the Exodus, Red Sea (Joseph in Egypt: card egypt_middle_kingdom)`.

**W7. Small.** "Wisdom of Solomon 2" finds King Solomon's age; the book is from the Greek period. Found nothing: "Judith 13", "the woman caught in adultery", "the boy with five loaves". The last two belong in the keywords of `roman_judea.md`. Judith is no planned video.

**After any keyword change** run `python tools/era_card.py check --all` and `--self-test`, and write the index again.

**The other note corrections are right.** I read all of them. Two I tested at the source: the Black Obelisk (set up 825, tribute 841) and the Egyptian monks' dress (Cassian).
None contradicts a channel rule: named saints keep their icon looks, no halo is asked for, and the channel is never called Orthodox. The plain dress for unnamed bishops
before 400 agrees with `docs/RULES_CURRENT.md` line 119.

## 5. Breaches

None in `.claude/**`, `CLAUDE.md`, `src/characters/**`, `src/engine/**`, any video folder, `qa_all.py`, `checklist.py` or `RULES_CURRENT.md`. No commit of theirs.
Every changed file is on their list. The picture boards in `out/refs` are outside git, as they said.

## 6. The synagogue floor: APPLY

The file is `src/engine/sets/places/Synagogue.tsx`, line 59. The reading is right: `Ground` and `Paving` both have their top at height 0 over 9 x 12 m. `y={-0.02}` is the right cure.
- Two floors of the same colour and texture flash far less than the Nicholas lane did, so this is a precaution. Nobody has seen a flash here.
- The paving stops at 4.5 m to the sides and 6 m to the ends. Beyond it the floor will be 2 cm lower, so the wall benches will stand 2 cm above it. After the change, look at one still from the lowest angle.
- The golden check holds no synagogue picture, so its PASS says nothing about this set. Look at a still of the set itself.
I looked at every `Ground` and `Paving` in the other sets and found no second pair.

## 7. The three skill blocks

| Block | Verdict |
|---|---|
| R3-1 object-truth, rule 1 | SAFE |
| R3-2 object-truth, section 0 | REWORD. "Two cards named = two times on screen" is true only for a planned video. For loose words the second card is a guess. New words are in the approved file |
| R3-3 WORLD_CARD | SAFE |

None teaches a look that is OFF (`docs/decisions/PENDING_SWITCHES.md`), and none makes a claim about viewers. They must be placed by hand, or the list in `apply_skill_fixes.py` widened by the coordinator.

## 8. Merge items

1. **`tools/checklist.py`, step B3E (lines 61, 62): APPLY, both.** `find "<story or year>"` becomes `find "<story, verse, year or {v}>"`, and
   `a story before Abraham has no card: write `ERA: none` and why` becomes
   `a verse or the video's folder name also finds it; Genesis 1 to 11 is before_abraham, Joseph in Egypt is egypt_middle_kingdom`
   Then `python tools/checklist.py --write-md`.
2. **`docs/RULES_CURRENT.md` line 118, "Period facts": APPLY.** `find "<story or year>"` becomes `find "<story, verse, year or planned video>"`. Before the last ` |` add:
   `. Genesis 1 to 11 (card before_abraham) is our choice of look: never narrated as how it was`
3. **`tools/qa_all.py`:** nothing, agreed.
4. **`src/lore/eraPresets.ts`: APPLY all five.** The casting code takes only a type from this file, so no picture changes.
   - line 296: `'Black Obelisk of Shalmaneser III (set up 825 BC, shows the tribute of Jehu, 841 BC)'`
   - line 340: `'king: tall pointed cap, long robe, long staff'`
   - line 376: `small silver Yehud coins (YHD; an owl, or a lily and a falcon) in 4th-c. Judah`
   - line 408: `'mikva\'ot; a few stone vessels (most are from Herod\'s time to AD 70)'`
   - line 549: `'named saints: bare-headed, plain phelonion + omophorion (icon look); unnamed bishops before 400: plain long tunic and cloak, no band'`

## 9. STILL WEAK

- The Carthusian line is one portrait of one man. Do not take his long beard as the rule for every monk of that house.
- `before_abraham` has 42 lines marked A. They are true of the object or the text, not of Noah. The card says so at the top; a reader who opens only `traps` sees it in one line there.
- What figures wear in the Egypt card rests on pictures only the helper looked at.
- Several B lines rest on overview articles alone.
- Unknown words still find a card by one loose word, with no warning that it is a guess.
- No card yet for Christians outside the empire. No planned video needs one.

## APPLIED (2026-12-24, by the same checker, on the coordinator's word)

- W1, W2, W3 and W7: "Joseph the carpenter", "dream of Pharaoh", Psalm 137, "Wisdom of Solomon 2", "the woman caught in adultery" and "the boy with five
  loaves" now find the right card. Nine hard cases are new in the finder's self-test. "Judith 13" still finds nothing.
- W4: note 02 gives both readings of the front court, each with its source. W5: both Dura lines are marked [B, one new study]. W6: the era map sends Joseph to his own card.
- Merge items 1 and 2 are in (step B3E, row "Period facts"). `docs/BUILD_CHECKLIST.md` was written again from the tool.
- Merge item 4: all five lines of `src/lore/eraPresets.ts` are in. The only code that imports this file takes a type from it, so no picture can change.
- The synagogue floor (section 6) is under `src/engine/`, so it stays a work order.

Checks after the edits: era_card self-test 65 of 65 (was 56) · 20 of 20 cards PASS · 100 planned videos, 0 with no card · `eraPresets.ts`,
`eraCards.ts` and `Casting.ts` give no type error · `python tools/checklist.py nicholas` runs (37 done, 9 missing, 9 to look at).

Files I changed:
- tools/era_card.py (the psalms, one book, nine new checks)
- tools/checklist.py (step B3E)
- docs/BUILD_CHECKLIST.md (written by the tool)
- docs/RULES_CURRENT.md (row "Period facts")
- src/lore/02_architecture_and_cities.md
- src/lore/05_old_testament_eras.md
- src/lore/07_new_testament_world_and_acts.md
- src/lore/eraPresets.ts
- src/lore/eraCards.ts (written by the tool)
- src/lore/eras/roman_judea.md (keywords)
- src/lore/eras/egypt_middle_kingdom.md (keywords)
- docs/research/TOPTIER_2026-12/merge/05_verify3.md
