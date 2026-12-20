# Build notes — daniel80 (written after shots 1–3 were built and checked by eye)

Code: `src/daniel80/` — `danielTimes.ts` (word times `T`, cuts `CUT.s1…s15`), `DanielCast.tsx` (looks), `DanielArt.tsx`
(2D art: `StoryLion`, `RealLion`, `StoryPage`, red pen, `Cam2`), `DanielSets.tsx` (3D sets: `IshtarGate`, `Relief`),
`DanielShots.tsx` (shots + the shared `Stage`), `DanielVideo.tsx` (shot list, headline, captions, voice). Comp id
`DanielVideo`. Stills: `GL=angle node tools/stills.mjs DanielVideo out/daniel80/stN 181,215 0.5`.

## The two patterns to copy
1. **Flat art shot** (`Storybook`): `SceneWrapper` → `Over` (svg) → `Cam2 cx cy z` → art; a person is
   `<LampstandStyle><Lit plan at shadow={false} dim={false}><LampRig …/></Lit></LampstandStyle>` with
   `lightPlan({view: viewFromFigure(x, groundY, k), from: {az, height, kind}})`.
2. **3D shot** (`TeenAtGate`): `<Stage t cam preset seed kind set people>` with `people: P3[]` (`pos` in metres, `height`,
   `draw: (p) => <LampRig {...p} …/>`). The Stage makes the ONE light plan and wraps every person in `<Lit>`.
   Camera: `frameExact(0, eyes, pictureHeightM, faceYpx, yaw, elev, fov)`; a move = `springMove(t, t0, A, B, seconds)`;
   always add `drift(…)` so no frame is still.

## Numbers learned on shots 1–3
- This figure at `scale 1.22`, feet at y 1352: eyes at y ≈ 642, head centre ≈ 640, head ≈ 290 px wide, hair top ≈ 470.
- In 3D: an adult is `height 1.75` (eyes ≈ 1.5 m); the boy is 1.56 (eyes 1.33). `frameExact(…, 1.36, …, fov 24)` = a face that
  fills the frame like the storybook close-up; `3.05, fov 36` = knees-up with room above.
- The frame is narrow. At a 3 m picture height the frame is only ±0.84 m wide at the person, ±1.9 m wide 10 m away.
  A second person more than ~0.6 m to the side at 1 m behind is cut by the frame edge.
- A flat relief or band must sit 2 cm or more in FRONT of the wall face or it vanishes into it.
- Yaw 0 = the camera on +z looking toward −z; a person "facing the camera" needs no flip.
- Captions sit at y ≈ 1180–1330. Labels go at y 200–310 (top) or beside a person, never on the caption band.
- The headline is `HookHeadline top={168} size={112}`; frame 0 keeps Daniel's hair top below it.

## Old Daniel's face is hidden until shot 15
Only FRONT and BACK body views exist (`back` prop; `turn` ≤ 0.45 is a head turn only). So in shots 4–13 old Daniel is seen
from behind (`back`), as a far silhouette, as hands, or not at all. White hair from behind + cream robe + blue sash say who
he is; labels say when.

## Shots still to build (times from `CUT`; words from `T`)
4. **babylon falls** 8.83–11.43 · "He was still there the night Babylon fell." · SAME gate (`<IshtarGate night />`, preset
   `night`), the camera on the same side as shot 3 so the place is recognised. Old Daniel from BEHIND, close-left, watching;
   Persian soldiers with torches come through the gateway toward us (2–3, far, small); torch light = a `torch` near-light
   plan + the moon plan (`pickPlan`). Slow push. Label `539 BC · BABYLON FALLS` at "night". No violence shown.
5. **the rivals** 11.43–14.93 · "His rivals wanted him gone, and knew he prayed." · Palace hall, lamp gold. Rival A's dark
   shoulder close to the lens (`OtsShoulder`), rival B three-quarter to us, eyes sliding to a bright doorway far behind,
   where old Daniel is seen SMALL, from behind, on his knees. Push toward the doorway on "knew he prayed". Label `DANIEL 6:4`.
6. **the ban** 14.93–18.33 · "So they had the king ban prayer for thirty days." · Flat insert from above: a leather sheet on
   a table, the words `NO PRAYER` / `30 DAYS` written large in English, the king's hand (purple sleeve, gold border,
   signet ring) presses the ring into a lump of clay on "ban" and lifts: the seal mark stays. Label
   `KING DARIUS · DANIEL 6:9`. Sound: the press.
7. **the window (HERO MOMENT)** 18.33–22.53 · "But Daniel went home, knelt at his open window, and prayed." · His upper
   room, late light through ONE plain window (toward Jerusalem). From behind: two slow steps to the window, a hand to the
   sill, down to his knees ON "knelt" (19.84), head bowed, then both open hands lift ON "prayed." (21.82). Silhouette
   against the window; `window` near-light. Camera pushes FS → MS, arrives 3 frames before the knees land, holds. Label
   `TOWARD JERUSALEM`. Write a `HeroPlan` and pass `checkHero`.
8. **as he did before** 22.53–25.03 · closer on his lifted hands and bowed head from behind, the window bright; the
   `VerseCard` DANIEL 6:10 in the top third: "He knelt on his knees three times a day, and prayed, and gave thanks before
   his God, as he did before." — the words "as he did before" light as they are spoken. Captions hidden while the card
   says the same words.
9. **the king trapped** 25.03–27.70 · "So the king, trapped by his own law," · dusk comes into the hall (purple-blue,
   act 4). King Darius front, low and close, the sealed decree in his hand, his head sinking on "law"; the two rivals small
   behind him. Label `A LAW HE CANNOT CHANGE`. Face: grief, never anger.
10. **the stone** 27.70–29.27 · "threw him to the lions." · The pit's mouth at dusk from above: two guards SLIDE the flat
    stone over the round hole (never lift it); the last sliver of dark closes ON "lions." (28.52). Dust at the rim. The king
    stands behind. Daniel is not shown being thrown.
11. **the king runs** 29.27–31.20 · "At dawn he ran to the pit:" · a 3-frame pale flash = the night passing; the same
    place in cold light before sunrise; the king hurries to the stone (planned walk, `hurried`), guards behind.
12. **the call** 31.20–33.43 · "Daniel! Did your God save you?" · From the bottom of the pit looking UP: rings of stone
    to a round mouth; the stone slides off, light drops in, the king's head and shoulders lean over the rim (at the
    bottom edge of the hole so he is the right way up). His mouth moves on his own words. Label `DANIEL 6:20`.
13. **the answer** 33.43–37.67 · "Daniel called back, unhurt: God had shut the lions' mouths." · In the pit: old Daniel's
    shoulder and white hair large at one side (from behind), a `RealLion` lying in the light, mouth SHUT, slow blink; a
    second lion in the dark. Push toward the lion's closed mouth on "shut". Label `DANIEL 6:22`.
14. **count the years** 37.67–41.83 · "But he had come as a teenager, sixty-six years earlier." · The sum on screen: the boy's
    face at the left under `605 BC`, a dark outline at the right under `539 BC`, a bar filling between them, `66 YEARS`
    landing on "sixty-six". Dawn gold begins (act 5).
15. **about eighty (THE SPECTACLE, the loop)** 41.83–45.8 · "In that pit, Daniel was not young: he was about eighty." ·
    The storybook picture's exact layout, real: old Daniel standing where the boy stood (x 540, ground 1352, k 1.22), three
    `RealLion`s lying where the book's lions sat, stone walls, and the dawn light coming down through the mouth: dim on
    "not young", the light reaches his lifted face ON "eighty". `KeyWord` `ABOUT 80` where the headline was. A lion lifts
    its eyes to him 0.2 s before. Slow push to the end; hard cut to frame 0. `lightReveal`, no shake, flash ≤ 0.35.

## Sound (after the picture is locked)
Nothing under line 1 but the voice (one page turn on frame 0). World sound per `cards.md`. No deep thuds or sub hits. Own
small-ensemble score, unresolved ending (`tools/make_score.py --prompt-file docs/daniel80/score_prompt.txt`).

## Built (2026-12-20): all 15 shots, draft v1
- Shots 4–15 are in `DanielShots.tsx`: `NightGate`, `Rivals`, `Decree`, `WindowPrayer` (the hero moment: `WINDOW_HERO`,
  `checkHero` passes), `AsBefore`, `KingTrapped`, `StoneShut`, `KingRuns`, `PitCall`, `Answer`, `CountYears`, `Eighty`
  (the spectacle: `SPECTACLE15`, `checkSpectacle` passes). New sets `PalaceHall`, `UpperRoomWest`, `PitYard` + `PitStone`;
  new flat art `DecreeInsert`, `PitInterior`, `PitLight`, `PitUp`.
- Old Daniel: medium grey short hair (white hair read as a cap from behind; a bald crown with a fringe read as a blindfold);
  `DANIEL_OLD_BACK` (short beard) for every shot from behind, so the beard's edges never show past the ears like straps.
- A walker toward/away from the lens: `walker()` (planned footprints, the feet's forward travel moved into depth).
- The king's quoted words move his mouth from the word times (`visemeAt`): Rhubarb does not run on this PC.
- Sound: `tools/sfx_daniel80.py` (beds per place, spots only for what is seen, nothing under the hook but one page turn),
  score `public/sfx_lib/scores/daniel80_score_v2.mp3` (take 2: it keeps playing past the last frame; take 1 went silent
  before the end), two-pass master −14.2 LUFS, TP −1.5. The score tool needs the ElevenLabs key from the Windows USER
  environment (run it from PowerShell); there is no .env.
- Render in three pieces (0–459, 460–919, 920–1372: the video is 1373 frames) and join with ffmpeg concat.

## Checked and fixed (2026-12-20, drafts v1 → v8)

What the automatic checks found, and what the by-eye review found after they were quiet.

- COLOUR ARC failed twice (85 % orange-brown; act 4 was 95 % warm against a plan of 24 %). A brown stone pit, a brown paved
  yard, a lamp-lit hall and a brown table are all the same colour to the eye. Fixed at the SOURCE, not with a filter: the
  hall at dusk has no lamps lit and one violet window light; the yard, the stone and the pit are blue-grey before sunrise;
  the decree lies on dark stone; the count is on a pale dawn page; only the last shot turns gold. `PitInterior cool`,
  `PitUp cool`, `PitLight color`, `PitYard cool`, `PalaceHall unlit`.
- A WALK TOWARD THE LENS SLIDES (the three soldiers, up to 28 px a frame). They now STAND in the gateway with torches.
  Known rig limit: frame a front walker from the knees up, or do not walk him.
- A SPEAR OR TORCH IN THE 'l' HAND RUNS UP THROUGH THE HOLDER'S FACE (`heldKit(..., {side: 'l'})`), whatever side of the
  picture he stands on. Everyone here holds in the 'r' hand. The rig audit only caught one of the three.
- A FAST PUSH READS AS A JUMP: 2 m in 0.6 s in the hall (3.5 m/s; the limit for a carried camera is 2.2) and the push
  onto the kneel. Both now take a full second (`springMove(..., 1.0)`, started `springLead(1.0)` early).
- A camera push that takes the FEET out of the frame is read by the walk check as a foot slide. Look at the frames.
- The quoted call flapped once a LETTER; it now opens once a word (twice on a long word), and never to the wide red
  shape (channel rule: no open shouting mouths).
- A figure drawn IN A BOOK must not blink (`blinks={false} life={{blink: 0}}`): it blinked at 0.7 s, inside the hook.
- Columns in an indoor set throw a slab of shadow on the wall behind (`Col` has no shadow switch): leave them out of a
  shot where they are out of frame anyway (`PalaceHall noCols`).
- The last face: `awe` on old Daniel slanted the brows down and opened the mouth; `wonder` (raised brows, closed mouth).
- Words: three labels and a key word at once failed TWO; the two years became one label ("605 BC (AGE 15) TO 539 BC").
  A label at size 40 measured 29 px cap height (the floor is 30): use 44.
- Left as they are, checked by eye: the motion check's "pops" at 39.8 s (the key word arriving) and 44.4 s (the dawn
  light rising), both in a shot with a still camera; "mitten" hands on two blurred captives far behind the boy; the
  king's hands "hidden" while he is still below the rim; the caption at 18.3 s is on the robe, not a face; the loop
  score of 0 (the hidden ending is the plan: the last frame is the answer, not the first frame).
