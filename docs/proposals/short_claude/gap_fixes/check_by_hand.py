#!/usr/bin/env python
"""CHECK ONLY: does every block of BY_HAND.txt still fit its file exactly once? This script has no way to write a file.

It borrows the reader and the in-memory test of tools/apply_skill_fixes.py. That tool refuses these files on purpose; the
wider list below is used for the test in memory only and changes neither the tool nor any file.

  python docs/proposals/short_claude/gap_fixes/check_by_hand.py"""
import importlib.util, os, sys
sys.dont_write_bytecode = True
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..'))
spec = importlib.util.spec_from_file_location('skill_fixes', os.path.join(ROOT, 'tools', 'apply_skill_fixes.py'))
tool = importlib.util.module_from_spec(spec); spec.loader.exec_module(tool)
ops, problems = tool.load([os.path.join(HERE, 'BY_HAND.txt')])
tool.ALLOWED = tuple(sorted({o['file'] for o in ops}))
found, _ = tool.run(ops, ROOT, apply=False)
problems += found
for p in problems: print('FAIL  ' + p)
print(f"BY HAND LIST: {'FAIL' if problems else 'PASS'}  {len(ops)} blocks in {len(tool.ALLOWED)} files; {len(problems)} do not fit. Nothing was written.")
sys.exit(1 if problems else 0)
