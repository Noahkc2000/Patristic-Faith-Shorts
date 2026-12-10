# Production pipeline — Stickman videos (exact steps)

Names: `<name>` = short id of the video (e.g. `lighthouse`). Files: `voiceover/scripts/stick_<name>.txt`,
`src/data/stick_<name>_words.json`, `src/stickman/<Name>Video.tsx`, `public/stickman/<name>/…`, finals `stick_<name>_v<N>.mp4`
in the project root (git-ignored).

1. **Script** (STORY_FORMULA.md) → owner OK. Save only the narration text to `voiceover/scripts/stick_<name>.txt`.
2. **Voice:** `python3 voiceover/make_voiceover.py voiceover/scripts/stick_<name>.txt --voice <channel voice id> --name stick_<name>`
   (or the owner's own ElevenLabs export). Copy to `public/stickman/<name>/voice.mp3`.
3. **Timings:** `python3 tools/stt.py public/stickman/<name>/voice.mp3 src/data/stick_<name>_words.json`;
   tighten pauses `python3 tools/tighten_vo.py …` (keep ≤ 0.4 s gaps except chosen beats); `python3 tools/qa_pacing.py
   src/data/stick_<name>_words.json` (first word ≤ 0.15 s, no dead air).
4. **Mouths** (only if a character quotes their own words): `bash tools/lipsync.sh public/stickman/<name>/voice.mp3
   voiceover/scripts/stick_<name>.txt src/data/stick_<name>_mouth.json` → pass `viseme` only during that quote.
5. **Shot list** (in the chat / a YAML): per shot — words, set + camera angle, characters (pose, expression, look), text
   prop, camera move (push/drift/punch), SFX. One shot per phrase (1.2–2 s), never > 4 s.
6. **Sets:** reuse or build (`SETS.md`); preview → full-size look → final plates → `tools/stick_plates.sh` → anchors JSON.
7. **Build** `src/stickman/<Name>Video.tsx` from `StickSample.tsx`; register in `src/Root.tsx`. Check stills first:
   `node tools/stills.mjs <Comp> out/<newdir> f1,f2,… 0.5` (one per shot) and full-size face/hand crops.
8. **QA** (AUTO-QA 2026-12-10, shared tool: hooks run `tools/qa_all.py` after every render — Stickman mode skips the
   Christian-only checks; `bash tools/render_qa.sh` for background renders; fix FAILs without asking, list them as
   "Caught and fixed" on delivery) before the full render: every shot shows its line · characters' feet on the floor, hands ON surfaces · no prop
   floating · captions never over a face, in the safe zone (not bottom 22 %, right 15 %) · text props readable at phone
   size · expressions match the beat · mouths move only on quotes · nothing static > 4 s · loop ending lands.
   Tools: `python3 tools/qa_video.py out.mp4` (static shots, crossfades), `python3 tools/qa_retention.py final.mp4
   src/data/stick_<name>_words.json` (hook timing, cadence, hidden ending, loop), 2 fps contact sheet.
9. **Render:** `npx remotion render <Comp> out/stick_<name>.mp4 --concurrency=4`.
10. **Audio:** (2026-12-07 owner: NO music; library SFX only; no constant background beds — see LESSONS.md "SOUND RULE") room tone/weather bed only where its source is visible, very low (FilmCow library `public/sfx_lib/filmcow`, never committed) + SFX only for
    visible actions, 12–16 dB under the voice; optional light music bed (cosy piano/pizzicato for kind stories, tension
    strings for clever-trick stories) 18–22 dB under. Model: `tools/sfx_stick_sample.py`.
    Master: `ffmpeg -i out/stick_<name>.mp4 -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:v copy -c:a aac -b:a 192k stick_<name>_v1.mp4`
    (two-pass when possible), then `python3 tools/qa_audio.py stick_<name>_v1.mp4` and print LUFS/TP.
11. **Deliver:** SendUserFile, commit + push to `main`, then title (the hook as a question or a 3–6 word mystery),
    1–2 sentence description + sources line + 3 hashtags (#shorts first), pinned comment with sources + one honest question.

## Thumbnails (channel grid/search only; the feed shows frame 1)
One big character face (expression = the story's emotion) + the key text prop, warm vs cool contrast, ≤ 3 words. Build in
Remotion like the Christian channel's ThumbKit but with Doodle Folk characters and this channel's colours.
