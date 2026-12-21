#!/usr/bin/env python3
"""THE SIX PROOFS in one block (owner 2026-12-21: "add the prompt ... into my christian channel skills and don't make it
for a specific video"). Standard: .claude/skills/apostolic-shorts/references/SIX_PROOFS.md

Every NEW Christian video shows six things with a number or a picture. This tool runs the six checks that already exist
(or says exactly which command makes the missing input) and prints ONE block to paste into the delivery message.

  python tools/qa_six.py out/<video>_final.mp4 --name <video> --comp <Comp>

  1 THE OPENING IS AN EVENT     tools/qa_opening.py verdict (docs/<video>/hook_verdict.json) + tools/qa_event.py number
  2 HANDS HAVE A JOB            tools/qa_acting.py A1, A2            (needs out/qa/<Comp>_probe.json)
  3 NOT A SCHOOL PHOTO          tools/qa_acting.py A3 + the shot table's sizes and angles
  4 THE COLOUR CHANGES          tools/qa_hue.py --script docs/<video>/colour_script.json --strict
  5 FEW WORDS AT ONCE           tools/qa_text_size.py (rows TWO, FACE, SAFE)
  6 PEOPLE BELONG IN THE PLACE  every figure inside <Lit> (the light plan), and a face cue list (by eye)

A proof is PASS, WARN (a number is past its line: look, and either fix it or say why it is right for this story), FAIL
(only where the underlying check is already a FAIL in the pipeline: colour, text) or NOT RUN (an input is missing).
Exit code 0 always: this is a report. The gates stay where they are (qa_all.py, qa_opening.py).
"""
import argparse, glob, json, os, re, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))


def run(args, timeout=900):
    env = {**os.environ, 'PYTHONUTF8': '1', 'PYTHONIOENCODING': 'utf-8'}
    try:
        r = subprocess.run([sys.executable] + args, capture_output=True, text=True, timeout=timeout, env=env, encoding='utf-8', errors='replace')
        return r.returncode, (r.stdout or '') + (r.stderr or '')
    except subprocess.TimeoutExpired:
        return 2, 'timed out'


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video', nargs='?')
    ap.add_argument('--name', required=True, help='the video folder name: docs/<name>/, src/<name>/')
    ap.add_argument('--comp', help='the composition id, to find out/qa/<Comp>_probe.json')
    a = ap.parse_args()
    rows = []          # (n, title, status, value, note)

    # ---- 1 the opening ----
    val, st, note = [], 'NOT RUN', ''
    vf = f'docs/{a.name}/hook_verdict.json'
    if os.path.exists(vf):
        try:
            v = (json.load(open(vf, encoding='utf-8')).get('verdict') or '').strip().upper()
            val.append(f'verdict {v or "empty"}')
            st = 'PASS' if v == 'VERY ENGAGING' else 'WARN'
        except (ValueError, OSError):
            val.append('verdict file unreadable')
    else:
        note = f'no {vf}: run python tools/qa_opening.py <video> --name {a.name} --template, then judge the strip'
    if a.video and os.path.exists(a.video):
        code, out = run([os.path.join(HERE, 'qa_event.py'), a.video, '--json', '--map', f'out/qa/{a.name}_event_map.png'])
        try:
            j = json.loads(out.strip().splitlines()[-1])
            val.append(f"world motion by 1 s {j['e1'] * 100:.1f} %, by 2 s {j['e2'] * 100:.1f} % (logged, not a gate)")
            if st == 'NOT RUN':
                st = 'WARN'
        except (ValueError, IndexError, KeyError):
            val.append('event size not measured')
    rows.append((1, 'THE OPENING IS AN EVENT', st, '; '.join(val) or '-', note))

    # ---- 2 + 3 acting and staging ----
    probe = f'out/qa/{a.comp}_probe.json' if a.comp else None
    if probe and os.path.exists(probe):
        code, out = run([os.path.join(HERE, 'qa_acting.py'), probe])
        got = {m.group(1): (m.group(2), m.group(3).strip()) for m in re.finditer(r'^\s*(A\d)\s+(PASS|WARN|INFO)\s+(.*?)(?:\s+->.*)?$', out, re.M)}

        def v(k):
            return re.sub(r'\s{2,}', ': ', got[k][1]) if k in got else '-'

        st2 = 'WARN' if any(got.get(k, ('',))[0] == 'WARN' for k in ('A1', 'A2')) else 'PASS'
        rows.append((2, 'HANDS HAVE A JOB', st2, f"{v('A1')}; {v('A2')}", '' if st2 == 'PASS' else 'python tools/qa_acting.py ' + probe + ' --say lists the shots'))
        st3 = got.get('A3', ('NOT RUN',))[0]
        rows.append((3, 'NOT A SCHOOL PHOTO', st3, f"{v('A3')}; {v('A4')}", ''))
    else:
        miss = f'GL=angle node tools/probe_scene.mjs {a.comp or "<Comp>"} --every 3   (then run this again with --comp)'
        rows.append((2, 'HANDS HAVE A JOB', 'NOT RUN', '-', miss))
        rows.append((3, 'NOT A SCHOOL PHOTO', 'NOT RUN', '-', miss))

    # ---- 4 colour ----
    cs = f'docs/{a.name}/colour_script.json'
    if not os.path.exists(cs):
        rows.append((4, 'THE COLOUR CHANGES', 'NOT RUN', '-', f'no {cs}: write the colour script at script time (src/engine/light/ColourScript.ts scriptJson)'))
    elif a.video and os.path.exists(a.video):
        code, out = run([os.path.join(HERE, 'qa_hue.py'), a.video, '--script', cs, '--strict', '--barcode', f'out/qa/{a.name}_barcode.png'])
        fails = re.findall(r'^\s*FAIL\s+([A-Z-]+)\s+(.*)$', out, re.M)
        rows.append((4, 'THE COLOUR CHANGES', 'FAIL' if fails else 'PASS',
                     '; '.join(f'{k}: {t[:70]}' for k, t in fails[:3]) or 'follows its colour script', f'barcode out/qa/{a.name}_barcode.png'))
    else:
        rows.append((4, 'THE COLOUR CHANGES', 'NOT RUN', '-', 'give the video file'))

    # ---- 5 words ----
    if probe and os.path.exists(probe):
        code, out = run([os.path.join(HERE, 'qa_text_size.py'), probe])
        last = next((l.strip() for l in reversed(out.splitlines()) if l.strip().startswith('TEXT SIZE')), '')
        fails = re.findall(r'^\s*FAIL\s+(\w+)\s+(.*)$', out, re.M)
        st5 = 'FAIL' if fails else 'WARN' if re.search(r'^\s*WARN', out, re.M) else ('NOT RUN' if 'SKIP' in out and not last else 'PASS')
        rows.append((5, 'FEW WORDS AT ONCE', st5, '; '.join(f'{k}: {t[:130]}' for k, t in fails[:3]) or last or 'no kit text found', ''))
    else:
        rows.append((5, 'FEW WORDS AT ONCE', 'NOT RUN', '-', 'needs the probe (see proof 2)'))

    # ---- 6 people belong in the place ----
    src = glob.glob(f'src/{a.name}/**/*.tsx', recursive=True)
    if src:
        code_all = ''.join(open(p, encoding='utf-8', errors='replace').read() for p in src)
        code_all = re.sub(r'/\*.*?\*/|//[^\n]*', '', code_all, flags=re.S)          # comments do not count
        # figures are often wrapped by a small local helper (<Lit2 ...>, a char3 builder), so count every <Lit...> use
        lit, rigs = len(re.findall(r'<Lit\w*\b', code_all)), len(re.findall(r'<LampRig\b', code_all))
        plans = len(re.findall(r'\b(?:lightPlan3?|lampPlans3)\(', code_all))
        hand = len(re.findall(r'<LampRig\b[^>]*\b(?:light|rim|formLight)=', code_all))
        faces = len(re.findall(r'\b(?:acting|beats|expressions|fl)=\{', code_all))
        ok = rigs > 0 and plans > 0 and lit > 0 and hand == 0
        rows.append((6, 'PEOPLE BELONG IN THE PLACE', 'PASS' if ok else 'WARN',
                     f'{plans} light plans, {lit} <Lit> wrappers, {rigs} <LampRig>; {hand} hand-set lights; {faces} face plans',
                     'by eye: on the 2-second sheet every figure has a floor shadow and the face changes when the story does'))
    else:
        rows.append((6, 'PEOPLE BELONG IN THE PLACE', 'NOT RUN', '-', f'no src/{a.name}/'))

    print(f'\nTHE SIX PROOFS: {a.name}' + (f' ({a.video})' if a.video else ''))
    for n, title, st, val, note in rows:
        print(f'  {n}  {st:<8} {title:<28} {val}')
        if note:
            print(f'{"":15}{note}')
    bad = [r for r in rows if r[2] in ('WARN', 'FAIL', 'NOT RUN')]
    print(f"\n  {6 - len(bad)} of 6 shown. " + ('Say in the delivery message which were not met and why.' if bad else 'All six shown.'))


if __name__ == '__main__':
    main()
