---
name: swipe-stopper
description: Plan the first 3 seconds of EVERY Short on both channels so viewers don't swipe away — one fixed "swipe-stop contract" every opening must meet, plus 16 rotating OPENER FAMILIES (cold open, verse slam, myth smash, direct "you", big number, mystery object, split contradiction, impossible image, flash-forward, overheard line, wrong answer, time stamp, POV, shocking true claim; Christian only: known story + hidden detail, three-way comparison) and, for the Christian channel, the 0–7 s PLAYBOOK + HOOK SCORECARD out of 100 (tools/hook_scorecard.py, 2026-12-16) so no two videos in a row open the same way. Use it whenever a video is planned, scripted, built or re-cut, inside /engage, and when the owner sends retention numbers. Works with HOOK_MASTER_SKILL.md (its timing rules still apply).
---

## WHAT TO DO (ten lines, added 2026-12-24)

1. Frame 0 shows the person or thing line 1 is about: someone the viewer already knows, in a simple, familiar picture.
2. Something is already happening and is not finished: ONE clear change against a calm frame. A zoom, a label or a glint is not an event.
3. The question is on screen by 0.5 s (5 words the aim, 7 the limit), or a gap word is heard by 2.0 s.
4. Line 1 is 8 words or fewer (11 at most). The first word is heard by 0.2 s (0.3 at most). On the Christian channel the voice is alone under the hook sentence; every other channel keeps a real sound ON frame 0 (Jobs: the job's signature sound, skill master-director section 2).
5. The first cut keeps the person the video opened on: `python tools/qa_firstcut.py`. Its time comes from the hook length the variation engine chose.
6. Nothing is answered before 8 s. The first proof is on screen by 7 s.
7. Pick the family and the device with `python tools/pick_opener.py`. Rotation is for variety. It is not a proven retention lever.
8. Build seconds 0 to 2.5 first, compare three versions of the event, and pass `python tools/qa_opening.py` (the owner's bar: VERY ENGAGING).
9. `python tools/hook_scorecard.py` must reach 85. It is a checklist, not a forecast.
10. Log a prediction before the build: `python tools/predict_log.py add`. The whole path on one page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`.


# Swipe-Stopper — same goal every time, different opening every time

**Why this exists (owner's real numbers, 2026-12-09):** the prayer and war Shorts both had ~64 % "stayed to watch" (our ordinary band is 57 to 70 %; no outside benchmark exists) [changed 2026-12-24: was "target ≥ 70 %"; audit W13].
Viewers who stayed watched 65–81 % of the video, so the middle is fine — **about 1 in 3 people leave during the opening** (YouTube does not say how many seconds the number covers) [changed 2026-12-24: was "1 in 3 people decide to leave in the first second"; audit W13].
The owner asked: *"mix it up in terms of the initial attention grab so it's not the same repeated template over and over again …
but always aim for the same type of engaging opening."*

So: **the CONTRACT never changes; the OPENER FAMILY rotates.** Viewers (and YouTube) see a fresh first second every time,
but every first second does the same job.

Read with: `HOOK_MASTER_SKILL.md` (frame 0–90 timing, the [3-SECOND HOOK AUDIT]), `.claude/skills/apostolic-shorts/references/HOOKS.md`
(hook tests, mute text), `docs/CHANNEL_DIRECTION.md` §8 (retention engine). Full family cards: `references/OPENER_FAMILIES.md`.

> **★★★ PRIORITY ONE, 2026-12-21: THE OPENING GATE (read `references/OPENING_GATE.md` before anything else).**
> The owner: "aim for or exceed the goal of each intro being engaging ... you haven't made it priority". The Goliath re-cut
> passed every check below and was still weak to the eye. So for every Christian video: **(1)** seconds 0 to 2.5 are built
> FIRST, before any other scene; **(2)** three versions of the first-second EVENT are drawn and compared, not one;
> **(3)** `python tools/qa_opening.py <video> --name <video>` must PASS: it checks the event against the pixels (one thing
> at least 12 % of the frame width that travels 15 % or more by 1 s, or a face that changes; whole in frame; clear of the
> cover zones) and needs a by-eye verdict in `docs/<video>/hook_verdict.json`; **only VERY ENGAGING passes, GOOD fails**;
> **(4)** a video is never delivered below that bar, and the delivery message leads with the opening verdict and its
> weakest point. `qa_all.py` runs it (row "opening gate"); checklist step D0.

> **★★ 2026-12-21: THE GAP, THE EVENT, THE DEVICE (read `references/FIRST_2_DEVICES.md` for every opening).**
> Goliath v3 scored 100 on the scorecard and held about 60 %: its frame 0 was a LABEL over a man who was only standing there.
> Three additions, all checked by tools: **(1) THE GAP** — by 2.0 s a question is on screen (7 words or fewer) or a gap
> word has been heard; `hook_scorecard.py` gate **G1** caps the score at 80 when neither is true, so a label can never pass.
> **(2) THE EVENT** — the 1-second beat is something HAPPENING in the world and not finished (a thing in flight that stops,
> a face that changes, a hand that enters, the light of the place changing); a zoom, a label or a glint does not count; the
> subject and the thing acting on it are WHOLE in the frame and easy to see. **(3) THE DEVICE** — pick one of 18 first-2-second
> devices and rotate it like the family (`python tools/pick_opener.py --type <t> --devices --family <f> [--holy]`); a plan
> with no device is `label-on-a-pose`, the thing that failed. Then the ten-question FRAME-0 CHECKLIST (section 4 there).

---

## ★ 0. RETENTION MAX — the 0–7 s standard (Christian channel, owner 2026-12-16) — READ FIRST
Goal: hold as many people as an honest opening can. Our ordinary band is 57 to 70 % stayed, and no outside benchmark exists. No source can promise 80 %. Average viewed counts only the viewers who stayed, so read the two together. [changed 2026-12-24: was "stayed ≥ 70 % every video (floor), 75 to 80 % strong"; audit W13]
The hook score is a checklist of practices, not a forecast: its one scored prediction missed (Goliath: predicted 70 to 76 %, real 60 %). Log every prediction: `python tools/predict_log.py`. [added 2026-12-24; audit W21]
**Our winner (Joseph 70.3 %) and losers (Forgive 50 / 59.1 %) had the SAME picture numbers; they differed in MEANING.**
So for the Christian channel these five rules join the contract (§1) and carry 55 of the scorecard's 100 points:

| # | Rule | Evidence |
|---|---|---|
| 14 | **Frame-0 subject = line-1 subject** (what the eye lands on is who/what line 1 is about) | [O] Forgive v7 → v10: stranger → Jesus = +9 points |
| 15 | **A figure or object Christians already know** on frame 0, named by ~1.5 s | [O] + teardown [D] |
| 16 | **The first cut keeps or escalates that subject** (never a new stranger, place or role-play) | craft rule; our four curves do not settle it |
| 17 | **A concrete, checkable hook inside a known story**, not an abstract doctrine question | [O] + teardown [D] |
| 18 | **The first PROOF on screen by ~5 s (≤ 7 s)** — a ledger, a verse card, a crossed-out date; never set-up | [O] Joseph 2.9 s vs Forgive 12.5 s |

Changed for the Christian channel (picture rules become floors — they did not separate our videos): rule 2's headline is the
default but **words on screen by 0.5 s** (captions count) is the requirement; rule 3's light floor is **luma ≥ 55, range ≥ 120**;
rule 12's eye contact is **optional** — a visible EVENT on the subject by ~1 s replaces it (gaze capture is contested for cartoon
faces). Second-by-second table, promise → paid timing, 7 s → end rules, the Christian-audience section:
**`references/PLAYBOOK_0_7S.md`**. Score: **`references/SCORECARD.md`** (`python tools/hook_scorecard.py`, bar 85; plan file
`docs/<video>/hook_plan.json`). Testing: **`references/TESTING_PLAN.md`**. Evidence: `docs/research/RETENTION_MAX_RESEARCH.md`.
The Stickman / Jobs / Hard to Fathom (3D) channels are unchanged. Wherever this skill gives a sound rule for the Christian
channel only, every other channel keeps a real sound ON frame 0 (Jobs: the job's signature sound, skill master-director section 2)
[added 2026-12-24, second pass: the first pass left several sound lines Christian-only in a skill the Jobs channel also uses].

---

## 1. The swipe-stop contract (EVERY video, EVERY family — no exceptions)

| # | Rule | Why (what makes people swipe) |
|---|---|---|
| 1 | **Frame 0 is already moving.** Christian channel: the narrator's first word is its sound, with at most one soft real recording of something SEEN under the hook sentence [changed 2026-12-24: was "already moving, with a sound on it"; audit W5]. Every other channel: already moving, with a real sound on it. No fade, no black, no title card, no resting pose. | A still first frame looks like a photo or an ad. |
| 2 | **The question or claim is ON SCREEN from frame 0** as ONE headline block (`<HookHeadline>`): 5 words or fewer is the aim, 7 the limit, in words that are NOT line 1 again, 26 to 45 % height; word-by-word captions OFF until the first cut [changed 2026-12-24: was "the whole hook, 3 to 7 bold words, each lighting up as spoken"; audit W4] (2026-12-10: fragments like "PROBABLY" or "WHO RAISED" don't count). | Some viewers watch muted, so the opening must read without sound. No reliable percent exists. [changed 2026-12-24: no primary source; audit W13] |
| 3 | **ONE clear subject, big and bright:** a face mid-emotion (≥ ~30 % of the frame width, eyes OPEN), or one striking object filling 30–60 % of the frame — strong contrast against a darker, simpler background. Floors only: mean brightness 55 or more, range (p95 minus p5) 120 or more (`tools/qa_first2s.py`); brighter than the floor did not hold more viewers on our videos [changed 2026-12-24: was "brightness ≥ 75/255 and contrast ≥ 150"; audit W6]. No murky, dark, washed, wide or crowded first frame. | The viewer must see at once who or what this is. [changed 2026-12-24: no primary source for "150 ms"; audit W13] |
| 4 | **The first word is heard by 0.2 s.** Trim the VO head; no breath-only openings. | Silence reads as "nothing's happening." |
| 5 | **Line 1 ≤ 8 words** (hard max 11, HOOK_MASTER). It opens a gap the viewer needs closed. | Long first lines lose people before the point. |
| 6 | **An EVENT at ~1.0 s** (2026-12-21: something HAPPENS in the world and is not finished: a thing in flight stops or lands, a face changes, a hand enters, the light of the place changes). A punch-in, a label or a glint alone no longer counts. `references/FIRST_2_DEVICES.md` §2. | An unfinished event is a reason to see the next second. [changed 2026-12-24: no primary source for "the brain re-checks at one second"; audit W13] |
| 7 | **The first cut KEEPS the person the video opened on** (closer, or a new side). Its time comes from the chosen hook length (snap, standard 2.0 to 2.8 s, held, double: variation engine). Check: `python tools/qa_firstcut.py`. [changed 2026-12-24: was "a cut or whip between 2.0 and 2.8 s"; audit W11] | WHO is on screen after the cut matters more than its exact time. [the old reason, "resets attention for 3 seconds", has no primary source; audit W13] |
| 8 | **Line 2 raises the stakes immediately** — no background, no "so," no context dump. | The gap must widen, not close. |
| 9 | **The picture, line 1 and the on-screen text say the SAME tension** (the hook stack). | Mixed signals = confusion = swipe. |
| 10 | **Honest.** The hook is true and the video pays it off. Reverence guard on holy figures (strong pose already in motion, never cartoon snaps). | Bait-and-switch kills retention AND trust. |

The [3-SECOND HOOK AUDIT] (HOOK_MASTER) now also names the **opener family** and the **last two families used**.

**Added 2026-12-10 (stayed % stuck at 55–65 % across four different families → the shared first second was the problem):**

| # | Rule | Why |
|---|---|---|
| 11 | **Frame 0 passes the THUMBNAIL TEST** (`references/FIRST_2_SECONDS.md` §2): one close subject, eyes open, the peak emotion/action already happening, bright motivated key light, one vivid focal colour, low clutter, a cinematic angle chosen by meaning (not eye-level-frontal-centred), something surprising. | In the swipe feed, frame 0 IS the thumbnail. |
| 12 | **Eye contact is optional.** A drawn character's gaze works as a POINTER: aim it at what matters. A push-in is camera craft, not an event and not a hook. [changed 2026-12-24: was "eye contact by frame 3 to 6, camera pushes IN from frame 0"; audit W7, W8] | Direct-gaze capture was found with photographs, not drawn faces. The idea that things coming toward the viewer grab more attention was taken back by its authors. |
| 13 | **A gap word (never, only, missed, wrong) is heard by 2.0 s, or the question is on screen from frame 0.** [changed 2026-12-24: was "the KEY word of line 1 is heard by 1.0 to 1.2 s"; audit W10] | Something must be open by 2 s. Earlier than that was not better on our videos. |

Full ADD / AVOID lists for 0–2 s, frame by frame: **`references/FIRST_2_SECONDS.md`**. The topic must also read on mute from
frame 0 so the feed tests the video on the right people: **`references/AUDIENCE_FIT.md`** (familiar name/figure on frame 0, plain
words, one channel lane, judge after ≥ 1,000 "Shown in feed"). Evidence: `docs/research/FIRST_2_SECONDS_RESEARCH.md`.
Measure every draft: `python tools/qa_first2s.py draft.mp4 --words <words.json> --hook "<headline>"` (also run by `qa_all.py`).

---

## 2. The 16 opener families (pick one per video — rotate; 15–16 Christian channel only)

Short list (full cards with frame-0 recipes, sounds, line patterns and examples: `references/OPENER_FAMILIES.md`):

| ID | Family | Frame 0 in one line | Line 1 pattern | Best for |
|---|---|---|---|---|
| `cold-open` | Cold open mid-action | the key action already happening | "Peter cut off a man's ear." | story, history |
| `verse-slam` | Verse slam | a Bible page slams in, the shocking words highlight as they're read | the verse itself | interpretation, debate |
| `myth-smash` | Myth smash | the familiar picture everyone knows — then it cracks / a piece pops off | "The Bible never says ___." | myth, interpretation |
| `direct-you` | Direct "you" | a character turns and looks straight into the lens, mid-gesture | "You've been quoting this wrong." | question, interpretation |
| `big-number` | Big number | a huge number stamps onto the scene (Christian channel: under the voice alone, no pop and no thud; other channels: a soft pop, never a thud) [changed 2026-12-24: was "a soft pop, never a thud" for every channel; audit W5] | "969 years. Then the rain started." | mystery, history |
| `mystery-object` | Mystery object | extreme close-up of one strange object, slowly turning | "This jar was for the dead." | mystery, story |
| `split-contradiction` | Split contradiction | the screen splits into two verses / two scenes that seem to clash | "Hate your parents. Honour your parents." | debate, hard passage |
| `impossible-image` | Impossible image | something visibly impossible happening (a shadow going backwards, iron floating) | "The shadow moved backwards." | mystery, miracle |
| `flash-forward` | Flash-forward | the ending moment first, then a hard rewind | "How did a king end up eating grass?" | story |
| `overheard-line` | Overheard line | a character speaks a quoted line, close on the face (lip-synced) | "Remember me." | story, question |
| `wrong-answer` | Wrong answer | the common answer stamps on screen, then gets crossed out | "Most people say ___. Wrong." | myth, question |
| `time-stamp` | Time stamp | a date/place stamp slams over live action | "AD 363. An emperor tried to prove Jesus wrong." | history |
| `pov` | POV | first-person camera: the viewer IS in the scene | "You're in the crowd. He looks at you." | story, question |
| `shocking-claim` | Shocking true claim | the subject + a bold claim that sounds wrong but is true | "God said no to Jesus." | hard question, debate |
| `hidden-detail` | Known story, hidden detail (Christian) | the familiar figure, close, an event starting; proof ledger/verse by 3–5 s | "The man who raised Jesus never speaks." | story, interpretation, mystery |
| `three-way` | Three-way comparison (Christian) | three figures side by side, the surprise lit brightest | "One never forgave. One forgave once. One never stopped." | question, story, argument |

---

## 3. Rotation rules (so it never becomes a template)

1. **Never the same family as either of the last 2 videos.**
2. **No family more than twice in the last 6 videos.**
3. **Match the family to the video type** (table above). If two fit, pick the one used least. Results decide only when three
   or more measured videos used that family. Rotation is for variety, not a retention lever.
   [changed 2026-12-24: was "pick the one with the better measured result"; audit W19]
4. **Vary the "skin" too**, even inside a family: first-frame framing (ECU / close / low angle / overhead / OTS), the dominant
   colour of frame 0 (don't open two videos in a row on dark blue night), and the first sound (clank, page slam, thunder,
   gasp, breath-then-hit, crowd murmur, bell, wind gust).
   **Christian channel (owner 2026-12-14, wins): the narrator's first word IS the frame-0 sound.** Nothing else under the hook
   sentence except at most ONE soft real recording of what is seen; no hit, no thunder, no bell. Vary the first PICTURE instead.
5. **Run the picker** — it reads the log and does rules 1–3:
   ```
   python tools/pick_opener.py --type story           # types: story argument myth mystery debate history question interpretation
   python tools/pick_opener.py --type myth --show-log
   ```
6. **Two channels, two logs:** Christian Shorts → `docs/opener_log.md`; Stickman → `docs/opener_log_stickman.md`
   (`--log docs/opener_log_stickman.md`). Each channel's own rules still decide look and tone.
7. **Rotate the DEVICE too (2026-12-21):** never the first-2-second device of either of the last 2 videos, none more than
   twice in the last 6, never the same family + device pair as any of the last 8: `python tools/pick_opener.py --type story
   --devices --family <family> [--holy]`. The Frame-0 cell of the log row starts with `device <id> ·`.
8. **Log it** the day the video ships: add a row to `docs/opener_log.md` (date · video · family · first-frame framing ·
   first sound). When the owner sends numbers, fill in "Stayed to watch %". The picker may print BEST after one or two videos: read that as one result, not a proven family. A family counts as better only when three or more measured videos used it. [changed 2026-12-24: was "then prefers families that keep ≥ 70 %"; audit W19]

---

## 4. How to build the opener (step by step, inside /engage)

1. Decide the video type → run the picker → choose 1 family (say why, and name the last two used). Then run it again with
   `--devices --family <family>` and choose the DEVICE (what the eye sees happen in the first second).
2. Write **3 hook options inside that family** (or 1 each from the top 3 families) — line 1 ≤ 8 words, all true.
3. Run the HOOKS.md five tests + the contract (§1) on each; pick one.
4. Write the [3-SECOND HOOK AUDIT] (family · line 1 · frame 0 motion + sound · on-screen words · frame 30 change · the first cut (WHO is on screen after it; its time from the hook length) [changed 2026-12-24: was "2.0 to 2.8 s cut"; audit W11] ·
   line 2 escalation · framing/colour/sound skin · last two families · the DEVICE and the last two devices · the GAP: the
   question on screen, or the gap word and when it is heard).
5. Build frames 0–90 with the base kit (`SceneWrapper`, `CharacterRig`, `SoundEngine` with nothing but the voice under the hook sentence on the Christian channel (at most one soft real recording of something SEEN; no hit, no whoosh on the first cut) [changed 2026-12-24: was "frame-0 hit + whoosh on the cut"; audit W5] (other channels: their own kit, with a frame-0 sound and a whoosh on the cut as before), `muted`
   background + `vivid` subject, hook caption at 38–45 % then back to 62–72 %).
6. QA: still of frame 0 at phone size (does it read in one glance, on mute?), `python tools/qa_values.py` on frame 0 (focal
   contrast ≥ 35), `python tools/qa_retention.py` (first word ≤ 0.3 s, hook checks).
7. (Christian channel, 2026-12-16) Fill `docs/<video>/hook_plan.json` and score it twice: on the script before recording
   (`tools/hook_scorecard.py --script … --plan …`, ≥ 85) and on the draft (`--video … --words … --plan …`; qa_all runs it).

---

## 5. Don'ts
- Don't open two videos in a row with the same family, the same first sound, or the same night-sky colour.
- No "Have you ever wondered…", "Did you know…", "In this video…", channel intros, greetings, titles, logos.
- No slow establishing wide shot, no fade-in, no first frame darker than the rest of the video.
- No hook the video doesn't pay off; no shock face on holy figures; no fake numbers.
- Don't let the opener eat the story: the opening is judged over 0 to 7 s, and by 3 s the video is already moving toward its first proof (on screen by 7 s). [changed 2026-12-24: was "the hook is ≤ 3 s"; audit W14]

---

## 6. What the real retention curves taught us (owner's recordings, 2026-12-09)
Run `python tools/retention_from_recording.py <recording.mp4> src/data/<name>_words.json --dur <s>` on every new
"Audience retention" screen recording; it prints the curve, the words at each point and the steepest drops.
- **The answer to the opening question is the LAST line** (before 8 s is the worst place for it). [changed 2026-12-24: was "don't answer the hook before ~8 s"; audit W2] Canon said "He didn't." at 3.9 s → steepest loss 4–8 s (122 → 91 %). Prayer kept its
  question open → far gentler (101 % at 8 s). Line 2 escalates or deepens the question; it never settles it.
- **4–20 s is the danger zone.** No calm establishing wides, document close-ups or maps there — a person doing something, a
  new visible fact every ~2 s.
- **Payoff right after the peak** (craft rule). [corrected 2026-12-24: Prayer did not lose its viewers on "It didn't."; its curve is
  level there and 21.5 points go in the final second.] The peak line and the payoff are ONE beat (or the payoff comes first).
- **Nothing after the payoff that looks like an ending.** The cut comes 0.3–0.6 s after the last word, camera still moving.
- **A start above 100 % means some people replayed the opening.** That adds watch time; YouTube has not said it lifts reach, and no number is a target. Keep the whip-pan loop. [changed 2026-12-24: was "a start near 150 % is good"; no primary source; audit W13]

## 2026-12-20 HOOK LAB: five first frames, one pick, one prediction (Ultra T28)
Never build the first opening idea. Write five first frames, three thumbnails, the titles and the one change this video
tests in `docs/<video>/hook_lab.json` (`python tools/hook_lab.py --template <video>`); draw the five as rough frames with
the animatic tool; `python tools/hook_lab.py <video> --log` ranks them, writes the reason for the pick and logs a predicted
"stayed to watch" band in `docs/opener_log.md` before the video exists. First run (Bury): the planned opening came last of
five. Guide, rules learned and limits: docs/research/ULTRA_2026-12/28_HOOK_LAB.md.

## 2026-12-20 THE INSTANT QUESTION (Christian channel): the headline is a QUESTION

Load `.claude/skills/instant-question/` before choosing the opener family. The headline on frame 0 (contract rule 2) is now
the video's ONE question, 7 words or fewer, and the voice usually makes a CLAIM that opens it (form `claim`); a spoken
question is allowed only when it is concrete and not yes/no, and never twice running. The opener family decides how the
question is SHOWN (a wrong answer crossed out, three doors, a mystery object), not whether there is one. The five first
frames of the hook lab are five ways to show the SAME question. Plan: `docs/<video>/question.json`; check:
`python tools/qa_question.py <video> --add` (85 or more, no FAIL; door and form rotate in `docs/question_log.md`).
At 2 to 4 s the video names the GUESS most viewers make; the proof by 7 s is what cracks it.
[2026-12-24, audit W23: a question on screen is our house style UNDER TEST, not a finding. Question headlines test mixed to
negative in field data, and our two measured question openings (both yes/no) held 64 % and 59 %. A CLAIM that opens a gap is
as good as a question. Never a bare yes/no question. The headline is not line 1 again; 5 words or fewer is the aim.]

## 2026-12-21 THE GAP GATE, THE EVENT and THE DEVICE LIBRARY (owner: early retention is the top priority)

Why: David vs Goliath v3 = hook score 100, about 60 % stayed, about 105 % average viewed (`python tools/diagnose_retention.py
--stayed 60 --dur 50.1 --avg-viewed 105` → HOOK). The frame was bright, close and familiar; it was also a label over a pose.
What changed in the tools:
- `tools/hook_scorecard.py`: gate **G1** (a question on screen, or a gap word heard by 2.0 s; else the score is capped at 80).
  New plan fields `question`, `gap_word`, `device`. The old Goliath plan now scores 80; so does the planned Bury opening
  (no question on screen: fix it before it is built).
- `tools/hook_lab.py`: uses real word times when the voice exists (`"words"`), shows each candidate's family and device,
  asks for four or more families among the five, and its prediction line now includes Goliath.
- `tools/pick_opener.py --devices`: the device rotation.
- `tools/diagnose_retention.py --stayed <%> --avg-viewed <%>`: a verdict from the two numbers when the owner has no curve.
- `tools/qa_first2s.py --plan`: the plan's `question` is taken as the frame-0 headline (no `--hook` needed), so `qa_all.py`
  judges the question's length and that a whole headline is on screen by 0.5 s.
The page: `references/FIRST_2_DEVICES.md` (the gap, the event, 18 devices with when to use and when never, which may be used
on a holy figure, the rotation, the ten-question frame-0 checklist, what is and is not proven).
Worked example: the Goliath re-cut (`src/goliath/v3/GoliathHookV4.tsx`, `docs/goliath/hook_lab.md`): same voice, the question
HOW DID ONE STONE BEAT GOLIATH? over the stone stopped in the air beside his face (family cold-open, device frozen-peak).
Rules learned while building it: a moving key object is WHOLE inside the frame on the shot's first frame and clear of any
pole or text (owner 2026-12-21: the subject and whatever hits it must be completely in frame and easy to see); a rig preset
can half-shut the eyes ('fear' did): look at every face still of the first second; a hanging object reads best against sky,
not against bronze or skin; labels go on the armour, never on the face; in a side-on shot a flight path reads left to right,
while from behind the thrower it reads as a string hanging from the sky.

## HONEST LIMITS (added 2026-12-24, after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`)

- YouTube does not say how many seconds "stayed to watch" covers. In real feed logs views split into fast skips and finishers, so an opening is judged over its first 5 to 9 seconds. Any exact second ("1.7 s", "3 s") is folklore.
- On our six measured videos NONE of these went with a better number: the opener family, a headline on screen, a brighter frame, a larger first-second movement, an earlier key word, eye contact, a question on screen.
- What the curves inside our videos do show: viewers leave at a first cut to a new place with new people, and right after an early answer.
- Eye contact: the studies that found it grabs attention used photographs. Drawn faces showed no such effect. A drawn face's gaze still points the viewer's eye at what it looks at.
- The hook score was scored once against a real number and missed (Goliath v3: predicted 70 to 76 %, real 60 %).
- "Average viewed" counts only viewers who stayed. Read it together with "stayed to watch".
- No outside benchmark exists. "70 % is the floor" is one consultant's 2023 sample. Our ordinary range is 57 to 70 %.
- The opening gate is the owner's craft bar: it makes sure the opening is seen, alive and judged hard. It is not evidence about viewers, and nothing we have shows that a larger first-second movement keeps more of them.
