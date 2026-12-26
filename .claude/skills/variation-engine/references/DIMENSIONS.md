# The 15 dimensions — every option, when it fits, what it must still deliver

Option ids match `tools/plan_variation.py --list`. "Must deliver" = the fixed contract that option still has to meet.
Examples use this channel's topics. Evidence tags: [O] our own numbers/curves, [R] research, [C] consistent craft practice.

---

## 1. `series` — the promise (not rotated strictly; never 3 in a row)
A series name tells the viewer what the NEXT video will give them. That makes them subscribe [C: YouTube staff call
series "under-used"; SUSTAINABLE_CHANNEL_PLAN §3].
| id | Promise | Example |
|---|---|---|
| hidden-detail | a familiar story + one detail nobody noticed | Joseph never speaks |
| hard-question | the sceptic's real question, answered fairly | Couldn't God just forgive? |
| myth-check | a popular claim, tested against the sources | Did Constantine choose the Bible? |
| church-history | a real event and a real person, told as a story | The bishop who stood up to an emperor |
| bible-mystery | a strange passage explained | Why did Jesus curse a fig tree? |
| misquoted | the verse everyone quotes wrong | "Money is the root of all evil" |
| both-sides | Christians disagree: the best case for each side | Can a Christian go to war? |
Must deliver: the title and frame 0 make the series promise obvious; a playlist per series on YouTube.

## 2. `opener`: swipe-stopper's 16 families [changed 2026-12-24: was "14 families"; audit W18]
Cards: `.claude/skills/swipe-stopper/references/OPENER_FAMILIES.md`. `pick_opener.py` rotates
them. A family's "Stayed %" counts only when three or more measured videos used it; until then rotation is for variety
[changed 2026-12-24: was "ranks them by measured Stayed %"; audit W19].

## 3. `hook_len` — how long the first attention grab lasts (frame 0 → first cut)
| id | Shape | Fits | Must deliver |
|---|---|---|---|
| snap | 1 image + ≤ 5 words, hard cut at 1.2–1.8 s; line 2 carries the tension | myths, claims, numbers | the first cut lands on a CLOSER or more surprising picture; line 2 by 1.8 s |
| standard | hook stack, change at 1 s, cut at 2.0–2.8 s (the default so far) | anything | the 1 s change is an EVENT, not just a zoom |
| held | one continuous shot 3.5–5 s whose action escalates every ~1 s (lamp flares → he sits up → he looks at us) | story, history, mystery | something new happens each second; the camera breathes or moves for a reason; words on screen from frame 0 |
| double | picture A (1.2 s) then picture B that contradicts it by ~2.5 s ("Peter cut off an ear" → "Jesus healed it") | debate, myth, argument | B must be readable alone on mute; the contradiction IS the question |
Details and timing: HOOK_TIMING.md.

## 4. `structure`: the shape of the whole video
| id | Shape | Best for | Must deliver |
|---|---|---|---|
| mystery-box | a strange fact → clues → answer | mysteries | each clue narrows; no clue is filler |
| myth-bust | claim → 3 pieces of evidence → the truth | myths | the myth stated fairly, sources on screen |
| thought-exp | "you" act it out → the principle appears (Forgive) | hard questions | the viewer's hand/eyes in the picture |
| refrain-pattern | the same beat 3× ("he gets up") → viewer predicts → confirmed (Joseph) | stories | the 3rd repeat is varied or flipped |
| clue-trail | 3 numbered clues ON SCREEN (1/3, 2/3, 3/3) | mysteries, history | the numbers are a visible counter |
| both-witnesses | best case for side A → best case for side B → what both missed | debates | fair to both; the resolution has a cost |
| time-jump | then ↔ now, or told backwards; the link revealed | history | a clear time device (year counter, same place ageing) |
| real-time | one moment told second by second (the thief's last minutes) | stories | an on-screen clock or the light changing |
| ledger-count | count something on screen: words, days, times, people | mysteries, myths | the count is the picture; the final number lands as the turn |
| zoom-out | a tiny detail grows into the huge picture (Manger's cave → galaxy) | wonder topics | each step of scale is named |
| parallel-cut | two stories intercut that meet at the answer (Jesus 3× ↔ Paul 3×) | interpretation | the two are visually rhymed (same framing/colour) |
| witness-voice | told through a first-hand source on screen (a letter, an Apostle) | history | the source named and dated on screen |
| wrong-answer-ladder | 3 common answers fail one by one, the 4th fits | questions, myths | each wrong answer fails for a reason you SHOW |

The turn (the step that changes the story) sits at about 60 to 75 % in EVERY structure: a planning default, not a measured
law. No data exists for any position, so this table no longer gives one per structure, and `python tools/plan_variation.py
--timing` prints the same band for all thirteen. [changed 2026-12-24, second pass: the column "Turn at" held 55 to 88 %, nine of its
thirteen rows outside the band; audit W2]
The answer itself is the LAST line in every structure. [changed 2026-12-24: was an "Answer at" position of 55 to 88 %; audit W2]

## 5. `rehook` + `rehook_slot`: the reframe in the middle (35–60 %, optional)
A re-hook at a fixed percent is optional; the clock is untested. What is supported: every beat is CAUSED by the one before,
and a small answer comes before the wait gets long. [changed 2026-12-24: was given as a fixed step; audit W15]

| id | What it is | Example |
|---|---|---|
| new-number | a number that changes the size of the story | "60,000,000 days of wages" |
| new-witness | a second source agrees (or disagrees) | "Paul prayed the same prayer three times" |
| reversal | what we thought flips | "The man who was robbed is the one who pays" |
| one-more | a detail hidden in plain sight | "Matthew uses the same words three times" |
| visual-reveal | the camera shows what was off-screen | pull back: the crowd was there all along |
| viewer-test | "pause — which one is it?" | three tablets, one is the real verse |
Slots: early 35–42 %, mid 45–52 %, late 55–60 %. Must deliver: the re-hook is a NEW fact or picture, never a recap, and it
re-opens the question (the viewer has to stay to see how it fits).

## 6. `camera` — the grammar of the whole video (shot-design still picks each shot)
| id | Grammar | Must deliver |
|---|---|---|
| observer | steady framed shots, slow drifts; the CUTS carry the energy | ≥ 4 framings, cut every 1.8–2.6 s |
| traveling | long dolly/truck moves through depth; foreground passes the lens | parallax in every move; no move without a reason |
| handheld-close | CU/ECU at shoulder height, breathing frame | eyes at y 30–38 %; a wide shot every ~10 s so we know where we are |
| god-view | high/overhead vs low hero angles by meaning, big scale contrasts | angle = meaning (low = authority, high = smallness) |
| inserts | hands, objects, text, macro details lead each beat | every insert is a named noun of the line |
| oner | one continuous move, few cuts, 1–2 whip punctuations | something changes every 1.5–2.5 s inside the move |
| pov | the viewer's own eyes and hands | the hands belong to someone (forearms from the bottom edge) |

## 7. `rhythm` — the edit rhythm
| id | Pattern | Must deliver |
|---|---|---|
| steady | a change every 2.2–2.6 s (most videos so far) | nothing unchanged > 3 s |
| accelerate | 3 s shots tighten to 1.5 s toward the turn | the turn shot is HELD 2 s after the acceleration [changed 2026-12-24: was "toward the answer"; audit W2] |
| breath-burst | calm 3 s shots, then a 4-cut burst on the re-hook | the calm shots still move (drift, idle life) |
| pulse-hold | quick cuts, then ONE held 2.5–3.5 s shot just before the payoff (the Silence Rule) | the held shot has a slow push and room tone, never silence |

## 8. `colour` — the colour arc (by act; painted-light presets)
night-dawn · noon-dark-gold · cold-warm · warm-cold-gold · mono-accent (one meaning colour, e.g. a red debt tablet) ·
day-sunset · lamp-daylight. Must deliver: 3–4 visibly different colour moments in one video (Part 1 found 80 % of
Joseph/Forgive in one brown range); skin hue never shifts; frame 0 stays bright and readable.

## 9. `through_line` — what the eye follows
object (the DEBT tablet, a lamp, a coin) · refrain (spoken, the viewer predicts it) · counter (an on-screen number) ·
ledger (a table that fills in) · route (a map line drawing on) · gaze (one character's eyes/hands we return to) · sound
(a motif at each turn). Must deliver: it appears in the hook, at the re-hook and at the payoff.

## 10. `participation` — what the viewer DOES
try-it (thought experiment) · count (count along) · spot-it (find the detail before it is shown) · predict (the refrain) ·
choose (pick a side before the answer) · none (pure story pull). Must deliver: the task is possible on mute and takes ≤ 2 s.

## 11. `payoff` — the last line
last-word (one word reframes everything) · image-reveal (the picture answers; the line names it) · number · verse (on
screen, referenced) · character-line (their own words) · callback-flip (line 1 returns with a new meaning). Must deliver:
it is the LAST line; ≤ 10 words; nothing ending-shaped before it.

## 12. `loop` — last frame → frame 0
whip (into the exact frame 0) · match-cut (a shape rhymes into frame 0) · sentence-run (the last sentence runs into line
1: "…and that is why — the man who raised Jesus never speaks.") · sound-bridge · object-handoff. Must deliver: no fade,
no dissolve, the cut lands on frame 0's first motion.

## 13. `narration` — who speaks
narrator · quoted (the person's own words, lip-synced) · second-person ("you") · witness (a first-person source reads) ·
dialogue (narrator + one character). Must deliver: the voice is always the channel's narrator for narration; a quoted
voice is a different, clearly-marked character; mouths move only for the one speaking.

## 14. `length` — short 30–37 s · mid 38–46 s · long 47–55 s
Chosen by the beats the idea needs (CHANNEL_DIRECTION §9), then rotated so the channel isn't all 50-second videos.
[O] Argument videos held worse at 54 s (War ~65 % of the video) than story videos at 52 s (Prayer ~81 %). One video each:
not a finding [added 2026-12-24, second pass; audit W19].

---

## Recipes that pair well (starting points, not rules)
- **Hidden detail story:** held hook · refrain-pattern · predict · observer · pulse-hold · night-dawn · callback-flip · sentence-run.
- **Hard question:** double hook · thought-exp · try-it · pov · accelerate · warm-cold-gold · last-word · object-handoff.
- **Myth check:** snap hook · ledger-count · count · inserts · breath-burst · mono-accent · number · whip.
- **Church history:** held hook · witness-voice / time-jump · traveling · steady · lamp-daylight · character-line · match-cut.
- **Both sides:** double hook · both-witnesses · choose · god-view · steady · cold-warm · verse · sound-bridge.
- **Bible mystery:** standard hook · clue-trail / wrong-answer-ladder · spot-it · inserts / oner · accelerate · day-sunset ·
  image-reveal · whip.
