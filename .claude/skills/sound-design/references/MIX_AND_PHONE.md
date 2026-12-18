# Mix and the phone speaker

Most viewers hear a Short through a phone speaker. Phone speakers roll off below about 300–500 Hz, peak around 3–9 kHz and are often mono (Audiokinetic phone measurements; Sound On Sound "Mixing for mobile"). Consonants, which carry what the words MEAN, live at 1–4 kHz (DPA; IOA / Peter Mapp). So the danger zone is clear: anything in the world that is loud at 1–4 kHz while Marcus speaks.

## Level map (LU relative to the narrator at −16 LUFS; master to −14)
| Layer | Under speech | In a pause ≥ 0.5 s | Evidence |
|---|---|---|---|
| Room-tone floor | −38 | −38 | never digital silence |
| Place bed | −19 | −13 | ambience ≥ 15 LU under commentary (Torcoli et al. 2019; non-experts want about 4 LU more) |
| Walla (crowd) | slot −4, minus up to 3 dB when the crowd is far (busy ≈ −23…−26, sparse ≈ −27…−30; a group at 3 m ≈ −19) | +6 | voice-on-voice masks the most (measured: it hid "him.") |
| Near spot (feet at 2 m) | −14 at refM | same | foley sits under the voice but is felt |
| Far spot | by distance | same | |
| Story score (if any) | per channel-growth / `music_carve.py` | | music ≥ 10 LU under speech |

**Silence Rule:** 0.55 s before a pivotal line the whole world dips (to the floor) and comes back after it.

## Dynamic voice pocket (`sound_premix.py --voice`)
- A sidechain dynamic EQ (the idea behind "Trackspacer"-type tools): it keeps the world's 1–4 kHz band at least 14 dB under the voice's own 1–4 kHz level, cutting by up to 12 dB.
- Timing: 10 ms attack, 120 ms hold, 150 ms release. Outside speech the world is untouched, so the place stays full in pauses.
- On LivingWorldTest it lifted the worst word from 0.6 dB to 10.6 dB clear.
- Settings: `--pocket-margin 14 --pocket-max 12`.
- Beds also carry a static notch: 2.2 kHz −3 dB, or 2.8 kHz −5/−6 dB for bird beds (`_pocket` in sfx_world_picks.json).

## The phone check (`tools/qa_phone_mix.py final.wav <prefix> --words words.json --png plot.png`)
- **Model:** a 280 Hz 4th-order high-pass, +4 dB bell at 3.2 kHz, LPF 12 kHz, mono.
- **Stems:** it needs the stems from `sound_mix_master.py` (`out/<prefix>_stem_vo.wav` etc.).

| Check | PASS | WARN | Fix when it fails |
|---|---|---|---|
| 1. voice over world while speaking (median) | ≥ 15 dB | ≥ 10 dB | lower the beds / walla; is a storm or crowd bed too hot? |
| 2. loudest world 50 ms vs the voice's p95 | ≥ 6 dB under | | find the spot at that second (fx list); lower its `rel` or move it into a pause |
| 3. each word's consonant peaks (1–4 kHz, ±60 ms) over the world | ≥ 12 dB | ≥ 6 dB | voice pocket on; lower walla; move the call; ask whether the WORD itself is too soft (re-voice; never stretch) |
| 4. mono fold-down loss | ≤ 3 dB | | a stereo-wide bed with phase problems: use the mono sum or another file |
| 5. share of the world below 280 Hz | info | | a big share = wasted loudness the phone deletes; high-pass harder |

LOOK at the plot. The blue line (world) should sit 15–25 dB under the black line (voice) and rise only in the gaps.

## Other checks
- `python tools/qa_audio.py final.wav <prefix>`: digital silence, effects vs voice, < 120 Hz, tones, LUFS/TP.
- **Spectrogram:** `ffmpeg -i world.wav -lavfi "showspectrumpic=s=1600x600:legend=1:scale=log:fscale=log:stop=16000" spec.png`. Look for:
  - almost nothing below 90 Hz (we measured 0.2 % of the energy)
  - a darker 1–3 kHz band under speech (the pocket)
  - no constant whistle lines
- **Per layer:** the stems in `--stems` (bed / walla / spot / reverb). Measure the LUFS per scene. A busy market measured beds −45, walla −42, spots −52 and reverb −55 LUFS with the voice at −16.
- **Ears:** headphones AND the phone speaker on the first 7 s, every place change and every WARN word.

## Remotion notes
- `<Audio volume>` is rounded to about 1/97 steps; anything under about −46 dB plays as silence. Our world files are normalised to −20 LUFS and `SoundScene` adds the offset, so quiet cues stay above that line.
- `SoundScene` has no pan, filter or reverb. For finals, use the premix (its loudness matched SoundScene within 0.1 LU). Remotion is for previews and drafts.
- `trimBefore` (not the deprecated `startFrom`) must stay inside the file. Bed offsets are ≤ 3 s, and the shortest bed is 6.8 s.
