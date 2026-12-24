# 01 patches: PHONE TRUTH, exact changes for files this task does not own

Made 2026-12-24 against `main` at `e52f549`. For the coordinator, or whichever session owns each file.
This task may not edit these files and may not render, so each change is a ready diff with what was tested and
what was not.

How to apply one, from the project folder:

```
git apply --check docs/research/TOPTIER_2026-12/01_patches/1_hook_headline_reports.diff
git apply docs/research/TOPTIER_2026-12/01_patches/1_hook_headline_reports.diff
```

All five passed `git apply --check` on the working tree on 2026-12-24. They do not depend on each other.
Every one is an ADDITION or an opt-in: with nothing switched on, a finished video draws exactly as before.

| # | File | What it changes | Tested | NOT tested |
|---|---|---|---|---|
| 1 | `1_hook_headline_reports.diff` | `src/engine/HookHeadline.tsx`: the words of the opening question report to the probe like kit text (job `headline`, one thing to read, group `hook`), and the comment on `top` says where a full-width line may start (y 255) | type check of a copy of `src/`: the same four unrelated "module not found" lines as before the patch | a probe run, the golden check (both need a render) |
| 2 | `2_caption_fit_width.diff` | `src/components/Captions.tsx` + `LampCaptions` in `src/engine/words/WordsKit.tsx`: a new option `fitWidth` (px). Default 860, as today | type check; `npx tsx tools/qa_words.ts` in the copy: 130 checks pass; the cutter and the fit formula run over all 44 voiceovers (table below) | a render |
| 3 | `3_words_standard_phone.diff` | `src/engine/words/WordsStd.ts`: ADDS `PHONE_2026`, `PHONE_SAFE`, `inPhoneSafe`, `MIN_CAP_PHONE`. Nothing existing changes. `tools/qa_words.ts`: 12 new checks that the new numbers agree with `tools/phone/cover_zones.json` and that the old box still passes what it passed | type check; `npx tsx tools/qa_words.ts`: 130 of 130 (118 before) | nothing uses the new names yet: a kit "phone mode" is a follow-up for a session that may render |
| 4 | `4_opening_gate_and_hook_lab_zones.diff` | `tools/qa_opening.py` (`ZONES`) and `tools/hook_lab.py` (the boxes where YouTube's own things lie) read the six true boxes from `tools/phone/cover_zones.json`; the old three boxes stay as the fallback | `python tools/qa_opening.py --self-test`: 19 pass; `python tools/qa_hook_lab.py`: 24 pass; the "in frame" verdict of the three saved opening verdicts (Furnace, Goliath, Nicholas) is the same under old and new boxes: clear | a full run of the gate on a draft |
| 5 | `5_master_colour_labels.diff` | `tools/master_polish.sh` and `tools/finish_video.sh`: the master is written as BT.709, TV range, `yuv420p`, with the labels; `python3` becomes `python` where it exists (on this PC `python3` is the Store stub, so both scripts fail as they are) | both scripts run on a six-second cut of Nicholas v5: `yuv420p, tv, bt709, bt709, bt709` (before: `yuvj420p, pc, bt470bg, unknown, unknown`); a colour channel moves 0.56 of 255 at most; loudness -14.0 LUFS, the audio check prints PASS | a whole video; the per-video master scripts (`tools/master_<video>.sh`) are not touched |

After applying 1, 2 or 3: `GL=angle node tools/qa_golden.mjs` should print PASS, because nothing that is drawn changes.
It was NOT run by me.

## What each one is for

**1. The opening question is invisible to the checks.** `HookHeadline` sends no report to the probe, so
`tools/qa_text_size.py` never saw the most important words of a video, and `tools/qa_phone.py` has to read them off
the picture. In all three finished videos checked, the first line ends under the search icon (`top={150}` or `{168}`).
After the patch expect NEW rows on a draft whose opening question lies on a face, under the icons, or has capitals
under 54 px. That is the check seeing it for the first time. `TextScan` draws nothing: a normal render is unchanged.

**2. A caption line can run under the buttons.** The component fits a line to 860 px by an estimate (0.8 of the font
size for each letter). Real lines are 0.87 of the estimate on average, but lines of wide letters (W, K, M, O, H) reach
1.05 of it. Measured at rest on four finished videos (203 lines, `maxChars={11}`): 41 lines are wider than 760 px,
12 end right of x 894, 2 lose half a letter under the button column ("WOULD NOT BOW", right end x 930; "KNOW WHO TO",
x 925). For a new video: `<LampCaptions tl={tl} maxChars={9} fitWidth={760} />`.

The cutter and the fit formula over all 44 voiceovers in `src/data` (estimates, not renders):

| `maxChars` | `fitWidth` | captions | drawn smaller | capitals under 60 px | smallest capitals | widest line ends at |
|---|---|---|---|---|---|---|
| 12 (the default) | 860 (today) | 2,823 | 35 % | 126 (4.5 %) | 52 px | about x 914, up to x 940 for wide letters (the widest measured: x 930) |
| 11 | 860 | 3,039 | 31 % | 12 (0.4 %) | 52 px | the same |
| 8 | 860 | 3,950 | 3 % | 12 (0.3 %) | 52 px | x 882 for a caption of several words; single words of 9 letters or more (6 % of captions) as today |
| 9 | 760 | 3,597 | 21 % | 35 (1.0 %) | 46 px (one 14-letter word) | x 865, up to x 889 for wide letters |
| 11 | 760 | 3,039 | 34 % | 35 (1.2 %) | 46 px | the same |

Without the patch the nearest thing is `maxChars={8}`.

**3. The words standard has the old box.** `TEXT_SAFE` (44 px sides, top 8 %, right 15 % from y 864) and `MIN_CAP`
feed layouts of finished videos and are asserted by `tools/qa_words.ts`, so they cannot be changed in place without
moving finished videos. The patch adds the true box beside them:
`PHONE_SAFE = {left: 90, rightAbove: 990, top: 170, cornerX: 793, cornerY: 253, right: 870, buttonsFrom: 640, bottom: 1492}`,
`inPhoneSafe(box)`, `MIN_CAP_PHONE` (label 32, note 26, the rest as `MIN_CAP`) and
`PHONE_2026 = {mmPerPx: 0.0663, viewCm: 33}`. New kit code should use these.

**4. Two tools still hold the old three boxes.** The opening gate and the hook lab judge "is it under YouTube's own
things" with top 8 %, bottom 22 % and right 15 % below mid-height. With the patch they read the same six boxes as the
phone check and the review pack (the side cuts and the search and menu icons are new to them; the button column starts
at y 828, not 960).

**5. The master carries the wrong colour labels.** Every final so far is `yuvj420p`, full range, matrix `bt470bg`, with
no transfer and no primaries, so YouTube has to guess. The checklist step F2U (`phone_view.py --upload`) already
repairs it with one more encode. This patch puts the same tested chain into the master itself, which saves that encode.
If both are in use the upload step says "already carries the right labels" and copies nothing.

## Not in this pack, and why

- A row for `tools/qa_all.py`: the coordinator has already added it (`phone`, commit `43d6ece`).
- `--color-space=bt709` on the Remotion render (the labels would then be right at the source) and `grain={0}` for new
  Shorts: both need ONE test render first. Whoever renders next: `python tools/phone_view.py <render.mp4> --upload`
  must say "already carries the right labels", and `python tools/phone_view.py <clip> --grain` compares the two clips.
- A kit "phone mode" (layouts that use `PHONE_SAFE` by themselves): it changes what is drawn, so it needs renders and
  the golden check.
