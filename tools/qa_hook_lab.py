#!/usr/bin/env python3
"""SELF-TEST of the hook lab (Ultra T28).   python tools/qa_hook_lab.py"""
import os, sys
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import hook_lab as H
import numpy as np, cv2
passed, failed = 0, []
def ok(c, what):
    global passed
    if c: passed += 1
    else: failed.append(what)
L1 = 'A son asks to bury his father.'
ok(H.headline_faults('LET ME BURY MY FATHER FIRST', L1) == [], 'a short headline that shares words with line 1 passes')
ok(any('no words' in f for f in H.headline_faults('', L1)), 'no headline is a fault')
ok(any('7 at most' in f for f in H.headline_faults('ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT', L1)), 'eight words is a fault')
ok(any('shares no word' in f for f in H.headline_faults('FOLLOW ME NOW', L1)), 'a headline with no word of line 1 is a fault')
ok(any('whole of line 1' in f for f in H.headline_faults('A SON ASKS TO BURY HIS FATHER', L1)), 'a headline that is the whole of line 1 is a fault')
tw = set(H.content('Why Did Jesus Say "Let the Dead Bury Their Dead"?'))
ok(H.thumb_check({'words': 'ME FIRST?', 'picture': 'x', 'proves': 'y'}, tw) == [], 'a two-word thumbnail that adds a word passes')
ok(any('3 at most' in f for f in H.thumb_check({'words': 'ONE TWO THREE FOUR', 'picture': 'x', 'proves': 'y'}, tw)), 'four words fail')
ok(any('adds no word' in f for f in H.thumb_check({'words': 'DEAD BURY', 'picture': 'x', 'proves': 'y'}, tw)), 'words the title already has fail')
ok(any('bait' in f for f in H.thumb_check({'words': 'SHOCKING TRUTH', 'picture': 'x', 'proves': 'y'}, tw)), 'a bait word fails')
ok(any('PROVES' in f for f in H.thumb_check({'words': 'ME FIRST?', 'picture': 'x', 'proves': ''}, tw)), 'a thumbnail that does not say what proves it fails')
S = ['let the dead bury their dead meaning', 'Matthew 8:22 meaning']
f, ph, cov = H.title_check('Why Did Jesus Say "Let the Dead Bury Their Dead"?', S); ok(f == [] and cov >= 0.5, 'a title holding the search words passes')
f, ph, cov = H.title_check('A Hard Saying Nobody Explains', S); ok(any('under half' in x for x in f), 'a title with none of the search words fails')
f, _, _ = H.title_check('X' * 61, []); ok(any('60 at most' in x for x in f), 'a 61-letter title fails')
f, _, _ = H.title_check('WHY DID JESUS SAY LET THE DEAD BURY THEIR DEAD', S); ok(any('capitals' in x for x in f), 'an all-capitals title fails')
f, _, _ = H.title_check('A long opening that says nothing at all for forty letters: let the dead bury', S); ok(any('60 at most' in x or 'after the first 40' in x for x in f), 'search words that come late are a fault')
lo, hi, mid = H.predict(100); ok(66 <= mid <= 74 and hi - lo >= 8, f'a score of 100 predicts about what Joseph did ({mid})')
lo2, hi2, mid2 = H.predict(65); ok(mid2 < mid - 12, f'a score of 65 predicts far lower ({mid2})')
ok(H.predict(20)[2] == H.predict(50)[2], 'the line is not stretched below the scores we have measured')
ok(abs(H.overlap([0, 0, 1, 1], [0, 0, 0.5, 1]) - 0.5) < 1e-6 and H.overlap([0, 0, 0.2, 0.2], [0.5, 0.5, 1, 1]) == 0, 'box overlap is a share of the first box')
# pictures made for the test: a bright figure on a dark plain field, in the action zone and in the button zone
def frame(cx, cy, text=None, small=False):
    im = np.full((1920, 1080, 3), 38, np.uint8); cv2.circle(im, (cx, cy), 170, (220, 200, 170), -1); cv2.circle(im, (cx - 60, cy - 20), 22, (20, 20, 20), -1); cv2.circle(im, (cx + 60, cy - 20), 22, (20, 20, 20), -1)
    if text: cv2.putText(im, text, (90, 330), cv2.FONT_HERSHEY_DUPLEX, 0.5 if small else 3.2, (255, 255, 255), 1 if small else 9, cv2.LINE_AA)
    return im
P = H.picture(frame(540, 760, 'HEADLINE')); ok(P['lift'] > 1.5 and P['ui'] < 0.2, f"a subject in the action zone pulls the eye there ({P['lift']}, {P['ui']})")
Q = H.picture(frame(540, 1720)); ok(Q['ui'] > 0.3 and any('buttons' in x for x in H.picture_faults(Q)), f"a subject in the bottom of the frame is flagged as under YouTube's own buttons ({Q['ui']})")
D = H.picture(np.full((1920, 1080, 3), 30, np.uint8)); ok(any('light' in x for x in H.picture_faults(D)), 'a dark flat frame fails the light floor')
ok(not any('light' in x for x in H.picture_faults(D, rough=True)), 'a rough frame is not judged on light')
B = H.picture(frame(540, 1000, 'HEADLINE')); T = H.picture(frame(540, 1000, 'a very small thin headline nobody can read', small=True))
ok(B['phone_kept'] is not None and (T['phone_kept'] is None or T['phone_kept'] < B['phone_kept'] - 0.1), f"thin small text keeps less at phone size than big bold text ({T['phone_kept']} against {B['phone_kept']})")
for f in failed: print('FAIL  ' + f)
print(f'HOOK LAB: {"FAIL" if failed else "PASS"}  {passed + len(failed)} checks, {len(failed)} failed'); sys.exit(1 if failed else 0)
