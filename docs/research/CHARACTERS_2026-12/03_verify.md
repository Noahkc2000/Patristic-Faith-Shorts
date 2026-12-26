**VERDICT: INSTALL WITH THESE CHANGES.** The changes are already made in the code and the pages. Use `03_skill_fixes/mouth_physics.APPROVED.fix.txt`, not `mouth_physics.fix.txt`.

Independent review of stage 3 (mouths on the sound, and physics), 25 December 2026. Pictures and logs of this review: `out/characters/stage3/review/`.
I looked at frames and numbers. I did not listen: I cannot hear.

## 1. The promises, one by one

| Promise | Result | What I ran and saw |
|---|---|---|
| Finished videos do not change | **TRUE** | The full golden check on the work as I got it, and again after my last source edit: both PASS, 0 changed (section 3) |
| Nothing new reaches a video that does not say the word or pass a prop | **TRUE** | Read in all changed source files. No scene file of a finished video is modified. `tools/qa_motion.py` is the committed file |
| A holy figure gets the small mouth "by itself" | **FALSE as I got it; repaired** | Section 4, fault 1 |
| A listener's mouth stays shut | **TRUE** | A listener under the same life plan as the speaker: opening 0.0 on all 120 frames |
| `says` wins over `viseme`, `talking` and the life plan | **TRUE** | Probed on 120 frames. With `viseme` and `talking` added, the opening is the same as without them |
| The mouths are on the sound | **TRUE within about half a frame, by numbers, on six test lines** | Section 5. Not "exactly". Nobody listened |
| The slower kneel is good enough for the one word | **FALSE; taken off the word** | Section 6 |
| True motion makes the four mistakes "impossible" | **Too strong; reworded** | It also gave NaN (no picture) in four odd cases. Repaired |

## 2. The checks, as printed

"After" = after my last source edit.

```
npx tsc --noEmit                                          (no output, exit 0)                        after
node tools/qa_rig.mjs --self-test                         SELF-TEST: PASS, 80 of 80 cases             after
npx tsx tools/qa_cast.ts                                  ALL PASS: 110 passed, 0 failed              after
npx tsx tools/qa_shotlife.ts                              ALL PASS: 50 passed, 0 failed               after
npx tsx src/engine/face/qa_face.ts                        ALL PASS                                    after (13 new cases for the mouth)
npx tsx src/engine/physics/qa_truemotion.ts               ALL PASS: 77 cases                          after (new file, mine)
python tools/qa_life.py --self-test                       SELF-TEST: PASS, 26 of 26                   after
python tools/qa_mouth.py --self-test                      SELF-TEST: PASS, 17 cases                   after
python tools/qa_truemotion.py --self-test                 SELF-TEST: PASS                             after
python tools/mouth_track.py --self-test                   SELF-TEST: PASS                             after
python tools/checklist.py nicholas --comp NicholasVideo   39 done, 9 missing, 10 to look at by eye.   after
```

The committed checklist prints the same counts for Nicholas, Daniel and Cana. The four new steps show "not used" on those old videos.

**The mouth check on the test lines, by me:** the OLD mouth fails on five lines and passes on the sixth (Rhubarb done right). The
NEW mouth passes on all six. The same numbers as in the report.
After my repairs I probed four of the new mouths again (steward, Christ, youth, giant): four times PASS, with the same lag and fit as before.
I did not probe the king again.

## 3. The golden check

```
As I got the work:      RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 12.7 min
After my last edit:     RESULT: PASS — 103 identical (2 within rounding noise), 0 changed, 2 skipped, 12.5 min
```

The 2 skipped frames are the two Fig pictures whose backgrounds are not on this PC (the same as before).

**The lead's one failing run** (Goliath frame 676, 8 pixels turned green): I rendered that video's three frames four more times. Four times:
`RESULT: PASS — 3 identical, 0 changed, 0 skipped`. The frame was also identical in both full runs. Nothing stage 3 added can
differ between two runs: no clock, no random number, no cache, and a finished video never enters the new code. I read it as a one-off fault of
the picture drawing (a block of 8 by 4 pixels). I cannot prove the cause. The baseline was not touched.

## 4. What I repaired

1. **Christ's mouth could open as wide as a shout.** `src/engine/face/PhonemeMouth.ts`, `src/engine/Lampstand.tsx`. The report said that `holy`
   on the figure is enough. It was not: a line made without `holy: true` opened a holy mouth to 15.1 of 16. A typed grin or a stretched mouth could
   also draw teeth. The test clips passed `holy` twice, so nobody saw it. Now the rig brings any line down to the holy size: 6.7 at most
   while speaking, no teeth, no grin, also before and after the line. Tested with a shout, triple size, teeth asked, a typed joy and a life plan with joy.
   Eight cases guard it in `qa_face.ts`. Picture: `break_42.png`.
2. **The slower kneel is off the one word.** `src/engine/Lampstand.tsx` and its three lists. It is per shot: `kneelFrames={kneelFramesFor(80)}`.
3. **Two lines of one speaker** jumped 0.61 in one frame where the first line's window ended. Now they join. An empty list crashed. Now it stays shut.
4. **Physics at the edges** (`src/engine/physics/TrueMotion.ts`): no number at all came out of a throw to the same place, a push of zero distance or a pour
   at zero speed. A dropped thing moved before it was let go. A stone pushed 5 units rocked back 9. All repaired, 77 cases in the new `qa_truemotion.ts`.
5. **The sound tool did not notice a wrong recording.** Told the words of another video, it "timed" 86 of 127. Told to listen to silence, 26 of 40.
   `tools/mouth_track.py` now names every word it could not place and warns when words and voice do not seem to belong together. All 15 real tracks pass.
   I also removed an option (`--chars`) that was described and did nothing.
6. **`tools/qa_truemotion.py`** crashed when its report folder did not exist. **`tools/qa_mouth.py`** described other limits than it used; it also names words whose times are a guess.
7. **The checklist** (`tools/checklist.py`, `docs/BUILD_CHECKLIST.md`): D3M, D3P, E2M and E2X now say what DONE means (the file exists or the check was run, not
   that it passed). Step C5 asked for a file that only a dead tool can make; it now also takes the new sound track. `docs/VIDEO_PIPELINE.md`, row C2: the same.

**Reworded:** the report, the state page, the diagnosis, `docs/RULES_CURRENT.md`, `docs/decisions/PENDING_SWITCHES.md`, code comments and the skill text. Mainly: the kneel,
the holy promise, "exactly", "impossible", and how good the sound tool is.

## 5. Is the mouth really on the sound?

**From the finished mp4.** Dark pixels in the mouth against the energy of the voice between 500 and 1200 Hz (where open vowels are loud). No word list, no model.
"+" is late. "Fit" is 1 when the mouth follows perfectly.

| Line | Old | New |
|---|---|---|
| Steward (Cana) | +2.00 frames, fit 0.27 | -0.50, fit 0.64 |
| Holy youth (Furnace) | does not follow (fit 0.05) | -0.50, fit 0.64 |
| King (Daniel) | +0.75, fit 0.61 | -0.50, fit 0.58 |
| The three together | **+1.50, fit 0.21** | **-0.50, fit 0.63** |
| Steward against Rhubarb done right | +0.50, fit 0.51 | -0.50, fit 0.64 |

- The direction agrees with the lead's numbers. On the king the new mouth follows no better than the old; there only the timing and the flicker are better.
- Against plain loudness the steward's line gives no clear answer (best fit 6.5 frames late, for the new mouth and nearly so for Rhubarb). Loudness is a poor guide there. I say it so that nobody hides it.
- The old steward's mouth is open in the pixels 14 frames before the voice.

**The sound tool against second sources** (daniel80_a, furnace_a, goliath_a: 387 words):

| Compared with | Middle difference | Around that | Worst |
|---|---|---|---|
| ElevenLabs' own letter times | tool 1.8 to 2.7 frames earlier | typically 1.2, nine of ten within 3.7 | 7.5 frames |
| Speech-to-text word times | tool 2.4 to 2.7 frames earlier | typically 0.7 to 1.2 | 18.9 frames (one word: "Didn't") |
| The hiss of S and SH in the sound itself (54 sounds) | **tool 0.5 frame early** | typically 0.5, nine of ten within 0.9 | 3.8 frames |

The third row needs no model, and there the other two sources are the late ones (letter times 2.8 frames late). So the tool is good to about half a frame on S and SH. Vowels are not proven that way.

**The strips at full size.** The new mouth is shut on M, B, P, in pauses and after the last sound. Frames where the new one is WORSE than the old:
giant, "come" (frame 64: shut one frame early while the voice is loud); steward, "good" (frames 45 to 52: a small dot, the old one is clearly open);
youth, "but" (frame 71: barely opens); "even if He": one small shape for a long run.

## 6. The physics, shot by shot

| Shot | New against old | Would a viewer see it? |
|---|---|---|
| 1 Crown | better | yes: the old one jumps to the floor. It still tips flat fast, in about 2 frames |
| 2 Bag | better | yes: the old one snaps upright. No slump on landing |
| 3 Stone | better at the start | yes, at the start. After that it reads as an even glide, and nobody pushes |
| 4 Kneel | about the same | he kneels more slowly, but looks stretched for a moment |
| 5 Pour | better | yes: it curves and its tail falls. Thin, pale, no splash |
| 6 Rise | a little better | hardly. A stiff lift with dead arms and a blank face |

**KNEEL VERDICT: (b).** Off the word, per shot.
- The robe takes its kneeling drawing while the head is still at full height, for about eight frames. The slow kneel shows that longer than the fast one.
- It was never clearly better: one of three blind reviewers picked the old one, the other two said "only less bad".
- With the word on, a person of eighty who should already kneel (half a second before the shot starts) was 46 of 104 units down at frame 0, and still sinking for 23 frames. With the old 12 frames he is down.
- (c) needs new drawings of the robe and the legs. That is not a small repair.
- Tried per shot and fine: a child, a man of eighty, `alive={false}`, `alive="breath"`, down at frame 0 with `actionAt={-2}`. Without `kneelFrames` it is the old 12 frames.

## 7. How large is the gain, honestly?

- **Mouths: large against Daniel, Cana and Furnace. Small against a Rhubarb mouth made for the right recording.** Late, flickering mouths become calm mouths on the words. They are still small, soft shapes and mumble in places.
- **Physics: clear where a thing jumped or snapped (crown, bag, start of the stone, pour). Modest or nothing in people who kneel and rise.**
- Not "very great" for the whole channel. These are test clips. No real video has been built with any of it, and nothing here shows that viewers stay longer.

## 8. Still wrong, not repaired

1. The small mouth: runs of small sounds are one shape, some loud short vowels stay small.
2. A holy mouth is small on purpose. At phone size in a full figure it may not be seen. Give the line a closer shot.
3. Any kneel: the robe changes its drawing in one frame, no lean, no hand to the ground.
4. The stone's heaves are too weak to see; the stream does not waver or splash; the rise has no hands and no face.
5. The motion check gives 1 to 49 warnings on a finished video, mostly from the moving camera. It sees feet, necks and marked things only.
6. The checklist cannot tell that a new video still uses the old word-flap: without `says=` it prints "not used" for D3M and E2M. The LOOK rows of the mouth check are the only guard.
7. The warning about a wrong recording catches a clear mismatch, not a few wrong words.
8. The guard covers `says`. A holy face with `viseme` typed by a scene is not covered by it.
9. `tools/qa_lipsync.py` does not know `says=`: it prints "no moving mouths" (and still PASS).

## 9. Lines that stage 3 makes untrue (not edited: under `.claude/`)

| File and line | Old | New |
|---|---|---|
| `.claude/skills/apostolic-shorts/SKILL.md`:108 | 4. **Lip sync** — `tools/lipsync.sh public/<name>/voice.mp3 voiceover/scripts/<name>.txt src/data/<name>_mouth.json` → `viseme`. | 4. **Lip sync** (2026-12-25) — `python tools/mouth_track.py <voice> src/data/<name>_words.json --out src/data/<name>_phones.json`, then `makePhonemeMouth` → `<LampRig says={...}>` (the section "Mouths on the sound" below). `tools/lipsync.sh` cannot run on this PC. |
| `.claude/skills/apostolic-shorts/LESSONS.md`:89 | surrounding silence so nothing else moves, update word timings, re-run Rhubarb, keep `voice_v1_original.mp3`. | surrounding silence so nothing else moves, update word timings, make the mouth track again (`tools/mouth_track.py`), keep `voice_v1_original.mp3`. |
| `.claude/skills/apostolic-shorts/LESSONS.md`:497 | - qa_lipsync only recognises `viseme={lip(...)}`; a custom lip function (christLip) reads as "no moving mouths" — check that | - qa_lipsync only recognises `viseme={lip(...)}`; a custom lip function (christLip) or `says=` reads as "no moving mouths" (for `says=` run `tools/qa_mouth.py`) — check that |
| `.claude/skills/face-acting/SKILL.md`:15 | 7. Speech: `makeFaceLife` with mouth `{mode: 'continuous'}`; never also `viseme`. (the 2026-12-17 section) | 7. Speech in a new video: `says={makePhonemeMouth(...)}` on the LampRig; never also `viseme`. (the last section, "The mouth on the sound") |
| `.claude/skills/face-acting/references/EYES_AND_SPEECH.md`:24 | 7. Use the continuous mouth: `mouth: {cues, mode: 'continuous'}` in makeFaceLife + the AU layer (`smooth`), and do NOT | 7. (2026-12-25: a NEW video uses `says={makePhonemeMouth(...)}`, face-acting SKILL.md, last section; it replaces the cues here.) Otherwise the continuous mouth: `mouth: {cues, mode: 'continuous'}` in makeFaceLife + the AU layer (`smooth`), and do NOT |
| `.claude/skills/face-acting/references/STORY_BEATS_AND_CONVERSATION.md`:34 | - `words` are the word timings of THAT person's own lines (from the voiceover timings). `cues` is the Rhubarb file. | - `words` are the word timings of THAT person's own lines (from the voiceover timings). `cues` is the Rhubarb file; in a new video leave `cues` out and give the speaker's rig `says=`. |
| `.claude/skills/animation-physics/references/PEOPLE_CARD.md`:53 | - A mouth changes 1 to 2 frames early inside a sentence and 4 to 6 after a silence; no shape under 3 frames; it stays open | - (With `says=` the rig does this: 1 frame early, open 2 frames before a phrase, shut within 3 after it.) A mouth changes 1 to 2 frames early inside a sentence and 4 to 6 after a silence; no shape under 3 frames; it stays open |
| `.claude/skills/biomechanical-acting/SKILL.md`:81 | character only while THEIR OWN quoted words play (Rhubarb visemes stay the mouth source); listeners get reactions + idle life. | character only while THEIR OWN quoted words play (the mouth source in a new video is `says=`, face-acting); listeners get reactions + idle life. |
| `.claude/skills/animation-physics/references/02_FACE_AND_EMOTION.md`:193 | ...the continuous mouth, never `viseme` as well): Mouths move ONLY on that character's own words (Rhubarb visemes A–H, X; channel rules decide who speaks). | ...the continuous mouth, never `viseme` as well; since 2026-12-25 `says=` in new videos): Mouths move ONLY on that character's own words (channel rules decide who speaks). |

`CLAUDE.md`: no line became untrue. Kit table F could gain one row: "A mouth that speaks | `mouth_track.py` + `says=`". That file is the owner's.

## 10. Three clips for the owner

In `out/characters/stage3/clips/`. Old on top, new below.

1. `mouth_1_steward_old_top_new_below.mp4` (sound on): above, his mouth moves before the voice; below, it starts with the word "You".
2. `mouth_3_youth_old_top_new_below.mp4` (sound on): above, the young man hardly seems to speak; below, a small calm mouth follows the words.
3. `physics_1_crown_old_top_new_below.mp4`: above, the crown jumps to the floor; below, it falls, hops and lies down.

**Do not show** `physics_4_kneel_old_top_new_below.mp4` (that kneel does not come with the word) or `physics_6_rise_old_top_new_below.mp4` (stiff arms, blank face).
The owner should listen to clips 1 and 2: nobody has.

## 11. Every file I changed or created

**Code:** `src/engine/face/PhonemeMouth.ts`, `src/engine/face/qa_face.ts`, `src/engine/Lampstand.tsx`, `src/engine/physics/TrueMotion.ts`, `src/engine/physics/qa_truemotion.ts` (new),
`src/characters/Person.tsx` and `src/engine/CharacterRig.tsx` (comments only), `src/sheets/stage3/PhysicsClip.tsx`, `src/sheets/stage3/MouthClip.tsx` (one comment), `src/sheets/stage3/Stage3BreakTest.tsx` (new, its own entry file).
**Tools:** `tools/mouth_track.py`, `tools/qa_mouth.py`, `tools/qa_truemotion.py`, `tools/checklist.py`.
**Pages:** `docs/BUILD_CHECKLIST.md` (written by the tool), `docs/VIDEO_PIPELINE.md`, `docs/RULES_CURRENT.md`, `docs/decisions/PENDING_SWITCHES.md`, `03_MOUTH_PHYSICS_REPORT.md`, `_STATE.md`, `_DIAGNOSIS.md`,
`03_skill_fixes/mouth_physics.fix.txt` (marked as superseded), `03_skill_fixes/mouth_physics.APPROVED.fix.txt` (new), this page.
**Not for git:** `out/characters/stage3/review/`.

## 12. For the coordinator

- `python tools/apply_skill_fixes.py --check` reads the four blocks and refuses the four files: they are not on its ALLOWED list, as in stages 1 and 2. I did not widen that guard.
- Nothing is committed. `package-lock.json` and `assets/LICENSES_polyhaven.txt` were modified before this stage.
- I used no helper and downloaded nothing.
