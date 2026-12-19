# 10 — Clothing, hair and beards that behave (Ultra T12)

Date: 2026-12-19. Status: BUILT, opt-in, OFF until the owner says yes (it changes how every robe moves).
Test sheet: `ClothTest` (pages 0–3). Numbers check: `npx tsx tools/qa_cloth.ts` (28 checks).

## 1. What was wrong

- The robe was one stiff drawing. The only "cloth" motion was a lean of the whole body picture (`hemLag`) and a small beard
  wobble. In a gust every robe leaned by the same amount, like a board.
- The cloth simulations from the 2026-12-18 upgrade (`src/engine/secondary/ClothStrip.ts`, `HairBeard.ts`) were never wired into
  the characters. Their test sheet showed why: they simulate in SCREEN space with air drag against the still world, so a robe at
  a steady walk trailed 15–20° behind the body for the whole walk. A real robe hangs almost straight at a steady walk; it is
  left behind when the walker starts and swings on past when he stops.

## 2. What was built

| Piece | File | What it does |
|---|---|---|
| Garment solver | `src/engine/secondary/Garments.ts` | Cloth simulated in the BODY'S OWN frame. The body's speeding up, slowing down, turning and kneeling arrive as forces; the air is separate (the shot's wind + the air the walker pushes through). A pull toward the drawn shape keeps the signature look. |
| Skirt | `skirtSim()` | The robe or short tunic below the hips: 4 bands (3 for a short tunic), each edge point simulated. The side the wind pushes against presses on the legs and stops; the free side billows. The hem cannot pass the floor. |
| Strands | `strandSim()` | A two-link (or longer) hanging chain for: the beard (48 units or longer), Christ's forward lock, the hanging ends of a mantle, the free back edge of a mantle or headcloth (a sail that streams out in a gust and hides again), the mouth of a wide sleeve. |
| The drawn robe moves | `src/characters/ClothWarp.tsx` | The finished body drawing is cut into bands and each band follows the simulated points (same method as the body-bend bands). Stripes, fold lines, hem bands and tassels travel with the cloth and stay crisp. |
| Fabrics | `GARMENT_FABRICS` | linen, wool (default), heavyWool, sackcloth, veil. Light cloth moves more and takes longer to settle. |
| Wet cloth | `cloth={{wet: 1}}` | Darker (`wetLook`), heavier, clings, barely lifts in wind. |
| A planned gust | `gustOnly(wind, from, to)` in `WindField.ts` | One gust on a chosen word, still air before and after. |
| The switch | `<LampRig cloth>` | `cloth` = `true`, a fabric name, or options. Listed in `LAMPSTAND_PENDING`. |
| Small figures | automatic | Under about 300 px tall the skirt is one lean (no bands), so crowds stay cheap. |
| Holy figures | automatic with `holy` | Calmer: less drag, more damping, tighter limits. |

## 3. How to use it

```tsx
const path = (t: number): [number, number] => [x0 + v * walked(t), 1700];   // a PURE function of time
<LampRig look={PETER} t={t} x={path(t)[0]} y={1700} scale={0.6} motion={path} wind={WIND} cloth />            // wool
<LampRig look={MARY}  ... cloth="linen" />
<LampRig look={JONAH} ... cloth={{wet: 1}} />                                                                  // soaked
<LampRig look={ELDER} ... yaw={turn.yaw} bodyYaw={turn.bodyYaw} cloth={{track: (tt) => ({yaw: turnAt(KEYS, tt).bodyYaw})}} />
```

Rules:
1. The cloth reads the figure's HISTORY. Give what moves as a function of time: `motion` for travel, the face plan (`fl`/`face`)
   for head moves, `cloth.track` for a turn. A number the scene changes from frame to frame (a changing `x` with no `motion`)
   cannot be read back, and the cloth will not react to it.
2. One wind per shot (`makeWind`), passed to every figure and to the trees and smoke.
3. A hard cut inside one composition: give the new shot its own figure (new `seed`) or `cloth={{t0: cutTime}}`. A jump of more
   than 9 m/s between two frames is treated as a cut and does not fling the cloth.
4. Do not combine with `life.hemLag` / `beardLag`: with `cloth` on they are ignored.

## 4. Proof

- `npx tsx tools/qa_cloth.ts` — ALL PASS, 28 checks. Wool robe, a 0.9 m/s walk: left behind 22 units at the start, trails
  0.7° at a steady walk, swings 16 units past the body at the stop, at rest 1.8 s later. Same gust, hem travel: linen 76,
  wool 47, heavy wool 24, sackcloth 19 units; soaked 9. Hem never below the floor line. Frames asked in any order give the
  same cloth. A jump cut moves the robe 0.0 units. A 20-second shot is simulated in 23 ms.
- Golden frames: PASS, 63 identical, 0 changed (finished videos are untouched). `ClothTest` added to the list.
- Rig audit on pages 0 and 2: 0 FAIL. Finger counter on two frames: PASS. Face checks: ALL PASS.
- Looked at full size: the gust page (four fabrics), walk and stop, a turn, a kneel, the close striped robe: no seam between
  bands, stripes and fold lines in one piece, no hem through the floor.
- Render cost: the 180-frame half-size test pages took 52–88 s each.

## 5. Limits (honest)

- A mantle does not yet SLIDE on the shoulder, and fold lines do not yet appear where the body bends (waits for T06 part 2).
- With the body-bend option (`spine`) on, the skirt falls back to one lean (bands inside bands are not built).
- Turned views (`yaw`): the skirt reacts to the turn, but hair and the veil's back edge are not simulated in the turned drawings.
- Kneeling: the robe pool on the ground is the old drawing; beard, mantle ends and sleeves react.
- Sleeves: only the mouth of a WIDE sleeve droops and lags, and only when the hands come from a mannerism plan or `cloth.track`.
- The walk's step-by-step hem swing is the rig's old term, added on top of the simulation (the feet do not yet push the hem
  unless `cloth.track` gives `feet`).
- Long hair on women and bobbed hair are not simulated (covered heads are the norm for the cast).

## 6. Sources

The physics choices come from the earlier report `docs/research/2026-12-18_UPGRADE/03_SECONDARY_PHYSICS.md` §2 (position-based
dynamics, Müller et al. 2007; XPBD, Macklin et al. 2016; wind gust factors; follow-through and overlapping action from the
twelve principles). The fabric numbers are picture choices tuned on the test sheet, not laboratory measurements.
