# Retention sheet: Forgive (couldn't God just forgive us?)

Version v10 · uploaded 2026-12-12 · numbers read 2026-12-14 · 49 s

| Stayed to watch | Average viewed | Views | Kept from 7 s to the end | Start of the curve |
|---|---|---|---|---|
| 59.1 % | 77.0 % | ? | 54 % | 145 % |

Average viewed is about 77 % (read from Studio, rounded). Version 7 of the same video measured 50 % stayed to watch; the opening was rebuilt for version 8 and the numbers here are for the live version 10.

## 1. The verdict (tools/diagnose_retention.py)

- HOOK (frame 0) is the constraint
- MID-CLIP CLIFF
- SLOW BLEED
- PROMISE PAID TOO LATE
- EARLY BUMP (after the hook)
- LOOP / REWATCH

### The same stretches as in every other video

Lost = points. Share = the part of the people still watching at the start of the stretch who are gone at its end (this is the number to compare between videos). Trend = what this video's own falling trend, fitted to its curve after 7 s (a sudden fall in the final second is left out of the fit), would lose there.

| Stretch | Watching | Lost | Share | Trend |
|---|---|---|---|---|
| first 2 s (0 to 2 s) | 145 % to 123 % | 22.2 | 15.3 % |  |
| 2 to 7 s (2 to 7 s) | 123 % to 98 % | 25.3 | 20.6 % |  |
| 4 to 8 s (4 to 8 s) | 116 % to 95 % | 21.1 | 18.2 % |  |
| 7 s to the end (7 to 49 s) | 98 % to 52 % | 45.2 | 46.3 % | 40.8 |
| last 40 % (29.4 to 49 s) | 71 % to 52 % | 18.4 | 25.9 % | 14.3 |
| last 12 s (37 to 49 s) | 65 % to 52 % | 12.5 | 19.3 % | 8.0 |
| last 4 s (45 to 49 s) | 58 % to 52 % | 5.2 | 9.0 % | 2.4 |
| last 4 s without the final second (45 to 48 s) | 58 % to 54 % | 3.3 | 5.7 % | 1.8 |
| final second (48 to 49 s) | 54 % to 52 % | 1.9 | 3.5 % | 0.6 |

## 2. Sentence by sentence (tools/script_curve.py)

Loss against what the video's own falling trend expects at that moment: 1.0 = as expected, 1.4 or more = COSTLY, 0.6 or less = holds.

| # | From | Sentence | Lost | Against the trend | |
|---|---|---|---|---|---|
| 1 | 0.1 s | Couldn't God just forgive us? | 14.2 % |  | hook |
| 2 | 1.9 s | Try it yourself. | 3.6 % |  | hook |
| 3 | 3.0 s | A man owes you a year's wages in silver. | 15.2 % |  | hook |
| 4 | 5.9 s | His hands are empty, so you wipe his tablet clean. | 8.1 % |  | hook |
| 5 | 9.2 s | He walks out free, but the silver didn't vanish. | 4.3 % | 0.8x |  |
| 6 | 12.5 s | The debt moved off his tablet onto you. | 4.0 % | 0.8x |  |
| 7 | 15.9 s | Jesus told this story. | 2.9 % | 1.44x | COSTLY |
| 8 | 17.3 s | A servant owes a king 10,000 talents, a mountain of silver, 60 million days of wages. | 11.6 % | 1.3x |  |
| 9 | 24.0 s | The king forgives all of it and takes the whole loss himself. | 2.8 % | 0.53x | holds |
| 10 | 27.9 s | But our debt isn't silver. | 0.9 % | 0.36x | holds |
| 11 | 29.8 s | Paul says sin pays one wage, death. | 3.6 % | 0.83x |  |
| 12 | 33.0 s | So forgiving us means someone has to take death. | 3.9 % | 0.83x |  |
| 13 | 36.6 s | Jesus said he came to give his life as a ransom for many, but Hebrews says he went into death to break its power over us. | 11.4 % | 1.04x |  |
| 14 | 44.8 s | God did just forgive. | 3.1 % | 1.3x |  |
| 15 | 46.6 s | The cross is what it costs to forgive. | 6.4 % | 2.03x | COSTLY |

## 3. Second by second

A new shot is written in the second it starts (written by eye from the strip of real frames); `"` means the same shot is still on screen.

One frame a second, in rows of ten: ![strip](retention_strip.jpg)

| Second | Watching | Change | Trend expects | Said | On screen | |
|---|---|---|---|---|---|---|
| 0 | 145 % | -13.7 |  | Couldn't God just forgive | **shot 1:** Jesus on the cross in bright light, eyes on us · text: COULDN'T GOD JUST FORGIVE US? | hook |
| 1 | 131 % | -8.5 |  | us? Try | " | hook |
| 2 | 123 % | -3.7 |  | it yourself. | " | hook |
| 3 | 119 % | -3.3 |  | A man owes you a | **shot 2:** NEW PLACE, NEW PERSON: over our shoulder, a debtor (a stranger) in a doorway · text: OWES YOU: 1 YEAR'S WAGES | hook |
| 4 | 116 % | -9.2 |  | year's wages | " | hook |
| 5 | 107 % | -6.7 |  | in silver. His | " | hook |
| 6 | 100 % | -2.4 |  | hands are empty, | **shot 3:** the debtor alone, his hands open and empty | hook |
| 7 | 98 % | -2.8 | -1.5 | so you wipe his | " | COSTLY (1.6x) |
| 8 | 95 % | -1.8 | -1.5 | tablet clean. | **shot 4:** insert: our hands wipe the wax tablet marked DEBT clean · text: DEBT: WIPED |  |
| 9 | 93 % | -1.2 | -1.4 | He walks out free, | " |  |
| 10 | 92 % | -1.3 | -1.4 | but the silver | **shot 5:** the debtor walks out of the door, seen from behind · text: FREE |  |
| 11 | 90 % | -1.2 | -1.4 | didn't vanish. | **shot 6:** two tablets and a pile of silver coins; the word DEBT crosses from his tablet to ours · text: IT DIDN'T VANISH, then THE DEBT -> YOU |  |
| 12 | 89 % | -1.2 | -1.3 | The debt | " |  |
| 13 | 88 % | -0.6 | -1.3 | moved off his tablet | " |  |
| 14 | 88 % | -1.2 | -1.3 | onto | " |  |
| 15 | 86 % | -1.2 | -1.2 | you. Jesus | " |  |
| 16 | 85 % | -1.3 | -1.2 | told this story. | **shot 7:** NEW PLACE, NEW PEOPLE: a street; Jesus tells the story to two listeners · text: MATTHEW 18 | COSTLY (1.5x) |
| 17 | 84 % | -3.0 | -1.2 | A servant owes | " | COSTLY (1.9x) |
| 18 | 81 % | -2.4 | -1.2 | a king 10,000 | **shot 8:** NEW PLACE AGAIN: a king's hall, over a servant's shoulder to the king on his throne · text: 10,000 TALENTS | COSTLY (2.1x) |
| 19 | 78 % | -1.9 | -1.1 | talents, | " | COSTLY (1.6x) |
| 20 | 76 % | -1.2 | -1.1 | a mountain | " |  |
| 21 | 75 % | -1.2 | -1.1 | of silver, 60 | **shot 9:** a great heap of silver; then the servant kneeling small before it, the king beyond · text: about 60 million days' wages |  |
| 22 | 74 % | -0.6 | -1.1 | million days | " |  |
| 23 | 74 % | -0.3 | -1.0 | of wages. The | " |  |
| 24 | 73 % | -0.9 | -1.0 | king forgives | **shot 10:** the king close, then closer; his hand moves · text: MATTHEW 18:27 | holds |
| 25 | 72 % | +0.0 | -1.0 | all of it and takes | " | holds |
| 26 | 72 % | +0.0 | -1.0 | the whole loss | **shot 11:** the hall, wide; the heap is gone · text: HE TAKES THE LOSS |  |
| 27 | 72 % | -1.3 | -0.9 | himself. But | " |  |
| 28 | 71 % | +0.0 | -0.9 | our debt isn't | **shot 12:** one tablet on blue-grey wood: DEBT, OURS |  |
| 29 | 71 % | -0.6 | -0.9 | silver. Paul | " |  |
| 30 | 70 % | -0.6 | -0.9 | says sin | **shot 13:** NEW PLACE: a tomb with its stone shut, red flowers in front · text: ROMANS 6:23, then DEATH |  |
| 31 | 70 % | -0.9 | -0.9 | pays one wage, | " |  |
| 32 | 69 % | -0.9 | -0.8 | death. | " |  |
| 33 | 68 % | +0.0 | -0.8 | So forgiving us | " |  |
| 34 | 68 % | -1.2 | -0.8 | means someone has to | **shot 14:** Golgotha at dusk, three crosses, wide; then the middle cross closer |  |
| 35 | 67 % | -0.9 | -0.8 | take death. | " |  |
| 36 | 66 % | -1.0 | -0.8 | Jesus said | " |  |
| 37 | 65 % | -1.2 | -0.8 | he came to give | **shot 15:** Jesus standing in front of the crosses at dusk, speaking · text: MARK 10:45 | COSTLY (1.5x) |
| 38 | 64 % | -1.2 | -0.7 | his life as a | " | COSTLY (1.6x) |
| 39 | 62 % | -1.2 | -0.7 | ransom for many, | " | COSTLY (1.5x) |
| 40 | 61 % | -0.9 | -0.7 | but Hebrews says | " |  |
| 41 | 60 % | +0.0 | -0.7 | he went | **shot 16:** the shut tomb again, closer on the stone · text: HEBREWS 2:14-15 |  |
| 42 | 60 % | -0.9 | -0.7 | into death to | " |  |
| 43 | 60 % | -0.7 | -0.7 | break its power | " |  |
| 44 | 59 % | -1.2 | -0.6 | over us. God | **shot 17:** the risen Jesus in front of the open, lit tomb · text: DEATH: BROKEN | COSTLY (1.6x) |
| 45 | 58 % | -1.2 | -0.6 | did just forgive. | **shot 18:** the cross close, a tablet nailed to it: DEBT, OURS, struck through (the picture pays off here) | COSTLY (1.6x) |
| 46 | 56 % | -0.6 | -0.6 | The cross | " | COSTLY (1.8x) |
| 47 | 56 % | -1.5 | -0.6 | is what it costs | **shot 19:** the same cross a little wider, the same tablet, held to the end · text: COLOSSIANS 2:14 | COSTLY (2.2x) |
| 48 | 54 % | -1.9 | -0.6 | to forgive. | " | COSTLY (2.9x) |

## 4. What the sheet shows

This curve moves in steps of 0.3 points, so marks look at three seconds at a time.

- **7 to 8 s, COSTLY** (-2.8 points where -1.5 was expected): said "so you wipe his"; on screen shot 3: the debtor alone, his hands open and empty
- **16 to 20 s, COSTLY** (-8.6 points where -4.7 was expected): said "told this story. A servant owes a king 10,000 talents,"; on screen shot 7: NEW PLACE, NEW PEOPLE: a street; Jesus tells the story to two listeners
- **37 to 40 s, COSTLY** (-3.6 points where -2.2 was expected): said "he came to give his life as a ransom for many,"; on screen shot 15: Jesus standing in front of the crosses at dusk, speaking
- **44 to 49 s, COSTLY** (-6.4 points where -3.1 was expected): said "over us. God did just forgive. The cross is what it costs to forgive."; on screen shot 17: the risen Jesus in front of the open, lit tomb
- **24 to 26 s, holds**: said "king forgives all of it and takes"; on screen shot 10: the king close, then closer; his hand moves

## 5. The one change for the next video

For the next video (Bury): the line that answers the opening question is the LAST line, and the picture's payoff lands in the final second. Forgive answered in words at 45 s ("God did just forgive.") and showed its payoff picture at 46 s, then ran 3 more seconds and lost twice what the trend expects. Bury as written answers at about 38 s and then runs 12 more seconds on a second question, so its ending must be cut or re-ordered before it is recorded (the owner's call).

## 6. How to read this, and what it cannot say

- The curve counts only people who stayed past the first swipe. "Stayed to watch" is a separate number.
- A viewer who leaves at 14 s decided a second or two earlier. Read each mark together with the second before it.
- The curve cannot tell words from pictures. A costly second may be a weak line, a weak shot, or a cut.
- "On screen" was written by eye from one real frame a second. A change between two of those frames is placed to the nearest second.
- This curve was read in steps of 0.3 points. A sentence marked with a ? in section 2 is inside that reading error.
- One video is one video. A rule changes after three videos agree.
