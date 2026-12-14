#!/usr/bin/env python3
"""3D explainer channel — automatic QA of a finished (or draft) video against the house rules.

    python3 tools/x3d_qa.py projects/<video>/out/<video>_v1.mp4 --video <video> [--demo]

Checks (PASS / WARN / FAIL), each tied to a rule in .claude/skills/zack-style-3d/:
  LENGTH     32–45 s (a Short that pays off fast; --demo skips it)
  SCRIPT     95–130 words, 165–180 words per minute, first word ≤ 0.3 s, no pause > 0.45 s (dead air)
  BEATS      every shot 1.5–3.5 s, or longer with an on-screen change (callout / gauge / countdown) inside it;
             a pattern interrupt (cut / whip / flash / label / gauge) at least every 5 s
  HOOK       motion on frame 0 (frames 0→3 differ), sound on frame 0 (audio in the first 0.1 s), a change by 1.0 s
  STATIC     no stretch > 1.0 s where the picture stops moving (camera must never be static)
  LOOP       the last frame flows into frame 1 (picture difference small, or the loop whip is on)
  AUDIO      −14 LUFS ±1, true peak ≤ −1 dBTP, no digital silence
Exit 1 on any FAIL.
"""
import argparse
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RES = []


def res(level, key, msg):
    RES.append((level, key, msg))


def probe(f):
    r = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,r_frame_rate",
                        "-show_entries", "format=duration", "-of", "json", f], capture_output=True, text=True)
    d = json.loads(r.stdout)
    st = d["streams"][0]
    num, den = st["r_frame_rate"].split("/")
    return float(d["format"]["duration"]), float(num) / float(den), st["width"], st["height"]


def frames_small(f, w=108, h=192):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", f"scale={w}:{h}", "-f", "rawvideo", "-pix_fmt", "gray", "-"],
                         capture_output=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, h, w).astype(np.float32)


def audio_mono(f, sr=16000):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(sr), "-f", "f32le", "-"], capture_output=True).stdout
    return np.frombuffer(raw, np.float32), sr


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video_file")
    ap.add_argument("--video", help="the video name (reads public/x3d/<video>/build.json)")
    ap.add_argument("--demo", action="store_true", help="pipeline demo: skip the length/word-count rules")
    a = ap.parse_args()
    dur, fps, W, H = probe(a.video_file)
    build = None
    if a.video:
        bp = ROOT / "public" / "x3d" / a.video / "build.json"
        if bp.exists():
            build = json.loads(bp.read_text())

    # ------------------------------------------------ LENGTH
    if not a.demo:
        res("PASS" if 32 <= dur <= 45 else ("WARN" if 30 <= dur <= 50 else "FAIL"), "LENGTH", f"{dur:.1f}s (house 32–45 s)")
    if (W, H) != (1080, 1920):
        res("FAIL", "FORMAT", f"{W}x{H} (must be 1080x1920)")

    # ------------------------------------------------ SCRIPT (from build words)
    words = build["words"] if build else []
    if words:
        n = len(words)
        span = words[-1]["end"] - words[0]["start"]
        wpm = n / span * 60 if span > 0 else 0
        if not a.demo:
            res("PASS" if 95 <= n <= 130 else "WARN", "WORDS", f"{n} words (house 95–130)")
        res("PASS" if 160 <= wpm <= 185 else "WARN", "WPM", f"{wpm:.0f} words/min (house 165–180)")
        res("PASS" if words[0]["start"] <= 0.3 else "FAIL", "FIRST WORD", f"at {words[0]['start']:.2f}s (≤ 0.3 s)")
        gaps = [(words[i]["end"], words[i + 1]["start"] - words[i]["end"]) for i in range(n - 1)
                if words[i + 1]["start"] - words[i]["end"] > 0.45]
        res("PASS" if not gaps else "WARN", "DEAD AIR",
            "no pause > 0.45 s" if not gaps else ", ".join(f"{g:.2f}s pause at {t:.1f}s" for t, g in gaps))

    # ------------------------------------------------ BEATS (from build shots)
    if build:
        f2s = lambda f: f / build["fps"]
        marks = []
        for s in build["shots"]:
            L = f2s(s["end"] - s["start"])
            changes = len(s["callouts"]) + len(s["gauges"]) + (1 if s.get("countdown") else 0)
            if L < 1.2:
                res("WARN", "BEAT", f"shot '{s['shot']}' only {L:.2f}s (house ≥ 1.5 s — too fast to read)")
            elif L > 3.5 and not changes:
                res("FAIL" if L > 4.5 else "WARN", "BEAT", f"shot '{s['shot']}' {L:.2f}s with no on-screen change")
            marks.append(f2s(s["start"]))
            for c in s["callouts"]:
                marks.append(f2s(s["start"]) + c.get("at", 0.3))
            for g in s["gauges"]:
                marks.append(f2s(s["start"]) + g["keys"][0][0])
        marks = sorted(set(round(m, 2) for m in marks)) + [f2s(build["duration"])]
        worst = max((b - a_ for a_, b in zip(marks, marks[1:])), default=0)
        res("PASS" if worst <= 5.0 else "FAIL", "INTERRUPTS", f"longest stretch without a cut/label/gauge: {worst:.1f}s (≤ 5 s)")

    # ------------------------------------------------ HOOK + STATIC + LOOP (pixels)
    fr = frames_small(a.video_file)
    if len(fr) > 4:
        d03 = float(np.abs(fr[3] - fr[0]).mean())
        res("PASS" if d03 > 1.5 else "FAIL", "HOOK MOTION", f"frame 0→3 change {d03:.1f} (> 1.5 = moving on frame 0)")
        k1 = min(len(fr) - 1, int(fps * 1.0))
        d1 = float(np.abs(fr[k1] - fr[0]).mean())
        res("PASS" if d1 > 6 else "WARN", "HOOK CHANGE", f"frame 0 → 1.0 s change {d1:.1f} (> 6)")
        diffs = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
        still = diffs < 0.25
        run = best = 0
        best_at = 0
        for i, s in enumerate(still):
            run = run + 1 if s else 0
            if run > best:
                best, best_at = run, i
        res("PASS" if best / fps <= 1.0 else "FAIL", "STATIC", f"longest still stretch {best / fps:.2f}s"
            + (f" ending at {best_at / fps:.1f}s" if best else ""))
        dl = float(np.abs(fr[-1] - fr[0]).mean())
        loop_on = bool(build and build.get("loop") == "whip")
        res("PASS" if dl < 18 or loop_on else "WARN", "LOOP", f"last→first frame difference {dl:.1f}" + (" (loop whip on)" if loop_on else ""))

    # ------------------------------------------------ AUDIO
    x, sr = audio_mono(a.video_file)
    if len(x):
        head = float(np.sqrt(np.mean(x[: int(0.1 * sr)] ** 2)) + 1e-9)
        res("PASS" if 20 * np.log10(head) > -50 else "FAIL", "HOOK SOUND", f"first 0.1 s at {20 * np.log10(head):.0f} dBFS (> −50)")
        r = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.video_file, "-af", "loudnorm=I=-14:TP=-1:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True).stderr
        m = json.loads(r[r.rindex("{"): r.rindex("}") + 1])
        I, TP = float(m["input_i"]), float(m["input_tp"])
        res("PASS" if abs(I + 14) <= 1 else "WARN", "LOUDNESS", f"{I:.1f} LUFS (−14 ±1; run tools/x3d_master.sh)")
        res("PASS" if TP <= -1 else "WARN", "TRUE PEAK", f"{TP:.1f} dBTP (≤ −1)")
        s = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.video_file, "-af", "silencedetect=n=-70dB:d=0.05", "-f", "null", "-"],
                           capture_output=True, text=True).stderr
        gaps = [float(t) for t in re.findall(r"silence_end: ([\d.]+)", s) if float(t) > 0.1]
        res("PASS" if not gaps else "FAIL", "SILENCE", "no digital silence" if not gaps else f"silence ending at {gaps}")

    print(f"\nX3D QA — {a.video_file}  ({dur:.2f}s, {fps:.0f} fps, {W}x{H})")
    for lvl, k, msg in RES:
        print(f"  {lvl:<4}  {k:<12} {msg}")
    fails = [r for r in RES if r[0] == "FAIL"]
    warns = [r for r in RES if r[0] == "WARN"]
    print(f"\n{'FAIL' if fails else 'PASS'}: {len(fails)} fail, {len(warns)} warn")
    sys.exit(1 if fails else 0)


if __name__ == "__main__":
    main()
