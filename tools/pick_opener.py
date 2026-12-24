#!/usr/bin/env python3
"""pick_opener.py — suggest the opener family for the next Short (swipe-stopper skill, 2026-12-09).

Reads docs/opener_log.md and applies the rotation rules:
  1. never the same family as either of the last 2 videos
  2. no family more than twice in the last 6 videos
  3. must fit the video type; ranked by how rarely it has been used; a measured "Stayed %" counts only when THREE or more videos used it
     (2026-12-24: one video cannot rank a family; rotation is for variety, not a proven retention lever)
Usage:
  python tools/pick_opener.py --type story     (story argument myth mystery debate history question interpretation)
  python tools/pick_opener.py --type myth --show-log
  python tools/pick_opener.py --type story --devices [--family cold-open] [--holy]
      the FIRST-2-SECOND DEVICE (what the eye sees happen in frames 0 to 60; 2026-12-21): never the device of either of the
      last 2 videos, none more than twice in the last 6. Devices are read from "device <id>" in the Frame-0 column of the log.
      --holy = a holy figure is the subject of frame 0 (devices that may not be used on one are blocked).
      Cards: .claude/skills/swipe-stopper/references/FIRST_2_DEVICES.md
"""
import argparse
import os
import re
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
# id: (what happens, the families it suits best, allowed when a holy figure is the subject of frame 0)
DEVICES = {
    'frozen-peak':     ('the famous action already happening, stopped a moment before it lands', {'cold-open', 'flash-forward', 'impossible-image'}, False),
    'mid-fall':        ('a thing already falling: it lands, breaks or is caught',               {'cold-open', 'mystery-object', 'impossible-image'}, False),
    'hand-enters':     ('a hand comes into frame and does something to the subject',            {'direct-you', 'overheard-line', 'hidden-detail', 'cold-open', 'mystery-object'}, True),
    'eyes-snap':       ('a close face: the eyes open or snap to us, the face changes',          {'cold-open', 'overheard-line', 'shocking-claim'}, False),
    'cross-out':       ('a claim everyone has heard is struck through or stamped',              {'myth-smash', 'wrong-answer', 'shocking-claim'}, True),
    'count-up':        ('a number runs up to a figure far too big or too small',                {'big-number', 'time-stamp', 'hidden-detail'}, True),
    'scale-pair':      ('two things side by side, tiny and huge, both whole',                   {'split-contradiction', 'big-number', 'three-way'}, False),
    'light-change':    ('the light of the whole place changes from a source we can see',        {'impossible-image', 'cold-open', 'time-stamp', 'verse-slam'}, True),
    'empty-place':     ('a place everyone can name with its person missing',                    {'mystery-object', 'hidden-detail', 'time-stamp'}, True),
    'object-to-lens':  ('a small object held out to the lens and turned over',                  {'mystery-object', 'hidden-detail', 'pov'}, True),
    'page-and-finger': ('a page everyone knows; a finger lands on one word',                    {'verse-slam', 'hidden-detail', 'myth-smash', 'wrong-answer'}, True),
    'transform':       ('the popular form becomes the true form in one travelling sweep',       {'hidden-detail', 'impossible-image', 'myth-smash'}, False),
    'pov-threat':      ('from the viewer\'s own eyes, hands in frame, the thing they face ahead', {'pov', 'direct-you'}, False),
    'whisper-quote':   ('a close face says a line we know; the listener reacts in the same frame', {'overheard-line', 'verse-slam'}, True),
    'rewind':          ('the end of a known story runs backward and stops on the question',     {'flash-forward'}, False),
    'door-opens':      ('a shut door, stone or curtain opens a hand\'s width',                  {'mystery-object', 'impossible-image', 'cold-open'}, True),
    'aftermath':       ('the result first, one last piece still moving',                         {'flash-forward', 'mystery-object'}, False),
    'split-wipe':      ('the frame cut in two; the dividing line slides',                        {'split-contradiction', 'three-way', 'wrong-answer', 'myth-smash'}, True),
}
ANTI_DEVICE = 'label-on-a-pose'   # a familiar figure standing under a caption that names him: what a plan with no device is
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
        sm = re.match(r'\s*(\d+(?:\.\d+)?)', c[5])   # "70.3 (WORKING opening ...)" counts; "PREDICTION 67-75 %" and "–" do not
        stayed = float(sm.group(1)) if sm else None
        dm = re.search(r'device ([a-z\-]+)', c[3])
        rows.append({'date': c[0], 'video': c[1], 'family': c[2], 'stayed': stayed, 'device': dm.group(1) if dm else None})
    return rows


def pick_device(rows, a):
    tagged = [r for r in rows if r['device']]
    last2 = [r['device'] for r in tagged[-2:]]
    last6 = [r['device'] for r in tagged[-6:]]
    pairs = {(r['family'], r['device']) for r in tagged[-8:]}
    fams = {a.family} if a.family else {f for f, (_n, ts) in FAMILIES.items() if a.type in ts}
    out = []
    for did, (what, fits, holy_ok) in DEVICES.items():
        why = []; blocked = False
        if not (fits & fams): continue
        if a.holy and not holy_ok: blocked = True; why.append('not on a holy figure')
        if did in last2: blocked = True; why.append('used in the last 2 videos')
        if last6.count(did) >= 2: blocked = True; why.append('already twice in the last 6')
        if a.family and (a.family, did) in pairs: blocked = True; why.append(f'the pair {a.family} + {did} is in the last 8')
        res = [r['stayed'] for r in tagged if r['device'] == did and r['stayed'] is not None]
        avg = sum(res) / len(res) if res else None
        uses = sum(1 for r in tagged if r['device'] == did)
        out.append((blocked, -((avg if len(res) >= 3 else 66.0) - uses * 1.5), did, what, avg, uses, why, len(res)))
    out.sort()
    print(f"First-2-second devices for a '{a.type}' video" + (f", family {a.family}" if a.family else '') + (', holy figure on frame 0' if a.holy else '')
          + f" (last two used: {', '.join(last2) or 'none logged'}):\n")
    for blocked, _s, did, what, avg, uses, why, nres in out:
        tag = 'BLOCKED' if blocked else ('BEST  ' if nres >= 3 and avg >= 70 else 'OK    ')
        res = (f'{avg:.1f}% stayed' + ('' if nres >= 3 else f' (n={nres}: not ranked)')) if avg is not None else 'no numbers yet'
        print(f"  [{tag}] {did:16} used {uses}x · {res:15} {what}" + (f"  ({'; '.join(why)})" if why else ''))
    ok = [o for o in out if not o[0]]
    if not ok:
        sys.exit('\nEvery fitting device is blocked: take the least recent one and change the family.')
    print(f"\nPick: {ok[0][2]}   (write it in hook_plan.json as \"device\" and at the start of the Frame-0 cell of the log row as \"device {ok[0][2]} ·\")")
    print(f"Never: {ANTI_DEVICE} (no device at all). Cards: .claude/skills/swipe-stopper/references/FIRST_2_DEVICES.md")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--type', required=True, choices=TYPES)
    ap.add_argument('--show-log', action='store_true')
    ap.add_argument('--log', default=LOG, help='opener log (Stickman channel: docs/opener_log_stickman.md)')
    ap.add_argument('--devices', action='store_true', help='rank the first-2-second devices (FIRST_2_DEVICES.md)')
    ap.add_argument('--family', help='with --devices: the opener family already picked')
    ap.add_argument('--holy', action='store_true', help='with --devices: a holy figure is the subject of frame 0')
    a = ap.parse_args()
    rows = read_log(a.log)
    if a.devices:
        return pick_device(rows, a)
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
        score = (avg if len(res) >= 3 else 66.0) - uses * 1.5   # fewer than three measured videos = a neutral score (2026-12-24)
        out.append((blocked, -score, fid, name, avg, uses, why, len(res)))
    out.sort()
    print(f"Opener families for a '{a.type}' video (last two used: {', '.join(r['family'] for r in rows[-2:]) or 'none'}):\n")
    for blocked, negs, fid, name, avg, uses, why, nres in out:
        tag = 'BLOCKED' if blocked else ('BEST  ' if nres >= 3 and avg >= 70 else 'OK    ')
        res = (f'{avg:.1f}% stayed' + ('' if nres >= 3 else f' (n={nres}: not ranked)')) if avg is not None else 'no numbers yet'
        print(f"  [{tag}] {fid:20} {name:22} used {uses}x · {res}" + (f"  ({'; '.join(why)})" if why else ''))
    ok = [o for o in out if not o[0]]
    if not ok:
        sys.exit('\nEvery fitting family is blocked: pick the least-recent fitting family and vary framing, colour and sound.')
    print(f"\nPick: {ok[0][2]} — cards in .claude/skills/swipe-stopper/references/OPENER_FAMILIES.md")


if __name__ == '__main__':
    main()
