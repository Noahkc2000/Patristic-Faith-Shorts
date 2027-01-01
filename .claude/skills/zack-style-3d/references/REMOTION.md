# REMOTION STUDIO — assembling the Short (code: `remotion_studio/src/`, `tools/x3d_sync.py`, `tools/x3d_sfx_kit.py`)

Blender renders the PICTURES (no text). Remotion adds everything flat on top: captions, HUD labels, gauges, countdowns,
layouts, transitions, the loop, and the whole sound mix. One composition serves every video: `X3dVideo`
(Studio sidebar: `X3D-Explainer / X3d-<video>`), reading `public/x3d/<video>/build.json`.

## 1. Flow
```
projects/<video>/spec.json  ──┐
projects/<video>/renders/…   ─┼─ python3 tools/x3d_sync.py <video> ──► public/x3d/<video>/{build.json, voice.wav, <shot>/<preset>/f_####.jpg}
projects/<video>/audio/voice.mp3, words.json ─┘                         │
                                                                      npx remotion render X3d-<video> …_render.mp4
                                                                      bash tools/x3d_master.sh …_render.mp4 …_v1.mp4 <video>
```
Sound kit (once per machine): `python3 tools/x3d_sfx_kit.py` → `public/x3d/_kit/` (needs `bash tools/get_sfx_library.sh`).

## 2. spec.json
```json
{
  "fps": 30, "accent": "#FFE600", "voice": "audio/voice.mp3", "words": "words.json",
  "bed": "tension_bed_m26", "loop": "whip",
  "shots": [
    {"shot": "s01_hook", "in": 1, "out": 66, "enter": "none"},
    {"shot": "s02_inside", "cut_on": "Inside", "enter": "whip",
     "callouts": [{"point": "CORE", "text": "Core rod", "at": 1.3, "dur": 1.4, "side": "right"}]},
    {"shot": "s03_pressure", "cut_on": "Crack", "enter": "flash", "layout": "telemetry",
     "gauges": [{"label": "Pressure", "unit": "PSI", "keys": [[0, 14], [2.1, 300]], "max": 320, "red": 250}],
     "readouts": [{"label": "CORE", "unit": "°C", "keys": [[0, 900], [3.4, 968]]}],
     "countdown": {"from": 5, "at": 0.2, "every": 0.5},
     "sfx": [{"kit": "glass_tap", "at": 0.4, "db": -16}],
     "shake": [0.8],
     "second": {"shot": "s03b_gauge_cam", "label": "Valve"}}
  ],
  "sfx": [{"kit": "riser", "end": 21.4}]
}
```
- `cut_on` = the spoken word(s) the shot starts on (first match after the previous cut). Omit → plays after the previous.
- `in`/`out` = render frames used; `speed` is computed to fill the slot (warns below 0.6× or above 1.6×).
- `enter`: `cut` (whoosh 2 frames early) · `whip` (8-frame horizontal motion-blur pan, alternating direction) ·
  `flash` (4-frame white) · `smash` (5 frames of black before the cut) · `none`.
- `layout`: `full` · `telemetry` (picture in the top 62 %, dark blueprint panel below with gauges/readouts; captions
  move up to 55.5 %) · `split` (side by side, labels on top) · `pip` (main + a rounded inset top-right from `second`).
- `callouts[]`: `point` = a name from the shot's track.json (follows the 3D object) or `xy` [0..1]; 1–2 words that ADD
  information (never the same words the caption is showing); `at`/`dur` in seconds into the shot.
- `gauges[]`, `readouts[]`: values through eased keyframes `[[t, v], …]`; `red` = red-zone start.
- `countdown`: big numbers (≤ 3 turn red), a tick per number.

## 3. Captions (`Captions3D.tsx`)
Montserrat Black 900, white, stroke 17 % of size in black + drop shadow, centre y 72 %, 1–3 words/≤ 16 letters per group,
new group after a pause > 0.35 s or punctuation, the spoken word in the accent (`#FFE600` or `#00E5FF`) with a 1.08 pop,
group pop 0.9 → 1.0 over 3 frames, auto-shrink to 900 px wide. Captions are the exact words of the voice (from STT).

## 4. Sound (auto cues in x3d_sync.py, levels in dB on −1 dBFS-peak kit files)
| Event | Sound | Level |
|---|---|---|
| every `whip`/`cut`/`smash` | `whoosh_1..4` (FilmCow recordings), 2 frames before the cut (whip: centred on the blur) | −14 (cuts −18) |
| callout label appears | `pop_1..3` (synth pitch-drop pop) | −17 |
| countdown number | `tick_1..2` | −20 |
| `impact*` / `hit*` event | `sub_drop_1..2` (sine sweep 110→34 Hz + harmonics + click, audible on phones) | −9 |
| `reveal*` event | `riser` ending on the reveal frame | −15 |
| `flash` | `blip` | −20 |
| whole video | `tension_bed_m26` (baked −26 LUFS, 29 s seamless loop), ducks −4.4 dB under speech, 6-frame tail | 0 |
| loop | `whoosh_2` into the loop whip | −16 |
Hand cues: `"sfx": [{"kit": "glass_tap", "at": 0.4, "db": -16}]` (per shot) or top-level `{"kit", "at"|"end", "db"}`.
The voice is levelled to −16 LUFS by x3d_sync; the master brings the mix to −14 LUFS / −1 dBTP.
Remotion rounds `<Audio>` volume to 1/97 steps — that is why the bed's level is BAKED into its file.

## 5. Files
`X3dRoot.tsx` (registration) · `X3dVideo.tsx` (composition + calculateMetadata) · `ShotStack.tsx` (frames, layouts,
transitions, loop, shake, HUD placement) · `Hud.tsx` (Callout, Gauge, Countdown, Readouts) · `Captions3D.tsx` ·
`SoundLayer.tsx` · `motion.ts` (easings, keyed values, shake) · `fonts.ts` · `types.ts` (build.json shape).

## Sounds that follow the picture (opt-in, 2027-01-01)
In a shot's `"sfx"`: `"frame": 42` puts the sound on that RENDER frame, so it stays on the picture when the voice changes the
shot's speed. `"to_cut": true` or `"to_frame": 66` ends the sound there with a short fade (a storm that stops dead when we go
inside). Without them nothing changes. Example and source list: `projects/igloo/spec.json`, `projects/igloo/make_sounds.py`.

## Smooth speed, word gaps, impact level (opt-in, 2027-01-01)
- `"smooth": true` (top of the spec): a shot whose speed is not 1 gets one in-between picture per timeline frame (ffmpeg, kept in
  `public/x3d/<video>/<shot>/smooth/`, remade only when the plan changes; about 4 pictures a second). A speed between 1 and 1.06
  becomes 1 and the last frames fall away. In a shot, `"real": [[from, to]]` (render frames) keeps fast moments untouched at speed 1;
  the calm parts take up the difference. Sounds and labels follow by themselves.
- `"captions": {"wordGap": 0.42}`: wider gaps between words and only one lit word at a time.
- In a shot, `"impact_db": -23`: the level of the automatic impact sound.
Without these keys every video plays as before.
