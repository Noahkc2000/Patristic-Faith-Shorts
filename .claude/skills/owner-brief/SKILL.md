---
name: owner-brief
description: BOTH channels, EVERY message from the owner that asks for work — how to TAKE IN a request so no ask is lost, and how to HAND BACK the result with proof. Load it FIRST, before any tool call, whenever the owner sends notes on a video (times like "0:35", "fix", "make sure", "double check", "can you"), asks for a new video, a script, a thumbnail, an opinion, a list of ideas or an upgrade, and before writing any delivery message. Gives the eight kinds of thing a note holds (fix, check, if, question, keep, sweep, standing rule, way of working) and how each is closed; how to read his wording, typos and clock times; what to MEASURE before choosing a cause; the same-fault-elsewhere sweep; the do-not-do-more rule; the decide-don't-ask rule; when to split work and which model does what; what he gets back for each kind of request; the order of the report. Tool: tools/asks.py (new / check / say). Triggers: any timecode, "at 0:", "fix", "make sure", "double check", "can you", "why does", "is it", "keep", "exactly", "anything else", "all videos", "going forward", "without asking", "split".
---

# Owner brief: take in every ask, hand back proof

## What to do (ten lines)

1. Save the owner's message word for word. If it is about a video, run
   `python tools/asks.py new <video> --note <file> --version <vN> --final <the video he watched>`.
2. LOOK at the strip of real frames for every time he names. Say in your own words what is on screen there.
3. Give every piece of the note a KIND (section 2). Two verbs in one sentence are usually two asks. A question is an ask.
4. For every fault: write what you will MEASURE before you choose a cause (section 4). Never fix a guess.
5. Write where else the SAME fault could be (section 5), and what picture or number will show it is done.
6. Write the KEEP list: what he likes and what he did not mention. It does not change (section 6).
7. Do not send him a question (section 7). Choose the likeliest reading, do it, and name the reading in the report.
8. Work. After each fix, make its proof picture and LOOK at it at full size.
9. Before delivery: `python tools/asks.py check <video> --version <vN>` must print PASS.
10. Report in the order of section 10. `python tools/asks.py say <video> --version <vN>` prints the ASKED -> DONE list.

For a request that is not notes on a video (a new video, a script, a thumbnail, ideas, an upgrade), steps 3, 6, 7 and
10 still apply, and section 9 says what he gets back.

## 1. Why this skill exists (our own history, not theory)

The owner is a beginner. He writes from his phone, in one breath: times that are a second off, typos, several asks in
one sentence, a question in the middle, an "if it is fine, leave it". He cannot check code. He checks the PICTURE.
Each line below is a real miss, with the date it was written into `CLAUDE.md`:

| What went wrong | When | The rule it became |
|---|---|---|
| A video was delivered with three check rows failing, and they were only listed | 2026-12-21 | A failing row is opened and fixed, or the check is fixed. Never just listed. |
| The cause of a flashing floor was chosen before anything was measured. It was wrong | 2026-12-23 | Measure first (a patch's brightness frame by frame), then choose a cause. |
| A liked camera angle was changed while "enhancing" the scene | 2026-12-22 | Keep the camera; change only what is drawn in it. |
| A rebuilt fall had no lower legs and no feet, and nobody had looked | 2026-12-21 | Go down the whole body, head to both feet, before a shot is called done. |
| A costume fault was fixed on one man and left on another built from the same part | 2026-12-21 | Every fix is followed by a look for the same fault elsewhere. |
| One story beat confused him three times, and the picture was patched three times | 2026-12-21 | When a beat keeps confusing, change the words, not only the picture. |
| Every automatic check passed on an opening that was weak to the eye | 2026-12-12, 2026-12-21 | Passing checks is not the answer to "is it good?". Look, then say an honest word. |
| He asked what I thought of a look, and the reply described the fix but not the opinion | 2026-12-23 | A question is answered first, in plain words, before anything about the work. |
| The words that were recorded were not the words he had been shown | 2026-12-21 | Deliver what he was told. A change is said before it is made, or said plainly after. |

The pattern: nothing here was a lack of skill in drawing. Each was a lack of READING (an ask not seen), of LOOKING
(a cause guessed) or of CLOSING (a thing called done with no proof). This skill is about those three.

## 2. The eight kinds of thing in a note, and how each is closed

`tools/asks.py` guesses the kind from his words. The guess is a start. Correct it.

| Kind | His real words | What it needs | Closed with |
|---|---|---|---|
| FIX | "fix nicholas hand at 0:40", "the father is not holding the bag of gold correctly" (a fault that is only DESCRIBED is a fix too) | sees, measure, same fault, done when | DONE + a proof picture you have looked at |
| CHECK | "double check the shot from behind the father", "make sure body parts dont glitch through things" | Look; decide; say what was found, even when it is fine | DONE (it was wrong, fixed) or KEPT (it is right, and why) + proof |
| IF | "unless you meant to do that", "if it seems fine then dont change anything", "if not then leave it" | Decide the condition FIRST and say which way it went | DONE or KEPT, with "the IF went: ..." |
| QUESTION | "is goliath sauls son?", "do you think we need to add ...?", "tell me what your thoughts are" | A plain answer, FIRST in the reply. An honest opinion, not a description of work | ANSWERED |
| KEEP | "I want it exactly how it is", "keep the angle", "i like the angle you had" | It must not change. Check the camera numbers before and after | (part of the ask it limits) |
| SWEEP | "enhance anything else that needs fixing", "do a double check on all flaws" | A real pass over the WHOLE video (section 5). Say what was looked at and what was found | DONE (list) or KEPT (nothing found, what was looked at) |
| STANDING | "make it consistent in all videos i make", "keep this in mind for the future" | A rule for every video: save it (memory file, the skill, `LESSONS.md`) | RULE SAVED + where |
| HOW | "without stopping or asking me any questions", "split up tasks", "use opus high" | Obey it for the whole job | FOLLOWED |

One sentence can hold three kinds: "At 0:06 or 0:07 can you make Nicholas look like he's inside behind the window? I
want it exactly how it is but make sure the sill is covering his body" = FIX (behind the sill) + KEEP (the camera and
the look) + two possible shots (0:06 and 0:07 sit on both sides of a cut: look at both).

## 3. Reading his words

TIMES are clock times. "0:35" means the player showed 0:35: seconds 35.0 to 36.0. He is often one second off, and
"or", "i believe", "a bit before and after" mean a wider window. A time near a cut means BOTH shots. The tool gives the
shots and a strip of six frames; a wide window gets four seconds.

He names what he SEES, not our shot names. "The scene of the 3 daughters sleeping", "when the father falls down",
"the shot from behind the father". Find it by looking, never by guessing from a shot id.

His words, from real notes (add to this table when a new one is met):

| He writes | He means |
|---|---|
| "glitch", "glitching through" | one thing passes through another, or a part pops for a frame |
| "flashing", "flickering" | brightness changes from frame to frame (measure it: `tools/qa_flicker.py`) |
| "boxed", "boxy" | a stiff, straight-edged body or shape where a bend or a curve should be |
| "flipped", "oriented the wrong way" | palm where the back of the hand should be, or the thumb on the wrong side |
| "unblur", "more clear" | draw it sharp, with real detail. Not a filter |
| "enhance it a bit", "minimal enhancements" | small changes INSIDE the same framing |
| "more realistic" | physically right and natural. Never photoreal, never more anatomy than the rest of the figure has |
| "complete" (a path, a building) | it must end somewhere that makes sense: decide what it leads to |
| "whats this?", "very unclear" | a first-time viewer cannot name it in one second: remove it or draw it as its kind |
| "consistent" | the same in every shot AND in every video (shoes, hair, doors, light, props) |
| "accurate" | right for the account, the period, and real life |
| "bears" = beard; "fox" = fix; "beds over" = bends over; "cusping" = cupping; "shot front behind" = shot FROM behind | read typos by sound and by what is on screen |

When a sentence could be read two ways, the right reading is almost always the one that matches something VISIBLY
wrong at that time. Look at the strip, then read the sentence again.

## 4. Measure before you choose a cause

A fix built on a guessed cause has cost a whole version more than once. For each fault, write in the sheet's
`measure:` line what you will look at or measure FIRST. Then do it. Then choose.

| He says | Measure or look at first | Tool |
|---|---|---|
| it flashes, flickers | one patch's brightness on every frame of the shot (55 55 69 55 is a one-frame flash) | `tools/qa_flicker.py` |
| it glitches, pops, jumps | the frame before, the frame, the frame after at full size; the rig's recorded numbers at that frame | `tools/probe_scene.mjs --every 1`, `tools/qa_rig.mjs --jumps`, `tools/qa_motion.py` |
| it goes through something | what is drawn in front of what; where the clip ends (a person in an opening is clipped to BOTH ends of it) | a still with and without the front piece |
| the hand is wrong, flipped | the hand's kind, roll and thumb side; is the figure seen from behind (then `mirror`)? | full-size crop; `tools/qa_fingers.mjs` |
| the arm is bent wrong | where the elbow is against the body; is it a named pose (`staff`, `spear` fold inward)? | `tools/qa_arm_targets.ts`, `tools/qa_rig.mjs` |
| he looks different | the reference drawing of the same man, feature by feature (hair line, beard start and width, ears, clothes) | two crops side by side |
| it floats, it does not stand on anything | the point of contact and the shadow under it | full-size crop |
| it is unclear what this is | show the frame to a fresh reader with no context: can they name it? | a subagent with the picture only |
| the walk slides, the feet are off | foot travel in the finished picture | `tools/qa_walk.ts` |
| the words are hard to read, cut off | cap height in the finished picture, cover zones, what is behind the text | `tools/qa_text_size.py` (and the phone check when it exists) |
| the opening is boring | the opening gate's strip and an honest one-word verdict | `tools/qa_opening.py` |
| the voice glitches, is rushed | letters a second in that line against the take | `tools/take_picker.py`, the word timings |
| it is not accurate | the verse or the source; a real object of that period | the object card; the era card; a reference board |

If the measurement says the thing is fine, say so plainly with the picture. Do not change it to look busy.

## 5. The same fault elsewhere

Every FIX is followed by a sweep, written in `same fault:`. Ask four questions:

1. THE SAME PERSON in every other shot (and from every other side: front, back, side view).
2. EVERY OTHER PERSON drawn with the same part (the same hand kind, the same rig option, the same costume piece).
3. THE SAME THING across the cuts on both sides (what he wears, holds, stands on; doors; light; the hour).
4. THE SHARED CODE: if the fault is in the rig or a kit, which other videos have it? Fix it opt-in, name the others as
   follow-ups, do not re-render finished videos.

A SWEEP ask ("anything else") is a real pass, not a sentence: a strip of every shot at two frames a second, read frame
by frame; every row of the full check opened; then the fresh-eyes panel when the change was large
(`.claude/skills/fresh-eyes/SKILL.md`). Say what was looked at and what was found, even when nothing was.

## 6. Do not do more than was asked

- Write the KEEP list before touching anything: what he said he likes, and every shot he did not mention.
- "Enhance" means the drawing inside the frame. The camera, the pose and the timing stay unless he asked.
- When he says "if it's fine, leave it", and it is fine: leave it, and say that it is fine and why.
- When a true fix needs a small change to something he liked (a sill 10 cm lower so the body can sit behind it):
  move the THING, never the camera, make the smallest change, and say it in the report.
- A fault you find on the way is fixed only when it breaks a rule that already exists. It goes under "Caught and
  fixed", with its picture. A matter of taste is named, not changed.
- Never change the recorded voice, the script, the music or a finished video's look as a side effect.

## 7. Decide, do not ask

His words: "do this all without stopping or asking me any questions" (2026-12-23), "dont ask for anything else"
(2026-12-24). So:

- Unclear time, typo, two readings: choose the likeliest (section 3), do it, and write in the report
  "I read this as ...". He can correct a finished thing faster than he can answer a question.
- Two good designs: build the one you would defend, say why in one sentence. Offer a choice only between FINISHED
  options he must pick from by eye (three thumbnails, a proportion sheet).
- Avoid actions that make the app show him an approval card when the work does not need them.
- Still held for his own yes, listed at the end and never worked around: deleting files for good, spending money,
  posting or sending anything, making accounts, passwords. If the app blocks an action, do not do it another way.

## 8. Splitting the work, and who does what

- A note with more than about six asks is worked in STAGES, each closed (fixed, proof looked at) before the next.
  Order: things that change the build for others first (shared rig, sets), then shot by shot, then the sweep.
- One writer per file. Two helpers never edit the same file. One render at a time (each copies a 3.7 GB folder).
- The top model does judgement: reading the note, design, hard code, looking at pictures, the report.
  Opus at HIGH effort (never lower) does mechanical work: long check runs, renders, splicing, batch stills.
- A separate session is for a task of its own that ends in something of its own. A piece of the job at hand is a
  subagent or a stage. When he says "split it into tasks", give each task its own files and one plan they all read.
- A helper's report is not proof. Look at its picture or its diff before telling him it is done.

## 9. What he gets back, by kind of request

| He asks for | He gets, in this order |
|---|---|
| Notes on a video | Questions answered. ASKED -> DONE. Caught and fixed. Not done or not checked. The new file. Rules to add. (For any video work the hook audit and the opening verdict lead: `HOOK_MASTER_SKILL.md`.) |
| A new video from an idea | The hook audit; the story in one block; the claims check; the video; the opening verdict with its weakest point; the six proofs; the upload pack. Walk `python tools/checklist.py <video>`. |
| A script only | The beat sheet's story in one block, the clarity check, the four aims, the plain script to record. Not a video. |
| A thumbnail | Three finished options side by side with the pick and the reason, checked at feed size. |
| An opinion ("is it good?", "is it clear?") | The honest word first (yes, no, weak, here), then the one reason, then what would change it. No flattery. |
| Ideas | A ranked list with the question each plants, variety checked, the pick first. |
| Numbers from YouTube | The numbers filed (`tools/yt_stats.py`), the sheet, ONE change for the next video. |
| An upgrade of skills or tools | What is new, what is proven and what is not, what was taken away, what he must pick. |

Creative choices are never the first idea alone: three openings are compared, three thumbnails, several titles
(`tools/hook_lab.py`, `tools/pick_opener.py`, `tools/plan_variation.py`). Say the pick and why.

## 10. The report

He reads on a phone. Plain short sentences. No shot ids, no code names, no check names unless they mean something to
him. Numbers only when they tell him something. About forty lines at most.

1. (Video work) the hook audit and the opening verdict, with its weakest point.
2. His QUESTIONS, answered in his order. The honest word first.
3. ASKED -> DONE: each ask in his own words, then one sentence. (`tools/asks.py say`)
4. Where a reading was chosen: "I read ... as ...".
5. CAUGHT AND FIXED: what, where, how. Only real faults.
6. NOT DONE, NOT CHECKED: said plainly. A thing not seen on a real phone is said to be not seen.
7. The file. Then the rules this taught, written and saved (he has said yes to adding rules each time).

Never: "it meets the rules" about something you would not call good. Never a result you did not look at.

## 11. The sheet's fields

`docs/<video>/asks_<version>.md`, one block per ask:

- `pieces:` which numbered pieces of the note this ask covers. Every piece belongs to an ask, or sits under NO ASK
  with a reason ("a thank-you").
- `sees:` what is on screen there, in your words, AFTER looking at the strip.
- `measure:` what was measured or looked at before a cause was chosen (section 4).
- `same fault:` where else it could be, and what was looked at (section 5).
- `done when:` the picture or the number that will show it.
- `status:` DONE | ANSWERED | KEPT (why) | NOT DONE (why) | RULE SAVED | FOLLOWED.
- `proof:` the still, strip or log. It must exist, and you must have looked at it.
- `told him:` one plain sentence, 45 words at most. This is what the report prints.

Worked example from a real note: `docs/nicholas/asks_v5.md`.

## 12. Checks

- `python tools/asks.py --self-test` (24 checks).
- `python tools/asks.py check <video> --version <vN>` fails when a piece of the note belongs to no ask, an ask has
  no status, a fix has no proof file, a fix has no `measure` or `same fault`, a standing rule is not saved, or
  `told him` is empty.
- Proved on two real notes: the owner's note on Nicholas v4 (8 pieces, 6 asks, 3 strips, the filled sheet passes) and
  his note on Nicholas v1 (22 pieces, 20 blocks, 7 strips; nothing of the note is outside a piece).

## 13. Honest limits

- The tool cuts and guesses; it does not understand. A wrong kind or a missed ask inside one piece is still possible:
  read every piece yourself. Two verbs are printed to make a hidden second ask hard to miss.
- A sheet can be filled in dishonestly ("looked fine"). The check asks for a file, not for truth. Look at the proof.
- Times are matched to shots only when a shot list exists (`docs/<video>/shots.json`); otherwise use the strips.
- The word table in section 3 holds what he has written so far. New words will come: add them.
- Nothing here is proven to raise views. It is proven only to stop asks from being lost on two real notes.
