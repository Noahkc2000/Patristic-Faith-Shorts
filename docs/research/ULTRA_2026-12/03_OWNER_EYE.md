# T03 — The owner's-eye mapping: every correction → the guard that stops it (2026-12-18)

**What this is.** Every correction the owner has made (the Corrections log in `CLAUDE.md` and all 1,084 lines of
`.claude/skills/apostolic-shorts/LESSONS.md`, plus `references/LESSONS.md`) was read, grouped and counted. For each kind
of mistake this file says which guard fits best and whether a check for it already exists.

**The by-eye sheet** made from this table: `.claude/skills/frame-critic/references/OWNER_EYE_CHECKLIST.md`.

**How the counts were made.** "Times" = the number of separate review rounds (a video version, a thumbnail or banner
review, or a hard self-review) in which that kind of mistake was raised. They were tallied by reading, so treat them as
close estimates (± 1–2), good for ranking, not exact statistics. About 150 distinct corrections fell into 105 kinds.

**Guards**
- **(a) RIG** — make it impossible by construction (the rig or a component refuses or repairs it).
- **(b) CODE** — detect it before render from the scene's own data (targets, poses, props, positions, timings).
- **(c) PICTURE** — detect it in rendered frames (pixels, OCR, ID mattes).
- **(d) EYE** — a line on the by-eye checklist (or a "fresh eyes" subagent that did not build the video).

**What exists today** (read from the tools' own headers):
`code_check.py` hook (Math.random, Easing.linear, literal `hands={{l:[..],r:[..]}}` targets, six forbidden expression
names on holy figures, mirrored Christ blessing, QuillHeld) · `qa_pose.ts` (NAMED poses only: shoulder > 60°, elbow up,
unparented props) · `qa_arm_targets.ts` (explicit targets, typed in by hand; not in `qa_all.py`) · `qa_lipsync.py`
(who moves a mouth per shot) · `qa_captions.py` + `qa_shots.py` CAPFACE (skin pixels in the caption band) ·
`qa_ui_zone.py` (OCR words in the bottom 22 % / right 15 %) · `qa_frames.py` (DULL / SOFT / WASHOUT / MURKY / NOFOCUS /
DARKVOID) · `qa_values.py` (squint test on stills) · `qa_video.py` (static > 4 s, crossfades) · `qa_motion.py` (camera
pops, linear moves, jitter, snaps, frozen subject, all-stops) · `qa_shots.py` (REPEAT, DEADCAM, HOOK, shot lengths) ·
`qa_continuity.ts` (180° line, 30° rule, on the PLAN; not in `qa_all.py`) · `qa_eyetrace.py` · `qa_skin_grade.py` (grade
presets only) · `qa_audio.py` (digital silence, effects vs voice, < 120 Hz, tones, LUFS) · `qa_phone_mix.py` ·
`qa_pacing.py` (first word, dead air, wrap-up words) · `qa_sound_sync.ts` (footsteps) · `qa_script.py`, `qa_claims.py`,
`hook_scorecard.py`, `qa_first2s.py`, `qa_retention.py` · engine functions not wired into QA: `measureSkate`,
`auditWalk`, `auditGestures`, `reachCheck`, `auditVisemes`.

---

## 1. The mapping table

### 1.1 Arms
| # | Correction | Times | Seen in | Guard | Existing check | Proposed detector |
|---|---|---|---|---|---|---|
| A1 | Elbow folded into the stomach/chest, flared like a wing, chicken wing, "bent the wrong way" | 12 | moral v1.1, canon v1, canon v2, prayer v1, war v2, moment v1, forgive v1, unforgivable v3, santa v1, goliath v3.2, canon thumb, banner | a + b | PARTIAL: code_check (literal targets only), qa_arm_targets (manual), qa_pose (named poses) | T09-1 arm solver; T09-2 `arm-audit` on the SOLVED arm, every frame |
| A2 | Forearms crossed in an X (face, chest, belt); praying hands read as folded arms | 8 | ark, prayer v1, prayer v2, forgive v1, unforgivable v3, christmas v4, santa v1, banner | a + b | NONE | T09-2 `forearm-cross` (segment intersection l-forearm × r-forearm) |
| A3 | The arm NOT doing the action left crooked / on the hip / stale target | 4 | goliath v3.2, goliath v3.3, trinity v3, pro audit | a + b | NONE | T09-2 `free-arm` (non-acting hand not within rest zone and not tagged) |
| A4 | Twin mirrored arms; two people with the same arm pose | 3 | pro audit, trinity v3, wise men | b | NONE | T32-7 `twin-pose` |
| A5 | Arms falling through a desk / bench instead of resting on it | 5 | canon v1, sack, moment v1, joseph v2, banner | a | NONE | T09-1 a `<AtSurface>` wrapper (body → surface → arms) + T09-3 `through-surface` |
| A6 | Hands near the belt read as "hands on hips" | 3 | forgive v1, forgive v6, goliath v3.2 | b | NONE | T09-2 `hips-zone` (hand in [±95..125, −255..−285] untagged) |
| A7 | Forearm too long in a close-up / POV arm across the frame | 3 | moral, forgive v6, goliath v3.1 | a + c | NONE | a `PovHand` length cap; T09-4 matte: forearm length / hand length > 2.2 |
| A8 | Overhead hand clamped onto the face (rig reach limit) | 1 | goliath v1 | b | NONE | T09-2 `over-reach` (target above y −590 → clamp lands in face box) |
| A9 | Swing / wind-up path brings arms across the face | 2 | pack 2, war v2 | b | NONE | T09-3 `face-cross` sampled along the whole move |
| A10 | Shoulders boxy, arms leaving from inside the chest | 2 | unforgivable v3, santa v1 | a | DONE opt-in (`roundShoulders`) | put in the one-switch preset (T04) |
| A11 | Raised arm hidden under a headcloth | 1 | 2026-12-03 | b | NONE | T09-3 layer rule: hand above shoulder + `head` cloth on Look |
| A12 | Mirrored blessing (wrong hand) | 1 | 2026-12-03 | b | code_check | — |
| A13 | Gesture the moment does not need; arms tangled by an added gesture | 2 | moral, prayer v2 | d | NONE | checklist |
| A14 | T-pose bodies on crosses | 1 | moment v3.1 | a | DONE opt-in (`hang`) | lint: `pose="cross"` without `hang` |

### 1.2 Hands
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| H1 | Mitten / blob / sausage hands; fingers not separate | 5 | moral v1.1, joseph thumb, assessment, goliath v2, mastery brief | a + c | DONE opt-in (`hands:'defined'`, `handModel:'true'`); no counter | T04 preset; T32-11 finger counter on rendered hands ≥ 40 px |
| H2 | Hands the wrong size for the person | 3 | manger, moral, mastery brief | a | PARTIAL (`handSize`) | T09-2 `hand-scale` (hand length ÷ forearm length outside 0.85–1.2 at the shot's framing) |
| H3 | Wrong side of the hand: back for palm; open hand reads as a wave / high-five | 7 | trinity v3, unforgivable v3, hell v3.2, goliath v3, v3.1, v3.3, war v2 | a + b | NONE | T09-1 solver takes an INTENT (offer, stop, cheer, point, let go…) and returns palm facing + shape; T09-2 `wave-risk` (open hand, fingers up, at/above shoulder, untagged) |
| H4 | Empty grip / invisible book / strap not drawn | 4 | 2026-12-03, canon, joseph v2, christmas v3 | b | PARTIAL: qa_pose "floating props" (named poses) | T09-2 `empty-grip` (shape grip/fist/pinch with no `hold` child and no declared target object) |
| H5 | Grip does not really hold (fingers along the shaft, pole beside the fist, pen upright in a fist, stone on top of the palm, stacked fists on a tool) | 8 | moral, sack v3, canon v2, war v2, joseph v2, wise men, goliath v2, v3.1 | a | PARTIAL (tool-handling cards, true-hand grips) | T10 grip library keyed by object; T09-3 `grip-fit` (prop grip point within 12 units of the fist centre; shaft axis through the fist) |
| H6 | Two hands crossing or stacked on a desk / one object | 3 | banner v2, banner v3.1, moment v1 | b | NONE | T09-2 `hands-apart` (hand centres < 1 hand-width apart and not a tagged clasp) |
| H7 | A hand on the wrong body spot (eye instead of ear; shoulder above the beard line) | 3 | war v1, war v2, unforgivable v3 | a | PARTIAL (`handOn`, `touchTarget`) | T09-3 `touch-miss` (PALM centre vs the target part's box) |
| H8 | Floating fists with no owner in a close-up | 1 | moral | d | NONE | checklist |
| H9 | Hand through a book cover | 1 | moral | a | DONE (`GospelHeld`) | T09-3 covers new props |
| H10 | "Wooden hand": dark ink lines inside a close-up hand; fists instead of relaxed hands | 3 | manger, moment v3, assessment | a + d | NONE | checklist |
| H11 | Prayer hands under the chin | 3 | ark, prayer v1, prayer v2 | a | PARTIAL (`Kneeling` parts) | lint: `handShape 'pray'` with hand y above the chest line |

### 1.3 Through, in front, floating
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| T1 | A limb or prop crossing a face (spear, staff end, scroll, branch, held page) | 6 | pack 2, one letter v3, canon v2, prayer, war v2, goliath v3.3 | b + c | NONE | T09-3 `face-cross` · T09-4 matte `face-covered` |
| T2 | A hand visible where real life hides it (shield front, behind a jar, person drawn in front of a table) | 4 | sack v4, forgive v6, wise men, goliath v3.2 | b + c | NONE | T09-3 `should-be-hidden` (prop declares `hidesHand`); T09-5 2D-person-behind-3D-piece |
| T3 | Objects passing through each other or a surface | 4 | fig v1, lookdev, canon v1, goliath v3.3 | b + c | NONE | T09-3 `through-surface`, `prop-overlap` |
| T4 | Floating things (props, lamp, torches, lids, dish on a thin stand, back row, buildings, leaves, lifted hat, shadow on a desk front) | 11 | moral, canon v2, manger, fig v2, fig v3, joseph v2, moment v3.1, hell v3.4, wise men, goliath v3.3, lookdev | a + b | PARTIAL: qa_pose (unparented props, named poses) | T09-3 `no-support` (every prop / figure / building declares what it stands on, hangs from or is held by) |
| T5 | Wrong layer order (beard under a resting sleeve; fingers under a held prop) | 2 | one letter thumb, 2026-12-03 | a | DONE (beard auto) | T09-3 layer rules table |
| T6 | Body visible under water / tinted box | 3 | episode 1, trinity v3, war v2 | a | PARTIAL (Trinity mask) | a shared `<InWater>` wrapper; lint: Person y below a water surface without it |
| T7 | Ghosts: figure fade-in, see-through card, double image, double-printed word | 6 | jonah v5, moral, manger, moment v1, moment v3.1, forgive v5, goliath v3.3 | b + c | PARTIAL: qa_video (crossfades) | lint: `opacity` interpolated 0→1 on a Person/CharacterRig; cards over 3D must be `solid` |
| T8 | Cut edges: body / animal / hair / terrain cut off; black at a whip edge; clip line showing | 8 | pack 2, manger, trinity, moment v1, forgive v5, forgive v9, hell v3.2, goliath v3.1 | c | NONE | T32-15 `edge-audit` (pure-black border columns; subject box crossing the frame edge; horizon ending inside the frame) |
| T9 | A trunk, seam, pole or disc behind / out of a head | 8 | moral v1.1, prayer, trinity v3, moment v3.1, forgive v5 ×2, forgive v8, unforgivable v2 | b + c | NONE | T32-4 `head-halo` and `head-tangent` |
| T10 | The action hidden behind a nearer head or body | 3 | ark, unforgivable v3, forgive v7 | b + c | NONE | T09-4 matte: tagged action region visible < 70 % |
| T11 | Flicker from coplanar 3D faces | 1 | moment v1 | b | PARTIAL: qa_motion (snaps) | lint: two meshes with equal plane within 2 cm |
| T12 | A held object missing after a cut; colours changing between shots | 3 | moral ×2, goliath v3.2 | b | NONE | T32-10 `continuity` |

### 1.4 Faces
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| F1 | A smile that should not be there (Christ, the crucified, the dead, the troubled, solemn speakers, judgment) | 8 | episode 1, ark, 2026-12-01, 2026-12-03, sack v3, unforgivable v2, 2026-12-02, banner v3 | a + b | PARTIAL: code_check (6 expression names on holy) | T32-1 `face-audit`: the FINAL mouth curve per frame vs the character's tag |
| F2 | The face does not fit the weight of the moment | 8 | 2026-12-02, fig v1, prayer v1, moment v3, joseph v1, forgive v1, christmas v3, goliath v1 | b + d | NONE | shot table carries an `emotion` per character per beat; T32-1 compares; fresh-eyes "what is he feeling?" |
| F3 | An adult who looks like a child (blush, huge eyes, old big-eyed face) | 6 | ark, prayer v1, 2026-12-07, banner v3, wise men thumb, pro audit | a + b | NONE | T04 wrapper lint (Person outside the style); `blush`/`smile` caps for adults |
| F4 | Sinister / villain / creepy (inner brows down, raised lower lids, sparkle) | 5 | ark, one letter, sack v3, lore cast, unforgivable v2 | a + b | PARTIAL (holy guard) | T32-1: inner-brow < level on `good` characters; lower lid > 0.05 with a solemn tag |
| F5 | A line that reads as a scar, frown, grimace or second mouth (moustache, cheek hollow, forehead lines over a fringe) | 6 | sack, assessment, moment v3, forgive v2, joseph thumb, hell v3.4 | a | PARTIAL opt-in (`face.clean`, `hollowSoft`) | T04 preset; lint: `face.lines` with a fringe |
| F6 | A mouth open or moving on the wrong line; frozen quoted mouth; shocked O | 8 | episode 1, jonah v5, moral v1.1, canon thumb, forgive v2, christmas v3, goliath v1 | b | PARTIAL: qa_lipsync (misses custom lip functions) | T32-1 mouth-open > threshold while that character is not the speaker |
| F7 | Eyes on a turned head wrong; two noses; stepped cheek line | 3 | forgive v2 ×2, forgive v5 | a | DONE opt-in (`eyeTurn:'physical'`) | T04 preset; T05 turnaround views |
| F8 | Eyes not visible (closed on frame 0, behind a held object) | 3 | joseph, goliath v3.2, v3.3 | b + c | PARTIAL: qa_first2s (eyes) | T09-4 matte: eye region covered |
| F9 | Two men with the same face | 3 | jonah v5, moral v1.1, lore | b | NONE | T32-7: distance between `face` parameter vectors of people in one video |
| F10 | Staring ahead instead of looking at what matters | 1 | moral v1.1 | b | NONE | probe: gaze vector vs the shot's declared focus |
| F11 | A light split shown by turning someone away; unequal light before the split | 2 | hell v2, hell v3.1 | d | NONE | checklist |
| F12 | Tears where banned | 2 | moment v3, joseph v1 | b | NONE | lint: presets that add tears (`grief`) without an owner tag |

### 1.5 Hair, beards, headwear
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| B1 | Box / helmet / bowl hair; dark slabs beside the face | 5 | jonah, prayer v1, fig v1, unforgivable v2, hell v3.4 | a | DONE opt-in (`hairReal`) | T04 preset + lint: Look without `hairReal` in a new scene |
| B2 | Back hair too wide ("pony tails"); uneven sides | 2 | prayer v3, fig v1 | a | DONE (`hairVariant`) | — |
| B3 | Beard as a bib / hood of side strips / hides lips | 4 | 2026-12-01, assessment, forgive v2, banner v3.1 | a | DONE opt-in (`withCleanBeard`) | T04 preset; lint: seated front-facing man with `beard: 'long'` |
| B4 | Headwear perched on the forehead; mantle as a flat panel; gnome caps | 4 | 2026-12-01 ×2, wise men, pro audit | a | DONE (rig `head:` types) | lint: headwear drawn as an overlay instead of `Look.head` |
| B5 | Hair cut off by a clip in a 3/4 view | 1 | forgive v5 | a | fixed in physical mode | T05 |

### 1.6 Movement
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| M1 | Facing the wrong way for the travel (walking backwards, fish, ships) | 4 | jonah ×2, one letter v2, joseph v2 | b | NONE | T32-9 `facing-travel` (sign of dx/dt vs flip/turn/back) |
| M2 | Sliding feet, rocking walkers, eased slides, stiff arm swing | 3 | fig v1, goliath v2, pro upgrade | a + b | engine only (`measureSkate`, `auditWalk`) | T32-9: run them in `qa_all.py` |
| M3 | A whole figure tilted as one sprite; plank fall; robe kneel on a short tunic | 4 | jonah v5, pack 2, goliath v1, goliath v2 | a + b | NONE | lint: `rotate(` applied to a whole CharacterRig > 12° |
| M4 | A throw / strike with no wind-up, not landing on its target | 4 | fig v1, sack v3, santa v1, goliath v3.3 | a | PARTIAL (`throwHand`, ImpactKit) | a `throwPlan`/`strikePlan` that solves release → target; probe: projectile path hits the declared target |
| M5 | Things moving with no hand moving them | 3 | one letter, fig v2, christmas v3 | b + d | NONE | probe: a prop with velocity and no holder, no physics tag |
| M6 | Frozen people while others act | 3 | jonah v5, moral, mastery brief | b | PARTIAL: qa_motion (frozen SUBJECT), qa_shots DEADCAM | T32-8 `frozen-figure` per character |
| M7 | Crowd in sync; everyone reacting at once / sliding back together | 3 | goliath v2, santa v1, mastery brief | b | NONE | T32-7 `sync` |
| M8 | Hanging things keyed or rigid (sling as a Y, sine wobble) | 3 | motion lab, goliath v1, v3.1 | a | PARTIAL (`chainAt`) | lint: `Math.sin` driving a child of a `hold` prop |
| M9 | Set-up before the action missing; hands leave a tipping object early | 3 | jonah, fig v2, fig v3 | d | NONE | checklist |
| M10 | Animal shape / gait / harness wrong | 4 | jonah, trinity v3, santa v1, goliath v3.3 | a + d | PARTIAL (ANIMAL_CARDS) | T17 rigs; checklist |
| M11 | Hand pops between close pose keys | 1 | pro upgrade | a | DONE opt-in (`poseBlend:'inertial'`) | T04 preset |
| M12 | Dust as one blob; fallen weapon across the body | 1 | goliath v3.3 | d | NONE | checklist |

### 1.7 Places
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| P1 | Empty / flat / unfinished backgrounds, empty walls, floors, banks | 11 | jonah v5, moral, canon v1, sack v3, fig v1, joseph v2, moment v3, hell v2, banner, pro audit, goliath v1 | c + d | PARTIAL: qa_frames DULL / NOFOCUS | T32-3 `empty-region` |
| P2 | No base: floating buildings, columns off the bottom, doors with no thickness, half-built shapes | 5 | manger, canon v2, joseph v2, moment v3.1, hell v2 | a + b | NONE | set pieces declare a base; T09-3 `no-support` covers them |
| P3 | Two times of day in one shot; night window lit like day; stars over a burning city | 3 | fig v2, hell v3.4, santa v1 | a + b | NONE | T32-6 `one-hour` |
| P4 | Pyramid / cone mountains, sine hills | 3 | trinity v3, assessment, moment v3 | a | DONE (`MountainRange`, `FarRange`) | lint: `coneGeometry` used as terrain |
| P5 | Trees: broccoli, lollipops, copy-pasted, floating leaves, detached plant heads, over a door or face | 6 | fig v1, fig v3, trinity v3, assessment, moment v3, unforgivable v2 | a + b | PARTIAL (`CanopyTree`) | lint: sphere-lump foliage; T32-4 `head-tangent` for trees behind heads |
| P6 | Cartoon water; boats on top; dashed waterline | 6 | jonah ×2, one letter v2, trinity v3, santa v1, mastery brief | a | PARTIAL (`PremiumWater`, `Ship water`) | lint: boat component without a `water` line |
| P7 | A busy place with too few people; props that need a holder | 3 | fig v3, joseph v2, mastery brief | b | PARTIAL (`planDensity`) | probe: place card says BUSY but < N extras in frame |
| P8 | Tomb with built walls / masonry texture / coin-thin stone | 4 | prayer, moment v1, v3, v3.1 | a | PARTIAL (garden tomb set) | hero set (T18) |
| P9 | Flat, cartoon or cardboard surfaces; checkered fills; zebra shadow stripes; a heap that reads as a rock | 5 | 2026-12-01, sack v3, fig v1, assessment, forgive v1 | c + d | PARTIAL: qa_frames | checklist |
| P10 | People in the wrong place for the hour / story | 3 | jonah v5, joseph v2, hell v2 | d | NONE | place card in the shot table |
| P11 | Terrain ends, seams, black notch, void behind a window | 4 | lookdev, fig v2, forgive v1, goliath v3.1 | b + c | PARTIAL: qa_frames DARKVOID | T32-15 `edge-audit`; lint: terrain extent vs the widest camera frustum |
| P12 | Hard glow circles, light discs, flat lit cards | 3 | assessment, moment v1, forgive v5 | a | PARTIAL (`LampGlow`) | T32-4 circle detector also flags these |
| P13 | Fire: olive under the vignette, pink steam, a row of teeth; demons as blobs | 4 | fig v2, hell v2, hell v3.4 ×2 | a + d | NONE | a shared fire kit drawn after the wrap |
| P14 | Borders / boxes around picture, captions, cards; haze / wobble filters | 3 | ark ×2, one letter v2 | a | DONE (defaults) | — |
| P15 | Sky: dust reads as stars, sun disc by a head, no cloud form | 2 | moment v3, forgive v8 | b | PARTIAL (opt-ins) | T32-4 |

### 1.8 Accuracy and reverence
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| C1 | Halo-like shape at a holy head (ring, disc, sun, moon, rosette, round glow) | 6 | 2026-11-29, moral v1.1, prayer, moment v3.1, forgive v5, forgive v8 | b + c | NONE | T32-4 `head-halo` |
| C2 | Object built or working unlike the real thing | 10 | trinity v3, moment v3.1 ×3, wise men ×2, christmas v3, santa v1 ×2, goliath v3.1 | d (+ process) | PARTIAL (object cards) | T19 kit with cards; fresh-eyes with a reference image |
| C3 | Anachronism (modern clothes, quill, modern furniture, Western chapel, loot in a reused prop) | 6 | jonah v5, one letter, moment v3.1, joseph v2, banner v3, wise men | b | PARTIAL: code_check (QuillHeld) | lint: `crowdLook(` / era-tagged components used in another era (`eraTraps`) |
| C4 | Cast at the wrong age or look; vague people not cast | 5 | moral, forgive v5, unforgivable v2, bury, hell v3.4 | b | PARTIAL (casting protocol) | shot table must hold a casting card per person; lint against icon-age looks in Gospel scenes |
| C5 | Props sized to the head, not the hands; limbs wrong for a baby; scale contrast | 6 | ark, manger thumb, fig v2, assessment, christmas v3, goliath v3.1 | b | NONE | T09-3 `prop-scale` (prop length in rig units vs the object card's real size × 400) |
| C6 | Staging against what Scripture says (hour, messenger, place, "third day") | 5 | moment v3, v3.1, joseph v2, fig v3, hell v3.4 | d | PARTIAL (accuracy card) | checklist + accuracy card |
| C7 | Greek / Latin where English was needed | 3 | forgive v5, hell v2, christmas v3 | c | NONE | T32-2 OCR: non-Latin script larger than the English line |
| C8 | Ropes, perizoma, titulus, dark sky on crucifixions | 2 | moment v3, v3.1 | a | DONE opt-in | a `<Crucifixion>` set piece that includes them |
| C9 | Orthodox cross on thumbnails; Orthodox label | 1 | 2026-12-05 | a | DONE (ThumbFrame) | — |
| C10 | Popular "Bible background" facts that are false or disputed | 1 | high-intrigue 2026-12-08 | b | qa_claims | — |
| C11 | Maps plain or invented; labels off-frame | 2 | one letter v2, joseph v2 | a | DONE (IllustratedMap) | — |

### 1.9 Pictures that confuse
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| V1 | Words on screen: on a face or head, duplicated, too many, too small, cut off, tilted, in the caption band, under the YouTube UI, over a quote | 14 | jonah v5, canon, one letter v2, fig v3, trinity, moment v3.1, wise men, christmas v3, christmas v4, forgive v6, assessment, pro audit, goliath v1 final, goliath v3.2 | b + c | PARTIAL: qa_ui_zone, qa_captions, qa_shots CAPFACE | T32-2 `text-audit` |
| V2 | A prop that reads as something else at phone size | 12 | manger, moment v1, joseph thumb, forgive v1, v6, v9, forgive thumb, hell v2, hell v3.4, goliath v1, goliath v3.3 ×2 | d | NONE | T32-5 fresh-eyes "what is this?" on phone-size crops |
| V3 | A symbol or picture viewers do not understand | 8 | moral, one letter ×2, 2026-12-03, forgive v5, forgive v7, hell v3.3, sack v3 | d | NONE | T32-5 fresh-eyes one-second test per shot, on mute |
| V4 | The picture does not show the thing the line names (or shows it too early / too late) | 5 | episode 1, jonah v5, fig v3, forgive v6 ×2 | b + d | NONE | T32-13 `say-it-see-it` |
| V5 | Comparison incomplete before the cut; before/after not identical; time jump unclear | 3 | sack v3, forgive v9, hell v3.3 | d | NONE | checklist |
| V6 | Action framed too tight, or below the captions | 2 | sack v3, christmas v3 | b | NONE | probe: tagged action box inside y 20–58 % |
| V7 | Dull payoff shot; washed-out bloom; yellow text on gold | 3 | assessment ×2, canon thumb | c | qa_frames (DULL, WASHOUT) | text-audit adds text-vs-background contrast |
| V8 | Thumbnail faults | 5 | manger ×2, canon ×2, goliath v3.1 | d | qa_package (partial) | checklist |

### 1.10 Hook and camera (group added; Part 5 folded these into "story" and "pictures")
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| K1 | Frame 0 weak: stranger, dim room, unreadable blob, calm wide | 5 | jonah v5, moral, sack v3, forgive v8, christmas v4 | b | hook_scorecard, qa_first2s | — |
| K2 | First 8 s pass the numbers but fail by eye (key prop under the title, invisible 1-s beat, first cut goes wider) | 1 | forgive v6 | d | qa_ui_zone (prop words only) | checklist §10 |
| K3 | Static shots; identical framing reused | 4 | jonah v5, moral, prayer, moment v3.1 | c | qa_video, qa_shots REPEAT | — |
| K4 | Rows, frontal "school photo", conversations never in one frame | 3 | moment v3.1, forgive v5, pro audit | b | qa_continuity FRONTAL (plan only) | T32-7 `row` |
| K5 | Tracking camera loses the walker | 2 | forgive v1, forgive v9 | a | DONE (`operate`) | lint: hand-keyed camera on a walking shot |
| K6 | Crossfades, long washouts, camera pops | 3 | jonah v5, moral, motion lab | c | qa_video, qa_motion | — |
| K7 | OTS shoulder off-screen | 1 | forgive v6 | b | NONE | probe: OtsShoulder box ∩ frame |

### 1.11 Story
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| S1 | The WHY of an event or step not said; parallel not named | 3 | fig v4, war v1, christmas v4 | b + d | PARTIAL: CLARITY_PASS (manual) | T27 cold-reader test |
| S2 | Hook question never plainly answered; follow-up question left open | 3 | unforgivable v4, hell v3, christmas v4 | b + d | PARTIAL: qa_script `--answer` | T27 cold reader lists the questions it is left with |
| S3 | Bare "it / they" — "certain of what?" | 1 | unforgivable v3 | b | NONE | qa_script: pronoun with no noun in the same or previous sentence |
| S4 | Weak ending: wrap-up, held tableau, picture just sitting | 3 | jonah v5, 2026-12-05, hell v3.2 | b + d | qa_pacing (wrap-up words), qa_retention (ending) | shot table: last line must carry an action |
| S5 | Too many voices; vague attributions | 2 | war v1, unforgivable v4 | b | NONE | qa_script: count named sources > 2; phrases like "early Christians" |
| S6 | Insider / Greek / nuanced ideas in the growth phase | 2 | 2026-12-08, memory | d | NONE | idea filter |
| S7 | Literal pictures only | 2 | bury, pro audit | b | NONE | shot table rung count ≥ 4 |

### 1.12 Sound
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| X1 | Bass thud / sub hit on zooms; risers; coin jingles | 4 | moral v1.1, fig v3, forgive v4, forgive v7 | a + c | PARTIAL: qa_audio (< 120 Hz vs voice) | T32-12 `no-sub` (events < 70 Hz) + lint: `impacts`/`reveals`/`twists` non-empty on the Christian channel |
| X2 | Anything under the hook sentence | 1 | unforgivable v2 | a + c | NONE | T32-12 `hook-clean` |
| X3 | Digital silence, dead air, silent ending | 3 | jonah v5, moral v1.1, 2026-12-05 | c | qa_audio, qa_pacing | — |
| X4 | Rushed / glitchy line; cut inside a word | 3 | moral v4, forgive v2, christmas v3 | c | PARTIAL: qa_pacing | T32-12 `rushed-line` (letters/s per sentence > 1.4 × median) |
| X5 | Time-stretched voice | 2 | forgive v3, hell v3.1 | a | NONE | lint in the master scripts: refuse `atempo`/`rubberband` on a voice stem |
| X6 | Music too loud, stock-sounding, or ending before the payoff | 3 | 2026-12-01, forgive v1, forgive v5 | c | qa_audio | 2-s RMS of the score in the last 6 s must not fall > 12 dB |
| X7 | A sound on every cut; a pop on every caption | 2 | moral v1.1, viral polish | b | NONE | cue density per minute from the sound plan |
| X8 | Loudness off target | 1 | jonah v5 | c | qa_all (LUFS) | — |

### 1.13 Process (group added)
| # | Correction | Times | Seen in | Guard | Existing | Proposed detector |
|---|---|---|---|---|---|---|
| R1 | A scene, sheet or thumbnail rendered outside the current character style | 2 | 2026-12-07, wise men thumb | a + b | NONE | T04 wrapper + code_check lint |
| R2 | A reused component carrying the wrong content | 1 | joseph v2 | d | NONE | checklist §13 |
| R3 | Action skills not loaded before action shots | 1 | goliath v1 | — | skill_router | — |
| R4 | Checked only the middle value / the still ends / the test sheet, not the real set | 3 | forgive v2 ×2, hell v3.2 | d | NONE | checklist §13 |
| R5 | A style option that never reached people inside a 3D set | 1 | forgive v2 | a | fixed for `eyeTurn` | T04: one provider used by 2D and 3D wrappers |

**Totals by group (kinds / summed times):** arms 14 / 46 · hands 11 / 41 · through-in-front-floating 12 / 59 ·
faces 12 / 55 · hair-beards-headwear 5 / 16 · movement 12 / 36 · places 15 / 65 · accuracy 11 / 47 ·
confusing pictures 8 / 52 · hook and camera 7 / 19 · story 7 / 16 · sound 8 / 19 · process 5 / 8.

---

## 2. Detectors to build

Everything below needs ONE new piece of plumbing first, so it is listed first.

### 2.0 The rig probe (shared by T09 and T32) — build this before any detector
- **What:** a `RigProbeContext`. When it is set, `Person` / `CharacterRig`, hold props, `SceneWrapper` and
  `Stylized3DEnvironment` report, for the frame being drawn, plain numbers in SCREEN space: per character — id, tags
  (`holy`, `good`, `troubled`, `dead`, `speaker`), head box, face box, eye boxes, torso polygon, shoulder / elbow / wrist
  points for both arms, hand centre + shape + palm facing, feet points, floor y, flip / turn / back, final face
  parameters (mouth curve, mouth open, inner-brow height, lower lid, tears); per prop — id, box or segment, holder,
  declared support, `hidesHand`; per text item — string, box, kind (caption / label / card / in-picture).
- **How:** probe mode renders nothing extra to the picture (so defaults stay pixel-identical). A small runner
  (`tools/probe_scene.ts`) renders the composition to static markup with `renderToStaticMarkup` at sampled frames (every
  3rd frame, plus every frame inside tagged actions) and collects the reports into `out/qa/<comp>_probe.json`. Where a
  scene needs a real browser (WebGL), fall back to `renderStill` with the probe writing into a hidden `<script>` JSON tag.
- **Why first:** the Goliath v3.1–v3.3 mistakes were all visible in geometry the scene code already knew. No tool looks
  at the SOLVED rig; they look at literal numbers in source text or at pixels.

### 2.1 For T09 — arms that cannot go wrong + the clip / overlap detector

| # | Detector | Input | How to compute it | Catches |
|---|---|---|---|---|
| T09-1 | **Arm solver by intent** (guard a) | scene code | `armFor(intent, target?, {side, holding})` returns shoulder lift, elbow (pinned at the torso edge with forearm foreshortening when the flat solve would fold in or flare), forearm twist, palm facing and hand shape. Intents: rest, offer, receive, point, stop, cheer, bless, hold(object), carry, write, pray-on-surface, touch(part), shield-eyes, wave (only when asked). The free arm always gets `rest`. Refuses a target that puts the forearm across the face unless tagged. Also `<AtSurface>` (body → surface → arms). | A1, A2, A3, A5, A6, H3, H11 |
| T09-2 | **`arm-audit`** (guard b) | probe JSON | Per frame per arm, on the SOLVED joints: ELBOW-IN-TORSO (elbow inside the torso polygon); ELBOW-FLARED (upper arm > 60° without a big-gesture tag); `forearm-cross` (segments intersect); `free-arm` (untagged hand outside the rest zone ≈ [±85..115, −195..−230] while the other hand acts); `hips-zone`; `over-reach` (target above the rig's reach, clamp lands in the face box); `wave-risk`; `empty-grip`; `hands-apart`; `hand-scale`; `twin-arms` (left and right mirrored within 8 units for > 1 s). Report first / last frame and worst frame of each. | A1–A4, A6, A8, H2–H4, H6 |
| T09-3 | **`qa_clip.ts` — geometry overlap** (guard b) | probe JSON | `face-cross`: any arm segment or prop box / segment of ANY entity intersects a face box for ≥ 2 sampled frames, unless tagged (hand on own face, veil). `through-surface`: a limb segment or prop box crosses a declared surface plane (table top, floor, wall) from the wrong side. `prop-overlap`: two solid props' boxes intersect > 15 % with no `contains` relation. `no-support`: every prop, figure and set piece must be held (holder hand within 14 units of its grip point), resting (bottom within 4 px of a declared surface, with a contact shadow) or hanging (attached point) — else FLOATING. `should-be-hidden`: a prop with `hidesHand` and the hand drawn above it. `grip-fit`, `touch-miss`, `prop-scale` (prop size vs object card × 400 units/m, ± 25 %). Layer rules table (beard over resting sleeve; arms layer over a desk; headcloth vs raised arm). | T1–T5, A5, A9, A11, H5, H7, C5, P2 |
| T09-4 | **ID-matte picture check** (guard c, for 3D sets and anything the geometry misses) | rendered matte frames | A QA style renders each character part (face, each hand, each prop, each tagged action) in a flat unique colour with lighting, ink and FX off, plus the normal frame. Visible share of each face / eye / hand / tagged action = its visible pixels ÷ its unoccluded pixels (rendered alone). Flags: `face-covered` (< 80 % and the coverer is not its own hair/veil), `eyes-covered`, `action-hidden` (< 70 %), `hand-through` (hand pixels visible inside a prop that hides hands), POV forearm ÷ hand length > 2.2. | T1, T2, T10, F8, A7 |
| T09-5 | **2D-person-behind-3D-piece** (guard b) | probe JSON + set bounds | For each character in a `Stylized3DEnvironment`: project every set piece's box; if a piece is NEARER the camera than the character, overlaps the character's screen box, and is not in the `foreground` canvas → the person will be drawn over something that should hide them. | T2 (forgive v6) |

**Acceptance for T09** (from the prompt): on Goliath v3 at commit `0550cef` the detectors must flag the crooked free arm
(`free-arm`), the spear across Goliath's face (`face-cross`) and the bearer's hand through the shield
(`should-be-hidden`); on v3.3 they must be quiet.

### 2.2 For T32 — the QA super-suite

| # | Detector | Input | How to compute it | Catches |
|---|---|---|---|---|
| T32-1 | **`face-audit`** | probe JSON + words json + shot table | From the FINAL face parameters (after presets, `face.smile`, built-in storybook smile, AU face): mouth-corner lift > limit on characters tagged `holy` (0.3), `dead` / `crucified` / `troubled` / `solemn` (0); inner brow below level on `good`; lower-lid lift > 0.05 on solemn speakers; mouth open > 0.15 for ≥ 3 frames while the character is not the current speaker; tears present without an `allowTears` tag; emotion named in the shot table vs the preset in use. | F1, F2, F4, F6, F12 |
| T32-2 | **`text-audit`** | probe JSON (text items) + OCR on frames | Count text items per frame (> 2 besides the caption = FAIL). Same word in a label and the live caption = DUPLICATE. Cap height < 46 px at 1080 wide = SMALL. Text box crossing a frame edge, or OCR text touching the border = CUT OFF. Text box ∩ any head box = ON HEAD. Label inside the caption band while a caption shows. Caption ∩ on-screen quote box. In-picture text baseline tilted > 8°. Non-Latin script larger than its English line. Text vs local background contrast < 4.5 : 1. Extends `qa_ui_zone.py` (keeps its zones). | V1, V7, C7 |
| T32-3 | **`empty-region`** | rendered frames | Mask captions; split the frame into a 6 × 10 grid; per cell edge density + local variance; any connected low-detail area > 18 % of the frame (or the whole bottom third) for > 1.5 s = EMPTY, unless the shot is tagged QUIET by `planDensity`. Print the frame with the empty area outlined. | P1, P9 |
| T32-4 | **`head-halo` / `head-tangent`** | probe JSON (head boxes, holy tags) + frames | Around every head box: (1) radial-symmetry / Hough circle test for a ring, disc or round glow whose centre lies within 0.35 head-widths of the head centre and whose radius is 0.6–2.2 head radii; brighter-than-surround round blob counts too → HALO (FAIL on holy figures, WARN on others). (2) Strong vertical or straight edge that starts within the top or sides of the head box and runs ≥ 0.8 head heights outward (trunk, seam, pole, column) → TANGENT. (3) Sun / moon component centre inside 1.5 head-widths. | C1, T9, P12, P15 |
| T32-5 | **Fresh-eyes pass** (subagent that did not build the video) | phone-size crops + the checklist | (1) "What is this?" — every prop and every non-literal picture cropped at 270 × 480, shown with no context; the answer must match the intended noun; near misses ("a face", "glasses", "a crate") are findings. (2) One-second test per shot on mute: "what is happening and why does it matter?". (3) Then `OWNER_EYE_CHECKLIST.md` top to bottom. | V2, V3, C2, F2 |
| T32-6 | **`one-hour`** | scene code + frames | Code: every sky, window, lamp and sky-coloured surface in a set reads ONE `hour` from the place card (lint for hard-coded sky colours in a set that has an hour). Picture: cluster the brightness and hue of regions tagged window / sky in one shot; two clusters (day blue vs night blue / stars) = FAIL. | P3 |
| T32-7 | **`twin-pose` / `sync` / `row` / same face** | probe JSON | Pose vector per character (joint angles). Two characters within tolerance for > 1 s = TWIN. Correlation of two characters' motion over 1 s > 0.9 with lag < 2 frames = SYNC. ≥ 3 characters with feet y within 3 %, even x spacing and equal turn = ROW. Two men whose `face` parameter vectors are closer than a threshold = SAME FACE. | A4, M7, K4, F9 |
| T32-8 | **`frozen-figure`** | probe JSON | Any visible character whose joints, eyes and face all change less than a small epsilon for > 2 s (not tagged still / dead / statue). | M6 |
| T32-9 | **Motion audits in `qa_all.py`** | probe JSON + engine functions | `facing-travel` (sign of root dx/dt vs flip / turn / back for > 0.4 s); `measureSkate` on every planted foot; `auditWalk`, `auditGestures`; whole-rig rotation > 12°; projectile path vs declared target; prop moving with no holder and no physics tag. | M1–M5 |
| T32-10 | **`continuity`** | probe JSON across cuts | For each character across a cut: held prop ids (unless a tagged hand-off), headwear, garment colours (mean colour of the matte region, hue shift > 5°), skin hue. | T12 |
| T32-11 | **Finger counter** | rendered frames + probe hand boxes | Crop each hand ≥ 40 px; count finger separations along the knuckle-to-tip direction (ink-line valleys in the skin mask); < 3 separations on an open / relaxed / grip hand = MITTEN. | H1 |
| T32-12 | **Sound guards** | stems + words json + sound plan | `hook-clean`: until the hook sentence's last word + 0.45 s, the non-voice stems stay below −60 dBFS. `no-sub`: no event with energy below 70 Hz above the voice's own floor. `rushed-line`: letters per second per sentence > 1.4 × the take's median. Lint in mastering scripts: `atempo` / `rubberband` on a voice stem = refuse. Score RMS in the last 6 s. Cue density per minute. | X1, X2, X4–X7 |
| T32-13 | **`say-it-see-it`** | shot table + words json + probe | Each script line lists the nouns / actions it names and the entity id that shows each; check that entity is on screen (inside y 20–58 %, visible share ≥ 70 %) between the word's start − 0.3 s and end + 0.5 s. | V4, V6 |
| T32-14 | **Golden frames** | stored PNGs | Three frames from every finished video kept under `qa/golden/` (git-ignored if large; hashes committed); after any rig or shared-tool change, re-render and compare (mean and max difference 0). | every "defaults never change" promise |
| T32-15 | **`edge-audit`** | rendered frames + probe | Pure-black columns or rows at the frame border; the subject's box crossing a frame edge during its own line; a terrain or sky silhouette that ENDS inside the frame (a long straight vertical boundary between ground and background); a figure whose matte ends in a straight cut that is not the frame edge. | T8, P11 |
| T32-16 | **Source lints** (extend `code_check.py`) | scene source | Person / CharacterRig outside the Lampstand wrapper; `opacity` fade-in on a character; `crowdLook(` or era-tagged pieces in the wrong era; Look without `hairReal` / clean beard in a new scene; `pose="cross"` without `hang`; `Math.sin` driving a held prop's child; `face.lines` with a fringe; `impacts` / `reveals` / `twists` not empty on the Christian channel; `grief` preset (adds tears); headwear drawn as an overlay. | R1, T7, C3, B1, B3, A14, M8, F5, X1, F12, B4 |
| T32-17 | **Script guards** (extend `qa_script.py`, feed T27) | script text | Pronoun with no antecedent noun in the same or previous sentence; more than two named sources; vague attributions; every question mark in the first third has a declared answer line; the cold-reader subagent's list of open questions must be empty. | S1–S3, S5 |

**Order to build:** 2.0 probe → T09-2 + T09-3 (they would have caught all three Goliath findings) → T32-1 + T32-2 (the
two most repeated kinds, 16 + 14 rounds) → T32-4 → T32-16 lints (cheap) → T32-5 fresh-eyes routine (no code) →
T09-4 mattes → the rest.

---

## 3. The ten corrections NO existing check would have caught

1. **A spear swept across its holder's own face** (Goliath v3.3). Nothing compares prop paths with face boxes.
2. **A hand visible through the front of a shield** (Goliath v3.2; the same rule was written down for the sack video on
   2026-12-03 and still came back). Nothing knows which props hide a hand.
3. **The crooked free arm left on an old target** (Goliath v3.2). `code_check` only reads literal targets at edit time
   and has no idea which arm is the "free" one.
4. **A prop that reads as something else at phone size** — a food bundle as a face and a V sign, floor coins as black
   spectacles, wheels as a carriage, a blanket as a crate (12 rounds). Only a viewer with no context can catch it.
5. **Two times of day in one room** (Hell v3.4). No check knows a set's hour.
6. **A troubled person smiling** from the face's built-in smile, and Christ smiling under a `solemn` preset
   (Unforgivable v2, 2026-12-01). The hook checks expression NAMES, never the final mouth.
7. **Something floating** — a casket lid above its box, a dish on a stand too thin to see, torches with nobody holding
   them, a lifted helmet above the hands (11 rounds). `qa_pose` only knows unparented props in named poses.
8. **A man walking backwards** (Joseph v2). No check compares facing with travel.
9. **A picture nobody understands, or one that does not show the line** — the empty burial bench, the glowing
   rectangle, "in silver" over a dark table (13 rounds together). Every automatic check passed Forgive v5's opening.
10. **A trunk, wall seam or rosette at a head, and discs that read as halos** (8 rounds). No check looks around heads.

Close behind: the hook word masked by ambience on frame 0 (Unforgivable v2), the time-stretched voice (two rounds; it
measures fine and sounds wrong), and labels sitting on heads (CAPFACE only covers the caption band).
