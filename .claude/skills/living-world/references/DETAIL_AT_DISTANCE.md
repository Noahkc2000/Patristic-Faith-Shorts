# Detail at distance — far things simpler, never blobs (living-world)

Code: `Ground2D.ts` (camera), `FarPerson` (BackgroundLife.tsx), `House2D` / `PeriodTown` / `Olive2D` / `Cypress2D` /
`Stall2D` / `RockTomb2D` (PeriodTown.tsx).

## 1. One camera for everything
`ground2D({horizon, f: 1250, camH: 1.6, camX})` then `toScreen(g, X, Z, Y)`: true size, true height on the ground, true
parallax when `camX` moves. Never place a background person or house "by eye" — the feet must sit on their depth line.
At camH 1.6 the horizon passes through standing people's eyes; a lower camera (≈ 1.0–1.1 m) lets a boat or a street
show between two speakers' bodies.

## 2. Levels of detail
| Size on screen | People | Buildings (front width) |
|---|---|---|
| big | full storybook rig (face, hands, mannerisms) — above ≈ 130 px tall | ≥ 140 px: everything (stones, beam ends, shutters, stair treads, jars, laundry) |
| medium | `FarPerson`: true proportions (head 1/7.3 of height), head covering, beard, mantle, belt, carried thing, walking legs and arms | 50–140 px: door + lintel, windows + shutters, beam ends, parapet, stair |
| small | `FarPerson` still: silhouette + 4–6 accents | 18–50 px: door, one window, parapet line |
| tiny | a figure still has a head, body and legs | < 18 px: lit/shaded box + a door accent |
Never a blob: a far person is still recognisably a person in the right clothes; a far house still has a flat roof with
a parapet and a dark door.

## 3. Aerial perspective
`hazeAt(Z)` (near 8–10 m → far 220–260 m, max 0.78–0.8): colours mix toward the sky haze; contrast drops; ink lines
thin (stroke width scales with px-per-metre, min ≈ 0.5 px). The focal area keeps the most detail and contrast.

## 4. 1st-century buildings (object card, src/lore/02)
- Flat roofs (beams + brushwood + rolled clay) with a parapet 0.5–1 m (Deut 22:8); beam ends under the roof line.
- Small high windows with wooden shutters, no glass; low doors (≈ 0.8 × 1.6 m) with a stone lintel.
- Outside stairs to the roof; some upper rooms; roofs used for drying, jars, laundry, sleeping.
- Judea: cream limestone, regular courses. Capernaum: charcoal basalt, rough blocks. Jordan valley: plastered mud brick.
- Towns climb hills in terraces with dry-stone retaining walls.
- Banned: pitched tile roofs on Jewish houses, glass windows, chimneys, domes, Western half-timbering.

## 5. Plants and rock
- Olive: short split grey trunk, an OPEN silver-green crown on the branch ends with sky between masses (`Olive2D`).
- Cypress: a narrow dark flame (`Cypress2D`). Spring: red anemones (Passover season).
- Tombs: cut INTO an irregular limestone outcrop (strata, joints, boulders on top, darker damp foot), a recessed facade,
  a LOW door (≈ 0.9 × 1.05 m), the rolling stone thick (≈ 0.35 m) and in its channel (`RockTomb2D`). Never a built wall.
