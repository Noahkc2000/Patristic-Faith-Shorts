# 01 skill fixes: the phone skill, ready to install, and pointers on the older zone rules

Top-tier task 1 (phone truth), 2026-12-24. For the coordinator.

This side session may not write under `.claude/` (the app's auto mode refused it once, and it was not tried again).
So two things wait here, checked and ready:

1. **The phone skill itself**, as whole files, in `../01_skill_text/phone-screen/`. It is written from the FINAL TABLE
   (2026-12-24 09:13 PST). The installed skill in `.claude/skills/phone-screen/` is older: it still has the first
   numbers (bottom 1492, top row 255 / 253 / x 793, "a corner label goes LEFT").
2. **Pointers** for 24 older lines in 13 files that still teach "top 8 %, bottom 22 %, right 15 %", `P_pointers.fix.txt`.
   Each old line keeps every word. A dated pointer is put in front of it.

## Check

```
python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --check
```

It prints four things:

| Line | What it means |
|---|---|
| `SKILL FIXES: PASS  24 changes ... 24 to apply` | every pointer fits its file exactly once (the shared tool `tools/apply_skill_fixes.py`) |
| `POINTERS: PASS` | each pointer is the old line with ONE insertion, has a date, names the phone skill, and has no number in it |
| `STAGED SKILL, its card against the table: IN STEP` | the staged phone card carries the numbers of the table. If it says OUT OF STEP the check fails: do not install |
| `INSTALLED SKILL ...: TO DO, 6 of 6 files are older` | not a failure. It is the work that is left, and it becomes `IN STEP` after the copy |

`--list` prints one line per pointer. `--self-test` runs 30 checks, among them: the real pointers are applied to a
COPY of the live files in a temp folder, twice, and nothing is put in twice and no old line is lost.

## Install (the coordinator, or the owner asks for it)

1. Copy the staged skill over the installed one (six files, the same folder layout):

   ```
   cp -r docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/. .claude/skills/phone-screen/
   ```

2. Put the pointers in:

   ```
   python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --apply P_pointers.fix.txt
   ```

3. Check again. It should now say `0 to apply, 24 already in place` and `INSTALLED SKILL ...: IN STEP`.
   Then `python tools/phone_view.py --card` says IN STEP for both cards.

## What the pointers say, and why none has a number

A pointer reads like this: `REPLACED 2026-12-24 for the right side and the top (see phone-screen/PHONE_CARD.md
"1. WHERE"): nothing in the bottom 22 % or right 15 %`.

- `REPLACED` = the phone card wins for the part that is named. The bottom 22 % stays (the true line is 8 px from it).
- `SEE ALSO` = the old line still holds and the phone skill adds to it.
- No pointer carries a frame number. The numbers live in ONE place, the phone card, and
  `python tools/phone_view.py --card` checks that card against the table. So when the table changes (the owner's
  own screenshot, or a new version of the app) there is one page to change and 24 pointers that are still right.
  The check refuses a pointer with a number in it.

The 13 files: viral-polish `SKILL.md` (the rule itself, section 3); shot-design `VERTICAL_COMPOSITION.md`,
`CAMERA_DOCTRINE.md`, `VISUAL_STORYTELLING.md`; creative-visuals `SKILL.md` and `CHECKLIST.md`; frame-critic
`OWNER_EYE_CHECKLIST.md`; swipe-stopper `FIRST_2_DEVICES.md` (frame-0 question 5: the one that let three opening
questions sit under the search icon); apostolic-shorts `SKILL.md`, `HOOKS.md`, `LESSONS.md` (eight lines);
scholar-script `FACT_ILLUSTRATION.md`; `HOOK_MASTER_SKILL.md`.

One pointer is a correction of a line written this morning from my first numbers: `LESSONS.md` says "the button
column starts higher". On the iPhones as measured it starts LOWER than the old rule said and reaches further in;
only the worst case starts higher.

## Not in this folder

- `CLAUDE.md` and `docs/RULES_CURRENT.md`: the coordinator's files. The exact lines are in `../01_HANDOVER.md`.
- Numbers in CODE (`TEXT_SAFE` in the words standard, `ZONE` in `ViewerFocus.tsx`, `ZONES` in the opening gate, the
  hook lab's boxes): ready diffs in `../01_patches/`.
- Lines that only say "YouTube's cover zones" or "safe zones" with no number: they are right as they stand.
- Size floors (label 30, note 22): the words standard has not changed, so no line is marked. The proposal
  (32 and 26) is in the hand-over, with how sure it is.
