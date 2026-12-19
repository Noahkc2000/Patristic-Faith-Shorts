# Ultra Upgrade — progress (prompt: `docs/prompts/ULTRA_UPGRADE_PROMPT_2026-12-18.md`)

A new chat that is given the prompt reads this file first and continues with the next task that is not `done`.
Status: todo · doing · done · blocked (say why). One line of what was learned per finished task.

| # | Task | Status | Date | Commit | Learned / where the report is |
|---|---|---|---|---|---|
| P3 | Part 3: read, render every test sheet, look at Goliath v3.3 | done | 2026-12-18 | (with T01) | Stills in `out/ultra/part3/`. Engines are real but many are shown with stick figures, not the rig. |
| T01 | Baseline and gap ledger | done | 2026-12-18 | (this commit) | `01_BASELINE.md`. 62 of 110 engine files never used in a video; 85 % warm; ~2.5 heads tall; about 20 of 24 shots frontal. |
| T02 | Benchmark against the best 2D work | done | 2026-12-18 | (T02–T04 commit) | `02_BENCHMARK.md`. 59-row scorecard with our values. Biggest gaps: pro rigs hold 5 drawn views (we have 2), bodies are held on poses and moved fast (we ease every frame), light on characters is planned shapes from colour keys (we have 0 keys). 12 ranked changes in Section C. |
| T03 | Owner's-eye checklist | done | 2026-12-18 | (T02–T04 commit) | `03_OWNER_EYE.md` + frame-critic `references/OWNER_EYE_CHECKLIST.md`. 127 kinds of mistake in 13 groups. Top repeats: wrong face for the moment (16 rounds), words on screen (14), bent-wrong elbows (12), props that read as something else (12). No tool looks at the SOLVED rig: build the rig probe first (§2.0). |
| T04 | One switch for everything approved | done | 2026-12-18 | (T02–T04 commit) | `04_ONE_SWITCH.md`. `src/engine/Lampstand.tsx` (LampstandStyle, LampRig, lampLook). Found round shoulders silently off in Christmas, Santa, Goliath. code_check warns in new folders. |
| T05 | True turnaround views | PART done (standing figure, every angle 0–180°, head and body separately, acted turns) | 2026-12-19 | (turnaround commit) | `07_TURNAROUND_RESEARCH.md` + `07b_TURNAROUND_BUILD.md`. Opt-in `yaw` + `bodyYaw` on Person/LampRig (`src/characters/Turnaround.ts`: one continuous ball-head model, no drawing swap), `turnAt()` in `motion/Turn.ts` (eyes, head, body; blink). QA comp `TurnaroundTest` pages 0–3. Golden 60/60 identical; slow turn 0 pop frames. NOT built: walking in profile (T13), drawn side-view body details (T07/T12), props turning with the hand (T10), seated/kneeling/hanging turned. Waiting for the owner's yes on the sheet. |
| T06 | A body that bends like a body | PART done (weight shift, side bend, chest turn) | 2026-12-18 | (body bend commit) | `06_BODY_BEND_RESEARCH.md` + `06b_BODY_BEND_BUILD.md`. Opt-in `spine` on Person (`SpineWarp.tsx`: six bands cut with masks), presets in `motion/Spine.ts` (`contrapposto`, `sideBend`, `chestTurn`, `stanceAt`, `idleStance`), `LampRig stance=` (OFF until the owner says yes). Sheet `SpineBendTest`: audit 0 FAIL, 0 pops. Silhouette test only partly passed (short wide body). STILL TO DO: free knee and foot, seated / kneeling / lying bodies, flank creases. |
| T07 | Proportions and an adult face option | BUILT, opt-in, waiting for the owner's PICK | 2026-12-19 | (proportions commit) | `11_PROPORTIONS_ADULT_FACE.md`: bundles `grown` 2.8 / `adult` 3.2 / `tall` 3.7 heads (today 2.44) that set head, neck, shoulders, arms, hands and feet together at the same standing height (`src/characters/Proportions.ts`, `<LampstandStyle proportion=>`), `adultFace(look)` (smaller eyes, no blush, longer face, drawn nose, jaw shade `face.jaw`), `measure()`. Sheet `ProportionTest`; golden 64/64 identical. |
| T08 | A full cast for any story | BUILT, opt-in (new looks wait for the owner's yes) | 2026-12-19 | (full cast commit) | `12_FULL_CAST.md`: children of any age (`<LampRig age=>`, `childProportion`, `childFace`), per-person height and head (`heightK`, `headW`), women's and girls' hair (`womanLong`, `braid`, `bun`; `WomenHair.tsx`), long shawl / bead collar / hem band / patterned cloth / lashes / head-hugging fillet, the casting helper (`Casting.ts`: `castPerson`, `castCrowd`, `castRig`, casting card with A/B/C confidence), design sheets for 7 recurring figures (comp `DesignBible`), proof sheets (comp `CastSheet`, 7 pages), `tools/qa_cast.ts` 35 checks ALL PASS, `missingAssets()` no longer lists the child rig or the women's pack; golden 67/67 identical. Still missing: stola, toga, tall caps, fringe, babies, child movement |
| T09 | Arms that cannot go wrong + clip detector | MOSTLY done (detector + solver) | 2026-12-18 | (rig audit commit) | `05_RIG_AUDIT.md`. Rig probe + `tools/probe_scene.mjs` + `tools/qa_rig.mjs` (12 detectors, evidence pictures, `qa_all.py --comp`). On the first Goliath v3 it catches the spear across the face, the crooked free arm and words over a face; NOT the hand in front of the shield. v3.3 is not quiet: 10 real FAILs (list in the report). ARM SOLVER built 2026-12-18: `armSolve="natural"` in Person, ON in LampRig (report §6): elbows at the sides for named poses too, free hand hangs, hand stops at the face edge, no elbow pops (158 → 26 units a frame). Sheet `ArmSolverTest` (3 pages): 0 FAIL on the new figures, 7 FAIL on the old ones beside them. Audit gained `--jumps` and `--only-natural`; ELBOW-IN-TORSO now understands a shortened upper arm. STILL TO DO: an intent layer + better `staff`/`spear` targets, the picture fallback for 3D sets (item 3). |
| T10 | Hands, round two | DONE (hands in the turned views left for T05 part 2) | 2026-12-19 | (hands round two commit) | `09_HANDS_ROUND2.md`: grip library (`src/engine/hands/Grips.ts`, 16 object shapes), 4 new hand shapes (ball, lateral, platform, hug), say-what-the-hand-does options (`aim`, `thumbTo`, `palm`, `point`), two-hand and person contacts (`TwoHands.ts`: shaft, prayer, clasp, fold, heart, jar, scroll, bread, baby, handshake, wrist, shoulder) with the rig's real reach rule, `bothHands()` for one object in two hands, hand detail by size + the wrist fix (`handDetail: 'auto'`, ON in the switch), the FINGER COUNTER (`tools/qa_fingers.mjs` + `.py`, in `qa_all --comp`). Sheet `HandJobsTest` 30 jobs x 3 sizes: finger counter PASS (114/118 finger pairs separated, 123/123 contacts), golden 63/63 identical. |
| T11 | Faces, round two | DONE (4 small patches from the older face report left over) | 2026-12-19 | (faces round two commit) | `08_FACES_ROUND2.md`: `conversation()` builds every face in a talk from who says which words; 14 story beats (`FaceBeats.ts`) with thinking beat, micro flicker, settle; head moves; tears / flush / sweat on the muscle clock; chest follows the breath; per-eye look; age lines by age + teeth per person (OFF until the owner's yes); `LampRig face=`; turned faces stay clean. `qa_face.ts` 69 checks ALL PASS (27 new); QA comp `FaceConversationTest`; rig audit 0 FAIL; golden 61/61. |
| T12 | Clothing, hair and beards that behave | BUILT, opt-in, waiting for the owner's yes | 2026-12-19 | (cloth commit) | `10_CLOTH_HAIR.md`: garment solver in the body's own frame (`src/engine/secondary/Garments.ts`: `skirtSim`, `strandSim`, 5 fabrics, wet cloth), the drawn robe cut into bands that follow the simulation (`src/characters/ClothWarp.tsx`), beard / forward lock / mantle ends / veil back edge / wide sleeve mouth, `gustOnly()` planned gust, `<LampRig cloth>`. `tools/qa_cloth.ts` 28 checks ALL PASS; golden 63/63 identical; sheet `ClothTest`. Left: mantle sliding on the shoulder, fold lines at bends, cloth with the body-bend bands, hair in turned views. |
| T13 | A complete locomotion suite | todo | | | |
| T14 | Acting: story poses + hero moment | todo | | | |
| T15 | People touching people and things | todo | | | |
| T16 | Physics, round two | todo | | | |
| T17 | Animals | todo | | | |
| T18 | Hero sets and era kits | todo | | | |
| T19 | Period prop kit with object cards | todo | | | |
| T20 | Nature, water, sky, weather round two | todo | | | |
| T21 | Light and colour that tell the story | todo | | | `tools/qa_hue.py` already exists (made in T01) |
| T22 | Living world, round two | todo | | | |
| T23 | Camera, round two | todo | | | |
| T24 | Animatic first, then build | todo | | | |
| T25 | Words and graphics on screen | todo | | | |
| T26 | Effects and the one spectacle beat | todo | | | |
| T27 | The script engine, round two | todo | | | |
| T28 | Hook lab + packaging | todo | | | |
| T29 | The analytics loop | todo | | | |
| T30 | Sound, round two | todo | | | |
| T31 | The narrator's performance | todo | | | |
| T32 | The QA super-suite | PART done (golden frames) | 2026-12-18 | (rig audit commit) | `tools/qa_golden.mjs` + `qa/golden/manifest.json`: 58 stills from 15 finished videos + 12 rig sheets; PASS 58/58 after the Person.tsx probe edit. STILL TO DO: self-tests per check, one-pass wiring. |
| T33 | Skills, rules and prompts in order | todo | | | |
| T34 | The proof | todo | | | |
| T35 | The channel as a whole | todo | | | |

## Waiting on the owner
- FULL CAST (T08): look at `out/ultra/t08/final/cast_page0…6.png` and `design_*.png`. Say yes or no to: the women's and girls' hair (long, braid, bun), eyelashes on women and girls, the child bodies. Until then no real video uses them.
- PROPORTIONS (T07): look at `out/ultra/t07/final/proportions_page0…3.png` and PICK: stay as today, or `grown` (my recommendation, with the adult face), or `adult`; and say yes or no to the adult face on its own.
- CLOTH (T12): watch `out/ultra/t12/cloth_p2.mp4` (one gust, four fabrics), `cloth_p0.mp4` (walk and stop, old above, new below) and `cloth_p3.mp4` (close). Say YES to turn `cloth` on for all new videos (it is in `LAMPSTAND_PENDING`, off), or say what to change (more / less movement).
- HANDS (T10): look at `out/ultra/t10/hand_detail_AB.png` (old vs new) and the sheet `out/ultra/t10/final/shot_00…05.png`. `handDetail: 'auto'` was turned ON in the switch as a fix (a held prop cut through the wrist); say so if the small-hand simplification should be off.
- FACES (T11): look at `out/ultra/t11/conversation.mp4` (10 s) and `out/ultra/t11/details_sheet.png`. Age lines (`face.age`) and per-person teeth (`face.teeth`) are a LOOK change: OFF until yes.
- TRUE TURNAROUND (T05): look at `out/ultra/t05/turnaround_sheet.jpg` + `turn_strip_christ.jpg` and say yes / what to change. It stays off (opt-in `yaw`) until then.
- BODIES THAT BEND (T06): turn on for all new videos, or keep off until the taller bodies (T07)? Asked 2026-12-18, no answer yet: OFF.
- Should the three finished videos with the missing round shoulders (Christmas, Santa, Goliath) be fixed if they are ever re-rendered? Default: leave them as published.
- Stepped bodies (hold each body drawing 2 frames, benchmark C2) is a LOOK change: needs a 5-second A/B sample before any use (planned inside T14).
- Three reference videos the owner admires, to measure the scorecard rows that have no published number.
- Goliath v3.3 still has arm and staging problems the new rig audit found (`05_RIG_AUDIT.md` §3c; picture `out/ultra/t09/rig_audit_evidence.jpg`): Goliath's spear arm grows from his chest in the hook shot, every soldier's staff arm folds into the body, a spear crosses a face at 0:15, David's head hides Goliath at 0:26. Fix and re-render v3.4, or leave it as published? Default: leave; new videos get the fixes.

## Notes for the next chat
- Cloth (T12): `<LampRig cloth>` needs the figure's movement as functions of time (`motion`, face plan, `cloth.track`); check with `npx tsx tools/qa_cloth.ts`. Usage and limits: `10_CLOTH_HAIR.md` §3 and §5.
- Hands (T10): place a hand with a plan from `src/engine/hands/TwoHands.ts`, read `plan.notes`, then `GL=angle node tools/qa_fingers.mjs <name> 'Comp:FRAME'`. The hand's VIEW follows the forearm: decide the forearm direction first (09_HANDS_ROUND2.md §7). Each hand reaches only to the body's centre line.
- Order from here (prompt Part 8): (rig probe + T09 detector + T32 golden frames: DONE) → (T09 arm solver: DONE) → (T06 part 1: DONE) → (T05 part 1: DONE) → (T11: DONE) → (T10: DONE) → (T12: BUILT, waiting for yes) → (T07: BUILT, waiting for the pick) → (T08: BUILT) → T13 movement → world/camera → story/sound → T33, T34, T35.
- The stills tool passes props as `'Comp:30:{"page":1}'`; rigs must be drawn INSIDE an `<svg>` (CharacterRig returns a `<g>`).
- After ANY edit to Person.tsx / CharacterRig / engine files used by finished videos: `GL=angle node tools/qa_golden.mjs` must print PASS (≈ 5 min). After changing a QA sheet on purpose: `--make --only <Comp>`.
- Rig audit of any comp: `GL=angle node tools/probe_scene.mjs <Comp> --every 3` (4–7 min for a Short) then `node tools/qa_rig.mjs out/qa/<Comp>_probe.json --evidence 8`. To test an OLD version of a video: extract its scene files with `git show <commit>:<path>` into a temp folder with its own entry file, pass `--entry`, delete the folder after.
- T06 research is already written: `06_BODY_BEND_RESEARCH.md` (numbers, a build spec for 13 poses, drapery recipes). Flags from it: `weightShift()` defaults (3° / −1.8°) are probably too small to see; `KNEEL_DROP 104` is an upright kneel; the big head is the tallest part when lying down.
- Render stills for many comps at once: `GL=angle node tools/stills_multi.mjs out/ultra/<task> 0.6 Comp:10,80 Other:0`.
- Grep over the whole repo is slow on this PC (OneDrive). Search inside `src/<folder>` or use a node script.
- Git on this PC has no user name set: commit with `git -c user.name="PC render session" -c user.email="$(git log -1 --pretty=%ae)" commit …`.
