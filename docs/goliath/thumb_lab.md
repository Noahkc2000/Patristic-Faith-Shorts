# Thumbnail lab: goliath

Made on 2026-12-24 by this command:

`python tools/thumb_lab.py out/goliath/goliath_hook7_final.mp4 --name goliath --probe out/qa/GoliathVideoV4_probe.json --timings src/data/goliath_recut_words.json --known #8E2A22,#C9B08A`

Video: `out/goliath/goliath_hook7_final.mp4` (50.1 s). Probe: `out/qa/GoliathVideoV4_probe.json` (agrees with the picture at 100 % of 14 checked faces); it records no 3D camera; it records no kit texts (text found by its outlined letters).
Title it must add to: **How Did One Stone Beat Goliath?**. The video's question: HOW DID ONE STONE BEAT GOLIATH?.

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

## The 3 moments

| # | Time | Score | What happens | Words on the mock | Why this moment | Watch out |
|---|---|---|---|---|---|---|
| 1 | 0.2 s | 75 | a thing in the air beside the head | ONE SPOT (borrowed: the plan's pick (said at 37.3 s, not here). Use it only if this picture shows it.) | A thing in the air beside the head, the figure is big and whole and known, eyes open, on what happens, one subject, the hook. | the head does not stand off its ground (20 levels): darken or simplify behind it; a busy picture: simplify; 47 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there |
| 2 | 37.3 s | 74 | a hand raised | ONE SPOT (the plan's own idea; said here) | A hand raised, the figure is big and whole and known, one subject. | the head does not stand off its ground (26 levels): darken or simplify behind it; a busy picture: simplify; 32 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there |
| 3 | 6.4 s | 70 | a thing in the air beside the head | 125 LB. MISSED. (the plan's own idea; the plan's picture of it fits this moment (60 % of its telling words)) | A thing in the air beside the head, the figure is big and whole and known, eyes open, on what happens, one subject. | the head does not stand off its ground (15 levels): darken or simplify behind it; a busy picture: simplify |

Only 3 of the 18 scored moments are proposed, not 6. The others were left out on purpose: the same person doing the same thing as a picture above, the calm version of a picture above, a picture of the ending, a near copy, a frame with the video's own red ring or graphic, or (from the fourth on) a moment scoring under 85 % of the best one. Fewer is better than twins or fillers.

**The tool's first choice is 1: 0.2 s, ONE SPOT.** A thing in the air beside the head, the figure is big and whole and known, eyes open, on what happens, one subject, the hook.
The tool ranks what it can measure. It cannot tell whether a picture makes a person curious. Do the by-eye test below before building.

Pictures (not in git): `out/thumb/goliath/contact.jpg` (the mocks), `frames.jpg` (the frames with what the tool found: the head green, what happens magenta, the crop yellow),
`grid.png` (the mocks as the channel's Shorts tab on the phone website, two across, true size; the light half is what was measured), `NN_surfaces.png` (each on every surface).

## Who is in this video, and who viewers already know

The figure viewers know: the figure in robe #8E2A22, the figure in robe #C9B08A. A moment with that figure gets 8 points for it.

| Person (ids in the probe) | Seconds as the biggest clear face | Known figure |
|---|---|---|
| not named: r8, rh, rv, r14 · robe #8E2A22 | 19.0 | yes |
| not named: r27, r4l, r4q, r5m · robe #C9B08A | 14.5 | yes |
| not named: r2l · robe #5E2E4A | 3.5 | no |
| not named: r1u · robe #5E6A58 | 1.2 | no |

## The word ideas a person wrote, and where the video shows them

From `--try-words`, `docs/goliath/hook_lab.json` and the Thumbnail section of `youtube.md`. An idea is drawn at the best moment that SHOWS it:
its words are said, shown or noted there, or the plan's own picture of it fits that moment. The plan's pick is also lent once to the tool's best moment.

| Words | From | Shown best (0 to 1) | Best at | Drawn at | Rules | The plan's own picture of it |
|---|---|---|---|---|---|---|
| ONE SPOT | hook_lab.json, the pick | 1.00 | 37.3 s | 37.3 s and lent to 0.2 s | pass | the stone a hand's width from Goliath's bare forehead under the bronze helmet, his eyes on it (the owner's pick, 2026-12-18) |
| 125 LB. MISSED. | hook_lab.json | 0.54 | 39.7 s | 6.4 s | pass | the whole giant in his bronze from low down, one small stone in the air in front of him |
| NO ARMOR | hook_lab.json | 0.40 | 31.4 s | nowhere | pass | low over David's shoulder: a boy with a sling and no armour under the whole bronze giant |

## By eye, before building (the tool cannot do these)

1. Cover the words. Does the picture alone make you ask the video's question? If not, it is the wrong moment.
2. Do the words ADD to the title, and does the picture PROVE them? Words the picture does not prove are bait.
3. Would a stranger know who this is in one second at the size of a postage stamp (`grid.png`)?
4. Holy figures: a calm face, no ring or disc of light at the head, no three-bar cross anywhere, nothing comic.
5. No arrows, no red circles, no shock face. It gives no part of the ending away.
6. On a small tile only a smile or surprise is read reliably. Sorrow, fear and anger are not (a study on photographs). Do not count on a sad face to carry a small tile.

## 1 · 0.20 s (frame 6) · score 75

- **Said here:** "Goliath wore a hundred and twenty-five pounds of bronze armor."
- **Place in the story:** the hook
- **Who:** robe #8E2A22
- **What happens:** a thing in the air beside the head
- **Eyes and face (from the probe, eyes checked in the picture):** on what happens; mouth to one side; holding something
- **Words on the mock:** ONE SPOT · borrowed: the plan's pick (said at 37.3 s, not here). Use it only if this picture shows it.
- **Why:** A thing in the air beside the head, the figure is big and whole and known, eyes open, on what happens, one subject, the hook.
- **Watch out:** the head does not stand off its ground (20 levels): darken or simplify behind it; a busy picture: simplify; 47 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there

| Measure | Points | What was measured |
|---|---|---|
| event | 20.0 of 20 | a thing in the air beside the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 16.0 of 16 | head 55 % of the frame's width in the video, whole; the figure viewers know (unnamed) |
| eyes | 10.2 of 12 | on what happens (lid 0.28, turn -0.35); 100 % of the face clear |
| ground | 1.7 of 10 | head 20 levels off its ground (want 45+); the ground is busy (30 % edge) |
| story | 6.4 of 10 | the hook |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 2.4 of 6 | 3 % of the reframed picture is baked-in text; 47 % of what the tiles show lies outside the video's frame and was filled in (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 1.2 of 5 | 22 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 16 colour patches |
| colour | 5.0 of 5 | colourfulness 58 (45+ is rich); luma 84, range 162 (floors 55 and 120) |
| held | 0.0 of 4 | the head's patch moves 39.9 levels between neighbours (under 2.5 is a held moment); sharpness 65 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| (none: write them by hand and run `--try-words`) | | | | |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.0° (11.3 mm) · reads | 0.51° / 0.70° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.2° (12.6 mm) · reads | 0.57° / 0.78° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.4° (8.3 mm) · reads | 0.37° / 0.52° · reads | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 1.7° (10.0 mm) · reads | 0.45° / 0.62° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 4.4° (25.2 mm) · reads | 1.13° / 1.57° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.0° (21.5 mm) · reads | 0.53° / 0.74° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.3° (13.4 mm) · reads | 0.33° / 0.46° · reads | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 0.20 s = frame 6 of the video (comp `GoliathVideoV4`); shot 1. Said there: "Goliath wore a hundred and twenty-five pounds of bronze armor."
- Who: robe #8E2A22. Keep the pose of this moment: eyes on what happens; mouth to one side; holding something.
- What happens: a thing in the air beside the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `grip` holding something. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 39 % of the picture's width (421 px), its centre at x 540, y 1151; the top of the helmet or hat near y 643. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "ONE SPOT" --up 2.412 --points "1.520,0.407"` works it out again).
- Why the head is only 39 %: the helmet or hat is tall (its top is 2.4 head half-widths above the head's centre; a bare head has 1.5). A bigger head, 43 %, is possible when the words start at y 223 and not at y 278: the phone website's big search card (about 5 % of the views by our guess) then cuts the top of the first line. `python tools/thumb_lab.py --layout "ONE SPOT" --up 2.412 --points "1.520,0.407" --from-tile` gives those numbers. Your choice; the mock shows the careful one.
- Words: `<ThumbText lead="ONE" keyWord="SPOT" leadSize={156} keySize={216} top={256} />` (white lead, yellow key). The capitals are 109 px and 151 px high and run from y 278 to y 615: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: borrowed: the plan's pick (said at 37.3 s, not here). Use it only if this picture shows it.
- Framing: in the video the head is 55 % of the width at (414, 825). For the thumbnail make it 39 % of the width (the mock zooms 0.7x) with the eyes at y 1157. No 3D camera is recorded for this video: frame it by eye from the scene, then let `--check` measure it.
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +2 % against the probe, so `--check` will call it about 40 % wide. It also measures the top of the helmet or hat against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/goliath/goliath_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/goliath/goliath_thumbnail.png --name goliath --words "ONE SPOT"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 2 · 37.30 s (frame 1119) · score 74

- **Said here:** "And all that bronze left one spot bare: his forehead."
- **Place in the story:** the middle
- **Who:** robe #C9B08A
- **What happens:** a hand raised
- **Eyes and face (from the probe, eyes checked in the picture):** on the viewer; a resting face; a hand raised
- **Words on the mock:** ONE SPOT · the plan's own idea; said here
- **Why:** A hand raised, the figure is big and whole and known, one subject.
- **Watch out:** the head does not stand off its ground (26 levels): darken or simplify behind it; a busy picture: simplify; 32 % of what the tiles show lies outside the video's frame, so the mock's edge is a soft fill: the builder pulls the camera back and draws the set there

| Measure | Points | What was measured |
|---|---|---|
| event | 14.0 of 20 | a hand raised (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 16.0 of 16 | head 48 % of the frame's width in the video, whole; the figure viewers know (unnamed) |
| eyes | 9.8 of 12 | on the viewer (lid 0.14, turn +0.22); 100 % of the face clear |
| ground | 3.5 of 10 | head 26 levels off its ground (want 45+); the ground is busy (19 % edge) |
| story | 8.0 of 10 | the middle; it shows an idea of the plan (ONE SPOT) |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 3.0 of 6 | no baked-in text in the reframed picture; 32 % of what the tiles show lies outside the video's frame and was filled in (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.0 of 5 | 26 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 15 colour patches |
| colour | 5.0 of 5 | colourfulness 56 (45+ is rich); luma 109, range 175 (floors 55 and 120) |
| held | 2.8 of 4 | the head's patch moves 1.4 levels between neighbours (under 2.5 is a held moment); sharpness 76 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| ONE SPOT | PLAN | DRAWN here | pass | nothing: check by eye |
| ONE SPOT BARE | SAID | no: said here: the tool lists the narration, it never draws it | pass | nothing: check by eye |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.5° (14.4 mm) · reads | 0.55° / 0.76° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.8° (16.1 mm) · reads | 0.61° / 0.85° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.8° (10.6 mm) · reads | 0.40° / 0.56° · reads | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 2.2° (12.8 mm) · reads | 0.48° / 0.67° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 5.6° (32.3 mm) · reads | 1.22° / 1.70° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.6° (27.5 mm) · reads | 0.57° / 0.80° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.6° (17.2 mm) · reads | 0.36° / 0.50° · reads | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 37.30 s = frame 1119 of the video (comp `GoliathVideoV4`); shot 19. Said there: "And all that bronze left one spot bare: his forehead."
- Who: robe #C9B08A. Keep the pose of this moment: eyes on the viewer; a resting face; a hand raised.
- What happens: a hand raised. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `fist`. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 50 % of the picture's width (540 px), its centre at x 540, y 1104; the top of the hair near y 670. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "ONE SPOT" --up 1.606` works it out again).
- Words: `<ThumbText lead="ONE" keyWord="SPOT" leadSize={168} keySize={234} top={255} />` (white lead, yellow key). The capitals are 118 px and 164 px high and run from y 278 to y 641: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: the plan's own idea; said here.
- Framing: in the video the head is 48 % of the width at (360, 607). For the thumbnail make it 50 % of the width (the mock zooms 1.0x) with the eyes at y 1112. No 3D camera is recorded for this video: frame it by eye from the scene, then let `--check` measure it.
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head -3 % against the probe, so `--check` will call it about 48 % wide. It also measures the top of the hair against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/goliath/goliath_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/goliath/goliath_thumbnail.png --name goliath --words "ONE SPOT"` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

## 3 · 6.40 s (frame 192) · score 70

- **Said here:** "One stone found the spot it missed."
- **Place in the story:** the middle
- **Who:** robe #8E2A22
- **What happens:** a thing in the air beside the head
- **Eyes and face (from the probe, eyes checked in the picture):** on what happens; mouth open; holding something
- **Words on the mock:** 125 LB. MISSED. · the plan's own idea; the plan's picture of it fits this moment (60 % of its telling words)
- **Why:** A thing in the air beside the head, the figure is big and whole and known, eyes open, on what happens, one subject.
- **Watch out:** the head does not stand off its ground (15 levels): darken or simplify behind it; a busy picture: simplify

| Measure | Points | What was measured |
|---|---|---|
| event | 13.3 of 20 | a thing in the air beside the head (hands from the probe, moving things from the picture; brows are not recorded) |
| figure | 16.0 of 16 | head 27 % of the frame's width in the video, whole; the figure viewers know (unnamed) |
| eyes | 10.2 of 12 | on what happens (lid 0.21, turn -0.30); 100 % of the face clear |
| ground | 0.8 of 10 | head 15 levels off its ground (want 45+); the ground is busy (29 % edge) |
| story | 6.7 of 10 | the middle; it shows an idea of the plan (125 LB. MISSED.) |
| one | 6.0 of 6 | 1 head(s) of like size in the frame |
| clean | 4.8 of 6 | 4 % of the reframed picture is baked-in text (lettering is taken out of the mock; the builder draws without any of it) |
| surfaces | 6.0 of 6 | whole and clear on every surface |
| clutter | 0.9 of 5 | 23 % of the reframed picture is edge at 120 px wide (under 10 % is calm, over 26 % is busy); 17 colour patches |
| colour | 5.0 of 5 | colourfulness 77 (45+ is rich); luma 139, range 201 (floors 55 and 120) |
| held | 0.0 of 4 | the head's patch moves 41.1 levels between neighbours (under 2.5 is a held moment); sharpness 143 |

Words at this moment (3 at most, a word the title lacks, never the answer or the ending). SAID lines are raw material for a person: the tool never draws them.

| Words | From | On a mock? | Rules | The picture notes also say |
|---|---|---|---|---|
| 125 LB. MISSED. | PLAN | DRAWN here | pass | nothing: check by eye |
| A BRONZE HELMET | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | nothing: check by eye |
| BRONZE ARMOR | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | nothing: check by eye |
| SPOT IT MISSED | SAID | no: said here: the tool lists the narration, it never draws it | pass · flat: it names or states, it adds no question | nothing: check by eye |

What still reads on each surface (head width and capital height as angles at the eye; the layout the brief below gives):

| Surface | Picture width | Face | Words (lead / key) | Cut or covered |
|---|---|---|---|---|
| Phone, search and Home shelf, two across | 29 mm | 2.0° (11.6 mm) · reads | 0.51° / 0.66° · reads | clear |
| Phone website, the channel's Shorts tab, two across | 32 mm | 2.2° (12.9 mm) · reads | 0.57° / 0.73° · reads | clear |
| Phone APP, the channel's Shorts tab, three across (OUR GUESS: the app cannot be measured from this PC) | 21 mm | 1.5° (8.5 mm) · reads | 0.37° / 0.48° · reads | clear |
| Phone website, a row on a channel's Home tab | 26 mm | 1.8° (10.2 mm) · reads | 0.45° / 0.58° · reads | clear |
| Phone website, the big search card, one across | 65 mm | 4.5° (25.8 mm) · reads | 1.13° / 1.47° · reads | clear |
| Computer, the channel's Shorts tab and the search shelf | 55 mm | 2.1° (22.0 mm) · reads | 0.53° / 0.69° · reads | clear |
| Computer, beside a long video and on a channel's Home tab | 34 mm | 1.3° (13.8 mm) · reads | 0.33° / 0.43° · reads | clear |

**For the builder** (draw it sharp from the scene; do not blow up this frame):

- Moment: 6.40 s = frame 192 of the video (comp `GoliathVideoV4`); shot 5. Said there: "One stone found the spot it missed."
- Who: robe #8E2A22. Keep the pose of this moment: eyes on what happens; mouth open; holding something.
- What happens: a thing in the air beside the head. That is the picture: keep it whole, inside the frame and above y 1320 (the phone's search tile writes the video's title from there down).
- Hands in the frame: L hand `relaxed`, R hand `grip` holding something. Every hand gets a job or leaves the picture.
- Layout (head and words worked out TOGETHER; it passes the check's own rules): the head 40 % of the picture's width (432 px), its centre at x 508, y 1147; the top of the helmet or hat near y 630. A bigger head or lower words put the head under the title: change one and the other must change too (`python tools/thumb_lab.py --layout "125 LB. MISSED." --up 2.393 --points "1.978,-0.700"` works it out again).
- Why the head is only 40 %: the helmet or hat is tall (its top is 2.4 head half-widths above the head's centre; a bare head has 1.5). A bigger head, 43 %, is possible when the words start at y 223 and not at y 278: the phone website's big search card (about 5 % of the views by our guess) then cuts the top of the first line. `python tools/thumb_lab.py --layout "125 LB. MISSED." --up 2.393 --points "1.978,-0.700" --from-tile` gives those numbers. Your choice; the mock shows the careful one.
- Words: `<ThumbText lead="125 LB." keyWord="MISSED." leadSize={156} keySize={202} top={256} />` (white lead, yellow key). The capitals are 109 px and 141 px high and run from y 278 to y 604: the words start below every tile's top cut; both lines read at a glance on every measured tile. Where the words come from: the plan's own idea; the plan's picture of it fits this moment (60 % of its telling words).
- Framing: in the video the head is 27 % of the width at (361, 829). For the thumbnail make it 40 % of the width (the mock zooms 1.5x) with the eyes at y 1153. No 3D camera is recorded for this video: frame it by eye from the scene, then let `--check` measure it.
- The plan's own check: 0 FAIL, 0 WARN on every measured tile. The finished still is measured again with `--check`. In this video's own frame the face finder reads this head +3 % against the probe, so `--check` will call it about 41 % wide. It also measures the top of the helmet or hat against the words: the plan leaves 26 px there.
- Leave out: the caption, every label and card, the hook headline. Draw the ground behind the head darker or plainer than the head (one warm light on the face).
- Place: Where things go (worked out from the measured tiles): the words start at y 278 or lower, below every tile's top cut; the eyes, the mouth and the hand that carries the story stay above y 1320, where the phone's search tile starts to write the title; the top right corner stays clear (a menu button sits there). Head size and word place are one sum: take both from the layout line, never by hand.
- Size: render the still at DOUBLE size, 2160 x 3840 (YouTube's recommended size; 9:16, JPG or PNG, up to 50 MB).
- Then: take the render lock, `npx remotion still <ThumbComp> docs/goliath/goliath_thumbnail.png --scale=2 --gl=angle`, and `python tools/thumb_lab.py --check docs/goliath/goliath_thumbnail.png --name goliath --words "125 LB. MISSED."` (add `--keep "what it is:x,y,w,h"` with the box of the thing that carries the story in the finished still: the check then FAILS if a tile cuts or covers it).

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
