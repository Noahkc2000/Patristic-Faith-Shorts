/* ERA PRESETS — machine-usable summary of the Bible-era knowledge base (Christian channel).
   Written 2026-12-18 (T5 Bible accuracy). Human-readable sources and confidence labels:
     src/lore/01 (1st-c. people & attire), 02 (architecture), 03 (landscapes & plants), 04 (25 staging blueprints),
     05 (Old Testament eras), 06 (everyday life & customs), 07 (NT world, Acts, Revelation, early Church),
     08 (flora, fauna, seasons), 09 (casting & appearance).
   Use it to (1) pick the right palettes/light for a scene, (2) list the dress, armour, buildings, props, plants and animals
   that BELONG in a frame, (3) run the TRAPS list as a checklist before rendering (object-truth
   references/BIBLE_SCENE_ACCURACY_CHECKLIST.md), (4) see which rig/set assets exist and which are still missing.
   Pure data: no React, no side effects. Nothing here changes any existing video. */

import type {PaletteName} from './historicalPalettes';
import type {LightPresetName} from '../components/environment/AtmosphericLighting';

export type EraKey =
  | 'primeval'
  | 'patriarchs'
  | 'egyptNewKingdom'
  | 'wilderness'
  | 'conquestJudges'
  | 'unitedMonarchy'
  | 'dividedKingdoms'
  | 'babylonExile'
  | 'persian'
  | 'hellenistic'
  | 'herodianJudea'
  | 'apostolicGrecoRoman'
  | 'revelationVision'
  | 'earlyChurch'
  | 'imperialChurch';

/** [A] primary text / excavated or carved evidence · [B] scholarly consensus · [C] reconstruction / convention. */
export type Confidence = 'A' | 'B' | 'C';

export type EraPreset = {
  name: string;
  /** Approximate dates, as text (chronology before the monarchy is debated — never narrate a single exact year). */
  dates: string;
  /** Archaeological period name. */
  period: string;
  /** Example stories / books. */
  stories: string[];
  /** Lore files to read first (relative to src/lore/). */
  lore: string[];
  /** Closest existing palettes (historicalPalettes.ts) and light presets (AtmosphericLighting.tsx). */
  palettes: PaletteName[];
  light: LightPresetName[];
  /** Key evidence for the LOOK of this era (reliefs, paintings, finds). */
  evidence: string[];
  people: {appearance: string; menHair: string; womenHair: string};
  dress: {men: string[]; women: string[]; children: string[]; elite: string[]; religious: string[]};
  military: {armour: string[]; weapons: string[]; units: string[]};
  architecture: string[];
  props: string[];
  /** How money worked (coins only from the Persian period in Judah). */
  money: string;
  writing: string;
  music: string[];
  flora: string[];
  fauna: string[];
  /** Things that must NOT appear (anachronisms, Hollywood/Sunday-school mistakes, reverence breaches). */
  traps: string[];
  /** Rig/set assets: what already exists in the repo, and what a video in this era would still need built. */
  rig: {available: string[]; missing: string[]};
  /** Overall confidence of the look (how much is evidence vs reconstruction). */
  confidence: Confidence;
};

const COMMON_TRAPS = [
  'halo, ring or disc at any holy head (CLAUDE.md)',
  'God the Father as an old man (use light, a hand from a cloud, rays)',
  'New World plants: prickly pear, agave, maize, tomatoes, eucalyptus (03 §3.1)',
  'graphic violence, gore, violence against children, chained/degraded slaves (CLAUDE.md §11)',
  'modern objects: glass windows in ordinary homes, paper, clocks, buttons, zips, trousers on Israelites/Judeans, pockets',
  'modern gestures: handshake greeting, thumbs-up, waving goodbye',
  'white-European or caricatured faces; identical faces in a crowd (09 §1)',
  'stirrups, horseshoes, Western saddles',
];

export const ERA_PRESETS: Record<EraKey, EraPreset> = {
  primeval: {
    name: 'Primeval history (Creation → Babel)',
    dates: 'no archaeological date',
    period: 'timeless Near-Eastern narrative world',
    stories: ['Creation', 'Eden and the Fall', 'Cain and Abel', 'Noah and the Flood', 'Tower of Babel', 'Methuselah'],
    lore: ['05_old_testament_eras.md §1', '04_iconic_bible_scenes_staging.md §1–3'],
    palettes: ['desertTwilight', 'galileanGoldenHour'],
    light: ['dawn', 'goldenHour'],
    evidence: ['Mesopotamian ziggurats (Ur, c. 2100 BC; Etemenanki)', 'Genesis 6:15 ark dimensions'],
    people: {
      appearance: 'Near-Eastern, olive to brown; no cavemen, no Europeans',
      menHair: 'beards, long hair',
      womenHair: 'long hair',
    },
    dress: {
      men: ['garments of skins after the Fall (Gen 3:21): simple hide wraps'],
      women: ['hide wraps / simple long garments'],
      children: ['simple wraps'],
      elite: [],
      religious: ['altars of field stones (Abel, Noah)'],
    },
    military: {armour: [], weapons: [], units: []},
    architecture: ['Eden: well-watered Near-Eastern garden with rivers', 'Ark: 300×50×30 cubits ≈ 137×23×14 m box-barge, door in the side, roof', 'Babel: stepped rectangular ziggurat of baked brick + bitumen'],
    props: ['grain sheaves (Cain)', 'sheep (Abel)', 'raven and dove with olive leaf', 'pitch'],
    money: 'none',
    writing: 'none shown',
    music: ['lyre and pipe (Gen 4:21, Jubal)'],
    flora: ['date palm', 'fig', 'pomegranate', 'vine', 'olive (the dove\'s leaf)'],
    fauna: ['every kind (Ark): believable selection', 'serpent (before the curse: beautiful, in shadow)'],
    traps: [...COMMON_TRAPS, 'an apple', 'putti/baby cherubs at Eden', 'bathtub ark with animals poking out', 'dinosaurs on the ark', 'Bruegel\'s round spiral Babel', 'European oaks and pines in Eden', 'nudity (silhouettes and plants only)'],
    rig: {available: ['src/ark/ (ArkProps, ArkCode)', 'Person rig'], missing: ['ziggurat set', 'cherubim (winged guardian of light)', 'hide-garment look', 'Ark box-barge to Genesis proportions (check existing ArkProps)']},
    confidence: 'C',
  },

  patriarchs: {
    name: 'Patriarchs (Middle Bronze Age II)',
    dates: 'c. 2000–1550 BC',
    period: 'Middle Bronze Age II',
    stories: ['Abraham leaves Ur/Haran', 'Hospitality at Mamre', 'Sodom', 'Binding of Isaac', 'Rebekah at the well', 'Jacob\'s ladder', 'Jacob wrestles', 'Joseph sold'],
    lore: ['05_old_testament_eras.md §2', '01 §3.4', '06 §1–3', '09 §3'],
    palettes: ['desertTwilight', 'judeanLimestone'],
    light: ['harshNoon', 'goldenHour', 'moonlight'],
    evidence: ['Beni Hasan "Procession of the Aamu", tomb of Khnumhotep II, c. 1890 BC', 'MB city gates and ramparts (Shechem, Hazor)', 'Ur ziggurat'],
    people: {
      appearance: 'Levantine: light olive to medium brown, thick black hair, brown eyes',
      menHair: 'thick shoulder-length or bobbed hair, pointed beards',
      womenHair: 'long hair with a fillet band',
    },
    dress: {
      men: ['patterned wool wrap kilt to the knee', 'one-shoulder ankle-length patterned robe (zigzags, chevrons, red/blue/white)', 'sandals or bare feet'],
      women: ['ankle-length patterned dress, one shoulder covered', 'leather ankle boots', 'fillet band'],
      children: ['small children in donkey panniers (Beni Hasan)'],
      elite: ['finer patterned cloth, bronze toggle pins'],
      religious: ['stone altars', 'standing stone anointed with oil (Gen 28:18)'],
    },
    military: {armour: [], weapons: ['bow', 'throwstick', 'spear', 'bronze dagger', 'duckbill axe'], units: ['household men (Gen 14:14, 318)']},
    architecture: ['black goat-hair tents with poles and guy-ropes', 'MB walled cities: earthen ramparts, mud brick on stone, three-pier gates', 'Ur: mud-brick courtyard houses, ziggurat', 'wells with stone curbs'],
    props: ['saucer lamp (open, pinched corner)', 'carinated bowls, juglets', 'waterskins', 'grinding stones', 'silver by weight on a balance', 'cylinder seal (Mesopotamia)', 'lyre (asymmetric)'],
    money: 'silver weighed on a balance (Gen 23:16) — NO coins',
    writing: 'none in daily life; cuneiform in Mesopotamia',
    music: ['asymmetric lyre', 'frame drum', 'pipe'],
    flora: ['terebinth/oak (Mamre)', 'tamarisk (Beersheba)', 'olive', 'vine', 'fig', 'date palm in lowlands', 'wheat/barley'],
    fauna: ['donkeys (default)', 'sheep (fat-tailed)', 'black goats', 'cattle', 'camels only where the text names them', 'ram in a thicket (Gen 22:13)'],
    traps: [...COMMON_TRAPS, 'modern Bedouin keffiyeh + agal', 'camel caravans as default background', 'coins', 'iron tools', 'tassels (Mosaic law, later)', 'Herodian/Roman lamps'],
    rig: {available: ['Person rig: short (kilt), robe colours', 'Donkey (src/manger/MangerSets.tsx)', 'Tent (src/goliath/GoliathSets.tsx — check style)', 'castPerson / castCrowd (src/characters/Casting.ts): men, women, children and elders of this era from a seed', 'patterned cloth (Look.robePattern zigzag / bands)', 'fillet band over long hair (hairStyle womanLong + head band)', 'children of any age (LampRig age=)'], missing: ['fringe on patterned robes', 'one-shoulder robe drape', 'camel (dromedary) rig with pace gait', 'goat-hair tent set', 'balance scale + silver rings prop']},
    confidence: 'B',
  },

  egyptNewKingdom: {
    name: 'Egypt: Joseph, Moses and the Exodus (New Kingdom look)',
    dates: 'c. 1900–1070 BC (dating of Joseph/Exodus debated: c. 1446 vs c. 1270 BC)',
    period: 'Egyptian Middle/New Kingdom',
    stories: ['Joseph in Potiphar\'s house', 'Joseph before Pharaoh', 'baby Moses in the reeds', 'burning bush', 'the plagues', 'Passover', 'Red Sea crossing'],
    lore: ['05_old_testament_eras.md §3', '01 §3.4', '04 §5', '08 §2'],
    palettes: ['desertTwilight', 'templeGoldPurple'],
    light: ['harshNoon', 'dawn', 'torchlight'],
    evidence: ['Tomb of Rekhmire (TT 100) brick-makers, c. 1450 BC', 'Tutankhamun\'s six-spoke chariots', 'temple reliefs and tomb paintings', 'Beni Hasan Asiatics'],
    people: {
      appearance: 'Egyptians warm brown (varied); Hebrews Levantine, bearded (the tell vs Egyptians)',
      menHair: 'Egyptians shaved + wigs, clean-shaven; Hebrews bearded, thick hair, headbands',
      womenHair: 'Egyptian wigs/braids; Hebrew women long hair',
    },
    dress: {
      men: ['Egyptian white linen kilt (shendyt)', 'sheer pleated linen robes for officials', 'Hebrews: plain short tunics/kilts'],
      women: ['Egyptian linen sheath dresses, pleated robes', 'Hebrew long simple dresses'],
      children: ['Egyptian children often naked with a side-lock (show clothed: short kilt)'],
      elite: ['broad beaded collar (wesekh)', 'armlets', 'kohl', 'wigs', 'Joseph: signet ring, fine linen, gold chain (Gen 41:42)'],
      religious: ['Egyptian priests shaved, leopard skin for senior priests'],
    },
    military: {
      armour: ['mostly none; elites with linen/scale corslets', 'padded headcloths; Pharaoh\'s blue khepresh war crown'],
      weapons: ['khopesh sickle-sword', 'spear', 'composite bow', 'shield rounded at the top'],
      units: ['chariot: D-shaped car, axle at the rear, six-spoke wheels, two plumed horses, driver + archer'],
    },
    architecture: ['sandstone/limestone temples with pylons, papyrus columns, painted reliefs', 'mud-brick palaces, houses, store cities (Pithom, Ramesses)', 'pyramids already ancient in the distance', 'Nile with shadufs and reed boats'],
    props: ['wooden brick mould', 'water jars', 'papyrus basket daubed with bitumen', 'shepherd\'s staff', 'unleavened bread, lamb, bitter herbs', 'blood mark on lintel and doorposts (dark, not gore)'],
    money: 'none (Egypt used weighed metal and barter)',
    writing: 'hieroglyphs (monuments), hieratic on papyrus',
    music: ['harps (Egyptian bow harps)', 'sistrum', 'frame drums (Miriam, Exod 15:20)'],
    flora: ['papyrus', 'blue lotus', 'date and doum palms', 'sycamore fig', 'flax and wheat fields', 'acacia'],
    fauna: ['Nile crocodile', 'hippopotamus', 'ibis', 'frogs', 'locusts', 'horses (chariots)', 'cattle', 'donkeys', 'cats'],
    traps: [...COMMON_TRAPS, 'Hebrews building pyramids', 'nemes/uraeus on anyone but Pharaoh', 'naming the Pharaoh as fact', 'Moses with horns', 'Hollywood (Ten Commandments 1956) costumes', 'chariots with 8+ spokes or pulled by camels', 'Sahara dunes everywhere', 'whips on bodies, chains'],
    rig: {available: ['kilt, collar looks (cast.tsx EGYPTIAN)', 'SideChariot/FrontChariot (src/props/Chariot.tsx)', 'Episode1 Red Sea sets', 'Equine (src/sack/SackSets.tsx)'], missing: ['nemes + uraeus headwear (rig head)', 'Egyptian wig shapes', 'pleated sheer robe', 'Egyptian temple pylon/papyrus-column set', 'brick-making set (mould, mud pit, drying rows)', 'Nile set with shaduf, reed boats, papyrus thicket', 'crocodile, hippo, frog, locust swarm']},
    confidence: 'A',
  },

  wilderness: {
    name: 'Wilderness, Sinai and the Tabernacle',
    dates: 'text-led (Late Bronze Age setting)',
    period: 'Late Bronze Age',
    stories: ['Manna and quail', 'Water from the rock', 'Sinai and the Ten Commandments', 'golden calf', 'Tabernacle', 'bronze serpent', 'Balaam\'s donkey'],
    lore: ['05_old_testament_eras.md §4', '01 §3.3 (priests)', '04 §6', '08 §2 (Sinai)'],
    palettes: ['desertTwilight', 'templeGoldPurple'],
    light: ['harshNoon', 'dawn', 'torchlight'],
    evidence: ['Exodus 25–40 (Tabernacle text)', 'Exodus 28 (priestly vestments)', 'Sinai geology'],
    people: {appearance: 'Levantine', menHair: 'beards', womenHair: 'long hair, head covered with a mantle'},
    dress: {
      men: ['wool tunic + mantle', 'tassels on mantle corners from Num 15:38 on', 'sandals'],
      women: ['long tunic, mantle over head'],
      children: ['small tunics'],
      elite: ['tribal leaders\' better cloth'],
      religious: ['Aaron: Exodus 28 high-priestly vestments', 'priests: white linen tunic, sash, cap, barefoot', 'Moses: shining face (never horns)'],
    },
    military: {armour: [], weapons: ['swords', 'spears', 'bows'], units: ['tribal levies (Num 1)']},
    architecture: ['Tabernacle court 100×50 cubits of white linen on 60 posts, gate on the EAST', 'tent of acacia frames overlaid with gold, four coverings', 'tribal tents around it (Num 2)'],
    props: ['two rectangular stone tablets (≈ 30–45 cm)', 'Ark: acacia box ≈ 114×68×68 cm, gold, two cherubim on the lid, two carrying poles', 'golden lampstand (7 lamps, almond-blossom cups)', 'table of showbread', 'incense altar', 'bronze altar with horns', 'bronze laver', 'bronze serpent on a pole', 'manna: white, like coriander seed'],
    money: 'none (silver by weight; the half-shekel census, Exod 30:13)',
    writing: 'stone tablets; proto-alphabetic/paleo-Hebrew as TEXTURE only',
    music: ['silver trumpets (Num 10:2)', 'shofar', 'frame drums'],
    flora: ['acacia', 'tamarisk', 'white broom', 'palms at oases (Elim, Exod 15:27)'],
    fauna: ['quail', 'ibex', 'vipers ("fiery serpents")', 'sheep and goats', 'donkey (Balaam)'],
    traps: [...COMMON_TRAPS, 'round-topped "tombstone" tablets', 'Moses with horns (Vulgate mistranslation)', 'Indiana-Jones ark lightning', 'the Ark on a cart', 'uncovered Ark on the march (Num 4:5–6)', 'Tabernacle drawn as a Greek temple'],
    rig: {available: ['HIGH_PRIEST, TEMPLE_PRIEST (loreCast.tsx)'], missing: ['Tabernacle set', 'Ark of the covenant prop (reverent, covered variant)', 'lampstand (Tabernacle menorah)', 'tablets prop (rectangular)', 'Sinai mountain set with storm/fire cloud']},
    confidence: 'B',
  },

  conquestJudges: {
    name: 'Conquest and Judges (Late Bronze → Iron Age I)',
    dates: 'c. 1400/1200–1000 BC',
    period: 'Late Bronze Age / Iron Age I',
    stories: ['Rahab and Jericho', 'Deborah', 'Gideon\'s 300', 'Samson', 'Ruth', 'Hannah and Samuel'],
    lore: ['05_old_testament_eras.md §5', '06 §7 (work)', '08 §1 (harvest)'],
    palettes: ['judeanLimestone', 'galileanGoldenHour', 'desertTwilight'],
    light: ['harshNoon', 'goldenHour', 'moonlight', 'torchlight'],
    evidence: ['Medinet Habu reliefs of Ramesses III (Philistines, c. 1175 BC)', 'Ashkelon ancient DNA (2019)', 'Iron I pillared four-room houses, collared-rim jars', 'Tell Qasile two-pillar temple'],
    people: {
      appearance: 'Israelites/Canaanites Levantine; early Philistines with an Aegean-related minority',
      menHair: 'beards, collar-length hair, headbands; Samson uncut Nazirite hair (7 locks, Judg 16:13)',
      womenHair: 'long hair, mantle over head',
    },
    dress: {
      men: ['plain wool tunic (short for work), mantle, belt, sandals', 'Canaanites: wrapped robes with coloured fringes/borders'],
      women: ['long tunic, shawl/mantle over the head'],
      children: ['small tunics, bare feet'],
      elite: ['coloured borders, jewellery'],
      religious: ['Samuel: little linen ephod (1 Sam 2:18)', 'Eli: priest at Shiloh'],
    },
    military: {
      armour: ['Philistines: feathered/reed headdress on a band, banded/ribbed corslet, tasselled short kilt', 'Israelites: little or none'],
      weapons: ['sling (stones 5–7 cm)', 'ox-goad', 'clubs', 'bronze/early iron spears', 'few swords', 'Gideon: shofars, jars, torches'],
      units: ['Philistine chariots', 'Israelite tribal levies'],
    },
    architecture: ['walled tells: mud brick on stone, gate with chambers (court & market at the gate)', 'Rahab\'s house in the wall with a window', 'Israelite hill villages of four-room houses (pillars, courtyard, flat clay roof, animals inside)', 'threshing floors, winepresses, cisterns, terraces', 'Philistine temple with two central pillars'],
    props: ['collared-rim storage jars', 'Philistine bichrome pottery (red & black birds, spirals)', 'saucer lamps', 'sickles (flint or iron in wood)', 'winnowing fork', 'threshing sledge', 'fleece (Gideon)', 'scarlet cord'],
    money: 'silver by weight (Delilah\'s 1,100 shekels, Judg 16:5)',
    writing: 'rare: early alphabetic inscriptions (Izbet Sartah ostracon)',
    music: ['shofar', 'frame drum (Jephthah\'s daughter, Judg 11:34)'],
    flora: ['date palms of Jericho', 'barley and wheat fields', 'olive', 'terebinth (Deborah\'s palm, Judg 4:5)'],
    fauna: ['lion (Samson)', 'foxes/jackals (Judg 15:4)', 'donkeys', 'oxen', 'Midianite camels (Judg 6:5; 7:12 — textual, show them)'],
    traps: [...COMMON_TRAPS, 'Philistines as Greeks in Corinthian helmets or as Vikings', 'Roman-style legions', 'iron everywhere', 'domes', 'narrating Jericho\'s archaeology as proof (debated)'],
    rig: {available: ['helm bronze, armor scale, greaves (Goliath, src/goliath/)', 'sling simulation (HangingSling)'], missing: ['Philistine feathered headdress (rig head)', 'banded corslet armour', 'round shield with central grip', 'four-room house set', 'threshing floor set', 'solid-wheeled ox cart', 'pillared Philistine temple set']},
    confidence: 'B',
  },

  unitedMonarchy: {
    name: 'United Monarchy: Saul, David, Solomon (Iron Age IIA)',
    dates: 'c. 1020–930 BC',
    period: 'Iron Age IIA',
    stories: ['Samuel anoints David', 'David and Goliath', 'David and Saul in the cave', 'David dances before the ark', 'David and Bathsheba', 'Solomon\'s wisdom', 'Solomon\'s Temple', 'Queen of Sheba', 'Solomon\'s fall'],
    lore: ['05_old_testament_eras.md §6', '01 §3.4', '04 §7–8', 'docs/goliath/'],
    palettes: ['judeanLimestone', 'templeGoldPurple', 'galileanGoldenHour'],
    light: ['harshNoon', 'goldenHour', 'torchlight'],
    evidence: ['Timna true-purple wool (late 11th–early 10th c. BC)', 'six-chamber gates at Hazor, Megiddo, Gezer (dating debated)', '\'Ain Dara temple (closest parallel to Solomon\'s Temple)', 'Megiddo ivory lyre player (c. 1180 BC)', 'Samaria/Nimrud Phoenician ivories (slightly later)'],
    people: {appearance: 'Levantine; David "ruddy, beautiful eyes" (1 Sam 16:12); Saul a head taller', menHair: 'beards (David as a youth: little or none)', womenHair: 'long, covered in public'},
    dress: {
      men: ['wool tunic + mantle', 'shepherd: short tunic, bag, staff, sling'],
      women: ['long dyed robes for the rich ("robes of many colours" for princesses, 2 Sam 13:18)'],
      children: ['small tunics'],
      elite: ['crown/diadem and armlet (2 Sam 1:10)', 'purple and scarlet with gold ornaments', 'signet, sceptre', 'royal mule'],
      religious: ['priests in linen ephods (1 Sam 22:18)', 'Zadok and Abiathar', 'Levite singers'],
    },
    military: {
      armour: ['bronze helmet (domed cap)', 'scale armour for the rich', 'bronze greaves (Goliath)'],
      weapons: ['spear (Saul\'s royal symbol)', 'sword', 'composite bow', 'sling', 'javelin/kidon'],
      units: ['the king\'s mighty men', 'Cherethites and Pelethites (David\'s guard)', 'Solomon\'s chariot cities'],
    },
    architecture: ['City of David ridge: Stepped Stone Structure, fieldstone houses', 'casemate walls, six-chamber gates', 'Solomon\'s Temple: porch/hall/inner sanctuary 60×20×30 cubits, cedar-lined, Jachin & Boaz bronze pillars, bronze Sea on 12 oxen, side chambers', 'palace (House of the Forest of Lebanon: cedar pillars, 1 Kgs 7:2)', 'proto-Aeolic volute capitals'],
    props: ['ivory throne with six steps and lions', 'kinnor (asymmetric lyre)', 'horn of anointing oil', 'Goliath\'s armour set', 'five smooth stones + shepherd\'s bag', 'cedar beams', 'saucer lamps'],
    money: 'silver by weight; gold talents (no coins)',
    writing: 'paleo-Hebrew on ostraca and papyrus; royal annals mentioned',
    music: ['kinnor (lyre, 8–10 strings)', 'nevel (larger harp/lyre)', 'tof frame drum', 'cymbals', 'shofar', 'silver trumpets'],
    flora: ['terebinth (Elah Valley)', 'cedar of Lebanon (imported timber only)', 'olive', 'vine', 'pomegranate (Temple motifs)'],
    fauna: ['sheep, goats', 'lion and bear (David\'s defence)', 'mules (royal)', 'horses and chariots (Solomon)', 'Sheba\'s camels'],
    traps: [...COMMON_TRAPS, 'David with a harp', 'Michelangelo\'s nude David', 'Goliath with a horned helmet', 'Saul in Roman armour', 'Solomon\'s Temple drawn as Herod\'s Temple, a Greek temple, or with a dome', 'coins'],
    rig: {available: ['GoliathCast (DAVID, SAUL, Goliath) + helm bronze, armor scale, greaves', 'head crown (rig)', 'HangingSling'], missing: ['kinnor lyre prop with playing hands', 'ivory throne', 'Solomon\'s Temple set (Iron-Age tripartite, Jachin & Boaz)', 'bronze Sea prop', 'royal mule', 'City of David set']},
    confidence: 'B',
  },

  dividedKingdoms: {
    name: 'Divided kingdoms and Assyria (Iron Age IIB–C)',
    dates: 'c. 930–586 BC',
    period: 'Iron Age IIB–C',
    stories: ['Elijah and the ravens', 'Elijah on Carmel', 'Naboth\'s vineyard', 'Elijah\'s chariot of fire', 'Elisha and Naaman', 'Jonah and Nineveh', 'Isaiah\'s call', 'Hezekiah and Sennacherib', 'Josiah finds the scroll', 'Jeremiah in the cistern', 'fall of Jerusalem 586 BC'],
    lore: ['05_old_testament_eras.md §7', '04 §9', '01 §3.4'],
    palettes: ['judeanLimestone', 'desertTwilight', 'templeGoldPurple'],
    light: ['harshNoon', 'goldenHour', 'torchlight', 'moonlight'],
    evidence: ['Black Obelisk of Shalmaneser III (set up 825 BC, shows the tribute of Jehu, 841 BC)', 'Lachish reliefs (701 BC, British Museum Room 10b)', 'Hezekiah\'s tunnel / Siloam inscription', 'Ketef Hinnom amulets', 'LMLK jar handles, bullae, Lachish and Arad ostraca', 'Samaria ivories'],
    people: {
      appearance: 'Levantine; Assyrians with long curled beards',
      menHair: 'Judeans at Lachish: short curly hair and short beards, some with a headband whose ends hang by the ear; Israelites (Black Obelisk): short rounded beard, soft pointed cap',
      womenHair: 'long shawl/mantle over the head falling to the ankles (Lachish)',
    },
    dress: {
      men: ['ankle-length tunic (Lachish)', 'long fringed robe + fringed mantle, soft pointed cap (Black Obelisk)', 'work: short tunic'],
      women: ['long dress with a head shawl to the ankles'],
      children: ['short tunics; on ox carts in the Lachish exile'],
      elite: ['ivory furniture, fine linen, purple'],
      religious: ['prophets: Elijah\'s hairy garment + leather belt, mantle; Jeremiah\'s linen belt and wooden yoke', 'priests in linen at the Temple'],
    },
    military: {
      armour: ['Assyrians: conical iron helmets (some with ear flaps), long iron scale coats', 'Judeans: helmets with crests/caps, scale, round shields'],
      weapons: ['Assyrian composite bows, spears, slings', 'large round shields', 'tall curved wicker siege shields', 'wheeled battering rams', 'siege ramps'],
      units: ['Assyrian archers, slingers, spearmen, chariotry, cavalry'],
    },
    architecture: ['Judean city walls and huge gate complexes (Lachish)', 'pillared storehouses/stables', 'Samaria acropolis of drafted ashlar', 'two-storey four-room houses', 'rock-cut bench tombs with headrests and repository', 'Nineveh: vast walls, palace reliefs, lamassu gates'],
    props: ['LMLK storage jars', 'clay bullae and seals', 'ostraca letters', 'Iron II saucer lamps (thick, high base in Judah)', 'shekel weights and balance', 'Jeremiah\'s wooden yoke', 'Elijah\'s mantle', 'altar of 12 stones (Carmel)'],
    money: 'silver by weight (inscribed shekel weights); no coins',
    writing: 'paleo-Hebrew ink on ostraca and papyrus; scrolls (Jer 36)',
    music: ['lyres', 'pipes', 'shofar'],
    flora: ['olive', 'vine (Naboth)', 'broom tree (Elijah)', 'Carmel scrub oak', 'castor/gourd vine (Jonah)'],
    fauna: ['ravens (Elijah)', 'bears (2 Kgs 2:24)', 'lions (1 Kgs 13:24)', 'great fish (Jonah)', 'horses and chariots', 'camels (Lachish exile)'],
    traps: [...COMMON_TRAPS, 'Jezebel as a modern "painted lady" caricature', 'Nineveh drawn as Babylon', 'Assyrian impaling/flaying shown', 'Greek columns', 'coins', 'Roman crucifixion imagery'],
    rig: {available: ['Jonah ship, GreatFish, Nineveh pieces (src/jonah/)', 'head band, mantle (rig)'], missing: ['soft pointed cap (Black Obelisk)', 'hanging-end headband (Lachish Judean)', 'Assyrian soldier look (conical helmet, long scale coat, curled beard)', 'lamassu gate + Nineveh palace set', 'siege ram + ramp set', 'Iron II Judean city gate set', 'bench tomb set']},
    confidence: 'A',
  },

  babylonExile: {
    name: 'Babylon and the exile (Neo-Babylonian)',
    dates: '605–539 BC',
    period: 'Neo-Babylonian',
    stories: ['Daniel refuses the king\'s food', 'Nebuchadnezzar\'s dream', 'the fiery furnace', 'Nebuchadnezzar\'s madness', 'the writing on the wall', 'Ezekiel\'s dry bones', 'by the rivers of Babylon (Ps 137)'],
    lore: ['05_old_testament_eras.md §8', '09 §3–4 (Daniel\'s ages, icon dress)'],
    palettes: ['templeGoldPurple', 'desertTwilight'],
    light: ['harshNoon', 'torchlight', 'goldenHour'],
    evidence: ['Ishtar Gate and Processional Way (Pergamon Museum)', 'Etemenanki ziggurat foundations', 'Nebuchadnezzar\'s stamped bricks', 'Babylonian chronicles'],
    people: {appearance: 'Mesopotamian and Judean exiles: olive to brown', menHair: 'Babylonians long beards and hair; Judean exiles bearded', womenHair: 'long, veiled'},
    dress: {
      men: ['Babylonian fringed tunic + wrapped fringed shawl', 'caps/headbands', 'cylinder seal on a cord'],
      women: ['long robes, mantles'],
      children: ['short tunics'],
      elite: ['king: tall pointed cap, long robe, long staff', 'court youths (Daniel): Babylonian court robes'],
      religious: ['Marduk priests (shaved or capped)'],
    },
    military: {armour: ['scale armour', 'pointed or rounded helmets'], weapons: ['bows', 'spears', 'round shields'], units: ['Nebuchadnezzar\'s army']},
    architecture: ['mud-brick city, double walls, moats', 'Ishtar Gate: blue glazed brick with bulls and mušḫuššu dragons', 'Processional Way: ~120 striding lions on blue glazed brick', 'Etemenanki ziggurat (7 stages)', 'palace halls with plastered walls (Dan 5:5)', 'brick kilns (furnace)'],
    props: ['golden image 60×6 cubits on the plain of Dura', 'kiln furnace with a side opening', 'lampstand lighting a plaster wall', 'Temple vessels at the feast', 'lyres hung on willows'],
    money: 'silver by weight',
    writing: 'cuneiform on clay tablets; Aramaic on parchment/papyrus',
    music: ['horn, pipe, lyre, trigon, harp, bagpipe/symphonia (Dan 3:5 — identifications debated)'],
    flora: ['date palms', 'Euphrates poplars and willows', 'canals and reed beds', 'barley fields'],
    fauna: ['lions (Daniel)', 'bulls', 'horses', 'donkeys'],
    traps: [...COMMON_TRAPS, 'Arabic minarets and domes', 'Babylon as a sand-dune city (it is green and irrigated)', 'Rembrandt-style 17th-c. turbans', 'the Hanging Gardens as fact', 'a disc/halo on the fourth man in the furnace'],
    rig: {available: ['DANIEL (old, src/hell/HellScenes.tsx)', 'head phrygian (Daniel/three youths icon dress)'], missing: ['Babylonian look (fringed shawl, long curled beard, cap)', 'Ishtar Gate set (glazed-brick texture + animal friezes)', 'ziggurat set', 'kiln furnace set', 'lion rig (Asiatic lion with a walk cycle)']},
    confidence: 'A',
  },

  persian: {
    name: 'Persian period: Esther, Ezra, Nehemiah',
    dates: '539–332 BC',
    period: 'Achaemenid Persian',
    stories: ['Daniel in the lions\' den (Darius)', 'Esther before the king', 'Haman', 'Ezra reads the Law', 'Nehemiah rebuilds the walls', 'the Second Temple (515 BC)'],
    lore: ['05_old_testament_eras.md §9', '06 §8 (Yehud coins)'],
    palettes: ['templeGoldPurple', 'judeanLimestone'],
    light: ['harshNoon', 'torchlight', 'goldenHour'],
    evidence: ['Persepolis Apadana reliefs (Persian vs Median dress)', 'Susa glazed-brick archers frieze (Louvre)', 'Yehud silver coins (4th c. BC)', 'Elephantine papyri'],
    people: {appearance: 'Persians/Medes olive; Judeans Levantine', menHair: 'Persians: rounded curled beards, hair bunched at the nape', womenHair: 'long, veiled'},
    dress: {
      men: ['Persian court robe: wide pleated sleeves, belted, fluted/straight tall cap, laced shoes', 'Median riding dress: knee-length belted tunic, trousers, rounded felt cap with flaps, kandys coat', 'Judeans: tunic + mantle with tassels'],
      women: ['long robes, mantles/veils, jewellery'],
      children: ['short tunics'],
      elite: ['king: tall crenellated/fluted crown, square beard, golden sceptre, parasol, fly-whisk attendants', 'Esther: crown (Esth 2:17), purple and gold'],
      religious: ['Ezra the scribe on a wooden platform (Neh 8:4)', 'priests in linen at the rebuilt Temple'],
    },
    military: {armour: ['quilted/scale corslets under robes'], weapons: ['spears with apple-shaped butts', 'bows and quivers', 'akinakes short sword', 'wicker shields'], units: ['the Immortals (royal guard)']},
    architecture: ['Susa palace: apadana with 36 columns, double-bull capitals, glazed-brick friezes', 'royal garden court with hangings on silver rings, marble pillars, mosaic pavement (Esth 1:6)', 'Jerusalem: rubble walls rebuilt in 52 days, the modest Second Temple'],
    props: ['golden sceptre', 'signet ring (Esth 3:10)', 'decree scrolls in Aramaic', 'lots (pur)', 'gallows/pole 50 cubits (show symbolically, never a hanging)', 'Yehud coins'],
    money: 'Persian gold darics and silver sigloi; small silver Yehud coins (YHD; an owl, or a lily and a falcon) in 4th-c. Judah',
    writing: 'Aramaic (imperial), square script emerging; Old Persian cuneiform on monuments',
    music: ['harps, lyres, trumpets at court'],
    flora: ['palace gardens (pairidaeza): cypress, plane trees, water channels', 'myrtle (Esther\'s name Hadassah = myrtle)'],
    fauna: ['lions (the den)', 'Nisean horses', 'Bactrian and dromedary camels', 'mules'],
    traps: [...COMMON_TRAPS, 'Ottoman turbans', 'Esther in a belly-dancer costume', 'the "300" movie Persians', 'hoplite gear on Persians', 'a hanging shown on screen'],
    rig: {available: ['head crown, phrygian (rig)', 'WmHeadTest headwear sheet'], missing: ['Persian pleated court robe', 'fluted tall cap / tiara', 'Median trousers + flap cap look', 'Susa apadana set (double-bull capitals, glazed brick)', 'parasol + fly-whisk props']},
    confidence: 'A',
  },

  hellenistic: {
    name: 'Hellenistic period and the Maccabees',
    dates: '332–63 BC',
    period: 'Hellenistic (Ptolemaic, Seleucid, Hasmonean)',
    stories: ['the Septuagint translated', 'Eleazar and the seven brothers', 'the Maccabean revolt', 'Beth Zechariah (war elephants)', 'Temple rededication (Hanukkah)'],
    lore: ['05_old_testament_eras.md §10'],
    palettes: ['romanMarbleTerracotta', 'judeanLimestone'],
    light: ['harshNoon', 'goldenHour', 'torchlight'],
    evidence: ['1 & 2 Maccabees', 'Hellenistic city remains (Marisa painted tombs)', 'Hasmonean coins', 'Hellenistic closed lamps'],
    people: {appearance: 'Judeans Levantine; Greek/Macedonian colonists Mediterranean', menHair: 'Greeks clean-shaven; Judeans bearded', womenHair: 'Greek buns; Jewish women covered'},
    dress: {
      men: ['Judeans: tunic + mantle with tassels', 'Greeks: chiton + himation, chlamys, kausia or petasos hats'],
      women: ['chiton + himation over the head'],
      children: ['short chitons'],
      elite: ['Seleucid court: diadem (a white cloth band), purple chlamys'],
      religious: ['Hasmonean high priests', 'Temple priests in linen'],
    },
    military: {
      armour: ['bronze helmets (Thracian/Phrygian/Boeotian)', 'linen or bronze cuirass'],
      weapons: ['sarissa pike (≈ 5.5–6.5 m)', 'round shields', 'swords', 'bows'],
      units: ['phalanx', 'cavalry', 'war elephants with towers (1 Macc 6: 32 elephants)'],
    },
    architecture: ['Greek colonnades, theatres, gymnasium in Jerusalem (175 BC)', 'altar to Zeus on the Temple altar (1 Macc 1:54)', 'mikva\'ot; a few stone vessels (most are from Herod\'s time to AD 70)', 'Hasmonean fortresses'],
    props: ['Hellenistic closed mould-made lamps', 'Hasmonean bronze prutot', 'the Temple lampstand relit', 'Torah scrolls'],
    money: 'Ptolemaic/Seleucid silver tetradrachms; Hasmonean bronze prutot',
    writing: 'Greek and Aramaic; Hebrew square script; scrolls',
    music: ['harps, cymbals, lyres at the rededication (1 Macc 4:54)'],
    flora: ['as file 03 (hill country)', 'palm branches at the rededication (2 Macc 10:7)'],
    fauna: ['war elephants', 'horses', 'pigs (sacrificed in the profanation — show symbolically)'],
    traps: [...COMMON_TRAPS, 'Roman legions (Rome arrives in 63 BC)', 'togas', 'nude athletes shown', 'the "oil lasted eight days" as Scripture (later rabbinic tradition)'],
    rig: {available: ['Person rig', 'Roman/late-antique looks (sack, canon) for reference only'], missing: ['Greek chiton/himation look without tassels', 'kausia/petasos hats', 'Hellenistic helmets', 'sarissa phalanx prop', 'war elephant with tower']},
    confidence: 'B',
  },

  herodianJudea: {
    name: 'Herodian / Early Roman Judea (the Gospels)',
    dates: '37 BC–AD 70',
    period: 'Early Roman (Herodian)',
    stories: ['Annunciation', 'Nativity', 'Magi', 'Baptism', 'Galilee ministry', 'Triumphal entry', 'Last Supper', 'Gethsemane', 'trials', 'Crucifixion', 'Resurrection', 'Pentecost'],
    lore: ['01_biblical_figures_and_attire.md', '02 §1–2', '03', '04 §11–24', 'loreCast.tsx'],
    palettes: ['judeanLimestone', 'galileanGoldenHour', 'templeGoldPurple', 'candlelitUpperRoom'],
    light: ['harshNoon', 'goldenHour', 'dawn', 'moonlight', 'torchlight'],
    evidence: ['Cave of Letters and Masada textiles', 'Herodian masonry and Temple Mount', 'Capernaum, Magdala, Nazareth excavations', 'Ginosar boat', 'Caiaphas ossuary', 'Pilate stone', 'Fayum portraits (faces)'],
    people: {appearance: 'Levantine; Roman officials and auxiliaries Mediterranean', menHair: 'Judeans short-to-collar hair + moderate beards; Romans clean-shaven', womenHair: 'covered in public; girls braided'},
    dress: {
      men: ['tunic with clavi, mantle with gamma bands and tassels, belt, sandals'],
      women: ['ankle tunic, mantle over head, more colour'],
      children: ['short tunics'],
      elite: ['dyed linen, purple (Luke 16:19)', 'Herod\'s court Hellenistic'],
      religious: ['Pharisees: long tassels + small tefillin', 'priests in linen only on duty', 'High Priest per Exodus 28 (vestments in the Antonia under Rome)'],
    },
    military: {armour: ['auxiliaries: mail (lorica hamata) or scale'], weapons: ['gladius', 'spears', 'oval shields'], units: ['auxiliary cohorts', 'centurion with transverse crest and vine-stick', 'Temple guard (Levites)']},
    architecture: ['basalt Capernaum, limestone Judea', 'flat mud roofs with parapets', 'Herod\'s Temple, Royal Stoa, Antonia', 'rock-cut tombs with square plug stones (rolling stones rare)', 'synagogues with benches (Gamla, Magdala)'],
    props: ['Herodian knife-pared lamps', 'stone vessels', 'reed pen + papyrus', 'denarius, Tyrian shekel, prutah/lepton', 'Ginosar-type boat, nets', 'ossuaries'],
    money: 'denarius (Tiberius), Tyrian shekel (Temple tax), prutah/lepton',
    writing: 'Aramaic, Hebrew square script, Greek; scrolls; wax tablets',
    music: ['flutes at funerals (aulos)', 'shofar', 'Levite singers'],
    flora: ['file 03 entire'],
    fauna: ['donkeys and colt', 'fish of Galilee', 'sheep/goats', 'doves', 'rooster', 'pigs only in the Decapolis'],
    traps: [...COMMON_TRAPS, 'Leonardo Last Supper table', 'legionaries with scutum in the Gospels', 'quills', 'round rolling stone on an ordinary tomb', 'kippahs, modern prayer shawls with stripes', 'tiled roofs in Galilean villages'],
    rig: {available: ['loreCast.tsx (CHRIST, THEOTOKOS, PETER_GOSPEL, PAUL_ICON, PHARISEE, SCRIBE, SADDUCEE, CAIAPHAS, HIGH_PRIEST, TEMPLE_PRIEST, LEVITE, ESSENE, ZEALOT, HERODIAN, SAMARITAN, FISHERMAN, GALILEAN_WOMAN, ROMAN_AUXILIARY, CENTURION, PILATE)', 'Period1st.tsx (ReedPenHeld, HerodianLamp)', 'tassels, tefillin, gammadia, perizoma', 'manger, figtree, moment, joseph, forgive, hell sets', 'castPerson / castCrowd (src/characters/Casting.ts): men, women, children and elders of this era from a seed', 'children of any age (LampRig age=; Jesus at 12, Jairus\' daughter)', 'girls\' braid, long hair, bun (hairStyle braid / womanLong / bun)'], missing: ['synagogue set', 'Temple Mount hero set (D4)', 'reclining triclinium set with rig lying poses']},
    confidence: 'A',
  },

  apostolicGrecoRoman: {
    name: 'Acts and the Greco-Roman world of Paul',
    dates: 'AD 33–70',
    period: 'Early Roman Empire (Claudius, Nero)',
    stories: ['Stephen', 'Paul\'s conversion', 'Peter and Cornelius', 'Peter\'s prison escape', 'Lystra', 'Philippi jail', 'Athens Areopagus', 'Corinth', 'Ephesus riot', 'Eutychus', 'shipwreck and viper on Malta', 'Paul in Rome'],
    lore: ['07_new_testament_world_and_acts.md', '02 §3–4.1', '01 §3.5'],
    palettes: ['romanMarbleTerracotta', 'judeanLimestone', 'candlelitUpperRoom'],
    light: ['harshNoon', 'goldenHour', 'torchlight'],
    evidence: ['Fayum mummy portraits (dress, hair, faces)', 'Pompeii/Herculaneum (houses, streets)', 'Corinth bēma and Erastus inscription', 'Ephesus theatre', 'Lucian\'s Navigium (grain ship)', 'Gallio inscription (Delphi)'],
    people: {appearance: 'the whole Mediterranean: Greeks, Romans, Jews, Anatolians, Africans', menHair: 'Romans/Greeks clean-shaven short hair; philosophers and Jews bearded', womenHair: 'Julio-Claudian centre-parted waves + bun (Flavian high curls only from the 70s)'},
    dress: {
      men: ['belted tunic + paenula or sagum', 'Greeks: chiton + himation (no tassels)', 'Jews: tunic + tasselled mantle', 'toga only for formal Roman citizens'],
      women: ['tunic + stola (Roman matrons) + palla over the head', 'Greek chiton/peplos + himation'],
      children: ['short tunics; Roman boys with a bulla amulet'],
      elite: ['senators broad purple clavus, equites narrow clavus + gold ring', 'Agrippa and Bernice with pomp'],
      religious: ['temple priests with garlanded oxen (Lystra)', 'synagogue elders'],
    },
    military: {armour: ['legionary lorica segmentata or mail', 'Praetorians in Rome'], weapons: ['gladius', 'pilum', 'scutum'], units: ['soldier chained to Paul by the wrist', 'lictors with fasces at Philippi']},
    architecture: ['colonnaded streets (Antioch, Damascus Straight Street)', 'forum with bēma (Corinth)', 'Athens: complete painted Parthenon, Agora stoas, Areopagus rock', 'Ephesus: Artemision, theatre', 'Roman insulae with upper rooms', 'Via Egnatia, Via Appia', 'grain ships, harbours (Puteoli)'],
    props: ['Alexandrian grain ship (square mainsail + artemon, two steering oars, ship\'s boat, anchors, sounding lead)', 'silver shrines of Artemis', 'magic scrolls burned', 'stocks in the inner prison', 'basket over the wall', 'Roman milestones', 'wax tablets and scrolls'],
    money: 'denarius, sestertius, as; local Greek civic bronzes',
    writing: 'Greek letters on papyrus dictated to a scribe (Tertius, Rom 16:22), Paul signs in large letters (Gal 6:11)',
    music: ['aulos, lyre, kithara, tambourine at Greek festivals'],
    flora: ['olives, vines, plane trees, Mediterranean pines in Anatolia/Greece, cypresses', 'Malta scrub'],
    fauna: ['viper (Malta)', 'oxen with garlands', 'mules and donkeys on roads', 'gulls'],
    traps: [...COMMON_TRAPS, 'Colosseum (AD 80), Arch of Titus (81), Library of Celsus (c. 117), Pantheon dome (c. 125)', 'Athens drawn as white ruins', 'bearded Roman officials before Hadrian', 'galleys/central stern rudder for a merchant ship', 'codex books and quills for Paul', 'slaves in chains'],
    rig: {available: ['ROMAN_AUXILIARY, CENTURION, PILATE', 'PAUL_ICON', 'castPerson / castCrowd (src/characters/Casting.ts): men, women, children and elders of this era from a seed (Greeks, Romans, Judeans, Africans)', 'Jonah Ship (Phoenician, OT-era)', 'Santa Myra harbour town (src/santa/SantaMyra.tsx — Lycian, 4th c. but reusable shapes)'], missing: ['Roman grain ship (big, square sail + artemon, two steering oars)', 'Roman stola with shoulder straps (the cast helper gives tunic + palla + bun)', 'toga look', 'lictor + fasces', 'Athens Acropolis/Agora set', 'Ephesus theatre set', 'Greco-Roman city street kit (colonnade, shops, fountain)']},
    confidence: 'A',
  },

  revelationVision: {
    name: 'Revelation and visions (symbolic register)',
    dates: 'c. AD 95 (traditional, under Domitian) or 60s',
    period: 'vision — not a historical place',
    stories: ['John on Patmos', 'the seven churches', 'the throne room', 'the Lamb and the scroll', 'the four horsemen', 'the woman and the dragon', 'New Jerusalem'],
    lore: ['07_new_testament_world_and_acts.md §6–7', '09 §4'],
    palettes: ['templeGoldPurple', 'catacombTorchlight', 'desertTwilight'],
    light: ['dawn', 'torchlight'],
    evidence: ['the text (Rev 1–22; Daniel, Ezekiel, Zechariah)', 'Athonite Apocalypse frescoes (Dionysiou, Xenophontos, 16th c.)', 'Beatus Apocalypse manuscripts (10th c.)'],
    people: {appearance: 'John: an old man (JOHN_ELDER)', menHair: 'white', womenHair: '—'},
    dress: {men: ['John: tunic + himation'], women: [], children: [], elite: ['24 elders in white with gold crowns'], religious: ['Christ in a long robe with a gold sash (Rev 1:13)']},
    military: {armour: [], weapons: ['the sword of the word = a line of light, never a blade from a mouth'], units: ['four horsemen (white, red, black, pale horses)']},
    architecture: ['throne of light with a sea of glass', 'New Jerusalem: a cube of light, 12 pearl gates, jasper walls, river and tree of life', 'Patmos: rocky island, cave (tradition)'],
    props: ['scroll with seven seals', 'seven golden lampstands', 'censers', 'trumpets', 'bowls'],
    money: '—',
    writing: 'the scroll; John writing on Patmos',
    music: ['harps (kitharas) of the elders', 'trumpets'],
    flora: ['tree of life (Rev 22:2)'],
    fauna: ['the Lamb (standing, in light)', 'four living creatures (lion, ox, man, eagle; winged)', 'horses', 'eagle', 'locusts (symbolic, silhouettes)', 'dragon and beasts (silhouettes and shadow only)'],
    traps: [...COMMON_TRAPS, 'literal horror creatures', 'a sword coming out of a mouth, burning pupils on a face', 'the harlot sexualised', 'modern barcodes/microchips for the mark', 'stating one interpretation of 666/144,000 as fact', 'a medieval castle or modern skyline for New Jerusalem'],
    rig: {available: ['JOHN_ELDER (loreCast)', 'icon-card styles (IconCard)', 'pro-vfx light kit'], missing: ['vision register look (gold-ground panel / manuscript treatment) as a reusable wrapper', 'Lamb rig (standing lamb)', 'four living creatures icon set', 'throne-of-light set']},
    confidence: 'C',
  },

  earlyChurch: {
    name: 'Early Church (2nd–3rd centuries)',
    dates: 'AD 100–312',
    period: 'Middle Roman Empire',
    stories: ['Ignatius on the way to Rome', 'Polycarp\'s martyrdom (86 years)', 'Justin Martyr', 'Perpetua and Felicity', 'catacombs', 'Dura-Europos house church', 'Decian persecution', 'Diocletian\'s persecution'],
    lore: ['07_new_testament_world_and_acts.md §8', '02 §4.2–4.3'],
    palettes: ['catacombTorchlight', 'romanMarbleTerracotta', 'candlelitUpperRoom'],
    light: ['torchlight', 'harshNoon', 'goldenHour'],
    evidence: ['Dura-Europos house church and synagogue frescoes (c. 232–256)', 'catacomb frescoes (Callixtus, Priscilla)', 'Martyrdom of Polycarp', 'libelli papyri (250)', 'Fayum portraits'],
    people: {appearance: 'Mediterranean variety', menHair: 'beards fashionable from Hadrian on', womenHair: 'veiled in church; Severan wigs/waves for the rich'},
    dress: {
      men: ['long-sleeved tunics with clavi', 'philosopher\'s pallium (Justin)'],
      women: ['tunic + palla/veil'],
      children: ['tunics'],
      elite: ['Roman officials in tunic + toga or military cloak'],
      religious: ['bishops in ordinary good clothes (no vestments yet)', 'orans prayer posture'],
    },
    military: {armour: ['mail, scale, early ridge helmets later'], weapons: ['spatha (longer sword)', 'oval shields'], units: ['Roman garrison', 'arena guards']},
    architecture: ['house churches (Dura: hall + baptistery with canopied font)', 'catacombs in tufa: loculi, arcosolia, cubicula, light shafts', 'arenas and stadiums (shown from outside/silhouettes)'],
    props: ['terracotta lamps with Chi-Rho/Good Shepherd (Chi-Rho mostly after 312)', 'fish, anchor, dove symbols', 'codex Gospels (codex spreads in the 2nd–3rd c.)', 'libellus certificate'],
    money: 'denarius (debased), antoninianus',
    writing: 'codex and scroll; Greek and Latin',
    music: ['psalms sung unaccompanied'],
    flora: ['Mediterranean'],
    fauna: ['arena beasts shown only as shadows/roars', 'doves'],
    traps: [...COMMON_TRAPS, 'crucifixes with a dead Christ', 'mitres, vestments', 'pews and organs', 'the Colosseum as the default martyr site', 'catacombs as secret everyday churches (myth)'],
    rig: {available: ['catacombTorchlight palette', 'canon/sack late-Roman looks for reference'], missing: ['Dura house-church set', 'catacomb corridor set (check existing Blender library)', 'philosopher\'s pallium look', 'arena exterior set']},
    confidence: 'A',
  },

  imperialChurch: {
    name: 'Imperial Church (4th–5th centuries)',
    dates: 'AD 312–500',
    period: 'Late Roman / Early Byzantine',
    stories: ['Constantine and the Chi-Rho', 'Nicaea 325', 'Athanasius', 'Basil and the Cappadocians', 'Chrysostom', 'Antony and the Desert Fathers', 'Augustine', 'Simeon Stylites', 'Chalcedon 451', 'St Nicholas'],
    lore: ['07_new_testament_world_and_acts.md §8', '02 §4.4–4.5', 'CLAUDE.md Historical accuracy + Church Fathers list'],
    palettes: ['romanMarbleTerracotta', 'templeGoldPurple', 'candlelitUpperRoom', 'desertTwilight'],
    light: ['harshNoon', 'torchlight', 'goldenHour'],
    evidence: ['Constantinian basilicas (Lateran, Old St Peter\'s, Holy Sepulchre, Nativity)', 'Santa Pudenziana mosaic (c. 400)', 'late-Roman tunic finds from Egypt (roundels, clavi)', 'missorium of Theodosius'],
    people: {appearance: 'Mediterranean variety', menHair: 'Fathers bearded per icons; emperors clean-shaven (Constantine) until later', womenHair: 'veiled'},
    dress: {
      men: ['long-sleeved tunics with clavi and roundels (orbiculi)', 'trousers acceptable now', 'chlamys with tablion for officials'],
      women: ['long tunics, palla/maphorion veils'],
      children: ['tunics'],
      elite: ['imperial pearl diadem, chlamys with tablion (rig imperial)'],
      religious: ['named saints: bare-headed, plain phelonion + omophorion (icon look); unnamed bishops before 400: plain long tunic and cloak, no band', 'monks: melote, koukoulion hood, belt, staff'],
    },
    military: {armour: ['ridge helmets', 'mail', 'oval painted shields'], weapons: ['spatha', 'spears', 'plumbatae'], units: ['Pannonian pillbox caps for soldiers off duty', 'labarum standard with Chi-Rho']},
    architecture: ['basilica: nave + aisles, clerestory, apse with semi-dome, ciborium, atrium', 'octagonal baptisteries with sunken fonts', 'Constantinople: Theodosian walls (413)', 'desert lavras and cells'],
    props: ['polykandela hanging lamps', 'codices (Gospels)', 'censers', 'Chi-Rho labarum', 'solidus coins'],
    money: 'gold solidus, bronze folles',
    writing: 'codex; Greek, Latin, Syriac, Coptic',
    music: ['unaccompanied chant, antiphonal psalmody'],
    flora: ['Mediterranean; Egyptian desert for monks'],
    fauna: ['lions in Desert-Father stories (Gerasimus — later tradition)', 'camels in Egypt and Syria'],
    traps: [...COMMON_TRAPS, 'mitres on bishops', 'Gothic arches, steeples', 'onion domes', 'domes on 4th-c. basilicas', 'polystavrion as historical fact (icon convention)'],
    rig: {available: ['cast.tsx Fathers (Basil, Gregory, Chrysostom, Athanasius, Nicholas, Anthony, Ephrem)', 'bishop, phelonion, omophorion, melote, imperial (rig)', 'canon NicaeaScene, CouncilHall', 'Blender church nave set'], missing: ['late-Roman tunic roundels as a rig option', 'Pannonian cap', 'desert lavra set', 'Simeon\'s pillar']},
    confidence: 'A',
  },
};

/** Common story → era lookup (lower-case keywords). Extend as videos are made. */
export const STORY_ERA: Record<string, EraKey> = {
  creation: 'primeval', eden: 'primeval', noah: 'primeval', flood: 'primeval', babel: 'primeval', methuselah: 'primeval',
  abraham: 'patriarchs', isaac: 'patriarchs', jacob: 'patriarchs', rebekah: 'patriarchs', sodom: 'patriarchs',
  joseph_egypt: 'egyptNewKingdom', moses: 'egyptNewKingdom', exodus: 'egyptNewKingdom', plagues: 'egyptNewKingdom', passover: 'egyptNewKingdom', red_sea: 'egyptNewKingdom',
  sinai: 'wilderness', tabernacle: 'wilderness', golden_calf: 'wilderness', manna: 'wilderness', balaam: 'wilderness',
  jericho: 'conquestJudges', rahab: 'conquestJudges', gideon: 'conquestJudges', samson: 'conquestJudges', deborah: 'conquestJudges', ruth: 'conquestJudges', samuel: 'conquestJudges',
  saul: 'unitedMonarchy', david: 'unitedMonarchy', goliath: 'unitedMonarchy', solomon: 'unitedMonarchy', bathsheba: 'unitedMonarchy', sheba: 'unitedMonarchy',
  elijah: 'dividedKingdoms', elisha: 'dividedKingdoms', carmel: 'dividedKingdoms', jonah: 'dividedKingdoms', isaiah: 'dividedKingdoms', hezekiah: 'dividedKingdoms', jeremiah: 'dividedKingdoms', naaman: 'dividedKingdoms',
  daniel: 'babylonExile', furnace: 'babylonExile', nebuchadnezzar: 'babylonExile', ezekiel: 'babylonExile', belshazzar: 'babylonExile',
  lions_den: 'persian', esther: 'persian', nehemiah: 'persian', ezra: 'persian',
  maccabees: 'hellenistic', hanukkah: 'hellenistic', septuagint: 'hellenistic',
  nativity: 'herodianJudea', magi: 'herodianJudea', gospels: 'herodianJudea', crucifixion: 'herodianJudea', resurrection: 'herodianJudea', pentecost: 'herodianJudea',
  acts: 'apostolicGrecoRoman', paul: 'apostolicGrecoRoman', shipwreck: 'apostolicGrecoRoman', athens: 'apostolicGrecoRoman', ephesus: 'apostolicGrecoRoman',
  revelation: 'revelationVision', patmos: 'revelationVision',
  polycarp: 'earlyChurch', catacombs: 'earlyChurch', martyrs: 'earlyChurch', ignatius: 'earlyChurch',
  constantine: 'imperialChurch', nicaea: 'imperialChurch', athanasius: 'imperialChurch', basil: 'imperialChurch', chrysostom: 'imperialChurch', nicholas: 'imperialChurch', desert_fathers: 'imperialChurch',
};

/** The preset for an era. */
export const eraPreset = (key: EraKey): EraPreset => ERA_PRESETS[key];

/** Guess an era from free text (a title or script line). Returns undefined when no keyword matches. */
export const eraForText = (text: string): EraKey | undefined => {
  const t = text.toLowerCase().replace(/['’]/g, '');
  for (const [kw, era] of Object.entries(STORY_ERA)) {
    if (t.includes(kw.replace(/_/g, ' '))) return era;
  }
  return undefined;
};

/** The full trap checklist for an era (era-specific traps include the channel-wide COMMON_TRAPS). */
export const eraTraps = (key: EraKey): string[] => ERA_PRESETS[key].traps;

/** Every missing rig/set asset across all eras, de-duplicated — the build backlog
    (prioritised in docs/research/2026-12-18_UPGRADE/05_BIBLICAL_ACCURACY.md §5). */
export const missingAssets = (): {era: EraKey; asset: string}[] =>
  (Object.keys(ERA_PRESETS) as EraKey[]).flatMap((era) => ERA_PRESETS[era].rig.missing.map((asset) => ({era, asset})));
