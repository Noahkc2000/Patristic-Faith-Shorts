**NO LONGER WAITING (2026-12-24).** The owner switched on the short `CLAUDE.md`, whose section E says all seven points, and the correction lines below are at the end of `docs/rules/CORRECTIONS_LOG.md`. Nothing on this page is to be added anywhere. Kept as the record.

# The block for CLAUDE.md that waits for the owner's "yes, add it" (2026-12-24)

Auto mode does not let a chat edit `CLAUDE.md` unless the owner asks for that edit himself. One try was made and refused.
Until it is in, the same rules are reachable through the skills (their descriptions say when to load them), the build
checklist (`python tools/checklist.py <video>`), the final gate (`tools/qa_all.py`) and `docs/RULES_CURRENT.md`.

**Where it goes:** directly above the line that starts `# ★★ DIRECTOR'S EYE + OBJECT TRUTH`. Then add the four log
lines at the end of the "Corrections log" list, above the `* [YYYY-MM-DD] [the rule]` line.

```
# ★★★ TOP-TIER UPGRADE (owner 2026-12-24: "refine all my skills and add everything that would incredibly improve my videos ...
#   Improve EVERYTHING"): seven things every chat now does. Which older rule each one beats: `docs/RULES_CURRENT.md`, section
#   "Added 2026-12-24". The research, the five hand-overs and an independent check of each: docs/research/TOPTIER_2026-12/ (merge/).
#   (1) HIS NOTES: load skill `owner-brief` FIRST when a message has notes or more than one ask. `python tools/asks.py new <video>
#   --note <file> --final <mp4>` numbers every ask and cuts a strip of frames at each time he names; LOOK, measure before choosing a
#   cause, look for the same fault elsewhere, do not do more than he asked; `asks.py check` must PASS; the reply follows `asks.py say`.
#   Decide, do it, report the choice: no questions in the middle of work.
#   (2) FRESH EYES before he sees a draft (skill `fresh-eyes`, /fresh-eyes): `python tools/review_pack.py build <mp4> --name <video>
#   --tag <vN> --probe out/qa/<Comp>_probe.json`, five blind reviewers in one message, `merge`, a verdict on every shared or "must"
#   finding after LOOKING, `check` PASS. On Nicholas they found 12 of the 15 faults he had to name himself.
#   (3) PHONE TRUTH (skill `phone-screen`, one page PHONE_CARD.md): tall iPhones CUT about 50 px off each side, two icons cover the
#   top right corner, a back arrow can sit at the top left, the button column reaches further in than our old rule. Words between x 90 and 990; words at
#   the top start at y 260 or lower; left of x 870 from y 640 down; nothing important below y 1490; a caption line 760 px wide at most;
#   the caption band 62 to 72 % stays. Every draft: `python tools/qa_phone.py <mp4> --probe out/qa/<Comp>_probe.json --name <video>`
#   and LOOK at its crops. Before upload: `python tools/phone_view.py <final.mp4> --upload` and upload that copy.
#   (4) THUMBNAIL LAB (skill `thumbnail-lab`): `python tools/thumb_lab.py <final.mp4> --name <video> --probe ...` watches the FINISHED
#   video and offers six moments with words; choose BY EYE; draw the pick from scene code, never a blown-up frame;
#   `thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` must print PASS. The swipe feed shows NO thumbnail.
#   (5) ANY TIME PERIOD: `python tools/era_card.py find "<story or year>"`, then `show <id>` and `traps <id>` (18 cards, Abraham to
#   today, src/lore/eras; every line A, B or C); write `ERA: <id>` in docs/<video>/cards.md. `python tools/ref_board.py "<thing>"
#   --era <id>` shows real objects: LOOK, a board can hold a wrong picture. Decide in the order of the World Card (skill
#   scene-detail `references/WORLD_CARD.md`): period, place and hour, light, camera, things.
#   (6) PEOPLE: on every draft walk the People Card (skill animation-physics `references/PEOPLE_CARD.md`); `qa_rig.mjs` also warns
#   BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW (look first: some are false alarms; a hand that HANGS keeps its thumb toward the
#   body). Twelve looks are built and OFF until his yes: `docs/decisions/PENDING_SWITCHES.md`.
#   (7) SCRIPT AND HOOK: one page with every number that wins, `docs/ideas/SCRIPT_AND_HOOK_CARD.md`; a prediction before every
#   build (`python tools/predict_log.py add ...`); `python tools/qa_firstcut.py` on every draft (the first cut keeps the person we
#   opened on). The plain guess for any video is 57 to 70 % stayed to watch; never promise a percent.
#   ON THIS PC: call `python`, never `python3` (a dead shortcut). So the three hooks do NOT run here until
#   `docs/proposals/HOOKS_FIX.md` is applied: load the skills and run `python tools/qa_all.py` by hand.
#   HONEST LIMITS: none of this is proven to hold a viewer; only an upload with its numbers can show that. The phone shapes are
#   set from two published measurements on a 6.3 inch iPhone, other sizes worked out; never checked on the owner's own phone. A short version of this file waits for his yes: docs/proposals/short_claude/.
```

## The corrections-log lines

The four lines are in `docs/research/TOPTIER_2026-12/merge/CLAUDE_BLOCKS.md` (thumbnail lab, people, any time period) and
`merge/03_verify.md` (hold the viewer). One more, for the two skills the coordinator built:

```
* [2026-12-24] HIS NOTES + FRESH EYES (owner: "refine all my skills ... in the way you gather and generate all things i request"): asks in a long note were lost or done twice, and every draft was only ever looked at by its maker, who knows what it is meant to show. Each ask now gets a number, a strip of frames and a proof (skill owner-brief, tools/asks.py), and five reviewers who have seen nothing else look at every draft (skill fresh-eyes, tools/review_pack.py; 12 of the 15 faults the owner named on Nicholas were found blind, and six more that he only named in later rounds). Learned: a score that matches key words must be read by hand (it claimed 11 of 11; the truth was 9); reviewers cannot judge motion, sound or truth; six top-model sessions at once used the whole allowance in 35 minutes; on this PC `python3` is a dead shortcut, so the three hooks had never run.
```

## Also, a correction to an older line

It corrects line 1528 of `CLAUDE.md` (corrections log, "[2026-12-23] NICHOLAS v3", rule (1)), which says to mirror "every hand in view" of a
figure drawn from behind. The old line stays; this one goes at the end of the corrections log:

```
* [2026-12-24] WHICH HAND OF A BACK VIEW IS MIRRORED (corrects rule (1) of NICHOLAS v3, 2026-12-23): `trueHand {mirror: true}` goes only on a hand that REACHES, HOLDS or is LAID on something. A hand that HANGS is never mirrored: its thumb is toward the body as drawn, from the front and from behind (owner, Nicholas v5). Look at both thumbs at full size on every back view.
```
