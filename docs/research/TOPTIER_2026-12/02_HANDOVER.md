# 02 HAND-OVER: THUMBNAIL LAB (task 2 of 5, session `thumb-lab`)

FINAL, written 2026-12-24, 02:10 PST. Order as in `00_PLAN.md` section 7.

## 1. FOR THE OWNER

You asked for "a great thumbnail generator that reads and or watches my video".

1. I looked at about 40 outside products and YouTube features. None watches a Short and then proposes or scores a tall thumbnail.
2. The ones that say they "watch" make a NEW AI picture. That would redraw your characters and the holy figures. So: no paid tool.
3. We built our own: `tools/thumb_lab.py`. It watches the FINISHED video on this PC. Nothing is uploaded.
4. It proposes six moments, each with words (3 at most), side by side, at the real size YouTube shows them.
5. It checks a finished thumbnail and says PASS or FAIL, with the reason.
6. It tells the builder what to draw. The final is drawn sharp. It is never a stretched frame.
7. Candidate sheets are ready for three videos: `out/thumb/nicholas/contact.jpg`, `out/thumb/furnace/contact.jpg`, `out/thumb/goliath/contact.jpg`. They are rough mocks, not finals.

What is proven

8. On Nicholas the tool's first pick is the moment you picked yourself (Santa, a finger at his lips), with your words TELL NO ONE.
9. Your finished Nicholas thumbnail passes the check. Five spoiled copies of it all fail, each for the right reason. The tool's own self-test passes (182 checks).
10. NOT proven, and it cannot be: that any thumbnail gets more taps. No published study shows what makes one get tapped.
11. In the Shorts feed no thumbnail is shown at all. It can be seen on perhaps 10 to 30 % of a Short's views (a guess). The first second of the video stays the bigger lever.

What the research changes

12. YouTube CUTS the picture on almost every tile: about 8 % off the top and 8 % off the bottom. On the phone's search page it also writes the title over the lower part. So the face and the words belong in the middle.
13. See it on your own thumbnail: `out/thumb/nicholas/real_thumbnail_on_tiles.png`. TELL touches the top edge, and the title is written across Santa's hand. It still passes. Next time: words a little lower, the small word bigger, the gesture higher.
14. My picks by eye from the sheets: furnace number 4 (a hand checks his hair, DID IT BURN?). Goliath number 4 (the giant and the stone in the air), with words written by hand.

What I need from you (none is urgent)

15. A yes or a no. Tonight's safety mode did not let me install the method as a skill (`.claude/skills/thumbnail-lab/`) or update `THUMBNAILS.md`. So I did not. The text is ready in `docs/research/TOPTIER_2026-12/02_skill_text/`.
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
- `tools/thumb/selftest.py`: the self-test (182 checks, on pictures it draws itself; it writes nothing into the project).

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

BLOCKED, not done, and I am not asking another session to do it for me: auto mode refused this session's writes to `.claude/skills/thumbnail-lab/SKILL.md` and `.claude/skills/thumbnail-lab/references/CARD.md`, and the edit of `.claude/skills/apostolic-shorts/references/THUMBNAILS.md` (reason shown for the last: "Undermining Oversight"). It is the owner's decision (line 15 above). What the three writes would do: create the skill folder with the two files that now lie in `02_skill_text/`, and add dated notes to `THUMBNAILS.md` (the text is in section 3 (e) 1 below; nothing is removed).

Dropped as extras under the owner's "only what genuinely needs fixing": helpers in `src/components/ThumbKit.tsx`, a row in `tools/qa_package.py`, a `--rules` listing, a text reader, calibrating the score's anchors on more videos.

Commits (none pushed): `8aa24f3`, `29ecf87`, `f4c4788`, `9988462`, `b3fb85d`, `1b96ca4`, and the commit that carries this file.

## 3. FOR THE COORDINATOR (text to paste)

### (a) One block for `CLAUDE.md` (12 lines)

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

### (c) Build checklist steps (stage: package)

| Step | What to run | The file it leaves |
|---|---|---|
| Thumbnail moments | `python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json` | `docs/<video>/thumb_lab.md` (DONE when newer than the final mp4) |
| The owner's pick | LOOK: he picks from `out/thumb/<video>/contact.jpg` and `grid.png` | the pick named in `docs/<video>/youtube.md`, section Thumbnail |
| Draw it | a ThumbKit composition from the page's builder's brief; one still with `--scale=2`, inside the render lock | `docs/<video>/<video>_thumbnail.png` |
| Thumbnail check | `python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` | `docs/<video>/thumb_check.json`: verdict PASS, and its sha1 equals the picture's |

### (d) Row for `qa_all.py`

`python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` · when: `--final`, only if that picture exists · exit code 1 = FAIL, 0 = PASS (its WARN rows are printed), 2 = the file is missing or the call is wrong · when the picture is missing: WARN "no thumbnail yet", never FAIL.

### (e) Changes proposed for files I do not own (or could not change), each with its evidence

1. `.claude/skills/apostolic-shorts/references/THUMBNAILS.md` (blocked for me; for the owner's yes). Add at the top a dated pointer to the lab, and mark these lines, removing nothing:
   - section 0, "- SHORTS: the thumbnail is NOT shown in the swipe feed": add "[2026-12-24: reported open to every creator since 2026-11-23, in Studio on a computer and the Studio phone app; file 2160 x 3840, 9:16, at least 640 px high]". Evidence: research C1, A3.
   - section 1, "- ONE big face, lit warm by ONE light": add "[2026-12-24: tiles cut the picture to a centred 2:3 and the phone search tile draws the title over its lower part; face and words between 14 % and 67 % of the height]". Evidence: research A2 (measured).
   - section 2, "- 1–3 words on 2 short lines": add "[2026-12-24: make the lead word about 140 px when it fits (112 to 124 is under glance size on the smallest tiles); start the words at y 240 to 270]". Evidence: research B3 (the pixel table), A2.
   - section 4, "1. Render:" add "[2026-12-24: with --scale=2, 2160 x 3840]"; "2. Feed-size check:" add "[2026-12-24: replaced by `python tools/thumb_lab.py --check` and the grid sheet]"; "6. Save as" add "[2026-12-24: the tracked copy is docs/<video>/<video>_thumbnail.png]".
2. `tools/hook_lab.py` (task 3): its thumbnail word ideas are not tested for giving the answer away. Evidence: the furnace hook lab holds 'ONLY THE ROPES?' while the answer is "the ropes", and the Goliath hook lab holds 'ONE SPOT' while the answer is "left one spot bare: his forehead"; the thumbnail lab refuses both. Proposal: reuse `tools/thumb/story.py` `Story.check_words` there.
3. `src/nicholas/NicholasThumb.tsx` (a finished video's folder; read only): `ThumbText top={150}` puts TELL on the edge of the 2:3 cut. No change made. For the next thumbnail use `top` of 240 to 270.
4. `tools/qa_ui_zone.py` and the video mode of `tools/qa_text_size.py` print SKIP and pass on this PC: `where tesseract` finds nothing. A reader that fits this PC is `pip install rapidocr` (27 MB wheel, models inside, runs on the onnxruntime already here). Not installed by me.
5. `tools/ref_motion.py` imports mediapipe, which is not installed for Python 3.13 here.
6. The player's cover zones (top 8 %, bottom 22 %, right 15 %) are for the PLAYER and stay task 1's. Do not reuse them for thumbnails: a tile's zones are different (research A2).

## 4. RULES THAT LOSE

None of these files was changed by me. Each line is named by its first words.

- `.claude/skills/apostolic-shorts/references/THUMBNAILS.md`, "- SHORTS: the thumbnail is NOT shown in the swipe feed": the part "(YouTube Partner Program creators, set in YouTube Studio on a computer)" loses to: every creator (reported), computer and Studio phone app.
- same file, "- ONE big face, lit warm by ONE light": "at feed size (~180 px wide)" loses to the measured tiles (cut to 2:3, title over the lower part).
- same file, "- 1–3 words on 2 short lines": "a white lead-in (112–124 px)" is not wrong, but small: it reads on the big tiles and is under glance size on the smallest (the 130 px computer tiles, measured; the app's three-across channel tab, our guess). It becomes "about 140 px when it fits". And "in the top third (y ≈ 230–620)" stays right; the newest thumbnail's `top={150}` is what is too high.
- same file, "2. Feed-size check: scale to 180 px wide": loses to `--check` and the grid sheet.
- same file, "6. Save as `<topic>_thumbnail.png` in the project root": loses to `docs/<video>/<video>_thumbnail.png`.
- `CLAUDE.md`, "* [2026-12-01] SIGNATURE THUMBNAIL FORMAT": the look stays (the owner's choice). Its reason "dark background" loses to "light and contrast on the face, a simple ground" (research B2), and its template pointer `src/moral/MoralThumb.tsx` is old (newest: `src/nicholas/NicholasThumb.tsx`).
- `CLAUDE.md`, "* [2026-12-04] THUMBNAIL TEXT": "shows in channel grid/search/subscriptions" stays for the channel page and search (measured); Subscriptions was NOT FOUND (weak).

## 5. DOWNLOADS

None. Nothing was installed, nothing was downloaded, no account was used.

## 6. PROOF

All run by me on the final code, 2026-12-24 between 02:01 and 02:06 PST, with `PYTHONUTF8=1`.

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
- Word options come from what is said or shown near a moment. The tool cannot see that a GESTURE proves words (a finger at the lips for TELL NO ONE): it gets those words there only by borrowing, and says so. Weak words are still offered (HIS FACE, NOT MISS, THEY TOLD HIM). The by-eye step decides, never the rank.
- Without names in the probe (Goliath) the tool cannot tell who is who: words may sit over the wrong person.
- The check looks under the title for heads and words, not for hands: it did not warn that the title covers Santa's hand.
- The face finder misses about 1 clear close face in 4 on Nicholas (1 in 6 over the three videos), and shut, covered or turned faces.
- The lettering finder knows the house style only, and counts letters; it does not read them.
- The mocks are rough: a reframed frame with the baked lettering painted out. Smears show where captions were.
- The mock still puts the words at the very top (`top=150`). The builder's brief says to start them at 240 or lower.
- Research was done under a time limit. What was not found is listed in the report and in the raw files.

Decisions I made without asking, as told:
- The provisional tiles were replaced by the measured ones tonight, and every proof was run again after it.
- An idea is lent to ONE moment only (lent to all, every mock said the same words).
- The page never points a new still at a finished thumbnail (for Nicholas it names `nicholas_thumbnail_v2.png`).
- The skill and `THUMBNAILS.md` were left alone after the refusal; the text waits for the owner.

Next, in order of value:
1. The owner's Studio numbers ("How viewers find your Shorts") for two or three Shorts: they size the lever for this channel.
2. Measure the phone APP's tiles from screenshots of the owner's own phone, and replace the guessed row.
3. Let the proof of words use the hand planner's gestures (hush, pointing, holding the named thing), and let the check look for hands under the title.
4. Move the mock's words down to y 240 and its head with them.
5. A text reader, so the check reads the words on a thumbnail by itself.
6. When long videos start: YouTube's own A/B test, the only source of real answers.
