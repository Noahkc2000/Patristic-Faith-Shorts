#!/usr/bin/env python3
"""Word timings WITHOUT an ElevenLabs key (PC fallback for tools/stt.py): faster-whisper on this machine.
Usage: python tools/stt_local.py voice.mp3 src/data/NAME_words.json [--script voiceover/scripts/NAME.txt] [--model small.en]
With --script the recognised words are lined up with the script's words, so captions use the script's spelling
(numbers like "180", names like "Irenaeus") while the times come from the recording. Output format = tools/stt.py."""
import argparse, difflib, json, re

ap = argparse.ArgumentParser()
ap.add_argument('audio'); ap.add_argument('out')
ap.add_argument('--script'); ap.add_argument('--model', default='small.en')
a = ap.parse_args()

from faster_whisper import WhisperModel
m = WhisperModel(a.model, device='cpu', compute_type='int8')
import subprocess, numpy as np   # decode with ffmpeg (the PyAV build on this PC rejects faster-whisper's open() call)
pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.audio, '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
audio = np.frombuffer(pcm, np.int16).astype(np.float32) / 32768.0
segs, _ = m.transcribe(audio, word_timestamps=True, language='en', beam_size=5, vad_filter=False)
rec = [{'word': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3)} for s in segs for w in s.words if w.word.strip()]

def norm(w):
    return re.sub(r"[^a-z0-9]", '', w.lower().replace('’', "'"))

if a.script:
    sw = open(a.script, encoding='utf-8').read().split()
    A = [norm(x['word']) for x in rec]; B = [norm(x) for x in sw]
    out = [None] * len(sw)
    for tag, i1, i2, j1, j2 in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes():
        if tag == 'equal':
            for k in range(j2 - j1):
                out[j1 + k] = dict(rec[i1 + k], word=sw[j1 + k])
        elif i2 > i1:   # replaced span: spread the recognised span's time over the script words
            t0, t1 = rec[i1]['start'], rec[i2 - 1]['end']; n = j2 - j1
            for k in range(n):
                out[j1 + k] = {'word': sw[j1 + k], 'start': round(t0 + (t1 - t0) * k / n, 3), 'end': round(t0 + (t1 - t0) * (k + 1) / n, 3)}
    for j in range(len(sw)):   # script words the recogniser missed: squeeze between neighbours
        if out[j] is None:
            prev = next((out[k] for k in range(j - 1, -1, -1) if out[k]), {'end': 0.0})
            nxt = next((out[k] for k in range(j + 1, len(sw)) if out[k]), {'start': prev['end'] + 0.2})
            out[j] = {'word': sw[j], 'start': prev['end'], 'end': max(prev['end'] + 0.05, nxt['start'])}
            print('  filled', sw[j])
    rec = out
    diff = [(x, y) for x, y in zip(A, B) if x != y]
json.dump(rec, open(a.out, 'w'), indent=1)
print(f'{len(rec)} words, ends at {rec[-1]["end"]:.2f}s -> {a.out}')
