# Area 04, people: round three (2026-12-24, night)

## First: something for the video being built tonight (Baptism)

I may not touch that folder, so this is for whoever builds it.
The new check found it on the saved probe of 21:56. I looked at the frames 690, 840 and 1035, and it is there.

- **What.** Jesus stands with his arms hanging, but his open palms are turned to the viewer and his thumbs point outward. It lasts from 22.4 to 29.4 s (left of the picture) and from 33.4 to 35.0 s (the last shot). The owner corrected exactly this on Nicholas v5: on a hanging hand the thumb faces the body.
- **Where.** `src/baptism/BaptismShotsB.tsx` line 194, `HandsUp`. It gives both hands `palmUp` from the start, while the arms stay low even at the end of the move (left hand at `[-136, -250]`).
- **Two ways out, neither tried.** (a) Keep the hands at rest: `trueHand: {l: HANG, r: HANG}`. (b) Make it a true gesture: raise the forearms clearly (the shot at line 166 has the hands at about `-336` and is not flagged), and change from `HANG` to `palmUp` only when the hand has left the side. Line 324 already changes over that way.
- The code file was saved at 22:12, after that probe. Line 194 was still the same when I read it. Probe again after a fix.
- **Small, can stay.** 4.2 to 4.5 s, "Jesus has no sins": the open hands start low and rise. The palms are the point of that line.

## 1. What was done, with proof

**The rig audit reads the drawn thumb (`tools/qa_rig.mjs`).** New row THUMB-OUT: a hand that hangs, with nothing in it, has its thumb away from the body. It measures the thumb in the picture. So it works from the front and from behind, and on old probes too.

- `node tools/qa_rig.mjs --self-test` prints `SELF-TEST: PASS, 80 of 80 cases` (54 before; 26 new, both ways).
- I ran the old and the new tool on all 48 saved probe files. No FAIL was added or lost (35 and 35). All rows: 213 before, 231 now.
- 19 THUMB-OUT rows came in. One BACK-VIEW row went out: Nicholas 37.5 s, the same fault, now said by THUMB-OUT.
- Every other row is the same as before.

| Probe | THUMB-OUT rows | Looked at |
|---|---|---|
| Nicholas v5 (three probes of one video) | 31.0 s and 37.5 s, nothing else | both true: the two known faults |
| Goliath, Cana, Daniel, Moment | none | |
| The furnace v4 | 29.2 s and 46.8 s, 0.2 s each, on one of two probes | hands in passing. The second is hidden behind the fire. Nothing to fix |
| Forgive, the king rebuild (a proof clip) | 0.0 s and 8.5 s | both true |
| Baptism (two probes) | 2 rows and 4 rows | true, see above |
| `TouchTest` pages 2 and 4 | 4 rows | not looked at as pictures. The code explains them: work order 2 |

**New row POINT-FINGER.** A pointing hand with folded fingers on both sides of the raised one can be taken for the middle finger. No saved probe has it. It is proved on planted cases only.

**New LOOK lines about cuts.** Under the counts the tool now asks about a person who wears something else after a cut, or whose hands are suddenly empty. They are questions and change no result. 29 lines over all 48 probes, at most six for one video.
On Goliath at 19.1 s it asks about David's staff and bundle, which the owner once missed. In today's video they lie beside him. So that answer is "in sight".

**The people card names all of this** (`04_PEOPLE_CARD.md`, the row of the rig audit).

**Nine work orders for the shared rig** (`04_RIG_WORK_ORDERS.md`): file, line, switch name, test comp, golden step. Two things turned up while reading the code:

- The mouth setting `minHold` does nothing for the smooth mouth, which is the default. It only works for the stepped one.
- The listener already takes over the speaker's feeling. Only the head move is missing.

**One mistake of mine, caught.** I first let BACK-VIEW skip a reaching hand when its thumb looked right. A count over all probes showed that the thumb side cannot tell a left from a right hand once the palm faces us (1,324 against 1,226). I took that out. The rule for reaching hands is the reviewed one.

**Limits.**

- THUMB-OUT needs the true hands. It says nothing about a hand under 24 px, a hand with a thing in it, or an arm that is half-way up.
- The LOOK lines follow a person by seed and skin (clothes) or seed and robe (things held). They cannot see shoes. A thing the scene draws beside the hand is unknown to them.
- A `PASS` still does not replace the look at full size.

## 2. What was skipped, and why

- **Every change in `src/characters` and `src/engine`.** Not allowed tonight. Written as work orders.
- **The two Nicholas v5 hands.** A finished video. They are only reported.
- **A warning for a hand typed as a mirror pair, and for a beard without `beardRear`,** in `.claude/hooks/code_check.py`. I may not edit there. The proposal stays in the handover, section 3 (e) 2.
- **A shoe check.** The probe does not record shoes. Work order 4.
- **Later-period clothes, the listener's head, the mouth, the kneeling cloth.** No planned video needs them yet.
- **QA sheets as written plans.** Every work order names an existing test comp, so no new sheet is needed. Order 3 needs one new page.
- **Watching the new looks move.** That needs renders.
- **The older fix files.** `check_people_fixes.py --check` over the whole folder prints FAIL. 22 of the 23 waiting blocks were put in by the coordinator, some in other words, so the old files no longer fit. They are a record now. Do not apply them again.

## 3. Every file created or changed

tools/qa_rig.mjs
docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md
docs/research/TOPTIER_2026-12/04_skill_fixes/round3.fix.txt
docs/research/TOPTIER_2026-12/04_RIG_WORK_ORDERS.md
docs/research/TOPTIER_2026-12/04_ROUND3.md

## 4. Staged skill blocks

File: `docs/research/TOPTIER_2026-12/04_skill_fixes/round3.fix.txt`. Not applied.
`python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check docs/research/TOPTIER_2026-12/04_skill_fixes/round3.fix.txt`
prints `SKILL FIXES: PASS  4 changes in 4 files from 1 fix file(s): 4 to apply, 0 already in place; 0 do not fit`.
Name this one file when you check or apply. Together with the old files two of the four do not fit.

- W01, animation-physics `references/PEOPLE_CARD.md`: the card names the two new rows and the LOOK lines.
- W02, animation-physics `SKILL.md`: the table of rows gains THUMB-OUT and POINT-FINGER, and a line about cuts.
- W03, real-hands `SKILL.md`, rule 5: a rising arm keeps the relaxed hand until the forearm has left the side.
- W04, body-language `SKILL.md`: the check list names the new rows.

## 5. Merge items for the shared files (each old text is there exactly once)

**`tools/qa_all.py`**, so that the questions about cuts reach the to-look list.

Old:
```
re.match(r'^(BOARD-TILT|EMPTY-GRIP|BACK-VIEW hands):', l)]
```
New:
```
re.match(r'^(BOARD-TILT|EMPTY-GRIP|BACK-VIEW hands):|^LOOK (WEARS|HELD)', l)]
```

**`tools/checklist.py`**, step E2P. Afterwards run `python tools/checklist.py --write-md`.

Old:
```
every WARN of qa_rig (BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW) and qa_acting
```
New:
```
every WARN of qa_rig (BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW, THUMB-OUT, POINT-FINGER), every LOOK line about a cut, and qa_acting
```

**`docs/RULES_CURRENT.md`**, one new row directly under "Hands of a figure seen from behind":
```
| A hand that hangs | `palmUp` or `open` from the start of the gesture | **Relaxed (`{kind: 'relaxed', roll: 30}`), thumb toward the body, until the forearm has left the side.** Only then the open palm. `tools/qa_rig.mjs` measures it: row THUMB-OUT (owner, Nicholas v5) |
```
