"""THE ONE BUILD CHECKLIST — a Christian-channel video from idea to upload (Ultra T33, 2026-12-20).

    python tools/checklist.py <video> [--comp <Comp>] [--upto script|plan|voice|build|qa|package|after] [--strict]
    python tools/checklist.py --write-md            # rebuild docs/BUILD_CHECKLIST.md from the list below

Every step names the SKILL to load, the TOOL or command to run, and the EVIDENCE it leaves on disk. The tool looks for the
evidence and prints DONE / MISSING / LOOK (a step only a person can judge) for the video, then the NEXT step.
The list lives in ONE place (STEPS below); the page docs/BUILD_CHECKLIST.md is written from it, so they cannot disagree.
--strict exits 1 when a required step before --upto is missing (use it before starting the next stage).
`{v}` = the video's short name (its folder in docs/ and src/, its script in voiceover/scripts/). `{c}` = the composition id.
"""
import argparse, glob, json, os, re, subprocess, sys

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
STAGES = [('script', 'A. IDEA AND SCRIPT'), ('plan', 'B. PLAN THE PICTURE (no scene code yet)'), ('voice', 'C. VOICE'), ('build', 'D. BUILD'),
          ('qa', 'E. CHECK AND FINISH'), ('package', 'F. PACKAGE AND UPLOAD'), ('after', 'G. AFTER THE UPLOAD')]

# evidence kinds:  file:<glob>   grep:<glob>::<regex>   row:<file>::<regex with {v}>   look (a person judges)   any:[...]
#                  story:<video> (the beat sheet PASSES tools/qa_story.py: a file alone is not enough)
#                  pick:<video>  (the beat sheet's PIC lines PASS tools/picture_pick.py check, and every beat has one)
#                  camplan:<video> (docs/<video>/camera_plan.json PASSES tools/camera_pick.py check: a file alone is not enough)
#                  clarity:<stage>:<video> (the clarity score of that stage PASSED: docs/<video>/clarity/result_<stage>.json, written by
#                  tools/qa_clarity.py; a provisional score, one with no strangers, is not a pass)
# required:        True | False (only if the video has that thing) | 'grep:...' (required only where that is found: a step that is newer than
#                  the finished videos is asked of the new ones and stays "not used" on the old ones)
PEOPLE_2027 = 'grep:src/{v}/**/*.tsx::people="2027"'
NEW_ONLY = ('E2W',)                                    # steps that stay "not used" on a finished video even when a result file lies there
MOUTH_TRACK = 'grep:src/{v}/**/*.tsx::\\bsays='          # the mouth on the sound (stage 3, 2026-12-25): asked where a person speaks with `says=`
PICTURE_BANK = r'grep:docs/{v}/beats.md::(?m)^[\s*\-]*PIC:\s*\S'   # the picture bank (stage 4, 2026-12-25): asked where the beat sheet has `PIC:` lines
HANDS_GATE = 'any:docs/{v}/hands_*.json|docs/{v}/clarity.json'   # the hand gate (2026-12-28): asked of every video made since (it has a clarity sheet) and of any older one that has a hand sheet
CAMERA_PLAN = 'any:docs/{v}/camera_plan.json|docs/{v}/clarity.json'   # the camera plan: asked of EVERY video made since 2026-12-28 (it has a clarity sheet, step A5C) and of any older one that has a plan
STEPS = [
    # ---------------- A
    ('script', 'A1', 'Pick the idea', 'apostolic-shorts (High-Intrigue standards), memory: broad growth ideas', 'docs/VIDEO_IDEAS_GROWTH_2026-12.md; /engage <idea>', ['file:docs/{v}/research.md', 'file:docs/{v}/script.md'], True,
     'a famous story anyone gets in one second; a hidden detail; one message'),
    ('script', 'A1S', 'Score the idea before any script', 'docs/ideas/SCRIPT_AND_HOOK_CARD.md', 'python tools/idea_score.py --one --title ".." --hook ".." --ask ".." --guess ".." --last ".." --frame0 ".." --proof ".."', [r'grep:docs/ideas/prediction_ledger.json::(?s)"folder": "{v}"(?:(?!"id": ").)*?"idea_score": \d'], False,
     'a checklist, NOT a forecast: on our six measured videos it did not rank them as viewers did (-0.43). Use it to find the weak row, never to choose between two close ideas. Goes into the ledger with --idea-score at step A7P'),
    ('script', 'A1Q', 'The instant question: ONE question in the first two seconds', 'instant-question', 'python tools/qa_question.py --template {v}, fill it, then python tools/qa_question.py {v} --add', ['file:docs/{v}/question.json', 'row:docs/question_log.md::{v}'], True,
     '85 or more, no FAIL; the guess is written; no bare yes/no; two stairs; the door and the form differ from the last videos'),
    ('script', 'A2', 'Research brief and claim ledger', 'scholar-script (COMMON_TRAPS)', 'python tools/qa_claims.py voiceover/scripts/{v}.txt docs/{v}/claims.md --sources', ['file:docs/{v}/claims.md'], True,
     'score 100, no FAIL; every B or C claim goes to the owner'),
    ('script', 'A3', 'Shape of this video (so no two are alike)', 'variation-engine', 'python tools/plan_variation.py --type <t> --suggest --dur <s>, then --check, then --add', ['row:docs/variation_log.md::{v}'], True,
     'a row in the variation log'),
    ('script', 'A3S', 'The story: ONE beat sheet, four fields a beat', 'christian-storytelling-master', 'python tools/qa_story.py --template {v}, fill it, then python tools/qa_story.py {v}', ['file:docs/{v}/beats.md', 'story:{v}'], True,
     '85 or more, no FAIL: a want and a stake by 8 s, every beat tied by BUT or THEREFORE, sentences under 12 words, what the voice adds to the picture, a hold and a silence before the reveal, the answer as the last line'),
    ('script', 'A4', 'Write the script as a shot table', 'retention-script, CLARITY_PASS', 'python tools/qa_script.py voiceover/scripts/{v}.txt --answer "..."', ['file:voiceover/scripts/{v}.txt', 'file:docs/{v}/script.md'], True,
     '85 or more, no FAIL; the answer is the LAST line; no second question in the last 12 seconds; the narration file is written from the beat sheet (python tools/qa_story.py {v} --vo --out voiceover/scripts/{v}.txt)'),
    ('script', 'A4W', 'A want and a stake; a hands column and a face column', 'retention-script (2026-12-21 section), apostolic-shorts (SIX_PROOFS)', 'write want: and stake: lines and the two columns in docs/{v}/script.md',
     ['grep:docs/{v}/*.md::(?i)\\bwant\\b.*:', 'grep:docs/{v}/*.md::(?i)\\bstake'], False, 'who wants what and what is lost if they fail, known by about 8 s; what the main person\'s hands do in every shot; the five decisions of the people card, part 1 (animation-physics references/PEOPLE_CARD.md)'),
    ('script', 'A5', 'A stranger hears it once (cold reader)', 'retention-script (cold reader section)', 'python tools/cold_reader.py template|prompt|score', ['any:docs/{v}/intent.json|docs/{v}/clarity.json', 'any:docs/{v}/cold_read_*.json|docs/{v}/clarity/answers_script_*.json'], True,
     'write intent.json FIRST; fix every line where the reader was lost; a new reader each time. Since 2026-12-28 the three listening strangers of step A5C are the cold read for a new video: this step is met by either'),
    ('script', 'A5C', 'Clarity on the SCRIPT: the score out of 100, with three strangers who only hear it (2026-12-28)', 'clarity-master',
     'python tools/qa_clarity.py template {v}, fill docs/{v}/clarity.json; python tools/qa_clarity.py script {v}; fix the map; python tools/qa_clarity.py pack script {v}; three fresh readers; then script {v} --log',
     ['file:docs/{v}/clarity.json', 'clarity:script:{v}'], True,
     '85 or more and no hard gate, BEFORE the voice is recorded. Write the meaning sheet before any stranger reads. A score with no strangers is provisional, never a pass. After a fix: new strangers, and the quality guard still passes. Never skipped on the fast path'),
    ('script', 'A6', 'The first 7 seconds: plan and score', 'HOOK_MASTER_SKILL.md, swipe-stopper (PLAYBOOK_0_7S + FIRST_2_DEVICES: the gap, the event, the device)', 'python tools/pick_opener.py --type <type> --devices --family <family>  ·  python tools/hook_scorecard.py --script voiceover/scripts/{v}.txt --plan docs/{v}/hook_plan.json', ['file:docs/{v}/hook_plan.json'], True,
     'print the [3-SECOND HOOK AUDIT]; 85 or more AND gate G1 PASS (a question on screen, or a gap word heard by 2 s); the plan names its "question" and its "device" (never label-on-a-pose); the 1-second beat is an EVENT, with the subject and what acts on it whole in frame'),
    ('script', 'A7', 'Five first frames, one pick, one prediction', 'swipe-stopper (hook lab section)', 'python tools/hook_lab.py {v} --log', ['file:docs/{v}/hook_lab.json', 'file:docs/{v}/hook_lab.md', 'row:docs/opener_log.md::{v}'], True,
     'never build the first idea; five candidates from four or more opener families, each with its device; the prediction is logged BEFORE the video is made'),
    ('script', 'A7P', 'Log the prediction and the ONE change', 'docs/ideas/SCRIPT_AND_HOOK_CARD.md', 'python tools/predict_log.py add {v} --lo .. --hi .. --why ".." --change ".." --idea-score .. --hook-score .. --factor question=on', [r'grep:docs/ideas/prediction_ledger.json::"folder": "{v}"'], True,
     'before the build, never edited after. The plain guess is 57 to 70 %: a narrower band needs a reason you can name'),
    ('script', 'A8', 'The four aims, with their evidence, shown to the owner', 'retention-script', 'python tools/script_gate.py {v} --answer "..."', ['look'], True,
     'structure, claims, cold reader, pictures; the owner says yes to the script'),
    # ---------------- B
    ('plan', 'B1', 'Animatic: the whole video as block figures', 'shot-design (CAMERA_DOCTRINE), creative-visuals, staging-logic', 'npx tsx tools/make_animatic.ts docs/{v}/animatic.json --render', ['file:docs/{v}/animatic.json', 'file:docs/{v}/animatic_review.md'], True,
     'no FAIL; keep every version; transitions are planned here'),
    ('plan', 'B2', 'A picture for every line (more than one kind)', 'creative-visuals, shot-design (VISUAL_STORYTELLING)', 'python tools/picture_board.py check docs/{v}/animatic.json', ['file:docs/{v}/animatic.json'], True,
     'four rungs or more, three not literal, a proof by 7 s'),
    ('plan', 'B2C', 'Clarity on the PLAN: every line beside its picture (2026-12-28)', 'clarity-master (DEPICTION, WORDS_AND_PICTURES)',
     'fill docs/{v}/clarity_plan.json (says / shows / labels / people / place / when / device); python tools/qa_clarity.py plan {v}; python tools/qa_clarity.py pack plan {v}; three fresh readers; then plan {v} --log',
     ['file:docs/{v}/clarity_plan.json', 'clarity:plan:{v}'], True,
     '85 or more and no hard gate, BEFORE any scene code. Four in ten of our recorded clarity misses were picture faults, and nothing checked the plan. The answer line and the turn: their picture shows that sentence. Never skipped on the fast path'),
    ('plan', 'B2P', 'Picture options from the bank, one choice written in every beat', 'creative-visuals (the picture bank), christian-storytelling-master, shot-design', 'python tools/picture_pick.py for "<the line>" --video {v}; write PIC: <id> (or PIC: literal) in the beat; python tools/picture_pick.py check docs/{v}/beats.md', ['pick:{v}'], PICTURE_BANK,
     'opt-in: asked only where the beat sheet has PIC lines. The literal picture comes first and is often right. Humour never on a holy figure or in a solemn beat. Then the one-second test by a person: the tool cannot see a picture'),
    ('plan', 'B3', 'Camera checks on the plan', 'shot-design (CAMERA_LANGUAGE_CARD)', 'python tools/qa_camera_plan.py --name {v}', ['file:docs/{v}/shots.json'], True,
     'continuity, the camera card, eye trace'),
    ('plan', 'B3W', 'The camera plan: for every shot a size, a height, a move and its WHY; one designed sequence or more (every new video since 2026-12-28)', 'shot-design (SEQUENCES, DYNAMIC_WITH_REVERENCE, CAMERA_FOR_UNDERSTANDING)',
     'python tools/camera_pick.py plan {v}   (drafts the whole plan from beats.md); rewrite every `why` in the story\'s own words and delete `why_from`; python tools/camera_pick.py check {v}',
     ['camplan:{v}'], CAMERA_PLAN,
     'for every NEW video; an older video is asked only where it has a plan. The draft is made from WORDS and has seen no picture: correct the story energy, the key things and the sequence by eye. A beat with only he, she or a title is treated as holy until the row says "holy": "none". No reason for a move means HOLD. DONE means every row has a reason and no forbidden move or angle on a holy figure. On the fast path this step is kept: it costs minutes'),
    ('plan', 'B3S', 'The camera score on the PLAN, out of 100 (2026-12-28)', 'shot-design',
     'python tools/qa_cine.py plan {v} --log',
     [r'grep:docs/{v}/camera_score.json::"gates": \[\]'], CAMERA_PLAN,
     'DONE means it was run and no hard gate failed. 80 or more is PASS; under 80 is WEAK: read the weakest point, then fix it or say why it stands. Movement alone earns nothing: a held frame on the key word is right. The number is ours and is not tied to viewers staying (docs/research/CAMERA_2027/02_SCORE_CHECK.md)'),
    ('plan', 'B3C', 'The first cut on the plan keeps the person we opened on', 'swipe-stopper', 'python tools/qa_firstcut.py docs/{v}/shots.json --json docs/{v}/firstcut_plan.json   (before shots.json exists: python tools/qa_firstcut.py docs/{v}/animatic.json)', [r'grep:docs/{v}/firstcut_plan.json::"verdict": "FIRST CUT[^"]*PASS'], True,
     'FAIL = shot 2 leaves the frame-0 person: change shot 2. NOT JUDGED = the cut goes to an insert or to nobody: say who it is (--same goliath=coat) or judge by eye. "The two sizes could not be compared" beside a PASS means the named person was never measured in the frame: look at shot 2. It does not judge a LATE cut: the hook score row M6 does'),
    ('plan', 'B3E', 'Era card: which time and place this is', 'object-truth (section 0), scene-detail (references/WORLD_CARD.md)', 'python tools/era_card.py find "<story, verse, year or {v}>"; python tools/era_card.py show <id>; python tools/era_card.py traps <id>',
     [r'grep:docs/{v}/*.md::(?m)^[\s*\-]*ERA:[\s*`]*[a-z][a-z0-9_]{2,}'], True, 'write `ERA: <id>` and the traps that matter in docs/{v}/cards.md; a verse or the video\'s folder name also finds it; Genesis 1 to 11 is before_abraham, Joseph in Egypt is egypt_middle_kingdom'),
    ('plan', 'B3R', 'Reference board: real things beside our drawing', 'object-truth (section 0)', 'python tools/ref_board.py "<thing>" --era <id>',
     [r'grep:docs/{v}/*.md::(?m)^[\s*\-]*BOARD:\s*\S+', 'look'], False, 'for every object on screen a second or more; write `BOARD: <thing>, out/refs/<slug>, looked at` in docs/{v}/cards.md; six of seven proof boards had a wrong picture, so a board is never used unseen'),
    ('plan', 'B4', 'Era card, casting cards, object cards', 'object-truth (CASTING_PROTOCOL, BIBLE_SCENE_ACCURACY_CHECKLIST), src/lore', 'npx tsx tools/qa_cast.ts; npx tsx tools/qa_props.ts --card <id>; npx tsx tools/qa_sets.ts --card <id>',
     ['grep:docs/{v}/*.md::(?i)casting|cast card|object card|era card'], True, 'every person on screen, also the vague ones; every focal object'),
    ('plan', 'B5', 'Colour script (3 to 5 acts)', 'painted-light, pro-look', 'npx tsx tools/qa_light.ts --script; save docs/{v}/colour_script.json', ['file:docs/{v}/colour_script.json'], True,
     'no family over 60 %; a grade alone is refused'),
    ('plan', 'B6', 'ONE hero moment and ONE spectacle, planned now', 'animation-physics, pro-vfx (section 3b)', 'npx tsx tools/qa_poses.ts --hero; npx tsx tools/qa_spectacle.ts',
     ['grep:docs/{v}/*.md::(?i)hero moment', 'grep:docs/{v}/*.md::(?i)spectacle'], True, 'they need 2.5 to 5 s each: found at script time, not at build time'),
    # ---------------- C
    ('voice', 'C1', 'Performance sheet for the read', 'viral-polish (VOICE_EDITING)', 'python tools/voice_sheet.py voiceover/scripts/{v}.txt --name {v}', ['file:docs/{v}/performance_sheet.md'], True,
     'give it to the owner WITH the plain script; ask for three takes'),
    ('voice', 'C2', 'The owner records (ElevenLabs, Marcus, v4)', '-', 'the owner sends the audio', ['any:public/audio/{v}*.mp3|voiceover/output/{v}*.mp3|voiceover/output/{v}*.wav|public/{v}/voice.mp3'], True, 'only the owner can do this'),
    ('voice', 'C3', 'Word timings from what was heard', '-', 'python tools/stt.py <take>.mp3 voiceover/output/{v}_<take>_words.json', ['any:src/data/{v}_words.json|voiceover/output/{v}*_words.json', 'any:public/audio/{v}*.mp3|voiceover/output/{v}*.mp3|voiceover/output/{v}*.wav|public/{v}/voice.mp3'], True, 'every cut and gesture is keyed to these (timings without a recording are only an estimate)'),
    ('voice', 'C4', 'Choose the takes line by line', 'viral-polish (VOICE_EDITING)', 'python tools/take_picker.py docs/{v}/performance_sheet.json --takes ... --audio ...', ['file:docs/{v}/takes.md'], False,
     'needed when there is more than one take; listen to the LISTEN FIRST lines'),
    ('voice', 'C5', 'Pauses, pace, lip sync', 'viral-polish', 'python tools/voice_edit_clean.py ...; python tools/qa_pacing.py ...; python tools/mouth_track.py <voice> src/data/{v}_words.json --out src/data/{v}_phones.json', ['file:src/data/{v}_words.json', 'any:src/data/{v}_phones.json|src/data/{v}_mouth.json'], True,
     'cuts only inside silence; never a time-stretch; make the mouth track again after every re-cut (tools/lipsync.sh cannot run on this PC; older videos have a _mouth.json)'),
    ('voice', 'C6', 'Animatic again with the real voice', 'shot-design', 'npx tsx tools/make_animatic.ts docs/{v}/animatic.json --render', ['look'], True, 'real timings change which shots are too long'),
    # ---------------- D
    ('build', 'D0', 'THE OPENING FIRST: build seconds 0 to 2.5, three versions of the event, judge by eye', 'swipe-stopper (OPENING_GATE) FIRST, HOOK_MASTER_SKILL.md',
     'render 0 to 2.5 s; python tools/qa_opening.py <clip.mp4> --name {v} --template, look at the strip, fill docs/{v}/hook_verdict.json; python tools/qa_opening.py <clip.mp4> --name {v}',
     ['file:docs/{v}/hook_verdict.json', 'grep:docs/{v}/hook_verdict.json::VERY ENGAGING'], True,
     'priority one (owner 2026-12-21): only VERY ENGAGING passes, GOOD is redone; nothing else is built first; never delivered below the bar'),
    ('build', 'D0P', 'The phone check of the CODE, before any render', 'phone-screen', 'python tools/qa_phone_code.py src/{v}', ['look'], True,
     'it must print RESULT  PHONE CODE CHECK: PASS; read the NOT READ and NOT CHECKED lines too: the draft has to show those places; run it again after every change of words on screen'),
    ('build', 'D1', 'People through the ONE switch', 'channel-vision FIRST, body-language, face-acting, animation-physics', 'src/engine/Lampstand.tsx: LampstandStyle + LampRig + lampLook', ['grep:src/{v}/**/*.tsx::LampstandStyle'], True,
     'code_check warns when a new video folder skips the switch'),
    ('build', 'D1L', 'The people of 2027: one word on the switch', 'object-truth (CASTING_PROTOCOL section 5), frame-critic (owner\'s-eye section 15)', '<LampstandStyle people="2027"> + castRig2027(p) for unnamed people + a hairLine and a beardCut on each named man',
     ['grep:src/{v}/**/*.tsx::people="2027"'], True,
     'look stage 2026-12-25: the grown body and face, the contact shade, arms at rest, eyes that read, a formed arm and shoe, no lashes; sheets: comp LookStage1Sheet; what is still off: docs/decisions/PENDING_SWITCHES.md'),
    ('build', 'D2', 'Cast, places, objects, land and light from the kits', 'object-truth, scene-detail, living-world, painted-light', 'castPerson / heroSet / KitProp / LandscapeShot / lightPlan / planCrowd',
     ['grep:src/{v}/**/*.ts*::castPerson|heroSet|KitProp|LandscapeShot|lightPlan|planCrowd'], False, 'start from the shelf, never from an empty file'),
    ('build', 'D2L', 'ONE light plan per shot, every figure inside <Lit>', 'painted-light, pro-look', 'lightPlan / lightPlan3 / lampPlans3 -> <Lit plan at> (src/engine/light); npx tsx tools/qa_light.ts',
     ['grep:src/{v}/**/*.tsx::<Lit\\b|lightPlan3?\\(|lampPlans3\\('], True, 'approved by the owner 2026-12-20; never also pass light / rim / formLight by hand'),
    ('build', 'D3', 'Walks, hands, touch, physics, animals from the planners', 'animation-physics (04, 09), tool-handling, motion-lab', 'planRoute / TwoHands plans / TouchScene / bakeAt / planQuad',
     ['grep:src/{v}/**/*.ts*::planRoute|rigProps\\(|TouchScene|bakeAt|planQuad'], False, 'nothing slides, nothing is placed by eye'),
    ('build', 'D3M', 'A mouth track for every line a person speaks', 'face-acting (the mouth on the sound), apostolic-shorts',
     'python tools/mouth_track.py public/audio/{v}.mp3 src/data/{v}_words.json --out src/data/{v}_phones.json; then makePhonemeMouth(track, {from, to}) -> <LampRig says={...}>',
     ['file:src/data/{v}_phones.json', 'grep:src/{v}/**/*.tsx::\\bsays='], False,
     'only for a person whose OWN words are heard; no viseme= and no speaking= beside it; Christ and the saints get holy (small, calm, no teeth); from/to are caption times, the tool finds the real sounds; the tool names every word it could not place and exits 1 when the words do not seem to belong to the recording; DONE here means the track file exists and a scene says says=, not that every speaker has it'),
    ('build', 'D3P', 'Things that fall, fly, roll, pour or are pushed: from TrueMotion, and marked', 'animation-physics, motion-lab',
     'dropAt / tossAt / heavyAt / bodyMoveAt / jetAt (src/engine/physics/TrueMotion.ts) + <PhysMark id kind at floorY /> on each thing',
     ['grep:src/{v}/**/*.tsx::PhysMark|dropAt\\(|tossAt\\(|heavyAt\\(|bodyMoveAt\\(|jetAt\\('], False,
     'the time of a fall comes from its height, never typed; a heavy thing strains first and never stops dead; a person leans before rising; a thing without a PhysMark is invisible to the motion check; DONE here means one of the names is in the scene code, not that every thing uses it'),
    ('build', 'D3W', 'Fire, water, a thing that hangs or is set down: from WorldMotion; a niche lamp and window light from KitWorld', 'object-truth, scene-detail, animation-physics',
     'pourAt / fillAt / setDownAt / swingAt / fireTongues / lampFlameAt / smokeAt (src/engine/physics/WorldMotion.ts), drawn with src/engine/world/WorldFx.tsx; DeepNiche, LightPatch, APART (src/engine/sets/KitWorld.tsx)',
     ['grep:src/{v}/**/*.tsx::pourAt\\(|fillAt\\(|setDownAt\\(|swingAt\\(|fireTongues\\(|RisingFire|LampFlame|SmokeArt|DeepNiche|LightPatch'], False,
     'stage 6 (2026-12-26), opt-in: a stream leaves the LIP of the thing that is tipped (measure the lip on a full-size still: a held thing is drawn at the place the hand was solved to), lands in a ring and raises the level; a fire is born at its foot and its pieces rise; a calm lamp flame hardly moves; a hung thing swings with the period of its length; a fire whose foot is seen gets fuel="logs"; two surfaces never lie at one height (APART = 2 cm); DONE here means one of the names is in the scene code, not that the picture is right: no fresh viewer passed any of the six proof pictures'),
    ('build', 'D4', 'Camera from the one standard', 'shot-design', 'src/engine/camera/CameraStd.ts', ['grep:src/{v}/**/*.ts*::CameraStd|frameExact|camSpring|springMove'], False, 'every move says why'),
    ('build', 'D5', 'Words on screen from the kit', 'creative-visuals', 'src/engine/words/WordsKit.tsx (VerseCard, KeyWord, LampCaptions)', ['grep:src/{v}/**/*.tsx::WordsKit|VerseCard|LampCaptions'], True, 'sizes are never chosen by eye; place words, faces and key props by .claude/skills/phone-screen/PHONE_CARD.md'),
    ('build', 'D6', 'Sound planned from the scene', 'sound-design, viral-polish, channel-growth', 'planSound + src/engine/sound/Foley.ts; python tools/make_score.py --prompt-file docs/{v}/score_prompt.txt',
     ['grep:src/{v}/**/*.ts*::planSound|foleyActions', 'file:docs/{v}/score_prompt.txt'], True, 'no thuds; the voice alone under the hook sentence; its own score'),
    ('build', 'D7', 'After each scene: look at full-size stills', 'frame-critic, object-truth, staging-logic', 'npx remotion still {c} out/x.png --frame=N --gl=angle', ['look'], True, 'fix what a rule already covers without asking'),
    # ---------------- E
    ('qa', 'E1', 'Draft render with the checks riding along', 'frame-critic', 'bash tools/render_qa.sh {c} out/{v}_v1.mp4', ['any:out/{v}*.mp4'], True, 'never two renders at once'),
    ('qa', 'E2', 'The audit of the solved rig', 'frame-critic (RIG_AUDIT)', 'GL=angle node tools/probe_scene.mjs {c} --every 3; node tools/qa_rig.mjs out/qa/{c}_probe.json --evidence 8', ['file:out/qa/{c}_probe.json'], True,
     'look at every evidence picture; with walkers also qa_walk (probe --every 1 over the walk), with touch qa_contact, always qa_fingers'),
    ('qa', 'E2P', 'The people card, head to feet', 'animation-physics (PEOPLE_CARD), real-hands', 'python tools/qa_acting.py out/qa/{c}_probe.json; then part 3 of .claude/skills/animation-physics/references/PEOPLE_CARD.md on a full-size crop of every person at every change of pose', ['look'], True,
     'every WARN of qa_rig (BOARD-TILT, KNEEL-BOX, EMPTY-GRIP, BACK-VIEW, THUMB-OUT, POINT-FINGER), every LOOK line about a cut, and qa_acting (A1, A2, A3, A5, A6) is LOOKED AT as a picture, then fixed or answered in one line; some are false alarms; read the NOTES under the counts too; from behind, mirror only a hand that reaches or holds, never one that hangs'),
    ('qa', 'E2H', 'The hand gate: EVERY hand of 40 px or more, looked at full size, and two blind reviewers (2026-12-28)', 'real-hands',
     'python tools/hand_gate.py build out/{v}_v1.mp4 --probe out/qa/{c}_probe.json --name {v} --tag v1; two fresh reviewers (brief_a.md, brief_b.md); look at every sheet; python tools/hand_gate.py mark {v} <ids> OK|FIXED --tag v1; python tools/hand_gate.py check {v} --tag v1',
     ['hands:{v}'], HANDS_GATE,
     'the owner, 2026-12-28: "i dont want to see any hand drawn wrong ever". The gate passes only when every hand has a verdict, both reviewers have looked, every fault they named is answered, and the video has not changed since. A close-up hand drawn by hand is not in the probe: put it in with `add`. After any re-render: build again'),
    ('qa', 'E2L', 'Life check: are the people alive?', 'animation-physics (PEOPLE_CARD), body-language',
     'GL=angle node tools/probe_scene.mjs {c} --every 1 --out out/qa/life/{c}_probe.json; python tools/qa_life.py out/qa/life/{c}_probe.json --name {v} --words src/data/{v}_words.json --json out/qa/life/{v}_life.json',
     ['file:out/qa/life/{v}_life.json'], PEOPLE_2027,
     'every shot with people has ONE life plan (shotLife -> alive=); read the rows marked DEAD, LOW and TOO BUSY; open the worst hold the tool names and look at it; DONE here means the check was run, not that the people are alive; it is a warning tool: the picture decides; Christ and the saints stay calm; asked of videos with the people of 2027 (step D1L), an older finished video is not rebuilt for this'),
    ('qa', 'E2M', 'Mouth check: is every mouth on its sound?', 'face-acting (the mouth on the sound)',
     'python tools/qa_mouth.py out/qa/life/{c}_probe.json --phones src/data/{v}_phones.json --name {v} --json out/qa/mouth/{v}_mouth.json --strip out/qa/mouth/{v}_strip.png --video out/{v}_v1.mp4',
     ['file:out/qa/mouth/{v}_mouth.json'], MOUTH_TRACK,
     'DONE here means the check was run, not that it passed: read its RESULT line. It must print PASS: not late (1 frame at most), opens with the first sound, lips shut on every M B P, shut in pauses, no one-frame shapes, no mouth moving in silence; then READ the strip (each frame with its sound under it), and the owner LISTENS once (Claude cannot hear); uses the every-frame probe of step E2L; an older finished video is not rebuilt for this'),
    ('qa', 'E2X', 'Motion check: jumps, snaps, slides, falls', 'animation-physics, motion-lab',
     'python tools/qa_truemotion.py out/qa/life/{c}_probe.json --name {v} --json out/qa/motion/{v}_motion.json',
     ['file:out/qa/motion/{v}_motion.json'], PEOPLE_2027,
     'DONE here means the check was run, not that it passed: read its RESULT line. Every FAIL is opened as a picture and fixed (JUMP, SNAP, GLIDE on people; JUMP, TURN, FALL, LINEAR, BRAKE, THROUGH, START, STOP, SLIP on marked things); a WARN is looked at: a moving camera causes some; it cannot see legs bending, water, fire or cloth, and it sees a thing only if the scene marked it (step D3P); uses the every-frame probe of step E2L'),
    ('qa', 'E2C', 'Camera check: does the draft do what the camera plan says?', 'shot-design (the WHEN table and the recipes)',
     'npx tsx tools/qa_camera_draft.ts --video {v} --comp {c} --probe out/qa/life/{c}_probe.json --out out/qa/camera/{v}_camera.json',
     ['file:out/qa/camera/{v}_camera.json'], CAMERA_PLAN,
     'DONE here means the check was run, not that it passed: read its RESULT line. It FAILS a moving shot with no reason in the plan (REASON), a holy shot that is fast, punched, whipped or shaken (HOLY-MOVE) or looked down on (HOLY-HIGH), the main person, who was whole, cut by the edge during a move or at its end (CUT), a planted foot that slides under a following camera (SLIDE); it WARNS when a person comes in over the edge for 0.4 s or more (ENTERS), when most shots stand still or one move carries the video. It cannot see a tilted camera, and it does not judge whether the move helps: look at the clip. Uses the every-frame probe of step E2L; a video without a camera plan prints "not used"'),
    ('qa', 'E2S', 'The camera score on the DRAFT: what the picture really does (2026-12-28)', 'shot-design',
     'python tools/qa_cine.py draft {v} --mp4 <draft.mp4> --probe out/qa/life/{c}_probe.json --shots; the CAMERA: line goes in the delivery (--say)',
     [r'grep:out/qa/camera/{v}_cine.json::"gates": \[\]'], CAMERA_PLAN,
     'DONE means it was run and no hard gate failed. It MEASURES the picture: the cuts, the real moves of the 3D camera, the people and how large their heads are, the heights. A planned move that was never made is named. It cannot see whether a thing is in view, sharp or understood: the clarity score and the eye do that. Read the shot list it prints as places to LOOK'),
    ('qa', 'E2W', 'World check: empty, dark, a person who blends in, zones, flicker, period', 'frame-critic (the world check), object-truth',
     'python tools/qa_world.py check out/{v}_v1.mp4 --video {v} --probe out/qa/life/{c}_probe.json --json out/qa/world/{v}_world.json --sheet out/qa/world/{v}_world.jpg',
     ['file:out/qa/world/{v}_world.json'], PEOPLE_2027,
     'stage 6 (2026-12-26). DONE here means the check was run, not that it passed: read its RESULT line. Every line is a place to LOOK, not a verdict: against the 224 shots marked by eye it caught 23 of 97 empty shots, 5 of 12 muddy ones, 2 of 7 where a person blends in, 4 of 21 in a forbidden zone and 9 of 13 that flicker, and it also has a line on 39 of the 105 good shots (python tools/qa_world.py measure). It FAILS only a floor that flashes and a period trap it knows by name (the period needs an ERA line in the cards). It cannot see a thing that floats, a wrong shape with a right name, a shadow that reads as a person, or anything drawn by hand in the scene; a finished video prints REPORT ONLY'),
    ('qa', 'E3', 'All checks in one', 'frame-critic', 'python tools/qa_all.py out/{v}_v1.mp4 --comp {c} --scenes src/{v}/<Scenes>.tsx', ['any:out/qa/{v}*_*.txt'], True, 'fix every FAIL and every real WARN; re-render only the changed frames'),
    ('qa', 'E3C', 'The first cut keeps the person we opened on', 'swipe-stopper', 'python tools/qa_firstcut.py out/qa/{c}_probe.json --words src/data/{v}_words.json --plan docs/{v}/shots.json', ['look'], True,
     'FAIL = the cut leaves the frame-0 person: fix it. NOT MEASURED (a 2D opening, or no cut in the probe) is not a pass: judge the cut by eye. One person = one stage name in every shot'),
    ('qa', 'E3P', 'The phone check: what an iPhone covers, cuts or makes too small', 'phone-screen', 'python tools/qa_phone.py out/{v}_v1.mp4 --probe out/qa/{c}_probe.json --name {v}; python tools/phone_view.py out/{v}_v1.mp4 --sheet; python tools/phone_view.py out/{v}_v1.mp4 --mock --at 1.2',
     ['grep:docs/{v}/phone_check.md::(?m)^PASSED', 'look'], True, 'look at out/phone/<draft>/qa_phone_crops.jpg, sheet.jpg and the mock; NOT RUN is not a pass; the shapes are set from two published measurements of the app on a 6.3 inch iPhone (October 2026), other sizes are worked out; a video finished before 2026-12-24 is not rebuilt for this'),
    ('qa', 'E3S', 'The six proofs in one block', 'apostolic-shorts (SIX_PROOFS)', 'python tools/qa_six.py out/{v}_v1.mp4 --name {v} --comp {c}', ['look'], True,
     'opening an event, hands have a job, not a school photo, colour changes, few words, people belong; paste the block in the delivery message and say which were not met and why'),
    ('qa', 'E4', 'The owner\'s eye', 'frame-critic (OWNER_EYE_CHECKLIST), channel-vision (immersion pass)', 'a 1-fps sheet of the WHOLE video and full-size frames of every weak second', ['look'], True, 'every correction the owner has ever given'),
    ('qa', 'E4C', 'Clarity on the DRAFT: mute, with the words, and sound only (2026-12-28)', 'clarity-master',
     'keep docs/{v}/clarity_plan.json true to the draft; python tools/qa_clarity.py pack draft {v} --mp4 out/{v}_v1.mp4; the strangers; python tools/qa_clarity.py draft {v} --probe out/qa/{c}_probe.json --log --say',
     ['clarity:draft:{v}'], True,
     '85 or more and no hard gate. The delivery message carries the line it prints: CLARITY: 91/100. Weakest point: ... A fix that changes spoken words is listed for the owner with the exact new line'),
    ('qa', 'E4F', 'Fresh eyes: five blind reviewers, every finding closed', 'fresh-eyes', 'python tools/review_pack.py build out/{v}_v1.mp4 --name {v} --tag v1 --probe out/qa/{c}_probe.json; five reviewers in one message; merge; verdicts; check',
     ['fresh:{v}'], True, 'the reviewers see only the pack; look at the picture before every verdict; on Nicholas they found 12 of the 15 faults the owner had to name himself'),
    ('qa', 'E5', 'Master and the final gate', 'viral-polish, sound-design', 'sound_premix.py --stems, sound_mix_master.py; python tools/qa_all.py final.mp4 --final --comp {c}', ['any:out/{v}*final*.mp4', 'file:out/{v}_stem_vo.wav'], True,
     '-14 LUFS, true peak -1 or lower; the phone speaker row runs when the stems exist'),
    ('qa', 'E6', 'After a change to a shared rig file', 'frame-critic', 'GL=angle node tools/qa_golden.mjs', ['look'], False, 'must print PASS: finished videos never change'),
    ('qa', 'E7', 'The owner sends notes: one numbered sheet, every ask closed with proof', 'owner-brief FIRST', 'python tools/asks.py new {v} --note <file> --final <the mp4 he watched>; fill it; python tools/asks.py check {v} --version <vN>; python tools/asks.py say {v} --version <vN>',
     ['asks:{v}'], False, 'only when he has sent notes: look at each strip, measure before choosing a cause, look for the same fault elsewhere, do not do more than he asked'),
    # ---------------- F
    ('package', 'F1', 'Thumbnail: up to six moments from the finished video, the best one chosen by eye', 'thumbnail-lab, apostolic-shorts (THUMBNAILS)', 'python tools/thumb_lab.py <final.mp4> --name {v} --probe out/qa/{c}_probe.json', ['file:docs/{v}/thumb_lab.md', 'look'], True,
     'look at out/thumb/{v}/contact.jpg and grid.png; the rank does not choose; fewer than six is normal; the words come from the plan (hook lab, youtube.md) or there are none, 3 at most; not a twin of a thumbnail already on the channel; write the pick into docs/{v}/youtube.md; nothing drawn? the page names one COVER FRAME (a second to stop at in the phone app) and two spares: look at out/thumb/{v}/cover.jpg and write the second you choose into docs/{v}/youtube.md'),
    ('package', 'F1D', 'Draw the pick from the brief and check it', 'thumbnail-lab, apostolic-shorts (THUMBNAILS), channel-growth', 'src/components/ThumbKit.tsx with the frameExact and ThumbText lines of docs/{v}/thumb_lab.md; one still with --scale=2 --gl=angle; python tools/thumb_lab.py --check docs/{v}/{v}_thumbnail.png --name {v}; python tools/thumb_lab.py --fresh {v}',
     ['any:src/{v}/*Thumb*.tsx', 'any:docs/{v}/{v}_thumbnail*.png', 'grep:docs/{v}/thumb_check.json::"verdict": "PASS"', 'look'], True, 'check again after every redraw (--fresh must exit 0); never a blown-up frame; no Orthodox cross (the check fails an upright one, it misses a leaning or shaded one: look); arms and props at full size; a PASS is not the end'),
    ('package', 'F2', 'Title, description, pinned comment, captions file', 'channel-growth (PACKAGING_CHECKLIST), scholar-script (sources)', 'python tools/make_srt.py ...; python tools/qa_package.py docs/{v}/youtube.md', ['file:docs/{v}/youtube.md'], True,
     '1 to 2 sentences, one sources line, 3 hashtags; full sources in the pinned comment'),
    ('package', 'F2U', 'The file to upload, with the right colour labels', 'phone-screen (references/PIPELINE.md)', 'python tools/phone_view.py <final.mp4> --upload; python tools/phone_view.py <final.mp4> --upload-check; python tools/phone_view.py --upload-pages {v}',
     ['any:out/{v}/*_upload.mp4|out/{v}*_upload.mp4'], True, 'it must print RESULT  upload file: PASS; upload the _upload.mp4, never the master; make it again after every new final'),
    ('package', 'F3', 'Upload checklist and the disclosure boxes', 'variation-engine (YOUTUBE_RULES)', 'the PRE-UPLOAD CHECKLIST; tick "altered or synthetic" for the AI score', ['look'], True, 'only the owner uploads'),
    ('package', 'F4', 'Logs and lessons', 'apostolic-shorts (LESSONS.md)', 'docs/opener_log.md, docs/engagement_log.md, docs/variation_log.md; a "Caught and fixed" list for the owner',
     ['row:docs/opener_log.md::{v}', 'row:docs/engagement_log.md::{v}'], True, 'qa_all --final checks the log rows'),
    # ---------------- G
    ('after', 'G1', 'The owner sends the numbers', '-', 'python tools/yt_stats.py manual {v} --stayed .. --avg-viewed .. --curve ..', ['file:docs/{v}/stats.json'], True, 'stayed to watch, average viewed, the curve'),
    ('after', 'G1P', 'Score the prediction', '-', 'python tools/predict_log.py result {v} --stayed .. --avg-viewed .. --shown .. then python tools/predict_log.py page', [r'grep:docs/ideas/prediction_ledger.json::(?s)"folder": "{v}"(?:(?!"id": ").)*?"stayed": \d(?!.*"folder": "{v}")'], True,
     'write down "Shown in feed" too: without it nobody can tell luck from a change'),
    ('after', 'G2', 'The curve beside what was said and shown', 'retention-script (after every upload)', 'python tools/retention_sheet.py {v} (+ --strip)', ['file:docs/{v}/retention_sheet.md'], True,
     'write `shots` by eye from the strip; read "The same stretches" table (last 12 s, and the final second by itself); ONE change for the next video; a rule only after three videos agree'),
]


def find(pattern):
    return glob.glob(os.path.join(ROOT, pattern), recursive=True)


def check(ev, v, c):
    ev = ev.replace('{v}', v).replace('{c}', c or '\x00')
    if ev == 'look':
        return None, 'a person judges'
    kind, _, rest = ev.partition(':')
    if kind == 'file':
        hit = find(rest)
        return bool(hit), (os.path.relpath(hit[0], ROOT).replace(os.sep, '/') if hit else rest)
    if kind == 'any':
        for pat in rest.split('|'):
            hit = find(pat)
            if hit:
                return True, os.path.relpath(hit[0], ROOT).replace(os.sep, '/')
        return False, rest.replace('|', ' or ')
    if kind == 'grep':
        pat, _, rx = rest.partition('::')
        for f in find(pat):
            try:
                if re.search(rx, open(f, encoding='utf-8', errors='replace').read()):
                    return True, os.path.relpath(f, ROOT).replace(os.sep, '/')
            except OSError:
                pass
        return False, f'{pat} containing /{rx}/'
    if kind == 'story':
        if not os.path.exists(os.path.join(ROOT, 'docs', rest, 'beats.md')):
            return False, f'a beat sheet that passes: python tools/qa_story.py {rest}'
        try:
            r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'qa_story.py'), rest, '--json'], capture_output=True, text=True,
                               encoding='utf-8', errors='replace', timeout=180)
            j = json.loads(r.stdout)
            return bool(j.get('pass')), f'python tools/qa_story.py {rest}: {j.get("score")}/100, {j.get("fail")} FAIL (85 or more and no FAIL)'
        except Exception as e:                                # the check could not run: say so, never call it done
            return False, f'python tools/qa_story.py {rest} did not run ({type(e).__name__})'
    if kind == 'hands':      # the hand gate passes on the newest hand sheet (tools/hand_gate.py)
        import glob as _g
        fs = sorted(_g.glob(os.path.join(ROOT, 'docs', rest, 'hands_*.json')), key=os.path.getmtime)
        if not fs:
            return False, f'python tools/hand_gate.py build <mp4> --probe out/qa/<Comp>_probe.json --name {rest}, two reviewers, then check'
        tag = os.path.basename(fs[-1])[len('hands_'):-len('.json')]
        try:
            r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'hand_gate.py'), 'check', rest, '--tag', tag], capture_output=True, text=True,
                               encoding='utf-8', errors='replace', timeout=120)
            last = [l for l in r.stdout.splitlines() if l.startswith('HAND GATE')]
            return r.returncode == 0, (last[-1] if last else f'python tools/hand_gate.py check {rest} --tag {tag}')
        except Exception as e:
            return False, f'python tools/hand_gate.py check {rest} did not run ({type(e).__name__})'
    if kind == 'clarity':    # the clarity score of one stage passed (tools/qa_clarity.py writes the result file on every run)
        stage, _, vid = rest.partition(':')
        rp = os.path.join(ROOT, 'docs', vid, 'clarity', f'result_{stage}.json')
        if not os.path.exists(rp):
            return False, f'python tools/qa_clarity.py {stage} {vid} (85 or more, no gate, with strangers)'
        try:
            j = json.load(open(rp, encoding='utf-8'))
            return bool(j.get('passed')), f'clarity {stage}: {j.get("score")}/100 {j.get("verdict", "")}' + (f', {len(j.get("gates") or [])} gate(s)' if j.get('gates') else '') + (f'; weakest: {j.get("weakest")}' if j.get('weakest') else '')
        except Exception as e:
            return False, f'{os.path.relpath(rp, ROOT).replace(os.sep, "/")} could not be read ({type(e).__name__})'
    if kind in ('fresh', 'asks'):     # a sheet that must PASS its own gate: a file alone is not enough
        got = sorted(find(f'docs/{rest}/fresh_eyes*.md' if kind == 'fresh' else f'docs/{rest}/asks_*.md'), key=os.path.getmtime)
        if not got:
            return False, ('a blind review: python tools/review_pack.py build ...' if kind == 'fresh' else 'python tools/asks.py new ...')
        tag = re.sub(r'^(fresh_eyes_?|asks_)|\.md$', '', os.path.basename(got[-1]))
        cmd = ['review_pack.py', 'check', rest] + (['--tag', tag] if tag else []) if kind == 'fresh' else ['asks.py', 'check', rest, '--version', tag]
        try:
            r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', cmd[0])] + cmd[1:], capture_output=True, text=True, encoding='utf-8',
                               errors='replace', timeout=120, env={**os.environ, 'PYTHONUTF8': '1'})
            return r.returncode == 0, os.path.relpath(got[-1], ROOT).replace(os.sep, '/') + (' passes its gate' if r.returncode == 0 else ' has open items')
        except Exception as e:
            return False, f'the gate did not run ({type(e).__name__})'
    if kind == 'pick':       # the beat sheet's PIC lines pass tools/picture_pick.py check, and EVERY beat has one (a part check is not done)
        p = os.path.join(ROOT, 'docs', rest, 'beats.md')
        if not os.path.exists(p):
            return False, f'docs/{rest}/beats.md with a `PIC:` line in every beat'
        try:
            r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'picture_pick.py'), 'check', p, '--json'], capture_output=True, text=True,
                               encoding='utf-8', errors='replace', timeout=180, env={**os.environ, 'PYTHONUTF8': '1'})
            j = json.loads(r.stdout.strip().split('\n')[-1])
        except Exception as e:
            return False, f'python tools/picture_pick.py check docs/{rest}/beats.md did not run ({type(e).__name__})'
        if not j.get('used'):
            return False, f'no `PIC:` line in docs/{rest}/beats.md (the picture bank is not used here)'
        whole = j.get('with_pic') == j.get('beats')
        ok = bool(j.get('pass')) and whole
        return ok, f'python tools/picture_pick.py check docs/{rest}/beats.md: {j.get("with_pic")} of {j.get("beats")} beats have a PIC line, {len(j.get("fails") or [])} FAIL, {len(j.get("warns") or [])} WARN' + ('' if whole else ' (every beat needs one)')
    if kind == 'camplan':    # the camera plan passes tools/camera_pick.py check (stage 5): a file alone is not enough
        p = os.path.join(ROOT, 'docs', rest, 'camera_plan.json')
        if not os.path.exists(p):
            return False, f'docs/{rest}/camera_plan.json (the camera plan is not used here)'
        try:
            r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'camera_pick.py'), 'check', p, '--json'], capture_output=True, text=True,
                               encoding='utf-8', errors='replace', timeout=180, env={**os.environ, 'PYTHONUTF8': '1'})
            j = json.loads(r.stdout.strip().split('\n')[-1])
        except Exception as e:                                # the check could not run: say so, never call it done
            return False, f'python tools/camera_pick.py check {rest} did not run ({type(e).__name__})'
        ok = bool(j.get('used')) and bool(j.get('pass')) and int(j.get('shots') or 0) > 0
        return ok, f'python tools/camera_pick.py check {rest}: {j.get("shots")} shot(s), {len(j.get("fails") or [])} FAIL, {len(j.get("warns") or [])} WARN'
    if kind == 'row':
        f, _, rx = rest.partition('::')
        p = os.path.join(ROOT, f)
        if os.path.exists(p):
            for line in open(p, encoding='utf-8', errors='replace'):
                if re.search(r'\b%s\b' % rx, line, re.I):
                    return True, f + ' (a row names it)'
        return False, f'a row for {v} in {f}'
    return False, ev


def write_md():
    L = ['# The build checklist: a video from idea to upload', '',
         'Christian channel. Written by `python tools/checklist.py --write-md` from the list inside that tool: change the tool, not this page.',
         'For one video: `python tools/checklist.py <video> --comp <Comp>` prints which steps are DONE, which are MISSING and what comes NEXT.',
         'A step marked *(if needed)* applies only when the video has that thing. *(new people only)* = needed in every video that says `people="2027"`. *(where used)* = needed where the scene code uses it. LOOK = only a person can judge it.', '']
    for sid, title in STAGES:
        L += [f'## {title}', '', '| # | Step | Load | Run | Leaves behind | Remember |', '|---|---|---|---|---|---|']
        for (st, n, name, skill, tool, evs, req, note) in STEPS:
            if st != sid:
                continue
            ev = '; '.join('LOOK' if e == 'look' else 'the story check passes' if e.startswith('story:') else 'the review gate passes' if e.startswith('fresh:') else 'the picture check passes, a PIC line in every beat' if e.startswith('pick:') else 'the camera plan passes its check' if e.startswith('camplan:') else 'the hand gate passes' if e.startswith('hands:') else 'the clarity score of this stage passes' if e.startswith('clarity:') else 'every ask closed with proof' if e.startswith('asks:') else '`' + e.split(':', 1)[1].split('::')[0].replace('|', '` or `') + '`' for e in evs)
            L.append(f"| {n} | {name}{'' if req is True else ' *(new people only)*' if req == PEOPLE_2027 else ' *(where used)*' if req else ' *(if needed)*'} | {skill} | `{tool}` | {ev} | {note} |")
        L.append('')
    L += ['## Three rules for the whole list', '',
          '1. No scene code before stage B is done. The animatic costs a minute; a wrong shot costs an hour.',
          '2. The owner is asked only for: a yes to the script, the recording, a pick between look options, and the upload. Everything a rule already covers is fixed without asking.',
          '3. A step that is skipped is said out loud in the delivery note, with the reason.', '']
    p = os.path.join(ROOT, 'docs', 'BUILD_CHECKLIST.md')
    open(p, 'w', encoding='utf-8', newline='\n').write('\n'.join(L))
    print(f'wrote docs/BUILD_CHECKLIST.md: {len(STEPS)} steps in {len(STAGES)} stages')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video', nargs='?'); ap.add_argument('--comp'); ap.add_argument('--upto', default='after', choices=[s for s, _ in STAGES])
    ap.add_argument('--strict', action='store_true'); ap.add_argument('--write-md', action='store_true')
    a = ap.parse_args()
    if a.write_md:
        write_md()
        if not a.video:
            return
    if not a.video:
        ap.error('give a video name, or --write-md')
    order = [s for s, _ in STAGES]
    upto = order.index(a.upto)
    done = missing = look = 0
    nxt, miss_req = None, []
    print(f'BUILD CHECKLIST for "{a.video}"' + (f' (composition {a.comp})' if a.comp else ' (no --comp given: steps that need the composition id show as MISSING)'))
    for sid, title in STAGES:
        if order.index(sid) > upto:
            break
        print(f'\n{title}')
        for (st, n, name, skill, tool, evs, req, note) in STEPS:
            if st != sid:
                continue
            res = [check(e, a.video, a.comp) for e in evs]
            if isinstance(req, str):
                req = bool(check(req, a.video, a.comp)[0])
            if all(r[0] is None for r in res):
                state = 'LOOK'; look += 1
            elif n in NEW_ONLY and not req:      # a trial run of the check on a finished video is not a use of stage 6
                state = 'not used'
            elif all(r[0] for r in res if r[0] is not None):
                state = 'DONE'; done += 1
            else:
                state = 'MISSING' if req else 'not used'
                if req:
                    missing += 1; miss_req.append((sid, n, name))
                    if nxt is None:
                        nxt = (n, name, tool, skill)
            print(f'  {state:<8} {n}  {name}')
            if state in ('MISSING',):
                for (ok, where), e in zip(res, evs):
                    if ok is False:
                        print(f'             needs: {where}')
                print(f'             run:   {tool.replace("{v}", a.video).replace("{c}", a.comp or "<Comp>")}')
                print(f'             load:  {skill}')
    print(f'\n{done} done, {missing} missing, {look} to look at by eye.')
    if nxt:
        print(f'NEXT: {nxt[0]} {nxt[1]}  ->  {nxt[2].replace("{v}", a.video).replace("{c}", a.comp or "<Comp>")}')
    else:
        print('NEXT: nothing is missing up to this stage. Go through the LOOK steps by eye.')
    # Dead render copies of stopped runs fill the disk (owner 2026-12-26). Every working session starts with this tool,
    # so it clears them here. It prints a line only when it removed one, and it can never fail the checklist.
    try:
        sys.stdout.flush()      # so its line comes after ours, also when the output is piped
        subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'clean_bundles.py'), '--quiet'], timeout=900)
    except Exception:
        pass
    if a.strict and miss_req:
        sys.exit(1)


if __name__ == '__main__':
    main()
