# The camera proof clip (stage B3, 2026-12-28)

## The answer in ten lines

1. The stretch: the faith video, 0:28 to 0:52 (24 seconds). The audit's flattest stretch of our newest video: seven shots of
   pages, cards and hands in a row, and not one face.
2. What was rebuilt: ONE thing. On "and Luther said so himself" the picture now cuts to Luther's own face, close and held, with
   his words on a card. Before, a small source box came up on the already full page.
3. The clip, old beside new: `out/faith/camera_proof_28_52.mp4`. The published file was not touched: faith is not uploaded yet,
   and the old cut is kept as `out/faith/faith_v13.mp4`.
4. **The plan score: 51 before, 56 after. Both WEAK** (80 passes). As-built plans: `proof/faith_28_52_old.json`, `..._new.json`.
5. **The measured picture with the plan beside it: 58 before, 57 after.** No difference. The measure cannot see what changed.
6. What moved in the plan score: a face (0 to 1), the longest run with no person (7 shots to 4), a second shot size.
7. What did not move: one camera height, no depth, no designed sequence, no real camera move. The stretch is still documents.
8. Why I stopped there: these shots ARE the proof (the old print, the Greek, the two cards). The owner asked for real documents.
   A dynamic rebuild would mean filming the same proof with people in a room, which is a new build, not a re-plan.
9. So this clip does NOT prove that the new camera pieces make a stretch dynamic. It proves only that the plan score moves
   the right way for a change a stranger asked for ("said WHAT? who?").
10. The same change is in the clarity round of the faith video, and that is where its worth is measured: with strangers.

## The two plans, shot by shot

| Shot | Seconds | Before | After |
|---|---|---|---|
| S10 the finger reaches Paul's line | 4.3 | insert, slow push | the same |
| S11 the quill writes ALONE (the peak) | 3.3 | insert, slow push | the same |
| S12 the proof: two cards | 3.7 → 1.8 | insert, held; a source box at the end | insert, LOCKED; no box |
| S12b Luther's face | 1.9 | (not there) | close, held; his eyes lift on "himself"; card: "…the word … is not in the Greek…" |
| S14 Paul and James, two tags | 2.8 | insert, held | the same |
| S15 the gift in open hands | 3.2 | insert, held | the same (labels changed) |
| S16 the bread is shared | 4.0 | insert, slow push | the same (labels changed) |
| S17 the two tags, side by side | 2.5 | insert, held | the same |

## The scores

| | Plan score (`qa_cine.py plan`) | Measured with the plan (`qa_cine.py draft --from 28.367 --to 52.167`) |
|---|---|---|
| Before | 51: purpose 18.6, clear frame 14.0, variety 3.5, depth 0, energy 9.0, rhythm 6.0, sequence 0 | 58 (6 shots found, stands 16 %, creeps 84 %, 0 real moves) |
| After | 56: purpose 18.8, clear frame 17.0, variety 4.5, depth 0, energy 9.0, rhythm 7.2, sequence 0 | 57 (7 shots found, stands 8 %, creeps 92 %, 0 real moves) |

The measure found 6 and 7 shots where there are 7 and 8: the gift and the bread are one continuous picture of the same hands.

## Not proven

- That a planned sequence, a second height or a real move holds viewers longer. No video with a camera plan is uploaded.
- That the new planner makes a WHOLE video dynamic. Its first full use is the next video: `python tools/camera_pick.py plan
  <video>` before any scene code, then `python tools/qa_cine.py plan <video>` at 80 or more.
- The brief asked for the rebuilt Forgive seconds to score above the published ones. The measure gave 9.0 against 8.1 of 10
  from shot lengths alone, and no plan exists for either. That is no result (`02_SCORE_CHECK.md`).
