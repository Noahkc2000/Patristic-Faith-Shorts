# Phone check: sin_v5_final.mp4

Made by `python tools/qa_phone.py`. The cover shapes are a model of the YouTube app on an iPhone (tools/phone/geometry.py).

## Result

PASSED: 0 to fix, 3 to look at.

## To look at

- **FILE**: colour labels are pc, bt470bg, unknown, unknown, not what YouTube asks for (tv, bt709, bt709, bt709): when this is the final, make the file to upload: python tools/phone_view.py out/sin/sin_v5_final.mp4 --upload
- **COVER**: headline "COME" at 0.1 s is under the channel name and title in the worst case only (a 16:9 iPhone SE, whose layout is worked out and not measured), 42 px of it
- **COVER**: headline "FROM?" at 0.1 s is under the channel name and title in the worst case only (a 16:9 iPhone SE, whose layout is worked out and not measured), 42 px of it

## The numbers

```
FILE     h264 High, 9.6 Mbit/s, yuvj420p (YouTube suggests 8 Mbit/s for 1080p at 30 frames a second; ours is set by quality, not by rate)
READER   words from the probe file Sin_probe.json (2086 text reports in 986 frames); it matches the picture: 5 of 6 sampled texts were read where it says
COVER    253 texts checked. On the iPhones from 5.4 to 6.9 inch words must keep clear of: the sides by 76 px, the clock strip above y 170, the top right icons (x over 793 and y under 253), the buttons (x over 882 from y 973) and the title block (from y 1489)
COVER    2 caption line(s) reach under the title block of the worst case only (a 16:9 iPhone SE, whose layout is worked out and not measured, with one more line of title): the caption band stays where it is, keep titles to one line
SIZE     headline   5 texts; smallest capital 56 px = 3.7 mm on a 6.1 inch iPhone (43 arcmin at 30 cm, 35 at 36 cm) and 3.0 mm on an iPhone SE; floor 30 arcmin = 39 px, build to 48 px or more
SIZE     key        4 texts; smallest capital 67 px = 4.5 mm on a 6.1 inch iPhone (51 arcmin at 30 cm, 43 at 36 cm) and 3.6 mm on an iPhone SE; floor 30 arcmin = 39 px, build to 48 px or more
SIZE     caption  228 texts; smallest capital 61 px = 4.1 mm on a 6.1 inch iPhone (46 arcmin at 30 cm, 39 at 36 cm) and 3.3 mm on an iPhone SE; floor 30 arcmin = 39 px, build to 48 px or more
SIZE     label     16 texts; smallest capital 33 px = 2.2 mm on a 6.1 inch iPhone (25 arcmin at 30 cm, 21 at 36 cm) and 1.8 mm on an iPhone SE; floor 20 arcmin = 26 px, build to 32 px or more
CONTRAST headline   5 texts measured against the picture behind them: typical 16.8:1, weakest 13.3:1 ("SIN" at 1.5 s; outdoors 5.6:1 in shade, 2.3:1 in sun; APCA Lc 83)
CONTRAST key        4 texts measured against the picture behind them: typical 11.3:1, weakest 9.0:1 ("SIN" at 75.5 s; outdoors 4.8:1 in shade, 2.2:1 in sun; APCA Lc 78)
CONTRAST caption  228 texts measured against the picture behind them: typical 12.8:1, weakest 12.1:1 ("HIM" at 80.1 s; outdoors 5.4:1 in shade, 2.3:1 in sun; APCA Lc 82)
CONTRAST label     16 texts measured against the picture behind them: typical 12.3:1, weakest 6.3:1 ("1 TIMOTHY 2:14" at 42.0 s; outdoors 4.3:1 in shade, 2.3:1 in sun; APCA Lc 82)
SPEED    fastest word while it is being read: "GENESIS 3:21", 0.3 px a frame = 0.1 x the width of its own strokes (over 1 x blurs it, over 2 x breaks it up)
FACE     a head is in the picture for 55.5 of 100.0 s; the widest one is typically 292 px = 19 mm on a 6.1 inch iPhone. Widest head under 55 px (no expression survives): 0.0 s; 55 to 110 px (only joy or surprise can be told): 0.0 s
DARK     the bright parts of the picture are typically 0.51 of full white. Room light thrown back by the glass is 0.012 in a lit room and 0.041 beside a bright window: even the bright parts are under the window level for 0.0 s and under the room level for 0.0 s; half the picture is under the window level for 21 % of the video
YOUTUBE  64.2 s, the smallest words (label, 33 px): whole picture alike 0.987 / 0.980 (720 / 608 stream; 1 = the same)
YOUTUBE      label "ST BASIL THE GREAT" (42 px): fine detail kept 79 % / 73 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      label "Caesarea, 4th century" (33 px): fine detail kept 85 % / 78 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "IT" (73 px): fine detail kept 77 % / 69 %
YOUTUBE      caption "WITH" (73 px): fine detail kept 85 % / 76 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "AN" (73 px): fine detail kept 80 % / 71 %
YOUTUBE      face (head 291 px): fine detail kept 95 % / 89 %
YOUTUBE  42.2 s, the smallest words (label, 33 px): whole picture alike 0.977 / 0.954 (720 / 608 stream; 1 = the same)
YOUTUBE      label "NOT DECEIVED" (40 px): fine detail kept 97 % / 90 %; machine reader: not read even in our file
YOUTUBE      label "1 TIMOTHY 2:14" (33 px): fine detail kept 95 % / 87 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      face (head 407 px): fine detail kept 94 % / 84 %
YOUTUBE  53.7 s, a caption: whole picture alike 0.967 / 0.942 (720 / 608 stream; 1 = the same)
YOUTUBE      caption "FROM" (73 px): fine detail kept 78 % / 69 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "THE" (73 px): fine detail kept 81 % / 73 %; machine reader: read in our file, NOT read at 720, read at 608
YOUTUBE      face (head 132 px): fine detail kept 98 % / 84 %
YOUTUBE      face (head 132 px): fine detail kept 98 % / 84 %
YOUTUBE      face (head 152 px): fine detail kept 93 % / 77 %
YOUTUBE  99.0 s, the biggest face (head 514 px): whole picture alike 0.972 / 0.941 (720 / 608 stream; 1 = the same)
YOUTUBE      caption "FOR" (73 px): fine detail kept 80 % / 71 %; machine reader: read in our file, NOT read at 720, read at 608
YOUTUBE      caption "US" (73 px): fine detail kept 84 % / 73 %
YOUTUBE      face (head 514 px): fine detail kept 92 % / 82 %
YOUTUBE      face (head 514 px): fine detail kept 92 % / 82 %
YOUTUBE      face (head 514 px): fine detail kept 92 % / 82 %
YOUTUBE      face (head 514 px): fine detail kept 92 % / 82 %
YOUTUBE  55.1 s, a small face (head 123 px): whole picture alike 0.973 / 0.952 (720 / 608 stream; 1 = the same)
YOUTUBE      label "BEFORE" (35 px): fine detail kept 79 % / 70 %; machine reader: not read even in our file
YOUTUBE      label "AFTER" (35 px): fine detail kept 79 % / 72 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "SO" (62 px): fine detail kept 85 % / 76 %
YOUTUBE      caption "WHAT" (62 px): fine detail kept 81 % / 74 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "HAD" (62 px): fine detail kept 79 % / 73 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      face (head 123 px): fine detail kept 94 % / 87 %
YOUTUBE      face (head 123 px): fine detail kept 94 % / 87 %
YOUTUBE      face (head 139 px): fine detail kept 91 % / 82 %
YOUTUBE      face (head 123 px): fine detail kept 93 % / 88 %
YOUTUBE      face (head 123 px): fine detail kept 93 % / 88 %
YOUTUBE      face (head 139 px): fine detail kept 91 % / 80 %
YOUTUBE  7.6 s, the darkest scene: whole picture alike 0.985 / 0.980 (720 / 608 stream; 1 = the same)
YOUTUBE      caption "AND" (66 px): fine detail kept 83 % / 68 %; machine reader: read in our file, read at 720, read at 608
YOUTUBE      caption "WHAT" (66 px): fine detail kept 80 % / 67 %; machine reader: not read even in our file
YOUTUBE      caption "IS" (66 px): fine detail kept 80 % / 70 %
YOUTUBE  fine detail kept in the words (lines and edges finer than about 5 px), middle value: 80 % in the 720 stream, 73 % in the 608 stream
YOUTUBE  fine detail kept in the faces (lines and edges finer than about 5 px), middle value: 93 % in the 720 stream, 84 % in the 608 stream
YOUTUBE  moving grain where the picture is still, the strongest of 6 moments (53.7 s): 0.92 levels of 255 in our file (0.36 % of the range), 1.00 after the 720 stream, 0.83 after the 608 stream (a stream adds flicker of its own)
```

