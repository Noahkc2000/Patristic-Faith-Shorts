# Stickman videos — lessons learned (newest at the bottom; add every owner correction with its date)

## 2026-12-06 — building the skill and the first sample
- The owner's rule: study the reference channels, but **never copy their characters' faces**. Our "Doodle Folk" design
  (skin-tone heads, white eyes with pupils + lids, brows, nose, ears, mittens, coloured shoes) is the house style.
- Rubber-hose arms bow outward like "( )" if the hand target is too close to the shoulder: idle hand targets must be almost
  a full arm-length below the shoulder (`[±16, 171]`), raised hands must go OUT to the side (`[±112, −132]`), never
  straight up over the head (they cross the face).
- A hair puff/bun must overlap the head top; a gap makes it read as a floating ball.
- A full beard needs a skin opening around the mouth, or the mouth disappears on dark beards.
- Pale brows (white/grey) vanish on light skin → automatic ink edge.
- For sheets/close-ups, place heads with `stickMetrics(look).headY`, never by eye (kids are shorter).
- Blender plates: the first preview had an empty ceiling area and the world colour showing above the walls → always build
  a ceiling and a 3 m wall; aim the wide camera slightly down so the top third is wall + clock + lamp, not ceiling.
- `world_to_camera_view` returns the frame centre for every point until `bpy.context.view_layer.update()` runs after
  setting the camera — always update before computing anchors.
- Holdout foreground pass gives exact occlusion (a chair post in front of the table edge correctly cuts the table).
- Narration never moves a character's mouth (the reference does the same); only quoted dialogue gets visemes.
- SEATED BEHIND A TABLE: rubber-hose arms reaching a table top that sits at chest height bow out into chicken wings or a
  "( )" shape, and hands on the front edge look like they hang over it. Default = hands resting in the LAP behind the
  table (arms hang straight down, the table top hides the forearms); raise the seat (`sit` ≈ 0.56 m) so the table meets
  the belly. Hands go ON the table only for a real action (pick up the phone, slide a paper) — then lean the body forward
  and check the arm shape at full size.
- A phone/prop on the table sits clear of the head silhouette (≥ 40 px gap); text on it ≥ 40 px at 1080 wide.
- Plates: Cycles at 64 samples on the cloud CPU ≈ 5.5 min per background and ≈ 30 s–1 min per holdout foreground pass.
- Disk: every `remotion render/still` leaves a 1–2.6 GB `/tmp/remotion-webpack-bundle-*`; delete them after renders
  (`rm -rf /tmp/remotion-webpack-bundle-*`) or the disk fills up.
- Sample audio: `tools/qa_audio.py` expects the Christian channel's stems; for Stickman finals measure with
  `ffmpeg -i final.mp4 -af ebur128=peak=true -f null -` (target −14 LUFS, peak ≤ −1.5 dB).

## 2026-12-06 — script style
- The owner gave the storytelling brief: 100 % true stories told like a thriller / dark comedy, a 3-second pattern
  interrupt, a change every 2–4 s, kinetic text for mute viewers, a loop ending and an honest comment question (never
  "like and subscribe"), and nothing copied from any creator. It lives in `.claude/skills/original-shorts-storyteller/`.
