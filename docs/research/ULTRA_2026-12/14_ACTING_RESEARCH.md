# 14 — Acting research: story poses and one hero moment per video

Date: 2026-12-19. Research only. No code, no renders.

This file gives numbers and rules for task T14: a library of story poses and transitions, each with a silhouette test and a holy variant, plus a recipe for one "hero moment" per video.
It is written for the storybook rig: 400 rig units = 1 m, 30 frames a second, head about 280 units wide on 188-unit shoulders, arms 98 + 92 units, rest hands near [±104, −218], feet at y 0, head centre at y −545.

## How to read the labels

Every number has one of three labels.

- **[M] MEASURED** = it comes from a study. The link is next to it.
- **[C] CRAFT RULE** = it comes from a named animator, book or teaching studio. The link is next to it.
- **[E] ESTIMATE** = my own reasoning. I say why. Treat it as a starting value and adjust by eye.

Two extra tags:

- **(nr)** = not re-checked. The page could not be opened today (paywall, 403, dead host), so the number is quoted from memory of the source or from a second-hand quote. Check it before you publish it as a fact.
- **(ss)** = search summary only. A search engine showed the claim with the link, but the page itself was not opened.

In the pose cards (section 4), any number with no tag is **[E]**: my estimate built from the measured facts quoted in that card or in sections 2 and 3.

Frame counts are at 30 fps. One frame = 33 ms.

## Honest limits

- **Could not open:** Wallbott 1998's percentage table, Coulson 2004's joint-angle table, Whitaker and Halas "Timing for Animation", Richard Williams "The Animator's Survival Kit", Ed Hooks' book itself, several Animation Mentor pages (403). Where I use them, the tag says so.
- **No source found at all** for: a numeric "minimum gap" for silhouettes, a numeric twinning threshold, an "eyes lead the head by N frames" rule from a named animator, overshoot percentages, the Landis and Hunt startle posture, measured kneeling-down times, chest-beating, shoulder shake rate in sobbing. Those are [E], with the reasoning shown.
- **Good measured data exists** for: startle latencies, eye–head–trunk order in a look-back, pointing time, backward-fall time, supine-to-stand time, jump height, pride and shame displays, embarrassment timing, emotion speed in gait, how long a body needs to be seen for its emotion to be read, and the weight of a cross-beam.
- The rig is drawn from the front with a head wider than the shoulders. Several real postures (deep bow, profile kneel, prostration) need the `yaw` turnaround or a side staging. Each card says so.

## Rig landmarks used below

[E] These come from the numbers in the task brief. The shoulder height is my inference (rest hand at y −218, arm length 190, so the joint sits near y −405). Check them against `Person.tsx` before coding.

| Landmark | Rig position | Note |
|---|---|---|
| Shoulder joints | about [±94, −405] | half of the 188 shoulder width |
| Head edge (widest) | x = ±140 at about y −545 | the head is WIDER than the shoulders by 46 units each side |
| Head top / chin | about y −700 / y −390 | assumes a head about 310 tall |
| Full arm reach | 190 from the shoulder | 98 + 92 |
| Furthest a hand can go sideways | x ≈ ±284 at shoulder height | 94 + 190 |
| Furthest a hand can go beside the head centre | x ≈ ±222 at y −545 | so only about 80 units of clear air beside the head |
| Rest hand | [±104, −218] | only 10 units outside the shoulder line, so it TOUCHES the body shape |

Two things follow from this table and matter in every pose:

1. **The rest pose has no negative space.** Arms hanging at ±104 merge with a 188-wide body. Any pose that must read needs at least one arm clearly away from the body.
2. **A raised hand must clear the HEAD, not the shoulder.** A hand lifted straight up from the shoulder (x ≈ 94 to 130) sits in front of or behind the big head and vanishes in the black-fill test. To read, it must be at |x| ≥ about 165.

---

# 1. Staging and silhouette

## 1a. What the professionals say

- **Staging** is "the presentation of an idea so it is completely and unmistakably clear". [C] Thomas and Johnston, quoted in [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf) and in [Wikipedia: Twelve basic principles](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation).
- **One idea at a time.** "It is important, when staging an action, that only one idea be seen by the audience at a time." The animator is saying "Look at this, now look at this, and now look at this." In a still scene the eye goes to what moves; in a busy scene the eye goes to what is still. [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf)
- **Why silhouette.** Early Disney characters were solid black, so "a hand in front of a chest would simply disappear." The animators learned that it is always better to show an action in silhouette. [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf)
- **Stage to the side.** In Luxo Jr. all action was staged side-on because the same action facing the camera "would be confusing". [C] Same source. For this rig: an action that happens in the depth axis (bowing, reaching toward the camera, washing feet) must be turned to three-quarter or profile, or it will not read.
- **The test.** "If you can not read the pose of a character in silhouette it is not a strong pose" and it should probably be changed. [C] [Michael B. Comet, 1999](https://users.cs.northwestern.edu/~animation/slides/12PrinciplesAnimations/CharacterAnimation_PrinciplesandPractice.txt) (then a rigger at Blue Sky Studios).
- **How to do it by hand.** Draw the character, then "fully color it in with a black marker. When blocked out, you will be able to see what's working." The trip-up to avoid: "actions take place in front of the character's body. These actions might get lost in the overall silhouette or cause odd shapes." [C] [Walt Disney Family Museum, Silhouette handout](https://www.waltdisney.org/sites/default/files/2020-05/T%26T_Silhouette-final2.pdf)
- **Three-quarter view helps.** It "allows you to see differences on both sides of the body that would not be seen with a forward facing stance." [C] Same handout. This is a direct argument for using `yaw` on story poses.
- **Push the pose.** Exaggerate the gesture "sometimes even more than what would feel natural in real life", because in silhouette there is no face to help. [C] Same handout.
- **The stranger test.** Send the black shape to someone with no context and ask one question: what is the character doing? Any hesitation means the pose needs work. If it fails at distance, push the exaggeration about 20 % and test again. [C] [anim.works, Mastering your silhouette](https://anim.works/?p=28648)
- **Four keys.** Block an action with four key poses, each of which reads in black with no explanation. For an attack these are: extreme anticipation, point of no return, impact, follow-through. An action should read in under a second. [C] Same source.
- **Zoom-out check.** Fill with one flat colour, hide inner lines, zoom out until the figure is small. Look for "merge points" where a hand, forearm or head runs into the body. This takes about 20 seconds. [C] [Cursa, Readable poses](https://cursa.app/en/page/character-animation-starter-kit-readable-poses-silhouettes-and-line-of-action)

## 1b. Negative space

- Gaps between limbs and torso should be intentional. Vary them: "one big, one medium, one small", not all the same size. [C] [Cursa](https://cursa.app/en/page/character-animation-starter-kit-readable-poses-silhouettes-and-line-of-action)
- "Avoid twinning in your negative space." Two equal gaps, one each side, read as a stiff symmetrical figure. [C] [AnimSchool student notes, Silhouettes](https://twinsandtangents.blogspot.com/2012/04/class-1-week-5-silhouettes.html)
- A bent limb should show both its upper and lower part, even slightly, or it looks like a stump. Two joints (two elbows) should never sit on top of each other, or nobody can tell which hand belongs to which arm. [C] Same source.
- Pull a held object away from the body "just enough to see some negative space" between the chest and the crook of the elbow. [C] (ss) [Animation Mentor newsletter](https://newsletters.animationmentor.com/newsletter/0407/feature_geek.html)

**No source gives a number for the gap.** Here is a usable one, with the reasoning.

| Rule | Value | Why |
|---|---|---|
| Minimum gap on screen | 12 px in the 1080-wide frame | [E] A phone shows 1080 px across about 68 mm, so 12 px is about 0.76 mm. At 30 cm that is about 9 arc-minutes, nine times the 1 arc-minute limit of sharp sight. It also survives video compression and a soft outline. Below about 6 px a gap closes up. |
| Minimum gap on the body | 0.12 × body width, so about 24 rig units | [E] 188-wide shoulders × 0.12 ≈ 23. This keeps the same look at every zoom. |
| Use whichever is larger | max(24 units × scale, 12 px) | [E] In a wide shot the pixel rule wins; in a close shot the body rule wins. |
| The MAIN gap of a story pose | at least 0.3 × body width, about 56 units | [E] "One big, one medium, one small." The big gap is the one that tells the story. |
| Gap area | the open area inside the arm loop should be at least 1.5 × the hand's area | [E] A long thin slit reads as a line, not as a space. |

## 1c. Line of action

- Start every pose with one main line, "a single clear curve or angle through the body", run from the supporting foot through the torso to the reaching hand. Relaxed poses use C-curves and gentle S-curves; tense poses use straighter segments and sharper corners. [C] [Cursa](https://cursa.app/en/page/character-animation-starter-kit-readable-poses-silhouettes-and-line-of-action)
- Trunk bending or stretching is the single strongest cue observers use to tell positive from negative emotion (de Meijer 1989). [M] quoted in [Kleinsmith and Bianchi-Berthouze survey](https://romisatriawahono.net/lecture/rm/survey/computer%20vision/Kleinsmith%20-%20Affective%20Body%20Expression%20Perception%20-%202014.pdf). So the line of action is not decoration. It carries the feeling.
- [E] Checkable version for this rig: take four points (mid-feet, pelvis, chest, head centre). A story pose should bend that chain by at least 6° somewhere. A neutral stance is under 3°. Holy figures are capped at about 8° (the existing spine cap), ordinary people can go to 20° to 25°, a collapse further.
- [E] The line must point at the story. In a reach, a point or a recoil, extend the line of action: does it pass within about 60 units of the thing reached for, or directly away from the thing feared? If not, re-pose.

## 1d. Twinning

- "Twins" are poses "where both arms and both legs are in the same position, doing the same thing. This gives the pose a stiff, wooden, unappealing quality." One side of a face should never mirror the other either. [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf); the term is from Thomas and Johnston, [Wikipedia summary](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation).
- Twinning is also a TIMING fault: every part starting and stopping on the same frame. Feet should land "a few frames apart". [C] [Comet 1999](https://users.cs.northwestern.edu/~animation/slides/12PrinciplesAnimations/CharacterAnimation_PrinciplesandPractice.txt). In Pixar's first short, two feet left "about one or two frames apart". [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf)
- Break a twin by shifting a hip, moving a foot or tilting the shoulders. [C] [anim.works](https://anim.works/?p=28648)

**No source gives degrees or units.** Usable thresholds:

| Check | Twin if... | Why |
|---|---|---|
| Hands | mirrored hand positions differ by less than 30 units in height AND less than 30 units in distance from the centre line | [E] 30 units is 7.5 cm, about 15 % of the arm. Under that the eye reads "the same". |
| Elbows | the two elbow bend angles differ by less than 15° | [E] |
| Shoulders and hips | both lines level within 2° | [E] A weight shift tilts the hips 3° to 6°; anything flatter reads as a statue. |
| Timing | both hands arrive within 1 frame of each other | [C] offsets of 1 to 2 frames (Lasseter), "a few frames" (Comet). Use 2 to 4 frames. |

**Allowed twins.** Some poses are symmetrical on purpose and must not be "fixed":

- The orans prayer, a blessing over a crowd, the father's open arms, arms raised in praise. Elated joy itself is shown by a "symmetrical, repetitive up-down arm action" in 70 % of actor portrayals. [M] [Dael, Mortillaro and Scherer 2012](https://access.archive-ouverte.unige.ch/access/metadata/e987783d-7e91-4be9-a800-044b9693388e/download)
- For these, keep the pose symmetrical and break the twin somewhere quieter: a head tilt of 3° to 5°, weight on one leg, or a 2 to 3 frame offset between the hands. [E]

## 1e. Tangents

- Tangents are edges that touch or nearly touch. Fix them by "overlapping decisively or separating with space". The usual traps: hand against torso, elbow against waist, foot against the ground line, head against shoulder. [C] [Cursa](https://cursa.app/en/page/character-animation-starter-kit-readable-poses-silhouettes-and-line-of-action)
- [E] Checkable version: two outlines that are not meant to touch must either overlap by at least 16 units or be at least 16 units apart (and at least 8 px on screen). The band from 0 to 8 units is forbidden. The rig's rest hand (10 units outside the shoulder line) is inside that band, which is one reason the rest pose looks weak.
- [E] Also check tangents with the SET: a hand that just touches a column edge, a head whose top just touches a horizon line, a staff that runs exactly along a door frame.

## 1f. Where the hands must be

| Situation | Rule | Label |
|---|---|---|
| The hand tells the story (points, blesses, offers, shields) | Hand centre outside the body-plus-head silhouette by at least the hand's half width plus 16 units | [E] from "a hand in front of a chest would simply disappear", [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf) |
| Raised hand | at \|x\| ≥ 165 so it clears the 280-wide head | [E] rig geometry |
| The hand must be in front of the body (hand on heart, beating the breast, prayer hands, tearing a garment) | It fails the black-fill test by nature. Pass it another way: (1) turn the figure 30° to 45° so the elbow breaks the outline, (2) make sure the ELBOW shows as a clear point outside the body, (3) check skin against robe for a brightness difference of at least 35 (the project's focal-contrast rule), (4) keep the outline on the hand | [E]; "even a slight elbow can show that a hidden arm is still there" [C] [AnimSchool notes](https://twinsandtangents.blogspot.com/2012/04/class-1-week-5-silhouettes.html) |
| Hand touches the torso edge | Move it clearly in front (overlap) or clearly away (gap) | [C] [Cursa](https://cursa.app/en/page/character-animation-starter-kit-readable-poses-silhouettes-and-line-of-action) |
| Two characters touch | Keep a visible gap between the two BODIES even when the arms join; the joined arms are the only bridge | [E] same reasoning as merge points |

## 1g. Reading a pose in under a second at phone size

- People can name the emotion of a body after seeing it for only 250 ms (8 frames). [M] [Martinez et al. 2016](https://pubmed.ncbi.nlm.nih.gov/25964985/) (abstract)
- Recognition from a good static whole-body pose is very high when people get 4 seconds: sadness 97.8 %, fear 93.9 %, anger 93.6 %, happiness 85.4 %. [M] [de Gelder and Van den Stock 2011, BEAST set](https://pmc.ncbi.nlm.nih.gov/articles/PMC3152787)
- Even with the head removed, agreement stays near 79 %. [M] [Lopez et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5432628). So the body alone can carry it, which matters because holy faces stay calm.
- Emotion is carried mostly by the upper body. Changing the posture can change which emotion is read; changing only the speed changes how strong it looks. [M] [Normoyle et al. 2013](https://people.cs.rutgers.edu/~mk1353/pdfs/2013-sap-emotion-perception.pdf)
- [E] What makes a pose read fast on a phone: one idea; one big gap; a bent line of action; the story hand outside the outline; no tangents; a figure at least 500 px tall for a body pose (under that, use the whole silhouette, not the fingers); the pose held long enough (section 2c).

---

# 2. Timing and spacing for acting

## 2a. Speed gives the meaning

The same two head poses mean different things with different numbers of in-betweens. [C] Thomas and Johnston's list, reprinted in [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf). The film-frame counts are the original (24 fps); the 30 fps column is my conversion [E].

| In-betweens | Reads as | About, at 30 fps |
|---|---|---|
| 0 | hit by a tremendous force | 1 frame |
| 1 | hit by a brick | 2 to 3 |
| 2 | a nervous tic, a twitch | 4 |
| 3 | dodging a brick | 5 |
| 4 | a crisp order: "Move it!" | 6 |
| 5 | friendlier: "Over here." | 7 to 8 |
| 6 | sees something he has always wanted | 9 |
| 7 | tries to get a better look | 10 |
| 8 | searches a shelf | 11 |
| 9 | appraises, considers thoughtfully | 12 to 13 |
| 10 | stretches a sore muscle | 14 |

A second version of the same idea: a head turn over 60 frames reads as a neck stretch, over 30 frames as "no", over 5 frames as being hit. [C] [Comet 1999](https://users.cs.northwestern.edu/~animation/slides/12PrinciplesAnimations/CharacterAnimation_PrinciplesandPractice.txt)

**Rule for holy figures [E]:** never under 7 frames for any head or hand move (the "crisp order" row and faster read as violence or comedy). Their range is rows 5 to 10 and slower.

## 2b. Anticipation

- An action has three parts: the preparation, the action, the termination. Anticipation is the preparation. It also catches the eye and tells the audience what is coming. [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf)
- **The faster the action, the more anticipation it needs.** If the audience is not prepared for a very fast action "they may miss it completely; the anticipation must be made larger or the action slower." In a slow action "the anticipation is often minimized and the meaning carried in the action proper." Example: a zip-off that is only 3 or 4 frames long works because the anticipation before it is long. [C] Same source.
- **A heavy object needs a bigger anticipation**: bending far down before a lift helps the momentum and shows the weight. [C] Same source.
- "A longer period of anticipation is needed for faster actions." [C] [Comet 1999](https://users.cs.northwestern.edu/~animation/slides/12PrinciplesAnimations/CharacterAnimation_PrinciplesandPractice.txt)
- Even one frame of anticipation is "felt" though not seen. Anything under 4 frames does not read as a separate pose (attributed to Richard Williams, second-hand). [C] (nr) [Animator Island, Always anticipate](https://www.animatorisland.com/?p=4041)
- **The body does this for real.** Before a person raises an arm, the leg and trunk muscles fire 50 to 100 ms earlier (2 to 3 frames) to keep balance. [M] (ss) Belen'kii 1967 via [Bouisset and Do review](https://pmc.ncbi.nlm.nih.gov/articles/PMC3377909). Before a known impact the first muscle activity comes 154 ms early (5 frames), with a slower shift from about 404 ms (12 frames). [M] [Krishnan et al. 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3732002)
- A whole jump, from the first dip to leaving the ground, takes 0.75 to 0.81 s (22 to 24 frames); the dip is 25 to 31 cm. [M] [McMahon et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5969005)

**Anticipation table [E]**, built from the rules and measurements above. "Size" is how far the leading part travels.

| Action size | Example | Anticipation length | Anticipation size (against the action) |
|---|---|---|---|
| Tiny (under 40 units) | glance, small nod, finger lift | 0 to 2 frames, felt only | 3 to 5 % |
| Small (40 to 120 units) | hand to chest, head turn, palm-up beat | 3 to 5 frames | 8 to 12 % |
| Medium (120 to 250 units) | point, raise a hand, step back, turn to look | 5 to 8 frames | 10 to 15 % |
| Large (whole body) | kneel, lift a child, embrace, throw | 8 to 14 frames | 15 to 20 % |
| Heavy or fast-and-important | tear a garment, cast a net, lift a beam, the hero move | 12 to 24 frames | 20 to 30 %, with the weight shift starting first |
| Involuntary (startle, struck down) | recoil, fall | NONE. A reflex has no wind-up. The "anticipation" is the cause shown on screen (the light, the sound) 1 to 3 frames before | 0 |

Holy figures [E]: use the same lengths but half the size, and never a crouch or squash. The anticipation is a breath in, a small lift of the chest, the eyes going first.

## 2c. How long a pose must be held to be read

| Fact | Value | Label |
|---|---|---|
| Shortest look that lets people name a body's emotion | 250 ms = 8 frames | [M] [Martinez et al. 2016](https://pubmed.ncbi.nlm.nih.gov/25964985/) |
| Time for the eye to start moving to a new target | about 210 ms = 6 frames | [M] (ss) Zangemeister and Stark 1982; the page was not opened. A related measured value: people take 513 to 576 ms to START a pointing move after a cue, [Gutteling et al. 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3050920/) |
| Anything under 4 frames does not read | 4 frames | [C] (nr) attributed to Williams, [Animator Island](https://www.animatorisland.com/?p=4041) |
| Timing must give "enough time (but no more)" to the anticipation, the action and the reaction; too long and attention wanders, too short and the idea is wasted | no number | [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf) |
| Accent a pose and "hold it slightly longer than in real life" when the camera is far away | no number | [C] Jonathan Cooper, [Game Anim excerpt](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games) |
| An embarrassment display, start to finish | about 5 s; observers judged it from about 3 s clips | [M] [Keltner 1995](https://greatergood.berkeley.edu/dacherkeltner/docs/keltner.embarrassment.jpsp.1995.pdf) |

**Hold table [E]**, from the first three rows: the eye needs about 6 frames to get there and 8 frames to read, so 14 frames is the floor when the viewer was looking elsewhere (for example at a caption).

| Kind of pose | Minimum hold | Good hold |
|---|---|---|
| Passing accent the viewer is already watching | 8 frames | 10 to 12 |
| Storytelling pose (the viewer must look, read and feel) | 14 frames | 20 to 30 (0.7 to 1.0 s) |
| The hero pose of the video | 24 frames | 30 to 45 (1.0 to 1.5 s), as a moving hold |
| A pose with a hand prop to read (a coin, a torn cloth) | 20 frames | 30 to 40 |
| Maximum before it goes dead with no moving hold | 12 frames | — |
| Project ceiling | nothing unchanged over 4 s | (existing rule) |

## 2d. Moving holds

- A moving hold keeps a held pose alive with tiny motion so the character does not look "lifeless". [C] Thomas and Johnston, via [Wikipedia](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)
- Four things keep a hold alive: **momentum** (a small drift that continues the direction of the last move), **breathing**, **eye darts**, and **head support** (the head follows the same momentum as the body; a head moving a different way with no reason breaks the weight). Do not start the drift so early that it bleeds into the next move. [C] Scott McWhinnie, [AnimSchool, Animating nothing](https://blog.animschool.edu/?p=858)
- "As long as the eyes are alive, you can darn near completely freeze the body." The two failures are too much movement (a floaty look) and too frozen. [C] (ss) Shawn Kelly, [Animation Mentor](https://animationmentor.com/blog/why-all-animators-need-to-master-the-moving-hold)
- "Sometimes a well placed motionless stare is the most powerful thing you can do." [C] [Animator Island, Eyes](https://www.animatorisland.com/?p=1635)

No source gives amounts. Usable values [E]:

| Part | Drift over the whole hold | Note |
|---|---|---|
| Torso / pelvis | 2 to 6 units, in the direction of the last move, easing out | about 1 to 3 % of the move that led into the pose |
| Head | under 1°, same direction | "head support" |
| Hands | 3 to 8 units, arriving 2 to 4 frames after the torso | overlap |
| Breath | the rig's own 3.5 s cycle | already built |
| Eyes | one dart every 25 to 60 frames, or none at all for a stare | existing rule |
| Holy figures | half of all the above; no eye darts during a blessing or a prayer | reverence |

## 2e. Overshoot and settle

- "Actions very rarely come to a sudden and complete stop, but are generally carried past their termination point." Loose parts drag behind and take longer to stop, and "the heavier they are the farther behind they drag and the longer they take to settle." [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf)
- An action should never come to a complete stop before the next starts; the second overlaps the first. Walt Disney: a character who knows what he will do "doesn't have to stop before each individual action and think to do it." [C] Same source.
- Even "3 frames of ease in and out" stops a limb looking stiff. [C] [Comet 1999](https://users.cs.northwestern.edu/~animation/slides/12PrinciplesAnimations/CharacterAnimation_PrinciplesandPractice.txt)
- Real reaches have a bell-shaped speed curve with the peak near the middle of the move for moves of about half a second. [M] (ss) Flash and Hogan minimum-jerk model, [Frontiers review](https://www.frontiersin.org/journals/neuroscience/articles/10.3389/neuro.20.002.2009/full). A careful or hesitant reach peaks earlier (about 35 to 40 %) and creeps in. [E]

No source gives overshoot percentages. The project's house rule (5 to 8 % overshoot, 6 to 10 frames settle) stays. Refinement [E]:

| Mover | Overshoot | Settle |
|---|---|---|
| Ordinary person, light gesture | 5 to 8 % of the move | 6 to 10 frames |
| Ordinary person, emphatic (accusing point, throwing arms up) | 8 to 12 % | 8 to 12 frames |
| Heavy thing or tired body | 0 to 3 %; it sags instead, 4 to 8 units | 10 to 16 frames |
| Holy figure | 0 to 3 %; the hand arrives and rests | 8 to 12 frames, no bounce |
| Cloth, beard, hair | driven by the cloth solver, not by hand | — |

## 2f. Thought before action: eyes, then head, then body

- "The eyes will usually lead the head in an action." Big body actions start in the hips; the wrist leads the fingers. [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf)
- The eyes jump first, the head follows; a blink before or during a gaze shift makes it natural. [C] [Kanaris-Sotiriou, Animation tips](https://tom-jones-5wlt.squarespace.com/blog/2018/2/8/animation-tips-part-1); [Animator Island, Eyes](https://www.animatorisland.com/?p=1635)
- Do a meaningful blink AFTER the body comes to a hold, not in the middle of nothing. [C] [Animator Island, Eyes](https://www.animatorisland.com/?p=1635)
- Typical blink: 3 to 5 frames down, a brief hold, 2 to 4 frames to open. [C] (ss) [Animation Mentor, blinks tutorial](https://www.animationmentor.com/blog/tutorial-animate-blinks-eye-movement/)

Measured order in a real turn-and-look. [M] [Anastasopoulos et al. 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4369292/), except where noted.

| Event | When, against the eyes | Frames |
|---|---|---|
| Calf muscles brace | 30 ms BEFORE the eyes | −1 |
| Eyes start | 0 | 0 |
| Head starts | 20 to 40 ms after the eyes when the target is a surprise. With a target the person expects, or a sound, the head can start first. [M] Bizzi 1971, via [Populin and Rajala 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3191847) | +1 |
| Thigh and trunk muscles | 40 to 50 ms after the eyes | +1 to +2 |
| Feet begin to turn | about 350 ms after the eyes | +10 |

So in life the eye lead is only about one frame. Animators stretch it so the audience can see the thought. No named animator's frame count was found. **Stage values [E]:**

| Step | Ordinary person | Holy figure |
|---|---|---|
| Eyes move (a dart of 2 frames) | frame 0 | frame 0 |
| Blink, if the turn is over 20° | frames 0 to 5 | frames 0 to 6 |
| Head starts | +2 to +4 | +4 to +6 |
| Chest starts | +4 to +8 | +8 to +12 |
| Hips and feet | +8 to +12 | +12 to +18, or not at all |
| Face changes before a spoken line | 4 to 8 frames before the word (existing rule) | same |
| For a startle the order REVERSES: the body jerks first, the eyes find the cause after | see the recoil card | holy figures do not startle |

## 2g. One thought per pose

- "Each idea or action must be staged in the strongest and the simplest way before going on to the next." [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf)
- Check that no two parts of a pose contradict each other, such as a sad body with a big grin. "Don't move anything unless you understand its purpose" (Ollie Johnston). [C] [Comet 1999](https://users.cs.northwestern.edu/~animation/slides/12PrinciplesAnimations/CharacterAnimation_PrinciplesandPractice.txt)
- "Is the pose one idea?" If not, reduce the secondary angles and simplify the outline. [C] [Cursa](https://cursa.app/en/page/character-animation-starter-kit-readable-poses-silhouettes-and-line-of-action)
- [E] Checkable: give every keyed pose a one-line `thought` string ("he sees the light", "she decides to go"). A pose with no thought is deleted. Two poses in a row with the same thought are merged. A pose whose thought has "and" in it is split.

## 2h. Ed Hooks' acting rules, turned into checks

Hooks' seven "essential acting concepts", as listed by a reader of his book *Acting for Animators*. [C] (nr for the book itself) [list as quoted here](https://adweaver.blogspot.com/2012/12/7-acting-principle-ed-hooks.html). Four of them are confirmed in an interview-style summary: [Animator Island, Acting tips from Ed Hooks](https://www.animatorisland.com/?p=3574).

| # | Hooks' rule | A check you can run |
|---|---|---|
| 1 | "Thinking tends to lead to conclusions, and emotion tends to lead to action." | Every body move over 60 units has a cause on screen in the 15 frames before it: a look, a word, a sound, another person's move. If nothing caused it, cut the move. |
| 2 | "We humans empathize only with emotion." | Every shot of a person has one named feeling on its card. A shot that only shows information gets a listener who feels something about it. |
| 3 | "Theatrical reality is not the same as regular reality." | Compress. Real foot-washing takes 40 s a foot; show 3 s. Real hugs average 3 s; the video's can run 1.5 to 2 s if the approach and the release are shown. |
| 4 | "Acting is doing; acting is also reacting." "A character that isn't doing anything isn't acting." | No shot where the main figure only stands and feels. Give the hands a job. And each event gets a reaction from someone, landing about 0.2 s after the word that causes it (existing rule). |
| 5 | "Your character should play an action until something happens to make him play a different action." | A pose change with no trigger is a fault. List the triggers in the shot table. |
| 6 | "Scenes begin in the middle, not the beginning." | Frame 0 of a shot is never the rest pose. Start with the hand already rising, the walk already going. |
| 7 | "A scene is a negotiation." Elsewhere Hooks puts it as action in pursuit of an objective while overcoming an obstacle (nr). | Each scene card names who wants what and what is in the way (a crowd, a door, shame, a storm). If there is no obstacle, there is no scene, only a tableau. |
| + | "Objectives must be provable": "being happy" is not an objective; "going to Berlin" is. | The objective on the card must be a thing the camera can see happen. |

---

# 3. Body expression of emotion, measured

## 3a. How well bodies are read

| Study | What it shows | Label |
|---|---|---|
| [de Gelder and Van den Stock 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3152787) | Static whole-body photos, 4 s: sadness 97.8 %, fear 93.9 %, anger 93.6 %, happiness 85.4 %, overall 92.5 % | [M] |
| [Lopez et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5432628) | Headless postures: anger .90, fear .88, disgust .76, sadness .72, joy .69. Fists in the air were read as joy 17 % of the time | [M] |
| [Dael, Mortillaro and Scherer 2012](https://access.archive-ouverte.unige.ch/access/metadata/e987783d-7e91-4be9-a800-044b9693388e/download) | A computer sorting 12 emotions from coded body actions alone: 55 % right (chance 8.3 %). Elated joy 90 %, hot anger 70 %, panic fear 60 %, pride 50 %, relief 50 %, despair 40 %, sadness 30 % | [M] |
| [Roether et al. 2009](https://jov.arvojournals.org/article.aspx?articleid=2204009) | From walking alone: sadness 89.8 %, fear 77.1 %, happiness 75.1 %, anger 70.3 % | [M] |
| Montepare 1987 | From walking: sad 94 %, anger 90 %, happy 74 %, pride 56 % | [M] quoted in [a gait review](https://ar5iv.labs.arxiv.org/html/2003.11461) |
| [Coulson 2004](https://link.springer.com/article/10.1023/B:JONB.0000023655.25550.be) | 176 mannequin poses: agreement from 0 % (many disgust poses) to over 90 % (some anger and sadness poses). Happiness and surprise get confused with each other | [M] abstract only |
| [Atkinson et al. 2004](https://journals.sagepub.com/doi/10.1068/p5096) | Exaggerating the movement raises recognition for every emotion except sadness | [M] abstract only |
| [Tracy and Robins](https://www.uh.edu/ethicsinscience/Media/Tracy.pdf) | Pride display recognised by 89 % of adults; 57 % in a remote Burkina Faso group | [M] from the author's slides |

**What to take from this.** Sadness, fear and anger are easy to read from a body. Joy is easy if it moves up and down. Pride, relief and awe are weak from the body alone and need the face, the context, or the breath. Disgust is nearly unreadable from a static body.

**Confusions to design around** [M] (Dael 2012; Roether 2009; Lopez 2017):

- Fear is read as joy 30 % of the time when both use raised, symmetrical arms. Give fear a backward lean and bent, guarded arms; give joy straight arms and a lifted head.
- Pride is read as joy 20 % of the time. Pride is still; joy bounces.
- Happy walking is read as anger 15.6 %, and angry walking as happy 23.2 %. Both are fast and big. Anger leans forward and stamps; joy lifts.
- Sadness is read as fear 8 %, fear as sadness 17.9 %. Both are small and slow. Sadness hangs the head; fear pulls the arms up and looks at the threat.
- Fists raised overhead read as triumph or as anger. Use them only where either is fine.

## 3b. Speed

Walking speed by emotion, 25 walkers. [M] [Roether et al. 2009](https://jov.arvojournals.org/article.aspx?articleid=2204009)

| Emotion | Speed | Against 1.3 m/s neutral [E] |
|---|---|---|
| Anger | 1.82 ± 0.22 m/s | × 1.4 |
| Happiness | 1.31 ± 0.36 m/s | × 1.0 |
| Fear | 0.83 ± 0.31 m/s | × 0.64 |
| Sadness | 0.68 ± 0.21 m/s | × 0.52 |

- A neutral walk simply played at an emotion's speed is already read as that emotion about half the time: sadness 54.1 %, anger 48.8 %, happiness 42.6 %. Fear is not (28 %); fear needs the posture. [M] Same study.
- Faster means angrier (r = 0.76) and slower means sadder (r = −0.59). [M] Same study.
- Sad and depressed walkers also swing the arms less, move the head up and down less, sway sideways more and slump. [M] [Michalak et al. 2009](https://pubmed.ncbi.nlm.nih.gov/19414617/) (abstract)
- In sadness the neck and upper back bend forward whatever the speed. [M] [Gross, Crane and Fredrickson 2012](https://pubmed.ncbi.nlm.nih.gov/21835480/) (abstract)
- Seen arm movement: how "active" it feels tracks speed; how "pleasant" it feels depends on how the segments are phased, that is, on the overlap. [M] [Pollick et al. 2001](https://pubmed.ncbi.nlm.nih.gov/11716834/) (abstract)

## 3c. The features, emotion by emotion

**Grief and sadness**
- Top cue in walking: the head hangs forward (the strongest single feature). Smaller joint movement everywhere. [M] [Roether et al. 2009](https://jov.arvojournals.org/article.aspx?articleid=2204009)
- Movement qualities that make observers say "sad": passive weight (B = 1.06), arms brought to the upper body (1.01), sinking (0.93), head down (0.74). [M] [Shafir et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4707271)
- Actors: dropped head, hands to the face. [M] Atkinson 2004, quoted in the full text of [Witkower and Tracy 2019, Emotion Review 11:184](https://doi.org/10.1177/1754073917749880)
- 60 % of sadness portrayals fall in a "no action, arms hanging or hands hidden" group. Despair is more active: shoulders forward, more arm movement. [M] [Dael 2012](https://access.archive-ouverte.unige.ch/access/metadata/e987783d-7e91-4be9-a800-044b9693388e/download)
- Coulson's mannequin: head bent forward 25° to 50°, chest forward 0° to 20°, arms at the sides, weight back or neutral. [M] (nr) quoted from memory of the table.
- Exaggeration does not help sadness. [M] [Atkinson 2004](https://journals.sagepub.com/doi/10.1068/p5096). Make it smaller and slower, not bigger.

**Joy (elated)**
- 70 % of portrayals: symmetrical, repeated up-and-down arm action, with knee movement (bouncing). It is vertical, not a forward approach. [M] [Dael 2012](https://access.archive-ouverte.unige.ch/access/metadata/e987783d-7e91-4be9-a800-044b9693388e/download)
- Qualities: jumping (B = 1.57), rhythm (1.05), spreading (0.92), free flow (0.90), lightness (0.85). [M] [Shafir et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4707271)
- Wallbott: shoulders up, head back, arms stretched out or up, hands opening and closing, high energy. [M] (nr) as summarised in the [Lhommet and Marsella handbook chapter](https://people.ict.usc.edu/~gratch/CSCI534/Readings/ACII-Handbook-GestureSyn.pdf)
- Coulson's mannequin: head back 0° to 20°, chest back 0° to 20°, arms raised out to the side about 50°, elbows nearly straight. [M] (nr)

**Fear**
- Actors "almost without exception" moved away, cowered and raised the hands in front of the face. [M] Atkinson 2004, p. 723, as quoted in [Witkower and Tracy 2019](https://doi.org/10.1177/1754073917749880).
- Walking: elbows bent, upper arms pulled back, knees bent, small movements, slow (0.83 m/s). [M] [Roether et al. 2009](https://jov.arvojournals.org/article.aspx?articleid=2204009)
- Qualities: retreating (B = 0.85), condensing (0.78), bound flow (0.77), moving back (0.74), enclosing (0.67). [M] [Shafir et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4707271)
- de Meijer: bowed trunk and head, bent knees, moving down and back, fast, tense. [M] via [Kleinsmith survey](https://romisatriawahono.net/lecture/rm/survey/computer%20vision/Kleinsmith%20-%20Affective%20Body%20Expression%20Perception%20-%202014.pdf)
- Panic fear, 60 %: symmetrical arm action with knee movement. Anxiety: backward lean, upward gaze, sideways lean. [M] [Dael 2012](https://access.archive-ouverte.unige.ch/access/metadata/e987783d-7e91-4be9-a800-044b9693388e/download)

**Anger**
- 100 % of hot-anger portrayals: the whole body leans or moves forward, with pointing or beating gestures. [M] [Dael 2012](https://access.archive-ouverte.unige.ch/access/metadata/e987783d-7e91-4be9-a800-044b9693388e/download)
- Qualities: strong (B = 1.14), sudden (0.81), advancing (0.76), direct (0.75). [M] [Shafir et al. 2016](https://pmc.ncbi.nlm.nih.gov/articles/PMC4707271)
- In an angry knock the arm is raised at least 17° higher. [M] Gross 2010, via [Kleinsmith survey](https://romisatriawahono.net/lecture/rm/survey/computer%20vision/Kleinsmith%20-%20Affective%20Body%20Expression%20Perception%20-%202014.pdf)
- A head tilted DOWN 10° with the eyes still on you reads as dominant and threatening, because the brows look lowered. [M] [Witkower and Tracy 2019, APS release](https://www.psychologicalscience.org/news/releases/head-tilt-dominance.html)
- Holy figures: never. Holy zeal is a level head, level brows, a firm closed mouth, a forward step, a straight strong arm. The forward lean stays under the 8° cap. [E]

**Shame, guilt, embarrassment**
- Losing athletes, sighted and blind from birth: shoulders slumped (effect size d = 0.82 sighted, 1.97 congenitally blind), chest narrowed (0.62, 1.95). Since people blind from birth do it, it is not learned by watching. [M] [Tracy and Matsumoto 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2575323)
- Embarrassment has a fixed order and timing. Gaze drops at about 0.7 s. A controlled, pressed smile at about 1.5 s. The head turns away and down at about 2.2 s (down in 51 %; to the left in 34 %). A face touch in 26 %, lasting about 1 s. The whole display takes about 5 s. [M] [Keltner 1995](https://greatergood.berkeley.edu/dacherkeltner/docs/keltner.embarrassment.jpsp.1995.pdf)
- Shame proper: head and gaze down, no smile. [M] Same study.
- Wallbott: collapsed upper body, head down, touching the face. [M] (nr) via the handbook chapter above.

**Pride**
- Winners: head tilted back (d = 0.84), chest expanded (1.09), torso pushed out (0.65), arms out from the body (1.12), arms raised (1.03), fists (1.07), smile (1.45). [M] [Tracy and Matsumoto 2008](https://pmc.ncbi.nlm.nih.gov/articles/PMC2575323)
- The recognised display: a small smile, head tilted slightly back, expanded posture, arms raised overhead or hands on hips. With only head and shoulders showing, recognition drops; with only the face, it is at chance. [M] [Tracy and Robins 2004](https://pubmed.ncbi.nlm.nih.gov/15016291/) (abstract) and [UC Davis release](https://www.ucdavis.edu/news/people-show-their-pride-recognizable-ways)
- The often-quoted "head back 15 to 20 degrees" was not found in any source opened. Treat it as [E] (nr). A head raised 10° already reads as dominant. [M] [Witkower and Tracy 2019](https://www.psychologicalscience.org/news/releases/head-tilt-dominance.html)
- Posed pride: sits up 55 %, shoulders back 45 %, head up 38 %, smile 80 %. [M] Campos 2013, via [a textbook table](https://psu.pb.unizin.org/psych425/chapter/facial-expressions-and-bodily-changes/)
- For the channel: pride is for Pharisees, Goliath, Herod. Holy figures show AUTHORITY instead: upright, level head (0° to 3° up, never 10°), open chest, no hands on hips, no raised fists. [E]

**Awe**
- Posed awe: lips apart 86 %, jaw drop 80 %, inner brows raised 78 %, upper lids raised 61 %, head pushed forward 27 %. Smiling is rare. [M] Campos 2013, via [the same textbook table](https://psu.pb.unizin.org/psych425/chapter/facial-expressions-and-bodily-changes/)
- A visible breath in. [M] Shiota 2003, via [Sauter 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5542129/)
- No study of awe from the body alone was found. [E] Stage it as a near-freeze: the body stops, the chest lifts on the in-breath, the head comes slightly forward and up, the hands open and hang a little away from the body. Movement falls to almost nothing.

**Relief**
- The sigh is recognised almost every time. On the face: a small smile that comes after the mouth opens, the eyes close, and the head tips up. [M] Krumhuber and Scherer 2011, via [Sauter 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5542129/)
- From the body alone, relief looks like sadness (it shares the "no action" group, 50 %). [M] [Dael 2012](https://access.archive-ouverte.unige.ch/access/metadata/e987783d-7e91-4be9-a800-044b9693388e/download)
- [E] So relief must be shown as a CHANGE: tension first (shoulders up, chest held), then the out-breath, shoulders dropping 8 to 12 units over 15 to 25 frames, eyes closing for 10 to 15 frames, head tipping up 3° to 5° then settling.

**Surprise**
- Straight trunk and legs, a backward step, fast. [M] de Meijer 1989, via [Kleinsmith survey](https://romisatriawahono.net/lecture/rm/survey/computer%20vision/Kleinsmith%20-%20Affective%20Body%20Expression%20Perception%20-%202014.pdf). Often confused with happiness in static poses. [M] [Coulson 2004](https://link.springer.com/article/10.1023/B:JONB.0000023655.25550.be) (abstract)

## 3d. Head pitch on its own

| Head | Reads as | Label |
|---|---|---|
| Bowed | submissive, sad, ashamed, guilty, respectful | [M] [Mignault and Chaudhuri 2003](https://link.springer.com/article/10.1023/A:1023914509763) (abstract; angle steps not obtained) |
| Raised | dominant, proud, contemptuous, happy | [M] Same |
| Down 10°, eyes on the viewer | dominant, threatening | [M] [Witkower and Tracy 2019](https://www.psychologicalscience.org/news/releases/head-tilt-dominance.html) |
| Raised 25° | dominant and strong | [M] [Toscano et al. 2018](https://link.springer.com/article/10.1007/s10919-018-0276-5) (abstract) |

Warning for Christ and the saints [E]: a head tipped down 10° while looking into the lens reads as a threat. For a compassionate downward look, lower the EYES with the head, or tilt the head to the side as well.

## 3e. Pose presets

M = from an opened source. E = my inference. Angles are for the rig's `pitch`, spine and arm targets.

| Emotion | Head pitch | Trunk | Shoulders | Arms and hands | Speed against neutral | Holy version |
|---|---|---|---|---|---|---|
| Grief | down 20° to 35° (M direction; E angle) | bent forward 8° to 15° (M direction) | dropped and forward (M) | hanging, or hands to the face / upper chest (M) | × 0.5 (M) | head down 10° to 15°, trunk under 8°, one hand to the chest, eyes closed or lowered; tears allowed (John 11:35) |
| Elated joy | up 5° to 15° (M direction) | upright, lifted (M) | up (M nr) | both arms up and out, straight, moving up and down; open hands (M) | × 1.0 to 1.2, bouncing (M) | arms opened wide at shoulder height, no bounce, a warm small smile |
| Fear | toward the threat, chin in (E) | leaning back 5° to 12°, crouched (M direction) | raised, forward (M nr) | bent in front of the chest or face, palms out (M) | fast small moves, slow travel × 0.6 (M) | NOT USED. Holy concern: still body, lowered brows, a hand half raised |
| Anger | level or down 5° to 10°, eyes on the target (M) | forward 8° to 15° (M) | lifted (M nr) | forward, bent, fists or a stabbing point (M) | × 1.4, sudden (M) | holy zeal: upright, forward step, one straight arm, closed mouth |
| Shame | down 15° to 30° and turned aside 10° to 20° (M direction) | chest narrowed, slumped (M) | slumped, rolled in (M) | limp, or one hand to the face (M) | slow; gaze drops within 0.7 s (M) | NOT USED |
| Pride | back 5° to 10° (M direction; E angle) | chest out (M) | back (M) | hands on hips, or fists raised (M) | moderate, long stride (M) | authority: head level, chest open, hands low and open |
| Awe | forward and up 3° to 8° (M 27 %) | still, chest lifted on the in-breath (E) | still | hands open, slightly away from the body (E) | near zero | same; eyes lifted |
| Relief | tips up 3° to 5°, then level (M face study) | loosens, sinks 4 to 8 units (E) | drop 8 to 12 units on the out-breath (E) | hang, or one hand to the chest (E) | slow | same |

---

# 4. Pose cards

Each card has: **Text / art** (what the Bible or period art shows), **Mechanics**, **Keys** (the key poses in order, with frames at 30 fps), **Leads** (which part moves first), **Silhouette**, **Mistakes**, **Holy** (the dignified variant).

Untagged numbers are [E]. Bible references marked (nr) were not re-opened today; they are well-known verses, but check the wording before quoting on screen.

## 4.0 Rules for every holy variant

[E] These apply to Christ, the Theotokos, saints and angels in every card below. They follow the project's reverence guard and the measured facts in section 3.

| Dial | Ordinary person | Holy figure |
|---|---|---|
| Speed | as given in the card | 1.3 to 1.5 × longer |
| Anticipation | as in 2b | same length, half the size; a breath, not a crouch |
| Overshoot | 5 to 12 % | 0 to 3 % |
| Trunk lean | up to 25° | up to 8° |
| Head pitch | up to 35° | up to 15° down, 10° up |
| Fastest move | 3 frames | 7 frames |
| Squash and stretch | small, on impact | none |
| Startle, cringe, cower, flail | yes | never; they notice, turn and act |
| Feelings shown | all | grief, compassion, joy, zeal, awe, peace; never terror, rage, shame, pride |
| Eyes | darting when unsure | steady; they look at people |

**Two reach limits of this rig that shape many cards [E]:**

1. A hand cannot go higher than about y −590 above its own shoulder (shoulder at −405, reach 190). It reaches the cheek, temple and brow edge, not the top of the head. "Hand on the forehead" and "hands on top of one's own head" are out of reach; stage them as hand at the temple.
2. A hand can be laid on another person's head only if the top of that head is at or below about y −555 in the giver's frame, at a horizontal distance of 60 to 100 units from the giver's shoulder. A standing adult's head top is at about −700. So the receiver must kneel and bow, sit, lie, or be a child. This matches the texts, which almost always have the receiver lower.

---

## 4.1 Embrace

- **Text / art.** The reunion hug in Scripture is a NECK embrace with a kiss: the father "ran, and fell on his neck, and kissed him" ([Luke 15:20](https://bible-api.com/luke+15:20-22?translation=web)); also Gen 33:4 and Acts 20:37 (nr).
- **Mechanics.** Timings, hand heights and head side are already in `15_CONTACT_RESEARCH.md` section 2 (greeting hugs average about 3 s [M]; most people hug to the right [M]). This card adds the acting.
- **Keys.** (1) See: eyes, then head, then a breath in; hold 8 to 12 f. (2) Open: the nearer arm starts to rise, chest lifts; 6 to 10 f. (3) Close the distance: last two steps shorten; arms open to about 45° from the body; 12 to 20 f. (4) Contact: chests meet, the arms wrap 4 to 6 f later, the head goes to one side. (5) Squeeze: the bodies sink 4 to 8 units together and the shoulders rise 4 to 6 units; hold 45 to 60 f as a moving hold. (6) Release: hands slide to the shoulders, heads pull back first, eye contact; 12 to 18 f.
- **Leads.** The eyes, then the chest. The arms follow the chest. On release the head leads.
- **Silhouette.** Two bodies merge into one blob. Keep (a) the two heads apart with sky between them, (b) one elbow of the embracing arm as a clear point outside the joined shape, (c) the feet as four separate feet. A three-quarter two-shot reads far better than a front view of one back.
- **Mistakes.** Both people move in at the same speed and stop on the same frame (twin timing). Arms wrap before the chests meet. Under one second long. Hands flat like paddles on the back. The smaller person's face buried and lost.
- **Holy.** Christ receives: He opens one arm palm-up first, the other person closes the distance, and His arm comes round the shoulder, not the waist. His head inclines 5° to 8° toward the other. No squeeze-sink. For the Theotokos with the Child, see 4.9.

## 4.2 Fall to the knees, sudden (grief, shock, collapse)

- **Text / art.** Job "fell to the ground and worshipped" (Job 1:20, nr). The guards "shook and became like dead men" (Matt 28:4, nr).
- **Mechanics.** A buckle is close to free fall. Time to drop height h is t = √(2h/g). Real knees dropping 0.45 to 0.50 m take 0.30 to 0.32 s and land at about 3 m/s [E, physics]. On this rig the pelvis drops only about 100 units (0.25 m), which is 0.23 s, 7 frames. A real collapse keeps some muscle tone, so add half again: 9 to 12 frames. A faint is different: the person is limp and the whole fall takes about 0.7 s like any fall (4.23).
- **Keys.** (1) The blow lands: the head and chest stop; 2 to 4 f of nothing (the body is passive for 200 to 300 ms after a shock [M] [Le Goic et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6262780)). (2) Knees unlock: the pelvis starts down, the head stays up a moment (it lags 2 f). (3) Knees hit, 9 to 12 f after the unlock; camera shake 3 to 6 px over 5 f (existing rule). (4) The trunk carries on: it folds forward 15° to 25° over the next 4 to 6 f, hands slap the thighs or the ground. (5) Settle: the head drops last; 10 to 16 f. (6) Hold 24 f or more.
- **Leads.** The pelvis. The head and hands trail.
- **Silhouette.** In front view a kneeling figure just looks short. Turn it to three-quarter (`yaw` 30° to 50°) or profile so the bent knee and the lower leg behind are seen. Hands away from the body at impact, then in.
- **Mistakes.** An eased, graceful descent (reads as a curtsey). Both knees and both hands landing on the same frame. No pause before the buckle. The head leading the fall. The robe arriving with the body instead of 3 to 5 f later.
- **Holy.** Not used for a collapse. Christ in Gethsemane "knelt down" (Luke 22:41, nr) or "fell on his face" (Matt 26:39, nr): play it as a heavy, chosen kneel of 30 to 40 f (4.3), one hand to a rock.

## 4.3 Kneel, slow and reverent

- **Text / art.** Kneeling to pray: Dan 6:10, Luke 22:41, Acts 7:60, 9:40, 20:36, Eph 3:14 (all nr). Solomon rose "from kneeling on his knees with his hands spread out toward heaven" ([1 Kgs 8:54](https://bible-api.com/1+kings+8:22,54?translation=web)). Origen: kneeling "is necessary" when confessing sins ([On Prayer](https://www.tertullian.org/fathers/origen_on_prayer_02_text.htm)).
- **Mechanics.** No measured time for kneeling down was found (also noted in `13_LOCOMOTION_RESEARCH.md` section 15). In a full kneel the knee bends about 150° to 160° [M] (ss) [PubMed 9731402](https://pubmed.ncbi.nlm.nih.gov/9731402/). It is three moves: a step back with one foot, that knee down, the other knee down.
- **Keys.** (1) Weight shifts to the front foot; eyes lower; 6 to 8 f. (2) The back foot steps back about 120 units; 10 to 12 f. (3) The back knee lowers; the trunk leans forward 10° to balance; a hand may press the front thigh; 14 to 18 f. (4) Small settle; 4 to 6 f. (5) The second knee comes down; 10 to 14 f. (6) The trunk comes upright; the head bows; settle 8 to 12 f. Total 50 to 70 f for a healthy adult, 90 to 150 f for the old.
- **Leads.** The eyes and head lower first (the thought), then the pelvis.
- **Silhouette.** As 4.2: three-quarter or profile. Keep the hands out of the lap until the kneel is finished.
- **Mistakes.** Both knees at once. A straight back all the way down (nobody can do it). The robe not pooling. Rising without a hand on the thigh for an old man.
- **Holy.** The same, at 70 to 90 f, back straighter (lean capped at 8°), no hand on the thigh, hands open at the sides until the knees are down.

## 4.4 Prostration (falling on the face)

- **Text / art.** "Fell on his face" (Matt 26:39, nr); Num 16:22, Rev 7:11 (nr). Elijah "cast himself down upon the earth, and put his face between his knees": kneeling and folding forward ([1 Kgs 18:42 commentaries](https://biblehub.com/commentaries/1_kings/18-42.htm)). *Proskyneō* means "to kiss toward"; among Persians, inferiors bowed down completely before a superior ([Proskynesis](https://en.wikipedia.org/wiki/Proskynesis)).
- **Mechanics.** In the prostration of Muslim prayer the knee is bent about 128° and the hip about 92° [M] (ss) [goniometer study](https://core.ac.uk/download/143644172.pdf); across the whole prayer the hip moves 74° to 119° and the knee 3° to 120° [M] [Ariff et al. 2015](https://journals.iium.edu.my/kom/index.php/imjm/article/view/456). No phase timings were found.
- **Keys.** From kneeling: (1) Hands reach forward and down; 10 to 14 f. (2) Hands land a forearm's length ahead of the knees, the weight goes onto them; 6 to 8 f. (3) Elbows bend, the forehead lowers to the ground between the hands; the hips rise slightly then sink back toward the heels; 14 to 20 f. (4) Settle: the back rounds, the robe spreads; 10 to 14 f. Hold 45 f or more. Full sequence from standing: 4.3 plus 40 to 55 f, so about 3.5 to 4 s.
- **Leads.** The hands, then the head.
- **Silhouette.** Only works in profile or three-quarter: a low, long, rounded shape with the hands ahead of the head. From the front it is a lump with a head on it. Plan a camera that is side-on and a little high.
- **Mistakes.** Face-planting with the hands arriving late. The rear staying up in the air (comic). Feet floating.
- **Holy.** Christ in Gethsemane: the same shape, slower (the down-phase 24 to 30 f), one beat of stillness at the bottom before the prayer. Saints before Christ: the same; this is the correct, dignified posture and needs no softening.

## 4.5 Turn and look back

- **Text / art.** Lot's wife "looked back" (Gen 19:26, nr); Peter "turned and saw" (John 21:20, nr); Jesus "turned and looked at Peter" (Luke 22:61, nr).
- **Mechanics.** [M] [Anastasopoulos et al. 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4369292/). The eyes can supply at most 45° to 50° of a turn. For a 90°, 135° and 180° look, the head travels about 45°, 90° and 135°, and the trunk does more of the work than the neck. The gaze arrives in 0.32 s (90°), 0.45 s (135°), 0.60 s (180°); if a second corrective step is needed, 0.5 to 0.8 s. Peak head speed 279 to 428 °/s. The feet start to turn about 350 ms after the eyes. While walking, the head turns into a corner 0.2 to 0.6 s before the trunk [M] (ss) [Sreenivasa et al. 2008](https://link.springer.com/article/10.1007/s00221-008-1525-3).
- **Keys.** (1) The cause (a sound, a name). (2) Eyes snap to the side, 2 f; blink. (3) Head turns, starting 2 to 4 f after the eyes; 8 to 10 f for 45°. (4) Shoulders and chest follow 4 to 8 f after the head starts; 10 to 14 f. (5) If over 120°: the far foot swivels or steps at about +10 f. (6) Arrive; overshoot 5 %; settle 6 to 8 f. The eyes get there first and wait. Hold 20 f or more. A full 135° acting look-back is about 30 to 40 f, three times slower than life, because the audience must follow it.
- **Leads.** Eyes, head, chest, hips, feet.
- **Silhouette.** The twist is the story: shoulders one way, hips still the other. Let the far arm swing out from the body by 30 to 50 units with the turn so it opens a gap; the near arm trails.
- **Mistakes.** Turning as one block. Eyes locked forward in the head while it turns. Feet pivoting on frame 1. No blink.
- **Holy.** Use `turnAt()` order with holy delays (head +4 to +6 f, chest +8 to +12 f). The look when it lands is held longer (36 to 45 f). For Luke 22:61, only the head and eyes turn; the body stays with the guards.

## 4.6 Recoil in fear

- **Text / art.** The disciples "cried out in fear" (Matt 14:26, nr); the shepherds "were filled with great fear" (Luke 2:9, nr).
- **Mechanics.** The startle reflex runs head to toe: blink at 20 to 40 ms, head 60 to 120 ms, shoulders 100 to 121 ms, arms 125 to 195 ms, legs 145 to 395 ms [M] (Davis 1984, via [Wikipedia: Startle response](https://en.wikipedia.org/wiki/Startle_response)). Muscle onsets after a loud sound: eye 43 to 63 ms, neck 50 to 74 ms, wrist 56 to 102 ms [M] [Valls-Solé et al. 1999](https://pmc.ncbi.nlm.nih.gov/articles/PMC2269293). Protective arms: muscle onset about 120 ms, hands in place by about 530 ms [M] [Borrelli et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC7054927). Nothing corrective happens for the first 200 to 300 ms [M] [Le Goic et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6262780). The classic startle posture (head forward, shoulders up, elbows bent, knees bent) is the textbook account of Landis and Hunt 1939 (nr). Afterwards, frightened actors move away, cower and raise the hands in front of the face [M] (section 3c).
- **Keys.** (1) Flinch, f 1 to 4: blink, the head ducks 6 to 10 units and pulls IN, shoulders jump up 10 to 14 units. No anticipation. (2) Guard, f 4 to 16: elbows bend, hands come up between the face and the threat, palms out; the knees bend. (3) Retreat, starting f 8 to 12: weight goes to the back foot, a step back of 80 to 140 units lands at about f 16 to 22; the trunk leans back 5° to 12°. (4) Hold the guarded pose 14 to 24 f as a tense hold (bound, small tremor of 1 to 2 units). (5) The eyes, which closed in the flinch, open and FIND the threat only now.
- **Leads.** The head and shoulders (reflex), then the hands, then the feet. This is the one card where the eyes do not lead.
- **Silhouette.** Hands up in front of the face hide it. Offset them: one hand high beside the temple at |x| ≥ 165, the other lower at chest height, both palms out, body leaning away so the line of action is a C bending away from the threat. Profile or three-quarter to the threat.
- **Mistakes.** An anticipation before a reflex. Arms thrown straight up (reads as joy or surrender; fear is confused with joy 30 % of the time [M]). Stepping back before flinching. Symmetrical hands.
- **Holy.** Never. Holy figures notice (eyes, then head), and either stay still or step toward. Mary at the Annunciation "was greatly troubled" (Luke 1:29, nr): a small draw-back of the chest of 6 to 10 units, one hand rising to the breast, eyes lowered, over 20 f. Nothing more.

## 4.7 Shield the eyes from light

- **Text / art.** Saul: "a light from heaven, brighter than the sun" at midday ([Acts 26:13](https://bible-api.com/acts+26:12-14?translation=web)). The Transfiguration: the disciples "fell on their faces" (Matt 17:6, nr).
- **Mechanics.** A flash makes both eyes blink at 42 to 50 ms [M] (ss) [J-STAGE study](https://www.jstage.jst.go.jp/article/jibirin1925/73/5/73_5_873/_article). The pupil starts to close at 180 to 230 ms [M] [Hall and Chilcott 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC5872002). A 45° head turn-away takes about 0.30 s (9 f) [E], worked out from a measured peak head speed of 279 °/s [M] [Anastasopoulos 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4369292/). A hand takes about 0.35 to 0.6 s to get up [E], from measured reach times of 525 to 565 ms [M] [Gutteling et al. 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3050920/).
- **Keys.** (1) The light hits the face (rim and bloom on the set first, 1 to 2 f ahead). (2) f 1 to 3: eyes squeeze shut, the head starts to turn away and down. (3) f 4 to 6: the near arm starts up. (4) f 14 to 18: the hand arrives between the face and the light, palm out, fingers a little spread; the head has turned 30° to 45° away. (5) The far shoulder drops back; weight goes to the back foot. (6) Hold 20 to 30 f; then one eye opens to peer past the hand.
- **Leads.** Eyelids, head, then the arm.
- **Silhouette.** The reach limit applies: the hand goes to the temple and brow EDGE at about [±150, −560], not across the forehead. Put the light to one side of frame so the shielding arm is on the outline, with a clear triangle of space between forearm, upper arm and head.
- **Mistakes.** A salute (flat hand on the brow, elbow out, relaxed). The hand arriving before the squint. No change in the light on the figure.
- **Holy.** Holy figures are the source of the light or stand in it calmly; they do not shield. Angels never do.

## 4.8 Tear one's garment (keriah)

- **Text / art.** The high priest "tore his robes" at the charge of blasphemy; Mark has the plural *chitōnas*, inner tunics ([Mark 14:63](https://biblehub.com/text/mark/14-63.htm)). Barnabas and Paul "tore their garments and rushed out into the crowd" (Acts 14:14). Jacob, Job, David (Gen 37:34; Job 1:20; 2 Sam 1:11, nr).
- **Practice.** [Shulchan Aruch, Yoreh De'ah 340](https://www.sefaria.org/api/texts/Shulchan_Arukh,_Yoreh_De'ah.340?context=0): done STANDING; at the FRONT of the neck, not the back or sides; the length is a handbreadth; for a parent every garment is torn "until he bares his chest", by hand, in public; for other relatives the outer garment only. Custom: the LEFT side, over the heart, for a parent; the right side for others. A handbreadth (*tefach*) is 8.0 to 9.5 cm ([units](https://en.wikipedia.org/wiki/Biblical_and_Talmudic_units_of_measurement)), so 32 to 38 rig units. Today a small cut is made first with a blade, then the mourner tears downward at least four inches ([Chabad](https://www.chabad.org/library/article_cdo/aid/368089/jewish/Kriah-Rending-the-Garments.htm)). On hearing blasphemy "the judges stand and tear their garments", never to be mended ([Mishnah Sanhedrin 7:5](https://www.sefaria.org/Mishnah_Sanhedrin.7.5)). A high priest tears from below, an ordinary priest from above ([Mishnah Horayot 3:5](https://www.sefaria.org/Mishnah_Horayot.3.5)); the Torah says the high priest "shall not tear his clothes" (Lev 21:10).
- **Mechanics.** Both hands grip the neck edge, knuckles together, at the breastbone. Woven linen or wool resists, then gives suddenly. The elbows go out and DOWN as the fists part.
- **Keys.** (1) Hear it: the face changes; 6 to 8 f. (2) Stand if seated; 20 to 30 f. (3) Hands rise to the neckline, grip; elbows in; chin lifts; 10 to 12 f. This is the anticipation and should be held 6 to 8 f under strain (shoulders up 6 units, fists trembling 1 to 2 units). (4) RIP: fists part 60 to 90 units sideways and travel 35 to 40 units down in 3 to 4 f; the elbows flare; the chest shows; a tearing sound on the first frame of the rip. (5) Follow-through: the hands carry on outward another 20 to 30 units, the head goes back 5° to 8°; 4 to 6 f. (6) Settle: the torn flaps hang and swing; hands lower or go to the head; 12 to 16 f. Hold 24 f.
- **Leads.** The hands. The chest and head react.
- **Silhouette.** The grip is in front of the chest, so it fails black-fill. The read comes from the ELBOWS: before the rip they are tucked in; after it they are wide, making two triangles of space. Show the pale under-tunic or chest in the V for contrast (brightness difference 35 or more). Front view is right for this one.
- **Mistakes.** Tearing at the hem or sleeve. Sitting. A long slow tear (cloth gives at once). Tearing right down to the belt (a handbreadth is the rule; "until the chest is bared" for a parent). Putting Caiaphas in the gold vestments (he would not wear them at a night hearing; nr).
- **Holy.** Paul and Barnabas at Lystra do tear, in horror at being worshipped: a firm, short tear, the right side, then straight into the run. Christ and the Theotokos never tear.

## 4.9 Lift a child

- **Text / art.** "He took them in his arms" (*enankalisamenos*, in the crook of the arms) ([Mark 10:16](https://biblehub.com/text/mark/10-16.htm)). Simeon "took him up in his arms" (Luke 2:28, nr).
- **Mechanics.** Median weights: 1 year 9.6 kg, 2 years 12.2 kg, 3 years 14.3 kg, 5 years 18.3 kg (boys; girls about 0.5 kg less) [M] (ss) [WHO tables](https://www.who.int/docs/default-source/child-growth/child-growth-standards/indicators/weight-for-age/sft-wfa-boys-z-0-5.pdf). A careful laboratory lift of 15 kg from the floor to hip height takes 4.6 to 4.9 s with the lower back bent about 25° [M] [von Arx et al. 2021](https://www.frontiersin.org/journals/bioengineering-and-biotechnology/articles/10.3389/fbioe.2021.769117/full). An everyday scoop of a toddler is quicker, about 1.5 to 2.5 s. Carrying on one hip, the adult leans 5° to 10° AWAY from the child with that hip pushed out (no measured value found).
- **Keys.** (1) Eye contact; the adult's face warms; 8 f. (2) Squat or bend: knees bend, the trunk leans forward 20° to 30°, hands go under the child's arms; 14 to 18 f. (3) Grip: fingers wrap the ribs, thumbs in front; a small sink of 4 units as the weight is taken; 4 to 6 f. (4) Lift: the legs straighten first, the child comes up close to the chest along an arc; 14 to 20 f; the child's legs dangle and swing after (2 to 4 f behind). (5) Shift: one forearm goes under the child's seat, the other hand to the back; the adult leans back 3° to 5°, or to the side for a hip carry; 10 to 12 f. (6) Settle; the child's arm goes round the neck; 8 to 12 f.
- **Leads.** The adult's eyes, then the knees going down; on the way up, the legs.
- **Silhouette.** Keep the child's head beside the adult's head, not in front of it: two heads, clearly apart. In the lift, let the child be seen in the air between the two bodies for 4 to 6 f. Supporting forearm visible under the seat.
- **Mistakes.** Lifting with straight legs and a straight back at arm's length. The child weightless (no sink, no lean). The child sized to the adult's big head. A hand hidden under the child reads as no hand (noted in the contact build).
- **Holy.** Christ sits, or bends only at the knees; the child comes to Him. He gathers the child with one arm round and settles it against His side, then lays the other hand on its head (4.16). The Theotokos holds the Child on her LEFT arm, her right hand free to gesture toward Him, as in the icons.

## 4.10 Point in accusation

- **Text / art.** "This man is not from God" (John 9:16, nr); "Certainly this man also was with him" (Luke 22:59, nr). Quintilian: the index finger is for pointing out and denouncing; the hand should not rise above the eyes or fall below the breast ([Institutio Oratoria 11.3.94 and 112](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Quintilian/Institutio_Oratoria/11C*.html)).
- **Mechanics.** A pointing move takes 525 to 565 ms (16 to 17 f), after about half a second of reaction time [M] [Gutteling et al. 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3050920/). When the point is meant to tell someone something, people make the stroke slower and hold it longer [M] [Peeters et al. 2013](https://www.mpi.nl/publications/item1711737/getting-point-influence-communicative-intent-kinematics-pointing-gestures) (abstract). One timed example: 0.43 s preparation, 0.83 s stroke and hold, 0.40 s retraction (ss, single case). For a target at chest height 2 to 3 m away the arm is within 5° of level. Anger is a whole-body forward lean in 100 % of portrayals and the arm is raised higher [M] (section 3c).
- **Keys.** (1) Eyes lock on the target; the head drops 5° (the dominant tilt); 6 f. (2) Anticipation: the hand draws back to the shoulder, elbow bent and back, the weight rocks to the back foot; 6 to 8 f. (3) Thrust: the body steps or leans forward 8° to 12°, the arm straightens along a slight downward arc, fastest in the middle; 5 to 7 f. (4) Overshoot 8 to 12 % (the finger stabs past, 15 to 20 units) and snaps back; the head juts 4 units; 3 to 4 f. (5) Hold 24 to 36 f, with a small shake of the finger on the stressed word. (6) Retract slowly, 12 to 16 f, or drop.
- **Leads.** Eyes, then the weight shift, then shoulder, upper arm +2 f, forearm +4, wrist +6 (existing chain rule).
- **Silhouette.** The best pose in the library: stage it in profile to the target so the arm is a long horizontal out of the body, hand at about [±270, −415]. Other arm low and back, fist closed, at a different height (no twin). The line of action runs from the back foot through the spine and down the arm.
- **Mistakes.** Pointing at the camera (the arm foreshortens to a blob). Arm locked dead straight for the whole hold. Pointing with no weight shift. Both feet level.
- **Holy.** Christ does not jab. He indicates with the open hand, palm up, or a level arm with a relaxed index, no lean past 5°, no overshoot. Nathan to David ("You are the man", 2 Sam 12:7, nr): a firm level point, held, upright body. That is the holy accusation.

## 4.11 Prayer postures

What the texts and the early Church describe. Each row is a pose for the library.

| Posture | Source | How to draw it | Notes for the rig |
|---|---|---|---|
| **Standing, hands spread (orans)** | Solomon "stood… and spread out his hands toward heaven" ([1 Kgs 8:22](https://bible-api.com/1+kings+8:22,54?translation=web)); "lifting holy hands" (1 Tim 2:8, nr). In catacomb art the orans stands "with the elbows close to the sides of the body and with the hands outstretched sideways, palms up" ([Orans](https://en.wikipedia.org/wiki/Orans)); 153 orans figures are counted in the catacombs ([Catholic Encyclopedia](https://www.newadvent.org/cathen/11269a.htm)). Tertullian: hands "elevated temperately and becomingly", not too high ([On Prayer 17](https://www.newadvent.org/fathers/0322.htm)) | Elbows low, near the ribs. Forearms up and out. Open hands between shoulder and head height, palms forward or up | Hands at about [±195, −470] so they clear the 280-wide head. An allowed twin: break it with a 3° head tilt and a 2 f offset. Never straight overhead |
| **Standing, eyes lifted** | Jesus "lifted up his eyes" (John 11:41; 17:1, nr). Origen prefers standing "with outstretching of the hands and upraising of the eyes" ([On Prayer](https://www.tertullian.org/fathers/origen_on_prayer_02_text.htm)). Clement: "we raise the head and lift the hands to heaven" ([Stromata 7.7](https://www.newadvent.org/fathers/02107.htm)) | Head pitched up 8° to 10°, eyes higher still; hands as orans or low and open | The standard prayer of Christ. Keep the face lit from above |
| **Standing far off, eyes down, beating the breast** | The tax collector "would not even lift up his eyes to heaven, but beat his breast" (Luke 18:13, nr). Tertullian makes his lowered face the model ([On Prayer 17](https://www.newadvent.org/fathers/0322.htm)) | See 4.21 | |
| **Head bowed** | "Bowed his head and worshipped" (Gen 24:26; Exod 4:31, nr) | Head down 15° to 25°, hands low or crossed on the chest | Reads as respect or as sadness (section 3d). Lit face, calm brows, to keep it worship |
| **Kneeling** | Dan 6:10 (three times a day); Luke 22:41; Acts 7:60; 20:36 (nr); [1 Kgs 8:54](https://bible-api.com/1+kings+8:22,54?translation=web) with hands spread | Both knees down, trunk upright, hands orans, or clasped resting on a rock or rail | The project rule stands: never clasp under the chin in front view; rest the hands ON something |
| **Prostrate** | Matt 26:39 (nr); Rev 7:11 (nr) | See 4.4 | Profile only |
| **Kneeling, face to the knees** | Elijah, [1 Kgs 18:42](https://biblehub.com/commentaries/1_kings/18-42.htm) | Kneel, fold forward until the head is at the knees, arms wrapped round the shins or hands on the ground | Profile only; a very strong, unusual shape |
| **Sitting** | David "sat before the LORD" (2 Sam 7:18, nr). Origen allows sitting for illness | Seated, hands open on the knees, head up | |

- **Facing east.** Origen and Clement both say to pray toward the sunrise. On Sundays and in the fifty days after Pascha, prayer was made standing, not kneeling ([Nicaea, canon 20](https://www.newadvent.org/fathers/3801.htm); Tertullian, On Prayer 23).
- **Hands pressed palm to palm** are medieval and Western; they replaced the orans in the West around the 12th century ([Orans](https://en.wikipedia.org/wiki/Orans)). For Bible-era and early-Church scenes, use the orans.
- **Keys for going into the orans.** (1) Eyes close or lift; a breath in; 8 f. (2) Hands turn palm-forward at the sides; 6 f. (3) Forearms rise from the elbows, the elbows hardly moving, the hands arcing outward then up; 16 to 22 f; one hand 2 f ahead. (4) The chest lifts 3 to 4 units at the top. (5) Moving hold: almost still; the breath; no eye darts.
- **Mistakes.** Arms straight up in a V (reads as a cheer). Elbows at shoulder height (chicken wings). Hands in front of the face.

## 4.12 Wash feet

- **Text / art.** He "laid aside his outer garments", tied a towel (*lention*) round His waist, "poured water into a basin" (*niptēr*), washed the feet and wiped them with the towel He was wearing ([John 13:4–5](https://biblehub.com/text/john/13-5.htm)). It was a host's courtesy and a servant's job: "you gave me no water for my feet" ([Luke 7:44](https://bible-api.com/luke+7:36-38,44-46?translation=web)). Diners reclined on the left side on couches with the feet pointing away from the table ([Triclinium](https://en.wikipedia.org/wiki/Triclinium)), so He works round the OUTSIDE (my inference). One scholar argues the Last Supper was simpler floor-level dining ([Grey, BAS](https://www.biblicalarchaeology.org/daily/biblical-topics/laying-out-the-last-supper/)). Byzantine icons: Christ at the left with the towel, Peter seated at the right with his feet in the basin, one hand raised to his head for "not my feet only but also my hands and my head" ([Open University](https://www.open.edu/openlearn/mod/oucontent/view.php?id=139104&section=4)).
- **Mechanics.** Work at floor level means kneeling (knee bent 90° or more) with the trunk bent 30° to 50° [M] (ss) [floor-work posture study](https://link.springer.com/doi/10.1007/s00420-014-0946-5). Basin 30 to 45 cm in front of the knees. A real wash and dry takes about 40 to 60 s a foot; show 3 to 4 s. Pouring heights are in `15_CONTACT_RESEARCH.md`.
- **Keys.** (1) Kneel on one knee (4.3, steps 1 to 4). (2) One hand cups the heel and lifts the foot over the basin; 12 f. (3) The other hand scoops and pours water over the instep, twice, 10 f each, the water falling on a gravity arc. (4) Both hands rub: the foot moves a little with each stroke (it is not rigid); 20 to 30 f. (5) The towel end is drawn from the waist; the foot is wrapped and pressed, not scrubbed; 20 f. (6) The foot is set down; He looks UP at the disciple; hold 24 f. That upward look is the beat.
- **Leads.** The hands. The head follows the hands, then lifts.
- **Silhouette.** Profile two-shot: the kneeling figure low at the left, the seated or reclining figure higher at the right, the foot and basin in clear space between them. The towel hanging from the waist is the identifying shape.
- **Mistakes.** The disciple standing. Christ's head lower than the foot (grovelling). The basin floating or the size of a bucket. The reach limit: the big head makes the kneeler top-heavy; keep the trunk lean under 35°.
- **Holy.** It is already the holy version. Keep His back long, movements unhurried (each stroke 10 to 12 f), and give Peter the big reaction: the drawn-back foot, the hand to the temple.

## 4.13 Anoint: the head, and the feet

- **Text / art.** Kings and priests: Samuel "took a flask of oil and poured it on his head" (1 Sam 10:1, nr); "the horn of oil" (1 Sam 16:13, nr); oil "running down on the beard, on the beard of Aaron, running down on the collar" (Ps 133:2, nr). At Bethany a woman with an alabaster flask of pure nard "broke the flask and poured it over his head" as He reclined ([Mark 14:3](https://biblehub.com/text/mark/14-3.htm)). In John, Mary takes a *litra* of nard, anoints His FEET and wipes them with her hair ([John 12:3](https://biblehub.com/text/john/12-3.htm)). In Luke a woman wets His feet with tears, wipes them with her hair, kisses them and anoints them ([Luke 7:38](https://bible-api.com/luke+7:36-38,44-46?translation=web)). These are separate accounts.
- **Objects.** An alabastron has a narrow body, a rounded end, a narrow neck and a wide flat lip, with no foot; 8 to 20 cm tall ([Alabastron](https://en.wikipedia.org/wiki/Alabastron)), so 32 to 80 units: it fits in one hand. That the neck is what gets snapped is the usual reading (nr). A Roman pound is 328.9 g ([Roman units](https://en.wikipedia.org/wiki/Ancient_Roman_units_of_measurement)), about a cupful. A horn is 25 to 40 cm (E).
- **Keys, head (a king).** (1) The one anointed kneels or bows (reach limit 2). (2) The prophet raises the horn in the right hand above and just in front of the crown; left hand open below it or on the shoulder; 14 to 18 f. (3) Tilt: the horn tips slowly, 10 to 14 f, the body leaning the other way a little. (4) The oil falls as a thin stream for 20 to 30 f, lands on the crown, runs down the hair to the brow and beard over the next 30 to 40 f. The anointed one's eyes close; the shoulders drop. (5) The horn rights; the free hand is laid on the head; hold 30 f.
- **Keys, feet (Luke 7 / John 12).** (1) She comes from behind the couches and kneels at His feet (profile). (2) Head bowed low; the hair falls forward; the shoulders shake (4.20). (3) The flask is opened or broken with a small sharp twist, 3 to 4 f, with a crack sound. (4) Pour with one hand, the other cupped under the heel; 20 f. (5) She gathers her hair in one hand and draws it along the foot, twice, 14 f each. (6) Hold: bowed, still.
- **Leads.** The hands; for the woman, the head going down leads everything.
- **Silhouette.** Head anointing: front or three-quarter, the horn held high and clear of both heads, the stream visible against a dark background. Feet: profile, low, the long hair as a clear shape.
- **Mistakes.** Pouring from an open jar when Mark says she broke it. Mixing head and feet in one scene. Oil with no weight (it should run and drip). The woman standing.
- **Holy.** Christ, being anointed, is still: reclining, head inclined 5° toward her, one hand opening palm-up toward the critics on "Leave her alone".

## 4.14 Lay on hands (healing, blessing, ordination)

- **Text / art.** Blessing: Jacob "stretched out his right hand and laid it on the head of Ephraim" (Gen 48:14; he crosses his hands, nr). Ordination: Num 27:18–23; Acts 6:6; 13:3; 1 Tim 4:14 (nr). Healing: "he laid his hands on every one of them" (Luke 4:40, nr); on the eyes, twice (Mark 8:23–25, nr); Ananias on Saul (Acts 9:17, nr). Sacrifice: both hands on the animal's head ([Mishnah Menachot 9:8](https://www.sefaria.org/Mishnah_Menachot.9.8)), pressed "with all his power" ([Maimonides](https://www.sefaria.org/Mishneh_Torah,_Sacrificial_Procedure.3.13)). In catacomb art Christ heals the blind by touching the eyes with the right hand; for raising Lazarus and the loaves He is given a thin staff ([BAS](https://www.biblicalarchaeology.org/daily/people-cultures-in-the-bible/jesus-historical-jesus/jesus-holding-a-magic-wand/)).
- **One hand or two.** Healing in the Gospels: usually "hands", plural, or a touch of the affected part. Blessing children: hands, plural ([Mark 10:16](https://biblehub.com/text/mark/10-16.htm)). A patriarch's blessing: the right hand. Ordination: hands, plural.
- **Mechanics.** A light touch reach of 30 to 60 cm takes 0.5 to 0.6 s [M] [Gutteling 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3050920/); a careful one 1.5 to 2 times longer, with the speed peaking early and a slow approach (E). The reach limit: the receiver's head must be low (4.0).
- **Keys.** (1) He looks at the person; the person kneels or bows; 12 f. (2) The hand rises from the side, palm down, fingers together and slightly cupped; it travels up and over on an arc, never straight at the face; 14 to 18 f. (3) The last 30 units take 6 to 8 f (the slow approach). (4) Contact: the hand settles its weight; the receiver's head dips 2 to 3 units under it and the eyes close; 4 f. (5) Hold 36 to 60 f. Stillness. For healing: the change happens under the hand (the back straightens, the colour returns). (6) The hand lifts off slowly, 10 f, and stays near for 6 f before it lowers.
- **Leads.** The eyes, then the hand. The receiver's reaction comes 4 to 6 f after contact.
- **Silhouette.** Profile or three-quarter two-shot with a height difference. The arm makes a bridge between two separate bodies; keep sky under the arm. The hand on the crown must not hide the receiver's face.
- **Mistakes.** Patting. A hand hovering above the head and never landing. A hand over the face. Fingers spread like a claw. The receiver not reacting to the weight.
- **Holy.** This is a holy action; the dials are already slow. For ordination: both hands, the ordained kneeling, the bishop's head bowed in prayer, hold 45 f.

## 4.15 Carry a cross-beam

- **Text / art.** John: Jesus went out "bearing his own cross" (19:17, nr). The Synoptics: Simon of Cyrene was made to carry it "behind Jesus" ([Luke 23:26](https://biblehub.com/text/luke/23-26.htm)). Roman writers describe the condemned carrying the cross-beam (*patibulum*) with the arms stretched out and fastened along it "across his breast and shoulders as far as his wrists" while being whipped ([Dionysius of Halicarnassus 7.69](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Dionysius_of_Halicarnassus/7C*.html)). Scholars disagree on how general this was ([van Wingerden, NTS 2020](https://www.cambridge.org/core/product/6CFB251146E39995D5A088540E4DCFDA/core-reader)).
- **Weight.** "The weight of the entire cross was probably well over 300 lb (136 kg)"; "only the crossbar was carried"; the patibulum, "weighing 75 to 125 lb (34 to 57 kg), was placed across the nape of the victim's neck and balanced along both shoulders. Usually, the outstretched arms then were tied to the crossbar." [M] (the authors' own estimate in a medical review, not a weighing) [Edwards, Gabel and Hosmer 1986, JAMA](https://pubmed.ncbi.nlm.nih.gov/3512867/) ([text](https://www.catholicculture.org/culture/library/view.cfm?recnum=252)). No source gives its length; 1.5 to 1.8 m is a common guess (nr). On this rig the two arms span about 570 units, so a beam tied "as far as the wrists" must be at least about 600 units (1.5 m).
- **Mechanics.** 34 to 57 kg is 50 to 80 % of a 70 kg man: far above studied backpack loads. A pack of 15 % body weight already adds 4.7° of forward lean [M] [Grigg et al. 2025](https://www.mdpi.com/2075-4663/13/10/350). Very heavy loads raise step rate and time on two feet [M] (ss) Harman 2000. Estimate for the beam: lean 8° to 15° (less than a pack because it sits over the spine), speed down to about 0.9 m/s or less, steps short (45 to 55 % of normal), each foot planted flat, the head pushed forward and down under the beam, the beam yawing a few degrees with each step and dipping on the side of the stepping foot.
- **Keys (a walk cycle under the beam).** Use `planRoute` with `load: 'beam'`. Step time 22 to 28 f. On each plant: the body sinks 6 to 10 units and takes 4 to 6 f to push back up; the beam lags the shoulders by 2 to 3 f and overshoots; the rope-tied hands do not swing. Every 3 to 5 steps a longer stance (a stagger), with a correcting half-step.
- **Keys (a fall under it).** Not in the Gospels (tradition; label it so). If shown: a knee buckles (4.2), the tied arms cannot break the fall, so the beam end hits the ground first and the body pivots on it.
- **Leads.** The beam. The body follows the beam's inertia.
- **Silhouette.** Front or three-quarter: the beam is a strong level bar across the top of the figure with the head bowed under and in front of it. Its ends must be inside the frame. The titulus is carried by a soldier ahead (Edwards).
- **Mistakes.** The whole Latin cross dragged by its foot (later art). A beam that weighs nothing (upright back, normal stride). Hands gripping the beam from below like a barbell when the sources say tied arms.
- **Holy.** Christ: suffering is shown by weight and breath, never by a contorted face. Eyes open and forward or lowered; mouth closed or slightly parted for breath; the `anguish` expression at most. No squash on the footfalls; the sink stays under 8 units. Simon behind Him is the one who can show strain.

## 4.16 Bless children

- **Text / art.** "He took them in his arms and blessed them, laying his hands on them" ([Mark 10:16](https://biblehub.com/text/mark/10-16.htm)): *enankalisamenos* (in the crook of the arms), *kateulogei* (blessed warmly, again and again), hands plural. The disciples had rebuked the people (Mark 10:13, nr).
- **Mechanics.** A child's head top is well inside the reach limit. A 3 to 5 year old weighs 14 to 18 kg (4.9).
- **Keys.** (1) He sits, or goes down on one knee, to their height; 30 f. (2) He opens one arm; a child steps in; the arm closes round the shoulders; 16 f. (3) The other hand rises over the child's head on an arc and settles on the crown; 16 f; the child's head dips 2 units; the child looks up. (4) Hold 30 to 45 f; His lips move if these are His words. (5) The hand lifts; the next child. Vary each one: a hand on the head, a hand on the cheek, a child on the knee.
- **Leads.** His eyes go to each child first.
- **Silhouette.** Seated three-quarter: His head highest, children's heads at different heights around Him, each one separate. Not a row.
- **Mistakes.** Blessing from standing height over tiny children (distant). All children the same height and pose. Children sized to the adult head.
- **Holy.** A warm smile is right here (`face.smile` stays small). His eyes are on the child, not the camera, until the last line.

## 4.17 Break bread

- **Text / art.** He "looked up to heaven and said a blessing and broke the loaves" (Mark 6:41, nr). "He took the bread and blessed and broke it and gave it to them" (Luke 24:30, nr; they knew Him in the breaking). 1 Cor 11:23–24 (nr). Loaves were flat and round, broken, not cut; modern Near-Eastern equivalents are about 18 cm across and 1 to 2.5 cm thick (ss) [Loaf](https://www.jw.org/en/library/books/Insight-on-the-Scriptures/Loaf/). In the "Fractio Panis" fresco in the Priscilla catacomb a bearded man at the end of the table, head thrown back, has "his arms stretched out in front of him" breaking a small loaf, with a cup, fish and baskets before him ([Fractio Panis](https://en.wikipedia.org/wiki/Fractio_Panis)).
- **Mechanics.** A flat loaf 18 cm across is 72 units: held in two hands, thumbs on top at the middle, fingers under. It bends, then tears with a ragged edge; the halves hinge apart at the bottom.
- **Keys.** Four verbs, four poses. (1) TOOK: both hands lift the loaf from the table to chest height; 14 f. (2) BLESSED: the loaf is held still at chest height or raised slightly; the eyes lift (8° to 10°); hold 30 f; the lips move. (3) BROKE: thumbs press down and the hands rotate apart, 5 to 7 f, the halves opening like a book by 40 to 60 units; a soft crust sound; crumbs fall on gravity arcs. Hold 14 f. (4) GAVE: one half goes out on a level forearm, palm up, to the person; the eyes go to that person first; 14 to 18 f; hand-over as in the contact research.
- **Leads.** For "blessed", the eyes. For "broke", the thumbs and wrists.
- **Silhouette.** The loaf is in front of the chest, so the break itself fails black-fill. Lift it to upper-chest height with the elbows out and down, so the two elbows and the opening gap between the halves read; or frame an insert (the project's rule for small named objects). The GIVE is the silhouette pose: an arm out with a half-loaf.
- **Mistakes.** A tall leavened loaf sliced with a knife. A snap in 1 frame with no bend. A loaf the size of the head. Breaking without the upward look first.
- **Holy.** This is Christ's own action. The upward look is calm, not theatrical; the break is unhurried (7 f, not 3). At Emmaus the hero beat is the disciples' eyes opening 6 to 8 f after the break.

## 4.18 Raise a hand: to command silence, or a storm

- **Text / art.** To a crowd: Peter "motioning to them with his hand to be silent" ([Acts 12:17](https://biblehub.com/text/acts/12-17.htm)), *kataseisas tē cheiri*, a downward shake or wave of the hand; the same word in Acts 13:16, 19:33, 21:40 (nr). To the storm: He "rebuked the wind and said to the sea, Peace! Be still!" (Mark 4:39, nr): the text gives words only; the raised arm is art's addition. Roman art has the speaker's *adlocutio*: the right arm stretched out, weight on one leg ([Adlocutio](https://en.wikipedia.org/wiki/Adlocutio)). Quintilian: the hand never above the eyes; the gesture moves from left to right; never the left hand alone ([11.3.112, 106, 114](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Quintilian/Institutio_Oratoria/11C*.html)).
- **Keys, silence.** (1) He steps up or forward; eyes sweep the crowd; 12 f. (2) The right arm rises forward to shoulder height, palm DOWN and out, fingers together; 12 to 14 f. (3) Two or three small downward presses of the hand, 6 to 8 units each, 8 f apart: that is the "shake". (4) Hold; the crowd's noise drops over the next 20 to 30 f; listeners turn toward him one after another, not together.
- **Keys, storm.** (1) He rises in the pitching boat, feet planted wide; the boat's motion goes on under Him while His head stays level (the head-stable rule). (2) The right arm goes out toward the wind, level with the shoulder, palm facing the storm; 14 to 18 f. (3) On "Peace": a firm 10-unit press of the palm. (4) Hold 45 f while the wind, waves and cloth die away in that order (cloth last). His robe keeps blowing after His arm is still, then settles.
- **Leads.** Eyes, then the arm from the shoulder.
- **Silhouette.** Profile or three-quarter, the arm a clean level line out of the body, at |x| up to 270. Palm seen edge-on or facing the threat. For the storm the dark sky behind the arm, then light.
- **Mistakes.** A stop-sign hand in front of His own face. Arm overhead (reads as hailing someone). The storm stopping on the same frame as the gesture (give it 1 to 2 s).
- **Holy.** Level arm, no lean, no overshoot, face calm and firm (holy zeal at most). The disciples do the fear; He does not hurry.

## 4.19 Beckon, call

- **Text / art.** The fishermen "signalled to their partners in the other boat" ([Luke 5:7](https://biblehub.com/text/luke/5-7.htm)), *kateneusan*, they nodded or made a sign. "Follow me" (Matt 4:19, nr).
- **Practice.** In today's Arab world one beckons with the palm DOWN, fingers scooping inward; palm up with a curling finger is rude (ss) [Culture Trip](https://theculturetrip.com/asia/united-arab-emirates/articles/11-common-gestures-people-use-in-arab-countries). This is modern custom, not evidence for the first century; it is still the safer choice.
- **Keys.** (1) Eye contact; a small lift of the chin; 6 f. (2) The arm extends toward the person, half-bent, palm down, at chest to shoulder height; 10 f. (3) The fingers and hand scoop toward the body, 5 to 6 f in, 7 to 8 f back out; two or three times. The forearm rocks a little from the elbow each time; the head gives a small sideways tilt toward "here". (4) Finish with the hand opening palm-up toward the place to come to; hold 14 f.
- **Leads.** The eyes and chin; then the wrist leads the fingers.
- **Silhouette.** Arm out to the side at 45°, clear of the body. A far-off call (boat to boat) uses the whole arm overhead in a wide arc, 20 to 24 f a sweep.
- **Mistakes.** One curling index finger. A mechanical, even waving. No look first.
- **Holy.** "Follow me" is not a scoop. Christ looks, extends an open hand palm-up toward the man, holds it 20 f, then turns and walks; the turn is the invitation.

## 4.20 Weep (hands to the face, bowed)

- **Text / art.** "Jesus wept" (John 11:35, nr). Peter "went out and wept bitterly" (Luke 22:62, nr). The woman "weeping… began to wet his feet with her tears" ([Luke 7:38](https://bible-api.com/luke+7:36-38,44-46?translation=web)).
- **Mechanics.** A sob is a spasm of the diaphragm on the in-breath with the throat closing; sobs repeat about once a second, one per breath [M] (ss) Provine, via [The Marginalian](https://www.brainpickings.org/2012/09/07/curious-behvaior-provine/). Adult crying episodes last minutes: about 6 min for women, 2 to 3 for men [M] (ss) Vingerhoets, via [APA Monitor](https://www.apa.org/monitor/2014/02/cry). The body cues of sadness: head down, sinking, arms to the upper body, passive weight (section 3c). No measured shoulder-shake rate was found.
- **Keys.** (1) The face goes first: inner brows up, lower lip presses; the eyes shine; 8 to 12 f. (2) The head lowers 20° to 30°; the shoulders round forward and in; the chest sinks 6 to 10 units; 16 to 20 f. (3) One hand rises to cover the eyes and brow, or both hands to the face, fingers together; 12 to 14 f; elbows stay low and close. (4) Sobs: every 28 to 34 f the shoulders jerk UP 5 to 8 units in 2 to 3 f and fall back over 8 to 10 f; group them in twos and threes with a long shaky breath between. The head nods 1° to 2° with each. (5) A tear may fall on a gravity path, one at a time.
- **Leads.** The face, then the head; the hands come last.
- **Silhouette.** Hands on the face fail black-fill. The read comes from the whole shape: a closed C, head sunk between raised shoulders, elbows as two points close to the body. Turn the figure 30° to 45° so the bowed neck shows. One hand to the face and the other arm wrapped across the waist reads better than two hands up (no twin).
- **Mistakes.** Smooth sine-wave bobbing. Shoulders shaking with no breath. Big open-mouthed wailing (the project bans it). Exaggeration: it does not help sadness [M].
- **Holy.** Christ at Lazarus' tomb: standing, head bowed 10° to 15°, eyes closed, ONE tear, one hand at His chest or at His side; a single slow breath; no sobs; hold 45 f. The Theotokos at the cross: one hand to her cheek, the other open toward her Son, as in the icons.

## 4.21 Beat the breast

- **Text / art.** The tax collector "beat his breast, saying, God, be merciful to me, a sinner" (Luke 18:13, nr). The crowds at the cross "returned home beating their breasts" (Luke 23:48, nr). Nahum 2:7 has women "beating on their breasts" ([Timbrel](https://en.wikipedia.org/wiki/Timbrel) mentions the verse).
- **Mechanics.** No study found. From the arm's reach: the hand goes to the upper chest left of centre (the heart), from a start 100 to 140 units out; a strike takes 4 to 5 f and rebounds 20 to 30 units. A closed fist with the thumb side or the flat of the fingers landing.
- **Keys.** (1) He stands apart, head down 20° to 25°, eyes down; hold. (2) The right hand closes and lifts out and forward, elbow rising; 6 to 8 f. (3) Strike: 4 to 5 f in on an arc; on contact the chest gives 2 to 3 units and the head nods 2°; a dull thump. (4) Rebound 6 f and hold 8 to 12 f. (5) Repeat two or three times at an uneven rhythm (about one every 30 to 40 f), in time with the words. (6) The fist stays on the chest; the head sinks lower.
- **Leads.** The elbow leads the fist out; the fist leads in.
- **Silhouette.** In front of the body again. Show it three-quarter so that at the top of each wind-up the fist and elbow come OUTSIDE the body outline by 40 units or more; the strike then travels visibly back into the shape.
- **Mistakes.** Tapping. Gorilla chest-drumming with both fists (twin, and comic). Looking up while doing it (the text says he would not).
- **Holy.** Not used by holy figures. Mourning women at the cross: a slower, single strike and hold.

## 4.22 Cover the mouth in astonishment

- **Text / art.** "Look at me and be appalled, and lay your hand over your mouth" (Job 21:5, nr); nobles "laid their hand on their mouth" (Job 29:9, nr); "I lay my hand on my mouth" (Job 40:4, nr); Mic 7:16; Prov 30:32 (nr). In Scripture it is a sign of awe and of choosing silence, not a gasp.
- **Mechanics.** Awe on the face: lips apart 86 %, jaw drop 80 %, inner brows up 78 %, head forward 27 %, and a visible in-breath [M] (section 3c). The hand travels about 150 units to the mouth in 8 to 12 f.
- **Keys.** (1) See it: the body STOPS mid-action; eyes widen; a breath in lifts the chest 4 units; 6 to 8 f. (2) The lips part. (3) The hand rises, fingers together and relaxed, and comes to rest lightly over the mouth and chin, 10 to 12 f; it arrives 4 to 6 f AFTER the mouth has opened, and hides it. (4) The head comes forward 3 units; hold 24 to 36 f, eyes fixed, no blinks for the first 20 f. (5) The hand slides down to the chest.
- **Leads.** Eyes, breath, then the hand.
- **Silhouette.** The mouth is low on the big face, so the hand is inside the head shape: black-fill fails. Rescue it with the elbow (raised and out to the side as a clear point), a 30° turn, and skin-on-skin edges kept by the outline. The EYES above the hand carry it; this is a close-shot pose, MCU or tighter.
- **Mistakes.** Both hands slapped to the cheeks (comic). The hand arriving before the gasp. Eyes darting (awe stares).
- **Holy.** Rare. A saint before a vision may do the slow Job version: the hand laid on the mouth as a choice, eyes lowered.

## 4.23 Fall back, struck down

- **Text / art.** The arresting party "drew back and fell to the ground" ([John 18:6](https://biblehub.com/text/john/18-6.htm)). Saul "fell to the ground"; it was about noon; "we had all fallen to the ground" ([Acts 22:6–11](https://bible-api.com/acts+22:6-11?translation=web); [26:13–14](https://bible-api.com/acts+26:12-14?translation=web)). There is NO horse in Acts; it enters art around the 14th century ([Conversion of Paul](https://en.wikipedia.org/wiki/Conversion_of_Paul_the_Apostle)). The guards "became like dead men" (Matt 28:4, nr). Daniel and John fall as though dead (Dan 10:8–9; Rev 1:17, nr).
- **Mechanics.** A backward fall takes about 0.7 s, at most about 0.75 s, from loss of balance to hitting the ground (Hsiao and Robinovitch 1998) [M] via [Le Goic et al. 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6262780); other studies give 0.7 to 1.2 s [M] via [Borrelli et al. 2019](https://pmc.ncbi.nlm.nih.gov/articles/PMC7054927). The pelvis comes down at about 3.2 m/s with bent knees, 3.5 m/s with straight knees; the hands hit at about 2 m/s, about 38 ms after the pelvis [M] (ss) [Tan et al. 2006](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_68611224). Squatting on the way down roughly halves the impact speed (a model). Arms start to react at 72 to 126 ms and are in place by about 530 ms [M] (same Borrelli and Le Goic papers).
- **Keys (Saul, on foot, at noon).** (1) The light: the set blows out from above over 2 f; hard top light; shadows shrink under the feet. (2) f 1 to 4: blink, head ducks, an arm starts up (4.7). (3) f 4 to 10: a step back that does not catch him; the heel slides; the trunk goes past the balance point. (4) f 10 to 22: the fall. The pelvis drops and travels back; the knees fold; the free arm reaches back for the ground. It SPEEDS UP all the way down (gravity), no ease-out. (5) f 22: the seat hits, then a hand, 1 f later, then the back rolls down over 4 to 6 f, the head last and held off the ground. Dust; shake 3 to 6 px over 5 f. (6) He lies propped on one elbow, the other forearm across his eyes; hold. Companions fall at offsets of 2 to 6 f each, in different directions.
- **Keys (the guards, "like dead men").** No reach, no catch: the knees buckle (4.2) and the body goes down limp and sideways, 0.6 to 0.7 s, with a second small bounce of the head and arm.
- **Leads.** The head and chest go back first; the pelvis follows; the feet leave last.
- **Silhouette.** Profile. The falling figure is a backward C, then an L on the ground. Keep the reaching arm and the shielding arm at different heights. On the ground, the propped elbow makes a triangle of space under the chest.
- **Mistakes.** A horse. An eased, floating descent. Landing flat like a plank with no order of contact. Everyone falling in step. Night instead of noon.
- **Holy.** Holy figures are not struck down. Daniel and John in visions sink to their knees and forward onto their faces (4.4) over 40 to 50 f, and a hand is laid on them (Rev 1:17).

## 4.24 Rise from the ground, healed

- **Text / art.** "Rise, pick up your bed and walk"; he "immediately rose" (Mark 2:11–12, nr). Jesus "took him by the hand and lifted him up, and he arose" (Mark 9:27, nr). The lame man "leaping up, he stood and began to walk… walking and leaping and praising God" (Acts 3:8, nr). Dura-Europos (about 232) paints the paralytic carrying his bed with Christ above ([Dura-Europos church](https://en.wikipedia.org/wiki/Dura-Europos_church)).
- **Mechanics.** Time to stand from lying on the back: children 1.0 to 1.6 s; young adults 2.6 to 3.7 s; healthy older adults 4.1 to 5.7 s; frail residents 17 s [M] [supine-to-stand review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7460168). Older adults: 50 % go through a half-kneel (4.0 s), 32 % push up from all fours (6.3 s), 18 % roll over (3.7 s) [M] [Stutzenberger et al. 2025](https://pmc.ncbi.nlm.nih.gov/articles/PMC12452367/). Young adults sit up, crouch and stand, with both sides moving alike. Being pulled up by the hand: see `15_CONTACT_RESEARCH.md`.
- **Keys.** The story is the CHANGE in how he moves. (1) Before: he moves like the frail (slow, staged, one part at a time). (2) The word. A stillness of 10 to 14 f. Then the eyes open wide and look at the limb. (3) Test: he flexes the hand or foot; 12 f; a breath of surprise. (4) Rise like the young: sit up 14 to 18 f, feet tuck 8 f, stand 16 to 20 f; total about 2.5 to 3 s, the speed of a healthy young adult. Do not make it faster than that: under 2 s is a child. (5) At the top, an overshoot onto the toes and a settle; the hands open at the sides; he looks at his legs, then at Christ. (6) Then the first steps, short and careful, becoming long (use the route planner: short first steps).
- **Leads.** The eyes (to the healed part), then that part, then the chest.
- **Silhouette.** Three poses that must each read: lying (a low line), half-way (a zig-zag: seated or half-kneel, one hand on the ground), standing with arms open away from the body.
- **Mistakes.** Popping up in half a second. Rising the same slow way he lay down. No look at the limb. No reaction to Christ.
- **Holy.** Christ gives the hand palm-up (lower than the man's shoulder so the man reaches DOWN-to-up into it), does not haul, and steps back half a pace as the man stands. He is still while the man moves.

## 4.25 Kneel to worship (the Magi)

- **Text / art.** "Going into the house they saw the child with Mary his mother, and they fell down and worshipped him. Then, opening their treasures, they offered him gifts" ([Matt 2:11](https://biblehub.com/text/matthew/2-11.htm)): *pesontes prosekynēsan*, a house, a child, a full going-down. The order is: fall down, worship, THEN open the gifts. The earliest picture (Priscilla catacomb, mid-3rd century) shows three alike men in short belted tunics, cloaks, soft boots and peaked caps walking in a line toward the child on His mother's lap, gifts held out ([BAS](https://www.biblicalarchaeology.org/daily/biblical-topics/new-testament/witnessing-the-divine/)). They are shown "in profile, advancing in step"; crowns first appear in the 10th century ([Adoration of the Magi](https://en.wikipedia.org/wiki/Adoration_of_the_Magi)). The number is not in the text; early art has two, three or four.
- **Mechanics.** A reverent kneel is 4.3; full proskynesis is 4.4. Carrying a gift in both hands means no hand is free to help: the kneel is slower and the trunk stays more upright.
- **Keys.** (1) They enter and SEE; all three stop, at offsets of 4 to 8 f; a breath. (2) The first sets his gift down or holds it to his chest and kneels (60 to 80 f). (3) The second follows 20 to 30 f later, the third later still, each a different way (one knee, both knees, full prostration). (4) Heads bow; the first goes forward onto his hands (4.4). Hold. (5) He rises to his knees, opens the box lid on its hinge with one hand, and offers it forward on two level forearms, palms up, head still lowered.
- **Leads.** Eyes; then the oldest man's knees.
- **Silhouette.** Profile procession into a stepped group: three heads at three heights, falling toward the Child. Gifts held out in front of the bodies in clear space. The Child and Mother higher at the other side.
- **Mistakes.** Crowned kings at a stable on the night of the birth. All three kneeling in step. Gifts offered before they bow. Phrygian-cap Persians are the EARLY-art look; kings are medieval.
- **Holy.** The Theotokos is seated, upright, the Child on her lap facing them; her hand presents Him. The Child may raise a small hand toward them. Neither startles at strangers.

## 4.26 Cast a net

- **Text / art.** Peter and Andrew were "casting a net into the sea" ([Matt 4:18](https://biblehub.com/text/matthew/4-18.htm)): *amphiblēstron*, the circular cast net. It is "about 15 to 20 feet across" (4.5 to 6 m) with lead sinkers round the edge, thrown by one man, and lands "like a parachute" ([Christian History Institute](https://christianhistoryinstitute.org/magazine/article/fishers-of-fish)); Mendel Nun's figure is 6 to 8 m (ss). Other nets: the dragnet and the three-layer trammel net ([Jerusalem Perspective](https://www.jerusalemperspective.com/2451/)); see `15_CONTACT_RESEARCH.md` for hauling.
- **Mechanics.** The throw is like a big discus or Frisbee throw: load the net over the arm and shoulder, swing back, then turn and throw up and out at about 45° with spin so it opens into a circle; nets of 1 to 1.5 m radius are the easy ones [C] [Bass Pro guide](https://1source.basspro.com/news-tips/fishing-tackle/4246/cast-net-selection-and-throwing-part-2-2); (ss) [Outdoor Life](https://www.outdoorlife.com/fishing/how-to-throw-a-cast-net). Air time and sink rate: not found; about 0.7 to 1.0 s in the air for a 3 to 4 m throw. A full-size 4.5 m net is 1,800 units wide, more than the frame; draw it at 2.5 to 3 m and say so in the notes.
- **Keys.** (1) Stance: side-on to the water, feet wide, in the shallows or at the bow; the net gathered, part over the left forearm, part in the right hand, the hand line looped on the left wrist. (2) Wind-up: the hips and shoulders turn AWAY from the water, weight to the back foot, the net swinging behind; 10 to 14 f. (3) Throw: hips turn first, then chest, then the arm sweeps round level and releases at about 45° up; 6 to 8 f; the back heel lifts. (4) Follow-through: the arm carries across the body, the trunk leans out over the front foot 10° to 15°; the left hand lets the line run. (5) The net opens in the air from a rope to a disc over 10 to 14 f, hangs for 2 to 3 f, drops; the lead edge hits the water first in a ring of small splashes; the middle settles after. (6) He straightens and takes up the line, hand over hand.
- **Leads.** The hips, then the chest, then the arm, then the net (which lags the hand by 3 to 5 f).
- **Silhouette.** Profile or three-quarter from behind. The wind-up (a coiled twist with the net behind) and the release (a long diagonal from back foot to throwing hand, the net streaming off it) are two of the best silhouettes in the list.
- **Mistakes.** Throwing it like a ball. A net that is already a flat disc in the hand. No twist of the body. The net landing with no weight.
- **Holy.** The apostles are working men here: full body mechanics are right. Christ on the shore watches; He does not cast.

## 4.27 Sow seed

- **Text / art.** "A sower went out to sow" (Mark 4:3, nr). Seed was broadcast by hand. Whether sowing came before ploughing in Palestine is disputed ([NTS note](https://www.cambridge.org/core/journals/new-testament-studies/article/abs/order-of-sowing-and-ploughing-in-the-parable-of-the-sower/0CCFBCDA30B28506E94E6FCACD271170), abstract).
- **Mechanics.** Seed is taken by the handful and thrown with a level, half-circle sweep of the arm; the breadth of one cast is about 6 ft, 1.8 m [C] (J. C. Loudon, quoted in [Dictionary of Modern Gardening](https://chestofbooks.com/gardening-horticulture/Dictionary/Broadcast.html)). That is 720 units, a third of it each side of the arc's centre. The classic rhythm of one cast for every two steps was not found in a source; at 100 to 110 steps a minute it gives a cast every 1.1 to 1.2 s (33 to 36 f). The seed is carried in a bag slung on the left hip or in a fold of the cloak held by the left hand (nr).
- **Keys (a loop of 2 steps, 34 f).** (1) Left foot steps: the right hand dips into the bag at the left hip; 8 f. (2) Right foot swings: the hand draws back across the body, closed; 6 f. (3) Right foot plants: the arm sweeps out, level, from left to right in a wide arc, the hand opening through the middle third so the seed leaves in a fan; 8 to 10 f, fastest in the middle. (4) Follow-through past the right hip, hand open and relaxed, as the left foot steps; 6 f. Then back to the bag. The head follows the hand out and returns to the path. The seed flies on gravity arcs and lands 1 to 3 m away, some on the path, the rocks, the thorns.
- **Leads.** The step leads the arm; the upper arm leads the wrist; the wrist flicks last.
- **Silhouette.** From the front the sweep comes at the camera and reads badly. Stage three-quarter or profile, walking across frame, the arm at full stretch away from the body at the end of each cast, the seed a visible spray against a darker field.
- **Mistakes.** Dropping seed from a still hand. Throwing overarm. Arm and leg on the same side moving together. The bag weightless.
- **Holy.** Not a holy figure's action (it is the parable's picture). Keep the sower an ordinary farmer.

## 4.28 Carry a lamb on the shoulders

- **Text / art.** "When he has found it, he lays it on his shoulders, rejoicing" (Luke 15:5, nr). The Good Shepherd image borrows the ancient *kriophoros*: the animal across the shoulders, "secured by forelegs and rear legs" in the bearer's grip ([Kriophoros](https://en.wikipedia.org/wiki/Kriophoros); [Good Shepherd](https://en.wikipedia.org/wiki/Good_Shepherd)). Dura-Europos has a shepherd with a ram on his shoulders and the flock in front ([Dura-Europos church](https://en.wikipedia.org/wiki/Dura-Europos_church)). On the Vatican statuette the lamb's legs and both arms are 18th-century restorations, so do not copy its grip as ancient ([Statuette](https://en.wikipedia.org/wiki/Statuette_of_the_Good_Shepherd)). In catacomb paintings one sees both grips: a pair of legs in each fist at the chest, or all four legs in one hand (nr).
- **Mechanics.** Local Awassi lambs weigh about 4.5 kg at birth, 17 to 18 kg at two months, 24 kg at four months [M] (ss) [FAO monograph](https://www.fao.org/4/aj003e/AJ003E06.htm). A 17 to 24 kg lamb is 25 to 35 % of the man's weight: lean forward about 4° to 6°, head pushed forward under the animal's belly, steps a little shorter. A live lamb shifts and lifts its head.
- **Keys (lifting it on).** (1) Kneel on one knee beside it; one arm under the chest, one under the rump; 20 f. (2) Lift to the chest; stand, legs first; 24 to 30 f. (3) Swing it up and round the back of the neck, head ducking under, in one arc; 14 to 18 f; the lamb's legs trail and flop. (4) Hands catch the legs, front pair on one side of the chest and hind pair on the other; settle: the shoulders sink 4 to 6 units and come back. (5) Walk (route planner, `load`). The lamb's head bobs a beat behind each step; its ears lag again.
- **Leads.** The legs, in the lift; then the lamb's mass leads the man's shoulders.
- **Silhouette.** Front view works well for once: a wide yoke shape across the shoulders, the lamb's head to one side of the man's head with space between, the hooves held at the chest with elbows out. Check the big head against the lamb: the lamb must sit BEHIND and beside the head, not across the face.
- **Mistakes.** A lamb the size of a cat or a sheep the size of a pony (size it to the body, not the head). A rigid lamb. Hands empty at the sides while it balances by magic.
- **Holy.** Christ as the Good Shepherd: upright (lean under 5°), face calm and glad, eyes toward the viewer or the path. No strain.

## 4.29 Draw water from a well

- **Text / art.** "Sir, you have nothing to draw water with, and the well is deep" (John 4:11, nr; *antlēma*, a drawing bucket). Rebekah "went down to the spring and filled her jar", carried it on her shoulder and "let down her jar upon her hand" to give a drink ([Gen 24:15–20](https://bible-api.com/genesis+24:15-20?translation=web)). Jacob's Well was measured at 41 m deep in 1935 and over 20 m today ([Jacob's Well](https://en.wikipedia.org/wiki/Jacob%27s_Well)). Dura-Europos paints a woman lowering ropes into a well ([Dura-Europos church](https://en.wikipedia.org/wiki/Dura-Europos_church)).
- **Mechanics.** No measured pull data found. Estimate: hand-over-hand pulls of about 0.6 m, one a second, so 0.6 m/s; a full leather bucket or small jar 8 to 12 kg. From 30 to 40 m that is 50 to 70 s. So ALWAYS cut: show the lowering, cut away, come back for the last three pulls.
- **Keys (a pull, 28 to 32 f each).** (1) Stand side-on at the kerb, feet apart, one foot braced against the stone. (2) The top hand reaches forward and down the rope; grip; 8 f. (3) Pull: the hips sit back, the trunk leans back 10° to 15°, the arm draws the rope to the hip; 10 to 12 f; the rope is straight and taut below the hands, slack and coiling behind. (4) The other hand reaches past it; the load passes from hand to hand with a small dip of 3 to 4 units. (5) At the top: both hands grab the bucket, a heave onto the kerb, water slops over the rim on a gravity arc; the shoulders drop; a breath.
- **Leads.** The hips, sitting back; the arms are ropes, the body is the engine.
- **Silhouette.** Profile: figure leaning back, rope a straight diagonal to the well mouth, clear space between the body and the rope. The well kerb low (knee to mid-thigh height) with a worn groove.
- **Mistakes.** Pulling with the arms only, body upright. A rope with no tension. A windlass and crank on a first-century village well (not attested for Jacob's Well; nr). A bucket that arrives in three seconds from a "deep" well with no cut.
- **Holy.** Christ sits by the well, tired from the journey (John 4:6, nr), and asks; He does not draw. Seated, one hand resting on the kerb, the other opening toward her as He speaks.

## 4.30 Dance for joy

- **Text / art.** David "danced before the LORD with all his might", wearing a linen ephod; Michal saw him "leaping and dancing": *mefazzēz* (leaping) and *mekarkēr* (whirling) ([2 Sam 6:14–16](https://bible-api.com/2+samuel+6:14-16?translation=web); [Hebrew](https://biblehub.com/text/2_samuel/6-16.htm)). Miriam "took a tambourine in her hand, and all the women went out after her with tambourines and dancing": *tof*, a hand frame-drum, and *meḥolot*, dances ([Exod 15:20](https://biblehub.com/text/exodus/15-20.htm)). Ancient figurines show only women with the hand-drum ([Timbrel](https://en.wikipedia.org/wiki/Timbrel)). A frame-drum of that kind has no jingles (nr).
- **Mechanics.** Elated joy in the body: jumping, rhythm, spreading, free flow, lightness; symmetrical repeated up-down arms; bouncing knees [M] (section 3c). Untrained young adults jump 29.9 cm (men) and 19.1 cm (women) from a standing dip [M] [Bchini et al. 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC9987144/). Hang time is 2√(2h/g): a 20 cm hop is 0.40 s (12 f), a 30 cm leap 0.49 s (15 f). A whole jump with its dip takes about 0.75 to 0.8 s [M] (section 2b). Folk circle dances run at roughly 125 to 150 beats a minute (ss, from recordings), so a beat every 12 to 14 f. A whirl takes about 1 to 2 s a turn.
- **Keys (David, a 4-beat phrase, 52 f).** Beat 1: step and dip (6 f down). Beat 2: LEAP: push off 3 f, in the air 12 to 14 f with the arms flung up and out and the head back 10°, land 2 f, sink 6 f. Beat 3: step-hop turning a quarter. Beat 4: whirl a half-turn with one arm high and one low, the ephod and hair flying out and arriving late. Vary each phrase; never loop it exactly.
- **Keys (Miriam).** The drum is held upright in the left hand at shoulder height, struck by the right fingers: a strike every beat (12 to 14 f) with a double on the fourth. Steps to the side in a line or ring; the hips and shoulders sway opposite; the women behind copy her a beat late.
- **Leads.** The feet and knees (the bounce). The arms and cloth follow.
- **Silhouette.** The leap at its top: arms wide and high at different heights, one knee up, the whole figure off the ground with a clear gap and a contact shadow shrinking below. The whirl: the robe as a bell.
- **Mistakes.** Arm-waving with planted feet. A floaty jump (the rise and fall must be a true parabola: slow at the top, fast at the ends). A modern tambourine with jingles. Men drumming in Miriam's group.
- **Holy.** David is a king and prophet but this is his scene; play it fully, without clowning: the face is glad and turned upward, not mugging. The Theotokos and Christ do not dance; their joy is the open arms and lifted face.

## 4.31 Cast a stone, drop a stone (John 8)

- **Text / art.** "Let him who is without sin among you be the first to throw a stone at her." Jesus bent down and wrote on the ground; "they went away one by one, beginning with the older ones" ([John 8:3–11](https://bible-api.com/john+8:3-11?translation=web)). The text never says they held stones or dropped them. Formal stoning in the Mishnah was not a crowd pelting: the condemned was pushed from a platform twice a man's height by the first witness; if he lived, the second witness dropped a stone on his chest; only then all the people ([Mishnah Sanhedrin 6:4](https://www.sefaria.org/Mishnah_Sanhedrin.6.4); Deut 17:7, nr).
- **Mechanics.** A trained overarm throw: front foot down to release 0.145 s; the hips peak first, then the chest, then the elbow, then the shoulder's inward spin; the arm's lay-back to release is 42 to 58 ms [M] [Seroyer et al. 2010](https://pmc.ncbi.nlm.nih.gov/articles/PMC3445080). Untrained release speeds were not found (about 15 to 20 m/s with a ball, less with a stone). A stone dropped from a hand at hip height (0.9 m) takes 0.43 s, 13 f, and lands at 4.2 m/s (physics).
- **Keys (the wind-up that is never thrown).** (1) The accuser steps forward, stone in the right hand, arm drawn back and up, elbow behind the shoulder, weight on the back foot; hold. This is a pure anticipation pose, held 30 f or more under tension. (2) The word lands. The eyes flick down, then to the neighbours. (3) The arm sags: the elbow drops first, then the hand, 14 to 20 f; the fingers loosen. (4) The stone falls, 13 f from hip height, speeding up all the way; a thud, a small bounce (restitution about 0.2), a puff of dust; no camera shake for a fist-sized stone. (5) He turns away, head down, the eyes leaving last; he walks. (6) The next man, 20 to 40 f later; the older first.
- **Leads.** The eyes (conscience), then the elbow giving way.
- **Silhouette.** The raised stone-arm is the strong pose: profile, stone clearly outside the head shape (|x| ≥ 165), the other hand pointing or clenched low. The let-go pose: the same man with the arm hanging and an open hand, the stone a separate shape in the air below it.
- **Mistakes.** Stones hurled and a woman hit (never shown; and not in the text). All the stones dropping together. Villain faces (the project's rule: serious, devout men).
- **Holy.** Christ stoops and writes with one finger, unhurried, head down, twice; when He rises He is the only one left with her. He looks at her from His own height: He straightens fully before speaking.

## 4.32 Kiss of greeting, kiss of betrayal

- **Text / art.** Greeting: the father "fell on his neck and kissed him" ([Luke 15:20](https://bible-api.com/luke+15:20-22?translation=web)); "Greet one another with a holy kiss" (Rom 16:16, nr); "you gave me no kiss" ([Luke 7:45](https://bible-api.com/luke+7:36-38,44-46?translation=web)). Betrayal: Judas "went up to him at once and said, Rabbi! And he kissed him" ([Mark 14:45](https://biblehub.com/text/mark/14-45.htm)); the verb *katephilēsen* is the strong form: kissed warmly, earnestly. "Would you betray the Son of Man with a kiss?" (Luke 22:48, nr). See [Kiss of Judas](https://en.wikipedia.org/wiki/Kiss_of_Judas).
- **Mechanics.** A greeting kiss in this world is cheek to cheek or on the cheek or neck during an embrace. Head-side and hug timings are in the contact research.
- **Keys (greeting).** As the embrace (4.1); at contact the heads pass to one side and the cheek touches; hold 14 to 20 f; often a second touch on the other side.
- **Keys (Judas), dignified staging.** (1) He comes out of the torch-lit crowd, quickly, ahead of the soldiers; eyes on Jesus, then away. (2) Hands rise to Jesus' shoulders or upper arms; 10 f. (3) He leans in to the cheek. STAGE IT so the kiss itself is hidden: Judas three-quarter from behind, his head covering the contact, or a cut to Jesus' eyes over Judas' shoulder. Hold 20 to 30 f (the verb is emphatic; it is not a peck). (4) Jesus does not move: no recoil, no return of the embrace; His eyes stay open and go to Judas' face as he draws back. (5) Judas' hands slide off; his eyes drop; soldiers' hands come in from the edges of frame.
- **Leads.** Judas' feet (he hurries), then his hands. Jesus leads nothing.
- **Silhouette.** Two heads close together: keep a sliver of torchlight between the two profiles until contact, and put Judas in shadow, Jesus lit. The grasping hands on the shoulders are the readable shape. Giotto's version wraps Jesus in Judas' cloak (nr).
- **Mistakes.** A lip kiss in close-up. A sneering Judas (play him tense, over-warm). Jesus flinching or glaring. A quick peck.
- **Holy.** As key (4): stillness, sorrow, open eyes. The `anguish` or `solemn` face; never contempt.

## 4.33 Thomas reaching out

- **Text / art.** "Put your finger here, and see my hands; and put out your hand, and place it in my side. Do not disbelieve, but believe." Thomas answered, "My Lord and my God!" ([John 20:25–28](https://bible-api.com/john+20:25-28?translation=web)). The text invites the touch and never says he touched. In art, the Ravenna mosaic has Christ raising His arm high to bare His side; Caravaggio (about 1601) puts the finger in the wound ([Doubting Thomas](https://en.wikipedia.org/wiki/Doubting_Thomas)).
- **Mechanics.** A plain reach of 30 to 60 cm takes 0.5 to 0.6 s [M] [Gutteling 2011](https://pmc.ncbi.nlm.nih.gov/articles/PMC3050920/). A hesitant, careful one is 1.5 to 2 times longer, 27 to 36 f, with the speed peaking early and a long slow approach; and it can stop.
- **Keys.** (1) Christ opens His right hand toward Thomas, palm up, the wound seen; then draws His mantle aside with the left, or lifts the right arm away from His side (the Ravenna gesture, kept below shoulder height); 20 f; hold. (2) Thomas: eyes go hand, side, face; a breath; the weight rocks back a little. (3) His right hand lifts from his side, index a little forward, the other fingers loosely curled; it travels half-way in 10 f and SLOWS. (4) The last third takes 16 to 20 f, with a tremor of 1 to 2 units; the hand stops 10 to 20 units short. Hold 20 f. (5) Either: the hand drops and he sinks to his knees (4.3 at speed, 40 f) with "My Lord and my God"; or one frame of touch seen from behind his shoulder, then the same. The text supports stopping short.
- **Leads.** The eyes; then the hand, with the body hanging back from it (the arm goes forward while the chest leans away: that conflict is the doubt).
- **Silhouette.** Profile two-shot with a clear gap between the two bodies, bridged only by Thomas' arm and Christ's offered hand. The gap closing is the suspense; keep it at least 24 units until the final beat.
- **Mistakes.** Thomas poking boldly. Christ pulling his hand in. A gory wound (show a mark, lit, not blood). The other disciples frozen (they lean, at offsets).
- **Holy.** Christ is patient and open: arm away from the side, eyes on Thomas, a small nod. His hand does not shake. No halo; the room's light comes from behind Him.

## 4.34 Peter steps onto the water and sinks

- **Text / art.** Peter "got out of the boat and walked on the water and came to Jesus. But when he saw the wind, he was afraid, and beginning to sink he cried out, Lord, save me. Jesus immediately reached out his hand and took hold of him" ([Matt 14:28–31](https://bible-api.com/matthew+14:28-31?translation=web)). Dura-Europos painted this scene about 232 ([Dura-Europos church](https://en.wikipedia.org/wiki/Dura-Europos_church)).
- **Mechanics.** A person who cannot stay up shows the "instinctive drowning response": arms out to the sides pressing down on the water, head tilted back, mouth at water level, body upright, unable to wave or call for long; it lasts 20 to 60 s before going under [M] (ss) [Instinctive drowning response](https://en.wikipedia.org/wiki/Instinctive_drowning_response). A sink rate was not found; from a small net downward force against drag, about 0.3 to 0.8 m/s. Pulled up by the hand, a body is nearly weightless in the water and the load grows as it leaves it, to about half body weight at the waist: the rescuer leans back and braces. Wrist grips are in the contact research.
- **Keys.** (1) Over the gunwale: he sits on it, swings one leg, tests the surface with a foot (a small ring spreads), puts weight on it; 40 to 50 f; both hands still on the boat. (2) Lets go, one hand at a time. Arms out wide for balance, knees soft, eyes locked on Jesus; short flat steps, the surface dimpling under each. (3) A gust: his cloak snaps; his EYES leave Jesus and go to the waves. That look is the cause. (4) Two frames later the next foot goes through. He drops to the knees in 8 to 10 f, to the waist in 12 more; arms slap out sideways onto the water; head back; "Lord, save me". (5) "Immediately": Jesus' hand is already coming. It closes on Peter's wrist 10 to 14 f after the cry. (6) The lift: Jesus' arm draws up and back, slight lean back (within His cap); Peter rises with water pouring off him, the weight growing as he comes out; 24 to 30 f. (7) They stand; the hand stays on the wrist.
- **Leads.** Peter's eyes, each time. In the rescue, Christ's hand.
- **Silhouette.** Profile: Christ upright on the surface at one side, Peter low and tilted at the other, the two arms meeting in clear sky between them: one diagonal from Peter's shoulder to Christ's. Water at the waist hides the legs (use the water mask, a faint hint only below the surface).
- **Mistakes.** Peter waving and shouting for a long time. Sinking like a stone in 3 f. Christ lunging or crouching. A flat sea in a storm. Legs clearly visible under water.
- **Holy.** Christ: feet on the water as on ground, robe blowing; one arm reaches down at about 45°, unhurried but with no delay; face calm, a touch of sorrow on "why did you doubt?".

## 4.35 The prodigal son before his father

- **Text / art.** "While he was still a long way off, his father saw him and felt compassion, and ran and embraced him [fell on his neck] and kissed him." The son begins his speech; the father cuts in with orders to the servants: the best robe, a ring for his hand, sandals for his feet ([Luke 15:20–22](https://bible-api.com/luke+15:20-22?translation=web)). There is no kneeling in the text; the kneeling son comes from Rembrandt ([Christian Century on the painting](https://christiancentury.org/artsculture/on-art/return-prodigal-son-rembrandt-harmenszoon-van-rijn-1606-1669), ss). The father RUNS and reaches the son first.
- **Mechanics.** The son: shame (head down and turned aside, shoulders slumped, chest narrowed, slow: section 3c) and hunger (thin, a dragging walk at about half speed). The father: an older man running (hitching up his robe with one hand; a short, effortful stride).
- **Keys.** (1) The father on the roof or at the gate: eyes narrow at the road, then widen; the body leans forward; 12 f. (2) He runs: robe gathered in one fist, 16 f a stride cycle or a little slower, arms uneven. (3) The son sees him coming and STOPS; his head drops; he begins to go down on one knee (the painters' kneel is allowed as an intention). (4) The father arrives before the knee lands and catches him: arms round the neck, the son's head on his shoulder; the impact rocks them 6 to 10 units; 6 f. (5) Hold 60 f or more: the father's hands spread on the son's back (the Rembrandt hands), the son's arms hang, then slowly come up. (6) The son speaks into his shoulder; the father lifts his head and calls over the son's shoulder to the servants, one arm still round him.
- **Leads.** The father's eyes, then his feet. The son's head.
- **Silhouette.** Before: a tall running shape and a small bent one with road between them. After: one joined shape with the father's head above and the son's head tucked to one side, both of the father's hands visible on the back. If the kneel is used (father standing, son on his knees, head against the father's chest), profile, with the son's worn bare feet toward the camera.
- **Mistakes.** The father waiting with folded arms. The son finishing his whole speech (the father interrupts). A neat, well-fed son. A two-second hug.
- **Holy.** The father stands for God the Father in the parable; give him holy dials in the embrace (no squash, full dignity) but NOT in the run: the run is the scandal and the point.

---

# 5. The hero moment

## 5a. What it is

- In film talk a "hero shot" is a shot composed to make one subject or one key story moment the whole focus, usually landed at the moment of reveal (ss) [shot glossary](https://library.fiveable.me/key-terms/directing/hero-shot). A "money shot" is the one the audience came for. No animation-studio definition with numbers was found. Working definition for this channel [E]: **the single action in a video that gets feature-film care: reference, hand-set keys, breakdowns, an arcs check, its own sound build and its own camera move.**
- **How many.** No source gives a count for shorts. [E] One per video, as the task says. The reasoning: "only one idea be seen by the audience at a time" [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf) applies to a whole 30 to 55 s video as well as to a frame; and silence or a big build "loses its effect" if overused [C] [Sound On Sound](https://www.soundonsound.com/techniques/sound-design-visual-media-radio). The hook at frame 0 is a separate thing (it must be instant); the hero moment sits at the turn or the payoff.

## 5b. How much more work it gets

Output per animator per week. [C] [Animator Island, How fast should you animate?](https://www.animatorisland.com/how-fast-should-you-animate/) (industry figures gathered by working animators, not studio data).

| Kind of production | Seconds of finished animation a week |
|---|---|
| Feature film, 3D, today | 3 to 4 |
| Disney features, film era | about 14 on average; the fastest 23 to 24 |
| The Jungle Book footage report | about 10 for the top animator; 2.6 to 5 for others |
| Direct-to-video | 12 to 18 |
| TV | 25 to 30; some shows 20 to 50 |
| Games | 25 to 50 |

- So feature-level acting gets roughly **7 to 10 times** the working time per second that TV acting gets. [E] from the table. That is the ratio to aim for between the hero moment and an ordinary beat.
- "Key frames and storytelling poses get the most time"; Disney animators could spend hours or days on one drawing (same article).
- **In this pipeline [E]:** an ordinary beat has 1 to 2 keyed poses a second and is mostly driven by presets. The hero moment has 4 to 8 keys and breakdowns a second, every one black-filled and looked at full size, and is the only place where reference capture is required.

**Screen time [E].** A hero moment of 2.5 to 5 s (75 to 150 f) in a 30 to 55 s video is 6 to 12 % of the running time. Split it like this, following "the faster the action, the longer the anticipation" and the hold table in 2c:

| Part | Share | Frames in a 120 f moment |
|---|---|---|
| Set-up and anticipation (the audience sees it coming) | 30 to 40 % | 36 to 48 |
| The action itself | 10 to 25 % | 12 to 30 |
| Follow-through and settle | 10 to 15 % | 12 to 18 |
| The held result, as a moving hold, with the witness's reaction | 30 to 40 % | 36 to 48 |

**Choosing it [E].** The hero moment should be (1) the story's turn, (2) a physical action with a clear before and after, (3) a strong silhouette that can be staged in profile or three-quarter, (4) possible within the reach limits, (5) reverent. Good candidates from section 4: the tear (4.8), the net cast (4.26), Saul's fall (4.23), Peter caught (4.34), the father's run and embrace (4.35), the stone let go (4.31), the healed man standing (4.24), Thomas stopping short (4.33), David's leap (4.30), the bread broken at Emmaus (4.17).

## 5c. The workflow

1. **Plan and thumbnail.** Research the shot; understand its physics and its feeling before filming [C] [AnimSchool, What makes good reference](https://blog.animschool.edu/?p=1061). Study, then "begin taking notes and sketching thumbnails" [C] [Pluralsight](https://www.pluralsight.com/resources/blog/software-development/dos-donts-using-reference-animation). Aim for four key poses that each read in black [C] [anim.works](https://anim.works/?p=28648). Write the one-line thought for each (2g).
2. **Shoot reference.** Rules from AnimSchool instructors [C] ([reference posts](https://blog.animschool.edu/tag/reference-footage/)):
   - Cover every acting beat, including the moments of thought, hesitation and reaction, not only the big action.
   - Shoot from an angle as close as possible to the shot's camera; a close-up shot gets close-up reference.
   - Use real props with real weight; do not fake the physical effort. If the character lies down, lie down.
   - Clean background, clothes that show the body, light strong enough to read the face and the weight shifts.
   - Record one take, watch it, criticise it, change something, shoot again; then pick the best take or splice the best parts.
   - Project route: `/act-it-out`, `tools/ref_motion.py`, `refAt()`.
3. **Pick the keys from the reference.** Find the storytelling poses (the extremes and the holds). Note the frame of each, which part started first, and where the weight is.
4. **Push the keys.** Re-pose each on the rig for clarity: open the negative space, bend the line of action, clear the hands from the head and body, break the twins (section 1). Black-fill each. The stranger test.
5. **Set the timing.** Block the extremes, then the storytelling poses; timing is adjusted after the poses exist (ss) [AnimSchool](https://blog.animschool.edu/tag/animation-reference/). Apply 2b (anticipation) and 2c (holds). Change the reference's timing on purpose: lengthen the anticipation and the final hold, shorten the travel.
6. **Breakdowns.** A breakdown is the pose between two keys that decides HOW the body gets there: the arc, which part leads, and which key it favours. Williams calls the middle position "the crucial thing" and says where you put it changes the whole character of the move [C] (nr) [student notes on the Survival Kit](https://s184753.blogspot.com/2019/01/more-research-animators-survival-kit.html). Choices [E]:
   - **Lead.** One part goes first. "Most large body actions start in the hips"; "the wrist will lead the fingers"; "the eyes will usually lead the head" [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf). In the breakdown the leading part is 60 to 80 % of the way there while the trailing parts are at 20 to 40 %.
   - **Favour.** Do not put the breakdown half-way. Favour the key the move is leaving for a slow start (the breakdown at one third), or the key it is going to for a snap that eases in (at two thirds). A dead-centre breakdown gives even, robotic motion.
   - **Arc.** Move the breakdown off the straight line between the keys: hands usually dip or rise 10 to 20 % of the travel distance; heads dip on a turn.
   - **Layer.** Work down the body: trunk first, then head, then arms, then hands, with "not all extremes on the same frames" [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf).
7. **Spacing.** More frames near the extremes, fewer in the middle (slow in, slow out) [C] [Twelve principles](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation). Never linear. A falling thing is the exception: it only speeds up.
8. **Arcs check.** See 5d.
9. **Overlap and follow-through.** Offset the chain by 2 to 4 f a joint; loose parts drag and settle longer the heavier they are [C] [Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf). One wind per shot; cloth from the solver.
10. **Polish.** The moving hold (2d), eye darts and a blink after the body settles, contact shadows, fingers counted, the witness's reaction 0.2 s after the event.
11. **Sound and camera.** See 5f.
12. **Go back to the reference** when something feels wrong: "use your reference to pinpoint the problem" [C] [Pluralsight](https://www.pluralsight.com/resources/blog/software-development/dos-donts-using-reference-animation).

## 5d. Checking arcs

- Natural movement follows curved paths; the exception is mechanical movement in straight lines [C] [Twelve principles](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation). "If motion looks wrong, check the arcs" [C] [Kanaris-Sotiriou](https://tom-jones-5wlt.squarespace.com/blog/2018/2/8/animation-tips-part-1).
- What to track: the wrist and ankle (they arc because the shoulder or hip rotates and the elbow or knee folds) and the tip of the nose on head turns. Show the path over the whole action plus a few frames each side. A clean arc has smooth curvature and no sudden corners (ss) [Cursa, Arcs and path of action](https://cursa.app/en/page/arcs-and-path-of-action-clean-trajectories-in-3d-space).
- A walking wrist traces a figure of eight (ss) [Lynda course note](https://origin-www.lynda.com/3D-Animation-tutorials/Plotting-arcs/2811343/2925391-4.html).

**An automatic version [E]** using the rig probe at `--every 1`:

| Check | Rule |
|---|---|
| Points tracked | nose tip, both wrists, the hand prop's tip, the pelvis |
| Corner | the path turns more than 35° between one frame-step and the next while moving faster than 4 units a frame, and it is not a contact, an impact or a planned reversal |
| Flat line | a hand travels more than 120 units and never leaves the straight line between start and end by 8 % of that distance |
| Spacing pop | one step is more than 1.8 × the average of its two neighbours |
| Dead stop | speed falls from over 6 units a frame to 0 in one frame, with no impact |
| Output | a still with the path drawn as dots, one per frame, so bunching (slow) and gaps (fast) can be seen |

## 5e. Using reference well, and tracing it badly

**Well.** [C]
- Reference "isn't copying or rotoscoping"; it is a base for caricature and a stronger performance. "Extract the essence": keep what is useful, drop the rest, and push toward clarity, caricature and believability ([AnimSchool](https://blog.animschool.edu/tag/reference-footage/)).
- Its purpose is "to be a learning tool". Use it "just enough to understand" the action, and mix it with your own ideas ([Pluralsight](https://www.pluralsight.com/resources/blog/software-development/dos-donts-using-reference-animation)).
- Exaggerate the gesture "sometimes even more than what would feel natural in real life" ([Disney Family Museum](https://www.waltdisney.org/sites/default/files/2020-05/T%26T_Silhouette-final2.pdf)). Measured support: exaggerated body movement is recognised better for every emotion except sadness [M] [Atkinson et al. 2004](https://journals.sagepub.com/doi/10.1068/p5096).

**Badly.** [C] Copying frame by frame means "we're memorizing the reference instead of understanding it" ([Pluralsight](https://www.pluralsight.com/resources/blog/software-development/dos-donts-using-reference-animation)). What goes wrong on this rig when footage is traced [E]:

| Fault | Why it happens | Fix |
|---|---|---|
| Mushy, even timing | Real motion has no clean holds; a trace keeps every wobble | Keep only the keys; add holds; shorten the travel |
| Small poses | Real people move less than reads at phone size | Push each key 20 to 30 % |
| Hands lost in the body | The actor is filmed front-on with thin arms; the rig has a head wider than its shoulders | Re-pose for silhouette; turn the figure |
| Out-of-reach targets | The actor's arms are longer for his head size than the rig's | Copy the MEANING (hand to brow) not the coordinates; use the reach limits in 4.0 |
| Nervous habits | Actors fidget, sway and glance at the camera | Delete them; holy figures get none |
| Jitter | Pose-tracking noise | Smooth, then re-key by hand |

## 5f. Sound and camera on the hero moment

**Sync. How far off can sound be?**
- People start to notice when the sound is 45 ms EARLY or 125 ms LATE; it becomes unacceptable at 90 ms early or 185 ms late [M] [ITU-R BT.1359-1](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf) (ss of the ITU text).
- In frames: sound may trail the picture by up to 3 frames, but must not lead it by more than 1. So put the impact sound ON the contact frame or 1 frame after, never before.
- For edits, audio that is "two or three frames adrift" of the picture cut looks and sounds sloppy [C] Nick Metcalfe, [Sound On Sound](https://www.soundonsound.com/techniques/sound-design-visual-media-radio).

**The build.** [C] [Sound On Sound](https://www.soundonsound.com/techniques/sound-design-visual-media-radio)
- "Leaving a beat of silence just before the impact accentuates the impact sound itself": the ear resets.
- Pulling the other sounds back just before a loud event makes it feel louder without raising its level.
- A whoosh just before the hit carries the speed of the move.
- Build the impact from layers (the body of the sound, a low sweetener, a detail), each on its own track.
- Do not overuse silence.
- Films mostly use near-silence (room tone left in), not true zero (ss) [Frame.io](https://blog.frame.io/2016/10/21/silence-over-sound/). Examples: the silence before the explosion in Attack of the Clones; before the first punch in Raging Bull (ss) [Krotos](https://krotos.studio/blog/the-power-of-silence-times-when-less-was-more-in-sound-design).

**Timing for this channel [E]**, fitting the existing Silence Rule (0.55 s) and the rule against sub-bass thuds on the Christian channel:

| Event | When (frame 0 = the extreme or contact) | Note |
|---|---|---|
| Score thins; ambience ducks 10 to 20 dB | −22 to −16 | over 4 to 6 f, never a click; keep room tone |
| Near-silence | −16 to −1 | 0.3 to 0.55 s; this covers the held anticipation pose |
| Cloth or breath of the wind-up | −12 to −6 | real recordings of what is seen |
| Whoosh or cloth-rush of the move | −5 to −1 | only if the move is fast |
| The sound of the action (tear, splash, footfall, stone) | 0 to +1 | never early |
| Camera shake, if a real impact | 0 to +5 | 3 to 6 px, decaying |
| Tail: debris, drips, cloth settling | +2 to +20 | gravity-timed |
| Witness's breath or gasp | +6 to +10 | 0.2 to 0.33 s after |
| Score returns, on a new colour | +20 to +40 | under the held result |

**Camera [E]**, fitting the project's rules (punch-in 8 to 15 % over 6 to 10 f landing on the stressed word; every move has a reason):

- Cut into the hero shot at least 14 f before the action starts, so the eye has arrived (it needs about 6 f to move and 8 f to read; 2c).
- Start a slow push (2 to 4 %) with the anticipation.
- Either land the punch-in exactly on the contact frame with the sound, or arrive 2 to 4 f early so the extreme pose is seen on a steady frame. Do not have the camera still travelling fast through the extreme.
- Hold the frame through the result (drift only). No cut for at least 20 f after the extreme.
- Keep the whole action inside the safe zone at its widest point (the net at full spread, the beam ends, the leap's top).
- The narration: the key word lands on the extreme, or the line ends just before it and the action plays in the pause.

---

# 6. Checklist to automate

Thresholds are [E] unless a source is named; sections give the reasoning. "Probe" means the solved-rig probe; "mask" means a black-fill render of the figure.

## 6a. Pose (run on every keyed story pose)

| ID | Check | Pass if | Section |
|---|---|---|---|
| P1 | Black-fill reads | a person shown the mask names the action (manual; required for the 4 hero keys) | 1a |
| P2 | Main gap | the largest enclosed or open gap between an arm and the body is ≥ 0.3 × body width (56 units) | 1b |
| P3 | Any gap | every gap that exists is ≥ max(24 units × scale, 12 px) or else is a clear overlap | 1b |
| P4 | Gap variety | the two arm gaps differ in width by ≥ 30 % | 1b |
| P5 | Story hand clear | the hand that carries the meaning is outside the body-plus-head mask by ≥ half its width + 16 units; raised hands at \|x\| ≥ 165 | 1f |
| P6 | Interior hand | if the story hand must be on the body: figure turned ≥ 30° OR an elbow outside the mask by ≥ 30 units, AND brightness difference hand to robe ≥ 35 | 1f |
| P7 | Tangent | no two unrelated outlines between 0 and 8 units apart; overlap ≥ 16 or gap ≥ 16 | 1e |
| P8 | Twin, pose | mirrored hands differ by ≥ 30 units in height or reach; elbow bends differ by ≥ 15°; shoulders or hips tilted ≥ 2°. Skip for poses tagged `symmetric` (orans, praise, blessing a crowd), which need a head tilt ≥ 3° instead | 1d |
| P9 | Line of action | the feet–pelvis–chest–head chain bends ≥ 6° (holy: 3° to 8°); its extension passes within 60 units of the target or points away from the threat | 1c |
| P10 | Joints not stacked | the two elbows (and two wrists) are ≥ 30 units apart on screen | 1b |
| P11 | One thought | the pose has a `thought` string with no "and" | 2g |
| P12 | Reach | hand not above y −590 over its own shoulder; a hand on another's head only if that head top is ≤ y −555 (giver's frame) | 4.0 |
| P13 | Depth action staged | bows, kneels, prostrations, foot-washing and sowing use yaw ≥ 30° or profile | 1a |
| P14 | Emotion preset | head pitch, trunk and shoulders match the row in 3e for the named feeling; no fear / shame / pride / rage row on a holy figure | 3e |

## 6b. Timing (run on every pose change)

| ID | Check | Pass if | Section |
|---|---|---|---|
| T1 | Cause | a look, word, sound or other person's move occurs in the 15 f before any body move over 60 units | 2h |
| T2 | Anticipation length | tiny 0–2 f; small 3–5; medium 5–8; large 8–14; heavy or hero 12–24; reflex 0 | 2b |
| T3 | Anticipation size | 8 to 30 % of the action, opposite in direction; holy: half | 2b |
| T4 | Fast action prepared | any move under 6 f long has an anticipation or on-screen cause ≥ 6 f | 2b, Lasseter |
| T5 | Minimum pose | no key held under 4 f | 2c |
| T6 | Storytelling hold | ≥ 14 f (good: 20 to 30); hero pose ≥ 24 f (good: 30 to 45) | 2c |
| T7 | Hold alive | any hold over 12 f has drift (torso 2 to 6 units) or breath or eye life; nothing unchanged over 4 s | 2d |
| T8 | Drift size | hold drift ≤ 3 % of the move that led in (else floaty) | 2d |
| T9 | Overshoot | ordinary 5 to 12 %; heavy 0 to 3 %; holy 0 to 3 % | 2e |
| T10 | Settle | 6 to 12 f; heavy 10 to 16 f | 2e |
| T11 | Eyes lead | on a turn or look, the eyes move 2 to 4 f before the head (holy 4 to 6); chest 4 to 8 f after the head starts (holy 8 to 12); feet ≥ 8 f after the eyes | 2f |
| T12 | Blink on turn | a blink falls inside any head turn over 20° | 2f |
| T13 | Twin, timing | paired limbs arrive ≥ 2 f apart; in a group, reactions are offset 2 to 8 f a person | 1d |
| T14 | Chain offset | shoulder 0, upper arm +2, forearm +4, wrist +6 (existing rule) | 2e |
| T15 | Holy speed | no holy head or hand move under 7 f; holy moves 1.3 to 1.5 × the ordinary length | 2a, 4.0 |
| T16 | No linear | no linear easing on a body part; falls accelerate only | 5c |
| T17 | Gravity | free-fall time = √(2h/g) within 15 % (h in metres = units ÷ 400): 100 units 7 f, 200 units 10 f, 360 units 13 f | 4.2, 4.31 |
| T18 | Reaction | a witness's reaction starts 6 to 10 f after the event | 2h |
| T19 | Emotion speed | walk speed × 0.5 sad, × 0.65 afraid, × 1.0 glad, × 1.4 angry, within 20 % | 3b |

## 6c. Hero moment (run once per video)

| ID | Check | Pass if | Section |
|---|---|---|---|
| H1 | Exactly one | one shot is tagged `hero` | 5a |
| H2 | Length | 75 to 150 f; 6 to 12 % of the video | 5b |
| H3 | Shape | set-up and anticipation 30 to 40 %, action 10 to 25 %, settle 10 to 15 %, held result 30 to 40 % | 5b |
| H4 | Key density | ≥ 4 keys or breakdowns a second inside it | 5b |
| H5 | Four keys in black | the 4 key stills pass P1 to P10 | 1a |
| H6 | Reference | a reference clip or a written reason why none | 5c |
| H7 | Breakdown not centred | each breakdown sits at 25 to 40 % or 60 to 75 % of the way, and off the straight line by ≥ 8 % | 5c |
| H8 | Arcs | no corner, flat line, pop or dead stop on nose, wrists, prop tip | 5d |
| H9 | Sound not early | the action's sound starts 0 to +1 f from contact; nothing leads by more than 1 f or trails by more than 3 f | 5f, ITU |
| H10 | Pre-silence | ambience and score down ≥ 10 dB for 8 to 16 f before; room tone kept | 5f |
| H11 | Camera | cut in ≥ 14 f before the action; no fast camera travel through the extreme; no cut for 20 f after | 5f |
| H12 | Safe zone | the action at its widest stays inside the safe area | 5f |
| H13 | Reverence | holy dials (4.0) on every holy figure in it | 4.0 |

---

# 7. Gaps and sources

## 7a. Gaps to close before quoting these as facts

- Wallbott 1998's percentage table and Coulson 2004's joint-angle table (both paywalled; quoted here from memory or second-hand, tagged nr).
- Whitaker and Halas, "How long to hold?"; Williams on breakdowns and the "under 4 frames" remark; Hooks' own wording of concept 7. All need the books.
- A named animator's frame count for eyes leading the head. None found.
- Measured times for kneeling down, prostration phases, hip-carry lean, cast-net air time, hauling a well rope. None found.
- The patibulum's length. No source.
- The Landis and Hunt startle posture (the record returned 403).

## 7b. Sources

Opened during this research unless marked (ss) search summary only, (abs) abstract only, or (nr) not re-checked.

**Animation craft**
1. [Lasseter 1987, Principles of traditional animation applied to 3D computer animation (SIGGRAPH)](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf)
2. [Wikipedia, Twelve basic principles of animation (summary of Thomas and Johnston, The Illusion of Life)](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)
3. [Walt Disney Family Museum, Silhouette handout](https://www.waltdisney.org/sites/default/files/2020-05/T%26T_Silhouette-final2.pdf)
4. [Michael B. Comet 1999, Character animation: principles and practice](https://users.cs.northwestern.edu/~animation/slides/12PrinciplesAnimations/CharacterAnimation_PrinciplesandPractice.txt)
5. [Cursa, Readable poses, silhouettes and line of action](https://cursa.app/en/page/character-animation-starter-kit-readable-poses-silhouettes-and-line-of-action)
6. [anim.works, Mastering your silhouette](https://anim.works/?p=28648)
7. [AnimSchool student notes, Silhouettes](https://twinsandtangents.blogspot.com/2012/04/class-1-week-5-silhouettes.html)
8. [Ed Hooks' seven acting principles, as listed by a reader](https://adweaver.blogspot.com/2012/12/7-acting-principle-ed-hooks.html)
9. [Animator Island, Acting tips from Ed Hooks](https://www.animatorisland.com/?p=3574)
10. [Animator Island, Eyes Q&A](https://www.animatorisland.com/?p=1635)
11. [Animator Island, Always anticipate](https://www.animatorisland.com/?p=4041)
12. [Animator Island, How fast should you animate?](https://www.animatorisland.com/how-fast-should-you-animate/)
13. [Kanaris-Sotiriou, Animation tips part 1](https://tom-jones-5wlt.squarespace.com/blog/2018/2/8/animation-tips-part-1)
14. [AnimSchool, What makes good reference (Timothy Suarez)](https://blog.animschool.edu/?p=1061)
15. [AnimSchool, reference-footage posts (McWhinnie, Gabor, Suarez)](https://blog.animschool.edu/tag/reference-footage/)
16. [AnimSchool, Animating nothing: moving holds (Scott McWhinnie)](https://blog.animschool.edu/?p=858)
17. [Pluralsight, Do's and don'ts of using reference](https://www.pluralsight.com/resources/blog/software-development/dos-donts-using-reference-animation)
18. [Jonathan Cooper, Game Anim excerpt: the 12 principles in video games](https://www.gamedeveloper.com/production/the-12-principles-of-animation-in-video-games)
19. [Sound On Sound, Sound design for visual media (Nick Metcalfe)](https://www.soundonsound.com/techniques/sound-design-visual-media-radio)
20. [ITU-R BT.1359-1, Relative timing of sound and vision](https://www.itu.int/dms_pubrec/itu-r/rec/bt/R-REC-BT.1359-1-199811-I!!PDF-E.pdf) (ss)
21. [Animation Mentor, blinks and eye movement](https://www.animationmentor.com/blog/tutorial-animate-blinks-eye-movement/) (ss)
22. [Animation Mentor, the moving hold (Shawn Kelly)](https://animationmentor.com/blog/why-all-animators-need-to-master-the-moving-hold) (ss)
23. [Animation Mentor newsletter, posing](https://newsletters.animationmentor.com/newsletter/0407/feature_geek.html) (ss)
24. [Cursa, Arcs and path of action](https://cursa.app/en/page/arcs-and-path-of-action-clean-trajectories-in-3d-space) (ss)
25. [Lynda, Plotting arcs](https://origin-www.lynda.com/3D-Animation-tutorials/Plotting-arcs/2811343/2925391-4.html) (ss)
26. [Student notes on The Animator's Survival Kit](https://s184753.blogspot.com/2019/01/more-research-animators-survival-kit.html) (ss)
27. [AnimSchool, animation-reference posts](https://blog.animschool.edu/tag/animation-reference/) (ss)
28. [Frame.io, Silence over sound](https://blog.frame.io/2016/10/21/silence-over-sound/) (ss)
29. [Krotos, The power of silence](https://krotos.studio/blog/the-power-of-silence-times-when-less-was-more-in-sound-design) (ss)
30. [Fiveable, hero shot](https://library.fiveable.me/key-terms/directing/hero-shot) (ss)

**Body expression of emotion**
31. [Dael, Mortillaro and Scherer 2012, Emotion expression in body action and posture](https://access.archive-ouverte.unige.ch/access/metadata/e987783d-7e91-4be9-a800-044b9693388e/download)
32. [Roether, Omlor, Christensen and Giese 2009, Critical features for the perception of emotion from gait](https://jov.arvojournals.org/article.aspx?articleid=2204009)
33. [Tracy and Matsumoto 2008, The spontaneous expression of pride and shame](https://pmc.ncbi.nlm.nih.gov/articles/PMC2575323)
34. [Keltner 1995, Signs of appeasement: embarrassment, amusement and shame](https://greatergood.berkeley.edu/dacherkeltner/docs/keltner.embarrassment.jpsp.1995.pdf)
35. [de Gelder and Van den Stock 2011, the BEAST stimulus set](https://pmc.ncbi.nlm.nih.gov/articles/PMC3152787)
36. [Lopez et al. 2017, postures without heads](https://pmc.ncbi.nlm.nih.gov/articles/PMC5432628)
37. [Shafir et al. 2016, Emotion regulation through movement (Laban predictors)](https://pmc.ncbi.nlm.nih.gov/articles/PMC4707271)
38. [Normoyle et al. 2013, perception of emotion in motion-capture clips](https://people.cs.rutgers.edu/~mk1353/pdfs/2013-sap-emotion-perception.pdf)
39. [Witkower and Tracy 2019, Bodily communication of emotion (review)](https://doi.org/10.1177/1754073917749880)
40. [Kleinsmith and Bianchi-Berthouze, Affective body expression perception and recognition: a survey](https://romisatriawahono.net/lecture/rm/survey/computer%20vision/Kleinsmith%20-%20Affective%20Body%20Expression%20Perception%20-%202014.pdf)
41. [Lhommet and Marsella, handbook chapter on expressing emotion through posture and gesture](https://people.ict.usc.edu/~gratch/CSCI534/Readings/ACII-Handbook-GestureSyn.pdf)
42. [Sauter 2017, The nonverbal communication of positive emotions](https://pmc.ncbi.nlm.nih.gov/articles/PMC5542129/)
43. [Tracy, slides on pride recognition](https://www.uh.edu/ethicsinscience/Media/Tracy.pdf)
44. [Textbook table of Campos et al. 2013 (awe, pride)](https://psu.pb.unizin.org/psych425/chapter/facial-expressions-and-bodily-changes/)
45. [Witkower and Tracy 2019, head tilt and dominance (APS release)](https://www.psychologicalscience.org/news/releases/head-tilt-dominance.html)
46. [UC Davis release on Tracy and Robins 2004](https://www.ucdavis.edu/news/people-show-their-pride-recognizable-ways)
47. [Gait and emotion review (quotes Montepare 1987)](https://ar5iv.labs.arxiv.org/html/2003.11461)
48. [Coulson 2004, Attributing emotion to static body postures](https://link.springer.com/article/10.1023/B:JONB.0000023655.25550.be) (abs)
49. [Atkinson et al. 2004, point-light and full-light body expressions](https://journals.sagepub.com/doi/10.1068/p5096) (abs)
50. [Martinez et al. 2016, rapid perception of dynamic emotions](https://pubmed.ncbi.nlm.nih.gov/25964985/) (abs)
51. [Tracy and Robins 2004, Show your pride](https://pubmed.ncbi.nlm.nih.gov/15016291/) (abs)
52. [Michalak et al. 2009, gait in sadness and depression](https://pubmed.ncbi.nlm.nih.gov/19414617/) (abs)
53. [Gross, Crane and Fredrickson 2012, emotion in gait](https://pubmed.ncbi.nlm.nih.gov/21835480/) (abs)
54. [Pollick et al. 2001, Perceiving affect from arm movement](https://pubmed.ncbi.nlm.nih.gov/11716834/) (abs)
55. [Mignault and Chaudhuri 2003, head tilt](https://link.springer.com/article/10.1023/A:1023914509763) (abs)
56. [Toscano et al. 2018, head pitch](https://link.springer.com/article/10.1007/s10919-018-0276-5) (abs)

**Body mechanics**
57. [Anastasopoulos et al. 2015, eye, head, trunk and feet in large gaze turns](https://pmc.ncbi.nlm.nih.gov/articles/PMC4369292/)
58. [Populin and Rajala 2011, eye–head timing](https://pmc.ncbi.nlm.nih.gov/articles/PMC3191847)
59. [Valls-Solé et al. 1999, startle latencies](https://pmc.ncbi.nlm.nih.gov/articles/PMC2269293)
60. [Wikipedia, Startle response](https://en.wikipedia.org/wiki/Startle_response)
61. [Borrelli et al. 2019, protective arm reactions in falls](https://pmc.ncbi.nlm.nih.gov/articles/PMC7054927)
62. [Le Goic et al. 2018, backward balance loss](https://pmc.ncbi.nlm.nih.gov/articles/PMC6262780)
63. [Gutteling et al. 2011, pointing and grasping times](https://pmc.ncbi.nlm.nih.gov/articles/PMC3050920/)
64. [Peeters et al. 2013, communicative pointing](https://www.mpi.nl/publications/item1711737/getting-point-influence-communicative-intent-kinematics-pointing-gestures) (abs)
65. [Krishnan et al. 2011, anticipatory postural adjustments](https://pmc.ncbi.nlm.nih.gov/articles/PMC3732002)
66. [Bouisset and Do, posture and movement review](https://pmc.ncbi.nlm.nih.gov/articles/PMC3377909)
67. [McMahon et al. 2017, countermovement jump](https://pmc.ncbi.nlm.nih.gov/articles/PMC5969005)
68. [Bchini et al. 2023, jump height in untrained adults](https://pmc.ncbi.nlm.nih.gov/articles/PMC9987144/)
69. [Supine-to-stand review](https://pmc.ncbi.nlm.nih.gov/articles/PMC7460168)
70. [Stutzenberger et al. 2025, floor-rise strategies](https://pmc.ncbi.nlm.nih.gov/articles/PMC12452367/)
71. [von Arx et al. 2021, lifting times and back angles](https://www.frontiersin.org/journals/bioengineering-and-biotechnology/articles/10.3389/fbioe.2021.769117/full)
72. [Grigg et al. 2025, trunk lean under a backpack](https://www.mdpi.com/2075-4663/13/10/350)
73. [Seroyer et al. 2010, the kinetic chain in overhand throwing](https://pmc.ncbi.nlm.nih.gov/articles/PMC3445080)
74. [Hall and Chilcott 2018, the pupil light reflex](https://pmc.ncbi.nlm.nih.gov/articles/PMC5872002)
75. [Ariff et al. 2015, joint angles in prayer postures](https://journals.iium.edu.my/kom/index.php/imjm/article/view/456) (abs)
76. [Frontiers review, bell-shaped velocity and minimum jerk](https://www.frontiersin.org/journals/neuroscience/articles/10.3389/neuro.20.002.2009/full) (ss)
77. [Tan et al. 2006, fall descent speeds](https://bvbvf1.bib-bvb.de/vufind/PrimoRecord/cdi_proquest_miscellaneous_68611224) (ss)
78. [Sreenivasa et al. 2008, head leads the trunk when walking round a corner](https://link.springer.com/article/10.1007/s00221-008-1525-3) (ss)
79. [J-STAGE, photic blink reflex latency](https://www.jstage.jst.go.jp/article/jibirin1925/73/5/73_5_873/_article) (ss)
80. [Kneeling knee flexion, PubMed 9731402](https://pubmed.ncbi.nlm.nih.gov/9731402/) (ss)
81. [Goniometer study of prayer postures](https://core.ac.uk/download/143644172.pdf) (ss)
82. [Floor-work posture study](https://link.springer.com/doi/10.1007/s00420-014-0946-5) (ss)
83. [WHO weight-for-age, boys](https://www.who.int/docs/default-source/child-growth/child-growth-standards/indicators/weight-for-age/sft-wfa-boys-z-0-5.pdf) (ss)
84. [FAO, Awassi sheep monograph](https://www.fao.org/4/aj003e/AJ003E06.htm) (ss)
85. [Bass Pro, cast-net throwing](https://1source.basspro.com/news-tips/fishing-tackle/4246/cast-net-selection-and-throwing-part-2-2)
86. [Outdoor Life, how to throw a cast net](https://www.outdoorlife.com/fishing/how-to-throw-a-cast-net) (ss)
87. [Dictionary of Modern Gardening, Broadcast (quotes Loudon)](https://chestofbooks.com/gardening-horticulture/Dictionary/Broadcast.html)
88. [Wikipedia, Instinctive drowning response](https://en.wikipedia.org/wiki/Instinctive_drowning_response) (ss)
89. [The Marginalian on Provine, crying](https://www.brainpickings.org/2012/09/07/curious-behvaior-provine/) (ss)
90. [APA Monitor, crying](https://www.apa.org/monitor/2014/02/cry) (ss)

**Bible text, practice and art**
91. [Shulchan Aruch, Yoreh De'ah 340 (Sefaria)](https://www.sefaria.org/api/texts/Shulchan_Arukh,_Yoreh_De'ah.340?context=0)
92. [Chabad, Kriah: rending the garments](https://www.chabad.org/library/article_cdo/aid/368089/jewish/Kriah-Rending-the-Garments.htm)
93. [Mishnah Sanhedrin 7:5](https://www.sefaria.org/Mishnah_Sanhedrin.7.5)
94. [Mishnah Horayot 3:5](https://www.sefaria.org/Mishnah_Horayot.3.5)
95. [Mishnah Sanhedrin 6:4](https://www.sefaria.org/Mishnah_Sanhedrin.6.4)
96. [Mishnah Menachot 9:8](https://www.sefaria.org/Mishnah_Menachot.9.8)
97. [Maimonides, Sacrificial Procedure 3:13](https://www.sefaria.org/Mishneh_Torah,_Sacrificial_Procedure.3.13)
98. [Biblical and Talmudic units of measurement](https://en.wikipedia.org/wiki/Biblical_and_Talmudic_units_of_measurement)
99. [Tertullian, On Prayer](https://www.newadvent.org/fathers/0322.htm)
100. [Origen, On Prayer](https://www.tertullian.org/fathers/origen_on_prayer_02_text.htm)
101. [Clement of Alexandria, Stromata 7](https://www.newadvent.org/fathers/02107.htm)
102. [First Council of Nicaea, canons](https://www.newadvent.org/fathers/3801.htm)
103. [Wikipedia, Orans](https://en.wikipedia.org/wiki/Orans)
104. [Catholic Encyclopedia, Orans](https://www.newadvent.org/cathen/11269a.htm)
105. [Wikipedia, Proskynesis](https://en.wikipedia.org/wiki/Proskynesis)
106. [Biblical Archaeology Society, the Magi in early art](https://www.biblicalarchaeology.org/daily/biblical-topics/new-testament/witnessing-the-divine/)
107. [Wikipedia, Adoration of the Magi](https://en.wikipedia.org/wiki/Adoration_of_the_Magi)
108. [Wikipedia, Triclinium](https://en.wikipedia.org/wiki/Triclinium)
109. [Grey, Laying out the Last Supper (BAS)](https://www.biblicalarchaeology.org/daily/biblical-topics/laying-out-the-last-supper/)
110. [Open University, Byzantine Washing of the Feet](https://www.open.edu/openlearn/mod/oucontent/view.php?id=139104&section=4)
111. [Wikipedia, Alabastron](https://en.wikipedia.org/wiki/Alabastron)
112. [Wikipedia, Ancient Roman units of measurement](https://en.wikipedia.org/wiki/Ancient_Roman_units_of_measurement)
113. [BAS, Jesus holding a staff in early art](https://www.biblicalarchaeology.org/daily/people-cultures-in-the-bible/jesus-historical-jesus/jesus-holding-a-magic-wand/)
114. [Quintilian, Institutio Oratoria 11.3](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Quintilian/Institutio_Oratoria/11C*.html)
115. [Wikipedia, Adlocutio](https://en.wikipedia.org/wiki/Adlocutio)
116. [Edwards, Gabel and Hosmer 1986, On the physical death of Jesus Christ (PubMed)](https://pubmed.ncbi.nlm.nih.gov/3512867/) and [text](https://www.catholicculture.org/culture/library/view.cfm?recnum=252)
117. [Dionysius of Halicarnassus, Roman Antiquities 7.69](https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Dionysius_of_Halicarnassus/7C*.html)
118. [van Wingerden 2020, carrying a patibulum (New Testament Studies)](https://www.cambridge.org/core/product/6CFB251146E39995D5A088540E4DCFDA/core-reader)
119. [Wikipedia, Fractio Panis](https://en.wikipedia.org/wiki/Fractio_Panis)
120. [Insight on the Scriptures, Loaf](https://www.jw.org/en/library/books/Insight-on-the-Scriptures/Loaf/) (ss)
121. [Wikipedia, Conversion of Paul the Apostle](https://en.wikipedia.org/wiki/Conversion_of_Paul_the_Apostle)
122. [Wikipedia, Dura-Europos church](https://en.wikipedia.org/wiki/Dura-Europos_church)
123. [Wikipedia, Doubting Thomas](https://en.wikipedia.org/wiki/Doubting_Thomas)
124. [Wikipedia, Kiss of Judas](https://en.wikipedia.org/wiki/Kiss_of_Judas)
125. [Christian Century on Rembrandt's Return of the Prodigal Son](https://christiancentury.org/artsculture/on-art/return-prodigal-son-rembrandt-harmenszoon-van-rijn-1606-1669) (ss)
126. [Wikipedia, Timbrel](https://en.wikipedia.org/wiki/Timbrel)
127. [Wikipedia, Kriophoros](https://en.wikipedia.org/wiki/Kriophoros)
128. [Wikipedia, Good Shepherd](https://en.wikipedia.org/wiki/Good_Shepherd)
129. [Wikipedia, Statuette of the Good Shepherd](https://en.wikipedia.org/wiki/Statuette_of_the_Good_Shepherd)
130. [Wikipedia, Jacob's Well](https://en.wikipedia.org/wiki/Jacob%27s_Well)
131. [Christian History Institute, Fishers of fish](https://christianhistoryinstitute.org/magazine/article/fishers-of-fish)
132. [Jerusalem Perspective, the trammel net](https://www.jerusalemperspective.com/2451/)
133. [New Testament Studies, the order of sowing and ploughing](https://www.cambridge.org/core/journals/new-testament-studies/article/abs/order-of-sowing-and-ploughing-in-the-parable-of-the-sower/0CCFBCDA30B28506E94E6FCACD271170) (ss)
134. [Culture Trip, gestures in Arab countries](https://theculturetrip.com/asia/united-arab-emirates/articles/11-common-gestures-people-use-in-arab-countries) (ss)
135. Bible text pages opened: [Matt 2:11](https://biblehub.com/text/matthew/2-11.htm), [Matt 4:18](https://biblehub.com/text/matthew/4-18.htm), [Mark 10:16](https://biblehub.com/text/mark/10-16.htm), [Mark 14:3](https://biblehub.com/text/mark/14-3.htm), [Mark 14:45](https://biblehub.com/text/mark/14-45.htm), [Mark 14:63](https://biblehub.com/text/mark/14-63.htm), [Luke 5:7](https://biblehub.com/text/luke/5-7.htm), [Luke 23:26](https://biblehub.com/text/luke/23-26.htm), [John 12:3](https://biblehub.com/text/john/12-3.htm), [John 13:5](https://biblehub.com/text/john/13-5.htm), [John 18:6](https://biblehub.com/text/john/18-6.htm), [Acts 12:17](https://biblehub.com/text/acts/12-17.htm), [Exod 15:20](https://biblehub.com/text/exodus/15-20.htm), [2 Sam 6:16](https://biblehub.com/text/2_samuel/6-16.htm), [1 Kgs 18:42 commentaries](https://biblehub.com/commentaries/1_kings/18-42.htm), [1 Kgs 8:22, 54](https://bible-api.com/1+kings+8:22,54?translation=web), [Gen 24:15–20](https://bible-api.com/genesis+24:15-20?translation=web), [2 Sam 6:14–16](https://bible-api.com/2+samuel+6:14-16?translation=web), [Matt 14:28–31](https://bible-api.com/matthew+14:28-31?translation=web), [Luke 7:36–46](https://bible-api.com/luke+7:36-38,44-46?translation=web), [Luke 15:20–22](https://bible-api.com/luke+15:20-22?translation=web), [John 8:3–11](https://bible-api.com/john+8:3-11?translation=web), [John 20:25–28](https://bible-api.com/john+20:25-28?translation=web), [Acts 22:6–11](https://bible-api.com/acts+22:6-11?translation=web), [Acts 26:12–14](https://bible-api.com/acts+26:12-14?translation=web)

Related project files: `13_LOCOMOTION_RESEARCH.md` (kneel, lie, rise), `15_CONTACT_RESEARCH.md` (hug, hand-over, lifting a person, pouring, nets).

