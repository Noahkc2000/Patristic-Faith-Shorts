#!/usr/bin/env python3
"""pick_opener.py — suggest the opener family for the next Short (swipe-stopper skill, 2026-12-09).

Reads docs/opener_log.md and applies the rotation rules:
  1. never the same family as either of the last 2 videos
  2. no family more than twice in the last 6 videos
  3. must fit the video type; ranked by measured "Stayed %" (>= 70 % preferred), then by how rarely it has been used
Usage:
  python3 tools/pick_opener.py --type story     (story argument myth mystery debate history question interpretation)
  python3 tools/pick_opener.py --type myth --show-log
"""
import argparse
import os
import sys

FAMILIES = {
    'cold-open':           ('Cold open mid-action',  {'story', 'history'}),
    'verse-slam':          ('Verse slam',            {'interpretation', 'debate', 'argument'}),
    'myth-smash':          ('Myth smash',            {'myth', 'interpretation'}),
    'direct-you':          ('Direct "you"',          {'question', 'interpretation', 'argument'}),
    'big-number':          ('Big number',            {'mystery', 'history'}),
    'mystery-object':      ('Mystery object',        {'mystery', 'story'}),
    'split-contradiction': ('Split contradiction',   {'debate', 'argument', 'interpretation'}),
    'impossible-image':    ('Impossible image',      {'mystery', 'story'}),
    'flash-forward':       ('Flash-forward',         {'story'}),
    'overheard-line':      ('Overheard line',        {'story', 'question'}),
    'wrong-answer':        ('Wrong answer',          {'myth', 'question'}),
    'time-stamp':          ('Time stamp',            {'history'}),
    'pov':                 ('POV',                   {'story', 'question'}),
    'shocking-claim':      ('Shocking true claim',   {'debate', 'argument', 'question'}),
    # 2026-12-16 (retention max, Christian channel only — offered only with the default Christian log):
    'hidden-detail':       ('Known story, hidden detail', {'story', 'interpretation', 'mystery'}),
    'three-way':           ('Three-way comparison',  {'question', 'story', 'argument'}),
}
CHRISTIAN_ONLY = {'hidden-detail', 'three-way'}
TYPES = sorted({t for _, ts in FAMILIES.values() for t in ts})
LOG = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'opener_log.md')


def read_log(path=LOG):
    rows = []
    if not os.path.exists(path):
        return rows
    for line in open(path, encoding='utf-8'):
        c = [x.strip() for x in line.strip().strip('|').split('|')]
        if len(c) < 6 or c[2] not in FAMILIES:
            continue
        try:
            stayed = float(c[5].rstrip('%'))
        except ValueError:
            stayed = None
        rows.append({'date': c[0], 'video': c[1], 'family': c[2], 'stayed': stayed})
    return rows


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--type', required=True, choices=TYPES)
    ap.add_argument('--show-log', action='store_true')
    ap.add_argument('--log', default=LOG, help='opener log (Stickman channel: docs/opener_log_stickman.md)')
    a = ap.parse_args()
    rows = read_log(a.log)
    if a.show_log:
        for r in rows:
            print(f"  {r['date']}  {r['family']:20} {r['video']}  stayed={r['stayed'] if r['stayed'] is not None else '–'}")
        print()
    last2 = {r['family'] for r in rows[-2:]}
    last6 = [r['family'] for r in rows[-6:]]
    out = []
    for fid, (name, types) in FAMILIES.items():
        if a.type not in types or (fid in CHRISTIAN_ONLY and os.path.abspath(a.log) != os.path.abspath(LOG)):
            continue
        why = []
        blocked = False
        if fid in last2:
            blocked, why = True, why + ['used in the last 2 videos']
        if last6.count(fid) >= 2:
            blocked, why = True, why + ['already twice in the last 6']
        res = [r['stayed'] for r in rows if r['family'] == fid and r['stayed'] is not None]
        avg = sum(res) / len(res) if res else None
        uses = sum(1 for r in rows if r['family'] == fid)
        score = (avg if avg is not None else 66.0) - uses * 1.5   # unmeasured families get a neutral score
        out.append((blocked, -score, fid, name, avg, uses, why))
    out.sort()
    print(f"Opener families for a '{a.type}' video (last two used: {', '.join(r['family'] for r in rows[-2:]) or 'none'}):\n")
    for blocked, negs, fid, name, avg, uses, why in out:
        tag = 'BLOCKED' if blocked else ('BEST  ' if avg is not None and avg >= 70 else 'OK    ')
        res = f'{avg:.1f}% stayed' if avg is not None else 'no numbers yet'
        print(f"  [{tag}] {fid:20} {name:22} used {uses}x · {res}" + (f"  ({'; '.join(why)})" if why else ''))
    ok = [o for o in out if not o[0]]
    if not ok:
        sys.exit('\nEvery fitting family is blocked: pick the least-recent fitting family and vary framing, colour and sound.')
    print(f"\nPick: {ok[0][2]} — cards in .claude/skills/swipe-stopper/references/OPENER_FAMILIES.md")


if __name__ == '__main__':
    main()
