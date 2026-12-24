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


def main():
    spec = importlib.util.spec_from_file_location('apply_skill_fixes', os.path.join(ROOT, 'tools', 'apply_skill_fixes.py'))
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)
    tool.FOLDER = HERE
    tool.ALLOWED = tuple('.claude/skills/' + s + '/' for s in PEOPLE_SKILLS)
    if not any(a in sys.argv for a in ('--check', '--apply', '--list', '--self-test')):
        sys.argv.append('--check')
    try:
        tool.main()
    except SystemExit as e:
        if '--list' not in sys.argv and '--self-test' not in sys.argv:
            print('For THIS folder (the people skills) the command is: python docs/research/TOPTIER_2026-12/04_skill_fixes/check_people_fixes.py --apply'
                  '  (only on the owner\'s own request; the line above names the command of another folder)')
        raise e


if __name__ == '__main__':
    main()
