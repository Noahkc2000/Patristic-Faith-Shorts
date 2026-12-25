#!/usr/bin/env python3
"""AUTO QA AFTER EVERY RENDER — PostToolUse hook on Bash (.claude/settings.json). Owner 2026-12-10: "can you make it where
you check and fix mistakes and make tweaks along the way?" — so no render or master ever goes unchecked.

  * a foreground `npx remotion render <Comp> out.mp4 …`  → runs tools/qa_all.py on out.mp4 (QUICK when --frames is set or the
    clip is < 12 s, FULL otherwise) and hands the summary back to Claude, who must fix every FAIL before moving on;
  * a master script (master_*.sh / finish_video.sh)        → qa_all.py --final on the mastered file (adds loudness);
  * a BACKGROUND render (run_in_background)                → a reminder to use tools/render_qa.sh (render + QA in one job, so
    the QA result arrives with the completion notice) or to run qa_all.py when it finishes;
  * commands that already go through render_qa.sh / qa_all.py are left alone; stills are ignored.
Silent for every other command. Never blocks anything; it only adds context."""
import json, os, re, shlex, subprocess, sys, time

try:
    data = json.load(sys.stdin)
except Exception:
    sys.exit(0)
if data.get('tool_name') != 'Bash':
    sys.exit(0)
ti = data.get('tool_input') or {}
cmd = ti.get('command') or ''
if not cmd or 'render_qa.sh' in cmd or 'qa_all.py' in cmd:
    sys.exit(0)

root = os.environ.get('CLAUDE_PROJECT_DIR') or data.get('cwd') or os.getcwd()
is_render = re.search(r'remotion\s+render\b', cmd) is not None
is_master = re.search(r'(master_\w+\.sh|finish_video\.sh)', cmd) is not None
if not (is_render or is_master):
    sys.exit(0)


def say(text):
    print(json.dumps({'hookSpecificOutput': {'hookEventName': 'PostToolUse', 'additionalContext': text}}))
    sys.exit(0)


if ti.get('run_in_background'):
    say('AUTO-QA: this render runs in the background, so nothing has checked it yet. When it finishes, run '
        '`python tools/qa_all.py <out.mp4>` (add --quick for a segment, --final after mastering) and FIX every FAIL before '
        'going on. Next time start background renders with `bash tools/render_qa.sh <Comp> <out.mp4> [remotion args]` so the '
        'check runs by itself and its result arrives with the completion notice.')

try:
    toks = shlex.split(cmd.replace('\n', ' '))
except ValueError:
    toks = cmd.split()
vids = [t for t in toks if re.search(r'\.(mp4|mov|webm)$', t, re.I)]
if not vids:
    sys.exit(0)
# render: the output is the first video path after "render"; master: the second video argument (IN OUT) or the last one
target = None
if is_render:
    i = toks.index('render') if 'render' in toks else 0
    after = [t for t in toks[i + 1:] if re.search(r'\.(mp4|mov|webm)$', t, re.I)]
    target = after[0] if after else None
else:
    target = vids[1] if len(vids) >= 2 else vids[-1]
if not target:
    sys.exit(0)
path = target if os.path.isabs(target) else os.path.join(root, target)
if not os.path.exists(path) or time.time() - os.path.getmtime(path) > 1800:
    sys.exit(0)  # the command failed or wrote somewhere else — the command's own output says so

args = [sys.executable, os.path.join(root, 'tools/qa_all.py'), path]
if is_master:
    args.append('--final')
elif '--frames' in cmd:
    args.append('--quick')
try:
    r = subprocess.run(args, capture_output=True, text=True, timeout=840, cwd=root, encoding='utf-8', errors='replace',
                       env=dict(os.environ, PYTHONUTF8='1'))
    out = (r.stdout or '') + (r.stderr or '')
except subprocess.TimeoutExpired:
    say(f'AUTO-QA: qa_all.py timed out on {target}; run it by hand.')
summary = out.strip()
if len(summary) > 3200:
    summary = summary[:1200] + '\n…\n' + summary[-1900:]
head = ('AUTO-QA ran by itself on ' + target + '. FIX every FAIL now (and every WARN that is a real mistake — look at the stills '
        'and plots), re-render ONLY the changed frames, splice, and let this check run again. Do not ask the owner about fixes '
        'that follow existing rules; list what you caught and fixed when you deliver.\n')
say(head + summary)
