# OBJECT CARDS — the channel's recurring objects (start 2026-12-10)

Format: SILHOUETTE · PARTS · SIZE (m → rig units ×400) · MATERIAL/WEAR · USE/WEAR · PHYSICS · TRAPS · TELLS. Add a card
whenever a new object appears; add a TRAPS line whenever the owner catches a mistake. Sources are in brackets; anything
marked (convention) follows the icon tradition rather than archaeology.

---
## A. The crucifixion (reverent depiction — no nails or wounds shown, CLAUDE.md + scene-detail §2)

### A1 Roman cross (1st-century Judea)
- SILHOUETTE: a rough upright post (stipes) with a crossbeam (patibulum) set on or near the top. Christ's cross carries the
  **titulus** board above His head (John 19:19–20: written in Hebrew, Latin and Greek). Icons show it with an inscription.
- PARTS: a stipes sunk in a socket/pit with packed stones at its foot · the patibulum lashed or notched to it · the titulus nailed
  above · a small seat-block (sedile, mentioned by Justin Martyr, *Dialogue* 91, and Irenaeus, *Against Heresies* 2.24.4) or the
  slanted footrest of the icons (convention).
- SIZE: the patibulum ≈ 1.6–1.9 m long, 15–20 cm square (it was carried by the condemned, so it is beam-sized, not a tree trunk) →
  640–760 units. The feet sit roughly 0.3–1.0 m above the ground: crosses were often low, but a sponge was raised on a reed
  (Mark 15:36), so Christ's need not be at ground level.
- MATERIAL/WEAR: rough-hewn local wood, adze marks, bark scraps, split ends, a darker weathered top; reused posts look grey and
  checked.
- PHYSICS: the post leans slightly off true; packed stones and loose earth at its base; no shine.
- TRAPS: a smooth lathe-perfect beam; a cross with no visible footing; **a missing titulus on Christ's cross**; three identical
  crosses (vary height, wood and lean). **moment v3.1:** the titulus was built at its real height but HIDDEN behind Christ's
  oversized toon head. Place it above the top of the HAIR (rig heads are ≈ 1.3× real), and check that it shows in every shot.
- TELLS: the titulus; the beam is carry-sized; rough wood.

### A2 The crucified body (posture under load)
- The arms are bound at the wrists (one lashing each, scene-detail §2). The weight hangs from them, so the shoulders RISE toward
  the ears, the arms make a shallow **Y** (10–25° above horizontal), the chest is lifted and the belly drawn in, the knees bend
  and the feet press on the block, and the head hangs forward. Breathing is a slow **heave**: push up on the feet, then sag back
  (2.5–4 s cycle).
- Christ (convention, reverence): the icon posture, with near-level arms, a gentle S-curve sag of the body (hips to one side) and
  a serene face. After death, the head bows to His right onto the shoulder, eyes closed, `repose`.
- The thieves: a deeper sag and more strain; after death, the head forward on the chest and the knees deeply bent. NEVER the head
  tilted back.
- TRAPS: a T-pose with a straight body standing on the block; arms perfectly horizontal on the thieves; the dead with heads
  thrown back; mouths open.
- CODE (built 2026-12-10): `<Person|CharacterRig pose="cross" hang={1} …>` — the wrists stay on the beam (rig y −440) while the
  body sags under them (Y arms, shoulders up, head sunk forward, knees bent). Thieves: default `hangStyle="thief"` (legs straddle
  the upright, heels at its sides — the Giv'at ha-Mivtar find; breathing heave every 2.6–3.8 s); pass `hangHeave={false}` once
  dead. Christ: `hangStyle="icon"` (near-level arms, knees to one side, head bowed to His right; with `hangHeave={false}` +
  `repose` + `eyesClosed={1}` after death). No floor shadow is drawn while hanging. Ropes must be placed at the NEW hand
  positions (they no longer sit where the old straight `cross` pose put them). QA: composition `RigUpgradeTest`.

### A3 Loincloth (perizoma)
- ONE strip of linen wrapped around the hips and between the legs, knotted or tucked at one hip, with the loose end hanging in
  a fold. Folds radiate from the knot. Off-white, creased, soiled at the edges.
- TRAPS: a rectangular box / towel / diaper shape with straight hems; a perfectly white plastic look.
- CODE (2026-12-10): `perizoma: true` on the Look (with `kilt` + `loincloth`) — hangs lower on the knotted side, knot + hanging
  end at the right hip, folds radiating from the knot.

---
## B. Tombs (Second Temple Jerusalem)

### B1 Rock-cut tomb facade
- SILHOUETTE: an irregular rock face with a smoothed (hewn) rectangle set back into it, a forecourt cut in front, and a LOW
  doorway (≈ 0.8–1.0 m high: "stooping down", John 20:5).
- PARTS: bedrock face (beds, joints, overhangs) · hewn facade with chisel tooling · a door frame with a raised sill · a forecourt
  floor · a rock-cut step or bench · the closing stone (B2/B3).
- INSIDE (for interior shots): a burial chamber with benches (arcosolia) and/or long niches (kokhim). It is dark: light falls
  in a pool from the doorway.
- TRAPS: built block walls; a door as a black rectangle with no sill, depth or interior falloff; uniform stair-step strata.
- TELLS: low door; the hewn rectangle inside rough rock.

### B2 Rolling stone (rare — use only for Christ's tomb or a rich family tomb)
- A disc ≈ 1.0–1.5 m across, 30–60 cm thick (→ 400–600 units across). It rolls in a channel CUT into the rock floor along the facade
  (a groove, never a built track box, lip or guide wall: owner, moment v3) and, when open, sits in a hewn slot beside the door. It is ROUGH-cut, not a perfect coin: an edge bevel, tool marks, a flattened base where
  it rests. It casts a heavy contact shadow in the channel. [Kloner 1999, "Did a Rolling Stone Close Jesus' Tomb?", BAR: fewer
  than 4 of 900+ known tombs had round stones]
- PHYSICS: moving it is a `heavyMove` (slow start, no bounce). Once rolled, it may lean, but it stays in its channel.
- TRAPS: a thin disc pasted flat on the wall; no channel; floating with no contact; perfect rim ink like a coin; a row of
  identical round stones.

### B3 Square blocking stone (the NORMAL tomb closure)
- A roughly squared plug stone, ≈ 0.6–0.9 m, shaped like a stopper (a wider outer face, a narrower inner part that fits the
  door), with small chocks at its foot. Use it for ordinary tombs and cemeteries.

### B4 A skull, seen from the front (Santa review, 2026-12-17)
- a skull is drawn from its real front-view anatomy (vault, temples over the cheek arches, squarish orbits, pear-shaped nasal opening, teeth on an arch, ramus + angle + chin).

---
## C. Writing (1st century)

### C1 Reed pen (kalamos) — NOT a feather quill
- A cut reed 18–25 cm long (≈ 0.2 m → 80 units, about one hand-length plus a little), cut at an angle with a split nib, dark
  with ink at the tip. Quills replace reeds only in late antiquity / the Middle Ages. [3 John 13 names pen (kalamos) and ink]
- Held like a modern pen, between the thumb and the first two fingers, with the hand resting on the sheet.
- CODE (2026-12-10): `hold={{r: <ReedPenHeld />}}` + `handShape={{r: 'pinch'}}` from `src/props/Period1st.tsx` (true size, no
  `s` needed). Retire `QuillHeld` for anything before ~the 6th century.

### C2 Papyrus sheet / roll, ink, inkwell
- Papyrus is buff to honey-coloured, with VISIBLE fibres (horizontal on the writing side) and ragged edges. Sheets are about
  20–30 cm tall, joined into rolls. Writing runs in columns. Parchment (animal skin) also existed (2 Tim 4:13).
- Ink: black carbon ink (soot + gum), matte. The inkwell is a small ceramic or bronze pot (≈ 5–7 cm), sometimes with a lid.
- Rolls: literary rolls had at most one rod at the end; twin wooden rollers are the later synagogue-Torah form (fine as a
  Scripture-reading convention, but a plain roll is truer for letters).
- TRAPS: a bright white rectangular "card"; a codex (bound book) in Paul's hands (Christian codices appear around the 2nd
  century; fine for later Fathers).

### C3 Writing posture and Paul's habit
- The majority view [B. M. Metzger, "When Did Scribes Begin to Use Writing Desks?", 1968]: Greco-Roman scribes wrote SEATED on a
  stool or bench, with the sheet on the knee or on a board across the lap. Tables held materials, not the writer's forearms.
- Paul usually DICTATED to a scribe (Romans 16:22 Tertius) and signed or added lines in his own hand: "See with what large
  letters I am writing to you with my own hand" (Galatians 6:11; also 1 Cor 16:21, Col 4:18, 2 Thess 3:17). A great visual: Paul
  takes the reed from Tertius to sign in big letters.
- TRAPS: a modern desk with a seated writer behind it like an office worker (allowed only as a deliberate simplification;
  then the desk is a low wooden table with real legs and thickness).

### C4 Oil lamp (Herodian, 1st c. BC – 1st c. AD)
- SILHOUETTE: a small round wheel-made body (≈ 7–9 cm across, ≈ 9–10 cm long with the nozzle) with a knife-pared, spatula-shaped
  NOZZLE, and a filling hole in the centre on top. Some lamps of the period are mould-made with a decorated top and a small handle.
- THE FLAME burns at the TIP OF THE NOZZLE, from a linen wick: a small teardrop, leaning with the air, with soot on the nozzle and
  on the wall/niche above.
- Light: a warm pool that falls off softly (radial gradient fading to 0 INSIDE its box), the brightest spot on the faces and
  objects nearest the nozzle. It is not a flat circle on the wall.
- TRAPS: the flame in the middle of the lamp; a candle or tea-light look; a glow disc with a visible edge.
- CODE (2026-12-10): `<HerodianLamp x y s t />` (2D, `s` = px per cm, flame ON the nozzle, soft gradient glow) from
  `src/props/Period1st.tsx`; for a lamp that is part of a 3D set, project its NOZZLE TIP and draw `<LampGlow>` + the flame there.

---
## D. Architecture

### D1 Herodian city wall and towers (Jerusalem)
- Ashlar blocks ≈ 1–1.2 m tall, 1–3 m long, with **drafted margins** (a smooth band of ~10–20 cm around each block with a slightly
  raised, rougher boss) and stepped-back courses. Towers vary in size (Herod's palace towers Hippicus, Phasael and Mariamne were
  big and distinct), with crenellations on top and few, small, high openings. Gates have a deep passage, wooden leaves on
  pivots and a lintel or arch.
- TRAPS: plain grey boxes with identical crenellations; all towers the same height; no courses.

### D2 Ordinary houses (Judea / Galilee)
- Flat roofs with a parapet (Deut 22:8), beam ends showing under the roof line, small high windows, a low wooden door with a
  stone threshold, an outside stair to the roof, mud plaster over stone (limestone in Judea, black basalt in Galilee). They
  climb hillsides in terraces with varied heights and a few courtyards and trees between.
- TRAPS: white sugar cubes with no doors or windows; domes; pitched tile roofs in Judea.

### D2b A tile-roofed coast town (Myra; Santa review, 2026-12-17; NOT Judea)
- towns = real houses (front + sunlit side face, LOW-pitch tile roofs, shuttered windows, doors, balconies, stairs, terraces with retaining walls on a hillside — nothing floating) — `src/santa/SantaMyra.tsx`

### D3 Doors and gates
- Leaf thickness 6–10 cm (wood boards held by battens, or iron-banded), turning on PIVOTS in sockets at the threshold and the
  lintel (that is how ancient doors hung), set in a frame with a threshold stone. City gates have studs and a bar.
- Open doors show their THICKNESS edge and sit fully inside the frame (no tips poking in at the frame edge).
- TRAPS: paper-thin boards; doors floating in an arch with nothing to turn on.

### D4 Roman arch and columns
- An arch = wedge stones (voussoirs) with a keystone, springing from imposts on piers. The opening's depth shows the wall's
  thickness. Columns have a base, a shaft with a slight swelling (entasis) and a capital of the right order. Their height ≈ 7–10×
  the diameter.
- TRAPS: an arch drawn as a thin tube; columns with no base or capital; one-colour plastic stone with no joints.

---
## E. Nature (with scene-detail §5)

### E1 Olive tree
- A short, gnarled, TWISTED trunk, often split or hollow, splitting into several leaning limbs. An open, airy, irregular canopy
  of small silver-green leaves (silvery underneath) with sky gaps. Height 3–8 m. Planted in rows on terraces with bare earth
  between.
- TRAPS: a lollipop/broccoli ball; dark saturated green; a straight trunk.

### E2 Date palm
- One tall trunk with the diamond pattern of old leaf bases, a crown of long feathered fronds (3–5 m) with dead fronds hanging
  below the crown, and fruit clusters in season. It grows in hot, low, wet places (Jericho, the Jordan valley, the coast), not on
  the Jerusalem hilltops.

---
## F. Garments (with src/lore/01)

### F1 Tunic (chiton)
- Two rectangles sewn at the sides and shoulders, or one long piece folded, with a neck opening and short or long sleeves,
  belted at the waist so it blouses over the belt. Clavi (vertical stripes) on many Roman-era tunics. Length knee to ankle.

### F2 Mantle (himation / tallit)
- ONE large rectangle (≈ 2.5 × 1.5 m) wrapped around the body and thrown over the LEFT shoulder (Christ's blue himation,
  CLAUDE.md 2026-12-01), with folds radiating from the shoulder; Jewish men wore tassels (tzitzit) at the four corners.

### F3 Sandals
- A leather sole with straps between the toes and around the ankle. Dusty feet. No modern buckles.

---
## G. Boats and water

### G1 Galilee fishing boat (the 1st-century "Ginosar boat")
- About 8.2 m long, 2.3 m wide, 1.3 m deep, of mixed timbers with many repairs. A single mast with a square sail, oars, a
  steering oar at the stern, and a raised stern deck. It sits IN the water with half the hull below the surface (CLAUDE.md
  2026-12-01). [Wachsmann, *The Sea of Galilee Boat*, 1995]

### G2 Jonah's ship (owner, 2026-12-01)
- Ships match the period: for Jonah, a Phoenician round merchant ship (curved stern post with goose head, steering oar, wicker rail, square sail with brails, amphorae). Code: `Ship` in src/jonah/JonahProps.tsx.

### G3 A late Roman harbour boat (Santa review, 2026-12-17)
- boats = carvel hull, stem/stern posts, wale, eye, steering oar, furled sail, sitting IN the water.

---
## H. How to add a card
Copy a block, fill every line, cite 2 sources, and add the TRAPS you or the owner found. If the owner corrects an object, the
correction goes into TRAPS AND the CLAUDE.md Corrections log.

---
## I. Cards of stage 6 (2026-12-26): period headwear, arms, a cup, a lamp in its niche
For the three headdresses photos of the real reliefs were looked at. For the shield, the cap and the bowl: texts only. Before a
video leans on one, LOOK: `python tools/ref_board.py "<thing>" --era <id>`. Grades: A = a museum object or relief with its own page, B = a scholar's
summary, C = likely, not sourced. All of them on one sheet: comp `Stage6Pieces` (`src/sheets/stage6/PiecesSheet.tsx`).

#### I1 The cap of a king of Babylon (Nebuchadnezzar, Daniel 1 to 4)
- STATUS: **DOUBTFUL. Off until the owner has seen it.** Drawn again from the stele; a fresh viewer took it for a Mesopotamian king,
  "fairly serious, but the cap hints at a wizard, gnome or garlic bulb".
- SHAPE (A): a tall plain cap, its sides a little full, narrowing to a small upright tip. Not the flat-topped Assyrian cap. Not a
  ring of points. The ribbon at the back is from a text, not seen on the stele (C).
- SIZE: about one head high on the stele. The colour is ours (C). Give him a DARK, trimmed beard: a long grey one makes a gnome.
- CODE: `head: 'babylonCap'` on the person's look (`src/characters/Person.tsx`). Opt-in: nothing wears it unless a cast asks.
- TRAPS: `head: 'crown'` (a ring of points) is a crown of the Middle Ages; the finished Furnace video has it and stays as it is.
- SOURCE: A, the stele of Nabonidus, British Museum 90837, https://commons.wikimedia.org/wiki/File:Nabonidus.jpg ; B, Reade, https://journal.fi/store/article/view/52465/16275 ; A, the Tower of Babel stele,
  https://www.schoyencollection.com/history-collection-introduction/babylonian-history-collection/tower-babel-stele-ms-2063

#### I2 The crown of a king of Persia (Darius, Daniel 6; Esther)
- STATUS: **USE** for a king of Persia. A fresh viewer called it "serious; the clearest of the three".
- SHAPE (A): a gold band with small rosettes and a row of low stepped battlements, the hair showing above it. Others at court wore the kind too: the crown alone does not say
  "king". Say it with the purple robe, the gold belt and where he stands.
- SIZE: height and number of steps not found. Ours: grade C.
- CODE: `head: 'persianCrown'`, `headColor` for the gold.
- TRAPS: the far rim is hidden while the crown sits on the head; shown, a fresh viewer wrote "The crown's back rim pokes out as
  loose bits at both sides".
- SOURCE: A, Darius at Behistun, https://commons.wikimedia.org/wiki/File:Behistun_Darius_the_Great.jpg ; B, Araujo, https://periodicos.pucpr.br/pistispraxis/article/download/33033/27798/84777 ; B (weak),
  https://www.iranicaonline.org/articles/crown-i

#### I3 The ribbed headdress of the Philistines
- STATUS: **DOUBTFUL. Off until the owner has seen it.** Drawn again from the relief: a fresh viewer now guessed "Philistine", but
  also "a broom head or a cupcake case".
- SHAPE (A): ONE closed brush of many thin upright ribs, a little wider at the top, on a broad patterned band; a flap at the neck.
  What the ribs were is not known (reeds, leather, stiff hair, feathers): never loose blades, never pointed tips. Clean-shaven men.
- SIZE: one real bronze base (Portes, Greece) is nearly 16 cm high. The full height is not known.
- CODE: `head: 'featherBand'`.
- TRAPS: it is known from reliefs more than a century OLDER than David: for Goliath himself the text says only "a bronze
  helmet" (1 Samuel 17:5), so on him it is our choice and we say so.
- SOURCE: A for the relief, https://commons.wikimedia.org/wiki/File:Philistine_captives_at_Medinet_Habu.jpg , https://ancmed.ulb.be/details.php?row=319 ; B, Emanuel,
  https://ancientportsantiques.com/wp-content/uploads/Documents/AUTHORS/SeaPeoples/Emanuel2017-SeaPeoples.pdf

#### I4 A round shield, a bronze cap, a clay drinking bowl (three new kit cards)
- `roundShield`: 60 cm, wood and hide with a bronze boss. The Philistines' shields on the Medinet Habu relief are round. A,
  https://library.biblicalarchaeology.org/images/bsba080402400ljpg/ . The size is ours (C).
- `bronzeCap`: 24 x 17 cm, a plain round cap. The text gives no shape (1 Samuel 17:5, 17:38): grade C.
- `drinkingBowl`: 12 x 6 cm, clay, no handle, no stem. No measured clay cup was found (C). A stone cup of the time: 7.5 high,
  8 across (A, https://ibiblio.org/expo/deadsea.scrolls.exhibit/Community/stone.html).
- CODE: `PROP_CARDS_WORLD` in `src/props/kit/PropCards.ts`, drawn by `src/props/kit/ArtWorld.tsx`; use them like any card
  (`heldKit('drinkingBowl', ...)`, `propChar3('roundShield', ...)`). Check: `npx tsx tools/qa_props.ts`.
- TRAPS: before Rome never the cards `helmet`, `gladius`, `ovalShield` (600 to 1,000 years too late). A metal chalice with a
  stem is not a first-century cup. A bowl on an OPEN palm reads as "ready to tip": no hand that closes round a bowl exists yet.
  A shield held in front hides the hand: turn the person so the grip arm shows, or let the shield stand on the ground.

#### I5 A lamp in a wall niche
- SHAPE: the Herodian lamp is a round flat clay body with a large filling hole and a short nozzle that spreads like a spatula;
  no handle; the flame stands at the TIP of the nozzle. 9 cm long, 6 to 7 across, 3 high; the flame 2 to 3 cm (C).
- CODE: `nicheOpening(at, y)` in the wall's `openings` + `<DeepNiche pos rotY t glow={0.4} s={1.75} />`
  (`src/engine/sets/KitWorld.tsx`). A real recess, a dark lamp against its own light, a pointed flame (`FlamePoint`).
- TRAPS: use it LIT only. Unlit, a fresh viewer wrote "The window looks broken". The old `LampNiche` of the kit is a flat
  card on the wall, not a recess. Lit, both viewers saw a lamp in a glowing wall niche, and the second still wrote "The
  lamp is a vague brown lump" and "The niche could be mistaken for a window": at true size a lamp is small, so do not let
  the story depend on reading it. Never right behind a head (it reads as a halo).
- SOURCE: B, https://www.levantineceramics.org/wares/936-wheel-made-knife-pared-herodian-lamps ; A,
  https://cojs.org/herodian_oil_lamp/
- BOARD, looked at on 2026-12-26: `python tools/ref_board.py "oil lamp" --era roman_judea`. Its clay lamps of the first
  century are 9.5 to 10.2 cm long and 2.9 to 3.5 cm high, which fits our size. But they are Roman lamps with a picture on
  the disc, and bronze and glass lamps: not the plain lamp of a house in Judea. One record is Chinese, and one shows an
  indecent scene: look at a board yourself before you show it to anybody.

#### I6 The stone jars of Cana (John 2:6-7)
- Six large stone jars, 60 to 90 cm high (one measured jar: 72 x 38.5 cm), 75 to 115 litres each. Full, nobody lifts one:
  servants fill them with jugs and draw with a dipper. A, same page as the stone cup; the large jars that MAY be the kind
  at Cana: https://library.biblicalarchaeology.org/?p=106989
- TRAPS: a jar tipped by one hand; wine that comes out of a jar nobody filled; a jug the size of a thumb.
