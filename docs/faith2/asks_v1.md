# ASKS: faith2 v1

Made by `tools/asks.py`. The note is below word for word, cut into numbered pieces. Every piece must belong to an
ask (or be listed under NO ASK with a reason). Fill in each ask AFTER looking at its strip of frames, BEFORE any fix.
Gate before delivery: `python tools/asks.py check faith2 --version v1`. Guide: `.claude/skills/owner-brief/SKILL.md`.

## THE NOTE, word for word

[S1] heres the audio so go ahead and do the rest without any stops to ask me questions just do it all without stopping can you make it the higher score then wasn't that our goal?

[S2] is the video not very engaging?

[S3] how can wee get this close to 90 and up out of one hundred?

[S4] use full effort do all that you can to make it that way and for all videos going forward and not allowing yourself to make a video settling on a score of less than 85 of 100.

[S5] implement the new skills as well and make videos very well like you have learned and incorporate all the photos you want making the video understandable and as clear as possible and all else that go into the videos

[S6] also make sure hands are completely fine everytime they are drawn on any video and dont have any hand come out incorrect or bad.

[S7] i really need this done right everytime i dont want to see any hand drawn wrong ever so do what you can to ensure this is done as well each video.

## NO ASK (pieces that ask for nothing, each with the reason)

(none)

## THE ASKS

Kinds: FIX (change it) | CHECK (look, then decide; say what was found) | IF (do it only if the condition holds; say
which way it went) | QUESTION (answer it in plain words FIRST in the reply) | KEEP (must not change) |
SWEEP (look everywhere for more; say what was looked at) | STANDING (a rule for every video: save it) |
HOW (an instruction about the way of working: obey it, close it with FOLLOWED).
Status: DONE | ANSWERED | KEPT | NOT DONE | RULE SAVED | FOLLOWED.

### A1 | HOW + QUESTION + FIX | no time given
pieces:      S1
he said:     "heres the audio so go ahead and do the rest without any stops to ask me questions just do it all without stopping can you make it the higher score then wasn't that our goal?"
verbs:       make
strip:       (none: no time in this piece, or no --final given)
sees:        The first cut (92.4 s) scored 79 for clarity with its opening judged GOOD. The new recording is 118.5 s; the whole video was rebuilt from it as version 2.
measure:     Clarity scored with nine fresh strangers on drafts 3, 8 and 9, then the count on the final picture; the opening judged blind by 18 viewers in six rounds.
same fault:  The same clarity faults were looked for in every beat (the map the tool prints), not only where the first cut lost people.
done when:   python tools/qa_clarity.py draft faith2 prints 89 or more with no hard gate, on the final file.
status:      DONE
proof:       docs/faith2/clarity/result_draft.json
told him:    Yes. Version 2 scores 89 out of 100 for clarity, up from 79, with no hard gate. I built it from your recording without stopping to ask.

### A2 | QUESTION | no time given
pieces:      S2
he said:     "is the video not very engaging?"
verbs:       (none found)
strip:       (none: no time in this piece, or no --final given)
sees:        The opening: rain, a knock, a door closed on a hungry man, the question WHY ISN'T FAITH ALONE ENOUGH? on screen from the first frame.
measure:     Blind viewers who saw only the first seconds, six rounds, 18 viewers, plus the fresh-eyes stranger on draft 10.
same fault:  The middle was checked too: the pace meter names three holds of five to six seconds where only the words change.
done when:   An honest one-word verdict from viewers who know nothing about the video.
status:      ANSWERED
proof:       docs/faith2/hook_verdict.json
told him:    Honest answer: the opening is GOOD, not VERY ENGAGING. Eighteen blind viewers in six rounds all said GOOD. The door picture and the question only join when the Bible page comes at 2.6 seconds.

### A3 | QUESTION | no time given
pieces:      S3
he said:     "how can wee get this close to 90 and up out of one hundred?"
verbs:       (none found)
strip:       (none: no time in this piece, or no --final given)
sees:        Where strangers stumbled in the first cut: the Greek card, Luther's return, the warning being old, the ending read backwards.
measure:     The eleven rows of the clarity score, each read after every round of strangers.
same fault:  Every row under full marks was opened, not only the lowest one.
done when:   The score is close to 90 and each remaining weak row is named.
status:      ANSWERED
proof:       docs/faith2/clarity/result_draft.json
told him:    By fixing what strangers stumbled on, one round at a time: 79, then 85, now 89. What keeps it under 90: one sentence brings two new things at once, and Luther's return still makes some viewers pause.

### A4 | HOW + STANDING + FIX | no time given
pieces:      S4
he said:     "use full effort do all that you can to make it that way and for all videos going forward and not allowing yourself to make a video settling on a score of less than 85 of 100."
verbs:       make
strip:       (none: no time in this piece, or no --final given)
sees:        No rule said a video may not go out under 85.
measure:     The rule text in docs/RULES_CURRENT.md and the corrections log; the memory file never-settle-under-85.
same fault:  The rule covers every channel's script and draft, not only this video.
done when:   The rule is written where every future session reads it, and this video is above it.
status:      RULE SAVED
proof:       docs/RULES_CURRENT.md
told him:    Saved as a rule for every video: nothing goes out under 85 for clarity, the aim is 90, and the script is scored with strangers before you record. Two skill files still wait for your unlock sentence.

### A5 | FIX | no time given
pieces:      S5
he said:     "implement the new skills as well and make videos very well like you have learned and incorporate all the photos you want making the video understandable and as clear as possible and all else that go into the videos"
verbs:       make
strip:       (none: no time in this piece, or no --final given)
sees:        Version 2 uses the clarity, camera-plan, story, question, fresh-eyes, phone and hand skills, and three real images: Cranach's Luther, the 1522 page, the papyrus copy of Romans.
measure:     Each skill's own check on the final file; every on-screen fact against the claim ledger.
same fault:  Every label and card was checked for plain English and for the phone's buttons.
done when:   The checks are run on the final file and each failing row is fixed or named with its reason.
status:      DONE
proof:       docs/faith2/fresh_eyes_v10.md
told him:    Done. Three real pictures are in, each with plain English beside it. Five blind reviewers found 20 real points; 14 are fixed, 4 were right as drawn, 1 was not a fault, 1 waits for the next script.

### A6 | CHECK + FIX | no time given
pieces:      S6
he said:     "also make sure hands are completely fine everytime they are drawn on any video and dont have any hand come out incorrect or bad."
verbs:       make
strip:       (none: no time in this piece, or no --final given)
sees:        Every hand in the final video cut out and enlarged: 164 of them, rig hands and hand-drawn close-ups.
measure:     Each hand opened at full size, then two blind reviewers who saw only the hand sheets, on four drafts (14, 15, 17 and the final).
same fault:  The same hand kinds were checked in every shot they appear in, and the first cut's drawing was compared so nothing old changed.
done when:   python tools/hand_gate.py check faith2 prints HAND GATE: PASS on the final file.
status:      DONE
proof:       docs/faith2/hands_v18.json
told him:    Done. All 164 hands were cut out and looked at full size, by me and by two blind reviewers, four rounds in all. Six hand faults were redrawn, the door hand in the first second among them. The gate passes on the final file.

### A7 | FIX | no time given
pieces:      S7
he said:     "i really need this done right everytime i dont want to see any hand drawn wrong ever so do what you can to ensure this is done as well each video."
verbs:       (none found)
strip:       (none: no time in this piece, or no --final given)
sees:        No tool forced a look at every hand before delivery.
measure:     tools/hand_gate.py self-test, and the checklist step E2H.
same fault:  The gate is for every channel that draws people, not only this video.
done when:   The gate exists, is in the checklist and the rules, and a video cannot be called done without it.
status:      RULE SAVED
proof:       tools/hand_gate.py
told him:    Saved as a rule with a tool: every video's hands are cut out, looked at full size and judged by two blind reviewers before you see it.

