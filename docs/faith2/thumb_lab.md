# Thumbnail lab: faith2

Made on 2026-12-29 by this command:

`python tools/thumb_lab.py out/faith2/faith2_final.mp4 --name faith2 --probe out/qa/Faith2_probe.json --try-words "FAITH ALONE?|IS FAITH ENOUGH?|WHO ADDED ALONE?|ONE ADDED WORD|FAITH ALONE? NOT"`

Video: `out/faith2/faith2_final.mp4` (118.5 s). Probe: `out/qa/Faith2_probe.json` (agrees with the picture at 100 % of 14 checked faces).
Title it must add to: **The Bible Says "Faith Alone" Only Once**. The video's question: WHY ISN'T FAITH ALONE ENOUGH?.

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

**Stop at 1:29.1** (frame 2673, 75 % of the way along). Anywhere from 88.7 to 89.4 s is the same picture.

- **Why this one:** a face 48 % of the picture's width, head and hat whole on every tile; holding something; opens or holds the question; the picture holds still for 0.7 s, so a finger can find it.
- **Weak:** the words "AND LUTHER?" are in the picture; the eyes: turned away.
- **Said here:** "And Luther, even he never meant a faith that does nothing."
- **Spare 1:** 0:42.2 (frame 1266, score 48 against 56; the same picture from 42.2 to 42.2 s): the caption "LUTHER" is in the picture (half a sentence); the eyes: turned away; it holds still for only 0.0 s: check the picture before you tap Done.
- **Spare 2:** 1:09.2 (frame 2076, score 47 against 56; the same picture from 69.1 to 69.2 s): the caption "WET NIGHT" is in the picture (half a sentence); the eyes: turned away; it holds still for only 0.1 s: check the picture before you tap Done.

- Before you upload: on the last upload screen tap Edit on the video's thumbnail, slide to the frame, tap Done.
- After you upload: your channel page, Your videos, the three dots beside the Short, Edit, slide to the frame, tap Done.
- Source: support.google.com/youtube/answer/10343433, read 2026-12-24 (the Android wording; the iPhone buttons may differ a little). YouTube says this cannot be done from Studio. A thumbnail you have drawn is uploaded there instead, and it wins over a cover frame.
- The frame is used as it is, with whatever words the video has there. It helps only where a Short is a small tile; the swipe feed shows no thumbnail. Nobody has measured what it does for us.
- Picture: `out/thumb/faith2/cover.jpg` (the frame, and the two tiles where it is seen). Only this section again: the command above with `--cover`.

## The 4 moments

| # | Time | Score | What happens | Words on the mock | Why this moment | Watch out |
|---|---|---|---|---|---|---|
| 1 | 81.4 s | 61 | a thing in the air beside the head | WHO ADDED ALONE? (given with --try-words; the tool found nothing here that shows it) | A thing in the air beside the head, eyes open, on the viewer, opens or holds the question. | a verse card or page is baked into this frame and stays in the mock: the builder draws without it; the head does not stand off its ground (11 levels): darken or simplify behind it; a busy picture: simplify; 8 heads: one face is stronger; the face is small in the video (the mock is blown up 3.2x and soft): judge the idea, not the sharpness |
| 2 | 88.6 s | 60 | holding something | AND LUTHER? (the video's own words on screen at this moment) | The figure is big and whole, holding something, stands off a dark ground, one subject, opens or holds the question. | eyes: the eyes do not show as open in this picture |
| 3 | 0.1 s | 60 | something reaching in beside the head | IS FAITH ENOUGH? (given with --try-words; its words are said or shown here) | Something reaching in beside the head, the figure is big and whole, asks the question and shows a clue. | eyes: turned away; a busy picture: simplify |
| 4 | 69.4 s | 54 | holding something | ONE ADDED WORD (given with --try-words; the tool found nothing here that shows it) | The figure is big and whole, holding something, stands off a dark ground, asks the question and shows a clue. | eyes: turned away; 11 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there |

Only 4 of the 18 scored moments are proposed, not 6. The others were left out on purpose: the same person doing the same thing as a picture above, the calm version of a picture above, a picture of the ending, a near copy, a frame with the video's own red ring or graphic, or (from the fourth on) a moment scoring under 85 % of the best one. Fewer is better than twins or fillers.

**The tool's first choice is 1: 81.4 s, WHO ADDED ALONE?** A thing in the air beside the head, eyes open, on the viewer, opens or holds the question.
The tool ranks what it can measure. It cannot tell whether a picture makes a person curious. Do the by-eye test below before building.

Pictures (not in git): `out/thumb/faith2/contact.jpg` (the mocks), `frames.jpg` (the frames with what the tool found: the head green, what happens magenta, the crop yellow),
`grid.png` (the mocks as the channel's Shorts tab on the phone website, two across, true size; the light half is what was measured), `NN_surfaces.png` (each on every surface).

## Who is in this video, and who viewers already know

Nobody was named as the figure viewers know (use --known): no moment gets those 8 points.

| Person (ids in the probe) | Seconds as the biggest clear face | Known figure |
|---|---|---|
| man | 22.7 | no |
| luther | 9.1 | no |
| john | 8.6 | no |
| s2, w1 | 5.0 | no |
| host | 3.8 | no |

## The word ideas a person wrote, and where the video shows them

From `--try-words`, `docs/faith2/hook_lab.json` and the Thumbnail section of `youtube.md`. An idea is drawn at the best moment that SHOWS it:
its words are said, shown or noted there, or the plan's own picture of it fits that moment. The plan's pick is also lent once to the tool's best moment.

| Words | From | Shown best (0 to 1) | Best at | Drawn at | Rules | The plan's own picture of it |
|---|---|---|---|---|---|---|
| FAITH ALONE? | --try-words | 1.00 | 0.1 s | nowhere | FAIL: adds no word the title does not already have | not written down |
| IS FAITH ENOUGH? | --try-words | 0.80 | 84.3 s | 0.1 s | pass | not written down |
| WHO ADDED ALONE? | --try-words | 0.40 | 84.3 s | 81.4 s (lent) | pass | not written down |
| ONE ADDED WORD | --try-words | 0.47 | 84.3 s | 69.4 s (lent) | pass | not written down |
| FAITH ALONE? NOT | --try-words | 0.80 | 84.3 s | nowhere | FAIL: adds no word the title does not already have | not written down |
| ONE HIDDEN WORD | youtube.md, the pick | 0.47 | 84.3 s | nowhere | pass | not written down |

## By eye, before building (the tool cannot do these)

1. Cover the words. Does the picture alone make you ask the video's question? If not, it is the wrong moment.
2. Do the words ADD to the title, and does the picture PROVE them? Words the picture does not prove are bait.
3. Would a stranger know who this is in one second at the size of a postage stamp (`grid.png`)?
4. Holy figures: a calm face, no ring or disc of light at the head, no three-bar cross anywhere, nothing comic.
5. No arrows, no red circles, no shock face. It gives no part of the ending away.
6. On a small tile only a smile or surprise is read reliably. Sorrow, fear and anger are not (a study on photographs). Do not count on a sad face to carry a small tile.

## 1 · 81.40 s (frame 2442) · score 61

- **Said here:** "Long before Luther, a famous preacher said, "Faith alone isn't sufficient to salvation.""
- **Beat:** B20 THE PREACHER (opens or holds the question)
- **Who:** `john`, trimmed beard, robe #E9E1CE
- **What happens:** a thing in the air beside the head
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face
- **Words on the mock:** WHO ADDED ALONE? · given with --try-words; the tool found nothing here that shows it
- **Why:** A thing in the air beside the head, eyes open, on the viewer, opens or holds the question.
- **Watch out:** a verse card or page is baked into this frame and stays in the mock: the builder draws without it; the head does not stand off its ground (11 levels): darken or simplify behind it; a busy picture: simplify; 8 heads: one face is stronger; the face is small in the video (the mock is blown up 3.2x and soft): judge the idea, not the sharpness

| Measure | Points | What was measured |
|---|---|---|
| event | 17.1 of 20 | a thing in the air beside the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 3.7 of 16 | head 16 % of the frame's width in the video, whole; who is known was not given (--known) |
| eyes | 7.2 of 12 | on the viewer (lid 0.16, turn +0.04); 81 % of the face clear |
| ground | 3.1 of 10 | head 11 levels off its ground (want 45+); the ground is busy (9 % edge) |
| story | 8.5 of 10 | opens or holds the question; it shows an idea of the plan (IS FAITH ENOUGH?) |
| one | 2.1 of 6 | 8 head(s) of like size in the frame |
| clean | 5.7 of 6 | a baked-in graphic (a verse card or page) covers 2 % of the reframed picture and stays in the mock (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 5.5 of 6 | whole and clear on every surface |
| clutter | 0.0 of 5 | 27 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 8 colour patches |
| colour | 4.5 of 5 | colourfulness 47 (45+ is rich); luma 149, range 171 (floors 55 and 120) |
| held | 4.0 of 4 | the head's patch moves 2.6 levels between neighbours (under 2.5 is a held moment); sharpness 703 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| IS FAITH ENOUGH? | GIVEN | may be drawn | pass | faith, enough |
| ONE ADDED WORD | GIVEN | may be drawn | pass | one, word |
| WHO ADDED ALONE? | GIVEN | DRAWN here | pass | alone |
| FAITH ALONE? | GIVEN | no: fails the rules | FAIL: adds no word the title does not already have | faith, alone |
| FAITH ALONE? NOT | GIVEN | no: fails the rules | FAIL: adds no word the title does not already have | faith, alone |
| JOHN CHRYSOSTOM | SCREEN | no: flat (it names or states): not drawn | pass · flat: it names or states, it adds no question | john, chrysostom |
| WARNING IS OLD | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | nothing: check by eye |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.5° (14.4 mm) · reads | 0.38° / 0.40° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.8° (16.1 mm) · reads | 0.42° / 0.44° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.8° (10.6 mm) · reads | 0.28° / 0.29° · lost | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.2° (12.8 mm) · reads | 0.33° / 0.35° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 5.6° (32.3 mm) · reads | 0.84° / 0.89° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.6° (27.5 mm) · reads | 0.39° / 0.42° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.6° (17.2 mm) · reads | 0.25° / 0.26° · lost | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 81.40 s = frame 2442 of the video (comp `Faith2`); shot 27. Said there: "Long before Luther, a famous preacher said, 'Faith alone isn't sufficient to salvation."
- Who: `john`, trimmed beard, robe #E9E1CE. Keep the pose of this moment: eyes on the viewer; a resting face.
- What happens: a thing in the air beside the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `open`, R hand `rest`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 50 % of the picture's width (540 px), its centre at x 540, y 1033; the top of the hair near y 542. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "WHO ADDED ALONE?" --up 1.818` works it out again).
- Words: `<ThumbText lead="WHO" keyWord="ADDED ALONE?" leadSize={116} keySize={122} top={262} />` (white lead, yellow key). The capitals are 81 px and 85 px high and run from y 278 to y 502: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: given with --try-words; the tool found nothing here that shows it.
- Camera in the video: pos [0.18, 1.3, 3.33], target [0.02, 1.39, -4.33], fov 38; that is yaw 1°, elevation -4°, a picture 5.3 m high at the subject.
- Thumbnail camera: `frameExact(0, [0.00, 1.82, -4.40], 1.68, 1083, 1, -4, 38, 551)` (a picture 1.68 m high puts the head at 50 % of the width; that point of the figure lands at x 551, y 1083, which puts the head's centre at x 540, y 1033 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 2 WARN: Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC): line 2 of 2 (the biggest) has capitals 0.29 degrees high (1.7 mm): under 0.33 no line is read at a glance; Computer, beside a long video and on a channel's Home tab: line 1 of 2 (the smallest) has capitals 0.25 degrees high (2.6 mm): under 0.27 it cannot be read without stopping. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head -2 % against the probe, so `--check` will call it about 49 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: the main figure is holy (`john`). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/faith2/faith2_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/faith2/faith2_thumbnail.png --name faith2 --words "WHO ADDED ALONE?"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 2 · 88.60 s (frame 2658) · score 60

- **Said here:** "And Luther, even he never meant a faith that does nothing."
- **Beat:** B22 AND LUTHER (opens or holds the question)
- **Who:** `luther`, full beard, robe #33302F
- **What happens:** holding something
- **Eyes and face (from the probe, eyes checked in the picture):** the eyes do not show as open in this picture; a resting face; holding something
- **Words on the mock:** AND LUTHER? · the video's own words on screen at this moment
- **Why:** The figure is big and whole, holding something, stands off a dark ground, one subject, opens or holds the question.
- **Watch out:** eyes: the eyes do not show as open in this picture

| Measure | Points | What was measured |
|---|---|---|
| event | 9.0 of 20 | holding something (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 48 % of the frame's width in the video, whole; who is known was not given (--known) |
| eyes | 1.1 of 12 | the eyes do not show as open in this picture (lid 0.12, turn -0.62); 100 % of the face clear |
| ground | 9.9 of 10 | head 130 levels off its ground (want 45+); the ground is dark (5 % edge) |
| story | 8.5 of 10 | opens or holds the question; it shows an idea of the plan (IS FAITH ENOUGH?) |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 4.8 of 6 | 5 % of the reframed picture is baked-in text (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 4.1 of 5 | 13 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 3 colour patches |
| colour | 0.7 of 5 | colourfulness 28 (45+ is rich); luma 40, range 181 (floors 55 and 120) |
| held | 2.4 of 4 | the head's patch moves 4.0 levels between neighbours (under 2.5 is a held moment); sharpness 84 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| ONE ADDED WORD | GIVEN | may be drawn | pass | one, word |
| WHO ADDED ALONE? | GIVEN | may be drawn | pass | alone |
| IS FAITH ENOUGH? | GIVEN | may be drawn | pass | nothing: check by eye |
| AND LUTHER? | SCREEN | DRAWN here | pass | luther |
| FAITH ALONE? | GIVEN | no: fails the rules | FAIL: adds no word the title does not already have | alone |
| FAITH ALONE? NOT | GIVEN | no: fails the rules | FAIL: adds no word the title does not already have | alone |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.5° (14.4 mm) · reads | 0.51° / 0.69° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.8° (16.1 mm) · reads | 0.57° / 0.77° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.8° (10.6 mm) · reads | 0.37° / 0.51° · reads | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.2° (12.8 mm) · reads | 0.45° / 0.61° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 5.6° (32.3 mm) · reads | 1.13° / 1.54° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.6° (27.5 mm) · reads | 0.53° / 0.72° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.6° (17.2 mm) · reads | 0.33° / 0.45° · reads | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 88.60 s = frame 2658 of the video (comp `Faith2`); shot 29. Said there: "And Luther, even he never meant a faith that does nothing."
- Who: `luther`, full beard, robe #33302F. Keep the pose of this moment: eyes the eyes do not show as open in this picture; a resting face; holding something.
- What happens: holding something. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `rest`, R hand `rest` holding something. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 50 % of the picture's width (540 px), its centre at x 578, y 1037; the top of the hair near y 652. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "AND LUTHER?" --up 1.427` works it out again).
- Words: `<ThumbText lead="AND" keyWord="LUTHER?" leadSize={156} keySize={212} top={256} />` (white lead, yellow key). The capitals are 109 px and 148 px high and run from y 278 to y 612: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: the video's own words on screen at this moment.
- Camera in the video: pos [2.09, 1.76, -2.43], target [-0.01, 1.36, -0.02], fov 34; that is yaw 139°, elevation 5°, a picture 2.0 m high at the subject.
- Thumbnail camera: `frameExact(0, [0.00, 1.48, 0.00], 1.89, 1041, 139, 5, 34, 498)` (a picture 1.89 m high puts the head at 50 % of the width; that point of the figure lands at x 498, y 1041, which puts the head's centre at x 578, y 1037 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. The face finder reads a head a little wider or narrower than the plan (about 8 % either way). It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/faith2/faith2_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/faith2/faith2_thumbnail.png --name faith2 --words "AND LUTHER?"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 3 · 0.10 s (frame 3) · score 60

- **Said here:** "Faith alone is in the Bible once, with not in front."
- **Beat:** B01 THE HOOK (asks the question and shows a clue)
- **Who:** `man`, short beard, robe #928770
- **What happens:** something reaching in beside the head
- **Eyes and face (from the probe, eyes checked in the picture):** turned away; a resting face; holding something
- **Words on the mock:** IS FAITH ENOUGH? · given with --try-words; its words are said or shown here
- **Why:** Something reaching in beside the head, the figure is big and whole, asks the question and shows a clue.
- **Watch out:** eyes: turned away; a busy picture: simplify

| Measure | Points | What was measured |
|---|---|---|
| event | 16.0 of 20 | something reaching in beside the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 44 % of the frame's width in the video, whole; who is known was not given (--known) |
| eyes | 0.0 of 12 | turned away (lid 0.16, turn -0.75); 0 % of the face clear |
| ground | 6.6 of 10 | head 85 levels off its ground (want 45+); the ground is dark (19 % edge) |
| story | 9.4 of 10 | asks the question and shows a clue; it shows an idea of the plan (IS FAITH ENOUGH?) |
| one | 5.1 of 6 | 2 head(s) of like size in the frame |
| clean | 4.8 of 6 | 12 % of the reframed picture is baked-in text (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 5.5 of 6 | whole and clear on every surface |
| clutter | 0.6 of 5 | 24 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 10 colour patches |
| colour | 4.3 of 5 | colourfulness 48 (45+ is rich); luma 60, range 152 (floors 55 and 120) |
| held | 0.0 of 4 | the head's patch moves 21.1 levels between neighbours (under 2.5 is a held moment); sharpness 119 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| IS FAITH ENOUGH? | GIVEN | DRAWN here | pass | faith, enough |
| ONE ADDED WORD | GIVEN | may be drawn | pass | one, word |
| WHO ADDED ALONE? | GIVEN | may be drawn | pass | alone |
| WHY ISN'T FAITH | SCREEN | may be drawn | pass | isn't, faith |
| ALONE ENOUGH? | SCREEN | may be drawn | pass | alone, enough |
| FAITH ALONE? | GIVEN | no: fails the rules | FAIL: adds no word the title does not already have | faith, alone |
| FAITH ALONE? NOT | GIVEN | no: fails the rules | FAIL: adds no word the title does not already have | faith, alone |
| BIBLE ONCE | SAID | no: fails the rules | FAIL: adds no word the title does not already have · flat: it names or states, it adds no question | bible |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.5° (14.4 mm) · reads | 0.37° / 0.39° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.8° (16.1 mm) · reads | 0.41° / 0.44° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.8° (10.6 mm) · reads | 0.27° / 0.29° · lost | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.2° (12.8 mm) · reads | 0.33° / 0.34° · small | clear |
| Phone website, the big search card, one across | 65 mm | 5.6° (32.3 mm) · reads | 0.83° / 0.87° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.6° (27.5 mm) · reads | 0.39° / 0.41° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.6° (17.2 mm) · reads | 0.24° / 0.26° · lost | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 0.10 s = frame 3 of the video (comp `Faith2`); shot 1. Said there: "Faith alone is in the Bible once, with not in front."
- Who: `man`, short beard, robe #928770. Keep the pose of this moment: eyes turned away; a resting face; holding something.
- What happens: something reaching in beside the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `rest`, R hand `rest` holding something. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 50 % of the picture's width (540 px), its centre at x 454, y 978; the top of the hair near y 539. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "IS FAITH ENOUGH?" --up 1.628 --points "1.775,-0.755"` works it out again).
- Words: `<ThumbText lead="IS" keyWord="FAITH ENOUGH?" leadSize={114} keySize={120} top={262} />` (white lead, yellow key). The capitals are 80 px and 84 px high and run from y 278 to y 499: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: given with --try-words; its words are said or shown here.
- Camera in the video: pos [1, 1.5, -4.3], target [-0.1, 1.24, 0.57], fov 24; that is yaw 167°, elevation 0°, a picture 2.1 m high at the subject.
- Thumbnail camera: `frameExact(0, [-0.12, 1.48, 0.56], 1.80, 865, 167, 0, 28, 483)` (a picture 1.80 m high puts the head at 50 % of the width; that point of the figure lands at x 483, y 865, which puts the head's centre at x 454, y 978 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 3 WARN: Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC): line 2 of 2 (the biggest) has capitals 0.29 degrees high (1.6 mm): under 0.33 no line is read at a glance; Phone website, a row on a channel's Home tab: line 1 of 2 (the smallest) has capitals 0.327 degrees high (1.9 mm): readable, but not at a glance (0.33); Computer, beside a long video and on a channel's Home tab: line 1 of 2 (the smallest) has capitals 0.24 degrees high (2.5 mm): under 0.27 it cannot be read without stopping. The finished still is measured again with `--check`. The face finder reads a head a little wider or narrower than the plan (about 8 % either way). It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/faith2/faith2_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/faith2/faith2_thumbnail.png --name faith2 --words "IS FAITH ENOUGH?"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 4 · 69.40 s (frame 2082) · score 54

- **Said here:** "A hungry man knocks at your door on a cold, wet night."
- **Beat:** B16 THE KNOCK (asks the question and shows a clue)
- **Who:** `man`, short beard, robe #928770
- **What happens:** holding something
- **Eyes and face (from the probe, eyes checked in the picture):** turned away; a resting face; holding something
- **Words on the mock:** ONE ADDED WORD · given with --try-words; the tool found nothing here that shows it
- **Why:** The figure is big and whole, holding something, stands off a dark ground, asks the question and shows a clue.
- **Watch out:** eyes: turned away; 11 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there

| Measure | Points | What was measured |
|---|---|---|
| event | 9.0 of 20 | holding something (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 43 % of the frame's width in the video, whole; who is known was not given (--known) |
| eyes | 0.0 of 12 | turned away (lid 0.16, turn -0.75); 0 % of the face clear |
| ground | 8.1 of 10 | head 79 levels off its ground (want 45+); the ground is dark (13 % edge) |
| story | 7.0 of 10 | asks the question and shows a clue |
| one | 5.1 of 6 | 2 head(s) of like size in the frame |
| clean | 4.1 of 6 | 4 % of the reframed picture is baked-in text; 11 % of what the tiles show lies outside the video's frame and was filled in (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 5.5 of 6 | whole and clear on every surface |
| clutter | 2.3 of 5 | 19 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 6 colour patches |
| colour | 1.9 of 5 | colourfulness 37 (45+ is rich); luma 46, range 131 (floors 55 and 120) |
| held | 3.0 of 4 | the head's patch moves 1.6 levels between neighbours (under 2.5 is a held moment); sharpness 94 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| IS FAITH ENOUGH? | GIVEN | may be drawn | pass | nothing: check by eye |
| WHO ADDED ALONE? | GIVEN | may be drawn | pass | nothing: check by eye |
| ONE ADDED WORD | GIVEN | DRAWN here | pass | nothing: check by eye |
| FAITH ALONE? | GIVEN | no: fails the rules | FAIL: adds no word the title does not already have | nothing: check by eye |
| FAITH ALONE? NOT | GIVEN | no: fails the rules | FAIL: adds no word the title does not already have | nothing: check by eye |
| SHUT THE DOOR | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | nothing: check by eye |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.5° (14.4 mm) · reads | 0.41° / 0.43° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.8° (16.1 mm) · reads | 0.45° / 0.48° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.8° (10.6 mm) · reads | 0.30° / 0.31° · lost | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.2° (12.8 mm) · reads | 0.36° / 0.38° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 5.6° (32.3 mm) · reads | 0.91° / 0.96° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.6° (27.5 mm) · reads | 0.43° / 0.45° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.6° (17.2 mm) · reads | 0.27° / 0.28° · lost | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 69.40 s = frame 2082 of the video (comp `Faith2`); shot 22. Said there: "A hungry man knocks at your door on a cold, wet night."
- Who: `man`, short beard, robe #928770. Keep the pose of this moment: eyes turned away; a resting face; holding something.
- What happens: holding something. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `rest`, R hand `rest` holding something. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 50 % of the picture's width (540 px), its centre at x 540, y 1004; the top of the hair near y 559. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "ONE ADDED WORD" --up 1.651` works it out again).
- Words: `<ThumbText lead="ONE" keyWord="ADDED WORD" leadSize={125} keySize={132} top={260} />` (white lead, yellow key). The capitals are 88 px and 92 px high and run from y 278 to y 519: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: given with --try-words; the tool found nothing here that shows it.
- Camera in the video: pos [1, 1.5, -4.3], target [-0.1, 1.0, 0.55], fov 24; that is yaw 167°, elevation 0°, a picture 2.1 m high at the subject.
- Thumbnail camera: `frameExact(0, [-0.12, 1.48, 0.56], 1.78, 933, 167, 0, 28, 584)` (a picture 1.78 m high puts the head at 50 % of the width; that point of the figure lands at x 584, y 933, which puts the head's centre at x 540, y 1004 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 2 WARN: Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC): line 2 of 2 (the biggest) has capitals 0.31 degrees high (1.8 mm): under 0.33 no line is read at a glance; Computer, beside a long video and on a channel's Home tab: line 1 of 2 (the smallest) has capitals 0.267 degrees high (2.8 mm): under 0.27 it cannot be read without stopping. The finished still is measured again with `--check`. The face finder reads a head a little wider or narrower than the plan (about 8 % either way). It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/faith2/faith2_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/faith2/faith2_thumbnail.png --name faith2 --words "ONE ADDED WORD"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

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
