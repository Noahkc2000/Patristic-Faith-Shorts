# 06 raw: inventory of the kits (props, sets, light, effects, tests)
Made 2026-12-26 for stage 6. A map for an engineer who adds NEW opt-in pieces and changes no existing default. Read-only work: files were read, nothing was rendered, no qa tool and no golden run was started. Line numbers are from the working tree at commit f94b917. Lines marked **(worked out)** are reasoning from the code, not a render.

"Finished videos" below means the ten in `06_WORLD_STATE.md` (baptism, cana, daniel80, furnace, goliath, nicholas, joseph, wisemen, christmas, santa), plus the older comps in the golden list.

## 0. Units and layers in one minute
- 2D art and people are SVG in rig units: **400 units = 1 m**, y down, base centre of a thing at (0, 0), up is -y.
- A prop card gives its size in **centimetres**; `U = 4` units per cm (`src/props/kit/PropCards.ts:283`).
- Hero sets are three.js meshes in **metres**: y up, the camera looks toward smaller z.
- A person in a 3D set is SVG on top of the 3D canvas. Scale = projected 1.75 m / 700 (`src/engine/Stylized3DEnvironment.tsx:395-403`).
- Order of drawing: back 3D canvas (set, floor shadows), then all people and 2D props sorted far to near, then the front 3D canvas.

Which finished videos use which kit (from their imports):

| Video | Prop kit | Sets `Kit.tsx` pieces | `Stylized3DEnvironment` | Light kit | Flames from |
|---|---|---|---|---|---|
| cana | yes | yes | yes | yes | Kit.tsx |
| daniel80 | yes | yes | yes | yes | Kit.tsx, kit torch |
| furnace | no | yes | yes | yes | `src/fx/pro/Elements.tsx` |
| nicholas | no | yes (with `LampNiche`) | yes | yes | Kit.tsx |
| baptism | no | no | yes | yes | none |
| goliath, joseph | no | no | yes | no | their own (4c) |
| christmas, santa | no | no | no | no | `src/moral/MoralProps.tsx` |
| wisemen | no | no | no | no | none from a kit |

No finished video uses `HeroSetShot`, `heroSet()`, `scatterRoom`, `TrueMotion`, `bakeAt`, `floatAt` or `Fluids`. They are used by test sheets only. Golden still watches several of those sheets (section 6).

## 1. The props kit: `src/props/kit/` (SVG, rig units)
| File | Holds |
|---|---|
| `PropCards.ts` (295 lines) | the 71 cards (data) |
| `ArtVessels.tsx`, `ArtWork.tsx`, `ArtLife.tsx` | the drawings, one function per id |
| `PropArt.tsx` (9) | line 7: `export const ART: Record<string, Art> = {...ART_VESSELS, ...ART_WORK, ...ART_LIFE};` line 8: `hasArt` |
| `artKit.tsx` (103) | colours `K` (7-15), `f` 16, `cr` 18, `lw` 23, `rnd` 25, `Pot`/`PotArt` 28-47, `Stick` 82, `Cord` 86, `Blob` 91, `Lines` 93, `Flame` 95 |
| `PropKit.tsx` (399) | `KitProp`, `heldKit`, `KitHeld`, `propChar3`, `scatterRoom`, `scatterChars` |
| `PropKitSheet.tsx` (201) | the sheet comp `PropKitSheet` (it is a golden sheet) |

### 1a. The shape of a definition (`PropCards.ts:13-46`)
```ts
export type Conf = 'A' | 'B' | 'C';
export type PropGroup = 'vessels' | 'containers' | 'food' | 'textiles' | 'writing' | 'trades' | 'money' | 'home' | 'soldiers' | 'worship' | 'travel';
export type Held = {
  how: string;
  shape: GripShape;
  d?: number;                                   // thickness the hand closes on, rig units
  plan: 'one' | 'palm' | 'shaft' | 'two' | 'none';
  grip?: [number, number];                      // [across -0.5..0.5, up 0..1] of the drawing
  at?: [number, number];                        // where the hand is, figure's own frame
  tilt?: number;
};
export type PropCard = {
  id: string; name: string; group: PropGroup; ref: string;
  size: {w: number; h: number; d?: number};     // centimetres, front view
  basis: string; conf: Conf;
  mat: string; parts: string[]; held: Held;
  sits: 'stand' | 'lean' | 'lie' | 'hang';
  small?: boolean;                              // belongs on a table, shelf or niche
  where: string; traps: string[];
};
```
The helper that makes a row (45-46), arguments in this order: `c(id, name, group, ref, size, basis, conf, mat, parts, held, sits, where, traps, small = false)`. `PROP_CARDS` starts at 48 and ends at 278. Then `PROP_BY_ID` 280, `propCard(id)` 281 (throws on an unknown id), `U` 283, `propSize(id) => {W, H, D}` in rig units 284, `PROP_GROUPS` 285, `cardText` 291.

A drawing (`ArtVessels.tsx:5-6`):
```ts
export type ArtOpts = {t: number; lit?: boolean; seed?: number; held?: boolean};
export type Art = (W: number, H: number, o: ArtOpts) => React.ReactNode;
```
It gets W and H in rig units and draws from the base centre upward. Light comes from the upper left.

### 1b. The pieces asked about
| Piece | Card | Drawing | Size (cm) and hold |
|---|---|---|---|
| **crown** | **none in the kit** | none | see 1c |
| helmet | `PropCards.ts:243` | `ArtLife.tsx:128-143` | 26 x 27 x 28; plan `two`, shape `ball`, d 100, at [0, -250]. Empty, front view: bowl, brow bar, cheek plates, neck guard, knob. No crest. |
| oval shield | `:240` | `ArtLife.tsx:112-127` | 64 x 118 x 6; plan `none`, sits `lean`. Two ellipses and a round boss, front view only. `KitHeld` throws for it; `heldKit` returns null. |
| cup | `:75` | `ArtVessels.tsx:158`, one line: `cup: pot({prof: [[0.6, 0], [0.68, 0.1], [0.92, 0.6], [1, 1]], mouth: '#4A2418'})` | 9 x 7 = **36 x 28 units**; plan `one`, shape `cup`, d 34, grip [0, 0.18], at [180, -316], small |
| oil lamp | `:78` | `ArtVessels.tsx:25-37 lampArt` | 9 x 3.2 x 6.5 = **36 x 13 units**; plan `palm`, shape `bowl`, d 30, grip [-0.12, 0], at [186, -300], small. Flame at the nozzle, right side (line 34). |
| lampstands | `:82`, `:85` | `ArtVessels.tsx:39`, `:45` | village 16 x 34; bronze 30 x 128 |
| lantern | `:269` | `ArtLife.tsx:240` | small house lantern, can be `lit` |
| torch | `:272` | `ArtLife.tsx:259-267` | 9 x 72; plan `shaft`, d 15, grip [0, 0.34], at [166, -324], sits `lean`. Lit = two `Flame`s (265). |
| storage jar | `:50` | `ArtVessels.tsx:151` | 38 x 56; plan `two`, at [0, -296] |
| water jar | `:54` | `:152` | 28 x 36; plan `two`, at [0, -300] |
| amphora, cooking pot, jug | `:58`, `:62`, `:66` | `:153-155` | `pot({...})` one-liners |
| stone jar | `:91` | `:161` | 46 x 72; plan `none` |
| open fire, brazier, hearth | **none** | none | the only burning kit things: `lamp`, both lampstands, `lantern`, `torch`, `menorah` |

The kit's flame, `artKit.tsx:95` (two paths, about 20 units tall at `s=1`, flicker from two sines, no randomness):
```ts
export const Flame: React.FC<{x: number; y: number; s?: number; t?: number; seed?: number; lean?: number}>
```
The **niche** of the prop kit is a prop of `KitProp` (`niche`), drawn at `PropKit.tsx:53-60`: an arched recess path `#5A4632`, a darker inner edge, a sill, and a soft ellipse `#FFC56A` when `lit`. It is 2D and faces the viewer. The 3D niche is another thing: `LampNiche` in `src/engine/sets/Kit.tsx:571` (section 2).

### 1c. Crowns that exist elsewhere
- `src/joseph/JosephInserts.tsx:299` `const Crown: React.FC<{s: number}>`: **not exported**. 220 wide, gold `#D9A53A`, three gems. It falls in S11 (307 on). A finished video: do not edit.
- `src/sheets/stage3/PhysicsClip.tsx:41` a copy of the same drawing, local, moved by `dropAt` and marked with `PhysMark` (63, 72).
- `src/creative/CreativeKitTest.tsx:114`, `src/creative/MorphObject.tsx:42`: test and morph shapes.
- `src/furnace/FurnaceShotsA.tsx:172-253`: the idol's crown, local to Furnace.
- A crown **on a head** is part of the person: `Look.head: 'crown'`, `headColor` (examples `src/furnace/FurnaceCast.tsx:34`, `src/daniel80/DanielCast.tsx:31`, `src/wisemen/WmScenes.tsx:53`).

### 1d. `KitProp` (`PropKit.tsx:27-76`)
```ts
export type KitPropProps = {
  id: string; x: number; groundY: number; k?: number;     // k = px per rig unit: the people's scale in that shot
  flip?: boolean; lean?: number;
  lit?: boolean; t?: number; seed?: number;
  exact?: boolean;                                         // opt-in: draw at exactly k (default rounds to 0.1)
  shadow?: boolean; hang?: boolean; dim?: number; niche?: boolean;
};
```
- **Scale trap:** without `exact` the scale is rounded to one decimal (`fk`, line 42). 0.64 is drawn as 0.6, and the thing jumps in size when `k` moves. Always pass `exact` on a 3D floor or with a moving camera.
- Order inside: niche (53), two contact ellipses black .14 and .26 (61-64), peg and wall shadow when `hang` (65-68), the drawing (69), torch bracket (70-73).
- Tables that change how an id behaves, all optional: `LAY` 24 (degrees it is turned when put down), `FOOT` 26 (which part touches the ground), `GRIP_DIR` 80, `NUDGE` 82.
- Unknown id throws (44).

### 1e. `heldKit` and `KitHeld` (`PropKit.tsx:84-133`)
```ts
export function heldKit(id: string, o: {t?: number; lit?: boolean; seed?: number; at?: Pt; tilt?: number; side?: 'l' | 'r'} = {}): HeldKit | null
export type HeldKit = {id: string; plan: HandPlan; side: 'l' | 'r';
  hold?: {l?: React.ReactNode; r?: React.ReactNode}; holdOver?: {l?: boolean; r?: boolean};
  between?: React.ReactNode; grip: string; notes: string[]};
export const KitHeld: React.FC<{id: string; look: Look; t: number; x: number; y: number; scale: number; seed?: number; lit?: boolean;
  at?: Pt; tilt?: number; side?: 'l' | 'r'} & RigX>      // RigX = every other LampRig prop
```
- Plan `none` gives null (97). Plan `two` gives `between` (101-106): the body layer, the thing, then the arms layer over it (129).
- One hand: `hold` goes to the rig (130). `holdOver` is set only when the grip's `layer` is `'on'` (116).
- `KitHeld` also rounds its scale: `scale(${f(scale)})` (127). In a 3D shot use `heldKit` and draw your own `LampRig`.

### 1f. Why small held things vanish behind the hand
`src/characters/Person.tsx:3413-3417`, in this order: back of the hand, the held thing, then the fingers:
```tsx
{held !== undefined && !(side < 0 ? holdOver?.l : holdOver?.r) && <g ...>{held}</g>}
{hand.front}
{held !== undefined && (side < 0 ? holdOver?.l : holdOver?.r) && <g ...>{held}</g>}
```
- A cup is 36 x 28 units. A hand is about 74 to 80 units long. The fingers cover it.
- `src/engine/hands/Grips.ts:41` `layer: 'through' | 'on' | 'under'`. `cup` is `'through'` (83), `bowl` is `'on'` (85), `jar`, `surface`, `bundle` are `'under'`.
- The lamp is `'on'` already, so it is drawn over the fingers, but it is only 13 units tall.
- For plan `two` the arms layer lies over the thing.

What helps, with no shared edit: pass `holdOver={{r: true}}` on the rig, or draw the thing larger in the hand. `src/sheets/stage4/Stage4Lines.tsx:146` does both with a lamp at 1.9 times. Earlier note: `04_PICTURES_REPORT.md:260`.

### 1g. `propChar3` and `scatterRoom`
- `propChar3(id, pos: V3, o)` (137) returns a `Char3` with `noShadow: true`. A 2D prop then sorts by depth **with the people**. It does not pass `exact`: give it in `o`.
- `scatterRoom(place: PlaceKit, seed: number, room: Room): ScatterItem[]` (249). `PlaceKit` at 143: villageRoom, courtyard, upperRoom, shore, moneyChanger, synagogue, workshop, shepherdCamp, guardPost, tomb. Recipes in `SCATTER_RECIPES` (167-238). `footprint(id)` 392, `scatterChars(items, {t, dim, floorY})` 395. Used only by `PropKitSheet`.
- Changing an existing recipe changes what a given seed produces. Add a new place or a new recipe instead.

### 1h. Adding a NEW piece, step by step
1. A card in `PROP_CARDS`, with `c(...)`. Add it at the **end** of its group.
2. A drawing with the **same id** in one table: `ART_VESSELS` (`ArtVessels.tsx:150-168`), `ART_WORK` (`ArtWork.tsx:316`) or `ART_LIFE` (`ArtLife.tsx:278-281`). `ART` picks it up by itself.
3. Only if needed: a row in `LAY`, `FOOT`, `GRIP_DIR` or `NUDGE`.
4. Run `npx tsx tools/qa_props.ts` (`--card <id>`, `--list`, `--place <place> --seed <n>`). It loops over every card and every drawing.
5. Look at it on the sheet: `PropKitSheet`, `mode` `kit` (its page), `held` and `room`.

What `tools/qa_props.ts` asks of a new card:

- Lines 28-37: the id is unique, card and drawing both exist, `ref` over 2 letters, `basis` over 8, 2 parts or more, 1 trap or more, `mat` and `where` over 3 letters, `held.how` over 8, size over 0 and under 400 cm.
- Lines 39-40, ids that must never exist: quill, candle, chair, fork, book, codex, stirrup, windowGlass, scutum, loricaSegmentata, starOfDavid. `crown` is allowed.
- Lines 43-49: a size range from research. Optional; add one for the new id.
- Lines 70-75: the drawing renders with `{t:0}`, `{t:1.37, lit, seed:5}` and `{held}`, with no NaN or undefined, and has 2 or more path / ellipse / circle / rect.
- Lines 79-109, the hand: `none` must give null; `one` and `shaft` need `grip` and `at`; a shaft is 36 thick at most; small one-hand and palm things are held at |x| 150 or more; elbow and reach limits.
- Line 145: only lamp, lampstandVillage, lampstandBronze, lantern, torch and menorah may be `lit` in a scatter. A new fire piece needs its id there before a recipe may use it.

**Golden trap (worked out).** `PropKitSheet` frame 30 (mode `kit`, page 0) is a golden frame, and `PropKitSheet.tsx:78` prints "Page 1 of N" on it. Today there are 71 cards on 6 pages. Page 0 holds the large cards from `storageJar` to `plough`. I repeated the packing rule (33-59) in a small script:

- One new crown card (any late group, large or small) or one large card in group `home` keeps page 0 the same and keeps N = 6.
- A large card in groups vessels, containers or food can move page 0.
- Enough new cards to make a 7th page change "of 6" to "of 7", and golden then reports FAIL on that sheet with no fault in a video.
- So: count pages after each batch. If N must grow, say it, and re-make only that frame with `--make --only PropKitSheet`.

## 2. Hero sets (three.js, metres)
### 2a. The list and how a set is registered
`src/engine/sets/index.ts:12`: `HERO_SETS = {nazarethHouse, bethlehemCave, upperRoom, galileeShore, synagogue, cityStreet, templeCourts, golgotha, gardenTomb}` (`satisfies Record<string, HeroSetDef>`). Line 13 `HeroSetId`, line 14 `heroSet(id)` (throws on an unknown id). Files in `src/engine/sets/places/`: Nazareth, Bethlehem, UpperRoom, Galilee, Synagogue, Street, Temple, Golgotha (golgotha and gardenTomb).

A new place: write `places/<Name>.tsx` exporting a `HeroSetDef`, import it in `index.ts`, add one key. The sheet and `tools/qa_sets.ts` then find it. A test place can stay unregistered: `STAGE5_HALL` in `src/sheets/stage5/Stage5Hall.tsx:102` is passed straight to `HeroSetShot`.

### 2b. The types (`src/engine/sets/HeroSet.tsx`)
```ts
export type SetProps = {t: number; hour: PaintedPresetName; angle?: string; opts?: Record<string, string | number>};   // line 52
export type HeroSetDef = {                                                                                               // 53-85
  id: string; name: string; scenes: string[]; interior: boolean;
  hours: PaintedPresetName[]; hour: PaintedPresetName;
  over?: Partial<Record<PaintedPresetName, Partial<PaintedPreset>>>;
  Set: React.FC<SetProps>;
  Front?: React.FC<SetProps>;                 // drawn IN FRONT of the people
  angles: SetAngle[];
  spots: Record<string, V3>;
  bounds: {x: [number, number]; z: [number, number]};
  place: PlaceKind; palette: string;
  options?: Record<string, string>;           // a GLOBAL switch, see 2c
  lamps?: (hour: PaintedPresetName, angle: string) => RoomFlame[];
  room?: {box: RoomBox; open?: RoomOpening[]; skip?: string[]; amount?: number; floor?: number; warmth?: number};
  facts: SetFact[]; traps: string[]; choices: string[];
};
```
`SetAngle` (28-51): `id, name, size, angle, why, cam, to?, moveSec?, subject, second?, fg?, hours?, elsewhere?, over?, origin?, far?, extent?`.

`HeroSetShot` (123-157):
```ts
{def: HeroSetDef; angle: string | number; hour?: PaintedPresetName; t: number; t0?: number;
 characters?: Char3[] | ((cam: Cam3, a: SetAngle) => Char3[]); camera?: Cam3; setBlur?: number;
 opts?: Record<string, string | number>; shapeShadows?; air?; roomShade?: RoomShadeProp; children?}
```
Lines 149-150: `opts` goes to both `def.Set` and `def.Front`. `Front` is drawn only when `def.Front && a.fg`. Other exports: `angleOf` 92, `angleCam` 98, `hourFor` 104, `presetFor` 110, `roomShadeAmount` 116, `setLampPlans` 117, `checkHeroSet` 176.

### 2c. Adding an option: two roads, take the first
1. **Per shot: `opts`.** The set reads it, and nothing happens when it is absent. Model lines:
   - `places/Golgotha.tsx:73` `const sealed = opts?.stone === 'open' ? false : opts?.stone === 'shut' ? true : hour === 'golden' || hour === 'night';`
   - `Stage5Hall.tsx:39` `const clearFar = !!opts?.clearFar;` then `{!clearFar && <Vessel ... />}` (66, 68).
   - Values are strings or numbers, not booleans (`clearFar: 1`).
2. **Global: `def.options`.** A mutable object read by the set (`Synagogue.tsx:17`: `SYNAGOGUE.options?.stone === 'limestone'`). It changes every shot in the bundle, other sheets too. Do not use it for a new thing.

Today only the garden tomb (`Garden`, Golgotha.tsx:71-75: `stone`, `glow`) reads `opts` among the nine registered sets. In the others the prop arrives but the component does not take it (example `Synagogue.tsx:53` `({t: _t, hour})`): add `opts` to that line first. `Front` needs the same option if the piece is drawn there too.

`checkHeroSet` (176-233) wants: 5 or more angles, 3 or more sizes, 2 or more heights, 6 facts, 3 traps, 1 scene, spots inside `bounds`, camera at y 0.12 or higher, fov 12 to 75, the subject in the frame. Tool: `npx tsx tools/qa_sets.ts [--shade]`. Sheet: `HeroSetSheet`; `tools/render_set_sheet.sh` renders the angles of one set.

### 2d. Synagogue: two floors at one height
`src/engine/sets/places/Synagogue.tsx`, with `SYN` x 6, z 7.5 (line 16):
```tsx
59  <Ground x0={-x - 0.4} x1={x + 0.4} z0={-z - 0.4} z1={z + 0.4} color={S.floor} tex="stone" noClouds />
60  <Paving x0={-4.5} x1={4.5} z0={-6} z1={6} y={0} th={0.03} size={[0.95, 0.7]} color={S.floor} tex="stone" seed={3} noClouds />
```
| Piece | Top | Bottom | Size |
|---|---|---|---|
| `Ground` (Kit.tsx:133, a box 0.2 thick, centred at y - 0.1, y default 0) | **y = 0** | -0.2 | 12.8 x 15.8 m |
| `Paving` (Kit.tsx:109, a slab `th` thick below y) | **y = 0** | -0.03 | 9 x 12 m |
| the paving's joint lines | y = 0.012 | | |
| light pools | y 0.03 and 0.04 (71, 86) | | |

- Both tops are at y = 0 over the whole 9 x 12 m. `Kit.tsx:5` states the rule: "keeps stacked faces 2 cm apart (no flicker)".
- **How bad is it? (worked out, not rendered)** The two faces have the same colour, texture, seed and `noClouds`, and the painted texture is placed by world position (`PaintedLight.tsx:256`). So the fight between them may not be visible here. Nicholas flashed because the same mistake was made there with the lane's paving and the ground under it (see the head of `tools/qa_flicker.py`). It becomes visible the moment one of the two gets another colour or texture. Measure with a clip and `qa_flicker.py` before calling it a visible fault.
- The clean pattern: the ground 2 cm lower, `y={-0.02}`, as `Stage5Hall.tsx:44` does.
- Also (worked out): `Ground` ends at z 7.9, the street slab (67) starts at z 8.3. In the open doorway there is 0.4 m with no floor.
- **Who uses the set:** `sets/index.ts:8, 12`, so `HeroSetSheet`, `tools/qa_sets.ts` and any sheet that is given its id. **No finished video.** The golden list has one frame of `HeroSetSheet`, and it draws the default `nazarethHouse`, angle 0. No golden frame names the synagogue. An edit here can only touch sheets.
- `Front` (96-104): the carved stone again for every angle except `bench`, and two columns for angle `columns`.

### 2e. The set pieces: `src/engine/sets/Kit.tsx` (784 lines)
Colours `K` 17-28. Users: Cana (`CanaSets.tsx:13`), Daniel80 (`DanielSets.tsx:8`), Furnace (`FurnaceWorld.tsx:14`), Nicholas (`NicholasWorld.tsx:15`), all places, `PropKitSheet`, `Stage5Hall`. **A changed default here changes finished videos.**

| Piece | Line | Props |
|---|---|---|
| `Wall` | 66 | `{a: [x,z]; b: [x,z]; h; t?=0.45; y0?=0; color?; tex?='stone'; openings?: Opening[]; joints?; seed?; edge?; noClouds?; shadow?=true}` |
| `Paving` | 109 | `{x0; x1; z0; z1; y?=0; th?=0.2; size?=[1.1, 0.8]; color?; tex?; seed?; joints?=true; jointColor?; noClouds?}` |
| `Ground` | 133 | `{x0; x1; z0; z1; y?=0; color?; tex?='mud'; noClouds?}` |
| `Beams` | 139 | `{x0; x1; z0; z1; y; n; r?=0.08; along?='x'; color?; shadow?=true}`: round `InkCylinder`s |
| `FlatRoof` | 151 | `{x0; x1; z0; z1; y; beams?=7; along?; parapet?=0.45; over?=0.12; color?; wall?}` |
| `DoorLeaf` | 165 | `{pos; w; h; rotY?; open?; color?; th?}` |
| `Lathe` | 177 | a turned shape from a `profile` |
| `Vessel` | 209 | `{kind: VesselKind; pos; s?; rotY?; tilt?; color?}`; shapes in `VESSELS` 192-207 |
| `LightPool` | 239 | `{pos; r; color?='#FFB45E'; amt?=0.5; rot?; through?}`: an additive plane, renderOrder 3 |
| `Flame` | 246 | `{pos: V3; t: number; seed?=1; s?=0.045; glow?=1}`; `s` = height in metres |
| `OilLamp` | 266 | `{pos; rotY?; t; lit?=true; seed?; s?=1}`; the body is about 9 cm |
| `LampStand` | 275 | `{pos; h?=1.0; t; lit?=true; seed?; color?}` |
| `Bench`, `Chest` | 298, 324 | `{pos; size; color?; tex?; rotY?}` and like it |
| `Col` | 365 | `{pos; h; r?=h/16; order?: 'plain' \| 'doric' \| 'corinthian'; color?; tex?; drums?=true}` |
| `Colonnade` | 390 | `{a; b; n; h; r?; order?; color?; y0?; beam?=0.5; skip?}` |
| `Card` | 405 | a flat card of one colour |
| `RockSheet` | 421 | living rock |
| `LampNiche` | 571 | `{pos; rotY?; t; lit?=true; seed?; wall?=K.plaster; pool?=1.1}` |
| `LakeWater`, `Boat3D` | 592, 650 | water and a boat |
| `BoxHouse`, `Arcade` | 718, 758 | far houses, a row of arches |
| `SmokeColumn` | 776 | `{pos; t; h?=14; r?=1.2; color?; lean?=3; amt?=0.34}`: 12 sprites that face the camera |

**The flame** (246-263): two stretched spheres, `#FFE9A8` inside and `#FF9A3A` at 0.55 outside, and one glow sprite 16 times its height. Flicker from `flameFlicker(t, seed, 1)`; no `Math.random`. Close up it reads as an egg, because a stretched sphere has no point.

**The lamp niche** (571-580) is not a hole:
```tsx
<mesh position={[0, 0.17, 0.004]}><planeGeometry args={[0.3, 0.34]} /><meshBasicMaterial color={shade(wall, lit ? 0.62 : 0.4)} toneMapped={false} /></mesh>
<mesh position={[0, 0.34, 0.004]}><circleGeometry args={[0.15, 12, 0, Math.PI]} />... same colour
```
- It is a flat arch 4 mm in front of the wall, in an unlit colour that ignores the set's light, a sill box, a lamp 1.5 times its size, and a wall pool.
- Lit, it uses 0.62 of the wall colour, so at night it is brighter than the dark wall round it. From the side it is a pale slab (seen in `out/characters/stage5/stills/Stage5PullOut_200.png`; the readers' words are in `05_CAMERA_REPORT.md`, section 11).
- Users: `places/UpperRoom.tsx`, `src/nicholas/NicholasWorld.tsx`, `Stage5Hall.tsx:56`.
- So a real niche must be a **new component** or a new prop whose absence draws today's picture. `Wall` can already cut a real opening (`openings: [{at, w, h, y, arch, fill}]`, example `Stage5Hall.tsx:48`).

### 2f. The foreground layer and what stands in front of whom
`src/engine/Stylized3DEnvironment.tsx:383-444`:

1. Back `ThreeCanvas` (411-418): camera, light rig, `lights`, `set`, floor shadows (416), shape shadows (417).
2. SVG (420-432): `placed`, sorted farthest first (403). People, `propChar3` things and any `Char3`.
3. Front `ThreeCanvas` (434-441), only when `foreground` is given: transparent, `bg={null} shadows={false}`.

There is no depth test between a canvas and the SVG. So:

- A piece in `Set` is **always behind** every person, even when it is nearer to the camera.
- A piece in `Front` is **always in front of** every person.
- A piece that must be behind one person and in front of another has to be a 2D `Char3` (`propChar3`, or your own `render`).
- A person seen through a door or window: `<SeenThrough id cam hole axis? ends?>` and `checkSeenThrough` (`src/engine/sets/SeenThrough.tsx:119, 140`).
- Model for a piece that changes sides: `Stage5Hall.tsx:99` draws the columns in `Front` only for angle `court`; for that angle `Set` leaves them out.

`Char3` (291-314): `{id; pos: V3; height?; render: (p: {x; y; scale}) => ReactNode; noShadow?; keyDir?; shadowPose?; shadowHead?; shadowHeight?; noAir?}`.

## 3. Light
### 3a. The plan and the figure
- `src/engine/light/LightPlan.ts`: `LightKind` 30 (`sun, lowSun, overcast, dusk, moon, lamp, candle, torch, fire, window`), `LIGHT_TYPES` 63-84, `LightSpec` 91-104, `LightPlan` 106-120, `flameFlick` 123, `lightPlan(spec: LightSpec): LightPlan` 126, `figureLight` 203, `levelFilter` 258.
```ts
export type LightSpec = {view?: LightView; when?: When & {moonPhase?: number}; weather?: 'clear' | 'overcast' | 'storm' | 'dust';
  from?: {az: number; height: number; kind?: LightKind}; near?: NearLight; floor?: string; behind?: string; t?: number; seed?: number};
```
- In a 3D set use `src/engine/light/LightPlan3.ts`:
  - `lightPlan3({cam, key?, kind?, lamp?: {kind, at: V3 metres, n?, cd?}, floor?, behind?, t?, seed?})` 27
  - `at3(cam, pos, h = 1.75)` 25; `lampPlans3` 44; `charKey3(plan, pos, cam, key?)` 51 for `Char3.keyDir`
- `src/engine/light/LightKit.tsx:94`:
```ts
Lit: React.FC<{plan: LightPlan; at: FigureAt; close?: boolean; shadow?: boolean; shade?: boolean; dim?: boolean | number; id?: string; edge?: number; children}>
```
- The working line from stage 5 (`CameraStage5.tsx:111`): `<Lit plan={lightPlan3({cam, key: SUN, kind: 'sun'})} at={at3(cam, pos)} shadow={false} dim={0.35}>{body}</Lit>`; with a lamp, line 119.
- `FlamePool` 128 `{plan; id?; strength?}`: a 2D floor pool; tests only. `LampRoom3.tsx:40 lampRoom3` lights the walls and the people from one lamp list.

### 3b. `edge`
`Lit` line 99: `edge ? {...lit.rig, formEdge: edge} : lit.rig`. In `src/engine/CharacterRig.tsx`: `formEdge` 129, default 0 at 157, a blur on the shade at 297, used at 298. It softens the line between light and shade on a body. Off by default. Values in use: 2 (Furnace, `FurnaceArt.tsx:118`) and 3 (Christ in stage 5, `CameraStage5.tsx:116`). It does nothing for the oval under the feet.

### 3c. The pale oval under the feet
There are three contact shadows:

| Where | What | Off with |
|---|---|---|
| `Stylized3DEnvironment.tsx:338-355` `CharacterShadow` | on the 3D floor: a dark patch 0.9 x 0.42 m, opacity 0.8, and a long one at 0.4 | `Char3.noShadow` |
| `CharacterRig.tsx:352-358` | two dark ellipses `#0A0705`, outside the light filter | `shadow={false}` |
| `src/characters/Person.tsx:3686` | a faint ellipse `#1B1208`, opacity 0.18, **inside** the light filter | `life={{groundShadow: false}}` |

**Cause (worked out, and it matches the pixels of one existing still).** On a 3D floor people are drawn with `shadow={false}`. But `CharacterRig.tsx:257` turns the third ellipse off only when the second is on, or with `feetHidden`:
```tsx
...(shadow || feetHidden ? {groundShadow: false} : {}),
```
So the third stays. The light filter then multiplies a see-through ellipse with an opaque shade picture (298) and cuts it to the ellipse's own 18 % (299). The result is a nearly white oval at 18 %. In `Stage5PullOut_200.png` the oval is (78, 79, 91) and the shaded floor beside it (54, 57, 70). It shows most on a dark floor. `05_CAMERA_REPORT.md:237` calls it "discs, not shadows".

**Off per shot, with no shared edit:** `feetHidden` on the `LampRig`, or `life={{groundShadow: false}}`. Used already at `FurnaceShotsB.tsx:37`, `OtsShoulder.tsx:35`, `BackgroundLife.tsx:222`, `StoryStage.tsx:77`. Not checked by a render. Do not change line 257 itself: finished videos on 3D floors would change.

## 4. Physics and effects
### 4a. `src/engine/physics/TrueMotion.ts` (298 lines; pure functions; y down; 400 units = 1 m unless `unitsPerM` is given)
| Export | Line | Signature |
|---|---|---|
| `DROP_MATS`, `DropMat` | 37-46 | metal, clay, stone, wood, sack, cloth, body |
| `physicsTime` | 49 | `(heightUnits: number, fps = 30, unitsPerM = U_PER_M): number` |
| `dropAt` | 78 | `(t0: number, o: DropOpts): DropNow`; opts `{from; floorY; rest?; half?; vx?; vy?; mat?; rot0?; spin?; restAngles?; unitsPerM?}`, gives `{x, y, rot, air, squash, hits, still, hitSpeed}` |
| `tossAt` | 149 | `(t: number, o: {from; to; apex?; unitsPerM?}): TossNow` |
| `heavyAt` | 181 | `(t: number, o: {dist; mass; people?; how?: 'roll' \| 'drag'; radius?; unitsPerM?}): HeavyNow` |
| `bodyMoveAt` | 244 | `(t: number, o: {travel; kind: 'up' \| 'down'; age?; pace?; startled?}): BodyMoveNow` |
| `kneelFramesFor` | 273 | `(age?)` |
| `jetAt` | 286 | `(o: {from; speed; angle; dir?; toY; unitsPerM?}, n = 14, since?: number, w0 = 10): {pts; w; fallT; gone}` |

- The first number of `dropAt` is the time since let go, in seconds. The file's header names `tailAt`; there is no such export.
- `PhysMark` lives in `src/engine/physics/PhysMark.tsx:36`: `{id; kind: 'falls' | 'thrown' | 'pushed' | 'rolls' | 'carried' | 'swings'; at; rot?; floorY?; half?; mass?; radius?; length?; unitsPerM?=400; shown?}`. It draws nothing in a normal render.
- Worked examples: `src/sheets/stage3/PhysicsClip.tsx`: crown 48-75, bag 90 on, pour 186-222. Pour rule there (208-213): the head of the stream falls first; after the stop its tail leaves the lip.

### 4b. The other physics
- `Bake.ts`: `bakeAt(b: Bake, id: string, t: number): BodyAt` 111, gives `{x, y, a, vx, vy, w, live, rest}`. Baked files in `src/engine/physics/baked`; scenes jarDrop, tableFlip, stoneRoll (`scenes.ts:156`). Art in `PhysArt.tsx`: `JarWhole` 53, `JarSherds` 65, `CoinArt` 152, `CupArt` 164, `StoneArt` 230.
- `Float.ts:29`: `floatAt(o: {t; boat: FloatBoat; wind: number; seed?; X?; loads?}): FloatNow`, in metres and degrees. A different `floatAt` is in `src/stickman/engine/Sea.tsx:28`: not ours.
- `Fluids.tsx` (SVG, rig units): `pourStream(src: PourSrc, t: number, o: PourOpts): Stream` 52, `PourStreamArt {stream; t}` 91, `basinFill` 110, `basinSurface` 120, `BasinWater {b; fill; t; hitAt; uid?; stopAt?}` 129, `BasinArt {b; part: 'back' | 'front'; floorY?}` 178. The colour is fixed: `WATER` 89 is blue. Wine or oil needs a new optional prop.

### 4c. Every flame, fire, smoke, pour and splash
A search for `Math.random(` in `src/` finds **comments only**. No component below calls it.

Shared pieces:

| Where | Props | Users |
|---|---|---|
| `src/engine/sets/Kit.tsx:246 Flame`, `:776 SmokeColumn` (3D) | see 2e | cana, daniel80, nicholas, furnace (smoke) |
| `src/props/kit/artKit.tsx:95 Flame` (SVG) | `{x; y; s?; t?; seed?; lean?}` | the kit's lamps and torch (daniel80) |
| `src/fx/pro/Elements.tsx:128 Flame` (SVG, px) | `{t; x; y; w?=90; h?=220; tongues?=4; glow?=true; onTwos?=true; palette?: 'fire' \| 'holy'; o?; seed?: string; noBase?; soft?}` | **furnace** |
| `src/fx/pro/Elements.tsx:39 SmokeColumn`, `Particles.tsx:36 EmberField` | props at 17-38 and 20-35 | the test `ProVfxTest` only |
| `src/moral/MoralProps.tsx:30 Flame` | `{x; y; s?; t; seed?; o?; glow?}` | canon, christmas, god2, iota, manger, moral, prayer, sack, santa, war, brand |
| `src/moral/MoralProps.tsx:81 Candlestick` | | same family |
| `src/fx/Weather.tsx:61 Splashes`, `:257 Smoke`, `:277 Embers` | | figtree, a test |
| `src/engine/hands/HeldProps.tsx:62 TorchHead` | `{t?}` | the test `HandJobsTest` (golden) |
| `src/engine/world/BackgroundLife.tsx:479 SmokePlume` | `{x; y; ppm; t; seed?; wind?; color?; strength?; count?}` | tests, `World3D` |
| `src/engine/secondary/ImpactKit.ts:117 waterSplash(o)` | `{seed; tSince; x; surfaceY; size; energy?; g?}`, gives crown, jet, drops, rings | a test |
| `src/engine/light/LightShots.tsx:41 FireArt` | `{x; y; scale; t}`, not exported | a test |

Local to one video (look, never edit):

| Where | What |
|---|---|
| `src/baptism/BaptismOpen.tsx:44 Pour` | water from the hands: each part falls from where the hand was. Good physics; not exported |
| `src/baptism/BaptismShotsB.tsx:74 Streams` | rills running off a wet body; not exported |
| `src/cana/CanaArt.tsx:24 Stream` | exported: `{t; x0; y0; x1; y1; w?=14; redAt?; fall?=0.28; on?=1; seed?}`: water that turns to wine |
| `src/cana/CanaShots.tsx:530` | wine streams |
| `src/furnace/FurnaceArt.tsx:71 mouthFire`, `FurnaceShotsB.tsx:218 Embers` | see 4d |
| `src/goliath/v3/BrookV3.tsx:285 Splash` | `{p; t; at}`, 0.4 s |
| `src/joseph/JosephInserts.tsx:89`, `:419` | torch soldier, altar smoke |
| `src/hell/HellProps.tsx:32 FireWall`, `:369 OneFlame`, `:597 BottomFire` | exported; a wall of fire, one tall flame |
| `src/unforgivable/UnforgivableSets.tsx:76 CharcoalFire` | `{x; y; pxm; t; fish?}`: the only charcoal fire |
| `src/war/WarScenes.tsx:63 TorchHeld` | `{t; seed?}` |
| `src/sack/SackSets.tsx:198 SmokeColumn`, `SackScenes.tsx:52, 63, 798` | smoke, embers, a candle stand |
| `src/figtree/FigScenes2.tsx:96, 101` | fire light, smoke |
| `src/jonah/JonahProps.tsx:199 Candle`, `src/god/GodProps.tsx:92 CandleStand`, `src/god2/God2Scenes.tsx:93 HeldCandle` | candles |
| `src/prayer/PrayerProps.tsx:304`, `src/brand/BrandProps.tsx:11 HeroFlame`, `src/trinity/TrinityScenes.tsx:351 Steam` | a lamp flame, the brand flame, steam |
| `src/ark/ArkProps.tsx:215 Streams`, `src/props/Scenery.tsx:117 RainSplashes` | water, rain (ark, jonah) |

`src/jobs/engine/WorkProps.tsx:96 SteamJet` and `src/stickman/bats/BaseSet.tsx:299, 316` belong to other channels: do not borrow their look.

### 4d. Furnace's fire: the best model for a big fire
`src/furnace/FurnaceArt.tsx:66-102`:
```ts
export type FireOpts = {heat?: number; burst?: number; white?: number; o?: number; noLick?: boolean; id?: string; frontK?: number; glowK?: number};
export const mouthFire = (cam: Cam3, t: number, o: FireOpts = {}): Char3[]
```
- It returns **three `Char3` layers** at z -2.4, -0.14 and 0.04, each `noShadow: true`. Because they are `Char3`s, people sort between them: someone can stand in the fire. That is the pattern for a fire with people round it.
- Each layer is several `Flame`s from `src/fx/pro/Elements.tsx` with their own `t` offset and `seed`, `glow={false}`, clipped by the furnace mouth.
- The glow is one radial gradient ellipse with `mixBlendMode: 'screen'` (97). Several small flames are used because "a huge flame is drawn soft" (98).

## 5. How a stage test comp is built, registered and rendered
### 5a. The build (model: `src/sheets/stage5/`)
- `Stage5Hall.tsx` (136): the set definition and the wall boxes for the camera check.
- `CameraStage5.tsx` (208): the cast (39-42) with `castRig2027(castPerson({era, people, sex, age, role, seed}))`, the light helpers (111-119), `build()` with one record a clip (131-185), exports `STAGE5_CLIPS` 186 and `stage5Frames` 187, the component 191-208.
- The core (192-200): `cam = C.recipe.camAt(t)`; people are `Char3`s whose `render` is `() => <LampstandStyle people="2027">{p.draw(t, cam)}</LampstandStyle>`; then `<HeroSetShot def={STAGE5_HALL} angle={C.angle} hour={C.hour} t={t} camera={cam} characters={chars} shapeShadows={...} opts={C.opts} />`.
- `label` defaults to false so the clips stay clean.
- `qa_stage5.ts`: numbers only, `npx tsx src/sheets/stage5/qa_stage5.ts [--say]`.

### 5b. The lines in `src/Root.tsx`
Imports: 129 (stage 1), 130-131 (stage 2), 132-133 (stage 3), 134 (stage 4), 135 (stage 5). Compositions:

| Stage | Line | id and default props |
|---|---|---|
| 1 | 370 | `LookStage1Sheet`, 30 f, `{page: 0, sil: false, blind: false, swap: 0}` |
| 2 | 372 | `LifeStage2Walk`, 150 f, `{view: 'side', who: 'man', label: true}` |
| 2 | 373 | `LifeStage2Back`, 60 f, `{now: true}` |
| 2 | 386 | `LifeStage2Clip`, 210 f, `{shot: 1, side: 'both', label: true}` |
| 3 | 374-375 | `PhysicsClip`, `{shot: 'crown', side: 'both', label: true}`, length from `PHYS_FRAMES[props.shot]` by `calculateMetadata` |
| 3 | 376 | `MouthShapeSheet`, 1 f, `{who: 'steward'}` |
| 3 | 377-378 | `MouthClip`, `{line: 'steward', side: 'both', label: true}`, length from `mouthClipFrames` |
| 4 | 380 | `PicturesStage4`, `STAGE4_IDS.length` f, `{shot: 'seq'}` |
| 5 | 382-385 | ten ids from one list |

Stage 5 word for word (list shortened):
```tsx
{([['Stage5FollowBehind', 'follow_behind'], ..., ['Stage5WayBeside', 'way_beside']] as [string, Stage5Clip][]).map(([id, clip]) => (
  <Composition key={id} id={id} component={CameraStage5} durationInFrames={stage5Frames(clip)} fps={30} width={W} height={H} defaultProps={{clip, label: false}} />
))}
```
Add stage 6 the same way, after line 385, with a comment "Used by no video". `HeroSetSheet` is at 400, `PropKitSheet` at 401.

### 5c. The commands (from the repo root, Git Bash)
One still, as written in the files' own headers (`PicturesStage4.tsx:8`, `PropKitSheet.tsx:7`, `HeroSetSheet.tsx:3`):
```bash
npx remotion still PicturesStage4 out.png --props='{"shot":"L4A"}' --gl=angle
npx remotion still Stage5PullOut out/characters/stage6/x.png --frame=200 --gl=angle
```
One clip:
```bash
npx remotion render Stage5PullOut out/characters/stage6/clips/pull_out.mp4 --gl=angle
```
Several stills with one bundle (much faster; `GL` is an environment word here, not a flag):
```bash
GL=angle node tools/stills_multi.mjs <outDir> <scale> Stage5PullOut:110,200 "PropKitSheet:30:{\"mode\":\"held\",\"page\":1}"
GL=angle node tools/stills.mjs <Comp> <outDir> 10,80,200 0.5 '{"clip":"pull_out"}'
```
- The stage 5 state and report files do not write down the exact render line they used. The clip line above follows the CLI and the project rule (`--gl=angle` on this PC). `package.json` has only `studio`, `render` (Episode1) and `still`.
- `remotion.config.ts` sets jpeg frames at quality 95 and overwrite on.
- `tools/render_qa.sh <Comp> <out.mp4> [args]` passes its arguments on, so add `--gl=angle` yourself. Its last line calls `python3`, which is a dead stub on this PC: run `python tools/qa_all.py <mp4> --comp <Comp>` by hand.
- One render at a time. The stage 6 lead uses the lock `out/.render_lock`.

## 6. Golden: `tools/qa_golden.mjs` and `qa/golden/manifest.json`
- `GL=angle node tools/qa_golden.mjs` renders again at half size (`SCALE = 0.5`) and compares with the stored set. Flags: `--only A,B`, `--quick` (all sheets and one frame a video), `--make`, `--make --add <Comp>`.
- The manifest is `{scale, frames: {"<Comp>-<frame>": md5}}`: **103 frames from 61 comps** (22 videos, 39 sheets). The pictures are in `out/qa/golden` (not in git).
- Videos, three frames each at 0.12, 0.45 and 0.8 of the length: ArkCode, JonahCode, FigVideo (only 1 frame stored), PrayerVideo, WarVideo, TrinityVideo, MomentVideo, JosephVideoV3, ForgiveVideo, UnforgivableVideo, HellVideo, WmVideo, XmVideo, SantaVideo, GoliathVideo, GoliathVideoV3, GoliathVideoV4, DanielVideo, FurnaceVideo, NicholasVideo, CanaVideo, BaptismVideo.
- Sheets, one frame each: PoseSheet 0, CharacterSheet 0, FathersSheet 0, BeardLayerTest 0, EyeTurnTest 30, RigUpgradeTest 30, HandMasteryTest 30, ArmRealismTest 30, FaceUpgradeTest 30, FaceHairTest 0, HandDefinitionTest 0, LampstandSwitchTest 30, ArmSolverTest 30, SpineBendTest 30, TurnaroundTest 30, FaceConversationTest 140, HandJobsTest 30, ClothTest 100, ProportionTest 20, TouchTest 60, StoryPoseSheet 60, HeroMomentTest 192, CastSheet 20, DesignBible 20, LocomotionTest 150, PhysicsTest 20, AnimalSheet 20, AnimalWalkTest 40, **HeroSetSheet 60, PropKitSheet 30**, NatureTest 30, LandscapeStills 40, LightTest 30, CrowdTest 30, SixShotTest 470, Animatic 90, WordsKitSheet 96, WordsMuteTest 400, SpectacleTest 81.
- **Time:** the last logged run took 11.2 minutes: `103 identical (2 within rounding noise), 0 changed, 2 skipped` (`02_LIFE_REPORT.md:206`). The two skipped are FigVideo 722 and 1283: their background pictures are not on this PC (`01_verify.md:104`).
- **"Changed" (FAIL)** (83-98): the md5 differs AND the picture differs by more than noise. Noise = the biggest difference is 2/255 or less, or 12 pixels at most, none over 12/255. A real change prints how many pixels and writes `out/qa/golden_new/<key>_diff.png` (old, new, difference x8). Exit code 1.
- `SKIP` (75, 82) and `NEW` (86) are not failures: read the skipped number too.
- `--make` overwrites the stored hash. Never use it to get rid of a FAIL on a video.
- **What it does not see:** three frames a video, half size. A set piece that shows only in other shots can change unseen. For a shared edit to `Kit.tsx` or `PropKit.tsx`, also compare stills of the shots that use the piece.

## 7. Frame, flicker and probe tools
### 7a. `python tools/qa_frames.py <mp4> [--fps 2]`
Works at 270 x 480. Leaves out the caption band (60 to 75 % down) and the top 4 %. Exit 1 on any FAIL. The header shows `--sheet`; the parser (72-75) does not have it, so it stops with an error.

| Check | FAIL | WARN |
|---|---|---|
| WASHOUT, share of light over 0.92 | over 30 % | over 15 % |
| MURKY, light range p5 to p95 | under 0.22 | under 0.33 |
| DULL | | range under 0.5, and light over 0.70 in under 2 %, and detail under 0.013 |
| SOFT (when not DULL) | | detail under 0.0100 |
| NOFOCUS | | colour focus under 0.12 and range under 0.4 |
| DARKVOID, share under 0.06 | | over 60 % |

### 7b. `python tools/qa_flicker.py <mp4> [--level 3.0] [--area 0.06] [--allow "12.3-12.8"] [--sheet out.jpg] [--self-test]`
| Step | Rule |
|---|---|
| Blocks | 18 x 32 a frame, brightness only |
| A cut | mean block change over 18 that does not come back; shots of 3 frames or more |
| A flash | a block jumps over `--level` (of 255) from BOTH neighbours, and the neighbours agree within half of that |
| A frame counts | when 6 % of the picture or more flashes together |
| Verdict a shot | 3 or more such frames = FAIL, 1 or 2 = WARN; exit 1 on FAIL |

It does not see a flash of colour at equal brightness. A slow crawl of two fighting surfaces over many frames can pass too (worked out). A flame's glow that covers more than 6 % and jumps for one frame can be reported.

### 7c. `tools/probe_scene.mjs`
```bash
GL=angle node tools/probe_scene.mjs <Comp> [--every 3] [--from 0] [--to N] [--out out/qa/<Comp>_probe.json] [--props '{"page":1}'] [--scale 0.12] [--conc 3] [--entry src/index.ts]
```
It renders with `REMOTION_RIG_PROBE=1` and keeps only numbers. The file:
```jsonc
{"comp": "Stage5DoorEnter", "fps": 30, "width": 1080, "height": 1920, "every": 1, "from": 0, "to": 194, "viewport": [vw, vh],
 "frames": {"0": [ {"rid": "r4", "part": "head", "op": 1, "info": {...}, "scr": {"c": [589.9, 819.7], ...}, "local": {...}, "cover": {...}}, ... ]},
 "cams":   {"0": [ {"cam": {"pos": [..], "target": [..], "fov": 50}, "chars": [{"id": "mother", "pos": [0.2, 0, -3.65], "h": 1.75}]} ]},
 "texts":  {"0": {"vw": .., "items": [..]}}}
```
- `part`: `rig, head, handl, handr, contact, cell, feet, unseen, thing` (`src/engine/qa/RigProbe.tsx:143`). `thing` is a `PhysMark`.
- `scr` = points on the screen, in the pixels of `viewport`. `local` = rig units.
- `cover` on a head: of 21 points on the face, how many show face, ownArm, ownProp, other, text, scenery, and `by` (what covers it).
- `cams` comes from `CamProbe.tsx`: every `Stylized3DEnvironment`, each frame. A `Char3` made for a prop or a fire layer is listed in `chars` too.
- **The probe does not know set pieces or kit props.** A check on them needs its own marks or the numbers from the data.

## 8. `tools/checklist.py`
### 8a. The shape of a step
A tuple of eight in `STEPS` (32-181), read at 313 as `(st, n, name, skill, tool, evs, req, note)`: stage, number, name, skills to load, command, list of evidence, required, what to remember. Example (160):
```python
('qa', 'E6', 'After a change to a shared rig file', 'frame-critic', 'GL=angle node tools/qa_golden.mjs', ['look'], False, 'must print PASS: finished videos never change'),
```
- Evidence kinds (22-25, code in `check` 188-268): `file:<glob>`, `any:<glob>|<glob>`, `grep:<glob>::<regex>`, `row:<file>::<regex>`, `look`, and gates that run a tool: `story:`, `fresh:`, `asks:`, `pick:`, `camplan:`. `{v}` = the video, `{c}` = the comp.
- `req` is `True`, `False`, or an **evidence string**: the step is required only where that evidence is found.

### 8b. How the new steps were added
The four words at 28-31:
```python
PEOPLE_2027 = 'grep:src/{v}/**/*.tsx::people="2027"'
MOUTH_TRACK = 'grep:src/{v}/**/*.tsx::\\bsays='
PICTURE_BANK = r'grep:docs/{v}/beats.md::(?m)^[\s*\-]*PIC:\s*\S'
CAMERA_PLAN = 'file:docs/{v}/camera_plan.json'
```
| Step | Line | Required | Evidence |
|---|---|---|---|
| B2P picture options | 65 | `PICTURE_BANK` | `pick:{v}` |
| B3W camera plan | 69 | `CAMERA_PLAN` | `camplan:{v}` |
| D3M mouth track | 113 | `False` | `file:src/data/{v}_phones.json` and a grep for `says=` |
| D3P true motion | 117 | `False` | a grep for `PhysMark` or `dropAt(` and its family |
| E2M mouth check | 136 | `MOUTH_TRACK` | `file:out/qa/mouth/{v}_mouth.json` |
| E2X motion check | 140 | `PEOPLE_2027` | `file:out/qa/motion/{v}_motion.json` |
| E2C camera check | 144 | `CAMERA_PLAN` | `file:out/qa/camera/{v}_camera.json` |

One in full (D3P, 117-120), the closest model for a "where used" step:
```python
('build', 'D3P', 'Things that fall, fly, roll, pour or are pushed: from TrueMotion, and marked', 'animation-physics, motion-lab',
 'dropAt / tossAt / heavyAt / bodyMoveAt / jetAt (src/engine/physics/TrueMotion.ts) + <PhysMark id kind at floorY /> on each thing',
 ['grep:src/{v}/**/*.tsx::PhysMark|dropAt\\(|tossAt\\(|heavyAt\\(|bodyMoveAt\\(|jetAt\\('], False,
 'the time of a fall comes from its height, never typed; a heavy thing strains first and never stops dead; a person leans before rising; a thing without a PhysMark is invisible to the motion check; DONE here means one of the names is in the scene code, not that every thing uses it'),
```
### 8c. How a finished video shows "not used"
Lines 317-325. A string `req` is turned into true or false by looking for its evidence. All evidence found = `DONE`. Else: `state = 'MISSING' if req else 'not used'`. "Not used" is not counted as missing, is never NEXT, and does not fail `--strict`.

- For stage 6: add one word such as `WORLD_PLAN = 'file:docs/{v}/<new file>.json'` and give it as `req` to the plan step and the check step. Finished videos do not have the file, so they show "not used".
- The word must not match old code. A grep for a kit name would match cana and daniel80.
- `write_md` (271-290) writes `docs/BUILD_CHECKLIST.md`. A `req` string that is not `PEOPLE_2027` prints *(where used)* (282). A new evidence kind needs its words at 281. Run `python tools/checklist.py --write-md` after the edit.

## 9. Safe and unsafe edits, in one table
| Edit | Finished videos | Golden |
|---|---|---|
| New card and new drawing | untouched | `PropKitSheet` page 0 may move or its page count may change (1h) |
| New exported component in `Kit.tsx` or `artKit.tsx` | untouched | untouched |
| New optional prop, absent = same output | untouched when the old path is not rewritten | run it |
| New `opts` key in a registered set | untouched (none uses `HeroSetShot`) | `HeroSetSheet`, `SixShotTest`, `SpectacleTest` and `CrowdTest` draw sets with their defaults |
| Changing `Kit.tsx` `Flame`, `OilLamp`, `LampNiche`, `Col`, `Wall` defaults | **changes** cana, daniel80, nicholas or furnace | FAIL, or unseen between the three frames |
| Changing the cup, jug, stone jar, table, torch or spear drawing, or `NUDGE.cup` | **changes** cana or daniel80 | the same |
| Changing `CharacterRig.tsx:257` or `Person.tsx:3686` | **changes** every video on a 3D floor | FAIL |
| `feetHidden` or `groundShadow: false` in a new shot | untouched | untouched |
| Lowering the synagogue's `Ground` by 2 cm | untouched (no user) | not watched |

## 10. Not checked
- Nothing was rendered. The cause of the pale oval and the visibility of the synagogue's double floor are worked out from the code (the oval also from the pixels of one existing still).
- `qa_props.ts`, `qa_sets.ts` and golden were not run. The paging result in 1h comes from a copy of the packing rule, not from the sheet itself.
- The table in section 0 is from import lines. A video may import a kit and use one small piece of it.
