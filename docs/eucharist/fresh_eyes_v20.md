# Fresh eyes: eucharist v20

Reviewers in: bodies, owner, phone, stranger, world.
116 findings in 81 groups. A group seen by two or more reviewers is real until shown otherwise.
LOOK at the named picture at full size before writing a verdict. Verdict: FIXED (what was done) | RIGHT (it is
right for the story, why) | NOT A FAULT (why the reviewer was wrong) | LATER (why, and where it is noted).
Gate: `python tools/review_pack.py check eucharist --tag v20`

### F1 | must | seen by 4: owner, phone, stranger, world | 1.2 s s01
where:   on the floor by Jesus' hem, and in the right man's hand at 0.10 s
what:    Top 4 and Group 9, 'What else could this be?'. The bread is a dark brown shiny tube with a pale jagged end. At phone size it reads as a broken stick, a snapped log or a cigar, not bread. It is the key prop of the first second and comes back at 45 s, 87 s and 93 s.
picture: open_1.jpg, shots/s01_a.jpg
  - owner (must, high): Top 4 and Group 9, 'What else could this be?'. The bread is a dark brown shiny tube with a pale jagged end. At phone size it reads as a broken stick, a snapped log or a cigar, not bread. It is the key prop of the first second and comes back at 45 s, 87 s and 93 s.
  - world (must, medium): The piece of bread is a long, smooth, dark brown tube with a cream zigzag end. At phone size it reads as a snapped stick, a cigar or a chewed pencil, not bread. It matches no other bread in the video: the boy's loaves and the supper loaf are round. The first picture hangs on this prop.
  - stranger (should, medium): The dropped object is brown, pointed at one end and jagged at the other. At a glance it looks like a snapped stick or a piece of wood, not bread. It also looks nothing like the round loaves in the boy's basket at 7 s, so I did not link it to the meal.
  - phone (should, medium): The torn bread does not read as bread at phone size. It is a thin dark brown tapered shape with a jagged pale end, and looks like a snapped stick or a piece of wood. Its torn end also touches the button area.
verdict: FIXED. The piece is redrawn as a torn HALF of a round loaf: a domed golden-brown crust, a thick side, a pale torn face with holes, the same colour as the loaves in the boy's basket (they were dark brown too and are now the same gold). Looked at full size at 0.1 s, 1.3 s, 45 s and 91 s (fix1/t_scrap.jpg, final strips).

### F2 | must | seen by 4: owner, phone, stranger, world | 18.6 s s07
where:   whole background, first of the three frames
what:    The whole stone hall disappears: Jesus and the crowd stand on an empty white floor in front of a bright blue sky. At 18.43 s (shots/s06_a.jpg) and 19.6 s the hall is there. I cannot tell from the pack how many frames it lasts, but a viewer would see a bright flash and take it for a broken picture. It is the only frame in the shot pictures where this happens.
picture: shots/s07_a.jpg
  - stranger (must, high): The whole stone hall disappears: Jesus and the crowd stand on an empty white floor in front of a bright blue sky. At 18.43 s (shots/s06_a.jpg) and 19.6 s the hall is there. I cannot tell from the pack how many frames it lasts, but a viewer would see a bright flash and take it for a broken picture. It is the only frame in the shot pictures where this happens.
  - world (must, high): The whole stone hall is gone: the same people stand on a blank pale floor under an open blue sky. At 18.43 s (s06) and at 19.60 s they are back in the dark stone room. In the moving video this is a bright blue-white flash that looks like a broken frame. The pack does not show how long it lasts.
  - phone (must, high): The synagogue is gone: the wall, floor and door are replaced by an empty bright blue sky and white ground, with the people still standing there. The room is there at 18.43 (s06) and again at 19.60, so on a phone this is a bright blue flash at the cut and looks like a broken frame.
  - owner (must, high): Group 3, 'Any ghost? ... flicker between two frames' / Group 7, 'empty wall, floor, sky'. The synagogue is gone: Jesus and the crowd stand on a blank white floor under a bright blue sky, then the stone hall is back by 19.60 s. A viewer sees a blue flash right on the cut. (At 18.43 s and in the 18.5 s sheet picture the hall is there, so it is short.)
verdict: FIXED. Four frames (556 to 559) of that render lost the 3D hall: a graphics hiccup in one render run, not in the scene code (a single still of frame 556 showed the hall). The whole video was rendered again, and the finished file was scanned frame by frame for a blue top or a picture that jumps and comes back: none found.

### F3 | should | seen by 4: owner, phone, stranger, world | 65.1 s s23
where:   top right, the Antioch label; then Rome at 66.09 and 67.03 s
what:    The loaf that travels along the route comes to rest under the words. "ANTIOCH / AD 110" and "AD 155 / ROME" are printed over the loaf and the little houses, so the loaf becomes an unreadable brown patch behind the letters.
picture: shots/s23_a.jpg
  - world (should, high): The loaf that travels along the route comes to rest under the words. "ANTIOCH / AD 110" and "AD 155 / ROME" are printed over the loaf and the little houses, so the loaf becomes an unreadable brown patch behind the letters.
  - stranger (should, high): The travelling loaf ends up behind the words AD 155 and ROME, and behind ANTIOCH AD 110 a moment earlier, so it becomes a brown smudge. Three cities, three dates, a loaf, a ship and the caption all come in about three seconds, too much to read once.
  - phone (should, high): The loaf that travels along the map ends up behind the words: it is covered by 'AD 155' and 'ROME', and at 65.14 by 'ANTIOCH' and 'AD 110'. It reads as a brown smudge behind the letters, and the letters are harder to read.
  - owner (should, high): Group 9, 'Words on screen'. The loaf that travels along the map ends up behind the city names, so ANTIOCH AD 110 and ROME AD 155 are printed over the loaf and the little houses. The moving prop turns into a brown smudge under the letters just when it arrives. ROME also has its year above the name, the other two below.
verdict: FIXED. The loaf no longer floats above the route: it comes down onto the road as it leaves Jerusalem and rests on each town's mark, UNDER the town's name. Looked at 65.8 s and 66.9 s at full size.

### F4 | must | seen by 3: bodies, owner, stranger | 82.3 s s30
where:   chest height, the hands of the bearded man (81.30), the woman (82.27) and the boy (83.23)
what:    The piece of bread sits on the heel of the upper hand, right against the sleeve cuff, while the open palm and fingers beside it are empty. It looks stuck on the wrist and about to slide off, not received in two cupped palms. All three people have the same fault.
picture: shots/s30_a.jpg, shots/s31_a.jpg
  - bodies (must, high): The piece of bread sits on the heel of the upper hand, right against the sleeve cuff, while the open palm and fingers beside it are empty. It looks stuck on the wrist and about to slide off, not received in two cupped palms. All three people have the same fault.
  - owner (must, high): Top 4, 'A prop that reads as something else at phone size'. The linen-wrapped bread is a small white shape with dark bands lying along his hand: it reads as a bandaged hand or wrist. In s32 (86.08 s) it is half hidden under the old woman's palm and reads as her bandaged arm. No bread is seen, so the point of the shot is lost.
  - stranger (nit, medium): The voice says a prayer over bread and a cup, then everyone receives, but only bread is given out and the cup is never passed. A stranger may ask what the cup was for.
verdict: FIXED (the bread), LATER (the cup). The received piece is redrawn as a torn wedge with a crust and a pale torn side, a third bigger, and moved off the heel of the hand toward the palm. The linen is answered in F9. The cup: it is on the table and prayed over, but giving it is not shown; told to the owner under 'not done'.

### F5 | should | seen by 3: bodies, owner, world | 75.4 s s27
where:   right, Justin's hand with the raised page
what:    The hand lies flat on the front of the page with the thumb also in front, so nothing is behind the sheet to hold it. The page hangs in the air as if glued to the palm.
picture: shots/s27_a.jpg
  - bodies (should, high): The hand lies flat on the front of the page with the thumb also in front, so nothing is behind the sheet to hold it. The page hangs in the air as if glued to the palm.
  - world (should, medium): The strap of the case sticks up into the air and ends in nothing. The front scrolls are drawn over the front rim, so their lower ends hang outside the case. The red wax seal sits on the corner of a loose stack of flat pages and holds nothing shut: it reads as a certificate, not a letter of the second century.
  - owner (should, medium): Group 2, 'Does the grip really hold?'. The hand lies flat on top of the sheet with straight fingers and no thumb under it, yet the sheet is lifted in the air with it. At left the front scrolls are drawn over the basket's rim, so they read as stuck on the outside, and the basket's strap is a loose curl joined at one end only.
verdict: LATER. Looked at 75.4 s at full size: the hand lies flat on the sheet, which is meant to lie on the table; the sheet's tilt makes it read as lifted. Not changed in this round (the hand passed both hand reviewers); the case strap and scroll ends are small set dressing. Told to the owner under 'not done'.

### F6 | must | seen by 2: phone, stranger | 19.6 s s07
where:   top centre, grey words I ONLY MEANT A SYMBOL just above Jesus's head
what:    The words he did NOT say float right over his head with no strike-through in the frames I have (19.5, 19.6, 20.5 and 20.57 s). With the sound off this reads as Jesus saying 'I only meant a symbol', the reverse of the point. Peter's 'I UNDERSTAND' at 52.5 s is struck out, so the two are not treated alike.
picture: shots/s07_a.jpg
  - stranger (must, medium): The words he did NOT say float right over his head with no strike-through in the frames I have (19.5, 19.6, 20.5 and 20.57 s). With the sound off this reads as Jesus saying 'I only meant a symbol', the reverse of the point. Peter's 'I UNDERSTAND' at 52.5 s is struck out, so the two are not treated alike.
  - phone (must, medium): Without sound this says the opposite of the story. 'I ONLY MEANT A SYMBOL.' sits over Jesus' head like his own speech, is not crossed out (still plain at 20.57), and there is no caption saying it is what another teacher would say. A muted viewer takes it that Jesus said it.
verdict: FIXED. A line is struck through 'I ONLY MEANT A SYMBOL.' at 20.1 s, right after the voice says 'symbol' and before 'He didn't'. Looked at 20.2 s and 20.5 s.

### F7 | must | seen by 2: bodies, owner | 60.4 s s20
where:   left and right of the table, the young man in red and Peter
what:    Group 3, 'A body ending in a cut edge' / Group 2, 'A body in an unusual position (seated)'. Their robes, and the young man's hand, stop in one straight horizontal line, and below that line there is only wall strip and floor mat, no lap or legs. Beside the table there is nothing to hide them, so they read as cut-out busts. The same cut shows in s19, s21 and s22, during the most important picture of the video.
picture: shots/s20_a.jpg
  - owner (must, high): Group 3, 'A body ending in a cut edge' / Group 2, 'A body in an unusual position (seated)'. Their robes, and the young man's hand, stop in one straight horizontal line, and below that line there is only wall strip and floor mat, no lap or legs. Beside the table there is nothing to hide them, so they read as cut-out busts. The same cut shows in s19, s21 and s22, during the most important picture of the video.
  - bodies (should, high): Both bodies end in one straight horizontal cut at the height of the table's far edge, but they are wider than the table. Beside the table the cut sits over a bare strip and the floor mat, with no lap or legs. They read as cut-out busts. Same in s19_a (57.33) and s22_a (62.13 to 64.00).
verdict: FIXED. In the three close supper shots the table is drawn wider than the frame, so the men beside Him end behind the table's far edge and no bare mat shows beside it. Looked at 60.0 s, 61.5 s and 63.3 s at full size; the loaf hands are untouched.

### F8 | must | seen by 2: bodies, owner | 69.4 s s25
where:   bottom right corner, Ignatius's writing arm
what:    The sleeve stops in a straight cut edge inside the picture (also at 69.5 s in sheet_07.jpg), with bare table beyond it. The arm reads as a loose cardboard tube with no body behind it. By 70.39 s the end is out of frame.
picture: shots/s25_a.jpg
  - bodies (must, high): The sleeve stops in a straight cut edge inside the picture (also at 69.5 s in sheet_07.jpg), with bare table beyond it. The arm reads as a loose cardboard tube with no body behind it. By 70.39 s the end is out of frame.
  - owner (nit, medium): Group 1, 'In a close-up, is any forearm longer than about two hand-lengths?'. The right forearm runs from the wrist to the bottom edge of the frame, about four hands long, in one straight tube. It reads as a pole with a hand on it. The writing arm in s12 (29.87 s) does the same.
verdict: FIXED. Both sleeves now run on past the frame edge (the right one ended in a square cut just inside the bottom right corner). Looked at 69.4 s at full size.

### F9 | must | seen by 2: bodies, stranger | 84.9 s s31
where:   centre, the helper's outstretched hand with the white linen
what:    The striped white bundle covers nearly the whole hand; only a bit of finger shows above and a sliver of palm below. It reads as a bandaged hand or a white glove, not as a hand carrying wrapped bread. At 83.43 and 84.18 it lies across the wrist with the fingers empty beyond it.
picture: shots/s31_a.jpg, shots/s32_a.jpg
  - bodies (must, high): The striped white bundle covers nearly the whole hand; only a bit of finger shows above and a sliver of palm below. It reads as a bandaged hand or a white glove, not as a hand carrying wrapped bread. At 83.43 and 84.18 it lies across the wrist with the fingers empty beyond it.
  - stranger (should, high): The wrapped bread is a small white striped roll lying across his hand. It looks like a bandaged hand, and in the next shot like a bandage on the woman's arm. Nothing in these two shots shows bread, though the line is about bread.
  - bodies (should, medium): The bundle rests on her right cuff and against her clothes, not in the palm below it, which is empty with the thumb hanging down like a sausage. The upper hand lies above the bundle rather than round it, so neither hand is really holding it.
verdict: FIXED. The helper's cloth now shows the end of the bread coming out of it, and the cloth's fold lines are pale instead of black. The old woman now holds the cloth OPEN on her two cupped hands with the piece of bread lying in it, so the line 'not as common bread' has bread in the picture. Looked at 84.0 s, 85.3 s and 86.7 s at full size.

### F10 | should | seen by 2: phone, stranger | 8.1 s s04
where:   top label EARLIER THAT MORNING / CAPERNAUM
what:    The time jumps twice in 8 seconds: the walk-out, THE DAY BEFORE, then EARLIER THAT MORNING. The voice says 'a day earlier he'd fed five thousand, but he told them...', which sounds like he said it at the meal. I had to stop and work out which morning, and that this is the same day as the opening.
picture: shots/s04_a.jpg
  - stranger (should, high): The time jumps twice in 8 seconds: the walk-out, THE DAY BEFORE, then EARLIER THAT MORNING. The voice says 'a day earlier he'd fed five thousand, but he told them...', which sounds like he said it at the meal. I had to stop and work out which morning, and that this is the same day as the opening.
  - phone (should, medium): This label is smaller than the others, and it follows 'THE DAY BEFORE' by four seconds. A muted viewer gets two time jumps close together, and 'earlier' than what is not clear.
verdict: RIGHT. The two labels are the account's own order: the feeding (John 6:1-14) is the day before, and He speaks the next day in Capernaum (John 6:22-59). The recorded voice says 'a day earlier'; without the second label the viewer is left on the hillside. Kept; the jump is named to the owner as a place a stranger slowed down.

### F11 | should | seen by 2: bodies, owner | 28.6 s s11
where:   centre, the mother's hand by the boy
what:    Her hand hangs limp from the wrist just under the boy's chin, thumb down, and rests on nothing. It should lie on his shoulder; as drawn it looks like she is about to take him by the throat or is letting the hand drop. Same at 29.67.
picture: shots/s11_a.jpg
  - bodies (should, high): Her hand hangs limp from the wrist just under the boy's chin, thumb down, and rests on nothing. It should lie on his shoulder; as drawn it looks like she is about to take him by the throat or is letting the hand drop. Same at 29.67.
  - owner (should, medium): Group 2, 'Is a hand that touches a person ON the right spot?'. Her hand ends at the boy's chin and throat, not on his shoulder. It reads as grabbing him by the chin.
verdict: FIXED. Her hand now lies lower and farther round, on the boy's shoulder and upper arm, clear of his chin (a child's head is big, so the shoulder top sits right under the jaw). Looked at 28.6 s and 29.0 s at full size.

### F12 | should | seen by 2: owner, phone | 52.1 s s17
where:   above Peter's head and in the caption band
what:    'I UNDERSTAND.' is on screen twice at once, word for word: as a caption and as a small label. The label is dull grey with a line through it, so it is hard to read and looks like a smudge above his head.
picture: shots/s17_a.jpg
  - phone (should, high): 'I UNDERSTAND.' is on screen twice at once, word for word: as a caption and as a small label. The label is dull grey with a line through it, so it is hard to read and looks like a smudge above his head.
  - owner (should, high): Group 9, 'no label that repeats the caption word'. The struck-out label I UNDERSTAND stands over Peter while the caption also says I, then UNDERSTAND in big yellow. The big yellow word, not struck out, says the opposite of the point.
verdict: RIGHT. Grey struck-out words are this video's one sign for 'what was NOT said' (He did not say 'I only meant a symbol'; Peter did not say 'I understand'; the last one is the word 'symbol' itself). The voice says 'Peter didn't say I understand', so the caption carries the voice and the grey words carry the picture of it. Kept.

### F13 | should | seen by 2: owner, world | 57.3 s s19
where:   upper left and upper right wall, the two lamp shelves
what:    Each lamp has a second pale flame hanging in the air well above it and a pale orange blob under its shelf. They look like doubled or misplaced drawings. The shelves are almost bleached out by the pale yellow-green glow, so they read as floating.
picture: shots/s19_a.jpg
  - world (should, high): Each lamp has a second pale flame hanging in the air well above it and a pale orange blob under its shelf. They look like doubled or misplaced drawings. The shelves are almost bleached out by the pale yellow-green glow, so they read as floating.
  - owner (should, high): Group 3, 'Is anything FLOATING?' / 'Any ghost?'. A second faint flame hangs in empty air well above each lamp, and pale blobs hang under each shelf. The lamps read as doubled or broken. The big yellow-green pools of light behind them are also stronger than the flames.
verdict: LATER. Looked at 57.3 s at full size: the pale shape above each wall lamp is the lamp's own glow drawn by the set, and it is soft. It does read as a second flame when one looks for it. Not changed in this round; told to the owner under 'not done'.

### F14 | should | seen by 2: bodies, owner | 59.7 s s20
where:   centre, Christ's arms
what:    His red sleeves are suddenly short, cut square above the elbow, with bare forearms. One shot earlier at the same table (s19_a, 59.53) and in every other scene they are long with cuffs. The robe changes across the cut and stays short in s21 and s22.
picture: shots/s20_a.jpg, shots/s21_a.jpg
  - bodies (should, high): His red sleeves are suddenly short, cut square above the elbow, with bare forearms. One shot earlier at the same table (s19_a, 59.53) and in every other scene they are long with cuffs. The robe changes across the cut and stays short in s21 and s22.
  - owner (should, high): Group 11, 'Costume line'. In s20 to s22 His red sleeves end above the elbow and the forearms are bare. In the synagogue, and one shot earlier in s19, He wears long red sleeves with a cuff at the wrist. The sleeves change inside the same supper.
verdict: LATER. In the close shots His forearms are bare to the elbow so that the hands that break the loaf can be drawn fully (seven rounds of work went into those hands); the wide shot one cut earlier has long sleeves. It is a costume difference across a cut. Told to the owner under 'not done'.

### F15 | should | seen by 2: owner, phone | 66.1 s s23
where:   whole map
what:    Three place names, three dates and the caption are up together, on a map that is also moving, for about one second before the cut. That is too much to read, and the caption question ('how did the first Christians take those words?') has to compete with it.
picture: shots/s23_a.jpg, shots/s23_b.jpg
  - phone (should, high): Three place names, three dates and the caption are up together, on a map that is also moving, for about one second before the cut. That is too much to read, and the caption question ('how did the first Christians take those words?') has to compete with it.
  - owner (should, medium): Group 9, 'at most two text items besides the caption'. Three city names and three years (six items) are on screen with the caption WORDS?, for about three seconds. A viewer cannot read them and the question together.
verdict: FIXED. A town and its year are now one thing to read, and Jerusalem goes quiet when Rome arrives; the few-words check that failed on this second now passes.

### F16 | should | seen by 2: owner, world | 67.2 s s24
where:   the mast, just left of the right soldier
what:    The thick mast stops with a square cut end in the middle of the inner side wall, above the deck. Nothing holds it: it hangs in front of the planks instead of going down into the ship.
picture: shots/s24_a.jpg
  - world (should, high): The thick mast stops with a square cut end in the middle of the inner side wall, above the deck. Nothing holds it: it hangs in front of the planks instead of going down into the ship.
  - owner (should, high): Group 3, 'Is anything FLOATING?' / Group 7, 'stand on a base'. The mast stops with a flat cut end in front of the plank wall, behind the soldier's shoulder. It does not reach the deck, so the big post hangs in the air.
verdict: FIXED. The mast now runs down past the deck line behind the men (it ended in a cut edge beside the soldier's neck). Looked at 67.2 s and 67.7 s at full size.

### F17 | should | seen by 2: owner, phone | 68.2 s s24
where:   upper left, the label beside the mast
what:    Four lines of small white words on a pale sky, with ropes running through them, while the caption is also changing. The three lower lines are too small and too many to read before the cut.
picture: shots/s24_a.jpg
  - phone (should, high): Four lines of small white words on a pale sky, with ropes running through them, while the caption is also changing. The three lower lines are too small and too many to read before the cut.
  - owner (should, high): Group 9, 'no name shown twice' / 'at most two text items'. The label IGNATIUS with three more small lines stands there while the caption says BISHOP IGNATIUS in two lines: six lines of words in one picture, the name twice.
verdict: FIXED. The year line is gone (the map one second earlier says ANTIOCH, AD 110). Three lines stay: IGNATIUS, A CHURCH LEADER, ARRESTED FOR HIS FAITH: the last one answers why he is in chains.

### F18 | should | seen by 2: owner, world | 72.5 s s26
where:   ceiling (also s30)
what:    The roof beams stop short with ragged, splintered ends hanging in front of the back wall instead of resting on it. They look broken off, and in s30 they hang right over the people's heads.
picture: shots/s26_a.jpg
  - world (should, medium): The roof beams stop short with ragged, splintered ends hanging in front of the back wall instead of resting on it. They look broken off, and in s30 they hang right over the people's heads.
  - owner (should, medium): Group 3, 'terrain or building stopping in a cut' / Group 7, 'finished place'. The roof beams end in rough stumps in mid-air below the ceiling, in front of the wall, and hold nothing up. The label ROME · ABOUT AD 155 is printed across the stumps, which makes it harder to read.
verdict: LATER. Tried in the last round: the beams were lengthened to run into both end walls, and the picture did not change (looked at 73.3 s and 82.3 s at full size): the ends that show are where each beam meets the wall just under the ceiling. It reads as a stump when one looks for it. Left as it is; told to the owner under 'not done'.

### F19 | should | seen by 2: phone, stranger | 75.2 s s26
where:   the group at the table, caption JUSTIN
what:    The voice introduces a Christian named Justin over a room full of people and nobody is picked out as him. In the next shot he is only a hand. I never learned which man Justin is, and the grey-bearded man behind the table looks like the likely one.
picture: shots/s26_b.jpg
  - stranger (should, high): The voice introduces a Christian named Justin over a room full of people and nobody is picked out as him. In the next shot he is only a hand. I never learned which man Justin is, and the grey-bearded man behind the table looks like the likely one.
  - phone (should, medium): The caption names 'A CHRISTIAN NAMED JUSTIN', but nobody in the picture is marked out as Justin. A muted viewer sees four people behind a table and three large backs, and cannot tell who is meant.
verdict: LATER. Justin is shown as the writer's hand on his page with his name over it (75.4 s); no face in the room is marked as his, because the account does not say he led that gathering. A stranger can miss who he is. Known since the clarity round; told to the owner under 'not done'.

### F20 | should | seen by 2: owner, world | 78.1 s s28
where:   the cup on the table (also s29, and all cups, bowls and the jug in s19)
what:    The cup's black outline does not fit it: two thick black bars stand off its left and right sides, with no line at the rim or the base. It looks like a cup in a black bracket. In s29 it is the cup being prayed over, so the eye goes to it.
picture: shots/s28_a.jpg, shots/s29_a.jpg
  - world (should, high): The cup's black outline does not fit it: two thick black bars stand off its left and right sides, with no line at the rim or the base. It looks like a cup in a black bracket. In s29 it is the cup being prayed over, so the eye goes to it.
  - owner (should, high): Group 8, 'Is every object built like the real one?' / Group 3, 'floating'. The clay cup has two thick black slabs beside it that do not touch its sides or its foot, and no line at the bottom. It reads as a cup held in a black clamp or a broken drawing. The cups and bowls on the supper table in s19 have the same loose black pieces.
verdict: FIXED. The cup on the Rome table is turned as a closed form with a rim and wine in it; the two black bars beside it are gone. Looked at 78.3 s and 79.7 s at full size.

### F21 | should | seen by 2: owner, phone | 78.5 s s28
where:   top centre, 'READINGS'
what:    Greyish-white word on a bright cream wall, in a shot of under one second with no caption below. It is the only word for this step and it has very little contrast. 'A PRAYER' in s29 has the same problem.
picture: shots/s28_a.jpg, shots/s29_a.jpg
  - phone (should, high): Greyish-white word on a bright cream wall, in a shot of under one second with no caption below. It is the only word for this step and it has very little contrast. 'A PRAYER' in s29 has the same problem.
  - owner (should, high): Group 9, 'no label that repeats the caption word'. The label says A PRAYER while the caption says A PRAYER, both on screen together.
verdict: RIGHT. READINGS, A PRAYER, EVERYONE RECEIVES and CARRIED TO THOSE WHO COULD NOT COME are one series: the four steps of the Sunday gathering in Justin's order, each in the same place so the eye learns where to look. Looked at 78.5 s and 79.7 s at phone size: white with a dark edge on the cream wall, readable. Kept.

### F22 | should | seen by 2: phone, stranger | 83.4 s s31
where:   centre, the bearded man on the stairs; caption and top label
what:    The caption says JUSTIN exactly while a new bearded man fills the picture, so a stranger takes this man for Justin. The top label then says CARRIED TO THOSE WHO COULD NOT COME, which the voice never says, while the voice talks about how they receive it. Two different messages at once, and the picture does not show Justin writing.
picture: shots/s31_a.jpg
  - stranger (should, high): The caption says JUSTIN exactly while a new bearded man fills the picture, so a stranger takes this man for Justin. The top label then says CARRIED TO THOSE WHO COULD NOT COME, which the voice never says, while the voice talks about how they receive it. Two different messages at once, and the picture does not show Justin writing.
  - phone (nit, medium): White words run from a cream wall across the door frame into the dark doorway and rest on the man's hair at 84.93. The left half of 'CARRIED TO THOSE WHO COULD NOT COME' is weak, and it tells a different fact from the caption 'RECEIVE IT' at the same moment.
verdict: LATER. The voice says 'Justin wrote that...' while the helper climbs the stair; the helper is not Justin and the label above him says what he is doing. The recorded voice cannot move. Told to the owner with F19.

### F23 | should | seen by 2: phone, stranger | 91.8 s s33
where:   top centre, 'SYMBOL.'
what:    The word the whole sentence waits for is shown in small dull grey on a dark wall, with no caption. It is far weaker than the ordinary words before it ('OUT', 'WALKING'), so the payoff is easy to miss on a phone.
picture: shots/s33_b.jpg
  - phone (should, high): The word the whole sentence waits for is shown in small dull grey on a dark wall, with no caption. It is far weaker than the ordinary words before it ('OUT', 'WALKING'), so the payoff is easy to miss on a phone.
  - stranger (should, medium): The key word of the whole ending is shown small, grey and dim on a dark wall, and there is no big caption of it at 91.5 or 91.8 s. The most important word is one of the weakest on screen, and with sound off it reads as a label for Jesus.
verdict: FIXED. 'SYMBOL.' is now half as big again (88 against 60) and stands clear above His head. Looked at 91.5 s at full size.

### F24 | should | seen by 2: stranger, world | 93.3 s s35
where:   whole frame
what:    At 92.5 s Jesus stands alone in an empty room, then at 93.3 s the crowd is suddenly back, with the loaf that was on the floor now in the man's hand again. On the last words HE MEANT IT, two big backs cover much of him. It works as a loop but on a first watch it looks like the crowd came back.
picture: shots/s35_a.jpg
  - stranger (should, medium): At 92.5 s Jesus stands alone in an empty room, then at 93.3 s the crowd is suddenly back, with the loaf that was on the floor now in the man's hand again. On the last words HE MEANT IT, two big backs cover much of him. It works as a loop but on a first watch it looks like the crowd came back.
  - world (should, medium): The hall is empty and the bread lies on the floor until 93.1 s. At the cut the crowd is back and the man holds the bread in his hand again, with no cause shown, while the voice says "He meant it". It joins to the first frame, but on first viewing the people who left have reappeared.
verdict: RIGHT. It is the loop: the last words 'He meant it' run straight into frame 0, where the crowd walks out and the bread falls. The channel's ending rule asks for exactly this (no held picture, the end runs into the start). Told to the owner as a thing a stranger noticed.

### F25 | nit | seen by 2: owner, phone | 71.3 s s25
where:   top label and the letter
what:    Group 9, 'repeated words'. 'The flesh of our Saviour' is on screen twice at once, as a label and being written on the sheet, while the voice says it too. With the source line that is four rows of words above the page.
picture: shots/s25_a.jpg, shots/s25_b.jpg
  - owner (nit, medium): Group 9, 'repeated words'. 'The flesh of our Saviour' is on screen twice at once, as a label and being written on the sheet, while the voice says it too. With the source line that is four rows of words above the page.
  - phone (nit, medium): 'The flesh of our Saviour' is shown twice at once, as a title and in handwriting on the page. Two more small lines, 'IGNATIUS / TO THE SMYRNAEANS 7', mean nothing to most viewers and pull the eye from the quote.
verdict: RIGHT. The pen writes the very words the card quotes: the page is the proof and the card is the readable copy of it (old handwriting alone would be hard to read on a phone). Kept.

### F26 | must | seen by 1: world | 59.7 s s20
where:   both long sides of the table (also s21 and s22, 61.2 to 64.0 s)
what:    In s19 people sit all along both sides of the table (knees and robes in green, blue, grey, purple). One cut later both side mats are bare and only three people are at the supper. A viewer would think the other guests have vanished.
picture: shots/s20_a.jpg
verdict: FIXED, with a limit. The bare mats are gone (F7). The close shots still hold only Him and the two beside Him: they are close shots of the head of the table, and the guests of the wide shot are outside the frame. Told to the owner.

### F27 | should | seen by 1: stranger | 0.0 s s01
where:   whole frame, the two big men in front and the crowd behind
what:    We are told the crowd WALKED OUT on Jesus, but we see backs moving away from us, toward and past Jesus, who faces us. At frame 0 no exit can be made out behind him, so for the first second it can look like people walking up to him or gathering round him, the opposite of the line. The bright opening only becomes clear at about 2.5 s.
picture: open_1.jpg
verdict: 

### F28 | should | seen by 1: owner | 0.1 s s01
where:   top, 0.10 s: WHY? over the right man's head, LEAVE beside the bald head
what:    Top 2, 'Words on a face or head'. The question lies across the back of the dark-haired man's head and touches the bald man's head in the first half second. The same overlap returns at 94.10 s in s35.
picture: shots/s01_a.jpg
verdict: 

### F29 | should | seen by 1: bodies | 1.0 s s01
where:   just right of centre, under Christ's left cuff
what:    A brown hand belonging to a man hidden behind Him hangs directly out from under His red sleeve, beside His own open hand. It reads as a second hand on the same arm. Also at 1.25, 1.50 and 2.40 (s01_a).
picture: open_2.jpg
verdict: 

### F30 | should | seen by 1: world | 1.2 s s01
where:   floor, lower half (also s02, s06, s07, s09)
what:    The patches of daylight on the floor have torn, wobbly edges and break into small loose scraps that change as people walk. They read as spilled liquid or torn paper on the stone, not as sun from a door.
picture: shots/s01_a.jpg
verdict: 

### F31 | should | seen by 1: phone | 4.1 s s03
where:   whole hillside, and the caption at the lower middle
what:    Very crowded: hundreds of tiny people and no one to look at. The only standing figure, the boy, is very small and sits right above the caption, and the caption covers the faces of two seated men. Jesus, who the line says fed them, cannot be found.
picture: shots/s03_a.jpg
verdict: 

### F32 | should | seen by 1: bodies | 12.6 s s05
where:   centre left, the brown-robed man's near arm
what:    The upper arm hangs down and the hand grows straight out of the elbow, with the cuff drawn as a small square patch on the sleeve. There is no forearm. It looks like a stump with a hand pinned on; it comes back at 16.57 (s05_b).
picture: shots/s05_a.jpg
  - bodies (should, high): The upper arm hangs down and the hand grows straight out of the elbow, with the cuff drawn as a small square patch on the sleeve. There is no forearm. It looks like a stump with a hand pinned on; it comes back at 16.57 (s05_b).
  - bodies (should, high): The shoulder of the reaching arm is painted on top of the beard, its outline breaks off and the brown smears into the beard. The arm seems to grow out of the beard instead of from a shoulder behind it.
verdict: 

### F33 | should | seen by 1: stranger | 16.8 s s06
where:   centre, Jesus with folded hands, 16.8 to 21.7 s
what:    For about five seconds Jesus stands in the same pose with folded hands while the voice describes what ANY OTHER teacher would have done. No other teacher and no backing down is shown; it is a person standing with words over him, and the energy drops here.
picture: shots/s06_a.jpg
verdict: 

### F34 | should | seen by 1: owner | 17.6 s s06
where:   Jesus' hands at His waist
what:    Group 14, 'Hanging or clasped at the waist in more than one shot is a fault'. The same clasped hands and the same front-on stance fill s06, s07 and s08 (16.8 to 21.6 s), s14 (45 to 47 s), and s33 and s34 (87.2 to 93.1 s). The build-up to the answer is a still figure with nothing to do.
picture: shots/s06_a.jpg
verdict: 

### F35 | should | seen by 1: phone | 19.6 s s07
where:   top centre, 'I ONLY MEANT A SYMBOL.'
what:    The key line of the video is among the weakest words on screen: small dull grey letters on a dark grey wall, with no caption under it. In sheet_02 (19.5s) it is hard to read, while every other caption is bold white and yellow.
picture: shots/s07_a.jpg
verdict: 

### F36 | should | seen by 1: bodies | 22.2 s s09
where:   the raised arms of the brown-robed man and the man in the headcloth
what:    With the forearm lifted, the shoulder and upper arm shrink to a round ball that sticks out behind the body, and the forearm starts from it. It reads as a knob or a wing stub, not a bent arm.
picture: shots/s09_a.jpg
verdict: 

### F37 | should | seen by 1: phone | 22.7 s s10
where:   upper half, the verse card
what:    The card holds five lines plus the reference. The added note 'SON OF MAN = HIS NAME FOR HIMSELF' is tiny grey text that cannot be read in sheet_03, and the card's top right corner reaches under the top icons.
picture: shots/s10_a.jpg
verdict: 

### F38 | should | seen by 1: world | 27.6 s s11
where:   the floor, lower half (also s05, s13, s15, s18)
what:    The floor carries two patterns at once: large many-sided flagstones and, over them, short loose grey dashes that follow no joint. The dashes look like scratches on the picture. Other shots of this hall (s01, s06, s33) show neat rectangular slabs, so the floor changes between shots.
picture: shots/s11_a.jpg
verdict: 

### F39 | should | seen by 1: stranger | 27.6 s s11
where:   centre, the boy, the woman and the old man who stands up
what:    The hardest line in the talk, YOU HAVE NO LIFE IN YOU, plays over a boy, a woman and an old man we have not met. I could not tell who they are, what the hand on the boy means, or whether they are staying or leaving.
picture: shots/s11_a.jpg
verdict: 

### F40 | should | seen by 1: world | 29.9 s s12
where:   left margin of the sheet (all of s12)
what:    Red verse numbers 53, 54, 56, 57, 58 stand on the sheet while a first-century hand writes it. Verse numbers came some 1,500 years later. They help the viewer, but here they look like part of what he wrote.
picture: shots/s12_a.jpg
verdict: 

### F41 | should | seen by 1: stranger | 33.4 s s12
where:   the whole page, 30 to 39 s
what:    About nine seconds of a page of Greek capitals. The big EAT and CHEW rescue it, but for a stranger this is the slowest stretch, and nobody is seen eating, chewing or reacting. Why a rougher word matters is left for the viewer to work out.
picture: shots/s12_b.jpg
verdict: 

### F42 | should | seen by 1: phone | 35.7 s s12
where:   lower middle, 'THE ROUGH WORD'
what:    The small line 'THE ROUGH WORD' stands alone in an empty part of the page before the big word 'CHEW' arrives (it is there at 36.92). Around 35.5s there is no caption at all, so a muted viewer has Greek letters and no meaning.
picture: shots/s12_b.jpg
verdict: 

### F43 | should | seen by 1: bodies | 43.9 s s13
where:   left of Christ, the man in maroon and the man in white
what:    The maroon man's face runs straight into the back of the white-robed man's head, hiding his eyes and nose. It looks as if he is pressing his face into the other man's head.
picture: shots/s13_b.jpg
verdict: 

### F44 | should | seen by 1: world | 47.3 s s15
where:   left and centre, the seated men
what:    Eleven men are packed into two straight rows of heads, one row exactly above the other, with Peter standing at the end. It is a team photo. The back row has no visible bodies or seat, and the rest of the hall is empty.
picture: shots/s15_a.jpg
verdict: 

### F45 | should | seen by 1: bodies | 48.1 s s15
where:   back row of the twelve
what:    The back row is buried behind the front heads: four men show only eyes and forehead, and the fifth (between the grey-haired man and the standing one) only a brow line and hair. They read as a pile of heads, and the twelve are hard to count.
picture: shots/s15_a.jpg
verdict: 

### F46 | should | seen by 1: world | 51.2 s s17
where:   wall and benches on both sides of Peter
what:    Hard-edged dark shapes stand on the wall left and right of Peter, and the bench steps break into light and dark blocks like a checkerboard. Nothing in the picture explains them as shadows; they read as dark bottles or missing pieces of wall, and pull the eye from his face.
picture: shots/s17_a.jpg
verdict: 

### F47 | should | seen by 1: bodies | 55.2 s s18
where:   both men
what:    The clothes change with the turned view. Peter had two full blue sleeves at 55.03 (s17_b) and now has a short yellow oversleeve on one arm and a khaki patch behind the shoulder. Christ has a blue half cape over one arm that His front view never has (also s13_a against s13_b).
picture: shots/s18_a.jpg
verdict: 

### F48 | should | seen by 1: world | 57.3 s s19
where:   along both sides of the table
what:    The green, blue, grey and purple rounded shapes on the mats are the folded legs of people hidden behind the big front heads. With no body visible above them they read as cushions or loose lumps.
picture: shots/s19_a.jpg
verdict: 

### F49 | should | seen by 1: phone | 58.4 s s19
where:   centre, Jesus at the far end of the table
what:    The main person is small and dim while two dark backs of heads, each much bigger than he is, fill both sides. In sheet_06 the eye goes to the black hair on the right and not to Jesus.
picture: shots/s19_a.jpg
verdict: 

### F50 | should | seen by 1: world | 59.7 s s20
where:   back wall and table, against s19
what:    The same room changes at the cut. In s19 the back wall is bright yellow with two glowing lamps; in s20 it is dull brown-olive. The large two-handled jug on the left of the table is gone, and the empty orange cups have become pale cups full of wine.
picture: shots/s20_a.jpg
verdict: 

### F51 | should | seen by 1: phone | 61.2 s s21
where:   whole frame
what:    Brown on brown: a tan loaf, brown table, tan wall and dulled faces. The loaf stands out only by its ink line, and outdoors on a phone this would look murky. The same goes for s20 and s22.
picture: shots/s21_a.jpg
verdict: 

### F52 | should | seen by 1: phone | 61.9 s s21
where:   centre, the loaf above the caption
what:    The caption 'HE SAID' covers the bottom edge of the loaf just as the crack runs down it. The break, which is the event of the shot, runs into the words.
picture: shots/s21_a.jpg
verdict: 

### F53 | should | seen by 1: owner | 62.1 s s22
where:   left, the beardless young man in red (also Peter, right)
what:    Top 1, 'a smile that should not be there'. The young man has a small upturned smile in every supper picture (s19 to s22), including while Jesus breaks the bread and says 'This is my body'. Peter's mouth also curls up. It looks like a pleasant dinner, not a grave moment.
picture: shots/s22_a.jpg
verdict: 

### F54 | should | seen by 1: world | 67.0 s s23
where:   the blue sea and the line from Antioch to Rome
what:    The Mediterranean is a closed rounded lake, and Rome sits on one unbroken mass of land with Antioch, joined by a land route. There is no Italy and no coast to recognise. Anyone who knows the map will see that it is wrong.
picture: shots/s23_b.jpg
verdict: 

### F55 | should | seen by 1: stranger | 67.2 s s24
where:   centre, Ignatius between two soldiers; also the chain in shots/s25_b.jpg
what:    A bishop sits chained between two armed soldiers on a ship and neither the voice nor a label says why. It is the most striking picture in this part and it raises a question (why is he a prisoner?) that is never answered, so it pulls attention off the line about the bread.
picture: shots/s24_a.jpg
verdict: 

### F56 | should | seen by 1: bodies | 67.2 s s24
where:   centre, Ignatius's arms on the rail
what:    Both sleeves hang as straight tubes ending in a flat edge on the desk, and the hands come out of their inner sides. On the pen arm the white cuff floats behind the fist and the shackle is a small grey bar lying on the hand, not a ring round the wrist. The arms look boxy and the hands not joined to them.
picture: shots/s24_a.jpg
verdict: 

### F57 | should | seen by 1: bodies | 73.4 s s26
where:   behind the table, the girl
what:    The table edge cuts exactly under her mouth and hides her chin, neck and shoulders, so her head seems to be lying on the table next to the loaf. Same through 75.20 (s26_b).
picture: shots/s26_a.jpg
verdict: 

### F58 | should | seen by 1: phone | 73.4 s s26
where:   top centre, 'ROME . ABOUT AD 155 / A SUNDAY'
what:    The label crosses dark beams on its first line and a cream wall on its second, and the letters are greyish. The lower line, white on cream, is held only by its thin outline and is weak in sheet_08.
picture: shots/s26_a.jpg
verdict: 

### F59 | should | seen by 1: owner | 73.4 s s26
where:   centre, the two men on each side of the old man
what:    Group 4, 'Do any two men share a face?' / Group 15, 'same hairline AND the same beard outline'. The two men have the same hair, beard, belted white tunic and hanging arms, mirrored left and right; only the stripe colour differs. The two soldiers in s24 also look like one man at two sizes.
picture: shots/s26_a.jpg
verdict: 

### F60 | should | seen by 1: phone | 76.2 s s27
where:   top centre, 'WRITING TO THE EMPEROR'
what:    Small off-white letters on a pale wall. This line is the only thing that tells a muted viewer what the letter is, and it is among the hardest to read in sheet_08.
picture: shots/s27_a.jpg
verdict: 

### F61 | should | seen by 1: bodies | 78.1 s s28
where:   right, both hands of the reader on the scroll rods
what:    The two fists have no wrist, cuff or forearm: they sit on the rods as separate lumps while each sleeve ends in a point lower down, with a black corner sticking out behind the hand. The fingers run together and the two hands are mirror copies, so they read as mittens stuck on.
picture: shots/s28_a.jpg
verdict: 

### F62 | should | seen by 1: world | 81.3 s s30
where:   the bread in the bearded man's hands, and in the others' hands later in the shot
what:    The piece of bread is a small gold oval with a thick black ring and a shiny pale centre. On a phone it reads as a coin, a ring or a jewel. This is the shot where everyone receives the bread, so it must be plain.
picture: shots/s30_a.jpg
verdict: 

### F63 | should | seen by 1: bodies | 81.5 s s30
where:   lower right, the arm that gives the bread (81.5 and 82.5 s)
what:    The upper arm is a separate round-ended tube laid over the forearm, with a full outline across the elbow. It reads as a jointed puppet or robot arm. It also reaches at hip height, well below the hands waiting to receive.
picture: sheet_09.jpg
verdict: 

### F64 | should | seen by 1: phone | 81.5 s s30
where:   lower right, the hand giving out the bread (also at 82.5s)
what:    The action the line is about, bread being handed to each person, happens at the lower right. The hand and wrist are under the app's buttons, the sleeve is under the title area, and the piece of bread is tiny. On a phone the giving is mostly covered.
picture: sheet_09.jpg
verdict: 

### F65 | should | seen by 1: owner | 84.9 s s31
where:   top, over the deacon's head
what:    Top 2, 'no caption, label or card on a head'. As he climbs, WHO COULD NOT COME sits on the top of his head and touches the old woman's headcloth. In s22 (62.13 s) the verse card also covers the top of the young man's head.
picture: shots/s31_a.jpg
verdict: 

### F66 | should | seen by 1: world | 85.1 s s32
where:   the stair wall in front of the doorway, against s31
what:    The stair wall has moved. In s31 it levels off to the left of the door and runs flat across the whole doorway; in s32 the slope cuts across the open doorway and levels off only at its middle. In s32 the woman stands behind the slope, where the stairs would be.
picture: shots/s32_a.jpg
verdict: 

### F67 | should | seen by 1: owner | 88.4 s s33
where:   bottom, right edge of Jesus' robe
what:    Top 4 / Group 9, 'What else could this be?'. The bread is half hidden behind the hem, so a brown stub with a pale end sticks out from under His robe. It reads as a wooden leg or a log coming out of the robe. It stays there the whole shot (87.2 to 91.8 s).
picture: shots/s33_a.jpg
verdict: 

### F68 | should | seen by 1: owner | 89.5 s s33
where:   whole picture, 87.23 to 91.80 s
what:    Group 10, 'Any shot unchanged for over 3.5 s?'. For about 4.6 s, right before the payoff, nothing changes except the caption, the eyes and one small grey word at the end. The line is about a crowd walking out, and no crowd is in the picture.
picture: shots/s33_a.jpg
verdict: 

### F69 | should | seen by 1: bodies | 93.3 s s35
where:   centre, Christ's clasped hands and the leaving man's hand
what:    The big foreground hand covers half of Christ's clasped hands and touches the rest, at the same angle. For a moment it looks as if the man is holding or pulling His hand.
picture: shots/s35_a.jpg
verdict: 

### F70 | nit | seen by 1: world | 12.6 s s05
where:   the high windows, right side (also s11 and s15)
what:    One window shows a strip of strong bright blue while the others are flat dark grey, in the same wall and at the same hour. The grey ones read as shut or painted on, and the blue strip as a stray piece of colour.
picture: shots/s05_a.jpg
verdict: 

### F71 | nit | seen by 1: bodies | 14.6 s s05
where:   right, forehead of the grey-bearded man in the headcloth
what:    A small loose black mark floats on his brow at the left, apart from the eyebrow. It reads as a mole or a speck of dirt. Same on the man at the right in s04_b.
picture: shots/s05_a.jpg
verdict: 

### F72 | nit | seen by 1: bodies | 27.6 s s11
where:   left, the old bald man's feet
what:    Seated at 27.57 he wears strapped open sandals; standing one second later at 28.62 he has plain closed shoes.
picture: shots/s11_a.jpg
verdict: 

### F73 | nit | seen by 1: world | 38.1 s s12
where:   the whole sheet, against 36.92 s
what:    The writing on the sheet is replaced by four other lines while the same sheet, table and resting hand stay put. No page is turned and nothing is written, so the text simply swaps.
picture: shots/s12_c.jpg
verdict: 

### F74 | nit | seen by 1: stranger | 39.5 s s13
where:   Jesus's near shoulder and arm; the same at 55.23 s in shots/s18_a.jpg
what:    When he turns sideways he suddenly has a blue short sleeve over that arm. Facing us, in the same scene at 42.8 s, both arms are all red. It looks like a different garment from one shot to the next. Peter's near shoulder does the same: blue at 54.5 s, yellow at 55.2 s.
picture: shots/s13_a.jpg
verdict: 

### F75 | nit | seen by 1: phone | 55.2 s s18
where:   verse card, first word
what:    'Lord,' stays pale grey for the whole shot while every other word is lit, because it was said in the shot before. To a muted viewer the line looks as if it starts at 'to whom'.
picture: shots/s18_a.jpg
verdict: 

### F76 | nit | seen by 1: bodies | 57.3 s s19
where:   right, between Peter and the dark-haired man in front
what:    A slice of another disciple's face, one eyebrow and a bumpy profile with no visible eye, sticks out from behind the big dark head and overlaps Peter. It reads as part of the front man's head or as a lump.
picture: shots/s19_a.jpg
verdict: 

### F77 | nit | seen by 1: bodies | 60.4 s s20
where:   right, the left side of Peter's beard
what:    The edge of the beard juts out in a hooked spike beside the cheek with a gap between it and the face, as if the beard were a loose piece hung on. Same in s21_a and s22_a.
picture: shots/s20_a.jpg
verdict: 

### F78 | nit | seen by 1: phone | 69.2 s s24
where:   caption band
what:    The caption breaks into two big lines, 'BISHOP / IGNATIUS', and repeats the name already shown in the label at upper left. It is the only caption seen here that drops to a second line, so it jumps.
picture: shots/s24_a.jpg
verdict: 

### F79 | nit | seen by 1: world | 69.4 s s25
where:   ink pot, top right corner of the letter, against s24
what:    In s24 the ink pot stands on the bare board with a coil of rope beside it. In s25 the pot overlaps the corner of the letter, drawn from the side although we look down on the table, and the rope is gone.
picture: shots/s25_a.jpg
verdict: 

### F80 | nit | seen by 1: bodies | 79.1 s s29
where:   left edge, the girl's hair
what:    Her braid is a square-topped brown block that does not join the hair above it; a gap and an outline separate them. It looks like a piece of wood behind her cheek. Also visible beside her mouth in s26_a.
picture: shots/s29_a.jpg
verdict: 

### F81 | nit | seen by 1: world | 83.4 s s31
where:   bottom centre, the potted plant; left, the window
what:    The straight-sided pot with a thick rim looks like a modern garden-shop flowerpot, and the window behind the man looks like a modern grid of panes or a bricked-up hole. I may be wrong about the period.
picture: shots/s31_a.jpg
verdict: 
