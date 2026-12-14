#!/usr/bin/env python3
"""3D explainer channel — score a SCRIPT before it is recorded (rules: .claude/skills/zack-style-3d/references/SCRIPT.md).

    python3 tools/x3d_script_check.py projects/<video>/script.txt [--wpm 172] [--demo]

Prints each rule as PASS / WARN / FAIL with the line it is about, the estimated length, and a score out of 100.
Exit 1 when any FAIL. --demo skips the length rules (pipeline tests).
"""
import argparse
import re
import sys

FILLER = ["in this video", "today", "let's", "lets", "so basically", "basically", "actually", "literally", "imagine",
          "did you know", "you won't believe", "crazy", "insane", "subscribe", "like and", "fun fact", "it turns out",
          "kind of", "sort of", "very ", "really ", "hey guys", "welcome"]
CAUSE = ["because", "so ", "which", "until", "then", "but", "therefore", "that's why", "meaning", "and that", "when"]
LOOP_HINTS = ["which is why", "that's why", "and that's", "because", "which means", "until", "so the next", "and then",
              "exactly why", "just like"]


def sentences(text):
    t = re.sub(r"\s+", " ", text.strip())
    parts = re.split(r"(?<=[.!?])\s+", t)
    return [p for p in parts if p]


def words(s):
    return re.findall(r"[A-Za-z0-9'°%]+", s)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--wpm", type=float, default=172)
    ap.add_argument("--demo", action="store_true")
    a = ap.parse_args()
    text = open(a.script).read()
    text = "\n".join(l for l in text.splitlines() if not l.strip().startswith("#"))
    S = sentences(text)
    W = words(text)
    n = len(W)
    est = n / a.wpm * 60
    out = []
    score = 100

    def add(level, key, msg, cost):
        nonlocal score
        out.append((level, key, msg))
        score -= cost if level != "PASS" else 0

    if not a.demo:
        add("PASS" if 95 <= n <= 130 else ("WARN" if 85 <= n <= 140 else "FAIL"), "WORDS", f"{n} words (95–130)", 10)
        add("PASS" if 32 <= est <= 45 else ("WARN" if 30 <= est <= 48 else "FAIL"), "LENGTH",
            f"≈ {est:.1f}s at {a.wpm:.0f} wpm (32–45 s)", 10)
    h = len(words(S[0])) if S else 0
    hook_t = h / a.wpm * 60
    add("PASS" if h <= 8 else ("WARN" if h <= 10 else "FAIL"), "HOOK",
        f"line 1 = {h} words ≈ {hook_t:.1f}s (≤ 8 words ≈ 2.5 s): “{S[0] if S else ''}”", 10)
    long_ = [s for s in S if len(words(s)) > 16]
    add("PASS" if not long_ else "WARN", "BEATS", "every sentence ≤ 16 words" if not long_ else
        "split: " + " | ".join(f"“{s[:60]}…” ({len(words(s))} w)" for s in long_), 4 * len(long_))
    low = text.lower()
    fill = [f.strip() for f in FILLER if f in f" {low} "]
    add("PASS" if not fill else "FAIL", "FILLER", "no filler words" if not fill else "remove: " + ", ".join(fill), 6 * len(fill))
    causes = sum(low.count(c) for c in CAUSE)
    add("PASS" if causes >= 3 else "WARN", "CAUSE CHAIN", f"{causes} cause words (because/so/which/until/then/but ≥ 3)", 8)
    last = S[-1].lower() if S else ""
    looped = any(k in last for k in LOOP_HINTS) or not last.rstrip().endswith(".")
    add("PASS" if looped else "WARN", "LOOP", "last line leads back into line 1" if looped else
        f"last line ends closed: “{S[-1] if S else ''}” — end on a connector that flows into the hook", 8)
    first_answer = None
    for i, s in enumerate(S):
        if re.search(r"\b(because|that's why|the reason|which means)\b", s.lower()):
            first_answer = i
            break
    if first_answer is not None and len(S) > 4 and first_answer / len(S) < 0.3 and not a.demo:
        add("WARN", "EARLY ANSWER", f"an explanation word in sentence {first_answer + 1}/{len(S)} — keep the core answer for 55–75 %", 6)
    nums = re.findall(r"\b\d[\d,.]*\b", text)
    add("PASS", "NUMBERS", f"{len(nums)} numerals — each needs a source in the idea's ledger" if nums else "no numerals", 0)
    score = max(0, score)
    print(f"\nX3D SCRIPT CHECK — {a.script}\n  {n} words, {len(S)} sentences, ≈ {est:.1f}s at {a.wpm:.0f} wpm")
    for lvl, k, m in out:
        print(f"  {lvl:<4}  {k:<12} {m}")
    fails = [o for o in out if o[0] == "FAIL"]
    print(f"\nSCORE {score}/100 — {'FAIL' if fails or score < 85 else 'PASS'} (needs ≥ 85 and no FAIL)")
    sys.exit(1 if fails or score < 85 else 0)


if __name__ == "__main__":
    main()
