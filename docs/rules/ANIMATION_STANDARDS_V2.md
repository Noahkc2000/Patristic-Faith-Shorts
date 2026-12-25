> **Animation standards v2, sections 1 to 13 (section 7 = light and skin colour, section 11 = Orthodox visual rules).** Verbatim from CLAUDE.md lines 961 to 1099 as of 2026-12-24.
> Section 11 and the skin colour rule are current. Much of the rest is beaten by newer rules: `docs/RULES_CURRENT.md` wins.
<!-- verbatim text starts on the next line -->
# ★ ANIMATION STANDARDS v2 — owner, 2026-12-01. READ FIRST. These WIN over every older rule below where they conflict.
Channel name in the owner's new standards: "Apostolic Faith Animated". Default: Shorts 1080x1920, 30 fps, LENGTH 30–55 s CHOSEN PER IDEA (owner 2026-12-06; CHANNEL_DIRECTION.md §9), ElevenLabs VO.
Captions: keep the Jonah v5 bold style (owner: "as of now make that the way you do captions") — see the 2026-12-01 caption rule
in the Corrections log — with v2 changes: NO opacity fades (hard swap + pop 0.9→1.0 over 3 frames), never split a name or set
phrase, 2–4 emphasis words per video, never on faces, safe zone (not in bottom ~22%, right ~15%, top ~8%), match the VO exactly.

## 1. Workflow
1. Word timings first (tools/stt.py). Every cut, punch-in, gesture, caption and SFX is keyed to a word time.
2. Shot list before code: `shotlist.yaml` (id, start/end word, framing EWS/WS/MS/MCU/CU/ECU/insert, angle eye/low/high/overhead/
   dutch/POV/OTS, camera move + easing, characters + expression + action, background layers, transition in/out, SFX).
3. Use shared systems; build a missing module once and reuse it.
4. Draft render → 2 fps contact sheet + full-res key stills → self-QA (section 12) → fix → final.
5. Master audio last: −14 LUFS integrated, true peak ≤ −1 dBTP (two-pass loudnorm), print the measurement.
6. Name renders `<topic>_v<N>.mp4`; keep previous versions.

## 2. Camera
- One reusable virtual camera: keyframed x, y, zoom, rotation (+ optional foreground blur).
- Easing on every move, never linear: easeInOutCubic normal, easeOutExpo punch-ins, easeInOutSine drifts.
- Never fully static: every shot drifts (2–4% zoom or 20–40 px pan).
- Punch-ins on key words: 8–15% zoom over 6–10 frames landing on the stressed word.
- Shake helper (amplitude, frequency, decay), 6–15 frames, for impacts/revelations.
- Motion blur on moves faster than ~40 px/frame. Parallax 3–5 layers (≈0.2/0.5/1.0/1.4); foreground elements sometimes pass the lens.

## 3. Shot grammar and pacing
- Something visibly changes every 1.5–3 s; no shot unchanged > 4 s (wide → medium → close → insert → wide).
- Angle by meaning: low = power/authority (Christ, saints teaching, triumph); high/overhead = smallness/vulnerability; dutch 5–12° =
  chaos; POV = immersion; OTS = listening/teaching; CU/ECU = emotion and key details.
- At least 3 angle types and 4 framing sizes per video. Rule of thirds by default; symmetry only for iconic shots.
- The speaker stays on screen while their words play; cut-aways return within 2 s; never pan a speaker out mid-quote.
- Hook (first 1.5 s): the most striking image, motion + sound on frame 1; frame 1 works as the feed thumbnail. Never a calm wide opener.
- Big action: anticipation → impact (shake + flash or smash to black + SFX) → 4–8 frames slow-mo → reaction.
- Ending (UPDATED 2026-12-05 — HIDDEN ENDING, docs/CHANNEL_DIRECTION.md §5): the payoff is the LAST line; cut 0.3–0.6 s after it
  with the camera still moving; no held tableau, no fade, no wrap-up words; loop into frame 1. Never dead air.
- Callbacks use a new angle/framing; never reuse an identical shot.

## 4. Transitions — plain crossfades are BANNED (except deliberate dream/memory)
Hard cut on the beat (default) · match cut · vertical dive/rise · whip pan with motion blur (8–10 frames) · light flash (2–4 frames
white/gold) · smash to black (4–8 frames + hit) · shatter / page dive / iris wipe (sparingly).

## 5. Character rig and acting
- ARMS (rebuilt 2026-12-01, `src/characters/Person.tsx`): 2-bone IK with a pole vector so elbows point DOWN and back, never up or
  out. Joint limits (`ikLimited`): shoulder ≤ 60° sideways except tagged big gestures (`BIG_POSES`: orans, outstretch, armsUp, cross,
  reach, tambourine, baptize, chop); elbow bends 0–145°, never backward. Rest pose (`idle`): upper arms 5–15° from the torso, elbows
  bent 10–25°, hands near the thighs. Arms are tapered soft curves with a rounded elbow and a cuff (bell cuff for wide sleeves).
  **No chicken-wing arms** (upper arm out at shoulder height with the forearm hanging down).
- HAND LIBRARY (`HANDS`, `<Hand>`): 4 fingers + thumb in poses relaxed / open / point / fist / grip / pinch / bless (Orthodox) /
  pray / cup; each pose picks a default (`handShape` overrides). Hands are drawn about 1/3 of the head width, rotate with the forearm.
- PROPS are held, never floating: pass them with `hold={{l, r}}` — they are parented to the hand and drawn over the palm, under the
  wrapping fingers (grip layering). Books at the chest, lamps by the handle with the elbow down. (`extra` is legacy; don't use it.)
- Faces: every man gets a unique `face` on his Look (eyeGap, eyeScale, eyeShape round/almond/deep, brow, nose dot/long/hook/button,
  stache full/droop/thin, age lines, hollow cheeks). No shared face templates.
- Jointed parts with pivots; never tilt a whole character as one sprite for actions like falling or being thrown.
- Idle life always on: breathing (torso 1.0→1.015 on 3–4 s), blinks every 2.5–5 s (occasional double), ±2° head bob, weight shifts,
  hair/beard/robe follow-through.
- Anticipation, overshoot and settle; squash/stretch only on non-holy cartoon elements; secondary motion.
- Mouths move with the VO whenever a character's own words are spoken or quoted (a frozen mouth on a quoted speaker is a bug).
  LIP SYNC: Rhubarb Lip Sync (`tools/lipsync.sh voice.mp3 script.txt src/data/<name>_mouth.json`) → `viseme` prop (A–H, X).
  ONLY the speaking character's mouth moves: narrator lines → the monk (when on screen); a quote → only the person quoted, only
  during the quote; everyone else closed. Never use the generic `talking` flapping.
- Beat gestures peak on stressed syllables (open palm on questions, down-beat on emphatic words, a small nod on statements, a brow
  raise on "So…" questions), about one every 1.5–3 s for the speaking character, then a recovery back to rest.
- Eyes: characters look at what matters (`lookX/lookY`; `pitch` = look up/down with the head following the eyes); eye darts and
  occasional double blinks are built in. The narrator looks down at his book on calm lines and up into camera on hook/punch lines.
- Gestures with intent, held ≥ 0.5 s. Distinct silhouettes: no two main characters share a face/hair/beard template.
- Background characters act too. Eyes look at what they react to; eyes dart before the head turns.

## 6. Expressions (blend over 4–6 frames; change when the narration's emotion changes)
neutral · worried · afraid · praying · sorrow · relieved · serene authority (Christ default) · compassion · joy · stern.
Christ is never goofy, toothy or grinning; same for the Theotokos and saints. (Rig names: peaceful, concern, awe, solemn, gentle,
relief, surprised, smile — map to these; good characters' inner brows never drop below level.)

## 7. Backgrounds, depth, lighting
No empty voids or flat backdrops; 3–5 parallax layers; ambient motion everywhere; atmospheric perspective; ONE motivated light
source per scene with rim light from it; no unexplained light shapes; vignette (stronger in dark scenes).
SKIN-HUE PROTECTION: scene light must never change a character's skin colour. Darkness overlays are hue-neutral black (`Shade`),
warm glows are drawn BEHIND characters (`Glow`); light changes brightness only (hue within ±5°, saturation within ±10%).

## 8. Color script
Plan the arc per video. Default: sin/danger cold blue-grey → death/depths deep red/brown/near-black → divine intervention darkness
with growing gold → resurrection/resolution warm gold, white, dawn, bloom.

## 9. Captions — see the caption note at the top of this section.

## 10. Audio
**SFX LIBRARY (2026-12-03): run `bash tools/get_sfx_library.sh` first (+ `bash tools/get_sfx_pro.sh` for the PRIVATE Sonniss pro library: horses, crowds, bells, fire, weather, sea, animals, ambiences — attach Noahkc2000/afa-sfx-private first; never commit those files) (3,816 real FilmCow recordings → public/sfx_lib/, not committed); pick sounds via docs/SFX_LIBRARY.md (channel picks table + gaps: horses, crowds, bells, fire, thunder, wind, sea). Prefer these real recordings over code-generated sounds.** **MUSIC: STORY SCORE — THE NEW STANDARD (owner 2026-12-05, testing it "for a while"; supersedes "no music by default"): every new video gets a soft piano + strings cinematic score COMPOSED TO ITS VOICEOVER with ElevenLabs Music — curious hook → building → a soft swell on the key line → tender resolution (owner picked "number 2" of the manger music test; reference: afa-sfx-private/music/manger_score_piano_strings_30s.mp3). `python3 tools/make_score.py NAME --peak "key line" --mood wonder|tension|sorrow|triumph|peace` → pick a variant → `python3 tools/add_score.py premix.wav voice.mp3 score.mp3 out.wav --prefix NAME` (score 20 dB under the voice, ducked 4 dB more under speech, HPF 150 Hz, LPF 8 kHz, 1.5 s fades) → master → `SCORE=1 python3 tools/qa_audio.py final.mp4 NAME`. Effects rules stay the same. Music is chosen for ENGAGEMENT, not an Orthodox-only sound (broad Christian audience, docs/CHANNEL_OVERVIEW.md). Keep the chosen score in afa-sfx-private/music/.** Continuous room tone/ambience matched to each space
under the whole video, crossfaded 300–500 ms at scene changes — never digital silence. Sound effects only for VISIBLE actions,
about 8–12 per minute, 10–14 dB under the VO, high-passed at 120–150 Hz, gentle above ~9 kHz, ducked a further 4–6 dB under speech,
10–30 ms fades on every clip, one shared reverb per space. No generic hits/booms/risers/whooshes on cuts. VO: light 2:1 compression,
mild de-ess. Audio runs to the last frame with a 0.25 s micro-fade (HIDDEN ENDING 2026-12-05; was a ~1.5 s fade). −14 LUFS, TP ≤ −1 dBTP. Pipeline: `tools/sfx_<name>.py` →
`tools/mix_moral2.py` (level rules) → `tools/master_moral2.sh` (master + `tools/qa_audio.py`).

## 11. Orthodox visual rules
- No halo/nimbus on Christ ever; by default none on anyone. Christ identified by design: long centre-parted hair, full beard, dark red
  chiton, blue himation, serene face, light from behind/above, low angles, central placement. Radiant white/gold allowed at Resurrection.
- Anastasis: Christ on the broken gates laid in a cross, scattered locks/keys/nails/chains, Adam (white-haired) and Eve (red) pulled up
  BY THE WRISTS.
- Saints from their icons: St. Basil = FULL DARK HAIR, long dark pointed beard, thin face; St. John Chrysostom = balding, high
  forehead, short SPARSE beard, gaunt narrow face with hollow cheeks. Their silhouettes must be clearly different. Omophorion.
- **No ring, disc or circular glow centred on any holy figure's head** (it reads as a halo). Divine light = broad rays or a soft
  bloom from behind the whole figure.
- Every character gets a unique face; no shared templates.
- Orthodox churches: Byzantine/onion domes and a THREE-BAR cross; never Western steeples/chapels.
- Present-day Church scenes: modern parishioners, proper vestments, icons, candles, bells. Pascha: midnight procession, Paschal
  vestments, flame passed candle to candle, "Christ is risen!" → "Truly He is risen!"
- OT visuals follow the Septuagint (sea creatures may be an awe-inspiring ketos). NARRATION quotes the OT wording most viewers know;
  a Septuagint difference may be the topic, explained (2026-12-05, CHANNEL_DIRECTION.md §3).
- No slapstick on holy figures; light comedy on animals/props only, never in a solemn beat.
- Never depict graphic violence, violence against children, slavery imagery of people, or degrading imagery: show ideas symbolically.

## 12. QA checklist (every draft) — run the automated checks on EVERY render:
`python3 tools/qa_retention.py final.mp4 <words.json>` (hook, cadence, mute captions, hidden ending, loop; ≥ 85) ·
`python3 tools/qa_audio.py final.mp4` (silence / effects vs voice / <120 Hz / sustained tones / LUFS+TP) ·
`npx tsx tools/qa_pose.ts <scenes.tsx>` + the `PoseSheet` still (shoulder >60°, elbows up, floating props) ·
`python3 tools/qa_lipsync.py <scenes.tsx>` (who moves their mouth per shot) · `python3 tools/qa_video.py draft.mp4` (static shots
> 4 s, crossfades) · `python3 tools/qa_captions.py <Comp> <frames>` (faces under captions) · 2 fps contact sheet + full-res stills.
2 fps sheet: nothing unchanged > 4 s, ≥3 angles, ≥4 framings · striking moving hook, held payoff end with sound · no crossfade
double exposures, no ghost captions · speakers visible with moving mouths · everyone blinks/breathes, no rigid sprite tilts ·
distinct faces, Christ identifiable without a halo · captions in safe zone, off faces, exact to VO · continuity matches narration ·
section 11 passes · −14 LUFS ±1, TP ≤ −1, no dead air.

## 13. Lessons learned (Jonah v5 review by the owner)
Don't: calm distant opener · crossfades (muddy doubles, ghost text) · rigid cutouts (no blinks/breathing, frozen mouths, whole-sprite
throw) · Jonah and Christ sharing a face template · mostly centred eye-level shots; an 11 s near-static Resurrection shot · big beat
without anticipation/shake/slow-mo/impact; a grinning mascot creature in a dramatic moment · panning Christ out during His quote ·
showing the empty shroud before the narration reaches the resurrection · Christ on an empty beige void · Western chapel; modern
parishioners in 1st-century robes · identical reused callback shot · ending on an empty set with ~1 s silence · audio at −24.6 LUFS.
Keep: clean consistent vector art and colour storytelling · the x-ray cutaway · lightning, bubbles, small details (crab, seaweed) ·
word-highlight captions · theologically precise script choices.

From moral_argument v1_1 (owner's frame-by-frame review): music/pads/an 82 Hz drone under the voice, a final chord louder than the
voice and cut off at the last frame · four holes of digital silence · a sound on nearly every cut, several effects above the voice,
a sub-bass boom · chicken-wing arms, tube arms, blob/circle hands, props floating near hands · the generic mouth flapping (Christ's
mouth moving on narrator lines) · bald St. Basil; Basil and Chrysostom with the same face; one face template for every man · a ring
behind Christ's head · skin colour changing between shots; Basil's cuffs changing colour · an unreadable hook (beige blob + floating
match) · the same monk framing three times · empty board for ~2 s · DNA ghosted over the animals; wolf and deer merged into one blob
· caption on a face in the triptych · shatter ending in a crossfade · green-oval continents · tiny crown fists · a 1.5 s white
page-dive washout · static shots of 3.5–5 s · the light returning as a grey disc and Basil appearing as a ghost · a frozen person
staring ahead instead of looking up · a 1 s white washout after Christ · a floating lamp and a fade to black with a leftover glow.

