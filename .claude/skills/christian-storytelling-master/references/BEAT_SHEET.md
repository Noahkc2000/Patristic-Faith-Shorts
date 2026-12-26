# The beat sheet: the exact format, every allowed word (two optional keys, `PIC:` and `TONE:`, are in section 6), and an empty sheet

One file a video: `docs/<video>/beats.md`. `python tools/qa_story.py --template <video>` writes an empty one.
`python tools/qa_story.py <video>` reads it. Worked example with real times: `docs/furnace/beats.md`.

## 1. How the file is laid out

```
# BEAT SHEET: <video> ("<working title>")

## THE SPINE
- video: <name>
- length: <seconds>
- message: <one plain sentence>
- question: <THE QUESTION ON SCREEN, 7 WORDS OR FEWER>
- tension: <gap | misread | stakes | turning>
- answer: <the few words that answer the question>
- who: <the person the story happens to>
- want: <what they want>
- stake: <what they lose if they fail>
- struggle: <the human struggle, one or two words>
- in_text: <where the want, stake and struggle are in the source; what is NOT stated>
- ours: <what is our reading and not the text's own words, or "nothing">
- holy: <the holy figures: short names, a comma between them; a group's members, or what an unnamed figure is, in brackets>
- ledger: docs/<name>/claims.md
- loop: <how the last picture and line meet frame 0>

## THE BEATS

### B01 · THE HOOK
[TIME / BEAT] 0.00-3.20
- link: HOOK
- plants: STAKE
[VOICEOVER]
<the words, exactly as they will be recorded>
- adds: ECHO
[2D VISUAL & CHARACTER ACTING]
- frame0: <the first picture: its subject, what is light, what is dark, what is already moving>
- shot: <size, angle, move; the first cut>
- seen: <what happens>
- acting: <each person: face and what changes it, hands, body, on which word>
- contrast: <one contrast that means something>
- text: <the words on screen>
- holy: <holy figures in THIS beat, if any>
[SFX & PACING]
- pace: FAST
- sound: <the voice alone; at most one soft real sound of the place>
- silence: none
```

Rules of the format (how the tool reads the file):
- A beat starts with `### B01`, `### B02` ... (`### b01` is read too). A short name after the number is welcome.
- The four field lines are `[TIME / BEAT]`, `[VOICEOVER]`, `[2D VISUAL & CHARACTER ACTING]`, `[SFX & PACING]`. They may
  be written in bold (`**[VOICEOVER]**`).
- Times are seconds from the start: `7.68-10.28`. Each beat starts where the one before it ended. Before the voice is
  recorded they are estimates (157 words a minute); after it they are the real cut times.
- **A key is one lower-case word, a colon, then its value:** `- pace: FAST`. A long value may run on to the next line
  only when that next line is INDENTED (it starts with spaces). An indented line after a key always belongs to that
  key and is never recorded.
- **Under `[VOICEOVER]` write the narration first, at the start of the line,** then `- adds:` and `- read:`. Every line
  there that is not a key and not a key's indented run-on is narration and will be recorded. A bullet that holds a
  sentence (`- Then a voice: Daniel was alive.`) is read as narration too.
- A key the tool does not know (a typo such as `- add:`) is a warning. It is never read as narration.
- The spine is read only above the first beat. `length:` is the first number on its line (`47.75`, or
  `47.75 s (0:48)`). The last beat must end there: half a second off warns, two seconds off fails. Optional spine
  keys: `title`, `gap_word`, `type`, `date`, and `words` and `script` (the word-timing file and the narration file,
  when they are not at their usual names).
- A heading that is not a beat (`## ACT TWO`, `## NOTES`) closes the beat above it. Notes under such a heading are
  not read, so a sheet may carry its own notes at the top or at the end.
- A beat with no narration: write `(no words)` under `[VOICEOVER]`. Beat 1 and the last beat always have words.
- Numbers and short forms do not end a sentence: "8.5", "B.C.", "St. Paul", "Matt. 5:3".
- Spell numbers the way they will be said only if the narrator needs it ("three sixty-seven").

## 2. Every key and its allowed words

### In [TIME / BEAT]
| Key | Allowed | Notes |
|---|---|---|
| `link:` | `HOOK` · `BUT (...)` · `THEREFORE (...)` (or `SO (...)`) · `BECAUSE (...)` · `AND (...)` | Needed on every beat, ONE link a beat (two warn: split the beat). The reason goes in the brackets, three words or more; a reason that starts with "and" or "then" warns. `HOOK` only on beat 1. `BECAUSE` = the rewind, set-up. `AND` = "and then": one warns, two fail. |
| `plants:` | `STAKE` · `WANT` · `CLUE` | The beat where the viewer first has it. `CLUE` = something in picture or voice that the answer will use ("tied" in line 1 of furnace). Several: comma between them. A note in brackets is not read: `CLUE (the WANT comes later)` plants only the clue. |
| `pays:` | `PROOF (...)` · `STEP (...)` · `REVEAL (...)` · `INSIGHT (...)` · `MAIN (...)` | PROOF = the first checkable proof (by 7 s). STEP = a small question answered. REVEAL = a picture worth the wait. INSIGHT = a fact of Scripture or history they did not know. MAIN = the answer, last beat only. |
| `opens:` | free text | a NEW question the viewer now has. Not in the last 12 seconds. |
| `holds:` | free text | the MAIN question, still open (say it again in new words). |
| `turn:` | `yes` | once, on the biggest reversal, at 60 to 75 % of the length. |

### In [VOICEOVER]
| Key | Allowed | Notes |
|---|---|---|
| (the narration) | plain lines, written first | 11 words or fewer a sentence (12 to 16 warns; three such, or one over 16, fails). A sentence that is mostly a quotation may run to 16 (over 22 fails): most of its words stand inside the quotation marks. |
| `adds:` | `WHO` `WHEN` `WHERE` `NUMBER` `WHY` `THOUGHT` `QUOTE` `MEANING` `QUESTION` `UNSEEN` `ECHO` `SILENT` | What only the voice gives in this beat. Several: comma between them, a note in brackets after. |
| `read:` | free text | optional: pace, the stressed word, the planned pause (goes to the performance sheet). |

What each `adds:` word means:
- `WHO` a name or who someone is · `WHEN` / `WHERE` a time or place the picture cannot say · `NUMBER` a count or size.
- `WHY` a cause or reason · `THOUGHT` what someone thinks, wants, fears or decides.
- `QUOTE` their own words, or Scripture's · `MEANING` what it points to.
- `QUESTION` the viewer's own question or guess, said for them.
- `UNSEEN` what is not in the picture: the past, the result, the absent, a smell, a sound.
- `ECHO` the voice says what the picture shows. Free in beats that start before 7 s and in the last beat. A warning
  anywhere else: cut the words, or give the voice the cost or the reason.
- `SILENT` no words (the tool fills this in for a `(no words)` beat).

### In [2D VISUAL & CHARACTER ACTING]
| Key | Needed | What to write |
|---|---|---|
| `frame0:` | beat 1 | the very first picture. Its subject is the subject of line 1. Say what is light and what is dark. Something is already moving. |
| `shot:` | every beat (a warning if missing) | size (EWS WS FS MS MCU CU ECU insert), angle (eye, low, high, OTS, POV), the move and why. A beat over 4 s says what changes inside it (`->`, "cut", "then"). |
| `seen:` | every beat | what HAPPENS. A verb, not a pose. |
| `acting:` | every beat | per person: FACE (from what to what, 0.2 s after which word), HANDS (their job), BODY. "nobody on screen" if so. Use the rig's names when one fits (section 3). |
| `contrast:` | beat 1, and three beats or more | one pair that carries meaning: bound / free, one / many, high / low, light / dark, still / moving, before / after, big / small, warm / cold. |
| `text:` | when there is any | the words on screen. Never the caption's words again. Two things to read at most, beside the caption. |
| `holy:` | when a holy figure is in the beat, or `none` when you say that nobody holy is (needed for a light picture) | their short names, or `none`. Everyone on the spine's `holy:` line is checked in every beat anyway; this line tells a reader who is here, and adds anyone the spine left out. |
| `place:` | optional | where the beat happens, when the place changes (a new place with new people on a set-up line is the costliest cut we have measured). |

How the reverence check reads names (the tool's row K7):
- **In the spine, say who is holy and what they are.** A group with its members in brackets, and a figure with no name
  with what it is: `- holy: the three (Shadrach, Meshach, Abednego), the fourth (an angel, in the king's own words)`.
- **Everyone on that line is checked in every beat,** with or without a `holy:` line in the beat. The camera words are
  checked in every beat where a holy figure is named in `holy:`, `seen:` or `acting:`.
- **Christ, His mother and angels get the strict list.** The tool knows them by their words (Jesus, Christ, the Lord,
  Mary, an angel, Gabriel ...), also inside the brackets.
- **Give each person their own clause in `acting:`, name first:** `the king: fury, a fist comes up; Shadrach: steady
  eyes, a palm lifted`. The check reads only the part that is about the holy figure, so the king may be furious and a
  crowd may laugh beside him. `Daniel's guards: panic` is about the guards. `Daniel's face: a grin` is about Daniel.
- **Words that deny are fine:** `no terror on any face`, `never grinning`, `no dutch angle, shake or whip`.
- **Fear, fury and laughter on a saint, a prophet or an apostle** need their verse in the spine's `in_text:`
  (`Peter afraid: Matthew 14:30`). Without it the tool warns. On Christ, His mother or an angel they fail.

### In [SFX & PACING]
| Key | Allowed | What to write |
|---|---|---|
| `pace:` | `FAST` · `STEADY` · `HOLD` | a note in brackets is welcome: `HOLD (then the snap on "jumped")`. |
| `sound:` | free text | (1) the place: its own sound, and whether it gets closer, thinner or stops; (2) the actions that are SEEN, as real recordings; (3) the score: enters, thins, swells, stops. A deep thud or hit, a boom, sub-bass, a bass hit, a riser and a stinger FAIL. A plain "thud" warns: write what real thing makes it and that it is soft ("the soft thud of a log on the pile"). |
| `silence:` | `none`, or a length | `0.55 s before "jumped up" (the beds thin, the room tone stays)`. Seconds or milliseconds (`550 ms`). 0.3 to 1.0 s. Three a video at most. A silence line with no length warns. |
| `score:` | optional | what the score does in this beat, when you want it apart from `sound:`. The same sound checks read it (`score: none` under the hook is right). |
| `loop:` | optional, last beat | how this last picture meets frame 0, when it is easier to say here than in the spine. |

## 3. Acting words the rig already has (use the name when it fits)

- **Face beats** (`src/engine/face/FaceBeats.ts`): doubtToBelief · griefHeldBack · fearOfGod · recognition · shame · relief ·
  dawningRealization · convicted · compassionMoved · resolveHardens · temptationResisted · aweAtMiracle · suspicion ·
  betrayalFelt. A reaction lands about 0.2 s after the END of the word that causes it.
- **Story poses** (`src/engine/acting/StoryPoses.ts`): welcomeArms · embraceHold · accuse · beckon · kneelBeforeFather ·
  blessChild · layHands · doubtReach · giftKneel · fallToKnees · lookBack · recoil · shieldEyes · tearGarment · weep ·
  coverMouth · struckDown · riseHealed · beatBreast · danceJoy · orans · handsLifted · eyesLifted · kneelPray · headBowed ·
  prostrate · commandStill · sinking · dropStone · washFeet · anoint · carryBeam · breakBread · liftChild ·
  lambOnShoulders · sowSeed · castNet · drawWater.
- **Holy figures** prefer: compassionMoved, griefHeldBack, betrayalFelt, resolveHardens, recognition, relief; and the holy
  version of a story pose.
- **Never write for any holy figure:** a grin, a smirk, a snarl, a sneer, a scream, a shriek, panic, teeth, a round or
  gaping open mouth, a jaw that drops, a wink, cowering, slapstick. **Never in a beat with a holy figure:** a dutch
  angle, a shake, a whip, a punch-in, a crash or snap zoom, a smash or flash cut, a worm's-eye view.
- **Fear, fury, laughter:** never for Christ, His mother or an angel. For anyone else who is holy, only where the text
  says it, with the verse in `in_text:`. Otherwise show the threat and the body (shoulders that rise, a step back).

## 4. The mistakes the tool or the eye catches most

1. **A beat that is really two.** Over 8 seconds, or two links in one. Split it.
2. **A link with no reason.** `BUT` alone. Write what reverses.
3. **`THEREFORE` that is really "and then".** Use the DELETE test.
4. **The want arrives late.** If the story only tells us what someone wants at 15 s, move a clause of it into the first
   8 s, in the picture if not in the voice (three men standing while a crowd kneels).
5. **The voice lists what the eyes see.** "He walks to the door. He opens it." Give the voice the reason, or cut it.
6. **No one's hands have a job.** Write what each hand holds, pushes, hides or offers.
7. **Every beat STEADY.** Find the conflict beats (FAST) and the beat before the reveal (HOLD).
8. **A silence with nothing after it.** The beat after a hold must pay.
9. **A payoff that closes everything.** Add what it opens, or the viewer leaves.
10. **A last line that explains.** If it starts with "That's why" or "So", asks a question, or tells the viewer what to
    do, the story has not finished its own work.
11. **A list wearing labels.** Every beat says BUT or THEREFORE and the tool is content, but any beat could be cut or
    moved and nobody would notice. The tool cannot see this. The DELETE and SWAP tests can.
12. **A note under the narration.** A line under `[VOICEOVER]` that is not a key will be recorded. Notes for the
    narrator go in `- read:`.

## 5. After the voice is recorded

0. Before recording: `python tools/qa_story.py <video> --vo --out voiceover/scripts/<video>.txt` writes the narration
   file from the sheet (one beat a line). It will not replace a file that says other words unless you add `--force`.
1. Replace the estimated times with the real ones (the cut times of the build).
2. Run `python tools/qa_story.py <video>` again. With the recorded word times it checks that each beat's words fall
   inside its times, that the sheet says the recorded words, and how long the picture runs after the last word (0.3 to
   0.6 s). Word times that are only an estimate (`tools/estimate_timings.py`) are named as such and are not used.
3. If a line was changed in the recording, change the sheet, never the other way round without recording again.

## 6. Two optional keys for the picture bank (stage 4, 2026-12-25)
| Key | Where | What to write |
|---|---|---|
| `PIC:` | VISUAL | the id of the picture chosen with `python tools/picture_pick.py for "<the line>" --video <video>`, or `literal`. Two pictures in one beat: a comma between them. Nothing else: free words warn (F2p) |
| `TONE:` | VISUAL | `light`, only for a light beat on ordinary people, animals or props, together with `- holy: none`. Leave it out everywhere else: a beat is solemn unless it says so |

`seen:` and `acting:` still describe the picture: the story and reverence checks read those, not `PIC:`. A sheet with no
`PIC:` key is fine (checklist step B2P shows "not used"); a sheet that uses it needs one in every beat. Check:
`python tools/picture_pick.py check docs/<video>/beats.md`.
