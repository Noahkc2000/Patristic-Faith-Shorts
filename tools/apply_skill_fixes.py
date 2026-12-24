#!/usr/bin/env python
"""APPLY SKILL FIXES (top-tier task 3, 2026-12-24): CHECK a list of exact text replacements for the script and hook skill
files, and apply it ONLY when the owner asks for that in his own words.

WHY THIS EXISTS: skills and commands are instructions for Claude. The app's auto mode refused every change this session
tried to make under .claude/ (a change there needs the owner's own request, not another session's). So the fixes were
PREPARED as exact replacements and checked against the files, instead of being made. They live in
docs/research/TOPTIER_2026-12/03_skill_fixes/*.fix.txt. Nothing here changes a file unless it is run with --apply.

  python tools/apply_skill_fixes.py --check              every *.fix.txt in the folder: does each change fit its file exactly?
  python tools/apply_skill_fixes.py --check <a.fix.txt>  one file
  python tools/apply_skill_fixes.py --list [--md]        one line per change (file, audit row, the old words, the new words)
  python tools/apply_skill_fixes.py --apply              ONLY on the owner's own request. Checks first; writes nothing if one change does not fit
  python tools/apply_skill_fixes.py --self-test

A fix file is plain text (no quoting to get wrong). Five kinds of change:

  ### replace | <file, path from the repo root> | <audit row>
  <<<<<<< OLD
  the exact old text: part of a line, a line, or several lines. It must occur exactly ONCE in the file.
  ======= NEW
  the text that takes its place
  >>>>>>> END

  ### insert_after | <file> | <row>          (the text is put on the lines after the line that holds the anchor)
  <<<<<<< ANCHOR
  exact text that occurs exactly once
  ======= TEXT
  the text to insert
  >>>>>>> END

  ### insert_after_frontmatter | <file> | <row>    (after the closing --- of the YAML block at the top of a skill)
  ### append | <file> | <row>                      (at the end of the file)
  ### write | <file> | <row>                       (the whole file; it replaces the file that is there)
  <<<<<<< TEXT
  the text
  >>>>>>> END

Changes to one file are applied in order, each on the result of the one before. Only the files of task 3's row can be
named (the seven script and hook skills, four reference files, the engage command, HOOK_MASTER_SKILL.md): any other path is
refused, so this tool cannot touch hooks, settings or CLAUDE.md."""
import argparse, glob, os, sys, tempfile

try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FOLDER = os.path.join(ROOT, 'docs', 'research', 'TOPTIER_2026-12', '03_skill_fixes')
ALLOWED = tuple('.claude/skills/' + s + '/' for s in ('instant-question', 'swipe-stopper', 'retention-script', 'christian-storytelling-master', 'scholar-script', 'variation-engine', 'channel-growth')) + tuple(
    '.claude/skills/apostolic-shorts/references/' + f for f in ('HOOKS.md', 'ENGAGEMENT_TOOLBOX.md', 'ENGAGEMENT_PLAYBOOK.md', 'CLARITY_PASS.md')) + ('.claude/commands/engage.md', 'HOOK_MASTER_SKILL.md')
KINDS = {'replace': ('OLD', 'NEW'), 'insert_after': ('ANCHOR', 'TEXT'), 'insert_after_frontmatter': ('TEXT', None), 'append': ('TEXT', None), 'write': ('TEXT', None)}


def parse(text, src=''):
    """-> (ops, problems). Headers are only read outside a block, so a fix may contain any text."""
    ops, problems, cur, part, buf = [], [], None, None, []
    for n, line in enumerate(text.replace('\r\n', '\n').split('\n'), 1):
        if part is None:
            if line.startswith('### '):
                bits = [b.strip() for b in line[4:].split('|')]
                if bits[0] in KINDS:
                    if len(bits) < 3: problems.append(f'{src}:{n}: a header needs "### kind | file | row"'); cur = None; continue
                    cur = {'op': bits[0], 'file': bits[1].replace('\\', '/'), 'row': bits[2], '_src': src, '_line': n}
            elif cur is not None and line == '<<<<<<< ' + KINDS[cur['op']][0]: part, buf = 'a', []
            continue
        second = KINDS[cur['op']][1]
        if part == 'a' and second and line == '======= ' + second: cur['a'] = '\n'.join(buf); part, buf = 'b', []
        elif line == '>>>>>>> END':
            if part == 'a' and second: problems.append(f"{src}:{cur['_line']}: no '======= {second}' line before '>>>>>>> END'")
            else:
                cur['b' if part == 'b' else 'a'] = '\n'.join(buf); ops.append(cur)
            cur, part, buf = None, None, []
        else: buf.append(line)
    if part is not None: problems.append(f"{src}:{cur['_line']}: the block is never closed with '>>>>>>> END'")
    return ops, problems


def run(ops, root, apply=False):
    """-> (problems, {path: new text}). Works on copies in memory; writes only with apply=True and no problem at all."""
    mem, problems = {}, []
    for o in ops:
        f = o['file']; p = os.path.join(root, f); tag = f"{o['_src']}:{o['_line']} [{o['row']}] {f}"
        if not f.startswith(ALLOWED): problems.append(f'{tag}: not a file this fix set may touch'); continue
        if o['op'] == 'write': mem[p] = o['a'].rstrip('\n') + '\n'; continue
        if p not in mem:
            if not os.path.exists(p): problems.append(f'{tag}: no such file'); continue
            mem[p] = open(p, encoding='utf-8', newline='').read().replace('\r\n', '\n')
        s = mem[p]
        if o['op'] in ('replace', 'insert_after'):
            a = o['a']; c = s.count(a) if a else 0
            if c != 1: problems.append(f"{tag}: the {'old text' if o['op'] == 'replace' else 'anchor'} occurs {c} times (must be exactly 1): {a[:80]!r}"); continue
            if o['op'] == 'replace':
                if a == o['b']: problems.append(f'{tag}: old and new are the same'); continue
                mem[p] = s.replace(a, o['b'], 1)
            else:
                e = s.find('\n', s.index(a) + len(a)); e = len(s) if e < 0 else e
                mem[p] = s[:e] + '\n' + o['b'].rstrip('\n') + '\n' + s[e + 1:]
        elif o['op'] == 'insert_after_frontmatter':
            lines = s.split('\n'); k = 0
            if lines and lines[0].strip() == '---':
                k = next((i for i in range(1, len(lines)) if lines[i].strip() == '---'), -1) + 1
                if k == 0: problems.append(f'{tag}: the --- block at the top is never closed'); continue
            mem[p] = '\n'.join(lines[:k] + ([''] if k else []) + o['a'].strip('\n').split('\n') + [''] + lines[k:])
        elif o['op'] == 'append': mem[p] = s.rstrip('\n') + '\n\n' + o['a'].strip('\n') + '\n'
    if apply and not problems:
        for p, s in mem.items():
            os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8', newline='\n').write(s)
    return problems, mem


def load(paths):
    ops, problems = [], []
    for p in paths:
        o, pr = parse(open(p, encoding='utf-8').read(), os.path.basename(p)); ops += o; problems += pr
    return ops, problems


def one(s, n=70): return ' '.join((s or '').split())[:n]


def self_test():
    n_ok, bad = 0, []
    def ok(c, what):
        nonlocal n_ok
        if c: n_ok += 1
        else: bad.append(what)
    with tempfile.TemporaryDirectory() as d:
        f = '.claude/skills/swipe-stopper/SKILL.md'; p = os.path.join(d, f); os.makedirs(os.path.dirname(p))
        open(p, 'w', encoding='utf-8', newline='\n').write('---\nname: x\n---\n# T\nline 1 is 15 words at most\nsame\nsame\nend\n')
        good = ('### insert_after_frontmatter | ' + f + ' | TOP\n<<<<<<< TEXT\n## WHAT TO DO\n1. one\n>>>>>>> END\n'
                '### replace | ' + f + ' | W1\n<<<<<<< OLD\n15 words at most\n======= NEW\n8 words (11 at most) [changed]\n>>>>>>> END\n'
                '### insert_after | ' + f + ' | W2\n<<<<<<< ANCHOR\n# T\n======= TEXT\nafter the title\n>>>>>>> END\n'
                '### append | ' + f + ' | LIMITS\n<<<<<<< TEXT\n## HONEST LIMITS\n- six videos\n>>>>>>> END\n')
        ops, pr = parse(good, 't'); ok(len(ops) == 4 and not pr, 'four kinds of change are read from a fix file')
        problems, mem = run(ops, d); s = mem.get(p, '')
        ok(not problems, 'a fix set that fits has no problem: ' + '; '.join(problems))
        ok(s.startswith('---\nname: x\n---\n\n## WHAT TO DO\n1. one\n\n# T\nafter the title\n'), 'the block lands after the front matter, the insert after its anchor line')
        ok('8 words (11 at most) [changed]' in s and '15 words' not in s and s.endswith('end\n\n## HONEST LIMITS\n- six videos\n'), 'the replacement and the appended block are in place')
        ok('15 words' in open(p, encoding='utf-8').read(), 'a check writes nothing')
        ops2, _ = parse('### replace | ' + f + ' | W9\n<<<<<<< OLD\nsame\n======= NEW\nother\n>>>>>>> END\n', 't')
        ok('occurs 2 times' in run(ops2, d)[0][0], 'old text found twice is refused (it must name ONE place)')
        ops3, _ = parse('### replace | ' + f + ' | W9\n<<<<<<< OLD\nnot there\n======= NEW\nx\n>>>>>>> END\n', 't')
        ok('occurs 0 times' in run(ops3, d)[0][0], 'old text that is not in the file is refused')
        ops4, _ = parse('### replace | .claude/settings.json | X\n<<<<<<< OLD\na\n======= NEW\nb\n>>>>>>> END\n### write | CLAUDE.md | X\n<<<<<<< TEXT\nx\n>>>>>>> END\n', 't')
        ok(all('may touch' in x for x in run(ops4, d)[0]) and len(run(ops4, d)[0]) == 2, 'settings, hooks and CLAUDE.md can never be named')
        run(ops + ops3, d, apply=True); ok('15 words' in open(p, encoding='utf-8').read(), 'with one change that does not fit, --apply writes NOTHING')
        run(ops, d, apply=True); ok('8 words (11 at most)' in open(p, encoding='utf-8').read(), 'a clean set is written by --apply')
        _, pr5 = parse('### replace | ' + f + ' | W1\n<<<<<<< OLD\nx\n>>>>>>> END\n', 't'); ok(pr5 and 'NEW' in pr5[0], 'a replace block with no NEW part is reported')
        ops6, _ = parse('### write | .claude/commands/engage.md | NEW\n<<<<<<< TEXT\n### replace | a | b\nbody\n>>>>>>> END\n', 't')
        ok(len(ops6) == 1 and ops6[0]['a'].startswith('### replace'), 'a header-shaped line inside a block is kept as text')
    for b in bad: print('FAIL  ' + b)
    print(f'APPLY SKILL FIXES: {"FAIL" if bad else "PASS"}  {n_ok + len(bad)} checks, {len(bad)} failed'); sys.exit(1 if bad else 0)


def main():
    if '--self-test' in sys.argv: self_test()
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('files', nargs='*')
    for f in ('check', 'apply', 'list', 'md'): ap.add_argument('--' + f, action='store_true')
    a = ap.parse_args(); paths = a.files or sorted(glob.glob(os.path.join(FOLDER, '*.fix.txt')))
    if not paths: print('no *.fix.txt files in docs/research/TOPTIER_2026-12/03_skill_fixes/'); sys.exit(1)
    ops, problems = load(paths)
    if a.list:
        if a.md: print('| Row | File | Kind | The old words | What it says now |\n|---|---|---|---|---|')
        for o in ops:
            old = one(o['a']) if o['op'] in ('replace', 'insert_after') else '(new text)'; new = one(o.get('b', o['a']), 110)
            print(f"| {o['row']} | `{o['file']}` | {o['op']} | {old.replace('|', '/')} | {new.replace('|', '/')} |" if a.md else f"{o['row']:<7} {o['file']:<66} {o['op']:<12} {old}  ->  {new}")
        return
    pr, mem = run(ops, ROOT, apply=a.apply); problems += pr
    for x in problems: print('FAIL  ' + x)
    print(f"SKILL FIXES: {'FAIL' if problems else 'PASS'}  {len(ops)} changes in {len({o['file'] for o in ops})} files from {len(paths)} fix file(s); {len(problems)} do not fit")
    if a.apply: print('NOTHING WRITTEN: fix the list first' if problems else f'APPLIED to {len(mem)} files. Now run the self-tests named in 03_HANDOVER.md (PROOF).')
    else: print('Nothing was written. To apply: the owner asks for it, then `python tools/apply_skill_fixes.py --apply`.')
    sys.exit(1 if problems else 0)


if __name__ == '__main__':
    main()
