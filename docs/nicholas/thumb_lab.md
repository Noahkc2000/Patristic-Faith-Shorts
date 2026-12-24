# Thumbnail lab: nicholas

Made on 2026-12-24 by this command:

`python tools/thumb_lab.py out/nicholas/nicholas_v5_final.mp4 --name nicholas --probe out/qa/NicholasVideo_probe.json`

Video: `out/nicholas/nicholas_v5_final.mp4` (45.8 s). Probe: `out/qa/NicholasVideo_probe.json` (agrees with the picture at 100 % of 14 checked faces).
Title it must add to: **Why Santa Only Comes at Night**. The video's question: WHY DOES SANTA COME AT NIGHT?.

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

## The 4 moments

| # | Time | Score | What happens | Words on the mock | Why this moment | Watch out |
|---|---|---|---|---|---|---|
| 1 | 3.5 s | 85 | a hand at the face | TELL NO ONE (borrowed: the plan's pick (said at 42.5 s, not here). Use it only if this picture shows it.) | A hand at the face, the figure is big and whole and known, eyes open, on the viewer, one subject, asks the question and shows a clue. | a busy picture: simplify; 38 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there |
| 2 | 20.1 s | 82 | a thing in the air beside the head | NO WORDS (no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.) | A thing in the air beside the head, the figure is big and whole, eyes open, on the viewer, stands off a dark ground, one subject, opens or holds the question. | a busy picture: simplify; not the known figure (father) |
| 3 | 40.8 s | 81 | a hand at the face | TELL NO ONE (the plan's own idea; said here) | A hand at the face, the figure is big and whole, eyes open, on the viewer, stands off a plain ground, one subject, opens or holds the question. | not the known figure (nick) |
| 4 | 32.6 s | 71 | a hand at the face | HE GOT CAUGHT. (the plan's own idea; its words are said or shown here) | A hand at the face, the figure is big and whole, eyes open, on the viewer, stands off a busy ground. | a reveal beat: check it does not give the ending away; a busy picture: simplify; not the known figure (nick); 15 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there |

Only 4 of the 18 scored moments are proposed, not 6. The others were left out on purpose: the same person doing the same thing as a picture above, the calm version of a picture above, a picture of the ending, a near copy, a frame with the video's own red ring or graphic, or (from the fourth on) a moment scoring under 85 % of the best one. Fewer is better than twins or fillers.

**The tool's first choice is 1: 3.5 s, TELL NO ONE.** A hand at the face, the figure is big and whole and known, eyes open, on the viewer, one subject, asks the question and shows a clue.
The tool ranks what it can measure. It cannot tell whether a picture makes a person curious. Do the by-eye test below before building.

Pictures (not in git): `out/thumb/nicholas/contact.jpg` (the mocks), `frames.jpg` (the frames with what the tool found: the head green, what happens magenta, the crop yellow),
`grid.png` (the mocks as the channel's Shorts tab on the phone website, two across, true size; the light half is what was measured), `NN_surfaces.png` (each on every surface).

## Who is in this video, and who viewers already know

The figure viewers know: santa. A moment with that figure gets 8 points for it.

| Person (ids in the probe) | Seconds as the biggest clear face | Known figure |
|---|---|---|
| father, a5f, a6f, a11f | 21.2 | no |
| santa | 8.0 | yes |
| nick | 6.3 | no |
| nick | 4.3 | no |
| not named: r15 · robe #66688A | 1.4 | no |

## The word ideas a person wrote, and where the video shows them

From `--try-words`, `docs/nicholas/hook_lab.json` and the Thumbnail section of `youtube.md`. An idea is drawn at the best moment that SHOWS it:
its words are said, shown or noted there, or the plan's own picture of it fits that moment. The plan's pick is also lent once to the tool's best moment.

| Words | From | Shown best (0 to 1) | Best at | Drawn at | Rules | The plan's own picture of it |
|---|---|---|---|---|---|---|
| TELL NO ONE | hook_lab.json and youtube.md, the pick | 1.00 | 42.5 s | 40.8 s and lent to 3.5 s | pass | the young hooded Nicholas in moonlight, close, one finger at his lips and eyes on the viewer, a small tied bag of gold in his other hand; one dim window behind him |
| HE GOT CAUGHT. | hook_lab.json and youtube.md | 0.80 | 32.6 s | 32.6 s | pass | a moonlit lane: a father's hand closing on the shoulder of a hooded man who is half turning; a small bag lies in the doorway behind them |
| NOT FOR TOYS | hook_lab.json | 0.42 | 16.3 s | nowhere | pass | Santa's red glove holding out a small leather bag with gold coins showing at its neck, a dark stone window behind |
| NOT TOYS. GOLD. | youtube.md | 0.40 | 16.3 s | nowhere | pass | not written down |

## By eye, before building (the tool cannot do these)

1. Cover the words. Does the picture alone make you ask the video's question? If not, it is the wrong moment.
2. Do the words ADD to the title, and does the picture PROVE them? Words the picture does not prove are bait.
3. Would a stranger know who this is in one second at the size of a postage stamp (`grid.png`)?
4. Holy figures: a calm face, no ring or disc of light at the head, no three-bar cross anywhere, nothing comic.
5. No arrows, no red circles, no shock face. It gives no part of the ending away.
6. On a small tile only a smile or surprise is read reliably. Sorrow, fear and anger are not (a study on photographs). Do not count on a sad face to carry a small tile.

## 1 · 3.50 s (frame 105) · score 85

- **Said here:** "Santa Claus means Saint Nicholas."
- **Beat:** B02 THE NAME AND THE HOUSE NEXT DOOR (asks the question and shows a clue)
- **Who:** `santa`, a red cap, medium beard, robe #C2202A
- **What happens:** a hand at the face
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face; a hand at the face
- **Words on the mock:** TELL NO ONE · borrowed: the plan's pick (said at 42.5 s, not here). Use it only if this picture shows it.
- **Why:** A hand at the face, the figure is big and whole and known, eyes open, on the viewer, one subject, asks the question and shows a clue.
- **Watch out:** a busy picture: simplify; 38 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there

| Measure | Points | What was measured |
|---|---|---|
| event | 20.0 of 20 | a hand at the face (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 16.0 of 16 | head 49 % of the frame's width in the video, whole; the figure viewers know (santa) |
| eyes | 12.0 of 12 | on the viewer (lid 0.16, turn +0.03); 95 % of the face clear |
| ground | 6.3 of 10 | head 77 levels off its ground (want 45+); the ground is busy (21 % edge) |
| story | 7.0 of 10 | asks the question and shows a clue |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 3.0 of 6 | no baked-in text in the reframed picture; 38 % of what the tiles show lies outside the video's frame and was filled in (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.8 of 5 | 24 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 13 colour patches |
| colour | 5.0 of 5 | colourfulness 60 (45+ is rich); luma 66, range 215 (floors 55 and 120) |
| held | 3.4 of 4 | the head's patch moves 2.3 levels between neighbours (under 2.5 is a held moment); sharpness 119 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| SANTA CLAUS | SCREEN | no: flat (it names or states): not drawn | pass · flat: it names or states, it adds no question | santa, claus |
| MEANS SAINT NICHOLAS | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question (over 16 letters: two lines will be tight) | saint, nicholas |
| WHY? | SAID | no: fails the rules | FAIL: adds no word the title does not already have (only small words: they add nothing to the title by themselves) | nothing: check by eye |
| COMES AT NIGHT | SAID | no: fails the rules | FAIL: adds no word the title does not already have · flat: it names or states, it adds no question | nothing: check by eye |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 1.9° (10.7 mm) · reads | 0.51° / 0.71° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.1° (11.9 mm) · reads | 0.57° / 0.79° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.4° (7.8 mm) · reads | 0.37° / 0.52° · reads | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 1.6° (9.4 mm) · reads | 0.45° / 0.63° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 4.1° (23.9 mm) · reads | 1.14° / 1.58° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 1.9° (20.4 mm) · reads | 0.53° / 0.74° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.2° (12.7 mm) · reads | 0.33° / 0.46° · reads | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 3.50 s = frame 105 of the video (comp `NicholasVideo`); shot 2. Said there: "Santa Claus means Saint Nicholas."
- Who: `santa`, a red cap, medium beard, robe #C2202A. Keep the pose of this moment: eyes on the viewer; a resting face; a hand at the face.
- What happens: a hand at the face. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `point`, R hand `fist` holding something. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 37 % of the picture's width (400 px), its centre at x 540, y 1113; the top of the hat near y 645. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "TELL NO ONE" --up 2.339 --points "0.342,0.886"` works it out again).
- Why the head is only 37 %: the hat is tall (its top is 2.3 head half-widths above the head's centre; a bare head has 1.5); the hand must stay above the title (with the hand left to fall under it the head could be 40 %). A bigger head, 41 %, is possible when the words start at y 223 and not at y 278: the phone website's big search card (about 5 % of the views by our guess) then cuts the top of the first line. `python tools/thumb_lab.py --layout "TELL NO ONE" --up 2.339 --points "0.342,0.886" --from-tile` gives those numbers. Your choice; the mock shows the careful one.
- Words: `<ThumbText lead="TELL" keyWord="NO ONE" leadSize={157} keySize={218} top={256} />` (white lead, yellow key). The capitals are 110 px and 153 px high and run from y 278 to y 618: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: borrowed: the plan's pick (said at 42.5 s, not here). Use it only if this picture shows it.
- Camera in the video: pos [0.39, 1.34, 5.99], target [0.06, 1.42, 1.72], fov 32; that is yaw 4°, elevation -2°, a picture 2.5 m high at the subject.
- Thumbnail camera: `frameExact(0, [0.05, 1.50, 1.72], 3.24, 1132, 4, -2, 32, 520)` (a picture 3.24 m high puts the head at 37 % of the width; that point of the figure lands at x 520, y 1132, which puts the head's centre at x 540, y 1113 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +6 % against the probe, so `--check` will call it about 39 % wide. It also measures the top of the hat against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: this beat names a holy figure (Nicholas). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/nicholas/nicholas_thumbnail_v2.png --scale=2 --gl=angle` (`docs/nicholas/nicholas_thumbnail.png` exists already and is kept: this is a new file), and `python tools/thumb_lab.py --check docs/nicholas/nicholas_thumbnail_v2.png --name nicholas --words "TELL NO ONE"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 2 · 20.10 s (frame 603) · score 82

- **Said here:** "A second bag, a second daughter."
- **Beat:** B06 AGAIN (opens or holds the question)
- **Who:** `father`, medium beard, robe #8C7C64
- **What happens:** a thing in the air beside the head
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face
- **Words on the mock:** NONE · no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words.
- **Why:** A thing in the air beside the head, the figure is big and whole, eyes open, on the viewer, stands off a dark ground, one subject, opens or holds the question.
- **Watch out:** a busy picture: simplify; not the known figure (father)

| Measure | Points | What was measured |
|---|---|---|
| event | 20.0 of 20 | a thing in the air beside the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 28 % of the frame's width in the video, whole; not the known figure (father) |
| eyes | 12.0 of 12 | on the viewer (lid 0.08, turn -0.12); 100 % of the face clear |
| ground | 8.9 of 10 | head 75 levels off its ground (want 45+); the ground is dark (10 % edge) |
| story | 6.4 of 10 | opens or holds the question |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 6.0 of 6 | no baked-in text in the reframed picture (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.7 of 5 | 24 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 10 colour patches |
| colour | 4.7 of 5 | colourfulness 50 (45+ is rich); luma 75, range 141 (floors 55 and 120) |
| held | 3.6 of 4 | the head's patch moves 3.4 levels between neighbours (under 2.5 is a held moment); sharpness 271 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| DAUGHTER IS SAFE | SAID | no: fails the rules | FAIL: tells how it ends (SAFE): a thumbnail asks, it does not tell · flat: it names or states, it adds no question | daughter, safe |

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

- Moment: 20.10 s = frame 603 of the video (comp `NicholasVideo`); shot 16. Said there: "A second bag, a second daughter."
- Who: `father`, medium beard, robe #8C7C64. Keep the pose of this moment: eyes on the viewer; a resting face.
- What happens: a thing in the air beside the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 56 % of the picture's width (605 px), its centre at x 661, y 844; the top of the hair near y 389. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "YOUR WORDS" --up 1.504 --points "-1.643,-1.756"` works it out again).
- Words: NONE on this mock. no words: no idea of the plan is shown here and the video puts none on screen that open a question. No words is better than weak words. A thumbnail may have no words; if you write some, check them (`--try-words`) and run `--layout` for their sizes.
- Camera in the video: pos [-2.89, 1.3, -4.09], target [-1.5, 0.1, -0.5], fov 68; that is yaw -167°, elevation -3°, a picture 3.9 m high at the subject.
- Thumbnail camera: `frameExact(0, [-2.20, 1.48, -1.03], 1.96, 660, -167, -3, 40, 699)` (a picture 1.96 m high puts the head at 56 % of the width; that point of the figure lands at x 699, y 660, which puts the head's centre at x 661, y 844 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head -2 % against the probe, so `--check` will call it about 55 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/nicholas/nicholas_thumbnail_v2.png --scale=2 --gl=angle` (`docs/nicholas/nicholas_thumbnail.png` exists already and is kept: this is a new file), and `python tools/thumb_lab.py --check docs/nicholas/nicholas_thumbnail_v2.png --name nicholas` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 3 · 40.80 s (frame 1224) · score 81

- **Said here:** "The father falls at his feet in thanks, but Nicholas lifts him up and makes him promise, "Tell no one.""
- **Beat:** B12 TELL NO ONE (opens or holds the question)
- **Who:** `nick`, short beard, robe #4A3A2E
- **What happens:** a hand at the face
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face; a hand at the face
- **Words on the mock:** TELL NO ONE · the plan's own idea; said here
- **Why:** A hand at the face, the figure is big and whole, eyes open, on the viewer, stands off a plain ground, one subject, opens or holds the question.
- **Watch out:** not the known figure (nick)

| Measure | Points | What was measured |
|---|---|---|
| event | 20.0 of 20 | a hand at the face (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 37 % of the frame's width in the video, whole; not the known figure (nick) |
| eyes | 12.0 of 12 | on the viewer (lid 0.18, turn +0.03); 95 % of the face clear |
| ground | 9.2 of 10 | head 44 levels off its ground (want 45+); the ground is plain (8 % edge) |
| story | 9.4 of 10 | opens or holds the question; it shows an idea of the plan (TELL NO ONE) |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 4.8 of 6 | 10 % of the reframed picture is baked-in text (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 2.1 of 5 | 19 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 5 colour patches |
| colour | 3.8 of 5 | colourfulness 38 (45+ is rich); luma 75, range 136 (floors 55 and 120) |
| held | 0.0 of 4 | the head's patch moves 12.3 levels between neighbours (under 2.5 is a held moment); sharpness 204 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| TELL NO ONE | PLAN | DRAWN here | pass | tell, no, one |
| MAKES HIM PROMISE | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | promise |
| COMES AT NIGHT | SAID | no: fails the rules | FAIL: adds no word the title does not already have · flat: it names or states, it adds no question | comes |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.5° (14.4 mm) · reads | 0.51° / 0.67° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.8° (16.1 mm) · reads | 0.57° / 0.75° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.8° (10.6 mm) · reads | 0.37° / 0.49° · reads | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.2° (12.8 mm) · reads | 0.45° / 0.59° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 5.6° (32.3 mm) · reads | 1.13° / 1.50° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.6° (27.5 mm) · reads | 0.53° / 0.70° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.6° (17.2 mm) · reads | 0.33° / 0.44° · reads | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 40.80 s = frame 1224 of the video (comp `NicholasVideo`); shot 29. Said there: "The father falls at his feet in thanks, but Nicholas lifts him up and makes him promise, 'Tell no one."
- Who: `nick`, short beard, robe #4A3A2E. Keep the pose of this moment: eyes on the viewer; a resting face; a hand at the face.
- What happens: a hand at the face. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `point`, R hand `relaxed`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 50 % of the picture's width (540 px), its centre at x 540, y 1039; the top of the hair near y 634. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "TELL NO ONE" --up 1.500 --points "0.374,0.891"` works it out again).
- Words: `<ThumbText lead="TELL" keyWord="NO ONE" leadSize={156} keySize={206} top={256} />` (white lead, yellow key). The capitals are 109 px and 144 px high and run from y 278 to y 607: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: the plan's own idea; said here.
- Camera in the video: pos [0.2, 1.48, 7.13], target [0.56, 1.48, 1.7], fov 32; that is yaw -4°, elevation 0°, a picture 3.1 m high at the subject.
- Thumbnail camera: `frameExact(0, [0.55, 1.48, 1.70], 2.31, 1017, -4, 0, 32, 536)` (a picture 2.31 m high puts the head at 50 % of the width; that point of the figure lands at x 536, y 1017, which puts the head's centre at x 540, y 1039 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +6 % against the probe, so `--check` will call it about 53 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: the main figure is holy (`nick`). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/nicholas/nicholas_thumbnail_v2.png --scale=2 --gl=angle` (`docs/nicholas/nicholas_thumbnail.png` exists already and is kept: this is a new file), and `python tools/thumb_lab.py --check docs/nicholas/nicholas_thumbnail_v2.png --name nicholas --words "TELL NO ONE"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 4 · 32.60 s (frame 978) · score 71

- **Said here:** "It's Nicholas, the young man next door."
- **Beat:** B10 THE YOUNG MAN NEXT DOOR (a reveal beat: check it does not give the ending away)
- **Who:** `nick`, short beard, robe #4A3A2E
- **What happens:** a hand at the face
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face; a hand at the face
- **Words on the mock:** HE GOT CAUGHT. · the plan's own idea; its words are said or shown here
- **Why:** A hand at the face, the figure is big and whole, eyes open, on the viewer, stands off a busy ground.
- **Watch out:** a reveal beat: check it does not give the ending away; a busy picture: simplify; not the known figure (nick); 15 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there

| Measure | Points | What was measured |
|---|---|---|
| event | 20.0 of 20 | a hand at the face (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 8.0 of 16 | head 50 % of the frame's width in the video, whole; not the known figure (nick) |
| eyes | 12.0 of 12 | on the viewer (lid 0.17, turn +0.12); 100 % of the face clear |
| ground | 7.2 of 10 | head 54 levels off its ground (want 45+); the ground is busy (17 % edge) |
| story | 6.2 of 10 | a reveal beat: check it does not give the ending away; it shows an idea of the plan (HE GOT CAUGHT.) |
| one | 5.1 of 6 | 2 head(s) of like size in the frame |
| clean | 3.8 of 6 | 3 % of the reframed picture is baked-in text; 15 % of what the tiles show lies outside the video's frame and was filled in (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.2 of 5 | 25 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 10 colour patches |
| colour | 2.8 of 5 | colourfulness 31 (45+ is rich); luma 57, range 141 (floors 55 and 120) |
| held | 0.0 of 4 | the head's patch moves 20.3 levels between neighbours (under 2.5 is a held moment); sharpness 160 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| HE GOT CAUGHT. | PLAN | DRAWN here | pass · flat: it names or states, it adds no question | nothing: check by eye |
| MAN NEXT DOOR | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | man, next, door |
| THE FATHER RUNS | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | father |
| HE CATCHES HIM | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | nothing: check by eye |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.5° (14.4 mm) · reads | 0.51° / 0.70° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.8° (16.1 mm) · reads | 0.57° / 0.78° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.8° (10.6 mm) · reads | 0.37° / 0.51° · reads | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.2° (12.8 mm) · reads | 0.45° / 0.61° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 5.6° (32.3 mm) · reads | 1.13° / 1.56° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.6° (27.5 mm) · reads | 0.53° / 0.73° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.6° (17.2 mm) · reads | 0.33° / 0.46° · reads | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 32.60 s = frame 978 of the video (comp `NicholasVideo`); shot 25. Said there: "It's Nicholas, the young man next door."
- Who: `nick`, short beard, robe #4A3A2E. Keep the pose of this moment: eyes on the viewer; a resting face; a hand at the face.
- What happens: a hand at the face. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `open`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 50 % of the picture's width (540 px), its centre at x 540, y 1052; the top of the hair near y 654. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "HE GOT CAUGHT." --up 1.474 --points "1.177,0.195"` works it out again).
- Words: `<ThumbText lead="HE GOT" keyWord="CAUGHT." leadSize={156} keySize={214} top={256} />` (white lead, yellow key). The capitals are 109 px and 150 px high and run from y 278 to y 614: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: the plan's own idea; its words are said or shown here.
- Camera in the video: pos [4.26, 1.34, 2.36], target [0.58, 1.27, 1.57], fov 34; that is yaw 80°, elevation -2°, a picture 2.3 m high at the subject.
- Thumbnail camera: `frameExact(0, [0.55, 1.48, 1.70], 2.32, 1017, 80, -2, 34, 536)` (a picture 2.32 m high puts the head at 50 % of the width; that point of the figure lands at x 536, y 1017, which puts the head's centre at x 540, y 1052 in this pose; keep the camera within 6° of level).
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +3 % against the probe, so `--check` will call it about 51 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Reverence: the main figure is holy (`nick`). A calm face, no ring or disc of light at the head, no three-bar cross, nothing comic, no bait in the words.
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/nicholas/nicholas_thumbnail_v2.png --scale=2 --gl=angle` (`docs/nicholas/nicholas_thumbnail.png` exists already and is kept: this is a new file), and `python tools/thumb_lab.py --check docs/nicholas/nicholas_thumbnail_v2.png --name nicholas --words "HE GOT CAUGHT."` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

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
