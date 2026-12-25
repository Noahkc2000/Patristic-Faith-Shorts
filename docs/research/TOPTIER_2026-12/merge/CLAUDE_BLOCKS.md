# CLAUDE.md: three blocks and three corrections-log lines, ready to paste

2026-12-24. From `02_verify.md`, `04_verify.md` and `05_verify.md`, tightened. Nothing here is in `CLAUDE.md` yet. The skill text of all three
tasks went in with commit d2b5519, so the older words "the skill changes wait for the owner" are taken out.

## The three blocks (23 lines, for the top part)

```
# ★★ THUMBNAIL LAB (owner 2026-12-24, Christian channel: "find a great thumbnail generator that reads and or watches my video"): no outside
#   tool does this without redrawing our characters, so we have our own: skill `thumbnail-lab`. (1) `python tools/thumb_lab.py <final.mp4>
#   --name <video> --probe out/qa/<Comp>_probe.json` watches the FINISHED video and offers six moments with words (3 at most). (2) Choose BY
#   EYE from `out/thumb/<video>/contact.jpg`; the rank does not choose. (3) DRAW the pick from scene code (ThumbKit, double size), never a
#   blown-up frame. (4) `thumb_lab.py --check docs/<video>/<video>_thumbnail.png --name <video>` must print PASS. Words from y 260 to 270, head
#   35 to 40 % wide: tiles cut the top and bottom 8 % and the search tile covers the lower part. HONEST LIMITS: the swipe feed shows NO
#   thumbnail and no study shows what gets one tapped, so never say it raises views; its words are often weak. Checklist steps F1, F1D.
# ★★ PEOPLE, ROUND THREE (owner 2026-12-24, Christian channel): on EVERY draft with people walk the ONE-PAGE PEOPLE CARD, skill
#   animation-physics `references/PEOPLE_CARD.md` (checklist step E2P). `tools/qa_rig.mjs` also warns BOARD-TILT, KNEEL-BOX, EMPTY-GRIP and
#   BACK-VIEW; `tools/qa_acting.py` prints A5 mirror arms (WARN over 50 %; the furnace 73 %) and A6 eyes on the lens. Look at the picture
#   before fixing: some are false alarms, and from behind only a hand that reaches or holds is mirrored, never one that hangs. TWELVE looks are
#   built and OFF until the owner's yes, one picture of each in `docs/decisions/PENDING_SWITCHES.md`; the new ones are `gaze="read"`,
#   `rest="natural"`, `shoes="formed"`, `limbs="formed"`. After a yes change ONE place (src/engine/Lampstand.tsx), pin the finished videos,
#   run the golden check. HONEST LIMITS: nobody has watched the new looks move in a finished video; turned bodies still cut the far arm.
# ★★ ANY TIME PERIOD: ERA CARD, REFERENCE BOARD, WORLD CARD (owner 2026-12-24, Christian channel: "accuracy of objects of people from any
#   time period i pick"): before any costume, set or object of a NEW video run `python tools/era_card.py find "<story or year>"`, then
#   `show <id>` and `traps <id>` (18 cards, Abraham to today, src/lore/eras; each line marked A, B or C with its source), and write
#   `ERA: <id>` in docs/<video>/cards.md. For every object on screen a second or more `python tools/ref_board.py "<thing>" --era <id>` shows
#   photographs of real ones: LOOK, six of seven proof boards had a wrong picture. Decide in this order: period, place and hour, light,
#   camera, things (skill scene-detail `references/WORLD_CARD.md`). `python tools/qa_values.py <video> --tall` shows flat, dark or empty
#   frames. HONEST LIMITS: a card is knowledge, not drawings, and `castPerson` stops at AD 500; 89 of the 1,264 A lines rest on Wikipedia
#   alone, so check those at a source; shaped shadows, a lamp that lights the room and deeper air are designs only.
#   Nothing in these three blocks is proven to hold a viewer. Details: docs/research/TOPTIER_2026-12/ (hand-overs 02, 04, 05 and merge/).
```

## The three corrections-log lines

```
* [2026-12-24] THUMBNAIL LAB (owner: "find a great thumbnail generator that reads and or watches my video"): about 40 outside products and YouTube features were reviewed and none fits a Short without redrawing our characters, so `tools/thumb_lab.py` watches the finished video, offers six moments with words and checks the finished picture (skill thumbnail-lab). Learned: YouTube's tiles cut the top and bottom of the picture and the phone search tile writes the title over its lower part; words moved lower need a smaller head (the Nicholas thumbnail moved down 60 px fails, because the title then covers the face); the tool finds moments but does not choose (the furnace's best idea was ranked fourth); the older manger thumbnails have the Child's face under that title. Details: docs/research/TOPTIER_2026-12/merge/02_verify.md.
* [2026-12-24] PEOPLE, ROUND THREE (top-tier task 4): the drawn people are still what the owner corrects most, and nothing measured "stiff": in the furnace a person's two arms are mirror images for 73 % of the time. There are now four new looks (OFF until his yes), one decision page with a picture of each waiting look, a one-page people card for every draft, and checks for a tipped body, a boxy kneel, an empty fist, a wrong back view and mirror arms. Learned: a check's advice is not a fix (mirroring a hanging hand turns its thumb away from the body); a sample picture must be searched for faults too (the turned bodies cut the far arm); keep the log of every golden run. Details: docs/research/TOPTIER_2026-12/04_HANDOVER.md, merge/04_verify.md.
* [2026-12-24] ANY TIME PERIOD (top-tier task 5): period facts lived in nine notes that stopped in the 400s and were wrong or too sure in 25 places (the session's own count). There are now 18 era cards with a source on every A line, a tool that puts real objects side by side, and one World Card that fixes the order of deciding (period, place and hour, light, camera, things). Learned: a card can pass every check and still be too sure, so an A line that rests on an encyclopedia page is checked before it decides a drawing; a picture library returns wrong things, so a board is looked at before it is used; our camera travels less than half a metre in two shots of three (58 of 86) and half its moves are a push in (50 of 94); bodies face the lens because the turned body is still switched off, not because each shot chose it. Details: docs/research/TOPTIER_2026-12/05_HANDOVER.md, merge/05_verify.md.
```
