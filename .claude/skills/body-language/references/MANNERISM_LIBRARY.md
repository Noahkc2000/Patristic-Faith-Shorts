# Mannerism library (src/engine/motion/Mannerisms.ts)

Self-adaptors (Ekman & Friesen 1969): what people do with their hands when they are NOT gesturing. People touch their face
about 23 times an hour (Kwok 2015); in CMU mocap of people waiting the hands make 12–34 small movements a minute. On screen
we show one VISIBLE mannerism every ~8–20 s per person (3–6 a minute for a listener).

Two kinds: POSTURES held for seconds, short ACTIONS (≈ 1–2 s), and HEAD-only ones. Moves in and out are minimum jerk
(0.4–0.75 s); the second hand follows 3 frames later. Targets are rig units (shoulders ±80/±94 at y −405, hips −236,
chin ≈ −445), written for the dominant hand = rig `r`; the planner mirrors them for left-handed seeds (~12 %).
Always draw with `elbowsAtSides` (BodyActor default) — the raw IK would fold chin / chest / hip elbows into the torso.

| name | kind | meaning / who | targets (d = dominant, o = other) | hold (s) | holy |
|---|---|---|---|---|---|
| touchChin | posture | thinking, weighing it, skeptical listener | d [30,−446] relaxed; o [84,−300] supports the elbow (a "4", never an X) | 1.6–3.6 | no |
| beardStroke | action | elder thinking (needs a beard) | d strokes [26,−438] → [16,−376], 0.8 s per stroke | 1.6–2.4 | no |
| handsBehindBack | posture | calm authority, waiting, inspecting | both behind the hips [40,−262]/[−44,−266] via the hip, `armsBehind` | 2.5–6 | no |
| thumbsInBelt | posture | at ease: worker, soldier | fists at the belt sides [88,−250]/[−90,−252] | 2–5 | no |
| handOnChest | posture | sincerity, humility, sorrow, "I" — the figure's RIGHT hand (rig `l`) | [40,−336] open | 1.4–3 | YES |
| rubHands | action | nerves, eagerness, cold | palms together at [±16,−288], 2.4 Hz rub | 0.9–1.8 | no |
| wringHands | posture | worry, grief, waiting for news | knotted at [±12,−294], slow 0.8 Hz twist, eyes down | 1.6–3.4 | no |
| claspFront | posture | respectful listening, humility, waiting | loosely clasped low [9,−254]/[−11,−259] | 2.4–6 | YES |
| holdWrist | posture | polite reserve | o holds d's wrist low [18,−246]/[2,−258] | 2.2–5 | YES |
| adjustMantle | action | a small tidy reset (any) | d pinches the collar [40,−428] → [56,−412] | 0.6–0.9 | no |
| handOnHip | posture | impatience, confidence, a challenge | fist on the hip [118,−256], elbow out | 1.8–4 | no |
| scratchHead | action | puzzled, embarrassed — never in a solemn beat | above the ear [104,−538], 4 Hz scratch | 0.7–1.2 | no |
| smoothRobe | action | getting ready, nerves | both hands brush down the front | 0.6–0.8 | no |
| lookDownUp | head | thinking, shame, prayer, shyness | pitch 0.3, eyes down | 0.8–2.2 | YES |
| shiftWeight | head/body | everyone, often | hips slide 9, lean 1.2°, shoulders counter-tilt | 1.5–4 | YES |

Personas: confident, authoritative, nervous, thoughtful, humble, grieving, warm, skeptical, impatient, elder, labourer,
shy, calm. Situations: listening (≈ 4/min), waiting (5), speaking (1.5 — the hands belong to gestures), walking (1),
praying (2). Matching tags weigh ×3; a persona with no matching tag weighs ×0.35.

NOT in the library — arms folded across the chest: on our rig the forearm (92) is much shorter than the torso is wide
(≈ 200), so it always reads as hands clasped at the chest ("puppy paws", banned). Use handsBehindBack, holdWrist or
handOnHip for that attitude.

Rules of use
- `busy` windows = when this person gestures or acts; nothing is planned there.
- Crowds: `groupMannerisms` (or pass `avoid: [...other plans' events]`) — no two people do the same thing at the same time;
  `auditMannerisms` must return [].
- Use the SAME seed for the plan and the actor (the resting-hand drift must match, or the hand jumps at the start).
- Grief / solemn beats: humble/grieving personas only (handOnChest, claspFront, wringHands, lookDownUp) — never
  scratchHead, rubHands or handOnHip.
