# LENS, HEIGHT, ANGLE AND MOVE — what each one MEANS (Mastery 6/7, 2026-12-18)

Lens convention used by our code (`src/engine/camera/Lens.ts`): a full-frame camera turned on its side, so the 36 mm side of
the sensor is the frame HEIGHT. Vertical field of view = 2·atan(18/mm): 18 mm → 90° · 24 → 74° · 35 → 54° · 50 → 40° ·
65 → 31° · 85 → 24° · 100 → 20° · 135 → 15°. `fovFromMM(mm)` / `mmFromFov(fov)`.

## Lenses
| lens | feels like | use it for | never |
|---|---|---|---|
| 18–24 mm close | being THERE, energy, the world wraps round the face; distortion makes near things big | a giant from a boy's eyes; crowds you stand inside; establishing in depth; action | holy faces close (it makes faces look less trustworthy — Bryan, Perona & Adolphs 2012) |
| 35 mm | a person's own look at a scene | walking with someone, full shots, OTS with the world visible | — |
| 50 mm | neutral, honest | dialogue MS, reactions | — |
| 65–85 mm from further back | watching closely without intruding; respect | holy figures, faces at their key line, the answer | — |
| 100–135 mm far | a watcher's eye, compression: armies and crowds stack up, distance shrinks | the frightened army, scale of a host, POV from a hill | intimacy (it feels like spying) |

Changing the lens INSIDE a shot: a lens zoom (`lensZoom`) feels like an observer, not a move; a dolly-zoom (`dollyZoom`)
is a stomach-drop realisation — once per video at most, never on a holy face.

## Camera height (metres above the ground) — say it in the plan for every scale shot
- **0.3–0.8 m**: an animal's or a child's world; dread when looking up at a big thing.
- **1.3–1.7 m**: a normal person's eyes (a boy ≈ 1.4 m). The height for SCALE: the big thing is seen from here.
- **2–3 m**: a rider, a man on a wall; slight authority over the scene.
- **5–30 m**: a crane/jib — the place, the pattern of a crowd, a fallen body seen from above (defeat).

## Angle (elevation of the camera seen from the subject; − = camera below = looking up)
| elev | means | holy figure? |
|---|---|---|
| −35 … −20° | menace, overwhelming power, a giant | NO (max −18°) |
| −18 … −6° | authority, hope, the one with the answer (HOLY.teach −12°) | yes |
| −4 … +6° | equal, honest | yes |
| +8 … +25° | smaller, watched, burdened | NO in new videos (the stage 5 tools refuse from 15° up; older videos used it for grief) |
| +30 … +90° | pattern, defeat, aftermath, God's-eye | NO (a place with nobody holy in it: yes) |
| dutch 5–12° | chaos, a world wrong | NO |

## Moves (the meaning is the reason; write it in the plan)
| move | means | land it | rig / code |
|---|---|---|---|
| hold | let it land; dread; reverence ("ma") | — | breath drift only |
| push-in | a thought lands, attention tightens | on the key word | `pushIn` (H ×0.75–0.9) |
| punch-in | the stressed word hits | on the syllable | `punchIn` (never holy) |
| pull-out | isolation, consequence, scale revealed | after the word | `pullOut` |
| arc / orbit | a decision, a turn of thought | across the line of thought | `arc` 15–40° |
| crane up | hope, rising, what lies beyond | on the hope word | `crane`, `jibArc` |
| crane down | arriving, "here" | on the place word | `crane` |
| jib over foreground | awe, a world opening | when the lens clears the piece | `jibArc`, `craneReveal` (returns `clearsAt`) |
| truck with foreground | journey, searching, time passing (parallax) | — | `translate` + a piece within 0.5–2 m |
| follow | we go WITH them | — | `operate()` with lead room |
| tilt-up reveal | dignity or menace from the feet up | face on the word | `tiltReveal` |
| reveal from behind | the hidden thing uncovered | on its word | `revealFromBehind` |
| foreground wipe | a hidden cut: time/place moves on | the cut inside the body | `wipeWalker`, `wipeTime`, coverage ≥ 0.6 |
| rack focus | attention passes near ↔ far without a cut | the new plane sharp on the word | `rackFocus` + `stageFocus` → `World3DStage focus` |
| dolly-zoom | the floor drops out; a realisation | once per video | `dollyZoom` (never holy) |
| whip pan | meanwhile / cause → effect | blur hides the cut | `whipPan` (never into a holy CU) |
| handheld | urgency, chaos, being there | — | `shake3` profiles (reverent cap) |

## Scale kit (Rigs.ts)
- `scaleFrame({giantFeet, giantH, from, eyeY: 1.5, mm: 24, crownY: -0.03, feetY: 0.84})` → the camera at a boy's eyes that puts
  the giant's crown just above the frame top and his feet near the bottom (2.25 m away for a 2.9 m man at 24 mm). For a stronger
  "looking up" tilt (verticals converge upward) let the feet leave the frame: `feetY: 1.1`.
- `scaleReads(cam, giant, ref)` → ok only if the camera is below his eyes (≤ −5°) AND he is ≥ 1.35× a normal man at the same
  depth or cut by the frame top while the man stands whole. The Goliath v2 shots S2, S4, S9, S13 fail this.
- `giantRenderScale(h) = h/1.75` for ActingPerson renders inside Stylized3DEnvironment/World3DStage (Extra2D already uses
  `spec.heightM`). `giantTime(h) = √(h/1.75)`: a 2.9 m man takes ~1.29× longer per step/gesture (Froude similarity).
- Haze is a scale cue: far big things are paler (`hazeAmount`).

## Sources
Deakins (Hazlitt interview; NPR 2009) · Lubezki (British Cinematographer, ASC on Malick's dogma) · Kamiński (ASC Aug 1998,
Saving Private Ryan: shutter 45°/90°, ~90 % handheld) · van Hoytema (CineD 2023) · Kurosawa (akirakurosawa.info) ·
Patrick Lin, SIGGRAPH 2015 · Bryan, Perona & Adolphs, PLoS ONE 2012 · Kraft 1987, Memory & Cognition · Baranowski & Hecht
2018 (angle effects are smaller and mixed — use them, don't overrate them) · PremiumBeat "illusion of scale" · ASC on
Godzilla 2014. Full list with links: docs/research/MASTERY_2026-12/06_CINEMATOGRAPHY.md §8.
