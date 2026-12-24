# Check of task 4 (people), before merge

Checked 2026-12-24, 07:02 to 07:10 PST, by a reader who did not build it. No render, no bundle, no golden run, no commit.
The people session was still working: at 07:06 it added `04_skill_fixes/skills/` (the same 128 changes as whole files), commit `5f2232e`.

## (a) Claims

| Claim | What I ran | Result | Verdict |
|---|---|---|---|
| Ten commits (8865873 5633ad5 5754a09 16c6e87 e8ebf2b a391301 dd90783 ab7414a cd34818 2bebfd9) | `git cat-file`, `git branch --contains` | all exist, all on main | VERIFIED |
| Nothing left uncommitted | `git status`, `git diff --stat` on Person.tsx, Lampstand.tsx, RestAttitudes, tools | empty (07:02). Person.tsx has no uncommitted change. The two modified files in the tree (LICENSES_polyhaven, package-lock) are not this task's | VERIFIED |
| Types | `npx tsc --noEmit -p .` | exit 0 | VERIFIED |
| Rig audit self-test 36 | `node tools/qa_rig.mjs --self-test` | 36 of 36 | VERIFIED |
| Acting self-test 17 | `python tools/qa_acting.py --self-test` | 17 of 17 | VERIFIED |
| Decision page self-test | `python docs/decisions/make_decision_sheets.py --self-test` | PASS | VERIFIED |
| 128 skill changes fit | `check_people_fixes.py --check`, then a real apply on a COPY outside the repo | 128 in 23 files, 0 problems; +521 / -99 lines | VERIFIED |
| Golden PASS five times, the last on the final rig (85 identical, 0 changed, 2 skipped) | looked for a log | NO log was kept. `out/qa/golden_new` was last touched 03:33, after the last rig edit (03:19), with no failure picture from that day: this fits a pass, it does not prove one. Last saved PASS: `out/nicholas/golden6.log`, Dec 23 | **NOT VERIFIED** |
| No default drawing changed | read the whole diff of Person.tsx and Lampstand.tsx | see below | VERIFIED by reading |
| A5 mirror arms: Goliath 6, Nicholas 36, Cana 55, furnace 73 % | `qa_acting.py` on the probes in `out/qa` | 6, 36, 55, 73 (the furnace gives 76 on its newer, coarser probe) | VERIFIED |
| A6 eyes on the lens: Nicholas 15, furnace 28 % | same | 15, 28 | VERIFIED |
| "The father's hanging hand shows its thumb on the OUTER side" (diagnosis line 114) | full-size crop, Nicholas v5, 31.0 s | the hand the check flags has its thumb on the INNER side. The outer thumb is on his other hand, the one that already has `mirror` | **WRONG as written** |
| Audit unchanged on 32 of 42 old probes; "45 % of corrections are about people" | not run | | NOT CHECKED |

**Default paths.** Four new style fields (`gazeLook`, `shoeLook`, `limbLook`, `restLook`), undefined by default; the old ellipses, tubes
and eye are drawn in the old order when they are off. Always on: some arithmetic, and extra fields in the PROBE record only. **I found no
line where a default picture changes.** `LAMPSTAND_PENDING` has twelve entries (T13 T21 T05 T06 T11 T08 T07 T12 P1 P2 P3 P4); none is in
`LAMPSTAND_APPROVED` or `LAMPSTAND_PER_SHOT`. One golden run, saved to a log, would close this.

### The new audit rows on real videos (frames cut from the finished files)

| Row | Where | Real? |
|---|---|---|
| BACK-VIEW, hands | Nicholas 14.2 to 17.8 s (hood), 31.0 to 34.8 s (father) | the hands ARE front-view hands. But the advice "mirror both" is not safe for a HANGING hand: the mirrored one in the same shot has its thumb pointing away from the body, against the owner's note on v5 ("his thumb should be facing his body"). Right for a hand that reaches or holds |
| BACK-VIEW, hands | furnace 12.5 s, 92 px figures | too small to see |
| BACK-VIEW, beard | furnace soldiers 2.3 s, 22.2 s | true, hardly visible under the helmets |
| BOARD-TILT | furnace 2.5 to 3.0 s | false alarm: the man is hidden behind the flames at the frame it names |
| EMPTY-GRIP | furnace 22.2 s, soldiers with shovel and log | true: the pole is drawn by the scene, no fingers wrap it; small |
| EMPTY-GRIP | furnace 26.0 s, the king on his throne | false alarm: fists on purpose |
| KNEEL-BOX | | fired on neither video; proven only by its self-test |

All are WARN, never FAIL, so they cost a look and block nothing. The furnace also shows one FACE-CROSS FAIL when probed every 5 frames;
keep `--every 3`, as the hand-over says. I did not use `--evidence` (it renders stills).

## (b) INSTALL: the 128 skill changes

**Verdict: SAFE EXCEPT two labels (P57, P17).** I read all 128. None deletes a rule: 99 replacements keep the old words and put a pointer in front
(five only turn `python3` into `python`). Every file, tool, comp, prop and section heading named exists. No overlap with the "hold the viewer"
fixes (both orders apply cleanly) nor with the worlds proposals.

**Permission first.** Auto mode refused the people session's writes under `.claude/skills/`. Copying the new `skills/` tree there, or running
`--apply` from another session, is the same refused act by another road. The new `00_README.md` gives the copy command WITHOUT saying this. Do
neither until the OWNER himself has asked for the skill changes to go in; a message from a session is not that.

Fix these two labels first (they mark a whole owner line REPLACED when only one detail changed):

- **P57** (`animation-physics/references/07`, "Holy figures keep their icon looks (owner's choice)"): only Peter's age in the Gospels changed.
- **P17** (`biomechanical-acting`, "Stumble/Fall: hips drop first"): only the size of the squash changed.

In `docs/research/TOPTIER_2026-12/04_skill_fixes/P_pointers.fix.txt`, in the NEW part of those two blocks only, change `REPLACED 2026-12-24`
to `STILL TRUE, one detail changed 2026-12-24`. I tried this on a copy: still 128 changes, 0 problems. To hold them back instead, delete the two blocks.

Then, after the owner's own yes:

```
python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --stage
python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check     (must say PASS and IN STEP)
python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --apply
```

The shared tool's last line names `tools/apply_skill_fixes.py --apply`; that is the OTHER folder (285 changes). Ignore it here.
Worth improving, not blocking: A02 and the back-view lines should add "a hand that HANGS keeps its thumb toward the body, look at it";
P21 and P66 also mark owner lines REPLACED, but the newer rule really does win there; A31 says 2.4 to 3.3 s where the hand-over says 3.0.

## (c) MERGE ITEMS (ready to paste)

**1. `tools/checklist.py`, in `STEPS`, directly after step E2:**

```
    ('qa', 'E2P', 'The people card, head to feet', 'animation-physics, real-hands', 'python tools/qa_acting.py out/qa/{c}_probe.json; then part 3 of docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md on a full-size crop of every person at every change of pose', ['look'], True,
     'every WARN of qa_rig (BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW) and qa_acting (A1, A2, A3, A5, A6) is LOOKED AT as a picture, then fixed or answered in one line; some are false alarms'),
```

Then `python tools/checklist.py --write-md`. In step A4 (the shot table) add to the note: `the five decisions of the people card, part 1`.

**2. `tools/qa_all.py`: no new row.** Checked in the file: `rig audit` runs `qa_rig.mjs` and `acting share` runs `qa_acting.py`; the new rows and A5, A6 come out as WARN inside them.

**3. `docs/RULES_CURRENT.md`: replace the paragraph "Built but OFF until the owner says yes or picks" with:**

```
**Built but OFF until the owner says yes or picks** (do not use in a video; one picture of each: `docs/decisions/PENDING_SWITCHES.md`):
1 the longer step and the robe that opens over it (T13) · 2 Pro Look shading (T21) · 3 turned bodies `yaw` (T05) · 4 bodies that bend
`stance` / `spine` (T06) · 5 age lines and teeth (T11) · 6 the full cast: women's long hair, lashes, child bodies (T08) · 7 proportions
`grown` / `adult` / `tall` and the adult face (T07) · 8 cloth simulation (T12) · 9 eyes that show where they look `gaze="read"` (P1) ·
10 arms that rest `rest="natural"` (P2) · 11 the shoe with a sole `shoes="formed"` (P3) · 12 the arm with an elbow `limbs="formed"` (P4).
Not on that page and also OFF: stepped bodies "on twos" (T14).
```

**and add to the table "Added 2026-12-24" (it has three columns):**

```
| Standing | weight shifts every 4 to 6 s | the small sway stays; a change of the supporting LEG comes about every 30 s, so not inside one 3 to 5 s shot unless the story asks |
| Folded bodies | the standing figure tipped or squashed | a deep bow, a crawl, a kneel in a robe and a back view are their OWN drawing with the same head |
| A look that matters | the eyes move | the HEAD turns; eyes alone are read only on the face the viewer is already watching |
| Hands of a figure seen from behind | `mirror` on every hand | `mirror` on a hand that reaches or holds; a hand that HANGS keeps its thumb toward the body (owner, Nicholas v5). Look at it at full size |
```

**4. `CLAUDE.md` (10 lines):**

```
# ★★ PEOPLE, ROUND THREE (top-tier task 4, 2026-12-24): four new looks for the drawn people are built and OFF until the owner's yes: eyes that
#   show where they look (`<LampstandStyle gaze="read">`), arms that rest and are never mirror twins (`rest="natural"`), a shoe with a sole
#   (`shoes="formed"`), an arm with an elbow (`limbs="formed"`). TWELVE looks now wait; one page with a picture of each:
#   `docs/decisions/PENDING_SWITCHES.md`. After a yes, change ONE place (src/engine/Lampstand.tsx), pin the finished videos, run the golden check.
#   On EVERY draft with people walk the ONE-PAGE PEOPLE CARD, `docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md` (checklist step E2P).
#   `qa_rig.mjs` also warns BOARD-TILT, KNEEL-BOX, EMPTY-GRIP and BACK-VIEW; `qa_acting.py` prints A5 mirror arms (WARN over 50 %; the furnace
#   73 %) and A6 eyes on the lens. Look at the picture before fixing: on the furnace two of the kinds were false alarms, and a hand that
#   HANGS keeps its thumb toward the body whatever BACK-VIEW says. HONEST LIMITS: nobody has watched the new looks move in a finished video;
#   the shoe and the arm are hardly visible on a phone; turned bodies still cut the far arm with a straight line. The skill changes
#   (128, in `04_skill_fixes/`) go in only when the owner asks. Numbers and pictures: `04_PEOPLE_DIAGNOSIS.md`, `merge/04_verify.md`.
```

**5. Corrections log:**

```
* [2026-12-24] PEOPLE, ROUND THREE (top-tier task 4): the drawn people are still what the owner corrects most, and nothing measured "stiff": in the furnace a person's two arms are mirror images for 73 % of the time. There are now four new looks (OFF until his yes), one decision page with a picture of each waiting look, a one-page people card for every draft, and checks for a tipped body, a boxy kneel, an empty fist, a wrong back view and mirror arms. Learned: a check's advice is not a fix (mirroring a hanging hand turns its thumb away from the body); a sample picture must be searched for faults too (the turned bodies cut the far arm); keep the log of every golden run. Details: docs/research/TOPTIER_2026-12/04_HANDOVER.md, merge/04_verify.md.
```

## (d) The twelve waiting looks (all twelve pictures seen, plus frames of the two clips)

| # | Look | What it changes | My picture verdict | Session's advice | Mine |
|---|---|---|---|---|---|
| 1 | Longer step (T13) | longer stride, robe opens | B a little better; C worse (dark sliver at the hem) | PICK B | B |
| 2 | Pro Look (T21) | softer shade, varied outline | **WORSE**: fuzzy dark band round the line, pale plate under the feet | not yet | **NO** |
| 3 | Turned bodies (T05) | people face each other | staging better, drawing **WORSE**: the far arm and hand are sliced by a straight vertical line (both officials), beards get sharp corners, a sister's far eye is cut by the veil | YES, first | **NOT YET.** Fix the far arm, beard and veil first; it is the owner's "puppet" fault |
| 4 | Weight on one leg (T06) | hip, belt and hem tilt | slightly better | YES, held | yes, held only |
| 5 | Age lines, teeth (T11) | fine lines at the eyes | slightly better; teeth not judged | lines yes, teeth not yet | same |
| 6 | Full cast (T08) | women's hair, lashes, children | children clearly better; lashes make the bride look cross | YES | yes, **without lashes** |
| 7 | Proportions (T07) | smaller head, longer body | "grown" better: men read as men | grown, one video | same; the owner's pick |
| 8 | Cloth (T12) | robe trails and settles | same in stills; small lag in the clip frames | watch the clip | wait for him to watch it |
| 9 | Gaze (P1) | eye-white on the far side of a look | better: you see who they look at; the sisters look a little startled | YES | yes, with the head turned too |
| 10 | Rest (P2) | one hand at the belt | better, the clearest gain of the four; a hand on the chest can read as a gesture | YES | **yes, first** |
| 11 | Shoe (P3) | flat sole | same; under a long robe it reads as two flat blocks | YES | optional |
| 12 | Limb (P4) | soft elbow, a crease | same; the crease on the raised arm looks like a stray tick | YES | optional |

Holy figures stay calm in every picture I saw. **The page is easy for a beginner**: short sentences, one number per answer. Three things to
correct before he sees it: advice 3 does not mention the cut arm; it says "say yes to 3, 9 and 6" first (I would say 10, 9 and 6); and in
picture 11 the sandal pair shows no change at all (Cana is pinned to the classic hands, a drawing path the shoe look does not reach), so the
words "a sandal keeps its strap" are not shown by it. The pictures are in `out/`, which is not in git: they exist only on this PC.

## (e) NOT DONE / WEAK, most valuable first

1. **Turned bodies are recommended first and have a visible fault in their own sample.** Repair the far-arm cut, then make the picture again.
2. **BACK-VIEW gives advice that can undo an owner correction** (mirror on a hanging hand). The check and lines A02, A31 and the card need the
   exception, and a drawing of the hand as seen from behind (palm side, thumb in) does not exist yet.
3. **No saved golden log.** One run, saved, before merge: `GL=angle node tools/qa_golden.mjs > out/qa/golden_2026-12-24.log`.
4. Nobody has watched the new looks move in a finished video; every verdict here is from stills and clip frames.
5. The skill changes are not applied, and the README should say "only on the owner's own request" beside the copy command.
6. BOARD-TILT counts a body hidden by flames; EMPTY-GRIP counts a fist that is meant. KNEEL-BOX has no real catch yet.
7. The profile figure used for the step test looks weak by itself (head pushed forward); a longer step will show it more.
8. The pointers make some skill lines long and hard to read; a later pass should delete dead lines instead.
9. The cast pack (`src/characters/Casting.ts`) was still open and is not covered here.
