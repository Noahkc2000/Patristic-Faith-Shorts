#!/usr/bin/env python3
"""viral-idea-hunter helper — the memory of the 3D explainer channel's idea search.

The skill (.claude/skills/viral-idea-hunter/SKILL.md) does the research and the writing; this tool keeps the LOG so
ideas are never repeated and the narrative architecture / layout mode rotate.

Commands (all read/write tools/idea_hunter/idea_history.json):
  python3 tools/idea_hunter/hunter.py check "<title or subject words>"      # near-duplicate + cliche check
  python3 tools/idea_hunter/hunter.py score 9 8 9 8                          # rubric: cutaway novelty chain longform
  python3 tools/idea_hunter/hunter.py next [--n 3]                           # which architectures/layouts to use now
  python3 tools/idea_hunter/hunter.py add idea.json                          # log a pitched idea (or a list of them)
  python3 tools/idea_hunter/hunter.py set <id> approved|rejected|produced [--feedback "…"] [--video <projects name>]
  python3 tools/idea_hunter/hunter.py list [--status pitched|approved|rejected|produced|discarded]
  python3 tools/idea_hunter/hunter.py show <id>
  python3 tools/idea_hunter/hunter.py rounds                                  # round summary

An idea JSON (see the skill's references/IDEA_SCHEMA.md) needs at least: title, hook, subject, keywords, fact, sources,
visual, architecture, layout, scores {cutaway, novelty, chain, longform}.
"""
from __future__ import annotations

import argparse
import datetime as _dt
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
HISTORY = HERE / "idea_history.json"

ARCHITECTURES = {
    "cold_open": "Cold-Open Consequence",
    "saboteur": "Silent Saboteur",
    "split": "Side-by-Side Split",
    "countdown": "Countdown / Pressure Cooker",
    "myth": "Myth-Shatter Reversal",
}
LAYOUTS = {
    "macro_clinical": "Macro Cutaway + High-Key Clinical",
    "dark_blueprint": "Dark Dramatic Spotlight + Blueprint Wireframe",
    "scale_journey": "Scale-Shift Camera Journey",
    "pip_telemetry": "Multi-Panel / PiP Telemetry",
}
SOURCE_AREAS = {
    "engineering": "Mechanical / engineering close calls",
    "medical": "Medical / physiological anomalies",
    "history": "Forgotten historical turning points & survival",
    "everyday": "Hidden everyday physics & economics",
}
CRITERIA = ("cutaway", "novelty", "chain", "longform")
PASS_TOTAL = 8.0   # average of the four criteria (0-10 each)
PASS_FLOOR = 7     # no single criterion below this
STATUSES = ("pitched", "approved", "rejected", "produced", "discarded")

STOP = set("""a an the of to in on at for and or but with from by is are was were be been it its this that these those
his her their our your my as into over under than then so not no why how what when who which just only one two three
""".split())


def load() -> dict:
    if not HISTORY.exists():
        sys.exit(f"missing {HISTORY}")
    return json.loads(HISTORY.read_text())


def save(h: dict) -> None:
    h["updated"] = _dt.date.today().isoformat()
    HISTORY.write_text(json.dumps(h, indent=2, ensure_ascii=False) + "\n")


def tokens(text: str) -> set[str]:
    words = re.findall(r"[a-z0-9]+", text.lower())
    out = set()
    for w in words:
        if w in STOP or len(w) < 3:
            continue
        # crude stemming so "fractures"/"fracture", "ships"/"ship" match
        for suf in ("ing", "ies", "es", "s", "ed"):
            if w.endswith(suf) and len(w) - len(suf) >= 4:
                w = w[: -len(suf)]
                break
        out.add(w)
    return out


def idea_text(i: dict) -> str:
    return " ".join([i.get("title", ""), i.get("subject", ""), " ".join(i.get("keywords", []))])


def similarity(a: set[str], b: set[str]) -> float:
    if not a or not b:
        return 0.0
    return len(a & b) / min(len(a), len(b))


def rubric(scores: dict) -> tuple[float, bool, list[str]]:
    vals = [float(scores.get(c, 0)) for c in CRITERIA]
    avg = round(sum(vals) / len(vals), 2)
    why = []
    if avg < PASS_TOTAL:
        why.append(f"average {avg} < {PASS_TOTAL}")
    for c, v in zip(CRITERIA, vals):
        if v < PASS_FLOOR:
            why.append(f"{c} {v:g} < {PASS_FLOOR}")
    return avg, not why, why


# ---------------------------------------------------------------- commands
def cmd_check(args, h):
    q = tokens(args.text)
    hits = []
    for i in h["ideas"]:
        s = similarity(q, tokens(idea_text(i)))
        if s >= 0.34:
            hits.append((s, i))
    clich = [c for c in h.get("cliches", []) if tokens(c["name"] + " " + " ".join(c.get("aliases", []))) & q
             and similarity(q, tokens(c["name"] + " " + " ".join(c.get("aliases", [])))) >= 0.5]
    if not hits and not clich:
        print("CLEAR — nothing in the log or the cliché list matches.")
        return 0
    for s, i in sorted(hits, key=lambda x: -x[0]):
        print(f"NEAR-DUPLICATE {s:.2f}: #{i['id']} [{i['status']}] {i['title']}  (subject: {i.get('subject','')})")
    for c in clich:
        print(f"CLICHE: {c['name']} — {c.get('why','')}")
    return 1


def cmd_score(args, h):
    scores = dict(zip(CRITERIA, args.vals))
    avg, ok, why = rubric(scores)
    print(f"cutaway {scores['cutaway']:g} · novelty {scores['novelty']:g} · chain {scores['chain']:g} · "
          f"longform {scores['longform']:g}  →  {avg}/10  {'PASS' if ok else 'DISCARD (' + '; '.join(why) + ')'}")
    return 0 if ok else 1


def last_made(h):
    """Ideas that became (or are becoming) videos, newest last."""
    made = [i for i in h["ideas"] if i["status"] in ("approved", "produced")]
    return sorted(made, key=lambda i: (i.get("approved_on") or i.get("date", ""), i["id"]))


def cmd_next(args, h):
    made = last_made(h)
    last_arch = made[-1]["architecture"] if made else None
    last_layout = made[-1]["layout"] if made else None
    recent = made[-5:]
    arch_count = {k: sum(1 for i in recent if i["architecture"] == k) for k in ARCHITECTURES}
    lay_count = {k: sum(1 for i in recent if i["layout"] == k) for k in LAYOUTS}
    arch_order = sorted((k for k in ARCHITECTURES if k != last_arch), key=lambda k: (arch_count[k], k))
    lay_order = sorted((k for k in LAYOUTS if k != last_layout), key=lambda k: (lay_count[k], k))
    print(f"Last video: architecture = {ARCHITECTURES.get(last_arch, '—')}, layout = {LAYOUTS.get(last_layout, '—')}")
    print("Allowed next (least used first) — each pitched idea gets a DIFFERENT architecture:")
    for n, k in enumerate(arch_order[: args.n], 1):
        print(f"  idea {n}: architecture {k:10s} = {ARCHITECTURES[k]}")
    print("Layouts (pair any; avoid repeating the last one):")
    for k in lay_order:
        print(f"  {k:15s} = {LAYOUTS[k]}  (used {lay_count[k]}× in the last 5)")
    seen_areas = [i.get("source_area") for i in h["ideas"][-9:]]
    print("Source areas in the last 9 ideas:", {a: seen_areas.count(a) for a in SOURCE_AREAS})
    return 0


REQUIRED = ("title", "hook", "subject", "keywords", "fact", "sources", "visual", "architecture", "layout", "scores")


def cmd_add(args, h):
    data = json.loads(Path(args.file).read_text())
    items = data if isinstance(data, list) else [data]
    rnd = max([i.get("round", 0) for i in h["ideas"]] + [0]) + (0 if args.same_round else 1)
    if args.round:
        rnd = args.round
    bad = 0
    for it in items:
        miss = [k for k in REQUIRED if k not in it]
        if miss:
            print(f"SKIP '{it.get('title', '?')}': missing {miss}")
            bad += 1
            continue
        if it["architecture"] not in ARCHITECTURES or it["layout"] not in LAYOUTS:
            print(f"SKIP '{it['title']}': architecture must be one of {list(ARCHITECTURES)}, layout one of {list(LAYOUTS)}")
            bad += 1
            continue
        q = tokens(idea_text(it))
        dup = [i for i in h["ideas"] if similarity(q, tokens(idea_text(i))) >= 0.5]
        if dup and not args.force:
            print(f"SKIP '{it['title']}': near-duplicate of #{dup[0]['id']} {dup[0]['title']} (use --force if it is truly new)")
            bad += 1
            continue
        avg, ok, why = rubric(it["scores"])
        it.setdefault("status", "pitched" if ok else "discarded")
        it["total"] = avg
        it["id"] = max([i["id"] for i in h["ideas"]] + [0]) + 1
        it["round"] = rnd
        it.setdefault("date", _dt.date.today().isoformat())
        h["ideas"].append(it)
        print(f"logged #{it['id']} [{it['status']}] {it['title']} — {avg}/10" + ("" if ok else f" ({'; '.join(why)})"))
    save(h)
    return 1 if bad else 0


def cmd_set(args, h):
    for i in h["ideas"]:
        if i["id"] == args.id:
            i["status"] = args.status
            if args.feedback:
                i.setdefault("feedback", []).append({"date": _dt.date.today().isoformat(), "text": args.feedback})
            if args.status == "approved":
                i["approved_on"] = _dt.date.today().isoformat()
            if args.video:
                i["video"] = args.video
            save(h)
            print(f"#{i['id']} {i['title']} → {args.status}")
            return 0
    sys.exit(f"no idea #{args.id}")


def cmd_list(args, h):
    for i in h["ideas"]:
        if args.status and i["status"] != args.status:
            continue
        print(f"#{i['id']:>3} r{i.get('round', 0)} [{i['status']:9s}] {i.get('total', 0):>4}  "
              f"{i['architecture']:9s} {i['layout']:14s} {i['title']}")
    return 0


def cmd_show(args, h):
    for i in h["ideas"]:
        if i["id"] == args.id:
            print(json.dumps(i, indent=2, ensure_ascii=False))
            return 0
    sys.exit(f"no idea #{args.id}")


def cmd_rounds(args, h):
    by = {}
    for i in h["ideas"]:
        by.setdefault(i.get("round", 0), []).append(i)
    for r in sorted(by):
        st = ", ".join(f"#{i['id']} {i['status']}" for i in by[r])
        print(f"round {r}: {st}")
    return 0


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sp = ap.add_subparsers(dest="cmd", required=True)
    p = sp.add_parser("check"); p.add_argument("text"); p.set_defaults(f=cmd_check)
    p = sp.add_parser("score"); p.add_argument("vals", nargs=4, type=float); p.set_defaults(f=cmd_score)
    p = sp.add_parser("next"); p.add_argument("--n", type=int, default=3); p.set_defaults(f=cmd_next)
    p = sp.add_parser("add"); p.add_argument("file"); p.add_argument("--force", action="store_true")
    p.add_argument("--round", type=int); p.add_argument("--same-round", action="store_true"); p.set_defaults(f=cmd_add)
    p = sp.add_parser("set"); p.add_argument("id", type=int); p.add_argument("status", choices=STATUSES)
    p.add_argument("--feedback"); p.add_argument("--video"); p.set_defaults(f=cmd_set)
    p = sp.add_parser("list"); p.add_argument("--status", choices=STATUSES); p.set_defaults(f=cmd_list)
    p = sp.add_parser("show"); p.add_argument("id", type=int); p.set_defaults(f=cmd_show)
    p = sp.add_parser("rounds"); p.set_defaults(f=cmd_rounds)
    a = ap.parse_args()
    sys.exit(a.f(a, load()))


if __name__ == "__main__":
    main()
