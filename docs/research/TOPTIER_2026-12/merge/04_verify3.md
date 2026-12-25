**INSTALL AS APPROVED** (area 04, people, round 3; independent check, 2026-12-24)

The tool does what the report says, and no old verdict changed. Use `merge/04_APPROVED3.fix.txt` (one sentence was added to W02).
I changed nothing except this file and the approved file. No render, no probe run, no commit.

## 1. Re-run table

| Proof | Result |
|---|---|
| `node tools/qa_rig.mjs --self-test` | same: PASS, 80 of 80 |
| Old tool (from git) against the new one, on ALL 48 saved probes | same: 35 FAIL before and 35 now; all rows 213 before and 231 now |
| Rows that came in | same: 19 THUMB-OUT, nothing else |
| Rows that went out | same: one, BACK-VIEW on `NicholasVideo_people2` at 37.5 s. THUMB-OUT names the same hand |
| Nicholas, three probes | same: 31.0 s and 37.4 to 37.8 s, nothing else. The third probe is short and has only the first |
| Goliath, Cana, Daniel, Moment | same: none |
| Furnace 29.2 and 46.8 s · Forgive king 0.0 and 8.5 s · Baptism 2 and 4 rows · TouchTest 4 rows | same |
| POINT-FINGER on saved probes | same: none |
| LOOK lines | same: 29 over all probes, at most 6 for one video |
| `check_people_fixes.py --check round3.fix.txt` | same: PASS, 4 to apply, 0 do not fit |
| `npx tsc --noEmit` | 0 errors in the whole project |

I looked at Nicholas at 31.05 and 37.6 s: the reported hands are there. They are small in the picture.

## 2. Faults, worst first

**P1. The first section of the report is out of date.** It asks for a repair of the hands in the baptism video. The building session has
made it: `src/baptism/BaptismShotsB.tsx` line 194 now keeps the hands relaxed until the arm has risen. In the 22:36 draft the hands at
28.0 and 34.5 s hang with the thumbs toward the body. Nothing to pass on. Probe once more to confirm.

**P2. A back view drawn without its beard gives a false question.** `tools/qa_rig.mjs`, the LOOK WEARS lines. On the baptism probe it asks about
"beard full -> none" at 12.4 and 15.0 s. The likely reason is `src/baptism/BaptismCast.tsx` line 174, which draws a back view with
`beard: 'none'`. It is only a question and changes no result. W02 now says so. Better later: do not compare beards when one of the two is a back view.

**P3. POINT-FINGER has never met a real case.** It is proved on planted cases only. The report says so itself.

**P4. THUMB-OUT is a WARN, never a FAIL.** That is right for now: 4 of its 19 rows were not looked at as pictures (TouchTest), and the two in the
furnace need no repair.

No flood on finished videos: none on Goliath, Cana, Daniel and Moment, one hand each on two moments of Nicholas. No default changed. The
only new thing it writes is one more list (`cuts`) in its own JSON file. The part that can fail a run is untouched.

The nine work orders (`04_RIG_WORK_ORDERS.md`): I read them. Each keeps its new look behind a switch that is off, and asks for the golden check
before and after. They are plans; nothing was built. Do not start one while a video is being rendered.

## 3. Breaches

None found. In my first look, before 22:53, nothing was changed under `.claude/`, `CLAUDE.md`, `src/characters`, `src/engine`, finished video folders, `qa_all.py`, `checklist.py`
or `RULES_CURRENT.md`. (The changes there from 22:53 on carry the texts of areas 03 and 05: another session is installing them.)
The files changed match the report's list of five.

## 4. The staged blocks

| Block | Verdict | Why |
|---|---|---|
| W01 people card | SAFE | |
| W02 the table of rows | REWORD | one sentence added about the false beard question (P2) |
| W03 real-hands rule 5 | SAFE | agrees with the rule "Hands of a figure seen from behind" and with the owner's note on Nicholas v5 |
| W04 body-language check list | SAFE | |

None teaches a look that is off. None claims an effect on viewers.

`merge/04_APPROVED3.fix.txt`, in check mode: PASS, 4 to apply, 0 do not fit. The command still ends with an error code, and so does the helper's own
file: the old staged tree `04_skill_fixes/skills/` is out of step. Do not copy that tree. Name the approved file when you apply it.

## 5. Merge items (each old text still stands exactly once, checked after 22:55)

**`tools/qa_all.py`: APPLY.** In place of `re.match(r'^(BOARD-TILT|EMPTY-GRIP|BACK-VIEW hands):', l)]`:
```
re.match(r'^(BOARD-TILT|EMPTY-GRIP|BACK-VIEW hands):|^LOOK (WEARS|HELD)', l)]
```
It only fills the to-look list. It cannot turn a row into a FAIL.

**`tools/checklist.py`, step E2P: APPLY**, then `python tools/checklist.py --write-md`. In place of `every WARN of qa_rig (BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW) and qa_acting`:
```
every WARN of qa_rig (BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW, THUMB-OUT, POINT-FINGER), every LOOK line about a cut, and qa_acting
```

**`docs/RULES_CURRENT.md`: APPLY**, one new row directly under the row "Hands of a figure seen from behind":
```
| A hand that hangs | `palmUp` or `open` from the start of the gesture | **Relaxed (`{kind: 'relaxed', roll: 30}`), thumb toward the body, until the forearm has left the side.** Only then the open palm. `tools/qa_rig.mjs` measures it: row THUMB-OUT (owner, Nicholas v5) |
```

## 6. STILL WEAK

1. The two Nicholas v5 hands (31.0 and 37.5 s) are still in the finished video that is about to be uploaded.
2. The four TouchTest rows were not looked at as pictures, not by the helper and not by me.
3. THUMB-OUT is silent about hands under 24 px, hands with a thing in them, and arms half-way up.
4. Shoes are not in the probe, so no check follows them across cuts.
5. The LOOK lines do not know a thing that the scene draws beside the hand.
6. A PASS does not replace the look at full size.

## APPLIED (later the same night, at the coordinator's request)

The three merge items are in: `tools/qa_all.py` (the LOOK lines reach the to-look list), `tools/checklist.py` step E2P (then `--write-md`), `docs/RULES_CURRENT.md`
(the row "A hand that hangs", under "Hands of a figure seen from behind"). `qa_rig.mjs --self-test`: 80 of 80. `qa_all.py` still runs end to end, but it was not run with
`--comp` (that starts a probe), so the LOOK lines were not seen in its list. P2 (a false beard question for a back view) is not repaired: it was not on the list.
`04_skill_fixes/round3.fix.txt` still holds the helper's wording of W02. The installed text is the one in `merge/04_APPROVED3.fix.txt`.

### Files I changed or created tonight for area 04
```
tools/qa_all.py
tools/checklist.py
docs/BUILD_CHECKLIST.md
docs/RULES_CURRENT.md
docs/research/TOPTIER_2026-12/merge/04_verify3.md
docs/research/TOPTIER_2026-12/merge/04_APPROVED3.fix.txt
```
(The full list for both areas: `merge/01_verify3.md`.)
### Files the area 04 helper changed or created
```
tools/qa_rig.mjs
docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md
docs/research/TOPTIER_2026-12/04_ROUND3.md
docs/research/TOPTIER_2026-12/04_RIG_WORK_ORDERS.md
docs/research/TOPTIER_2026-12/04_skill_fixes/round3.fix.txt
```
