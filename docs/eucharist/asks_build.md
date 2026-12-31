# ASKS: eucharist build

Made by `tools/asks.py`. The note is below word for word, cut into numbered pieces. Every piece must belong to an
ask (or be listed under NO ASK with a reason). Fill in each ask AFTER looking at its strip of frames, BEFORE any fix.
Gate before delivery: `python tools/asks.py check eucharist --version build`. Guide: `.claude/skills/owner-brief/SKILL.md`.

## THE NOTE, word for word

[S1] okay go ahead and make the video best you can, high quality and good shots, camera and animations like you have learned

[S2] how much longer? can we make this within the 5-8 hours?

[S3] make the hands good or im going to literally lose it. you know how to do this and how i want them made.

[S4] for the rest of the render should i set this on medium to go faster?

## NO ASK (pieces that ask for nothing, each with the reason)

(none)

## THE ASKS

Kinds: FIX (change it) | CHECK (look, then decide; say what was found) | IF (do it only if the condition holds; say
which way it went) | QUESTION (answer it in plain words FIRST in the reply) | KEEP (must not change) |
SWEEP (look everywhere for more; say what was looked at) | STANDING (a rule for every video: save it) |
HOW (an instruction about the way of working: obey it, close it with FOLLOWED).
Status: DONE | ANSWERED | KEPT | NOT DONE | RULE SAVED | FOLLOWED.

### A1 | FIX | the whole video
pieces:      S1
he said:     "okay go ahead and make the video best you can, high quality and good shots, camera and animations like you have learned"
verbs:       make
strip:       out/eucharist/fix1/final_strip.jpg
sees:        The finished video, 94.2 s, 44 shots: the walk-out, the hillside, the synagogue, John's page in Greek, the last supper, Ignatius on the ship, the Sunday in Rome, the empty room.
measure:     Every check was run on the delivered file before it was called done: the opening gate, the phone check, the six proofs, the first-cut check, the people check, clarity with strangers, the camera plan, loudness, and one blind review.
same fault:  Each fault found in one shot was looked for in the others built from the same part: the ghost second hands (three shots), the name under the app's buttons (every label), the cut letters on the page (both page shots).
done when:   The final file plays whole (94.2 s, 2826 frames, sound under it) and the checks print their PASS lines.
status:      DONE
proof:       out/eucharist/fix1/final_strip.jpg
told him:    The video is built from your recording: 94 seconds, 44 shots, the camera planned shot by shot, every check run on the file you get.

### A2 | QUESTION | no time given
pieces:      S2
he said:     "how much longer? can we make this within the 5-8 hours?"
sees:        A question about time.
measure:     The clock: the recording arrived 13:11.
same fault:  (a question)
done when:   He has the honest hours.
status:      ANSWERED
proof:       docs/eucharist/youtube.md
told him:    No. It took about sixteen hours, not five to eight. Twelve rounds on the hands, the clarity rounds and a last fix round after the blind review are what pushed it over.

### A3 | FIX + SWEEP | every hand in the video
pieces:      S3
he said:     "make the hands good or im going to literally lose it. you know how to do this and how i want them made."
verbs:       make
strip:       out/hands/eucharist_v12/sheet_01.jpg
sees:        Every hand of 40 px or more, cut out of the delivered file and enlarged, plus the eleven hand-drawn close-up hands.
measure:     Two blind reviewers looked at every hand over twelve rounds (twelve drafts; in the last two rounds only the pictures that had changed went to fresh reviewers) before any cause was chosen; each named fault was opened at full size.
same fault:  A fault on one hand was looked for on every hand of the same kind (every held thing, every hand at a sleeve, every hand of a seated or turned person).
done when:   python tools/hand_gate.py check eucharist --tag v12 prints PASS on the delivered file.
status:      DONE
proof:       docs/eucharist/hands_v12.json
told him:    Every hand was cut out and looked at by me and by two blind reviewers, twelve rounds. Redrawn: the loaf hold, the giving hand, the bread hand, the old woman's hold, the carrying hands, the writing hand, five ghost or crossed hands.

### A4 | QUESTION | no time given
pieces:      S4
he said:     "for the rest of the render should i set this on medium to go faster?"
sees:        A question about the model setting.
measure:     What takes the time: the PC drawing frames, not the model thinking.
same fault:  (a question)
done when:   He has the answer.
status:      ANSWERED
proof:       docs/eucharist/youtube.md
told him:    No. The render speed is your PC, not the setting. Lower effort would only make the fixes worse.
