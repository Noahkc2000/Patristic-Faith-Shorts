# Words and pictures together: the sync rules

What must be on screen when a word is said, what text may sit beside the voice, and what the camera does on a hard
line. Evidence: `docs/research/CLARITY_2027/raw/R1_learning_and_story.md` (part Q3) and
`raw/R3_depiction_and_craft.md` (parts Q2, Q6). Sizes, cover zones and the caption band stay with skill phone-screen;
how words are drawn stays with `src/engine/words/WordsKit.tsx` (guide 25); the camera itself with skill shot-design.

## What to do (ten lines)

1. For every line write the one to three things it NAMES (`says`). Each is in the picture of that line (`shows`).
2. The thing is on screen when its word STARTS. Never a whole sentence late.
3. The answer line and the turn get the strictest check: their picture shows that sentence and nothing against it.
4. The voice never repeats the picture, and the picture never contradicts the voice. The voice adds the why.
5. A label uses the voice's own key words, one to four of them, on or beside the thing it names.
6. At one moment: the caption and two other texts at most.
7. A text stays 0.4 s and 0.2 s a word, and never asks for more than 15 letters a second.
8. Read the screen with the sound off: do the big words alone say what the video means?
9. HOLD the camera on a hard line. Move on an easy one. One move, one idea, ended on its word.
10. A jump in place or time: an action, a sound or a word carries the viewer across.

## 1. The named thing is there when it is named (laws 8 and 9)

- Words with the matching picture: 34 % of the ideas recalled, against 11 % for the words alone. The two must arrive
  together. "Within the same sentence" is what the studies support. Our working number: on screen from 0.5 s before the
  word to its start; 0.6 s after the word ends is the latest.
- **When picture and voice disagree, viewers keep the picture and lose the words.** A correct voice does not save a
  wrong picture. This was the cause of our worst misses: the sin draft's NO HIDING over two hidden heads, the faith
  draft's "a body that doesn't breathe" over a man breathing and eating.
- A pleasant general picture (a sunset, a church, a face) under a line about something else is close to a black
  screen for understanding.
- A cut-away from a speaker returns within 2 seconds (the mouth rule in `CLAUDE.md`).
- The three-line script is the first place to check: read each `[VISUAL]` against its `AUDIO`. Our worst clash was
  written there before any drawing.

How "the voice never repeats the picture" and "the picture shows the sentence" live together: the PICTURE shows the
thing and the act the line names; the VOICE gives what cannot be seen: the reason, the cost, the name, the number.
"He shuts the door" over a door shutting is wasted. "You wish him well" over the door shutting is the two working.

## 2. Text beside the voice (law 11)

| Text | Allowed | Rule |
|---|---|---|
| Captions | always | short chunks; exactly the spoken words; a name never split across two chunks; never the brightest thing in a frame that must be read |
| A label on a person or a thing | when the picture cannot name it | the voice's key words, 1 to 4; on or beside the thing, moving with it; while it is up, nothing else new |
| A verse card | when the verse IS the proof | the words being read light up as they are read; the reference small; plain English in easy letters (the readable-text rule) |
| A stamp (two or three big words) | for the turn or the answer | the voice's own words; it must read right ALONE |
| The question headline | from frame 0 | skill instant-question |
| An old page or a foreign word | as proof only | its key words in large plain English beside it |

- On-screen words in very different words from the voice: 28 % recalled, against 45 % for the voice's own short
  words. Never a second message under the voice.
- Captions themselves cost almost nothing, and a silent viewer has nothing else. They stay.
- Good readers keep up with about 20 letters a second, and then the words take half their looking time. A text that is
  not being spoken gets 15.
- Our miss, kind 15: in the sin draft the stamps SIN / GOD and SO GOD LEFT, read without sound, said what the video
  denies. In the plan, write what the screen reads alone in `reads_alone`.

## 3. The camera on a hard line (law 4)

- The hardest one or two sentences are named in the meaning sheet (`hard_lines`). On each: the camera holds, one
  thing is on screen, no new label arrives, and a short quiet follows the line (0.25 s or more).
- Movement helps only when the movement IS the message. A push or a drift under a hard sentence takes attention the
  sentence needs.
- A change is shown as held before, a quick turn, held after, with the camera still.
- Everything else about the camera for understanding (place before detail, cause and effect in one frame, the halves
  of a comparison framed alike, counted things apart): `.claude/skills/shot-design/references/CAMERA_FOR_UNDERSTANDING.md`.

## 4. Across a cut (law 12)

- The mind files each moment under time, place, person, cause and goal. A cut that changes three or more of these at
  once is a hard join: its first line is short, and no new name comes with it.
- Carry the viewer with one of these: an action that runs over the cut (a hand reaches, a hand takes), a look, a
  pointing hand, a spoken word that names where we are going, or one sound that runs across both shots. Not the sound
  of the new place a second early: on the Christian channel what is seen is heard, never early.
- Cutting inside one scene is cheap. The costly thing is a new place.
- Put what the viewer must remember ON SCREEN at the cut, not in the middle of the shot before it.

## 5. With the sound off, and with the picture off

Many people watch without sound, mostly in public; they understand almost as much, with more work and less fun.
- MUTE: the pictures and the big words must give the message and the chain. Captions carry the rest.
- SOUND ONLY: the script must stand alone. A reason that exists only as a label is missing for a listener.
- The two must not contradict each other. Criterion 10 of the score.

## 6. Checks

- `python tools/qa_clarity.py plan <video>`: `SAID-NOT-SHOWN`, `SHOWN-LATE`, `LABEL-OTHER-WORDS`, `LABEL-TOO-SHORT`,
  `TOO-MANY-TEXTS`, `READS-WRONG-ALONE`, `HARD-LINE-NO-HOLD`, `JUMP-NO-DEVICE`, `TWO-YEARS`.
- `python tools/qa_clarity.py draft <video> --probe out/qa/<Comp>_probe.json` reads the words really on screen:
  `TEXT-TOO-SHORT`, `TEXT-OTHER-WORDS`, `TOO-MANY-TEXTS`.
- The strangers on MUTE and on SOUND ONLY, compared.

## 7. Honest limits

- No source gives a limit in tenths of a second for picture and word. Ours are working numbers.
- The probe sees words, not pictures. Whether the THING is on screen at its word is checked from the plan and by the
  strangers, not measured.
- The reading speeds come from subtitle studies on wide screens.
