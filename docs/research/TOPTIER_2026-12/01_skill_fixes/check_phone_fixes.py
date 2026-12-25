#!/usr/bin/env python
"""CHECK the phone skill fixes (top-tier task 1, phone truth, 2026-12-24). It uses the shared tool tools/apply_skill_fixes.py,
pointed at THIS folder and at the older skills that still teach the old cover zones.

WHY THE FIXES ARE A LIST AND NOT EDITS. Skills are instructions for Claude. The app's auto mode refused a change under
.claude/ from this side session (a change there needs the owner's own request, or the coordinator's session). So the
pointers were PREPARED as exact replacements, checked against the live files, and left here. Nothing changes a file unless
the shared tool is run with --apply, and that is only for the owner's own request.

  python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --check       does every pointer fit its file exactly?
                                                                                         is the staged skill ready to install?
  python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --list        one line per pointer
  python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --apply P_pointers.fix.txt
                                                                                         ONLY on the owner's own request
  python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --self-test

WHAT --check LOOKS AT
1. THE POINTERS (P_pointers.fix.txt). Each one fits its file exactly once, or is already in place. Each is the old line
   with ONE insertion: no old word is deleted, moved or changed. Each carries a date and names the phone skill. None
   carries a frame number: the numbers live on the phone card only, so a pointer cannot go stale when the table changes.
2. THE STAGED SKILL (docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/). Its card agrees with the table
   (`python tools/phone_view.py --card`). If it does not, this check FAILS: do not install it.
3. THE INSTALLED SKILL (.claude/skills/phone-screen/). File by file: the same as the staged text, or not. A difference
   is not a failure. It is the work that is left: copy the staged files over the installed ones (00_README.md).

4. THE PHONE SKILL'S OWN CHANGES (round3.fix.txt and later round files, added 2026-12-24). These are plain replacements in
   .claude/skills/phone-screen/ and nowhere else; each fits exactly once, and the staged skill already carries the same text.

Only the skills named in ALLOWED_SKILLS and HOOK_MASTER_SKILL.md can be named in a pointer file, and only the phone skill
in a round file: any other path is refused, so this cannot touch hooks, settings or CLAUDE.md.
"""
import importlib.util
import io
import os
import re
import subprocess
import sys

try:
    sys.stdout.reconfigure(encoding='utf-8')
except Exception:
    pass

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
ALLOWED_SKILLS = ('viral-polish', 'shot-design', 'creative-visuals', 'frame-critic', 'swipe-stopper', 'apostolic-shorts', 'scholar-script')
ALLOWED = tuple('.claude/skills/' + s + '/' for s in ALLOWED_SKILLS) + ('HOOK_MASTER_SKILL.md',)
STAGED = os.path.join(HERE, '..', '01_skill_text', 'phone-screen')
INSTALLED = os.path.join(ROOT, '.claude', 'skills', 'phone-screen')
SKILL = 'phone-screen'
# a frame position or a size written out in a pointer: "x 870", "y 1490", "760 px", "22 %" is NOT one (it is the old rule's own name)
NUMBER = re.compile(r'\b[xy] ?\d{2,4}\b|\b\d{2,4} ?px\b')
DATE = re.compile(r'\b20\d\d-\d\d-\d\d\b')


OWN = '.claude/skills/' + SKILL + '/'


def is_round(o):
    return os.path.basename(o.get('_src', '')).startswith('round')


def misplaced(ops):
    """-> problems: a pointer file never names the phone skill, a round file names nothing else."""
    return ['%s [%s]: %s' % (o.get('_src', ''), o.get('row', ''), 'a round file may change the phone skill only' if is_round(o) else 'a pointer file may not change the phone skill itself')
            for o in ops if o['file'].startswith(OWN) != is_round(o)]


def load_tool():
    spec = importlib.util.spec_from_file_location('apply_skill_fixes', os.path.join(ROOT, 'tools', 'apply_skill_fixes.py'))
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)
    tool.FOLDER = HERE
    tool.ALLOWED = ALLOWED + (OWN,)
    return tool


def fix_files():
    return sorted(os.path.join(HERE, f) for f in os.listdir(HERE) if f.endswith('.fix.txt'))


def unclosed(text, name=''):
    """A change that is not closed with its END line swallows the next one: the next change is then not made, and its
    header and markers would be written INTO a skill as text. The shared tool does not always see that. -> problems."""
    out, opened = [], None
    for n, line in enumerate(text.replace('\r\n', '\n').split('\n'), 1):
        if re.match(r'^### (replace|insert_after|insert_after_frontmatter|append|write)\b.*\|', line):
            if opened:
                out.append('%s line %d: the change that starts there has no ">>>>>>> END" before the next change (line %d)' % (name, opened, n))
            opened = n
        elif line.strip() == '>>>>>>> END':
            opened = None
    if opened:
        out.append('%s line %d: the last change has no ">>>>>>> END"' % (name, opened))
    return out


def inserted(old, new):
    """The text that was put INTO old to make new, or None when new is not `old with one insertion`
    (a word was deleted, changed or moved)."""
    if len(new) <= len(old):
        return None
    pre = 0
    while pre < len(old) and old[pre] == new[pre]:
        pre += 1
    suf = 0
    while suf < len(old) - pre and old[len(old) - 1 - suf] == new[len(new) - 1 - suf]:
        suf += 1
    if pre + suf != len(old):
        return None
    return new[pre:len(new) - suf]


def pointer_faults(ops):
    """-> problems. Every change is a pointer: the old line with one insertion that has a date, names the phone skill and
    carries no frame number."""
    out = []
    for o in ops:
        tag = '%s [%s]' % (o.get('_src', ''), o.get('row', ''))
        if o['op'] != 'replace':
            out.append('%s: a pointer file holds only `replace` changes, this one is `%s`' % (tag, o['op']))
            continue
        ins = inserted(o['a'], o['b'])
        if ins is None:
            out.append('%s: the new text is not the old text with one insertion (an old word would be deleted or changed)' % tag)
            continue
        if not DATE.search(ins):
            out.append('%s: the pointer carries no date' % tag)
        if SKILL not in ins:
            out.append('%s: the pointer does not name the %s skill' % (tag, SKILL))
        m = NUMBER.search(ins)
        if m:
            out.append('%s: the pointer carries a number ("%s"); numbers live on the phone card only' % (tag, m.group(0)))
    return out


def read_tree(base):
    out = {}
    for d, _, files in os.walk(base):
        for f in files:
            if f.endswith('.pyc'):
                continue
            p = os.path.join(d, f)
            out[os.path.relpath(p, base).replace('\\', '/')] = io.open(p, encoding='utf-8', newline='').read().replace('\r\n', '\n')
    return out


def tree_state(staged, installed):
    """-> [(file, 'same' | 'differs' | 'not installed' | 'only installed')], staged files first."""
    a, b = read_tree(staged), (read_tree(installed) if os.path.isdir(installed) else {})
    rows = [(f, 'same' if b.get(f) == a[f] else ('differs' if f in b else 'not installed')) for f in sorted(a)]
    return rows + [(f, 'only installed') for f in sorted(set(b) - set(a))]


def card_lines():
    """the two lines of `python tools/phone_view.py --card` that say whether each card agrees with the table."""
    r = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'phone_view.py'), '--card'], capture_output=True, text=True, encoding='utf-8',
                       errors='replace', cwd=ROOT, env={**os.environ, 'PYTHONUTF8': '1'})
    return [l.strip() for l in (r.stdout or '').split('\n') if 'PHONE_CARD.md' in l and ('IN STEP' in l or 'OUT OF STEP' in l or 'not there' in l)]


def check_more(tool):
    """the parts of --check that the shared tool does not do. -> exit code (0 or 1)"""
    files, bad = fix_files(), []
    for f in files:
        bad += unclosed(io.open(f, encoding='utf-8').read(), os.path.basename(f))
    ops, problems = tool.load(files)
    own = [o for o in ops if is_round(o)]
    bad += misplaced(ops)
    ops = [o for o in ops if not is_round(o)]
    bad += pointer_faults(ops)
    if own:
        staged = {f: t for f, t in read_tree(STAGED).items()}
        late = [o['row'] for o in own if o['op'] == 'replace' and o['b'].strip('\n') not in staged.get(o['file'][len(OWN):], '')]
        bad += ['the staged skill does not carry the round change %s' % r for r in late]
        print('ROUND CHANGES to the phone skill: %d in %d files; the staged skill carries %d of them' % (len(own), len({o['file'] for o in own}), len(own) - len(late)))
    for x in bad:
        print('FAIL  ' + x)
    print('POINTERS: %s  %d pointers in %d files; each is the old line with one insertion, dated, with no number in it%s' % (
        'FAIL' if bad else 'PASS', len(ops), len({o['file'] for o in ops}), '' if not bad else ' (%d faults)' % len(bad)))
    cards = card_lines()
    staged_card = next((l for l in cards if '01_skill_text' in l), '')
    card_ok = 'IN STEP' in staged_card
    print('STAGED SKILL, its card against the table: ' + ('IN STEP' if card_ok else 'OUT OF STEP: do NOT install it. ' + (staged_card or 'python tools/phone_view.py --card printed no line for it')))
    rows = tree_state(STAGED, INSTALLED)
    diff = [(f, st) for f, st in rows if st in ('differs', 'not installed')]
    extra = [f for f, st in rows if st == 'only installed']
    if not diff:
        print('INSTALLED SKILL .claude/skills/%s/: IN STEP with the staged text, %d files. Nothing to copy.' % (SKILL, len(rows) - len(extra)))
    else:
        print('INSTALLED SKILL .claude/skills/%s/: TO DO, %d of %d files are older than the staged text: %s' % (
            SKILL, len(diff), len(rows) - len(extra), ', '.join('%s (%s)' % d for d in diff)))
        print('  To install (the coordinator, or the owner asks for it): copy docs/research/TOPTIER_2026-12/01_skill_text/%s/ over .claude/skills/%s/' % (SKILL, SKILL)
              + ('' if card_ok else '  BUT NOT NOW: the staged card is out of step with the table'))
    if extra:
        print('  Only in the installed skill (left alone): ' + ', '.join(extra))
    print('For THIS folder the command is: python docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py --apply <P_pointers.fix.txt or round3.fix.txt>'
          '  (only on the owner\'s own request; the shared tool\'s line above names the command of another folder)')
    return 1 if (bad or not card_ok) else 0


def self_test():
    import tempfile
    n_ok, bad = 0, []

    def ok(c, what):
        nonlocal n_ok
        if c:
            n_ok += 1
        else:
            bad.append(what)
    tool = load_tool()
    good = '### replace | a | r1\n<<<<<<< OLD\nx\n======= NEW\ny x\n>>>>>>> END\n'
    ok(not unclosed(good), 'a closed change is not reported')
    ok(len(unclosed('### replace | a | r1\n<<<<<<< OLD\nx\n======= NEW\ny x\n### replace | a | r2\n<<<<<<< OLD\nq\n======= NEW\nz q\n>>>>>>> END\n')) == 1,
       'a change with no END line before the next change is reported')
    ok(len(unclosed('### append | a | r1\n<<<<<<< TEXT\nx\n')) == 1, 'a last change with no END line is reported')
    ok(inserted('- nothing in the right 15 %.', '- REPLACED 2026-12-24 (see phone-screen): nothing in the right 15 %.') == 'REPLACED 2026-12-24 (see phone-screen): ',
       'a pointer in front of the old words is one insertion')
    ok(inserted('face in the right 15 % below', 'face in (2026-12-24: phone-screen) the right 15 % below') == '(2026-12-24: phone-screen) ', 'a pointer inside a sentence is one insertion')
    ok(inserted('nothing in the right 15 %.', 'REPLACED: nothing in the right 14 %.') is None, 'a changed word is not a pointer')
    ok(inserted('nothing in the right 15 %.', 'REPLACED: nothing in the right.') is None, 'a deleted word is not a pointer')
    ok(inserted('abc', 'abc') is None and inserted('abc', 'ab') is None, 'the same text, or a shorter one, is not a pointer')
    mk = lambda a, b, op='replace': dict(op=op, a=a, b=b, row='t', _src='t', file='x')
    ok(not pointer_faults([mk('old words', 'REPLACED 2026-12-24 (see phone-screen/PHONE_CARD.md): old words')]), 'a dated pointer that names the skill passes')
    ok(any('number' in x for x in pointer_faults([mk('old words', 'REPLACED 2026-12-24 (phone-screen: left of x 870): old words')])), 'a pointer with a frame position in it is refused')
    ok(any('number' in x for x in pointer_faults([mk('old words', 'REPLACED 2026-12-24 (phone-screen: 760 px wide): old words')])), 'a pointer with a pixel size in it is refused')
    ok(not pointer_faults([mk('old words', 'REPLACED 2026-12-24 (phone-screen; the bottom 22 % stays): old words')]), 'the old rule\'s own name ("bottom 22 %") is not a number')
    ok(any('no date' in x for x in pointer_faults([mk('old words', 'REPLACED (see phone-screen): old words')])), 'a pointer with no date is refused')
    ok(any('does not name' in x for x in pointer_faults([mk('old words', 'REPLACED 2026-12-24 (see the card): old words')])), 'a pointer that does not name the skill is refused')
    ok(any('deleted or changed' in x for x in pointer_faults([mk('old words', 'REPLACED 2026-12-24 (phone-screen): new words')])), 'a pointer that changes the old words is refused')
    ok(any('only `replace`' in x for x in pointer_faults([mk('text', None, 'append')])), 'a change of another kind is refused in a pointer file')
    with tempfile.TemporaryDirectory() as d:
        a, b = os.path.join(d, 'staged'), os.path.join(d, 'installed')
        for base in (a, b):
            os.makedirs(os.path.join(base, 'references'))
        for base, crlf in ((a, False), (b, True)):
            io.open(os.path.join(base, 'SKILL.md'), 'w', encoding='utf-8', newline='').write('one\r\ntwo\r\n' if crlf else 'one\ntwo\n')
        io.open(os.path.join(a, 'references', 'G.md'), 'w', encoding='utf-8', newline='\n').write('new\n')
        io.open(os.path.join(b, 'references', 'G.md'), 'w', encoding='utf-8', newline='\n').write('old\n')
        io.open(os.path.join(a, 'CARD.md'), 'w', encoding='utf-8', newline='\n').write('card\n')
        io.open(os.path.join(b, 'EXTRA.md'), 'w', encoding='utf-8', newline='\n').write('x\n')
        st = dict(tree_state(a, b))
        ok(st == {'SKILL.md': 'same', 'references/G.md': 'differs', 'CARD.md': 'not installed', 'EXTRA.md': 'only installed'},
           'staged against installed: same (line endings do not count), differs, not installed, only installed: ' + repr(st))
        ok(all(s == 'not installed' for _, s in tree_state(a, os.path.join(d, 'nowhere'))), 'no installed skill at all: every staged file is to install')
        # the real pointers on a COPY of the live files: they fit, they apply, and a second run changes nothing
        ops, problems = tool.load(fix_files())
        ok(not misplaced(ops), 'pointer files leave the phone skill alone and round files change nothing else: ' + '; '.join(misplaced(ops)[:2]))
        ok(len(misplaced([dict(file=OWN + 'SKILL.md', _src='P_x.fix.txt', row='a'), dict(file='.claude/skills/viral-polish/SKILL.md', _src='round3.fix.txt', row='b')])) == 2,
           'a pointer aimed at the phone skill and a round change aimed at another skill are both refused')
        own = [o for o in ops if is_round(o)]
        ops = [o for o in ops if not is_round(o)]
        o_root = os.path.join(d, 'own')
        for f in {o['file'] for o in own}:
            os.makedirs(os.path.dirname(os.path.join(o_root, f)), exist_ok=True)
            io.open(os.path.join(o_root, f), 'w', encoding='utf-8', newline='\n').write(io.open(os.path.join(ROOT, f), encoding='utf-8', newline='').read().replace('\r\n', '\n'))
        pr0, _, st0 = tool.run(own, o_root, apply=False)
        ok(not pr0 and all(x in ('apply', 'done') for x in st0), 'every round change fits a copy of the installed phone skill: ' + '; '.join(pr0[:2]))
        tool.run(own, o_root, apply=True)
        ok(all(io.open(os.path.join(o_root, f), encoding='utf-8').read() == read_tree(STAGED)[f[len(OWN):]] for f in {o['file'] for o in own}),
           'the installed skill with the round changes applied is the staged skill, word for word')
        ok(len(ops) >= 20 and not problems, 'the pointer file is read: %d pointers, %d problems' % (len(ops), len(problems)))
        ok(not pointer_faults(ops), 'every real pointer is the old line with one insertion, dated, named, with no number: ' + '; '.join(pointer_faults(ops)[:3]))
        tool.ALLOWED = ALLOWED
        ok(all(o['file'].startswith(ALLOWED) for o in ops), 'every pointer names a file of the allowed skills')
        ok(not any(o['file'].startswith('.claude/skills/' + SKILL + '/') for o in ops), 'no pointer touches the phone skill itself')
        root = os.path.join(d, 'root')
        live = {}
        for f in sorted({o['file'] for o in ops}):
            src = os.path.join(ROOT, f)
            if not os.path.exists(src):
                continue
            live[f] = io.open(src, encoding='utf-8', newline='').read().replace('\r\n', '\n')
            os.makedirs(os.path.dirname(os.path.join(root, f)), exist_ok=True)
            io.open(os.path.join(root, f), 'w', encoding='utf-8', newline='\n').write(live[f])
        pr, mem, states = tool.run(ops, root, apply=False)
        ok(not pr and all(s in ('apply', 'done') for s in states), 'on a copy of the live files every pointer fits or is in place: ' + '; '.join(pr[:3]))
        ok(all(io.open(os.path.join(root, f), encoding='utf-8', newline='').read() == live[f] for f in live), 'a check writes nothing')
        tool.run(ops, root, apply=True)
        after = {f: io.open(os.path.join(root, f), encoding='utf-8', newline='').read() for f in live}
        todo = states.count('apply')
        ok(sum(1 for f in live if after[f] != live[f]) == len({o['file'] for o, s in zip(ops, states) if s == 'apply'}), 'applied on the copy: exactly the files with a pointer to apply change')
        ok(all(len(after[f]) >= len(live[f]) and after[f].count('\n') >= live[f].count('\n') for f in live), 'no file gets shorter and no line is taken out')
        lost = [(f, line) for f in live for line in live[f].split('\n') if line.strip() and line not in after[f].split('\n')
                and not any(inserted(line, l2) is not None for l2 in after[f].split('\n'))]
        ok(not lost, 'every old line is still there, whole or with one insertion: ' + repr(lost[:2]))
        pr2, _, st2 = tool.run(ops, root, apply=False)
        ok(not pr2 and st2 == ['done'] * len(ops), 'checked again after applying: every pointer is ALREADY IN PLACE (%d were to apply)' % todo)
        tool.run(ops, root, apply=True)
        ok(all(io.open(os.path.join(root, f), encoding='utf-8', newline='').read() == after[f] for f in live), 'applied a second time: nothing is put in twice')
        ops4, _ = tool.parse('### replace | .claude/settings.json | X\n<<<<<<< OLD\na\n======= NEW\nb a\n>>>>>>> END\n### replace | CLAUDE.md | X\n<<<<<<< OLD\na\n======= NEW\nb a\n>>>>>>> END\n'
                             '### replace | .claude/hooks/skill_router.py | X\n<<<<<<< OLD\na\n======= NEW\nb a\n>>>>>>> END\n### replace | .claude/skills/phone-screen/SKILL.md | X\n<<<<<<< OLD\na\n======= NEW\nb a\n>>>>>>> END\n', 't')
        pr4 = tool.run(ops4, root)[0]
        ok(len(pr4) == 4 and all('may touch' in x for x in pr4), 'settings, CLAUDE.md, a hook and the phone skill itself can never be named: ' + repr(pr4[:1]))
    for x in bad:
        print('FAIL  ' + x)
    print('CHECK PHONE FIXES self-test: %s  %d checks, %d failed' % ('FAIL' if bad else 'PASS', n_ok + len(bad), len(bad)))
    sys.exit(1 if bad else 0)


def main():
    if '--self-test' in sys.argv:
        self_test()
    tool = load_tool()
    if '--apply' in sys.argv:
        # the shared tool takes fix files by path: a bare name means the file in THIS folder
        sys.argv = [a if not (a.endswith('.fix.txt') and not os.path.exists(a)) else os.path.join(HERE, a) for a in sys.argv]
    if not any(a in sys.argv for a in ('--check', '--apply', '--list')):
        sys.argv.append('--check')
    if '--apply' in sys.argv:
        wrong = misplaced(tool.load([x for x in sys.argv if x.endswith('.fix.txt')] or fix_files())[0])
        if wrong:
            print('\n'.join('FAIL  ' + w for w in wrong) + '\nNothing was applied.')
            sys.exit(1)
    code = 0
    try:
        tool.main()
    except SystemExit as e:
        code = e.code if isinstance(e.code, int) else (1 if e.code else 0)
    if '--check' in sys.argv:
        code = code or check_more(tool)
    sys.exit(code)


if __name__ == '__main__':
    main()
