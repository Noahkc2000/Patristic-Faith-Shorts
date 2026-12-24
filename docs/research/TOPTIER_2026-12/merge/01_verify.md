# Check of task 1 (phone truth), before merge

Checked 2026-12-24, 07:14 to 07:33 PST, by a reader who did not build it. No render, no bundle, no golden run, no commit.
**The phone session was still editing.** It changed the cover table (`tools/phone/geometry.py`) at 07:18, 07:26 and 07:30, in the middle
of this check. Where that matters, the time is given.

## Read this first

**The table moved and the texts have not followed it.** Since 07:18 the button column is set from measured iPhones (there is a Save button
now, so the column starts higher). The session then repaired the tool side: at 07:25 its self-test failed 3 of 42 and
`tools/phone/cover_zones.json` was stale; at 07:32 the self-test says **43 of 43** and the zones file matches the table.
Still old at 07:32: SKILL.md, PHONE_CARD.md, GEOMETRY.md and the hand-over (all 03:56 or older), and nothing new is committed.

**Do not paste numbers from the hand-over.** Use section (c) here, after the steps in (b).

## (a) Claims

| Claim | What I ran | Result | Verdict |
|---|---|---|---|
| Commits exist | `git cat-file` on `cededa7` `52f7f3b` `8bc2dc7` `882f488` | all four exist | VERIFIED |
| Everything is committed | `git status` at 07:29, file times at 07:32 | NOT committed: `tools/phone/geometry.py`, `checks.py`, `mock.py`, `tools/phone_view.py` (changed), `tools/phone/cover_zones.json`, `01_raw_A_app_fit.md` (new) | **NOT**, later work is open |
| Phone check self-test 41 | `python tools/qa_phone.py --self-test` (07:14) | `RESULT 41 of 41 checks pass (165 s)`. Not run again after the table changed | VERIFIED at 07:14 |
| View tool self-test 38 | `python tools/phone_view.py --self-test` | 07:17: 42 of 42. 07:25 and 07:30: 39 of 42, caught mid-edit. 07:32: **43 of 43** | VERIFIED |
| Self-tests of `qa_ui_zone.py`, `qa_text_size.py` | tried `--self-test` on both | neither has one (exit 2). The hand-over does not claim one | n/a |
| Nicholas v5: 9 to fix, 11 to look at | full `qa_phone.py` with its probe, old table | the same: 9 and 11, exit 1, **4 min 23 s** | VERIFIED |
| Furnace v4: 2 to fix, 14 to look at | `qa_phone.py --quick` with its probe, 07:18 table | the same: 2 and 14, 2 min 26 s | VERIFIED |
| Those nine are real | looked at `qa_phone_crops.jpg` | all nine are words running into the top right corner (hook line 1, three key words, five labels). The boxes fit the letters | VERIFIED, if the icons are where the model says |
| `qa_ui_zone.py`: Goliath FAIL 4, Furnace FAIL 1 | Furnace run by me; Goliath read in the session's log | Furnace FAIL 1. The Goliath log says 4. Nicholas (mine) FAIL 4, 65 s | VERIFIED for Furnace |
| `qa_text_size.py` keeps its old verdicts | old version (`cededa7`) against new, on two probes | Nicholas PASS before and after (warnings 1, now 11). Furnace PASS before and after (0, now 1) | VERIFIED |
| Tall iPhones fill the height and cut the sides | read two outside measurements myself | model 52 px on an iPhone 16 Pro; published 54 (16 Pro) and 53 (17 Pro) | VERIFIED, one phone each |
| Upload copy has the right colour labels | `--upload` on Furnace v4, then ffprobe | `RESULT  upload file: PASS`, 1 min 54 s; tv and bt709 three times; colour moved 0.58 of 255 at most. The file goes from 5.7 to 10.7 Mbit/s: nearly twice the size, which the hand-over does not say | VERIFIED |
| Options in the skill are real | `--help` of each tool | all exist. `--zones` is new and is not in the skill | VERIFIED |
| Planted faults 8 of 8, 8 of 8, 5 of 5 | read two of the session's logs | the Nicholas and Furnace logs say 8 of 8 | NOT RUN by me |
| Grain does not reach the phone | not run | measured on a stand-in encoder, not on YouTube | NOT CHECKED |

### Does a finished video now fail a check it passed before?

- `qa_ui_zone.py`: **yes.** It used to print SKIP and exit 0, because its reader (tesseract) is not on this PC. So every draft
  "passed" without being read. Now Nicholas v5, Furnace v4 and Goliath hook 7 FAIL.
- `qa_text_size.py`: **no.** Only new `WARN  PHONE` rows. `PHONE_STRICT=1` turns the icon rows into fails (8 on Nicholas); it is off.
- `qa_phone.py` is a new check, so nothing passed it before. Furnace v4 has 2 to fix and 14 to look at on the old table (session log) and on the
  07:18 table (mine): the opening question under the icons, and the caption "BOW" at 12.7 s under the buttons.

### The missing reader

`where tesseract` still finds nothing. The session moved to `rapidocr-onnxruntime`, which is installed here. With the reader taken away
(I tried it) the tool prints `WARN  NOT RUN ...` and `RESULT  UI-ZONE CHECK: NOT RUN`, exit 0. That is no longer silent.

### The overlay against real phones

I looked at the 46-frame sheet, the three-phone mock, the diagram and the crops. The layout is right: clock on top, two icons top
right, buttons right, channel and title bottom left. The mock is labelled "MODEL, not a screenshot".

| iPhone 16 Pro, in our frame | Table before 07:18 | Table at 07:32 | Measured 16 Pro (github.com/astrojams1/skills/pull/80) | Measured 17 Pro (fooh.com) |
|---|---|---|---|---|
| cut at each side | 52 | 52 | 54 | 53 |
| icons end at y | 233 | about 238 | 245 | 234 |
| buttons from x | 892 | 899 | 898 | 906 |
| buttons from y | 1163 | 1058 | 1061 | not given |
| title block from y | 1629 | **1629** | **1534** | **1554**, with a related-video pill |

**The title block is the open question.** The normal shape starts at y 1629; both readings have it higher. The session's reason, in the table's
own notes: reading 1 is the uploader's own view of the Short, with an extra row, and reading 2 keeps clear of a related-video pill. That is likely, not
proven. The FAIL line (y 1492) is safe against both on tall iPhones. It is not proven on an iPhone SE: the taller block, moved to an SE,
starts near y 1392. The caption band ends at 1382, so it clears by about 10 px.

The mocks and the sheet I looked at were drawn while the table changed: make them again before showing them to the owner.

### Numbers and words I do not trust

- **"A label in a top corner goes LEFT"** (PHONE_CARD section 1). Both October readings show a **back arrow** at the top left. The tool's own
  worst case covers x under 164 down to y 253. Safer: every word at the top starts at **y 260 or lower**, on either side.
- **Buttons on an iPhone SE from y 828.** This moves a 16 Pro measurement to a phone nobody measured.
- **Confidence words disagree.** The old geometry.py text called the button sizes weak; the skill and hand-over call them strong. The hand-over
  still calls the side cut "our guess"; the new measurements support it.
- **"20 to 22 minutes of arc is comfortable"** (skill). The research page says the standard prefers 22 to 30.
- **Floors of 32 px (label) and 26 px (note)** rest on a chosen distance (36 cm; 30 cm for an SE), not on a measured viewer of Shorts.
- `stale_line()` sends the reader to a skill section, "when the app changes", that does not exist.

### Are the old rules marked?

The new skill lists the rules that lose (its section 9). But **no older file points to it**: a search for `phone-screen` in the other
skills, `docs/*.md`, `CLAUDE.md` and the hooks finds nothing. Nothing was silently changed. These still teach the old numbers:

- `src/engine/words/WordsStd.ts` (`TEXT_SAFE`), so the words kit still places text where the phone check fails it
- `tools/qa_opening.py` line 123 and `tools/hook_lab.py` line 103 (old boxes in code)
- viral-polish section 3, shot-design (CAMERA_DOCTRINE, VERTICAL_COMPOSITION, VISUAL_STORYTELLING), creative-visuals (SKILL and CHECKLIST),
  frame-critic (OWNER_EYE_CHECKLIST lines 218 and 288), swipe-stopper (FIRST_2_DEVICES line 134), `docs/RULES_CURRENT.md` line 22

The skill text is in plain, short sentences.

## (b) INSTALL

The skill is already in `.claude/skills/phone-screen` (commit `52f7f3b`). Still to do, in this order, once the phone session has stopped:

```
python tools/phone_view.py --zones            # only if geometry.py changed again
python tools/phone_view.py --self-test        # must say 43 of 43
python tools/qa_phone.py --self-test          # must say all pass: I did not run it on the new table
git add tools/phone/geometry.py tools/phone/checks.py tools/phone/mock.py tools/phone_view.py tools/phone/cover_zones.json docs/research/TOPTIER_2026-12/01_raw_A_app_fit.md
```

Then correct SKILL.md, PHONE_CARD.md, GEOMETRY.md and the hand-over to the numbers in (c). On another PC only:
`python -m pip install rapidocr-onnxruntime`. Set `PYTHONUTF8=1` for every command.

## (c) MERGE ITEMS

### 1. `tools/checklist.py`, then `python tools/checklist.py --write-md`

Step **D5** (words on screen): add to its note: `place words, faces and key props by .claude/skills/phone-screen/PHONE_CARD.md`.

After **E3**:

```python
    ('qa', 'E3P', 'The phone check: what an iPhone covers, cuts or makes too small', 'phone-screen', 'python tools/qa_phone.py out/{v}_v1.mp4 --probe out/qa/{c}_probe.json --name {v}; python tools/phone_view.py out/{v}_v1.mp4 --sheet; python tools/phone_view.py out/{v}_v1.mp4 --mock --at 1.2',
     ['grep:docs/{v}/phone_check.md::(?m)^PASSED', 'look'], True, 'look at out/phone/<draft>/qa_phone_crops.jpg, sheet.jpg and the mock; NOT RUN is not a pass; the shapes are a model of the app; a video finished before 2026-12-24 is not rebuilt for this'),
```

After **F2**:

```python
    ('package', 'F2U', 'The file to upload, with the right colour labels', 'phone-screen (references/PIPELINE.md)', 'python tools/phone_view.py <final.mp4> --upload',
     ['any:out/{v}/*_upload.mp4|out/{v}*_upload.mp4'], True, 'it must print RESULT  upload file: PASS; upload the _upload.mp4, never the master; make it again after every new final'),
```

### 2. `tools/qa_all.py`

Put this **after the `if a.comp ...` block**, so the rig probe has already written the probe file:

```python
# PHONE (2026-12-24): what an iPhone covers, cuts off or makes too small (tools/phone/geometry.py, a model of the YouTube app)
if mode in ('full', 'final'):
    if os.path.exists('tools/qa_phone.py'):
        pb = f'out/qa/{a.comp}_probe.json' if a.comp else ''
        use = ['--probe', pb] if pb and (os.path.exists(pb) or (christian and not stick)) else []
        checks.append(('phone', ['python3', 'tools/qa_phone.py', v, '--quick'] + use, None))
    else: skips.append(('phone', 'SKIP', 'tools/qa_phone.py is missing'))
```

I did not run this block inside `qa_all.py`.

| Row | Runs | PASS / WARN / FAIL | When something is missing |
|---|---|---|---|
| `phone` (new) | full and final; 2 min 26 s with `--quick` on a 48 s video (limit 900 s) | FAIL: half a letter covered or cut, a word under its size floor, contrast under 3:1, a word moving too fast to read, a second of near black. WARN: look at it | no probe: words are read off the picture. No reader: `WARN  NOT RUN`, exit 0, shown as WARN |
| `UI zones` (exists) | unchanged | it now really fails | `WARN  NOT RUN`. Drop this row when `phone` is in: same shapes, weaker reading |
| `text size` (exists) | unchanged | same verdicts, new `WARN  PHONE` rows | unchanged |

**Expect it to FAIL the three newest finished videos.** That is a real finding about the old rule, not a reason to rebuild them.

### 3. `docs/RULES_CURRENT.md`, in the table "Added 2026-12-24"

```
| Words near the sides | 44 px from each side | **x 90 to 990**: tall phones cut 46 to 56 px off each side (skill phone-screen) |
| The button column | right 15 %: x 918 from y 864 (`TEXT_SAFE`) or "below mid-height" | **left of x 870 from y 640 down** (a Save button was added in autumn 2026) |
| The top of the frame | clear above y 154 | **clear above y 170; every word at the top starts at y 260 or lower**: search icon and dots at the right, a back arrow at the left |
| The bottom | bottom 22 % clear | **stays: nothing below y 1492.** Give the Short a one-line title; anything vital sits above y 1382 |
| Caption band 62 to 72 % | clear | **stays, but a centred line is 660 px wide at most** |
| How big a pixel is on a phone | 1080 px = 65 mm on every phone | **0.054 mm (iPhone SE) to 0.075 mm (Pro Max)** a pixel: `python tools/phone_view.py --mm 60 32` |
| Smallest words | label 30, note 22 | **label 32, note 26** when building; the kit's own floors stay until `WordsStd.ts` is changed |
| The file that is uploaded | the master itself | **the `_upload.mp4`** from `python tools/phone_view.py <final> --upload` |
```

Also mark line 22 of that page ("left of x 940", "right 15 %") with: `see "Added 2026-12-24", the button column`.

`WordsStd.ts` should follow for NEW videos: left 90, right 870, buttonsFrom 640, rightAbove 990, top right corner x 790 / y 260. It is a
shared file: run the golden check after it.

### 4. `CLAUDE.md` (10 lines)

```
# ★★ PHONE TRUTH: HOW A SHORT SITS ON AN iPHONE (2026-12-24, both channels): load `.claude/skills/phone-screen/` before
#   placing or sizing any word, face or key prop (one page: PHONE_CARD.md). Tall iPhones fill the height and CUT about 50 px
#   off each side; two icons cover the top right corner, a back arrow can cover the top left; the button column reaches further
#   in and starts higher than our old rule. So: words between x 90 and 990; words at the top start at y 260 or lower; left of
#   x 870 from y 640 down; nothing below y 1492; a centred caption line 660 px wide at most. The caption band (62 to 72 %)
#   stays. Capitals: caption 60, label 32, note 26. EVERY DRAFT: `python tools/qa_phone.py <mp4> --probe
#   out/qa/<Comp>_probe.json --name <video>`, then LOOK at its crops and at `python tools/phone_view.py <mp4> --sheet`.
#   BEFORE UPLOAD: `python tools/phone_view.py <final.mp4> --upload` and upload that copy. NOT RUN is never a pass.
#   HONEST LIMITS: the shapes are a model, checked against two published iPhone readings, never against the owner's phone;
#   the title block can be about 95 px taller than drawn; nothing here is shown to raise views.
```

### 5. Corrections log

```
* [2026-12-24] PHONE TRUTH (owner: "understand and know in and out how the videos will look on the iPhone on youtube shorts to know how to size it properly"): our safe-zone rule was a rule of thumb, and the check for it had been skipping silently because its text reader was not installed. Learned: (1) tall iPhones cut about 50 px off each side, so 44 px of margin is off the glass; (2) two icons sit in the top right corner, and Nicholas, Furnace and Goliath each end the first line of their opening question under them; (3) the button column is wider and starts higher than we thought; (4) a check that cannot run says NOT RUN, never pass; (5) the app changes (a Save button came this autumn), so the shapes live in ONE table (`tools/phone/geometry.py`) and are read again from a real screenshot. Finished videos are not rebuilt for this. Skill phone-screen; docs/research/TOPTIER_2026-12/01_HANDOVER.md.
```

## (d) NOT DONE / WEAK, most valuable first

1. **No screenshot from the owner's own iPhone.** One would settle the title height, the back arrow and the side cut. The tool is ready:
   `python tools/phone_view.py --ruler` makes the test clip, `--calibrate <screenshot>` reads it.
2. **The normal title block may be drawn too short** (75 to 95 px less than both readings). The mocks then look kinder at the bottom than the app.
3. **The skill, its card and the hand-over still give the old button and corner numbers**, and the new table is not committed.
4. **The words kit still builds to the old rule.** Until `WordsStd.ts` changes, every new video is built one way and failed another way.
5. **No older rule carries a pointer** to the new one, so a chat that loads only viral-polish still learns the old zones.
6. The iPhone SE and Android shapes are worked out, not measured.
7. The YouTube re-encode is a stand-in. "No grain" and "fine lines vanish" were not tested on a real upload.
8. Not checked by me: the planted-fault runs, the grain figures, most of `EYE.md` and `PIPELINE.md`, the `qa_phone.py` self-test after 07:18, and any video
   on the 07:30 table. (Furnace v4 and the last 16 s of Nicholas v5 were run on the 07:18 to 07:26 table; that part of Nicholas had 0 to fix.)
