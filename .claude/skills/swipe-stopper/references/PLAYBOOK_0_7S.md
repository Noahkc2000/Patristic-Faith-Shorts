# THE 0–7 SECOND PLAYBOOK — Christian channel (Lampstand), 2026-12-16

Goal: hold as many people as an honest opening can. Our ordinary band for "stayed to watch" is 57 to 70 %; no outside benchmark exists. Average viewed counts only the viewers who stayed. [changed 2026-12-24: was "≥ 70 % on every video (floor), 75 to 80 % strong"; audit W13]
The hook score is a checklist, not a forecast; log every prediction with `python tools/predict_log.py`. [added 2026-12-24; audit W21]
Research + evidence levels: `docs/research/RETENTION_MAX_RESEARCH.md` ([Y] official · [S] study · [D] data · [C] creator ·
[O] our own · [I] inference). Score every script AND draft with `tools/hook_scorecard.py` (`references/SCORECARD.md`);
test one change per video (`references/TESTING_PLAN.md`).

**Christian channel only.** The Jobs and Hard to Fathom (3D) channels keep their own rules; shared tools keep their old defaults.

## 0. The one idea behind this page
Our winner and our loser had the SAME picture numbers (motion, event by 1.3 s, cut at 2.17 s, first word ≤ 0.12 s). They
differed in MEANING [O, n = 3]. So the first 7 seconds are built around five meaning rules, and the picture rules are floors:

| # | Meaning rule (55 of the 100 points) | Joseph 70.3 % | Forgive v10 59.1 % | Forgive v7 50 % |
|---|---|---|---|---|
| M-A | **Frame-0 subject = line-1 subject** (what the eye lands on is what line 1 is about) | ✔ Joseph | ✔ Jesus | ✘ a stranger for "God" |
| M-B | **A figure or object Christians already know** is on frame 0 and named by ~1.5 s | ✔ Joseph / Jesus | ✔ Jesus / God | ✘ |
| M-C | **The first cut keeps or escalates that subject** (never a new stranger, place or role-play) | ✔ | ✘ → −16 at 4–6 s | ✔ (POV) |
| M-D | **Concrete, checkable hook inside a known story** ("never speaks — not one sentence"), not an abstract doctrine question | ✔ | ✘ | ✘ |
| M-E | **The first PROOF arrives by ~5 s (≤ 7 s)** — a fact the viewer can check, not set-up or background | ✔ 2.9 s ledger | ✘ 12.5 s | ✘ 12.6 s |

## 1. Second by second (30 fps)

> **Added 2026-12-21 (Goliath: score 100, about 60 % stayed).** Two things in this table are now requirements, not habits.
> **M-F, THE GAP:** by 2.0 s a question is on screen (7 words or fewer, from frame 0) or a gap word has been heard; a label
> that only names the subject fails (scorecard gate G1, capped at 80). **THE EVENT** in the 0.3 to 1.0 s row is something
> happening in the world, caught unfinished, with the subject and the thing acting on it whole in frame; a zoom, a label or
> a glint is not an event. Choose HOW from the device library and rotate it: `FIRST_2_DEVICES.md`.

| Window | ON SCREEN | SAID | HEARD | CHANGING | NEVER |
|---|---|---|---|---|---|
| **Frame 0** (the thumbnail) | the hook's SUBJECT — a familiar figure/object (Jesus, Joseph, Mary, Peter, the cross, the manger, the tablets, the tomb) — big (≥ 30 % of the frame), lit by a motivated key (luma ≥ 55, range ≥ 120; brighter is fine but did not decide anything); words on screen by 0.5 s: the question in `<HookHeadline>` from frame 0 (5 words or fewer is the aim, 7 the limit, NOT line 1 again), or a gap word heard by 2.0 s [changed 2026-12-24: was "3 to 5 words; good default, OR word captions"; audit W4] | the first word is heard by 0.2 s (0.3 s at most) [changed 2026-12-24: was "by 0.12 to 0.3 s"; audit W9] | the voice + one real small sound of the picture (cloth, straw, lamp); no hits, no sub-bass (Christian channel) | the subject already mid-action / mid-emotion; a push-in is craft, not the event [changed 2026-12-24: was "camera already pushing IN"; audit W8] | a stranger standing in for the subject; a logo, title card, greeting, fade, black; a calm wide establishing shot; an AI-icon look |
| **0.0–0.3 s** | same | first word | voice on the first frame | push-in continues | silence; a breath-only start |
| **0.3–1.0 s** | the subject's **EVENT**: eyes snap open, a shadow reaches the manger, a hand stops, a stone shifts, darkness rolls in [S4, O] | the **familiar name** ("Jesus", "Joseph", "Christmas") by ~1.0–1.5 s | the event's real sound, quiet | a visible change on the subject (measured spike ≥ 5) | a frozen picture (Forgive v7 was nearly frozen 0–2 s); cartoon snaps on holy figures (reverence guard) |
| **1.0–2.0 s** | the same subject, closer | the **KEY word** that opens the gap ("never", "stolen", "one") heard by 2.0 s, unless the question is on screen from frame 0 (earlier was not better on our videos) [changed 2026-12-24: was "ideally ≤ 1.5 s"; audit W10] | voice on top, nothing under the hook line | the push-in lands on the key word | a long line 1 (≤ 8 words, hard max 11); a context word before the key word ("Many think…" costs ~0.6 s) |
| **2.0–3.0 s** | **FIRST CUT** (its time comes from the hook length; standard 2.0 to 2.8 s; check `python tools/qa_firstcut.py`) [changed 2026-12-24: was "1.8 to 3.2 s"; audit W11] to a new ANGLE OF THE SAME SUBJECT or an escalation of it (closer, the thing it is holding, the place it stands, its proof) [O: Forgive v10 −16] | line 2 escalates | no whoosh on the first cut; ambience, music and effects start after the hook sentence [changed 2026-12-24: was "whoosh on the cut"; audit W5] | new angle, same story-world | cutting to a stranger, a new country, a role-play, a map, a title |
| **3.0–5.0 s** | **THE FIRST PROOF, on screen**: a checkable fact the viewer can see — a ledger (Joseph: WHO SPEAKS? ✓✓✓✓ —), a verse card with the words, a calendar with the date crossed out, a count, a before/after | the proof line ("Not one sentence anywhere in the Bible." / "Saturnalia? Over by December twenty-third.") | a pop when the proof label lands | the proof builds item by item (one per ~0.5 s) | set-up ("A man owes you…"), background, a context dump, the ANSWER |
| **5.0–7.0 s** | the story starts moving forward from the proof, same world (Joseph → Mary, "JOSEPH'S BRIDE-TO-BE") or a 2nd proof | a "but/therefore" line that widens the gap | ambience starts | ≥ 2 new shots/beats in 2–7 s | answering the hook (the answer is the LAST line) [changed 2026-12-24: was "answer ≥ 8 s; ideally 60 to 75 %"; audit W2]; anything ending-shaped |

## 2. The PROMISE → PAID rule (exact timing)
Write a promise note before the script (it goes in `docs/<video>/hook_plan.json` and the audit):

```
Promise: <what frame 0 + line 1 promise, in one sentence>
First proof (instalment 1): at ≤ 7 s (target 3–5 s) — a fact the viewer can check, ON SCREEN
Second instalment: at 12–18 s (40–55 s videos) — a new concrete fact that widens the gap
Turn (the step that changes the story): about 60 to 75 % of the length (a planning default, not a law)
Answer, paid in full: the LAST line, 10 words or fewer; small answers are paid on the way
[changed 2026-12-24: was "Answer: never before 8 s; target 60 to 75 %"; audit W2]
```

- A promise the video can't pay in ≤ 7 s with at least ONE checkable fact is the wrong hook for a Short.
- An instalment is PROOF, not set-up: "Mary speaks, Zechariah speaks, the shepherds speak — Joseph: nothing" counts;
  "A man owes you a year's wages" does not (it asks the viewer to wait).
- Never promise more than the video pays (a stronger hook with a weaker body = the COHERENCE drop at 8–15 s; G1–G2).

## 3. From 7 s to the last line (craft rules; no study sets exact spacing — test them)
| Where | Rule | Evidence |
|---|---|---|
| 7–20 s | a new visible fact or picture every ~2 s; every beat joined by **but / therefore**, in causal order; no maps/dates/document close-ups unless they ARE the proof | [S12] causal order (d = .44); [O] canon/prayer curves |
| 12–18 s | second instalment (40–55 s videos) | [O] Forgive v10 mid-clip cliff −9 at 16–20 s |
| 35 to 60 % (optional) | RE-HOOK, only if the story needs one; a fixed percent is untested [changed 2026-12-24: was given as a rule; audit W15]: a NEW question born from the last answer ("But the Bible does give him one word.") — never a recap | craft [C, H2]; no study |
| about 60 to 75 % | the TURN: the step that changes the story. It does not answer the opening question [changed 2026-12-24: was "the ANSWER in one plain line"; audit W2] | planning default |
| after the turn | the last steps toward the answer, nothing ending-shaped [changed 2026-12-24: was "second turn: a bigger reveal the answer opens"; audit W2] | [O] Canon, Prayer, Forgive lost viewers after an early answer |
| last line | THE ANSWER to the opening question, 10 words or fewer, no wrap-up, cut 0.3–0.6 s after it, `<LoopWhip>` into frame 0 | [Y2/H3] loop helps APV only |
| whole video | Marcus at about **157 wpm** (measured: seconds x 2.6 = words; a taste, not a limit) [changed 2026-12-24, second pass: was "150–165 wpm"; audit W17]; real 0.3–0.5 s pauses before key lines; never speed up or time-stretch a line | [S10, S11] older listeners |
| whole video | the score low and dropping on fact lines; nothing decorative during a fact line | [H5, S13] |

## 4. Christian audience — what stops, what repels, what gets shared
**Stops and holds** (evidence in brackets):
- A Bible figure or object they already love, in a moment they half-know, with ONE detail they never noticed [A8, S8, O].
- Scripture text + reference on screen, read in English, the spoken words lit [A2: 83 % fear AI will misread Scripture].
- A fair doctrinal question with a stance at the end (comments are 60 % stance-taking; doctrine is the top topic) [A3].
- Awe, not outrage (awe 33 % of Christian comments, anger 7.5 %) [A3].
- Calm, warm narration; no greeting; no intro [A8].
- Visible craft in the first seconds (acting, physics, real text) — the core evangelical audience is the most negative about
  "AI slop" [A4]; anatomy glitches in 0–3 s read as slop [area 2 #22].

**Feels tricked / repels:**
- A hook that sounds like a scandal and turns out to be a lecture; "everyone gets this wrong" when they don't.
- A stranger on frame 0 standing in for God, Jesus or "you" [O: Forgive v7].
- Casual/modern or "action-movie" depictions of Jesus; anything that looks like an AI-made icon [A5, A6].
- Shouting, fake shock, all-caps outrage titles, named-person drama [A8].
- "Comment AMEN" calls to action; generic devotional text over nature [A8, A9].
- The voice posing as a spiritual authority ("God is telling you…") — it is a storyteller citing sources [A2].

**Comments, shares, saves, subscribes** (no faith-specific share data exists; these are [I] from A3, A7):
- Comment: ask ONE honest question that wants a stance ("Which reason convinces you?") in the PINNED COMMENT, never in the voice at the end, never as fight bait. [changed 2026-12-24: was "end on ONE honest question"; audit W20]
- Share to family / church chats: the video must be safe to forward (accurate, reverent, nothing embarrassing) and feel
  like a gift ("you have to see this about Joseph") — forwarding implies endorsing it.
- Save: something usable later — a verse, a short list, a date to remember.
- Subscribe: a recognisable series promise (Shorts seasons) — not a spoken "subscribe" (never in the voice, anywhere in the video) [changed 2026-12-24, second pass: was "banned in the hook"; audit W20].

## 5. What changed from the older rules (and why)
| Old rule | Now | Why |
|---|---|---|
| HookHeadline REQUIRED from frame 0 (qa_first2s F5 = FAIL without it) | Words on screen by 0.5 s; the headline is the default, not a gate (F5 = advice when `--plan` is used) | Joseph won with word captions; Forgive lost with the headline [O] |
| Frame-0 luma ≥ 75 and range ≥ 150 | Floor luma ≥ 55, range ≥ 120 | Joseph won at 73/146; Forgive v10 lost at 130/189 [O] |
| Eye contact by frame 3–6 (contract rule 12) | Optional; a visible EVENT on the subject by ~1 s instead | gaze capture contested for cartoon faces [S5]; Joseph's frame 0 had closed eyes that OPENED [O] |
| First instalment by ~12–18 s (retention-script §2) | First PROOF ≤ 7 s (target 3–5 s); second instalment 12–18 s | Joseph 2.9 s vs Forgive 12.5 s [O] |
| "Zeigarnik open loop" (HOOK_MASTER Phase B) | Curiosity gap about a half-known story | Zeigarnik failed to replicate [S9] |
| qa_retention mute test read one band (y 20–42 %) | `CAP_BAND=auto` reads every band | it missed the y 62–72 % captions (Joseph 34 %, Forgive 12 % — both false) |
