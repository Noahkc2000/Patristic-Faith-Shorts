# baptism: BUILD BRIEF (2026-12-24). Read this first, whole, before any work on this video.

Video: "Jesus Had No Sins. So Why Was He Baptized?" Christian channel Short, 1080 x 1920, 30 fps, about 35.0 s.
Owner said on 2026-12-24: "heres the audio go ahead with the video". He is a beginner and reads on a phone. Decide, do not
ask him questions. Never tell him "it meets the rules" about something you would not call good.

## 0. House rules that bite on this PC
- Type `python` with `PYTHONUTF8=1`, never `python3`. Renders: `GL=angle` (or `--gl=angle`).
- Skill hooks do not run here: load skills by hand with the Skill tool before the work they cover.
- RENDER LOCK: if `out/.render_lock` exists, another job is rendering. Wait for it to go. Never remove it. One render at
  a time (each bundle copies about 3.7 GB): delete each bundle when its render is done.
- Other sessions share this folder. Touch only `src/baptism/**`, `docs/baptism/**`, `public/audio/baptism*`,
  `src/data/baptism*`, `out/baptism/**`, `out/qa/Baptism*`, and the ONE registration line in `src/Root.tsx` (or wherever
  comps are registered). Never stash, reset or switch branches. Commit only when your task says so, by exact path, as
  `git -c user.name="PC render session" -c user.email="pc-render@localhost"`, message ending
  `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.
- Shared rig or engine files (`src/characters/**`, `src/engine/**`, `src/props/**`, `src/fx/**`) are NOT edited. If a
  thing is missing there, draw it in `src/baptism/`. (If you truly must add an opt-in option to a shared file, stop and
  report instead.)
- Do not edit anything under `.claude/`.
- Report honestly. A failing check row is opened and fixed, or named with its reason. Look at every proof picture at
  full size before you say a thing is done.

## 1. What already exists (do not rewrite the story)
- THE STORY: `docs/baptism/beats.md` (8 beats; voice, picture, acting, sound per beat). The words are FIXED and recorded.
- `docs/baptism/cards.md` (WHEN / WHERE / WHO, casting cards, object cards, costume line, period traps). ERA: roman_judea.
- `docs/baptism/hero.md` (the hero moment, the ONE spectacle `lightReveal`, the hold-then-snap).
- `docs/baptism/claims.md` (what is Scripture, what is ours), `hook_plan.json`, `hook_lab.md`, `colour_script.json`,
  `board.json`, `question.json`, `script.md` (hook audit, weak points).
- THE VOICE (final, never stretch or re-time it): `public/audio/baptism.mp3` (34.56 s), word times
  `src/data/baptism_words.json`. Source take kept at `voiceover/output/baptism_a.mp3`.

## 2. Real word times (seconds) and the beats on them
| Beat | From | To | Words |
|---|---|---|---|
| B01 hook, picture A | 0.00 | 2.20 | "John (0.16) baptizes sinners. (ends 1.80)" |
| B01 hook, picture B (first cut 2.20, just before "Then" 2.28) | 2.20 | 4.20 | "Then Jesus (2.84) gets in line," (ends about 3.9) |
| B02 no sins | 4.20 | 6.95 | "but (4.33) Jesus has no sins to wash away." (ends about 6.8) |
| B03 John says no | 6.95 | 12.35 | "John (7.23) tries to stop him. 'I (8.79) need to be baptized by you, and you come to me?'" |
| B04 allow it | 12.35 | 16.60 | "But (12.47) Jesus says, 'Allow (13.80) it now.' So (15.10) John (15.66) allows it." |
| B05 the same water | 16.60 | 19.95 | "Jesus (16.77) steps into the water where they confessed their sins," (ends 19.91) |
| B06 under (NO WORDS) | 19.95 | 22.20 | 2.3 s of the voice's own silence |
| B07 the sky opens (TURN) | 22.20 | 29.35 | "but (22.24) the sky opens. (ends about 23.6) A (24.05) voice says, 'This (25.27) is my beloved Son, with whom I am well pleased.'" (ends about 29.1) |
| B08 the answer | 29.35 | 35.00 | "Christians (29.51) have long read it this way. (ends 31.47) [0.63 s] He (32.10) went in to stand where we stand." (ends 34.52) |
The video ends 0.45 s after the last word: 34.97 s = frame 1049; use 1050 frames (35.0 s).
In code, every time comes from the words file through the timeline helper (`tl.at('phrase', after)`), never typed seconds.
Give `after` whenever a phrase occurs twice ("Jesus", "John", "but", "stand", "sins").

## 3. Fixed design decisions
- Spelling on screen: **baptized** (z).
- Question on screen from frame 0: **WHY WAS JESUS BAPTIZED?** (two lines, starts at y 260 or lower, x 90 to 990;
  `HookHeadline` or the words kit). Small guess line under it from 1.5 s: **TO BE FORGIVEN?**, struck through ON "no sins"
  (about 5.4 s), then the label **WITHOUT SIN · HEBREWS 4:15**. Word captions (`LampCaptions`) start at the first cut
  after line 1 (4.20 s).
- Verse cards (`VerseCard`, words kit): MATTHEW 3:14 on at 6.95 s (it must be on screen by 7.0 s), words lighting from
  "I need"; MATTHEW 3:15 from 12.35 s with "Allow it now" lit. Card in the upper third, heads below it, caption hidden
  while the card shows the same words. Small references: MATTHEW 3:6 (B05), MATTHEW 3:17 (B07). Tag **AN OLD READING**
  above the caption on "Christians have long read it this way." Nothing on the last line but the caption.
- Phone-safe numbers (final): words between x 90 and 990, below y 170, above y 1492; left of x 870 from y 755 down;
  nothing in the top right corner (right of x 798 above y 248). Caption capitals 60 px, labels 32 px, references 26 px.
  See `.claude/skills/phone-screen/PHONE_CARD.md` and `PHONE_SAFE` in `src/engine/words/WordsStd.ts`.
- Narrator only. No talking mouth is ever the picture: in B03 we look over JOHN's shoulder at Jesus (John's hand carries
  his words), in B04 over JESUS's shoulder at John (Jesus's hand lowers John's wrist). Christ's mouth stays closed.
- Hook: DOUBLE. Picture A 0 to 2.20 s (side view, water line, John pouring over a bowed man, the line on the bank with
  Jesus next in it), first-second EVENT: at about 0.9 s John's eyes lift, his head follows, his pouring hands stop in the
  air, dripping. Cut at 2.20 s to picture B: closer on Jesus at the water's edge between the tax collector and the
  soldier, John's wet shoulder at the frame edge. Device: hand-enters. Sound under the hook: the voice + water poured
  from two hands, nothing else.
- Hero moment: B05 + B06 (He wades in; He goes under; held under water 1.3 s). Spectacle: `lightReveal` ON "opens"
  (word start about 23.16 s... take it from the words file): light through ONE ragged opening in the grey cloud, a white
  rock dove comes down it. Witness: John, whose face changes 0.2 s before the peak. No shake, no flash over 0.35.
- Last beat: the SAME side framing as frame 0; Jesus stands where the bowed man knelt, wading toward the bank; ON
  "where we stand" the tax collector steps down into the water beside Him; held 0.5 s with the camera still moving; hard
  cut at 35.0 s that match-cuts to frame 0 (loop). No fade.
- Colour (docs/baptism/colour_script.json): grey overcast river 0 to 16.6 s · brown-green water 16.6 to 22.2 s · pale
  gold light from the opening 22.2 to 29.35 s · warm low sun over the whole bank to the end. Real changes (place,
  weather, light), never a grade alone.

## 4. Reverence and accuracy (a fault here is a failed video)
- Christ (`CHRIST` from src/characters/cast.tsx, `holy`): calm, strong, unhurried. Never startled, never a wide smile, no
  teeth, mouth closed. No halo, ring, disc or glow centred on His head. No fast camera, no shake, no dutch, no punch-in
  on Him; camera level or low, never high looking down. In the water He keeps the red tunic on (never bare-chested); the
  blue cloak is SEEN laid over a tamarisk branch in B05 and stays there; His sandals stand under it.
- John the Baptist (`JOHN_BAPTIST` in src/lore/loreCast.tsx, `holy`): about thirty, dark hair and beard, camel-hair
  garment, leather belt, barefoot in the river, wet to the elbows. Solemn; recognition; a raised palm; gives way; awe with
  the mouth shut. Pours with his cupped HANDS (no shell, no jug).
- The Father is never drawn: light and the narrator. The dove is a real white rock dove (wings with flight feathers, fan
  tail), never a glowing shape. The crowd is never shown hearing the voice: small, from behind.
- The Jordan: narrow, muddy BROWN-GREEN, opaque; steep pale clay banks; reeds, tamarisk, willow; bare Judean hills.
  Winter, mid-morning, covered sky. Never a wide blue river, never palms or cactus at the water.
- The soldier is a LOCAL soldier (short tunic, cloak, sword belt, plain helmet under his arm), never a legionary in plate.
- A body in the water: only a faint fading shape below the surface (mask + tint), never clear legs or a tinted box.
- Every new person through the one switch: `LampstandStyle` + `LampRig` + `lampLook` (src/engine/Lampstand.tsx), the
  flesh hands on, ONE light plan per shot with `<Lit plan at>` (src/engine/light), hands from the hand planner
  (`src/engine/hands/TwoHands.ts`: `leadByWrist`, `handOnShoulder`, `oneHand` ...), extras from `castPerson` / `castCrowd`.
  Never `pose="staff"` or `pose="spear"`. Every explicit hand target checked. Palm or back of hand decided for every hand.
- Words only from the words kit (`src/engine/words/WordsKit.tsx`).
- Look at how the last finished video is put together and copy its structure: `src/nicholas/` (NicholasVideo.tsx,
  nicholasTimes.ts, NicholasWorld.tsx, NicholasCast.tsx, NicholasShotsA.tsx, NicholasShotsB.tsx, nicholasSound.ts) and
  `docs/nicholas/build_brief.md`. The furnace video (`src/furnace/`) is the other model.

## 5. File plan for the code
`src/baptism/baptismTimes.ts` (tl, T, CUT from the words file) · `BaptismCast.tsx` (looks; Jesus with and without the
cloak; John wet; the tax collector, soldier, bowed man, women, child, line extras, two Pharisees) · `BaptismWorld.tsx`
(the river place: sky with the cloud deck and its opening state, hills, banks, reeds and tamarisk, the mud ramp, the
opaque moving water with rings and a current left to right, the under-water view; light per act) · `BaptismOpen.tsx`
(0 to 4.20 s, built FIRST) · `BaptismShotsA.tsx` (B02 to B05) · `BaptismShotsB.tsx` (B06 to B08) · `BaptismVideo.tsx`
(comp `BaptismVideo`, 1050 frames, the voice, captions) · later `baptismSound.ts`.

## 6. Order of work and the checks (each stage is a separate hand-out)
1. PLAN: real times into `beats.md` (then `python tools/qa_story.py baptism`, 85 or more, no FAIL); `hook_plan.json`
   `cut1_at` = 2.2; the animatic `docs/baptism/animatic.json` (copy `docs/nicholas/animatic.json`'s form),
   `npx tsx tools/make_animatic.ts docs/baptism/animatic.json --render`, fix every FAIL, write
   `docs/baptism/animatic_review.md`; `python tools/qa_camera_plan.py --name baptism`;
   `python tools/qa_firstcut.py docs/baptism/animatic.json --json docs/baptism/firstcut_plan.json`.
2. SET + CAST + OPENING: seconds 0 to 4.2 built first, THREE versions of the first-second event compared on stills,
   the best one kept; `python tools/qa_opening.py` pixel part; stills at frames 0, 15, 30, 45, 66, 90, 120.
3. THE REST: B02 to B08, shot by shot, stills of every shot looked at full size before moving on.
4. DRAFT: full render with `bash tools/render_qa.sh BaptismVideo out/baptism/baptism_draft.mp4` (or the documented
   way), then `python tools/qa_all.py out/baptism/baptism_draft.mp4 --comp BaptismVideo --name baptism` and
   `python tools/qa_phone.py`, `python tools/qa_six.py`, the 1-fps sheet with cover zones, the owner's-eye checklist.
5. SOUND + SCORE + MASTER, final gate, upload pack. `python tools/checklist.py baptism --comp BaptismVideo` at each stage.

## 7. STATE OF THE BUILD (kept current; newest last)
- 2026-12-24, stage 1 DONE: real times in beats.md (qa_story 96, no FAIL), hook score 100 on the real voice, animatic
  version 4 (16 shots, PASS, `out/animatic/baptism_v4_sheet.jpg`, review in `animatic_review.md`), camera plan PASS,
  first cut PASS on `shots.json`.
- Changes decided by eye after looking at the version 4 sheet (to be made as animatic version 5, then built that way):
  1. Shots 3 and 4 become ONE shot, 4.20 to 6.95 s: Jesus in the line from the knees up, the tax collector's shut fist
     on his coin bag on one side and the soldier's fist on his sword belt on the other, His open empty hands between
     them. No insert of strangers' hands while the voice says "But Jesus": He stays on screen.
  2. The Matthew 3:15 card shows only the sentence with the quotation (no "Then he allowed him."), stays over shots 6
     and 7, and lights only "Allow it now".
  3. Shot 15 (29.35 to 31.8 s) is not a close-up of one stranger: a slow truck along three faces of the line in the new
     warm light (the soldier, the older woman, the tax collector), ending on the tax collector as he lifts his eyes and
     his fist opens on the coin bag. The tag AN OLD READING sits clear of every head.
  4. Going under the water needs no deeper river: the water is opaque, so the figure is moved down behind the surface
     line and clipped there; below the line only a faint fading shape is drawn.
- Stale times still to correct: `colour_script.json` (acts now 0 to 16.6, 16.6 to 22.2, 22.2 to 29.35, 29.35 to 35.0;
  dur 35.0), `hero.md`, `board.json`.
- 2026-12-24, stage 2 DONE (helper): `src/baptism/` holds baptismTimes.ts, BaptismCast.tsx, BaptismWorld.tsx, BaptismOpen.tsx
  (RiverStage = the stage for every shot; PictureA, PictureB; LightShaft, UnderRiver, Wade, CLOAK_TREE, JESUS_TUNIC,
  PHARISEE_1/2), BaptismVideo.tsx (4.2 to 35 s is a TEMPORARY picture), BaptismSetTest.tsx. Animatic version 5 is
  `docs/baptism/animatic.json`. Pictures: `out/baptism/review_open.jpg`, `review_set.jpg`, `review_cast.jpg`.
- DECIDED BY EYE on those pictures (coordinator, 2026-12-24):
  OPENING = VERSION 1 is kept. It is GOOD, not yet VERY ENGAGING. Corrections before it is judged again:
  O1. John's look must read as AT JESUS, not at the lens: at the event his HEAD turns toward Jesus (a three-quarter head
      turn, eyes lead by 2 or 3 frames); the cupped hands stay where they are and stop dripping. Pupils alone do not read.
  O2. Seconds 1.0 to 2.2 must not go quiet: the bowed man lifts his head and turns it the way John looks (water running
      off his hair), and the tax collector behind Jesus looks down and away. Jesus stays still and calm. The slow camera
      truck goes on.
  O3. The tax collector's face is WHOLE and left of x 870 (he is cut by the screen edge now), or he is moved.
  O4. JOHN'S LOOK: bare arms, hair garment and leather belt are accepted (Mark 1:6; no mantle). His long hair stays but
      must not read as Jesus's hair: near-black, rougher (uneven ends), a longer fuller beard, weathered skin. Jesus keeps
      the channel's look unchanged.
  O5. Picture B: the soldier's hands read as TIED at the wrists. One hand rests on his sword hilt at the hip, the other
      hangs; no helmet. His head is not higher than Jesus's. Jesus looks down at the water (head a little down and
      turned), not at the lens.
  SET: accepted. Two small things: the far hills read as smooth sand dunes (add rock bands, gullies and scrub dots so
  they read as dry marl hills), and the water's edge wants more reeds and tamarisk on the left. Low priority.
  CAST: accepted as drawn.
- STAGE 3 HAND-OUT (two helpers, one writer per file):
  HELPER A owns BaptismOpen.tsx, BaptismCast.tsx, BaptismWorld.tsx, BaptismVideo.tsx, baptismTimes.ts, src/Root.tsx and
  writes BaptismShotsA.tsx: O1 to O5 first, then B02 to B05 (4.20 to 19.95 s). It wires BaptismVideo.tsx from
  `SHOTS_A` / `WordsA` (its own) and `SHOTS_B` / `WordsB` (imported from ./BaptismShotsB).
  HELPER B owns ONLY BaptismShotsB.tsx (B06 to B08, 19.95 to 35.0 s) and reads the other files without editing them.
  Its FIRST act is to create the file with stub exports `SHOTS_B: {from: number; C: React.FC<{t: number}>; name: string}[]`
  and `WordsB: React.FC` so helper A can wire them.
  RENDERING: one at a time. Before any still or clip render: wait until `out/.render_lock` is gone, create it with your
  name in it, render, then remove YOUR lock. Never remove another's.
- 2026-12-24, stage 3 HELPER A: O1 to O5 built in version 1; `BaptismShotsA.tsx` holds B02 to B05 (six pictures: empty hands,
  John bars the way, allow it now, John gives way, the cloak, into the water); `BaptismVideo.tsx` is wired (A, B, SHOTS_A,
  SHOTS_B, all words, `QUIET_B`). New cuts: `CUT.c4b` 14.995 s, `CUT.c5b` 17.50 s. Pictures: `out/baptism/review_A.jpg`.
- People: draw John ONLY with `<John>` (BaptismCast.tsx: near-black rough hair and full beard in front, `back` for behind, `layer="arms"`
  works); `<LampRig look={JOHN}>` alone misses the hair and beard. Jesus from behind = `<JesusBack>`.
- THE CLOAK for later shots: `people={[...cloakOnTree(cam, t), ...]}` (BaptismShotsA.tsx): a young tamarisk stem, the blue cloak over
  its low limb, the sandals. World position `CLOAK_AT` = [3.06, 1.27, -2.47], ground about 0.34 there. The big tamarisk stands behind it.
- HAND-OVER at 19.95 s (CUT.c6), light 'river': Jesus at `END.jesus` [0.21, -0.42, 0.12], front to us, red tunic and belt, waist-deep,
  hands low at His sides, chin a little down, turn -0.2, mouth closed. John at `END.john` [-0.62, -0.42, 0], viewer's left of Him, `<John>`
  turn 0.6, pitch 0.16; his rig hand `r` on Jesus's near shoulder (`handOnShoulder`, moved [-30, -8]), the other hanging. This is the state
  helper B's shot 10 starts from. Camera = `camWade(CUT.c6)`: pos [0.758, 1.280, 7.458], target [0.118, 0.766, 0.144], fov 34.
  On the bank: soldier [-0.65, -4.4], farmer [0.55, -7.0], tax collector [1.18, -3.0] (he has just lifted his eyes).
- Helper A, round 2: in picture A John's whole body dips (3 frames), then straightens and draws back (`bodyAt` in BaptismOpen.tsx; the pour follows his hands). Jesus's walk is now ONE planned walk over pictures A and B (`jesusWalks`, begins at 1.24 s), so the 2.2 s cut lands inside His first step. B02 opens wider and lower (H 4.3, camera 6 degrees up). B03 stands John 0.4 m farther from Jesus and is wider, so the "wait" palm is at chest height in clear air.
- 2026-12-24, HELPER C, FULL DRAFT: `out/baptism/baptism_draft.mp4` (1050 frames, voice only). Pictures: `out/baptism/review_draft.jpg`, `review_keys.jpg`, `phone_sheet.jpg`, `phone_mock.jpg`.
- 12.35 s cut: John's open hand (chest height) carries over it; Jesus takes that wrist on "Allow" and has lowered it by 14.9 s. Peak: John's brows high, eyes open and up (`AWE`), the woman left out of shot 12.
- Two closer framings added inside long lines (no word moved): `CLOSER3` 10.84 s ("and you come to me?") and `CLOSER14` 27.26 s ("with whom I am well pleased").
- Jesus's hands 22.2 to 35 s (`HandsUp`): left hand hangs, thumb to the body; the right forearm rises, palm up only once it has left His side; at 25.3 s it sinks and both hang. Last shot: both hang.
- Last shot: tax collector whole from the first frame, child removed, the coin bag lies on the bank. His walk is `planRoute({t0: T.stand2 - WALK16 ...})`, `WALK16` = 2.663. THE FOOT ENTERS THE WATER AT 34.13 s (frame 1024); steps on the bank 32.30, 32.92, 33.53, one more in the water 34.80. `baptismSound.ts` must use the same line.
- Colours: grey hour cooler, river and underwater green instead of olive, opening brighter. Tamarisk leaves are feathery, not palm fans.
- Checks: qa_all = FAIL on three rows only: opening gate (verdict not written yet), colour arc, first cut. PASS: rig audit 0 FAIL 6 WARN, fingers 0 fail (run before the last two small framing edits), motion, walk (both walks, worst foot slide 0.24 px a frame), flicker, text size, camera plan, phone 0 to fix, acting share; retention 96/100, hook scorecard 100/100.
- Colour arc FAIL, looked at: qa_hue leaves near-grey pixels out, so in the grey act (56 % near-grey) only skin, reeds and brown cloth are counted and it reads 80 % warm. Act 3 really is warmer (99 %) and darker (54, plan 82) than the script asked. The four looks do differ by eye: grey, green, gold, warm.
- First cut FAIL C1, looked at: frame 0 is led by John, the next shot by Jesus, who is line 1's subject and already stands in frame 0; John's wet shoulder stays in front. The plan check passes it. Coordinator's call.
- Left as they are: background faces cut by the phone's edge (old man 0.1 to 2.2 s, soldier 2.9 s, tax collector 15.0 and 17.5 s); John's cheek under the button column 25.2 to 27.3 s; the old man's brow behind John's head at 20.8 s; no low or high angle, one insert; dim last lines of the verse cards 3.9:1.
- 2026-12-25, HELPER C, FINAL: `out/baptism/baptism_v1_final.mp4` (1050 frames, one audio stream, 35.0 s, -14.0 LUFS, peak -1.8 dBTP); upload copy `out/baptism/baptism_v1_final_upload.mp4`; captions `out/baptism/baptism.en.srt`. Any new cut: join by name, then `phone_view.py ... --upload` again.
- Picture B (2.2 s): John from behind at the left edge, Jesus, the soldier and the tax collector whole; the wet shoulder is gone. The first cut now keeps John (C1 PASS).
- Half faces: the old man left picture A, the tax collector left 15.0 s and is whole at 17.5 s, the farmer left shots 9 and 10; in shot 14 both faces are left of x 870.
- Colour: the grey hour is bluer, the river greener, the cloak shot (16.6 s) is in the grey hour. New `OPENED` light in BaptismWorld.tsx: River, WinterSky and JordanRiver take `lift` (0 to 1), and shot 12 raises it as the sky opens. qa_hue --strict PASS; act 3 only just (brightness 60, plan 82, floor 60).
- Sound: the walk in `baptismSound.ts` starts at `T.stand2 - 2.663`, as in the picture (bank 32.30, 32.92, 33.53; water 34.13, 34.80). Export, audio check and phone mix PASS. Nobody has listened to it.
- Hands: a hand that hangs on a figure seen from behind has no `mirror`; Jesus's hand at 12.35 s takes it only as it leaves His side.
- Still FAIL: the opening gate (the verdict answers are empty, for the coordinator). The template is not stale.
- Left as warnings: first second nearly still (0.7 % world motion); 3.9 s without a change from 7.0 s; three shot sizes, no low or high angle, one insert; unread verse words 3.9:1; open hands at 4.2 s (kept on purpose).
- 2026-12-25, FINAL (coordinator): `out/baptism/baptism_v1_final.mp4` + `baptism_v1_final_upload.mp4` + `baptism.en.srt`.
  Opening verdict written by eye: VERY ENGAGING (gate PASS); weakest point: nothing changes in the first 0.7 s and the
  event is a reaction. `qa_all.py --final`: PASS with warnings (log `out/baptism/qa_final.log`). Logs updated (opener,
  variation, engagement). Upload page: `docs/baptism/youtube.md`. Not done: listening, a real phone, thumbnail, blind
  review, cold reader.
