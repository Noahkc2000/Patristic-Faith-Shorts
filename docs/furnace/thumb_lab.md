# Thumbnail lab: furnace

Made on 2026-12-24 by this command:

`python tools/thumb_lab.py out/furnace/furnace_v4_final.mp4 --name furnace --probe out/qa/FurnaceVideo_probe.json --known shad,mesh,abed`

Video: `out/furnace/furnace_v4_final.mp4` (47.8 s). Probe: `out/qa/FurnaceVideo_probe.json` (agrees with the picture at 100 % of 14 checked faces).
Title it must add to: **The Fiery Furnace Burned Exactly One Thing**. The video's question: WHAT DID THE FIRE BURN?.

These are CANDIDATES, not thumbnails. Each mock is a blown-up video frame with the video's own lettering taken out. A final is drawn
sharp from the scene code with `ThumbKit` (THUMBNAILS.md). Pick one or two, then build them and run `--check` on the result.

Three rules of this page. (1) The tool does not write words and does not cut them out of the narration: words come from
the plan's own ideas, from `--try-words`, or from what the video itself puts on screen; else the mock has NO words, and
no words is better than weak words. (2) A picture where something HAPPENS ranks above a calm face. (3) Fewer than six
moments is better than twins: the same person doing the same thing is proposed once.

## How big this lever is

The swipe feed shows NO thumbnail: there the video just starts, so the first frames are the thumbnail (the opening gate).
A thumbnail is seen in search, on a channel's Shorts tab and Home tab, on hashtag pages and beside long videos on a computer (measured on the website); on the phone's Home shelf (reported).
A thumbnail can be SEEN on perhaps 10 to 30 % of a Short's views (our guess from one mixed data set; the true share for this
channel is in Studio, under how viewers find your Shorts). That is not the share of views it causes.
A good thumbnail cannot rescue a weak opening. It can stop a good video being passed over where it is one small tile among many.
Sizes and sources: `docs/research/TOPTIER_2026-12/02_raw_A_surfaces.md` (measured on the website, not in the app).

Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.

## THE COVER FRAME: what to tap in the YouTube app when no thumbnail has been drawn

**Stop at 0:06.1** (frame 183, 13 % of the way along). Anywhere from 5.4 to 6.8 s is the same picture.

- **Why this one:** the figure people already know; a face 58 % of the picture's width; fire all round the head; eyes open, on the viewer; opens or holds the question; the picture holds still for 1.4 s, so a finger can find it.
- **Weak:** the tiles cut the top of the hair or hat; the caption "THE FIRE" is in the picture (half a sentence); the phone's search tile writes the title over the chin.
- **Said here:** "You'd guess the fire burned nothing, but it killed the soldiers who threw them in."
- **Spare 1:** 0:39.0 (frame 1170, score 80 against 86; the same picture from 38.9 to 39.2 s): the caption "HAIR NOT" is in the picture (half a sentence); the words "DID IT BURN?" are in the picture; it holds still for only 0.3 s: check the picture before you tap Done.
- **Spare 2:** 0:16.8 (frame 504, score 77 against 86; the same picture from 15.4 to 18.0 s): the caption "OUR GOD CAN" is in the picture (half a sentence); 4 heads of like size.

- Before you upload: on the last upload screen tap Edit on the video's thumbnail, slide to the frame, tap Done.
- After you upload: your channel page, Your videos, the three dots beside the Short, Edit, slide to the frame, tap Done.
- Source: support.google.com/youtube/answer/10343433, read 2026-12-24 (the Android wording; the iPhone buttons may differ a little). YouTube says this cannot be done from Studio. A thumbnail you have drawn is uploaded there instead, and it wins over a cover frame.
- The frame is used as it is, with whatever words the video has there. It helps only where a Short is a small tile; the swipe feed shows no thumbnail. Nobody has measured what it does for us.
- Picture: `out/thumb/furnace/cover.jpg` (the frame, and the two tiles where it is seen). Only this section again: the command above with `--cover`.

## The 4 moments

| # | Time | Score | What happens | Words on the mock | Why this moment | Watch out |
|---|---|---|---|---|---|---|
| 1 | 5.4 s | 83 | fire all round the head | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | Fire all round the head, the figure is big and whole and known, eyes open, on the viewer, one subject, opens or holds the question. | a busy picture: simplify |
| 2 | 38.9 s | 80 | something reaching in beside the head | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | Something reaching in beside the head, the figure is big and whole and known, eyes open, on the viewer, opens or holds the question. | the head does not stand off its ground (1 levels): darken or simplify behind it |
| 3 | 28.9 s | 74 | another person's hand at the head | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | Another person's hand at the head, the figure is big and whole, eyes open, on the viewer, stands off a dark ground. | a reveal beat: check it does not give the ending away; a busy picture: simplify; 3 heads: one face is stronger; not the known figure (ca); 17 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there |
| 4 | 32.1 s | 69 | fire all round the head | WHO IS FOURTH? (the plan's own idea; its words are said or shown here) | Fire all round the head, the figure is big and whole and known, eyes open, on the viewer. | a reveal beat: check it does not give the ending away; a verse card or page is baked into this frame and stays in the mock: the builder draws without it; the head does not stand off its ground (5 levels): darken or simplify behind it; a busy picture: simplify; 3 heads: one face is stronger |

Only 4 of the 18 scored moments are proposed, not 6. The others were left out on purpose: the same person doing the same thing as a picture above, the calm version of a picture above, a picture of the ending, a near copy, a frame with the video's own red ring or graphic, or (from the fourth on) a moment scoring under 85 % of the best one. Fewer is better than twins or fillers.

**The tool's first choice is 1: 5.4 s, no words.** Fire all round the head, the figure is big and whole and known, eyes open, on the viewer, one subject, opens or holds the question.
The tool ranks what it can measure. It cannot tell whether a picture makes a person curious. Do the by-eye test below before building.

Pictures (not in git): `out/thumb/furnace/contact.jpg` (the mocks), `frames.jpg` (the frames with what the tool found: the head green, what happens magenta, the crop yellow),
`grid.png` (the mocks as the channel's Shorts tab on the phone website, two across, true size; the light half is what was measured), `NN_surfaces.png` (each on every surface).

## Who is in this video, and who viewers already know

The figure viewers know: shad, mesh, abed. A moment with that figure gets 8 points for it.

| Person (ids in the probe) | Seconds as the biggest clear face | Known figure |
|---|---|---|
| shad, mfBack, m1, lock | 13.9 | yes |
| king | 10.4 | no |
| mesh | 5.7 | yes |
| abed, hem | 5.6 | yes |
| off | 1.6 | no |
| sol1 | 0.2 | no |

## The word ideas a person wrote, and where the video shows them

From `--try-words`, `docs/furnace/hook_lab.json` and the Thumbnail section of `youtube.md`. An idea is drawn at the best moment that SHOWS it:
its words are said, shown or noted there, or the plan's own picture of it fits that moment. The plan's pick is also lent once to the tool's best moment.

| Words | From | Shown best (0 to 1) | Best at | Drawn at | Rules | The plan's own picture of it |
|---|---|---|---|---|---|---|
| ONLY THE ROPES? | hook_lab.json and youtube.md, the pick | 0.41 | 47.3 s | nowhere | FAIL: gives the answer away ("the ropes") | the three men standing in the white-gold fire, unhurt; the burnt ends of the ropes falling from their wrists as ash |
| WHO IS FOURTH? | hook_lab.json and youtube.md | 0.80 | 32.1 s | 32.1 s | pass | inside the fire: three men and a taller figure of light beside them, no face, the king's shocked face small outside the mouth |
| SOLDIERS DIED | hook_lab.json and youtube.md | 0.49 | 2.2 s | nowhere | pass (an outcome word (DIED): check that it opens a question and does not close one) | two scorched helmets and a spear on burnt brick in front of the glowing furnace mouth, three tied men small in the fire behind |

## By eye, before building (the tool cannot do these)

1. Cover the words. Does the picture alone make you ask the video's question? If not, it is the wrong moment.
2. Do the words ADD to the title, and does the picture PROVE them? Words the picture does not prove are bait.
3. Would a stranger know who this is in one second at the size of a postage stamp (`grid.png`)?
4. Holy figures: a calm face, no ring or disc of light at the head, no three-bar cross anywhere, nothing comic.
5. No arrows, no red circles, no shock face. It gives no part of the ending away.
6. On a small tile only a smile or surprise is read reliably. Sorrow, fear and anger are not (a study on photographs). Do not count on a sad face to carry a small tile.

## 1 · 5.40 s (frame 162) · score 83

- **Said here:** "You'd guess the fire burned nothing, but it killed the soldiers who threw them in."
- **Beat:** B03 THE GUESS (opens or holds the question)
- **Who:** `mesh`, a soft cap, robe #2F6B4A
- **What happens:** fire all round the head
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** Fire all round the head, the figure is big and whole and known, eyes open, on the viewer, one subject, opens or holds the question.
- **Watch out:** a busy picture: simplify

| Measure | Points | What was measured |
|---|---|---|
| event | 15.0 of 20 | fire all round the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 16.0 of 16 | head 57 % of the frame's width in the video, whole; the figure viewers know (mesh) |
| eyes | 12.0 of 12 | on the viewer (lid 0.14, turn +0.00); 100 % of the face clear |
| ground | 7.0 of 10 | head 36 levels off its ground (want 45+); the ground is busy (11 % edge) |
| story | 6.4 of 10 | opens or holds the question |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 5.2 of 6 | no baked-in text in the reframed picture; 10 % of what the tiles show lies outside the video's frame and was filled in (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 1.1 of 5 | 22 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 14 colour patches |
| colour | 5.0 of 5 | colourfulness 76 (45+ is rich); luma 105, range 160 (floors 55 and 120) |
| held | 2.9 of 4 | the head's patch moves 4.0 levels between neighbours (under 2.5 is a held moment); sharpness 126 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| FIRE BURNED NOTHING | SAID | no: fails the rules | FAIL: a guess the video takes back (over 16 letters: two lines will be tight) | fire, nothing |
| WALKED OUT ALIVE | SAID | no: fails the rules | FAIL: tells how it ends (ALIVE): a thumbnail asks, it does not tell · flat: it names or states, it adds no question | nothing: check by eye |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.8° (16.2 mm) · reads | no words · n/a | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 3.1° (18.1 mm) · reads | no words · n/a | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 2.1° (11.9 mm) · reads | no words · n/a | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.5° (14.3 mm) · reads | no words · n/a | clear |
| Phone website, the big search card, one across | 65 mm | 6.3° (36.2 mm) · reads | no words · n/a | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.9° (30.8 mm) · reads | no words · n/a | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.8° (19.3 mm) · reads | no words · n/a | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 5.40 s = frame 162 of the video (comp `FurnaceVideo`); shot 5. Said there: "You'd guess the fire burned nothing, but it killed the soldiers who threw them in."
- Who: `mesh`, a soft cap, robe #2F6B4A. Keep the pose of this moment: eyes on the viewer; a resting face.
- What happens: fire all round the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 56 % of the picture's width (605 px), its centre at x 540, y 992; the top of the hat near y 355. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 2.104` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Camera in the video: pos [-0.09, 1.33, 3.85], target [-0.6, 1.22, 0.63], fov 34; that is yaw 9°, elevation -2°, a picture 2.0 m high at the subject.
- Thumbnail camera: `frameExact(0, [-0.62, 1.48, 0.62], 2.04, 983, 9, -2, 34, 512)` (a picture 2.04 m high puts the head at 56 % of the width; that point of the figure lands at x 512, y 983, which puts the head's centre at x 540, y 992 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +9 % against the probe, so `--check` will call it about 61 % wide. It also measures the top of the hat against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (the three (Meshach)). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/furnace/furnace_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/furnace/furnace_thumbnail.png --name furnace` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 2 · 38.90 s (frame 1167) · score 80

- **Said here:** "They came out, hair not singed, clothes not burned, no smell of smoke."
- **Beat:** B11 NO, NO, NO (opens or holds the question)
- **Who:** `lock`, headwear `band`, short beard, robe #2E5A9A
- **What happens:** something reaching in beside the head
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** Something reaching in beside the head, the figure is big and whole and known, eyes open, on the viewer, opens or holds the question.
- **Watch out:** the head does not stand off its ground (1 levels): darken or simplify behind it

| Measure | Points | What was measured |
|---|---|---|
| event | 16.0 of 20 | something reaching in beside the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 16.0 of 16 | head 46 % of the frame's width in the video, whole; the figure viewers know (lock) |
| eyes | 12.0 of 12 | on the viewer (lid 0.14, turn +0.00); 100 % of the face clear |
| ground | 2.7 of 10 | head 1 levels off its ground (want 45+); the ground is busy (11 % edge) |
| story | 6.4 of 10 | opens or holds the question |
| one | 5.1 of 6 | 2 head(s) of like size in the frame |
| clean | 4.7 of 6 | 4 % of the reframed picture is baked-in text; 4 % of what the tiles show lies outside the video's frame and was filled in (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 2.5 of 5 | 18 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 18 colour patches |
| colour | 5.0 of 5 | colourfulness 66 (45+ is rich); luma 114, range 213 (floors 55 and 120) |
| held | 3.1 of 4 | the head's patch moves 4.4 levels between neighbours (under 2.5 is a held moment); sharpness 213 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| DID IT BURN? | SCREEN | no: fails the rules | FAIL: adds no word the title does not already have | burn |
| SENT AN ANGEL | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | nothing: check by eye |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.6° (14.7 mm) · reads | no words · n/a | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.9° (16.4 mm) · reads | no words · n/a | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.9° (10.8 mm) · reads | no words · n/a | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.3° (13.0 mm) · reads | no words · n/a | clear |
| Phone website, the big search card, one across | 65 mm | 5.7° (32.9 mm) · reads | no words · n/a | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.7° (28.1 mm) · reads | no words · n/a | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.7° (17.5 mm) · reads | no words · n/a | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 38.90 s = frame 1167 of the video (comp `FurnaceVideo`); shot 23. Said there: "They came out, hair not singed, clothes not burned, no smell of smoke."
- Who: `lock`, headwear `band`, short beard, robe #2E5A9A. Keep the pose of this moment: eyes on the viewer; a resting face.
- What happens: something reaching in beside the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 51 % of the picture's width (551 px), its centre at x 326, y 803; the top of the hair near y 389. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 1.502 --points "1.897,-0.508"` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Camera in the video: pos [2.39, 1.39, 1.9], target [-0.49, 1.25, 4.79], fov 34; that is yaw 137°, elevation -1°, a picture 2.5 m high at the subject.
- Thumbnail camera: `frameExact(0, [-0.38, 1.48, 4.88], 2.23, 798, 137, -1, 34, 316)` (a picture 2.23 m high puts the head at 51 % of the width; that point of the figure lands at x 316, y 798, which puts the head's centre at x 326, y 803 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +2 % against the probe, so `--check` will call it about 52 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (the three). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/furnace/furnace_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/furnace/furnace_thumbnail.png --name furnace` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 3 · 28.90 s (frame 867) · score 74

- **Said here:** ""Didn't we throw in three?"
- **Beat:** B09 I SEE FOUR (a reveal beat: check it does not give the ending away)
- **Who:** `ca`, headwear `band`, long beard, robe #B8862E
- **What happens:** another person's hand at the head
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** Another person's hand at the head, the figure is big and whole, eyes open, on the viewer, stands off a dark ground.
- **Watch out:** a reveal beat: check it does not give the ending away; a busy picture: simplify; 3 heads: one face is stronger; not the known figure (ca); 17 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there

| Measure | Points | What was measured |
|---|---|---|
| event | 20.0 of 20 | another person's hand at the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 27 % of the frame's width in the video, whole; not the known figure (ca) |
| eyes | 12.0 of 12 | on the viewer (lid 0.12, turn -0.12); 100 % of the face clear |
| ground | 8.1 of 10 | head 63 levels off its ground (want 45+); the ground is dark (13 % edge) |
| story | 5.9 of 10 | a reveal beat: check it does not give the ending away; it shows an idea of the plan (WHO IS FOURTH?) |
| one | 3.6 of 6 | 3 head(s) of like size in the frame |
| clean | 3.6 of 6 | 12 % of the reframed picture is baked-in text; 17 % of what the tiles show lies outside the video's frame and was filled in (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.3 of 5 | 25 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 10 colour patches |
| colour | 4.0 of 5 | colourfulness 42 (45+ is rich); luma 63, range 134 (floors 55 and 120) |
| held | 2.2 of 4 | the head's patch moves 4.5 levels between neighbours (under 2.5 is a held moment); sharpness 87 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| WHO IS FOURTH? | PLAN | may be drawn | pass | fourth |
| THROW IN THREE? | SAID | no: said here: the tool lists the narration, it never draws it | pass | throw, three |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.8° (16.2 mm) · reads | no words · n/a | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 3.1° (18.1 mm) · reads | no words · n/a | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 2.1° (11.9 mm) · reads | no words · n/a | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.5° (14.3 mm) · reads | no words · n/a | clear |
| Phone website, the big search card, one across | 65 mm | 6.3° (36.2 mm) · reads | no words · n/a | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.9° (30.8 mm) · reads | no words · n/a | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.8° (19.3 mm) · reads | no words · n/a | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 28.90 s = frame 867 of the video (comp `FurnaceVideo`); shot 16. Said there: "Didn't we throw in three?"
- Who: `ca`, headwear `band`, long beard, robe #B8862E. Keep the pose of this moment: eyes on the viewer; a resting face.
- What happens: another person's hand at the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 56 % of the picture's width (605 px), its centre at x 456, y 843; the top of the hair near y 389. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 1.502` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Camera in the video: pos [0.71, 1.42, 10.05], target [0.68, 1.87, 16.43], fov 34; that is yaw 173°, elevation -7°, a picture 4.3 m high at the subject.
- Thumbnail camera: `frameExact(0, [-0.10, 2.28, 17.10], 2.07, 820, 173, -6, 34, 487)` (a picture 2.07 m high puts the head at 56 % of the width; that point of the figure lands at x 487, y 820, which puts the head's centre at x 456, y 843 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +1 % against the probe, so `--check` will call it about 57 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (the three, the fourth). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/furnace/furnace_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/furnace/furnace_thumbnail.png --name furnace` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 4 · 32.10 s (frame 963) · score 69

- **Said here:** "I see four walking in the fire, and the fourth looks like a god.""
- **Beat:** B09 I SEE FOUR (a reveal beat: check it does not give the ending away)
- **Who:** `shad`, headwear `band`, short beard, robe #2E5A9A
- **What happens:** fire all round the head
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face
- **Words on the mock:** WHO IS FOURTH? · the plan's own idea; its words are said or shown here
- **Why:** Fire all round the head, the figure is big and whole and known, eyes open, on the viewer.
- **Watch out:** a reveal beat: check it does not give the ending away; a verse card or page is baked into this frame and stays in the mock: the builder draws without it; the head does not stand off its ground (5 levels): darken or simplify behind it; a busy picture: simplify; 3 heads: one face is stronger

| Measure | Points | What was measured |
|---|---|---|
| event | 15.0 of 20 | fire all round the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 14.0 of 16 | head 21 % of the frame's width in the video, whole; the figure viewers know (shad) |
| eyes | 11.3 of 12 | on the viewer (lid 0.14, turn +0.15); 100 % of the face clear |
| ground | 2.3 of 10 | head 5 levels off its ground (want 45+); the ground is busy (12 % edge) |
| story | 6.2 of 10 | a reveal beat: check it does not give the ending away; it shows an idea of the plan (WHO IS FOURTH?) |
| one | 3.6 of 6 | 3 head(s) of like size in the frame |
| clean | 4.4 of 6 | a baked-in graphic (a verse card or page) covers 3 % of the reframed picture and stays in the mock (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.8 of 5 | 23 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 13 colour patches |
| colour | 5.0 of 5 | colourfulness 79 (45+ is rich); luma 157, range 205 (floors 55 and 120) |
| held | 0.4 of 4 | the head's patch moves 10.1 levels between neighbours (under 2.5 is a held moment); sharpness 186 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| WHO IS FOURTH? | PLAN | DRAWN here | pass | fourth |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.5° (14.4 mm) · reads | 0.51° / 0.66° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.8° (16.1 mm) · reads | 0.57° / 0.74° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.8° (10.6 mm) · reads | 0.37° / 0.49° · reads | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.2° (12.8 mm) · reads | 0.45° / 0.59° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 5.6° (32.3 mm) · reads | 1.13° / 1.48° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.6° (27.5 mm) · reads | 0.53° / 0.69° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.6° (17.2 mm) · reads | 0.33° / 0.43° · reads | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 32.10 s = frame 963 of the video (comp `FurnaceVideo`); shot 17. Said there: "I see four walking in the fire, and the fourth looks like a god."
- Who: `shad`, headwear `band`, short beard, robe #2E5A9A. Keep the pose of this moment: eyes on the viewer; a resting face.
- What happens: fire all round the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 50 % of the picture's width (540 px), its centre at x 360, y 1051; the top of the hair near y 645. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "WHO IS FOURTH?" --up 1.503` works it out again).
- Words: `<ThumbText lead="WHO IS" keyWord="FOURTH?" leadSize={156} keySize={204} top={256} />` (white lead, yellow key). The capitals are 109 px and 143 px high and run from y 278 to y 605: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: the plan's own idea; its words are said or shown here.
- Camera in the video: pos [0.1, 1.62, 5.4], target [0, 1.2, 0], fov 44; that is yaw 4°, elevation 1°, a picture 5.3 m high at the subject.
- Thumbnail camera: `frameExact(0, [-0.36, 1.49, -1.21], 2.28, 1055, 4, 1, 40, 368)` (a picture 2.28 m high puts the head at 50 % of the width; that point of the figure lands at x 368, y 1055, which puts the head's centre at x 360, y 1051 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head -3 % against the probe, so `--check` will call it about 48 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (the three, the fourth). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/furnace/furnace_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/furnace/furnace_thumbnail.png --name furnace --words "WHO IS FOURTH?"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## What the numbers can and cannot say

- The score says how READY a moment is as a thumbnail: readable, clear, honest, inside the house rules. It is not a forecast of taps. No study we found can forecast them.
- The rows for eyes on the viewer, the word count and a simple ground are the owner's house rules. The published evidence for them is mixed or missing.
- The score is built from things a program can measure: whether something happens (a hand at the face, another person's
  hand at the head, a thing in the air beside it), how big and whole the figure is, whether the eyes are open and on the
  viewer, how many heads there are, how plain the ground behind the head is, how much is going on, colour and light, text
  over the picture, whether it is a held moment, whether it survives each surface, and where in the story it sits. The
  weights are our own choice. No part of it is proven to raise taps.
- 'What happens' is read from the probe's hands and from what moves in the picture. It does not read the brows (the probe
  does not record them), and it cannot tell WHAT the moving thing is, only that one compact thing moves beside the head.
- The words are never the tool's own. It cannot judge whether an idea is clever, only whether it breaks a rule and where the video shows it.
- 'Who is known' comes from the hook lab's `familiar_named` or `--known`. When it matches nobody, nobody gets those points.
- A mock's layout is the brief's layout: head size and word place are worked out together and judged by the rules `--check` uses. The final's real sizes are still measured with `--check`.
