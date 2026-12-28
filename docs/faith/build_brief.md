# faith: BUILD BRIEF (2026-12-27). Read this first, whole.

Video: "Why Isn't Faith Alone Enough?" Christian channel Short, 1080 x 1920, 30 fps, 92.40 s = 2772 frames, composition id `Faith`.
This is a PLAN. Nothing is drawn yet. The main session reviews it before any scene code.

## 1. What to read
- Words and beats: `docs/faith/script_human.md`, `docs/faith/beats.md`. The words are recorded and fixed.
- Times: `docs/faith/timing.md`. Voice: `public/audio/faith.mp3`. Words file: `src/data/faith_words.json`.
- Shots: `docs/faith/shots.json` (31). Each has cut times, place, who, camera and why, what is shown, hands, words, what builds it, which file.
- Places, people, objects, traps: `docs/faith/cards.md`. Colours: `docs/faith/colour_script.json`. Real images: `docs/faith/images.md`.
- **Where `shots.json` differs from the script's or the beat sheet's picture notes, `shots.json` is the newer thought.** The changes are in section 7.

## 2. House rules that bite
- `python` with `PYTHONUTF8=1`. Renders with `--gl=angle`, one at a time, `out/.render_lock` respected.
- Every time comes from `tl.at('phrase', after)`. A cut lands 0.02 s before its word. One exception: shot 26 cuts at 75.10 s, inside the silence.
- Touch only `src/faith/**`, `docs/faith/**`, `out/faith/**` and the ONE line in `src/Root.tsx`. Shared rig, engine and set files are not edited: copy what must change.
- People: `<LampstandStyle people="2027">` + `LampRig` + `<Lit>`, one `lightPlan` a shot. No `light` or `rim` by hand.
- Words between x 90 and 990, top words at y 260 or lower. Important things at y 20 to 58 %. Captions y 62 to 72 %. Nothing important below y 1490, or right of x 870 from y 640 down.
- From the last video: a hand needs a wrist, a sleeve and an elbow that make sense. Every hand rests on or does something. A shade on skin is the same skin, darker. Short hair from behind
  needs hair down to the nape, or it reads as a blank face (shots 8, 18, 21, 22, 26). Read every caption page against its picture. Look at every still, head to feet, before the first full render.
- A person's face is never centred front-on in this plan. Hands are never clasped: the two men and the reader always hold, give, press or carry.

## 3. Shared pieces FIRST (the main session, one after another)
1. `src/faith/faithTimes.ts`: timeline, `at`, `endOf`, `CUT[1..31]`, `FAITH_FRAMES = 2772`. Pattern: `src/sin/sinTimes.ts`.
2. `src/faith/FaithCast.tsx`: the reader, Luther, the hungry man, the householder, Chrysostom. One proof sheet with all five, front, three-quarter and back.
3. `src/faith/FaithPaper.tsx`: everything made of paper, each as one component:
   `BiblePage` (start from `ScripturePage` and `layoutPage`, `src/hell/HellProps.tsx`) · `BookSpread` (a book page that holds a picture, with a turning leaf) · `RealSheet` (a real scan on a sheet with thickness, shade and lamp light) ·
   `QuillLine` (the written line: how much is written, wet to dry, dry to dust) · `PapyrusLetter` · `GreekBook`.
4. `src/faith/FaithOpen.tsx`: shots 1, 2, 3 and 31. Seconds 0 to 2.5 are built and judged before anything else (the opening gate, three versions of the first-second event).

`QuillLine` is used in shots 11, 28 and 29. `BiblePage` in 1, 2, 3, 5 and 31. The two men are in group C only.

## 4. Groups that can be built side by side (each touches only its own files)
| Group | File | Shots | Own place |
|---|---|---|---|
| A: evidence and street | `src/faith/FaithShotsA.tsx`, `FaithStreet.tsx` | 4, 5, 6, 12, 13, 14, 17 | a small street of today (new); the table |
| B: the Wartburg | `src/faith/FaithShotsB.tsx`, `FaithLutherRoom.tsx` | 7, 8, 9, 10, 11, 25, 28, 29 | a wood-lined room (new, from `src/engine/sets/Kit.tsx`) |
| C: the door | `src/faith/FaithShotsC.tsx` | 18, 19, 20, 21, 22, 27, 30 | `nazarethHouse`, outside and inside, night, rain on top |
| D: light | `src/faith/FaithShotsD.tsx`, `FaithChurch.tsx` | 15, 16, 23, 24, 26 | the gift (a plain home corner), a copy of `Basilica`, a `LandscapeShot` |

Each group has its own test root, `FaithRootA.tsx` to `FaithRootD.tsx`. Then the main session writes `FaithVideo.tsx` (groups, captions, quiet times, voice) and `faithSound.ts`.
Three groups at once is enough: start B, C and D; A starts when one is done.

**Frames:** A 285-569, 1078-1273, 1489-1565 · B 569-1078, 2128-2253, 2462-2628 · C 1565-1928, 2381-2462, 2628-2740 · D 1273-1489, 1928-2128, 2253-2381 · Open 0-285, 2740-2772.

**Quiet times for the captions** (a card or the page already says the words): shot 3 from 5.8 to 9.1 s · shot 10 from 30.5 to 32.6 s · shot 25 from 72.5 to 75.1 s · shots 1, 2 and 31: the headline is up, so one caption
line only.

## 5. Hero moment and spectacle (both pass their checkers on paper)
- **Hero, shot 11** (seconds after its cut at 32.63): eyes to the page 0.45 · body 0.55 · wind-up 0.95 · the pen goes down 1.48 (34.11 s, "word") · word whole 2.28 (34.91 s, "Alone" is 34.94) · settled 2.50 · camera arrives 2.18 · cut 3.30.
- **Spectacle, shot 26:** `lightReveal`, `holy: true`, peak 77.47, turn 1.4, hold 1.88, flash 0.2, shake 0. It hushes at 75.47, turns from 76.07, holds to 79.35. No bell, no riser, no thud.

## 6. Dear and cheap
- **Dearest:** 20 and 27 (two people, a moving door, a touch or a handover, rain and lamp light in one picture). 11 (a hand at macro size that really writes six letters). 26 (many people from behind on a slope, cloud and rays).
- **Next:** 23 (a church with standing hearers), 7 (the new room, seen once in full).
- **Cheapest:** 12, 13, 28, 14, 21, 31.
- **To save hours, in this order:** join 12 and 13 into one shot · let 4 begin already standing still, with fewer passers-by · film 25 with the page, hand and sleeve of shot 11.

## 7. What this plan changes from the script and beat sheet
1. The portrait is in a book on the reader's table, not pinned to a dark wall. It did not exist in the Wartburg winter.
2. Shot 7 (his room, from the front quarter) stands between the portrait and his back, so the viewer sees who he is and why he has a beard.
3. The word that lifts off in shot 29 is on our drawn line, not on the real printed page.
4. The letters slide together on "James agrees", not one beat earlier.
5. The pen's scratch falls into the short silence before "Alone". It is the only sound there.
6. The low table and a small high window stand in for "the table" and "a lit window".

## 8. Checks run on this plan (2026-12-27)
- `python tools/qa_firstcut.py docs/faith/shots.json`: FIRST CUT ON THE PLAN: PASS.
- `python tools/qa_camera_plan.py --name faith`: PASS, 0 failures, 5 warnings. Two are meant: in shots 9 and 22 the space BEHIND the man is the picture (his shadow; the dark shapes). Two say three close shots stand
  in a row (1 to 3, 11 to 13): the opening stays on its page on purpose, and 11 to 13 change place, light and hand. One says the average shot is 2.98 s (goal 1.8 to 2.8): fewer shots build faster.
- Colour script: `npx tsx tools/qa_light.ts --script` PASS on the full form. 5 looks, 61 % warm, no colour family above 40 %.
- `checkHero` and `checkSpectacle`: no findings.
- **The plan has no picture yet.** Camera numbers for the close shots are real sizes on a table (13 to 95 cm of picture height); if a page is drawn flat in 2D, keep the framing and drop the numbers.

## 9. Still open
1. **Paul's Greek:** no file. See `cards.md`, REAL IMAGES. Clean Greek type is ready to build today; a scan of Erasmus is the real image.
2. **Rights on the 1522 scan:** the Commons page shows a public-domain tag AND CC BY-SA 3.0 for the scan; `images.md` says only "Public domain". Safest: keep the source and licence in the pinned comment, or use another scan.
3. **The ring's place:** `images.md` points one line too low. Right box on the 1500 px scan: x 592 to 908, y 555 to 590. At full screen width the phrase is blown up about 2.5 times: look at how soft it is.
4. **The 1522 woodcut** beside the portrait (shot 6): yes or no. Advice: yes.
5. **Luther's 1530 words** (shot 13) and the Preface line (shot 25): take the wording from `claims.md` when the cards are made, letter by letter.
6. **Not made yet, and the checklist asks for it before scene code:** the animatic, `hook_plan.json`, `hook_lab`, the cold read, the prediction, `firstcut_plan.json`, a hero page.
7. **Music:** people-made only; `docs/faith/music.md` is not written.

## 10. The main session's decisions on this plan (2026-12-27, evening)
1. Paul's Greek is CLEAN TYPE that we draw, labelled "PAUL'S GREEK, ROMANS 3:28". It is not a real image and is never called one. The line, as in the Greek text Luther worked from: λογιζόμεθα οὖν πίστει δικαιοῦσθαι ἄνθρωπον χωρὶς ἔργων νόμου. Use a font that has polytonic Greek; LOOK at the still.
2. The 1522 woodcut is NOT added. The only real images are the two in `docs/faith/images.md` (the ring's box there is now right: x 592 to 908, y 555 to 590).
3. Shots 12 and 13 are ONE shot. Shot 4 begins already standing still, with few passers-by. Shot 25 reuses the page, hand and sleeve of shot 11.
4. Changes 1 to 6 of section 7 are accepted. The pen scratch in the silence before "Alone" is accepted.
5. Chrysostom is a PRIEST: no halo, no bishop's stole, no ring of light behind the head; the church shows no mountain.
6. Skipped on purpose, for the fast path, and said to the owner: the animatic, the hook lab's five first frames and the cold read. `shots.json` is the plan; every shot's still is looked at head to feet instead.
7. No shared rig, engine or set file is edited. After the build `GL=angle node tools/qa_golden.mjs` is still run once.

## 11. The owner's new rule (2026-12-27, late): text to READ is plain English
- Shot 11 and wherever the quill writes: the viewer reads **ALONE**, large and plain. The old word "alleyn" may sit small beside or under it as the proof, never the other way round.
- The 1522 page: the scan is the proof, the ring sits on its three words, and beside it, large, in plain letters: "ALONE THROUGH FAITH", with the small label "LUTHER'S NEW TESTAMENT, 1522".
- Paul's Greek line: it is shown small as the proof; the thing to read is its plain English, word under word, "justified by faith apart from works of the law", with a visible GAP or a small "no 'alone'" mark where the extra word would stand.
- Every other word on a page, letter, card or label that the viewer is meant to read: plain English capitals or a clear book face. No blackletter, no long s, no cursive that needs a second look.
