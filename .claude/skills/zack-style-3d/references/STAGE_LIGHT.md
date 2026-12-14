# STAGE + LIGHT + COLOUR (code: `blender_engine/studio_rig.py`, `blender_engine/core.py`)

`studio_rig.build_stage(mood, scale, center, subject="object"|"people", key_side=1, wide=2.5, color_mode="neutral")` =
the whole studio in one call: infinity cyc + three-point light + black flags + a faint studio HDRI + colour management.

## 1. Moods
| mood | cyc gradient | rim | use |
|---|---|---|---|
| `bright` | `#D8DEE9 → #ECEFF4` | cyan `#38BDF8` | default; macro cutaway layout; people explainers |
| `dark` | `#1A1D24 → #2E3440` + a soft floor pool | cyan, stronger | danger, pressure, night, the "dark spotlight + blueprint" layout |
| `warm_dark` | dark + amber rim `#FFB547` | amber | fire/heat stories (variation) |

`scale` = the size of the subject in metres (≈ 0.4 for a 40 cm object, 0.9–1.0 for a person). `center` = the subject's
middle. `wide` (default 2.5) widens the sweep — at 1.0 any side angle or orbit showed the cyc's END (a grey curved shape).

## 2. Lights (three_point)
- **Key** — big soft box (2.6 × scale) overhead-front-side, **5600 K**; grounded soft contact shadows.
- **Rim** — cyan **#38BDF8** at **135°** behind-side, a strip box: the crisp glowing edge that separates subject and backdrop.
  `subject="people"`: rim 22 % and paler `#A9DDF5` (a full cyan rim shone THROUGH ears and fingers and painted teal cheeks).
- **Fill** — weak, low, opposite side, **4500 K**; shadows never crush.
- **Flags** — black cards invisible to camera/shadow/diffuse; only reflections see them → metal and glass get shape.
- **HDRI** — a faint Poly Haven studio HDRI (8 in `assets/hdris/`, CC0) for reflections only.

## 3. Colour management
- Default **Khronos PBR Neutral**, look Medium High Contrast (`core.set_color("neutral")`). AgX
  (`set_color("agx")`, `build_stage(color_mode="agx")`) only when the owner asks — it made saturated glows and red caps pastel.
- Exposure per mood is set by build_stage (bright −0.35, dark −0.15; people −0.2 more).

## 4. Render presets (`core.PRESETS`, `render.py --preset`)
| preset | size | samples | use | cloud CPU speed |
|---|---|---|---|---|
| `draft` | 540×960 | 16 + OIDN | motion/timing checks, the demo | ≈ 12 s/frame object, ≈ 20–25 s person |
| `preview` | 1080×1920 | 48 | full-size stills | ≈ 1–2 min/frame |
| `final` | 1080×1920 | 128, adaptive **0.02**, OIDN | delivery (owner's PC GPU) | slow in cloud |
| `still` | 1080×1920 | 256 | thumbnails, lookdev | |
| `eevee_final` | 1080×1920 | 64 | fast animatics on the PC GPU | cloud: no gain |
GPU is picked automatically (OptiX > CUDA > HIP > oneAPI > Metal); in the cloud it says "no GPU found, rendering on the processor".

## 5. Bloom
`core.bloom(threshold, strength, size)` (compositor Glare/Bloom). render.py default **threshold 1.6, strength 0.3, size
0.45**; dark stages may use 1.4 (`SHOT = dict(bloom_args=dict(threshold=1.4))`). Threshold 1.0 made the bright cyc bloom
and the whole frame milky. Bloom is for real light sources only (cores, filaments, specular pings).

## 6. Value check (every key still)
Squint: the subject is the brightest/most contrasted thing; the backdrop stays 1–2 steps away from it; the bottom 25 %
holds nothing important; the subject sits in the centre-upper 70 %.
