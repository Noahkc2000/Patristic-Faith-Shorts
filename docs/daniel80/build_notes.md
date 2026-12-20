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
