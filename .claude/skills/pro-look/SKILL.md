---
name: pro-look
description: The "top-channel look" standard for the Christian channel's ART STYLE and RENDERING — line quality (line weight that varies like a pro inker's), character shading (a designed two-tone shadow per body part, occlusion, top-light falloff, all brightness-only so skin never shifts), colour grades per mood, colour hierarchy (the subject is the most colourful thing), and the 12-point "top-channel look" rubric with the 2026-12-16 audit of the Christmas / Wise Men / Hell videos. Load it when building or finishing ANY Christian-channel video, when the owner says "professional", "expensive", "top channel", "polish", "looks flat / cheap / amateur", "art style", "line", "shading", "colour grade", and in the final picture QA. Code: src/engine/ProLook.tsx (opt-in <ProLook>), QA comp ProLookCompare, tools/qa_skin_grade.py.
---

# Pro Look — make the same characters and sets read like a several-hundred-thousand-subscriber channel

Owner goal (2026-12-16): *"visual enhancements … professional feel … anything I'm missing"* — **enhance, don't rework**. The
channel's identity stays: storybook faces, the shared `Person` rig, stylized painted/toon sets, bold captions, no halos,
holy figures in their icon looks. This skill adds the craft layer that separates a top 2D channel from an amateur one.
Research + sources: `references/RESEARCH.md`. Rubric + audit: `references/RUBRIC.md`. Owner summary:
`docs/research/PRO_LOOK.md`.

**The one idea:** top studios *design* line, shadow and colour on purpose (Klaus: up to eight light layers on every drawing,
one shared lighting reference for characters and backgrounds; Hilda: "drawn all by the same hand", contrast steers focus;
Hertzmann: silhouette strokes heavier than interior strokes). Our characters had ONE line weight everywhere and one soft
shadow tone; our frames were brown-on-brown with the background as colourful as the subject. Pro Look fixes those three.

## 1. Turn it on (one line)

```tsx
import {ProLook} from '../engine/ProLook';
// whole video (inside the composition, around the shot switcher; captions may be inside or outside — they are not touched)
<ProLook gradeMap={{trial: 'hellfire'}}>…</ProLook>
// one shot with a chosen grade + focal point (fractions of the frame)
<ProLook grade="lamp" focus={[0.5, 0.38]}>…</ProLook>
// characters only / finish only
<ProLook finish={false}>…</ProLook>     <ProLook ink={false} shade={false}>…</ProLook>
```
It works through two tiny hooks: `CharacterRig` wraps the BODY (not its floor shadow) in `<ProBody>`, and `SceneWrapper`
adds the grade + overlays. Outside `<ProLook>` both render **pixel-identical** to before (checked 2026-12-16 on XmVideo 20/760
and HellVideo 20: 0 changed pixels). Scenes that don't use CharacterRig/SceneWrapper (raw `<Person>`, custom wrappers) are
not affected — wrap new scenes in those base components (they are the channel standard anyway).

## 2. What each part does (and its knobs)

| Part | What you see | Knobs (`ink={{…}}`, `shade={{…}}`, `finish={{…}}`) |
|---|---|---|
| **Pro ink** | the outer line is ~1.6× heavier on the side AWAY from the key light and tapers to the normal weight at the sides; drawn over the edge so it is ONE line (no light gap from rims/AA) | `silhouette` 6 (rig units × scale; 0 = off) · `bias` 1 · `tint` 0 (colour holds — interior lines take a dark version of the colour under them; experimental, test on dark robes/hair first) |
| **Cel shadow per part** | every part the rig outlines (head, hair, sleeve, forearm, robe panel, hand) gets its own two-tone shadow side away from the key light: arms and robes read ROUND | `cel` 0.18 (shadow side at 82 %) · `celSoft` 0.05 |
| **Occlusion** | each part throws a soft shadow onto what lies behind it (under beard, sleeve over robe, head over neck) | `occlusion` 0.22 |
| **Top-light falloff** | figure ~12 % darker at the feet than the head → the FACE is the brightest part | `falloff` 0.12 |
| **Face zone** | cel + occlusion are cut to 20 % on the head so brows/eyes never throw blotches ("bruises") | `face` 0.2 · `headY` 560 |
| **Grade** | per-mood lift/gamma/gain + gentle S-curve + saturation; warm lights, cooler darks; replaces the old soft-light tint while on | `grade`: clean dawn noon golden dusk night lamp storm holy grief hellfire, or `'auto'` (from the SceneWrapper grade name: neutral→clean, revelation→golden, covenant→lamp, exile→night, trial→dusk, grief→grief; override per video with `gradeMap`) |
| **Colour hierarchy** | frame edges lose ~25–30 % saturation, the focal centre gains 4 % → the subject is the most colourful thing | `hierarchy` 1 (0 = off) · `focus` [0.5, 0.42] |
| **Key-light pool** | a soft pool of the light's colour on the focal area (light leads the eye) | `pool` 1 (0 = off) |

All character passes are **brightness only** (multiply by grey / black) → skin hue never moves (CLAUDE.md §7). The grades +
pool + centre boost are checked by `python tools/qa_skin_grade.py` (every preset: skin hue ≤ 4°, saturation ≤ 10 %; worst
3.1°). Change a preset → run it again; FAIL = don't ship it.

## 3. Rules (do / don't)

DO
- Wrap every NEW Christian-channel video in `<ProLook>` (auto grades) and pick a grade per scene from its colour key line
  (painted-light §3 step 0). One grade per scene, the same across its shots.
- Put the focal point where the face is (`focus`) when the subject is not near frame centre — the hierarchy and pool follow it.
- Dress the focal character in the most saturated colour of the frame (viral-polish hierarchy). Grades can only nudge;
  a grey hoodie in front of an orange wall stays the weaker colour. Mute the set instead (SurfaceMat ≤ 40 %).
- Keep the key light angle honest (`light.angle` on SceneWrapper/CharacterRig = where the light comes FROM): the heavy line,
  cel shadow and occlusion all fall on the far side from it. A wrong angle puts shadows on the lit side.
- Check at FULL SIZE (a face crop of every speaking character) and at PHONE size (216 × 384 sheet) before delivery:
  `node tools/stills.mjs ProLookCompare out/<dir> <frames> 1 '{"video":"xm","mode":"split"}'`.

DON'T
- Don't raise `cel` above ~0.25 or `face` above ~0.4 on storybook faces: blotches read as bruises/dirt (seen on Christ in
  the Hell hook before the face zone existed).
- Don't add a static paper/brush texture over the whole frame: when the camera moves it "swims" (shower-door effect).
  Texture belongs ON surfaces (painted-light `tex=`, `TexPath`) — Klaus's texture travels with the drawing.
- Don't stack the old `grade` tint and a pro grade (SceneWrapper already skips the tint when Pro Look is on).
- Don't use Pro Look on the Jobs / 3D (Hard to Fathom) / Stickman channels unless the owner asks — their own skills decide their look.
- Don't use `tint` (colour holds) on characters with near-ink-black robes or hair without a full-size check.

## 4. What Pro Look can NOT fix (the art-direction gaps — fix in the scene)
From the audit (`references/RUBRIC.md`): (1) **big empty mid-dark areas** — whole lower halves of brown floor, blank
backgrounds behind cards → fill the frame with what belongs (scene-detail) or frame tighter; (2) **brown-on-brown palettes**
— every Christmas/Wise Men interior is orange-brown → give each scene a complementary accent (a cool window, blue night
outside, a green plant, the character's coloured clothing); (3) **cards in dark boxes** ("SAME WORD = SAME LENGTH" plate) —
the no-boxes rule (2026-12-03): outlined lettering with soft shadow; (4) **flat far planes** (Golgotha hill as tiled disc,
pyramid mountains) → NatureKit / MountainRange / LimestoneCliff; (5) **visible panel seams** (Hell frame 0: a vertical seam
in the sky at x ≈ 210) — check every shot edge.

## 5. Cost
The character filter adds several blur/morphology passes per character per frame: ~+10–25 % render time on character-heavy
shots (Chromium software filters). The finish is one SVG filter on the picture + two backdrop-filter overlays. Fine for
Shorts; on long renders keep `--concurrency` as usual.
