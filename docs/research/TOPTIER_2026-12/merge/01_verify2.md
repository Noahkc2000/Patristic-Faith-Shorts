# Phone truth, second check (independent, 2026-12-24)

I tested the session's hand-over (`01_HANDOVER.md`) as a list of claims. I changed nothing in the project except this file.
No video was rendered, and the golden check was not run. "Trial copy" means a copy of the code in my scratch folder.

**Verdict: install it, after the 16 text edits below.** The final table is the same in the tool, the staged card, the staged
skill and patch 3. The places that disagree are older texts already in the project. No pointer and no patch needs holding.

## 1. Claims

| Claim | Checked how | Result |
|---|---|---|
| The final table (x 90 to 990; y 170; y 260; x 870 from y 640; y 1490; band 1190 to 1382; 760 px) | `phone_view.py --card`; read `geometry.py` and `cover_zones.json` | TRUE, one table |
| `phone_view.py --self-test`: 61 | ran it | 61 of 61 |
| `qa_phone.py --self-test`: 60 | ran it (309 s) | 60 of 60 |
| `qa_text_size.py` 12, `qa_ui_zone.py` 9 | ran both | 12 of 12, 9 of 9 |
| `check_phone_fixes.py --self-test`: 30 | ran it | 30, 0 failed |
| The staged card is in step; the installed one is not | `--card` | TRUE for both |
| GEOMETRY.md and its drawing follow the tool | made the table and the drawing again and compared | the same |
| 24 pointers in 13 files fit | the session's own checker; I also applied all 24 in a trial copy | TRUE, each fits once |
| The shared `apply_skill_fixes.py` accepts the pointer file | ran `--check` | **FALSE: 20 of 24 refused** (section 4) |
| The five patches apply | `git apply --check` on the tree; `git apply` in a trial copy | TRUE, all five |
| Patch 3 only adds `PHONE_SAFE` | read it, ran the words check with it | TRUE for the kit's old numbers. It adds three more names too (section 5) |
| With the patches: words check 132, opening gate 19, hook lab 24 | ran them in a trial copy | 132 (118 today), 19, 24, 0 failed |
| Colour moves about 0.56 of 255 with patch 5 | mastered two seconds of the furnace with the patched script | 0.55 at most on the one frame compared |
| The master script does not work on this PC today | ran the old one on a test clip | TRUE: it stops, because `python3` is a dead shortcut |
| 60 px capital = 4.0 mm on a 6.1 inch iPhone | `--mm 60` | 3.98 mm |
| Three finished videos fail the check; 21 planted faults caught | read the session's logs only | logs agree (2, 7 and 10 to fix; 8 + 5 + 8 caught). NOT RUN by me |
| Golden check, the outside web measurements, the owner's own phone | nothing | NOT VERIFIED |

**The pictures.** I opened the owner's picture (three opening questions) and two mock pictures at full size.
- The drawn shapes match the 6.1 inch iPhone numbers: 49 px cut each side, icons right of x 805 and above y 241, the title block from about y 1534.
- The claim on the owner's picture is true: the end of each first line lies under the search icon.
- The "WOULD NOT BOW" caption touches the comment button and the left edge. That is a real fault.
- The mock called "worst" is the busiest view on the 5.4, 6.1 and 6.9 inch phones. It does NOT show the table's worst case
  (buttons from y 649, title from y 1337). Those come from the 4.7 inch SE, which was never measured.

## 2. Against the owner's rules in CLAUDE.md

- **Place: stricter or equal.** Sides 90 (was 44), top 170 and 260 (was 154), buttons x 870 from y 640 (was 918 from 864),
  bottom 1490 (was 1498). The caption band is unchanged.
- **LOOSER, one point: capital size.** The staged skill says "caption 48 px capitals or more". The owner's rule is 60 for a
  caption and 34 for a verse. The card adds "keep the kit's", but a hurried reader will take 48. Edits A1 to A3 fix it.
- **Looser only on paper:** above y 640 words may go to x 990. The older line says right 15 % at any height. The owner's later
  rule says "below mid-height" and already allowed x 1036 there. No change needed.
- **The skill bends its own rule once.** It says to centre a verse card at y 505. The card's text can then reach x 912 below
  y 640, where the rule says 870. Only the worst case loses anything. Edit A4 says so.

## 3. EDITS FOR THE COORDINATOR

I checked by script that every old text below is in its file exactly once today. Line numbers are today's.

**A1 (before the copy). `docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/SKILL.md` line 17**

old:
```
caption 48 px capitals or more, label 32, note 26;
```
new:
```
captions and key words 60 px capitals (the kit's floor; the eye alone needs 48), headline 54, verse 34, label 32, note 26;
```

**A2 (before the copy). `docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/PHONE_CARD.md` line 30**

old:
```
| 48 px or more (the kit asks 54 to 60: keep that) |
```
new:
```
| **caption and key word 60, headline 54** (the kit's floors; the eye alone needs 48) |
```

**A3 (before the copy). `docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/PHONE_CARD.md` line 31**

old:
```
| label, verse text | 26 px | 32 px or more |
```
new:
```
| label, verse text | 26 px | label 32 px or more, verse 34 or more |
```

**A4 (before the copy). `docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/SKILL.md` line 128**

old:
```
  above, and its top edge clears the icons.
```
new:
```
  above, and its top edge clears the icons. Below y 640 the card's lines can still reach x 912: that costs nothing on the
  5.4 to 6.9 inch iPhones, only in the worst case (an SE, one more button). Keep the lower lines short if you can.
```

**B1. `docs/research/TOPTIER_2026-12/01_skill_fixes/P_pointers.fix.txt` line 35**

old:
```
REPLACED 2026-12-24 for the three YouTube rows of this map (the top bar, the bottom UI and the right 15 %): the app's real
shapes and the numbers to build to are on phone-screen/PHONE_CARD.md "1. WHERE". The action band, the caption band and the eye
heights stand.
```
new:
```
REPLACED 2026-12-24 for two YouTube rows of this map (the top bar and the right 15 %): the app's real shapes and the
numbers to build to are on phone-screen/PHONE_CARD.md "1. WHERE". The bottom UI row (the bottom 22 %), the action band,
the caption band and the eye heights stand.
```

**C1. `docs/RULES_CURRENT.md` line 22**

old:
```
**action y 20–58 %, captions y 62–72 %, nothing important in the bottom 22 % or right 15 %** (viral-polish 12-08)
```
new:
```
**action y 20–58 %, captions y 62–72 %, nothing important in the bottom 22 %** (viral-polish 12-08). The right side, the top and the sides: REPLACED 2026-12-24 by the rows "Words near the sides" to "Caption band" below (skill phone-screen)
```

**C2. `docs/RULES_CURRENT.md` line 126**

old:
```
**stays: nothing below y 1492.** Give the Short a one-line title;
```
new:
```
**stays: nothing important below y 1490.** Give the Short a one-line title;
```

**C3. `docs/RULES_CURRENT.md` line 127**

old:
```
**stays, but a centred line is 660 px wide at most**
```
new:
```
**stays; a caption line is 760 px wide at most** (the block is centred on x 490, so it ends at x 870): `maxChars={8}` on `LampCaptions`. Any other line, centred on x 540 below y 640, is 660 px at most
```

**C4. `docs/RULES_CURRENT.md` line 129**

old:
```
**label 32, note 26** when building; the kit's own floors stay until `WordsStd.ts` is changed
```
new:
```
**label 32, note 26** when building (they assume the phone is 30 to 36 cm from the eye); the kit's other floors stay (caption 60, headline 54, verse 34)
```

**C5. `tools/checklist.py` line 101**

old:
```
the shapes are a model of the app;
```
new:
```
the shapes are set from two published measurements of the app on a 6.3 inch iPhone (October 2026), other sizes are worked out;
```

**C6. `docs/proposals/CLAUDE_BLOCK_2026-12-24.md` line 22**

old:
```
the button column reaches further in and starts higher than our old rule.
```
new:
```
a back arrow can sit at the top left, the button column reaches further in than our old rule.
```

**C7. `docs/proposals/CLAUDE_BLOCK_2026-12-24.md` line 23**

old:
```
nothing below y 1492; a centred caption line 660 px wide at most;
```
new:
```
nothing important below y 1490; a caption line 760 px wide at most;
```

**C8. `docs/proposals/CLAUDE_BLOCK_2026-12-24.md` line 41**

old:
```
The phone shapes are a
#   model, never checked on the owner's own phone.
```
new:
```
The phone shapes are
#   set from two published measurements on a 6.3 inch iPhone, other sizes worked out; never checked on the owner's own phone.
```

**C9. `docs/proposals/short_claude/CLAUDE.short.md` line 121**

old:
```
two icons cover the top right corner, and the buttons start
  higher than the old rule.
```
new:
```
two icons cover the top right corner, a back arrow can sit at the top
  left, and the buttons reach further in than the old rule.
```

**C10. `docs/proposals/short_claude/CLAUDE.short.md` line 123**

old:
```
  nothing below y 1492; the caption band 62 to 72 % stays.
```
new:
```
  nothing important below y 1490; a caption line 760 px wide at most; the caption band 62 to 72 % stays.
```

**C11. `docs/proposals/short_claude/CLAUDE.short.md` line 60**

old:
```
nothing important in the bottom 22 % or the right 15 %.
```
new:
```
nothing important in the bottom 22 % or under the buttons (Phone truth, below).
```

Notes:
- After C5 run `python tools/checklist.py --write-md`. It writes the same words into `docs/BUILD_CHECKLIST.md` line 69. Neither
  file has a wrong number.
- If C3 is applied together with patch 2, `maxChars={9} fitWidth={760}` is also allowed. About 1 % of captions then get capitals
  under the owner's 60 px (the session's own count).
- The hand-over's CLAUDE.md block (line 296) says "caption 48 px (keep the kit's 60)". If you use that block, write "caption 60 px".
- `.claude/skills/apostolic-shorts/LESSONS.md` lines 1982 to 1984 are corrected by pointer P22. Line 449 ("above 1498") is 8 px
  out and has no pointer: leave it.
- The installed `.claude/skills/phone-screen/` is the first version (1492, 660, 250, "from y 755"). Copy the staged folder over it.
- Do not paste from `merge/01_verify.md` block (c), items 3 to 5. It has the old numbers.

## 4. POINTERS

I read all 24 with the lines around them.

| Block | Judgement |
|---|---|
| P01, P02, P03 | SAFE |
| **P04** | **REWORD** (edit B1): it calls the bottom row replaced, but the owner's bottom 22 % stays |
| P05 to P21 | SAFE |
| P22 | SAFE (lands in the middle of a sentence; clumsy, but right) |
| P23, P24 | SAFE |

- HOLD: none. Total: 23 safe, 1 to reword.
- With P04 reworded the session's rules still pass (24 blocks, no faults).
- P02 and P21 name sections that exist only in the staged skill. Copy the skill first.
- **`python tools/apply_skill_fixes.py --check docs/research/TOPTIER_2026-12/01_skill_fixes/P_pointers.fix.txt` FAILS (exit 1).**
  It takes P11, P14, P23 and P24. It refuses the other 20 as "not a file this fix set may touch". They are in viral-polish, shot-design,
  creative-visuals, frame-critic and apostolic-shorts (SKILL.md and LESSONS.md).
- The session's own checker passes because it swaps in its own list of allowed files: seven named skills and
  `HOOK_MASTER_SKILL.md`. It cannot touch hooks, settings or CLAUDE.md. Using it is a choice you make knowingly.

## 5. PATCHES

Folder: `docs/research/TOPTIER_2026-12/01_patches/`. All five: **APPLY**. Use `git apply`; the plain `patch` program fails on
this PC's line endings.

| Patch | Files | Can it change a finished video's picture? |
|---|---|---|
| 1 `1_hook_headline_reports.diff` | `src/engine/HookHeadline.tsx` | No, from reading it: it adds labels the checks can read and no style. 12 video folders use this file, so run the golden check |
| 2 `2_caption_fit_width.diff` | `src/components/Captions.tsx`, `src/engine/words/WordsKit.tsx` | No: a new setting, off by default; the default width stays 860 |
| 3 `3_words_standard_phone.diff` | `src/engine/words/WordsStd.ts`, `tools/qa_words.ts` | No. Adds `PHONE_SAFE`, `PHONE_2026`, `inPhoneSafe`, `MIN_CAP_PHONE` and 14 checks. `TEXT_SAFE` and `MIN_CAP` are untouched |
| 4 `4_opening_gate_and_hook_lab_zones.diff` | `tools/qa_opening.py`, `tools/hook_lab.py` | No picture code. The three saved opening boxes (Goliath, furnace, Nicholas) still pass the zone test |
| 5 `5_master_colour_labels.diff` | `tools/master_polish.sh`, `tools/finish_video.sh` | Not a file that exists. A NEW master, or an old video mastered again, moves by about half a step of 255 |

- **Patch 5 also reaches the 3D channel**, because `tools/x3d_master.sh` calls `master_polish.sh`. The owner's rule says a shared
  tool's default does not change. I still say apply: the old script cannot run on this PC, and the colour step is too small to see. Tell him in one line.
- Type check of the patched trial copy: no error in any patched file. It showed 8 errors in other files; at least 4 are files I
  did not copy. Run the real type check after applying.

## 6. INSTALL COMMANDS (in this order, from the project folder, Git Bash)

```
export PYTHONUTF8=1
T=docs/research/TOPTIER_2026-12
# 1. make edits A1 to A4 and B1 by hand, then copy the skill
cp -r $T/01_skill_text/phone-screen/. .claude/skills/phone-screen/
python tools/phone_view.py --card                      # both cards must say IN STEP
# 2. pointers
python $T/01_skill_fixes/check_phone_fixes.py --check  # 24 to apply, 0 do not fit
python $T/01_skill_fixes/check_phone_fixes.py --apply P_pointers.fix.txt
python $T/01_skill_fixes/check_phone_fixes.py --check  # 0 to apply, 24 in place
# 3. make edits C1 to C11 by hand
python tools/checklist.py --write-md
# 4. patches
for p in 3_words_standard_phone 1_hook_headline_reports 2_caption_fit_width 4_opening_gate_and_hook_lab_zones 5_master_colour_labels; do
  git apply --check $T/01_patches/$p.diff && git apply $T/01_patches/$p.diff || { echo "STOP at $p"; break; }
done
npx tsx tools/qa_words.ts                              # 132 checks
python tools/qa_opening.py --self-test                 # 19
python tools/qa_hook_lab.py                            # 24
npx tsc --noEmit
GL=angle node tools/qa_golden.mjs                      # must print PASS (patches 1, 2 and 3 touch shared files)
```

Before step 4, make sure no render is running. The people session has uncommitted work in `src/Root.tsx`,
`src/characters/Person.tsx` and `src/engine/Lampstand.tsx`. No patch touches those files, but the golden check will test them too.

## 7. STILL WEAK

1. The shapes rest on two published measurements of one phone size (6.3 inch). The rest is worked out. The owner's own phone was
   never checked. One screenshot from him would settle it.
2. The strictest numbers (x 870 from y 640) come from the SE and from added buttons, none of them measured. They are careful, not proven.
3. Sizes 32 and 26 assume the phone is 30 to 36 cm from the eye. Nobody has measured that for Shorts.
4. A caption line is held to 760 px only if the video sets `maxChars={8}`. The kit's default is still 12, so a forgotten setting
   gives the old wide line. The phone check catches it on the draft.
5. `HookHeadline` has no guard. A video that passes `top={150}` still puts its question under the icons until the check runs.
6. The app changes. The table is dated 2026-12-24 and must be measured again when YouTube moves things.
7. Nothing here is shown to raise views.
