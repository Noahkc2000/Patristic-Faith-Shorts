# Pro VFX — scene recipes (Christian channel)

Each recipe = cause → layers in draw order. `t = frame / fps`. Values are starting points; check at full size.

**Lamp-lit room / manger at night** — set → `LightPool` (warm, `o` 0.35–0.5, flicker) under the lamp → characters with
CharacterRig `light={{color:'#FFB25A', angle}}` facing the lamp → small `LampFlame` (new videos; older: `Flame` w 18–26, h 40–60) at the lamp NOZZLE →
`GraceMotes` only if it is a holy moment (manger) → `BokehField` near edges → wrap the shot in `Halation threshold 0.7`.

**Brazier / Peter's denial fire** — `HeatHaze` just above the bowl → `LightPool` → people with fire `light` from the
brazier side + `LightWrapG from=<brazier angle>` → `Flame` (w 150, h 300, tongues 5) → bowl drawn OVER the flame base →
`EmberField` (14, narrow x-range) → `Halation`. Night: `GradeArc` key `night`.

**Burning bush** — bush → `Flame palette="holy" onTwos` → `GraceMotes` → no embers, no smoke near it (not consumed) →
`GodRays` from high above, `DivineBloom` off (the bush is the light). Grade `dawnGold` or none.

**Star of Bethlehem / theophany from the sky** — `TimeSky night` → star as a small bright core → `GodRays` from the star
downward (spread 20–30, opacity 0.25) → `GraceMotes` where the beam lands → `Halation` (threshold 0.65).

**Resurrection dawn** — tomb hillside → `GodRays` from behind the tomb door → Christ with `DivineBloom` (behind the whole
figure, chest height) + `LightWrapG holy from=<sun side>` → `DepthHaze` dawn colour → `GradeArc` [[0,'night'],[T,'dawnGold']]
→ `LightLeakCut palette="holy"` INTO this shot (once).

**Scripture card** — dark wood/parchment → `ScrollUnroll` k 0→1 over ~0.8 s → verse text → `SheenText` reference in gold
→ optional `SpeedLines` push (k ≤ 0.8) on the key word → captions hidden while the card shows.

**Hell / judgment fire** — black ground first → dull `Flame` rows inside the darkness (palette fire, lower opacity) →
`EmberField` + `SmokeColumn` (dark shade) → `HeatHaze` over the fire band → demons as crisp rim-lit silhouettes (Hell v3.4)
→ draw the fire AFTER any vignette wrap (Hell v2). Never gore.

**Heavy impact (stone sealing a tomb, gate falling)** — `SmearEcho` on the falling thing → on contact frame: `Shake` hits
[{at, trauma 0.8}] preset heavy + `Shockwave` + `ImpactFlash` 2–3 frames + `ChromaticPulse` px 4 → dust burst
(PhysicsEngine `impactBurst`) → no sub-bass sound. Max 2 per video; never on a holy figure.

**Establishing exterior** — `TimeSky` → far `Ridges` → `DepthHaze` → near hills → `DepthHaze` → ground → characters →
`ForegroundFrame` olive/grass with parallax against the camera move → `GodRays` if the sun is low.

## Audit fixes (see AUDIT_2026-12-16.md)
- Christmas: lamps/candles → LightPool + Halation; Sol sunburst → GodRays; Nebo sunset → GodRays + DepthHaze; window
  snow → SnowFall; manger payoff → lamp-lit recipe + GraceMotes.
- Wise Men: star → star recipe; stable → lamp recipe; empty lower frame → ForegroundFrame + LightPool; frankincense →
  SmokeColumn; night desert → DepthHaze night + BokehField.
- Hell: sawtooth fire → Flame + EmberField + HeatHaze; braziers → brazier recipe.
- Unforgivable: day sky → GodRays + DepthHaze; Peter's fire → brazier recipe; healing → GraceMotes + soft DivineBloom.
