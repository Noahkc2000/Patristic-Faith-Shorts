# Retention sheet: Canon

Version v3 · uploaded 2026-12-05 · numbers read 2026-12-09 · 50 s

| Stayed to watch | Average viewed | Views | Kept from 7 s to the end | Start of the curve |
|---|---|---|---|---|
| 64.0 % | 72.0 % | ? | 52 % | 150 % |

The curve was read again from the owner's screen recording and kept as a file on 2026-12-24 (before that only a few numbers were written down). Average viewed is 0:36 of 0:50, so 72 % to the nearest second.

## 1. The verdict (tools/diagnose_retention.py)

- HOOK (frame 0) is the constraint
- PROMISE PAID TOO EARLY
- EARLY BUMP (after the hook)
- LOOP / REWATCH

### The same stretches as in every other video

Lost = points. Share = the part of the people still watching at the start of the stretch who are gone at its end (this is the number to compare between videos). Trend = what this video's own falling trend, fitted to its curve after 7 s (a sudden fall in the final second is left out of the fit), would lose there.

| Stretch | Watching | Lost | Share | Trend |
|---|---|---|---|---|
| first 2 s (0 to 2 s) | 150 % to 129 % | 21.2 | 14.1 % |  |
| 2 to 7 s (2 to 7 s) | 129 % to 98 % | 30.9 | 24.0 % |  |
| 4 to 8 s (4 to 8 s) | 122 % to 91 % | 31.6 | 25.8 % |  |
| 7 s to the end (7 to 50 s) | 98 % to 51 % | 47.0 | 47.9 % | 38.8 |
| last 40 % (30 to 50 s) | 60 % to 51 % | 9.3 | 15.4 % | 6.0 |
| last 12 s (38 to 50 s) | 58 % to 51 % | 6.5 | 11.3 % | 2.6 |
| last 4 s (46 to 50 s) | 55 % to 51 % | 3.7 | 6.8 % | 0.6 |
| last 4 s without the final second (46 to 49 s) | 55 % to 53 % | 1.9 | 3.5 % | 0.5 |
| final second (49 to 50 s) | 53 % to 51 % | 1.8 | 3.4 % | 0.1 |

## 2. Sentence by sentence (tools/script_curve.py)

Loss against what the video's own falling trend expects at that moment: 1.0 = as expected, 1.4 or more = COSTLY, 0.6 or less = holds.

| # | From | Sentence | Lost | Against the trend | |
|---|---|---|---|---|---|
| 1 | 0.1 s | You've probably heard Constantine picked the books of the Bible. | 17.4 % |  | hook |
| 2 | 3.7 s | He didn't. | 5.2 % |  | hook |
| 3 | 4.6 s | The story says bishops voted on them at Nicaea in 325, but Nicaea wrote a creed and 20 rules, not one word about the books. | 35.2 % |  | hook |
| 4 | 14.6 s | So who chose them? | 2.5 % | 1.17x |  |
| 5 | 16.2 s | Around the year 155, a Christian named Justin described Sunday worship. | 9.7 % | 1.66x | COSTLY |
| 6 | 21.5 s | They read the memoirs of the apostles, the Gospels, right beside the prophets. | 6.3 % | 1.35x |  |
| 7 | 26.3 s | Peter had already called Paul's letters scripture. | 2.5 % | 0.79x |  |
| 8 | 29.6 s | A few books were debated for a while. | 1.8 % | 0.86x |  |
| 9 | 31.7 s | Most never needed a vote. | 0.4 % | 0.24x | holds |
| 10 | 33.5 s | Then in 367, a bishop in Egypt named Athanasius listed the 27 books of the New Testament, the same 27 you have today. | 7.5 % | 0.77x |  |
| 11 | 43.7 s | He didn't vote the books in. | 0.5 % | 0.28x | holds |
| 12 | 45.6 s | He wrote down what the churches had already been reading for 200 years. | 6.1 % | 1.51x | COSTLY |

## 3. Second by second

A new shot is written in the second it starts (written by eye from the strip of real frames); `"` means the same shot is still on screen.

One frame a second, in rows of ten: ![strip](retention_strip.jpg)

| Second | Watching | Change | Trend expects | Said | On screen | |
|---|---|---|---|---|---|---|
| 0 | 150 % | -10.5 |  | You've probably heard | **shot 1:** Constantine at a table of scrolls, putting books into a BIBLE box · text: CONSTANTINE CHOSE THE BIBLE? | hook |
| 1 | 140 % | -10.7 |  | Constantine | " | hook |
| 2 | 129 % | -4.2 |  | picked the books of the | " | hook |
| 3 | 125 % | -2.4 |  | Bible. He didn't. | **shot 2:** the same picture goes dark, the question is crossed out · text: MYTH | hook |
| 4 | 122 % | -9.0 |  | The story | **shot 3:** a hall of bishops voting, about ten small people; Constantine at the side (the first cut to a new place) · text: A VOTE ON THE BOOKS? | hook |
| 5 | 113 % | -9.3 |  | says bishops | " | hook |
| 6 | 104 % | -6.0 |  | voted on them at | " | hook |
| 7 | 98 % | -7.3 | -2.8 | Nicaea in | **shot 4:** the town of Nicaea from far away, nobody on screen · text: NICAEA · AD 325 | COSTLY (2.2x) |
| 8 | 91 % | -4.5 | -2.6 | 325, | " | COSTLY (1.9x) |
| 9 | 86 % | -3.1 | -2.4 | but Nicaea | **shot 5:** the hall again, one bishop in front |  |
| 10 | 83 % | -1.7 | -2.3 | wrote a creed and | **shot 6:** a list of 20 rules, no person on screen · text: BOOKS OF THE BIBLE: 0 MENTIONS |  |
| 11 | 82 % | -2.1 | -2.1 | 20 rules, | " |  |
| 12 | 79 % | -0.7 | -2.0 | not one | " |  |
| 13 | 79 % | -1.9 | -1.8 | word about the books. | " |  |
| 14 | 77 % | -1.9 | -1.7 | So | **shot 7:** a map with a question mark · text: ROME · NICAEA |  |
| 15 | 75 % | -0.9 | -1.6 | who chose them? | " |  |
| 16 | 74 % | -1.7 | -1.5 | Around the year 155, | **shot 8:** the map again, Rome lit · text: AD 155 · 170 YEARS BEFORE NICAEA |  |
| 17 | 72 % | -2.8 | -1.4 |  | " |  |
| 18 | 70 % | -0.2 | -1.3 | a Christian named | **shot 9:** Justin writing at a desk · text: ROME · AD 155 |  |
| 19 | 69 % | -1.9 | -1.2 | Justin described | " |  |
| 20 | 67 % | -0.4 | -1.1 | Sunday worship. | **shot 10:** a house church, a man reading aloud · text: "MEMOIRS OF THE APOSTLES" = THE GOSPELS |  |
| 21 | 67 % | -0.8 | -1.0 | They read the | " |  |
| 22 | 66 % | -1.1 | -1.0 | memoirs of the apostles, | " |  |
| 23 | 65 % | -1.4 | -0.9 | the Gospels, | " |  |
| 24 | 64 % | -0.5 | -0.8 | right beside | **shot 11:** two pages side by side, no person on screen · text: SIDE BY SIDE |  |
| 25 | 63 % | -0.8 | -0.8 | the prophets. | " |  |
| 26 | 62 % | +0.0 | -0.7 | Peter had already | **shot 12:** Peter writing |  |
| 27 | 62 % | -1.0 | -0.7 | called Paul's | **shot 13:** Paul's letters as scrolls, no person on screen · text: SCRIPTURE · 2 PETER 3:16 |  |
| 28 | 61 % | +0.0 | -0.6 | letters scripture. | " |  |
| 29 | 61 % | -1.0 | -0.6 | A few books | **shot 14:** shelves of books, some with question marks · text: NO VOTE NEEDED |  |
| 30 | 60 % | +0.0 | -0.5 | were debated for a | " |  |
| 31 | 60 % | -0.9 | -0.5 | while. Most | " |  |
| 32 | 60 % | +0.0 | -0.5 | never needed a vote. | " |  |
| 33 | 60 % | +0.0 | -0.4 | Then | **shot 15:** the map, a line from Rome to Alexandria · text: AD 367 |  |
| 34 | 60 % | -0.8 | -0.4 | in 367, | " |  |
| 35 | 59 % | +0.0 | -0.4 | a bishop | **shot 16:** Athanasius writing at night · text: ALEXANDRIA · AD 367 |  |
| 36 | 59 % | -1.2 | -0.4 | in Egypt named | " |  |
| 37 | 58 % | +0.1 | -0.3 | Athanasius | " |  |
| 38 | 58 % | +0.0 | -0.3 | listed the 27 | **shot 17:** the list of 27 books filling up, then a Bible of today · text: 27 |  |
| 39 | 58 % | -0.8 | -0.3 | books of the New | " |  |
| 40 | 57 % | +0.0 | -0.3 | Testament, the | " |  |
| 41 | 57 % | -0.1 | -0.2 | same 27 | " |  |
| 42 | 57 % | -1.0 | -0.2 | you have today. | " | COSTLY (2.9x) |
| 43 | 56 % | -0.9 | -0.2 | He didn't | **shot 18:** Athanasius close, writing | COSTLY (3.0x) |
| 44 | 55 % | +0.0 | -0.2 | vote the books in. | " |  |
| 45 | 55 % | +0.0 | -0.2 | He wrote | " |  |
| 46 | 55 % | -0.3 | -0.2 | down what the churches | **shot 19:** the map, lights for the churches · text: 155 to 367 |  |
| 47 | 54 % | -0.2 | -0.2 | had already been reading | " | COSTLY (3.9x) |
| 48 | 54 % | -1.4 | -0.1 | for 200 | " | COSTLY (7.5x) |
| 49 | 53 % | -1.8 | -0.1 | years. | " | COSTLY (11.1x) |

## 4. What the sheet shows

This curve moves in steps of 0.3 points, so marks look at three seconds at a time.

- **7 to 9 s, COSTLY** (-11.8 points where -5.4 was expected): said "Nicaea in 325,"; on screen shot 3: a hall of bishops voting, about ten small people; Constantine at the side (the first cut to a new place)
- **42 to 44 s, COSTLY** (-1.9 points where -0.4 was expected): said "you have today. He didn't"; on screen shot 17: the list of 27 books filling up, then a Bible of today
- **47 to 50 s, COSTLY** (-3.4 points where -0.5 was expected): said "had already been reading for 200 years."; on screen shot 19: the map, lights for the churches

## 5. The one change for the next video

The answer to the question on screen was given at 3.9 s. Between 4 and 8 s a quarter of the people still watching left (25.8 %; 15.0 to 18.2 % in our other three curves), while the voice went on to explain and the picture cut to a new hall and then to an empty town. Hold the answer back.

## 6. How to read this, and what it cannot say

- The curve counts only people who stayed past the first swipe. "Stayed to watch" is a separate number.
- A viewer who leaves at 14 s decided a second or two earlier. Read each mark together with the second before it.
- The curve cannot tell words from pictures. A costly second may be a weak line, a weak shot, or a cut.
- "On screen" was written by eye from one real frame a second. A change between two of those frames is placed to the nearest second.
- This curve was read in steps of 0.3 points. A sentence marked with a ? in section 2 is inside that reading error.
- One video is one video. A rule changes after three videos agree.
