# projects/ — one folder per 3D explainer video

```
projects/<video>/
  spec.json        the edit plan (shots on spoken words, layouts, labels, gauges, sounds) — tracked
  script.txt       the narration — tracked
  shots/*.py       one Blender shot script per shot (build(ctx)) — tracked
  audio/voice.mp3  the recorded voice (small, tracked); voice_raw.mp3 = before dead air was cut
  words.json       word timings — tracked
  renders/         Blender frames (local only, rebuilt by blender_engine/render.py)
  out/             Remotion renders + masters (local only)
```
How to make one: `.claude/skills/zack-style-3d/references/COMMANDS.md`. Loose PNGs in this folder are look tests (local only).
