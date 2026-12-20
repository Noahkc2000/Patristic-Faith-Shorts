# Clean voice editing — no clipped words, no skips, no pumping (owner 2026-12-16, both channels)

Learned on the Christmas v1 review. The owner heard "slight gaps and skips or glitches", words "nearly combining", the
script "skipping ahead", and a hook→"Saturnalia" transition that "cuts off the words before it". All of these came from our
EDIT, not from the ElevenLabs take; the raw take said every word correctly.

## What caused each glitch
| What the owner heard | Real cause | Rule now |
|---|---|---|
| a word's tail clipped, words running together | pauses were shortened to 0.32 s at times taken from speech-to-text word ends, which are often 50–150 ms early, so the cut landed in the last sound of the word | cut ONLY inside silence MEASURED from the audio energy (floor −45 dB), at the middle of that silence, with a 0.10 s guard on both sides and a 15 ms equal-power crossfade |
| "skipping ahead" | the pause before a new idea (after the hook line, before a re-hook) was cut as short as the pauses inside a list | keep ≥ 0.5–0.62 s after the hook line, after a question and before a turn (`--keep-after WORD SEC`); default cap 0.46–0.48 s, never 0.32 s on narration with breaths |
| level pumping, breaths jumping up | one-pass `loudnorm` runs as a dynamic compressor | two-pass `loudnorm … linear=true` in `tools/voice_polish.sh` (measure, then one linear gain) |
| the transition into "Saturnalia" too quick, words cut off | the first CUT (and the end of the hook headline) fell in the middle of the word "pagans" | never cut a shot in the middle of a word: the first cut waits for the hook line AND its pause (`CUT2 = T.<first word of line 2> − 0.35`) |
| one sentence sounds rushed | ElevenLabs read it at 15 letters/s against a 12.3 average | re-voice ONLY that sentence (same voice/model, `previous_text` + `next_text`, 4–6 seeds), keep one ≤ ~13.5 l/s with a correct transcript, set it into the take's own silence at the same level (`--replace`) |

## The tool
`python tools/voice_edit_clean.py take.mp3 take_words.json out.wav out_words.json --cap 0.46 --keep-after "pagans." 0.62
 --replace START END fix.mp3 fix_words.json`
- Prints every pause it shortened (before → after) and the total removed. Never time-stretches (owner rule: stretched voice
  "sounds like in a garage").
- After the edit: re-time the words FROM THE EDITED AUDIO (`tools/stt_local.py out.wav words.json --script script.txt`);
  never shift old timings by arithmetic. ElevenLabs' own alignment runs ≈ 0.3 s late: never use it for captions or cuts.
- Then `bash tools/voice_polish.sh` (EQ, gentle compression, de-ess, two-pass linear loudness) → `qa_pacing.py`.

## Listening check (by ear, every join)
1. Play 1 s either side of every shortened pause and every replaced line. No clipped consonant, no click, no breath cut in
   half, room tone continuous.
2. Speech-to-text the edited file and diff it with the script: every word present, in order.
3. Letters per second per sentence: no sentence > ~13.5 l/s or ≥ 20 % above the take's average.
4. Gaps left over 0.45 s are fine when they are real breaths (gap level −24 to −40 dB); dead digital silence never.

## Before the edit: plan the read and choose the takes (Ultra T31, 2026-12-20)

1. `python tools/voice_sheet.py voiceover/scripts/<name>.txt --name <video>` → `docs/<video>/performance_sheet.md`
   (role, pace, stressed words, the ONE planned pause, words to watch, the text to send). Correct the stress column
   with `--stress` where the rule guessed wrong.
2. Record three takes or more. `tools/stt.py` on each.
3. `python tools/take_picker.py docs/<video>/performance_sheet.json --takes ... --audio ...` → `docs/<video>/takes.md`:
   the base take, the lines to take from other takes, every flag, and LISTEN FIRST (the quickest lines).
4. Listen to the LISTEN FIRST lines. The numbers find gross faults; the one rushed line the owner ever heard measured
   only 1.10 times its take's pace.
5. Then edit as above: cuts inside measured silence, never a time-stretch.
Names: `voiceover/pronunciations.json` (only proven respellings are sent). Guide: docs/research/ULTRA_2026-12/31_NARRATOR.md.

