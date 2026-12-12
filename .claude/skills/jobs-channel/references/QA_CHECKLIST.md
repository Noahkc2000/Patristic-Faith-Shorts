# QA CHECKLIST — every Jobs-channel draft and final

## Automated (run them all)
- Script before recording: `python3 tools/qa_script.py script.txt --answer "<twist>"` (≥ 85, no FAIL).
- Voice: `python3 tools/qa_pacing.py src/data/<video>_words.json` (first word ≤ 0.3 s, no dead air > 0.45 s except the one
  before the callback, 145–165 wpm).
- Render: `bash tools/render_qa.sh <Comp> out/<video>.mp4` → `tools/qa_all.py` (motion, frames, static/crossfade, first 2 s,
  UI zones, shots, retention).
- Final: `python3 tools/qa_all.py /home/user/<video>_vN.mp4 --final --scenes src/jobs/<video>/Scenes.tsx`
  (adds loudness: −14 LUFS ±1, TP ≤ −1 dBTP).

## By eye (full-size stills + 2-fps sheet + one real-time watch)
- **Puppet-seam check (CHARACTER_BIBLE §1b)** — crop 2–3× on every shoulder, wrist, hip, knee, neck, tail root and paw in
  a rest frame AND a gesture frame: no line where one part JOINS another; creases show only on bent joints; no skin
  peeking over a short-sleeve cap; no bump above the shoulder line; cuffs are thin hems (never gauntlets / bow-ties);
  markings (stockings, patches) have no outline; no thin dark band running down a thin limb.
- **Every view of every character** — front, 3/4, side AND back: the hairstyle still reads from behind (a bun is ON the
  back of the head, pigtails are hair not ears), nothing vanishes or pokes through on a turn.
- **Gesture reads as the word** — a shrug from the front = elbows OUT in a V (`elbow: 1` on ArmT), forearms up/out, palms
  up at chest height, shoulders raised; a "ta-da" (straight arms out) is a different gesture.
- **Stops and starts ease** — at every walk stop/start, look at a 5-frame strip: arm swing, hip bob and sway fade over ~6–10 f (`× (1 − settle)`), never vanish in one frame (qa_motion M1/M4 catch it as a pop).
Story: hook headline true to the ending · every line has its picture · twist reads on mute · mirror examples concrete ·
callback is the last line and loops into frame 0.
Motion (CRISP_MOTION §0 ban list): no floaty drift · no linear moves · feet/hooves planted · no twinning · no 1-frame snaps
(except the deliberate 2-f pop) · no jitter · no rubber limbs · mouths only on the speaker, real phonemes · faces act every
2 s · holds breathe and blink · eyes lead turns · loads look heavy · hanging things swing from their holder · overlap.
Picture: our own character designs (never a reference-channel look) · contact shadows · one key light + rim · depth layers
+ a living element · focal character strongest contrast · nothing important in the bottom 22 % / right 15 % · captions
off faces · text readable at phone size · UI inserts readable in 1 s.
All ages: no blood, gore, suffering bodies; danger implied; no mocking real groups.
Sound: foley on every visible action · music ducks under the voice · no digital silence · no effect louder than the voice.

## Deliver
`/home/user/<video>_vN.mp4` via SendUserFile · "Caught and fixed" list · title + description + pinned question ·
log `jobs_channel/opener_log.md` + `jobs_channel/video_log.md` · commit + push to main.
