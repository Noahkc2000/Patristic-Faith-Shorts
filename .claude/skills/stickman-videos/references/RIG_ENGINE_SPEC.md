# Stickman rig, physics engine and emotion system — build spec (owner, 2026-12-07)

The owner's specification for the next-generation Stickman character. It goes with the MASTER REMOTION 2D STICKMAN
ANIMATION & ENGAGEMENT SPECIFICATION, now `MASTER_SPEC.md` beside this file, before 2026-12-24 at the end of CLAUDE.md (motion principles, lighting, pacing, code structure).

How it fits the existing channel (check with the owner before overriding any of these):
- **Where the code lives:** Stickman code stays in `src/stickman/` (never mixed with the Christian `Person` rig), so the
  `src/components/character/` folder named below = `src/stickman/character/` unless the owner says otherwise.
- **Our own look stays:** skin-tone heads, white eyes with pupils + lids, brows, nose, ears, mitten hands, coloured shoes
  (CHARACTERS.md, "original characters only"). The new rig changes how the body MOVES, not the do-not-copy design rules.
  The existing rig is `src/stickman/Stick.tsx` + `cast.ts`; the new one must be able to render every cast member.
- **Mouths:** move only on that character's own quoted words (LESSONS.md); `explaining` gestures sync to the voice only
  while the character's own line plays.
- **Story tone:** "Calm Voice, Loud Picture" — big physical comedy (trips, ragdoll falls) only where the story calls for it.

---

Build a complete, production-grade, articulated 2D Stickman Rig, Biomechanical Physics Engine, and Facial/Body Emotion System in TypeScript for Remotion inside `src/components/character/`.

Do NOT build a static image swapper or basic stick figure. Build a true hierarchical SVG skeletal rig driven by joint angles, inverse kinematics (IK), spring physics, velocity-based squash-and-stretch, and procedural biomechanical cycles.

Here are the exact technical modules and behaviors you must engineer in full detail:

---

### MODULE 1: HIERARCHICAL SKELETAL RIG (`StickmanRig.tsx`)
Create an SVG-based hierarchical bone structure where child joints inherit parent transformations via nested `<g>` elements with exact `transform-origin` pivot coordinates:
1. **Root / Pelvis (`hipCenter`):** Controls overall world `x, y` position, global `scaleX, scaleY` (for squash & stretch), and hip tilt/sway.
2. **Spine / Torso:** Anchored at `hipCenter`, rotates for slouching, leaning forward, arching back, or twisting. Includes a chest expansion factor for breathing.
3. **Neck & Head:** Anchored at `shoulderCenter`. Supports independent tilt (curiosity/confusion), nod (agreement/speech sync), recoil (flinch/shock), and droop (sadness/exhaustion).
4. **Arms (Left & Right — Separate Z-layers so one can pass behind torso and one in front):**
   - `Shoulder` -> `UpperArm` -> `Elbow` -> `Forearm` -> `Wrist` -> `Hand` (supports open palm, pointing finger, clenched fist, thumbs up, and gripping props).
5. **Legs (Left & Right):**
   - `Hip` -> `Thigh` -> `Knee` -> `Shin` -> `Ankle` -> `Foot` (with heel and toe pivot points so feet plant flat on the floor during walks/squats without sliding).
6. **Styling & Line Quality:**
   - Use rounded linecaps (`strokeLinecap="round"`) and linejoins (`strokeLinejoin="round"`).
   - Support customizable stroke thickness, primary body color, subtle joint tapering, optional accessories (hat, tie, glasses, holding props), and an integrated dynamic ground contact shadow that tracks the lowest foot/pelvis height relative to the floor plane.

---

### MODULE 2: PROCEDURAL BIOMECHANICAL LOCOMOTION & PHYSICS (`physicsEngine.ts`)
Write deterministic, frame-accurate biomechanical animation solvers (using `frame` and `fps`) with configurable `speed`, `weight`, and `energy` parameters. Every locomotion cycle must include proper center-of-mass (CoM) vertical bobbing, hip counter-rotation, and arm counter-swing:

1. **Walking (`walk`):**
   - Implement a realistic 4-phase gait cycle: *Contact -> Recoil (weight acceptance) -> Passing -> High-Point*.
   - **Physics:** Center of mass drops lowest during the Recoil phase and rises highest during the Passing phase. Arms swing in exact opposition to legs (`leftArm` forward when `rightLeg` is forward) with a 3-frame elbow lag. Feet roll from heel-strike to flat-foot to toe-off—zero foot sliding.
2. **Running (`run`):**
   - Forward torso lean (15°–25° into the direction of travel).
   - **Airborne Flight Phase:** Include moments where *both* feet leave the ground, accompanied by vertical stretch at launch and squash upon landing.
   - High knee drive, tight elbow bends (~90°), and rapid, snappy arm pumping.
3. **Sneaking / Tiptoeing (`sneak`):**
   - Hunched spine, lowered center of mass, knees bent throughout, exaggerated high-stepping with slow, deliberate foot placement, and hands raised slightly for balance.
4. **Sitting & Standing Transitions (`sitIdle`, `sitDown`, `standUp`):**
   - **Sitting Down:** Hinge hips backward first (counter-balancing by leaning torso forward), bend knees, drop CoM onto seat surface with a slight cushion bounce/squash on impact, then settle spine upright.
   - **Sitting Idle:** Subtle leg-crossing, foot-tapping, leaning back/forward, or resting elbows on knees.
   - **Standing Up:** Lean torso forward over feet first to shift center of gravity, push upward through knees with slight overshoot at full height.
5. **Jumping & Landing (`jump`):**
   - **Anticipation:** Deep knee bend and torso crouch (4–6 frames) with arms swinging back.
   - **Launch:** Explosive upward extension, arms throwing upward, vertical `scaleY` stretch.
   - **Apex:** Brief hang-time where limbs tuck slightly and velocity approaches zero.
   - **Landing:** Legs extend to meet ground, followed by heavy impact squash (`scaleY: 0.78, scaleX: 1.24`), arms flailing slightly for balance, then spring recovery to neutral stance.
6. **Falling, Tripping & Ragdoll Impact (`fall`, `trip`, `collapse`):**
   - **Trip/Stumble:** Front foot catches, hips lurch forward ahead of feet, arms windmill backward in panic trying to recover balance before gravity takes over.
   - **Freefall:** Limbs trail upward due to air drag; body rotates slightly toward horizontal.
   - **Ground Impact:** Full horizontal slam with a 2-frame impact freeze/hit-stop, sharp ground shadow expansion, secondary bounce of head and limbs settling onto the floor, and optional dust puff particles.
7. **Pushing, Pulling & Lifting Heavy Objects (`push`, `pull`, `lift`):**
   - **Heavy Physics:** Character leans at a 45° angle, legs braced wide, torso trembling slightly under strain (`Math.sin(frame * 1.5)` micro-jitter), slow heavy steps, and dramatic recoil when the object finally moves or drops.

---

### MODULE 3: EXPRESSIVE FACIAL & FULL-BODY EMOTION SYSTEM (`emotions.ts`)
Because stickmen rely on silhouette clarity and expressive minimalism, every emotion must drive **BOTH** clean, readable facial features (expressive eyes, dynamic eyebrows, and mouth shapes rendered cleanly inside/on the head) **AND** full-body posture/gestures simultaneously:

Build complete presets + smooth spring blending (`blendEmotions(emotionA, emotionB, progress)`) for ALL of the following states:

1. **Neutral / Calm (`neutral`):** Relaxed shoulders, gentle breathing sine wave, soft blink cycle, neutral mouth, slight weight shift.
2. **Happy / Smiling (`happy`, `laughing`):**
   - *Face:* Warm curved smile, upturned cheeks/eyes; for `laughing`, open D-shaped mouth with rhythmic head-back/chest-bounce cycles.
   - *Body:* Buoyant upward posture, slightly raised shoulders, lively bounce in the knees.
3. **Excited / Celebratory (`excited`):**
   - *Face:* Wide bright eyes, huge grin, raised eyebrows.
   - *Body:* High-frequency energy bounce, fists pumping or arms thrown overhead, leaning forward eagerly.
4. **Mad / Angry / Furious (`mad`, `furious`):**
   - *Face:* Sharp V-shaped furrowed eyebrows, narrowed eyes, clenched teeth or shouting mouth; for `furious`, subtle crimson tint/vein pop or steam puff.
   - *Body:* Rigid, tense posture, shoulders hunched high, clenched fists trembling at sides, leaning aggressively forward, heavy stomping weight.
5. **Sad / Upset / Defeated (`sad`, `upset`, `crying`):**
   - *Face:* Drooping outer eyebrows, downcast eyes, trembling frown; for `crying`, animated falling tear droplets.
   - *Body:* Collapsed/slumped spine, heavy head droop, arms hanging limp and close to the torso, slow shallow breathing, knees slightly buckled.
6. **Puzzled / Confused (`puzzled`):**
   - *Face:* Asymmetric eyebrows (one raised high, one furrowed down), squinted/searching eyes, crooked or wavy mouth.
   - *Body:* Distinct 15°–20° head tilt, one hand raised scratching the chin or back of head, hip shifted to one side.
7. **Unsure / Hesitant / Awkward (`unsure`, `awkward`):**
   - *Face:* Darting eyes (looking sideways), nervous flat/wavy smile, slightly raised inner brows.
   - *Body:* Closed-off posture, shoulders slightly drawn inward, one hand rubbing the back of the neck or opposite forearm, subtle nervous foot tap.
8. **Curious / Intrigued (`curious`):**
   - *Face:* Widened attentive eyes, raised eyebrows, small "o" or slight smile.
   - *Body:* Neck and torso leaning forward toward the point of interest, hands clasped behind back or resting on knees, head cocked slightly.
9. **Shocked / Surprised / Mind-Blown (`shocked`):**
   - *Face:* Wide-open eyes with contracted pupils, eyebrows shot high above head line, wide open "O" mouth.
   - *Body:* Instant 3-frame spring recoil backward, hands flying up near cheeks or head, brief vertical stretch before settling.
10. **Flinch / Startled / Scared (`flinch`, `scared`):**
    - *Flinch (Reactive 8–12 frame micro-action):* Instantaneous squint/shut eyes, head snaps back and down into turtle-neck tuck, shoulders spike upward, forearms raise defensively in front of chest/face, rapid spring recovery.
    - *Scared:* Trembling knees/hands, hunched protective posture, backing away slowly.
11. **Smug / Confident / Explaining (`smug`, `explaining`):**
    - *Smug:* Half-lidded eyes, asymmetric smirk, chin tilted up, arms crossed or hands on hips.
    - *Explaining:* Animated rhythmic hand gestures (open palms, counting points, sweeping gestures) synced directly to voiceover audio amplitude.
12. **Exhausted / Overwhelmed (`exhausted`):**
    - *Face:* Half-shut droopy eyes, heavy sighing mouth, sweat drop prop option.
    - *Body:* Deep forward slump, hands resting on knees panting, slow heavy chest heave.

---

### MODULE 4: REACTIVE MICRO-ACTIONS & COMPOSABLE LAYER (`ActionSequencer.tsx`)
Build a timeline helper and wrapper so I can layer actions and triggers cleanly in any Remotion scene:
- Allow triggering one-shot reactive interrupts (like `triggerFlinch(atFrame)`, `triggerNod(atFrame)`, `triggerPoint(atFrame, targetCoords)`, `triggerFacepalm(atFrame)`) on top of any base state (e.g., walking while looking puzzled, or sitting while flinching).
- Include a `<StickmanSceneDemo />` composition in `Root.tsx` that showcases a quick, well-paced test sequence demonstrating walking -> tripping/flinching -> puzzled head-scratch -> shocked reaction -> confident explaining against a sample background so I can immediately preview and verify every joint, shadow, and physics curve in Remotion Studio.
