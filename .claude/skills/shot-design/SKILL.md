---
name: shot-design
description: The "director's eye" for the Christian channel — load it before planning, building or re-cutting ANY shot, and whenever the owner says camera, angles, zoom, pans, cinematography, staging, "boring", "flat", "dynamic", "energy", "sequence", "camera plan", "camera score", "engagement" or "versatility". Since 2026-12-28 every NEW video gets a whole camera plan from one command (tools/camera_pick.py plan), an energy map, one designed shot sequence or more, and a camera score out of 100 (tools/qa_cine.py). Covers coverage planning (which shots each beat needs — two-shot, over-the-shoulder, POV, insert, reveal), staging people in DEPTH instead of a line, the angle + lens table for our 3D camera (frameOn / overShoulder / camPath), the camera-move library with a reason for every move, composition around the caption band, the hook frame, a per-video coverage budget, the automated check tools/qa_shots.py, and copy-paste professional prompts (references/PRO_PROMPTS.md).
---

Start with the one-page World Card: .claude/skills/scene-detail/references/WORLD_CARD.md (place, hour, light, camera, things: what to decide, in what order, with which tool).

## WHAT TO DO (ten lines)
1. Write what each beat means and pick its shot from the coverage menu (section 1). Show the cause before every hit (section 1b).
2. Block the people in depth, on a diagonal, never in a row (section 2).
3. Take every camera number from `src/engine/camera/CameraStd.ts` (section 3b). Older numbers in this file lose to it.
4. An over-the-shoulder camera stands 3 m or more back with a long lens. The far face is clear on the first and last frame.
5. Give every move a reason that lands on its word (section 4). No reason means HOLD (since 2026-12-28; the older "slow drift only" loses: see the last section).
6. For every NEW video: `python tools/camera_pick.py plan <video>` drafts the whole camera plan (sizes, heights, moves, energy, one named sequence or more). Rewrite each reason in the story's words, then `python tools/qa_cine.py plan <video>` (the camera score, out of 100). The last section of this file says how. The camera language card (`npx tsx tools/plan_camera.ts docs/<video>/camera_card.json`) stays for videos that use it.
7. Make the animatic BEFORE any scene code: `npx tsx tools/make_animatic.ts docs/<video>/animatic.json --render`. Look at it, change it, write it up.
8. Check the plan: `python tools/qa_camera_plan.py --name <video>`.
9. Read the first and last frame of every move: thirds, caption band, nothing cut, nothing behind a head (section 5).
10. On the draft: `python tools/qa_shots.py draft.mp4 --sheet out/<name>_shots.png` and `python tools/qa_eyetrace.py draft.mp4 --plan docs/<video>/shots.json`. Fix what they find.

# Shot design — film it like a director, not a school photographer (owner, 2026-12-10)

Written from the moment_v3_1 review (`docs/assessment/2026-12-10_moment_v3_1_REVIEW.md`). There, almost every shot was eye
level, frontal and centred, two people in a conversation were never framed together, and the best line got the flattest
angle. **Plain words for the owner:** the camera is a storyteller. Where it stands (high, low, behind someone's shoulder)
and how it moves tells the viewer what to feel before a word is said.

Channel: the Christian channel. The Stickman channel keeps its own `stickman-videos/references/CINEMATOGRAPHY.md` (Mode A).
Use this there only if the owner says so. It works WITH: swipe-stopper + HOOK_MASTER (first 3 s), apostolic-shorts
"Cinematic Animation & Polish" (SceneWrapper drift, grain, rack focus), painted-light (light), scene-detail + object-truth
(what is IN the frame), frame-critic (picture QA), animation-physics + biomechanical-acting (bodies). Reverence rules always win.

## 0. The order of work (every video)
1. **Beat list** from the word timings: one row per spoken idea (≈ 1.5–3 s each).
2. **Coverage pick** per beat from the menu (§1). Fill the per-video budget (§8).
3. **Blocking plan**: a top-down sketch in the shot list (positions in metres), so people stand in depth (§2).
4. **Camera per shot**: size, angle, lens, move, start/end word (§3, §4), written as `frameOn` / `overShoulder` / `camPath` keys (NEW scenes, 2026-12-20: `frameExact`, `camSpring`, `springMove` and the rest of `src/engine/camera/CameraStd.ts`; `frameOn` is only exact for a level camera).
5. **Composition check** at the first and last frame of every move (§5), captions included.
6. **Render a stills sheet → run `python tools/qa_shots.py draft.mp4 --sheet out/<name>_shots.png`** → fix every WARN you can.

## 1. The coverage menu (what each kind of beat needs)
| Beat | First choice | Then | Never |
|---|---|---|---|
| A place / time is introduced | **Establishing in depth** (WS/EWS, foreground occluder, haze-far world) with a REVEAL move (crane up, pan, push through a gap) | MS of the subject inside it | A flat backdrop with characters in a row |
| Two people speak / relate (the thief and Christ, Peter and the servant) | **Two-shot with eyelines** (both in 3/4, looking AT each other) | **OTS** A→B, then **OTS** B→A (same side of the line), CU reactions | Each in a separate frontal CU looking at the lens |
| The key line / promise / verdict | **Strongest angle**: LOW 3/4 on the one with authority (Christ: elev −10…−18°), slow push landing ON the key word | Cut to the hearer's CU reaction (eyes first) | A flat eye-level CU with the caption on the mouth |
| Someone looks at something | **POV** from his eye point (slight handheld, focus pull onto the thing) | CU of his reaction | Showing the thing without the look |
| A small thing matters (rope, pen nib, seal, coin, the stone in its channel, a hand letting go) | **Insert ECU** (fov 20–26, 0.4–0.8 m away), 0.6–1.2 s | Back to the person | Expecting viewers to see it in a wide |
| Smallness, loss, death | **HIGH angle** (elev +25…+50°; never on a holy figure: a level pull-out instead), subject small in the lower third, empty space around | Slow pull-out | A tight CU that hides the loneliness |
| Power, triumph, resurrection | **LOW angle**, sky/light behind, crane up as he rises or steps | Wide hero frame | Eye level |
| Time jump / place jump | Whip or match cut on a shape (cross beam → tomb lintel, sun → lamp) | A new establishing angle | A plain cut to an unrelated frame |
| Callback to an earlier image | **Same subject, NEW angle and size** (e.g. the opening CU now from a high 3/4) | | The identical framing |
| A blow, a shot, a throw, a fall LANDS (the stone and Goliath, the axe and the chest, the door shutting) | **Doer → target → doer → result**: the doer preparing (MS, 1 s or more), the target unaware (the weak spot), the doer's release (the thing leaves the hand, in frame), then the hit | Hold the result, then the reaction | The target alone, then the hit out of nowhere |

**Code for coverage (2026-12-10):** OTS = `overShoulder()` camera + `<OtsShoulder look side t />` (src/engine/OtsShoulder.tsx:
the listener's head + shoulder from BEHIND, big, blurred, darker, in the lower corner — never in the caption band). Two-shots
and OTS reverses need people who face each other: `turnMode="threeQuarter"` with `turn` ±0.35…0.6 draws a TRUE 3/4 head
(features toward the turned side, far eye narrower, side nose, the back ear); ±0.8…1 is near profile (the nose breaks the
silhouette). Use it for every conversation, listener and reaction CU; keep `turn` 0 only for icon-like frontal shots.

**True turnaround (stage 7, 2026-12-26, new videos only):** `turned=` on `LampRig` turns the WHOLE figure, by a word or by
degrees. Use 0 to 38, 75 to 100 (the side) and 140 to 180 (from behind), in a medium or wide shot, for a short time. Never
hold 40 to 70 or 105 to 135, and do not rest at 9 to 14 or 152 to 158. Two people who talk: 34 each toward the other, not
more than 38. A walk near 90 is allowed. A profile is for a walk or a short look, not for the speaker of a key line. How to
ask, clothes and limits: "Turned views" in the skill apostolic-shorts. The first turnaround (`yaw`, `bodyYaw`, Ultra T05)
stays OFF.

### 1b. Cause before effect: the lead-up to every big hit (owner, Goliath re-cut 2, 2026-12-21)
The owner on the published Goliath: the knock-out "just feels it goes straight to that". For 4.8 s the picture was only the
giant (armour scan, forehead ring); the stone then arrived in 0.3 s. Nobody had seen David cast it, so the biggest moment
of the video had no wind-up. The script was fine; the PICTURES skipped the cause.
- **Before any hit, show who does it and that it is coming.** Minimum three pictures: the doer getting ready (already in
  motion: the sling whirling, the axe rising), the target with the weak spot, the release. Then the hit.
- **It costs no extra seconds.** Cut the lead-up INTO the narration that is already there (here: "And all that bronze /
  left one spot bare: / his forehead. / The stone sank in." became giant → David whirling → forehead → David casts → hit).
  Put the new cuts in real silences between phrases, measured in the voice file, never inside a word. Never stretch or move
  the voice for it.
- **Intercut doer and target at different sizes** (a medium of the doer, a close of the target, a closer doer for the
  release), so the two never read as a jump cut, and keep each on the SAME side of the line: the doer looks and throws
  toward the side the target is on, and the thing enters the target's shot from that side.
- **The release is the hinge.** The thing visibly leaves the hand inside the frame and flies toward the frame edge; cut
  while it is still in flight (3 to 5 frames after the release); the next shot opens with it arriving. The hit lands on
  its word. Sound carries the join: the wind-up sound runs under the target's shot, stops on the release, then the hit.
- **A holy or good doer stays calm**: no punch-in, shake or dutch on him; the suspense is in the cutting and the sound.
- **At script time** list every hit, fall, shot and slam in the video and write its lead-up shots into the animatic
  (`inNote: 'action'`), so the checker sees them. A hit with no doer shot in the 5 s before it is a FAIL by eye.

## 2. Staging in depth (blocking)
- **Never a line of people parallel to the lens.** Put them on a DIAGONAL that recedes into the frame: the nearest one bigger
  and cut by the frame edge, the subject in the middle third, others further back and smaller.
- **Three planes in every wide and medium shot:** foreground (an object 0.5–2 m from the lens: a beam, branch, spear,
  doorway edge or shoulder, blurred, 10–30 % of the frame edge) · subject plane · far world (haze-coloured). In code: the
  `foreground` prop of `Stylized3DEnvironment` (drawn OVER the characters) + SceneWrapper `focus` for the rack.
- **Flat painted layers only** (v2 standards, 2026-12-01): Parallax 3–5 layers (≈0.2/0.5/1.0/1.4); foreground elements sometimes pass the lens. In a 3D set one camera gives the true parallax.
- **Cheat 3/4:** people who talk face each other at 30–45° off the lens (rig `turn` 0.25–0.45 toward each other, with eyes
  `aim` at the other's face), never square to the camera unless they address the viewer.
- **180° rule:** draw the line between two speakers. The camera stays on one side for the whole exchange, so A always looks
  screen-right and B screen-left. Cross the line only with a visible camera move.
- **Heights tell status:** a cross above the witnesses, a seated listener vs a standing teacher. Use the real heights;
  never line all heads up at one y.
- **Lead room:** a face looking right sits on the LEFT third, with space in front of the gaze; a walker has room ahead.
- **Groups:** odd numbers, varied spacing, overlap (people in front of people), some 3/4, one back view. Not evenly spaced
  posts.
- Characters never stand inside 3D objects; feet ON the ground at the right scale (frame-critic §4).
- **Over the shoulder: the far person's FACE is in the clear on the first and last frame** (Goliath double check,
  2026-12-21: his face sat behind David's head and his own spear for a whole shot). Camera farther back and well to the
  side, a longer lens (46 mm worked), the far person on the open side of the near head. A spear or staff he holds is on
  the side AWAY from the near head.
- **The tall frame holds TWO faces in depth, not three.** A third person behind the second is hidden; leave him out and
  move the second clear of whatever the first holds.
- **A walk TOWARD the lens slides on this rig.** In a re-cut or a short shot, plant the person and give him one small
  action on the word (a chin lift) in place of two sliding steps.

## 3. Angle + lens table for our 3D camera (1080×1920, metres; a person = 1.75 m)
Helpers in `src/engine/Stylized3DEnvironment.tsx`: `frameOn(t, subjectPoint, H, faceY, yaw, elev, fov)` (H = metres of
picture height), `overShoulder(t, listenerHead, speakerHead, side, back, up, fov)`, `orbit()`, `camAt()` (2 keys),
`camPath()` (3+ keys, one continuous move).

The H numbers of FS, MS, MCU and CU in this table fit neither figure of ours: use the line "a close-up is ..." in
section 3b (it has the numbers for the older figure and for a 2027 person).

| Shot | H (picture height) | fov | elev | yaw | Use |
|---|---|---|---|---|---|
| EWS establishing | 15–40 m | 40–50 | +5…+15 | any | place, scale, time of day |
| WS | 5–9 m | 38–46 | 0…+10 | 15–40 | geography of the scene |
| FS (full figure) | 2.4–3.0 | 34–40 | −5…+5 | 20–40 | action, walking |
| MS | 1.4–1.8 | 32–36 | −5…+5 | 20–35 | gesture + face |
| MCU | 1.0–1.2 | 30–34 | | 20–40 | speaking, reaction |
| CU | 0.6–0.8 | 28–32 | | 25–45 | emotion; eyes at y 30–38 % |
| ECU / insert | 0.25–0.4 | 20–28 | | as needed | a detail, the eyes, a hand |
| LOW (power/hope) | any | 28–34 | **−10…−20** | 20–40 | Christ teaching/promising, a rising figure |
| HIGH (small/alone) | any | 34–44 | **+25…+50** | any | death, loss, a crowd seen from above; never a holy figure |
| (REPLACED 2026-12-20: see section 3b and `docs/research/ULTRA_2026-12/23b_CAMERA_R2_BUILD.md` section 5, rule 2) OTS | `overShoulder` back 0.6–0.9 m, side ±0.32 m | 28–32 | slight | – | conversations |
| **OTS (new number)** | camera **3 m or more** behind the near person: `otsShot(t, listener, speaker, lineSide, {back: 3.2, out: 0.9, mm})`, H about 2.3 | a long lens: about 30 when the two stand 1.2 m apart, narrower when farther | slight | – | conversations; the near person in the outer third |
| POV | camera AT the viewer's eye point | 40–50 | the real look direction | – | immersion; add handheld |

- Long lens (low fov) = flatter, calmer, pulls the background in (CUs, power). Wide lens (high fov) up close = energy and
  distortion (use for chaos only).
- **Yaw is not optional:** a frontal shot (|yaw| < 10°) is reserved for direct address and icon-like symmetry. Most shots
  sit at 20–45°.
- At least **2 different elevations per scene** and at least **3 angle types per video** (eye, low, high, OTS, POV).

## 3b. The camera standard, the animatic and the proof (2026-12-20): newer than sections 0 to 5, and they win
**Camera: `docs/research/ULTRA_2026-12/23b_CAMERA_R2_BUILD.md`** (numbers from `src/engine/camera/CameraStd.ts`)
- A close shot in the tall frame is about 1.3 m wide. An over-the-shoulder camera stands 3 m or more behind the near person.
- This figure's eyes are about 1.5 m up and its hair ends near 2.1 m. Frame on the eyes with `frameExact`.
- Two people more than about 25 degrees apart cannot share the frame. Stand in line with them, or give the shot to one.
- People are drawn OVER the 3D set: no camera looks at a person through a set piece; reveal a person by the frame edge.
- A zoom or a pan alone shows no depth. Depth comes from travel (`checkParallax`).
- A push on a holy figure is short (about 1.2 m) and slow (1.1 s or more), or it is a punch-in (`checkSpeed`).
**Animatic: `docs/research/ULTRA_2026-12/24_ANIMATIC_BUILD.md`** (before any scene code)
- Type the script's shot table in exactly as written first. Version 1 is the honest test of the script.
- Never put the camera on the line between two people: the front shot of one has the other's head in the way.
- For the OLDER big-headed figure a close-up is 1.9 m of picture height (MCU 2.3, MS 3.0, FS 3.8). For a 2027 person
  (new videos): CU 1.35 (head to belt), MCU 1.65 (head to thighs, hands in), MS 2.2 (the whole person, feet at the bottom
  edge), FS 3.0 to 3.4 (whole inside the safe part), times `heightK`. Closer cuts the head. Finished videos keep theirs.
- Look at the rendered animatic, not only at the review. Words on screen must add something to the caption.
**Proof: `docs/research/ULTRA_2026-12/34_PROOF.md`** (section 7)
- A wall can be the reveal: the person close in front of the big thing, then pull back. Film something huge from LOW down.
- A walk toward the lens is framed from the knees up.
- One person drawn by two rigs in a shot: the same face plan and head turn, handed over on the first frame of a big movement.

## 4. Camera moves — every move needs a reason (no reason = HOLD since 2026-12-28; "slow drift only" is the older line and loses)
| Move | Meaning | Recipe (30 fps) |
|---|---|---|
| **Push-in** | a thought lands, attention tightens | H shrinks 15–30 % over 1.5–3 s, `camAt` 2 keys, lands ON the key word |
| **Punch-in** | the stressed word | H −10…−15 % in 6–10 frames, ease-out (expo) |
| **Pull-out** | isolation, or revealing scale/consequence | H grows 30–100 % over 2–4 s |
| **Crane up** | hope, rising, revealing what's beyond | camera y +1…+4 m while target y rises less: `camPath` 3 keys |
| **Crane down / tilt down** | arriving, grounding, "here" | opposite of the above, ends on the subject |
| **Truck (sideways) with foreground** | journey, searching, time passing | camera x moves 1–3 m; a foreground object within 0.5–2 m MUST pass the lens (that is the parallax) |
| **Arc, 15° at most round a person drawn without `turned=`, and round every holy figure (a set or an object: up to 40°). A person with `turned=` can be seen from any side: do not stop in the weak angles** | a decision, a turn of thought; the background swings behind the face | `orbit(target, r, angleDeg, h)` keys with `camPath` |
| **Tilt-up reveal** | dignity, the figure revealed (feet → face) | target y rises from the feet to the face over 1.5–2.5 s |
| **Rack focus** | attention passes from near to far | SceneWrapper `focus={[[t0, 0], [t1, 2]]}` (12–18 frames) |
| **Whip** | jump in time/place | `<WhipCut>` 6–10 frames with blur |
| **Push through** | entering a space/memory | the camera goes through a doorway/arch/window into the next shot |
| **Dolly-zoom** | a stomach-drop realisation (max once per video) | move in while fov widens so the subject stays the same size |

Rules:
- A move **starts 4–10 frames before the line** that motivates it and **lands on the key word**.
- **3+ keys = `camPath`** (one continuous move; `camAt` stops at every key).
- Never two moves fighting (pushing in while trucking the other way). At most 2 fast moves in a row, then a calm one.
- A shot longer than 3 s needs a change INSIDE it: a new size via the move, a reveal, an actor beat, or a rack.
- Handheld micro-drift (SceneWrapper) stays on top of everything, so no frame is ever dead.

## 5. Composition (check the first AND last frame of every move)
- **Rule of thirds:** eyes on the upper-third line. In CUs: **faceY 560–730 px** (eyes at y 30–38 %), so the mouth and
  beard end above **y 60 %** and the caption band (62–72 %) stays clear. `qa_shots` CAPFACE warns when a face sits in it.
- Headroom: CU = the hair may be cropped slightly, the chin never. MS = a little air above the head.
- Frame edges: cut people between joints (mid-thigh, mid-upper-arm, chest), never AT a joint (knee, elbow, neck, wrist).
  No tangents (an object edge just touching the frame or a head). Nothing half-visible poking in at an edge (door tips,
  stray poles).
- **Frame within a frame:** doorways, arches, cross beams and branches frame the subject. They are free depth.
- A person BEYOND a doorway or a window on a 3D set is cut to the opening with `<SeenThrough>` (staging-logic section 4d), or he is painted over the wall.
- **Leading lines** (a road, a wall, a beam, a row of stones) point AT the subject.
- **One focal point:** the brightest value, the strongest contrast and the most saturated colour sit on the subject
  (painted-light §2, viral-polish hierarchy). The squint test passes.
- Scripture cards and labels sit in clear space, never touching a head, with the text wrapped INSIDE the card.

## 6. Light is part of the shot (short version; painted-light is the full standard)
- Drama = key light from 3/4 BEHIND + a rim on the shoulders; calm teaching = soft 3/4 front key.
- In a CU the face is the brightest skin in the frame; backgrounds go 1–2 stops darker or lighter, never the same value.
- Characters take the set's light: rim colour = key colour, the shadow side darker, a contact shadow where the feet are.
- Darkness in the story is a LIGHT EVENT (backlit storm, a failing sun behind cloud), never a grey filter over everything.
  CODE (2026-12-10): `src/engine/DarkNoon.tsx` — `darkNoonPreset(cam3)` (key from BEHIND the subject for THIS camera, rim 0.7,
  deep cool shadows) + `paintedRig(P)` + `darkNoonCharLight(P, cam3)` on the characters, and `<DarkeningSky … breakAt={{x, y, w}}>`
  (a torn band of light low in the deck with light falling from it). Never the sun disc or the break behind Christ's head.
- Contact shadows only where the feet are seen: `feetHidden` on CharacterRig whenever a desk/rail/wall hides the feet and
  ALWAYS on the `layer="arms"` half of a desk shot (moment v3.1: Paul's shadow floated on the desk front).

## 7. The hook frame (frame 0) — design it like a poster
- One graphic idea readable at 180 px: a strong silhouette or a face against a contrasting ground. The darkest dark and the
  brightest light sit at the focal point (`qa_frames` must not say DULL at 0.0 s; `qa_shots` HOOK value range ≥ 0.55).
- An ANGLE with meaning (low 3/4 looking up, an extreme high, or an ECU), not a frontal eye-level head.
- Motion on frame 0 and a visible change by 1.0 s (punch, actor beat, light break), with the first cut by 2.0–2.8 s
  (swipe-stopper contract; HOOK_MASTER audit).
- Caption at 38–45 % in the hook (HOOK_MASTER), so the face must sit above or below it.
- **2026-12-10:** the hook text is now a `<HookHeadline>` (the whole line 1 on frame 0), placed right next to the face. The
  face is CLOSE (≥ 30 % of the frame width), eyes open and turning into the lens by frame 3–6, the camera pushes IN, and the
  subject stays near the centre (x 35–60 %): the variety comes from the angle, the light and the emotion. The full 11-point
  test is in `.claude/skills/swipe-stopper/references/FIRST_2_SECONDS.md` §2; measure with `tools/qa_first2s.py`.

## 8. The per-video coverage budget (a 30–55 s Short)
☐ ≥ 1 establishing in depth with a reveal move · ☐ every conversation: two-shot + OTS both ways · ☐ ≥ 2 inserts (hands, ropes,
objects) · ☐ ≥ 1 LOW and ≥ 1 HIGH angle used for their meaning (HIGH never on a holy figure) · ☐ ≥ 1 POV or rack focus · ☐ ≥ 4 shot sizes · ☐ ≥ 3 angle
types · ☐ no framing reused without a new angle/size (`qa_shots` REPEAT) · ☐ ≥ 1 foreground-parallax move · ☐ ≥ 1 match cut or
push-through · ☐ shots average 1.8–2.8 s, none over 3.5 s without an inner change · ☐ no dead camera ≥ 2 s (`qa_shots` DEADCAM).

## 9. The director's table (put it in the shot list before code)
```
| # | words (start → end) | beat meaning | size | angle (elev/yaw) | lens fov | move + reason | blocking (who where, facing) | foreground | focal point | caption y |
```
Then `qa_shots.py` on the draft; paste its RESULT under the table.

## 10. Copy-paste prompts
`references/PRO_PROMPTS.md` holds the professional prompts (shot plan, blocking, camera code, object truth, light, physics,
director QA, and the full upgrade pass for an existing video). The owner can paste them, or Claude runs them in order.

## Picture the MEANING (owner 2026-12-15)
For every line choose the picture from the ladder in `references/VISUAL_STORYTELLING.md`: literal → evidence →
example → comparison → time made visible → visual metaphor → symbol; at least 4 rungs per video; fill the frame only with
what belongs to the place and the hour; quiet zones (captions, headline, YouTube UI) are planned, not empty. One-second test
on every metaphor. Worked example: docs/bury/script.md.

## 2026-12-18 PRO UPGRADE — camera kit + continuity checker (opt-in)
`src/engine/camera/` (report `docs/research/2026-12-18_UPGRADE/04_CAMERA.md`, SHOT MENU §3): `Lens.ts` (mm ↔ FOV, depth of field), `operate()` (a camera operator: dead/soft zones, look-ahead, lead room), `shot()` / `otsShot(…, lineSide)` / `HOLY.*` presets + `reverenceIssues`, `Moves.ts` (pushIn, arc, crane, dollyZoom, whipPan, rackTo, landOn, cutOnAction, J/L cuts), `shake3` by cause. ⚠ `overShoulder`: FLIP `side` for the reverse shot (keeping the same side crosses the 180° line), or use `otsShot` with one `lineSide`. Write `docs/<video>/shots.json` and run `npx tsx tools/qa_continuity.ts docs/<video>/shots.json` (180° line, 30° rule, eyelines, screen direction, coverage); cut points come from `--rhythm src/data/<name>_words.json`. In 9:16 two people go in DEPTH, never side by side in a medium shot. QA comp `CameraUpgradeTest`.

## 2026-12-18 MASTERY 6/7 — CAMERA LANGUAGE (cinematography doctrine, opt-in tools)
Before any camera work read `references/CAMERA_DOCTRINE.md` (12 laws + the approach checklist). Then:
1. Fill the per-video CAMERA LANGUAGE CARD (`references/CAMERA_LANGUAGE_CARD.md`: grammar, roles, reverent ids, screen sides,
   lens set, intensity 0–10 per section, Block contrast plan, the flip) as `docs/<video>/camera_card.json`, and run
   `npx tsx tools/plan_camera.ts docs/<video>/camera_card.json` (no FAIL; fix MOVE_MONOTONY, NO_STILLNESS, SCALE, INTENSITY,
   EYE_JUMP). After building: `--audit docs/<video>/shots.json`. Worked example: `docs/goliath/camera_card_v3.json`.
2. Lens, camera height, angle and move meanings: `references/LENS_AND_MOVE_MEANING.md`. 9:16 framing: `references/VERTICAL_COMPOSITION.md`
   (our cartoon heads are big — use `RIG_H` sizes and `otsShot(…, {back: 1.45, out: 1.0})`).
   (REPLACED 2026-12-20, only the 1.45 above: the camera stands 3 m or more back, see section 3b.)
3. 3D rigs (`src/engine/camera/Rigs.ts`): `jibArc`, `craneReveal` (returns `clearsAt` — land the word there), `wipeWalker` /
   `wipeCoverage` / `wipeTime` (hide a cut in a foreground body), `rackFocus` + `stageFocus` → `World3DStage focus={…}`
   (opt-in depth of field), the scale kit `scaleFrame` / `scaleReads` / `giantTime` / `giantRenderScale`.
4. On every draft: `python tools/qa_eyetrace.py draft.mp4 --plan docs/<video>/shots.json --sheet out/<video>_eyetrace.png`
   (focal point before vs after each cut; WARN > 0.33 frame widths). QA comp `CinematographyTest` (dolly-zoom, crane reveal,
   foreground wipe, rack focus, OTS pair both ways, scale wrong vs right). Research + Goliath v2 audit:
   `docs/research/MASTERY_2026-12/06_CINEMATOGRAPHY.md`; the Goliath v3 plan: `docs/goliath/camera_plan_v3.md`.

## 2026-12-19 THE HERO MOMENT (Ultra T14, opt-in)
One action per video gets film-level care. Camera rules for it (`src/engine/acting/HeroMoment.ts` `heroCamera`, checked by
`checkHero`): cut into the shot 14+ frames before the action; creep in 2-4 % during the wind-up; ARRIVE 2-4 frames before
the extreme, then only breathe; no cut for 20 frames after. Stage the hero nearest the subject with clear floor in front,
the thing offered or touched in clear space, heads at different heights. Worked example: comp `HeroMomentTest`. Guide:
`docs/research/ULTRA_2026-12/14b_ACTING_BUILD.md` section 5.

## HONEST LIMITS
- The shot table made from a probe knows the camera and where people stand, not where they look. Eyelines need a table by hand.
- That table finds a cut by the 3D camera's own jump, also between two similar cameras. A cut the 3D camera takes no part in (a flat reframing or a zoom of the whole picture) is not in the record. Write its frame number in `docs/<video>/cuts.txt` (one a line, `#` for notes), or pass `--cuts`. The number is the FIRST frame of the new picture, counted from 0: read it off the video, not off the plan. `tools/qa_camera_plan.py` reads the file by itself and prints a `cuts:` line. The table is only as fine as the probe step (3 frames by default).
- Videos drawn only in 2D have no camera to record. They need a table by hand.
- The animatic's block figures do not act. A shot that depends on a face or a gesture can pass there and fail in the build.
- The cut score finds bad cuts. It does not rank good ones, and it takes the emotion of a shot on the author's word.
- The motion check reads strong depth, a big close figure or a slamming word as camera trouble. Read the recorded camera path before changing the shot.
- Lens blur is one blur for the whole set. A far flat layer always faces the camera.
- A walker drawn with `turned: true` (stage 7) may be filmed from the side and from three quarters behind. A walker without
  it: from in front or from behind, and from the side only when the wall he passes is the point, and short.
- None of this is proven to hold more viewers. It is craft.

## Many ways to show one line (stage 4, 2026-12-25, opt-in)
Before the coverage menu, ask what the picture could be: `python tools/picture_pick.py for "<the line>" --video <video>`
(skill creative-visuals, "The picture bank and the picker"). Its 68 VIEW entries are still frames;
`python tools/camera_pick.py view <id>` proposes a move, a lens and a reason for each (stage 5, last section). The rig cannot be drawn from straight above or below: those views are new drawings, and
never of a holy figure.

## The WHEN table and the recipes (stage 5, 2026-12-25): per shot, for every NEW Christian video (no longer opt-in since 2026-12-28: see the last section)
WHY: in 21 finished videos (422 shots) the camera pushes in on 72 % of the shots, 381 moves have no reason written, and a
walker is followed in 7 shots. The camera language card and `shots.json` stay; this adds the WHEN and the WHY of each shot.
1. Ask, for every beat: `python tools/camera_pick.py for "<what happens>" [--walks]`. It prints a FIRST CHOICE and ONE
   ALTERNATIVE out of 22 story situations (`docs/ideas/camera_when.json`), what NOT to do, and the recipe that builds it.
   It matches words: when it guesses wrong say `--as <situation>` (list: `python tools/camera_pick.py situations`).
2. Say who is in the picture. A holy name gets only the allowed cameras: no punch-in, whip, shake, tilted frame, high angle or
   crane up; an arc of 15 degrees at most; 2.0 m/s at most; no move under 1.2 s. "He", "a man", "the boy" or a title is held as
   holy too, until you say `--ordinary` (nobody holy is in this picture). Never say it to get a camera you like.
3. Write one row a shot in `docs/<video>/camera_plan.json` (`python tools/camera_pick.py check --template`): size, angle,
   lens, move, seconds and `why` in the story's own words; in `holy` the person's name, or `"none"` only when you are sure
   (a row without `holy` gets no forbidden camera). Then
   `python tools/camera_pick.py check <video>` (checklist step B3W). 15 of 22 first choices are a HELD frame: a hold is
   a choice, and the move is kept for the beat that needs it.
4. Build each move with ONE call from `src/engine/camera/Recipes.ts`: `followWalker({mode: 'behind' | 'lead' | 'beside'})`,
   `pullOut`, `pushIn`, `panWith`, `tiltUp`, `craneUp`, `arcSmall`, `rackBetween`, `enterByDoor`, `lockOff`. Each returns
   `camAt(t)` and a `note` (the MoveNote with your why). Run `r.check({walls, blocks})` and read every line: it FAILS a
   lens that goes through a wall or under the floor, a person outside the safe part, a camera still moving after the word.
   THE RECIPE GUARDS NOTHING UNTIL `r.check()` IS RUN. Give every subject `name` and `holy: true` or `holy: false`.
5. A walker keeps planted feet under any follow: `planRoute`, `routeAt`, `locoRig` with `routePlace3(cam, ...)`.
6. A view picture from the bank has its camera too: `python tools/camera_pick.py view <id>`.
7. On the draft: `npx tsx tools/qa_camera_draft.ts --video <video> --comp <Comp>` (checklist step E2C). Then LOOK at the clip.
SIZES: the metres in section 3 were made for the older figure. A 2027 person: about 1.35 m of picture height = down to the
belt (CU), 1.65 = to the thighs, hands in (MCU), 2.2 = the whole person with the feet at the bottom edge (MS), 3.0 to 3.4 = whole
inside the safe part (FS). A shorter person or a child: multiply by `heightK`.
NEVER A HIGH ANGLE ON A HOLY FIGURE in a new video, also not from `ShotPresets.ts`: `HOLY.crossFar` (22 degrees from above) and the
high angle that `reverenceIssues` lets through for cross, grief, prayer and tomb are for finished videos only. For the same
beat use `pullOut` with `elev1: 0`: level, far, alone.
LIMITS: no row has a viewer number, and no video has been made with the table yet. A person drawn without `turned=` is a flat card: from the side he is weak, and the camera goes round him
15 degrees at most. Self-tests: `npx tsx src/engine/camera/qa_recipes.ts`, `python tools/camera_pick.py --self-test`,
`npx tsx tools/qa_camera_draft.ts --self-test`.

---
#### Turned people and the camera (stage 7, 2026-12-26)
For NEW videos whose people are drawn with `turned=` (apostolic-shorts, "Turned views").
- A walker may now be filmed from the SIDE and from three quarters behind: `followWalker({... turned: true})`. The old
  limit of 15 degrees round a flat person does not hold for him; the recipe warns above 60 degrees off his line.
- A person who is NOT drawn with `turned=` is still flat: for him the 15 degree limit stays.
- Two people who talk: turn each about 34 degrees toward the other (not more than 38; the head with the body). This beats
  the older "50 to 70 for two people facing each other" in this skill.
- Do not hold anybody between 40 and 70 degrees or between 105 and 135. Cut to three quarters (up to 38), to the profile
  or to the back. A turned person is for a medium or wide shot, for a short time: close up the shoulder still reads as a
  piece that is laid on.
- The reverence rules are unchanged: no arc over 15 degrees round a holy figure, no fast move, no high angle.

## The camera plan for every new video: dynamic, with energy, in sequences (2026-12-28)

WHY: measured in the six newest videos (`docs/research/CAMERA_2027/00_AUDIT.md`), the camera stands or creeps 75 % of the
time. The tools above existed and no video used them, because every text said "opt-in", the checklist never asked, and the
planner needed one call a shot. Of the owner's seven dislikes on record, four were about not seeing or not understanding
something. So: understanding first, energy second, and one command for the whole video. Where this section and an older
line of this file disagree, this section wins (rows in `docs/RULES_CURRENT.md`, "the camera is planned for every new video").

1. **Draft the whole plan:** `python tools/camera_pick.py plan <video>` (after `docs/<video>/beats.md` passes the story check).
   It writes `docs/<video>/camera_plan.json`, one row a shot, and prints the energy graph. `--print` shows it without writing.
2. **Correct it by eye.** It is made from WORDS and has seen no picture. Check: the story energy of each beat (`story`), the
   thing to SEE on each key word (`key`), the sequence it proposes, who is holy in each picture (`holy`).
3. **Understanding first.** For every line: what must the viewer SEE? It is in the frame when its word is said, and the
   camera is at rest on it. The full card: `docs/skills_pending/shot-design/CAMERA_FOR_UNDERSTANDING.md` (it moves to
   `references/` when the owner allows that write).
4. **Energy.** Each beat has a story number 0 to 10; each move has a camera number. One peak. A quiet shot beside the peak.
   The answer is held. A gap of 4 or more gets a `note`. No reason means HOLD.
5. **A sequence in every video:** a named pattern of three to five shots with its own check. `references/SEQUENCES.md`.
6. **With a holy figure:** `references/DYNAMIC_WITH_REVERENCE.md`. The fast camera goes on the witness.
7. **Rewrite every reason** in the story's own words and delete `why_from`. A borrowed reason earns half.
8. **Check and score:** `python tools/camera_pick.py check <video>`, then `python tools/qa_cine.py plan <video> --log`.
   80 or more is PASS. Under 80: read the weakest point, fix it or say why it stands. Movement alone earns nothing.
9. **Which views our rig can draw:** `docs/research/CAMERA_2027/03_ANGLE_SHEET.md` (every size and height with a verdict).
10. **On the draft:** `python tools/qa_cine.py draft <video> --mp4 <draft.mp4> --probe out/qa/life/<Comp>_probe.json --shots`
    measures what the picture really does and names every planned move that was never made. The `CAMERA:` line goes in the delivery.

Not proven: the camera score is our own judgement in numbers, checked only against our own finished videos
(`docs/research/CAMERA_2027/02_SCORE_CHECK.md`). No upload has yet shown that a higher score keeps more viewers.
