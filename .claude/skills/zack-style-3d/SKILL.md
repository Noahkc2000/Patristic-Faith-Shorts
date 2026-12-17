---
name: zack-style-3d
description: THE 3D EXPLAINER CHANNEL ONLY — channel name "HARD TO FATHOM" (renamed from "Linchpin" 2026-12-17; also called "the 3D video channel" / "3D animation channel" / "Fathom"; "Linchpin" still means this channel) (the owner's new channel built from his 2026-12-14 docs "New channel code" + "New channel prompt skill") — make, plan, script, build, render, finish or QA a tactile 3D-animated vertical Short in the "hidden-mechanism explainer" genre (clean studio 3D, glossy semi-real people, glass/metal cutaways, whip-zoom hooks, word-by-word captions, HUD callouts, punchy sound). Use whenever the owner says "Linchpin", "3D channel", "3D video channel", "3D animation channel", "the new channel", "explainer channel", "zack style", "Zack D style", "cutaway", names a video in projects/, or asks for a 3D Short from an idea the viral-idea-hunter locked. Covers the script rules (32–45 s, 95–130 words, 165–180 wpm), the Blender engine (blender_engine/: studio, shaders, cutaways, CC0 humans with faces/poses/clothes/hair, camera moves, render presets), the Remotion studio (remotion_studio/: captions, HUD, telemetry/split/PiP layouts, transitions, auto sound cues, loop), mastering and QA. NOT for the Christian, Jobs or Stickman channels — none of their rules apply here, and this skill's rules never apply there.
---

# Zack-style 3D explainer Shorts — the house method

**Read first:** `references/COMMANDS.md` (the exact command sequence, idea → upload). The owner is a beginner: explain each
step in plain words. Never ask permission for something an existing rule already covers.

**What this channel is:** HARD TO FATHOM (owner 2026-12-17, replaces the name Linchpin; same skills, same topics). Every
video takes something that is hard to believe and opens it up until it makes sense: **something hard to believe → open it up in 3D → the hidden reason that makes it make sense.**
32–45 s vertical Shorts that reveal the HIDDEN MECHANISM inside something people half-know (a
disaster, a body process, a machine, a myth), shown with crisp tactile 3D — clean studio, glossy semi-real people, glass and
metal cutaways — and edited fast: whip-zoom hook, one picture per sentence, word-by-word captions, HUD labels, punchy sound,
a seamless loop. Ideas come ONLY from `.claude/skills/viral-idea-hunter/` (researched, sourced, scored ≥ 8/10, never repeated).

**Copy the CRAFT, never the identity.** The reference genre (Zack D. Films) is the benchmark for crispness, pacing and
camera grammar. We never copy its characters, faces, videos, titles, thumbnails, logo, music or catch-phrases. Our people are
our own (`blender_engine/human.py`, CC0 data), our palette, our sound kit, our voice. YouTube judges "inauthentic /
mass-produced" content across the WHOLE channel — every video needs its own researched story and real sources.

## 0. Which files hold what
| Need | Read | Code |
|---|---|---|
| exact commands, folders, cloud vs PC | `references/COMMANDS.md` | `blender_engine/render.py`, `tools/x3d_*.py` |
| script rules + template + scoring | `references/SCRIPT.md` | `python3 tools/x3d_script_check.py` |
| shaders (skin, metal, glass, caps, glow) | `references/LOOK_SHADERS.md` | `blender_engine/materials.py` |
| studio, lights, colour, bloom | `references/STAGE_LIGHT.md` | `blender_engine/studio_rig.py`, `core.py` |
| camera language + every move | `references/CAMERA_MOTION.md` | `blender_engine/camera_and_motion.py` |
| people: body, face, expressions, poses, clothes, hair | `references/CHARACTERS.md` | `blender_engine/human.py` |
| cutaways, cracks, glow surges, HUD tracking, props | `references/CUTAWAYS_PROPS.md` | `blender_engine/cutaway.py` |
| Remotion: spec.json, layouts, captions, HUD, sound | `references/REMOTION.md` | `remotion_studio/src/`, `tools/x3d_sync.py`, `tools/x3d_sfx_kit.py` |
| QA (automatic + by eye) | `references/QA_CHECKLIST.md` | `tools/x3d_qa.py`, `tools/qa_motion.py` |
| what went wrong before and the fix | `references/LESSONS.md` | — |
| research + sources behind the rules | `docs/research/3D_EXPLAINER_RESEARCH.md` | — |

## 1. FIXED contracts (never vary)
1. **Length 32–45 s**, 95–130 spoken words at **165–180 wpm**, first word ≤ 0.3 s, no pause > 0.45 s, no filler
   ("so", "basically", "actually", "in this video", "let's", "imagine", greetings, "subscribe").
2. **In-media-res hook 0–2.5 s:** frame 0 is already the most striking moment, mid-motion, with sound; the camera whip-zooms
   in over 12 frames (expo-out) and then creeps; the hook line states the consequence or the impossible fact.
3. **Micro-beats 1.5–3.5 s:** one sentence = one picture = one beat; a pattern interrupt (cut, whip, flash, label, gauge,
   layout change) at least every 4–5 s; plain cause → effect ("because… so… which means…").
4. **Never static:** every shot moves (creep, orbit 15–30°, drift); every person breathes, blinks, shifts.
5. **Look:** infinity cyc (bright `#D8DEE9→#ECEFF4` or dark `#1A1D24→#2E3440`), key 5600 K + cyan rim `#38BDF8` at 135°
   + fill 4500 K, Khronos PBR Neutral (Medium High Contrast; AgX only on request), Cycles + OIDN, adaptive 0.02,
   24–28 mm for objects, f/2.8, subject in the centre-upper 70 %, **bottom 25 % clear** of anything important.
6. **Captions:** word by word (1–3 words), Montserrat Black, white + thick black stroke + shadow, centre y = 72 %,
   active word `#FFE600` (or `#00E5FF`) with a 1.08 pop. On telemetry shots they move to y 55.5 % (panels below).
7. **Sound:** whoosh 2 frames before every whip/cut, pop on every HUD label, sub drop on impacts, riser into the reveal,
   tension bed −26 LUFS ducking under the voice, voice on top; master −14 LUFS, true peak ≤ −1 dBTP; never digital silence.
8. **Loop:** the last line flows grammatically into the first ("…which is exactly why / He just…"), the last 8 frames
   whip back into frame 1 (`"loop": "whip"`).
9. **Honesty + safety:** every claim traceable to the idea's source list; no gore (cutaways are clean cross-sections with
   bright caps), no real victims' faces, no medical advice; sources go in the pinned comment.

## 2. ROTATING shape (vary on purpose — see viral-idea-hunter §Rotation)
- **Narrative architecture** (never the same twice in a row): Cold-Open Consequence · Silent Saboteur · Side-by-Side Split ·
  Countdown / Pressure Cooker · Myth-Shatter Reversal.
- **Layout mode:** macro cutaway (bright #ECEFF4, 24 mm) · dark spotlight `#14171F` + blueprint wireframe · scale-shift
  journey (one continuous camera, no cuts) · multi-panel PiP telemetry (main action in the top 60 %).
- Log both in `tools/idea_hunter/idea_history.json` (the hunter does it when an idea is locked).

## 3. The pipeline (what happens, in order)
1. **Idea** locked by `/viral-idea-hunter` → its production prompt = the brief (story, sources, archetype, layout).
2. **Script** (`references/SCRIPT.md`) → `projects/<video>/script.txt` + a shot table (one row per sentence: picture,
   camera move, layout, callouts, sound) → `python3 tools/x3d_script_check.py projects/<video>/script.txt` (no FAIL).
3. **Voice** (ElevenLabs; the owner picks the channel voice) → `projects/<video>/audio/voice.mp3` →
   `python3 tools/tighten_vo.py … --max 0.30` (cuts dead air, shifts word times) → words in `projects/<video>/words.json`.
4. **Shots** — one Python file per shot in `projects/<video>/shots/sNN_name.py` (`build(ctx)` makes stage, props,
   people, camera, animation; see `blender_engine/examples/capsule_shot.py`, `projects/demo/shots/`). Check a still at
   full size first (`--still N`), then render (`--preset draft` in the cloud for motion; `final` on the PC GPU).
5. **Spec** `projects/<video>/spec.json` (shots cut on spoken words, layouts, callouts, gauges, sounds) →
   `python3 tools/x3d_sync.py <video>` (frames → JPEG, voice levelled, timeline + auto sound cues, QA warnings).
6. **Preview** `npm run studio` → `X3D-Explainer / X3d-<video>`; **render** `npx remotion render X3d-<video> projects/<video>/out/<video>_v1_render.mp4`.
7. **Master** `bash tools/x3d_master.sh projects/<video>/out/<video>_v1_render.mp4 projects/<video>/out/<video>_v1.mp4 <video>`
   (−14 LUFS / −1 dBTP + `tools/x3d_qa.py`). Also `python3 tools/qa_motion.py <final.mp4>`.
8. **By-eye QA** (`references/QA_CHECKLIST.md`): 1-fps sheet + full-size stills of the hook, every reveal and the last frame.
   Fix → re-render only the changed shot/frames → re-sync → re-render → re-check. Deliver with a "Caught and fixed" list.
9. **Upload pack:** title (≤ 60 chars, the hidden fact as a question/claim), 1–2 sentence description + sources line +
   #Shorts, pinned comment with full sources, "altered or synthetic" disclosure when the voice is AI.
   **Thumbnail + packaging = `references/THUMBNAILS_AND_PACKAGING.md`** (owner 2026-12-15: the big-channel standard — clean
   frame from the shot's own render, 2–3 plain words that ADD a question, 3–4 options compared at feed size, title + thumb as a pair).

## 4. The house look in one paragraph
Clean, high-key studio product photography applied to everything: one big soft overhead-front key with grounded contact
shadows, a crisp cool rim separating the subject from a seamless backdrop, black "flags" only reflections see (so metal and
glass have shape), saturated true colours (PBR Neutral), soft bloom only on real light sources (threshold ≥ 1.4), shallow
depth of field at f/2.8 so the background melts. People: smooth slightly glossy skin with short subsurface scattering, big
readable expressions, simple solid-colour clothes, sculpted hair. Inside things: glass casings and solid red `#FF4D4D` /
cyan `#00E5FF` cut caps — clean, never gory.

## 5. Hard-won rules (details in references/LESSONS.md)
- Default colour profile is **Khronos PBR Neutral**; AgX turned saturated glows and red caps pastel.
- Boolean cutaways use the **MANIFOLD** solver on watertight parts (the EXACT solver does not paint the cut faces).
- In bpy 5.x **new shape keys start at 1.0** — set them to 0; `ShaderNodeMix` has duplicate socket names — use `M.mix_rgb`.
- MakeHuman `gender`: **0 = female, 1 = male**.
- Eye contact = `h.look(frame, camera position after the hook move)`, never a guessed point.
- Low side angles show the end of the cyc → `build_stage(..., wide=3.0)` for az beyond ±45° or orbits.
- Colour-saturated glow: keep core emission ≤ ~4.5 at threshold 1.4 or the core washes to a pale block.
- Cloud = CPU only: draft ≈ 12 s/frame (object), ≈ 20–25 s/frame (person). Finals belong on the owner's GPU PC.
