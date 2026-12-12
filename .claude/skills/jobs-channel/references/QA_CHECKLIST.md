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
