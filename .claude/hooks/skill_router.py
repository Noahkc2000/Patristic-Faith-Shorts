#!/usr/bin/env python3
"""SKILL ROUTER — UserPromptSubmit hook (.claude/settings.json). Owner 2026-12-10: "i want to make sure all things within all
the skills are being used when needed in all my videos." On every owner message it works out (1) is this video work,
(2) which channel, (3) which stage(s), and hands Claude the exact skills / commands / tools to load for those stages from
docs/VIDEO_PIPELINE.md, so nothing gets skipped. Silent for messages that are not about making or fixing a video.
Test by hand: echo '{"prompt":"make the video for idea 51"}' | python .claude/hooks/skill_router.py"""
import json, re, sys

try:
    _inp = json.load(sys.stdin)
    prompt = (_inp.get('prompt') or '')
    SESSION = str(_inp.get('session_id') or '')
except Exception:
    sys.exit(0)
# 2026-12-24: a note from another session or from a background job is not the owner's message. Stay silent on it
# (the first live run answered a side session's report with 11,000 letters of skill list).
if re.search(r'<side-sessions-event>|<task-notification>|\[SYSTEM NOTIFICATION|finished a turn\. Its Claude Code session|<ci-monitor-event>|<agent-message from=|\[Subagent hand-back\]|Another Claude session sent a message|<cross-session-message', prompt):
    sys.exit(0)
# the app adds its own notes to a message (linked sessions, reminders): they are not the owner's words
prompt = re.sub(r'<system-reminder>.*?</system-reminder>', ' ', prompt, flags=re.S)
p = prompt.lower()
# file paths (the repo folder is called Patristic-Faith-Shorts) never decide the channel
p = re.sub(r'\S*patristic-faith-shorts\S*', ' ', p)

# JOBS CHANNEL topic (owner 2026-12-12): historic + modern occupations. Job names come from the occupations database.
import os, glob
JOB_NAMES = set()
for _f in glob.glob(os.path.join(os.path.dirname(__file__), '..', 'skills', 'occupations-database', '*.md')):
    for _h in re.findall(r'^### (.+)$', open(_f, encoding='utf-8').read(), re.M):
        for _n in re.split(r'/|&|,', re.sub(r'\(.*', '', _h)):
            _n = _n.strip().lower()
            if len(_n) > 4: JOB_NAMES.add(_n)
JOB_TRIGGERS = r'/(walk-heavy|crawl-tight|climb-ladder|brace-impact|exhausted-slump|flinch-hazard|swing-heavy-tool|precision-craft|haul-load|operate-lever-valve|pour-molten-liquid|cam-macro-hands|cam-whip-cut|cam-dolly-tension|cam-pov-hazard|shift-progression)\b'
CHRISTIAN_WORDS = r'\b(jesus|christ|god|bible|scripture|saint|st\.|apostle|church|gospel|prophet|moses|paul|peter|mary|theotokos|crucif|resurrect|biblical|psalm|temple|angel|forgive|lampstand)'
occupation = (re.search(JOB_TRIGGERS, p) is not None or
              re.search(r'historic(al)? jobs?|occupations?\b|what it was (actually )?like to (work|be)|worst jobs?|deadliest jobs?', p) is not None or
              (re.search(r'animate (a )?scene about|scene about', p) is not None and not re.search(CHRISTIAN_WORDS, p)) or
              (any(n in p for n in JOB_NAMES) and not re.search(CHRISTIAN_WORDS, p) and not re.search(r'stick ?man', p)))

VIDEO = r'\b(video|short|shorts|script|scene|shot|render|re-?render|animation|animate|voice ?over|vo\b|thumbnail|banner|pfp|profile picture|logo|tagline|hook|draft|caption|episode|idea|story|clip|mp3|frame|0:\d\d|map|route|torch|walking)'
if not re.search(VIDEO, p) and not occupation:
    sys.exit(0)
# questions about the system itself (skills, hooks, settings) are not video work
if re.search(r'\b(skill|skills|hook(?! shot| line| frame)|hooks|command|commands|settings|setup)\b', p) and not occupation and not re.search(r'\b(make|build|render|fix|create|write)\b.*\b(video|short|scene|script)\b', p):
    sys.exit(0)

_sm = re.search(r'stick ?man|told by noah|doodle folk', p)  # Stickman PAUSED 2026-12-13: only when named
# 2026-12-26: the owner pasted a long rule text whose section 9 says "stickman/2D rigs"; the whole message was routed to
# Stickman. The channel is named when the word stands in the first 1,500 letters, or next to video / channel / script.
stick = bool(_sm) and (_sm.start() < 1500 or re.search(
    r'(stick ?man|told by noah|doodle folk)[^.\n]{0,30}\b(channel|video|short|script|episode|idea|story)', p) is not None)
# 3D EXPLAINER CHANNEL (owner 2026-12-14, docs "New channel code" + "New channel prompt skill"): tactile 3D explainer Shorts
# 3D channel = "LINCHPIN" (owner 2026-12-15: "this channel is the 3d animation channel, not christian videos or the odd jobs
# one … take note of that when i say for the 3d video channel"). RENAMED "HARD TO FATHOM" 2026-12-17 (Linchpin still routes here). Any "3d … channel" wording, the channel name, or a project name.
_X3D_PROJECTS = [os.path.basename(d).lower() for d in glob.glob(os.path.join(os.path.dirname(__file__), '..', '..', 'projects', '*'))
                 if os.path.isdir(d) and not os.path.basename(d).startswith('_')]
x3d = bool(re.search(r'\b3-?d\b[^.?!\n]{0,25}\bchannel|explainer channel|third channel|\blinch ?pin\b|hard to fathom|\bfathom (channel|video|files?|idea)|\blp logo\b|\bx3d\b|zack(-| )?(d|style)|zack d\.? films|viral[- ]idea[- ]hunter|idea hunter|blender_engine|remotion_studio|projects/[a-z0-9_-]+|\bcutaway', p)
           or any(re.search(r'\b' + re.escape(n) + r'\b', p) for n in _X3D_PROJECTS)
           # nicknames the owner uses for Linchpin videos
           or re.search(r'\b(boat|ship|tanker) video\b', p) is not None)
# remember the channel for the rest of the chat: a follow-up message that names no channel stays on the last one
_STATE = os.path.join(os.path.dirname(__file__), '.channel_state.json')
_explicit_other = bool(re.search(r'stick ?man|told by noah|doodle folk|jobs? channel|fable channel|odd jobs|christian (channel|video)|apostolic|patristic|lampstand', p)
                       or re.search(CHRISTIAN_WORDS, p) or occupation)
_remembered = False
if not x3d and not _explicit_other and SESSION:
    try:
        _st = json.load(open(_STATE))
        if _st.get(SESSION) == 'x3d':
            x3d = _remembered = True
    except Exception:
        pass
if x3d:
    stick = False
jobs = (bool(re.search(r'jobs? channel|odd jobs|fable channel|second channel|other channel|new channel|twistale', p)) or ((occupation or re.search(r'\bjobs\b', p) is not None) and not stick)) and not x3d
ambiguous_new = bool(re.search(r'new channel', p)) and not x3d and not re.search(r'jobs?|occupation|fable', p)
ch = ('3D ANIMATION CHANNEL "HARD TO FATHOM" (formerly Linchpin; tactile 3D "hidden mechanism" Shorts' + (', remembered from earlier in this chat' if _remembered else '') + ') — Christian, Jobs + Stickman rules OFF' if x3d else
      'JOBS CHANNEL (historic + modern occupations; twist fables) — Christian + Stickman rules OFF' if jobs else
      'STICKMAN ("Told by Noah", PAUSED since 2026-12-13 — confirm the owner really means Stickman) — Christian-channel rules OFF' if stick else 'CHRISTIAN "LAMPSTAND" (Apostolic / Patristic Faith Animated)')

stages = []
def has(rx): return re.search(rx, p) is not None
new_video = has(r'\b(new video|next video|plan (the|a|my|our)? ?(next )?(video|short)|make (a|the|this|my)? ?(video|short)|create (a|the)? ?(video|short)|idea|script|write)\b')
if new_video: stages.append('idea')
if has(r'\bmp3|voice ?over|\bvo\b|elevenlabs|recorded|record(ing)?\b'): stages.append('voice')
if new_video or has(r'\b(fix|change|redo|scene|shot|angle|camera|background|set|sky|tree|mountain|tomb|arm|hand|face|expression|pose|walk|prop|holding|light)'):
    stages.append('build')
if new_video or has(r'\b(render|re-?render|draft|final|deliver|master|send)\b'): stages.append('qa')
if has(r'\bthumbnail|banner|profile pic'): stages.append('thumb')
if has(r'\b(film(ed)?|phone (video|clip)|acted|act it out|my clip)\b'): stages.append('ref')
# Ultra T33 (2026-12-20): the owner sends a video's numbers -> the analytics loop, not a rebuild
numbers = has(r'\b(my numbers|the numbers|analytics|retention|stayed to watch|\d+ ?% (stayed|viewed|swiped)|swiped away|viewed vs|average (percentage )?viewed|retention curve|studio (numbers|stats))')
if numbers: stages = ['numbers'] + [x for x in stages if x in ('idea',)]
if not stages: stages = ['build', 'qa']

C = {
 'base': 'HOOK_MASTER_SKILL.md (print the [3-SECOND HOOK AUDIT] first) · docs/RULES_CURRENT.md · skill apostolic-shorts (+ LESSONS.md)',
 'idea': 'skill retention-script (last line first, but/therefore chain, retention map; score with `python3 tools/qa_script.py <script.txt> --answer "…"` ≥ 85, no FAIL) · /engage (docs/CHANNEL_DIRECTION.md, ENGAGEMENT_TOOLBOX + PLAYBOOK, docs/engagement_log.md) · skill swipe-stopper + `python3 tools/pick_opener.py --type <t>` · skill variation-engine + `python3 tools/plan_variation.py --type <t> --suggest` (then --check; timing map) · skill scholar-script (claim ledger docs/<video>/claims.md + `python3 tools/qa_claims.py <script> <ledger> --sources` = 100, COMMON_TRAPS, fact cards, signature voice) · CLARITY_PASS.md + the four aims + High-Intrigue standards · length 30–55 s',
 'voice': 'tools/stt.py → tools/tighten_vo.py → tools/qa_pacing.py → tools/lipsync.sh (only the speaking character moves)',
 'build': '★★ 2026-12-18 MASTERY — skill channel-vision FIRST (the owner\'s vision + the IMMERSION PASS) → skill body-language (arms:\'real\', Mannerisms.ts, fluid gestures) · animation-physics 09_HANDS_MASTERY (handModel:\'true\', handSize 1.15 full-body) · face-acting FACE_ANATOMY_FACS + EYES_AND_SPEECH (AUFace, continuous mouth) · skill living-world (planDensity, src/engine/world, World3D) · skill sound-design (planSound, SoundScene, qa_phone_mix) · shot-design CAMERA_DOCTRINE + CAMERA_LANGUAGE_CARD (CameraLanguage.ts, Rigs.ts, tools/plan_camera.ts) · skill shot-design (coverage, OTS both ways, angles by meaning) · skill creative-visuals (a picture for the MEANING of every line: one-second test, Scripture-first metaphors, 3–6 creative beats; kit src/creative: KineticWords, SplitCompare, TimelineRibbon, ScaleCompare/UnitGrid, ZoomThrough, MorphShape, Stamp/LayerTag/Callout) · skill staging-logic (facing = travel direction, people where they really are, show the named speaker, bases on columns, fill the frame, audit reused components) · skill tool-handling (hands computed FROM the tool, sized to the hands, low benches, TOOL_CARDS.md) · skill illustrated-maps for any map/route · skill object-truth (OBJECT CARD per object) · skill scene-detail + src/lore/ · skill painted-light (colour-key line, qa_values squint test) · skills animation-physics (04 HOLDING for every hand) + biomechanical-acting · skill motion-lab (chainAt for anything hanging, SubframeBlur on fast moves) · SceneWrapper + CharacterRig (holy guard) · skill viral-polish (safe zones, muted bg / vivid focal, LoopWhip) · Stylized 3D + BLENDER_PRO_PIPELINE.md for Blender · ★ 2026-12-18 PRO UPGRADE (/pro-animation; docs/research/2026-12-18_UPGRADE/00_MASTER_GUIDE.md): era card first (src/lore/eraPresets.ts + object-truth BIBLE_SCENE_ACCURACY_CHECKLIST.md), shots.json + qa_continuity, life.poseBlend:\'inertial\', src/engine/motion (gesturePlan, planWalk/walkAt, crowdAt, reachCheck), src/engine/face (makeFaceLife, EmotionSpace), src/engine/secondary (makeWind, robeHem, footLock, heldProp, impactSpec), src/engine/camera (shot/otsShot/HOLY, operate, Moves, shake3, Lens)',
 'qa': 'MASTERY checks: python3 tools/qa_eyetrace.py draft.mp4 · python3 tools/qa_phone_mix.py · channel-vision §4 cheap tells · count fingers on every hand ≥ 40 px · AUTO-QA runs tools/qa_all.py after every render (bash tools/render_qa.sh for background renders) · skill frame-critic 12-point review on full-size stills · staging-logic §8 + tool-handling §5 checklists · /physics-audit · animation-physics 06_CHECKLIST · director pass (apostolic-shorts §2.4) · CLARITY_PASS on the draft · `npx tsx tools/qa_continuity.ts docs/<video>/shots.json` + `npx tsx src/engine/face/qa_face.ts` (2026-12-18 upgrade) · master → `qa_all.py --final --scenes …` · log docs/opener_log.md + docs/engagement_log.md + docs/variation_log.md (`plan_variation.py --add`) · variation-engine YOUTUBE_RULES.md §6 pre-upload checklist · "Caught and fixed" list',
 'thumb': 'apostolic-shorts references/THUMBNAILS.md + src/components/ThumbKit.tsx (≤ 3 words, one lit face, no Orthodox cross, arms/props check at full size)',
 'ref': '/act-it-out (tools/ref_motion.py → refAt in src/engine/RefMotion.ts; ikLimited + reverence guard still win)',
}
# Ultra T33 (2026-12-20): the router named none of the tools built on 2026-12-18..20. One checklist is the map; each stage
# names the new first step. Kept short on purpose: the detail is in docs/BUILD_CHECKLIST.md and CLAUDE.md.
C['base'] += ' · docs/BUILD_CHECKLIST.md = the ONE list from idea to upload: `python tools/checklist.py <video> --comp <Comp>` prints what is done, what is missing and what is next'
C['idea'] += ' · ULTRA: stranger test + picture board + the gate (tools/cold_reader.py, picture_board.py, script_gate.py; /engage 5e) · five first frames (tools/hook_lab.py <video> --log; 5f) · the performance sheet (tools/voice_sheet.py; 5g) · the answer is the LAST line'
C['idea'] = ('skill instant-question FIRST (ONE question in the first two seconds: door, form, the guess, the crack, two stairs, the last line; '
             '`python tools/qa_question.py <video> --add`; ideas for Jul-Dec 2027: docs/VIDEO_IDEAS_QUESTIONS_50.md) · ' + C['idea'])
C['voice'] += ' · ULTRA: tools/voice_sheet.py BEFORE recording, three takes, tools/take_picker.py after; cuts only inside silence (voice_edit_clean.py), never a time-stretch; names in voiceover/pronunciations.json'
C['build'] = ('ULTRA: ANIMATIC FIRST, no scene code before it (npx tsx tools/make_animatic.ts docs/<video>/animatic.json --render) · people through the ONE SWITCH src/engine/Lampstand.tsx (LampstandStyle + LampRig + lampLook) · start from the kits, never an empty file: castPerson, heroSet, KitProp / scatterRoom, LandscapeShot, ONE light plan per shot with every figure in <Lit plan at> (lightPlan / lightPlan3 / lampPlans3; owner said YES 2026-12-20), planCrowd, planRoute, TwoHands plans, TouchScene, bakeAt, planQuad, CameraStd, WordsKit, SpectaclePlan, Foley.ts · ' + C['build'])
C['build'] += (' · REAL HANDS (owner 2026-12-21, skill real-hands): the flesh look is ON in <LampstandStyle> (a video with its own style adds '
               "handLook: 'flesh', handStock: 1.16); no line across a bare wrist, no black lines between fingers; an arm never shows "
               'through the thing it holds; a resting hand is curled')
C['qa'] += ' · REAL HANDS: full-size crops of every hand over 40 px on every draft (skill real-hands section 5)'
C['qa'] += ' · ULTRA: `python tools/qa_all.py <mp4> --comp <Comp>` adds the rig audit, fingers, walk, contact, camera plan and text size · `GL=angle node tools/qa_golden.mjs` after ANY edit to a shared rig or engine file · frame-critic OWNER_EYE_CHECKLIST on every draft · the final gate runs the phone speaker check when the stems exist'
C['numbers'] = 'the ANALYTICS LOOP: `python tools/yt_stats.py manual <video> --stayed .. --avg-viewed .. --curve "t:%,.."` -> `python tools/retention_sheet.py <video>` (+ `--strip`, write `shots` by eye) -> docs/WHAT_HOLDS_OUR_VIEWERS.md · `python tools/diagnose_retention.py` (hook problem or promise problem?) · put the real number beside the prediction in docs/opener_log.md · ONE change for the next video; a belief becomes a rule after three videos agree; never delete and re-upload a Short'
# 2026-12-21 (owner: early retention is the top priority; Goliath scored 100 and held about 60 %): the gap, the event, the device.
C['idea'] += ' · FIRST 2 SECONDS (swipe-stopper references/FIRST_2_DEVICES.md): THE GAP (a question on screen from frame 0, or a gap word heard by 2 s: hook_scorecard gate G1, else capped at 80; a label is not a hook) · THE EVENT (by 1 s something is HAPPENING and unfinished; subject and what acts on it whole in frame) · THE DEVICE, rotated (`python tools/pick_opener.py --type <type> --devices --family <family> [--holy]`) · the ten-question frame-0 checklist'
# owner 2026-12-21: "aim for or exceed the goal of each intro being engaging ... you haven't made it priority". Priority one in every stage.
_OG = ' · ★ PRIORITY ONE, THE OPENING GATE (swipe-stopper references/OPENING_GATE.md): build seconds 0 to 2.5 FIRST, three versions of the first-second EVENT, `python tools/qa_opening.py <mp4> --name <video>` must PASS (by-eye verdict docs/<video>/hook_verdict.json: only VERY ENGAGING passes, GOOD is redone); never deliver below it; lead the delivery message with the opening verdict'
for _k in ('idea', 'build', 'qa'):
    C[_k] += _OG
# owner 2026-12-21: "add the prompt ... into my christian channel skills and don't make it for a specific video". The six proofs.
_SIX = (' · THE SIX PROOFS (apostolic-shorts references/SIX_PROOFS.md): the opening is an event · hands have a job (clasped hands in ONE shot at most) · not a school photo '
        '(a third of the shots at most are one person, centred, front-on, level) · the colour changes (3+ looks, no family over 60 %) · caption + 2 texts at most · every '
        'figure in the light plan with a face that changes')
C['idea'] += _SIX + ': plan them at SCRIPT time (a "hands" and a "face" column in the shot table, the colour script, a WANT and a STAKE in one line each: retention-script)'
C['build'] += _SIX + ': the shot table says what the hands do in every shot'
C['qa'] += _SIX + ' · `python tools/qa_six.py <mp4> --name <video> --comp <Comp>` prints all six in one block for the delivery message; say which were not met and why (tools/qa_event.py and tools/qa_acting.py are WARN rows inside qa_all)'
C['numbers'] += ' · no curve? `python tools/diagnose_retention.py --stayed <%> --dur <s> --avg-viewed <%>` gives the verdict from the two numbers (low stayed + high average viewed = HOOK: change only the first 2 seconds, see FIRST_2_DEVICES.md)'
# owner 2026-12-22: THE STORY LAYER (skill christian-storytelling-master): one beat sheet a video, checked by tools/qa_story.py.
_ST = ('★ THE STORY LAYER (skill christian-storytelling-master): after the question, write ONE BEAT SHEET docs/<video>/beats.md (the spine: who, want, stake, '
       'struggle, tension; then four fields a beat: [TIME / BEAT] with a BUT or THEREFORE link, [VOICEOVER] under 12 words a sentence (a script under the SCRIPT RULE puts `script rule: human` in the sheet: sentences of 12 to 16 words are then allowed, none over 16) + what the voice ADDS, '
       '[2D VISUAL & CHARACTER ACTING], [SFX & PACING] with the pace and the silence) and pass `python tools/qa_story.py <video>` (85 or more, no FAIL) BEFORE '
       'recording and before any scene code; the narration file comes out of the sheet (`--vo --out`); example docs/furnace/beats.md')
C['idea'] = (C['idea'].replace(') · skill retention-script', ') · ' + _ST + ' · skill retention-script', 1)
             if ') · skill retention-script' in C['idea'] else _ST + ' · ' + C['idea'])
C['build'] += (' · THE STORY LAYER: build each beat of docs/<video>/beats.md as written (its acting, its contrast, its sounds, its silence); when the voice is '
               'recorded put the real times in and run `python tools/qa_story.py <video>` again')
# owner 2026-12-24 ("yes the automatic helpers can help im giving you my permission"): the skills built in the top-tier upgrade.
C['base'] = ('skill owner-brief FIRST (every ask in the message listed and closed: `python tools/asks.py new|check|say`) · ' + C['base'])
C['build'] += (' · PHONE (skill phone-screen, .claude/skills/phone-screen/PHONE_CARD.md): words between x 90 and x 990, top words start at y 260 or lower, '
               'left of x 870 from y 640 down, nothing important below y 1490, caption capitals 60 px or more')
C['qa'] += (' · PHONE: `python tools/qa_phone.py <mp4> --name <video>` on every draft and `python tools/phone_view.py <final.mp4> --upload` for the upload file '
            '(skill phone-screen) · FRESH EYES (skill fresh-eyes): a blind review of the draft by a reader who has not seen the plan, `python tools/review_pack.py`')
C['thumb'] = ('skill thumbnail-lab FIRST (`python tools/thumb_lab.py <final.mp4> --name <video>` watches the video and proposes; `--check <png>` must PASS; '
              'for a Short the cover is usually a picked frame) · ' + C['thumb'])
# owner 2026-12-28 (the clarity and camera upgrade): clarity is scored, the camera is planned.
_CL = ' · CLARITY: skill clarity-master (clarity is SCORED: `python tools/qa_clarity.py script|plan|draft <video>`, 85 or more, no hard gate, three strangers; /clarity)'
_CAM = (' · CAMERA: `python tools/camera_pick.py plan <video>` (the whole plan, a sequence, the energy map), '
        '`python tools/qa_cine.py plan <video>` 80 or more (skill shot-design)')
C['idea'] += _CL + _CAM
C['build'] += _CAM
C['qa'] += _CL
S = {
 'base': 'HOOK_MASTER_SKILL.md (print the [3-SECOND HOOK AUDIT] first) · skill stickman-videos (+ LESSONS.md, references/PRE_RENDER_CHECKLIST.md)',
 'idea': 'skill retention-script (`python3 tools/qa_script.py <script.txt> --stickman` ≥ 85) · skill original-shorts-storyteller (claim ledger, 2 sources per claim, the Fork) · skill swipe-stopper + `python3 tools/pick_opener.py --type story --log docs/opener_log_stickman.md`',
 'voice': 'owner PVC voice · tools/stt.py → tools/tighten_vo.py (gaps > 0.7 s → 0.25 s, RETENTION_SPEC_RICKS) · mouths only on quoted lines',
 'build': 'skill staging-logic · skill tool-handling (any hand using a tool/rope/person) · skill illustrated-maps for any map · stickman references CINEMATOGRAPHY.md + RETENTION_SPEC_RICKS.md (timeline.ts beats) + SETS.md + WORLD_PHYSICS.md (LEARN-IT) + PEOPLE_AND_DRESS.md + CHARACTERS.md + RIG_ENGINE_SPEC.md + the MASTER STICKMAN SPEC (CLAUDE.md end) · skills animation-physics (04 HOLDING) + biomechanical-acting + motion-lab · skill scene-detail · skill viral-polish (safe zones, sound) · SOUND RULE in stickman LESSONS.md',
 'qa': 'AUTO-QA runs tools/qa_all.py after every render (bash tools/render_qa.sh for background renders) · skill frame-critic · /physics-audit · PRE_RENDER_CHECKLIST.md · master → `qa_all.py --final` · log docs/opener_log_stickman.md + stickman LESSONS.md · "Caught and fixed" list',
 'thumb': 'stickman-videos SKILL.md §0b (brand) — Christian thumbnail rules do NOT apply',
 'ref': '/act-it-out (tools/ref_motion.py → RefMotion.ts)',
}
J = {
 'base': 'skill jobs-channel (SKILL.md + LESSONS.md; it lists the shared tools/skills it borrows) + skills master-director + human-biomechanics-physics + wardrobe-and-environments + occupations-database (look up the job card: 4 attributes, Commands line, period traps) — Christian + Stickman RULES do not apply',
 'idea': 'master-director §1 story shape (hook / clock-in / 3 tasks / re-hook / toll / payoff) + the job card\'s period traps for the hook · jobs-channel references/STORY_FORMULA.md (idea test, 5-part machine, last line first) · skill retention-script (`python3 tools/qa_script.py <script.txt> --answer "…"` ≥ 85) · skill swipe-stopper + `python3 tools/pick_opener.py --type story --log jobs_channel/opener_log.md`',
 'voice': 'tools/stt.py → tools/tighten_vo.py → tools/qa_pacing.py → tools/lipsync.sh (only the speaking character moves) · jobs-channel TEXT_AND_SOUND §2',
 'build': 'MAP EVERY BEAT TO COMMANDS FIRST: `python3 tools/jobs_beatmap.py <script.txt> --job "<Job>" [--words <words.json>]` → skill animation-commands (src/jobs/engine/commands.ts, WorkProps.tsx, presets.ts) · wardrobe-and-environments lighting preset + particles + /shift-progression grime · jobs-channel CRISP_MOTION.md (★ every action) + CHARACTER_BIBLE.md + VISUAL_STYLE.md + CAMERA_AND_EDIT.md · skills animation-physics (04 HOLDING) + biomechanical-acting + motion-lab + tool-handling + object-truth + staging-logic + shot-design + scene-detail + painted-light · jobs-channel FROM_CHRISTIAN_CHANNEL.md lessons',
 'qa': 'bash tools/render_qa.sh (AUTO-QA) · jobs-channel QA_CHECKLIST.md + CRISP_MOTION §0 ban list · skill frame-critic · qa_all.py --final · log jobs_channel/opener_log.md + video_log.md · "Caught and fixed" list',
 'thumb': 'jobs-channel TEXT_AND_SOUND §1 colours/fonts (our own look; never the reference channel layout)',
 'ref': '/act-it-out (tools/ref_motion.py → RefMotion.ts) — jobs-channel CRISP_MOTION §10',
}
X = {
 'base': 'skill zack-style-3d (SKILL.md + references/COMMANDS.md + LESSONS.md) — Christian, Jobs and Stickman RULES do not apply; the shared tools it names may be used',
 'idea': 'skill viral-idea-hunter (/viral-idea-hunter: anti-cliché sources, 4-point rubric ≥ 8/10, rotation, log every idea in tools/idea_hunter/idea_history.json, never repeat) · zack-style-3d references/SCRIPT.md + `python3 tools/x3d_script_check.py <script.txt>` (≥ 85, no FAIL)',
 'voice': 'ElevenLabs voice → x3d_sync.transcribe → `python3 tools/tighten_vo.py … --max 0.30 --lead 0.05` (zack-style-3d COMMANDS.md §2)',
 'build': 'zack-style-3d references CAMERA_MOTION + CHARACTERS + CUTAWAYS_PROPS + LOOK_SHADERS + STAGE_LIGHT · one shot script per shot (blender_engine/render.py --still N at full size first) · spec.json + `python3 tools/x3d_sync.py <video>` (REMOTION.md) · object-truth OBJECT CARD method for every prop (craft only)',
 'qa': 'zack-style-3d references/QA_CHECKLIST.md · `bash tools/x3d_master.sh … <video>` (runs tools/x3d_qa.py) · `python3 tools/qa_motion.py final.mp4` · full-size stills of hook / reveals / last frame · "Caught and fixed" list',
 'thumb': 'zack-style-3d SKILL.md §1 look (our own characters and palette; never the reference channel\'s thumbnails)',
 'ref': 'skill motion-lab /act-it-out (reference timing only)',
}
M = X if x3d else J if jobs else S if stick else C
M.setdefault('numbers', '`python tools/diagnose_retention.py --stayed <%> --dur <s> --curve "t:%,.."` (a hook problem or a promise problem?) · one change per video; a rule only after three videos agree; never delete and re-upload a Short')
if SESSION:
    try:
        try:
            _st = json.load(open(_STATE))
            if not isinstance(_st, dict) or 'session' in _st: _st = {}
        except Exception:
            _st = {}
        _st.pop(SESSION, None)
        _st[SESSION] = 'x3d' if x3d else 'jobs' if jobs else 'stick' if stick else 'christian'
        json.dump(dict(list(_st.items())[-50:]), open(_STATE, 'w'))  # keep the last 50 chats
    except Exception:
        pass
lines = [f'SKILL ROUTER (docs/VIDEO_PIPELINE.md) — channel: {ch}. Load these BEFORE working; say which you loaded:',
         f'• always: {M["base"]}']
names = {'numbers': 'the numbers came in', 'idea': 'idea/script', 'voice': 'voice/timings', 'build': 'build/fix', 'qa': 'render/QA/deliver', 'thumb': 'thumbnail', 'ref': 'video reference'}
for s in dict.fromkeys(stages):
    lines.append(f'• {names[s]}: {M[s]}')
# owner 2026-12-26: "automatically load and strictly enforce this skill whenever I ask you to research, outline, write, or
# revise any video script". One row, EVERY channel, placed right under the always row.
if 'idea' in stages or has(r'\b(scripts?|scriptwrit\w*|narration|outlines?|rewrit\w*|revis\w*|full draft|hook (angle|line|sentence)s?|research (bullets|notes)|sounds? like (an? )?ai|robotic|punchier)\b|\[tone:'):
    lines.insert(2, '• SCRIPT RULE, every channel (owner 2026-12-26, CLAUDE.md "MANDATORY SCRIPT RULE"): load skill human-retention-scriptwriter FIRST; its nine sections are hard rules. '
                 'A topic or research bullets WITHOUT the words FULL DRAFT: answer ONLY the one-sentence ending payoff + three hooks under 12 words (paradox, high-stakes action, secret or mistake) + '
                 'the BUT / THEREFORE skeleton with Chekhov\'s prop and the human mirror, then stop. After his pick or FULL DRAFT: three lines a beat ([VISUAL], [SFX], AUDIO), 155 spoken words a minute '
                 '(45 to 50 s = 115 to 130 words, 60 s = 145 to 155), draft and destroy (cut 15 %), then `python tools/qa_human_script.py docs/<video>/script_human.md` must print RESULT: PASS; show only '
                 'Draft 2 with the word count, the runtime and the checklist. Truth, reverence and the sound rules hold the edge (skill section 12); on Jobs / Hard to Fathom / Stickman that channel\'s '
                 'own rate and length numbers stay.')
if x3d and re.search(r'full[- ]?(size|render|quality|version|animation)|re-?render|render (it|the|my)|on (my|this|the) pc', p):
    lines.append('PC FULL-SIZE FINAL: run the /render-pc command (.claude/commands/render-pc.md → tools/x3d_render_pc.sh <video>); "boat/ship video" = schenectady. In the cloud it cannot use the PC: say so and point to /render-pc.')
if not (x3d or jobs or stick) and re.search(r'\b(upload|title|description|pinned|playlist|series|season|growth|grow|subscri\w*|packag\w*|post(s|ing)?|sound|music|score|mix|brand|sting|signature|top channel)\b', p):
    lines.append('• growth/sound/upload: skill channel-growth (SOUND_UPGRADE.md levels; SoundKit / music_carve.py / make_score_plan.py opt-in; PACKAGING_CHECKLIST.md → `python3 tools/make_srt.py` + `python3 tools/qa_package.py docs/<video>/youtube.md` no FAIL; SERIES_FORMATS.md; PLAN_90_DAYS.md)')
if not (x3d or jobs or stick) and 'idea' not in stages and re.search(r"\b(story ?telling|storyteller|beat sheet|beats\.md|but ?/ ?therefore|and[- ]then|stakes|preachy|reads like a list|weak ending|ending (is|feels) weak|over-?narrat\w*|show,? don'?t tell|the story (is|feels|drags|makes|doesn))", p):
    lines.append('• story: skill christian-storytelling-master (the beat sheet docs/<video>/beats.md and `python tools/qa_story.py <video>`: the hook, BUT / THEREFORE links, a want and a stake, four fields a beat, rhythm and payoffs, the answer as the last line)')
if re.search(r"\b(clear|clearer|clarity|unclear|confus\w*|understand\w*|make sense|makes sense|explain\w*|explanation|depict\w*|comparison|analogy|metaphor|i don'?t get|what is this|who is that|lost|follow)\b", p):
    lines.append('• clarity (any channel): skill clarity-master (`python tools/qa_clarity.py script|plan|draft <video>`: a score out of 100 with three strangers, the map of unclear moments, the repair ladder; a clarity fix never flattens the video)')
if not (x3d or jobs or stick) and re.search(r'\b(dynamic|energy|sequences?|camera plan|camera score)\b', p):
    lines.append('• camera: skill shot-design (`python tools/camera_pick.py plan <video>`, references/SEQUENCES.md, DYNAMIC_WITH_REVERENCE.md, CAMERA_FOR_UNDERSTANDING.md; `python tools/qa_cine.py plan <video>`)')
if ambiguous_new:
    lines.append('NOTE: "new channel" can mean the JOBS channel (2026-12-12) or the 3D EXPLAINER channel (2026-12-14, skill zack-style-3d) — decide from the conversation.')
lines.append('On this PC run Python as `python` with PYTHONUTF8=1 (where a row says `python3`, read `python`).')
lines.append('Only what the moment needs — but never skip a row that applies. Fix rule-following mistakes without asking the owner.')
print(json.dumps({'hookSpecificOutput': {'hookEventName': 'UserPromptSubmit', 'additionalContext': '\n'.join(lines)}}))
