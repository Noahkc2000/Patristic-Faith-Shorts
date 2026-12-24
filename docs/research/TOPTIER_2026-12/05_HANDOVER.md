# TASK 5 OF 5: WORLDS. HAND-OVER (final)

Written 24 December 2026, finished before the 03:00 deadline, by session `worlds`.
The research is in `05_WORLDS_RESEARCH.md`. Nothing was pushed. No finished video was rendered or changed.

## FOR THE OWNER

1. Any time period you pick now has a CARD. There are 18, from Abraham to today. A card says what people wore, their houses, lamps, books, weapons, food and money, and what we must never draw.
2. Every line on a card is marked A (a real dated object shows it), B (likely) or C (our guess). The cards rest on 1,004 named real things and hold 239 "never draw" lines.
3. Six periods are new to us: Byzantium, the medieval West, the Reformation, the 1700s and 1800s, the 1900s, and today. Our notes used to stop at the year 500.
4. One tool finds the right card from a story or a year ("wedding at Cana", "Luther", "year 1000"). All four newest videos find their own card.
5. A second tool gathers real museum objects for one thing (a lamp, a seal, a censer), with their real sizes in centimetres. It was tried on seven things.
6. A warning: a board is not safe unseen. Six of the seven boards had a wrong picture on them. I fixed four causes tonight. Someone must still look at the sheet.
7. The cards found 25 places where our older notes are wrong or too sure. Example: the king of Babylon wore a tall POINTED cap, not a rounded one. The list is below. No finished video was changed.
8. I measured the four newest videos. The camera hardly travels (two shots in three move less than half a metre), people always face the lens flat, and half of all camera moves are a small push in.
9. A new measure marks frames that are one flat tone. It is a "look here" light, not a pass or a fail.
10. There is a one-page World Card: place, hour, light, camera, things, in that order, each with its tool.

NOT DONE, said plainly:
11. A card is knowledge, not drawings. No new costume, building or object was drawn. The first video in a new period still needs its people and places designed from the card.
12. The picture upgrades (shadows with a true shape, a lamp that lights the room, air that thickens with distance) are designs only. Nothing was built into the engine. Nothing is proven.
13. The nine skill files were NOT changed. The app's safety mode stopped me from writing there. The new versions wait in a folder.
14. Two of the three boards I made at the end are too thin to draw from. A picture library was refusing requests tonight.

I DECIDED THESE (tell me if you want any of them another way):
15. Bishops before the year 400: the white band with crosses is not proven that early. Named saints keep the look people know. Unnamed bishops wear a plain tunic and cloak in new videos.
16. The tomb of Christ keeps its round rolling stone. Most tombs had a square plug, and the sources page will say so.
17. The Last Supper is drawn on mats and cushions round a low table, never at a high table with chairs.
18. Where a card line marked A disagrees with an older note, the card wins for NEW videos.

ONLY YOU CAN DO THIS ONE:
19. Say "yes, copy the skill files in" and the nine proposed skill files replace the old ones. I suggest yes.

## FILES

Commits, oldest first (none pushed): `24700ef`, `9385f1a`, `dcccf16`, `eb2c182`, `ce30343`, `2bf1b26`, then the commit that adds this page (`git log --oneline -- docs/research/TOPTIER_2026-12/05_HANDOVER.md`).

New tools:
- `tools/era_card.py`: look up, show, list traps, check, link-check, template and code index for the period cards. Self-test.
- `tools/ref_board.py`: a board of real museum objects for one thing, public domain only. Self-test.

Changed tool (old commands unchanged):
- `tools/qa_values.py`: added `--tall` (the tall-frame picture measure), `--patch`, `--ratio`, `--every`, `--self-test`.

Period cards (new), all in `src/lore/eras/`:
- `README.md`: the card format and what counts as evidence.
- `patriarchs.md`, `egypt_new_kingdom.md`, `wilderness.md`, `judges_early_kings.md`, `assyria.md`, `babylon.md`, `persia.md`, `greek_maccabees.md`, `roman_judea.md`, `apostles_world.md`, `early_church.md`, `constantine_fathers.md`, `byzantium.md`, `medieval_west.md`, `reformation.md`, `c18_c19.md`, `c20.md`, `today.md`: one card each.

Code (new, imported by nothing yet):
- `src/lore/eraCards.ts`: written by `python tools/era_card.py index --write`. Card ids, years, keywords and traps for code. Never edit by hand.

Changed note:
- `src/lore/README.md`: one table row added for `eras/`.

Reports, all in `docs/research/TOPTIER_2026-12/`:
- `05_HANDOVER.md`: this page.
- `05_WORLDS_RESEARCH.md`: the research report.
- `05_WORLD_CARD.md`: the one-page World Card.
- `05_boards_proof.md`: the seven proof boards, tile by tile, and the tool faults found.
- `05_camera_numbers.md`: the camera of the four newest videos, measured.
- `05_measure_notes.md`: the tall-frame measure, its limits and its table.
- `05_picture_research_notes.md`: 64 outside findings with links and confidence words.
- `05_used_or_not.md`: every engine and kit against the 28 finished videos.
- `05_upgrades_build.md`: the design note for the picture upgrades (not built).
- `05_upgrades_wip/`: five draft files saved as `.txt` so they cannot run (`ShapedShadow.ts.txt`, `LampRoom3.tsx.txt`, `DepthAir.ts.txt`, `engine_edits.py.txt`, `qa_light_additions.ts.txt`).
- `05_skills_proposed/`: nine proposed `SKILL.md` files and three proposed shot-design references.
- `05_skills_notes.md`: what the proposal changes, and what it leaves.

Not in git, on this PC only: `out/refs/` (247 board folders: small preview pictures, `board.md`, `sheet.jpg`) and `out/toptier/worlds/` (proof outputs, camera raw files).

Files I did NOT touch although my row lists them: everything under `src/engine`, `src/props`, `src/fx`, `src/creative`, `src/lore/eraPresets.ts`, and every `qa_*` tool except `qa_values.py`.

## FOR THE COORDINATOR

### (a) One block for CLAUDE.md (12 lines)

```
#   ANY TIME PERIOD: ERA CARD + REFERENCE BOARD FIRST (Top Tier T5, 2026-12-24): before any person, object or place of a
#   period is drawn, (1) `python tools/era_card.py find "<story or year>"`, then `show <id>` and `traps <id>` (18 cards in
#   src/lore/eras/, patriarchs to today: sixteen fixed parts, every line marked A, B or C and resting on a named real
#   object; `check --all` must PASS; a period with no card gets one from `template` first; code reads them through
#   src/lore/eraCards.ts, written by `index --write`); (2) for every object on screen for a second or more,
#   `python tools/ref_board.py "<thing>" --era <id>` (real museum objects, public domain only, with date, museum, link
#   and real size in cm) and LOOK at out/refs/<slug>/sheet.jpg before the object card is written: cross out the wrong
#   tiles, then quote the real sizes. A board is never used unseen, and DID NOT ANSWER means run it again later.
#   Films, stock art, AI pictures and later paintings of an earlier time are never evidence. Where a card line marked A
#   disagrees with an older note in src/lore, the card wins for NEW videos (list: TOPTIER_2026-12/05_HANDOVER.md).
#   A card is knowledge, not drawings: a new period still needs its people and places designed from it. Plan a place
#   with docs/research/TOPTIER_2026-12/05_WORLD_CARD.md; `python tools/qa_values.py <mp4> --tall` marks flat frames (WARN only).
```

### (b) Words for the skill router

Send a message to `object-truth` (and name `tools/era_card.py` and `tools/ref_board.py`) when it has any of:
time period, era, century, medieval, Middle Ages, Byzantine, Reformation, Victorian, 1700s, 1800s, 1900s,
"what did they wear", "what did it look like", period accurate, historically accurate, look up, reference,
comparison, museum, real object, "any time period".
Send a message to `scene-detail` (and name the World Card) when it has: place, setting, background, set, "where is it", hour, time of day.

### (c) Steps for the build checklist (stage: plan the picture, before the object cards)

- ERA CARD. Run `python tools/era_card.py find "<story or year>"`, then `traps <id>`. DONE when `docs/<video>/cards.md`
  holds a line `ERA: <card id>` and the copied traps list. If no card fits: `template`, fill, `check`.
- REFERENCE BOARDS. For each object on screen for a second or more run `python tools/ref_board.py "<thing>" --era <id>`.
  It leaves `out/refs/<slug>/board.md` and `sheet.jpg`. DONE when the object's card in `docs/<video>/cards.md` holds a line
  `BOARD: <slug>, tiles used: R01 R03 ...` (which shows somebody looked) and quotes the real sizes. This is a LOOK step.
- WORLD CARD. One filled copy of `05_WORLD_CARD.md` per place, in `docs/<video>/cards.md`. A LOOK step.

### (d) Rows for qa_all.py

- "era cards": `python tools/era_card.py check --all --quiet`. FAIL when any line of its output starts with FAIL. About one second, offline.
- "era of the video": WARN (never FAIL) when `docs/<video>/cards.md` exists and has no `ERA:` line.
- "values, tall frame": `python tools/qa_values.py <video.mp4> --tall --every 1.5`. WARN only, never FAIL: its limits were set on four videos.

### (e) Changes proposed for files I do not own, or did not touch tonight, with the evidence

1. THE NINE SKILLS (mine, but blocked). Auto mode refused my write to `.claude/skills/scene-detail/references/WORLD_CARD.md`
   and refused a helper that would edit the nine skill folders. I did not go round it. To apply, with the owner's yes:
   copy `05_WORLD_CARD.md` to `.claude/skills/scene-detail/references/WORLD_CARD.md`, then copy each file under
   `05_skills_proposed/<skill>/` over the same path under `.claude/skills/<skill>/` (12 files; the steps are in
   `05_skills_notes.md`, section HOW TO APPLY). Line counts grow by about 15 %.
2. `src/lore/eraPresets.ts` (mine; imported by `src/characters/Casting.ts` and `src/engine/world/Crowd.ts`, so by finished
   videos). The brief asked for added entries there. I did NOT edit it, so that no file a finished video uses changed and no
   golden run was needed in the last hour. The cards live in the separate `src/lore/eraCards.ts`. If one import place is
   wanted, add these two lines at the end of `eraPresets.ts` and run the golden check:
   `export {ERA_CARDS, eraCardsForYear, eraCardForText, eraCardTraps} from './eraCards';`
   `export type {EraCardId, EraCardIndex} from './eraCards';`
3. `src/characters/Casting.ts` (not mine). `castPerson` takes an `EraKey`, and the keys stop at AD 500. Nobody can be cast for
   Byzantium, the medieval West, the Reformation or later. Evidence: `EraKey` in `eraPresets.ts`; the six new cards say
   `preset: none`. Proposal: when the first such video is planned, add the period's dress to the cast pack from part 1 of its card.
4. `src/engine/PaintedLight.tsx` (not mine). The painted wall material keeps one light in three flat steps, ignores its colour
   and measures it against the main light. A lamp cannot visibly light a painted wall. Evidence: `05_upgrades_build.md`.
   Proposal: an opt-in input for one near light with a colour and a fall-off; default unchanged.
5. `CLAUDE.md`, the CINEMATIC block, "3.5 % grain". Proposal: add "for NEW videos pass a grain of 1.5 % or less; the default
   stays 3.5 % so finished videos do not change". Evidence: task 1's `01_raw_B_picture_pipeline.md` and finding 2.3 of
   `05_picture_research_notes.md` (compression takes grain first). Confidence: weak; not measured on our own uploads.
6. `.claude/skills/frame-critic/references/OWNER_EYE_CHECKLIST.md` (coordinator's). Four rows from the Nicholas blind review:
   - Is anyone painted OVER a sill, a table or a wall he stands behind? (clip him to both faces of the opening)
   - Is every prop drawn as its kind? (a teddy bear has ears, arms, legs and a muzzle)
   - Do a door, its step and the floor look the same in every shot that sees them?
   - Does every street, path and corridor END in something? (a wall, a gate, a house, a turn)
7. `docs/RULES_CURRENT.md` (coordinator's). A section "Added 2026-12-24 (worlds)":
   "Period facts: the era card wins over src/lore 01 to 09 and eraPresets for NEW videos when its line is marked A.
   Named saints keep their icon looks (owner's choice). A board is looked at before it is used. Over-the-shoulder camera:
   3 m back (`otsShot` with `back`), not 0.6 to 0.9 m. People are lit by the light plan, never by hand."
8. My own tool `tools/shots_from_probe.ts` misses cuts (28, 20 and 11 shots found where the videos have 29, 22 and 18; it stops
   on Goliath). The "camera plan" row of `qa_all.py` reads its table. Not fixed tonight. Until it is, trust a hand-kept
   `docs/<video>/shots*.json` over the probe's table. Evidence: `05_camera_numbers.md`, last section.

## RULES THAT LOSE

Older notes in `src/lore` and `CLAUDE.md` against the cards. "Card wins" always means: for NEW videos. Nothing finished changes.
I did not edit the older notes tonight. Each row should be corrected in its note when that note is next opened.

| # | Older note (where) | What the evidence says | How sure | Decided |
|---|---|---|---|---|
| 1 | Fourth-century bishops wear the white band with crosses (CLAUDE.md "Historical accuracy" and "PERIOD ACCURACY NOTES"; 07 section 8; preset `imperialChurch`) | First written about around 400, first pictured in the 400s; in 428 the bishop of Rome still scolded bishops for special clothes. https://en.wikipedia.org/wiki/Omophorion , https://en.wikipedia.org/wiki/Pope_Celestine_I | debated | named saints keep the icon look; unnamed bishops before 400 wear a plain tunic and cloak |
| 2 | The many-cross cloak has "no reliable date" (CLAUDE.md) | Pictured from about 1100, on patriarchs and the highest bishops first (card `byzantium`) | weak (an encyclopedia page) | a date is added; never before 1100 |
| 3 | Desert monks: a sleeveless tunic and a sheepskin (CLAUDE.md; 07 section 8) | Sleeves to about the elbow, a goatskin, usually no shoes; Antony owned two sheepskins. https://www.newadvent.org/fathers/350701.htm , https://www.newadvent.org/fathers/2811.htm | strong (texts of the time) | card wins; either skin is right |
| 4 | Dura is a "house church", about 240 (02 section 4.2; 07 section 8) | After the rebuilding it was no longer a home; the change is dated about 234. https://news.yale.edu/2024/08/12/house-call-new-study-rethinks-early-christian-landmark | debated (one new study) | say "a house rebuilt as a church"; draw no household things in it |
| 5 | Early church halls: a low marble screen and a front court as standard (02 section 4.4) | Tyre, about 315, had a carved WOODEN lattice round the altar. https://www.newadvent.org/fathers/250110.htm . One account puts Old St Peter's front court in the 500s | strong for Tyre, weak for the court | wood is right for the 300s; marble later |
| 6 | The king of Babylon wears a rounded tall cap (05 section 8; preset `babylonExile`) | The stone of Nabonidus shows a tall pointed cap and a long staff. https://artsandculture.google.com/asset/stela-of-nabonidus/-AEcCIf0_dXhTg | strong (one stone, a later king) | card wins |
| 7 | Persian-period lamps have a high disc base (05 section 9) | That foot belongs to Judah in the 600s BC. https://library.biblicalarchaeology.org/images/bsba120205300ljpg/ | weak (one picture) | needs a second source; until then a plain open lamp with a low base |
| 8 | Yehud coins show the owl (05 section 9; 06 section 8; preset `persian`) | There is also a lily and falcon type. https://www.harvardartmuseums.org/collections/object/322098 | strong | added |
| 9 | Gold darics are "4th century BC" (06 section 8) | They begin under Darius I, about 500 BC | weak (search results only) | needs a source |
| 10 | The tower of Babylon had seven stages (05 section 8; presets) | Six terraces and a temple, on a stone some doubt | debated | say "a stepped tower"; give no count |
| 11 | The Black Obelisk is dated 841 BC (05 section 7; preset `dividedKingdoms`) | The stone was set up in 825 BC; 841 is the year of Jehu's tribute (card `assyria`) | strong | card wins: "825 BC, showing the tribute of 841" |
| 12 | Assyrian soldiers wear iron pointed helmets throughout (05 section 7) | Bronze in the 800s BC; iron spreads from the late 700s (card `assyria`, the Dezso study) | strong | card wins |
| 13 | Hezekiah's tunnel is certain, marked A (05 section 7) | Its date is argued (late 800s or early 700s BC); the Broad Wall is now carbon-dated before Hezekiah | debated | mark B; scripts say "the tunnel linked with Hezekiah" |
| 14 | A four-room house must have stone pillars (05 section 5) | Common, not required | strong | soften the note |
| 15 | Philistines: banded corslet, tasselled kilt, central-grip shield (05 section 5) | The helper's pages support only a breastplate, a short kilt, a round shield and an upright headdress; the Penn link in the note is dead (404) | weak (the Egyptian reliefs were not opened) | the old note stays; replace the dead link |
| 16 | Beni Hasan: "a group of 37", men in ankle robes, children in panniers (05 section 2) | The text says 37 but 15 are drawn (8 men, 4 women, 3 children); men's robes reach the knee; two children sit on top of the bundles | strong (a study and the museum copy; the painting itself not seen) | card wins |
| 17 | The patriarchs' lamp has one pinched corner (05 section 2; presets) | The dated early lamp, about 1900 BC, has FOUR; one corner comes later | debated | four for Abraham's time, one for Jacob's sons; both are our guess for a given story |
| 18 | Shechem's gate has three pairs of piers (05 section 2) | Not confirmed by the helper; Dan's gate has three brick arches | weak | the old note stays |
| 19 | Egyptian men are clean-shaven (05 section 3) | A stela and a statue show a short chin beard | strong | "mostly clean-shaven; a short chin beard on some" |
| 20 | Trap: never a chariot wheel with 8 or more spokes (05 section 3) | Six is right for most of the period; four came first; one royal chariot had eight | strong | keep six as the rule; drop "never" |
| 21 | Closed moulded lamps in the Greek period (05 section 10 and its trap table) | Judeans under the Hasmoneans went back to simple folded open lamps | strong | folded lamps in Maccabee homes; closed lamps for Greeks |
| 22 | The kausia is a flat felt hat (05 section 10; presets) | A figurine shows a round cap with a thick band; felt is unproven; the "Greek hat" of 2 Maccabees 4:12 is wide-brimmed | strong | card wins |
| 23 | Stone vessels start in the Hasmonean age (05; presets) | Sources give the early or the late first century BC, to AD 70 | debated | "from Herod's time to AD 70; a few earlier" |
| 24 | The Erastus paving at Corinth is certain, with Romans 16:23 (07 section 5) | Its date, and whether he is the same man, are argued | debated | mark B; scripts say "an Erastus" |
| 25 | Ephesus theatre: 20,000 to 25,000 seats (07) | Sources run from about 17,000; the stage was still being rebuilt until about AD 66 | strong | give the range; show scaffolding on the stage in Paul's day |

Rules inside the skills that lose (fixed in the PROPOSED skill files only):

| Older rule | Loses to |
|---|---|
| shot-design line 115: an over-the-shoulder camera 0.6 to 0.9 m back | about 3 m back with a long lens (`otsShot`, always pass `back`; its default is still 0.75 so finished videos do not change). Rule of 2026-12-20, `23b_CAMERA_R2_BUILD.md` |
| painted-light lines 195 and 209: light each person by hand | the light plan, owner's yes of 2026-12-20 |
| my own note that the furnace frame at 26.0 s is the fire | it is the king on his throne |

Left for a later decision, listed in `05_skills_notes.md` section 5B: head-turn time in a talk (0.35 to 0.6 s or 0.25 to 0.45 s), camera height for a group (2.5 m or 1.9 m), the flash limit, how many special transitions, far people soft or sharp, how many map labels.

## DOWNLOADS

- No program, package, model or font was installed. `package.json` and `package-lock.json` were not touched by me.
- Small preview pictures (480 px copies) of museum objects, public domain or CC0 only, into `out/refs/` (247 folders). Never committed.
- Services asked, all open, none needing an account or a key: The Met Open Access API, the Art Institute of Chicago API, the Cleveland Museum of Art Open Access API, the Wikimedia Commons API.
- Requests carried the search words only. The owner's name, email, channel and project were never sent.
- Pages read for the cards are listed in each card's RESTS ON part (1,004 rows).
- One web page (about Jason's Tomb) held text aimed at an AI. It was treated as text, not as an instruction.

## PROOF

| Check | Result |
|---|---|
| `python tools/era_card.py --self-test` | 21 of 21 checks passed (02:01). Eleven of them are planted faults that must fail, among them: a missing part, a line with no letter, a thing that is not listed, eleven real things, a real thing with no link, lines that rest on nothing, seven traps, dress that leaves out women, 800 years with no phases |
| `python tools/ref_board.py --self-test` | 27 of 27 checks passed (02:04). Planted faults: a CC BY-SA licence, a file that is not a picture, a Roman coin offered as a Roman helmet, a Chinese censer on a Byzantine board |
| `python tools/qa_values.py --self-test` | 12 of 12 passed |
| `python tools/era_card.py check --all --quiet` | 18 cards, 18 PASS, no FAIL, no WARN (02:00) |
| Lookups for the four newest videos | Nicholas finds `constantine_fathers`; the furnace finds `babylon`; Goliath finds `judges_early_kings`; Cana finds `roman_judea` (it found NO card before tonight's fix) |
| Lookups for two periods never done | "Justinian builds Hagia Sophia" finds `byzantium`; "Luther nails theses" finds `reformation`; years 1000, 1611 and 1850 find the right cards |
| 20 more lookups | all right; "Noah's ark" correctly finds no card and says why |
| Link check, after the fix | byzantium 99 answer, 0 dead; roman_judea 30, 0 dead; apostles_world 46 answer, 3 refuse robots, 0 dead; reformation 99 answer, 2 refuse robots, 2 unreachable (a Science Museum page that drops in and out, and one more) |
| Link check, by the helpers, before the fix | no dead link on 11 cards; on assyria one PDF was marked unreachable though it had just been read; 7 false "dead" marks on Art Institute pages across 5 cards (the check now asks the museum's record service). Egypt, wilderness, patriarchs, c18_c19 and assyria were not run again after the fix |
| Seven proof boards | made, opened and judged tile by tile: `05_boards_proof.md`. Six of seven had a wrong tile |
| Three boards with `--era`, after the fixes | censer and byzantium: 8 objects, the Chinese censer gone, one weak tile. Printing press and reformation: 1 object. Roman helmet and roman_judea: 1 object, coins and busts gone. Commons "DID NOT ANSWER" each time, and the tool said so |
| The measure on two videos | Nicholas 3.0 s PASS, 12.0 s WARN; Goliath 28.5 s PASS, 19.5 s WARN (`05_measure_notes.md`) |
| `npx tsc --noEmit -p .` | exit 0, no errors (02:03) |
| `GL=angle node tools/qa_golden.mjs` | NOT RUN. No file that a finished video uses was changed by me: only Python tools, card files, reports and the new `src/lore/eraCards.ts`, which nothing imports |
| Renders | none. The render lock was never taken by this session |
| Disk | 26 GB free at 02:01 |

## HONEST LIMITS, and what I would do next

Limits:
1. The cards are knowledge. Nothing was drawn from them. The cast pack cannot yet cast anyone after AD 500.
2. I read two cards line by line and every helper's report. I did not check each of the 1,864 lines.
3. Many lines marked A rest on an encyclopedia page about an object, not on the object's own record. They are really B.
4. The boards let wrong things in. The fixes cut the worst cases; they do not make a board safe unseen.
5. Wikimedia Commons limited our requests for the last two hours, and the Met refused at times. Boards made tonight are thinner than they should be. Too many boards were asked for at once: that was my doing.
6. The three picture upgrades were never rendered. The brief asked for three to five built, each with a sheet and a check. None is built.
7. The three most useful unused engines were not made easier. They are only named.
8. The nine skills are unchanged. Only a proposal exists.
9. The tall-frame measure was tuned on the same four videos it was tried on.
10. `tools/shots_from_probe.ts` misses cuts. Found, not fixed.
11. Stories before Abraham have no card. "Joseph in Egypt" falls between two cards.
12. Nothing here is proven to hold a single viewer.

Next, in this order:
1. Run every board again on a quiet day, one at a time, and keep the good sheets.
2. Correct the 25 older notes, one note file at a time, each from its card.
3. For the first video in a new period: design its people from part 1 of the card and add them to the cast pack.
4. Build the true-shape shadow first, behind an opt-in switch, with a before and after sheet and a golden run. Then the lamp, which needs the painted wall material changed.
5. Fix `shots_from_probe.ts` so the camera checks see every cut.
6. Use one unused engine in the next video on purpose: a hero set, most likely the Galilee shore.
