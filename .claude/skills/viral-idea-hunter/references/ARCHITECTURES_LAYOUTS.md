# Narrative architectures, layout modes and the pacing mandate

Never the same architecture as the last approved/produced video; the 3 ideas of a round use 3 different architectures.
Layout modes rotate too (avoid the last one). `python3 tools/idea_hunter/hunter.py next` says what is allowed.
Times below are for a ~40 s Short; scale them to the real length. Every shot 1.5–3.2 s.

## The five architectures

### 1. Cold-Open Consequence (`cold_open`)
- **0.0 s:** open AT the failure, mid-motion (the hull splitting, the gauge needle hitting red, the person collapsing).
- **~1.5–2.5 s:** freeze-frame + 3D callout on the exact failure point ("THIS BOLT"); whoosh + rewind effect.
- **Body:** rewind to the tiny trigger, then run the chain forward beat by beat (each beat a cutaway).
- **Re-hook 40–55 %:** "But that wasn't what broke it."
- **End:** arrive back at the opening frame — now understood — and whip into frame 1 (loop).

### 2. Silent Saboteur (`saboteur`)
- **0–2 s:** an innocent object or organ, beautifully lit, harmless ("Your shower door has a time bomb inside.").
- **Reveal:** X-ray / cutaway / transparency shows the hidden flaw.
- **Escalate every ~3 s:** the flaw grows, a number climbs, the stakes widen (one door → a skyscraper's facade).
- **End:** back on the innocent object, which now looks different; the last line leads into the hook.

### 3. Side-by-Side Split (`split`)
- **Frame 1:** top/bottom (or left/right) panels — what should happen vs what did; human vs animal; then vs now.
- **Body:** both sides run the same timeline; the difference IS the mechanism; a divider line or a moving cursor
  syncs them; labels on each side.
- **End:** the single detail that differs, enlarged across both panels; loop.

### 4. Countdown / Pressure Cooker (`countdown`)
- **Frame 0:** a live, DIEGETIC gauge (pressure, depth, temperature, seconds of consciousness, fuel) already moving.
- **Body:** every beat moves the number toward a threshold; the voice explains what each number means inside the body /
  machine (cutaway synced to the gauge).
- **Peak 70–85 %:** the threshold.
- **End:** the outcome, then the gauge resets to its first reading → loop.

### 5. Myth-Shatter Reversal (`myth`)
- **0–2.5 s:** show the common assumption literally ("Planes crash because engines fail.").
- **Shatter:** the 3D model cracks / gets crossed out / flips.
- **Body:** the true mechanism, step by step.
- **End:** a reversal line that also restarts the myth (loop).

## The four layout modes

| Mode | Look | Camera | Use for |
|---|---|---|---|
| **Macro Cutaway + High-Key Clinical** (`macro_clinical`) | bright cyc `#ECEFF4`, clean product light, red/cyan cut caps | 24 mm, close, slow creeps + orbits 15–30° | everyday objects, body parts, small mechanisms |
| **Dark Dramatic Spotlight + Blueprint Wireframe** (`dark_blueprint`) | dark stage `#14171F`, cyan `#38BDF8` / amber rims, glowing wireframe callouts and dimension lines | low angles, push-ins, wireframe overlays that draw on | disasters, engineering failures, tension |
| **Scale-Shift Camera Journey** (`scale_journey`) | one continuous camera, no hard cuts: macro → micro → wide aftermath | `CamRig.journey`, `dolly_zoom`, `rack_focus` | anything whose cause is tiny and effect huge |
| **Multi-Panel / PiP Telemetry** (`pip_telemetry`) | main action in the upper 60 %, a secondary cross-section or a live data curve below | main shot + inset / panel | countdowns, physiology, anything with a number |

Code: layouts `full`, `telemetry`, `split`, `pip` in `remotion_studio/src/ShotStack.tsx`; stages `bright` / `dark` in
`blender_engine/studio_rig.py`; camera moves in `blender_engine/camera_and_motion.py`.

## Pacing mandate
- Shots strictly **1.5–3.2 s** → **12–18 beats per 40 s**.
- A **pattern interrupt every 4–5 s**: cut, whip, flash, label pop, gauge jump, layout change, scale shift, freeze-frame.
- Script **165–180 wpm**, zero fluff (see zack-style-3d `references/SCRIPT.md` banned words).
- **Loop:** grammatical (the last line flows into line 1) AND visual (the last frame whips into frame 1).
