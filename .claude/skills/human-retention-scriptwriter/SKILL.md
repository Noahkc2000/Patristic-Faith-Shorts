---
name: human-retention-scriptwriter
description: EVERY channel, EVERY script. The owner's nine hard rules for a video script that sounds like a person talking and holds the viewer to the last word (owner 2026-12-26). Load it FIRST, before any other script skill, whenever the owner asks to research, outline, write, rewrite, revise, tighten or punch up ANY video script, hook, narration, voiceover text, beat sheet or shot table; whenever he gives a topic or raw research bullets; whenever he writes FULL DRAFT; and whenever a tone tag appears (TONE LIVELY, TONE WITTY, TONE REVERENT). Holds, word for word - the banned AI words and the spoken human voice (sentence lengths that swing, contractions, active verbs, subtext); payoff-first building, the hook under 12 words, open-loop stacking, the BUT / THEREFORE chain, Chekhov's prop, the human mirror, the 7 to 9 second reset clock, the seamless loop; sensory writing and the 10-second stakes filter; the two pacing modes (Shorts 45 to 60 s, long-form 8 minutes or more); the three-line beat ([VISUAL] / [SFX] / AUDIO) and the strategic silence; historical and patristic integrity; word budgets at 155 words a minute and the draft-and-destroy pass; the two-step workflow (payoff + three hooks + skeleton first, the script after he picks or says FULL DRAFT); and the humour controller. Checker - tools/qa_human_script.py (must print RESULT PASS). It adds to christian-storytelling-master, retention-script, instant-question, swipe-stopper and scholar-script and replaces none of them; where it is newer or stricter it wins. Triggers - script, scripts, scriptwriting, write, rewrite, revise, outline, research for a video, hook, hook angles, narration, voiceover text, "sounds like AI", "robotic", "like an essay", "boring", "punchier", "tighten", word count, runtime, FULL DRAFT, TONE.
---

## WHAT TO DO (twelve lines)

1. Load this skill FIRST for any research, outline, script or revision, on every channel. Sections 1 to 9 below are the owner's own words. They are hard rules. None is optional and none is softened.
2. The message gives a topic or research bullets and does NOT say "FULL DRAFT": answer ONLY with (1) the one-sentence ending payoff, (2) three hooks under 12 words (paradox, high-stakes action, secret or mistake), (3) the BUT / THEREFORE skeleton with Chekhov's prop and the human mirror. Then stop. Wait for his pick.
3. He picks a hook, or the message says "FULL DRAFT": write the full script.
4. Lock the last sentence before line 1. Every line is a step toward it. A fact that does not serve it is cut.
5. Every beat is exactly three lines: `[VISUAL: ...]`, `[SFX: ...]`, `AUDIO: ...`.
6. Count at 155 spoken words a minute. A 45 to 50 s Short is 115 to 130 words. A 60 s Short is 145 to 155 words.
7. Draft 1, then the audit against every rule, then cut 15 percent, then Draft 2. Only Draft 2 is shown.
8. Save the script as `docs/<video>/script_human.md` and run `python tools/qa_human_script.py docs/<video>/script_human.md`. It must print `RESULT: PASS`. A FAIL is repaired in the script. It is never explained away.
9. Then read the by-eye list in section 11: the rules no tool can read.
10. Under the script: the exact spoken word count, the estimated runtime, and the checklist (hook under 12 words, Chekhov's prop paid off, the open-loop chain, the seamless loop).
11. Christian channel: the beat sheet `docs/<video>/beats.md` is made FROM this script, with the line `script rule: human`, and passes `python tools/qa_story.py <video>` (section 13).
12. Truth and reverence stand above every rule on this page (section 12).


# Human Retention Scriptwriter

Owner (2026-12-26): *"Create a comprehensive, master-level scriptwriting skill file ... and update `CLAUDE.md` so you
automatically load and strictly enforce this skill whenever I ask you to research, outline, write, or revise any video
script. Encode every rule below as an unbreakable hard constraint. Do not summarize or water down any section."*

The owner is a beginner. Explain every choice to him in plain, short sentences.

## 0. What this skill is

- **It is the VOICE and the SHAPE of every script.** The older skills say what a story needs (a question, a want, a
  stake, true facts, a first frame). This one says how the words must sound in a human mouth, in what order the
  script is built, in what format it is written, how many words it may hold, and how it is checked before he sees it.
- **Part One is the owner's text, word for word.** Sections 1 to 9. It was cut out of his own message by a script
  (`docs/script_skill/owner_text_v1.txt` is the message; `docs/script_skill/verbatim_check.py` proves every line is
  here). Never edit, shorten, merge or reword those sections. A new rule from him is added as a new numbered section.
- **Part Two is Claude's.** Sections 10 to 15 say how the rules are carried out, measured and checked in this
  project. Part Two explains. It never overrules Part One.
- **Every rule is a hard constraint.** "Mostly follows it" is a fail. If two rules seem to pull apart, section 12
  says which edge holds, and the owner is told in the delivery.


# PART ONE: THE OWNER'S RULES, WORD FOR WORD

Hard constraints. Sections 1 to 8 are never altered. Section 9 is the tone controller he appended to them.

## 1. HUMAN VOICE, ORAL CADENCE & ANTI-AI FILTER

- BANNED AI CLICHÉS & FILLER: Strictly ban "delve," "tapestry," "testament," "pivotal," "crucial," "landscape," "underscore," "realm," "embark," "unveil," "beacon," "symphony," "little did they know," "in a world where," "have you ever wondered," "today we're going to," "it is important to note," "fast forward to," "let's dive in," "imagine this," and "the rest is history."
- SYNTACTIC BURSTINESS (RHYTHMIC CONTRAST): Never write three sentences of similar length consecutively. Deliberately alternate between 12–16 word momentum sentences and 1–5 word punchlines ("He was wrong." / "Dead silence." / "Nobody moved." / "That pride destroyed him.").
- SPOKEN-WORD REGISTER: Write strictly for the human voice, never for silent reading. Always use natural contractions ("didn't," "wasn't," "couldn't," "they're"). Use active verbs only—zero passive voice. Replace abstract/academic words with concrete, tactile Anglo-Saxon words ("utilized an implement" -> "grabbed a hammer").
- SUBTEXT DIALOGUE: Characters must never state their emotions directly ("I am afraid of the king"). Reveal emotion through physical action, hesitation, or sharp, indirect lines.

CALIBRATION EXAMPLES (ENFORCE THIS EXACT CONTRAST):
- BAD (AI Essay): "In 325 AD, a pivotal council took place where Arius made a controversial claim about Jesus, which deeply angered Saint Nicholas."
- GOOD (Human Retention): "In 325 AD, one priest stood up and claimed Jesus wasn't God. Across the room, a bishop's jaw clenched."

## 2. NARRATIVE PSYCHOLOGY & RETENTION ARCHITECTURE

- PAYOFF-FIRST REVERSE ENGINEERING: Lock in the final 1-sentence revelation/twist BEFORE writing Line 1. Every sentence, prop, and beat must act as a stepping stone to that ending. Delete any historical trivia that doesn't directly serve the payoff.
- THE 3-SECOND STAYED-TO-WATCH HOOK (<12 WORDS): Line 1 must drop the viewer directly into an active crisis, a bizarre paradox, or a high-stakes rule violation. Zero throat-clearing, zero dates/names unless they trigger immediate shock.
- OPEN-LOOP STACKING (THE RUSSIAN DOLL RULE): Never close a curiosity gap without simultaneously opening a new one in the exact same beat. Before answering "Why did he run?", introduce "What waited for him outside the gates was worse." Never give the viewer a psychological stopping point until the final second.
- THE "BUT / THEREFORE" CAUSAL CHAIN: Ban "and then" storytelling. Every beat must connect via friction ("But...") or unavoidable consequence ("Therefore...").
- CHEKHOV'S PROP (SEED & PAYOFF): Plant one specific physical object, gesture, or rule in the first 25% of the script that seems minor, then bring it back at the climax as the decisive turning point.
- THE UNIVERSAL HUMAN MIRROR: Ground every historical or theological figure in a recognizable human flaw or drive (ego, fear of rejection, blind stubbornness, desperate loyalty) so the viewer subconsciously sees themselves in the stakes.
- MICRO-PAYOFF RESET CLOCK: Every 7–9 seconds in a Short (every 25–35 seconds in long-form), inject a status reversal, concrete scale/number shock, or sudden reveal to reset attention.
- SEAMLESS AUTO-LOOP (SHORTS ONLY): Engineer the final spoken words so they grammatically and thematically snap straight back into Line 1 when the Short auto-loops, driving average watch percentage above 100%. Never use sign-offs ("Subscribe," "Follow for more").

## 3. SENSORY GROUNDING & EMOTIONAL TEMPERATURE SWINGS

- VISCERAL OVER ABSTRACT: Ban emotional summary labels ("he was terrified," "it was chaotic," "she was faithful"). Show physical symptoms, temperature, sound, and numbers ("his knuckles turned white on the hilt," "three thousand soldiers stood dead silent").
- CONTRAST SWINGS: Shift emotional temperature rapidly (e.g., quiet/mundane -> sudden threat -> dark irony -> awe). Flat drama numbs the viewer.
- THE 10-SECOND STAKES FILTER: Within the first 10 seconds, make it unmistakably clear what the protagonist stands to lose (life, soul, kingdom, honor, truth).

## 4. DUAL-MODE PACING (SHORTS VS. LONG-FORM)

- MODE A — SHORTS (45–60 SECONDS):
  * 0–3s: Pattern-interrupt Hook (<12 words) + visual shock.
  * 3–12s: Immediate stakes + Chekhov's Prop planted.
  * 12–38s: Rapid "But/Therefore" escalation with micro-twists every 8 seconds.
  * 38–50s: Climax reversal -> Payoff -> Seamless loop into Line 1.
- MODE B — LONG-FORM (8+ MINUTES):
  * 0–45s: High-stakes cold open + promise of the central mystery + mini-payoff at 45s.
  * Re-Hook Every 90 Seconds: Open a new sub-mystery before resolving the current act.
  * Escalating Act Structure: Act 1 (Personal Stakes) -> Act 2 (Systemic/Historical Collision) -> Act 3 (Irreversible Turning Point & Philosophical Payoff).

## 5. MULTIMODAL SCRIPTING: VISUALS, FOLEY SFX & VOCAL PROSODY

- ZERO VISUAL REDUNDANCY (SHOW, DON'T TELL): Never narrate what the character is visibly doing on screen. If the animation shows a character running, the narration must reveal *why* they're running or what happens if they get caught.
- 3-TO-4-SECOND VISUAL BEAT DENSITY: No more than 10–14 spoken words may pass without a visual cut, camera angle shift, or prop action.
- VOCAL PROSODY & FOLEY TAGS: Format every beat using this exact 3-line structure so both animation and voiceover/ElevenLabs delivery are crystal clear:
  `[VISUAL: camera angle, character posture/expression, prop action, lighting shift]`
  `[SFX: specific foley sound, riser, or HARD SILENCE]`
  `AUDIO: Spoken line with inline delivery cues like (pause 0.5s), *italics for vocal punch*, or [drop tone].`
- STRATEGIC SILENCE RULE: Use `[SFX: HARD SILENCE]` right before the biggest twist or punchline at least once per script to spike viewer attention.

## 6. THEOLOGICAL & HISTORICAL INTEGRITY (WHEN APPLICABLE)

- When covering Christian history, Scripture, or early Church figures, anchor the narrative in authentic historical and patristic (Eastern Orthodox) understanding without sounding like a textbook lecture.
- Present early Church teachings and historical context naturally as grounded historical reality ("To the early Church...", "As the bishops gathered at Nicaea...") rather than modern pop-theology clichés.

## 7. WORD BUDGETS & MANDATORY DRAFT-AND-DESTROY SELF-CRITIQUE

- Calculate runtime strictly at 155 spoken words per minute (~2.55 words/sec), excluding bracketed tags.
- 45–50s Short = strictly 115–130 spoken words.
- 60s Short = strictly 145–155 spoken words.
- INTERNAL DRAFT-AND-DESTROY LOOP (MANDATORY): Before outputting any final script, you must internally:
  1. Write Draft 1.
  2. Audit Draft 1 against every rule above—flagging any AI clichés, passive verbs, flat emotional labels, missing SFX, or redundant visuals.
  3. Cut 15% of the word count to maximize punchiness and tighten rhythm into Draft 2.
  4. Output ONLY the final polished Draft 2, followed by:
     - Exact spoken word count & estimated runtime
     - Verification checklist confirming: Hook (<12 words), Chekhov's Prop payoff, Open-Loop chain, and Seamless Loop.

## 8. INTERACTIVE EXECUTION WORKFLOW

- Unless I write "FULL DRAFT", whenever I give you a topic or raw research bullets, first output ONLY:
  1. The 1-sentence Ending Payoff
  2. 3 distinct 3-second Hook angles (Paradox Hook, High-Stakes Action Hook, Secret/Mistake Hook — all under 12 words)
  3. The "But / Therefore" causal skeleton + Chekhov's Prop + Universal Human Mirror
- Once I choose a hook (or say "FULL DRAFT"), execute the complete 3-line multimodal script (`[VISUAL]`, `[SFX]`, `AUDIO`) after running the Draft-and-Destroy self-critique pass.

## 9. CONDITIONAL HUMOR, LIVELINESS & VISUAL WIT (TONE CONTROLLER)

- ACTIVATION TRIGGERS (WHEN TO USE VS. WHEN TO LOCK OUT):
  * ENABLED: Activate when I include the tag `[TONE: LIVELY]` or `[TONE: WITTY]`, OR when the story centers on human folly, historical blunders, absurd inventions, petty rivalries, or everyday misunderstandings.
  * STRICTLY DISABLED: Never use humor during martyrdoms, sacred mysteries, deep tragedy, Scripture passages of judgment/suffering, or when I include `[TONE: REVERENT]`. In reverent mode, keep characters grounded, dignified, and serious.

- THE 3 RULES OF ANIMATED HUMOR (NEVER CORNY, NEVER PREACHY):
  1. DEADPAN NARRATOR, EXPRESSIVE CHARACTER (VISUAL CONTRAST): Never write "dad jokes," puns, or forced witty banter in the spoken narration. Keep the narration 100% straight, factual, and deadpan while the `[VISUAL]` tag directs the character to display an ironic, smug, panicked, or deadpan expression (e.g., blinking twice in slow motion, nervously hiding a prop behind their back, or giving a blank stare at the camera).
  2. THE "RULE OF THREE" ESCALATION: When showing stubbornness, bad plans, or chaotic chain reactions, build comedic momentum in threes—two logical attempts followed by one absurdly over-the-top or petty third action.
  3. MICRO-REACTIONS & PHYSICAL COUNTENANCE: Give characters lively "idle personality" during routine actions—raising one eyebrow, slumped shoulders of instant regret, overconfident chest puffing right before failure, or petty side-eye—so stickman/2D rigs feel alive rather than stiff mannequins.

- CALIBRATION EXAMPLE (HUMOR IN VISUALS, NOT NARRATION):
  * BAD (Corny AI Joke): "Little did the emperor know, his big brain plan was about to go totally sideways! Talk about a bad hair day!"
  * GOOD (Deadpan Audio + Lively Visual):
    [VISUAL: Emperor puffs chest out with a smug grin, pointing confidently at a map—then immediately trips over his own cape as three advisors stare blankly.]
    [SFX: Heavy cape rustle -> awkward wooden clunk -> cricket chirp]
    AUDIO: The emperor guaranteed his strategy was flawless. (pause 0.4s) It lasted four minutes.

# PART TWO: HOW THE RULES ARE CARRIED OUT AND CHECKED (Claude's part)

## 10. The gate: what happens on every script request

**Step 0. Which step is this?** Read the message.
- It gives a topic, an idea or raw research bullets, and the words FULL DRAFT are not in it: this is STEP ONE.
- He picks a hook ("the second one", "the paradox"), or the message holds FULL DRAFT: this is STEP TWO.
- He asks to revise a script that exists: STEP TWO on that script. The whole of Part One applies to the revision,
  not only to the lines he named. Say what else was changed and why.

**Step one: the first answer is ONLY these three things.** No script, no ledger, no advice, no questions.
1. The one-sentence ending payoff (rule 2, payoff first).
2. Three hooks, each under 12 words (11 at most), each a different angle, each labelled: PARADOX, HIGH-STAKES ACTION,
   SECRET / MISTAKE. Each is honest: the video really pays it.
3. The BUT / THEREFORE skeleton (one line a beat, every line after the first opens with BUT or THEREFORE), then
   CHEKHOV'S PROP (what is planted, where it returns) and THE HUMAN MIRROR (the flaw or drive).
One more line is allowed under them only when the truth needs it: `TRUTH FLAG:` one sentence, when the topic rests
on something the sources do not support (a legend told as fact, a wrong date, a misquoted verse). Truth comes first.

**Step two: the full script.**
1. Lock the payoff sentence. Write it at the top of the working file as `PAYOFF:`.
2. Research what the script will claim. Every number, name, date, quote and deed goes in the claim ledger
   (skill scholar-script) before it goes in a line.
3. Write Draft 1 in three-line beats.
4. Audit Draft 1 against EVERY rule of sections 1 to 9. Write the faults down (for yourself): AI words, passive verbs,
   flat emotion labels, three sentences of one length, a missing SFX line, a voice that repeats the picture, a closed
   loop with no new one, an "and then" join, trivia that does not serve the payoff.
5. Cut 15 percent of the words. Cut the weakest lines first, then the weakest words. This is Draft 2.
6. Save Draft 2 as `docs/<video>/script_human.md` with its header lines (section 14) and run
   `python tools/qa_human_script.py docs/<video>/script_human.md`. Repair every FAIL. Read every WARN and repair it
   or be ready to say why it stands.
7. Read the by-eye list of section 11 against Draft 2.
8. Show ONLY Draft 2, then the exact spoken word count and estimated runtime, then the verification checklist:
   Hook (<12 words), Chekhov's Prop payoff, Open-Loop chain, Seamless Loop. Draft 1 and the audit notes are never shown.
   The `[3-SECOND HOOK AUDIT]` block that `CLAUDE.md` demands stands above the script: it is a frame the owner
   ordered, not a draft.
9. Christian channel: then the beat sheet and the older checks (section 13). No voice is recorded and no scene code
   is written before they pass.

**Tone.** Read the message for `[TONE: LIVELY]`, `[TONE: WITTY]` or `[TONE: REVERENT]` before writing one line, and
put the tag in the script's header. No tag: section 9 decides from the story. In doubt, reverent.

## 11. How each hard rule is measured

A rule that cannot be measured gets broken quietly. So every rule has a measure. `tools/qa_human_script.py` reads the
ones a tool can read (its codes are in the right column). The rest are read by eye, every time, with the question
written here.

| Rule (section) | The measure | Checked by |
|---|---|---|
| Banned AI words and filler (1) | None of the listed words in ANY form or sense, anywhere in the script, the hooks, the payoff or the skeleton. One exception: the names "Old Testament" and "New Testament". A real landscape is "hills", "land", "country". | tool H3 |
| Rhythm that swings (1) | Three sentences in a row are "of similar length" when all three sit in one band (1 to 5 words, 6 to 11, 12 or more) or when the longest and the shortest differ by 3 words or fewer. Either is a fail. No sentence over 16 words (a quotation may run longer). The script has momentum sentences of 12 to 16 words AND punchlines of 1 to 5 words. | tool H9 |
| Written for the voice (1) | Contractions always, outside quotations. No passive verb, outside quotations. Read it aloud once: a word you would not say across a table is replaced by a plain, touchable one. | tool H6, H7; aloud by eye |
| Subtext (1) | No character says what he feels. Ask of every spoken or quoted line of a character: "does he name his own feeling?" If yes, give him an action, a pause or an indirect line. | by eye |
| Payoff first (2) | `PAYOFF:` is written before line 1. The deletion test: cover each line; if the payoff lands just as hard without it, cut it. | tool H15; by eye |
| The hook (2) | Line 1 has fewer than 12 spoken words and opens inside a crisis, a paradox or a broken rule. No greeting, no set-up. A date or a name only when it shocks by itself. It is true and the video pays it. | tool H2; by eye |
| Open loops (2) | Mark every beat with what it CLOSES and what it OPENS. A beat that closes a gap and opens none is a fault, except the last one. | by eye |
| BUT / THEREFORE (2) | Between every two beats one of the two words fits and is true. "And then" is never spoken. | tool H4; by eye |
| Chekhov's prop (2) | One object, gesture or rule, named in `PROP:`, seen or heard in the first quarter of the beats and again at the climax, where it turns the story. | tool H14; by eye that it TURNS it |
| The human mirror (2) | `MIRROR:` names one flaw or drive, and at least one beat shows it as an action. | tool H15 (warn); by eye |
| The reset clock (2) | The tool prints when every beat starts. Mark the reversals, number shocks and reveals. No stretch of a Short is longer than 9 seconds without one (long-form: 35 seconds). | by eye, on the tool's table |
| The loop (2) | Read the last line and line 1 aloud as one sentence. It must be grammar and sense. No sign-off, ever. | tool H5, H16; aloud by eye |
| Felt, not labelled (3) | No "he was terrified". A symptom, a temperature, a sound or a number instead. Every number is true (section 12). | tool H8; by eye |
| Temperature swings (3) | Write one word of mood beside each beat (quiet, threat, irony, awe ...). A Short holds at least three different ones, and no three neighbours share one. | by eye |
| Stakes by 10 seconds (3) | By the beat that starts before second 10, a stranger can say what this person will lose. | by eye, on the tool's table |
| The time map (4) | Shorts follow Mode A, long-form follows Mode B. In a 60 second Short the four parts stretch in proportion and the last part ends on the last word. | by eye, on the tool's table |
| The voice never repeats the picture (5) | Of every beat: "would a viewer with the sound off already know what the AUDIO line says?" If yes, the line gives the WHY or the cost instead. | tool H17 (warn); by eye |
| A new picture every 3 to 4 seconds (5) | No AUDIO line has more than 14 spoken words. A longer sentence runs over two beats. | tool H10 |
| The three-line beat (5) | `[VISUAL: ...]`, `[SFX: ...]`, `AUDIO: ...`, in that order, none empty. | tool H1 |
| The strategic silence (5) | At least one `[SFX: HARD SILENCE]`, on the beat right before the biggest twist or punchline. | tool H12; by eye that it is the right beat |
| Integrity (6) | Section 12, point 1, and the claim ledger. | scholar-script, `tools/qa_claims.py` |
| Word budget (7) | Spoken words only: bracketed tags and delivery cues are not counted. 155 a minute. On another channel a miss is a warning (H11c): that channel's own numbers stand (section 12, point 7). | tool H11 |
| Draft and destroy (7) | Draft 2 is at least 15 percent shorter than Draft 1. Say both counts in your own notes; show only Draft 2. | by eye |
| Humour (9) | The narration stays deadpan; the joke is in the `[VISUAL]` line. Under `[TONE: REVERENT]` there is none. A holy figure is never the joke (section 12). | tool H18; by eye |

## 12. Where a rule that never bends sets the edge

The channel's order of loyalties stays: truth, reverence, clarity, then engagement. These points say how the hard
rules above are carried out next to rules the owner fixed earlier and never lifted. None of them removes a rule of
Part One. Each one is told to the owner the first time it matters in a delivery.

1. **Truth.** Every number, name, date, quote and deed that the AUDIO states is in the claim ledger and is worded no
   stronger than its evidence. "Three thousand soldiers" is written only when a source gives three thousand. A legend
   is told as a legend ("the old story says"). A small, likely human reaction may be spoken when it changes no fact
   (the owner's own example: "a bishop's jaw clenched"). A number, a quote, a deed, a miracle or a motive is never
   invented to make a line land. Scripture and a named source keep their own wording inside quotation marks: they are
   not contracted, not made active, not shortened into a different sense. A hook is honest: its crisis or paradox is
   real and the last line pays it.
2. **Reverence.** A holy figure (Christ, His mother, the saints, the angels) is never the one who is made funny, in
   any tone mode. Under `[TONE: LIVELY]` or `[TONE: WITTY]` the humour lands on other people, on animals and on props.
   A `[VISUAL]` line for a holy figure never asks for a smug, goofy or toothy face, a blank stare at the lens, a
   punch-in, a whip, a shake, a tilt or a high angle. The "visual shock" of the hook is an event in the story, never
   a camera trick on a holy figure. God the Father is never drawn as a man. Section 6 gives the substance (the early
   Church's own understanding); the script never calls the channel or the teaching "Orthodox".
3. **Sound, Christian channel.** The `[SFX]` line chooses a foley sound or HARD SILENCE. The riser that the format
   line allows is not used on the Christian channel, and neither is a boom, a deep thud or a sub-bass hit
   (`CLAUDE.md`, section C). Other channels may use one where their own skill does. In the mix HARD SILENCE means
   that music and effects stop and the room's own quiet stays: never digital zero. The voice is alone under the hook
   sentence. What is seen is heard, never early.
4. **The narrator.** 155 words a minute is the planning rate (Marcus measures 153 to 159 with his pauses, so it
   fits him). The recording is never sped up or stretched to reach a length. If it runs long, words are cut and the
   line is recorded again. `(pause 0.5s)`, `*punch*` and `[drop tone]` go into the performance sheet.
5. **Length.** A new Short is written for Mode A, 45 to 60 seconds. It is never padded to get there: rule 2 (cut what
   does not serve the payoff) comes first. An idea that honestly fills less is either given more TRUE beats that
   serve the payoff, or told shorter at the same 155 words a minute, and the owner is told the length and the reason.
6. **The ending.** The answer is the last line. No wrap-up words, no fade, no held picture. The end runs into line 1.
7. **The other channels** (Jobs, Hard to Fathom, Stickman). This skill loads there too, and sections 1, 2, 3, 5, 8 and
   9, the draft-and-destroy pass and the humour lockouts apply in full. Where that channel's own skill fixes another
   speaking rate, length or word count (Hard to Fathom: 32 to 45 s at 165 to 180 words a minute), the channel's own
   numbers stay until the owner says these budgets replace them there. Section 6 applies when the subject is Christian.

## 13. Beside the older script skills

This skill adds to them. It replaces none. The order on a Christian script:

1. **This skill**: step one, then the script (voice, shape, format, budget).
2. **instant-question**: ONE honest question on screen from frame 0, in 7 words or fewer. The spoken hook (under 12
   words) carries or sharpens it. The last line answers it.
3. **scholar-script**: the claim ledger, `python tools/qa_claims.py`.
4. **retention-script**: `python tools/qa_script.py <narration.txt> --wpm 155 --answer "..."`, 85 or more.
5. **swipe-stopper** and the opening gate: the first-second event, three versions, the honest verdict.
6. **christian-storytelling-master**: the beat sheet `docs/<video>/beats.md`, made FROM the script, never a second
   story. Put the line `script rule: human` in the sheet (or run the check with `--human`): the story check
   then allows sentences of 12 to 16 words, fails only above 16, and asks for a payoff every 9 s at most. Then
   `python tools/qa_story.py <video>`: 85 or more, no FAIL.

How one three-line beat becomes one beat of the sheet:

| In the script | In `beats.md` |
|---|---|
| the tool's start second, and BUT or THEREFORE with its reason | `[TIME / BEAT]` |
| `AUDIO:` (the words only, cues taken out) | `[VOICEOVER]` |
| `[VISUAL: ...]` | `[2D VISUAL & CHARACTER ACTING]` |
| `[SFX: ...]`, the pace word, the silence in seconds | `[SFX & PACING]` |

**Older lines this skill beats** (the owner's words of 2026-12-26 are newer; `docs/RULES_CURRENT.md` has the rows):

| Topic | Older | Now |
|---|---|---|
| Sentence length | every sentence under 12 words, two longer ones at most | momentum sentences of 12 to 16 words, in turn with punchlines of 1 to 5; nothing over 16 |
| A small payoff | every 10 to 15 s (15 warns, 20 fails) | every 7 to 9 s in a Short, every 25 to 35 s in long-form |
| Speaking rate for the budget | 157 words a minute | 155 words a minute |
| Length of a Short | 30 to 55 s, chosen per idea | 45 to 60 s (Mode A), never padded |
| The first answer to a topic | a full pitch, a brief or a script | ONLY the payoff, three hooks and the skeleton, unless he writes FULL DRAFT |
| The script on the page | a beat sheet in four fields | three lines a beat for the owner; the four-field sheet is made from it for the story check |

## 14. The two shapes of an answer (copy them)

**Step one** (nothing else on the page):

```
ENDING PAYOFF: <one sentence>

HOOK 1, PARADOX: <under 12 words>
HOOK 2, HIGH-STAKES ACTION: <under 12 words>
HOOK 3, SECRET / MISTAKE: <under 12 words>

SKELETON
1. <the opening crisis>
2. BUT <...>
3. THEREFORE <...>
...
CHEKHOV'S PROP: <the object, gesture or rule> (planted in beat N, returns in beat M)
HUMAN MIRROR: <the flaw or drive>
```

**Step two** (the file `docs/<video>/script_human.md`, and what he is shown):

```
CHANNEL: christian
MODE: short
LENGTH: 50
[TONE: REVERENT]
PAYOFF: <the one-sentence ending>
PROP: <Chekhov's prop>
MIRROR: <the flaw or drive>

[VISUAL: camera angle, character posture/expression, prop action, lighting shift]
[SFX: specific foley sound, or HARD SILENCE]
AUDIO: Spoken line with inline delivery cues like (pause 0.5s), *italics for vocal punch*, or [drop tone].

... one such block for every beat ...

SPOKEN WORDS: <n> · ESTIMATED RUNTIME: <s> s at 155 words a minute
CHECK: Hook (<12 words): <n> words · Chekhov's Prop payoff: beat <N> to beat <M> · Open-Loop chain: every beat but the
last opens one · Seamless Loop: "<last words>" into "<first words>" · tools/qa_human_script.py: RESULT: PASS
```

`python tools/qa_human_script.py --template` prints an empty one. `--self-test` proves the checker still catches
every fault it claims to catch.

**A whole script written under these rules:** `references/example_script.md` (an INVENTED story about an emperor and a
map; it is there for the format and the rhythm, never as a source or a topic). Read it before the first script of a
session. `python tools/qa_human_script.py .claude/skills/human-retention-scriptwriter/references/example_script.md`
prints `RESULT: PASS`: 127 spoken words, 49.2 s, sentence lengths 11 5 14 3 14 4 8 13 7 12 2 13 5 9 3 4.

## 15. Lessons (add new ones at the end, with the date)

- 2026-12-26: the skill was written. The checker reads 18 kinds of fault; open loops, subtext, the reset clock, the
  temperature swings and the loop are read by eye and aloud, every time. The checker was tried on ONE real script (the
  invented example) and on that script with faults planted in it; no script for a real video has been written under
  the skill yet. The first one will show which rules need a sharper measure: write what was learned here.
- 2026-12-26: the passive-voice check (H7) and the voice-repeats-the-picture check (H17) are heuristics. H7 also flags
  an adjective after "is" ("isn't done"): reword the line or, if it truly is no passive, say so in the delivery. H17
  only knows about forty action verbs: the by-eye question of section 11 is the real check.
- 2026-12-26: writing the example showed the trap of rule 5. The first draft said "the lead horses sank" over a
  picture of horses sinking. The fix every time: the voice gives the number, the reason or the cost ("the valley floor
  he remembered was four feet of black water"), and the picture does the action.

## 16. THE OWNER'S STANDING WISH FOR EVERY SCRIPT (his words, 2026-12-26)

> "I want all my videos scripts to have really good deep questions that really make the person wonder and want to stay for more and then to have great visuals as well as great commentary, explanations, and details as well as example, questions and answers that are well formulated. not all need to be in each video just saying to include this stuff"

How it is carried out (Claude's reading; it adds to sections 1 to 9 and bends none of them):

- **A deep question.** Every script is built on one question a thoughtful person has really asked and cannot answer in
  his head ("Did God create sin?"). Smaller questions are stacked on the way (rule 2, open loops). Each is a real
  question with a real answer in the video, never a tease.
- **Answers that are well formed.** Each answer is one plain sentence a stranger can say back, with its WHY, and where
  it helps one picture from daily life (a shadow is not a thing, it is where light is blocked).
- **Commentary and detail.** A verse in its own words, a Church Father named with what he said, a word in its first
  language with its plain meaning. Only what serves the payoff (rule 2), each in the claim ledger.
- **Great visuals.** Every explanation gets a picture that carries it (the `[VISUAL]` line), not a talking figure.
- "Not all need to be in each video": pick what the idea needs. Never stuff a script to tick this list.
- **Length when he allows it.** For one video he may lift Mode A, as he did for the sin video: "make a video script for as long as you think it needs to be to explain my concepts and questions with full clarity. its a short so it cant be many minutes long but you can make a it a couple minutes at most if you need the time to explain all of this properly". Then the script
  is as long as full clarity needs and no longer, 155 words a minute still holds, a reversal or a reveal still comes
  every 7 to 9 seconds, and the hook, the prop, the silence and the loop still apply. Put `LENGTH:` in the header; the
  checker then asks for that many seconds times 155 / 60 words, 4 percent either way. Without his word a Short stays
  45 to 60 seconds.

