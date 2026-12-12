# TEXT AND SOUND

## 1. On-screen text (our own style — not the reference's)
- **Hook headline** (frame 0 → first cut): two stacked blocks at y 10–24 %: FACT in warm cream `#F3E6CC`, TWIST in honey
  `#E0A43A`, a rounded heavy display font (e.g. "Baloo 2 ExtraBold" or "Fredoka Bold"), dark umber outline + soft shadow,
  ≤ 11 words total. Use `<HookHeadline>` (src/engine/HookHeadline.tsx) with Jobs colours/font passed as options.
- **Captions**: 1–3 words, ALL in sentence case, bold rounded font ~84–96 px, cream with a 7 px umber outline, the KEY word
  in honey; hard swap + a 3-frame pop; y 62–72 % (`CAPTION_LOCK`), never on a face; exact to the voice.
  Emphasis device (ours): the key word gets a hand-drawn underline swoosh that draws on in 4 f (2–3 per Short).
- **Counters** (Day 1 → Day 1,001; sacks; coins): big numerals at the top, ticking with a small click; the fatal number turns
  barn-red `#9C2F23`.
- **Concept label**: one per Short max, a stamp-style label ("THE PREPARED-BUT-INVISIBLE PROBLEM") that stamps on with a thud.
- **UI inserts**: our own clean phone/chat cards (rounded, mint accents), 1-second readable.
- **Comment prompt** (optional, last 1 s): a tiny question under the callback ("Who's the donkey in your house?").

## 2. Voice
Not chosen yet — ask the owner once (his own recorded voice, his PVC clone, or an ElevenLabs narrator he picks) and save
the choice here. Style: warm, slightly dry storyteller, 145–165 wpm, short sentences, a real pause only before the turn
and the callback. AI voice → tick "Altered or synthetic content" on upload.

## 3. Sound design (shared `SoundEngine`, Jobs levels)
- **Music bed**: a gentle, curious storybook score (pizzicato, felt piano, light woodwinds, soft percussion), composed per
  Short (`tools/make_score.py … --prompt-file jobs_channel/<video>/score_prompt.txt`): curious → tense at the turn → one
  bar of near-silence before the callback → loop-able end. Bed −24 dB under the voice, ducking to −32 dB under speech,
  swelling in pauses.
- **Foley on every visible action**: hooves/footsteps by surface, bells, sacks, cloth, doors, tools, page/paper, UI taps.
  −16…−22 dB, real recordings first (FilmCow library, `docs/SFX_LIBRARY.md`), 10–30 ms fades.
- **Accents**: a soft whoosh 2 f before whip pans, a pop for labels/UI cards, a counter click, a low thud only for heavy
  impacts (falls, gates). One riser max, into the turn.
- **Ambience** per place (farm birds, night crickets, office hum) under everything — never digital silence.
- Master: −14 LUFS integrated, true peak ≤ −1 dBTP (`bash tools/master_polish.sh render.mp4 final.mp4 <video>`).
