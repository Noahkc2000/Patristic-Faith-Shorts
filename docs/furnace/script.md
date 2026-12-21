# "The fire burned one thing" (furnace), Daniel 3: final script and shot table (2026-12-21)

Idea no. 32 of `docs/VIDEO_IDEAS_TOP50_2027.md` ("The Fire Burned Exactly One Thing"). Christian channel, for every
Christian (no labels). Composition `FurnaceVideo`. Voice: Marcus, eleven_v4, take a of three (`docs/furnace/takes.md`),
pauses capped with `tools/voice_edit_clean.py`, never time-stretched. 127 words, 47.75 s. Narration file
`voiceover/scripts/furnace.txt`; word times `src/data/furnace_words.json`; cuts `src/furnace/furnaceTimes.ts`.
Claims: `docs/furnace/claims.md` (qa_claims 100/100). The question: `docs/furnace/question.json` (95/100).

## Title options
1. The Fiery Furnace Burned Exactly One Thing (first choice)
2. What Did the Fire Burn in the Fiery Furnace?
3. Shadrach, Meshach and Abednego: What Burned?
4. The Detail Everyone Misses in the Fiery Furnace
5. Three Men in the Fire: It Burned One Thing

## The one message (one line)
The fire was real, but on the three men who would not bow it burned only one thing: the ropes that tied them.

## Want and stake
- **Want:** the three want to stay faithful to their God and will not bow to the king's statue. The king wants them to
  bow or burn.
- **Stake:** their lives, in a furnace hot enough to kill the soldiers who throw them in.
- Honest note: the WANT is fully said only at 12.6 to 20.4 s ("would not bow", "even if He doesn't, we will not bow"),
  not by 8 s; by 8 s the viewer has the stake (tied, thrown into a furnace, the soldiers killed).

## The final script (as recorded)
```
Three men were tied up and thrown into a furnace.
They walked out alive. You'd guess the fire burned nothing.
But it killed the soldiers who threw them in.
Shadrach, Meshach and Abednego would not bow to the king's gold statue.
They told him: "Our God can save us. But even if He doesn't, we will not bow."
Furious, he made the furnace seven times hotter.
But when he looked into the fire, he jumped up.
"Didn't we throw in three? I see four, walking in the fire. And the fourth looks like a god."
The king said their God had sent an angel.
They came out. Hair not singed. Clothes not burned. No smell of smoke.
On those three, the fire burned one thing: the ropes.
```

## The shape (the instant question and the hold)
- **ASK (0 to 2 s):** WHAT DID THE FIRE BURN? on screen from frame 0 (5 words). Form: the voice makes a CLAIM ("Three men
  were tied up and thrown into a furnace."). Door: notice (a detail in a known story nobody stops on).
- **GUESS (5.44 s):** said aloud: "You'd guess the fire burned nothing." Key word NOTHING? on "nothing" (6.90 s).
- **CRACK (7.77 s; proof on screen by about 8.2 s):** "But it killed the soldiers who threw them in." Two helmets and a
  spear on scorched brick, NOTHING? struck through on "killed" (8.15 s), DANIEL 3:22.
- **STAIRCASE:** why they were thrown in (would not bow, 12.6 s) · who the fourth is (the king: their God sent an angel,
  34.7 s) · did the fire touch them? hair, clothes, smell: no (38.9 to 43 s).
- **TURN (27 to 34 s, 57 to 71 % of the video):** the king jumps up: "I see four."
- **SNAP:** the last line answers the question on screen: "the ropes" (46.88 s). The video ends at 47.75 s and loops: the
  last picture has the same framing as frame 0.
- **ONE hold-then-snap:** 24.92 to 27.54 s, the king leans slowly toward the fire (hold), then is on his feet in 4 to 5
  frames on "jumped" (27.00 s).
- **ONE spectacle:** `lightReveal` 32.13 to 34.6 s, the fourth in the fire, peak on "god" (33.80 s). **ONE hero moment:**
  43.5 to 47.75 s, the ropes burn away. Both in `docs/furnace/hero.md`.
- Opening: device `mid-fall`, opener family cold open. Three opening versions were drawn and compared (see
  `docs/furnace/hook_lab.md`); the one from inside the fire was chosen.

## [3-SECOND HOOK AUDIT] (covers 0 to 7 s)
- **Family / device:** cold open / `mid-fall`.
- **Line 1 (10 words):** "Three men were tied up and thrown into a furnace." First word at 0.12 s; "tied" (the planted
  clue) at 0.96 s; "thrown" 1.82 s; "furnace" 2.68 s.
- **Frame 0:** seen from INSIDE the furnace through its arched mouth: the three tied men (ropes round chest and arms) on
  the sill, the first one already in the air falling toward the lens, two soldiers behind, flames across the bottom and
  sides, blue sky and the king's dais far off. On screen: WHAT DID THE FIRE BURN? above the arch.
- **1 s event:** the men are heaved in one, two, three toward the lens (the third on "thrown").
- **First cut (2.23 s), a match cut on the arch, same subject:** from outside, the mouth full of fire, the last man going
  in; on "furnace" (2.68 s) the flames rush out over the two soldiers.
- **2 to 7 s:** three beats: the flames out (2.68 s), three heads walk out of the fire (3.52 s, DANIEL 3:26), close on the
  youngest with NOTHING? (5.34 s / 6.90 s). First proof at 7.68 to 8.2 s (helmets, DANIEL 3:22).
- **Promise / paid at:** "the fire burned something": cracked at 7.77 s, paid by the last word at 46.88 s.
- **Hook score:** `python tools/hook_scorecard.py --words src/data/furnace_words.json --plan docs/furnace/hook_plan.json`
  = **95/100**, G1 PASS (S5 half marks: the first proof lands at 7.8 s, not by 7 s).
- **Honest weak point:** the question on screen ("FIRE") and line 1 ("furnace") share no word (qa_question WARN Q7,
  hook lab headline fault).

## The script as a shot table (times from the real voice)

Hands and faces are the PLAN for the builders. Saints (`holy`) stay calm: solemn, peaceful, mild concern, awe; mouths
closed except Shadrach on his own words (16.43 to 20.8 s). The king speaks 27.54 to 34.2 s. Nobody sees the three
without ropes until the last shot.

| # | Time | Words | Shot size and angle | What is seen | HANDS | FACE | Text on screen | Sound |
|---|---|---|---|---|---|---|---|---|
| H1a | 0.00 | Three men were tied up and thrown into | MS, from inside the furnace looking out through the arch, slightly low | the first tied man already falling toward the lens, the other two heaved off the sill after him; two soldiers behind; flames across the bottom; blue sky, the dais far off | the three: bound at the chest and arms, fists closed under the rope; soldiers: both hands shoving at the men's backs | the three: solemn, eyes open (no fear); soldiers: strain | WHAT DID THE FIRE BURN? (from frame 0) | the furnace roar, a body's rush; voice from 0.12 s; nothing else |
| H1b | 2.23 | a furnace. | WS from outside, match cut on the arch | the mouth full of fire, the last man going in; the flames rush out over the two soldiers on "furnace" | soldiers: arms thrown up, palms out, shielding | soldiers: effort turns to alarm about 0.2 s after "furnace" | (headline off at the cut) | fire whoosh out |
| H2 | 3.52 | They walked out alive. | same framing as H1b | three heads walk out of the fire, framed from the shoulders up | (hidden: shoulders up) | the three: peaceful | DANIEL 3:26 | fire bed, steps |
| H3 | 5.34 | You'd guess the fire burned nothing, | CU, the youngest (Meshach), eye level | his calm face lit by the fire | (out of frame) | peaceful, a slow blink before | NOTHING? on "nothing" (6.90 s) | fire bed |
| H4 | 7.68 | but it killed the soldiers who threw them in. | insert, high, close | two bronze pointed helmets and a spear on scorched brick at the mouth | none (objects only) | none | NOTHING? struck through on "killed" (8.15 s) · DANIEL 3:22 | a helmet settles on brick, embers |
| S5a | 10.28 | Shadrach, Meshach and Abednego | MS, the three standing in the bowed crowd, staged in depth | everyone else on their knees; the three upright | the three: hands at their sides, still (a choice: standing is the act) | solemn | the three names as labels* | crowd murmur, music of the herald far |
| S5b | 12.50 | would not bow to the king's gold statue. | extreme wide, LOW, past the three toward the statue | the gold statue 27 m tall and very narrow on the plain of Dura | a bowing man in the foreground: palms flat on the ground | (far) | GOLD STATUE · 90 FT* | wind over the plain |
| S6a | 15.30 | They told him: "Our God can save us, | OTS over the king's shoulder onto Shadrach, under the awning (violet shade) | Shadrach answers the king | Shadrach: one hand on his chest; king: hand on the throne arm | Shadrach: steady, mouth moves on his own words | (none) | room tone under the awning |
| S6b | 18.06 | but even if He doesn't, | reverse: MCU Shadrach, eye level | his face, the two others behind | Shadrach: palm up, open, toward heaven (offering, not a fist) | calm, firm | DANIEL 3:18* | (voice only) |
| S6c | 19.60 | we will not bow." | MCU the king, LOW | the king hears it | king: fist closing on the throne arm | pride turns to fury about 0.2 s after "bow" | (none) | cloth rustle |
| S7a | 21.22 | Furious, | CU the king, low | the king points at the furnace | king: arm out, index finger pointing | righteousAnger / stern (never a cartoon) | (none) | (voice) |
| S7b | 22.32 | he made the furnace seven times hotter. | WS the furnace, smoke over the sun | men feed the fire, the flames go white-hot | stokers: both hands on long poles feeding fuel | (far) | SEVEN TIMES HOTTER* | fire rises |
| S8 | 24.92 | But when he looked into the fire, he jumped up. | MS the king on his dais, low | HOLD: he leans slowly toward the fire; SNAP: on his feet in 4 to 5 frames on "jumped" (27.00 s) | king: hands grip the throne arms, then push him up | stern turns to shock on "jumped" | (none) | a hush at 27 s |
| S9a | 27.54 | "Didn't we throw in three? | MCU the king, turning to his officials (OTS on an official) | he asks the official beside him | king: hand flung toward the fire, palm open | shock; mouth moves on his own words | (none) | (voice) |
| S9b | 29.70 | I see four, walking in the fire, | from the king's eye line into the mouth (POV-like, not the three's) | four shapes walking in the white-gold fire, shoulders up | (hidden) | (far) | 3 → 4* | fire, steps in fire |
| S9c | 32.13 | and the fourth looks like a god." | inside the fire, MS | THE SPECTACLE: a taller figure of light beside the three, no face; peak on "god" (33.80 s) | the three: still bound, hands unseen behind the flames | awe (holy), quiet | (none) | the fire thins to a hush |
| S10 | 34.60 | The king said their God had sent an angel. | MCU the king, the witness | the king in awe, the light on his face | king: one hand open on his chest | shock turns to awe | DANIEL 3:28* | (voice) |
| S11a | 37.64 | They came out, | MS at the mouth, late afternoon, the fire low | the three step out, framed from the shoulders up, officials crowd round | officials: hands reaching to look | the three: peaceful | (none) | steps on brick, crowd |
| S11b | 38.81 | hair not singed, | CU an official's hand near a head | an official looks at the hair | official: two fingers lift a lock of hair | wonder | DID IT BURN? HAIR: NO | (voice) |
| S11c | 40.23 | clothes not burned, | insert, the hem of a robe, low | the cloth whole, no scorch (the hem only: chest and arms stay out of frame so the ropes' absence is not shown early) | official: thumb and finger test the cloth | (none) | CLOTHES: NO | cloth rub |
| S11d | 41.87 | no smell of smoke. | MCU an official leaning in | he sniffs, finds nothing | official: hand lifted, palm in | puzzled wonder | SMELL: NO | breath in |
| S12 | 43.50 | On those three, the fire burned one thing: the ropes. | MS inside the fire, the SAME framing as frame 0 | THE HERO MOMENT: the ropes glow, char and fall away as ash; the three lift their freed hands on "the ropes" | the three: wrists come apart, palms open, rising | awe, peaceful (never grinning) | (none; the caption carries "the ropes") | a held breath, rope crackle, the score stops unresolved |

\* = a suggestion for the builders, not part of the decided design. The words on screen fixed by the design are the question, DANIEL 3:26, NOTHING? (struck through), DANIEL 3:22 and the tally DID IT BURN? HAIR / CLOTHES / SMELL: NO. SEVEN TIMES HOTTER and DANIEL 3:28 are suggestions too.

Loop: hard cut from S12 (inside the fire, the frame-0 framing) into frame 0.

## Clarity check (CLARITY_PASS)
- **Message (15 words or fewer):** The fire was real, but on the three it burned only the ropes.
- **Whys covered:** thrown in → "would not bow to the king's gold statue" · the soldiers died → the furnace was made
  "seven times hotter" (said at 22 s; the link to the deaths is shown, not said) · hotter → "Furious" · jumped up → "I see
  four" · the fourth → "their God had sent an angel" · unharmed → the angel (implied by the line before) · the ropes →
  the last line.
- **Links named:** "tied up" (line 1) ↔ "the ropes" (last line): the same rope is in frame 0 and in the last shot.
- **Every name tagged:** the three names spoken and labelled; "the king" (Nebuchadnezzar is never named; the label
  stays "the king" so nothing new is added); DANIEL 3:18, 3:22, 3:26, 3:28 on screen.
- **Gaps found:** (1) "And the fourth looks like a god." lost the third cold reader → the next line now says plainly
  "The king said their God had sent an angel." (2) "God had not left them alone." lost the same reader → replaced by the
  angel line. (3) "who was the fourth?" is left open on purpose (the pinned comment question).
- **Still assumed:** nothing essential. That the soldiers died BECAUSE of the extra heat is shown on screen, not said.
- **On mute:** the question on screen, NOTHING? struck through over the helmets, the tally HAIR NO / CLOTHES NO / SMELL NO,
  and the burning ropes carry the whole chain.

## The four aims
1. **The viewer works it out:** the answer is in frame 0 (the ropes) and the word "tied" is heard at 0.96 s; the guess
   ("nothing") is said for them and cracked by Scripture; the tally narrows it down to the one thing that is gone.
2. **Entertained:** a famous rescue told as a small mystery: bodies falling into fire, a king leaping up, a fourth
   figure, and the answer kept back to the last word.
3. **Educated clearly:** six verses of Daniel 3 on screen or in the words; every claim is in the ledger; the one
   inference (ropes) is said plainly in the pinned comment; the king's words are shortened, not changed in sense.
4. **The owner's perspective:** God does not always keep His people out of the fire; He is with them in it, and what the
   fire takes is what held them. Shown from Scripture alone, with no label.

## The stranger test (cold reader)
Third reader (almost-final draft; `docs/furnace/cold_read_3.json`): message right, answer "the ropes" right; lost at "And
the fourth looks like a god." and at "God had not left them alone." (since replaced). Would have stopped at "Hair not
singed." Asked: who was the fourth (the comment question). Score 60/100 FAIL (two LOST lines, one WHY not recorded).
**No reader has heard the exact final wording.**
