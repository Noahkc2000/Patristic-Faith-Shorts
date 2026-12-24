# EYE: what a person can see and read on a phone at arm's length

How to read this file

- Built 2026-12-24 from `docs/research/TOPTIER_2026-12/01_raw_C_eye.md` plus our own decisions of the same day.
- `[E14]` = source 14 in the list at the end (link, date). `[ours]` = decided or measured by us on 2026-12-24.
- Confidence words: **certain**, **strong**, **debated**, **weak**, **our guess**. One per fact.
- `[summary]` = only a search engine's summary was read (this includes abstracts seen only through a summary). Such a fact is never more than **weak** here, even when the study behind it is good: the number may be garbled. `[secondary]` = a page that reports someone else's document.
- px = pixels of the finished 1080x1920 frame. arcmin = minutes of arc (60 in a degree), the size a thing has at the eye. "Capital height" = the height of a capital letter, not the font size.
- Nothing here says that a change raises views or retention. It says what can be seen.

---

## 1. What to do

| Text (capital height) | Build to at least | Failed check under | Floor at the eye | On a 6.1 inch iPhone | Kit floors now |
|---|---|---|---|---|---|
| Note, reference | 26 px | 21 px | 16 arcmin | 1.72 mm (fails 1.39) | ref 26, note 22 becomes 26 |
| Label, verse | 32 px | 26 px | 20 arcmin | 2.12 mm (fails 1.72) | verse 34, label 30 becomes 32 |
| Caption, headline, key word | 48 px | 39.5 px | 30 arcmin | 3.18 mm (fails 2.62) | caption 60, headline 54, key 60 |
- **Faces** (head width): under 55 px no expression survives the 608 stream; 55 to 110 px only joy or surprise can be told; 110 px and more, every expression.
- **Props** the story needs at a glance: at least 54 px (66 px for an iPhone SE); comfortable 112 px.
- **Lines:** ink 4 px or more; detail inside a shape 5 px or more; two line weights at least 1.5 times apart.
- **Contrast:** letters against what touches them 4.5:1 or more (3:1 is the least for large text); an outline counts only from 4 px; two dark colours together fail outdoors. The brightest parts of a dark scene over about sRGB 56 to survive beside a bright window, over 28 to be seen at all in a lit room.
- **Motion:** words are read at rest. Warning above one stroke width (capital height / 7) of movement per frame for 0.3 s, failed check above two. Never more than three flashes in a second, never flashing saturated red.
- **Time on screen:** allow 0.2 to 0.35 s to find a new text, then about 0.33 to 0.375 s a word; nothing to be read for less than 25 frames.
- **How many things:** stay under 4 separate things at once. Two fresh things besides the caption is our craft choice. Put words near where the eyes already are.
- **Hands:** nothing that must be seen in the lower quarter, on EITHER side.
- **Sound off:** the first two seconds and the main point must be understood with no sound. No trustworthy share exists for Shorts.
- **Where people watch:** mostly at home, relaxing, often in bed with a dimmed and perhaps warm-tinted screen. Test dark shots that way.

---

## 2. Screens, pixel density and viewing distance

### 2.1 Millimetres per frame pixel

Video filling the HEIGHT of the player area. [ours] **Certain** as arithmetic from the phones' sizes; the filling is our model.

| Phone | mm per frame px |
|---|---|
| iPhone SE (4.7 inch) | 0.0541 |
| 12 / 13 mini | 0.0584 |
| 6.1 inch | 0.0663 |
| 6.3 inch | 0.0682 |
| iPhone Air | 0.0715 |
| 6.7 inch | 0.0732 |
| 6.9 inch | 0.0753 |

Pixel density itself hardly matters any more: going from 260 to 800 ppi gave a few percentage points, or symbols about 1.2 to 1.5 times smaller [E77]. **Strong.**

### 2.2 The visual-angle formula

angle in arcmin = 60 x arctan( size in mm / distance in mm ), about 3438 x size / distance for small things.

Worked example: a caption with 60 px capitals on a 6.1 inch iPhone is 60 x 0.0663 = 3.98 mm high. At 30 cm: 3438 x 3.98 / 300 = about 45.6 arcmin. At 36 cm: about 38 arcmin. Both are over the 30 arcmin floor for text read at a glance.

### 2.3 How far away the phone is held

| Finding | Source | Confidence |
|---|---|---|
| Young adults on their own phone: text messages 36.2 cm (17.5 to 58.0, n = 129), web page 32.2 cm (19 to 60, n = 100); closer than the classic 40 cm for print | [E1] 2011 | strong |
| 60 minutes of reading, 18 young adults: mean 29.2 cm (SD 7.3); the last 10 minutes 27.8 cm | [E2] 2017 | strong |
| 233 people aged 16 to 90, reading a text message: 36.8 cm (SD 6.6); without presbyopia 35.0, with it 39.0; sitting 36.1, standing 37.4; women 34.7, men 38.2 | [E3] 2021 | strong |
| Same lab, n = 217: 33.4 cm without presbyopia, 39.7 cm with it; men 38.1, women 32.8 | [E4] 2023 | strong |
| Typing 29.3 cm, reading 32.3 cm, printed text 34.4 cm | [E5] 2019 [summary] | weak |
| Lying is closer than sitting: 16.4 against 20.3 cm in 23 nursing students. This is head to HAND, not eye to screen, and reads about 13 to 16 cm short, so do not use it as a distance | [E6] 2017 | weak |
| An earlier small study: 22 people, 33.8 cm | Paille 2015, quoted in [E3] [secondary] | weak |
| 38 children aged 6 to 17, five tasks including video: no reliable difference between tasks; about 60 % of the spread was between individuals | [E7] 2024 | strong |
| Children 24 cm, 21 cm for small text (20 children) | [E8] 2020 [summary] | weak |
| Mobile TV: people kept about 40 cm whatever the picture size | [E9] 2008 [summary] | weak |
| Display testers ASSUME 12 to 18 inches (30 to 46 cm) | [E10] 2022 | weak |

What we use: 30 cm as the main case and 36 cm as the far case. [ours] **Our guess** for video, because no adult study measured eye-to-screen distance while watching video.

---

## 3. Text size

### 3.1 The eye

| Finding | Source | Confidence |
|---|---|---|
| A 20/20 letter is 5 arcmin high, each stroke and gap 1 arcmin | [E12] [summary] | weak (as seen; it is the definition) |
| Healthy young eyes are better than 20/20: -0.13 logMAR at 18 to 24, -0.16 at 25 to 29, -0.02 over 75 | [E13] 1995 [summary] | weak |
| The smallest size for fluent reading is at least twice the size of letters one can just make out | [E14] 2011 | strong |
| Usual glasses, distance, US, age 12 and over: 6.4 % see 20/50 or worse in the better eye | [E15] 2006 [summary] | weak |
| Usual glasses, NEAR, US, age 50 and over: 13.6 % see worse than 20/40 (50 to 59: 10.1 %; 80 and over: 30.1 %). A third of those owned lenses but did not have them with them | [E16] 2016 | strong |
| Presbyopia in 83.0 to 88.9 % of US adults of 45 and over | [E17] 2020 [summary] | weak |
| Older users move the phone 4 to 6 cm farther away and use letters only slightly larger | [E3, E4] | strong |

### 3.2 Reading sizes (x-height, the height of a small x)

| Finding | Source | Confidence |
|---|---|---|
| Fluent reading runs from about 0.2 to 2 degrees of x-height | [E14] | strong |
| Critical print size, below which reading slows sharply: 0.15 to 0.3 degrees, consensus 0.2 (= 12 arcmin of x-height) | [E14] | strong |
| Reading slows again above about 2 degrees, gradually | [E14] | strong |
| Newspapers 0.23 degrees at 40 cm; paperbacks and hardcovers 0.24 | [E14] | strong |
| Character height people really use on their own phone: mean 17.06 arcmin (9.62 to 29.13); about 77 % under 20 | [E4] | strong |
| Office workers choose 14.29 arcmin; forcing 22 cut self-rated productivity by 26 % | [E18] 2023 [summary] | weak |

Do not mix units: a capital is roughly 1.3 to 1.5 times the x-height in common sans fonts (**our guess**, font dependent). Our floors are CAPITAL heights.

### 3.3 The standards

| Finding | Source | Confidence |
|---|---|---|
| ANSI/HFES 100-2007: minimum 16 arcmin, should be 22 to 30; 10 is enough for footnotes where speed does not matter | [E19] 2007 | certain |
| Same: 16 to 18 arcmin is normally enough to tell single letters quickly, but reading speed keeps rising until about 22 | [E19] | certain |
| Same: strings told apart by colour at least 20 arcmin; a single coloured character or symbol at least 30 | [E19] | certain |
| Same: character matrix at least 9 x 7 pixels for reading; width 0.6 to 0.9 of the height is best; letter gaps at least one stroke width; line gaps at least 15 % of the character height | [E19] | certain |
| Coming edition, 2026 draft, in X-HEIGHT: body text at least 16 arcmin, comfortable from 22, keep below 30; low-contrast text 30 or more; non-critical text down to 12 | [E20] 2026 | strong (a draft) |
| FAA flight decks: at least 16 arcmin, 24 preferred in aircraft conditions | [E21] 2013 | certain |
| ISO 15008, car displays (a glance task): 20 arcmin or more recommended | [E22], quoted in [E23] [secondary] | strong |
| FHWA in-vehicle: 16 arcmin minimum for static or non-critical elements | [E24] [summary] | weak |

### 3.4 Read at a glance

| Finding | Source | Confidence |
|---|---|---|
| Capitals of 15 arcmin instead of 20 need longer: 136.1 against 107.7 ms (open sans letters), 195.7 against 120.7 ms (squared letters) | [E23] 2016 | strong |
| Age: about 70 ms at 20 years, 126 ms at 65 | [E23] | strong |
| In a dim room dark on light needed 85.3 ms, light on dark 119.4 ms | [E23] | strong |
| Open sans letters 97.5 ms, squared letters 106.1 ms; the gap grows at the smaller size | [E23] | strong |
| Bright surroundings help glance reading | [E25] 2017 [summary] | weak |
| Text over busy pictures: a paper exists, its numbers were not read | [E26] 2020 | weak |

### 3.5 Subtitle practice on size

- Netflix sets size so that 42 characters fit across the picture; no size in pixels, points or degrees [E27, E28]. **Certain.**
- BBC television: line height 8 % of the picture height for 16:9 [E30, E31] [secondary]. **Weak** until read on the BBC's own page. A 9:16 section exists; its numbers could not be read. **Weak.**
- Phones came out worst for subtitles in a monitor, tablet and phone comparison [E33] [summary]. **Weak.**
- **No study gives a best or minimum caption size for a phone.** Mobile caption size is convention.

### 3.6 Capitals, serifs, bold, stroke

| Finding | Source | Confidence |
|---|---|---|
| Near the size limit capitals are more legible than small letters; at larger sizes the advantage disappears (3 to 5 normal and 4 low-vision readers) | [E34] 2007 | strong |
| Captioners prefer mixed case for sentences; aviation accepts capitals for labels; Netflix uses capitals for translations of on-screen text | [E29, E21, E27] | certain (their rules) |
| Serifs make no legibility difference (4 people) | [E35] 2005 [summary] | weak |
| Boldness does not change reading speed over the middle range; the thinnest and the boldest cut it by 23.3 % | [E36] 2013 [summary] | weak |
| Bold helps a little near the size limit (about 1 to 10 %) | [E37] 2005 [summary] | weak |
| Stroke width 1/6 to 1/12 of the character height | [E19] | certain |
| 2026 draft: 10 to 16 % of the character height | [E20] | strong |
| Aviation and military: dark on light 1/6 to 1/7; lit letters on dark 1/7 to 1/8; 10 to 15 % best for word recognition | [E21] (quoting the standards) | certain |
| Light symbols on dark, military: 1:6 to 1:10 | MIL-STD-1477C [summary] | weak |
| Light on dark wants thinner strokes because bright strokes spread | [E38] [summary] | weak |
| Dark on light helps most at small sizes | [E39] 2014 [summary] | weak |

Capitals win when letters are near the limit and the text is one to three words; mixed case is the convention for full sentences at a comfortable size. Both can be true.

### 3.7 From there to our floors

[ours] The angles come from the standards above; which floor belongs to which kind of text is our choice.

| Floor | Used for | 6.1 inch at 30 cm | 6.1 inch at 36 cm | iPhone SE at 30 cm |
|---|---|---|---|---|
| 16 arcmin | any text read with time (the ANSI/HFES minimum) | 21.0 px | 25.3 px | 25.8 px |
| 20 arcmin | labels and verse text. OUR CHOICE: above the least (16), just under what the standard says characters should be (22 to 30) | 26.3 px | 31.6 px | 32.3 px |
| 30 arcmin | anything read at a glance: captions, headlines, key words | 39.5 px | 47.4 px | 48.4 px |

- The rule reads: the check FAILS under the 6.1 inch at 30 cm column; we BUILD to about the larger of the other two.
- **Every pixel number in this table rests on an ASSUMED distance.** 30 and 36 cm come from studies of reading and typing on phones (section 2: means from 29 to 37 cm; 39 to 40 with presbyopia); no adult study measured the distance while watching video. At 40 cm each floor is a ninth higher than at 36. So "label 32" and "note 26" are as sure as that assumption and no surer: a 32 px label is 20 to 24 arcmin on a 6.1 inch iPhone held 36 to 30 cm away, the low end of the standard's preferred range.
- The project's kit floors were caption 60, headline 54, key 60, verse 34, label 30, ref 26, note 22. Two change: label 30 to 32, note 22 to 26.
- Limit: the coming 2026 draft counts in x-height, which is stricter for text in mixed case (verse cards). Our floors do not yet use it.

---

## 4. Contrast indoors and outdoors

### 4.1 The rules people use

| Finding | Source | Confidence |
|---|---|---|
| WCAG 2.2 AA: text 4.5:1, large text 3:1. Large = 18 point, or 14 point bold (about 24 and 18.5 CSS px) | [E46] 2026 | certain |
| AAA: 7:1, large text 4.5:1 | [E47] | certain |
| Icons and parts of pictures needed to understand them: 3:1 against what is beside them. No size given; thin lines discouraged | [E48] | certain |
| Where 4.5 comes from: a 3:1 office minimum times an estimated loss factor of 1.5 for a 20/40 reader. An argument, not an experiment | [E46] | certain |
| ANSI: at least 3:1; above 3:1 the gain in visibility levels off fast | [E19] | certain |
| Aviation: at least 3:1, best between 6:1 and 10:1 | [E21] | certain |
| Thin strokes need more contrast | [E46] | certain |
| Small fields (10 arcmin) at low brightness (35 cd/m2) need about 10 % brightness difference just to be seen | [E19] | certain |
| The eye is most sensitive to detail of about 2 to 5 cycles per degree | [E40] 1968 [summary] | weak |
| It resolves at most about 50 to 60 cycles per degree | [E41] 1965 [summary] | weak |

APCA, the proposed replacement [E49] (its own guidance, 2022; **debated** as science): Lc 90 preferred for body text, 75 the minimum for body text, 60 for other content text, 45 for large heavy text, 30 the least for any text, 15 the point below which a designer should treat a thing as invisible.

- APCA counts dark and light in order, gives much lower contrast for dark colours than WCAG 2 and slightly higher for light ones [E50]. **Strong.**
- It has no published scientific validation [E50]. **Strong.** It was dropped from the WCAG 3 draft in July 2023, and WCAG 3 has not chosen a method (April 2026) [E51]. **Strong.**
- The two disagree in the mid-tones: on 8,000 random colours, 47 % of those that passed 4.5:1 failed APCA Lc 60 [E52] 2022, no people tested. **Weak** as evidence for either side.
- For white or yellow words on dark scenes trust neither alone: 4.5:1 AND a decent APCA value, plus an outline. **Our guess.**

### 4.2 Outlines, shadows and boxes

| Finding | Source | Confidence |
|---|---|---|
| Outdoor see-through glasses, 24 people, 2,000 to 20,000 lux: outline, shadow and plain text were equal; a filled box whose colour was chosen against the scene did worst. Two contrasts matter: the text against what touches it, and that surround against the scene. Red text needs a drawing style | [E42] 2007 | strong (glasses, not video) |
| Over video and 3D, a panel behind the text read faster than plain or outlined text | [E43] 2010 [summary] | weak |
| Size matters far more than style: time to read 786 ms at 0.10 degrees, 481 at 0.20, 434 at 0.60; panels 450 to 546 ms, plain white 624. Panel opacity had no significant effect (25 people) | [E44] 2025, a thesis | weak |
| US caption rules require a choice of edge styles and of opaque, half or clear backgrounds | [E45] [summary] | weak |

No measured minimum OUTLINE width was found. Our 4 px floor for an outline comes from the thin-line arithmetic in PIPELINE.md section 4.3. [ours] **Our guess.**

### 4.3 Light levels, reflection and the formula

contrast on the glass = (white + L x R) / (black + L x R), where L = lux / 3.14 and R = the screen's reflectance [E53] 2017. **Strong**: checked on an iPhone X, 634 nits, 4.5 %, 314 lux: measured 141, calculated 141.9.

| Finding | Source | Confidence |
|---|---|---|
| Office hallway 90 lux, moderate indoor 300, office 500, overcast day at least 1,000, moderate overcast outdoors 5,000, full daylight without direct sun 10,000 | [E53] | strong |
| Direct sun about 100,000 lux (tables say 107,527 and 120,000) | [E54, E55] [summary] | weak |
| Phone glass reflects about 4 to 5 % (iPhone X 4.5, 7 4.4, 6 4.6) | [E53] | strong |
| iPhone 14 Pro Max 4.5 % | [E10] | strong |
| iPhone 17 about 2 % bare, 4.6 % again with an ordinary protector (an interested party; this later check replaces the note that newer phones are all the same) | [E180, E181] [summary] | weak |
| 5:1 on the glass is adequate for normal reading, under 2:1 is unreadable (engineering rule of thumb) | [E53] | strong |
| A 600-nit phone: best case 86 to 89:1 at 500 lux, 9.8:1 at 5,000 lux | [E53] | strong |
| iPhone 14 Pro Max: 827 to 839 nits by hand; about 1,020 to 1,035 with auto-brightness at 5,500 lux; 2,307 on a 1 % patch; lowest 2 nits. Over 1,000 only with auto-brightness on | [E10] | strong |
| Reading outdoors falls mainly with the light landing ON the screen | [E56] 2026 [summary] | weak |

Apple's own brightness figures, which the eye notes could not verify, were read for the other note file: see PIPELINE.md section 6.

### 4.4 Dark scenes

- Reflected light adds the same number of nits to every part of the picture, so dark tones are swamped first [E53]. **Strong.**
- Our limits [ours]: the brightest parts of a scene over 0.041 of full white (about sRGB 56 of 255) to survive beside a bright window, over 0.012 (about sRGB 28) to be seen at all in a lit room. They come from lux times glass reflectance over 3.14, against the screen's white. **Our guess** as limits, the arithmetic is sound.
- Two dark colours side by side fail outdoors, because the glass throws back about 4.5 % of the room light. [ours] **Strong.**
- "The Long Night" (Game of Thrones, 2019): the popular technical explanation has no measurements [E57]. **Weak.**
- No Netflix, YouTube or broadcaster guidance on how dark a mobile scene may be was found (Netflix help only says to check HDR settings [E58]).

---

## 5. Faces

### 5.1 Expressions

Photographs always shown at the same size but made from fewer samples [E59] 2011. **Strong.** Share correct (guessing gives about 14 %):

| Expression | full | 60x40 | 30x20 | 15x10 |
|---|---|---|---|---|
| happiness | .99 | .99 | .98 | .70 |
| surprise | .93 | .95 | .88 | .55 |
| neutral | .88 | .88 | .72 | .53 |
| anger | .63 | .58 | .49 | .16 |
| fear | .49 | .50 | .44 | .12 |
| sadness | .71 | .70 | .39 | .11 |
| disgust | .53 | .44 | .26 | .11 |

- These are SAMPLES across the face, not size at the eye. **Certain.** Happiness, surprise and neutral survive smallness; sadness and disgust go first. **Strong.**
- **Our thresholds** (head width in the frame; our figure's face is about half its head's width) [ours]: under 55 px no expression survives the 608 stream; 55 to 110 px only joy or surprise can be told; 110 px and more, every expression in sample terms. **Our guess** as thresholds.
- Happiness reads from far; anger is tied to close range [E60] 2009 [summary]. **Weak.**
- Size changes how strong a strong expression feels (71 people, 13.9 down to 4.3 degrees) [E61] 2015. **Strong.**
- Large faces (11.9 against 5.95 degrees) got more looks at the eyes and a lower threshold for seeing fear [E62] 2018. **Strong.**

### 5.2 Drawn faces

- Simplified faces are read FASTER than photographs. At 16.7 / 33.3 / 50 / 66.7 ms: cartoon 84 / 92 / 94 / 95 %, traced photo 51 / 69 / 75 / 77 %, photograph 27 / 42 / 59 / 70 % (47 people, four expressions) [E66] 2016. **Strong.** Higher contrast and simpler features each helped. At 500 ms the gap nearly closes (98.2, 93.4, 94.0 %). **Strong.**
- In cartoon faces the MOUTH carries happiness (mouth alone .96, whole face .97, without the mouth .28) [E67] 2021. **Strong.**
- The EYEBROWS carry sadness, but no single part is enough (whole face .76 to .77, any one part .56 or less) [E67]. **Strong** (anger and fear not tested).

### 5.3 Who is it?

- FAMILIAR faces: more than half recognised at 7 x 10 samples, best performance reached at 19 x 27 [E63] 2006. **Strong.** Also at 16 x 16 blocks [E63]. **Strong.**
- Erasing the eyebrows hurt recognition more than erasing the eyes [E63]. **Strong.**
- Bare line drawings: 47 % recognised, photographs 90 % [E63]. **Strong** (contours only, not coloured cartoons).
- Identity sits in about 8 to 16 cycles across the face [E64, E65] [summary]. **Weak.**

### 5.4 Where is the face looking?

- Eye direction reads well up to a cliff, then not at all: about 15 m with time, about 8 m in a 20 ms flash, for life-size faces (2 observers per experiment) [E68] 2007. **Strong** for the pattern.
- Turned into an angle: the coloured disc of the eye needs roughly 3 arcmin with time and 5 at a glance, with white visible on both sides. **Our guess.**
- Lowered eyebrows shrink that range, raised ones extend it [E68]. **Strong.**
- Close up, gaze is judged to about 30 seconds of arc [E69] 2004 [summary]. **Weak.** "Looking at me" is a cone about 12.9 degrees wide, not a line [E70] 2015. **Strong.**

### 5.5 Faces and attention

- Eye movements toward a face can start about 100 ms after a picture appears [E71] 2010 [summary]. **Weak.**
- Instagram photos with faces: 38 % more likely to get likes, 32 % to get comments (1 million photos, 2014) [E72] [summary]. **Weak**; a link between two things on photos, not evidence for video.
- "A face should fill X % of the frame": **folklore**, no primary source.

---

## 6. Small things and lines

### 6.1 Things to be recognised

| Finding | Source | Confidence |
|---|---|---|
| Car displays, at a glance: a symbol at least 41 arcmin, best 85; a text label inside an icon at least 16, best 24 | [E75] [summary] (page would not open; two searches gave the same figures) | weak |
| Detail inside such a symbol: almost surely 3 arcmin, lines 2 (the unit is our correction) | [E75] [summary] | weak |
| Computer icons under 0.7 degrees (42 arcmin) slowed the search | [E76] 2003 [summary] | weak |
| FAA symbols at least 1/200 of the distance (17 arcmin) | [E21] | certain |
| THE FLOOR on real phones, black on white, no hurry, good eyes, 31.5 to 35 cm: clear icons 0.7 mm, similar icons 0.7 to 1.0 mm, finely detailed ones 1.25 to 1.5 mm, capitals 1.0 to 1.1 mm (about 7 to 15 arcmin) | [E77] 2022 | strong |
| 700 icons: over 98 % correct at 1.25 mm or larger; the author adds 25 % for safety | [E78] 2022 | strong |
| Johnson's 1958 criteria: 2 / 3 / 8 / 13 pixels across for detection / orientation / recognition / identification, half the observers succeed. Night-vision work, vehicles and people; far too small for a cartoon on a phone | [E73, E74] | certain (as the criteria) |
| 32 x 32 colour pixels are enough to name the kind of place; context does much of the work | [E80] 2009 | strong |

**Our floors** [ours]: a prop that must be recognised at a glance is at least 41 arcmin = about 54 px on a 6.1 inch iPhone (66 px on an SE); comfortable is 85 arcmin = about 112 px. They are the FHWA symbol numbers applied to our frame. **Our guess** as a transfer from cars to Shorts.

### 6.2 Thin lines and gaps

| Finding | Source | Confidence |
|---|---|---|
| The eye can DETECT a line of half a second of arc in bright light, because it darkens the retina by about 1 % | [E79] 1939 | strong |
| A line thinner than the eye's blur (about 1 arcmin) does not look thinner, it looks FAINTER. So a thin outline fades with every loss of contrast: sun, dim screen, compression | our reading of [E79] | our guess |
| On phones: 0.11 to 0.15 mm to tell dash patterns, 0.2 mm to tell one width from another | [E77] | strong |
| Smallest gap between two parallel lines 0.12 to 0.15 mm; COUNTING parallel lines already drops at a 0.25 mm gap | [E77] | strong |
| Detail inside a line or shape: about 3 arcmin (0.3 mm at 30 cm) | [E77] | strong |
| Two line weights: 1.5 times apart works, 1.25 was not enough | [E77] | strong |
| Old print cartography agrees: line 0.05 to 0.1 mm, gap 0.25 mm | quoted in [E77] [secondary] | strong |

**Our floors** [ours]: ink lines 4 px or more, detail inside a shape 5 px or more, line weights 1.5 times apart.

---

## 7. Motion, judder, cuts, flashes

### 7.1 Following a moving thing

| Finding | Source | Confidence |
|---|---|---|
| The eye starts to follow about 155 ms after a movement starts; corrections take about 67 ms | [E81] 2009 | strong |
| Following is good from 2 to 16 degrees a second | [E81] | strong |
| Eye speed is 90 to 100 % of target speed below about 20 degrees a second | review statement [summary] | weak |
| Up to about 90 degrees a second for simple, PREDICTABLE targets | [E82] 1985 [summary] | weak |
| The smallest readable detail grows with the CUBE of speed | [E83] 1958 [secondary] | strong |
| A movement over in 5 frames at 30 fps is finished before the eye follows it | our arithmetic | our guess |

### 7.2 Reading moving text

- Single drifting lines can be read as fast as still text, with practice and nothing else to watch [E84] 1985 [summary]. **Weak.** Scrolling text costs preview of the next words [E85] 2019 [summary]. **Weak.**
- Letters filmed by a moving camera: at 1.5 m/s viewers at 24 fps were at chance and improved up to 60 fps; at 2.1 m/s nobody could read at any rate (68 viewers) [E86]. **Strong.**
- So text that must be read should be still, or creep, while it is read. **Our guess.**

### 7.3 What 30 pictures a second does

- The eye glides while the frame stands still, so a followed thing smears by the distance it moves per frame. **Certain** [E87] 2015. OLED does this too. **Certain** [E87].
- 30 fps holds each picture 33.3 ms on a 60 Hz AND a 120 Hz phone. **Certain** as arithmetic. A faster phone does not repair it [E87]. **Strong.**
- About 70 % of LCD blur comes from holding the picture, 30 % from slow pixels [E88] 2005 [summary]. **Weak.** A shorter hold or a higher rate improves motion [E89]. **Strong.**
- Not following it, the viewer sees steps (judder), and people were generally more sensitive to that case [E87]. **Certain.** Step size is what counts [E87]. **Strong.**
- How big a step? The classic limit is about 15 arcmin [E90] 1974 [summary]. **Weak** (random dots; a large smooth figure tolerates more). At 60 Hz faults were generally visible at 10 to 20 degrees a second [E87]. **Strong.** At 30 fps the same step would be 5 to 10 degrees a second. **Our guess.**
- Camera pans of 2 to 6.6 degrees a second: little judder at 60 and 120 fps, high at 30, more at 24. It grows with pan speed and with the logarithm of brightness (2.5 to 40 cd/m2 tested) [E91] 2019. **Strong.** Phones are several times brighter, so the same pan judders more on a phone than in a cinema. **Our guess.**
- Lower contrast or brightness raises the speed at which edges start to flicker (3 observers) [E92]. **Strong.**
- "A pan needs 7 seconds across the frame" is a cinema rule of thumb, not a measurement [E93]. **Weak.** Ordinary television moves far faster: 30 % of scenes at 20 to 40 degrees a second, quoted in [E87] [secondary]. **Strong.**

**Our thresholds** [ours]: a warning when a word moves more than one stroke width (capital height / 7) per frame for 0.3 s, a failed check above two stroke widths. A judgement: **our guess.**

### 7.4 After a cut

- Deciding on an eye movement takes 175 to 200 ms, the movement itself 30 to 50 ms, and nothing new is taken in during it [E94] 2009. **Certain.**
- Viewers' eyes scatter after a cut and gather again in about ten frames (333 ms) [E95] 2015. **Strong.**
- They arrive 23 ms sooner when the next picture has similar colours, 9 ms sooner inside the same scene (42 viewers, 212 cuts) [E96] 2014. **Strong**, small effect.
- A quarter of cuts between two views of the same scene went unnoticed, a third when the cut fell on a sudden movement [E97] 2008. **Strong.**
- So a word that starts on the cut is first looked at about 0.2 to 0.35 s later if the eyes are elsewhere; at once if it sits where they already are. **Our guess** (a sum of the rows above).

### 7.5 Flashes: the hard limits

- One flash = brightness up then down (or down then up) by 20 cd/m2 or more, when the darker picture is under 160 cd/m2 [E98] 2023. **Certain.**
- Single, double or triple flashes are acceptable. Not allowed: more than three in any one second AND together over more than 25 % of the screen [E98]. **Certain.**
- Flashes whose starts are 334 ms or more apart are acceptable whatever their size (60 Hz countries; 360 ms at 50 Hz) [E98]. **Certain.**
- Going to or from a saturated red is also a risk, whatever the brightness [E98]. **Certain.** Fast cuts that make areas flash count too [E98]. **Certain.** More than five seconds of flashing may be a risk even when it complies [E98]. **Strong.**
- Stripes: more than five clear light-dark pairs, still over 40 % of the screen or changing over 25 %; smoothly flowing ones are exempt [E98]. **Strong.**
- WCAG 2.3.1 says the same in web terms: no more than three in a second, unless small and weak [E99]. **Certain.**
- Our 2 to 4 frame white or gold flash counts as one and passes by itself. Four within one second over a quarter of the picture would fail. **Strong.** On a phone a full-frame flash is always "large". **Strong.**

### 7.6 Movement that pulls the eye

- Things that move or grow toward us capture attention even when they do not matter [E100] 2003 [summary]. **Weak.** Whether it is the movement or its START is **debated**; a sudden appearance also captures (Yantis and Jonides 1984) [secondary]. **Strong.**
- A pop of 3 to 6 frames is over before the eye arrives: the viewer sees THAT something appeared, then the finished word. **Our guess.**

---

## 8. Time on screen and reading speed

| Finding | Source | Confidence |
|---|---|---|
| Silent reading, adults, English: 238 words a minute (non-fiction), 260 (fiction); aloud 183. 190 studies | [E101] 2019 [summary] | weak (as seen) |
| "300 words a minute" is unrealistic for most people | [E101] [summary] | weak |
| Eye pauses in reading 225 to 250 ms, jumps of 7 to 9 letters | [E94] | certain |
| Netflix: each subtitle at least 5/6 of a second (25 frames at 30 fps), at most 7 seconds, 2 lines at most | [E28] 2022 | certain |
| Netflix: up to 20 characters a second for adults, 17 for children | [E27] 2025 | certain |
| DCMP: 130, 140 and 160 words a minute by school level | [E29] | certain |
| BBC: about 0.33 to 0.375 s a word (160 to 180 words a minute); at the least about 0.3 s a word | [E102, E30] [summary] | weak |
| BBC test: about 175 words a minute felt right | [E103] 2015, read on a mirror | strong |
| 74 viewers at 12, 16 and 20 characters a second: understanding stayed level (79 to 81 % in one film, about 88 % in the other) | [E32] 2018 | strong |
| The "six-second rule" is unnecessarily slow today: at 12 characters a second about two of three subtitles were read AGAIN, at 20 about one in five | [E32] | strong |
| Nobody seems to know where the six-second rule came from | quoted in [E32] [summary] | weak |

### 8.1 One word at a time

| Finding | Source | Confidence |
|---|---|---|
| WITHOUT a picture, understanding holds to an advertised 350 words a minute and drops at 400 and 450 (209 people) | [E104] 2018 | strong |
| The app paused at punctuation, so its "350" was really 265 and its "250" really 195 | [E104] | strong |
| Even at 250 the detail suffers and eyes tire more | [E105] 2015 [summary] | weak |
| Single sentences can be recalled at 12 words a second | [E106] 2016 [summary] | weak |
| No free lunch: nobody doubles or triples reading speed and understands as well | [E107] 2016 [summary] | weak (as seen) |
| **THE CLOSEST STUDY, WITH a video: 1, 6 or 12 words at a time at 140, 180 and 240 words a minute.** One word at a time made the video harder to follow, felt too fast at every speed and was liked less. 6 and 12 did not differ. Deaf and hard-of-hearing students, no sound; opinions, not test scores | [E108] 2021 | strong (for viewers WITHOUT sound; weak evidence for hearing viewers) |
| Its authors' explanation: attention is split between captions and video. Single words may suit very short texts | [E108] | strong |
| Highlighting the spoken word: 49 learners of English ranked plain captions first; timed highlights distracted; showing ONLY key words was worst | [E109] 2023 | strong (for learners) |
| Subtitles broken at natural phrases are easier | line-break studies [summary] | weak |
| Word-by-word captions raise viewing time | claimed by caption tools; no controlled study found | weak (folklore) |

- A narrator speaks about 150 to 180 words a minute, so speed is not the problem of word-by-word captions; having to watch them all the time is. **Strong** (our reading).
- Small phrases of 2 to 4 words are the safer middle. That exact size was not tested: **our guess.**

### 8.2 Pictures

- The kind of place: 75 % correct after 19 to 67 ms, best at about 100 ms [E110] 2009. **Certain.**
- One first look (about 107 ms) gives much of a scene; 500 ms adds detail [E111] 2007. **Strong.**
- "13 ms is enough" [E112] 2014 [summary]: better than chance for a NAMED kind of picture. **Weak**, and disputed: a stricter test failed at 27 ms [E113] 2016 [summary]. **Weak.**
- An eye pause on a still scene lasts 260 to 330 ms [E94]. **Certain.** On moving video pauses are longer and viewers agree more [E114] 2010 [summary]. **Weak.**

### 8.3 The price of a caption

- One round trip caption to face and back costs about 0.5 to 0.7 s. **Our guess** (sound arithmetic from [E94]).
- Eyes were on the subtitle 40 to 67 % of its time (foreign film) and 39 to 58 % (English film); more when it is faster [E32]. **Strong.** That is 1.1 to 1.6 s and 0.85 to 1.4 s per subtitle [E32]. **Strong.**

---

## 9. How many things at once

| Finding | Source | Confidence |
|---|---|---|
| Visual memory holds about 4 simple objects | [E116] 1997 [summary] | weak |
| Short-term memory: 3 to 5 chunks; Miller's seven was a rough estimate | [E117] 2001 [summary] | weak |
| Up to about 4 items are counted at a look (40 to 100 ms each); beyond that 250 to 350 ms each | [E118] [summary] | weak |
| Six objects need about 0.5 to 0.7 s more than four | our arithmetic | our guess |
| About 4 moving things can be followed | [E119] 1988 [summary] | weak |
| Fewer when they move faster | [E120] 2007 [summary] | weak |
| Faster subtitles: more skipped words, less rereading | [E121] 2022 [summary] | weak |
| News at double speed: poorer memory and understanding (146 people) | [E122] 2026 | strong |
| People read same-language subtitles even when they can hear the words | d'Ydewalle 1991 [secondary] | debated |

- These are laboratory numbers for simple shapes with nothing else to do. A viewer who also listens and reads captions has less to spare; how much less was not found. "Two fresh things besides the caption" is a sensible craft choice, not a measured number.

**Captions that repeat the voice**

- In lessons, picture + voice teaches better than picture + voice + the same full text [E123] 2023. **Strong**, not tested on Shorts.
- Two or three key words beside the picture improved recall [E124] 2008 [secondary]. **Strong.** Shortened text beat word-for-word text, in [E123] [secondary]. **Strong.**
- A meta-analysis softens this: spoken + written beat spoken only [E125] 2012 [summary]. **Weak.**
- The harm fades with short text, no competing picture, unfamiliar words, second-language or hard-of-hearing viewers, and text close to the thing it names [E123]. **Strong.**
- More than 100 studies are said to show that captions help [E126] 2015 [summary]. **Weak.**
- For us: keep captions short, in one fixed place near the action, and hide them while a card or key word shows the same words. **Our guess.**

**Words away from the gaze**

- A letter seen off-centre needs clear space of about half its distance from the gaze point (0.4 to 0.7); otherwise its neighbours scramble it, however big it is [E127] 2011. **Strong.** So 5 degrees away it needs about 2.5 degrees of space round each LETTER. **Strong.**
- A word a few degrees from the eyes is noticed but NOT read. Making edge text bigger helps sharpness, not crowding. **Strong** (our reading).
- Sharp sight is the middle 2 degrees, the next zone about 5 degrees each side [E94]. **Certain.**
- The useful field of view shrinks with age and load [E128, E129] [summary]. **Weak.** A big change anywhere on a phone is NOTICED; only what lies within 1 to 2 degrees of the gaze is READ.

**Where people look**

- The middle first, largely whatever the task (Tatler 2007) [secondary]. **Strong** (monitors, landscape pictures). It predicts better than saliency models [E130] 2020 [summary]. **Weak.**
- Vertical video: a centred subject gave longer looks (40 people, a vendor's page) [E131] 2025 [secondary]. **Weak.** Subtitles and split screen change where people look; recall did not change (a vendor's page, 2025) [secondary]. **Weak.** Two-language subtitles pulled eyes from faces [E132] 2026 [summary]. **Weak.**

---

## 10. Hands and thumbs

- The famous count (Hoober 2013, 1,333 people in public places, 780 touching the screen): one hand 49 %, cradled 36 %, two hands 15 %; right thumb 67 %, left 33 % [E133]. **Strong** for its time and places. About 41 % were not touching at all, and they are the ones closest to our viewer. **Strong.** Grips change often. **Strong.**
- 213 students, 2023: right hand 68.5 %, left 10.3 %, both 21.2 %; the commonest posture (41 %) has the thumb on the MIDDLE or BOTTOM of the screen [E134] 2024. **Strong** (self-report).
- 10.6 % of people are left-handed [E135] 2020 [summary]. **Weak** as seen. Left-thumb use was three times as common, so do not design for the right hand only. **Strong** (our reading).
- Video held SIDEWAYS: 8 of 10 people used two hands [E136] 2016. **Weak.**
- "Thumb zone" maps are designers' drawings on top of Hoober's counts [E137] 2016 [summary]. **Weak** as seen. Hoober later asked readers to ignore his reach drawings [E133]. **Certain.** They show where a thumb can TAP, not what a hand HIDES. **Certain.**
- How much of the picture a hand covers in passive viewing: no measurement found. The app's own buttons, title and progress bar are the bigger and better-known loss. **Strong.**
- **Rule:** nothing that must be seen in the lower quarter, on either side. **Our guess.**

---

## 11. Sound off

| Claim | What it really is | Source | Confidence |
|---|---|---|---|
| "85 % of Facebook video is watched without sound" | several publishers about their own pages, 2016, when Facebook started videos MUTED and counted a view at 3 seconds | [E138] | weak |
| "69 % watch with the sound off in public" (25 % in private) | US survey, April 2019, 5,616 adults: a share of PEOPLE, not of views | [E139, E140] [secondary] | strong |
| "80 % more likely to finish with captions" | what people SAID; nothing was measured | [E139] [secondary] | weak |
| Same survey: 92 % ever watch a phone with sound off; 80 % of caption users have no hearing problem; 37 % say captions make them turn sound ON | survey | [E139] [secondary] | strong |
| "Captions add 12 % view time" | Facebook's tests on video ADS with a muted start, 2016, never published in full | trade press [secondary] | weak |
| "95 % of YouTube is watched with sound" | 95 % of YouTube ADS were audible (volume 10 % or more at some point), August 2016 | [E141, E142] | strong (for what it says) |
| "88 % say sound is essential" | an opinion survey paid for by TikTok, 2020 to 2021 | [E143] [summary] | weak |
| "75 % keep the phone muted" | an ad company in a sponsored article, 2021, no method | [E144] | weak |
| Nearly 1 in 6 PREFER sound off | company survey, 1,503 US adults, 2023 | [E145] | weak |

**Who likes captions on**

- UK, October 2026, over 35,000 people: 30 % prefer subtitles on; 53 % at 18 to 24, 20 % at 55 to 64 [E146]. **Strong.**
- US 2023: 38 % on, 63 % under 30 [E147] [summary]. **Weak.** US 2025: at least often, about 4 in 10 under 45; main reasons: catch every word 55 %, accents about 4 in 10, a noisy place about 3 in 10 [E148] [secondary]. **Strong.**
- Five countries, 2026: 80 % at least sometimes (a company with something to sell) [E149]. **Weak.** Social video: 46 % prefer subtitles on YouTube and TikTok [E145]. **Weak.**
- So captions serve hearing viewers too: words, accents and noise, more than a muted phone. **Strong.**

**The iPhone's silent switch**

- In silent mode an iPhone still plays sound a person starts on purpose, such as media [E150]. **Certain.** The app chooses the category; "Playback" ignores the switch [E151]. **Certain.**
- What YouTube does: no official statement; forum posts say videos play aloud [summary]. **Weak.** A mute button in the mobile player was reported [E152] [summary]. **Weak.**
- Ten-second test: put an iPhone on silent, open a Short, listen.

**What the evidence supports**

- There is NO trustworthy public number for the share of Shorts views without sound, nor for Reels or TikTok.
- For planning only: a minority of Shorts views are silent, larger in public than at home. Somewhere between one in ten and four in ten would not contradict anything above, and nothing proves it. **Our guess.**
- **Rule:** design the first two seconds and the main point to be understood with no sound, and the sound to add to it.

---

## 12. Where and how people watch

| Finding | Source | Confidence |
|---|---|---|
| US, September 2025, over 1,000 adults: relaxing at home or before bed 69 %, commuting or waiting 11 %, browsing 9 %, doing something else 9 % | [E153] (an ad company) | weak |
| Same: phone 81 %, tablet 7 %, laptop 7 %, connected TV 2 % | [E153] | weak |
| "39 % often watch short video right before bed": 2016, before TikTok | [E154] [summary] | weak |
| 66 % used a smartphone on the toilet (125 adults, one hospital) | [E155] 2025 [summary] | weak |
| Indoor viewing must be the large majority | our reading of [E153] | our guess |
| 50 % of US adults use a screen in bed every day (June 2025) | [E156] [summary] | weak |
| 87 % sleep with the phone in the bedroom (March 2023) | [E157] | strong |
| Phone used in the hour before sleep: 67 % of young adults (2011) | [E158] | strong |
| UK 2022: 46 % watch videos in public without headphones | [E159] [summary] | weak |
| 16 % of iPhone and 8 % of Android users play clips aloud in public at least monthly (UK 2026) | [E160] [summary] | weak |
| Over 2 billion hours of Shorts on TVs a month (May 2026) | [E161, E162] | strong |
| All YouTube on TV: over 1 billion hours a day (2025) | own statement [summary] | weak |
| Phones 69 % of YouTube views; TV 16 % of views but about 42 % of minutes (June 2025, all YouTube) | [E163] [summary] | weak |
| UK homes: TV share of YouTube at home 41 % in 2024 | Ofcom, trade press [summary] | weak |

- A dark room with a dimmed, quite likely warm-tinted screen is a NORMAL viewing condition for us. **Strong** (our reading). Test dark shots that way.
- Many viewers hear a Short through the phone's own small speaker. Low bass is lost there; the voice must carry. **Our guess.**
- A Short on a TV is no longer rare: the same picture, 2 to 3 metres away, buttons beside it. **Our guess.**
- Low Power Mode reduces brightness [E164]. **Certain.** How many use it: no figure. Android's adaptive brightness is on by default since version 9 [E165] 2018 [summary]. **Weak.** 39.6 % of one phone site's readers set brightness by hand [E166] [summary]. **Weak.**
- Dark mode: about a third use dark, a third light, a third both (115 people) [E167] [summary]. **Weak.** It changes the app's colours, not the video. **Our guess.**

---

## 13. Age, colour vision, other

**Age**

- Fine detail in good light: people of 70 need about TWICE the contrast of people of 20 (0.3 log units; range 0.2 to 0.57) [E168] 2011. **Strong.** In very dim light about THREE times. **Strong** [E168]. This later check replaces the 2026 draft's flat "factor of 3 at 65" [E20]: use 2 indoors and 3 as the safe figure.
- Dark adaptation takes people in their 70s over 10 minutes longer [E168]. **Strong.** Most of the daylight loss is optical [E168]. **Strong.**
- About 1.8 billion people had presbyopia in 2015, 826 million without good enough glasses [E169] 2018 [summary]. **Weak.**

**Colour vision**

- Red-green deficiency: about 8 % of men and 0.4 % of women of European descent; 4 to 6.5 % of Chinese and Japanese men [E170] 2012 [summary]. **Weak** as seen.
- One group sees red as 30 to 50 % darker; pure red or pure blue should never be the lightest colour, so no red on black [E171]. **Strong.** The darkest colour must have less green light in it than the lightest [E171]. **Strong.**
- Pairs that fail at similar brightness: red / green, red / brown, green / brown [E172] [summary]. **Weak.** Yellow on white fails for everyone (NIST, RNIB) [summary]. **Weak.**
- Colour must not be the only sign [E173]. **Certain** that the web rule exists.
- **Yellow word among white ones:** the change is carried by hue alone, and on a dim or warm-tinted screen the two move closer. Add size, a pop or a box. **Our guess.**
- **Red word on a dark scene:** the worst case. Give it a pale outline or a light card. **Strong** for the direction. **Red on parchment or white:** fine, dark on light for everyone.
- **A red cross against a green tick:** the SHAPES do the work; keep them different and labelled.

**Dyslexia**

- Special fonts do not help: 15 studies, 688 people, no reliable effect [E174] 2026. **Certain.** Single studies agree [E175, E176] [summary]. **Weak.**
- Wider letter spacing helped 74 dyslexic children, not normal readers [E177] 2012. **Debated**: repeated only in part.
- About 7.1 % of primary-school children, other reviews 5 to 17.5 % [E178] 2022 [summary]. **Weak.**
- A plain sans serif with slightly open spacing and clear gaps between words is enough. **Strong** (our reading).

**Cracks, dirt, sunglasses**

- 34 % would go on using a cracked but usable phone (Great Britain, 2023) [E179]. **Strong** for "would". 21 % having a crack now: an old maker's survey [summary]. **Weak.** Fingerprints: nothing found.
- Outdoors assume the older, higher reflection whatever the phone. **Our guess.**
- Polarised lenses can black out an LCD at some angles [E182] [summary]. **Weak** as seen. OLED phones usually only dim. **Debated.** Nothing in the picture fixes it.

**Safe areas**

- Television today: 93 % for action, 90 % for titles [E183] 2009, [E184] 2017. **Certain.** The old 80 % protected against picture tubes that hid the edges [E183, E185]. **Strong.** Neither has a rule for vertical video, and a phone app draws buttons and text ON TOP, mostly bottom and right. **Strong.**
- Google has a vertical safe area for ADS; its numbers exist only inside a picture [E186, E187]. **Certain** that it exists. Copied by others: 288 px off the top, 672 off the bottom, 48 off the left, 192 off the right [E188] [secondary]. **Strong.** Ads have an extra button at the bottom.
- Ordinary Shorts: third-party guides say right 12 %, bottom 22 % [E189] [summary]. **Weak.** Measure a real screenshot.

---

## 14. Folklore and disagreements

### 14.1 Famous numbers that turned out to be folklore or misapplied

| The number as people repeat it | Where it really came from | What it really measured | Verdict |
|---|---|---|---|
| "85 % of video is watched without sound" | Digiday, May 2016 [E138] | What a few publishers said about their own Facebook views, when Facebook started videos muted and counted a view at 3 seconds | True of 2016 Facebook at best. Not usable for Shorts |
| "80 % more likely to finish with captions" | Verizon Media and Publicis survey, 2019 [E139] | What people SAID they would do | An opinion, not a retention gain |
| "Captions add 12 % view time" | Facebook internal tests, 2016 (trade press) | Video ads with a muted start | Real test, wrong setting, never published in full |
| "95 % of YouTube is watched with sound on" | Google Internal Data, August 2016 [E141] | ADS that were audible (volume 10 % or more) at some point | Misquoted. Says nothing about Shorts |
| "88 % say sound is essential" | Kantar, paid for by TikTok, 2020 to 2021 [E143] | An opinion | Marketing |
| "75 % watch on mute" | A caption-selling ad company, sponsored article 2021 [E144] | No method given | Marketing |
| "The brain understands a picture in 13 ms" | Potter and colleagues 2014 [E112] | Better-than-chance spotting of a NAMED kind of picture; a stricter test failed at 27 ms | Never use it to justify a 1-frame picture. About 100 ms gives the gist |
| "People can hold 7 things in mind" | Miller 1956 (section 9) | Cowan's 2001 review calls it a rough estimate [E117] | Use 3 to 5, and fewer when also listening and reading |
| "Adults read 300 words a minute" | Speed-reading lore (section 8) | The mean of 190 studies is 238 (non-fiction) [E101] | Use 238 at most, less beside a moving picture |
| "Captions one word at a time at 350 words a minute are fine" | App makers; Di Nocera 2018 [E104] | The advertised 350 was really 265, and there was no picture to watch | Misapplied to video |
| "Word-by-word captions raise retention" | Caption tools (section 8.1) | Nothing found | Unproven. The closest study found the video HARDER to follow [E108] |
| "The six-second rule" for subtitles | Television practice, origin unknown (section 8) | Nobody knows how it was arrived at | Too slow for today's viewers |
| "A pan needs 7 seconds across the frame" | Cinema practice [E93] | Taste, 24 fps, dark room, big screen | A warning sign, not a limit for a phone |
| "The thumb zone" | Designers' drawings on top of Hoober's 2013 counts [E133, E137] | Where a thumb can comfortably tap; the author later asked readers to ignore the reach drawings | A diagram. It does not show what the hand hides |
| "Thumbs do 75 % of phone interactions" | Worked out from the same 2013 counts (section 10) | Small phones, public places, people touching the screen | Not about viewers who only watch |
| "Detection takes 2 pixels, recognition 8, identification 13" | Johnson 1958 [E73] | Night-vision sets, 50 % success, vehicles and people | Far too small for a cartoon on a phone |
| "A face should fill X % of the frame" | Marketing pages (section 5.5) | No primary source found | Folklore |
| "4.5 : 1 is the scientific limit for contrast" | W3C [E46] | A 1988 office minimum (3:1) times an estimated loss factor (1.5) | A sensible agreement, not an experiment |
| "Dyslexia fonts help" | Font makers (section 13) | 15 studies together: no effect [E174] | Folklore |
| "82 % use dark mode" | Statistics blogs | No primary survey found | Folklore, and it does not touch the video |
| "39 % watch short video right before bed" | Horowitz Research, 2016 [E154] | Internet users ten years ago, before TikTok | Real, but old. Use the 2025 surveys |
| "Title safe is 80 %" | Picture-tube television [E183] | Edges hidden by the set | Replaced by 90 % in 2009, and never about buttons drawn over a phone video |

### 14.2 Disagreements between sources

1. **How much contrast an older viewer needs.** The 2026 HFES draft says nearly 3 times at age 65; Owsley's review gives about 2 times for fine detail in good light, and about 3 only in very dim light. For a phone: use 2 indoors and 3 as the safe figure.
2. **WCAG 2 against APCA.** They disagree most for mid-tones and dark backgrounds; APCA has no published validation and is no longer in the WCAG 3 draft. For white or yellow words on dark scenes trust neither alone: require 4.5:1 AND a decent APCA value, plus an outline.
3. **How small a picture sign may be.** Real phones, sharp eyes, no hurry: about 0.7 to 1.25 mm (7 to 15 arcmin). Car and office standards, at a glance: 41 to 85 arcmin. A Short is a glance: trust the standards for anything the story needs, and treat the phone floor as "below this it is gone".
4. **Subtitle speed.** 12 characters a second (old rule), about 15 (BBC, 160 to 180 words a minute), 20 (Netflix); eye tracking shows 20 is readable. For a phone, with a moving picture the viewer must also watch, trust the BBC range and use 20 as the ceiling.
5. **Captions that repeat the voice.** Mayer's redundancy principle says they cost learning; Gernsbacher's review says they help everyone. Both are right for different people and settings. For us: keep captions (sound-off, accents, noise), keep them short, and never show the same words twice at once.
6. **One word at a time.** Reading tests without a picture say it is fine at a narrator's speed; the one test WITH a video says it makes the video harder to follow. Trust the second, because our viewer has a picture to watch: small phrases of 2 to 4 words are the safer middle. That exact size was not tested (our guess).
7. **13 ms or 27 ms or 100 ms for a picture.** Trust the masked tests: gist at about 100 ms, detail only after the first eye movements (500 ms and up).
8. **How fast the eye can follow.** Up to 90 degrees a second for simple predictable targets in a laboratory; 90 to 100 % accurate only below about 20. Reading detail fails much earlier. Trust 20 for "seen", and near zero for "read".
9. **What pulls the eye: movement itself or its start?** Not settled. For us it hardly matters: a thing that starts to move or suddenly appears does both.
10. **Crowding factor.** 0.4 to 0.7 of the distance from the gaze. Trust 0.5 for planning; the real answer is to put the words near where the eyes already are.
11. **Four fixed slots or a shared resource** (memory and tracking). Not settled. Both sides agree the number falls as the task gets harder, so stay under 4.
12. **How many watch with sound off.** 25 % to 69 % to 85 % on one side, 95 % audible on the other. Different platforms, years, defaults and questions. Trust none of them for Shorts.
13. **Where the phone is held.** Sitting adults 32 to 39 cm; the only study of lying down measured to the hand, not to the screen, and reads 13 to 16 cm short. Use the sitting figures and treat bed as unknown but closer.

---

## 15. Not known

- Eye-to-screen distance of adults while WATCHING VIDEO, of anyone watching short vertical video, or of anyone lying in bed. A 2023 study of lying postures measured muscles and blinks, not distance [E11].
- A best or minimum caption size for a phone; any standard written for phone video; the paywalled ISO tables (figures for ISO 15008's lower tiers and ISO 9241-303 were from memory only and are not used here).
- What share of people see 20/20, 20/25 or 20/30 with their usual glasses at near; any near figure for people under 50.
- A measured minimum OUTLINE width for captions over video; any test of bold outlined capitals against boxed captions.
- How thick an ink line must be to read as a solid contour on a phone.
- A reading test on a phone in direct sun; how dark a mobile scene may be, from any streamer.
- The smallest face in DEGREES for reading an expression (20 to 30 samples times 1 arcmin gives a floor of about 20 to 30 arcmin for a photograph: **our guess**); any test of outlined cartoon faces against size; a minimum emoji size.
- The step size at which a drawn figure starts to stutter at 30 fps; the constants in the speed-and-detail formula.
- **The biggest gap for us:** word-by-word against phrase captions on short vertical video with sound on, for hearing viewers. A thesis on subtitles in short videos exists but would not load [E115].
- How many labels a viewer can take in while also following a narrator and captions; any test of the redundancy principle on entertainment under a minute; a usable eye-tracking map of Shorts.
- Where the thumb rests during a vertical feed and what it hides; grips in bed; grips on today's larger phones by observation.
- The share of silent views on any feed; a controlled test of captions on or off for Shorts; YouTube's line on the silent switch.
- Shorts watch time on phones against TV; the share with Night Shift, True Tone or Low Power Mode on; the share using headphones.
- Shorts-style captions tested with colour-deficient, older or dyslexic viewers; the effect of dirt; dimming through polarised lenses.
- An official safe area for ordinary (not advertising) Shorts.

---

## 16. Sources

All looked up 2026-12-24. "no link" = the notes give the publication but no address.

| Key | Source | Link |
|---|---|---|
| E1 | Bababekova et al. 2011 (abstract) | https://pubmed.ncbi.nlm.nih.gov/21499163/ |
| E2 | Long et al. 2017 (abstract) | https://pubmed.ncbi.nlm.nih.gov/27716998/ |
| E3 | Boccardo 2021 | https://pmc.ncbi.nlm.nih.gov/articles/PMC8093538 |
| E4 | Boccardo, Gurioli, Grasso 2023 | https://pmc.ncbi.nlm.nih.gov/articles/PMC10096186/ |
| E5 | Svede et al. 2019 [summary] | https://research.lu.lv/en/publications/smartphone-viewing-distance-during-active-or-passive-tasks-and-re/ |
| E6 | Yoshimura et al. 2017 | https://www.dovepress.com/smartphone-viewing-distance-and-sleep-an-experimental-study-utilizing--peer-reviewed-fulltext-article-NSS |
| E7 | Richards et al. 2024 (abstract) | DOI 10.1111/opo.13288 |
| E8 | ARVO abstract, Healio, 20 May 2020 [summary] | https://www.healio.com |
| E9 | Knoche, Sasse 2008 [summary] | https://discovery-pp.ucl.ac.uk/20255/2/acmm2008.pdf |
| E10 | DisplayMate, iPhone 14 Pro Max, 2022 | https://displaymate.com/iPhone_14Pro_ShootOut_1P.htm |
| E11 | Journal Work, 2023 (abstract) | https://content.iospress.com/articles/work/wor220596 |
| E12 | EyeWiki [summary]; also https://en.wikipedia.org/wiki/Snellen_chart | https://eyewiki.aao.org/Visual_Acuity_Testing_in_Adults |
| E13 | Elliott, Yang, Whitaker 1995 [summary] | no link (Optom Vis Sci 72(3):186-191) |
| E14 | Legge, Bigelow 2011 | https://pmc.ncbi.nlm.nih.gov/articles/PMC3428264 |
| E15 | Vitale et al. 2006 [summary] | https://www.nei.nih.gov/about/news-and-events/news/study-finds-most-americans-have-good-vision-14-million-are-visually-impaired |
| E16 | Zebardast et al. 2016 | https://pmc.ncbi.nlm.nih.gov/articles/PMC5253305 |
| E17 | Berdahl et al. 2020 [summary] | https://pmc.ncbi.nlm.nih.gov/articles/PMC7588278 |
| E18 | Ophthalmic Physiol Opt 2023 [summary] | https://doi.org/10.1111/opo.13170 |
| E19 | ANSI/HFES 100-2007 (third-party copy; HFES says this edition is no longer maintained); publisher https://www.hfes.org/Publications/Technical-Standards | https://cdn.shopify.com/s/files/1/1358/2307/files/ANSI_HFES_100-2007_27E2.pdf |
| E20 | BSR/HFES 100-2026 draft | https://www.hfes.org/Portals/0/Uploads/BSR%20HFES%20100-2026%20Draft%20%28003%29.pdf |
| E21 | FAA / Volpe, Nov 2013 | https://hfcc.dot.gov/publications/docs/GeneralGuidance/zz_FAA_GeneralGuidanceDoc_Chapter_03_Section_02.html |
| E22 | ISO 15008:2017 (paywalled) | https://www.iso.org/standard/62784.html |
| E23 | Dobres et al. 2016 | https://pmc.ncbi.nlm.nih.gov/articles/PMC5213401 |
| E24 | FHWA-RD-98-057 [summary] | no link (page error) |
| E25 | Dobres, Chahine, Reimer 2017 [summary] | https://pubmed.ncbi.nlm.nih.gov/28166901/ |
| E26 | Sawyer et al. 2020 (not read) | https://pubmed.ncbi.nlm.nih.gov/32425139/ |
| E27 | Netflix English style guide, log to 19 Dec 2025 | https://partnerhelp.netflixstudios.com/hc/en-us/articles/217350977 |
| E28 | Netflix general requirements, log to 7 Oct 2022 | https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617 |
| E29 | DCMP Captioning Key | https://dcmp.org/learn/601-captioning-key---presentation-rate |
| E30 | Clevercast on the BBC guidelines, 6 Sept 2023 [secondary] | https://www.clevercast.com/bbc-subtitling-guidelines |
| E31 | BBC slides [secondary] | https://bbc.github.io/csun/how_big_should_subtitles_be/ |
| E32 | Szarkowska, Gerber-Moron 2018; also https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0199331 | https://pmc.ncbi.nlm.nih.gov/articles/PMC6007935 |
| E33 | Hermeneus 2020/2021 [summary] | https://uvadoc.uva.es/handle/10324/48376 |
| E34 | Arditi, Cho 2007 | https://pmc.ncbi.nlm.nih.gov/articles/PMC2016788 |
| E35 | Arditi, Cho 2005 [summary] | no link (Vision Research 45(23):2926-2933) |
| E36 | Bernard et al. 2013 [summary] | https://escholarship.org/uc/item/404546vv |
| E37 | Sheedy et al. 2005 [summary] | DOI 10.1518/001872005775570998 |
| E38 | SWOV [summary] | https://swov.nl/en/publicatie/leesbaarheid-van-inwendig-verlichte-naamborden |
| E39 | Piepenbrock et al. 2014 [summary] | DOI 10.1177/0018720813515509 |
| E40 | Campbell, Robson 1968 [summary] | https://www.cns.nyu.edu/~msl/courses/2223/Readings/campbellrobson68.pdf |
| E41 | Campbell, Green 1965 [summary] | DOI 10.1113/jphysiol.1965.sp007784 |
| E42 | Gabbard et al. 2007 | https://ed-swan.github.io/publications/papers/2007_Gabbard-etal_Text-Drawing-Styles_IEEE-VR.pdf |
| E43 | Jankowski et al. 2010, via a citing paper [summary] | https://arxiv.org/pdf/2211.03001 |
| E44 | Sharma 2025, MSc thesis | https://repository.tudelft.nl/file/File_15420783-93bb-4277-8305-e4f285d0ea27 |
| E45 | 47 CFR 79.103 [summary] | https://www.ecfr.gov/current/title-47/section-79.103 |
| E46 | W3C, SC 1.4.3, 16 Nov 2026 | https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html |
| E47 | W3C, SC 1.4.6 | https://www.w3.org/WAI/WCAG22/Understanding/contrast-enhanced.html |
| E48 | W3C, SC 1.4.11 | https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html |
| E49 | APCA in a Nutshell, 2022 | https://git.apcacontrast.com/documentation/APCA_in_a_Nutshell.html |
| E50 | apca-introduction | https://github.com/xi/apca-introduction |
| E51 | Roselli, 10 April 2026 | https://adrianroselli.com/2026/04/wcag3-contrast-as-of-april-2026.html |
| E52 | Waller, Cambridge, April 2022 | https://www.cedc.tools/article.html |
| E53 | Chen, Tan, Wu 2017 | https://api.creol.ucf.edu/Publications/12305.pdf |
| E54 | Engineering Toolbox [summary] | https://www.engineeringtoolbox.com/light-level-rooms-d_708.html |
| E55 | Wikipedia, Daylight [summary] | https://en.wikipedia.org/wiki/Daylight |
| E56 | Okumura, Okajima 2026 [summary] | https://library.imaging.org/ei/articles/38/10/HVEI-223 |
| E57 | TechCrunch, 29 April 2019 | https://techcrunch.com/2019/04/29/why-did-last-nights-game-of-thrones-look-so-bad-here-comes-the-science/ |
| E58 | Netflix help (only HDR settings) | https://help.netflix.com/en/node/100220 |
| E59 | Du, Martinez 2011 | https://pmc.ncbi.nlm.nih.gov/articles/PMC3702732 |
| E60 | Smith, Schyns 2009 [summary] | https://eprints.gla.ac.uk/64201 |
| E61 | Gerhardsson et al. 2015 | https://pmc.ncbi.nlm.nih.gov/articles/PMC4488603/ |
| E62 | Wang 2018 | https://pmc.ncbi.nlm.nih.gov/articles/PMC5762907 |
| E63 | Sinha et al. 2006 | https://mplab.ucsd.edu/users/marni/Igert/19results_sinha_06.pdf |
| E64 | Face detail band, review [summary] | https://pmc.ncbi.nlm.nih.gov/articles/PMC2653192 |
| E65 | Face detail band, study [summary] | https://pmc.ncbi.nlm.nih.gov/articles/PMC2603213 |
| E66 | Kendall et al. 2016 | https://pmc.ncbi.nlm.nih.gov/articles/PMC5256461 |
| E67 | Zhang et al. 2021 | https://www.frontiersin.org/articles/10.3389/fpsyg.2021.687974/full |
| E68 | Watt, Craven, Quinn 2007 | https://dspace.stir.ac.uk/bitstream/1893/1679/1/Watt6.pdf |
| E69 | Symons et al. 2004 [summary] | https://pmc.ncbi.nlm.nih.gov/articles/PMC2564292 |
| E70 | Hecht et al. 2015 | https://pmc.ncbi.nlm.nih.gov/articles/PMC4607583 |
| E71 | Crouzet et al. 2010, via a citing paper [summary] | https://www.bu.edu/ballab/pubs/Campbell2023.pdf |
| E72 | Bakhshi et al. 2014, news page 20 March 2014 [summary] | https://www.news.gatech.edu/news/2014/03/20/face-it-instagram-pictures-faces-are-more-popular |
| E73 | Sandia history of the Johnson criteria, 2015 | https://www.osti.gov/servlets/purl/1222446 |
| E74 | Wikipedia, Johnson's criteria | https://en.wikipedia.org/wiki/Johnson%27s_criteria |
| E75 | FHWA-RD-03-065, chapter 3 [summary] | https://www.fhwa.dot.gov/publications/research/safety/03065/03.cfm |
| E76 | Lindberg, Nasanen 2003 [summary] | DOI 10.1016/S0141-9382(03)00035-0 |
| E77 | Ledermann 2022, PhD thesis | https://repositum.tuwien.at/handle/20.500.12708/139892 |
| E78 | Ledermann 2022, ICA abstract | https://ica-abs.copernicus.org/articles/5/110/2022/ica-abs-5-110-2022.pdf |
| E79 | Hecht, Mintz 1939 (abstract) | https://pmc.ncbi.nlm.nih.gov/articles/PMC2142007 |
| E80 | Torralba 2009 (abstract) | https://www.cambridge.org/core/journals/visual-neuroscience/article/how-many-pixels-make-an-image/2BB39816DCE8EC151C68AC3242A71C48 |
| E81 | Tavassoli, Ringach 2009 | https://pmc.ncbi.nlm.nih.gov/articles/PMC2928002 |
| E82 | Meyer, Lasker, Robinson 1985 [summary] | DOI 10.1016/0042-6989(85)90160-9 |
| E83 | Ludvigh, Miller 1958 [secondary] | no link (J Opt Soc Am 48:799-802) |
| E84 | Legge et al. 1985 [summary] | https://experts.umn.edu/en/publications/psychophysics-of-reading-i-normal-vision/ |
| E85 | Harvey et al. 2019 [summary] | no link |
| E86 | Marianovski, Wilcox, Allison | https://www.eecs.yorku.ca/~rallison/papers/marionovski%20hfr.pdf |
| E87 | Johnson et al. 2015 | https://escholarship.org/uc/item/7vc8b2tx |
| E88 | Pan, Feng, Daly 2005 [summary] | DOI 10.1889/1.2036316 |
| E89 | Kurita review (abstract) | https://www.jstage.jst.go.jp/article/itej/64/7/64_7_1054/_article/-char/en |
| E90 | Braddick 1974 [summary] | no link (Vision Res 14:519-527) |
| E91 | Chapiro, Atkins, Daly 2019 (reproduction) | https://iheartla.github.io/heartdown/CaseStudies/static/gallery_res/Judder/judder.html |
| E92 | Larimer et al., NASA Ames | https://ntrs.nasa.gov/citations/20060007566 |
| E93 | RED, camera panning speed | https://www.reddigitalcinema.com/red-101/camera-panning-speed |
| E94 | Rayner 2009 | DOI 10.1080/17470210902816461 |
| E95 | Loschky et al. 2015 | https://pmc.ncbi.nlm.nih.gov/articles/PMC4659561 |
| E96 | Valuch et al. 2014 | https://csc.univie.ac.at/paper/ValAnsBucPatSch14.pdf |
| E97 | Smith, Henderson 2008 (abstract) | https://bop.unibe.ch/JEMR/article/view/2264 |
| E98 | ITU-R BT.1702-3, Nov 2023 | https://www.itu.int/rec/R-REC-BT.1702 |
| E99 | W3C, SC 2.3.1 | https://www.w3.org/WAI/WCAG22/Understanding/three-flashes-or-below-threshold.html |
| E100 | Franconeri, Simons 2003 [summary] | https://www.kellogg.northwestern.edu/faculty/research/detail/2003/moving-and-looming-stimuli-capture-attention |
| E101 | Brysbaert 2019 [summary] | https://www.bps.org.uk/research-digest/most-comprehensive-review-date-finds-average-persons-reading-speed-slower |
| E102 | Game Accessibility Guidelines on the BBC [summary] | https://gameaccessibilityguidelines.com/ |
| E103 | Sandford, BBC R&D, 2015 (a mirror, not the BBC's address) | https://bbcbreakingnews.pages.dev/rd/blog/2015-09-how-fast-should-subtitles-be |
| E104 | Di Nocera, Ricciardi, Juola 2018 | https://iris.uniroma1.it/retrieve/e3835320-f382-15e8-e053-a505fe0a3de9/Di-Nocera_Rapid_2018.pdf |
| E105 | Benedetto et al. 2015 [summary] | no link (Comput Human Behav) |
| E106 | Potter's work, quoted by Primativo et al. 2016 [summary] | no link (PLoS One) |
| E107 | Rayner et al. 2016 [summary] | https://www.psychologicalscience.org/publications/speed_reading.html |
| E108 | Glasser et al. 2021 | https://par.nsf.gov/servlets/purl/10253921 |
| E109 | Keyword highlights in captions, 2023 | https://ar5iv.labs.arxiv.org/html/2307.05870 |
| E110 | Greene, Oliva 2009 | https://pmc.ncbi.nlm.nih.gov/articles/PMC2742770 |
| E111 | Fei-Fei et al. 2007 | https://cs.stanford.edu/groups/vision/documents/Fei-Fei_GistJoV2007.pdf |
| E112 | Potter et al. 2014 [summary] | https://dspace.mit.edu/handle/1721.1/107157 |
| E113 | Maguire, Howe 2016 [summary] | DOI 10.3758/s13414-016-1096-5 |
| E114 | Dorr et al. 2010 [summary] | no link (J Vis 10(10):28) |
| E115 | Utrecht thesis (would not load) | https://studenttheses.uu.nl/handle/20.500.12932/46814 |
| E116 | Luck, Vogel 1997 [summary] | https://www.doi.org/10.1038/36846 |
| E117 | Cowan 2001 [summary] | https://pubmed.ncbi.nlm.nih.gov/11515286/ |
| E118 | Trick, Pylyshyn 1994, via a review [summary] | https://link.springer.com/article/10.3758/s13414-011-0135-5 |
| E119 | Pylyshyn, Storm 1988 [summary] | no link (Spatial Vision 3:179-197) |
| E120 | Alvarez, Franconeri 2007 [summary] | https://visualcognition.psych.northwestern.edu/publications/AlvarezTracking2007.pdf |
| E121 | Kruger, Wisniewska, Liao 2022 [summary] | https://www.cambridge.org/core/journals/applied-psycholinguistics/article/abs/why-subtitle-speed-matters-evidence-from-word-skipping-and-rereading/A7DB0CBF5910353143738CF9C1721317 |
| E122 | J Eye Mov Res 2026 (abstract) | DOI 10.3390/jemr19050101 |
| E123 | Trypke, Stebner, Wirth 2023 | https://pmc.ncbi.nlm.nih.gov/articles/PMC10192876/ |
| E124 | Mayer, Johnson 2008 [secondary] | no link (J Educ Psychol 100(2):380-386) |
| E125 | Adesope, Nesbit 2012 [summary] | no link (J Educ Psychol 104(1):250-263) |
| E126 | Gernsbacher 2015 [summary] | no link (Policy Insights Behav Brain Sci 2(1):195-202) |
| E127 | Bouma 1970, in Strasburger, Rentschler, Juttner 2011 | no link (J Vis 11(5):13) |
| E128 | Useful field of view, review [summary] | https://pmc.ncbi.nlm.nih.gov/articles/PMC5929545/ |
| E129 | Useful field of view, review [summary] | https://pmc.ncbi.nlm.nih.gov/articles/PMC3823497 |
| E130 | Hayes, Henderson 2020 [summary] | https://link.springer.com/10.3758/s13414-019-01849-7 |
| E131 | RealEye blog on Baig 2025 [secondary] | https://realeye.io/blog/post/the-gravity-of-the-center-what-grabs-attention-in-vertical-videos/ |
| E132 | Cambridge University Press 2026 [summary] | https://www.cambridge.org/core/product/239C4DE54206426A33B19C7A54E2984C/core-reader |
| E133 | Hoober 2013 | http://www.uxmatters.com/mt/archives/2013/02/how-do-users-really-hold-mobile-devices.php |
| E134 | Dehghan Banadaki et al. 2024 | https://pmc.ncbi.nlm.nih.gov/articles/PMC11265474 |
| E135 | Papadatou-Pastou et al. 2020 [summary] | https://research-portal.st-andrews.ac.uk/en/publications/human-handedness-a-meta-analysis/ |
| E136 | Le et al. 2016 | https://www.medien.ifi.lmu.de/pubdb/publications/pub/le2016fingerplacement/le2016fingerplacement.pdf |
| E137 | Smashing Magazine, Sept 2016 [summary] | https://smashingmagazine.com/2016/09/the-thumb-zone-designing-for-mobile-users |
| E138 | Digiday, 17 May 2016 | https://digiday.com/media/silent-world-facebook-video/ |
| E139 | StreamingMedia on Verizon and Publicis 2019 [secondary] | https://www.streamingmedia.com/Articles/News/Online-Video-News/80-of-Video-Caption-Users-Arent-Hearing-Impaired-Finds-Verizon-131860.aspx |
| E140 | NextTV on the same survey [secondary] | https://www.nexttv.com/news/mobile-videos-often-watched-without-audio-study-finds |
| E141 | Google ads audibility, Aug 2016 (footnotes read) | https://www.thinkwithgoogle.com/_qs/documents/966/effective-video-ads-viewability-audibility.pdf |
| E142 | Google, the 95 % itself [summary] | https://thinkwithgoogle.com/data/youtube-ads-audible |
| E143 | Kantar for TikTok [summary] | https://ads.tiktok.com/business/en-US/blog/kantar-report-how-brands-are-making-noise-and-driving-impact-with-sound-on-tiktok |
| E144 | Sharethrough in Digiday, sponsored, 9 June 2021 | https://digiday.com/sponsored/75-percent-of-people-watch-mobile-videos-on-mute/ |
| E145 | Preply, 2 May 2023 | https://preply.com/en/blog/america-still-obsessed-subtitles |
| E146 | YouGov UK, 26 Oct 2026 | https://yougov.com/en-gb/articles/55819-most-young-people-now-watch-tv-and-movies-with-the-subtitles-on |
| E147 | YouGov US, 2023 [summary] | https://yougov.com/en-us/articles/45987-american-adults-under-30-watching-tv-subtitles |
| E148 | AP-NORC Sept 2025, via KTVU [secondary] | https://www.ktvu.com/news/young-adults-subtitles-tv-movies-poll |
| E149 | XR Extreme Reach, May 2026 | https://ibc.org/people-purpose/news/subtitles-usage-booms-in-uk-but-many-ads-still-need-sound-report/22794 |
| E150 | Apple, Playing audio | https://developer.apple.com/design/human-interface-guidelines/playing-audio |
| E151 | Apple, Audio Session Programming Guide | https://developer.apple.com/library/ios/documentation/Audio/Conceptual/AudioSessionProgrammingGuide/AudioSessionCategoriesandModes/AudioSessionCategoriesandModes.html |
| E152 | Android Authority, mute button [summary] | https://androidauthority.com/youtube-mobile-mute-button-rollout-3738385 |
| E153 | Media.net, Sept 2025 | https://www.media.net/press/consumers-short-form-video-study |
| E154 | Horowitz Research, 27 Sept 2016 [summary] | https://globenewswire.com/news-release/2016/09/27/875035/0/en/Are-Cat-Videos-Eclipsing-Prime-Time-TV-Latest-Horowitz-Study-Sheds-Light-on-Short-Form-Viewing-Behaviors.html |
| E155 | Ramprasad et al., 3 Sept 2025 [summary] | https://pmc.ncbi.nlm.nih.gov/articles/PMC12407481 |
| E156 | AASM, June 2025 [summary] | https://aasm.org/americans-are-doomscrolling-at-bedtime-prioritizing-screen-time-over-sleep/ |
| E157 | AASM, March 2023 | https://aasm.org/wp-content/uploads/2023/11/sleep-prioritization-survey-2023-phones-in-the-bedroom.pdf |
| E158 | National Sleep Foundation poll 2011 (abstract) | https://pubmed.ncbi.nlm.nih.gov/24340291/ |
| E159 | Ofcom, loudcasting, 2022 [summary] | https://www.ofcom.org.uk/media-use-and-attitudes/media-habits-adults/loudcasting-headphone-free-listening-habits-revealed |
| E160 | CMOtech, 2026 [summary] | https://cmotech.uk/story/iphone-owners-more-likely-to-play-audio-aloud-in-public |
| E161 | YouTube blog, May 2026 [summary] | https://blog.youtube/news-and-events/best-youtube-on-tv-2026/ |
| E162 | TechCrunch, 14 May 2026 | https://techcrunch.com/2026/05/14/youtube-viewers-watch-2-billion-hours-of-shorts-on-tvs-each-month/ |
| E163 | Tubular / Chartbeat, 25 June 2025 [summary] | https://www.advanced-television.com/2025/06/25/data-69-of-youtube-viewership-on-mobile-devices |
| E164 | Apple, Low Power Mode | https://support.apple.com/101604 |
| E165 | Android Developers Blog, Nov 2018 [summary] | https://android-developers.googleblog.com/2018/11/getting-screen-brightness-right-for.html |
| E166 | Android Authority poll [summary] | https://androidauthority.com/automatic-manual-screen-brightness-poll-results-2745004 |
| E167 | Nielsen Norman Group [summary] | https://nngroup.com/articles/dark-mode-users-issues |
| E168 | Owsley 2011 (read in part) | https://pmc.ncbi.nlm.nih.gov/articles/PMC3049199 |
| E169 | Fricke et al. 2018 [summary] | https://pubmed.ncbi.nlm.nih.gov/29753495/ |
| E170 | Birch 2012 [summary] | https://pubmed.ncbi.nlm.nih.gov/22472762/ |
| E171 | W3C low-vision wiki, CVD | https://www.w3.org/WAI/GL/low-vision-a11y-tf/wiki/CVD |
| E172 | WebAIM [summary] | https://webaim.org/articles/visual/colorblind |
| E173 | W3C, SC 1.4.1 | https://www.w3.org/WAI/WCAG21/Understanding/use-of-color.html |
| E174 | Azzarello et al. 2026 (abstract) | https://strathprints.strath.ac.uk/id/eprint/97732 |
| E175 | Wery, Diliberto 2017 [summary] | https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5629233/ |
| E176 | Marinus et al. 2016 [summary] | https://pubmed.ncbi.nlm.nih.gov/27194598/ |
| E177 | Zorzi et al. 2012 | https://pmc.ncbi.nlm.nih.gov/articles/PMC3396504 |
| E178 | Dyslexia prevalence, 2022 [summary] | https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8870220/ |
| E179 | YouGov, Nov 2023 | https://yougov.com/en-gb/articles/48502-what-do-british-consumers-do-when-their-phone-screens-crack |
| E180 | Astropad, sells a protector [summary] | https://astropad.com/blog/iphone-17-fresh-coat-reflection-data/ |
| E181 | MacRumors, 4 Dec 2025 [summary] | https://www.macrumors.com/2025/12/04/iphone-17-screen-protector-anti-reflective-issue/ |
| E182 | Huawei support [summary] | https://consumer.huawei.com/en/support/content/en-us00410310 |
| E183 | SMPTE ST 2046-1:2009 | https://pub.smpte.org/doc/st2046-1/20091123-pub/st2046-1-2009.pdf |
| E184 | EBU R 95, June 2017 | https://tech.ebu.ch/docs/r/r095.pdf |
| E185 | NAB, old safe areas [summary] | https://www.nab.org/xert/scitech/pdfs/tv031510.pdf |
| E186 | Google, universal ad safe zones | https://services.google.com/fh/files/misc/universalsafezones-youtube.pdf |
| E187 | Google Ads help | https://support.google.com/google-ads/answer/9128498?hl=en |
| E188 | Strike Social [secondary] | https://strikesocial.com/blog/maximize-ad-visibility-and-cut-through-the-noise-with-safe-zone-guides |
| E189 | AdManage [summary] | https://admanage.ai/youtube-shorts-safe-zone |
