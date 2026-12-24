#!/usr/bin/env python
"""APPLY SKILL FIXES (top-tier task 3, 2026-12-24): CHECK a list of exact text replacements for the script and hook skill
files, and apply it ONLY when the owner asks for that in his own words.

WHY THIS EXISTS: skills and commands are instructions for Claude. The app's auto mode refused every change this session
tried to make under .claude/ (a change there needs the owner's own request, not another session's). So the fixes were
PREPARED as exact replacements and checked against the files, instead of being made. They live in
docs/research/TOPTIER_2026-12/03_skill_fixes/*.fix.txt. Nothing here changes a file unless it is run with --apply.

  python tools/apply_skill_fixes.py --check              every *.fix.txt in the folder: is each change still TO APPLY (it fits its
                                                         file exactly), ALREADY IN PLACE, or does it not fit?
  python tools/apply_skill_fixes.py --check <a.fix.txt>  one file
  python tools/apply_skill_fixes.py --list [--md]        one line per change (file, audit row, the old words, the new words)
  python tools/apply_skill_fixes.py --apply <a.fix.txt>  ONLY on the owner's own request, and only with the fix file(s) NAMED.
                                                         Checks first; writes nothing if one change does not fit; a change
                                                         that is already in place is left alone, so nothing is ever put in twice
  python tools/apply_skill_fixes.py --self-test

SECOND PASS, 2026-12-24: the first 282 changes were applied by the coordinator session on the owner's request (commit
8948fc6), so the fix files in the folder are now mostly a RECORD. Two things changed in this tool because of that:
(1) it knows a change that is ALREADY IN PLACE (the new text is in the file and the old text is not; an inserted block is
there) and says so instead of failing or inserting it again. A change whose words a LATER change in the same run has
rewritten counts as in place too. (2) a bare --apply is refused: say which fix file.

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


def _later_form(text, o, later):
    """the same text after the LATER changes to that file have rewritten parts of it (a second pass corrects words that a
    first pass wrote: the first change is still in place, in its corrected form)"""
    for x in later:
        if x['file'] != o['file'] or not x.get('a') or x['a'] not in text: continue
        if x['op'] == 'replace': text = text.replace(x['a'], x['b'])
        elif x['op'] == 'insert_after':                    # a later block put in after a line that lies INSIDE this text
            e = text.find('\n', text.index(x['a']) + len(x['a']))
            if e >= 0: text = text[:e] + '\n' + x['b'].rstrip('\n') + text[e:]
    return text

def _carried(s, text, o, later):
    """the text is not in the file as written, but a LATER change of the same run accounts for it: it rewrote words inside it
    (the corrected form is in the file), or it replaced a whole block that held it and that replacement is in the file"""
    if _later_form(text, o, later) in s: return True
    for x in later:
        if x['file'] == o['file'] and x['op'] == 'replace' and x.get('a') and text in x['a'] and len(x['b'].strip()) >= 8 \
                and (x['b'] in s or _later_form(x['b'], x, later[later.index(x) + 1:]) in s): return True
    return False

def _there(s, text, o, later):
    """is this block of new text in the file already, as written or in the form a later change gave it?"""
    t = text.strip('\n')
    return len(t.strip()) >= 8 and (t in s or _carried(s, t, o, later))

def run(ops, root, apply=False):
    """-> (problems, {path: new text}, states). states[i] is 'apply' (it fits and is still to do), 'done' (already in place)
    or 'bad' for ops[i]. Works on copies in memory; writes only with apply=True and no problem at all."""
    mem, problems, states = {}, [], []
    for i, o in enumerate(ops):
        f = o['file']; p = os.path.join(root, f); tag = f"{o['_src']}:{o['_line']} [{o['row']}] {f}"; later = ops[i + 1:]
        def bad(msg): problems.append(f'{tag}: {msg}'); states.append('bad')
        if not f.startswith(ALLOWED): bad('not a file this fix set may touch'); continue
        if p not in mem and os.path.exists(p): mem[p] = open(p, encoding='utf-8', newline='').read().replace('\r\n', '\n')
        if o['op'] == 'write':
            new = o['a'].rstrip('\n') + '\n'; states.append('done' if mem.get(p) == new else 'apply'); mem[p] = new; continue
        if p not in mem: bad('no such file'); continue
        s = mem[p]
        if o['op'] == 'replace':
            a, b = o['a'], o['b']; c = s.count(a) if a else 0
            if a == b: bad('old and new are the same'); continue
            if len(b.strip()) >= 8 and ((b in s and s.replace(b, '').count(a) == 0) or (b not in s and c == 0 and _carried(s, b, o, later))): states.append('done'); continue
            if c != 1: bad(f'the old text occurs {c} times (must be exactly 1) and the new text is not in place: {a[:80]!r}'); continue
            mem[p] = s.replace(a, b, 1)
        elif o['op'] == 'insert_after':
            a = o['a']; c = s.count(a) if a else 0
            if c != 1:
                if c == 0 and _there(s, o['b'], o, later): states.append('done'); continue
                bad(f'the anchor occurs {c} times (must be exactly 1): {a[:80]!r}'); continue
            e = s.find('\n', s.index(a) + len(a)); e = len(s) if e < 0 else e
            blk = o['b'].rstrip('\n')
            if s[e + 1:].startswith(blk) or (len(blk.strip()) >= 8 and (s[e + 1:].startswith(_later_form(blk, o, later)) or (blk not in s and _carried(s, blk, o, later)))): states.append('done'); continue
            mem[p] = s[:e] + '\n' + blk + '\n' + s[e + 1:]
        elif o['op'] == 'insert_after_frontmatter':
            if _there(s, o['a'], o, later): states.append('done'); continue
            lines = s.split('\n'); k = 0
            if lines and lines[0].strip() == '---':
                k = next((j for j in range(1, len(lines)) if lines[j].strip() == '---'), -1) + 1
                if k == 0: bad('the --- block at the top is never closed'); continue
            mem[p] = '\n'.join(lines[:k] + ([''] if k else []) + o['a'].strip('\n').split('\n') + [''] + lines[k:])
        elif o['op'] == 'append':
            if _there(s, o['a'], o, later): states.append('done'); continue
            mem[p] = s.rstrip('\n') + '\n\n' + o['a'].strip('\n') + '\n'
        states.append('apply')
    if apply and not problems:
        for p, s in mem.items():
            old = open(p, encoding='utf-8', newline='').read().replace('\r\n', '\n') if os.path.exists(p) else None
            if s != old: os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'w', encoding='utf-8', newline='\n').write(s)
    return problems, mem, states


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
        problems, mem, st = run(ops, d); s = mem.get(p, '')
        ok(not problems and st == ['apply'] * 4, 'a fix set that fits has no problem and every change is still to apply: ' + '; '.join(problems))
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
        run(ops, d, apply=True); first = open(p, encoding='utf-8').read(); ok('8 words (11 at most)' in first, 'a clean set is written by --apply')
        pr7, mem7, st7 = run(ops, d); ok(not pr7 and st7 == ['done'] * 4 and mem7[p] == first, 'the same set checked again: every change is ALREADY IN PLACE, no failure')
        run(ops, d, apply=True); ok(open(p, encoding='utf-8').read() == first and first.count('## WHAT TO DO') == 1 and first.count('## HONEST LIMITS') == 1 and first.count('after the title') == 1,
                                    'applied a second time, nothing is put in twice: the file is unchanged')
        two = ('### replace | ' + f + ' | W1b\n<<<<<<< OLD\n8 words (11 at most) [changed]\n======= NEW\n8 words the aim, 11 the limit [changed twice]\n>>>>>>> END\n'
               '### replace | ' + f + ' | TOPb\n<<<<<<< OLD\n1. one\n======= NEW\n1. one, and the Jobs channel too\n>>>>>>> END\n')
        ops8, _ = parse(two, 'z'); pr8, _, st8 = run(ops + ops8, d)
        ok(not pr8 and st8 == ['done'] * 4 + ['apply'] * 2, 'a second pass on top of the first: the old changes are in place, the two new ones are to apply')
        run(ops8, d, apply=True); pr9, _, st9 = run(ops + ops8, d)
        ok(not pr9 and st9 == ['done'] * 6, 'after the second pass is applied, the first-pass changes it rewrote still count as in place (in their corrected form)')
        blockfix = ('### replace | ' + f + ' | BLK\n<<<<<<< OLD\n## WHAT TO DO\n1. one, and the Jobs channel too\n======= NEW\n## WHAT TO DO NOW\n1. first\n2. second\n>>>>>>> END\n')
        ops11, _ = parse(blockfix, 'zz'); st11a = run(ops + ops8 + ops11, d)[2]; run(ops11, d, apply=True); pr11, _, st11b = run(ops + ops8 + ops11, d)
        ok(st11a == ['done'] * 6 + ['apply'] and not pr11 and st11b == ['done'] * 7,
           'a later change that replaces a WHOLE block: the earlier changes inside that block still count as in place: ' + '; '.join(pr11))
        two_lines = ('### replace | ' + f + ' | ML\n<<<<<<< OLD\nsame\nsame\n======= NEW\nfirst new line here\nsecond new line here\n>>>>>>> END\n')
        ops13, _ = parse(two_lines, 'm'); run(ops13, d, apply=True)
        ops14, _ = parse('### insert_after | ' + f + ' | MI\n<<<<<<< ANCHOR\nfirst new line here\n======= TEXT\na line put between the two\n>>>>>>> END\n', 'n')
        st14a = run(ops13 + ops14, d)[2]; run(ops14, d, apply=True); pr14, _, st14b = run(ops13 + ops14, d)
        ok(st14a == ['done', 'apply'] and not pr14 and st14b == ['done', 'done'],
           'a later block inserted INSIDE an earlier change: the earlier change still counts as in place: ' + '; '.join(pr14))
        ops12, _ = parse('### replace | ' + f + ' | LOST\n<<<<<<< OLD\n15 words at most\n======= NEW\n9 words at the very most\n>>>>>>> END\n', 'q')
        ok(run(ops12, d)[2] == ['bad'], 'a change whose old text AND new text are both missing is still reported, never called in place')
        ops10, _ = parse('### replace | ' + f + ' | Wx\n<<<<<<< OLD\nend\n======= NEW\nthe end [was: end]\n>>>>>>> END\n', 't')
        st10a = run(ops10, d)[2]; run(ops10, d, apply=True); pr10, _, st10b = run(ops10, d)
        ok(st10a == ['apply'] and st10b == ['done'] and not pr10 and open(p, encoding='utf-8').read().count('the end [was: end]') == 1, 'a new text that holds the old words ("x [was: x]") is not applied twice')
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
    if a.apply and not a.files:
        print('REFUSED: a bare --apply. Name the fix file(s) to apply. The folder also holds the record of changes that are already in place.'); sys.exit(1)
    pr, mem, states = run(ops, ROOT, apply=a.apply); problems += pr
    for x in problems: print('FAIL  ' + x)
    todo, done = states.count('apply'), states.count('done')
    print(f"SKILL FIXES: {'FAIL' if problems else 'PASS'}  {len(ops)} changes in {len({o['file'] for o in ops})} files from {len(paths)} fix file(s): "
          f"{todo} to apply, {done} already in place; {len(problems)} do not fit")
    if a.files or problems or todo:
        for src in sorted({o['_src'] for o in ops}):
            mine = [st for o, st in zip(ops, states) if o['_src'] == src]
            print(f"  {src:<34} {mine.count('apply'):>3} to apply · {mine.count('done'):>3} in place · {mine.count('bad'):>3} do not fit")
    if a.apply: print('NOTHING WRITTEN: fix the list first' if problems else (f'APPLIED {todo} change(s). Now run the self-tests named in 03_HANDOVER.md (PROOF).' if todo else 'NOTHING TO DO: every change was already in place.'))
    elif todo: print('Nothing was written. To apply: the owner asks for it, then `python tools/apply_skill_fixes.py --apply <the fix file>`.')
    else: print('Nothing was written, and nothing is left to apply.')
    sys.exit(1 if problems else 0)


if __name__ == '__main__':
    main()
