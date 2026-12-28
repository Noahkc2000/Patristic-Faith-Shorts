# Camera audit (stage B0 of the 2026-12-28 upgrade)

Every number, how it was measured and what it cannot see: `raw/B0_measure.md` (229 lines). Nothing was rendered and no
video was changed. This page is the short version and what it means for the build.

## The answer in ten lines

1. In the six newest videos the camera is still, or creeps a few centimetres, for **75 % of the screen time**
   (168 shots, 371 s). In faith it is **92 %**, with 2 real moves in 31 shots and no real move from 0:00 to 1:15.
2. The fault the brief names ("72 % push in") describes the OLDER videos. Today's fault is the opposite: the camera
   hardly moves and hardly changes height. Of 145 measured 3D shots, 5 look up at someone.
3. Faith has no close shot of a face in the whole video, and six paper-and-hand inserts in a row (0:28 to 0:52).
4. The plans say more than the pictures do. 29 of 121 recorded 3D cameras move under 10 cm. Many were written as "a
   push" or "a drift". Two moves in faith's shot list were never made.
5. No video has a `camera_plan.json`. No video uses the recipes file. The tools of 25 December were never picked up.
6. **Why** (the cause to fix first): the checklist asks for the camera plan only where the file already exists, so it
   prints "not used", never MISSING. Every text calls it "opt-in". The helper that lists skills on each message never
   names it. The build briefs leave it out. The fast path says nothing about the camera and its stills cannot show a
   flat camera. And the tool must be asked once a shot, 32 times for faith, and it matches the wrong word often.
7. Forcing the old table is NOT enough: 15 of its 22 first choices are a held frame. On faith it gives 18 holds.
8. An energy plan already exists (`CameraLanguage.ts`, `tools/plan_camera.ts`). Only Goliath, of the six, used it,
   and Goliath has the most varied camera of the six. We build on it. We do not write a second one.
9. **Your own words:** 2 shots clearly liked, 7 disliked. You have never called our camera "boring" or "flat" in any
   quote on file. Four of the seven dislikes are about not SEEING or not UNDERSTANDING the thing. So a camera score
   that only rewards movement would miss most of what you object to.
10. A warning: still is not bad. A held frame on a strong picture is a tool. The fault is that stillness is
    everywhere, so it marks nothing. No number here is tied to viewers staying.

## The six videos

| | faith | sin | baptism | nicholas | furnace | goliath re-cut |
|---|---|---|---|---|---|---|
| Shots / mean length | 31 / 2.98 s | 45 / 2.22 s | 16 / 2.19 s | 29 / 1.58 s | 22 / 2.17 s | 25 / 2.00 s |
| Time held + time in a slow drift | 43 + 49 = **92 %** | 68 + 14 = 82 % | 30 + 53 = 83 % | 29 + 30 = 59 % | 15 + 51 = 66 % | 13 + 38 = 51 % |
| Shots with a real move | 2 | 8 | 2 | 10 | 7 | 12 |
| Longest stretch with no real move | 75.1 s | 24.6 s | 17.5 s | 9.4 s | 9.6 s | 12.3 s |
| Wide / medium / close / insert, % of time | 26 / 24 / 0 / 50 | 32 / 22 / 22 / 24 | 16 / 78 / 7 / 0 | 21 / 56 / 22 / 2 | 12 / 60 / 23 / 5 | 21 / 40 / 27 / 13 |
| Camera low / eye height / high | 0 / 14 / 0 | 0 / 37 / 5 | 1 / 13 / 1 | 0 / 23 / 6 | 3 / 18 / 0 | 1 / 19 / 4 |
| A person crosses a fifth of the frame | 0 | 1 | 2 | 2 | 1 | 2 |
| Camera reasons written down | 19 of 32 say why | none per shot | 3 of 17 | 6 of 29 | 2 of 22 | every row |

"Held" = the picture shifts under 2 % of the frame width in the shot. "Real move" = 6 % or more, or an arc. These two
limits are ours.

## The brief's six gaps, checked

| Gap in the brief | Verdict |
|---|---|
| 1. The new tools are not in use | TRUE |
| 2. One move: 72 % push in | OUT OF DATE. In the six newest a visible push is in 33 % of shots. The fault now is stillness |
| 3. Nothing plans a sequence | TRUE (two seeds exist in shot-design, sections 1 and 1b) |
| 4. No menu for a scene with Christ | PARTLY. Single holy presets exist; no menu of where the energy comes from |
| 5. Nothing ties the camera to understanding | PARTLY since today: the clarity score compares what a line says with what the plan shows. Nobody measures the size and place of the named thing at its word |
| 6. No single number, no energy plan | The number: TRUE. The energy plan: it EXISTS and is unused |

Two things the brief does not list: our own rules disagree on what to do with no reason (one page says hold, one says
drift, two briefs say "every shot at least drifts"); and camera HEIGHT is not planned at all.

## What this changes in the build (stage B2)

| The brief's item | What the audit does to it |
|---|---|
| 1. A camera plan in one command | Kept, and first. Plus the cause is fixed: the checklist asks every NEW video; the fast path names the camera; a moving preview of the plan is asked for, because stills hide a flat camera |
| 2. Sequences | Kept. Twelve patterns come from the research (`01_RESEARCH.md`) |
| 3. Alive without breaking reverence | Kept |
| 4. The camera for understanding | Kept, and it weighs MORE than planned: it is what most of your dislikes are about |
| 5. An energy map | Changed: extend the one that exists; add HEIGHT and SIZE to it, not only movement |
| 6. A camera score out of 100 | Kept, with a guard: movement alone earns nothing. A move earns points only with a reason, and a held frame on the peak line is right |
| 7. An angle sheet | Kept |
| New, from the audit | One rule for "no reason": HOLD (the doctrine wins); the plan and the picture are compared, so a move that was planned and not made is caught; flat page shots get their own short list of honest moves |
