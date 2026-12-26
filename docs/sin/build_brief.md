# sin: BUILD BRIEF (2026-12-26). Read this first, whole, before any work on this video.

Video: "Where did sin come from? Did God create it?" Christian channel Short, 1080 x 1920, 30 fps, 100.0 s = 3000
frames, composition id `Sin`. The owner allowed up to two minutes for this one. He is a beginner and reads on a phone.
Decide, do not ask him questions. Never tell him "it meets the rules" about something you would not call good.

## 0. House rules that bite on this PC
- Type `python` with `PYTHONUTF8=1`, never `python3`. Renders: `GL=angle` (or `--gl=angle`).
- Load skills by hand before the work they cover: channel-vision first, then apostolic-shorts, real-hands, phone-screen,
  swipe-stopper (OPENING_GATE), animation-physics (PEOPLE_CARD), painted-light, scene-detail, object-truth.
- RENDER LOCK: if `out/.render_lock` exists, another job is rendering. Wait. Never remove it. To hold it yourself:
  `mkdir out/.render_lock`, render, `rmdir out/.render_lock`. One render at a time; delete each bundle your render made.
- Other sessions share this folder. Touch only `src/sin/**`, `docs/sin/**`, `out/sin/**`, `out/qa/Sin*`, and the ONE
  registration line in `src/Root.tsx`. Never stash, reset or switch branches. Commit only when your task says so.
- Shared rig or engine files (`src/characters/**`, `src/engine/**`, `src/props/**`, `src/fx/**`, `tools/**`) are NOT
  edited. If a thing is missing there, draw it in `src/sin/`. Do not edit anything under `.claude/`.
- Never `Math.random()`. Never linear motion for a living or physical thing. 400 rig units = 1 m.
- Report honestly. A failing check row is opened and fixed, or named with its reason. Look at every proof picture at
  full size before you say a thing is done.

## 1. What already exists (do not rewrite the story)
- THE SCRIPT: `docs/sin/script_human.md` (33 beats, three lines a beat). THE STORY: `docs/sin/beats.md`. The words are
  FIXED and recorded. Claims: `docs/sin/claims.md`.
- `docs/sin/cards.md`: WHEN / WHERE / WHO, casting cards, object cards, the three costume states, period traps.
- `docs/sin/animatic.json` (version 3, 41 shots; each shot has `shows`, `why`, `feel`, `beats` and a longer `detail`),
  `docs/sin/animatic_review.md`, film `out/animatic/sin_v3.mp4`, sheet `out/animatic/sin_v3_sheet.jpg`. WATCH IT FIRST.
- `docs/sin/shots.json` (the camera plan), `firstcut_plan.json`, `colour_script.json` (and `colour_script_full.json`,
  the form `npx tsx tools/qa_light.ts --script` reads), `hero.md`, `hook_plan.json`, `hook_lab.md`, `question.json`.
- THE VOICE (final; never stretch, speed up or re-time it): `public/audio/sin.mp3`, word times
  `src/data/sin_words.json`, real beat times `docs/sin/timing.md`.

## 2. Real word times (seconds) and the beats on them
| Beat | First word | Last word ends | Next beat | Words |
|---|---|---|---|---|
| 1 | 0.12 | 3.38 | 3.68 | God made everything good. So who made sin? |
| 2 | 3.68 | 7.26 | 7.56 | Did God create it and let humanity fall, just to test us? |
| 3 | 7.56 | 9.50 | 9.80 | And what is sin, exactly? |
| 4 | 9.80 | 15.04 | 15.44 | Adam had everything to lose: life without death, and God walking in the garden. |
| 5 | 15.44 | 21.00 | 21.40 | Genesis calls it "very good": no shame, no hiding, no shadow between them. |
| 6 | 21.40 | 22.50 | 22.90 | Just one warning. |
| 7 | 22.90 | 25.68 | 26.08 | Eat from that tree, and "you shall surely die." |
| 8 | 26.08 | 27.18 | 27.58 | A trap? No. |
| 9 | 27.58 | 29.98 | 30.38 | A love that can't refuse isn't love, |
| 10 | 30.38 | 32.58 | 32.98 | so God left one way to say no. |
| 11 | 32.98 | 37.66 | 38.06 | But the serpent offered a shortcut: "you will be like God", without God. |
| 12 | 38.06 | 38.92 | 39.32 | Eve believed him. |
| 13 | 39.32 | 43.90 | 44.30 | Adam didn't; Scripture says he "was not deceived", and he ate anyway. |
| 14 | 44.30 | 45.46 | 45.86 | Their eyes opened. |
| 15 | 45.86 | 50.24 | 50.64 | But what they saw was themselves, naked, and they ran for leaves. |
| 16 | 50.64 | 54.72 | 55.12 | The two who "were not ashamed" now hid from the One who made them. |
| 17 | 55.12 | 56.48 | 56.88 | So what had changed? |
| 18 | 56.88 | 60.44 | 61.10 | Look closely: that bite didn't create one new thing. |
| 19 | 61.10 | 61.96 | 62.36 | Something left. |
| 20 | 62.36 | 64.84 | 65.24 | St. Basil the Great explained it with an eye: |
| 21 | 65.24 | 67.48 | 67.88 | God made the eye, not blindness. |
| 22 | 67.88 | 70.14 | 70.54 | Blindness is only sight, gone. |
| 23 | 70.54 | 74.44 | 74.84 | Nobody makes a shadow either; it's only where something blocks the light. |
| 24 | 74.84 | 75.54 | 75.94 | That's sin. |
| 25 | 75.94 | 80.04 | 80.44 | Not a thing God created, but a good creature turning its back on Him. |
| 26 | 80.44 | 80.96 | 81.36 | And death? |
| 27 | 81.36 | 84.10 | 84.50 | Cut a branch from its tree and nobody has to kill it. |
| 28 | 84.50 | 86.94 | 86.94 | But listen to God's first words afterward. |
| 29 | 86.94 | 88.26 | 88.66 | "Where are you?" |
| 30 | 88.66 | 90.84 | 91.24 | Adam blamed his wife, and God: |
| 31 | 91.24 | 93.42 | 93.82 | "The woman whom You gave to be with me." |
| 32 | 93.82 | 95.24 | 95.64 | God clothed them anyway. |
| 33 | 95.64 | 99.70 | end 100.00 | God never made sin; He came looking for us, because |

The video ends 0.30 s after the last word: 100.00 s = 3000 frames. In code every time comes from the words file through
the timeline helper (`tl.at('phrase', after)`), never a typed second. Give `after` whenever a phrase occurs twice
("God", "sin", "Adam", "eye", "not", "you", "shadow", "tree"). A cut lands 0.02 s before its word.

**The 41 shots** (cut times from the animatic; the phrase is the `from` of each shot in `animatic.json`):

| # | Cut at | Phrase | Shot | Beat | File |
|---|---|---|---|---|---|
| 1 | 0.00 | (frame 0) | the reach: Eve's face, her hand, the fruit; the question | 1 | SinOpen |
| 2 | 3.67 | Did God | fingers stop short: closer on the same hand; card VERY GOOD, GENESIS 1:31 on "fall" | 2 | SinOpen |
| 3 | 7.53 | And what | on black: the fruit with a bite missing, SIN?, one drop | 3 | SinOpen |
| 4 | 9.77 | Adam had | wide from behind in tall grass: the two turned to the rays, short soft shadows behind them | 4 | SinShotsA |
| 5 | 13.33 | and God | what they see (Adam's eyes): the rays move between the trunks, nearer | 4 | SinShotsA |
| 6 | 15.43 | Genesis calls | Eve's lit face, at ease, Adam behind her shoulder | 5 | SinShotsA |
| 7 | 17.80 | No shame | both faces in full light; the bright gap between their shoulders | 5 | SinShotsA |
| 8 | 21.37 | Just one | drift to the one tree, apart | 6 | SinShotsA |
| 9 | 22.87 | eat from | low under the tree: Adam's listening face in the rays, his empty hand comes down; GENESIS 2:17 | 7 | SinShotsA |
| 10 | 26.07 | A trap | the fruit, unguarded; a bee | 8 | SinShotsA |
| 11 | 27.57 | A love | from behind: the path splits, both ways open | 9 | SinShotsA |
| 12 | 30.37 | so God | the camera rises over the glowing garden; the one tree in plain view | 10 | SinShotsA |
| 13 | 32.97 | But the serpent | the snake on the fruit branch, in shade; its head slides down toward her ear | 11 | SinShotsB |
| 14 | 35.13 | you will be | Eve close: snake at one ear, rays on the other side; her eyes go to the snake; GENESIS 3:5 | 11 | SinShotsB |
| 15 | 38.03 | Eve believed | THE REACH FINISHED: the frame-0 picture, a little wider; the fingers close, the stem snaps | 12 | SinShotsB |
| 16 | 39.30 | Adam didn't | two-shot, Adam nearer: he looks at the fruit, UP at the rays, down; takes it from her palm | 13 | SinShotsB |
| 17 | 41.63 | not deceived | HERO: Adam alone, one look up, a breath, one bite on "ate"; NOT DECEIVED, 1 TIMOTHY 2:14 | 13 | SinShotsB |
| 18 | 44.27 | Their eyes | both faces: the light on them goes cold grey | 14 | SinShotsB |
| 19 | 45.83 | but what | from behind: two backs hunch, arms fold in, they turn from each other | 15 | SinShotsB |
| 20 | 48.93 | and they ran | hands tear fig leaves and join them with a stem | 15 | SinShotsB |
| 21 | 50.63 | The two | they duck in between the trunks, sink behind the fig bush; NOT ASHAMED, GENESIS 2:25 | 16 | SinShotsB |
| 22 | 52.87 | now hid | wide: the low rays break through behind them; two long hard shadows pour toward us | 16 | SinShotsB |
| 23 | 55.10 | So what | split frame BEFORE / AFTER, held through "Look closely." | 17, 18 | SinShotsB |
| 24 | 57.97 | That bite | the bitten fruit on the ground; a fly; nothing comes out of it | 18 | SinShotsB |
| 25 | 59.83 | new thing | SPECTACLE: locked, from the side of the light: the rays lift off two backs, the gold leaves | 19 | SinShotsB |
| 26 | 62.33 | St. Basil | St Basil writes at his table by one lamp; name tag | 20, 21 | SinShotsC |
| 27 | 65.77 | the eye | the parchment: the drawn eye; his sleeve's shade lowers over it like a lid | 21 | SinShotsC |
| 28 | 67.87 | Blindness is | the same eye, closer, dark; the flame flutters, the outline shows and sinks | 22 | SinShotsC |
| 29 | 70.53 | Nobody makes | from the side of the light: the rays on Adam's BACK, his shadow beyond him | 23 | SinShotsC |
| 30 | 72.40 | It's only | from the front, top to bottom: rays, Adam, his long shadow toward us | 23 | SinShotsC |
| 31 | 74.83 | That's sin | the shadow's edge: SIN inside it; the letters empty on "Not a thing God created" | 24, 25 | SinShotsC |
| 32 | 77.70 | but a good | Adam three-quarter: a good face, the glow behind his far shoulder | 25 | SinShotsC |
| 33 | 80.43 | And death | Adam's turned back; the camera comes down to the cut branch; two cards | 26, 27 | SinShotsC |
| 34 | 84.47 | But listen | evening: warm rays move between the trunks toward the two | 28 | SinShotsD |
| 35 | 86.93 | "Where | Adam close; the rays stop; his head comes up an inch; GENESIS 3:9 | 29 | SinShotsD |
| 36 | 88.63 | Adam blamed | the finger: at Eve, held, then tipped up toward the rays, held | 30 | SinShotsD |
| 37 | 91.23 | "The woman | two-shot: Adam speaks, eyes down; Eve draws back; GENESIS 3:12 | 31 | SinShotsD |
| 38 | 93.80 | God clothed | the two in tunics of skin under warm rays; GENESIS 3:21 | 32 | SinShotsD |
| 39 | 95.63 | God never | wide: the rays reach Adam's long shadow; it runs back to his feet | 33 | SinShotsD |
| 40 | 97.93 | looking | Adam's face lifts into the light, exactly where Eve's face sits in frame 0 | 33 | SinShotsD |
| 41 | 99.03 | because@-0.1 | MATCH CUT to frame 0: Eve's face, her hand starting up; it runs on into frame 0 | 33 | SinShotsD |

## 3. Fixed design decisions
**The opening (0 to 3.68 s) is PRIORITY ONE. Build it first.** Three versions of the first-second event are drawn; only
the honest verdict VERY ENGAGING passes (`python tools/qa_opening.py <mp4> --name sin`).
- **Version B (build this first; the hook lab's pick):** frame 0 holds Eve's face, her hand and the fruit, all whole.
  Her hand is ALREADY rising out of the leaves; it crosses about a third of the frame width and STOPS an inch from the
  fruit at 0.85 s, while the branch she brushed still sways. At about 2.0 s her eyes leave the fruit and go UP to the
  rays (the light on her face grows). At about 3.0 s they come back down to the fruit. Cut at 3.67 s.
- **Version A (the script's frame 0):** the same reach with NO face: only the hand and the fruit. Weakest point:
  nobody to look at; a stranger cannot tell whose hand.
- **Version C:** the same framing as B, but the first half second is her EYES (to the rays and back, a guilty check)
  and the hand starts at 0.5 s and is still rising at 1 s. Weakest point: on a phone the first mover is small.
- Why B first: the largest mover from frame 0, a face from frame 0, and the act is plainly unfinished at 1 s.
- **Frame-0 layout (px):** fruit centre about (340, 440), at least 130 px wide (it fills her cupped palm); the branch
  comes in from the left edge; her eyes at about y 650, face centred near x 640; the rays slant in from the top right
  onto her face; leaves cover everything from the collarbone down (from about y 960). The question, two lines, WHERE
  DID SIN / COME FROM?, sits BELOW her chin over the dark leaves, y 1040 to 1290, x 90 to 870. It never covers the
  fruit or her eyes. `HookHeadline` matches its words to the VOICE; this headline is not the spoken line, so give it
  a `from` after the hook as `src/baptism/BaptismVideo.tsx:20` does, or use `Label`.
- **The opening is an honest flash-forward.** Shot 15 (beat 12, "Eve believed him", 38.03 s) FINISHES this reach: the
  same hand, the same fruit, the same framing family, a little wider to the left so the snake at her ear is in frame.
  Same light on the fruit; her eyes are on the snake, away from the rays. Do not change one without the other.
- **The first cut (3.67 s)** goes closer on the SAME hand. It must be plainly her hand (same skin, same angle of arm).
- **The loop:** shot 41 is the frame-0 picture 0.97 s BEFORE frame 0. Her hand starts up out of the leaves and is at
  the frame-0 position, moving, on frame 3000. No hold, no fade. The match cut lands at 99.03 s, before "because".

**Modesty and how the body is drawn.** Genesis 2:25: they are unclothed before the eating. The rig CAN draw bare
shoulders and arms: a `Look` with `kilt: true, loincloth: true, sleeves: 'bare'` (worked example: `CHRIST_CROSS`,
`src/god/GodProps.tsx:13`) gives a plain skin torso and bare arms. So, before beat 15 (shots 1 to 18):
- Every front view is cut at the COLLARBONE: by the bottom of the frame, or by a 2D layer of leaves or tall grass
  drawn AFTER the people in the same shot. A 3D set piece in front of a person does NOT hide him (the people layer is
  all in front or all behind): the cover must be a 2D layer in `src/sin/`. Place its top edge from the rig's own
  shoulder point, never by eye.
- Every view from behind uses `back` on `LampRig`, with grass to the shoulder blades. Eve's long hair
  (`hairStyle: 'womanLong'`) lies over her shoulders.
- A kilt look cannot use `turned=`, cannot take a `stance` on bare legs and cannot walk: Adam and Eve are filmed from
  the front or from behind only, heads turned with the head-turn and eye props, and their legs are never in the
  picture before the tunics. "Eve's weight shifts" (beat 9) is a tip of the shoulders above the grass.
- Beats 15 to 31: fig-leaf coverings drawn in `src/sin/` over the same looks (the `extra` slot), and the two still
  stand behind the fig bush, trunks or grass from the chest down. Beats 32 and 33: plain tunic looks (hide colour),
  which may stand at full length and may turn.
- Look at a full-size still of EVERY shot before beat 32 and ask one question: is anything below the collarbone seen
  from the front? If yes, the shot is not done.

**The shadow (Chekhov's prop). It is drawn as its own shape in `SinWorld.tsx`, never left to a default.**
- Before (shot 4): they face the rays; the light is high and in front of them; two SHORT, SOFT shadows (about 0.7 of
  their height, 20 % darker than the grass, a soft edge) lie behind them, toward the lens, in the grass at the bottom
  of the frame. They look away from them. Shot 7 has no dark shape anywhere: the gap between their shoulders glows.
- After (shots 22, 30, 39): their backs are to the rays; the light is LOW and behind them (14 to 16 degrees); the
  shadow is LONG and HARD. On screen: the people in the top quarter (heads near y 440), the fig bush ending near y
  700, the shadow running from there DOWN to about y 1170 on PALE ground, at least 200 px wide at its end, 55 to 60 %
  darker than the ground, ending in the plain outline of a head and shoulders. It ends above the caption band.
- Shot 29: the cause, seen from the light: bright rays on Adam's back, the shadow beyond him.
- Shot 31: the word SIN lies INSIDE the shadow and empties to an outline while the voice says "Not a thing God created".
- Shot 39: the rays come over him and the shadow runs back to a small shape at his feet. It shrinks because the LIGHT
  moves, never by itself.

**God is never a figure.** Broad gold rays from above (broad shafts, never a ring, disc or glow round a head), their
slow movement between the trunks, and sound. No footprints, no hand, no body. From the first garden shot the rays are
what the two LOOK at and what lights their faces, so that shot 25 reads as His nearness leaving. In shot 35 the rays
STOP at the trees when He speaks; no mouth moves for His words.

**What the picture must carry (three strangers did not get these from the words alone):**
- Shots 4 to 7 and 9: the rays mean God is near. The two are turned to them, lit by them, at ease.
- Shots 11 and 12: two open ways, no fence, no gate, no guard. The choice is visibly free.
- Shots 16 and 17: Adam gets the greater weight. His eyes go to the LIGHT before he takes the fruit; he eats with
  open eyes. Eve must not read as the only guilty one.
- Shots 23 and 24: hold the before-and-after for 2.9 s, then the fruit: the eye searches and finds nothing ADDED.
- Shots 29 and 30: light, Adam's back and his shadow, so the cause is seen.
- Shot 33: the branch is the man. Adam's turned back and the cut branch share one frame and one grey; the trunk
  beside the branch stays green and lit. No blade, nobody cutting.
- Shot 36: the index finger is HELD on Eve, then tips up toward the rays and is HELD there.
- Shot 41: the match cut lands before "because" starts (99.12 s).

**Other fixed things.**
- The fruit is NOT an apple: one dark, round, unnamed fruit, the same in every shot (`cards.md`). The leaves they sew
  are FIG leaves. The serpent is a real snake on a branch, half in shade, level with her ear; it never strikes,
  never touches her, never has a face. Evil is shade, never gore.
- Adam and Eve are honoured: never goofy, toothy or mocked; no punch-in, whip, shake or tilted camera on them. Skin
  NEVER changes colour: the "glow draining" (shot 18) is the LIGHT only (skin hue within 5 degrees, saturation within
  10 %). Use one `lightPlan` a shot and `<Lit>` on every figure; change the plan, not the skin.
- St Basil: `BASIL` in `src/characters/cast.tsx:93` is the start, but it inherits `halo: true`: set `halo: false`. No
  ring, disc or glow at his head. Full dark hair, long dark pointed beard, thin grave face; level, still camera; never
  comic. His lips stay closed: the eye lines are our paraphrase. Name tag ST BASIL THE GREAT with the small second line
  "Caesarea, 4th century" (no "bishop" and no year: he became bishop in 370 and the homily is dated 369), no quotation marks.
- Words on screen: captions (`LampCaptions`, a line 760 px wide at most, band 62 to 72 %) start at the first cut
  (3.68 s) and are quiet while a card shows the same words. Cards: "VERY GOOD" GENESIS 1:31 (on "fall"); GENESIS 2:17
  small (shot 9); GENESIS 3:5 small (shot 14); "NOT DECEIVED" 1 TIMOTHY 2:14 (shot 17); "NOT ASHAMED" GENESIS 2:25
  (shot 21); BEFORE / AFTER (shot 23); SIN? (shot 3) and SIN (shot 31); "YOU SHALL SURELY DIE" GENESIS 2:17 on
  "death?" and ROMANS 5:12 on "nobody" (shot 33); GENESIS 3:9, 3:12, 3:21 small (shots 35, 37, 38). Quoted words follow
  the NKJV wording in `claims.md`. Two things to read at most at once. A card never covers a face.
- A card never touches hair either. In the close shots (9, 14, 17, 35, 37) the 2027 head fills the upper frame: put the
  card above the head only when 40 px of air stay between them; otherwise the card sits in the caption band and the
  caption is quiet while it shows. On the animatic sheet the card of shot 17 lies on Adam's hair: do not copy that.
- Two-shots (7, 16, 18, 37): keep a hand's width of air between the two heads; on the sheet they overlap in shot 16.
- Phone-safe: words between x 90 and 990; top words start at y 260 or lower; left of x 870 from y 640 down; nothing
  important below y 1490; important things at y 20 to 58 %. `python tools/qa_phone.py` on every draft.
- Hard cuts only. No crossfade. No fade at the end.
- Colour (`colour_script.json`, 5 acts, check PASS): gold morning 0 to 32.98 · the light goes 32.98 to 62.36 · lamp
  room 62.36 to 70.52 · grey garden 70.52 to 84.48 · blue evening that warms where the rays reach 84.48 to 100.
- Variety: camera grammar "inserts first" (a hand, the fruit, the snake, the drawn eye, the shadow's edge, the branch
  and the finger lead their beats; the camera is still or slow round people) and edit rhythm "steady" (a change about
  every 2.4 s; mean shot 2.44 s).

## 4. Sound (`sinSound.ts`)
- **Line 1 (0.12 to 3.38 s) is the VOICE ALONE.** No bed, no effect, no music under it. The garden air starts after
  "sin?" (3.38 s) and is up by the cut. The opening's hand and branch make no sound.
- Foley only, real recordings with clear rights, each ON its picture and never early: one leaf (2); a drop on stone
  (3); birdsong and breeze in tall grass (4); water over stones (5); one bird (6); bees (7, 8); slowing steps in
  grass (9); scales on bark, the birds go quiet (11); a stem snaps (12); a breath in, a soft bite ON "ate" (13); every
  bird stops at once (14); fig branches torn, fast breath (15); steps stop dead, wind (16); one fly (18); reed pen on
  parchment, a lamp flame, a brush of cloth (20 to 22); low wind (23); one dry leaf (24); an exhale (25); one far
  crow (26); leaves crackle dry (27); evening breeze, unhurried steps in grass (28); the breeze holds (29); fig leaves
  rustle on his arm (30); her short breath (31); heavy cloth settling (32); one bird sings again (33).
- **The HARD SILENCE:** from the end of "thing." (60.44 s) to the cut at 62.34 s music and effects STOP; the room's own
  quiet stays under the voice (never digital zero). No whoosh, hit or riser for the spectacle.
- No riser, boom, deep thud or sub-bass anywhere. Music only with clear rights, lightly suspenseful, never under line 1.
  Master -14 LUFS, true peak -1 dBTP or lower.
- Pattern to copy: `src/baptism/baptismSound.ts` (hand-listed cues, beds, `bedShape`) and its export script
  `tools/baptism_sound_export.ts`; the short form is `src/nicholas/nicholasSound.ts`.

## 5. File plan (`src/sin/`), with the kit for each thing and a worked example
| File | Holds | Start from |
|---|---|---|
| `sinTimes.ts` | the timeline from `src/data/sin_words.json`; `T` (beat starts) and `CUT` (the 41 cuts) as `tl.at(...)` | `src/baptism/baptismTimes.ts` (`new Timeline(words, FPS)` from `src/lib/timing.ts`) |
| `SinCast.tsx` | six looks (Adam and Eve: bare, fig leaves, skin tunic), the St Basil look, the fig-leaf coverings | `lampLook`, `LampRig`: `src/baptism/BaptismCast.tsx:15` and `:69`; bare look `src/god/GodProps.tsx:13`; `BASIL` `src/characters/cast.tsx:93` |
| `SinWorld.tsx` | the garden in its light states, the one tree and its fruit, the rays, the 2D leaf and grass covers, the long shadow, the fig bush, the cut branch, St Basil's room | a local 3D place like `src/baptism/BaptismWorld.tsx` (`Reeds` :164, `LightShaft` :352) and `src/nicholas/NicholasWorld.tsx` (Kit pieces :15, `CanopyTree` :152) |
| `SinOpen.tsx` | shots 1 to 3, in versions A, B, C | `src/baptism/BaptismOpen.tsx` (`OpenVersion`) |
| `SinShotsA.tsx` | shots 4 to 12 | `src/baptism/BaptismShotsA.tsx` |
| `SinShotsB.tsx` | shots 13 to 25 (the hero moment, the spectacle) | `src/baptism/BaptismShotsB.tsx` (spectacle :37) |
| `SinShotsC.tsx` | shots 26 to 33 | `src/nicholas/NicholasShotsB.tsx` (an interior by lamp) |
| `SinShotsD.tsx` | shots 34 to 41 and the loop | `src/baptism/BaptismShotsB.tsx` |
| `SinVideo.tsx` | the shot list, the headline, captions, quiet windows, sound | `src/baptism/BaptismVideo.tsx` |
| `sinSound.ts` | section 4 | `src/baptism/baptismSound.ts` |

Kits (CLAUDE.md section F). No finished video uses the 2027 people yet: the only worked examples are the sheets.
- **People:** every figure inside `<LampstandStyle people="2027">` with `LampRig` and `lampLook`
  (`src/engine/Lampstand.tsx`; 2027 examples: `src/sheets/stage2/LifeStage2Clip.tsx`, `src/engine/life/LifeEngineTest.tsx`).
  Picture heights for a 2027 person: close 1.35 m, medium close 1.65, medium 2.2, full 3.0 to 3.4. The animatic uses
  the older figure's sizes: keep its framing (what is in the picture), not its metres.
- **Hands** (`src/engine/hands/TwoHands.ts`): the fruit is a ball grip, `gripFor({shape: 'ball', d})`
  (`src/engine/hands/Grips.ts`) with `oneHand`; Eve's open palm, `oneHand(..., {kind: 'open'})`
  (`src/forgive/v11/KingRebuild.tsx:180`); St Basil's pen hand, the tripod pinch with `ReedPenHeld`
  (`src/engine/hands/HandJobsTest.tsx:93`, `src/props/Period1st.tsx:17`). Close-up hands (shots 2, 20, 36): skill
  real-hands; look at each at full size.
- **Acting:** the hero moment is planned in `docs/sin/hero.md` (`HeroPlan`, `checkHero`). `poseById` has no pose for
  taking, eating or crouching, and `accuse` is a side pose that needs a turn the fig-leaf look cannot make: shot 36
  is a close shot of the hand. Faces: `FaceBeats`; eyes lead every move.
- **Light:** one `lightPlan` a shot and every figure in `<Lit>` (`src/engine/light/LightPlan.ts`,
  `src/engine/light/LightKit.tsx`; examples `src/baptism/BaptismShotsB.tsx:152`, `src/nicholas/NicholasArt.tsx:86`).
  The room: `lampPlans3` with one lamp. Rays: `GodRays` (`src/fx/pro/Light.tsx`), `LightShafts`
  (`src/fx/Weather.tsx`) or a local shaft like `LightShaft` in `BaptismWorld.tsx`.
- **Camera:** `frameExact` from `src/engine/camera/CameraStd.ts` (example `src/baptism/BaptismShotsA.tsx:35`); every
  move says why (`src/engine/camera/Recipes.ts`). Moves in this video: a drift (1, 2, 8), one rise (12), one slow push
  (17), one come-down (33), two slow sideways moves (21, 34). Everything else is locked.
- **Plants:** `CanopyTree`, `FlowerMeadow` (`src/engine/NatureKit.tsx`), `Tree2D`, `GrainField` crop 'grass'
  (`src/engine/nature/PlantKit.tsx`), fig art `FigLeaf`, `FigBranchMacro`, `FigTree` with `wither`
  (`src/figtree/FigProps.tsx`: the start for the fig leaves and for the cut branch that browns).
- **The snake:** `SNAKES.palestineViper`, `planCrawl`, `crawlAt` (`src/engine/animals/Creatures.ts`), `SnakeArt`
  (`src/engine/animals/CreatureArt.tsx`). The kit only draws a snake on the ground: the coil round the branch is a
  new path drawn in `src/sin/` with the same body and the crawl maths. Guide 17b.
- **St Basil's room:** `Wall`, `Ground`, `Stool` and lamp light pieces from `src/engine/sets/Kit.tsx`; `LampFlame`
  (`src/engine/world/WorldFx.tsx`); the inkwell is a prop card (`KitProp`, `src/props/kit/PropKit.tsx`). The table,
  the parchment, the book and the fourth-century lamp have no card: draw them from `cards.md`.
- **Things that fall:** the drop (3), the dry leaf (31): `dropAt` and the fall kit (guide 16b).
- **Words:** `HookHeadline` (`src/engine/HookHeadline.tsx`), `VerseCard`, `Label`, `KeyWord`, `LampCaptions`
  (`src/engine/words/WordsKit.tsx`; examples `src/baptism/BaptismShotsB.tsx:343` and `:344`,
  `src/baptism/BaptismVideo.tsx:36`).
- **The spectacle:** `src/fx/spectacle` (`transformation`, `edge={false}`), used for its times and its travelling front.
- **Sound:** `Foley.ts` into `planSound` (`src/engine/sound`), or the baptism pattern above.

## 6. Order of work and checks
1. `PYTHONUTF8=1 python tools/checklist.py sin --comp Sin` at the start of every session. Before scene code:
   `--upto plan --strict`.
2. `sinTimes.ts`, then `SinCast.tsx` with a still sheet of the six looks and St Basil (head to feet, every hand).
3. `SinWorld.tsx` with a set test still of each light state (`src/baptism/BaptismSetTest.tsx` is the model).
4. THE OPENING: shots 1 to 3, versions A, B, C; `qa_opening.py`; only VERY ENGAGING goes on.
5. Shots 15 to 18 next (the reach finished, the hero moment), then the shadow shots (4, 22, 29, 30, 31, 39), then the
   spectacle, then the rest. After each scene look at full-size stills.
6. On every draft: `bash tools/render_qa.sh`, `python tools/qa_all.py <mp4> --comp Sin`, `qa_phone.py`, `qa_six.py`,
   `qa_firstcut.py`, the rig audit, `qa_hue.py <mp4> --script docs/sin/colour_script.json --strict`, fresh eyes.
7. After any edit to a shared file (there should be none): `GL=angle node tools/qa_golden.mjs` must print PASS.

## 7. Known limits of the plan (say them in every hand-over)
- The animatic review prints one FAIL that cannot be fixed in the plan: "the video is 100.0 s", "55 s at most".
- The script's beat 4 says the shadows "lie behind them". Seen from behind, that is TOWARD the lens, not away from it.
- The script's beat 25 says "side view of Adam". The fig-leaf look cannot turn: the shot is three-quarter front with
  the head turned.
- `docs/sin/shots.json` carries two hand marks (`offscreen` on Eve in shots 02 and 13); see `animatic_review.md`.
- No `camera_card.json` was written.

## 8. State of the build
Nothing is built. Stage B (the picture plan) is done: cards, animatic (3 versions), shot table, colour script, hero
page, this brief. Next: `sinTimes.ts` and the opening.
