# Task 31: the narrator's performance (2026-12-20)

**In one line:** every script now gets a sheet that says how each line should be read, several takes can be scored line
by line from what was really heard, and there is one pronunciation list. No new recording was made in this task: the
tools were run on voiceovers we already have.

## 1. What was wrong

- A script went to the voice model as plain text. Nothing said which word carries a line, where the one pause goes, or
  which lines are quick and which are slow. So the read was even all the way through, and the middle sagged.
- One take was recorded and used. A voice model never reads a script the same way twice, and no take is the best on
  every line.
- A rushed or glitchy line was found only when the owner heard it in the finished video (Moral v4).
- Respellings for hard names lived inside one tool (two names).

## 2. What the documentation says (looked up 2026-12-20)

About the model in use (Eleven v4):

| What controls delivery | What the pages say | What we do |
|---|---|---|
| Pauses | v4 does not read SSML break tags. Pauses come from punctuation, the shape of the text, an ellipsis (slows a line), or a tag in square brackets such as `[pause]`. | The sheet writes the ONE planned pause as `...` (already proven on our voice) or as `[pause]` with `--tags`. |
| Tags | A tag can be read aloud when the model does not take it as a direction. | Every take is checked against the script, so a tag that was spoken shows up as extra words. |
| Stability | Low = more range and more randomness (it can speed up); high = even, can be flat. Outputs differ every time; make several takes. | Three takes or more, then the picker. |
| Emotion | One emotion to a phrase; mixed directions make it worse. | The sheet gives ONE note a line. |
| Speed | The official page lists a speed setting (0.7 to 1.2); a third-party guide says v4 has no speed control. **Not settled.** | We do not rely on it. Pace comes from the text and from choosing takes. Never a time-stretch. |
| Pronunciation | A third-party guide says v4 reads IPA between slashes. **Not checked on our voice.** | Respellings that the owner has heard stay the only thing we send. |

Narration practice (from what I know of voice direction, not looked up): stress is length and pitch, not loudness; one
stressed idea a line; the reader speaks to one person; the pause belongs BEFORE the line that matters; the last line
is the slowest and stops clean.

## 3. What our own voiceovers measure

Six finished voiceovers (Joseph, Forgive, Goliath, Christmas, Santa, Hell):

- overall 143 to 166 words a minute (pauses included);
- inside a sentence the middle value is **11.6 letters a second** (10.5 to 14.0). Letters are used, not words,
  because "God" and "spiritually" are both one word;
- the pause between sentences is 0.24 to 0.48 s.

The sheet's timing built on these numbers lands within 8 % of the real length (Joseph 40.4 s against 41.1; Goliath
52.3 against 49.7 for the shorter final script).

## 4. What was built

### 4.1 The performance sheet: `tools/voice_sheet.py`

`python tools/voice_sheet.py voiceover/scripts/<name>.txt --name <video> [--pause-before "first words"] [--stress word ...] [--tags]`
writes `docs/<video>/performance_sheet.md` (for reading) and `.json` (for the picker). For every line:

| Column | What it is |
|---|---|
| Role | hook, set-up, turn, question, quote, beat (three words or fewer), payoff |
| Pace | quick (hook), even, a touch slow (turn, quote), slow (beat, payoff), and about how many seconds the line takes |
| Stress | one or two words: the last content word, or a contrast word (not, never, first, only, already), or a number. `--stress` gives your own |
| Before it | the ordinary gap, or THE PAUSE (one a video, before the last line unless you move it) |
| How | one plain note |

It also lists the words to watch, prints the text to send, and reports faults for reading: over 55 s, a hook line
over 15 words, a line over 22 words, too many slow beats. It never changes the script file.

### 4.2 The take picker: `tools/take_picker.py`

`python tools/take_picker.py docs/<video>/performance_sheet.json --takes <take>_words.json ... [--audio <take>.mp3 ...]`
writes `docs/<video>/takes.md`. For each line in each take:

| Check | Flag |
|---|---|
| letters a second against the take's own usual pace: 1.30 times or more | RUSHED |
| 0.68 times or less | DRAGS |
| a word of the script not heard, or extra words heard | WORDS (the words are named; watch-list words by name) |
| a stop of 0.45 s inside a phrase with no comma, colon or ellipsis | STALL |
| under 0.10 s between two lines | RUN-ON |
| the planned pause outside 0.40 to 0.90 s | NO PAUSE / DEAD AIR |
| any other gap over 0.60 s | DEAD AIR (fixed by the pause-tightening tool) |
| a word 3 times longer than usual for its letters, or a long word 3 times shorter; with audio, 130 ms of silence with sound on both sides inside one word | GLITCH |

The base take is the one with the most clean lines. A line comes from another take only when that take is 12 points
better and clean. The edit is printed with the splice rules. The verdict fails when a line has no clean take.
Each take also gets a LISTEN FIRST list: its four quickest lines, flagged or not.

### 4.3 The pronunciation list: `voiceover/pronunciations.json`

34 names. Two are marked proven (Nyssa, Cyril: the owner has heard them) and are sent as respellings by
`make_voiceover.py`. The other 32 are watch words with a guide for the ear (Chrysostom, Athanasius, Nicaea,
Capernaum, Caiaphas ...). They are NOT sent as respellings, because nobody has heard what the voice does with them.

### 4.4 Splice rules (unchanged, now printed with every edit)

Cut only inside silence of 0.18 s or more on both sides; 60 ms before the first sound, 100 ms after the last; an
equal-power crossfade of 20 to 30 ms; the clip and its neighbours within 1.5 LU; check the words again after the
edit; never a time-stretch. The tool is still `tools/voice_edit_clean.py`.

### 4.5 Self-test: `python tools/qa_voice_tools.py` (28 checks)

Takes are built from a sheet, one fault is planted at a time, and the picker must find it on the right line only.

## 5. Results

- Self-test: **PASS, 28 checks.**
- **Goliath, six real takes** (`docs/goliath/takes.md`): the takes score 95.2, 95.0, 94.8, 92.8, 91.9, 91.4. Take c is
  the best and is clean on all 16 lines; no line is 12 points better anywhere else, so the advice is "use take c
  whole". Take d has one line at 1.31 times its pace. Takes e and f do not have "Bronze leg guards" (a later script).
  In four takes there is over a second of nothing after the first line. Every take has almost no pause before the
  last line. Verdict: PASS, no rushed or glitchy line.
- **Moral v4, the one rushed sentence the owner ever heard**: the picker's pace check does NOT flag it. That
  sentence was read at 1.10 times the take's usual pace, and three other lines in the same take were quicker.
  It does appear second on the LISTEN FIRST list, and it is gone from that list in the fixed version.
- **Bury** (`docs/bury/performance_sheet.md`): 15 lines, about 54 s at these paces, the pause before the last line.
  That is 2 s longer than the animatic's estimate and 1 s inside the limit.

## 6. Rules learned

1. Measure pace in letters a second inside the line, pauses taken out. Words a minute swings from 104 to 259 between
   lines of the same read.
2. The timing of a word often includes the quiet after it. My first run called every sentence end a drop-out and
   every short "that" a swallowed word (two clean lines out of sixteen). A drop-out needs sound on both sides for
   80 ms inside the same word and must be longer than the closure of a "t" or a "k".
3. Measure pauses in the sound when the audio is there. Two timings 0.02 s apart can be a real half-second pause.
4. Speech-to-text writes "Saint" as "St.": compare meanings, or a correct read is marked as a missing word.
5. A number cannot stand in for the ear. The quickest lines are always listed for listening.
6. A script written as one paragraph must be split into sentences before it can have a sheet.

## 7. Honest limits

1. **"Done when" is half met.** The picker flags no rushed or glitchy line on a real script (Goliath), but that
   script was recorded BEFORE the sheet existed. No script has been recorded WITH a sheet yet. Bury is the first.
2. The pace check would not have caught the one real glitch we know of. "Rushed" to the ear was not a matter of
   speed that word timings can see. The picker catches gross faults (a line 30 % too fast, a missing word, a stall, a
   missing pause); the fine judgement is the owner's.
3. Stress is guessed by rule. It is right for plain lines and wrong for some (in "Me first. Then You." it picks
   "first" and misses "You"). Read the sheet and correct it with `--stress`.
4. The tools cannot hear tone, warmth, breath noise or a metallic sound. Nothing here measures them.
5. Clarity needs timings made by speech-to-text from the audio. Timings that come from the generator repeat the
   script, so a misread word cannot show; the picker says when that is likely.
6. The 32 watch words are guides, not tested respellings.
7. Whether `[pause]`, IPA between slashes or the speed setting work on our voice in v4 is not known. The pages
   disagree about speed. One short test recording by the owner would settle each.
8. The picker prints the splice commands; it does not make the edit. A splice still has to be listened to.
