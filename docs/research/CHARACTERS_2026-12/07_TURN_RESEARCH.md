# Stage 7: how a turned person is drawn so it is not a card (the short page)

Date: 2026-12-26. The long notes with every page that was opened are in `07_raw_turn_research.md`.
The helper read 31 pages as text. It did not see their drawings. So "a page says" means the page's words say it.
Where no page gave a number, the number is our own sum from geometry, and it is marked "our sum".

## The nine rules we built on

1. **The head gets wider, the body gets narrower.** (our sum) A head is deeper than it is wide, a chest is flatter
   than it is wide. So in a turn the head grows to about 1.15 of its front width and the chest shrinks to about
   0.65. A card shrinks everything together. This one difference is the strongest sign of a solid person.
   In the code: `headWide` (1.16 in profile) and the body's cross-sections in `src/characters/SolidTurn.ts`.
2. **Everything on the head moves round a ball.** (our sum) A feature sits at radius x sin(turn + its own angle).
   Nose 0, eyes 22 degrees each side, ears 100 degrees each side. A feature is hidden once it passes the edge.
   So: two eyes up to about 55 degrees, one eye from 65 to 115, none from 125. The far ear is gone from 40 to 150.
3. **In profile the face is an outline, not features on a ball.** (pages 6, 8, 12) Brow, nose, lips and chin stand
   out of the ball as one line. The ear sits just behind the middle. The neck leans forward: high at the back, low
   at the front (pages 7, 10).
4. **One shoulder in profile, no shoulder balls.** (pages 15, 17) The near arm lies ON the body. The far arm is
   hidden unless it swings out. At three quarters the near side is larger and the middle line sits at one third.
5. **Belt and hem are curves, bent the same way.** (page 23, and our sum) A belt round a body is an ellipse seen
   from the side. A straight belt says "flat board".
6. **Feet follow the body.** (page 21) From the side a shoe is long, from the front short. From behind we see the
   heel. The far foot stands a little higher in the picture.
7. **The back is not the front without a face.** (pages 20, 24, 25, 26) The mantle lies on the correct shoulder
   and its edge runs the other way. Hair steps in at the nape. Thin ears at the edges. A long fold off centre.
8. **A beard from the side runs along the jaw.** (pages 6, 8) From in front of the ear to the chin, then it hangs
   in front of the chest. A squeezed front beard is a box.
9. **Even good cut-out rigs swap drawings at a few angles.** (pages 18, 29, 31, and search excerpts for Harmony and
   Moho) Nobody trusts one sliding face through 180 degrees. They hide each swap. We hide ours behind a moving
   edge (a wipe), so no frame shows one drawing replaced by another.

## Two warnings the research gave us

- **Do not hold a person at 60 to 75 degrees.** (our sum, from rule 9) There a flat face is weakest. Hold at 30 to
  45, at 90, at 135 or at 180. Pass through the rest. Our own pictures agree: see the report.
- **Not everything turns at once.** (page 30) Eyes first, then head, then chest, then feet, each a few frames
  later. A head turn moves along a soft arc and may hold a blink in the middle. This stage built the turned
  drawing. It did not build that order of movement. A scene can do it by hand with `turnedHead`.

## What no page gave

No page gave a number for: the angle where the far eye goes, a robe hem from the side, a veil from behind, or a
walk seen from three quarters. Those are our own choices. They are named as such in the report.

## Faults that make a card or a puppet, and the fix

| Fault | Fix |
|---|---|
| Body as wide in profile as in front | Chest about 0.65, belt and hem about 0.73 of the front width |
| The head narrows with the body | The head widens to about 1.15 |
| Two round shoulder balls | One shoulder in profile, no outline across the top |
| Both arms pinned to the outer edges | Near arm on the body, far arm hidden |
| Face features in their front places at three quarters | Move them round the ball; the far eye narrower |
| Feet still point at the camera | Feet follow the turn; heel from behind; far foot higher |
| Straight hem, straight belt | Both are curves, bent the same way |
| Neck in the middle, upright | The neck leans forward |
| Back hair like a box or helmet | It steps in at the nape; thin ears at the edge |
| Back view = front view without a face | Mantle on the correct shoulder, heels, a fold off centre |
