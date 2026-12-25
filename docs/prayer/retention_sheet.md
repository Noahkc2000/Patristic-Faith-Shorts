# Retention sheet: Prayer

Version v3 · uploaded 2026-12-06 · numbers read 2026-12-09 · 52 s

| Stayed to watch | Average viewed | Views | Kept from 7 s to the end | Start of the curve |
|---|---|---|---|---|
| 63.3 % | 81.0 % | ? | 42 % | 149 % |

The curve was read again from the owner's screen recording and kept as a file on 2026-12-24. CORRECTION: the older note said 23 points were lost after "It didn't." (47.5 s). The curve is level from 48 to 51 s (57.6 to 56.4); 21.5 of the 22.7 points fall in the FINAL SECOND, from about 51.3 s, on the last two words. Average viewed is 0:42 of 0:52, so 81 % to the nearest second.

## 1. The verdict (tools/diagnose_retention.py)

- HOOK (frame 0) is the constraint
- SLOW BLEED
- END DROP
- LOOP / REWATCH

### The same stretches as in every other video

Lost = points. Share = the part of the people still watching at the start of the stretch who are gone at its end (this is the number to compare between videos). Trend = what this video's own falling trend, fitted to its curve after 7 s (a sudden fall in the final second is left out of the fit), would lose there.

| Stretch | Watching | Lost | Share | Trend |
|---|---|---|---|---|
| first 2 s (0 to 2 s) | 149 % to 127 % | 22.3 | 14.9 % |  |
| 2 to 7 s (2 to 7 s) | 127 % to 103 % | 23.7 | 18.6 % |  |
| 4 to 8 s (4 to 8 s) | 119 % to 101 % | 17.8 | 15.0 % |  |
| 7 s to the end (7 to 52 s) | 103 % to 35 % | 68.5 | 66.2 % | 43.5 |
| last 40 % (31.2 to 52 s) | 71 % to 35 % | 35.8 | 50.6 % | 13.3 |
| last 12 s (40 to 52 s) | 65 % to 35 % | 30.2 | 46.4 % | 6.7 |
| last 4 s (48 to 52 s) | 58 % to 35 % | 22.7 | 39.4 % | 2.0 |
| last 4 s without the final second (48 to 51 s) | 58 % to 56 % | 1.2 | 2.1 % | 1.5 |
| final second (51 to 52 s) | 56 % to 35 % | 21.5 | 38.1 % | 0.5 |

## 2. Sentence by sentence (tools/script_curve.py)

Loss against what the video's own falling trend expects at that moment: 1.0 = as expected, 1.4 or more = COSTLY, 0.6 or less = holds.

| # | From | Sentence | Lost | Against the trend | |
|---|---|---|---|---|---|
| 1 | 0.1 s | God said no to Jesus. | 15.0 % |  | hook |
| 2 | 2.3 s | The night before the cross in Gethsemane, he fell on his face and begged, "Father, if it is possible, let this cup pass from me. | 24.5 % |  | hook |
| 3 | 11.1 s | Nevertheless, not as I will, but as you will." | 8.3 % | 1.41x | COSTLY |
| 4 | 14.7 s | Three times he prayed it. | 2.2 % | 0.81x |  |
| 5 | 16.6 s | Years later, Paul begged God three times to take away his thorn in the flesh. | 4.3 % | 0.59x | holds |
| 6 | 22.0 s | Same answer, no. | 2.3 % | 0.97x |  |
| 7 | 23.9 s | Instead, God told him, "My grace is sufficient for you, for my power is made perfect in weakness." | 10.5 % | 1.22x |  |
| 8 | 30.9 s | So was Jesus ignored? | 2.4 % | 1.02x |  |
| 9 | 32.8 s | Hebrews says he prayed with loud cries and tears, and he was heard. | 5.5 % | 0.85x |  |
| 10 | 38.1 s | Yet hours later, they nailed him to a cross. | 2.0 % | 0.52x | holds |
| 11 | 41.3 s | God didn't save him from death, he saved him out of it. | 2.9 % | 0.61x |  |
| 12 | 45.2 s | "Let this cup pass from me." | 6.6 % | 2.38x | COSTLY |
| 13 | 47.5 s | It didn't. | 1.3 % | 1.25x |  |
| 14 | 48.4 s | And that no is the reason you can be saved. | 24.4 % | 6.43x | COSTLY |

## 3. Second by second

A new shot is written in the second it starts (written by eye from the strip of real frames); `"` means the same shot is still on screen.

One frame a second, in rows of ten: ![strip](retention_strip.jpg)

| Second | Watching | Change | Trend expects | Said | On screen | |
|---|---|---|---|---|---|---|
| 0 | 149 % | -13.3 |  | God said no | **shot 1:** Jesus kneeling at a rock under the moon · text: word captions only | hook |
| 1 | 136 % | -9.0 |  | to Jesus. | " | hook |
| 2 | 127 % | -5.0 |  | The night before the | **shot 2:** the garden from far away, Jesus small (the first cut keeps him) · text: GETHSEMANE | hook |
| 3 | 122 % | -3.4 |  | cross in Gethsemane, | " | hook |
| 4 | 119 % | -6.9 |  | he | **shot 3:** Jesus at the rock, closer; head goes down | hook |
| 5 | 112 % | -4.6 |  | fell on his face | " | hook |
| 6 | 107 % | -3.8 |  | and begged, | " | hook |
| 7 | 103 % | -2.5 | -1.7 | "Father, if | **shot 4:** his face close · text: MATTHEW 26:39 |  |
| 8 | 101 % | -2.1 | -1.7 | it is possible, | " |  |
| 9 | 99 % | -2.5 | -1.6 | let this cup | **shot 5:** his face, the cup in the sky · text: MATTHEW 26:39 |  |
| 10 | 96 % | -1.1 | -1.6 | pass from me. | " |  |
| 11 | 95 % | -2.7 | -1.5 | Nevertheless, | **shot 6:** Jesus at the rock, the cup fades · text: MATTHEW 26:39 |  |
| 12 | 92 % | -1.5 | -1.5 | not as I will, | " | COSTLY (1.6x) |
| 13 | 91 % | -2.8 | -1.4 | but as you | **shot 7:** his face close |  |
| 14 | 88 % | -1.9 | -1.4 | will." Three | **shot 8:** the garden from far away · text: 1x, 2x, 3x · MATTHEW 26:44 |  |
| 15 | 86 % | -0.9 | -1.4 | times he prayed | " |  |
| 16 | 85 % | -0.8 | -1.3 | it. Years later, | **shot 9:** Paul praying in a stone room (a new place, a new person) · text: 2 CORINTHIANS 12:8 |  |
| 17 | 85 % | -0.8 | -1.3 | Paul begged | " |  |
| 18 | 84 % | -0.9 | -1.2 | God three times | **shot 10:** Paul closer · text: 1x, 2x, 3x |  |
| 19 | 83 % | -0.7 | -1.2 | to take away | " |  |
| 20 | 82 % | -0.9 | -1.2 | his thorn in | " |  |
| 21 | 81 % | +0.0 | -1.1 | the flesh. | " |  |
| 22 | 81 % | -0.9 | -1.1 | Same answer, | **shot 11:** Jesus and Paul side by side · text: 3x · 3x |  |
| 23 | 80 % | -1.1 | -1.1 | no. Instead, | **shot 12:** Paul in his room, light comes in · text: 2 CORINTHIANS 12:9 |  |
| 24 | 79 % | -0.6 | -1.0 | God told | " |  |
| 25 | 79 % | +0.0 | -1.0 | him, "My | " |  |
| 26 | 79 % | -1.8 | -1.0 | grace is sufficient | " |  |
| 27 | 77 % | -1.7 | -1.0 | for you, for | " | COSTLY (1.8x) |
| 28 | 75 % | -1.7 | -0.9 | my power is made | " | COSTLY (1.5x) |
| 29 | 74 % | -0.9 | -0.9 | perfect in weakness." | " | COSTLY (1.6x) |
| 30 | 73 % | -1.7 | -0.9 | So | **shot 13:** the garden from far away, Jesus small |  |
| 31 | 71 % | -1.0 | -0.8 | was Jesus ignored? | " |  |
| 32 | 70 % | -0.6 | -0.8 | Hebrews | **shot 14:** his face very close · text: HEBREWS 5:7 |  |
| 33 | 69 % | -1.2 | -0.8 | says he prayed | " |  |
| 34 | 68 % | -1.1 | -0.8 | with loud cries | " |  |
| 35 | 67 % | -0.2 | -0.8 | and tears, | " |  |
| 36 | 67 % | -0.6 | -0.7 | and he | **shot 15:** Jesus at the rock, a beam of light · text: HEBREWS 5:7 |  |
| 37 | 66 % | -0.5 | -0.7 | was heard. | " |  |
| 38 | 66 % | -0.6 | -0.7 | Yet hours later, | " |  |
| 39 | 65 % | +0.0 | -0.7 | they nailed him | **shot 16:** Jesus on the cross in rain |  |
| 40 | 65 % | -0.8 | -0.7 | to a cross. | " |  |
| 41 | 64 % | +0.0 | -0.6 | God didn't save | **shot 17:** the tomb, the stone rolls away; dawn |  |
| 42 | 64 % | -0.8 | -0.6 | him from death, | " |  |
| 43 | 64 % | -0.3 | -0.6 | he saved him | " |  |
| 44 | 63 % | -0.6 | -0.6 | out of it. | " |  |
| 45 | 63 % | -0.6 | -0.6 | "Let this cup | **shot 18:** Jesus at the rock, the cup again | COSTLY (2.4x) |
| 46 | 62 % | -2.8 | -0.5 | pass from me." | " | COSTLY (3.1x) |
| 47 | 59 % | -1.6 | -0.5 | It didn't. | **shot 19:** Jesus stands up; the cup | COSTLY (2.8x) |
| 48 | 58 % | -0.1 | -0.5 | And that | **shot 20:** the risen Christ on the broken gates, with Adam and Eve |  |
| 49 | 58 % | -0.5 | -0.5 | no is the | " |  |
| 50 | 57 % | -0.6 | -0.5 | reason you can be | " | COSTLY (15.5x) |
| 51 | 56 % | -21.5 | -0.5 | saved. | " | COSTLY (23.1x) |

## 4. What the sheet shows

This curve moves in steps of 0.3 points, so marks look at three seconds at a time.

- **12 to 13 s, COSTLY** (-1.5 points where -1.5 was expected): said "not as I will,"; on screen shot 6: Jesus at the rock, the cup fades
- **27 to 30 s, COSTLY** (-4.3 points where -2.8 was expected): said "for you, for my power is made perfect in weakness.""; on screen shot 12: Paul in his room, light comes in
- **45 to 48 s, COSTLY** (-5.0 points where -1.6 was expected): said ""Let this cup pass from me." It didn't."; on screen shot 17: the tomb, the stone rolls away; dawn
- **50 to 52 s, COSTLY** (-22.1 points where -1.0 was expected): said "reason you can be saved."; on screen shot 20: the risen Christ on the broken gates, with Adam and Eve

## 5. The one change for the next video

The last 12 s, read in two parts. On "Let this cup pass from me." (45 to 47 s), the opening prayer said again before the payoff, about 4 points left, more than twice the trend. Then the curve is level through "It didn't." and most of the last line, and 38 % of the people still watching go in the final second, on "be saved.", over a wide, still, finished-looking picture. We cannot tell a swipe there from a clean finish, so on the next video read the final second by itself.

## 6. How to read this, and what it cannot say

- The curve counts only people who stayed past the first swipe. "Stayed to watch" is a separate number.
- A viewer who leaves at 14 s decided a second or two earlier. Read each mark together with the second before it.
- The curve cannot tell words from pictures. A costly second may be a weak line, a weak shot, or a cut.
- "On screen" was written by eye from one real frame a second. A change between two of those frames is placed to the nearest second.
- This curve was read in steps of 0.3 points. A sentence marked with a ? in section 2 is inside that reading error.
- One video is one video. A rule changes after three videos agree.
