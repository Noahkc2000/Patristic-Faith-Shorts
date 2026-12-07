# PEOPLE & DRESS — what everyone wears, by job and by era (Stickman channel)

Owner (2026-12-07): "get all characters and people understood well … businessmen, seamen, military, astronauts, kids,
athletes, doctors, and many other kinds of people … exactly how they would dress." Our Doodle Folk stay simple, so the
costume must carry the ROLE in 0.5 s: pick the **3 identifiers** per role (marked ★) and draw them big and clear.
Everything else is optional detail. Rig mapping: `Look` in `src/stickman/Stick.tsx` (`top.style`: tee · cardigan · polo ·
hoodie · suit · coat · dress · apron · stripes · vest; `hat.style`: cap · beanie · tricorn · bowler · chef · crown ·
hardhat · bandana · fedora · garrison · officer · surgical · kepi · tophat · slouch · pickelhaube · shako; `tie`, `mask`,
`headMirror`, `glasses`, `necklace`). Items marked **[build]** are not in the rig yet — build them ONCE when a script
needs them (as a Look option or a held prop), then tick them here.
Truth rule: real people get period-correct dress from photos/records of THAT event (check 2 sources); never a uniform
from the wrong year, country or rank.

## 0. How to read a costume fast
- **Silhouette first** (hat shape, coat length, helmet), then **colour code** (navy = sea/police/airline, khaki/olive =
  army, white = medical/chef/navy summer, orange = space/safety/prison, hi-vis yellow = road/construction), then **one
  badge** (stripes on the sleeve, a stethoscope, a whistle, a name tag).
- Era cues: hats on every adult outdoors until ~1960; ties on office men until ~2000; jeans as everyday wear from the
  1950s–60s; trainers everywhere from the 1980s; phones in hands from ~2008.

## 1. Business & office
| Who / when | ★ identifiers | Detail |
|---|---|---|
| Businessman 1890–1930 | dark 3-piece suit, stiff white collar, bowler/homburg or top hat (formal) | waistcoat watch chain, moustache common |
| Businessman 1940s–50s | ★ fedora, ★ double-breasted or single suit, ★ wide tie | overcoat in winter, briefcase |
| 1960s "Mad Men" | ★ slim dark suit, ★ narrow tie, ★ white shirt | short hair, hat disappearing |
| 1980s | ★ power suit (wide shoulders), ★ bright/power tie, braces | big phone/briefcase |
| Today | ★ navy/grey suit OR open-collar shirt + blazer, ★ lanyard/badge, ★ laptop/phone | tech: hoodie/tee + trainers |
| Office worker / clerk | shirt + tie or blouse, ID lanyard, coffee mug | rig: `suit`/`vest` + `tie` |
| Banker / boss (antagonist) | pinstripe suit, pocket square, cufflinks | rig: `suit` + `tie` + `smug` |

## 2. Sea
| Who | ★ identifiers | Detail |
|---|---|---|
| Merchant seaman 1800s | ★ striped/plain shirt, ★ neckerchief, ★ flat cap or knit cap | canvas trousers, barefoot on deck often |
| Fisherman | ★ yellow oilskin/sou'wester (storm), ★ knitted fisherman's jumper, ★ rubber boots | beanie |
| Royal Navy rating (19th c. → WWII) | ★ square "sailor" collar with stripes, ★ round cap with tally band, ★ bell-bottoms | rig: `stripes` + [build] sailor collar |
| US Navy sailor WWII | ★ white "Dixie cup" cap, ★ dark jumper with square collar + neckerchief | dungarees at work |
| Naval officer | ★ peaked cap with badge, ★ navy double-breasted jacket, ★ gold sleeve stripes by rank | rig: `officer` hat + `coat` |
| Ship's captain (merchant) | peaked cap, navy jacket with 4 gold sleeve stripes, binoculars | |
| Pirate (1700s, real) | tricorn or headscarf, long coat, sash, boots | rig: `tricorn`/`bandana` |

## 3. Military (always check the exact country, year, branch and rank)
| Era / army | ★ identifiers | Detail |
|---|---|---|
| British redcoat 1700s–1850s | ★ red coat, ★ white cross-belts, ★ shako/tricorn by date | musket |
| US Army 1858–1872 (Pig War era) | ★ dark blue sack coat, ★ kepi (forage cap), ★ sky-blue trousers | rig: `kepi`; officers: shoulder straps, sword |
| Royal Marines 1850s–60s | ★ red tunic, ★ shako, white belts | rig: `shako` |
| Prussian/German 1870s | ★ spiked helmet (Pickelhaube), dark blue tunic | rig: `pickelhaube` |
| WWI British | ★ khaki, ★ Brodie "soup bowl" helmet, ★ puttees on the shins | [build] Brodie |
| WWI German | field grey, Pickelhaube (1914) → Stahlhelm (1916+) | |
| WWII US | ★ olive drab, ★ M1 helmet (round with a rim), ★ M1 rifle | rig: `garrison` cap off duty |
| WWII British | ★ khaki battledress, ★ Brodie helmet, ★ webbing | |
| WWII German | ★ field grey, ★ Stahlhelm (coal-scuttle) | never swastikas as decoration — symbols only when the story needs them, small |
| WWII pilots | ★ sheepskin flying jacket, ★ leather helmet + goggles, ★ "Mae West" life vest | |
| Korea/Vietnam US | olive drab fatigues, M1 helmet with cloth cover, jungle boots | |
| Modern US/UK | ★ digital/multicam camouflage, ★ helmet with goggles, ★ plate carrier vest | |
| Generals/admirals | peaked cap with gold "scrambled egg" peak, medals, stars/rank | |
Rank reads: more gold/stripes = higher. Sergeants = chevrons on the sleeve; officers = shoulder/collar insignia.

## 4. Aviation
| Who | ★ identifiers | Detail |
|---|---|---|
| Airline pilot (1950s → today) | ★ navy uniform jacket, ★ peaked cap with airline badge, ★ gold sleeve stripes (captain 4, first officer 3) | white shirt, dark tie, epaulettes; headset in the cockpit |
| British Airways 1990 (BA5390) | navy uniform, captain 4 gold stripes, FO 3; cabin crew in BA's navy uniform of the era | rig: `officer` cap + `coat` (navy) + `tie` |
| Flight attendant | ★ airline uniform (fitted jacket/skirt or trousers), ★ scarf or tie in airline colours, ★ name badge | hair neat; 1960s: pillbox hats |
| Air traffic controller | headset, shirt + tie or polo, screens | |
| Ground crew | ★ hi-vis vest, ★ ear defenders, ★ marshalling wands | |
| Military jet pilot | ★ olive/sage flight suit, ★ helmet with visor + oxygen mask, ★ g-suit chaps | |

## 5. Space
| Era | ★ identifiers | Detail |
|---|---|---|
| Mercury/Gemini 1960s | ★ silver suit (Mercury) / white (Gemini), ★ fishbowl-ish helmet | |
| Apollo A7L (1968–72) | ★ white multilayer suit, ★ backpack (PLSS), ★ gold visor over a clear bubble helmet | US flag on the left shoulder |
| Space Shuttle launch (1988–2011) | ★ ORANGE pressure suit ("pumpkin suit", LES/ACES), ★ helmet, ★ parachute harness | |
| ISS daily wear | polo shirts, cargo trousers with lots of pockets, socks; floating hair | |
| Spacewalk (EMU) | ★ white suit, ★ big backpack, ★ gold visor; red stripes on one astronaut's legs to tell them apart | |
| SpaceX Dragon (2020+) | sleek white-and-black one-piece suit, touchscreen gloves | |
All [build] (helmet, backpack, visor). Zero-g: hair and loose items float; people move slowly, push off with fingertips.

## 6. Medicine
| Who / when | ★ identifiers | Detail |
|---|---|---|
| Doctor 1800s | ★ black frock coat, top hat, ★ leather bag | no gloves/masks |
| Doctor 1900–1960 | ★ white coat, ★ head mirror (ENT/GP) or stethoscope | rig: `headMirror` |
| Surgeon 1940s–50s | ★ white gown + cap + cloth mask | rig: `surgical` + `mask` |
| Surgeon today | ★ blue/green scrubs, ★ surgical cap, mask + gloves, gown in theatre | |
| Doctor today | ★ white coat over shirt/scrubs, ★ stethoscope round the neck, ID badge | |
| Nurse 1900–1970 | ★ white dress/apron, ★ starched cap, watch pinned on | |
| Nurse today | ★ scrubs (colour by hospital), lanyard, fob watch | |
| Paramedic | ★ green (UK) / navy (US) uniform, ★ hi-vis, radio | |
| Dentist | white/blue tunic, mask, light on the forehead or overhead | |

## 7. Emergency & public services
| Who | ★ identifiers | Detail |
|---|---|---|
| Police UK (Victorian → today) | ★ custodian helmet ("bobby"), ★ dark tunic → hi-vis vest | [build] custodian helmet |
| Police US | ★ navy shirt, ★ peaked cap, ★ badge on chest, duty belt | |
| Firefighter | ★ tan/black turnout coat with reflective stripes, ★ helmet (traditional US leather-style shape), ★ breathing set | |
| Lifeguard | ★ red shorts/swimsuit, ★ whistle, ★ red rescue tube | |
| Postman | navy/blue uniform, cap (older), satchel | |
| Judge | ★ black robe; UK: ★ wig | |

## 8. Science, school, trades
| Who | ★ identifiers |
|---|---|
| Scientist | ★ white lab coat, ★ safety glasses, clipboard; 1940s: tie under the coat |
| Inventor / engineer 1900s | ★ waistcoat + rolled sleeves, ★ goggles on the forehead, tools |
| Teacher | cardigan/blazer, glasses, chalk or marker, books |
| Construction worker | ★ hard hat (rig `hardhat`), ★ hi-vis vest, ★ work boots + jeans |
| Miner (historic) | ★ helmet with a lamp, dirty face, overalls |
| Farmer 1800s | ★ slouch/straw hat (rig `slouch`), ★ shirt + braces/overalls, boots |
| Farmer today | ★ flat cap or baseball cap, ★ wax jacket or overalls, wellies |
| Chef | ★ white double-breasted jacket, ★ toque (rig `chef`), apron, check trousers |
| Waiter / butler | black waistcoat or tailcoat, white shirt, bow tie, tray |
| Mechanic | ★ blue/grey overalls, ★ oil smudges, spanner |
| Cowboy (1870s–90s) | ★ wide-brim hat, ★ bandana, ★ boots + chaps |

## 9. Sport (clothes = the sport's equipment)
football/soccer: numbered jersey, shorts, socks + boots · American football: helmet + shoulder pads · baseball: cap,
jersey, glove · basketball: sleeveless jersey, high-tops · boxing: gloves, shorts, robe · tennis: whites (Wimbledon),
racket · cycling: skin-tight jersey, helmet, cleats · running: vest + number bib · swimming: cap + goggles · skiing:
puffy jacket, goggles, helmet · golf: polo, cap, glove on one hand · referee: black or black/white stripes + whistle.

## 10. Kids (by age, proportions + clothes)
- Toddler 1–3 y: head ≈ ¼ of height, big belly, short legs, onesie/dungarees, waddles (feet wide).
- Kid 5–8 y: head ≈ ⅕–⅙, tee + shorts/jeans or a dress, trainers, backpack; runs everywhere.
- Kid 9–12 y: hoodie, jeans, sneakers, cap; school uniform where the story is set (UK: blazer + tie + jumper; US: none).
- Teen: phone, hoodie, earbuds; sits slouched.
- Historical kids: 1800s boys in short trousers + caps, girls in pinafores; children dress like small adults before 1900.
Rig: `height` 0.78 (≈ 8 y), smaller `build`; never adult bodies with a small head.

## 11. Other everyday people
Grandparents (cardigan, glasses, flat cap / pearls) · student (hoodie, backpack) · tourist (camera, sun hat, map,
shorts) · reporter (trench coat + notebook 1940s; microphone + earpiece today) · politician (suit, flag pin, podium) ·
royalty (crown only on state occasions; usually a smart suit/dress) · priest/vicar (black + clerical collar — neutral
on this channel) · prisoner (orange US jumpsuit modern; striped only in old cartoons/1900s) · scientist in Antarctica
(red parka, fur hood) · lumberjack (plaid flannel, beanie, beard, axe) · hiker (rucksack, boots, fleece).

## 12. Colour, fabric and wear (realism)
Clothes have weight: coats hang and swing late (follow-through); wet clothes cling and darken; dust/oil dirty the
hands and knees of workers; uniforms are clean on parade, dirty in the field. Faded colours for old/poor clothes,
saturated for new. One clothing colour must never match the background behind the character (contrast rule).
