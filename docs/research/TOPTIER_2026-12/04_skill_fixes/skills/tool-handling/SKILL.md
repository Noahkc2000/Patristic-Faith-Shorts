---
name: tool-handling
description: Make every hand that USES something look physically right on BOTH channels — tools (plane, saw, adze, chisel and mallet, hammer, axe, drill), carrying a baby, leading an animal on a rope, torches, staffs, jars, straps — by placing the object in the world first and computing the hand targets FROM the object, sizing it to the rig's cartoon hands, lowering work surfaces to the rig's proportions, and moving the body with the stroke so arms never cross or bunch. Load it whenever a character works with a tool, carries a person or object, pulls/leads/holds a rope or strap, or when the owner says the hands look "jumbled", "not holding it right", "floating", or "can't tell what's happening".
---

# Tool handling — "the hands follow the tool"

## WHAT TO DO (ten lines)
1. Find the object's card in references/TOOL_CARDS.md and read all of it.
2. Put the object in the world first, at the size of the hands. (section 2)
3. Lower the work surface so the forearms slope down (k about 0.66). (section 2)
4. Get both hands from a plan (`shaftHold`, `jarHold` ...) and read `plan.notes`. (section 4b)
5. A person working a thing over time: a touch from `src/engine/contact/Touch.ts`. (section 4c)
6. Give each hand its own job. (section 3)
7. Draw what connects them: rope, strap, chain. (section 4)
8. Layer: body, surface, object, arms. Pass the object as `hold` so the checks can see it. (section 2)
9. Let the body move with the stroke. (section 2)
10. Run `tools/qa_fingers.mjs`, `tools/qa_contact.ts` and the rig audit; crop the hands at the start, middle and end. (section 5)

On every draft with a person, walk the one-page people card: `.claude/skills/animation-physics/references/PEOPLE_CARD.md`.
A rule written in several skills has ONE owner: `animation-physics/SKILL.md` "Who owns which rule (2026-12-24)".

Owner, 2026-12-10 (Joseph v1): *"make joseph doing that action way more accurately … it's hard to tell how the hands are
holding his tool and they look all jumbled … get it fully correct and realistically carried out physically"*, *"fix Mary's
hands, I can't tell what's happening there"*, *"make sure Mary is realistically holding Jesus in her arms"*.
This skill adds to `animation-physics` (04 HOLDING — grips, weight, contact) the CODE PATTERN that makes it come out right
on our rig, plus a card per object (`references/TOOL_CARDS.md`).

## 1. Why our rig makes this hard (know the numbers)
- 400 rig units = 1 m; rig height 700. Shoulders at (±80·build, −405) → the shoulder sits at about **1.0 m**, not 1.4 m,
  because the head is oversized. Upper arm 98, forearm 92 → REPLACED 2026-12-24 (see animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md "0. The rig's reach (measured 2026-12-17, Goliath)"; about 186 measured on the drawn arm): **reach ≈ 190 units (0.47 m)**.
- `ikLimited`: the upper arm may swing ≤ 60° from vertical (except BIG_POSES) and the elbow stays below the shoulder.
- REPLACED 2026-12-24 (see animation-physics/references/09_HANDS_MASTERY.md "2. Size — hands are sized to the FOREARM, never to the big head"): Hands are cartoon-big (a fist ≈ 55 units ≈ 14 cm). A true-size tool disappears under two fists.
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
with a flat forearm at shoulder height) · ☐ every explicit target passes ikLimited (≤ 60°, elbow below shoulder, REPLACED 2026-12-24 (see animation-physics/references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md "0. The rig's reach (measured 2026-12-17, Goliath)"; about 186 measured on the drawn arm): reach ≤ 190)
☐ the object rests ON something or is held — never floats · ☐ connections drawn (rope, strap) · ☐ the stroke has
anticipation, a push driven by the hips, follow-through, and a reset (lift on the return for a plane)

## 6. A hand that closes on nothing (2026-12-24)
`node tools/qa_rig.mjs out/qa/<Comp>_probe.json` now warns EMPTY-GRIP: a hand in a closed shape (`grip`, `hug`, `pinch`)
with no `hold` for half a second or more. A catching hand that closes on air was one of the faults five fresh reviewers
agreed on. Every thing a hand holds is passed through `hold={{l, r}}` or a hand plan, so the check can see it. A thing that
the scene draws beside a closed hand is reported too: pass it as `hold`, or say in one line that it is held by the scene.
A closed hand that is MEANT (a fist of anger; a hand closed on a thing of the set, such as the arm rest of a throne, where
nothing can be passed as `hold`) takes the shape `fist`: the check never counts a `fist`. Two closed hands low at both
sides that mirror each other are not counted either; the check says them in a note, because one thing carried low between
two hands (a plank, the two poles of a litter) looks the same to it. Look once.
Taking hold of a PERSON: the hand library's `hug` shape, placed by its PALM (closed on an arm
`{...HAND_SHAPES.hug, grip: 0.6, flex: 12}`, laid on a shoulder `grip: 1.5`), never a fist placed by its wrist.

## HONEST LIMITS
- The big head puts the shoulder at about 1.0 m, and an arm reaches only about 0.47 m. (section 1)
- A real-size bench sits at shoulder height on this rig, so benches are drawn lower than life.
- When a plan warns in `plan.notes`, the arm cannot reach: move the feet, not the arm.
- Hands cannot go above the head: no overhead swing, no hand on a helmet's crown.
- The numbers can pass while the picture is wrong (a palm on the man's own chest). Look at it.
