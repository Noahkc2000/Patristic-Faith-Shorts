# T5 — Biblical accuracy: can we depict any Bible story accurately? (Christian channel, 2026-12-18)

**Owner's question:** "Do we have all info and animation knowledge to actually accurately depict a video from the Bible when we
are talking about characters, clothes, accurate appearance and surroundings, and landscape etc?"

## 1. The short, honest answer (plain English)

- **Before today: only partly.** The knowledge base (`src/lore/01–04`) was very good for **Jesus' time** (1st-century Judea and
  Galilee: clothes, sects, priests, Roman soldiers, houses, the Temple, tombs, plants, sky) and for the early Church buildings.
  It was **thin or missing for most of the Old Testament** (Egypt, the Philistines, the kings, Assyria, Babylon, Persia, the
  Maccabees), for **Paul's Greco-Roman world**, for **Revelation**, for **everyday customs**, for **animals and seasons by month**,
  and for **the ages of people at the scene**.
- **Now: the knowledge is there for every era the channel plans to cover**, from Creation to the 5th century. Five new lore files,
  a typed data file the code can read, and a checklist turn it into steps Claude must follow before every scene.
- **What is still NOT there is mostly ART, not knowledge.** The rig and sets can already draw 1st-century people well, but many
  Old Testament looks (Philistine headdress, Assyrian soldier, Persian robe, Egyptian nemes, women's long head shawls, children,
  camels, lions, Solomon's Temple, the Ishtar Gate) still have to be BUILT before a video can show them. §5 lists them in the order
  your upcoming videos need them.
- **Some things nobody knows for sure** (the exact date of the Exodus, what Goliath's height was in the original text, the
  colours of the High Priest's stones, how Eden looked). The channel shows these honestly: it draws the most likely picture,
  narrates only what the evidence supports, and says "tradition says" or "scholars debate" when needed (§4).

## 2. What was added (new files only; nothing existing was changed)

| File | What it gives |
|---|---|
| `src/lore/05_old_testament_eras.md` | 11 eras (Creation → Maccabees): people, dress, armour, buildings, objects, land, a trap list per era, and a big Hollywood/Sunday-school trap table |
| `src/lore/06_everyday_life_customs.md` | meals and eating posture by era, prayer postures (and what the rig can show), greetings and gestures, mourning and burial, weddings, children, travel, work by season, markets and money by era, time, light, sleep, water, feasts |
| `src/lore/07_new_testament_world_and_acts.md` | the Roman East, dress by class, the grain ship of Acts 27, diaspora synagogues and the Pentecost crowd, Paul's cities with their anachronism traps (Colosseum, Library of Celsus…), the seven churches, how to show Revelation with reverence, the 2nd–5th centuries |
| `src/lore/08_flora_fauna_seasons.md` | the farming year month by month (Gezer Calendar), weather, sky and day length; regions beyond the Land; wild and domestic animals by era (camels, chickens, lions, bears) |
| `src/lore/09_casting_appearance.md` | what people really looked like (ancient DNA in plain words), hair and beards by period, **ages at the scene** for ~40 main figures, icon identifiers for ~45 holy figures, respectful diversity rules, children, OT casting terms |
| `src/lore/eraPresets.ts` | typed data for 15 eras: palettes, light, evidence, dress, armour, architecture, props, money, writing, music, plants, animals, TRAPS, and rig assets available/missing; `eraForText()`, `eraTraps()`, `missingAssets()`. Typechecks clean |
| `.claude/skills/object-truth/references/BIBLE_SCENE_ACCURACY_CHECKLIST.md` | the 8-part checklist (era, people, dress, places/objects, customs, land, reverence, pre-render) to fill in before any scene code |

## 3. Coverage matrix — before → after

Legend: ✅ covered well · ◐ thin · ✕ missing. Columns: **Ppl** people & appearance · **M** men's dress · **W** women's dress ·
**Ch** children · **Mil** priests/rulers/soldiers · **Hair** hair, beards, head coverings · **Hse** houses & interiors ·
**Pub** temples/palaces · **City** · **Land** landscape, plants, animals by region & season · **Sky** weather & time · **Obj**
everyday objects · **Cus** customs & gestures · **Mus** instruments · **Icon** holy figures' identifiers.

| Era | Ppl | M | W | Ch | Mil | Hair | Hse | Pub | City | Land | Sky | Obj | Cus | Mus | Icon |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Primeval (Creation–Babel) | ✕→◐ | ✕→◐ | ✕→◐ | ✕→◐ | — | ✕→◐ | ✕→◐ | ◐→✅ | ◐→✅ | ◐→✅ | ◐→✅ | ✕→◐ | ✕→◐ | ✕→◐ | ◐→✅ |
| Patriarchs (MB II) | ◐→✅ | ◐→✅ | ◐→✅ | ✕→◐ | ✕→◐ | ◐→✅ | ✕→✅ | ✕→◐ | ✕→✅ | ◐→✅ | ✅ | ✕→✅ | ✕→✅ | ✕→✅ | ◐→✅ |
| Egypt / Exodus | ◐→✅ | ◐→✅ | ✕→✅ | ✕→◐ | ◐→✅ | ◐→✅ | ✕→◐ | ✕→✅ | ✕→✅ | ◐→✅ | ◐→✅ | ✕→✅ | ✕→✅ | ✕→✅ | ◐→✅ |
| Wilderness / Tabernacle | ◐→✅ | ◐→✅ | ✕→◐ | ✕→◐ | ✅ | ◐→✅ | ✕→◐ | ◐→✅ | — | ◐→✅ | ◐→✅ | ✕→✅ | ✕→✅ | ✕→✅ | ◐→✅ |
| Conquest / Judges / Philistines | ✕→✅ | ✕→✅ | ✕→✅ | ✕→◐ | ✕→✅ | ✕→✅ | ✕→✅ | ✕→✅ | ✕→✅ | ◐→✅ | ◐→✅ | ✕→✅ | ✕→✅ | ✕→✅ | ◐→✅ |
| United Monarchy | ◐→✅ | ◐→✅ | ✕→◐ | ✕→◐ | ◐→✅ | ◐→✅ | ✕→✅ | ◐→✅ | ✕→✅ | ◐→✅ | ◐→✅ | ✕→✅ | ✕→✅ | ✕→✅ | ✕→✅ |
| Divided kingdoms / Assyria | ◐→✅ | ◐→✅ | ✕→✅ | ✕→◐ | ◐→✅ | ◐→✅ | ✕→✅ | ✕→✅ | ✕→✅ | ◐→✅ | ◐→✅ | ✕→✅ | ✕→✅ | ✕→◐ | ◐→✅ |
| Babylon / exile | ◐→✅ | ✕→◐ | ✕→◐ | ✕→◐ | ✕→◐ | ◐→✅ | ✕→◐ | ✕→✅ | ◐→✅ | ◐→✅ | ◐→✅ | ✕→✅ | ✕→◐ | ✕→◐ | ✕→✅ |
| Persia (Esther, Nehemiah) | ◐→✅ | ✕→✅ | ✕→◐ | ✕→◐ | ✕→✅ | ◐→✅ | ✕→◐ | ✕→✅ | ✕→✅ | ✕→◐ | ◐→◐ | ✕→✅ | ✕→◐ | ✕→◐ | ✕→✅ |
| Hellenistic / Maccabees | ✕→◐ | ✕→✅ | ✕→◐ | ✕→◐ | ✕→✅ | ✕→✅ | ✕→◐ | ✕→◐ | ✕→◐ | ◐→◐ | ◐→◐ | ✕→✅ | ✕→◐ | ✕→◐ | — |
| Herodian Judea (Gospels) | ✅ | ✅ | ◐→✅ | ✕→◐ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ◐→✅ | ◐→✅ | ✅ |
| Acts / Greco-Roman | ◐→✅ | ◐→✅ | ✕→✅ | ✕→◐ | ✅ | ◐→✅ | ✅ | ◐→✅ | ◐→✅ | ✕→✅ | ◐→✅ | ◐→✅ | ✕→✅ | ✕→◐ | ◐→✅ |
| Revelation (visions) | — | ✕→◐ | — | — | ✕→◐ | — | — | ✕→✅ | ✕→✅ | ✕→◐ | ✕→◐ | ✕→✅ | ✕→✅ | ✕→◐ | ✕→✅ |
| Early Church 2nd–3rd c. | ◐→✅ | ◐→✅ | ◐→◐ | ✕→◐ | ◐→✅ | ◐→✅ | ✅ | ✅ | ◐→✅ | ◐→◐ | ◐→◐ | ✅ | ◐→✅ | ✕→◐ | ◐→✅ |
| Imperial Church 4th–5th c. | ✅ | ✅ | ◐→◐ | ✕→◐ | ✅ | ✅ | ✅ | ✅ | ✅ | ◐→◐ | ◐→◐ | ✅ | ◐→✅ | ✕→◐ | ✅ |

Children stay "◐" everywhere: the knowledge is written (06 §5, 09 §5) but there is **no child rig**. Women stay "◐" in some
eras: the facts exist but the rig has only a few female looks (the Theotokos and `GALILEAN_WOMAN`).

## 4. What remains uncertain — and how to show uncertainty honestly

| Uncertain | Why | How we show it |
|---|---|---|
| Dates of the patriarchs and the Exodus | scholars disagree (c. 1446 vs c. 1270 BC; some doubt it) | use the New Kingdom LOOK (covers both); never narrate a year; a "debated" label if the date is the topic |
| Camels in Genesis | text has them; bones in numbers only from the late 10th c. BC | show them only where the text names them, few and rare; never as background default; don't narrate either side unless it is the video's topic |
| Jericho's walls | Kenyon vs Wood disagree | show the text; never claim "archaeology proves" |
| Goliath's height | Hebrew MT 6 cubits + a span (≈ 2.9 m); LXX, Dead Sea Scroll and Josephus 4 cubits + a span (≈ 2.0 m) | say "the oldest manuscripts differ"; a giant either way |
| Eden, the Ark's look, Babel | no archaeology; ancient Near-Eastern language | a timeless Near-Eastern look; the Ark from Genesis' numbers; Babel as a ziggurat |
| Solomon's Temple appearance | only the text + parallels ('Ain Dara) | Iron-Age tripartite temple; label "reconstruction" in the pinned comment |
| The 12 stones, Urim and Thummim, *tachash* skins | ancient words uncertain | colours only; never a modern gem name in narration |
| Philistine "feathers" | could be reeds, feathers or stiffened hair | draw the Medinet Habu shape, call it a "headdress" |
| Mary's age, Joseph's age | not in Scripture; traditions differ | "a young woman"; Joseph mature (between both traditions); "tradition says" if it matters |
| What Jesus looked like | no description; the icon look is later | keep the icon look on purpose (recognition + reverence); say so openly if a video asks "what did Jesus look like?" (Taylor 2018) |
| Revelation's symbols | interpretation differs by church | vision register, symbols not literal, "debated" for numbers |

## 5. What is still missing to SHOW it — prioritised by the upcoming idea list

Order = the "recommended next" and growth lists in `docs/VIDEO_IDEAS_GROWTH_2026-12.md` (Goliath done; Noah's Ark scale, Peter's
prison break, Solomon's fall, Gideon, Carmel, Jericho, the fiery furnace, Paul's shipwreck, Polycarp, the 12 disciples).
`missingAssets()` in `eraPresets.ts` prints the full list (≈ 80 items); the important ones:

**Tier 1 — needed for the next 5–10 videos (and reused everywhere)**
1. **Child rig** (5–6 heads tall, simple tunic, braids/short hair) — Samuel, Jesus at 12, Jairus' daughter, the boy with the loaves, crowds. ★★★
2. **Women's looks pack**: Iron-Age long head shawl to the ankles (Lachish), 1st-c. mantle variants, Roman stola + palla, Greek
   chiton + himation, Persian court robe for Esther — 6–8 looks with distinct faces. ★★★
3. **Camel (dromedary) rig** with the pace gait and the kneel/rise sequence (ANIMAL_CARDS) — Rebekah, Sheba, Midianites, Magi. ★★
4. **Noah's Ark to Genesis' proportions** (box-barge 137 × 23 × 14 m; check `src/ark/` against it) + scale comparison set. ★★
5. **Solomon's Temple set** (Iron-Age tripartite, Jachin & Boaz, bronze Sea) + an Iron II palace/city gate — Solomon's fall. ★★
6. **Roman grain ship** (square sail + artemon, two steering oars, ship's boat) — Paul's shipwreck; reuse Jonah water. ★★
7. **Prison set** (Herod Agrippa's Jerusalem prison: chains to two soldiers, gates, an iron gate opening by itself; Acts 12) —
   Peter's prison break. Chains on a PRISONER are fine (not slavery imagery); keep it non-violent. ★★

**Tier 2 — the OT action stories**
8. Philistine warrior look (feathered headdress, banded corslet, round shield) — Gideon, Samson, Saul.
9. Gideon kit: shofars, clay jars with torches inside, Midianite camp with camels.
10. Elijah on Carmel set: 12-stone altar, trench, bull (symbolic), fire from heaven (pro-vfx).
11. Babylon kit: glazed-brick texture with lion/bull/dragon friezes, ziggurat, kiln furnace, Babylonian look (fringed shawl, curled beard).
12. Lion rig (Asiatic, heavy walk, never mauling) — Daniel, Samson, David.
13. Assyrian soldier look + siege ramp/ram — Hezekiah, Jonah's Nineveh.

**Tier 3 — later and long-form**
14. Egyptian kit: nemes + uraeus, wigs, pleated robes, temple pylon set, Nile set with shaduf and reed boats, brick-making set.
15. Tabernacle set + reverent (covered) Ark prop + rectangular tablets.
16. Persian kit: pleated robe, fluted cap, Median trousers + flap cap, Susa apadana set.
17. Greek/Roman city street kit (colonnade, shops, theatre), Athens Acropolis/Agora, toga, lictor.
18. Vision register wrapper for Revelation/Daniel (gold-ground panel or manuscript look) + standing Lamb + four living creatures.
19. Patterned textile fill for MB-era robes (zigzag/chevron/fringe) and late-Roman tunic roundels as rig options.
20. Four-room house + threshing-floor sets; asymmetric lyre with playing hands; balance scale with silver rings.

Every item should be opt-in (CLAUDE.md: shared tools gain options, defaults never change) with a QA sheet like `WmHeadTest`.

## 6. Rules for Claude (added to every Bible scene)
1. Fill the **Accuracy card** from `BIBLE_SCENE_ACCURACY_CHECKLIST.md` in `docs/<video>/script.md` before any scene code.
2. Pick the **era key** (`eraForText(title)` then confirm by hand), read its lore section, and copy its dress/armour/props/flora into
   the casting and object cards.
3. Cast every person at their **age at the scene** (09 §3) and every vague group by CASTING_PROTOCOL (+ the OT table in 09 §6).
4. Never mix eras in a frame: lamps, coins, writing, armour, buildings and animals all come from the same era list.
5. Run `eraTraps(era)` against full-size stills before rendering; log new misses in OBJECT_CARDS or the lore file.
6. Narrate only [A]/[B] facts as fact; [C] items are pictures, never claims; debated items say "debated" or "tradition".
7. Reverence and all-ages rules win: no halos, God the Father as light, symbolic violence, visions in a vision register.
8. When an asset is missing (§5), say so in the plan and build it opt-in with a QA sheet — never substitute a wrong-era piece.

## 7. Proposed small additions to existing files (NOT made — owner/coordinator to approve)
- `src/lore/README.md`: add rows for files 05–09 and `eraPresets.ts`; add rule 7 "pick the era key first".
- `.claude/skills/object-truth/SKILL.md` §5 research protocol: "step 0 — run the BIBLE_SCENE_ACCURACY_CHECKLIST".
- `.claude/skills/object-truth/references/CASTING_PROTOCOL.md` §2: link to the OT casting table in 09 §6.
- `.claude/skills/scholar-script/references/COMMON_TRAPS.md`: add "Moses' horns (Vulgate)", "camels as proof against Genesis (debated)",
  "Hanukkah oil as Scripture", "KJV unicorn", "Colosseum in Paul's lifetime", "darkness at the crucifixion as an eclipse (impossible at full moon)".
- `src/lore/01` §1.1: add the 2020 *Cell* ancient-DNA summary (09 §1).
- `docs/VIDEO_PIPELINE.md` and the skill router: list the checklist at the "sets / cast" stage of the Christian pipeline.

## 8. Sources used (consulted this session through web search; several hosts such as wikipedia.org and tyndale.cam.ac.uk could not be fetched directly from this environment)
- Beni Hasan Aamu: <https://madainproject.com/procession_of_the_aamu> · <https://www.metmuseum.org/art/collection/search/544548> · <https://biblearchaeology.org/?p=70967>
- Ancient DNA: Agranat-Tamir et al. 2020 <https://pubmed.ncbi.nlm.nih.gov/32470400/> · Feldman et al. 2019 (Philistines) <https://pmc.ncbi.nlm.nih.gov/articles/PMC6609216>
- Timna purple: <https://pmc.ncbi.nlm.nih.gov/articles/PMC7842898> · <https://english.tau.ac.il/node/2740>
- Camels: <https://english.tau.ac.il/node/1415> · <https://www.biblicalarchaeology.org/daily/news/camel-domestication-history-challenges-biblical-narrative/>
- Black Obelisk: <https://oracc.museum.upenn.edu/nimrud/livesofobjects/blackobelisk/> · Lachish reliefs: <https://www.britishmuseum.org/collection/object/W_1856-0909-14_3> · Assyrian army: Dezső <https://real.mtak.hu/63239/1/aarch.57.2006.1-3.8.pdf>, <https://odysseyadventures.ca/articles/lachish_slides/lachish_Relief01.html>
- Philistine headdress: <https://library.biblicalarchaeology.org/images/bsba170604500ljpg/> · <https://cris.haifa.ac.il/en/publications/the-feathered-helmets-of-the-sea-peoples-joining-the-iconographic/>
- Four-room house: <https://www.penn.museum/sites/canaan/Home%26Family.html> · <https://library.biblicalarchaeology.org/sidebar/the-four-room-house/>
- Solomon's Temple / 'Ain Dara: <https://library.biblicalarchaeology.org/article/the-new-ain-dara-temple-closest-solomonic-parallel/>
- Music: <https://cojs.org/ancient_musical_instruments-_introduction-_bar_8-01-_jan-feb_1982/> · <https://bibleinterp.arizona.edu/node/3432>
- Lamps: <https://library.biblicalarchaeology.org/sidebar/the-changing-shape-of-ancient-oil-lamps-a-chronological-guide/> · <https://www.levantineceramics.org/wares/936-wheel-made-knife-pared-herodian-lamps>
- Coins: <https://jewishvirtuallibrary.org/jsource/History/FirstJudeanCoins.html>
- Egypt: Rekhmire <https://www.metmuseum.org/art/collection/search/544648> · chariots <https://lithub.com/a-brief-excavation-of-the-bows-arrows-and-chariots-in-king-tuts-tomb>
- Babylon: <https://isaw.nyu.edu/publications/newsletters/025/ishtar> · <https://smarthistory.org/neo-babylonian>
- Persia: <https://livius.org/articles/place/persepolis/persepolis-photos/persepolis-apadana-east-stairs> · <https://iranicaonline.org/articles/clothing-ii> · <https://www.metmuseum.org/toah/works-of-art/39.133> · Susa archers <https://artsandculture.google.com/asset/glazed-brick-relief-panel/5AEt8MMz1wMyGA>
- Maccabees: <https://bible.usccb.org/bible/1maccabees/6> · <https://www.cambridge.org/core/product/39A749F62E21ED16C9CCA3B03E176561/core-reader>
- Meals/reclining: <https://cojs.org/?p=8056> · Gezer Calendar: <https://www.biblicalarchaeology.org/daily/biblical-artifacts/inscriptions/the-gezer-calendar/>
- Jesus' appearance: Joan E. Taylor (2018) via <https://www.timesofisrael.com/in-a-forensic-pilgrimage-a-scholar-asks-what-did-jesus-look-like/>, <https://www.irishtimes.com/culture/books/what-did-jesus-really-look-like-as-a-jew-in-1st-century-judaea-1.3385334>
- Dura-Europos synagogue dress: <https://rsc.byu.edu/scriptures-modern-world/dura-synagogue-visual-midrash> · <https://www.thetorah.com/article/retelling-the-story-of-moses-at-dura-europos-synagogue>
- Fayum portraits: <https://www.getty.edu/publications/mummyportraits/glossary/> · <https://www.britishmuseum.org/collection/object/Y_EA63394>
- Roman women's dress: <https://www.vroma.org/vromans/bmcmanus/clothing2.html> · Synagogues: <https://bibleinterp.arizona.edu/node/4010>
- Acts 27 ship: <https://www.biblestudytools.com/commentaries/csb-study-bible/roman-grain-ship-side-view.html>
- Plus the sources already cited in src/lore/01–04 (Josephus, Mishnah, Yadin, Sumner, Zohary, Hareuveni, Kloner, Krautheimer).

## 9. Owner notes (plain English)
- You can now pick almost any Bible story and Claude has written facts for how its people, clothes, buildings, land, animals,
  weather and customs looked — with a list of mistakes to avoid for that time.
- Jesus' time is the best-covered and best-drawn. The Old Testament is now well-researched but many of its costumes and buildings
  still need to be drawn once before a video can use them (§5). Tell Claude which story is next and it will build those pieces first.
- Where history is unsure, the videos will show the likeliest picture and say honestly that it is debated — that protects your credibility.
- Nothing in your old videos changed: these are new files only.
