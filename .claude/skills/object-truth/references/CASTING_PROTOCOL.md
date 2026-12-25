# Casting protocol: "who is this really?" (owner 2026-12-15)

> Owner: *"Every character and place needs accurate looks, clothing and everything else or it takes away my credibility. Like
> if a Pharisee is in the video, or is in the script under a more vague term, you still need to find out what that is and make
> it very accurately depicted."*

Scripture often names people by a vague word: "a man", "another of the disciples", "the crowd", "the Jews", "teachers of the
law", "the elders", "soldiers". Viewers who know the period notice a wrong costume at once, and one wrong costume makes every
other claim look careless. So **every person on screen gets a casting card, including the extras and the people a line only
implies.**

> **Tool (Ultra T08, 2026-12-19):** for anyone who is not a named figure, `castPerson({era, sex, age, cls, role, seed})` in
> `src/characters/Casting.ts` returns a period-correct Look and a casting card (`p.card`, each choice marked A/B/C). Read the card
> against this protocol before using the person. Crowds: `castCrowd`. Children: `<LampRig age={…}>`. Named figures: `src/lore/loreCast.tsx`
> and their design sheet (comp `DesignBible`). Guide: docs/research/ULTRA_2026-12/12_FULL_CAST.md.

## 1. The protocol (before any character code)
1. **List every person.** Go through the script AND the shot table: who is named, who is implied (a funeral implies mourners
   and bier carriers; a boat implies its crew; "the crowd" implies men, women, children, sick and old), and who stands in the
   background.
2. **Resolve the vague word.** Read the Greek term and 10 verses around it, then use the table below to find the real group,
   class, region and date. Two Gospels sometimes name different groups for the same people (Matthew 12:24 "Pharisees" vs
   Mark 3:22 "scribes from Jerusalem"): show both.
3. **Place and date it.** Galilee or Judea, town or village, rich or poor, the year. Galilee in AD 28 was ruled by Herod
   Antipas; Judea had a Roman prefect. Soldiers, coins and buildings change with the place.
4. **Dress it from evidence.** Use `src/lore/01_biblical_figures_and_attire.md` (§2 everyday dress, §3 rank and sects, §3.7
   funerals) and the rig looks in `src/lore/loreCast.tsx`. If a garment is our guess, it is a [C] in lore and never the focal
   point of a claim.
5. **Write the card** in the video's `script.md` "Cast and costume cards" table: who (text) → who they really are → look →
   rig base. Model: `docs/bury/script.md`.
6. **Check the state of the person at that moment.** Mourning (torn neckline, ashes), working (hem tucked into the belt, bare
   arms), travelling (mantle, staff, bag), praying (mantle over the head is later practice, so mark it [C]), at the Temple
   (priests in linen ONLY on duty). Age at the scene, not the age on their icon (object-truth §4b).
7. **Full-size still check.** Tassels on the four corners, no modern fabric or colour, hair and beard by group (lore 01 §1.2),
   no villain face on any religious group.

## 2. Vague New Testament terms → who to draw
(Old Testament casting, ages at the scene and icon identifiers: `src/lore/09_casting_appearance.md` §6, 2026-12-18.)
| The text says | Greek | Who they really were | Draw |
|---|---|---|---|
| a scribe / teachers of the law / a lawyer (Luke 10:25) | *grammateus* / *nomodidaskalos* / *nomikos* | experts in the Torah, copyists and legal teachers; many were Pharisees | `SCRIBE`: long robe (Mark 12:38), mantle with tassels, scroll or pen case; serious |
| the Pharisees | *Pharisaioi* | a lay devotional party, popular with ordinary people | `PHARISEE`: long tassels + small tefillin (Matt 23:5); never villains |
| the chief priests | *archiereis* | the serving high priest, former high priests and the leading priestly families (Sadducee circle) | `CAIAPHAS` / `SADDUCEE`: rich dyed linen, their OWN clothes outside Temple service |
| the elders | *presbyteroi* | senior lay leaders of the people / council members (in a village: the town's heads of families) | older men, good wool, grey beards; in Jerusalem seated with the council |
| the rulers | *archontes* | council members (Nicodemus, John 3:1) | as elders/Pharisees |
| a ruler of the synagogue (Jairus) | *archisynagōgos* | the lay man who ran the local synagogue's services | a respectable villager: good tunic + mantle with tassels |
| the Jews (especially in John) | *Ioudaioi* | depends on context: often the Jerusalem religious authorities, sometimes Judeans, sometimes the crowd | resolve EACH use to its real group; never draw "the Jews" as one hostile mass (Jesus, Mary and the apostles were Jews too) |
| the crowd / the multitudes | *ochlos* | villagers of that place: farmers, fishermen, women, children, the sick and old, a few better-off | a MIX of ages, sexes and classes (`FISHERMAN`, `GALILEAN_WOMAN`, children, a scribe at the edge); never all young men in the same robe |
| disciples | *mathētai* | the Twelve, AND a wider circle (Luke 10:1 the seventy-two; Matt 8:21 "another of the disciples"), AND women who followed (Luke 8:1–3) | an ordinary Galilean follower unless named |
| a certain man / a man | *anthrōpos tis* | find the clue in the story (job, place, illness) | dress by that clue; if none, an ordinary villager of that region |
| soldiers (Judea) | *stratiōtai* | Roman AUXILIARIES recruited locally (Caesarea, Sebaste), not legionaries | `ROMAN_AUXILIARY`: mail, oval shield, no legion eagle |
| soldiers / a centurion in Galilee (before AD 39) | | Herod Antipas had his own troops; the Capernaum centurion (Matt 8:5) may have served Antipas (debated) | auxiliary-style kit; never a full legionary parade look |
| the Temple guard / officers (John 18:3) | *hypēretai* | Levite Temple police | Levite dress + clubs and torches |
| tax collectors | *telōnai* | local Jewish toll collectors for Antipas or Rome | better-off dress at a toll table: tablets, coin bags, scales |
| Herodians | *Hērōdianoi* | supporters of the Herod family | `HERODIAN`: Hellenised courtier colours |
| priests and Levites travelling (Luke 10:31–32) | *hiereus*, *Leuitēs* | off duty: they wore their linen vestments ONLY while serving in the Temple (Ezek 44:19) | ordinary good travelling clothes, NOT vestments |
| servants / slaves | *douloi* | household workers, looked like other poor workers | plain short tunic; NO chains or collars (and none shown, by channel rule) |
| shepherds | *poimenes* | poor herders, often young | rough wool tunic or sheepskin, a staff, a sling, a leather bag |
| mourners / flute players (Matt 9:23) | *aulētai* | hired flute players and wailing women at every funeral, "even the poorest" (Mishnah Ketubot 4:4, later) | lore 01 §3.7 |
| the poor / beggars | *ptōchoi* | the destitute, often sick or disabled | a worn, patched tunic; the mantle doubles as a blanket (Exod 22:26–27); never a caricature |
| Greeks (John 12:20) | *Hellēnes* | Greek-speaking Gentiles who worshipped Israel's God | Greek dress: chiton + himation WITHOUT tassels, clean-shaven or short beard |
| magi (Matt 2:1) | *magoi* | learned men from the east (Persia/Babylon) | Persian dress as in the earliest Christian art: trousers, belted tunic, cloak, soft cap; never crowns |
| women in public | *gynaikes* | ordinary Jewish women | long tunic to the ankles, a mantle over the head and shoulders, more colour than men (lore 01 §2.2) |

## 3. Places count too
The same rule applies to places: "a village", "the other side", "a deserted place", "the city". Name the real place when the
text allows it (Capernaum: black basalt; Judea: pale limestone; the Decapolis: Greco-Roman cities with pigs and temples, the
reason the Gadarene herd exists, Matt 8:30). Use `src/lore/02` and `03` plus the scene-detail skill. A wrong building stone
is as visible as a wrong costume.

## 4. Traps found so far
- A mourner in black, a coffin, candles at a Jewish funeral → all later or Western. Linen shroud, an open bier, flutes, torn necklines.
- A round rolling stone on an ordinary tomb → rare (object-truth B2/B3); use a square plug.
- Priests in white vestments on a road → only on duty in the Temple.
- "The Jews" drawn as one hostile crowd → resolve to the real group.
- A disciple in the same robe as Jesus → every follower is distinct; Jesus keeps the red chiton + blue himation.
- Galilean soldiers dressed as Roman legionaries → auxiliary or Herodian kit.
- (2026-12-19) long pointed beards only on older men. A named figure keeps his own sheet (Basil and Paul have one).

## 5. Telling people apart (look stage, 2026-12-25)
Filled in black, every robed person of ours is nearly the same shape. Two reviewers who were not told which side was new
both said so: only a child, a helmet, long hair and bare legs are certain. So on the casting card of every MAIN person
write ONE thing that sets them apart in outline, and keep it in every shot:
- a head covering or none; a hairline (`hairLine`); a beard outline (`beardCut`) and length;
- a width (`build` 0.85 thin to 1.2 heavy) and a height (`heightK` 0.92 to 1.08): give two people who share a shot different ones;
- a thing carried (a staff, a net, a jar, a scroll) and the way they stand (a held stance for one robed person).
A HOLY figure is not changed for this: the icon design (hair, beard, clothes) already sets Him or the saint apart. Change the
others.
Check: comp `LookStage1Sheet` page 7 shows how to render people as black shapes. Two main people who cannot be told apart
there need another mark.
COLOUR. Plain people wear undyed and earth cloth with ONE small accent (a belt, a head cloth, a hem band). Strong colour is
kept for the main person of the shot. Three bright robes with gold bands side by side read as a toy set (the furnace).
Two men of one shot never wear the same outfit.
AGE. A man with no beard is the hardest to make grown: give him the high hairline, never the full fringe.
A man past 45 recedes or greys; age lines (`face.age`) from about 58; at most three marks of age on one face.
WOMEN. No lashes. A veil or bound hair, a calm face, her smile and a little colour kept. Never a doll.
CHILDREN. Drawn with `age`. A child keeps the big round head: on the grown body a child read as a shrunken adult.
