---
description: Hard to Fathom (3D channel, formerly Linchpin) — make the FULL-SIZE final of a video on this PC, start to finish (render, sound, master, checks)
argument-hint: <video name, e.g. schenectady> — leave empty to pick the newest video
---

This is the owner's PC session for the Hard to Fathom 3D channel (formerly Linchpin) (skill `zack-style-3d`; Christian/Jobs rules do not apply).
The owner is a beginner: say what you are doing in plain, short sentences, and don't ask him questions an existing rule answers.

1. Video = "$ARGUMENTS". If empty, pick the newest folder in `projects/` (not `_brand`) that has a `shots/` folder and say which.
2. Get everything: `git pull --rebase origin main` here, and `git pull --rebase` in `../afa-sfx-private` (clone
   `https://github.com/Noahkc2000/afa-sfx-private` next to this repo if it's missing). Check that
   `../afa-sfx-private/linchpin/<video>/audio/voice.mp3` exists; if not, tell the owner the cloud session must save the
   audio there first (zack-style-3d COMMANDS.md "PC full-size render") and stop.
3. Check the tools once: `python -c "import bpy"` (Blender module), `node -v`, `ffmpeg -version`. Install anything missing
   (owner's standing permission: legal downloads are fine), then confirm Blender sees the graphics card (render.py prints GPU/CPU).
4. Start it in the background: `bash tools/x3d_render_pc.sh <video> > <video>_render.log 2>&1`. Tell the owner roughly how
   long (frames ÷ the speed of the first finished shot) and that he can leave it running.
5. Watch the log. If it stops with an error, fix the cause and run the same command again (drawn frames are kept).
   If finishing on the PC keeps failing, run it with `FINISH=cloud` and tell the owner to tell the cloud session "the frames are in".
6. When `projects/<video>/out/<video>_final.mp4` exists: look at full-size frames of the hook, each reveal and the last frame,
   read the check results, and give the owner a short "Caught and fixed" list plus where the file is.
   Add a line to `docs/pc_render/STATUS.md` and push it to main.
