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

## 2026-12-06 — channel branding ("Told by Noah")
- FACES: the owner found the lifted lower eyelids (`proud`, `happy`) funny but also "up to no good". For the host and any
  friendly moment use the new faces with NO lifted lower lids: `warm` (default friendly), `storyteller` (brows up,
  "listen to this"), `beam` (open grin), `content` (calm, cosy). Keep `proud`/`smug` for characters who ARE smug.
- 3D CHAIR + 2D CHARACTER: render the chair in Blender (CC0 Poly Haven model, `blender_scripts/stickman_noah_chair.py`) as a
  bg plate + a near-armrest fg plate (holdout planes at the arm's inner face and behind the sitter's back) + a JSON of
  projected anchors (hips, knees, feet, armrest top, px per metre). Stack: bg → `<Stick layer="body" noLegs>` → legs drawn
  to the projected knee/foot points → props in the lap → fg plate → `<Stick layer="arms">`. Scale: 1 rig unit ≈ 3.1 mm.
- Poly Haven needs `api.polyhaven.com` + `dl.polyhaven.org` in the environment's allowed hosts (added 2026-12-06).
  Downloads go to the git-ignored `assets/models/` and `assets/hdris/`.
- Banner tagline: "True stories that sound made up." (true: every story is real and fact-checked; it says what the channel
  is and makes people curious). Plain flat warm background (`TBNBannerFlat`), no border.
- HOLDING A BOOK (owner: "the arms need to be holding the book more realistically… just a tad"): an arm never cuts across
  the open pages. Book on the lap: the arm hangs relaxed down the side of the torso and the hand wraps the book's OUTER edge
  (fingers behind, thumb on the page) — draw that arm BEFORE the book (`<Stick layer="arms" armSides={[side]}
  handOff={[side]} elbows={{…}}>`), then the book, then the hand (`Mitten` shape `hold`) over the edge. Book held up with
  the cover to the viewer: hands wrap the lower side edges; a big book hides the arms, as in real life. Keep props real
  size (an open hardcover ≈ 45 cm ≈ 145 rig units wide) — an oversized book is what forces arms to reach across it.
  New rig options: `armSides` (draw only these arms), `handOff` (skip a mitten), `elbows` (place the elbow yourself; the
  forearm may then look shorter, as when it points toward the camera).
- A raised mug ("cheers") goes out to the SIDE at shoulder height, clear of the face (elbow down and out, forearm up).
- SVG `<image>` is NOT waited for by Remotion: one still rendered without its chair. Preload + decode the images with
  `delayRender`/`continueRender` first (`usePlates` in `src/stickman/BrandV3.tsx`), or use Remotion's `<Img>`.
