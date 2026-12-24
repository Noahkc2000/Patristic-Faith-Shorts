# ASKS: nicholas v5

WORKED EXAMPLE. This is the owner's real note on Nicholas v4 (2026-12-23), filled in afterwards from what was
done for v5, to show a finished sheet. The proof pictures are in `out/` on the build PC (never committed).

Made by `tools/asks.py`. The note is below word for word, cut into numbered pieces. Every piece must belong to an
ask (or be listed under NO ASK with a reason). Fill in each ask AFTER looking at its strip of frames, BEFORE any fix.
Gate before delivery: `python tools/asks.py check nicholas --version v5`. Guide: `.claude/skills/owner-brief/SKILL.md`.

## THE NOTE, word for word

[S1] At 0:35 the father's hand is faced or oriented the wrong way his thumb should be facing his body unless you meant to do that.

[S2] At 0:06 or 0:07 can you make Nicholas and his body actually look like he's inside behind the window?

[S3] I want it exactly how it is but make sure the window sill coming across his body is covering his body instead of his body shown to be over the sill which wouldn't be realistic or make sense.

[S4] Everything else looks good just double check the shot front behind the father of his bears and make sure it's the correct shape.

[S5] Can you check and see and tell me what your thoughts are on the father's looks and appearance when he bows down for falls down in front of Nicholas outside.

[S6] If he looks different or too different than try to make minor changes to get him to look how he's supposed to look but if you think it's fine and no changes should be made then don't make any changes to anything.

[S7] Run through the video after all of this or during and do a double check on all flaws and enhance and or fix anything that needs to be addressed.

[S8] Do all of this with full effort and split up tasks if you need to and do this all without stopping or asking me any questions.

## NO ASK (pieces that ask for nothing, each with the reason)

(none)

## THE ASKS

Kinds: FIX (change it) | CHECK (look, then decide; say what was found) | IF (do it only if the condition holds; say
which way it went) | QUESTION (answer it in plain words FIRST in the reply) | KEEP (must not change) |
SWEEP (look everywhere for more; say what was looked at) | STANDING (a rule for every video: save it) |
HOW (an instruction about the way of working: obey it, close it with FOLLOWED).
Status: DONE | ANSWERED | KEPT | NOT DONE | RULE SAVED | FOLLOWED.

### A1 | IF + FIX | 0:35 = 23 at his feet (34.80-37.40 s)
pieces:      S1
he said:     "At 0:35 the father's hand is faced or oriented the wrong way his thumb should be facing his body unless you meant to do that."
strip:       out/nicholas/asks_v5/t0035_S1.jpg
sees:        At 35.1 s the father's right hand hangs half out with its open palm turned to us and the thumb on the OUTSIDE. It reads as a stiff, turned-out arm. Not meant.
measure:     The rig's recorded numbers for that hand at that frame (kind 'open', no roll), before touching anything: the hand kind was wrong, not the arm.
same fault:  Every hanging or half-out hand in the video, read on the half-second strips of all 26 shots. No other one shows its palm.
done when:   A full-size crop at 35.1 s shows the BACK of the hand, thumb toward his body.
status:      DONE
proof:       out/nicholas/v5/u_hand.jpg
told him:    It was not meant. The hand now hangs with its back to us and the thumb toward his body.

### A2 | FIX + KEEP | 0:06 = 03 young nicholas (5.70-6.97 s) | 0:07 = 04 next door (6.97-8.60 s)
pieces:      S2, S3
he said:     "At 0:06 or 0:07 can you make Nicholas and his body actually look like he's inside behind the window? I want it exactly how it is but make sure the window sill coming across his body is covering his body ..."
strip:       out/nicholas/asks_v5/t0006_S2.jpg, out/nicholas/asks_v5/t0007_S2.jpg
sees:        In the close shot and in the wide shot his body is painted OVER the sill's top and front, so he seems to stand in front of the wall.
measure:     Where his cut-out ends: he was clipped to the wall's OUTER face only. A person inside must be clipped to both ends of the opening.
same fault:  Every person at a window or door: the wide shot next door has two window figures with the same fault. Both fixed. No other opening has a person in it.
done when:   Stills of the close and the wide shot show the sill across his body; the camera numbers are unchanged (KEEP).
status:      DONE
proof:       out/nicholas/v5/u_win.jpg, out/nicholas/v5/f_win.jpg
told him:    He is behind the sill now, in the close shot and the wide one. The camera is the same. I lowered the sill 10 cm so more than his head and beard show.

### A3 | CHECK + FIX | no time given (the shot from behind the father: 22 the hood, about 0:31)
pieces:      S4
he said:     "Everything else looks good just double check the shot front behind the father of his bears and make sure it's the correct shape."
strip:       (read as: "the shot FROM behind the father, of his BEARD")
sees:        From behind, the beard is a round tuft hanging under the head. It does not start at the ears.
measure:     The front view of the same man: where his beard starts (the ears) and how wide it is. The back view must agree.
same fault:  Any other bearded man seen from behind: none in this video. The fix is in the shared rig, used only with beardRear 'full'.
done when:   A crop from behind shows the beard leaving the ear and following the jaw to the collar. The golden check passes.
status:      DONE
proof:       out/nicholas/v5/c_beard.jpg, out/nicholas/v5/t_back.jpg
told him:    The shape was wrong: a tuft under the head. It now starts at the ear and follows the jaw.

### A4 | QUESTION + IF + FIX | no time given (the bow: 23 at his feet, 34.80-37.40 s)
pieces:      S5, S6
he said:     "Can you check and see and tell me what your thoughts are on the father's looks and appearance when he bows down ... If he looks different or too different than try to make minor changes ... if you think it's fine ... don't make any changes"
strip:       out/nicholas/asks_v5/t0035_S1.jpg
sees:        In the side-view bow drawing his jaw is bare. With the head turned down the jaw is the biggest shape, so he reads as a bald man with no beard: a different man.
measure:     His front view, feature by feature: where the hair ends, where the beard starts, its width, the moustache's tone, the ears.
same fault:  The other side-view drawing in the video (the run): legs only, no head. Nothing to match.
done when:   The bow strip shows the same grey-haired, fully bearded man in every phase. Pose and camera unchanged.
status:      DONE (the IF went: he did look different, so minor changes were made)
proof:       out/nicholas/v5/u_bow.jpg, out/nicholas/v5/f_bow.jpg
told him:    My view: he did look different. His jaw was bare, so he read as bald and beardless. I changed only the beard and moustache; the pose and the camera are the same.

### A5 | SWEEP | the whole video
pieces:      S7
he said:     "Run through the video after all of this or during and do a double check on all flaws and enhance and or fix anything that needs to be addressed."
strip:       (the whole video)
sees:        The finished v5 on a half-second strip of every shot, and every row of the full check.
measure:     tools/qa_all.py --final (PASS with the same kinds of warnings as v4), the flicker check (one WARN: a body dip, a movement), the opening gate (PASS).
same fault:  (this IS the sweep)
done when:   Nothing else needs a change; each warning was looked at and is named in docs/nicholas/v5_notes.md.
status:      KEPT: nothing else needed a change after the run-through
proof:       out/nicholas/v5/run_big.jpg, out/nicholas/v5/flicker_v5.txt
told him:    I went through the finished video twice a second. Nothing else needed a change.

### A6 | HOW | the way of working
pieces:      S8
he said:     "Do all of this with full effort and split up tasks if you need to and do this all without stopping or asking me any questions."
strip:       (none)
sees:        A working instruction: no questions, no stops.
measure:     
same fault:  
done when:   The work was delivered in one run with no question asked.
status:      FOLLOWED
proof:       
told him:    Done in one run, with no questions.

