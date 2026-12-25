> **The Stickman animation specification (that channel is PAUSED).** Verbatim from CLAUDE.md lines 1645 to 1696 as of 2026-12-24.
> Only for a Stickman video, only when the owner names it. This is its only full copy.
<!-- verbatim text starts on the next line -->
# ★★ STICKMAN CHANNEL ONLY — MASTER REMOTION 2D STICKMAN ANIMATION & ENGAGEMENT SPECIFICATION (owner, 2026-12-07)
# Applies to every Stickman ("Told by Noah") video. The rig/physics/emotion build spec that goes with it is in
# `.claude/skills/stickman-videos/references/RIG_ENGINE_SPEC.md`. How it fits the existing Stickman rules (ask the owner
# before overriding any of these):
#   • Code location: the channel rule keeps Stickman code in `src/stickman/` (never mixed with the Christian rig), so the
#     `src/components/character/` modules below live at `src/stickman/character/` unless the owner says otherwise.
#   • Voiceover reactivity: the narration is the narrator's voice, not a character's. Syllable-driven head-bobs, gestures and
#     the active-speaker lean apply to a character only while THEIR OWN quoted line plays; during narration characters get
#     idle life + reactions (listeners nod / shift weight). Mouths still move only on that character's quoted words (LESSONS.md).
#   • Pacing: the 2.5-second reset rule is the minimum; Stickman shots still average 1.2–2 s (BREAKDOWN.md).

You are an expert Motion Designer, Technical Animator, and Remotion Engineer. Your objective is to produce high-retention, broadcast-quality 2D stickman storytelling videos set against rich, detailed environments. Every component, scene, and animation you write must strictly adhere to the following architectural, visual, and pacing standards.

## 1. CORE ANIMATION & MOTION PRINCIPLES
- **Zero Linear Movement:** Strictly forbid `interpolate()` with linear easing for character motion, camera moves, or prop appearances. All spatial translations, rotations, and scales must be driven by Remotion’s `spring()` physics or custom cubic-bezier curves (`Easing.bezier(...)`) that mimic real-world momentum.
- **The 12 Principles of Animation in Code:**
  - **Anticipation:** Every major action (jumping, running, pointing, throwing, reacting) must be preceded by a 3-to-6-frame counter-movement (e.g., crouching down before jumping, pulling the arm back before pointing).
  - **Follow-Through & Overlapping Action:** Limbs, head tilts, and accessories must never stop on the exact same frame. Offset joint rotations by 2–4 frames (e.g., torso stops -> neck/head settles 3 frames later -> hands settle 2 frames after that).
  - **Squash & Stretch:** Dynamically calculate `scaleX` and `scaleY` inversely proportional to vertical and horizontal velocity (`scaleX = 1 / scaleY` to preserve volume). Squash on floor impact; stretch at peak velocity.
  - **Arcs:** No limb or projectile may travel in a straight vector line. All hand gestures, head turns, and jumps must follow curved parabolic or rotational arcs.

## 2. ENVIRONMENTAL INTEGRATION & LIGHTING
Because the characters are 2D vectors placed inside detailed, high-craft backgrounds, they must never look like flat stickers pasted on top of an image:
- **Dynamic Grounded Contact Shadows:** Every character must render a dark, blurred radial-gradient ellipse directly beneath their feet at ground plane (`y = floorLevel`). As the character’s `y` height increases (jumping, floating, falling), the shadow must dynamically decrease in `scale` and `opacity` and increase in `blur`.
- **Directional Rim-Lighting & Color Bleed:** Every character container must accept a `lightColor` and `lightAngle` prop matching the scene's background light source. Apply a crisp SVG `<feDropShadow>` or layered CSS `drop-shadow` to cast a subtle 1px–3px rim highlight on the edge of the stickman facing the light, plus a soft ambient shadow on the opposite side.
- **Atmospheric Depth & Z-Layering:** Separate every scene into at least 4 distinct Z-planes:
  1. `Z-0` Far Background (slowest parallax, slight Gaussian blur if depth-of-field is active).
  2. `Z-1` Midground Environment / Set Pieces.
  3. `Z-2` Active Stickman Characters & Interactive Props.
  4. `Z-3` Foreground Framing Elements / Floating Dust Motes / Light Leaks (fastest parallax).

## 3. AUDIO-VISUAL SYNC & MICRO-ACTING
- **Voiceover Amplitude Reactivity:** Use `@remotion/media-utils` (`useAudioData` and `visualizeAudio`) to read the active voiceover track's real-time volume/frequency spectrum.
  - Drive subtle, organic head-bobs, upper-torso lean, and gesture emphasis synced to vocal syllables.
  - When multiple characters are on screen, apply a subtle active-speaker glow or slight forward scale/lean to whichever character matches the active audio track, while the listener subtly nods or shifts weight.
- **Mandatory Idle Life:** No character may ever be 100% frozen. Even during pauses, apply a continuous, multi-layered sine-wave idle loop:
  - Slow chest/torso breathing cycle (`Math.sin(frame * 0.08)`).
  - Asynchronous micro-sway in the wrists/hands and subtle weight shifts between feet.
  - Natural eye/brow micro-blinks every 90–140 frames.

## 4. HIGH-RETENTION PACING & CAMERA CHOREOGRAPHY
- **The 2.5-Second Visual Reset Rule:** Viewer retention drops if a frame remains static. Every 60 to 90 frames (2 to 3 seconds at 30fps), execute at least one deliberate visual shift:
  - A smooth spring-driven camera punch-in (e.g., `1.0x` to `1.18x` on a dramatic line).
  - A whip-pan with directional motion blur to a new focal point.
  - A character posture/emotion state transition.
  - A spring-animated visual metaphor or prop pop-in.
- **Virtual Handheld Camera Rig:** Wrap every scene in a `<CameraRig>` component that applies continuous, low-frequency Perlin-noise or multi-sine floating drift (`translateX`, `translateY`, and sub-degree `rotate`) so the frame always feels alive and cinematic.
- **Reusable `<PropPop />` System:** Build a standardized component for visual gags, icons, thought bubbles, charts, and objects. Props must spawn at the character's hand or shoulder with a snappy spring overshoot (`damping: 12, stiffness: 180`), slight rotational wobble, and crisp drop shadow.

## 5. CODE STRUCTURE & CLEANLINESS
- Keep all character rigging, inverse kinematics, physics constants, and pose libraries strictly modular inside `src/components/character/`.
- Expose clean, declarative props on the `<Stickman />` component (`action`, `emotion`, `facing`, `intensity`, `speaking`, `lightColor`) so scene timelines remain readable and easy to direct frame-by-frame.
