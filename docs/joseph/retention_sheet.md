# Retention sheet: Joseph (the man who never speaks)

Version v2 (out/joseph_v2.mp4) · uploaded 2026-12-10 · numbers read 2026-12-14 · 42 s

| Stayed to watch | Average viewed | Views | Kept from 7 s to the end | Start of the curve |
|---|---|---|---|---|
| 70.3 % | 87.5 % | ? | 62 % | 167 % |

Which file is live, settled 2026-12-24: the owner's own screen recording (2026-12-13) plays the v2 opening, eyes closed in the dark with word captions and no headline, so v2 was uploaded, not v3.

## 1. The verdict (tools/diagnose_retention.py)

- WORKING opening
- LOOP / REWATCH

### The same stretches as in every other video

Lost = points. Share = the part of the people still watching at the start of the stretch who are gone at its end (this is the number to compare between videos). Trend = what this video's own falling trend, fitted to its curve after 7 s (a sudden fall in the final second is left out of the fit), would lose there.

| Stretch | Watching | Lost | Share | Trend |
|---|---|---|---|---|
| first 2 s (0 to 2 s) | 167 % to 143 % | 24.3 | 14.5 % |  |
| 2 to 7 s (2 to 7 s) | 143 % to 112 % | 30.7 | 21.5 % |  |
| 4 to 8 s (4 to 8 s) | 130 % to 107 % | 23.7 | 18.2 % |  |
| 7 s to the end (7 to 42 s) | 112 % to 69 % | 43.5 | 38.8 % | 41.3 |
| last 40 % (25.2 to 42 s) | 77 % to 69 % | 8.0 | 10.5 % | 7.2 |
| last 12 s (30 to 42 s) | 73 % to 69 % | 4.8 | 6.5 % | 4.1 |
| last 4 s (38 to 42 s) | 69 % to 69 % | 0.7 | 1.0 % | 0.9 |
| last 4 s without the final second (38 to 41 s) | 69 % to 69 % | 0.0 | 0.0 % | 0.7 |
| final second (41 to 42 s) | 69 % to 69 % | 0.7 | 1.0 % | 0.2 |

## 2. Sentence by sentence (tools/script_curve.py)

Loss against what the video's own falling trend expects at that moment: 1.0 = as expected, 1.4 or more = COSTLY, 0.6 or less = holds.

| # | From | Sentence | Lost | Against the trend | |
|---|---|---|---|---|---|
| 1 | 0.1 s | The man who raised Jesus never speaks, not one sentence anywhere in the Bible. | 29.7 % |  | hook |
| 2 | 5.9 s | Joseph's bride-to-be is pregnant, not by him. | 12.5 % |  | hook |
| 3 | 9.2 s | He plans to quietly call it off. | 5.5 % | 0.82x |  |
| 4 | 11.4 s | An angel says, "Take Mary as your wife." | 7.0 % | 0.92x |  |
| 5 | 14.6 s | He wakes up and does it. | 2.8 % | 0.77x |  |
| 6 | 16.5 s | Herod wants the child dead. | 2.1 % | 0.8x |  |
| 7 | 18.0 s | "Flee to Egypt." | 3.6 % | 1.43x | costly? |
| 8 | 19.8 s | He gets up that same night. | 3.7 % | 1.54x | costly? |
| 9 | 21.6 s | Herod dies. | 1.0 % | 1.14x |  |
| 10 | 22.4 s | "Go home." | 1.4 % | 0.99x |  |
| 11 | 23.7 s | He gets up. | 0.2 % | 0.26x | holds? |
| 12 | 24.7 s | Three times Matthew writes the same words, "He got up." | 4.4 % | 1.27x |  |
| 13 | 28.9 s | Even when Jesus goes missing at 12, it's Mary who speaks. | 1.9 % | 0.73x |  |
| 14 | 32.9 s | He doesn't say what he believes, he just gets up. | 2.9 % | 1.59x | costly? |
| 15 | 36.2 s | But the Bible does give him one word, the name he gave the boy, Jesus. | 1.2 % | 0.51x | holds? |

## 3. Second by second

A new shot is written in the second it starts (written by eye from the strip of real frames); `"` means the same shot is still on screen.

One frame a second, in rows of ten: ![strip](retention_strip.jpg)

| Second | Watching | Change | Trend expects | Said | On screen | |
|---|---|---|---|---|---|---|
| 0 | 167 % | -13.0 |  | The man who raised | **shot 1:** Joseph's face close in the dark; his eyes open at about 1 s · text: word captions only | hook |
| 1 | 154 % | -11.3 |  | Jesus never | " | hook |
| 2 | 143 % | -7.3 |  | speaks, not | **shot 2:** Joseph standing with the donkey at night (the first cut keeps him) | hook |
| 3 | 136 % | -5.2 |  | one sentence | **shot 3:** the WHO SPEAKS? list, no person on screen · text: Mary, Zechariah, Elizabeth, the shepherds ticked; JOSEPH 0 WORDS | hook |
| 4 | 130 % | -8.9 |  | anywhere in | " | hook |
| 5 | 121 % | -5.9 |  | the Bible. Joseph's | **shot 4:** Mary, over Joseph's shoulder · text: MATTHEW 1:18 | hook |
| 6 | 116 % | -3.4 |  | bride-to-be | " | hook |
| 7 | 112 % | -5.5 | -3.5 | is pregnant, | " |  |
| 8 | 107 % | -4.2 | -3.2 | not by him. | **shot 5:** Joseph's face close, workshop |  |
| 9 | 102 % | -2.7 | -3.0 | He plans to quietly | **shot 6:** Joseph sitting up in bed at night |  |
| 10 | 100 % | -2.5 | -2.7 | call it off. | " |  |
| 11 | 97 % | -2.4 | -2.5 | An angel | **shot 7:** Joseph asleep, the angel beside him · text: AN ANGEL · MATTHEW 1:20 |  |
| 12 | 95 % | -1.4 | -2.3 | says, "Take | " |  |
| 13 | 93 % | -2.7 | -2.1 | Mary as your wife." | " |  |
| 14 | 91 % | -2.1 | -1.9 | He wakes | **shot 8:** Joseph's face close, awake |  |
| 15 | 89 % | -0.7 | -1.8 | up and does it. | **shot 9:** Joseph and Mary from behind, going into the house |  |
| 16 | 88 % | -2.0 | -1.6 | Herod wants | **shot 10:** a night hill and a line of torches · text: HEROD THE GREAT · MATTHEW 2:13 |  |
| 17 | 86 % | -0.7 | -1.5 | the child dead. | " |  |
| 18 | 85 % | -2.1 | -1.4 | "Flee to | **shot 11:** the map, the road to Egypt · text: MATTHEW 2:13 |  |
| 19 | 83 % | -1.4 | -1.3 | Egypt." He gets | **shot 12:** the yard at night: Mary with the child, Joseph, the donkey · text: MATTHEW 2:14 |  |
| 20 | 82 % | -2.0 | -1.2 | up that same night. | " |  |
| 21 | 80 % | -1.1 | -1.1 | Herod dies. | **shot 13:** Herod's crown on a dark floor |  |
| 22 | 79 % | -1.0 | -1.0 | "Go | **shot 14:** Egypt at night: Joseph asleep, the angel; then he gets up · text: EGYPT · AN ANGEL · MATTHEW 2:19–21 |  |
| 23 | 78 % | -0.7 | -0.9 | home." He gets | " |  |
| 24 | 77 % | +0.0 | -0.8 | up. Three | **shot 15:** the page MATTHEW, no person on screen · text: HE GOT UP, three times |  |
| 25 | 77 % | -1.4 | -0.8 | times Matthew | " |  |
| 26 | 76 % | +0.0 | -0.7 | writes the same words, | " |  |
| 27 | 76 % | -1.0 | -0.7 | "He | " |  |
| 28 | 74 % | -1.1 | -0.6 | got up." Even | **shot 16:** the Temple court in daylight: Mary speaks, Joseph silent beside her · text: LUKE 2:48 · "Son, why have you treated us so?" |  |
| 29 | 73 % | +0.0 | -0.6 | when Jesus goes | " |  |
| 30 | 73 % | -1.3 | -0.5 | missing at 12, | " |  |
| 31 | 72 % | +0.0 | -0.5 | it's Mary who | " |  |
| 32 | 72 % | +0.0 | -0.4 | speaks. He doesn't | **shot 17:** Joseph planing a beam at the bench |  |
| 33 | 72 % | -0.7 | -0.4 | say what he believes, | " |  |
| 34 | 71 % | +0.0 | -0.4 | he just | **shot 18:** Joseph gets up from his bed |  |
| 35 | 71 % | -1.4 | -0.3 | gets up. | " |  |
| 36 | 70 % | +0.0 | -0.3 | But the Bible does | **shot 19:** the stable: Mary, Joseph, the child in the manger · text: MATTHEW 1:25 |  |
| 37 | 70 % | -0.7 | -0.3 | give him one | " |  |
| 38 | 69 % | +0.0 | -0.3 | word, the name | **shot 20:** Joseph close by the manger; his lips move once · text: JESUS = "THE LORD SAVES" |  |
| 39 | 69 % | +0.0 | -0.2 | he gave the boy, | " |  |
| 40 | 69 % | +0.0 | -0.2 | Jesus. | " |  |
| 41 | 69 % | -0.7 | -0.2 |  | " |  |

## 4. What the sheet shows

This curve moves in steps of 0.7 points, so marks look at three seconds at a time.

- No stretch after the hook lost clearly more than the trend expects.

## 5. The one change for the next video

Nothing in Joseph's curve stands out beyond the way the graph was read (steps of 0.7 points), so no change is taken from this video. It lost only 6.5 % of the people still watching in its last 12 s, the least of our four curves; the curve cannot say why.

## 6. How to read this, and what it cannot say

- The curve counts only people who stayed past the first swipe. "Stayed to watch" is a separate number.
- A viewer who leaves at 14 s decided a second or two earlier. Read each mark together with the second before it.
- The curve cannot tell words from pictures. A costly second may be a weak line, a weak shot, or a cut.
- "On screen" was written by eye from one real frame a second. A change between two of those frames is placed to the nearest second.
- This curve was read in steps of 0.7 points. A sentence marked with a ? in section 2 is inside that reading error.
- One video is one video. A rule changes after three videos agree.
