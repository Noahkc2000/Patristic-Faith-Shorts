---
name: pro-vfx
description: Christian channel — the professional SPECIAL-EFFECTS + FINISHING layer (owner brief 2026-12-16). Load it before adding or fixing any light effect (god rays, glow, bloom, halation, light wrap, lamp/fire light), any particles (dust, embers, sparks, smoke, incense, snow, holy light motes), compositing depth (haze, heat haze, foreground occluders, bokeh), transitions (ink wipe, light-leak cut, match cut — never crossfades), impact moments (trauma shake, shockwave, smear echo, flash, speed lines, chromatic pulse), the colour grade / colour script, and Scripture-card text effects (scroll unroll, sheen, kinetic slam). Holds the research (what top studios do and why), a usage table with how-often limits, the reverence rules for divine light (never a halo), scene recipes and the audit of recent videos. Code: src/fx/pro/ (all opt-in; old videos render unchanged). QA composition ProVfxTest.
---

# Pro VFX — effects and finishing that look made by a studio

The owner's brief (2026-12-16): research what top channels and studios use for special effects and finishing, audit our
videos, and build a professional, **opt-in** kit. This skill is the result. Plain-English summary for the owner:
`docs/research/PRO_VFX.md`. Research with links: `references/RESEARCH.md`. Scene recipes: `references/RECIPES.md`.
Audit of christmas / wisemen / hell / unforgivable: `references/AUDIT_2026-12-16.md`.

## 0. The one idea behind all of it
**An effect is light, air or energy that something in the story CAUSED.** Studios (Klaus, Arcane, Wolfwalkers, Spider-Verse,
BibleProject, Kurzgesagt) never add an effect "to look cool"; a lamp lights the faces near it, heat bends the air above a
fire, a stone landing shakes the camera once. When the cause is on screen and the effect obeys it, viewers read
"expensive". When an effect has no cause, or every shot has one, it reads "template". So:

1. **Motivate** — name the cause before choosing the effect (this lamp, that sunrise, His presence, the block landing).
2. **Light lights things** — every light source in frame changes the pixels around it (pool, rim on people, glow).
3. **Depth in three layers** — far (small, sharp, slow, hazy), mid (the action), near (few, big, blurred, fast).
4. **Restraint** — if a viewer can name the effect, it is too strong (chromatic aberration, grain, bloom, shake).
5. **Budget** — big moments are rare: ≤ 2 impacts, ≤ 2 special transitions, 1 light-leak per video (§3).

## 1. Reverence rules (WIN over everything here)
- **Never a ring, disc or circular glow at a holy figure's head.** Divine light = broad rays from a segment of sky above
  (the Byzantine "open heaven") and/or `DivineBloom` — a tall soft glow behind the WHOLE figure, centred at chest height.
- `GodRays` with `holyHead={[x, y]}` pushes the ray source ≥ 380 px above that head, so rays never fan out of it.
- `LightWrapG holy` — the wrap comes only from the side; the crown of the head gets no light at all (checked at full size).
- Fire near holy figures: the `holy` Flame palette (white-gold) for the burning bush / Pentecost; **no embers or smoke on
  holy figures** (it reads as burning). Pentecost = tongues of flame ABOVE the heads, separate, never a ring.
- No gore, no impact effects on holy figures (no shake hitting Christ, no smear on a holy body, no speed lines at His face).
- No deep thuds / sub-bass with any effect (owner 2026-12-12). Effects pair with soft real recordings: whoosh, shimmer, cloth.
- Hell/judgment fire: darkness and fire together (Hell v2 rules), spooky through smoke and shadow, never gore.

## 2. The kit (`import {…} from '../fx/pro'`) — every piece is a pure function of time `t` (seconds) or `frame`, seeded
| Need | Component | Key props | When / how often |
|---|---|---|---|
| Sun / window / heaven rays | `GodRays` | source, angle, spread, length, count, opacity 0.15–0.45, `holyHead`, reveal | dawn, sunsets, a window in a dark room, theophanies. 1 ray set per shot; opacity ≤ 0.45 |
| Holy presence | `DivineBloom` | x, feetY, height, k (envelope) | Christ revealed, angels, the Transfiguration, Resurrection. Behind the whole figure. Rare = special |
| Character in the set's light | `LightWrapG` | from (light direction°), width 6–10, strength 0.3–0.55, `holy` | backlit / rim-lit shots. Characters otherwise look pasted on |
| Lamp / fire light on the floor | `LightPool` + `lampFlicker` | x, y, rx, ry, o | EVERY lamp, candle, brazier, fire in frame |
| Hot highlights glow | `Halation` (wrap the shot) | threshold 0.6–0.8, halation 0.3–0.8, bloom 0.1–0.35 | night windows, fire, sunsets, Resurrection light. Not on every shot (one blur per frame) |
| Fire | `Flame` | w, h, tongues, palette fire/holy, onTwos | braziers, lamps (small w), burning bush (holy). Drawn on 12 fps like hand-drawn FX |
| Sparks | `EmberField` | x0, x1, y, height, count, wind | any fire bigger than a lamp; hell; burning cities. Never on holy figures |
| Smoke / incense | `SmokeColumn` | height, spread, wind, lit, shade, lightFrom | censers, altars, Temple, fires, sacrifices, burning cities |
| Snow | `SnowFall` | amount, wind, gust | winter / Christmas exteriors (3 depths, gusts, tumbling flakes) |
| Holy light motes | `GraceMotes` | cx, cy, rx, ry, n, k | inside a divine beam, the manger, a healing — slow rising gold motes (dust in light) |
| Out-of-focus lights | `BokehField` | n 5–12, region, colors | night scenes with lamps/candles/city, near layer, edges only |
| Air between layers | `DepthHaze` | y, h, color = sky haze, o | every exterior with ridges; between each depth band |
| Heat bending the air | `HeatHaze` (wrap) | x, y, w, h (just ABOVE the flame), amount 3–6 | braziers, ovens, desert noon, furnaces |
| Something close to the lens | `ForegroundFrame` | kind olive/pillar/drape/grass/doorway, side, parallax, blur | establishing + moving shots; parallax sells depth. Never over faces |
| Change of world (now→then, story→Scripture) | `InkWipe` | a, b, at, frames 14–22, origin | ≤ 2 per video, on a beat |
| Change of time / turn toward hope | `LightLeakCut` | a, b, at, frames 12–16, palette holy/film/dawn | 1 per video; the cut hides at the peak |
| Shape rhymes with shape | `MatchCut` | a, b, at, anchorA, anchorB, flash | loaf → moon, stone → tomb stone, eye → star. Plan it in the shot list |
| A real heavy impact | `Shake` + `traumaShake` | hits [{at, trauma}], preset gentle/heavy/rumble | blocks landing, gates breaking, an earthquake. ≤ 2 per video |
| Air pushed out by impact | `Shockwave` (wrap) | at, cx, cy, maxR, frames | the heaviest impact only (the stone sealing the tomb, the Temple veil) |
| Exposure punch | `ImpactFlash` | at, frames 2–4, peak ≤ 0.7 | with Shockwave; never pure white > 2 frames (owner: washouts) |
| Fast thrown thing | `SmearEcho` | render(t), copies 3–4, spacing | a thrown stone, a falling tablet, a swung tool — stepped echoes, not blur |
| Revelation push | `SpeedLines` | cx, cy, k, clear | a "wait, what?" push-in on a Scripture word. Never on a face |
| Lens hit | `ChromaticPulse` (wrap) | at, frames 4–6, px 3–6 | together with an impact only, ≤ 6 px |
| Colour script | `GradeArc` / `Grade` | keys [[t, look]], blend; LOOKS dawnGold, amber, coldDoubt, trial, night, cinema | one arc per video, planned with the colour script. All looks pass `skinCheck` (hue ≤ 5°, sat ≤ 10 %) |
| Scripture card | `ScrollUnroll` + `SheenText` | k (0→1 unroll), text | verse reveals; reference in gold with one sheen pass |
| Key word slam | `KineticSlam` | text, at, size | one or two key words per video (not every caption) |

Existing pieces still used (unchanged): `SceneWrapper` (handheld drift, grain 3.5 %, vignette 18 %, grade tints, particles,
rack focus, `WhipCut`), `LoopWhip`, `SubframeBlur`, `src/fx/Weather.tsx` (Rain, Fog, Lightning…), `src/fx/Sky.tsx`,
`CharacterRig light / rim / lightWrap`. The pro kit adds to them; it does not replace them.

## 3. Budget per 30–55 s Short
- Light: every source lights something (100 % of shots with a source). Halation on ≤ 1/3 of shots.
- Particles: 1 system per shot (2 if one is far + one near). Dust/motes only in light; embers only near fire.
- Special transitions: ≤ 2 (ink, light-leak, match). All other cuts are hard cuts / whip pans (CLAUDE.md §4).
- Impacts (shake+shockwave+flash): ≤ 2, only for real physical events. Holy moments get light, not shake.
- Text FX: 1 Scripture card + ≤ 2 kinetic key words.
- Grade: ONE arc for the whole video (dark/cold → warm/gold is the default; CLAUDE.md §8).

## 4. Workflow
1. In the shot list add an **FX column**: for each shot, the cause → the effect → the component (or "none").
2. Build with the kit; pass `t` from `frame / fps` and keep seeds stable per shot.
3. Render the shot's key stills at FULL size. Check: does light land on people? Any ring at a holy head? Is the effect
   nameable (too strong)? Does fire read at phone size? Any edge line / ghost / grey fog?
4. Run the normal QA (`tools/qa_all.py`). Effects must not push captions out of their band or cover faces.
5. Re-check `skinCheck` for any custom `Look` you write: `npx tsx -e "import {skinCheck} from './src/fx/pro/Grade'; …"`.

## 5. Known limits (honest)
- SVG/CSS filters render in Chrome headless: Halation, HeatHaze, Shockwave and LightWrap each cost a full-area blur —
  use them where they matter (render time goes up ~10–30 % per filter on a full frame).
- `Halation` and `Grade` work on HTML/whole pictures; `LightWrapG` works on SVG groups (rig characters).
- `LightLeakCut` over a very cold blue shot passes through a warm beige for 1–2 frames before the gold peak (by design the
  picture is sepia-warmed; acceptable, but prefer it on warm or mid shots).
- Remotion's own WebGL `@remotion/light-leaks` exists (needs `--gl=angle`); our SVG version needs no WebGL.

QA: composition `ProVfxTest` (15 sections × 2 s, test frame `i·60+40`). Stills from 2026-12-16 checked at full size.
