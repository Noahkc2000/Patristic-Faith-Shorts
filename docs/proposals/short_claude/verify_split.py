"""Prove that rules/*.md hold CLAUDE.md word for word: every line once, in order, nothing added.

  python docs/proposals/short_claude/verify_split.py [path of the long CLAUDE.md]

It takes lines 1 to 8 from the long file itself (the two mandatory rules and the title), then the rules files in order with
their headers off, and compares the result with the long file byte for byte (line endings normalised)."""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.dont_write_bytecode = True
from split_rules import MARK, PARTS, ROOT  # noqa: E402


def raw(path):
    with open(path, 'rb') as f:
        return f.read().replace(b'\r\n', b'\n')


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'CLAUDE.md')
    whole = raw(src)
    joined = b'\n'.join(whole.split(b'\n')[:8]) + b'\n'
    listed = {p[0] for p in PARTS}
    extra = sorted(set(os.listdir(os.path.join(HERE, 'rules'))) - listed)
    bad = [f'a file that is not part of the split: rules/{n}' for n in extra]
    end = 8
    for name, a, b, _, _ in PARTS:
        if a != end + 1:
            bad.append(f'{name} starts at line {a}, expected {end + 1}')
        end = b
        head, mark, body = raw(os.path.join(HERE, 'rules', name)).partition(MARK.encode() + b'\n')
        if not mark or head.count(b'\n') + 1 > 4:
            bad.append(f'{name}: the header is missing or longer than four lines')
        if body.count(b'\n') != b - a + 1:
            bad.append(f'{name}: {body.count(bytes([10]))} lines, expected {b - a + 1}')
        joined += body
    if joined != whole:
        x, y = joined.split(b'\n'), whole.split(b'\n')
        n = next((i for i, (p, q) in enumerate(zip(x, y)) if p != q), min(len(x), len(y)))
        bad.append(f'the text differs from {src} at line {n + 1} ({len(joined)} bytes against {len(whole)})')
    if bad:
        print('SPLIT FAILED:')
        for m in bad:
            print(' -', m)
        sys.exit(1)
    print('SPLIT OK: every line of CLAUDE.md is in exactly one file')
    print(f'({end} lines, {len(whole)} bytes, {len(PARTS)} files + lines 1 to 8)')


if __name__ == '__main__':
    main()
