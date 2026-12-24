# Sound upgrade guide — from "good" to "premium" (Christian channel, 2026-12-16)

The viral-polish SoundEngine is the base and stays the default. This guide adds the five things that separate premium
channels' sound from ours, with exact numbers. Everything is OPT-IN per video; old videos render unchanged.
Evidence: GROWTH_RESEARCH.md §F–G. House rules that still win: nothing under the hook sentence but the voice (owner
2026-12-14); no thuds and no sub-bass hits (owner 2026-12-12); one score per video in its own small ensemble (2026-12-11);
hidden ending, 0.25 s micro-fade; −14 LUFS, true peak ≤ −1 dBTP.

## 0. Cheap vs premium — the tells
| Cheap | Premium (what we do now) |
|---|---|
| the same whoosh file on every cut | 4 different recordings in turn, ±1.5 dB (`SoundKit` + `prep_sfx_variants.py`) |
| the whole music track pumps down under every word | the music keeps its body; only the voice band clears (`music_carve.py`) |
| a sound on every cut, pop on every caption | ≤ 30 one-shots/min, pops only for cards that matter (`foleyBudget`) |
| one long prompt for the score, changes land anywhere | a new musical phrase on each act boundary (`make_score_plan.py`) |
| bass hits and "boom" zooms that a phone can't play | energy in 300 Hz–6 kHz, lows only as warmth; mono-safe |
| digital silence holes | room tone under every quiet moment (Silence Rule) |
| a logo sting at the start | a signature hidden in the loop seam and on Scripture cards |

## 1. The level map (dB relative to a −1 dBFS-peak file; the master then sets −14 LUFS)
| Layer | Level | Timing | Where set |
|---|---|---|---|
| Voice | polish chain → −16 LUFS before the master | first word ≤ 0.2 s | `tools/voice_polish.sh` |
| Music bed, clear | −28 dB | 0.3 s fade-in after the hook sentence | `MusicBed base` |
| Music bed under voice, uncarved | −38 dB | attack 0.08 s / release 0.18 s, pauses ≥ 0.3 s swell | `MusicBed duck` (default) |
| Music bed under voice, CARVED | **−34 dB** whole-level + **−7 dB** in 250 Hz–4 kHz | carve attack 0.08 / release 0.25 / bridge 0.3 | `music_carve.py` → `MusicBed duck={-34}` |
| Ambience bed(s) | −28 dB each; ≤ 3 beds, sum ≤ −25 | 0.4 s crossfades at space changes | `SoundEngine/SoundKit ambience` |
| Cut whoosh (variants) | −22 dB ±1.5 | 2 frames before the cut | `cuts` |
| Whip / rapid gesture | −18 dB (−14 cinematic) | 2 frames before the whip | `whips`, `swishes` |
| Pop (label/card) | −20 dB ±1.5 | on the frame the card appears | `pops` |
| Cloth (gesture/turn) | −20 dB ±1.5 | on the gesture | `gestures` |
| **Verse tone (signature)** | **−21 dB** | on the frame the Scripture reference appears; replaces a pop within 3 frames; ≤ 3 a video | `verses` |
| **Loop sting (signature)** | **−19 dB** | strike 3 frames before the LoopWhip's 9 frames (= duration − 12) | `loopSting: true` |
| Riser | −22 dB | ends ON the twist word; ≤ 1 (Christian) | `twists` |
| Room tone | −54 dB (≈ −60 dBFS after master) | fills each Silence-Rule gap | `silences` |
| Silence Rule | music + beds out 0.55 s | right before a pivotal line, ≤ 2 a video | `silences` |
| Master | −14 LUFS integrated, TP ≤ −1 dBTP | two-pass, linear | `tools/master_polish.sh` |

## 2. Clear a pocket for the voice (biggest single upgrade)
Why: speech intelligibility lives at 1–4 kHz and that is also where a phone speaker is loudest; the melody of a score sits
there too. Ducking the whole track 10 dB makes the music "breathe" audibly and leaves almost nothing under the words.
```
python tools/music_carve.py public/sfx_lib/scores/NAME_score_v1.mp3 src/data/NAME_words.json public/sfx/carved/NAME.wav --depth 7
bash tools/prep_music_bed.sh public/sfx/carved/NAME.wav public/sfx/music_NAME.mp3
<MusicBed src={staticFile('sfx/music_NAME.mp3')} fileDb={-20} words={WORDS} duck={-34} />
```
- Depth 6–8 dB (7 default). More than 9 dB starts to hollow the score; less than 5 does little.
- Pass `--offset <s>` when the music starts after the voice (MusicBed `from` ÷ fps).
- With stems (STEM MODE): melody/lead 9–10 dB, pads/other 3 dB, bass 0 dB.
- Check: the tool prints the 1–4 kHz drop under speech (expect ≈ −7 dB) and the 60–200 Hz band (expect ≈ 0 dB).
  Christmas test 2026-12-16: 1–4 kHz −36.0 → −43.0 dB, 60–200 Hz −26.4 → −26.5 dB.

## 3. Variants, not repeats
```
python tools/prep_sfx_variants.py            # whoosh/whip/pop/cloth ×4, chime ×2 → public/sfx/ (git-ignored)
<SoundKit preset="cinematic" cues={{…same cues as SoundEngine…}} />
```
- Never the same file twice in a row (tested: 20 cuts, 0 back-to-back repeats), seeded ±1.5 dB, deterministic renders.
- Signatures are NOT varied (identity sounds must stay identical to be recognised).
- The kit logs `[SoundKit]` warnings in the render log: busy foley, dropped thuds, missing files. Read them.

## 4. Music that follows the acts (sync points)
```
python tools/make_score_plan.py NAME --palette "<the video's own ensemble>" --acts "build=<phrase>,rehook=<phrase>,answer=<phrase>,turn=<phrase>,payoff=<phrase>"
# read/edit public/sfx_lib/scores/NAME_plan.json (free), then:
python tools/make_score_plan.py NAME --compose --variants 2
```
- Act shapes: hook = sparse, one held note + soft pulse · build = warmer, theme begins · RE-HOOK = sudden thinning, the
  pulse stops (contrast makes the re-hook land without any whoosh) · answer = the full theme · turn = darker, lower ·
  payoff = rising, UNRESOLVED, same key/texture as the opening (loop).
- 2026-12-24 (audit W2): the answer to the opening question is the LAST line, so it is the `payoff` act. `answer=` is only the
  tool's name for a section: give it the phrase of the last SMALL answer paid on the way.
- Chunks < 3 s are folded into the previous act. Score = video + 3 s so the model's tail falls after the cut.
- Fallback: `make_score.py` (one prompt) stays the default when a plan sounds worse — always A/B two variants by ear.

## 5. The Lampstand signature (brand without a logo)
```
python tools/make_sting.py [--root D] → 3 candidate sets in public/sfx/signature/ → listen → python tools/make_sting.py --install N
```
- `sig-verse` (two warm mallet-glass notes a fifth apart, D5→A5 default, energy in the phone band) on Scripture cards;
  `sting-loop` (match strike + flame) at the loop seam; `sting-full` for the trailer, long-form chapter cards, Posts clips.
- Rules: the SAME files on every video (recognition needs an identical timbre); retune only with `--root` when a score's
  key clashes (pick the score's key note); never at the start of a Short; ≤ 3 verse tones per video.
- Keep the chosen set in `../afa-sfx-private/christian/signature/` (both accounts use the same sound). Never commit it.

## 6. Phone translation (check every master)
- Effects' useful energy 300 Hz–6 kHz; foley is high-passed at 150 Hz already; nothing important below 150 Hz.
- Mono check: `ffmpeg -i final.mp4 -af "pan=mono|c0=0.5*c0+0.5*c1,ebur128" -f null -` vs the stereo loudness — a drop
  > 1.5 dB means something cancels in mono (wide synth pads, phase-flipped layers): fix before upload.
- Listen 3 ways: phone speaker at ~30 % volume (reality), cheap earbuds, headphones. First 3 s, each act change, the last 3 s
  and the loop seam ×3.

## 7. Silence and contrast
- One deliberate drop-out per video (Silence Rule, 0.55 s) before the line that matters most; a second only if the video
  has a real second turn. Quiet before the moment, not after.
- Fewer layers at the payoff: under the last line keep voice + one bed + the score; the loop sting arrives after the words.
- Never open with silence (no breath, no pause) — the hook needs the voice by 0.2 s.

## 8. Voice
- `tools/voice_polish.sh` (HPF 75 Hz, −2 dB at 250 Hz, +2 dB at 3.3 kHz, +1.5 dB shelf > 9.5 kHz, 2:1 compression, de-ess,
  two-pass linear loudness to −16 LUFS). A broad presence boost of ≤ 2 dB is the narration norm; de-ess the 5–10 kHz band.
- Edits only in measured silence (`viral-polish/references/VOICE_EDITING.md`); never time-stretch the narrator.

## 9. Adoption checklist (per video)
1. Voice polished and edited → word timings.
2. Score: `make_score_plan.py` (or `make_score.py`) → A/B → `music_carve.py` → `prep_music_bed.sh`.
3. `<SoundKit preset="cinematic">` with cuts, pops, verses, loopSting, ambience, silences; `<MusicBed duck={-34}>`.
4. Render → read `[SoundKit]` warnings → `master_polish.sh` → mono check → phone-speaker listen.
5. Log in the video's notes: carve depth, signature set, any warnings left and why.
