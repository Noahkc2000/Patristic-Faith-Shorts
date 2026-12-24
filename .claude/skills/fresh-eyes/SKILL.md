---
name: fresh-eyes
description: BOTH channels — the INDEPENDENT REVIEW of every draft before the owner sees it. Five reviewers who have seen nothing else (not the plan, not the maker's notes) each look at the whole draft through one lens (a stranger, bodies, the world and its continuity, the phone, the owner's own checklist), write what they see, and every finding is looked at and closed. Load it after the automatic checks pass and before ANY delivery, after any large change to a finished video, when the owner says "double check", "find anything wrong", "run through the video", "anything else", "look it over", "is it clear", and when a draft has been through two rounds of the owner's notes already. Tool tools/review_pack.py (build / merge / check / score), command /fresh-eyes. It exists because the maker's own eye passes what it meant to draw and the automatic checks pass what they cannot measure.
---

# Fresh eyes: five reviewers who have seen nothing else

## What to do (ten lines)

1. The automatic checks have passed (`tools/qa_all.py`). Now build the pack:
   `python tools/review_pack.py build <draft.mp4> --name <video> --tag <vN> --probe out/qa/<Comp>_probe.json`
2. Open two of its pictures yourself. Can a reviewer read a hand in them? If not, fix the pack first.
3. Start the five reviewers IN ONE MESSAGE: fresh subagents, Opus at high effort, each given ONE line:
   read its brief in `out/review/<video>_<vN>/briefs/<lens>.md`, read nothing outside that folder.
4. NEVER give a reviewer your notes, the plan, the owner's notes, or what you fixed. That is the whole point.
5. `python tools/review_pack.py merge <video> --tag <vN>` writes `docs/<video>/fresh_eyes_<vN>.md`.
6. Work down the list, most-shared first. OPEN THE NAMED PICTURE AT FULL SIZE before you decide anything.
7. Write a verdict on every "must" finding and on every finding two reviewers share:
   FIXED (what) | RIGHT (why it is right for the story) | NOT A FAULT (why the reviewer was wrong) | LATER (why, where noted).
8. Fix; re-render only the changed frames; look at the fixed frames.
9. `python tools/review_pack.py check <video> --tag <vN>` must print PASS before delivery.
10. Tell the owner, under "Caught and fixed", what the fresh eyes found. In plain words.

## 1. Why (our own history)

One video, Nicholas, went back to the owner five times. Every fault he named was visible in a still picture, and
every one had passed the automatic checks and the maker's own look:

- a father holding a bag of gold in two fists with the caption across it;
- hands "flipped" at a crying face; an arm "through the window frame"; a body that looked "boxed" when it bowed;
- "whats in front of father? ... very unclear";
- a man drawn over a window sill he stood behind; a beard that was a tuft from behind;
- the same father who "looks different" from the side: bald and beardless, because his jaw was bare.

Why the maker misses these: the maker knows what each shape is MEANT to be, so the eye reads the meaning and not
the picture. Why the checks miss them: a check measures a number that someone thought of in advance. A stranger
has neither problem. So before the owner is the stranger, five reviewers are.

## 2. The five lenses

Each reviewer gets one job. One reviewer asked to "find everything" finds the loudest three things and stops.

| Lens | Looks at | Finds |
|---|---|---|
| `stranger` | the script once, the whole video at one frame a second, the first three seconds frame by frame | what the video said in two sentences; where they were lost; a line whose picture did not show it; a person who changed; an honest word on the opening; an ending that ran on |
| `bodies` | every shot (three frames an image) and the enlarged hands and faces | every person, head to both feet: a wrong side of a hand, a thumb on the wrong side, an elbow in the chest, an arm through a thing, a missing foot, a body like a board, a face that does not fit |
| `world` | every shot in order, with the script and the place / time / people card | a thing nobody can name; floating things; costume, props, doors and light that change across a cut; an empty or unfinished place; a period slip; false physics |
| `phone` | every shot at about phone size, with the app's cover zones drawn on | the main subject cut or covered; words too small, on a face, or too many; a murky shot; a thing too small to see; a stretch that says nothing without sound |
| `owner` | every shot, with `OWNER_EYE_CHECKLIST.md` open | each line of the owner's own checklist that is broken, named by its line |

The pack also holds `cards.md` (place, season, hour and who is present, from `docs/<video>/cards.md`) when it exists.

## 3. The pack (`tools/review_pack.py build`)

- `open_1.jpg` to `open_3.jpg`: frames 0, 6, 15, 30, 45, 60, 75, 90, 105.
- `shots/sNN_a.jpg` ...: every shot, three frames an image, each frame 540 px wide (close to phone size), no more than
  1.3 seconds between frames. Cuts come from the picture itself, plus the shot list when one exists.
- `sheet_NN.jpg`: the whole video at one frame a second, ten frames a sheet.
- `crops/hands_NN.jpg`, `crops/faces_NN.jpg`: every hand of 40 px or more and every head of 90 px or more, enlarged
  (a long shot is looked at three times; two hands together give one crop). Needs the probe file of the SAME draft (`GL=angle node tools/probe_scene.mjs <Comp> --every 3`).
- `script.txt`: every sentence with its time and its shots.
- `briefs/<lens>.md`: the brief for each reviewer. `findings/<lens>.json`: where each writes.
- The red dashed boxes on the pictures are the phone app's cover zones. They are in the pack, not in the video.

A reviewer reads about forty pictures. That is the cost of one review; it is less than one more round with the owner.

## 4. Running the reviewers

- One message, five `Agent` calls, `model: "opus"`, `effort: "high"`. They do not need the top model: they look and
  report; the judging is done afterwards, here.
- The prompt is one line plus the rule "read ONLY files inside the pack folder". Do not explain the video. Do not say
  what changed since the last version. Do not say what you are worried about: a reviewer handed a worry returns it
  confirmed.
- A reviewer's reply is five lines. Its findings are in its JSON file.
- For a re-check after fixes, build a NEW pack (`--tag vN+1`) and use NEW reviewers. A reviewer who saw the old one
  is no longer fresh.

## 5. Closing the findings

`merge` groups findings that are about the same moment and the same thing, and puts the ones seen by two or more
reviewers first.

- A finding SEEN BY TWO OR MORE is real until you have looked and can say why it is not.
- A finding seen by one, marked "must": look at it at full size. How often these are real has not been measured.
- A "nit" seen by one may stay open.
- Before any verdict: open the named picture at FULL size (a frame from the video, not the pack's small one) and look
  at the place named. Then measure before choosing a cause (`owner-brief` section 4).
- RIGHT and NOT A FAULT need their reason in the same line. "It is the style" is a reason only for the things the
  brief already names as the look (big heads, flat colour, thick outlines).
- A reviewer can be wrong about the period, the story or a holy figure's reverence rules. Check the card and the
  rule; do not "fix" a thing that was right.
- When two reviewers were LOST at the same line, the fix is usually in the words or in what the shot shows, not in a
  label added on top.

## 6. What the reviewers cannot see

- MOTION. They see stills. A pop, a flash, a slide, a late sound are found by `tools/qa_motion.py`,
  `tools/qa_flicker.py`, `tools/qa_walk.ts` and by watching the clip. Run those first.
- SOUND. Nobody listens. The phone speaker check and the owner's ears do that.
- TRUTH. They do not know the source. The claim ledger and the casting cards do that.
- TASTE. "More feel" is the owner's call. A reviewer can say a room is empty; not that it is not yet beautiful.

## 7. Checks and proof

- `python tools/review_pack.py --self-test` (18 checks: cuts found, strips made, briefs leak nothing, grouping,
  the gate, verdicts kept across a second merge).
- `python tools/review_pack.py score <video> --truth <file> --tag <vN>` counts how many KNOWN faults the panel found.
  It is how this skill was tested: section 8.

## 8. How well it works (measured, not promised)

Tested on Nicholas, against the notes the owner really wrote (details and limits:
`docs/research/TOPTIER_2026-12/fresh_eyes_eval/RESULT.md`).

| Draft | Faults the owner named | Found blind |
|---|---|---|
| v1, the first draft he saw | 11 | 9 |
| v4, after three rounds of fixes | 4 | 3 |
| Together | 15 | 12 (80 %) |

- On the FIRST draft the panel also reported six faults he only named in rounds three to five (the lane that ends in
  nothing, the flashing ground, the beard from behind, the vanishing hood, the hand that grips nothing, a thumb on
  the wrong side). Three rounds could have been one.
- The three misses: a hold hidden behind a caption, a toy with no limbs, a hanging hand's thumb side. The first two
  became lines in the briefs.
- Of the 13 things three or more reviewers agreed on, none was wrong about what the picture showed.
- bodies, owner and world found the kind of fault the owner names. stranger and phone found other kinds (a story
  step that makes no sense, a key thing behind a caption).
- Cost: about 1.5 million Opus tokens and three minutes for five reviewers. A small re-cut needs two.

## 9. Honest limits

- The reviewers are another model looking at stills. They miss what only motion or sound shows, and they report
  some things that are right. Every finding is looked at before anything changes.
- The numbers in section 8 come from one video's history. They are a direction, not a law.
- Five reviewers cost real usage (section 8). For a small re-cut of a few seconds, run `bodies` and `world` only,
  on a pack built from the changed clip.
- A pack built with a probe file from another version puts the crops in slightly wrong places. Probe the same draft.
- Nothing here says whether viewers stay. It only removes faults before the owner has to find them.
