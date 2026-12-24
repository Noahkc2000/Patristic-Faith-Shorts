NOT BUILT INTO THE ENGINE. NOT PROVEN.

# Three picture upgrades for the 3D sets: a design note (2026-12-24)

This work was stopped before anything was rendered. No engine file was changed. There are no before and after pictures and no measured numbers. Everything below that is about how a picture will look is a plan or a sum on paper, not a result.

The three upgrades:
- **U1, shaped shadows.** A person throws a shadow in the shape of a person, across the floor and up the wall.
- **U2, a lamp that lights the room.** The wall is bright beside the flame and darker far away.
- **U3, depth air.** The far end of a lane steps back into the haze.

U4 (crowd people read the light) was not started.

## 1. What I learned by reading the engine

**Does the painted material (PaintedMat) answer to a lamp?** Partly.
- It keeps only ONE light at each spot: the one that faces the surface most squarely. It does not add lights up (`RE_Direct_Toon` in `src/engine/PaintedLight.tsx`).
- It then draws three flat steps: shadow, middle, lit.
- It measures every light against the strength of the set's key light. So turning the key light down does NOT darken a painted wall. The key divided by itself is always 1.
- It ignores the lamp's colour. The colours come from the hour's preset.
- A lamp's shadows do count: three.js takes them off the light before this code reads it. I read this in the code. I have not seen it in a picture.
- With several lamps it picks the lamp that faces the wall most squarely, not the brightest one. That can choose a far lamp over a near one.
- Matte and toon surfaces (`kind="matte"`, `kind="toon"`) use three.js's normal lighting, so lamps add up there as expected.

**How do interiors switch shadows off?** Piece by piece.
- Walls, ceilings and beams are built with `shadow={false}` (example: `src/engine/sets/places/UpperRoom.tsx`). They do not throw shadows. They still RECEIVE them.
- So a person's shadow can fall on such a wall.
- But light also passes through such a wall. A person in the next room could throw a shadow through it.
- The one-room house (`HouseRoom` in `src/joseph/JosephSets.tsx`) does not switch its walls off.

**Where does the invisible figure (the caster) go?** In the back canvas of `src/engine/Stylized3DEnvironment.tsx`, beside the line that draws `CharacterShadow`. It stands at the person's floor point.

**What does it need from the light rig?**
- The key light must have shadows on, or a lamp must have `castShadow`.
- The shadow map needs more dots: 4096 a side instead of 2048. `LightRig3D` has no setting for this today.
- Props, boats and carts travel in the same list as people. `propChar3` and the boat already say `noShadow`. The goat in the crowd stories does not (`src/engine/world/Crowd3D.tsx`, line 212). It must say `shadowPose: 'ellipse'`, or it throws a person's shadow. I did not check the other animals. This edit is not in the edit file yet.

**A very low sun.** By the maths, a long shadow stays inside the shadow map longer than I expected, because it runs along the light's own direction. For a person at the middle of the set:
- a 5 degree sun throws about 22 m and still fits;
- a 2 degree sun throws about 54 m and does not fit.

The real limit at a low sun is coarse steps. At 5 degrees one dot is about 8 cm long on the ground with 4096 dots, and about 16 cm with today's 2048.

**The figure is drawn taller than its number.** A 1.75 m person's hair ends at about 1.90 m (measured on the golden still of the Nazareth yard). The caster uses the drawn height.

**The default fog** starts at 12 m and ends at 35 m. Both kinds of material use the same smooth curve, so one sum works for both.

## 2. The designs

### U1: `shapeShadows`
- Turn on: `<Stylized3DEnvironment shapeShadows ... />` or `<HeroSetShot shapeShadows ... />`.
- Per person: `shadowPose: 'stand' | 'kneel' | 'sit' | 'ellipse'` on `Char3`. The default is `'stand'`.
- `ShapeCaster` is a flat cut-out, turned to `keyDir`. It writes no colour and no depth, so it should not be seen.
- `CharacterShadow` gets `contactOnly`: the small dark patch at the feet stays, the long blurred oval goes.
- `checkShapedShadow` warns, with numbers, when a shadow leaves the shadow map, leaves the picture, or turns coarse.

### U2: `lampRoom3`
- One lamp list gives both halves: `const room = lampRoom3({cam, t, lamps: [{at: [x, y, z]}]})`.
- `room.light` and `room.lights` light the walls. `room.planAt(pos)` and `room.keyAt(pos)` light the people.
- Plain set: spread `room.light` into `light`, and pass `lights={room.lights}`. Hero set: `<HeroSetShot room={room} />`.
- It turns the key light away from every face the camera sees. It leaves a low fill. The key keeps its strength, because the painted material uses it as its ruler.
- Paper sum for a matte wall with the lamp 0.8 m in front of it: 100 % at 1 m, about 59 to 64 % at 2 m, 38 to 47 % at 3 m, 29 to 40 % at 4 m. Settings: strength 9, fall-off 1.2. The lamp's real height above the flame was not in the sum.
- On painted walls the sum gives two clean rings, not a smooth fall: lit to about 1.7 m, middle to about 2.8 m, then shadow. The angle of the wall makes them smaller.
- Flicker is 3 % at most, and seeded.

### U3: `depthAir`
- `depthAir({cam, subject, deepest, haze, strength})` gives the fog for this shot. No haze at the main person. 30 to 55 % haze at the deepest wall.
- Plain set: `air={air}`, and `<PaintedWorld over={air.over}>` if the set is painted. Hero set: `air={{subject, deepest}}`.
- Far people fade by the same share as their wall, 35 % at most. The share is exactly 0 up to the main person's distance.

### Lamp behind a head
- `lampsBehindHeads({cam, flames, heads})` finds a flame that sits behind a head and would read as a halo.

## 3. What is written, and what is not

In `docs/research/TOPTIER_2026-12/05_upgrades_wip/`:

| File | What it is | State |
|---|---|---|
| `ShapedShadow.ts.txt` | outlines, shadow check, lamp-behind-head check | its maths ran in the self-test |
| `DepthAir.ts.txt` | the air sums | its maths ran in the self-test |
| `LampRoom3.tsx.txt` | the lamp and the one-list helper | never run |
| `engine_edits.py.txt` | the exact edits to `Stylized3DEnvironment.tsx` and `HeroSet.tsx` | never applied. A dry run found all 16 places |
| `qa_light_additions.ts.txt` | sections 10, 11 and 12 for `tools/qa_light.ts` | see below |

**The self-test.** `tools/qa_light.ts` alone printed PASS, 3,291 checks, 1 old warning. With my sections it printed 3,320 checks and 1 FAIL. The failing check was my own: I had planted a 5 degree sun as a fault, and it does fit the map. I corrected that text in the saved file (it now plants a 2 degree sun). I have NOT run the corrected version. The tool itself is back to its old state, byte for byte.

**Not done:** the sheet `WorldsUpgradeSheet`, its line in `src/Root.tsx`, U4, every still, every measured number, the type check, and the golden check. The golden check was waiting for the render lock and never started. So we do not know if it passes today.

## 4. Risks

1. **The invisible caster may not behave.** It should throw a shadow while staying unseen. Only a still can prove it.
2. **Set-built shadows may be too dark or too light** next to the wanted 35 to 55 %. On painted sets the darkness comes from the preset.
3. **A flat cut-out is thin from the side.** With one main light it faces that light, so it is fine. With two lamps that both throw shadows, the second lamp may see its edge and throw a thin line. Let one lamp throw shadows.
4. **A lamp lower than a head** throws the shadow up the wall and over the ceiling. It can cover the whole wall.
5. **Painted rooms already have painted-on pools of light** (`LightPool`). With U2 on they add up, and may be too bright.
6. **A lamp in a wall niche** lights its own wall at a grazing angle. The `out` setting moves only the light forward. The size of that move is a guess.
7. **The haze on far people** puts a filter over the whole picture for each far person. That may slow a crowd shot.
8. **`room` does not work with a hero-set angle that has its own `origin`** (the Temple). The lamps would be in the wrong place.
9. **Import order.** `Stylized3DEnvironment` would import two new files from `light/`. They must stay free of imports back from it, or the two files load in a circle.

## 5. How to finish and prove each one

Do the shared steps once:
1. Run `GL=angle node tools/qa_golden.mjs` with the render lock, before any edit. Write down the result.
2. Copy the three source files back to `src/engine/light/` and drop `.txt`.
3. Copy `engine_edits.py.txt` out as a `.py` file and run it with no flag. It must say 12 and 4 places. Then run it with `--write`.
4. Add the sections from `qa_light_additions.ts.txt` to `tools/qa_light.ts`: the first two lines go with the imports, the rest goes before the final print. Run `PYTHONUTF8=1 npx tsx tools/qa_light.ts`. It must PASS.
5. Run `npx tsc --noEmit -p .` in the background. No error may be in these files.
6. Build `src/sheets/toptier/worlds/WorldsUpgradeSheet.tsx` (the frame number picks the page) and add its two lines to `src/Root.tsx`.
7. Render the pages: `GL=angle node tools/stills.mjs WorldsUpgradeSheet out/toptier/worlds/sheet_1 0,1,2,3,4,5,6,7,8,9 1` (the last 1 means full size).
8. Run the golden check again after the last edit. It must match step 1.

Then each upgrade:
- **U1, pages 0 to 3.** Page 0/1: a yard in low sun, wall about 1.3 m behind the people, sun from the front left at about 24 degrees. Page 2/3: `nazarethHouse`, angle `yard`, hour `golden`. Look for: no visible cut-out, the shadow touches the feet, it bends up the wall, there is no second shadow. Measure the floor inside the shadow against the lit floor beside it.
- **U2, pages 4 to 7.** Page 4/5: a plain matte room, lamp 0.8 m from the back wall, one person 1 m from it and one 3 m. Page 6/7: `nazarethHouse`, angle `room`, hour `lamp`. Measure the wall at 1, 2 and 3 m from the flame. If the numbers miss, change `LAMP_I`, `LAMP_DECAY` and `fill`, in that order.
- **U3, pages 8 and 9.** An 18 m night lane with people at about 3, 8 and 14 m. Measure the near wall against the far wall. Check that the near person's skin has the same pixel values on both pages.

## 6. What would need a file I was not allowed to edit

`src/engine/PaintedLight.tsx`, for a painted wall that truly falls off from a lamp. All of it must be off by default:
1. Choose the winning light by facing times brightness, not by facing alone.
2. Or better, add the lights up before the three steps are drawn.
3. Take a share of the winning light's colour, so a lamp warms the wall.
4. Give the base level its own setting, so a room can be made darker without changing its hour.
