**INSTALL WITH THESE CHANGES** (area 02, thumbnail lab, the cover frame; independent check, 2026-12-24)

The cover frame works, and its three picks stand. But as it was handed over it could claim a cut helmet was "whole on every tile", offer
the words of the first upload's thumbnail, and let a three-bar cross through. I repaired that. Install the skill text from
`merge/02_APPROVED3/`, not from `02_skill_text/round3/`. No render, no bundle, no probe run, no commit.

## 1. Re-run table

| Proof | Result |
|---|---|
| `thumb_lab.py --self-test` | same: PASS 359 of 359. After my repairs: PASS 370 of 370 |
| `breaks.py V` (the cover frame) | not run on the helper's version. After my repairs, with 7 new breaks: 20 tried, 20 caught |
| `breaks.py W` | after my repairs: 11 tried, 11 caught |
| the other groups of `breaks.py` | NOT RUN (I changed nothing they test, except one sentence of a note in `marks.py`) |
| `--cover` Goliath | same second and same spares, but DIFFERENT text: alone it said "whole on every tile", the full run said the tiles cut the hat |
| `--cover` furnace, Nicholas | same |
| `--check docs/nicholas/nicholas_thumbnail.png --no-write` | same: PASS, 0 FAIL, 6 WARN |
| `--fresh nicholas` | FRESH, exit 0 |
| leaning cross, "23 of 27" | the exact trial could not be repeated (its script is not in the repo). My own 27: 20 found. No false find on 99 real frames |
| word rules (GOLIATH FELL, DAVID WINS, THEY SURVIVED, BETWEEN HIS EYES, ONE SPOT) | same: all fail; DAVID WINS? passes |

## 2. Faults, worst first (places are in the repaired files)

1. A three-bar cross could be in the cover: no candidate was ever looked at for one. REPAIRED: each frame about to be named is opened
   at full size (`tools/thumb_lab.py` line 789, `cover_look`), and a cross refuses it.
2. `--cover` alone never measured the hat, so Goliath's cut helmet was called whole. REPAIRED (same place). It now also works for a
   video with no probe, and says "the face whole" when the hat could not be measured. The full run and `--cover` now agree.
3. The words of another upload's thumbnail were not tested. Goliath's spare 2 showed ONE SPOT BARE; the first upload says ONE SPOT.
   REPAIRED: `tools/thumb/cover.py` line 82, `twin_words`. That spare is gone; the new one is 0:06.8.
4. A caption the probe does not list went in as "...", so the tests for the answer and the ending saw nothing. REPAIRED: the words
   spoken within 0.6 s stand in for it (line 64, `caption_words`).
5. Small strokes were counted as a caption (the drawn page in Daniel's first frame). This gave Daniel the wrong pick: a frame that
   holds 0.1 s. REPAIRED (line 61). The pick is now frame 0.
6. A caption of two letters ("IS", Goliath 31.4 s) was not seen. REPAIRED.
7. A headline the tool cannot read was only called "in the picture". REPAIRED: the page now says it was not read, and what to look for.
8. The command printed on Goliath's page did not work when pasted: `#8E2A22` had no quotes. REPAIRED (line 1175).

11 self-tests and 7 breaks are new. The three pages were made again with the tool: only the command line and the cover section changed.

## 3. Breaches

None found. `git status` matches the helper's list. Nothing under `.claude/`, no `CLAUDE.md`, rig, engine or video code, no shared tool.

## 4. The cover picks, judged by eye at full size and as tiles

| Video | Second | Verdict |
|---|---|---|
| Goliath | 0:00.1 (slider at the far left) | STANDS. Big face, clear stone, reads small. Weak: the headline repeats the title and has 7 words (our rule for a drawn thumbnail is 3); the tiles cut the helmet's spike. Spares: 0:31.4 (David with the sling, clean) is good; 0:06.8 is busy |
| Furnace | 0:06.1 | STANDS, as the safe choice. One face, fire, no spoiler. Weak: THE FIRE is half a sentence, and the red cap looks a little like Santa's. By taste I also like 0:07.2 (NOTHING?), but the word touches his chin, so the tool is right to refuse it. Spares: 0:39.0 fair, 0:16.8 has four small heads |
| Nicholas | 0:03.5 | STANDS, clearly the best. Finger at the lips, no spoiler. The tiles cut part of the label SANTA CLAUS. His drawn thumbnail (TELL NO ONE) is still better |
| Cana (not tuned on) | 0:02.9 | Good: Jesus, the wine being poured, FAR TOO MUCH |
| Daniel (not tuned on) | 0:00.0 after the repair | Good: THE WRONG DANIEL? opens a question. Before the repair it was a weak 0:06.1 |

No three-bar cross in any frame. No key thing lies under the title or the view count, except the furnace man's chin and, on
Daniel's tile, the lions' feet.

## 5. Skill text

| Change | Verdict |
|---|---|
| Description, section 3 (the bold paragraph, words already used, new files), section 7, section 9, section 11 | SAFE |
| Section 4 (fire, one person not seated twice) and section 6 (who wins, other wordings, used words) | SAFE |
| Section 0b | REWORD: "a drawn thumbnail is better" is now "what we want, our judgement, not a measured gain"; the never-list gains the cross and the used words; two new lines (what it cannot read; choose between the three by eye) |
| Section 13, the leaning cross | REWORD: both trials are named (23 of 27, 20 of 27), and "look for one yourself" |
| Section 13, the cover pick | REWORD: tried on five videos, not three |
| `references/CARD.md` | SAFE, with "is better" changed the same way |

Nothing claims a proven effect on taps or views. HOLD: none.

## 6. Merge items

- `tools/checklist.py`, step F1: APPLIED, with "and two spares ... the second you choose" added. `docs/BUILD_CHECKLIST.md` rebuilt with
  `--write-md` (59 steps, one line changed). `python tools/checklist.py nicholas` runs, exit 0.
- `docs/RULES_CURRENT.md`: APPLIED, the new row under "Thumbnails"; "is better" became "is what we want".
- `tools/qa_all.py`: nothing proposed, nothing changed.
- `docs/channel/UPLOAD_CHECKLIST.md` line 17 (optional, not one of the three files): left alone.

## 7. STILL WEAK

- The tool cannot read a headline the probe does not list. Goliath's repeats the title.
- The points do not know taste. Daniel's three frames lie within five points.
- A shaded, half covered or steeply leaning cross can be missed. Look.
- A lone letter as a caption ("A") is not seen.
- The iPhone wording of YouTube's steps was not read, and nobody has tried the slider on the owner's phone.
- Nobody has measured what a cover frame does for the channel.
- The self-test now takes about two and a half minutes, a full break test well over twenty.

## 8. Files

The helper changed:
```
tools/thumb_lab.py
tools/thumb/cover.py
tools/thumb/happen.py
tools/thumb/marks.py
tools/thumb/report.py
tools/thumb/selftest.py
tools/thumb/story.py
tools/thumb/breaks.py
docs/furnace/thumb_lab.md
docs/goliath/thumb_lab.md
docs/nicholas/thumb_lab.md
docs/research/TOPTIER_2026-12/02_ROUND3.md
docs/research/TOPTIER_2026-12/02_skill_text/round3/SKILL.md
docs/research/TOPTIER_2026-12/02_skill_text/round3/references/CARD.md
docs/research/TOPTIER_2026-12/02_skill_text/round3/CHANGES.md
```

I changed or made:
```
tools/thumb_lab.py
tools/thumb/cover.py
tools/thumb/marks.py
tools/thumb/selftest.py
tools/thumb/breaks.py
tools/checklist.py
docs/BUILD_CHECKLIST.md
docs/RULES_CURRENT.md
docs/furnace/thumb_lab.md
docs/goliath/thumb_lab.md
docs/nicholas/thumb_lab.md
docs/research/TOPTIER_2026-12/merge/02_APPROVED3/SKILL.md
docs/research/TOPTIER_2026-12/merge/02_APPROVED3/references/CARD.md
docs/research/TOPTIER_2026-12/merge/02_verify3.md
```
Also written again, not in git: the pictures in `out/thumb/{goliath,furnace,nicholas}/` (only Goliath's `cover.jpg` differs, of those I had
checksums for).
