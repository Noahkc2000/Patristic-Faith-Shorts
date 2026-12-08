# SCRIPT SCORECARD — clarity, hook, engagement, sustained attention (owner, 2026-12-08)

The owner: *"just as you give me an engagement score for the video after it's rendered, give me a clarity score for
scripts and proof-read them for clarity, engagement, hook and sustainable entertainment throughout the script …
rewrite if you need to."* Run this on **every script before the owner sees it**, and again after every rewrite. The video
gets `qa_retention.py` after rendering; the script gets this before recording.

## 0. How to run it (two halves, both every time)
1. **Automatic half** — `python3 tools/qa_script.py voiceover/scripts/<name>.txt` (`--channel christian` for the other
   channel's lengths, only if the owner asks for that channel). It counts what can be counted: sentence length and
   variety, clause-stacking, passive voice, reading grade, numbers, names, pronouns after two names, the hook's length
   / concreteness / tension / banned openers, turn words ("but-therefore"), hype words, the longest stretch without a
   turn, context dumps, wrap-up words, the loop, the length. **No FAIL allowed; aim for ≥ 95.**
2. **Judgement half** — score the four areas below, 25 points each = 100, by doing the three listening passes in §1.
   **Ship ≥ 90 with no area under 21. 80–89: fix the named weak spots. Under 80: rewrite the structure.**
3. **Report to the owner** in this shape (plain words):

   | Area | Score | Why (one line) |
   |---|---|---|
   | Clarity | /25 | … |
   | Hook | /25 | … |
   | Engagement | /25 | … |
   | Sustained attention | /25 | … |
   | **Total** | **/100** | automatic: N/100 |

   Then: the 2–3 strongest things, every fix made (old line → new line, and why), and the final script.

## 1. The three listening passes (do them; don't guess)
- **Pass A — the cold listener.** Read the script as someone who has never heard of the story, ONCE, at speaking speed,
  with no pictures. Mark every spot where you would ask "wait, who?", "how?", "what does that mean?" or "is that right?".
  Each mark is a clarity fix. (A viewer can't re-read a spoken line.)
- **Pass B — the attention map.** Split the script into ~5-second windows (≈ 13 words for Noah, ≈ 12 for Marcus). For
  each window write the question the viewer is waiting to have answered RIGHT NOW. A window with no open question is a
  **dead zone** — the swipe point. Fix it with a turn, a question, a number that escalates, or by cutting it.
- **Pass C — the nit-picker.** Check every line for: a word a 12-year-old wouldn't know · two facts in one sentence · a
  number that could be a picture instead · a name that could be a label on screen instead · a sentence nothing on screen
  can SHOW · a promise in the hook that the ending doesn't pay.

## 2. The four areas (25 each)

### CLARITY /25 — can it be followed in one hearing?
| 5 pts each | Full marks when… |
|---|---|
| One idea per sentence | subject–verb–object, ≤ ~12 words, no dependent clauses (NPR: "toxic to radio writing") |
| Who / where / when in the first ~8 s | the viewer knows the person, the place and the stakes before the first twist |
| Every step is shown, no logic jumps | each cause is said before its effect ("Two men each whisper a number. Neither knows the total.") |
| No name soup, no number soup | ≤ 3 spoken names, ≤ 1 number per sentence; extras go on screen as labels |
| Pass A found nothing | no "wait, who/how?" marks left; every pronoun has one clear owner |

### HOOK /25 — does line 1 make swiping feel like a loss?
| 5 pts each | Full marks when… |
|---|---|
| The strangest TRUE moment first | a concrete image you can draw (a horse doing maths), ≤ 12 words (Noah) / ≤ 15 (Marcus) |
| A clear question with the answer out of reach | the curiosity gap (Loewenstein): the viewer knows exactly what they don't know |
| An impossibility or stakes | "experts can't…", "nine minutes left", "nobody notices" |
| Hook stack | picture = line 1 = on-screen text; readable on mute by ~1 s |
| Honest and paid off | the last line answers the hook's question; no bait |

### ENGAGEMENT /25 — is it entertaining, not just informative?
| 5 pts each | Full marks when… |
|---|---|
| But / therefore, never and-then | every beat is caused by the last or reverses it (Parker & Stone's rule) |
| Escalation | each beat is bigger than the one before (one question → fractions → the time → New York papers → experts) |
| Specifics + receipts | numbers, names, objects; the hardest-to-believe claim gets a receipt |
| A laugh or surprise beat every ~15 s | the calm voice's understatement ("Reasonable."), a picture gag, an ironic turn |
| The viewer has a job | they try to answer, predict, or pick a side (the Fork); the twist re-frames what they saw |

### SUSTAINED ATTENTION /25 — is there always a reason to stay?
| 5 pts each | Full marks when… |
|---|---|
| No dead zones | Pass B: every 5-s window has an open question |
| Re-hook at 40–50 % | a new question or a change of game ("Then a student changes one thing.") |
| Second twist at 60–75 % | the turn that re-frames everything ("Hans can't count.") |
| Loops opened AND closed | every open question is answered; never pile up unanswered loops (it tires viewers) |
| The payoff is the last line + the loop | no wrap-up, no recap, no "follow for more"; the last words lead back into line 1 |

## 3. Rewrite playbook (problem → fix)
| Problem found | Fix |
|---|---|
| A sentence that needs re-reading | split it; put the subject first; move the name/number to an on-screen label |
| A dead zone | add a turn word with a real turn (but / so / until / can't / nobody), a viewer question, or cut the window |
| A flat middle | escalate (bigger number, higher authority, worse decision) or add the deadpan grade |
| A twist that needs explaining | say the mechanism in 3 short sentences of visible action ("they lean in… their head lifts… Hans stops") |
| A hook that only describes | add the impossibility/stakes ("…and the experts can't find the trick") |
| An ending that sums up | end on the sting; make its words echo line 1 so the replay continues the sentence |
| Too long (> 60 s Noah / > 55 s Marcus) | cut a whole beat, not words from every line; keep the hook, the hinge and the last line |

## 4. Why these rules (research, 2026-12-08)
- **Curiosity gap:** curiosity comes when attention focuses on a gap in one's knowledge; a salient, specific question
  raises it, and the answer must feel attainable (Loewenstein 1994; Golman & Loewenstein) —
  https://www.pbs.org/wgbh/nova/article/how-to-stimulate-curiosity/ ·
  https://www.cmu.edu/dietrich/sds/docs/golman/golman_loewenstein_curiosity.pdf
- **Writing for the ear:** one idea per sentence, subject–verb–object, ~8–12 words, everyday words, few numbers, active
  voice, read it aloud — https://human.libretexts.org/Courses/Southern_Illinois_University/The_OER_Guide_to_Media_Writing/07%3A_Writing_for_Audiovisual_Media/7.01%3A_Writing_for_the_ear ·
  https://www.npr.org/sections/npr-training/2025/05/31/g-s1-66074/would-you-say-it-that-way-tips-on-writing-for-your-voice ·
  https://us.humankinetics.com/blogs/excerpt/tips-for-writing-for-broadcast
- **Open loops / re-hooks:** a promise of information not yet delivered carries viewers through the middle dip; small
  loops every 10–15 s; unpaid stacked loops cause fatigue; sign-offs cause drops (practitioner sources, unverified
  numbers) — https://www.grow-it.se/en/resources/short-form-video-scripting-retention-hooks ·
  https://www.hooked.so/blog/how-to-script-a-video · https://gpt.social/blog/how-to-script-short-form-videos-2026
- **But / therefore:** Trey Parker and Matt Stone's storytelling rule (beats joined by "but" or "therefore", never
  "and then") — widely taught craft rule; used here as the turn-word engine.
- Retention evidence for the video itself (hooks, pacing, loops): `docs/research/RETENTION_RESEARCH.md`.

## 5. Calibration (automatic scores of past scripts, 2026-12-08)
Surgeon 84 (name soup, a 16 s stretch with no turn) · Pig War 82 (number soup, a 25 s stretch with no turn) ·
Horse v1 100 / final 100 (the judgement half separated them: v1 judged 88, final 95 — see LESSONS.md).
