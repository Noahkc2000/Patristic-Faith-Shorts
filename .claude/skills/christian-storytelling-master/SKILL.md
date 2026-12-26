---
name: christian-storytelling-master
description: Christian channel (Lampstand) — THE STORY LAYER of every Short: the one fixed BEAT SHEET that turns an idea into a story and that the 2D animation is built from. Load it for every new script, rewrite, re-cut, beat map or shot table, inside /engage (step 5a2), before any voiceover is recorded and before any scene code, and whenever the owner says story, storytelling, script, hook, stakes, pacing, "boring", "reads like a list", "preachy", "the ending is weak", "show don't tell". Six pillars — a reverent hook by 3 s; BUT / THEREFORE links, never "and then"; a want, a stake and a human struggle taken from the text (accurate, reverent, Orthodox in substance, never labelled); four fields a beat, [TIME / BEAT] [VOICEOVER] [2D VISUAL & CHARACTER ACTING] [SFX & PACING], where the voice never repeats the picture; fast-then-hold rhythm with a small payoff every 10 to 15 s; the answer as the last line, looping into frame 0. Checker tools/qa_story.py (85 or more, no FAIL). It binds the older script, hook, picture, face and sound skills and replaces none of them.
---

## WHAT TO DO (ten lines, added 2026-12-24)

1. One beat sheet per video: `docs/<video>/beats.md`. Start it with `python tools/qa_story.py --template <video>`.
2. Fill the spine first: the question, the kind of tension, the answer, who, want, stake, struggle.
3. Write the last line first: the answer, 10 words or fewer, what IS.
4. 9 to 13 beats in 45 s. Each beat has four fields: time and link, voiceover, picture and acting, sound and pace.
5. Every beat after the first is linked BUT or THEREFORE, with its reason. AND is a fault.
6. A want and a stake are known by 8 s, in the picture if not in the voice.
7. The voice gives what the picture cannot. The picture gives what the voice does not say.
8. A small answer at most every 15 s. A HOLD and a silence before the reveal. The answer is the last line.
9. Check: `python tools/qa_story.py <video>` (85 or more, no FAIL), then the eight tests by eye. Show the owner THE STORY IN ONE BLOCK.
10. No voiceover and no scene code before the sheet passes. The whole path on one page: `docs/ideas/SCRIPT_AND_HOOK_CARD.md`.

**Since 2026-12-26 the script rule comes first** (skill human-retention-scriptwriter: the owner's nine hard rules, every
channel). The script is written there, three lines a beat, and passes `python tools/qa_human_script.py`. The beat sheet
of this skill is then made FROM that script, with the line `script rule: human` in the sheet (the story check then allows
the longer sentences and asks for the faster payoff clock).
Where this page and that skill differ, that skill wins: sentence lengths swing between 12 to 16 words and 1 to 5 words
(not "all under 12"; none over 16); a reversal, a number shock or a reveal every 7 to 9 s (not every 15 s); the word
budget is counted at 155 words a minute (not 157); a Short is 45 to 60 s, never padded. Everything else here still holds.


# Christian Storytelling Master: the story layer and the beat sheet

Owner (2026-12-22): *"create or upgrade a dedicated storytelling skill ... specifically engineered for a high-retention
Christian 2D animated channel ... Do NOT overwrite or delete what is already working well; build on top of it and upgrade
every weak spot."* The owner is a beginner: explain every choice in plain, short sentences.

## 0. What this skill is

- **It is the STORY layer.** The channel already had a skill for each part of a video: the first frame, the question,
  the structure, the facts, the pictures, the faces and the sound. It had no single page where one video's story is
  written beat by beat with all of those side by side, and no check that reads such a page. That page is now the
  **beat sheet**, `docs/<video>/beats.md`.
- **It replaces nothing.** Each pillar below says which older skill owns the detail. Where two older pages disagree,
  section 8 and `docs/RULES_CURRENT.md` say which wins.
- **Truth > reverence > clarity > engagement** (scholar-script). No rule here outranks that order.
- **How sure we are** is in section 9. Most of this is craft that good studios agree on. Little of it is proven on our
  own six measured videos. Never tell the owner a rule "raises retention" unless section 9 says our numbers show it.

**What was weak (measured 2026-12-22 on the 25 narration files, 484 sentences; details and quotes in
`references/DIAGNOSIS_2026-12-22.md`):**
- The only automatic check for "and then" counted those two words. It fired on **0 of 25** scripts. A reading by hand
  found about **9** that are lists of facts or witnesses.
- The link words but / so / because are heard about **once every 16 seconds**. Seven scripts have no sentence that
  starts with "So" or "Because".
- About **10 of 25** answer their main question before the last line, and **9** end on a moral or a recap.
- About **12 of 25** never give anyone a want or a stake early.
- **12 %** of sentences have 12 words or more (the longest has 31). Line 1 is over 8 words in 8 scripts.
- The voice still describes the picture in the newest scripts ("he jumped up", "The stone sank in").
- **12 script pages use 9 different table layouts.** No page marks the link between beats. No page plans pauses beat by
  beat. One page (furnace) plans hands and faces.

## 1. The work, in order

1. `instant-question` first: the question, the guess, the crack (`docs/<video>/question.json`).
2. **THE SPINE** (section 2): who, want, stake, struggle, the kind of tension, the answer.
3. **The last beat first**, then the hook beat.
4. **The chain only:** one line a beat, `BUT ...` / `THEREFORE ...`. Read the chain aloud. It must be a story with no
   narration at all. If it is a list, fix it now.
5. The voice for each beat. Then the picture and the acting (what the voice does NOT say). Then sound, pace, silence.
6. Mark what each beat pays and what it opens.
7. `python tools/qa_story.py <video>` : 85 or more, no FAIL. Fix and run again.
8. The narration file comes OUT of the sheet: `python tools/qa_story.py <video> --vo --out voiceover/scripts/<video>.txt`
   (it never replaces a file that says other words unless you add `--force`). Then the older checks as before:
   `qa_script.py`, `qa_claims.py`, the cold reader, the picture board, the gate (`script_gate.py` shows the story row).
9. The animatic turns each beat into one to three shots with real camera numbers (`docs/<video>/animatic.json`).
10. **After the voice is recorded:** put the real times into the sheet and run `qa_story.py` again. It reads
    `src/data/<video>_words.json` by itself and says where the plan and the recording differ.
11. Build each beat as written: its acting, its contrast, its sounds, its silence.

Start a new sheet with `python tools/qa_story.py --template <video>`. Worked example with real times:
`docs/furnace/beats.md` (88/100, its three honest warnings are explained at the top of that file).

## 2. THE SPINE (the top of every beat sheet)

```
- video: furnace                 - length: 47.75
- message: one plain sentence a viewer could say to a friend afterwards
- question: WHAT DID THE FIRE BURN?          (on screen from frame 0, 7 words or fewer)
- tension: gap                               (gap | misread | stakes | turning : section 4, pillar 1)
- answer: the ropes                          (heard in the last beat and nowhere earlier)
- who: the person the story happens to       - want: what they want   - stake: what they lose if they fail
- struggle: the human struggle in ONE or two words (fear, pride, betrayal, endurance, doubt, grief, shame ...)
- in_text: where the want, the stake and the struggle are in the source, verse by verse; what is NOT stated
- ours: what in this telling is our reading and not the text's own words ("nothing" if nothing)
- holy: the holy figures in this video; a group with its members in brackets (the reverence guard reads every beat)
- ledger: docs/<video>/claims.md             - loop: how the last picture and line meet frame 0
```

## 3. THE BEAT SHEET (the fixed format, four fields a beat)

A **beat** is one move of the story: one or two sentences, 2 to 8 seconds, one to three shots. A 45-second video has
about 9 to 13 beats. Full grammar, every allowed word and an empty sheet: `references/BEAT_SHEET.md`.

The last beat of the worked example (`docs/furnace/beats.md`), exactly as it stands there:

```
### B12 · THE ANSWER
[TIME / BEAT] 43.50-47.75
- link: BUT (the fire did burn something on them: the one thing that held them)
- pays: MAIN (the ropes)
[VOICEOVER]
On those three, the fire burned one thing: the ropes.
- adds: MEANING, NUMBER (one thing: the turn of the whole story; the last word lands on the picture)
- read: slow; the planned pause before "the ropes"
[2D VISUAL & CHARACTER ACTING]
- shot: WS inside the fire, the SAME framing as frame 0; a slow drift that never stops; the cut comes while it still moves
- seen: the three stand in the fire, facing us, still tied; the ropes glow, char from the outside in, part coil by coil and fall as ash; ON "the ropes" their freed hands rise
- acting: the three: solemn, then peaceful as the ropes char, then relief ON "the ropes", mouths shut; the freed hands rise, each man his own way: Shadrach lifts both hands high, palms out; Abednego opens his out to the sides, palms up; Meshach holds his open hands in front of him and looks at them; the second and third a few frames later
- contrast: bound / free; the fire that killed the soldiers / the fire that only freed these three
- text: THE ROPES (one key word, landing ON the spoken word: the question from frame 0 is answered in the same place)
- holy: the three
[SFX & PACING]
- pace: HOLD (the result is held about 0.9 s while the camera still drifts)
- sound: the fire, close; the score thins to the drone and one held flute note; the soft crackle of burning fibre, one rope creak; a last unresolved chord that stops with the picture
- silence: 0.55 s before "the ropes" (the beds thin, the room tone stays)
```

| Key | Where | What to write |
|---|---|---|
| `link:` | TIME / BEAT | `HOOK` on beat 1. Then `BUT (why it reverses)` or `THEREFORE (why it follows)`. `BECAUSE` only for the one rewind after the hook. `AND` is a fault. |
| `plants:` | TIME / BEAT | `STAKE`, `WANT`, `CLUE`: the beat where the viewer first has it. |
| `pays:` | TIME / BEAT | `PROOF` (the first proof), `STEP` (a small question answered), `REVEAL` (a picture worth the wait), `INSIGHT` (a fact from Scripture or history they did not know), `MAIN` (the answer: last beat only). |
| `opens:` / `holds:` | TIME / BEAT | `opens:` a NEW question. `holds:` the main question, still open. |
| `turn: yes` | TIME / BEAT | the one big reversal, at 60 to 75 % of the length. |
| `adds:` | VOICEOVER | what only the voice can give: `WHO WHEN WHERE NUMBER WHY THOUGHT QUOTE MEANING QUESTION UNSEEN`. `ECHO` = it says what the picture shows. `SILENT` = no words. |
| `frame0:` | VISUAL (beat 1) | the first picture: its subject (the subject of line 1), what is light, what is dark. |
| `shot:` `seen:` `acting:` | VISUAL | size and angle and move · what happens · each person's FACE change, what the HANDS do, on which word. |
| `contrast:` | VISUAL | one contrast that means something: bound / free, one / many, high / low, light / dark, still / moving. |
| `text:` `holy:` | VISUAL | the words on screen (never the caption again) · the holy figures in THIS beat. |
| `pace:` | SFX & PACING | `FAST`, `STEADY` or `HOLD`. |
| `sound:` `silence:` | SFX & PACING | the place, the actions that are SEEN, what the score does · the drop, in seconds, and before which word. |

## 4. The six pillars

### Pillar 1 · THE REVERENT HOOK, 0 to 3 seconds
**Rule.** By 3 seconds the viewer holds one honest tension about something they already know, and frame 0 is a picture
you can read with the phone at arm's length: one subject, light against dark, already moving.

**Four honest kinds of tension. Name one in the spine.**
| `tension:` | What it is | Ours that worked or read strong | Its duty |
|---|---|---|---|
| `gap` | a known story and the detail nobody asked about | "The man who raised Jesus never speaks." (Joseph, 70.3 % stayed, our best) | the detail is really in the text |
| `misread` | a verse or story most people have wrong | "Most pictures of Daniel and the lions are wrong." | what the text does say, on screen by 7 s; never mock those who misread |
| `stakes` | a person about to lose something | "Three men were tied up and thrown into a furnace." | the threat is IN frame 0; a holy figure is never shown terrified |
| `turning` | the second everything changes, then one rewind | "Peter cut off a man's ear to protect Jesus." | only one rewind (`BECAUSE`), never two |

**The reverence test for a hook (all five, by eye).** (1) TRUE: its claim is in the ledger at "certain" or "strong", or
it says who claims it. (2) FAIR: a pastor, a teacher of church history and a curious sceptic would each call it fair.
(3) NOT BAIT: the tension is in the situation, never in making Christ, His mother or a saint look foolish, wrong or
shocking. (4) PAID: the first proof by 7 s, the whole promise by the last line. (5) PLAIN: no church word, no Greek, no
label in the first two seconds.

**Never:** a greeting, a title card, "In this video", "Did you know", "What if I told you", "You won't believe",
"shocking", "the truth they hide", a question the video does not answer.

**In the sheet:** `question:` and `tension:` in the spine; beat 1 has `link: HOOK`, `frame0:`, a `contrast:` and a sound
line with nothing under the voice but one soft real sound. In the first 7 seconds the picture, the voice and the words
on screen all say the same ONE thing, on purpose, so a viewer with the sound off still gets the hook. So `adds: ECHO`
costs nothing there. Beat 1 is line 1 and its picture: it ends at the first cut (over 5 s warns).
**Detail lives in:** instant-question · swipe-stopper (FIRST_2_DEVICES, OPENING_GATE, PLAYBOOK_0_7S) ·
HOOK_MASTER_SKILL.md. Their numbers still apply: line 1 has 8 words (11 at most); the question is open by 2 s;
something is happening by 1 s; the first cut comes when the chosen hook length says (standard: 2.0 to 2.8 s) and keeps the person the video opened on (`python tools/qa_firstcut.py`) [changed 2026-12-24: was "at 2.0 to 2.8 s" for every video; audit W11]; the first proof is on
screen by 7 s. `qa_story.py` shows these numbers and takes no points for them, because the older tools already do.

### Pillar 2 · BUT / THEREFORE, never "and then"
**Rule.** Every beat after the first is tied to the beat before it by BUT (it reverses or complicates) or THEREFORE (it
follows as a result). The longest stretch without a new BUT or THEREFORE is 8 seconds. Each turn makes the danger, the
dilemma or the cost bigger than the one before.

- **Write the reason in the brackets.** `BUT (the same fire killed the guards)`. A link with no reason is a guess.
- **The narrator does not have to say "but" or "so".** What matters is that the link is TRUE. The furnace voice says
  "but" three times and never says "so", and its story still holds together.
- **`BECAUSE` is the one step back in time.** When the hook starts at the END of the story, one beat may go back and
  say how it began. That beat is set-up, so keep it under 6 seconds and give the viewer something inside it. Never put
  it on a cut to a NEW place with NEW people while the voice only says a story is coming: Forgive lost 9 points in
  4 seconds at such a cut.
- **A label is not a link.** Typing BUT or THEREFORE in front of every fact does not make a story, and the tool cannot
  tell (it reads the labels). The DELETE and SWAP tests below can.
- **Lists of witnesses are "and then".** "Justin wrote... Irenaeus wrote... Athanasius listed..." is three AND beats.
  Keep the one witness the story turns on and send the rest to the pinned comment.
- **Two tests by eye.** DELETE: remove the beat. If the next one still makes sense, it was an and-then beat: cut it or
  give it a job. SWAP: exchange two beats. If nobody would notice, they are a list.

**Detail lives in:** retention-script law 3 and its section 3 step 4.

### Pillar 3 · VISCERAL HUMAN STAKES, accurate and reverent
**Rule.** Every video has a person who WANTS something and can LOSE something, and a human struggle the viewer knows
from their own life. The viewer has the stake and the want by about 8 seconds. All of it comes from the source, or is
said to be ours.

- **Two different things pull a viewer along.** The question on screen is what the VIEWER wants to find out. The want
  is what the PERSON in the story is trying to get. A video needs both.
- **Find the struggle in the text first.** Peter's fear in the courtyard, Naaman's pride, Thomas's doubt, the three in
  Babylon who must choose with no promise of rescue ("but even if He doesn't"). If the text is silent about what someone
  felt, do not invent it: show the cost and the choice, and write `in_text: ... not stated`.
- **Show the struggle in bodies, not in adjectives.** Each struggle has a reverent picture (a hand that tightens and then
  opens, one man standing in a kneeling crowd): the table is in `references/STAKES_AND_REVERENCE.md`, with the face
  beats and story poses the rig already has.
- **Holy figures keep the reverence guard.** Christ is hungry, tired, troubled and weeps, because Scripture says so. He
  never doubts the Father, never panics, never sins. Saints may fail where the text says they failed, and never where it
  does not. Two lists, and the tool reads both (`references/STAKES_AND_REVERENCE.md` section 3):
  (1) NEVER on any holy figure: a grin, a smirk, a snarl, a sneer, a scream, panic, teeth, a round or gaping open mouth,
  a wink, cowering; and in a beat with a holy figure never a dutch angle, a shake, a whip, a punch-in, a crash zoom or a
  worm's-eye view. (2) FEAR, FURY and LAUGHTER: never on Christ, His mother or an angel. On a saint, a prophet or an
  apostle only where the text says so, with the verse in `in_text:` ("Peter afraid: Matthew 14:30"); the rig still draws
  it inside the guard (wide eyes and a body that draws back, never a face of terror).
- **Orthodox in substance, never labelled.** The theology of every line is checked against the guard in
  `references/STAKES_AND_REVERENCE.md` (who Christ is, the Trinity, the cross, Mary, the saints, judgment, opponents). The
  voice never says "Orthodox", "Catholic" or "Protestant" as the answer (`docs/CHANNEL_DIRECTION.md`).
- **Wording as strong as the evidence, never stronger.** Every fact has a row in the claim ledger; an inference is said
  as ours.

**Detail lives in:** scholar-script (ledger, COMMON_TRAPS) · retention-script (want and stake) · SIX_PROOFS · object-truth
(CASTING_PROTOCOL) · face-acting.

### Pillar 4 · SHOW, DON'T OVER-NARRATE (the four fields)
**Rule.** Every beat has all four fields. Voice and picture are about the same thing in the same second, and each gives
something the other does not.

- **[VOICEOVER]: one breath a sentence.** 11 words or fewer. A sentence that is mostly a quotation (Scripture's own
  words, or a person's, inside quotation marks) may run to 16. Put the word that matters LAST. Vary the length: long,
  short, short. Fragments are welcome ("Not by him.").
- **The voice gives what a picture cannot:** a name, a number, a reason, a thought, their own words, what it means, what
  is not there. Write which one in `adds:`.
- **`ECHO` after 7 seconds is a warning.** If the voice only says what the hands and feet visibly do, cut the words and
  give the beat to the picture and the sound, or make the voice carry the cost or the reason instead. The last beat is
  free: there the answer lands in voice and picture at once, on purpose.
- **Two tests by eye.** COVER the picture: what did the voice give? MUTE the voice: what did the picture give? If either
  answer is "nothing", rewrite.
- **[2D VISUAL & CHARACTER ACTING]: acting is planned here, not at build time.** For each person: the FACE and what
  changes it, 0.2 s after the word that causes it; what the HANDS are doing (hands always have a job); the camera size
  and angle by meaning. Listeners react too. One `contrast:` a beat when the story has one.
- **[SFX & PACING]: three layers.** The PLACE (its own sound, which can get closer, thinner or stop), the ACTIONS that
  are seen (real recordings, read from the picture's data), the SCORE (enters, thins, swells, stops). Christian channel:
  nothing under the hook sentence but the voice; never a deep thud, a boom, a sub-bass hit, a riser or a stinger. The
  soft thud of a real thing that is SEEN (a log dropped on the pile) is an action sound: say what makes it and that it
  is soft, or the tool asks.

**Detail lives in:** shot-design (coverage, angles, VISUAL_STORYTELLING) · creative-visuals (and its picture bank, `tools/picture_pick.py`) · face-acting · body-language
· sound-design · `tools/voice_sheet.py` (how the narrator reads it).

### Pillar 5 · ACCORDION RHYTHM and MICRO-PAYOFFS
**Rule.** The pace squeezes during conflict and stretches before a reveal. About every 10 to 15 seconds the viewer is
paid something small, and each payoff opens the next question.

| `pace:` | Voice | Picture | Sound |
|---|---|---|---|
| `FAST` (squeeze) | 3 to 7 words a sentence, the verb early | a cut every 1 to 1.5 s, bodies and camera moving | the place gets closer and louder; actions land on their frame |
| `STEADY` | 6 to 11 words | one clear picture for 2 to 3 s, one move | the bed and one or two action sounds |
| `HOLD` (stretch) | no words, or one short line | the picture waits 0.6 to 1.0 s and only breath and eyes move; then one fast move, 4 to 5 frames long, lands ON the word | the background sound and the music get thinner 0.4 to 0.7 s before the line; the quiet sound of the room stays (never dead silence) |

- **Fast means short sentences and quick cuts, never faster speech.** Marcus stays at about 157 words a minute (measured; seconds x 2.6 = words) [changed 2026-12-24, second pass: was "150 to 165"; audit W17]. The
  voice is never sped up or time-stretched.
- **One big "wait, then a fast move" in each video,** on the beat just before the turn. A second, smaller one before
  the last line. Three silences at most in a video: more than that and they stop working.
- **Never three beats in a row at one pace.**
- **Payoffs.** The first PROOF by 7 s. Then no more than 15 seconds between one payoff and the next. A payoff is
  something the viewer can repeat to a friend: a proof, a small question answered, a picture worth the wait, a fact from
  Scripture or history they did not know.
- **Every payoff leaves a question.** `opens:` a new one, or `holds:` the main one. A beat that pays everything and
  opens nothing tells the viewer the video is over.
- **In the last 12 seconds open no NEW question.** Only `holds:`.
- **The TURN sits at 60 to 75 %. The answer does not.** The answer is the last line.

**Detail lives in:** instant-question (ASK, GUESS, CRACK, STAIRCASE, TURN, SNAP) · retention-script (hold then snap, the
hero moment) · variation-engine (edit rhythms, re-hook types) · sound-design (the Silence Rule).

### Pillar 6 · THE CLIMAX IS THE ENDING, and it loops
**Rule.** The truth of the video is the last EVENT of the story, said in one short line. Nothing comes after it.

- **Say what IS, never what you SHOULD.** "On those three, the fire burned one thing: the ropes." is a fact of the story
  and the whole message. "Don't be the innkeeper." is a sermon line.
- **The "and the lesson is" test.** If adding that sentence would make the video clearer, the story has not shown it
  yet. Fix the story, never add the sentence.
- **The last line:** 10 words or fewer, the answer word last or in the last 1.5 seconds, it answers the question that
  has been on screen since frame 0.
- **The answer is heard in the last beat and nowhere earlier** (`pays: MAIN` on the last beat only).
- **Never in the last 12 seconds:** "And that's why", "In the end", "The lesson", "Remember", "Next time you", "Amen",
  "God bless", a summary, "follow for more".
- **The last line says the thing itself.** It never starts by summing up ("So ...", "And so ...", "Thus ...",
  "Therefore ...") and it is never a question.
- **The last beat is an ACTION that lands on the line** (Jesus rises on "That", the ropes part on "the ropes"), never a
  held tableau.
- **The cut** comes 0.3 to 0.6 s after the last word. No fade. The score stops unresolved.
- **The loop.** The last picture meets frame 0 (the same place, framing or object) and the last line can run straight
  into line 1. Read them aloud as one. Write how in `loop:`.

**Detail lives in:** `docs/CHANNEL_DIRECTION.md` section 5 (hidden ending) · retention-script law 7 · viral-polish
(LoopWhip) · variation-engine (payoff and loop types).

## 5. What the tool checks (`python tools/qa_story.py <video>`)

It reads `docs/<video>/beats.md`. When they exist it also reads, by itself, `voiceover/scripts/<video>.txt` and the
recorded word times in `src/data/<video>_words.json` (word times that are only an estimate are named as such and are
not used). The score starts at 100. Each FAIL takes 12 points and each WARN takes 4. A sheet passes with 85 or more and
no FAIL. `--say` shows every row; `--vo` prints the narration; `--template <video>` writes an empty sheet;
`--self-test` runs the tool's own 142 checks (a clean sheet, then one planted fault after another). It ends with THE
STORY IN ONE BLOCK: paste that block for the owner.

| Pillar | FAIL | WARN |
|---|---|---|
| 1 hook | no `question:` or `tension:`; a banned opener or a clickbait word; beat 1 has no `frame0:`, has no words, or does not start at 0; a deep hit, a boom, a sub-bass hit, a riser or a stinger in any `sound:`, `silence:` or `score:` line | the question over 7 words; no `contrast:` on beat 1; frame 0 and line 1 share no word; score, music, a whoosh or ambience under the hook; a bare "thud" (say what real thing makes it, and that it is soft); beat 1 longer than 5 s |
| 2 links | a beat with no link; two or more `AND`; over 12 s with no BUT or THEREFORE (the stretch up to the end counts); over 10 s of set-up that pays nothing | a link with no reason; two links in one beat; a reason that starts with "and" or "then"; one `AND`; over 8 s with no turn; over 6 s of set-up; fewer than two BUT or no THEREFORE; more than one rewind |
| 3 stakes | `who` / `want` / `stake` / `struggle` missing; no beat plants the stake or the want (or only after 20 s); a never-word on any holy figure (grin, smirk, snarl, sneer, scream, panic, teeth, a round open mouth ...); fear, fury or laughter on Christ, His mother or an angel; a forbidden camera word in a beat with a holy figure; "in the Orthodox Church we..." | stake or want later than 8 s; fear, fury or laughter on any other holy figure with no verse for it in `in_text:`; no `in_text:` or `ours:`; no ledger file; a church label in the voice; a church word in the first 3 s; holy figures named in the spine and found in no beat; a graphic word |
| 4 four fields | no narration at all; a field missing; `seen:`, `acting:`, `pace:` or `sound:` missing; times with a hole or an overlap; the beats end more than 2 s away from the spine's `length:`; a sentence over 16 words (a quotation over 22); three or more of 12 words or more; no `adds:`; an echo in more than a quarter of the beats | each sentence of 12 to 16 words (a quotation over 16); a quotation mark that is never closed; `ECHO` after 7 s; the words do not fit the beat's time; a beat over 8 s or under 1 s; over 4 s with no change named in `shot:`; no `shot:` line; fewer than three contrasts; a key it does not know; a key written twice; the beats end 0.5 to 2 s away from `length:` |
| 5 rhythm | a `pace:` or `pays:` word it does not know; over 20 s between payoffs; `MAIN` before the last beat | three beats in a row at one pace; no HOLD; no silence, more than three, one outside 0.3 to 1.0 s, or one with no length; a hold that sets up nothing; no PROOF in the first 10 s; over 15 s between payoffs; a payoff that opens nothing; a NEW question in the last 12 s; the turn not marked once, or ending before 40 % or starting after 90 % |
| 6 ending | the last beat does not pay `MAIN` or has no words; wrap-up words in the last 12 s; the last line over 14 words; the last line is a question; no `loop:` | the last line over 10 words; a moral shape ("Don't...", "we must", "that's why"); a last line that starts "So", "And so", "Thus" or "Therefore"; the answer's words missing from the last beat, or heard earlier; no word shared by the last line and line 1 or the question; the cut under 0.25 s or over 0.75 s after the last word (the rule is 0.3 to 0.6 s) |
| the recording | the sheet and the script file say different words | a beat's words fall outside its times; under 90 % of the sheet's words found in the recording |

**A quotation** is a sentence with most of its words inside quotation marks. One quoted word does not make a long
sentence a quotation.

**Shown, with no points taken** (another tool owns each): the length of line 1 (`qa_script.py`), when the first proof
comes (`hook_scorecard.py`), where the turn sits when it is near 60 to 75 % (`qa_question.py`), words on screen that
repeat the voice, a beat where the voice line and the picture line use the same words.

**What only a person can judge** (the tool says so at the end of every run):
- whether a link is TRUE. **The tool reads the labels, not the story.** A list of facts with BUT or THEREFORE typed in
  front of each one can pass with no FAIL. Only the CHAIN, DELETE and SWAP tests (section 7) catch that, so they are
  done on every script, whatever the score;
- whether the voice repeats the picture (COVER and MUTE): the tool only knows what `adds:` says;
- whether the hook is fair, and whether the last line is the story's own event;
- whether a face is right for the moment. The tool finds forbidden WORDS. It cannot see a drawing.

## 6. Where it joins the rest

- `/engage` step 5a2 · `docs/BUILD_CHECKLIST.md` step **A3S** (`python tools/checklist.py <video>` calls it DONE only
  when the sheet exists AND passes `qa_story.py`) · the skill router names this skill at the idea and script stage ·
  `tools/script_gate.py` prints a `story` row (a video whose voice was recorded before 2026-12-22 is not asked for a
  sheet) · the hook audit ends with a `STORY:` line.
- The beat sheet is the fixed form of the "script as a shot table" for every NEW video. Older script pages stay as they
  are. The other blocks of `docs/<video>/script.md` stay: the hook audit, the clarity check, the four aims.
- A beat becomes one to three shots in the animatic. The sheet says WHAT each beat must do; the animatic says with which
  camera.

## 7. Eight tests by eye (two minutes, every script)
1. **CHAIN:** read only the `link:` lines aloud. Is it a story?
2. **DELETE** and 3. **SWAP** (pillar 2).
4. **COVER** and 5. **MUTE** (pillar 4).
6. **BREATH:** read every sentence aloud at Marcus's pace. One breath each.
7. **FAIR:** the pastor, the teacher and the sceptic (pillar 1).
8. **LOOP:** read the last line and line 1 as one sentence.

Do all eight even when the tool says 100. The tool reads what the sheet SAYS: it checks that every beat has a link,
that the links are spaced, that the words are short. It cannot know whether a link is true or a line is fair.

## 8. Where the request met older rules (what wins)

| The request said | An older rule said | This skill |
|---|---|---|
| a hook in 0 to 3 s | the gap by 2 s, an event by 1 s, the first proof by 7 s; hook lengths from snap to held (variation-engine) | all of them stay; the hook beat is line 1 and its picture and ends at the first cut: usually by 3 s, a held hook by 5 s (longer warns) |
| sentences under 12 words | line 1: 8 words, 11 the limit; other lines "about 20 at most" | 11 or fewer everywhere (12 to 16 warns, three such or one over 16 fails); a sentence that is mostly a quotation may run to 16 (over 22 fails); line 1 keeps its tighter limit |
| a BUT or THEREFORE every 5 to 8 s | "a turn every 8 to 12 s" (older playbook) | 8 s warns, 12 s fails |
| a payoff every 10 to 15 s | "a small win about every 12 s" | the same thing: 15 s warns, 20 s fails |
| foley hits | no deep thud, sub-bass or riser on this channel | "hit" means the real sound of an action that is SEEN (a soft thud of a log on the pile is fine: say what makes it); never a deep hit, a boom, a sub-bass hit, a riser or a stinger |
| rapid pacing | Marcus is never sped up or stretched | fast = short sentences and quick cuts at the same speaking speed |
| an Orthodox Christian perspective | for every Christian; Orthodox in substance, never labelled | the theology guard checks the substance; the voice never uses the label |
| the moral through the climax | one message said plainly (clarity pass) | the message is said as what HAPPENED or what IS |
| (the answer) | "the answer at 60 to 75 %" (older map) | the TURN is at 60 to 75 %; the answer is the last line (2026-12-20, Forgive's curve) |
| never narrate the picture | "say it, see it"; the hook stack | same subject, different information; ECHO is free in the first 7 s and in the last beat |

## 9. How sure we are (say this to the owner; never overstate it)

Six videos have numbers. Four have a curve. A rule needs three videos that agree (`docs/WHAT_HOLDS_OUR_VIEWERS.md`).

| Pillar | What OUR numbers say | Standing |
|---|---|---|
| 1 hook | The kind of opener changed and "stayed to watch" did not (63.3, 64.0, 64.5 %). A bigger first-second movement and a question on screen did not go with more viewers staying. Keeping the first person on screen through the first cut is a craft rule: our four curves do not separate on it (2026-12-24). | a craft bar, not a law |
| 2 links | A turn that brought NEW information held in Forgive (half the expected loss) and did not in Prayer (24 to 31 s, 1.2 times the expected loss). A restart over a new place with new people cost 8.6 points in 4 s where 4.7 were expected (Forgive); Prayer held through one; Canon's is unclear (1.1 or 1.7 times, depending on which trend is used). No study, ours or anyone's, measures a turn every 5 to 8 s on Shorts. | 1 video each; the spacing is the owner's standard, untested |
| 3 stakes | Nothing measured. Forgive had higher stakes and more likes and shares for each view; Joseph held viewers better. | craft agreement (story research), untested here |
| 4 voice and picture | Sentence length explains nothing in the 45 sentences we can measure. Short sentences are a rule for breath and for the ear. Whether an echo line costs viewers is unmeasured. | craft |
| 5 rhythm, payoffs | Joseph fell slowly over its last 40 % (77 to 69 %, about what its own trend expects); nobody can say the refrain did it. Forgive bled through four citations. The 10 to 15 s spacing is untested on Shorts. | 1 video each |
| 6 ending | Two videos lost more than usual right after they answered: Canon at 3.7 s (25.8 % of those watching gone from 4 to 8 s; 15 to 18 % in our other curves; it also cut to a new hall in those seconds, so the cause is not clear) and Forgive at 45 s (its last line lost twice what the trend expects). CORRECTED 2026-12-24: Prayer did not lose 23 points after a line that sounded final; its curve is level there and the loss is in the final second. A loop is about people watching again (average viewed). We have no sign that it changes "stayed to watch". | two videos, in two different places; still our strongest signal |

**One change per video.** Log a prediction before the upload. When a curve comes in, read it with
`tools/retention_sheet.py` and write here which pillar it speaks to.

## HONEST LIMITS, ADDED 2026-12-24 (after the research pass: `docs/research/TOPTIER_2026-12/03_HOLD_VIEWER_RESEARCH.md`)

- The causal chain (BUT, THEREFORE) is the best-supported pillar: events tied by cause are recalled better (r = 0.29), and a scrambled order costs about d = 0.44. All of that is memory and understanding. Nobody has tested it on staying.
- The clocks (a link every 8 s, a small answer every 15 s, a want by 8 s, a turn at 60 to 75 %) have no source. They are working numbers that keep a sheet honest.
- The ending rule has the most behind it: three of our own videos lost viewers after an early answer, and people judge an experience by its peak and its end (r = 0.58 across 174 effects). Length hardly matters to that judgement.
- "The voice and the picture each give what the other does not" matches the strongest finding on words and pictures: the same sentence heard and shown at once does nothing or harms, and a few different key words help.
- A story score of 85 says the sheet is well formed. It does not say viewers will stay: none of the six pillars is proven on our own videos yet.
