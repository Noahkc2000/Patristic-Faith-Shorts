# THUMBNAIL LAB: THE ONE-PAGE CARD

The command is `python`, never `python3`. Prefix `PYTHONUTF8=1`.

## THE FOUR MOVES

1. WATCH (video finished and probed)
   `python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json`
   Read the cast table. Known figure not matched? Add `--known <rig ids>`.
   It leaves `docs/<video>/thumb_lab.md` and `out/thumb/<video>/contact.jpg`, `grid.png`, `frames.jpg`.
2. SHOW. Open both sheets at full size. Do the by-eye tests. Send the owner the two sheets, one line per option,
   and your pick with the reason. CANDIDATES ONLY.
3. DRAW the pick from scene code with `ThumbKit`, from the builder's brief on the page. One still at double size:
   `npx remotion still <Comp> docs/<video>/<video>_thumbnail.png --scale=2 --gl=angle` (one bundling tool at a time).
4. CHECK `python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` must print PASS.
   It leaves `docs/<video>/thumb_check.json`. Then the by-eye tests again, on the still.

## THE WORDS

- HEAD SIZE (checked 2026-12-24): words from y 260 to 270 only fit with a SMALLER head: about 35 to 40 % of the width, its centre near y 1060
  to 1085. The Nicholas thumbnail (head 47 %) moved down by 60 px or more FAILS: the search tile's title covers the face.
- 3 words at most. None is allowed.
- A word the title lacks. Never the title again.
- The picture proves them. No bait. Never the answer.
- A question mark when the claim is only likely.
- White lead, big yellow key, black outline, at the top. Never on a face. Never yellow on gold.
- Lead word font about 140 px when it fits (the old 112 to 124 is small for the smallest tiles).
- Words start at y 240 to 270, not at the very top.
- Face and words between 14 % and 67 % of the height. Top right corner clear. Tiles cut the top and bottom.

## BY EYE (the tool cannot)

1. One second, phone size: who is it, what is happening?
2. Eyes on the viewer.
3. The feeling fits. No shock face. No grin on a holy figure.
4. Arms, hands, props: nothing through anything.
5. No arrow, red circle, three-bar cross, or ring behind a holy head.
6. Words covered: the picture still asks the question. Title covered: the words add something.
7. It does not give the ending away.
8. The video pays what it promises.

## SAY IT EVERY TIME

"In the Shorts feed people see the video, not this picture. It is seen on your channel page, in search and on the
Home shelf." Never: "this will raise views."

## NEVER

- A blown-up frame as the final.
- An AI generator for our characters or a holy figure.
- A designed still at the start of the video for the thumbnail's sake.
- A final picture before the owner has picked.

## AFTER EDITING THE TOOL

`--self-test` passes · the real Nicholas thumbnail still passes `--check` · every `--plant` fault still fails.
