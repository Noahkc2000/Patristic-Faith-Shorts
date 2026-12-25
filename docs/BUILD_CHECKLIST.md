# The build checklist: a video from idea to upload

Christian channel. Written by `python tools/checklist.py --write-md` from the list inside that tool: change the tool, not this page.
For one video: `python tools/checklist.py <video> --comp <Comp>` prints which steps are DONE, which are MISSING and what comes NEXT.
A step marked *(if needed)* applies only when the video has that thing. LOOK = only a person can judge it.

## A. IDEA AND SCRIPT

| # | Step | Load | Run | Leaves behind | Remember |
|---|---|---|---|---|---|
| A1 | Pick the idea | apostolic-shorts (High-Intrigue standards), memory: broad growth ideas | `docs/VIDEO_IDEAS_GROWTH_2026-12.md; /engage <idea>` | `docs/{v}/research.md`; `docs/{v}/script.md` | a famous story anyone gets in one second; a hidden detail; one message |
| A1S | Score the idea before any script *(if needed)* | docs/ideas/SCRIPT_AND_HOOK_CARD.md | `python tools/idea_score.py --one --title ".." --hook ".." --ask ".." --guess ".." --last ".." --frame0 ".." --proof ".."` | `docs/ideas/prediction_ledger.json` | a checklist, NOT a forecast: on our six measured videos it did not rank them as viewers did (-0.43). Use it to find the weak row, never to choose between two close ideas. Goes into the ledger with --idea-score at step A7P |
| A1Q | The instant question: ONE question in the first two seconds | instant-question | `python tools/qa_question.py --template {v}, fill it, then python tools/qa_question.py {v} --add` | `docs/{v}/question.json`; `docs/question_log.md` | 85 or more, no FAIL; the guess is written; no bare yes/no; two stairs; the door and the form differ from the last videos |
| A2 | Research brief and claim ledger | scholar-script (COMMON_TRAPS) | `python tools/qa_claims.py voiceover/scripts/{v}.txt docs/{v}/claims.md --sources` | `docs/{v}/claims.md` | score 100, no FAIL; every B or C claim goes to the owner |
| A3 | Shape of this video (so no two are alike) | variation-engine | `python tools/plan_variation.py --type <t> --suggest --dur <s>, then --check, then --add` | `docs/variation_log.md` | a row in the variation log |
| A3S | The story: ONE beat sheet, four fields a beat | christian-storytelling-master | `python tools/qa_story.py --template {v}, fill it, then python tools/qa_story.py {v}` | `docs/{v}/beats.md`; the story check passes | 85 or more, no FAIL: a want and a stake by 8 s, every beat tied by BUT or THEREFORE, sentences under 12 words, what the voice adds to the picture, a hold and a silence before the reveal, the answer as the last line |
| A4 | Write the script as a shot table | retention-script, CLARITY_PASS | `python tools/qa_script.py voiceover/scripts/{v}.txt --answer "..."` | `voiceover/scripts/{v}.txt`; `docs/{v}/script.md` | 85 or more, no FAIL; the answer is the LAST line; no second question in the last 12 seconds; the narration file is written from the beat sheet (python tools/qa_story.py {v} --vo --out voiceover/scripts/{v}.txt) |
| A4W | A want and a stake; a hands column and a face column *(if needed)* | retention-script (2026-12-21 section), apostolic-shorts (SIX_PROOFS) | `write want: and stake: lines and the two columns in docs/{v}/script.md` | `docs/{v}/*.md`; `docs/{v}/*.md` | who wants what and what is lost if they fail, known by about 8 s; what the main person's hands do in every shot; the five decisions of the people card, part 1 (animation-physics references/PEOPLE_CARD.md) |
| A5 | A stranger hears it once (cold reader) | retention-script (cold reader section) | `python tools/cold_reader.py template|prompt|score` | `docs/{v}/intent.json`; `docs/{v}/cold_read_*.json` | write intent.json FIRST; fix every line where the reader was lost; a new reader each time |
| A6 | The first 7 seconds: plan and score | HOOK_MASTER_SKILL.md, swipe-stopper (PLAYBOOK_0_7S + FIRST_2_DEVICES: the gap, the event, the device) | `python tools/pick_opener.py --type <type> --devices --family <family>  ·  python tools/hook_scorecard.py --script voiceover/scripts/{v}.txt --plan docs/{v}/hook_plan.json` | `docs/{v}/hook_plan.json` | print the [3-SECOND HOOK AUDIT]; 85 or more AND gate G1 PASS (a question on screen, or a gap word heard by 2 s); the plan names its "question" and its "device" (never label-on-a-pose); the 1-second beat is an EVENT, with the subject and what acts on it whole in frame |
| A7 | Five first frames, one pick, one prediction | swipe-stopper (hook lab section) | `python tools/hook_lab.py {v} --log` | `docs/{v}/hook_lab.json`; `docs/{v}/hook_lab.md`; `docs/opener_log.md` | never build the first idea; five candidates from four or more opener families, each with its device; the prediction is logged BEFORE the video is made |
| A7P | Log the prediction and the ONE change | docs/ideas/SCRIPT_AND_HOOK_CARD.md | `python tools/predict_log.py add {v} --lo .. --hi .. --why ".." --change ".." --idea-score .. --hook-score .. --factor question=on` | `docs/ideas/prediction_ledger.json` | before the build, never edited after. The plain guess is 57 to 70 %: a narrower band needs a reason you can name |
| A8 | The four aims, with their evidence, shown to the owner | retention-script | `python tools/script_gate.py {v} --answer "..."` | LOOK | structure, claims, cold reader, pictures; the owner says yes to the script |

## B. PLAN THE PICTURE (no scene code yet)

| # | Step | Load | Run | Leaves behind | Remember |
|---|---|---|---|---|---|
| B1 | Animatic: the whole video as block figures | shot-design (CAMERA_DOCTRINE), creative-visuals, staging-logic | `npx tsx tools/make_animatic.ts docs/{v}/animatic.json --render` | `docs/{v}/animatic.json`; `docs/{v}/animatic_review.md` | no FAIL; keep every version; transitions are planned here |
| B2 | A picture for every line (more than one kind) | creative-visuals, shot-design (VISUAL_STORYTELLING) | `python tools/picture_board.py check docs/{v}/animatic.json` | `docs/{v}/animatic.json` | four rungs or more, three not literal, a proof by 7 s |
| B3 | Camera checks on the plan | shot-design (CAMERA_LANGUAGE_CARD) | `python tools/qa_camera_plan.py --name {v}` | `docs/{v}/shots.json` | continuity, the camera card, eye trace |
| B3C | The first cut on the plan keeps the person we opened on | swipe-stopper | `python tools/qa_firstcut.py docs/{v}/shots.json --json docs/{v}/firstcut_plan.json   (before shots.json exists: python tools/qa_firstcut.py docs/{v}/animatic.json)` | `docs/{v}/firstcut_plan.json` | FAIL = shot 2 leaves the frame-0 person: change shot 2. NOT JUDGED = the cut goes to an insert or to nobody: say who it is (--same goliath=coat) or judge by eye. "The two sizes could not be compared" beside a PASS means the named person was never measured in the frame: look at shot 2. It does not judge a LATE cut: the hook score row M6 does |
| B3E | Era card: which time and place this is | object-truth (section 0), scene-detail (references/WORLD_CARD.md) | `python tools/era_card.py find "<story or year>"; python tools/era_card.py show <id>; python tools/era_card.py traps <id>` | `docs/{v}/*.md` | write `ERA: <id>` and the traps that matter in docs/{v}/cards.md; a story before Abraham has no card: write `ERA: none` and why |
| B3R | Reference board: real things beside our drawing *(if needed)* | object-truth (section 0) | `python tools/ref_board.py "<thing>" --era <id>` | `docs/{v}/*.md`; LOOK | for every object on screen a second or more; write `BOARD: <thing>, out/refs/<slug>, looked at` in docs/{v}/cards.md; six of seven proof boards had a wrong picture, so a board is never used unseen |
| B4 | Era card, casting cards, object cards | object-truth (CASTING_PROTOCOL, BIBLE_SCENE_ACCURACY_CHECKLIST), src/lore | `npx tsx tools/qa_cast.ts; npx tsx tools/qa_props.ts --card <id>; npx tsx tools/qa_sets.ts --card <id>` | `docs/{v}/*.md` | every person on screen, also the vague ones; every focal object |
| B5 | Colour script (3 to 5 acts) | painted-light, pro-look | `npx tsx tools/qa_light.ts --script; save docs/{v}/colour_script.json` | `docs/{v}/colour_script.json` | no family over 60 %; a grade alone is refused |
| B6 | ONE hero moment and ONE spectacle, planned now | animation-physics, pro-vfx (section 3b) | `npx tsx tools/qa_poses.ts --hero; npx tsx tools/qa_spectacle.ts` | `docs/{v}/*.md`; `docs/{v}/*.md` | they need 2.5 to 5 s each: found at script time, not at build time |

## C. VOICE

| # | Step | Load | Run | Leaves behind | Remember |
|---|---|---|---|---|---|
| C1 | Performance sheet for the read | viral-polish (VOICE_EDITING) | `python tools/voice_sheet.py voiceover/scripts/{v}.txt --name {v}` | `docs/{v}/performance_sheet.md` | give it to the owner WITH the plain script; ask for three takes |
| C2 | The owner records (ElevenLabs, Marcus, v4) | - | `the owner sends the audio` | `public/audio/{v}*.mp3` or `voiceover/output/{v}*.mp3` or `voiceover/output/{v}*.wav` or `public/{v}/voice.mp3` | only the owner can do this |
| C3 | Word timings from what was heard | - | `python tools/stt.py <take>.mp3 voiceover/output/{v}_<take>_words.json` | `src/data/{v}_words.json` or `voiceover/output/{v}*_words.json`; `public/audio/{v}*.mp3` or `voiceover/output/{v}*.mp3` or `voiceover/output/{v}*.wav` or `public/{v}/voice.mp3` | every cut and gesture is keyed to these (timings without a recording are only an estimate) |
| C4 | Choose the takes line by line *(if needed)* | viral-polish (VOICE_EDITING) | `python tools/take_picker.py docs/{v}/performance_sheet.json --takes ... --audio ...` | `docs/{v}/takes.md` | needed when there is more than one take; listen to the LISTEN FIRST lines |
| C5 | Pauses, pace, lip sync | viral-polish | `python tools/voice_edit_clean.py ...; python tools/qa_pacing.py ...; bash tools/lipsync.sh ...` | `src/data/{v}_words.json`; `src/data/{v}_mouth.json` | cuts only inside silence; never a time-stretch |
| C6 | Animatic again with the real voice | shot-design | `npx tsx tools/make_animatic.ts docs/{v}/animatic.json --render` | LOOK | real timings change which shots are too long |

## D. BUILD

| # | Step | Load | Run | Leaves behind | Remember |
|---|---|---|---|---|---|
| D0 | THE OPENING FIRST: build seconds 0 to 2.5, three versions of the event, judge by eye | swipe-stopper (OPENING_GATE) FIRST, HOOK_MASTER_SKILL.md | `render 0 to 2.5 s; python tools/qa_opening.py <clip.mp4> --name {v} --template, look at the strip, fill docs/{v}/hook_verdict.json; python tools/qa_opening.py <clip.mp4> --name {v}` | `docs/{v}/hook_verdict.json`; `docs/{v}/hook_verdict.json` | priority one (owner 2026-12-21): only VERY ENGAGING passes, GOOD is redone; nothing else is built first; never delivered below the bar |
| D1 | People through the ONE switch | channel-vision FIRST, body-language, face-acting, animation-physics | `src/engine/Lampstand.tsx: LampstandStyle + LampRig + lampLook` | `src/{v}/**/*.tsx` | code_check warns when a new video folder skips the switch |
| D2 | Cast, places, objects, land and light from the kits *(if needed)* | object-truth, scene-detail, living-world, painted-light | `castPerson / heroSet / KitProp / LandscapeShot / lightPlan / planCrowd` | `src/{v}/**/*.ts*` | start from the shelf, never from an empty file |
| D2L | ONE light plan per shot, every figure inside <Lit> | painted-light, pro-look | `lightPlan / lightPlan3 / lampPlans3 -> <Lit plan at> (src/engine/light); npx tsx tools/qa_light.ts` | `src/{v}/**/*.tsx` | approved by the owner 2026-12-20; never also pass light / rim / formLight by hand |
| D3 | Walks, hands, touch, physics, animals from the planners *(if needed)* | animation-physics (04, 09), tool-handling, motion-lab | `planRoute / TwoHands plans / TouchScene / bakeAt / planQuad` | `src/{v}/**/*.ts*` | nothing slides, nothing is placed by eye |
| D4 | Camera from the one standard *(if needed)* | shot-design | `src/engine/camera/CameraStd.ts` | `src/{v}/**/*.ts*` | every move says why |
| D5 | Words on screen from the kit | creative-visuals | `src/engine/words/WordsKit.tsx (VerseCard, KeyWord, LampCaptions)` | `src/{v}/**/*.tsx` | sizes are never chosen by eye; place words, faces and key props by .claude/skills/phone-screen/PHONE_CARD.md |
| D6 | Sound planned from the scene | sound-design, viral-polish, channel-growth | `planSound + src/engine/sound/Foley.ts; python tools/make_score.py --prompt-file docs/{v}/score_prompt.txt` | `src/{v}/**/*.ts*`; `docs/{v}/score_prompt.txt` | no thuds; the voice alone under the hook sentence; its own score |
| D7 | After each scene: look at full-size stills | frame-critic, object-truth, staging-logic | `npx remotion still {c} out/x.png --frame=N --gl=angle` | LOOK | fix what a rule already covers without asking |

## E. CHECK AND FINISH

| # | Step | Load | Run | Leaves behind | Remember |
|---|---|---|---|---|---|
| E1 | Draft render with the checks riding along | frame-critic | `bash tools/render_qa.sh {c} out/{v}_v1.mp4` | `out/{v}*.mp4` | never two renders at once |
| E2 | The audit of the solved rig | frame-critic (RIG_AUDIT) | `GL=angle node tools/probe_scene.mjs {c} --every 3; node tools/qa_rig.mjs out/qa/{c}_probe.json --evidence 8` | `out/qa/{c}_probe.json` | look at every evidence picture; with walkers also qa_walk (probe --every 1 over the walk), with touch qa_contact, always qa_fingers |
| E2P | The people card, head to feet | animation-physics (PEOPLE_CARD), real-hands | `python tools/qa_acting.py out/qa/{c}_probe.json; then part 3 of .claude/skills/animation-physics/references/PEOPLE_CARD.md on a full-size crop of every person at every change of pose` | LOOK | every WARN of qa_rig (BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW) and qa_acting (A1, A2, A3, A5, A6) is LOOKED AT as a picture, then fixed or answered in one line; some are false alarms; read the NOTES under the counts too; from behind, mirror only a hand that reaches or holds, never one that hangs |
| E3 | All checks in one | frame-critic | `python tools/qa_all.py out/{v}_v1.mp4 --comp {c} --scenes src/{v}/<Scenes>.tsx` | `out/qa/{v}*_*.txt` | fix every FAIL and every real WARN; re-render only the changed frames |
| E3C | The first cut keeps the person we opened on | swipe-stopper | `python tools/qa_firstcut.py out/qa/{c}_probe.json --words src/data/{v}_words.json --plan docs/{v}/shots.json` | LOOK | FAIL = the cut leaves the frame-0 person: fix it. NOT MEASURED (a 2D opening, or no cut in the probe) is not a pass: judge the cut by eye. One person = one stage name in every shot |
| E3P | The phone check: what an iPhone covers, cuts or makes too small | phone-screen | `python tools/qa_phone.py out/{v}_v1.mp4 --probe out/qa/{c}_probe.json --name {v}; python tools/phone_view.py out/{v}_v1.mp4 --sheet; python tools/phone_view.py out/{v}_v1.mp4 --mock --at 1.2` | `docs/{v}/phone_check.md`; LOOK | look at out/phone/<draft>/qa_phone_crops.jpg, sheet.jpg and the mock; NOT RUN is not a pass; the shapes are set from two published measurements of the app on a 6.3 inch iPhone (October 2026), other sizes are worked out; a video finished before 2026-12-24 is not rebuilt for this |
| E3S | The six proofs in one block | apostolic-shorts (SIX_PROOFS) | `python tools/qa_six.py out/{v}_v1.mp4 --name {v} --comp {c}` | LOOK | opening an event, hands have a job, not a school photo, colour changes, few words, people belong; paste the block in the delivery message and say which were not met and why |
| E4 | The owner's eye | frame-critic (OWNER_EYE_CHECKLIST), channel-vision (immersion pass) | `a 1-fps sheet of the WHOLE video and full-size frames of every weak second` | LOOK | every correction the owner has ever given |
| E4F | Fresh eyes: five blind reviewers, every finding closed | fresh-eyes | `python tools/review_pack.py build out/{v}_v1.mp4 --name {v} --tag v1 --probe out/qa/{c}_probe.json; five reviewers in one message; merge; verdicts; check` | the review gate passes | the reviewers see only the pack; look at the picture before every verdict; on Nicholas they found 12 of the 15 faults the owner had to name himself |
| E5 | Master and the final gate | viral-polish, sound-design | `sound_premix.py --stems, sound_mix_master.py; python tools/qa_all.py final.mp4 --final --comp {c}` | `out/{v}*final*.mp4`; `out/{v}_stem_vo.wav` | -14 LUFS, true peak -1 or lower; the phone speaker row runs when the stems exist |
| E6 | After a change to a shared rig file *(if needed)* | frame-critic | `GL=angle node tools/qa_golden.mjs` | LOOK | must print PASS: finished videos never change |
| E7 | The owner sends notes: one numbered sheet, every ask closed with proof *(if needed)* | owner-brief FIRST | `python tools/asks.py new {v} --note <file> --final <the mp4 he watched>; fill it; python tools/asks.py check {v} --version <vN>; python tools/asks.py say {v} --version <vN>` | every ask closed with proof | only when he has sent notes: look at each strip, measure before choosing a cause, look for the same fault elsewhere, do not do more than he asked |

## F. PACKAGE AND UPLOAD

| # | Step | Load | Run | Leaves behind | Remember |
|---|---|---|---|---|---|
| F1 | Thumbnail: up to six moments from the finished video, the best one chosen by eye | thumbnail-lab, apostolic-shorts (THUMBNAILS) | `python tools/thumb_lab.py <final.mp4> --name {v} --probe out/qa/{c}_probe.json` | `docs/{v}/thumb_lab.md`; LOOK | look at out/thumb/{v}/contact.jpg and grid.png; the rank does not choose; fewer than six is normal; the words come from the plan (hook lab, youtube.md) or there are none, 3 at most; not a twin of a thumbnail already on the channel; write the pick into docs/{v}/youtube.md |
| F1D | Draw the pick from the brief and check it | thumbnail-lab, apostolic-shorts (THUMBNAILS), channel-growth | `src/components/ThumbKit.tsx with the frameExact and ThumbText lines of docs/{v}/thumb_lab.md; one still with --scale=2 --gl=angle; python tools/thumb_lab.py --check docs/{v}/{v}_thumbnail.png --name {v}; python tools/thumb_lab.py --fresh {v}` | `src/{v}/*Thumb*.tsx`; `docs/{v}/{v}_thumbnail*.png`; `docs/{v}/thumb_check.json`; LOOK | check again after every redraw (--fresh must exit 0); never a blown-up frame; no Orthodox cross (the check fails an upright one, it misses a leaning or shaded one: look); arms and props at full size; a PASS is not the end |
| F2 | Title, description, pinned comment, captions file | channel-growth (PACKAGING_CHECKLIST), scholar-script (sources) | `python tools/make_srt.py ...; python tools/qa_package.py docs/{v}/youtube.md` | `docs/{v}/youtube.md` | 1 to 2 sentences, one sources line, 3 hashtags; full sources in the pinned comment |
| F2U | The file to upload, with the right colour labels | phone-screen (references/PIPELINE.md) | `python tools/phone_view.py <final.mp4> --upload` | `out/{v}/*_upload.mp4` or `out/{v}*_upload.mp4` | it must print RESULT  upload file: PASS; upload the _upload.mp4, never the master; make it again after every new final |
| F3 | Upload checklist and the disclosure boxes | variation-engine (YOUTUBE_RULES) | `the PRE-UPLOAD CHECKLIST; tick "altered or synthetic" for the AI score` | LOOK | only the owner uploads |
| F4 | Logs and lessons | apostolic-shorts (LESSONS.md) | `docs/opener_log.md, docs/engagement_log.md, docs/variation_log.md; a "Caught and fixed" list for the owner` | `docs/opener_log.md`; `docs/engagement_log.md` | qa_all --final checks the log rows |

## G. AFTER THE UPLOAD

| # | Step | Load | Run | Leaves behind | Remember |
|---|---|---|---|---|---|
| G1 | The owner sends the numbers | - | `python tools/yt_stats.py manual {v} --stayed .. --avg-viewed .. --curve ..` | `docs/{v}/stats.json` | stayed to watch, average viewed, the curve |
| G1P | Score the prediction | - | `python tools/predict_log.py result {v} --stayed .. --avg-viewed .. --shown .. then python tools/predict_log.py page` | `docs/ideas/prediction_ledger.json` | write down "Shown in feed" too: without it nobody can tell luck from a change |
| G2 | The curve beside what was said and shown | retention-script (after every upload) | `python tools/retention_sheet.py {v} (+ --strip)` | `docs/{v}/retention_sheet.md` | write `shots` by eye from the strip; ONE change for the next video; a rule only after three videos agree |

## Three rules for the whole list

1. No scene code before stage B is done. The animatic costs a minute; a wrong shot costs an hour.
2. The owner is asked only for: a yes to the script, the recording, a pick between look options, and the upload. Everything a rule already covers is fixed without asking.
3. A step that is skipped is said out loud in the delivery note, with the reason.
