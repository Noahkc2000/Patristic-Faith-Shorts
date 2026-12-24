---
name: thumbnail-lab
description: Christian channel (and any channel whose Shorts are drawn in code) — THUMBNAILS proposed by our own tool that WATCHES the finished video. Load it whenever the owner asks for a thumbnail, thumbnail options, "which frame", a cover, the words on a thumbnail, an upload pack, or asks about thumbnail generators or analysers. The tool `tools/thumb_lab.py` watches the final mp4, scores every moment, proposes the six best with word options (3 words at most, a word the title lacks, words the picture proves), mocks each at its true size on every YouTube surface (light and dark), CHECKS a finished thumbnail (`--check`, PASS or FAIL) and writes a builder's brief so the final is drawn sharp from scene code, never a blown-up frame. It also holds the honest size of the lever (the Shorts swipe feed shows no thumbnail) and the review of outside generators (none fits). Works with apostolic-shorts THUMBNAILS.md (the house look), channel-growth (packaging) and hook lab (the word ideas).
---

<!-- STATUS 2026-12-24: this is the TEXT of the skill, kept in the research folder. It is NOT an installed skill.
     The session that wrote it was refused permission (auto mode) to create files under `.claude/skills/thumbnail-lab/`.
     It becomes a skill only when the owner says yes to creating `.claude/skills/thumbnail-lab/SKILL.md` (this file) and
     `.claude/skills/thumbnail-lab/references/CARD.md` (the file `references/CARD.md` beside this one). -->

# THUMBNAIL LAB

Owner, 2026-12-24: "find a great thumbnail generator that reads and or watches my video to help with that."
His standing rules: at most 3 words; plain words that ADD a question to the title; options compared side by side; one big
face with eyes on the viewer; no arrows, red circles or shock faces; never an Orthodox (three-bar) cross on a thumbnail;
reverence for holy figures.

## 0. WHAT TO DO (ten lines)

1. The video is FINISHED: the final mp4 exists, and its probe file `out/qa/<Comp>_probe.json` was made from the same cut.
2. Run `PYTHONUTF8=1 python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json`.
   Read the cast table it prints. If the known figure was not matched, run again with `--known <rig ids>`.
3. Open `out/thumb/<video>/contact.jpg` and `grid.png` at full size and do the BY-EYE tests of section 5 on each of the six.
   Drop any that fails and say why.
4. Send the owner both sheets with one line per option: the second, who, the words, the reason. Recommend one.
   CANDIDATES ONLY. No final picture is drawn until he has picked.
5. After his pick, BUILD it from scene code with `ThumbKit`, from the builder's brief on the page (section 8).
6. Render ONE still at double size (2160 x 3840), with only one bundling tool running on the PC at a time.
7. `PYTHONUTF8=1 python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` must print PASS.
   Fix every FAIL in the scene code and render again. Look at every WARN.
8. Look at the still at full size: both arms, hands, props, what is in front of what (THUMBNAILS.md section 4).
9. Write the pick into `docs/<video>/youtube.md` (section Thumbnail) and tell the owner how to upload it (section 9).
10. Every time, say how big the lever is: the swipe feed shows NO thumbnail (section 2). Never say it raises views.

One-page version: `references/CARD.md`. The command is `python`, never `python3`, on this PC.

## 1. WHY WE HAVE OUR OWN TOOL

About 40 outside products and YouTube features were reviewed on 2026-12-24
(`docs/research/TOPTIER_2026-12/02_THUMBNAIL_RESEARCH.md` part C; every link in `02_raw_C_tools.md`).

- No tool watches a Short and then proposes or scores a tall (9:16) thumbnail. (strong)
- The products that "watch your video" (vidIQ, Thumbmagic, OpusClip, Vmake, Taja) then make a NEW AI picture, mostly
  wide. That would redraw our characters and the holy figures. Never use one for a picture. (strong)
- YouTube's own A/B test of thumbnails and its Dynamic Thumbnails leave Shorts out. (certain)
- Attention heat-map sellers and "nice picture" scorers are trained on photographs. No published proof on flat cartoon
  art. Do not install `pyiqa` (non-commercial licence).
- What is worth using is free and YouTube's own: upload our drawn picture; look at Studio's three suggested frames as a
  second opinion; one free previewer (CollabPals) once, to cross-check our shelf mock.

Our tool knows what no outside tool can: who is in every frame, where each head and hand is, what the camera was, what is
being said, which beat it is, and the house rules.

## 2. THE HONEST SIZE OF THE LEVER

- In the Shorts swipe feed no thumbnail is shown. The video plays. Frame 0 is the "thumbnail" there. (strong)
- A Short's thumbnail is seen in search, on a channel's Shorts tab and Home tab, on hashtag pages and beside long
  videos on a computer (certain: measured on the website); on the phone's Home shelf (reported). Subscriptions, the TV,
  notifications and Google: not known.
- Most views of a Short come from the swipe feed. A thumbnail can be SEEN on perhaps 10 to 30 % of a Short's views
  (our guess, from one mixed data set: `02_THUMBNAIL_RESEARCH.md` part A5). That is not the share it CAUSES. Never quote
  it as a fact. For this channel the true share is in Studio: a Short, Analytics, "How viewers find your Shorts".
- Therefore: NEVER tell the owner a thumbnail will raise views. Say what it is for: the channel page looks like a big,
  cared-for channel; a searcher or a subscriber sees a clear promise. The opening (frame 0 to 2 s) stays the bigger lever.
- Never weaken frame 0 for the thumbnail's sake (no designed still placed at the start of the video).

## 3. WHAT THE TOOL READS AND WRITES

Reads:
- the final mp4 (every frame is grabbed; cuts are found from the picture);
- `--probe out/qa/<Comp>_probe.json`: every person's head, hands, turn, lids and mouth, the camera, and the kit texts on
  screen. Without it the tool finds people only by their drawn eyes: no names, no camera, weaker picks. It says so.
  A probe from another cut is caught: the tool checks that skin is where the probe says a face is.
- `src/data/<name>_words.json` (or `--timings <file>`): what is said when;
- `docs/<video>/hook_lab.json`: the thumbnail word ideas, the known figure, the answer;
- `docs/<video>/beats.md`: which beat asks, plants a clue, reveals, answers;
- the title: `--title`, else `docs/<video>/youtube.md`, else the hook lab.

Writes:
- `docs/<video>/thumb_lab.md`: the page (the lever, the six moments, by-eye tests, word options with the rule each failed,
  how each reads on every surface, the builder's brief, what the numbers can and cannot say, the command that made it);
- `out/thumb/<video>/contact.jpg` (the six mocks side by side), `grid.png` (the six as a channel Shorts tab, dark and
  light, at true size), `frames.jpg` (the raw frames), and per candidate a mock and a surface sheet.

Nothing leaves the PC. It renders nothing, so it never needs the render lock.

## 4. THE SCORE (what each row means)

Each candidate moment gets 0 to 100 from rows. The live weights are `WEIGHTS` at the top of `tools/thumb_lab.py`.

| Row | Full points when | Loses points when |
|---|---|---|
| figure | the main head is big and whole in frame, and it is the figure the viewer already knows (`--known`) | small, cut by the frame, covered, a stranger |
| eyes | open and toward the viewer, AND an eye pair is really seen in the picture | shut, turned away, hidden by a hand or a prop; the probe says open but no eyes are drawn |
| feeling | the face shows a feeling (lids, mouth), or a hand does a job at the face | a resting face with idle hands; a wide open mouth (a shock face gets none) |
| one | one clear subject | several heads of like size |
| ground | the head stands off its background (light and colour) | head and ground alike |
| clutter | few edges, calm ground | busy picture |
| colour | some colour | grey or washed |
| clean | no baked graphic in the reframed picture | a verse card, ledger or label covers part of it |
| held | the head keeps still around that moment (a held pose) | mid-move |
| surfaces | the face still reads on the surfaces that carry weight | too small after the crop |
| story | the beat asks the question or plants a clue | it is the answer beat (a thumbnail must not give the ending away) |

Then six are chosen that DIFFER: at most 3 of one person, at most 2 from one shot, no near copies.

What the score is: how READY a moment is as a thumbnail (readable, clear, honest, inside the house rules), a way to find
moments worth looking at. What it is not: a prediction of taps. Nobody has that: no published experiment shows which
picture feature gets a video tapped (`02_THUMBNAIL_RESEARCH.md` part B).
The rows for eyes on the viewer, the word count and a simple, dark ground follow the OWNER'S house rules. The published
evidence for them is mixed or missing; darkness itself is not supported, light and contrast on the face are. Supported:
a simple ground, a figure people already know, an honest picture, words big enough to read.

## 5. BY-EYE TESTS (the tool cannot do these; do them on every candidate and on the final)

1. ONE SECOND: at phone size, would a stranger name the figure and say what is going on?
2. EYES: are they really on the viewer, not only open?
3. FEELING: does the face fit the story? No shock face. No grin, smirk or teeth on a holy figure. On a small tile
   only a smile or surprise is read reliably; sorrow, fear and anger are not (a study on photographs). Do not count on
   a sad face to carry a small tile: let the pose, the hands or the object carry it.
4. BODY: both arms natural, no hand through a prop, nothing cutting through another thing, a held thing really held.
5. FORBIDDEN: no arrow, no red circle, no three-bar cross, no ring, disc or round glow centred on a holy head.
6. THE QUESTION: cover the words. Does the picture alone raise the video's question? Now cover the title: do the words
   ADD something the title does not say?
7. THE ENDING: does it give the answer away? Then it fails, however good it looks.
8. HONEST: does the video pay what the picture and words promise?
9. THE CHANNEL: does it look like ours, and not like a copy of the last thumbnail on the grid?

## 6. THE WORDS

Rules (the tool checks the first four; the rest are by eye):
- 3 words at most. No words at all is allowed and is sometimes best.
- At least one word the TITLE does not have. Words that only repeat the title fail.
- No bait word. Nothing that gives the answer away.
- Plain words a child knows. No Greek, no church word.
- The PICTURE proves the words. An idea is offered at a moment only when that moment says or shows it.
- As strong as the evidence: a question mark when the claim is only likely.
- White lead word, big yellow key word (`#FFD93B`), thick black outline, at the top. Never yellow over a yellow or gold
  wall. Never on a face. Never under the head.
- SIZE: the key word's capital height is 130 px or more (of 1080). The lead word at the old size (font 112 to 124 px)
  reads on the big tiles but not at a glance on the smallest ones. Make it about 140 px (capital height about 100 px)
  when it fits. This reading size, not a proven number, is the real reason for "3 words at most".

Where options come from: LAB (the hook lab's ideas, only where proven), SCREEN (a short label or key word on screen at
that moment), SPOKEN (a short clause said near it). Every option is listed on the page with the rule it failed, if any.

Three marks the tool puts on words, and what to do with each:
- FLAT ("it names or states, it adds no question": SANTA CLAUS, HE JUMPED UP). Words that open a gap (a no, a question,
  a number, an "even" or "but") are ranked above flat ones. A flat option is a reason to write better words by hand.
- BORROWED ("said at 42.5 s, not here"). The video's best-proven idea is lent ONCE, to the best moment that has no
  gap-opening words of its own. The tool cannot see that a gesture shows the words (a finger at the lips for TELL NO
  ONE). Use borrowed words only when the picture really shows them.
- A GUESS THE VIDEO TAKES BACK ("You'd guess the fire burned nothing, but ...") fails: the video itself says it is wrong.
The tool still offers weak or wrong words sometimes. The by-eye test decides, never the rank.
To try your own: `python tools/thumb_lab.py --try-words "A B|C D E" --name <video>`.

## 7. THE SURFACES

`python tools/thumb_lab.py --surfaces` prints the live table: each surface, its tile size, its shape, what is cut from a
9:16 picture, what the interface draws over it, and how much weight it carries. Sources and confidence words are in
`tools/thumb/surfaces.py` and in the research report, part A.

Fixed points:
- YouTube's own size rule for a Short's thumbnail: 2160 x 3840 recommended, shape 9:16, at least 640 px high, JPG or PNG,
  up to 50 MB (help page, read 2026-12-24, certain). So the still is rendered at double size.
- THE CUT (measured on YouTube's website, 2026-12-24, certain): almost every tile shows a CENTRED crop shaped 2 wide by
  3 high. It cuts 7.8 % off the top and 7.8 % off the bottom of a 9:16 picture (on 1080 x 1920: y 150 to 1770 is left).
  The big one-column search card on the phone website cuts 13.9 % off each end. The check has a row for the 2:3 middle.
- WHAT IS DRAWN OVER IT: on the phone search tile the title lies across 72 to 88 % of the tile's height, the views under
  it, a menu button at the top right, a dark fade over the bottom 30 %. Computer tiles have nothing on the picture.
- SO: keep the face and the words between 14 % and 67 % of the picture's height, and the top right corner clear
  (our guess, worked out from the measurements). Start the words at y 240 to 270, not at y 150: y 150 is the very
  edge of what a tile shows, and YouTube's own drawing of the safe area starts at 12.4 % (y 238).
- The phone numbers are the mobile WEBSITE. The phone app and the TV could not be measured: the app's channel tab
  (three across) is our guess and is marked so; the TV is not drawn at all.
- The tool measures reading as a visual angle: the tile's real size in millimetres and the viewing distance (phone
  33 cm, measured in four studies) give degrees for the head and for the capital letters. Words: under 0.27 degrees
  cannot be read without stopping; under 0.33 not at a glance (a standard for glance reading); from 0.40 comfortable.
  The face levels (head width 0.8 and 1.2 degrees) are our guess: the sources disagree.

## 8. BUILDING THE FINAL FROM THE BRIEF

The page gives, for each candidate: the second, who is in it, the camera (position, target, lens, and a ready
`frameExact(...)` line), the words, what to leave out, and a reverence note when the figure is holy.

- New composition `src/<video>/<Video>Thumb.tsx`; add its `<Composition>` line to `src/Root.tsx`. Model: `src/nicholas/NicholasThumb.tsx`.
- Draw the SAME people with the SAME looks and the pose of that second, through the same style wrapper as the video.
  Give every figure `life={{blink: 0}}` so the still is not caught in a blink.
- `ThumbFrame`, `ThumbVignette`, `ThumbText lead keyWord leadSize keySize top` from `src/components/ThumbKit.tsx`.
- A dark, simple ground. Light only the face and the key prop. Leave out captions, labels and verse cards.
- A final is NEVER a blown-up frame of the video: frames carry captions, are 1080 px wide, and were not composed for it.
- Still: `npx remotion still <Comp> docs/<video>/<video>_thumbnail.png --scale=2`. One bundling tool at a time on this PC.
- Then `--check` (section 9) and the by-eye tests again on the still.

## 9. THE CHECK, AND THE UPLOAD

`PYTHONUTF8=1 python tools/thumb_lab.py --check <png> --name <video>` prints one row per test and PASS or FAIL (exit code
0 or 1). With `--name` it leaves `docs/<video>/thumb_check.json` (the verdict, every row, the picture's sha1), so a later
change of the picture makes the check stale. `--no-write` for trial pictures. `--words "A B"` when the words are not in
the upload pack.

Rows: the size and shape (YouTube's rule) · the word count · the words against the title · the face size (the head
under 20 % of the width fails, under 30 % warns) · words on the face · what each surface cuts or covers · YouTube's safe
middle (WARN) · does the face read on each surface · do the words read on each surface · light, and face against
ground · clutter · a red ring or arrow.
A FAIL on a surface that carries real weight is a FAIL; on a minor surface it is a WARN. Then the BY EYE list.

`--plant <png> <kind> <out.png>` makes a planted bad copy (six words, words on the face, a small face, low words, dim):
each must fail. Use it to prove the check after any change to it.

Upload (free, YouTube's own): Studio on a computer: Content, Shorts, edit, Thumbnail, Upload file, Save. Also the Studio
phone app (the pencil on the Short). If the button is missing on the channel: the YouTube app's frame picker, at the
second the page names (weaker: it is a raw frame). YouTube's A/B test does not take Shorts.

## 10. REVERENCE (wins over every score)

- Christ, the Theotokos, the saints and angels: calm faces; never bait words beside them; never a shock face.
- No ring, disc or round glow centred on a holy head. Light is broad, from behind the whole figure.
- No three-bar cross and no cross mark on any thumbnail.
- A holy figure is never the "before" of a joke, never cropped to a body part, never under a big word.
- Never an AI generator for a holy figure, or for any of our characters.

## 11. COMMANDS

```
PYTHONUTF8=1 python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json
        [--known <ids>] [--timings <words.json>] [--title "..."] [--answer "..."] [--top 6] [--out <folder>] [--no-md]
PYTHONUTF8=1 python tools/thumb_lab.py --check <png> --name <video> [--words "A B"] [--no-write] [--sheet <out.png>]
PYTHONUTF8=1 python tools/thumb_lab.py --try-words "A B|C D E" --name <video>
PYTHONUTF8=1 python tools/thumb_lab.py --plant <png> <kind> <out.png>
PYTHONUTF8=1 python tools/thumb_lab.py --surfaces
PYTHONUTF8=1 python tools/thumb_lab.py --calibrate-faces <mp4> <probe> [<mp4> <probe> ...]
PYTHONUTF8=1 python tools/thumb_lab.py --self-test
```

After ANY edit to `tools/thumb_lab.py` or `tools/thumb/`: `--self-test` must pass, the real Nicholas thumbnail must
still PASS `--check`, and every planted fault must still FAIL.

## 12. WHAT TO TELL THE OWNER (plain words)

- "Here are six moments from your video, with words. I would pick number N because ..."
- "This picture is seen on your channel page and in search. In the Shorts feed people see the video itself, not this."
- "After you pick, I draw it fresh and sharp. It is never a stretched frame."
- Never: "this will get more views". Never a number of taps.

## 13. HONEST LIMITS

- The score finds moments worth a look. It cannot know which picture people will tap. No study we found predicts taps
  on flat cartoon art, and YouTube gives no test for a Short's thumbnail.
- Most of a Short's views come from the swipe feed, where no thumbnail is shown.
- The face finder sees our drawn eyes. It misses about 1 clear close face in 6, and shut, covered or turned faces.
  Without a probe file there are no names and no camera.
- The probe's lid and mouth numbers do not always match the drawn face. The eyes are checked in the picture; the
  feeling is not: judge it by eye.
- The lettering finder knows the house style only (white or yellow with a black outline). Other lettering is not seen.
  It counts letters and words; it does not READ them (a reader such as `rapidocr` is not installed).
- The surfaces were measured on YouTube's website (2026-12-24). The phone APP and the TV cannot be measured from this
  PC: the app's three-across channel tab is our guess, the TV is not drawn. The weights that decide FAIL against WARN
  between surfaces, the computer's viewing distance (60 cm) and the face levels are our own guess.
- The mocks are rough: a reframed frame with baked lettering painted out. They show the moment, not the final quality.
- The check cannot see a cross, a ring behind a head, a wrong hand or a wrong feeling. That is what section 5 is for.
