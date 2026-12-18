# Mastery 5 of 7 — Sound that puts the viewer IN the place (2026-12-18)

Owner's ask: "Get all additional sounds or as many as you can and also perfect the sounds for my videos and learn online
through hard research on how to professionally add sounds and what to do with them at the appropriate times especially for
a christian channel … whatever makes the viewer feel more engaged, entertained, and present."

This file covers what we downloaded (and under which licence), what the research says (with sources), the doctrine we took
from it, what was built, and how it was checked. Everything new is OPT-IN. `SoundEngine` / `SoundKit` were not touched, so
every old video sounds exactly as before (section 6).

Rules for every video: `.claude/skills/sound-design/SKILL.md` and its references (DOCTRINE_CHRISTIAN, LAYERING_AND_PERSPECTIVE,
PLACE_SOUNDSCAPES, MIX_AND_PHONE, LIBRARY). Code: `src/engine/sound/` (new folder). QA comp: `SoundPlannerTest`.

---

## 1. Sounds downloaded (≈ 0.87 GB, all legal for commercial YouTube use)

| Folder (`C:\Users\user\SFX_Library\`) | Size | Licence | Notes |
|---|---|---|---|
| `CC0_lavender/` | 146 MB (81 MB of audio + git) | CC0 | github.com/lavenderdotpet/CC0-Public-Domain-Sounds (a gathering of CC0 packs: Kenney, OpenGameArt CC0, etc.) |
| `Mixkit/` | 552 MB, 90 flac | Mixkit Sound Effects Free License: commercial use OK, no credit; never resell the files alone (mixkit.co/license/#sfxFree) | Ambiences + animals. The CDN began resetting connections part way, so we stopped (we did not try to get round it). |
| `Commons_PD/` | 171 MB | Public domain / CC0 (Wikimedia Commons, per-file licence checked through the API) | Animals, water, bells, crowds, NPS field recordings. Commons answered 429 (too many requests), so we stopped. Mislabelled files and music were deleted. |
| `Commons_CCBY/` | 0.5 MB | CC BY: **credit needed** (sfx_find prints the CREDIT line) | Only a few files are left after we removed a mislabelled one. |

- Each folder has a `LICENCE_NOTE.txt`, and there is a `README_LICENCES.md` at the top. `LICENSES.md` in the repo has a "SOUND MASTERY" block.
- Also indexed (already on this PC): `public/sfx_lib/` (FilmCow), `../afa-sfx-private/library` (Sonniss GDC bundles the owner downloaded; **private use only**: never share them or feed them to AI) and `public/sfx/`.
- **NOT used:**
  - BBC RemArc: non-commercial.
  - archive.org "sound effects" dumps: unclear rights / ripped.
  - BigSoundBank: CC0, but its robots.txt / ai.txt ask agents not to fetch, so the owner can download those by hand.
  - Any NC or SA licence.
- **Index:** `python tools/sfx_index.py` measured every file (length, rate, channels, LUFS, peak, loudest 400 ms) and tagged it (UCS codes + synonyms + manifests + a MODERN flag for cars, phones and engines). Results: **5,072 files, 6.5 h, 4,366 period-safe, 262 usable beds.** Outputs: `docs/SFX_INDEX.json` / `.md`.
- **Search:** `python tools/sfx_find.py "donkey bray" --lic cc0 mixkit` (add `--json` for scripts).
- **Prepared picks:** `tools/sfx_world_picks.json` → `python tools/sfx_prep_world.py` writes 143 cleaned files in 50 slots to `public/sfx_lib/world/` (git-ignored, 337 MB).
  - Beds: looped, high-passed at 90 Hz, a voice pocket notch (2.2 kHz −3 dB; −5/−6 dB at 2.8 kHz for bird beds), −20 LUFS.
  - Spots: trimmed, −20 LUFS by their loudest 400 ms, plus a `-far` twin (LPF 3.5 kHz + a short room).
- **Still missing (planner skips them and reports them):** swift, lark, raven, kite, wing flaps, horse hooves, goat, human gasp, army camp. Where to get each one legally: LIBRARY.md.

## 2. Research (sources)

**Clarity and density**
- Walter Murch, *Dense Clarity – Clear Density* (Transom Review 5): the "law of two-and-a-half". Only about 2½ things of one kind can be followed at once. Spread the sound across the encoded ↔ embodied spectrum (speech ↔ music, with effects in between). https://rompus-public.pages.dev/portfolio/dense_clarity_by_walter_murch.pdf · https://webofstories.com/play/56543
- Murch, worldizing (re-recording sound in a real space so it carries that space): https://filmsound.org/terminology/worldizing.htm · https://designingsound.org/2009/10/07/walter-murch-special-the-concept-of-worldizing/ · https://www.lucasfilm.com/news/walter-murch-american-graffiti/
- Randy Thom, *Designing a Movie for Sound*: sound is planned from the script, point of view decides what is heard, and silence is a choice. https://filmsound.org/articles/designing_for_sound.htm · https://www.asoundeffect.com/designing-a-movie-for-sound/

**Foley and how it is layered**
- Foley = feet, moves (cloth) and specifics. https://curtinmcasi.atlassian.net/wiki/spaces/POS/pages/2584529/The+Three+Elements+of+Foley · https://designingsound.org/2018/09/14/building-character-with-foley/

**Picture–sound sync**
- ITU-R BT.1359-1: viewers notice sound that is +45 ms early or −125 ms late, and accept up to +90 / −185 ms. https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I
- EBU R37: +40 / −60 ms. https://tech.ebu.ch/publications/r037

**Voice over background**
- Torcoli et al., JAES 67(12) 2019: background ≥ 10 LU under commentary for music and ≥ 15 LU for ambience. Non-experts want about 4 LU more space. https://secure.aes.org/forum/pubs/journal/?elib=20711
- Salford, loudness of voice over audio: https://salford-repository.worktribe.com/output/1341554/loudness-differences-for-voice-over-voice-audio-in-tv-and-streaming
- Consonants carry intelligibility at 1–4 kHz. https://dpamicrophones.com/mic-university/facts-about-speech-intelligibility · https://www.ioa.org.uk/system/files/proceedings/peter_mapp_intelligibility_of_tv_and_cinema_sound.pdf

**Phone speakers**
- Phone speakers roll off below about 300–500 Hz, peak around 3–9 kHz, and are often effectively mono. https://blog.audiokinetic.com/en/loudness-and-frequency-response-on-popular-smart-phones/ · https://www.soundonsound.com/techniques/mixing-mobile · https://blog.landr.com/make-bass-audible-phone-speakers

**Distance**
- Level falls 6 dB per doubling of distance. Air absorbs the highs (ISO 9613-1). https://committee.iso.org/standard/17426.html

**Reverent and story-led animation**
- Studio Ghibli and "ma", the deliberate pause (Miyazaki to Roger Ebert, 2002): https://www.finaldraft.com/blog/hayao-miyazaki-says-ma-is-an-essential-storytelling-tool · https://www.34st.com/article/2023/10/miyazaki-soundtrack-ma-silence-one-summer-day
- *The Wind Rises* made its effects with human voices: https://kottke.org/18/03/a-close-reading-of-miyazakis-sound-design-in-the-wind-rises · https://philipbrophy.com/projects/sound/13.html · https://www.denofgeek.com/uk/movies/studio-ghibli/32209/an-interview-with-studio-ghiblis-jeff-wexler
- *The Prince of Egypt* (Lon Bender, Wylie Stateman): https://www.livedesignonline.com/sound-moses · https://www.filmsound.org/studiosound/postpro.html
- BibleProject on their production: https://bibleproject.com/podcasts/how-we-made-the-10-commandments-video-series/

**What we measured ourselves (this workstream)**
1. Crowd walla masks the narrator's soft last words more than any other layer, because it is voice on voice (informational masking).
2. Birdsong beds sit right in the consonant band.
3. STT word timings drift 60–100 ms, so per-word checks pad each word by ±60 ms.

## 3. Doctrine (short; the full version is in the skill)

1. **The voice is the sermon.** Every other sound serves it and never competes with it.
   - Nothing under the hook sentence but the voice (the world starts at `hookEnd`).
   - No sub-bass hits or risers on reveals.
   - The narrator is never reverbed or time-stretched.
2. **The place, not the effect.** Every shot gets the bed of its PLACE and HOUR (`SOUNDSCAPES`, 24 place kinds). Effects are only for things you can see, or for life that belongs just off-screen.
3. **Murch 2½ per kind.** Feet, calls, things and actions are separate kinds. In each kind, 2 streams play at full level, the 3rd at −6 dB, and the rest fold into the bed. At most 5 spot streams play at once.
4. **Distance is truthful.** Level −20·log10(d/ref), a low-pass that closes with distance, reverb wet +10·log10(d/2), pan ±0.5 at most, and one shared space per shot (7 spaces).
5. **Animals and birds call only in pauses.** A vocal call moves into a narration pause ≥ 0.45 s within ±3 s, or it is dropped.
6. **J/L cuts.** The new place's bed starts 10 frames before its picture. The old bed trails 8 frames. A cut within the same place keeps one bed.
7. **Never digital silence.** A room-tone floor plays at −38 LU everywhere, including inside the Silence Rule dip. It cannot be heard on a phone.
8. **Levels vs the voice (−16 LUFS):**
   - beds −19 LU under speech, rising 6 dB in pauses ≥ 0.5 s
   - walla 4 dB lower than its slot level, ducked a further −6
   - spots by distance
   - master −14 LUFS, TP ≤ −1 dBTP
9. **Phone first.** The mix must pass `tools/qa_phone_mix.py`, especially the per-word consonant check.

## 4. What was built (all opt-in)

| File | What it does |
|---|---|
| `src/engine/sound/WorldSounds.ts` | 50 sound SLOTS (level, reference distance, vocal?), 7 SPACES, 24 place SOUNDSCAPES, `wallaSlot()` |
| `src/engine/sound/planSound.ts` | `planSound(scenes, opts)` → cues. Reads the living-world kit (walkers, groups, animals, boats, birds, fires, actions, density) and the word timings. Footfalls come from the SAME maths that draws the feet (`plantedStride`, `quadrupedGait`). Applies the hook rule, J/L cuts, Murch gating, pause-seeking calls, round-robin variants and a report with gaps. `cueDbAt()` gives the level per frame. |
| `src/engine/sound/SoundScene.tsx` | Plays a plan in Remotion (`<Audio loop trimBefore volume>`). Files that are missing are skipped with one warning. |
| `src/engine/sound/livingWorldSound.ts`, `SoundPlannerTest.tsx` | The LivingWorldTest scenes as sound input, plus a QA comp with a cue map drawn over the picture |
| `tools/sound_plan_export.ts` → `tools/sound_premix.py` | Final-quality world mix: pan, LPF, synthetic-IR reverb per space, stems, and a **dynamic voice pocket** (`--voice`: dips the world's 1–4 kHz band up to 12 dB while the narrator speaks). |
| `tools/sound_mix_master.py` | Voice to −16, world under it, master to −14 / −1 dBTP, stems + fx list for `qa_audio` |
| `tools/qa_phone_mix.py` | Phone-speaker model (HPF 280 Hz, +4 dB at 3.2 kHz, mono). Checks voice-over-world, the loudest world moment, **per-word consonant clearance**, mono loss and low-end share. Optional plot. |
| `tools/qa_sound_sync.ts` | Every planned footfall vs the frame on which the drawing plants the foot |
| `tools/sfx_index.py`, `sfx_find.py`, `sfx_prep_world.py`, `sfx_fetch_*.py`, `sonniss_curate_zips.py` | Library tools |

The only edit outside the new files: `export` was added to ten constants in `src/engine/world/LivingWorldTest.tsx` (workstream 4's file) so the sound planner can read the same walkers. The QA comp was also registered in `src/Root.tsx`.

## 5. Results on LivingWorldTest (24 s, Goliath narration)

- **Final mix:** −14.10 LUFS, true peak −1.27 dBTP.
- **`qa_audio` PASS:**
  - no digital silence
  - effects 30–44 dB under the voice
  - < 120 Hz at −35.5 dB
  - no tones
- **Phone check PASS with one WARN:**
  - voice over world, median 19.7 dB
  - loudest world moment 11.4 dB under the voice
  - mono loss 0 dB
  - per-word consonants: the worst is "him." at 21.0 s, 10.6 dB clear (WARN). Before the voice pocket it was 0.6 dB (FAIL). That word is spoken very softly and its STT timing runs late; every other word is ≥ 12.8 dB clear.
- **Footstep sync:** 52 / 52 footfalls on the exact frame the foot plants (0 ms; the ITU limit is +45 / −125 ms).
- **Remotion vs premix:** SoundScene in the browser measured −31.0 / −36.7 LUFS against the premix's −30.9 / −36.6 (market / shore), so the preview matches the final within 0.1 LU.
- **Per-layer loudness (pre-master, voice at −16):**
  - beds −45 to −47 LUFS
  - walla −42 to −48
  - spots −52 to −54
  - reverb −55 to −67
- **Looked at:**
  - the phone plot `out/mastery/sound/phone.png`: the world sits 15–25 dB under the voice and rises in pauses
  - the spectrogram `spec_world.png`: only 0.2 % of the energy is below 90 Hz; the voice pocket shows as a darker 1–3 kHz band; the garden birds sit at 3–6 kHz above it; the garden scene is sparse
  - stills of SoundPlannerTest at frames 150, 300, 470 and 650 in `out/mastery/sound/stills_c/`: the cue map shows the J/L overlaps, the silence window and step ticks lining up with the walkers
- **Report:** 70 spots in 24 s = 63 footfalls (texture) + 7 events (18/min; a busy market, above the 8–12/min used for a normal scene) and 3 calls dropped (this narration has no pause ≥ 0.45 s).

## 6. Defaults unchanged

- `src/engine/SoundEngine.tsx` and `SoundKit.tsx` were not edited (git diff is empty).
- LivingWorldTest frames 90 and 600 were rendered before and after the `export` edit. The before copy = HEAD. Result: mean abs diff **0.0**, max 0.

## 7. Left to do

- **Missing slots** (section 1): the owner can download them from Sonniss / BigSoundBank / freesound (CC0 / CC BY only) in a browser, then run `sonniss_curate_zips.py` and `sfx_prep_world.py`.
- **Cloth and hand foley on the main rig characters:** `SoundEngine` already does this. Linking the rig's own pose changes to `cloth.move` is the next step.
- **Planning for real videos:** use `planSound` with each video's own scenes. The LivingWorldTest scene list is the model.
