# Nature + 2.5D engine (Python) — NATURE_MOTION.md and INTERIORS_AND_3D.md Path B

Read `.claude/skills/apostolic-shorts/references/pack2/NATURE_MOTION.md` first. These modules rebuild the reference clips in
`pack2/assets/reference/motion/` as reusable pieces in the channel style. They render 1080×1920 frames (drawn 2× supersampled,
then downscaled) to mp4, or to RGBA layers for compositing under/over characters in Remotion.

| module | what |
|---|---|
| `common.py` | `Canvas` (supersampled RGBA, `poly/line/ellipse`, semi-transparent shapes blend through overlays), `sky()` 3-stop gradients, `glow()`, `vignette()`, `grain()`, `Writer` (ffmpeg pipe), `PALETTES` (§3.3) |
| `camera.py` | Path B `Camera(pos, yaw, pitch, lens_mm)`: `project`, `project_many`, `sort_faces` (painter's algorithm), `place_sprite` (feet on the floor, scale = focal/depth), `Camera.from_blender(camera.json, frame)` to line up with Blender renders, `ease_in_out` |
| `water.py` | `WaveField` (sum of 3–6 directional deep-water waves, ω = √(g·k)); `Sea` (perspective rows: horizon → camera, colour from sky reflection to deep, marks bigger/thicker/farther apart near the camera, highlights only on crests, brightest under the light); `Glitter` column; `Ripples` (world circles projected = exact perspective ellipses, several rings, fading, can drift); `Splash` (gravity droplets + crown); `Floater` (spring-damper heave + pitch: weight and lag); `gerstner()` sharp crests; `StormSea` (4 depth layers, foam clusters, face streaks, wind-blown spray); `Rain` (wind angle); `Lightning` (2 white frames, exponential fade); `River` (wobbling darker/bluer mirror; very bright things stay bright, flow streaks faster mid-channel and near the camera, drifting ripple rings, `sun_column`) |
| `wind.py` | `WindField` (slow base + gusts that TRAVEL across the scene; `.vec` = one wind direction for clouds/rain/smoke/cloth/leaves); `Spring`; `OliveTree`, `RoundTree`, `Cypress` (heavy trunk slow+small, branches lag, clumps flutter, silver leaf flip in gusts); `GrassField` (hundreds of springy blades, own stiffness/phase, root fixed, tip lags); `Cloth` (`banner` on a pole / `hanging` sheet, sail, robe hem, veil: wave travels to the free edge and grows; droops in weak wind); `SwayChain` (hair, beard ends, tassels, hanging lamps: follow-through with delay and overshoot); `Flame` (6–12 Hz flicker, leans, gutters in gusts); `Smoke`; `Leaves`; `sway_track()` → JSON sway angles for the Remotion rig |
| `scenery.py` | `hills()` (atmospheric perspective layers + rim light), `galilean_boat()`, `fish()` (nose first), `gull()`, `palm()`, `reeds()` |

Demos (channel style, Holy Land): `python3 -m engine.demos.calm_sea out.mp4 [seconds]` (Sea of Galilee at golden hour, boat
on a spring, leaping fish), `storm` (storm on the Sea of Galilee), `wind_hillside` (olive grove hillside, travelling gusts),
`river` (the Jordan with reflections). ~0.3–0.6 s per frame.

Rules kept: several waves, never one sine; perspective spacing on water; highlights only on lit crests; reflections darker,
bluer and wobbling; floaters sit IN the water (draw the water nearer than the object AFTER it); gusts travel; heavy = slow and
small, light = fast and big; nothing in sync; one wind direction for everything; the waterline is one smooth solid line.
