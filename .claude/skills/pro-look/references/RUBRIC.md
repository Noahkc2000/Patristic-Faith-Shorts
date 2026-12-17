# The 12-point "top-channel look" rubric + the 2026-12-16 audit

Score each point 0 (amateur) / 1 (decent) / 2 (top channel) on full-size key stills AND a phone-size sheet. 20+ = top-channel
look; 14–19 = good with clear gaps; under 14 = fix before upload. Measured helpers: `python tools/qa_values.py <stills>`
(value masses, focal contrast, muddiness, colour hierarchy, shadow share), `python tools/qa_frames.py draft.mp4`.

| # | Point | 2 = top channel looks like | Measure / tool | Pro Look helps? |
|---|---|---|---|---|
| 1 | **Line** | silhouette heavier than interior lines, heavier on the shadow side; thinner with distance; no doubled or gapped outlines | full-size crop of every character | ✔ pro ink |
| 2 | **Character shading** | arms, sleeves and robes read round (designed shadow per part + occlusion); faces clean, no blotches; skin hue unchanged | full-size crop; `qa_skin_grade.py` | ✔ pro shade |
| 3 | **Palette** | one dominant colour family + one complementary accent per scene; not brown-on-brown | look at the phone sheet | partly (grade); mostly art direction |
| 4 | **Value structure** | 3–4 clear masses, squint test passes, shadow share ≤ ~55 % | `qa_values` value masses + shadow share | no |
| 5 | **Focal point** | the subject is the brightest-contrast AND most colourful thing; the eye lands there in < 0.5 s | `qa_values` focal contrast + colour hierarchy | ✔ hierarchy + pool |
| 6 | **Background detail** | finished, recognisable places; detail densest near the focal point; no empty mid-brown masses | scene-detail checklist | no |
| 7 | **Depth** | 3+ layers, haze with distance, foreground framing, camera moves through real depth | painted-light L0–L6 | no |
| 8 | **Light match** | one key direction shared by set and characters (rim = key colour, shadows away from it) | painted-light QA | ✔ (shadows follow `light.angle`) |
| 9 | **Texture** | subtle, on surfaces, travels with them, less on skin | full-size crop while the camera moves | no (rule) |
| 10 | **Turns & poses** | true 3/4 heads and bodies, readable silhouettes, natural hands | frame-critic, animation-physics 07 | no |
| 11 | **Text design** | one caption style, one label style, outlined lettering, no plates/boxes, inside the safe zone | `qa_ui_zone.py`, `qa_captions.py` | no |
| 12 | **Consistency** | same character, prop, card and colour look in every shot ("drawn by the same hand") | 1-fps sheet of the whole video | ✔ (one finish over everything) |

## Audit 2026-12-16 — Christmas (XmVideo), Wise Men (WmVideo), Hell (HellVideo): 30 stills, 10 per video

Machine (`qa_values`, 30 stills): colour hierarchy WARN 26/30 · shadow share > 55 % in 16/30 · muddiness FAIL 2 · value-mass
FAIL 1 · focal contrast FAIL 2.

| # | Point | Score | What the stills show |
|---|---|---|---|
| 1 | Line | 1 | clean, but ONE weight everywhere (outline = interior), so figures read as cut-outs |
| 2 | Character shading | 1 | one soft shadow tone; `formLight` barely visible at phone size; sleeves and robes flat |
| 3 | Palette | 0–1 | brown/orange on brown in almost every Christmas and Wise Men interior; Hell good where fire meets dark |
| 4 | Value | 1 | many frames > 55 % shadow; big empty dark floors (WM 200/800, Hell "FOREVER"/"ETERNAL") |
| 5 | Focal point | 1 | colour hierarchy WARN 26/30: the background is as colourful as the subject |
| 6 | Background detail | 1 | some finished places (Temple Mount, basilica); others flat card (cross-at-dusk hill, flat mountains) |
| 7 | Depth | 1 | layers exist; little haze/foreground framing in interiors |
| 8 | Light match | 1–2 | rim light matches the key; character shadows didn't follow it |
| 9 | Texture | 1 | surfaces mostly flat fills |
| 10 | Turns & poses | 1–2 | faces consistent and good; body 3/4 turns still weakest |
| 11 | Text design | 1 | captions strong; Hell's boxed text plates break the no-boxes rule |
| 12 | Consistency | 2 | characters, captions and props consistent across shots |
| | **Total** | **≈ 13–15 / 24** | |

**Biggest gaps (in order):** (1) colour hierarchy + brown-on-brown palette; (2) flat character shading and one line weight;
(3) empty dark masses / shadow share; (4) flat far planes in some exteriors; (5) boxed text plates; (6) a seam in the Hell
frame-0 sky at x ≈ 210 (a pre-existing bug, visible in the BEFORE frame too).

**After Pro Look on the same 10 compare shots:** colour hierarchy WARN 7/10 → 4/10 (PASS 3 → 6); shadow share unchanged (5 WARN
— that is composition); points 1, 2, 5 and 12 go up one step each → ≈ 17–19 / 24. Points 3, 4, 6, 7, 11 need art direction
in the scenes (SKILL.md §4).
