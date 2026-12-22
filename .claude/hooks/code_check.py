#!/usr/bin/env python3
"""AUTO CODE CHECK — runs by itself after every Edit/Write of a scene file (PostToolUse hook in .claude/settings.json), and
by hand: python3 .claude/hooks/code_check.py --file src/x/Scenes.tsx [--all]
Catches the mistakes that keep coming back, the moment they are typed (owner 2026-12-10: "check and fix along the way"):
  - Math.random() in a render path (frames must be deterministic)                          → FAIL
  - Easing.linear on motion                                                                 → WARN
  - explicit rig hand targets hands={{l: [x, y], r: [x, y]}} that the arm can't reach, lift the elbow above the
    shoulder, chicken-wing it (> 60° out) or fold it across the chest (Christian rig; ikLimited would move them)  → WARN
  - holy figures (holy / CHRIST / THEOTOKOS looks) with a forbidden face (angry, smug, disgust, determined, serious, fear) → WARN
  - Christ with pose "blessing" (mirrored — use iconBlessing)                               → WARN
  - QuillHeld in a 1st-century scene (use ReedPenHeld)                                      → WARN
For an Edit only the NEW text is checked, so old files don't repeat old warnings. Silent when nothing is found."""
import json, math, os, re, sys

def ik_issues(lx, ly, side):
    S = (side * 80.0, -405.0); L1, L2 = 98.0, 92.0
    dx, dy = lx - S[0], ly - S[1]; d = math.hypot(dx, dy)
    out = []
    if d > L1 + L2 + 2: out.append(f'out of reach ({d:.0f} > 190 from the shoulder)'); return out
    if d < 1: return out
    # same solver as ik() in src/characters/Person.tsx (clamped reach, pole vector = down and a little outward)
    dc = min(max(d, max(abs(L1 - L2) + 1, 0.5 * (L1 + L2))), L1 + L2 - 0.5)
    if d < 0.5 * (L1 + L2) - 2: out.append('hand too close to the shoulder (elbow would fold past 145°)')
    ux, uy = dx / d, dy / d
    a = math.acos(max(-1.0, min(1.0, (L1 * L1 + dc * dc - L2 * L2) / (2 * L1 * dc))))
    cand = lambda g: (S[0] + L1 * (ux * math.cos(g * a) - uy * math.sin(g * a)), S[1] + L1 * (ux * math.sin(g * a) + uy * math.cos(g * a)))
    E = max((cand(1), cand(-1)), key=lambda e: e[1] + e[0] * side * 0.25)
    if E[1] < S[1] - 4: out.append('elbow above the shoulder')
    outward = side * (E[0] - S[0]); down = E[1] - S[1]
    ab = math.degrees(math.atan2(outward, max(down, 1e-6)))
    if ab > 63: out.append(f'upper arm {ab:.0f}° out (chicken wing; > 60° only for big poses)')
    if outward < -30 and side * (lx - S[0]) < 0: out.append('elbow folds in toward the stomach/chest (war v2 rule)')
    return out

# folders that existed before the one switch (2026-12-18): their videos keep rendering exactly as they are
LEGACY_FOLDERS = set('''ark brand canon characters christmas components creative data engine experiments figtree forgive fx god god2
goliath hell hooks iota iota3d jobs jonah joseph lib longform lore manger moment moral oneeye prayer props sack santa scenes sets
sheets stickman trinity unforgivable utils war wisemen'''.split())

def check(text, path):
    issues = []
    stick = '/stickman/' in path.replace('\\', '/')
    for m in re.finditer(r'Math\.random\s*\(', text):
        issues.append(('FAIL', 'Math.random() — use seeded random()/rand() from remotion / PhysicsEngine (renders must be identical every time)'))
        break
    if re.search(r'Easing\.linear', text):
        issues.append(('WARN', 'Easing.linear — motion needs easing or a spring (fine only for constant drifts like clouds)'))
    if not stick:
        num = r'(-?\d+(?:\.\d+)?)'
        for m in re.finditer(r'hands=\{\{\s*l:\s*\[\s*' + num + r'\s*,\s*' + num + r'\s*\]\s*,\s*r:\s*\[\s*' + num + r'\s*,\s*' + num + r'\s*\]', text):
            lx, ly, rx, ry = map(float, m.groups())
            for side, (x, y), k in ((-1, (lx, ly), 'l'), (1, (rx, ry), 'r')):
                p = ik_issues(x, y, side)
                if p: issues.append(('WARN', f'hand target {k} [{x:g}, {y:g}]: ' + '; '.join(p) + ' — ikLimited will move it; check the still'))
        for m in re.finditer(r'<(?:Person|ActingPerson|CharacterRig)\b[^>]*?>', text, re.S):
            tag = m.group(0)
            holy = re.search(r'\bholy\b|look=\{(?:CHRIST|THEOTOKOS|MARY)\w*', tag)
            bad = re.search(r'expression="(angry|smug|disgust|determined|serious|fear)"', tag)
            if holy and bad: issues.append(('WARN', f'holy figure with expression "{bad.group(1)}" — reverence rule: stern/concern/solemn instead'))
            if re.search(r'look=\{CHRIST\w*', tag) and re.search(r'pose="blessing"', tag):
                issues.append(('WARN', 'Christ with pose "blessing" (mirrored) — use pose="iconBlessing" + the Gospel in the other hand'))
        if re.search(r'<QuillHeld\b', text):
            issues.append(('WARN', 'QuillHeld — 1st-century writers use a reed pen: <ReedPenHeld/> (object-truth)'))
        # Goliath re-cut 2 (owner 2026-12-21: "davids arm ... facing the right way, no glitching, and grabbing things properly")
        bad_pose = re.search(r'pose="(staff|spear)"', text)
        if bad_pose:
            issues.append(('WARN', f'pose="{bad_pose.group(1)}" folds the elbow in across the chest (rig audit, 133 figure-shots of Goliath v3.3) — '
                           'give explicit hands with the elbow at the side instead: hands r ~[152, -316] + elbowsAtSides, the shaft in hold '
                           '(tool-handling TOOL_CARDS "STAFF")'))
        # people of a planned army / crowd are drawn OVER the 3D set: without an occluder test they stand on roofs and inside tents
        if re.search(r'\b(armyChars|crowdChars3|castCrowd)\s*\(', text) and re.search(r'<(?:Tent|InkBox|Kit3|HeroSetShot|ElahSet3D|Frame3D)\b', text) \
                and not re.search(r'keepVisible\(|hiddenBy\(|insideAny\(|tentCams|ARMY_FIX', text):
            issues.append(('WARN', 'background people over a 3D set with no occluder test — 2D people are painted OVER the set, so a man behind '
                           'or inside a tent, hut, wall or cart shows on top of it. Declare the solid pieces and filter the crowd with '
                           'keepVisible() from src/engine/world/Occluders.ts (staging-logic §4c), then look at a still'))
        # ONE SWITCH (Ultra T04, 2026-12-18): a NEW Christian video folder must draw its people through src/engine/Lampstand.tsx
        # (LampstandStyle + LampRig + lampLook), so no approved rig upgrade is forgotten. Old folders are left alone.
        mm = re.search(r'/src/([^/]+)/', path.replace('\\', '/'))
        if mm and mm.group(1) not in LEGACY_FOLDERS:
            full = text
            try:
                if os.path.exists(path): full = open(path, encoding='utf-8').read()
            except Exception:
                pass
            if re.search(r'<(?:Person|ActingPerson|CharacterRig)\b', full) and 'engine/Lampstand' not in full:
                issues.append(('WARN', 'this new video draws <Person>/<CharacterRig> without src/engine/Lampstand.tsx — use '
                               '<LampstandStyle> + <LampRig> + lampLook() so every approved rig upgrade is on (round shoulders, real hair, '
                               'clean beards, true hands, real arms, 3/4 heads, inertial blending)'))
            # REAL HANDS (owner 2026-12-21, skill real-hands): a new video that builds its own style object instead of
            # <LampstandStyle> must switch the flesh look on itself, or its hands are the old "wooden puppet" ones.
            if re.search(r"handModel:\s*'true'", full) and 'handLook' not in full and 'LampstandStyle' not in full:
                issues.append(('WARN', "this new video sets handModel: 'true' in its own style but not the flesh look — add "
                               "handLook: 'flesh', handStock: 1.16 (or draw people inside <LampstandStyle>): no wrist line, "
                               'skin-tone finger lines, shaded fingers (skill real-hands; owner 2026-12-21 "no more unrealistic hands")'))
            if mm.group(1) not in ('cana', 'daniel80', 'furnace') and re.search(r'<LampstandStyle[^>]*hands="classic"', full):
                issues.append(('WARN', 'hands="classic" on <LampstandStyle> in a NEW video — that pin is only for videos finished '
                               'before 2026-12-21. Remove it so the people get the real hands (skill real-hands)'))
            # ONE LIGHT PLAN (Ultra T21, approved by the owner 2026-12-20): figures in a new video read the shot's one light
            if '<LampRig' in full and not re.search(r'<Lit\b|lightPlan3?\(|lampPlans3\(|pickPlan\(', full):
                issues.append(('WARN', 'this new video draws <LampRig> people with no light plan — make ONE plan per shot '
                               '(lightPlan / lightPlan3 / lampPlans3, src/engine/light) and wrap each figure: <Lit plan={plan} at={...}>; '
                               'do not also pass light / rim / formLight by hand (approved by the owner 2026-12-20)'))
            if re.search(r'roundShoulders:\s*true[^}]*\}\s*as\s+Look', full):
                issues.append(('WARN', 'roundShoulders set on a LOOK is ignored by the rig (it is a Person prop) — use <LampRig> or pass roundShoulders as a prop'))
    seen, out = set(), []
    for lvl, msg in issues:
        if msg not in seen: seen.add(msg); out.append((lvl, msg))
    return out

def main():
    if '--file' in sys.argv:
        path = sys.argv[sys.argv.index('--file') + 1]
        res = check(open(path, encoding='utf-8').read(), path)
        for lvl, msg in res: print(f'{lvl} {msg}')
        print('RESULT:', 'FAIL' if any(l == 'FAIL' for l, _ in res) else 'PASS' + (' with warnings' if res else ''))
        sys.exit(1 if any(l == 'FAIL' for l, _ in res) else 0)
    try:
        ev = json.load(sys.stdin)
    except Exception:
        return
    ti = ev.get('tool_input', {}) or {}
    path = ti.get('file_path', '') or ''
    if not re.search(r'/src/.*\.(tsx|ts)$', path.replace('\\', '/')): return
    if ev.get('tool_name') == 'Write': text = ti.get('content', '') or ''
    elif ev.get('tool_name') == 'Edit': text = ti.get('new_string', '') or ''
    else: return
    res = check(text, path)
    if not res: return
    msg = f'AUTO CODE CHECK on {os.path.basename(path)} (fix these now, without asking the owner, if they are real):\n' + '\n'.join(f'- {l} {m}' for l, m in res)
    print(json.dumps({'hookSpecificOutput': {'hookEventName': 'PostToolUse', 'additionalContext': msg}}))

if __name__ == '__main__':
    main()
