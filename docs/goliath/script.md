# David vs Goliath — "the spot the armor missed" (Christian channel, 2026-12-17)

Voice: Marcus (eleven_v4), take a; "Bronze leg guards." cut inside its own silence, pauses capped at 0.30 s with
`tools/voice_edit_clean.py` (no time-stretch). 49.3 s of voice, 157 wpm, video 50.1 s. Sources: `docs/goliath/claims.md`
(qa_claims 100/100). Hook plan: `docs/goliath/hook_plan.json` (hook_scorecard 100/100). Script score (qa_script): 92/100.

## [3-SECOND HOOK AUDIT] (0–7 s)
- **Family:** flash-forward (pick_opener; the last two were wrong-answer and hidden-detail). **Hook length:** SNAP (cut at 1.8 s).
- **Frame 0:** Goliath close and bright, low angle, in full bronze (helmet, scale coat, spear), eyes on the viewer, under the
  headline GOLIATH: 125 LB OF BRONZE. Frame-0 subject = line-1 subject = a figure everyone knows, named at 0.0 s.
- **Sound on frame 0:** Marcus's first word + bronze scales clinking (real foley, no bass hit).
- **1.0 s change:** he drives his spear butt into the ground on "hundred" — dust, a 5 px shake.
- **Cut 1 (1.8 s):** the SAME giant, closer: the scale coat with 5,000 SHEKELS ≈ 125 LB · 1 SAMUEL 17:5 (first proof at 3.0 s).
- **2–7 s:** the flash-forward — "One stone found the spot it missed": one stone flies at his head, freezes ("1 STONE"),
  rewinds — then the tale of the tape fills in (helmet, iron spear tip 15 lb).
- **Promise:** all that armor still missed one spot. **Paid:** "his forehead" at 39.1 s (73 %); second turn: David never
  credited the sling — "The battle is the Lord's" (47.8 s), the last line.
- **Line 1:** 7 words. **Honest:** every number from 1 Sam 17:5–7 at ~11.4 g per shekel; the forehead row is an inference
  from 17:49 and labelled so in the ledger.

## Shot table (cuts keyed to words; src/goliath/GoliathVideo.tsx SHOTS_GOLIATH)
| # | starts on | picture | camera / grammar | on screen |
|---|---|---|---|---|
| S1 | 0.0 | Goliath MCU, low angle, spear plant on "hundred" | push-in, shake | GOLIATH: 125 LB OF BRONZE |
| S1b | 1.8 | the scale coat, closer (face out of frame) | push-in | 5,000 SHEKELS · ≈ 125 LB · 1 SAMUEL 17:5 |
| S2 | "One stone" | flash-forward: a stone flies in from David's side, freezes, rewinds | freeze + rewind | 1 STONE |
| S3 | "A bronze helmet" | Goliath in the valley, the ledger fills in | slow push | GOLIATH'S GEAR ledger |
| S4 | "For forty days" | the Valley of Elah: two camps on two hills, the wadi, the shield-bearer before him | wide | DAY 1 → 40 · 1 SAMUEL 17:16 |
| S5 | "Nobody went" | Israel's men in depth step back; the giant far below | 3/4 turns | — |
| S6 | "Then a young shepherd" | David walks in with staff and bread | tracking | DAVID · A SHEPHERD |
| S7 | "King Saul" | Saul — a head taller (1 Sam 9:2) — lowers his own helmet onto David | two-shot in depth | KING SAUL'S OWN · 1 SAMUEL 17:38 |
| S7b | "David took it off" | hands on the brim, lifts it off, holds it at his chest | MCU | — |
| S8 | "He chose" | POV at the brook: five stones into the shepherd's bag, counted | POV insert | 1…5 · SMOOTH STONES · 1 SAMUEL 17:40 |
| S9 | "Goliath scoffed" | over David's shoulder up at Goliath and his shield-bearer | OTS, low | "AM I A DOG…" · 1 Samuel 17:43 |
| S10 | "But a sling is no stick" (re-hook) | the sling whirls at his side | push-in | A WEAPON OF WAR |
| S11 | "Israel's best slingers" | JUDGES 20:16 card; a stone grazes one hanging hair | insert | verse card, 1 HAIR |
| S12 | "And all that bronze" | a gold scan rises over the armor; everything dims but the forehead | push-in ECU | ALL BRONZE… → EXCEPT HERE |
| S13 | "The stone sank in" | the stone strikes (no wound): flash, shake, eyes close | ECU | — |
| S13b | "The giant fell" | knees buckle, he tips forward onto his face; spear slaps flat; dust; the helmet rolls free | wide | — |
| S14 | "But David never thanked" | the sling hangs from his fist (simulated), he lets it fall | MCU | — |
| S15 | "He'd already shouted why" | David points up to heaven, Goliath far behind | push-in | THE BATTLE IS THE LORD'S · 1 SAMUEL 17:47 |
| end | +0.42 s | whip into frame 0; the sling's whirl carries over the seam | LoopWhip | — |

## Variation profile (plan_variation --check)
series hidden-detail · opener flash-forward · hook_len snap · structure ledger-count · rehook reversal (mid) · camera
inserts · rhythm accelerate · colour mono-accent · through_line counter · participation count · payoff verse · loop
sound-bridge · narration narrator · length long. Two repeat flags accepted (the voice was already recorded): series
hidden-detail (3 of the last 4) and length long (5 of the last 6). **The next Christian video must be short/mid and a
different series.**

## Clarity check (CLARITY_PASS)
- One message: Goliath had every advantage people can see; David won because the battle was God's — and he said so first.
- Every why: why nobody went (the armor ledger + 40 days); why the sling is not a toy (Judges 20:16); why the stone could
  win (the one bare spot); why David didn't thank the sling (his own words, 17:47).
- Every name tagged on screen (DAVID · A SHEPHERD, KING SAUL'S OWN); every verse on screen with its reference.

## The four aims
1. Works it out with us: the ledger makes the viewer feel the odds, then the verse and the bare spot let them see the answer
   before the narrator confirms it. 2. Entertained: the most famous fight in the Bible with a freeze-frame flash-forward and a
   twist at the end. 3. Educated: shekel weights, the sling as a weapon of war, the exact verses. 4. Perspective: victory
   belongs to God, said in Scripture's own words, no label.

## Prediction (opener_log)
Familiar figure on frame 0 + a concrete number + first proof at 3.0 s: **predict 70–76 % stayed**, the biggest risk the
ledger stretch (6–11 s) and the 50 s length.
