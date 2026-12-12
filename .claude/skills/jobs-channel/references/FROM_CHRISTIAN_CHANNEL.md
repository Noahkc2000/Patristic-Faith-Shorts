# What the Jobs channel borrows from the Christian channel (and what it doesn't)

The owner's rule: keep the channels SEPARATE, but bring every craft lesson that makes this one better. Shared TOOLS are
used as they are (their defaults never change; new options only). Shared RULES are copied here in adapted form so this
channel stands on its own.

## 1. Borrowed tools (code + skills)
| Area | Use | Where |
|---|---|---|
| Physics | gravity, bounce, impact squash, walk cycles with planted feet, quadruped gaits, heavy objects, wind, cloth, water, fire/smoke, camera shake | `src/engine/PhysicsEngine.ts` (`walkCycle`, `plantedStride`, `walkTravel`, `quadrupedGait`, `heavyMove`, `fall`, `impactSquash`, `bounce`, `clothWave`, `swayBend`, `wind`, `shakeAt`) |
| Organic motion | springs, anticipation, follow-through cascade, micro-idle, blinks, IK, arcs, weight shift, lean from acceleration | `src/utils/organicPhysics.ts` |
| Hanging / trailing things | simulated chains, ropes, lamps, bells; motion blur on fast moves | `src/engine/VerletChain.ts`, `src/engine/MotionLab.tsx` (`VerletRope`, `SubframeBlur`) |
| Real-life reference | the owner acts a beat on his phone → rig timing | `tools/ref_motion.py`, `src/engine/RefMotion.ts`, `/act-it-out` |
| 3D sets | toon sets with ink edges, fog, 2D characters on the floor | `src/engine/Stylized3DEnvironment.tsx`; `tools/blender_bake.py` + `GLTFProp` for hero props |
| Light | painted light presets, character rim/bounce/light wrap, squint test | `src/engine/PaintedLight.tsx`, skill `painted-light`, `tools/qa_values.py` |
| Nature | trees, meadows, cliffs, ranges; skies, weather, water | `src/engine/NatureKit.tsx`, `src/fx/` |
| Maps | journeys and places | skill `illustrated-maps`, `src/engine/IllustratedMap.tsx` |
| Focus + safe zones | muted/vivid, focus vignette, caption lock, safe-zone guide | `src/engine/ViewerFocus.tsx` |
| Hook + loop | headline component, loop whip | `src/engine/HookHeadline.tsx`, `src/engine/LoopBack.tsx` |
| Sound | foley engine, music bed ducking, mastering | `src/engine/SoundEngine.tsx`, `tools/make_score.py`, `tools/master_polish.sh`, FilmCow library |
| Voice + timing | transcript timings, dead-air trim, pacing check, lip sync | `tools/stt.py`, `tools/tighten_vo.py`, `tools/qa_pacing.py`, `tools/lipsync.sh` |
| Script | retention scoring | `tools/qa_script.py`, skill `retention-script` (structure only) |
| Openers | rotating opener families, first-2-seconds check | skill `swipe-stopper`, `tools/pick_opener.py`, `tools/qa_first2s.py` |
| QA | one command for motion, frames, shots, retention, UI zones, loudness | `tools/qa_all.py`, `tools/render_qa.sh`, `tools/qa_motion.py`, `tools/qa_frames.py`, `tools/qa_shots.py`, `tools/qa_ui_zone.py` |
| Craft skills | body mechanics, holding/carrying, facial timing, tools in hands, object accuracy, staging common sense, shot coverage, set detail, frame review | `animation-physics`, `biomechanical-acting`, `motion-lab`, `tool-handling`, `object-truth`, `staging-logic`, `shot-design`, `scene-detail`, `frame-critic` |

## 2. Hard-won lessons carried over (adapted)
1. Arms: 2-bone IK with joint limits; elbows point down/back; no chicken wings; elbows never fold into the torso; check every
   explicit hand target at full size.
2. Hands hold props for real: the prop is parented to the hand, fingers wrap OVER it; never a floating prop or empty grip pose.
3. What is in front of what: beards/manes over chests, hands over held objects' backs, feet on floors, people behind
   foreground pieces — check layering at full size.
4. Facing = travel direction; nobody walks backwards; a character walking away is drawn from behind and shrinks.
5. Head turns: the far eye narrows, the near eye stays full; blink on big turns; no "second nose" on 3/4 views.
6. Crowds stand in tiers (back row first, a step, front row); nobody hovers or overlaps heads.
7. Animals' necks/bodies leave the frame naturally, never a visible cut edge.
8. Tiny flat props (coins, leaves) get no thick ink hull (they read as spectacles at phone size).
9. Before/after = the IDENTICAL frame with one change, so the change reads instantly.
10. Every line's meaning is SHOWN; a symbol must be clear to a first-time viewer in 1 second at phone size.
11. A tracking camera aims at the walker's path so the walker never leaves frame.
12. After the checks pass, still watch a 1-fps sheet of the whole video and full-size frames of weak seconds — numbers
    miss things (props under YouTube's title, an invisible "change", a cut that goes wider instead of closer).
13. Frame 0 shows the FAMILIAR subject the hook is about, bright, eyes open, readable on mute.
14. No coplanar 3D faces (flicker); buildings on bases; plants attached to stems; leaves on branches.
15. One change per video when learning from numbers; a rule changes after 3 videos agree; never delete and re-upload.

## 3. NOT borrowed (Christian-channel-only)
Reverence guard and holy-figure rules · Orthodox visuals, icons, crosses, Scripture on screen · CHANNEL_DIRECTION "for every
Christian" wording · the Person/ActingPerson look (big storybook heads, icon looks) · Marcus as the default voice ·
"no deep thuds" taste rule (here a soft thud on heavy falls is fine) · Christian thumbnail format.
Stickman-channel rules (Doodle Folk, Calm Voice Loud Picture, Rick's-Clips spec) are not borrowed either.
