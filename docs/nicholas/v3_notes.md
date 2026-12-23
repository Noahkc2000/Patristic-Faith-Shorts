# Nicholas v3: the owner's second set of frame notes (2026-12-23)

The voice, the script, the cuts and every camera are v2's. Only the drawings named below changed.

## What the owner asked, and what was done

| Time | The note | The cause found | The fix |
|---|---|---|---|
| 0:40 | "his thumb on right hand is on the right it should be on the left" | The rig draws a figure's two hands as seen from the FRONT. A figure drawn from behind (`back`) kept those shapes, so the hand on the right of the picture (his real right hand) had a left hand's thumb. | New opt-in hand option `mirror` (`trueHand={{r: {mirror: true}}}`) in `src/characters/Person.tsx`. Used on Nicholas's hand in the lift, and on the father's hand when he reaches (0:30) and catches (0:31), which had the same fault. |
| 0:37 | "a better grab with his hand" | The hand was a closed fist placed by its wrist, so the fist sat beside the arm instead of on it. | The hand library's own shape for a palm laid on an arm or shoulder (`hug`, placed by its palm). Fingers go round the father's upper arm, the thumb stays on our side. On "promise" the same hand opens and lies on his shoulder. |
| 0:31 | "two strands of hair not a filled in beard" | From behind, the rig drew the beard as two thin slivers beside the jaw. | New opt-in look field `beardRear: 'full'`: a full lobe of beard at each side of the jaw, in the beard's colour, with two strand lines. On for the father. |
| 0:32 | the hood coming off | A dark arc was drawn in FRONT of him and rose above his head for four frames (it read as a ring over a holy head). The shadow on his face spilled outside the hood and vanished in one frame. | The hood now drops BEHIND his head and shoulders in 0.2 s (drawn before him). The face shadow is clipped to the hood's opening and lifts over three frames. Nothing is ever above his head. |
| 0:10 | the daughters lying on the floor | Their heads and bolsters lay exactly at the foot of the back wall, so they read as propped against it. The direction they lie in was already right (worked out from the floor, feet to head). | In this shot only, the mat and the three girls are 0.34 m out from the wall. Floor shows beyond their heads. A soft shadow under each girl. The bolsters are a little narrower so one girl's bolster no longer lies over her sister's cheek. Same camera and pan. |
| 0:17 | "make the end of the pathway complete" | Nothing closed either end of the lane: the ground's edge showed as a flat line under the stars. | West end: a house built across the lane with a round-arched passage through to the next street, a worn step, a lamp glowing beyond, cypresses behind. East end: a garden wall with a plank gate, an olive, a house. OUR CHOICE: the Life of Nicholas names no street. |
| 0:17 | "make the floor not flashing" | Paving joints are lines 1.6 cm wide. Far from the lens the short cross joints are thinner than a pixel and flicker as the camera rises. | For this shot the cross joints are drawn only near the camera and thin out with distance (`Lane calmFrom`). The long joints along the lane stay. |

## Rules to carry forward

1. A hand on a figure drawn from BEHIND takes `mirror: true`. Check the thumb side on every back view.
2. A hand that takes hold of a person uses the `hug` hand shape (placed by its palm), never a fist placed by its wrist.
3. A bearded man seen from behind takes `beardRear: 'full'`.
4. A hood that comes off falls back and down behind the head. Never draw a shape that rises above a holy figure's head.
5. A shadow that belongs to a face is clipped to that face.
6. People asleep on the floor need floor beyond their heads, and a shadow under them.
7. A street has an end. Decide what it leads to and draw it.
8. A red roof or any strong bar at head height beside a holy head is moved or recoloured.
9. Thin lines far from a moving camera flicker. Thin them out with distance.

## Not changed

The opening, the voice, the sound mix (v1's master), all cameras and cuts.
