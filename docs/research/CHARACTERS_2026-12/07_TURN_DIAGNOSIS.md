# Stage 7, turned views: what was wrong, and what became of each fault

Date: 2026-12-26. Written by the lead of stage 7.

This page lists every fault I saw in the turned view as it WAS, and says what happened to it.
The pictures of the old state are in `out/characters/stage7/was/` and in every WAS strip of the sheets in
`out/characters/stage7/sheets/`.

## How I measured

I drew seven different people at seven angles: 0, 30, 60, 90, 120, 150 and 180 degrees.
0 is the front. 90 is the side. 180 is the back.
The people: a bearded man in a long robe, a veiled woman, a woman with long hair, a boy of eight, an old bald man with a
long beard, a fisherman with bare arms and legs, and Christ.
All were people of 2027 (`<LampstandStyle people="2027">`).
The old turned view was asked for with `yaw=` and `yawStyle="clean"`, as the pending list said to.
I looked at every picture at full size, first whole, then the head alone.

## The words I use

- FIXED: the fault is gone in the new turned view. I looked at it again after the repair.
- BETTER: clearly less, but a careful viewer can still see something.
- OPEN: not repaired. The report says so too.

## The head

| # | The fault as it WAS | Now | What I did |
|---|---|---|---|
| H1 | The head stayed a ball of the same width at every angle. From the side a head is deeper than it is wide. | FIXED | The head is 16 % deeper than wide at the side (`HEAD_DEEP` in `src/characters/SolidTurn.ts`). |
| H2 | From 60 to 120 degrees the hair ended in a straight line from top to bottom, with a pointed spike at the top front. | BETTER | The hair now ends in a hairline that runs from the forehead round the temple to the nape (`HAIRLINE`, `solidHairCut`). A small pointed flap of hair was left above the forehead on short-haired men and on Christ; the repair round put it back on the skull (R4 below). |
| H3 | At 120 degrees the face was a thin strip with nothing on it and a notch. | BETTER | The far side of the face now closes smoothly behind the hair. At 105 to 135 degrees little of a face is left: that is true to life, but the picture has little to say. |
| H4 | From the side a beard was a box or a column that hung from the cheek. | FIXED at 60 to 100 degrees. BETTER, still weak, at 105 to 135. | A side beard of its own that follows the jaw, wiped in so that no frame jumps (`profileBeard`). Past the side a long beard is a narrow strip by the cheek and the far shoulder. |
| H5 | On the old bald man the hair at the back was a white band across a bare skull. It read as a bandage. | FIXED | White hair from ear to ear, down to the nape. A first repair left a strip of skin under it and five even lines: that read as a row of teeth, so I changed it again. |
| H6 | Short hair seen from behind ended half way down the skull in a V, with bare skin under it. Two thin lines ran from the ears to the shoulders like straps. | FIXED | Hair down to the nape. The lines are gone. |
| H7 | The ears floated in the hair. | FIXED | Each ear sits on the side of the head and moves round with it. The far ear goes behind the head and comes out at the back. The self-test checks this (`src/characters/qa_turn.ts`, the check SHOWN). |
| H8 | Christ: at 30 degrees the far lock of hair came loose from the head. At 60 to 90 a hard seam ran through the hair. In profile the beard was a jagged box. | FIXED, with the flap of H2 left. | The long hair falls behind the near shoulder. The beard follows the jaw. Looked at every 15 degrees: `out/characters/stage7/sheets/4_christ_every_angle.png`. |
| H9 | Found late, on a full-size look at Christ in profile: His long hair hung from the skull straight down in front of the near shoulder, with a flat end. A slab: hair as a box. The same on a woman with long hair. | FIXED from behind and from the side. BETTER at 45 to 60 degrees. | First try: the hair was cut back under the ear. Fresh eyes still called it "a flat stiff slab with a straight-cut end". Second try, in the repair round (R2 below): the hanging hair is ONE SHEET on the back that turns with the BODY, not with the head. |
| H10 | Found late, in a close row of heads every 4 degrees: from 40 to 70 degrees the far eye sits on the edge of the face, the far lock of hair or the far edge of a veil comes loose as a strip, and the far corner of a full beard ends in a small point. | BETTER, still WEAK | This is the face of the old turned view, which I kept. So that nobody lands there by accident, the word `threeQuarterRight` now means 34 degrees (it was 42). In the repair round (R5 below) the far eye is no longer drawn once it would be a scratch, so from 40 degrees a face has one eye. The far corner of a full beard still sticks out at about 45 degrees. The report says: do not hold a person between 40 and 70 degrees. |

## The body

| # | The fault as it WAS | Now | What I did |
|---|---|---|---|
| B1 | Arms that hung at the sides swung forward when the body turned. | FIXED | Each arm has a place in depth. The far arm goes behind the body between 2 and 12 degrees and comes out again near the back view (`solidArm`). |
| B2 | The body was the front drawing pressed narrow: a column with a ball for a shoulder, the front neckline at every angle, a straight belt. | FIXED | The body is built from rings (shoulders, chest, waist, hips, hem), so it has a side and a back. The belt and the hem curve round it (`ROBE_SECS`, `solidBody`). |
| B3 | The mantle crossed the back the same way as the chest. Its tassels showed at both edges at every angle. | FIXED | The mantle crosses the back the other way round. Tassels only where they would be seen. |
| B4 | Seen from behind, a walker's arms looked like hands on the hips (found late, in the first walk clips). | BETTER | The arm of a turned walker now swings as a pendulum from the shoulder, so the elbow stays in. |
| B5 | Bare legs: two parallel sticks. At 60 to 120 degrees two tiny shoes side by side. From behind both feet pointed straight out to the sides. | FIXED for the feet. The legs are the legs of stage 2. | Each foot points the way the body faces: long from the side, short toward us, a heel from behind (`solidFoot`, `solidShoe`). |
| B6 | A hanging hand kept the wrong drawing when the body turned, so a thumb could point away from the body. | FIXED | The hand drawing changes once per arm, and at the front and from behind both thumbs are toward the body. The self-test checks this (the check KNOWN). |
| B7 | Christ at 90 degrees was a plain blue column with an arm held forward. | FIXED | The red chiton shows at the sleeve and the neck, the blue himation wraps the body, the arm hangs. |
| B8 | On bare arms the sleeve ends look a little like pads. | BETTER turned, OPEN from the front | Turned, the short sleeve now has a round top that is part of the tunic, and no skin shows above it (R1 below). From the front it is the front drawing, which I did not touch. |

## The repair round after the first fresh look

Nineteen viewers who had seen nothing looked at the new pictures (`07_fresh_eyes.md`). They read the way a person faces
right in 12 of 12 stills, and they picked the new drawing in 7 of 7 pairs. But not one still was free of a named fault.
The brief allows ONE repair round. This is what it did, the most named fault first. All of it is on the turned path only.

| # | What the viewers named | Now | What I did |
|---|---|---|---|
| R1 | "The arm looks stuck on." "Round shoulder ends like a paper puppet's joints." "Bare skin above the short sleeve." (13 of 19 answers) | CHANGED, STILL NAMED. The re-look named the shoulder in 12 of 12 pictures, now as a robe-coloured cap "like a doll's joint". The skin above the short sleeve is no longer named. SECOND REPAIR ROUND: the cap is gone (an open shoulder, a mantle that hangs). BETTER: beside the old shoulder the new one was chosen in 18 of 21 looks; alone it is still named in 4 of 5 pictures, as a piece that is stuck on. | The shoulder belongs to the garment. A sleeve of another colour comes out from UNDER the robe's shoulder, with a hem across the arm. A short sleeve has a round top that is part of the tunic. The far shoulder shrinks behind the chest in a side view. The cover comes down over the shoulder between about 6 and 24 degrees, in its own full colour. (A first version faded it in: that gave Christ a purple shoulder at 15 degrees. Found on my own look, repaired before the re-look.) |
| R2 | "The long hair is a flat stiff slab with a straight-cut end, as wide as the body." "A smooth ball or helmet from behind." | BETTER from behind (no longer "as wide as the body"). From the side STILL NAMED in the re-look: "a long flat strip … like a separate plank or strap". SECOND REPAIR ROUND: from the side the hair lies on the nape and the back, one mass with the head. BETTER, STILL NAMED: "a step in the outline where the round head meets a long flat slab". | Long loose hair is one sheet that hangs on the back (`solidHairFall`): narrower than the shoulders from behind (160 against 184), a narrow band from the side (37), with uneven ends and a few flow lines. It is behind the body up to the side view and on the back from there. The self-test has a new check for it (HAIR ON THE BACK). |
| R3 | "A darker band down the face through the eye" in profile. | FIXED. Not named in the re-look. | It was the front view's shade crescent, left where it was while the face moved. It fades out between 16 and 46 degrees. |
| R4 | Christ's front hair is "a square-cut flap … like a cap peak". | BETTER from 48 degrees on. The re-look still named "a small brown patch with a sharp corner" on His forehead in profile. | Over the forehead the front drawing of the hair, or of a head cloth, now ends inside the skull's own outline. It closes in between 40 and 48 degrees, so at about 45 a point of hair still stands out at the far side of the head. That is inside the weak range. |
| R5 | "The far eye is squeezed against the edge of the face." "The far brow lies on the hair." "The eye is only scratches" at 120 degrees. | BETTER. The re-look named the far eye once (a veiled woman at 34 degrees: "a thin sliver squeezed against the head covering"). | A FAR eye narrower than four tenths of its front width is not drawn (`EYE_MIN_W`), and the near eye goes at about 106 degrees (`EYE_MIN_NEAR`): two eyes up to 38 degrees, one from 42 to 104, none from 108. Brows and eyes are cut at the far edge of the face. |
| R6 | "A front-view moustache on a side face." | BETTER at 75 to 100 degrees, STILL NAMED in the re-look in 4 pictures: "a tiny dark hook at the edge of the face". | The mouth and the moustache move forward to the lips between 58 and 85 degrees, and the far half is cut away. |
| R7 | "The feet from behind point apart like side-view shoes." | BETTER. The re-look no longer named feet that point apart. One viewer: "small blocks, with no clear heel or sole". | Seen from behind a shoe is short, and it ends in a level heel. The toes still point a little outward, as they do when a person stands. |
| R8 | "The hair is a smooth helmet from behind." (short hair) | BETTER, little. The re-look still named a helmet in 5 of 12 pictures. | Three faint strand lines on dark short hair. It is still one round. |
| R9 | Nobody named it. I found it when I measured: a standing person's head drifts up to 3 degrees by itself (own life). A person held at 38 degrees would cross the angle where the far eye leaves (39.7), so the eye would blink in and out. | FIXED | The head's small life never carries the head across an angle where an eye leaves or comes back (39.7 and 106.0 degrees; `solidHeadLife`, `EYE_LEAVES` in `SolidTurn.ts`). The self-test checks it in 15,141 cases. Nobody has seen it in a clip: no test clip holds a person that close to the angle. |

## The re-look, and one fault of my own

After the repair round fresh viewers looked again (12 single pictures, 4 pairs; `07_fresh_eyes.md`). The way each person
faces was read right in 12 of 12 again. The new drawing was picked in 4 of 4 pairs, each time by a small margin. And
again **0 of 12 pictures were free of a named fault.** The repair changed WHAT they named, not WHETHER they named something:

- No longer named: the dark band down a side face, bare skin above a short sleeve, feet that point apart from behind, long
  hair "as wide as the body".
- Still named, in a new form: the shoulder. A cap in the robe's colour over a sleeve of another colour is still "a round
  cap, like a doll's joint", or the arm is "a separate piece" (named in some form in 12 of 12 pictures). So R1 is BETTER at
  most, and I do not count it as solved.
- Still named, out of 16 answers: no neck (7), hair like a helmet (6), the tassel (3), the bump on top of the head (4), a
  mouth or moustache that is "a tiny dark hook at the edge of the face" in a side view (4).
- Newly named: long hair seen from the side is "a long flat strip … like a separate plank or strap" with background
  between it and the head (Christ in profile, and a woman at 136 degrees). The sheet of R2 is right from behind and not
  yet right from the side.

| # | What the re-look found | Now | What I did |
|---|---|---|---|
| R10 | "the long-haired person at top right has no eye at all, just a blank patch of skin" (a woman at 100 degrees). This was MY fault, made in the repair round: the rule that drops a far eye at 40 degrees also dropped the near eye at 100. | BETTER: no longer blank, and thin | The near eye has its own rule and stays to about 106 degrees. Looked at in a close row every 4 degrees. The two pictures that changed were shown to new viewers (round 3 in `07_fresh_eyes.md`): "the eyebrow is only a speck, the eye is a thin sliver". So 100 degrees is the limit of the side view. This is the only change made after the re-look. |

A test, not a repair: I let the speaker of the talk clip gesture with the NEAR arm, so that no shoulder lies on the chest.
Across the body the hand reads as a hand on the belly. The far arm stays, with its fault.

Named by the viewers and NOT repaired, with the reason:

- The shoulder as a round cap, and the shoulder of a lifted far arm on the chest. Repaired once (R1), still named. The
  brief allows one repair round, so it stayed open.
- Long hair as a strap behind the back in a side view (R2). The same.

## The second repair round (2026-12-26, allowed by the coordinator): the shoulder, then long hair from the side

- The shoulder. What was wrong, measured in the code: a circle of radius 25 with its own outline sat on the arm's top,
  4 units below the shoulder point, so its top stood 8 units above the body's rounded corner; under it a cover in the
  robe's colour ended in a stroke straight across after three tenths of the upper arm; and that cover left again toward
  180 degrees, so from behind two bare caps stood beside the neck. Now: the arm's ink is drawn only outside the body's
  outline (inside it, it runs out toward the shoulder); the round sits 9 units lower and blends into the body on its
  inner side; a mantle of another colour is a flap that hangs over six tenths of the upper arm to a slanted hem and
  stays to 180 degrees; a short sleeve has no round end on top. Verdict from fresh eyes: BETTER, STILL NAMED (see
  `07_fresh_eyes.md`, round 4).
- Long hair from the side. What was wrong: at 90 degrees the sheet was a band 28 units wide, 65 to 93 units behind the
  body's middle, drawn behind the body, while the back of the neck is 31 units behind the middle: so background showed
  between band and neck, and the skull's lower line cut the band off from the head. Now: from about 70 degrees on the
  sheet reaches in to the neck from the skull down to the shoulders, it is drawn over the body there, and inside the
  skull's round the sheet's colour covers the skull's lower line. Verdict: BETTER, STILL NAMED ("a step", "a slab").
- Not taken up, as told: the neck, the tassel, the far lifted arm, other clothes, two-hand holds, the weak ranges.
- "The tassel floats, attached to nothing." It hangs the same way in the front drawing of finished videos. Not from the turn.
- "No neck; the head sits forward on the shoulders." That is the figure of the channel (a big head on a short body). A neck would change every person.
- "A small bump on the bald head." It is the front drawing's own wisp of hair.
- "The veil is broken on the far side, a loose blue scrap by the jaw" (at 42 to 50 degrees). Inside the weak range. Not repaired.
- "The beard is one flat slab with a sharp corner." Inside the weak range it still is.
- "The cup arm has almost no forearm; the staff crosses the face." Held things at a turn stay a weak case.
- "Only one leg is visible" under a robe in a side view. True to life for a long robe, so left.
  But a boy in a short tunic, seen exactly from the side, has his far leg hidden behind the near one too: "only one leg
  shows, so he seems one-legged" (the re-look). Not repaired. Until it is: do not stand a bare-legged person exactly
  side-on; turn him to about 75 degrees, or let him walk.

## What the turn still cannot do

These are not faults of one picture. They are limits. The report repeats them.

1. Clothes outside the list keep the old narrow body when turned: modern clothes, a kilt, a bishop's and a priest's
   vestments, armour, a chlamys, a sheepskin, an imperial robe, a loincloth and a few more (`solidCan` in
   `src/characters/SolidBody.tsx`). A turned person in these clothes is not good. Do not turn them yet.
2. A thing held in TWO hands (a water jar) stays at its front place when the body turns. A staff or a cup in one hand
   works at three quarters.
3. The small weight shift of a standing person is off while the person is turned. Breath, blinks and small head
   movements work.
4. A walker on a route in depth (`place`) cannot turn round on the spot. A walker across the picture can.
5. The order of a real turn (eyes first, then the head, then the chest, then the feet) is not built in. A scene can
   lead with the head by giving `turnedHead` a few degrees more than `turned`.

## Where the same fault could be elsewhere

I looked for the same faults in other places, as the owner asks.

- The hands-on-hips look (B4) came from the flat front drawing, which can only show an arm swing by lifting the hand.
  It is still in the front-view walk toward the lens. I did not touch that: it is the look of finished videos.
- The strip of skin under the hair (H5) could have been on other hair kinds. I checked short hair, long hair, a veil
  and a headcloth from behind: no strip. A girl with a braid
  shows a crescent of skin at the nape from behind, where the hair is gathered: that reads as a nape, and I left it.
- One more limit, found on that girl: her braid hangs over one shoulder from the front and down the middle of the back
  from behind. Between about 45 and 80 degrees it is not drawn at all. Do not hold a braided girl or woman there.
- The sleeve pads (B8) are on every person with bare arms, front view too. Not repaired here.
