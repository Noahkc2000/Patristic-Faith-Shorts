# The looks of your people: what is ON, what is OFF, what waits

**Updated 25 December 2026** by stage 1 of the character upgrade (how the people look), by stage 2 (how alive they are: see "Added by stage 2" below) and by stage 3 (mouths and physics: see "Added by stage 3" below). **Updated 26 December 2026** by stage 7 (turned views: see "Added by stage 7" below).

You said: "do whatever else you need without my permission i trust you are making the right enhancements and decisions".
So I decided each look below. This part of the page says what I chose and why. You can undo any of them with one line.

- A look that is ON changes NEW videos only. No finished video changes.
- A new video gets all of them with ONE word: `<LampstandStyle people="2027">`.
- To take one look back: delete its one line in `LAMPSTAND_PEOPLE_2027` in the file `src/engine/Lampstand.tsx`.
- The proof pictures are in `out/characters/stage1/sheets/`. Start with `p0_nine_people.png`.
- The full report: `docs/research/CHARACTERS_2026-12/01_LOOK_REPORT.md`.

## The twelve looks that waited

| # | The look | Now | Why, in one line |
|---|---|---|---|
| 7 | Proportions: the "grown" body (2.8 heads) | **ON** | The biggest gain. A man reads as a man. A reviewer who did not know which side was new picked it for every adult. |
| 7 | The "adult" and "tall" bodies, and the older "adult face" | OFF | They look like another channel's people. The new grown face (below) takes the place of the older adult face. |
| 10 | Arms that rest like a person's | **ON, in a calm form** | Arms hang like a person's and stop being mirror twins. The hand at the belt and the hand in the mantle are only used when a shot asks for them. Two reviewers read a hand at the belt as stomach ache when people simply stand. |
| 9 | Eyes that show where they look | **ON** | You can see whom a person looks at. Straight ahead it is the eye of today. |
| 6 | The full cast: women's hair, real children, the casting helper | **ON** | Crowd people stop sharing faces. A child keeps the big round head, so a child still reads as a child. |
| 6 | Lashes | OFF | A woman with lashes read as a doll, and the lashes as scratches. |
| 5 | Age lines | **ON**, from about 58 years | An old person reads old. On a man of 45 to 55 at full-figure size they read as scratches, so they start later and are lighter at the eye corners. |
| 5 | Teeth | OFF | Our people are never toothy. |
| 12 | An arm with an elbow | **ON** | Small and safe. |
| 11 | A shoe with a sole | **ON where the legs show** | Good on a soldier or a short tunic. Under a long robe it read as a flat bar, so there the soft toe of today stays. |
| 4 | The weight on one leg, HELD | **ON, shot by shot** | For a robed main person who stands still. It is asked for in the shot, not by the one word. |
| 4 | The swaying stance, and any stance on bare legs | OFF | On bare legs a soldier looked as if he was tipping over. |
| 3 | Turned bodies | **ALLOWED in new videos since 26 December 2026 (your yes), person by person, as a NEW drawing.** The first turned body stays OFF. | Stage 7 built a new turned view. It is easier to read than the old one in every test pair. It is not clean: fresh viewers named a fault in every picture. The shoulder, named most, was drawn again: it is better, and still named. Usable from the front to 38 degrees, from the side and from behind, in medium or wide shots. Weak in between. See "Added by stage 7" below. |
| 2 | Pro Look (its heavier outer line) | OFF | Our line is already heavy. |
| 1 | A longer step | **ON, walk by walk: the middle step (172)** | Decided by stage 2 on clips of the grown body. The short step shuffles on the longer leg. The longest over-reaches on bare legs. |
| 8 | Cloth that behaves | **Shot by shot only** | Decided by stage 2 on a clip. In a calm walk you cannot see it on a phone. It is for a shot where the cloth is the subject: wind, a run, a fall. |

## Four new looks, built in this stage

| The look | Now | Why, in one line |
|---|---|---|
| The grown face | **ON** | Brows nearer the eye, a slightly smaller eye, a drawn nose, a jaw, less blush. The brows stay level, never angry. Clear on men with no beard, small on bearded men. A woman keeps her smile and some colour. |
| The contact shade | **ON** | The head throws a soft shadow on the chest, the belt on the robe, and the hem darkens toward the ground. The head now sits ON the body. The red fold lines on Jesus's blue mantle are gone. |
| Joined shoulders | **ON** | The shoulder was an outlined ball stuck on the body. Now it joins the chest while the arm hangs, and the arm's inner line fades out toward it. Not from behind, and not on a soldier's bare arm: there it is as before. |
| Hairlines and beard outlines | **ON** | Three more hairlines and three more beard outlines, so men stop sharing one head. Crowd men get them when they are drawn with `castRig2027`. The ready-made street crowd does not have them yet. The side parting is kept for later periods and today: it looks modern. |

## Added by stage 2: how ALIVE the people are (25 December 2026)

Stage 2 measured how lively your people are and built what was missing. The full report:
`docs/research/CHARACTERS_2026-12/02_LIFE_REPORT.md`. The proof clips: `out/characters/stage2/clips/`.

| What | Now | Why, in one line | How to undo |
|---|---|---|---|
| Own life: nobody is a statue | **ON** with the one word | In your finished videos nothing on a person visibly moved for 25 % to 72 % of the time. Now each person breathes at their own tempo, blinks their own way and shifts their weight. It helps a person who waits; it is no replacement for the life plan. The dead and people who lie down are told so by the scene. | Delete the line `life: 'own'` in `LAMPSTAND_PEOPLE_2027`. |
| A walking bare leg with a knee | **ON** with the one word | Bare legs walked as two sticks that crossed like scissors. Now there is a thigh, a knee and a shin, and the shoe rolls. A leg that stands is unchanged. | Delete the line `legs: 'jointed'`. |
| From behind, arms that differ | **ON** with the one word | Both arms hung as twins. Now one elbow is bent and one hand hangs at the side. | It comes with `rest: 'calm'`. |
| The street crowd with the new look | **ON** with the one word | Crowd men shared one fringe beside main people with their own hair. | It follows the word. |
| The life plan: one for each shot | **ON, shot by shot.** It is the rule for every new video. | It makes listeners answer the speaker, gives each person a character, lets hands talk, and keeps what it adds to Christ calm. It needs to know who speaks and who looks where, so one word cannot do it. | Leave `alive` off a person. |
| The longer step (look 1) | **ON, walk by walk** | 172 units, about 0.43 m. | Leave `maxStep` out. |
| Cloth that behaves (look 8) | **Shot by shot only** | You cannot see it in a calm walk on a phone. | It is off unless a shot asks. |
| Three hand habits (chin, robe, hands behind the back) | OFF | They draw wrongly: an elbow flips, arms end in stumps. They wait to be redrawn. | - |
| A head that turns on a person seen from behind | OFF | An ear floats in the hair and the far ear vanishes. | - |
| A chest that turns with the head, a back that bends | Not built | This is drawing work on the body. It is the largest thing still missing. | - |

## Added by stage 3: mouths on the sound, and true motion (25 December 2026)

Stage 3 measured the mouths and the physics of your finished videos and built what was missing. The full report:
`docs/research/CHARACTERS_2026-12/03_MOUTH_PHYSICS_REPORT.md`. The proof clips, with sound: `out/characters/stage3/clips/`.

| What | Now | Why, in one line | How to undo |
|---|---|---|---|
| A slower kneel, by the person's age | **OFF. Shot by shot** (`kneelFrames`) | Everyone kneels in 12 frames, a man of eighty too. The slower one takes 24 frames for an adult and 40 at eighty, in two moves. But it is not clearly better: the robe already kneels while the head is still up, so the person looks stretched for a moment. One of three reviewers preferred the old one. | Leave `kneelFrames` out. |
| The mouth on the sound | **ON, line by line.** It is the rule for every new video. | In your three newest videos the mouths were late and flickered. The new mouth is made from the sounds of the recording. In the tests it is within half a frame of the sound, by numbers. Nobody has listened to it. It needs to know who speaks which line, so one word cannot do it. | Leave `says` out. |
| Teeth in the new mouth (on F, V, S, Z) | OFF | Built. A reviewer who did not know which side was new called them "a stark white sliver". And stage 1 decided our people are never toothy. | It is off unless a line asks (`teeth: true`). |
| The bigger mouth for a shout (`style: 'strong'`) | Line by line | For a giant who scoffs or a king who calls. Never on a holy figure. | Leave `style` out. |
| True motion: falls, throws, pushes, pours, getting up | **ON, thing by thing.** It is the rule for every new video. | The time comes from the height and the weight. In the test clips a crown no longer jumps to the floor and a heavy stone starts slowly. Each thing must be named in the scene, so one word cannot do it. | Use the old numbers. |
| A person who springs up in alarm (`startled`) | Shot by shot | A plain rise read as calm. | Leave it out. |
| A kneel with a clear forward lean and a hand to the ground | Not built | This is drawing work on the body. One reviewer called the new kneel "only less bad"; the next preferred the old one, until the new one got its two moves. | - |
| Flames that rise, water that splashes, a robe that swings in a run or a fall | Not built | Drawing work. Stage 2 also found that the cloth track buckles a skirt at the feet. | - |
| The old Rhubarb tool on this PC (`tools/lipsync.sh`) | Not repaired | It calls `python3` and a Linux program, so it cannot run here. The new mouth track does not need it. | - |

## Added by stage 7: turned views (26 December 2026)

You said: "for this you have my yes to build or use turned views". Stage 7 measured the turned view as it was, found it
too weak to use, and built a new one. The full report: `docs/research/CHARACTERS_2026-12/07_TURN_REPORT.md`.
The sheets: `out/characters/stage7/sheets/`. Start with `7_shoulder_was_now.png` and `4_christ_every_angle.png`.
The clips: `out/characters/stage7/clips/`. Start with `1_slow_turn.mp4`.

The honest answer first. **The flat look is better. It is not solved.** An independent reviewer checked the work after it was finished and showed it to new AI viewers. Beside the old turned body they picked the new one in 9 of 9 pairs, three times only just. They saw at once which way each person faces. But when they saw one person alone, they named a fault every time (0 of 20 pictures were clean). In 18 of 20 they named the shoulder, the sleeve or the arm. In 8 of 20 they said "doll" or "puppet" (6 of the first 10; 2 of the 10 of the final drawing, both about the legs). You asked that this never happens, so this is not finished. Use a turned person in a medium or wide shot, for a short time. Keep a close, long look at a main person at the front.

| What | Now | Why, in one line | How to undo |
|---|---|---|---|
| A person turned 0 to 38 degrees (three quarters) | **Allowed in new videos, person by person** (`turned={34}`) | Both eyes are there. Two people can face each other. No rest at 9 to 14 degrees: an arm is half-way behind the body. | Leave `turned` out. |
| A person seen from the side (75 to 100 degrees) | **Allowed**, for a walk across the picture and a short held look | The head has a real side, the beard follows the jaw, the feet point the way he goes. With a veil or a head cloth only to about 95. | Leave `turned` out. |
| A person seen from behind (140 to 180 degrees) | **Allowed**, for a walk away and an over-the-shoulder shot | Hair to the nape, long hair down the back, heels. A back has little to show: keep it short. No rest at 152 to 158. A bald man with white hair is not first seen from behind: the hair can read as a mask. | Leave `turned` out. |
| 40 to 70 degrees, for everybody | **WEAK. Pass through it, never hold a shot there.** | One eye is left. The far edge of a veil or a beard is ragged. | - |
| 105 to 135 degrees, for everybody | **WEAK. Pass through it.** | The face is a strip of cheek with no eye. A long beard is a narrow strip by the cheek. | - |
| Christ | Held at 0 to 30 degrees or from behind. His profile only for a short look. | He is known at every angle by His hair, beard and clothes. No halo, no ring. At 45 to 60 degrees the drawing is weak, so no shot rests there. In profile His long hair lies on His back; viewers still see a step where it leaves the head. | Leave `turned` out. |
| A walker who faces the way he goes | **Allowed** (`turned: true` on the walk) | A side walk no longer shows a front-view face that slides sideways. | Leave it out. |
| The first turned body (`yaw`, look 3 below) | OFF | The new one replaced it. It stays in the code for its own test sheets. | - |
| Turned people in armour, modern clothes, a kilt, vestments, a chlamys, a sheepskin, an imperial robe, a loincloth | Not built | They keep the first, narrow turned body, which is not good. Do not turn them yet. | - |
| A thing held in two hands on a turned person | Not built | The thing stays at its front place. A staff or a cup in one hand works. | - |
| A shoulder nobody names | Better, not solved | The round cap is gone and the smudges at the armpits are cleaned up. Alone, viewers still named the shoulder, the sleeve or the arm in 8 of the 10 pictures of the final drawing. | - |
| A lifted arm on the far side | Not solved | Its shoulder shows on the chest. Turned people keep their hands low. | - |
| A neck; a tassel that hangs from the belt | Not built | Fresh viewers named both. Both are in the front drawing too, so they are a change of every person, not of the turn. | - |

## What I am not sure of

- Nothing here is proven to hold viewers. It is craft judgement, checked twice by a reviewer who did not know which side was new. Both picked the new look for every adult. The last small repairs were made after the second check, so no reviewer has seen them.
- No real video has been built with the new look yet. The first one will show what the sheets cannot.
- The new figure has a smaller head and a longer body. Every shot of a new video must be framed for it.

---

# The page as it was on 24 December 2026 (kept as the record)

Everything below was written before the decisions above. The pictures and the second opinions are still true.
Where it says a look "waits for your yes", read the table above instead.

## Twelve looks that waited for your yes

Made 2026-12-24. Every look on this page is already built and is switched OFF. No finished video uses any of them.
For each one there is ONE picture: a frame of one of your own finished videos as published, and the same frame with the look on.

**How to answer.** Tell me the numbers you say yes to. For 1 and 7 tell me which one you pick. A yes only changes NEW videos.

**Two opinions, side by side.** I built these looks, so I am not a fair judge of them. Another Claude session looked at
all twelve pictures on its own, without my notes. Its view is in the column "A second opinion" and in blue under each
picture. Where it found a fault and I repaired it afterwards, the line says so. It has not seen the repaired pictures.

The pictures are in the folder `out/decisions/`. Three of the looks show best when people move, so they also have a short
clip: 1, 3 and 8.

| # | The look | My advice | A second opinion | How big is the change |
|---|---|---|---|---|
| 1 | A longer step, and a robe that opens over it | PICK B | also B | you see it in every walk |
| 2 | Pro Look: now only a heavier outer line | NO | no | very small |
| 3 | Turned bodies: people who face each other | YES, on ONE new video first. **Decided 26 December 2026: you said yes.** Stage 7 then built a new turned view: see "Added by stage 7" | NOT YET (it saw the first picture; three faults are repaired since) | large |
| 4 | Bodies that bend: the weight on one leg | YES | yes, held only | small |
| 5 | Age lines (and teeth) | YES to lines, NOT YET to teeth | the same | small |
| 6 | A full cast: women's hair, lashes, real children | **YES** | yes, WITHOUT the lashes | clear |
| 7 | Proportions: how many heads tall | PICK "grown", on one video first | the same; your pick | large: it changes the look |
| 8 | Cloth that behaves | WATCH THE CLIP; my lean is yes | wait for you to watch it | you see it when people move |
| 9 | NEW: eyes that show where they look | **YES** | yes, with the head turned too | clear, where a person looks aside |
| 10 | NEW: arms that rest like a person's | **YES** | yes, and FIRST | clear in new videos |
| 11 | NEW: a shoe with a sole | YES, but small | optional | very small |
| 12 | NEW: an arm with an elbow | YES, but small | optional | very small |

**If you only want to say yes to three things, say yes to 10, 9 and 6.** Both of us would start there. They are safe and
you can see them: arms that rest like a person's, eyes that show whom they look at, and children drawn as children.

Until today my three were 3, 9 and 6. I took 3 out. The other session found that its picture sliced an arm with a
straight line, and it was right. That is repaired now, but 3 is still the look with the most left to go wrong. So my
advice for 3 is: try it on ONE new video.

---

## 1. A longer step, and a robe that opens over it

![step](../../out/decisions/01_step_T13.jpg)

Picture: `out/decisions/01_step_T13.jpg`. Clip: `out/decisions/01_step_T13_clip.mp4` (this one is a test page, because no
finished shot has a person walking across the picture).

- **What it does.** People take a longer step, nearer to a real one, and the robe opens a little over the leading leg.
  The steps come at the same beat, so a longer step is also a faster walk.
- **My advice: pick B.** It is clearly a walk and not a shuffle, and the robe still hangs like a robe.
  C is how far real people step, but on our short-legged figure the hem swings wide and a dark sliver shows at the back
  of it.
- **A second opinion: also B.** It adds that the man seen from the side on the test page looks weak, with his head pushed
  forward. That is the side view of our figure, not the step. It is true, and it is not repaired.
- **The risk.** A walker covers more ground, so he arrives sooner. It only changes new walks.

## 2. Pro Look: its own shading, and a heavier outer line

![pro look](../../out/decisions/02_prolook_T21.jpg)

Picture: `out/decisions/02_prolook_T21.jpg`. Left as published, middle all of Pro Look, right only its outer line.

- **What it does.** Two things. It adds its own shading to skin and cloth. And it makes the line round the outside of each
  figure heavier.
- **What I found.** Since your yes to the light plan, every figure already takes its light side and its shadow side from the
  place it stands in. Pro Look then shades the figure a second time. Measured on two frames of the furnace, it darkens about
  a third of the picture by about 8 %, and a close face gets soft patches. So I do not offer the shading any more.
- **What is left.** The outer line alone. I rebuilt it as a clean line, because the first version was a soft dark band that
  made your crisp line look out of focus. It changes about 1 % of the picture.
- **My advice: no. Leave it off.** On a phone you can hardly see it. It also adds a filter to every figure, so every render
  gets slower (10 to 25 % with all of Pro Look; I have not timed the line alone).
- **A second opinion: no.** In the middle picture it still saw a fuzzy dark band and a pale plate.
- **If you like the right-hand pictures better,** say yes to 2 and new videos get the heavier outer line, nothing else.
- **Fixed on the way.** The pale plate that Pro Look drew under each figure is gone.

## 3. Turned bodies: people who face each other

**Update, 26 December 2026.** You said: "for this you have my yes to build or use turned views". Stage 7 built a NEW
turned view and new videos use that one. The picture and the clip below show the FIRST turned body. It is no longer the
one to use. The new sheets are in `out/characters/stage7/sheets/`. Read "Added by stage 7" above first.

![turned](../../out/decisions/03_turned_T05.jpg)

Picture: `out/decisions/03_turned_T05.jpg`. This is the SECOND picture. The bottom row shows what was repaired.
Clip: `out/decisions/03_turned_T05_clip.mp4` (four seconds: six people turn a little and turn back. It is a test page,
because no finished shot has a turned person).

- **What it does.** A person can stand turned toward the one they talk to, instead of always facing the camera.
- **My advice: yes, on ONE new video first, and only up to about 30 degrees.** Of everything on this page it does the most
  to make a group read as people who are WITH each other, not a school photo. It is also the look with the most left to
  go wrong, so it is no longer one of my first three.
- **A second opinion: not yet.** In the first picture it saw the far arm and hand sliced by a straight line, beards that
  ended in sharp corners, and a veil lying over a far eye. It called that the "puppet" fault. It was right.
- **What I repaired after that.** Those three. A far arm now comes out from behind the body's own outline, or lies whole
  in front of the chest when the hand is at the chest. A turned beard ends in a drawn curve. The face opening of a veil
  or a head cloth turns with the head, so both eyes show. I also found thin stray lines one pixel high, under a hand or
  across a belt, and took them out.
- **Watching it move.** After the repair I made the clip and measured every frame of it. The first time, the far arm
  blinked away behind the body in a tenth of a second. That is repaired too: the arm now slides behind the body while the
  person turns the first 12 degrees. One thing is left. On a woman's mantle, the cloth that hangs down her back comes into
  view quite suddenly, at 14 degrees. Look at the woman in the clip. If it bothers you, tell me.
- **The risk.** Long loose hair still draws badly past about 20 degrees. That is Christ, and a woman with her hair down.
  Past about 40 degrees everyone gets weaker. A turned person cannot walk yet when turned nearly side-on. It has only
  been watched on a test page, never in a finished video. So every turned person is looked at.

## 4. Bodies that bend: the weight on one leg

![stance](../../out/decisions/04_stance_T06.jpg)

Picture: `out/decisions/04_stance_T06.jpg`.

- **What it does.** A standing person puts the weight on one leg, so the hips and shoulders tilt a little.
  Four standing people in five stand this way.
- **My advice: yes,** as a stance that is HELD (real people keep one for about half a minute), never as a constant sway.
- **A second opinion: yes, as a held stance only.** The same as mine.
- **The risk.** It is a small gain. Under a long robe the legs are hidden, so it reads as a slight lean. It is heavy to draw,
  so it is for the main people, not for crowds. Holy figures get a smaller tilt.

## 5. Age lines (and teeth)

![age](../../out/decisions/05_age_T11.jpg)

Picture: `out/decisions/05_age_T11.jpg`.

- **What it does.** Older people get quiet lines under the eyes, beside the nose and on the forehead. The same switch can
  show teeth in an open mouth.
- **My advice: yes to the age lines,** for people of about fifty and older. **Not yet to teeth:** no finished shot showed
  any, so I could not judge them.
- **A second opinion: the same.** Yes to the lines, not yet to teeth.
- **The risk.** On a small far face the lines can read as dirt. They are for close and medium shots.

## 6. A full cast: women's hair, lashes, children drawn as children

![cast](../../out/decisions/06_cast_T08.jpg)

Picture: `out/decisions/06_cast_T08.jpg`. The enlarged rows show each face three ways: as published, with lashes, and
with the lashes left off.

- **What it does.** Women get their own hair and lashes, and a child is drawn as a child (a smaller body, a rounder face)
  instead of a small adult.
- **My advice: yes.** The cast helper behind it already chose the wedding guests in Cana.
- **A second opinion: yes, but WITHOUT the lashes.** In the first picture they make the bride look cross. I agree that
  they are heavy on her. So I built a way to leave them off, and the right-hand pictures show it. The other session
  has not seen those.
- **You can have either.** Say "yes to 6" for the faces in the middle, or "yes to 6, no lashes" for the faces on the
  right. The child's body and face are the same in both.
- **New on 24 December.** The same helper now also makes people after the year 500: Byzantium, the Middle Ages, later
  times and today. People of today and of Byzantium are ready. For the times between, our figures cannot yet draw a coat,
  a collar or a hat, and each such person's card says so. A yes or no here covers them too.
- **The risk.** Lashes are fine lines, so they are left off far faces. Close up they can make a calm face look stern.
  The women in this picture wear head cloths, so the new hair is not in it; it is on the test sheet `CastSheet`.

## 7. Proportions: how many heads tall

![proportions](../../out/decisions/07_proportion_T07.jpg)

Picture: `out/decisions/07_proportion_T07.jpg`.

- **What it does.** Adults read as adults. Today the figure is 2.4 heads tall, which is where people start to read a body
  as a small child. Everyone keeps the same standing height; the head gets smaller and the body longer.
- **My advice: pick "grown", on ONE new video first.** It is the smallest step that makes the men read as men, and the
  picture is still clearly your channel. "Adult" and "tall" are a different style.
- **A second opinion: the same.** "Grown", on one video first. It is your pick.
- **The risk.** It changes the look of the channel a little, so old and new videos will differ. Every hand position that
  was typed for the big head must be checked again.

## 8. Cloth that behaves

![cloth](../../out/decisions/08_cloth_T12.jpg)

Picture: `out/decisions/08_cloth_T12.jpg`. Clip: `out/decisions/08_cloth_T12_clip.mp4` (a test page: the top row is today,
the bottom row has cloth on).

- **What it does.** Robes, beards, veils and hair arrive a moment late when a person starts, swing past when they stop,
  and then settle.
- **My advice: watch the clip first.** My lean is yes, for people who walk, turn or kneel.
- **A second opinion: wait until you have watched the clip.** The same as mine.
- **About the picture.** It shows one walker, enlarged, at the two moments where cloth shows most. Even so a still shows
  little: this one is decided on the clip.
- **The risk.** Every move must be written as a movement over time, and it is heavier to render. In a shot where nobody
  moves it changes nothing.

## 9. NEW: eyes that show where they look

![gaze](../../out/decisions/09_gaze_P1.jpg)

Picture: `out/decisions/09_gaze_P1.jpg`.

- **What it does.** When a person clearly looks to the side or up, the dark of the eye slides that way and a little white
  shows, so you can see WHO they are looking at. Looking straight ahead, nothing changes.
- **My advice: yes.** Our shots already say whom each person looks at, and today nobody can see it: every person in a
  group seems to look at the viewer.
- **A second opinion: yes, with the head turned too.** With the head held still, the two sisters look a little startled.
- **The risk.** It changes the eye you chose, but only while a person looks aside. With the head held still it can read as
  a sly side-eye, so the head should turn too. A small glance still shows nothing, and an eye that grief or a broad
  smile has half shut is left as it is (on the crying father in the picture one lid line moves by a pixel).
- **The other way to do it,** if you dislike the white: slide the whole dark eye across the face (the Peanuts film did
  this). It is not built.

## 10. NEW: arms that rest like a person's

![rest](../../out/decisions/10_rest_P2.jpg)

Picture: `out/decisions/10_rest_P2.jpg`.

- **What it does.** Arms with nothing to do stop hanging as two mirror images. One hand rests at the belt or in the fold of
  the mantle, the other hangs. Each person finds their own way and keeps it for 12 to 20 seconds. Holy figures only let
  their arms hang.
- **My advice: yes,** for new videos. Measured today: in the furnace video a person's two arms are mirror images for 73 %
  of the time.
- **A second opinion: yes, and it would turn this one on FIRST.** It is the clearest gain of the four new looks.
- **The risk.** A hand resting at the chest can be taken for a gesture (the other session warns of this too). And it never
  replaces giving a hand a real job.
- **About the picture.** In a finished shot most arms are placed by the shot itself, so the switch alone does little
  there. For this picture the arms that the shot had parked at the sides were handed to the new rest. That is what the
  switch does in a new video.

## 11. NEW: a shoe with a sole

![shoes](../../out/decisions/11_shoes_P3.jpg)

Picture: `out/decisions/11_shoes_P3.jpg`.

- **What it does.** A foot becomes a small shoe with a flat sole and a heel instead of a dark oval. One family of shoe for
  everyone; each person keeps their own colour.
- **My advice: yes, but it is the smallest look on this page.**
- **A second opinion: optional.** Under a long robe it sees two flat blocks, no clearer than the two ovals.
- **The risk.** On a phone you will hardly see it. It only stops feet from looking like blobs in the shots that show
  them.
- **Corrected.** The first picture also showed a servant in sandals from Cana, and my words said "a sandal keeps its
  strap". That pair showed no change at all: Cana keeps its older legs, and the shoe look does not reach them. The other
  session caught it. The pair and the words are taken out.

## 12. NEW: an arm with an elbow

![limbs](../../out/decisions/12_limbs_P4.jpg)

Picture: `out/decisions/12_limbs_P4.jpg`.

- **What it does.** A bent arm is one smooth shape with a soft elbow and one small crease, instead of two tubes with a
  ball between them. Hands and held things stay exactly where they were.
- **My advice: yes, but it is small.**
- **A second opinion: optional.** It read the crease on the raised arm as a stray tick. That crease was two lines that
  met at a point. It is one short soft line now, and this picture is the new one.
- **The risk.** It is a very small change, seen only in close shots. Legs are not changed (you asked for simple legs).

## The four new looks together

![all four](../../out/decisions/13_all_four_new.jpg)

Picture: `out/decisions/13_all_four_new.jpg`. Three finished shots with 9 to 12 on at once. They are meant to be small:
nothing about a person should look new, only less like a puppet. On the holy figures the arms only hang and the calm eyes
are unchanged.

## Four more looks, for PLACES

They have their own page, with one picture each: `docs/research/TOPTIER_2026-12/05_DECISIONS_WORLDS.md`. Answer with the letters.

| # | The look | Advice | How big is the change |
|---|---|---|---|
| W1 | A shadow in the shape of the person | YES | clear, wherever the sun or the moon is low |
| W2 | Deeper air: far people sit in the haze | YES | small |
| W3 | A lamp that lights a plain-walled room | YES, with the people dimmed three quarters of the way | large |
| W4 | A ready-made lamp-lit room goes dark away from its lamps | YES | large in the Upper Room, gentle elsewhere |

All four are OFF. No finished video uses them. Faces get darker in W3 and W4, but the skin keeps its colour (measured).

---

## What is not on this page

- **Nothing here is proven to keep viewers watching.** These are looks. Only an upload can say whether people stay longer.
- **Nobody has watched these looks move in a finished video.** Every picture is one frozen frame. The first video that
  uses a look is its real test.
- **A still cannot show movement.** Numbers 1 and 8 are judged on their clips (3 has one too), and 4 (the stance) is a
  held pose, so its still is fair.
- **The worst faults five fresh reviewers found in the Nicholas video are not switches.** A kneeling body drawn as a box,
  a bow that tips like a board, a man who is someone else from behind, a hand that closes on nothing: these are now
  caught by a check on every draft (see `docs/research/TOPTIER_2026-12/04_HANDOVER.md`).

## For Claude: what a yes turns on

Nothing is switched on by this page. After the owner's yes, change ONE place, `src/engine/Lampstand.tsx`: move the entry
from `LAMPSTAND_PENDING` to `LAMPSTAND_APPROVED`, and make the default below. Then pin every finished video that draws
through the one switch to its old look, and run `GL=angle node tools/qa_golden.mjs` (it must print PASS).

| # | Switch | In code today (opt-in) |
|---|---|---|
| 1 | T13 | per walk: `planRoute({legs: [{to, maxStep: 172}]})` with `life={{robeStride: true}}`; pick B = 172, C = 186 |
| 2 | T21 | the outer line alone: `<ProLook {...PRO_LOOK_CRISP}>` around the video (src/engine/ProLook.tsx). The shading passes are no longer offered: they double the light plan |
| 3 | T05 | `yaw` (degrees) and `bodyYaw` on `<LampRig>`, ALWAYS with `yawStyle="clean"` (the repaired far arm, beard cut and veil; without it the first pass is drawn). A person who stands turned: 12 to about 30 degrees (under 12 a hanging far arm is half-way behind the body); Christ and long loose hair up to about 20. Acted turns from `turnAt()`: quick, or started on a cut (the back of a mantle comes into view in one frame at 14 degrees). Proof page: comp `TurnedStandTest` (frames 240 to 359 = a small turn). **Since stage 7 (2026-12-26) a new video does NOT use this: it uses `turned=` / `turnedHead=` on `<LampRig>` (the solid turn, `yawStyle: 'solid'` inside). `yaw` / `bodyYaw` with `yawStyle="clean"` stay in the code so that their own test sheets draw as before** |
| 4 | T06 | `<LampRig stance={[{at: 0, side: 'l'}]}>` (held) or `stance="idle"` |
| 5 | T11 | `look.face.age` (lines); `look.face.teeth` stays off |
| 6 | T08 | `castPerson` / `castRig`; `<LampRig age={8}>` + `childFace`; `hairStyle: 'womanLong' \| 'braid' \| 'bun'`; `face.lashes`. If the owner says "no lashes": `<LampstandStyle lashes={false}>` (it sets the style field `noLashes`, so no look has to change and the golden sheet `CastSheet` stays as it is) |
| 7 | T07 | `<LampstandStyle proportion="grown">` + `adultFace(look)` |
| 8 | T12 | `<LampRig cloth>` with movement given as functions of time |
| 9 | P1 | `<LampstandStyle gaze="read">` |
| 10 | P2 | `<LampstandStyle rest="natural">` (one person: `<LampRig rest="natural">`; off for one person: `rest={false}`) |
| 11 | P3 | `<LampstandStyle shoes="formed">` |
| 12 | P4 | `<LampstandStyle limbs="formed">` |

9 to 12 at once: `LAMPSTAND_PEOPLE2`. To see any of them inside a finished shot without editing the video: the composition
`PeopleDecisionShots` (it wraps the video in `LampstandPreviewContext`). To make the pictures again:
`python docs/decisions/make_decision_sheets.py` (the header of that file gives the render commands). The second opinions
are kept in ONE place, the list `SECOND` in that file, and come from `docs/research/TOPTIER_2026-12/merge/04_verify.md`,
section (d).
