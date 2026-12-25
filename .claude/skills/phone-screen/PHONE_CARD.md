# PHONE CARD (one page: keep it open while building a scene)

Our frame is 1080 x 1920. An iPhone shows it 58 to 73 mm wide, held 30 to 36 cm from the eye, inside the YouTube app.
One frame pixel is 0.054 mm (old 16:9 iPhone) to 0.075 mm (Pro Max). Ask: `python tools/phone_view.py --mm 60 34 22`.

## 1. WHERE (frame pixels; the picture: references/geometry.svg)

| Keep out of | Numbers | Why |
|---|---|---|
| each side | words between **x 90 and x 990** | tall phones fill the height and cut 46 to 70 px off each side (measured on iPhones: 53 and 54) |
| top | nothing to read above **y 170** | clock, Dynamic Island |
| the app's top row | every word at the top starts at **y 260** or lower, on EITHER side | right: search icon and three dots (measured: they end at y 232 to 245). Left: a back arrow when the Short was opened from a page. Sometimes a cast icon too |
| right, lower part | left of **x 870** from **y 640** down | the button column: SIX buttons since autumn 2026 (measured: from y 1061 to 1071 on a 6.3 inch iPhone; worked out: y 1034 on a 6.1 inch, 985 on a 5.4 inch; worst case 649: one more button) |
| bottom | nothing important below **y 1490** | channel name, Subscribe, the title and the rows under it, at the tallest size anybody has measured (a Short seen by its owner). The old bottom 22 % was right |
| caption band | **y 1190 to 1382**, right end at **x 870** or less | clear on every iPhone. Our caption block is centred on **x 490**, so a line is **760 px wide at most** |

`python tools/phone_view.py --card` prints these numbers from the table and says if this card still agrees.
The opening question of three finished videos ended under the search icon (`HookHeadline top={150}` and `{168}`).
A corner label is not safer at the left: start it at y 260 too. Faces and key props obey the same shapes.
Captions for a NEW video: `maxChars={9} fitWidth={760}` on `LampCaptions` (neither is the default). Measured at rest on
four videos with `maxChars={11}`: one line in five is wider than 760 px and two of 203 lose half a letter under the
buttons (the widest: 881 px, right end at x 930). Give the Short a one-line title.
A failed row of the check names the iPhone sizes that lose half a letter (5.4 to 6.9 inch). A warning that says
"worst case only" names its case: a 16:9 iPhone SE (never measured), one more button or line of title, a tall Android.

## 2. HOW BIG (capital height for words, in the finished frame)

| Thing | Never under | Build to | On a 6.1 inch iPhone |
|---|---|---|---|
| caption, headline, key word | 40 px | **caption and key word 60, headline 54** (the kit's floors; the eye alone needs 48) | 60 px = 4.0 mm |
| label, verse text | 26 px | label 32 px or more, verse 34 or more | 32 px = 2.1 mm |
| note, reference | 21 px | 26 px or more | 26 px = 1.7 mm |
| a head whose face must be READ | 55 px wide (joy or surprise only) | 110 px or more wide; a feeling that carries a beat: 300 or more | 110 px = 7.3 mm |
| a prop that must be known at a glance | 54 px | 112 px | 54 px = 3.6 mm |
| ink lines | 3 px | 4 px or more; detail inside a shape 5 px; two line weights 1.5 times apart | 4 px = 0.27 mm |

The word sizes ASSUME the phone is 30 to 36 cm from the eye (measured for reading on phones; nobody has measured it
for Shorts). "Never under" is 16, 20 and 30 minutes of arc held close; "build to" holds at 36 cm and on a 4.7 inch iPhone.
Size things to this table, then to the body they belong to. Never judge size on the PC monitor: look at
`python tools/phone_view.py <video> --mock --at <second> --true`.

## 3. CONTRAST (what makes a word readable in a room AND outdoors)

- Letters against what TOUCHES them: **4.5 : 1 or more** (3 : 1 is the least, for big words only).
- One of the two colours must be LIGHT. White, cream or yellow on dark with a dark outline; or dark ink on a light plate.
  Dark red, blue or brown words on a dark scene vanish outdoors: the glass throws back about 4.5 % of the daylight.
- An outline counts from **4 px** (captions: 8 px). A hairline counts for nothing.
- Small words need WEIGHT: thin strokes go grey in a small stream (a 31 px red serif line measured 2.8 : 1, its colours 6 : 1).
- Plain red on dark: give it a pale outline or a light plate (about 8 % of men have a red-green colour weakness, for
  some of them red is 30 to 50 % darker, and the stream smears red detail finer than 8 px).

## 4. MOVING AND TIMING

- Words are READ AT REST. A 30 fps picture smears a moving thing by what it moves per frame: more than one stroke width
  per frame (capital height / 7: 8 px for a 60 px caption) blurs a word, more than two breaks it up. Let it land, then hold.
- A word that appears on a cut is looked at 0.2 to 0.35 s later. On screen for 0.4 s + 0.2 s a word, never under 0.8 s.
- Things that must be recognised while they move: slower than about 13 px a frame (a guess from judder studies), or
  keep them still in the frame and move the world. A whip is for travel, not for showing.
- Never more than three flashes in a second; no saturated red flash.
- Two fresh things to read besides the caption, at most. A label sits within about 250 px of the thing it names (craft:
  a word a few degrees from where the eye rests is noticed but not read).

## 5. DARK SCENES

- The brightest parts of every scene: over **sRGB 56** (0.041 of white). Under that the scene is lost beside a window.
- Nothing nearly black (brightest parts under sRGB 28) for a second or more: in a lit room the glass is brighter.
- A face in the dark keeps a light side: its eyes and mouth must stand out from the skin.

## 6. WHAT YOUTUBE'S STREAM TAKES AWAY (the app may serve a stream 720 or 608 px wide)

- Lines 4 px or more survive. A 1 px line keeps about half its contrast, a 2 px line about four fifths.
- Film grain does not reach the phone: the stream shows the same faint flicker with it and without it, and it doubles
  our own file. Fine even stipple far away turns to mush: draw far texture as shapes.
- Soft dark gradients band. Keep a vignette gentle and give dark walls real shapes.
- The first frames after a cut are the weakest in the stream: nothing that must be read lives only in those frames.

## 7. CHECK (every draft)

```
python tools/qa_phone_code.py src/<video>                                             # reads the CODE, before any render
python tools/qa_phone.py out/<video>/frame0.png                                       # ONE picture, before the render: the opening still
python tools/qa_phone.py out/<video>/<draft>.mp4 --probe out/qa/<Comp>_probe.json     # rows with numbers; look at qa_phone_crops.jpg
python tools/phone_view.py out/<video>/<draft>.mp4 --sheet                            # 1 fps with the true cover shapes
python tools/phone_view.py out/<video>/<draft>.mp4 --mock --at <hook second>          # the frame inside three phones
python tools/phone_view.py out/<video>/<final>.mp4 --upload                           # the file to upload (right colour labels)
python tools/phone_view.py --upload-pages <video>                                     # does the upload page name that file?
```

The cover shapes are set from two published measurements of the app on a 6.3 inch iPhone (October 2026); other
sizes are worked out from them. The owner's own phone has not been measured, and nobody has published how tall
the bottom block is for a plain viewer: only ONE screenshot from his phone settles the side cut, the top row, the
buttons and that block (`python tools/phone_view.py --ruler`, then `--calibrate <screenshot> --save`; GEOMETRY.md section 6).
The rest is reading standards. It makes sure a thing can be SEEN and READ. Nothing here is shown to raise views.
