# CLARITY AND CAMERA UPGRADE: the command (the owner, 2026-12-28)

Run it in a Claude Code session on this repo by typing `/clarity-upgrade` (or paste: "Read
`docs/prompts/CLARITY_AND_CAMERA_UPGRADE_2026-12-28.md` in full and carry it out"). A word after the command runs one
stage only: `audit`, `research`, `skill`, `score`, `wire`, `prove`, `camera`.

Christian channel (Lampstand) only. Everything below is written in my voice, the owner's. Pull from GitHub before you
start. Load skill owner-brief first, then read `docs/RULES_CURRENT.md`.

---

## 1. What I want, in my own words

I want my Christian videos to be as clear as humanly possible. Every description, explanation, depiction and comparison
in a video, in the words AND in the animation, must be understood by a stranger the first time, on a phone, at full
speed. People should never leave a video of mine because the writing, the storytelling, a comparison or a picture
confused them.

I do not want clarity bought by making the videos plain. The quality, the articulation, the wording that is ours, the
storytelling and the pacing all stay. Simple words, never simple thoughts.

I want clarity RATED OUT OF 100, by a specific, professional set of criteria, the way the story, the script and the
opening are rated now. A number I can trust: mostly measured, checked against my real videos, honest about what it
cannot know.

Then the camera. I asked whether I have a skill for dynamic camera angles. The answer (checked on 2026-12-28) is yes:
skill shot-design and a large camera kit. So do not build it again. Find what is truly missing for the camera to add
energy, entertainment AND understanding, and add only that.

You are building this: research, a skill, tools, the score, the wiring, the proof. Take real time over the research.
Do the work in stages, one at a time.

## 2. Why this matters (our own history, not theory)

Clarity already ranks with honesty and reverence, above engagement (`CLARITY_PASS.md`). But it is still found late, by
me, after the work is built. Each line below is real:

| Video | What a viewer could not follow | Found by |
|---|---|---|
| Fig tree v3 | "we don't get a reason why we see the Temple burnt" (an event with no WHY) | me, after the build |
| Forgive v7 | an empty bench with grave cloths: "I don't get how this is relevant or what this is" (a clever picture only students know) | me |
| Forgive (published) | viewers left on "Jesus told this story." at a cut to a NEW place with NEW people on a set-up line | the retention curve |
| Unforgivable v3 | "what were the men certain of? ... unclear" (a bare "it") | me |
| Christmas v3 | the strangest step had no WHY until a line and an example picture were added | me |
| Goliath re-cut | "is goliath sauls son? i dont get the story"; a helmet that came off before it went on. The same beat confused me three times and the picture was patched three times before the words were changed | me |
| Faith v4 | a label said 1545 one second after 1522; "even the demons believe" played over a poor hungry man; the answer line played over the OPPOSITE picture | the five reviewers, on a finished draft of 32 shots |

The pattern: we have a stranger test for the SCRIPT (it only hears) and five reviewers for the finished DRAFT. Nothing
checks the PLAN, where words and pictures first meet, and nothing gives one clarity number that runs from the script
to the final file. Faith v4's three faults were all "the picture does not show what the words say". Each could have
been caught on paper in a minute, before 32 shots were drawn.

## 3. What already exists. Read it, use it, do not rebuild it

Check this list yourself in stage A0; it was true on 2026-12-28.

**Clarity pieces**

| Piece | Where | What it does | What it does not do |
|---|---|---|---|
| The clarity pass | `.claude/skills/apostolic-shorts/references/CLARITY_PASS.md` | 8 questions by hand; the four aims; "fix with one short line" | no score, no tool, nothing on comparisons or on the picture |
| The stranger hears the script | `tools/cold_reader.py`, checklist A5 | a fresh reader, once, at pace; score out of 100 | script only; one reader; it knows the Bible already |
| Five reviewers on the draft | skill fresh-eyes, `tools/review_pack.py` | a `stranger` lens on the finished video | late; findings, not a score; no fixed questions |
| The story layer | skill christian-storytelling-master, `tools/qa_story.py` | beats tied by BUT / THEREFORE; the voice never repeats the picture | story shape, not understanding |
| The script rule | skill human-retention-scriptwriter, `tools/qa_human_script.py` | a human voice, word budgets, stakes | voice, not understanding |
| The picture for every line | skills creative-visuals and shot-design (`VISUAL_STORYTELLING.md`: the seven-rung ladder, the one-second test), `tools/picture_board.py`, `tools/picture_pick.py` | which KIND of picture; variety | not whether the picture and the line say the SAME thing at the SAME moment |
| Facts on screen | skill scholar-script (FACT_ILLUSTRATION), `tools/qa_claims.py` | truth, layer labels, sources | truth, not understanding |
| Words on screen | `src/engine/words`, `tools/qa_text_size.py`, skill phone-screen, `tools/qa_phone.py` | size, place, count, time on screen | whether the words help or fight the voice |
| The instant question | skill instant-question, `tools/qa_question.py` | one question, the guess, the crack, the answer last | the opening promise, not the middle |
| Plain words, plain English | `docs/RULES_CURRENT.md`, sections added 2026-12-27 | the rule | no measure |
| What held and lost viewers | `docs/WHAT_HOLDS_OUR_VIEWERS.md`, `docs/<video>/retention_sheet.md` | real curves beside real lines | six videos only |

**Camera pieces** (so the answer to "do I have a dynamic camera skill?" is yes)

| Piece | Where |
|---|---|
| The director's skill: coverage, staging in depth, the angle and lens table, moves with reasons, the hook frame | `.claude/skills/shot-design/SKILL.md` + references (CAMERA_DOCTRINE, CAMERA_LANGUAGE_CARD, LENS_AND_MOVE_MEANING, VERTICAL_COMPOSITION, VISUAL_STORYTELLING, PRO_PROMPTS) |
| One camera standard: spring, shake, exact framing, lens blur, long takes, reveals | `src/engine/camera/CameraStd.ts`, `CameraStdKit.tsx` |
| The WHEN table (22 story situations) and one call for each move | `tools/camera_pick.py`, `docs/ideas/camera_when.json`, `src/engine/camera/Recipes.ts` |
| Crane, jib, rack, scale shots; edit rhythm; continuity; the camera language checker | `Rigs.ts`, `EditRhythm.ts`, `Continuity.ts`, `CameraLanguage.ts` |
| Checks: the plan, the draft, shots, eye trace, the first cut | `tools/qa_camera_plan.py`, `qa_camera_draft.ts`, `qa_shots.py`, `qa_eyetrace.py`, `qa_continuity.ts`, `qa_firstcut.py`, `shots_from_probe.ts` |
| The animatic (the whole video in rough, before any scene code) | `tools/make_animatic.ts` |
| Staging, the hero moment, the one spectacle | skill staging-logic, `src/engine/acting/HeroMoment.ts`, `src/fx/spectacle` |

**What I found missing on the camera side** (your audit confirms or corrects this):
1. The new camera tools are NOT IN USE. No video has a `docs/<video>/camera_plan.json`, not even the newest (faith, 32
   shots). The WHEN table says of itself: "no video has been made with the table yet".
2. Our own count: in 21 finished videos (422 shots) the camera pushes in on 72 % of the shots, 381 moves have no reason
   written, and a walker is followed in 7 shots. That is one move, not a dynamic camera.
3. The skill plans SHOTS. Nothing plans a SEQUENCE: three to six shots built as one unit (a tension ladder, a release,
   a discovery, a confrontation, two places cut together).
4. Holy figures may not get punch-ins, whips, shake or tilted frames, and that is right. But there is no menu of what
   DOES make a scene with Christ in it feel alive.
5. Nothing ties the camera to UNDERSTANDING: is the thing the voice names in the picture, big enough, the first thing
   the eye lands on, at the moment it is named?
6. There is no single camera number, and no energy plan for the whole video (where it is calm, where it peaks).

---

## 4. The twelve kinds of clarity miss (a starting list, from our own record)

Every miss in section 2 and in the corrections log is one of these. Stage A0 counts them and corrects the list.

| # | Kind | What the viewer says | A real case |
|---|---|---|---|
| 1 | No WHY | "why did that happen?" | the Temple burning with no reason given (Fig tree v3) |
| 2 | A word that points at nothing | "certain of WHAT?" | a bare "it", "they", "this"; a saying stacked on a saying (Unforgivable v3) |
| 3 | A stranger with no tag | "who is that?" | a name, a place, a date or a term never tagged ("is goliath sauls son?") |
| 4 | A skipped step | "wait, how did we get here?" | a jump the writer fills from memory (Christmas v3) |
| 5 | The obvious next question left open | "then why not this?" | "words against Jesus are forgiven, so why not this?" (Unforgivable v4) |
| 6 | An insider picture | "what is this?" | the bench with grave cloths (Forgive v7) |
| 7 | The picture against the words | "that is not what he said" | the answer line over the opposite picture (Faith v4) |
| 8 | A jump in time or place with no device | "when is this? where are we?" | 1545 one second after 1522 (Faith v4); "Jesus told this story." (Forgive) |
| 9 | A break in who has what | "where did the armour come from?" | clothes or props that change off screen (Goliath) |
| 10 | Too much at once | "slow down" | two actions in a three-second line; five quoted voices in 50 s; a rushed 60 s for a 90 s idea |
| 11 | A link never named | "what has the tree to do with the Temple?" | a parallel shown but not said; a diagram with no labels at phone size |
| 12 | A comparison that does not carry | "I do not see how that is like this" | a base the viewer does not know, a link not named, or a comparison that teaches something untrue |

Two things are NOT a clarity miss and must never be "fixed": the one open question the video is built on (it is
answered by the last line), and a hard idea said in exact words with its picture.

---

## 5. PART A. CLARITY

### Stage A0. Audit (half a session, no new skill yet)
1. Read every piece in the clarity table. For each: is it USED in the last six videos (look for its files in
   `docs/<video>/`)? What did it catch, what did it miss?
2. Collect every clarity miss we have on record: search `docs/rules/CORRECTIONS_LOG.md` and
   `.claude/skills/apostolic-shorts/LESSONS.md` for "unclear", "confus", "don't get", "make sense", "what is this",
   "relevant"; read every `docs/*/cold_read_*.json`, every `docs/*/fresh_eyes_*.md` (the stranger rows), every
   `docs/*/asks_*.md`, every `docs/*/retention_sheet.md` and `docs/WHAT_HOLDS_OUR_VIEWERS.md`.
3. Sort the misses into KINDS (start from the twelve in section 4, change them if the record says otherwise) and count
   them. The most frequent kinds get the most weight in the skill and in the score.
4. Write `docs/research/CLARITY_2027/00_AUDIT.md`: the table of misses (video, time, what, kind, who found it, at which
   stage it COULD have been found), and the holes in today's checks. Then go on.

### Stage A1. Research (take real time; this is the part I most want done properly)
Research how people understand a short narrated animated video, and how professionals make hard ideas clear without
making them dull. Section 11 holds leads. They are leads from memory, not checked facts: open the source, read it, and
cite only what it really says. For every finding write four things: what it says, how sure the evidence is (a study, a
craft rule, one channel's habit), what it changes in OUR scripts or pictures, and how a tool or a stranger could check
it. A finding that changes nothing we do is left out.

Questions to answer:
1. **The stranger's mind.** What does a first-time viewer hold in mind while watching (who, where, when, why, what they
   want)? What happens when several of these change at once? (Our Forgive curve lost viewers at a cut to a new place
   with new people on a set-up line: is that a known effect?)
2. **Explanations.** What makes a causal chain easy to follow by ear? Order (cause before effect, known before new),
   one step a sentence, the WHY said, the size of a step, when to say the point first and when last.
3. **Comparisons, examples and analogies.** What makes a comparison help? When does it mislead? How do good teachers
   introduce one, map it, say where it stops, and come back? How many can 60 seconds carry? For THIS channel: which
   well-known comparisons for God, the Trinity, the two natures, grace or the atonement teach something false when
   pushed (skill scholar-script, COMMON_TRAPS), and how did the Fathers themselves use and limit comparisons? What do
   the parables do that a weak comparison does not (an everyday thing, one point)?
4. **Descriptions and definitions.** How to bring in a name, a place, a date, a term or a number so it costs nothing:
   the tag, the label, the anchor to something known, the picture, when to leave it out.
5. **Depiction.** What makes one frame readable in a second at phone size: one focal point, outline, contrast,
   separation, known pictures against clever ones, how to draw an abstract idea, how to show time, size, number,
   cause, change, a contrast, a choice.
6. **Words and pictures together.** What happens when the voice, the caption and the on-screen text say different
   things at once? How close in time must a word and its picture be? When does text on screen help and when does it
   split attention? What should the camera do during a hard line?
7. **Load and pace.** How many new things a viewer can take in over ten seconds; where a pause helps; why rushing
   confuses (my own words on the faith script: "a minute and a half really helps to get the point across ... rather
   than rushing which can confuse viewers").
8. **The writer's blind spot.** Why the maker cannot see the gap, and which tests get round it (teach-back, questions,
   a think-aloud, mute and sound-only viewing).
9. **Clarity without flatness.** How the best explainers and storytellers stay vivid, particular and surprising while
   being plain. Study five to eight channels and writers shot by shot and line by line (animated explainers, Bible
   explainers, documentary narration, radio writing for the ear). Learn the craft; never copy a look, a character or a
   line.
10. **The trade.** Where clarity and curiosity pull against each other (a question must stay open; the answer is our
    last line). Find the rule that keeps both: unclear about the ANSWER is suspense, unclear about WHAT IS HAPPENING
    is a swipe.

Write `docs/research/CLARITY_2027/01_RESEARCH.md` (findings, each with its four parts and its source) and
`02_LAWS.md`: twelve to sixteen clarity LAWS in plain words, in order of importance, each with one example from our
own videos (bad, then fixed). Mechanical reading and searching may go to helpers on Opus at high effort; the judgement
is yours.

### Stage A2. The skill
Create `.claude/skills/clarity-master/` (if this session cannot write there, write to `docs/skills_pending/clarity-master/`,
as was done for `docs/skills_pending/script_skill`, and say so; do not work around it). Use skill anthropic-skills:skill-creator for the shape. It must hold:

- `SKILL.md`: what to do in ten lines, first. Then the laws, each with its test. Then the three places clarity is
  checked (script, plan, draft) and what each produces. Then the REPAIR LADDER (section 7 below). Then honest limits.
- `references/COMPARISONS.md`: the comparison card (below), a bank of comparisons that work for our subjects, and a
  list of comparisons never to use, each with the reason.
- `references/EXPLANATIONS.md`: how to lay out a chain; how to bring in a name, a term, a date, a number; signposts.
- `references/DEPICTION.md`: for each kind of meaning (a cause, a contrast, a quantity, a span of time, a change, a
  choice, an inner state, an abstract word), the pictures that read in one second and the ones that do not. Link to
  the picture ladder and the picture bank; do not copy them.
- `references/WORDS_AND_PICTURES.md`: the sync rules: what must be on screen when a word is said, what text may sit
  beside the voice, what the camera does on a hard line.
- `references/CLARITY_SCORE.md`: the criteria of section 6, with how each point is earned and its proof.
- `references/WORKED_EXAMPLES.md`: at least six real moments from our videos, before and after, with the law each
  broke. Paper only: finished videos do not change.
- A description that makes the skill load on: clear, clarity, unclear, confusing, understand, make sense, explain,
  explanation, description, depict, comparison, analogy, example, "I don't get", "what is this", lost, follow.

**The comparison card** (one for every comparison, example or metaphor, at script time):
1. What is being explained, in one plain sentence.
2. The known thing it is compared to. Would a twelve-year-old and a non-Christian adult both know it in one second?
3. The ONE relation that carries over. Name it in a line the script actually says.
4. Where the comparison stops. Does that stopping point teach anything untrue about God, Christ or the faith? If yes,
   the comparison is refused, however vivid.
5. Is the known thing fitting for a holy subject (reverence)?
6. The picture: both things the same size, the same angle and the same place in the frame, so the eye compares the
   right thing.
7. When we come back to the real thing, and the line that does it.
8. One extended comparison a Short at most; a second small one only if it is of a different kind.

### Stage A3. The clarity score, out of 100 (`tools/qa_clarity.py`)
Build the tool so the number is mostly MEASURED. Three kinds of evidence, in this order of trust:
1. **Counted** from the files: the script, the word timings, `beats.md`, `animatic.json` / `shots.json`, the probe's
   record of on-screen text and people.
2. **Strangers**: fresh subagents with no context, on the smallest model that can do it, who get only the pack.
3. **By eye**, from a short checklist, each point with a proof picture you opened at full size. Few points.

It runs at three moments and prints one block each time:
- `python tools/qa_clarity.py script <video>`: before recording. Words, chain, comparisons, load, the listening stranger.
- `python tools/qa_clarity.py plan <video>`: before any scene code. For every beat it sets what the line SAYS beside
  what the shot SHOWS (`shows`, labels, `beats`): every key noun of the line is in the picture or on a label when it
  is said; the picture never shows the opposite of the line; one new thing a shot; a hard line gets a held camera; a
  jump in time or place has its device. This is the check that would have caught faith v4's three faults on paper.
- `python tools/qa_clarity.py draft <mp4> --name <video>`: on every draft. All of it, with the watching strangers.

**The strangers.** Three each time, with different lives: a twelve-year-old; an adult who has never opened a Bible; a
churchgoer who thinks they know the story (false familiarity is its own trap). Three packs: SOUND ONLY (the script once,
at pace: reuse `cold_reader.py`), MUTE (frames at two a second with the burned-in captions, no script), FULL (the frames
with the words spoken at each). Each stranger does, in this order: (1) a teach-back, "say what this video told you in
two sentences"; (2) the line or second where they were lost, if any; (3) five fixed questions written from
`docs/<video>/intent.json` BEFORE the test and never shown to the writer's fixes: who is it about, what happened, why,
what did the comparison show, what is the answer; (4) any word or picture they could not name. A language model
already knows the Bible, so every answer must QUOTE the line or NAME the picture it came from; an answer with no
anchor in the video counts as not understood. Reuse `review_pack.py` for the packs where it fits.

**Hard gates** (any one fails the video, whatever the points): a stranger cannot say the one message; cannot say the
answer; an event is shown with no WHY said; a comparison teaches something untrue; a person, place or thing the
argument needs is never shown or named; a clarity fix broke the script check, the claim ledger or reverence.

Pass is 85 with no gate failed. 92 or more is "clear to anyone". The tool prints the score, the weakest criterion, a
CLARITY MAP (one row a beat: the line, the picture, the flags, what the strangers said, the smallest fix), and exits 1
on a fail. `--self-test` plants at least twelve known faults in a clear script and plan (a WHY removed, a bare "it", an
untagged name, a term never explained, a comparison with an unknown base, a label that contradicts the voice, a noun
never shown, two new things in one shot, a time jump with no device, a second question opened in the last 12 seconds,
a text shown too briefly, a picture that shows the opposite) and must catch at least eleven.

### Stage A4. Check the score against reality before anyone trusts it
1. Score every video that has numbers or a known clarity complaint. A version I called unclear must score LOWER than
   its fixed version (Fig tree v3 against v4, Forgive v7 against the next, Unforgivable v3 against v4, Christmas v3
   against v4, Goliath before and after the wording change, faith v4 before and after its fix round). Use what still
   exists: the script versions in `voiceover/scripts/` and in git history, the plans in `docs/<video>/`, the files
   in `out/` (for example `christmas_v3_final.mp4` and `christmas_v4_final.mp4`). Where an old draft is gone, score
   its script and plan only and say so. If a pair comes out the wrong way round, the score is wrong: fix the score,
   not the pair.
2. Lay the clarity map beside each retention sheet. Do the lines that cost us viewers carry flags? Say plainly where
   they do and do not. Six videos is a direction, not a law.
3. Run the same video twice. The score may move by three points at most between runs; if it moves more, steady it
   (more strangers, stricter anchors) before going on.
4. Write `docs/research/CLARITY_2027/03_CALIBRATION.md` with every number, and start `docs/clarity_log.md`: one row a
   video, the clarity score beside the real "stayed to watch" and "average viewed" when they come in. A belief
   becomes a rule after three videos agree.

### Stage A5. Wire it in so no chat can forget it
- `tools/checklist.py`: three steps (script, plan, draft); change the list in the tool, then `--write-md`.
- `tools/script_gate.py` shows the clarity score with the four aims. `tools/qa_all.py --comp` runs the draft score.
- The skill router (`.claude/hooks/skill_router.py`, then `python tools/qa_router.py`), `docs/VIDEO_PIPELINE.md`,
  `/engage`, `docs/RULES_CURRENT.md` (a section "Added 2026-12-28: clarity is scored", and fix any row it beats).
- `CLAUDE.md`: ONE short bullet in section E. That file stays short.
- `CLARITY_PASS.md` gets a marked pointer to the new skill; its eight questions stay.
- A command `/clarity <video or script>` that runs the right stage and explains the result to me in plain words.
- Every delivery message carries one line: `CLARITY: 91/100. Weakest point: ...`.

### Stage A6. Prove it on real work
1. Take the three least clear moments on record and rewrite them on paper with the skill (words, picture, camera).
   Show before and after with both scores.
2. Run the full path on the NEXT new video from its first line. On a video already in hand, run the score and report;
   change only what an existing rule already covers.
3. Tell me plainly what is proven (it catches the faults we know) and what is not (that it holds more viewers: only
   uploads can show that).

---

## 6. The criteria: clarity out of 100

This is the starting set. Change a weight only with evidence from stage A4, and say what changed and why.

| # | Criterion | Points | How the points are earned | Evidence |
|---|---|---|---|---|
| 1 | **One message** | 10 | It exists in 15 plain words or fewer; one line of the script SAYS it; each stranger's teach-back holds it | counted + strangers |
| 2 | **The question and its answer** | 8 | Strangers can say the question the video asked and its answer; the answer is said in one plain line, and it is the last line | strangers + counted |
| 3 | **The chain: no step skipped** | 12 | Every shown event has its WHY said before or with it; each beat follows by BUT or THEREFORE; strangers give the why of each step; nobody was lost | counted + strangers |
| 4 | **Plain, exact words** | 10 | Every uncommon word is explained, pictured or cut; one idea a sentence; no stacked sayings; no bare "it / they / this" (the thing it points to is in the same or the last sentence); every name tagged in six words or fewer at first use; every number has its unit and something known beside it; no double negatives | counted |
| 5 | **Load and pace** | 8 | New people, places and terms per ten seconds stay under the limit the research sets; never two new terms in one sentence; known before new; the hardest line is not the fastest line; a breath after it | counted (script + word timings) |
| 6 | **Comparisons, examples, explanations** | 12 | Every comparison has a passed card; its link is named in a spoken line; strangers can say what was compared and what it showed; one extended comparison at most; every general claim has one concrete case | cards + strangers |
| 7 | **The picture shows the meaning** | 12 | One-second test on every shot (a stranger names it from the frame alone); the thing named is on screen when it is named (within the gap the research sets); it is big enough on a phone and is where the eye lands; one new thing a shot; nothing reads as something else; nothing shows the opposite of the line | probe + strangers + by eye |
| 8 | **Who, where, when** | 6 | Each person can be told apart and is named at first sight; what they wear and hold does not change off screen; the place is shown before or with the action; every jump in time or place has a device | probe + strangers |
| 9 | **Words on screen help the voice** | 6 | The caption and two texts at most; a label sits beside the thing it names; text never says a different sentence from the one being heard; every text stays 0.4 s plus 0.2 s a word; plain English | probe (`qa_text_size.py`) |
| 10 | **Mute, and sound only** | 8 | The mute strangers get the message and the chain; the listening strangers get them; the two do not contradict each other | strangers |
| 11 | **The whole video, watched once** | 8 | Share of the five questions answered right WITH an anchor, across three strangers; one line a stranger could repeat to a friend | strangers |
| | | **100** | | |

Under the score the tool prints a second block, the QUALITY GUARD (section 7). A clarity score is only reported
together with it.

## 7. Clarity must not cost quality: the guard and the repair ladder

**The guard.** Before any clarity edit, mark three to five SIGNATURE LINES in the script (the lines that make it ours:
an image, a turn of phrase, the last line). After the edits, all of these must still hold, and the tool prints them:
`qa_human_script.py` PASS · `qa_story.py` 85 or more · `qa_claims.py` 100 · `qa_question.py` 85 or more · the length
inside its kind · every signature line still there, or rewritten only because a stranger was lost AT that line, with
its image kept · the answer still the last line · no claim worded more strongly than its evidence.

**The repair ladder.** When a beat is unclear, take the FIRST rung that fixes it:
1. Change the ORDER (the cause before the effect, the known before the new).
2. Change the PICTURE so it shows the thing the line names.
3. Add a LABEL of three words or fewer beside the thing.
4. Swap ONE word for a plainer word that is just as exact.
5. Add ONE short line (eight words or fewer) and pay for it by cutting set-up.
6. Change the comparison, or drop it.
7. Cut the side idea.
8. Only then make the video longer (the length follows the kind of video).

Never: a recap, a lecture, a hedge, "in other words" said twice, explaining the last line, a vague word in place of an
exact one, or a second voice to explain the first. When one beat confuses twice, change the WORDS, not only the
picture (our Goliath lesson).

---

## 8. PART B. THE CAMERA

### Stage B0. Audit (measure before building)
1. Confirm the camera table in section 3 and the six gaps under it.
2. Measure the last six videos with `shots_from_probe.ts`, `qa_shots.py` and the camera records: share of each move,
   share of held frames, shot sizes, angles, camera heights, shots with a foreground layer, shots where a PERSON moves
   through the frame, moves with a written reason, the longest run of one move. Write
   `docs/research/CAMERA_2027/00_AUDIT.md`.
3. Find out WHY the WHEN table and the recipes were not used in faith (too slow by hand? not in the build brief? not
   required by the checklist?). Fix that cause first: a camera tool nobody is sent to does not exist.

### Stage B1. Research
Break down, shot by shot, eight to ten sequences from the best work you can find: animated story and explainer Shorts,
animated features (layout and staging), and live-action scenes known for clear, dynamic camera. For each: shot sizes,
angles, moves, cut rate, where the energy rises and falls, how a comparison or a proof is framed, how the eye is led.
Read the craft sources in section 11. Then answer: what makes a camera feel dynamic without confusing the viewer; what
can be done with OUR rig (2D people on a 3D floor; turned views only at 0 to 38, 75 to 100 and 140 to 180 degrees); and
what is fitting when a holy figure is in the frame. Write `docs/research/CAMERA_2027/01_RESEARCH.md`. Learn craft;
copy nobody's characters, look or shots.

### Stage B2. Build only what is missing (extend skill shot-design; make a new skill only if the audit shows a hole
too large for a reference file)
My list. Drop any item that already exists, add what the audit finds:
1. **A camera plan in one command.** `python tools/camera_pick.py plan <video>` drafts the whole
   `docs/<video>/camera_plan.json` from `beats.md` and the animatic, so the WHEN table is used on every shot of every
   new video, not asked 32 times by hand. The checklist steps "where used" become steps for every new video.
2. **Sequences.** `references/SEQUENCES.md` and `src/engine/camera/Sequences.ts`: eight to twelve named patterns of
   three to six shots, each built from the existing recipes, each with a check: the tension ladder (closer and shorter),
   the release (wide and long), question to proof (a detail, then the whole), discovery (a look, what is seen, the
   face), the journey (follow, arrive, reveal), confrontation, two places cut together, the count or proof series,
   time passing. They rotate through the variation engine so no two videos share a set.
3. **Alive without breaking reverence.** `references/DYNAMIC_WITH_REVERENCE.md`: where the energy comes from when
   Christ, His mother or a saint is in the frame: people moving in depth, something crossing the foreground, travel
   that shows parallax, a change of lens across a cut, rack focus, light that changes, cutting rhythm, the reactions of
   ordinary people around them. The forbidden cameras stay forbidden.
4. **The camera for understanding** (the bridge to Part A). `references/CAMERA_FOR_UNDERSTANDING.md` and a check: the
   thing the voice names is in the frame, large enough for a phone and where the eye lands when it is named; show the
   place before the detail; cause and effect in one frame or two neighbouring ones; the two halves of a comparison
   framed alike; things that are counted can be counted (apart, numbered); size shown beside a person; HOLD on a hard
   line and move on an easy one; one move, one idea, ended on its word.
5. **An energy map.** At plan time, one number a beat for how intense the story is (from `beats.md`), and the camera's
   energy planned against it: calm before the peak, the largest contrast at the hero moment, no stretch all loud or all
   flat. The draft check measures motion and cut rate and compares.
6. **A camera score out of 100** (`tools/qa_cine.py`), calibrated like the clarity score. Start from: purpose (every
   shot has a job, every move a reason, 20) · the frame is clear (the subject, the eye, the place, 20) · variety (sizes,
   angles, heights, held against moving, no one move above about a third, 15) · depth and staging (layers, people in
   depth, parallax, 15) · energy fits the story (15) · rhythm (10) · one designed sequence or more (5). Hard gates: a
   forbidden camera on a holy figure, phone truth, a crossed line with no reason, a lens through a wall. Check it on
   the 21 finished videos, on the shots I have said I like and dislike (search the corrections log and memory for
   "angle", "camera", "school photo"), and on the Forgive rebuild (the rebuilt 12 seconds must score above the
   published 12 seconds).
7. **An angle sheet for our rig.** One comp that shows every angle and size our people can honestly be filmed from,
   with the look of each, so a plan never asks for a view the rig cannot draw.

### Stage B3. Wire it in and prove it
Checklist, router, `RULES_CURRENT.md`, one bullet in `CLAUDE.md`, shot-design's description (add "dynamic", "energy",
"sequence"). Then prove it on a short clip: take one finished 10 to 15 second stretch that the audit scores lowest,
plan it again with the new pieces, build it as a proof clip beside the old one (`tools/side_by_side.py`), score both.
The published video is not touched.

---

## 9. Rules for all of this work

- One stage at a time. When a stage closes, tell me in a few plain lines what is new, then go on. Stop only for a pick
  between finished options, anything that costs money, or the usage stop mark.
- If a video is in hand in this folder (uncommitted files of a video you did not write, for example `src/faith/`),
  do not touch those files and do not stash them. Finish a video before upgrade work if that video is yours.
- Everything new is opt-in. No finished video changes. After any edit to a shared rig or engine file,
  `GL=angle node tools/qa_golden.mjs` must print PASS.
- Truth, reverence, clarity, then engagement. A clarity fix never bends a claim or a holy figure.
- Every tool has a `--self-test`, a plain help text, and an HONEST LIMITS section. Every skill starts with what to do
  in ten lines and ends with what is not proven.
- Do not copy text between skills: link. Where a new rule beats an old line, mark the old line with a pointer.
- Plain, short sentences in everything I will read. I am a beginner.
- Usage: read the meter before starting helpers and when each reports; two or three helpers at most; reading,
  searching, test runs and renders go to Opus at high effort, never lower. One render at a time.
- `python`, never `python3`; `PYTHONUTF8=1`. No new packages unless nothing we have can do the job, and say so.
- Commit and push finished work to `main` (pull with rebase first), staging only your own files. Never raw sound, keys
  or personal details. Never rewrite my commits.
- Decide, do not ask. Name each reading you chose in the report.

## 10. What I get back at the end

1. A straight answer first: is the clarity score trustworthy yet, yes or no, and its weakest part.
2. What is new (skills, tools, commands), in one line each, and what I type to use it.
3. The calibration table: every scored video, and every before / after pair with both numbers.
4. The three rewritten moments, before and after.
5. The camera audit numbers, what was added, and the proof clip with both camera scores.
6. What is proven, what is not, and what only an upload can tell us.
7. What I must pick, if anything. Nothing else is a question.

---

## 11. Research leads (from memory on 2026-12-28: check each before you cite it)

**How people learn from words and pictures together.** Richard Mayer, *Multimedia Learning* (coherence, signalling,
redundancy, spatial and temporal contiguity, segmenting, pre-training, modality). John Sweller, cognitive load and the
split-attention effect. Allan Paivio, dual coding. Cynthia Brame, "Effective Educational Videos" (2016). Guo, Kim and
Rubin, the edX video study (2014). Derek Muller's doctoral work on naming the wrong idea first (it bears on our GUESS
and CRACK).

**How people follow a story.** Zwaan and Radvansky, situation models (time, place, cause, person, goal). Zacks and
others, event segmentation; Magliano and Zacks on film cuts. Trabasso and van den Broek, causal chains in stories.
Loschky and others, the SPECT model of watching visual stories.

**Text that is easy to follow.** Clark and Haviland, the given-new contract. Kintsch; McNamara and Kintsch on
coherence. Graesser's Coh-Metrix. Plain-language guidelines. Writing for the ear: broadcast and radio craft (for
example Mervin Block; public-radio story structure).

**The writer's blind spot.** Camerer, Loewenstein and Weber, the curse of knowledge (1989). Elizabeth Newton's tappers
and listeners. Steven Pinker, *The Sense of Style*, the chapter on it. Chip and Dan Heath, *Made to Stick*.

**Comparisons and analogies.** Dedre Gentner, structure mapping. Holyoak and Thagard, *Mental Leaps*. Richland, Zur
and Holyoak (2007) on supporting analogies in teaching. Glynn's Teaching-With-Analogies steps (including "say where it
breaks down"). Spiro and others (1989) on misconceptions that analogies cause. For theology: how the Fathers used and
limited comparisons (for example Gregory of Nazianzus, Oration 31, on images of the Trinity), and the parables
themselves.

**Explainers worth taking apart** (craft only): BibleProject, Kurzgesagt, 3Blue1Brown (motivate before you define; a
concrete case before the general rule), TED-Ed, Vox. Pick by what the audit says we are weak at.

**Camera, staging and the eye.** Tim J. Smith, the attentional theory of cinematic continuity. James Cutting on shot
lengths and attention. David Bordwell on staging and intensified continuity. Walter Murch, *In the Blink of an Eye*.
Bruce Block, *The Visual Story* (visual intensity set against story intensity: the root of the energy map). Steven
Katz, *Film Directing Shot by Shot*. Joseph Mascelli, *The Five C's of Cinematography*. Alexander Mackendrick, *On
Film-Making*. Gustavo Mercado, *The Filmmaker's Eye*. For animation: Francis Glebas, *Directing the Story*; Marcos
Mateu-Mestre, *Framed Ink*; Hans Bacher, *Dream Worlds*. Video essays that break scenes down shot by shot (for example
Every Frame a Painting). Anything measured on vertical video and on how people watch on phones.
