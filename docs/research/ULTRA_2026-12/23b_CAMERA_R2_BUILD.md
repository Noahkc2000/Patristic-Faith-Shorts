# 23b · Camera, round two: what was built, how to use it, what it cannot do

Ultra Upgrade task T23, 2026-12-20. Christian channel. Everything here is **opt-in**: no finished video changes.

## 1. In plain words

The camera kit from the first round had many good parts, but three things were wrong:

1. **The camera checks were never run.** They needed a shot table written by hand, and only one video (Goliath) had one.
2. **Every scene picked its own numbers** for the camera's spring, its shake, its blur and its framing. The framing helper
   `frameOn` was only exact for a level camera: at a 25 degree tilt it put a face about **20 px** from where it was asked, at 45 degrees up to 100 px, at 60 degrees up to **190 px**.
3. **The grammar was narrow.** There was no way to plan one long unbroken move through a set, and no reveal moves
   beyond a crane and a tilt.

Now:

- **Any video built on the 3D set gets its shot table by itself.** The probe run that already audits the rig also records
  the camera on every frame; a new tool turns that into a `shots.json`. The master check then runs continuity, the
  camera language card and eye trace in one row called **camera plan**.
- **One file is the camera standard** (`src/engine/camera/CameraStd.ts`): one spring, one shake, exact framing, lens blur
  from the lens's own numbers, flat layers held in the 3D world, blur on fast moves, long takes, three reveal moves, and a
  rule that every move must give its reason.
- **A six-shot test** (`SixShotTest`) shows six different moves, each with a reason, built only from that standard.

## 2. How to use it

```ts
import {camSpring, springMove, springLead, camShake, frameExact, frameBoth, lensDof, focusPull, planeAt, checkParallax,
  moveBlur, longTake, checkLongTake, doorReveal, panReveal, pullBackReveal, revealCheck, checkMoves,
  dofChars, Plane, StdShot} from '../engine/camera';
```

| You want | Use | Notes |
|---|---|---|
| a move that **settles on a word** | `springMove(t, word - springLead(), A, B)` | critically damped: no bounce, 97 % there on the word |
| to take the corners out of a keyed path | `camSpring(t, t0, (t) => camAt(t, KEYS))` | the one spring: 90 % in 0.45 s |
| the standard **shake** | `const c = camShake(cam, t, 'calm')` then `<StdShot roll={c.roll}>` | moods: `locked`, `calm` (default), `handheld`, `walk`, `boat`, `cart`; add `{hits}` for a real impact, `{reverent: true}` for a holy subject |
| a face **exactly** at a place on the screen | `frameExact(t, eyes, H, faceY, yaw, elev, fov, screenX?)` | right at every tilt; `H` = metres of picture height |
| two people in one frame | `frameBoth(t, headA, headB, {fill, side, yawOff})` | keep the same `side` for every shot of that pair |
| **lens blur** | `const L = lensDof(cam, {fStop: 2, focusAt: eyes})` | `dofChars(chars, cam, {...})` blurs each person by distance; `setBlur={L.blurAt(depthOf(cam, wall))}` on `HeroSetShot` blurs the set |
| a focus pull | `focusPull(cam, t, [[t0, near], [t1, far]])` | settles like the spring |
| a flat painted layer **held in the world** | `<Plane cam={cam} anchor={[x, y, z]} pxPerM={100}>…</Plane>` | art drawn at 100 px a metre, (0, 0) at the anchor; it slides and grows truly as the camera moves |
| to know if a move shows depth | `checkParallax(camAt, t0, t1, nearThing, farThing)` | `depth`, `flat` (only turned or zoomed) or `still` |
| blur on a fast move | `const b = moveBlur(camAt, t, cam.target)` then `<StdShot blur={b}>` | nothing under about 24 px a frame, full from 48; follows the move's direction |
| a **long take** | `longTake(t, stops)` + `checkLongTake(stops, {blocks})` | each stop: `pos`, `look`, `at` (the second it arrives), `hold`, `shows` |
| a reveal | `doorReveal`, `panReveal`, `pullBackReveal` (+ `revealFromBehind`, `craneReveal`, `tiltReveal` from round one) | prove it with `revealCheck(camAt, t0, t1, thing)` |
| to check a run of shots | `checkMoves([{id, move, why, t0, t1, fast}])` | every move has a reason, none repeats, never three fast moves in a row |
| to check how fast the camera travels | `checkSpeed(camAt, t0, t1, 'foot' \| 'crane' \| 'holy')` | limits 2.2, 3.5 and 2.0 m/s; over the `holy` limit a push is a punch-in |

The worked example to copy is `src/engine/camera/SixShotPlan.ts` (the plan, pure numbers) and `SixShotTest.tsx` (the drawing).

### The shot table and the checks

```bash
GL=angle node tools/probe_scene.mjs <Comp> --every 3          # rig AND camera, one run
npx tsx tools/shots_from_probe.ts out/qa/<Comp>_probe.json --say   # -> out/qa/<Comp>_shots.json
python tools/qa_camera_plan.py out/<video>.mp4 --comp <Comp> --name <video>
```

`qa_all.py … --comp <Comp>` does all three by itself (row **camera plan**). A video that keeps a table by hand
(`docs/<video>/shots*.json`) is checked on that table, and when a probe exists the plan is also compared with the
picture: cuts that are in one and not in the other are reported. A camera language card (`docs/<video>/camera_card*.json`)
is audited against the same table, so the card is checked, not just written.

Self-test of the standard: `npx tsx tools/qa_camera.ts` (100 checks; `--say` prints each one).

## 3. The six-shot test

Comp `SixShotTest` (23.2 s, Galilee shore, evening). One small story: the work is done, a man stands at the water and
does not work, his partner comes in along the pier, the man has seen a sail.

| # | Move | Why the camera does it | What it proves |
|---|---|---|---|
| 1 | pull back | start on the basket left on the beach, then find the man who is not working | a reveal from a detail; depth |
| 2 | long take | one unbroken walk from the town to the water shows how the place fits together | four stops, on time, no lurch |
| 3 | lead | the camera backs away in front of the walking partner at his own pace | camera tied to a planned walk; `walk` shake |
| 4 | spring in | the push settles on his face as he understands what he sees | spring landing; lens blur on the set |
| 5 | swish pan | from the back of his head along his look to the sail | a reveal by turning; focus pull; blur on a fast move; a painted boat and gulls held in the world |
| 6 | crane up | the beat is over: the men become small between the town and the lake | a rise that travels |

Measured on the plan (the self-test) and on the finished clip:

- Six shots, six different moves, each with its reason written; the checker for a run of shots passes.
- Shots 1, 2, 3, 4 and 6 read as **depth** (near things swing more than far ones); shot 5 reads **flat**, as a pan should.
- Shots 1 and 5 are true reveals: the thing is out of view at the start and framed at the end (it comes into view 63 %
  and 53 % of the way through).
- The long take: 7.1 m in 7 s, four stops reached on time, top speed 1.76 m/s, no notes.
- Camera travel speeds: 3.2, 1.8, 0.5, 1.7 and 3.1 m/s (shots 1, 2, 3, 4, 6), all inside their limits.
- The shot table written from the finished picture finds **six shots** and names them pull out, truck (the walk-through),
  pull out (the lead), push in, whip, crane up.

## 4. Motion blur: what Remotion offers and what we do

Checked against the pinned Remotion (4.0.547) on 2026-12-20. Remotion's own package for this is `@remotion/motion-blur`.
Its documentation now recommends `<HtmlInCanvasMotionBlur>` (it needs the browser's HTML-in-canvas feature), and marks
the older `<CameraMotionBlur>` and `<Trail>` as no longer recommended; it says `<CameraMotionBlur>` is "destructive to
colors". All of them draw the whole picture several times for each frame (5 to 10 samples are advised).

We do **not** use that package:

- it is not installed, and adding a package is outside this task;
- several copies of a 3D set for every frame is more than this PC can hold (twenty people in a 3D set already ran out of
  memory at four render threads);
- a method that changes colours is not safe for skin.

Instead a fast camera move gets a **streak in the direction of the move**, sized from the real speed on the screen and a
half-open shutter (`moveBlur` + `<StdShot blur>`): one extra filter, no extra renders. For ONE fast object (a hand, a
stone) the existing `<SubframeBlur>` still draws true in-between pictures.

Sources: https://www.remotion.dev/docs/motion-blur/ · https://www.remotion.dev/docs/motion-blur/camera-motion-blur ·
https://www.remotion.dev/docs/motion-blur/html-in-canvas-motion-blur · https://www.remotion.dev/docs/motion-blur/trail

## 5. Rules learned

1. **The storybook figure is taller than its 1.75 m.** Its eyes are about 1.5 m above the feet and its hair ends near
   2.1 m. Frame faces on the eyes (`frameExact`), and expect the hair to leave the top of a close-up.
2. **A close shot in the tall frame is narrow.** At 3 m with a normal lens the picture is 1.3 m wide: one head is half of
   it. An over-the-shoulder shot needs the camera 3 m or more behind the near person, and that person in the outer third.
3. **Two people more than about 25 degrees apart cannot both be in the frame.** Put the camera in line with them, or far
   back, or give the shot to one of them.
4. **People are drawn over the 3D set.** Before a camera goes behind a set piece (a net rack, a boat, a wall), check that no
   person is seen through it. For a long take, list the solid things as `blocks` and look at a picture at every stop.
5. **A reveal of a person must use the edge of the frame or a flat layer in front**, never a 3D set piece (the person would
   show through it).
6. **Something far away, seen through a long lens, looks hollow**: the haze takes its colour but the ink lines stay. For a
   far thing that a shot LANDS on, paint it as a flat layer in the world (`Plane`).
7. **A zoom or a pan alone shows no depth.** `checkParallax` says so. Depth comes from travel: across the view (truck,
   arc, crane) or toward the subject (dolly).
8. **A foreground thing only passes the lens when it is almost in line with it.** With a normal lens, something 1.3 m to
   the side only enters the frame when it is 6 m ahead. Do not plan a "pole wipes the frame" beat without checking.
9. **A long take earns its length by showing a new thing at every stop.** Write what each stop shows. Carried on foot it
   stays under about 2.2 m/s; a crane may go faster.
10. **Start a spring move 1.4 times its settle time before the word** (`springLead`), or it lands late.
11. **The walking figure is slow** (about 0.7 m/s with today's step length), so a camera that leads or follows it travels
    less than expected: plan 2 to 3 m for a 3 s shot.
12. **Never three fast moves in a row, never the same move twice in a row**, and a move with no reason is cut.
13. **A spring push can be a punch-in without looking like one in the numbers.** The first push on the saint covered 2 m
    in half a second (5.5 m/s). A push on a holy figure gets a long settle time (1.1 s or more) and a short distance
    (about 1.2 m): `checkSpeed(..., 'holy')`.
14. **Seen from behind, a figure's front-of-body hand poses are drawn on its back.** Give a person seen from behind no
    hand mannerism (hands at the sides), or the clasped hands read as held behind the back in one shot and in front in
    the next.
15. **The motion checker reads strong depth as camera trouble.** In a move with near and far things it reported the same
    "jitter" with the shake switched fully off, and "pops" where the camera's own path is smooth to a tenth of a degree.
    When it complains about a travelling shot, measure the planned path (`moveSpeed`, and the comp prop `locked`)
    before changing the shot. It was right once: its complaint at the push-in led to finding rule 13.

## 6. Checks run

| Check | Result |
|---|---|
| `npx tsx tools/qa_camera.ts` (the standard and the six-shot plan) | **PASS**, 100 checks, 0 failed, 0 warnings |
| Type check of every new and changed file | clean |
| Code-rule check (`code_check.py`) on every new and changed source file | PASS |
| **Goliath** (table and card kept by hand): `python tools/qa_camera_plan.py --name goliath` | continuity 0 failures, 0 warnings; camera card 0 failures, 8 warnings (7 eye jumps, 1 scale); **PASS with 8 warnings** |
| **The Moment video** (older, 2026-12-10; no table existed): probe, table from the picture, checks, in one call | 17 shots found; continuity 0 failures, 4 warnings (two jump cuts on the same subject, no point-of-view or over-the-shoulder shot, no establishing shot); **PASS with 4 warnings**. The table also shows that **15 of its 17 shots are push-ins**. |
| **Six-shot test**: probe, table, card (`docs/sixshot/camera_card.json`), eye trace on the clip | continuity 0 failures; card 0 failures, 4 warnings; eye trace 0 failures, 2 warnings; **PASS with 11 warnings** (a test of six moves has no still shot and no establishing shot, and says so) |
| Motion check on the six-shot clip (`qa_motion.py`) | camera pops: **none**; un-eased moves: none; dead subjects: none; all-stop: none. It still prints FAIL for "jitter" in nine half-second windows: the same windows are reported with the shake switched fully off (rule 15), and the shake itself moves the picture 1.4 px a frame at most. One warning: a one-frame change in the walker's last step at 23.0 s (the walking engine shortening its final steps; about a third of a centimetre at that distance). |
| Golden check of finished videos and sheets | 80 identical, 2 skipped (FigVideo pictures are not on this PC), 1 changed: `TurnaroundTest`, the known flaky sheet that differs on every run with no code change. `SixShotTest` added. |

The first full clip did **not** pass: the motion check reported six camera pops. Four were the checker misreading depth;
two pointed at the push-in on the saint, which was a punch-in (rule 13). After the fix it reports none.

The probe now runs with the sound switched off, so a video whose sound files are not on this PC can still be probed (the
Joseph video could not be probed before this).

## 7. Honest limits

1. **The shot table from the probe knows the camera and where people stand, not where they look.** The eyeline checks stay
   silent on it. A table kept by hand is richer; the tool does not write `gazeAt` or story tags.
2. **Only videos built on the 3D set have a camera to record.** Goliath, Santa and Christmas are drawn in 2D: their
   camera is a zoom and pan on a flat picture, and they need a table by hand (Goliath has one).
3. **Lens blur is one blur for the whole set** (`setBlur`), not a blur that grows with distance inside the set, and one
   blur for each person. A wall 3 m behind a face and hills 3 km away get the same softness.
4. **The fast-move streak is a blur, not true in-between pictures.** On a whip it reads right; frozen, it is a smear.
5. **A flat layer always faces the camera.** It is right for far things and for one viewpoint; walk round it and it turns
   with you.
6. **`frameBoth` does not know the frame is cut by captions**; check the two heads against the caption band by eye.
7. **The long take does not avoid things by itself.** It tells you when it passes through a listed block; you move the stop.
8. **The six-shot test has two people and no speech.** Camera moves that answer dialogue (reverse shots, a move on a
   line) are shown in the round-one test `CinematographyTest`, not here.
9. **In shot 6 the man is drawn over the net rack in front of him** (limit 4 above): the camera is not high
   enough to clear it and still keep him in the safe part of the frame.
10. **Turned walking is still not approved**, so a walker is only filmed from in front or from behind.

## 8. Files

- `src/engine/camera/CameraStd.ts` the standard (pure maths) · `CameraStdKit.tsx` the drawing helpers
- `src/engine/camera/SixShotPlan.ts` · `SixShotTest.tsx` the worked example
- `src/engine/qa/CamProbe.tsx` the camera probe (only mounted in a probe run)
- `src/engine/Stylized3DEnvironment.tsx` opt-in `setBlur`, the probe line · `src/engine/sets/HeroSet.tsx` passes `setBlur`
- `tools/probe_scene.mjs` collects the camera · `tools/shots_from_probe.ts` writes the table
- `tools/qa_camera_plan.py` every camera check in one call · `tools/qa_all.py` row **camera plan**
- `tools/qa_camera.ts` the self-test
- `docs/sixshot/camera_card.json` the six-shot test's camera card (a small example of a card)
