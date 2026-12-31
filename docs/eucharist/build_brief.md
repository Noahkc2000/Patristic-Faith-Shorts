# Build brief: eucharist ("Jesus let them leave. Why?")

The owner (2026-12-30): "go ahead and make the video best you can, high quality and good shots, camera and animations like
you have learned". The script is final and recorded. This page is the plan every builder reads. Read `docs/eucharist/cards.md`
(place, people, things, traps) and `docs/eucharist/script_human.md` (the pictures the owner was shown) before any code.

## 0. House rules that bite on this PC

- Type `python` with `PYTHONUTF8=1`, never `python3`. Every Bash command starts with
  `cd "C:/Users/user/OneDrive/Documents/Desktop/ApostolicFaith3D"`.
- STILLS AND CLIPS: `GL=angle node out/eucharist/tools/shoot.mjs <jobs.json>` (jobs: `[{"comp","out","frame"}]` for a still,
  `[{"comp","out","frames":[a,b],"concurrency":3}]` for a clip). It takes the render lock `out/.render_lock` by itself and waits
  when another builder is rendering. Never remove the lock by hand. Never run `npx remotion` or a second bundler beside it.
  Put many stills in ONE jobs file (each run bundles once, about 2 minutes). Stills go to `out/eucharist/<group>/`.
- Three builders share this folder. Touch ONLY your own files (section 5). Never edit `src/eucharist/euchTimes.ts`,
  `src/eucharist/EuchCast.tsx`, `src/Root.tsx`, anything in `src/engine/**`, `src/characters/**`, `src/props/**`, `src/fx/**`,
  `src/lore/**`, `tools/**`, `.claude/**`. If the kit lacks a thing, draw it in your own file. Do not commit. Never stash,
  reset or switch branches.
- Type check only your files: `npx tsc --noEmit -p . 2>&1 | grep eucharist` (prints nothing when clean).
- Never `Math.random()`. Never linear motion for a living or physical thing (ease, overshoot, settle). 400 rig units = 1 m.
  Every time comes from `at('spoken words', after)` / `endOf()` / `S` in `euchTimes.ts`, never a typed second.
- 1080 x 1920, 30 fps. PHONE: every word between x 90 and 990; top words start at y 260 or lower; nothing important right
  of x 870 below y 640; nothing important below y 1490; a word line 760 px wide at most; the caption band y 1190 to 1382 is
  kept free of faces, hands and cards (captions are drawn there by the main file). Important things at y 384 to 1114.
- Report honestly. Look at every proof still at FULL size (Read the png) before you call a shot done: go down every person
  from head to both feet, and look at every hand of 40 px or more. A hand drawn wrong is the owner's hardest rule: "i dont
  want to see any hand drawn wrong ever". Five fingers, thumb on the right side, the grip really round the thing.

## 1. What never bends in this video

- **Christ** (`<Jesus>` from `EuchCast.tsx`, always `holy`): eye level or from below. Camera on Him: locked, or a slow level
  drift or push (under 4 % a second). Never from above, never a punch-in, whip, shake or tilt. No halo; no ring, disc or round
  glow near His head: light is BROAD, from behind His whole figure (the doorway, a shaft, a lamp wall). Never a grin, teeth,
  a goofy or angry face. Central or near-central. His mouth moves ONLY while His own words are heard (the `says` tracks in
  `EuchCast.tsx`: `SAYS.flesh`, `SAYS.unless`, `SAYS.trueFood`, `SAYS.goAway`, `SAYS.body`). At every other moment it is shut.
  The grey words "I ONLY MEANT A SYMBOL." are NOT His: His mouth stays shut and the words never look like a verse card.
- Peter's mouth moves only on "Lord, to whom shall we go?" (`SAYS.peter`), not on "I understand" (he never said it). The
  arguing man's mouth moves only on "How can this man give us his flesh to eat?" (`SAYS.how`). Nobody else's mouth moves.
  While a quoted speaker's words play he is IN the picture; a cut-away lasts 2 s at most.
- Skin never changes colour with the light (brightness only). Every person inside `<LampstandStyle people="2027">`, lit
  through ONE `lightPlan` a shot with each figure in `<Lit>` (guide `docs/research/ULTRA_2026-12/21b_LIGHT_COLOUR_BUILD.md`),
  or in a hero set through `paintedCharLight(presetFor(...), cam)` as section 4 shows.
- Hard cuts only. No crossfade, no fade. No thud, boom or riser is planned anywhere (sound is not your job).
- Argue with the idea, never mock a person: the men who argue and leave are ordinary, serious people, not villains.
- Words to READ are plain English in easy letters (WordsKit). Greek appears only small, as proof, beside its English.
- Nothing labelled Orthodox. No cross on a wall, no altar cloth, no vestments, no icons in the AD 110 and AD 155 scenes.

## 2. The floor plan of the synagogue (groups A and D share it: keep it exactly)

Set `heroSet('synagogue')` (basalt, the default), hour `noon`. Metres; the double door is in the +z end wall. Leave the carved
stone in the middle OUT if the set allows it by an option; otherwise keep the camera off it.

| Who | Feet at [x, y, z] | Faces | Notes |
|---|---|---|---|
| Jesus | [0, 0, 1.2] | -z (toward the Twelve and the main camera) | the bright open door is BEHIND Him, 5 m back: the light is behind His whole figure |
| The Twelve | a loose standing group, x -2.6 to 2.6, z -1.6 to -3.6; Peter in front at [0.6, 0, -1.3] | +z (toward Him) | the main camera stands among them: in most shots they are out of frame or a shoulder at the edge |
| The crowd, before | seated on the side benches (x = +-5, y 0.4, z -3 to 5) and standing on the floor at z 2.2 to 5.5 | toward Him | about 30 drawn people; women and a few children among them |
| The three who argue | [-2.2, 0, 2.0], [-1.3, 0, 2.7], [-2.9, 0, 3.0] | each other | `ARGUER_A` (35), `ARGUER_B` (55), `ARGUER_C` |
| The man with the bread | starts [1.9, 0, 0.4], walks to the door | +z, his back to the camera | `BREAD_MAN`; the scrap he drops lies at [1.7, 0, 1.0] from then on, in EVERY later synagogue shot |
| A basket of barley loaves | on the lowest bench step at [4.3, 0.45, 0.6] | | the prop of S04 and S13; one loaf lies beside the basket |

The main view (frame 0, and again the last frames): camera at about [0.3, 1.1, -4.6] looking to [0, 1.35, 1.2], fov about 40:
low and wide, Christ whole from head to feet at the centre (His head near y 560, feet near y 1080 on screen), the door a tall
bright shape behind Him, the leaving crowd's BACKS between Him and the door and passing on both sides.
The state of the room: FULL until S06, LEAVING in S01 and S02 (the video opens on the walk-out; S04 to S09 and S13 go BACK to
the teaching, so there the room is full and seated; the cut to S04 carries the small label EARLIER THAT MORNING for 1.5 s),
EMPTYING in S14, the Twelve only in S15 and S16, EMPTY benches in S24 and S25, where the last frame must cut cleanly into frame 0.

## 3. The shot table (frames are [from, to) of the whole video at 30 fps; `S` and `GROUPS` in `euchTimes.ts`)

Words in CAPITALS are on screen. "VC" = `VerseCard` (WordsKit). Captions are drawn by the main file except in the quiet
windows a group exports (while a card shows the same words).

| Shot | Frames | Words heard | Picture (what the viewer must SEE) | Camera, and why | On screen |
|---|---|---|---|---|---|
| **S01** (A) | 0-75 | The crowd walked out on Jesus. | The main view. From frame 0 the crowd is ALREADY walking to the door, backs to us; in the first second the bread man's hand opens and a scrap of barley bread falls, bounces once and lies still (three versions of this first-second event are built: see section 6). Christ stands still, hands open and low, eyes on us. | locked, low and wide: the stillness of one man against thirty moving backs | the question from frame 0: JESUS LET THEM LEAVE. / WHY? (`HookHeadline` or WordsKit, top zone, 2 lines, whole by frame 6, stays to the end of S02) |
| **S02** (A) | 75-120 | He didn't stop them. | Nearer on Him, waist up, from a little below. His head turns a few degrees toward the door and comes back; His hands stay open. A last sandal leaves the frame edge. | locked: the nearer look answers "what does He do?" | the question stays |
| **S03** (B) | 120-241 | A day earlier, He'd fed five thousand with five loaves. | A green spring hillside above the lake, late sun. Close: a boy's basket with FIVE small dark barley loaves and two small dried fish; hands lift a loaf out; the camera rises and the rows of seated people open out, hundreds, bread going from hand to hand. Christ is not drawn. | ONE rise (the spectacle): from the basket up to the hillside of people, to show five against five thousand | label THE DAY BEFORE · JOHN 6 (1.6 s); then 5 LOAVES and, as the rows open, 5,000 PEOPLE |
| **S04** (A) | 241-375 | But He told them, "The bread that I will give... is my flesh." | The synagogue, FULL and seated. Christ, medium shot from a little below, one open hand toward the basket of loaves on the bench beside Him; on "my flesh" the hand comes to His own chest. He speaks (`SAYS.flesh`). | locked on Him; reason: His own words | small label EARLIER THAT MORNING · CAPERNAUM (to frame 286); VC JOHN 6:51: "THE BREAD THAT I WILL GIVE FOR THE LIFE OF THE WORLD IS MY FLESH." with the spoken words lit as they are heard |
| **S05** (A) | 375-500 | They argued. "How can this man give us his flesh to eat?" | The three who argue, medium close: two turn on each other, one points back toward Him with an open palm-up hand, asking (`SAYS.how` on `ARGUER_A`). Behind them, soft, Christ still and calm. | eye level, a quick level slide of 6 % from the far man to the speaker: the argument moves, He does not | VC JOHN 6:52: "HOW CAN THIS MAN GIVE US HIS FLESH TO EAT?" |
| **S06** (A) | 500-620 | Any teacher would've backed down and said, "I only meant a symbol." | Christ, medium, eye level, quiet; the room behind Him leans in, waiting for Him to take it back. From frame 567 small GREY words beside Him, not a card: I ONLY MEANT A SYMBOL. | locked | grey words (ours): I ONLY MEANT A SYMBOL. |
| **S07** (A) | 620-651 | He didn't. | The SAME framing. The grey words are gone on frame 620, in one frame. He lifts His eyes. | locked | none |
| **S08** (D) | 651-679 | He said it harder. | Three faces of the crowd, close: one man's hand at his collar, a woman's eyes widen, an old man's brows knit. | locked, 0.9 s | none |
| **S09** (D) | 679-824 | "Unless you eat the flesh of the Son of Man and drink his blood, | Christ from below, medium, speaking (`SAYS.unless`), one hand open at chest height. Light from the door behind His whole figure. | a slow level push (under 4 % a second): the words get harder | VC JOHN 6:53, words lit as heard; small note under it: SON OF MAN = HIS NAME FOR HIMSELF |
| **S09b** (D) | 824-893 | you have no life in you." | Cut-away of 2 s: the listeners. A fisherman gets to his feet; a mother draws her child against her. | locked | the line alone, big: "YOU HAVE NO LIFE IN YOU." |
| **S10** (B) | 893-984 | John, who wrote this down, wrote in Greek. | Lamplight. An old man's hand and forearm (a white beard's edge at the top corner, no face) writes on a papyrus sheet with a reed pen: capital Greek letters in a column. | a slow drift down the column toward the pen | label THE GOSPEL OF JOHN · IN GREEK |
| **S11** (B) | 984-1125 | Here his plain word "eat" turns into the rough word for chewing. | From above, the sheet. The big English word EAT with its small Greek word beside it (ΦΑΓΕΙΝ); at frame 1048 it flips over to the big yellow CHEW with its small Greek word (ΤΡΩΓΩΝ). The pen hand rests at the edge. | locked, from straight above (a sheet, not a holy figure) | EAT / CHEW as above; small: THE ORDINARY WORD, then THE ROUGH WORD |
| **S12** (B) | 1125-1181 | He uses that word four times. | The same sheet: four marks light one after another down the column, each with its verse number: 54, 56, 57, 58. | locked | CHEW x 4 · JOHN 6:54, 56, 57, 58 |
| **S13** (D) | 1181-1267 | "For my flesh is true food, | Low angle on Christ, the basket and the loaf on the bench in the near corner of the frame. He speaks (`SAYS.trueFood`); the open hand again at His chest. | locked, low | VC JOHN 6:55: "FOR MY FLESH IS TRUE FOOD, AND MY BLOOD IS TRUE DRINK." words lit as heard |
| **S13b** (D) | 1267-1353 | and my blood is true drink." | A little nearer, the same low side. Behind Him the first people stand up. | cut nearer along the same line (the speaker stays in the picture) | the same card stays |
| **S14** (D) | 1353-1415 | So many left for good. | From the side wall, wide: the hall EMPTYING, backs going out through the bright door, the benches bare one after another; the scrap of bread on the floor in the foreground. Christ small and whole at the left third, still. | a slow level slide of 5 % toward the door: it follows the leaving | VC JOHN 6:66: "MANY OF HIS DISCIPLES TURNED BACK." |
| **S15** (D) | 1415-1469 | He asked the twelve who stayed, | The twelve, a loose group in the nearly empty hall, seen from beside Him (He is at the frame edge, three-quarter from behind at most, or out of frame): twelve different faces, none speaking. | locked, eye level | label THE TWELVE |
| **S15b** (D) | 1469-1532 | "Do you want to go away as well?" | Christ over Peter's shoulder, eye level; He speaks (`SAYS.goAway`), His open hand turns toward the door. | locked | VC JOHN 6:67: "DO YOU WANT TO GO AWAY AS WELL?" |
| **S16** (D) | 1532-1602 | Peter didn't say, "I understand." | Peter, close, three-quarter. He looks at the door, at the floor, back to Him. His mouth is SHUT. | locked | small grey words (ours): "I UNDERSTAND." with a thin line through them |
| **S16b** (D) | 1602-1654 | He said, | The same close shot: his breath goes in; one hand comes up, open. | locked | none |
| **S16c** (D) | 1654-1717 | "Lord, to whom shall we go?" | A two-shot, medium: Peter takes one step nearer to Him and speaks (`SAYS.peter`); Christ, facing him, listens, mouth shut. | locked, eye level | VC JOHN 6:68: "LORD, TO WHOM SHALL WE GO?" |
| **S17** (C) | 1717-1789 | About a year later, at His last supper, | Night. The upper room by lamplight (`heroSet('upperRoom')`, hour `lamp`): the Twelve on mats round a low table, Christ among them, seen from the door side, wide. | a slow push in toward the table: we come into the room | label THE NEXT PASSOVER · JERUSALEM |
| **S17b** (C) | 1789-1834 | He picked up a loaf. | Medium on Him, from a little below the table's edge: both hands lift ONE round loaf (the same loaf shape as the synagogue's). | locked | none |
| **S18** (C) | 1834-1861 | He said, | Close on the loaf in His two hands at chest height (His face above it, mouth shut); the thumbs press. | locked | none |
| **S18b** (C) | 1861-1923 | "This is my body." | THE HERO MOMENT. He speaks (`SAYS.body`); the loaf breaks in two between His hands, crumbs fall, lamplight on the broken edge. | locked, close, from a little below | VC LUKE 22:19: "THIS IS MY BODY." |
| **S19** (B) | 1923-2014 | So how did the first Christians take those words? | A parchment map ribbon: JERUSALEM, then ANTIOCH, then ROME, a line of years running under them from AD 30 to AD 110; a small loaf sign travels along it. | the ribbon slides left, steady (a graphic, not a living thing) | the place names; AD 30 ... AD 110; top line: THE FIRST CHRISTIANS |
| **S20** (C) | 2014-2080 | Eighty years later, Bishop Ignatius | Day, a harbour. An old grey-bearded man in a plain cloak, a chain between his wrists, writes on a sheet laid on a ship's wooden rail; two soldiers behind him, bored, one leaning on his spear. | locked, medium, eye level | label IGNATIUS · A CHURCH LEADER FROM ANTIOCH · ABOUT AD 110 |
| **S20b** (C) | 2080-2172 | called that bread "the flesh of our Saviour." | Close on the sheet under his chained hand and reed pen: the line he has written, in English. | a slow push toward the line | his words: "THE FLESH OF OUR SAVIOUR" · IGNATIUS, TO THE SMYRNAEANS 7 |
| **S21** (C) | 2172-2259 | By 155, a Christian named Justin | Early light. A large plain room of a house in Rome: about twenty men, women and children standing, a plain wooden table with one loaf and one cup, clay lamps on a stand. | a slow push from the doorway into the room | label ROME · ABOUT AD 155 · A SUNDAY |
| **S21b** (C) | 2259-2340 | told the emperor what they did each Sunday. | A hand lays a written sheet on a pile addressed to the emperor (a seal, a Roman scroll case); behind, soft, the same room. | locked | label JUSTIN · WRITING TO THE EMPEROR |
| **S22** (C) | 2340-2369 | Readings. | A reader holds an open scroll in both hands and reads (mouth shut on screen: the voice is the narrator's); faces listen. | locked, 1 s | READINGS |
| **S22b** (C) | 2369-2436 | A prayer over bread and a cup. | The one who presides lifts both open hands over the loaf and the cup; heads bow; a child looks up. | locked, from a little below the table | A PRAYER |
| **S22c** (C) | 2436-2500 | Then everyone receives. | Open hands, one after another, receive a piece of the bread; an old man, a young mother, a boy. | a level slide along the row of hands | EVERYONE RECEIVES |
| **S23** (C) | 2500-2551 | Justin wrote that they receive it | A helper folds a piece in white linen and climbs a neighbour's outside stair to an old woman who could not come; she holds out both hands. | locked | none |
| **S23b** (C) | 2551-2614 | "not as common bread." | Close: the linen opens in her two open hands; her face above it, moved. | locked, close | VC JUSTIN, FIRST APOLOGY 66: "NOT AS COMMON BREAD" |
| **S24** (A) | 2614-2724 | One word would've kept that whole crowd from walking out: | The main view of frame 0, but the benches are EMPTY and the floor bare, the scrap of bread where it fell. Christ where He stood. | a slow level drift of 3 % across the empty benches | none until S24b |
| **S24b** (A) | 2724-2757 | "symbol." | The grey word SYMBOL. appears over the empty benches (the same grey letters as in S06). | locked | SYMBOL. |
| **S25** (A) | 2757-2796 | He wouldn't say it. | The grey word is gone on frame 2757, in one frame. Christ, the main view. No sound but the room (HARD SILENCE in the mix). | locked | none |
| **S25b** (A) | 2796-2826 | He meant it. | The SAME camera as frame 0. The last frames must match frame 0 except for the crowd: on the last frame the first backs are just entering the frame edges, so the loop into frame 0 reads as "and they walked out". No hold, no fade. | locked | the question returns on the last 6 frames exactly as on frame 0: JESUS LET THEM LEAVE. / WHY? |

One hero moment: S18b. One spectacle: S03. Every other shot is plain and clear.

## 4. Kits (start from these; never draw a person or place by eye)

- **People:** everyone inside `<LampstandStyle people="2027">` (`src/engine/Lampstand.tsx`). The cast is in
  `src/eucharist/EuchCast.tsx`: `<Jesus>`, `<Peter>`, `<Apostle i={0..10}>`, `ARGUER_A/B/C`, `BREAD_MAN`, `crowdPerson(i)`,
  `IGNATIUS`, `PRESIDER`, `READER`, `HELPER`, `OLD_WOMAN`, `romePerson(i)`, the `SAYS` mouth tracks. Unnamed people are bodies
  for `<LampRig {...body} x y scale t seed />`. Models of full shots with 2027 people: `src/sin/SinShotsC.tsx` (an interior
  by lamp), `src/faith2/Faith2New.tsx`, `src/faith/FaithShotsB.tsx`, `src/faith/FaithCast.tsx`. Turned views are allowed for a
  short time in medium or wide shots (`turned=` on `LampRig`, 0 to 38, 75 to 100, 140 to 180 degrees; skill apostolic-shorts,
  "Turned views"). Back views: `back`.
- **Hero sets** (guide `docs/research/ULTRA_2026-12/18b_HERO_SETS_BUILD.md`, sections 1 to 5; print a card with
  `npx tsx tools/qa_sets.ts --card synagogue`):
  ```tsx
  import {heroSet, HeroSetShot, angleOf, presetFor, hourFor} from '../engine/sets';
  import {paintedCharLight} from '../engine/PaintedLight';
  const SYN = heroSet('synagogue');
  <HeroSetShot def={SYN} angle="door" hour="noon" t={t} t0={shotStart} camera={{pos: [0.3, 1.1, -4.6], target: [0, 1.35, 1.2], fov: 40}}
    characters={(cam, a) => { const light = paintedCharLight(presetFor(SYN, 'noon', a), cam);
      return [{id: 'jesus', pos: [0, 0, 1.2], render: (p) => <Jesus {...p} t={t} light={light} formLight />}, ...]; }} />
  ```
  Things a person stands BEHIND go in the set's `Front` piece. Extra 3D things of your own (the basket, the scrap of bread)
  can be given as `children` or as a character whose `render` draws a prop. People far from the lens: `planCrowd`,
  `checkCrowd`, `keepVisible` (guide 22b).
- **Hands** (`src/engine/hands/TwoHands.ts`, guide 09; skill real-hands): every hand that holds or touches uses a plan
  (`gripFor`, `oneHand`, `twoHands`). The loaf is held from under and round its sides by BOTH hands; the reed pen in a tripod
  pinch (`ReedPenHeld`, `src/props/Period1st.tsx`; example `src/engine/hands/HandJobsTest.tsx:93`); open receiving palms
  `oneHand(..., {kind: 'open'})`. Close-up hands drawn by hand: the model is `src/faith/FaithHand.tsx` and
  `src/faith/FaithReaderHands.tsx` (they passed the owner's eye after four rounds: study them before drawing one).
- **Acting and faces:** `poseById`, `conversation()`, `FaceBeats` (guide 08); eyes lead every move; breathing and blinks on.
- **Outdoor views:** `LandscapeShot` (guide `20b_NATURE_BUILD.md`), `GrainField` crop 'grass', `FlowerMeadow`, water.
- **Props, true size:** `KitProp`, `heldKit` (guide `19b_PROPS_BUILD.md`); set pieces `src/engine/sets/Kit.tsx` (`OilLamp`,
  `LampStand`, `LowTable`, `FlatBread`, `Vessel`, `ReedMat`, `Bench`, `Wall`).
- **Camera:** `src/engine/camera/CameraStd.ts` (`frameExact`, example `src/baptism/BaptismShotsA.tsx:35`); every move has
  its reason in the table above. No move that is not in the table.
- **Words:** `VerseCard`, `Label`, `KeyWord`, `TimeLine`, `MapCallout`, `WORD_COL` from `src/engine/words/WordsKit.tsx`
  (guide `25_WORDS_BUILD.md`); the question: `src/engine/HookHeadline.tsx`. A verse card lights the words as they are heard.
  The grey words of S06, S16 and S24b are plain letters in `WORD_COL.quiet` on a soft dark backing, never a card.
- **The spectacle (S03):** `src/fx/spectacle` for its times; the crowd of thousands as rows of simple seated shapes that
  get smaller with distance, with 12 to 20 real drawn people in the near rows.
- **Things that fall or break:** `bakeAt`, `dropAt` (guide 16b): the scrap of bread (S01), the crumbs (S18b).

## 5. Who builds what (one writer a file)

| Group | Files (all in `src/eucharist/`) | Shots | Test compositions |
|---|---|---|---|
| A | `EuchSynA.tsx`, `EuchOpen.tsx`, `EuchRootA.tsx` | S01, S02 (three versions of the first second), S04 to S07, S24, S25 | `EuchOpenA`, `EuchOpenB`, `EuchOpenC` (frames 0 to 120 with the voice), `EuchATest` |
| B | `EuchShotsB.tsx`, `EuchRootB.tsx` | S03, S10 to S12, S19 | `EuchBTest` |
| C | `EuchShotsC.tsx`, `EuchRootC.tsx` | S17, S18, S20 to S23 | `EuchCTest` |
| D | `EuchSynD.tsx`, `EuchRootD.tsx` | S08, S09, S13 to S16 | `EuchDTest` |

Each shots file exports ONE component `({frame}: {frame: number})` that draws its own frames of the WHOLE video's frame
count and returns null on every other frame, plus `QUIET_<G>: [number, number][]` (seconds with no caption: while a verse
card or big words say the same words). Its root file registers a test composition that plays the group's frames with the
voice (`<Audio src={staticFile('audio/eucharist.mp3')} startFrom={firstFrame} />`); the model is `src/sin/SinRootA.tsx`.
The main file `EuchVideo.tsx` (composition `EuchVideo`), the captions and the sound are the lead's.

## 6. The opening gate (group A, first)

Seconds 0 to 2.5 are built before anything else, in THREE versions of the first-second event:
A. the scrap of bread falls from the bread man's opening hand in the near right, bounces and lies still;
B. a man in the front rises from the bench and turns his back on Christ; his shadow crosses Christ's feet as he goes;
C. the backs of the crowd part from the middle like a curtain in the first 20 frames and Christ is revealed, still.
Each as its own composition and a 4 s clip with the voice, plus stills of frames 0, 6, 15, 30, 60, 90. The lead judges.
Frame 0 itself must already show the question, Christ whole and clear, and people moving.

## 7. Done means

For every shot: a still of its first frame, a middle frame and its last frame, looked at full size; the people walked from head
to both feet; every hand of 40 px or more looked at; words inside the phone lines; no face or hand in the caption band; the
type check clean. Then ONE clip of the group's frames (`concurrency` 3) and a contact sheet of it at 2 frames a second,
looked at. The hand-over says, shot by shot, what is good, what is weak and what you could not make right. Honest.
