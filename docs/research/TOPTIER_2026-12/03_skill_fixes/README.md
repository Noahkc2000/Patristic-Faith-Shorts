# The prepared skill fixes (top-tier task 3)

Skills and commands are instructions for Claude. The session that wrote these fixes may not change them: only the owner's own
request for skill changes allows it. So every fix is PREPARED here as an exact replacement and checked against the live files.

## What is in this folder

| File | What it is | State on 2026-12-24 |
|---|---|---|
| `C_engage`, `E_engage`, `H_hooks`, `S_script`, `T_top_and_tail` `.fix.txt` | The first pass: 282 changes in 30 files | APPLIED by the coordinator session on the owner's request (commit `8948fc6`). A record now. The files hold the wording that was applied. |
| `HELD_BACK.txt` | Four first-pass changes that were NOT applied, each with its reason | A record. The tool does not read it. |
| `Z_pass2_leftovers.fix.txt` | The second pass: 38 changes in 18 files | APPLIED (checked 2026-12-24: 38 already in place, 0 to apply) |
| `round3.fix.txt` | The third round: over-claims about our own curves | PREPARED, NOT APPLIED |
| `00_BRIEF.md` | The winners table (W1 to W24) that every fix was written from | reference |

## Check and apply

```
python tools/apply_skill_fixes.py --check
```
reads only. Today it prints: 320 changes, 38 to apply, 282 already in place, 0 do not fit.

On the owner's own request for skill changes, and not before:
```
python tools/apply_skill_fixes.py --apply docs/research/TOPTIER_2026-12/03_skill_fixes/Z_pass2_leftovers.fix.txt
python tools/apply_skill_fixes.py --check
```
The check must then print 320 already in place. This was proved on a private copy of the 30 files (not on the real ones):
38 applied, then 320 in place and 0 that do not fit; applied a second time, nothing changed.

The tool never puts a change in twice. A change that is already in place is left alone. A bare `--apply` is refused:
the fix file must be named.

## What the second pass changes, in plain words

1. **The turn.** `variation-engine/references/DIMENSIONS.md` still gave thirteen turn positions from 55 to 88 % beside a note
   saying 60 to 75 %. The column goes. One sentence says: about 60 to 75 % in every structure, a planning default.
   `HOOK_TIMING.md` section 3 says the same. (`tools/plan_variation.py` already prints one band.)
2. **The frame-0 sound on the other channels.** The first pass made several sound lines in the swipe-stopper skill speak
   for the Christian channel only. The Jobs channel uses that skill too, and its own director asks for a sound on frame 0.
   Eleven lines now say what every other channel does, and point to the Jobs director's rule (`master-director`, section 2).
3. **Joseph's own first line was marked wrong.** `FIRST_2_SECONDS.md` showed "The man who raised Jesus never speaks." with a
   cross beside it, because its key word comes at 1.8 s. That is the real first line of our best video. Both crossed lines
   are now ticks: a gap word by 2.0 s is enough.
4. **Small numbers that still disagreed with the card.** The narrator's pace (157 words a minute, was "150 to 165") in two
   files · sentence length for the Christian channel (11 words, Scripture to 16) in two files · "motion and sound on frame 0"
   in the instant-question skill (twice) · three sounds under the hook in the three-way opener · "subscribe" banned only
   in the hook · two test predictions of "68 %" and "70 %" · the hook score's first-cut window (it now follows the hook
   length, as `tools/hook_scorecard.py` does) · "eyes on the viewer" in one series format · a sponsor "never in 0 to 3 s".
5. **Claims stated as facts.** "Share best", "argument videos sag past 45 s" and "the classic sag fix" are now marked as
   one video or as a guess.
6. **The old playbook.** `ENGAGEMENT_PLAYBOOK.md` stays whole, as the independent check decided. Its pointer at the top now
   lists every topic on which the card wins (it listed four of fifteen).

## What it leaves alone on purpose

- The three `#Shorts first` lines: the owner's rule of 2026-12-05 says #Shorts first, and three other files agree.
- The playbook's own lines: the file is the older process, kept whole; the pointer at its top carries the corrections.
- `HOOK_MASTER_SKILL.md`: the owner's own words are not rewritten. Six dated pointer lines beside them were added directly
  (that file is not under `.claude/`).
- Dated lessons and "was ..." notes: they describe the past as the past.
- About twenty borderline lines the sweep found (for example "one image post a week", "re-hooks every 60 to 90 s" for a
  long video). They are listed in `03_HANDOVER.md`, section "Second pass". None would change a script or an opening.
