# Ultra T06 — Bodies that bend: what was built (part 1, 2026-12-18)

Research and numbers: `06_BODY_BEND_RESEARCH.md`. This file says what now exists in the code, how it was proved, and
what is still missing.

## 1. The problem
The rig's body was one stiff shape. People "stood like posts". The only weight shift was the whole figure swaying
about its feet, like a board. Real people stand on one leg at a time: the hips slide over that foot and that hip goes
up, the shoulders tilt the other way, the head stays level.

## 2. What was built
| Piece | Where | What it does |
|---|---|---|
| `spine` prop on Person (opt-in) | `src/characters/Person.tsx`, `src/characters/SpineWarp.tsx` | Bends the drawn body. Nine numbers: `shift`, `hipTilt`, `shoulderTilt`, `bend`, `twist`, `hipYaw`, `hinge`, `curl`, `drop` (+ `anchor` for a hand that holds on to the world). Without the prop the rig draws exactly as before. |
| Presets | `src/engine/motion/Spine.ts` | `contrapposto(k, side)` weight on one leg · `sideBend(deg)` a reach or lean · `chestTurn(deg)` chest toward a neighbour · `bowHinge(deg)` · `spineAdd`, `spineMix` · `stanceAt(keys, t)` weight moving from foot to foot at set moments · `idleStance(t, seed)` a person who shifts by themself. Holy figures are capped at 0.55, elders at 0.4, ordinary people may go to 1.4. |
| One-switch option | `LampRig stance="idle"` or `stance={[{at: 2.4, side: 'l'}]}` | Turns the bend on for one figure and switches the old whole-body sway off. **OFF by default: it is in `LAMPSTAND_PENDING` until the owner says yes.** |
| QA sheet | comp `SpineBendTest` (page 0 twelve poses, page 1 the same as black silhouettes, page 2 motion) | |
| Audit | `tools/qa_rig.mjs` | Understands a bent body: it judges each arm against the chest it hangs from. |

### How the bend is drawn (for whoever extends it)
The body drawing is not redrawn. It is cut into six bands, each with its own transform:
ground (fixed) → skirt (slides with the hips, hem level) → hip turn-over (thin) → belt block (tilts with the pelvis) →
waist (thin: one flank pinches, the other stretches) → chest block (tilts with the shoulders).
The wide bands are single pieces, so belts, stripes and hems stay straight. Only the two thin bands are split into two
triangles each. Eight copies of the body drawing per bending figure.

Three things had to be solved:
1. **Arms.** They are solved in the chest's own frame and then carried with the chest, so every arm rule (elbows at the
   sides, natural solver) still holds. A resting hand hangs straight down from its moved shoulder (the loaded-side hand
   ends up lower, as in life). `spine.anchor` keeps a hand on a staff or table where the scene put it.
2. **Head.** It rides on the moved neck and stays level.
3. **Seams.** A browser applies a clip-path to every shape inside separately, so at a soft clip edge the colour UNDER
   the top cloth leaked through as a hairline (measured: 22 % of the blue tunic showing through the gold mantle).
   The bands are therefore cut with masks, which cut the finished picture of the band, and they overlap by 3 units.

## 3. Proof
- Sheet `SpineBendTest` page 0, looked at full size: no seam lines, belts tilt with the hips, hands hang.
- Rig audit on page 0: **0 FAIL** (4 WARN that belong to the sheet: a row of people, a two-handed hold).
- Motion page probed on every frame, `--jumps`: **0** elbow or hand pops while the weight moves.
- Golden frames after the Person.tsx edit: see PROGRESS.md (every finished-video still must be identical).

## 4. Honest limits
- **Silhouette test (page 1): only partly passed.** The rig's body is about 2.5 heads tall and wide, so a true-to-life
  weight shift changes the outline only a little. Poses 3, 6, 7, 11 and 12 read clearly in black; 2, 4 and 10 are hard to
  tell from the stiff body without the inside lines (belt tilt, sleeve heights). That is why ordinary people may go to
  1.4. A taller body (T07) will make every one of these read better.
- **Legs.** Bare legs slant correctly with the hips, but the free knee does not bend yet and the free foot does not
  turn out. Under a long robe nothing of the legs shows.
- **A bow seen from the front** only shortens the chest. A real bow needs the side view (T05).
- **Seated, kneeling-on-heels, cross-legged, reclining, lying, prostrate bodies** (research §B4, poses 4–13): not built.
- **A diagonal sash** crossing the waist shows a small step when hips and shoulders tilt strongly against each other.
- **Cost.** A bending figure draws its body eight times. Fine for the two to six main people of a shot, not for crowds.
- **Twist** only narrows the chest. The buttons-and-midline slide of a true turned chest needs the drawn 3/4 body (T05).

## 5. Still to do in T06
Legs per garment length (free knee, turned-out foot, knees pushing the skirt) · the sitting, kneeling and lying bodies ·
pinch creases at the short flank · the cascade down to head, hands and cloth (now: hips, then shoulders 2 frames
later) · owner's yes, then `stance` on by default in `LampRig`.
