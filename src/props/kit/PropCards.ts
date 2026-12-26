/* THE PERIOD PROP KIT: the object cards (Ultra T19, 2026-12-19). Christian channel, opt-in: nothing older changes.

   One card per object: what it is made of, its parts, its REAL size, how a person holds it, where it sits, and the wrong
   versions to avoid. The drawings (PropArt.tsx) are built FROM these sizes (400 rig units = 1 m, so 1 cm = 4 units), so an
   object can never be drawn at the wrong size by hand. Research and sources: docs/research/ULTRA_2026-12/19_PROPS_RESEARCH.md
   (`ref` = the card number there). Confidence: A = a measured ancient object, B = a good secondary source, C = OUR ESTIMATE
   sized to the hand and the body (said plainly, never dressed up as a find).

   Use: `<KitProp id="waterJar" x groundY k />` on the ground · `heldKit('waterJar')` in a hand · `scatterRoom('villageRoom', seed)`
   to fill a room · `propChar3('waterJar', [x, 0, z])` to stand it on the floor of a 3D set. Guide: 19b_PROPS_BUILD.md.            */
import type {GripShape} from '../../engine/hands/Grips';

export type Conf = 'A' | 'B' | 'C';
export type PropGroup = 'vessels' | 'containers' | 'food' | 'textiles' | 'writing' | 'trades' | 'money' | 'home' | 'soldiers' | 'worship' | 'travel';
export type Held = {
  /** in plain words */
  how: string;
  shape: GripShape;
  /** thickness of the part the hand closes on, rig units */
  d?: number;
  /** one = one hand closes on it · palm = it rests on an open palm · shaft = a long thing gripped round its shaft ·
   *  two = too big for one hand (a hand on each side) · none = never carried by one person (it is dragged, rolled or fixed) */
  plan: 'one' | 'palm' | 'shaft' | 'two' | 'none';
  /** the point of the drawing the hand holds: [across, up] as fractions of the width (-0.5..0.5) and the height (0 base..1 top) */
  grip?: [number, number];
  /** where that hand is, in the figure's own frame (the centre of the object for 'two') */
  at?: [number, number];
  /** degrees the object is turned when held (clockwise) */
  tilt?: number;
};
export type PropCard = {
  id: string; name: string; group: PropGroup; ref: string;
  /** as drawn, front view, centimetres: w across, h tall; d = front to back (for the scatter rule) */
  size: {w: number; h: number; d?: number};
  /** where the size comes from, in a few words */
  basis: string; conf: Conf;
  mat: string; parts: string[]; held: Held;
  /** stand = on its own base · lean = against a wall or a post · lie = flat on the ground or a table · hang = from a peg */
  sits: 'stand' | 'lean' | 'lie' | 'hang';
  /** it belongs ON a table, a shelf or a niche, not on the floor */
  small?: boolean;
  where: string; traps: string[];
};

const c = (id: string, name: string, group: PropGroup, ref: string, size: PropCard['size'], basis: string, conf: Conf, mat: string, parts: string[],
  held: Held, sits: PropCard['sits'], where: string, traps: string[], small = false): PropCard => ({id, name, group, ref, size, basis, conf, mat, parts, held, sits, where, traps, ...(small ? {small} : {})});

export const PROP_CARDS: PropCard[] = [
  // ------------------------------------------------------------------ vessels
  c('storageJar', 'Storage jar (bag-shaped)', 'vessels', '1.1', {w: 38, h: 56, d: 38}, 'a museum jar is 49 cm; use 45-70', 'B', 'pale buff or pink-brown clay, ribbed',
    ['bag-shaped body, widest LOW', 'short neck with a thick rim', 'two small loop handles on the shoulder', 'rounded base: it leans or sits in a hollow'],
    {how: 'two hands, hugged against the chest or carried on the shoulder; full it weighs 20-35 kg', shape: 'jar', d: 152, plan: 'two', at: [0, -296]}, 'stand',
    'in a row against the back wall of the house; grain, oil, wine, dried figs', ['a Greek painted vase', 'a jar standing on a neat flat foot in the middle of the floor']),
  c('waterJar', 'Water jar (from the well)', 'vessels', '1.2', {w: 28, h: 36, d: 28}, 'no measured well jar; sized so a woman lifts it to her shoulder', 'C', 'red-brown clay, damp dark patches',
    ['round body', 'narrow neck that does not slop', 'two handles from neck to shoulder'],
    {how: 'on the head or the shoulder with one hand steadying it; two hands on its sides to lift or pour', shape: 'jar', d: 112, plan: 'two', at: [0, -300]}, 'stand',
    'by the door in a dip in the floor, a dipper jug on top', ['a metal pail', 'a jar carried at arm\'s length']),
  c('amphora', 'Amphora (imported wine jar)', 'vessels', '1.3', {w: 30, h: 100, d: 30}, 'Dressel 2-4: 93-107 cm', 'A', 'orange-buff clay, pitch inside',
    ['long body', 'long neck', 'two long handles with a sharp elbow', 'a peg foot: it cannot stand alone'],
    {how: 'two people, or one man with it on his shoulder, a hand on a handle and a hand on the foot; 35-40 kg full', shape: 'jar', d: 120, plan: 'two', at: [10, -270], tilt: 62}, 'lean',
    'leaning on a wall in a rich house, a shop or a ship\'s hold; rare in a village', ['amphorae in a poor village house', 'an amphora standing upright on bare floor']),
  c('cookingPot', 'Cooking pot', 'vessels', '1.4', {w: 23, h: 19, d: 23}, 'sized to two hands', 'C', 'thin dark red-brown clay, black with soot below',
    ['round body and round bottom', 'wide mouth', 'two small strap handles from rim to shoulder'],
    {how: 'by its two small handles, both hands (it is hot)', shape: 'jar', d: 92, plan: 'two', at: [0, -280]}, 'stand',
    'on three stones over the fire; upside down to dry', ['an iron cauldron on a chain', 'a clean unsooted pot on a fire'], true),
  c('jug', 'Jug', 'vessels', '1.6', {w: 13, h: 21, d: 13}, 'sized to one hand', 'C', 'red-brown clay',
    ['round body', 'narrow neck', 'one handle from rim to shoulder'], {how: 'one hand through the handle; the other under the base to pour', shape: 'handle', d: 7, plan: 'one', grip: [0.46, 0.66], at: [112, -250]}, 'stand',
    'on the table, on the water jar as a dipper', ['a glass pitcher', 'a spouted teapot'], true),
  c('juglet', 'Juglet (oil)', 'vessels', '1.6', {w: 7, h: 10, d: 7}, 'sized to the fingers', 'C', 'red-brown clay',
    ['small round body', 'thin neck', 'one tiny handle'], {how: 'thumb and two fingers round the neck', shape: 'cup', d: 14, plan: 'one', grip: [0, 0.28], at: [176, -312]}, 'stand',
    'beside the lamp in its niche: lamp oil', ['a corked glass bottle'], true),
  c('bowl', 'Bowl', 'vessels', '1.7', {w: 16, h: 6, d: 16}, 'sized to the palm', 'C', 'plain red-brown clay',
    ['shallow curve', 'small ring foot or flat base'], {how: 'rests on the open palm, thumb on the rim', shape: 'bowl', d: 64, plan: 'palm', grip: [0, 0], at: [188, -298]}, 'stand',
    'stacked two or three; shared dishes on the table', ['a plate and a set of cutlery per person'], true),
  c('cup', 'Cup', 'vessels', '1.7', {w: 9, h: 7, d: 9}, 'sized to the hand', 'C', 'plain clay (or chalk stone in a Jewish house)',
    ['straight or slightly flaring wall', 'no handle or one small one'], {how: 'fingers round its side', shape: 'cup', d: 34, plan: 'one', grip: [0, 0.18], at: [180, -316]}, 'stand',
    'on the table; the cup of the Last Supper is a plain cup', ['a jewelled gold chalice', 'a stemmed wine glass'], true),
  c('lamp', 'Oil lamp (Herodian)', 'vessels', '1.8', {w: 9, h: 3.2, d: 6.5}, 'measured: 8.2 x 5.9 x 2.2 and 10 x 7.8 x 2.6 cm', 'A', 'pale buff clay, soot at the nozzle',
    ['round wheel-made body', 'a filling hole in the top', 'a flared, knife-pared nozzle', 'the wick lies IN the nozzle: the flame burns at the nozzle tip'],
    {how: 'flat on the palm, or pinched by the body with the nozzle away from the hand', shape: 'bowl', d: 30, plan: 'palm', grip: [-0.12, 0], at: [186, -300]}, 'stand',
    'in a wall niche at chest height, on a stand, on a ledge', ['a flame in the middle of the lamp', 'a genie lamp with a long curved spout and a lid', 'a candle'], true),
  c('lampstandVillage', 'Lampstand (village)', 'vessels', '1.9', {w: 16, h: 34, d: 16}, 'a village stand 20-40 cm', 'C', 'grey wood or clay',
    ['a short post', 'a wide foot (wider than the top or it tips)', 'a small dish on top for the lamp'], {how: 'one hand on the post, the lamp taken off first', shape: 'shaft', d: 20, plan: 'one', grip: [0, 0.55], at: [176, -290]}, 'stand',
    'on the floor or a ledge where it lights the whole room (Matt 5:15)', ['a branched candlestick with candles', 'the seven-branched menorah in a house']),
  c('lampstandBronze', 'Lampstand (bronze, rich house)', 'vessels', '1.9', {w: 30, h: 128, d: 30}, 'bronze floor stands: 127-130 cm', 'A', 'bronze, dark brown-green, bright where hands touch',
    ['three spread feet', 'a thin shaft', 'a flat top plate for one lamp'], {how: 'one hand on the shaft, carried upright with the lamp taken off', shape: 'shaft', d: 12, plan: 'shaft', grip: [0, 0.56], at: [150, -300]}, 'stand',
    'a rich town house: the upper room, the high priest\'s house', ['candles', 'a stand in a village hut']),
  c('stoneMug', 'Stone mug (chalk)', 'vessels', '1.10', {w: 10, h: 12, d: 10}, 'they hold 20 ml to 1 litre: about 5-15 cm tall', 'B', 'soft white chalk, knife-cut flat facets',
    ['straight sides cut in flat facets', 'one or two pierced lug handles', 'flat base'], {how: 'fingers round it or through the lug handle', shape: 'cup', d: 40, plan: 'one', grip: [0, 0.28], at: [180, -312]}, 'stand',
    'Jewish houses that kept purity rules (stone does not become unclean)', ['a glazed mug'], true),
  c('stoneJar', 'Large stone jar (the Cana jars)', 'vessels', '1.11', {w: 46, h: 72, d: 46}, '65-80 cm tall, 40-50 across', 'A', 'white chalk turned on a big lathe, band lines',
    ['a deep barrel-shaped bowl', 'a trumpet foot (goblet shape)', 'turned bands', 'a simple rim, often a flat stone lid'], {how: 'not carried full: it stays where it stands and is filled and emptied with a jug', shape: 'jar', plan: 'none'}, 'stand',
    'near the entrance of a Jewish house of some means: water for washing (John 2:6)', ['six clay amphorae', 'jars so big a man could hide in one']),
  c('perfumeFlask', 'Perfume flask', 'vessels', '1.12', {w: 4, h: 11, d: 4}, 'measured glass ones: 4.6 to 14.3 cm', 'A', 'thin blue-green glass, or clay',
    ['a small pear or tube body', 'a long thin neck', 'a flat lip'], {how: 'between thumb and fingers by the neck', shape: 'pen', d: 8, plan: 'one', grip: [0, 0.3], at: [176, -316]}, 'stand',
    'a woman\'s box; left in tombs', ['a spray bottle', 'a cut-crystal stopper'], true),
  c('alabasterFlask', 'Alabaster flask', 'vessels', '1.13', {w: 6.5, h: 14, d: 6.5}, 'no measured Judean one; sized like the larger perfume flasks', 'C', 'creamy banded stone, sealed',
    ['a narrow body', 'a long neck that is BROKEN to open it (Mark 14:3)', 'no handle'], {how: 'held in one hand round the body, the other hand snaps the neck', shape: 'cup', d: 26, plan: 'one', grip: [0, 0.28], at: [178, -312]}, 'stand',
    'the anointing at Bethany', ['a jar with a screw lid', 'a box'], true),
  c('wineskin', 'Wineskin or waterskin', 'vessels', '1.15', {w: 62, h: 30, d: 28}, '15-23 litres: 50-70 cm long when full', 'B', 'a whole goat skin, hair side in, dark and oiled',
    ['the neck is the spout, tied with a cord', 'the four legs are tied off as stubs', 'a carrying strap'], {how: 'slung on the back by its strap, or hugged under one arm; 15-25 kg full', shape: 'jar', d: 110, plan: 'two', at: [0, -290]}, 'lie',
    'on a wall peg, in the shade of a boat, on a stick tripod at a camp', ['a round leather canteen with a metal cap']),
  c('wellBucket', 'Well bucket and rope', 'vessels', '1.16', {w: 24, h: 26, d: 24}, 'about 20-25 cm across, 5-8 litres', 'C', 'soft leather, goat-hair rope',
    ['a soft leather bag', 'a cross-stick that holds the mouth open', 'a long rope in a coil'], {how: 'hand over hand on the rope; the bucket hangs from one fist', shape: 'handle', d: 8, plan: 'one', grip: [0, 1], at: [112, -230]}, 'stand',
    'at the well curb (John 4:11: "you have nothing to draw with")', ['a wooden bucket with iron hoops on a crank and a little roof', 'a metal pail']),
  // ------------------------------------------------------------------ containers
  c('basket', 'Wicker basket (kophinos)', 'containers', '2.1', {w: 36, h: 32, d: 36}, 'no ancient size known; hand- or arm-carried', 'C', 'willow, palm leaf or rush, woven',
    ['a round woven body', 'a thick plaited rim', 'two small loop handles or a cord'], {how: 'on the forearm by its handle, or both hands under the rim when full', shape: 'jar', d: 144, plan: 'two', at: [0, -270]}, 'stand',
    'everywhere: bread, fish, figs, tools (the twelve baskets, Matt 14:20)', ['a picnic hamper with a hinged lid and a checked cloth']),
  c('hamper', 'Large hamper (spyris)', 'containers', '2.2', {w: 68, h: 56, d: 68}, 'big enough for a curled-up man (Acts 9:25)', 'C', 'rope-plaited rush or palm, flexible',
    ['a wide soft body', 'rope handles on both sides', 'it sags when empty'], {how: 'two people, or let down on a rope', shape: 'jar', plan: 'none'}, 'stand',
    'markets, fish and grain; the seven baskets (Matt 15:37); Paul let down the wall', ['a stiff laundry basket']),
  c('sack', 'Sack', 'containers', '2.3', {w: 46, h: 70, d: 34}, 'about 90 x 50 cm empty; 30-50 kg of grain', 'C', 'coarse goat hair or sackcloth, brown-black',
    ['a rough cloth tube sewn down one side', 'the neck gathered and tied with a cord', 'bulging and slumped, never a box'], {how: 'on the shoulder or the back, one hand on the neck', shape: 'sheet', d: 30, plan: 'one', grip: [0.04, 0.95], at: [108, -270]}, 'stand',
    'against a wall, on a donkey, in a shop', ['a printed sack', 'a sack standing stiff like a cylinder']),
  c('purse', 'Purse', 'containers', '2.4', {w: 9, h: 11, d: 6}, 'pouch 8-12 cm', 'C', 'soft leather, a drawstring',
    ['a small pouch', 'a drawstring neck', 'worn in the belt or round the neck'], {how: 'in the fist by its neck, or weighed on the palm', shape: 'ball', d: 30, plan: 'one', grip: [0, 0.62], at: [170, -300]}, 'lie',
    'Judas kept the money bag (John 12:6); thirty silver coins fill half a palm', ['a big jingling sack of gold'], true),
  c('chest', 'Chest (household box)', 'containers', '2.5', {w: 60, h: 37, d: 35}, 'about 60 x 35 x 35 cm', 'C', 'planks pegged at the corners',
    ['a plain plank box', 'a flat lid', 'short feet', 'a cord or a wooden bolt: no iron lock'], {how: 'two hands under the ends, or two people', shape: 'jar', d: 240, plan: 'none'}, 'stand',
    'in a corner: folded cloaks, the few precious things', ['a pirate chest with a domed lid and iron bands']),
  c('scrollJar', 'Scroll jar', 'containers', '2.6', {w: 25, h: 55, d: 25}, 'measured: 49.8 cm tall, 24 across, lid 5 cm', 'A', 'pale clay, a bowl-shaped lid',
    ['a tall cylinder', 'a wide mouth', 'a bowl lid that sits over it', 'small loop handles at the shoulder'], {how: 'both hands round the body', shape: 'jar', d: 100, plan: 'two', at: [0, -290]}, 'stand',
    'a scribe\'s room, a library, a cave', ['an urn with a pointed lid']),
  // ------------------------------------------------------------------ food and farm
  c('handMill', 'Rotary hand mill', 'food', '3.1', {w: 42, h: 24, d: 42}, '35-45 cm across, stones 8-12 cm thick', 'B', 'dark grey basalt',
    ['a fixed lower stone', 'an upper stone with a hole for the grain', 'an upright wooden handle near the edge', 'flour falls round the rim onto a cloth'], {how: 'one or two women sit at it; one hand turns the handle, the other feeds grain', shape: 'shaft', d: 14, plan: 'none'}, 'stand',
    'on a cloth near the door for light ("two women grinding", Matt 24:41)', ['a windmill', 'a huge donkey mill in a village house']),
  c('mortar', 'Mortar and pestle', 'food', '3.3', {w: 26, h: 15, d: 26}, 'bowl 20-30 cm; pestle 12-20 cm', 'C', 'basalt or limestone',
    ['a thick stone bowl', 'three stub feet or a flat base', 'a stone pestle'], {how: 'one hand steadies the rim, the other pounds with the pestle', shape: 'shaft', d: 20, plan: 'none'}, 'stand',
    'the courtyard: spices, salt, herbs', ['a polished white kitchen mortar'], true),
  c('breadStack', 'Flat bread (a stack)', 'food', '3.4', {w: 22, h: 8, d: 22}, 'loaves a span across, a finger thick', 'C', 'barley or wheat, pale with brown spots',
    ['round flat loaves', 'three to five in a stack', 'torn, never sliced'], {how: 'a loaf lies on the open hand; it is BROKEN with both hands', shape: 'slab', d: 8, plan: 'palm', grip: [0, 0], at: [186, -298]}, 'stand',
    'on a cloth or a flat basket; "five loaves" are five of these', ['a tall sliced loaf', 'a baguette'], true),
  c('sickle', 'Sickle', 'food', '3.9', {w: 30, h: 22, d: 3}, 'Roman iron blades 18-25 cm; handle 10-12', 'B', 'an iron blade, a wooden handle',
    ['a curved blade, sharp on the INSIDE', 'a short wooden handle'], {how: 'one fist on the handle; the other hand gathers the stalks', shape: 'shaft', d: 12, plan: 'one', grip: [-0.38, 0.2], at: [104, -230], tilt: -30}, 'hang',
    'on a wall peg in season; the harvest parables', ['a long two-handed scythe']),
  c('winnowingFork', 'Winnowing fork', 'food', '3.9', {w: 30, h: 165, d: 4}, 'about 1.5-1.8 m', 'C', 'one branch with its natural forks, or tines lashed on',
    ['a long wooden handle', 'three to five wooden prongs'], {how: 'both hands on the shaft, a pace apart; it throws the threshed grain up into the wind', shape: 'shaft', d: 13, plan: 'shaft', grip: [0, 0.42], at: [150, -300]}, 'lean',
    'the threshing floor ("his winnowing fork is in his hand", Matt 3:12)', ['an iron garden fork', 'a devil\'s trident']),
  c('plough', 'Plough (ard)', 'food', '3.10', {w: 250, h: 96, d: 20}, 'pole about 2.5-3 m; handle to the waist', 'C', 'wood with an iron tip',
    ['a long draught pole to the yoke', 'a wooden point with an iron tip that only scratches the soil', 'ONE upright handle'], {how: 'one hand on the single handle, the goad in the other ("no one who puts his hand to the plough", Luke 9:62)', shape: 'shaft', d: 13, plan: 'none'}, 'stand',
    'the field; leaning in the courtyard or the carpenter\'s shop', ['a wheeled plough with a mould-board', 'two handles like a wheelbarrow']),
  c('yoke', 'Yoke', 'food', '3.10', {w: 130, h: 40, d: 12}, 'bar about 1.2-1.5 m', 'C', 'one shaped wooden bar',
    ['a bar that lies across two NECKS', 'two pairs of pegs down past each neck', 'cords under the throats', 'a ring or peg in the middle for the pole'], {how: 'carried on one shoulder, a hand over the bar', shape: 'shaft', d: 16, plan: 'none'}, 'lean',
    'the carpenter\'s shop ("my yoke is easy", Matt 11:30)', ['a horse collar', 'a yoke on the horns or the shoulders']),
  // ------------------------------------------------------------------ textiles
  c('loom', 'Warp-weighted loom', 'textiles', '4.1', {w: 130, h: 176, d: 40}, 'about 1.5-2 m tall, 1-1.8 m wide', 'C', 'wooden frame, wool threads, clay weights',
    ['two uprights that LEAN on a wall', 'a top beam the cloth is rolled onto', 'hanging warp threads tied in bunches', 'a row of clay weights just above the floor', 'one or two cross rods'], {how: 'never carried set up; the weaver STANDS and beats the cloth upward', shape: 'shaft', plan: 'none'}, 'lean',
    'against a wall in perhaps one house in three', ['a treadle loom with a bench and pedals', 'a weaver sitting at it']),
  c('spindle', 'Spindle and whorl', 'textiles', '4.3', {w: 7, h: 28, d: 7}, 'whorls 2-4 cm; stick 20-30 cm', 'A', 'a wooden stick, a stone or clay whorl, wool',
    ['a thin stick', 'a small round weight (whorl) near one end', 'a cone of spun yarn', 'it HANGS from the thread and spins'], {how: 'it hangs from the thread drawn out of the wool in the other hand; the fingers flick it to spin', shape: 'pen', d: 6, plan: 'one', grip: [0, 0.98], at: [172, -330]}, 'lie',
    'anywhere a woman sits or walks (Prov 31:19)', ['a spinning wheel'], true),
  // ------------------------------------------------------------------ writing
  c('scroll', 'Scroll (rolled)', 'writing', '5.1', {w: 9, h: 24, d: 9}, 'the Isaiah scroll is 22-25 cm tall; rolled 8-10 cm thick', 'A', 'sewn leather sheets, tan; a thong to tie it',
    ['a plain roll: NO wooden rollers and no knobs in the 1st century', 'sewn sheets', 'a leather tie', 'often wrapped in linen'], {how: 'rolled: in one fist like a short club, or cradled on the forearm; open: both hands, a roll in each', shape: 'shaft', d: 36, plan: 'one', grip: [0, 0.42], at: [176, -306]}, 'stand',
    'wrapped, in a chest or a niche in the synagogue; handed to the reader (Luke 4:17)', ['two wooden rollers with knobs (later)', 'a bound book in a 1st-century synagogue'], true),
  c('waxTablet', 'Wax tablet and stylus', 'writing', '5.2', {w: 16, h: 12, d: 2}, '15-18 cm long, 10-12 wide; stylus 10-12 cm', 'B', 'two wooden leaves, dark wax, a cord hinge',
    ['two thin boards hinged with cord', 'a sunk panel of dark wax in each', 'a metal or bone stylus: a point and a flat end to rub out'], {how: 'open on the left palm and forearm, the stylus in the right hand', shape: 'slab', d: 8, plan: 'palm', grip: [0, 0], at: [184, -300]}, 'lie',
    'notes, accounts, a schoolboy; Zechariah "asked for a writing tablet" (Luke 1:63)', ['a slate and chalk', 'paper'], true),
  c('inkwell', 'Inkwell and reed pen', 'writing', '5.3', {w: 4, h: 5, d: 4}, 'Qumran inkwells: 4.6-5.5 cm tall, 3.9 across; pen 18-25 cm', 'A', 'clay or bronze; black soot ink; a cut reed',
    ['a small pot with a narrow mouth', 'a reed pen cut to a split nib (never a feather)'], {how: 'the pen in a three-finger pinch; the inkwell stands on the mat or the board', shape: 'pen', d: 3, plan: 'one', grip: [0.9, 1.5], at: [170, -300]}, 'stand',
    'beside a scribe', ['a feather quill (not before about the 6th century)', 'a glass ink bottle'], true),
  c('letter', 'Letter (papyrus, tied and sealed)', 'writing', '5.4', {w: 22, h: 3, d: 3}, 'sheets 20-30 cm tall; folded to a strip 2-3 cm wide', 'C', 'pale papyrus with crossing fibre lines, a cord, a clay seal',
    ['a sheet folded or rolled to a narrow strip', 'tied round with a cord', 'a small clay seal on the knot', 'the address written on the outside'], {how: 'in one hand like a short stick; carried by a messenger in his belt or bag', shape: 'shaft', d: 12, plan: 'one', grip: [0, 0.5], at: [172, -300], tilt: 60}, 'lie',
    'Paul\'s letters went by hand with a trusted carrier', ['an envelope', 'a wax-sealed parchment with a ribbon'], true),
  // ------------------------------------------------------------------ trades
  c('adze', 'Adze', 'trades', '6.1', {w: 16, h: 46, d: 5}, 'sized to the hand', 'C', 'an iron blade on a wooden handle',
    ['a wooden handle', 'the blade set CROSSWISE to the handle (like a hoe)', 'it shapes and smooths a beam'], {how: 'one hand near the end of the handle, short chopping strokes toward the feet', shape: 'shaft', d: 13, plan: 'one', grip: [0.06, 0.2], at: [176, -296], tilt: 6}, 'lean',
    'the carpenter\'s shop: his main tool', ['a modern claw hammer']),
  c('bowSaw', 'Frame saw', 'trades', '6.1', {w: 62, h: 30, d: 3}, 'sized to the hand', 'C', 'a thin iron blade in a wooden frame',
    ['a thin toothed blade', 'a wooden frame that holds it tight', 'it cuts on the PULL'], {how: 'one hand on the frame end; the other steadies the wood', shape: 'shaft', d: 13, plan: 'one', grip: [-0.44, 0.5], at: [172, -296], tilt: 0}, 'hang',
    'on a wall peg in the carpenter\'s shop', ['a modern panel saw with a plastic handle']),
  c('mallet', 'Mallet', 'trades', '6.1', {w: 14, h: 30, d: 9}, 'sized to the hand', 'C', 'one piece of hard wood',
    ['a round or block head', 'a short handle'], {how: 'one fist low on the handle', shape: 'shaft', d: 13, plan: 'one', grip: [0, 0.2], at: [176, -296]}, 'lie',
    'with the chisels', ['a steel hammer']),
  c('bowDrill', 'Bow drill', 'trades', '6.1', {w: 46, h: 34, d: 4}, 'sized to the hand', 'C', 'wood, a cord, an iron bit',
    ['a bow with a cord', 'the cord wraps once round the drill stick', 'a cap piece pressed down with the other palm', 'an iron bit'], {how: 'one hand saws the bow back and forth, the other presses the cap', shape: 'shaft', d: 12, plan: 'one', grip: [-0.42, 0.62], at: [104, -240]}, 'lie',
    'the carpenter\'s shop: holes for pegs', ['a brace with a crank']),
  c('castNet', 'Cast net (a heap)', 'trades', '6.3', {w: 62, h: 24, d: 50}, 'open 4.5-6 m across; a heap when wet', 'B', 'linen cord, lead or stone weights round the edge',
    ['a round net', 'small weights all round the rim', 'a hand line from the centre', 'NO rods, no cork handles'], {how: 'gathered over the left forearm and shoulder, a fold in the right hand; thrown so it opens flat (Matt 4:18)', shape: 'sheet', d: 30, plan: 'two', at: [0, -260]}, 'lie',
    'spread on the stones to dry, or heaped in the boat: never folded in a square', ['a fishing rod', 'a neat folded net']),
  c('stoneAnchor', 'Stone anchor', 'trades', '6.7', {w: 34, h: 42, d: 14}, 'lake anchors about 30-50 cm, 15-40 kg', 'C', 'a pierced limestone or basalt slab, a rope',
    ['a rough stone slab', 'ONE hole near the top for the rope'], {how: 'lifted with both hands by the body, lowered on its rope', shape: 'jar', d: 136, plan: 'two', at: [0, -260]}, 'lean',
    'in the bow of a boat, on the shingle', ['an iron anchor with curved flukes on a lake boat']),
  c('oar', 'Oar', 'trades', '6.7', {w: 15, h: 270, d: 5}, 'about 2.5-3 m', 'C', 'one length of wood',
    ['a long shaft', 'a narrow blade', 'worked against a peg with a rope loop'], {how: 'both hands on the shaft, a shoulder-width apart', shape: 'shaft', d: 14, plan: 'shaft', grip: [0, 0.27], at: [150, -300]}, 'lean',
    'leaning on a hull or laid inside the boat', ['a paddle with a T handle', 'metal rowlocks']),
  c('staff', 'Shepherd\'s staff', 'trades', '6.8', {w: 8, h: 160, d: 4}, 'about 140-170 cm: shoulder high', 'C', 'a straight branch, thicker at the top',
    ['a long plain pole', 'sometimes a natural bend or a small hook at the top', 'the lower end worn'], {how: 'one hand at chest height, the shaft upright beside the body; it moves with the opposite foot', shape: 'shaft', d: 14, plan: 'shaft', grip: [0, 0.47], at: [168, -306]}, 'lean',
    'every shepherd and every traveller (Mark 6:8)', ['a huge curled bishop\'s crook as tall as a door']),
  c('rod', 'Shepherd\'s rod (club)', 'trades', '6.8', {w: 10, h: 60, d: 10}, 'about 50-70 cm', 'C', 'cut from a root: the knob is the root ball',
    ['a short thick stick', 'a heavy knob at the end, sometimes studded', 'a thong through the handle'], {how: 'hung from the belt; swung in one fist against a wolf', shape: 'shaft', d: 16, plan: 'one', grip: [0, 0.16], at: [176, -296], tilt: 8}, 'lean',
    '"your rod and your staff" (Ps 23:4) are TWO things', ['a rod and staff shown as one thing']),
  c('sling', 'Sling', 'trades', '6.9', {w: 44, h: 8, d: 6}, 'cords about an arm long each', 'C', 'woven wool or goat hair',
    ['a woven pouch in the middle', 'two cords: one ends in a finger loop, one in a knot that is let go'], {how: 'the loop on a finger, the knot pinched; swung ONCE or twice, not like a helicopter', shape: 'rope', d: 5, plan: 'one', grip: [-0.48, 0.5], at: [104, -230], tilt: 80}, 'lie',
    'a shepherd\'s belt; David (1 Sam 17:40)', ['a Y-shaped catapult'], true),
  c('shepherdBag', 'Shepherd\'s bag', 'trades', '6.9', {w: 28, h: 27, d: 10}, 'about 25-30 cm wide', 'C', 'a kid skin with a strap',
    ['a soft skin bag', 'a flap', 'a long shoulder strap'], {how: 'worn across the body on its strap', shape: 'handle', d: 8, plan: 'one', grip: [0, 1.5], at: [108, -250]}, 'hang',
    'bread, cheese, sling stones (1 Sam 17:40)', ['a leather satchel with buckles']),
  c('fishBasket', 'Fish basket', 'trades', '6.6', {w: 56, h: 20, d: 44}, 'wide and shallow, two-handed', 'C', 'rush or palm leaf',
    ['a wide shallow basket', 'two rope handles', 'St Peter\'s fish (musht), sardines and carp-like fish, never sea fish'], {how: 'both hands on the rim handles, held low in front', shape: 'jar', d: 220, plan: 'two', at: [0, -254]}, 'stand',
    'on the shore, in the fish seller\'s shop under a shade cloth', ['crates and ice']),
  // ------------------------------------------------------------------ money
  c('coins', 'Coins (a small pile)', 'money', '7.1-7.3', {w: 9, h: 2.4, d: 7}, 'lepton 11.5-14 mm · denarius about 18 mm · Tyrian shekel 29 mm', 'A', 'bronze (dark), silver (pale, worn)',
    ['the widow\'s lepton: a tiny dark bronze, smaller than a little fingernail', 'the denarius: silver, a shirt-button, the emperor\'s head', 'the Temple shekel: thick silver, 29 mm'], {how: 'a coin sticks out past the fingertips in a pinch; a handful lies in the cupped palm', shape: 'small', d: 7, plan: 'one', grip: [0, 0.5], at: [170, -330]}, 'lie',
    'a money changer\'s cloth, in short stacks sorted by kind', ['coins as big as biscuits', 'bright gold coins for the poor'], true),
  c('balance', 'Balance scales', 'money', '7.4', {w: 28, h: 26, d: 9}, 'beam about 20-30 cm; pans 6-10 cm', 'C', 'a bronze beam, cords, two small pans; flat round stone weights',
    ['a thin bar hung from a cord or a loop', 'a small pan on three strings at each end', 'a set of flat round stone weights'], {how: 'held up by the centre loop in one hand at chest height; the other hand loads a pan', shape: 'handle', d: 5, plan: 'one', grip: [0, 1], at: [176, -336]}, 'lie',
    'the money changer, the fish and spice sellers', ['a spring scale or a dial', 'huge "scales of justice" on a stand'], true),
  // ------------------------------------------------------------------ home
  c('lowTable', 'Low table', 'home', '8.1', {w: 50, h: 32, d: 50}, 'round top 50 cm across on legs 25-40 cm', 'B', 'wood, three legs',
    ['a round top', 'three short legs', 'low: people sit or recline on the floor round it'], {how: 'lifted by its edge with both hands', shape: 'slab', plan: 'none'}, 'stand',
    'the middle of a meal; put away after', ['a tall dining table with chairs']),
  c('stool', 'Stool', 'home', '8.2', {w: 32, h: 30, d: 30}, 'stool 25-35 cm high, seat 30 cm', 'C', 'wood, a woven rush seat',
    ['four short legs with stretchers', 'a woven seat', 'no back'], {how: 'by one leg or the seat edge, one hand', shape: 'shaft', d: 16, plan: 'none'}, 'stand',
    'a workman, a money changer; most people sit on the floor', ['a chair with a back and arms in a village house']),
  c('matRoll', 'Sleeping mat (rolled)', 'home', '8.3', {w: 20, h: 100, d: 20}, 'mat 1 x 2 m; rolled about 1 m long, 15-20 cm thick', 'B', 'plaited reed or rush, tied with a cord',
    ['a rolled reed mat', 'two cord ties', 'a spiral end'], {how: 'under one arm or on the shoulder ("take up your mat and walk", Mark 2:9)', shape: 'jar', d: 80, plan: 'two', at: [0, -280], tilt: 78}, 'lean',
    'standing in a corner by day; unrolled on the floor at night', ['a raised bed with a mattress in a village house']),
  c('cushion', 'Cushion', 'home', '8.3', {w: 50, h: 15, d: 40}, '50 x 40 x 15 cm', 'B', 'wool cloth stuffed with wool or straw',
    ['a flat stuffed bag', 'seams and a dip in the middle', 'plain or striped'], {how: 'one hand by a corner, or under the arm', shape: 'sheet', d: 30, plan: 'none'}, 'stand',
    'round the low table for reclining; in the stern of the boat (Mark 4:38)', ['a silk cushion with tassels on a poor floor']),
  c('key', 'Wooden key', 'home', '8.4', {w: 28, h: 7, d: 3}, 'old wooden keys are nearly 30 cm', 'B', 'hard wood, a few pegs for teeth',
    ['a bar bent at the end', 'three or four pegs standing up like a toothbrush', 'it LIFTS the pins and slides the bolt: it never turns'], {how: 'in the fist like a short stick; big ones were carried over the shoulder', shape: 'shaft', d: 12, plan: 'one', grip: [-0.3, 0.4], at: [104, -260], tilt: 70}, 'hang',
    '"the keys of the kingdom" (Matt 16:19) are keys of this kind', ['a small modern key that turns', 'a padlock'], true),
  c('broom', 'Broom', 'home', '8.5', {w: 22, h: 52, d: 10}, 'about 40-60 cm; no dug-up broom to copy', 'C', 'a bundle of twigs, palm fibre or rushes bound with cord',
    ['a bound bundle', 'NO long handle: you bend to sweep', 'splayed worn tips'], {how: 'one fist round the bound end, sweeping low', shape: 'shaft', d: 22, plan: 'one', grip: [0, 0.7], at: [174, -296]}, 'lean',
    'by the door (the lost coin, Luke 15:8)', ['a long-handled broom with a flat head']),
  c('mirror', 'Bronze mirror', 'home', '8.6', {w: 12, h: 17.2, d: 1}, 'disc 11.6 cm; with handle 17.2 x 7.9 cm', 'A', 'polished bronze: a dim golden reflection',
    ['a flat polished disc', 'a short handle', 'the picture in it is dim ("in a mirror, dimly", 1 Cor 13:12)'], {how: 'by the handle in one hand, at face height', shape: 'shaft', d: 9, plan: 'one', grip: [0, 0.14], at: [178, -330]}, 'lie',
    'a woman\'s box in a house of some means', ['a clear glass mirror'], true),
  // ------------------------------------------------------------------ soldiers
  c('gladius', 'Short sword in its scabbard', 'soldiers', '9.1', {w: 9, h: 66, d: 4}, 'blade about 50 cm; with the hilt about 65', 'B', 'iron blade; wood and bone hilt; a wooden scabbard with bronze frame',
    ['a round pommel', 'a ribbed grip', 'a small guard', 'a scabbard with four rings', 'worn HIGH on the RIGHT hip'], {how: 'drawn with the right hand turned over; held low, point forward', shape: 'shaft', d: 13, plan: 'one', grip: [0, 0.72], at: [172, -296]}, 'lean',
    'a soldier; Peter\'s sword in the garden was a short blade of this size', ['a long knight\'s sword', 'a sword on the left hip of a common soldier']),
  c('spear', 'Auxiliary spear', 'soldiers', '9.4', {w: 7, h: 200, d: 4}, '1.8-2.1 m', 'B', 'an ash shaft, an iron leaf head, a small butt spike',
    ['a man-high shaft', 'a broad leaf-shaped head', 'a butt spike'], {how: 'one hand at chest height, the shaft upright, butt on the ground', shape: 'shaft', d: 13, plan: 'shaft', grip: [0, 0.38], at: [166, -310]}, 'lean',
    'guards; the spear at the cross (John 19:34)', ['a spear twice the man\'s height', 'a trident']),
  c('ovalShield', 'Flat oval shield', 'soldiers', '9.4', {w: 64, h: 118, d: 6}, 'about 110-125 x 60-65 cm', 'C', 'plank board covered with leather, a metal rim, a round boss',
    ['a FLAT oval', 'a round metal boss over the hand grip', 'one horizontal grip behind the boss', 'a bound rim'], {how: 'by the single grip behind the boss, arm straight down, the shield at the left side', shape: 'shaft', d: 14, plan: 'none'}, 'lean',
    'the soldiers of Judea about AD 30 were auxiliaries: this shield, not the curved one', ['the curved rectangular legionary shield at the cross', 'a shield strapped to the forearm']),
  c('helmet', 'Helmet', 'soldiers', '9.6', {w: 26, h: 27, d: 28}, 'fitted to the skull, 20-22 cm inside', 'C', 'bronze, dull gold-brown',
    ['a round bowl', 'a small knob on top', 'a flat neck guard at the back', 'a brow bar', 'two cheek plates tied under the chin'], {how: 'under the arm, or by a cheek piece; on the head the band sits just above the eyebrows', shape: 'ball', d: 100, plan: 'two', at: [0, -250]}, 'stand',
    'on the ground at a guard post or hung from a peg', ['a red brush crest on every soldier', 'a Greek helmet with a nose bar']),
  c('vineStick', 'Centurion\'s vine stick', 'soldiers', '9.9', {w: 5, h: 100, d: 4}, 'about 1 m', 'B', 'a length of vine wood, knotted',
    ['a knotty stick', 'it marks his rank'], {how: 'in one hand, tucked under the arm or held like a walking stick', shape: 'shaft', d: 12, plan: 'shaft', grip: [0, 0.72], at: [150, -300]}, 'lean',
    'every centurion (Matt 8:5; Mark 15:39; Acts 10)', ['a riding crop']),
  // ------------------------------------------------------------------ worship
  c('shofar', 'Shofar (ram\'s horn)', 'worship', '10.1', {w: 38, h: 15, d: 6}, 'most are 36-38 cm', 'B', 'a ram\'s horn, heated and bent, polished',
    ['one curved horn', 'a narrow blowing end, cut plain: no mouthpiece', 'ridges along the curve'], {how: 'one hand near the narrow end, the bell turned up', shape: 'shaft', d: 14, plan: 'one', grip: [-0.3, 0.3], at: [176, -316], tilt: -70}, 'lie',
    'the feasts, the walls of Jericho, the trumpet call', ['a brass bugle', 'a long spiral antelope horn (a later Yemenite form)'], true),
  c('trumpet', 'Silver trumpet', 'worship', '10.2', {w: 52, h: 9, d: 9}, 'Josephus: a little under a cubit; we use 45-60 cm', 'C', 'beaten silver',
    ['a straight thin tube', 'a bell-shaped end', 'made in pairs (Num 10:2)'], {how: 'one hand under the tube, lifted level to the lips', shape: 'shaft', d: 9, plan: 'one', grip: [-0.2, 0.5], at: [176, -330]}, 'lie',
    'priests in the Temple', ['a modern valved trumpet', 'a curved horn'], true),
  c('lyre', 'Lyre (kinnor)', 'worship', '10.3', {w: 40, h: 56, d: 8}, 'size not verified; about 50-60 cm tall', 'C', 'wood, gut strings',
    ['a small sound box', 'two arms rising from it', 'a crossbar (yoke)', 'about ten strings from the bar down over a bridge'], {how: 'held against the left side and chest, the left hand behind the strings, the right plucking', shape: 'shaft', d: 14, plan: 'one', grip: [-0.42, 0.5], at: [-60, -300]}, 'lean',
    'David before Saul; the Temple singers', ['a tall triangular concert harp with a pillar', 'David with a huge standing harp']),
  c('handDrum', 'Hand drum (frame drum)', 'worship', '10.4', {w: 28, h: 28, d: 6}, 'size not verified; about 25-30 cm across', 'C', 'a wooden hoop, a skin head',
    ['a shallow round hoop', 'one skin head laced or glued on', 'NO metal jingles'], {how: 'upright in the left hand by the rim, struck with the right fingers', shape: 'slab', d: 24, plan: 'one', grip: [-0.48, 0.5], at: [-170, -320]}, 'lean',
    'Miriam at the sea (Exod 15:20); women dancing', ['a modern tambourine with metal discs']),
  c('menorah', 'The Temple lampstand', 'worship', '10.6', {w: 104, h: 160, d: 30}, 'size not verified; carried by several men on the Arch of Titus: about man-high', 'C', 'beaten gold',
    ['a centre shaft', 'six curved branches rising to ONE level line', 'knobs and flower cups along the arms', 'seven OIL lamps on top (not candles)', 'a three-legged base (the stepped base on the Arch is debated)'], {how: 'never carried by one person: it stands in the Holy Place', shape: 'shaft', plan: 'none'}, 'stand',
    'inside the Temple only: the Holy Place', ['candles', 'a menorah standing in a house or a 1st-century synagogue', 'nine branches (that is the Hanukkah lamp)']),
  c('ossuary', 'Ossuary (bone box)', 'worship', '10.9', {w: 60, h: 34, d: 27}, 'survey: 41-64 cm long, 23-33 high', 'A', 'soft limestone, chip-carved',
    ['a small stone box as long as a thigh bone', 'two carved six-petal rosettes', 'a flat, gabled or rounded lid', 'sometimes a scratched name'], {how: 'two hands, or two men', shape: 'jar', plan: 'none'}, 'stand',
    'a family tomb about a year after a burial; never in a NEW tomb', ['a wooden coffin', 'a headstone with a cross']),
  // ------------------------------------------------------------------ travel
  c('lantern', 'Lantern', 'travel', '11.5', {w: 14, h: 19.4, d: 14}, 'a Pompeii lantern: 19.4 x 14 cm', 'A', 'bronze frame, panes of thin horn (not glass)',
    ['a round base and top joined by two posts', 'cloudy horn panes', 'a small oil lamp inside', 'a lid with air holes', 'a carrying handle on chains'], {how: 'hung from one hand by its handle, at thigh height: it lights the path, not the face', shape: 'handle', d: 6, plan: 'one', grip: [0, 1.5], at: [110, -260]}, 'stand',
    'the arrest in the garden: "with lanterns and torches" (John 18:3)', ['a glass storm lantern', 'a candle inside', 'electric-white light']),
  c('torch', 'Torch', 'travel', '11.5', {w: 9, h: 72, d: 9}, 'about 60-90 cm', 'C', 'bound wooden slips, the head packed with fibre soaked in pitch or oil',
    ['a bundle of slips bound with cord', 'a packed head', 'a smoky yellow flame that leans back as it is carried'], {how: 'in one fist below the bound head, held up and AWAY from the face', shape: 'shaft', d: 15, plan: 'shaft', grip: [0, 0.34], at: [166, -324]}, 'lean',
    'night scenes out of doors (John 18:3)', ['torches floating with no bearer', 'a clean smokeless flame']),
  c('sandals', 'Sandals (a pair)', 'travel', '11.1', {w: 30, h: 6, d: 26}, 'sole = the foot, 24-27 cm', 'C', 'layered leather sole, thongs',
    ['a flat leather sole', 'a toe thong and ankle straps', 'left at the door'], {how: 'both in one hand by the straps', shape: 'handle', d: 6, plan: 'one', grip: [0, 1], at: [108, -230]}, 'lie',
    'by the door of every house ("the thong of whose sandal", John 1:27)', ['closed shoes with laces', 'Roman army boots on a villager']),
];

/* ------------------------------------------------------------------ added by stage 6 (2026-12-26), opt-in
   Pieces the pass over every shot found missing. They are found by id like any other (`KitProp`, `heldKit`, `propCard`), but they
   are NOT in `PROP_CARDS`: the kit sheet's pages and every scatter recipe stay exactly as they were. Their sheet: comp
   `Stage6Pieces` (src/sheets/stage6/PiecesSheet.tsx). Their object cards in words: .claude/skills/object-truth/references/OBJECT_CARDS.md (stage 6). */
export const PROP_CARDS_WORLD: PropCard[] = [
  c('roundShield', 'Round shield (about 1000 BC)', 'soldiers', 'stage 6: the Sea Peoples\' round shields on the Medinet Habu reliefs', {w: 60, h: 60, d: 8},
    'no measured one was found; on the reliefs it covers the body from chin to hip: use 55-65 cm', 'C', 'hide stretched over wicker or wood, a bound rim, a few bronze studs',
    ['a ROUND flat face', 'a bound rim', 'a ring of studs', 'ONE grip in the middle, behind'], {how: 'by the one grip in the middle, the arm bent, the shield in front of the left side of the body', shape: 'bowl', d: 40, plan: 'one', grip: [0, 0.5], at: [-156, -292]}, 'lean',
    'Philistines and Israel\'s fighters in the time of Saul and David (1 Samuel 17)', ['the big oval or the curved rectangular Roman shield: 600 to 1,000 years too late', 'a shield strapped along the forearm', 'a coat of arms painted on it']),
  c('bronzeCap', 'Bronze cap helmet (about 1000 BC)', 'soldiers', 'stage 6: 1 Samuel 17:5 and 17:38 name a bronze helmet and give no shape', {w: 24, h: 17, d: 26},
    'fitted to the skull, 20-22 cm inside; the shape is our choice', 'C', 'beaten bronze, dull gold-brown',
    ['a plain round bowl', 'a raised band round the brow', 'a small knob on top'], {how: 'in both hands, or under one arm; on the head it sits high, the forehead bare', shape: 'ball', d: 96, plan: 'two', at: [0, -250]}, 'stand',
    'Goliath, Saul, a few rich fighters; a levy man has a bare head or a cloth band', ['cheek plates and a neck guard (Roman, about 1,000 years later)', 'a brush crest', 'horns']),
  c('drinkingBowl', 'Drinking bowl (clay)', 'vessels', 'stage 6: no measured clay cup was found; the working size is 8-12 cm across, 5-8 high', {w: 12, h: 6, d: 12},
    'the wide end of the working size, so that it shows in a hand: 12 x 6 cm', 'C', 'plain thin clay, red-brown, a paler rim',
    ['a wide shallow bowl', 'a small flat foot', 'a thin rim', 'no handle, no stem'], {how: 'on the upturned fingers and palm, the thumb at the rim: the whole bowl shows above the hand', shape: 'bowl', d: 46, plan: 'palm', grip: [-0.5, 0], at: [178, -300]}, 'stand',
    'at a meal: wine was drunk from a bowl like this or from a cup; held like this it can be seen in a medium shot', ['a metal chalice with a stem', 'a glass', 'a bowl as wide as the face (that is a serving bowl)'], true),
];

export const PROP_BY_ID: Record<string, PropCard> = Object.fromEntries([...PROP_CARDS, ...PROP_CARDS_WORLD].map((p) => [p.id, p]));
export const propCard = (id: string): PropCard => { const p = PROP_BY_ID[id]; if (!p) throw new Error(`prop kit: no object called "${id}"`); return p; };
/** rig units (400 = 1 m) */
export const U = 4;
export const propSize = (id: string): {W: number; H: number; D: number} => { const s = propCard(id).size; return {W: s.w * U, H: s.h * U, D: (s.d ?? s.w) * U}; };
export const PROP_GROUPS: {id: PropGroup; name: string}[] = [
  {id: 'vessels', name: 'Jars, pots, lamps'}, {id: 'containers', name: 'Baskets, sacks, boxes'}, {id: 'food', name: 'Bread and the farm'}, {id: 'textiles', name: 'Spinning and weaving'},
  {id: 'writing', name: 'Writing'}, {id: 'trades', name: 'Carpenter, fisherman, shepherd'}, {id: 'money', name: 'Money'}, {id: 'home', name: 'The house'},
  {id: 'soldiers', name: 'Soldiers (Judea, about AD 30)'}, {id: 'worship', name: 'Worship and burial'}, {id: 'travel', name: 'Night and the road'},
];
/** a card as plain text (for the terminal and for a prompt) */
export const cardText = (id: string): string => {
  const p = propCard(id);
  return [`${p.name}  [${p.id} · research card ${p.ref} · confidence ${p.conf}]`, `  size: ${p.size.w} cm across, ${p.size.h} cm tall (${p.basis})`, `  made of: ${p.mat}`,
    `  parts: ${p.parts.join(' · ')}`, `  held: ${p.held.how}`, `  where: ${p.where}`, `  never: ${p.traps.join(' · ')}`].join('\n');
};
