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

## The 5 moments

| # | Time | Score | What happens | Words on the mock | Why this moment | Watch out |
|---|---|---|---|---|---|---|
| 1 | 38.9 s | 80 | something reaching in beside the head | DID IT BURN? (the video's own words on screen at this moment) | Something reaching in beside the head, the figure is big and whole and known, eyes open, on the viewer, opens or holds the question. | the head does not stand off its ground (2 levels): darken or simplify behind it |
| 2 | 28.9 s | 70 | another person's hand at the head | WHO IS FOURTH? (the plan's own idea; the beat's picture notes have its words) | Another person's hand at the head, the figure is big and whole, eyes open, on the viewer. | a reveal beat: check it does not give the ending away; a busy picture: simplify; 3 heads: one face is stronger; another head is cut in half by the edge of the picture: the builder leaves that person out or brings them in whole; not the known figure (ca) |
| 3 | 27.4 s | 69 | a hand raised | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | A hand raised, the figure is big and whole, eyes open, on the viewer, stands off a dark ground, one subject, opens or holds the question. | a busy picture: simplify; not the known figure (king) |
| 4 | 2.2 s | 69 | another person's hand reaching in | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | Another person's hand reaching in, the figure is big and whole and known, eyes open, on the viewer, asks the question and shows a clue. | the head does not stand off its ground (9 levels): darken or simplify behind it; a busy picture: simplify; 3 heads: one face is stronger |
| 5 | 5.9 s | 68 | a resting face, idle hands | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | The figure is big and whole and known, eyes open, on the viewer, one subject, opens or holds the question. | a resting face with idle hands: nothing happens in this picture; a busy picture: simplify; 11 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there |

Only 5 of the 18 scored moments are proposed, not 6. The others were left out on purpose: the same person doing the same thing as a picture above, the calm version of a picture above, a picture of the ending, a near copy, a frame with the video's own red ring or graphic, or (from the fourth on) a moment scoring under 85 % of the best one. Fewer is better than twins or fillers.

**The tool's first choice is 1: 38.9 s, DID IT BURN?** Something reaching in beside the head, the figure is big and whole and known, eyes open, on the viewer, opens or holds the question.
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
| ONLY THE ROPES? | hook_lab.json and youtube.md, the pick | 0.00 | nowhere | nowhere | FAIL: gives the answer away ("the ropes") | the three men standing in the white-gold fire, unhurt; the burnt ends of the ropes falling from their wrists as ash |
| WHO IS FOURTH? | hook_lab.json and youtube.md | 0.70 | 28.9 s | 28.9 s | pass | inside the fire: three men and a taller figure of light beside them, no face, the king's shocked face small outside the mouth |
| SOLDIERS DIED | hook_lab.json and youtube.md | 0.49 | 2.2 s | nowhere | pass (an outcome word (DIED): check that it opens a question and does not close one) | two scorched helmets and a spear on burnt brick in front of the glowing furnace mouth, three tied men small in the fire behind |

## By eye, before building (the tool cannot do these)

1. Cover the words. Does the picture alone make you ask the video's question? If not, it is the wrong moment.
2. Do the words ADD to the title, and does the picture PROVE them? Words the picture does not prove are bait.
3. Would a stranger know who this is in one second at the size of a postage stamp (`grid.png`)?
4. Holy figures: a calm face, no ring or disc of light at the head, no three-bar cross anywhere, nothing comic.
5. No arrows, no red circles, no shock face. It gives no part of the ending away.
6. On a small tile only a smile or surprise is read reliably. Sorrow, fear and anger are not (a study on photographs). Do not count on a sad face to carry a small tile.

## 1 · 38.90 s (frame 1167) · score 80

- **Said here:** "They came out, hair not singed, clothes not burned, no smell of smoke."
- **Beat:** B11 NO, NO, NO (opens or holds the question)
- **Who:** `lock`, headwear `band`, short beard, robe #2E5A9A
- **What happens:** something reaching in beside the head
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face
- **Words on the mock:** DID IT BURN? · the video's own words on screen at this moment
- **Why:** Something reaching in beside the head, the figure is big and whole and known, eyes open, on the viewer, opens or holds the question.
- **Watch out:** the head does not stand off its ground (2 levels): darken or simplify behind it

| Measure | Points | What was measured |
|---|---|---|
| event | 16.0 of 20 | something reaching in beside the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 16.0 of 16 | head 46 % of the frame's width in the video, whole; the figure viewers know (lock) |
| eyes | 12.0 of 12 | on the viewer (lid 0.14, turn +0.00); 100 % of the face clear |
| ground | 2.7 of 10 | head 2 levels off its ground (want 45+); the ground is busy (11 % edge) |
| story | 6.4 of 10 | opens or holds the question |
| one | 5.1 of 6 | 2 head(s) of like size in the frame |
| clean | 4.3 of 6 | 4 % of the reframed picture is baked-in text; 9 % of what the tiles show lies outside the video's frame and was filled in (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 3.1 of 5 | 16 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 18 colour patches |
| colour | 5.0 of 5 | colourfulness 71 (45+ is rich); luma 115, range 198 (floors 55 and 120) |
| held | 3.1 of 4 | the head's patch moves 4.4 levels between neighbours (under 2.5 is a held moment); sharpness 213 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| DID IT BURN? | SCREEN | DRAWN here | pass | burn |
| SENT AN ANGEL | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | nothing: check by eye |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.5° (14.4 mm) · reads | 0.58° / 0.81° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.8° (16.1 mm) · reads | 0.65° / 0.91° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.8° (10.6 mm) · reads | 0.43° / 0.60° · reads | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.2° (12.8 mm) · reads | 0.52° / 0.72° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 5.6° (32.3 mm) · reads | 1.31° / 1.82° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.6° (27.5 mm) · reads | 0.61° / 0.85° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.6° (17.2 mm) · reads | 0.38° / 0.53° · reads | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 38.90 s = frame 1167 of the video (comp `FurnaceVideo`); shot 23. Said there: "They came out, hair not singed, clothes not burned, no smell of smoke."
- Who: `lock`, headwear `band`, short beard, robe #2E5A9A. Keep the pose of this moment: eyes on the viewer; a resting face.
- What happens: something reaching in beside the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 50 % of the picture's width (540 px), its centre at x 340, y 1104; the top of the hair near y 698. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "DID IT BURN?" --up 1.502 --points "1.897,-0.508"` works it out again).
- Words: `<ThumbText lead="DID IT" keyWord="BURN?" leadSize={180} keySize={250} top={253} />` (white lead, yellow key). The capitals are 126 px and 175 px high and run from y 278 to y 664: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: the video's own words on screen at this moment.
- Camera in the video: pos [2.39, 1.39, 1.9], target [-0.49, 1.25, 4.79], fov 34; that is yaw 137°, elevation -1°, a picture 2.5 m high at the subject.
- Thumbnail camera: `frameExact(0, [-0.38, 1.48, 4.88], 2.27, 1098, 137, -1, 34, 330)` (a picture 2.27 m high puts the head at 50 % of the width; that point of the figure lands at x 330, y 1098, which puts the head's centre at x 340, y 1104 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +2 % against the probe, so `--check` will call it about 51 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (the three). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/furnace/furnace_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/furnace/furnace_thumbnail.png --name furnace --words "DID IT BURN?"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 2 · 28.90 s (frame 867) · score 70

- **Said here:** ""Didn't we throw in three?"
- **Beat:** B09 I SEE FOUR (a reveal beat: check it does not give the ending away)
- **Who:** `ca`, headwear `band`, long beard, robe #B8862E
- **What happens:** another person's hand at the head
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face
- **Words on the mock:** WHO IS FOURTH? · the plan's own idea; the beat's picture notes have its words
- **Why:** Another person's hand at the head, the figure is big and whole, eyes open, on the viewer.
- **Watch out:** a reveal beat: check it does not give the ending away; a busy picture: simplify; 3 heads: one face is stronger; another head is cut in half by the edge of the picture: the builder leaves that person out or brings them in whole; not the known figure (ca)

| Measure | Points | What was measured |
|---|---|---|
| event | 20.0 of 20 | another person's hand at the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 27 % of the frame's width in the video, whole; not the known figure (ca) |
| eyes | 12.0 of 12 | on the viewer (lid 0.12, turn -0.12); 100 % of the face clear |
| ground | 7.0 of 10 | head 62 levels off its ground (want 45+); the ground is dark (18 % edge) |
| story | 5.9 of 10 | a reveal beat: check it does not give the ending away; it shows an idea of the plan (WHO IS FOURTH?) |
| one | 3.6 of 6 | 3 head(s) of like size in the frame |
| clean | 1.5 of 6 | 18 % of the reframed picture is baked-in text; another head is cut in half by the edge (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.0 of 5 | 27 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 10 colour patches |
| colour | 3.9 of 5 | colourfulness 42 (45+ is rich); luma 60, range 135 (floors 55 and 120) |
| held | 2.2 of 4 | the head's patch moves 4.5 levels between neighbours (under 2.5 is a held moment); sharpness 87 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| WHO IS FOURTH? | PLAN | DRAWN here | pass | fourth |
| THROW IN THREE? | SAID | no: said here: the tool lists the narration, it never draws it | pass | three |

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

- Moment: 28.90 s = frame 867 of the video (comp `FurnaceVideo`); shot 16. Said there: "Didn't we throw in three?"
- Who: `ca`, headwear `band`, long beard, robe #B8862E. Keep the pose of this moment: eyes on the viewer; a resting face.
- What happens: another person's hand at the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 50 % of the picture's width (540 px), its centre at x 684, y 1051; the top of the hair near y 645. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "WHO IS FOURTH?" --up 1.502` works it out again).
- Words: `<ThumbText lead="WHO IS" keyWord="FOURTH?" leadSize={156} keySize={204} top={256} />` (white lead, yellow key). The capitals are 109 px and 143 px high and run from y 278 to y 605: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: the plan's own idea; the beat's picture notes have its words.
- Camera in the video: pos [0.71, 1.42, 10.05], target [0.68, 1.87, 16.43], fov 34; that is yaw 173°, elevation -7°, a picture 4.3 m high at the subject.
- Thumbnail camera: `frameExact(0, [-0.10, 2.28, 17.10], 2.32, 1030, 173, -6, 34, 711)` (a picture 2.32 m high puts the head at 50 % of the width; that point of the figure lands at x 711, y 1030, which puts the head's centre at x 684, y 1051 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +1 % against the probe, so `--check` will call it about 50 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (the three, the fourth). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/furnace/furnace_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/furnace/furnace_thumbnail.png --name furnace --words "WHO IS FOURTH?"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 3 · 27.40 s (frame 822) · score 69

- **Said here:** "But when he looked into the fire, he jumped up."
- **Beat:** B08 THE KING JUMPS UP (opens or holds the question)
- **Who:** `king`, a crown, long beard, robe #5A2466
- **What happens:** a hand raised
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face; a hand raised
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** A hand raised, the figure is big and whole, eyes open, on the viewer, stands off a dark ground, one subject, opens or holds the question.
- **Watch out:** a busy picture: simplify; not the known figure (king)

| Measure | Points | What was measured |
|---|---|---|
| event | 14.0 of 20 | a hand raised (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 46 % of the frame's width in the video, whole; not the known figure (king) |
| eyes | 12.0 of 12 | on the viewer (lid 0.11, turn +0.00); 100 % of the face clear |
| ground | 8.2 of 10 | head 86 levels off its ground (want 45+); the ground is dark (13 % edge) |
| story | 6.4 of 10 | opens or holds the question |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 4.8 of 6 | 5 % of the reframed picture is baked-in text (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.3 of 5 | 25 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 8 colour patches |
| colour | 3.6 of 5 | colourfulness 53 (45+ is rich); luma 50, range 162 (floors 55 and 120) |
| held | 0.0 of 4 | the head's patch moves 12.7 levels between neighbours (under 2.5 is a held moment); sharpness 103 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| THROW IN THREE? | SAID | no: said here: the tool lists the narration, it never draws it | pass | nothing: check by eye |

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

- Moment: 27.40 s = frame 822 of the video (comp `FurnaceVideo`); shot 15. Said there: "But when he looked into the fire, he jumped up."
- Who: `king`, a crown, long beard, robe #5A2466. Keep the pose of this moment: eyes on the viewer; a resting face; a hand raised.
- What happens: a hand raised. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `fist`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 56 % of the picture's width (605 px), its centre at x 540, y 871; the top of the hat near y 335. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 1.773 --points "1.245,1.115"` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Camera in the video: pos [0, 1.64, 13.9], target [0, 1.91, 18.03], fov 34; that is yaw 180°, elevation -9°, a picture 2.5 m high at the subject.
- Thumbnail camera: `frameExact(0, [0.00, 2.28, 18.00], 2.08, 868, 180, -6, 34, 509)` (a picture 2.08 m high puts the head at 56 % of the width; that point of the figure lands at x 509, y 868, which puts the head's centre at x 540, y 871 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +7 % against the probe, so `--check` will call it about 60 % wide. It also measures the top of the hat against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/furnace/furnace_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/furnace/furnace_thumbnail.png --name furnace` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 4 · 2.20 s (frame 66) · score 69

- **Said here:** "Three men were tied up and thrown into a furnace."
- **Beat:** B01 THE HOOK (asks the question and shows a clue)
- **Who:** `abed`, a turban, trimmed beard, robe #8A2E3A
- **What happens:** another person's hand reaching in
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** Another person's hand reaching in, the figure is big and whole and known, eyes open, on the viewer, asks the question and shows a clue.
- **Watch out:** the head does not stand off its ground (9 levels): darken or simplify behind it; a busy picture: simplify; 3 heads: one face is stronger

| Measure | Points | What was measured |
|---|---|---|
| event | 12.0 of 20 | another person's hand reaching in (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 16.0 of 16 | head 26 % of the frame's width in the video, whole; the figure viewers know (abed) |
| eyes | 12.0 of 12 | on the viewer (lid 0.18, turn +0.00); 100 % of the face clear |
| ground | 0.0 of 10 | head 9 levels off its ground (want 45+); the ground is busy (33 % edge) |
| story | 8.6 of 10 | asks the question and shows a clue; it shows an idea of the plan (WHO IS FOURTH?) |
| one | 3.6 of 6 | 3 head(s) of like size in the frame |
| clean | 6.0 of 6 | no baked-in text in the reframed picture (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.0 of 5 | 39 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 15 colour patches |
| colour | 5.0 of 5 | colourfulness 64 (45+ is rich); luma 119, range 203 (floors 55 and 120) |
| held | 0.0 of 4 | the head's patch moves 58.7 levels between neighbours (under 2.5 is a held moment); sharpness 144 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| WHO IS FOURTH? | PLAN | may be drawn | pass | nothing: check by eye |
| WALKED OUT ALIVE | SAID | no: fails the rules | FAIL: tells how it ends (ALIVE): a thumbnail asks, it does not tell · flat: it names or states, it adds no question | out |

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

- Moment: 2.20 s = frame 66 of the video (comp `FurnaceVideo`); shot 1. Said there: "Three men were tied up and thrown into a furnace."
- Who: `abed`, a turban, trimmed beard, robe #8A2E3A. Keep the pose of this moment: eyes on the viewer; a resting face.
- What happens: another person's hand reaching in. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `fist`, R hand `fist`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 56 % of the picture's width (605 px), its centre at x 428, y 924; the top of the hat near y 358. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 1.873 --points "-1.862,0.864"` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Camera in the video: pos [0.12, 1.69, -4.71], target [0, 1.22, 0.4], fov 52; that is yaw 178°, elevation 3°, a picture 4.0 m high at the subject.
- Thumbnail camera: `frameExact(0, [0.00, 1.48, -0.60], 1.87, 724, 178, 3, 40, 410)` (a picture 1.87 m high puts the head at 56 % of the width; that point of the figure lands at x 410, y 724, which puts the head's centre at x 428, y 924 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head -6 % against the probe, so `--check` will call it about 53 % wide. It also measures the top of the hat against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (the three). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/furnace/furnace_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/furnace/furnace_thumbnail.png --name furnace` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 5 · 5.90 s (frame 177) · score 68

- **Said here:** "You'd guess the fire burned nothing, but it killed the soldiers who threw them in."
- **Beat:** B03 THE GUESS (opens or holds the question)
- **Who:** `mesh`, a soft cap, robe #2F6B4A
- **What happens:** a resting face, idle hands
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** The figure is big and whole and known, eyes open, on the viewer, one subject, opens or holds the question.
- **Watch out:** a resting face with idle hands: nothing happens in this picture; a busy picture: simplify; 11 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there

| Measure | Points | What was measured |
|---|---|---|
| event | 2.0 of 20 | a resting face, idle hands (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 16.0 of 16 | head 57 % of the frame's width in the video, whole; the figure viewers know (mesh) |
| eyes | 12.0 of 12 | on the viewer (lid 0.11, turn +0.00); 100 % of the face clear |
| ground | 6.3 of 10 | head 32 levels off its ground (want 45+); the ground is busy (11 % edge) |
| story | 6.4 of 10 | opens or holds the question |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 5.1 of 6 | no baked-in text in the reframed picture; 11 % of what the tiles show lies outside the video's frame and was filled in (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 1.3 of 5 | 22 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 14 colour patches |
| colour | 5.0 of 5 | colourfulness 75 (45+ is rich); luma 106, range 160 (floors 55 and 120) |
| held | 2.3 of 4 | the head's patch moves 5.0 levels between neighbours (under 2.5 is a held moment); sharpness 116 |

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

- Moment: 5.90 s = frame 177 of the video (comp `FurnaceVideo`); shot 5. Said there: "You'd guess the fire burned nothing, but it killed the soldiers who threw them in."
- Who: `mesh`, a soft cap, robe #2F6B4A. Keep the pose of this moment: eyes on the viewer; a resting face.
- What happens: nothing yet (a resting face, idle hands). Give a hand a job that tells the story, or pick another moment.
- Hands in the frame: L hand `relaxed`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 56 % of the picture's width (605 px), its centre at x 540, y 993; the top of the hat near y 354. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 2.111` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Camera in the video: pos [-0.08, 1.33, 3.84], target [-0.6, 1.22, 0.63], fov 34; that is yaw 9°, elevation -2°, a picture 2.0 m high at the subject.
- Thumbnail camera: `frameExact(0, [-0.62, 1.48, 0.62], 2.04, 988, 9, -2, 34, 514)` (a picture 2.04 m high puts the head at 56 % of the width; that point of the figure lands at x 514, y 988, which puts the head's centre at x 540, y 993 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +9 % against the probe, so `--check` will call it about 61 % wide. It also measures the top of the hat against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (the three (Meshach)). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/furnace/furnace_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/furnace/furnace_thumbnail.png --name furnace`.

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
