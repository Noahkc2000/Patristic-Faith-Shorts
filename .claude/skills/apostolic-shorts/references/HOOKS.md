# HOOKS — the hook workshop (2026-12-06)
> **READ THIS FIRST (2026-12-24).** This file is from 2026-12-06, before the channel had six measured videos. The path a script and its opening follow, and every number that wins, is on ONE page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`. Where a line here disagrees with the card, the card wins. The banned openers and the five hook tests below still stand. The worked hooks are older examples: some have a line 1 of more than 11 words or a sound effect on frame 0, which the card no longer allows.

The opening is judged over 0 to 7 s; YouTube does not say how many seconds "stayed to watch" covers ([RETENTION_RESEARCH.md](../../../../docs/research/RETENTION_RESEARCH.md) §1, §3). [changed 2026-12-24: was "the swipe is decided in about one second"; audit W13, W14]
This file is the WORKSHOP for building that opening. Use it with:
- `ENGAGEMENT_TOOLBOX.md` §hooks: the 12 hook TYPES (H1–H12). Pick one type there, then build it here.
- `docs/CHANNEL_DIRECTION.md` §8A: the short rules.
- `tools/qa_retention.py`: measures the result (R1–R4).
Honest hooks only. A hook is a promise, and the last line must keep it.

**★ 2026-12-16 RETENTION MAX (read first):** the hook is now judged over 0–7 s, not 0–3 s. Our winner and losers had the same
first-second picture; they differed in MEANING — frame-0 subject = line-1 subject, a figure Christians already know, the
first cut keeps it, a concrete checkable hook, and the first PROOF on screen by ≤ 7 s. Second-by-second table, promise → paid,
Christian-audience section: `.claude/skills/swipe-stopper/references/PLAYBOOK_0_7S.md`. Score every hook option with
`tools/hook_scorecard.py` (bar 85) — add it as test 6 to §3. Evidence: `docs/research/RETENTION_MAX_RESEARCH.md`.

---

## 1. Anatomy of the first 3 seconds (the HOOK STACK)

| Time | What must already be there | Why |
|---|---|---|
| **0.00 s** (frame 1) | The SUBJECT on screen, large and readable at phone size. Something is MOVING. The narrator's first word is the sound; under it at most one soft real recording of something SEEN. [changed 2026-12-24: was "a REAL sound from a visible action"; audit W5] | The feed autoplays: the viewer sees frame 1 before hearing anything. A still opening looks like a paused ad. |
| **0.2 s** (0.3 at most) | The first spoken WORD is heard. [changed 2026-12-24: was "≤ 0.30 s"; audit W9] | No breath, logo, title card or silent beat. R3 in qa_retention. |
| **frame 0** | The question is on screen and readable. With the picture, it states the tension on mute. [changed 2026-12-24: was "≤ 1.0 s"; audit W4] | Some viewers watch muted; no reliable percent exists. [changed 2026-12-24: was "69 % watch with the sound off"; no primary source; audit W13] |
| **~1.0 s**, then the first cut | An unfinished EVENT in the world by about 1 s. The first cut comes when the hook length says (snap, standard 2.0 to 2.8 s, held, double) and KEEPS the person the video opened on. [changed 2026-12-24: was "≤ 1.5 s: the first cut, punch-in or new element"; audit W11] | WHO is on screen after the cut matters: `python tools/qa_firstcut.py`. R4. |
| **≤ 4 s** | Line 1 finishes (8 words or fewer is the aim, 11 the limit). [changed 2026-12-24: was "≤ 15 words"; audit W1] The gap is SPECIFIC: the viewer could say in one sentence what they want to find out. | A vague curiosity gap creates no pull (Loewenstein). |
| **≤ 5–8 s** | Beat 2 sharpens it: a stake, a surprising detail, or proof that the video will answer. | The first proof is on screen by 7 s: give them a reason to commit. [changed 2026-12-24: was "many viewers decide again around 3 to 5 s"; no primary source; audit W13] |

**The three-way match:** the picture, spoken line 1 and the on-screen text are about ONE thing, but the text is NOT line 1
again (voice: the claim; screen: the question it opens). [changed 2026-12-24: was "picture = spoken line 1 = on-screen text"; audit W4] Quick test: cover the captions and ask whether the picture alone shows the tension. Then
cover the picture and ask whether the words alone show it. **Both must pass.**

## 2. Word-level rules for line 1

1. **Put the strangest concrete noun first, or in the first 5 words**: "naked", "giants", "dirt", "two sentences",
   "3,000". Never open with a date, a name the viewer doesn't know, or "so".
2. **Make one claim.** Line 1 is a single idea. Save "and" clauses for beat 2.
3. **Use concrete words over abstract ones.** "Killed a tree" beats "performed a symbolic act". "Two words" beats "a
   statement of loyalty".
4. **End on the flip** (H1/H12): the twist is in the LAST 2–3 words of the sentence ("…Then Cain got married.").
5. **Use the viewer's own belief as the setup** (H6/H8): "You've probably heard…", but only when most viewers really have
   heard it.
6. **Put numbers on screen as digits** ("3,000", "86", "367"). The VO says them as words (ElevenLabs version).
7. **Keep it short**: 8 words or fewer is the aim, 11 is the limit. Two short sentences beat one long one. [changed 2026-12-24: was "8 to 12 words is the sweet spot; 15 is the ceiling"; audit W1]
8. **Say it the way people talk**: "He didn't." works better than "This assertion is historically inaccurate."
9. **Use no hype words**: "insane", "shocking", "you won't believe", "mind-blowing". The fact itself must surprise.

### Banned soft openers (they cost the first second)
"Have you ever wondered…" · "Did you know…" (unless the next three words are the shock itself) · "In this video…" ·
"Today we're going to…" · "Let me tell you a story…" · "Hey guys / Welcome back" · the channel name · "Before we begin…" ·
"In the year 325 AD…" (a date first) · "Most people don't know…" with nothing specific after it · "Wait for the end" ·
"Like and subscribe" anywhere in the voice (not only in the first 10 s) [changed 2026-12-24, second pass; audit W20] · any line that needs a second line before it makes sense.

## 3. The five hook tests (run all of them on every hook option)

1. **MUTE TEST**: frame 1 at 1.0 s + the on-screen text, with no sound. Can a stranger say what the video is about and why
   it's strange? Use a full-size still at frame 30.
2. **ONE-SECOND TEST**: only the first 1 s, sound on. Is something moving, is a word already spoken, and is the subject
   already there?
3. **SO-WHAT TEST**: would someone who has never opened a Bible still feel a pull? If the hook only works for insiders, add
   a stake ("…and it decided who Jesus is").
4. **PROMISE–PAYOFF TEST**: write the hook and the LAST LINE side by side. Does the last line answer exactly the gap the
   hook opened? If the hook promises "who chose the books" and the ending is about Constantine's mother, it fails.
5. **HONESTY TEST**: is every word true and fair to every side? Is anything implied that the video never shows? (Reverence
   and fairness rules win over any hook.)

Optional **SCROLL TEST**: put frame 1 between three screenshots of other Shorts at 180 px wide. Does it stand out (value
contrast, one face or object, a few big words)?

## 4. Fill-in templates (one per hook type; the type definitions are in ENGAGEMENT_TOOLBOX)

| Type | Template | Frame 1 |
|---|---|---|
| H1 Twist-ender | "[Normal-sounding statement], [the last 2–3 words flip it]." | The normal thing, with the flip element just entering the frame |
| H2 Tiny cause | "[Tiny thing] [huge verb] [huge thing]." | Extreme close-up of the tiny thing, mid-motion |
| H3 Stakes question | "[Plain, deep question]?" (≤ 8 words; never a bare yes/no question; a claim that opens a gap is as good) [changed 2026-12-24: limits added; audit W23] | One face reacting, plus the question's object |
| H4 In medias res | "[Subject] [violent/decisive verb] [object]." (present-feel past tense) | The action already happening |
| H5 You already do it | "Every [day/Sunday/Christmas] you [practice]. [Hidden origin fact]." | The practice in a modern, relatable moment |
| H6 Myth vs truth | "You've probably heard [myth]. [Short denial]." | The myth acted out, with a ✕ landing on the false part |
| H7 Impossible choice | "[Do small thing], or [lose everything]." | The person between the two options |
| H8 Skeptic's challenge | "If [their premise], then [hard question]?" | The skeptic's strongest image, fairly drawn |
| H9 Number | "[Number]. That's [what it measures]." | Huge digits plus the counted thing |
| H10 Object mystery | "This [object] [strange fact about it]." | The object in extreme close-up, being handled |
| H11 Direct address | (Use rarely; the narrator host is under review.) | — |
| H12 Contradiction | "[Thing A that is true]. [Opposite Thing B that is also true]." | Split frame or a match cut from A to B |

## 5. Frame-1 recipes (what the PICTURE does in the first second)

- **R-A Face + symbol + place** (approved by the owner on sack1204 v4): a face looking at the viewer, the key symbol and the
  place behind, a dark crisp subject against a bright background, a visible action plus its sound (shield snaps up +
  clank), and a punch-in by 0.7–1 s.
  [2026-12-24, second pass: this is the recipe the owner approved on sack1204 v4. On today's Christian videos the sound is the
  narrator's first word plus at most one soft real recording of what is seen; looking at the viewer is optional (2026-12-16); the
  punch-in stays as camera craft, but it is not the event; audit W5, W7, W8]
- **R-B Object in hand**: an extreme close-up of a hand doing something with the mystery object (fingers writing in dust,
  a hand lifting a stone, a seal pressed into bread). The hand belongs to a visible person (hands rule).
- **R-C Mid-action**: the story already moving (sailors heaving, a crowd shouting, a scroll being torn). Use motion blur on
  the fast part.
- **R-D Split contradiction**: two halves of the frame showing A and B (water→blood | water→wine), each half moving. Or a
  match cut at ~1 s.
- **R-E Number slam**: the digits land under the voice alone, no thud or stamp hit under the hook sentence [changed 2026-12-24: was "land with a physical sound"; audit W5], with the counted things behind
  them (3,000 figures in silhouette).
- **R-F Scripture spotlight**: an open codex page with ONE phrase lighting up (`"FAITH ALONE"` highlighted), plus the
  verse reference. It proves the claim at once and serves "Scripture on screen in every video".
Never open on: a calm wide landscape, an empty room, a title card, a slow fade from black, the narrator settling in, or
a logo.

## 6. On-screen text for mute viewers (hook and labels)

- **The hook text is the question: 5 words or fewer is the aim, 7 the limit, NOT line 1 again, at most 2 lines** [changed 2026-12-24: was "2 to 5 words"; audit W4], with ≤ 14 characters per line at the 112 px caption size. The key word
  is in yellow `#FFD93B`.
- **It is on screen and readable from frame 0** [changed 2026-12-24: was "on frame 1 or with the first word"; audit W4] and stays ≥ 1.2 s. One text element at a time, in
  (SEE ALSO 2026-12-24, phone-screen/PHONE_CARD.md "1. WHERE": the app's own top row covers the highest part of it) the top third, never on a face, never in the bottom 22 %.
- **Use the words-per-second budget**: a phone viewer reads about 3–4 words per second. A label stays at least
  `0.3 s × words + 0.4 s`.
- **Labels for names, dates and verses are tiny and factual** ("ATHANASIUS · AD 367", "JOHN 8:6"). They prove credibility
  on mute. Show a verse reference within the first 5 s whenever the hook claims something about Scripture.
- **The question is its own headline**, and the word captions stay off while it is up. Never show the same words twice.
  [changed 2026-12-24: was "the captions ARE the hook text in most videos"; audit W4]

## 7. Re-hooks and loops inside the video

- **The chain**: every beat is CAUSED by the one before. A BUT or THEREFORE at most every 8 s (12 fails) and a small answer at
  most every 15 s (20 fails): working numbers, untested. Keep the small questions specific ("So who did choose them?"), never
  "but wait, there's more". [changed 2026-12-24: was "micro-loops every 8 to 12 s"; audit W15]
- **A re-hook at a fixed percent is optional**: use one when the story brings a sharper question. [changed 2026-12-24: was
  "re-hook at 40 to 50 %"; audit W15]
- **The TURN at about 60 to 75 %** (a planning default): the step that changes the story. The ANSWER to the opening question
  is the LAST line, and nothing answers it earlier. [changed 2026-12-24: was "second twist at 60 to 75 %"; audit W2]
- **Loop seam**: write the last line so that frame 1 and line 1 read as its continuation, or as the question it answers.
  Example (canon): "…He wrote down what the churches had already been reading for two hundred years." → loops to "You've
  probably heard Constantine picked the books of the Bible." The visual seam matches (same place, same colour, the camera
  still moving). qa_retention R9 measures how similar the last and first frames are.

## 8. Worked hooks for the next ideas (VIDEO_IDEAS.md), each run through §3

**#1 Cain's wife** (H1): "The Bible says there were only four people on earth. Then Cain got married."
- Picture: Adam, Eve and Abel's empty place by a fire; Cain walks in hand in hand with a veiled woman (R-C).
- Text: `ONLY 4 PEOPLE?` → `CAIN'S WIFE?`
- Sound: a footstep in gravel and fire crackle on frame 1.
- Change: a punch-in on the woman at 1.2 s.
- Mute test ✓. So-what ✓ (a famous puzzle). Payoff ✓ ("…your brother" answers who she was and why it matters).
- Weaker version: "Have you ever wondered where Cain's wife came from?" (soft opener, no picture tension).

**#3 Jesus writing in the dirt** (H10 + H9): "Jesus only wrote one thing in His whole life. He wrote it in the dirt."
- Picture: R-B, an extreme close-up of His finger tracing in the dust, stones gripped in other hands at the edges of the
  frame.
- Text: `HE WROTE ONCE` → `JOHN 8:6`
- Sound: a fingertip scrape in dust.
- Payoff ✓: the stones dropping answers "what did it do". Say gently that the passage is missing from the earliest
  manuscripts (honesty test).

**#6 The naked young man** (H10): "There's a man in the Bible who ran away naked. Most Christians have never noticed him."
- Picture: torches in Gethsemane; a linen cloth left in a soldier's fist while a pale figure vanishes into the olive trees
  (R-C). Keep it modest: shown from behind, at a distance, in shadow.
- Text: `MARK 14:51`
- Sound: torch roar and running feet.
- Payoff ✓: the young man in white in the tomb.

**#25 3,000 died / 3,000 lived** (H12): "Moses turned water into blood. Jesus turned water into wine."
- Picture: R-D split, the Nile running red | a stone jar pouring red wine. Both are motion.
- Text: `WATER → BLOOD` | `WATER → WINE`
- Sound: a river rush plus a pour.
- Change: the split line wipes at 1.3 s.
- Payoff ✓: "…three thousand lived" closes the mirror.

**#29 Polycarp** (H7): "They only asked an old man to say two sentences. Just say them and go home."
- Picture: an 86-year-old face in the arena, a soldier's hand holding up a scroll with two lines (R-A).
- Text: `JUST 2 SENTENCES`
- Sound: a crowd roar on frame 1 (pro library).
- Payoff ✓: his turn of "Away with the atheists". Keep the martyrdom off screen (graphic rules).

**#34 Peter and Judas** (H12): "Two of Jesus' friends betrayed Him on the same night. One became the rock."
- Picture: two faces in profile, facing opposite ways, in one firelit courtyard.
- Text: `SAME NIGHT` · `SAME SIN?`
- Sound: a rooster crow at 0.0 s. It is literal: Peter's moment.

**#39 "Faith alone"** (H9 + R-F): "The phrase 'faith alone' is in the Bible one time. You might not like where."
- Picture: a codex page with "faith alone" lighting up gold.
- Text: `"FAITH ALONE"` → `JAMES 2:24`
- Fairness: beat 2 gives the Protestant reading (Eph 2:8–9) before Paul's phrase.
- Payoff ✓: "faith working through love".

**#44 "On this rock"** (H12): "Jesus called Peter 'the rock.' A few verses later He called him Satan."
- Picture: a match cut, Peter's face in warm light → the same face in cold shadow, at 1.0 s.
- Text: `"THE ROCK"` → `"SATAN"`
- Verse label: `MATT 16:18 · 16:23`

## 9. Checklist before the shot list (copy it into the plan)
- [ ] Hook type chosen in ENGAGEMENT_TOOLBOX, different from the last video's (engagement_log)
- [ ] 3 options written. Each passes the mute, one-second, so-what, promise–payoff and honesty tests. The choice is
      explained.
- [ ] Line 1: 8 words or fewer is the aim, 11 the limit [changed 2026-12-24: was "≤ 15 words"; audit W1], the strange noun in the first 5 words, no banned opener
- [ ] Frame-1 recipe named (R-A…R-F), with motion; the narrator's first word is the sound, heard by 0.2 s [changed 2026-12-24: was "a real sound at 0.0 s"; audit W5]
- [ ] The question on screen from frame 0, 5 words or fewer (7 at most), NOT line 1 again [changed 2026-12-24: was "2 to 5 words, readable by 1 s"; audit W4]; verse or date label by 5 s
- [ ] An unfinished event by about 1 s; the first cut KEEPS the opening person; first proof on screen by 7 s [changed 2026-12-24: was "first change by 1.5 s; beat 2 by 5 to 8 s"; audit W11, W14]
- [ ] Every beat caused by the one before, small answers on the way, the turn at about 60 to 75 % [changed 2026-12-24: was "micro-loops every 8 to 12 s, re-hook, second twist"; audit W15, W2]
- [ ] The last line IS the answer to the opening question (10 words or fewer) and loops into frame 1
- [ ] After the render: `python tools/qa_retention.py final.mp4 src/data/<name>_words.json` scores ≥ 85 with no FAIL
