# T25 · Words and graphics on screen: what was built and how to use it

Date: 2026-12-20 · Christian channel · opt-in (finished videos are not changed)

## 1. The problem, in plain words

Until now every video made its own words on screen. A verse card in one video was a parchment page, in the next a
floating line of text. Labels were sized by eye. A caption could cut "Mary Magdalene" in half. Nothing checked whether
a word in the picture could really be read on a phone, or whether it sat under YouTube's buttons or on somebody's face.

Now there is **one standard** (numbers), **one kit** (drawings), and **one checker** (it measures the finished picture).

| File | What it is |
|---|---|
| `src/engine/words/WordsStd.ts` | The numbers and the pure rules: sizes on a phone, the safe part of the frame, reading time, which verse words light and when, names that must not be split, the two-fresh-things rule |
| `src/engine/words/WordsKit.tsx` | The drawings: `VerseCard`, `KeyWord`, `LampCaptions`, `Label`, `Ledger`, `FamilyTree`, `Compare`, `TimeLine`, `MapCallout`, and `TextScan` (the reporter) |
| `src/engine/words/WordsTest.tsx` | Sheets: `WordsKitSheet` (pages 0-7) and `WordsMuteTest` (22 s with no sound) |
| `tools/qa_text_size.py` | The checker: reads what the probe measured in the finished picture |
| `tools/qa_words.ts` | The self-test: 118 checks, including every voiceover the project has |

## 2. How big must a word be? (short research, from practice)

A phone shows the 1080-pixel-wide picture about 65 mm wide, held about 30 cm away. So one pixel is 0.06 mm.

What matters for reading is the **height of the capital letters** (the cap height), not the font size. Different fonts
with the same font size have different cap heights (Montserrat 0.70 of the font size, EB Garamond 0.65).

Print and screen practice agree on rough floors: body text people read comfortably has capitals about 2 mm tall or
more at reading distance; the smallest "fine print" people can still make out is a little over 1 mm. A viewer of a
Short has one or two seconds, on a moving picture, so the floors here sit at or above those numbers:

| Job of the text | Smallest cap height | On a phone | Typical font size in the kit |
|---|---|---|---|
| caption (the spoken words) | 60 px | 3.6 mm | Montserrat 104 (cap 73) |
| headline (the hook) | 54 px | 3.3 mm | |
| key word | 60 px | 3.6 mm | Montserrat 150 (cap 105) |
| verse text | 34 px | 2.0 mm | Garamond 54 to 78 (cap 35 to 51) |
| label (a name on a diagram or map) | 30 px | 1.8 mm | Montserrat 56 (cap 39) |
| reference ("MATTHEW 8:21") | 26 px | 1.6 mm | Cinzel 44 (cap 31) |
| note (the translation's name) | 22 px | 1.3 mm | Montserrat 32 (cap 22) |

These are **floors**, not targets. The kit's own sizes sit above them. No new sources were fetched for this task; the
numbers come from common type practice and from measuring this channel's own finished videos. Treat them as a sound
working standard, not as a study.

**Reading time:** a text needs about 0.4 s plus 0.2 s a word to be read once (a verse 0.25 s a word). The checker
warns when a label leaves sooner.

**The safe part of the frame for text:** not in the top 8 % (the app's bar), not in the bottom 22 % (title and channel
name), not in the right 15 % below 45 % of the height (the buttons), and 44 px in from the left and right edges.

## 3. How to use each piece

All times come from the word timings (`tl.at('phrase')`), never typed seconds.

### The verse card (ONE design, in every video)

```tsx
<VerseCard refText="Matthew 8:21" text={'"Lord, let me first go and bury my father."'}
  words={WORDS} from={tl.at('Lord') - 0.1} to={tl.at('First.') - 0.05} until={tl.at('First.') - 0.04} y={470} />
```

- A parchment page, square to the camera, with the lamp mark and the reference in red capitals, a thin gold rule, and
  the verse in **real English**. No frame lines.
- The words light **as the narrator says them**: a warm bar sweeps under each word in 4 frames and the word turns
  bold. Words of the verse that are not spoken stay as quiet, readable text. So the card is honest about what the verse
  says and what the narrator quoted.
- The same motion every time: it pops from 92 % to 100 % in 6 frames while it settles flat; it leaves on a hard cut.
  It never fades.
- The text size is chosen from the length (78, 68, 60 or 54 px). A verse longer than 230 letters is cut to whole
  sentences around the quoted words, with "…" where text was left out.
- `note` = a small line under the reference (the translation, or "ONE READING"). `allLit` = every word lit from the
  start (a verse that is shown but not read aloud).
- Hide the captions while the card is up: `<LampCaptions hide={[['Lord', 'father']]} />`.
- Use a public-domain translation for the words on the card (World English Bible, King James), or the wording the
  script quotes with its name in `note`.

### One key word

```tsx
<KeyWord text="First" at={tl.at('First.', after)} until={…} y={560} />           // slam (default), grow, stamp
<KeyWord text="Later" at={tLater} strikeAt={tLater + 0.3} />                      // a red line through it
```

Bold capitals in caption yellow with a dark outline, landing ON the spoken word. The size shrinks by itself so the
word never leaves the safe part of the frame. Give the caption a rest while a key word says the same word:
`<LampCaptions quiet={[[tFirst - 0.05, tNext - 0.05]]} />`.

### Captions that never break a name

```tsx
<LampCaptions tl={tl} keep={['third day']} hide={…} quiet={…} />
```

The channel's caption band (bold capitals, the spoken word yellow, y 62 %). Before cutting the narration into
captions it finds, by itself, what must stay together: names of two or more words ("Mary Magdalene", "John the
Baptist", "St. Gregory of Nyssa", "King Saul"), verse references ("Matthew 25"), a number with its unit ("three
days", "10,000 talents") and the set phrases ("Holy Spirit", "kingdom of God", "Son of Man", "Red Sea" …). `keep` adds
a video's own phrases. Long names go on two lines; they are never split across two captions.

### The diagram kit

| Piece | Use it for | Call |
|---|---|---|
| `Ledger` | what is owed, row by row, a struck-out row, a total | `<Ledger title rows={[{label, amount, at, strikeAt?}]} total at />` |
| `FamilyTree` | who comes from whom | `<FamilyTree nodes={[{id, name, parent?, at, key?}]} />` |
| `Compare` | two things side by side with a verdict | `<Compare a={{head, lines, verdict, at, verdictAt}} b={…} />` |
| `TimeLine` | dates on a line, a bracket ("40 YEARS") | `<TimeLine at marks={[{label, x, at, key?}]} span />` |
| `MapCallout` | a pin and a name on any map or landscape | `<MapCallout x y name sub? at />` |
| `Label` | one plain label (a reference, "ONE VIEW · DEBATED") | `<Label text at until x y />` |

**The two-fresh-things rule is built in.** Every label has its own `at`. A label is at full strength until two newer
ones have appeared; then it goes quiet (still readable). So the eye never has more than two new things to read besides
the caption, however many rows the diagram ends up with.

## 4. The checker

```
GL=angle node tools/probe_scene.mjs <Comp> --every 3
python tools/qa_text_size.py out/qa/<Comp>_probe.json [--say]
```

Every text element of the kit reports its job, its box and its cap height **as drawn in the finished picture** (after
every scale and camera), and every rig reports where its head is. The checker then says:

| Check | What it means | Result |
|---|---|---|
| SIZE | cap height at rest below the floor for the text's job | FAIL |
| SAFE | cut off by the frame, under the top bar, the title or the buttons | FAIL |
| FACE | on a face for 0.2 s or more | FAIL |
| TWO | more than two fresh things besides the caption for 0.3 s or more | FAIL |
| TIME | gone before it can be read once | WARN |

`--say` lists every text with its size in millimetres on a phone. The check runs by itself inside
`python tools/qa_all.py … --comp <Comp>` as the row "text size". A video that uses no kit piece prints SKIP.

Given a finished `.mp4` instead of a probe file, it falls back to reading the picture (OCR). That is approximate, needs
the tesseract program, and only warns.

**Proof that it works:** kit pages 0 to 6 pass. Page 7 holds four planted faults (a label too small, a label under the
title, a key word on a face, a fourth fresh thing) and the checker fails all four. While building, the checker also
caught two real mistakes of mine in the test video (a key word placed on the wrong "first"; a card counted twice).

## 5. Rules learned (11)

1. **Measure the cap height in the finished picture, never the font size in the code.** A card scaled to 92 %, a
   camera zoom or a different font all change what the viewer sees.
2. **Measure a word at rest.** A word that slams in is 70 % bigger for four frames; judging those frames gave a false
   "too close to the edge".
3. **A key word and the caption must not say the same word at the same time.** Rest the caption (`quiet`).
4. **A verse card counts as one thing to read** (reference, note and text together), a ledger row as one (label and
   amount).
5. **Light a quoted part as one run.** A verse often has an early "in", "the" or "and" that also appears in the quoted
   words; matching the first one lit scattered words across the card. The match now starts as late as it can and then
   takes each next word as early as it can.
6. **Cut a long verse on whole sentences,** and show "…" only where text was really left out.
7. **Small words inside a name are only "the" and "of".** Allowing "with" or "and" made false names ("Hades with
   His", "Britain and America").
8. **Capital letters are not always names:** sentence openers (Then, But, Take, Listen) and the reverent capitals (He,
   His, You, Our) are left out. "St." ends in a dot but does not end a thought.
9. **A phrase with the same words earlier in the script lands on the wrong one.** "Me first" matched "let ME FIRST
   go" eleven seconds early. Always give `tl.at(phrase, after)` its `after`.
10. **Text reports must use the composition's own frame number,** also inside a `Sequence`, or the text and the faces
    are compared at different moments.
11. **Diagram labels that only just pass look weak.** The floor for a label is 30 px; the kit draws them at 39.

## 6. Results

- Self-test `npx tsx tools/qa_words.ts`: **PASS, 118 checks.** It runs the real caption cutter on all 39 voiceovers in
  the project (2,533 captions): 102 names and set phrases are found, 53 of them were being split by the plain cutter,
  none is split with the kit.
- Kit sheet: pages 0 to 6 pass the text check; the planted-fault page fails it (4 of 4 found).
- Muted test video (22 s, the middle of the Bury script, no sound at all): text check PASS, 59 texts, 0 fail, 0
  warnings. Looked at as a contact sheet, the argument can be followed from pictures and words alone: the request on a
  verse card, FIRST, "one view, debated", three years on a line, ① ME ② JESUS, "Seek first the kingdom of God" on a
  card, John 19:26-27, LATER struck through.
- The same clip FAILS the motion check at one moment (14.8 s): a verse card over a plain hill with nobody in it
  (the first try, with still backdrops, failed at six moments; a slow camera drift and blinks removed five). The backdrops of this test are placeholders; a real scene has people and a real camera. Said plainly so
  nobody reads the clip as a finished shot.

## 7. Honest limits

1. The checker only sees text drawn with the kit (or tagged `data-txt`). Words drawn another way (the older
   `HookHeadline`, `KineticWords`, text painted in SVG, signs inside a 3D set) are invisible to it; the OCR fallback
   is only approximate. Moving those onto the kit is not done.
2. The face check uses the rig's head report. A face drawn without the rig (a statue, a painted icon) is not seen.
3. "Readable" here means size and place. Contrast against the background is not measured (the kit protects it with a
   page or an outline, but a label over a busy picture can still be weak).
4. The size floors come from practice, not from a test with viewers.
5. Verse lighting matches words by spelling. A narrator who paraphrases ("God's Kingdom" against "the kingdom of God")
   lights only the words that are the same. That is honest, but it can look thin; quote the wording that is on the card.
6. `autoKeep` finds names by capital letters. It cannot know a one-word name needs nothing, and it will sometimes keep
   two capitalised words that are not a name ("Same Greek"). That costs nothing but an odd pairing.
7. The diagrams are flat graphics over the picture. They are not held in the 3D world (use the camera standard's
   `Plane` for that) and they do not move with a camera.
8. No right-to-left or non-Latin text was tested. The channel's growth-phase rule is English on screen.
9. The lamp mark is a first drawing. It is a small look element; say if you want it changed or removed.
10. `Ledger` rows fit about 24 letters (label and amount together); longer rows collide and nothing warns.
11. The muted test's backdrops are placeholders and fail the motion check (section 6).
