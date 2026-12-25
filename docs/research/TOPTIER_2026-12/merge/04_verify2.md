# People session, second check (2026-12-24)

An independent reader tested the hand-over `04_HANDOVER.md` (round two and the review round, commits `94fa511` to `c4758e1`)
as claims. No source, skill, CLAUDE.md or settings file was changed, nothing was rendered, nothing was applied or committed.
Written: this page and `merge/04_APPROVED2.fix.txt`.

**Verdict: the work holds. Nothing a finished video draws has changed, the twelve looks are still OFF, the golden check ran
after the last edit. Install the 22 approved changes; hold one (V11).**

## 1. The claims

| # | Claim | Checked how | Result |
|---|---|---|---|
| 1 | Back-view advice corrected in the rig check, the diagnosis and the card | read `tools/qa_rig.mjs` 300 to 335, the diagnosis 114 and 128 to 133, the card; ran the audit on `NicholasVideo_people2` and `FurnaceVideo_people2` probes; looked at the frames | TRUE. It also finds a true case: Nicholas v5 at 37.5 s, a mirrored hand that hangs, thumb outward (frame 1125 looked at) |
| 2 | Turned bodies: sliced arm, cut beard, veil over the eye repaired; far arm slides behind the body | the new picture in full-size crops, test pages 0030 and 0060, eight frames of the clip | TRUE for the three faults, up to about 30 degrees. New or left: see section 4 |
| 3 | Rows tightened, self-test 54 of 54 | ran it | TRUE. "Two rows" is an undercount: BOARD-TILT, EMPTY-GRIP and BACK-VIEW all changed |
| 4 | Golden logs for every run, three PASS after the review, the last on the final rig code | log times against file times | TRUE for the last (15:43). The 14:52 and 15:04 runs came before the last rig edits |
| 5 | The page shows two opinions, both start with 10, 9 and 6 | read the page and all twelve pictures | TRUE. The "second opinion" on 3 and 12 is about the older pictures, and the page says so |
| 6 | Elbow crease one soft line; shoes from behind not sideways; "yes to 6, no lashes" possible | code and pictures | TRUE. The crease can still be seen as a small loose dash when enlarged |
| 7 | Carrying parties, feet planted in depth, mourners, procession walk | code read; `qa_walk.ts` run again on their three saved probes | TRUE: planted feet 0.00 px (bier), 0.09 to 0.20 px (depth), 0.00 px (procession). The depth page prints one FAIL on purpose (the old way, 5.14 px) |
| 8 | "23 skill changes wait in `V_review.fix.txt`" | counted | WRONG WORDING. That file holds 12. The 23 are R 10, V 12, C 1 |

## 2. Gates

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | 0 errors |
| `node tools/qa_rig.mjs --self-test` | PASS 54 of 54 |
| `python tools/qa_acting.py --self-test` | PASS 17 of 17 |
| `npx tsx tools/qa_cast.ts` | PASS 110 |
| `npx tsx tools/qa_locomotion.ts` | PASS 57 |
| `npx tsx tools/qa_walk.ts --self-test` | PASS 23 of 23 |
| `check_people_fixes.py --check` | PASS, 150 changes: 23 to apply, 127 in place, 0 do not fit; staged tree in step |

### OFF by default, read from the diff `94fa511^..c4758e1`

| New branch | Turned on by | Default |
|---|---|---|
| second pass of the turn (`yawArm`, beard cut, hood shear, ink band) | `yaw` AND `yawStyle="clean"` | undefined; the first pass keeps its numbers |
| no lashes | `<LampstandStyle lashes={false}>` | undefined |
| near leg drawn over far leg | both feet planned with `locoRig(f, {place})` | the old order |
| shorter shoe from behind | inside `shoes="formed"` | off |
| elbow crease, one line | inside `limbs="formed"` | off |
| two extra empty groups in the front cloth | always | no clip and no transform, so nothing to see |

`LAMPSTAND_PENDING` still lists twelve looks. `LAMPSTAND_APPROVED` gained nothing (17 entries).

## 3. Golden timing

| What | Time (24 December, PST) |
|---|---|
| last edit `Person.tsx` | 15:22:26 |
| last edit `Turnaround.ts` | 15:21:41 |
| last edit `Lampstand.tsx` | 14:54:02 |
| golden run started | 15:30:08 |
| golden run ended, PASS (85 identical, 0 changed, 2 skipped) | 15:43:48 |
| committed `c4758e1` | 15:49:11 |
| coordinator's own run, PASS (85, 0, 2) | log written 15:59 |

What the golden check cannot see: it holds no still of Cana, Daniel, the furnace, Nicholas or the Goliath re-cut, and none of the
new looks. For those the proof is the reading in section 2. The 2 skipped stills belong to a video whose plates are not here.

## 4. Pictures (opened at full size or in enlarged crops)

| Picture | Verdict |
|---|---|
| Hanging hands, front view (sheets 2, 3, 4, 7, 10) | thumb toward the body on every one that shows its thumb |
| Hanging hands, back view (Nicholas v5, frame 930, `review_z_backhands`) | hooded Nicholas both right; the father's right hand right; his LEFT hand is mirrored and its thumb is outward, for a fifth of a second. The corrected rule is the right one |
| Reaching hand, back view (Nicholas v5, frame 1135) | mirrored and right: the arm goes out to the side, back of the hand to us, thumb on TOP |
| 03 turned bodies | sliced arm, straight beard cut and veil over the eye are gone; both eyes of both sisters show. LEFT: a black wedge on the crown of both veils where the back cloth meets the front; the far arms of the two officials are slivers; the far point of the old official's beard is a sharp corner |
| turned test pages | good at 12 to 32 degrees for short hair and cloth. At 32 Christ's far lock is a torn flap. From 42 the far eye is cut by the face edge and the far end of a head cloth breaks |
| 10 rest | clear gain. The two hands at the chest can read as a gesture |
| 09 gaze | works; the sisters look a little startled with the head still |
| 06 cast | better without lashes: with them the bride looks cross |
| 11 shoes | from behind: a heel and a small outward turn, natural. Under a robe: two flat blocks, no gain |
| 12 limbs | one limb, no ball joint. The crease is a loose dash when enlarged; not seen on a phone |
| 02 Pro Look | full: soft band and double shadow, worse. Line only: hardly visible |
| 01, 04, 05, 07, 08 | step B reads best; the bend is small; age lines good, teeth never shown; "grown" keeps the channel's look; cloth cannot be judged on a still. The bold heading of sheet 08 runs off the right edge |

**Which first.** I agree with 10, 9 and 6: 10 first; 9 only with the head turned too; 6 without lashes. Next 4 (held) and the age
lines of 5. Not 2. Not yet 3: one test video, 12 to 30 degrees, no long loose hair, and only after the veil wedge is repaired.
8 after he has watched the clip. 11 and 12 change almost nothing. 1 (B) and 7 ("grown") are his pick.

## 5. The 23 waiting blocks

17 SAFE as prepared, 5 REWORDED, 1 HELD. Thumb lines were tested in front and back view.

| Block | Verdict | Why |
|---|---|---|
| R01 kneeling lap in the person's own cloth | SAFE | the option exists on all five components named; not one of the twelve looks |
| R02 procession walk, mourners | SAFE | numbers match the self-test (21.4 frames a step, 0.51 m a second) |
| R03 procession named in the skill | SAFE | |
| R04 Pro Look, what is on offer | REWORDED | begins with "Still OFF." |
| R05 Pro Look, what was measured | SAFE | says no |
| R06 and R09 reading the walk check | SAFE | joined: R09 replaces text that R06 brings |
| R07 walk check and a moving camera | SAFE | |
| R08 and R10 walk in depth, carrying together | SAFE | joined: R10 hangs on text that R08 brings |
| V01 which back-view hand is mirrored | REWORDED | the example named only `r`; now `l` or `r`, and a test with your own hand, because a hand reaching to the side has its thumb on top, not toward the middle |
| V02 BOARD-TILT, V03 EMPTY-GRIP | SAFE | match the tool |
| V04 BACK-VIEW | REWORDED | "no row on its hanging hands" was not the whole truth: one true row at 37.5 s |
| V05 a man from behind | REWORDED | `l` or `r`, that hand only |
| V06, V07, V08 | SAFE | match the tool; V07's thumb rule is right |
| V09 crease, V10 shoe | SAFE | they sit in real-hands section 6b, which says both looks are OFF |
| V11 a body that stands turned | **HOLD** | twenty lines on how to USE `yaw`, which is OFF. Install after a yes to look 3; its limits agree with what I saw |
| V12 the limit names the option | REWORDED | now says `yaw` is OFF, do not use it, and points to the decision page |
| C01 the people card | SAFE | five lines change; its list of waiting looks says "do NOT switch on" |

`merge/04_APPROVED2.fix.txt` holds these 22 in 20 blocks, and one block for LESSONS.md (X01). My own script: every old text is in
today's file exactly once, 21 of 21. Applied in memory, the result differs from the prepared set only in the five rewordings and
the held block. Their checker: 20 fit; X01 is refused by its folder list, so the whole file prints FAIL until the list is wider.
With `apostolic-shorts` added in memory it prints PASS, 21 of 21.

**To install** (only on the owner's own request): in `check_people_fixes.py` add `'apostolic-shorts'` to `PEOPLE_SKILLS`, then
`--check` and `--apply` with this file named. Do not also run R, V or C. Afterwards make the staged tree again (`--stage`): it
still holds V11 and the old wordings.

## 6. Proposal 15: the lines about "mirror" and a hand

| File and line | What it says | Verdict |
|---|---|---|
| `CLAUDE.md` 1528 | "a figure drawn from BEHIND takes `trueHand={{l \| r: {mirror: true}}}` on every hand in view (the rig draws front-view hands, so the thumb was on the wrong side): check the thumb side on every back view" | WRONG: "on every hand in view" turns a hanging thumb away from the body. RIGHT: check the thumb side on every back view |
| `LESSONS.md` 1854 | "Opt-in `trueHand={{r: {mirror: true}}}` ... On EVERY back view, check the thumb side of both hands at full size: the thumb of a hanging or reaching hand is on the side nearer the body's middle when the palm faces away from us" | Half right: the test is right for a hanging hand. It never says which hand takes `mirror`, and a hand reaching to the side has its thumb on top. Replacement: X01 |
| `real-hands/SKILL.md` 90 | "takes `trueHand={{l: {mirror: true}, r: {mirror: true}}}`, or the thumbs are on the wrong side (Nicholas v3)" | WRONG for a hanging hand. Replacement: V01 |
| `CLAUDE.md` 1387, 1490; `LESSONS.md` 191; `real-hands` 41 | the old blessing pose; two hands that mirror each other | another subject, right |

Two more installed lines are wrong and are corrected by V04 and V05: `animation-physics/SKILL.md` 107 and its reference 03, line 203.

**A note for `CLAUDE.md`, for the owner to approve** (the old line stays; add at the end of the corrections log):

```
* [2026-12-24] WHICH HAND OF A BACK VIEW IS MIRRORED (corrects rule (1) of NICHOLAS v3, 2026-12-23): `trueHand {mirror: true}` goes only on a hand that REACHES, HOLDS or is LAID on something. A hand that HANGS is never mirrored: its thumb is toward the body as drawn, from the front and from behind (owner, Nicholas v5). Look at both thumbs at full size on every back view.
```

## 7. MERGE ITEMS (each old text is in today's file exactly once)

**1. `tools/checklist.py`, step E2P.** The check no longer disagrees with the thumb rule.
Old: `some are false alarms; a hand that HANGS keeps its thumb toward the body whatever BACK-VIEW says'`
New: `some are false alarms; read the NOTES under the counts too; from behind, mirror only a hand that reaches or holds, never one that hangs'`

**2. `tools/checklist.py`, step E2.**
Old: `'look at every evidence picture; with walkers also qa_walk, with touch qa_contact, always qa_fingers'`
New: `'look at every evidence picture; with walkers also qa_walk (probe --every 1 over the walk), with touch qa_contact, always qa_fingers'`
Then `python tools/checklist.py --write-md`.

**3. `tools/qa_all.py`: show the rig audit's notes.** Today they reach only the log, so "look at it" is never seen.
Old: `    for l in (bad + warn)[:6]: problems.append(f'[{label}] {l[:220]}')`
New, two lines:
```
    for l in (bad + warn)[:6]: problems.append(f'[{label}] {l[:220]}')
    if label == 'rig audit': problems += [f'[rig audit, look] {l[:220]}' for l in lines if re.match(r'^(BOARD-TILT|EMPTY-GRIP|BACK-VIEW hands):', l)]
```
The pattern was tried on the furnace audit and finds its three notes. APPLIED later the same day (items 1 to 6; item 7 not).

**4. `docs/RULES_CURRENT.md`, the list of switches.**
Old: `- T21, Pro Look: softer shading on the people.`
New: `- T21, Pro Look: only a heavier outer line is still offered, and the advice is no. Its shading is no longer offered (it doubles the light plan).`
Old: ``- T05, turned bodies (`yaw`): head and body turn from front to side to back.``
New: ``- T05, turned bodies (`yaw`, only ever with `yawStyle="clean"`): head and body turn from front to side to back. Not for long loose hair.``
Old: `- T08, the full cast: children by age, women's and girls' hair, lashes, shawls, patterned cloth.`
New: ``- T08, the full cast: children by age, women's and girls' hair, lashes, shawls, patterned cloth. He can say yes without the lashes (`lashes={false}`).``

**5. `docs/RULES_CURRENT.md`, the back-view row.**
Old: ``**`mirror` only on a hand that reaches or holds.** A hand that HANGS keeps its thumb toward the body (owner, Nicholas v5). Look at it at full size |``
New: ``**`mirror` only on a hand that reaches, holds or is laid on something.** A hand that HANGS is not mirrored: its thumb is toward the body as drawn (owner, Nicholas v5). Look at it at full size |``

**6. `merge/CLAUDE_BLOCKS.md`** (not yet in CLAUDE.md).
Old: `and a hand that HANGS keeps its thumb toward the body whatever BACK-VIEW says.`
New: `and from behind only a hand that reaches or holds is mirrored, never one that hangs.`

**7. `src/engine/Lampstand.tsx`, the text of two waiting entries** (words only, for the session that owns the file): T05 should name
`yawStyle="clean"`; T21 should say that only the outer line is offered.

## 8. STILL WEAK

- The installed skills still say "mirror both hands of a back view" until the blocks go in. That is the one waiting change that can do harm.
- BACK-VIEW warns about EVERY reaching hand that is not mirrored. A palm turned up or toward the viewer has its thumb on the outer side, so a warning there can be false. Look before changing.
- Turned bodies: the wedge on the veils, long loose hair, everything past about 40 degrees, and the mantle that steps in at 14 degrees. Never seen in a finished video.
- No golden still holds `yawStyle="clean"`, `gaze`, `rest`, `shoes` or `limbs`, nor the four newest videos. A later rig edit could change them unseen. Their proposal 16 (four new stills) is right.
- BOARD-TILT has caught no true fault on a finished video.
- Nobody has watched the new looks move. I saw stills and eight frames of one clip.
- NOT VERIFIED: the walking review quoted in R02, the sources behind the mourning customs, and the pixel counts of the turn clip.

## 9. Nicholas v5: found, not fixed

A finished video, so it was left as it is. Both are the same fault: `mirror` (`const BEHIND`, `src/nicholas/NicholasShotsB.tsx`
line 52) is on for the whole shot, so the hand is already mirrored while it still hangs, and its thumb points away from the body.

| Time | Who | Set by | How visible |
|---|---|---|---|
| 31.0 s, about a fifth of a second (shot S20, "He catches") | the father from behind, his left hand, before it rises to catch | `NicholasShotsB.tsx` line 357, `trueHand={never({l: BEHIND})}` | the caption lies over part of the hand |
| 37.5 to 38.0 s (shot S24, "but Nicholas lifts him up") | Nicholas from behind, his right hand, before he reaches | `NicholasShotsB.tsx` line 576, `trueHand={never({r: {...BEHIND, plan: [...]}})}` | the caption covers the fingers; the thumb shows (frame 1125) |

If that video is ever opened again: put `mirror` on only once the hand has left the side (line 357: tie it to `reach`; line 576: to
`take`), and look at the frame where it switches, because the shape changes in one frame there. Not tried.
