# Stage 4 report: many ways to show one line

2026-12-25. For the owner. Plain words. No finished video was changed.

**Read first: this report was corrected the same day by an independent reviewer.** Five PASS marks were too kind and are now
PART (the final count is 8 pass, 8 part, 2 fail, not 13, 3, 2). The guards let many lines through and were rebuilt. About 45
bank entries were repaired. Details: `04_verify.md` in this folder.

## 1. The honest answer first

**How narrow were we?** Narrow at the top. In 17 finished videos (413 lines) the main picture is "the whole person
doing it" in 39 % of lines. Five ways of showing carry 61.5 % of all lines. We look from eye level in 84 %. Twelve of
17 videos open on a whole person. Eight ways of showing were never the main picture in any video.

**How wide is the choice now?** There is a bank of **831 entries** (about 815 to 820 different pictures: some are close twins) to choose from, and a tool that offers some of them
for any line of a script. The real counts:

| Kind | Pictures | Subjects |
|---|---|---|
| Actions (what someone does) | 419 | 85 |
| Meanings (what something means; every one with a verse, from memory) | 288 | 69 |
| Views (a still idea: through a doorway, cut open, only the shadow) | 68 | 21 |
| Time and comparison | 38 | 12 |
| Humour (short on purpose, strict) | 18 | 5 |
| **Total** | **831** | **192** |

By reverence class: 479 are fine with holy figures, 327 are for ordinary people only, 25 are light (never in a solemn
beat). 744 can be built from the kits we have. 87 need a new drawing (42 small, 36 medium, 9 large).

**Is it a great improvement or a modest one?** For PLANNING it is a large one: at the moment of choosing a picture
there is now a long, real list instead of an empty head, and every entry carries a reverence class. For the VIDEOS it is not
proven at all. No video has been made with it. And the proof below shows the cost: an indirect picture is often not
understood on the first drawing. So the honest word is: **a big help for choosing, a modest and unproven gain for the
viewer until a video is made with it and its numbers come in.**

## 2. What was already good

- 37 different ways of showing have been the main picture somewhere in our videos. The skill was there.
- Evidence on screen (a verse, a page) is used in 12 of 17 videos. Keep it.
- Some videos are already wide: furnace uses 14 ways; daniel80, forgive, hell and prayer 12 each.
- Lines about an idea mostly do not fall back on the bare noun: 80 % got something more.
- The older tools were right and stay: the picture ladder (`tools/picture_board.py`), the creativity budget, the
  one-second test, the short metaphor table. The new tool CALLS the old picture board for an animatic. It does not
  replace it and did not change it.

## 3. What I built

1. **The research** (`04_PICTURES_RESEARCH.md`): how film, comics, theatre, explainer channels and 1,700 years of
   Christian art show an act or an idea without drawing it plainly. With sources and their limits.
2. **The measurement** (`04_PICTURES_DIAGNOSIS.md`): every line of 17 finished videos, tagged by how it was shown.
3. **The bank** (`docs/ideas/picture_bank/`): 831 entries. Each one has: what it shows, THE PICTURE in one sentence,
   what must be in the frame, when it is right, its risk, a reverence class, and which kit builds it.
4. **The picker** (`tools/picture_pick.py`): asks the bank for one line. It always prints the literal picture first.
5. **The proof**: six lines from finished videos, each with three other pictures drawn as real stills, and one action
   drawn in twelve views. 30 stills, new people in the 2027 look, each with its own seed. All mouths are shut:
   nothing from stage 3 is used.
6. **The fresh-eyes test**: every still was shown alone to a fresh helper with one question.
7. **The wiring**, all opt-in: checklist step B2P, the rules page, the pipeline map.
8. **Skill text**, prepared and NOT installed (`04_skill_fixes/pictures.fix.txt`).

## 4. How to use it in one minute

```
python tools/picture_pick.py for "he jumped up." --video furnace --ordinary
```
It prints the plain picture first, then other pictures: only his feet and the kicked stool, the empty throne a moment
after, the faces of those who watch, and some views. Choose one. Write it into the beat sheet as one line:
`- PIC: act.rises.feet` (or `- PIC: literal`). Then:
```
python tools/picture_pick.py check docs/<video>/beats.md
```
Nothing fits? Say the point in other words and ask again. The tool matches words. It does not understand the line.

## 5. The sheets to look at first

All in `out/characters/stage4/sheets/`:

1. `line1_baptism.png`: the best one. "Jesus has no sins to wash away": the water round the others is brown, round Him
   it is clear. The first two options say the line; the third says only that John refuses.
2. `views_twelve.png`: one plain action, twelve views. In eleven the viewer said what is going on.
3. `line6_daniel.png`: two pass, one half. (The crown is a European shape: a known fault of the prop kit.)
4. The other four have drawings with visible faults (a detached arm, a floating stone, a cut-off sleeve): not first.

Under every option the sheet prints what the fresh viewer said, word for word, and PASS, PART or FAIL.

## 6. The one-second test: what passed and what failed

Each still was given, alone and under a neutral file name, to a fresh AI helper (the model "opus", effort "high") with
only this: "What does this picture say? Answer in one sentence." All answers, word for word:
`out/characters/stage4/onesec_answers.json`.

**The 18 line options, marked again by the reviewer. Rule: PASS only when the viewer's sentence carries the point of the
LINE. First try: 8 passed, 6 half read, 4 failed.** After one repair each of the four: 2 half read, 2 still failed.
Final: **8 pass, 8 part, 2 fail.** (The first marking said 13, 3, 2.)

| Line | Option | Result | The viewer's own words |
|---|---|---|---|
| Baptism "no sins to wash away" | brown water round the others, clear round Him | PASS | "Four people stand in a river with their backs to us, and brown dirt clouds the water around three of them while the water around the long-haired one in red and blue (who looks like Jesus) stays clear, so it says that everyone else has something to wash off and he does not." |
| | every tablet full of marks, one clean | PASS | "Five framed boards hang in a row from a rail on a plain wall, four of them filled with tally marks and the middle one, in a pale shaft of light, completely blank, so it says: everyone else's count was kept, but this one has nothing counted against it (or its count was wiped clean)." |
| | the baptizer's hands stop | PART (was PASS: "he refuses" is read, "no sins" is not) | "A long-bearded man standing waist-deep in a river holds up both palms to stop, or refuse, the long-haired person in red and blue who faces him with their back to us, which looks like John the Baptist telling Jesus "no, not me" at the baptism." |
| Nicholas "who to thank" | the bag under the open window | PASS | "A small tied money bag sits alone on the bare floor of a dark room at night, lit by a patch of moonlight from the open window above it, as if someone secretly dropped or tossed it in through the window." |
| | his lamp out of the window, nobody there | PART (was PASS) | "At night, an older bearded man leans out of his window and holds a small burning oil lamp out into the dark street, lighting up a patch of ground with what look like footprints, as if he is looking for someone or lighting the way for them." |
| | the gift near, the man far at his door | FAIL, then PART | First: "Someone is walking out through a doorway into the night, turning their back on a tied money bag left behind on the floor in the lamplight." After the repair: "An old bearded man in a robe stands in an open doorway at night with his hand raised to his brow, peering off to the side as if looking for someone, while a tied money bag sits unnoticed in a pool of warm light on the floor behind him." |
| Goliath "a sling is no stick" | a boy with a stick, soldiers with slings | PART | "A calm young shepherd boy with only a staff stands alone in the top half, while in the bottom half three bigger, bearded grown men stand ready with loaded slings, piles of stones and spears behind them, so it says "one unarmed boy versus a line of trained sling-soldiers" (it looks like David compared with grown slingers)." |
| | the shattered target | PART (was PASS: the stone is read, the sling is not) | "A thrown stone has just smashed the middle one of five clay jars standing in a row on a stone wall, sending shards flying while the other four stay whole." |
| | the stone on a palm | FAIL, FAIL | First: "A young David, calm and alone in an open field, looks at the small stone in his open palm while his sling hangs from his other hand, just before he faces Goliath." After the repair: "A person in a plain, belted tunic stands in a dry open field holding out one smooth grey stone in an open palm, as if to say "this one stone is what matters."" |
| Cana "tasted it" | light: the servants hide their smiles | PASS | "At a party with a festive garland, an old long-bearded man in biblical robes sips or tastes from a tiny clay cup while a younger man beside him hides a smile or whisper behind his hand and another bearded man looks down, as if the two know something about the drink that he doesn't." |
| | from inside the cup | FAIL, then PART (was PASS: it reads as a big jar, and "surprised to find wine there" is not the account) | First: "An old, grey-bearded man with a worried, uneasy look stares straight out at us through a round hole (like a peephole or the inside of a barrel or tunnel) with a red glow around its rim, as if he has been spotted or is peering in at something troubling, but there are no words and it is not clear who he is or what is happening." After the repair: "A worried-looking older man with grey hair and a grey beard grips the rim of a big round clay jar and peers in, seen from inside the jar across the dark red wine that half fills it, as if he is surprised to find wine there or is about to drink it." |
| | the servants watch his back | PASS | "At a festive gathering, an older man seen from behind lifts a small clay cup to taste what is in it, while two servants behind three big stone jars watch them nervously, one whispering behind a hand, as if they know a secret about the drink (it looks like the water-into-wine moment at the wedding at Cana)." |
| Furnace "he jumped up" | the empty throne, the cup still rolling | PART | "A king's throne stands suddenly empty, with a stool knocked over and a golden cup of red wine spilled on the floor before it, as if the ruler has just fled, fallen or been overthrown." |
| | only the feet, the stool kicked over | PASS | "A grey-bearded man in a rich purple and gold robe, probably a king or high official, has just jumped up or landed so suddenly that his stool has tipped over beside him, though his head is out of frame, so who he is and why are not clear." |
| | two officials start back | FAIL, FAIL | First: "Two worried, bearded men in striped turbans stand in a dim hall at night looking up at a much bigger, grey-haired man in a purple and gold robe whose back is to us, as if they are nervously waiting for a powerful ruler to speak or decide something." After the repair: "A figure in a purple robe with a gold belt, seen close from behind, has just dropped or knocked away a gold cup that is falling and spilling red wine, while two bearded men in turbans stare up at them in alarm with their hands raised." |
| Daniel "trapped by his own law" | held by cords of his own making | PASS | "A sad old king is tied up in ropes that are attached to a scroll with his own royal seal, so he is trapped by his own decree." |
| | his own window bars fall across him | PASS | "A sad, worried old king with a long grey beard stands alone in his own palace hall while the shadow of prison-like bars falls across him, as if he is a king who is trapped." |
| | his own ring seals it | PART (was PASS: the trap is not read) | "An old, grey-bearded king in a jewelled crown sits at a table and presses his gold seal into red wax on a written document, making a decree or letter official." |

**The 12 views of "a servant fills a stone jar with water": 11 passed, 1 half read.** The one: from inside the jar.
The viewer saw the pour but said "Seen through a round hole", not "from inside the jar".

The other eleven, word for word:
- Over a shoulder: "A bearded man in a tan robe pours water from a clay jug into one of three large stone jars while someone in the foreground, seen from behind, watches him, which looks like the servants filling the jars at the wedding at Cana."
- Through a doorway: "Seen through a dark arched doorway, a bearded man in a tan robe pours water from a clay jug into one of two large stone jars, like a servant filling the water jars at the wedding at Cana."
- From inside the jar (PART): "Seen through a round hole, a dark-bearded man calmly looks on as water pours out of a tipped clay jug right beside his face."
- From straight above: "Seen from straight above, a person pours water from a clay jug into the last of six round white stone jars, the other five already full of water."
- Very close: "Water is being poured from a tilted clay jar into a wide, dark, nearly empty bowl or basin, where it is just starting to pool."
- Small in a big place: "A bearded man in a plain brown robe stands in a bare, sunlit courtyard pouring water from a clay jug into one of a row of big stone jars, as if he is a servant filling them one by one (it looks like the water jars at the wedding at Cana)."
- Cut open: "A bearded man in a plain brown robe is pouring water from a clay jug into a big white stone jar, cut open so we can see it is a little over half full and rising toward a dashed yellow line near the brim."
- From behind: "A servant in a brown robe, seen from behind, is pouring water from a small clay jug into a large stone jar, with more of the same stone jars lined up along the wall behind, like the water jars at the wedding at Cana."
- Past near things: "A bearded man in a plain tan robe is pouring water from a clay jug into a stone water jar, with two more big stone jars standing in front, so it looks like a servant filling the jars at the wedding at Cana, just before the water becomes wine."
- Only his shadow: "The shadow of a robed person with thick hair falls on a sandy wall as they pour liquid from a round jug into a large, footed stone jar, like the water jars at the wedding at Cana."
- In the water: "Seen from above, water is being poured in a thin stream into a round bowl or basin, and a calm bearded man's face is reflected in the dark water as the ripples spread."
- Our own eyes: "Seen through their own eyes, someone is tipping a clay jug with both hands and pouring water into a large white stone jar, with more stone jars standing behind, which suggests the water jars being filled at the wedding at Cana."

**What the failures teach** (now written into the bank; eleven entries carry "TESTED 2026-12-25" in their risk line):
- People who watch do not say WHAT happened. Show the cause in the same picture.
- A stone on a palm is not read as big or heavy. Size needs a second known thing beside it.
- From inside a thing reads as a round hole unless the rim, the contents and a hand on the rim are seen.
- Two panels read as "one against the other". The voice must say what is compared.
- The moment after says "in a hurry", not why.
- **A change of view on a plain action is the safe kind of variety. A change of subject is the risky kind.**

## 7. What I am not sure of

- **The fresh viewers were AI helpers, not people.** They looked at a still for as long as they liked. A person on a
  phone has a second or two, and a moving picture. A PASS here means "can be understood", not "is understood in one second".
- **The marks are a judgement.** The reviewer marked by the line, not by the picture, and moved five PASS marks to PART.
  The feet-only picture stays a PASS ("has just jumped up"), and the viewer added that it is not clear who he is.
- **Many first drawings were wrong.** Of 30 stills at least 14 needed a repair before the test: a jar hidden behind the
  hands that held it, a stream that did not leave the jar's mouth, a helmet dented where the text says the forehead
  was struck (1 Samuel 17:49: I replaced that picture with target pots, and the bank entry with it).
- **The picker did not find most of my drawn options from the bare line.** For the six lines, its first eight answers
  held 7 of the 18 options I drew. Saying the point in plain words brought 6 more. The last 5 I chose by reading the
  bank's subjects myself. The tool matches words; "who to thank" gave it only "thanks".
- **85 % is measured on its own homework.** On our 413 lines the picker finds a subject for 352 (85.2 %). Those are
  the lines it was tuned on. On a new script expect less.
- **The research is thin where it matters most.** About two thirds of its sources are known from a search summary
  only. Nobody we found has tested a literal picture against an indirect one in a Short.
- **The measurement is one helper, one pass, frames and not motion.** Two of the "never used" devices (the main thing
  small in a busy scene; several moments in one picture) were never looked for.
- **The verses in the bank were written from memory.** The reviewer read all 288 against memory, not against
  a printed Bible: 1 was wrong, 3 were doubtful, 10 quoted words from a verse just outside the reference. All are
  corrected. Check each one before it goes on screen.
- **The backgrounds in the proof stills are plain drawings**, not our sets. They prove the picture idea, not the look.
- **The rig limits what can be drawn.** No figure from straight above or below. The arm does not cross the chest. The
  hand does not get above the head. Several bank pictures therefore need a new drawing.
- **831 is a count of entries, not of equally good ideas.** By the reviewer's reading of all of them about 815 to 820 are
  different pictures. Only 18 of the 831 entries, and 12 of the 21 view ideas, have been drawn and tested.
- **No video has been made with the bank.** Whether viewers stay longer is not known.

## 8. Every check, as printed

Run on 2026-12-25 after the last edit. Each line is the last line the check printed.

| Check | Last line, word for word |
|---|---|
| `npx tsc --noEmit` | (prints nothing; exit code 0 = no errors) |
| `node tools/qa_rig.mjs --self-test` | `SELF-TEST: PASS, 80 of 80 cases` |
| `npx tsx tools/qa_cast.ts` | `ALL PASS: 110 passed, 0 failed` |
| `npx tsx tools/qa_shotlife.ts` | `ALL PASS: 50 passed, 0 failed` |
| `npx tsx src/engine/face/qa_face.ts` | `ALL PASS` |
| `PYTHONUTF8=1 python tools/qa_life.py --self-test` | `SELF-TEST: PASS, 26 of 26` |
| `PYTHONUTF8=1 python tools/qa_mouth.py --self-test` | `SELF-TEST: PASS, 17 cases` |
| `PYTHONUTF8=1 python tools/qa_truemotion.py --self-test` | `SELF-TEST: PASS` |
| `npx tsx src/engine/physics/qa_truemotion.ts` | `ALL PASS: 77 cases` |
| `PYTHONUTF8=1 python tools/picture_pick.py --self-test` | `picture_pick --self-test: PASS: 88 checks passed, 0 failed · bank 831 pictures` (79 before the review) |
| `PYTHONUTF8=1 python tools/checklist.py nicholas --comp NicholasVideo` | `39 done, 9 missing, 10 to look at by eye.` then a `NEXT: B3C ...` line. Its row for the new step: `not used B2P  Picture options from the bank, one choice written in every beat` |
| `PYTHONUTF8=1 python tools/qa_story.py --self-test` (added, because I edited that tool) | `qa_story self-test: PASS  142 of 142 checks` (139 before the review) |

About the checklist line: the 9 missing steps of nicholas were missing before this stage. I ran the copy of
`tools/checklist.py` from before my edit on the same video: the output is the same, line for line, except the one new
row "not used B2P".

The guards were tested with the flag left out (they are part of the self-test). The first version let through
many lines about a holy person with no listed name ("He rose", "his mother", "the Baptizer") and many sad lines in plain
words. Since the review: a light picture is offered only when somebody says BOTH `--tone light` and `--ordinary` (in a
beat: `TONE: light` and `- holy: none`); a bare "he" or "she" is treated as holy until then; a listed holy name or a listed
sad word wins over both. The lists are words: they are not complete and never will be.

`tools/picture_board.py` has no self-test. It was not changed. `python tools/picture_board.py check
docs/baptism/animatic.json` prints the same line alone and through the picker.

Every command named in the skill text was run once. The installer's own dry run,
`python tools/apply_skill_fixes.py --check docs/research/CHARACTERS_2026-12/04_skill_fixes/pictures.fix.txt`, reads
the seven blocks and ends with `Nothing was written.` It reports FAIL because it refuses five of the seven paths
("not a file this fix set may touch"); the other two would apply.

The golden check was not run: no shared rig or engine file was edited (`src/characters/Person.tsx`, `src/engine/**`,
`src/hooks/**` are untouched).

## 9. Every file changed or created

**Existing files changed (6):**
- `src/Root.tsx` (+3 lines): the test comp `PicturesStage4`, beside the other test comps.
- `tools/checklist.py` (+20, -1): step B2P in the plan part, asked only where a beat sheet has `PIC:` lines.
- `tools/qa_story.py`: the story check now knows the keys `pic` and `tone` (and, since the review, warns with `F2p` when free
  words are written in them). Without this a beat sheet with
  `- PIC:` lines lost 4 points for "a key the sheet does not know" (88 fell to 84, under the pass mark). After the
  change: its self-test passes, and furnace 88, baptism 96, nicholas 100 are as before.
- `docs/BUILD_CHECKLIST.md` (+1 row, written by `python tools/checklist.py --write-md`).
- `docs/RULES_CURRENT.md` (+25 lines): the section "Added 2026-12-25 (stage 4)".
- `docs/VIDEO_PIPELINE.md` (1 row longer): the bank in row C3.

**New files:**
- `tools/picture_pick.py`
- `docs/ideas/picture_bank/`: `actions.json`, `meanings.json`, `views.json`, `time.json`, `humour.json`,
  `_devices.json`, `_kits.json`, `channel_log.json`
- `src/sheets/stage4/`: `Stage4Kit.tsx`, `Stage4Lines.tsx`, `Stage4Views.tsx`, `PicturesStage4.tsx`
- `docs/research/CHARACTERS_2026-12/`: `04_PICTURES_RESEARCH.md`, `04_PICTURES_DIAGNOSIS.md`, `04_PICTURES_REPORT.md`,
  `04_PICTURES_STATE.md`, `04_raw_pictures_research.md`, `04_raw_measure.md`, `04_measure.json`,
  `04_skill_fixes/pictures.fix.txt`
- `out/characters/stage4/`: `sheets/` (7 sheets), `stills/` (30 stills), `was/` (6 frames of the finished videos),
  `onesec_answers.json`

Not touched: every scene file of a finished video, `CLAUDE.md`, everything under `.claude/`, `package-lock.json`,
`public/`, `voiceover/`, `projects/`, `setup/`. Nothing was committed.

## 10. For the coordinator to decide

1. **`tools/qa_story.py` was edited** (two keys added). It was not on my list of files, but without it the opt-in
   step would have made a passing story fail. Say if it should be done another way.
2. **The skill text is not installed.** The installer refuses five of its seven paths (its ALLOWED list), as in
   stages 1 to 3.
3. **A person should repeat the one-second test** on the sheets, on a phone, before any of this is called proven.

## 11. Notes for stage 5 (camera) and stage 6 (backgrounds and objects)

For stage 5:
- The 68 view entries are still frames. Each needs its move, lens and reason from the camera rules.
- A holy speaker needs a closer shot than the bank's wide ideas; the reverence rules on angle stay (never from high above).
- A pour, a fall and a heavy lift have true lengths (stage 3). A fall is over in half a second: the picture after it
  must hold.
- A view from inside a thing needs the outside shown first, or the rim, the contents and a hand in one frame.

For stage 6:
- The kit `crown` is a European shape. It sits on Persian and Babylonian kings in the proof stills. A period trap.
- The kit helmet and oval shield are Roman. Not for Philistines or Israel's army.
- The kit cup is true to size (about 9 by 7 cm) and reads only in a close shot.
- A sling cannot be whirled overhead with this rig: the hand does not get above the head.
- The rig's hand does not reach across the chest. A tipped jar is drawn as body, then jar, then arms.
- `KitHeld` hides a small held object behind the hands. Check every held thing on the still.
