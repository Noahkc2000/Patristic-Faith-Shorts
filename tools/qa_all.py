#!/usr/bin/env python3
"""ONE-SHOT QA — runs every automatic check that fits a render and prints one short table (owner 2026-12-10: "check and fix
mistakes and make tweaks along the way" — so checks run by themselves after every render; see the AUTO-QA block in CLAUDE.md).

  python3 tools/qa_all.py out/moment_v4.mp4                       # picks the checks by itself
  python3 tools/qa_all.py out/seg.mp4 --quick                     # a re-rendered segment: motion + picture only
  python3 tools/qa_all.py final.mp4 --final --scenes src/moment/MomentScenes.tsx --words src/data/moment_words.json

Mode (auto): a clip under 12 s = QUICK (segment), otherwise FULL; --final adds audio. Checks:
  QUICK  qa_motion (pops, un-eased moves, jitter, snaps, frozen) · qa_frames (picture/proportion) · qa_video (static, crossfades)
  FULL   + qa_ui_zone (words under YouTube's title/buttons) + qa_shots (coverage; Christian channel) + qa_retention (words json found by name) + qa_first2s (frame-0 thumbnail
         test, headline, motion/sound/first word in 0–2 s) + code checks if --scenes
         (qa_pose, qa_lipsync, code_check)
  FINAL  + qa_audio (when the mix stems exist) + loudness (−14 LUFS ±1, TP ≤ −1)
  --comp <CompId> (FULL/FINAL)  + RIG AUDIT: probe_scene.mjs + qa_rig.mjs (elbows in the torso, chicken wings, crossed forearms,
         props / people / captions painted over a face, rows, twin poses) with evidence pictures in out/qa/<Comp>_rig/
The full log goes to out/qa/<video>_<time>.txt. Exit 1 if any check FAILS. It edits no code and no video (--final writes one
new file, <final>_upload.mp4, the copy to upload): Claude reads the
result, fixes, re-renders only the changed frames, and runs it again.
"""
import argparse, glob, json, os, re, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ap = argparse.ArgumentParser()
ap.add_argument('video')
ap.add_argument('--quick', action='store_true')
ap.add_argument('--full', action='store_true')
ap.add_argument('--final', action='store_true')
ap.add_argument('--words', default=None)
ap.add_argument('--scenes', default=None, help='scene .tsx file(s), comma-separated, for the code checks')
ap.add_argument('--audio-prefix', default=None, help='stem prefix for qa_audio (out/<prefix>_stem_vo.wav)')
ap.add_argument('--shake', default='', help='passed to qa_motion: deliberate impact times (s)')
ap.add_argument('--freeze', default='', help='passed to qa_motion: deliberate freeze ranges')
ap.add_argument('--comp', default=None, help='composition id: also run the RIG AUDIT (tools/probe_scene.mjs + qa_rig.mjs) — elbows, crossed forearms, things painted over faces, rows')
ap.add_argument('--cap-band', default=None, help='caption band rows for qa_retention (default = the y 62–72 %% standard; Christian-channel videos: auto = every band)')
a = ap.parse_args()
os.chdir(ROOT)
v = a.video
if not os.path.exists(v): sys.exit(f'qa_all: no such file {v}')

def probe():
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', v], capture_output=True, text=True)
    j = json.loads(r.stdout or '{}')
    return float(j.get('format', {}).get('duration', 0)), any(s.get('codec_type') == 'audio' for s in j.get('streams', []))
dur, has_audio = probe()
mode = 'final' if a.final else 'quick' if a.quick else 'full' if a.full else ('quick' if dur < 12 else 'full')
base = os.path.splitext(os.path.basename(v))[0]
name = re.sub(r'(_v\d+(_\d+)?|_final|_draft|_seg\w*|_master\w*)+$', '', base)
stick = 'stick' in v.lower() or os.path.exists(f'src/stickman/{name}')
# 2026-12-16 (retention max): Christian-channel videos have docs/<name>/. For them only: captions are searched in every
# band (CAP_BAND=auto — the hook caption sits at 38-45 %, the standing captions at 62-72 %) and, when
# docs/<name>/hook_plan.json exists, qa_first2s also prints the 0-7 s HOOK SCORECARD. Jobs / Hard to Fathom (3D) / Stickman unchanged.
christian = not stick and os.path.isdir(f'docs/{name}') and not os.path.isdir(f'jobs_channel/{name}')
plan = f'docs/{name}/hook_plan.json' if christian and os.path.exists(f'docs/{name}/hook_plan.json') else None
cap_band = a.cap_band or ('auto' if christian else '1150,1420')

words = a.words
if not words and mode != 'quick':
    for cand in (f'src/data/{name}_words.json', f'src/data/stick_{name}_words.json', f'src/stickman/{name}/words.json'):
        if os.path.exists(cand): words = cand; break

checks = []   # (label, cmd, env)
skips = []    # (label, 'SKIP', reason): a row whose tool or input file is missing says so, it never crashes and never fails
NOTE_ONLY = ('values, tall frame', 'thumbnail')   # rows that are a reason to LOOK: a miss (or a crash) is a WARN, never a FAIL
mo = ['python3', 'tools/qa_motion.py', v, '--plot', f'out/qa/{base}_motion.png']
if a.shake: mo += ['--shake', a.shake]
if a.freeze: mo += ['--freeze', a.freeze]
# (2026-12-21) with --comp the rig probe records the camera the scene really used and every kit text: the motion check then
# runs AFTER the probe and reads it (--probe), so a flickering fire or a landing word is not called a camera jump.
if not (a.comp and mode in ('full', 'final') and not stick): checks.append(('motion', mo, None))
checks.append(('frames', ['python3', 'tools/qa_frames.py', v], None))
if dur >= 5: checks.append(('static/crossfade', ['python3', 'tools/qa_video.py', v], None))
# the first 2 seconds (2026-12-10: stayed % stuck at 55–65 %) — frame-0 thumbnail test, headline, motion, sound, first word.
# A segment counts only if it starts at frame 0 (its name has 'hook' or it is the full video).
if mode in ('full', 'final') or 'hook' in base:
    checks.append(('first 2 s', ['python3', 'tools/qa_first2s.py', v] + (['--words', words] if words else []) + (['--plan', plan] if plan and words else []), None))
# THE OPENING GATE (owner 2026-12-21: "aim for or exceed the goal of each intro being engaging"): a Christian video with a hook
# plan is not delivered until its first second is checked against the pixels AND judged VERY ENGAGING by eye
# (docs/<video>/hook_verdict.json). Skill: swipe-stopper references/OPENING_GATE.md. Older videos with no hook plan are unchanged.
# EVENT SIZE (2026-12-21, the Six Proofs, proof 1): how much of the frame the WORLD moves through in the first second, camera and
# words taken out. A WARN and a number for the opener log, never a FAIL: on our six measured videos a bigger movement did not
# go with more viewers staying (docs/research/2026-12-21_GREAT_STORY_ANIMATION.md section 6).
if mode in ('full', 'final') and not stick:
    checks.append(('event size', ['python3', 'tools/qa_event.py', v, '--map', f'out/qa/{base}_event_map.png'], None))
if mode in ('full', 'final') and plan:
    checks.append(('opening gate', ['python3', 'tools/qa_opening.py', v, '--name', name], None))
if mode in ('full', 'final'):
    # owner 2026-12-12 (Forgive v6): a key prop's writing sat under YouTube's title/buttons and every check passed —
    # read the words on screen and flag any in the bottom 22 % / right 15 % (both channels)
    checks.append(('UI zones', ['python3', 'tools/qa_ui_zone.py', v] + (['--prints', f'docs/{name}/phone_prints.json'] if os.path.exists(f'docs/{name}/phone_prints.json') else []), None))   # 2026-12-29: old prints shown as proof
    # owner 2026-12-23 (Nicholas): "whenever they are outside the floor seems to be flashing". Two surfaces at one height: the
    # whole floor jumped brighter for single frames and every other check passed. A part of the picture that flashes for one
    # frame and comes back, three times or more in a shot, is a FAIL (both channels). tools/qa_flicker.py --self-test (8 checks).
    checks.append(('flicker', ['python3', 'tools/qa_flicker.py', v, '--sheet', f'out/qa/{base}_flicker.jpg'], None))
    # COLOUR ARC (Ultra T21): only when the video HAS a colour script (docs/<video>/colour_script.json, from
    # src/engine/light/ColourScript.ts scriptJson). Then the picture must follow it: strict, a miss is a FAIL.
    cs = next((c for c in [f'docs/{name}/colour_script.json', f'docs/{base}/colour_script.json'] if os.path.exists(c)), None)
    if cs and not stick: checks.append(('colour arc', ['python3', 'tools/qa_hue.py', v, '--script', cs, '--strict', '--barcode', f'out/qa/{base}_barcode.png'], None))
    # VALUES, TALL FRAME (2026-12-24, worlds): even walls, value range, dark share, an empty bottom third. A note, never a FAIL: the
    # limits were tuned on the same four videos they were tried on (docs/research/TOPTIER_2026-12/merge/05_verify.md).
    if christian and os.path.exists('tools/qa_values.py'):
        checks.append(('values, tall frame', ['python3', 'tools/qa_values.py', v, '--tall', '--every', '1.5'], None))
    elif christian: skips.append(('values, tall frame', 'SKIP', 'tools/qa_values.py is missing'))
    if not stick: checks.append(('shots', ['python3', 'tools/qa_shots.py', v, '--sheet', f'out/qa/{base}_shots.png'], None))
    checks.append(('retention', ['python3', 'tools/qa_retention.py', v] + ([words] if words else []) + (['--plan', plan] if plan and words else []), {'CAP_BAND': cap_band}))
    for sc in [s for s in (a.scenes or '').split(',') if s]:
        checks.append((f'code {os.path.basename(sc)}', ['python3', '.claude/hooks/code_check.py', '--file', sc], None))
        if not stick:
            checks.append((f'pose {os.path.basename(sc)}', ['npx', '--yes', 'tsx', 'tools/qa_pose.ts', sc], None))
            checks.append((f'lipsync {os.path.basename(sc)}', ['python3', 'tools/qa_lipsync.py', sc], None))
if a.comp and mode in ('full', 'final') and not stick:
    # 2026-12-18 (Ultra T09/T32): look at the SOLVED rig — where elbows really ended up, what is painted over each face
    checks.append(('rig probe', ['node', 'tools/probe_scene.mjs', a.comp, '--every', '3'], {'GL': os.environ.get('GL', 'angle')}))
    checks.append(('rig audit', ['node', 'tools/qa_rig.mjs', f'out/qa/{a.comp}_probe.json', '--evidence', '8'], {'GL': os.environ.get('GL', 'angle')}))
    checks.append(('motion', mo + ['--probe', f'out/qa/{a.comp}_probe.json'], None))
    # WALK AUDIT (Ultra T13): planted feet must not slide in the finished picture; step length and rhythm must be human
    checks.append(('walk audit', ['npx', '--yes', 'tsx', 'tools/qa_walk.ts', f'out/qa/{a.comp}_probe.json'], None))
    # the finger counter (Ultra T10): opens the rendered picture of every true hand - covered fingers, mittens, hands off their object
    checks.append(('finger counter', ['node', 'tools/qa_fingers.mjs', a.comp, '--scale', '1', '--every', '45', a.comp], {'GL': os.environ.get('GL', 'angle')}))
    # CAMERA PLAN (Ultra T23): the probe run also recorded the 3D camera on every frame. Build the shot table from it (or use the
    # one the video keeps by hand in docs/<video>/shots*.json) and run continuity, the camera language card and eye trace.
    checks.append(('camera plan', ['python3', 'tools/qa_camera_plan.py', v, '--comp', a.comp, '--name', name], None))
    # TEXT SIZE (Ultra T25): the probe run also recorded every words-kit text (job, box, cap height). Readable on a phone, in the
    # safe part of the frame, off faces, at most two fresh things besides the caption. A video without the kit prints SKIP.
    checks.append(('text size', ['python3', 'tools/qa_text_size.py', f'out/qa/{a.comp}_probe.json'], None))
    # ACTING SHARE (2026-12-21, the Six Proofs, proofs 2 and 3): the rig audit finds a WRONG arm; this counts DULL ones. Share of
    # screen time the main person's hands do nothing, shots with hands clasped at the waist, school-photo shots. WARN only.
    checks.append(('acting share', ['python3', 'tools/qa_acting.py', f'out/qa/{a.comp}_probe.json'], None))
    # FIRST CUT (2026-12-24): does the first cut keep the person we opened on? When the picture cannot say (a 2D opening, no
    # camera in the probe) the shot table answers. "NOT MEASURED in the picture" stays a WARN row, never a pass.
    if christian and os.path.exists('tools/qa_firstcut.py'):
        fc = ['python3', 'tools/qa_firstcut.py', f'out/qa/{a.comp}_probe.json'] + (['--words', words] if words else [])
        if os.path.exists(f'docs/{name}/shots.json'): fc += ['--plan', f'docs/{name}/shots.json']
        checks.append(('first cut', fc, None))
elif mode in ('full', 'final') and not stick and __import__('glob').glob(f'docs/{name}/shots*.json'):
    # no --comp given, but the video keeps a shot table by hand: the camera checks still run on it
    checks.append(('camera plan', ['python3', 'tools/qa_camera_plan.py', v, '--name', name], None))
# UPLOAD FILE (2026-12-24): the renderer's colour labels are never the ones YouTube asks for. This makes <final>_upload.mp4, or makes it
# again when it is not this final (every frame is compared); it writes nothing when a right one is there. It stands before the phone row,
# which looks for that file.
if mode == 'final' and not stick and os.path.exists('tools/phone_view.py'):
    checks.append(('upload file', ['python3', 'tools/phone_view.py', v, '--upload'], None))
# PHONE (2026-12-24, skill phone-screen): what an iPhone covers, cuts off or makes too small (tools/phone/geometry.py, a model of the
# YouTube app checked against two published iPhone readings). FAIL: half a letter covered or cut, a word under its size floor, contrast
# under 3:1, a word moving too fast to read, a second of near black. No reader on the machine prints NOT RUN, which is shown as a WARN.
if mode in ('full', 'final') and not stick:
    if os.path.exists('tools/qa_phone.py'):
        pb = f'out/qa/{a.comp}_probe.json' if a.comp else ''
        checks.append(('phone', ['python3', 'tools/qa_phone.py', v, '--quick'] + (['--probe', pb] if pb else []), None))
    else: skips.append(('phone', 'SKIP', 'tools/qa_phone.py is missing'))
# PHONE CODE (2026-12-24): the same cover shapes read from the video's CODE (headline place, caption width, kit labels, words the probe
# cannot report). Under a second, no render. A place the code works out while it runs is NOT READ, a verse card NOT CHECKED, never a pass.
if christian and os.path.isdir(f'src/{name}') and os.path.exists('tools/qa_phone_code.py'):
    checks.append(('phone code', ['python3', 'tools/qa_phone_code.py', f'src/{name}'], None))
if mode == 'final' and has_audio:
    pfx = a.audio_prefix or name
    if os.path.exists(f'out/{pfx}_stem_vo.wav') and os.path.exists(f'out/{pfx}_fx_list.json'):
        # the story score is the channel's standard: a video that has one (docs/<name>/score_prompt.txt, or SCORE set by hand) is checked
        # with SCORE=1, or its own music fails the "sustained tones" row (Nicholas v2: FAIL here, PASS when run by hand with SCORE=1)
        sc = {'SCORE': os.environ.get('SCORE') or '1'} if (os.environ.get('SCORE') or os.path.exists(f'docs/{name}/score_prompt.txt') or os.path.exists(f'docs/{name}/music.md')) else None   # music.md (2026-12-29): a people-made track cut to the story is a score too
        checks.append(('audio', ['python3', 'tools/qa_audio.py', v, pfx], sc))
    # PHONE MIX (Ultra T30): most Shorts are heard on a phone's own speaker. When the mix stems exist, the final is run through
    # a phone model: the voice over the world, every word readable, mono safe. No stems = the row is not run (older mixes).
    if os.path.exists(f'out/{pfx}_stem_vo.wav') and os.path.exists(f'out/{pfx}_stem_fx.wav'):
        wj = f'src/data/{name}_words.json'
        checks.append(('phone mix', ['python3', 'tools/qa_phone_mix.py', v, pfx] + (['--words', wj] if os.path.exists(wj) else []), None))
    checks.append(('loudness', None, None))
if mode == 'final' and christian:
    # THUMBNAIL (2026-12-24, skill thumbnail-lab): the finished picture on YouTube's real tile sizes; also refreshes
    # docs/<video>/thumb_check.json. WARN only: seven of nine older finished thumbnails fail its title-cover row (merge/02_verify.md).
    th = f'docs/{name}/{name}_thumbnail.png'
    if not os.path.exists('tools/thumb_lab.py'): skips.append(('thumbnail', 'SKIP', 'tools/thumb_lab.py is missing'))
    elif not os.path.exists(th): skips.append(('thumbnail', 'SKIP', f'no {th} yet (skill thumbnail-lab: python tools/thumb_lab.py <final.mp4> --name {name})'))
    else: checks.append(('thumbnail', ['python3', 'tools/thumb_lab.py', '--check', th, '--name', name], None))

os.makedirs('out/qa', exist_ok=True)
log_path = f'out/qa/{base}_{time.strftime("%H%M%S")}.txt'
log = open(log_path, 'w', encoding='utf-8')
rows, problems = [], []
for label, cmd, env in checks:
    t0 = time.time()
    if label == 'loudness':
        r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', v, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
        m = re.search(r'\{[^{}]*"input_i"[^{}]*\}', r.stderr, re.S)
        if m:
            j = json.loads(m.group(0)); I, TP = float(j['input_i']), float(j['input_tp'])
            ok = abs(I + 14) <= 1 and TP <= -1
            out = f'integrated {I:.1f} LUFS, true peak {TP:.1f} dBTP (target −14 ±1, ≤ −1)'
            rows.append((label, 'PASS' if ok else 'FAIL', out)); log.write(f'== {label}\n{out}\n')
            if not ok: problems.append(f'[loudness] {out}')
        continue
    try:
        if cmd and cmd[0] in ('python3', 'python'): cmd = [sys.executable] + cmd[1:]   # Windows: 'python3' is the Store alias
        elif cmd and os.name == 'nt': cmd = [__import__('shutil').which(cmd[0]) or cmd[0]] + cmd[1:]   # Windows: npx → npx.cmd
        r = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', timeout=3000 if label == 'rig probe' else 900, env={**os.environ, 'PYTHONIOENCODING': 'utf-8', 'PYTHONUTF8': '1', **(env or {})})
        out = (r.stdout or '') + (r.stderr or ''); code = r.returncode
    except subprocess.TimeoutExpired:
        out, code = 'timed out after 15 min', 2
    log.write(f'== {label} ({time.time() - t0:.0f} s, exit {code})\n{out}\n')
    lines = [l.strip() for l in out.splitlines() if l.strip()]
    bad = [l for l in lines if re.match(r'^(FAIL|✗|❌)|\bFAIL\b', l) and 'RESULT' not in l]
    warn = [l for l in lines if re.match(r'^(WARN|⚠)', l) or (label == 'first 2 s' and re.match(r'^F\d+b?\s+WARN', l))
            or (label in ('event size', 'acting share') and re.match(r'^[EA]\d\s+WARN', l))]
    # qa_video: "H5 crossfade check (...): [32.17]" — anything but "none" is a finding
    bad += [l for l in lines if re.match(r'^H\d .*:\s*\[', l) and label.startswith('static')]
    # qa_frames: one row per sampled time with WARN <KIND> inside — group the kinds with their times
    if label == 'frames':
        kinds = {}
        for l in lines:
            m = re.match(r'^(\d+(?:\.\d+)?)\s.*?WARN', l)
            if m:
                for k in re.findall(r'WARN (\w+)', l): kinds.setdefault(k, []).append(m.group(1))
        warn += [f'WARN {k} at {", ".join(ts[:8])}{" …" if len(ts) > 8 else ""} s ({len(ts)} frames) — see the qa_frames rows in the log'
                 for k, ts in kinds.items()]
    crashed = code not in (0, 1) or 'Traceback' in out
    status = 'ERROR' if crashed else 'FAIL' if (code == 1 or bad) else 'WARN' if warn else 'PASS'
    if label in NOTE_ONLY and status in ('ERROR', 'FAIL'): status = 'WARN'
    # the verdict line wins (a line starting "SCORE n/100" or "RETENTION SCORE n/100", printed last); else the first score
    _sc = re.findall(r'(?:^|\n)\s*(?:RETENTION )?SCORE[^\d]{0,12}(\d{1,3})\s*/\s*100', out)
    _any = re.search(r'(?:score|SCORE)[^\d]{0,12}(\d{1,3})\s*/\s*100', out)
    score = _sc[-1] if _sc else (_any.group(1) if _any else None)
    note = (f'{score}/100 · ' if score else '') + (bad[0] if bad else warn[0] if warn else (lines[-1] if lines else ''))
    if crashed: note = 'the check itself crashed — see the log: ' + (lines[-1] if lines else '')
    rows.append((label, status, note[:150]))
    for l in (bad + warn)[:6]: problems.append(f'[{label}] {l[:220]}')
    if label == 'rig audit': problems += [f'[rig audit, look] {l[:220]}' for l in lines if re.match(r'^(BOARD-TILT|EMPTY-GRIP|BACK-VIEW hands):|^LOOK (WEARS|HELD)', l)]
rows += skips
if mode == 'final':   # pipeline gate (docs/VIDEO_PIPELINE.md): the logging steps that are easy to skip
    import datetime
    olog = 'docs/opener_log_stickman.md' if stick else 'docs/opener_log.md'
    today = datetime.date.today().isoformat()
    txt = open(olog).read() if os.path.exists(olog) else ''
    miss = [] if today in txt else [f'no {olog} row dated {today} (opener family for this video)']
    if not stick and os.path.exists('docs/engagement_log.md') and today not in open('docs/engagement_log.md').read():
        miss.append(f'no docs/engagement_log.md row dated {today}')
    rows.append(('pipeline logs', 'WARN' if miss else 'PASS', '; '.join(miss)[:150] or 'opener + engagement logs updated'))
    for m in miss: problems.append(f'[pipeline] WARN {m} — add it before delivering (VIDEO_PIPELINE.md C11/S8)')
if mode == 'final' and christian:
    # ERA OF THE VIDEO (2026-12-24, worlds): docs/<video>/cards.md names its period card (`ERA: <id>`), so the period was looked up
    cf = f'docs/{name}/cards.md'
    if os.path.exists(cf):
        era = re.search(r'(?m)^[\s*\-]*ERA:[\s*`]*([a-z][a-z0-9_]{2,})', open(cf, encoding='utf-8', errors='replace').read())
        rows.append(('era of the video', 'PASS' if era else 'WARN', era.group(1) if era else f'no `ERA:` line in {cf} (python tools/era_card.py find ...)'))
        if not era: problems.append(f'[era of the video] WARN no `ERA:` line in {cf}: python tools/era_card.py find "<story or year>"')
    else:
        rows.append(('era of the video', 'SKIP', f'no {cf}'))
    # PREDICTION (2026-12-24): logged before the upload? A miss is a WARN, never a FAIL, so it does not go through the loop above.
    if os.path.exists('tools/predict_log.py'):
        r = subprocess.run([sys.executable, 'tools/predict_log.py', 'has', name], capture_output=True, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONUTF8': '1'})
        rows.append(('prediction', 'PASS' if r.returncode == 0 else 'WARN', (r.stdout or '').strip()[:150]))
        if r.returncode != 0: problems.append('[prediction] WARN no prediction is logged for this video: python tools/predict_log.py add (before the upload)')
    # THE OWNER'S ASKS + FRESH EYES (2026-12-24). Two gates that read a sheet, not the picture.
    #  asks: when the owner's note on this video was turned into docs/<video>/asks_<v>.md (skill owner-brief), every ask must be
    #        closed with its proof before delivery: a FAIL here means something he asked for is still open.
    #  fresh eyes: five blind reviewers looked at the draft (skill fresh-eyes); every shared or "must" finding needs a verdict.
    #        No review at all is a WARN (older videos were made before this), an open finding is a FAIL.
    def _newest(pat):
        got = sorted(glob.glob(pat), key=os.path.getmtime)
        return got[-1] if got else None

    def _gate(label, cmd, sheet, open_msg):
        r = subprocess.run([sys.executable] + cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONUTF8': '1'})
        last = ([l for l in (r.stdout or '').splitlines() if l.strip()] or [''])[-1]
        rows.append((label, 'PASS' if r.returncode == 0 else 'FAIL', f'{os.path.basename(sheet)}: {last}'[:150]))
        if r.returncode != 0: problems.append(f'[{label}] {open_msg} ({sheet})')
    am = _newest(f'docs/{name}/asks_*.md')
    if am:
        ver = re.sub(r'^asks_|\.md$', '', os.path.basename(am))
        _gate('asks', ['tools/asks.py', 'check', name, '--version', ver], am, 'an ask of the owner is not closed with its proof')
    fm = _newest(f'docs/{name}/fresh_eyes*.md')
    if fm:
        tag = re.sub(r'^fresh_eyes_?|\.md$', '', os.path.basename(fm))
        _gate('fresh eyes', ['tools/review_pack.py', 'check', name] + (['--tag', tag] if tag else []), fm,
              'a shared or "must" finding has no verdict: look at its picture, then write one')
    else:
        rows.append(('fresh eyes', 'WARN', 'no blind review of this draft (skill fresh-eyes: python tools/review_pack.py build ...)'))
        problems.append('[fresh eyes] WARN no independent review of this draft: /fresh-eyes before the owner sees it')
    # THE CLARITY SCORE on the draft (2026-12-28, skill clarity-master). Asked of a video that has a meaning sheet
    # (docs/<video>/clarity.json); a video made before the score is a WARN, as with fresh eyes. The strangers must have
    # read the draft pack first: a score with no strangers is provisional and FAILS here.
    if os.path.exists(f'docs/{name}/clarity.json'):
        cmd = ['tools/qa_clarity.py', 'draft', name, '--say', '--log'] + (['--probe', f'out/qa/{a.comp}_probe.json'] if os.path.exists(f'out/qa/{a.comp}_probe.json') else [])
        r = subprocess.run([sys.executable] + cmd, capture_output=True, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONUTF8': '1'})
        said = ([l for l in (r.stdout or '').splitlines() if l.startswith('CLARITY:')] or [((r.stderr or r.stdout or '').strip().splitlines() or ['the clarity score did not run'])[-1]])[-1]
        rows.append(('clarity', 'PASS' if r.returncode == 0 else 'FAIL', said[:150]))
        if r.returncode != 0: problems.append(f'[clarity] {said[:200]}: open the map (python tools/qa_clarity.py draft {name}) and fix with the repair ladder; a provisional score needs its strangers')
    else:
        rows.append(('clarity', 'WARN', f'no clarity score for this video (skill clarity-master: python tools/qa_clarity.py template {name})'))
        problems.append('[clarity] WARN no clarity score: a new video needs docs/<video>/clarity.json and the three checks')
log.close()

print(f'QA {mode.upper()} · {v} · {dur:.1f} s{" · STICKMAN" if stick else ""}{" · words " + words if words else ""}')
w = max(len(r[0]) for r in rows) if rows else 8
for label, st, note in rows:
    print(f'  {label:<{w}}  {st:<5}  {note}')
if problems:
    print('TO FIX / LOOK AT:')
    for p in problems: print('  - ' + p)
print(f'plots + sheets in out/qa/ · full log {log_path}')
fails = [r for r in rows if r[1] in ('FAIL', 'ERROR')]
print('QA RESULT:', 'FAIL — fix these, re-render only the changed frames, run again' if fails else 'PASS' + (' (warnings: look at them)' if problems else ''))
sys.exit(1 if fails else 0)
