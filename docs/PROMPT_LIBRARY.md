# Prompt library: what to type, in plain words

Copy a prompt, change the words in CAPITALS, send it. Each one tells Claude which path to follow, so you do not have to
remember tool names. Christian channel unless the prompt says otherwise.

## 1. A new video, from an idea

```
New video. Idea: YOUR IDEA IN ONE LINE.
Follow the build checklist from the start (python tools/checklist.py).
Stop and show me only these: the script with its four-aims block, the five first frames with your pick,
and the performance sheet with the text to record. I will send three takes.
```

## 2. A new video, when I have no idea yet

```
Give me five ideas for the next video from docs/VIDEO_IDEAS_GROWTH_2026-12.md that are different in shape
from the last three videos. One line each, the hook line, and why a stranger would stop for it. Recommend one.
```

## 3. Write or fix a script

```
Write the script for: YOUR IDEA. 38 to 46 seconds. The answer must be the last line.
Run the script checker, the stranger test and the picture board, and show me the gate block.
Tell me every line where the stranger was lost.
```

```
Here is my script. Do not rewrite it. Score it, run the stranger test, and tell me the three weakest lines
and what you would change in each, one at a time.
PASTE THE SCRIPT
```

```
Write the story for: YOUR IDEA, as a beat sheet. Start with who wants what and what they can lose.
Show me the story block and the score, and read me only the BUT / THEREFORE chain.
Tell me in which beats the voice only repeats the picture, and where you would put the silence.
```

## 4. I recorded the voice

```
Here are my takes for VIDEO NAME. Run speech-to-text on each, then the take picker.
Tell me which take to use, which lines to take from another take, and which lines I should listen to first.
Do not stretch or speed up anything.
```

## 5. Build it

```
Build VIDEO NAME. The script and the voice are approved.
Animatic first with the real voice; then build scene by scene through the one switch and the kits.
Check and fix as you go. Do not ask me about anything a rule already covers.
Send me the draft with a short "Caught and fixed" list.
```

## 5b. Build it to the six proofs (the standard for every new video, added 2026-12-21)

Paste this with your idea. It names no video, so it works for all of them.

```
New Christian video: <idea>. Follow the build checklist (python tools/checklist.py <video>) and load instant-question,
swipe-stopper and channel-vision first. Do not build new tools or skills in this session.

This video shows the SIX PROOFS (.claude/skills/apostolic-shorts/references/SIX_PROOFS.md). Plan for them at script time:
give the shot table a "hands" column and a "face" column, write the colour script before any scene code, and write the
want and the stake in one line each.

When the draft is rendered run:  python tools/qa_six.py <draft.mp4> --name <video> --comp <Comp>
Fix what can be fixed. Then give me: the six-proofs block, the 2-second sheet with YouTube's cover zones drawn on, the
colour barcode, the scores, and a "Caught and fixed" list. Tell me plainly which of the six were not fully met and why.
Change ONE thing about the opening compared with the last video and log the prediction before you build.
```

What the six are, in plain words: (1) the first second is something happening, not a label on a person standing;
(2) hands are doing something in every shot; (3) the shots are different KINDS of shot; (4) the colour changes at least
three times; (5) never more than the caption and two other things to read; (6) people have the place's light on them, a
shadow under them and a face that changes.

## 6. Fix one thing in a video

```
In VIDEO NAME at TIME (for example 0:21): WHAT IS WRONG, in your own words.
Fix that shot only, re-render only those frames, and send me a before and after picture.
Then check whether the same mistake is anywhere else in the video.
```

## 7. Review a draft hard

```
Review VIDEO NAME as if you had never seen it. Watch a one-frame-a-second sheet of the whole video,
then full-size frames of every weak second. Use the owner's-eye checklist.
Give me the ten worst things, worst first, each with its time and a picture. Do not fix anything yet.
```

## 8. A thumbnail

```
Make three thumbnails for VIDEO NAME, three words at most each, a different idea in each.
Show them side by side at phone size and tell me which you would use and why.
```

## 9. Title, description, pinned comment

```
Write the upload text for VIDEO NAME: three titles, the short description with one sources line and three
hashtags, the pinned comment with the full sources and one honest question, and the captions file.
Run the package check and the upload checklist. Remind me which boxes to tick.
```

## 10. My numbers came in

```
Numbers for VIDEO NAME, uploaded DATE:
stayed to watch XX %, average viewed XX %, views XXXX.
Curve (seconds : percent still watching): 0:100, 5:XX, 10:XX, 15:XX, 20:XX, 30:XX, 40:XX
Put them in the numbers file, make the second-by-second sheet beside real frames, and tell me in plain words:
where did people leave, what was on screen and being said then, and the ONE thing to change next time.
```

## 11. A look change I have to approve

```
Show me the sample sheet for NAME OF THE CHANGE (for example: the light plan, longer step, adult proportions).
Before and after, on real shots from a finished video, at phone size. Tell me what gets better and what could
look worse. Do not switch it on until I say yes.
```

## 12. Sound

```
Rebuild the sound of VIDEO NAME with the sound planner and the automatic foley.
Make the blind test files for my phone (X and Y at the same loudness). Do not tell me which is which.
```

## 13. Where are we?

```
Run the build checklist for VIDEO NAME and tell me in five lines: what is done, what is missing,
what is waiting for me, and what you will do next.
```

## 14. The other channels

```
Jobs channel. Animate a scene about JOB NAME. Use only the Jobs rules.
```

```
Hard to Fathom. New video idea about SUBJECT. Use only the 3D channel rules.
```

## Words that help

- "Do not ask me, follow the rules" = fix what a rule covers without stopping.
- "Show me before you build" = stop after the plan.
- "Only this shot" = touch nothing else.
- "As a stranger" = judge it without what you already know.
- "In plain words" = no tool names in the answer.
