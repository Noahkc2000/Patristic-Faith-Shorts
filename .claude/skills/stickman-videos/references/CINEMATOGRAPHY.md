# CINEMATOGRAPHY, CAMERA CHOREOGRAPHY & MOTION — Stickman channel (owner, 2026-12-08)

**Default: MODE A (High-Energy Shorts)** for every Stickman video. Mode B is kept here only as a reference for slower,
serious beats; it is NOT applied to the Christian channel unless the owner says so (channels share tools, never rules).
This works alongside `RETENTION_SPEC_RICKS.md` (pacing) and `RIG_ENGINE_SPEC.md` (the rig). Where they truly clash, see §8.

Plain-words summary: the camera is a person with a hand-held camera who always breathes a little, chooses a wide /
medium / close shot on purpose, tilts or looks up or down to show feelings, and snaps fast only on the big words.

## 1. The virtual camera rig (every scene)
- Every scene is wrapped in `<CameraRig cine …>` (`src/stickman/engine/CameraRig.tsx`). **Never a dead frozen frame.**
- Continuous life, one of these at all times:
  - **slow push** 1.0 → 1.12 over 2.5–5 s (`{kind: 'push', …}`), or
  - **handheld micro-drift** ±1.5 px / ±0.25° → the `cine` prop on `CameraRig` (old videos keep their ±6 px drift).
- **Rule of three framings:** wide (establish the place) · medium (action/dialogue) · extreme close-up (emotion, key
  detail). **Never the same framing on two cuts in a row.** Write the framing in each beat's `camera` string
  (`WS` / `MS` / `ECU`).

## 2. Angles carry emotion
| Angle | Use for | How |
|---|---|---|
| Low (looking up) | power, threat, confidence, the "winner" | camera below the eyeline, character fills the top |
| High (looking down) | small, weak, overwhelmed, alone | camera above, character small in the lower third |
| **Dutch tilt 5–15°** | unease, chaos, a twist landing | `{kind: 'roll', t0, t1, deg, release}` — **never during calm narration** |
| Eye level | plain facts, calm set-up | default |
- **Rule of thirds** with **lead room**: a character facing or moving right sits on the LEFT third, with space in front.

## 3. Depth, focus, light
- **3 planes of parallax** (`DepthStage`): foreground 1.3× (blur 3–6 px), midground 1.0× (characters), background
  0.35–0.5×. Foreground things pass the lens now and then (`FgFrame`).
- **Rack focus:** when attention shifts between near and far, blur the background 5–8 px with an ease over 0.4 s —
  `bgBlur={rackFocus(t, t0, 0, 6)}` on `DepthStage`.
- **Rim light** on every character from the scene's key light (`RimLit`). **Vignette 15–25 %** → `<Vignette strength={0.2} />`
  over the CameraRig.
- **Impact:** a 3–5 frame shake of about ±10 px + a 1–2 frame flash → `{kind: 'impact', t}` (defaults: ±10 px, 4 frames,
  2-frame flash). Only on real hits: crashes, slams, stamps landing, a twist hitting.

## 4. Motion feel (no linear easing, ever)
- Springs: damping 12–16, stiffness 120–180, mass 0.8–1.2 — or the curve `cubic-bezier(0.22, 1, 0.36, 1)`.
- **Anticipation:** squash 5–8 % for 3–4 frames before a jump/throw/point.
- **Overshoot:** pop-ins go 0 → 108 % → 100 % over 8–12 frames → `popScale(t, t0)` (PropPop already does this).
- **Secondary motion:** hats, hair, ties, tails settle 2–4 frames after the body.

## 5. Transitions
- **Match cut** (same shape/motion across the cut: a wheel → a coin) — the best cut; look for one in every video.
- **Whip pan** 6–10 frames with 15–30 px directional blur → `{kind: 'whip', t, from, to, dur: 0.24, blur: 24}`
  (`axis: 'y'` for vertical whips; it auto-detects from the direction).
- **Z-axis scale-through:** rush into a door, a shadow, a pupil, a screen until it fills the frame, cut on the dark/flat
  frame → `{kind: 'through', t0, t1, to: [x, y]}`.
- **Audio J-cut:** the next scene's sound starts 0.25–0.45 s BEFORE the picture cut (set the SFX time early in
  `tools/sfx_stick_<name>.py`).
- Hard cuts are the default; crossfades stay banned.

## 6. The two modes
| | **MODE A — High-Energy (DEFAULT)** | Mode B — Dramatic / historical (reference only) |
|---|---|---|
| Cut rhythm | every 1.5–3.0 s, on emphasis words | every 3.5–6.5 s |
| Camera | crash zooms 5–7 frames (`punch`), whips 6–8 frames | slow push 1.0 → 1.08 over 4–6 s, no whips |
| Overshoot | 108–112 % | max 102 % settle |
| Pauses | **micro-stillness 0.3–0.5 s** right before a punchline / twist → `{kind: 'still', t0, t1}` | hold 0.8–1.2 s after heavy beats |

## 7. Anti-patterns (QA flags them)
- **Never more than 2 whips / crash zooms / scale-throughs back to back** — `checkBeats` (`tools/qa_stick_beats.ts`) now
  WARNs on the third in a row (it looks for whip / crash / punch / through in the beat's `camera` string).
- Don't animate every word: one action per KEY word (Rick's spec), the rest is idle life.
- No dead air without ambient life (motes, drift, breathing, blinking).
- No Dutch tilt in calm exposition; no same framing twice in a row.

## 8. How this fits the older Stickman rules
- **Beat length:** Mode A's 1.5–3.0 s fits Rick's 1.8–2.5 s target; keep Rick's average ≤ 2.5 s.
- **"Camera always moving"** (Rick) vs **micro-stillness**: the stillness is a deliberate 0.3–0.5 s freeze right before a
  punchline — allowed, at most 2–3 per video, each followed by a punch or impact on the key word.
- **Spring mass:** this spec says mass 0.8–1.2; the older SNAP pose spring is mass 0.6 / k 180 / c 14 (snappier). Keep SNAP
  for character POSE snaps and use 0.8–1.2 for camera, props and pop-ins — QUESTION OPEN for the owner (2026-12-08).
- **Drift:** new videos use `cine` (±1.5 px); finished videos keep their old drift so re-renders don't change.

## 9. Engine map (all opt-in; defaults unchanged)
| Rule | Code |
|---|---|
| handheld micro-drift ±1.5 px / ±0.25° | `<CameraRig cine>` / `cineDrift()` |
| push / pull / crash zoom | `push`, `pull`, `punch` moves |
| whip with directional blur, vertical too | `whip` + `blur`, `axis` |
| impact shake + flash | `impact` |
| micro-stillness | `still` |
| Dutch tilt | `roll` (overscan grows automatically so no edge shows) |
| scale-through | `through` |
| 3-plane parallax, fg blur | `DepthStage` (`bgBlur`, `FgFrame`) |
| rack focus | `rackFocus(t, t0, from, to, 0.4)` |
| vignette | `<Vignette strength={0.15–0.25} />` |
| overshoot pop | `popScale()` / `PropPop` |
| back-to-back fast-move check | `checkBeats` in `src/stickman/timeline.ts` |
