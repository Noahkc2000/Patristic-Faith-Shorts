# Tall-frame picture measure: notes (2026-12-24)

Tool: `tools/qa_values.py`. New: `--patch`, `--ratio`, `--tall`, `--every`, `--self-test`. The old squint test is unchanged:
on three test frames the old and the new file printed the same text and saved the same pictures.
Nothing was rendered. The four finished videos were only read.

## How to run it
- `python tools/qa_values.py video.mp4 --tall --every 1.5`
- `python tools/qa_values.py frame.png --tall`
- `python tools/qa_values.py frame.png --patch "face:270,900,40" "wall:530,560,30" --ratio face wall`
- `python tools/qa_values.py --self-test` (12 checks)

## What each number is
The frame is shrunk to 270 x 480 and blurred a little. The caption band (y 62 to 72 %) is left out of every number.
- FLAT: share of the frame within 8 steps (CIE Lab distance, light and hue together) of its most common colour.
- SECOND: the same for what is left.
- RANGE: luma at the 5th and 95th percentile, and the gap.
- GROUPS: dark under 45, low-mid 45 to 100, high-mid 100 to 165, light over 165. A group counts at 8 % of the frame.
- DARK MASS: share darker than 45. "Gathered" = its two biggest shapes hold 60 % of it.
- BOTTOM: y 72 to 100 % (the brief said 66 to 100, but 66 to 72 lies under the captions). Its edges against y 20 to 58 %, and its own FLAT.
- DETAIL: edges in x 15 to 85 %, y 20 to 58 %, against the rest of the frame.

## Limits, and how they were chosen
| test | WARN when | why |
|---|---|---|
| FLAT | one tone 34 % or more, or two separate tones 40 % or more | A wall with a strong fall of light reaches 32 % in the self-test. One tone is 22 % at most in the fire frames. The lamp-lit tan room is 66 %. |
| RANGE | gap under 90 | The lowest seventh of the 130 frames. The night lane is 68. |
| GROUPS | fewer than 3 groups | A picture needs a dark, a middle and a light. |
| DARK | darks under 8 % AND lights under 15 % | Bright fire has no darks but is not grey. Darks alone would have failed 45 % of all frames, the best fire frames among them. |
| BOTTOM | one tone 50 % or more AND edges under 0.40 | Set so that Goliath 10.0 s (59 %, 0.36), judged empty, is caught. The margin is thin. |
| DETAIL | under 1.0 | The middle should hold more detail. It almost never warns, so it tells us little. |

Two exceptions in FLAT. A tone darker than luma 45 does not count (a big dark shape is a grouped dark).
Two neighbouring tones of one wall that slides from light to dark count once.
I changed the limits after the first run on the videos. So the five named frames are not an independent test.

## The five frames: what I saw, and what the tool says
- Nicholas 9.2 s: agree, one tan wall. WARN on FLAT, 66 %. Clear.
- Nicholas 31.0 s: agree, plain blue wall and floor. WARN on RANGE and BOTTOM. NOT on FLAT (28 %).
- Goliath 10.0 s: agree about the ground. The sky and the figure are strong. WARN on BOTTOM only, by a thin margin.
- Cana 16.0 s: partly agree. The wall is plain, but it has beam shadows and a dark edge. WARN on BOTTOM. NOT on FLAT (27 %).
- Furnace 26.0 s: PASS. **But this frame is not the fire.** It is a close shot of the king on his throne. The caption says "THE FIRE".
  The real fire frames: 0.0 to 7.5 s and 43.5 to 46.5 s all PASS. 30.0 to 33.0 s WARN on BOTTOM (a plain floor strip under the furnace mouth; 30.0 s on FLAT too).
  22.5 and 24.0 s (the furnace seen from outside) also WARN, on other tests.

**Plain answer:** all five came out WARN or PASS as judged. But FLAT, the test made for "one even wall", catches only one of the four.
The FLAT numbers of Nicholas 31.0, Goliath 10.0 and Cana 16.0 (28, 19, 27 %) sit in or just above the range of the fire frames (12 to 21 %).
People cover much of the wall, and the dark frame edge (vignette) splits it into several tones.

## Honest limits
1. FLAT misses an even wall behind people or under a vignette. The eye is still needed.
2. FLAT can give a false alarm. Furnace 9.0 s is a paved floor with joints, armour and a spear, and it WARNs on five tests. Thin joints are lost in the blur.
3. It measures the whole picture, not the background. A plain robe or a big face counts as an even tone.
4. A verse card or a white chart counts as an even tone (Cana 34.5 to 39.0 s: the card is 22 % of the frame. Cana 43.5 to 48.0 s: a plain chart on purpose).
5. Dark night scenes score low on RANGE and GROUPS even when that is right for the story.
6. Limits come from four videos of one channel. No outside picture was measured. It is not shown that a better score holds more viewers.

## How much words on screen disturb the numbers
Measured on 45 frames, with the caption band left out and then put back:
FLAT moves 1.8 points on average (6.2 at most). RANGE moves 2.8 (14 at most). The group count changed in 1 frame of 45. DARK moves 0.7 points (3.6 at most).
BOTTOM edges move 0.14 (0.40 at most) and BOTTOM flat 7 points (13 at most): that is as big as the limit itself, so leaving the band out matters most there.
Titles, labels and cards OUTSIDE the band are still counted. I did not measure how much they disturb.

## Proof: one pass and one fail, seen by eye
- Nicholas: 3.0 s PASS (Santa close up). 12.0 s WARN on five tests (the sleeping daughters in one tan corner, empty floor).
- Goliath: 28.5 s PASS (his face). 19.5 s WARN on FLAT, DARK, BOTTOM (David and Saul on pale even grass).
Picture of these and six more: `out/toptier/worlds/measure/pass_fail.jpg`.
Note: the labels on the `sheet_*.jpg` files in that folder are about 1.5 s too EARLY. Trust the tables, not those labels.

## Numbers
A share "WARN %" is the share of that video's frames that WARN on that test.

### The five named frames

| time | FLAT % (luma) | SECOND % (luma) | RANGE gap (5th-95th) | GROUPS (dark/low-mid/high-mid/light %) | DARK % | BOTTOM edges, flat % | DETAIL | verdict |
|---|---|---|---|---|---|---|---|---|
| nicholas 9.2 s | 66 (80) | 8 (15) | 105 (15-120) | 3 (14/77/9/0) | 14 gathered | 0.80, 73 | 2.04 | WARN FLAT |
| nicholas 31.0 s | 28 (87) | 27 (47) | 68 (35-103) | 3 (25/67/9/0) | 25 gathered | 0.27, 73 | 1.84 | WARN RANGE, BOTTOM |
| goliath 10.0 s | 19 (108) | 13 (140) | 164 (18-181) | 4 (11/21/58/10) | 11 gathered | 0.36, 59 | 1.98 | WARN BOTTOM |
| cana 16.0 s | 27 (76) | 15 (152) | 147 (30-177) | 3 (23/42/29/6) | 23 scattered | 0.22, 55 | 1.89 | WARN BOTTOM |
| furnace 26.0 s | 43 (13) | 12 (44) | 141 (5-146) | 3 (70/16/11/2) | 70 gathered | 0.46, 37 | 2.41 | PASS |

### Summary of the four videos

| video | mean FLAT % | FLAT WARN % | RANGE | GROUPS | DARK | BOTTOM | DETAIL | any WARN % | mean RANGE gap | three worst frames |
|---|---|---|---|---|---|---|---|---|---|---|
| Nicholas | 31 | 35 | 32 | 23 | 19 | 45 | 0 | 58 | 124 | 12.0 s (FLAT, RANGE, GROUPS, DARK, BOTTOM); 27.0 s (FLAT, RANGE, GROUPS, DARK, BOTTOM); 25.5 s (FLAT, RANGE, GROUPS, DARK, BOTTOM) |
| Furnace | 20 | 16 | 3 | 6 | 9 | 25 | 3 | 31 | 160 | 9.0 s (FLAT, RANGE, GROUPS, DARK, BOTTOM); 22.5 s (FLAT, GROUPS, DARK); 30.0 s (FLAT, BOTTOM) |
| Goliath | 23 | 35 | 12 | 12 | 29 | 35 | 6 | 71 | 126 | 25.5 s (FLAT, RANGE, GROUPS, DARK); 21.0 s (FLAT, DARK, BOTTOM); 19.5 s (FLAT, DARK, BOTTOM) |
| Cana | 32 | 55 | 9 | 24 | 6 | 67 | 0 | 70 | 135 | 46.5 s (FLAT, RANGE, GROUPS, BOTTOM); 43.5 s (FLAT, RANGE, GROUPS, BOTTOM); 45.0 s (FLAT, RANGE, GROUPS, BOTTOM) |

### Nicholas (out/nicholas/nicholas_v5_final.mp4)

| time | FLAT % (luma) | SECOND % (luma) | RANGE gap (5th-95th) | GROUPS (dark/low-mid/high-mid/light %) | DARK % | BOTTOM edges, flat % | DETAIL | verdict |
|---|---|---|---|---|---|---|---|---|
| 0.0 | 9 (14) | 7 (54) | 189 (14-203) | 4 (31/39/21/9) | 31 scattered | 0.71, 20 | 1.05 | PASS |
| 1.5 | 8 (14) | 7 (40) | 194 (14-208) | 4 (30/41/20/9) | 30 scattered | 0.69, 21 | 1.14 | PASS |
| 3.0 | 12 (54) | 8 (61) | 179 (17-196) | 3 (37/38/19/7) | 37 gathered | 0.63, 22 | 1.41 | PASS |
| 4.5 | 12 (52) | 8 (60) | 192 (16-208) | 4 (36/36/17/10) | 36 gathered | 0.65, 22 | 1.25 | PASS |
| 6.0 | 34 (63) | 12 (99) | 150 (32-182) | 3 (11/55/26/8) | 11 gathered | 0.17, 76 | 2.05 | WARN BOTTOM |
| 7.5 | 33 (49) | 27 (105) | 101 (14-115) | 3 (40/37/23/1) | 40 gathered | 0.00, 91 | 1.87 | WARN FLAT, BOTTOM |
| 9.0 | 65 (82) | 8 (33) | 101 (18-118) | 3 (14/77/9/0) | 14 gathered | 0.73, 76 | 2.02 | WARN FLAT |
| 10.5 | 29 (72) | 26 (134) | 106 (43-149) | 2 (6/46/48/0) | 6 gathered | 0.24, 75 | 2.21 | WARN GROUPS, DARK, BOTTOM |
| 12.0 | 38 (73) | 25 (135) | 87 (63-150) | 2 (0/54/44/1) | 0 - | 0.00, 77 | 3.07 | WARN FLAT, RANGE, GROUPS, DARK, BOTTOM |
| 13.5 | 24 (165) | 17 (35) | 175 (20-194) | 4 (24/23/28/25) | 24 gathered | 1.04, 28 | 1.77 | PASS |
| 15.0 | 44 (92) | 37 (58) | 71 (33-104) | 3 (13/74/13/0) | 13 scattered | 0.38, 85 | 1.84 | WARN FLAT, RANGE, BOTTOM |
| 16.5 | 64 (51) | 14 (77) | 82 (34-116) | 2 (18/75/7/0) | 18 gathered | 0.02, 83 | 3.90 | WARN FLAT, RANGE, GROUPS, BOTTOM |
| 18.0 | 30 (62) | 16 (116) | 119 (36-154) | 3 (10/55/35/0) | 10 scattered | 0.48, 75 | 2.83 | PASS |
| 19.5 | 31 (104) | 27 (143) | 146 (25-171) | 2 (7/31/55/7) | 7 gathered | 0.11, 69 | 3.17 | WARN GROUPS, DARK, BOTTOM |
| 21.0 | 51 (50) | 15 (60) | 87 (34-121) | 3 (19/70/11/0) | 19 gathered | 0.01, 45 | 7.58 | WARN FLAT, RANGE |
| 22.5 | 32 (100) | 22 (135) | 127 (25-152) | 3 (14/44/40/1) | 14 gathered | 0.00, 72 | 3.57 | WARN BOTTOM |
| 24.0 | 61 (78) | 17 (116) | 115 (31-147) | 3 (8/66/25/0) | 8 gathered | 0.18, 85 | 3.71 | WARN FLAT, BOTTOM |
| 25.5 | 37 (53) | 27 (77) | 72 (45-116) | 2 (6/69/25/0) | 6 gathered | 0.00, 75 | 2.92 | WARN FLAT, RANGE, GROUPS, DARK, BOTTOM |
| 27.0 | 37 (94) | 32 (62) | 69 (45-114) | 2 (5/71/24/0) | 5 gathered | 0.00, 61 | 3.78 | WARN FLAT, RANGE, GROUPS, DARK, BOTTOM |
| 28.5 | 36 (93) | 30 (58) | 73 (45-117) | 2 (5/71/24/0) | 5 gathered | 0.00, 62 | 3.72 | WARN FLAT, RANGE, GROUPS, DARK, BOTTOM |
| 30.0 | 33 (59) | 20 (89) | 85 (34-120) | 3 (15/70/15/0) | 15 gathered | 0.34, 77 | 2.20 | WARN RANGE, BOTTOM |
| 31.5 | 26 (88) | 24 (47) | 73 (33-107) | 3 (15/75/10/0) | 15 gathered | 0.37, 50 | 1.93 | WARN FLAT, RANGE |
| 33.0 | 30 (27) | 12 (84) | 128 (17-144) | 3 (39/42/18/0) | 39 gathered | 0.56, 53 | 1.63 | PASS |
| 34.5 | 25 (29) | 19 (100) | 110 (22-131) | 3 (31/48/21/0) | 31 gathered | 0.51, 39 | 1.40 | PASS |
| 36.0 | 32 (91) | 30 (52) | 74 (31-105) | 3 (22/62/16/0) | 22 gathered | 0.49, 75 | 1.64 | WARN RANGE |
| 37.5 | 28 (61) | 18 (26) | 109 (20-129) | 3 (24/54/22/0) | 24 gathered | 0.30, 61 | 2.35 | WARN BOTTOM |
| 39.0 | 23 (59) | 21 (26) | 107 (20-127) | 3 (29/51/20/0) | 29 gathered | 0.28, 40 | 2.38 | PASS |
| 40.5 | 23 (59) | 22 (26) | 109 (19-128) | 3 (30/51/19/0) | 30 gathered | 0.27, 39 | 2.52 | PASS |
| 42.0 | 23 (30) | 21 (55) | 211 (23-234) | 4 (27/36/16/21) | 27 gathered | 0.37, 45 | 1.69 | PASS |
| 43.5 | 17 (229) | 7 (14) | 220 (14-234) | 4 (28/29/18/25) | 28 gathered | 0.59, 16 | 1.50 | PASS |
| 45.0 | 10 (14) | 9 (127) | 169 (13-182) | 3 (32/38/22/8) | 32 scattered | 0.71, 20 | 1.41 | PASS |

### Furnace (out/furnace/furnace_v4_final.mp4)

| time | FLAT % (luma) | SECOND % (luma) | RANGE gap (5th-95th) | GROUPS (dark/low-mid/high-mid/light %) | DARK % | BOTTOM edges, flat % | DETAIL | verdict |
|---|---|---|---|---|---|---|---|---|
| 0.0 | 12 (20) | 8 (139) | 184 (19-203) | 4 (16/31/35/18) | 16 gathered | 0.37, 23 | 1.78 | PASS |
| 1.5 | 15 (21) | 9 (139) | 198 (18-216) | 4 (19/26/31/24) | 19 gathered | 0.46, 26 | 1.73 | PASS |
| 3.0 | 14 (156) | 12 (143) | 141 (61-202) | 3 (1/29/48/22) | 1 - | 0.74, 27 | 1.98 | PASS |
| 4.5 | 16 (87) | 12 (170) | 127 (57-184) | 3 (3/41/41/15) | 3 scattered | 0.44, 35 | 2.49 | PASS |
| 6.0 | 15 (59) | 12 (174) | 137 (46-183) | 3 (4/52/24/20) | 4 gathered | 0.48, 32 | 2.45 | PASS |
| 7.5 | 16 (58) | 10 (79) | 138 (45-183) | 3 (5/52/25/18) | 5 gathered | 0.37, 31 | 2.84 | PASS |
| 9.0 | 42 (118) | 18 (105) | 84 (62-146) | 2 (1/26/71/2) | 1 - | 0.29, 95 | 1.76 | WARN FLAT, RANGE, GROUPS, DARK, BOTTOM |
| 10.5 | 27 (47) | 14 (134) | 151 (42-193) | 4 (13/40/31/15) | 13 gathered | 0.27, 81 | 2.80 | WARN FLAT, BOTTOM |
| 12.0 | 28 (48) | 14 (138) | 153 (42-195) | 4 (13/39/33/14) | 13 gathered | 0.18, 85 | 3.72 | WARN FLAT, BOTTOM |
| 13.5 | 22 (106) | 13 (151) | 123 (88-211) | 3 (1/14/58/26) | 1 - | 0.12, 68 | 3.13 | WARN BOTTOM |
| 15.0 | 22 (106) | 14 (155) | 126 (82-208) | 3 (0/16/58/26) | 0 - | 0.50, 69 | 2.13 | PASS |
| 16.5 | 14 (43) | 14 (152) | 174 (6-181) | 4 (23/34/32/11) | 23 gathered | 0.43, 37 | 3.05 | PASS |
| 18.0 | 14 (42) | 14 (139) | 168 (6-174) | 4 (24/35/33/9) | 24 gathered | 0.39, 37 | 2.69 | PASS |
| 19.5 | 12 (117) | 11 (30) | 176 (28-204) | 4 (17/29/39/14) | 17 gathered | 0.62, 33 | 3.21 | PASS |
| 21.0 | 21 (16) | 16 (120) | 140 (15-155) | 3 (40/13/46/2) | 40 gathered | 0.42, 37 | 3.13 | PASS |
| 22.5 | 20 (74) | 20 (103) | 101 (46-147) | 2 (5/47/46/2) | 5 gathered | 0.94, 63 | 1.06 | WARN FLAT, GROUPS, DARK |
| 24.0 | 18 (99) | 18 (63) | 149 (34-183) | 4 (16/45/31/8) | 16 gathered | 1.35, 57 | 0.75 | WARN DETAIL |
| 25.5 | 43 (14) | 12 (31) | 140 (7-147) | 3 (70/18/10/2) | 70 gathered | 0.52, 38 | 2.23 | PASS |
| 27.0 | 39 (13) | 12 (29) | 140 (7-147) | 3 (68/17/12/3) | 68 gathered | 0.40, 38 | 2.67 | PASS |
| 28.5 | 25 (38) | 21 (56) | 120 (0-120) | 3 (51/37/10/1) | 51 gathered | 0.28, 72 | 2.43 | WARN BOTTOM |
| 30.0 | 21 (100) | 22 (105) | 146 (72-218) | 3 (0/35/43/22) | 0 - | 0.20, 67 | 2.11 | WARN FLAT, BOTTOM |
| 31.5 | 20 (100) | 15 (98) | 158 (72-230) | 3 (0/35/38/27) | 0 - | 0.23, 63 | 2.10 | WARN BOTTOM |
| 33.0 | 19 (93) | 15 (120) | 170 (58-228) | 3 (2/48/40/10) | 2 scattered | 0.12, 59 | 2.73 | WARN DARK, BOTTOM |
| 34.5 | 17 (83) | 12 (193) | 188 (59-247) | 3 (3/36/29/32) | 3 scattered | 0.29, 39 | 2.04 | PASS |
| 36.0 | 21 (11) | 16 (228) | 234 (0-234) | 4 (52/16/11/21) | 52 gathered | 0.53, 17 | 2.34 | PASS |
| 37.5 | 22 (11) | 16 (228) | 234 (0-234) | 4 (51/16/12/21) | 51 gathered | 0.54, 25 | 2.31 | PASS |
| 39.0 | 13 (11) | 13 (149) | 178 (9-187) | 4 (20/20/43/17) | 20 gathered | 0.49, 38 | 3.31 | PASS |
| 40.5 | 13 (90) | 10 (105) | 184 (37-221) | 4 (9/33/33/26) | 9 gathered | 0.61, 41 | 1.99 | PASS |
| 42.0 | 15 (12) | 11 (115) | 164 (9-174) | 4 (21/29/40/10) | 21 gathered | 0.44, 45 | 2.51 | PASS |
| 43.5 | 19 (33) | 10 (19) | 192 (19-211) | 4 (34/23/24/20) | 34 gathered | 0.50, 24 | 2.78 | PASS |
| 45.0 | 19 (36) | 12 (21) | 195 (19-214) | 4 (33/22/23/22) | 33 gathered | 0.49, 23 | 2.88 | PASS |
| 46.5 | 19 (36) | 12 (21) | 192 (19-211) | 4 (33/23/22/21) | 33 gathered | 0.46, 24 | 2.93 | PASS |

### Goliath (out/goliath/goliath_hook7_final.mp4)

| time | FLAT % (luma) | SECOND % (luma) | RANGE gap (5th-95th) | GROUPS (dark/low-mid/high-mid/light %) | DARK % | BOTTOM edges, flat % | DETAIL | verdict |
|---|---|---|---|---|---|---|---|---|
| 0.0 | 10 (155) | 9 (36) | 158 (31-189) | 4 (11/29/47/13) | 11 gathered | 1.08, 23 | 0.80 | WARN DETAIL |
| 1.5 | 13 (139) | 11 (149) | 144 (35-179) | 3 (8/36/47/9) | 8 scattered | 1.20, 28 | 0.77 | WARN DARK, DETAIL |
| 3.0 | 17 (101) | 9 (89) | 123 (42-166) | 2 (6/37/51/5) | 6 scattered | 0.64, 50 | 1.85 | WARN GROUPS, DARK |
| 4.5 | 22 (151) | 15 (157) | 144 (23-166) | 3 (13/26/55/5) | 13 gathered | 0.86, 42 | 1.14 | PASS |
| 6.0 | 23 (100) | 14 (140) | 119 (74-193) | 3 (0/31/54/14) | 0 - | 0.28, 74 | 2.97 | WARN DARK, BOTTOM |
| 7.5 | 17 (111) | 11 (122) | 162 (18-180) | 4 (13/23/54/9) | 13 gathered | 0.51, 55 | 1.81 | PASS |
| 9.0 | 22 (107) | 11 (138) | 173 (18-192) | 4 (10/17/58/14) | 10 gathered | 0.19, 70 | 2.65 | WARN BOTTOM |
| 10.5 | 19 (110) | 13 (143) | 164 (19-183) | 4 (11/19/59/11) | 11 gathered | 0.36, 61 | 1.95 | WARN BOTTOM |
| 12.0 | 29 (165) | 22 (104) | 92 (85-177) | 3 (1/14/60/26) | 1 - | 0.43, 70 | 2.94 | WARN FLAT |
| 13.5 | 31 (165) | 18 (136) | 100 (77-178) | 3 (1/13/61/25) | 1 scattered | 0.62, 50 | 2.59 | PASS |
| 15.0 | 19 (26) | 11 (50) | 121 (22-143) | 3 (23/49/27/2) | 23 gathered | 0.57, 35 | 1.63 | PASS |
| 16.5 | 26 (105) | 20 (158) | 128 (52-180) | 3 (2/26/51/21) | 2 scattered | 0.08, 75 | 4.11 | WARN FLAT, BOTTOM |
| 18.0 | 26 (106) | 22 (154) | 129 (51-180) | 3 (2/23/53/22) | 2 scattered | 0.11, 75 | 4.74 | WARN BOTTOM |
| 19.5 | 32 (156) | 28 (107) | 116 (53-169) | 3 (3/19/65/13) | 3 scattered | 0.01, 75 | 2.39 | WARN FLAT, DARK, BOTTOM |
| 21.0 | 31 (155) | 30 (108) | 117 (52-169) | 3 (3/20/66/12) | 3 scattered | 0.01, 74 | 2.71 | WARN FLAT, DARK, BOTTOM |
| 22.5 | 23 (104) | 20 (151) | 86 (87-172) | 3 (1/17/73/9) | 1 - | 0.66, 69 | 1.56 | WARN FLAT, RANGE, DARK |
| 24.0 | 23 (104) | 20 (151) | 89 (84-173) | 3 (1/18/71/10) | 1 - | 0.67, 69 | 1.43 | WARN FLAT, RANGE, DARK |
| 25.5 | 23 (104) | 20 (151) | 88 (82-170) | 2 (1/19/73/8) | 1 - | 0.62, 68 | 1.53 | WARN FLAT, RANGE, GROUPS, DARK |
| 27.0 | 22 (102) | 17 (164) | 114 (57-172) | 3 (3/32/54/12) | 3 gathered | 0.17, 60 | 2.98 | WARN DARK, BOTTOM |
| 28.5 | 12 (151) | 12 (104) | 136 (32-169) | 3 (12/32/50/6) | 12 gathered | 1.04, 36 | 1.30 | PASS |
| 30.0 | 13 (151) | 11 (39) | 135 (30-166) | 3 (14/35/46/5) | 14 gathered | 1.03, 26 | 1.13 | PASS |
| 31.5 | 25 (110) | 20 (155) | 125 (56-181) | 3 (3/13/64/20) | 3 gathered | 0.23, 76 | 2.95 | WARN BOTTOM |
| 33.0 | 20 (110) | 14 (205) | 140 (95-234) | 3 (0/10/51/38) | 0 - | 0.29, 62 | 2.83 | WARN BOTTOM |
| 34.5 | 28 (168) | 19 (145) | 121 (67-188) | 3 (1/18/52/28) | 1 scattered | 0.81, 35 | 2.15 | WARN FLAT |
| 36.0 | 28 (165) | 18 (137) | 127 (65-192) | 3 (2/17/54/27) | 2 scattered | 0.75, 34 | 2.15 | WARN FLAT |
| 37.5 | 18 (107) | 13 (162) | 139 (42-181) | 3 (6/19/54/22) | 6 gathered | 0.54, 53 | 1.96 | PASS |
| 39.0 | 30 (50) | 24 (78) | 77 (17-94) | 2 (39/57/3/1) | 39 gathered | 0.63, 46 | 1.79 | WARN RANGE, GROUPS |
| 40.5 | 20 (107) | 19 (154) | 121 (43-164) | 2 (6/24/66/5) | 6 scattered | 0.58, 62 | 2.23 | WARN GROUPS, DARK |
| 42.0 | 38 (164) | 31 (108) | 92 (82-174) | 3 (2/10/66/22) | 2 gathered | 0.07, 74 | 4.57 | WARN FLAT, BOTTOM |
| 43.5 | 36 (162) | 30 (108) | 131 (43-174) | 3 (5/12/64/19) | 5 scattered | 0.00, 74 | 3.45 | WARN FLAT, BOTTOM |
| 45.0 | 17 (107) | 15 (157) | 140 (38-178) | 3 (7/19/54/20) | 7 gathered | 0.84, 50 | 1.87 | PASS |
| 46.5 | 22 (108) | 21 (163) | 158 (20-178) | 4 (10/13/60/17) | 10 gathered | 0.70, 59 | 1.71 | WARN FLAT |
| 48.0 | 18 (108) | 12 (157) | 130 (46-176) | 3 (5/23/54/19) | 5 gathered | 0.75, 52 | 1.45 | PASS |
| 49.5 | 18 (109) | 14 (173) | 133 (43-176) | 3 (6/23/52/19) | 6 gathered | 0.77, 53 | 1.29 | PASS |

### Cana (out/cana/cana_v5.mp4)

| time | FLAT % (luma) | SECOND % (luma) | RANGE gap (5th-95th) | GROUPS (dark/low-mid/high-mid/light %) | DARK % | BOTTOM edges, flat % | DETAIL | verdict |
|---|---|---|---|---|---|---|---|---|
| 0.0 | 22 (164) | 17 (80) | 164 (24-188) | 4 (18/31/30/20) | 18 gathered | 0.54, 31 | 1.22 | PASS |
| 1.5 | 20 (164) | 17 (82) | 160 (26-187) | 4 (19/31/32/19) | 19 gathered | 0.49, 28 | 1.17 | PASS |
| 3.0 | 16 (45) | 13 (119) | 168 (27-195) | 4 (23/24/35/17) | 23 gathered | 0.29, 37 | 1.67 | PASS |
| 4.5 | 56 (223) | 31 (163) | 110 (125-235) | 2 (0/2/24/74) | 0 - | 0.37, 91 | 3.41 | WARN FLAT, GROUPS, BOTTOM |
| 6.0 | 53 (223) | 30 (161) | 123 (112-235) | 2 (0/3/26/70) | 0 - | 0.34, 88 | 3.19 | WARN FLAT, GROUPS, BOTTOM |
| 7.5 | 30 (71) | 26 (208) | 161 (59-220) | 3 (1/41/24/34) | 1 - | 0.00, 83 | 3.03 | WARN FLAT, BOTTOM |
| 9.0 | 31 (78) | 26 (208) | 153 (67-220) | 3 (1/39/26/34) | 1 - | 0.00, 81 | 2.94 | WARN FLAT, BOTTOM |
| 10.5 | 30 (78) | 26 (205) | 153 (66-219) | 3 (1/38/27/34) | 1 gathered | 0.00, 80 | 3.21 | WARN FLAT, BOTTOM |
| 12.0 | 41 (122) | 28 (75) | 110 (35-145) | 2 (7/36/56/0) | 7 gathered | 0.89, 71 | 1.47 | WARN FLAT, GROUPS, DARK |
| 13.5 | 31 (56) | 20 (83) | 136 (26-162) | 3 (23/53/23/2) | 23 scattered | 0.57, 73 | 2.41 | PASS |
| 15.0 | 28 (77) | 16 (154) | 144 (32-176) | 3 (20/44/30/6) | 20 scattered | 0.22, 61 | 1.95 | WARN BOTTOM |
| 16.5 | 27 (77) | 15 (154) | 150 (31-180) | 3 (23/41/29/7) | 23 scattered | 0.23, 51 | 1.88 | WARN BOTTOM |
| 18.0 | 22 (80) | 20 (152) | 131 (35-166) | 3 (15/40/38/7) | 15 gathered | 0.17, 54 | 3.52 | WARN BOTTOM |
| 19.5 | 24 (82) | 18 (120) | 145 (33-178) | 3 (18/43/32/7) | 18 gathered | 0.15, 53 | 3.44 | WARN BOTTOM |
| 21.0 | 42 (131) | 25 (99) | 105 (90-195) | 3 (0/18/64/19) | 0 - | 0.31, 86 | 1.88 | WARN FLAT, BOTTOM |
| 22.5 | 27 (78) | 17 (161) | 141 (31-171) | 4 (9/40/40/11) | 9 gathered | 0.38, 67 | 1.96 | WARN BOTTOM |
| 24.0 | 22 (61) | 16 (159) | 151 (11-162) | 3 (24/41/32/3) | 24 gathered | 0.99, 30 | 1.39 | PASS |
| 25.5 | 18 (85) | 16 (56) | 135 (26-161) | 3 (21/41/37/1) | 21 scattered | 0.77, 46 | 1.55 | PASS |
| 27.0 | 19 (85) | 15 (56) | 134 (27-161) | 3 (20/42/37/1) | 20 scattered | 0.80, 51 | 1.27 | PASS |
| 28.5 | 20 (73) | 15 (102) | 135 (26-161) | 3 (20/43/36/1) | 20 scattered | 0.72, 55 | 1.26 | PASS |
| 30.0 | 46 (123) | 16 (152) | 140 (40-180) | 4 (9/12/71/8) | 9 gathered | 0.05, 72 | 3.44 | WARN FLAT, BOTTOM |
| 31.5 | 24 (144) | 14 (58) | 155 (27-181) | 3 (27/30/37/6) | 27 gathered | 0.62, 33 | 1.24 | PASS |
| 33.0 | 22 (137) | 18 (58) | 170 (25-195) | 4 (28/31/31/9) | 28 gathered | 0.72, 32 | 1.40 | PASS |
| 34.5 | 30 (92) | 22 (227) | 151 (84-234) | 3 (0/27/23/50) | 0 - | 0.20, 85 | 2.70 | WARN FLAT, BOTTOM |
| 36.0 | 30 (92) | 22 (227) | 151 (84-234) | 3 (0/27/24/49) | 0 - | 0.19, 84 | 2.80 | WARN FLAT, BOTTOM |
| 37.5 | 30 (93) | 22 (227) | 150 (84-234) | 3 (0/27/25/48) | 0 - | 0.18, 83 | 2.84 | WARN FLAT, BOTTOM |
| 39.0 | 28 (101) | 22 (227) | 146 (88-234) | 3 (0/19/32/48) | 0 - | 0.22, 76 | 2.67 | WARN FLAT, BOTTOM |
| 40.5 | 35 (83) | 16 (118) | 123 (42-165) | 2 (6/60/28/5) | 6 gathered | 0.07, 77 | 2.54 | WARN FLAT, GROUPS, DARK, BOTTOM |
| 42.0 | 35 (82) | 14 (117) | 130 (41-171) | 3 (8/61/25/5) | 8 gathered | 0.07, 79 | 2.43 | WARN FLAT, BOTTOM |
| 43.5 | 43 (220) | 36 (176) | 88 (138-226) | 2 (0/1/19/81) | 0 - | 0.00, 93 | 2.66 | WARN FLAT, RANGE, GROUPS, BOTTOM |
| 45.0 | 42 (220) | 39 (175) | 81 (145-226) | 2 (0/0/19/81) | 0 - | 0.00, 93 | 5.83 | WARN FLAT, RANGE, GROUPS, BOTTOM |
| 46.5 | 51 (221) | 36 (175) | 73 (153-226) | 2 (0/0/15/85) | 0 - | 0.00, 93 | 1.04 | WARN FLAT, RANGE, GROUPS, BOTTOM |
| 48.0 | 44 (182) | 22 (216) | 100 (123-223) | 2 (0/0/30/70) | 0 - | 0.00, 92 | 4.69 | WARN FLAT, GROUPS, BOTTOM |
