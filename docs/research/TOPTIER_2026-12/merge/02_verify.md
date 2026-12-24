# 02 VERIFY: the thumbnail lab (task 2), checked by a second session

2026-12-24. Every command below was run by the checker, not copied from the hand-over. Prefix `PYTHONUTF8=1`. Trial runs used
`--no-write`, or `--out <scratch folder> --no-md`, so nothing of the project was changed. No render, no bundle, no commit.

**Verdict: 15 claims VERIFIED, 5 NOT.** One of the five is a real fault in the method (N1); one narrows a claim (N2); three could not
be checked here (N3 to N5). The skill text is safe to install after the two small fixes in part (b).

## (a) CLAIMS

| # | Claim | What was run | Result | Verdict |
|---|---|---|---|---|
| 1 | The six named commits and the final one exist | `git cat-file -t` and `git merge-base --is-ancestor <id> main` on 8aa24f3, 29ecf87, f4c4788, 9988462, b3fb85d, 1b96ca4, 284394b | all `commit`, all on main | VERIFIED |
| 2 | Nothing left uncommitted | `git status --short tools/thumb tools/thumb_lab.py docs/research/TOPTIER_2026-12 docs/nicholas docs/furnace docs/goliath` | empty | VERIFIED |
| 3 | No file that existed before was changed | `git show --name-status` on the seven commits | only new files, and later edits of the task's own files | VERIFIED |
| 4 | Self-test passes | `python tools/thumb_lab.py --self-test` | `SELF-TEST: PASS (182 of 182)`, exit 0, 31 s; "nothing was written into the project" | VERIFIED |
| 5 | The finished Nicholas thumbnail passes | `--check docs/nicholas/nicholas_thumbnail.png --name nicholas --no-write` | `THUMBNAIL CHECK: PASS (0 FAIL, 5 WARN)`, exit 0, 1 s; the sha1 in `thumb_check.json` equals the file's | VERIFIED |
| 6 | Five planted faults fail, each on its own row | `--plant` for each kind, then `--check` | all exit 1: six_words K1+K8, on_face K5, small_face K4+K8+K9, low_words K6, dim K9 | VERIFIED |
| 7 | The prayer thumbnail passes with 6 warnings | `--check docs/prayer/prayer_thumbnail.png --name prayer --no-write` | `PASS (0 FAIL, 6 WARN)` | VERIFIED |
| 8 | A missing file exits 2 | `--check <no such file>` | exit 2, "cannot read the picture" | VERIFIED |
| 9 | Nicholas: first pick 3.8 s, 84, TELL NO ONE, borrowed; the owner's own pick | the watch command on `nicholas_v5_final.mp4` | same six moments and scores; `docs/nicholas/youtube.md` line 37 records his pick. 41 s | VERIFIED |
| 10 | Furnace: six moments, 70 to 83 | the watch command with `--known shad,mesh,abed` | 82.6 to 70.3; 52 s | VERIFIED |
| 11 | Goliath: six moments, 56 to 61, nobody named | the watch command with `--timings` | 61.3 to 55.7, "The probe names nobody"; 56 s | VERIFIED |
| 12 | Face finder: 49/67, 60/60, 43/54 close faces | `--calibrate-faces` on the three videos | the same three numbers; 54 s | VERIFIED |
| 13 | Lettering: TELL 1 word 90 px, NO ONE 2 words 155 px | `letters.find_lines` on the picture | the same | VERIFIED |
| 14 | Side findings: `ThumbText top={150}`; the two answer-giving words in the hook labs; no tesseract, mediapipe or rapidocr | grep, `where`, `import` | all true | VERIFIED |
| 15 | It renders nothing and uploads nothing | grep for network and process calls in `tools/thumb*` | none | VERIFIED |
| N1 | "Start the words at y 240 to 270 and move the head down to match" gives a better thumbnail | the finished Nicholas thumbnail moved down as one piece by 60, 90, 120 px, then `--check` | **all three FAIL** K6 "the head is under the title". At 240 the big search card still cuts TELL (letters start 18 px below `top`; that card cuts at y 267); at 270 it does not. The brief also asks for a head 48 to 52 % wide. Head size and word place cannot both be had. In a rough paste-up a head 35 % wide with the words at 240 passed | **NOT** (faulty advice) |
| N2 | The check is proven on "two finished thumbnails (both pass)" | `--check` on the other finished 9:16 Christian thumbnails in git | true for those two, but all 7 others FAIL: `manger_thumbnail_v2`, `_v3`, `_v4`, and four in `docs/one_letter_3d/thumbs/`. Every one has the head under the search tile's title. For manger v4 the fault is real (the Child's face is at y 1200 to 1390, the title starts near y 1316). So the check is stricter than the picks made so far | **NOT** as a general claim |
| N3 | The code was broken on purpose in 17 places, 16 caught | nothing on disk records it | cannot be repeated | **NOT** checked |
| N4 | About 40 outside products and features, none fits | read part C and its links; no page was opened again | consistent with itself (about 30 products, 7 YouTube features, some free programs) | **NOT** checked |
| N5 | The tile sizes, the 2:3 cut and the title band were measured on YouTube's website | arithmetic only | the crop sums are right (7.8 % and 13.9 %); the measurements were not repeated | **NOT** checked |

Small differences, harmless: the hand-over says 60 to 110 s for a watch run; it took 41 to 56 s here.

### What the sheets look like (all three `contact.jpg`, the furnace `grid.png`, `real_thumbnail_on_tiles.png`)

- The words are readable on every mock. No eyes are covered and no main face is cut.
- **Nicholas**: 1 is a real thumbnail idea. 4 (Nicholas, finger at his lips) is usable. 2 and 5 are Santa again with smeared bands (2: across
  the beam and the top of the hat; 5: across the shoulders and beard), and 5 is the answer beat. 3 and 6 (the father, A SECOND BAG, DAUGHTER IS SAFE) mean nothing to a stranger.
- **Furnace**: 4 (a hand at his hair, DID IT BURN?) is the only strong one and is ranked fourth. 1 WALKED OUT ALIVE tells the outcome. 3 HAIR: NO
  is half a checklist line. 5 cuts a second man's face in half at the edge. 2, 3, 4 and 5 are near twins: a calm man, a blue sky.
- **Goliath**: only 4 (the giant and the stone, no words) works, and the mock smears the top of his helmet. HIS FACE, NOT MISS, NOBODY WENT are
  broken scraps of speech. 6 puts DAVID SHOWED UP over King Saul. Edges are filled with blurred stripes.
- About one or two usable ideas in six, and the rank does not find them. It saves searching. It does not choose.
- On `grid.png` the lead word sits right at the tile's top edge, and YouTube's three dots lie on the last letter of the yellow word.

## (b) INSTALL

The first session's writes under `.claude/skills/` were refused, and it left the step to the owner. So this needs his own yes.
Nothing here was installed by the checker. No folder `.claude/skills/thumbnail-lab/` exists yet, so nothing is overwritten.

The text is accurate: every option it names exists, the weights and row rules match the code, and the frontmatter holds `name: thumbnail-lab` and
a `description` (980 characters). Two fixes:

1. The still command lacks `--gl=angle` (needed for a scene with a 3D set on this PC; the tool's own brief has it). The commands below add it, and take out
   the comment that says "NOT an installed skill".
2. The advice on word height needs a head size (N1). Add the line under the commands by hand.

```bash
cd C:/Users/user/OneDrive/Documents/Desktop/ApostolicFaith3D
SRC=docs/research/TOPTIER_2026-12/02_skill_text; DST=.claude/skills/thumbnail-lab
mkdir -p $DST/references
sed '/^<!-- STATUS 2026-12-24/,/-->$/d; s/--scale=2`/--scale=2 --gl=angle`/' $SRC/SKILL.md > $DST/SKILL.md
sed 's/--scale=2`/--scale=2 --gl=angle`/' $SRC/references/CARD.md > $DST/references/CARD.md
head -5 $DST/SKILL.md; grep -n "gl=angle" $DST/SKILL.md $DST/references/CARD.md      # expect one hit in each file
```

Add to `SKILL.md` section 7, after the "SO:" point, and to `CARD.md` under THE WORDS:

```
- HEAD SIZE (checked 2026-12-24): words from y 260 to 270 only fit with a SMALLER head: about 35 to 40 % of the width, its centre near y 1060
  to 1085. The Nicholas thumbnail (head 47 %) moved down by 60 px or more FAILS: the search tile's title covers the face.
```

Block to append at the END of `.claude/skills/apostolic-shorts/references/THUMBNAILS.md`. It only ADDS. The hand-over's own notes also only add
(dated marks beside old lines), but two say "replaced by"; here the old lines stay whole and the block says what is newer.

```
## 5. ADDED 2026-12-24: THE THUMBNAIL LAB (nothing above is removed; where a number differs, this section is newer)
Skill `thumbnail-lab`; research docs/research/TOPTIER_2026-12/02_THUMBNAIL_RESEARCH.md.
- FIRST let the tool watch the finished video: `python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json`.
  Six rough candidates with words, on `out/thumb/<video>/contact.jpg`. Judge them BY EYE: the best one is often not number 1.
- To section 0: a custom Shorts thumbnail is reported open to every creator since 2026-11-23, in Studio on a computer and in the Studio
  phone app (press report: look whether the button shows). File: 2160 x 3840, 9:16, at least 640 px high, up to 50 MB.
- To section 1: most tiles CUT the picture to a centred 2:3 (y 150 to 1770 is left) and the phone search tile writes the title over its
  lower part. Keep the face and the words between 14 % and 67 % of the height and the top right corner clear.
- To section 2: lead word about 140 px when it fits. Start the words at y 260 to 270, with a head about 35 to 40 % of the width; a
  bigger head then lies under the search tile's title.
- To section 4: render with `--scale=2 --gl=angle`, saved as docs/<video>/<video>_thumbnail.png. After the 180 px look, also run
  `python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>`: it must print PASS.
- Older thumbnails (the manger ones) fail the new title-cover row. They are not remade unless the owner asks.
- The swipe feed shows no thumbnail. Never say one raises views.
```

## (c) MERGE ITEMS

### 1. `tools/checklist.py`: replace the F1 tuple with these two

Tried with the tool's own `check()`: on Nicholas all the evidence is found; on the furnace the two thumbnail files are MISSING, which is right.
The second step does not compare the picture's sha1 (no evidence kind does that): after a redraw, run `--check` again.

```python
    ('package', 'F1', 'Thumbnail: six moments from the finished video, the best one chosen by eye', 'thumbnail-lab, apostolic-shorts (THUMBNAILS)', 'python tools/thumb_lab.py <final.mp4> --name {v} --probe out/qa/{c}_probe.json', ['file:docs/{v}/thumb_lab.md'], True,
     'look at out/thumb/{v}/contact.jpg and grid.png; the rank does not choose; 3 words at most; write the pick into docs/{v}/youtube.md'),
    ('package', 'F1D', 'Draw the pick from scene code and check it', 'thumbnail-lab, apostolic-shorts (THUMBNAILS), channel-growth', 'src/components/ThumbKit.tsx, one still with --scale=2 --gl=angle; python tools/thumb_lab.py --check docs/{v}/{v}_thumbnail.png --name {v}',
     ['any:src/{v}/*Thumb*.tsx', 'any:docs/{v}/{v}_thumbnail*.png', 'grep:docs/{v}/thumb_check.json::"verdict": "PASS"'], True, 'never a blown-up frame; no Orthodox cross (the tool cannot see one); arms and props at full size'),
```

Then run `python tools/checklist.py --write-md`.

### 2. `tools/qa_all.py`, FINAL mode, Christian videos

- Label: `thumbnail`
- Command: `python tools/thumb_lab.py --check docs/<name>/<name>_thumbnail.png --name <name>`. It takes 1 s and refreshes `thumb_check.json`.
- PASS: exit 0 and no WARN row. WARN: exit 0 with WARN rows (normal: Nicholas has 5). FAIL: exit 1. ERROR: exit 2 (the picture cannot be read).
- No picture: WARN "no thumbnail yet", never FAIL.
- The file's own row reader handles this output (its patterns were tried on it: 0 bad, 5 warnings). Paste beside the `phone mix` lines:

```python
if mode == 'final' and christian and os.path.exists(f'docs/{name}/{name}_thumbnail.png'):
    checks.append(('thumbnail', ['python3', 'tools/thumb_lab.py', '--check', f'docs/{name}/{name}_thumbnail.png', '--name', name], None))
```

and in the later `if mode == 'final' and christian:` block:

```python
    if not os.path.exists(f'docs/{name}/{name}_thumbnail.png'):
        rows.append(('thumbnail', 'WARN', 'no thumbnail yet (skill thumbnail-lab: python tools/thumb_lab.py <final.mp4> --name <video>)'))
```

### 3. `docs/RULES_CURRENT.md`, table "Added 2026-12-24"

```
| Thumbnails | an idea picked by hand; checked by shrinking it to 180 px | **Skill thumbnail-lab**: `python tools/thumb_lab.py` watches the finished video and offers six moments; the pick is made by eye and drawn from scene code; `--check` must print PASS. Tiles cut the top and bottom 8 % and the search tile covers the lower part: words from y 260 to 270, head 35 to 40 % wide |
```

### 4. `.claude/hooks/skill_router.py`, stage `thumb` (Christian)

The test (now `\bthumbnail|banner|profile pic`). On the sample messages of `tools/qa_router.py` it hits only the thumbnail one. Plain "cover" is left out on purpose ("the hand covers his face"):

```python
if has(r'\bthumb(nail)?s?\b|\bcover (frame|picture|image)\b|which frame|words on the cover|shorts (tab|shelf)|banner|profile pic'): stages.append('thumb')
```

The words:

```python
 'thumb': 'skill thumbnail-lab FIRST (`python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json` watches the finished video: six moments with words; judge them by eye, the rank does not choose; then `--check <png> --name <video>` must print PASS) · apostolic-shorts references/THUMBNAILS.md + src/components/ThumbKit.tsx (≤ 3 words, one lit face, no Orthodox cross, arms/props check at full size; drawn from scene code, never a blown-up frame)',
```

### 5. `CLAUDE.md` (8 lines)

```
# ★★ THUMBNAIL LAB (owner 2026-12-24, Christian channel: "find a great thumbnail generator that reads and or watches my video"): no outside
#   tool does this for a Short without redrawing our characters, so we have our own: skill `thumbnail-lab`. (1) `python tools/thumb_lab.py
#   <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json` watches the FINISHED video and offers six moments with words (3 at most).
#   (2) Choose BY EYE from `out/thumb/<video>/contact.jpg`: the rank is only a help. (3) DRAW the pick from scene code with ThumbKit at double
#   size, never a blown-up frame. (4) `python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` must print PASS.
#   Tiles cut the top and bottom 8 % and the phone search tile writes the title over the lower part: words from y 260 to 270, head 35 to 40 %
#   of the width, its centre above y 1085. HONEST: the swipe feed shows NO thumbnail, and no study shows what gets one tapped: never say it
#   raises views. Self-test `--self-test` (182 checks). Research: docs/research/TOPTIER_2026-12/02_THUMBNAIL_RESEARCH.md.
```

### 6. Corrections log

```
* [2026-12-24] THUMBNAIL LAB (owner: "find a great thumbnail generator that reads and or watches my video"): about 40 outside products and YouTube features were reviewed and none fits a Short without redrawing our characters, so `tools/thumb_lab.py` watches the finished video, offers six moments with words and checks the finished picture (skill thumbnail-lab). Learned: YouTube's tiles cut the top and bottom of the picture and the phone search tile writes the title over its lower part; words moved lower need a smaller head (the Nicholas thumbnail moved down 60 px fails, because the title then covers the face); the tool finds moments but does not choose (the furnace's best idea was ranked fourth); the older manger thumbnails have the Child's face under that title. Details: docs/research/TOPTIER_2026-12/merge/02_verify.md.
```

## (d) NOT DONE / WEAK, most valuable first

1. **The builder's brief contradicts the check (N1).** It asks for a head 48 to 52 % wide AND words from y 240 with the head moved down. Make the brief work out head
   size and word place together (words from 260 to 270, head 35 to 40 %), and draw the MOCKS that way (`WORDS_TOP = 150` in `tools/thumb/mock.py`). Then
   prove it: build one real thumbnail from a brief and check it. No thumbnail has yet been drawn from a brief.
2. **The words are weak.** They are scraps of the narration (NOT MISS, HIS FACE, THEY TOLD HIM). Refuse a scrap that is not a phrase, offer NO words before weak
   words, and let a person write three word ideas per moment, tested with `--try-words`.
3. **The six are too alike, and the rank misses the best idea.** Score what HAPPENS (a hand from another person, a thing in the air) above a calm face; the furnace has
   four near twins, and an idle resting face still scores 80.
4. **An outcome is not refused.** WALKED OUT ALIVE passes, because only the last line counts as "the answer".
5. **Half faces at the edge** (furnace 5) and filled-in striped edges (Goliath 1, 4, 5) should cost points or drop the candidate.
6. **The check does not see hands under the title** (Santa's finger) or a three-bar cross (`manger_thumbnail_v4.png` has one and no row says so).
7. **The phone app is not measured.** Screenshots of the owner's own channel page would replace the guessed row.
8. **A stale check is not noticed.** `thumb_check.json` holds the sha1, but nothing compares it.
9. **Probes without names** (Goliath) lose the "known figure" points and put words over the wrong person: name the figures when the probe is made.
