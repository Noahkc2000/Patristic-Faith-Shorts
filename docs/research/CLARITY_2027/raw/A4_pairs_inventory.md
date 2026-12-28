# A4: before / after pairs, what still exists (inventory, 2026-12-28)

How to read the paths
- `commit:path` = not on disk in that state; read it with `git show commit:path`. A plain path = the file on disk now.
- `DL/` = `C:/Users/user/Downloads/`. Several drafts survive only there, outside the repo. The folder can be cleaned at any time.
- "SHOTS" = the shot list inside the scene code (`src/<video>/<X>Video.tsx`): one `name:` text per shot, in plain words. It is
  the nearest thing to a plan for the older videos. The start of each shot is a word key (`T.many`), resolved in the times file.
- Files on disk often have Windows line ends (CRLF), `git show` gives LF: strip `\r` before comparing two sides as text.
- Every `mp4` named here was opened with ffprobe (all 1080x1920). "LOOKED" = frames at the named moment were looked at.
- Times are in seconds of the video. They come from the word-timing file of THAT version.
- `CL` = `docs/rules/CORRECTIONS_LOG.md`; `LS` = `.claude/skills/apostolic-shorts/LESSONS.md`.

## 0. Four corrections to the list of pairs, read first

1. **Forgive: v7 is the FIXED version, not the unclear one.** The log heading "FORGIVE v7" names the version made in answer. The
   empty bench was in v5 and v6. `DL/forgive_v7.mp4` shows the risen Christ at the open tomb (LOOKED). The unclear mp4 is gone.
2. **Unforgivable: "certain of what?" was said about v2**, and v3 is the fix (LS:898-902). v3 was then called unclear for another
   reason (LS:913), and v4 fixed that. So there are three script pairs: v1/v2, v2/v3, v3/v4.
3. **In Forgive, Faith, Sin, Santa and the Nicholas drafts the spoken words are IDENTICAL on both sides.** Only the picture or the
   on-screen words changed. A script score must come out EQUAL there; it cannot come out lower for the unclear side.
4. **The Faith and Sin plan files were not kept up to date.** `docs/faith/shots.json` after the fix round still carries the old text for
   the three failed shots (details in pair 6). Scoring "before" against "after" with those files as they are gives the same score.

---

## 1. Fig tree v3 (unclear) against v4 (fixed)

| Version | Script | Timings | Plan | mp4 | Intent, question, claims, cold reads |
|---|---|---|---|---|---|
| v3 | `56b62c1:voiceover/scripts/figtree.txt` (same text until `3f26b38`; 11 lines) | `56b62c1:src/data/figtree_words.json` (140 words, ends 48.34) | SHOTS `b072f5c:src/figtree/FigVideo.tsx` (17 named shots); scenes `b072f5c:src/figtree/FigScenes.tsx`, `FigScenes2.tsx`, `figTimes.ts` | GONE | none ever made |
| v4 | `voiceover/scripts/figtree.txt` (= `3f26b38`; 13 lines) | `src/data/figtree_words.json` (= `3f26b38`, 162 words, ends 53.06) | SHOTS `3f26b38:src/figtree/FigVideo.tsx` (18) | `DL/figtree_v4.mp4` (40,348,038 bytes, 53.5 s) LOOKED | none ever made |

- Complaint: "we don't get a reason why we see the Temple burnt or why the fig tree along with the Temple died" (CL:97; LS:463).
- Where: v3 40.10-41.04 ("Temple burned") and 42.8 onward (the tree dead, the Temple falls).
- Fix, new words: "The leaves were a promise." · "The tree was a warning." (v4 31.34-32.79) · "trust the building instead of God, and it
  will fall." (v4 ends 39.98), before "that Temple burned" (v4 44.79-45.82).
- Fix, picture: a match cut from the tree to the Temple on "warning"; the old Temple stands before it burns.

## 2. Forgive v5 / v6 (unclear at 0:42-0:44) against v7 (fixed)

The words are the same 135 in every version v1 to v10. The voice file changed three times.

| Version | Script | Timings | Plan | mp4 | Intent etc. |
|---|---|---|---|---|---|
| v4 | `voiceover/scripts/forgive.txt` (= `83a16f6`) | `30a6550:src/data/forgive_words.json` (ends 48.14) | SHOTS `30a6550:src/forgive/ForgiveVideo.tsx`; the shot is `S17` in `30a6550:src/forgive/ForgiveScenes.tsx` (a glowing doorway) | GONE | see below |
| v5 | same | same file as v4 | `d7ba2d9:src/forgive/ForgiveVideo.tsx`; `S17` + `TombInside` in `d7ba2d9:src/forgive/ForgiveInserts.tsx` (the empty bench) | GONE | |
| v6 (the one he watched) | same | same file as v4 | `f5633af:src/forgive/ForgiveVideo.tsx`; `S17` in `f5633af:src/forgive/ForgiveScenes.tsx`; `TombInside` in `f5633af:src/forgive/ForgiveInserts.tsx` | GONE | |
| v7 (fixed) | same | same file as v4 (`77ef65b:src/data/forgive_words.json`) | `77ef65b:src/forgive/ForgiveVideo.tsx`; `S17Risen` in `77ef65b:src/forgive/ForgiveScenes.tsx` | `DL/forgive_v7.mp4` (29,355,213, 48.6 s) LOOKED | `docs/forgive/hook_plan_v7.json` |
| v10 (uploaded) | `voiceover/scripts/forgive_marcus.txt` (same words, other line breaks) | `src/data/forgive_words.json` (= `9858c0a`, ends 48.98) | `9858c0a:src/forgive/ForgiveVideo.tsx` | `DL/forgive_v10.mp4` (29,554,344, 49.4 s) | `docs/forgive/claims.md`, `docs/forgive/hook_plan_v10.json` |

- No intent.json, question.json or cold read exists. `docs/forgive/script.md` has a shot table, but it is the v1 plan (its line 11 has chains
  falling slack, never built).
- Complaint: "I don't get how this is relevant or what this is" (CL:127); "hard to understand ... what it represents" (LS:840).
  An earlier one at the same place, on v4: "is the scene at 0:44 fitting?" (LS:793).
- Where: "to break its power over us", 42.14-43.70 in v4 to v7 (42.86-44.48 in v10). The bench begins 0.1 s before "power".
- Fix: "the picture EVERYONE already knows ... the risen Christ standing in front of the open, lit tomb" (CL:127).
- **Trap for the plan score:** the SHOTS name of S17 in v5 and v6 does NOT mention the bench ("light grows in the tomb; on "break" the stone
  rolls back"). A tool that reads only the names misses the fault. The before text must be written by hand from the code
  comment: "on "power" a HARD CUT inside the tomb: the bench is empty, the grave cloths lie there (John 20:5-7)".
- For another purpose, v7 against v10 has two mp4s and two real numbers (50 % and 59.1 % stayed), but opening AND voice both changed.

## 3. Unforgivable v1, v2, v3, v4

| Version | Script | Timings | Plan | mp4 | Claims |
|---|---|---|---|---|---|
| v1 | `voiceover/scripts/unforgivable_v1.txt` | `src/data/unforgivable_words_v1.json` (127 words, ends 54.62; same as `ebd68db:src/data/unforgivable_words.json`) | table `8d452f7:docs/unforgivable/script.md`; SHOTS `ebd68db:src/unforgivable/UnforgivableVideo.tsx` | GONE | `8d452f7:docs/unforgivable/claims.md` |
| v2 | `voiceover/scripts/unforgivable_v2.txt` | `9fe4dda:src/data/unforgivable_words.json` (129, ends 51.42) | table `9fe4dda:docs/unforgivable/script.md`; SHOTS `43ecbd8:src/unforgivable/UnforgivableVideo.tsx` | GONE | `9fe4dda:docs/unforgivable/claims.md` |
| v3 | `voiceover/scripts/unforgivable_v3.txt` | `3fc9b34:src/data/unforgivable_words.json` (138, ends 54.16) | SHOTS `a1e783b:src/unforgivable/UnforgivableVideo.tsx`; table `a1e783b:docs/unforgivable/script.md` (partly v2 wording) | GONE | `3fc9b34:docs/unforgivable/claims.md` |
| v4 | `voiceover/scripts/unforgivable.txt` | `src/data/unforgivable_words.json` (= `4e68b78`, 139, ends 53.62) | SHOTS `7b416ed:src/unforgivable/UnforgivableVideo.tsx`; table `docs/unforgivable/script.md` (heading still says v2) | `DL/unforgivable_v4.mp4` (34,689,266, 54.1 s) LOOKED | `docs/unforgivable/claims.md` |

No intent.json, question.json or cold read exists for any version.

- **v1 to v2.** Complaint: "make the message or the point way clear ... we are also teaching people here" (quoted in
  `docs/unforgivable/script.md`; CL:131). Fix: the sin is named, with "Why?" and "That's the sin." The whole line of thought.
- **v2 to v3.** Complaint: "what were the men certain of? your script is pretty unclear" (LS:899; CL:132). Where: v2 50.44-51.42.
  Fix: "They were certain Jesus was evil." (v3 from 52.20) and "That's the sin: calling God's work evil."
- **v3 to v4.** Complaint: "does this video make sense and all tie back together ... I need this clearly understood" (CL:133);
  "people are going to comment that it's not c[lear]" (LS:913). Where: v3 38.10 to the end. Fix: "It's not one bad word." (v4 37.82-39.20);
  "Peter lied and cursed. Forgiven."; "Then you haven't." (v4 48.38-49.04).
- The best set for the script score: four versions of one script, each better by the record. Expected order v1 < v2 < v3 < v4.

## 4. Christmas v3 (the strangest step had no WHY) against v4

| Version | Script | Timings | Plan | mp4 | Claims |
|---|---|---|---|---|---|
| v3 | `58c6f83:voiceover/scripts/christmas.txt` (as spoken: `58c6f83:voiceover/scripts/christmas_spoken.txt`; both unchanged since `b821fad`) | `58c6f83:src/data/christmas_words.json` (120 words, ends 50.40) | SHOTS `58c6f83:src/christmas/XmVideo.tsx` (22 names) | `out/christmas_v3_final.mp4` (30,997,867, 50.8 s) LOOKED | `58c6f83:docs/christmas/claims.md` |
| v4 | `voiceover/scripts/christmas.txt`, `voiceover/scripts/christmas_spoken.txt` (= `fdb16a3`) | `src/data/christmas_words.json` (= `fdb16a3`, 129, ends 54.14) | SHOTS `fdb16a3:src/christmas/XmVideo.tsx` (23 names) | `out/christmas_v4_final.mp4` (33,811,585, 54.6 s) LOOKED | `docs/christmas/claims.md` |

- Also there: `out/christmas_final.mp4` (v1, 27,934,956, 47.9 s); copies `DL/christmas_pagan_final.mp4`, `DL/christmas_pagan_v3_final.mp4`,
  `DL/christmas_pagan_v4_final.mp4`. Hook plan `docs/christmas/hook_plan.json`. No intent, question, cold read or probe.
- The record: "add the lines and make it 10/10" (the owner); "the step viewers would find strangest gets its WHY in one spoken line AND an
  example picture" (the log's words, CL:141). The owner did not call v3 unclear himself; Claude named the gap and he said yes.
- Where: v3 30.60-33.36, "And many believed He was conceived on that same day."
- Fix: "Many believed the righteous die on the day their life began. So His life began on that same day." (v4 30.70-37.08) with one new shot,
  Moses, DIED ON HIS BIRTHDAY.
- **The cleanest pair of all: one gap, one fix, everything else the same, and script, timings, plan and mp4 on both sides.** The final v4
  file also has a redrawn arm on the Sun statue (`5c311e5`), which has nothing to do with clarity.

## 5. Goliath, the armour

Three complaints on one beat, two fixes. The published video (v3) had the fault from the start.

| Version | Script | Timings | Plan | mp4 | Question, claims |
|---|---|---|---|---|---|
| A. v3, published. The mail coat appears from nowhere, Saul has no side | `voiceover/scripts/goliath.txt` | `src/data/goliath_words.json` (130 words, ends 49.675) | `docs/goliath/shots_v3.json` (24 shots); SHOTS `src/goliath/v3/GoliathVideoV3.tsx` | `out/goliath/goliath_v3_final.mp4` (34,374,298, 50.1 s) LOOKED. Same beat with the new opening: `out/goliath/goliath_hook2_final.mp4` (44,727,387) LOOKED | `docs/goliath/claims.md`; probe `out/qa/GoliathVideoV3_probe.json` |
| B. re-cut, third pass: tunic kept, labels ISRAEL'S KING, HE'LL FIGHT GOLIATH. The helmet still comes off | same as A | same as A | scenes `58a620f:src/goliath/v3/GoliathHookV4.tsx`, `58a620f:src/goliath/v3/GoliathScenesV3.tsx` | `out/goliath/goliath_hook2_v2_final.mp4` (55,984,299) LOOKED | |
| C. gear pass, the last version with the old words | same as A | same as A | the same two files at `5a8ec0f` | `out/goliath/goliath_hook4_final.mp4` (66,538,646) LOOKED | `docs/goliath/question.json` (re-cut) |
| D. the words changed | `voiceover/scripts/goliath_recut.txt` | `src/data/goliath_recut_words.json` (129, ends 49.675) | the same two files at `e706bd0` | `out/goliath/goliath_hook5_final.mp4` (66,582,869) LOOKED | `docs/goliath/claims_recut.md`, `docs/goliath/question.json` |
| E. final file to upload | same as D | same as D | HEAD, `src/goliath/v3/` | `out/goliath/goliath_hook8_final.mp4` (36,669,520) LOOKED | probe `out/qa/GoliathVideoV4_probe.json` |

- Complaints on A: "why does david not have armor then all of a sudden have armor that he is taking off?" · "is goliath sauls son? i dont get
  the story" (CL:182; LS:1223). On C: "he walks up with no helmet then takes a helmet off after that which doesnt make sense"
  (CL:186; LS:1346).
- Where: 19.19-22.85, "King Saul put his own armor on him. David took it off."
- Fix of the words: "King Saul gave him his own armor. David wouldn't wear it." (D 19.19-22.47).
- **Pairs to use:** picture and labels, A against B; words, C against D (the only planned change); everything, A against E.
- **Trap:** the changed SCRIPT cures the helmet, not "is goliath sauls son?". The new script still never says whose king Saul is; a label does.
  A script score should rise a little on kind 9 and stay low on kind 3.
- No shot table was written for the re-cut. `docs/goliath/v3_notes.md` ("The armor is turned down") describes it in words.
- `out/qa/GoliathV3Old_probe.json` is an older build of the published version, not a separate draft.

## 6. Faith draft 4 (before its fix round) against the final

Words identical: `voiceover/scripts/faith.txt`, `src/data/faith_words.json` (231 words, ends 92.09), `docs/faith/script_human.md`.

| Version | Plan | mp4 | Review and intent files |
|---|---|---|---|
| draft 2 (the owner watched this one) | `fd5a6f4:src/faith/` | `out/faith/faith_v2.mp4` (78,986,199, 92.4 s) LOOKED | note `docs/faith/note_v4.txt`, asks `docs/faith/asks_v4.md` |
| draft 3 | not one clean commit | `out/faith/faith_v3.mp4` (77,170,844) | |
| draft 4 | `7f9c4a0:docs/faith/shots.json` (31 shots); `e25b011:docs/faith/beats.md`; scenes `db95fc8:src/faith/` | `out/faith/faith_v4.mp4` (86,562,913, 92.4 s) LOOKED | `docs/faith/fresh_eyes_v4.md`; frames `out/review/faith_v4/` (53 shot pictures, 10 sheets, `findings/*.json`) |
| draft 10 (fixes in) | `371f12b:src/faith/` | `out/faith/faith_v10.mp4` (83,061,957) | |
| final (= draft 13) | `docs/faith/shots.json` (32 shots, **stale text**); `docs/faith/beats.md` (only times changed, **stale text**); scenes `4625765:src/faith/` | `out/faith/faith_final.mp4` (82,689,360, 92.4 s) LOOKED | probe `out/qa/Faith_probe.json` |

- `docs/faith/fix_round_v4.md` is NOT the fix round after the draft 4 review. It is the round that MADE draft 4 out of the owner's notes on draft 2.
- `docs/faith/question.json` and `docs/faith/claims.md` exist. **No intent.json and no cold read.**

| Complaint on draft 4 | Time | Source | Fix (verdict line) |
|---|---|---|---|
| "The label says 'LUTHER, LOOKING BACK IN 1545' one second after 'LUTHER IN HIDING, 1522'" | 22.9 | `fresh_eyes_v4.md`:11 | :17 the label is gone, a cold night marks the memory |
| "The voice says 'Even the demons believe, and they shudder', but the only one in the picture is the poor hungry man" | 62.2 (words from 61.19) | :21 | :27 three hard-edged dark winged shadows under a shaft of light, he is not in it |
| "The key answer line ... plays over the opposite picture: two living men sharing bread in warm light." | 88.9 ("doesn't breathe" 90.12-90.92) | :31 | :36 the man alone behind his shut door, the lamp goes out |

- **Trap: the after plan is not usable as filed.** In today's `docs/faith/shots.json`, shot 08 still lists the 1545 label, shot 22 still says "Two shapes
  darker than the dark ... behind him", and shot 30 is renamed "the lamp goes out" but its `shows` still says "He swallows, then his chest rises
  with one long breath ... The householder pushes the bread nearer". Take the after text from the verdict lines above.
- Extra pair inside this video: **draft 2 against draft 4**, the owner's own words: "do you think there can be something added or changed from 44
  seconds onward to 50 seconds?" and "the part about the Greek of Paul and the word alone not being there needs to be clearer to
  understand" (36.0-39.5) (`docs/faith/note_v4.txt`). Fix at 0:44: labels A GIFT. NOT EARNED. / MADE FOR GOOD WORKS and the bundle opening into bread. Both mp4s exist.
  The Greek beat was called too full again in draft 4 (`fresh_eyes_v4.md`:47-53), so draft 4 is not the clean side for that one.

## 7. Other pairs

### 7a. Hell v2 against v3 (the hook question had no spoken answer)

| Version | Script | Timings | Plan | mp4 | Claims |
|---|---|---|---|---|---|
| v2 | `a6939a8:voiceover/scripts/hell.txt` | `src/data/hell_words.json` (117 words, ends 47.50) | table `a6939a8:docs/hell/script.md`; SHOTS `6b6a4cb:src/hell/HellVideo.tsx` | GONE | `a6939a8:docs/hell/claims.md` |
| v3 | `voiceover/scripts/hell.txt` (= `4d527ba`) | `4d527ba:src/data/hell_words_v3.json` (128, ends 52.83; the stretched voice) | table `4d527ba:docs/hell/script.md`; SHOTS `fdcdea7:src/hell/HellVideo.tsx` | GONE | `docs/hell/claims.md` |
| v3.4 (final) | same as v3 | `src/data/hell_words_v3.json` (= `e3fd981`, ends 51.79) | `docs/hell/script.md`; SHOTS `b64d049:src/hell/HellVideo.tsx` | `DL/hell_v3_4.mp4` (28,778,212, 52.2 s) | same |

- The owner: "check the pacing, speed of the words ... clarity ... our goal really is making it clear" (LS:946). The gap, in the log's words: "Same Greek
  word." left "does it burn forever?" for the viewer to work out (LS:947-949; CL:136).
- Where: v2 15.00-15.86. Fix: "Whatever 'eternal' means for the life... it means for the punishment." (v3.4 ends 20.02) and two equal timelines.
- A clean one-line script pair. No intent, question or cold read.

### 7b. Nicholas, script v1 to v13 (stranger reads on both sides)

- Scripts: `out/qa/nicholas_cold_prompt.txt` (v1), `..._v2.txt` to `..._v7.txt`, `..._v8a.txt`, `..._v8b.txt`, `..._v9.txt`, `..._v10.txt`, `..._v11a.txt`, `..._v11b.txt`,
  `..._v12.txt`, `..._v13.txt`. Each holds the full narration, a line at a time with estimated times, inside the reader's prompt.
  `out/` is not in git: **copy these before any clean-up**. Final text: `voiceover/scripts/nicholas.txt` (= v11a).
- Reads: `docs/nicholas/cold_read_1.json` to `cold_read_30.json`; the `_note` in each names the version (1-2 = v1, 3-4 = v2, 5-6 = v3, 7-8 = v4,
  9-10 = v5, 11-12 = v6, 13-14 = v7, 15-16 = v8a, 17-18 = v8b, 19-20 = v9, 21-22 = v10, 23-24 = v11a, 25-26 = v11b, 27-28 = v12, 29-30 = v11a again).
  v13: `docs/nicholas/rejected_v13_read_31.json` to `_34.json`.
- Answer keys: `docs/nicholas/intent_v1_old.json` to `intent_v10_old.json`, `intent_v13_old.json`, final `docs/nicholas/intent.json`.
- Timings of the recording: `src/data/nicholas_words.json` (118 words). No recording, plan or mp4 of v1 to v10.
- The complaint on v1: both readers lost the hook answer ("I could not tell", `cold_read_1.json`). Places they were lost: v1 5 and 3, v11a 2, 2, 2 and 2.
- Fix list: LS:1621-1668. Strongest pair: **v1 against v11a**.

### 7c. Cana script v1 against v5 (final)

- Scripts: `voiceover/scripts/cana_v1.txt`, `cana_v2.txt`, `cana_v3.txt`, `cana_v4.txt`, final `cana.txt`. Reads: `docs/cana/cold_read_1.json` (v1),
  `cold_read_5.json` (final); reads 2 to 4 are GONE. Prompts `out/qa/cana_cold_prompt.txt` to `cana_cold_prompt5.txt`.
  `docs/cana/intent.json`, `question.json`, `claims.md` exist (final only).
- The change: "on purpose." became "John calls it a sign: it points to something ... With Jesus, that day had come. That's why He made far too much wine".
- **Weak evidence:** both filed reads were lost in 3 places. Use it as a mild pair only. Nobody but the maker called v1 unclear.

### 7d. Cana video draft v4 against v5 (picture only)

- Words the same (`voiceover/scripts/cana.txt`, `src/data/cana_words.json`, 122 words). Before: `2ce2c94:src/cana/` and `docs/cana/shots.json` (18 shots, never updated);
  mp4 of v4 GONE. After: `74eeb9b:src/cana/`, `out/cana/cana_v5.mp4` (37,613,150, 48.7 s), probe `out/qa/CanaVideo_probe.json`.
- Faults named by the maker (CL:179; LS:1116-1119): six jars "one white lump" (8.96-10.46); a crowd's heads on "Why so much?" (28.60);
  hills only tinted on "flow with wine" (37.52-38.74). No SHOTS names in this code.

### 7e. Sin draft 2 against draft 4 against the final (= draft 5)

- Words the same: `voiceover/scripts/sin.txt`, `src/data/sin_words.json` (255 words, ends 99.70), `docs/sin/script_human.md`.
- mp4s, all 100.0 s: `out/sin_v2.mp4` (108,637,754), `out/sin_v4.mp4` (119,743,393), `out/sin_v5.mp4` (123,467,590), `out/sin_final.mp4` (122,700,222).
  LOOKED at 75-81 s in v2, v4 and the final.
- Scenes: draft 2 `61b2260:src/sin/`, draft 4 `bddbcfb:src/sin/`, final `c5e3aa0:src/sin/`. Plan `docs/sin/shots.json` (41 shots), `animatic.json`, `beats.md`:
  one version only, from before the build, so no plan pair.
- `docs/sin/intent.json`, `question.json`, `claims.md`, `cold_read_1.json` to `_3.json` exist. Probe `out/qa/Sin_probe.json` (final only).
- Reviews: `docs/sin/fresh_eyes_v2.md`, `docs/sin/fresh_eyes_v4.md`; frames `out/review/sin_v2/`, `out/review/sin_v4/` (57 shot pictures, 10 sheets each).
- Complaints with a time: "a phone viewer reads 'SIN GOD' at 76.7 s" (`fresh_eyes_v2.md`:103), found again as "the dark shadow man is labelled GOD"
  (`fresh_eyes_v4.md`:37), fixed in the final as one line, NOT A THING / GOD CREATED · "Adam never turns his back" at 79.5
  (`fresh_eyes_v2.md`:167) · "a viewer reads 'sight gone' over a clear, lit eye" at 69.6 (v2:59) · the question missing from the captions at 6.3 (v2:32).
- **The best picture set after Faith:** three drafts, one fault that survived the first fix. Expected v2 < v4 < final.

### 7f. Weaker or partly lost

- **War, first script against the recorded one.** Complaint: "even reading your prompt I'm not really getting it" (LS:481; CL:98). Recorded script
  `voiceover/scripts/war.txt` (153 words), timings `src/data/war_words.json`, `DL/war_v2.mp4` (29,517,211, 53.7 s), SHOTS `84877e3:src/war/WarVideo.tsx` (18).
  The first script is probably `voiceover/scripts/christian_war.txt` (not in git, file time 2026-12-08 00:44, about an hour before the recorded script was committed; several voices, never says why Jesus stopped
  Peter). **No file says it is the one he read**, so confirm it before use. Careful with names: LS "War v1" is that script; the commit "War video v1" (`3614de2`)
  already has the clear one.
- **Santa v1 against v2.** Words the same (`voiceover/scripts/santa.txt`, `src/data/santa_words.json`, 120 words). `out/santa_v1_final.mp4` (28,433,483) and
  `out/santa_v2_final.mp4` (30,374,069), 49.6 s each, LOOKED. SHOTS `42aee19:src/santa/SantaVideo.tsx` and `b57d543:src/santa/SantaVideo.tsx` (17 each). Clarity points, both small:
  the gold should fly in, not "hit the window and vanish" (about 25 s); the window seen from outside should be night (LS:1021).
- **Nicholas drafts.** v1, v3 and v4 mp4s GONE (the review folders `out/review/nicholas_v1`, `_v4` hold text only). `out/nicholas_v2_final.mp4` (29,852,282) against
  `out/nicholas/nicholas_v5_final.mp4` (28,723,693), 45.9 s each, LOOKED at 5-9 s: at 0:06 he stands in front of the sill in v2 and behind it in v5
  (`docs/nicholas/asks_v5.md`:14). The "very unclear" note at 0:26 was about v1.
- **Daniel (daniel80) script v1 to final.** `voiceover/scripts/daniel80_v1.txt` to `daniel80_v5.txt`, final `daniel80.txt`, `docs/daniel80/cold_read_1.json` to `_6.json`, `intent.json`. The
  reader of read 5 took the answer backwards ("the pictures that show him as an old man"); read 6 got it right. Pairing of read number and script version is not written in the files.
- **Bury v1 against v2 script.** `voiceover/scripts/bury.txt`, `bury_v2.txt`, `docs/bury/cold_read_1.json` to `_3.json`, `intent.json`. No recorded complaint found; not a proven pair.

---

## 8. Videos with real audience numbers (the uploaded version)

| Video, version | Stayed to watch | Average viewed | Sheet | Script | Timings | Plan | mp4 | Claims, hook plan |
|---|---|---|---|---|---|---|---|---|
| Joseph v2 | 70.3 % | 87.5 % | `docs/joseph/retention_sheet.md` | `voiceover/scripts/joseph.txt` | `src/data/joseph_words.json` (109 words, ends 41.18) | table `docs/joseph/script.md`; SHOTS `efeb493:src/joseph/JosephVideo.tsx` (20) | `out/joseph_v2.mp4` (23,948,359, 41.6 s) = `DL/joseph_v2.mp4` | `docs/joseph/claims.md`, `docs/joseph/hook_plan.json` (that plan may be the later v3 opening) |
| War | 64.5 % | not known | none; `docs/war/stats.json` | `voiceover/scripts/war.txt` | `src/data/war_words.json` (153, 53.24) | SHOTS `84877e3:src/war/WarVideo.tsx` (18); `docs/war/ENGAGE.md` | `DL/war_v2.mp4` (which version is live is not written) | none |
| Canon v3 | 64.0 % | 72.0 % | `docs/canon/retention_sheet.md` | `voiceover/scripts/canon.txt` | `src/data/canon_words.json` (127, 49.80) | SHOTS `9974c09:src/canon/CanonVideo.tsx` (20) | `DL/canon_v3 vid friday night.mp4` (33,153,388, 50.3 s; the "saturday" file is the same bytes) | none |
| Prayer v3 | 63.3 % | 81.0 % | `docs/prayer/retention_sheet.md` | `voiceover/scripts/prayer.txt` | `src/data/prayer_words.json` (136, 51.60) | SHOTS `16ff869:src/prayer/PrayerVideo.tsx` (18); `docs/prayer/ENGAGE.md` | `DL/prayer_v3.mp4` (26,985,946, 52.0 s) | none |
| Goliath v3 | about 60 % | about 105 % | none; `docs/goliath/stats.json` (rounded, given in words) | `voiceover/scripts/goliath.txt` | `src/data/goliath_words.json` (130, 49.68) | `docs/goliath/shots_v3.json` (24) | `out/goliath/goliath_v3_final.mp4` | `docs/goliath/claims.md`, `docs/goliath/hook_plan_v3.json` |
| Forgive v10 | 59.1 % | 77.0 % | `docs/forgive/retention_sheet.md` | `voiceover/scripts/forgive_marcus.txt` | `src/data/forgive_words.json` (135, 48.98) | SHOTS `9858c0a:src/forgive/ForgiveVideo.tsx` | `DL/forgive_v10.mp4` | `docs/forgive/claims.md`, `docs/forgive/hook_plan_v10.json` |
| Forgive v7 | 50 % | about 36 of 48 s (LS:852) | none; the notes in `docs/forgive/stats.json` | same words | `77ef65b:src/data/forgive_words.json` (48.14) | SHOTS `77ef65b:src/forgive/ForgiveVideo.tsx` | `DL/forgive_v7.mp4` | `docs/forgive/hook_plan_v7.json` |

- Curves: `docs/canon/retention_curve_2026-12-09.csv`, `docs/prayer/retention_curve_2026-12-09.csv`, `docs/joseph/retention_curve_2026-12-14.csv`, `docs/forgive/retention_curve_2026-12-14.csv`.
- The `stats.json` of canon, prayer, joseph and forgive also holds a hand-written `shots` list (time, picture in plain words, text on screen; 19 or 20 rows each).
  **That is the best ready-made plan input for these four**, better than the SHOTS names.
- None of these videos has intent.json or a cold read. Only Goliath has a question.json, and it belongs to the re-cut.
- These numbers say how many STAYED, not what was clear. Seven rows are too few to test a clarity score against.

---

## 9. Summary

"Yes" = usable input exists on both sides. "Same" = both sides exist but are identical, so the score must be equal (a useful check, not a test).

| Pair (unclear / fixed) | SCRIPT both sides | PLAN both sides | DRAFT (mp4) both sides | What is missing |
|---|---|---|---|---|
| 1 Fig tree v3 / v4 | **yes** | yes (SHOTS names) | no | v3 mp4; no intent |
| 2 Forgive v6 / v7 | same | yes, by hand (the names hide the bench) | no | v5 and v6 mp4; no intent |
| 3a Unforgivable v1 / v2 | **yes** | yes (tables, SHOTS) | no | v1, v2 mp4; no intent |
| 3b Unforgivable v2 / v3 | **yes** | yes (SHOTS) | no | v2, v3 mp4; no intent |
| 3c Unforgivable v3 / v4 | **yes** | yes (SHOTS) | no | v3 mp4; no intent |
| 4 Christmas v3 / v4 | **yes** | **yes** (SHOTS) | **yes** | no intent, no probe |
| 5a Goliath v3 / re-cut third pass | same | partly (v3 table; the re-cut only in code) | **yes** | a re-cut shot table |
| 5b Goliath hook 4 / hook 5 (words) | **yes** | only from code and notes | **yes** | a re-cut shot table; no intent |
| 6a Faith draft 4 / final | same | no, until the after text is corrected (file is stale) | **yes** | a true after plan; no intent, no cold read |
| 6b Faith draft 2 / draft 4 | same | no | **yes** | plan per draft |
| 7a Hell v2 / v3 | **yes** | yes (tables, SHOTS) | no | v2 mp4; no intent |
| 7b Nicholas script v1 / v11a | **yes**, with intents and reads | no | no | only scripts existed |
| 7c Cana script v1 / final | **yes** (mild) | no | no | reads 2 to 4 |
| 7d Cana draft v4 / v5 | same | no (one shot table, code differs) | no | v4 mp4 |
| 7e Sin draft 2 / 4 / final | same | no (one plan only) | **yes**, three versions | plan per draft |
| 7f War first script / recorded | only if `christian_war.txt` is confirmed | no | no | proof of which script he read |
| 7f Santa v1 / v2 | same | yes (SHOTS) | **yes** (small faults) | no intent |
| 7f Nicholas v2 / v5 | same | no | **yes** (small fault) | v1 mp4 |

What this allows
- **Script score: eight solid pairs** (1, 3a, 3b, 3c, 4, 5b, 7a, 7b) and one mild one (7c). Best first tests: 4 and 7a (one line changed), 3a to 3c (a ladder).
- **Plan score: seven pairs** (1, 2, 3a, 3b, 3c, 4, 7a), plus Santa as a small one. All need the SHOTS names turned into rows; Forgive's before row
  must be written from the code. Faith becomes the eighth, and the most telling, once its three after rows are written from the verdict lines.
- **Draft score: six real pairs** (4, 5a, 5b, 6a, 6b, 7e; sin gives three steps), plus Santa and Nicholas v2 / v5 with small faults.
- **Only Christmas can be scored at all three stages on both sides.** The Goliath words pair comes next: only its plan is weak.
- No older video has an intent.json. If the tool needs one, it must be written once per video and used for BOTH sides, and before looking at any score.

Files at risk (not in git, one copy): everything under `out/`, the `DL/` mp4s, `voiceover/scripts/christian_war.txt`.
