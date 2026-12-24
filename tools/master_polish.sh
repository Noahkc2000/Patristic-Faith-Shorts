#!/usr/bin/env bash
# viral-polish master: the Remotion render's OWN audio is the mix (voice + SoundEngine foley + MusicBed ducking), so this only
# levels it: light 2:1 compression, two-pass loudnorm to -14 LUFS, true peak <= -1 dBTP, then the audio QA.
# Usage: bash tools/master_polish.sh render.mp4 final.mp4 [name-for-qa]
set -e
IN="$1"; OUT="$2"; NAME="${3:-polish}"
PY=$(command -v python || command -v python3)   # on the owner's PC python3 is the Store stub; in the cloud only python3 exists
# PHONE (2026-12-24, skill phone-screen, references/PIPELINE.md): Remotion's frames are full-range JPEG colour (yuvj420p,
# matrix bt470bg, no transfer, no primaries), so YouTube had to guess. This chain converts to what its upload page asks
# for (BT.709, TV range, yuv420p) and writes the labels; each colour channel moves 0.6 of 255 at most.
VF709="scale=out_color_matrix=bt709:out_range=tv:flags=bicubic+accurate_rnd+full_chroma_int+full_chroma_inp,format=yuv420p,setparams=colorspace=bt709:color_primaries=bt709:color_trc=bt709:range=tv"
PRE="acompressor=threshold=-20dB:ratio=2:attack=10:release=150:makeup=1.2"
M=$(ffmpeg -hide_banner -i "$IN" -af "$PRE,loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
gv() { echo "$M" | "$PY" -c "import json,sys; print(json.load(sys.stdin)['$1'])"; }
ffmpeg -loglevel error -y -i "$IN" -map 0:v -map 0:a \
  -af "$PRE,loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(gv input_i):measured_TP=$(gv input_tp):measured_LRA=$(gv input_lra):measured_thresh=$(gv input_thresh):offset=$(gv target_offset):linear=true,aresample=48000" \
  -vf "$VF709" -c:v libx264 -crf 18 -preset medium -x264-params colorprim=bt709:transfer=bt709:colormatrix=bt709:range=tv -c:a aac -b:a 192k -movflags +faststart "$OUT"
# QA (this pipeline has no separate stems, so qa_audio.py's stem checks don't apply): loudness, true peak, digital silence
"$PY" - "$OUT" <<'PY'
import json, re, subprocess, sys
f = sys.argv[1]
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'loudnorm=I=-14:TP=-1:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr
m = json.loads(r[r.rindex('{'):r.rindex('}') + 1])
I, TP = float(m['input_i']), float(m['input_tp'])
s = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'silencedetect=n=-70dB:d=0.05', '-f', 'null', '-'], capture_output=True, text=True).stderr
# ignore the first 0.3 s (encoder priming / the 0.3 s music head-fade before the first word)
gaps = [a for a, d in re.findall(r'silence_end: ([\d.]+) \| silence_duration: ([\d.]+)', s) if float(a) > 0.3]
ok = abs(I + 14) <= 1 and TP <= -1 and not gaps
print(f'loudness {I:.2f} LUFS, true peak {TP:.2f} dBTP, digital-silence gaps: {gaps or "none"}')
print('POLISH AUDIO QA: ' + ('PASS' if ok else 'FAIL'))
PY
echo "OK: $OUT is complete"
