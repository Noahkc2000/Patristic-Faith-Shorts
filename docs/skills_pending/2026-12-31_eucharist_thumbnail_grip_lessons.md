# Waiting for the owner's yes: the closed grip (2026-12-31)

Two skill files should carry this. Writing under `.claude/skills/` needs his yes each time. The sentence he can send:

> Yes. Add the closed-grip lessons from docs/skills_pending/2026-12-31_eucharist_thumbnail_grip_lessons.md to
> .claude/skills/real-hands/SKILL.md and .claude/skills/thumbnail-lab/SKILL.md.

## For `.claude/skills/real-hands/SKILL.md` (a new section at the end of the lessons)

**A held thing is GRIPPED, never pinched by a corner (the owner, 2026-12-31).** His words, on a thumbnail hand that held a
piece of bread by thumb and one finger: "is this how a person grabs bread in your opinion? ... their hand groups around a
thing on both sides so it doesnt fall". He had asked once already. The rule:

1. The hand CLOSES round the thing. Fingers on one side, thumb on the other, the thing seated in the hand. Ask: if the
   person shook the hand, would it fall? If yes, it is wrong.
2. Build: kind `grip`, `gripD` = the thing's own thickness in the hand's units, roll about 125 (the palm half toward the
   camera: the palm shows its width behind the thing, the thumb lies across the front, the fingers come over the top; at
   roll 95 the palm is edge-on and reads as a thin strip). `pinch` is for a coin, a pen, a thread. Never
   for a loaf, a cup, a stone, a fruit.
3. The hand CONTINUES the forearm. A hand that stands upright on a slanted sleeve reads as a broken wrist. The whole
   wrist is inside the sleeve's end: make the hand small enough, or the sleeve end wide enough.
4. `join` on the hand style (`TrueHandStyle.join`, opt-in; `CloseHand` has the prop). A finger that lies in FRONT of a held
   thing is drawn in another layer than the palm, so its root kept a full round outline: six blind reviewers called it
   "a sausage laid on the hand". With `join` that outline is left out where the finger lies over the palm or over its own back part: the finger grows
   out of the hand and bends in one piece.
5. Never patch a hand with a dot or a blob of skin colour. Three reviewers called it a wart.
6. Only natural creases on a hand seen large (his words: "keep necessary creases but take away ones that arent too
   natural to hands"): `omit={{nails: true, palm: true}}` (opt-in). The round nail mark read as a button, the palm
   creases as a loose oval. Keep the joint creases unless one reads as something else: on the small thumbnail hand the
   single crease at the bend read as a fingernail on the wrong end, so `joints: true` was added there.
7. A hand drawn BESIDE the rig (an overlay) is placed by measuring: draw three coloured dots at the rig's hand point
   through `extra`, render one still, read the dots' centres. With `people="2027"` the body draws 2.274 px a rig unit at
   scale 2, not 2, so a place worked out by hand is 60 to 100 px off.
8. WHICH HAND IS IT: name the arm first and set `side` from it (1 = a left hand, -1 = a right hand; his left arm is on the
   picture's right when he faces us). With the fingers up and the thumb toward the camera, the palm of either hand faces
   OUTWARD and the fingers curl away from the head. A palm that faces the head has its thumb at the back. The thumbnail's
   own hand was a right hand on his left arm through seven rounds; a reviewer who was asked nothing about it found it.
   Hold your own hand the same way before calling a hand done.
9. Blind reviewers, new ones every round, crops only, until none says WRONG. This hand took nine rounds and seventeen
   reviewers. The first "it looks right to me" was wrong three times. The last rounds all said ACCEPTABLE, none GOOD:
   what they still name is the look of the hand model itself (a plain thumb with no base, round finger segments).

## For `.claude/skills/thumbnail-lab/SKILL.md`, section 5b (replace the build note about the hand)

The hand that holds the thing is a `CloseHand` with kind `grip`, `gripD` = the thing's thickness, roll about 125, `join`,
and `omit={{nails: true, palm: true, joints: true}}`. In `Own` (the man holds his own piece) the hand is an OVERLAY after the figure, in
its own light group, placed with the measured map `TH_D.map` and turned to continue the forearm; the rig's own hand is
shrunk (`trueHand: {r: {kind: 'fist', size: 0.02}}`) and a cuff is drawn over the wrist. It is no longer drawn through the
rig's `extra` (a dark smudge fell on the bread there). See skill real-hands, "A held thing is GRIPPED".
