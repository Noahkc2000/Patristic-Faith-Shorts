# Face timing tables (30 fps)

## Tempo (how a preset arrives) — `TEMPO` in FacePerformance.tsx
| tempo | attack | overshoot | settle | use for |
|---|---|---|---|---|
| snap | 3 f | 12 % | 6 f | shock, terror, startle, betrayal hit |
| quick | 5 f | 7 % | 7 f | anger, fear, wonder, contempt, scorn |
| normal | 8 f | 4 % | 8 f | most thought and resolve faces |
| slow | 16 f | — (eased) | — | sorrow, awe, worship, tender, guarded hope |
| verySlow | 26 f | — (eased) | — | dawning hope, open grief, serene peace |
Release of the previous state: 14 f. Curves: easeOutCubic up to 1+overshoot, then easeInOutSine settle; slow
tempos use a pure easeInOut. Never `Easing.linear` on a face.

## Overlapping action — `CHANNEL_OFFSET` (frames relative to the cue minus `lead`)
eyes −3 · brows −1 · lids 0 · mouth +2 · FaceX extras +2 · head +3 · body +6 (halved for snap).
`lead` (default 5 f, 2 f for snap): the face starts BEFORE the word so the peak lands on it.

## Anticipation
| type | what | length |
|---|---|---|
| blink | half-blink as the thought changes | 4–6 f |
| inhale | chest + head rise, lips part a little | 6–8 f |
| dip | head draws down/in | 4 f |
| squash | 3-frame squash, eyes pinch | 3 f |
| freeze | everything stops (no darts, no blinks) | 4–8 f |

## Beats (layered one-shots, `BEAT_LEN`)
blink 6 · doubleBlink 12 · swallow 16 · gulp 18 · sigh 36 · nod 16 · nods 28 · shake 26 · browFlash 12 ·
thinkBeat 36 · doubleTake 24 · lipPress 14 · wince 16 · startle 16.

## Flashes (micro-expressions)
`flash:<preset>` = envelope 1 f up / 2 f hold / 3 f down on the FACE only (no head/body). Max 2 per video.

## Rhythm targets
- Hold an expression 25–60 f after it lands (blinks, darts, breath keep it alive).
- A speaker changes state at most every ~1.5 s; a listener every ~3 s.
- Blinks: shut 2–3 f / open 4–6 f; one on every head turn > 20°; none in terror.
- REPLACED 2026-12-24 (see face-acting/references/EYES_AND_SPEECH.md "Eyes"): Saccades: snaps of 1–2 f, then holds of 25–60 f.
- REPLACED 2026-12-24 (see face-acting/references/EYES_AND_SPEECH.md "Eyes"; the eyes lead the head by 2 to 4 frames): Eye tracks: eyes 3 f, head follows ~10 f later with ~35 % of the turn.
