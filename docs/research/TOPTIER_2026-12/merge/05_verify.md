# Check of task 5 (worlds: camera, backgrounds, any time period), 2026-12-24

An independent read of finished work. Nothing was rendered, installed, committed or changed except this file.
Card faults marked "from memory" are my own knowledge, not looked up: open a source before changing the card.

## (a) Claims

| Claim | What I ran | Result | Verdict |
|---|---|---|---|
| Eight commits | `git cat-file`, `git merge-base --is-ancestor` on 24700ef 9385f1a dcccf16 eb2c182 ce30343 2bf1b26 bec1445 a18c87c | all exist, all on main | VERIFIED |
| Nothing left uncommitted | `git status --short` on the task's paths | clean | VERIFIED |
| Era card tool works | `era_card.py --self-test` | last line "21 of 21 checks passed" | VERIFIED |
| Reference board tool works | `ref_board.py --self-test` | last line "27 of 27 checks passed" (I made no board) | VERIFIED (self-test only) |
| Tall-frame picture measure works | `qa_values.py --self-test`, then `--tall --every 1.5` on out/nicholas/nicholas_v5_phone.mp4 | "12 of 12 PASS"; real run: 31 frames, exit 0 | VERIFIED |
| 18 cards pass | `era_card.py check --all --quiet` | 18 lines PASS, no FAIL | VERIFIED (it checks the form, not whether a fact is true) |
| Type check clean | `npx tsc --noEmit -p .` | printed no errors | VERIFIED |
| The index matches the cards | `era_card.py index` against `src/lore/eraCards.ts` | same (one blank last line apart). No scene code imports the file yet | VERIFIED |
| A story finds its card | Cana, Nicholas of Myra, Luther, Justinian, Abraham | the right card first, every time; the "never draw" lists are sensible and say what to draw instead | VERIFIED |
| A year finds its card | "1054" typed as words | Byzantium only; the medieval West is missed. `--year 1054` gives both | PARTLY |
| Same | "AD 33", "33 AD", "year 33", "AD 70" | NO CARD FOUND | NOT |
| Same | "2000 BC" | gives the card for TODAY | NOT |
| Lines marked A are certain | read `roman_judea` and `constantine_fathers` line by line; counted all 18 | every A line names a source, but 89 of 1,264 rest on Wikipedia pages alone (14 of 55 in `roman_judea`, 11 of 65 in `constantine_fathers`, 14 of 78 in `byzantium`). Faults below | NOT as strong as the letter says |
| Channel rules kept in the cards | read the two cards, searched all 18 for halo, gore, whips, slavery, "Orthodox" | no halo, no gore, slavery never shown by chained people, no self-label | VERIFIED |
| Skill files remove no rule | `git diff --no-index` on 12 files, then a script over every removed line | no rule lost; beaten lines carry a mark; frontmatter the same | VERIFIED |
| Every tool, file and component the skills name exists | script over the added lines | all exist except `scene-detail/references/WORLD_CARD.md`, which must go in first | VERIFIED |
| Half of all moves are a small push in | recounted from the per-shot data | 50 of 94 are pushes (53 %). "Small" is not true of all: scale change runs from 3 % to 74 % | VERIFIED, wording too strong |
| Camera travels under half a metre in two shots of three | recomputed from the recorded cameras | 58 of 86 (67 %), the same by path or by straight line | VERIFIED |
| People face the lens flat in 70 of 79 shots | recounted | 70 of 79, but this is the BODY angle, and the turned body (`yaw`) is still switched off until the owner's yes. It could not have been otherwise. Turned heads are not in the number | NUMBER VERIFIED, reading overstated |
| `shots_from_probe.ts` misses cuts | ran its cut rule again on three recordings | 28, 20 and 11 shots, as claimed. It really misses ONE cut a video; the rest are flat insert shots with no 3D camera, which it lists as gaps on purpose | PARTLY |
| Three picture upgrades are designs only | read the drafts; ran `engine_edits.py.txt` without `--write` | "would edit … 12 places", "… 4 places": the places still match today | VERIFIED |

**Is the camera method sound?** Yes for travel, height, tilt and lens: they come from the camera the scene really used.
Weaker parts: "no person", back views and 15 of the moves were typed by hand (13 of them for Cana); shots last 1.6 to 2.7 s, which by
itself keeps travel small; there is no comparison with another channel and no link to viewers staying. Say "our camera
rarely travels", never "this is why viewers leave".

### Card lines to change (the two I read)

`src/lore/eras/constantine_fathers.md`
- **Line 50, [A] bishop's band "with crosses … explained in a text of about 400".** It rests on one Wikipedia page. The early text is about a wool band; the crosses are not supported that early (from memory). Take "with crosses" out, or mark B.
- **Line 51, [B] "a band with crosses is safe only from about 400 on".** Too strong for the same reason. Write "a plain band from about 400; crosses later, date not found".
- **Line 37, [A] an emperor wears a band of pearls.** It gives no date. The jewelled band comes in only late in Constantine's reign, about 324 on (from memory). For the Milvian Bridge (312) it is an anachronism: laurel wreath or helmet. Add the date.
- **Line 27, [A] "buttons were not used to close clothes".** A general statement resting on one brooch: B.
- **Line 70, [C] "we have not found a dated museum shoe".** True of a museum shoe, but the card's own source R22 (the Cirta list, 303) also counts pairs of shoes (from memory). Open the link and use it.
- **Line 58, [A] Basil on dress.** It is advice in a letter, not a record of what monks wore: say "Basil advises".

`src/lore/eras/roman_judea.md`
- **Line 48, [A] "so women walk in sandals and not barefoot".** The two finds are A; the "so" is our conclusion: B.
- **Line 59, [A] the Masada ramp "of stones and beaten earth".** Most of its height is a natural spur of rock (from memory). Drawn as written it would be a huge built hill.
- **Line 71, [A] Roman lamps "belong with Romans and rich homes".** Size is A, who owned them is B.
- **Line 94, [A] the Galilee boat "room for four rowers".** Hull size is A, the crew is a reconstruction: B.
- **Missing from part 14 (never draw):** the Last Supper at a high table with chairs; a feather quill (reed pen instead); a round stone at every tomb. These are the mistakes this channel is most likely to make in this period.

## (b) INSTALL (needs the owner's own yes: auto mode refused writes under `.claude/`)

Verdicts:

| File | Verdict |
|---|---|
| object-truth, staging-logic, living-world, creative-visuals, illustrated-maps, pro-vfx, shot-design (with PRO_PROMPTS, VERTICAL_COMPOSITION, CAMERA_DOCTRINE) | SAFE TO INSTALL, once the World Card is in place |
| scene-detail | SAFE EXCEPT one line that contradicts the session's own decisions |
| painted-light | SAFE EXCEPT one line that reads as leave to break the light rule |

Nothing has to be restored. Two lines have to be reworded first, in `docs/research/TOPTIER_2026-12/05_skills_proposed/`:

1. `scene-detail/SKILL.md` line 163. Now: "The tomb stone (disc or plug) and the Last Supper seating (mats or couches) are still the owner's choice." Replace with:
   `- Decided 2026-12-24, the owner can overrule: Christ's tomb keeps its round rolling stone (most tombs of the time had a square plug); the Last Supper is on mats and cushions round a low table.`
2. `painted-light/SKILL.md` line 269. Now: "A rim is the exception: only when the light is beside or behind the person." Replace with:
   `- A rim is rare, and the PLAN draws it, never you: only when the light is beside or behind the person. Never under overcast or dusk.`

Then, from the project folder in Git Bash:

```bash
S=docs/research/TOPTIER_2026-12/05_skills_proposed
# 1. the World Card first: every one of the nine skills points at it (the sed drops its "Where this page should live" note)
sed '/^(Where this page should live/,/`05_HANDOVER.md`.)$/d' docs/research/TOPTIER_2026-12/05_WORLD_CARD.md > .claude/skills/scene-detail/references/WORLD_CARD.md
# 2. the safe ones
for f in object-truth/SKILL.md staging-logic/SKILL.md living-world/SKILL.md creative-visuals/SKILL.md illustrated-maps/SKILL.md \
  pro-vfx/SKILL.md shot-design/SKILL.md shot-design/references/PRO_PROMPTS.md shot-design/references/VERTICAL_COMPOSITION.md \
  shot-design/references/CAMERA_DOCTRINE.md; do cp "$S/$f" ".claude/skills/$f"; done
# 3. ONLY after the two lines above are reworded
for f in scene-detail/SKILL.md painted-light/SKILL.md; do cp "$S/$f" ".claude/skills/$f"; done
git diff --stat .claude/skills
```

The current files have not changed since the proposals were written. The prepared fixes of tasks 3 and 4 touch none of these
nine skills, and no hand-over of tasks 1 to 4 names them, so the order of installing does not matter.

## (c) MERGE ITEMS

### `tools/checklist.py`: paste after step `B3`, before `B4`; then `python tools/checklist.py --write-md`

```python
    ('plan', 'B3E', 'Era card: which time and place this is', 'object-truth (section 0), scene-detail (references/WORLD_CARD.md)', 'python tools/era_card.py find "<story or year>"; python tools/era_card.py show <id>; python tools/era_card.py traps <id>',
     [r'grep:docs/{v}/*.md::(?m)^[\s*\-]*ERA:[\s*`]*[a-z][a-z0-9_]{2,}'], True, 'write `ERA: <id>` and the traps that matter in docs/{v}/cards.md; a story before Abraham has no card: write `ERA: none` and why'),
    ('plan', 'B3R', 'Reference board: real things beside our drawing', 'object-truth (section 0)', 'python tools/ref_board.py "<thing>" --era <id>',
     [r'grep:docs/{v}/*.md::(?m)^[\s*\-]*BOARD:\s*\S+', 'look'], False, 'for every object on screen a second or more; write `BOARD: <thing>, out/refs/<slug>, looked at`; six of seven proof boards had a wrong picture, so a board is never used unseen'),
```
`BOARD:` is a new line I propose. The World Card (step 1) only asks for `ERA:`, so add `BOARD:` there too.

### `tools/qa_all.py`

Next to the `colour arc` check, inside `if mode in ('full', 'final'):`

```python
    # VALUES, TALL FRAME (2026-12-24, worlds): masses, value range, dark share, empty bottom third. A note, never a FAIL.
    if not stick: checks.append(('values, tall frame', ['python3', 'tools/qa_values.py', v, '--tall', '--every', '1.5'], None))
```
Two things to know. The tool always prints a line that starts "WARN share:", and `qa_all.py` counts any line that starts with WARN, so this row
would say WARN on EVERY video, a perfect one too. First change line 311 of `tools/qa_values.py`: `'  WARN share: '` to `'  share of frames marked: '`,
and print one real line (`WARN values: FLAT in 35 % of frames`) only when a test marks more than about a third. The limits were tuned on the same four videos they were tried
on, and FLAT caught one of four frames judged flat by eye.

Next to the `pipeline logs` rows, inside `if mode == 'final' and christian:`

```python
    cf = f'docs/{name}/cards.md'      # ERA OF THE VIDEO (2026-12-24, worlds)
    if os.path.exists(cf):
        era = re.search(r'(?m)^[\s*\-]*ERA:[\s*`]*([a-z][a-z0-9_]{2,})', open(cf, encoding='utf-8', errors='replace').read())
        rows.append(('era of the video', 'PASS' if era else 'WARN', era.group(1) if era else 'no `ERA:` line in cards.md (python tools/era_card.py find ...)'))
```
Do NOT add the proposed "era cards" row (`check --all`). It tests our notes, not the video. Run it after a card is edited.

### `tools/era_card.py`: the lookup fix (tried in memory: 21 of 21 self-tests still pass, all five stories unchanged)

In `find_by_text`, replace the line `tw = [fold_word(w) for w in words_of(text)]` with:

```python
    low = text.lower()
    ex = re.search(r'\b(?:ad|a\.d\.|year)\s*(\d{1,4})\b(?!\s*(?:bc|b\.c\.))()', low) or re.search(r'(?<![\d-])(\d{1,4})\s*(bc\b|b\.c\.|ad\b|a\.d\.)', low)
    bare = None if ex else re.search(r'(?<![\d:-])(\d{4})(?![\d:])()', low)      # four digits: 1054; "Psalm 119" is not a year
    m = ex or bare; by_year = []
    if m:
        y = int(m.group(1)); y = -y if (m.group(2) or '').startswith('b') else y
        by_year = [(1, c, [f'year {y}']) for c in find_by_year(y, cards)[0]]
    if ex: text = low[:ex.start()] + ' ' + low[ex.end():]       # "2000 BC" must not match the keyword "2000s"
    tw = [fold_word(w) for w in words_of(text)]
```
Change `if ym and not out:` to `if ym and not out and not by_year:`, and replace the last `return sorted(...)` with:

```python
    named = sorted([x[:3] for x in out], key=lambda x: -x[0])
    if ex and by_year and not any(x[3] for x in out): return by_year      # a clear date beats a loose word
    have = {x[1]['file'] for x in named}
    return named + [x for x in by_year if x[1]['file'] not in have]
```
Result: AD 33 and AD 70 give `apostles_world` + `roman_judea`; 2000 BC gives `patriarchs`; 1054 gives `byzantium` + `medieval_west`.
A bare "33" still finds nothing (use `--year 33`). Add those four as self-tests. Also missing as keywords: Christmas, chaplain.

### `docs/RULES_CURRENT.md`: rows for the table "Added 2026-12-24"

```
| Period facts | `src/lore` 01 to 09, `eraPresets.ts`, memory | **The era card first** (`python tools/era_card.py find`). For NEW videos an A line on the card wins over an older note. An A line that rests only on an encyclopedia page is checked at a real source before it decides a drawing |
| Bishops before the year 400 | the band with crosses on every bishop | **Named saints keep the look people know. Unnamed bishops wear a plain long tunic and a plain cloak, no band with crosses** (decided 2026-12-24; the owner can overrule) |
| Christ's tomb | disc or plug: open | **The round rolling stone stays**, though most tombs of the time had a square plug; the script never says every tomb had a round one (decided 2026-12-24; the owner can overrule) |
| The Last Supper | mats or couches: open | **Mats and cushions round a low table**, never a high table with chairs (decided 2026-12-24; the owner can overrule) |
| Pictures of real things | searched when in doubt | **A reference board** (`python tools/ref_board.py`) for each object on screen a second or more, looked at by eye before it is used |
| Over-the-shoulder camera | 0.6 to 0.9 m behind the shoulder | **About 3 m back on a long lens** (`otsShot` with `back`) |
```
The rule "people are lit by the light plan, never by hand" is already on that page: do not add it twice.

### `.claude/hooks/skill_router.py` (also needs the owner's yes)

The `ref` stage is for the owner's phone videos (`/act-it-out`). Museum and reference words must NOT go there. Give them their own stage, after the `ref` line:

```python
if has(r'\b(time period|era|century|centuries|medieval|middle ages|byzantine|reformation|victorian|1\d00s|what (did|do) (they|he|she|people) wear|what did (it|they) look like|period[- ]accurate|historical(ly)? accura\w*|reference (photo|picture|image|board)s?|museum|time of day)\b'): stages.append('era')
```
and in `C`:

```python
 'era': 'ERA CARD FIRST: `python tools/era_card.py find "<story or year>"`, then show and traps (18 cards, src/lore/eras); a line marked A wins over older notes in NEW videos · `python tools/ref_board.py "<thing>" --era <id>` for real objects, looked at by eye · skill object-truth section 0 · skill scene-detail references/WORLD_CARD.md (period, place, light, camera, things, in that order)',
```
For `build` add: `C['build'] += ' · NEW SCENE: the World Card (scene-detail references/WORLD_CARD.md) and the era card come before any set or costume'`.
I left out "place", "hour", "setting" and "look up": they are in too many ordinary messages. The router does not run on this PC until `docs/proposals/HOOKS_FIX.md` is applied.

### `CLAUDE.md` block

```
# ★★ ANY TIME PERIOD: THE ERA CARD, THE REFERENCE BOARD, THE WORLD CARD (2026-12-24, Christian channel): before any costume, set or
#   object of a NEW video: `python tools/era_card.py find "<story or year>"`, then `show <id>` and `traps <id>` (18 cards, Abraham to today,
#   src/lore/eras; each line marked A, B or C with its source). Write `ERA: <id>` in docs/<video>/cards.md. For every object on screen
#   a second or more: `python tools/ref_board.py "<thing>" --era <id>` puts photographs of real ones side by side. LOOK at the board: six of
#   seven proof boards had a wrong picture. Then decide in this order: period, place and hour, light, camera, things (scene-detail
#   references/WORLD_CARD.md). `python tools/qa_values.py <video> --tall` shows flat, dark or empty frames.
#   HONEST LIMITS: a card is knowledge, not drawings: no new costume or building was drawn, and `castPerson` stops at AD 500. 89 of the
#   1,264 A lines rest on Wikipedia alone: check those at a source. Shaped shadows, a lamp that lights the room and deeper air are
#   designs only. Nothing here is proven to hold a viewer. Hand-over: docs/research/TOPTIER_2026-12/05_HANDOVER.md.
```

### Corrections log

```
* [2026-12-24] ANY TIME PERIOD (top-tier upgrade, worlds): period facts lived in nine notes that stopped in the 400s and were wrong or too sure in 25 places (the session's own count). There are now 18 era cards with a source on every A line, a tool that puts real objects side by side, and one World Card that fixes the order of deciding (period, place and hour, light, camera, things). Learned: a card can pass every check and still be too sure, so an A line that rests on an encyclopedia page is checked before it decides a drawing; a picture library returns wrong things, so a board is looked at before it is used; our camera travels less than half a metre in two shots of three (58 of 86) and half its moves are a push in (50 of 94); bodies face the lens because the turned body is still switched off, not because each shot chose it. Details: docs/research/TOPTIER_2026-12/05_HANDOVER.md and merge/05_verify.md.
```

## (d) NOT DONE / WEAK, most valuable first

**1. The three picture upgrades are not built.** The code exists as text in `05_upgrades_wip/`. It has never been compiled in place or rendered.

| | New file | Edits to shared files | What is unproven | Risk |
|---|---|---|---|---|
| Shaped shadows | `src/engine/light/ShapedShadow.ts` (78 lines) | `Stylized3DEnvironment.tsx`: the invisible caster, `contactOnly`, `shadowPose`, shadow map 2048 to 4096; `world/Crowd3D.tsx` line 212: the goat needs `'ellipse'` | that a mesh drawing neither colour nor depth still throws a shadow; outlines for stand, kneel and sit only, so a raised arm throws none; other animals not checked | medium |
| Deeper air | `src/engine/light/DepthAir.ts` (43 lines) | the same file (fog, and a colour filter on far people); `sets/HeroSet.tsx` | the look; the cost of one filter per far person | low |
| A lamp that lights the room | `src/engine/light/LampRoom3.tsx` (44 lines) | both files above, AND `src/engine/PaintedLight.tsx`, which has no draft at all | on painted walls: that material keeps one light in three steps and ignores its colour, so a lamp makes rings instead of a smooth fall | high |

- Size: 165 new lines, 16 edits (12 in `Stylized3DEnvironment.tsx`, 4 in `HeroSet.tsx`), the additions to `tools/qa_light.ts` (corrected version never run), one before/after sheet `src/sheets/toptier/worlds/WorldsUpgradeSheet.tsx` with its entry in `src/Root.tsx`, and the `PaintedLight.tsx` work.
- Risk to finished videos: 76 source files name `Stylized3DEnvironment` and 33 name `PaintedLight`. Every switch must default to off. The three edited lines that ALL videos pass through are the shadow map size, the `light` value and the loop that draws the people.
- How: golden check BEFORE any edit; copy the drafts in; `engine_edits.py.txt` with no flag, then `--write`; `tsc`; `qa_light.ts`; the sheet; look at it full size; golden check AGAIN, it must match. Watch for a circular import (LampRoom3 imports from the engine file that will import its neighbours).
- Order I recommend: shaped shadows, deeper air, then the lamp, plain walls first. A look change also needs the owner's yes on the sheet.

**2. The era lookup fails on the years this channel uses most** (AD 33, AD 70). The fix is above and tested in memory.

**3. The letter A is too generous.** Only two cards were read by me and two by the session. Fourteen have been read by helpers only. Start with the 89 Wikipedia-only A lines, `roman_judea`, `constantine_fathers` and `byzantium` first.

**4. `tools/shots_from_probe.ts`.**
- It calls a cut only when the camera jumps more than 0.5 m AND far more than its neighbours, or turns more than 9 degrees, or the lens changes by more than 6, or the people change along with a small camera step. A cut between two similar cameras slips through:

| Missed cut | Frame | Camera step | Turn | Lens change | Why it was missed |
|---|---|---|---|---|---|
| Nicholas S20 to S21 | 945 | 0.83 m | 2.0° | 2 | over 0.5 m, but the shot before it moves 0.165 m a step, so "six times the neighbours" was not met; same people |
| Furnace S9b to S9c | 964 | 0.11 m | 1.7° | 1 | the people list DID change, but the step is under that rule's 0.2 m / 3° |
| Cana S1 to S2 | 64 | 0.007 m | 0.03° | 0 | the 3D camera does not change at all and no person is recorded: this cut cannot be seen in the camera data |

- So lower limits would catch the first two and never the third. The sound fix is to take the cuts from the scene's own shot list (or the video's picture) and use the camera only for the numbers.
- Flat insert shots (one in the furnace, six in Cana) have no 3D camera and are printed as gaps, not rows, so the camera checks skip them. Give them a row of kind INSERT.
- Cut times are rounded to the probe step (3 frames). Goliath has no table at all: its own stage never records a camera.

**5. No costume, building or object was drawn.** `castPerson` stops at AD 500, so a Luther or a Wesley still has to be dressed by hand.

**6. Older notes still disagree.** About 18 contradictions are listed in `05_skills_notes.md` section 5 and not marked in the notes themselves. One to settle: living-world says film a crowd from 2.5 m up; the Cana v5 rule says a high wide crowd is a pile of heads.

**7. The golden check was not run** by the session or by me. Its commits add tools, notes and one generated file that no scene imports, so I expect no change, but that is reasoning, not a test.
