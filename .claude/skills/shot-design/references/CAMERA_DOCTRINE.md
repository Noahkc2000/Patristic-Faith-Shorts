# CAMERA DOCTRINE — how this channel films (Mastery 6/7, 2026-12-18)

Read this before planning the camera of ANY Christian-channel video. It is the short version of
`docs/research/MASTERY_2026-12/06_CINEMATOGRAPHY.md` (sources, research and the Goliath v2 audit live there).
The tools: `src/engine/camera/CameraLanguage.ts` (+ `npx tsx tools/plan_camera.ts`), `src/engine/camera/Rigs.ts`,
`python tools/qa_eyetrace.py`, QA comp `CinematographyTest`.

## The one idea
**The camera is a storyteller with a personality that is decided BEFORE the shots.** Every great film we studied does this:
Pixar's *Inside Out* wrote camera rules for each world and rated every scene's intensity 0–10 so the camera got bolder exactly
where the story did (Patrick Lin, SIGGRAPH 2015). Bruce Block (*The Visual Story*) says the same thing in one rule:
**contrast = intensity, affinity (sameness) = calm.** Our videos lost this: Goliath v2 used a push-in on 13 of 19 shots, so the
push-in meant nothing, and every person faced the lens at eye level ("a school photo").

## The 12 laws (in order of importance — never break a higher one for a lower one)
1. **Emotion first.** Walter Murch's Rule of Six ranks a cut by emotion (51 %), story (23 %), rhythm (10 %), eye-trace (7 %),
   the 2D plane of the screen (5 %) and 3D space (4 %). A "correct" cut that kills the feeling is wrong.
2. **One camera language per video** (`CameraLanguageCard`): a grammar (scale-contrast, witness, investigation,
   icon-stillness, journey, confrontation), roles for every character, a lens set of 3–5 lenses, and an INTENSITY GRAPH.
   The camera's contrast must rise and fall with the story (`plan_camera.ts` checks it: ρ ≥ 0.3).
3. **Every move has a reason** (Roger Deakins: "if the camera moves it's got to be for a reason"). Write the reason next to the
   move. No reason → hold. A move lands ON its word (`landOn`).
4. **Stillness is a tool.** At least 2–4 holds per video (Miyazaki's "ma": emptiness between the claps; Deakins' held shots in
   *Sicario* build dread). No single move on more than 40 % of shots.
5. **Height and angle mean something** (Mascelli's Five C's; Kraft 1987: low angles make a subject look stronger). Low = power,
   hope, threat from below; high = smallness, grief, defeat; eye level = equal. Holy figures: low 3/4 at most −18°, never
   worm's-eye, dutch, punch, whip, dolly-zoom or shake. David in Goliath has the same guard (owner).
6. **Lens means something.** Wide (18–24 mm) close = being THERE, energy, distortion, the world around the face (Lubezki shot
   *The Revenant* mostly on ~12–21 mm full-frame-equivalent lenses close to the actors). Long (85–135 mm) from far = watching,
   intimacy without intrusion, compression of crowds and armies (Kurosawa). Faces photographed close with a wide lens are
   judged less trustworthy (Bryan, Perona & Adolphs 2012) → **holy and trusted faces: 65–85 mm from further back.**
7. **Stage in DEPTH, never in a row.** Foreground – subject – background, people at different distances, the triangle
   (Spielberg's oners, Kurosawa's layers). In 9:16 depth is the free axis; width is precious.
8. **The 180° line and screen direction are kept on purpose.** Two people: both OTS shots from the SAME side of the line
   (`otsShot(…, lineSide)` with one value; `overShoulder`: flip `side`). Travel: one direction for the whole journey (going
   out left→right, coming home right→left). A deliberate line-cross is a story event (the verdict, the turn) — tag it.
9. **Cut on action, match on shape, hide cuts in foreground wipes.** Edits that follow continuity rules are missed more often
   (Smith & Henderson 2008, "Edit Blindness"); motion, gaze and pointing carry the eye across a cut (Tim J. Smith 2012,
   Attentional Theory of Cinematic Continuity).
10. **Guard the eye-trace.** Put the next shot's subject where the last shot left the eye (≤ 0.20 frame widths is smooth,
    > 0.33 makes the eye hunt). Viewers look at the same spot at the same time (Loschky et al. 2015 "tyranny of film"), mostly
    where things MOVE (Mital et al. 2011). Check with `tools/qa_eyetrace.py --plan shots.json`.
11. **Scale is a camera choice.** A giant reads only when the camera is at a normal person's eye height looking UP, a normal
    man stands beside him, his head may be cut by the frame top, and he moves slower (Godzilla 2014 kept the camera at the
    humans' ground level; Pacific Rim slowed its giants). `scaleFrame()` + `scaleReads()` + `giantTime()`.
12. **Reserve the extremes.** If everything is a close-up, the close-up stops working (Hoyte van Hoytema on *Oppenheimer*:
    the ECU has to be saved). One dolly-zoom per video at most; one spectacle beat; one big flip.

## The approach checklist (every video, before any camera code)
1. Fill the CAMERA LANGUAGE CARD (`CAMERA_LANGUAGE_CARD.md`): grammar, idea in one sentence, roles, screen sides, lens set,
   reverent characters, sections with intensity 0–10, the Block contrast plan, the flip moment.
2. Write the beats (one per line of script or per visual change) in `docs/<video>/camera_card.json`.
3. `npx tsx tools/plan_camera.ts docs/<video>/camera_card.json` → fix every FAIL and WARN (move monotony, no stillness,
   reverence, scale, intensity, eye jumps, size runs). Paste the table into `docs/<video>/camera_plan.md`.
4. Build the shots from the table (`frameCam`, `Moves.*`, `Rigs.*`, `otsShot`, `World3DStage focus`), write `shots.json`,
   run `npx tsx tools/qa_continuity.ts docs/<video>/shots.json`.
5. **Check that the PICTURE does what the plan says.** (Goliath v2's plan had low angles and an OTS; the flat 2D picture showed
   none of them.) Look at the cut pairs at full size.
6. Draft → `python tools/qa_shots.py draft.mp4`, `python tools/qa_eyetrace.py draft.mp4 --plan shots.json --sheet …`,
   `python tools/qa_motion.py draft.mp4`. Read the sheet, fix, re-render only the changed frames.
7. `npx tsx tools/plan_camera.ts card.json --audit shots.json` on the final shot list — it must still pass.

## Never
- a crossfade (banned) · the same framing twice without a new size or angle · a move on every shot · a push-in as the default
- two people side by side in a medium shot in 9:16 · everyone frontal at eye level · a giant filmed at his own eye height
- a whip, punch, shake, dutch or worm's-eye on a holy figure · a camera that moves without a reason · the subject in the
  caption band (y 62–72 %) or in the YouTube UI (REPLACED 2026-12-24 for the right side and the top, see phone-screen/PHONE_CARD.md "1. WHERE": bottom 22 %, right 15 %).
