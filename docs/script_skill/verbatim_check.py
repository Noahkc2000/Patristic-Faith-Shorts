"""Proof that the owner's rules are in the skill WORD FOR WORD.
Reads his message as he sent it (owner_text_v1.txt, saved from the session record) and looks for every line of it in
.claude/skills/human-retention-scriptwriter/SKILL.md. Lines that are not rules (his request sentences, the paste
markers, the rows of = signs) are skipped and listed. Two lines of his paste arrived damaged and are handled openly:
line 34 held two rules glued together, and the sentence of line 45 was finished on line 25.
Run:  python docs/script_skill/verbatim_check.py     (prints PASS or the missing lines; exit 0 or 1)"""
import io, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
root = os.path.dirname(os.path.dirname(here))
src = io.open(os.path.join(here, 'owner_text_v1.txt'), encoding='utf-8').read().split('\n')
skill = io.open(os.path.join(root, '.claude', 'skills', 'human-retention-scriptwriter', 'SKILL.md'), encoding='utf-8').read()
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
hay = norm(skill)
SKIP_STARTS = ('Create a comprehensive', 'Encode every rule below', 'also let know', 'Update `.claude/skills/human-retention',
               '<pasted_content', '</pasted_content')
rules, skipped, missing = [], [], []
for n, line in enumerate(src, 1):
    s = line.strip()
    if not s:
        continue
    if set(s) == {'='} or s.startswith(SKIP_STARTS):
        skipped.append(n)
        continue
    parts = [line]
    if n == 34:                                   # two rules glued in the paste
        cut = line.index('Line 1.') + len('Line 1.')
        parts = [line[:cut], line[cut:]]
    for part in parts:
        rules.append((n, part))
        if norm(part) not in hay:
            missing.append((n, part))
joined = norm(src[44] + src[24])                  # line 45 + line 25: one sentence
if joined not in hay:
    missing.append((45, 'the sentence of lines 45 and 25, joined'))
order = [hay.find(norm(f'{k}. ')) for k in range(1, 10)]
heads = ['1. HUMAN VOICE', '2. NARRATIVE PSYCHOLOGY', '3. SENSORY GROUNDING', '4. DUAL-MODE PACING', '5. MULTIMODAL SCRIPTING',
         '6. THEOLOGICAL & HISTORICAL INTEGRITY', '7. WORD BUDGETS', '8. INTERACTIVE EXECUTION WORKFLOW', '9. CONDITIONAL HUMOR']
pos = [hay.find('## ' + h) for h in heads]
in_order = all(p >= 0 for p in pos) and pos == sorted(pos)
print(f'{len(rules)} rule lines of the owner looked for, {len(skipped)} lines skipped (requests, markers, = rows)')
for n, part in missing:
    print(f'  MISSING line {n}: {part[:110]}')
print('the nine sections stand in order 1 to 9:', 'yes' if in_order else 'NO')
ok = not missing and in_order
print('VERBATIM CHECK:', 'PASS' if ok else 'FAIL')
sys.exit(0 if ok else 1)
