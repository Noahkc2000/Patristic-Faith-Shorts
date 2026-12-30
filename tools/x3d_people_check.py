"""Hard to Fathom: fail when a NEW video builds a person without the channel look.

    python tools/x3d_people_check.py projects/<video>          -> PASS / FAIL
    python tools/x3d_people_check.py --self-test

Reads every shot script in projects/<video>/shots/ and finds each `Human(` call. A call passes when it names a look
(`look="film"`) or takes it from the one channel setting (`look=looks.CHANNEL_LOOK`, `**looks.person(...)`).
Finished videos are never checked: they were built before the look and must not change (GRANDFATHERED below).
Until the owner has picked a look, `blender_engine/looks.py` has CHANNEL_LOOK = None and this check only WARNS."""
import argparse
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
GRANDFATHERED = {"bolts", "schenectady", "demo"}


def calls(text):
    """Every Human(...) call with its line number and its full argument text (brackets balanced)."""
    out = []
    for m in re.finditer(r"\bHuman\s*\(", text):
        depth, i = 1, m.end()
        while i < len(text) and depth:
            depth += text[i] == "("
            depth -= text[i] == ")"
            i += 1
        out.append((text.count("\n", 0, m.start()) + 1, text[m.end():i - 1]))
    return out


def has_look(args):
    return bool(re.search(r"\blook\s*=\s*(?!None\b)\S", args) or re.search(r"\*\*\s*(looks|LK)\.person\(", args))


def channel_look():
    src = (ROOT / "blender_engine" / "looks.py").read_text(encoding="utf-8")
    m = re.search(r"^CHANNEL_LOOK\s*=\s*(.+)$", src, re.M)
    return None if not m or m.group(1).strip().startswith("None") else m.group(1).strip().strip("\"'")


def check(video_dir):
    video_dir = pathlib.Path(video_dir)
    name = video_dir.name
    if name in GRANDFATHERED:
        print(f"SKIP {name}: a finished video, built before the look. It must not change.")
        return 0
    bad, n = [], 0
    for f in sorted((video_dir / "shots").glob("*.py")):
        for line, args in calls(f.read_text(encoding="utf-8")):
            n += 1
            if not has_look(args):
                bad.append(f"{f.name}:{line}  Human({' '.join(args.split())[:70]}…)")
    picked = channel_look()
    if not bad:
        print(f"PASS {name}: {n} people, every one built with a look.")
        return 0
    for b in bad:
        print("  no look:", b)
    if picked is None:
        print(f"WARN {name}: {len(bad)} of {n} people have no look. (No channel look is picked yet, so this is a warning.)")
        return 0
    print(f"FAIL {name}: {len(bad)} of {n} people are built without the channel look '{picked}'. "
          f"Add look=looks.CHANNEL_LOOK and a job to each.")
    return 1


def self_test():
    ok = True
    t = 'a = Human("A", gender=1.0,\n   outfit=dict(shirt="#fff"))\nb = Human("B", look="film", job="pilot")\n' \
        'c = Human("C", look=None)\nd = Human("D", **looks.person("doctor"))\n'
    got = [has_look(a) for _, a in calls(t)]
    ok &= got == [False, True, False, True]
    ok &= [ln for ln, _ in calls(t)] == [1, 3, 4, 5]
    print("self-test", "PASS" if ok else f"FAIL {got}")
    return 0 if ok else 1


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("video", nargs="?")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    sys.exit(self_test() if a.self_test or not a.video else check(a.video))
