#!/usr/bin/env python3
"""diagnose_retention.py — turn a Short's YouTube numbers into ONE diagnosis and the fix (2026-12-11).

Two checkpoints (FIRST_2_SECONDS_RESEARCH.md Part G):
  A = "Stayed to watch" %  (Studio → the Short → Analytics → "Shown in feed: stayed to watch"; the swipe decision, frame 0)
  B = the retention curve at ~10–15 s (the curve is drawn ONLY from people who stayed, so B = "did the opening's promise
      keep them once they knew what the video is?")
Then the SHAPE of the rest of the curve (cliff · slow bleed · mid-clip cliff · end drop).

  python3 tools/diagnose_retention.py --stayed 64 --dur 50 --curve "0:100,4:90,8:70,12:66,20:63,30:60,40:55,46:42,50:40"
  python3 tools/diagnose_retention.py --stayed 64 --dur 50 --csv curve.csv [--words src/data/<name>_words.json]
      [--answer-at 31]   # second the hook's question is answered (the "promise paid" moment)
  (retention_from_recording.py --csv curve.csv writes the CSV from the owner's screen recording.)

Bands for A come from Galloway's Shorts study (< 60 % rarely performs, 70–90 % strong). Bands for B and the slopes are
PROVISIONAL (our own 3 measured videos + vendor curves): replace them with the channel's own median once ≥ 5 videos are
logged in .claude/skills/retention-script/SKILL.md §6. Judge only after ≥ 1,000 "shown in feed", always at the same
checkpoint (48 h), and change a production rule only after 3 videos point the same way.
"""
import argparse
import json
import sys

try: sys.stdout.reconfigure(encoding='utf-8')          # a Windows console cannot print the ≥ sign otherwise (2026-12-20)
except Exception: pass

A_STRONG, A_WEAK = 70.0, 60.0          # Galloway (O)
B_HOLD, B_LEAK = 75.0, 62.0            # provisional (our curves: canon fell to ~65 by 8 s)
BLEED_SLOPE = -0.9                     # points per second through the middle (provisional)
CLIFF_WINDOW = 8.0                     # a drop this big inside ~4 s after 10 s = a mid-clip cliff
END_DROP = 10.0                        # last 4 s


def parse_curve(text):
    pts = []
    for part in text.split(','):
        t, v = part.split(':')
        pts.append((float(t), float(v)))
    return sorted(pts)


def read_csv(path):
    pts = []
    for line in open(path):
        line = line.strip()
        if not line or line[0].isalpha():
            continue
        t, v = line.split(',')[:2]
        pts.append((float(t), float(v)))
    return sorted(pts)


def at(pts, t):
    """Linear read of the curve at time t."""
    if t <= pts[0][0]:
        return pts[0][1]
    for (t0, v0), (t1, v1) in zip(pts, pts[1:]):
        if t0 <= t <= t1:
            return v0 + (v1 - v0) * (t - t0) / max(t1 - t0, 1e-6)
    return pts[-1][1]


def words_between(words, t0, t1):
    return ' '.join(w for s, w in words if t0 <= s < t1)


def load_words(path):
    if not path:
        return []
    w = json.load(open(path))
    if isinstance(w, dict):
        w = w.get('words', w.get('segments', []))
    out = []
    for x in w:
        s = x.get('start', x.get('s'))
        txt = x.get('word', x.get('text', x.get('w', '')))
        if s is not None:
            out.append((float(s), str(txt).strip()))
    return out


def diagnose(stayed, pts, dur, answer_at=None, words=()):
    """Return a list of (label, detail, fix) findings, most important first."""
    found = []
    start = at(pts, 0.0)
    b = at(pts, 12.0) if dur >= 16 else at(pts, dur * 0.6)
    # Baseline: a Shorts curve starts ABOVE 100 % when people replay it (loops/rewatches count again at 0 s). Those
    # replays are a GOOD sign, so never divide by them (2026-12-14: Joseph started at 167 % and was wrongly called
    # "coherence"). Above 100 the baseline is 100 = everyone who stayed; below 100 it is the curve's own start.
    base = 100.0 if start >= 100.0 else start
    b_rel = 100.0 * b / max(base, 1e-6)

    # ---- checkpoint A x checkpoint B (the four combinations) ----
    a_lvl = 'high' if stayed >= A_STRONG else ('low' if stayed < A_WEAK else 'mid')
    b_lvl = 'high' if b_rel >= B_HOLD else ('low' if b_rel < B_LEAK else 'mid')
    if a_lvl != 'high' and b_lvl != 'low':
        found.append(('HOOK (frame 0) is the constraint',
                      f'stayed {stayed:.0f} % but the people who stayed held ({b_rel:.0f} % at ~12 s): the body works.',
                      'Change ONLY the first second: swipe-stopper FIRST_2_SECONDS.md §2 thumbnail test + qa_first2s.py; '
                      'topic clear on mute (AUDIENCE_FIT.md). Keep the script body.'))
    if a_lvl == 'high' and b_lvl == 'low':
        found.append(('COHERENCE: the hook promised more than the next seconds paid',
                      f'stayed {stayed:.0f} % (good) but only {b_rel:.0f} % of them are still watching at ~12 s.',
                      'Do NOT make the hook stronger. Pay part of the promise sooner (a concrete new fact by 8–15 s), or '
                      'make line 1 promise exactly what the video delivers (retention-script §2 "promise note").'))
    if a_lvl != 'high' and b_lvl == 'low':
        found.append(('HOOK and BODY both weak',
                      f'stayed {stayed:.0f} %, and only {b_rel:.0f} % of the stayers are still watching at ~12 s.',
                      'Fix the first second first (one variable at a time), then the 3–15 s stretch on the next video.'))
    if a_lvl == 'high' and b_lvl != 'low':
        found.append(('WORKING opening', f'stayed {stayed:.0f} %, held {b_rel:.0f} % at ~12 s.',
                      'Log the opener family + frame-0 numbers (docs/opener_log.md); reuse the FORMAT, not the exact shot.'))

    # ---- curve shape after the opening ----
    mid = [p for p in pts if 10 <= p[0] <= dur - 5]
    slope = (mid[-1][1] - mid[0][1]) / (mid[-1][0] - mid[0][0]) if len(mid) > 1 else 0.0
    cliffs = []
    t = 10.0
    while t + 4 <= dur - 4:
        d = at(pts, t + 4) - at(pts, t)
        before = at(pts, t) - at(pts, t - 4)
        if d <= -CLIFF_WINDOW and d < 1.3 * before:      # steeper than the 4 s before = a knee, not smooth decay
            cliffs.append((d, t))
        elif d <= -5.0 and d < 1.6 * before and d < 1.6 * (at(pts, t + 8) - at(pts, t + 4)):
            cliffs.append((d, t))                         # a smaller knee, clearly steeper than both neighbours
        t += 1.0
    if cliffs:
        d, t0 = min(cliffs)
        said = words_between(words, t0, t0 + 4) if words else ''
        found.append(('MID-CLIP CLIFF',
                      f'{d:+.0f} points between {t0:.0f} and {t0 + 4:.0f} s' + (f' — "{said}"' if said else ''),
                      'Cut or rewrite that line, do not touch the hook. Typical causes: an answer given early, a line that '
                      'sounds like an ending, a context dump (dates/maps/names) — qa_script.py S9/S12.'))
    late = [p for p in pts if dur * 0.6 <= p[0] <= dur]
    late_slope = (late[-1][1] - late[0][1]) / (late[-1][0] - late[0][0]) if len(late) > 1 else 0.0
    if late_slope <= BLEED_SLOPE:                         # judged on the last 40 %: early decay is loopers leaving
        found.append(('SLOW BLEED', f'the middle falls {slope:.2f} points/s, the last 40 % {late_slope:.2f} points/s.',
                      'Information density: a new visible fact or picture every ~2 s, a re-hook at 35–60 %, shorter '
                      'video (the shortest length that lands).'))
    end = at(pts, dur - 4) - at(pts, dur)
    if end >= END_DROP:
        found.append(('END DROP', f'{end:.0f} points lost in the last 4 s.',
                      'Viewers felt the end before it came: no ending-shaped line before the payoff, payoff = last line, '
                      'cut 0.3–0.6 s after it (CHANNEL_DIRECTION §5).'))
    if answer_at is not None:
        frac = answer_at / dur
        if frac < 0.5:
            found.append(('PROMISE PAID TOO EARLY', f'the hook is answered at {answer_at:.0f} s ({frac:.0%} of the video).',
                          'Move the answer to 60–75 % and give the 3–15 s stretch a widening fact instead (retention-script §2).'))
        elif frac > 0.85 and (late_slope <= BLEED_SLOPE or end >= END_DROP / 2):
            # a late answer is only a problem when people leave before it (Joseph 2026-12-14: answer at 95 %, last
            # 40 % fell only -0.43 points/s because small pieces were paid all the way — that is a WORKING late payoff)
            found.append(('PROMISE PAID TOO LATE', f'the hook is answered at {answer_at:.0f} s ({frac:.0%}).',
                          'Pay a small part by ~12–18 s (the second hook) so the viewer trusts the note.'))
    bumps = []
    for t in range(3, 9):
        d2 = at(pts, t + 2) - at(pts, t)
        prev = at(pts, t) - at(pts, t - 2)
        if d2 <= -8 and d2 < 1.6 * prev:
            bumps.append((d2, t))
    if bumps:
        d2, t0 = min(bumps)
        said = words_between(words, t0 - 0.5, t0 + 2) if words else ''
        found.append(('EARLY BUMP (after the hook)',
                      f'{d2:+.0f} points between {t0} and {t0 + 2} s, steeper than the seconds before'
                      + (f' — "{said}"' if said else ''),
                      'The first change after the hook lost people: usually a jump to a new place/person that the hook '
                      'did not promise. Keep the hook\'s subject on screen into the first cut, or make the cut ESCALATE it.'))
    if start > 100:
        found.append(('LOOP / REWATCH', f'the curve starts at {start:.0f} % — people replay the opening or the loop.',
                      'Keep the loop seam (LoopWhip into the exact frame 0).'))
    return found, dict(start=start, b=b, b_rel=b_rel, slope=slope, end=end, late=late_slope)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--stayed', type=float, required=True, help='"Stayed to watch" %% from Studio')
    ap.add_argument('--dur', type=float, required=True, help='video length in seconds')
    ap.add_argument('--curve', help='"t:pct,t:pct,…" points read off the retention chart')
    ap.add_argument('--csv', help='t,retention CSV (retention_from_recording.py --csv)')
    ap.add_argument('--words', help='src/data/<name>_words.json to show which words sit on a drop')
    ap.add_argument('--answer-at', type=float, help='second the hook question is answered')
    a = ap.parse_args()
    if not (a.curve or a.csv):
        sys.exit('Give --curve or --csv.')
    pts = parse_curve(a.curve) if a.curve else read_csv(a.csv)
    if pts[0][0] > 0.5:
        pts = [(0.0, pts[0][1])] + pts
    found, m = diagnose(a.stayed, pts, a.dur, a.answer_at, load_words(a.words))
    print(f'\nCheckpoint A  stayed to watch: {a.stayed:.0f} %   (strong ≥ {A_STRONG:.0f}, weak < {A_WEAK:.0f})')
    print(f'Checkpoint B  at ~12 s: {m["b"]:.0f} % = {m["b_rel"]:.0f} % of those who stayed   (holds ≥ {B_HOLD:.0f}, leaks < {B_LEAK:.0f}; provisional)')
    print(f'Middle slope {m["slope"]:.2f} points/s · last 40 % {m["late"]:.2f} points/s · last 4 s {-m["end"]:+.0f} points · start {m["start"]:.0f} %\n')
    for i, (label, detail, fix) in enumerate(found, 1):
        print(f'{i}. {label}\n   {detail}\n   FIX: {fix}\n')
    print('Rules: judge after ≥ 1,000 shown in feed, same 48 h checkpoint; change one thing per video; a rule changes only '
          'after 3 videos agree. Never delete and re-upload a Short to retest it (YouTube: can be treated as spam).')


if __name__ == '__main__':
    main()
