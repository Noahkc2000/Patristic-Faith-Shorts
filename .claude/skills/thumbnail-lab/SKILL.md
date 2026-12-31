---
name: thumbnail-lab
description: Christian channel (and any channel whose Shorts are drawn in code) — THUMBNAILS proposed by our own tool that WATCHES the finished video. Load it whenever the owner asks for a thumbnail, thumbnail options, "which frame", a cover, the words on a thumbnail, an upload pack, or about thumbnail generators or analysers. `tools/thumb_lab.py` scores every moment of the final mp4, proposes up to six that differ with the plan's own words or none, works out head size and word place together (`--layout`), names the one frame to choose as the COVER FRAME in the phone app when nothing has been drawn (`--cover`), CHECKS a finished thumbnail (`--check`, PASS or FAIL) and writes a brief so the final is drawn sharp from scene code, never a blown-up frame. Also the honest size of the lever (the swipe feed shows no thumbnail) and the review of outside generators (none fits). Works with apostolic-shorts THUMBNAILS.md (the house look), channel-growth (packaging) and hook lab (the word ideas).
---

# THUMBNAIL LAB

Owner, 2026-12-24: "find a great thumbnail generator that reads and or watches my video to help with that."
His standing rules: a clear question that says what the video is about (3 words is the aim; a full question when he asks, section 5b);
plain words that ADD a question to the title; options compared side by side; one big
face with eyes on the viewer; no arrows, red circles or shock faces; never an Orthodox (three-bar) cross on a thumbnail;
reverence for holy figures.

**Read section 5b before choosing a picture or words (the owner, 2026-12-31).** The words are a clear question that says what
the video is about. The picture may be MADE for the thumbnail. A portrait on an empty ground is not enough.

## 0. WHAT TO DO (ten lines)

1. The video is FINISHED: the final mp4 exists, and its probe file `out/qa/<Comp>_probe.json` was made from the same cut.
2. Run `PYTHONUTF8=1 python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json`.
   Read the cast table it prints. If the known figure was not matched, run again with `--known <rig ids>`. When the
   probe names nobody, name the figure by the robe colour the table prints: `--known "#8E2A22"`.
3. Open `out/thumb/<video>/contact.jpg` and `grid.png` at full size and do the BY-EYE tests of section 5 on each proposal.
   The tool proposes UP TO six. Fewer is normal: it does not fill the sheet with twins or weak pictures.
4. Send the owner both sheets with one line per option: the second, who, the words (or "no words"), the reason.
   Recommend one. CANDIDATES ONLY. No final picture is drawn until he has picked. (Since 2026-12-31 the owner is shown
   FINISHED options, two or three, built by section 5b: he judges a drawn picture, not a rough mock.)
5. After his pick, BUILD it from scene code with `ThumbKit`. COPY the two lines of the builder's brief on the page: the
   `frameExact(...)` line and the `<ThumbText .../>` line. Do not tune them by eye (section 8).
6. Render ONE still at double size (2160 x 3840), inside the render lock, with `--gl=angle`.
7. `PYTHONUTF8=1 python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` must print PASS.
   Fix every FAIL in the scene code and render again. Look at every WARN (section 9 says what each means).
8. Look at the still at full size: both arms, hands, props, what is in front of what (THUMBNAILS.md section 4).
9. Write the pick into `docs/<video>/youtube.md` (section Thumbnail) and tell the owner how to upload it (section 9).
10. Every time, say how big the lever is: the swipe feed shows NO thumbnail (section 2). Never say it raises views.

One-page version: `references/CARD.md`. The command is `python`, never `python3`, on this PC.

## 0b. NO THUMBNAIL DRAWN YET? THE COVER FRAME

The page names ONE frame of the video (or says None) to choose in the YouTube phone app, with its second, the reason, what is weak
about it, and two spares. Only that section, without the mocks: the watching command plus `--cover` (it writes `cover.jpg` and
`cover.json`, and leaves the page alone).

- HOW: before the upload, on the last upload screen, Edit on the thumbnail, slide to the frame, Done. After the upload: your
  channel, Your videos, the three dots, Edit, slide, Done. (YouTube's help page 10343433, read 2026-12-24: the Android wording;
  the iPhone page was not read. The page says a FRAME is chosen in the app, not in Studio.)
- A drawn thumbnail is what we want (it is sharp and made for the small tile: our judgement, not a measured gain), and it is
  uploaded in Studio. The cover frame is for a video that has none.
- The frame is used AS IT IS: nothing painted out, whatever words the video has there. So this pick is scored differently from
  the six moments (`WEIGHTS` in `tools/thumb/cover.py`): the face big and whole on the tiles 22, what happens 18, eyes 16, how
  few words are baked in 14, the story 12, how long the picture stays the same (a finger must find it) 10, light 8.
- NEVER the cover: shut eyes, a back, a head the tiles cut, words or a thing over the face, a shock face, a verse card, the
  reveal or the ending, words that give the answer or tell how it ends, words another upload of this story has on its thumbnail,
  a three-bar cross, a dark frame, a red ring. When every frame is refused the page says "None" and why.
- WHAT IT CANNOT READ: the video's own headline when the probe does not list it. The page says so: see for yourself that it does
  not repeat the title or give the answer. A caption the probe does not list is judged by the words spoken in that second.
- THE SPARES ARE REAL CHOICES. The points do not know taste: on Daniel two very different frames were four points apart. Choose by
  eye between the three.
- LOOK at `cover.jpg` before you name it to the owner. Tell him the second and what he will see there ("0:03.5, Santa with a
  finger at his lips"). Never say it brings views: nobody has measured it for us.

## 1. WHY WE HAVE OUR OWN TOOL

About 40 outside products and YouTube features were reviewed on 2026-12-24
(`docs/research/TOPTIER_2026-12/02_THUMBNAIL_RESEARCH.md` part C; every link in `02_raw_C_tools.md`).

- No tool watches a Short and then proposes or scores a tall (9:16) thumbnail. (strong)
- The products that "watch your video" (vidIQ, Thumbmagic, OpusClip, Vmake, Taja) then make a NEW AI picture, mostly
  wide. That would redraw our characters and the holy figures. Never use one for a picture. (strong)
- YouTube's own A/B test of thumbnails and its Dynamic Thumbnails leave Shorts out. (certain)
- Attention heat-map sellers and "nice picture" scorers are trained on photographs. No published proof on flat cartoon
  art. Do not install `pyiqa` (non-commercial licence).
- What is worth using is free and YouTube's own: upload our drawn picture; look at Studio's three suggested frames as a
  second opinion; one free previewer (CollabPals) once, to cross-check our shelf mock.

Our tool knows what no outside tool can: who is in every frame, where each head and hand is, what the camera was, what is
being said, which beat it is, what the plan wanted on the thumbnail, and the house rules.

## 2. THE HONEST SIZE OF THE LEVER

- In the Shorts swipe feed no thumbnail is shown. The video plays. Frame 0 is the "thumbnail" there. (strong)
- A Short's thumbnail is seen in search, on a channel's Shorts tab and Home tab, on hashtag pages and beside long
  videos on a computer (certain: measured on the website); on the phone's Home shelf (reported). Subscriptions, the TV,
  notifications and Google: not known.
- Most views of a Short come from the swipe feed. A thumbnail can be SEEN on perhaps 10 to 30 % of a Short's views
  (our guess, from one mixed data set: `02_THUMBNAIL_RESEARCH.md` part A5). That is not the share it CAUSES. Never quote
  it as a fact. For this channel the true share is in Studio: a Short, Analytics, "How viewers find your Shorts".
- Therefore: NEVER tell the owner a thumbnail will raise views. Say what it is for: the channel page looks like a big,
  cared-for channel; a searcher or a subscriber sees a clear promise. The opening (frame 0 to 2 s) stays the bigger lever.
- Never weaken frame 0 for the thumbnail's sake (no designed still placed at the start of the video).

## 3. WHAT THE TOOL READS AND WRITES

Reads:
- the final mp4 (every third frame is looked at; cuts are found from the picture);
- `--probe out/qa/<Comp>_probe.json`: every person's head, hands, turn, lids and mouth, the camera, and the kit texts on
  screen. Without it the tool finds people only by their drawn eyes: no names, no camera, weaker picks. It says so.
  A probe from another cut is caught: the tool checks that skin is where the probe says a face is.
- `src/data/<name>_words.json` (or `--timings <file>`): what is said when;
- THE PLAN'S OWN THUMBNAIL IDEAS: `docs/<video>/hook_lab.json` (its `thumbs`), and every run of capitals in the section
  Thumbnail of `docs/<video>/youtube.md` (or in its bold paragraph `**Thumbnail:**`). The pack's own pick comes first. These, and `--try-words`, are the only
  words the tool treats as ideas;
- `docs/<video>/question.json` (the guess the video starts from, the last line) and `docs/<video>/beats.md` (which
  beat asks, plants a clue, reveals, answers);
- words ALREADY ON THE CHANNEL: a note in that section such as "the first upload's is ... ("ONE / SPOT")", and `--used "A B|C D"`;
- the title: `--title`, else `docs/<video>/youtube.md`, else the hook lab.

Writes:
- `docs/<video>/thumb_lab.md`: the page (the lever, the moments with what happens in each, the plan's ideas and where
  each is shown, by-eye tests, the words with the rule each failed, how each reads on every surface, the builder's
  brief, what the numbers can and cannot say, the command that made it);
- `out/thumb/<video>/contact.jpg` (the mocks side by side), `grid.png` (the same as a channel Shorts tab, dark and
  light, at true size), `frames.jpg` (the raw frames, the thing that happens boxed), and per candidate a mock and a
  surface sheet;
- `out/thumb/<video>/cover.jpg` and `cover.json`: the cover frame and its spares (section 0b).

Nothing leaves the PC. It renders nothing, so it never needs the render lock.

## 4. THE SCORE, AND HOW THE PROPOSALS ARE CHOSEN

Each moment gets 0 to 100 from rows. The live weights are `WEIGHTS` at the top of `tools/thumb_lab.py`.

| Row | Points | Full points when | Loses points when |
|---|---|---|---|
| event | 20 | something HAPPENS: a hand at the face, another person's hand at the head, a thing in the air beside it, living fire all round it (75 % of the points) | a resting face with idle hands (almost none); a wide open mouth (a shock face gets none) |
| figure | 16 | the main head is big and whole, and it is the figure the viewer already knows (`--known`) | small, cut by the frame, covered, a stranger |
| eyes | 12 | open and on the viewer, and an eye pair is really seen in the picture; a three-quarter face whose eyes are ON the thing that happens counts 85 % | shut, turned away from both, hidden by a hand or a prop |
| ground | 10 | the head stands off its background (light and colour) | head and ground alike |
| story | 10 | the moment asks the question, or shows one of the plan's own thumbnail ideas | it is the answer beat (a thumbnail must not give the ending away) |
| one | 6 | one clear subject | several heads of like size |
| clean | 6 | nothing baked over the subject; no edge the mock had to fill in; no half face at the edge | a verse card or label over it; a filled-in edge; another head cut in half |
| surfaces | 6 | it survives every crop and still reads on the tiles that carry weight | too small after the crop |
| clutter | 5 | few edges, calm ground | busy picture |
| colour | 5 | some colour, enough light | grey or washed |
| held | 4 | the head keeps still around that moment | mid-move |

WHAT HAPPENS is found three ways: the probe's hands (a hand at the face, raised, holding); another person's hand at
the head; and a thing that moves beside the head against the picture (`tools/thumb/happen.py`: on three videos 22 of 23
such finds at strength 0.6 or more were real). The tool cannot NAME the thing. It says "a thing in the air".
FIRE counts too: flame-coloured ground that MOVES round the head, and only while the story speaks of fire. (Before, a calm man
inside the furnace was called "a resting face".) A lamplit wall is not fire. Sea and storm are not known to the tool.

THE CHOICE (`pick_six`). Fewer than six is better than twins or fillers.
- Each of the plan's ideas that passes the word rules gets a seat (three at most): the moment that shows it best.
- Then by score. Never: two moments within one second; the same person twice within 6 seconds; the same person doing
  the same kind of thing twice (a twin); a resting face of a person who already has a picture; more than two resting
  faces (one, beside three pictures where something happens); a frame with the video's own red ring, arrow or a big
  graphic; a picture of the ending while others remain; from the fourth on, a moment under 85 % of the best score.
- Two ideas never seat one person doing one thing twice: the second idea takes another moment that shows it, or none.
- A thing in the air beside one person twice is one idea, even when the tool saw the second one only weakly.
- A twin of a seat comes in only when it scores higher; it then takes the seat's words and the seat's frame goes.

What the score is: how READY a moment is as a thumbnail (something happens, readable, clear, honest, inside the house
rules), a way to find moments worth looking at. What it is not: a prediction of taps. Nobody has that: no published
experiment shows which picture feature gets a video tapped (`02_THUMBNAIL_RESEARCH.md` part B). "What happens above a
calm face" is our own choice (a second reader asked for it); it is not proven either.

## 5. BY-EYE TESTS (the tool cannot do these; do them on every candidate and on the final)

1. ONE SECOND: at phone size, would a stranger name the figure and say what is going on?
2. EYES: are they really on the viewer, or on the thing that happens?
3. FEELING: does the face fit the story? No shock face. No grin, smirk or teeth on a holy figure. On a small tile
   only a smile or surprise is read reliably; sorrow, fear and anger are not (a study on photographs). Do not count on
   a sad face to carry a small tile: let the pose, the hands or the object carry it.
4. BODY: both arms natural, no hand through a prop, nothing cutting through another thing, a held thing really held.
5. FORBIDDEN: no arrow, no red circle, no three-bar cross, no ring, disc or round glow centred on a holy head.
6. THE QUESTION: cover the words. Does the picture alone raise the video's question? Now cover the title: do the words
   ADD something the title does not say?
7. THE ENDING: does it give the answer away? Then it fails, however good it looks.
8. HONEST: does the video pay what the picture and words promise?
9. THE CHANNEL: does it look like ours, and not like a copy of the last thumbnail on the grid?
10. THE WORDS AND THE PICTURE: does THIS picture show THESE words? (The tool knows a moment where words are said. It
    cannot see that a gesture shows them.)

## 5b. THE ENGAGING THUMBNAIL: A CLEAR QUESTION AND A MADE PICTURE (the owner, 2026-12-31)

His words, on the Eucharist thumbnail, in the order he said them:
- "it needs to be a clearly understood question. ones that make people understand exactly what the video is about but
  possible leaving room for mystery with the question as well ... for example: Jesus said to eat his flesh?"
- "if its less effective in your opinion or if you want to incorporate anything else into these thumbnails make sure to do
  that as well. Your also free to incorporate images and whatever you like."
- "can we do one that is better like Christ said to eat his flesh? do you understand how to do an engaging thumbnail? ... do
  you always need to pick a scene from the video but you can create an image that is relevent to the video if it is curated
  to be for an engaging thubnail and is very fitting."

What happened, so it is not repeated. Round 1: JUST BREAD? over one man standing on an empty ground. He said the question was
not clear. Round 2: EAT HIS FLESH? over the same man. Every check passed, and he asked for one that is better. Round 3: the
full question over a picture made for it (a hand offers the bread, the man does not take it). He said yes at once. Round 4,
his own change: "the guy holding up his own piece of bread with uncertainty with the same title". That is the final. The
checks could not tell round 2 from rounds 3 and 4.

**THE WORDS: a stranger knows the subject from the words alone.**
1. Write the plainest question the video really asks. Use the story's own words where the text has them (John 6:52 is the
   crowd's own question). A teaser that hides the subject (JUST BREAD?, ONE HIDDEN WORD) is not enough any more.
2. Say WHO when it matters: JESUS SAID is what makes EAT MY FLESH? a question about the Bible and not a horror film.
3. Leave the answer out. The question says the subject; the video says whether He meant it.
4. Three words is still the aim and the tool's default. When the plain question needs more, use up to five or six, in THREE
   lines: the lead line small and white (who said it), then His or the story's words in two large yellow lines.
   `<Words3>` in `src/eucharist/EuchThumb.tsx` is the model: lead 130, the two key lines 188, top 250. The same five words in
   TWO lines came out 1.8 mm high on the phone's small tile and failed.
5. Check it with `--max-words 5` (section 9). The reading rows K7 and K8 still decide: a FAIL there means fewer words or
   another line break, never smaller letters.
6. The plainer name wins: JESUS, as the title has it, unless he asks for CHRIST.

**THE PICTURE: made for the tile, not cut from the video.**
A frame of the video was composed for a moving shot with captions. A thumbnail is one still that must work at 21 mm wide.
So the picture is DESIGNED. It need not be a scene. Two limits: it uses the video's own people, things and look, and it
promises only what the video pays.

Four things every picture has (the two Eucharist pictures he took have all four; the two refused ones had one):
1. A PERSON AND THE THING, PULLING AGAINST EACH OTHER. A man who holds his own piece UP beside his face and is not sure of
   it (his final pick). An offer and a man who holds back. A door closing on a hungry man. A figure who only stands there,
   with the thing small and low in his hand, has no pull, however well it is drawn.
2. A FACE THAT REACTS to the other thing. Eyes on the thing or on the viewer. Troubled, wary, wondering: never a shock face.
   Use a face with BOTH eyes open ('dismay' worked; 'doubtful' and 'skepticalSquint' half shut one eye, which read as a hurt
   eye at tile size).
3. ONE BRIGHT SPOT on the thing the question is about, on a dark, simple ground (a warm bloom behind the bread on dark blue).
   Never a ring or a round glow behind a holy head.
4. THE THING THE QUESTION IS ABOUT, large, in a hand that really holds it. A piece of bread the size of a thumbnail's
   thumbnail is not seen: the piece was drawn 3.7 times its video size.

How to build it:
- Start from the question, not from the video's frames. Ask: what two things, side by side, make a stranger ask it?
- `tools/thumb_lab.py` still watches the video first: it finds the people and the moments, and its page says what is weak.
  Its mocks are a start. They are never the plan.
- Take a hand that has already passed the hand reviewers (the giving hand of the video, `CloseHand`). For a hand held out
  from the edge, make it larger as one drawing (`Offer`). For the person's OWN raised hand, draw it on the rig's wrist through
  the rig's `extra`, with `noArm`, and shrink the rig's own hand (`Own` in `src/eucharist/EuchThumb.tsx`): the rig draws the
  arm and sleeve, the close hand draws the fingers over the thing. What failed: a raised open hand with bread stuck in front
  of it read as an oath; a hand at the mouth read as eating; the rig's own pinch read as a fist with bread behind it.
- The held thing sits BESIDE the face at cheek height, clear of the hair, and inside x 90 to 990.
- The head and the story thing sit between the words and y 1320 (the phone tile writes the title below that). The legs and
  the floor go dark from y 1420 down.
- A holy figure is still never under a big word and never cropped to a body part (section 10). So Christ was not drawn, and
  the offering hand has a plain sleeve. Say so to the owner in one line: he may ask for Him, calm and whole.
- A real photo or page may be used when it is the subject (his word). It needs clear rights and his yes to the download,
  like every picture from outside.

Then show two or three FINISHED options at 2160 x 3840, side by side, with the pick and one reason. Before sending, ask of
your own pick: would I stop on this? If the honest answer is "it is correct", it is not done.

## 6. THE WORDS

THE TOOL DOES NOT WRITE WORDS, and it does not cut them out of the narration. Scraps of narration made bad
thumbnails (NOT MISS, HIS FACE, THEY TOLD HIM). No words is better than weak words.

Where the words on a mock come from, in this order:
- GIVEN: `--try-words "A B|C D E"`. Your own ideas. Each is checked, and lent to the best moments even when the tool
  cannot see the moment that shows it.
- PLAN: the plan's own ideas (section 3). An idea goes to the moment that SHOWS it: the words are said there (within
  1.3 seconds counts in full, within 2.5 seconds or in the same beat 85 %), or shown on screen there, or the plan's
  own picture description fits the moment.
- BORROWED: the plan's PICK is lent once, to the better of the top two moments that has no words of its own, and
  marked "borrowed". Use it only if the picture shows it (by-eye test 10).
- SCREEN: words the video itself puts on screen at that moment (a label, a key word), only when they open a question.
- else NO WORDS. The page says so and says why.
- SAID: clauses of the narration are listed on the page as raw material for a person. They are never drawn.

The rules (the tool checks them on every source):
- 3 words at most is the aim. Up to five or six when the owner asks for the full question, in three lines (section 5b).
  A thumbnail with no words is allowed, but he now wants the question on it.
- At least one word the TITLE does not have. Words that only repeat the title fail.
- No bait word.
- NOT THE ANSWER: words that hold half or more of the answer's key words fail (ONLY THE ROPES? when the answer is
  "the ropes"). Words that only share a number word pass (ONE SPOT, when the answer is "one spot bare: his forehead").
- NOT THE OUTCOME: an outcome word (alive, survived, saved, died, fell ...) with no question mark fails when the
  video confirms it: it is the guess in `question.json`, or it is said in the last fifth of the video. From the
  machine's own sources it always fails. (WALKED OUT ALIVE fails. SOLDIERS DIED is only marked: check it by eye.)
- NOT THE OUTCOME, part two: who WINS always fails, and so does an outcome word with the name of the person the story is about
  (GOLIATH FELL, DAVID WINS, THEY SURVIVED). With a question mark it passes.
- The answer rule matches WORDS, not meaning. Give the answer in every wording a person would use, split by a semicolon:
  `--answer "his forehead; between his eyes"`. Then BETWEEN HIS EYES fails too. GIANT DEAD is still only marked: ask yourself, do
  these words tell the ending? (by eye)
- A second upload of one story: words that are already on the channel's other thumbnail FAIL (section 3 says where the tool reads
  them). The PICTURE of the old thumbnail the tool does not know: do not draw it again. (by eye)
- Plain words a child knows. No Greek, no church word. (by eye)
- As strong as the evidence: a question mark when the claim is only likely. (by eye)
- White lead word, big yellow key word (`#FFD93B`), thick black outline, at the top. Never yellow over a yellow or gold
  wall. Never on a face. Never under the head. Never sitting on the hat.

To try your own: `python tools/thumb_lab.py --try-words "A B|C D E" --name <video>` (the rules only), or add
`--try-words` to the watching run (the rules, and a mock).

## 7. THE SURFACES, AND THE LAYOUT

`python tools/thumb_lab.py --surfaces` prints the live table: each surface, its tile size, its shape, what is cut from a
9:16 picture, what the interface draws over it, and how much weight it carries. Sources and confidence words are in
`tools/thumb/surfaces.py` and in the research report, part A.

Fixed points:
- YouTube's own size rule for a Short's thumbnail: 2160 x 3840 recommended, shape 9:16, at least 640 px high, JPG or PNG,
  up to 50 MB (help page, read 2026-12-24, certain). So the still is rendered at double size.
- THE CUT (measured on YouTube's website, 2026-12-24, certain): almost every tile shows a CENTRED crop shaped 2 wide by
  3 high. It cuts 7.8 % off the top and 7.8 % off the bottom of a 9:16 picture (on 1080 x 1920: y 150 to 1770 is left).
  The big one-column search card on the phone website shows only y 266 to 1654.
- WHAT IS DRAWN OVER IT: on the phone search tile the title is written from y 1320 of the picture down, the views
  under it, a menu button at the top right (x 929 to 972, y 215 to 344), a dark fade over the bottom 30 %. Computer
  tiles have nothing on the picture.
- The phone numbers are the mobile WEBSITE. The phone app and the TV could not be measured: the app's channel tab
  (three across) is our guess and is marked so; the TV is not drawn at all.
- The tool measures reading as a visual angle: the tile's real size in millimetres and the viewing distance (phone
  33 cm, measured in four studies) give degrees for the head and for the capital letters. Words: under 0.27 degrees
  cannot be read without stopping; under 0.33 not at a glance (a standard for glance reading); from 0.40 comfortable.
  The face levels (head width 0.8 and 1.2 degrees) are our guess: the sources disagree.

HEAD AND WORDS ARE WORKED OUT TOGETHER (`tools/thumb/layout.py`; the mock, the brief and the check all read it, so
they cannot disagree). Between the top cut (y 266) and the title (y 1320) there must be room for the words, a gap,
the hat or hair, the head, and the hand that carries the story. So the head's size depends on what is on the head:

| Head | Words | Head, share of the width | Head's centre | Words |
|---|---|---|---|---|
| bare head | two lines | 50 % | y 1095 | y 278 to 650, capitals 121 and 168 px |
| bare head, a hand at the lips | two lines | 50 % | y 1036 | y 278 to 604 |
| a helmet with a spike (its top 2.4 half-widths up) | two lines | 39 % | y 1151 | y 278 to 615 |
| a tall cap and a hand at the lips | two lines | 37 % | y 1113 | y 278 to 618 |
| any | none | 56 % | y 843 to 1027 | none |

- Never work it out by hand, and never move one thing alone. `python tools/thumb_lab.py --layout "WORDS" --up <n>
  [--points "dx,dy"]` gives the head and the `<ThumbText .../>` line together. The brief on the page prints the exact
  command for its candidate. `--up` = how far the top of the hair or hat is above the head's centre, in head
  half-widths (bare head 1.5). `--points` = what must stay above the title, from the head's centre, in half-widths.
- The order of wishes: no FAIL of the check; the hand that carries the story above the title; the words below every
  tile's top cut and readable at a glance on every tile (capitals 109 px or more: font 156); then the biggest head
  (50 % at most with words, 56 % with none; under 37 % the face is not read at a glance on the smallest tile).
- A BIGGER HEAD under a tall hat: `--from-tile` lets the words start at y 223. The head grows about 4 points. The
  phone website's big search card (about 5 % of the views, our guess) then cuts the top of the first line. The brief
  names both. It is the owner's choice; the mock shows the careful one.
- THE TOP OF A HAT is measured in the picture (`faces.crown_top`), not guessed from its name: a table had a Santa cap
  24 px too low and did not know a helmet at all. A spike or a knob of the hat's own colour on its top is measured
  too; lettering that stands on a hat is not. The measure starts at the face the PICTURE shows (a bowed head is not
  where the probe has it: behind the bowed father the wall was taken for a hat). ONE HAT, ONE HEIGHT: every frame of
  a person gets the height that most of that person's frames agree on (`faces.typical_room`). One frame alone is
  wrong too often: the video's own headline lay over Goliath's helmet and hid its spike; a tree stood behind David's
  hair. ANOTHER person's head or hat under the words is marked on the page ("the builder moves that person"). The
  plan leaves 26 px between the words and the hat
  (a thin spike is read about 14 px too low: on the Goliath mocks the gap was 11 to 13 px, so look).

## 8. BUILDING THE FINAL FROM THE BRIEF

The page gives, for each candidate: the second, who is in it, what happens, the layout (head share, centre, top of the
hat), the `<ThumbText .../>` line, the camera in the video and a ready `frameExact(...)` line, what to leave out, the
check command, and a reverence note when the figure is holy.

- New composition `src/<video>/<Video>Thumb.tsx`; add its `<Composition>` line to `src/Root.tsx`. Model: `src/nicholas/NicholasThumb.tsx`.
  (A proof or a trial can live outside `Root.tsx` with its own entry file: `src/sheets/toptier/thumb/`.)
- Draw the SAME people with the SAME looks and the pose of that second, through the same style wrapper as the video.
  Give every figure `life={{blink: 0}}` so the still is not caught in a blink.
- COPY THE TWO LINES. `frameExact(0, [x, y, z], H, faceY, yaw, elev, fov, screenX)` aims at a point of the figure
  and already holds the offset between that point and the head's centre in this pose (a leaning or kneeling figure
  carries its head away from it). `<ThumbText lead=".." keyWord=".." leadSize={..} keySize={..} top={..} />` holds the
  sizes that read on every tile. If you change the pose, the head size or the words, run `--layout` again.
- `ThumbFrame`, `ThumbVignette` (centre it on the head's y) from `src/components/ThumbKit.tsx`.
- A dark, simple ground. Light only the face and the key prop. Leave out captions, labels and verse cards.
- A final is NEVER a blown-up frame of the video: frames carry captions, are 1080 px wide, and were not composed for it.
- Still: take the render lock, then `npx remotion still <Comp> docs/<video>/<video>_thumbnail.png --scale=2 --gl=angle`.
  One bundling tool at a time on this PC. A finished thumbnail is never overwritten: the brief names a new file.
- Then `--check` (section 9) and the by-eye tests again on the still.

PROVEN ONCE (2026-12-24, Nicholas, Santa at 3.5 s; `src/sheets/toptier/thumb/ThumbProof.tsx`): a still drawn from
the brief's two lines, nothing tuned, passes the check with no FAIL and one WARN (a busy picture), and lands where
the brief said: head 39 % wide as predicted, 28 px between words and hat (26 planned), no hand under the title.
The FIRST try also passed the check and still had the hat on the words and a fist under the title. The eye found
it; three causes were in the brief; the check was taught the first. So a PASS is not the end. Look at the still.

## 9. THE CHECK, AND THE UPLOAD

`PYTHONUTF8=1 python tools/thumb_lab.py --check <png> --name <video>` prints one row per test and PASS or FAIL (exit code
0 or 1; 2 = the file is missing or the call is wrong). With `--name` it leaves `docs/<video>/thumb_check.json` (the
verdict, every row, the picture's sha1). `--no-write` for trial pictures. `--words "A B"` when the words are not in
the upload pack. `--sheet out.png` draws the picture on every surface.

| Row | What it tests | Level |
|---|---|---|
| K0 | size and shape (YouTube's rule) | FAIL; under 2160 x 3840 a WARN |
| K1 | 3 words at most (`--max-words N`, 3 to 6, when the owner asked for a full question) | FAIL |
| K2 | the words against the title, the answer, the outcome, bait | FAIL |
| K4 | the face: under 20 % of the width fails, under 30 % warns | FAIL or WARN |
| K5 | words over the face (FAIL); words sitting on the top of the hair or hat, under 12 px apart (WARN) | FAIL or WARN |
| K6a | face and words inside YouTube's safe middle | WARN |
| K6 | per surface: the head or the words cut by the crop, or under the title | FAIL on a tile that carries weight, else WARN |
| K6h | a hand (found by skin colour and its ink outline) more than a third under a title | WARN only: the finder can be wrong |
| K6k | a thing you NAMED with `--keep "the gift:300,1380,160,200"` cut or covered | FAIL on a tile that carries weight |
| K7, K8 | does the face read, do the words read, on each surface | FAIL or WARN |
| K9 | light; the face against its ground | FAIL or WARN |
| K10 | clutter | WARN |
| K11 | thin pure-red strokes: a ring or an arrow? | WARN |
| K12 | a THREE-BAR CROSS drawn in the picture | FAIL |

- `--keep "name:x,y,w,h"` (px of a 1080 x 1920 picture): use it when something carries the story (the hand at the
  hair, the stone, the gift). The check cannot know what matters unless you say so.
- K12 found a wrong cross? `--accept "K12=the reason in a sentence"` turns it into a recorded WARN. Only K12 can be
  accepted. Seven finished thumbnails of ours have a three-bar cross (three of the manger, four of the one-letter
  video): they fail now, as the channel's rule since 2026-12-05 says they should.
- STALE: `python tools/thumb_lab.py --fresh <video>` exits 0 only when the check on file is for the picture on disk
  (same sha1) and it passed. `python tools/qa_package.py docs/<video>/youtube.md` has the row K2 for it: a FAIL when
  the fresh check failed; a WARN when the pack names a thumbnail that was never checked, when the picture changed
  after the check, or when the checked words are not among the pack's own.
- A FAIL on a surface that carries real weight is a FAIL; on a minor surface it is a WARN. Then the BY EYE list.

`--plant <png> <kind> <out.png>` makes a planted bad copy (`--plant list` names the nine kinds). Seven must FAIL
(six words, words on the face, a small face, low words, dim, a three-bar cross, the head under the title); two must
WARN (a hand under the title, the words on the hat). Use it to prove the check after any change to it.

Upload (free, YouTube's own): Studio on a computer: Content, Shorts, edit, Thumbnail, Upload file, Save. Also the Studio
phone app (the pencil on the Short). If the button is missing on the channel, or nothing has been drawn: the COVER FRAME the page
names, chosen in the YouTube app (section 0b; weaker: it is a raw frame). YouTube's A/B test does not take Shorts.

## 10. REVERENCE (wins over every score)

- Christ, the Theotokos, the saints and angels: calm faces; never bait words beside them; never a shock face.
- No ring, disc or round glow centred on a holy head. Light is broad, from behind the whole figure.
- No three-bar cross and no cross mark on any thumbnail (the check fails a three-bar cross it finds: K12).
- A holy figure is never the "before" of a joke, never cropped to a body part, never under a big word.
- Never an AI generator for a holy figure, or for any of our characters.

## 11. COMMANDS

```
PYTHONUTF8=1 python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json
        [--known <ids or "#robe colour">] [--timings <words.json>] [--title "..."] [--answer "..."] [--try-words "A B|C D"]
        [--used "A B|C D"] [--top 6] [--out <folder>] [--no-md]
the same command with --cover        only the cover frame: cover.jpg and cover.json
PYTHONUTF8=1 python tools/thumb_lab.py --check <png> --name <video> [--words "A B"] [--max-words 5] [--keep "name:x,y,w,h"]
        [--accept "K12=why"] [--no-write] [--sheet <out.png>]
PYTHONUTF8=1 python tools/thumb_lab.py --fresh <video>
PYTHONUTF8=1 python tools/thumb_lab.py --layout "WORDS" [--up 1.5] [--points "dx,dy|dx,dy"] [--from-tile] [--name <video>]
PYTHONUTF8=1 python tools/thumb_lab.py --try-words "A B|C D E" --name <video>
PYTHONUTF8=1 python tools/thumb_lab.py --plant <png> <kind> <out.png>
PYTHONUTF8=1 python tools/thumb_lab.py --surfaces
PYTHONUTF8=1 python tools/thumb_lab.py --calibrate-faces <mp4> <probe> [<mp4> <probe> ...]
PYTHONUTF8=1 python tools/thumb_lab.py --self-test
PYTHONUTF8=1 python tools/thumb/breaks.py
python tools/qa_package.py docs/<video>/youtube.md
```

After ANY edit to `tools/thumb_lab.py` or `tools/thumb/`: `--self-test` must pass, the real Nicholas thumbnail must
still PASS `--check`, and every planted fault must still be caught.

`tools/thumb/breaks.py` is the test of the self-test. It breaks the tool on purpose, in memory, one rule at a time,
and says which check notices. Run it after a change to a RULE (it takes minutes; it is not part of `--self-test`).
Its last line must say 0 missed and 0 stale. A break that is STALE no longer cuts anything: the code it broke has
changed, so write the break again. A new rule gets a new break.

## 12. WHAT TO TELL THE OWNER (plain words)

- "Here are four moments from your video. Two have your own words, two have none. I would pick number N because ..."
- "This picture is seen on your channel page and in search. In the Shorts feed people see the video itself, not this."
- "After you pick, I draw it fresh and sharp. It is never a stretched frame."
- "The head is 37 % wide because of the tall hat. I can make it 41 % if the first word may be cut on one small page."
- Never: "this will get more views". Never a number of taps.

## 13. HONEST LIMITS

- The score finds moments worth a look. It cannot know which picture people will tap. No study we found predicts taps
  on flat cartoon art, and YouTube gives no test for a Short's thumbnail.
- Most of a Short's views come from the swipe feed, where no thumbnail is shown.
- WHAT HAPPENS: the tool sees that a thing moves beside a head. It cannot name it, and it misses a thing beside the
  head while the camera travels, and a falling body. Its limits were set on the same three videos they were tested on.
- THE WORDS: the tool knows where words are SAID, and it reads the plan's picture description. It cannot see that a
  picture shows them. Inside one beat it cannot tell which frame is the one. A borrowed pick is a guess: by-eye test 10.
- THE THREE-BAR CROSS finder needs a plainly drawn cross about 60 px tall or more. It may lean up to about 16 degrees (23 of 27
  drawn leaning crosses were found in one trial, 20 of 27 in a second; 50 real pictures gave no false one). So LOOK for one yourself. One that is shaded, textured, blurred or half
  covered is missed. A ring or disc behind a head is NOT looked for.
- HANDS are found by skin colour and an ink outline. A face-coloured prop can be taken for one; a gloved hand is
  missed. So a hand under the title is only a WARN. Name what matters with `--keep`.
- THE TOP OF A HAT is followed as one colour. A hat of two colours is measured to the end of the first; a hat the
  colour of the wall behind it is not measured (the table's guess is used); long hair and a mantle are not measured.
  A spike or knob is followed only when it has the hat's own colour and stands on its top. Nothing is measured on a
  head whose face the picture does not show (shut eyes, a turned head): that frame takes the height the person's
  other frames agree on, or the table's guess. When a probe does not name the headwear, a person who wears a hat in
  one shot only gets the height of the MOST frames: look at that mock, and the check warns (K5) when the final's
  words sit on the hat.
- The face finder sees our drawn eyes. It misses about 1 clear close face in 6, and shut, covered or turned faces.
  It reads a head 5 to 8 % wider than the probe does: the brief says what the check will call it.
- The probe's lid and mouth numbers do not always match the drawn face. The eyes are checked in the picture; the
  feeling is not: judge it by eye.
- The lettering finder knows the house style only (white or yellow with a black outline). Other lettering is not seen.
  It counts letters and words; it does not READ them (a reader such as `rapidocr` is not installed).
- The surfaces were measured on YouTube's website (2026-12-24). The phone APP and the TV cannot be measured from this
  PC: the app's three-across channel tab is our guess, the TV is not drawn. The weights that decide FAIL against WARN
  between surfaces, the computer's viewing distance (60 cm) and the face levels are our own guess.
- THE COVER FRAME pick was tried on five videos; its rules were set on three of them and repaired on the other two. It is a frame
  worth stopping at, not the best one in any proven sense. Its cross check has the same limits as the finder above. The app may show the frame a little to either side of the second the page names.
- The mocks are rough: a reframed frame with baked lettering painted out, and blurred fill where the frame ends.
  They show the moment, not the final quality.
- The check cannot see a wrong hand, a wrong feeling or a ring behind a head. That is what section 5 is for.
