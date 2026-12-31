# Cards for the build: eucharist ("Jesus let them leave. Why?")

ERA: roman_judea (the synagogue, the hillside, the supper) · ERA: apostles_world (John's writing table) · ERA: early_church (Ignatius, Justin's Sunday)
Print each: `python tools/era_card.py show <id>` and `python tools/era_card.py traps <id>`. A = written or found, B = good evidence, C = our choice.

## WHEN / WHERE / WHO

| Scene | WHEN | WHERE | WHO is there | Source · what is our choice |
|---|---|---|---|---|
| 1. The teaching and the walk-out (S01, S02, S04 to S09, S13 to S16, S24, S25) | Spring, near Passover (John 6:4); the day AFTER the feeding (John 6:22); daylight, late morning [C] | INSIDE the synagogue at Capernaum (John 6:59): one hall, stepped basalt benches round the walls, columns, an open floor, a door in the end wall (set `synagogue`, stone basalt) | Jesus; the Twelve (John 6:67), Peter among them; a crowd of Galilean Jews, many of them His own followers (John 6:60, 66): village men and women of every age, fishermen, farmers [C: how many, and that women are in the hall] | John 6:22-71 [A]. The hour, the size of the crowd, who sits where, the loaf on the bench and the scrap of bread are ours [C] |
| 2. The feeding (S03) | The day before; late afternoon, the day far spent (Mark 6:35) | A grassy hillside above the lake of Galilee, "much grass in the place" (John 6:10): spring green, wild flowers, the lake far below | About five thousand men, besides women and children (Matthew 14:21), seated in groups (Mark 6:39-40); a boy with five barley loaves and two fish (John 6:9); the disciples hand the bread along | [A]. Barley loaves are small, flat, round and dark: the bread of the poor. Christ is NOT drawn in this shot (hands, rows and the basket tell it) [C] |
| 3. The Gospel in Greek (S10, S11, S12) | Late in the first century [B] | A plain table by lamplight; tradition says Ephesus [tradition: nothing on screen names a place] | Only an old man's hand, forearm and the edge of a white beard: the writer. NOT named JOHN by a label over a face; the label is THE GOSPEL OF JOHN · IN GREEK | The book is in Greek [A]. Who held the pen is tradition: so no face, no name over him [C]. Papyrus sheet, reed pen, ink of soot, an oil lamp of the first century (see the trap list) |
| 4. The supper (S17, S18) | The next Passover, about a year later (John 6:4 with 13:1); night | A large upper room in Jerusalem (Mark 14:15), lamplight (set `upperRoom`, hour lamp) | Jesus and the Twelve, no one else in the picture | Luke 22:14-19 [A]. They RECLINE at a low table or sit on mats, never on chairs at a high table with everyone on one side (the Leonardo trap). ONE round loaf [C: the Gospel word is an ordinary loaf; we do not show what kind] and one plain cup of clay or stone |
| 5. The ribbon of years (S19) | AD 30 to 110 | a drawn map ribbon: Jerusalem, Antioch, Rome | nobody | ours |
| 6. Ignatius (S20) | About AD 110 [B: his death is put between 107 and 117]; day | The deck or quay rail of a Roman merchant ship in a harbour of Asia Minor: he wrote this letter at Troas, a port [A: Smyrnaeans 12], on his way to Rome under guard | Ignatius, bishop of Antioch: an old man, grey beard, a plain tunic and cloak, a chain at his wrists (he writes of his bonds); two soldiers of his guard of ten (Romans 5) | Chains and soldiers [A]. That he writes with his own hand at a rail is ours [C: he may have dictated]. NO mitre, NO vestments, NO halo, no cross on his chest (era traps) |
| 7. Justin's Sunday (S21, S22, S23) | About AD 155, a Sunday, early light [C: Justin gives no hour] | A large room of a house in Rome [B: Christians met in houses; there were no church buildings], and a neighbour's upstairs room | The one who presides (a plain man in a tunic and pallium, no vestments), a reader with a scroll, helpers (deacons), about twenty men, women and children STANDING for the prayer (First Apology 67: "we all rise together and pray"); an old woman who could not come | First Apology 65-67 [A]: readings, a talk, prayers, bread and a cup of wine mixed with water are brought, thanksgiving, the people say Amen, each receives, the deacons carry a share to the absent. The room, the faces and the old woman are ours [C]. NO altar with a cloth and candles, NO wall cross, NO icons, NO pews: a plain table |

**Justin himself is not drawn** (he is the writer; the label names him). His dress, if a hand is shown: a philosopher's cloak.

## The people (who must be the same person every time)

- **Christ** (holy): `CHRIST` from `src/lore/loreCast.tsx` through `lampLook`: long centre-parted hair, full beard, dark red tunic, blue cloak, serene. No halo, no ring or disc of light near His head; light is broad, from the doorway behind His whole figure. Camera on Him: eye level or from below, still or a slow level drift. Never from above, never a punch-in, whip, shake or tilt. Never a grin or teeth. About 30. His mouth moves ONLY while His own words are heard (S04b, S09, S13, S15b, S18b), with the holy mouth.
- **Peter** (holy): `PETER_GOSPEL` (the Gospel years: dark hair and short beard, a fisherman in his thirties or forties). The same man in S15, S16 and S17.
- **The Twelve** (holy): twelve different faces, fixed seeds, ages about 20 to 45; John the youngest, beardless or nearly [tradition]; Andrew (`ANDREW`). The SAME twelve in the synagogue and at the supper. Judas is one of the twelve and is not marked out.
- **The arguing men** (S05, S06, S08): two men of about 35 and 55 and a third who leans in; the same three every time. **The man who drops the bread** (S01, S24): about 40, a fisherman's short tunic of pale undyed cloth with a slate-blue cloth sash (our choice: the brown bread in his hand must stand out in the first frame); the scrap he drops is the scrap on the floor in S14 and S24.
- **The crowd:** `castCrowd` for Roman Judea, mixed ages, men and women, children few; new faces for this video (the owner: varied people in every video).
- **Ignatius** (holy), **the presider, the reader, the helper, the old woman**: one look each, kept.
- **The label "ARRESTED FOR HIS FAITH" on Ignatius (S20):** [A] his own letters: he writes that he is "bound" for the Name and on his way from Syria to Rome to be thrown to the beasts, under a guard of ten soldiers (Ignatius, Ephesians 1:2 and 3:1; Romans 5:1). The label says no more than that. It was added after the blind review: a stranger asked why the old man is in chains.

## Things (look each up before drawing: `python tools/ref_board.py "<thing>" --era <id>`; never open `out/refs/oil-lamp-roman-judea/`)

| Thing | True shape | Trap |
|---|---|---|
| Barley loaf | small (a hand across), flat and round, dark brown, rough | a tall modern loaf, sliced bread |
| The loaf of S04, S13, S17, S18 | one round loaf about 20 cm, plain crust, the same loaf shape in the synagogue and at the supper (the prop that comes back) | a communion wafer, a cross cut in it, a chalice of gold |
| The cup | a plain clay or stone cup or small bowl | a tall metal chalice |
| Papyrus and pen | a pale tan sheet with a crossed fibre pattern, written in columns of capital Greek letters with no spaces; a cut reed pen; a small ink pot | a feather quill (centuries later), a bound paper book, lower-case Greek |
| The Greek words | EAT: ΦΑΓΕΙΝ (phagein) small beside the English; CHEW: ΤΡΩΓΩΝ (trōgōn) small beside the English. English is the big word (the readable-text rule) | Greek as the big word |
| Roman soldier, AD 110 | `ROMAN_AUXILIARY`: mail or plain tunic, cloak, a spear, no crest | film armour of the wrong century, red everything |
| Ship's rail | thick wooden rail and rope, a furled linen sail, harbour water | a steering wheel, cannon, glass |
| Roman house room | plastered walls in plain colour bands, a tiled or beaten floor, a high small window, a wooden table, clay lamps on a stand | glass church windows, pews |
| Linen | a clean white cloth folded over the piece of bread | a metal box |

## Colour, by place (no one colour family over 60 % of the video)

Synagogue: cool grey-black basalt, one broad shaft of warm daylight from the door (cool with a warm key). Hillside: green and gold, warm. Papyrus: dark with amber lamp. Upper room: deep warm night. Ribbon: parchment. Ship: sea blue and white daylight. Rome: soft white-gold morning. The ending is the synagogue again, cooler and emptier.

## Hero moment and spectacle

Hero moment (ONE): S18, the loaf breaks in His two hands on "This is my body". Spectacle (ONE): S03, the rows of five thousand open out as the camera rises a little. They are 55 s apart.

## Hands to watch (every one goes through the hand gate)

The hand that drops the bread (S01); His open hands (S01, S02, S07, S14, S24); the hands that pass bread (S03); the palm-up hand of the arguing man (S05); the hand at a collar (S08); the writer's pen hand (S10 to S12); Peter's open hand (S16); His two hands under and round the loaf (S17, S18); the chained writing hand (S20); the reader's hands on the scroll (S21, S22); the lifted open hands (S22b); the open hands that receive (S22c); the helper's hands round the linen and the old woman's open hands (S23).
