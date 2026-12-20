# 24 · Animatic first, then build (Ultra task 24)

Date: 2026-12-20. Christian channel. A planning tool: it draws no finished frame and changes no finished video.

**The goal:** find weak shots before hours are spent drawing them.

**What was built:** a tool that turns a shot list written at script time, plus the word timings, into the whole video in
rough form in about a minute: block figures the size of the real figure, seen through the real camera of every shot, the
real captions, the words on screen, the voice when there is one. A review reads the same plan and reports on clarity,
rhythm, coverage, the hook and every cut. A library of planned transitions says when each one fits.

**The proof:** the Bury script ("Let the dead bury their own dead") was made into an animatic, reviewed, and changed
three times before any scene code. Version 1, the script's own shot table, had 3 failures and 19 warnings. Version 4 has
none. The record is `docs/bury/animatic_review.md`.

---

## 1. Short research (from practice; no new web search was run for this task)

**Storyboard and animatic practice in feature and TV animation.**
- A storyboard is the shot list as drawings. An animatic (also called a story reel) is those drawings cut to the real
  length with a scratch voice. Studios rebuild the reel many times, because a drawing costs minutes and a finished shot
  costs days. The reel is judged with rough drawings on purpose: if the story does not work rough, polish will not save it.
- What a reel is judged on: is it clear what is happening and who it is happening to; does each shot bring something
  new; does the length of each shot feel right against the voice; does the important moment get room.
- What a reel cannot judge: acting detail, light, colour, sound mix. Those have their own passes later.
- The habit that matters most: change the reel, not the opinion of it. Every screening ends with a list of changes, and
  the next reel shows them.

**Walter Murch's rule for a cut** (In the Blink of an Eye). A cut is judged on six things, in this order of weight:
emotion 51 %, story 23 %, rhythm 10 %, eye trace 7 %, the flat picture (screen direction) 5 %, the three-dimensional
space 4 %. His point is the order: give up the lower ones before the higher ones. A cut that is right for the feeling
and breaks continuity is a better cut than one that keeps continuity and loses the feeling. He also noted that people
blink where a thought ends, so a cut wants to sit where a thought ends.

**Edit rhythm.**
- Cut on the edge of a word, just before the word the new picture belongs to, not in the middle of a word.
- Vary shot length. A short shot before a long one makes the long one land. Four shots of one length in a row read as a
  metronome.
- Pace follows intensity: shorter shots toward the turn. The one exception is the payoff, which may be held.
- A cut needs a reason: a new subject, a new size, a new place or new words. A cut that brings nothing new is noise.
- For this channel's Shorts the numbers are already set elsewhere and the review uses them: something changes every
  1.5 to 3 s, nothing is unchanged past 4 s, the average shot is 1.8 to 2.8 s.

---

## 2. How to use it

```
1. python tools/estimate_timings.py voiceover/scripts/<video>.txt <video>     (or sync the real voiceover)
2. write docs/<video>/animatic.json                                           (copy docs/bury/animatic.json)
3. npx tsx tools/make_animatic.ts docs/<video>/animatic.json                  review only, seconds
4. npx tsx tools/make_animatic.ts docs/<video>/animatic.json --render         + the animatic and a contact sheet, about a minute
5. look at out/animatic/<video>_<version>_sheet.jpg and the mp4, change the shot list, raise "version"
6. npx tsx tools/make_animatic.ts docs/<video>/animatic.json --render --diff docs/<video>/animatic_v1.json
7. python tools/qa_camera_plan.py --name <video>                              the camera checks, on the plan
8. write docs/<video>/animatic_review.md (what was found, what was changed). Only then write scene code.
```

Other switches: `--say` prints every cut with its score, `--pace 157` sets the speaking pace for estimated timings (the
default when no voice file exists), `--words <file>`, `--voice <file under public/>`, `--no-shots`.

The tool writes `out/animatic/<video>_<version>_plan.json`, `..._review.txt`, `..._changes.txt`, `....mp4`,
`..._sheet.jpg`, and `docs/<video>/shots.json` (the plan as a shot table, which the camera checks read now and compare
with the finished picture later).

### The shot list

```json
{
 "video": "bury", "version": "v4", "tail": 0.5,
 "cast":   {"jesus": {"name": "Jesus", "holy": true, "aliases": ["Jesus"]}, "son": {"name": "the son", "aliases": ["son"]}},
 "places": {"shore": {"label": "Capernaum shore", "ground": "#6E665C", "sky": "#BFD9E6",
                      "props": [{"id": "boat", "at": [-1.8, -3.6], "w": 7, "h": 1.3}]}},
 "pauses": [{"after": "their own dead", "add": 0.3, "why": "let the hard line land"}],
 "shots": [
  {"id": "pov shore", "place": "shore", "pov": "son", "subject": "jesus", "move": "pushIn", "eyeY": 0.22,
   "actors": {"jesus": [0, 0, 0], "son": [0.6, 4.6, 180]},
   "shows": "Through the son's eyes: Jesus by the boat turns to us",
   "feel": "something is about to be asked",
   "text": ["A SON ASKS TO BURY HIS FATHER"], "beats": [{"at": 1.0, "what": "Jesus' eyes meet ours"}],
   "tags": ["hook"], "intensity": 6, "device": "literal"},
  {"id": "ots the answer", "from": "Jesus says", "ots": "son", "subject": "jesus", "size": "MCU", "...": "..."}
 ]
}
```

| Field | Meaning |
|---|---|
| `from` | Where the shot starts: a phrase of the narration, `"phrase#2"` (the second time it is said), `"phrase@+0.2"` (seconds later), or seconds. The cut is placed just before that word, on a whole frame. |
| `kind` | `scene` (people in a place, filmed by the camera) or a flat picture drawn as a storyboard panel: `card`, `insert`, `split`, `map`. |
| `shows` | What the picture shows: the meaning, not the noun. Name the people who must be seen. |
| `feel` | What the viewer should feel. Only the author can say it; a cut where neither shot says it loses half its emotion points. |
| `subject` / `at` | Who the shot is about (a cast id), or a point `[x, y, z]`. |
| `size` | EWS, WS, FS, MS, MCU, CU, ECU, INSERT. Picture heights for THIS figure: 26, 9, 3.8, 3.0, 2.3, 1.9, 1.2, 0.7 m. |
| `angle` | `low`, `eye`, `high`, `top`, or degrees. A low angle is flattened when the camera would go under the ground. |
| `yaw` | Which side the camera stands on, in degrees. 0 = in front of a person who faces 0. |
| `eyeY` | Where the eyes sit, as a fraction of the height. A hook with a headline wants about 0.22. |
| `move` | hold, drift, pushIn, punchIn, pullOut, craneUp, craneDown, truck, arc, pan, tilt. `to` names where it ends. |
| `pov` / `ots` | The camera is this person's eyes / stands 3.2 m behind this person's shoulder on a long lens. |
| `actors` | Who is in the place: `[x, z, facing, lift]` in metres and degrees. |
| `text` | Words on screen besides the caption. Two at most. They must ADD something. |
| `beats` | Things that happen inside the shot: a phrase or seconds, and what changes. |
| `in`, `inNote` | The transition INTO the shot, and what it needs (section 4). |
| `tags` | hook, proof, rehook, answer, turn, payoff, hero, dialogue, burst, crossline, eyejump. |
| `intensity` | 1 to 10. The review compares cutting pace with it. |
| `device` | The rung of the picture ladder: literal, evidence, example, comparison, time, metaphor, symbol. |

### What the animatic shows

The top 78 % is the video: sky, ground with a one-metre grid, labelled blocks for big things, block figures with a name
(the subject has a thicker outline; a figure seen from behind has no face), the real captions, the words on screen, a
green tab when an event happens, a blue tab naming a transition. Dashed lines mark the caption band and a red strip marks
the right edge the app covers. The bottom 22 %, which the app covers anyway, holds the shot's number, size, angle, move,
its description, the feeling, and a timeline (yellow hook, green proof, blue re-hook, red answer, purple turn, orange
payoff).

---

## 3. What the review checks

`reviewAnimatic(plan)` in `src/engine/animatic/AnimaticPlan.ts`. FAIL stops the tool with exit code 1.

| Area | Checks |
|---|---|
| **Hook (0 to 7 s)** | not a card on frame 0 · the camera moves on frame 0 · a headline in shot 1 · line 1 at most 11 words · an event near 1 s · first cut at 2.0 to 2.8 s · the first cut keeps the subject · somebody in the first picture is named in line 1 · the headline is not on the face · a shot tagged proof by 7 s · no answer before 8 s (FAIL) · answer at 60 to 75 % · re-hook at 35 to 60 % · nothing after the payoff · 55 s at most |
| **Clarity** | every shot says what it shows (FAIL) · a subject to frame · at most two text items · text readable for its length (0.4 s + 0.2 s a word) · text does not repeat the caption · a long line is not spoken over one still picture · a person the line names is in the picture (literal shots) · a person the picture's description names is inside the narrow frame · a wide shot does not look away from everyone · at least three pictures that are not the literal thing · words and caption band off the face |
| **Rhythm** | nothing unchanged past 4 s (FAIL on a still shot) · no shot under 0.4 s unless tagged burst · no cut inside a word · no four shots of one length · average 1.3 to 3.2 s · cutting does not get slower as the story gets stronger (a shot tagged hero is exempt) |
| **Coverage** | at least four sizes and three kinds of angle · no jump cut · the same framing not three times · a conversation has a two-shot with both in frame and an over-the-shoulder or point-of-view shot · one insert · the camera does not cross the line between two people on a straight cut (FAIL) · the camera is not inside a person (FAIL) · nobody stands between the camera and the face (FAIL) · the head is not wider than the frame · no three people in a row · no camera under the ground |
| **Every cut** | Murch's six questions, scored out of 100: emotion (from `feel`), story (does the cut bring anything new), rhythm (word edge), eye trace (how far the eye must jump), screen direction, space (nobody teleports) |
| **Transitions** | section 4 |

`planShots(plan)` gives the same plan to the camera checks of task 23 (`python tools/qa_camera_plan.py --name <video>`),
which add screen direction over the whole video, reverence rules for the camera, and the camera language card.

Self-test: `npx tsx tools/qa_animatic.ts` (87 checks: a small clean plan, then one planted fault at a time, then the
three older versions and the final version of the Bury shot list).

---

## 4. The library of planned transitions

`TRANSITIONS` in `AnimaticPlan.ts`. The hard cut on the beat is the default. A special transition is planned at script
time, because it needs something in BOTH shots.

| Transition | What it says | When it fits | The plan must name | Limit | Built with |
|---|---|---|---|---|---|
| Hard cut | and now this | On a word edge, to something new | | | two sequences |
| Cut on action | the same movement, seen better | A movement starts in one shot and ends in the next; cut a third of the way in | `action` | each side 0.5 s; same place | the same pose from the new angle |
| Match cut | these two are the same thing | Two things the script SAYS are linked: same place on screen, same size, same outline | `match` | 2 a video | `MatchCut`, src/fx/pro/Transitions.tsx |
| Foreground wipe | time or place moves on | A body, a pillar or a sail crosses the lens; the move goes on the same way after | `by` | 2 a video; never a holy figure as the wiper | `wipeWalker`, src/engine/camera/Rigs.ts |
| Morph | this BECOMES that | One idea turns into another with a close outline | `from` | 1 a video | `MorphShape`, src/creative/MorphObject.tsx |
| Zoom-through | inside this, or far beyond it | A jump of scale or time through an opening that is really in the picture | `through` | 1 a video | `ZoomThrough`, src/creative/ZoomThrough.tsx |
| Whip pan | meanwhile; cause and effect | Two places tied by one thought; the pan goes the way the eye was going | | 3 a video | `WhipCut`, src/engine/SceneWrapper.tsx |
| Smash to black | the blow lands | One big impact; 4 to 8 black frames and the real sound | | 1 a video | a black sequence |
| Light flash | revelation | Light breaking in; 2 to 4 pale gold frames; never a ring round a head | | 2 a video | a pale gold sequence |
| Loop whip | and so it begins again | Only the last cut, back into frame 1 | | last cut only | `LoopWhip`, src/engine/LoopBack.tsx |
| Crossfade | a memory or a dream | Banned, except a marked memory | `memory` | | do not |

Rules that apply to all of them: a fast one (whip, zoom-through, smash, flash) never goes into or out of a close shot of
a holy figure; never three fast ones in a row; special transitions are at most 30 % of the cuts; a match cut whose two
subjects are more than 14 % of the frame width apart is not a match.

---

## 5. Rules learned on the first real animatic

1. **Type the script's shot table in exactly as written first.** Version 1 is the honest test of the script. The Bury
   table read well on paper and failed on three counts once it had real times and a real camera.
2. **The script table hides shot length.** A line of 13 words was one row and one picture: 6.3 s with nothing changing.
3. **A row of very short beats reads well and cuts badly.** "Me first. Then You." was four pictures in 1.8 s.
4. **Never put the camera on the line between two people.** The front shot of one has the other's head in the way.
5. **The tall frame is about 24 degrees wide.** People a little to the side are outside it. If the picture needs three
   people, they stand within about 1.5 m of each other across, or the size is wide.
6. **For this big-headed figure a close-up is 1.9 m of picture height.** The usual table (0.7 m) cuts the head at both
   sides. Sizes are in `ANIM_SIZE`.
7. **An over-the-shoulder shot is a long-lens shot from 3 m back.** The tool picks the lens and slides the camera
   sideways until the near head sits in the outer part of the frame.
8. **A low angle needs a close size.** From farther than about 4 m a camera that looks up 12 degrees is under the
   ground. The tool flattens the angle and says so.
9. **A wide high shot looks down on the person in it.** On a holy figure that reads as diminishing Him. The camera
   checks catch it; put the camera among the listeners instead.
10. **Words on screen must add something.** If the caption is already saying the words, the text is a second copy on
    top of a face. Keep the verse, the label, the number.
11. **Name the people in `shows`.** The review can only check that a person is in the frame if the description says
    they are in the picture.
12. **Look at the rendered animatic, not only the review.** Six of the changes on Bury were seen by eye first. Each was
    then turned into a check, so the next animatic gets it for free.
13. **Run the camera checks on the plan.** They found a jump cut and the high angle that the animatic's own review did
    not look for.

---

## 6. Honest limits

1. **Timings were estimated.** The Bury voice is not recorded. With the real recording every cut moves; a shot that is
   fine at 157 words a minute may be short or long at the real pace. Run the tool again when the voice arrives.
2. **The cut score flatters.** Every cut of the final Bury plan scores 100. That only means nothing MEASURABLE is wrong.
   The largest part, emotion, is taken on the author's word. The score is useful for finding bad cuts, not for ranking
   good ones.
3. **Block figures do not act.** The animatic cannot show a face, a gesture, a walk or a turn. A shot that depends on
   acting ("his face changes from torn to resolved") passes here and can still fail in the build.
4. **Flat pictures are text panels.** Cards, inserts, splits and maps are drawn as a labelled panel with the
   description on it. Their layout is not tested.
5. **No colour, light or sound.** The grey-town idea of the Bury script is only described. Colour is planned with the
   colour script of task 21 and sound with the sound planner.
6. **Places are a flat floor with labelled blocks.** No walls, no slopes, no water. A camera can look through a block.
   The nine hero sets and their saved angles are not used here yet.
7. **One camera per shot, a straight eased move from start to end.** No long take with stops, no reveal maths; those
   come from the camera standard at build time.
8. **The checks for "who is in the frame" look at the eyes and the feet** at the start and the end of the shot, not at
   every frame, and they do not know when one block figure hides another except for the subject's face.
9. **Transitions are previewed as simple shapes** (a slide, a bar, a flash). The preview shows where they are and how
   long, not how they will look.
10. **The research section is written from practice and memory.** No sources were fetched for this task, to save usage.
11. **Only one script has been through it.** The thresholds come from this channel's existing rules; they have not been
    compared with a retention curve yet.

---

## 7. Files

| File | What |
|---|---|
| `src/engine/animatic/AnimaticPlan.ts` | Pure maths: shot list to times and cameras, the review, the transition library, the shot table, the change list |
| `src/engine/animatic/Animatic.tsx` | The player (composition `Animatic`) |
| `tools/make_animatic.ts` | The tool |
| `tools/qa_animatic.ts` | The self-test |
| `docs/bury/animatic.json`, `animatic_v1.json` to `animatic_v3.json` | The worked example and its older versions |
| `docs/bury/animatic_review.md` | The record of the review |
| `docs/bury/shots.json` | The plan as a shot table |
