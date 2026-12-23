## Nicholas v2: the owner's frame notes (2026-12-22)
Owner, after watching v1: the bag "not holding ... correctly", the arm "doesnt look right while wiping his face", "whats in
front of father at 0:26? ... very unclear", the fall's background "doesnt look as good ... compared to when he was running",
"teddy bear arms and legs", crying hands "flipped", "more feel and realism to the three daughters and the room", arms
"glitching through ... the window frame", the bow "a bit boxed", "smooth out the lines on the legs that are shown running",
then "make it with shoes if he has shoes like make it consistent in all videos ... ask yourself if everything is consistent
with what is happening", and "keep the angle of the scene of the 3 daughters sleeping the same ... because i like the angle".

- **A BODY THAT FOLDS IS ITS OWN DRAWING, FROM THE SIDE.** This rig's "side view" is the front drawing turned: a bow, a
  prostration or a crawl comes out as a box that tips. `src/nicholas/NicholasBow.tsx` is a side-view figure drawn for the one
  action: hips back onto the heels, a back that ROUNDS, hands that reach the ground first, elbows that bend back toward the
  knees, the brow resting ON the ground. Two rules inside it: a wrist target is pulled inside the arm's reach (`inReach`: the
  first try drew a forearm twice its length), and the head is clamped at the ground. Check such a drawing on a pose sheet in
  the browser (`npx tsx <sheet>.tsx` writes plain SVG; seconds a look, not minutes) before it goes near the video.
- **THE SAME FOR LEGS IN A CLOSE SHOT** (`src/nicholas/NicholasRun.tsx`): one leg is ONE smooth limb from the hip under the
  robe to the ankle (the knee a curve in it, the calf a swell), and the foot's angle comes from the SHIN plus what an ankle
  can do. A foot on the ground turns about its TOES or its HEEL, so it never dips into the ground. v1 had a straight tube
  with a square top, a second outlined shape for the foot, toes that lay back along the shin, and a foot 34 cm long on a
  90 cm leg (27 is right). Frame the shot so BOTH feet are whole at the widest point of the stride, and then check where
  that wider camera now stands (it was behind the field wall: the lower half of the frame was a dark band). Dust kicked up
  by a foot is small, dull and low: three pale ellipses read as white discs.
- **SHOES: DECIDE FROM THE CONTEXT AND THE PERIOD, THEN THE SAME IN EVERY DRAWING OF THE PERSON.** The father's feet were
  skin-coloured ovals in the rig and bare feet in the close run. He sat up dressed to catch the giver and the lane is stone,
  so he wears shoes; the period shoe is a low, soft, one-piece closed leather shoe with one tie at the ankle (closed leather
  shoes are found in the Roman East of the 200s; confidence B: from memory, not from a source opened this session). ONE
  colour (`look.feet`) feeds the rig's standing shoes, the seated toes, the side-view bow, the kneeling soles and the close
  running legs (`RunLook.shoe`). Write the footwear on the person's card. A person drawn by three different drawings in one
  video is the place where what they wear drifts.
- **WHEN THE OWNER LIKES AN ANGLE, KEEP THE CAMERA AND CHANGE ONLY WHAT IS DRAWN IN IT.** I had replaced the daughters'
  pan with a new high cut-in and filled the corner with a chest and a basket. He asked for the same angle with minimal
  changes: the v1 camera and pan are back, with bedding, a cloth veil on its peg, lamp light on the mat and three pairs of
  sandals. "Enhance" means the drawing, not the framing, unless he says the framing.
- **SMALL THINGS BUILT FROM BOXES READ AS BLOCKS.** Three-box sandals looked like wooden bricks. A small flat thing on the
  floor is DRAWN flat on the floor through the shot's camera (`FloorSandals` in NicholasArt.tsx: project its outline points
  with `scr`), so it has a real outline and turns with a pan.
- **MEASURE THE THING BEFORE CHOOSING THE FRAME.** I planned the side view for a man "about a metre" long. The bowed man is
  1.37 m from crown to toes (read off a still), so his feet were out of the frame and the plain wall I had chosen was too
  short. Read real sizes off a still, then project the wall's parts and the people through the camera with numbers
  (`out/<video>/proj.ts`: world points to picture pixels) BEFORE rendering.
- **A WALL IS A MAP: KNOW WHERE ITS WINDOW, DOOR, SILL AND LINTEL END.** A long lens square to a wall shows the wall as a
  flat drawing: whatever is at a head's place on the wall is behind that head. Things I added for realism (a sill board, a
  lintel, a bench, a jug) then came into frame as slivers or as lines through a head: the bench was moved, the sill and
  lintel shortened. When the plain stretch is too short for both people, choose WHAT comes into frame (the door behind his
  feet), never let chance choose (a window behind the saint's head).
- **WALL DRESSING THAT READS AS A FAULT COMES OUT.** Pale plaster patches were pale boxes behind a head; small timber
  boards cast jagged shadow smudges (`shadow={false}` on lintels, sills, posts); the 5 cm of wall between a folded shutter
  and the opening showed the plaster's worn edge as a zigzag band (a window frame has side jambs: two posts cover it); a
  moonlit 3D jar cut by the frame's edge was a pale ghost. Look at every wall at full size once.
- **A HOUSE DOOR OPENS INWARD, AND THE SAME WAY IN EVERY SHOT.** Swung out into the lane the leaf was a black slab beside
  whoever stood near it, and it stood open one way in one shot and another way in the next. One constant in the set.
- **THE LIGHT IN A DOORWAY IS THE LIGHT OF THE ROOM WE JUST SAW.** To get rid of the black doorway I lit it bright orange,
  one cut after a blue moonlit room with no lamp in sight: a different house. One constant for the whole night (`N3`: a lamp
  burning low deep in the room, a dim amber doorway, a faint light on the stones) is used by every shot from the door
  flying open to the last line.
- **TWO SHOTS OF THE SAME SIZE FROM THE SAME SIDE ARE A JUMP CUT.** The bow (side view) could not be followed by a second
  side view of the lift: the lift is over Nicholas's shoulder on the father's face (the reverse of the hood shot), which
  also brings back the deep lane the owner liked in the run.
- **OVER A SHOULDER, BOTH EYES OF THE FACE WE LOOK AT ARE CLEAR.** The father's ear hid one of Nicholas's eyes for the
  whole hood shot in v1 and nobody saw it. Project the near head's edge and the far face's eye with numbers; 14 cm fixed it.
- **A HAND ON SOMEONE ELSE, FROM A BACK VIEW:** solve the back figure's hand onto the other person's arm in the PICTURE each
  frame (the other person's own transform gives the point), pull it inside the arm's reach, let the nearer figure be drawn
  last so the fingers lie over the arm, keep the contact above the caption band, and make sure there IS an arm to hold: a
  wide beard is drawn over resting arms, so the hand seemed to take the beard's edge and the hidden shoulder's top line
  showed as a hook. `beardOverArms={false}` on that figure for that shot.
- **GETTING UP FROM A KNEEL SKEWS THE ROBE.** The action has its own hem follow-through, on top of the cloth lag that
  `fabric` scales: for a frame or two the skirt's lower half slid out to one side as a square panel. `fabric={0}` and
  `hem: 0` from `poseAdd` while he rises.
- **HOLDING A BAG:** a small heavy bag is carried IN two cupped palms held together, the bag drawn AFTER the hands (it sits
  on them), its neck above the fingers; never two fists beside it or a hand through it.
- **ARMS ON A SILL:** the shoulders must be well above the sill (15 cm here) or the arms have nowhere to go but through the
  frame: body clipped to the opening, the arms drawn in a second clip that reaches below the sill, forearms on the board,
  hands hanging over it.
- **HANDS AT A CRYING FACE** show the BACKS of the hands (palms to the face), fingers up; an eye is wiped with the back of
  a loose fist, the elbow given by hand (`elbows`), the other hand doing something else.
- **WHAT IS THAT?** If the owner cannot tell what a shape is (blanketed sleepers in front of the watching father), take it
  out. The watch is the father alone.
- **A TOY IS DRAWN AS ITS KIND:** a teddy bear has round ears, stubby arms and legs with paw pads, a muzzle, a stitched
  mouth, bead eyes. A lump with a face is not a bear.
- **WORKING NOTES:** the still tool's bundle is a snapshot: do not edit scene files until its first still is written;
  frame numbers go to the sheet script without leading zeros ("0895" is read as octal); a scripted edit that asserts
  before it writes leaves a file untouched when one pattern is wrong, so check which files it had already written.
- **THE LAST PASS: THREE "ONE-FRAME SNAPS" AND TWO CHECKS THAT WERE WRONG.** The master check failed on two rows; each was
  opened, not listed.
  1. THE CRYING HANDS JUMPED, AND MY FIRST GUESS WAS WRONG. I guessed the rig was swapping its hand drawing as the camera
     pushed in, pinned the detail level, rendered, and the check named the same two moments again. Only then did I crop the
     face from each frame and read the rig's own record (`out/qa/<Comp>_probe.json`, part `handr`): the wrist's `flex` went
     from +54 to -45 between two samples. A hand given by `point` is solved by a search, and two answers cost the same (a
     fist low on the cheek, or the open hand over the eye); the 2-unit breath of the hands tipped it. FIX: give the right
     answer's own numbers (`flex`, `dev`) beside `point` so there is one answer for the whole shot. RULE: when a check names
     a frame, look at THAT frame at full size and read the recorded numbers BEFORE choosing a cause.
  1b. THE GRIEF FACE'S MOUTH FLICKERS. Its mouth sits exactly on the rig's open-mouth line (open 3; drawn open above 3) and
     the trembling lip adds up to 0.7, so the mouth flips between a closed line and a dark open shape every few frames.
     It is in the shared acting file (not changed here: a finished video would change). In a shot where the mouth is the
     only feature in view, use the cue at strength 0.8 (`[-1, 'grief', 0.8]`) and give the head's bow back by hand; a man
     sobbing into his hands has his eyes shut (`eyesClosed={1}`).
  1c. A KEY WORD THAT SLAMS IN IS STILL A WORD WHILE IT SETTLES. The motion check excused a word on the frame it appears,
     not five frames later while it shrinks back from its overshoot (3.27 s was reported as a body snap). The check now
     reads each word's recorded box and excuses a word that is still growing, shrinking or travelling.
  2. A THING THAT SWINGS STARTS FROM REST. The cap's bobble was kicked with a cosine: it stood at its full swing on the
     kick's own frame (8 degrees in one frame on a nod). Right for a body that stops dead; wrong for a nod. A nod uses a
     sine that grows from zero (`capSwingSoft`).
  3. TWO HANDS UNDER A BAG ARE NOT "CLASPED HANDS". The shot draws the purse itself, so the rig's record said the hands
     held nothing and the acting check read the choir pose. The shot now tells the rig (`hold: {l: <g />, r: <g />}`) and
     the check no longer counts hands that hold a thing (`tools/qa_acting.py`, one new self-test).
  4. THE AUDIO ROW FAILED ON THE VIDEO'S OWN MUSIC. `qa_all.py` ran the audio check without `SCORE=1`, so the story score
     was read as a sustained tone. It now passes `SCORE=1` when the video has a score (docs/<video>/score_prompt.txt).
  Before trusting "it also failed last time", compare the two logs line by line (`comm` on the sorted TO-FIX lists).
