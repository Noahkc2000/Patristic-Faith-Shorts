# Phone check: sin_v4_final.mp4

Made by `python tools/qa_phone.py`. The cover shapes are a model of the YouTube app on an iPhone (tools/phone/geometry.py).

## Result

PASSED: 0 to fix, 6 to look at.

## To look at

- **FILE**: colour labels are pc, bt470bg, unknown, unknown, not what YouTube asks for (tv, bt709, bt709, bt709): when this is the final, make the file to upload: python tools/phone_view.py out/sin/sin_v4_final.mp4 --upload
- **COVER**: headline "COME" at 0.1 s is under the channel name and title in the worst case only (a 16:9 iPhone SE, whose layout is worked out and not measured), 42 px of it
- **COVER**: headline "FROM?" at 0.1 s is under the channel name and title in the worst case only (a 16:9 iPhone SE, whose layout is worked out and not measured), 42 px of it
- **CONTRAST**: ref "GENESIS 2:17" at 80.8 s: in its weakest part the letters stand out only 2.9:1 from what touches them once the picture is softened as a small stream softens it, though the strongest contrast in the box is 5.8:1 (its strokes are thin for 32 px capitals, and thin strokes go grey as soon as the picture is softened: make it bolder or bigger): look at the crop
- **YOUTUBE**: a face at 95.7 s (head 120 px): only 42 % of its fine detail is left in the 608 stream on a calm frame: its lines are too thin for the small stream (ink 4 px or more)
- **YOUTUBE**: a face at 95.7 s (head 120 px): only 42 % of its fine detail is left in the 608 stream on a calm frame: its lines are too thin for the small stream (ink 4 px or more)

## The numbers

```
FILE     h264 High, 9.3 Mbit/s, yuvj420p (YouTube suggests 8 Mbit/s for 1080p at 30 frames a second; ours is set by quality, not by rate)
READER   words from the probe file Sin_probe.json (2188 text reports in 987 frames); it matches the picture: 6 of 6 sampled texts were read where it says
COVER    264 texts checked. On the iPhones from 5.4 to 6.9 inch words must keep clear of: the sides by 76 px, the clock strip above y 170, the top right icons (x over 793 and y under 253), the buttons (x over 882 from y 973) and the title block (from y 1489)
SIZE     headline   5 texts; smallest capital 56 px = 3.7 mm on a 6.1 inch iPhone (43 arcmin at 30 cm, 35 at 36 cm) and 3.0 mm on an iPhone SE; floor 30 arcmin = 39 px, build to 48 px or more
SIZE     key        4 texts; smallest capital 67 px = 4.5 mm on a 6.1 inch iPhone (51 arcmin at 30 cm, 43 at 36 cm) and 3.6 mm on an iPhone SE; floor 30 arcmin = 39 px, build to 48 px or more
SIZE     caption  236 texts; smallest capital 61 px = 4.1 mm on a 6.1 inch iPhone (46 arcmin at 30 cm, 39 at 36 cm) and 3.3 mm on an iPhone SE; floor 30 arcmin = 39 px, build to 48 px or more
SIZE     verse      4 texts; smallest capital 52 px = 3.5 mm on a 6.1 inch iPhone (40 arcmin at 30 cm, 33 at 36 cm) and 2.8 mm on an iPhone SE; floor 20 arcmin = 26 px, build to 32 px or more
SIZE     label     14 texts; smallest capital 33 px = 2.2 mm on a 6.1 inch iPhone (25 arcmin at 30 cm, 21 at 36 cm) and 1.8 mm on an iPhone SE; floor 20 arcmin = 26 px, build to 32 px or more
SIZE     ref        1 texts; smallest capital 32 px = 2.1 mm on a 6.1 inch iPhone (24 arcmin at 30 cm, 20 at 36 cm) and 1.7 mm on an iPhone SE; floor 16 arcmin = 21 px, build to 26 px or more
CONTRAST headline   5 texts measured against the picture behind them: typical 16.7:1, weakest 13.3:1 ("SIN" at 2.2 s; outdoors 5.6:1 in shade, 2.3:1 in sun; APCA Lc 83)
CONTRAST key        4 texts measured against the picture behind them: typical 11.3:1, weakest 9.7:1 ("SIN" at 75.5 s; outdoors 5.0:1 in shade, 2.2:1 in sun; APCA Lc 80)
CONTRAST caption  236 texts measured against the picture behind them: typical 12.8:1, weakest 12.1:1 ("GOD" at 76.8 s; outdoors 5.4:1 in shade, 2.3:1 in sun; APCA Lc 83)
CONTRAST verse      4 texts measured against the picture behind them: typical 10.8:1, weakest 9.5:1 ("You" at 81.2 s; outdoors 4.3:1 in shade, 1.9:1 in sun; APCA Lc 68)
CONTRAST label     14 texts measured against the picture behind them: typical 11.6:1, weakest 6.2:1 ("1 TIMOTHY 2:14" at 42.1 s; outdoors 4.2:1 in shade, 2.2:1 in sun; APCA Lc 81)
CONTRAST ref        1 texts measured against the picture behind them: typical 2.9:1, weakest 2.9:1 ("GENESIS 2:17" at 80.8 s; outdoors 2.4:1 in shade, 1.6:1 in sun; APCA Lc 42)
SPEED    fastest word while it is being read: "GENESIS 2:17", 0.4 px a frame = 0.1 x the width of its own strokes (over 1 x blurs it, over 2 x breaks it up)
FACE     a head is in the picture for 53.9 of 100.0 s; the widest one is typically 313 px = 21 mm on a 6.1 inch iPhone. Widest head under 55 px (no expression survives): 0.0 s; 55 to 110 px (only joy or surprise can be told): 0.0 s
DARK     the bright parts of the picture are typically 0.52 of full white. Room light thrown back by the glass is 0.012 in a lit room and 0.041 beside a bright window: even the bright parts are under the window level for 0.0 s and under the room level for 0.0 s; half the picture is under the window level for 24 % of the video
YOUTUBE  81.9 s, the smallest words (ref, 32 px): whole picture alike 0.956 / 0.927 (720 / 608 stream; 1 = the same)
YOUTUBE      ref "GENESIS 2:17" (32 px): fine detail kept 87 % / 80 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      verse "You" (52 px): fine detail kept 96 % / 89 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      verse "shall" (52 px): fine detail kept 95 % / 88 %; machine reader: read in our file, read at 720, NOT read at 608
YOUTUBE      verse "surely" (52 px): fine detail kept 89 % / 83 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      verse "die." (52 px): fine detail kept 94 % / 87 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "FROM" (66 px): fine detail kept 82 % / 72 %; machine reader: not read even in our file
YOUTUBE      caption "ITS" (66 px): fine detail kept 76 % / 68 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE  64.2 s, the smallest words (label, 33 px): whole picture alike 0.987 / 0.980 (720 / 608 stream; 1 = the same)
YOUTUBE      label "ST BASIL THE GREAT" (42 px): fine detail kept 79 % / 73 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      label "Caesarea, 4th century" (33 px): fine detail kept 85 % / 78 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "IT" (73 px): fine detail kept 78 % / 69 %
YOUTUBE      caption "WITH" (73 px): fine detail kept 85 % / 76 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "AN" (73 px): fine detail kept 80 % / 71 %
YOUTUBE      face (head 291 px): fine detail kept 96 % / 90 %
YOUTUBE  51.6 s, a caption: whole picture alike 0.951 / 0.893 (720 / 608 stream; 1 = the same)
YOUTUBE      caption "WERE" (73 px): fine detail kept 78 % / 62 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "NOT" (73 px): fine detail kept 77 % / 60 %; machine reader: not read even in our file
YOUTUBE      that is a frame right after a change (the picture under the word changed by 1 of 255 in two frames): the first frames after a cut or a swap are the softest in a small stream, and the word sharpens again within a few frames
YOUTUBE      face (head 236 px): fine detail kept 94 % / 77 %
YOUTUBE      face (head 236 px): fine detail kept 94 % / 77 %
YOUTUBE      face (head 278 px): fine detail kept 93 % / 80 %
YOUTUBE  43.6 s, the biggest face (head 528 px): whole picture alike 0.983 / 0.966 (720 / 608 stream; 1 = the same)
YOUTUBE      caption "ANYWAY" (73 px): fine detail kept 83 % / 71 %; machine reader: not read even in our file
YOUTUBE      face (head 528 px): fine detail kept 90 % / 78 %
YOUTUBE  95.7 s, a small face (head 120 px): whole picture alike 0.884 / 0.807 (720 / 608 stream; 1 = the same)
YOUTUBE      caption "GOD" (73 px): fine detail kept 77 % / 65 %; machine reader: not read even in our file
YOUTUBE      caption "NEVER" (73 px): fine detail kept 72 % / 59 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      that is a frame right after a change (the picture under the word changed by 45 of 255 in two frames): the first frames after a cut or a swap are the softest in a small stream, and the word sharpens again within a few frames
YOUTUBE      face (head 104 px): fine detail kept 85 % / 65 %
YOUTUBE      face (head 104 px): fine detail kept 85 % / 65 %
YOUTUBE      face (head 120 px): fine detail kept 71 % / 42 %
YOUTUBE      face (head 120 px): fine detail kept 71 % / 42 %
YOUTUBE  7.6 s, the darkest scene: whole picture alike 0.985 / 0.981 (720 / 608 stream; 1 = the same)
YOUTUBE      caption "AND" (66 px): fine detail kept 82 % / 70 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "WHAT" (66 px): fine detail kept 80 % / 68 %; machine reader: not read even in our file
YOUTUBE      caption "IS" (66 px): fine detail kept 80 % / 70 %
YOUTUBE  fine detail kept in the words (lines and edges finer than about 5 px), middle value: 81 % in the 720 stream, 71 % in the 608 stream
YOUTUBE  fine detail kept in the faces (lines and edges finer than about 5 px), middle value: 90 % in the 720 stream, 77 % in the 608 stream
YOUTUBE  moving grain where the picture is still, the strongest of 6 moments (51.6 s): 1.05 levels of 255 in our file (0.41 % of the range), 1.50 after the 720 stream, 1.36 after the 608 stream (a stream adds flicker of its own)
```

