#!/usr/bin/env python3
"""ASKS: every sentence of the owner's note becomes a numbered ask that is closed with proof.

WHY (owner 2026-12-24: improve "the way you gather and generate all things i request or and all requests in my
prompts"; 2026-12-21: "you need to think more when editing my videos"). The owner writes long notes in one breath:
times that are a second off, typos, two or three asks in one sentence, a question in the middle, an "if it is fine,
leave it", a "keep the angle". Reading such a note once and starting work lost asks more than once. This tool makes
the note impossible to half-read:

  new    the note is cut into numbered pieces [S1] [S2] ...; every time in it ("0:35", "0:06 or 0:07") is turned
         into seconds, the shot it falls in, and a strip of real frames around it; an ASK SHEET is written with one
         block per piece for Claude to fill in (what he sees, what to MEASURE before choosing a cause, where else the
         same fault could be, what picture or number will show it is done).
  check  the gate before delivery: every piece of the note belongs to an ask (or is marked no-ask with a reason),
         every ask has a status, a proof file that exists (for a fix) and one plain sentence for the owner.
  say    prints the ASKED -> DONE list for the delivery message, in the owner's own words.

Usage
  python tools/asks.py new <video> --note note.txt [--version v6] [--final out/<video>/x.mp4] [--shots docs/<video>/shots.json]
  python tools/asks.py check <video> [--version v6]
  python tools/asks.py say <video> [--version v6]
  python tools/asks.py --self-test

The sheet is docs/<video>/asks_<version>.md (plain text blocks, easy to edit); the note is kept beside it word for word.
Guide: .claude/skills/owner-brief/SKILL.md
"""
import argparse
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

STATUSES = ('DONE', 'ANSWERED', 'KEPT', 'NOT DONE', 'RULE SAVED', 'FOLLOWED')
NEEDS_PROOF = ('DONE', 'KEPT')

# words that tell what KIND of ask a piece is (a guess for Claude to correct, never the final word)
KIND_CUES = [
    ('HOW', r"\b(without (stopping|asking)|dont ask|don't ask|no questions|full effort|max effort|highest effort|split (up|it|this|all|these)|use (opus|fable)|dont stop|don't stop|take your time|do this all|do all of this)\b"),
    ('STANDING', r"\b(always|every video|all videos|all my videos|going forward|from now on|in the future|for next time|never|keep this in mind|remember)\b"),
    ('KEEP', r"\b(keep (it|the|this|that)|exactly (how|the same|as)|the exact same|i like|leave (it|this|that)|dont change|don't change|stay the same)\b"),
    ('IF', r"\b(if (it|its|it's|this|that|he|she|they|you think|you believe|not|so|needed|necessary|possible|you can)|unless)\b"),
    ('QUESTION', r"(\?|\b(do you think|what do you|whats|what's|what is|what are|is it|is the|is this|is that|are the|are you|should (we|i|there|it)|would (he|she|it|they)|why does|why is|who is|how much|how can|tell me)\b)"),
    ('SWEEP', r"\b(anything else|everything|all flaws|any other|whole video|run through|double check (on )?(all|the whole|everything)|all (arms|hands|people|shots|scenes)|any (glitches|flaws|imperfections|mistakes))\b"),
    ('CHECK', r"\b(double check|make sure|check (and|if|that|the|for)|verify|look (it )?up|look up|research|compare)\b"),
    ('FIX', r"\b(fix|fox|make|can you|could you|add|remove|take away|take out|enhance|refine|smooth|clean up|change|redo|rebuild|put|give|show|move|turn|replace|unblur|complete|work on)\b"),
    # a fault that is only DESCRIBED ("his hand is the wrong way") is a fix too, even with no verb that asks for one
    ('FIX', r"\b(wrong|should|shouldnt|shouldn't|doesnt|doesn't|isnt|isn't|arent|aren't|not (holding|oriented|positioned|bent|drawn|attached|shown)|weird|unrealistic|inaccurate|glitch\w*|flipp\w*|flash\w*|flicker\w*|boxed|boxy|cut off|missing|incomplete|unclear|confus\w*|blurr?y|floating|going through|falling through|cover(ing|ed)|too (big|small|wide|long|short|quick|fast|slow|simple|dark|bright))\b"),
]
VERBS = r"\b(fix|fox|make|add|remove|take away|take out|enhance|refine|smooth|clean up|change|redo|rebuild|put|give|show|move|turn|replace|unblur|complete|keep|check|double check|look up|research|compare|tell me)\b"
TIME_RE = re.compile(r"(?<![\d:])(\d{1,2}):(\d{2})(?![\d:])")
WIDE_RE = re.compile(r"\b(before and after|a bit before|a bit after|around|or so|about|i believe|i think|somewhere|roughly)\b", re.I)


def fail(msg):
    print(msg)
    sys.exit(1)


# ------------------------------------------------------------------ the note -> pieces
def split_note(text):
    """Cut the note into pieces. Over-cutting is safe (pieces are only units of coverage); under-cutting hides asks."""
    text = re.sub(r"\s+", " ", text.strip())
    # 1. sentence ends
    parts = re.split(r"(?<=[.?!])\s+(?=\S)", text)
    out = []
    for p in parts:
        # 2. a new time mention in the middle of a run-on starts a new piece ("... at 0:25 the fathers arm ...")
        cuts = [m.start() for m in re.finditer(r"\b(?:at|around|from|by)\s+(?:i believe\s+|about\s+)?\d{1,2}:\d{2}", p, re.I)]
        cuts = [c for c in cuts if c > 40]   # a short lead-in ("whats in front of father at 0:26") stays one piece
        # 3. " also " starts a new piece
        cuts += [m.start() + 1 for m in re.finditer(r"\s(?:also|and also)\s", p, re.I) if m.start() > 12]
        cuts = sorted(set(cuts))
        last = 0
        for c in cuts:
            seg = p[last:c].strip()
            if len(seg) > 3:
                out.append(seg)
            last = c
        seg = p[last:].strip()
        if len(seg) > 3:
            out.append(seg)
    return out


def times_in(piece):
    ts = [int(m.group(1)) * 60 + int(m.group(2)) for m in TIME_RE.finditer(piece)]
    return ts, bool(WIDE_RE.search(piece)) or len(ts) > 1


def kinds_of(piece):
    ks = []
    for k, rx in KIND_CUES:
        if k not in ks and re.search(rx, piece, re.I):
            ks.append(k)
    return ks or ['FIX?']


def verbs_in(piece):
    seen = []
    for m in re.finditer(VERBS, piece, re.I):
        v = m.group(1).lower()
        if v not in seen:
            seen.append(v)
    return seen


# ------------------------------------------------------------------ times -> shots, strips
def load_shots(path):
    if not path or not os.path.exists(path):
        return []
    try:
        s = json.load(open(path, encoding='utf-8'))
    except Exception:
        return []
    s = s.get('shots', s) if isinstance(s, dict) else s
    out = []
    for i, sh in enumerate(s):
        if isinstance(sh, dict) and 't0' in sh and 't1' in sh:
            out.append({'id': str(sh.get('id', f's{i + 1}')), 't0': float(sh['t0']), 't1': float(sh['t1'])})
    return out


def shots_at(shots, t, wide):
    """A note's '0:35' means the clock showed 0:35: seconds 35.0 to 36.0. Owners are often a second off."""
    lo, hi = (t - 1.5, t + 2.5) if wide else (t - 0.5, t + 1.5)
    hit = [s for s in shots if s['t1'] > lo and s['t0'] < hi]
    core = [s for s in shots if s['t1'] > t and s['t0'] < t + 1.0]
    return core, [s for s in hit if s not in core]


def video_len(path):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path],
                       capture_output=True, text=True)
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


def make_strip(final, t, wide, out_path):
    """Six real frames around the time, side by side, with the time printed on each."""
    from PIL import Image, ImageDraw, ImageFont
    dur = video_len(final)
    lo, hi = (t - 1.5, t + 2.5) if wide else (t - 0.5, t + 1.5)
    n = 6
    ts = [max(0.0, min(dur - 0.05, lo + (hi - lo) * i / (n - 1))) for i in range(n)]
    tmp = tempfile.mkdtemp(prefix='asks_')
    W, H = 360, 640
    sheet = Image.new('RGB', (W * n, H), (0, 0, 0))
    try:
        font = ImageFont.truetype('arialbd.ttf', 26)
    except Exception:
        font = ImageFont.load_default()
    got = 0
    for i, tt in enumerate(ts):
        cell = os.path.join(tmp, f'c{i}.png')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', f'{tt:.3f}', '-i', final, '-frames:v', '1',
                        '-vf', f'scale={W}:{H}', '-update', '1', cell], capture_output=True, text=True)
        if not os.path.exists(cell):
            continue
        got += 1
        sheet.paste(Image.open(cell).convert('RGB'), (W * i, 0))
        d = ImageDraw.Draw(sheet)
        d.rectangle([W * i, 0, W * i + 118, 36], fill=(0, 0, 0))
        d.text((W * i + 8, 4), f'{tt:.2f} s', fill=(255, 255, 255), font=font)
    shutil.rmtree(tmp, ignore_errors=True)
    if not got:
        return False
    os.makedirs(os.path.dirname(out_path), exist_ok=True)
    sheet.save(out_path, quality=90)
    return os.path.exists(out_path)


# ------------------------------------------------------------------ the sheet
HEAD = """# ASKS: {video} {version}

Made by `tools/asks.py`. The note is below word for word, cut into numbered pieces. Every piece must belong to an
ask (or be listed under NO ASK with a reason). Fill in each ask AFTER looking at its strip of frames, BEFORE any fix.
Gate before delivery: `python tools/asks.py check {video} --version {version}`. Guide: `.claude/skills/owner-brief/SKILL.md`.

## THE NOTE, word for word

{pieces}

## NO ASK (pieces that ask for nothing, each with the reason)

{noask}

## THE ASKS

Kinds: FIX (change it) | CHECK (look, then decide; say what was found) | IF (do it only if the condition holds; say
which way it went) | QUESTION (answer it in plain words FIRST in the reply) | KEEP (must not change) |
SWEEP (look everywhere for more; say what was looked at) | STANDING (a rule for every video: save it) |
HOW (an instruction about the way of working: obey it, close it with FOLLOWED).
Status: DONE | ANSWERED | KEPT | NOT DONE | RULE SAVED | FOLLOWED.

"""

ASK = """### A{n} | {kind} | {when}
pieces:      {pieces}
he said:     "{quote}"
verbs:       {verbs}
strip:       {strip}
sees:
measure:
same fault:
done when:
status:
proof:
told him:

"""


def cmd_new(a):
    note_path = a.note
    text = sys.stdin.read() if note_path == '-' else open(note_path, encoding='utf-8').read()
    pieces = split_note(text)
    if not pieces:
        fail('FAIL  the note is empty')
    ddir = os.path.join(ROOT, 'docs', a.video)
    os.makedirs(ddir, exist_ok=True)
    shots = load_shots(a.shots or os.path.join(ddir, 'shots.json'))
    sheet = os.path.join(ddir, f'asks_{a.version}.md')
    if os.path.exists(sheet) and not a.force:
        fail(f'FAIL  {os.path.relpath(sheet, ROOT)} exists (pass --force to write it again; filled-in fields would be lost)')
    with open(os.path.join(ddir, f'asks_{a.version}_note.txt'), 'w', encoding='utf-8', newline='\n') as f:
        f.write(text.strip() + '\n')
    plines, blocks, noask = [], [], []
    n = 0
    strips_made = 0
    last_time = None
    for i, p in enumerate(pieces, 1):
        ts, wide = times_in(p)
        kinds = kinds_of(p)
        when = []
        strip_txt = []
        for t in ts:
            core, near = shots_at(shots, t, wide) if shots else ([], [])
            lab = f'{t // 60}:{t % 60:02d}'
            if core:
                lab += ' = ' + ' / '.join(f"{s['id']} ({s['t0']:.2f}-{s['t1']:.2f} s)" for s in core)
            if near:
                lab += ' ; also look at ' + ', '.join(s['id'] for s in near)
            when.append(lab)
            if a.final and os.path.exists(a.final):
                rel = f'out/{a.video}/asks_{a.version}/t{t // 60:02d}{t % 60:02d}_S{i}.jpg'
                if make_strip(a.final, t, wide, os.path.join(ROOT, rel)):
                    strip_txt.append(rel)
                    strips_made += 1
        plines.append(f'[S{i}] {p}')
        # a piece with no verb, no time and no question is offered as NO ASK for Claude to confirm
        if kinds == ['FIX?'] and not ts and not verbs_in(p):
            noask.append(f'- [S{i}] (reason: )')
            continue
        n += 1
        hint = f'no time given (the piece before spoke of {last_time}: same place?)' if last_time else 'no time given'
        last_time = ' / '.join(f'{t // 60}:{t % 60:02d}' for t in ts) if ts else None
        blocks.append(ASK.format(n=n, kind=' + '.join(kinds), when=' | '.join(when) if when else hint,
                                 pieces=f'S{i}', quote=p.replace('"', "'"), verbs=', '.join(verbs_in(p)) or '(none found)',
                                 strip=', '.join(strip_txt) if strip_txt else '(none: no time in this piece' + ('' if a.final else ', or no --final given') + ')'))
    body = HEAD.format(video=a.video, version=a.version, pieces='\n\n'.join(plines), noask='\n'.join(noask) or '(none)') + ''.join(blocks)
    with open(sheet, 'w', encoding='utf-8', newline='\n') as f:
        f.write(body)
    print(f'OK    {len(pieces)} pieces, {n} ask blocks, {strips_made} strips  ->  {os.path.relpath(sheet, ROOT)}')
    print('NEXT  look at every strip; merge pieces that are one ask, split a block that holds two (two verbs = often two asks);')
    print('      fill "sees", "measure", "same fault" and "done when" BEFORE any fix.')
    if not shots:
        print('NOTE  no shot list found: times were not matched to shots (pass --shots, or make docs/<video>/shots.json).')
    return 0


def parse_sheet(path):
    text = open(path, encoding='utf-8').read()
    m = re.search(r"## THE NOTE, word for word\s*(.*?)\s*## NO ASK", text, re.S)
    note = m.group(1) if m else ''
    piece_ids = re.findall(r"^\[S(\d+)\]", note, re.M)
    m = re.search(r"## NO ASK[^\n]*\n(.*?)\n## THE ASKS", text, re.S)
    noask_txt = m.group(1) if m else ''
    noask = {}
    for ln in noask_txt.splitlines():
        mm = re.match(r"\s*-\s*\[S(\d+)\]\s*\(reason:\s*(.*?)\)\s*$", ln)
        if mm:
            noask[mm.group(1)] = mm.group(2).strip()
    asks = []
    for blk in re.split(r"^### ", text, flags=re.M)[1:]:
        head, _, rest = blk.partition('\n')
        hm = re.match(r"A(\d+)\s*\|\s*(.*?)\s*\|\s*(.*)$", head.strip())
        if not hm:
            continue
        f = {'n': hm.group(1), 'kind': hm.group(2), 'when': hm.group(3)}
        key = None
        for ln in rest.splitlines():
            km = re.match(r"^(pieces|he said|verbs|strip|sees|measure|same fault|done when|status|proof|told him):\s*(.*)$", ln)
            if km:
                key = km.group(1)
                f[key] = km.group(2).strip()
            elif key and ln.strip() and not ln.startswith('#'):
                f[key] = (f[key] + ' ' + ln.strip()).strip()
        asks.append(f)
    return piece_ids, noask, asks


def check_sheet(path, quiet=False):
    piece_ids, noask, asks = parse_sheet(path)
    fails, warns = [], []
    used = set()
    for a in asks:
        for pid in re.findall(r"S(\d+)", a.get('pieces', '')):
            used.add(pid)
    for pid in piece_ids:
        if pid in used:
            continue
        if pid in noask:
            if not noask[pid]:
                fails.append(f'piece S{pid} is listed under NO ASK with no reason')
            continue
        fails.append(f'piece S{pid} of the note belongs to no ask and is not under NO ASK')
    if not asks:
        fails.append('the sheet has no asks')
    for a in asks:
        tag = f"A{a['n']}"
        st = a.get('status', '').strip()
        st_word = next((s for s in STATUSES if st.upper().startswith(s)), None)
        if not a.get('sees'):
            fails.append(f'{tag}: "sees" is empty (look at the frames and say what is there, before any fix)')
        kind = a.get('kind', '')
        how_only = kind.replace('HOW', '').replace('+', '').strip() in ('', 'FIX')
        if ('FIX' in kind or 'CHECK' in kind) and not ('HOW' in kind and how_only):
            if not a.get('measure'):
                fails.append(f'{tag}: "measure" is empty (what was measured or looked at BEFORE a cause was chosen)')
            if not a.get('same fault'):
                fails.append(f'{tag}: "same fault" is empty (where else could the same fault be? say what was looked at)')
        if not st_word:
            fails.append(f'{tag}: no status (one of: {", ".join(STATUSES)})')
            continue
        if st_word in ('NOT DONE', 'KEPT') and len(st) < len(st_word) + 8:
            fails.append(f'{tag}: status {st_word} needs its reason on the same line')
        if 'QUESTION' in kind and st_word not in ('ANSWERED', 'NOT DONE') and 'FIX' not in kind and 'CHECK' not in kind:
            warns.append(f'{tag}: a question is usually closed with ANSWERED')
        if 'STANDING' in kind and 'saved' not in (a.get('proof', '') + st).lower():
            fails.append(f'{tag}: a standing rule must say where it was saved (proof: saved to <memory or skill file>)')
        if st_word in NEEDS_PROOF:
            proofs = [p.strip() for p in re.split(r"[,;]\s*", a.get('proof', '')) if p.strip()]
            files = [p for p in proofs if re.search(r"\.(png|jpg|jpeg|mp4|md|json|txt|log)$", p, re.I)]
            if not files:
                fails.append(f'{tag}: status {st_word} needs a proof file (a still, a strip, a check log)')
            for p in files:
                if not os.path.exists(os.path.join(ROOT, p)) and not os.path.exists(p):
                    fails.append(f'{tag}: proof file not found: {p}')
        if not a.get('told him'):
            fails.append(f'{tag}: "told him" is empty (one plain sentence for the owner)')
        elif len(a['told him'].split()) > 45:
            warns.append(f'{tag}: "told him" is over 45 words; the owner reads on a phone')
    if not quiet:
        for w in warns:
            print('WARN ', w)
        for f in fails:
            print('FAIL ', f)
        print(f'ASKS  {len(asks)} asks, {len(piece_ids)} pieces of the note: ' + ('FAIL' if fails else 'PASS' + (' with warnings' if warns else '')))
    return fails, warns, asks


def sheet_path(a):
    p = os.path.join(ROOT, 'docs', a.video, f'asks_{a.version}.md')
    if not os.path.exists(p):
        fail(f'FAIL  no sheet at {os.path.relpath(p, ROOT)} (make it with: python tools/asks.py new {a.video} --note <file>)')
    return p


def cmd_check(a):
    fails, _, _ = check_sheet(sheet_path(a))
    return 1 if fails else 0


def cmd_say(a):
    fails, _, asks = check_sheet(sheet_path(a), quiet=True)
    print(f'ASKED -> DONE ({len(asks)} things in your note)')
    for x in asks:
        q = x.get('he said', '').strip('"')
        q = q if len(q) <= 90 else q[:87].rstrip() + '...'
        st = x.get('status', '?')
        st_word = next((s for s in STATUSES if st.upper().startswith(s)), '?')
        print(f"{x['n']}. \"{q}\"")
        print(f"   {st_word}: {x.get('told him', '(not written)')}")
    if fails:
        print(f'\nNOT READY: {len(fails)} fault(s); run: python tools/asks.py check {a.video} --version {a.version}')
    return 1 if fails else 0


# ------------------------------------------------------------------ self-test
SAMPLE = ("At 0:35 the fathers hand is the wrong way his thumb should face his body unless you meant to do that. "
          "At 0:06 or 0:07 can you make him look like hes behind the window i want it exactly how it is but the sill should cover his body. "
          "Everything else looks good just double check the beard from behind. Do you think the ending is good? "
          "also make it with shoes if he has shoes like make it consistent in all videos i make. Thanks.")


def self_test():
    ok = 0
    bad = []

    def t(name, cond):
        nonlocal ok
        if cond:
            ok += 1
        else:
            bad.append(name)

    pieces = split_note(SAMPLE)
    t('the note is cut into 6 pieces', len(pieces) == 6)
    t('nothing of the note is lost', sum(len(p) for p in pieces) >= len(re.sub(r"\s+", " ", SAMPLE)) - len(pieces) - 2)
    ts, wide = times_in(pieces[1])
    t('two times are read from "0:06 or 0:07"', ts == [6, 7] and wide)
    t('a single time is not wide', times_in(pieces[0]) == ([35], False))
    t('IF is seen in "unless you meant to"', 'IF' in kinds_of(pieces[0]))
    t('KEEP is seen in "exactly how it is"', 'KEEP' in kinds_of(pieces[1]))
    t('CHECK is seen in "double check"', 'CHECK' in kinds_of(pieces[2]))
    t('QUESTION is seen', 'QUESTION' in kinds_of(pieces[3]))
    t('STANDING is seen in "all videos"', 'STANDING' in kinds_of(pieces[4]))
    t('a typo verb is still found ("fox")', 'fox' in verbs_in('can you fox this please'))
    shots = [{'id': 's1', 't0': 0, 't1': 5.0}, {'id': 's2', 't0': 5.0, 't1': 6.4}, {'id': 's3', 't0': 6.4, 't1': 9}, {'id': 's4', 't0': 34.8, 't1': 37.4}]
    core, near = shots_at(shots, 35, False)
    t('0:35 lands in the shot that covers 35 to 36 s', [s['id'] for s in core] == ['s4'])
    core, near = shots_at(shots, 6, True)
    t('"0:06 or 0:07" offers both shots around the cut', {s['id'] for s in core} == {'s2', 's3'})

    tmpv = '_asks_selftest'
    ddir = os.path.join(ROOT, 'docs', tmpv)
    odir = os.path.join(ROOT, 'out', tmpv)
    shutil.rmtree(ddir, ignore_errors=True)
    try:
        os.makedirs(ddir)
        note = os.path.join(ddir, 'n.txt')
        open(note, 'w', encoding='utf-8').write(SAMPLE)
        ns = argparse.Namespace(video=tmpv, note=note, version='v1', final=None, shots=None, force=False)
        cmd_new(ns)
        sheet = os.path.join(ddir, 'asks_v1.md')
        t('the sheet is written', os.path.exists(sheet))
        fails, _, asks = check_sheet(sheet, quiet=True)
        t('an unfilled sheet fails', len(fails) > 0)
        t('"Thanks." is offered as NO ASK and fails with no reason', any('NO ASK with no reason' in f for f in fails))
        t('five ask blocks', len(asks) == 5)
        # fill it in
        proof = os.path.join(ddir, 'proof.png')
        open(proof, 'wb').write(b'x')
        txt = open(sheet, encoding='utf-8').read()
        rel = os.path.relpath(proof, ROOT).replace('\\', '/')
        txt = txt.replace('(reason: )', '(reason: a thank-you, nothing to do)')
        txt = re.sub(r"sees:\s*\n", 'sees:        the hand shows its palm\n', txt)
        txt = re.sub(r"measure:\s*\n", 'measure:     the rig numbers for that hand at that frame\n', txt)
        txt = re.sub(r"same fault:\s*\n", 'same fault:  every other hanging hand in the video, none found\n', txt)
        txt = re.sub(r"status:\s*\n", 'status:      DONE\n', txt)
        txt = re.sub(r"proof:\s*\n", f'proof:       {rel}, saved to memory footwear\n', txt)
        txt = re.sub(r"told him:\s*\n", 'told him:    The hand now shows its back, thumb toward his body.\n', txt)
        open(sheet, 'w', encoding='utf-8', newline='\n').write(txt)
        fails, warns, asks = check_sheet(sheet, quiet=True)
        t('a filled sheet passes', not fails)
        # break things one at a time
        def broken(old, new, count=1):
            b = txt.replace(old, new, count)
            p2 = os.path.join(ddir, 'asks_bad.md')
            open(p2, 'w', encoding='utf-8', newline='\n').write(b)
            return check_sheet(p2, quiet=True)[0]
        t('a missing status fails', any('no status' in f for f in broken('status:      DONE\n', 'status:      \n')))
        t('a missing proof file fails', any('proof file not found' in f for f in broken(rel, 'out/none/x.png')))
        t('DONE with no proof file fails', any('needs a proof file' in f for f in broken(f'proof:       {rel}, saved to memory footwear\n', 'proof:       looked fine\n')))
        t('a dropped piece fails', any('belongs to no ask' in f for f in broken('pieces:      S1\n', 'pieces:      \n')))
        t('NOT DONE with no reason fails', any('needs its reason' in f for f in broken('status:      DONE\n', 'status:      NOT DONE\n')))
        t('an empty "told him" fails', any('"told him" is empty' in f for f in broken('told him:    The hand now shows its back, thumb toward his body.\n', 'told him:    \n')))
        t('an empty "measure" on a fix fails', any('"measure" is empty' in f for f in broken('measure:     the rig numbers for that hand at that frame\n', 'measure:     \n')))
    finally:
        shutil.rmtree(ddir, ignore_errors=True)
        shutil.rmtree(odir, ignore_errors=True)
    print(f'asks.py self-test: {ok} passed, {len(bad)} failed')
    for b in bad:
        print('  FAILED:', b)
    return 1 if bad else 0


def main():
    if '--self-test' in sys.argv:
        sys.exit(self_test())
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    n = sub.add_parser('new')
    n.add_argument('video')
    n.add_argument('--note', required=True, help='a text file with the note word for word, or - for stdin')
    n.add_argument('--version', default='v1')
    n.add_argument('--final', help='the video the note is about (strips of real frames are cut from it)')
    n.add_argument('--shots', help='a shot list (default docs/<video>/shots.json)')
    n.add_argument('--force', action='store_true')
    for name in ('check', 'say'):
        c = sub.add_parser(name)
        c.add_argument('video')
        c.add_argument('--version', default='v1')
    a = ap.parse_args()
    sys.exit({'new': cmd_new, 'check': cmd_check, 'say': cmd_say}[a.cmd](a))


if __name__ == '__main__':
    main()
