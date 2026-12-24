"""The evidence file of a thumbnail check, docs/<video>/thumb_check.json, and whether it still belongs to the picture.

A check is only worth something for the exact file it looked at. The evidence holds that file's sha1; anyone who relies
on the check (the upload pack's check, the build checklist) asks state() first:
  FRESH    the picture on disk is the one that was checked
  STALE    the picture changed after the check: run --check again
  NOFILE   the picture the evidence names is gone
  MISSING  no check was ever written for this video"""
import hashlib, json, os


def sha1(path):
    with open(path, 'rb') as f: return hashlib.sha1(f.read()).hexdigest()


def state(root, name):
    """-> {'state', 'evidence' (path), 'file', 'verdict', 'fails', 'warns', 'words', 'time', 'why'}"""
    ev = os.path.join(root, 'docs', name or '', 'thumb_check.json')
    out = {'state': 'MISSING', 'evidence': ev, 'file': None, 'verdict': None, 'fails': None, 'warns': None, 'words': None, 'time': None,
           'why': f'no thumbnail check was written for {name} (python tools/thumb_lab.py --check <png> --name {name})'}
    if not name or not os.path.exists(ev): return out
    try:
        with open(ev, encoding='utf-8') as f: d = json.load(f)
    except Exception as e:
        out.update({'state': 'MISSING', 'why': f'the evidence file cannot be read ({e})'}); return out
    out.update({k: d.get(k) for k in ('file', 'verdict', 'fails', 'warns', 'words', 'time')})
    fp = d.get('file') or ''; ap = fp if os.path.isabs(fp) else os.path.join(root, fp)
    if not fp or not os.path.exists(ap):
        out.update({'state': 'NOFILE', 'why': f"the picture that was checked ({fp or 'not named'}) is not there any more"}); return out
    if sha1(ap) != d.get('sha1'):
        out.update({'state': 'STALE', 'why': f"{fp} changed after it was checked on {d.get('time')}: run --check again"}); return out
    out.update({'state': 'FRESH', 'why': f"{fp} is the picture that was checked on {d.get('time')}: {d.get('verdict')} ({d.get('fails')} FAIL, {d.get('warns')} WARN)"})
    return out
