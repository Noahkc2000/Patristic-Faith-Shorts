**VERDICT: INSTALL WITH THESE CHANGES** (the changes to tools, bank, report and rules page are made; still to do by hand: the old skill lines at the end of this page).

# Stage 4 (picture bank and picker): the independent review, 2026-12-25

The idea is sound and opt-in. As delivered it was not safe: the reverence guards were a short name list that many plain lines
walked through, five test marks were too kind, and some bank entries broke our rules or the text. That is repaired. What it is worth:
planning help. No video has been made with it.

## 1. Every check, last line, after my last edit to a tool or a bank file
| Check | Last line |
|---|---|
| `npx tsc --noEmit` | prints nothing, exit 0 |
| `node tools/qa_rig.mjs --self-test` | `SELF-TEST: PASS, 80 of 80 cases` |
| `npx tsx tools/qa_cast.ts` | `ALL PASS: 110 passed, 0 failed` |
| `npx tsx tools/qa_shotlife.ts` | `ALL PASS: 50 passed, 0 failed` |
| `npx tsx src/engine/face/qa_face.ts` | `ALL PASS` |
| `npx tsx src/engine/physics/qa_truemotion.ts` | `ALL PASS: 77 cases` |
| `python tools/qa_life.py --self-test` | `SELF-TEST: PASS, 26 of 26` |
| `python tools/qa_mouth.py --self-test` | `SELF-TEST: PASS, 17 cases` |
| `python tools/qa_truemotion.py --self-test` | `SELF-TEST: PASS` |
| `python tools/mouth_track.py --self-test` | `SELF-TEST: PASS` |
| `python tools/picture_pick.py --self-test` | `picture_pick --self-test: PASS: 88 checks passed, 0 failed · bank 831 pictures` (79 before) |
| `python tools/qa_story.py --self-test` | `qa_story self-test: PASS  142 of 142 checks` (139 before) |
| `python tools/checklist.py nicholas --comp NicholasVideo` | `39 done, 9 missing, 10 to look at by eye.` then `NEXT: B3C ...` |

**Golden: not needed, not run.** Under `src/` only `src/Root.tsx` (one test comp) and the new `src/sheets/stage4/` changed. Nothing in
`src/characters`, `src/engine`, `src/hooks` or a finished scene.
`python tools/picture_board.py check docs/baptism/animatic.json` prints FAIL 76/100. That tool and that finished video are unchanged by this stage.

## 2. What was broken, and repaired
**The picker's guards (`tools/picture_pick.py`).** With `--tone light` and no `--holy`, about 60 of my 110 lines about a holy
person were not seen as holy ("He rose", "his mother", "the Lamb", "Jeuss wept"), and about 40 of 50 sad lines passed as light ("the
child would not wake"). Humour was really offered for "the Baptizer refused", "the King of kings rode a donkey", "Zacchaeus climbed",
"he is no more" and others. Longer lists fixed all of those, but a second set of unseen lines still slipped past the lists. So the rule changed:
- A light picture is shown only when somebody says BOTH `--tone light` and `--ordinary` (in a beat: `TONE: light` and `- holy: none`).
- A bare "he", "she", "the teacher" counts as holy until `--ordinary`. A listed holy name or sad word always wins.
- `for --video` now honours the beat's own `holy:` line (it ignored it). Accents and one-letter slips in seven names are read.
- An empty line, an unknown `--as` name and a returning picture now get a plain message. Verses print "from memory".
- With the flags left out, my two attack sets now give no humour at all.

**The story check (`tools/qa_story.py`).** Adding the keys PIC and TONE was right and small, but it let free words hide there:
"PIC: Jesus grins with teeth" scored 100. It now warns (`F2p`). Furnace, baptism and nicholas print exactly what the committed tool prints.

**The bank (46 of 831 entries repaired, 0 removed, 2 more only renamed).** 15 new picture sentences, 14 corrected verses, 3 corrected
classes, the rest risk or meaning lines. The main ones:
- `act.looks.pov` looked down on Christ. `act.crowns.scale` made David a joke in a helmet. `act.sells.back` showed a boy led away sold.
- `mean.life.scripture4` gave the Maker hands. Glass bottle, book pages and a wooden manger did not fit period or our own manger.
- `act.mocks.back` added laughing armies, `act.sells.after` loose doves, `mean.creation.scripture3` animals in pairs: not in the text.
- `mean.the-cross.scripture2` carried the "paid in full" claim. `mean.mercy.result` cited Balaam, who DID strike.

**Marks.** L1C, L2B, L3B, L4B, L6C: PASS to PART. Rule: PASS only if the viewer's sentence carries the point of the LINE.
**Line options: 8 pass, 8 part, 2 fail** (was 13, 3, 2). **Views: 11 pass, 1 part** (unchanged). Sheets rebuilt; sentences untouched.

**Words.** Overclaims corrected in `04_PICTURES_REPORT.md` and `docs/RULES_CURRENT.md`. `docs/VIDEO_PIPELINE.md` needed no change.

## 3. Real counts
- 831 entries, all read. About 815 to 820 different pictures by my reading: some 12 pairs are the same picture twice, for example
  `act.pays.object` and `view.very-close.macro`, `act.listens.object` and `mean.calling.scripture3`.
- Seeded sample of 90 (seed 20261225): 90 different from each other, 85 drawable as written. Weak: `act.lies.shadow`,
  `act.walks.toolpov`, `mean.cost.scripture3`, `mean.new-birth.scripture2`, `time.time-without-end.clock` (needs motion).
- Verses: all 288 meaning verses read, from my own memory, not against a printed Bible. 1 wrong, 3 doubtful, 10 quoted words just outside
  the cited verse. All corrected. 3 verses in action entries were corrected too.
- Classes: 479 holy-safe, 327 ordinary only, 25 light.
- On 48 sentences from our three beat sheets the picker found some subject for 45, but several were false friends ("The third bag
  lands" gave "exile"). I left the matching alone: a synonym table would add as many wrong hits. `--as` is the cure.

## 4. Still wrong
- The guards are word lists. Somebody who writes `--ordinary` or `holy: none` wrongly switches off the "he" guard.
- `python tools/picture_pick.py check` cannot see a drawing. The viewers were AI, with no time limit. No person has tested these.
- The 12 or so twin pairs are still in the bank.
- The stills were NOT redrawn. Do not show: `L2C` (detached forearm), `L3A` (sling hangs off the hand), `L3C` (headless body, floating stone),
  `L4B` (beard in the wine, wrong story), `L5C` (falling cup, stump arms), `L6C` (no chest, floating seal). So not first:
  `line2_nicholas.png`, `line3_goliath.png`, `line4_cana.png`, `line5_furnace.png`.
- Small faults in the good ones: L1B's light is a hard rectangle and with the rail can look like a cross; L6A and L6B wear a European crown;
  in the views the servant's near arm ends in a point over the jug (V01, V02, V06, V07, V09) and V12's jar is cut flat.
  The feast garland looks like Christmas lights. Several closed mouths are dark enough to look a little open.
- No holy figure in the stills breaks a rule: no halo, no high angle, no grin.

## 5. The three sheets to show first
1. `out/characters/stage4/sheets/line1_baptism.png`: the water turns brown round everyone except Jesus.
2. `out/characters/stage4/sheets/views_twelve.png`: one plain action, a servant filling a jar, seen twelve ways.
3. `out/characters/stage4/sheets/line6_daniel.png`: a king tied up by his own sealed law (say that the third picture is weak).

## 6. Skill text
Install `04_skill_fixes/pictures.APPROVED.fix.txt` (five `append` blocks), not `pictures.fix.txt`. The installer's `--check` reads all five and refuses four
paths because they are not in its ALLOWED list, as in stages 1 to 3. I did not install anything.

## 7. Old skill lines to change
All paths under `.claude/skills/`. Not edited by me.

| File : line | Now | New wording |
|---|---|---|
| `christian-storytelling-master/SKILL.md` : 296 | "runs the tool's own 139 checks" | "runs the tool's own 142 checks" |
| `christian-storytelling-master/SKILL.md` : 238 | "creative-visuals ·" | "creative-visuals (and its picture bank, `tools/picture_pick.py`) ·" |
| `christian-storytelling-master/references/BEAT_SHEET.md` : 1 | "the exact format, every allowed word, and an empty sheet" | "the exact format, every allowed word (two optional keys, `PIC:` and `TONE:`, are in section 6), and an empty sheet" |
| `christian-storytelling-master/references/BEAT_SHEET.md` : 112 | "when a holy figure is in the beat" / "their short names." | "when a holy figure is in the beat, or `none` when you say that nobody holy is (needed for a light picture)" / "their short names, or `none`." |
| `creative-visuals/SKILL.md` : 11 | "Look in `references/METAPHOR_BANK.md` first: Scripture's own pictures win." | "Ask the bank first (`python tools/picture_pick.py for \"<the line>\"`, last section) and look in `references/METAPHOR_BANK.md`: Scripture's own pictures win." |
| `creative-visuals/SKILL.md` : 57 | "look in the METAPHOR BANK first" | "look in the METAPHOR BANK and the picture bank (`tools/picture_pick.py`) first" |
| `creative-visuals/references/CHECKLIST.md` : 7 | "(METAPHOR_BANK)" | "(METAPHOR_BANK, or `python tools/picture_pick.py for \"<the line>\"`)" |

## 8. What I did not check
Verses against a printed Bible. The stills with a real person or on a phone. The research page's sources. The 413-line measurement (I did not re-tag
the videos). I re-rendered one still (L1A): identical, pixel for pixel. The other 29 I only looked at.
