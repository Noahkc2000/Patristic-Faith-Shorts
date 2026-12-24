# TASK 5 OF 5: WORLDS. RESEARCH REPORT (final)

Written 24 December 2026 by session `worlds`. Plain words on purpose.
Every claim has ONE confidence word: certain, strong, debated, weak, our guess.
Where a source list is long, this page names the file and the numbered finding that holds the link.

Only six of our videos have ever been measured on YouTube. Nothing here is proven to hold viewers.
Read every picture finding as a direction, not a law.

## 1. The short version

1. Any time period now has an ERA CARD: 18 cards, 1,864 fact lines, 1,004 named real things, 239 "never draw" lines. All 18 pass the check. (certain: the tool counted them)
2. Six periods are new to this project: Byzantium, the medieval West, the Reformation, the 1700s and 1800s, the 1900s, today. Our notes used to stop at the year 500. (certain)
3. The cards disagree with our older notes in 25 places. Most are small. Four change how a NEW video would look. (section 2.5)
4. A reference board of real museum objects can be made for any thing in about a minute. It is NOT safe unseen: six of seven proof boards held a wrong tile. Four causes were fixed tonight. (certain)
5. In the four newest videos the camera hardly travels, people always face the lens flat, and the light has no shape. These are measured, not felt. (strong)
6. The research says where realism matters most: things that float, feet that slide sideways, a thrown thing that leaves the hand one frame late, things that should touch and do not. Light direction matters far less than we thought. (strong, from tests on other people's pictures)
7. Three picture upgrades were designed and NOT built. They are parked with their draft code. (certain)

## 2. Any time period: the era cards

### 2.1 What a card is

One file per period in `src/lore/eras/`. Sixteen fixed parts: dress, hair, footwear, buildings, furniture, light, writing, weapons, transport, food, money, nature, worship, NEVER DRAW, DEBATED OR UNKNOWN, RESTS ON.
Every fact line starts with a letter: A (a dated real object or a text of that time shows it), B (likely, from good secondary sources), C (our guess, said so).
Every fact line names the numbered real things it rests on. A card with fewer than 12 real things, fewer than 8 traps, or a line that rests on nothing FAILS the check.
Films, stock art, AI pictures and later paintings of an earlier time are never evidence.

### 2.2 The eighteen cards

| Card | Years | Lines | Cited | A / B / C | Real things | Traps |
|---|---|---|---|---|---|---|
| patriarchs | 2000 to 1550 BC | 80 | 79 % | 54 / 13 / 7 | 29 | 12 |
| egypt_new_kingdom | 1550 to 1070 BC | 78 | 72 % | 45 / 26 / 3 | 38 | 12 |
| wilderness | 1450 to 1200 BC | 82 | 79 % | 58 / 9 / 11 | 36 | 12 |
| judges_early_kings | 1200 to 930 BC | 82 | 93 % | 50 / 16 / 6 | 46 | 12 |
| assyria | 930 to 609 BC | 71 | 97 % | 42 / 15 / 2 | 44 | 12 |
| babylon | 626 to 539 BC | 94 | 91 % | 55 / 23 / 2 | 27 | 13 |
| persia | 539 to 332 BC | 85 | 91 % | 56 / 13 / 2 | 38 | 13 |
| greek_maccabees | 332 to 63 BC | 128 | 95 % | 99 / 20 / 6 | 38 | 13 |
| roman_judea | 63 BC to AD 135 | 80 | 100 % | 55 / 7 / 0 | 30 | 10 |
| apostles_world | AD 30 to 100 | 106 | 97 % | 79 / 15 / 3 | 49 | 12 |
| early_church | AD 100 to 312 | 86 | 94 % | 65 / 9 / 4 | 34 | 13 |
| constantine_fathers | AD 312 to 500 | 100 | 94 % | 65 / 21 / 7 | 49 | 12 |
| byzantium | AD 500 to 1453 | 151 | 95 % | 78 / 64 / 8 | 99 | 18 |
| medieval_west | AD 500 to 1500 | 153 | 99 % | 106 / 45 / 2 | 95 | 17 |
| reformation | AD 1500 to 1700 | 127 | 98 % | 78 / 46 / 3 | 103 | 14 |
| c18_c19 | AD 1700 to 1900 | 139 | 100 % | 72 / 67 / 0 | 130 | 16 |
| c20 | AD 1900 to 2000 | 138 | 100 % | 133 / 5 / 0 | 76 | 16 |
| today | AD 2000 to 2026 | 84 | 100 % | 74 / 10 / 0 | 43 | 12 |

"Cited" is the share of fact lines that name a real thing. The rest point at our own older notes in `src/lore`, which the format allows.
The links of every real thing are in each card's RESTS ON part. `python tools/era_card.py rests <id>` prints them.

### 2.3 How the cards were made, and how far to trust them

Each card was written by a helper that read museum records, museum pages and texts of the time, then made boards of real objects with `tools/ref_board.py` and looked at them.
I read two cards line by line (Byzantium, the Reformation) and the reports of all of them. I did not check every line of every card. (certain)

Weak spots, said by the helpers themselves:
- Encyclopedia pages carry part of the weight: 29 of 99 sources for Byzantium, 16 of 49 for the fourth century, about a third of the sources for the judges and for Assyria, 12 of 95 for the medieval West. Lines marked A that rest only on such a page are really B. (strong)
- Museum sites refused robots at times (the British Museum always; the Met when many requests ran at once). Those rows rest on the museum's record, not on the opened page.
- Seven Babylon rows rest on one book, Koldewey's dig report of 1914.
- The Beni Hasan painting (the best picture of people like the patriarchs) was read through a study and a museum copy. Nobody here looked at the painting itself.
- Wikimedia Commons limited our requests for the last two hours. The `today` card has no boards. Several `c20` boards have two or three objects.

### 2.4 What each card says we would most likely draw wrong

| Period | Most likely wrong | Draw this |
|---|---|---|
| Patriarchs | men in ankle robes; camel trains; one lamp shape | men's robes to the KNEE, women's to the ankle; donkeys; the early lamp has four pinched corners |
| Egypt | barefoot workers in pyramids' shadow; clean wide pleats early | mud bricks about 19 by 10 cm, never pyramids; six thin spokes, two men side by side in a chariot |
| Wilderness | a gold tent; the Ark bare on the march | brown skins outside, gold only inside; the Ark wrapped in blue cloth; court cloth 2.25 m high |
| Judges and kings | a pebble in David's sling; ring mail; marble columns for Samson | sling balls 5 to 6 cm that fill the palm; scale armour; two cedar posts about 2 m apart |
| Assyria | every soldier in scale armour; iron helmets early | heavy troops only; bronze helmets in the 800s BC, iron from the late 700s |
| Babylon | lions on the Ishtar Gate; a round cap on the king; coins | bulls and dragons on the gate, lions on the street walls; a tall pointed cap; no coins |
| Persia | one costume for all; Daniel young in the den | several peoples' dress; Daniel is an old man by then |
| Greek period | Herod's Temple; a gold spiked crown; Roman soldiers | a white cloth band for a king; no Romans before 63 BC; folded open lamps in Judean homes |
| Roman Judea | plate-armoured legions in the Gospels; everyone in beige | auxiliaries in mail; coloured wool; chalk stone cups |
| Apostles | togas on every man; Paul with a feather pen and a bound book | cloak and tunic; reed pen and roll; ships with two side rudders |
| Early Church | crosses everywhere; secret weekly worship in catacombs | fish, anchor, shepherd; a young beardless Good Shepherd; trials in the public square |
| Fourth century | bishops in later vestments or a mitre; first-century soldiers | ridge helmet, long sleeves, trousers; monks with a small hood, elbow sleeves, a goatskin, bare feet |
| Byzantium | mitres; a tall icon wall in Hagia Sophia; onion domes; everyone in gold | bare-headed bishops; a low screen; a low round dome; plain belted tunics |
| Medieval West | every monk in brown; plate armour in 1066; cone hats on every lady | black, off-white or grey by order; mail and a nose-bar helmet; cone hats only at court, 1440s to 1480s |
| Reformation | Luther in a black gown in 1517; buckles on Pilgrim hats; one man at the press | a friar's habit and shaved crown; plain hat bands; two men, two ink balls, a pull bar |
| 1700s and 1800s | a white ring collar on Wesley; one white wig for all; gas lamps too early | two white bands; no wigs after the 1790s; street gas from 1807 |
| 1900s | (see the card) | (see the card) |
| Today | (see the card) | (see the card) |

Confidence for this table: strong where the card line is A, debated where the card says so. The cards hold the detail.

### 2.5 Where the cards disagree with our older notes

25 places. The full table, with what I decided for each, is in `05_HANDOVER.md` under RULES THAT LOSE.
The four that change how a NEW video would look:

1. Bishops before about AD 400. Our notes give fourth-century bishops the white band with crosses. It is first written about around 400 and first pictured in the 400s. It is not proven for Nicaea in 325. Source: the encyclopedia page for the omophorion, and a letter of 428 in which the bishop of Rome scolds bishops for special clothes. (debated: the sources are thin both ways)
2. The king of Babylon. Notes: a rounded tall cap. The stone of Nabonidus shows a tall POINTED cap and a long staff. https://artsandculture.google.com/asset/stela-of-nabonidus/-AEcCIf0_dXhTg (strong; it is a later king than Nebuchadnezzar)
3. Desert monks. Notes: a sleeveless tunic and a sheepskin. John Cassian, who lived among them, gives sleeves to about the elbow, a goatskin and usually no shoes. https://www.newadvent.org/fathers/350701.htm (strong; a text of the time)
4. Lamps in Judean homes under the Maccabees. Notes: closed moulded lamps. Finds show Judeans went back to simple folded open lamps. (strong)

### 2.6 What was looked for and not found

- A picture of a Judean man or woman of the Maccabean years. A tentmaker's shop. A period tent of the wilderness. A New Kingdom boat. Chariot wheel sizes.
- Clear pictures of Babylonian women, children or soldiers, and of a Persian queen. Those lines are our choice and say so.
- What a monk's habit was made of, part by part, with dates. Clothes of the poor in Byzantium after about 700.
- What Ambrose, Patrick, Seraphim of Sarov, Jonathan Edwards, John Newton, Spurgeon and Moody wore, from a dated picture.
- Stories before Abraham (Eden, Noah, Babel) have no card. No dated object exists. `find` says so and points at `src/lore/05_old_testament_eras.md`.
- "Joseph in Egypt" falls between two cards. The lookup sends it to New Kingdom Egypt for the look of Egypt; the true date is earlier and debated.

## 3. Reference boards of real objects

### 3.1 The proof

Seven things were tried. The full account is `05_boards_proof.md`. Every sheet was opened and looked at by a helper.

| Board | Objects | Real size the museums give | Wrong tiles |
|---|---|---|---|
| Herodian oil lamp | 12 | first run: length 7 to 11.2 cm, middle 9.5 cm | last run: no true Herodian lamp at all (the Met had refused) |
| Babylonian cylinder seal | 11 | height 0.9 to 3.9 cm, middle 2.35 cm | 2 far too old |
| Roman helmet | 12 | none for helmets | 6 were coins and busts |
| Byzantine censer | 12 | height 8.2 to 40 cm with chains; across 7.2 to 13.2 cm, middle 12 cm | none wrong, many repeats |
| Printing press, 1500s | 10 | none | 1 olive oil press, 3 modern photos; 3 real pictures |
| Reliquary, 1100 to 1300 (new) | 12 | height 8.7 to 51 cm, middle 15 cm; width middle 9 cm | 1 Buddhist, 1 too late, 5 are only parts |
| Pocket watch, 1700 to 1800 (new) | 11 | across 3.5 to 5.4 cm, middle 4.8 cm | 3 not watches, 1 too late |

What this teaches (certain): a board gives true sizes and true shapes fast, and it also lets wrong things in. A person must look at the sheet and cross tiles out before a size is quoted.
Three objects we had drawn from memory in older videos were wrong by a third or more (noted in `19b_PROPS_BUILD.md`). The boards are the cure for that, used with eyes open.

### 3.2 Faults the proof found, and what was done

| Fault | Done tonight |
|---|---|
| A museum that refused us was printed as "0 records" | fixed: it now prints DID NOT ANSWER, on screen and in board.md |
| The spare Met address is dead (410) | fixed: it is no longer asked |
| Any two of three words matched, so a "Roman bronze" coin sat on a helmet board | fixed: the thing's own name (the last word) is needed; `--loose` turns this off |
| With `--era`, only the years were used: a Chinese censer sat on a Byzantine board | fixed: the era's own lands first; far lands last, a quarter at most, marked (OTHER PLACE?) |
| Dates in words ("3rd to early 4th century") were not read for Commons | fixed |
| The day of the PHOTO was shown as the object's date | fixed: it is left empty |
| board.md did not say how the board was made | fixed: a "Made with" line |
| A refusal (403) is not tried again | left on purpose: wait and run later; never get round a block |
| The same object from two services is shown twice | not fixed |
| Long titles are cut on the sheet | not fixed; the full title is in board.md |
| The size line mixes right and wrong tiles | cannot be fixed by the tool: cross out first |

After the fixes, three boards were made with a period card (02:02 to 02:04):
- `censer --era byzantium`: 8 objects, 7 of them Met censers of the 500s to 1300s; the Chinese censer is gone; one German engraving of 1470 is a weak tile. Height middle 18.1 cm with chains, across middle 11.2 cm.
- `printing press --era reformation`: ONE object (a Met print of about 1600). Commons, which holds the best pictures, did not answer, and the tool said so.
- `Roman helmet --era roman_judea`: ONE object; the coins and busts are gone. A thin honest board.

Two of these three boards are too thin to draw from. That is a true limit of tonight, not a success. (certain)

### 3.3 One outside fact worth keeping

The Met's search address `.../public/collection/v1/search` was retired on 2026-10-01. `.../v1.1/search` answers. (certain: both were tried)

## 4. The picture: what our own videos show

### 4.1 Five faults seen in full-size frames

From Nicholas v5, the furnace v4, Goliath (newest) and Cana v5:

1. Light has no shape. Rooms are evenly bright. A lamp is a glow, not a pool with an edge.
2. People cast only two blurred ovals. Nobody's shadow has the shape of a person or falls across a wall.
3. Far backgrounds are one flat plane of one tone.
4. Many frames sit in the middle values: no true dark, no true light.
5. The height of the tall frame is not used. The top third is often empty sky or plain wall.

Confidence: strong for our own frames (seen, and partly measured below). Whether fixing them holds viewers: not known.

### 4.2 The camera, measured

Full table: `05_camera_numbers.md`. Counts are exact; heights and travel are good; shot sizes are fair (the limits between sizes were set by us).

| | Nicholas v5 | Furnace v4 | Goliath | Cana v5 |
|---|---|---|---|---|
| Shots, mean length | 29, 1.58 s | 22, 2.17 s | 25, 2.00 s | 18, 2.71 s |
| Camera height, middle shot | 1.34 m | 1.40 m | 1.50 m | 1.50 m |
| Body front-on to the lens | 82 % | 89 % | 90 % | 100 % |
| Push in, share of shots | 45 % | 68 % | 36 % | 72 % |
| Shots that travel under half a metre | 72 % | 67 % | 50 % | 92 % |
| Same move twice in a row, share of cuts | 25 % | 57 % | 29 % | 53 % |

The same in all four (strong):
1. A small push in is the commonest move: 50 of 94 shots.
2. The body faces the lens flat or shows a flat back: 70 of 79 shots with a person. No standing person is ever turned part way.
3. The camera hardly travels: 58 of 86 shots with a 3D camera move less than half a metre. Nothing near slides past anything far, so the place looks flat.
4. The camera stays near eye level and nearly level. One shot in all four looks up more than 10 degrees.
5. The same move comes twice in a row at 35 of 90 cuts; 29 of those are push after push.

A fault in our own tool was found on the way: `tools/shots_from_probe.ts` misses cuts (it gave 28, 20 and 11 shots for videos that have 29, 22 and 18, and stops on Goliath). The camera checks that run on its table see fewer shots than there are. NOT fixed tonight. (certain)

### 4.3 A measure for flat frames

`python tools/qa_values.py <video.mp4> --tall` (notes: `05_measure_notes.md`). It marks a frame when one tone fills 34 % or more of the picture, when the gap between dark and light is under 90, when there are fewer than three value groups, and so on. The caption band is left out.

| | Mean share of the biggest tone | Frames with a mark | Mean dark-to-light gap |
|---|---|---|---|
| Nicholas v5 | 31 % | 58 % | 124 |
| Furnace v4 | 20 % | 31 % | 160 |
| Goliath | 23 % | 71 % | 126 |
| Cana v5 | 32 % | 70 % | 135 |

Read it as "look here". The limits were set on these same four videos, so it cannot judge them fairly, and it gave one false alarm (the furnace at 9.0 s). (strong for the numbers; weak as a judge)
A correction to my own earlier note: the furnace frame at 26.0 s is the king on his throne, not the fire. The true fire frames (0 to 7.5 s, 43.5 to 46.5 s) pass.

## 5. The picture: what is new from outside

64 findings with their links are in `05_picture_research_notes.md`. The numbers in brackets are that file's finding numbers. Eight findings there rest on search summaries only and are marked so.
These ten matter most for us.

1. FLOATY IS SEEN LONG BEFORE HEAVY (4.1). Viewers accepted gravity about 30 % too strong but only about 8 % too weak. When unsure, make a fall faster. https://www.csd.cmu.edu/sites/default/files/phd-thesis/CMU-CS-06-161.pdf (strong)
2. NO SIDEWAYS SPEED CHANGE IN THE AIR (4.2). Once the feet leave the ground, sideways speed is constant to the landing. A change of about 0.1 m/s is already seen. Same source. (strong)
3. A THROW MAY LEAVE THE HAND TOO FAST, NOT TOO SLOW, AND ON THE EXACT FRAME (4.4, 4.7). About 48 % too fast was accepted half the time; only 14 to 26 % too slow. A release 20 ms off was seen, and one of our frames is 33 ms. https://studios.disneyresearch.com/wp-content/uploads/2019/03/Perceptual-Evaluation-of-Motion-Editing-for-Realistic-Throwing-Animations-Paper.pdf and https://ar5iv.labs.arxiv.org/html/2208.02166 (strong; one study each)
4. THINGS THAT TOUCH MUST TOUCH (4.9, 4.10). A gap of about 1 mm between two "touching" things was seen. The angle after a bounce could be 50 to 60 degrees wrong and pass. (strong; the first number is quoted second-hand)
5. FOOT SLIDE: SIDEWAYS IS WORST (4.13, 4.14). On a floor with lines a slide was seen at about 21 mm forward, 11 mm backward and only 5 to 6 mm sideways. A plain floor hides far more. https://mprazak.info/assets/sca2011.pdf (strong)
6. LIGHT DIRECTION IS POORLY CHECKED; A MISSING OR OPPOSITE SHADOW IS NOT (4.19, 4.21, 4.25). An object lit 20 to 30 degrees wrong passed. Without a shadow things float, and even an odd shadow fixes that. https://graphics.unizar.es/papers/CG2010_light_detection.pdf , https://hfarid.org/downloads/publications/app19.pdf , https://ar5iv.labs.arxiv.org/html/2201.01889 (strong)
7. LIGHT IS DRAWN AS FLAT SHAPES, AND THE MAIN PERSON CASTS THE TRUE SHADOW (3.1 to 3.4). Klaus, INSIDE, Lunarium and Sable all did this. https://blog.playdead.com/articles/the_lighting_of_inside/lighting_of_inside.html , https://80.lv/articles/how-lunarium-blends-hand-painted-2d-art-with-3d-environments (certain that they did it; that it ties our people to our sets is our guess)
8. TO QUIET A BACKGROUND, TURN DOWN COLOUR AND CONTRAST BEFORE REMOVING LINES (5.1, 5.2). Fewer colours, not paler ones, or it reads as fog. https://gfx.cs.princeton.edu/pubs/Cole_2006_DGI/cole06_stylizedfocus.pdf (strong; 13 people)
9. LESS DETAIL NEXT TO A FACE (5.3). Viewers reached the eyes sooner and looked more calmly. (strong; 32 people)
10. A CAMERA THAT TRAVELS IS FELT; A ZOOM SHOWS NO DEPTH (5.5, 5.6). https://pmc.ncbi.nlm.nih.gov/articles/PMC6415856 (strong for the feeling, 16 people; certain for the geometry)

For the tall frame (1.1 to 1.7): a still person nearer the edge than a third, sideways action turned into a diagonal, up-and-down camera moves, sets built round things that are tall or go away from us. https://eprints.whiterose.ac.uk/180677/1/EuroMedia2019_52556.pdf (weak: one maker's study and one short film)

### 5.1 Where this disagrees with our own rules

- Grain. Our scene wrapper adds 3.5 % grain and `21_LIGHT_COLOUR_RESEARCH.md` agrees. Task 1's newer `01_raw_B_picture_pipeline.md` says 0 to 1.5 %, because compression takes grain first and pays for it in blur (finding 2.3). I side with the newer file for NEW videos. The default must stay, or finished videos change. (weak: not measured on our own uploads)
- One limit for foot slide. Our walk check uses a single number. The research gives three, by direction, and a much looser one on a plain floor. (strong)
- "Light must agree everywhere." It should agree near the person; far mismatches are not seen. A missing shadow matters more than a wrong angle. (strong)
- "Left or right third", and free full-face close-ups. Questioned for the tall frame by one maker's study. Do NOT change openings on this. (weak)

### 5.2 How the findings match section 4

Our measured faults and the outside findings point the same way:
- the camera hardly travels (4.2) and travel is what shows depth (finding 10);
- people cast two ovals (4.1) and a person-shaped shadow is what ties a drawn figure to a place (finding 7);
- rooms are evenly bright (4.1) and light drawn as a shape is the common cure (finding 7).

That agreement is why the three upgrades below were chosen. It is still our reading, not a test.

## 6. The upgrades: designed, not built

Design note: `05_upgrades_build.md`. (Second pass, the same day: the upgrades were BUILT, all switched off; that page now says what was built, and the draft folder `05_upgrades_wip/` is gone.)

| | What | State |
|---|---|---|
| U1 | Shadows with the shape of the person, cast by an unseen shape through the set's own shadow map | drafted, NOT in the engine, NOT proven |
| U2 | A lamp that lights the room and falls off with distance | drafted, NOT in the engine, NOT proven |
| U3 | Air that thickens with distance, set per shot | drafted, NOT in the engine, NOT proven |
| U4 | Crowd people read the light plan | designed only |
| U5 | A second blur band for the far background | REFUSED: the owner wants far backgrounds sharp |

What the drafting taught (strong: read from our own code):
- The painted wall material keeps one light per spot in three flat steps, ignores the light's colour and measures it against the main light. So painted walls barely answer to a lamp. A real fall-off needs `src/engine/PaintedLight.tsx` changed, and that file is not mine.
- Walls set to cast no shadow still receive shadows, but they do not block light.
- At a low sun (5 degrees) a person's 22 m shadow fits the shadow map, but each shadow dot is about 16 cm wide (8 cm at the larger map). Long shadows will have soft, stepped edges.

Why they were not built tonight: each needs an engine edit, a before and after sheet and a full golden-frame run, and one render lock is shared by five sessions. There was no honest way to prove them before the deadline.

## 7. Used or not

Full table: `05_used_or_not.md`. 28 finished videos were read.

- 24 engines and kits are used by NO finished video: 15 for places and pictures, 9 for people.
- Reasons: built too late 0; waiting for the owner's yes 3 (turned bodies, bodies that bend, cloth); no story needed it yet 8; hard to call 3; nothing points to it 10.
- Surprises: none of the nine hero sets is in any video (Cana used an older courtyard). Goliath has its own copy of the "who is hidden behind what" check. Nicholas uses neither the story poses nor the touch engine. Three videos each wrote their own mouth-shape reader while the conversation engine sat unused.
- The six worth reaching for in the next videos: the hero sets (the Galilee shore for Bury and for the 5,000), the crowd planner, the camera standard's reveals and long take, the landscape maker, the room filler with the prop kit, the animals (side view only).

The brief also asked for the three most useful unused ones to be made easy, each with a worked example. NOT done.

## 8. The nine skills

Nothing under `.claude/skills` was changed. The app's safety mode refused the write, and I did not go round it.
The new versions are a proposal in `05_skills_proposed/`, with notes in `05_skills_notes.md`.
They add the era card and board steps, name ten build guides that no skill named, add the World Card, and fix two contradictions:
an over-the-shoulder camera 0.6 to 0.9 m back (it must be about 3 m for our big-headed figure), and two lines that still told us to light people by hand after the light plan became the rule on 2026-12-20.
18 more contradictions and 13 repeated rules are listed there and left alone.

## 9. What stays unknown

- Whether any of this holds viewers. Nothing here was tested on an upload.
- Whether the picture findings carry over to drawn figures on a phone. Most tests used realistic figures on big screens.
- How strict viewers are with OUR figure. One study says less human figures are forgiven more (4.26), for some errors only.
- The true look of several named people and things (section 2.6).
- Whether the three upgrades look good. They have never been rendered.
