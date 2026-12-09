# Channel assessment — 2026-12-09 (moment_v2 + every skill and tool)

Asked by the owner: "a very hard and long assessment … see what needs to be fixed, improved or what could be added that would
get my channel top notch in the animation." Done while the owner was at work. Everything new is OPT-IN: no existing video changes
when re-rendered.

## 0. The short version
**What already works well:** the story structure and hook, the colour script (gloom → night → bright garden → dusk → dawn), the
pacing (16 shots in 41 s, something changes every ~2.5 s), the captions, the sound levels (−14 LUFS), reverent faces, the
painted skies, the rolling-stone and tomb logic, and the 2D-characters-in-3D-sets system itself.

**What holds the channel back from "top notch", in order of impact:**
1. **The 3D nature looks cheap.** Trees look like broccoli or mushrooms, flowers like tiny mushrooms, cliffs and tomb walls like
   cardboard boxes, distant mountains like pyramids. This is the biggest gap between us and the stylized channels you like.
   → **Built:** Nature Kit v2 (see §3).
2. **Dull shots at the most important moments.** The last 6 seconds (the payoff line) played over a plain beige wall, and the
   resurrection reveal at 0:32 was washed out by a big glow. The payoff shot should be the richest picture in the video.
   → **Built:** an automatic picture checker that flags these shots, and a v2 of the ending shot (§3).
3. **Proportions.** Our characters have huge heads (only about 2.4 heads tall). Props were sized to the head, so they came out
   giant: Paul's quill was the size of a 1.2 m stick.
   → **Built:** the measured proportion table and a new frame-critic skill (§4).
4. **Characters look flat compared to the lit 3D sets.** The faces are good, but some details read wrong on a phone: hard
   cheek lines that look like scars, beards that hang like a bib, and fists at the sides.
   → **Built:** a soft-cheek option. The rest are recommendations (§2).
5. **The rulebook contradicts itself.** CLAUDE.md is ~127 KB (about 32,000 words, read on every message) and still holds old
   rules next to the rules that replaced them (captions at the top vs at 62–72 %, no music vs story score, crossfades vs no
   crossfades…). That causes mistakes.
   → **Built:** `docs/RULES_CURRENT.md`, one table of what wins (§5).

## 1. Frame-by-frame review of moment_v2 (what I saw at full size)
Images: `docs/assessment/img/`.

| Time | Shot | Problem | Why it reads wrong |
|---|---|---|---|
| 0:00–0:01 | Thief close-up (hook) | Very dark, low contrast (qa_retention also warned); a long tan curve on his cheek | The cheek line is the "hollow cheeks" stroke. At this size it reads as a scar or rope mark |
| 0:00, 0:06 | Thief on the cross | The rope coils float as separate rings beside the wrists | Ropes should wrap the wrist and the beam together |
| 0:02–0:05 | Golgotha wide | The city is plain grey boxes; the ground is flat brown with sparse grass | No texture, windows or roofs at this distance; it reads as cardboard |
| 0:05 | Mary | Her hands cross in an X at the chest | The rules already ban this pose because it reads as folded arms |
| 0:10–0:13 | Christ close-up | The beard runs down the chest like a dark bib; the hair edges are boxy | Icons show a shaped beard that ends at the upper chest |
| 0:16–0:21 | Paul writing | The quill is about 4× real size; a hard-edged lamp-glow circle shows on the wall; the Scripture card touches his head; a dark floor shadow under the desk looks like a hole | Props sized to the oversized head; glow drawn as a flat disc |
| 0:22–0:24 | Paradise gate | Trees are blobs; the far mountain is a pyramid; flowers look like mushrooms; doors are flat planks | Primitive shapes with no natural detail |
| 0:25–0:29 | Thief at dusk | Good light and mood. Fourth close-up of the same thief | The callbacks need a new angle (the rule exists; I didn't apply it strongly enough) |
| 0:30–0:33 | Tomb reveal | The tomb is a plain plaster box; the glow washes out the doorway and the figure; a stray dark stick crosses the top-left | Bloom too big, no dark frame around the reveal, a tree trunk poking into frame |
| 0:34–0:41 | Tomb row (payoff) | Half the frame is a flat beige wall; the trees look like brown mushrooms; the boulders on top look stuck on | The weakest picture carries the strongest line |
| 0:36–0:38 | Thief and Christ in paradise | Both stand stiffly with fists at their sides; the trees behind look like blobs | Rest hands should be relaxed and open; one hand should do something (a palm toward the thief, a hand on his shoulder) |

`python3 tools/qa_frames.py moment_v2.mp4` now finds these by itself: DULL at 0:34–0:41, SOFT at 0:32 and 0:40, plus the dark
hook at 0:00–0:06.

## 2. Characters, acting and movement — recommendations
These are the next steps to plan with you, because they change how characters look in every video. I didn't change any default.
1. **A true 3/4 head (the biggest character upgrade).** Today `turn` only slides the face features, so every head is basically
   front or back. Top 2D channels draw 3 head angles (front, 3/4, profile) and swap between them in 2–3 frames on head turns.
   That alone makes acting look professional. Cost: a few hours of rig work plus a test sheet. Recommended next build.
2. **Light the characters like the set.** `formLight`/`rim` exist but are subtle. Add one cel-shadow band on robes and faces on
   the side away from the key light, matching the set's shadow colour (painted-light §8). The characters will look like they are
   *in* the place, not on top of it.
3. **Hands at rest:** open, relaxed hands with visible fingers, never fists by default. In a two-person shot, give one hand of
   each person a job (a palm turned toward the other person, a hand on a shoulder, holding the cross).
4. **Beards:** shorter, shaped beards that join the hair at the sideburns, with a lighter inner tone, so the beard isn't a flat
   dark bib.
5. **Cheek and age lines:** use `face.hollowSoft` (new: a soft shade instead of a hard line) on any close-up.
6. **Ropes and nails:** draw ropes wrapping the wrist AND the beam (two or three turns that cross over the arm), not rings in the air.
7. **Callbacks:** when the same character returns (the thief appears 4 times), change the angle each time (low 3/4, high over the
   shoulder, profile against the sky).
8. **Motion:** the rigs already breathe, blink and shift weight. What's missing is *intent*: one clear gesture per sentence
   that the line motivates, with anticipation and settle (biomechanical-acting). The crucified figures can't use their arms, so
   give them head and torso acting instead: a lift of the chin, a breath in before speaking, a turn toward the other man.

## 3. What I built for backgrounds (opt-in, tested)
`src/engine/NatureKit.tsx`, test comps `NatureKitTest` and `MomentV2Test`:
- **`CanopyTree`** (olive, fig, terebinth, cypress, almond). It uses the standard stylized-foliage technique, *spherical normal
  transfer*: the whole canopy shades as one soft mass with a sunlit side and a shadow side. One outline goes around the outside
  only (no lines between lumps), small leaves break the edge, and olive trunks are split, twisted and flared.
- **`FlowerMeadow`** (anemone, chamomile, poppy, cyclamen, mustard): real petal cups with dark or yellow centres, thin stems and
  leaf rosettes, growing in clumps. Drawn about 1.8× real size so they read on a phone.
- **`LimestoneCliff`**: Jerusalem limestone with wavy rock beds, overhanging ledges, cracks, buttresses, grey run-off streaks,
  ochre stains and a rounded top. Doors are cut into a smooth, set-back facade, as the first-century tombs really are.
- **`FarRange`**: distant mountain ridges that fade into the haze (replaces cones and pyramids).
- **Ending shot rebuilt with the kit** (`GolgothaSet v2`, `S16 v2`): see `img/endshot_v1_vs_v2.png`. The plain wall becomes a
  layered limestone cliff, the mushroom trees become olives, and the flower dots become anemones and chamomile.
  To use it in the real video, add `v2` to the tomb shots and re-render those ranges (about 15 minutes of render). Say the word.

Known limits: in extreme close-ups the canopy still shows a few darker leaf cards. The rolling-stone guide walls are still
plain boxes; they should become rough rock in the v2 look.

## 4. New skill and tools
- **`.claude/skills/frame-critic/`** (both channels): the 15-minute full-size review I did here, written down as a routine
  (12-point rubric: silhouette, values, focal point, detail, proportions, contact, light match, edges, artifacts, faces, hands,
  captions), the **measured proportions** (400 rig units = 1 m; heads are oversized, so size props to the HANDS), and a prop and
  architecture size table (quill, codex, lamp, staff, crosses, tomb doors, olive trees, rock beds…).
- **`tools/qa_frames.py`**: automatic picture check (DULL / SOFT / WASHOUT / MURKY / NOFOCUS / DARKVOID every half second).
  Tuned on this video so it flags the shots I flagged by eye.
- **Opt-in fixes:** `face.hollowSoft` (soft cheek shade) and `QuillHeld s` (pass `s={0.27}` for a true-size quill).
- **The main skill updated** (apostolic-shorts): removed stale rules (captions at top ≈ 430, "samples first", held ending,
  1.5 s fade-out, long descriptions, old SFX rules) and pointed it at the frame critic and the nature kit. The painted-light
  skill got a Nature Kit section, and LESSONS.md got the assessment lessons.

## 5. The rulebook
- `docs/RULES_CURRENT.md`: 21 topics where CLAUDE.md contradicts itself, with the rule that wins (newest dated rule). CLAUDE.md
  now points to it at the top.
- **Recommendation (needs your OK):** shrink CLAUDE.md. Move the long corrections log and the Stickman spec into the skills
  (they are already mostly copied there) and keep CLAUDE.md to about 10–15 KB of "always" rules plus pointers. Every message
  would carry ~25,000 fewer words of old rules, so you'd get fewer mistakes, faster answers and less usage. I didn't do this
  without asking, because it's your master file.

## 6. Priority plan for the next videos
1. Use NatureKit v2 for every outdoor set (trees, flowers, cliffs, ranges). *Built.*
2. Run `tools/qa_frames.py` and the frame-critic rubric on every draft; the payoff shot must pass with no DULL flag. *Built.*
3. Build the 3/4 head views for the rig (§2.1). *Next build, needs your OK on the look.*
4. Cel-shadow band and set-matched light on characters (§2.2).
5. City and architecture kit like the nature kit: textured Herodian ashlar walls with margins, flat roofs with parapets,
   windows, doors and stairs, so distant Jerusalem isn't grey boxes.
6. Shrink CLAUDE.md (§5).

Sources for the techniques: Ghibli-style 3D foliage and sphere-normal transfer (BlenderNation "Creating Ghibli Trees in 3D";
80.lv stylized vegetation articles; "Anime Foliage Pipeline" tutorial); head-turn arcs and staggered head articulation
(Tuts+ head-turn tutorial; Animation Mentor on secondary mouth action); first-century Jerusalem tombs, rolling stones and plants
from `src/lore/` (02 architecture, 03 landscapes and plants, 04 staging).
