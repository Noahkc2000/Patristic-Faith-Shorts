---
name: illustrated-maps
description: Make every map insert on BOTH channels look like a real illustrated map people want to look at — true coastlines and places from latitude/longitude, relief, rivers, deserts and fields, city pictures, ships, a compass and a title cartouche, and a route that draws on with a traveller riding its head — while staying honest (no invented roads, towns or distances). Load it whenever a script mentions a journey, a place far away, "fled to", "went to", a map, a route, a region, or when the owner says a map looks empty, plain or "not like a real map".
---

Start with the one-page World Card: .claude/skills/scene-detail/references/WORLD_CARD.md (place, hour, light, camera, things: what to decide, in what order, with which tool).

## WHAT TO DO (ten lines)
1. Decide what the map must say in one line, and which spoken word the destination lands on.
2. Look up the real coordinates and draw every coast and river with `projector` and `smoothD` (section 1).
3. Label only what is true, needed and of the period. No modern borders or cities.
4. Build the layers from back to front with `src/engine/IllustratedMap.tsx` (section 2). Copy Joseph `S9` as the model.
5. Draw the route over the spoken line. The traveller is on the road on frame 1 (section 4).
6. In a NEW video draw labels at the words standard: 30 px capitals or more in the finished picture, or `MapCallout` (`creative-visuals` section 6b).
7. Keep labels off the route, the badge and each other, and keep the caption band calm (section 3).
8. Look at the first, middle and last frame at full size and answer the checklist (section 5).

# Illustrated maps — "a real map, honestly drawn"

Owner, 2026-12-10 (Joseph v1, the flight to Egypt): *"make the areas of the maps more illustrative and detailed like a real
map for people to stay visually engaged."* The v1 map was a beige card with a blue blob, two dots and a red line: nothing
for the eye to explore in its 1.7 s. A map insert is a little world: give the eye ten things to find while the route draws.

Code kit: `src/engine/IllustratedMap.tsx` (all opt-in). Model: Joseph `S9` in `src/joseph/JosephInserts.tsx`.

## 1. Research first (truth rules)
1. **Geography from real coordinates.** Use `projector({lon0, lat0, x0, y0, pxPerDeg})` — it applies the cos(latitude)
   correction so shapes keep their real proportions. Coastlines, lakes, gulfs and rivers are lists of `[lon, lat]` points
   (look them up; 8–30 points per coast is plenty) drawn with `smoothD()` — never freehand blobs.
2. **Only label what is true and needed.** Scripture names no road and no town in Egypt for the Holy Family → no town in
   Egypt is labelled, no distance claimed. A route that tradition/geography makes likely (the coast road via Gaza) may be
   DRAWN, never captioned as fact. Say in the code comment why the route is drawn where it is.
3. **Period names** for the period (THE GREAT SEA for the Mediterranean in a 1st-century story; JUDEA, GALILEE, SINAI). No
   modern borders, no modern cities (Cairo, Port Said, Tel Aviv) on a biblical map.
4. **Anything shown must have existed then**: the pyramids yes (already ancient); the Pelusiac Nile branch yes (silted up
   later); the Suez Canal no.

### Coordinates you will need often (lon, lat — approx.)
Jerusalem 35.23, 31.78 · Bethlehem 35.20, 31.70 · Nazareth 35.30, 32.70 · Capernaum 35.57, 32.88 · Sea of Galilee 35.59, 32.82
· Jericho 35.44, 31.87 · Dead Sea 35.50, 31.05–31.77 · Hebron 35.10, 31.53 · Shechem 35.28, 32.21 · Samaria/Sebaste 35.19, 32.28
· Gaza 34.46, 31.50 · Joppa 34.75, 32.05 · Caesarea Maritima 34.89, 32.50 · Tyre 35.20, 33.27 · Sidon 35.37, 33.56
· Damascus 36.29, 33.51 · Antioch 36.16, 36.20 · Tarsus 34.90, 36.92 · Ephesus 27.34, 37.94 · Patmos 26.55, 37.31
· Corinth 22.88, 37.91 · Athens 23.73, 37.98 · Rome 12.49, 41.89 · Nicaea 29.72, 40.43 · Constantinople 28.98, 41.01
· Alexandria 29.92, 31.20 · Memphis 31.25, 29.85 · Giza pyramids 31.13, 29.98 · Pelusium 32.55, 31.04 · Mount Sinai (trad.,
Jebel Musa) 33.97, 28.54 · Babylon 44.42, 32.54 · Nineveh 43.15, 36.36 · Ur 46.10, 30.96. The Joseph S9 file holds a full
Levant–Delta coastline, the Nile branches, both Red Sea gulfs, the Jordan, Kinneret and the Dead Sea — copy from it.

## 2. The layer recipe (back → front)
1. Table/background (dark wood or night) → `Parchment` (stains, aged edge, double-rule border, corner knots, drop shadow).
2. LAND TINTS: deserts ochre `#E4C88E` + `Stipple`; fertile land green `#B9C98E`; river valleys/deltas `#A9C484` with
   small field strips; oases.
3. WATER: sea `#A9C8D2` + a pale shore band + the ink coastline (4 px) + drifting `SeaWaves`; lakes/gulfs with 2–3 px ink.
4. RIVERS taper (main 6 px → branches 4.5 → old branches 3, blue `#4E86A6`).
5. RELIEF: `Hill` humps (lit side + hachures) for hill country; `Peak` ridges only for real mountain ranges. Never a field of
   identical triangles.
6. LIFE: `Palm`s on rivers/oases, `Pyramid`s where they stand, one or two `MapShip`s moving slowly at sea.
7. NAMES: regions in spaced Cinzel (`MapLabel region`, muted brown); towns in bold Montserrat with a parchment halo.
   Town icons: `WalledCity` (with `temple` for Jerusalem), `Village`, plain dot for minor towns.
8. ROUTE on top: red road + pale dashes (footprints) drawn on with `measure()`; the `TravellerIcon` (donkey + rider +
   walker in a badge) rides the head of the line, badge placed on the LAND side of the road so it never hides labels.
9. `Compass` + `Cartouche` (title) in empty sea; the verse `Stamp` outside the Cam.

## 3. Legibility (phone size, 1.5–2 s on screen)
- Town labels ≥ 18 px, region labels ≥ 22 px (at 1080 wide, before camera zoom). Every label has a halo.
- NO overlaps: route vs label, badge vs label, label vs label. Put a label on the side AWAY from the route; move a hill
  icon rather than a label. Check the first, middle and last frame at full size.
- Destination word (EGYPT) pops in on its spoken word, placed off the route's last segment.
- Captions sit at y 62–72 % → put the less important part of the map (deep desert, mountains) under the caption band.
- At most ~10 labels. Everything else is pictures.

## 4. Camera and timing
- Start tight on the origin (z ≈ 1.4) with the traveller already standing there on frame 1 of the shot; pull back and
  follow the route as it draws; end on the destination with the whole route in view (z ≈ 1.08). Eased keys only.
- The route draws over the spoken line (start ~0.2 s into the shot, end just after the destination word).
- Something keeps moving after the line ends (ships, waves, the traveller's bob).

## 5. QA checklist (stills at the first, middle and last frame, full size)
☐ coastline/rivers from real coordinates; no modern places · ☐ only true labels; no invented towns, roads or distances
☐ ≥ 8 kinds of detail (relief, rivers, fields, palms, cities, ships, compass, cartouche, stipple, waves)
☐ no label hidden by the route, badge or another label · ☐ destination word on its spoken word
☐ traveller visible on frame 1 and riding the line · ☐ camera eased, map never cut off at the end · ☐ caption band clear of key labels

## HONEST LIMITS
- No tool checks a map for truth or for labels that overlap. Both are done by eye on three full-size stills.
- The coordinates in section 1 are approximate. A place that is not listed must be looked up.
- The only full coastline ready to copy is the Levant and the Nile Delta (Joseph `S9`). Another region is drawn from new points.
- A likely route may be drawn but never captioned as fact. The map cannot show how sure we are unless a label says so.
- The label sizes in section 3 (18 and 22 px) are older than the words standard of 2026-12-20 and smaller than it.
