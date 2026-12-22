# David vs Goliath v3 — build notes (phase A: the picture) · 2026-12-18

Same script, same Marcus voice (`public/goliath/voice.mp3`), same word times (`src/data/goliath_words.json`), same hook plan
(`docs/goliath/hook_plan.json`), same claim ledger. v3 changes HOW it is filmed and HOW the people move: the whole MASTERY
upgrade (hands, arms + mannerisms, FACS faces, living world, camera language) on a real 3D Valley of Elah.
Shot plan: `docs/goliath/camera_plan_v3.md` + `camera_card_v3.json` (24 beats, `plan_camera` PASS).

## [3-SECOND HOOK AUDIT] (0–7 s) — written before any v3 code
```
[3-SECOND HOOK AUDIT]
Family: flash-forward (last two: wrong-answer, hidden-detail) — unchanged from v2 (same script and voice)
Line 1 (≤ 11 words, ideally ≤ 8): "Goliath wore a hundred and twenty-five pounds of bronze." (10 words) · key word "Goliath" heard at 0.0 s ("hundred" 1.12 s)
Frame 0: Goliath MS from a boy's eye height (1.5 m, 24 mm, looking UP ≈ −24°), full bronze (domed helmet, scale coat, greaves,
  javelin between the shoulders, the weaver's-beam spear), eyes open on the viewer, hard noon sun flaring on the bronze; his
  shield-bearer's shield edge at frame right (his head at Goliath's chest = the scale reference); Philistine tents in the haze
  · motion: slow push-in from frame 0, breathing, plume/hem in the valley wind, dust drifting · sound: Marcus's first word
  (phase B adds the bronze-scale jingle under it — the only world sound under the hook line, a real small sound)
  · words on screen by 0.5 s: HookHeadline "GOLIATH: / 125 LB OF BRONZE" from frame 0
Frame 30 (≈1 s): visible EVENT on the subject: he drives the spear butt into the ground on "hundred" (1.12 s) — dust rolls out
  along the ground, the scales shake, a glint sweeps the bronze, a 3 px impact settle (not a shake on David — he is not in it)
Frame 54 (1.8 s): first cut to the SAME subject, closer: an 85 mm INSERT trucking across the bronze scales —
  5,000 SHEKELS ≈ 125 LB · 1 SAMUEL 17:5 (first proof on screen at 3.0 s)
MEANING (0–7 s):
  Frame-0 subject = line-1 subject: yes (Goliath / Goliath)
  Familiar figure on frame 0, named by 1.5 s: Goliath / "Goliath" at 0.0 s
  First cut keeps the subject: yes (his own armour)
  Hook kind: concrete (a weight, a verse)
  First PROOF on screen at 3.0 s (≤ 7 s): 5,000 SHEKELS ≈ 125 LB · 1 SAMUEL 17:5 over the scales
2–7 s: line 2 "One stone found the spot it missed." · ≥ 2 new beats: POV from the sling — a stone flies through the depth at
  him (4.2 s); ECU — the stone FREEZES a hand's width from the bare forehead and rewinds (5.4 s) · nothing answered before 8 s
  (the forehead is named at 39.1 s)
Promise: all that armour still missed one spot · first proof 3.0 s · second instalment 6.7–11 s (the ledger) · answer 39.1 s
  (78 %) · paid = last line "The battle is the Lord's." (48.8 s)
Topic clear on mute from frame 0: yes (the giant + GOLIATH: 125 LB OF BRONZE) · Frame-0 thumbnail test: pass (one big bright
  figure, eyes open, the spear already moving)
HOOK SCORE: see `python tools/hook_scorecard.py --script docs/goliath/script.md --plan docs/goliath/hook_plan.json` (v2: 100/100)
```

## The six mastery layers in v3 (where to look)
Filled in during the build — see the section "Layers in the picture" at the end.

## Layers in the picture (draft out/goliath/goliath_v3_render.mp4, 1503 frames, 50.1 s)

- **3D Valley of Elah** (src/goliath/v3/ElahSet3D.tsx): rounded limestone hills, never pyramids; the brook with smooth stones on the
  valley floor; terebinths; tents and standards on both camp shelves; one hard noon sun. Best seen at 0:11–0:15 (jib over
  Israel's backs, with the DAY counter), 0:16–0:19 (David walks into the camp) and 0:41.6–0:43.6 (the flip).
- **Living armies**: about 11 islands of men on each shelf, each man with his own idle life, never in sync (behind 0:05, 0:11–0:15,
  0:20, 0:27). Birds wheel overhead in the wide shots.
- **Scale grammar**: low angles on Goliath (0:00, 0:06–0:11, 0:27–0:30); the shield-bearer is the normal-sized man for
  reference (0:00, 0:26, 0:38, 0:42). THE FLIP (0:41.6) is one high, far shot: the giant falls on his face toward David while the
  boy stands small but upright at the left, with the brook between them.
- **Hands**: `hands: 'defined'` plus handModel on everyone; handSize 1.15 full body, 1.0 close. The fingers can be counted on
  Goliath's spear grip (0:06–0:10), Saul's grip on the helmet (0:19–0:21) and David's pointing hand (0:46–0:50).
- **Faces**: AU faces through makeFaceLife, with the continuous Rhubarb mouth on Goliath's quote (0:27–0:30: the mouth shapes
  "Am I a dog…"). David is calm the whole time (reverence guard): a brow flash on "the battle", eyes that dart, and blinks on
  head turns.
- **Arms / shoulders / hair**: real arms, roundShoulders, hairReal and the physical eyeTurn on every rig. 3/4 heads are used in
  B7, B8, B11, B18 and B19.
- **Mannerisms**: anyone standing longer than ~2 s gets mannerisms (Goliath's weight shifts and spear re-grip in B4/B12; David
  in B19–B21; the soldiers in B6).
- **Walks**: constant-speed personWalk(rigGait) (Goliath in B5 and B11, David in B7 with a planted stop, never a slide).
- **Knock-out** (0:40.1–0:43.2): head snap, near free fall to the knees, gravity topple with kneelLegs/kneelTip, face down on
  "face". The spear drops with dust at the butt, and the helmet rolls free.
- **Camera**: one shake only (the hit, 4 px over 5 frames, plus a 2-frame flash). Nothing aggressive is used on David (no
  worm's-eye, dutch, punch-in, whip or shake). The loop hard-cuts from David (0:50) to Goliath at frame 0; there is no whip.

## Draft QA (2026-12-18)

| Check | Result |
|---|---|
| plan_camera, card | PASS, 0 FAIL / 0 WARN |
| plan_camera --audit shots_v3.json | PASS, 0 FAIL / 8 WARN (7 eye-jump, 1 scale) |
| qa_continuity | PASS, 0 FAIL / 0 WARN / 5 INFO |
| hook_scorecard | 100/100 |
| qa_eyetrace | 75/100, mean jump 0.20 |
| qa_all FULL | static/crossfade PASS, pose PASS, lipsync PASS |

qa_all also flagged these:
- **motion M4**: these are only the DAY counter ticks in B5.
- **retention R8**: the motion part passes (1.13). It fails only on the last second of audio, which is voice-only for now; phase B fixes it.
- **first-2 s F10**: no sound on frame 0 yet; that is phase B.

## Review fixes (2026-12-18, coordinator review of the draft)
1. **No single raised finger anywhere.** B20 and B21 used to show David pointing one finger up, which can read as a rude gesture at full size. Now he lifts an OPEN hand toward heaven (`RAISE_OPEN` r [188, −468], handShape 'open' + palmOut, four fingers and the thumb visible, elbow below the shoulder, hand beside the head). In B21 his eyes and head rise on "the battle is the Lord's". B21 is framed a little left (crownX 0.40) so the hand stays whole. Checked with full-size hand crops at 1400 / 1435 / 1502. No 'point' hand is left in v3.
2. **B16a scan box removed.** Only a thin bright line (3 px plus a 12 px soft glow, ends fading) sweeps down the bronze. There is no filled panel.
3. **B14 + B15 hair insert.** The Judges 20:16 card now sits over a SHARP slice of the valley: the camera looks down the dry brook bed between the camps. B15 starts at 34.15 s, so the hair is seen whole first. One dark hair hangs from a big terebinth twig (y 27→53 %), with sunlight behind it. An oval sling stone flies in nose-first on a true gravity arc (g 1800 px/s², sub-frame streak) and cuts the hair on "hair" (34.58 s). The top end swings on the twig (damped pendulum). The bottom piece drifts down with air drag. A blurred near branch frames the bottom corners.
4. **B18 flip tightened.** A medium-high 28 mm camera 7 m from the giant cranes down a little as he falls. The fallen body is now large, and David stands small and upright at frame left. Goliath lands face-DOWN: the back of his head shows from the impact on, and a short dust puff hides the change. The shield-bearer has moved out of the way.
5. **B21 caption clash.** The "THE BATTLE" label now waits until the "SHOUTED WHY" caption has gone.

## Phase B — sound + master (2026-12-18)
- **World plan.** Script: out/goliath/v3/sound_plan.tsx, using planSound. It has 6 sound scenes, one per stretch of the same place. Picture cuts keep the bed running, and the walla never restarts.
  - hillside/noon bed from 4.24 s
  - walla.tense from far, only while the armies are in view
  - Silence Rule at "Nobody went." and "The stone sank"
  - 21 footfalls on the drawn heel strikes (out/goliath/v3/gen_steps.tsx re-runs the rig's plantedStride; offset 0 frames)
  - 8 story actions
- **Premix + one-shots.** Premix: `tools/sound_premix.py` (with the voice pocket). Hand-placed one-shots: out/goliath/v3/sound_custom.py.
  - Sources: CC0 lavender, FilmCow, and the ElevenLabs-generated files from v2.
  - The one-shots have their own 0.9–4.5 kHz voice pocket.
  - The hit is a high-passed crack and smack. The fall is armour and body on dirt, high-passed at 130 Hz and low-passed at 3 kHz. There are no sub-bass hits or risers.
- **Score.** ../afa-sfx-private/music/goliath_score_v1.mp3 was carved with `tools/music_carve.py`, with HPF 150 Hz and LPF 8 kHz.
  - It sits 19 LU under the voice, measured at 21.9 dB under while he speaks.
  - It is silent under the hook sentence and fades in over 0.3 s from 4.24 s.
- **Master.** `tools/sound_mix_master.py` brings the voice to −16 LUFS with one static gain (no time-stretch). Then a −1.6 dB limiter and a 0.25 s end fade.
  - Result: −14.0 LUFS, TP −1.4 dBTP.
- **Rebuild everything.** `bash out/goliath/v3/sound_all.sh`. Before that, run `npx tsx out/goliath/v3/sound_plan.tsx` and `tools/sound_premix.py … --voice public/goliath/voice.mp3`.

## Owner review round (2026-12-18) — "v3.1"
Owner: fix the right side of the 0:12 hill; check every hand and arm; make the brook stone-choosing shot much better (stones INSIDE
the hand, slightly showing, each moved into a bag that faces him, a richer stream and bank); three new thumbnails.
1. **0:12 hill** (ElahSet3D): the terrain grid ended at Z = −12, so the hill stopped in a straight cut. The grid now runs from
   Z = −150 and the hills taper into a natural shoulder behind Z = 0 (`shoulder` in `elahH`).
2. **B10 brook, rebuilt** (`BrookV3.tsx`, `B10V3`, cut at 22.45 s): POV over a clear stream — refraction, caustics, flow streaks,
   glints, ripples, drips, irregular wet boulders with riffles, a gravel bar, a far bank with grass, flowers, roots and reeds. The
   right hand (TrueHand) reaches with the fingers pointing into the water (foreshortened), only the fingers go under, closes on a
   stone and carries it with the thumb edge toward us, so the stone sits INSIDE the hand and shows between the thumb and index
   finger (QA sheet `BrookHandTest`: roll 90–105). The left hand holds the bag lip open toward him; each stone drops in on a
   gravity arc and the bag jiggles. Forearms are short and foreshortened, running off the bottom edge (POV rule). Count 1→5 lands
   on each drop. Sound: stone-into-bag at the drops, a small splash at each dip, the brook bed J-cut from 22.12 s.
3. **Hands and arms**: B7 the food now hangs in a tied linen bundle carried by the knot (no hand lying on the loaves); B8 Saul
   lets go and his arms are down before the cut; B12 Goliath's "dog" line uses contempt instead of disgust (the heavy nose and
   forehead creases are gone); B13 the sling is two thin cords from the fist to a small pouch (no longer a Y-shaped slingshot);
   B19 the sling hangs from his fist at his side (no raised fist without a forearm).
4. **Checks**: audio QA PASS (−14.0 LUFS, TP −1.4); qa_all FINAL: the only FAIL is M1 "camera pop" at 42.3 s, a false alarm —
   frame-to-frame change there is the same as in the previous render (it is the giant's fall itself). Other warnings are the same
   known ones as v3.
5. **Thumbnails v4** (`GoliathThumbV3` v e/f/g; out/goliath/goliath_thumb_v4_*.png + feed-size sheet):
   A "ONE / SPOT" — the stone a hand's width from his forehead, his eyes wide and mouth a small "o";
   B "NO / ARMOR" — from behind the boy with the sling, true sizes (50 mm from 6 m back), the bronze giant towering;
   C "JUST A / ROCK?" — David's hand lifting a smooth stone from the brook while the giant's shadow falls across the water
   (a thumbnail-only scene).

## Owner review round 2 (2026-12-18) — v3.2
- David's free arm (the one not holding the sling) was a zigzag with the hand jammed on the hip in the whirl (0:30) and bent out in
  the last shots: one relaxed hang `DAV_HANG_L/R` (front) and `DAV_BACK_L/R` (back view) + `elbowsAtSides`; same fix in thumbnail B.
- The sling vanished at the B20 → B21 cut: B21 now keeps it hanging from his left fist (`RAISE_PROPS` l 'fist').
- The shield-bearer's fist showed on the FRONT of his shield: new opt-in `holdOver` on Person draws the held prop over the hand.
- "SHOUTED WHY" overlapped the "THE BATTLE" label: new opt-in Captions `hideTrim` clears the caption before a hidden quote.
- Thumbnail A: Goliath's heavy lids removed (face lids 0) so the "o" mouth reads as alarm, not sleepy.

## Owner review round 3 (2026-12-18) — v3.3: glitch + clipping pass, brook polish
Owner: "make sure no arms legs or objects are showing through objects … look for any animation glitches … the grass and the dragon
fly at the river could be cleaned up and enhanced". Whole video checked on a 2-fps sheet, then every suspect second at full size.
- B12 (0:29–0:30): Goliath's spear jab swept the shaft ACROSS his own face (he faces screen-left, the jab pulled the hand toward −x).
  Jab now goes out and down, away from the face, toward David.
- B7 food bundle: the fold arcs + two loaf bumps read as a sad face and the upright knot ears as a V hand sign. Redrawn as a tied
  linen sack (soft folds, a red woven band, a cinched neck with short drooping ears).
- B4 gear card: the background trees showed through the dark card → opt-in `solid` on `Ledger` (default 0.86 unchanged), 1 here.
- B8 Saul's helmet: held 140 units up while the rig lifted the helmet 220 — the helmet floated above his fists and covered his face
  so only a floating beard showed over David's head. One shared lift (`HELM_LIFT` 70) for hands + helmet, Saul 0.8 m behind
  (`SAUL_BACK`): his eyes stay visible over the bowl the whole time.
- B18 the fall: 16 dust puffs stacked on his head into one grey ball (read like a censor blob) → low, wide, thin dust rolling out
  along the ground from the whole body; the spear now lands on the ground beside him, not across his tunic; David's free arm hangs.
- B5 back-view soldiers (0:11–0:15): the spear pose + hip mannerisms bent the free elbow out with the hand on the hip → relaxed hang
  + `elbowsAtSides`, only weight shifts and glances for men seen from behind.
- Brook (0:22–0:25): the releasing hand fanned fully open (read as a wave) → a loose 'cup'; grass = 54 tapered tufts in two tones,
  greener at the water, some with wild-oat heads, each swaying from its base; the dragonfly = a scarlet darter (four veined wings,
  red segmented body) that hovers and darts between perches; the reeds gained joints, drooping leaves and last year's pale plumes.

## Gear pass (owner 2026-12-21: "is goliath accurately portrayed? ... make sure everything is consistent")
Checked against 1 Samuel 17 on a 2-frames-a-second sheet of `goliath_hook3_final.mp4`. Re-cut only (`GOL_TRUE.gear`, set by
`GoliathVideoV4`; the published comp `GoliathVideoV3` is unchanged).
- RIGHT already: bronze helmet (17:5), coat of bronze scales, 5,000 shekels = about 125 lb (17:5), bronze greaves (17:6), the
  spear with an iron head of 600 shekels = about 15 lb (17:7), the shield-bearer in front of him (17:7, 41), clean-shaven
  (Philistines on the Medinet Habu reliefs), the stone to the forehead and the fall on his face (17:49), no height number.
- WRONG, fixed: (1) the belt carried a ROMAN soldier's studded strap apron (the scale coat reused the Roman mail shirt's belt):
  now a kilt with a woven hem band and three tassels, as the Philistines are carved at Medinet Habu (`apron: 'tassels'`);
  (2) no javelin on his back (17:6 "a javelin of bronze slung between his shoulders"; the cast file said it was there, nothing
  drew it): now a bronze-headed javelin behind his right shoulder on a strap (`backJavelin`), on the spear's side so the air
  round the stone in the opening stays clear; (3) no sword (17:45 "with sword and spear and javelin", 17:51 "drew it out of
  its sheath"): now a sheathed straight sword at his left hip, under his resting hand (`hipSword`).
- DAVID'S HELMET: in order and as the text has it. He walks in bare-headed (0:16 to 0:19), Saul sets his own helmet on him
  (0:19 to 0:21, 17:38), David lifts it off (0:21 to 0:22, 17:39).
- DAVID'S THINGS: he walked in with a staff and a bundle and they were simply gone one cut later. In the helmet shot they now
  lie on the ground beside him (he left what he carried before he went to the king, 17:22). Laid across the picture the
  staff ran out of the frame; it lies pointing away from the lens.
- KEPT, and said plainly: the text says David took his staff with him to the fight (17:40; it is the "sticks" of 17:43). We
  show only the sling there, so that "a sling is no stick" reads. Saul's own "coat of mail" (17:38) is shown as the helmet
  alone (third pass, 2026-12-21). Goliath's helmet shape and the sword's shape are our choice: the text gives none.

## The armor is turned down (re-cut, 2026-12-21, sixth pass)
Owner: "he walks up with no helmet then takes a helmet off after that which doesnt make sense its not consistant"; he asked
whether the line could say David did not have armor.
- **Words.** "King Saul put his own armor on him. David took it off." became "King Saul gave him his own armor. David
  wouldn't wear it." Four takes were voiced with the sentence before and after for flow; take g was used (all four said the
  right words; g was the shortest). It sits in the same slot: the old speech ran 19.05 to 22.46 s, the new runs 19.05 to
  22.47 s, cut only inside measured silence, the pause between the two sentences 0.27 s, level matched to the sentence
  before it. Nothing was time-stretched. Every other word keeps its time, so no other shot or sound moved.
- **Files.** Voice `public/goliath/voice_recut.mp3` (never committed), words `src/data/goliath_recut_words.json`, times
  `tlR` / `TR` in `src/goliath/goliathTimes.ts`. The published comp still reads the old voice, words and `T`.
- **Picture.** One shot, `B8y`, in place of B8x + B9x: side by side, heads turned to each other; Saul holds his helmet out
  between two hands on "gave him"; David's near hand is up, palm out, before "wouldn't", with one small shake of the head;
  Saul draws the helmet back on "wear it". David's staff and bundle lie behind him on the side away from the king.
- **Saul's belt.** His mail shirt carried the same Roman studded strap apron that was taken off Goliath in the gear pass.
  In this shot he wears the belt alone (`apron: 'none'`, a new opt-in value on the Look; golden check run after the edit).
- **Sound.** Same world, score and effects; only the voice stem changed. The two soft metal sounds at 19.4 and 22.0 s now
  sit on the helmet going out and coming back. Mix rebuilt with `tools/sound_mix_master.py` + `out/goliath/saul_fix/sound_finish.py`;
  outside 18.9 to 22.7 s the new mix differs from the old by less than -60 dB.
- **Said plainly.** The text has David put the armor on and then take it off (17:38-39). The video now shows only the
  refusal. "Wouldn't wear it" is true to "I cannot go with these"; it does not claim he never tried it.

## Seventh pass (2026-12-21): hands, the helmet, the brook, the fall, and an accuracy audit

Owner: Saul's "arms are showing through" the helmet; "unblur and make it alot more clear the grass and sky" at the brook;
hands "look like wooden puppet hands"; change what is needed about Goliath's fall; "is all clothing on people accurate? is
all the weight ... accurate ... as well as all the physics and movements?" File: `out/goliath/goliath_hook6_final.mp4`.
The published video (`GoliathVideoV3`) is untouched; every change is behind the `RecutLook` context or in a re-cut-only shot.

- **Hands (every shot).** The flesh look (`handLook: 'flesh'`, `handStock: 1.16`; skill `real-hands`): no line across a bare
  wrist, skin-tone lines between fingers, a shadow side on each finger bone and the palm, slimmer fingers, a shadow band down
  bare arms. Switched on for the whole re-cut in `Frame3D` and for the brook's close hands.
- **Saul's helmet (`B8y`).** His arms now pass BEHIND the bowl; the hands hold it by its sides (the heel of each hand shows
  past the rim, the thumbs come over the bronze). Draw order: Saul, his arms, the helmet, the thumbs, David.
- **The brook (`B10V3`).** The far bank was a blurred group. In the re-cut it is drawn sharp: a sky with three clouds, the far
  ridge with folds and terrace lines, the tents with a lit and a shadow side, a nearer slope, seven oaks, and the near
  bank's grass without the soft filter.
- **The fall (`B18x` in place of `B18`).** Camera 5 m away and lower (24 mm), the whole giant in frame from knees to
  face-down. Same knock-out physics (limp onto his knees, the trunk tips under gravity alone and lands on "fell"). New: the
  arms hang to where down is and flop out on landing, a shadow under the knees and then under the body, dust thrown out low
  beside him in flat puffs, one short ground shake on the landing, the helmet stays on.
- **Clothing audit.**
  - Goliath: bronze helmet, coat of scale, bronze greaves, javelin between his shoulders, spear, sword, shield-bearer
    before him (17:5-7, 41, 45). Kept.
  - Saul: his coat was drawn as ring MAIL. Mail is centuries later than about 1000 BC, and 17:38 uses the same word as for
    Goliath's coat. Changed to scale in his one shot. Gold circlet and purple-red robe are our choice (the text gives none).
  - David: knee-length undyed tunic, belt, sandals, staff, bag, sling (17:40). Kept. Ruddy hair (17:42). Kept.
  - Soldiers: tunics, some leather caps, spears. Kept. Philistine far figures wear a plain cap; the feathered headdress of
    the Egyptian reliefs is about 150 years earlier and was left out on purpose.
- **Builds.** Goliath 2.9 m and broad (build 1.32; "six cubits and a span", 17:4, Hebrew text), Saul 1.95 m (taller than
  any of the people, 9:2), David 1.55 m and slim (a youth, 17:33, 42). Kept as they were.
- **Movement, left as it is and why.** David's last step into the camp closes while his body is still slowing (the walk
  check counts it as a slide; by eye it reads as a stop). The background soldiers still use the old `spear` pose that folds
  the elbow in; they are small and far. Both are in the list of things not done.
- **Added the same day after the owner's questions** ("are the feet of goliath realistic when falling?", "never make body
  parts look mechanical or like they are dummy or puppet legs and arms", "make the same enhancements ... as you did with the
  arms"): the fallen giant had NO lower legs or feet (the kneeling rig hides them). `B18x` now draws them: seen lying out
  behind him as he goes over, flicking up once when the chest lands, then still; each is one simple leg with a bronze rim
  on the shin side and a plain rounded shoe. The lens went from 24 to 20.5 mm so he fits from helmet to
  toes. And every bare-legged person in the re-cut (David, Goliath, the bearer, soldiers) now has a simple leg that
  narrows gently, with a soft shadow side and a rounded shoe with one strap, in place of a straight stick with three bars
  (the flesh look, `Person.tsx`). Kept simple on the owner's word: no calf muscles, no toes; the same family on everyone.

## Pass 9: the double check (2026-12-21, owner: "saul is gripping helmet unrealistic or weird. find anything that looks wrong ... even tiny fixes", "also fix whats failing")
Files: `out/goliath/goliath_hook7_final.mp4`, `out/goliath/goliath_hook7_phone.mp4`. Re-cut only; `GoliathVideoV3` is untouched.
- **Saul's helmet (`B8y`)**: the jar hold from the hand planner, hands at the bowl's lower corners, helmet low in front of
  his belt, arms straight beside it; he offers it by carrying it across and leaning. David's refusing palm is clear of his sleeve.
- **Arms**: Goliath, the shield bearer, the soldiers and the background army take `armSolve="natural"` in the re-cut
  (`NAT()`, `REST_SPEAR`, `BEAR_HANDS`; `Extra2D armSolve`). No elbow folded into a chest.
- **"Nobody went" (`B6x`)**: two soldiers, both faces clear (the third was hidden, the second stood behind a spear).
- **Walk-in (`B7x`)**: the stop slows the step clock (`tw`) and keeps the stride; measured slide 0.1 px a frame (was 9).
- **Over the shoulder (`B11`)**: new camera (46 mm, back and to the side), Goliath's face clear, planted, chin lift on "scoffed".
- **Gold scan (`B16ax`)**: no blink. **Forehead shot (`B17`)**: framed smaller and higher, "SANK IN" off his face.
- **The fall (`B18x`)**: the far arm lies along his side. **Last shot (`B21`)**: David points one finger up.
- **Brook (`BrookV3.tsx`)**: forearms shorter and from the side edge, no line across the wrist.
- **Opening (`GoliathHookV4.tsx`)**: from 0.5 s the stone turns 30 degrees a second, his eyes follow it, his head keeps
  drawing back. The first 0.4 s is unchanged.
- **Words**: "WEAR IT" clears at the cut to the brook (`clearAt`); the day counter rolls instead of snapping.
- **Checks taught**: `tools/qa_walk.ts` takes out the ground's movement under a travelling camera; the motion check is
  given the planned shakes and freezes (`--shake 40.78,42.52 --freeze 0.4-6.3`).

