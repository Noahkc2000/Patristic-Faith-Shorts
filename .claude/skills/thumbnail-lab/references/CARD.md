# THUMBNAIL LAB: THE ONE-PAGE CARD

The command is `python`, never `python3`. Prefix `PYTHONUTF8=1`.

## THE FOUR MOVES

1. WATCH (video finished and probed)
   `python tools/thumb_lab.py <final.mp4> --name <video> --probe out/qa/<Comp>_probe.json`
   Read the cast table. Known figure not matched? Add `--known <rig ids>`, or the robe colour it prints: `--known "#8E2A22"`.
   It leaves `docs/<video>/thumb_lab.md` and `out/thumb/<video>/contact.jpg`, `grid.png`, `frames.jpg`.
   It proposes UP TO six. Fewer is normal: no twins, no fillers.
2. SHOW. Open both sheets at full size. Do the by-eye tests. Send the owner the two sheets, one line per option,
   and your pick with the reason. CANDIDATES ONLY.
3. DRAW the pick from scene code with `ThumbKit`. COPY the brief's two lines from the page, do not tune them:
   `frameExact(...)` (the camera) and `<ThumbText .../>` (the words). One still at double size, inside the render lock:
   `npx remotion still <Comp> docs/<video>/<video>_thumbnail.png --scale=2 --gl=angle` (one bundling tool at a time).
4. CHECK `python tools/thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` must print PASS.
   It leaves `docs/<video>/thumb_check.json`. Then the by-eye tests again, on the still. A PASS is not the end.

## NOTHING DRAWN YET: THE COVER FRAME

The page names one frame ("Stop at 0:03.5"), the reason, the weak point, two spares. Only that: add `--cover` to the command.
Look at `out/thumb/<video>/cover.jpg` first. In the YouTube phone app: Edit on the thumbnail (last upload screen, or later: Your
videos, three dots, Edit), slide to the second, Done. A drawn thumbnail, uploaded in Studio, is what we want; this is for a video that has none.

## THE WORDS

- The tool does not write words. It never cuts them out of the narration.
- They come from the plan (`hook_lab.json`, the Thumbnail section of `youtube.md`) or from you: `--try-words "A B|C D"`.
- NO WORDS is better than weak words.
- A clear question that says what the video is about (the owner, 2026-12-31). 3 words is the aim; a full question he asks
  for goes in three lines and is checked with `--max-words 5`. A word the title lacks. Never the title again. No bait.
- The picture is MADE for the tile: two things that pull against each other, a face that reacts, one bright spot, the
  thing the question is about held large. Never one figure standing on an empty ground. SKILL.md section 5b.
- Never the answer, also not in other words: tell the tool the other wordings, `--answer "his forehead; between his eyes"`. Never the outcome (WALKED OUT ALIVE, DAVID WINS). A question mark when the claim is only likely.
- Never the words of a thumbnail this story already has on the channel: `--used "ONE SPOT"`, or a note in the pack.
- The picture shows them (the tool cannot see that: you look).
- White lead, big yellow key, black outline, at the top. Never on a face. Never on the hat. Never yellow on gold.

## HEAD AND WORDS: ONE PLAN

- Never by hand. Never move one thing alone.
  `python tools/thumb_lab.py --layout "WORDS" --up <n> [--points "dx,dy"]` gives both.
- What to expect, with words from y 278: bare head 50 % wide · a helmet with its spike 39 % · tall cap and a hand at the lips 37 %.
  No words: 56 %.
- The hand that carries the story stays above y 1320 (the search tile writes the title there).
- A bigger head under a tall hat: `--from-tile` (about 4 points more; one small page then cuts the first word).
- Something else carries the story (a stone, a gift)? Name it: `--check ... --keep "the gift:300,1380,160,200"`.

## BY EYE (the tool cannot)

1. One second, phone size: who is it, what is happening?
2. Eyes on the viewer, or on the thing that happens.
3. The feeling fits. No shock face. No grin on a holy figure.
4. Arms, hands, props: nothing through anything.
5. No arrow, red circle, three-bar cross, or ring behind a holy head.
6. Words covered: the picture still asks the question. Title covered: the words add something.
7. It does not give the ending away.
8. The video pays what it promises.
9. THIS picture shows THESE words.
10. The hat is clear of the words. No hand under the title.

## SAY IT EVERY TIME

"In the Shorts feed people see the video, not this picture. It is seen on your channel page, in search and on the
Home shelf." Never: "this will raise views."

## NEVER

- A blown-up frame as the final.
- An AI generator for our characters or a holy figure.
- A designed still at the start of the video for the thumbnail's sake.
- A final picture before the owner has picked.
- A three-bar cross (the check fails it: K12).

## AFTER EDITING THE TOOL

`--self-test` passes · the real Nicholas thumbnail still passes `--check` · every `--plant` fault is still caught
(seven FAIL, two WARN) · `python tools/thumb_lab.py --fresh <video>` says whether a check on file is still good.
After a change to a RULE also `python tools/thumb/breaks.py`: its last line must say 0 missed and 0 stale.
