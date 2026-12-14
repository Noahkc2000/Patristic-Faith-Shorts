# QA — check and fix along the way (no need to be asked)

## 1. Automatic (run every time)
| When | Command | Must be |
|---|---|---|
| script written | `python3 tools/x3d_script_check.py projects/<v>/script.txt` | ≥ 85, no FAIL |
| voice recorded | `python3 tools/tighten_vo.py …` then `python3 tools/x3d_sync.py <v> --check` | no WARN you can fix |
| each shot | `python3 blender_engine/render.py <shot.py> --still N` at 2–3 key frames, looked at FULL SIZE | §2 passes |
| after sync | `python3 tools/x3d_sync.py <v>` | no WARN (shot speeds 0.6–1.6×, beats, first word, cues inside the video) |
| after render + master | `bash tools/x3d_master.sh … <v>` (runs `tools/x3d_qa.py`) | PASS (length, wpm, dead air, beats, interrupts ≤ 5 s, hook motion + sound, static ≤ 1 s, loop, −14 LUFS, TP ≤ −1, no silence) |
| final | `python3 tools/qa_motion.py final.mp4 --shake <impact times>` | no FAIL (camera pops, linear moves, jitter, frozen subject) |

## 2. By eye (full-size stills: hook frame 0, every reveal, every label, the last frame; + a 1-fps contact sheet)
**Picture**
- [ ] Frame 0 is already the most striking moment (motion, a face mid-reaction or the object mid-failure); readable at phone size.
- [ ] Subject in the centre-upper 70 %; NOTHING important in the bottom 25 % or the right 15 %.
- [ ] No cyc edge, light, flag or floor seam visible; background smooth, never a horizon line.
- [ ] Bloom only on real light sources; no milky haze (threshold ≥ 1.4).
- [ ] Colours true and saturated; caps clean red/cyan; glass has thickness and reflections; metal shows flag lines.
- [ ] Cutaway cut faces are solid cap colour (no steel/grey cut faces, no holes, no z-fighting).
**People**
- [ ] Eyes open and aimed (lens on hook/payoff, the object otherwise); blinks present; breathing visible.
- [ ] Hands natural (no claw, no fingers through objects), arms not intersecting the body, clothes with no poke-through.
- [ ] Expression matches the line and changes 4–8 frames before it.
- [ ] Hair has no gaps at the hairline/ears; no white hair rim (lower the sheen or turn the rim down).
**Edit**
- [ ] Every cut escalates (wider → closer → inside); no two neighbouring shots at the same size and angle.
- [ ] Callout rings sit ON the named part (track the bbox centre or give a point) and labels add information.
- [ ] Captions = the exact spoken words; never over a face or the key part; telemetry shots move them up.
- [ ] A change at least every 3.5 s; nothing frozen; whips have blur + whoosh.
- [ ] The last frames whip back into frame 1; the last line leads into the first.
**Sound**
- [ ] A sound on frame 0; whoosh on every whip; pops on labels; sub drop on impacts; the bed never drowns the voice.
- [ ] No sound for things that don't happen on screen; no clipping.
**Truth**
- [ ] Every number and claim is in the idea's source list (the hunter's ledger); the pinned comment carries the sources.

## 3. Fix loop
Fix the shot script → re-render only that shot (`render.py` skips existing frames; `--force` to redo, `--frames A-B` for
a range) → `x3d_sync.py` (copies only changed frames) → re-render the Remotion range that changed → re-check.
Deliver with a short **"Caught and fixed"** list (what, where, how).
