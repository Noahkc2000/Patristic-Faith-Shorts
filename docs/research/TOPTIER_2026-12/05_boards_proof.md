# 05: Final proof of the reference boards

Written 24 December 2026. Tool: `tools/ref_board.py`. The tool was not edited. Every sheet below was opened and looked at.

## Short answer

- The tool works and makes a clear sheet each time. Both self-tests pass.
- It is NOT safe to use a board without looking. Six of the seven boards have at least one wrong tile. The seventh (the censer) is full of repeats.
- The same request does not always give the same board. The Met's service often refused to answer tonight (error 403). Other sessions were asking at the same time, which is the likely reason. When it refuses, the board fills up with weaker pictures and nothing on the sheet says so.
- The most useful habit: add `--must <the object's name>`. For the helmet it removed all six wrong tiles.

## The boards

| Board | Objects | Services with objects on the board | Real size line | Tiles to leave out |
|---|---|---|---|---|
| herodian-oil-lamp | 12 | Cleveland, Chicago, Commons (The Met refused) | height 2.6 to 12.4 cm, middle 2.6 (5 objects); width 9.8 to 24 cm, middle 11.2 (3) | R11 wrong period. No tile is a true Herodian lamp |
| babylonian-cylinder-seal | 11 | The Met, Commons | height 0.9 to 3.9 cm, middle 2.35 (8); width 1.6 to 1.7 cm (3) | R10, R11 wrong period |
| roman-helmet | 12 | The Met, Chicago, Commons | height 7.3 to 24.1 cm (6), but NOT helmet sizes, see below | R04 to R09 are not helmets |
| byzantine-censer | 12 | The Met, Commons | height 8.2 to 40 cm, middle 11.15 (4); diameter 7.2 to 13.2 cm, middle 12 (4) | none wrong; many repeats |
| printing-press-16th-century | 10 | The Met, Commons | none | R01, R08, R09, R10 |
| medieval-reliquary-1100-1300 (new) | 12 | Chicago, Cleveland (The Met and Commons refused) | height 8.7 to 51 cm, middle 15 (11); width 5.3 to 25 cm, middle 9 (11) | R05; R09 late |
| pocket-watch-1700-1800 (new) | 11 | The Met, Cleveland, Chicago | diameter 3.5 to 5.4 cm, middle 4.8 (5) | R01, R07, R09 not watches; R02 wrong period |

"Services with objects" counts only services that have a tile on the sheet. The line "Services that answered" in board.md is longer, because a service can answer and still give nothing that fits.

## Board by board

### 1. herodian-oil-lamp
`python tools/ref_board.py "Herodian oil lamp" --also "Roman terracotta oil lamp" --also "terracotta lamp" --from -50 --to 150 --slug herodian-oil-lamp`
- Run three times tonight. The Met refused every time, so its records are missing. The board before tonight had them.
- **R11** is dated 3rd to early 4th century AD. That is outside the years asked for.
- **R02, R04, R11, R12** show only the underside of a lamp with the maker's stamp. True lamps, but no use for the shape.
- **R01, R03, R05, R07** are from the Parthian Empire (Mesopotamia and Persia), not Judea. Right years, wrong place.
- **R09** was found in Sri Lanka. It is Roman bronze and grand, not a household lamp.
- **R06, R08, R10** are round Roman picture lamps, not the plain Herodian lamp with the spread nozzle.
- The first run tonight had three group photos that name Herodian lamps (tiles 10 to 12). The third run lost them. Do not draw a Herodian lamp from the board as it stands now. That first sheet is kept in `out/toptier/worlds/camera/herodian-oil-lamp/`.

### 2. babylonian-cylinder-seal
`python tools/ref_board.py "Babylonian cylinder seal" --also "Neo-Babylonian cylinder seal" --also "cylinder seal Mesopotamia" --from -1000 --to -500 --slug babylonian-cylinder-seal`
- **R10** says in its own title "18th to 17th century B.C.". It is about 700 years too old.
- **R11** is marked Old Babylonian. Also far too old.
- **R05, R07, R08, R09** show only the modern clay print, not the seal. Good for the picture on it, not for the object.
- R04 to R09 are listed as Assyro-Babylonian, so they are not surely from Babylon itself.
- R09 is 0.9 cm high. It is a real museum number, but far smaller than the others. Use 2 to 4 cm for a seal.

### 3. roman-helmet
`python tools/ref_board.py "Roman helmet" --also "Roman bronze helmet" --also "Roman legionary helmet" --from -100 --to 300 --slug roman-helmet`
- Run twice. On the first run The Met refused and **8 of 11 tiles were not helmets** (seven coins and a Hercules statuette). The numbers below are for the second run, now on disk.
- **R04** small bust of Minerva (she wears a helmet, but it is a goddess's Greek style). **R05, R07, R09** coins. **R06** bust of a Roman woman. **R08** a herm, a bearded head on a post.
- **R02** is a clay lamp shaped like a gladiator's helmet. **R03** is a marble head wearing a helmet. Both help with the shape, but neither is a helmet.
- **R01 and R10** are the same cheek piece twice.
- **R11 and R12** are real helmets, but the date shown is the day of the photo (2021 and 2016). Their age is not proven by the board.
- The size line mixes coins and busts. It must not be used as a helmet size.
- The cure, run as a test: the same command with `--must helmet --slug roman-helmet-must` gives 6 objects and no coins or busts.

### 4. byzantine-censer
`python tools/ref_board.py "Byzantine censer" --also "censer Byzantine bronze" --also "Byzantine incense burner" --from 400 --to 1453 --slug byzantine-censer`
- Run three times. The Met refused twice and answered the third time.
- No wrong tile. All are Byzantine and in the years.
- **R01** is only a handle and **R09** only a lid.
- There are about 6 real objects, not 12. R04 and R07 look like the same photo; R03, R10 and R12 are one hanging censer (1999.519.10); most of the silver bowls are repeats too.
- R05's height of 40 cm is likely the bowl with its chains. The bowls themselves are about 8 cm high and 13 cm wide.

### 5. printing-press-16th-century
`python tools/ref_board.py "printing press" --also "printer's workshop" --also "Impressio Librorum" --also "Buchdrucker" --also "printing office" --from 1450 --to 1620 --slug printing-press-16th-century`
- **R01** is an OLIVE OIL press. Its full title is "The Invention of the Olive Oil Press". The sheet cuts the title off, so this is easy to miss. It was on the old board as well.
- **R08** is a print shop of about 1907. **R09** is an iron machine in a museum, photographed in 2024. **R10** is a modern power press, photographed in 2022.
- Good tiles: R02 to R07. But R02, R03 and R04 are one engraving three times, and R05 and R06 are one drawing twice. So there are 3 real pictures.
- No size is given for a press, only for a sheet of paper. A press size needs another source.

### 6. medieval-reliquary-1100-1300 (new)
`python tools/ref_board.py "reliquary" --also "medieval reliquary" --also "reliquary casket" --also "Limoges chasse" --from 1100 --to 1300 --slug medieval-reliquary-1100-1300`
- Words changed: "reliquary" alone was the main word, and three wider or narrower names were added.
- **R05** is a Buddhist reliquary from Sri Lanka. Right years, wrong faith and place.
- **R09** is dated 14th century. The tool let it in because its range starts in 1300.
- **R04, R08, R10, R12** are flat plaques from one shrine, and **R11** is a corner piece. They are parts, not whole reliquaries. They pull the middle sizes down.
- Best tiles: R01 (Limoges casket, 15 x 13 x 6 cm), R02 (arm, 51 cm), R03 (silver casket, 15 x 25 x 14 cm), R06 and R07 (crosses).

### 7. pocket-watch-1700-1800 (new)
`python tools/ref_board.py "pocket watch" --also "watch" --also "verge watch" --from 1700 --to 1800 --must watch --slug pocket-watch-1700-1800`
- Words changed: museums title these simply "Watch", so "watch" and "verge watch" were added, with `--must watch`.
- **R01** is a porcelain stand for a watch. **R07** is only a fob (the hanging ornament). **R09** is a Japanese theatre print, let in because its title says "Night Watch".
- **R02** is a cross-shaped watch dated "1800s", so 19th century.
- **R06** is a watch with its chain. Its height of 14.6 cm is not the watch.
- Good tiles: R03, R04, R05, R08, R10, R11. For size use the diameter line, not the height line.

## Faults found in the tool (not fixed, as asked)

1. **A refusal looks like an empty museum.** The screen says "The Met 0 open-access records for the words" when the service really refused. See it: run the Herodian command above when the lines "met search: HTTPError" appear. The sheet should say "The Met did not answer, run again later".
2. **The spare Met address is dead.** The tool tries `.../v1.1/search` and then `.../v1/search`. The second one now answers 410 (gone), so there is no real spare.
3. **A refusal with code 403 is not tried again.** The tool waits and retries for 429 and 5xx only. The same question was refused and then answered a few seconds later. A longer pause between requests and a run later in the day are the right cure. Do not try to get round the block.
4. **Two of three words are enough.** "Roman bronze helmet" lets in any "Roman bronze" thing (score 0.67). See it: the helmet command without `--must`. The last word, the object itself, should always be needed.
5. **Dates in words are not read for Commons.** "3rd to early 4th century" and "18th to 17th century B.C." are stored with no year, so they pass the year test. See it: lamp R11 and seal R10.
6. **The day of the photo is shown as the date** for some Commons pictures (helmet R11 and R12, press R09 and R10).
7. **Repeats are not caught** when the same object comes from The Met and from Commons, or as several photos in Commons.
8. **Long titles are cut on the sheet.** This hid "Olive Oil Press". The full title is in board.md.
9. **The `--must` and `--n` words are not written into board.md,** so a board cannot be repeated exactly from its own page.
10. The size line mixes every tile, right or wrong. Read it only after the wrong tiles are crossed out.

## Self-tests, last lines

- `python tools/ref_board.py --self-test`: `20 of 20 checks passed`
- `python tools/era_card.py --self-test`: `21 of 21 checks passed`
