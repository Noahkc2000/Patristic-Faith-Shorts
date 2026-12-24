# TASK 5 (WORLDS): RESEARCH AND DIAGNOSIS

FIRST VERSION, written 2026-12-24 while the work goes on. A part marked NOT YET is not done.
Every claim has one confidence word: certain, strong, debated, weak, our guess.

## 1. What this report holds

1. What is wrong in our pictures today, read from full-size frames of the four newest finished videos.
2. Why the engines' own lists of limits say the same thing.
3. Which upgrades were chosen, and one that was refused.
4. What the real museum objects taught us (the reference boards).
5. One fact about the museum services that will save the next person an hour.
6. New knowledge from outside (NOT YET: being gathered).
7. What stays unknown.

## 2. The picture diagnosis

How it was done. One frame every 1.5 seconds of each video was laid on a sheet (32 frames a video). Then five frames
were read at full size: Nicholas at 9.2 s and 31.0 s, the furnace at 26.0 s, Goliath at 10.0 s, Cana at 16.0 s.

The videos: `out/nicholas/nicholas_v5_final.mp4` (45.9 s), `out/furnace/furnace_v4_final.mp4` (47.8 s),
`out/goliath/goliath_hook7_final.mp4` (50.1 s), and Cana v5 (48.7 s).
A note on Cana: there is no file with "final" in its name under `out/cana/`. The newest files are `cana_v5.mp4`
and `cana_v5c_video.mp4`. The sheet was made from `cana_v5c_video.mp4` (picture only).

| | Nicholas v5 | Furnace v4 | Goliath hook 7 | Cana v5 |
|---|---|---|---|---|
| Light | The lamp makes a small glow. The wall is one tan tone from edge to edge. The night lane has no moon shadow. | The fire is strong and bright: the best light of the four. The throne room has black upper areas. | Bright sun, but nothing casts a shadow with a direction. You cannot tell where the sun is. | The beam ends cast slanted shadows on the wall: good. The people cast none. |
| Depth | The near wall and the far wall of the lane have the same value. | Sky gradients behind the figures. The plain is one flat band. | The ground is one even tone from the horizon down to the bottom edge. | Flat walls with a grey lower gradient. |
| Richness | Thin joint lines on flat blue walls. A table and a man beside a lamp throw no shadow. | The fire has form and many values. The plain has none. | One colour family for the whole video (yellow-green hills, blue sky). | Some shots are diagrams on a white void. |
| The tall frame | One figure, front-on, in the middle, in most shots. The bottom third is often empty. | Two or three figures in a row, front-on. | Single figures in the middle at eye level. | The bottom third is often empty. |
| Camera movement | NOT YET | NOT YET | NOT YET | NOT YET |

Camera movement cannot be judged from still frames. It is being measured from the recorded camera paths.

### The five faults all four videos share

1. LIGHT HAS NO SHAPE. A room lit by one lamp is as bright in the far corner as beside the flame. Walls and floors
   are one even tone. Confidence: strong (seen in the frames and in the code: lamp light is painted on as small pools,
   and the set's base light is even).
2. PEOPLE CAST NO REAL SHADOW. Under every person there are two blurred ellipses, whatever the light and whatever the
   pose. In bright sun the sun's direction cannot be read. A person beside a lamp throws nothing on the wall.
   Confidence: certain (the code is `CharacterShadow` in `src/engine/Stylized3DEnvironment.tsx`: a contact ellipse
   and one stretched ellipse).
3. ONE FLAT PLANE BEHIND A FIGURE IN THE MIDDLE. Most shots are a person, front-on, in the middle, on a wall or a
   sky. Few shots have things that overlap in depth. Confidence: strong.
4. MID VALUES AND A SMALL RANGE. Backgrounds sit in the middle values. There are few grouped darks. The furnace's
   fire shots are the exception, and they are the richest pictures of the four. Confidence: strong by eye; a measure
   is being built (NOT YET).
5. THE HEIGHT OF THE TALL FRAME IS NOT USED FOR DEPTH. The frame is nearly twice as tall as it is wide, but the
   picture is built as a wide picture cut narrow: the floor in front and the space above are empty. Confidence: strong.

What this does NOT say. It does not say that fixing these holds more viewers. We have six measured videos. That is
a direction, not a law. The claim here is only about how finished the pictures look.

## 3. The engines' own limits say the same

Each engine's build report ends with honest limits. These five match the diagnosis:

| The limit, in the engine's own words | Where it is written | The fault it causes |
|---|---|---|
| "the sets' walls do not go dark away from a lamp" | `docs/research/ULTRA_2026-12/21b_LIGHT_COLOUR_BUILD.md` section 7 | fault 1 |
| "simple floor shadow shape" | the same | fault 2 |
| "crowd people do not read the light plan yet" | `22b_LIVING_WORLD_R2_BUILD.md` section 6 | people who do not sit in the place |
| "one blur for the whole set" | `23b_CAMERA_R2_BUILD.md` section 7 | (see the refused upgrade below) |
| "flat drawings facing the camera, keep the camera tilt under about 25 degrees" | `19b_PROPS_BUILD.md` | props that look pasted on under a high camera |

## 4. The upgrades chosen, and one refused

All are OPT-IN. With them off, every finished video renders as before.

| | Upgrade | What changes in the picture | State |
|---|---|---|---|
| U1 | Shaped shadows: each person throws a true shadow from the set's own light, across the floor and up the wall | the sun or the lamp gets a direction; people stand IN the place | NOT YET (being built) |
| U2 | A lamp that lights the room: the wall is bright near the flame and falls away | light gets a shape; a night room looks like night | NOT YET (being built) |
| U3 | Depth air per shot: the far wall steps back toward the colour of the air | near and far separate in a short lane | NOT YET (being built) |
| U4 | Crowd people read the light plan | background people match the place | NOT YET (if time allows) |
| U5 | A second blur band for the set | REFUSED | see below |

Why U5 was refused. The owner's rule from the Goliath re-cut (2026-12-21) says a far background that the shot looks
at is drawn SHARP: a blur on the far bank "read as a smear". A second blur band would make more of what he rejected.
Confidence that refusing is right: strong (his own words, on his own video).

## 5. What the real objects taught us

`tools/ref_board.py` reads real sizes from the museums' own records. First results:

| Thing | Real objects found | Real size | What it means for drawing |
|---|---|---|---|
| Herodian oil lamp | 12, from three services | length 7 to 11.2 cm, middle 9.5 cm | it fits in a palm; one about a hand long is right; never bigger |
| Babylonian cylinder seal | 12, from two services | height 1.7 to 3.9 cm, middle 2.9 cm | smaller than a thumb; in a hand it is a small bead, so a close shot is needed to show it |
| Byzantine censer | 12, from two services | height middle 14.1 cm, across middle 12 cm | a bowl the size of a cupped hand, on chains |
| Roman helmet | 12, from two services | sizes not given in most records | use the pictures for shape; no size line |
| Printing press, sixteenth century | 10: seven prints of the period, three modern photographs marked "date not given" | no sizes (they are prints of presses, not presses) | the period prints show the real parts: the screw, the bar, the bed, two men |

Confidence: certain for the sizes (museum measurements), within the small number of objects.
NOT YET: these sizes have not been compared with the sizes in our own prop kit (`src/props/kit`).

A lesson about the tool itself. A board can be wrong in two ways: the thing is right but the period is wrong, or
the words match a different thing ("The Wine Press" for a printing press). The tool now puts dated records first,
lets photographs with no date fill a quarter of a board at most, and matches only on the title, the kind of object,
the culture and the material. It still needs a person to LOOK at the sheet.

## 6. One fact about the museum services

The Met's old search address (`/public/collection/v1/search`) was retired on 2026-10-01. The service's own answer
says so and names the new one: `/public/collection/v1.1/search` (results come in pages, with `limit` and `offset`).
The object address (`/public/collection/v1/objects/<id>`) is unchanged and gives measurements in cm.
Confidence: certain (read from the service itself on 2026-12-24).
The Art Institute of Chicago, the Cleveland Museum of Art and Wikimedia Commons answered as documented.
Wikimedia Commons sometimes answers "too busy": the tool waits and asks again.

## 7. New knowledge from outside

NOT YET. Being gathered now: composition for vertical video, what is readable on a small screen, light shapes in
recent stylised animation, and which physical errors viewers notice first.

## 8. What stays unknown

- Whether a more finished picture holds more viewers on this channel. Only uploads can say.
- How our kit's prop sizes compare with the museum sizes (not yet compared).
- Camera movement in the four videos (being measured).
