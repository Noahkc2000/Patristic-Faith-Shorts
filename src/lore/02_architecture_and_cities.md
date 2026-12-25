# 02 — Architecture and cities (ancient Israel, the Roman world, early churches)

Part of the Visual & Historical Knowledge Base (`src/lore/README.md`). Christian channel only. Confidence labels as in file 01:
**[A]** excavated/primary · **[B]** scholarly consensus · **[C]** reconstruction/convention.

**Build with what exists first:** `src/fx/Architecture.tsx` (`AshlarWall` style `herodian | roman | rubble`, `Column` doric/
ionic/corinthian, `Arch`, `RoofTiles`), `src/components/Tex.tsx` + `tools/make_textures.py` (marble, brick, ashlar, flagstone,
plaster, roof tiles, wood, gold mosaic), `src/manger/MangerSets.tsx` `Village` (1st-c. Judean village on its own hill),
`src/canon/NicaeaScene.tsx` (walled late-Roman city), the Blender library (`blender/library/`, sets: church nave, cell, upper room,
rock tomb) and `references/pack2/INTERIORS_AND_3D.md` (real 3D coordinates through one camera). Light/shadow:
`src/components/environment/AtmosphericLighting.tsx`; colours: `src/lore/historicalPalettes.ts`.

**Key sources:** Josephus, *Jewish War* 5.136–247 (Jerusalem and the Temple), *Antiquities* 15.380–425 (Herod's Temple);
Mishnah *Middot* (Temple measurements); Vitruvius, *De Architectura* (Roman building, c. 20s BC); excavations at Capernaum
(Corbo/Loffreda), Nazareth (Nazareth Village; Dark 2020 "Sisters of Nazareth" house), Magdala (2009– synagogue), Sepphoris,
Jerusalem Jewish Quarter (Avigad — "Burnt House", Herodian Mansion), City of David (Siloam Pool, stepped street), Southern Wall
excavations (Mazar), Caesarea Maritima, Pompeii/Herculaneum (Roman houses and streets), Dura-Europos (house church, c. 232–256),
the Roman catacombs (Callixtus, Priscilla, Domitilla), Old St. Peter's and the Lateran basilica (4th c.; Krautheimer, *Early
Christian and Byzantine Architecture*).

---

## 1. 1st-century Galilean and Judean villages (Nazareth, Capernaum, Bethlehem, Bethany)

### 1.1 Materials by region [A]
| Region | Walls | Look |
|---|---|---|
| **Capernaum / north-west shore of Galilee** | **black-grey basalt** fieldstones, roughly shaped, laid dry or with mud mortar and small chinking stones | dark charcoal walls; the white limestone synagogue there is LATER (4th–5th c.) built over the black basalt foundations of the 1st-c. one |
| **Nazareth / Lower Galilee hills** | local **soft limestone** fieldstone, some rooms cut into the rock (caves used as rear rooms/storage) | pale cream-grey |
| **Judea (Bethlehem, Jerusalem, Bethany)** | **limestone** — *meleke* (soft, white-cream, easy to carve), *mizzi* (hard, grey-pink), *nari* crust | cream, ochre, honey-gold in late sun ("Jerusalem stone") |
| **Jordan Valley / Jericho** | **mud brick** on stone footings, plastered | tan-brown; Herodian palaces at Jericho used Roman *opus reticulatum* (diamond-net brickwork) [A] |

### 1.2 The village house [A/B]
- **Courtyard house:** two to four small rooms (each ~3–4 m wide — limited by beam length) opening onto a shared **courtyard**
  where the family cooks (a **tabun** clay bread oven, a hearth), grinds grain (hand quern of basalt), keeps animals at night,
  presses olives/grapes, and stores water. Several related families share one courtyard (extended-family compound) — this is the
  "house" of Luke 2:7 with its *katalyma* (guest room); animals could be inside the lower level or a rear cave [B].
- **Walls:** 0.6–0.8 m thick fieldstone, mud-plastered inside, sometimes whitewashed. **No glass windows** — small high
  openings with wooden shutters; doorways LOW (≈ 1.5–1.7 m) with a stone threshold and a wooden door on a pivot socket.
- **Roof (flat) [A]:** wooden beams (sycamore-fig, oak, cedar for the rich) laid across the walls, then branches/reeds/brushwood,
  then a thick layer of **packed mud/clay plaster**, rolled smooth after rain with a **stone roller** (found in excavations). In
  Capernaum, roofs were light enough to "dig through" (Mark 2:4, the paralytic let down) [A text]. Luke 5:19 says "through the
  tiles" — Luke's Greco-Roman wording; for Capernaum show mud/branch roofing.
- **Roof use:** reached by an **outside stone staircase or a wooden ladder**; a **parapet** around the edge was required
  (Deut 22:8); used for drying flax and figs (Josh 2:6), sleeping in summer, prayer (Acts 10:9), evening rest. Some houses have
  an **upper room** (*aliyah* / Greek *anagaion*, "upper room" of Mark 14:15) built on the roof.
- **Inside:** beaten-earth or plaster floor, some flagstones; **wall niches** for oil lamps; sleeping mats rolled up by day;
  clay storage jars (tall storage jars, cooking pots, jugs); woven baskets; a loom (warp-weighted, with clay loom weights);
  wooden chest; a lampstand (Matt 5:15 — "on the lampstand"); mezuzah not attested archaeologically for the 1st c. [C].
- **Village layout:** irregular clusters of courtyard compounds with **narrow unpaved alleys** (2–3 m), drains, terraces down
  the hillside; a spring or well outside the village (Mary's Well at Nazareth); threshing floor on an open windy rise; olive
  press (a round basalt crushing basin + a beam-and-weight press); wine press cut into rock (treading floor + collecting vat);
  watchtower in the vineyard (Isa 5:2; Mark 12:1); tombs cut in rock OUTSIDE the village; a synagogue in larger towns
  (Magdala's 1st-c. synagogue: stone benches around three/four sides, a carved stone table — the "Magdala Stone" with a
  menorah) [A]. Population: Nazareth a few hundred; Capernaum ~1,000–1,500 [B].
- **"Insulae" in Capernaum [A]:** the excavators named its blocks of courtyard houses "insulae" (I, II…) — e.g. the house
  venerated as **Peter's house** (Insula Sacra): basalt rooms around courtyards, later turned into a house-church with plastered
  walls and graffiti (1st–4th c.), then an octagonal church (5th c.).
- **Ritual purity objects [A]:** **stone vessels** (chalk/limestone mugs, jars; lathe-turned big jars — John 2:6 "six stone water
  jars") and **mikva'ot** (stepped plastered immersion pools) are typical of Jewish homes in Judea and Galilee in this period.

### 1.3 Proportions cheat sheet (for 2D and Blender)
Room 3–4 × 4–6 m, wall height 2.2–3 m; door 0.8 × 1.6 m; roof parapet 0.5–1 m; courtyard 6–10 m across; alleys 2–3 m; outside
stair 0.7–0.9 m wide; tabun oven 0.6–0.8 m diameter; storage jar 0.6–0.9 m tall; olive-crushing basin 1.5–2 m diameter.

---

## 2. Jerusalem and Herod's Temple (Second Temple, rebuilt by Herod from 20/19 BC; destroyed 70 AD)

### 2.1 Herodian masonry [A]
- Huge **limestone ashlars** with **drafted margins**: a flat, finely chiselled border (5–15 cm) around each face and a slightly
  raised, smooth (or lightly picked) central **boss** — "Herodian margins". Laid dry (no mortar), each course set back 2–3 cm.
- Typical blocks 1–1.2 m high, 1–3 m long; the "Western Wall Stone" in the Western Wall Tunnel ≈ 13.6 m long, ~3.3 m high,
  estimated ~500 t [A]. Pale cream-gold, weathered grey in shadows. `AshlarWall style="herodian"` draws these.
- **Pilasters** on the upper Temple Mount walls (seen at Hebron's Machpelah enclosure, Herod's other building) [A].

### 2.2 The Temple Mount (≈ 480 × 300 m platform, trapezoid) [A]
| Element | Description |
|---|---|
| **Retaining walls** | Herodian ashlars rising ~30 m above the street on the south; gates: **Huldah Gates** (double and triple gates, south — main pilgrim entrance via underground ramps), **Robinson's Arch** (a monumental stair over the street to the Royal Stoa, SW corner), **Wilson's Arch** (bridge from the Upper City, west), **Barclay's / Warren's Gates** (west), **Shushan Gate** (east) |
| **Southern steps** | wide monumental stairs, alternating broad and narrow treads (deliberately slowing pilgrims), with **mikva'ot** below for purification [A] |
| **Court of the Gentiles** | the vast open paved court; anyone may enter; money-changers and sellers of sacrificial animals and doves (Matt 21:12) — probably in or near the Royal Stoa [B] |
| **Porticoes (stoas)** | double colonnades around the platform; **Solomon's Porch** on the east (John 10:23; Acts 3:11) |
| **Royal Stoa** (south) | a basilica-like hall: **162 Corinthian columns in four rows** (Josephus, *Ant.* 15.411–416), central nave higher with clerestory, cedar ceiling coffers [A] — civic/commercial centre |
| **Soreg** | a stone **balustrade/lattice ~1.5 m (3 cubits)** around the inner courts with warning inscriptions in Greek and Latin forbidding Gentiles to enter on pain of death (two Greek inscriptions found, 1871 and 1935) [A] |
| **Chel / terrace** | a raised terrace and steps up to the inner walls |
| **Court of the Women** | square court (~70 m); four corner chambers; Israelite women could go no further; treasury chests (13 shofar-shaped boxes — the widow's mite, Mark 12:41) [A/B]; giant lampstands lit at Sukkot (Mishnah *Sukkah* 5) |
| **Nicanor Gate** | bronze (Corinthian bronze) doors so heavy they took 20 men to move (Josephus); 15 semicircular steps up to it where Levites sang [A] — between Court of Women and Court of Israel |
| **Court of Israel / Court of the Priests** | narrow strip for Israelite men; then the priests' court with the **altar of burnt offering** (unhewn stones, ramp on the south side, ~16 m square, ~5 m high), the slaughter area with rings and tables, the bronze **laver** |
| **Sanctuary (Naos)** | facade ~50 m high and ~50 m wide (100 cubits; Mishnah *Middot* 4:6), **white stone with gold plating**; seen from afar "like a snow-covered mountain" where not gilded (Josephus *War* 5.222–223) [A]; golden spikes on the roof to keep birds off; open porch with a huge **golden vine** with grape clusters "as tall as a man" over the entrance (Josephus, *Ant.* 15.395; Mishnah *Middot* 3:8) [A]; a Babylonian **embroidered curtain** in blue, scarlet, linen and purple at the entrance |
| **Holy Place** | the golden **menorah** (seven-branched; Arch of Titus relief shows it with an octagonal stepped base — base form debated) [A/B], the **table of showbread**, the **golden altar of incense** |
| **Holy of Holies** | EMPTY in the Second Temple (the Ark lost); a stone where it stood; separated by **two curtains** (Mishnah *Yoma* 5:1) — "the curtain of the Temple was torn in two" (Matt 27:51) |
| **Antonia Fortress** | NW corner, Roman garrison tower overlooking the courts, connected by stairs (Acts 21:35) |

### 2.3 Urban Jerusalem [A/B]
- **Upper City (west hill, the rich and priestly families):** mansions of 200–600 m² with **frescoed walls** (red/yellow/black
  panels imitating marble, Pompeian "Second Style"), **stucco** imitating ashlar, **mosaic floors with geometric patterns only**
  (Jewish avoidance of images — rosettes, meanders, no people/animals) [A], private **mikva'ot**, fine tableware (imported
  terra sigillata, glass, stone vessels). The **Herodian Mansion** and the **Burnt House** (destroyed 70 AD; a stone weight
  inscribed "Bar Kathros", a priestly family) [A]. Herod's **palace** with three towers (Hippicus, Phasael — "Tower of David" base,
  Mariamne) on the west.
- **Lower City (City of David and the Tyropoeon Valley):** crowded terraced stone houses down the slopes; narrow lanes and
  stairs; the **Pool of Siloam** (large stepped pool, excavated 2004 — John 9:7) [A] and the **stepped street** (≈ 600 m paved
  Herodian street rising from Siloam to the Temple Mount, with a drainage channel beneath) [A]; markets; the **Pool of Bethesda**
  (two pools with five porticoes, John 5:2, north of the Temple) [A].
- **Walls and gates:** First, Second and (from 41–44 AD) Third Walls; Golgotha was **outside** the wall in Jesus's day (John 19:20;
  Heb 13:12) — a disused **quarry** with rock-cut tombs (beneath the Church of the Holy Sepulchre) [A/B].
- **Mount of Olives** to the east across the Kidron Valley: olive groves, the **Gethsemane** oil-press (*gat shemanim*), rock-cut
  family tombs and the Kidron monuments ("Absalom's Tomb", Zechariah's tomb — Hellenistic-era carved monuments) [A].
- **Tombs (for the Resurrection):** a rock-cut chamber in a hillside/quarry, low entrance (~0.8–1 m high; one stoops — John
  20:5), an antechamber, **burial benches/arcosolia** or **kokhim** (shaft niches). The entrance closed by a **stone**: most
  were square plug stones; a few rich tombs had **round rolling stones** in a channel (e.g. Herod's family tomb) [A]. Mark 16:4
  says "very large", rolled away — a rolling disc is defensible for a rich man's new tomb (Joseph of Arimathea) [B].
  CLAUDE.md: tombs of Christ's time are cut into rock hillsides.

---

## 3. Roman cities (Rome, Caesarea Maritima, Antioch, Corinth, Ephesus)

### 3.1 Public architecture [A]
- **Forum:** a large paved rectangle (marble or limestone slabs) ringed by colonnades, a **basilica** (law court/market hall:
  nave + aisles, apse/tribunal at one end), temples on high podiums with front steps, statues on bases, honorific inscriptions
  in carved Latin (Greek in the East — Antioch, Ephesus, Caesarea used both) with red-painted letters.
- **Materials:** Roman concrete (*opus caementicium*) faced with brick (*opus testaceum*) or diamond-pattern stones (*opus
  reticulatum*); **travertine** (creamy, pitted) in Rome; **marble** veneers (white Luna/Carrara, coloured imports: green
  *cipollino*, yellow *giallo antico*, purple *pavonazzetto*, red porphyry for emperors only) on prestige buildings; stucco painted
  over brick elsewhere — **lower walls often red/ochre plaster**, upper white/cream (Pompeii) [A].
- **Arches and aqueducts:** triumphal arches (Arch of Titus, 81 AD — the menorah relief) [A]; arcaded aqueducts of ashlar
  (Caesarea's high-level aqueduct along the beach) [A]; **theatre** (Caesarea), **amphitheatre**, **hippodrome/circus**, baths.
- **Roofs:** **terracotta tiles** — flat **tegulae** with raised flanges and half-round **imbrices** over the joints, antefixes
  at the eaves; colour orange-red to brown; shallow pitch (~20–25°). `RoofTiles` in `src/fx/Architecture.tsx`.
- **Streets:** basalt or limestone polygonal paving (*silex* in Rome), **raised sidewalks**, **stepping stones** across the street
  (Pompeii) with gaps for cart wheels, **deep wheel ruts** in older streets, drains, public fountains, street shrines; main
  colonnaded streets in Eastern cities (Antioch's 2 km colonnaded street built by Herod and Tiberius) [A].
- **Caesarea Maritima (Herod, 22–10/9 BC):** the artificial harbour **Sebastos** (hydraulic concrete breakwaters, a lighthouse,
  a Temple of Roma and Augustus facing the sea), the promontory palace where Pilate lived, the theatre, a hippodrome along the
  shore [A]. Paul was held here two years (Acts 23–26).
- **Houses:** the rich *domus* (atrium with impluvium, peristyle garden, triclinium, frescoes, mosaic floors with figures — unlike
  Jewish houses); the poor in multi-storey **insulae** (apartment blocks, 3–5 floors, shops — *tabernae* — at street level with
  wide openings and wooden shutters; upper flats of timber-framed walls, fire-prone) [A].

### 3.2 Crowds — silhouette variety [A/B]
In any Roman street mix: **toga-clad citizens** (only on formal/civic occasions — the toga is heavy; most citizens wear tunics
daily), **tunicked plebeians** (belted knee-length tunic, a cloak — *paenula* hooded poncho or *sagum*), **women** in long
*stola*/tunic with a *palla* mantle over the head, **merchants** at wooden stalls with awnings (bread, fish, amphorae of wine
and oil, cloth, pottery, scales and weights), **porters** with loads, **litters** carried for the rich, **children**, **soldiers on
patrol** (in Judea: auxiliaries in mail, oval shields), **Greeks** in himation, **Jews** with tassels, **Syrians/Arabs** in
headcloths. **Enslaved labourers** existed widely (perhaps 10–20 % of the empire); the channel never depicts slavery imagery of
people (CLAUDE.md §11) — show workers generically, without chains, collars or degradation.

---

## 4. Early Christian worship spaces (1st–4th century)

### 4.1 1st-century house gatherings [A text / B appearance]
- Christians met in **homes** (Acts 2:46; Rom 16:5 "the church in their house"; 1 Cor 16:19; Col 4:15; Phlm 2) — courtyard houses
  in Judea/Galilee, Roman *domus* or **upper rooms** of insulae in Greek cities (Acts 20:8–9: Troas, "many lamps in the upper room",
  third storey). No special church buildings in the 1st c.
- **Upper Room (Last Supper, Pentecost):** a large furnished room "upstairs" (Mark 14:15, *anagaion mega estrōmenon* — "large,
  furnished/spread with couches"). At a Passover meal people **reclined** (John 13:23–25, the beloved disciple leaning on Jesus's
  chest) [A] — on a **triclinium**: three couches/cushions in a U around low tables, diners lying on the left elbow, feet
  outwards, servants working from the open side. NOT Leonardo's single long table with everyone on one side [B]. Lamps in wall
  niches and on lampstands; a basin and towel (John 13:4–5); bread (unleavened flatbread), wine in a mixing bowl and cups.
  (Blender: `upper room` set exists in the library.)

### 4.2 The Dura-Europos house church (Syria, converted c. 232–241 AD; buried 256 AD) [A]

> **CORRECTED 2026-12-24. Where this section differs from these lines, these lines win (new videos only; the era cards
> in `src/lore/eras/` hold the sources).**
> - After the rebuilding (about 234 in a new study; older books say up to 241) it was no longer lived in [B, one new study: https://news.yale.edu/2024/08/12/house-call-new-study-rethinks-early-christian-landmark]. Call it "a house rebuilt as a church" and draw no beds, ovens or household things in it (card `early_church`).
The oldest identified church building: an ordinary courtyard house with rooms adapted — an **assembly hall** made by knocking two
rooms together (≈ 5 × 13 m, a raised platform at one end, room for ~60–70), and a **baptistery room** with a **canopied font**
(an arch on columns over a tank) painted with the **Good Shepherd** carrying a ram, **Adam and Eve**, the **women approaching the
tomb** with torches, **Christ walking on water** with Peter, the **healing of the paralytic**, David and Goliath, the Samaritan
woman at the well; a starry ceiling. Simple, folk-art style, red-ochre outlines. The nearby **synagogue** (244 AD) is covered in
biblical frescoes — useful for 3rd-c. Jewish dress.

### 4.3 The catacombs of Rome (2nd–5th century) [A]
- Dug in soft volcanic **tufa** (brown-grey, granular, cave-like): **corridors** (*ambulacra*) ~0.8–1 m wide and ~2–2.5 m high, on
  several levels; **loculi** — shelf-graves cut into the walls in rows, sealed with marble slabs or tiles and mortar, with names,
  short prayers (*in pace*), symbols, sometimes a lamp or coin pressed into the mortar; **arcosolia** — arched niches over a
  sarcophagus-like trough for richer burials; **cubicula** — small family chambers with frescoes; **lucernaria** — light shafts to
  the surface (a bluish daylight shaft cutting the darkness).
- Lit by **terracotta oil lamps** (mould-made, round body, nozzle, a filling hole, decorated discus: Chi-Rho, Good Shepherd,
  dove) — small warm flames, deep shadows. (Catacombs were burial places and memorial sites; they were not secret hideouts for
  regular worship — a common myth [B]. Funeral meals and memorial services did happen there.)
- **Symbols:** **Ichthys** fish (ΙΧΘΥΣ = Jesus Christ, God's Son, Saviour), **anchor** (hope, Heb 6:19; often cross-like),
  **dove** with olive branch, **Good Shepherd**, **orans** (praying figure with raised arms — the soul at prayer), **Jonah** (the
  most frequent OT scene — resurrection), Noah in the ark (a box), Daniel among lions, the three youths in the furnace, the
  raising of Lazarus, loaves and fishes, the **Chi-Rho** ☧ (mostly AFTER Constantine, from c. 312) and the **alpha-omega**. The
  plain cross becomes common only in the later 4th–5th c.; crucifixion images are rare before the 5th c. [A].

### 4.4 Constantinian basilicas (from 313 AD) [A]

> **CORRECTED 2026-12-24. Where this section differs from these lines, these lines win (new videos only; the era cards
> in `src/lore/eras/` hold the sources).**
> - In the 300s the barrier round the altar can be WOOD: the church at Tyre, about 315, had a carved wooden lattice. Low marble panels are the later standard (card `constantine_fathers`).
> - The front court, both readings: Tyre, about 315, certainly had one, with pillars on all four sides and fountains in the middle (Eusebius, Church History 10.4.39 to 40, https://www.newadvent.org/fathers/250110.htm). It is not certain for every early church: one account puts the one at Old St Peter's in the 500s (`05_HANDOVER.md`, RULES THAT LOSE, row 5). So draw one where the place is known to have had it, and leave it out where we do not know.
- **Plan:** the Roman civic basilica made sacred — a long rectangular **nave** with **two or four aisles** separated by colonnades
  (often re-used *spolia* columns of different marbles), a **clerestory** of round-arched windows above, a **timber-trussed
  roof** (open trusses or a flat coffered ceiling), an **apse** at the end with a **semi-dome**, the bishop's **cathedra** and the
  clergy bench (*synthronon*) curved around the apse, the **altar** in front under a **ciborium** (canopy on four columns), a
  chancel barrier of low marble panels, an **atrium** (colonnaded forecourt with a fountain) and a **narthex** before the doors.
- Examples: Old St. Peter's (c. 319–333; five aisles, ~110 m long), the Lateran Basilica, the Church of the Holy Sepulchre
  (rotunda over the tomb + basilica, dedicated 335), the Church of the Nativity in Bethlehem (octagon over the cave, 330s;
  the 4th-c. floor mosaics survive under the present floor) [A].
- **Decoration:** marble veneer (*opus sectile*) on walls, **mosaics** — the earliest apse mosaics have **blue or gold grounds**
  (Santa Pudenziana, Rome, c. 400: Christ enthroned among the apostles in a Roman city; Santa Costanza ambulatory vaults with vines);
  **gold-ground** becomes the norm in the 5th–6th c. (Ravenna). Hanging bronze lamps (*polykandela* — rings holding glass lamps),
  curtains between columns, incense, candles.
- **Byzantine church exteriors (CLAUDE.md §11):** for churches shown on screen as Orthodox: domes on drums, round arches, brick
  and stone bands, the **three-bar cross**; never Western steeples or Gothic. (4th-c. basilicas themselves had no domes over the
  nave — domes come with the 5th–6th c., Hagia Sophia 537.)

### 4.5 4th-century baptisteries [A]
Separate buildings, often **octagonal** (eight = the day of resurrection), with a **sunken font** reached by steps (cross-shaped,
octagonal or round), deep enough for adults to stand waist-deep; a dome or canopy; mosaics of Christ's baptism. (CLAUDE.md:
octagonal sunken fonts.)

---

## 5. Anachronism blacklist (architecture)
Glass windows in ordinary houses (only small panes in rich Roman houses) · pitched tiled roofs in Galilean villages (flat mud
roofs) · Gothic pointed arches, spires, stained glass · onion domes before the Russian period (Byzantine domes are hemispherical/
shallow) · domes on 1st-c. Judean buildings · brick chimneys · printed signs · clocks · paper · candles in ordinary 1st-c. homes
(oil lamps; beeswax candles are a Roman luxury) · cobbled European streets in villages · Leonardo-style Last Supper table ·
crosses on 1st-c. buildings · figurative mosaics in Jewish homes · images of people inside the Temple.
