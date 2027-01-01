#!/usr/bin/env python3
"""3D explainer channel — step "SYNC": turn a video's Blender renders + voice + spec into what Remotion plays.

    python3 tools/x3d_sync.py <video>            # reads projects/<video>/spec.json
    python3 tools/x3d_sync.py <video> --check    # only plan + QA, copy nothing

What it does (plain words):
  1. copies each shot's PNG frames to public/x3d/<video>/<shot>/f_####.jpg (JPEG q95, only new/changed frames)
  2. levels the voice to −16 LUFS → public/x3d/<video>/voice.wav, and gets word timings (projects/<video>/words.json;
     made with ElevenLabs speech-to-text if missing)
  3. places every shot on the timeline (cut on a spoken word, or one after another), works out each shot's speed
  4. AUTO SOUND CUES (the house rules): a whoosh 2 frames before every whip / cut, a pop when a callout label appears,
     a tick per countdown number, a sub drop on every "impact" event, a riser ending on every "reveal" event,
     the tension bed under everything (baked −26 LUFS, ducks −4.5 dB under the voice)
  5. writes public/x3d/<video>/build.json (the ONLY file the Remotion composition X3dVideo reads)
  6. prints a plan table + QA warnings (first word late, a shot held > 4 s, a slot longer than its frames, captions
     zone, too many/too few cuts for the length).

spec.json (authored by hand / by the skill; see .claude/skills/zack-style-3d/references/REMOTION.md):
{
  "fps": 30, "accent": "#FFE600", "voice": "audio/voice.mp3", "words": "words.json",
  "bed": "tension_bed_m26",                  # or null for no bed
  "loop": "whip",                            # last 8 frames whip into frame 1 (or "none")
  "shots": [
    {"shot": "capsule", "preset": "draft",   # projects/<video>/renders/<shot>/<preset>/
     "cut_on": "inside",                     # the shot starts on this spoken word (first unused match); omit = sequential
     "in": 1, "out": 90,                     # frame range of the render to use
     "enter": "whip",                        # whip | cut | flash | smash   (how we arrive INTO this shot)
     "layout": "full",                       # full | telemetry | split | pip
     "second": {"shot": "...", "preset": "..."},   # the other picture for split / pip
     "callouts": [{"point": "CORE", "text": "THE CORE", "at": 0.6, "dur": 1.6, "side": "right"}],   # at = s into shot
     "gauges": [{"label": "PRESSURE", "unit": "PSI", "keys": [[0, 14], [2.4, 300]], "max": 320, "red": 250}],
     "countdown": {"from": 5, "at": 0.2, "every": 0.5},
     "sfx": [{"kit": "glass_tap", "at": 0.4, "db": -16}],          # extra hand-placed sounds (s into shot)
                                       # opt-in: "frame": 42 = on that RENDER frame (follows the shot's speed);
                                       # "to_cut": true or "to_frame": 66 = the sound stops there with a short fade
     "shake": [0.8]}                                               # post camera shake (s into shot)
  ],
  "sfx": [{"kit": "riser", "end": 12.4, "db": -16}]   # hand cues on the whole timeline (at = start s, end = end s)
}
"""
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
KIT = ROOT / "public" / "x3d" / "_kit"

# house levels (dB applied to peak-normalised kit files)
DB = {"whoosh": -14, "pop": -17, "tick": -20, "blip": -18, "sub_drop": -9, "riser": -15, "glass_tap": -18}
WHIP_FRAMES = 8


def die(msg):
    sys.exit("x3d_sync: " + msg)


def norm(w):
    return re.sub(r"[^a-z0-9']", "", w.lower())


def transcribe(audio: Path, out: Path):
    """ElevenLabs scribe word timings (no channel-specific spelling fixes)."""
    r = subprocess.run(["curl", "-s", "-m", "180", "-X", "POST", "https://api.elevenlabs.io/v1/speech-to-text",
                        "-H", "xi-api-key: " + os.environ.get("ELEVENLABS_API_KEY", "proxy-injected"),
                        "--form-string", "model_id=scribe_v1", "--form-string", "timestamps_granularity=word",
                        "--form-string", "language_code=eng", "-F", f"file=@{audio}"], capture_output=True, text=True)
    d = json.loads(r.stdout or "{}")
    if "words" not in d:
        die(f"speech-to-text failed: {r.stdout[:300]}")
    words = [{"word": x["text"], "start": round(x["start"], 3), "end": round(x["end"], 3)}
             for x in d["words"] if x.get("type") == "word"]
    out.write_text(json.dumps(words, indent=1))
    print(f"  words: {len(words)} → {out}")
    return words


def level_voice(src: Path, dst: Path):
    if dst.exists() and dst.stat().st_mtime > src.stat().st_mtime:
        return
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(src), "-af", "loudnorm=I=-16:TP=-2:LRA=11",
                    "-ar", "48000", "-ac", "2", str(dst)], check=True)


def media_len(p: Path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return float(r.stdout.strip() or 0)


def smooth_plan(s):
    """[(first render frame, out frames, speed)] for a smoothed shot. Calm parts are stretched or squeezed; the "real" windows
    of the spec ([[from, to], ...] in render frames, for a fast arm or camera) play at speed 1 with untouched frames."""
    n, a0, a1 = s["end"] - s["start"], s["f_in"], s["f_out"] + 1
    wins = sorted((max(a0, a), min(a1, b)) for a, b in s.get("real", []))
    real = sum(b - a for a, b in wins)
    calm = [(x, y) for x, y in zip([a0] + [b for _, b in wins], [a for a, _ in wins] + [a1]) if y > x]
    room, total, out, used, seen = n - real, sum(y - x for x, y in calm), [], 0, 0
    if room < len(calm) * 3:
        raise SystemExit(f"smooth '{s['shot']}': the \"real\" windows leave no room in a slot of {n} frames")
    for x, y in calm:
        seen += y - x
        k = round(room * seen / total) - used
        used += k
        out.append((x, k, (y - x) / k))
    return sorted(out + [(a, b - a, 1.0) for a, b in wins])


def smooth_frames(s, fps: int, dst: Path):
    """Opt-in (spec "smooth": true): a shot that plays faster or slower than it was rendered gets one real in-between picture
    per timeline frame (ffmpeg motion interpolation), instead of skipped or doubled frames, which the eye sees as small jerks."""
    src = sorted(s["dir"].glob("f_*.png"))
    key = f"{s['plan']} {max(p.stat().st_mtime for p in src):.0f}"
    mark = dst / "done.txt"
    if mark.exists() and mark.read_text() == key:
        return 0
    dst.mkdir(parents=True, exist_ok=True)
    for p in dst.glob("f_*.jpg"):
        p.unlink()
    pad, at = 4, 1                                         # still frames at both ends: the filter eats a few of them
    for first, n, sp in s["plan"]:
        vf = (f"tpad=start={pad}:start_mode=clone:stop={pad + 4}:stop_mode=clone,settb=1/90000,setpts=(PTS-{pad / fps}/TB)/{sp}+1/TB,"
              f"minterpolate=fps={fps}:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1:scd=none,"
              f"select='gte(t,{1 - 0.4 / fps})',setpts=N/{fps}/TB") if sp != 1.0 else "null"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-framerate", str(fps), "-start_number", str(first),
                        "-i", str(s["dir"] / "f_%04d.png"), "-vf", vf, "-frames:v", str(n), "-pix_fmt", "yuvj444p",
                        "-q:v", "2", "-start_number", str(at), str(dst / "f_%04d.jpg")], check=True)
        at += n
    got = len(list(dst.glob("f_*.jpg")))
    if got != at - 1:
        raise SystemExit(f"smooth '{s['shot']}': {got} frames made, {at - 1} wanted")
    mark.write_text(key)
    return got


def smooth_track(t, s):
    """the HUD points of a smoothed shot, one per timeline frame (a straight line between two render frames)"""
    if not t:
        return t
    out = {}
    for name, arr in t["points"].items():
        row = []
        for p in s["pos"]:
            x = min(max(p - t["start"], 0), len(arr) - 1)
            a, b = arr[int(x)], arr[min(int(x) + 1, len(arr) - 1)]
            f = x - int(x)
            row.append([a[j] + (b[j] - a[j]) * f for j in range(2)] + list(a[2:]) if a and b else a)
        out[name] = row
    return {"start": 1, "points": out}


def timeline_frame(s, f):
    """a RENDER frame → the timeline frame that shows it"""
    if s.get("pos"):
        return s["start"] + next((k for k, p in enumerate(s["pos"]) if p >= f - 0.01), len(s["pos"]))
    return s["start"] + round((f - s["f_in"]) / s["speed"])


def copy_frames(src_dir: Path, dst_dir: Path, f_in: int, f_out: int, check: bool):
    from PIL import Image
    dst_dir.mkdir(parents=True, exist_ok=True)
    n = 0
    for f in range(f_in, f_out + 1):
        s = src_dir / f"f_{f:04d}.png"
        d = dst_dir / f"f_{f:04d}.jpg"
        if not s.exists():
            continue
        if check or (d.exists() and d.stat().st_mtime >= s.stat().st_mtime):
            continue
        im = Image.open(s)
        if im.mode in ("RGBA", "LA"):
            bg = Image.new("RGB", im.size, (0, 0, 0))
            bg.paste(im, mask=im.split()[-1])
            im = bg
        im.convert("RGB").save(d, quality=95, subsampling=0)
        n += 1
    return n


DEF_PRESET = os.environ.get("X3D_PRESET", "draft")   # X3D_PRESET=final → use the PC's full-quality frames


def render_dir(proj: Path, shot: str, preset: str) -> Path:
    """projects/<video>/renders/<shot>/<preset>/ — or renders/<shot>/ itself when it was rendered with --out there."""
    d = proj / "renders" / shot / preset
    if not d.exists() and (proj / "renders" / shot / "f_0001.png").exists():
        return proj / "renders" / shot
    return d


def find_word(words, phrase, used_from):
    toks = [norm(t) for t in phrase.split() if norm(t)]
    for i in range(used_from, len(words) - len(toks) + 1):
        if all(norm(words[i + k]["word"]) == toks[k] for k in range(len(toks))):
            return i
    return None


def main(argv):
    if not argv:
        die("usage: python3 tools/x3d_sync.py <video> [--check]")
    video, check = argv[0], "--check" in argv
    proj = ROOT / "projects" / video
    spec_p = proj / "spec.json"
    if not spec_p.exists():
        die(f"no {spec_p.relative_to(ROOT)}")
    spec = json.loads(spec_p.read_text())
    fps = spec.get("fps", 30)
    pub = ROOT / "public" / "x3d" / video
    pub.mkdir(parents=True, exist_ok=True)
    warn = []

    # ---------------------------------------------------------------- voice + words
    words, voice_len, voice_rel = [], 0.0, None
    if spec.get("voice"):
        vsrc = proj / spec["voice"]
        if not vsrc.exists():
            die(f"voice file missing: {vsrc.relative_to(ROOT)}")
        if not check:
            level_voice(vsrc, pub / "voice.wav")
        voice_rel = f"x3d/{video}/voice.wav"
        voice_len = media_len(vsrc)
        wp = proj / spec.get("words", "words.json")
        words = json.loads(wp.read_text()) if wp.exists() else ([] if check else transcribe(vsrc, wp))

    # ---------------------------------------------------------------- shots → timeline
    shots = []
    cursor, word_i = 0, 0
    for i, s in enumerate(spec["shots"]):
        rd = render_dir(proj, s["shot"], s.get("preset", DEF_PRESET))
        man = json.loads((rd / "shot.json").read_text()) if (rd / "shot.json").exists() else {}
        total = man.get("frames") or s.get("out") or 60
        f_in, f_out = s.get("in", 1), s.get("out", total)
        start = cursor
        if s.get("cut_on") and words:
            wi = find_word(words, s["cut_on"], word_i)
            if wi is None:
                warn.append(f"shot {i} '{s['shot']}': cut_on '{s['cut_on']}' not found in the words")
            else:
                start = round(words[wi]["start"] * fps)
                word_i = wi + 1
        if i == 0:
            start = 0
        shots.append(dict(s, idx=i, start=start, f_in=f_in, f_out=f_out, man=man, dir=rd))
        cursor = start + round((f_out - f_in + 1) / s.get("speed", 1.0))

    end_voice = round((words[-1]["end"] if words else voice_len) * fps) if (words or voice_len) else 0
    # payoff = last line: cut 0.4 s after the last word (hidden ending), never before the last shot's minimum
    duration = spec.get("duration_frames") or max(end_voice + round(0.4 * fps), shots[-1]["start"] + 1 if shots else 1)
    if not words and not voice_len:
        duration = spec.get("duration_frames") or cursor
    for i, s in enumerate(shots):
        nxt = shots[i + 1]["start"] if i + 1 < len(shots) else duration
        s["end"] = nxt
        slot = max(1, nxt - s["start"])
        frames = s["f_out"] - s["f_in"] + 1
        speed = s.get("speed")
        if speed is None:
            speed = frames / slot                        # fit the render to its slot
            if speed < 0.6:
                warn.append(f"shot {i} '{s['shot']}': slot {slot / fps:.2f}s but only {frames} frames "
                            f"(plays at {speed:.2f}x — render more frames or cut sooner)")
                speed = max(speed, 0.5)
            if speed > 1.6:
                warn.append(f"shot {i} '{s['shot']}': plays at {speed:.2f}x (looks sped up; trim 'in'/'out')")
        if spec.get("smooth") and 1.0 < speed < 1.06:
            speed = 1.0                                  # almost right: drop the last frames, show every frame once
        s["speed"] = round(speed, 4)
        s["smooth"] = bool(spec.get("smooth")) and s["speed"] != 1.0
        if s["smooth"]:
            s["plan"] = smooth_plan(s)
            s["pos"] = [a + k * sp for a, n, sp in s["plan"] for k in range(n)]
        changes = len(s.get("callouts", [])) + len(s.get("gauges", [])) + (1 if s.get("countdown") else 0)
        if slot / fps > 4.0 or (slot / fps > 3.5 and not changes):
            warn.append(f"shot {i} '{s['shot']}': on screen {slot / fps:.1f}s with {changes} on-screen changes "
                        f"(house: a new beat every 1.5–3.5 s — split it or add a callout / gauge)")

    # ---------------------------------------------------------------- frames → public
    copied = 0
    if not check and any(s["smooth"] for s in shots):
        from concurrent.futures import ThreadPoolExecutor
        with ThreadPoolExecutor(3) as ex:
            copied += sum(ex.map(lambda s: smooth_frames(s, fps, pub / s["shot"] / "smooth"), [s for s in shots if s["smooth"]]))
    for s in shots:
        if s["smooth"]:
            continue
        copied += copy_frames(s["dir"], pub / s["shot"] / s.get("preset", DEF_PRESET), s["f_in"], s["f_out"], check)
        sec = s.get("second")
        if sec:
            sd = render_dir(proj, sec["shot"], sec.get("preset", DEF_PRESET))
            sm = json.loads((sd / "shot.json").read_text()) if (sd / "shot.json").exists() else {}
            sec["frames"] = sm.get("frames", 1)
            copied += copy_frames(sd, pub / sec["shot"] / sec.get("preset", DEF_PRESET), 1, sec["frames"], check)
        if not any((s["dir"]).glob("f_*.png")):
            warn.append(f"shot '{s['shot']}': no rendered frames yet in {s['dir'].relative_to(ROOT)}")

    # ---------------------------------------------------------------- tracks (HUD points)
    def load_track(s):
        hud = s["man"].get("hud")
        if not hud or not (s["dir"] / hud).exists():
            return None
        t = json.loads((s["dir"] / hud).read_text())
        return {"start": t.get("start", 1), "points": t["points"]}

    # ---------------------------------------------------------------- sound cues
    cues = []

    def cue(kit, at_frame, db=None, name=None, until=None):
        kp = KIT / f"{kit}.wav"
        if not kp.exists():
            warn.append(f"sound kit file missing: {kit} (run python3 tools/x3d_sfx_kit.py)")
            return
        fam = re.sub(r"_\d+$", "", kit)
        cues.append({"at": max(0, int(at_frame)), "src": f"x3d/_kit/{kit}.wav",
                     "db": DB.get(fam, -18) if db is None else db, "why": name or fam,
                     **({"dur": max(6, int(until) - max(0, int(at_frame)))} if until is not None else {})})

    n_whoosh = 0
    for i, s in enumerate(shots):
        enter = s.get("enter", "cut" if i else "none")
        if i == 0 and enter == "cut":
            enter = "none"
        s["enter"] = enter
        if i > 0 and enter in ("whip", "cut", "smash"):
            # whoosh: 2 frames BEFORE a cut; whips centre the whoosh on the blur
            at = s["start"] - (WHIP_FRAMES // 2 + 2 if enter == "whip" else 2)
            cue(f"whoosh_{n_whoosh % 4 + 1}", at, DB["whoosh"] - (0 if enter != "cut" else 4), f"{enter} into shot {i}")
            n_whoosh += 1
        if enter == "flash":
            cue("blip", s["start"], -20, f"flash into shot {i}")
        local = lambda sec, s=s: s["start"] + round(sec * fps)
        for c in s.get("callouts", []):
            cue(f"pop_{len(cues) % 3 + 1}", local(c.get("at", 0.3)) + 2, None, f"label {c['text']}")
        cd = s.get("countdown")
        if cd:
            for k in range(cd["from"], 0, -1):
                cue(f"tick_{k % 2 + 1}", local(cd.get("at", 0) + (cd["from"] - k) * cd.get("every", 1.0)), None, f"count {k}")
        # events from the Blender shot (frame numbers in RENDER frames) → timeline frames
        for name, f in (s["man"].get("events") or {}).items():
            if not (s["f_in"] <= f <= s["f_out"]):
                continue
            tf = timeline_frame(s, f)
            if name.startswith("impact") or name.startswith("hit"):
                cue("sub_drop_1" if len([c for c in cues if 'sub' in c['src']]) % 2 == 0 else "sub_drop_2", tf, s.get("impact_db"), f"impact ({s['shot']})")
            elif name.startswith("reveal"):
                cue("riser", tf - round(1.5 * fps), None, f"riser into reveal ({s['shot']})")
        on_frame = lambda f, s=s: timeline_frame(s, f)
        for x in s.get("sfx", []):
            until = on_frame(x["to_frame"]) if "to_frame" in x else s["end"] + 3 if x.get("to_cut") else None
            cue(x["kit"], on_frame(x["frame"]) if "frame" in x else local(x.get("at", 0)), x.get("db"), "hand cue", until)
    for x in spec.get("sfx", []):
        at = x["at"] if "at" in x else x["end"] - media_len(KIT / f"{x['kit']}.wav")
        cue(x["kit"], round(at * fps), x.get("db"), "hand cue")
    if spec.get("loop", "whip") == "whip":
        cue("whoosh_2", duration - WHIP_FRAMES // 2 - 2, DB["whoosh"] - 2, "loop whip")
    cues.sort(key=lambda c: c["at"])

    # ---------------------------------------------------------------- build.json
    build = {
        "video": video, "fps": fps, "width": 1080, "height": 1920, "duration": duration,
        "accent": spec.get("accent", "#FFE600"), "loop": spec.get("loop", "whip"),
        "voice": voice_rel, "words": words, **({"captions": spec["captions"]} if spec.get("captions") else {}),
        "bed": f"x3d/_kit/{spec['bed']}.wav" if spec.get("bed", "tension_bed_m26") else None,
        "shots": [{
            "shot": s["shot"], "dir": f"x3d/{video}/{s['shot']}/{'smooth' if s['smooth'] else s.get('preset', DEF_PRESET)}",
            "start": s["start"], "end": s["end"], "in": 1 if s["smooth"] else s["f_in"],
            "out": s["end"] - s["start"] if s["smooth"] else s["f_out"], "speed": 1.0 if s["smooth"] else s["speed"],
            "enter": s["enter"], "layout": s.get("layout", "full"),
            "second": ({"dir": f"x3d/{video}/{s['second']['shot']}/{s['second'].get('preset', DEF_PRESET)}",
                        "frames": s["second"]["frames"], "label": s["second"].get("label")} if s.get("second") else None),
            "callouts": s.get("callouts", []), "gauges": s.get("gauges", []), "countdown": s.get("countdown"),
            "readouts": s.get("readouts", []), "shake": s.get("shake", []),
            "track": smooth_track(load_track(s), s) if s["smooth"] else load_track(s),
        } for s in shots],
        "cues": cues,
    }
    if bool(spec.get("bed", "tension_bed_m26")) and not (KIT / f"{spec.get('bed', 'tension_bed_m26')}.wav").exists():
        warn.append("tension bed missing (run python3 tools/x3d_sfx_kit.py)")
    if not check:
        (pub / "build.json").write_text(json.dumps(build))

    # ---------------------------------------------------------------- QA + plan table
    sec = lambda f: f / fps
    if words and words[0]["start"] > 0.3:
        warn.append(f"first word at {words[0]['start']:.2f}s (> 0.3 s — trim the voice's head)")
    n_cuts = len(shots) - 1
    dur_s = sec(duration)
    want = (int(dur_s / 3.5), int(dur_s / 1.5) + 1)
    if words and not (want[0] <= len(shots) <= want[1]):
        warn.append(f"{len(shots)} shots for {dur_s:.1f}s (house pace: shots 1.5–3.2 s → {want[0]:.0f}–{want[1]:.0f})")
    for c in cues:
        if c["at"] >= duration:
            warn.append(f"cue past the end: {c['why']}")
    print(f"\n{video}: {dur_s:.2f}s ({duration} f @ {fps}), {len(shots)} shots, {n_cuts} cuts, {len(cues)} sound cues"
          + (f", {copied} frames copied" if not check else " (check only)"))
    print(f"  {'#':>2}  {'shot':<16} {'start':>6} {'end':>6} {'len':>5} {'speed':>6}  enter   layout")
    for s in shots:
        print(f"  {s['idx']:>2}  {s['shot']:<16} {sec(s['start']):6.2f} {sec(s['end']):6.2f} "
              f"{sec(s['end'] - s['start']):5.2f} {s['speed']:6.2f}  {s['enter']:<7} {s.get('layout', 'full')}")
    print("  cues: " + ", ".join(f"{sec(c['at']):.2f}s {c['why']}" for c in cues[:40]))
    if warn:
        print("\nWARN:\n  - " + "\n  - ".join(warn))
    else:
        print("\nQA: no warnings")
    if not check:
        print(f"\n→ public/x3d/{video}/build.json   preview: npm run studio → X3d-{video}")


if __name__ == "__main__":
    main(sys.argv[1:])
