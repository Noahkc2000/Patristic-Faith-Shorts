#!/usr/bin/env python3
"""THE FILE TO UPLOAD: is there one, is it right, and was it made from THIS final? (2026-12-24, phone truth, round 3)

Every finished video leaves our renderer with the wrong colour labels (full range, an old matrix, two labels missing), so
`python tools/phone_view.py <final.mp4> --upload` writes a second file with the labels YouTube asks for. Two things could
still go wrong, and both did or nearly did: nobody ran it (the Goliath final carried the wrong labels until it was run by
hand), or the final was made again afterwards and the old upload file stayed beside it, looking finished.

  state(final) -> dict(state=..., file=..., why=...)
    itself    the file given already carries the right labels: upload it as it is
    ready     its upload file exists, has the right labels, the same length, the same sound and the same picture (EVERY frame
              is compared: a re-cut that changes one hand keeps the length and the sound; six looked-at frames passed
              Nicholas v4 as v5)
    missing   there is no upload file
    stale     there is one, but it was made from another version of the final (its sound, length or picture differs)
    wrong     there is one, but its labels are not right

  page_rows(names) reads the upload pages (docs/<video>/youtube.md) and says, for the file each page tells the owner to
  upload, whether it exists, carries the right labels and, when its final stands beside it, was made from that final.
"""
import glob, os, re, subprocess
import numpy as np
from . import media

WANT = ('tv', 'bt709', 'bt709', 'bt709')
# Each frame is shrunk to one value for every 8 x 8 pixels. Measured 2026-12-24 on all frames of our files: the re-encode moves no
# such square by more than 14 levels of 255; an older cut of the same video moves one by 160 or more.
TILE, CELL, FRAME = 8, 30, 3.0      # px a side; the most one square may move; the most a whole frame may shift (a changed grade)


def labels(P): return (P['range'], P['matrix'], P['transfer'], P['primaries'])
def labels_ok(P): return labels(P) == WANT and P['pix_fmt'] == 'yuv420p'


def names_for(final):
    """The names an upload file may have: x_final_upload.mp4 (what --upload writes) or x_upload.mp4."""
    b = os.path.splitext(final)[0]; out = [b + '_upload.mp4']
    if b.endswith('_final'): out.append(b[:-len('_final')] + '_upload.mp4')
    return out


def sound_of(path):
    """A fingerprint of the sound as it is stored (the upload step copies it untouched); '' when there is no sound."""
    r = media.run([media.FFMPEG, '-v', 'error', '-i', path, '-map', '0:a:0', '-c', 'copy', '-f', 'md5', '-'], text=True)
    return r.stdout.strip() if r.returncode == 0 else ''


def small_frames(path, w, h):
    """Every frame of a file, shrunk to w x h by averaging."""
    p = subprocess.Popen([media.FFMPEG, '-v', 'error', '-i', path, '-vf', f'scale={w}:{h}:flags=area+{media.ACC}', '-fps_mode', 'passthrough', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'],
                         stdout=subprocess.PIPE, stderr=subprocess.DEVNULL)
    n = w * h * 3
    try:
        while True:
            b = p.stdout.read(n)
            if len(b) < n: return
            yield np.frombuffer(b, np.uint8).reshape(h, w, 3).astype(np.int16)
    finally:
        p.stdout.close(); p.kill() if p.poll() is None else None; p.wait()


def picture_differs(final, up, P):
    """'' when every frame is the same picture, else where the first difference is. About 8 s for a 50 s video."""
    w, h = max(1, P['w'] // TILE), max(1, P['h'] // TILE); A, B = small_frames(final, w, h), small_frames(up, w, h); i = 0
    try:
        while True:
            a, b = next(A, None), next(B, None)
            if a is None and b is None: return '' if i else 'its picture could not be read'
            if a is None or b is None: return 'it has fewer or more frames than the final'
            d = b - a
            if int(np.abs(d).max()) > CELL or float(np.abs(d.mean((0, 1))).max()) > FRAME:
                y, x = np.unravel_index(int(np.abs(d).max(2).argmax()), (h, w))
                return f'its picture at {i / (P["fps"] or 30):.1f} s is not the picture of the final (near x {x * TILE}, y {y * TILE})'
            i += 1
    finally: A.close(); B.close()


def compare(final, up):
    """'' when `up` is the same video as `final`, else what differs."""
    P, Q = media.probe(final), media.probe(up)
    if (P['w'], P['h']) != (Q['w'], Q['h']): return f'the picture is {Q["w"]} x {Q["h"]}, the final is {P["w"]} x {P["h"]}'
    if abs(P['dur'] - Q['dur']) >= 0.1: return f'it is {Q["dur"]:.2f} s long, the final is {P["dur"]:.2f} s'
    if sound_of(final) != sound_of(up): return 'its sound is not the sound of the final'
    return picture_differs(final, up, P)


def final_of(up):
    """The final an upload file was made from, when it stands beside it."""
    b = os.path.splitext(up)[0]
    if not b.endswith('_upload'): return None
    return next((q for q in (b[:-len('_upload')] + '.mp4', b[:-len('_upload')] + '_final.mp4') if os.path.exists(q)), None)


def state(final):
    if labels_ok(media.probe(final)): return dict(state='itself', file=final, why='it carries the right labels')
    have = [p for p in names_for(final) if os.path.exists(p)]
    if not have: return dict(state='missing', file=names_for(final)[0], why='no upload file has been made')
    bad = None
    for up in have:
        Q = media.probe(up)
        if not labels_ok(Q): bad = bad or dict(state='wrong', file=up, why=f'its labels are {", ".join(str(v) for v in labels(Q))}'); continue
        why = compare(final, up)
        if not why: return dict(state='ready', file=up, why='right labels, and the same length, sound and picture as the final')
        bad = dict(state='stale', file=up, why=why)
    return bad


def page_file(text):
    """The video file an upload page tells the owner to upload. Pages of a re-cut say it again higher up ("THE FILE TO UPLOAD is
    now"): the FIRST mention on the page is the one that counts."""
    m = re.search(r'file to upload[^`\n]{0,60}`([^`]+\.mp4)`', text, re.I)
    return m.group(1) if m else None


def page_rows(root, names=None):
    """[(video, level, message)] for the upload pages."""
    out = []
    for p in sorted(glob.glob(os.path.join(root, 'docs', '*', 'youtube.md'))):
        v = os.path.basename(os.path.dirname(p))
        if names and v not in names: continue
        f = page_file(open(p, encoding='utf-8').read())
        if not f: out.append((v, 'WARN', 'the page does not name the file to upload in one line ("File to upload: `out/...mp4`")')); continue
        full = os.path.join(root, f)
        src = final_of(full); rel = src and os.path.relpath(src, root).replace(os.sep, '/')
        if not os.path.exists(full):
            out.append((v, 'FAIL', f'the page names {f}, and that file does not exist. ' + (f'Make it: python tools/phone_view.py {rel} --upload --out {f}' if src else 'Name the file that is to be uploaded'))); continue
        P = media.probe(full)
        old = compare(src, full) if src and labels_ok(P) else ''
        if old: out.append((v, 'FAIL', f'the page names {f}, and it was not made from {rel}: {old}. Make it again: python tools/phone_view.py {rel} --upload --out {f}')); continue
        if labels_ok(P): out.append((v, 'PASS', f'{f}: right colour labels, {P["dur"]:.1f} s')); continue
        s = state(full)
        out.append((v, 'FAIL', f'the page names {f}, which carries the wrong colour labels ({", ".join(str(x) for x in labels(P))}). '
                    + (f'The file to name is {os.path.relpath(s["file"], root)}' if s['state'] == 'ready' else f'Make the upload file: python tools/phone_view.py {f} --upload, then name it on the page')))
    return out
