#!/usr/bin/env python
"""CHECK the people skill fixes (top-tier task 4, 2026-12-24). It uses the shared tool tools/apply_skill_fixes.py, pointed at
THIS folder and at the eight people skills only.

WHY THE FIXES ARE A LIST AND NOT EDITS. Skills are instructions for Claude. The app's auto mode refused the change when this
session tried to make it (a change under .claude/ needs the owner's own request, not another session's). So the fixes were
PREPARED as exact replacements, checked against the files, and left here. Nothing changes a file unless this is run with
--apply, and that is only for the owner's own request.

  python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --check     does every change fit its file exactly?
  python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --list      one line per change
  python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --apply     ONLY on the owner's own request
  python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --make-card  write C_card.fix.txt again from 04_PEOPLE_CARD.md
  python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --stage      write every changed file, whole, into skills/ in this folder

THE STAGED TREE (added later the same day, at the coordinator's request). `skills/` in this folder holds each of the 23 files
AS IT WOULD BE after the changes, in the same folder layout as `.claude/skills/` (skills/<skill>/SKILL.md, skills/<skill>/references/..).
It is made by --stage from the live skills and the fix files, never by hand. --check also compares it with what the fixes
would give today and says IN STEP or OUT OF STEP: copy the tree over `.claude/skills/` only while it is in step.

The fix files (plain text, the format is at the top of tools/apply_skill_fixes.py), applied in this order:
  A_blocks.fix.txt     the short WHAT TO DO start of each skill, the HONEST LIMITS endings, the new sections
  C_card.fix.txt       the one-page people card as a new file (made from 04_PEOPLE_CARD.md)
  P_pointers.fix.txt   a pointer in front of every line that loses to a newer rule (nothing is deleted)
  Z_python.fix.txt     `python3` becomes `python` on five lines

Only the eight people skills can be named (real-hands, body-language, face-acting, animation-physics, biomechanical-acting,
motion-lab, pro-look, tool-handling): any other path is refused, so this cannot touch hooks, settings or CLAUDE.md.
"""
import importlib.util
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
PEOPLE_SKILLS = ('real-hands', 'body-language', 'face-acting', 'animation-physics', 'biomechanical-acting', 'motion-lab', 'pro-look', 'tool-handling')


CARD_HEAD = ('People skills: THE ONE-PAGE PEOPLE CARD as a new file (top-tier task 4, 2026-12-24).\n'
             'Made by a script from docs/research/TOPTIER_2026-12/04_PEOPLE_CARD.md, so the two are the same text. Change the card THERE,\n'
             'then make this file again: python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --make-card\n'
             '\n'
             '### write | .claude/skills/animation-physics/references/PEOPLE_CARD.md | C01 the people card\n'
             '<<<<<<< TEXT\n')


def make_card():
    """C_card.fix.txt = the card in docs/research, wrapped as one `write` change (LF, the same text line for line)."""
    import io
    card = io.open(os.path.join(HERE, '..', '04_PEOPLE_CARD.md'), encoding='utf-8', newline='').read().replace('\r\n', '\n')
    if not card.endswith('\n'):
        card += '\n'
    io.open(os.path.join(HERE, 'C_card.fix.txt'), 'w', encoding='utf-8', newline='').write(CARD_HEAD + card + '>>>>>>> END\n')
    print('C_card.fix.txt written from 04_PEOPLE_CARD.md: %d lines of card' % card.count('\n'))


STAGE = os.path.join(HERE, 'skills')
LEFT_TO_APPLY = None


def load_tool():
    spec = importlib.util.spec_from_file_location('apply_skill_fixes', os.path.join(ROOT, 'tools', 'apply_skill_fixes.py'))
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)
    tool.FOLDER = HERE
    tool.ALLOWED = tuple('.claude/skills/' + s + '/' for s in PEOPLE_SKILLS)
    return tool


def unclosed(files):
    """A change block that is not closed with its END line swallows the next block: the next change is then not made, and
    its own header and markers would be written INTO a skill as text. The shared tool does not see that (found 2026-12-24:
    a block of mine had no END line, the count was one short and nothing else said so). -> a list of problems."""
    import io, re
    head = re.compile(r'^### (replace|insert_after|insert_before|append|prepend|delete)\b.*\|')
    out = []
    for f in files:
        opened = None
        for n, line in enumerate(io.open(f, encoding='utf-8').read().split('\n'), 1):
            if head.match(line):
                if opened:
                    out.append('%s line %d: the change that starts there has no ">>>>>>> END" before the next change (line %d)' % (os.path.basename(f), opened, n))
                opened = n
            elif line.strip() == '>>>>>>> END':
                opened = None
        if opened:
            out.append('%s line %d: the last change has no ">>>>>>> END"' % (os.path.basename(f), opened))
    return out


def patched(tool):
    """-> (problems, {path below .claude/skills/: the whole file as it would be after the changes}). Writes nothing."""
    import glob
    files = sorted(glob.glob(os.path.join(HERE, '*.fix.txt')))
    ops, problems = tool.load(files)
    problems = unclosed(files) + problems
    res = tool.run(ops, ROOT, apply=False)          # (problems, files) or, since 2026-12-24, (problems, files, states)
    pr, mem = res[0], res[1]
    global LEFT_TO_APPLY                            # how many changes are still to do (None = an older tool that does not say)
    LEFT_TO_APPLY = sum(1 for x in res[2] if x == 'apply') if len(res) > 2 else None
    base = os.path.join(ROOT, '.claude', 'skills')
    return problems + pr, {os.path.relpath(p, base).replace('\\', '/'): s for p, s in mem.items()}


def staged_now():
    """{path below skills/: text} of what is in the staged tree today."""
    import io
    out = {}
    for d, _, files in os.walk(STAGE):
        for f in files:
            p = os.path.join(d, f)
            out[os.path.relpath(p, STAGE).replace('\\', '/')] = io.open(p, encoding='utf-8', newline='').read().replace('\r\n', '\n')
    return out


def stage_state(want):
    """-> a list of differences between the staged tree and `want` (empty = in step)."""
    have = staged_now()
    return (['missing in skills/: ' + f for f in sorted(set(want) - set(have))] + ['not made by the fixes: skills/' + f for f in sorted(set(have) - set(want))]
            + ['differs: skills/' + f for f in sorted(set(want) & set(have)) if want[f] != have[f]])


def stage():
    """Write every changed file, whole, into skills/ (the layout of .claude/skills/). Nothing outside this folder is written."""
    import io
    problems, want = patched(load_tool())
    if problems:
        for x in problems:
            print('FAIL  ' + x)
        print('NOTHING STAGED: %d changes do not fit the live skill files' % len(problems))
        sys.exit(1)
    for f in sorted(set(staged_now()) - set(want)):
        os.remove(os.path.join(STAGE, f))
    for f, text in sorted(want.items()):
        p = os.path.join(STAGE, f)
        os.makedirs(os.path.dirname(p), exist_ok=True)
        io.open(p, 'w', encoding='utf-8', newline='\n').write(text)
    left = stage_state(want)
    print('STAGED: %d files, whole, in %s (the layout of .claude/skills/); %s' % (
        len(want), os.path.relpath(STAGE, ROOT).replace('\\', '/'), 'in step' if not left else 'NOT in step: ' + '; '.join(left)))
    sys.exit(1 if left else 0)


def main():
    if '--make-card' in sys.argv:
        return make_card()
    if '--stage' in sys.argv:
        return stage()
    tool = load_tool()
    if not any(a in sys.argv for a in ('--check', '--apply', '--list', '--self-test')):
        sys.argv.append('--check')
    code = 0
    try:
        tool.main()
    except SystemExit as e:
        code = e.code if isinstance(e.code, int) else (1 if e.code else 0)
    if '--check' in sys.argv:
        problems, want = patched(tool)
        for x in problems:
            if '>>>>>>> END' in x:
                print('FAIL  ' + x)
        diff = ['(the fixes do not fit, so there is nothing to compare with)'] if problems else stage_state(want)
        if not problems and LEFT_TO_APPLY == 0:
            # INSTALLED (the coordinator did it in commit d2b5519, 2026-12-24): the live skills now hold every change, so the
            # staged tree has done its job. It may differ from the live files where the installer reworded a line or a skill was
            # edited afterwards; that is not a fault, and the tree must NOT be copied over the live skills any more.
            print('STAGED TREE skills/: NOT NEEDED ANY MORE. Every change is in the live skills. Do not copy the tree over them'
                  + ('' if not diff else ' (it is older than the live files in %d place(s))' % len(diff)) + '.')
            diff = []
        else:
            print('STAGED TREE skills/: ' + ('IN STEP, %d files (each is the live skill file with its changes made)' % len(want) if not diff else
                                             'OUT OF STEP, do not copy it; make it again with --stage. ' + '; '.join(diff[:6])))
        code = code or (1 if diff else 0)
        # the shared tool names its OWN folder's command in its last line: say which command belongs to this folder
        print('For THIS folder (the people skills) the command is: python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --apply'
              '  (only on the owner\'s own request; the line above names the command of another folder)')
    sys.exit(code)

if __name__ == '__main__':
    main()
