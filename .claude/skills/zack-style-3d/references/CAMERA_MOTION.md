# CAMERA + MOTION (code: `blender_engine/camera_and_motion.py`)

The camera is an orbit around a TARGET: `CamRig(target, dist, az, el, lens, fstop, roll, focus_offset)`.
az 0 = camera on −Y looking +Y (a person faces −Y, so az 0 is straight in front of them), + swings right; el = degrees up.
Every move is an eased segment; `bake(1, ctx.frames)` writes one key per frame (exact, repeatable, never linear).
`drift` (default 0.35 % of distance) = handheld micro-motion so no frame is frozen.

## 1. Framing rules
- 1080×1920; subject in the **centre-upper 70 %** (people: eyes at 30–38 % from the top); the **bottom 25 % holds nothing
  important** (captions at 72 %, YouTube UI below).
- Objects: **24–28 mm** at f/2.8 (big foreground, the background melts). People: 28 mm from ≥ 1.2 m (closer = big nose);
  a 35–50 mm close-up for faces only.
- Low angle (el −5…−12) = power / danger / a machine about to fail. High angle (el +25…+45) = smallness, overview, a map
  of the parts. Eye level = conversation, explanation.
- Every cut ESCALATES: wider → closer → inside. Never two shots in a row at the same size and angle.

## 2. Moves (each needs a reason and lands on its word)
| Move | Call | When |
|---|---|---|
| Hook whip-zoom | `rig.hook_whip(1, frames=12, to_dist=…)` (expo-out) then `rig.creep(13, end, scale=0.9…0.95)` | frame 0 of every video and every re-hook |
| Creep | `rig.creep(f0, f1, scale=0.93)` (sine) | always after a move: never static |
| Orbit | `rig.orbit(f0, f1, deg=15…30)` | a cutaway opening, showing depth/structure |
| Whip pan | `rig.whip_pan(f0, frames=8, deg=35)` | in-camera transition; Remotion adds the blur + whoosh on a `"enter": "whip"` cut |
| Impact shake | `rig.shake(frame, amp=0.004…0.012, frames=3…5)` | the exact frame of an impact/crack/slam; 3–5 frames, damped |
| Back.out overshoot | `animate(ob, …, ease "backOut")`, `pop_in`, `press` | parts arriving, labels, buttons: overshoot ≈ 5–10 % then settle |
| Journey (no cuts) | `rig.journey([(f, dict(target, dist, az, el, lens)), …])` | the "scale-shift journey" layout: ship → room → valve → crack |
| Rack focus | `rig.rack_focus(f0, f1, offset)` | foreground → background reveal without a cut |
| Dolly zoom | `rig.dolly_zoom(f0, f1, lens_to)` | ONE moment of dread/realisation per video at most |
| Move anything | `rig.move(f0, f1, "inOutCubic", dist=…, az=…, target=…)` | everything else |

Easing words: `outExpo` (fast arrive), `inOutCubic` (normal), `inOutSine` (drifts), `backOut` / `backOutSoft`
(overshoot 10 % / 5 %), `inBack` (anticipation dip), `elasticOut` (springy, small props only). `linear` only for
constant-rate machines (conveyor, fan).

## 3. Motion principles for objects + people
- Anticipation (a 3–6 frame dip) before every big move; overshoot + settle after; parts never stop on the same frame
  (stagger 2–4 frames — `Human.pose(..., stagger=True)` does it for arms).
- Arcs, never straight lines, for anything thrown, swung or falling; heavy things start slow, light things snap.
- Impacts: the frame of contact gets the shake + the sub-drop cue (`"events": {"impact": frame}` in build's return).
- Speed reads as fast at 6–10 frames, normal at 12–18, heavy at 20–30.

## 4. Per-shot recipe (copy into every shot script)
```python
rig = CamRig(target=subject_mid, dist=…, az=-20, el=8, lens=26, fstop=2.8)
rig.hook_whip(1, frames=12, to_dist=…)      # only on the hook shot / re-hook
rig.creep(13, ctx.frames, scale=0.93, az=…)  # never static
rig.shake(impact_frame, amp=0.006, frames=5)
rig.bake(1, ctx.frames)
cutaway.track_points({"LABEL": obj_or_xyz}, ctx.out / "track.json", 1, ctx.frames)   # for HUD callouts
return {"hud": "track.json", "events": {"impact": impact_frame, "reveal": reveal_frame}}
```
`events` names drive the auto sound: `impact*`/`hit*` → sub drop, `reveal*` → riser ending on that frame.
