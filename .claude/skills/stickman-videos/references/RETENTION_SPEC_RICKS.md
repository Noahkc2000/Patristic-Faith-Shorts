# The Rick's-Clips pacing & clarity spec (owner, 2026-12-07) — how it is built in this repo

The owner wants every Stickman video to match the **pacing, visual clarity and literal story-to-picture link** of the
reference channel Rick's Clips. We study its *method* only — never copy its characters, catchphrases or look
(CHARACTERS.md do-not-copy list still applies). This file = the owner's spec + exactly which code/tool does each part.
Where this file and older pacing notes disagree, **this file wins**.

## 1. Audio & pacing engine — zero dead air
| Rule | How |
|---|---|
| Inspect the VO word by word before animating | `python3 tools/stt.py voice.mp3 src/data/stick_<name>_raw_words.json` → read the gaps (`qa_pacing.py`) |
| Gaps > 0.7 s → 0.25 s | `python3 tools/tighten_vo.py voice.mp3 raw_words.json public/stickman/<name>/voice.mp3 src/data/stick_<name>_words.json --over 0.7 --to 0.25 --keep <word>` |
| Exception: ONE deliberate silence drop (the Hinge, storyteller skill §4) | `--keep` the word before it; mark that beat `hold: true` |
| Micro-scenes 1.8–2.5 s, 18–25 cuts per 45–60 s, nothing static > 3 s | the BEAT TIMELINE (§5) + `npx tsx tools/qa_stick_beats.ts …` (FAIL > 3.0 s, WARN outside 1.8–2.5, FAIL on avg > 2.5) |
| Even inside a beat the frame moves | `CameraRig` drift is always on; every beat has a push, punch, whip or pose change |

## 2. "Show every clause" — literal story-to-action
- Every spoken phrase gets an **immediate, unmistakable** visual: an action, a prop entrance or an expression change,
  **on the frame its key word starts** (`w('word')`), never "around" it. Each beat in the timeline MUST name its
  `action` and `key` word; QA fails a beat without one.
- Expression/pose controller (`src/stickman/Stick.tsx`, prop `snap`): **spring physics mass 0.6, stiffness 180,
  damping 14** (ω₀ = 17.3 rad/s, ζ = 0.67 → hits the new pose in ≈ 0.12 s, ≈ 6 % overshoot, settled by ≈ 0.35 s).
  States: `neutral · shocked · skeptical (furrowed + one brow cocked) · angry · determined · confused (brows at odds) ·
  worried · scared · smug · thinking · curious · happy/joy · sad`; poses `point / pointL / pointUp · holdScroll (open scroll,
  both rollers) · recoil (palms out) · hips · shrug · facepalm · cover · stop · reach · cheer`, `walk` (+ `stride` for a
  real stride; arms swing opposite to the legs automatically; move the body at `noSkateSpeed()` so feet never skate).
- Reactions land 0.1–0.3 s AFTER their cause (a shock after the bang, not with it).

## 3. Camera & 2.5D depth
- **Three layers in every shot** (`src/stickman/engine/DepthStage.tsx`):
  (a) background softly blurred (`blur(3px)`) + slightly dimmed, with a **directional shadow from the light over ≥ 20 %
  of the frame** (`OffscreenShadow`: blinds, window, foliage, doorway, diagonal) — clipped to SURFACES (`surfaces` path):
  a shadow never lands on the sky or on a window's view;
  (b) the sharp midground stage — characters/props with `ContactShadow` + `CastShadow` (from the same light) and
  `RimLit` (crisp rim on the lit edge + soft shade on the far edge);
  (c) foreground framing (`FgFrame`: wall edge, leaves, chair back, lamp) and/or `Motes` (dust in the light).
- **Camera always moving** (`src/stickman/engine/CameraRig.tsx`): `push` 1.00 → 1.12 across a beat · `whip` between two
  characters/ideas (0.24 s, motion blur) · `punch` 1.25× on a reaction face or key object, landing ON the dramatic word
  (SNAP spring) · `shake` on impacts · handheld `drift` always on.

## 4. Readability & safe zones
- Captions: `StickCaptions` — bold Montserrat ExtraBold, thick dark outline + drop shadow, synced to the exact word,
  1 word (default) or `group={2|3}`; baseline **y = 1290 (inside the 62–72 % band, 1190–1382 px)**, centred, max 880 px
  wide → clear of YouTube's right-side buttons and bottom bar. Key words yellow.
- **FACE LINE:** faces live ABOVE y ≈ 1150 on screen (the caption band crosses chests and legs, never faces). Aim punches
  AT the face (`faceY()` helper in demo/scenes/shared.tsx); wides: feet ~1700–1800 and the camera centred low.
- High contrast: dark-outlined characters on a blurred, dimmed background; rim light toward the light; nothing important
  the same value as what is behind it. Check every key frame at 1/4 size: the silhouette + face must read in 0.5 s.

## 5. Modular beat architecture
- Engine: `src/stickman/timeline.ts` (types, word → frame resolution, the pacing checker) +
  `src/stickman/engine/TimelineVideo.tsx` (one `<Sequence>` per beat, hard cuts, captions, voice).
- Per video: `src/stickman/<video>/timeline.ts` (exports `TIMELINE`: words, beats) and `src/stickman/<video>/scenes/`
  (ONE file per beat). Template: `src/stickman/demo/` (composition `StickDemoVideo`).
  *Why not `src/scenes/` + `src/timeline.ts` literally:* `src/scenes/` is the Christian channel's folder and the channel
  rule keeps Stickman code in `src/stickman/`. Same structure, one folder per video.
- Change one beat without re-rendering everything:
  `bash tools/stick_render_beat.sh <Comp> src/stickman/<video>/timeline.ts b07 out/<video>_v1.mp4 out/<video>_v2.mp4`
  (renders only that beat's frames, splices it in, keeps the audio, checks the frame count).

## 6. Build order for every new video
1. VO in → `stt.py` → `tighten_vo.py --over 0.7 --to 0.25 --keep <drop word>` → `stt` again if needed → `qa_pacing.py`.
2. Beat sheet: split the words into 1.8–2.5 s beats at clause boundaries; for each: key word, action, camera, emotion.
3. Write `timeline.ts` with every beat's `action`; run `qa_stick_beats.ts` until PASS.
4. Build each beat's scene in `scenes/` (DepthStage + CameraRig + Stick `snap` + shadows from the scene's ONE light).
   Physics from `src/stickman/engine/physics.ts` / `WORLD_PHYSICS.md` — never by eye; people dressed per `PEOPLE_AND_DRESS.md`.
5. Stills of every beat's key frame at full size → slip-up audit (faces vs captions, shadows on surfaces, arms, scale).
6. Render → library SFX only (no music, no beds; LESSONS "SOUND RULE") → master −14 LUFS → QA → deliver.
