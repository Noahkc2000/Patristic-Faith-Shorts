# CHARACTERS — our own CC0 people (code: `blender_engine/human.py`)

Built from the MakeHuman project's **CC0 data only** (`assets/models/makehuman_cc0/`, get it with
`bash tools/get_human_assets.sh`). We read the files with our own loader; never run MPFB/MakeHuman program code.
Our people are our own: never model a real person or the reference channel's characters.

## 1. Make a person
```python
from blender_engine.human import Human
h = Human("Tech", gender=1.0, age=0.55, muscle=0.55, weight=0.5, height=0.55, proportions=0.6,
          ancestry=(1/3, 1/3, 1/3), seed=11, skin="skin_tan", lip="#C46A6A", eye_color="#4A6B3A",
          hair="side_part", hair_color="#2A1E17", brows=True,
          outfit=dict(shirt="#2F6FE0", top="longsleeve", neck="crew", rib="#2A5FC8",
                      pants="#2B2E33", bottom="pants", shoes="#1E1F22", sole="#E8E8E8", shoe_style="sneaker"),
          loc=(0, 0, 0))
```
- **gender 0 = female, 1 = male** (0.5 = androgynous). age 0 = 1 yr, 0.1875 = 11, 0.5 = 25, 1 = 90.
  **Adults = age 0.5–0.9**: below 0.5 MakeHuman blends in the CHILD shape (0.4 looked about twelve).
- `seed` gives each person a unique face (symmetric seeded face targets on top of the house face: eyes +35 %).
- `ancestry` = (African, Asian, Caucasian) weights; pick `skin` to match: `skin_light`, `skin_tan`, `skin_medium`, `skin_deep`.
- Hair: `bald, buzz, short, side_part, curly, long_bob, bun, ponytail` = a sculpted scalp shell + thousands of strand
  curves (Blender hair curves, satin Principled Hair). Long hair hangs as a curtain; buns/tails are wrapped strands.
- `lip` and `eye_color` default to None = automatic (lip from the skin tone, eyes from a seeded natural pool).
- Women (gender < 0.5) automatically get the feminine face set, the rounded hairline, thin arched brows, longer lashes.
- Clothes: top `tshirt | longsleeve | tank`, neck `crew | v`, `rib` = colour of the collar/sleeve rib bands (default the shirt colour); bottom `pants | shorts`; parametric sneakers (`shoes` upper colour, `sole` colour); covered skin
  is hidden (no poke-through). Solid mid-saturation colours.
- Build time ≈ 10–15 s per person; render ≈ 20–25 s/frame at draft in the cloud.

## 2. Animate
| Call | What |
|---|---|
| `h.pose(frame, "name", frames=10, ease_name="inOutCubic", amount=1, stagger=True)` | blend the body to a pose; it ARRIVES at frame+frames; arms stagger shoulder → hand → fingers |
| `h.face(frame, "expr", amount=1, frames=6)` | blend the face; change it 4–8 frames BEFORE the line that motivates it |
| `h.blink(frame)` / `h.blinks(f0, f1, seed)` | shut 2 f, open 5 f; random gaps 75–140 f, 15 % doubles |
| `h.look(frame, point, frames=4)` | saccade to a world point. **Eye contact = the camera's position after the hook move** (`scene.frame_set(14)`; `rig.cam_ob.matrix_world.translation`) |
| `h.breathe(f0, f1)` | chest scale cycle ≈ 3.5 s, runs under every pose |
| `h.head_point("head")` | world position for camera targets |

**Poses:** `apose, idle, idle_b, hands_hips, point_forward, shrug, shock, hand_chest, think, present, wave, arms_up,
lean_in, slump` — written as DIRECTIONS (out, forward, up) per limb, so they work on every body.
**Expressions:** `neutral, smile, big_smile, surprise, shock, fear, pain, disgust, sad, angry, thinking, worried,
determined, squint, eyes_closed` + visemes `v_A v_E v_O v_M v_F v_X` (simple talking, only when a character speaks).

## 3. Acting rules
- Frame 1 of a hook shot is ALREADY the reaction (never a resting pose then a reaction).
- One clear emotion per beat; the face leads the body by 4–8 frames; the body settles with a small overshoot.
- Idle life always: breathe + blinks + a small weight shift (`idle` → `idle_b` every 3–5 s) + eye darts.
- Eyes look at what matters (the object, then the lens on the hook/payoff).
- No gore, no injuries shown on the body; pain is a face + posture, the damage is shown in a clean cutaway.

## 4. Known limits (check at full size)
- Thin dark line can show at a short-sleeve hem; the ponytail hides in a pure front view (turn the head or camera ≥ 20°).
- Finger curl sign is not yet verified on every pose — check hands in close-ups.
- Large arm raises (arms_up) can stretch the shirt at the armpit — keep them brief or use a tank top.

## 5. APPEAL CHECK — every new person, before any shot (owner 2026-12-14: "pleasing, normal … not creepy")
Render a 3/4 portrait (`az -25`, 0.8 m, preview) AND a smile, look at them at full size, and pass all of these:
1. Eyes open and alive (iris + catchlight visible, no red/dark corners, lids not sleepy, lashes not eyeliner).
2. Brows soft, darker than grey hair, the woman's thinner and higher.
3. Hairline natural: no helmet edge, no square corners on women, no bald temples, nothing crossing the face.
4. No blotches, stripes, teal or grey streaks on skin or hair (rim colour on people = near-white).
5. The person reads as their gender and AGE at phone size (an adult woman is not a child).
6. Mouth at rest closed with a faint pleasant corner (REST_FACE); no teeth gap, no lipstick look.
7. Smile reaches the eyes slightly (cheeks + lid slit), never a grimace; shock/fear never ghoulish.
If any fails: fix it in `human.py` for EVERYONE (not one shot), log it in LESSONS.md, render again.
