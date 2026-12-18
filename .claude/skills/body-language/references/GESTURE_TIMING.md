# Gesture timing (src/engine/motion/Gesture.ts)

Phases (Kendon 1980; McNeill 1992): preparation → (pre-stroke hold) → STROKE → post-stroke hold → retraction. Strokes
closer than ~1.2 s CHAIN (no return to rest). The apex lands inside the stressed syllable, a hair after its start
(Leonard & Cummins 2011). Defaults: prep 0.32 s, stroke 0.16 s, apex +0.06 s after the word, hold by kind, retract 0.5 s.

Measured (CMU, section 3 of the doc)
- calm speaker: hands busy ~42 % of the time, moves 0.34–0.39 s, mostly resting at the sides.
- animated speaker: busy 80–86 %, moves ≈ 0.7 s, hands at chest/stomach height, forward toward the listener, elbows ~90°,
  the two hands nearly independent (correlation 0.19).
- quarrel: hands up to just above the shoulders, wide (out to ~180), moves ≈ 0.25–0.47 s.
- rest → apex is ONE movement whose speed peaks at ~0.56 of it. The old rig curve had two humps with a near-stop between
  preparation and stroke (RMS 0.76 against mocap); `fluid: true` gives one hump (RMS 0.20).

Options (all opt-in; defaults unchanged)
| option | what it does | use |
|---|---|---|
| `fluid: true` | preparation speeds up into the stroke, the stroke cushions into the apex | always on new videos |
| `space: 'closed'` | 0.72× size, 14 lower — shy, grieving, humble, intimate | per character / beat |
| `space: 'open'` | 1.18× size, 10 higher — confident, teaching a crowd | |
| `partial: true` (2.8 s) | between strokes too far to chain, the hands go only half-way home (Kendon's partial retraction) | always |
| `asym: true` (+ `dominant`) | the second hand of a two-handed gesture: 0.78×, 8 lower, 2 frames late | always |
| `roll: true` | `gestureAt().roll` = forearm roll for `trueHand` (palm-up 150°, beat 60°, point 40°) | with handModel 'true' |

Quintilian 11.3 (the period's own rules, fits our reverent tone): hands between the eyes and the chest; never above the
eyes (the `space` cap at y −560, except `raise`) or below the breast for long; the hand crosses to the other side only
within the shoulder line; the left hand never gestures alone; gesture follows the thought, begins and ends with it;
short gestures for gentle or sad words, longer for weighty ones; no flapping elbows, no arm thrown up to the roof, no
restless fingers. Raised hands = adoration, lowered = supplication.

How many: one gesture every 1.5–3 s for the speaking character (auditGestures flags more than 1 per 1.2 s). Calm or holy
speakers fewer and smaller (holy = ×1.3 slower, 0.8× size, no overshoot, no fist or chop).
