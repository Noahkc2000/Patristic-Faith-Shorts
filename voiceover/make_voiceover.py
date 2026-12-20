#!/usr/bin/env python3
"""Make a voiceover with ElevenLabs (with-timestamps endpoint).

Usage:
    python3 voiceover/make_voiceover.py [script.txt] [--voice VOICE_ID] [--name NAME]

Defaults: reads voiceover/script.txt, writes to voiceover/output/:
    NAME.mp3              the audio
    NAME_words.json       word timings [{word, start, end}, ...] in seconds
    NAME_words.srt        the same timings as subtitles
    NAME_alignment.json   raw per-character timings from ElevenLabs

The API key comes from ELEVENLABS_API_KEY (env or .env). In this cloud
session the network proxy injects the real key, so a placeholder is fine.
"""
import argparse, base64, json, os, sys, urllib.request, urllib.error
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HERE = Path(__file__).resolve().parent
DEFAULT_VOICE = "C9fbwSpEaejywLWx722Z"  # Marcus - Classic Audiobook Narrator (owner pick 2026-12-05; old voices: eVbXsk380msCd98VvvmQ, zfc8CJQpe8Kqyl0vvCzo)
# Spoken respellings (word -> what the voice is sent). Captions keep the real spelling.
PRONUNCIATIONS = {"Nyssa": "Nissa", "Cyril": "Seerul"}
# Ultra T31: more respellings come from voiceover/pronunciations.json (only the entries marked "proven": true are sent)
try:
    PRONUNCIATIONS.update({k: v["say"] for k, v in json.load(open(HERE / "pronunciations.json", encoding="utf-8"))["words"].items() if v.get("proven")})
except Exception:
    pass
DEFAULT_MODEL = "eleven_v4"


def load_env():
    env_file = ROOT / ".env"
    if env_file.exists():
        for line in env_file.read_text().splitlines():
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def words_from_alignment(al):
    """Group per-character timings into words."""
    words, cur, start, end = [], "", None, None
    for ch, s, e in zip(al["characters"], al["character_start_times_seconds"],
                        al["character_end_times_seconds"]):
        if ch.isspace():
            if cur:
                words.append({"word": cur, "start": round(start, 3), "end": round(end, 3)})
            cur, start = "", None
            continue
        if start is None:
            start = s
        cur += ch
        end = e
    if cur:
        words.append({"word": cur, "start": round(start, 3), "end": round(end, 3)})
    return words


def srt_time(t):
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def to_srt(words):
    return "\n".join(f"{i}\n{srt_time(w['start'])} --> {srt_time(w['end'])}\n{w['word']}\n"
                     for i, w in enumerate(words, 1))


def main():
    load_env()
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("script", nargs="?", default=str(HERE / "script.txt"))
    p.add_argument("--voice", default=os.environ.get("ELEVENLABS_VOICE_ID", DEFAULT_VOICE))
    p.add_argument("--model", default=os.environ.get("ELEVENLABS_MODEL_ID", DEFAULT_MODEL))
    p.add_argument("--name", help="output file name (default: script file name)")
    p.add_argument("--out", default=str(HERE / "output"))
    p.add_argument("--speed", type=float, help="voice speed 0.7-1.2 (default: the voice's own setting)")
    p.add_argument("--stability", type=float, help="0-1 (owner's Stickman clone: 0.5)")
    p.add_argument("--similarity", type=float, help="0-1 (owner's Stickman clone: 0.75)")
    a = p.parse_args()

    text = Path(a.script).read_text().strip()
    if not text:
        sys.exit(f"Script is empty: {a.script}")
    key = os.environ.get("ELEVENLABS_API_KEY") or "proxy-injected"
    original_words = text.split()
    spoken = []
    for w in original_words:
        for real, say in PRONUNCIATIONS.items():
            w = w.replace(real, say)
        spoken.append(w)
    spoken_text = " ".join(spoken)

    body = {"text": spoken_text, "model_id": a.model}
    vs = {k: v for k, v in (("speed", a.speed), ("stability", a.stability), ("similarity_boost", a.similarity)) if v is not None}
    if vs:
        body["voice_settings"] = vs
    url = (f"https://api.elevenlabs.io/v1/text-to-speech/{a.voice}/with-timestamps"
           "?output_format=mp3_44100_128")
    req = urllib.request.Request(
        url, method="POST",
        data=json.dumps(body).encode(),
        headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            data = json.load(r)
    except urllib.error.HTTPError as e:
        sys.exit(f"ElevenLabs error {e.code}: {e.read().decode(errors='replace')[:1000]}")

    out = Path(a.out); out.mkdir(parents=True, exist_ok=True)
    name = a.name or Path(a.script).stem
    mp3 = out / f"{name}.mp3"
    mp3.write_bytes(base64.b64decode(data["audio_base64"]))
    al = data.get("alignment") or data.get("normalized_alignment")
    words = words_from_alignment(al)
    if len(words) == len(original_words):  # restore real spellings for captions
        for w, real in zip(words, original_words):
            w["word"] = real
    else:
        print(f"Note: {len(words)} timed words vs {len(original_words)} in script; spellings not restored")
    (out / f"{name}_alignment.json").write_text(json.dumps(
        {"alignment": data.get("alignment"), "normalized_alignment": data.get("normalized_alignment")}, indent=2))
    (out / f"{name}_words.json").write_text(json.dumps(words, indent=2))
    (out / f"{name}_words.srt").write_text(to_srt(words))
    dur = words[-1]["end"] if words else 0
    print(f"Saved {mp3} ({len(words)} words, ~{dur:.1f}s) plus word timings in {out}")


if __name__ == "__main__":
    main()
