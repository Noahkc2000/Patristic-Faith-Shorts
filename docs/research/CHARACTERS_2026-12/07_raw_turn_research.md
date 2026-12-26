# 07 raw research: how to draw a turned person so it is not a card

Date: 2026-12-26. Web pages were read only. Nothing was installed.

**Marks.** A = stated by a named page I opened. B = several pages agree in general terms. C = my own inference, or my own sum.
**How the pages were read.** Through a reader tool that sums a page up in text. I did not see the drawings on the pages. So A means "the page's text says it", not "I measured the picture".
**What the web did not give.** No opened page gave a number for: the angle where the far eye goes, robe hems from the side, a veil from behind, a walk seen from behind, or Kurzgesagt / South Park turns. Those rules are C. Judge them by eye on a test sheet.
**Yaw.** 0 = front, 90 = profile, 180 = back. R = half the head's front width (125 units here). Sources are numbered [n]; the list is at the end.

## 0. Three sums that drive a continuous turn (all C, from geometry)

- Rule: outline width at any yaw = front width x sqrt(cos^2(yaw) + k^2 x sin^2(yaw)), where k = depth / width of that part.
  - Head, k 1.15: 1.04 at 30, 1.08 at 45, 1.11 at 60, 1.15 at 90. The head gets WIDER as it turns.
  - Chest, k 0.65: 0.93 at 30, 0.84 at 45, 0.75 at 60, 0.65 at 90. The body gets NARROWER as it turns.
  - Hips / robe at belt, k 0.73: 0.94, 0.88, 0.81, 0.73.
  - The two moving in opposite directions is a strong cue of a solid person. A card shrinks everything together.
- Rule: a feature on the head sits at x = R x sin(yaw + a). Here a is its angle round the head from the nose, plus on the far side, minus on the near side. It is hidden when yaw + a is over 90 (or under -90). Multiply x by the ellipse above for a deep head.
  - Good starting angles: nose 0, eyes 22 each side, ears 100 each side (just behind the middle).
- Rule: a part that sticks out (nose, ear) reaches past the outline while p x sin(angle) is over 1, where p is its reach in head radii. A nose at p 1.2 breaks the far cheek line from 56 to 124 degrees.

| Yaw | nose x/R | near eye x/R | far eye x/R | near ear x/R |
|---|---|---|---|---|
| 0 | 0 | -0.37 | 0.37 | -0.98 (edge) |
| 30 | 0.50 | 0.14 | 0.79 | -0.94 |
| 45 | 0.71 | 0.39 | 0.92 | -0.82 |
| 60 | 0.87 | 0.62 | 0.99 (gone behind the nose) | -0.64 |
| 90 | 1.00 | 0.93 | hidden | -0.17 |
| 120 | 0.87 (tip about to go) | hidden | hidden | 0.34 |
| 135 | hidden behind cheek | hidden | hidden | 0.57 |
| 150 | hidden | hidden | hidden | 0.77 |
| 180 | hidden | hidden | hidden | 0.98 (edge) |

## 1. Head in profile

- Rule (A): nose tip to back of head is about the same as crown to chin. The profile fits a square. Source: The head in profile, OpenLearn Create [1].
- Rule (A): head height and head depth are about equal; this stops the chin getting too long. Source: Easy to Follow Side Profile Tutorial, Clip Studio Tips [2].
- Rule (A for the table, C for the ratio): real heads are 1.30 times as deep as wide (men 7.87 in long, 6.06 wide; women 7.48 and 5.79). Source: Anthropometric Data for U.S. Adults, NC State Ergonomics Center, from the 2012 US Army survey [3].
- Rule (C): our head is a wide cartoon ball, so do not use the full 1.30. Start at skull depth 1.10 to 1.20 x front width (275 to 300 units), nose not counted. Check it against the square rule: depth with nose should be near the head height.
- Rule (A): in the side view the skull ball's flat side is a full circle near the middle of the skull. Its height is 2/3 of the ball at any angle. Source: Proko, Head Side View [4] and Head from Any Angle [5].
- Rule (A): the bottom back of the skull sits a little higher than a perfect ball. Tuck it up there. Source: Proko, Head Side View [4].
- Rule (A): the ear sits just behind the middle line, between the upper eyelid and the bottom of the nose, tilted slightly. Source: Basics of the Face, Envato Tuts+ [6]. Two pages say the ear BEGINS at half depth: Adobe, How to Draw People [7]; Clip Studio [2] says about the centre, shifted to the back.
- Rule (B): so the front edge of the ear is at 50 % of head depth and the ear fills about 50 to 65 %. Ear height = brow or eye line to nose base. The 65 is C.
- Rule (A): ear length is about nose length. Source: Clip Studio Tips [2].
- Rule (A): the eye in profile is a triangle or arrowhead, not an almond. Sources: Clip Studio [2]; Tuts+ [6].
- Rule (A): the iris is barely seen from the side, but leave a hint of it. Readers found a missing iris odd. Source: Tuts+ [6].
- Rule (A): outer eye corner to back of ear is about the same as inner eye corner to chin. Source: OpenLearn [1].
- Rule (C): point of the "<" toward the ear, open side toward the nose. Eye width about half its front width. Front of the eye 10 to 15 % of head depth behind the brow. Never touching the face outline. The iris is a tall thin ellipse, cut by the front of the eye.
- Rule (A): the nose root dips in at or just above the eye line. The brow is the most forward point above it. Source: Tuts+ [6].
- Rule (A): the lips make an arrowhead. The upper lip is flatter and sloped, the lower lip rounder. The mouth line slants down from the lips and only then rises to the corner, even in a smile. Source: Tuts+ [6].
- Rule (A): the chin is level with, or slightly behind, the lower lip. Source: How to Draw a Face from the Side, Art in Context [8].
- Rule (C): outline order from the top: forehead, dip, nose, dip, upper lip, notch, lower lip, dip, chin. At small size keep three bumps (nose, lips, chin). A beard replaces the last three with one forward-leaning mass that starts at the ear.
- Rule (A): the mouth is short in profile. Near-profile it is a very small slit. Source: Tuts+ [6]. (C: about 1/3 of front width.)
- Rule (B): the jaw line runs from the chin back and up toward the ear. The corner is under the ear, near the middle of the skull's side circle or a little behind. Sources: Proko [5]; Fashion Faces, Dummies [9].
- Rule (C): draw the jaw as an inner line plus a flat shade below it. It should stop short of the ear, not close a box.
- Rule (A): the neck leans forward from the rib cage. Source: Adobe [7]. Proko says to always draw the neck on a diagonal: Extreme Poses [10].
- Rule (A): under the chin, the neck starts about halfway along the jaw. Source: Clip Studio [2].
- Rule (C): the neck joins the skull high at the back (about ear-lobe or nose-base height) and joins the chest lower at the front. Lean 15 to 25 degrees. Neck depth 45 to 55 % of head depth. The head's centre sits in front of the neck's base.
- Rule (A): hair has thickness and stands a little off the skull. Source: Clip Studio [2]. (C: 6 to 10 % of head radius.)

## 2. Head at three quarters

- Rule (A): shift the centre line toward the side the head turns to, and curve it like a line on a ball. Sources: Dessindigo, Three-Quarter Face [11]; Dummies [9].
- Rule (C): shift = R x sin(yaw). That is half the radius at 30 degrees and 0.7 at 45. A shift under 0.3 R looks like a front face that slid.
- Rule (B): the near side is wider and clearer, the far side recedes, the far eye is much less visible. Sources: Dummies [9]; Don Corgi [12].
- Rule (C): width of a flat feature = front width x cos(yaw + its own angle). At 30 degrees: near eye about 0.99, far eye about 0.62. At 45: near 0.92, far 0.39. Height does not change.
- Rule (A): the nose can start to cover the far eye, and the far nostril, depending on the angle. Source: Don Corgi [12]. The far line of the nose bridge becomes almost essential. Source: Tuts+ [6].
- Rule (C, no page gave degrees): the far eye starts to be cut by the bridge at about 45 to 50 degrees and is fully gone by about 60 to 65. Clip it behind the bridge. Do not fade it.
- Rule (C): the far face outline is not an arc. From the top: brow bump out, eye socket in, cheekbone out, a run in to the mouth, chin out. Tuts+ [6] names the brow and cheekbone as the first points seen.
- Rule (A): the far cheek and jaw drop from the end of the brow line to the chin with a slight outward curve. Source: Loomis Method, Fine Art Tutorials [13].
- Rule (A): the near ear is in the lower back quarter of the side ellipse, its base level with the nose base. Sources: Dessindigo [11]; Fine Art Tutorials [13].
- Rule (C): the near ear slides inward from the edge (0.94 R at 30, 0.82 R at 45, 0.64 R at 60) and gets wider as it turns to us. The far ear is gone from about 20 degrees.
- Rule (C): more hair and skull must show behind the near ear with every degree. If the ear stays on the outline, the head is a card.

## 3. Back and three-quarter back of the head

- Rule (A): the back of the head is boxy and broad. Use the base of the skull as the guide line in place of the brow line. A line across the back of the neck, near the hairline, does the same job. Source: Proko, Extreme Poses [10].
- Rule (A): from three quarters behind, lift the far chin corner and aim the jaw line at the ear. Source: Proko [10].
- Rule (A): order in which the face appears when turning from back to front: first brow and cheekbone, then lashes, then part of the eyebrow, then the nose tip from behind the cheek, then eyeball and lips. The neck line crosses in front of the chin and points to the ear. Source: Tuts+ [6].
- Rule (C, fits that order and my sum): at 135 draw NO nose, eye or mouth. Draw only the far cheek and brow edge, a jaw line, the near ear and a beard tip if he has one. The nose tip appears at about 120 to 125. The eye wedge appears at about 110.
- Rule (A): from behind, the ear is a rim joined to the head by a funnel, and it tilts forward. Source: Tuts+ [6]. At three quarters from behind it looks like a question mark with the lobe as the dot. Source: Pencil Kings, Ear Rear View [14].
- Rule (C): at 180 each ear is a thin crescent, about 1/3 to 1/2 of its front width, no inner detail, on the edge, between brow and nose-base height. At 135 the near ear is at 0.57 R toward the facing side. Behind it lies all the hair.
- Rule (C): the nape hairline is a shallow curve or soft W at ear-lobe height, narrower than the head. Below it 0.2 to 0.4 R of bare neck shows on a short-haired man.
- Rule (C): outline of the short-haired back head: wide at ear height, then stepping in to the neck. The neck is 55 to 65 % of head width. A straight drop from head to shoulder makes a helmet.
- Rule (B, from search excerpts only): hair starts from a whorl at the back of the crown, and strands run outward from it. (Clip Studio hair pages, listed as not opened.)
- Rule (C): put the crown point at 20 to 25 % of head height from the top and 5 to 10 % off centre. Draw 4 to 7 strand lines that bend round the skull and stop at different heights. Never mirror them.
- Rule (C): long hair from behind has two parts. Above the ears lines follow the ball. Below, they hang almost straight. The mass is widest at the shoulders or just above. The lower edge is broken into 3 to 5 uneven locks and lies OVER the robe with a shade under it.
- Rule (C): head cloth from behind: 1 long fall line from the crown, 5 to 15 % off centre, plus 2 to 3 shorter folds each side. They start at the crown or the head band, not at the hem. The cloth touches the skull at the top, leaves it at the widest point, then falls to the shoulders and breaks there. A band pinches it in by 3 to 6 %.
- Rule (C): head cloth in profile: the front edge runs from forehead past the temple, in front of the ear, to the collarbone. The back edge clears the nape. Leave a gap in shade between cloth and neck.

## 4. Torso in profile and three quarters

- Rule (A for the table, C for the ratios), from NC State [3], middle values, men / women:
  - Chest depth / shoulder-bone width: 0.61 / 0.67.
  - Chest depth / full shoulder width with the arms: 0.50 / 0.54.
  - Belly depth / hip width: 0.73 / 0.64.
- Rule (C): so "60 to 70 %" is right when the width does NOT include the arms. If the front drawing includes both arms, the profile body is only about half of that total. Then the near arm is drawn on top of it.
- Rule (A): from the side the torso hardly narrows at the waist. Use two blocks, chest and hips, at a slight angle to each other, with an S curve through them. The S is stronger for women and softer for men. Source: Side View Torsos, Dummies [15].
- Rule (A): the spine is a flattened S. It is furthest back at shoulder level and furthest forward just above the pelvis. Source: Basic Body Proportions, Tuts+ [16].
- Rule (A): the chest is naturally forward in an upright body. A smooth arc runs head, chest, feet. A flat or reversed arc is a slouch. Source: Tuts+ [16].
- Rule (C): offsets from a straight upright line, as part of torso depth: upper back out 8 to 12 %, small of the back in 6 to 10 %, chest front out 6 to 10 % at armpit height, belly out 3 to 8 % just below the belt. Front and back curves must peak at DIFFERENT heights. Two parallel sides read as a plank.
- Rule (A): the arm hole sits in the upper BACK corner of the chest block when the figure is in profile. The page says "top left", in a drawing I did not see. Source: Dummies [15]. "Back" is my reading (C).
- Rule (B, search excerpts only): a standing person's ear, shoulder joint, hip and front of ankle lie on about one upright line. (ACSM, Assessing Static Posture, did not open.)
- Rule (C): shoulder pivot at 50 to 60 % of torso depth measured from the chest front. Never at the front edge. Never on the outline.
- Rule (A): the upper arm falls nearly straight and the elbow is under the shoulder or a little behind. The forearm is not upright. The wrist falls forward over the hip bone. Fingers curl slightly and end at mid-thigh. Source: Tuts+ [16].
- Rule (A for the table, C for the ratio): fingertips hang at 37 % of body height above the floor. The hip point is at 51 %. Source: NC State [3]. (On a 2.8-head figure use "mid-thigh", not the 37 %.)
- Rule (C): elbow bend 10 to 20 degrees. The hand ends 5 to 15 % of torso depth in front of the shoulder line.
- Rule (C): in profile there is ONE shoulder. It has no ball outline. Near sleeve and chest are one line at the top. The outline of the arm starts at the armpit, below the shoulder, and goes down. The neck's back line flows into the upper back.
- Rule (A): at three quarters the front centre line is about ONE THIRD across the torso from the far side, not halfway. Source: Three-Quarter Torsos, Dummies [17].
- Rule (A): at three quarters the shoulders have different sizes, and the near leg is wider. Leaving them the same is a listed weak point. Source: Turnaround, Domestika [18].
- Rule (C): far shoulder: 0.5 to 0.6 of its front reach at 45, 0 by about 70 to 75. The far upper arm goes behind the chest from about 30.
- Rule (C): order from back to front in profile: far arm, far leg, robe body, near leg shape, beard or hair, near arm. From behind (over 90) beard and hands held in front go BEHIND the body, and hair and mantle back go in front.
- Rule (A): the far arm is mostly hidden behind the torso in a side walk. The page let it peek out at one extreme. Source: Side Walk, Tuts+ [19].
- Rule (A): back view: use the front blocks, and add shoulder-blade curves, a spine line, and a strong shoulder line for men. A man's blades reach about 2/3 down the chest block. Source: Back View Torsos, Dummies [20].
- Rule (C): under a robe show the back as two soft shade shapes at the blades and one off-centre fold for the spine. No bare anatomy.

## 5. Feet

- Rule (A for the table, C for the ratio): the foot is 1.3 to 1.36 times head LENGTH (front to back), 2.6 times as long as wide, 15 % of body height, and about equal to the forearm (elbow to wrist is 1.06 feet). Source: NC State [3].
- Rule (C): the "foot = head height" saying fits real people, not a 2.8-head figure. On ours tie the foot to the forearm, 0.95 x forearm. Side length to front width is about 2.6 to 1.
- Rule (A): the back of the leg goes in to the ankle and the heel comes out again behind it. The narrowest point is a little above the ankle bone. The inner ankle bone is higher than the outer. Source: How to Draw Feet, Tuts+ [21].
- Rule (C): in profile the ankle centre is at 25 to 30 % of foot length from the heel. So about 1/4 of the foot is BEHIND the leg. A foot that starts at the leg's back line reads as an L-shaped peg.
- Rule (A): the far foot is drawn slightly further back than the near foot. In a side walk each foot has its own floor line. Sources: Tuts+ side walk [19] and front walk [22].
- Rule (C): "further back" = higher on the picture by 8 to 15 % of foot length, and 2 to 4 % smaller. At a very low camera use 3 to 6 %.
- Rule (C): foot shape length at yaw t = sqrt((2.6 sin t)^2 + (cos t)^2) x foot width, plus the height the camera shows. At 45: about 2.0 widths. At 90: 2.6.
- Rule (C): toes point with the body yaw, plus 5 to 10 degrees outward on each foot. So the two feet are NOT parallel. At body yaw 45 the near foot is at about 37 (looks shorter) and the far foot at about 53 (longer). At 135 it swaps: near foot 127 (longer), far foot 143 (shorter).
- Rule (A): hands and feet look very different from behind; do not reuse the front ones. Source: Domestika [18].
- Rule (C): from behind draw a rounded heel block as wide as the ankle plus 15 to 25 %. Two short Achilles lines above it. The front of the foot shows only as a small sliver to the OUTER side. Total height is short, 0.5 to 0.7 of the width. No toes. On a sandal: heel strap and sole edge.

## 6. Robe and mantle, side and back

- Rule (A): folds start at a holding point (a bodice, a sleeve, the back of the dress) and follow the body's line down to the hem. Pick a few key folds and trace each one down. Source: Folds in Hanging Fabric, Dummies [23].
- Rule (A): draw the hem as two rows of curves. At each bend draw a slightly curved fold line going up. Avoid small decorative curves. Source: Dummies [23].
- Rule (C): the hem is an ellipse seen from slightly above. The near edge is the lower one. In profile it is narrower (about 0.73 of front width) but the same depth of curve. A flat hem line is the clearest card sign of all.
- Rule (C): side front line: from chest to belt it follows the body. Below the belt it hangs from the belly, nearly straight, and breaks once over the instep. Shoe tip shows 30 to 50 % of foot length.
- Rule (C): side back line: from the blades it hangs free, bridges the small of the back, is caught by the belt, comes out over the seat, then falls straight or trails slightly. The back hem is 2 to 5 % of robe height lower and 5 to 10 % of robe depth behind the heel. Only the front is lifted by the foot.
- Rule (C): in profile put 3 to 4 folds, most of them in the back half: one from the near armpit, one or two from the belt at the back, one from the knee when a leg is forward. The front third stays plain.
- Rule (C): from behind put 4 to 6 folds: two from the blades to the belt, then new ones from the belt to the hem. The longest is 5 to 15 % off centre. Uneven gaps (for example 1 : 1.6 : 0.8). They widen downward.
- Rule (C): at three quarters move folds like face features, x = half width x sin(angle). They crowd toward the far edge.
- Rule (C): the belt is a curve, not a straight bar. It dips in the middle when seen from above. A front knot or hanging ends are gone past 90 degrees.
- Rule (B): himation on a man: over the LEFT shoulder, the bulk round the back, under the RIGHT arm, then back over the left shoulder or arm. The right arm is free. No pins. Sources: Himation, Wikipedia [24]; Fashion History Timeline, FIT [25].
- Rule (B): women could free either arm and used it as a veil. Source: Wikipedia [24].
- Rule (C): so from behind the mantle's top edge runs from the person's left shoulder (LEFT side of the picture when seen from behind) down to under the right arm (right side of the picture). 4 to 6 long folds fan out from the left shoulder. The inner robe shows as a triangle at the upper right. The thrown end hangs down the back on the left.
- Rule (C): do NOT mirror the front drawing to make the back. The mantle must stay on the person's left shoulder. Mirroring the outline is common practice (Simple Art Tips [26]); mirroring the drape is a mistake.

## 7. Walking, side against front or back

- Rule (A): the body is highest when one leg passes the other and lowest just after the step lands. Sources: SIGGRAPH, A Walking Exercise [27]; Tuts+ [19], [22].
- Rule (A): the real body rises and falls about 5 cm and sways about 6 cm side to side. Source: Kinematic Analyses of Gait, University of Oklahoma HSC [28]. (Our scale of 400 units = 1 m gives about 20 and 24 units.)
- Rule (C): in profile the sway cannot be seen, so use the bob. From behind the sway is as big as the bob and must be there. One sway per TWO steps, two bobs per two steps.
- Rule (A): when seen from the front, at the passing pose one hip side is up and the body is pulled off centre; shoulders tilt the other way. Source: SIGGRAPH [27]. (C: hips 4 to 6 degrees, shoulders 3 to 5, half of that on an old or solemn person.)
- Rule (A): shoulders turn opposite to the hips, arms opposite to the legs, and arms reach their end 2 to 5 frames after the legs. Source: SIGGRAPH [27].
- Rule (A): a full walk loop can be 4 key drawings and 4 in-betweens. Source: Tuts+ [22]. SIGGRAPH uses 16 frames a step [27].
- Rule (A): from the front, a swinging arm and the lifted calf are foreshortened, and the foot nearer the camera is bigger. The back foot must not leave the ground before the front one lands. Source: Tuts+ [22].
- Rule (C): walking away, the arm swing is a change of LENGTH, not of side angle. Forearm shows 75 to 100 % of its length. The hand rises 10 to 20 % of arm length, close to the body. An arm that swings sideways like a wiper reads as a puppet.
- Rule (C): walking away, the foot that pushes off shows its heel and sole and lifts for about 1/3 of the loop. The hem kicks back over that heel. The planted foot moves DOWN the picture relative to the body.
- Rule (C): feet land near the middle line, 0.3 to 0.5 hip widths apart. Feet set at the robe's outer edges waddle.
- Rule (C): going away, size falls as 1 / distance, and the feet climb toward the horizon in the same ratio. Equal shrinking each second looks like a zoom. Head tops stay near the horizon if the camera is at eye height.
- Rule (C): on a robe the hem swings 2 to 4 frames after the hips, to the side opposite the step.

## 8. How cut-out rigs do it

- Rule (B): the normal sheet is front, 3/4, profile, back, and often 3/4 back. Sources: Domestika [18]; Clip Studio, Model Sheets [29].
- Rule (A): carry guide lines for eyes, chin, brows and shoulders across all views. Source: Clip Studio [29].
- Rule (A): start from three key drawings for a head turn, then add in-betweens. The head moves along a soft arc, not a straight line. A full blink can sit on the middle pose. A small overshoot and settle can end it. Source: Head Turn, Tuts+ [30].
- Rule (C): dip of the arc 3 to 6 % of head height. Eyes lead by 2 to 3 frames, then head, then chest 3 to 5 frames later. Feet move last and one at a time.
- Rule (A): layered 2.5D head rigs aim for an illusion of perspective and parallax; a joystick control blends between extreme poses; movement can be capped. No amounts are given. Source: Facial Rigging, School of Motion [31].
- Rule (B, search excerpts only): Harmony keeps a set of drawings per layer and swaps them per view. A Moho user slides features only between the two 3/4 views and swaps to a separate profile drawing between strong poses. (Toon Boom docs and the Lost Marble forum did not open.)
- Rule (C): so even good rigs do not trust one sliding face through 180 degrees. In our one-function model, use SWITCH POINTS where a part changes shape, and hide each one:
  - 50 to 65: far eye cut off by the bridge; front eye blends into the wedge.
  - 60 to 70: front mouth becomes the profile mouth; nose joins the outline.
  - 90: layer order of arms, beard and mantle changes.
  - 110: the eye goes. 120 to 125: the nose tip goes.
  - 160 to 180: both ears become crescents.
- Rule (C): do not HOLD a person at 60 to 75 degrees. That is where a flat face is weakest. Hold at 30 to 45, 90, 135 or 180. Pass through the rest in 2 to 4 frames.
- South Park and Kurzgesagt: I found no reliable page on how they turn a figure. No rule is claimed.

## 9. Faults that make a card or a puppet, and the fix

Only the lines marked A have a page behind them. The rest is C, built from the sections above.

| Fault | Fix |
|---|---|
| Body as wide in profile as in front | Chest 0.60 to 0.67, belt and hem 0.73 of front width without arms (section 4) |
| The head narrows with the body | The head widens to 1.10 to 1.20 (section 0) |
| Two round shoulder balls | One shoulder in profile. No outline across the top. Armpit line only |
| Both arms pinned to the outer edges | Near arm ON the torso at 50 to 60 % of the depth. Far arm hidden unless it swings out |
| Same shoulders and legs at three quarters (A: Domestika [18]) | Near side larger. Centre line at one third (A: Dummies [17]) |
| Face features in their front places at 3/4 (A: Domestika [18]) | Shift by R x sin(yaw). Far eye narrower and clipped by the bridge |
| Feet still point at the camera | Feet follow the yaw. Heel behind the ankle. Far foot higher |
| Straight front and back lines | S curve. Peaks at different heights on each side |
| Straight hem, straight belt | Both are ellipse arcs, bent the same way |
| Neck in the middle, upright | Neck leans 15 to 25 degrees, high at the back, low at the front |
| Back hair like a box or helmet | Step in at the nape. Off-centre crown. 3 to 5 uneven ends. Thin ears at the edge |
| Back view = front view without a face | Blades, long fold off centre, heels, mantle on the correct shoulder |
| Even outline and even shade all round | One shade shape that WRAPS: a band on the side away from the light, 20 to 30 % of the width, its edge following the body's S curve |
| No overlaps | At least four: beard or jaw over neck, near arm over torso, cloth over shoulder, hem over foot. Each with a small contact shade |
| Everything turns at once | Eyes, head, chest, feet, each a few frames later |

## Pages I opened, and what each gave

1. https://www.open.edu/openlearncreate/mod/page/view.php?id=157416 : the square rule, eye to ear distance.
2. https://tips.clip-studio.com/en-us/articles/8115 : profile eye, ear, neck start, hair lift.
3. https://ergocenter.ncsu.edu/wp-content/uploads/sites/358/2026/02/01-Anthropometry-Summary-Tables.pdf : body sizes in inches (I read the table itself).
4. https://proko.com/course-lesson/how-to-draw-the-head-side-view/notes : side circle, skull base.
5. https://proko.com/course-lesson/how-to-draw-the-head-from-any-angle/notes : 2/3 ellipse, jaw corner (partly user comments).
6. https://design.tutsplus.com/tutorials/human-anatomy-fundamentals-basics-of-the-face--cms-20417 : the best page: profile features, back-to-front order, ear from behind.
7. https://www.adobe.com/creativecloud/illustration/discover/how-to-draw-people.html : neck leans forward, ear at half depth.
8. https://artincontext.org/how-to-draw-a-face-from-the-side/ : chin against lower lip.
9. https://www.dummies.com/article/academics-the-arts/art-architecture/drawing/fashion-drawing/choose-the-right-view-for-your-fashion-figure-faces-171489 : 3/4 and profile faces.
10. https://www.proko.com/lesson/drawing-any-head-with-the-4-steps-extreme-poses : back of the head, diagonal neck.
11. https://dessindigo.com/en/blog/drawing-tutorial/drawing-three-quarter-view-face : 3/4 centre line, ear place.
12. https://doncorgi.com/?p=7297 : nose over the far eye and nostril.
13. https://finearttutorials.com/guide/loomis-method/ : far cheek line, ear in the side ellipse.
14. https://www.pencilkings.com/?p=2117 : ear from behind.
15. https://www.dummies.com/article/academics-the-arts/art-architecture/drawing/fashion-drawing/how-to-draw-the-side-view-of-fashion-figure-torsos-171490/ : side torso.
16. https://design.tutsplus.com/articles/human-anatomy-fundamentals-basic-body-proportions--vector-18254 : spine S, arm hang.
17. https://www.dummies.com/article/academics-the-arts/art-architecture/drawing/fashion-drawing/how-to-draw-three-quarter-views-of-fashion-figure-torsos-205076/ : centre line at one third. (Also https://www.dummies.com/article/the-four-fashion-views-in-fashion-drawing-171549 : the four views.)
18. https://www.domestika.org/en/blog/5703-what-is-a-turnaround-in-character-design-and-how-to-draw-one : turnaround order and weak points.
19. https://design.tutsplus.com/tutorials/animation-for-beginners-how-to-animate-a-character-walking--cms-25536 : side walk.
20. https://www.dummies.com/article/academics-the-arts/art-architecture/drawing/fashion-drawing/how-to-draw-back-views-of-fashion-figure-torsos-171491/ : back torso.
21. https://design.tutsplus.com/tutorials/human-anatomy-fundamentals-how-to-draw-feet--cms-21733 : feet.
22. https://design.tutsplus.com/tutorials/animation-for-beginners-how-to-animate-a-character-walking-from-the-front-view--cms-25975 : front walk.
23. https://www.dummies.com/article/how-to-draw-folds-in-hanging-fabric-171409 : hanging folds, hem.
24. https://en.wikipedia.org/wiki/Himation : left shoulder, right arm free, veil.
25. https://fashionhistory.fitnyc.edu/?p=7475 : mantle round the back, under the right arm.
26. https://simplearttips.squarespace.com/simplearttips/turnaround-sheet : flip the front outline for the back.
27. https://education.siggraph.org/static/HyperGraph/animation/character_animation/walking/walking_excercise.htm : hips, shoulders, timing.
28. https://ouhsc.edu/bserdac/dthompso/web/gait/knmatics/gait.htm : 5 cm up and down, 6 cm sideways.
29. https://www.clipstudio.net/how-to-draw/archives/164740 : guide lines across views.
30. https://design.tutsplus.com/tutorials/animation-for-beginners-how-to-animate-a-head-turn--cms-26487 : arc, blink, settle.
31. https://www.schoolofmotion.com/blog/facial-rigging-after-effects : parallax rigs, no numbers.

Opened, no use: posemy.art figure-drawing-mistakes; Clip Studio Tips 8004; creativebloq character sheets (cut short); moho.lostmarble.com webinar page (no rules).
**Did not open or came back empty:** Toon Boom docs and Learn pages (404 / 403), Lost Marble forum (redirect), lesterbanks.com (403), Adobe forum (connection cut), acsm.org (403), openoregon.pressbooks.pub (403), rapidfireart.com (password), binus.ac.id (empty), Heidelberg Gardner 1924 (blocked), Clip Studio Tips 8031 (deleted), artprojectsforkids PDF (a picture). The Clip Studio hair-whorl pages were seen only as search excerpts.
