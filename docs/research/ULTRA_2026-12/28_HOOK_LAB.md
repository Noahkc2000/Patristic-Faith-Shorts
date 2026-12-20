# T28 · Hook lab: the first seven seconds, and the packaging

Date: 2026-12-20 · Christian channel · a planning tool (no video is changed)

## 1. The idea, in plain words

Until now a video had ONE opening idea: the first one that came to mind. It was scored, and if it passed it was built.
The hook lab makes the choice on purpose: write FIVE first frames, rank them, write down why the winner won, and write
down what we expect to happen, before anything is drawn.

One command: `python tools/hook_lab.py <video>` (add `--log` to put the prediction in `docs/opener_log.md`).
It reads `docs/<video>/hook_lab.json` (`--template <video>` prints one to fill in) and writes `docs/<video>/hook_lab.md`.

## 2. What it checks

| Part | What | How |
|---|---|---|
| Meaning | each candidate's plan (who the eye lands on, is it the person line 1 is about, is a known figure shown and named, does the first cut keep them, when the first proof comes) | `tools/hook_scorecard.py` on the script |
| Picture | light (luma 55, range 120), where the eye is PULLED (saliency), how much of that pull sits under YouTube's own title and buttons, and the phone test (the frame shrunk to phone size: how much of the headline's edge contrast is left) | measured on the candidate's picture, when it has one |
| Headline | 7 words or fewer; shares a word with line 1; is not simply line 1 again; does not lie over a head | from the words and the boxes |
| By eye | anything a person sees that no number catches | written into the candidate as `by_eye` |
| Rank | the scorecard's points, minus 4 for each fault; a tie goes to the earlier proof | |
| Thumbnails | three; 3 words or fewer; each adds a word the title does not have; no bait words; each says what in the picture PROVES the words | |
| Titles | 60 letters or fewer; not all capitals; holds the words people type, inside the first 40 letters | against `search` phrases |
| Prediction | "stayed to watch", as a band | a straight line through our three measured videos |

A candidate may carry its own `script` when it needs a different first line. It is then scored, shown in brackets and
marked NEEDS A SCRIPT CHANGE. The tool never picks it by itself: that is the owner's decision.

The saliency used is the "spectral residual" method (Hou and Zhang, 2007): it finds what stands out from the
picture's own average look. It is a rough stand-in for where an eye goes first, not an eye tracker.

## 3. First run: the Bury video

Six first frames were written and drawn as rough block-figure frames with the animatic tool (who is in the frame, how
big, where the words sit).

| Rank | First frame | Score | What decided it |
|---|---|---|---|
| 1 | **B** The son close, facing us, pointing home; Jesus behind his shoulder. Headline: LET ME BURY MY FATHER FIRST | 95 | Line 1 says "a son" and the eye lands on a son; the one he asks is in the same frame; the headline is his own words |
| 2 | E The son between two ways, from the side | 83 | The tall frame is too narrow: with the son readable, Jesus and the path are out of the picture |
| 3 | C Jesus close, with the hard saying as headline | 72 | The voice says "a son asks" while the screen shows Jesus and His answer |
| 3 | D The funeral leaving the gate | 72 | Strangers; the first cut leaves them; and it tells the viewer the father is dead |
| 5 | A Through the son's eyes (**the animatic's plan today**) | 68 | The son is never seen; the headline is only line 1 again, and it lay across Jesus' face |
| (6) | F The same frame as C, with the script's first two lines swapped | 94 | Scores almost as high as B, but needs a script change |

**The pick is B.** Its first rough frame had one fault (the headline lay on the son's head), which was fixed by
framing his eyes at 36 % of the height and drawn again; Jesus also had to move close behind his shoulder, because a
step further out He was off screen.

**The prediction, logged before the video exists:** hook score 95, stayed to watch **64 to 72 %**.
**The one change being tested:** the person the eye lands on is the person line 1 is about, and he is NOT famous;
Jesus is in the same frame behind him. Santa and Goliath opened on the famous figure himself.

**The honest risk in B.** Our worst opening (Forgive, 50 %) put a stranger in front. B's biggest face is also a stranger.
The difference is that Jesus is in the same frame and the headline is a line of Scripture. If B lands under 64 %, the
lesson is that the famous face must be the BIGGEST thing at frame 0, and candidate F (or C) becomes the rule.

**What this means for the Bury plan.** The animatic (task 24, four versions) opens on A. Before Bury is built its first
shot should change to B: the same place, the same people, and the first cut (over the son's shoulder to Jesus as He
answers) stays as it is.

**Thumbnails:** ME FIRST? (the word FIRST ringed in the verse) · HEARTLESS? (the funeral going one way, Jesus standing
still) · STILL ALIVE? (the old father alive at his door; the question mark keeps it as strong as the evidence).
**Title:** Why Did Jesus Say "Let the Dead Bury Their Dead"? (49 letters; the search words in order).

## 4. Rules learned

1. **The first idea was the worst of the five.** The planned opening scored 68. Nobody would have known without
   writing four more.
2. **A point-of-view opening hides the person line 1 is about.** A hand does not read as "a son" at phone size.
3. **A headline that repeats line 1 is a second copy.** Use the words the picture needs: here, the son's own request.
4. **A big head and a headline want the same place.** At a close size the head runs from about 15 to 45 % of the
   height. Put the eyes near 36 % and the headline above the hair, or the eyes near 28 % and the headline below the chin.
5. **Two people in a first frame must stand almost in line with the lens.** The tall frame is about 24 degrees wide.
6. **An example is a bad first frame when the video takes it back.** A funeral says "the father is dead".
7. **A thumbnail's words are as strong as the evidence.** "STILL ALIVE?" with its question mark, not "NOT DEAD YET".
8. **Sometimes the best opening needs the script to move.** The tool shows that, and leaves the choice to the owner.

## 5. Honest limits

1. **The prediction rests on three videos.** A straight line through three points. The band (8 points wide) is a
   guess at the error, not a measured one. It is written down so that being wrong teaches something.
2. **55 of the scorecard's 100 points are judgements** (is this the same subject? is this figure known?). Filled in
   honestly they ranked our real videos correctly; filled in kindly they are worth nothing.
3. **The Bury candidates are rough block-figure frames.** They test who is in the frame and where the words sit. They
   cannot test light, faces or acting. When real first frames exist, give them to the lab again as `image` or `video`.
4. **Saliency is a rough stand-in for the eye.** It favours contrast and edges. A face it rates low may still win the
   eye, because people look at faces first.
5. **The phone test measures blur, not reading.** It says how much of the letters' edges survive a phone-size view.
   It does not read the words (no text-reading program is installed on this PC).
6. **The search phrases for Bury were written from knowledge, not measured.** Check them against YouTube's own search
   suggestions before upload. The lab only compares words.
7. **No study of other channels' first frames was done for this task** (to save usage). The task asked for one. The
   rules used are the ones already researched in `docs/research/RETENTION_MAX_RESEARCH.md` and
   `docs/research/FIRST_2_SECONDS_RESEARCH.md`.
8. **Shorts thumbnails matter little in the swipe feed** (frame 0 is what is seen there). They show in search, on the
   channel page and in subscriptions.

## 6. Files

| File | What |
|---|---|
| `tools/hook_lab.py` | The lab (one command; `--template`, `--picture <image>`, `--log`) |
| `tools/qa_hook_lab.py` | Self-test, 24 checks |
| `docs/bury/hook_lab.json`, `hook_lab.md` | The first run |
| `docs/bury/hook_line1_F.txt` | The script with its first two lines swapped (candidate F only; a proposal) |
| `docs/opener_log.md` | The logged prediction |
