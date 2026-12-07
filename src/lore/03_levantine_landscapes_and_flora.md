# 03 — Levantine landscapes, geology, plants, water and sky

Part of the Visual & Historical Knowledge Base (`src/lore/README.md`). Christian channel only. Confidence: **[A]** observed/primary ·
**[B]** consensus · **[C]** convention.

**Build with:** `src/fx/Sky.tsx` (`TimeSky`, `CloudBank`, `Ridges` with automatic haze), `src/fx/Water.tsx` (`FresnelWater`),
`src/fx/Weather.tsx` (fog, dust, light shafts, embers), `engine/water.py` + `engine/wind.py` (perspective seas, gust-driven sway —
CLAUDE.md: water ALWAYS realistic), `src/props/Scenery.tsx` (`Hills`, `OliveTree`, `PalmTree`, `Rock`, `Bush`), Poly Haven HDRIs and
CC0 plant scans in Blender. Colours: `historicalPalettes.ts`. Light and shadows: `AtmosphericLighting.tsx`.

**Key sources:** Michael Zohary, *Plants of the Bible* (1982); Nogah Hareuveni, *Nature in Our Biblical Heritage* and *Tree and
Shrub in Our Biblical Heritage*; Flora of Israel Online (flora.org.il); Israel Meteorological Service climate normals; Josephus,
*Jewish War* 3.506–521 (description of the Sea of Galilee and Gennesaret); Pliny, *Natural History* 5.70–73 and 13.26–49 (Jericho's
palms and balsam); Scripture passages cited inline.

---

## 1. The land in one picture
A narrow land ~70 km wide between the Mediterranean and the Jordan Rift, in four north–south strips: **coastal plain** (sand,
farmland, Caesarea) → **central hill country** (Judea, Samaria, Galilee: limestone ridges 600–1,000 m) → **the Rift** (Sea of
Galilee −210 m, Jordan Valley, Dead Sea −430 m: the lowest land on earth) → **Transjordan plateau** (Golan, Gilead, Moab: a wall of
hills on the eastern horizon) [A]. Rain falls from the west and drops sharply east of the watershed: Jerusalem gets ~550 mm a
year, Jericho only ~150 mm, 25 km away — green to desert in an hour's walk [A].

**Seasons [A]:** a wet winter (November–March: rain, green hills, wildflowers February–April, occasional snow in Jerusalem) and a dry
summer (May–October: no rain at all, golden-brown dry grass, dust, heat haze, dew at night). The "early and latter rains" (Deut
11:14) = autumn and spring. Set the season by the story: Passover/Easter scenes (March–April) = still green with flowers and
young barley/wheat ripening; harvest (May–June) = golden fields; Tabernacles (Sept–Oct) = dry, dusty, grape and olive harvest.

## 2. Topography and geology by zone
| Zone | Rock and ground | Colours | Look and life |
|---|---|---|---|
| **Judean hills** (Jerusalem, Bethlehem) | **Cenomanian–Turonian limestone and dolomite** — hard grey rock in horizontal layers; soft white chalk patches; **karst**: caves, sinkholes, bare rock outcrops breaking through thin red **terra rossa** soil | pale grey-white rock, cream, rust-red soil, olive-green | **terraced hillsides** (dry-stone walls 1–2 m, following contours), olive groves, vineyards, small fields, flocks on the slopes, round stone watchtowers, rock-cut cisterns and tombs, caves used as stables (Nativity) |
| **Judean Wilderness** (east of the watershed down to the Dead Sea; Wadi Qelt) | soft **Senonian chalk and marl** with flint bands; deeply cut **wadis**; badlands | chalky white, buff, tan, ochre, banded cliffs; dark flint | rounded bare hills, almost no trees; sparse shrubs; goats and Bedouin-style black tents; Wadi Qelt: a steep gorge with a spring-fed stream, reeds, a Herodian aqueduct, caves for hermits (later St. George's monastery) — the "Jericho road" of the Good Samaritan, with robbers' hideouts (Luke 10:30) |
| **Dead Sea** | salt flats, **white salt crusts**, mud, cliffs of chalk and conglomerate; **Masada** butte; **Qumran** marl terraces with caves | turquoise-teal water, white salt edges, beige-pink cliffs, hazy Moab mountains purple-blue across | dead-calm, oily-looking water, mineral haze, almost no plants except at springs (**En Gedi**: waterfalls, date palms, acacia, ibex) |
| **Jordan Valley** | grey **Lisan marl** "badlands" (the *Qattara*), the river's green **jungle strip** (*Zor*, "the thicket of the Jordan", Jer 12:5) | grey-white marl, deep green thicket, brown river | Jericho as a spring-fed **oasis of date palms** in tan desert ("City of Palms", Deut 34:3) |
| **Galilee** (Lower) | limestone hills with rounder shapes; fertile valleys (Beit Netofa, Jezreel to the south); **black basalt** around the lake (volcanic Golan flows) | green in winter/spring, golden in summer; black basalt boulders and walls by the lake | wheat fields, olive groves, vineyards; **Mount Tabor** a lone dome (Transfiguration tradition); **Arbel cliffs** above Magdala; the Plain of **Gennesaret**, lush and well-watered (Josephus *War* 3.516–521) |
| **Samaria** | limestone ridges, broader valleys | similar to Judea, greener | Mount Gerizim and Ebal facing each other above Shechem; Jacob's Well at Sychar (John 4) |
| **Mount Hermon** (north) | high limestone massif | **snow-capped** most of the year | visible from Galilee as a white peak in the north (Caesarea Philippi at its foot: springs, a cave and the Pan shrine) |
| **Sinai** (Exodus) | granite and sandstone mountains, wadis | red-pink-brown granite, dark grey peaks, golden sand | jagged, treeless peaks; acacia in wadis; Jebel Musa tradition (Mount Sinai) |
| **Mesopotamia** (Abraham's Ur, Babel) | flat alluvial plain, rivers, canals | tan mud, green palm strips, reed marshes | **mud-brick** cities and the stepped **ziggurat** (Ur), date palms, reed huts (*mudhif*) [A] |
| **Egypt** (Joseph, Exodus) | the green Nile strip between desert cliffs | black-green fields, blue river, gold desert | papyrus marshes, palms, mud-brick villages, stone temples |

## 3. Plants and trees — what to draw (and what never to draw)
Draw every plant at its real size and shape; trees in rows only where people planted them (terraces, orchards); wild hills are
patchy, never a solid green carpet.
| Plant | Where | How it looks (draw this) | Scripture |
|---|---|---|---|
| **Olive** (*Olea europaea*) | everywhere in the hills, terraces, Gethsemane | short (4–8 m), **gnarled, twisted, hollowing grey trunks**, often several stems from one old base; dense rounded crown of **narrow leaves: dark sage-green on top, silvery-white beneath** — in wind the crown **flickers silver**; small green-to-black fruit Oct–Nov | Ps 52:8; Rom 11:17; Gethsemane = "oil press" |
| **Date palm** (*Phoenix dactylifera*) | Jericho, En Gedi, the Jordan Valley, Dead Sea oases, coast, Egypt, Mesopotamia; NOT on high Judean hills (too cold) | tall (15–25 m) **straight trunk covered with the diamond-pattern bases of old fronds**, a crown of long arching feather-shaped fronds, hanging orange date clusters in autumn; often in clumps with suckers at the base | Palm Sunday branches (John 12:13); Deborah's palm (Judg 4:5) |
| **Fig** (*Ficus carica*) | courtyards, vineyards, terraces | low spreading tree (3–6 m), smooth **pale grey bark**, **big lobed rough leaves** (hand-shaped, 3–5 lobes); bare in winter, leaves in spring — "when its branch becomes tender and puts out its leaves, you know that summer is near" (Matt 24:32); "under his vine and his fig tree" = peace (Mic 4:4) | Mark 11:13 |
| **Sycamore-fig** (*Ficus sycomorus*) | warm lowlands: Jericho, coast, Jordan Valley | big, broad, spreading tree (up to 15 m), thick trunk, low strong branches easy to climb, **figs growing in clusters straight on the trunk and branches**, heart-shaped leaves; wood used for roof beams | Zacchaeus at Jericho (Luke 19:4); Amos "a dresser of sycamore figs" (Amos 7:14) |
| **Grapevine** (*Vitis vinifera*) | terraced vineyards in the hills (Hebron, Judea), Galilee | **low, gnarled, sprawling vines** trained along the ground or over low stones/rocks or forked props — NOT tall European trellis rows; a vineyard = a stone wall, a watchtower, a rock-cut winepress (Isa 5:1–2) | John 15; Mark 12:1 |
| **Pomegranate** (*Punica granatum*) | gardens, courtyards | small shrubby tree (2–5 m), glossy narrow leaves, **scarlet-orange trumpet flowers** in spring, round red fruit with a crown in autumn | priestly hem (Exod 28:33); Song 4:3 |
| **Almond** (*Prunus dulcis*) | hills, terraces | the **first tree to blossom** (late January–February), **white-pink blossom on bare branches** — perfect early-spring marker | Aaron's rod budded with almonds (Num 17:8); Jer 1:11 |
| **Terebinth / Atlantic pistachio** (*Pistacia atlantica / palaestina*) | hills, valleys (Elah Valley) | broad, sturdy, oak-like shade tree; reddish new leaves; hardy and long-lived | Valley of Elah ("terebinth", 1 Sam 17:2); Abraham at the oaks/terebinths of Mamre |
| **Oak** (*Quercus calliprinos*, Palestine oak; *Q. ithaburensis*, Tabor oak) | Galilee, Carmel, Tabor, hill woodland | evergreen dark holly-like scrub-oak in thickets (calliprinos); broad deciduous parkland oak around Tabor | Absalom caught in an oak (2 Sam 18:9) |
| **Carob** (*Ceratonia siliqua*) | hills, coast | dense rounded dark-green evergreen, long brown pods | the "pods" the prodigal son longed for (Luke 15:16) |
| **Acacia** (*Vachellia tortilis/raddiana*, "shittim") | desert wadis: Dead Sea, Sinai, Arabah | **flat-topped umbrella crown**, thorny, small leaves, grey bark — the only tree in many wadis | the Ark and Tabernacle wood (Exod 25:10) |
| **Tamarisk** (*Tamarix*) | Negev, Beersheba, Jordan Valley, salty ground | feathery grey-green, cypress-like fine foliage, pink flowers | Abraham planted one at Beersheba (Gen 21:33) |
| **Broom / white broom** (*Retama raetam*) | desert, Negev | leafless green-grey switches, white flowers | Elijah under the broom tree (1 Kgs 19:4) |
| **Cedar of Lebanon** (*Cedrus libani*) | **Lebanon mountains only** (imported as timber to Jerusalem) | massive, flat layered branches, dark blue-green, wide crown | Solomon's Temple (1 Kgs 5:6); never as wild trees around Jerusalem |
| **Cypress** (*Cupressus sempervirens*) | hills (wild form spreading; columnar form planted in Roman gardens) | tall dark columns or spreading | Use sparingly in Judea — mostly a Roman/Byzantine garden tree [B]; the channel's Byzantine church scenes may use columnar cypresses (existing `Cypress`) |
| **Jerusalem pine / Aleppo pine** (*Pinus halepensis*) | native in small numbers in the hills and Carmel | open, irregular, light-green crown | small native groves are fine on Carmel/Galilee; **NOT dense forests** — the big pine forests of modern Israel are 20th-c. plantations (JNF) [A] |
| **Reeds** (*Phragmites*), giant reed (*Arundo donax*), **papyrus** (*Cyperus papyrus*) | Jordan riverbanks, Hula marsh, springs, Sea of Galilee edges | tall (2–4 m) reed beds swaying, feathery plumes; papyrus with mop heads in the Hula/north and Egypt | "a reed shaken by the wind" (Matt 11:7); baby Moses in a papyrus basket among reeds (Exod 2:3) |
| **Willow, poplar (Euphrates poplar), oleander** | river banks, wadis with water | silvery willows; **pink oleander** along streams | Ps 137:2 |
| **Wildflowers (Feb–Apr)** | everywhere after rain | **red anemones** (*Anemone coronaria*) — the likely "lilies of the field" (Matt 6:28) [B]; red poppies, crown daisies (yellow), cyclamen in rock cracks, lupins, irises, mustard (yellow; *Brassica nigra* — "the mustard seed" grows into a 2–3 m bush, Matt 13:31–32) | |
| **Crops** | valleys, terraces | **wheat** and **barley** (barley ripens first, around Passover; wheat at Pentecost/Shavuot — Ruth 1:22, 2:23), flax (blue flowers), lentils, chickpeas, broad beans, millet, onions, leeks, garlic, cucumbers, melons (Num 11:5), herbs (mint, dill, cumin, rue — Matt 23:23; Luke 11:42) | |
| **Scrub of the hills** | uncultivated slopes | low grey-green **thorny burnet** (*Sarcopoterium spinosum* — a candidate for the crown of thorns material [B]), thistles, sage, hyssop (*Origanum syriacum*, "hyssop", John 19:29) [B], rockrose, spiny broom | |

### 3.1 NEVER draw (anachronisms and wrong biomes)
- **New World plants** (arrived after 1492): cacti and **prickly pear** (*Opuntia* — today everywhere in Israel as *sabra* hedges,
  so it sneaks into reference photos: remove it!), **agave**, **maize/corn**, **tomatoes**, potatoes, peppers/chillies,
  sunflowers, tobacco, **eucalyptus** (Australian, 19th c.), jacaranda, bougainvillea, citrus — **oranges/lemons are late**
  (citron *etrog* only is ancient) [A].
- **Northern European woodland**: dense pine/spruce/fir forests, birches, beeches, lush lawns, moss-green meadows in summer.
- **Sahara sand dunes** for Judea (CLAUDE.md skill: Holy Land = limestone hills, olives, scrub; dunes only for Sinai/Egypt edges,
  and even Sinai is mostly rock).
- Palm trees on the cold high Judean ridges or around snowy Jerusalem; cedars growing wild in Judea.

## 4. Water
- **Sea of Galilee (Kinneret, Lake of Gennesaret, Sea of Tiberias):** a harp-shaped freshwater lake **21 × 13 km**, max depth ~43 m,
  surface −210 m [A]. **Colours:** deep **blue to blue-green/teal**, lighter turquoise near shallow shores, silver-white glare
  toward the sun, steel-grey in storms. **Shores:** black basalt stones and pebbles, reed beds, small coves and the
  "Cove of the Sower" (a natural amphitheatre near Capernaum — candidate for teaching from the boat, Mark 4:1) [B], hot springs at
  Tiberias. **Framing:** the steep brown-gold **Golan heights** on the east (cliffs, ~400 m above the lake), the Arbel cliffs on the
  west, snowy Hermon far north on clear days. **Weather:** famous **sudden storms** — cool air pouring down the eastern/western
  gorges onto the warm low lake, typically in the afternoon/evening (Mark 4:37) [A]; build with Gerstner storm waves
  (`engine/water.py`), never flat cartoon waves. **Boats:** Ginosar-type boats (file 01 §3.1), half the hull in the water, nets,
  stone anchors, gulls, cormorants. **Fish:** tilapia ("St. Peter's fish"), sardines (Kinneret bleak), barbels [A].
- **Jordan River:** **narrow** — typically **10–30 m wide** in its lower course, **winding** (meanders), **muddy brown-green**
  water, **steep mud/marl banks**, thick **tamarisk, willow, poplar and reed thickets**; shallow fords (Bethabara/"Bethany beyond
  the Jordan", the traditional baptism site near Jericho) [A]. Not a wide blue European river; not crystal clear.
- **Dead Sea:** turquoise to dark blue, extremely still, white salt crystals at the edge, oily sheen, haze over Moab.
- **Mediterranean coast:** deep blue sea, white surf, golden sand and kurkar (sandstone) ridges at Caesarea and Joppa.
- **Springs and cisterns:** spring pools with stone steps (Gihon, Siloam), rock-cut cisterns with round stone mouths and a well-cover
  stone (Gen 29:3), clay jars carried on the head or shoulder.

## 5. Sky and light (exposure guide for each time of day)
| Time | Sky | Light on the land | Shadows | Use for |
|---|---|---|---|---|
| **Pre-dawn / blue hour** | deep indigo zenith → rose-orange line over the **eastern** (Moab/Golan) hills | cool, soft, no direction | none / very soft | Resurrection morning "while it was still dark" (John 20:1), fishermen returning (John 21:4) |
| **Dawn / sunrise** | lavender to peach, the sun rising **over the Transjordan mountains** (east) | warm low gold, long blue shadows westward | very long, soft-edged, blue-violet | Red Sea dawn (Exod 14:27), the empty tomb |
| **Mid-morning** | clear pale blue | bright, warm-white | medium | teaching, travel |
| **Harsh noon (summer)** | **intense hazy white-blue**, almost no clouds May–Oct | blinding, flat, bleached limestone, heat shimmer near the ground | **short, sharp, dense black**, directly under people | Samaritan woman at noon (John 4:6), the darkness "from the sixth hour" breaks this (Mark 15:33) |
| **Golden hour** | warm gold, **dusty haze** (fine desert dust in the air — strong in summer and during *sharav*/khamsin hot dry east winds) | honey-gold stone, long warm light | long, soft, warm-brown | Emmaus (Luke 24:29 "toward evening"), village life, Galilee teaching |
| **Sunset** | over the **Mediterranean** (west) | orange-red; the eastern hills glow pink | very long | Last Supper begins after sunset (a Jewish day starts at dusk) |
| **Night (desert)** | **deep cobalt to indigo** with dense stars and the Milky Way (no light pollution) | cool moonlight, silver-blue on limestone | moon shadows soft and blue | Gethsemane under the **Passover full moon** (Passover is always at full moon — 15 Nisan) [A]; shepherds at night (Luke 2:8); Abraham counting stars (Gen 15:5) |
| **Winter storm** | grey-blue heavy clouds, rain sweeping across hills | flat, cold | none | rare in our scenes; Paul's shipwreck (Acts 27) on the sea |
| **Khamsin / sharav** | yellow-brown sky, the sun a pale disc | dusty, muffled, hot | weak | oppressive moods |

**Rule:** one motivated light source per scene; the sun rises over the eastern (Jordan/Moab/Golan) mountains and sets over the
Mediterranean — keep the geography consistent with the camera's direction (e.g. from Jerusalem looking east to the Mount of
Olives, the morning sun rises behind the Mount of Olives).
