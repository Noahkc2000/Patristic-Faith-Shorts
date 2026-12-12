#!/usr/bin/env python3
"""SKILL ROUTER — UserPromptSubmit hook (.claude/settings.json). Owner 2026-12-10: "i want to make sure all things within all
the skills are being used when needed in all my videos." On every owner message it works out (1) is this video work,
(2) which channel, (3) which stage(s), and hands Claude the exact skills / commands / tools to load for those stages from
docs/VIDEO_PIPELINE.md, so nothing gets skipped. Silent for messages that are not about making or fixing a video.
Test by hand: echo '{"prompt":"make the video for idea 51"}' | python3 .claude/hooks/skill_router.py"""
import json, re, sys

try:
    prompt = (json.load(sys.stdin).get('prompt') or '')
except Exception:
    sys.exit(0)
p = prompt.lower()

VIDEO = r'\b(video|short|shorts|script|scene|shot|render|re-?render|animation|animate|voice ?over|vo\b|thumbnail|banner|hook|draft|caption|episode|idea|story|clip|mp3|frame|0:\d\d|map|route|torch|walking)'
if not re.search(VIDEO, p):
    sys.exit(0)
# questions about the system itself (skills, hooks, settings) are not video work
if re.search(r'\b(skill|skills|hook|hooks|command|commands|settings|setup)\b', p) and not re.search(r'\b(make|build|render|fix|create|write)\b.*\b(video|short|scene|script)\b', p):
    sys.exit(0)

stick = bool(re.search(r'stick ?man|other channel|told by noah|second channel|doodle folk', p))
jobs = bool(re.search(r'jobs? channel|fable channel|third channel|new channel|twistale|\bjobs\b', p))
ch = ('JOBS CHANNEL (twist fables) — Christian + Stickman rules OFF' if jobs else
      'STICKMAN ("Told by Noah") — Christian-channel rules OFF' if stick else 'CHRISTIAN (Apostolic / Patristic Faith Animated)')

stages = []
def has(rx): return re.search(rx, p) is not None
new_video = has(r'\b(new video|make (a|the|this|my)? ?(video|short)|create (a|the)? ?(video|short)|idea|script|write)\b')
if new_video: stages.append('idea')
if has(r'\bmp3|voice ?over|\bvo\b|elevenlabs|recorded|record(ing)?\b'): stages.append('voice')
if new_video or has(r'\b(fix|change|redo|scene|shot|angle|camera|background|set|sky|tree|mountain|tomb|arm|hand|face|expression|pose|walk|prop|holding|light)'):
    stages.append('build')
if new_video or has(r'\b(render|re-?render|draft|final|deliver|master|send)\b'): stages.append('qa')
if has(r'\bthumbnail|banner|profile pic'): stages.append('thumb')
if has(r'\b(film(ed)?|phone (video|clip)|acted|act it out|my clip)\b'): stages.append('ref')
if not stages: stages = ['build', 'qa']

C = {
 'base': 'HOOK_MASTER_SKILL.md (print the [3-SECOND HOOK AUDIT] first) · docs/RULES_CURRENT.md · skill apostolic-shorts (+ LESSONS.md)',
 'idea': 'skill retention-script (last line first, but/therefore chain, retention map; score with `python3 tools/qa_script.py <script.txt> --answer "…"` ≥ 85, no FAIL) · /engage (docs/CHANNEL_DIRECTION.md, ENGAGEMENT_TOOLBOX + PLAYBOOK, docs/engagement_log.md) · skill swipe-stopper + `python3 tools/pick_opener.py --type <t>` · CLARITY_PASS.md + the four aims + High-Intrigue standards · length 30–55 s',
 'voice': 'tools/stt.py → tools/tighten_vo.py → tools/qa_pacing.py → tools/lipsync.sh (only the speaking character moves)',
 'build': 'skill shot-design (coverage, OTS both ways, angles by meaning) · skill staging-logic (facing = travel direction, people where they really are, show the named speaker, bases on columns, fill the frame, audit reused components) · skill tool-handling (hands computed FROM the tool, sized to the hands, low benches, TOOL_CARDS.md) · skill illustrated-maps for any map/route · skill object-truth (OBJECT CARD per object) · skill scene-detail + src/lore/ · skill painted-light (colour-key line, qa_values squint test) · skills animation-physics (04 HOLDING for every hand) + biomechanical-acting · skill motion-lab (chainAt for anything hanging, SubframeBlur on fast moves) · SceneWrapper + CharacterRig (holy guard) · skill viral-polish (safe zones, muted bg / vivid focal, LoopWhip) · Stylized 3D + BLENDER_PRO_PIPELINE.md for Blender',
 'qa': 'AUTO-QA runs tools/qa_all.py after every render (bash tools/render_qa.sh for background renders) · skill frame-critic 12-point review on full-size stills · staging-logic §8 + tool-handling §5 checklists · /physics-audit · animation-physics 06_CHECKLIST · director pass (apostolic-shorts §2.4) · CLARITY_PASS on the draft · master → `qa_all.py --final --scenes …` · log docs/opener_log.md + docs/engagement_log.md · "Caught and fixed" list',
 'thumb': 'apostolic-shorts references/THUMBNAILS.md + src/components/ThumbKit.tsx (≤ 3 words, one lit face, no Orthodox cross, arms/props check at full size)',
 'ref': '/act-it-out (tools/ref_motion.py → refAt in src/engine/RefMotion.ts; ikLimited + reverence guard still win)',
}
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
 'base': 'skill jobs-channel (SKILL.md + LESSONS.md; it lists the shared tools/skills it borrows) — Christian + Stickman RULES do not apply',
 'idea': 'jobs-channel references/STORY_FORMULA.md (idea test, 5-part machine, last line first) · skill retention-script (`python3 tools/qa_script.py <script.txt> --answer "…"` ≥ 85) · skill swipe-stopper + `python3 tools/pick_opener.py --type story --log jobs_channel/opener_log.md`',
 'voice': 'tools/stt.py → tools/tighten_vo.py → tools/qa_pacing.py → tools/lipsync.sh (only the speaking character moves) · jobs-channel TEXT_AND_SOUND §2',
 'build': 'jobs-channel CRISP_MOTION.md (★ every action) + CHARACTER_BIBLE.md + VISUAL_STYLE.md + CAMERA_AND_EDIT.md · skills animation-physics (04 HOLDING) + biomechanical-acting + motion-lab + tool-handling + object-truth + staging-logic + shot-design + scene-detail + painted-light · jobs-channel FROM_CHRISTIAN_CHANNEL.md lessons',
 'qa': 'bash tools/render_qa.sh (AUTO-QA) · jobs-channel QA_CHECKLIST.md + CRISP_MOTION §0 ban list · skill frame-critic · qa_all.py --final · log jobs_channel/opener_log.md + video_log.md · "Caught and fixed" list',
 'thumb': 'jobs-channel TEXT_AND_SOUND §1 colours/fonts (our own look; never the reference channel layout)',
 'ref': '/act-it-out (tools/ref_motion.py → RefMotion.ts) — jobs-channel CRISP_MOTION §10',
}
M = J if jobs else S if stick else C
lines = [f'SKILL ROUTER (docs/VIDEO_PIPELINE.md) — channel: {ch}. Load these BEFORE working; say which you loaded:',
         f'• always: {M["base"]}']
names = {'idea': 'idea/script', 'voice': 'voice/timings', 'build': 'build/fix', 'qa': 'render/QA/deliver', 'thumb': 'thumbnail', 'ref': 'video reference'}
for s in dict.fromkeys(stages):
    lines.append(f'• {names[s]}: {M[s]}')
lines.append('Only what the moment needs — but never skip a row that applies. Fix rule-following mistakes without asking the owner.')
print(json.dumps({'hookSpecificOutput': {'hookEventName': 'UserPromptSubmit', 'additionalContext': '\n'.join(lines)}}))
