# Task 4 of 5: PEOPLE. Hand-over

Session `people`, 2026-12-24. Kept current after every item. Nothing was pushed: the coordinator pushes.

**Where it stands.** The core (parts A to E) was done and committed by 03:42 PST. After the stop was lifted at 07:00 PST
I worked down my own "not done" list in order of value for the next videos. Section 0 below is that second round:
fifteen things, the last one proven at 13:15 PST. I stopped where what was left would not change a video, and section 7
says what that was. One thing was built and then taken out again (the slow walk named `solemn`): items 6 and 12 say why.

**After that (13:20 PST): an independent check of this hand-over.** The coordinator sent five points from it. I tested
each on the frames. All five were true. Section 0b says what was done about each; its last proof was at 15:46 PST.
My advice to the owner changed in one place because of it: turned bodies are no longer one of my first three.

**Timing of the first round, for the record.** The message with the 03:00 PST deadline reached this session at 03:42 PST,
when its long turn ended; the work was already committed. The last two rig edits of that round (`a391301`, `dd90783`) were
proven after 03:00, not before it: golden PASS at 03:08 and 03:33 PST.

---

## 0. THE SECOND ROUND (after the stop was lifted)

Fifteen things. The first seven I ranked when the stop was lifted. The next four came out of proving the first seven:
each was a fault in one of my own checks, found by running it once more on real videos or on the period cards as they are
today. The last four came from reading the plan of the next video, Bury: its funeral has mourners (12, 13), it walks out
of a gate toward the camera (14), and its sons carry a bier (15). Each decision here was mine; nobody was asked.

| # | What | Result |
|---|---|---|
| 1 | The prepared skill changes also as whole files | done (`5f2232e`); the coordinator installed all 128 in `d2b5519`. Round-two skill text (ten small changes and two changed lines of the people card) waits in `04_skill_fixes/`: section 3 (e) 1 |
| 2 | Pro Look made fair to judge | measured on six finished shots. Its shading shades a second time over the light plan, so it is no longer offered. What is left is a clean heavier outer line (`PRO_LOOK_CRISP`). My advice to the owner is no. The pale plate under figures is fixed |
| 3 | The rig audit follows the PERSON | every row of `qa_rig.mjs`, old and new, now follows a person by seed and robe, not by a rig id that changes between frames. `--by-id` gives the old way. Before and after on 42 probes: section 6 |
| 4 | A kneeling robe is a lap everywhere, in the person's own cloth | `kneelSoft` now also works in story poses, floor actions and touches, and `kneelSoft="dressed"` draws the lap in the outer robe's colour with the stripes, the hem border or the pattern |
| 5 | People after the year 500 | `castPerson` and `castCrowd` now take the six later period cards (`byzantium`, `medieval_west`, `reformation`, `c18_c19`, `c20`, `today`). Each such person says how honestly the rig can draw them. Details below |
| 6 | A slow solemn walk | BUILT, THEN TAKEN OUT AGAIN (item 12). `style: 'solemn'` was a new, slowest walk for a procession or a burial (the research said arms stop swinging under half a metre a second). Once it was in a picture, my own walk check called it slow motion and a glide. The older style `procession` does the job and passes that check |
| 7 | The listener who echoes the speaker's head | NOT built. No video uses the conversation planner yet, so it would change no video. It stays a proposal |
| 8 | The walk check follows the PERSON and takes the camera out | `tools/qa_walk.ts` was blind on whole videos: it followed rig ids, and on the Daniel probe it printed "nobody walks". It also read a camera push-in as a slide. Now it prints one line each time a person is on screen; on a 3D set the recorded camera is taken out exactly; a run is named, not judged; feet that travel with the body are named and graded by what the eye can see. Details below |
| 9 | A kneeling man is one person | the rig audit counted a man who kneels with the drawn lap as two people (his arms are drawn a second time over the lap), so every such kneel got a false TWIN-POSE row. Fixed. 38 of 42 probe reports are identical; the 4 that changed lost only that false row |
| 10 | The skill package check catches an unclosed change block | found on my own text: a block without its END line swallowed the next change, the count was one short, and nothing said so. The check now fails on it (proved on a planted fault) |
| 11 | A casting card never claims more than its period card | the worlds session re-read its period cards the same morning: the letter A now needs a dated object in hand, and 66 lines went from A to B. One of my dress rules still said A. My self-test only looked for one word of the card, so it could not see that. Now it compares the letter too. Details below |
| 12 | The procession walk, measured and seen | the walk for a procession or a burial is the existing style `procession`: on this figure a step every 21 frames, 0.51 m a second, the arms still, no foot slides, the walk check clean. A ten-second test page shows it beside a calm walk, with a funeral line of three. The slower mood of item 6 is gone. Details below |
| 13 | Mourners | the next video (Bury) has a village funeral, and its key picture is a son whose robe is NOT torn. The rig could not draw a torn robe and the cast had no mourner. Now there are a torn neckline, bare feet, dust on the head and the mantle over the head: four look fields, a helper `mourning(look)` and a cast role `'mourner'`. All opt-in. Details below |
| 14 | A walk toward the camera keeps its feet on the floor | until today a planned walk could plant its feet only ACROSS the picture. On a walk toward the lens or away from it each "planted" foot was drawn where the body is and travelled with it, and the rule was to frame such a walk from the knees up. Now the scene tells the walk where its route lies in the picture, and each foot is drawn on its own floor point. On the test page planted feet slide 0.1 to 0.2 px a frame; the same walk the old way, 5.1. The walk check now measures in depth too. All opt-in. Details below |
| 15 | Four bearers and a bier, as an example to copy | Bury's funeral shot, built once in a people file: four mourning bearers carry a wrapped body on a bier out of a gate, three mourners follow, the camera travels with them. A small helper plans the carriers. All seven walkers: no planted foot slides. It took four pictures, and what each taught is written down. The bier itself is my stand-in drawing. Details below |

**Looked at afterwards, for item 4 (test sheet page 7): the rig's own kneel beside the lap.** `<LampRig pose="kneel">` is
how the older videos kneel (Daniel, Forgive, Christmas): the robe spreads on the floor as a pool. I put it beside the lap,
the same five people. Both read as a kneel and neither is a box, so the audit's KNEEL-BOX row is right to leave the pool
alone (an earlier line of mine called that a gap; it is not one). The pool is plain cloth from the hips down: stripes, a
pattern and a hem border stop at the belt, and both arms hang as a mirror pair. The lap keeps the person's cloth, turns
with the body and can act. So: the lap for a kneel that matters, the pool only for a far, plain-robed figure seen from
the front. I did not change the pool, because finished videos use it.

### The cast after the year 500 (item 5)

- **How to use it.** `castPerson({era: 'today', sex: 'f', age: 34, seed: 7})`,
  `castPerson({era: 'medieval_west', year: 1230, sex: 'm', age: 40, role: 'monk', order: 'franciscan', seed: 3})`,
  `castCrowd(20, {era: 'today'}, 5)`. New optional fields: `year` (it picks the card's phase; with no year the helper takes
  the phase where the card says most and the rig is closest, and prints that on the casting card), `order`
  (benedictine, cistercian, franciscan, dominican), `church` (east, catholic, protestant); new roles `monk`, `nun`,
  `clergy`, `bishop`, `soldier`; new peoples `european`, `eastAsian`, `southAsian`.
- **Choices I made, without asking.** (1) I did not touch `src/lore/eraPresets.ts` (not my file): the six periods are a
  second list inside the cast helper (`CastEra` = an older era or a later period), so nothing that loops over the fifteen
  older eras changes. (2) The year used when none is given: 2026 for today, 600 for Byzantium, 1350 for the medieval
  West, 1630 for the Reformation, 1816 for 1700 to 1900, 1990 for the 1900s. Each is where the card says most about
  ordinary people and the rig is closest. A year outside a card is drawn at the card's edge, and the casting card says
  so. (3) People of today are a mix of peoples by default, like `crowdLook`, the present-day crowd of the finished videos
  (six skin tones); the three
  oldest later periods take one people each. A scene can always name its own with `people`. (4) A role that cannot be
  (a child bishop, a woman soldier where the card has only men) is dressed as an ordinary person and the card says so;
  a woman asked for as a monk is a nun. (5) On this rig a "medium" beard already reaches the chest, so before 1700 men
  under 30 get short beards and nobody under 19 a beard at all.
- **Where the rules come from.** Every dress line is taken from the worlds session's period cards (`src/lore/eras/<id>.md`)
  and keeps the card's own letter: [A] an object or picture of the time, [B] scholars agree, [C] our choice because the
  card is silent. Each cited line names a few words of its card line, chosen so that no card line of another letter holds
  them. The self-test looks them up in the card file as it is today and compares the letter, so a rule cannot outlive
  the line it came from and cannot claim more than it does (137 rules marked A or B, all in step: item 11).
- **Honesty.** The rig has no coat, collar, breeches, hose, brimmed hat or bonnet. So every later person carries `fit`:
  `true` (drawn as the card says), `near` (the outline is right, something smaller is missing) or `stand-in` (a MAIN
  garment is not in the rig: a crowd or a far figure only, never a named person, never a close shot). Each thing that is
  only approximated is written on the casting card as a line that starts with `APPROX:`.

  | Period | true | near | stand-in | In plain words |
  |---|---|---|---|---|
  | Today, 2022 to 2026 | 100 % | 0 | 0 | jumpers, hoodies, straight jeans, white trainers. Ready for close shots |
  | Today, 2000 to 2021 | 39 % | 61 % | 0 | every grown person is near (the rig has one trouser cut; no face masks for 2020 and 2021); children are true |
  | Byzantium | 90 % | 10 % | 0 | tunics, shoulder bands, veiled women, bishops, monks, soldiers. Ready |
  | The medieval West | 74 % | 23 % | 3 % | tunics, gowns and veils, monks by order, nuns, a knight of 1066. No hose, no mitre |
  | The Reformation | 16 % | 50 % | 34 % | women, scholars, ministers, friars are near. A layman in doublet and breeches is a stand-in |
  | 1700 to 1900 | 22 % | 52 % | 26 % | women and clergy are near. A gentleman in a coat is a stand-in |
  | 1900 to 2000 | 13 % | 58 % | 29 % | from the 1950s on mostly near. A man in a suit is a stand-in |

  (Shares are of everyday people over every phase, age and class: `npx tsx tools/qa_cast.ts --say`. The same command lists
  what the rig lacks most often. That list is the order in which to build garments: a suit jacket with a collar first.)
- **Built for it in the rig, opt-in:** the look field `wimple` (white linen round the face and under the chin, inside a
  veil). It is what makes a nun a nun at a glance. The medieval period card had "a linen veil with a wimple" on its own
  list of things to build first.
- **Tried and dropped:** a monk's ring of hair made by joining the side hair with a band in the hair's colour. On dark
  hair it read as a fringe; on fair or grey hair it read as a gold or silver circlet on a friar. Monks keep the bald crown
  with hair at the sides, and the casting card says the ring is missing. Also tried for a woman's cap of 1500 to 1900:
  the Roman felt cap, the skullcap and a hair band in white. None read as a cap. The white head-cloth stays the stand-in.
- **No older person changed.** A finished video (Cana) casts its guests with this helper. Three fingerprints of 1,260
  people, 17 crowds and 200 rig bundles of the fifteen older eras are the same as before, and the self-test now checks
  them on every run.
- **The same waiting switch.** Women's hair, lashes and child bodies are item 6 on the decision page (the full cast). The
  later periods use them like the older eras do. There is nothing new to decide.
- **Looked at:** five proof pages, comp `CastSheetLate` (frames 0 to 4 = `CastSheet` pages 7 to 11): today, Byzantium, the
  medieval West and the Reformation, 1700 to 2000, and a close look at nuns, monks, more decades and young men's beards.

### The letters on a casting card (item 11)

- **What was wrong.** Every dress rule of the later periods carries the letter of the period card line it came from
  ([A] an object or picture of the time, [B] scholars agree, [C] our choice). The self-test proved only that one WORD of
  the rule was still somewhere in the card. Many of those words were common ones ("tunic", "red", "hood"), found in a
  dozen card lines of both letters. So when a card line's letter changed, nothing noticed.
- **What it found on the day it was built.** (1) One stale letter: the plain round iron helmet of the Viking age was [A]
  on the casting card and is [B] on the period card since 09:06 PST. (2) Two rules about beards in Byzantium pointed at
  the wrong card line (the rules were right, the pointer was not). (3) About fifty rules leaned on a common word.
- **What it does now.** Each rule names a few words that only ONE card line holds, or only lines of one letter. The
  self-test looks them up in the card file as it is today and fails when any line that holds them carries another
  letter. 61 rule lines were re-pointed; 137 rules are marked A or B and all are in step with the cards.
- **Proof that nothing else moved.** Every later person the pack can make in a wide sample (651,168 people: six periods,
  25 years each, both sexes, seven ages, four classes, eleven roles, four orders, four seeds), before and after: no look
  differs, no fit and no approximation differs. The only change on any casting card is that one letter, on 480 of them.
  3,600 people of the fifteen older eras, compared whole: none differs.

### The walk check (item 8)

It runs on every draft with a walker (`qa_all.py --comp`, the row "walk audit"), so a blind spot here is a blind spot in
every new video.

- **What was wrong.** (1) It followed a walker by his rig id. In a whole video the probe's browser tabs give the same
  person a different id from frame to frame, so his steps fell apart and were never measured: on the Daniel probe the id
  changed in 26 of 27 neighbouring steps and the check printed "nobody walks". (2) With the person followed, two older
  faults showed. A camera push-in on a man who stands still read as a slide of 3.4 px a frame (Daniel 18.5 s). And a
  walker who skates at one steady speed was taken for "the camera travels with this walker" and passed, with a camera
  that did not move (the bride in Nicholas at 18.4 s: "ok 0.40" on one probe, FAIL 9.54 on another probe of the same video).
- **What it does now.** One line each time a person is on screen, with the frames. Where the probe recorded the 3D camera,
  the floor point under a planted foot is found in one frame and its place in the next frame is worked out through that
  frame's camera: only what the foot does besides that is a slide. Shots drawn in 2D are measured as before.
  `--by-id` gives the check exactly as it was, to compare. `--steps` lists every step that slid. `--self-test` runs 18
  planted cases (each built from a small world: a camera, a body, two feet). Since item 14 it runs 23.
- **A run is not a walk.** Above about 2.4 m/s nobody can walk on this figure's legs (Froude number 1; the textbook
  limit, strong). Steps taken that fast are not judged as a slide. They get a RUN line, a warning, so somebody looks.
- **CARRIED: the decision I made.** This rig cannot plant a foot in depth. In a walk toward or away from the lens, and
  when a front-view walker is moved across the floor, the planted foot travels with the body. The check now says so in
  words. How bad is it? I looked at the real frames of the two Nicholas shots it names (the bride at 18.4 to 19.3 s, and
  Nicholas from behind at 31.0 to 31.4 s; both about 10 px a frame). Under a floor-length robe the feet are slivers at
  the hem, and I could not read a skate in either. So: **with the legs in view** (a short tunic, trousers) it is a FAIL,
  and the line says to frame the walk from the knees up or stage it side-on with the planned walk (the lesson of the
  Forgive rebuild). **Under a long robe**, seen from the front or from behind, it is a WARN that names the frame to look
  at. A robed figure that is moved while it does not walk at all (it glides) stays a FAIL, and so does a walker drawn
  side-on whose feet are dragged. For this the rig's probe now says what the legs wear (one probe-only field, `legs`).
  A probe file made before today does not say it; there a carried slide is a FAIL that asks for a new probe.
  **Later the same day the rig learnt to plant a foot in depth (item 14),** for a planned walk that is given `place`. The
  grading in this bullet still holds for every walk that is not; the CARRIED line now names that cure first.
- **A swish pan is not judged.** While the floor itself streams through the picture faster than 40 px a frame nobody can
  see a foot slide, so those steps are left out and counted in a note.

### The procession walk, and mourners (items 12 and 13)

**Why these two.** After item 11 I read the plan of the next video, Bury (`docs/bury/animatic.json`, `docs/bury/script.md`).
It has a village funeral in two shots: sons carry the wrapped body on an open bier, veiled mourners follow, and the men's
necklines are torn. Later the son stands in a clean tunic with NO TORN ROBE on screen. The plan calls his whole neckline
"the silent tell". The rig could not draw a torn neckline, the cast pack had no mourner, and the slow walk I had built
for a burial had only been measured, never seen. All three would change that video. An earlier line of mine said that
nothing left would change the next video: it was written before I had read that plan, and it was wrong.

**The procession walk (item 12), and why `solemn` is gone.**

- **What happened.** In item 6 I had added a walking mood `solemn` (66 steps a minute), from the finding that people stop
  swinging their arms under about half a metre a second. I had proven it by numbers only. For this item I put it on a
  test page and ran the walk check on the finished picture. No foot slid. But every solemn walker got two warnings from
  older rows of my own tools: SLOW-MO (66 steps a minute with short steps; the row asks 84 or more of a procession) and
  GLIDE (0.16 body-heights a second; the row asks 0.3 of a calm walk on screen).
- **The measurement that decided it.** The planned walk on this figure, whose legs are about two thirds of a real
  person's (236 units = 0.59 m), so that at a real rhythm it covers less ground than a person does:

  | Walk | A step every | Step | Speed | 3 m take | Largest arm swing | The walk check |
  |---|---|---|---|---|---|---|
  | calm (`normal`) | 16 frames (110 a minute) | 0.39 m | 0.71 m/s | 4.2 s | 35.8 units | clean |
  | **`procession`** (in the engine since 2026-12-18) | 21 frames (84 a minute) | 0.37 m | **0.51 m/s** | 5.8 s | 0 | **clean** |
  | `grief` | 21 frames (86 a minute) | 0.33 m | 0.48 m/s | 6.3 s | 4.8 | clean |
  | `sad` | 20 frames (90 a minute) | 0.35 m | 0.52 m/s | 5.7 s | 9.6 | clean |
  | `solemn` (mine, taken out) | 27 frames (66 a minute) | 0.29 m | 0.32 m/s | 9.3 s | 1.8 | SLOW-MO and GLIDE |
  | `procession` under a bier | 23 frames (77 a minute) | 0.33 m | 0.43 m/s | 7.0 s | 0 | one SLOW-MO note |

- **The decision.** `solemn` is taken out. The older style `procession` already walks at the half metre a second that the
  research names, with still arms, and it passes the check that `solemn` failed. I had not compared the two before I
  built mine: that was the mistake. Nothing had used `solemn` yet (no video, no installed skill, no rule; I searched). I
  did not teach the check to excuse it, because the check was right: nine seconds for three metres, under a long robe,
  is a figure sliding. An earlier line of this page also gave its speed as 0.48 m a second; that was the table's number
  for a real leg, and on this figure it was 0.32. The walk self-test now measures `procession`, and it fails if anybody
  adds a mood slower than 78 steps a minute.
- **A bearer** walks `procession` with `load: {kind: 'beam', mass: 0.3, side}`: 0.43 m a second, the carrying arm still,
  the body leaning 3.5 degrees. The check prints one SLOW-MO note there, and it is right for a man under a load.
- **Seen.** Comp `ProcessionWalkTest`, ten seconds (`out/toptier/people/procession_walk.mp4`, not in git): a calm walk,
  the same man in a procession, a funeral line of three mourners, and the procession walk from the side. In the line two
  walk `procession` and the woman walks `grief`, head bowed; each starts a little later than the one in front and on the
  other foot, and each walk is planned on that person's own leg length. I looked at six frames across the ten seconds
  and at a strip of seven frames through one step. It reads as a slow, upright walk. The arms hang as a mirror pair:
  right for this walk, dull for a shot. Give the hands a mantle or a thing to hold.
- **In the picture.** `npx tsx tools/qa_walk.ts out/qa/ProcessionWalkTest_probe.json`: PASS, no warning, six walkers,
  the worst planted-foot slide 0.00 px a frame for each. With `solemn` the same page had passed with ten warnings.

**Mourners (item 13).** New knowledge first, each line with its source and one word for how sure it is.

| Sign | Source | How sure |
|---|---|---|
| The garment torn at a death | Gen 37:34; 2 Sam 1:11; 2 Sam 3:31 (the same verse names the bier) | certain |
| Dust on the head, with the torn clothes | 2 Sam 1:2; 1 Sam 4:12; Job 2:12 | certain |
| Bare feet, the head covered | 2 Sam 15:30; Ezek 24:17 (it forbids them to a man told not to mourn) | certain |
| Both a man and a woman tear; for a parent "until he reveals his heart"; for others a handbreadth | Babylonian Talmud, Moed Katan 22b (https://www.sefaria.org/Moed_Katan.22b; read today through the site's text service) | strong for the rule; likely for a Galilean village about the year 30 (the rule was written down about 500 and quotes teachers of the second century) |
| A woman tears so that her chest is not bared (the inner garment first, turned round, then the outer) | the same page, in the name of Rabbi Shimon ben Elazar | the same |
| Never black; an open bier, no coffin; hired flute players | `src/lore/01` section 3.7 (Luke 7:14; Matt 9:23) | strong |

What was built, all of it opt-in (nobody changes unless asked to mourn):

- **Four look fields** in `src/characters/Person.tsx`: `tornNeck` (a ragged opening torn down from the collar on the
  wearer's left, the chest's skin in it, darker along the shading edge, one edge fallen open, two loose threads),
  `tornUnder` (a woman: the opening shows her under-tunic, never skin), `ashes` (grey specks and faint smudges on the
  crown, on the hair or on the cloth over it), `barefoot` (the foot in the skin's colour, no strap, no sole line).
- **`mourning(look, {torn, under, barefoot, head, ashes})`** in `src/characters/Casting.ts`: puts the signs on ANY look,
  a named one too, draws a darker mantle over the head (never black) unless the head is covered already, and takes the
  built-in smile off the mouth. It is the lore file's own note for the rig: "ordinary looks with a torn neckline and a
  darker mantle over the head".
- **The cast role `'mourner'`** (`castPerson`, `castCrowd`; Israel and Judea before the year 500): the same person as
  without the role, plus the signs. Every grown mourner has the torn neckline; seven men in ten cover the head; a man
  whose long beard hides the tear always has the dust, others have it 45 times in a hundred. A child has bare feet only.
  A crowd asked for with `roles: ['mourner']` mourns as a whole. Each casting card names the verses.
- **For Bury.** The sons who carry and the family who follow are mourners. The flute players are hired (Matt 9:23) and
  are cast as ordinary people. The son on the shore gets no `mourning()`: his whole neckline and his sandals beside
  theirs are what the viewer reads.

What I looked at, and what it changed (four renders of the test page, `PeopleUpgradeSheet` frame 800):

1. **The first ashes read as a glass cap** (one pale see-through patch). Now they are specks in two greys and three
   faint smudges. A second look showed specks on the brow, so they are kept on the crown.
2. **A long beard hides the tear completely,** as it would in life. So such a man always has the dust, and his card says
   why. The tear reads beside a short or a medium beard.
3. **The women looked exactly as before** (they were veiled already) **and smiled.** The storybook mouth has a small
   smile built in. So a mourner's mouth has none now, and a woman has the modest tear that the later rule describes.
4. **A title was cut off and a head was clipped** by the frame of the closer strip. The third render was looked at whole
   and in doubled crops: the specks sit on the crown only, a woman's pale tear reads against her robe, nobody smiles.
   A fourth render, from the code as committed, showed a row title touching a tall man's hair: the titles were raised.

Proof: `npx tsx tools/qa_cast.ts` ALL PASS, 110 checks (20 of them new: nobody mourns unless asked; a mourner is the same
person plus the signs; a woman's tear never shows skin and reads against her robe; nobody is in black; the three
fingerprints of the older eras are unchanged). Golden: PASS at 11:11 PST (85 identical, 3 within rounding noise, 0 changed, 2 skipped).

Limits, plainly:

- **The dress says who these people are. It does not act.** Grief is acted in the scene (a face cue; the story poses
  `beatBreast` and `tearGarment` exist). I looked at mourners standing and walking, not acting.
- **Nobody has seen them in a set, in a light plan or at the true shot sizes of Bury.** Both funeral shots there are
  wide, so the tear will be a few pixels; the bare feet, the covered heads and the bier will carry the picture.
- **The side is our choice.** The later rule says "until he reveals his heart", and left is where the heart is. No source
  of the first century names a side.
- **On a body turned more than 35 degrees, and from behind, the tear is not drawn.** Turned bodies wait for the owner's
  yes in any case. It is not drawn on a kilt or on modern dress either.
- **Bare feet under a long robe are two skin-coloured slivers.** They read on a short tunic. No toes are drawn (the owner
  asked for simple legs and feet).
- **What the funeral shot still needs, and I did not build:** a bier with a wrapped body and a double pipe (props, the
  worlds session's kit: section 3 e 14), the bearers' hands on the bier's poles (the walk planner's load and a `grip`
  hand do it, as page 7 of `LocomotionTest` shows for a beam), and the flute player's two hands at the mouth (a hand at
  the face needs explicit elbows). Since item 15 the bearers and their hands are built, on a stand-in bier: below.

### A walk toward the camera: feet planted in depth (item 14)

**Why.** Bury's funeral "goes out of the gate" toward the camera, and its bearers have bare legs. The walk check of item
8 would fail that shot (CARRIED, with the legs in view), and its only cures were to cut the walk off at the knees or to
turn it side-on. The rule of 2026-12-20 ("a walk TOWARD the lens is framed from the knees up") came from the same gap.

- **What was wrong.** The stage hands the rig ONE floor point for a person, and the rig drew both feet from the body. A
  planned walk laid its footprints along a line, but the rig could only show that line ACROSS the picture.
- **What it does now.** The scene gives `locoRig` one more thing, `place`: the route as the picture shows it.
  `routePlace3(cam, lineAt(from, to))` on the 3D stage, with the shot's own camera at this frame, so a moving camera is
  fine; `placeLine2(a, b, len)` in a shot drawn in 2D (`src/engine/motion/WalkPlace3.ts`,
  `src/engine/motion/Locomotion.ts`). The body stands at `place` of its own spot and each foot at `place` of ITS spot.
  So the foot nearer the camera is drawn lower, with a longer bare leg, and the farther one higher. Everything else of
  the planned walk works as before: styles, moods, loads, stops, `followRoute`, `back` for someone who walks away.
- **Opt-in, to the last digit.** With no `place` the rig gets no new field (a self-test says so), and the golden check
  passed with 0 changed frames (12:01 PST).
- **Five faults that the first pictures showed, each fixed before the commit.** (1) The hem of a long robe hid the foot
  at every step: the hem now follows the nearer foot down only past the body's own dip. (2) A man who walked straight
  at the lens from the side of the picture turned his head away: the head now turns by the walk's sideways share ON
  THE FLOOR, not in the picture. (3) A planted bare foot rode up and down with the hips, about 10 units (3.3 px a
  frame on that page). This flaw is older than today and nobody had measured it. It is fixed for walks that give
  `place` and left alone for all others, because finished videos have it. (4) A planted foot crept sideways: its side
  offset was scaled like the body, not like the foot. (5) The elbows flared: an arm that swings toward the lens was
  drawn swinging into the body.
- **A sixth, found one item later on the bier page and fixed with it.** Where two bare legs cross on a walk at an
  angle, the far FOOT lay on top of the near shin: a foot half-way up the other leg. The rig always drew the left leg,
  then the right. On a walk in depth it now draws first the leg whose foot stands farther from the camera, so the near
  leg lies over the far foot; the two shoes under a long robe follow the same order. The order changes only at a
  moment when the two legs are apart in the picture (worked out for any angle of the way, in the code's comment), so
  nothing pops. Opt-in like the rest: only for feet that carry the depth field (golden PASS at 13:15 PST (85 identical, 2 within rounding noise, 0 changed, 2 skipped)).
- **The walk check was blind here too.** It measured only the sideways part of a slide. A walk straight at the lens
  moves its feet DOWN the picture, so carried feet passed. It now measures along the body's own travel over the floor,
  in any direction of the picture (`tools/qa_walk.ts`; 23 planted cases, 5 of them new). Its CARRIED line names the cure.

Measured on the test page (comp `DepthWalkTest`, 19 seconds: three men walk at a still camera, then two cross under a
camera that rises; `out/toptier/people/depth_walk.mp4`, not in git):

| Who | Feet | Worst planted-foot slide |
|---|---|---|
| the left man of part 1, kept the old way on purpose | carried | 5.14 px a frame: FAIL, with the CARRIED line |
| the middle man, short tunic | planted in depth | 0.20 |
| the right man, long robe | planted in depth | 0.09 |
| the two who cross in part 2 | planted in depth | 0.10 and 0.10 |

The stricter check on the older probes. Five keep their verdicts (the furnace, Cana, the Goliath re-cut,
the Forgive king rebuild, the procession page). Four change, and each was read:

| Probe | Before item 14 | After | What it is |
|---|---|---|---|
| Nicholas, the father, frames 501 to 531 | ok 0.45 | FAIL 2.12 with CARRIED on the old probe; WARN 2.12 on the probe that says what the legs wear | a walk in depth under a long robe |
| Daniel, frames 555 to 582 | WARN 0.86 | FAIL 6.40 with CARRIED | Daniel walks to his window, seen from behind. The old probe does not say what the legs wear. I looked at four frames of the finished video: a floor-length robe, the feet are slivers at the hem, no skate to be seen |
| Daniel, frames 879 to 933 | WARN 1.32 | FAIL 2.78 with CARRIED | the king comes to the pit, toward the lens, in a long robe. I looked: not readable as a skate |
| Moment, the thief goes in | FAIL 3.56 | FAIL 14.13 | the same fault, now with its part in depth |
| The six-shot camera test, the led fisherman | WARN 1.27, FAIL 3.06, WARN 1.22 | FAIL 14.93, FAIL 3.43, WARN 1.81 | bare legs, led toward the lens (section 3 e 11) |

Limits, plainly:

- **The figure is still the front or the back drawing.** Such a walk reads by its feet, its growing size and the floor,
  not by a turning body. On a walk at an angle the bare legs open wide on one step and cross on the next: the feet
  follow the way, the drawn hips face the camera.
- **Far away the two feet are close.** At 8 m from a camera at eye height they stand about 20 px apart, up and down; at
  12 m, 10 px. True, but hard to see: bring the camera nearer or higher when the walk matters.
- **A figure drawn smaller than the standard (a child) is not proven,** and the hem that follows the nearer foot was
  judged on the test page only.
- **A walk without `place` is drawn exactly as before.** No finished video changed.

### Four bearers and a bier (item 15)

**Why.** It was item 2 of my own "next" list, and it is the first shot of Bury in which people do one thing together.

- **What was built.** `src/engine/motion/CarryParty.ts`: `carryParty({t0, x0, to, side, spots})` plans one walk for each
  carrier at the same pace to the last digit (the thing they share is never stretched; measured 0.00 units apart over a
  whole walk), each on the other foot from his neighbour. With it: `bierSpots(len, half)`, `leadSide`, `shoulderAt`
  (where a carrier's shoulder is in the picture), `handOnPole`, `poleGrip` (the carrying hand, from the hand planner),
  `carried` (the feet numbers without lean and sideways sway). And the page `BierProcessionTest`, ten seconds: four bearers cast as mourners, a wrapped body on a bier, three
  mourners on walks of their own behind (`grief`, `procession`, `sad`), a wall with a gate, a camera that travels with
  them and rises. Every foot is planted in depth (item 14).
- **It took four pictures.** (1) A bier of true width (0.55 m) with a body of real proportions was a toy stretcher
  between heads that are 0.7 m wide. A pole carried on the shoulder toward the bier lay across a bearer's chest. The
  far bearer seemed to hold a white bundle. The wall was black, because the light grazed it. (2) Sized to this figure
  and carried on the leading shoulder, from a camera 5 m up: the wrapped head and the far back bearer's head lay on
  top of each other, and the near front bearer's head hid the rest of the body. (3) From 9 m up, with narrower lanes:
  it read. But the far bearer's arm, drawn once more over the bier so that his hand would show, lay on the wrapping
  like an arm coming out of it. (4) That second arm taken out: the picture as it stands. I had given this item two
  rounds of looking and fixing. The last change to the page was the removal of one drawing, so I made it. (5) Then a
  strip of frames from the clip showed a far foot drawn over a near shin where two legs cross. That was a fault of
  the rig, not of the page: item 14's sixth fault. I fixed it in `Person.tsx` and made the clip again.
- **Then the hands (13:23 and 13:34 PST, in the same commit).** The rig audit named the bearers' closed hands as empty
  grips, and the acting check counted every hand on the page as idle. Each carrying hand now comes from the hand
  planner: `poleGrip` gives a shaft hold at the pole's own angle in the picture, and a short piece of the pole is
  passed as `hold`, so the fingers wrap it. Two of the three mourners act their grief with a hand at the chest (a
  woman's fist on her breast, Luke 23:27; a young man's clasped hands, our choice); the third is still. A hand laid on
  the head (2 Sam 13:19) is not drawn: this figure's arm does not reach the top of its own head. After it the rig
  audit has one row left (the four bearers share one arm pose, which is right for four men under one bier), and idle
  hands went from 100 % of screen time to 0 %.
- **What it teaches** (in the helper's header and in the skill text R10). Size what is carried to this figure. Draw it
  THROUGH the drawn shoulders, never projected by itself: a pole projected truly lands 15 to 63 rig units beside the
  drawn shoulder. Everybody carries on the LEADING shoulder as the picture shows it. The order of drawing: the far
  pole, the farthest carrier, the thing, the near pole, the others. A high camera at about 45 degrees to the way.
  The carrying hand from the hand planner, with a piece of the pole passed as `hold`.
- **Measured.** `npx tsx tools/qa_walk.ts out/qa/BierProcessionTest_probe.json`: seven walkers, 300 frames, the worst
  planted-foot slide 0.00 px a frame for each. PASS with one note: SLOW-MO on the young mourner at 72 steps a minute.
  He keeps the bier's speed (0.42 m a second) with his own step, and that is right behind a load. The bearers walk 78
  steps a minute, a step of 0.32 m.
- **Seen.** Five stills across the ten seconds and a doubled crop of the party; then, from the clip
  (`out/toptier/people/bier_procession.mp4`, not in git), eight frames six apart, a strip of 24 frames through two
  steps of one bare-legged bearer, and a four-times zoom on two bearers' legs where they cross, before and after the
  rig fix.

Limits, plainly:

- **The bier is a stand-in drawing:** a slatted bed between two poles, and a wrapped form with a bound head. The real
  one belongs to the prop kit (section 3 e 14), at the size this page found.
- **The far back bearer's carrying hand is hidden** behind the wrapped head. He reads as the man at the head end.
- **The four bearers keep one beat** (78 steps a minute), neighbours on opposite feet. Men under one load walk so, but
  their strides open and close at the same moments.
- **Flat figures on a walk at 45 degrees.** Everyone faces the camera while the party walks to its right (the first
  limit of item 14).
- **The camera had to be 9 m up.** A level shot of a bier party hides the body behind the big heads. Bury's plan says
  "wide, high, crane up" for this shot, which fits.
- **No flute player** (no double pipe in the kit), **no light plan on the page**, a plain wall, and the party walks one
  straight way at one pace.
- **Nobody has watched it play.** I judged stills and strips of frames.


---

## 0b. AFTER THE REVIEW (13:20 PST to 15:46 PST)

At 13:20 PST the coordinator sent five points from an independent check of this hand-over
(`docs/research/TOPTIER_2026-12/merge/04_verify.md`, sections (a), (d) and (e)). I tested each one on the frames before
changing anything. All five were true. Two were faults of mine that I had not seen, and the first of them could have
undone a correction the owner gave.

| # | The point | How it was tested | What was done |
|---|---|---|---|
| 1 | BACK-VIEW told a hanging hand seen from behind to be mirrored. Mirrored, its thumb points AWAY from the body | Nicholas v5 at 31.0 s, both of the father's hands at four times size, beside the owner's note on v5: "his thumb should be facing his body" | TRUE, and my diagnosis had the father's thumb side the wrong way round. The check, the diagnosis, the people card and four skill lines are corrected |
| 2 | Turned bodies were among my first three yeses, and their own sample picture sliced the far arm with a straight line | the two sample stills at full size | TRUE. The look is REPAIRED (a second pass, opt-in) and it is ALSO out of my first three. The picture is remade |
| 3 | BOARD-TILT counted a body hidden by flames, EMPTY-GRIP a fist that is meant | the furnace at 2.5 to 3.0 s and at 26.0 s | TRUE. Both rows are tightened and the cases are in the self-test (54 of 54) |
| 4 | Save every golden run's output under `out/qa/` | | done for every run of today: section 6 names the files |
| 5 | A second opinion on the twelve looks belongs beside my own advice | I read it against the twelve pictures at full size | it is on the decision page: a column in the table, a line under every look, and in blue under every picture. Four of its findings were faults in a DRAWING or in a picture's claim; those are repaired |

### Back-view hands (point 1)

- **What was wrong.** The rig draws both hands as seen from the front. My audit row said: in a back view, mirror every
  hand. For a hand whose back or palm we see (it reaches, holds, or is laid on something) that is right. For a hand
  that HANGS it is wrong: its thumb is toward the body from the front and from behind, and mirrored it points away.
  The owner's note on Nicholas v5 says exactly that. Followed, my advice would have undone his correction.
- **What I had got wrong on top of it.** My diagnosis said the father's hanging hand had its thumb on the outer side.
  I had not looked at both of his hands at full size. Looked at now: the hand the row named is right. The thumb that
  points outward is on his OTHER hand, which is already mirrored for the catch that follows and hangs like that for
  a fifth of a second.
- **Now.** `tools/qa_rig.mjs` prints a row for a reaching hand that is not mirrored, a row for a hanging hand that is,
  and a NOTE ("look at the thumb") for a hand between the two. The diagnosis row is corrected and says what I got
  wrong. The people card says: the thumb toward the body, from the front AND from behind. Skill text V01, V04, V05, V07.
- **Two lines in files I do not own still say "every hand".** Section 3 (e) 15 gives the corrected wording.
- **Limit.** The rig has no drawing of a hand SEEN FROM BEHIND: `mirror` flips the front-view hand. So a hand in a back
  view is still looked at, at full size, every time.

### Two rows that counted what was meant (point 3)

- **BOARD-TILT.** The probe does not record what a scene draws in front of a person, so the check cannot know about
  flames. Two things it can know were added: the legs must be in the picture down to the knees, and a tipped body whose
  feet go down the picture faster than 2.5 shoulder widths a second is falling past. That one is a note now, not a row.
- **EMPTY-GRIP.** Two closed hands low at both sides that mirror each other are two fists, or two hands on a thing of
  the set (the arm rests of a throne). They are a note now, not rows. A fist that is meant takes the shape `fist`.
- **Old against new on all 46 saved probes:** BACK-VIEW 9 rows to 7, BOARD-TILT 4 to 2, EMPTY-GRIP 20 to 16; every other
  kind of row, and every FAIL, the same (35 before and after).
- **Limit.** BOARD-TILT has still caught no true fault on a finished video.

### Turned bodies: the second pass (point 2)

**Why the first pass failed here.** It was built for a turn that passes THROUGH the angles. Between 20 and 48 degrees it
wipes the far arm away with a straight line, so that the arm is gone when the body is side-on. A person who STANDS and
talks is held at 20 to 35 degrees. There the wipe is frozen half-way, across the sleeve, the cuff and the hand. The
reviewer called it the owner's "puppet" fault. It is.

**What `yawStyle="clean"` does.** Opt-in, given with `yaw`. Without it the first pass is drawn to the pixel (the golden
sheet `TurnaroundTest` is unchanged).

1. **The far arm is in front of the body or behind it, never cut.** Which of the two is decided by where the far HAND
   is. Over the body (at the chest, at the belt, on a thing held in front): the arm stays whole, in front, up to 55
   degrees. Otherwise it slides behind the body between 2 and 12 degrees, and from there on it comes out from behind
   the body's own outline, a little forward of the far shoulder (`FAR_OUT` in `src/characters/Turnaround.ts`).
2. **A turned beard ends in a drawn curve** with an ink line (first pass: a straight edge with no line).
3. **The face opening of a mantle or a head cloth turns with the head,** so the far edge of the cloth no longer lies
   over the far eye. Not for a wimple. Long hair is not done.
4. **No stray hairlines.** Looking at the first repair I found a line one pixel high under a woman's hand. I blamed my
   own new clip first, wrongly. Counting pixel rows showed the cause: a copy of a drawing that is sent through an ink
   filter (to give a cut edge its line) shows the last pixel row of its layer wherever the clip lets it through. The
   first pass has the same lines: under a hand, across a belt, beside a head, out into the background. Under `clean`
   every inked copy is clipped, outside its filter, to the narrow band where the ink is meant to show.

**Proof.** A new page, comp `TurnedStandTest` (360 frames): six people (a long beard with wide sleeves, a mantle, a head
cloth, short hair, Christ, a bare-headed Roman) at 12, 22, 32, 42, 55 and 70 degrees in the first pass, in the second,
and turned the other way; the far arm doing six jobs at 32 degrees, the first pass above the second; a slow turn to 60
degrees and back, then a small one to 32. A search for one-pixel seams on nine stills (a row of 12 or more pixels that differs from the row
above while the rows above and below are equal): the first-pass page 2 rows; the second-pass pages and the turn frames
0, but for one that I looked at, a true sliver of neck. The two finished shots with the second pass, at full size: no
sliced arm, whole beards, both eyes of both veiled sisters.

**Watched moving, and measured (15:05 to 15:35 PST).** A still cannot show a pop. So the last check of the round was a
clip of the two turns (`out/toptier/people/turned_turn.mp4`, eight seconds) and a count, person by person, of the
pixels that change from one frame to the next. A smooth turn gives a smooth curve. A part that goes in a frame or two
stands above the frames beside it.

- **Found: the far arm blinked away.** A man with a hanging far arm, in the small turn: 2,685 changed pixels at 4.7
  degrees, then 4,714, 6,389, 6,360 and 3,867, then 2,446 at 8 degrees. Enlarged, the whole arm went behind the body
  between 5 and 7 degrees, and from 7 to 10 degrees the man had no far arm at all. The cause was mine: I had eased the
  edge that wipes the arm over 3 to 9 degrees, across the first pass's wide span, so the edge was outside the arm for
  two thirds of those six degrees.
- **Repaired.** The edge now crosses the arm at an even pace from 2 to 11.5 degrees, over a span little wider than the
  arm (`yawArm` in `src/characters/Turnaround.ts`, the `clean` branch only). The same man, the same frames: 3,063,
  3,683, 4,551, 5,019, 5,575, 5,596, 5,749, 5,835, 5,135. No frame stands above its neighbours: the arm narrows over
  about ten frames. The count finds no pop on any of the six people in either turn.
- **What follows from it.** Under 12 degrees a hanging far arm is half-way behind the body, cut by a straight inked
  edge. So a person who STANDS turned is given 12 degrees or more. The skill text (V11) and the decision page say so.
- **Left as it is: the back of a mantle.** On the woman the count steps from 4,136 pixels at 13.5 degrees to 7,503 at
  14.3 and stays near 6,900. Enlarged: the cloth that hangs down her back comes into view on the near side with a
  first step about 14 units wide, and then widens. It is the first pass's cut (`hairCut` keeps the cut off the figure
  until the hairline has passed the edge of the head), and the first pass does the same. I did not soften it. A softer
  cut leaves a thick dark line beside the near arm at held angles of 11 to 13 degrees, and the held picture is the main
  use. The decision page tells the owner to look at the woman in the clip.
- **For the owner** the small turn alone is `out/decisions/03_turned_T05_clip.mp4` (four seconds).

**What else I got wrong on the way.** A far hand that peeks out past a turned chest looked like a fault to me. Worked
out, it is right: when the body is turned, forward is toward the far side, so a hand held forward of the far shoulder
shows beyond the far edge of the chest.

**My advice changed.** From "yes, one of the first three" to "yes, on ONE new video first, up to about 30 degrees".

Limits, plainly:

- **Long loose hair (Christ; a woman with her hair down) is weak past about 20 degrees.** At 32 the far lock hangs as a
  loose flap; at 42 it covers the far eye. Looked at on the proof page; not repaired.
- **Past about 40 degrees everyone is weaker:** the cheek's blush shows in the bump of the profile, and the far end of
  a head cloth crosses the cheek. The first pass and the second alike.
- **The first pass keeps its hairlines.** It must stay as it is to the pixel, so `yaw` without `yawStyle="clean"` still
  has them. Nothing uses `yaw` yet.
- **The cure for the hairline is a clip, not the cause.** A FUTURE inked copy inside a figure can leave one again. The
  seam search finds it, and the page's header says how.
- **Not tried:** `clean` on a person who walks while turned. A turned person who walks nearly side-on is still not
  possible at all. A turn has been watched on the test page only, never in a finished video.
- **Between about 9 and 11 degrees very little of a hanging far arm shows** (a dark line, then a sliver). From 12
  degrees the sliver grows to about a third of the sleeve at 32. In a turn that passes it is a frame or two.
- **The back of a mantle comes into view in one step at 14 degrees** (above). The first pass and the second alike.
- **`TurnedStandTest` is not one of the golden sheets** (those are the coordinator's), so the second pass has no pixel
  guard yet: section 3 (e) 16.

### The other faults the second opinion found (point 5)

- **The elbow crease read as a stray tick.** Confirmed at three times size on the furnace still: the crease and a
  second, shorter fold line met at the inner corner of the arm. It is one short soft line now, under half the limb's
  width. Every still that shows the look was made again.
- **The shoe picture claimed something it did not show.** The pair from Cana (a servant in sandals) showed no change at
  all: Cana is pinned to the classic hands, and with them it keeps its older bare legs, which the shoe look does not
  reach. The pair, and the words "a sandal keeps its strap", are out of the page.
- **Found while looking at the shoe picture again: a man seen from behind stood on two shoes turned straight out to
  the sides.** From behind, the toe is on the far side of the foot. The shoe is now drawn shorter from behind: the
  heel and a little of the outer side.
- **Lashes "make the bride look cross".** I agree: they are heavy on her. The lash drawing is on the golden sheet
  `CastSheet`, so I did not redraw it. Built instead: `<LampstandStyle lashes={false}>` leaves them off for everyone
  inside it, and the picture of look 6 now shows the daughters three ways: as published, with lashes, without. The
  owner can say "yes to 6, no lashes".
- **Eyes that look aside while the head is held still look a little startled.** True on the two sisters. The page says
  the head should turn too. Not built: in a new video the face plan turns the head.
- **The man seen from the side on the step test looks weak,** his head pushed forward. True. That is this figure's side
  view, not the step. It is named on the page and not repaired.

---

## 1. FOR THE OWNER

1. I looked at full-size frames of your four newest videos and counted every correction you ever gave. About 45 of every
   100 are about the drawn people. In the newest four videos it is about 68 of every 100.
2. Most are arms and elbows, and hands that do not really hold what they touch. A new kind began three days ago: bodies
   that kneel, bow, fall, or are seen from behind.
3. The ten weakest things about our people, with pictures: `04_PEOPLE_DIAGNOSIS.md`. They are not mistakes. They are
   dullness: each one passed the checks we had.
4. I built four new looks, all switched OFF: eyes that show where they look · arms that rest like a person's · a shoe with
   a sole · an arm with an elbow. No finished video changed (85 saved reference frames are the same as before).
5. Eight older looks were already built and OFF, so twelve now wait for your yes. ONE page asks you:
   `docs/decisions/PENDING_SWITCHES.md`. Each look has one picture: a frame of your own video as published, and the same
   frame with the look on. Three looks show best when people move, so they also have a short clip (1, 3 and 8).
6. My advice: yes to 10 (arms that rest like a person's), 9 (eyes) and 6 (a full cast) first. Try 3 (people turned
   toward each other) on ONE new video: it does the most, and it has the most left to go wrong. For the step pick B. Try
   "grown" proportions on one video. No to Pro Look: I measured it on six of your shots. Its shading shades people a
   second time, now that every new video has the light plan. Only a slightly heavier outer line is left of it, and that
   is too small to be worth slower renders. A yes only changes NEW videos.
7. Four new checks run on every draft: a body tipped like a board, a kneeling body that is a box, a closed hand with
   nothing in it, a man drawn wrongly from behind. Two new numbers: how long a person's two arms are mirror images, and
   how long he looks at the viewer while someone stands beside him.
8. The checks found small leftovers in two finished videos (for example soldiers seen from behind in the furnace, whose
   pushing hands have the thumb on the wrong side). I did not touch finished videos. The list is in section 3 (f).
9. I prepared 128 small changes to the eight people skills, and one page to walk on every draft (the people card). The
   coordinator has installed them. Twenty-three more small changes for the newest pieces wait the same way.
10. New since the morning: people of later times. The cast helper could only make people up to about the year 500. It
    now also makes people of Byzantium, the Middle Ages, the Reformation, 1700 to 1900, the 1900s and today. People of
    today and of Byzantium are ready for any shot. For the times between, the helper says on each person's card when a
    garment is only a stand-in (our figures have no coat, collar or hat yet), so nobody is passed off as right.
11. Also new: a kneeling person in a robe is now a drawn lap in his own cloth everywhere (it used to be a squashed box in
    story poses), and a nun's white linen round the face.
12. One check was blind and is fixed: the check that looks for sliding feet. In a whole video it lost track of people
    and said "nobody walks". It now follows each person, takes the camera's own movement out, and says in plain words
    when feet are carried along with the body. On your Nicholas video it finds three such moments. I looked at them:
    under the long robes they do not show. With bare legs they would, and the check then fails the draft.
13. For your next video (Bury): people who mourn. A mourner now has a robe torn at the neck, bare feet, the mantle over
    the head, and sometimes dust on the hair. Each sign comes from the Bible verses that name it. Nobody wears black. So
    the son whose robe is NOT torn will stand out beside them, as your script wants.
14. I also built a very slow walk for the funeral and took it out again. Once I saw it in a picture it looked like slow
    motion, and my own check said so. The walk we already had for a procession is the right one. There is a ten-second
    test clip of it with three mourners.
15. New at midday: people can now walk toward you. Until today, when someone walked toward the camera, his feet slid
    over the ground, so such walks had to be cut off at the knees. Now each foot stays on its own spot on the floor.
    There is a 19-second test clip.
16. For your next video (Bury) I built the burial party once, as an example to copy: four men carry the wrapped body out
    of the town gate, and three mourners follow. No foot slides. There is a ten-second clip. The bier is my own simple
    drawing for now; a proper one belongs on the shelf of period objects. One thing I learned: the camera must look down
    from high up, or the men's big heads hide the body. Your plan for that shot already says "from high".
17. In the afternoon another Claude session checked my work without my notes. It found five things, and all five were
    right. The worst: one of my new checks gave advice that would have undone a correction of yours. It said to flip a
    hanging hand seen from behind, which turns the thumb away from the body. You had said the thumb should face the
    body. That advice is corrected everywhere I own.
18. The same check looked at the twelve pictures and gave its own advice. It is now on the decision page beside mine,
    in the table and in blue under every picture, so you see both.
19. It was right about look 3 (people turned toward each other): the picture sliced a man's arm with a straight line.
    I repaired that, and a beard that ended in a straight cut, and a veil that lay over an eye. The picture is new. I
    also took look 3 out of my first three. My first three are now 10, 9 and 6, the same as the other session's.
    Then I watched look 3 move on a test clip and measured it. The far arm blinked away at the start of a turn. That is
    repaired too. One small thing is left: a woman's mantle shows its back quite suddenly at one point of the turn.
    The clip is `out/decisions/03_turned_T05_clip.mp4`.
20. Three smaller repairs from the same check: the crease at the elbow is one soft line now (it read as a stray tick), a
    man seen from behind no longer stands on shoes turned out to the sides, and you can now say "yes to 6, no lashes"
    (the picture shows the daughters with and without them).
21. Not proven: nobody has watched any of this in a video, and three of the four new looks are small in finished shots.
    Whether people watch longer because of it, only an upload can say.

**You decide:** yes or no for each of the twelve (which one for 1 and 7).

---

## 2. FILES

All new behaviour is opt-in. Defaults draw the same pixels as before.

### Changed

| File | What |
|---|---|
| `src/characters/Person.tsx` | three opt-in looks read from the style (`gazeLook: 'read'`, `shoeLook: 'formed'`, `limbLook: 'formed'`); the probe now records where the scene aims the eyes (`lx`, `ly`, `gaze`), the rear beard (`brear`) and mirrored hands (`mirL`, `mirR`) |
| `src/engine/Lampstand.tsx` | `<LampstandStyle gaze shoes limbs rest>`; `<LampRig rest>`; `LampstandPreviewContext` (turn any switch on from OUTSIDE a finished shot, for pictures only); `LAMPSTAND_PEOPLE2`; four new entries P1 to P4 in `LAMPSTAND_PENDING` |
| `src/Root.tsx` | only my own lines: six imports and six `<Composition>` entries (`PeopleUpgradeSheet`, one page per 100 frames; `PeopleDecisionShots`; second round `CastSheetLate`, `ProcessionWalkTest`, `DepthWalkTest` and `BierProcessionTest`). In the second round the working copy also held lines of the worlds session; I committed my four lines alone (`99c1db4`) and left theirs for them |
| `tools/qa_rig.mjs` | four new WARN rows: BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW. Second round: EVERY row, old and new, follows a person by seed and robe, not by rig id (`--by-id` = the old way); `--jumps` keeps its exit code; self-test 40 cases |
| `tools/qa_acting.py` | two new rows: A5 twin arms, A6 eyes on the lens beside someone; self-test 17 cases |
| second round: `src/characters/Person.tsx` | one more opt-in look field, `wimple` (white linen round the face inside a veil) |
| second round: `src/characters/Casting.ts` | `era` may be one of six later period cards; `year`, `order`, `church`; roles monk, nun, clergy, bishop, soldier; peoples european, eastAsian, southAsian; each later person carries `fit`, `approx`, `source`; `castCrowd` takes a list of peoples |
| second round: `src/characters/CastSheet.tsx` | pages 7 to 11 (the later periods) and the comp `CastSheetLate` (one page per frame) |
| second round: `src/engine/ProLook.tsx` | `ink.crisp` (a hard-edged outer line), the preset `PRO_LOOK_CRISP` (the outer line alone), and the fix for the pale plate under a figure on a dark floor |
| second round: `src/engine/BodyActions.tsx` | `kneelSoft="dressed"`: the drawn lap in the person's own cloth |
| second round: `src/engine/acting/StoryStage.tsx`, `src/engine/motion/Transitions.tsx`, `src/engine/contact/TouchStage.tsx` | `kneelSoft` passed through `StoryScene`, `FloorActor`, `TouchScene`, `TouchActor` |
| second round: `src/engine/motion/Locomotion.ts` | a walking mood `solemn` was added (`bd5730d`) and taken out again the same day (item 12). A comment in its place says to use `procession`, and why |
| second round: `tools/qa_cast.ts`, `tools/qa_locomotion.ts` | 110 checks (was 35) and 50 checks (was 48). The cast check also compares each rule's letter with its period card as the card is today, and has 20 checks for mourners. The walk self-test measures `procession` and fails if a mood slower than 78 steps a minute is added |
| second round: `tools/qa_walk.ts` | follows the person, one line each time he is on screen; takes the recorded camera out exactly on a 3D set; RUN and CARRIED lines; `--by-id` (the old way), `--steps`, `--self-test` (18 planted cases) |
| second round: `src/characters/Person.tsx` (probe data only) | the feet report says what the legs wear: `legs: 'bare' | 'trousers' | 'robe'` |
| second round: `tools/qa_rig.mjs` | a kneeling person's second arms piece is paired with the person (no false TWIN-POSE); self-test 41 cases |
| second round: `src/sheets/toptier/people/PeopleUpgradeSheet.tsx` | page 7: the rig's own `pose="kneel"` beside the drawn lap. Page 8: mourners, the same six people without and with the signs, a closer strip and the feet (nine pages now) |
| second round: `src/characters/Person.tsx` | four more opt-in look fields, for mourning: `tornNeck`, `tornUnder`, `ashes`, `barefoot` |
| second round: `src/characters/Casting.ts` | `mourning(look, {...})` and the cast role `'mourner'`; a crowd asked for with only that role mourns as a whole |
| second round: `src/engine/BodyActions.tsx` | the soles of the kneeling lap follow `barefoot` |
| second round: `04_skill_fixes/check_people_fixes.py`, `R_round2.fix.txt`, `C_card.fix.txt`, `00_README.md` | two more skill changes (how to read the walk check) and one more card line; the check fails on an unclosed change block |
| second round: `docs/decisions/PENDING_SWITCHES.md`, `docs/decisions/make_decision_sheets.py` | item 2 (Pro Look) rewritten with what was measured; its picture rebuilt |
| second round, item 14: `src/engine/motion/Locomotion.ts` | `RoutePlace`, `placeLine2`, and `locoRig(f, {place, centerX})`: a planned walk seen in depth (the body at `place` of its spot, each foot at `place` of its own; a per-foot offset across and up or down; the arm swing as picture offsets; head turn and lean by the walk's sideways share on the floor). With no `place` nothing changes |
| second round, item 14: `src/characters/Person.tsx`, `src/engine/Lampstand.tsx` | the rig draws a foot lower or higher than the body's floor line (`dy` on a foot), with a longer or shorter bare leg; the hem of a long robe follows the nearer foot down; the hips' dip no longer moves a planted bare foot; the arm swing may come as picture offsets (`swing`). All of it only when the feet carry the new fields |
| second round, item 14: `tools/qa_walk.ts`, `tools/qa_locomotion.ts` | the walk check measures a slide along the body's own travel over the floor, in any direction of the picture (it measured sideways only), and its CARRIED line names the cure; 23 planted cases (was 18). The walk self-test has 57 checks (was 50): the route seen in depth, `placeLine2`, no new field without `place` |
| second round, item 15: `src/characters/Person.tsx` | on a walk in depth the leg whose foot stands farther from the camera is drawn first (the four leg loops of the feet drawing, and the two shoes under a long robe). With no depth field on the feet the order is left, then right, as before |
| second round, items 14 and 15: `04_skill_fixes/R_round2.fix.txt`, `C_card.fix.txt`, `00_README.md`, the staged files, `04_PEOPLE_CARD.md` | three more skill changes (R08 a walk in depth, R09 the cure in the CARRIED line, R10 several people carry one thing) and the cure named on the people card |
| after the review: `tools/qa_rig.mjs` | BACK-VIEW names a reaching hand that is not mirrored and a hanging hand that is, with a note for a hand between the two; BOARD-TILT needs the legs in the picture and says a body falling past in a note; EMPTY-GRIP says two closed hands low at both sides in a note; self-test 54 cases (was 41) |
| after the review: `src/characters/Person.tsx`, `src/characters/Turnaround.ts` | the opt-in `yawStyle="clean"`: the second pass at a body that stands turned (the far arm in front of the body or behind it, the beard's cut as a drawn curve, the face opening of a cloth turns with the head, every inked copy clipped to its band; the far arm slides behind the body at an even pace over the first 12 degrees). Without it the first pass, to the pixel |
| after the review: `src/characters/Person.tsx` | three small changes to looks that wait for a yes: the elbow crease of `limbLook: 'formed'` is one short soft line; the shoe of `shoeLook: 'formed'` is shorter from behind; the style field `noLashes` (no lashes even where a look asks for them) |
| after the review: `src/engine/Lampstand.tsx` | `<LampstandStyle lashes={false}>` sets `noLashes` |
| after the review: `src/sheets/toptier/people/PeopleDecisionShots.tsx`, `decisionShots.ts` | five more stills (75 now): the second pass of the turn at 32 and at 22 degrees on two shots, and the daughters without lashes |
| after the review: `docs/decisions/PENDING_SWITCHES.md`, `docs/decisions/make_decision_sheets.py` | a second opinion beside my advice (a table column, a line under each look, blue under each picture); look 3 rewritten and its picture remade; look 6 with and without lashes; the shoe picture made honest; my first three are 10, 9 and 6 |
| after the review: `04_PEOPLE_DIAGNOSIS.md`, `04_PEOPLE_CARD.md`, `04_skill_fixes/R_round2.fix.txt`, `C_card.fix.txt`, `00_README.md`, the staged files | the back-view row corrected, with what I got wrong; a part "What an independent check changed"; the card's thumb line; the hand planner named for bearers and mourners (R02, R10) |
| `src/Root.tsx`, once more | my two lines for the page `TurnedStandTest` (seven imports and seven `<Composition>` entries of mine in all) |

### New

| File | What |
|---|---|
| `src/engine/motion/RestAttitudes.ts` | three ways free arms rest (hang, a hand at the belt, a hand in the fold of the mantle), chosen by seed, never twins, held 12 to 20 s, changed with one slow eased move; holy figures only hang |
| `src/sheets/toptier/people/PeopleUpgradeSheet.tsx` | test sheet, nine pages: each new look, today against with the switch (pages 0 to 8 are frames 0, 100, ... 800; page 5 is the eye look under a smile, page 6 the kneeling lap: today, first build, in the person's own cloth; page 7 the rig's own kneel beside the lap; page 8 mourners) |
| second round: `src/sheets/toptier/people/ProcessionWalkTest.tsx` | ten seconds: a calm walk, the procession walk, a funeral line of three mourners, the procession walk from the side |
| second round, item 14: `src/engine/motion/WalkPlace3.ts` | `lineAt(from, to)` and `routePlace3(cam, at)`: a route on the 3D floor as the shot's own camera sees it |
| second round, item 14: `src/sheets/toptier/people/DepthWalkTest.tsx` | 19 seconds: three men walk at a still camera (one the old way, two with planted feet), then two cross under a camera that rises |
| second round, item 15: `src/engine/motion/CarryParty.ts` | several people carry one thing: `carryParty`, `bierSpots`, `leadSide`, `shoulderAt`, `handOnPole`, `carried`; its header holds what four pictures taught |
| second round, item 15: `src/sheets/toptier/people/BierProcessionTest.tsx` | ten seconds: four bearers and a wrapped body on a stand-in bier walk out of a gate, three mourners behind, the camera travelling with them. The worked example to copy |
| after the review: `src/sheets/toptier/people/TurnedStandTest.tsx` | 360 frames: six people turned 12 to 70 degrees, first pass and second; the far arm doing six jobs; a slow turn to 60 degrees and a small one to 32. Its header holds what the page taught, the hairline, the seam search and the count that finds a pop in a turn |
| after the review: `docs/research/TOPTIER_2026-12/04_skill_fixes/V_review.fix.txt` | twelve small skill changes after the review (not applied): which hand of a back view is mirrored, what the three tightened rows count, a body that stands turned, the crease, the shoe from behind |
| `src/sheets/toptier/people/decisionShots.ts` | the list of stills for the decision page and the Pro Look comparison (frame N = entry N): 70 at first, 75 since the review |
| second round: `src/characters/CastingLate.ts` | the dress rules of the six later periods, each line with the period card's own letter and a few words that only that card line holds |
| second round: `docs/research/TOPTIER_2026-12/04_skill_fixes/R_round2.fix.txt` | ten small skill changes for the second round (not applied) |
| `src/sheets/toptier/people/PeopleDecisionShots.tsx` | plays ONE frozen frame of a finished video per frame, as published or with one switch on |
| `docs/decisions/PENDING_SWITCHES.md` | **the owner's page**: twelve looks, one picture each, what it does, my advice, the risk |
| `docs/decisions/make_decision_sheets.py` | builds the thirteen pictures in `out/decisions/` from the stills (`--self-test`, `--only NN`); its header gives the render commands |
| `docs/research/TOPTIER_2026-12/04_PEOPLE_DIAGNOSIS.md` | part A: what I looked at, the count, the ten weakest things, what the new checks measured |
| `docs/research/TOPTIER_2026-12/04_PEOPLE_CORRECTIONS_COUNT.md` | the ledger of 167 corrections about people, row by row |
| `docs/research/TOPTIER_2026-12/04_PEOPLE_RESEARCH.md` | part B: ten findings that change what we do, with sources and a confidence word; where the evidence disagrees with our rules |
| `docs/research/TOPTIER_2026-12/04_raw_A_design.md`, `04_raw_B_motion.md` | the two raw research reports (53 and 58 findings) |
| `docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md` | THE ONE-PAGE PEOPLE CARD |
| `docs/research/TOPTIER_2026-12/04_skill_fixes/` | the prepared skill changes: `A_blocks.fix.txt`, `C_card.fix.txt`, `P_pointers.fix.txt`, `Z_python.fix.txt`, and `check_people_fixes.py` (`--check`, `--list`, `--make-card`, `--apply`) |

### Not in git (made on this PC, never committed)

`out/decisions/00_ten_weakest.jpg`, `01_step_T13.jpg` to `13_all_four_new.jpg`, `01_step_T13_clip.mp4`, `08_cloth_T12_clip.mp4`;
the stills in `out/toptier/people/` (second round: `sheet_p6_kneel.png`, `sheet_p7_kneel_two.png` and the five pages of the later-period cast);
the probes `out/qa/NicholasVideo_people2_probe.json`, `out/qa/FurnaceVideo_people2_probe.json` and, second round,
`out/qa/NicholasVideo_people3_probe.json` (frames 495 to 948, made with today's rig: it says what the legs wear).
Then: the mourners page `out/toptier/people/mourn_d/PeopleUpgradeSheet-0800.png`, the walk clip
`out/toptier/people/procession_walk.mp4` and its probe `out/qa/ProcessionWalkTest_probe.json`.
After the review: the proof stills `out/toptier/people/turned/TurnedStandTest-*.png`, the turn clips
`out/toptier/people/turned_turn.mp4` (8 s) and `out/decisions/03_turned_T05_clip.mp4` (4 s, for the owner), the remade
decision pictures (all of `out/decisions/`), and the golden logs `out/qa/golden_2026-12-24_people_<HHMM>.log` (section 6).
Before it: the clips `out/toptier/people/depth_walk.mp4` (19 s) and `out/toptier/people/bier_procession.mp4` (10 s), their
probes `out/qa/DepthWalkTest_probe.json` and `out/qa/BierProcessionTest_probe.json`, and the stills in
`out/toptier/people/bier_d/` (the three earlier tries are in `bier_a`, `bier_b`, `bier_c`).

### Commits (all by exact path, none pushed)

Second round: `5f2232e` the skill changes also as whole files · `9893498` Pro Look made fair to judge, the decision page ·
`6397c43` the rig audit follows the person · `3abdd0b` the kneeling lap everywhere, in the person's own cloth · `cd9a566`
the cast after the year 500, the wimple, the proof pages · `bd5730d` the solemn walk · `99c1db4` my four lines of
`src/Root.tsx` · `256a8a0` the probe says what the legs wear · `26d6a32` the walk check · `ca4fa2f` a kneeling man is one
person in the rig audit · `41a208b` test sheet page 7 · `c78e101` the skill text of the second round as a checked
package · `5124a1f` the hand-over of the second round · `34f4fd4` a casting card never claims more than its period card ·
`e14e03a` mourners, the procession page, the mood `solemn` taken out · `33ad5aa` the skill text for them · `715e0f5` the
hand-over for items 12 and 13 · `c6545b1` feet planted in depth, the test page, the stricter walk check · `94fa511`
several people carry one thing (the carry helper, the bier page, the bearers' hands) and the leg order on a walk in
depth · and ONE commit for the whole review round, which also holds this page (its hash is in the session's last
message and in `git log`; its subject begins "people (top-tier task 4), after the review").

First round:

`8865873` first hand-over · `5633ad5` the four looks, the preview switch, the diagnosis · `5754a09` rest attitudes held 12 to 20 s,
the new check rows · `16c6e87` the eye look fades out under a lowered lid · `e8ebf2b` research, people card, decision page,
prepared skill changes · `a391301` the lid that follows a look down fades the same way · `dd90783` the eye look fades out as
the eye closes from either lid, and the sixth test page · `ab7414a` the check rows refined on real videos, the final decision
page and its picture builder, the measured results · and the commit that holds this page.

---

## 3. FOR THE COORDINATOR (paste-ready)

### (a) One block for `CLAUDE.md` (13 lines)

```
#   PEOPLE, ROUND THREE (top-tier task 4, 2026-12-24; four new looks, all OFF until the owner's yes): about 45 % of all the owner's
#   corrections are about the drawn people (68 % in the newest four videos); the ten weakest things, with pictures:
#   docs/research/TOPTIER_2026-12/04_PEOPLE_DIAGNOSIS.md. TWELVE looks now wait for a yes (the eight older ones and P1 to P4), ONE page with
#   a picture each: docs/decisions/PENDING_SWITCHES.md (pictures: `python docs/decisions/make_decision_sheets.py`). The four new ones, on the
#   one switch: `<LampstandStyle gaze="read">` (a clear look aside or up, aim 0.2 or more, opens a sliver of eye-white; it fades out as the
#   eye closes, from either lid), `rest="natural"` (free arms take a rest attitude by seed, hold it 12 to 20 s, never twins; `<LampRig rest>`),
#   `shoes="formed"` (a sole and a heel), `limbs="formed"` (a bent arm is ONE outline with a soft elbow). To SEE any waiting switch inside a
#   finished shot without editing the video: comp `PeopleDecisionShots` (`LampstandPreviewContext`; the composition must be as long as the
#   latest frozen second, or every still shows the same frame). On EVERY draft with people walk the ONE-PAGE PEOPLE CARD
#   (docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md): `qa_rig.mjs` now also warns BOARD-TILT, KNEEL-BOX, EMPTY-GRIP and BACK-VIEW (only
#   what is IN the picture counts); `qa_acting.py` prints A5 twin arms (WARN over 50 %; the furnace 73 %) and A6 eyes on the lens. The eight
#   people skills took 128 changes from this task (installed 2026-12-24); 23 more wait in docs/research/TOPTIER_2026-12/04_skill_fixes/
#   (`check_people_fixes.py --check`). Sheet: comp `PeopleUpgradeSheet` (nine pages, one per 100 frames). Limits: 04_HANDOVER.md.
```

### (a2) A second block for `CLAUDE.md`, for the second round (44 lines)

```
#   PEOPLE, SECOND PASS (top-tier task 4, 2026-12-24, all opt-in): (1) PEOPLE AFTER THE YEAR 500: `castPerson` / `castCrowd` also take the six
#   later period cards as `era` ('byzantium' | 'medieval_west' | 'reformation' | 'c18_c19' | 'c20' | 'today') with `year` (the card's phase),
#   `order` (a monk's or nun's order), `church`, the roles monk / nun / clergy / bishop / soldier and the peoples european / eastAsian /
#   southAsian (src/characters/CastingLate.ts; every dress line keeps the period card's own letter A / B / C). READ `p.fit` BEFORE A CLOSE
#   SHOT: 'true' = drawn as the card says; 'near' = the outline is right; 'stand-in' = a MAIN garment is not in the rig (no coat, collar,
#   breeches, hose or brimmed hat): a crowd or a far figure only, never a named person. Each approximation is a line `APPROX:` on the casting
#   card (`p.card`). Today (2022 on) and Byzantium need no stand-in; a layman in a doublet, a coat or a suit (1500 to 1950) always is one.
#   What to build first: `npx tsx tools/qa_cast.ts --say` (110 checks). Proof pages: comp `CastSheetLate` (frames 0 to 4). A nun takes the look
#   field `wimple`. (2) A KNEELING ROBE is `kneelSoft="dressed"` (a drawn lap in the person's own cloth) on `<BodyActor>`, `<StoryScene>`,
#   `<FloorActor>`, `<TouchScene>`. (3) A PROCESSION OR A BURIAL walks the plain style `procession` (on this figure a step every 21 frames,
#   0.51 m a second, the arms still; a bearer adds `load: {kind: 'beam', mass: 0.3, side}`; proof comp `ProcessionWalkTest`). NEVER SLOWER: a
#   mood of 66 steps a minute was built, read as slow motion and a glide in the picture, and was taken out the same day.
#   (4) `qa_rig.mjs` follows the PERSON (seed and robe) in every row; `--by-id` is the old way. (5) PRO LOOK: its shading shades a second time
#   over the light plan and is no longer offered; only `<ProLook {...PRO_LOOK_CRISP}>` (a heavier outer line) is left, OFF, advice no.
#   (6) THE WALK CHECK (`npx tsx tools/qa_walk.ts out/qa/<Comp>_probe.json`; self-test `--self-test`, 23 planted cases) prints one line each
#   time a PERSON is on screen and, on a 3D set, takes the recorded camera out exactly (a push-in on a man who stands is no slide; a skate
#   under a travelling camera is found). It measures a slide along the body's own travel over the floor, in depth too. Three things it can
#   say: CARRIED = the planted foot travels with the body (a walk toward or away from the lens, or a front-view walker moved across the
#   floor, with the feet drawn where the body is): with the legs in view a FAIL (plant the feet in depth, (9); or frame from the knees up;
#   or stage it side-on with the planned walk), under a long robe a WARN (look at the hem at the frame it names, or plant the feet); RUN =
#   faster than anyone can walk (about 2.4 m/s): the feet are not judged, a run needs its own drawing or the feet out of the picture; a
#   slide with neither word = the plain skate (the step cycle and the travel disagree: use `planRoute`). `--steps` lists the steps,
#   `--by-id` is the check as it was. (7) A man who kneels with the drawn lap is ONE figure in the rig audit (54 self-test cases).
#   (8) MOURNERS (Israel and Judea before the year 500): `castPerson({era, role: 'mourner'})`, or `mourning(look)` on any look, a named one
#   too (src/characters/Casting.ts; look fields `tornNeck`, `tornUnder`, `ashes`, `barefoot`): the garment torn down from the neckline on the
#   wearer's left (Gen 37:34; 2 Sam 1:11), bare feet (2 Sam 15:30), the mantle over the head, dust on some heads (2 Sam 1:2), no smile built
#   into the mouth, NEVER black. A woman's tear shows her under-tunic, never skin (`under: true`). A long beard hides the tear, so such a man
#   always has the dust. The dress says who they are; the grief is ACTED. The one who does NOT mourn keeps a whole neckline and his sandals.
#   Proof: comp `PeopleUpgradeSheet` frame 800; `npx tsx tools/qa_cast.ts` (110 checks).
#   (9) A WALK TOWARD THE CAMERA OR AWAY FROM IT: PLANT THE FEET IN DEPTH. Give the planned walk its route as the picture shows it:
#   `const at = lineAt(from, to)` (metres on the floor), `{id, pos: at(f.x), render: () => <LampRig {...locoRig(f, {place: routePlace3(cam,
#   at)})} ... pose="idle" autoPose={false} weight={false} />}` (src/engine/motion/WalkPlace3.ts; `cam` = the shot's camera at THIS frame; in
#   a 2D shot `placeLine2(a, b, len)`). Each foot is then drawn on its own floor point: measured 0.1 to 0.2 px a frame, against 5.1 on carried
#   feet. Give `locoRig` nothing beside `place`; `back` on the rig for someone who walks away. This replaces "frame a walk toward the lens
#   from the knees up" (2026-12-20) wherever the walk is a planned one. Limits: the figure is still the front or back drawing (on a walk at
#   an angle the bare legs open wide on one step and cross on the next); far away the feet are a few pixels apart (bring the camera
#   nearer or higher); a child-size figure is not proven. Proof comp `DepthWalkTest`; `npx tsx tools/qa_locomotion.ts` (57 checks).
#   (10) SEVERAL PEOPLE CARRY ONE THING (a bier, a litter, a beam): `carryParty({t0, x0, to, side, spots})` (src/engine/motion/CarryParty.ts)
#   plans one walk per carrier at one pace, neighbours on opposite feet. Size the thing to THIS figure (the head is 0.7 m wide: a bed a head
#   wide, a wrapped body as long as a bearer is tall); draw it THROUGH the drawn shoulders (`shoulderAt`, `carried`); the carrying hand from
#   the hand planner (`poleGrip`, with a piece of the pole passed as `hold`); everybody
#   on the LEADING shoulder (`leadSide`); draw the far pole, the farthest carrier, the thing, the near pole, then the others; film it from
#   HIGH (about 9 m) at about 45 degrees to the way, or the heads hide the load. Worked example to copy: comp `BierProcessionTest` (the bier
#   there is a stand-in until the prop kit has one).
```

### (a3) A third block for `CLAUDE.md`, after the review (17 lines)

```
#   PEOPLE, AFTER AN INDEPENDENT CHECK (top-tier task 4, 2026-12-24; docs/research/TOPTIER_2026-12/merge/04_verify.md): (1) A HAND SEEN FROM
#   BEHIND: `mirror` only the hand that REACHES, HOLDS or is LAID on something (`trueHand={{r: {mirror: true}}}`, that hand only). A hand that
#   HANGS keeps the front-view drawing: its thumb is toward the body from the front and from behind, and mirrored it points away (the owner on
#   Nicholas v5: "his thumb should be facing his body"). In between, look at the thumb. This corrects "on every hand in view" in the Nicholas
#   v3 line. `qa_rig.mjs` BACK-VIEW says which hand; BOARD-TILT needs the legs in the picture and says a body falling past in a note;
#   EMPTY-GRIP says two closed hands low at both sides in a note (a fist that is meant takes the shape `fist`); self-test 54 cases.
#   (2) A BODY THAT STANDS TURNED (still waiting for the owner's yes with `yaw`): always `yaw` WITH `yawStyle="clean"`. The first pass was
#   built for a turn that passes through the angles; held at 20 to 35 degrees it slices the far arm with a straight line, ends a beard in a
#   straight cut and lays a veil over the far eye. `clean`: a far arm whose hand is over the body stays whole in front, any other far arm comes
#   out from behind the body's own outline; the beard's cut is a drawn curve; the face opening of a cloth turns with the head. From 12 up to
#   about 30 degrees (under 12 a hanging far arm is half-way behind the body); long loose hair (Christ) about 20. A turn we WATCH is quick or
#   starts on a cut, and is checked by counting the pixels that change from frame to frame: a part that goes in one frame stands above the
#   frames beside it. Proof comp `TurnedStandTest`. (3) AN INK FILTER LEAVES A ONE-PIXEL LINE: a copy of a drawing
#   sent through an ink filter shows the last pixel row of its layer (under a hand, across a belt). Clip such a copy, outside its filter, to
#   the band where the ink is meant to show, and search proof stills for a row of 12 or more pixels that differs from the row above while the
#   rows above and below are equal. (4) THE DECISION PAGE NOW CARRIES TWO OPINIONS (docs/decisions/PENDING_SWITCHES.md): the builder's and an
#   independent one. Both would start with 10 (rest), 9 (eyes) and 6 (a full cast; `<LampstandStyle lashes={false}>` if the owner says "no lashes").
```

### (b) Words for the skill router

In an owner message about a Christian video, any of these words: `puppet`, `stiff`, `wooden`, `robot`, `mirror`, `twin arms`,
`staring`, `eyes`, `where he looks`, `looking at`, `elbow`, `shoes`, `feet`, `kneel`, `kneeling`, `bow`, `bowing`, `from behind`,
`back view`, `standing there` should add this line to the router's answer:

```
PEOPLE: load animation-physics (with real-hands, body-language, face-acting as the shot needs) and walk the ONE-PAGE PEOPLE CARD
(docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md): five decisions before building, six tool runs on the draft, then head to feet by eye.
```

And a message with `yes to`, `switch on`, `turn on` together with a number from 1 to 12 or one of the words `step`, `pro look`,
`turned`, `stance`, `age lines`, `cast`, `proportion`, `grown`, `cloth`, `gaze`, `rest`, `shoes`, `limbs`:

```
A YES TO A WAITING LOOK: read docs/decisions/PENDING_SWITCHES.md, section "For Claude: what a yes turns on". Change ONE place
(src/engine/Lampstand.tsx: LAMPSTAND_PENDING to LAMPSTAND_APPROVED and the default), pin every finished video to its old look,
then GL=angle node tools/qa_golden.mjs must print PASS.
```

### (c) Steps for the build checklist

Stage "check and finish", after step E2 (the audit of the solved rig). One new step:

```
    ('qa', 'E2P', 'The people card', 'animation-physics (PEOPLE_CARD)', 'python tools/qa_acting.py out/qa/{c}_probe.json; then docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md part 3 on a full-size crop of every person at every change of pose', ['look'], True,
     'every WARN of qa_rig.mjs (BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW) and of qa_acting.py (A1, A2, A3, A5, A6) is looked at as a picture, then fixed or answered in one line'),
```

(The form is the one of step E2 in `tools/checklist.py`: stage, id, title, skill, command, evidence, on by default, note.)

Stage "plan the picture", inside the step that writes the shot table: add the card's part 1 as five columns or five lines per shot
(who looks at whom · nobody is a mirror · every hand has a job or is declared resting · one leading part per move · a body that
folds or is seen from a new side is its own drawing).

### (d) Rows for `qa_all.py`

No new row is needed. Both tools already run inside `qa_all.py --comp` as "rig audit" and "acting share", and the new rows ride
inside them as WARN. If you want them counted apart in the TO-FIX list, the lines to grep in their output are:
`WARN BOARD-TILT`, `WARN KNEEL-BOX`, `WARN EMPTY-GRIP`, `WARN BACK-VIEW`, `A5  WARN`, `A6  WARN`.
Keep the probe at `--every 3`: at `--every 5` one furnace row (a face covered by flames while the man falls) turns from PASS to
FAIL, with the audit as it was before this task and as it is now.

### (e) Changes proposed for files I do not own, each with its evidence

1. **`.claude/skills/`, the eight people skills.** The first 128 changes are INSTALLED (the coordinator, `d2b5519`).
   TWENTY-THREE MORE WAIT, in three fix files. ROUND TWO, ten small changes in `04_skill_fixes/R_round2.fix.txt` (the
   kneeling lap in the person's own cloth, the procession walk and its mourners in two places, a walk in depth, several
   people who carry one thing, how to read the walk check in three places, what is left of Pro Look and what was
   measured). AFTER THE REVIEW, twelve in `V_review.fix.txt` (which hand of a back view is mirrored, in four places;
   what the three tightened rows count; a closed hand that is meant; the elbow crease; the shoe from behind; a body that
   stands turned, in two places). And five changed lines of the people card (`C_card.fix.txt`). **Four of them (V01,
   V04, V05, V07) correct advice that is installed today and can do harm: "mirror both hands of a back view".**
   `python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check` prints
   `SKILL FIXES: PASS 150 changes in 23 files from 6 fix file(s): 23 to apply, 127 already in place; 0 do not fit` and
   `STAGED TREE skills/: IN STEP, 23 files`. To install, ONLY ON THE OWNER'S OWN REQUEST: copy the nine files of
   `04_skill_fixes/skills/` that differ from the live ones over `.claude/skills/` (animation-physics `SKILL.md`,
   `references/03_LOCOMOTION_FALLS_LIFTING.md`, `references/07_RIG_ARMS_FACIAL_HAIR_EXPRESSIONS.md` and
   `references/PEOPLE_CARD.md`; body-language, motion-lab, pro-look, real-hands and tool-handling `SKILL.md`; the tree is
   today's live files with the 23 changes made, nothing else), or run the same script with `--apply`. The table of all
   23 is in `04_skill_fixes/00_README.md`. I did not try to write under `.claude/` again. My checker crashed for a while this morning because
   the shared tool `tools/apply_skill_fixes.py` gained a third return value; it now reads both forms and knows the
   installed state.
2. **`.claude/hooks/code_check.py`, two new warnings.**
   - A typed resting pair that is an exact mirror: `hands={{l: [-x, y], r: [x, y]}}` with the two x within 12 units and the two y
     within 10, on a figure that holds nothing. Text: `resting hands typed as a mirror pair: a resting pair is never a mirror image
     (leave the arms free and use rest="natural", or move one hand)`. Evidence: A5 measures mirror arms for 73 % of the furnace's
     screen time and 55 % of Cana's; animation-physics 07 line 44 still teaches the mirror target `l [-104, -218] r [104, -218]`.
   - A `back` figure with a beard longer than short and no `beardRear` on the look. Text: `back view: a bearded look takes
     beardRear: 'full'`. Evidence: BACK-VIEW found it in the furnace (section 3 f); the owner corrected it in Nicholas v3 and v5.
   - CORRECTED after the review. I had also proposed: `back view: give every hand in view trueHand {mirror: true}`. Do NOT
     add that text. It is the advice that turns a hanging thumb away from the body (section 0b, point 1). A code check
     cannot know whether a typed hand hangs or reaches, so the most it can honestly say is: `back view: look at the thumb
     side of each hand at full size (mirror only a hand that reaches, holds or is laid on something)`.
3. **`docs/RULES_CURRENT.md`, four rows** (each is a newer rule that today lives only in CLAUDE.md or in a lesson):

   ```
   | Standing | a small sway every 4 to 6 s stays (it is life). A CHANGE of the supporting leg comes about every 30 s: inside one shot of 3 to 5 s nobody changes leg unless the story asks | body-language "How people really stand" (2026-12-24); 04_PEOPLE_RESEARCH.md section 3 |
   | Folded bodies | a bow past about 25 degrees, a prostration, a crawl, a kneel in a robe and a back view are their OWN drawing with the same head; never the standing figure tipped or squashed | CLAUDE.md 2026-12-22 (Nicholas v2), 2026-12-23 (v5); animation-physics 03 "FOLDED BODIES AND BACK VIEWS"; qa_rig.mjs BOARD-TILT, KNEEL-BOX, BACK-VIEW |
   | A look that matters | is a HEAD turn; eyes alone are read only on the face the viewer is already watching | face-acting "Where a person looks" (2026-12-24); Loomis 2008 |
   | Expression timing | the tempo table of face-acting references/TIMING.md (it is what the code plays); biomechanical-acting's 3 to 5 frames is the BROW in a quick reaction | face-acting TIMING.md "Tempo" |
   ```
   And a fifth row, since item 14 of the second round:

   ```
   | A walk toward the lens or away from it | a PLANNED walk plants its feet in depth: `locoRig(f, {place: routePlace3(cam, at)})`. The rule of 2026-12-20 (frame such a walk from the knees up) stays only for a walk that is not planned | 04_HANDOVER.md section 0, item 14; animation-physics 03 "A walk toward the camera or away from it"; comp `DepthWalkTest` |
   ```
4. **`.claude/skills/frame-critic/references/RIG_AUDIT.md`**, add to the list of rows:

   ```
   WARN BOARD-TILT   the whole body leans 14 to 75 degrees as one straight piece for 0.4 s or more, with its legs in the picture down to the knees (not a figure lying on the floor, not a body drawn in pieces, not a body whose shoulders have left the picture; a tipped body FALLING PAST is said in a note: look at it)
   WARN KNEEL-BOX    the lower piece of a kneeling body is the standing robe squashed (height over width under 0.8): use the drawn lap (kneelSoft) or drawn legs (kneelLegs)
   WARN EMPTY-GRIP   a gripping hand shape with nothing passed in `hold`, no planned touch within reach and nobody near: the scene drew the thing by itself, so the fingers do not wrap it (two closed hands low at both sides that mirror each other are said in a note; a fist that is meant takes the shape `fist`)
   WARN BACK-VIEW    a back view with a hand that REACHES or holds drawn as a front-view hand (it needs `mirror`), or with a hand that HANGS mirrored (it must not be: the thumb is toward the body); a hand between the two is a note: look at the thumb. Or a beard longer than short with no `beardRear`, the jaw in the picture and no hood over it
   (the three rows above were corrected after the review, section 0b)
   ```
   and one row in `OWNER_EYE_CHECKLIST.md`: `The people card walked, head to feet, on every person at every change of pose (04_PEOPLE_CARD.md part 3)`.
   And one paragraph for the same file, for the second round:

   ```
   WHO A ROW IS ABOUT (2026-12-24). Every row follows a PERSON (the seed and the robe colour), not the rig id: in some videos the id of the
   same person changes between frames (the furnace: in 680 of 1,155 neighbouring frame pairs), and a held fault was cut into pieces too short
   to report. So a fault that is held is now ONE row with its true length, and a few rows are new or longer than in an old report.
   `node tools/qa_rig.mjs <probe> --by-id` gives the old way, to compare an old report line for line.
   A man who kneels with the drawn lap (`kneelSoft`) is ONE figure: his arms are drawn a second time over the lap, and until 2026-12-24
   that second piece was counted as another person ("2 of 2 people hold the same arm pose" on one kneeling man).
   ```
5. **`.claude/skills/apostolic-shorts/references/SIX_PROOFS.md`, proof 2 (hands have a job)**, one sentence:
   `Also printed: A5 twin arms, the share of screen time in which the main person's two arms are mirror images with empty hands (WARN over 50 %; measured: Goliath re-cut 6 %, Nicholas 36 %, Cana 55 %, the furnace 73 %).`
6. **Task 5 (`worlds`), sets and occluders.** Ask: a set-kit helper that returns, for any window or door, the TWO nested clip
   shapes (the wall's outer face and its inner face), so a person inside is never painted over the sill; and a probe mark for
   each opening, so the rig audit can warn when a body crosses a sill unclipped. Evidence: five blind reviewers named "a person
   painted over a sill" in Nicholas; the owner corrected it in v5; today the two clips are hand-built in one video only
   (`NICK_WALL`, `LOW_WALL` in `src/nicholas/NicholasWorld.tsx`).

7. **Showing the page to the owner.** The thirteen pictures in `out/decisions/` each carry their own title, what the look
   does, my advice and the risk, so they can be shown as they are, in order, or dropped into an online doc (the owner
   reads online docs, not Word files). `docs/decisions/PENDING_SWITCHES.md` holds the same words with a table on top.

8. **`.claude/skills/object-truth/references/CASTING_PROTOCOL.md` (not mine), one paragraph:**

   ```
   PEOPLE AFTER THE YEAR 500 (2026-12-24). The cast helper also dresses people from the six later period cards:
   castPerson({era: 'medieval_west', year: 1230, sex: 'm', age: 40, role: 'monk', order: 'franciscan', seed: 3}). Read the person's `fit` first.
   'true' and 'near' may come close to the camera. 'stand-in' means a main garment is not in the rig: keep that person in a crowd or far away,
   and build the garment before a close shot. The casting card (p.card) gives every line with the period card's letter, and every
   approximation as a line that starts with APPROX.
   ```
9. **Task 5 (`worlds`), `src/engine/world/Crowd.ts`: DONE by the worlds session (`73be1ae`).** I had asked three small
   things: accept `CastEra`, pass a `year` through to `castPerson`, and leave the Judean lore figures out of a later
   period. `planCrowd` now does all three (their own note: the planner's places, business and stories are still the
   ancient world's; this is the casting half). Their crowd self-test passes here with today's cast pack (600 checks).
   The same commit holds the other tool this area had asked for: a person seen through a door or a window, cut by both
   ends of the opening (`src/engine/sets/SeenThrough.tsx`).

10. **Type-check the tool scripts by themselves** (a line for `CLAUDE.md` or the checklist, your choice).
    `npx tsc --noEmit -p .` covers `src/` only, so a tool under `tools/` can read a field that does not exist and still
    run: my solemn-walk check of that morning did (`so.t1`; the route has `tEnd`), sampled at no time at all and passed for
    the wrong reason (that check has gone with the mood: item 12 of section 0). The command that found it:

    ```
    npx tsc --noEmit --target ES2020 --module ES2020 --moduleResolution bundler --jsx react-jsx --strict --esModuleInterop --skipLibCheck --resolveJsonModule --types node tools/<file>.ts
    ```

    Run on my eleven TypeScript tools: that one real error, one harmless typing gap, both fixed. I did not run it on the
    tools of other sessions.
11. **The camera standard's worked example (`src/engine/camera/SixShotTest.tsx`, not mine).** Its walker is a fisherman
    in a short tunic who is led toward the lens. His planted feet travel with his body: 3.1 px a frame at 16.8 to 17.6 s
    and 1.2 to 1.3 px a frame in two other shots (the new walk check, on the saved probe). The rule of 2026-12-20 already
    says to frame a walk toward the lens from the knees up; the example that every new scene copies does not. Ask the
    owner of that file: frame those shots from the knees up, or give the walker a long robe.
    **Since item 14 there is a better cure, and the numbers are worse.** Measured in depth, the same three walks slide
    14.9, 3.4 and 1.8 px a frame. The cure is one option on the walker: `locoRig(f, {place: routePlace3(cam, at)})` with
    the walker's own line on the floor (`lineAt`), in place of the three numbers it is given now. The owner of that file
    can copy it from `src/sheets/toptier/people/DepthWalkTest.tsx`.
12. **`tools/qa_all.py` (not mine): nothing to change.** The row "walk audit" runs the same command. Know only that a
    draft with a bare-legged walk toward the lens now FAILS that row with the word CARRIED, where it used to pass or
    print nothing. That is intended. Since item 14 the row is stricter once more: it measures in depth, so a walk
    STRAIGHT at the lens on carried feet fails too (before, only its sideways part was measured). On the saved probes
    this changes four videos (the table in section 0, item 14). The cure is in the line it prints.
13. **Task 5 (`worlds`), the period cards (`src/lore/eras/*.md`, not mine): nothing to change.** Know only that
    `npx tsx tools/qa_cast.ts` now fails when a card line that a dress rule cites loses its words or changes its letter
    (item 11 of section 0). That is intended. The failing line names the rule and the letters the card has now, for
    example `A:it has no horns (the card: [B])`. The fix is in `src/characters/CastingLate.ts` (the letter in that
    rule's `say(...)`, or its words), never in the card.
14. **Task 5 (`worlds`), the prop kit (`src/props/kit`, not mine), for the funeral of the next video.** Bury's plan has
    "sons carrying the wrapped body on an open bier, veiled mourners, a flute player" (`docs/bury/animatic.json`, the shots
    `funeral` and `others bury`). The kit has no bier and no double pipe (`npx tsx tools/qa_props.ts --list`). The
    evidence for the objects is in `src/lore/01` section 3.7: an open bier on the shoulders, no coffin (Luke 7:14;
    2 Sam 3:31; certain), hired flute players (Matt 9:23; certain) with a double pipe. The people side is ready:
    mourners, the procession walk, a bearer's load (`load: {kind: 'beam', mass: 0.3, side}`; comp `LocomotionTest`
    shows a beam carried on the shoulder). And the casting protocol
    (`.claude/skills/object-truth/references/CASTING_PROTOCOL.md`, not mine) could name `mourning()` and the role
    `'mourner'` where it speaks of funerals.
    **The sizes, since item 15.** My page `BierProcessionTest` carries a stand-in bier, drawn in the page. What it found:
    size the bier to THIS figure, not to a real person. The bed about a head wide in the picture (0.7 m or a little
    more), the two poles 2.7 m between the carrying shoulders plus 0.25 m behind the back pair and 0.5 m ahead of the
    front pair, the wrapped body as long as a bearer is tall (1.75 m) with a head as big as theirs. A kit bier that is
    drawn between four points in the picture (the four shoulders, from `shoulderAt`) could replace mine line for line;
    one that is a flat drawing at one place and scale cannot lie on four shoulders under a moving camera.
15. **Two lines in files I do not own still tell a session to mirror EVERY hand of a back view** (point 1 of the review).
    Followed on a hand that hangs, they turn its thumb away from the body, against the owner's note on Nicholas v5.
    - `CLAUDE.md`, the line of 2026-12-23 "NICHOLAS v3", rule (1): "a figure drawn from BEHIND takes
      `trueHand={{l | r: {mirror: true}}}` on every hand in view". Proposed: "a figure drawn from BEHIND takes
      `trueHand={{r: {mirror: true}}}` on a hand that REACHES, HOLDS or is LAID on something, that hand only; a hand
      that HANGS keeps the front-view drawing (thumb toward the body); check the thumb side of both hands at full size".
    - `.claude/skills/apostolic-shorts/LESSONS.md`, the Nicholas v3 lesson "A FIGURE SEEN FROM BEHIND HAS ITS HANDS THE
      OTHER WAY ROUND": its sentence "the thumb of a hanging or reaching hand is on the side nearer the body's middle
      when the palm faces away from us" is right, but the lines before it read as "mirror both". Proposed addition: "A
      hand that HANGS is not mirrored: it already has its thumb toward the body (Nicholas v5)."
    Block (a3) above says the same for `CLAUDE.md`.
16. **A pixel guard for the second pass of the turn.** `tools/qa_golden.mjs` is the coordinator's. Today `yawStyle="clean"`,
    `limbLook`, `shoeLook`, `gazeLook` and `restLook` are in no golden still, so a later edit to `Person.tsx` could change
    them unseen. Proposed, when the owner has said yes or no: add frames 30 and 90 of `TurnedStandTest` and pages 2 and 3
    of `PeopleUpgradeSheet` to the golden list (new stills, so nothing is re-baselined).

### (f) Found by the new checks in finished videos, NOT fixed (finished videos are not changed)

| Video | Where | What |
|---|---|---|
| Nicholas v5 | 31.0 to 31.2 s, the father from behind | CORRECTED after the review: I had named the wrong hand. His hanging right hand is right as drawn. His LEFT hand is already mirrored for the catch that follows, so for a fifth of a second it hangs with the thumb outward. Too short to see |
| Nicholas v5 | 14.2 to 17.8 s, the hooded Nicholas from behind | CORRECTED after the review: not a fault. Both hands hang with the thumbs toward the body, which is right |
| The furnace v4 | 2.3 to 3.0 s and 22.2 to 25.0 s, the soldiers from behind | raised palms are front-view hands; a bare jaw under the helmet on men who are bearded from the front |
| The furnace v4 | 12.5 to 15.3 s, the three friends from behind | too small to say (92 px across the shoulders) |
| The furnace v4 | 28.5 s, the officials before the king | seen while judging the turned bodies: the shadow side of a robe covers the far part of its yellow hem border |
| The furnace v4 | 22.2 to 24.5 s | the soldier's shovel is drawn by the scene, not passed with `hold`: the fingers do not wrap it |
| The furnace v4, Cana v5 | whole video | a person's two arms are mirror images for 73 % and 55 % of screen time |
| Nicholas v5 | 18.4 to 19.3 s, the bride walks in the lane | the walk check, second round: her planted feet travel with her body, about 10 px a frame (a front-view walker moved across the floor). I looked: under her long robe, partly behind the caption, it does not read as a skate |
| Nicholas v5 | 31.0 to 31.4 s, Nicholas from behind | the same, about 10 px a frame, followed by the camera. I looked: not readable under the robe |
| Nicholas v5 | 29.6 to 30.2 s, the father bursts out of the door | he moves at about 5 m/s on walking feet: a run drawn as a walk, for half a second, past the lens |
| Moment v3.1 | 22.4 to 24.9 s, the thief goes in | the step cycle runs while the body eases in and out (3.6 px a frame at the start), and he moves at up to 3.6 m/s in depth. The old check failed this shot too |
| Daniel | 18.5 to 19.4 s and 29.3 to 31.1 s | small slides of 0.9 and 1.3 px a frame (warnings). The old check saw nobody walk in this video. Measured in depth since item 14: 6.4 and 2.8 px a frame, carried feet on a walk away from the lens and one toward it. I looked at the finished frames: both men wear floor-length robes and the feet are slivers at the hem, so it does not read as a skate |
| Nicholas v5 | 16.7 to 17.7 s, the father | measured in depth since item 14: his planted feet travel with him, 2.1 px a frame, under a long robe (a warning on a probe that says what the legs wear) |

---

## 4. RULES THAT LOSE

Nothing was changed silently. In the prepared package every losing line gets a pointer in front of it (89 pointers). A rule
the owner gave himself is marked SEE ALSO, never REPLACED.

### From the new evidence (full table: `04_PEOPLE_RESEARCH.md` section 3)

| Rule today | Which should win |
|---|---|
| "a weight shift every 4 to 6 s" | BOTH, with exact words: the small sway stays; a change of the supporting leg is about every 30 s |
| "start each joint later than the one above: 0, +2, +4, +6 frames" (the owner's rule) | BOTH: keep the stagger; add one leading part and one in-between pose that is not halfway |
| Pro Look shades figures and thickens the OUTER line | DECIDED BY MEASURING (section 0, item 2): the shading loses to the light plan and is no longer offered; the outer line alone is left, hard-edged, OFF, advice no |
| a look is given with the eyes (`lookX`) | THE EVIDENCE: a look that matters is a head turn |
| a walk always swings the arms against the legs | THE EVIDENCE, for walks under about 0.5 m/s only. The older style `procession` already walks there with still arms (measured in the second round: 0.51 m/s). A slower mood, `solemn`, was built and taken out again (section 0, item 12) |
| "a bow ROTATES the torso about the hips"; a kneel squashes the robe | THE NEWER RULE of 2026-12-22: a folded body is its own drawing |

### Inside the eight people skills (42 contradictions found; the ten that do most harm)

| Loses | Wins |
|---|---|
| animation-physics 07: "every new video sets `hands: 'defined'`" (ink lines between fingers) | real-hands: the flesh look, on by default |
| pro-look: "wrap every NEW video in `<ProLook>`", hand-set `light.angle` | RULES_CURRENT: Pro Look's shading is OFF; one light plan through `<Lit>` |
| animation-physics 05: praying hands "low at the waist" | the hand planner: palms together at the upper chest; low at the belt is `foldedHands`, not prayer |
| tool-handling: a staff steps "on the same side as the stepping foot" | animation-physics 04 and the owner (2026-12-18): the opposite foot |
| biomechanical-acting: "jaw openness from voiceover RMS"; animation-physics 02: Rhubarb visemes | face-acting EYES_AND_SPEECH: the continuous mouth, on his own words only |
| biomechanical-acting: "walk 24 f"; animation-physics 01 and 03: 15 to 16 f a step | animation-physics 03 (2026-12-19): 16 to 19 frames a step; `planRoute` |
| biomechanical-acting: sitting AND kneeling in 10 to 14 frames (the owner's line, marked SEE ALSO) | animation-physics 03 (2026-12-19): sitting 2 to 2.8 s, kneeling about 4 s for a young adult |
| animation-physics 01 and 02: fidgets every 1 to 4 s | body-language MANNERISM_LIBRARY: every 8 to 20 s a person |
| face-acting CHECKLIST: "the face reacts BEFORE the word, never after" | face-acting STORY_BEATS: a feeling the person brings lands on the word; a REACTION lands about 0.2 s after it |
| tool-handling, motion-lab: "the rig's hands are oversized", props sized in fists | animation-physics 09: hands are sized to the forearm; measure props again |

Lines proposed to be CUT or MOVED (proposals only, not in the package): animation-physics 05 lines 8 to 62 and 64 to 126,
03 lines 9 to 51, 07 lines 89 to 98 and 124 to 147; pro-look's rubric lines 22 to 49. Each repeats a newer file.

---

## 5. DOWNLOADS

None into the repo. No sound, picture, font or model was fetched. Two research papers were opened as PDF by the web tool,
which keeps its copy in the session's own results folder outside the repo; both were read as untrusted data only.

---

## 6. PROOF

| Check | Result |
|---|---|
| `npx tsc --noEmit -p .` on the final tree | 0 errors. Ten runs in the first round. Second round: after every edit to a file under `src/`, at 10:57 PST after the mourning looks, at 11:50 PST after the feet planted in depth, and at 13:06 PST after the last edit under `src/` (the carry helper, the bier page, the leg order) |
| `GL=angle node tools/qa_golden.mjs` | `RESULT: PASS` five times in the first round. Second round: PASS at 08:40 PST (85 identical, 3 of them within rounding noise, 0 changed, 2 skipped) after every shared-file edit of the round, and PASS at 09:21 PST (85 identical, 2 within rounding noise, 0 changed, 2 skipped) after the probe field; PASS at 10:05 PST (85 identical, 3 within rounding noise, 0 changed, 2 skipped) after the cast letters; PASS at 11:11 PST (85 identical, 3 within rounding noise, 0 changed, 2 skipped) after the mourning looks in `Person.tsx`, the walk planner and the lap's soles; PASS at 12:01 PST (85 identical, 2 within rounding noise, 0 changed, 2 skipped) after the feet planted in depth (`Person.tsx`, `Lampstand.tsx`, `Locomotion.ts`); PASS at 13:03 PST (85 identical, 3 within rounding noise, 0 changed, 2 skipped) with the carry helper and the bier page in the tree; and PASS at 13:15 PST (85 identical, 2 within rounding noise, 0 changed, 2 skipped) after the last edit to a shared file (the leg order on a walk in depth, `Person.tsx`), on the tree as committed. The 2 skipped are stills of a video whose picture files are not on this PC |
| My tool scripts type-checked by themselves | 0 errors in `qa_walk.ts`, `qa_locomotion.ts`, `qa_cast.ts` after the fixes (section 3 e 10 says what it found) |
| `node tools/qa_rig.mjs --self-test` | PASS, 54 of 54 cases (36 in the first round, 41 in the second; the 13 new ones are the review's cases, each both ways) |
| After the review: `npx tsc --noEmit -p .` | 0 errors after every edit under `src/`, the last at 15:46 PST |
| After the review: `GL=angle node tools/qa_golden.mjs` | PASS three times, each on the tree as it then was: at 14:52 PST after the second pass of the turn, the crease and the shoe from behind; at 15:04 PST after the no-lashes switch; at 15:43 PST after the last edit to a shared rig file (the even pace of the far arm, `src/characters/Turnaround.ts`). Each run: 85 identical (3 within rounding noise), 0 changed, 2 skipped. Logs: `out/qa/golden_2026-12-24_people_1452.log`, `..._1504.log`, `..._1543.log`. After the last run only a comment in the proof page changed |
| The golden logs of today (point 4 of the review) | `out/qa/golden_2026-12-24.log` (the coordinator's run) and `out/qa/golden_2026-12-24_people_<HHMM>.log` for every run of this session (`ls out/qa/golden_2026-12-24_people_*.log`). Not in git, like everything under `out/` |
| After the review: every self-test again | all ten at 15:46 to 15:47 PST, on the final code: `qa_rig.mjs --self-test` 54 of 54 · `qa_walk.ts --self-test` 23 of 23 · `qa_locomotion.ts` 57 checks · `qa_cast.ts` 110 checks · `qa_acting.py --self-test` 17 of 17 · `qa_crowd.ts` 600 checks, 0 failed · `qa_poses.ts` PASS · `qa_contact.ts` PASS · `qa_motion_library.ts` 0 FAIL, 31 warn (as before) · `make_decision_sheets.py --self-test` PASS |
| The turn, watched and measured | `out/toptier/people/turned_turn.mp4` (frames 120 to 359 of `TurnedStandTest`): the count of pixels that change from frame to frame, six people, two turns. Before the repair the far arm of every person whose far arm hangs went in two or three frames (6,389 pixels against 2,700); after it 0 pops on all six. The back of a mantle still steps in at 14 degrees (4,136 to 7,503) |
| The seam search on the turned-body page | nine stills of `TurnedStandTest`: the first-pass page 2 one-pixel rows (they were there before today); the second-pass pages and the turn frames 0, but for one row that I looked at, a true sliver of neck |
| The rig audit, old against new, after the review | all 46 saved probes: BACK-VIEW 9 rows to 7, BOARD-TILT 4 to 2, EMPTY-GRIP 20 to 16; every other kind of row and every FAIL the same (35 FAIL before and after) |
| `npx tsx tools/qa_walk.ts --self-test` | PASS, 23 of 23 planted cases (18 before item 14; the five new ones are walks in depth: carried feet toward the lens and away from it must fail, planted feet must pass, also under a camera that pushes in) |
| `npx tsx tools/qa_cast.ts` | ALL PASS, 110 checks (35 before; 20 of them for mourners); the three fingerprints of the older eras unchanged; 137 rules marked A or B, each on words that only card lines of that letter hold |
| The cast, before and after the letters were re-pointed | 651,168 later people: 0 looks differ, 0 fit or approximation differ; 480 casting cards differ, each by the one corrected letter. 3,600 people of the 15 older eras, compared whole: 0 differ. Crowds of 20 in each later period: 0 differ |
| `npx tsx tools/qa_locomotion.ts` | ALL PASS, 57 checks (48 before the round, 50 after item 12): the procession walk is measured (0.51 m a second, the arms still, the walk audit clean), a mood slower than 78 steps a minute fails, and seven checks for the route seen in depth (with no `place` the rig gets no new field) |
| The walk check on the depth-walk page | `npx tsx tools/qa_walk.ts out/qa/DepthWalkTest_probe.json`: the four walkers with planted feet 0.20, 0.09, 0.10 and 0.10 px a frame; the one kept the old way FAIL 5.14 with CARRIED (the page intends it, so the run ends FAIL) |
| The walk check on the bier page | `npx tsx tools/qa_walk.ts out/qa/BierProcessionTest_probe.json`: PASS with one note; seven walkers, 300 frames, the worst planted-foot slide 0.00 px a frame for each; the probe and the clip were made again from the code as committed |
| The walk check on the procession page | `npx tsx tools/qa_walk.ts out/qa/ProcessionWalkTest_probe.json`: PASS, no warning; six walkers, 300 frames, the worst planted-foot slide 0.00 px a frame for each. The same page with the mood `solemn`: PASS with 10 warnings (SLOW-MO and GLIDE on each of five walkers) |
| The other self-tests that use the walk engine or the cast, after the last edit under `src/` (all run again at 13:10 PST) | `qa_crowd.ts` 600 checks PASS (the worlds session's tool); `qa_poses.ts` PASS; `qa_contact.ts` PASS; `qa_motion_library.ts` 0 FAIL; `qa_rig.mjs --self-test` 41 of 41; `qa_locomotion.ts` 57; `qa_walk.ts --self-test` 23 of 23; `qa_cast.ts` 110; `qa_acting.py --self-test` 17 of 17 |
| `python tools/qa_acting.py --self-test` | PASS, 17 of 17 planted cases |
| `python docs/decisions/make_decision_sheets.py --self-test` | PASS (two checks more since the review: every second opinion belongs to a sheet, and a sheet with one prints it) |
| `python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check` | PASS, 150 changes in 23 files from 6 fix files: 23 to apply (R 10, V 12, the card 1), 127 already in place, 0 do not fit; the staged tree is in step. A change block without its END line is caught (planted: FAIL, exit 1). This session wrote nothing under `.claude/` |
| Old audit results unchanged, first round | the audit as it was before this task against the new one, on 32 probes in `out/qa` (and seven word-kit pages one edit earlier): no old line lost, the same exit codes |
| The rig audit by person, old against new | 42 probes: 35 reports identical; FAIL 36 to 35, findings 203 to 200 (held faults became one row with their true length) |
| A kneeling man is one person, old against new | 42 probes: 38 reports identical; 4 changed (two Nicholas probes, two pages of the touch test) and lost only the false TWIN-POSE row or its figure count; every exit code the same |
| The walk check, old against new | 13 probes with walkers: 7 identical line by line (the Forgive king rebuild, the Goliath re-cut, both hero-moment tests, two pages of the touch test, the stride test); 6 differ and each was read: the table below |
| The new probe field, end to end | a fresh probe of Nicholas frames 495 to 948 with today's rig: all three walkers report `legs: robe`; the walk check prints two WARN lines with CARRIED, one ok and one RUN, exit 0. The old way on the same probe: two lines, both ok |
| Sheets and stills LOOKED AT | all nine pages of `PeopleUpgradeSheet` (pages 6, 7 and 8 in the second round; page 8, the mourners, four times, whole and in doubled crops); six frames and a step strip of the procession page; the five pages of `CastSheetLate`; all thirteen decision pictures at full size, the Pro Look picture again after it was rebuilt; both clips, frame by frame at the moments that differ most; the real frames of the Nicholas walks the walk check names; for item 14 four frames of the depth-walk clip's second part and a full-size crop of the back-view man's hands; for item 15 the stills of all four tries, a doubled crop of the party, eight frames six apart, a 24-frame strip of one bearer's legs, and a four-times zoom of two bearers' legs where they cross, before and after the leg order; the real frames of the two Daniel walks |
| The last eye fix changed no decision picture | the twelve decision stills that have the eye look on, before and after it: 0 pixels differ |

### The walk check, old against new, on the six probes that differ

| Probe | The old way | The new way | Why |
|---|---|---|---|
| Daniel | nobody walks | two lines, WARN 0.86 and WARN 1.32 px a frame | the rig id changed in 26 of 27 neighbouring steps |
| Moment | FAIL 3.73 | FAIL 3.56 and a RUN line (15 steps at up to 3.6 m/s) | the same fault, now measured against the floor |
| Nicholas, old probe (every 5 frames) | FAIL 9.54 and ok 0.26 | FAIL 9.58 with CARRIED and ok 0.46 | an old probe does not say what the legs wear, so the carried slide stays a FAIL that asks for a new probe |
| Nicholas, old probe (every 3 frames) | three lines, all ok | four lines: two FAIL with CARRIED, one ok, one RUN | the old way took the bride's slide for camera travel and lost Nicholas and the father where their ids changed |
| Nicholas, new probe (frames 495 to 948) | two lines, both ok | four lines: two WARN with CARRIED, one ok, one RUN; exit 0 | the same shots; the probe now says the legs are under robes |
| The six-shot camera test | six lines, three of them 21 to 206 px a frame | four lines: FAIL 3.06 with CARRIED, WARN 1.22, WARN 1.27, ok 0.11 | the old numbers were cuts and a swish pan measured as slides; the FAIL that is left is real (section 3 e 11) |

### Each new check on real videos (one that passes, one it must fail)

| Row | Passes on | Fires on | Planted fault |
|---|---|---|---|
| BOARD-TILT | Nicholas, Goliath, Cana | the furnace 2.4 to 3.0 s (right for that story: a bound man falls) | a standing figure turned 25 degrees in copies of Nicholas and Goliath: fires |
| KNEEL-BOX | Nicholas, the furnace, Cana, Goliath | the Forgive king rebuild 6.1 to 8.5 s, the hero-moment test 5.5 to 7.9 s (both real) | a lower piece halved in copies of Nicholas and Goliath: fires |
| EMPTY-GRIP | Nicholas, Goliath | the furnace (4), Cana (1) | one hand set to grip in copies of Nicholas and Goliath: fires; with `hold`: quiet |
| BACK-VIEW | copies of Nicholas and Goliath with the rear beard and the mirrored hands set (no finished video has them all); older probes print "not recorded" | Nicholas v5 (2 rows), the furnace v4 (4 rows), all real and looked at | rear beard and mirror removed in the copies: fires |
| A5 twin arms | Goliath 6 %, Nicholas 36 % | Cana 55 %, the furnace 73 % | every pair mirrored in a copy: 98 % |
| A6 eyes on the lens | Nicholas 15 %, the furnace 28 % (real, new probes) | no real video yet | aim set to the lens in a Goliath copy: 73 %, WARN |

---

## 7. HONEST LIMITS, and what I would do next

**Limits of the work**

- **The first 128 skill changes are installed; the 23 after them are not.** Ten of round two, twelve after the review
  and five changed lines of the people card wait in `04_skill_fixes/` (section 3 e 1). Until they are in, the skills
  do not name `kneelSoft="dressed"`, the procession walk and its mourners, a walk in depth, carrying together, what
  was measured about Pro Look, or `yawStyle="clean"`. AND UNTIL THEN THE INSTALLED SKILLS STILL SAY "mirror both hands
  of a back view" in four places (V01, V04, V05, V07 correct them): that is the one waiting change that can do harm.
- **The second opinion has not seen the repaired pictures.** Its "not yet" for look 3 and its "stray tick" for look 12
  are about the pictures before the repair. Nobody but me has judged the new ones.
- **Turned bodies have their own limits,** listed in section 0b: long loose hair past about 20 degrees, every head
  past about 40, the first pass keeps its hairlines, no pixel guard for the second pass.
- **The shoe from behind was judged on one still** (a soldier at the furnace). Under a long robe from behind I did not
  look at it.
- **The later-period people were looked at as still figures on five pages, front view, standing.** Nobody has seen one
  walk, turn, kneel or stand in a set. The wimple is a front-view drawing: I did not look at it on a turned head.
- **In four of the six later periods many people are stand-ins.** A layman of 1500 to 1950 has a coat, a collar, breeches
  or a suit that the rig cannot draw. He is dressed in the nearest thing and says so. That is honest, and it is not a
  costume: build the garment before such a person comes close (the order: `npx tsx tools/qa_cast.ts --say`).
- **The letter check proves the pointer, not my reading.** It fails when a card line's letter changes or its words go.
  It cannot tell whether I read the line rightly when I wrote the rule. And a rule marked [C] (our choice) is checked
  against nothing: there is nothing in the card to check it against.
- **Colours, skin and hair of the later periods are our choice.** The period cards give colour words and no values, and
  say nothing about what the people looked like. Each such line is marked [C] on the casting card.
- **The planned crowd takes a later period since the worlds session's commit `73be1ae`,** for the casting only: its
  places, business and stories are still the ancient world's (section 3 e 9). I ran their self-test, nothing more.
- **`kneelSoft="dressed"` was looked at in the held pose only** (five looks, one page), not while the body goes down.
- **The procession walk was seen on plain test pages only:** front view and side view on a flat ground strip, and
  since item 15 under a bier, at 45 degrees, before a plain wall. Nobody has seen it in Bury's own set or light.
- **A walk in depth and a carried bier have their own limits,** listed with items 14 and 15 in section 0: flat figures
  that face the camera on a walk at an angle, feet a few pixels apart far away, a stand-in bier, a hidden hand, a
  camera that must be high.
- **Mourners were seen standing and walking on test pages only.** Their limits are listed with item 13 in section 0:
  the dress does not act; the tear is small in a wide shot and hidden by a long beard; no tear on a turned body.
- **The heavier outer line of Pro Look was judged on six stills,** not in motion.
- **The eye look shows in one of the three finished shots I tried.** It needs an aim of 0.2 or more, and a half-shut lid
  hides it on purpose. In the furnace shot of the king and in the close shot of Nicholas the aim is too small, so nothing
  changes. It is clear on the test page and in the Nicholas doorway shot.
- **In an eye that is between a fifth and two fifths shut a part of the look remains.** On the crying father (Nicholas
  38.5 s) it is about a quarter: a lid line moves by one pixel. I judged that invisible and left it.
- **A6 measures the aim in the DATA, not what a viewer sees.** It passes on both videos (15 % and 28 %) although today no
  viewer can see where those eyes look. It will mean more once the eye look is on.
- **Three of the four new looks are small in finished shots.** The shoe and the elbow are a few pixels. The rest attitudes
  act only on arms the scene left free, and finished shots place most arms themselves; for the picture I handed the parked
  arms to the new rest, and the page says so.
- **BOARD-TILT has not yet caught a true fault in a real video.** Its one find was a bound man dropped behind the
  flames, whom nobody sees; since the review the check says that in a note. Its proof is planted cases. No probe exists
  of the early Nicholas bow that the reviewers named.
- **Nobody has watched any of it in motion.** I judged stills and frame pairs. The two clips were made for the owner; I
  looked at their frames, not at them playing.
- **Found late and fixed: the eye look under a felt smile.** On a new test page (page 5) a thankful or joyful eye, narrowed
  from below by the smile, turned mostly white with the look on and read as rolled. The look now fades out as the eye
  closes from either lid (off when two fifths of the eye are hidden). A warm smile keeps it (97 %), a faint smile of
  peace keeps most (76 %), the tender face keeps a trace (19 %), the thankful and the joyful face keep none. This was
  seen on test faces only: no finished shot has a smiling person who looks aside.
- **A resting hand at the chest can read as a hand on the heart.** There is no drawn fold of the mantle around the forearm.
- **KNEEL-BOX does not look at a kneel made with `pose="kneel"`**, the rig's own pool. I looked at that drawing in the
  second round (test sheet page 7): it is not a box, so that is right. It is plain cloth below the hips, though, and no
  check says so.
- **Fixed in item 14: the walk check measured only the sideways part of a slide.** It now measures along the body's
  own travel over the floor, so a walk straight at the lens on carried feet is found. On a 2D shot with no camera
  record it still measures in the picture, as before.
- **The walk check's robe allowance rests on three shots of one video** (Nicholas: the bride, Nicholas from behind, the
  father). I judged stills and neighbouring frames, not the shots playing. If a robed walk toward the lens ever reads as
  skating, change one line of `tools/qa_walk.ts` (`excused`) and the self-test case g.
- **In a shot drawn in 2D the walk check still cannot tell a steady skate on every step from a travelling camera.** There
  is no camera record to take out. It is measured as before.
- **A cut between two shots that show the same person at almost the same place with almost the same camera** is read as
  one shot by the walk check, and a one-step punch-in is read as a cut. Neither came up in thirteen probes.
- **Fixed in the second round: rig ids are not stable between the frames of a probe** (the furnace: the same person's id
  changed in 680 of 1,155 neighbouring frame pairs). Every row now follows the person by seed and robe. Old results
  changed a little, as expected (section 6); `--by-id` gives the old way.
- **Fixed in the second round: an old row had a false alarm.** A man who kneels with the drawn lap was counted as two
  people (his arms are drawn a second time over the lap), so TWIN-POSE fired on one man (Nicholas 19.9 to 20.9 s).
- **Goliath does not draw its people through the one switch,** so none of the looks can be previewed inside it.
- **`mediapipe` is not installed on this PC,** so the act-it-out tool (`tools/ref_motion.py`) cannot run here.
- **Nothing here is proven to hold viewers.**

**What I would do next, in this order**

Done in the second round: Pro Look made fair to judge, the procession walk measured and seen (and a too-slow walk taken
out again), mourners, the person key for every audit row, the walk check, the kneeling pool looked at, feet planted in
depth, and the burial party as a worked example. Done after the review: its five points (section 0b).

Why I stopped here: what is left below needs the owner's yes first (1), belongs to another session's files (2), or is
for periods and shots that no planned video has yet (3 to 6). I wrote "none of it would change the next video" once
before, without having read that video's plan, and it was wrong (items 12 and 13). This time I read
`docs/bury/animatic.json` shot by shot for what its people need. What it asks of the people area exists now: mourners
and the one who does not mourn, a procession walk and a bearer's load, a walk toward the camera with planted feet, four
bearers under one bier, a hand on the chest and two pairs of hands on a net (the hand planner; the touch `haulNet`), a
planned walk and the walk check. What it still lacks is two props (2).

1. After the owner's yes or no: move each approved entry in `src/engine/Lampstand.tsx`, pin finished videos, golden PASS.
   If he says yes to turned bodies: `yaw` only with `yawStyle="clean"`, and the first video that uses it is its test.
   Then long loose hair on a turned head (Christ at 32 degrees), which is the next real fault of that look.
2. For Bury's funeral: a bier with a wrapped body and a double pipe in the prop kit (the worlds session's files; section
   3 e 14, with the sizes). The worked example of the people side is DONE (item 15), on a stand-in bier; when the kit
   has a bier, put it in place of the stand-in. Then the flute player: two hands at the mouth, explicit elbows.
3. Garments for the later periods, in the order the cast self-test prints: a jacket or coat front with a collar over the
   trousers figure (it turns the suits of 1800 to 2000, the coats and the clerical collar from stand-in to near); knee
   breeches with stockings (a coloured lower leg) for men of 1500 to 1800; a brimmed hat and a close cap as head shapes; a
   second, narrow trouser cut for 2005 to 2019; a real ring of hair for a tonsure.
4. The listener in `conversation()`: repeat the speaker's big head move smaller about 18 frames later, and a small nod
   about a fifth of the time (the research is strong). Not built: no video uses the conversation planner yet, so it
   would change no video. Build it with the first video that does.
5. The mouth filter: no shape shorter than 3 frames, and the mouth stays open 2 to 3 frames after a phrase. Not built
   for the same reason: it changes pictures only where a person speaks his own words in a close shot, and I had no
   finished shot to judge it on.
6. If a striped, patterned or bordered person must kneel with the rig's own `pose="kneel"`: draw the pool in the
   person's cloth too, opt-in, as the lap now is. Today the answer is to use the lap.
