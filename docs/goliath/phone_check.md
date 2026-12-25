# Phone check: goliath_hook8_final.mp4

Made by `python tools/qa_phone.py`. The cover shapes are a model of the YouTube app on an iPhone (tools/phone/geometry.py).

## Result

PASSED: 0 to fix, 21 to look at.

## To look at

- **FILE**: colour labels are pc, bt470bg, unknown, unknown: YouTube asks for limited range BT.709 with all four labels (tv, bt709, bt709, bt709) and has to guess the rest. Master the upload with the colour chain in the phone-screen skill (references/PIPELINE.md)
- **COVER**: caption "BRONZEARMOR" (read off the picture) at 3.3 s touches the button column: 6 px of it is under the button column (less than half a letter, 22 px)
- **COVER**: label "1SAMUEL17:16" (read off the picture) at 12.3 s touches the left edge of the screen: 8 px of it is cut off by the left edge of the screen (less than half a letter, 11 px)
- **COVER**: caption "NOBODYWENT" (read off the picture) at 15.3 s touches the button column: 14 px of it is under the button column (less than half a letter, 23 px)
- **COVER**: label "ALL BRONZE." (read off the picture) at 36.6 s touches the button column: 14 px of it is under the button column (less than half a letter, 26 px)
- **COVER**: caption "SHOUTED WHY" (read off the picture) at 46.8 s touches the button column: 8 px of it is under the button column (less than half a letter, 24 px)
- **COVER**: label "1SAMUEL17:11" (read off the picture) at 15.3 s is only 2 px from the left edge of the screen (keep 20 px clear)
- **COVER**: label "1SAMUEL17:38-39" (read off the picture) at 21.0 s is only 6 px from the left edge of the screen (keep 20 px clear)
- **COVER**: caption "ONESPOTBARE" (read off the picture) at 37.8 s is only 4 px from the button column (keep 12 px clear)
- **COVER**: 4 label texts are under the channel name and title in the worst case only (a 16:9 iPhone SE, whose layout is worked out and not measured, or an iPhone whose title runs to one more line); the deepest: "OFBRONZE" at 1.8 s, 32 px of it
- **SIZE**: 2 caption text(s) have capitals between 39 and 48 px (smallest: "WITH STICKS?"" at 27.6 s, 40.8 px; build to 48.4 or more): readable held close on a 6.1 inch iPhone, under the floor at 36 cm or on an iPhone SE
- **SIZE**: label "1Samuel17:5-7" (read off the picture) at 6.9 s: capitals 20 px = 1.4 mm on a 6.1 inch iPhone, 16 arcmin at 30 cm; the least for a label is 20 arcmin = 26 px
- **SIZE**: label "Goliath.1Samuel 17:43" (read off the picture) at 27.9 s: capitals 22 px = 1.4 mm on a 6.1 inch iPhone, 16 arcmin at 30 cm; the least for a label is 20 arcmin = 26 px
- **SIZE**: label "Goliathb.1Samuel17:43" (read off the picture) at 30.0 s: capitals 20 px = 1.4 mm on a 6.1 inch iPhone, 16 arcmin at 30 cm; the least for a label is 20 arcmin = 26 px
- **SIZE**: label "Israel's slingers" (read off the picture) at 32.7 s: capitals 20 px = 1.4 mm on a 6.1 inch iPhone, 16 arcmin at 30 cm; the least for a label is 20 arcmin = 26 px
- **SIZE**: 9 label text(s) have capitals between 26 and 32 px (smallest: "GEAR" at 9.0 s, 28.4 px; build to 32.3 or more): readable held close on a 6.1 inch iPhone, under the floor at 36 cm or on an iPhone SE
- **CONTRAST**: key "BAY6" (read off the picture) at 12.9 s: 4.3:1 against what touches the letters (passes the 3:1 least, under the 4.5:1 asked of body text); 2.9:1 outdoors in shade
- **CONTRAST**: label "Israel's slingers" (read off the picture) at 33.6 s: nothing in its box stands out by more than 1.9:1, so the letters cannot be told from what is behind them (the least is 3:1, body text needs 4.5:1)
- **CONTRAST**: label "Goliathb.1Samuel17:43" (read off the picture) at 30.3 s: in its weakest part the letters stand out only 2.3:1 from what touches them once the picture is softened as a small stream softens it, though the strongest contrast in the box is 5.2:1 (its strokes are thin for 20 px capitals, and thin strokes go grey as soon as the picture is softened: make it bolder or bigger): look at the crop
- **CONTRAST**: label "1Samuel17:5-7" (read off the picture) at 10.2 s: in its weakest part the letters stand out only 2.8:1 from what touches them once the picture is softened as a small stream softens it, though the strongest contrast in the box is 5.3:1 (its strokes are thin for 20 px capitals, and thin strokes go grey as soon as the picture is softened: make it bolder or bigger): look at the crop
- **FACE**: a face (head 323 px wide) is under the button column for 1.5 s from 9.6 s (up to 31 % of the face)

## The numbers

```
FILE     h264 High, 5.5 Mbit/s, yuvj420p (YouTube suggests 8 Mbit/s for 1080p at 30 frames a second; ours is set by quality, not by rate)
READER   words read off the picture by rapidocr, three times a second (the probe file holds no text reports): sizes are estimates, and words the reader cannot read are not checked at all
COVER    104 texts checked. On the iPhones from 5.4 to 6.9 inch words must keep clear of: the sides by 76 px, the clock strip above y 170, the top right icons (x over 793 and y under 253), the buttons (x over 882 from y 973) and the title block (from y 1489)
COVER    11 caption line(s) reach under the title block of the worst case only (a 16:9 iPhone SE, whose layout is worked out and not measured, with one more line of title): the caption band stays where it is, keep titles to one line
SIZE     key        2 texts; smallest capital about 95 px = 6.3 mm on a 6.1 inch iPhone (72 arcmin at 30 cm, 60 at 36 cm) and 5.1 mm on an iPhone SE; floor 30 arcmin = 39 px, build to 48 px or more
SIZE     caption   53 texts; smallest capital about 41 px = 2.7 mm on a 6.1 inch iPhone (31 arcmin at 30 cm, 26 at 36 cm) and 2.2 mm on an iPhone SE; floor 30 arcmin = 39 px, build to 48 px or more
SIZE     label     38 texts; smallest capital about 20 px = 1.4 mm on a 6.1 inch iPhone (16 arcmin at 30 cm, 13 at 36 cm) and 1.1 mm on an iPhone SE; floor 20 arcmin = 26 px, build to 32 px or more
CONTRAST key        2 texts measured against the picture behind them: typical 8.1:1, weakest 4.3:1 ("BAY6" at 12.9 s; outdoors 2.9:1 in shade, 1.7:1 in sun; APCA Lc 51)
CONTRAST caption   53 texts measured against the picture behind them: typical 12.6:1, weakest 4.8:1 ("THESPOT" at 5.4 s; outdoors 2.5:1 in shade, 1.4:1 in sun; APCA Lc 38)
CONTRAST label     38 texts measured against the picture behind them: typical 11.0:1, weakest 1.8:1 ("Israel's slingers" at 33.6 s; outdoors 1.7:1 in shade, 1.4:1 in sun; APCA Lc 28)
FACE     a head is in the picture for 44.9 of 50.1 s; the widest one is typically 425 px = 28 mm on a 6.1 inch iPhone. Widest head under 55 px (no expression survives): 3.9 s; 55 to 110 px (only joy or surprise can be told): 1.9 s
DARK     the bright parts of the picture are typically 0.46 of full white. Room light thrown back by the glass is 0.012 in a lit room and 0.041 beside a bright window: even the bright parts are under the window level for 0.0 s and under the room level for 0.0 s; half the picture is under the window level for 2 % of the video
YOUTUBE  29.4 s, the smallest words (label, 14 px): whole picture alike 0.981 / 0.961 (720 / 608 stream; 1 = the same)
YOUTUBE      caption "YOUCOMEATME" (47 px): fine detail kept 92 % / 85 %; machine reader: not read even in our file
YOUTUBE      caption "WITH STICKS?"" (37 px): fine detail kept 92 % / 85 %; machine reader: not read even in our file
YOUTUBE      label ""AMIA DOg, thAt" (44 px): fine detail kept 91 % / 85 %; machine reader: not read even in our file
YOUTUBE      label "amuel" (14 px): fine detail kept 97 % / 93 %; machine reader: read in our file, read at 720, NOT read at 608
YOUTUBE      face (head 652 px): fine detail kept 93 % / 80 %
YOUTUBE  9.0 s, the smallest words (label, 20 px): whole picture alike 0.985 / 0.973 (720 / 608 stream; 1 = the same)
YOUTUBE      label "GOLIATH'S GEAR" (33 px): fine detail kept 95 % / 86 %; machine reader: not read even in our file
YOUTUBE      label "COAT" (35 px): fine detail kept 93 % / 84 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      label "125 LB" (36 px): fine detail kept 96 % / 85 %; machine reader: not read even in our file
YOUTUBE      label "1Samuel17:5-7" (23 px): fine detail kept 97 % / 86 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      label "HELMET BRONZE" (33 px): fine detail kept 94 % / 86 %; machine reader: not read even in our file
YOUTUBE      caption "IRON" (73 px): fine detail kept 80 % / 71 %; machine reader: not read even in our file
YOUTUBE      caption "SPEARTIP" (65 px): fine detail kept 81 % / 72 %; machine reader: not read even in our file
YOUTUBE      label "GEAR" (27 px): fine detail kept 96 % / 88 %; machine reader: not read even in our file
YOUTUBE      face (head 256 px): fine detail kept 95 % / 84 %
YOUTUBE      face (head 159 px): fine detail kept 93 % / 81 %
YOUTUBE  21.9 s, a caption: whole picture alike 0.985 / 0.975 (720 / 608 stream; 1 = the same)
YOUTUBE      label "ISRAEL'SKING" (46 px): fine detail kept 88 % / 79 %; machine reader: not read even in our file
YOUTUBE      label "1SAMUEL17:38-39" (32 px): fine detail kept 91 % / 83 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "WOULDN'T" (73 px): fine detail kept 83 % / 73 %; machine reader: not read even in our file
YOUTUBE      face (head 56 px): fine detail kept 91 % / 83 %
YOUTUBE      face (head 295 px): fine detail kept 96 % / 87 %
YOUTUBE      face (head 239 px): fine detail kept 96 % / 88 %
YOUTUBE  5.1 s, the biggest face (head 938 px): whole picture alike 0.991 / 0.988 (720 / 608 stream; 1 = the same)
YOUTUBE      caption "ONESTONE" (70 px): fine detail kept 82 % / 74 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      face (head 938 px): fine detail kept 82 % / 75 %
YOUTUBE  39.0 s, the darkest scene: whole picture alike 0.964 / 0.936 (720 / 608 stream; 1 = the same)
YOUTUBE      caption "ONESPOTBARE" (54 px): fine detail kept 82 % / 71 %; machine reader: not read even in our file
YOUTUBE      label "EXCEPTHERE" (60 px): fine detail kept 83 % / 72 %; machine reader: not read even in our file
YOUTUBE      face (head 700 px): fine detail kept 71 % / 55 %
YOUTUBE      the head is 700 px wide: only the finest edges are soft (96 % is kept of the detail that carries a face that size, about a twentieth of the head)
YOUTUBE  fine detail kept in the words (lines and edges finer than about 5 px), middle value: 92 % in the 720 stream, 84 % in the 608 stream
YOUTUBE  fine detail kept in the faces (lines and edges finer than about 5 px), middle value: 93 % in the 720 stream, 82 % in the 608 stream
YOUTUBE  moving grain where the picture is still, the strongest of 5 moments (5.1 s): 0.42 levels of 255 in our file (0.16 % of the range), 0.36 after the 720 stream, 0.36 after the 608 stream (a stream adds flicker of its own)
```

