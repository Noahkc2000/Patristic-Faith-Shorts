"""SELF-TEST of the skill router (.claude/hooks/skill_router.py) with sample owner messages (Ultra T33).
    python tools/qa_router.py [--say]
Each message is given to the hook exactly as the app gives it (JSON on stdin, no session id, so nothing is remembered or
written). Expected: silent, or the right CHANNEL and the right STAGE rows."""
import json, os, subprocess, sys

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOOK = os.path.join(ROOT, '.claude', 'hooks', 'skill_router.py')
say = '--say' in sys.argv
CH = {'christian': 'CHRISTIAN "LAMPSTAND"', 'jobs': 'JOBS CHANNEL', '3d': 'HARD TO FATHOM', 'stick': 'STICKMAN'}
ST = {'idea': '• idea/script:', 'voice': '• voice/timings:', 'build': '• build/fix:', 'qa': '• render/QA/deliver:', 'thumb': '• thumbnail:', 'ref': '• video reference:',
      'numbers': '• the numbers came in:', 'growth': '• growth/sound/upload:', 'story': '• story:', 'script': '• SCRIPT RULE, every channel'}
# (message, channel or None for silent, stages that MUST be there, stages that must NOT, extra text that must be there)
CASES = [
    ('make the video for idea 51', 'christian', ['idea', 'build', 'qa'], [], ['BUILD_CHECKLIST', 'ANIMATIC FIRST', 'hook_lab']),
    ("here's the mp3 for the bury script", 'christian', ['voice'], [], ['take_picker']),
    ("fix Jesus's hands at 0:42 in the forgive video", 'christian', ['build'], ['numbers'], ['Lampstand']),
    ('render the final and send it', 'christian', ['qa'], ['idea'], ['qa_golden']),
    ('make a thumbnail for the goliath video', 'christian', ['thumb'], [], []),
    ('I filmed myself doing the kneel, here is my clip for the scene', 'christian', ['ref'], [], []),
    ('write a script about why Jesus cursed the fig tree', 'christian', ['idea'], ['story'], ['cold_reader', 'christian-storytelling-master', 'qa_story', 'beats.md']),
    ('the story of the cana video feels preachy and the ending is weak', 'christian', ['story'], ['idea'], ['christian-storytelling-master', 'qa_story']),
    ('jobs channel: the story feels preachy, fix the script', 'jobs', ['idea'], ['story'], []),
    ('is the faith video clear enough to understand', 'christian', [], [], ['clarity-master', 'qa_clarity']),
    ('write the script for the next video', 'christian', ['idea'], [], ['clarity-master', 'camera_pick']),
    ('make the camera more dynamic in the cana video', 'christian', ['build'], [], ['shot-design', 'qa_cine']),
    ('what does this error in my settings mean', None, [], [], []),
    ('how do skills work', None, [], [], []),
    ("what's the weather like today", None, [], [], []),
    ('for the jobs channel, write a script about the chimney sweep', 'jobs', ['idea'], [], []),
    ('animate a scene about a coal miner', 'jobs', ['build'], [], []),
    ('hard to fathom: new video idea about the tanker', '3d', ['idea'], [], []),
    ('3d video channel: render the full size version on my pc', '3d', ['qa'], [], ['/render-pc']),
    ('linchpin boat video re-render', '3d', ['qa'], [], []),
    ('stickman video about the heist', 'stick', [], [], []),
    ('can you check the draft and fix the camera angles', 'christian', ['build', 'qa'], [], ['OWNER_EYE']),
    ('give me the title and description for upload of the santa short', 'christian', ['growth'], [], []),
    ('here are my numbers for the joseph short: 70% stayed to watch', 'christian', ['numbers'], ['build'], ['retention_sheet']),
    ('the retention curve for the forgive video dropped at 16 seconds', 'christian', ['numbers'], ['build'], ['yt_stats']),
    ("let's plan the next video about Peter walking on water", 'christian', ['idea'], [], ['voice_sheet']),
    ('make the joseph map more detailed', 'christian', ['build'], [], []),
    ("at 0:35 fix the father's hand and make sure the window looks right in the nicholas video", 'christian', ['build'], [], ['owner-brief', 'asks.py', 'phone-screen']),
    ('render the draft of the baptism video and check it', 'christian', ['qa'], [], ['qa_phone', 'fresh-eyes', 'review_pack']),
    ('whats the best engaging thumbnail for the furnace video', 'christian', ['thumb'], [], ['thumbnail-lab', 'thumb_lab.py']),
    ('The session "Baptism video" you started (local_x) finished a turn. Its Claude Code session is y. It reported: the video draft is rendered, fix the hand at 0:12 <side-sessions-event>none working</side-sessions-event>', None, [], [], []),
    ('<system-reminder>\nLinked sessions now: baptism-video-script-for = local_x (idle); thumb-lab = local_y\n</system-reminder>\n\ndo whatever else you need without my permission i trust you', None, [], [], []),
    ('Another Claude session sent a message:\n<agent-message from="a1">\n[Subagent hand-back] fix the hand in the video draft and render it</agent-message>', None, [], [], []),
    ('give me a new video idea that opens with a question for the christian channel', 'christian', ['idea'], [], ['instant-question', 'qa_question']),
    # 2026-12-26, the script rule (skill human-retention-scriptwriter): one row on every channel, none on picture work
    ('write a script about the widow and her two coins', 'christian', ['idea', 'script'], [], ['human-retention-scriptwriter', 'qa_human_script', 'FULL DRAFT']),
    ('revise the narration of the cana video, it sounds like AI', 'christian', ['script'], [], ['human-retention-scriptwriter']),
    ('jobs channel: outline a script about the lamplighter', 'jobs', ['script'], [], ['human-retention-scriptwriter']),
    ('hard to fathom: write the script for the tanker video', '3d', ['script'], [], ['human-retention-scriptwriter']),
    ('stickman video script about the heist', 'stick', ['script'], [], ['human-retention-scriptwriter']),
    ("fix the father's hand at 0:35 in the nicholas video", 'christian', ['build'], ['script'], []),
    ('render the draft of the furnace video', 'christian', ['qa'], ['script'], []),
    # the owner's own message of 2026-12-26: a long pasted rule text that says "stickman/2D rigs" far down is NOT the Stickman channel
    ('create a scriptwriting skill file and enforce it whenever i ask you to write or revise any video script. ' + 'every beat connects with but or therefore. ' * 60
     + 'give characters lively idle personality so stickman/2d rigs feel alive rather than stiff mannequins.', 'christian', ['script'], [], ['human-retention-scriptwriter']),
    ('here is a long note. ' * 90 + 'make all of this into a video for the stickman channel', 'stick', [], [], []),
]
passed, fails = 0, []
for msg, ch, need, forbid, extra in CASES:
    r = subprocess.run([sys.executable, HOOK], input=json.dumps({'prompt': msg}), capture_output=True, text=True, encoding='utf-8', errors='replace')
    out = ''
    if r.stdout.strip():
        try:
            out = json.loads(r.stdout)['hookSpecificOutput']['additionalContext']
        except Exception:
            out = 'BAD JSON: ' + r.stdout[:120]
    why = []
    if ch is None:
        if out:
            why.append('should be silent')
    else:
        if not out:
            why.append('said nothing')
        else:
            head = out.split('\n')[0]
            if CH[ch] not in head:
                why.append(f'wrong channel ({head[:90]})')
            for c2, name in CH.items():
                if c2 != ch and name in head.split(' — ')[1].split('rules OFF')[0] and c2 != 'stick':
                    pass
            why += [f'no {s} row' for s in need if ST[s] not in out]
            why += [f'has a {s} row' for s in forbid if ST[s] in out]
            why += [f'does not name {e}' for e in extra if e not in out]
    if r.returncode != 0:
        why.append(f'the hook crashed: {r.stderr[-160:]}')
    if why:
        fails.append(f'"{msg}": ' + '; '.join(why))
    else:
        passed += 1
    if say:
        print(f'--- {msg}\n' + (out[:420] if out else '(silent)'))
for f in fails:
    print('FAIL  ' + f)
print(f'ROUTER: {"FAIL" if fails else "PASS"}  {passed + len(fails)} messages, {len(fails)} wrong')
sys.exit(1 if fails else 0)
