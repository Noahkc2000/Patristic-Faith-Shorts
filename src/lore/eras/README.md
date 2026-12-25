# ERA CARDS: one card per time period (`src/lore/eras/`)

Started 2026-12-24 (TOPTIER task 5, "Worlds"). Owner: "accuracy of objects of people from any time period i pick".

## What to do (ten lines)

1. A video is set in a time and a place. Find its card FIRST: `python tools/era_card.py find "<title or line>"` or
   `python tools/era_card.py find --year 1520` (BC is negative). A verse works too (`find "Judges 7"`), and so does the
   folder name or the exact title of a planned video (`find arksize`): those cards were chosen by hand in
   `planned_videos.json`. When a new idea list is written, add a row for each idea and run `python tools/era_card.py videos --check`.
2. Print the traps and keep them open while you plan: `python tools/era_card.py traps <id>`.
3. Read the parts the video needs: `python tools/era_card.py show <id> --section dress` (parts: phases, dress, hair,
   footwear, buildings, furniture, light, writing, weapons, transport, food, money, nature, worship, never, debated, rests).
4. For every object that is the focus of a shot, make a board of REAL objects: `python tools/ref_board.py "<thing>" --era <id>`
   and look at `out/refs/<slug>/sheet.jpg`. Take its size from the board, never from memory.
5. Write the object card (skill `object-truth`) with a RESTS ON line copied from the board.
6. A line marked [C] is our reconstruction: draw it, but never NARRATE it as fact.
7. A thing in part 15 (DEBATED OR UNKNOWN) is not stated in the script as fact. Say "many think", or leave it out.
8. No card for the period? Write one: `python tools/era_card.py template --id <id> --name "<name>"`, fill it from museum
   objects, then `python tools/era_card.py check <id>` until it prints PASS, then `python tools/era_card.py index --write`.
9. Holy figures keep their icon looks and the reverence rules of `CLAUDE.md`. A card dresses everyone ELSE.
10. Older deep notes stay where they are (`src/lore/01` to `09`, `eraPresets.ts`). A card points at them, it does not repeat them.

## The sixteen parts

`0 PHASES` (needed when the card covers more than 150 years) · `1 PEOPLE AND DRESS` (men, women, children and the old,
the rich, workers) · `2 HAIR AND BEARDS` · `3 FOOTWEAR` · `4 BUILDINGS AND ROOMS` · `5 FURNITURE` · `6 LIGHT SOURCES` ·
`7 WRITING AND BOOKS` · `8 WEAPONS AND ARMOUR` · `9 TRANSPORT` · `10 FOOD AND VESSELS` · `11 MONEY` ·
`12 PLANTS AND ANIMALS` · `13 WORSHIP AND THE CHURCH` · `14 NEVER DRAW` · `15 DEBATED OR UNKNOWN` · `16 RESTS ON` ·
`17 HOW TO DRAW IT WITH OUR RIG` (optional).

## How a line is written

- ONE plain sentence. It starts with its letter and ends with what it rests on:
  `- [A] A working man wore a wool tunic to the knee, belted, with two woven stripes from shoulder to hem. (R3, R9)`
- **[A]** we have the object, a dated picture or a text FROM the period. **[B]** what scholars agree on from several
  finds. **[C]** our best reconstruction, or a later convention (icons, films, Sunday school). Be strict: a museum essay
  that says "probably" is [B] at best.
- **An encyclopedia page alone never carries an [A]** (decided 2026-12-24, after an independent check found 108 such lines).
  Open the dated object, picture or text the page speaks of and cite THAT; if you cannot, the line is [B]. A line that
  holds a fact the object shows and a reading scholars add is split in two: the fact [A], the reading [B].
  The check now fails a card that breaks this. What was changed and why: `docs/research/TOPTIER_2026-12/05_cards_recheck.md`.
- Say what to DRAW: the garment's real name once, then plain words; its length (knee, calf, ankle); cloth; colours that
  the dyes of the time could make; how it closes (pin, belt, lacing, buttons and from when); sizes in cm or m.
- Write differences as differences: by class, by region, by phase ("after about 1340 men's tunics get short and tight").
- A pointer to notes we already have: `- -> src/lore/05_old_testament_eras.md section 2 (dress, in depth)`.
  A part that has a pointer needs fewer lines of its own. Never copy the older notes into a card.

## RESTS ON: what counts

`- R7 | what it is | its date | where it is (museum and number, or the site, or the manuscript's shelf mark) | https link`

1. Best: a museum object, an excavated find, a building that still stands.
2. As good for dress and daily life: art MADE IN the period (a dated relief, wall painting, mosaic, manuscript page,
   print, photograph) and texts written in it.
3. Allowed for [B] lines: a museum's own essay, a dig report, a university page, a standard handbook.
4. Weak (a third of the list at most): an encyclopedia page.
5. NEVER evidence: films, television, stock art, AI pictures, Pinterest, costume shops, later paintings of an earlier
   time (a Renaissance painting of the Nativity is evidence for the Renaissance, not for Bethlehem).

Rules: never write a link you did not open or get from `tools/ref_board.py`; never invent a museum number; if a page
would not open, find another source or drop the line. `python tools/era_card.py links <id>` tells you which links are dead.

## What the check enforces (`python tools/era_card.py check <id>`)

All header fields; every part present; enough lines in each part (10 for dress, which must cover men, women and
children); a letter on every line; every `(R..)` that is cited exists; 12 or more real things, each with a link;
half or more of the lines name what they rest on (70 % is the aim); no [A] line that rests on encyclopedia pages alone;
8 or more traps; 2 or more debated points; phases when the card is long. It reads FORM. Whether a line is true is still checked by a person opening its source.

## The cards

Run `python tools/era_card.py list` (20 cards on 2026-12-24, from Genesis 1 to today). Two were added last and need care:
`before_abraham` (Genesis 1 to 11: the look is OUR CHOICE, no museum object belongs to Eden or the flood) and
`egypt_middle_kingdom` (Joseph's Egypt, which is older than Moses' Egypt). Not covered yet: Christians outside the empire
(Armenia, Ethiopia, the Copts after 640, Syria and Persia), and everywhere far from the Bible lands and Europe before 1700.
The typed index for code is `src/lore/eraCards.ts` (generated; never edit it by hand).

## Honest limits

- A card is a synthesis by date and region. Inside a long card, always read part 0 and pick the phase.
- The museums behind `ref_board.py` are strong for Egypt, the Near East, Greece, Rome, Byzantium and Europe, and thin
  for ordinary people's clothes of any period (cloth rots; the rich are over-represented in art).
- Cards for 1900 onward rest on photographs: check that a photograph is dated and placed before trusting it.
