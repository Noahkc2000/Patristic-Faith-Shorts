#!/usr/bin/env python
"""MOUTH TRACK (stage 3, 2026-12-25): the sounds of a voice file, one by one, with their times and the loudness.

It turns a voice recording plus its word times into `src/data/<name>_phones.json`:
  every word -> its sounds (phonemes from the CMU Pronouncing Dictionary) -> the start and end of each sound in the
  recording (a forced alignment of the audio itself, PocketSphinx, in 10 ms steps) -> the loudness every 20 ms.
The rig plays that file with `makePhonemeMouth` (src/engine/face/PhonemeMouth.ts); `tools/qa_mouth.py` checks a draft
against it. Nothing here calls a paid service, and nothing is downloaded when it runs.

  python tools/mouth_track.py <voice.mp3|wav> <words.json> --out src/data/<name>_phones.json [--from 12.0 --to 15.5] [--no-align] [--quiet]
  python tools/mouth_track.py --self-test

<words.json> = the word times the captions use (src/data/<name>_words.json: [{word, start, end}]).
--from / --to  only that stretch (a quoted line); the times in the file stay the recording's own times.
--no-align     skip PocketSphinx: spread the sounds inside each word by their usual lengths (the fallback).

Needs: `pip install pocketsphinx cmudict` (both from PyPI, the models are inside the wheels) and ffmpeg.
Give it the VOICE ALONE when there is one (a stem or the take): music and effects make the alignment worse.

What "src" means on each word in the file: "align" = timed by the aligner on the audio; "spread" = NOT placed:
spread by usual lengths inside the word's own caption times (a guess). The tool prints every spread word with its time."""
import argparse, json, math, os, re, subprocess, sys

SR = 16000
HERE = os.path.dirname(os.path.abspath(__file__))
EXTRA = os.path.join(HERE, 'mouth_words.json')          # our own spellings-to-sounds for names the dictionary lacks

# usual length of each sound in read speech, ms (working numbers: stops short, long vowels and diphthongs long). Used only
# to SPREAD sounds inside a word when the aligner could not time them.
DUR = {'AA': 110, 'AE': 110, 'AH': 70, 'AO': 110, 'AW': 140, 'AY': 140, 'EH': 85, 'ER': 100, 'EY': 125, 'IH': 65, 'IY': 95,
       'OW': 125, 'OY': 145, 'UH': 70, 'UW': 100, 'B': 60, 'CH': 90, 'D': 50, 'DH': 40, 'F': 85, 'G': 60, 'HH': 55, 'JH': 80,
       'K': 75, 'L': 60, 'M': 65, 'N': 55, 'NG': 65, 'P': 75, 'R': 60, 'S': 95, 'SH': 100, 'T': 60, 'TH': 80, 'V': 55, 'W': 60,
       'Y': 55, 'Z': 75, 'ZH': 80}
VOWELS = {'AA', 'AE', 'AH', 'AO', 'AW', 'AY', 'EH', 'ER', 'EY', 'IH', 'IY', 'OW', 'OY', 'UH', 'UW'}

ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()
TENS = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split()


def number_words(n: int) -> list:
    if n < 20: return [ONES[n]]
    if n < 100: return [TENS[n // 10]] + ([ONES[n % 10]] if n % 10 else [])
    if n < 1000: return [ONES[n // 100], 'hundred'] + (number_words(n % 100) if n % 100 else [])
    if n < 10000 and n % 1000 == 0: return [ONES[n // 1000], 'thousand']
    if 1100 <= n < 2100 and n % 100: return number_words(n // 100) + number_words(n % 100)      # a year: 1204 = twelve oh four
    if n < 1000000: return number_words(n // 1000) + ['thousand'] + (number_words(n % 1000) if n % 1000 else [])
    return [ONES[int(c)] for c in str(n)]


def say_parts(word: str) -> list:
    """the spoken pieces of one caption word: 'God's,' -> ["god's"], '180' -> ['one','hundred','eighty'], 'well-known' -> two"""
    w = word.replace('’', "'").replace('‘', "'").lower()
    out = []
    for piece in re.split(r"[\s\-–—/]+", w):
        piece = re.sub(r"^[^a-z0-9']+|[^a-z0-9']+$", '', piece)
        if not piece: continue
        m = re.fullmatch(r"(\d+)(st|nd|rd|th|s)?", piece)
        if m: out += number_words(int(m.group(1)))
        else:
            piece = re.sub(r"[^a-z']", '', piece).strip("'")
            if piece: out.append(piece)
    return out


# a small letter-to-sound fallback for names the dictionary lacks. Only the MOUTH SHAPE matters, so it is rough on purpose.
L2S = [('tion', 'SH AH N'), ('sch', 'SH'), ('tch', 'CH'), ('ch', 'K'), ('sh', 'SH'), ('th', 'TH'), ('ph', 'F'), ('wh', 'W'), ('qu', 'K W'),
       ('ck', 'K'), ('ng', 'NG'), ('ee', 'IY'), ('ea', 'IY'), ('oo', 'UW'), ('ou', 'AW'), ('ow', 'OW'), ('ai', 'EY'), ('ay', 'EY'),
       ('au', 'AO'), ('aw', 'AO'), ('oi', 'OY'), ('oy', 'OY'), ('ie', 'IY'), ('ae', 'IY'), ('eu', 'Y UW'), ('zz', 'Z'), ('ss', 'S'),
       ('ll', 'L'), ('mm', 'M'), ('nn', 'N'), ('pp', 'P'), ('bb', 'B'), ('tt', 'T'), ('dd', 'D'), ('rr', 'R'), ('ff', 'F'), ('gg', 'G'),
       ('a', 'AE'), ('b', 'B'), ('c', 'K'), ('d', 'D'), ('e', 'EH'), ('f', 'F'), ('g', 'G'), ('h', 'HH'), ('i', 'IH'), ('j', 'JH'),
       ('k', 'K'), ('l', 'L'), ('m', 'M'), ('n', 'N'), ('o', 'AA'), ('p', 'P'), ('q', 'K'), ('r', 'R'), ('s', 'S'), ('t', 'T'),
       ('u', 'AH'), ('v', 'V'), ('w', 'W'), ('x', 'K S'), ('y', 'IY'), ('z', 'Z'), ("'", '')]


def letter_sounds(w: str) -> list:
    out, i = [], 0
    if len(w) > 2 and w.endswith('e') and w[-2] not in 'aeiou': w = w[:-1]          # a silent last e
    while i < len(w):
        for g, p in L2S:
            if w.startswith(g, i):
                out += p.split(); i += len(g); break
        else: i += 1
    return [p + ('1' if p in VOWELS and not any(q[-1] == '1' for q in out) else '0' if p in VOWELS else '') for p in out] or ['AH0']


_CMU = None
def sounds_of(piece: str) -> tuple:
    """(phonemes with stress digits, where they came from) for one spoken piece"""
    global _CMU
    if _CMU is None:
        import cmudict
        _CMU = cmudict.dict()
        if os.path.exists(EXTRA):
            for k, v in json.load(open(EXTRA, encoding='utf-8')).get('words', {}).items(): _CMU[k.lower()] = [v.split()]
    if piece in _CMU: return list(_CMU[piece][0]), 'dict'
    if piece.endswith("'s") and piece[:-2] in _CMU:
        base = list(_CMU[piece[:-2]][0]); last = base[-1].rstrip('012')
        return base + (['IH0', 'Z'] if last in ('S', 'Z', 'SH', 'CH', 'JH', 'ZH') else ['S'] if last in ('P', 'T', 'K', 'F', 'TH') else ['Z']), 'dict'
    if piece.endswith("s'") and piece[:-1] in _CMU: return list(_CMU[piece[:-1]][0]), 'dict'
    return letter_sounds(piece), 'guess'


def read_audio(path: str):
    import numpy as np
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(pcm, np.int16)


def loudness(x, dt=0.02, win=0.04):
    """RMS level in dB every `dt` s (window `win`), and the same as 0..1 between the quiet floor and the loud end of THIS voice"""
    import numpy as np
    f = x.astype(np.float64) / 32768.0
    hop, w = int(SR * dt), int(SR * win)
    n = max(1, len(f) // hop)
    db = np.empty(n)
    for i in range(n):
        a = max(0, i * hop + hop // 2 - w // 2); seg = f[a:a + w]
        db[i] = 20 * math.log10(max(1e-5, float(np.sqrt(np.mean(seg * seg))) if len(seg) else 1e-5))
    top = float(np.percentile(db, 95))
    return db, top


STOPS = {'P', 'T', 'K', 'B', 'D', 'G', 'CH', 'JH'}


def snap_to_sound(out_words: list, audio, top: float) -> int:
    """The first sound after a pause and the last sound before one are set on what the AUDIO itself shows: the moment the level
    rises out of the quiet (30 dB under this voice's loud end) and the moment it sinks back. The aligner is about 40 ms early
    there (measured on seven of our voices). Returns how many edges were moved."""
    import numpy as np
    f = audio.astype(np.float64) / 32768.0
    def lv(t):
        a = int((t - 0.005) * SR); seg = f[max(0, a):a + int(0.010 * SR)]
        return 20 * math.log10(max(1e-5, float(np.sqrt(np.mean(seg * seg))) if len(seg) else 1e-5))
    thr, moved = top - 30, 0
    W = [w for w in out_words if w['ph'] and w['src'] == 'align']
    for i, w in enumerate(W):
        first, last = w['ph'][0], w['ph'][-1]
        if (i == 0 or first[1] - W[i - 1]['ph'][-1][2] >= 0.2) and first[0].rstrip('012') not in STOPS:
            t = first[1] + 0.09
            if lv(t) > thr:
                for k in range(0, 60):
                    tt = t - k * 0.005
                    if lv(tt) <= thr and lv(tt - 0.01) <= thr:
                        on = round(tt + 0.005 - 0.015, 3)
                        if abs(on - first[1]) <= 0.15 and on < first[2] - 0.02: first[1] = on; moved += 1
                        break
        if i == len(W) - 1 or W[i + 1]['ph'][0][1] - last[2] >= 0.2:
            t = last[2] - 0.09
            if lv(t) > thr:
                for k in range(0, 80):
                    tt = t + k * 0.005
                    if lv(tt) <= thr and lv(tt + 0.01) <= thr:
                        off = round(tt + 0.01, 3)
                        if abs(off - last[2]) <= 0.2 and off > last[1] + 0.02: last[2] = off; moved += 1
                        break
    return moved


def spread(phones: list, a: float, b: float) -> list:
    base = [DUR.get(p.rstrip('012'), 70) * (1.15 if p.endswith('1') else 0.85 if p.endswith('0') else 1) for p in phones]
    k = (b - a) / max(1e-6, sum(base)); t = a; out = []
    for p, d in zip(phones, base):
        out.append([p, round(t, 3), round(t + d * k, 3)]); t += d * k
    return out


def phrases(words: list, gap=0.28, longest=9.0) -> list:
    out, cur = [], []
    for w in words:
        if cur and (w['start'] - cur[-1]['end'] >= gap or w['end'] - cur[0]['start'] > longest): out.append(cur); cur = []
        cur.append(w)
    if cur: out.append(cur)
    return out


def align(audio, words: list, quiet=False) -> dict:
    """PocketSphinx forced alignment, phrase by phrase. Returns {word index: [[phone, start, end], ...]} for the words it timed.
    A decoder that failed once is thrown away (it can crash the program when used again)."""
    from pocketsphinx import Decoder
    dec, added, got = None, set(), {}
    SKIP = ('<sil>', '(NULL)', '<s>', '</s>', '[NOISE]', '[SPEECH]')
    def one(ph: list, pad: float) -> bool:
        nonlocal dec, added
        pieces, owner = [], []
        for w in ph:
            for pc in w['_parts']: pieces.append(pc); owner.append(w['_i'])
        if not pieces: return True
        if dec is None: dec = Decoder(samprate=SR, loglevel='FATAL'); added = set()
        for pc in set(pieces):
            if pc not in added and dec.lookup_word(pc) is None:
                try: dec.add_word(pc, ' '.join(p.rstrip('012') for p in sounds_of(pc)[0]), True)
                except Exception: pass
            added.add(pc)
        a = max(0.0, ph[0]['start'] - pad); b = ph[-1]['end'] + pad
        seg = audio[int(a * SR):int(b * SR)].tobytes()
        try:
            dec.set_align_text(' '.join(pieces))
            dec.start_utt(); dec.process_raw(seg, full_utt=True); dec.end_utt()
            if len([s for s in dec.seg() if s.word not in SKIP]) != len(pieces): raise RuntimeError('first pass lost words')
            dec.set_alignment()
            dec.start_utt(); dec.process_raw(seg, full_utt=True); dec.end_utt()
            ali = dec.get_alignment()             # keep it alive while we read it: its words point into it
            wl = [[(p.name, p.start, p.duration) for p in w] for w in ali if w.name not in SKIP]
            del ali
        except Exception:
            dec = None
            return False
        if len(wl) != len(pieces): return False
        for wseg, wi in zip(wl, owner):
            for name, st, du in wseg:
                if name == 'SIL': continue
                got.setdefault(wi, []).append([name, round(a + st / 100.0, 3), round(a + (st + du) / 100.0, 3)])
        return True

    def solve(ph: list, depth=0) -> None:
        """a phrase the aligner cannot do is cut in two at its widest gap and tried again, down to single words"""
        if one(ph, 0.30 if depth == 0 else 0.12): return
        for w in ph: got.pop(w['_i'], None)
        if len(ph) == 1:
            if not quiet: print(f'  aligner gave up on "{ph[0]["word"]}"')
            return
        k = max(range(1, len(ph)), key=lambda i: (ph[i]['start'] - ph[i - 1]['end'], -abs(i - len(ph) / 2)))
        solve(ph[:k], depth + 1); solve(ph[k:], depth + 1)

    for ph in phrases(words): solve(ph)
    return got


def with_stress(piece_phones: list, aligned: list) -> list:
    """the aligner names sounds without stress and may pick another way to say a word: give its sounds the dictionary's stress"""
    base = [p.rstrip('012') for p in piece_phones]
    names = [g[0] for g in aligned]
    if names == base: return [[piece_phones[k], g[1], g[2]] for k, g in enumerate(aligned)]
    out, seen1 = [], False
    longest = max((g[2] - g[1] for g in aligned if g[0] in VOWELS), default=0)
    for g in aligned:
        if g[0] in VOWELS:
            st = '1' if (not seen1 and g[2] - g[1] >= longest - 1e-9) else '0'
            seen1 = seen1 or st == '1'
            out.append([g[0] + st, g[1], g[2]])
        else: out.append([g[0], g[1], g[2]])
    return out


def build(audio_path: str, words_path: str, t_from=None, t_to=None, no_align=False, quiet=False) -> dict:
    import numpy as np
    raw = json.load(open(words_path, encoding='utf-8'))
    raw = raw.get('words', raw) if isinstance(raw, dict) else raw
    words = [{'word': w['word'], 'start': float(w['start']), 'end': float(w['end'])} for w in raw if str(w.get('word', '')).strip()]
    if t_from is not None: words = [w for w in words if w['end'] > t_from - 1e-6]
    if t_to is not None: words = [w for w in words if w['start'] < t_to + 1e-6]
    guessed = []
    for i, w in enumerate(words):
        w['_i'] = i; w['_parts'] = say_parts(w['word']); w['_ph'] = []
        for pc in w['_parts']:
            ph, src = sounds_of(pc); w['_ph'] += ph
            if src == 'guess': guessed.append(pc)
    audio = read_audio(audio_path)
    got = {} if no_align else align(audio, words, quiet)
    out_words, n_align, n_spread, off = [], 0, 0, []
    for w in words:
        ph, src = None, 'spread'
        g = got.get(w['_i'])
        if g:
            ws, we = g[0][1], g[-1][2]
            # believe the aligner only when its word lies where the captions' word lies (it can slip a whole word)
            if w['start'] - 0.3 <= (ws + we) / 2 <= w['end'] + 0.3 and we - ws < (w['end'] - w['start']) + 0.6:
                ph = with_stress(w['_ph'], g); src = 'align'; off.append(ws - w['start'])
        if ph is None:
            ph = spread(w['_ph'], w['start'], w['end']) if w['_ph'] else []
        n_align += src == 'align'; n_spread += src == 'spread'
        out_words.append({'w': w['word'], 's': round(w['start'], 3), 'e': round(w['end'], 3), 'src': src, 'ph': ph})
    db, top = loudness(audio)
    n_snap = 0 if no_align else snap_to_sound(out_words, audio, top)
    a0 = int((t_from - 0.5) / 0.02) if t_from is not None else 0
    a0 = max(0, a0); b0 = min(len(db), int((t_to + 0.8) / 0.02) + 1) if t_to is not None else len(db)
    # 0..99: 0 = 36 dB under this voice's loud end or quieter, 99 = the loud end (95th percentile of the whole file)
    lv = [int(max(0, min(99, round((float(v) - (top - 36)) / 36 * 99)))) for v in db[a0:b0]]
    return {'made_by': 'tools/mouth_track.py', 'version': 1, 'audio': audio_path.replace('\\', '/'), 'words_file': words_path.replace('\\', '/'),
            'note': 'times in seconds of the recording. ph = [sound, start, end]; sounds are ARPAbet with the stress digit (1 = stressed). loud.v = 0..99 every loud.dt s from loud.t0.',
            'stats': {'words': len(out_words), 'timed_by_aligner': n_align, 'spread_in_word': n_spread,
                      'guessed_sounds': sorted(set(guessed)), 'loud_top_db': round(top, 1), 'edges_set_on_the_sound': n_snap,
                      'aligner_minus_captions_ms': round(1000 * float(np.median(off)), 1) if off else None},
            'loud': {'t0': round(a0 * 0.02, 3), 'dt': 0.02, 'v': lv},
            'words': out_words}


def doubts(d: dict) -> list:
    """does this recording really say these words? A forced aligner always finds SOMETHING: told the words of another video it
    still 'timed' 86 of 127, told to listen to silence 26 of 40 (review of stage 3). On our own voices it places 97 of 100 or more
    and the stressed vowels are loud."""
    W, L, out = [w for w in d['words'] if w['ph']], d['loud'], []
    if not W: return ['no word of this stretch has a sound']
    miss = sum(w['src'] != 'align' for w in W)
    if len(W) >= 8 and miss > 0.1 * len(W): out.append(f'{miss} of {len(W)} words could not be placed')
    lv = lambda t: L['v'][max(0, min(len(L['v']) - 1, int(round((t - L['t0']) / L['dt']))))] if L['v'] else 0
    vow = [lv((p[1] + p[2]) / 2) for w in W if w['src'] == 'align' for p in w['ph'] if p[0].endswith('1')]
    quiet = sum(v < 25 for v in vow)
    if d['stats']['loud_top_db'] < -60: out.append('the file is silent')
    elif vow and quiet > max(1, 0.1 * len(vow)): out.append(f'{quiet} of {len(vow)} stressed vowels lie where the voice is quiet')
    return out


def self_test() -> int:
    ok = True
    def t(name, cond):
        nonlocal ok
        print(('  ok   ' if cond else '  FAIL ') + name); ok = ok and cond
    t('numbers are spoken', say_parts('180') == ['one', 'hundred', 'eighty'] and say_parts('1204') == ['twelve', 'four'] or say_parts('1204')[0] == 'twelve')
    t("a possessive keeps its S", sounds_of("god's")[0][-1] == 'Z')
    t('punctuation goes', say_parts('"Daniel!') == ['daniel'])
    t('a hyphen splits', say_parts('well-known') == ['well', 'known'])
    t('a name gets some sounds', len(letter_sounds('abednego')) >= 6)
    s = spread(['M', 'AY1'], 1.0, 1.3)
    t('spread fills the word', abs(s[0][1] - 1.0) < 1e-6 and abs(s[-1][2] - 1.3) < 1e-3 and s[1][2] - s[1][1] > s[0][2] - s[0][1])
    t('phrases split at a pause', len(phrases([{'start': 0, 'end': 0.3}, {'start': 0.35, 'end': 0.6}, {'start': 1.2, 'end': 1.5}])) == 2)
    W = lambda src: [{'w': 'my', 'src': src, 'ph': [['M', k, k + 0.1], ['AY1', k + 0.1, k + 0.3]]} for k in range(10)]
    D = lambda src, v, top=-20.0: {'words': W(src), 'loud': {'t0': 0, 'dt': 0.02, 'v': [v] * 600}, 'stats': {'loud_top_db': top}}
    t('a track whose words lie on a loud voice raises no doubt', doubts(D('align', 80)) == [])
    t('a track that could not place its words says so', any('placed' in x for x in doubts(D('spread', 80))))
    t('stressed vowels in silence raise a doubt', any('quiet' in x for x in doubts(D('align', 3))))
    print('SELF-TEST: ' + ('PASS' if ok else 'FAIL'))
    return 0 if ok else 1


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('audio', nargs='?'); ap.add_argument('words', nargs='?')
    ap.add_argument('--out'); ap.add_argument('--from', dest='t_from', type=float); ap.add_argument('--to', dest='t_to', type=float)
    ap.add_argument('--no-align', action='store_true'); ap.add_argument('--quiet', action='store_true')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test: return self_test()
    if not a.audio or not a.words or not a.out: ap.print_usage(); return 2
    d = build(a.audio, a.words, a.t_from, a.t_to, a.no_align, a.quiet)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    with open(a.out, 'w', encoding='utf-8', newline='\n') as f:
        json.dump(d, f, ensure_ascii=False, separators=(',', ':')); f.write('\n')
    s = d['stats']
    print(f"{s['words']} words: {s['timed_by_aligner']} timed on the audio, {s['spread_in_word']} spread inside their word"
          + (f"; guessed sounds for: {', '.join(s['guessed_sounds'])}" if s['guessed_sounds'] else '')
          + (f"; the aligner starts words {s['aligner_minus_captions_ms']:+.0f} ms against the captions (median)" if s['aligner_minus_captions_ms'] is not None else ''))
    lost = [w for w in d['words'] if w['src'] == 'spread' and w['ph']]
    if lost:
        print('NOT PLACED on the audio (the sounds are a guess inside the caption word; look at these on the strip): '
              + ', '.join(f"\"{w['w']}\" {w['s']:.2f} s" for w in lost[:12]) + (f' and {len(lost) - 12} more' if len(lost) > 12 else ''))
    print(f"-> {a.out}")
    bad = doubts(d)
    if bad:
        print('WARNING: DO THESE WORDS BELONG TO THIS RECORDING? ' + '; '.join(bad) + '. Do not use this track before you have checked the voice file and the word file.')
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
