/* IMMERSION DENSITY PLANNER — how much life a shot should have, and what kind (living-world kit, 2026-12-18; owner: "an
   appropriate amount of scenery, background and people depending on where someone is … claude [must] accurately gauge how and when
   to implement the appropriate scenes, extras, bystanders, structures, items, details, movements").

   Give it the PLACE, the HOUR, the MOOD of the beat, the SHOT SIZE and what the shot is FOR → it returns how many extras (near /
   mid / far), how often someone crosses, how many standing groups, which animals, which passive movers (boats, birds, smoke,
   laundry…), which set dressing, how fast the background may move, how close extras may come — and, just as important, when to
   add NOTHING (`quiet: true` + the reason). Pure and deterministic; it decides counts, the scene decides positions.

   Sources (docs/research/MASTERY_2026-12/04_LIVING_WORLDS.md): DGA "Setting Background" (purpose for every cross, counter-crosses,
   islands of people, "the longer the lens, the fewer the BG needed and slower movements", closer BG = smaller, slower moves, tone
   of the scene decides the BG); Moussaïd et al. 2010 PLoS ONE (55–70 % of pedestrians walk in groups of 2–4; groups walk slower);
   Kendon's F-formation (standing groups face a shared centre); Rosenholtz et al. 2007 (clutter = feature congestion: the subject
   must stay the least congested, highest-contrast thing); the period evidence in src/lore/02, 06, 07, 08. */

export type PlaceKind =
  | 'cityStreet' | 'market' | 'cityGate' | 'harbour' | 'shore' | 'lakeBoat' | 'village' | 'well' | 'fieldRoad'
  | 'pasture' | 'wilderness' | 'hillside' | 'templeCourt' | 'houseInterior' | 'courtyard' | 'synagogue' | 'palace'
  | 'garden' | 'tombGarden' | 'golgotha' | 'battlefield' | 'nightTown';
export type Hour = 'dawn' | 'morning' | 'noon' | 'afternoon' | 'dusk' | 'night';
export type Mood = 'ordinary' | 'festive' | 'tense' | 'sacred' | 'grief' | 'intimate' | 'danger' | 'awe';
export type ShotSize = 'ECU' | 'CU' | 'MCU' | 'MS' | 'FS' | 'WS' | 'EWS';
export type ShotPurpose = 'dialogue' | 'action' | 'establishing' | 'prayer' | 'miracle' | 'reaction' | 'insert';
export type Level = 'none' | 'trace' | 'light' | 'medium' | 'busy';

export type ExtraRole =
  | 'man' | 'woman' | 'elder' | 'child' | 'fisherman' | 'vendor' | 'buyer' | 'porter' | 'waterCarrier' | 'shepherd'
  | 'pharisee' | 'scribe' | 'priest' | 'levite' | 'soldier' | 'traveller' | 'beggar' | 'pilgrim' | 'mourner' | 'watchman' | 'farmer';
export type AnimalKind = 'donkey' | 'sheep' | 'goat' | 'dog' | 'chicken' | 'pigeon' | 'sparrow' | 'gull' | 'heron' | 'kite' | 'raven' | 'camel' | 'ox' | 'swift';
export type MoverKind =
  | 'boatSail' | 'boatOars' | 'merchantShip' | 'ovenSmoke' | 'altarSmoke' | 'laundry' | 'awning' | 'banner' | 'cart'
  | 'donkeyLed' | 'flockDrift' | 'netsDrying' | 'netCast' | 'grassWind' | 'treeSway' | 'dust' | 'heatShimmer' | 'mist'
  | 'lampFlicker' | 'torch' | 'cloudDrift' | 'lightShafts' | 'waterSparkle' | 'shoreSwash' | 'birdFlock' | 'farWalkers';

export type DensityPlan = {
  place: PlaceKind; hour: Hour; mood: Mood; shot: ShotSize; purpose: ShotPurpose;
  level: Level;
  /** true = emptiness IS the point: add no extras (the reason is in `why`) */
  quiet: boolean;
  why: string[];
  /** visible people in frame at once (besides the story's characters), by depth band */
  extras: {near: number; mid: number; far: number};
  /** background crosses per minute (people entering/leaving frame) */
  crossesPerMin: number;
  /** share of walkers in groups of 2–3 (Moussaïd 2010: 0.55–0.7 in streets) */
  groupShare: number;
  /** standing groups (talkers, vendors' customers, listeners) */
  standingGroups: number;
  roles: [ExtraRole, number][];
  animals: [AnimalKind, number][];
  movers: MoverKind[];
  dressing: string[];
  /** how many background things may MOVE at once (motion budget so the subject still wins) */
  maxMoving: number;
  /** background speed factor (1 = normal life; < 1 calmer for intimate/sacred beats, long lenses, close shots) */
  speedK: number;
  /** extras keep at least this many metres behind the subjects (DGA: closer BG = smaller, slower moves) */
  minBehindM: number;
  /** a clear zone around the subjects' faces where nothing crosses (fractions of the frame: x0 y0 x1 y1) */
  keepClear: [number, number, number, number];
  /** depth of field hint: 'deep' (everything readable) or 'shallow' (background soft — CU/MCU) */
  focus: 'deep' | 'shallow';
  notes: string[];
};

type PlaceRow = {
  /** typical life level at mid-morning on an ordinary day in a WS */
  base: number;          // 0..4
  roles: [ExtraRole, number][];
  animals: [AnimalKind, number][];
  movers: MoverKind[];
  dressing: string[];
  /** hour multipliers (people), default HOUR_K */
  hourK?: Partial<Record<Hour, number>>;
  /** roles added/stressed at an hour */
  hourRoles?: Partial<Record<Hour, [ExtraRole, number][]>>;
  hourMovers?: Partial<Record<Hour, MoverKind[]>>;
  group?: number;
  standing?: number;     // standing groups in a WS
  notes?: string[];
};

/** People by hour in a 1st-century Levantine town (heat at noon, markets in the morning, home by dusk, almost nobody at night). */
const HOUR_K: Record<Hour, number> = {dawn: 0.35, morning: 1.0, noon: 0.55, afternoon: 0.8, dusk: 0.6, night: 0.08};
const LEVEL_PEOPLE = [0, 2, 6, 13, 24];   // visible people in a WS by base level 0..4

export const PLACES: Record<PlaceKind, PlaceRow> = {
  cityStreet: {base: 3, group: 0.6, standing: 1,
    roles: [['man', 4], ['woman', 3], ['elder', 1], ['child', 1.5], ['porter', 1], ['waterCarrier', 1], ['pharisee', 0.4], ['soldier', 0.25], ['beggar', 0.3]],
    animals: [['donkey', 1], ['dog', 0.6], ['pigeon', 3], ['sparrow', 2], ['chicken', 0.6]],
    movers: ['laundry', 'awning', 'ovenSmoke', 'cloudDrift', 'birdFlock'],
    dressing: ['flat roofs with parapets', 'outside stairs', 'beam ends under the roof line', 'small high windows + shutters', 'low doors with lintels',
      'storage jars by doors', 'baskets', 'a drain channel in the street', 'steps (Jerusalem is hilly)', 'a lamp niche', 'worn threshold stones'],
    hourRoles: {dawn: [['waterCarrier', 3], ['porter', 1.5]], dusk: [['man', 2], ['child', 2]], night: [['watchman', 1]]},
    hourMovers: {dusk: ['lampFlicker'], night: ['lampFlicker', 'torch']},
    notes: ['Jerusalem streets are narrow (2–3 m lanes, stepped streets); keep walkers on the street line, never on walls.']},
  market: {base: 4, group: 0.7, standing: 3,
    roles: [['vendor', 3], ['buyer', 4], ['woman', 3], ['man', 2], ['porter', 1.5], ['child', 1.5], ['elder', 1], ['soldier', 0.3], ['beggar', 0.4]],
    animals: [['donkey', 1.5], ['pigeon', 3], ['chicken', 1.5], ['sheep', 0.8], ['dog', 0.5]],
    movers: ['awning', 'banner', 'donkeyLed', 'ovenSmoke', 'birdFlock', 'cloudDrift'],
    dressing: ['wooden stalls with cloth awnings', 'baskets of figs/olives/grain', 'amphorae and jars', 'a balance with stone weights', 'bolts of cloth',
      'a fish table (Galilee)', 'pottery stacks', 'bread on boards', 'sacks', 'a coin dish'],
    hourK: {morning: 1.15, noon: 0.6, afternoon: 0.75, dusk: 0.35, night: 0},
    notes: ['Busiest in the morning. Vendors stand behind their stalls (never walk off), buyers face the stall, haggling = talkers group.']},
  cityGate: {base: 3, group: 0.55, standing: 2,
    roles: [['elder', 3], ['man', 3], ['traveller', 2], ['porter', 1], ['beggar', 1.2], ['woman', 1.5], ['soldier', 0.6], ['vendor', 1]],
    animals: [['donkey', 2], ['camel', 0.4], ['sheep', 1], ['dog', 0.5], ['pigeon', 1]],
    movers: ['donkeyLed', 'dust', 'banner', 'cloudDrift', 'birdFlock'],
    dressing: ['the gate passage (thick walls, a wooden door leaf with bronze bands)', 'stone benches for the elders (Ruth 4:1)', 'a beggar\'s mat',
      'packs and bundles', 'a trough', 'wheel/hoof ruts'],
    notes: ['The gate is court and market: elders SIT on benches; travellers enter/leave THROUGH it (path into depth, back views going in).']},
  harbour: {base: 3, group: 0.4, standing: 2,
    roles: [['fisherman', 3], ['porter', 2.5], ['man', 2], ['vendor', 1], ['woman', 1], ['child', 0.8], ['soldier', 0.3]],
    animals: [['gull', 4], ['dog', 0.5], ['donkey', 0.6]],
    movers: ['merchantShip', 'boatSail', 'boatOars', 'netsDrying', 'waterSparkle', 'birdFlock', 'cloudDrift', 'banner'],
    dressing: ['quay blocks with a coping', 'mooring bollards + ropes', 'amphorae stacks', 'coiled ropes', 'nets on racks', 'baskets of fish', 'oars',
      'a crane or ramp', 'boats drawn up'],
    hourMovers: {dawn: ['boatOars', 'mist'], dusk: ['lampFlicker']},
    notes: ['Boats always IN the water (half the hull under), rocking with buoyancy(); something moves on the water in every WS.']},
  shore: {base: 2, group: 0.35, standing: 1,
    roles: [['fisherman', 4], ['child', 1], ['woman', 1], ['man', 1], ['traveller', 0.5]],
    animals: [['gull', 3], ['heron', 0.6], ['sparrow', 0.5], ['dog', 0.3]],
    movers: ['boatSail', 'boatOars', 'netsDrying', 'shoreSwash', 'waterSparkle', 'birdFlock', 'cloudDrift', 'grassWind'],
    dressing: ['basalt pebbles and boulders (Galilee)', 'a beached boat', 'nets spread to dry or being mended (Mark 1:19)', 'baskets', 'a small fire of coals (John 21:9)',
      'reeds at the water line', 'oars leaning'],
    hourRoles: {dawn: [['fisherman', 5]]},
    hourMovers: {dawn: ['boatOars', 'mist'], night: ['torch']},
    notes: ['Fishing on Galilee is mostly at NIGHT (Luke 5:5, John 21:3): at dawn boats come IN and nets are washed/mended on the shore.']},
  lakeBoat: {base: 1, group: 0, standing: 0,
    roles: [['fisherman', 1]],
    animals: [['gull', 2]],
    movers: ['boatSail', 'waterSparkle', 'birdFlock', 'cloudDrift'],
    dressing: ['the far shore with hills + a town', 'another boat far off (Mark 4:36 "other boats were with Him")'],
    notes: ['On the water the "extras" are other boats and birds; the far shore must show towns and hills, never an empty line.']},
  village: {base: 2, group: 0.45, standing: 1,
    roles: [['woman', 3], ['child', 2], ['elder', 1.5], ['man', 1.5], ['farmer', 1], ['waterCarrier', 1], ['shepherd', 0.5]],
    animals: [['chicken', 2], ['goat', 1.5], ['donkey', 1], ['dog', 0.6], ['sparrow', 2], ['pigeon', 1]],
    movers: ['ovenSmoke', 'laundry', 'flockDrift', 'treeSway', 'cloudDrift', 'birdFlock'],
    dressing: ['courtyard walls', 'a tabun oven (0.6–0.8 m)', 'a hand mill', 'storage jars', 'flax/figs drying on roofs (Josh 2:6)', 'a ladder or outside stair',
      'a loom with weights', 'olive trees', 'terrace walls', 'a threshing floor on a rise'],
    hourRoles: {dawn: [['waterCarrier', 3], ['shepherd', 1.5]], morning: [['woman', 2]], dusk: [['shepherd', 1.5], ['farmer', 1.5]]},
    notes: ['Women grind at dawn, carry water from the spring; men are mostly in the fields by day — a village street by day is women, children, elders.']},
  well: {base: 2, group: 0.4, standing: 1,
    roles: [['woman', 4], ['waterCarrier', 3], ['child', 1], ['shepherd', 0.8], ['traveller', 0.5]],
    animals: [['sheep', 1.5], ['goat', 1], ['donkey', 0.8], ['camel', 0.3], ['sparrow', 1.5]],
    movers: ['flockDrift', 'treeSway', 'cloudDrift', 'birdFlock'],
    dressing: ['a stone well-head with a cover stone (Gen 29:2)', 'a rope and leather bucket', 'a stone trough', 'water jars', 'wet stones around the rim'],
    hourK: {dawn: 1.2, morning: 0.8, noon: 0.15, afternoon: 0.4, dusk: 1.1, night: 0},
    notes: ['Women draw water morning and EVENING (Gen 24:11); at NOON the well is nearly empty — that is the point of John 4:6–7.']},
  fieldRoad: {base: 1, group: 0.5, standing: 0,
    roles: [['traveller', 3], ['farmer', 2], ['shepherd', 1], ['pilgrim', 1], ['woman', 1]],
    animals: [['donkey', 1.5], ['sheep', 1], ['ox', 0.6], ['sparrow', 1.5], ['kite', 0.5]],
    movers: ['donkeyLed', 'flockDrift', 'grassWind', 'dust', 'cloudDrift', 'birdFlock', 'farWalkers'],
    dressing: ['dry-stone field walls', 'a milestone (Roman roads, late 1st c.)', 'olive and fig trees', 'a watchtower in a vineyard', 'terraces', 'a far village'],
    hourK: {noon: 0.4, night: 0},
    notes: ['A road is only alive if something travels it: one far traveller + donkey, or a shepherd on the far slope, is enough.']},
  pasture: {base: 1, group: 0, standing: 0,
    roles: [['shepherd', 3], ['child', 0.5]],
    animals: [['sheep', 6], ['goat', 3], ['dog', 0.5], ['kite', 0.4]],
    movers: ['flockDrift', 'grassWind', 'cloudDrift', 'birdFlock'],
    dressing: ['a stone sheepfold with a narrow gate', 'rocks', 'thorn bushes', 'a cistern'],
    notes: ['Shepherds LEAD from the front (John 10:4); the flock drifts and grazes in clumps, never marching in rows.']},
  wilderness: {base: 0, group: 0, standing: 0,
    roles: [['traveller', 1]],
    animals: [['kite', 1], ['raven', 0.6]],
    movers: ['dust', 'heatShimmer', 'cloudDrift', 'birdFlock'],
    dressing: ['rock shelves and wadis', 'broom bushes, acacia', 'scree', 'far ridges in haze'],
    notes: ['Emptiness is the meaning (temptation, Elijah, John the Baptist): add MOTION (dust, heat, one circling bird), not people.']},
  hillside: {base: 2, group: 0.4, standing: 2,
    roles: [['man', 3], ['woman', 2.5], ['child', 1.5], ['elder', 1]],
    animals: [['sparrow', 2], ['sheep', 0.5]],
    movers: ['grassWind', 'treeSway', 'cloudDrift', 'birdFlock'],
    dressing: ['spring flowers in clumps (anemones, chamomile)', 'basalt/limestone outcrops', 'olive trees', 'the lake below (Galilee)'],
    notes: ['A teaching crowd SITS in clumps (Mark 6:39–40 "in groups of hundreds and fifties") facing the speaker; few walk.']},
  templeCourt: {base: 4, group: 0.6, standing: 3,
    roles: [['pilgrim', 4], ['man', 3], ['woman', 2], ['priest', 1], ['levite', 1], ['pharisee', 1], ['scribe', 0.8], ['vendor', 1], ['elder', 1], ['soldier', 0.2]],
    animals: [['pigeon', 3], ['sheep', 1], ['ox', 0.4]],
    movers: ['altarSmoke', 'birdFlock', 'banner', 'cloudDrift', 'lightShafts'],
    dressing: ['Herodian paving', 'double colonnades (stoas) with cedar ceilings', 'the soreg balustrade', 'dove cages and money tables (Court of the Gentiles)',
      'the sanctuary white-and-gold beyond the inner walls'],
    hourK: {dawn: 0.5, noon: 0.8, dusk: 0.5, night: 0},
    notes: ['A column of altar smoke rises above the inner walls whenever the sacrifices run (morning and afternoon Tamid).']},
  houseInterior: {base: 1, group: 0, standing: 0,
    roles: [['woman', 1], ['child', 1], ['elder', 0.5]],
    animals: [['chicken', 0.3]],
    movers: ['lampFlicker', 'lightShafts', 'dust'],
    dressing: ['wall niches with lamps', 'rolled sleeping mats', 'storage jars', 'baskets', 'a loom', 'a hand mill', 'a low table/mat for meals', 'a lampstand'],
    notes: ['Interiors live through LIGHT motion (lamp flicker, a dust shaft from the door), not through extras. Max 1–2 family members in the back.']},
  courtyard: {base: 1, group: 0, standing: 1,
    roles: [['woman', 2], ['child', 1.5], ['elder', 1]],
    animals: [['chicken', 2], ['goat', 0.8], ['sparrow', 1.5]],
    movers: ['ovenSmoke', 'laundry', 'treeSway', 'cloudDrift'],
    dressing: ['a tabun oven', 'a hand mill', 'a fig or olive tree', 'jars', 'a ladder to the roof', 'a cistern mouth'],
    notes: []},
  synagogue: {base: 2, group: 0, standing: 0,
    roles: [['man', 3], ['elder', 2], ['scribe', 0.5], ['pharisee', 0.6]],
    animals: [],
    movers: ['lightShafts', 'dust'],
    dressing: ['stepped stone benches on 3–4 sides (Magdala)', 'columns', 'a reading table', 'scroll chest', 'oil lamps'],
    notes: ['People SIT on the benches and stay put; life = small head turns and listening (crowdAt), not walking.']},
  palace: {base: 2, group: 0.2, standing: 1,
    roles: [['soldier', 2], ['man', 1], ['scribe', 1]],
    animals: [],
    movers: ['banner', 'lampFlicker', 'lightShafts'],
    dressing: ['frescoed panels', 'geometric mosaic floors (Jewish: no images)', 'columns', 'a dais', 'braziers'],
    notes: ['Guards stand still at posts (only a weight shift); servants cross on purpose (carrying something).']},
  garden: {base: 0, group: 0, standing: 0,
    roles: [], animals: [['sparrow', 1.5]], movers: ['treeSway', 'grassWind', 'cloudDrift', 'birdFlock'],
    dressing: ['olive trees', 'an oil press', 'terrace walls', 'rocks'],
    notes: ['Gethsemane is a garden of olives at night with a Passover full moon: no extras; the sleeping disciples are story characters.']},
  tombGarden: {base: 0, group: 0, standing: 0,
    roles: [], animals: [['sparrow', 0.8]], movers: ['mist', 'lightShafts', 'treeSway', 'grassWind'],
    dressing: ['the rock face with the hewn tomb facade', 'the stone in its channel', 'garden plants', 'dew'],
    notes: ['Resurrection morning: emptiness and stillness are the message — no extras, at most one bird and slow mist/light.']},
  golgotha: {base: 3, group: 0, standing: 3,
    roles: [['man', 2], ['soldier', 2], ['mourner', 2], ['woman', 2], ['pharisee', 1], ['traveller', 1]],
    animals: [['raven', 0.5]],
    movers: ['cloudDrift', 'dust', 'banner'],
    dressing: ['the road outside the wall with passers-by (Mark 15:29)', 'the city wall + gate behind', 'quarry rock', 'the titulus'],
    notes: ['Passers-by on the road (Mark 15:29) are RIGHT here; the women stand at a distance (Mark 15:40). When He dies, everyone stops.']},
  battlefield: {base: 4, group: 0, standing: 2,
    roles: [['soldier', 6]], animals: [['raven', 0.5], ['kite', 0.5]], movers: ['banner', 'dust', 'cloudDrift'],
    dressing: ['camp tents on the far slopes', 'campfire smoke', 'standards', 'the valley floor with a brook'],
    notes: ['Armies are not rows of identical people: vary height, spacing, gear; tents + smoke behind them make a camp.']},
  nightTown: {base: 0.5, group: 0.3, standing: 0,
    roles: [['watchman', 2], ['man', 1]],
    animals: [['dog', 1.5]],
    movers: ['lampFlicker', 'torch', 'ovenSmoke'],
    dressing: ['dark doors', 'a few lamp-lit windows (dim, warm)', 'moonlit roof edges', 'a dog by a wall'],
    hourK: {dusk: 4, night: 1, dawn: 1},
    notes: ['Night = few lit windows, one or two people with a lamp/torch, a dog — stillness with small warm flickers.']},
};

const MOOD_K: Record<Mood, number> = {ordinary: 1, festive: 1.6, tense: 0.75, sacred: 0.35, grief: 0.45, intimate: 0.4, danger: 0.55, awe: 0.7};
const SHOT_K: Record<ShotSize, number> = {ECU: 0, CU: 0.12, MCU: 0.3, MS: 0.55, FS: 0.8, WS: 1, EWS: 1.25};
const PURPOSE_K: Record<ShotPurpose, number> = {dialogue: 0.8, action: 0.6, establishing: 1.15, prayer: 0.25, miracle: 0.6, reaction: 0.7, insert: 0};

/** The planner. `story`: words that make a beat quiet ("alone", "prayed", "died", "wept"…) can be passed as `solitary: true`. */
export function planDensity(o: {place: PlaceKind; hour: Hour; mood?: Mood; shot: ShotSize; purpose?: ShotPurpose;
  /** the text says he/she was alone, or withdrew to pray, or it is the moment of death */
  solitary?: boolean;
  /** Sabbath: no work, no carrying (Jer 17:21) — markets closed, people walk to the synagogue */
  sabbath?: boolean;
  /** a festival (Passover, Tabernacles) — Jerusalem swells with pilgrims */
  festival?: boolean;
  weather?: 'clear' | 'wind' | 'rain' | 'storm' | 'heat';
}): DensityPlan {
  const P = PLACES[o.place], mood = o.mood ?? 'ordinary', purpose = o.purpose ?? 'dialogue';
  const why: string[] = [], notes: string[] = [...(P.notes ?? [])];
  const hourK = P.hourK?.[o.hour] ?? HOUR_K[o.hour];
  let k = hourK * MOOD_K[mood] * SHOT_K[o.shot] * PURPOSE_K[purpose];
  if (o.festival) { k *= 1.5; notes.push('Festival: pilgrims in family groups, more donkeys and sheep for sacrifice, more noise.'); }
  if (o.sabbath) {
    k *= o.place === 'market' ? 0 : 0.6;
    notes.push('Sabbath: nobody carries loads or works (no porters, no vendors, no water carriers); people walk in families to the synagogue.');
  }
  if (o.weather === 'rain' || o.weather === 'storm') { k *= 0.35; notes.push('Rain/storm: people hurry, heads covered, few out; more wind motion.'); }
  if (o.weather === 'heat') { k *= 0.6; notes.push('Heat: people stand or sit in shade, move slowly, nobody runs.'); }

  // ---- QUIET: when emptiness is the point ----
  let quiet = false;
  if (o.solitary) { quiet = true; why.push('The text says the figure is alone / withdrew / the moment is solitary — extras would contradict Scripture and the feeling.'); }
  if (purpose === 'prayer') { quiet = true; why.push('Prayer beat: stillness carries the meaning; keep only slow ambient motion (light, leaves, a far bird).'); }
  if (purpose === 'insert' || o.shot === 'ECU') { quiet = true; why.push('Insert / extreme close-up: the background is out of frame or out of focus.'); }
  if (o.place === 'tombGarden' || o.place === 'garden' || o.place === 'wilderness') {
    if (!quiet) why.push(`${o.place}: emptiness is part of the place — use ambient motion, not people.`);
    quiet = quiet || P.base === 0;
  }
  if (mood === 'grief' && o.shot !== 'WS' && o.shot !== 'EWS') { k *= 0.5; why.push('Grief close on a face: whatever is behind stands still.'); }

  const people = quiet ? 0 : Math.round(LEVEL_PEOPLE[Math.min(4, Math.floor(P.base))] * k + (P.base % 1) * 2 * k);
  // depth split: close shots put the few extras far back (and soft); wide shots spread them
  const nearShare = o.shot === 'WS' || o.shot === 'EWS' ? 0.15 : o.shot === 'FS' ? 0.1 : 0;
  const farShare = o.shot === 'EWS' ? 0.6 : o.shot === 'WS' ? 0.45 : o.shot === 'FS' ? 0.4 : 0.6;
  const near = Math.round(people * nearShare), far = Math.round(people * farShare), mid = Math.max(0, people - near - far);
  const level: Level = quiet ? (people === 0 ? 'none' : 'trace') : people === 0 ? 'trace' : people <= 3 ? 'light' : people <= 10 ? 'medium' : 'busy';

  // crossings: about 1/3 of the visible people are walking at any moment (never more than the motion budget); a cross on a
  // path the width of the frame (+ 1.5 m each side) takes ≈ 12 s at a stroll, so crosses/min = walkers on screen × 60 / 12.
  // (Size the paths with visibleX — longer paths keep people off-screen and the same rate puts fewer of them in view.)
  const maxMovingPeople = quiet ? 0 : o.shot === 'CU' || o.shot === 'MCU' ? 1 : o.shot === 'MS' ? 3 : o.shot === 'FS' ? 4 : 7;
  const walkingNow = Math.min(maxMovingPeople, Math.max(people > 0 ? 1 : 0, Math.round(people * 0.35)));
  const crossesPerMin = quiet ? 0 : Math.round(walkingNow * 60 / 12);

  // roles: base + the hour's extras, minus sabbath work
  const roles = new Map<ExtraRole, number>(P.roles);
  for (const [r, w] of P.hourRoles?.[o.hour] ?? []) roles.set(r, (roles.get(r) ?? 0) + w);
  if (o.sabbath) for (const r of ['porter', 'vendor', 'waterCarrier', 'farmer'] as ExtraRole[]) roles.delete(r);
  if (o.festival) roles.set('pilgrim', (roles.get('pilgrim') ?? 0) + 3);

  const movers = new Set<MoverKind>(P.movers);
  for (const m of P.hourMovers?.[o.hour] ?? []) movers.add(m);
  if (o.hour === 'night') { movers.delete('laundry'); movers.delete('birdFlock'); movers.delete('awning'); movers.add('lampFlicker'); }
  if (o.hour === 'dusk' || o.hour === 'night') movers.add('lampFlicker');
  if (o.hour === 'dusk') movers.add('ovenSmoke');
  if (o.weather === 'wind' || o.weather === 'storm') { movers.add('grassWind'); movers.add('treeSway'); movers.add('dust'); }
  if (o.weather === 'heat') movers.add('heatShimmer');
  if (o.hour === 'dawn' && ['shore', 'harbour', 'lakeBoat', 'garden', 'tombGarden', 'pasture', 'hillside'].includes(o.place)) movers.add('mist');
  if (quiet) for (const m of ['donkeyLed', 'cart', 'farWalkers', 'boatOars'] as MoverKind[]) movers.delete(m);

  const animals = (P.animals ?? []).map(([a, w]) => [a, Math.max(0, Math.round(w * (quiet ? 0.3 : Math.max(0.3, k))))] as [AnimalKind, number])
    .filter(([a, n]) => n > 0 && !(o.hour === 'night' && ['pigeon', 'sparrow', 'gull', 'kite', 'heron', 'chicken', 'swift'].includes(a)));
  if (o.hour === 'dusk' && !quiet && ['cityStreet', 'village', 'harbour'].includes(o.place)) animals.push(['swift', 4]);

  const calm = mood === 'sacred' || mood === 'intimate' || mood === 'grief' || purpose === 'prayer';
  const speedK = (calm ? 0.7 : 1) * (o.shot === 'CU' || o.shot === 'MCU' ? 0.75 : 1);
  const maxMoving = quiet ? 2 : o.shot === 'CU' || o.shot === 'MCU' ? 2 : o.shot === 'MS' ? 4 : o.shot === 'FS' ? 6 : 10;
  const minBehindM = o.shot === 'CU' ? 6 : o.shot === 'MCU' ? 5 : o.shot === 'MS' ? 3.5 : o.shot === 'FS' ? 2.5 : 1.5;
  const keepClear: [number, number, number, number] = o.shot === 'CU' || o.shot === 'MCU' ? [0.18, 0.18, 0.82, 0.62] : o.shot === 'MS' ? [0.22, 0.2, 0.78, 0.58] : [0.3, 0.25, 0.7, 0.55];
  if (!quiet && people > 0) why.push(`${people} extras at ${o.hour} (${o.place}, ${mood}, ${o.shot}) — ${level}.`);
  return {
    place: o.place, hour: o.hour, mood, shot: o.shot, purpose, level, quiet, why,
    extras: {near, mid, far}, crossesPerMin, groupShare: P.group ?? 0.5, standingGroups: quiet ? 0 : Math.round((P.standing ?? 0) * Math.min(1, k + 0.2)),
    roles: [...roles.entries()].filter(([, w]) => w > 0), animals, movers: [...movers], dressing: P.dressing,
    maxMoving, speedK, minBehindM, keepClear, focus: o.shot === 'CU' || o.shot === 'MCU' || o.shot === 'ECU' ? 'shallow' : 'deep', notes,
  };
}

/** Pick a role from weights with a seeded u in 0..1. */
export function pickRole<T extends string>(weights: [T, number][], u: number): T {
  const tot = weights.reduce((a, [, w]) => a + w, 0);
  let x = u * tot;
  for (const [r, w] of weights) { if (x < w) return r; x -= w; }
  return weights[weights.length - 1][0];
}

/** One plain-language line for the shot list / code comment. */
export function describePlan(p: DensityPlan) {
  if (p.quiet) return `QUIET (${p.place}, ${p.hour}): no extras — ${p.why.join(' ')} Ambient: ${p.movers.join(', ') || 'none'}.`;
  return `${p.level.toUpperCase()} (${p.place}, ${p.hour}, ${p.mood}, ${p.shot}): extras near ${p.extras.near} · mid ${p.extras.mid} · far ${p.extras.far}; ` +
    `${p.crossesPerMin} crosses/min (${Math.round(p.groupShare * 100)} % in groups), ${p.standingGroups} standing group(s); animals ` +
    `${p.animals.map(([a, n]) => `${n} ${a}`).join(', ') || 'none'}; movers ${p.movers.join(', ')}; ≤ ${p.maxMoving} moving at once, ` +
    `speed ×${p.speedK.toFixed(2)}, extras ≥ ${p.minBehindM} m behind the subjects.`;
}
