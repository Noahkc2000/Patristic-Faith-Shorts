# Diagnosis, 2026-12-22: what was weak in the scripts and the system, pillar by pillar

Made before the skill was written (the owner asked for a diagnosis first). Three read-only passes: every Christian
skill and rule page against the six pillars; all 25 Christian narration files in `voiceover/scripts/` and the 12
`docs/<video>/script.md` pages; and every page of our own viewer numbers. The counts were made by a script
(484 sentences); the judgements ("a list", "preachy") were made by reading and are marked "about".

## 1. The numbers

| What | Count |
|---|---|
| Narration files measured | 25 (484 sentences) |
| Sentences of 12 words or more | 59 (12 %); the longest is 31 words (jonah); 20 to 31-word sentences in jonah, war, prayer, figtree, god2, episode1, sack1204 |
| Scripts with no sentence of 12 words or more | 4 (joseph, wisemen, santa, moment) |
| Line 1 over 8 words | 8 of 25 (iota 16, god2 16, episode1 11, sack1204 10, canon 10, furnace 10, war 9, daniel80 9) |
| Last line over 10 words | 6 of 25 (war 16, cana 15, canon 14, episode1 11, wisemen 11, daniel80 11) |
| The words but / so / because / therefore | a median of 0.6 in 10 seconds: about one every 16 seconds |
| Scripts with no sentence that starts with "So" or "Because" | 7 (jonah, figtree, joseph, santa, goliath re-cut, bury, furnace) |
| `qa_script.py` S7 ("and then") fired | 0 of 25 (it counts the two words "and then") |
| Script pages | 12, in 9 different table layouts |
| Pages that mark the link between beats | 0 |
| Pages that plan pauses or silence beat by beat | 0 (four have one scattered note) |
| Pages with a HANDS and a FACE column | 1 (furnace) |
| Pages with a Sound column | 6 of 12 |

## 2. Pillar by pillar

### 1. The hook
**Already strong.** The hook had more rule pages than any other part (swipe-stopper and its reference pages,
HOOK_MASTER_SKILL.md, instant-question): the swipe-stop contract, five meaning rules, the gap by 2 s, the event by 1 s,
18 devices, the opening gate, the instant question, the hook scorecard.
**Weak.** (a) No page describes the hook as honest tension about God, Scripture or history; the rules are about
pictures and timing. (b) Six older pages still give four different limits for line 1 (8, 11, 12 to 15, 15 words) and
three for the first cut. (c) Weak first lines in the files: "Every Sunday, Orthodox Christians sing something
shocking..." (a label, a set-up, 17 words); "One letter, the smallest letter in Greek..." (nobody in it); "Many think
Christmas was stolen from pagans." (names the myth, no person, no picture).
**Baked in.** Four kinds of tension named in the spine, each with its duty; the five-part reverence test; one table of
which number wins (SKILL section 8).

### 2. But / therefore
**Already strong.** retention-script law 3; the instant question's staircase.
**Weak.** (a) The check could not see the fault (0 of 25). (b) About 9 scripts are lists of facts or witnesses:
"His bones are in a church in Italy. Scientists rebuilt his face from his skull. His name was Nicholas."; "a Christian
named Justin described... Peter had already called... A few books were debated..."; "St. Paul saw... Centuries later,
St. Gregory of Nyssa... St. Cyril of Jerusalem told...". (c) Three older pages give three spacings for a turn (about
2 s, 8 to 12 s, about 12 s); none says 5 to 8.
**Strong examples to copy.** daniel80: "His rivals wanted him gone... So they had the king ban prayer... But Daniel
went home... So the king, trapped by his own law, threw him to the lions." forgive: "So you wipe his tablet clean...
But the silver didn't vanish... But our debt isn't silver."
**Baked in.** A `link:` with its reason on every beat; a measured limit of 8 s without a turn; set-up capped at 6 s;
the DELETE and SWAP tests.

### 3. Human stakes, accuracy, reverence
**Already strong.** The claim ledger and its checker; 40 common traps; the reverence guard in the rig; the wording
table; want and stake (added 2026-12-21).
**Weak.** (a) About 12 scripts give nobody a want or a stake early: canon (Athanasius only "listed the twenty-seven
books"), moral (an abstract "you"), trinity, god2, hell, wisemen; cana never says the shame of running out of wine;
furnace says the want at 12.6 s and its own page admits it. (b) No step asks for the human struggle by name. (c) No
page says how a saint's weakness may be shown, beyond the face rules.
**Strong examples.** "Joseph's bride-to-be is pregnant. Not by him." · "A poor father couldn't pay... He was about to
sell them." · "Hours to live."
**Baked in.** The stakes card in the spine (`who`, `want`, `stake`, `struggle`, `in_text`, `ours`); `plants:` so the
tool can time them; the struggle table and the twelve-line theology guard (`STAKES_AND_REVERENCE.md`).

### 4. Show, don't over-narrate
**Already strong.** "One picture per sentence"; the picture ladder; the hands and face columns; the sound rules; the
Silence Rule.
**Weak.** (a) No single format: nine layouts, and time, acting, sound and silence each missing from several. (b) No
rule said "do not narrate the picture"; the nearest was about text on screen. (c) The newest scripts still do it:
"Jesus drives the demon out. The man sees. He speaks."; "The servants drew out wine."; "The stone sank in. The giant
fell on his face."; "he jumped up". (d) Long sentences in the older files (to 31 words).
**Baked in.** Four fixed fields with needed keys; `adds:` on every spoken beat; 11 words a sentence; a check that the
words fit the beat's time; the COVER and MUTE tests.

### 5. Rhythm and micro-payoffs
**Already strong.** One hold-then-snap a video; "a small win about every 12 s"; edit rhythms in the variation engine.
**Weak.** (a) Pace was never written per beat, so nothing could check that it changes. (b) Payoffs were listed for the
whole video, not placed on beats; no page marks the NEW question after each. (c) Four older pages give four limits
for an unchanged shot (2.5, 3, 3.5, 4 s).
**Baked in.** `pace:` and `silence:` on every beat; `pays:` and `opens:` / `holds:`; limits of 15 s between payoffs,
three silences, never three beats at one pace.

### 6. The ending
**Already strong.** The hidden ending; S12, S13, S18; the loop whip.
**Weak.** (a) About 10 of 25 scripts answer the main question before the last line: canon ("He didn't." in line 2),
war ("It can be right. It's never clean."), unforgivable ("That's the sin: calling God's work evil." at line 10 of
14), trinity, moment, christmas, figtree, god2, bury, hell. (b) 9 end on a moral or a recap, all written on or before 16 Dec:
"Don't be the innkeeper."; "But Christmas can still turn pagan. When we forget whose birthday it is."; "It's whether
you'll follow it back to the Good."; "That's why, for the Fathers, every baptism is a Red Sea." (c) Older pages still
say "hold the final image 1 to 1.5 s" and "the answer at 60 to 75 %".
**Strong examples.** "On those three, the fire burned one thing: the ropes." · "The name he gave the boy... Jesus." ·
"The last person he healed before the cross was the man whose ear Peter cut off."
**Baked in.** `pays: MAIN` on the last beat only; "say what IS, never what you SHOULD"; the moral-shape check; the
answer's words must be in the last line; `loop:` is needed.

## 3. What our own viewers have shown (and what they have not)

Six videos have numbers: Joseph 70.3 % stayed (87.5 % average viewed), War 64.5, Canon 64.0, Prayer 63.3, Goliath 60.0
(about 105 % average viewed), Forgive 59.1 (77 %). Two have a curve (Joseph, Forgive). The curves were read off a graph
in steps (0.7 and 0.3 points): anything under about one and a half steps proves nothing. A rule needs three videos.

- **Supported, each by one or two videos:** keep the first person through the first cut (2); do not close the opening
  question before the last line (Forgive); nothing ending-shaped before the payoff (Prayer); do not answer the hook
  before about 8 s (Canon); no new place with new people on a set-up line (Forgive); a turn with new information holds
  (Forgive); a refrain the viewer can predict holds the end (Joseph).
- **Not supported:** that long sentences cost viewers (r = -0.03 over 24 sentences); that a line with few picture
  words costs viewers; that a bigger first-second movement or a question on screen from frame 0 holds more viewers.
- **Never measured:** stakes; echo narration; a payoff every 10 to 15 s; a turn every 5 to 8 s; silence.

So this skill is a craft standard built on the owner's brief, on what working studios agree on, and on the few things
our curves do show. It must be tested the way every other belief is: one change a video, a prediction logged first.

## 4. How the worked example scores, honestly

`docs/furnace/beats.md` is the furnace video as it was built, written in the new format. `python tools/qa_story.py
furnace` gives it 88 of 100: a pass, no FAIL, and three warnings that are real. The want arrives after 8 s (its beat
starts at 10.3 s and "would not bow" is heard at about 12.6 s); one sentence has 12 words (three names and a word the
picture already shows); "he jumped up" says what the picture shows. They are left in on purpose. The top of that file
says how each would be written today. Checked against the recording it also confirms that the sheet says the recorded
127 words, that every beat's words fall inside its times, and that the cut comes 0.47 s after the last word.

## 5. What a second reader then found (the same day)

The first version of the checker passed its own 76 self-tests. A second reader, who had not written it, then attacked
it with 72 trick sheets and compared the worked example with the built video. It found 15 kinds of fault. The worst:

- A note that ran on to a second line under `[VOICEOVER]` was read as narration. A narration line written as a bullet
  was dropped.
- The reverence check missed past tenses ("grinned") and a face named by its owner ("a grin on the fourth's face"). It
  failed lines where OTHER people laugh at a holy figure, and it forbade a saint the fear the text gives him (Peter
  "was afraid", Matthew 14:30).
- One quoted word let any long sentence pass as "a quotation".
- A `length:` line with a note on it switched the ending checks off.
- The worked example said things the built video does not show (no words on the last beat; a king who points).

Each was checked, fixed and turned into a self-test (139 now). What the tool still cannot see is said in SKILL.md
section 5: it reads the labels, not the story, so the by-eye tests are done on every script, whatever the score.
