# Doodle Folk — character bible (Stickman videos)

Rig: `src/stickman/Stick.tsx` (`<Stick>`), cast: `src/stickman/cast.ts`, sheets: compositions `StickCast`,
`StickExpressions`, `StickPoses`, `StickVisemes` (`npx remotion still StickCast out/x.png`).

## 1. Original, not copied (the owner's rule)
The reference channels use: white heads, tiny black bean eyes, no nose, no ears, thin black limbs with ball hands.
**Ours keeps the genre's shape language (big round head, stick limbs, clothed bean torso) but every face is our own:**
| Feature | Reference channels | Doodle Folk (ours) |
|---|---|---|
| Head colour | white for everyone | real skin tones, varied per character, soft gradient + rim shade |
| Eyes | small black ovals | white eyes with pupils + highlight, upper/lower LIDS that act (sleepy, angry slant, smiling eyes) |
| Brows | thin arcs | thick rounded strokes; pale brows get an ink edge |
| Nose / ears | none | soft button/round/long nose; ears on both sides (earrings possible) |
| Hands | black balls | mittens with a thumb: fist, open, point, thumb-up, hold |
| Feet | tiny black nubs | little coloured shoes with a sole highlight |
| Outline | dark | warm plum-black ink `#2A1F2E` |
Never trace or recreate a specific reference character (e.g. the bow-tie grandpa, the bun clerk, the purple angry boss).

## 2. Proportions (scale 1, adult)
Head radius 110 (≈ 1/3 of the height) · torso 196 tall, 126→142 wide (bean) · legs 176 · arms 92 + 88 (rubber-hose curve
through the IK elbow) · mitten ≈ 0.3 of the head width · kids: `height < 0.9` → shorter legs/torso, slightly bigger eyes.
Body types via `build` (0.88 thin … 1.25 round) and `headSize`.

## 3. Face kit (expressions — `expression` / `expressions={[[t,'name'],…]}`, blend 0.25 s)
neutral · happy · joy (^ ^ eyes, open grin) · proud · sad · cry (squeezed lids + tear streams) · worried (+ sweat) ·
scared (+ sweat, teeth) · angry · furious (face turns plum-red + steam puffs) · shocked (big eyes, tiny pupils, O mouth) ·
smug · tired · determined · love (+ blush) · thinking (one brow up) · curious.
Use the face for most acting (the reference does too); change expression AFTER the cause (0.2–0.4 s later).

## 4. Poses (`pose` / `poses`, blend 0.32 s; 'r' = screen-right arm)
idle · relaxed · wave / waveL · point / pointL · pointUp · shrug · armsUp · cheer · present / presentL · explain ·
fistPump · thumbsUp · hips · phone (hand at the ear) · think (hand at the chin) · facepalm · holdFront · handsUp · stop ·
cover (hands to cheeks) · reach. Explicit `hands={{l:[x,y], r:[x,y]}}` (body units) override poses — use them for hands
resting ON surfaces. `hold={{r: <Prop/>}}` parents a prop to the hand. Elbows always bend down/out (IK picks it).

## 5. Mouths (Rhubarb visemes → `viseme`)
X rest · A closed (M/B/P) · B teeth slightly open · C open · D wide · E rounded O · F puckered · G F/V teeth on lip ·
H tongue up (L). **Only a character speaking their OWN quoted words moves the mouth**; narration = mouths closed.

## 6. Other controls
`lookX/lookY` (eyes; darts + blinks automatic) · `turn` (−1…1 three-quarter look; far eye smaller, ear hides) · `tilt` ·
`flip` · `sit` (seat height in units) · `walk` (cycles/s) · `bounce` (squash on startle/impact) · `light` (scene light tint,
e.g. `{color:'#9FB6FF', amount:0.25}` at night) · `layer` ('body' | 'arms' — put a table top between them).
`stickMetrics(look)` gives head/chest/hip heights for framing close-ups and placing props.

## 7. Cast v1
| Name | Archetype | Silhouette hook |
|---|---|---|
| Walt | sentimental grandpa | white side tufts, walrus moustache, round glasses, mustard cardigan |
| Rosa | quick, kind helper / clerk | high puff with gold scrunchie, hoops, teal polo + badge |
| Benny | curious kid | spiky ginger hair, blue cap with the brim to the side, freckles, yellow hoodie |
| June | grandma | silver bob, square glasses, pearl necklace, lilac cardigan |
| Captain Hal | sea captain / history storyteller | tricorn with gold trim, full red beard, navy coat with brass buttons |
| Boss Murk | loud boss / doubter | combover, handlebar moustache, grey suit + red tie, goes plum-red with steam |
| Pip | young inventor / underdog | curly hair, square glasses, olive vest + orange bow tie |

## 8. Adding a character
1. Write the archetype + silhouette hook (must read at phone size from 3 m away). 2. Add a `Look` in `cast.ts` with a
NEW combination (skin, hair, hat, top style, colours) — never two main characters with the same hair+top. 3. Render the
cast + expression sheets and check the face at full size (eyes not hidden by glasses/hat, brows readable, mouth not under
a moustache). 4. Log it here.
