# 02 HAND-OVER: THUMBNAIL LAB (task 2 of 5, session `thumb-lab`)

Two parts. The SECOND PASS (2026-12-24, about 10:15 PST) stands first. The FIRST PASS (02:10 PST) follows it as it was written.
Where the two differ, the second pass is right. First-pass lines that no longer hold are marked "[second pass: ...]".

# SECOND PASS

## S1. FOR THE OWNER

You said at 02:25: "you can continue if there's more to do ... do it until it is finished."
A second session then checked my first work. It found six weak points. I tested each one. All six were true. All six are fixed.

1. The main fault. My first advice asked for a big head AND lower words. Both cannot fit. The phone's search page writes the video's title over the lower part of the picture. Now ONE planner works out the head and the words together. The rough mocks, the builder's instructions and the check all use it, so they cannot disagree.
2. The proof. I drew one real thumbnail from the tool's instructions alone: Nicholas, Santa with a finger at his lips. I copied the tool's two lines of numbers and tuned nothing by hand. It passes the check: no fault, one warning (a busy picture). Look at `out/thumb/nicholas/proof/proof_three_side_by_side.jpg`.
3. It is a PROOF picture. It is not a new final. Your finished Nicholas thumbnail is untouched and still passes.
4. Honest: my first try also passed the check, and it still had two faults that I saw by eye. The tip of the hat touched the words. The fist lay under the title. I found three causes in my own tool and fixed them, and I taught the check to see the first fault. The second try is clean. So a pass is not the end: somebody looks at the picture.
5. One more fault I found by looking at a sheet, not by a check. On the Goliath sheet the small spike on the giant's helmet touched the words. The tool had measured only the round part of the helmet. While fixing that I measured every head in all three videos. The same measure went wrong in two more ways: behind a man with flat hair it took a block of wall for a hat, and it took a letter that stood on a hat for part of the hat. All three are fixed. A person now has ONE hat height in all his pictures: the one that most of his frames agree on. The giant's head is now 39 % of the width (it was 43 %), and his spike is clear of the words.
6. The price of the careful layout: Santa's head is smaller than on your finished thumbnail (39 % of the width against 47 %). The tall cap, the words and the hand must all fit between the top cut and the title. Nobody knows which of the two gets more taps. The tool now names both sizes and says what each costs. You choose.
7. The words. The tool no longer cuts words out of the narration. That gave NOT MISS and HIS FACE. It now takes the words from your own plan, or the words you give it, or it draws NO words. No words is better than weak words.
8. Fewer pictures, more different. It proposes up to six. Twins and weak fillers are left out. Now: Nicholas 4, the furnace 5, Goliath 3. A picture where something HAPPENS ranks above a calm face.
9. No ending in the words. WALKED OUT ALIVE is refused. ONLY THE ROPES? is refused too: it is the answer.
10. The check sees more: a hand under the title, a thing you name (a stone, a gift), words that sit on a hat, a three-bar cross, and a check that is out of date.
11. Seven older thumbnails have the three-bar cross: three of the manger and four of the one-letter video. They now FAIL the check. That is your own rule since 5 December. I changed none of them.

What is proven

12. The tool's own test passes (327 checks). The code was also broken on purpose, one rule at a time, to see whether the test notices: 80 faults were tried and 79 were noticed. The one that was not is harmless: three other guards stop the same fault.
13. Nine spoiled copies of your Nicholas thumbnail are all caught: seven fail and two warn, each for the right reason.
14. The proof picture landed where the instructions said: head 39 % (the instructions said "about 39 %"), 28 px between hat and words (planned 26), no hand under the title.
15. NOT proven, and it cannot be: that any of this gets more taps. In the Shorts feed no thumbnail is shown at all.

What I need from you (none is urgent)

16. Pick a thumbnail for the furnace and for Goliath from the new sheets: `out/thumb/furnace/contact.jpg` and `out/thumb/goliath/contact.jpg`. Then it is drawn and checked. My own picks: furnace number 1 (a hand checks his hair, DID IT BURN?) and Goliath number 1 (the giant and the stone in the air).
17. Head size, when a figure wears a tall hat: careful (everything is seen on every page) or bigger (the first word is cut on one small page)?
18. The seven old thumbnails with the cross: redraw them, or leave them?
19. Two screenshots from your phone: your channel's Shorts tab in the YouTube app. They replace a guess in the tool.
20. As before: YouTube Studio, a Short, Analytics, "How viewers find your Shorts". It says how much a thumbnail can matter on your channel.

## S2. THE REVIEWER'S CLAIMS, EACH TESTED

The claims are in `docs/research/TOPTIER_2026-12/merge/02_verify.md`, section (a) rows marked NOT and section (d). I took them as claims to test.

| Claim | How I tested it | Found | What is there now |
|---|---|---|---|
| N1, d1: the brief contradicts the check (head 48 to 52 % AND words from y 240) | the finished Nicholas thumbnail moved down 60, 90 and 120 px, then `--check` | true: all three fail K6 | one planner, `tools/thumb/layout.py`; the mock, the brief and the check read it; one real still drawn from a brief passes (S6) |
| d2: the words are scraps of narration | the three first-pass sheets | true (NOT MISS, HIS FACE, THEY TOLD HIM) | the tool draws no narration at all: the plan's ideas, `--try-words`, the video's own on-screen words when they open a question, else NO words |
| d3: the six are too alike and the rank misses the best idea | the furnace sheet: four near twins, the best idea ranked fourth | true | "what happens" is the biggest row (20 points); twins, calm copies and fillers are dropped; the furnace's best idea is now number 1 |
| d4: an outcome is not refused | `--try-words "WALKED OUT ALIVE" --name furnace` | true: it passed | refused: "tells how it ends (ALIVE)" |
| d5: half faces at the edge and filled-in striped edges | furnace 5, Goliath 1, 4, 5 of the first sheets | true | both cost points (row "clean") and are dropped while better moments remain; a filled edge is a soft dark ground, never stripes |
| d6: the check does not see a hand under the title or a three-bar cross | `manger_thumbnail_v4.png` had no row for its cross | true | rows K6h (a found hand, WARN), K6k (a thing you name, FAIL), K12 (a three-bar cross, FAIL) |
| d7: the phone app is not measured | cannot be done from this PC | true | still a guess, marked so; it needs your screenshots (S1 item 19) |
| d8: a stale check is not noticed | changed one byte of a checked picture | true | `--fresh <video>`, `tools/thumb/evidence.py`, and row K2 in `tools/qa_package.py` |
| d9: probes without names lose the known-figure points | the Goliath run | true | `--known "#8E2A22,#C9B08A"` names a figure by its robe colour (the page prints the colours). Naming the figures when the probe is made is still better; that is not my file |
| N2: only two finished thumbnails pass, seven others fail | `--check --no-write` on all nine tall Christian thumbnails in git | true: 2 pass, 7 fail | nothing changed in them. All seven fail K12 (the cross) and K6 (the face or the words under the title or cut); two also fail K4 (a small face), two K1 (more than three words), one K5 and K8 |
| N3: the 17 deliberate breaks cannot be repeated | nothing on disk recorded them | true | `tools/thumb/breaks.py` holds every break and prints which check notices it (S6) |
| N4, N5: the tool review and the tile measurements were not checked again by the reviewer | not repeated by me either | open | as in the first pass: `02_raw_A_surfaces.md` and `02_raw_C_tools.md` hold every link and number |

Found by me while closing, not by the reviewer: the measure of a hat's height was wrong in three ways (S1 item 5; numbers in S6; what is left in S8).

## S3. FILES OF THE SECOND PASS

New (all mine)
- `tools/thumb/layout.py`: the planner. Head size and word place worked out together; `judge()` is the rule set that the planner AND `--check` use.
- `tools/thumb/happen.py`: "something happens": another person's hand at the head (from the probe), a thing that moves beside the head (from the picture).
- `tools/thumb/marks.py`: two finders for the check: a three-bar cross, and a hand (skin colour inside an ink outline).
- `tools/thumb/evidence.py`: is the check on file still the check of the picture on disk (sha1)?
- `tools/thumb/breaks.py`: the tool broken on purpose in memory, one rule at a time (80 breaks), to prove that the self-test notices. Not part of `--self-test`.
- `src/sheets/toptier/thumb/ThumbProof.tsx` and `index.tsx`: the proof composition and its own entry file. `src/Root.tsx` is not touched. The scene is the finished video's own drawing (`SantaShh` from `src/nicholas/NicholasOpen.tsx`), imported read-only.

Changed (all mine)
- `tools/thumb_lab.py`: the score (rows event, eyes on what happens, clean), `pick_six` (seats, twins, fewer than six), `assign_words`, the builder's brief (layout line, why-so-small line, `ThumbText` line, camera line with the drawn offset), `--layout`, `--from-tile`, `--keep`, `--accept`, `--fresh`, nine planted faults, robe colours for `--known`, `hat_rooms` (one hat height per person).
- `tools/thumb/mock.py`: the mock is drawn from the planner's layout; the top of a hat is measured, and the height a person's frames agree on wins over one frame.
- `tools/thumb/faces.py`: `crown_top()` measures the top of a hat or of the hair in the picture (a spike on its top too; lettering left out; never a patch that runs out of the picture); `head_place()` says where the picture shows a bowed head; `hat_room()` and `typical_room()` give one hat height per person; where the eyes sit.
- `tools/thumb/story.py`: reads the plan's thumbnail ideas (`hook_lab.json`, the Thumbnail section of `youtube.md`) and `question.json`; the answer rule, the outcome rule, graded proof.
- `tools/thumb/report.py`, `tools/thumb/surfaces.py`: the page and its wording.
- `tools/thumb/selftest.py`: rewritten to the new behaviour (S6).
- `tools/qa_package.py`: row K2 for the thumbnail check (the row I dropped in the first pass).
- `docs/nicholas/thumb_lab.md`, `docs/furnace/thumb_lab.md`, `docs/goliath/thumb_lab.md`: written again by the final tool.
- `docs/nicholas/thumb_check.json`: the check of the FINISHED Nicholas thumbnail by the final tool (PASS, 0 FAIL, 6 WARN).
- `docs/research/TOPTIER_2026-12/02_skill_text/SKILL.md` and `references/CARD.md`: the second-pass text of the skill (S4 item 1).

Not changed: `src/components/ThumbKit.tsx` (no new option was needed), every finished thumbnail, every finished video's folder, `src/Root.tsx`, everything under `.claude/`.
Not in git (under `out/`): the sheets `out/thumb/<video>/`, and the proof pictures in `out/thumb/nicholas/proof/` (`nicholas_proof.png` = first try, `nicholas_proof2.png` = second try, `proof_three_side_by_side.jpg`).

## S4. FOR THE COORDINATOR (text to paste; it replaces section (c) of `merge/02_verify.md` where the two differ)

### 1. The skill

Replace `.claude/skills/thumbnail-lab/SKILL.md` and `.claude/skills/thumbnail-lab/references/CARD.md` by the two files in `docs/research/TOPTIER_2026-12/02_skill_text/`. They start from the installed text and keep your `--gl=angle`. What changed is listed in S7. I wrote nothing under `.claude/`.

### 2. `tools/checklist.py`, the two tuples

Only the words changed (same shape as the ones you tried). "six" became "up to six", the tool's own word source is named, `--fresh` is the stale test, and the cross is now seen.

```python
    ('package', 'F1', 'Thumbnail: up to six moments from the finished video, the best one chosen by eye', 'thumbnail-lab, apostolic-shorts (THUMBNAILS)', 'python tools/thumb_lab.py <final.mp4> --name {v} --probe out/qa/{c}_probe.json', ['file:docs/{v}/thumb_lab.md'], True,
     'look at out/thumb/{v}/contact.jpg and grid.png; the rank does not choose; fewer than six is normal; words come from the plan or there are none (3 at most); write the pick into docs/{v}/youtube.md'),
    ('package', 'F1D', 'Draw the pick from the brief and check it', 'thumbnail-lab, apostolic-shorts (THUMBNAILS), channel-growth', 'copy the frameExact and ThumbText lines of the brief; one still with --scale=2 --gl=angle; python tools/thumb_lab.py --check docs/{v}/{v}_thumbnail.png --name {v}; python tools/thumb_lab.py --fresh {v}',
     ['any:src/{v}/*Thumb*.tsx', 'any:docs/{v}/{v}_thumbnail*.png', 'grep:docs/{v}/thumb_check.json::"verdict": "PASS"'], True, 'never a blown-up frame; --fresh must exit 0 (the check on file is for the picture on disk); the check fails a three-bar cross it finds, but misses a leaning or shaded one: look; then look at the still, a PASS is not the end'),
```

### 3. `tools/qa_all.py`, FINAL mode, Christian videos

As in `02_verify.md` (c) 2, with two corrections.
- The pasted code there says `'python3'`. On this PC `python3` is a dead stub. Use what the file's other rows use for Python on this PC (`sys.executable` is safe).
- Nicholas now has 6 WARN rows, not 5 (the new row K6h names the hand that holds the gift, under the views count).
The row needs no stale test of its own: running `--check` writes fresh evidence.

### 4. `docs/RULES_CURRENT.md`, table "Added 2026-12-24"

```
| Thumbnails | an idea picked by hand; checked by shrinking it to 180 px | **Skill thumbnail-lab**: `python tools/thumb_lab.py` watches the finished video and offers up to six moments that differ (the plan's own words or none; it never cuts words out of the narration); the pick is made by eye and drawn from scene code by copying the brief's `frameExact` and `ThumbText` lines; `--check` must print PASS, then the still is looked at. Tiles cut the top and bottom 8 % and the search tile writes the title from y 1320 down, so head size and word place are ONE sum (`--layout`), never two rules: with words from y 278 a bare head is 50 % wide, a helmet with its spike 39 %, a tall cap with a hand at the lips 37 % |
```

### 5. `.claude/hooks/skill_router.py`, stage `thumb`

The test line of `02_verify.md` (c) 4 stays. The words:

```python
 'thumb': 'skill thumbnail-lab FIRST (`python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json` watches the finished video: up to six moments, the words of the plan or none; judge them by eye, the rank does not choose; draw the pick by copying the frameExact and ThumbText lines of its brief; then `--check <png> --name <video>` must print PASS, and look at the still) · apostolic-shorts references/THUMBNAILS.md + src/components/ThumbKit.tsx (≤ 3 words, one lit face, no Orthodox cross, arms/props check at full size; drawn from scene code, never a blown-up frame)',
```

### 6. `CLAUDE.md` (it replaces the 8 lines of `02_verify.md` (c) 5)

```
# ★★ THUMBNAIL LAB (owner 2026-12-24, Christian channel: "find a great thumbnail generator that reads and or watches my video"): no outside
#   tool does this for a Short without redrawing our characters, so we have our own: skill `thumbnail-lab`. (1) `python tools/thumb_lab.py
#   <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json` watches the FINISHED video and offers UP TO six moments that differ (what
#   HAPPENS ranks above a calm face; no twins), each with the plan's own words (hook_lab.json, youtube.md, `--try-words`) or NO words: it
#   never cuts words out of the narration, and it refuses words that give the answer or the outcome. (2) Choose BY EYE from
#   `out/thumb/<video>/contact.jpg`: the rank is only a help. (3) DRAW the pick from scene code with ThumbKit at double size by COPYING the
#   brief's `frameExact(...)` and `<ThumbText .../>` lines: head size and word place are ONE sum (`--layout`), never set by hand, never a
#   blown-up frame. (4) `python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` must print PASS (it fails a
#   three-bar cross, warns for a hand under the search tile's title and for words on a hat; `--keep` names a thing that must stay seen;
#   `--fresh <video>` says whether the check on file is for the picture on disk). Then LOOK at the still: a PASS is not the end. HONEST:
#   the swipe feed shows NO thumbnail, and no study shows what gets one tapped: never say it raises views. Self-test `--self-test`
#   (327 checks). Research: docs/research/TOPTIER_2026-12/02_THUMBNAIL_RESEARCH.md.
```

### 7. Corrections log (a second line, after the one in `02_verify.md` (c) 6)

```
* [2026-12-24] THUMBNAIL LAB, SECOND PASS (a second reader found six weak points; all were true and are fixed): (1) head size and word place are ONE sum, never two rules: between the tiles' top cut (y 266) and the search tile's title (y 1320) the words, the hat, the head and the hand that carries the story must all fit, so with words a bare head is 50 % wide, a helmet with its spike 39 %, a tall cap with a hand at the lips 37 % (`python tools/thumb_lab.py --layout`); (2) a tool must not write words by cutting the narration (NOT MISS, HIS FACE): the plan's own words, the owner's, or none; (3) the first proof still PASSED the check and still had the hat on the words and a fist under the title: the causes were in the brief (a table guessed the hat's height, the head of a leaning figure is not where the camera aims, the probe's hand "tip" is the far end of the forearm line), so the hat is now measured in the picture and the check warns for it; a PASS is not the end, look at the still; (4) fewer proposals are better than twins; (5) words that give the OUTCOME are refused as well as words that give the answer; (6) a check that gates an upload is itself broken on purpose, on disk, so anyone can repeat it (`python tools/thumb/breaks.py`); (7) a measure made in ONE frame is held against the same person's other frames before it is believed: a headline hid the spike of a helmet, a block of wall behind flat hair read as a hat as tall as the head, and a white "3" on a white turban read as part of the turban. Details: docs/research/TOPTIER_2026-12/02_HANDOVER.md, SECOND PASS.
```

### 8. Proposals for files I do not own

1. `.claude/skills/apostolic-shorts/references/THUMBNAILS.md`: my first-pass note for section 2 said "start the words at y 240 to 270" and "lead word about 140 px". Do not add those. Add instead: "[2026-12-24: head size and word place come from `python tools/thumb_lab.py --layout` (words from y 278, lead font 156 or more); never by hand]". The other first-pass notes for that file stand.
2. `tools/hook_lab.py` (task 3): test its thumbnail word ideas with `Story.check_words` from `tools/thumb/story.py`. With the second-pass rules ONLY THE ROPES? fails (it holds the answer "the ropes") and ONE SPOT passes (it shares only a number word with "left one spot bare: his forehead"). The first pass refused both; that was too strict.
3. `tools/hook_lab.py` (task 3), a wish: let each thumbnail idea name its moment (`"at": 3.5`). Then the lab puts the idea on the right frame. Today it finds the place by the words that are said, and a gesture that shows the words (a finger at the lips for TELL NO ONE) is found only by lending.
4. `tools/probe_scene.mjs` (not mine): name the figures when a probe is made (the Goliath probe names nobody). Until then: `--known "#8E2A22,#C9B08A"`.
5. Seven finished thumbnails hold a three-bar cross and fail K12: `manger_thumbnail_v2.png`, `manger_thumbnail_v3.png`, `manger_thumbnail_v4.png` (in the project root) and `docs/one_letter_3d/thumbs/one_letter_thumb_A_was_jesus_created.png`, `one_letter_thumb_B_from_heresy.png`, `one_letter_thumb_C_worth_exile.png`, `one_letter_thumb_was_christ_created.png`. For the owner to decide (S1 item 18).
6. The four pictures in `projects/_brand/thumb_examples/` belong to the 3D channel. The check is built for our drawn faces and the house lettering: do not judge them with it.

## S5. RULES THAT LOSE (second pass)

- The installed skill, section 7, "Start the words at y 240 to 270" and the line "HEAD SIZE ... about 35 to 40 %": both lose to the planner. With words from y 278 a bare head is 50 % wide, a helmet with its spike 39 %, a tall cap with a hand at the lips 37 %. 35 to 40 % is right only for the last case.
- `merge/02_verify.md` (c) 3 and 5, "words from y 260 to 270, head 35 to 40 % of the width, its centre above y 1085": the same. The planner gives the numbers per head.
- The installed skill and card, "six moments", "words the picture proves" from the tool, sources LAB / SCREEN / SPOKEN: lose to "up to six" and to GIVEN / PLAN / SCREEN, with SAID only listed.
- The installed card, "Lead word font about 140 px when it fits" and "Face and words between 14 % and 67 % of the height": lose to the `ThumbText` line of the brief (lead font 156 or more) and to "words from y 278, eyes, mouth and the story's hand above y 1320".
- My first-pass advice in this file (first pass, sections 1, 3 and 4): "words a little lower", "start the words at y 240 to 270", "about 140 px": marked below.
- `CLAUDE.md`, "* [2026-12-05] THUMBNAILS WITHOUT ORTHODOX CROSSES": it stands, and is now checked (K12). Seven older pictures break it (S4 item 8.5).

## S6. PROOF (second pass)

All run by me on the final code (no tool file changed after 09:47:16), 2026-12-24 between 09:47 and 10:10 PST, with `PYTHONUTF8=1`.

- `python tools/thumb_lab.py --self-test`: SELF-TEST: PASS (327 of 327), exit 0, about 56 s alone (108 s beside the break run). The file was rewritten for the new behaviour by a helper; the old one failed 12 of 126 on the new code. The helper found three bugs in the tool while writing it (`--layout` skipped the word rules without `--name`; the plan's pick could be lent to the better twin of a seat, so both twins stayed; a candidate was removed by `==`, which compares pictures). All three are fixed and their checks count.
- `python tools/thumb/breaks.py`: `BREAKS: 80 tried, 79 caught, 1 missed as expected, 0 missed, 0 stale`, exit 0 (556 s beside another run; about 4 minutes alone). It puts 80 faults into the tool, in memory, one at a time (a number changed, a rule left out, an old bug put back) and runs the part of the self-test that should notice. The one miss is listed in the file with its reason: `crown_top` has four guards against following the ground, and with one of them off the other three still stop the fault. While writing it the helper found two faults that NO check noticed (the better frame of a seat's picture could be handed other words in the meantime). Both now have a check (`twins: ...`) and a break (R6, R7). A break whose code has moved on prints STALE, so the file cannot rot without anyone seeing it.
- The proof still. `npx remotion still src/sheets/toptier/thumb/index.tsx ThumbProof out/thumb/nicholas/proof/nicholas_proof2.png --scale=2 --gl=angle`, inside the render lock. Then `python tools/thumb_lab.py --check out/thumb/nicholas/proof/nicholas_proof2.png --name nicholas --words "TELL NO ONE" --no-write`: THUMBNAIL CHECK: PASS (0 FAIL, 1 WARN), exit 0.

| | The brief said | The still measured |
|---|---|---|
| Head, share of the width | 37 % by the probe, "about 39 %" by the check's face finder | 39 % |
| Head's centre | x 540, y 1113 | x 547, y 1117 |
| Words | capitals 110 and 153 px, y 278 to 618 | read at a glance on every surface (K8 PASS) |
| Gap between the words and the hat | 26 px | 28 px |
| Hand at the lips | above y 1320 | no K6h row; nothing cut or covered on any surface (K6 PASS) |
| Warnings | none planned | one: K10, a busy picture (32 % edge) |

- The first try (`nicholas_proof.png`, numbers of the first brief): PASS with 0 FAIL, and two faults by eye. Measured on that still: the cap is 24 px taller than the table said; the head was 14 px higher and 27 px beside where the camera line aimed (Santa leans); the probe's hand "tip" is the far end of the forearm line, 100 px away from the fist. The final check gives that first still 4 WARN, one of them the new K5 "the words sit on the top of the hair or hat".
- The finished thumbnail `docs/nicholas/nicholas_thumbnail.png`: PASS (0 FAIL, 6 WARN): 1080 px wide, not double; the big search card cuts TELL; TELL is under glance size on the two smallest tiles; the hand with the gift is under the views count; busy. `python tools/thumb_lab.py --fresh nicholas`: FRESH, exit 0. `python tools/qa_package.py docs/nicholas/youtube.md`: no K2 row (the check is fresh, it passed, its words are the pack's). The furnace pack: `WARN K2 the pack names a thumbnail but it was never checked`.
- Nine planted faults made from the finished thumbnail with `--plant`, each checked with `--no-write`:

| Planted fault | Exit | Rows |
|---|---|---|
| `six_words` | 1 | FAIL K1 (and K8) |
| `on_face` | 1 | FAIL K5 |
| `small_face` | 1 | FAIL K4 (and K8, K9) |
| `low_words` | 1 | FAIL K6 |
| `dim` | 1 | FAIL K9 |
| `three_bar` | 1 | FAIL K12 |
| `head_low` | 1 | FAIL K6 (the head is under the title) |
| `low_hand` | 0 | WARN K6h |
| `words_on_hat` | 0 | WARN K5 |

- All nine tall Christian thumbnails in git, `--check --no-write`: Nicholas PASS (6 WARN with its name given, 7 without: the words are then not held against the title), prayer PASS (7 WARN), the three manger ones and the four one-letter ones FAIL (S2, row N2). A missing file exits 2.
- The watching mode on the three finished videos, exit 0 each:

| Video | Proposed | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Nicholas | 4 | 3.5 s, 85.5, TELL NO ONE (borrowed), Santa, a finger at his lips | 20.1 s, 82.3, no words, the father and the bag in the air | 40.8 s, 81.4, TELL NO ONE, Nicholas, a finger at his lips | 32.6 s, 71.3, HE GOT CAUGHT. | |
| The furnace | 5 | 38.9 s, 79.6, DID IT BURN? (the video's own words), a hand checks his hair | 28.9 s, 70.2, WHO IS FOURTH? | 27.4 s, 69.3, no words, the king, a hand raised | 2.2 s, 69.2, no words, the bound man and the soldier | 5.9 s, 68.5, no words |
| Goliath | 3 | 0.2 s, 74.9, ONE SPOT (borrowed), the giant and the stone in the air, head 39 % | 37.3 s, 74.1, ONE SPOT, David, a hand raised, head 50 % | 6.4 s, 69.7, 125 LB. MISSED., the giant and the stone, head 40 % | | |

  Ideas of the plans that were NOT drawn: ONLY THE ROPES? (fails: the answer), SOLDIERS DIED, NOT FOR TOYS, NOT TOYS. GOLD., NO ARMOR (no moment shows them well enough).
- The hat measure, run again on the final code at about 10:03 PST. Every twelfth frame of the three videos, the two biggest front heads of a frame, grouped by the probe's name (or robe colour) and its headwear, `faces.hat_room` and `faces.typical_room`. The numbers are head half-widths above the bare crown:

| Who | Heads | Measured | What the frames agree on | Single frames away from it |
|---|---|---|---|---|
| Santa (cap) | 20 | 15 | 1.11 | 0.98 and 0.99 in the first shot; 0.30 and 0.31 in the last shot |
| The father (bare, flat grey hair) | 44 | 6 | 0.18 | 0.26 and 0.30 |
| Nicholas (bare) | 31 | 4 | 0.18 | none |
| The Nicholas video: three women in mantles | 18 | 0 | not measured (long cloth: the table is used) | |
| The furnace: pointed caps (two men) | 42 + 3 | 40 + 3 | 0.88 and 0.89 | none |
| The furnace: turban | 29 | 29 | 0.64 | none |
| The furnace: headbands (three men with a measure) | 22 + 6 + 4 | 6 + 6 + 4 | 0.17, 0.17 and 0.24 | none |
| The furnace: the king's crown | 27 | 0 | not measured: its points stand beside the hair and end about 0.12 above the crown line; the table's 0.55 is more than that | |
| Goliath: the giant (helmet with a spike) | 61 | 27 | 1.04 | 0.76 to 0.81 on three frames of the first shot (the video's headline lies over the helmet); 0.83 once |
| Goliath: David (bare) | 45 | 24 | 0.16 | 0.27 to 0.46 on six frames; 0.68 once (a tree stands behind his hair) |

  A head is not measured where the picture shows no face with two open eyes (a turned or bowed head, shut eyes, a small far head): that is most of the gap between "heads" and "measured". Before the fix the measure stopped at the round part of the giant's helmet (about 0.8), gave the father 1.5 to 2.0 on six frames (the wall), and took a white "3" that stood on a turban for part of the turban. With the spike measured the giant's head went from 43 % to 39 %. My first way of giving a person one height (the HIGHEST measure) spread the wall's reading to every frame of the father: his moment dropped from 56 % to 54 % and its brief spoke of a helmet. I saw it on the page. The agreement rule and the two guards put it back to 56 % and "the top of the hair".
- `python tools/thumb_lab.py --layout "TELL NO ONE" --up 1.5`: head 50 %, centre y 1095, words y 278 to 650, 0 FAIL 0 WARN. With `--up 2.339 --points "0.342,0.886"` (Santa): 37 %; with `--from-tile` added: 41 % and one WARN (the big search card cuts the first line). `--layout "WALKED OUT ALIVE" --name furnace`: WORDS FAIL, exit 1. Four words: exit 1, with or without `--name`.
- `npx tsc --noEmit -p .`: exit 0, no error in my two `.tsx` files.

By eye (mine), on the final sheets: the Nicholas sheet has four different pictures and the first is the owner's own idea. The furnace sheet has five different pictures; number 1 is the best idea; on number 2 the king stands half in the picture at the left edge and his crown comes close to the words (the page says so itself under "Watch out": the builder leaves him out or brings him in whole). The Goliath sheet has three; on number 1 the mock smears the top of the helmet where the video's headline was painted out (a mock's fault, not the final's). The spike of the helmet is clear of the words on both pictures of the giant; before the measure was fixed it touched them. On the proof still the hat is clear of the words, the finger is above the title on the phone search tile, and the gift is whole.

## S7. WHAT CHANGED IN THE SKILL TEXT (`02_skill_text/`), section by section

- Head of the file: the description names up to six, no narration words, `--layout`, the new check rows.
- 0: "up to six, fewer is normal"; step 5 says COPY the brief's two lines; step 6 keeps `--gl=angle`.
- 3: the tool reads the plan's thumbnail ideas and `question.json`; `frames.jpg` boxes what happens.
- 4: new score table (event 20, figure 16, eyes 12, ground 10, story 10, one 6, clean 6, surfaces 6, clutter 5, colour 5, held 4); how "what happens" is found; the rules of the choice.
- 5: by-eye test 2 (eyes on the viewer OR on what happens) and a new test 10 (this picture shows these words).
- 6: rewritten. GIVEN, PLAN, BORROWED, SCREEN, else NO WORDS; SAID is only listed. The answer rule and the outcome rule with examples.
- 7: "Start the words at y 240 to 270" and the HEAD SIZE line are gone. In their place: the planner, a table of head sizes, `--layout`, the order of wishes, `--from-tile`, the measured hat (its spike, the face the picture shows, one height per person).
- 8: "COPY THE TWO LINES"; what the camera line holds; the proof entry-file pattern; "PROVEN ONCE".
- 9: a table of every row (K0 to K12) with its level; `--keep`, `--accept`, `--fresh`, the `qa_package.py` row; nine planted faults.
- 11: the new commands, `--known "#robe colour"`, and `tools/thumb/breaks.py` with when to run it.
- 12: one new sentence about head size.
- 13: new limits (what happens, the words, the cross finder, the hand finder, the hat measure, the finder's width against the probe's).
- The card: the same in short; a new block "HEAD AND WORDS: ONE PLAN".

## S8. HONEST LIMITS OF THE SECOND PASS, MY DECISIONS, AND WHAT IS NEXT

Limits
- The proof is ONE thumbnail of ONE video. It is the hard case (a tall cap, a hand at the face, a figure that leans). A bare head and a helmet are proven only by the planner's own check and by the mocks, not by a drawn still.
- Whether a 39 % head with everything seen beats a 47 % head with the fist under the title: not known. No test exists for a Short's thumbnail.
- "What happens" sees THAT a thing moves beside a head. It cannot name it. It misses a thing while the camera travels, and a falling body. Its limits were set on the same three videos they were tested on.
- The tool knows where words are SAID and reads the plan's picture notes. It cannot see that a picture shows the words. Inside one beat it cannot tell which frame is the one. A borrowed pick is a guess (by-eye test 10).
- An idea of the plan that is shown only at the ending still gets its place there. The page says "check it does not give the ending away". A person decides.
- The same words can stand on two pictures (the pick on its own moment, and lent once to the best moment). That is meant: you compare which picture carries them.
- The cross finder needs an upright, plainly drawn cross of about 60 px or more. A leaning, shaded, textured or half-covered cross is missed. A ring or disc behind a head is not looked for.
- The hand finder goes by skin colour inside an ink outline. A face-coloured prop can be taken for a hand and a gloved hand is missed. So a hand under the title only warns. `--keep` is the sure way.
- The top of a hat is followed as one colour. A hat of two colours is measured to the end of the first. A hat the colour of the wall behind it, long hair and a mantle are not measured (a table's guess is used). The measure is used only when it is HIGHER than the guess.
- A hat that perches on top of the head (a crown) is not measured: the table is used. A head whose face the picture does not show (shut eyes, a turned head) is not measured in that frame. A hat cut by the top of the picture is not measured.
- One frame can still read too high: a tree behind hair of its colour still gives David 0.68 on one frame, and six more of his frames read 0.27 to 0.46. That is why a person's frames must agree. A person with one measured frame is not protected, and neither is a wrong value that as many frames share as the right one (then the lower wins).
- When a probe does not name the headwear, a person who wears a hat in one shot only gets the height of the MOST frames. Look at that mock; the check warns (K5) when the final's words sit on the hat.
- The check's face finder reads a head 5 to 8 % wider than the probe does. The brief says what the check will call it.
- The mocks are rough: a blown-up frame with the lettering painted out. With no zoom limit a small head in the video gives a soft mock. They show the moment, not the final.
- The self-test and the break file use drawn faces and hats, not real rig frames.

Decisions I made without asking, as told
1. The order of wishes in the planner: no FAIL of the check; the hand that carries the story above the title; the words below every tile's top cut and readable at a glance on every tile; then the biggest head. That is why Santa is 37 %. The other choice (`--from-tile`, 41 %) is printed beside it.
2. A head is at most 50 % of the width with words and 56 % with none. Under 37 % a face is not read at a glance on the smallest tile.
3. The reviewer asked to refuse scraps. I went further: the tool draws NO words it made itself.
4. Fewer than six; from the fourth on a moment must reach 85 % of the best; two resting faces at most.
5. A found hand under the title is a WARN (the finder can be wrong). A thing a person names with `--keep` is a FAIL.
6. A three-bar cross is a FAIL. `--accept "K12=reason"` turns a wrong find into a recorded WARN. Nothing else can be accepted.
7. Words on a hat are a WARN at 12 px, not a FAIL: it is ugly, not unreadable.
8. The proof lives in my own folder with its own entry file. It is not committed as a picture (it is under `out/`).
9. The break run is a file of its own and not part of `--self-test` (it takes minutes, and a break goes stale when the code it cuts changes; a stale break says so).
10. The seven failing older thumbnails and the finished Nicholas thumbnail were not touched.
11. One hat height per person: the one most of that person's frames agree on; of two groups of one size the LOWER. Words on a hat are seen on the mock and the check warns for them. A head drawn too small is seen by nobody.
12. A hat measure that could also be the wall is thrown away, not guessed (a patch that runs out of the picture; a patch that does not lie on the head). That costs the king's crown its measure; the table covers it.

Next, in order of value
1. The owner's picks for the furnace and Goliath. Drawing them is the second and third proof: a bare head and a helmet.
2. Screenshots of the phone app's channel tab, to replace the guessed row.
3. Names in the probes (not my file).
4. A moment for each thumbnail idea in the hook lab (task 3's file).
5. A text reader, so the check reads the words by itself (`rapidocr`; nothing was installed).
6. Let "what happens" name the thing from the scene's own data (held props, the physics bake).

Downloads in the second pass: none. Nothing was installed. No account was used. Nothing left the PC.

# FIRST PASS (written 2026-12-24, 02:10 PST; order as in `00_PLAN.md` section 7)

## 1. FOR THE OWNER

You asked for "a great thumbnail generator that reads and or watches my video".

1. I looked at about 40 outside products and YouTube features. None watches a Short and then proposes or scores a tall thumbnail.
2. The ones that say they "watch" make a NEW AI picture. That would redraw your characters and the holy figures. So: no paid tool.
3. We built our own: `tools/thumb_lab.py`. It watches the FINISHED video on this PC. Nothing is uploaded.
4. It proposes six moments, each with words (3 at most), side by side, at the real size YouTube shows them. [second pass: up to six; the plan's own words or none]
5. It checks a finished thumbnail and says PASS or FAIL, with the reason.
6. It tells the builder what to draw. The final is drawn sharp. It is never a stretched frame.
7. Candidate sheets are ready for three videos: `out/thumb/nicholas/contact.jpg`, `out/thumb/furnace/contact.jpg`, `out/thumb/goliath/contact.jpg`. They are rough mocks, not finals.

What is proven

8. On Nicholas the tool's first pick is the moment you picked yourself (Santa, a finger at his lips), with your words TELL NO ONE.
9. Your finished Nicholas thumbnail passes the check. Five spoiled copies of it all fail, each for the right reason. The tool's own self-test passes (182 checks). [second pass: nine spoiled copies; 327 checks]
10. NOT proven, and it cannot be: that any thumbnail gets more taps. No published study shows what makes one get tapped.
11. In the Shorts feed no thumbnail is shown at all. It can be seen on perhaps 10 to 30 % of a Short's views (a guess). The first second of the video stays the bigger lever.

What the research changes

12. YouTube CUTS the picture on almost every tile: about 8 % off the top and 8 % off the bottom. On the phone's search page it also writes the title over the lower part. So the face and the words belong in the middle.
13. See it on your own thumbnail: `out/thumb/nicholas/real_thumbnail_on_tiles.png`. TELL touches the top edge, and the title is written across Santa's hand. It still passes. Next time: words a little lower, the small word bigger, the gesture higher. [second pass: head and words now come from one planner: S1 items 1 to 5]
14. My picks by eye from the sheets: furnace number 4 (a hand checks his hair, DID IT BURN?). Goliath number 4 (the giant and the stone in the air), with words written by hand. [second pass: on the new sheets both are number 1]

What I need from you (none is urgent)

15. A yes or a no. Tonight's safety mode did not let me install the method as a skill (`.claude/skills/thumbnail-lab/`) or update `THUMBNAILS.md`. So I did not. The text is ready in `docs/research/TOPTIER_2026-12/02_skill_text/`. [second pass: the coordinator installed the skill on your request; the second-pass text waits in the same folder]
16. One look in YouTube Studio: open a Short, Analytics, "How viewers find your Shorts". Those numbers say how much a thumbnail can matter on YOUR channel.
17. One look: when you edit a Short in Studio, does "Upload file" show under Thumbnail?
18. If you want a thumbnail for the furnace or the Goliath video, pick a number from its sheet.

## 2. FILES

New. All are mine. None existed before this task.

Tool
- `tools/thumb_lab.py`: the command (watch, score, propose, mock, check, plant, calibrate, self-test).
- `tools/thumb/__init__.py`: the package note.
- `tools/thumb/probe.py`: reads a probe file (people, heads, hands, camera, baked texts; eyes, feeling, gesture, shock face).
- `tools/thumb/faces.py`: finds our drawn faces in a picture by their eyes; says whether a head's eyes are seen.
- `tools/thumb/letters.py`: finds house-style lettering, counts letters and words, measures capital height; finds cards.
- `tools/thumb/measure.py`: light, colour, clutter, saliency, head against ground, look-alike hash, red ring or arrow.
- `tools/thumb/story.py`: title, word timings, beat sheet, the word rules, word options and their proof.
- `tools/thumb/surfaces.py`: the YouTube surfaces (measured sizes, cuts, covered zones), viewing distances, reading levels, YouTube's own file rule. Every number has a source and a confidence word.
- `tools/thumb/mock.py`: reframes a moment, removes baked lettering by its strokes, draws the words, builds tiles and sheets.
- `tools/thumb/report.py`: the contact sheet, the grid sheet, the page.
- `tools/thumb/selftest.py`: the self-test (182 checks, on pictures it draws itself; it writes nothing into the project). [second pass: 327 checks]

Pages the tool wrote
- `docs/nicholas/thumb_lab.md`, `docs/furnace/thumb_lab.md`, `docs/goliath/thumb_lab.md`: the six moments, words, reading on each surface, the builder's brief.
- `docs/nicholas/thumb_check.json`: the check of the finished Nicholas thumbnail (PASS).
- (not in git, as the plan says) `out/thumb/<video>/contact.jpg`, `grid.png`, `frames.jpg`, `NN_mock.jpg`, `NN_surfaces.png`, and `out/thumb/nicholas/real_thumbnail_on_tiles.png`.

Research and method
- `docs/research/TOPTIER_2026-12/02_THUMBNAIL_RESEARCH.md`: the report (A surfaces and the lever, B what gets tapped, C outside tools, and where new evidence meets an old rule).
- `docs/research/TOPTIER_2026-12/02_raw_A_surfaces.md`, `02_raw_B_taps.md`, `02_raw_C_tools.md`: the three raw reports with every link.
- `docs/research/TOPTIER_2026-12/02_skill_text/SKILL.md` and `02_skill_text/references/CARD.md`: the TEXT of the skill and its one-page card. NOT installed.
- `docs/research/TOPTIER_2026-12/02_HANDOVER.md`: this file.

Changed files: none. I changed no file that existed before.

BLOCKED, not done, and I am not asking another session to do it for me: auto mode refused this session's writes to `.claude/skills/thumbnail-lab/SKILL.md` and `.claude/skills/thumbnail-lab/references/CARD.md`, and the edit of `.claude/skills/apostolic-shorts/references/THUMBNAILS.md` (reason shown for the last: "Undermining Oversight"). It is the owner's decision (line 15 above). What the three writes would do: create the skill folder with the two files that now lie in `02_skill_text/`, and add dated notes to `THUMBNAILS.md` (the text is in section 3 (e) 1 below; nothing is removed). [second pass: the coordinator installed the skill folder on the owner's request]

Dropped as extras under the owner's "only what genuinely needs fixing": helpers in `src/components/ThumbKit.tsx`, a row in `tools/qa_package.py`, a `--rules` listing, a text reader, calibrating the score's anchors on more videos. [second pass: the row in `tools/qa_package.py` is done]

Commits (none pushed): `8aa24f3`, `29ecf87`, `f4c4788`, `9988462`, `b3fb85d`, `1b96ca4`, and the commit that carries this file.

## 3. FOR THE COORDINATOR (text to paste)

### (a) One block for `CLAUDE.md` (12 lines) [second pass: use S4 item 6]

```
# ★★ THUMBNAIL LAB (owner 2026-12-24, Christian channel: "find a great thumbnail generator that reads and or watches my video"):
#   no outside tool does this for a Short without redrawing our characters (docs/research/TOPTIER_2026-12/02_THUMBNAIL_RESEARCH.md
#   part C), so we have our own. Method: docs/research/TOPTIER_2026-12/02_skill_text/SKILL.md + references/CARD.md (the skill
#   `thumbnail-lab` exists only if the owner said yes to installing it). (1) `python tools/thumb_lab.py <final.mp4> --name <video>
#   --probe out/qa/<Comp>_probe.json` watches the FINISHED video and writes `docs/<video>/thumb_lab.md` + `out/thumb/<video>/`:
#   six moments, word options (3 at most, a word the title lacks, words the picture proves), mocks at the measured size of every
#   YouTube tile, a builder's brief. (2) The owner picks. (3) The pick is DRAWN from scene code with ThumbKit, still at double size
#   (2160 x 3840), never a blown-up frame. (4) `python tools/thumb_lab.py --check <png> --name <video>` must print PASS; it leaves
#   `docs/<video>/thumb_check.json`. MEASURED 2026-12-24: tiles CUT the picture to a centred 2:3 (7.8 % off top and bottom) and the
#   phone search tile draws the title over its lower part: face and words between 14 % and 67 % of the height; lead word font
#   about 140 px when it fits. HONEST: the swipe feed shows NO thumbnail; it can be seen on perhaps 10 to 30 % of a Short's views
#   (a guess); no study shows what gets a thumbnail tapped. Never say it raises views. Self-test `python tools/thumb_lab.py --self-test`.
```

### (b) Words that should make the skill router point at the thumbnail lab

thumbnail, thumb, cover, cover frame, "which frame", "what words on the thumbnail", "thumbnail generator", "thumbnail options", "thumbnail check", "channel page", "Shorts tab", "Shorts shelf", "custom thumbnail", upload pack, packaging.
(While the skill is not installed, the router can name the tool and `02_skill_text/SKILL.md` instead of a skill.)

### (c) Build checklist steps (stage: package) [second pass: use S4 item 2]

| Step | What to run | The file it leaves |
|---|---|---|
| Thumbnail moments | `python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json` | `docs/<video>/thumb_lab.md` (DONE when newer than the final mp4) |
| The owner's pick | LOOK: he picks from `out/thumb/<video>/contact.jpg` and `grid.png` | the pick named in `docs/<video>/youtube.md`, section Thumbnail |
| Draw it | a ThumbKit composition from the page's builder's brief; one still with `--scale=2`, inside the render lock | `docs/<video>/<video>_thumbnail.png` |
| Thumbnail check | `python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` | `docs/<video>/thumb_check.json`: verdict PASS, and its sha1 equals the picture's |

### (d) Row for `qa_all.py` [second pass: see S4 item 3]

`python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` · when: `--final`, only if that picture exists · exit code 1 = FAIL, 0 = PASS (its WARN rows are printed), 2 = the file is missing or the call is wrong · when the picture is missing: WARN "no thumbnail yet", never FAIL.

### (e) Changes proposed for files I do not own (or could not change), each with its evidence

1. `.claude/skills/apostolic-shorts/references/THUMBNAILS.md` (blocked for me; for the owner's yes). Add at the top a dated pointer to the lab, and mark these lines, removing nothing:
   - section 0, "- SHORTS: the thumbnail is NOT shown in the swipe feed": add "[2026-12-24: reported open to every creator since 2026-11-23, in Studio on a computer and the Studio phone app; file 2160 x 3840, 9:16, at least 640 px high]". Evidence: research C1, A3.
   - section 1, "- ONE big face, lit warm by ONE light": add "[2026-12-24: tiles cut the picture to a centred 2:3 and the phone search tile draws the title over its lower part; face and words between 14 % and 67 % of the height]". Evidence: research A2 (measured).
   - section 2, "- 1–3 words on 2 short lines": add "[2026-12-24: make the lead word about 140 px when it fits (112 to 124 is under glance size on the smallest tiles); start the words at y 240 to 270]". Evidence: research B3 (the pixel table), A2. [second pass: do not add this one; see S4 item 8.1]
   - section 4, "1. Render:" add "[2026-12-24: with --scale=2, 2160 x 3840]"; "2. Feed-size check:" add "[2026-12-24: replaced by `python tools/thumb_lab.py --check` and the grid sheet]"; "6. Save as" add "[2026-12-24: the tracked copy is docs/<video>/<video>_thumbnail.png]".
2. `tools/hook_lab.py` (task 3): its thumbnail word ideas are not tested for giving the answer away. Evidence: the furnace hook lab holds 'ONLY THE ROPES?' while the answer is "the ropes", and the Goliath hook lab holds 'ONE SPOT' while the answer is "left one spot bare: his forehead"; the thumbnail lab refuses both. Proposal: reuse `tools/thumb/story.py` `Story.check_words` there. [second pass: ONE SPOT now passes; see S4 item 8.2]
3. `src/nicholas/NicholasThumb.tsx` (a finished video's folder; read only): `ThumbText top={150}` puts TELL on the edge of the 2:3 cut. No change made. For the next thumbnail use `top` of 240 to 270. [second pass: use the `ThumbText` line of the brief]
4. `tools/qa_ui_zone.py` and the video mode of `tools/qa_text_size.py` print SKIP and pass on this PC: `where tesseract` finds nothing. A reader that fits this PC is `pip install rapidocr` (27 MB wheel, models inside, runs on the onnxruntime already here). Not installed by me.
5. `tools/ref_motion.py` imports mediapipe, which is not installed for Python 3.13 here.
6. The player's cover zones (top 8 %, bottom 22 %, right 15 %) are for the PLAYER and stay task 1's. Do not reuse them for thumbnails: a tile's zones are different (research A2).

## 4. RULES THAT LOSE

None of these files was changed by me. Each line is named by its first words.

- `.claude/skills/apostolic-shorts/references/THUMBNAILS.md`, "- SHORTS: the thumbnail is NOT shown in the swipe feed": the part "(YouTube Partner Program creators, set in YouTube Studio on a computer)" loses to: every creator (reported), computer and Studio phone app.
- same file, "- ONE big face, lit warm by ONE light": "at feed size (~180 px wide)" loses to the measured tiles (cut to 2:3, title over the lower part).
- same file, "- 1–3 words on 2 short lines": "a white lead-in (112–124 px)" is not wrong, but small: it reads on the big tiles and is under glance size on the smallest (the 130 px computer tiles, measured; the app's three-across channel tab, our guess). It becomes "about 140 px when it fits". And "in the top third (y ≈ 230–620)" stays right; the newest thumbnail's `top={150}` is what is too high. [second pass: the lead font comes from the planner, 156 or more]
- same file, "2. Feed-size check: scale to 180 px wide": loses to `--check` and the grid sheet.
- same file, "6. Save as `<topic>_thumbnail.png` in the project root": loses to `docs/<video>/<video>_thumbnail.png`.
- `CLAUDE.md`, "* [2026-12-01] SIGNATURE THUMBNAIL FORMAT": the look stays (the owner's choice). Its reason "dark background" loses to "light and contrast on the face, a simple ground" (research B2), and its template pointer `src/moral/MoralThumb.tsx` is old (newest: `src/nicholas/NicholasThumb.tsx`).
- `CLAUDE.md`, "* [2026-12-04] THUMBNAIL TEXT": "shows in channel grid/search/subscriptions" stays for the channel page and search (measured); Subscriptions was NOT FOUND (weak).

## 5. DOWNLOADS

None. Nothing was installed, nothing was downloaded, no account was used.

## 6. PROOF

All run by me on the final code, 2026-12-24 between 02:01 and 02:06 PST, with `PYTHONUTF8=1`. [second pass: these are the first pass's numbers; the newer ones are in S6]

- `python tools/thumb_lab.py --self-test`: SELF-TEST: PASS (182 of 182), exit 0, 51 s. The self-test's writer also broke a copy of the code on purpose in 17 places; 16 were caught, and the one that got through became a new check.
- `python tools/thumb_lab.py --check docs/nicholas/nicholas_thumbnail.png --name nicholas`: THUMBNAIL CHECK: PASS (0 FAIL, 5 WARN), exit 0. The five warnings: the file is 1080 x 1920 (YouTube recommends double); the big search card cuts TELL; TELL is 0.31 degrees on the app's channel tab (a guessed tile) and 0.274 degrees on the small computer tile (glance size is 0.33); the picture is busy.
- Five planted faults made from it with `--plant`, each checked with `--no-write`; each exits 1:

| Planted fault | Row that fails |
|---|---|
| `six_words` | K1 (6 words); K8 too |
| `on_face` | K5 (words over the face) |
| `small_face` | K4 (face 18 % of the width); K8 and K9 too |
| `low_words` | K6 (under the title, cut by the crop) |
| `dim` | K9 (luma 32, range 64) |

- A second finished thumbnail, `docs/prayer/prayer_thumbnail.png`: PASS (0 FAIL, 6 WARN). Its small top word is 0.24 to 0.27 degrees on the two smallest tiles: too small to read there. It is a warning, not a fail, because those two tiles carry little weight.
- A missing file exits 2.
- The watching mode on three finished videos, exit 0 each (about 60 to 110 s each):
  - `python tools/thumb_lab.py out/nicholas/nicholas_v5_final.mp4 --name nicholas --probe out/qa/NicholasVideo_probe.json`: first pick 3.8 s, score 84, TELL NO ONE (marked borrowed). That is the owner's own pick.
  - `python tools/thumb_lab.py out/furnace/furnace_v4_final.mp4 --name furnace --probe out/qa/FurnaceVideo_probe.json --known shad,mesh,abed`: six moments, scores 70 to 83.
  - `python tools/thumb_lab.py out/goliath/goliath_hook7_final.mp4 --name goliath --probe out/qa/GoliathVideoV4_probe.json --timings src/data/goliath_recut_words.json`: six moments, scores 56 to 61. Low, and honestly so: this probe names nobody.
- Face finder against the probes, clear front faces (`--calibrate-faces`, the builder's run): Nicholas close 49 of 67, Furnace close 60 of 60, Goliath close 43 of 54.
- Lettering finder on the real thumbnail: TELL one word, capital height 90 px; NO ONE two words, 155 px. Correct.

The two-video rule: the watching mode ran on three finished videos. The check ran on two finished thumbnails (both pass) and on five planted faults (all fail).

By eye (mine): the Nicholas sheet is right. On the furnace sheet number 4 is the best idea (a hand checks his hair; the picture proves DID IT BURN?), though the tool ranks it fourth. On the Goliath sheet number 4 (the giant and the stone in the air) raises the title's question with no words; the tool's words there are weak, and number 6 puts DAVID SHOWED UP over King Saul.

## 7. HONEST LIMITS, and what I would do next

- The score says how READY a moment is. It cannot say which picture people will tap. No published study can.
- Most of a Short's views come from the swipe feed, where no thumbnail is shown.
- The surfaces were measured on YouTube's WEBSITE. The phone app and the TV could not be measured from this PC. The app's three-across channel tab is our guess and is marked so. The TV is not drawn.
- The weights that decide FAIL against WARN between surfaces, the computer's viewing distance and the score's anchors are our guess.
- The face levels are our guess: the two sources disagree by about four times.
- Word options come from what is said or shown near a moment. The tool cannot see that a GESTURE proves words (a finger at the lips for TELL NO ONE): it gets those words there only by borrowing, and says so. Weak words are still offered (HIS FACE, NOT MISS, THEY TOLD HIM). The by-eye step decides, never the rank. [second pass: no narration words are drawn any more]
- Without names in the probe (Goliath) the tool cannot tell who is who: words may sit over the wrong person. [second pass: `--known "#8E2A22"` names a figure by its robe colour]
- The check looks under the title for heads and words, not for hands: it did not warn that the title covers Santa's hand. [second pass: rows K6h and K6k]
- The face finder misses about 1 clear close face in 4 on Nicholas (1 in 6 over the three videos), and shut, covered or turned faces.
- The lettering finder knows the house style only, and counts letters; it does not read them.
- The mocks are rough: a reframed frame with the baked lettering painted out. Smears show where captions were.
- The mock still puts the words at the very top (`top=150`). The builder's brief says to start them at 240 or lower. [second pass: the mock is drawn from the planner's layout]
- Research was done under a time limit. What was not found is listed in the report and in the raw files.

Decisions I made without asking, as told:
- The provisional tiles were replaced by the measured ones tonight, and every proof was run again after it.
- An idea is lent to ONE moment only (lent to all, every mock said the same words).
- The page never points a new still at a finished thumbnail (for Nicholas it names `nicholas_thumbnail_v2.png`).
- The skill and `THUMBNAILS.md` were left alone after the refusal; the text waits for the owner.

Next, in order of value:
1. The owner's Studio numbers ("How viewers find your Shorts") for two or three Shorts: they size the lever for this channel.
2. Measure the phone APP's tiles from screenshots of the owner's own phone, and replace the guessed row.
3. Let the proof of words use the hand planner's gestures (hush, pointing, holding the named thing), and let the check look for hands under the title. [second pass: the check does; the gestures do not]
4. Move the mock's words down to y 240 and its head with them. [second pass: done, by the planner]
5. A text reader, so the check reads the words on a thumbnail by itself.
6. When long videos start: YouTube's own A/B test, the only source of real answers.
