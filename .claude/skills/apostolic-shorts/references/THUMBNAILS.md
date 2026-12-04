# THE CHANNEL THUMBNAIL STANDARD (owner, 2026-12-04: "an engaging thumbnail which I want every time I ask for a thumbnail")
Whenever the owner asks for a thumbnail, make it THIS way. Model: `src/manger/MangerThumb.tsx` (composition `MangerThumb`),
built with the shared kit `src/components/ThumbKit.tsx` (`ThumbFrame`, `ThumbText`, `ThumbVignette`, `ThumbMark`).

## 1. The idea: the video's paradox or stakes in ONE image
- One picture that shows the surprising tension of the video at a glance (a newborn under the whole universe with gold threads
  running from Him to the stars; a crusader over a cross shield with Hagia Sophia burning). Use the video's own characters,
  sets and colour script so the thumbnail matches the video (and ideally frame 1).
- ONE big face, lit warm by ONE light, eyes to the viewer. The face is what stops the scroll: at feed size (~180 px wide)
  the face must still read (aim for a face ≥ 1/4 of the frame width; frame close, let props run off the edges like a close-up).
- Strong value contrast: a bright, warm subject against a dark background. No glow wash over the face.

## 2. The words: an honest question that ADDS to the title
- 2 short lines, max ~4 words: a white lead-in (112 px) + the KEY word huge in caption yellow #FFD93B (≈230 px), Montserrat
  ExtraBold caps, thick black outline, in the top third (y ≈ 230–620) — never over a face.
- It adds a new angle to the title, never repeats it (title: "If Jesus Was God, Who Ran the Universe When He Was a Baby?" →
  thumbnail: "WHO HELD THE / STARS?"). Honest: the video must answer it. No clickbait, arrows, red circles or shock faces.

## 3. Channel marks and reverence
- The small gold three-bar cross top-left (`ThumbMark`, automatic in `ThumbFrame`).
- Holy faces: innocent/serene, never smug, sly, grinning or sparkly — check the face at FULL size (a lid line or angled brows
  can read sly; the infant has `wide` for open, wondering eyes; Christ uses `solemn`). No ring or disc of light at a holy head:
  divine light = a broad bloom behind the whole figure, rays or threads.
- Hue-neutral dark vignette (`ThumbVignette`); warm light drawn behind figures (skin colour never shifts).

## 4. Checks before sending (every time)
1. Render: `npx remotion still <Comp> out/<name>/thumb_vN.png`.
2. Feed-size check: scale to 180 px wide — can you read the words and see the face? If not, frame closer / fewer words.
3. Full-size face crop: expression right for the moment (see 3).
4. Real-world logic: things sit where they should (baby IN the manger, nothing floating, nothing cut off awkwardly).
5. Save as `<topic>_thumbnail.png` in the project root, send with SendUserFile, commit the code.
