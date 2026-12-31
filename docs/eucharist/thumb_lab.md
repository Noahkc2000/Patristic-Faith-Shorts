# Thumbnail lab: eucharist

Made on 2026-12-31 by this command:

`python tools/thumb_lab.py out/eucharist/eucharist_final.mp4 --name eucharist --probe out/qa/EuchVideoMix_probe.json`

Video: `out/eucharist/eucharist_final.mp4` (94.2 s). Probe: `out/qa/EuchVideoMix_probe.json` (agrees with the picture at 100 % of 14 checked faces).
Title it must add to: **Jesus Could Have Kept the Crowd With One Word**. The video's question: JESUS LET THEM LEAVE. WHY?.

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

**Stop at 0:07.2** (frame 216, 8 % of the way along). Anywhere from 6.8 to 7.7 s is the same picture.

- **Why this one:** a face 35 % of the picture's width, the face whole on every tile; eyes open, on the viewer; plants a clue or the stake; the picture holds still for 0.9 s, so a finger can find it.
- **Weak:** the words "5 LOAVES" are in the picture; nothing happens in it: a resting face; 3 heads of like size.
- **Said here:** "A day earlier, he'd fed five thousand with five loaves, but he told them, "The bread that I will give is my flesh.""
- **Spare 1:** 0:54.5 (frame 1635, score 65 against 66; the same picture from 53.8 to 55.1 s): the caption "LORD" is in the picture (half a sentence); nothing happens in it: a resting face; the eyes: three-quarter.
- **Spare 2:** 1:31.3 (frame 2739, score 65 against 66; the same picture from 90.8 to 91.8 s): the words "SYMBOL." are in the picture; nothing happens in it: a resting face.

- Before you upload: on the last upload screen tap Edit on the video's thumbnail, slide to the frame, tap Done.
- After you upload: your channel page, Your videos, the three dots beside the Short, Edit, slide to the frame, tap Done.
- Source: support.google.com/youtube/answer/10343433, read 2026-12-24 (the Android wording; the iPhone buttons may differ a little). YouTube says this cannot be done from Studio. A thumbnail you have drawn is uploaded there instead, and it wins over a cover frame.
- The frame is used as it is, with whatever words the video has there. It helps only where a Short is a small tile; the swipe feed shows no thumbnail. Nobody has measured what it does for us.
- Picture: `out/thumb/eucharist/cover.jpg` (the frame, and the two tiles where it is seen). Only this section again: the command above with `--cover`.

## The 4 moments

| # | Time | Score | What happens | Words on the mock | Why this moment | Watch out |
|---|---|---|---|---|---|---|
| 1 | 79.5 s | 63 | a hand raised | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | A hand raised, the figure is big and whole, eyes open, on the viewer, stands off a busy ground. | a reveal beat: check it does not give the ending away; a busy picture: simplify; 3 heads: one face is stronger |
| 2 | 54.4 s | 60 | a resting face, idle hands | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | The figure is big and whole, stands off a busy ground, one subject, opens or holds the question. | a resting face with idle hands: nothing happens in this picture; a busy picture: simplify |
| 3 | 67.2 s | 59 | holding something | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | Eyes open, on the viewer, holding something, opens or holds the question. | the head does not stand off its ground (31 levels): darken or simplify behind it; a busy picture: simplify; 3 heads: one face is stronger; the face is small in the video (the mock is blown up 3.2x and soft): judge the idea, not the sharpness |
| 4 | 77.9 s | 54 | holding something | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | The figure is big and whole, holding something, opens or holds the question. | eyes: the eyes do not show as open in this picture |

Only 4 of the 18 scored moments are proposed, not 6. The others were left out on purpose: the same person doing the same thing as a picture above, the calm version of a picture above, a picture of the ending, a near copy, a frame with the video's own red ring or graphic, or (from the fourth on) a moment scoring under 85 % of the best one. Fewer is better than twins or fillers.

**The tool's first choice is 1: 79.5 s, no words.** A hand raised, the figure is big and whole, eyes open, on the viewer, stands off a busy ground.
The tool ranks what it can measure. It cannot tell whether a picture makes a person curious. Do the by-eye test below before building.

Pictures (not in git): `out/thumb/eucharist/contact.jpg` (the mocks), `frames.jpg` (the frames with what the tool found: the head green, what happens magenta, the crop yellow),
`grid.png` (the mocks as the channel's Shorts tab on the phone website, two across, true size; the light half is what was measured), `NN_surfaces.png` (each on every surface).

## Who is in this video, and who viewers already know

Nobody was named as the figure viewers know (use --known): no moment gets those 8 points.

| Person (ids in the probe) | Seconds as the biggest clear face | Known figure |
|---|---|---|
| jesus, _ground | 35.2 | no |
| peter | 14.0 | no |
| girl | 5.3 | no |
| argA, ap0 | 5.2 | no |
| c7, c13 | 2.4 | no |
| not named: rg7, rg9 · robe #D9CFB8 | 2.4 | no |
| not named: rja, rj8 · robe #D8CCB0 | 2.1 | no |
| not named: r3n · robe #8A6444 | 1.9 | no |
| not named: r2l · robe #B4573A | 1.7 | no |
| not named: rj7, rj5 · robe #D8D0BC | 1.7 | no |

## By eye, before building (the tool cannot do these)

1. Cover the words. Does the picture alone make you ask the video's question? If not, it is the wrong moment.
2. Do the words ADD to the title, and does the picture PROVE them? Words the picture does not prove are bait.
3. Would a stranger know who this is in one second at the size of a postage stamp (`grid.png`)?
4. Holy figures: a calm face, no ring or disc of light at the head, no three-bar cross anywhere, nothing comic.
5. No arrows, no red circles, no shock face. It gives no part of the ending away.
6. On a small tile only a smile or surprise is read reliably. Sorrow, fear and anger are not (a study on photographs). Do not count on a sad face to carry a small tile.

## 1 · 79.50 s (frame 2385) · score 63

- **Said here:** "Readings, a prayer over bread and a cup, then everyone receives."
- **Beat:** B20 SUNDAY (a reveal beat: check it does not give the ending away)
- **Who:** `pres`, pointed beard, robe #EDE6D4
- **What happens:** a hand raised
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face; a hand raised
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** A hand raised, the figure is big and whole, eyes open, on the viewer, stands off a busy ground.
- **Watch out:** a reveal beat: check it does not give the ending away; a busy picture: simplify; 3 heads: one face is stronger

| Measure | Points | What was measured |
|---|---|---|
| event | 14.0 of 20 | a hand raised (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 7.9 of 16 | head 26 % of the frame's width in the video, whole; who is known was not given (--known) |
| eyes | 12.0 of 12 | on the viewer (lid 0.12, turn -0.08); 100 % of the face clear |
| ground | 7.3 of 10 | head 42 levels off its ground (want 45+); the ground is busy (14 % edge) |
| story | 3.9 of 10 | a reveal beat: check it does not give the ending away |
| one | 3.6 of 6 | 3 head(s) of like size in the frame |
| clean | 4.8 of 6 | 7 % of the reframed picture is baked-in text (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.0 of 5 | 29 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 11 colour patches |
| colour | 4.0 of 5 | colourfulness 40 (45+ is rich); luma 163, range 227 (floors 55 and 120) |
| held | 0.0 of 4 | the head's patch moves 11.3 levels between neighbours (under 2.5 is a held moment); sharpness 168 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| A PRAYER | SCREEN | no: flat (it names or states): not drawn | pass · flat: it names or states, it adds no question | nothing: check by eye |
| EACH SUNDAY | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | sunday |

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

- Moment: 79.50 s = frame 2385 of the video (comp `EuchVideoMix`); shot 41. Said there: "Readings, a prayer over bread and a cup, then everyone receives."
- Who: `pres`, pointed beard, robe #EDE6D4. Keep the pose of this moment: eyes on the viewer; a resting face; a hand raised.
- What happens: a hand raised. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `open`, R hand `open`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 56 % of the picture's width (605 px), its centre at x 540, y 890; the top of the hair near y 389. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 1.655` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Camera in the video: pos [0, 1.3, 1.45], target [-0.17, 0.1, -8.48], fov 40; that is yaw 0°, elevation -2°, a picture 3.3 m high at the subject.
- Thumbnail camera: `frameExact(0, [0.00, 1.48, -3.15], 1.52, 864, 0, -2, 40, 597)` (a picture 1.52 m high puts the head at 56 % of the width; that point of the figure lands at x 597, y 864, which puts the head's centre at x 540, y 890 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head -4 % against the probe, so `--check` will call it about 54 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (none). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/eucharist/eucharist_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/eucharist/eucharist_thumbnail.png --name eucharist` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 2 · 54.40 s (frame 1632) · score 60

- **Said here:** "He said, "Lord, to whom shall we go?""
- **Beat:** B14 PETER (opens or holds the question)
- **Who:** `peter`, short beard, robe #2D4A8A
- **What happens:** a resting face, idle hands
- **Eyes and face (from the probe, eyes checked in the picture):** three-quarter; mouth open, mouth turned down
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** The figure is big and whole, stands off a busy ground, one subject, opens or holds the question.
- **Watch out:** a resting face with idle hands: nothing happens in this picture; a busy picture: simplify

| Measure | Points | What was measured |
|---|---|---|
| event | 5.6 of 20 | a resting face, idle hands (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 41 % of the frame's width in the video, whole; who is known was not given (--known) |
| eyes | 6.6 of 12 | three-quarter (lid 0.12, turn -0.37); 100 % of the face clear |
| ground | 7.9 of 10 | head 69 levels off its ground (want 45+); the ground is busy (14 % edge) |
| story | 6.4 of 10 | opens or holds the question |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 4.8 of 6 | 3 % of the reframed picture is baked-in text (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.0 of 5 | 32 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 10 colour patches |
| colour | 5.0 of 5 | colourfulness 57 (45+ is rich); luma 98, range 167 (floors 55 and 120) |
| held | 4.0 of 4 | the head's patch moves 1.1 levels between neighbours (under 2.5 is a held moment); sharpness 171 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| (none: write them by hand and run `--try-words`) | | | | |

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

- Moment: 54.40 s = frame 1632 of the video (comp `EuchVideoMix`); shot 29. Said there: "He said, 'Lord, to whom shall we go?"
- Who: `peter`, short beard, robe #2D4A8A. Keep the pose of this moment: eyes three-quarter; mouth open, mouth turned down.
- What happens: nothing yet (a resting face, idle hands). Give a hand a job that tells the story, or pick another moment.
- Hands in the frame: L hand `open`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 56 % of the picture's width (605 px), its centre at x 540, y 848; the top of the hair near y 389. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 1.516` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Camera in the video: pos [2.6, 1.5, 3.3], target [0.6, 1.17, -1.3], fov 26; that is yaw 23°, elevation 0°, a picture 2.3 m high at the subject.
- Thumbnail camera: `frameExact(0, [0.60, 1.48, -1.30], 1.68, 879, 23, 0, 28, 543)` (a picture 1.68 m high puts the head at 56 % of the width; that point of the figure lands at x 543, y 879, which puts the head's centre at x 540, y 848 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head -14 % against the probe, so `--check` will call it about 48 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: the main figure is holy (`peter`). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/eucharist/eucharist_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/eucharist/eucharist_thumbnail.png --name eucharist`.

## 3 · 67.20 s (frame 2016) · score 59

- **Said here:** "Eighty years later, Bishop Ignatius called that bread the flesh of our Saviour."
- **Beat:** B18 IGNATIUS (opens or holds the question)
- **Who:** trimmed beard, robe #C9BDA2
- **What happens:** holding something
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face; holding something
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** Eyes open, on the viewer, holding something, opens or holds the question.
- **Watch out:** the head does not stand off its ground (31 levels): darken or simplify behind it; a busy picture: simplify; 3 heads: one face is stronger; the face is small in the video (the mock is blown up 3.2x and soft): judge the idea, not the sharpness

| Measure | Points | What was measured |
|---|---|---|
| event | 9.0 of 20 | holding something (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 4.2 of 16 | head 17 % of the frame's width in the video, whole; who is known was not given (--known) |
| eyes | 12.0 of 12 | on the viewer (lid 0.12, turn +0.00); 100 % of the face clear |
| ground | 3.6 of 10 | head 31 levels off its ground (want 45+); the ground is busy (30 % edge) |
| story | 6.4 of 10 | opens or holds the question |
| one | 3.6 of 6 | 3 head(s) of like size in the frame |
| clean | 6.0 of 6 | no baked-in text in the reframed picture (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.0 of 5 | 40 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 13 colour patches |
| colour | 4.8 of 5 | colourfulness 51 (45+ is rich); luma 116, range 181 (floors 55 and 120) |
| held | 3.7 of 4 | the head's patch moves 3.1 levels between neighbours (under 2.5 is a held moment); sharpness 251 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| TAKE THOSE WORDS? | SAID | no: said here: the tool lists the narration, it never draws it | pass | words |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.7° (15.6 mm) · reads | no words · n/a | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 3.0° (17.4 mm) · reads | no words · n/a | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 2.0° (11.4 mm) · reads | no words · n/a | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.4° (13.8 mm) · reads | no words · n/a | clear |
| Phone website, the big search card, one across | 65 mm | 6.1° (34.9 mm) · reads | no words · n/a | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.8° (29.7 mm) · reads | no words · n/a | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.8° (18.6 mm) · reads | no words · n/a | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 67.20 s = frame 2016 of the video (comp `EuchVideoMix`); shot 36. Said there: "Eighty years later, Bishop Ignatius called that bread the flesh of our Saviour."
- Who: trimmed beard, robe #C9BDA2. Keep the pose of this moment: eyes on the viewer; a resting face; holding something.
- What happens: holding something. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `grip` holding something. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 54 % of the picture's width (583 px), its centre at x 540, y 744; the top of the hair near y 276. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 1.607 --points "0.877,1.802"` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Framing: in the video the head is 17 % of the width at (195, 834). For the thumbnail make it 54 % of the width (the mock zooms 3.2x) with the eyes at y 753. No 3D camera is recorded for this video: frame it by eye from the scene, then let `--check` measure it.
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +3 % against the probe, so `--check` will call it about 56 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (Ignatius). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/eucharist/eucharist_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/eucharist/eucharist_thumbnail.png --name eucharist` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 4 · 77.90 s (frame 2337) · score 54

- **Said here:** "Readings, a prayer over bread and a cup, then everyone receives."
- **Beat:** B19 JUSTIN (opens or holds the question)
- **Who:** `read`, short beard, robe #D8CCB0
- **What happens:** holding something
- **Eyes and face (from the probe, eyes checked in the picture):** the eyes do not show as open in this picture; a resting face; holding something
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** The figure is big and whole, holding something, opens or holds the question.
- **Watch out:** eyes: the eyes do not show as open in this picture

| Measure | Points | What was measured |
|---|---|---|
| event | 9.0 of 20 | holding something (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 31 % of the frame's width in the video, whole; who is known was not given (--known) |
| eyes | 2.0 of 12 | the eyes do not show as open in this picture (lid 0.12, turn +0.00); 100 % of the face clear |
| ground | 5.0 of 10 | head 20 levels off its ground (want 45+); the ground is plain (8 % edge) |
| story | 6.4 of 10 | opens or holds the question |
| one | 5.1 of 6 | 2 head(s) of like size in the frame |
| clean | 4.8 of 6 | 5 % of the reframed picture is baked-in text (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 2.9 of 5 | 17 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 9 colour patches |
| colour | 3.1 of 5 | colourfulness 27 (45+ is rich); luma 158, range 192 (floors 55 and 120) |
| held | 2.0 of 4 | the head's patch moves 0.4 levels between neighbours (under 2.5 is a held moment); sharpness 2 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| EACH SUNDAY | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | nothing: check by eye |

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

- Moment: 77.90 s = frame 2337 of the video (comp `EuchVideoMix`); shot 39. Said there: "Readings, a prayer over bread and a cup, then everyone receives."
- Who: `read`, short beard, robe #D8CCB0. Keep the pose of this moment: eyes the eyes do not show as open in this picture; a resting face; holding something.
- What happens: holding something. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `grip` holding something, R hand `grip` holding something. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 56 % of the picture's width (605 px), its centre at x 540, y 863; the top of the hair near y 389. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 1.565` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Camera in the video: pos [0.5, 1.45, 1.14], target [0.6, 0.51, -8.81], fov 40; that is yaw -5°, elevation -0°, a picture 3.0 m high at the subject.
- Thumbnail camera: `frameExact(0, [0.84, 1.48, -2.98], 1.67, 929, -5, -0, 40, 491)` (a picture 1.67 m high puts the head at 56 % of the width; that point of the figure lands at x 491, y 929, which puts the head's centre at x 540, y 863 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. The face finder reads a head a little wider or narrower than the plan (about 8 % either way). It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (none). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/eucharist/eucharist_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/eucharist/eucharist_thumbnail.png --name eucharist` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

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
