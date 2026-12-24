# TASK 5 (WORLDS): HAND-OVER

FIRST VERSION, written 2026-12-24 while the work goes on. A part marked NOT YET is not done.
This file is kept current. The research is in `05_WORLDS_RESEARCH.md`.

## FOR THE OWNER

1. You can now pick ANY time period. Two tools do the homework before anything is drawn.
2. `tools/era_card.py` keeps one card for each period. A card says what people wore, their hair and shoes, the
   buildings, the furniture, the lamps, how they wrote, the weapons, the transport, the food, the money, the plants
   and animals, and the church things. It also lists the mistakes films make ("never draw") and what experts argue about.
3. Every line on a card rests on a named real thing: a museum object, a dig, or a picture made in that time.
4. `tools/ref_board.py "a thing"` fetches pictures of REAL objects from four open museums. It keeps only pictures
   that are free to use. It writes down the date, the museum, the link and the real size in cm. It makes one sheet
   you can look at. So an object is drawn from real objects, not from memory.
5. PROVEN: both tools pass their own tests (21 and 20 checks; each test also plants faults that must be caught).
6. PROVEN: five boards were made: a Herodian oil lamp, a Babylonian cylinder seal, a Roman helmet, a Byzantine
   censer and a sixteenth-century printing press. Example: twelve real lamps say a lamp is 7 to 11 cm long.
7. NOT YET: the eighteen period cards. They are being written now. (A first run was lost when the usage allowance ran out.)
8. I studied the four newest videos frame by frame. The main finding: the light has no shape. A lamp-lit room is as
   bright in the far corner as beside the flame. People throw no real shadow, so you cannot tell where the sun is.
9. NOT YET: three picture upgrades that fix this. All are opt-in: finished videos do not change.
10. DONE: the one-page World Card (`05_WORLD_CARD.md`): place, hour, light, camera, things, in that order, each
    with its tool, and the six world faults to look for on every draft.
11. NOT YET: the table of which engines the videos really use, and the cleaned-up skills.

What you must decide:
- ONE THING SO FAR. Auto mode stopped me from changing files under `.claude/skills` (the nine world skills are
  there). So nothing in the skills has changed. The changes are being written as ready files in
  `docs/research/TOPTIER_2026-12/05_skills_proposed/`, with a list of which file replaces which. Say yes and they
  can be copied in. Say no and the skills stay as they are; the tools and cards work either way.

## FILES

New (all mine):
- `tools/era_card.py`: the era card tool (list, find, show, traps, rests, check, links, template, index, self-test).
- `tools/ref_board.py`: the reference board tool (real museum objects, public domain only).
- `src/lore/eras/README.md`: the card format in ten lines, the sixteen parts, what counts as evidence.
- `docs/research/TOPTIER_2026-12/05_WORLDS_RESEARCH.md`: the diagnosis and the research.
- `docs/research/TOPTIER_2026-12/05_HANDOVER.md`: this file.
- `docs/research/TOPTIER_2026-12/05_WORLD_CARD.md`: the one-page World Card. Its home should be
  `.claude/skills/scene-detail/references/WORLD_CARD.md` (blocked for me: see "What you must decide").

Changed: none yet. No file that existed before was edited.
Commits: see the top of the final message (the first commit holds the five files above).

## FOR THE COORDINATOR

### (a) Block for CLAUDE.md (first version: 9 lines; the final one will add the upgrades and the World Card, 12 lines at most)

```
#   ANY TIME PERIOD: ERA CARD + REFERENCE BOARD FIRST (Top Tier T5, 2026-12-24): before any person, object or place of a
#   period is drawn, (1) `python tools/era_card.py find "<story or year>"`, then `show <id>` and `traps <id>` (cards in
#   src/lore/eras/: sixteen fixed parts, every line marked A, B or C and resting on a named real object; `check --all`
#   must PASS; a period with no card gets one from `template` first); (2) for every object on screen for a second or
#   more, `python tools/ref_board.py "<thing>" --era <id>` (real museum objects, public domain only, with date, museum,
#   link and real size in cm; the sheet is out/refs/<slug>/sheet.jpg) and LOOK at the sheet before writing the object
#   card: its SIZE line quotes the board's real sizes and its sources are the board's RESTS ON lines. Never size or
#   shape an object from memory when a board can be made. Films, stock art, AI pictures and later paintings of an
#   earlier time are never evidence. Self-tests: `python tools/era_card.py --self-test`, `python tools/ref_board.py --self-test`.
```

### (b) Words for the skill router

Send a message to `object-truth` (and name the two tools) when it has any of: time period, era, century, medieval,
Middle Ages, Byzantine, Reformation, Victorian, 1700s, 1800s, 1900s, "what did they wear", "what did it look like",
period accurate, historically accurate, look up, reference, comparison, museum, real object, "any time period".

### (c) Steps for the build checklist (stage: plan the picture, before the object cards)

- ERA CARD. Run `python tools/era_card.py find "<story or year>"` and `traps <id>`. It leaves a line `ERA: <card id>`
  and the copied traps list in `docs/<video>/cards.md`. If no card fits: `template`, fill, `check`.
- REFERENCE BOARDS. For each object on screen for a second or more run `python tools/ref_board.py "<thing>" --era <id>`.
  It leaves `out/refs/<slug>/board.md` and `sheet.jpg`. The object card in `docs/<video>/cards.md` quotes the board's
  size line and RESTS ON lines. (LOOK step: a person or Claude looks at the sheet; wrong tiles are named.)

### (d) Rows for qa_all.py

- `python tools/era_card.py check --all --quiet`: runs when any file under `src/lore/eras/` is newer than the last
  run (it takes about a second, so every run is also fine). FAIL when a card fails.
- WARN (not FAIL) when `docs/<video>/cards.md` exists and has no `ERA:` line.

### (e) Number changes proposed for files I do not own

None yet.

## RULES THAT LOSE

None yet. (Where period research disagrees with a line in `src/lore`, it will be listed here with the evidence, and
the old line will get a pointer, never a silent change.)

## DOWNLOADS

- Museum preview pictures, small (480 px), public domain or CC0 only, fetched through the museums' own public
  services: The Met, the Art Institute of Chicago, the Cleveland Museum of Art, Wikimedia Commons. They are in
  `out/refs/<slug>/` (five boards so far, about 58 pictures). `out/` is not in git. Nothing was committed.
- No package was installed. No account, sign-in, payment or licence.
- Requests carry only the search words (for example "oil lamp"). No name, email, channel or project was sent.

## PROOF

| Check | Result |
|---|---|
| `python tools/era_card.py --self-test` | 21 of 21 PASS. Planted faults that must be caught: a missing part, a line with no A/B/C letter, a line that cites a thing not listed, eleven real things instead of twelve, a thing with no link, too few cited lines, seven traps instead of eight, dress with no women, 800 years with no phases, an id that is not the file name, a pointer that names no file, an unfilled template. |
| `python tools/ref_board.py --self-test` | 20 of 20 PASS. Planted faults that must be caught: three licences that are not free (refused), a file that is not a picture (refused), another host and plain http (refused), a record without the must-word (refused). |
| Five boards | Made. Lamp: 12 objects from 3 services. Seal: 12 from 2. Helmet: 12 from 2. Censer: 12 from 2. Printing press: 10. The four older boards are being made again with the final code (NOT YET confirmed). |
| The two-video proof of the era tool | NOT YET (needs the cards: Nicholas must find the fourth-century card, the furnace must find Babylon). |
| Two periods never done before | NOT YET (Byzantium and the Reformation are being written first). |
| `npx tsc --noEmit -p .` and the golden check | NOT YET needed: no code under `src/` has been changed so far. |

## HONEST LIMITS AND WHAT I WOULD DO NEXT

- A board is only as good as the museums' own words. A person must look at the sheet. The tool cannot tell a
  print of a thing from the thing.
- Four museums are mostly strong in Europe, the Near East and America before 1900. Modern objects are often still
  in copyright, so boards for the twentieth century will be small.
- A card can pass the check and still be thin. The check counts lines, letters, links and real things. It cannot
  judge whether a line is true.
- Next: finish the cards, prove them on two finished videos and two new periods, build and measure the upgrades,
  then the table, the skills and the World Card.
