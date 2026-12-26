#!/usr/bin/env python3
"""CLEAN DEAD RENDER COPIES (owner 2026-12-26: the disk ran down to 4.9 GB free).

Every Remotion render, still or probe copies `public/` (about 3.7 GB) into the temp folder as
`remotion-webpack-bundle-XXXXXX`. A run that ends normally removes its copy. A run that is stopped,
times out or crashes leaves it. Twenty had piled up in ten days: 39 GB.

This tool removes the DEAD copies and nothing else.

  python tools/clean_bundles.py              remove the dead copies, say what was freed
  python tools/clean_bundles.py --quiet      the same, and print only when something was removed
  python tools/clean_bundles.py --list       show every copy and what would happen; remove nothing
  python tools/clean_bundles.py --self-test  the tool's own checks, in a sandbox folder

What it may touch: a FOLDER, directly inside the temp folder, whose name starts with
`remotion-webpack-bundle-`. Never a file, never a link, never anything in the project.

When a copy counts as dead:
  * no render is running (no `out/.render_lock`, no render browser) and the copy has not changed
    for 30 minutes (`--idle-minutes`);
  * a render IS running, and the copy has not changed for 12 hours (`--busy-hours`): the running
    render's own copy is always younger than that.

It never stops a render and never fails one: every problem is a printed line, and the exit code
is 0 (1 only when the self-test fails)."""
import argparse, os, shutil, stat, subprocess, sys, tempfile, time

PREFIX = 'remotion-webpack-bundle-'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BROWSERS = ('chrome-headless-shell', 'headless_shell')


def is_link(path):
    """A symlink or a Windows junction: never followed, never removed."""
    try:
        if os.path.islink(path):
            return True
        st = os.lstat(path)
        return bool(getattr(st, 'st_file_attributes', 0) & getattr(stat, 'FILE_ATTRIBUTE_REPARSE_POINT', 0))
    except OSError:
        return True


def last_change(path):
    """The newest change time of the folder and of what lies directly in it (one level is enough:
    a copy that is being written or served has fresh entries at the top)."""
    newest = 0.0
    try:
        newest = os.lstat(path).st_mtime
        with os.scandir(path) as it:
            for e in it:
                try:
                    newest = max(newest, e.stat(follow_symlinks=False).st_mtime)
                except OSError:
                    pass
    except OSError:
        pass
    return newest


def folder_bytes(path):
    total = 0
    for base, dirs, files in os.walk(path, onerror=lambda e: None):
        dirs[:] = [d for d in dirs if not is_link(os.path.join(base, d))]
        for f in files:
            try:
                total += os.lstat(os.path.join(base, f)).st_size
            except OSError:
                pass
    return total


def render_running(lock_path):
    """(True/False, why). True when unsure, so that an unknown state never removes a young copy."""
    if lock_path and os.path.exists(lock_path):
        return True, 'the render lock is there'
    try:
        if sys.platform == 'win32':
            out = subprocess.run(['tasklist', '/FO', 'CSV', '/NH'], capture_output=True, text=True, timeout=30).stdout
        else:
            out = subprocess.run(['ps', '-A', '-o', 'comm='], capture_output=True, text=True, timeout=30).stdout
    except Exception as e:  # no process list: be careful
        return True, 'the list of running programs could not be read (%s)' % type(e).__name__
    low = out.lower()
    for b in BROWSERS:
        if b in low:
            return True, 'a render browser is running'
    return False, 'no render is running'


def _force(func, path, _exc):
    """Read-only files (Windows): make them writable and try once more."""
    try:
        os.chmod(path, stat.S_IWRITE)
        func(path)
    except OSError:
        pass


def remove_tree(path):
    if sys.version_info >= (3, 12):
        shutil.rmtree(path, onexc=_force)
    else:
        shutil.rmtree(path, onerror=_force)
    return not os.path.exists(path)


def find_copies(temp):
    found = []
    try:
        with os.scandir(temp) as it:
            for e in it:
                if not e.name.startswith(PREFIX):
                    continue
                p = os.path.join(temp, e.name)
                if is_link(p) or not os.path.isdir(p):
                    continue
                found.append(p)
    except OSError:
        pass
    return sorted(found)


def clean(temp, lock_path, idle_minutes=30.0, busy_hours=12.0, do_remove=True, now=None, running=None):
    """Returns (rows, freed_bytes). A row: {name, age_min, bytes, verdict, why}."""
    now = time.time() if now is None else now
    busy, why_busy = render_running(lock_path) if running is None else running
    limit_min = busy_hours * 60.0 if busy else idle_minutes
    rows, freed = [], 0
    for p in find_copies(temp):
        age = max(0.0, (now - last_change(p)) / 60.0)
        row = {'name': os.path.basename(p), 'age_min': age, 'bytes': 0, 'verdict': 'kept', 'why': ''}
        if age < limit_min:
            row['why'] = ('changed %.0f min ago; %s, so a copy must be still for %.0f min'
                          % (age, why_busy, limit_min))
        else:
            row['bytes'] = folder_bytes(p)
            if not do_remove:
                row['verdict'], row['why'] = 'dead', 'still for %.0f min; %s' % (age, why_busy)
            else:
                try:
                    ok = remove_tree(p)
                except Exception as e:
                    ok, row['why'] = False, 'could not be removed (%s)' % type(e).__name__
                if ok:
                    row['verdict'], row['why'] = 'removed', 'still for %.0f min; %s' % (age, why_busy)
                    freed += row['bytes']
                elif not row['why']:
                    row['why'] = 'could not be removed (a file in it is in use)'
        rows.append(row)
    return rows, freed


def gb(n):
    return '%.2f GB' % (n / 1024.0 ** 3)


def self_test():
    box = tempfile.mkdtemp(prefix='clean_bundles_test_')
    fails = []

    def make(name, minutes_old, as_file=False):
        p = os.path.join(box, name)
        if as_file:
            open(p, 'w').write('x')
        else:
            os.makedirs(os.path.join(p, 'public'))
            open(os.path.join(p, 'index.html'), 'w').write('x' * 1000)
            open(os.path.join(p, 'public', 'a.bin'), 'w').write('y' * 5000)
        t = time.time() - minutes_old * 60
        for q in ([p] if as_file else [os.path.join(p, 'public', 'a.bin'), os.path.join(p, 'public'),
                                         os.path.join(p, 'index.html'), p]):
            os.utime(q, (t, t))
        return p

    def check(label, cond):
        print(('  ok    ' if cond else '  FAIL  ') + label)
        if not cond:
            fails.append(label)

    try:
        old = make(PREFIX + 'old111', 90)
        young = make(PREFIX + 'new222', 5)
        ancient = make(PREFIX + 'anc333', 13 * 60)
        other = make('some-other-folder', 9000)
        afile = make(PREFIX + 'file44', 9000, as_file=True)
        nolock = os.path.join(box, 'no.lock')

        rows, freed = clean(box, nolock, do_remove=False, running=(False, 'no render is running'))
        v = {r['name']: r['verdict'] for r in rows}
        check('--list removes nothing', all(os.path.exists(p) for p in (old, young, ancient, other, afile)))
        check('--list calls the 90-minute copy dead', v.get(PREFIX + 'old111') == 'dead')
        check('--list keeps the 5-minute copy', v.get(PREFIX + 'new222') == 'kept')
        check('a folder with another name is not even listed', 'some-other-folder' not in v)
        check('a FILE with the right name is not listed', PREFIX + 'file44' not in v)

        rows, freed = clean(box, nolock, running=(True, 'a render browser is running'))
        v = {r['name']: r['verdict'] for r in rows}
        check('render running: the 90-minute copy is kept', v.get(PREFIX + 'old111') == 'kept' and os.path.exists(old))
        check('render running: the 5-minute copy is kept', os.path.exists(young))
        check('render running: the 13-hour copy is removed', v.get(PREFIX + 'anc333') == 'removed'
              and not os.path.exists(ancient))
        check('the freed size is counted', freed >= 6000)

        lock = os.path.join(box, 'held.lock')
        open(lock, 'w').write('x')
        busy, why = render_running(lock)
        check('a render lock counts as a running render', busy and 'lock' in why)

        rows, freed = clean(box, nolock, running=(False, 'no render is running'))
        check('no render: the 90-minute copy is removed', not os.path.exists(old))
        check('no render: the 5-minute copy is still kept', os.path.exists(young))
        check('the other folder and the file were never touched', os.path.exists(other) and os.path.exists(afile))

        if hasattr(os, 'symlink'):
            target = make('real-target', 9000)
            link = os.path.join(box, PREFIX + 'link55')
            try:
                os.symlink(target, link, target_is_directory=True)
                clean(box, nolock, running=(False, 'no render is running'))
                check('a link with the right name is not followed', os.path.exists(os.path.join(target, 'index.html')))
            except OSError:
                print('  --    links cannot be made on this PC without admin rights: not tested')
    finally:
        shutil.rmtree(box, ignore_errors=True)
    print('SELF-TEST: %s' % ('PASS' if not fails else 'FAIL (%d)' % len(fails)))
    return 0 if not fails else 1


def main():
    ap = argparse.ArgumentParser(description='Remove dead Remotion render copies from the temp folder.')
    ap.add_argument('--list', action='store_true', help='show what would happen; remove nothing')
    ap.add_argument('--quiet', action='store_true', help='print only when something was removed or went wrong')
    ap.add_argument('--idle-minutes', type=float, default=30.0)
    ap.add_argument('--busy-hours', type=float, default=12.0)
    ap.add_argument('--temp', default=None, help='another temp folder (for tests)')
    ap.add_argument('--self-test', action='store_true')
    a = ap.parse_args()
    if a.self_test:
        sys.exit(self_test())
    try:
        temp = a.temp or tempfile.gettempdir()
        lock = os.path.join(ROOT, 'out', '.render_lock')
        rows, freed = clean(temp, lock, a.idle_minutes, a.busy_hours, do_remove=not a.list)
        removed = [r for r in rows if r['verdict'] == 'removed']
        trouble = [r for r in rows if 'could not' in r['why']]
        if a.list or not a.quiet:
            if not rows:
                print('RENDER COPIES: none in %s' % temp)
            for r in rows:
                print('  %-8s %s  %s  (%s)' % (r['verdict'], r['name'], gb(r['bytes']) if r['bytes'] else '', r['why']))
        if removed:
            print('RENDER COPIES: removed %d dead cop%s, freed %s' % (len(removed), 'y' if len(removed) == 1 else 'ies', gb(freed)))
        elif a.list:
            dead = [r for r in rows if r['verdict'] == 'dead']
            print('RENDER COPIES: %d dead (%s), %d kept; nothing removed (--list)'
                  % (len(dead), gb(sum(r['bytes'] for r in dead)), len(rows) - len(dead)))
        elif not a.quiet and rows:
            print('RENDER COPIES: nothing to remove')
        if a.quiet and trouble:
            for r in trouble:
                print('RENDER COPIES: %s %s' % (r['name'], r['why']))
    except Exception as e:  # never fail a render
        print('RENDER COPIES: the cleanup was skipped (%s: %s)' % (type(e).__name__, e))
    sys.exit(0)


if __name__ == '__main__':
    main()
