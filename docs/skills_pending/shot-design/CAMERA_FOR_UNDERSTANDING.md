# Camera for understanding: the frame that makes the line clear

(Waiting: this page belongs at `.claude/skills/shot-design/references/CAMERA_FOR_UNDERSTANDING.md`. The app's safety check blocked
the write on 2026-12-28. Until it is moved, read it here.)

## What to do (ten lines)

1. Before any move is chosen, ask of every line: WHAT MUST THE VIEWER SEE to understand this sentence? Write it in the plan as `key`.
2. When the key word is said, that thing is in the frame, large, near the centre, and the camera is at rest (hold, or the end of a slow push).
3. Say and show together: the thing appears from 0.2 s before its word to 0.3 s after. Never a sentence early, never a sentence late.
4. Two things compared are framed ALIKE: same size, same height, same lens. Then the eye sees only the difference.
5. Things to count: four at most in one look. More are shown in groups, or counted one by one with the voice.
6. A new person or a new place gets a frame that shows who or where, before any close detail of it.
7. Flat pages, cards and hands are not people. After three in a row, the next shot is a face: who reads this, who cares?
8. A camera move never starts on a key word and never ends after it. Move between the key words, rest on them.
9. No reason for a move means HOLD. A drift with no reason is still a move.
10. `python tools/qa_cine.py plan <video>` scores this as "A clear frame" (20 of 100). `python tools/qa_clarity.py plan <video>` checks that the picture shows what the line names.

## Why (the evidence, and how strong it is)

The research index is `docs/research/CAMERA_2027/01_RESEARCH.md`. The three findings with the strongest evidence behind them:

| Finding | What it means for a shot |
|---|---|
| People understand better when the words and the picture of the same thing come together | the thing is on screen when its word is said (rule 3) |
| Things that are compared are judged better when they are lined up alike | twin frames (rule 4) |
| People take in about four things at one glance | group or count (rule 5) |

These come from studies of learning and of seeing, not from tests on Shorts. They agree with what the owner has said about our own
videos: of his seven dislikes on record, four were about not seeing or not understanding something. None was "boring" or "flat".

## The questions for each line

| The line | The frame it needs |
|---|---|
| names a thing (a jar, a coin, a word on a page) | an insert or a close shot of it, at rest, on the word |
| names a person for the first time | the person whole or from the waist up, with what tells us who they are; the name tag when the voice says the name |
| says WHERE | a wide frame before the close ones; a map only when the route is the point |
| compares | twin frames, then one shot of the part that differs |
| counts | the things laid out so they can be counted, the count on screen beside the last one |
| gives a reason ("because") | the cause in the frame, before or with the effect; never the effect alone |
| turns the story ("but") | a new frame: a cut to a new size or height, so the eye feels the turn |
| is the answer | a held frame, the answer large, nothing else moving |

## When clarity and energy pull apart

Clarity wins (the channel's order: truth, reverence, clarity, then engagement). In practice they rarely fight:
- the move goes BEFORE the key word and brings the camera to rest on it;
- the fast shots go on the beats that only need to be felt;
- the held frame on the answer is strong because the shots before it moved.

## Faults seen in our own videos (2026-12-28 audit, `docs/research/CAMERA_2027/00_AUDIT.md`)

- Six flat inserts in a row with no face (faith, 0:28 to 0:52).
- A whole video with no close shot of a face.
- A year printed on the picture that is not the year the voice says.
- A person seen only from behind while the line is about what they feel.
- A drift on every shot, so that no shot is marked as the one that matters.

## Not proven

- That these rules raise how long viewers stay on OUR videos. No upload has tested them yet.
- The timing window in rule 3 is taken from studies of narrated lessons. On a Short it is our best reading, not a measured number.
- "Three inserts, then a face" is our own rule of thumb from one video.
