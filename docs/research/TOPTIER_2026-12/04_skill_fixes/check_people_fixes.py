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


def main():
    if '--make-card' in sys.argv:
        return make_card()
    spec = importlib.util.spec_from_file_location('apply_skill_fixes', os.path.join(ROOT, 'tools', 'apply_skill_fixes.py'))
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)
    tool.FOLDER = HERE
    tool.ALLOWED = tuple('.claude/skills/' + s + '/' for s in PEOPLE_SKILLS)
    if not any(a in sys.argv for a in ('--check', '--apply', '--list', '--self-test')):
        sys.argv.append('--check')
    try:
        tool.main()
    finally:   # the shared tool names its OWN folder's command in its last line: say which command belongs to this folder
        if '--check' in sys.argv:
            print('For THIS folder (the people skills) the command is: python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --apply'
                  '  (only on the owner\'s own request; the line above names the command of another folder)')


if __name__ == '__main__':
    main()
