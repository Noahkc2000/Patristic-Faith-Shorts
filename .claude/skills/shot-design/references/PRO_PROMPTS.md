# PROFESSIONAL PROMPTS — copy, fill the <brackets>, paste (owner, 2026-12-10)

These turn the moment_v3_1 review into instructions Claude follows step by step. Run them in order for a new video (P1→P9), or
run **P10** to upgrade an existing one. Each prompt names the skill files it relies on, so nothing has to be remembered.
Christian channel. Reverence rules, HOOK_MASTER and swipe-stopper always win.

---
## P1 — Director's shot plan (before any code)
```
Load shot-design, object-truth, scene-detail, painted-light, swipe-stopper and HOOK_MASTER_SKILL.md.
Video: <name>. Word timings: src/data/<name>_words.json. Script: voiceover/scripts/<name>.txt.
1. Make the beat list (one row per spoken idea, 1.5–3 s each) with exact word start/end times.
2. For every beat choose coverage from shot-design §1 and write the director's table (§9): size, angle (elev/yaw), fov,
   move + its REASON, blocking (who stands where in metres, facing whom), foreground occluder, focal point, caption y.
3. Fill the coverage budget (§8) and show which beats satisfy each line. Any line not met = change the plan.
4. Every conversation gets two-shot + OTS both ways on one side of the 180° line; the key line gets the strongest angle
   (LOW 3/4 on Christ, push landing on the key word); callbacks use a NEW angle and size.
5. Design frame 0 as a poster (§7) and output the [3-SECOND HOOK AUDIT].
6. List every object/set piece on screen ≥ 1 s with its OBJECT CARD status (in the library / new card needed).
Show me the table before building.
```

## P2 — Blocking and staging in depth
```
For each shot in the director's table, place the people on the 3D floor (metres) so that:
- nobody stands in a line parallel to the lens; groups recede on a diagonal with overlap, odd numbers, varied spacing;
- each shot has 3 planes: a foreground occluder 0.5–2 m from the lens (beam, branch, spear, arch edge, a shoulder),
  the subject plane, and a haze-coloured far world;
- people who talk face each other at 30–45° off the lens (turn 0.25–0.45, eyes `aim` at the other's face);
- heights tell status; lead room in front of every gaze and walk.
Draw a top-down sketch per scene (ASCII is fine) with the camera position and the 180° line. Check feet on the ground
(golgothaH / paradiseH) and that nobody stands inside an object.
```

## P3 — Camera code
```
Implement the cameras from the director's table with src/engine/Stylized3DEnvironment.tsx helpers:
- frameOn(t, subjectPoint, H, faceY, yaw, elev, fov) for every framed shot (CU faceY 560–730 so the eyes sit at y 30–38 %
  and the mouth/beard end above 60 %);
- (REPLACED 2026-12-20: see docs/research/ULTRA_2026-12/23b_CAMERA_R2_BUILD.md section 5, rule 2) overShoulder(t, listenerHead, speakerHead, side, 0.75, 0.12, 30) for OTS, with the listener's shoulder/back as a blurred
  foreground plane (20–30 % of the frame edge);
- OTS now: otsShot(t, listener, speaker, lineSide, {back: 3.2, out: 0.9, mm}) from src/engine/camera: 3 m or more back, a long
  lens, the near person in the outer third, the far face clear on the first and last frame;
- camPath(t, keys) for any move with 3+ keys (one continuous move; camAt only for 2 keys);
- orbit() for arcs of 15–40°; SceneWrapper focus=[[t0,0],[t1,2]] for racks; <WhipCut> for time/place jumps.
Every move starts 4–10 frames before its line and lands on the key word. Shots > 3 s change inside (move/reveal/rack/actor
beat). No |yaw| < 10° except direct address. Then render a stills sheet at the first and last frame of every move and check
composition (§5): thirds, no faces in the caption band, no joint cuts, no tangents, nothing poking in at an edge.
```

## P4 — Object truth pass (build to the cards)
```
For every object/set piece on screen ≥ 1 s or at a focal point:
1. Copy its card from .claude/skills/object-truth/references/OBJECT_CARDS.md, or write a new one (8 lines, 2 sources).
2. Build it to fidelity level L2 minimum (thickness, joints, supports, the parts list), L3 for focal objects (casual
   painted texture `tex=`, wear where hands/feet/weather touch), L4 for inserts.
3. Structural rules (object-truth §3): thickness, a visible load path to the ground, joints, seeded variation, weathering
   that follows physics, gravity on cloth/rope/bodies, measured scale vs the hand (≈ 0.19 m) and a 1.75 m person, contact
   shadows, light from the real source position.
4. On the person (§4): garments hang from shoulders/waist, folds radiate from support points, posture follows the load.
Report a table: object | card | level reached | sizes checked (m and rig units) | traps avoided.
```

## P5 — Light and integration pass
```
Load painted-light. Per scene write the colour-key line, then:
- one motivated key (drama = 3/4 back + rim; teaching = soft 3/4 front), cool coloured shadows on the set, skin hue safe;
- the focal face/object holds the darkest dark and the brightest light (squint test: python tools/qa_values.py on stills);
- characters lit INTO the set: rim colour = key colour, bounce from the ground, contact shadow under the visible feet only;
- darkness in the story = a light event (backlit storm, a failing sun), never a grey filter;
- lamp/torch light comes from the flame's real position as a soft gradient that fades to 0 inside its box; no disc behind
  any head; bloom only on the top 5 % and BEHIND figures; no ghost fades.
Run python tools/qa_frames.py on the draft: 0 DULL in the hook, 0 WASHOUT on reveals.
```

## P6 — Physics and acting pass
```
Load animation-physics + biomechanical-acting. For every character beat:
- posture follows the load (hanging bodies sag in a Y with knees bent; carriers lean; seated writers curve over the work);
- idle life never stops: breath (a heave for hanging bodies), blinks, eye darts, weight shifts;
- every action has anticipation 10–15 % → action → overshoot 5–8 % → settle 6–10 f, with staggered joints;
- walks are planted (24-f cycle), paths are arcs; figures enter and exit by MOVING (stoop through a low door, step out),
  never by fading;
- the environment moves with the weather: trees sway in gusts (PhysicsEngine `wind` + `swayBend`), cloth and hair follow the wind
  direction, dust/embers drift.
Audit every explicit hand target with ikLimited, and check grips against animation-physics 04.
```

## P7 — Environment fill and depth pass
```
Load scene-detail + object-truth. For each set:
- research the place and hour first (scene-detail §0; src/lore 02/03/04);
- big → medium → small: one big shape, 2–3 medium forms, small detail clustered near the focal point;
- fill empty areas only with what belongs there (paths, field walls, terraces, a few period people, birds, smoke from a
  house), never random clutter, and never in front of the action;
- 4 depth bands: foreground occluder · subject · lively midground · haze far world (colour-by-distance fog);
- skies with cloud form that match the documented time and weather; mountains as ranges (MountainRange/FarRange);
  trees per place (CanopyTree olive/cypress/fig/almond, DatePalm only by water).
Check each set from EVERY camera that films it, not just one.
```

## P8 — Hook frame (frame 0 → 3 s)
```
Load swipe-stopper + HOOK_MASTER. Pick the opener family with python tools/pick_opener.py --type <type>.
Frame 0 must be a poster: one graphic idea readable at 180 px, a meaningful angle (low 3/4, extreme high, or ECU — never a
frontal eye-level head), the focal point holding the darkest dark + the brightest light, motion and sound on frame 0, a
visible change at 1.0 s, and the first cut at 2.0–2.8 s. Hook caption at y 38–45 % with the face clear of it.
Verify: qa_frames (no DULL at 0.0/0.5 s) and qa_shots HOOK line (value range ≥ 0.55, accent ≥ 3 %, change ≥ 25).
```

## P9 — Director QA and fix loop (every draft)
```
Run on the draft:
  python tools/qa_shots.py out/<name>_draft.mp4 --sheet out/<name>_shots.png
  python tools/qa_frames.py out/<name>_draft.mp4
  python tools/qa_video.py out/<name>_draft.mp4
  python tools/qa_retention.py out/<name>_draft.mp4 src/data/<name>_words.json
Then review every shot full-size with the frame-critic 12-point rubric, the object-truth common-sense pass (§6) and the
coverage budget (shot-design §8). Write the report as | time | shot | problem | why it reads wrong | fix |, fix everything,
re-render only the changed ranges, and re-run until: 0 FAIL, no REPEAT, no CAPFACE, no DEADCAM, no DULL in the hook.
```

## P10 — Upgrade an existing video (e.g. "Moment v4")
```
Video <name> v<N> (code in src/<name>/). Read docs/assessment/<latest review>.md first.
Apply P1–P9 to the existing timeline without changing the voiceover or the word-keyed beats:
1. Re-plan coverage on the same beats (P1): add the missing two-shots/OTS/inserts/low-high angles; kill repeated framings.
2. Re-block in depth (P2) and re-camera with frameOn/overShoulder/camPath (P3).
3. Rebuild every flagged object to its card (P4): list each one with before → after.
4. Light, physics and environment passes (P5–P7). Hook frame (P8).
5. QA loop (P9). Show me a before/after stills sheet of every changed shot, then render, master and deliver as v<N+1>.
Log new lessons in .claude/skills/apostolic-shorts/LESSONS.md and new traps in object-truth/references/OBJECT_CARDS.md.
```
