# Cards for the build: baptism ("Jesus Had No Sins. So Why Was He Baptized?")

ERA: roman_judea

Era card: `python tools/era_card.py show roman_judea` (63 BC to AD 135; this video sits in the phase "Roman governors and
the Gospels", AD 6 to 66). Lore read first: `src/lore/04_iconic_bible_scenes_staging.md` section 13 (the Baptism of Christ),
`src/lore/03_levantine_landscapes_and_flora.md` (the lower Jordan), `src/lore/01_biblical_figures_and_attire.md`.
Confidence words: **certain** = the text says it · **likely** = history or the land supports it · **our choice** = the text
is silent and we chose. Every "certain" has its verse. Claims: `docs/baptism/claims.md`.

## WHEN
- **Year:** about AD 28 to 29. John began "in the fifteenth year of the reign of Tiberius Caesar" (Luke 3:1): likely
  (how the fifteenth year is counted is discussed). Nothing dated goes on screen.
- **His age:** "about thirty years old" (Luke 3:23): certain. John is about six months older (Luke 1:36): certain. So
  John is a man of about thirty too, NOT an old man.
- **Season:** not stated. Our choice: WINTER. It follows the Church's old date for the feast (6 January), and it fits
  the order in John's Gospel (the baptism, then the days at Cana, then Passover in spring, John 2:13). So: cool light,
  the river full and brown after the rains, reeds dry and pale, tamarisk grey-green, people in wool mantles.
- **Hour:** not stated. Our choice: mid-morning, about 9 o'clock, the sun low in the south-east behind cloud.
- **Weather:** not stated. Our choice: a covered grey winter sky that BREAKS. The text says "the heavens were opened"
  (Matthew 3:16), so the light must come through a real opening in real cloud.
- **One continuous moment:** the whole video is a few minutes of one morning, told in order.

## WHERE
- **"Bethany beyond the Jordan, where John was baptizing"** (John 1:28): certain that this is the name. The exact
  spot is not certain (the site honoured since Byzantine times is Al-Maghtas, on the east bank, about 9 km north of the
  Dead Sea). On screen, if a place label is used at all: THE JORDAN RIVER.
- **The river:** narrow, fast and muddy brown-green, about 25 to 30 m wide (likely: nineteenth-century travellers, before
  modern dams), between steep banks of pale clay marl, with thickets of tamarisk, willow, Euphrates poplar and tall reeds.
  Never a wide blue river, never clear water, never palms at the water's edge, never prickly pear.
- **Beyond the thicket:** the bare, pale, folded hills of the Judean wilderness. No village in view.
- **Where they stand:** a trodden gap in the reeds where a mud ramp goes down to the water (our choice: people need a way
  in). John stands in the river to the waist, a few steps out. The line comes down the ramp.
- **The water He enters is the water the others used** (Matthew 3:6, Mark 1:9): certain. Mud stirred up by the people
  before Him still clouds it.

## WHO (everyone the text names or implies)
| Who | Verse | On screen? |
|---|---|---|
| Jesus, come from Galilee | Matthew 3:13 | yes, from frame 0 |
| John the Baptist | Matthew 3:1, 3:4 | yes, from frame 0 |
| the crowds from Jerusalem, Judea and the Jordan region | Matthew 3:5 | yes: the line on the bank (10 to 14 people in the wide shots) |
| tax collectors | Luke 3:12; 7:29 | yes: ONE, next to Jesus in the line |
| soldiers | Luke 3:14 (they "asked him"; the text does not say they were baptized) | yes: ONE, in the line, never shown in the water |
| women | implied by "all the people" (Luke 3:21) and Matthew 21:32 | yes: two in the line, one with a child of about eight |
| Pharisees and Sadducees, who came to look | Matthew 3:7; Luke 7:30 says they were not baptized | two, far back at the top of the bank, watching, never in the line |
| John's own disciples | John 1:35 | not shown (they belong to "the next day") |
| the Spirit, "as a dove" | Matthew 3:16; Luke 3:22 "in a bodily form like a dove" | yes: one white dove |
| the voice out of the heavens | Matthew 3:17 | never a figure: light and the narrator's voice |

## CASTING CARDS
| Who | Age at the scene | Look | Behaviour | Confidence |
|---|---|---|---|---|
| Jesus | about 30 | the channel's own look (`CHRIST` in src/characters/cast.tsx): long centre-parted dark hair, full beard, dark red tunic, blue cloak. In the water: the red tunic only, wet to the chest; the blue cloak is SEEN being laid over a tamarisk branch and stays there in every later shot; His sandals stand under it | `holy`. Calm, strong, unhurried in every beat. Lips closed (the narrator carries His words; His mouth is never the picture). Never startled, never a wide smile. No halo, no ring or disc of light behind the head | age certain (Luke 3:23); the cloak laid aside is our choice |
| John the Baptist | about 30 | `JOHN_BAPTIST` in src/lore/loreCast.tsx: long dark tangled hair, long dark beard, a rough brown camel-hair garment, a leather belt round the waist (Matthew 3:4), bare lean arms, weathered skin. In the river to the waist, wet to the elbows. No wings, no staff with a cross, no scroll | `holy`. Solemn and strong at his work; then recognition (brows lift, hands stop); a raised palm; he gives way with a bowed head; awe at the open sky with his mouth shut. Never cringing | dress certain (Matthew 3:4); age certain (Luke 1:36) |
| the bowed man (in the water in frame 0) | about 45 | cast with `castPerson` (era roman_judea, male, labourer): undyed wool tunic hitched into the belt, wet hair | head bowed, both hands on his chest; he wades out past the line in beat 2 | our choice |
| the tax collector | about 40 | a better tunic than the rest, with two narrow woven stripes, a dyed mantle, trimmed beard, a small leather coin bag on a cord at his belt, a ring | eyes on the ground, fist shut on the bag; looks up when Jesus goes in; lets the bag fall on the bank in the last beat | present: certain (Luke 3:12); the look: likely |
| the soldier | about 25 | a LOCAL soldier, not a legionary: a short belted tunic, a plain cloak pinned at one shoulder, a military belt with a short sword, a simple bronze helmet under his arm. No segmented plate armour, no crested helmet, no red tunic by default | eyes down, his thumb on the open sword belt; his head turns to follow Jesus. He is never shown in the water (the text says only that soldiers asked John what to do) | present: certain (Luke 3:14); who they served: debated (older commentators say local or Jewish troops, perhaps Herod Antipas's) |
| two women and a child | 30, 55, about 8 | long tunics to the ankle, wool mantles over the head; the child in a small plain tunic | the older woman cannot lift her eyes; the child watches John | our choice (the text says "all the people") |
| the rest of the line | mixed | `castCrowd` with `avoid`, era roman_judea: farmers, a fisherman, a potter; striped and plain wool, not all beige | each waits with head down; nobody faces the lens | likely |
| two Pharisees | about 50 | long robes, long tassels, small tefillin, head covered: serious men, never villains | arms folded in their mantles, watching from the top of the bank | present: certain (Matthew 3:7); not baptized: Luke 7:30 |

Footwear: thin flat leather sandals on everyone who is on the bank (the era card's own find). John is barefoot in the
river. Jesus steps out of His sandals at the water's edge and they stay beside the tamarisk in every later shot.

## OBJECT CARDS
- **The camel-hair garment.** A rough, dark, shaggy woven cloth (hair cloth, not a skin with a head), knee length, short
  ragged sleeves or none, held by a plain leather belt about 4 cm wide with a simple tie. Wet below the waist: darker and
  heavy, clinging. Trap: never a fur costume, never a caveman skin over one shoulder.
- **The river surface.** Opaque brown-green. A body under it is seen only as a faint fading shape (a mask and a tint),
  never clear legs. Rings spread from every step; the current pulls them downstream (left to right in every shot).
- **The coin bag.** A leather purse the size of a fist on a cord. Held shut in a fist; it falls and lies slumped on the mud.
- **The sword belt.** A leather belt with a short sword in its sheath, unbuckled and hanging from his fist.
- **The blue cloak on the tamarisk.** One piece of wool, folded once, laid over a low branch that bends under it. It does
  not move from there.
- **The dove.** A real rock dove, white (the one case where a white dove is right: the Holy Spirit): one-piece wings with
  notched flight feathers, a fan tail, a short beak, side eyes. It comes DOWN the light, wings beating, and settles toward
  His shoulder. Never a cartoon bird, never a glowing shape with no feathers, never a beam shooting out of its beak.
- **The opening in the cloud.** A ragged tear in a real grey cloud deck with lit edges, wider than it is tall; the light
  falls from it in one broad soft shaft onto the river. Never a ring, never a disc, never a point of light at His head.
- **The verse card.** Matthew 3:14 and Matthew 3:15 in the World English Bible, from the words kit (one design in every
  video), in the upper third, the spoken words lighting.

## COSTUME LINE (what each person wears and holds, shot by shot)
- Jesus: beats 1 to 4, red tunic + blue cloak (from beat 3 the cloak is off one shoulder, its fold in His hand); beat 5,
  He lays it on the tamarisk and steps out of His sandals ON screen; beats 5 to 8, red tunic only, wet from beat 6.
- John: the same in every beat; wet to the elbows from frame 0.
- The tax collector: the coin bag in his fist in beats 1 to 7; on the mud in beat 8.
- The soldier: helmet under the left arm, sword belt in the right fist, in every beat.

## PERIOD TRAPS (to check on the stills)
No halo, ring or disc on anyone · no wide blue river · no palms or cactus at the water · no legionary armour · John is
thirty, not white-haired · no shell or jug for pouring (his cupped hands) · no cross-topped staff · no white baptism
robes on the crowd · no figure of the Father in the sky · the crowd is never shown hearing the voice · nobody in beige
only: wool in stripes, browns, dull reds and blues · Jesus is never bare-chested (He keeps His tunic on).
