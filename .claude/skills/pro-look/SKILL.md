---
name: pro-look
description: The "top-channel look" standard for the Christian channel's ART STYLE and RENDERING — line quality (line weight that varies like a pro inker's), character shading (a designed two-tone shadow per body part, occlusion, top-light falloff, all brightness-only so skin never shifts), colour grades per mood, colour hierarchy (the subject is the most colourful thing), and the 12-point "top-channel look" rubric with the 2026-12-16 audit of the Christmas / Wise Men / Hell videos. Load it when building or finishing ANY Christian-channel video, when the owner says "professional", "expensive", "top channel", "polish", "looks flat / cheap / amateur", "art style", "line", "shading", "colour grade", and in the final picture QA. Code: src/engine/ProLook.tsx (opt-in <ProLook>), QA comp ProLookCompare, tools/qa_skin_grade.py.
---

# Pro Look — make the same characters and sets read like a several-hundred-thousand-subscriber channel

## WHAT TO DO (five lines)
1. STOP: the shading and the line treatment wait for the owner's yes. Do not wrap a video in `<ProLook>`. (docs/RULES_CURRENT.md, "switches that are still OFF")
2. Light figures with the one light plan instead (`<Lit plan at>`): that one is approved.
3. Use section 4 today: fill empty dark areas, break brown on brown, no cards in boxes, no flat far planes, no seams.
4. To show the owner the look: comp `ProLookCompare`, and decision sheet 02 in `docs/decisions/PENDING_SWITCHES.md`.
   Still OFF. Since 2026-12-24 the only form on offer is the OUTER LINE ALONE, `<ProLook {...PRO_LOOK_CRISP}>`, and the advice to the
   owner is no. The shading passes are not offered any more: they shade a second time over the light plan (section 4b).
5. After his yes: section 1 to switch it on, then the rules in section 3.

On every draft with a person, walk the one-page people card: `.claude/skills/animation-physics/references/PEOPLE_CARD.md`.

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
WAITING (2026-12-24): this section is for AFTER the owner's yes. Until then no video is wrapped in `<ProLook>`
(docs/RULES_CURRENT.md "Added 2026-12-20 (Ultra Upgrade): newer rules that win, and switches that are still OFF").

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
- REPLACED 2026-12-24 (see docs/RULES_CURRENT.md "Added 2026-12-20 (Ultra Upgrade): newer rules that win, and switches that are still OFF"; Pro Look's shading and ink wait for the owner's yes: docs/decisions/PENDING_SWITCHES.md): Wrap every NEW Christian-channel video in `<ProLook>` (auto grades) and pick a grade per scene from its colour key line
  (painted-light §3 step 0). One grade per scene, the same across its shots.
- Put the focal point where the face is (`focus`) when the subject is not near frame centre — the hierarchy and pool follow it.
- Dress the focal character in the most saturated colour of the frame (viral-polish hierarchy). Grades can only nudge;
  a grey hoodie in front of an orange wall stays the weaker colour. Mute the set instead (SurfaceMat ≤ 40 %).
- REPLACED 2026-12-24 (see docs/RULES_CURRENT.md "Added 2026-12-20 (Ultra Upgrade): newer rules that win, and switches that are still OFF"; the one light plan per shot (`<Lit plan at>`) gives the light side; never set it by hand as well): Keep the key light angle honest (`light.angle` on SceneWrapper/CharacterRig = where the light comes FROM): the heavy line,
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

## 4b. What a real shot and newer evidence say (2026-12-24)
- **Measured on six finished shots, later the same day:** every new video lights its figures with the light plan, so Pro
  Look's own shading shades them a SECOND time. With it on, about a third of the picture gets about 8 % darker, a close
  face gets soft patches and a sleeve a second, ragged shadow band. A lighter shading (`cel: 0`) still darkened 7 to 33 %
  of the frame and dulled the faces in a close two-shot. The line alone, hard-edged (`ink.crisp`, weight 4), changes about
  1 % of the picture and leaves faces and cloth as published: weight 2.5 cannot be seen on a phone, 6 is heavy round a
  close head. That is `PRO_LOOK_CRISP` (src/engine/ProLook.tsx). It is small; it costs render time; my advice is no.
- **Fixed on the way:** the filter used to lay a pale plate under a figure that stands on a dark floor (the soft floor
  shadow was taken for part of the body). The mask now ignores faint parts of the figure. Nothing uses Pro Look in a
  finished video, so no published picture changed.
- **Seen on a finished close shot** (the furnace, 19.0 s, decision sheet 02): the face shading gets softer, which is
  pleasant; but the line treatment lays a soft dark band OUTSIDE the outline on the shadow side, so the crisp line of the
  channel's look reads slightly out of focus, and two tiny white specks appeared at the end of a headband. Recommended to
  the owner: keep it off until a version without the outer band has been seen beside it.
- **How artists really vary a line** (Goodwin, Vollick, Hertzmann, NPAR 2007; strong): thicker for bigger and nearer forms
  (torso over legs over arms over fingers), thinner toward the light, thicker under a form; INSIDE lines taper at their
  ends, the OUTER contour mostly does not. That disagrees with thickening and softening the outer line. Not built.
- **Where one shadow tone goes** (Gurney 2010; certain): its edge sits on the turning line of each part, at right angles
  to the light, not at an even distance from the outline; with a second tone to spend, spend it on CONTACTS (under the
  chin and beard, a sleeve round the wrist, an arm on the body, the hem over the feet). Not built.

## 5. Cost
The character filter adds several blur/morphology passes per character per frame: ~+10–25 % render time on character-heavy
shots (Chromium software filters). The finish is one SVG filter on the picture + two backdrop-filter overlays. Fine for
Shorts; on long renders keep `--concurrency` as usual.
