# 02 HAND-OVER: THUMBNAIL LAB (task 2 of 5, session `thumb-lab`)

VERSION 1, written 2026-12-24 in the middle of the work, so that it survives if the session is stopped.
The last version replaces this one. Lines marked NOT YET are open.

## 1. FOR THE OWNER

You asked for "a great thumbnail generator that reads and or watches my video".

1. I looked at about 40 outside products and YouTube features. None of them watches a Short and then proposes or scores a tall (9:16) thumbnail.
2. The ones that say they "watch your video" then make a NEW AI picture. That would redraw your characters and the holy figures. So none is worth an account.
3. So we built our own: `tools/thumb_lab.py`. It watches the FINISHED video on this PC. Nothing is uploaded.
4. It picks the six best moments and offers words for each (3 words at most).
5. It shows them side by side at the real size YouTube shows them, on a dark and on a light screen.
6. It checks a finished thumbnail and says PASS or FAIL, with the reason.
7. It tells the builder what to draw (the second, the people, the camera), so the final picture is drawn sharp and is never a blown-up frame.

How big is this lever, honestly?

8. In the Shorts swipe feed NO thumbnail is shown. The video just plays. Most Shorts views come from there.
9. The thumbnail is seen on your channel page, in search, on the Home shelf and in Subscriptions.
10. So nobody can say a thumbnail raises views. The first second of the video stays the bigger lever. (The share of views is NOT YET sourced.)

Proven so far

11. On the Nicholas video the tool's first pick was the same moment you picked yourself (Santa with a finger at his lips, 3.8 s).
12. NOT YET proven: the self-test, the check of your finished Nicholas thumbnail, a planted bad one that must fail, and the candidate sheets for the furnace and Goliath.

Free things from YouTube itself

13. You can upload our drawn picture as a Short's thumbnail in YouTube Studio (Content, Shorts, edit, Thumbnail, Upload file). YouTube asks for 2160 x 3840. Please look whether that button shows on your channel.
14. Studio also suggests three frames. They are a free second opinion.
15. YouTube's thumbnail test (A/B) does NOT work for Shorts. It will work for long videos later.

One thing waits for your yes (it is not urgent)

16. Tonight's safety mode did not let this session create the skill files in `.claude/skills/thumbnail-lab/`, or change `.claude/skills/apostolic-shorts/references/THUMBNAILS.md`. So I did not, and I did not go around it.
17. The full text of the skill and its one-page card is ready in `docs/research/TOPTIER_2026-12/02_skill_text/`. It is not an installed skill. If you want it as a skill, say so in a chat.

## 2. FILES

New, all mine, none committed yet:

- `tools/thumb_lab.py`: the tool (watch, score, propose, mock, check, brief).
- `tools/thumb/__init__.py`: the package note.
- `tools/thumb/probe.py`: reads a probe file (people, heads, hands, camera, baked texts).
- `tools/thumb/faces.py`: finds the drawn faces in a picture by their eyes.
- `tools/thumb/letters.py`: finds house-style lettering, counts letters and words, measures capital height.
- `tools/thumb/measure.py`: light, colour, clutter, saliency, subject against ground, look-alike hash, red ring or arrow.
- `tools/thumb/story.py`: title, word timings, beat sheet, the word rules, word options.
- `tools/thumb/surfaces.py`: the YouTube surfaces (sizes, crops, covered zones, reading angles). Numbers are PROVISIONAL until research A is in.
- `tools/thumb/mock.py`: reframes a moment, cleans baked text, draws the words, builds tiles and sheets.
- `tools/thumb/report.py`: contact sheet, grid sheet, the page `docs/<video>/thumb_lab.md`.
- `docs/research/TOPTIER_2026-12/02_raw_C_tools.md`: the full review of outside tools, with every link.
- `docs/research/TOPTIER_2026-12/02_THUMBNAIL_RESEARCH.md`: the research report (part C done; A and B NOT YET).
- `docs/research/TOPTIER_2026-12/02_HANDOVER.md`: this file.

- `docs/research/TOPTIER_2026-12/02_skill_text/SKILL.md` and `02_skill_text/references/CARD.md`: the TEXT of the skill and its card. NOT installed (see below).

BLOCKED, not done, and not to be done for me by another session: auto mode refused this session's writes to `.claude/skills/thumbnail-lab/SKILL.md`, to `.claude/skills/thumbnail-lab/references/CARD.md`, and the edit of `.claude/skills/apostolic-shorts/references/THUMBNAILS.md` (reason given for the last: "Undermining Oversight"). It is the owner's decision.

NOT YET: `tools/thumb/selftest.py` · `docs/<video>/thumb_lab.md` for nicholas, furnace, goliath · raw research A and B.

Commits: none yet.

## 3. FOR THE COORDINATOR (DRAFT text, to paste; it will be made final in the last version)

### (a) One block for `CLAUDE.md` (12 lines)

```
# ★★ THUMBNAIL LAB (owner 2026-12-24, Christian channel: "find a great thumbnail generator that reads and or watches my video"):
#   no outside tool does this for a Short without redrawing our characters (docs/research/TOPTIER_2026-12/02_THUMBNAIL_RESEARCH.md
#   part C), so we have our own. Load `.claude/skills/thumbnail-lab/` whenever a thumbnail is asked for or an upload pack is made.
#   (1) `python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json` watches the FINISHED video and writes
#   `docs/<video>/thumb_lab.md` + sheets in `out/thumb/<video>/`: the six best moments, word options for each (3 words at most, a
#   word the title lacks, words the picture proves), mocks at true size on every surface, light and dark, and a builder's brief.
#   (2) The owner picks from the sheet. (3) The pick is DRAWN SHARP from scene code with ThumbKit at 2160 x 3840 (still at double
#   size), never a blown-up frame. (4) `python tools/thumb_lab.py --check <png> --name <video>` must print PASS (word count and size
#   at feed size, face size, contrast, covered zones, YouTube's safe middle, words against the title); it leaves
#   `docs/<video>/thumb_check.json`. HONEST SIZE OF THE LEVER: the swipe feed shows NO thumbnail; it is seen on the channel page, in
#   search, on the Home shelf and in Subscriptions. Never say a thumbnail raises views; frame 0 stays the bigger lever.
#   Self-test `python tools/thumb_lab.py --self-test`. Card: `.claude/skills/thumbnail-lab/references/CARD.md`.
```

### (b) Words that should make the skill router suggest `thumbnail-lab`

thumbnail, thumb, cover, cover frame, "which frame", "what words on the thumbnail", "thumbnail generator", "thumbnail options", "channel page", "Shorts tab", "Shorts shelf", "feed size", upload pack, packaging, "custom thumbnail", "thumbnail check".

### (c) Build checklist steps (stage: package)

| Step | What to run | The file it leaves |
|---|---|---|
| Thumbnail moments | `python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json` | `docs/<video>/thumb_lab.md` (DONE when newer than the final mp4) |
| The owner's pick | LOOK: he picks from `out/thumb/<video>/contact.jpg` and `grid.png` | the pick named in `docs/<video>/youtube.md`, section Thumbnail |
| Draw it | ThumbKit composition from the page's builder's brief; one still at double size, inside the render lock | `docs/<video>/<video>_thumbnail.png` |
| Thumbnail check | `python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` | `docs/<video>/thumb_check.json` with verdict PASS and the picture's sha1 |

### (d) Row for `qa_all.py`

`python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` · when: `--final`, only if that picture exists · FAIL when the check fails; WARN "no thumbnail yet" when the picture is missing. (NOT YET decided: the same row may sit in `tools/qa_package.py`, which is mine, so that `qa_all.py` needs no change.)

### (e) Number changes proposed for files I do not own

NOT YET. Found by the tools review, outside my files, no change made:
- `tools/qa_ui_zone.py` and the video mode of `tools/qa_text_size.py` print SKIP and pass on this PC, because the program `tesseract` is not installed (`where tesseract` finds nothing). A reader that fits this PC: `pip install rapidocr` (27 MB, its models inside, runs on the onnxruntime already here). Not installed by me.
- `tools/ref_motion.py` imports mediapipe, which is not installed for Python 3.13 here.

## 4. RULES THAT LOSE (DRAFT)

- `.claude/skills/apostolic-shorts/references/THUMBNAILS.md` section 0 ("the custom thumbnail ... phone app") and section 4 ("feed size 180 px"): replaced by the surface table and `--check`. I own this file and will mark the lines myself.
- `CLAUDE.md`, corrections log, line starting "[2026-12-01] SIGNATURE THUMBNAIL FORMAT": its template pointer (`src/moral/MoralThumb.tsx`) is old; the newest model is `src/nicholas/NicholasThumb.tsx`. The rule itself stays.
- More NOT YET (after research A and B).

## 5. DOWNLOADS

None.

## 6. PROOF (so far)

- Face finder against the probes, every 15th frame, clear front faces: Nicholas close 49 of 67, Furnace close 60 of 60, Goliath close 43 of 54 (about 84 % of clear close faces). It misses shut or covered eyes, turned heads and very small heads.
- Lettering finder on `docs/nicholas/nicholas_thumbnail.png`: line 1 one word, capital height 90 px, white; line 2 two words, capital height 155 px, yellow. Correct (TELL / NO ONE).
- Lettering finder against the captions inside the videos: Nicholas 62 of 62 caption rows found, Furnace 51 of 56.
- First full run on Nicholas: 36 s, 458 frames, 32 shots, 18 moments scored. First pick 3.8 s = the owner's real pick. Faults seen and being fixed: the same words on all six; a baked headline left in one mock; smears where captions were removed; one face with nearly shut eyes scored as open.
- NOT YET run: `--self-test`, `--check` on the real thumbnail, the planted faults, the furnace and Goliath runs.

## 7. HONEST LIMITS, and what I would do next

- The tool scores what can be measured. It cannot know which picture people will tap. No number in it is a promise.
- Most Shorts views come from the swipe feed, where no thumbnail is shown.
- Without a probe file the tool finds people only by their drawn eyes: no names, no camera, weaker picks.
- The reading sizes (how small a word or a face may be) are our own guess until research B gives numbers.
- Phone and TV app sizes cannot be measured from this PC; they come from published sources and from the mobile web site.
- A picked moment is only a proposal. The final is drawn from scene code and checked again.
