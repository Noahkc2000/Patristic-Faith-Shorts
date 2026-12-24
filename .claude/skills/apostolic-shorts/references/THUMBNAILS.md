# THE CHANNEL THUMBNAIL STANDARD (owner, 2026-12-04: "an engaging thumbnail which I want every time I ask for a thumbnail")
Whenever the owner asks for a thumbnail, make it THIS way. Model: `src/manger/MangerThumb2.tsx` (composition `MangerThumb2`; v1 `MangerThumb` kept for comparison),
built with the shared kit `src/components/ThumbKit.tsx` (`ThumbFrame`, `ThumbText`, `ThumbVignette`; `ThumbMark` = optional plain cross, off).

## 0. What research says (checked 2026-12-04; the owner asked "do big channels use text?")
- SHORTS: the thumbnail is NOT shown in the swipe feed (most Shorts views) — there FRAME 1 is the thumbnail, so the opening
  image matters most. The custom thumbnail shows in the channel grid, search and subscriptions (YouTube Partner Program
  creators, set in YouTube Studio on a computer). YouTube's Test & Compare A/B tool doesn't cover Shorts.
- TEXT: big channels use little or none (MrBeast: rarely, a few words). vidIQ's 2026 study of ~500 breakout thumbnails: most
  use 3 words or fewer; 140 had none; the common winner is a short bold hook beside a face. Evidence is correlational/vendor
  data, so the rule is: AT MOST 3 WORDS, and the PICTURE must carry the curiosity on its own (test: cover the words — is it
  still intriguing?).
- A question the viewer can't decode without the title ("WHO HELD THE STARS?") is weaker than a 2-word PARADOX the picture
  proves ("NEWBORN. / ALMIGHTY?" over a baby's hand under a galaxy).

## 1. The idea: the video's paradox or stakes in ONE image
- One picture that shows the surprising tension of the video at a glance (the Christ Child lying in a stone manger, ox and donkey beside Him, His tiny raised hand under a whole galaxy resting
  just above the palm; a crusader over a cross shield with Hagia Sophia burning). Use the video's own characters,
  sets and colour script so the thumbnail matches the video (and ideally frame 1).
- ONE big face, lit warm by ONE light, eyes to the viewer. The face is what stops the scroll: at feed size (~180 px wide)
  the face must still read (aim for a face ≥ 1/4 of the frame width; frame close, let props run off the edges like a close-up).
- Strong value contrast: a bright, warm subject against a dark background. No glow wash over the face.

## 2. The words: an honest question that ADDS to the title
- 1–3 words on 2 short lines (a 2-word paradox is best): a white lead-in (112–124 px) + the KEY word huge in caption yellow
  #FFD93B (≈150–230 px, as big as fits inside x 30–1050), Montserrat
  ExtraBold caps, thick black outline, in the top third (y ≈ 230–620) — never over a face.
- It adds a new angle to the title, never repeats it (title: "If Jesus Was God, Who Ran the Universe When He Was a Baby?" →
  thumbnail v2: "NEWBORN. / ALMIGHTY?" — v1 "WHO HELD THE / STARS?" was too long and too cryptic). Honest: the video must answer it. No clickbait, arrows, red circles or shock faces.

## 3. Channel marks and reverence
- NO Orthodox/three-bar cross on any thumbnail (owner 2026-12-05: "all thumbnails without orthodox crosses now"). `ThumbFrame`
  draws no mark; `<ThumbFrame mark>` adds a plain gold cross only if the owner asks. Model for the new look: `src/canon/CanonThumb2.tsx`.
- Holy faces: innocent/serene, never smug, sly, grinning or sparkly — check the face at FULL size (a lid line or angled brows
  can read sly; the infant has `wide` for open, wondering eyes; Christ uses `solemn`). No ring or disc of light at a holy head:
  divine light = a broad bloom behind the whole figure, rays or threads.
- Hue-neutral dark vignette (`ThumbVignette`); warm light drawn behind figures (skin colour never shifts).
- (owner, early style rules; "the other channel" here is the outside channel whose thumbnails he sent as examples, not the Jobs or Stickman channel) The other channel's thumbnails are inspiration for the general style only — never copy their characters.

## 4. Checks before sending (every time)
1. Render: `npx remotion still <Comp> out/<name>/thumb_vN.png`.
2. Feed-size check: scale to 180 px wide — can you read the words and see the face? If not, frame closer / fewer words.
3. Full-size face crop: expression right for the moment (see 3).
4. Real-world logic: things sit where they should (baby IN the manger, nothing floating, nothing cut off awkwardly).
5. Word test: cover the text — does the picture alone make you curious? Then count the words (≤ 3).
6. Save as `<topic>_thumbnail.png` in the project root, send with SendUserFile, commit the code.
- WHO IS IT? (owner, manger v3): a holy figure must be recognisable at feed size — show the identifying context (the Christ
  Child IN the manger with the ox and donkey, not a close-up of a baby). Zoom out enough to include it, keep the face readable.

## 5. ADDED 2026-12-24: THE THUMBNAIL LAB (nothing above is removed; where a number differs, this section is newer)
Skill `thumbnail-lab`; research docs/research/TOPTIER_2026-12/02_THUMBNAIL_RESEARCH.md.
- FIRST let the tool watch the finished video: `python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json`.
  Up to six rough candidates, with the plan's words or none, on `out/thumb/<video>/contact.jpg`. Judge them BY EYE: the best one is often not number 1.
- To section 0: a custom Shorts thumbnail is reported open to every creator since 2026-11-23, in Studio on a computer and in the Studio
  phone app (press report: look whether the button shows). File: 2160 x 3840, 9:16, at least 640 px high, up to 50 MB.
- To section 1: most tiles CUT the picture to a centred 2:3 (y 150 to 1770 is left) and the phone search tile writes the title over its
  lower part. Keep the face and the words between 14 % and 67 % of the height and the top right corner clear.
- To section 2: head size and word place come from `python tools/thumb_lab.py --layout "WORDS" --up <n>` or from the brief, never by hand
  (words from y 278, lead font 156 or more; a bare head 50 % wide, a tall hat 37 to 39 %).
- To section 4: render with `--scale=2 --gl=angle`, saved as docs/<video>/<video>_thumbnail.png. After the 180 px look, also run
  `python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>`: it must print PASS.
- Older thumbnails (the manger ones) fail the new title-cover row. They are not remade unless the owner asks.
- The swipe feed shows no thumbnail. Never say one raises views.
