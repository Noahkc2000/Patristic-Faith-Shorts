---
name: viral-polish
description: The finishing layer for EVERY video on BOTH channels (Christian Shorts and Stickman) — procedural sound design (whoosh before cuts and whip-pans, pops on labels/icons, thuds on impacts, risers into twists, looping ambience, music that ducks under the voice), visual hierarchy (muted backgrounds ≤ 40 % saturation, vivid focal colours 80–100 %, focus vignette), the YouTube Shorts safe-zone lock (action y 20–58 %, captions y 62–72 %, nothing in the bottom 22 % or right 15 %) and the seamless rewatch loop (a whip-pan back into the exact frame 1). Load it when planning, building, mixing or QA-ing any video.
---

# Viral polish — sound, hierarchy, safe zones, loop (owner, 2026-12-08)

The owner: "every video I make automatically includes the sound design, visual hierarchy, and retention mechanics used by top
animated storytelling creators." This skill is the FINISHING LAYER on both channels. The channel skills (apostolic-shorts,
stickman-videos) still decide the story, the look and the reverence rules; animation-physics decides how bodies move. On the
four topics below, this file wins over older rules (see "What it replaces" at the end). Explain choices to the owner plainly.

Code: `src/engine/SoundEngine.tsx` · `src/engine/ViewerFocus.tsx` · `src/engine/LoopBack.tsx` · QA comp `PolishTest`
(src/engine/PolishTest.tsx). Sounds: `public/sfx/` (git-ignored mp3s; list = public/sfx/NEEDED_SOUNDS.txt; build them with
`python3 tools/prep_sfx_polish.py` after `bash tools/get_sfx_library.sh` [+ `bash tools/get_sfx_pro.sh`]).
Master: `bash tools/master_polish.sh render.mp4 final.mp4 <name>` (the render's own audio IS the mix).

## 1. Procedural sound design (the foley engine)
Put ONE `<SoundEngine cues={…} />` and ONE `<MusicBed src words />` in the video composition next to the voice `<Audio>`.
Every cue is a FRAME derived from a word time (`Math.round(T.word * fps)`) or a shot start — never a guessed number.

| Cue list | Sound | Level | Rule |
|---|---|---|---|
| `cuts` (shot starts) | whoosh.mp3 | −22 dB | plays 2 frames BEFORE every scene cut (`cutsFromStarts(SHOT_STARTS, fps)`) |
| `whips` (whip landing frames) | whip.mp3 | −18 dB | 2 frames before every whip-pan |
| `pops` | pop.mp3 | −20 dB | ON the frame a label, icon, name card, map pin or PropPop appears — NOT on every caption swap (that would be a pop every half-second: brainrot) |
| `impacts` | thud.mp3 | −16 dB | ON every heavy impact (block lands, door slams, sword strikes, table flips) — pair with the camera micro-shake |

> **CHRISTIAN CHANNEL (owner 2026-12-12):** no `impacts` thuds and no `reveals` sub-bass hits — they read as a "bass boost" on the zooms and don't fit the channel. Use the REAL recording of a visible heavy action instead (stone rolling, door), and nothing on a plain punch-in. Stickman channel unchanged.

| `twists` | riser.mp3 | −22 dB | a 1.6 s swell that ENDS on the twist word; 1–2 per video, only real turns (the re-hook, the second twist) |
| `extra` | parchment / cloth / chime | −18…−21 dB | scroll opens (parchment), a big robe turn (cloth), a quiet reveal of a verse or name (chime) |
| `ambience` | ambient-fire / ambient-wind | −24 dB | a looping bed per space (torch/lamp-lit → fire, outdoors → wind); ranges overlap ~12 frames at space changes |

- Levels: effects −14…−22 dB so they never cover the voice. The engine's spacing guard drops a transition whoosh within 6
  frames of another, and drops a whoosh when an impact lands within 3 frames (the thud carries it).
- MUSIC (`MusicBed`): −28 dB in the clear, ducks to −38 dB while the voice speaks (from the word timings), eases down 0.08 s
  before a word, swells back in 0.18 s during pauses of 0.3 s or more, 0.3 s fade-in, 0.25 s micro-fade at the end (hidden
  ending). The Christian channel's music is still its STORY SCORE (soft piano + strings, unresolved ending).
- Missing files are skipped with a console warning — check the render log for `[SoundEngine] … missing`.
- Audio QA after mastering: −14 LUFS ±1, TP ≤ −1 dBTP, voice always on top (`qa_audio.py`). Listen to the first 3 s and every
  twist on headphones: if a whoosh or riser draws attention to itself, lower it 3 dB.

**Remotion volume precision (2026-12-08):** Remotion rounds every `<Audio>` volume to steps of ~1/97 (≈ 0.0103), so a volume
under ≈ 0.005 (−46 dB) plays as SILENCE and quiet fades move in coarse steps. Quiet beds are stored 20 dB down in their files
(`FILE_DB` in SoundEngine.tsx, `PRE_DB` in prep_sfx_polish.py); music beds use a −20 dB copy
(`bash tools/prep_music_bed.sh score.mp3 public/sfx/music_<name>.mp3`) with `<MusicBed fileDb={-20}>`.
Christian channel: use `preset="cinematic"` (apostolic-shorts SKILL.md → Cinematic Animation & Polish Standards).

**WORLD SOUND (2026-12-18, Christian channel):** the place itself — beds per place + hour, crowd walla, footsteps on the
drawn heel strikes, animals/birds calling only in narration pauses, boats, fire, distance, J/L cuts, a dynamic voice pocket
and the phone-speaker check — lives in `.claude/skills/sound-design/` (`planSound` → `<SoundScene>` / `tools/sound_premix.py`,
`tools/qa_phone_mix.py`). This section keeps the transitions (whoosh, pop, riser) and the music bed.

## 2. Visual hierarchy — the squint test
- Backgrounds, stone, architecture, terrain and maps: MUTED, HSL saturation ≤ 40 % — `muted(color)`; Stylized3DEnvironment's
  `SurfaceMat` does it automatically.
- The ACTIVE character's clothing, the focal prop and gold/crimson highlights: high contrast, saturation 80–100 % —
  `vivid(color)`, `FOCAL.gold`, `FOCAL.crimson`, `SurfaceMat vivid` for a focal 3D prop.
- SKIN IS NEVER saturated or re-hued (skin-hue protection) — only clothes, props and highlights.
- `<FocusVignette/>` on every scene (hue-neutral black radial, centred on the action zone; strength 0.45–0.65).
- SQUINT TEST on every key still: blur it (or view it at 180 px wide) — the focal subject must be the brightest/most saturated
  shape and readable at once; if the eye lands on the background, mute or darken the background, never brighten the subject's skin.

## 3. YouTube Shorts safe-zone lock (1080 × 1920)
- Characters and focal action: y 20 %–58 % (384–1114 px) — faces in the upper part of it (`ZONE.action`, `inActionZone`).
- Captions: bold 1–3 words, heavy dark outline + drop shadow, locked to y 62 %–72 % (top 1190, text ends by 1382):
  `CAPTION_LOCK` (top 1190, size ~104). SEE ALSO 2026-12-24 (phone-screen/PHONE_CARD.md "1. WHERE": the band stays; a caption line has a greatest width, so a new video allows fewer letters): Max 3 words / 12 letters, spoken word highlighted, 3-frame pop, never on a face.
- REPLACED 2026-12-24 for the right side, the top and the sides (see phone-screen/PHONE_CARD.md "1. WHERE"; the bottom 22 % stays): Nothing important in the bottom 22 % (below y 1498) or the rightmost 15 % (right of x 918) — YouTube's buttons and title.
- Labels, verses and name cards go ABOVE the action zone (y ≈ 300–420) or inside it beside the subject — never in the caption band.
- SEE ALSO 2026-12-24 (phone-screen/SKILL.md "7. The tools": `python tools/phone_view.py <video> --sheet` and `--mock` draw the app's real shapes; `<SafeZoneGuide/>` still draws the old bottom 22 % and right 15 %): QA: render key stills with `<SafeZoneGuide/>` on top (green = action, yellow = captions, red = unsafe); every face, label
  and focal prop must sit in its zone. Camera moves keep the subject inside the action zone for the whole move.

## 4. Seamless rewatch loop
- Wrap the video in `<LoopWhip firstFrame={<Shot1 t={0}/>}>`: the last 9 frames whip-pan (horizontal motion blur) from the
  current shot into the EXACT frame-1 picture. A whip, never a dissolve (plain crossfades stay banned).
- The final 30 frames (`LOOP_FRAMES`) prepare it: characters ease back toward their frame-1 pose and the camera toward its
  frame-1 key (`loopK(frame, duration)` blends 0 → 1). Frame 1 must therefore be designed together with the ending.
- Hidden ending still applies: the payoff is the last spoken line, it ends ≥ 12 frames before the whip starts, no wrap-up
  words, the score is unresolved and the audio runs to the last frame (0.25 s micro-fade).
- QA: `qa_retention.py` R9 loop similarity ≥ 70 (last frame vs frame 1).

## Workflow (add to every video's checklist)
1. Shot list: mark every cut, whip, label/icon pop, impact, twist and space (for ambience) against word times.
2. Build: muted set colours + vivid focal colours, FocusVignette, CAPTION_LOCK captions, LoopWhip with the real frame-1 shot.
0. VOICE EDIT FIRST (owner 2026-12-16): `references/VOICE_EDITING.md` — cut only in measured silence (`tools/voice_edit_clean.py`),
   keep the pause after the hook line, re-voice rushed lines, two-pass linear loudness, never cut a shot mid-word, listen to every join.
3. Sound: `SoundEngine` cues from the shot list + `MusicBed` with the score and the word timings.
4. Render → `master_polish.sh` → qa_audio, qa_retention (≥ 85, R9 ≥ 70), qa_video, SafeZoneGuide stills, squint test.

## What it replaces (owner 2026-12-08 — newest rule wins)
- Christian channel audio: "no generic hits/booms/risers/whooshes on cuts", "effects only for VISIBLE actions, 8–12 per minute"
  and "score 20 dB under the voice, ducked 4 dB more" → this file's foley engine and −28/−38 dB ducking.
- Christian channel captions at the top (≈ 430 px) and faces kept below y ≈ 600 → captions y 62–72 %, action y 20–58 %.
- Mastering for videos built with this kit: `master_polish.sh` (the render's own audio) instead of the per-video Python mixers.
