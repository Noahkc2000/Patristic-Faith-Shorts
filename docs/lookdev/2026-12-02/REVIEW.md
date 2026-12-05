# Lookdev benchmark — 2026-12-02 (Blender 5.2.5 LTS, Cycles)

Scene: Gospel book, prosphora, beeswax candle, lampada, grapes and olives (+ olive sprig), prayer rope on an old wooden
table by a deep round-arched window at dusk, in a whitewashed monastery cell. Built by `blender/scripts/lookdev_benchmark.py`
(saved as `blender/library/sets/lookdev_benchmark.blend`; each prop in `blender/library/props/<category>/`).

Shots (9:16, 2160x3840, 16-bit PNG, Cycles 40 samples + adaptive 0.02 + OpenImageDenoise albedo/normal, AgX):
| shot | lens | f-stop | focus | render time (cloud CPU, 2 cores) |
|---|---|---|---|---|
| close (insert) | 85 mm | f/5.6 | prosphora seal | 49 min |
| medium | 45 mm | f/5.6 | Gospel cross | 38 min |
| wide | 24 mm | f/8 | Gospel cross | ~37 min |

## Rounds
1. **1080x1920 review (round 1):** window lights showed as black panels in the window; recess and sill blown out; flat
   orange wall; olives invisible in a navy bowl; velvet cover read as plastic; bread read as clay; gilt edge dull; landscape
   flat stripes; floor joints black. All fixed.
2. **4K (round 2):** olive sprig hung off the table edge (logic error); wax drips read as dark cracks; a wall shelf went
   through the open shutter; an unparented gilt plate lay on the floor (read as a light patch); black squares where the
   cross bars meet (coincident faces).
3. **Round 3 fixes:** sprig moved fully onto the table (verified in world space); drips use wax without subsurface
   scattering; shelf raised above the shutter; stray plate removed (orphan check added); cross upright raised 0.4 mm.
   Re-rendered ONLY the changed regions of close/medium at 4K (`--border` + `paste_tile.py`, edges checked: no seam) and
   the whole wide (the shelf's shadow reached past a patch border, so a patch would have shown a seam).

## Asset approval checklist (Part 9)
| check | result |
|---|---|
| real scale | ✅ metres; prosphora 12.5 cm and seal 5.8 cm (readability +, Part 1.1) |
| identifiable silhouette | ✅ all six props read at phone size in the medium; wide = establishing only |
| hard edges bevelled | ✅ boards, plate rims, clasps, medallions, table, sill, shelf |
| no faceting | ✅ lathe props 128–512 segments; no facets in 100 % crops |
| clean normals | ✅ (the one artifact — coincident cross faces — fixed in round 3) |
| no texture stretching | ✅ procedural materials in object space (no UV textures except the seal height map) |
| texel density / resolution | ✅ procedural = resolution-independent; seal map 4096 px over 12 cm (≈34 px/mm) |
| roughness + colour variation | ✅ every master material |
| wear and grime | ✅ leather edge wear, AO grime (off on wax), dust on bread/plaster |
| SSS where needed | ✅ bread, grapes, olives, wax body, leaves |
| grounded, contact shadows | ✅ every prop sits on the table; sprig verified inside the edge |
| crisp at 100 % | ✅ seal, leather grain, board bevels, clasp, medallion, flame; ⚠ gilt page edge reads as a smooth cream/gold strip (page lines are finer than a pixel at these distances) |
| readable at phone size | ✅ (see `*_phone390.png`) |
| style consistent | ✅ storybook proportions, warm lamp-lit palette (#E8A54B / #C9A227), dusk palette outside |
| historically / liturgically correct | ✅ three-bar cross with the foot-rest raised on the viewer's left; IC XC / NI KA; two-tier prosphora with the IC XC NI KA seal; beeswax; red lampada; 33-knot black wool komboskini with knotted cross + tassel; Byzantine round arch |

Known limits / next improvements: prayer-rope knots read as round beads beyond close range (a dedicated close-up would show
the weave); the outside landscape is a stylised layered backdrop (fine through a window, not for an exterior shot).

## Owner decision
**2026-12-05: APPROVED** ("yes you have my okay for the 3D lighting test"). This benchmark is the reference look for 3D sets; the church nave is unblocked.
