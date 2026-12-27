# Fresh eyes: sin v4

Reviewers in: bodies, owner, phone, stranger, world.
123 findings in 86 groups. A group seen by two or more reviewers is real until shown otherwise.
LOOK at the named picture at full size before writing a verdict. Verdict: FIXED (what was done) | RIGHT (it is
right for the story, why) | NOT A FAULT (why the reviewer was wrong) | LATER (why, and where it is noted).
Gate: `python tools/review_pack.py check sin --tag v4`

### F1 | must | seen by 4: bodies, owner, phone, stranger | 48.8 s s21
where:   centre, Adam's crossed arms just under the beard (also crops/hands_02.jpg 0:49, and Eve at 0:47)
what:    The forearms make a flat X right under the chin and both hands stick out sideways into the air, thumbs up, resting on nothing. No shoulder is drawn under them, so the hands seem to grow out of the neck. It does not read as hugging or covering himself.
picture: shots/s21_b.jpg
  - bodies (must, high): The forearms make a flat X right under the chin and both hands stick out sideways into the air, thumbs up, resting on nothing. No shoulder is drawn under them, so the hands seem to grow out of the neck. It does not read as hugging or covering himself.
  - owner (must, high): TOP 9 / group 1 'Do two forearms cross in an X in front of the chest? Never.' Both forearms cross in a plain X right under the chin and the hands stick out flat past the neck on each side like little wings. They hold nothing and do not lie on the shoulders. Adam and Eve do the identical mirrored pose one after the other. It reads as a puppet pose, not as covering up in shame.
  - stranger (should, medium): The crossed forearms come up out of the bush right under his chin and the hands stick out sideways with nothing to hold; they do not lie on his shoulders. It reads as a puppet with its arms folded the wrong way, not as someone covering himself. Eve does the same at 47.5 s (crops/hands_02.jpg).
  - phone (should, medium): Only the hands and wrists of the crossed arms show above the leaves, spread left and right right under the chin. It looks like two hands growing out of the neck, or a bow tie, not a person covering himself.
verdict: FIXED the crossed arms are gone: each of the two now hugs their own arms, shoulders drawn and hunched, upper arms down the sides, each hand holding the opposite upper arm with four fingers outside and the thumb in front; nothing sticks out (out/sin/fix/B/n_1428.png, n_1464.png). Limit: the crossing of the forearms is behind the leaves.

### F2 | must | seen by 3: bodies, phone, stranger | 43.4 s s19
where:   centre, the fruit at Adam's mouth (also crops/hands_01.jpg 0:43)
what:    The key bite does not read as a bite. The fruit sits flat over his moustache and nose with its bitten side turned away from his mouth. A very short forearm comes straight up from his throat with no room for an elbow. He seems to be smelling the fruit or hiding behind it.
picture: shots/s19_a.jpg
  - bodies (must, medium): The key bite does not read as a bite. The fruit sits flat over his moustache and nose with its bitten side turned away from his mouth. A very short forearm comes straight up from his throat with no room for an elbow. He seems to be smelling the fruit or hiding behind it.
  - stranger (should, high): On AND HE ATE he presses the whole side of the fruit over his mouth and the tip of his nose, while the bitten side points away to the left. No mouth opens and nothing is bitten; then a second bite is suddenly there at 44.2 s. It looks as if he smells it or covers his mouth.
  - phone (should, medium): On the word ATE he presses the whole side of the fruit to his mouth while the open bite faces away to the left. It looks as if he is smelling the fruit or hiding his mouth, not biting it. This is the turning point of the story.
verdict: FIXED Adam's arm now comes from his shoulder with an upper arm, an elbow out to the side and a forearm; the fruit goes to his mouth with a fresh side toward it, and after the bite two bites are seen (out/sin/fix/B/f_1294.png, f_1312.png). Limit: at the bite the fruit covers the whole mouth, not only the lower lip.

### F3 | must | seen by 3: bodies, owner, stranger | 49.0 s s22
where:   left, Eve's arm in front of the bush
what:    Her forearm grows out of the front of the bush, well below the leaf line and away from her shoulder, and bends like a hose. It looks like a loose arm that belongs to nobody. At 50.5 s only a cut-off hand and wrist lie on the leaves.
picture: shots/s22_a.jpg
  - stranger (must, high): Her forearm grows out of the front of the bush, well below the leaf line and away from her shoulder, and bends like a hose. It looks like a loose arm that belongs to nobody. At 50.5 s only a cut-off hand and wrist lie on the leaves.
  - bodies (must, high): The arm comes up out of the middle of the hedge, in front of the front leaves, well left of and below her shoulder, while her body is behind the hedge. It is one bent tube with no elbow and joins nothing. It looks like a second person's arm or a puppet arm pushed through the bush.
  - owner (should, high): Group 1 'Do the arms leave the body at the edge of the torso with a round shoulder?' and group 2 'mechanical or puppet limbs'. Her arm is one bent tube that rises out of the hedge in front of her, well below and beside her shoulder, ending in a cut end among the leaves with no upper arm behind it. It looks like somebody else's arm. The voice says they RAN for leaves, but only Eve is there and she stands still.
verdict: FIXED her arm starts at a drawn shoulder, two straight parts with a soft elbow, hand at the leaf; she now hurries in from the right with two bobs (out/sin/fix/B/l_1484.png, f_1492.png, lc20.mp4). Not done: Adam does not come in behind her; there is no room in that frame left of x 990.

### F4 | must | seen by 3: owner, stranger, world | 76.7 s s33
where:   centre, on the chest of the big dark shadow
what:    The word SIN stands on the chest of the dark figure, and one second later the single yellow word GOD stands in the same place. For a moment the dark shadow man is labelled GOD, the opposite of the message. With the sound off it is worse.
picture: shots/s33_a.jpg
  - stranger (must, high): The word SIN stands on the chest of the dark figure, and one second later the single yellow word GOD stands in the same place. For a moment the dark shadow man is labelled GOD, the opposite of the message. With the sound off it is worse.
  - world (must, high): The shadow is labelled SIN on its chest at 75.82, then the label goes and the caption word GOD stands alone on the same chest at 76.71. With the sound off, the dark figure is now named GOD, the opposite of the message.
  - owner (must, high): Group 9 'Look at every prop: what else could this be?' and 'Cover the sound'. The dark figure is labelled SIN on its chest at 75.8 s, and one second later the single word GOD stands alone on the same dark figure. Without sound, a viewer reads the black shadow man as God, the opposite of the line 'not a thing God created'.
verdict: FIXED the captions are quiet from 'Not' to the cut and the shot draws the whole phrase NOT A THING / GOD CREATED as two lines at once; the word SIN sits on the shoulders, clear of the caption band, so GOD never stands alone on the shadow (out/sin/fix/C2/f_2262.png, f_2300.png; C_QUIET wired in src/sin/SinVideo.tsx).

### F5 | must | seen by 3: owner, stranger, world | 79.7 s s35
where:   Adam from behind; gold rays upper right; his shadow upper left
what:    Group 9 'Does the picture show the thing the line names?' The words are TURNING ITS BACK ON HIM, but the gold light that stands for God falls in FRONT of Adam and he faces it; he turns his back on us, not on the light. His shadow also falls away from the camera, so the shadow and the rays say the light comes from opposite sides. We never see him turn: he looks at the light at 78.8 s and is simply cut to a back view.
picture: shots/s35_a.jpg
  - owner (must, medium): Group 9 'Does the picture show the thing the line names?' The words are TURNING ITS BACK ON HIM, but the gold light that stands for God falls in FRONT of Adam and he faces it; he turns his back on us, not on the light. His shadow also falls away from the camera, so the shadow and the rays say the light comes from opposite sides. We never see him turn: he looks at the light at 78.8 s and is simply cut to a back view.
  - stranger (must, medium): The key line says he is TURNING HIS BACK ON HIM, but Adam looks into the picture, where the gold rays (God, all through the video) come down in front of him. He has his back to us, not to the light, so it reads as a man facing God. The turn itself is not shown either: it is a cut from front to back.
  - world (should, medium): On the words 'turning its back on him' Adam faces the gold beams: they come down in front of him at the upper right and we look at his back. The picture shows a man looking toward the light, not turned away from it.
verdict: FIXED after the inner cut Adam stands in profile facing left with his head sinking; the rays come down BEHIND his back from the right, his shadow lies ahead of him on greyer ground, no ray on the side he faces (out/sin/fix/C2/f_2372.png, f_2405.png). The camera of this half is new.

### F6 | should | seen by 3: owner, phone, stranger | 4.4 s s03
where:   Eve's face, very large
what:    Within one shot her nose changes from a drawn line (3.80 s) to a round brown dot (4.42 s). At this size it reads as a different face or a spot on her skin. The same jump is seen at 45.9 to 46.9 s (shots/s21_a.jpg), where the face is also large.
picture: crops/faces_01.jpg, shots/s03_a.jpg
  - phone (should, high): Within one shot her nose changes from a drawn line (3.80 s) to a round brown dot (4.42 s). At this size it reads as a different face or a spot on her skin. The same jump is seen at 45.9 to 46.9 s (shots/s21_a.jpg), where the face is also large.
  - owner (should, medium): TOP 10 and TOP 1. Her hand stands up beside her head with the elbow hidden, and she looks past the fruit or at us, so it reads as a wave or 'hands up', not a reach. Her face is a very large blank oval with a tiny flat mouth, and her nose jumps from a drawn line to a dot between 3.8 and 4.4 s, so the first face of the video looks like a doll. Her hair is cut by the right edge.
  - stranger (nit, high): Her nose is a drawn line at 3.7 s and a brown dot at 4.4 s in the same shot. It pops whenever she faces front (also 54, 90.7 and 96.8 s) and for a moment she looks like a different, simpler drawing.
verdict: FIXED her head turn in shot 2 now runs from -0.36 to -0.20 and never crosses the rig's switch at 0.12, so the nose is a line in every frame (out/sin/fix/O/final/openstrip.jpg, first five pictures).

### F7 | should | seen by 3: owner, phone, world | 9.7 s s05
where:   bottom, the falling drop
what:    The fruit rests on a surface with a shadow right under it, but the drop falls straight past that surface and far down into the black. Either the fruit is floating or the drop goes through the floor.
picture: shots/s05_a.jpg
  - world (should, high): The fruit rests on a surface with a shadow right under it, but the drop falls straight past that surface and far down into the black. Either the fruit is floating or the drop goes through the floor.
  - owner (should, high): Group 3 'Does anything pass through anything?' and TOP 5 'empty background'. The bitten fruit rests on a ground with its own shadow, but the drop of juice falls straight through that ground and on down the black screen under the caption. The fruit then seems to float in an empty black space.
  - phone (nit, low): The pale juice drop falls past the caption and glows alone on black. It looks like a small candle flame and pulls the eye away from SIN? EXACTLY?
verdict: FIXED the drop swells on the bite, lets go on 'exactly', speeds up and LANDS on the surface beside the fruit's shadow, where a small wet mark stays (out/sin/fix/O/final/openstrip.jpg, last row).

### F8 | should | seen by 3: bodies, owner, stranger | 42.5 s s19
where:   far left, the hand holding the fruit (41.73, 42.54, and 44.17 in shots/s19_b.jpg)
what:    Only a thumb and finger ends show above the hedge, at the left side of the picture, with no wrist or arm and well away from his shoulder. It reads as a loose claw on the hedge, or someone else's hand, not Adam's.
picture: shots/s19_a.jpg
  - bodies (should, high): Only a thumb and finger ends show above the hedge, at the left side of the picture, with no wrist or arm and well away from his shoulder. It reads as a loose claw on the hedge, or someone else's hand, not Adam's.
  - stranger (should, medium): The hand holding the fruit pokes out of the hedge far from Adam's body, with no arm visible, and the fruit covers the palm. It could be somebody else's hand. (Also at 44.2 s in shots/s19_b.jpg.)
  - owner (should, medium): Group 2 'does every hand belong to someone?' Two finger ends and a fruit stick up out of the hedge far from Adam's body, with no wrist, arm or raised shoulder. It looks as if another person hidden in the bush is holding it up. At 44.2 s the fruit with two bites and two fingers looks like a small creature.
verdict: FIXED the hand no longer shows alone above the hedge: in shot 16 his upper arm is seen from the shoulder from the start and the hand comes up beside it (out/sin/fix/B/f_1244.png).

### F9 | should | seen by 3: owner, phone, stranger | 45.0 s s20
where:   right, Adam's eyes
what:    On the word OPENED Adam's eyes are shut (a blink lands exactly there). Before it, on THEIR EYES, both already have wide open eyes, so nothing opens. The picture says the opposite of the line.
picture: shots/s20_a.jpg
  - stranger (should, high): On the word OPENED Adam's eyes are shut (a blink lands exactly there). Before it, on THEIR EYES, both already have wide open eyes, so nothing opens. The picture says the opposite of the line.
  - owner (nit, high): Group 9 'Does the picture show the thing the line names, while it is named?' On the word OPENED Adam's eyes are shut in a blink. The opening of the eyes itself is so small that a viewer will miss it.
  - phone (nit, medium): Adam's eyes are shut in a blink while the caption says OPENED. Anyone who looks at him at that moment sees the opposite of the words.
verdict: FIXED on 'their eyes' both have lowered half-closed lids; on 'opened' both pairs open wide and stay open to the cut; no blink in the shot (out/sin/fix/B/mc18.mp4).

### F10 | should | seen by 3: bodies, phone, world | 49.8 s s22
where:   middle frame, across Eve's throat under the chin (clear in crops/faces_04.jpg at 49.80)
what:    Thin broken green outlines lie across her neck and join nothing. It looks like a drawing fault or a torn collar.
picture: shots/s22_a.jpg
  - bodies (should, high): Thin broken green outlines lie across her neck and join nothing. It looks like a drawing fault or a torn collar.
  - world (nit, high): Small bright green slivers show round her neck at the edge of the hair. They look like a drawing error or a thin necklace; they are not there at 49.03 or 50.53.
  - phone (nit, high): Small green bits show on her neck in this frame, apart from the bush. They look like crumbs or a drawing mistake.
verdict: FIXED the stray green outlines at her neck came from the leaf costume; she now uses the bare state behind the bush and the neck is clean (out/sin/fix/B/f_1492.png).

### F11 | should | seen by 3: bodies, owner, phone | 98.5 s s43
where:   Adam's chest and the left edge of his robe (also crops/hands_03.jpg, last picture)
what:    Group 9 'Is the payoff shot the richest picture?' and group 1 'shoulder'. In the last close shot he presses a closed fist on his chest with sharp crease lines shooting out of it (reads as chest pain or a torn robe), the sleeves are drawn as loose tubes laid on the front of the body with open black lines on the chest, and a dark ragged saw-tooth strip runs down the left edge of the robe. It looks unfinished at the moment that should be the best.
picture: shots/s43_a.jpg
  - owner (should, high): Group 9 'Is the payoff shot the richest picture?' and group 1 'shoulder'. In the last close shot he presses a closed fist on his chest with sharp crease lines shooting out of it (reads as chest pain or a torn robe), the sleeves are drawn as loose tubes laid on the front of the body with open black lines on the chest, and a dark ragged saw-tooth strip runs down the left edge of the robe. It looks unfinished at the moment that should be the best.
  - bodies (nit, high): The shading along the left side of the tunic has a jagged saw-tooth edge. It looks like a drawing fault in the last close shot of him.
  - phone (nit, high): The dark edge shading on the left side of the robe has small steps like a saw blade. It is noticeable because the figure is so large here.
verdict: FIXED his hand lies open and flat on the garment, fingers together, thumb seen; the star of creases is gone (two soft folds); the rays reach his face and chest on 'for us', his eyes lift first, and the garden behind is fuller (out/sin/fix/D/x_2969.png).

### F12 | must | seen by 2: owner, world | 9.9 s s06
where:   right, the back of Adam's head; also s13, s27, s31, s35, s36
what:    TOP 4 and group 5 'helmet hair'. From behind, Adam's hair is a smooth pointed cap, and below it is a wide band of bare skin with a black chin line around it. It reads as a man facing us with a blank face and a cap pulled over his eyes, not as the back of a head and neck. It is worst at 61.1 s (s27_a) and 79 s (s35_a), where it is large. His full beard also does not show from behind.
picture: shots/s06_a.jpg
  - owner (must, high): TOP 4 and group 5 'helmet hair'. From behind, Adam's hair is a smooth pointed cap, and below it is a wide band of bare skin with a black chin line around it. It reads as a man facing us with a blank face and a cap pulled over his eyes, not as the back of a head and neck. It is worst at 61.1 s (s27_a) and 79 s (s35_a), where it is large. His full beard also does not show from behind.
  - world (should, high): Eve has a round lump like a bun on top of her head, which no front view shows and which is gone in the back view of s27. Adam's hair from behind is a smooth cap ending in a point, like a swimming cap, with a bald nape and no sign of the thick beard.
verdict: FIXED Adam's back view has its own overlay in src/sin/SinCast.tsx: hair over the whole skull down to the nape with uneven locks, ears just seen, a beard edge under each ear, no blank skin and no jaw line (out/sin/fix/O/final/heads.jpg). The front views are pixel-identical. Limit: in shot 25 the lower edge of the hair is a smooth round line.

### F13 | should | seen by 2: bodies, owner | 38.7 s s17
where:   upper left, Eve's hand on the fruit, all three frames (also crops/hands_01.jpg 0:38 and 0:39)
what:    The hand is laid over the front of the fruit and does not grip it. All fingers and the thumb are on the side facing us and nothing goes behind or under it. At 38.13 the thumb hangs in the air below the fruit. At 39.20 the fruit travels with the hand as if glued to it.
picture: shots/s17_a.jpg
  - bodies (should, high): The hand is laid over the front of the fruit and does not grip it. All fingers and the thumb are on the side facing us and nothing goes behind or under it. At 38.13 the thumb hangs in the air below the fruit. At 39.20 the fruit travels with the hand as if glued to it.
  - owner (should, medium): Group 2 'Does the grip really hold?' On EVE the fingers lie flat across the front of the fruit and the thumb sticks out in the air below it. At 39.2 s the fruit hangs under a hand that only rests on top of it, so it looks stuck to the palm, not held.
verdict: FIXED the fingers go behind the fruit with only their ends over the top and the thumb on the near side; in shot 14 her arm grows from her shoulder with an elbow (out/sin/fix/B/m_1132.png, kc15.mp4).

### F14 | should | seen by 2: phone, stranger | 49.8 s s22
where:   frame 49.5 s, whole picture
what:    The line says they RAN FOR LEAVES. Nobody runs and only Eve is there, standing still and picking one leaf. In every later shot until 93 s they are still bare-shouldered with no leaves on them, so I never saw what the leaves were for.
picture: sheet_05.jpg, shots/s22_a.jpg
  - stranger (should, high): The line says they RAN FOR LEAVES. Nobody runs and only Eve is there, standing still and picking one leaf. In every later shot until 93 s they are still bare-shouldered with no leaves on them, so I never saw what the leaves were for.
  - phone (should, medium): The words say they RAN FOR LEAVES (sheet_05, 49.5 s), but she stands still behind a bush and picks one leaf, alone. The bottom half is almost black and the background is a muddy grey-brown, so the hurry and the fear do not come across.
verdict: FIXED Eve now comes in fast from the right in the first half second with two bobs and eases to a stop, so 'ran' is seen (out/sin/fix/B/lc20.mp4). Adam is not in this shot (see F3).

### F15 | should | seen by 2: owner, phone | 54.0 s s24
where:   middle, the two shadows on the ground; also the AFTER half of s25 and the lower part of s37 and s39
what:    TOP 4 / group 9 'what else could this be?' The shadows of the two heads read as a keyhole and a vase or two chess pieces hanging upside down, not as people. In s37 and s39 they are round mushroom blobs. The shadow is the idea the whole video rests on, so it must be read as a person in one second.
picture: shots/s24_a.jpg
  - owner (should, high): TOP 4 / group 9 'what else could this be?' The shadows of the two heads read as a keyhole and a vase or two chess pieces hanging upside down, not as people. In s37 and s39 they are round mushroom blobs. The shadow is the idea the whole video rests on, so it must be read as a person in one second.
  - phone (should, medium): The two head shadows look like a keyhole and a jug. At phone size it takes a moment to see that they are the shadows of the two people, and the BEFORE / AFTER question depends on seeing that.
verdict: FIXED in part: in shots 22 and 23 the two shadows are shorter and softer, round tops on broad shoulders joined to the hedge's shadow, no neck or waist (out/sin/fix/B/m_1600.png); in shots 34 and 36 the two head blobs are gone and one leafy bush shadow is left (out/sin/fix/D/y_2560.png). The shapes in 22 and 23 now read as two soft lobes: the least certain fix of the round.

### F16 | should | seen by 2: phone, stranger | 61.1 s s27
where:   whole frame
what:    The gold light is already gone when SOMETHING appears, and nothing more happens on LEFT. The two are seen from behind, so there is no face to react either. Without sound a viewer does not see what left.
picture: shots/s27_a.jpg
  - phone (should, medium): The gold light is already gone when SOMETHING appears, and nothing more happens on LEFT. The two are seen from behind, so there is no face to react either. Without sound a viewer does not see what left.
  - stranger (should, medium): The garden has been grey since they ate, yet here the warm gold light is back on them for a second before it leaves. It looks as if the story jumped back in time. The voice then says SOMETHING LEFT and never says what left, so I had to guess (light? God? life?).
verdict: FIXED the gold stays on the grass through 'something' and goes out on the word 'left' in about half a second (out/sin/fix/B/kc25.mp4).

### F17 | should | seen by 2: bodies, owner | 62.4 s s28
where:   St Basil's two sleeves and the front edge of the table
what:    Both sleeves are blown-up bags with the elbows pushed far out like wings, and the forearms are tiny stubs. The bottom of his left sleeve hangs over the front edge of the table although he sits behind it. The arms look inflated, not bent.
picture: shots/s28_a.jpg
  - bodies (should, high): Both sleeves are blown-up bags with the elbows pushed far out like wings, and the forearms are tiny stubs. The bottom of his left sleeve hangs over the front edge of the table although he sits behind it. The arms look inflated, not bent.
  - owner (should, high): TOP 3 'flared like a wing' and group 4 'staring ahead instead of looking at what matters'. His sleeves swell out into two big balloons, wider than his body, with the elbows pushed out over the front edge of the table. He writes while looking straight at us, never at the page. By 64.6 s his two hands meet in one lump in the middle ('Do the two hands on a desk stay apart').
verdict: FIXED the sleeves are narrower, the elbows close to his sides, forearms and cuffs lie on the table top with nothing over the front edge, and his eyes rest on his work under lowered lids (out/sin/fix/S/r2_1878.png, r2_1920.png). Limit: his left forearm is still short in this low level view.

### F18 | should | seen by 2: stranger, world | 69.6 s s30
where:   top, the hand, and the shade over the drawn eye
what:    The hand moves only a little to the left between 68.79 and 69.61, yet the whole page goes from nearly black to bright. The dark area is a soft band across the full page, far bigger than a hand and sleeve and not their shape. It reads as a lamp switched on and off, not as an arm blocking the light.
picture: shots/s30_a.jpg
  - world (should, high): The hand moves only a little to the left between 68.79 and 69.61, yet the whole page goes from nearly black to bright. The dark area is a soft band across the full page, far bigger than a hand and sleeve and not their shape. It reads as a lamp switched on and off, not as an arm blocking the light.
  - stranger (should, medium): The page goes from almost black to bright while the hand moves only a little, and the hand is never over the eye. A hand would not make so large a shade, so I took it for the lamp going out. The drawn eye also stays wide open and fully visible when the word is BLINDNESS.
verdict: FIXED the full-width band is gone; the dark on the page is the outline of his own sleeve and hand thrown from the lamp, computed from the arm on every frame; on 'sight' the arm draws back about 770 px and the eye is fully lit, on 'gone' it returns (out/sin/fix/S/r2b_2064.png, r2b_2079.png, r2b_shot28.mp4).

### F19 | should | seen by 2: owner, phone | 70.6 s s31
where:   centre right, the shadow on the path
what:    The shadow has a narrow, long, bald head and thin arms and leans away from the man, whose own head is round and wide. It reads as a second, alien-like figure standing behind the bush. The same shape comes back in shots/s35_a.jpg at 79 s.
picture: shots/s31_a.jpg
  - phone (should, medium): The shadow has a narrow, long, bald head and thin arms and leans away from the man, whose own head is round and wide. It reads as a second, alien-like figure standing behind the bush. The same shape comes back in shots/s35_a.jpg at 79 s.
  - owner (should, medium): TOP 4 'A prop that reads as something else at phone size'. The shadow has a small bald egg head, a thin neck and stick arms, with no hair or beard shape. It reads as an alien, and in the close shot at 75 s (s33_a) as a smooth dummy or shooting target with mitten hands. It does not look like Adam's own shadow.
verdict: FIXED the shadow has his own round wide head with hair and ears and his shoulder width, no arms apart; it is one shape and one tone with the bush's shadow, soft at the far end; shot 29's camera moved 5 degrees so it leans less (out/sin/fix/C2/f_2225.png, sheet.jpg).

### F20 | should | seen by 2: owner, stranger | 81.5 s s36
where:   top, the verse card; then ROMANS 5:12 in s36_b.jpg
what:    TOP 2 'Words on screen: repeated, too many'. While the voice and caption say 'Cut a branch from its tree', a card with a different sentence ('You shall surely die', already said and labelled at 25 s) asks to be read at the same time and covers the tree and its living twig. Then ROMANS 5:12 appears alone with no words, so nobody can know what it is for.
picture: shots/s36_a.jpg, shots/s36_b.jpg
  - owner (should, high): TOP 2 'Words on screen: repeated, too many'. While the voice and caption say 'Cut a branch from its tree', a card with a different sentence ('You shall surely die', already said and labelled at 25 s) asks to be read at the same time and covers the tree and its living twig. Then ROMANS 5:12 appears alone with no words, so nobody can know what it is for.
  - stranger (nit, medium): The label ROMANS 5:12 appears with no words of the verse and nothing in the voice about it. Someone who does not know the Bible gets a number that explains nothing, just when the branch should hold the eye. The link from the branch to the man behind the bush is also left to guess.
verdict: FIXED the verse card is out of shot 33 and so is the ROMANS 5:12 label (the reference stays in the pinned sources); the bough's leaves are bigger and go from green to brown with hooked tips (out/sin/fix/C2/f_2520.png).

### F21 | should | seen by 2: owner, stranger | 94.7 s s41
where:   centre, the two in long tan robes
what:    GOD CLOTHED THEM is not shown as an event: at the cut they already stand in full robes. The voice names God, but nothing in the picture gives them the clothes, so a stranger may wonder who dressed them and when.
picture: shots/s41_a.jpg
  - stranger (should, medium): GOD CLOTHED THEM is not shown as an event: at the cut they already stand in full robes. The voice names God, but nothing in the picture gives them the clothes, so a stranger may wonder who dressed them and when.
  - owner (should, medium): TOP 8 / group 3 'PUTTING ON': the line is 'God clothed them anyway', but the action is missing: one cut and they are already dressed. Group 1 'same arm pose': both hold one hand on the chest and hang the other. The robes are plain cream-tan cloth to the grass with no feet, so they read as monks or chess pawns and not as garments of skin.
verdict: FIXED shot 38 is now the giving: the two stand behind the fig bush with bare shoulders and each holds a folded, stitched hide on the forearms in the light from above; they look down at it, then up; Eve draws hers to her shoulder; shot 39 then shows them wearing it (out/sin/fix/D/z_2842.png, r3clip38.mp4). God is shown only as light.

### F22 | should | seen by 2: bodies, world | 96.8 s s42
where:   the two figures, the hems of the tunics
what:    No feet are seen anywhere under the long robes, here or in s41; the hems are cut flat on the grass. In their only full-length view the two stand like wooden pegs.
picture: shots/s42_a.jpg
  - world (should, high): No feet are seen anywhere under the long robes, here or in s41; the hems are cut flat on the grass. In their only full-length view the two stand like wooden pegs.
  - bodies (should, high): This is the only time the two are seen at full length, and no feet or ankles show in any frame. The tunics are straight blocks ending flat on the grass. They look like chess pieces standing on their hems.
verdict: FIXED a new hide tunic to the calf with an uneven raw edge and one stitched seam; two bare feet each with toes, a contact shade and grass in front; the weight on one leg, different sides; the shot is a little closer so the toes can be seen (out/sin/fix/D/y_2915.png).

### F23 | must | seen by 1: stranger | 6.3 s s04
where:   centre, the hand under the fruit
what:    The hand arrives under the fruit at about 1 s and then keeps the same open pose until 7.4 s, through three of the first four shots (see also open_2.jpg and open_3.jpg). It never touches, takes or draws back, so after the first second the opening feels like one still picture shown three times.
picture: shots/s04_a.jpg
verdict: FIXED from 2.04 s the fingers creep toward the fruit, halt, nearly close, draw back and curl on 'sin?', then come forward again; in the second hand shot forward on 'humanity', back on 'fall', up again; each finger its own amount and delay; the fruit sways; never a touch (out/sin/fix/O/r3/hand1.jpg, hand2.jpg). Frames 0 to 60 are pixel-identical to the judged opening.

### F24 | must | seen by 1: stranger | 19.0 s s09
where:   whole picture, Adam and Eve in the grass
what:    The words say NO SHAME, NO HIDING while the two are sunk up to the shoulders behind a wall of grass, so they look exactly like people hiding. Later, when they really hide (53 s), the picture is nearly the same with a bush, so the big change of the story does not show in how they stand.
picture: shots/s09_a.jpg
verdict: FIXED shots 6 and 7 are now an open meadow under a wide sky with a far horizon; the two stand tall with neck, shoulders and upper chest clear, faces lifted, and their arms out in the open air with palms up to the light; low grass with flowers, nothing like the dark hedge of the hiding shots (out/sin/fix/A2/r4/f_575.png, r5/f_520.png, hands4.png). The cover line is unchanged.

### F25 | must | seen by 1: world | 38.1 s s17
where:   upper left, the branch above the fruit (compare shots/s16_b.jpg at 37.93)
what:    The snake vanishes at the cut. At 37.93 it is coiled on the branch with its head lying on the fruit; 0.2 s later the same branch and fruit are in close-up and there is no snake at all, not even a coil. A viewer asks where it went at the very moment she takes the fruit.
picture: shots/s17_a.jpg
verdict: FIXED in shot 14 the serpent draws back onto its coils, and in shot 15 the coils and head are still on the branch at the left, watching (out/sin/fix/B/mc14.mp4).

### F26 | must | seen by 1: bodies | 66.8 s s29
where:   middle frame, the hand entering at the left edge against the pen hand at the right edge
what:    The left hand is dark brown while the pen hand in the same picture is pale peach. Less than a second later the left hand is pale too. For that moment it looks like another person's hand reaching over St Basil's page.
picture: shots/s29_a.jpg
verdict: FIXED both hand filters are gone; measured on the stills the two hands differ by 1.6 degrees of hue and about 3 % of saturation, and the darkest value is 80 % of the brightest (out/sin/fix/S/r2b_2004.png, r2b_2025.png).

### F27 | should | seen by 1: phone | 1.9 s s01
where:   the hand under the fruit; s01, s02 and s04
what:    The hand reaches the fruit by 1 s and then stays in nearly the same place under it until 7.4 s, apart from one short look at Eve. In the frames given (open_2, open_3, s04_a) it hardly moves, so the opening may feel stuck.
picture: shots/s01_a.jpg
verdict: FIXED see F23: the hand acts from 2.04 s on.

### F28 | should | seen by 1: bodies | 3.8 s s03
where:   left, Eve's raised hand, compared with shots/s02_a.jpg at 3.60 and shots/s04_a.jpg at 5.23
what:    The same reach changes hand pose at both cuts: palm-up with the thumb on top, then the back of the hand with fingers bent over and the thumb below, then palm-up again. The arm also changes from a low sideways reach to a vertical one. It does not look like the same arm.
picture: open_3.jpg, shots/s03_a.jpg
  - bodies (should, high): The same reach changes hand pose at both cuts: palm-up with the thumb on top, then the back of the hand with fingers bent over and the thumb below, then palm-up again. The arm also changes from a low sideways reach to a vertical one. It does not look like the same arm.
  - bodies (should, medium): The hand is cupped palm-up, but it shows nail ovals on the thumb and two fingers and finger creases like the back of a hand, and the palm is a blank area with no lines. You cannot tell which side you are looking at. The thumb is a straight peg standing up near the wrist. This is the first picture of the film and it is held for about 3.7 seconds.
verdict: 

### F29 | should | seen by 1: bodies | 3.8 s s03
where:   Eve's head, lower edge at the hedge
what:    At 3.80 the chin sits right on the leaves with no neck or shoulders, and later only a thin strip of skin shows. The very large head looks as if it is lying on the hedge.
picture: shots/s03_a.jpg
  - bodies (should, medium): At 3.80 the chin sits right on the leaves with no neck or shoulders, and later only a thin strip of skin shows. The very large head looks as if it is lying on the hedge.
  - bodies (nit, high): Ragged dark scraps with thin jagged lines sit where the hair meets the shoulders. In the tunic shot at 94.70 the same place shows loose grey squiggles. They look like leftover bits of another layer.
verdict: 

### F30 | should | seen by 1: owner | 6.3 s s04
where:   the hand under the fruit
what:    Group 10 'Any shot unchanged for over 3.5 s? The same framing used twice?' The hand reaches its place at about 1 s and then stays in the same stiff pose just under the fruit until 7.4 s, with only Eve's face in between. The same fruit framing comes back at 26 s and at the end. In the most important seconds the action stops.
picture: shots/s04_a.jpg
verdict: FIXED see F23.

### F31 | should | seen by 1: stranger | 8.7 s s05
where:   upper right word and centre fruit
what:    SIN? stands alone at the top right and the rest of the sentence runs below, so the eye reads SIN? / EXACTLY? and not the question. The bitten fruit also appears 30 seconds before anyone picks it, on a black ground, with a flat cream wedge that has a little smile line in it.
picture: shots/s05_a.jpg
verdict: 

### F32 | should | seen by 1: phone | 13.2 s s06
where:   caption band, 12.1 to 15.3 s (also shots/s07_a.jpg)
what:    The caption chunks run LIFE, then WITHOUT, then DEATH AND, and DEATH AND stays over the cut to the forest. Read without sound, 'death and' joins the next words about God walking, so it can be taken as 'without death and God'. The words that belong together (life without death) are never seen together.
picture: shots/s06_b.jpg
verdict: 

### F33 | should | seen by 1: world | 13.4 s s07
where:   right, the foot of the right-hand trunk; and left of the middle trunk at about x 120, y 690
what:    The right trunk ends in a cut, outlined edge with grass visible below it, so it hovers above the ground. A small flat white shape beside the middle trunk looks like a scrap of paper.
picture: shots/s07_a.jpg
verdict: 

### F34 | should | seen by 1: stranger | 14.4 s s07
where:   whole picture, empty wood
what:    On GOD WALKING IN THE GARDEN I see an empty wood with sunbeams and some falling leaves. Nothing told me before that the light stands for God, so someone new would think the picture is just scenery. LIFE WITHOUT DEATH just before it has no picture of its own either.
picture: shots/s07_a.jpg
verdict: 

### F35 | should | seen by 1: world | 23.0 s s11
where:   lower half, the hedge (also shots/s03_a.jpg, s16_a.jpg, s18_a.jpg)
what:    A chest-high hedge stands directly beside the forbidden tree, but the wide views of that tree (s10 at 21.47, s14 at 32.87) show only grass round it. The hedge exists only when bodies must be covered.
picture: shots/s11_a.jpg
verdict: 

### F36 | should | seen by 1: phone | 30.5 s s14
where:   caption band
what:    The caption stands alone as SO GOD LEFT, over a path leading away. Without sound it reads as 'God went away', the opposite of the point, until ONE WAY TO appears about a second later.
picture: shots/s14_a.jpg
verdict: FIXED the shot now draws the line itself as GOD LEFT ONE WAY / TO SAY NO, so 'SO GOD LEFT' never stands alone (out/sin/fix/A2/t12e.jpg; A_QUIET wired in src/sin/SinVideo.tsx).

### F37 | should | seen by 1: stranger | 32.0 s s13
where:   sheets 2 to 6, almost every shot with people
what:    From 10 s to 93 s Adam and Eve are nearly always heads on a hedge or on grass, with the lower half of the picture filled by leaves. After a while it looks like heads placed on a shelf, and many shots feel like the same one. Nobody walks, runs, sits or turns with a whole body.
picture: sheet_03.jpg
verdict: RIGHT the two are unclothed until Genesis 3:21, and this channel never shows a bare body from the front below the upper chest; the cover is the price of that rule. Eased where it could be: open arms in shots 6 and 7, back views, the giving of the garments and a full-length shot with feet at the end.

### F38 | should | seen by 1: world | 32.9 s s14
where:   upper left, the trunk of the dark tree (also shots/s13_a.jpg)
what:    The low branch with the one hanging fruit, clearly on the trunk in s10 at 21.47, is missing in s13 and s14. It is the branch the story turns on, and it is back in s15.
picture: shots/s14_a.jpg
verdict: FIXED the low bough with the one fruit is on the tree in the wide views of shots 8, 11 and 12, drawn a little over true size so a phone shows it (out/sin/fix/A2/bough1.png).

### F39 | should | seen by 1: world | 35.0 s s15
where:   left of centre, the coils on the branch
what:    The coils are three separate sausage loops side by side with no tail and no join, and the neck slides out of them longer and longer while they stay the same. It reads as a hose coming out of a bundle, not one animal wound round a branch.
picture: shots/s15_a.jpg
verdict: 

### F40 | should | seen by 1: stranger | 36.1 s s16
where:   snake upper left, Eve right
what:    The serpent makes its offer behind her head, small and at the edge, and she looks up or out of the picture and never at it. The two do not seem to be in one conversation, so the temptation, the turning point of the story, has no meeting of eyes.
picture: shots/s16_a.jpg
verdict: 

### F41 | should | seen by 1: phone | 37.0 s s16
where:   lower half of the frame; the same in s03, s11, s18, s20, s21, s34, s38 and s40
what:    From just under the shoulders to the bottom, nearly half the frame is one flat wall of leaves with nothing in it, and this repeats in at least nine shots. The app covers part of it, but the picture still feels like heads on a hedge again and again.
picture: shots/s16_a.jpg
verdict: 

### F42 | should | seen by 1: bodies | 39.4 s s18
where:   Eve's arm holding out the fruit (same fault in shots/s03_a.jpg and shots/s16_b.jpg at 37.93)
what:    The arm starts at her collarbone, close to the neck, and passes in front of the hair. There is no shoulder or upper arm, and in the raised-arm shots no elbow. It looks stuck onto her chest.
picture: shots/s18_a.jpg
verdict: 

### F43 | should | seen by 1: owner | 39.4 s s18
where:   the fruit in Eve's hand
what:    TOP 8 'A step in the story' missing and group 11 'Does anything they hold change between two shots without being seen?' The fruit is whole at 39.2 s and has a bite out of it at 39.4 s. We never see Eve eat, although the bite is what the whole video is about.
picture: shots/s18_a.jpg
verdict: 

### F44 | should | seen by 1: stranger | 40.5 s s18
where:   frame 39.5 s and the lines at 39 to 44 s
what:    We are told Eve was fooled and Adam was not, and that he ate anyway, but neither his face nor the words give any reason. My question 'then why did he do it?' stays open to the end. The fruit also comes to him already bitten, and we never saw Eve eat.
picture: sheet_04.jpg
verdict: 

### F45 | should | seen by 1: phone | 41.7 s s19
where:   top centre, NOT DECEIVED / 1 TIMOTHY 2:14
what:    White words with a thin outline on a nearly white sky. At sheet size (sheet_05, 42.5 s) the second line looks hollow and is hard to read. There is no caption under it at that moment, so these words carry the whole line for a muted viewer.
picture: shots/s19_a.jpg
verdict: RIGHT at full size the label is white with a dark outline and reads on the pale sky (out/sin/asm/v5/zoom1.jpg); the phone check gives no contrast warning for it.

### F46 | should | seen by 1: world | 43.4 s s19
where:   centre, the fruit at Adam's mouth
what:    The open bite faces away from him, to the left, while the whole round side is against his lips. He seems to sniff or press the fruit, not bite it. A second bite then appears on the top at 44.17, on a side that never touched his mouth.
picture: shots/s19_a.jpg
verdict: 

### F47 | should | seen by 1: owner | 44.5 s s20
where:   the whole row of shots; compare sheet_02, 03, 05, 06 and 08
what:    Group 14 'Put the shots side by side' and 'what are the main person's HANDS doing?' About 24 of 44 shots are one or two heads and bare shoulders standing behind a wall of grass or leaves, mostly facing us, with no hands seen and the lower third of the picture only dark leaves. By 50 s it feels like the same shot again and again.
picture: sheet_05.jpg
verdict: RIGHT see F37. Hands now have a job in more shots: the reach, the grip, the bite, the self-hug, the leaf, the pointing finger, the open palm, the hide, the hand on the chest.

### F48 | should | seen by 1: bodies | 46.9 s s21
where:   Eve's nose, 45.93 against 46.90 (also s03, s23, s39, s41)
what:    Her nose jumps from a drawn side line to a small round dot in the middle of a shot as her head turns slightly. On a face this large it looks like a different drawing, and the dot looks like a mark on the skin.
picture: shots/s21_a.jpg
verdict: 

### F49 | should | seen by 1: world | 47.9 s s21
where:   lower half, the cover in front of them (compare s18, s20, s22, s34)
what:    The leafy cover is a flat wall of overlapping leaves from edge to edge, with no twigs, no gaps and no depth, filling about 40 % of the frame. It looks like roof tiles or fish scales, and it comes back in shot after shot.
picture: shots/s21_a.jpg
verdict: 

### F50 | should | seen by 1: stranger | 51.8 s s23
where:   top, the words NOT ASHAMED
what:    NOT ASHAMED stands over two people who hide in a bush and then lower their eyes in shame. The voice says 'who were not ashamed NOW hid', but the caption goes quiet and the label stays, so with the sound off the words contradict the picture.
picture: shots/s23_a.jpg
verdict: FIXED the label now reads WERE NOT ASHAMED / GENESIS 2:25, so it names the time before and cannot be read as a caption for the two who hide (out/sin/asm/v5/chk.jpg).

### F51 | should | seen by 1: world | 52.8 s s23
where:   the couple and the bushes
what:    They are said to hide, but they stand side by side facing us, evenly spaced and fully visible, with a bush behind and a low hedge in front. It reads as a posed portrait in a flower box.
picture: shots/s23_a.jpg
verdict: 

### F52 | should | seen by 1: world | 54.0 s s24
where:   the ground below the hedge, and the tall bush behind the couple
what:    The shadows are two clean heads and necks, but a dense fig bush taller than both of them stands right behind them, on the side the light must come from. It would block that light and throw one big bush-shaped shadow. The same happens in s25, s37 and s39.
picture: shots/s24_a.jpg
verdict: FIXED see F15: in shots 34 and 36 there is one bush shadow; in 22 and 23 the head shadows are short soft lobes joined to the hedge's shadow.

### F53 | should | seen by 1: owner | 55.2 s s25
where:   the split picture and the thin white frames
what:    Group 9 'A before/after uses the identical frame' and group 7 'No border, box or frame around the picture'. BEFORE has tall grass and AFTER has a leaf hedge, and the faces change too, so the one thing to notice (the shadow) has to compete. The white boxes drawn round each half run straight through the caption words LOOK and CLOSELY.
picture: shots/s25_a.jpg
verdict: 

### F54 | should | seen by 1: stranger | 58.9 s s26
where:   centre, bitten fruit on the ground
what:    This is not the fruit from 8 s: there it had one smooth cream wedge (shots/s05_a.jpg), here it has two scooped bites with tan flesh and a purple rim. And the voice says THAT BITE while the picture shows two.
picture: shots/s26_a.jpg
verdict: RIGHT the fruit at 8 s is the question picture with one bite; the fruit on the ground at 59 s has two because both have eaten by then (Adam's second bite is seen at 43.7 s).

### F55 | should | seen by 1: bodies | 59.9 s s27
where:   right, Adam from behind (also s06, s13, s31, s35, s36)
what:    From behind Adam looks like another man. His hair is a smooth cap ending in a V high on the head, above a wide bare area with a chin-shaped outline, and nothing of his big beard shows at the sides. It reads as a blank face in a swimming cap. From the front he has thick wavy hair down past the ears and a wide beard.
picture: shots/s27_a.jpg
verdict: FIXED see F12.

### F56 | should | seen by 1: world | 61.1 s s27
where:   whole frame, compared with shots/s24_a.jpg
what:    From behind, the tall bush that stood at their backs in s23 to s25 is gone; there is only a low hedge between us and their bare backs. The hiding place changes shape, and they look like two people leaning on a garden hedge.
picture: shots/s27_a.jpg
verdict: 

### F57 | should | seen by 1: bodies | 63.5 s s28
where:   under the table, St Basil's lower body
what:    No lap or thighs can be read. A short flat block of robe with two small ankles and shoes hangs under a full-size chest. He looks like a small-legged figure standing behind the table, not a man sitting on a bench.
picture: shots/s28_a.jpg
verdict: 

### F58 | should | seen by 1: bodies | 63.5 s s28
where:   St Basil's eyes, all frames to 65.67
what:    He is writing, but his eyes stay wide and look forward at the viewer, never down at the page, for more than three seconds. The hand seems to write by itself.
picture: shots/s28_a.jpg
verdict: FIXED see F17: his eyes rest on his work.

### F59 | should | seen by 1: phone | 64.6 s s28
where:   table, centre, between his two hands
what:    The caption says EYE but the parchment is a tiny sliver covered by both hands, with only a few grey strokes. For about three seconds the thing the line is about cannot be seen; it only becomes clear in the next shot.
picture: shots/s28_a.jpg
verdict: 

### F60 | should | seen by 1: world | 71.5 s s31
where:   the ground, the shadow of the man over the shadow of the bush
what:    Two shadows from one light have two strengths: the bush's is pale grey, the man's is much darker and shows straight through it. The same in s32 and s35. In a passage that explains what a shadow is, his looks like a separate dark cut-out laid on the ground.
picture: shots/s31_a.jpg
verdict: FIXED see F19: one tone for both shadows.

### F61 | should | seen by 1: phone | 72.5 s s32
where:   centre, the shadow under the bush
what:    The upside-down shadow has two short arms sticking up beside the body, although the man's arms are not seen raised. At phone size it looks like a frog or a separate little figure under the bush, not his shadow. The line here is the explanation of what a shadow is.
picture: shots/s32_a.jpg
verdict: FIXED see F19: no arms stand apart from the shadow.

### F62 | should | seen by 1: owner | 72.5 s s32
where:   the bush in front of Adam; also s31, s35, s36
what:    TOP 6 'Something floating'. The round bush stands on a few short sticks above a dark oval, on bare ground, like a flower arrangement or a parade float hovering with a man sitting in it. In the shots just before and after (s24, s37) it is a long hedge with a big bush behind them, so the hiding place changes shape, and Eve is gone from 70.6 to 84.4 s without a word.
picture: shots/s32_a.jpg
verdict: 

### F63 | should | seen by 1: bodies | 75.8 s s33
where:   the large shadow figure, whole frame (also s31 and s35)
what:    The shadow is not Adam's shape. It has a bald round head with no beard outline, thin arms and club hands with no fingers. In s31 and s35 it has a long neck and a pointed head. Up close it looks like a child or an alien, not this man's shadow.
picture: shots/s33_a.jpg
verdict: FIXED see F19: the shadow has his round head with hair and his shoulder width.

### F64 | should | seen by 1: world | 80.5 s s36
where:   upper right, the green mass behind the trunk
what:    The tree's crown is a hanging curtain of leaves beside the trunk with a flat, plain dark green slab sticking out under it. It is not joined to the trunk by any bough and looks unfinished, like ivy on a green board.
picture: shots/s36_a.jpg
verdict: 

### F65 | should | seen by 1: phone | 81.5 s s36
where:   whole frame; verse card at the top, branch at the lower left
what:    Too much at once: a verse card with a full line to read, a changing caption with different words, a man behind a bush, a cut mark on the trunk, and the branch withering. The branch turns from green to grey between 81.5 and 83.4 s, mostly while the card is up, so a phone viewer reading the card misses the one thing the line is about.
picture: shots/s36_a.jpg, shots/s36_b.jpg
  - phone (should, high): Too much at once: a verse card with a full line to read, a changing caption with different words, a man behind a bush, a cut mark on the trunk, and the branch withering. The branch turns from green to grey between 81.5 and 83.4 s, mostly while the card is up, so a phone viewer reading the card misses the one thing the line is about.
  - phone (should, medium): White on pale grey sky again, weak on a phone outdoors. It is also a verse number with no words, seconds after a card for a different verse (Genesis 2:17), so a viewer cannot tell what it is for.
verdict: FIXED see F20: the card and the label are out of the shot.

### F66 | should | seen by 1: world | 84.6 s s37
where:   whole frame, compared with shots/s36_b.jpg at 84.37
what:    The hour jumps in one cut from pale grey daylight to a deep navy night with black branches. The account says the cool of the day; this reads as midnight in a dark forest. It then goes to full bright day inside s42 (95.73 to 97.83).
picture: shots/s37_a.jpg
verdict: RIGHT Genesis 3:8 puts God's coming 'in the cool of the day', toward evening; the grey garden before it is the lesson's own picture (the shadow), not an hour of the account. The cut is hard on purpose.

### F67 | should | seen by 1: owner | 84.6 s s37
where:   both faces
what:    TOP 1 'A face that does not fit the moment'. They are hiding and hear God come, but both have calm level brows, a flat small mouth and an even stare. They look as if they are waiting for a bus. The ashamed faces of 52 to 55 s were much clearer.
picture: shots/s37_a.jpg
verdict: 

### F68 | should | seen by 1: bodies | 90.3 s s39
where:   Adam's stretched arm (also 89.53, and 92.52 in shots/s40_a.jpg)
what:    The arm is a sagging rubber tube with no elbow. At the wrist the hand is wider than the arm and starts with small square corners, like a glove pushed onto a stick. The same corners show on Eve's raised hand in s03 and s16.
picture: shots/s39_a.jpg
verdict: 

### F69 | should | seen by 1: world | 91.3 s s40
where:   right of the pointing finger
what:    Eve disappears at the cut. At 91.13 (s39_b) she is right beside his fingertip; at 91.33 he makes the same gesture and there are only leaves where her hair should be. He now points at nobody on the words 'the woman'.
picture: shots/s40_a.jpg
verdict: FIXED Eve's hair and shoulder stand at the right edge of shot 37, so the finger has its target (out/sin/fix/D/w_2737.png).

### F70 | should | seen by 1: owner | 92.5 s s40
where:   right of Adam, his raised hand (middle picture); also 90.5 s in s39
what:    TOP 10 / group 2 'An open hand raised at shoulder height with fingers up reads as a WAVE'. On 'whom you gave to be with me' Adam's forearm goes up from the hedge with an open palm and fingers up. It reads as hello, not as blaming God.
picture: shots/s40_a.jpg
verdict: FIXED the forearm stays low and forward with the palm up and tipped toward the rays; no raised open hand (out/sin/fix/D/v_2775.png).

### F71 | should | seen by 1: world | 94.7 s s41
where:   both figures, the clothing
what:    The tunics of skin read as plain linen or monks' robes: smooth, tailored, with round neck bands and neat cuffs. Nothing says hide, so 'God clothed them' loses its meaning. The light brown star-shaped crease beside Adam's fist also looks like a pinned badge or a tear.
picture: shots/s41_a.jpg
verdict: FIXED see F22: a hide tunic with a raw uneven edge and a thong-stitched seam, no weave.

### F72 | nit | seen by 1: world | 7.4 s s04
where:   the leaf at the upper right of the fruit
what:    One leaf goes from mid green to very pale grey-green between 6.33 and 7.43 while nothing else changes. If it is meant to turn over in the wind, it reads as a colour flash.
picture: shots/s04_a.jpg
verdict: 

### F73 | nit | seen by 1: owner | 22.1 s s10
where:   the tree: the fruit on the crown and the twig on the trunk
what:    Group 7 'Trees: foliage on the branches, not lollipops' and group 3 'floating'. The fruits are small dark balls stuck on the outside of a smooth green lump, and the one branch with the fruit is a tiny sprig stuck on the bare trunk in a different drawing style. The one tree of the story looks like a toy, and it does not match the big leafy branch of the close shots.
picture: shots/s10_a.jpg
verdict: 

### F74 | nit | seen by 1: owner | 23.0 s s11
where:   Adam's jaw
what:    Group 5 'Beards: not a bib, not a hood of side strips'. Adam's beard is one flat black band that ends in two sharp corners sticking out past the jaw, and his moustache is a thick separate horseshoe. It looks like a strap-on beard, most of all in the close shots (22.9 s, 87 s).
picture: shots/s11_a.jpg
verdict: 

### F75 | nit | seen by 1: bodies | 47.4 s s21
where:   top row, Eve at 0:47 and Adam at 0:49
what:    Eve and Adam have exactly the same crossed arms and the same two mirrored hands, one after the other. It looks like one stamp used on two people.
picture: crops/hands_02.jpg
verdict: 

### F76 | nit | seen by 1: phone | 50.7 s s23
where:   right edge, Eve's hair
what:    At the start of the shot the right side of her hair is cut by the frame edge, and tall phones cut more. It is whole again a second later. Her hair is also cut at the right edge at 4.4 s (shots/s03_a.jpg).
picture: shots/s23_a.jpg
verdict: 

### F77 | nit | seen by 1: world | 58.9 s s26
where:   above the fruit, the small insect
what:    The fly's pale wings hang under its dark body, so it flies upside down. At phone size it is a black and white speck that cannot be named.
picture: shots/s26_a.jpg
verdict: 

### F78 | nit | seen by 1: world | 65.9 s s29
where:   the page, the lines of writing
what:    The writing is joined-up zigzag scribble on ruled lines, like a modern notebook. A Greek page of the 4th century would show separate capital letters.
picture: shots/s29_a.jpg
verdict: 

### F79 | nit | seen by 1: phone | 69.6 s s30
where:   caption band, the word SIGHT
what:    Yellow with only a thin outline on a bright cream page, a little lower and smaller than the other captions. It is the weakest caption of the film outdoors, on a key word.
picture: shots/s30_a.jpg
verdict: 

### F80 | nit | seen by 1: stranger | 85.7 s s37
where:   ground in front of the bush
what:    The two shadows do not agree: Adam's falls straight down the picture and Eve's slants off to the right at the same moment. They look like dark blobs, not like the shadows of these two people. The round blob in shots/s39_a.jpg has the same problem.
picture: shots/s37_a.jpg
verdict: 

### F81 | nit | seen by 1: phone | 85.7 s s37
where:   below the caption, the two shadows on the grass (also shots/s39_a.jpg)
what:    The shadows are cut by the caption, and Eve's lies partly under the app's buttons. What is left looks like dark blobs on dark grass, not the shadow idea explained just before.
picture: shots/s37_a.jpg
verdict: 

### F82 | nit | seen by 1: bodies | 87.0 s s38
where:   Adam's ear, 87.03 against 87.78 (also s18, s20, s37)
what:    A small head turn makes the ear vanish on one side and appear on the other. It is a hard black ring laid over the hair and beard, so it looks like a stuck-on part.
picture: shots/s38_a.jpg
verdict: 

### F83 | nit | seen by 1: bodies | 95.5 s s41
where:   Adam's right hand at his chest (also shots/s43_a.jpg)
what:    He holds a tight fist against his chest. The few creases beside it suggest he is gripping the cloth, but no cloth goes into the hand. It reads as a pledge or as anger, not as holding the gift.
picture: shots/s41_a.jpg
verdict: FIXED see F11: an open flat hand.

### F84 | nit | seen by 1: phone | 97.8 s s42
where:   lower two thirds
what:    The two are small and high in the frame, and everything below them except the caption is empty grass, while the answer to the whole video (GOD NEVER MADE SIN) is shown. The faces are too small to feel anything at arm's length.
picture: shots/s42_a.jpg
verdict: 

### F85 | nit | seen by 1: stranger | 98.5 s s43
where:   Adam's fist at the chest and his shoulders
what:    From 93.9 to 99 s Adam holds the same closed fist in front of his chest without touching or holding anything, and the black arcs at both shoulders look like doll joints. In the warm last picture he seems stiff.
picture: shots/s43_a.jpg
verdict: FIXED see F11 and F21: the hands now hold the hide, then one rests on the garment.

### F86 | nit | seen by 1: stranger | 99.5 s s44
where:   lower right, the hand coming in
what:    Right after 'He came looking for us' the picture is the forbidden fruit again with a hand going up to it. It joins the loop well, but on a first viewing it says that people go straight back to the fruit, which weakens the hopeful end.
picture: shots/s44_a.jpg
verdict: RIGHT the last word 'because' runs into line 1 'God made everything good', and the picture returns to the first frame on purpose: the loop is the video's design (hidden ending rule).
