#!/usr/bin/env python3
"""JOBS CHANNEL — suggest animation commands for every sentence of a script (skill: animation-commands §6).

    python3 tools/jobs_beatmap.py jobs_channel/<video>/script.txt [--words src/data/<video>_words.json] [--job "coal miner"]

Prints one row per sentence: start–end time (from word timings when given, else ~2.6 words/s), suggested body/tool
commands (from verbs and nouns), a camera interrupt (rotating, by meaning) and the sound cues those commands make.
--job adds the occupation's signature commands from .claude/skills/occupations-database (its "Commands:" line).
It only SUGGESTS — the director decides (master-director). Pure text matching, no network.
"""
import argparse, json, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
DB = ROOT / '.claude/skills/occupations-database'

# verb / noun stems → command (order = priority)
RULES = [
    (r'\b(swing|swung|strik|struck|hammer|pound|smash|chop|hack|split|pick(axe)?|sledge|forg|beat)\w*', '/swing-heavy-tool'),
    (r'\b(climb|ladder|rung|scal|rigging|ascend|mast|shin)\w*', '/climb-ladder'),
    (r'\b(crawl|squeez|wriggl|tunnel|seam|flue|chimney|tight|cramp|belly)\w*', '/crawl-tight'),
    (r'\b(haul|drag|pull|tow|heave|rope)\w*', '/haul-load pull'),
    (r'\b(push|shov|cart|barrow|wheelbarrow|trolley|wagon)\w*', '/haul-load push'),
    (r'\b(carr|lug|sack|crate|load|bucket|hod|basket|stretcher|barrel)\w*', '/walk-heavy (carry)'),
    (r'\b(walk|march|trudg|stagger|limp|plod|step)\w*', '/walk-heavy'),
    (r'\b(sew|stitch|needle|surg|scalpel|suture|operat|clock|watch|engrav|writ|scribe|thread|weav|knot|splice)\w*', '/precision-craft'),
    (r'\b(valve|wheel|lever|crank|throttle|brake|switch|turn the)\w*', '/operate-lever-valve'),
    (r'\b(pour|molten|ladle|crucible|cast|smelt|furnace|iron ran)\w*', '/pour-molten-liquid'),
    (r'\b(spark|steam|burst|explo|blast|flash|arc|bang|shot|flak|scald|burn)\w*', '/flinch-hazard'),
    (r'\b(wave|hit by|slam|kick|collap|cave-in|recoil|jolt)\w*', '/brace-impact'),
    (r'\b(exhaust|tired|collaps|slump|breath|panting|hours|shift|dawn till|all day|no rest)\w*', '/exhausted-slump'),
    (r'\b(cough|dust|lung|smoke|soot|fume|choke)\w*', 'coughingFit'),
    (r'\b(dirt|filth|grime|black(ened)?|covered|stain|sweat)\w*', '/shift-progression'),
]
CAMERA_BY_MEANING = [
    (r'\b(then|so|and then|which meant|until|crack|broke|snapp)\w*', '/cam-whip-cut'),
    (r'\b(wait|slowly|careful|one mistake|hold|silence|dark|deep|below|never)\w*', '/cam-dolly-tension'),
    (r'\b(you see|suddenly|look|coming|falling|above you|toward you)\w*', '/cam-pov-hazard'),
    (r'\b(hand|finger|grip|tool|tongs|needle|rivet|match|wick|blade)\w*', '/cam-macro-hands'),
]
CUES = {'/swing-heavy-tool': 'whoosh · impact · grunt', '/climb-ladder': 'creak/clank · step', '/crawl-tight': 'scrape',
        '/haul-load pull': 'step · creak', '/haul-load push': 'step · creak', '/walk-heavy (carry)': 'step · breath',
        '/walk-heavy': 'step', '/precision-craft': 'tick/cloth', '/operate-lever-valve': 'creak · hiss/clank',
        '/pour-molten-liquid': 'pour · hiss', '/flinch-hazard': 'hazard sound · cloth', '/brace-impact': 'impact · grunt',
        '/exhausted-slump': 'breath', 'coughingFit': 'cough', '/shift-progression': ''}
ROTATE = ['cut closer', '/cam-macro-hands', 'cut new angle', '/cam-dolly-tension', '/cam-whip-cut']


def sentences(text):
    parts = re.split(r'(?<=[.!?…])\s+', text.strip())
    return [p.strip() for p in parts if p.strip()]


def job_commands(job):
    if not job or not DB.exists():
        return []
    for f in sorted(DB.glob('*.md')):
        txt = f.read_text()
        for block in re.split(r'\n(?=### )', txt):
            head = block.split('\n', 1)[0].lower()
            if head.startswith('### ') and job.lower() in head:
                m = re.search(r'\*\*Commands:\*\*\s*(.+)', block)
                return [c.strip() for c in m.group(1).split('·')] if m else []
    return []


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('script')
    ap.add_argument('--words', default=None)
    ap.add_argument('--job', default=None)
    a = ap.parse_args()
    text = pathlib.Path(a.script).read_text()
    sents = sentences(text)
    words = json.loads(pathlib.Path(a.words).read_text()) if a.words else None
    sig = job_commands(a.job)
    if a.job:
        print(f'occupation: {a.job} → signature commands: {" · ".join(sig) if sig else "(not found in occupations-database)"}')
    wi, t_est = 0, 0.0
    print(f'{"#":>2}  {"time":>11}  {"body / tool":<44} {"camera":<20} sound   | line')
    for n, s in enumerate(sents, 1):
        nw = len(s.split())
        if words:
            st = words[min(wi, len(words) - 1)]['start']; en = words[min(wi + nw - 1, len(words) - 1)]['end']; wi += nw
        else:
            st, en = t_est, t_est + nw / 2.6; t_est = en + 0.15
        low = s.lower()
        body = [c for rx, c in RULES if re.search(rx, low)]
        body = list(dict.fromkeys(body))[:3]
        if not body and sig:
            body = [sig[(n - 1) % len(sig)] + ' (signature)']
        cam = next((c for rx, c in CAMERA_BY_MEANING if re.search(rx, low)), ROTATE[(n - 1) % len(ROTATE)])
        cues = ' · '.join(dict.fromkeys(CUES.get(b.split(' (')[0], '') for b in body if CUES.get(b.split(' (')[0]))) or '—'
        flag = '' if body else '  ← NO COMMAND: give this line an action (or a new command, animation-commands §7)'
        long = '  ← > 2.5 s: add an interrupt inside' if en - st > 2.5 else ''
        print(f'{n:>2}  {st:5.2f}–{en:5.2f}  {", ".join(body) or "—":<44} {cam:<20} {cues} | {s[:70]}{flag}{long}')


if __name__ == '__main__':
    sys.exit(main())
