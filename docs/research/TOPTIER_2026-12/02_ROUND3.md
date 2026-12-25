# Area 02, thumbnail lab: round 3 (24 December 2026)

Nothing was rendered, committed, downloaded or deleted from the project. No finished video or finished thumbnail was changed.
The owner's Nicholas thumbnail (TELL NO ONE) is untouched.

## 6. The cover-frame picks (first, because they are the useful part)

Choose it in the YouTube phone app: Edit on the thumbnail, slide to the second, Done.

- **Goliath** (`goliath_hook8_final.mp4`): **0:00.1**, the very start, slider at the far left. Goliath's face with the stone beside his head and the whole question. Weak: the tip of the helmet's spike is cut on the tiles.
- **Furnace** (`furnace_v4_final.mp4`): **0:06.1** (5.4 to 6.8 s is the same picture). A calm man, fire all round him, eyes on you. Weak: the caption THE FIRE is in it, and the tiles cut the tip of the cap.
- **Nicholas** (`nicholas_v5_final.mp4`): **0:03.5** (3.1 to 3.8 s is the same picture). Santa, finger at his lips, SANTA CLAUS above him. But he already has a drawn thumbnail (TELL NO ONE). That one is better: use the cover frame only if it cannot be uploaded.

I looked at all three at full size (`out/thumb/<video>/cover.jpg`). Nobody has measured what a cover frame does for this channel.

## 1. What was done, with the proof

**(a) The furnace page was made again.** DID IT BURN? is no longer on any picture.
The page now says: `| DID IT BURN? | SCREEN | no: fails the rules | FAIL: adds no word the title does not already have |`.
It offers four moments: three with no words, one with WHO IS FOURTH?. The old probe was used; it `agrees with the picture at 100 % of 14 checked faces`.
Note: those words are still baked into the video at 39 s, so they show in the first SPARE cover frame. The pick itself does not have them.

**(b) The tool now names one cover frame.** It did not before. New module `tools/thumb/cover.py`.
The page has a section "THE COVER FRAME" with the second, the reason, the weak point, two spares, and how to choose it in the app.
`--cover` makes only that. When no frame will do, it says "None" and why.
How to choose it was read today on YouTube's help page 10343433 (the Android wording; the iPhone page was not read).

**(c) From the "still weak" lists:**
- Words already on the channel are refused. Goliath's page: `idea "ONE SPOT" ... FAILS the rules: already on the channel`. The pick moved to 125 LB. MISSED.
- Who wins, and an outcome word with the named person, are refused (DAVID WINS, GOLIATH FELL, THEY SURVIVED).
- The answer can be given in several wordings: `--answer "his forehead; between his eyes"`. Then BETWEEN HIS EYES fails.
- Fire round a head counts as something that happens, when it moves and the story speaks of fire. The furnace man was "a resting face" before; now he is moment 1.
- The same person with a thing in the air is not offered twice, and two word ideas cannot bring in twins.
- Another person's head under the words is marked on the page.
- A leaning three-bar cross is found: 23 of 27 drawn ones between 2 and 16 degrees. On 50 real pictures of ours it gave no false find.

**The numbers it printed**
- `python tools/thumb_lab.py --self-test`: `SELF-TEST: PASS (359 of 359)` (327 before).
- `python tools/thumb/breaks.py`: `BREAKS: 104 tried, 102 caught, 1 missed as expected, 1 missed, 0 stale` (80 before). It breaks the tool on purpose and counts what the self-test notices.
  The one real miss (a spare from the same scene) was a hole in my new self-test. I added a check and ran the 13 cover-frame breaks again:
  `python tools/thumb/breaks.py V`: `BREAKS: 13 tried, 13 caught, 0 missed as expected, 0 missed, 0 stale`. The full list was not run a second time; only the self-test changed after it.
- `python tools/thumb_lab.py --check docs/nicholas/nicholas_thumbnail.png --name nicholas --no-write`: `THUMBNAIL CHECK: PASS (0 FAIL, 6 WARN)`.
- `python tools/thumb_lab.py --fresh nicholas`: `THUMBNAIL EVIDENCE for nicholas: FRESH`.
- Goliath's page after the twin fix: `2 moment(s) proposed, not 6`. The second Goliath with a stone is gone (it was moment 3).

## 2. What was skipped, and why

- The real tile sizes of the phone app: needs screenshots from the owner's phone.
- A reader for lettering in the picture: needs an install.
- The figures' names in the probes: needs a new probe run.
- Drawing finals: needs a render.
- The small misread of a helmet's spike (about 14 px): the plan's 26 px gap already covers it, and `--check` warns when words sit on a hat.
- Sea and storm as "something that happens": no finished video here to set and test it on.
- Still by eye: GIANT DEAD only gets a note, and the tool does not know the PICTURE of an older thumbnail.
- The cover rules were set on the same three videos they were tried on. They need a fourth video.
- `--cover` alone does not measure the hat first, so it can miss that a tile cuts a hat's tip. The full run says it.

## 3. Every file created or changed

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

Also rewritten, not in git (`out/` is ignored): the pictures in `out/thumb/furnace/`, `out/thumb/goliath/`, `out/thumb/nicholas/`.
`docs/furnace/youtube.md` and `docs/nicholas/youtube.md` show as changed in git. That was not me.

## 4. Staged skill text

Copy over the installed files at the same relative path in `.claude/skills/thumbnail-lab/`:
- `docs/research/TOPTIER_2026-12/02_skill_text/round3/SKILL.md`
- `docs/research/TOPTIER_2026-12/02_skill_text/round3/references/CARD.md`

What changed and why: `CHANGES.md` beside them. Do not copy that one.

## 5. Merge items for the shared files

**`tools/checklist.py`**, step F1, the last text of the entry. Replace
`not a twin of a thumbnail already on the channel; write the pick into docs/{v}/youtube.md'),`
with
`not a twin of a thumbnail already on the channel; write the pick into docs/{v}/youtube.md; nothing drawn? the page names one COVER FRAME (a second to stop at in the phone app): look at out/thumb/{v}/cover.jpg and write that second into docs/{v}/youtube.md'),`
Then run `python tools/checklist.py --write-md`.

**`docs/RULES_CURRENT.md`**, a new row under the row "Thumbnails":
```
| No thumbnail drawn yet | any frame, picked by thumb in the app | **The COVER FRAME the thumbnail lab names** (`python tools/thumb_lab.py <final.mp4> --name <video> --probe <probe> --cover`): one second to stop at in the YouTube phone app, with the reason and two spares. Look at `cover.jpg` first. A drawn thumbnail, uploaded in Studio, is better |
```

**`tools/qa_all.py`**: nothing to change. Its `thumbnail` row runs `--check`, and that call is the same as before. `--check` now takes a few seconds longer (the leaning cross).

**Optional, `docs/channel/UPLOAD_CHECKLIST.md`** line 17, add at the end: `No drawn one? In the phone app stop at the second named in the pack (the cover frame).`
