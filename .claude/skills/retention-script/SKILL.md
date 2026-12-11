---
name: retention-script
description: Write (or rewrite) the SCRIPT of any Short on either channel for high engagement and long watch time, designed together with the animation — load it for every new script, hook, rewrite or re-record, inside /engage (Christian) and original-shorts-storyteller (Stickman), and whenever the owner says script, watch time, retention, engagement, "people swipe", "drop-off". Gives the evidence-based rules (curiosity gap at the half-known sweet spot, but/therefore causal chains, one picture per sentence, refrains the viewer predicts, nothing ending-shaped before the payoff), the second-by-second retention map from the owner's own curves, the script-as-shot-table format, the pre-recording scorer tools/qa_script.py, and the post-upload learning loop. Channel skills still decide VOICE and RULES; this skill decides STRUCTURE.
---

# Retention Script — know before recording whether people will stay

Owner (2026-12-10): *"write scripts to go along with your animated skills of engagement … knowing ahead of time what would
create very high engagement and long watch time for every video."* Evidence and sources: `docs/research/SCRIPT_RETENTION_RESEARCH.md`
([R] research · [O] our own retention curves · [C] consistent craft). The owner is a beginner: explain choices in plain words.

**Channel split.** Christian channel: voice, wording and honesty from `docs/CHANNEL_DIRECTION.md`, the CLARITY PASS and the
four aims (`apostolic-shorts`); Stickman: the "Calm Voice, Loud Picture" house style (`original-shorts-storyteller`). This skill
is only the STRUCTURE both share. Reverence and truth beat every retention rule.

## 1. The seven laws (why people stay)
1. **Half-known beats unknown** [R: Kang 2009, replicated]. Curiosity peaks when viewers partly know the answer. Best topic =
   a story they know + a detail they never noticed. Test: can a viewer say "I know this story" AND "wait, I never saw that"?
2. **A gap they can feel closing** [R: Loewenstein; Ovsiankina]. One question is open at every second — never zero (they leave)
   and never more than 2–3 at once (they get lost). The gap widens first (line 2), then narrows in steps, and closes on the last line.
3. **But / therefore, never "and then"** [C: Parker & Stone]. Every beat is caused by the last one or reverses it. A beat you can
   delete without breaking the chain gets deleted.
4. **A story carries the point** [R: narrative transportation]. A person, a place, a choice, a consequence. Explanation lines
   only between story beats, one at a time.
5. **Every sentence is a picture** [R: concreteness; C: say-it-see-it]. Nouns you can draw and verbs you can see. If the
   animator can't draw a sentence, rewrite it. One sentence ≈ one shot ≈ 1.5–3 s.
6. **Let them work it out** (the owner's first aim). Use a refrain or pattern the viewer can PREDICT ("He gets up." ×3), then
   confirm it with evidence ("Matthew writes the same words three times"). Discovery holds better than being told.
7. **Nothing ending-shaped before the end** [O: prayer −23 points]. No line before the payoff that sounds final ("It didn't.",
   "And so…", "In the end…"). The payoff is the last line, short, and the cut comes 0.3–0.6 s after it.

## 2. The retention map (second by second, from the owner's own curves)
| Where | What the script must do | Measured reason |
|---|---|---|
| 0–3 s | Hook stack: the picture, line 1 (≤ 8 words) and the on-screen text say one tension (swipe-stopper family) | 1 in 3 decide in the first second |
| 3–8 s | Line 2 WIDENS the gap; never answer the hook. Write the PROMISE NOTE: what line 1 + frame 0 promise, the first instalment (a concrete new fact by ~12–18 s) and the second it is paid in full (60–75 %). A hook that promises more than the video pays loses people at 8–15 s (research G1–G2) | canon answered at 3.9 s → −30 points 4–8 s |
| 4–20 s | Only action + a new visible fact every ~2 s; no context, maps, dates, document close-ups | the decision zone (prayer/canon curves) |
| ~12–18 s | (40–55 s videos) a SMALL second hook: a new concrete fact/picture that widens the gap again — the first wave of doubt arrives here (FIRST_2_SECONDS_RESEARCH E8) | vendor curves: ~60 % left at 15 s |
| 35–60 % | RE-HOOK: a new fact or question that reframes ("Three times, Matthew writes the same words") | the sag |
| 60–75 % | The ANSWER, in one plain line the viewer half-guessed | "I got it" moment |
| 75–95 % | SECOND TURN: a bigger reveal opened by the answer ("But the Bible does give him one word.") | viewers learn the end isn't where it seems |
| last line | PAYOFF ≤ 10 words, echoes line 1 (loop seam), no wrap-up; the peak line and the payoff are ONE beat | prayer lost viewers before a late payoff |

## 3. Writing order (every script)
1. **Angle**: state the familiar story + the hidden detail in one line (law 1). If there is no hidden detail, find another idea.
2. **Last line first** (≤ 10 words; share a word or image with line 1 for the loop).
3. **Hook**: run `python3 tools/pick_opener.py`, write 3 options inside the family, pick one (HOOKS.md tests).
4. **The chain**: list the beats as `BUT …` / `THEREFORE …`. Under each beat, write the viewer's open question at that moment.
5. **Lines**: one picture each; vary lengths (short-short-long); present tense for story scenes; names tagged once; numbers concrete.
6. **Script-as-shot-table**: write every line WITH its picture · camera · on-screen text · sound · device (the table in
   `docs/joseph/script.md` is the model). No picture → rewrite the line, before any recording.
7. **Score it**: `python3 tools/qa_script.py voiceover/scripts/<name>.txt --answer "<phrase that answers the hook>"`
   (`--stickman` for that channel) → ≥ 85 and no FAIL. Then the Clarity check (Christian) or the storyteller self-check (Stickman).
8. **Read it aloud once, muted picture in mind**: does each sentence change what the viewer sees?
9. After the voice: `tools/tighten_vo.py` → `tools/qa_pacing.py` (real timings replace the estimate).

## 4. Line craft (quick list)
- Line 1 ≤ 8 words, concrete (a name, a number or a picture), no banned opener; line 2 escalates.
- **Front-load line 1 (2026-12-10):** the word that opens the gap (never, no, didn't, killed, the name, the number) is
  heard by ~1.0–1.2 s — start ON the stake, not a lead-in ("Joseph never says a word." not "The man who raised Jesus never
  speaks."; "Constantine picked your Bible. Or did he?" not "You've probably heard Constantine picked…"). The headline on
  frame 0 uses the same words (swipe-stopper references/FIRST_2_SECONDS.md §4).
- Max ~20 words a sentence; never three sentences over 14 words in a row.
- Kill fog words (significance, concept, essentially, ultimately, profound, aspect, meaning).
- Use rhythm: three short beats, then a longer one; one deliberate pause (`...`) only right before the payoff word.
- Few voices: ≤ 2 sources besides Scripture (Christian); ≤ 3 new names per 10 s.
- A question the viewer can't answer yet = good; a question the video never answers = forbidden.
- Comment question: one honest, debatable question for the pinned comment (not spoken as a wrap-up).

## 5. Predict, then learn (the loop that makes this master-level over time)
1. Before recording: the qa_script score + the retention map. Write a one-line PREDICTION into the video's `docs/<video>/script.md` (copied into `docs/engagement_log.md` when it ships)
   ("expect the dip at the Luke line ~31 s").
2. After upload (≥ 1,000 impressions): the owner's retention screen recording →
   `python3 tools/retention_from_recording.py <rec.mp4> src/data/<name>_words.json --dur <s> --stayed <%>` → which LINE each
   drop sits on + the diagnosis (hook / coherence / slow bleed / mid-clip cliff / end drop; `tools/diagnose_retention.py`
   works from typed numbers too).
3. Compare with the prediction; add one row to §6 and, if a checker rule missed it, add the rule to `tools/qa_script.py`.

## 6. Lessons from real numbers (add a row per measured video)
| Video | Stayed % | What the curve showed | Rule it created |
|---|---|---|---|
| Canon | 64.0 | steep loss 4–8 s after "He didn't." at 3.9 s | never answer the hook before ~8 s (qa_script S9) |
| Prayer | 63.3 | −23 points after "It didn't." at 47.5 s, before the payoff | nothing ending-shaped before the payoff (S12) |
| War | 64.5 | middle held (65–81 % viewed) | first-second swipes are the main loss → swipe-stopper |

## 7. Worked example — Joseph (2026-12-10, qa_script 100/100)
Angle: everyone knows Joseph from Christmas; nobody notices he never speaks. Last line first: "The name he gave the boy... Jesus."
(echoes "Jesus" in line 1). Chain: never speaks → BUT his bride is pregnant → THEREFORE he plans to leave → BUT an angel says
take her → he gets up → BUT Herod → he gets up → Herod dies → he gets up → re-hook: Matthew's same word three times → even at
twelve, Mary speaks → answer: he doesn't say, he gets up → second turn: one word → payoff: Jesus. Full table: `docs/joseph/script.md`.
