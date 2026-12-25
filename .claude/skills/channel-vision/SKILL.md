---
name: channel-vision
description: Christian channel — the OWNER'S VISION for how every video must look and FEEL (owner 2026-12-18: "I want viewers to feel they stepped into my video for a moment and become somewhat fixated and immersed in it … not some cheap 2d animated channel but with real work"). Load it FIRST when planning, building or reviewing ANY Christian-channel scene or video, before the craft skills; it is the "picture my vision" brief and the IMMERSION PASS that routes every shot through hands, arms/mannerisms, faces, living world, sound and camera. Also load it whenever the owner says vision, feel, immersive, "step into", realism, cheap, empty, awkward, "move how people move", or asks why a scene doesn't feel right.
---

# Channel vision — "step into the video"

## 1. The vision in the owner's words (never lose these)
- Viewers should **feel they stepped into the video for a moment** and become fixated, immersed visually and by
  "the neat realism of my animations in my signature look as it is now".
- **Signature look stays**: 2D storybook rig characters inside stylized toon/painted 3D sets. Realism means believable
  MOTION, PROPORTION, DETAIL, LIGHT and SOUND inside that look — never photoreal, never a new style.
- A city must feel like a city: people walking by, things happening, "enough in the shot to make you feel there" —
  **an appropriate amount for the place**, not packed. Claude judges when and how much.
- **Passive background life**: two people talk while a boat crosses the water behind them.
- **Background objects as carefully made as foreground ones** — correctly fashioned, like real life, with texture (water!).
- **Hands, arms and bodies** must look and move like real people seen from the viewer's side — right size, never mittens,
  never awkward; fingers and their physics correct; mannerisms like real people.
- **Faces** move muscle by muscle, smoothly.
- **Sound** makes the viewer present: engaged, entertained, and still hearing every word.
- **Camera work** that sets the channel apart — every move means something.

## 2. What "immersion" is made of (the six layers — each has its own skill)
| Layer | The question | Skill / code (all opt-in, research in docs/research/MASTERY_2026-12/) |
|---|---|---|
| Hands | Right size? Fingers defined, grips wrapping the object, timing staggered? | animation-physics `09_HANDS_MASTERY.md` · `handModel:'true'` (+ `handSize: 1.15` when the figure is ~350–700 px tall; 1.0 for close-ups), `trueHand` |
| Arms + body | Shoulders rise with the arm, no twin arms, rest hands at the sides, gestures on stressed words, people never frozen, nobody in sync? | skill **body-language** · `arms:'real'`, `Mannerisms.ts`, Gesture `fluid`, `BodyTiming.ts` |
| Faces | Brows first, mouth after, lids follow eyes, smooth mouth, brow flash on stress, readable at phone size? | skill **face-acting** `FACE_ANATOMY_FACS.md` + `EYES_AND_SPEECH.md` · `src/engine/face/AUFace.ts`, `makeFaceLife({au, mouth:{mode:'continuous'}})` |
| Place | Does it feel lived in — the RIGHT amount for this place, hour, mood and shot? Distant things correctly made? Water premium? | skill **living-world** · `planDensity()`, `src/engine/world/*` (2D + `World3D` adapter), `PremiumWater` |
| Sound | Can you hear the place (bed, walla, footsteps on the drawn feet, birds in pauses) and still every word on a phone? | skill **sound-design** · `planSound()`, `SoundScene`, `tools/qa_phone_mix.py` |
| Camera | Is there a camera language card? Does every move have a reason? Eye-trace smooth across cuts? Scale reads? | skill **shot-design** `CAMERA_DOCTRINE.md` + `CAMERA_LANGUAGE_CARD.md` · `CameraLanguage.ts`, `Rigs.ts`, `tools/plan_camera.ts`, `tools/qa_eyetrace.py` |

## 3. The IMMERSION PASS (do it for every scene, before code and again on the draft)
1. **Place card** (one line): place · hour · weather · mood · what people are doing there at that hour (src/lore + living-world
   BACKGROUND_LIFE.md). Run `planDensity()` — it may say QUIET (prayer, tomb at dawn, a lone figure): then emptiness IS the
   point; add only wind, light, a bird.
2. **Depth layers**: foreground (something that frames or passes the lens), the subject, the mid life (extras, animals,
   stalls), the far world (correctly made buildings/hills with haze), the sky (cloud form, birds). At least one thing moves
   in a layer behind the subject in every shot longer than ~2 s — unless the planner says quiet.
3. **The subject still wins**: background life sits further back, lower contrast and lower saturation; nobody crosses the
   subject's face or a key action (`protect`); extras never look at the camera; nothing in sync.
4. **People**: draw every person through the ONE SWITCH `src/engine/Lampstand.tsx` (`<LampstandStyle>` + `<LampRig>` +
   `lampLook()`; it turns on every approved rig upgrade so none is forgotten). Then: true hands, real arms, mannerisms for anyone standing more than ~2 s, AU faces on every face ≥ ~90 px,
   period-correct casting for every extra (object-truth CASTING_PROTOCOL.md).
5. **Sound** follows the picture: what is seen is heard, at its distance, in its space; the hook line has only the voice.
6. **Camera**: from the camera language card; the move has a motivation and lands on its word; eye-trace flows across cuts.
7. **Check**: full-size stills AND a phone-size sheet; `qa_values` squint test; `qa_motion`; `qa_eyetrace`; `qa_phone_mix`;
   count fingers on every hand ≥ 40 px; look for the cheap tells below.

## 4. The "cheap 2D channel" tells — never ship one
- An empty street, an empty shore, a market with no people; a city that is a row of plain boxes.
- Everything frozen behind the speakers; extras walking in step or doing the same gesture at once.
- Distant things drawn as blobs (trees as stacked plates, houses as cubes with dot windows, mountains as pyramids — use
  `MountainRange`, never cones).
- Water as flat colour with dashes; boats sitting ON the water.
- Oversized or mitten hands; twin arms; elbows locked straight; a body frozen while the mouth talks.
- A face that changes all at once like a mask; a mouth that snaps between drawings; eyes that never move.
- Digital silence or a single loop under everything; birds chirping over the narrator's key word.
- A push-in on every shot; a camera that is calm when the story is intense; eye jumping across the frame on a cut.

## 5. When NOT to add
Reverent and solitary beats (Gethsemane, the tomb at dawn, a prayer, a deathbed), Scripture cards, the hook's first
sentence, and any beat where a viewer must read or think: keep the world quiet and the life minimal. "Appropriate" is the
owner's word — the planner's QUIET answer is as important as its BUSY answer.

## 6. Proof
The first full video built with every layer: **David vs Goliath v3** (docs/goliath/, 2026-12-18). Use its scenes as the
worked example once delivered.

## Immersion pass, added 2026-12-25: nobody on screen is a drawing
Before a shot is called done: every person in it has a life plan (`shotLife` -> `alive=`) or, at the least, the own
life that comes with `people="2027"` (the dead and people who lie down are told so). A person who stops like a paused
picture breaks the feeling of being there: that is our judgement, not a measured fact.
Details: skill apostolic-shorts, "People who are alive"; the by-eye rows: animation-physics PEOPLE_CARD section 6.
