# The first two seconds: THE GAP, THE EVENT and the DEVICE library (2026-12-21)

Read this when planning ANY opening, after the opener family is picked and before the hook lab. It adds three things the
older pages did not have. All three come from one measured failure.

**The failure.** David vs Goliath v3 scored 100 out of 100 on the hook scorecard and held about 60 % (average viewed about
105 %: the body worked, the first two seconds did not). Its frame 0 was bright, close, familiar and had words on it. But the
words were a LABEL ("GOLIATH: 125 LB OF BRONZE"), the giant was only standing there, the one-second beat was a spear butt
touching the ground, and the first thing worth wondering about ("One stone found the spot it missed") was said at 4.3 s.
Joseph (70.3 %) had the gap word "never" at 1.8 s. So a frame can pass every picture rule and still give the viewer no
reason to stay. Family (what the opening is ABOUT) was already rotated. What was missing is below.

---

## 1. THE GAP: something must be OPEN by 2.0 s (meaning rule M-F, scorecard gate G1)

By two seconds the viewer must be holding a question they cannot answer yet. One of these two must be true:

1. **A question is on screen from frame 0** (5 words or fewer is the aim, 7 the limit; NOT line 1 again; never a bare
   yes/no question; ends with a question mark, about something the viewer already knows). [changed 2026-12-24: was "7 words
   or fewer"; audit W4, W23] This is the Instant Question (`.claude/skills/instant-question/`). It is the default.
2. **A gap word is HEARD by 2.0 s**: a word that says something is not as expected (never, nobody, missed, wrong, only,
   hidden, secret, stolen, except, lost, refused, missing, really, but, why, how; the full list is `GAP_WORDS` in
   `tools/hook_scorecard.py`, and the plan may name its own as `"gap_word"`). A plain fact with a number in it is not a gap.

`python tools/hook_scorecard.py` checks it as **G1**. When G1 fails the score is capped at 80, so the plan cannot pass
the bar of 85 whatever its other rows say. The hook lab uses the same gate, so a label can never be the pick.

**A label is not a hook.** These are labels: "GOLIATH: 125 LB OF BRONZE", "SIX STONE JARS", "THE COUNCIL OF NICAEA",
"JESUS IN GETHSEMANE". They name what is in the picture. A hook says what is strange about it or asks about it:
"HOW DID ONE STONE BEAT GOLIATH?", "HOW MUCH WINE DID JESUS MAKE?", "JOSEPH NEVER SAYS A WORD."

**The voice need not change.** When the recorded first line is a plain fact, put the QUESTION on screen and let the
fact be the claim that makes the question bite (form `claim`). That is what the Goliath re-cut does: same voice.

---

> **Read `OPENING_GATE.md` with this page (2026-12-21, priority one).** Hook 2 of Goliath followed everything here and was
> still weak: a device can be named and the event still be small, grey, already over and hidden behind a spear shaft.
> The gate checks the BUILT first second against the pixels and by eye, and only "VERY ENGAGING" passes.

## 2. THE EVENT: by 1.0 s something HAPPENS in the world, and it is not finished

The contract already asked for "a change at 1 s". Too many of ours were a zoom, a label popping in, or a small prop
moving. From now on the first second holds an EVENT, and the best events are **caught in the middle**: the viewer stays to
see how it ends.

| Counts as an event | Does not count |
|---|---|
| a thing in flight that stops, lands, breaks or is caught | a push-in, a zoom, a camera drift |
| a face that CHANGES (calm to alarm, doubt to shock), seen whole | a blink, breathing, "idle life" |
| a hand that enters the frame and does something to the subject | a label or caption popping in |
| the light of the place changing (darkness rolls in, a lamp flares, a door opens on light) | a colour grade, a vignette |
| one thing becoming another in front of us | a glint, dust, particles |
| a mark struck through a claim, a number counting up to a figure | a prop tapping the ground far from the eye |

Three tests, asked of the picture with the sound off:
1. **The freeze test.** Pause at 1.0 s. Is it plain that something is in the middle of happening?
2. **The "what happens next" test.** Would a stranger want the next second? If the event is already over, it fails.
3. **The size test (owner 2026-12-21).** The subject AND the thing acting on it (the stone, the hand, the falling object)
   are WHOLE inside the frame from the shot's first frame, clear of any pole, pillar or text, outside YouTube's cover
   zones, and big enough to read on a phone. Cheat the size of a small key object up; never let it sit half behind the
   frame edge or behind a prop.

Sound: on the Christian channel nothing but the voice plays under the hook sentence. The event is SEEN. Its sound, if
any, starts after the hook sentence ends.

---

## 3. The DEVICE library: what physically happens in frames 0 to 60

The FAMILY is the idea of the opening (cold open, myth smash, POV...). The DEVICE is the thing the eye sees happen.
One family can use many devices, so rotating both keeps two videos of the same family from looking alike.
Pick ONE device. Write it in `hook_plan.json` as `"device": "<id>"` and in each hook-lab candidate.

"Holy" column: may the device be used when Christ, the Theotokos, a saint or an angel is the subject of frame 0?

| id | Frame 0 | The event by 1 s | Best for | Never when | Holy |
|---|---|---|---|---|---|
| `frozen-peak` | the story's most famous action already happening | time stops a moment before it lands; only the face and the camera still move | a story everyone knows the end of (families cold-open, flash-forward; doors clash, notice) | the action is violent toward a person we revere, or the frozen moment shows the answer | no (never something flying AT a holy figure) |
| `mid-fall` | a thing already falling or tipping (a jar, a wall, a table, coins) | it lands, breaks or is caught | cause and effect, judgment, "what broke" (cold-open, mystery-object) | the fall is the video's payoff picture | no |
| `hand-enters` | the subject, calm, and a HAND coming into frame | the hand touches, takes, marks, lifts or offers something | motive and dilemma questions; healings; gifts (direct-you, overheard-line) | the hand would cover a face or cross a holy face | yes (His own hand offering or touching: slow) |
| `eyes-snap` | a close face, eyes shut or elsewhere | the eyes open or snap to us or to the thing; the face changes | a person the line is about, with a feeling (cold-open, overheard-line). Joseph, 70.3 % | the rig cannot show the look at that size: test a still first | slow turn only, never a snap |
| `cross-out` | a claim everyone has heard, written big or shown as a picture | a red line strikes it, or a stamp lands on it | myths and misquotes (myth-smash, wrong-answer; door really) | the claim is true in part: use a question mark, not a strike | yes (strike the wrong CLAIM, never the figure) |
| `count-up` | a number at zero beside the thing being counted | it runs up to a figure that is far too big or too small | count and proof questions (big-number; door count) | the number is the answer to the question on screen | yes |
| `scale-pair` | two things side by side, one tiny, one huge, both whole | the small one moves toward the large one, or a measuring line snaps between them | clash questions, "how could this beat that" (split-contradiction, big-number) | one of the two is a holy person used as a size prop | no for persons; yes for places |
| `light-change` | the familiar figure or place in one light | the light of the whole place changes: darkness rolls in, a lamp flares, dawn breaks | the cross, the tomb, visions, night scenes (impossible-image) | it would be only a grade: the SOURCE must be seen changing | yes |
| `empty-place` | a place everyone can name with its person MISSING (the empty manger, an empty seat at the table) | something small proves they were just there (a cloth settles, a cup rocks) | missing and "where is" questions (mystery-object; door missing) | the viewer cannot name the place in one second | yes |
| `object-to-lens` | a small object held out toward the lens, big and sharp, the person soft behind | the fingers turn it and show its other side | word, proof and object questions (mystery-object, hidden-detail) | the familiar face behind it is needed to read: then keep the face sharp | yes when the object is offered, not thrown |
| `page-and-finger` | a real page everyone knows (a children's Bible page, a verse, a Christmas card) | a finger lands on one word, or one word lights and the rest dim | verses quoted wrong, hidden details (verse-slam, hidden-detail; doors word, really, notice) | the page is the proof itself: that belongs at 3 to 7 s | yes |
| `transform` | a thing we know in its popular form | it becomes its true form in one sweep that travels across the frame | "the real story behind" (hidden-detail). Santa, Cana | the thing transformed is a holy person | no for persons |
| `pov-threat` | from the viewer's own eyes, hands in frame, the thing they face ahead | it moves toward us or we act on it | dilemma questions, "what would you have done" (pov, direct-you) | the familiar figure ends up too small to read, or the viewer is put in Christ's place | never as Christ's eyes |
| `whisper-quote` | a close face saying a line we know, the words on screen as a quote | the listener's reaction in the same frame | lines of Scripture people half remember (overheard-line) | the quote needs a long set-up | yes (parted lips only) |
| `rewind` | the END of a known story | it runs backward at speed and stops on the question | "how did we get here" (flash-forward) | the end is the video's own payoff picture | no |
| `door-opens` | a shut door, stone or curtain everyone knows | it opens a hand's width; light or dark comes out | tomb, Temple veil, upper room (mystery-object, impossible-image) | nothing true can be shown behind it by 7 s | yes |
| `aftermath` | the result first: the fallen thing, the empty hall, the broken tablet | one last piece still moving (a helmet rolling, dust settling) | "how did this happen" (flash-forward) | it spends the payoff picture, or the subject cannot be recognised in that state | no |
| `split-wipe` | the frame cut in two: what people think, what the text says | the dividing line slides and one side grows | both-sides and wrong-answer questions (split-contradiction, three-way) | either half is unreadable at phone size | yes |

**The anti-device: `label-on-a-pose`.** A familiar figure standing or sitting, a caption that names him, a slow push-in.
It is what you get when no device is chosen. It passed every old check and measured about 60 %. If the plan's device cell
is empty, this is what the plan is.

### Rotation (so two videos never open alike)
- Never the same DEVICE as either of the last two videos; no device more than twice in the last six.
- Never the same family + device pair as any of the last eight.
- `python tools/pick_opener.py --type <type> --devices` lists the devices that fit, marks the blocked ones and ranks the
  rest by past results. Trust that order only for a device that three or more measured videos used; until then rotate for
  variety. [changed 2026-12-24: was "by how well their past uses held"; audit W19] It reads "device <id>" from the Frame-0 column of `docs/opener_log.md`.
- Log it: the Frame-0 cell of the video's row starts with `device <id> ·`. The hook lab's `--log` writes it by itself
  when the picked candidate has a `device`.

### Devices used so far (filled from the log; update when numbers come in)
| Video | Family | Device | Stayed |
|---|---|---|---|
| Joseph | cold-open | eyes-snap | 70.3 |
| Forgive v8 to v10 | impossible-image | light-change | 59.1 |
| Forgive v7 | direct-you | pov-threat (weak: a stranger in a dim room) | 50 |
| Goliath v3 | flash-forward | label-on-a-pose | about 60 |
| Santa | hidden-detail | transform | not sent |
| Daniel (planned) | myth-smash | page-and-finger | not made |
| Cana (planned) | impossible-image | transform | not made |
| Goliath hook 2 | cold-open | frozen-peak | not uploaded yet |

Four numbers are not a law. A device gets a "works" or "does not" mark only after three videos with it have numbers.

---

## 4. The frame-0 checklist (ten yes or no; ask it of the real frame, at phone size, sound off)

1. Can I name who or what this is in ONE second (a figure Christians already know, close and bright)?
2. Is there a QUESTION on screen, 7 words or fewer, that I cannot answer in my head? (If not: is the gap word heard by 2 s?)
3. Is something ALREADY HAPPENING and not finished (section 2), and is its device written in the plan?
4. Are the subject and the thing acting on it both WHOLE in the frame, clear of poles, pillars and text?
5. REPLACED 2026-12-24 (see phone-screen/PHONE_CARD.md "1. WHERE": the app's top row reaches lower than the top 8 %, which put three opening questions under the search icon; the right side and the sides have new numbers too): Do the words sit outside the top 8 %, the bottom 22 % and the right 15 % below mid-height, and off the face?
6. Is the frame bright and clear (luma 55 or more, range 120 or more), with one focal colour?
7. Do the picture, the words on screen and the first spoken line say ONE thing (they share a word or a subject)?
8. Does the first cut (at the time the hook length says) [changed 2026-12-24: was "2.0 to 2.8 s"; audit W11] KEEP the subject and add the first proof by 7 s?
9. Is it different from the last two videos in family AND device?
10. Is it honest: will the last line answer the question on screen?

Any "no" is fixed before a frame is animated. Then the hook lab ranks five candidates and the prediction is logged.

---

## 5. What is and is not proven

- Proven on our own channel: one video (Goliath v3) with a perfect old score and a weak hold; one (Joseph) with a gap
  word and our best hold. That is a direction, not a law.
- Not proven: that a question on screen beats a gap word, or which device holds best. Each upload tests ONE change
  (`TESTING_PLAN.md`); the Goliath re-cut tests "question + frozen-peak in place of label-on-a-pose" with the same voice
  and the same body, which is as clean a test as this channel has had.
- No rule can promise a number. YouTube's own figure after upload is the only measurement.
