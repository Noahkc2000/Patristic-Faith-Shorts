# Nicholas v5: the owner's third frame notes (2026-12-23)

Owner, after v4: "At 0:35 the father's hand is faced or oriented the wrong way his thumb should be facing his body ... At
0:06 or 0:07 can you make Nicholas and his body actually look like he's inside behind the window? I want it exactly how it
is but make sure the window sill coming across his body is covering his body ... double check the shot from behind the
father of his beard and make sure it's the correct shape ... tell me what your thoughts are on the father's looks and
appearance when he bows down ... If he looks different or too different then try to make minor changes ... Run through
the video ... and do a double check on all flaws".

The voice, the script, the cuts, every camera and the sound are unchanged.

## 1. Nicholas at his window (0:05 to 0:08)

**What was wrong.** A person seen through a window was cut off at the OUTER edge of the opening. The wall is half a metre
thick. From a camera at eye height you look down onto the top of the sill, so the edge that hides his body is the INNER
edge of the sill, which is higher in the picture. His chest was drawn over the sill's top and over its front.

**The fix.** He is now clipped to both ends of the opening (`ClipQuad` at the wall's outer face and again at its inner
face; the wall thicknesses are `NICK_WALL` and `LOW_WALL` in `NicholasWorld.tsx`). The father at his own window in the
wide shot got the same.

**"Exactly how it is."** With the sill at 1.0 m the true cut left only his head and beard. The sill is now 0.9 m up (the
window is 10 cm taller, downward), so as much of his shoulders shows as before, and all of it is behind the sill. The
camera, his size and his place in the frame are the same (the shot is a match cut from Santa's face).

## 2. The father's hand at 0:35

His left hand was half out with the open PALM toward us and the fingers down: the thumb was on the outside. An arm that
hangs with the palm forward is a stiff, turned-out arm. The hand now hangs with its BACK toward us, loose, the thumb on
his body's side (`trueHand r: {kind: 'relaxed', roll: 30}` in shot 23a).

## 3. The father's beard from behind (0:31 to 0:34)

From the front his beard starts at the ears and is as wide as his head. From behind I had drawn a round tuft on each side
that hung BELOW the head, with bare skin between it and the ear: two tufts, not one beard. Each side is now a crescent
that leaves the ear and follows the jaw down to the collar (`REAR_BEARD` in `src/characters/Person.tsx`, only for looks
with `beardRear: 'full'`, which is this father alone).

## 4. The father when he bows (0:35 to 0:37): my view, and what changed

He did look like a different man. The bow is its own side-view drawing, and in it his beard hung only from under the chin,
behind the head. His jaw and cheek were bare skin. From the front his beard covers the whole jaw from the ears. Once his
head was down, that bare jaw was the biggest shape in the picture: he read as a bald man with no beard.

Minor changes, the pose untouched:
- the beard now covers the jaw from in front of the ear, under the cheekbone to the corner of the mouth, and the chin
  (the part on the face is fixed to the head; the part that hangs still swings);
- hair and beard meet behind the ear, as they do from the front (no strip of neck between them);
- the moustache is the lighter grey it is from the front; the beard's strands are light, as from the front.

## 5. The run-through

Read as half-second sheets of the whole video and full-size frames of every hand and every changed shot. Nothing else
needed a change. Left as they are, with the reason:
- 0:13, Nicholas's body dips twice as he weighs the bag (the flicker check's one warning): a movement, not a flash.
- 40.8 s, the caption "NO" touches his beard for one frame as it pops in: the framing is a match cut and is not moved.

## Rules to carry forward

1. A person seen through a window or a door is clipped to BOTH ends of the opening (the wall's outer face and its inner
   face). Clipped to one, the body is drawn over the sill or over the reveal.
2. When that cut hides more than the owner liked, move the opening (a lower sill), never the camera he approved.
3. A second drawing of a person (a side view, a back view) is checked against the front view feature by feature before it
   is used: where the hair ends, where the beard STARTS (the ears) and how wide it is, the moustache's tone, ears, clothes.
   Check it in the pose's extreme too: a head turned down shows the jaw as its biggest shape.
4. A hand that hangs shows its back or its thumb edge, the thumb toward the body. A palm turned to the viewer on a hanging
   arm is a gesture and has to look like one (the forearm raised, the palm up).

## Checks on the finished v5

Type check: no errors. Golden frames of older videos: PASS (85 identical; the rear beard is drawn only for a look that asks
for it). Master check: PASS with the same warnings as v4. Opening gate: PASS (the opening is not touched). Six proofs: 5 of
6 (the same one-frame caption touch at 40.8 s). Flicker: one WARN at 13.50 s, the same movement as in v4; no outdoor shot
flashes. Sound: v1's master, unchanged (-14.3 LUFS, true peak -1.4). Nobody has listened to it.
