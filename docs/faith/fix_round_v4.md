# Faith video: fix round to draft 4 (the owner's notes on draft 2, 2026-12-27 evening)

The owner watched draft 2 on his phone and sent the note in `docs/faith/note_v4.txt` (read it, it is short). Draft 3
(`out/faith/faith_v3.mp4`, 2772 frames, 30 fps, 1080x1920) is the state you start from. Four helpers work at the same
time, each on its own files. The main session redraws Luther's pen hand (`src/faith/FaithQuillHand.tsx`) itself.

His standing words, which bind every helper:
- "make sure all hands, fingers and orientation of hand along with fingers are correct and relaistically oriented. you
  should have this down by now"
- "what ever you do never make body parts look mechanical or like they are dummy or puppet legs and arms"
- "you need to think more when editing my videos" · "ask yourself if everything is consistent"
- the main subject "completely in frame" · "keep the angle ... minimal enhancements" (change the drawing, not the framing,
  unless your task says to restage)
- a pointing finger must clearly be the index finger · on a hanging hand "his thumb should be facing his body"
- "Make sure no obvious mistakes like that are happening. Make sure there aren't any weird glitches throughout the video"

## Rules for every helper

1. Edit ONLY the files your task names. Never a shared engine or rig file, never anything under `.claude/`, never
   `CLAUDE.md`, never another group's file. If you need a change elsewhere, say so in your report.
2. No commits, no git commands that change anything. No full render and no splice: the main session joins the video.
   You make stills and short clips only, into `out/faith/<your letter>/v4/`.
3. PC mechanics: every Bash command starts with `cd "C:/Users/user/OneDrive/Documents/Desktop/ApostolicFaith3D"`.
   Python is `python` with `PYTHONUTF8=1`. Stills and clips: `GL=angle node out/sin/tools/shoot.mjs <jobs.json>`
   (stills `[{comp,out,frame}]`, clips `[{comp,out,frames:[a,b]}]`); it takes the render lock `out/.render_lock` itself
   and waits its turn. Never remove a lock that is not yours. Put many stills in ONE job file (one bundle, about 2
   minutes) instead of many small jobs: four helpers share the one lock. Run it in the background if it may pass 2
   minutes. Your test composition is `Faith<letter>` (`FaithA` ... `FaithD`) or the whole video `Faith`; frames are the
   video's own frame numbers.
4. Source files are CRLF or LF: keep each file's own line ending. `npx tsc --noEmit` must stay clean for `src/faith`.
5. Never `Math.random()`, never linear motion for a living thing. Hard cuts. No halo, ring or disc behind any head.
6. Skin never changes colour between a person's face and hands, or between shots (brightness may change, hue may not).
7. Mouths: the narrator speaks the whole video. Every mouth is closed and still, except John Chrysostom's during his own
   quoted words (67.7 to 70.6 s).
8. Phone-safe: words between x 90 and 990; top words start at y 260 or lower; nothing to read right of x 870 below y 640;
   nothing important below y 1490; the caption band y 1190 to 1382 belongs to the captions (keep hands, faces and key
   props out of it where you can); capitals 60 px or more; at most the caption plus two other texts at one moment.
9. Words the viewer must read are plain English in easy letters.
10. HANDS. Read `.claude/skills/real-hands/SKILL.md` before you touch a hand. For every hand you draw or pose, say to
    yourself: which hand is it (left or right), where is the thumb (on the body side when the arm hangs; on the upper
    side when the palm faces sideways), are there four fingers and a thumb in the right order and length (middle
    longest, little shortest), does the wrist continue the forearm, does the hand TOUCH what it holds, is it the same
    skin as the face. Then open a full-size crop (not a montage tile) and check it. Then make a short clip of the motion
    and step through it: faults like a third hand or an arm drawn twice show only in motion (lesson of this build:
    `armsBehind` together with `turned` draws an arm twice).
11. THE SWEEP. After your fixes, shoot a still every 10 frames through ALL of your group's frames, lay them out in
    contact sheets you can read (6 to 8 tiles a row at 360 px wide or more), and go through every sheet looking for:
    a limb through a thing or a body, a missing or extra hand, hair or clothes that jump between frames, a head or prop
    that pops, something floating, a foot off the ground, a face or hand cut by the frame edge, text cut off, a caption
    area covered, a flicker. Fix what you find. List what you fixed and what you chose to leave, with the reason.
12. Report back (final message, plain text): what each numbered task became; the files you changed; the EXACT frame
    ranges that now need a re-render; any change of event timing that the sound mix must follow (a door shutting on
    another frame, a new action that needs a sound); paths of 4 to 8 proof stills at full size; what is still not right.
    Be honest: a fault named is better than a fault hidden.

## Helper A: the street, the 1522 page, the slips (frames 285–569, 1078–1273, 1489–1565)
Files: `src/faith/FaithShotsA.tsx`, `src/faith/FaithStreet.tsx`, and the `Reader` in `src/faith/FaithCast.tsx` (only the
Reader: Luther, the hungry man, the householder and Chrysostom there are not yours). New hand drawings go in a NEW file
`src/faith/FaithReaderHands.tsx`; do not edit `FaithHand.tsx`. Test comp `FaithA`.

A1. **The reader on the street, 9.5 to 11.9 s (frames 285–356).** The owner: "fix the woman's hair a bit at 11 seconds
    and make sure the clothes are fitting properly and that it looks realistically on her and make sure it's realistic
    or accurate in the way she is holding the Bible." What is wrong now (see `out/faith/V4/rl.jpg`, left half):
    - Hair: the ponytail is drawn as a thick dark stripe that crosses her cheek and jaw and runs down to the book, like
      a strap; there is a dark smudge on her jaw on the other side. Wanted: hair that sits on the skull with a clean
      parting; the ponytail goes BEHIND her neck and shoulder (a little of it may show behind the far shoulder); nothing
      dark crosses the face; a few soft strands at the temple are fine.
    - Clothes: the sweater's left sleeve is a hard zig-zag and there is a triangle flap at her right side. Wanted: a
      sweater that fits a body: round shoulders, upper arms hanging, elbows bent, forearms coming in to the book, a
      ribbed cuff at each wrist, a soft fold at the inner elbow, a hem at the hip. No corners that cloth cannot make.
    - The Bible: the hands are two small dark lumps under the spine, darker than her face. Wanted: the way a person
      really holds an open book to read standing up: the book lies on both open palms and the fingers of each hand wrap
      under the covers, or one hand under the spine and the other holding the page edge; each THUMB lies on top, on the
      lower margin of its page, pointing up the page; fingertips show under the far edge of the cover. Hands in
      proportion to her head and the book (a hand is about as long as her face from chin to brow), same skin as her face.
      The book is a small Bible: about 1.3 hands wide when open, with thickness, tilted toward her eyes.
    - Mouth closed. Eyes down on the page. Keep the framing, the street and the passers-by as they are.
A2. **The reader in every other shot of yours and from behind** (she also stands in the hillside crowd, shot 26, frames
    2253–2381, comp `FaithD`: her hair from behind has dark jagged bits over the shoulders). Make her hair right from
    behind: one clean shape, the plait hanging down the middle of the back, no fringe of dark teeth. Helper D owns the
    rest of that shot; you own only the `Reader` component. Check her sleeves and hands in shots 12+13, 14 and 17 too.
A3. **Paul's Greek, 36.0 to 39.5 s (frames 1078–1188).** The owner: "I feel the part about the Greek of Paul and the
    word alone not being there needs to be clearer to understand". Draft 3 is already clearer than what he saw
    (`out/faith/V4/greek.jpg`). Still to do:
    - the red NO "ALONE" mark must land while the voice says "doesn't have it" (36.7 to 37.3 s), not after;
    - make the comparison readable in one look: Luther's card says ALONE THROUGH FAITH; Paul's card says BY FAITH and
      then an empty slot. Tie them: when the mark lands, the word ALONE in Luther's card pulses once and a thin line or
      arrow drops from it to the empty slot, so the eye is led from the added word to the place where Paul has nothing;
    - Paul's card: the hero row is JUSTIFIED BY FAITH + the slot, in the largest letters; "apart from works of the law"
      may be smaller; the small Greek above the English stays (it is the proof) but must not be cut off;
    - PAUL'S GREEK capitals 60 px or more; remove "PUBLIC DOMAIN, WIKIMEDIA COMMONS" from the picture (it goes in the
      description) so there is less to read; keep "LUTHER'S NEW TESTAMENT, 1522";
    - on "and Luther said so himself" (37.8 to 39.3 s) the ring on the old page pulses once; nothing else new appears.
A4. The sweep (rule 11) over all your frames; every hand in shots 5, 12+13, 14 and 17 by rule 10.

## Helper B: Luther's room and desk (frames 569–1078, 2128–2253, 2462–2628)
Files: `src/faith/FaithShotsB.tsx`, `src/faith/FaithLutherRoom.tsx`. NOT `FaithQuillHand.tsx` and not the props of
`<QuillHand .../>` (the main session is redrawing that hand right now; ignore how the pen hand looks). Test comp `FaithB`.

B1. **Luther standing, 25.2 to 28.2 s (shot 9, about frames 756–846).** The owner: "fix Luther's hand at 28 seconds I
    feel it's not resting in the right position it should be." Now (`out/faith/V4/rl.jpg`, right half): seen in
    profile, his arm is too short and bends to a fist at his belly; it rests on nothing. Keep the shot, the angle and
    the tall shadow on the wall. New pose, for a man who "was never sure he'd done enough to be right with God": head a
    little bowed, eyes down; the near arm at true length (the hand of a hanging arm reaches mid-thigh): upper arm down
    from the shoulder, elbow a little behind the waist, forearm forward, the hand resting on the top edge of the desk or
    lectern in front of him, fingers over the edge and the thumb on the near side, wrist in line with the forearm. If
    the furniture is too far for that, move it or him a little, or let the arm hang at his side with loosely curled
    fingers and the thumb toward his body. The far arm must not appear as a second lump. The wall shadow must show the
    same pose.
B2. **Colour.** The video is 67 % orange-brown; the limit is 60 %. The room in shots 8 and 9 is already winter blue-grey.
    Bring the desk close-ups (shots 10, 11 and 25: the pointing hand on the book, the quill writing ALONE, the later
    quill shot) into the same cold winter daylight: the paper stays cream and easy to read, the wood goes darker and
    cooler (grey-brown, not orange), a cool light falls from the window side, one small warm candle accent is allowed.
    Skin keeps its hue (rule 6). Report the before and after look in two stills.
B3. Every hand of Luther in shots 7, 8, 9, 10 (the pointing hand: clearly the index finger), 28 and 29 by rule 10.
B4. The sweep (rule 11) over all your frames.

## Helper C: the door in the rain (frames 1565–1928, 2381–2462, 2628–2740)
Files: `src/faith/FaithDoor.tsx`, `src/faith/FaithDoorHands.tsx`, `src/faith/FaithShotsC.tsx`. Test comp `FaithC`.

C1. **"You wish him well and shut the door", 55.9 to 58.0 s (about frames 1677–1740).** The owner: "When the hungry man
    knocks and the other man closes it on him you can still see the man. I feel you need to have it accurately show the
    door closing then obviously you can't see the man anymore just like how it would look realistically if you shut the
    door on someone." Now (`out/faith/V4/doorc.jpg`): the house is cut open, so we see the street on the left and the
    room on the right at once, and the man stays in view after the door shuts. Rebuild this shot as a true view from
    INSIDE the room:
    - the camera stands in the warm room and looks at the doorway; the wall is solid on both sides of the opening; night
      and rain are seen only through the open doorway;
    - the hungry man stands outside on the step, whole inside the opening (head to feet if the frame allows, at least
      head to knees), wet, lit by the room's light on his front;
    - the householder stands inside, to one side of the doorway, seen from three-quarter back or side so his face still
      reads; on "wish him well" (56.0 to 56.9 s) his near hand pats the man's shoulder (the shoulder, clear of the
      beard), then the same hand takes the door's edge and swings it shut on "shut the door" (57.0 to 57.5 s);
    - the door is a real plank door on hinges on ONE side: while open we see it at an angle (narrow), as it shuts it
      sweeps across the opening and covers the man bit by bit, from the hinge side's far edge inward, until at about
      57.5 s nothing of him or of the night is left: only planks, the frame, the latch. No gap, nothing seen through or
      beside it;
    - after the shut: the hand leaves the door; the lamp and the table with the flatbreads are in the picture (the food
      he did not share), kept clear of the caption band;
    - the next shot (58.1 s, "What good is that?") is the man alone in the rain before the shut door: keep it, and check
      it is the SAME door (planks, colour, hinge side mirrored correctly, the line of light under it).
    Report the frame on which the door meets the frame, for the sound.
C2. The owner also asks: "does this part need elaboration?" Give your honest view in the report after you have watched
    52.2 to 63.9 s as a clip: can a stranger tell who knocks, who answers, that the one inside has food and warmth, and
    that he gives nothing? If one thing is unclear, fix that one thing (for example the bread and the lamp must be seen
    before the door shuts). Do not add shots or change shot lengths.
C3. Rain shots: the striped puddle reflection becomes a soft broken reflection; feet stay out of the caption band where
    the framing allows without changing the angle.
C4. Every hand in your shots by rule 10 (the knocking fist, the cupped begging hand, the hand on the chest, the hand
    with the bread in shot 27, the householder's hands), and the sweep (rule 11) over all your frames.

## Helper D: the gift, the church, the hillside (frames 1273–1489, 1928–2128, 2253–2381)
Files: `src/faith/FaithShotsD.tsx`, `src/faith/FaithChurch.tsx`, `src/faith/FaithHill.tsx`, `src/faith/FaithPalms.tsx`,
`src/faith/faith_phones_D.json`. NOT `FaithCast.tsx` (helper A redraws the reader's hair from behind there; Chrysostom's
FACE stays as it is: thin, balding, sparse short beard; if his arms are drawn in FaithCast, override the pose from your
own files or say what you need). Test comp `FaithD`.

D1. **The gift and the good works, 42.5 to 49.5 s (shots 15 and 16, frames 1273–1489).** The owner: "do you think there
    can be something added or changed from 44 seconds onward to 50 seconds? I want to make sure this is all clear for
    the viewer". The voice: "Paul's point is that nobody earns God's gift. In his very next line, he says, 'God made us
    for good works.'" Now (`out/faith/V4/mid.jpg`): a tied bundle drops into open palms, then a cut to a basket of bread
    held out to other hands. Nothing says what the bundle is, and nothing joins the two pictures. Make it ONE action
    that a child can follow:
    - shot 15: the palms are open and EMPTY first (they did not earn it); the bundle comes down in the gold light from
      above and settles in them (weight: the hands dip and come back); on "God's gift" (44.5 to 45.3 s) the cloth falls
      open and there are loaves of bread in it, warm and bright;
    - plain words on screen from about 43.7 s: `A GIFT. NOT EARNED.` with the small reference `EPHESIANS 2:8-9`;
    - shot 16: the SAME hands, the SAME open cloth and loaves (no basket from nowhere): now they hold it out, and other
      hands come in from the side and each takes a loaf (different skin tones, one small child's hand; real hands by
      rule 10); plain words from 47.6 s: `MADE FOR GOOD WORKS` with the small reference `EPHESIANS 2:10`;
    - the words obey rule 8 and never sit on the hands or the bread; the background stays the blue-teal dawn with gold
      rays from above (no figure in the light).
    Report the frames of: the bundle landing, the cloth opening, each loaf taken (for the sound).
D2. **John Chrysostom's hands, 64.3 to 71.0 s (shots 23 and 24).** The owner: "Make sure Chrysostom's hand is accurately
    gestured. I feel his hand is hanging back too much and not how it should be but up a bit or aligned a bit more with
    the angle of his arm." Now (`out/faith/V4/chrys.jpg`): the forearm sticks out sideways and low, and the hand bends
    back at the wrist; the other hand hangs over the lectern's edge like a hook. New, the same in the wide shot and the
    close shot: a preacher's open hand: upper arm a little away from the body, elbow bent, forearm raised 30 to 40
    degrees above level toward the people, the hand a straight continuation of the forearm (wrist bend 10 degrees at
    most), palm up and open toward the listeners, fingers together and lightly curved, the thumb apart on the upper
    side, the hand at chest height and whole in frame. The other hand rests flat on the open book or on the lectern's
    top, fingers forward, thumb toward his body. He is a holy figure: dignified, no punch-in, whip, shake, tilt or high
    angle; his mouth moves only from 67.7 to 70.6 s.
D3. **The hillside, 75.5 to 79.3 s (shot 26, frames 2253–2381).** The owner: "Make sure at 1:19 all people's hair looks
    accurate and no glitching or body parts glitching through things and make sure no beards on any women from behind".
    Now (`out/faith/V4/c_hill.jpg`): several heads seen from behind end in a zig-zag hem that reads as a beard seen from
    the back (the grey long-haired elder with the child, the person in the orange top on the left, others further back);
    shoulders have puffy bumps; the child's head is lost under the elder's arm. Fix, person by person, for everyone in
    the front three rows: decide who it is (man or woman, age, which age of history: this crowd is every nation and
    century) and make the back of the head match: no beard shape is ever drawn in a back view; a man: short hair with a
    clean nape, neck and ears showing; a woman: long hair, a bun, a plait or a head covering with a smooth hem; old
    people: grey or white, thinner. Sleeves join the shoulders cleanly. The child has a clear small head of its own, the
    elder's hand lies on the child's far shoulder with four fingers and the thumb on the correct side. Nobody's body
    passes through a neighbour (rows drawn back to front); feet stand on the grass; nobody is cut in half by the frame
    edge without need. The reader's own hair from behind is helper A's (do not draw over it). Keep the framing and the
    light from above; no figure in the sky.
D4. Every hand in your shots by rule 10, and the sweep (rule 11) over all your frames.
