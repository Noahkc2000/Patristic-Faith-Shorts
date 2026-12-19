---
name: tool-handling
description: Make every hand that USES something look physically right on BOTH channels — tools (plane, saw, adze, chisel and mallet, hammer, axe, drill), carrying a baby, leading an animal on a rope, torches, staffs, jars, straps — by placing the object in the world first and computing the hand targets FROM the object, sizing it to the rig's cartoon hands, lowering work surfaces to the rig's proportions, and moving the body with the stroke so arms never cross or bunch. Load it whenever a character works with a tool, carries a person or object, pulls/leads/holds a rope or strap, or when the owner says the hands look "jumbled", "not holding it right", "floating", or "can't tell what's happening".
---

# Tool handling — "the hands follow the tool"

Owner, 2026-12-10 (Joseph v1): *"make joseph doing that action way more accurately … it's hard to tell how the hands are
holding his tool and they look all jumbled … get it fully correct and realistically carried out physically"*, *"fix Mary's
hands, I can't tell what's happening there"*, *"make sure Mary is realistically holding Jesus in her arms"*.
This skill adds to `animation-physics` (04 HOLDING — grips, weight, contact) the CODE PATTERN that makes it come out right
on our rig, plus a card per object (`references/TOOL_CARDS.md`).

## 1. Why our rig makes this hard (know the numbers)
- 400 rig units = 1 m; rig height 700. Shoulders at (±80·build, −405) → the shoulder sits at about **1.0 m**, not 1.4 m,
  because the head is oversized. Upper arm 98, forearm 92 → **reach ≈ 190 units (0.47 m)**.
- `ikLimited`: the upper arm may swing ≤ 60° from vertical (except BIG_POSES) and the elbow stays below the shoulder.
- Hands are cartoon-big (a fist ≈ 55 units ≈ 14 cm). A true-size tool disappears under two fists.
So: a real 0.85 m bench puts the work at shoulder height → the forearms go flat, elbows pop up, the arms make "L"s and the
fists stack. Real-size props vanish. Both happened in Joseph v1.

## 2. The pattern (do all six)
1. **Place the object in the world** (3D position on the surface it rests on, or held at a body point) — never "where the
   hand happens to be".
2. **Size it to the HANDS, not the world** (frame-critic): draw the tool ≈ 4 fists long if it is a two-hand tool (a plane
   230 rig units, squashed vertically `ky ≈ 0.7` so it is not too tall), handles taller than a fist so their tops show above
   the fingers. Keep its true PROPORTIONS and its true parts.
3. **Lower the work surface to the rig**: a bench at `k ≈ 0.66` of real height (Roman carpenters worked low anyway) so the
   hands sit 110–130 units BELOW the shoulder. Benches have a `k` option (`Workbench k`).
4. **Put the tool OUT IN FRONT** of the body in the direction the character faces, so both arms reach down-and-forward
   (distance shoulder → hand 140–170 units: elbows soft, never locked straight, never an L).
5. **Compute the hand targets FROM the object**: project the object's grip points to the screen and convert to rig units
   `rig = (screen − feet) / scale` (`at(px, py)` in Joseph `S15a`). The hands can then never drift off the tool.
6. **The body moves with the work** (pelvis-first, biomechanical-acting): for a push stroke the body sways forward ~15 cm
   and the arms extend the last few cm. The REAR hand stays in front of the belly; the FRONT hand is a hand-span+ ahead.
   **Arms never cross; fists never stack.**

Draw order: the person's `layer="body"` (no arms) → the work surface (`fg3d`) → the object → `CharacterRig layer="arms"`
(`feetHidden`, `shadow={false}`) so the fingers wrap OVER the handle. For carried people/objects drawn in `over`: upper
arms first → the carried thing → forearms and hands on top (Mary carrying the Child: `MaryCarry`).

## 3. Both hands have different jobs
Never two identical fists side by side. Rear hand drives (fist round the handle), front hand guides/presses (fist on the
horn, or an open palm on the stock); a holding hand + a working hand; a cradling forearm under + a hand resting over.
Name each hand's job in a code comment.

## 4. Anything that connects must be drawn
If a hand pulls, the thing it pulls is visible and taut: a lead rope with a slight sag from the fist to the halter, a girth
strap from the saddle through the fist, reins, a bucket rope. A fist pulling on nothing reads as a floating fist.

## 4b. Solved grips and the finger counter (Ultra T10, 2026-12-19)

For a NEW scene on the Christian channel, place the holding hands with a plan instead of typing hand targets and
hand views: `src/engine/hands/TwoHands.ts` (`shaftHold` for any haft, staff, rope or strap in one or two hands;
`jarHold`, `scrollOpen`, `cradle`, `breadHands`, `oneHand` with `gripFor({shape, d})` from `Grips.ts`), then
`<LampRig {...rigProps(plan)} hold={…} />`. The plan gives the hand shape, the view (fingers across the haft, thumb
toward its upper end) and the contact points, and warns in `plan.notes` when the arm cannot reach. A tool with two
hands is ONE drawing passed through `bothHands()` so each half is layered with its own hand.
Then run `GL=angle node tools/qa_fingers.mjs <name> 'Comp:FRAME'` on the start, middle and end of the action.
Rules and numbers: `docs/research/ULTRA_2026-12/09_HANDS_ROUND2.md` §7.

## 4c. Hands that stay on things while the body moves (Ultra T15, 2026-12-19, Christian channel, opt-in)

When a person touches ANOTHER PERSON or works a thing over time (hand a cup or a jar, embrace, lead the blind, lift
someone up, support a weak man, carry a stretcher, push, pull a rope, pour, eat and drink, write, open a door, roll the
stone, haul a net, row), do not type hand numbers. Use an interaction from `src/engine/contact/Touch.ts` and draw it
with `<TouchScene touch={…} t x groundY k looks holy>` (`src/engine/contact/TouchStage.tsx`). The thing is placed first,
the hand is solved onto it, and it stays there through breath, steps, lean and acting.

Nine rules (full text: `docs/research/ULTRA_2026-12/15b_CONTACT_BUILD.md` §5): each hand stays on its own side of the
body · keep held points off the exact centre line · two people stand 380-440 units apart · a two-hand hold in front
needs the thing to overlap the body · the lean arrives WITH the hands · a held contact uses a face-only expression
(never `exhaustion`) · a supporting hand stays in view · when reach runs out move the feet, bend the hips or lean · a working hand is drawn CLEAR of the body's outline (a palm on the man's own chest reads as hugging himself, whatever the numbers say).

Checks: `npx tsx tools/qa_contact.ts` (maths), then probe the draft `--every 1` to a file named `..._probe.json` and
run `npx tsx tools/qa_contact.ts <that file>` (gap and slip of every held hand in the finished picture).

## 5. QA (full-size crops of the hands at the start, middle and end of the action)
☐ can a stranger say what the tool is and how it is held in 1 s? · ☐ each hand's job is different and readable
☐ handles/edges visible above or between the fingers · ☐ no crossed arms, no stacked fists, no L-arms (elbow above the hand
with a flat forearm at shoulder height) · ☐ every explicit target passes ikLimited (≤ 60°, elbow below shoulder, reach ≤ 190)
☐ the object rests ON something or is held — never floats · ☐ connections drawn (rope, strap) · ☐ the stroke has
anticipation, a push driven by the hips, follow-through, and a reset (lift on the return for a plane)
