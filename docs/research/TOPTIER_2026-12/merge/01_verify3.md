**INSTALL WITH THESE CHANGES** (area 01, phone screen, round 3; independent check, 2026-12-24)

(F1, F2 and F3 were repaired later the same night: see APPLIED at the end.)

Put the four-line repair F1 into `tools/phone/upload.py` first. Until then, do not install merge item A1. Use `merge/01_APPROVED3.fix.txt`,
not `round3.fix.txt`. I changed nothing except this file and the approved file. No render, no probe, no commit.

## 1. Re-run table

| Proof | Result |
|---|---|
| `phone_view.py --self-test` | same: 69 of 69 |
| `qa_phone.py --self-test` | same: 64 of 64 (423 s here, 265 s in the report; the PC was busy) |
| `qa_phone_code.py --self-test` | same: 24 of 24 |
| `qa_ui_zone.py --self-test` · `qa_text_size.py --self-test` | same: 9 of 9 · 12 of 12 |
| `check_phone_fixes.py --self-test` · `--check` | same: 34 checks, 0 failed · 12 to apply, 24 in place, 0 do not fit |
| `--upload-pages goliath furnace nicholas` · `--upload-check` on each | same: three PASS · three PASS |
| Nicholas v5, whole phone check | same: FAIL, 10 to fix, 10 to look at |
| Goliath hook 8, whole phone check | same verdict: PASS, 0 to fix. I got 19 to look at, not 11: the report's run was a quick one (one look a second), mine looked three times a second |
| The code check names six of Nicholas's ten failed rows | same: the same six texts. The other four are NIGHT 1, 2, 3 and the caption "TO" |
| The code check on baptism | same: PASS, 10 placed, 0 not read |
| Code boxes against the browser's boxes | same: 27, 31 and 28 px at most |
| Sizes read off the picture ("95 % within 5 %, all within 10 %") | close. My own sample, 58 lines of four videos: 95 % within 5 %, 97 % within 7 %, 98 % within 10 %. The worst is about 10 % off |
| "Colours moved 0.69 of 255 at most" (Nicholas) | could not run: it needs the file written again. My own test file moved 0.75 |
| `npx tsc --noEmit` | 0 errors in the whole project |

The changed check on more finished videos: furnace v4 FAIL 2, Daniel80 FAIL 5, Cana FAIL 3. I read each failed row: words under the
search icon or the buttons, all of the known kind. No flood of false FAILs. The warnings are many (11 to 19 a video).

## 2. The claims about the upload files

| Claim | Check |
|---|---|
| The Nicholas and furnace pages named wrongly labelled files | TRUE. `nicholas_v5_final.mp4` and `furnace_v1_final.mp4` are `yuvj420p, pc, bt470bg, unknown, unknown` |
| New upload files were made | TRUE. Nicholas, furnace v4 (and Goliath hook 8) are `yuv420p, tv, bt709, bt709, bt709`, same frames, same length. All three are newer than their finals, so they are right TODAY |
| Version 4 is the newest furnace | TRUE |
| The baptism page names a file the tool will not write | TRUE. Page: `baptism_v1_upload.mp4`. Tool: `baptism_v1_final_upload.mp4` |
| Cana and Daniel80 pages name wrongly labelled files | TRUE, both |

## 3. Faults, worst first

**F1. An OLD upload file is called "the same video". This can send the wrong picture to YouTube.** `tools/phone/upload.py`, `compare()`,
lines 43 to 53. It compares length, sound and six frames, and a frame must differ by more than 6 levels. Our normal re-cut keeps the
length and the sound and changes a hand or a sill. Measured on real files:
- `nicholas_v4_final` against the Nicholas v5 upload file: "ready". `furnace_v3_final` against the furnace v4 one: "ready".
  Nicholas v2 against v3, and v4 against v5: "the same". The frames differ by 1.0 to 1.6 levels.
- A test film with a white box over half the picture for one second: "ready".

Before this round `--upload` always wrote the file again. Now it writes NOTHING when `compare()` says "the same". So this is new, and
the row in the phone check then says "its upload file is ready and is the same video". The self-test cannot see it, because its
planted cases are a new sound and a mirrored picture.

The repair (tested in a scratch copy: 69 of 69 still pass, and the re-rendered final is then called stale). In `compare()`, replace the last line:
```
    # a re-cut that changed a hand or one second keeps the length and the sound, and six frames do not see it (Nicholas v4 and v5)
    if os.path.getmtime(up) < os.path.getmtime(final) - 1: return 'it is older than the final, so it may hold an older picture'
    return ''
```
Add a planted case: the same sound and length, one changed second between two looked-at frames, the final written later.
The limit of the repair: a final that is COPIED later is called stale once too often. That is the safe side.

**F2. `--upload-pages` passes a page that names a missing file.** `tools/phone/upload.py` line 86. It is a WARN and the command ends without
an error (baptism: "0 of 1", exit 0). It also never compares the named file with its final. Tested in scratch, in place of line 86:
```
        stem = re.sub(r'_upload$', '', os.path.splitext(full)[0]); src = next((q for q in (stem + '.mp4', stem + '_final.mp4') if q != full and os.path.exists(q)), None)
        if not os.path.exists(full):
            if src: out.append((v, 'FAIL', f'the page names {f}, which does not exist, but its final does: python tools/phone_view.py {os.path.relpath(src, root)} --upload --out {f}'))
            else: out.append((v, 'WARN', f'the page names {f}, and that file is not on this machine'))
            continue
        old = compare(src, full) if src else ''
        if old: out.append((v, 'FAIL', f'the page names {f}, and it was not made from the final beside it: {old}. Make it again: python tools/phone_view.py {os.path.relpath(src, root)} --upload')); continue
```

**F3. The code check is silent about some words.** `tools/qa_phone_code.py`, the loop from line 191 on. The report says a place it cannot
work out is counted NOT READ, never as a pass. That is true for labels, key words and headlines. But a `<VerseCard>` or a `<Ledger>` at
y 90 (under the clock) gives no row, no "placed" and no "not read". The same for a label imported under another name, and for one
unreadable line of a headline when another line can be read. So a PASS with "0 not read" does not mean that every word was looked at.
Least repair: count every other kit tag as NOT READ. My wording of R09 says it plainly.

**F4. It reads every file in the folder, also compositions nobody uses.** The furnace headline is reported twice (`FurnaceVideo.tsx` lines 37
and 50, two compositions). With A1 a finished video that is gated again FAILS "phone code": Nicholas 6, furnace 2, Cana 3, Daniel80 5.
They fail the phone row already, so nothing new is blocked.

**F5. Small.** Tonight a final run would print a colour-label warning about a file that A1 makes seconds later (order, see A1).

No check that can never fail, apart from F1 to F3. No default changed for the picture of an old video: these tools only read videos.
The one default that changed is `--upload` (F1).

## 4. Breaches

None found. In my first look, before 22:53, `git status` showed nothing changed under `.claude/`, `CLAUDE.md`, `src/characters`, `src/engine`,
any finished `src/<video>/`, `qa_all.py`, `checklist.py` or `RULES_CURRENT.md`. The changes there now date from 22:53 on and carry the
texts of areas 03 and 05: another session is installing those. No commit by the helpers. The files changed match the report's list.
Changed but in neither list: `src/Root.tsx` (two baptism compositions, the building session), `package-lock.json` and
`assets/LICENSES_polyhaven.txt` (both from 21 December), `docs/*/thumb_lab.md` (area 02).

## 5. The staged blocks

| Block | Verdict | Why |
|---|---|---|
| R01 code check before a render | SAFE | |
| R02 upload file | REWORD | it promises that "stale" is always found (F1). New text: move the old file away after every new final |
| R03 caption setting | SAFE | `fitWidth` is in `Captions.tsx` and `WordsKit.tsx`, off by default. Agrees with the 760 px rule |
| R04 upload commands | REWORD | same reason; and a WARN about a missing file is not a pass (F2) |
| R05 number of self-checks | REWORD | the number changes with F1; dated now |
| R06 times of a range | SAFE | |
| R07 sizes off the picture | REWORD | "within 7 %" does not agree with the report or with my measurement |
| R08 the FILE row | SAFE | |
| R09 the code check | REWORD | says what it does not look at (F3) |
| R10, R11, R12 phone card | SAFE | |

None teaches a look that is off. None claims an effect on viewers. None goes against a newer rule.

`merge/01_APPROVED3.fix.txt` holds all twelve. In check mode: PASS, 12 to apply, 0 do not fit.
**How to install it.** The folder's checker refuses to APPLY a phone-skill file whose name does not start with `round`. So copy it to
`01_skill_fixes/round3.fix.txt` first (it takes the place of the old one), then `--apply round3.fix.txt`. Do NOT copy the staged folder
`01_skill_text/phone-screen/` over the skill: it still holds the old wording. After installing, copy the two installed files back into
that folder, or `--check` will say that the staged skill does not carry the change.

## 6. Merge items (each old text still stands exactly once, checked after 22:55)

**A1, `tools/qa_all.py`: CHANGE, and only after F1.** The upload block goes BEFORE the phone row, so the phone row sees the new file.
(1) Directly above the line that starts `# PHONE (2026-12-24, skill phone-screen)`:
```
# UPLOAD FILE (2026-12-24): the renderer's colour labels are never the ones YouTube asks for. This makes <final>_upload.mp4, or makes it
# again when the final is newer; it writes nothing when a right one is there. It stands before the phone row, which looks for that file.
if mode == 'final' and not stick and os.path.exists('tools/phone_view.py'):
    checks.append(('upload file', ['python3', 'tools/phone_view.py', v, '--upload'], None))
```
(2) Directly under `    else: skips.append(('phone', 'SKIP', 'tools/qa_phone.py is missing'))`:
```
# PHONE CODE (2026-12-24): the same cover shapes read from the video's CODE (headline place, caption width, kit labels, words the probe
# cannot report). Under a second, no render. A place the code works out while it runs is NOT READ, never a pass.
if christian and os.path.isdir(f'src/{name}') and os.path.exists('tools/qa_phone_code.py'):
    checks.append(('phone code', ['python3', 'tools/qa_phone_code.py', f'src/{name}'], None))
```
(3) Line 17 says "It never edits anything". Make it: `It edits no code and no video; with --final it writes one new file, <final>_upload.mp4`.
Part (2) can go in now. The changed `qa_all.py` was run by nobody, so run it once on a finished video.

**B1, `tools/checklist.py`, before step D1: APPLY** as written:
```
    ('build', 'D0P', 'The phone check of the CODE, before any render', 'phone-screen', 'python tools/qa_phone_code.py src/{v}', ['look'], True,
     'it must print RESULT  PHONE CODE CHECK: PASS; read the NOT READ count too: the draft has to show those places; run it again after every change of words on screen'),
```
**B2, `tools/checklist.py`, step F2U: APPLY after F1 and F2** (before them it can print a false PASS). In place of `'python tools/phone_view.py <final.mp4> --upload',`:
```
'python tools/phone_view.py <final.mp4> --upload; python tools/phone_view.py <final.mp4> --upload-check; python tools/phone_view.py --upload-pages {v}',
```
Then `python tools/checklist.py --write-md`.

**C1, `docs/RULES_CURRENT.md`: APPLY.** In place of `` `maxChars={8}` on `LampCaptions`. ``:
```
`maxChars={9} fitWidth={760}` on `LampCaptions` (neither is the default; `python tools/qa_phone_code.py src/<video>` warns when they are missing).
```
**C2, `docs/RULES_CURRENT.md`: CHANGE** the first row; the other two as written. In place of the row "The file that is uploaded":
```
| The file that is uploaded | the master itself | **the `_upload.mp4`** from `python tools/phone_view.py <final> --upload`. After every new final the old one is moved away and it is made again. It is the file `docs/<video>/youtube.md` names (`--upload-pages <video>`) |
| When the phone check runs first | on the finished draft | **before any render, on the code**: `python tools/qa_phone_code.py src/<video>`; then on the draft as before |
| Words on screen | any component | **the words kit** (`LampCaptions`, `Label`, `KeyWord`, `VerseCard`) and `HookHeadline`: other words do not report to the probe, so the phone check has to read them off the picture |
```

## 7. STILL WEAK

1. F1 and F2 are not repaired. I may not edit the tools.
2. Nicholas v5 is about to be uploaded with 10 failed phone rows. The first line of its opening question sits partly under the search icon for 2.5 s. The owner should know that before he uploads.
3. The pages of baptism, Cana and Daniel80 name the wrong file.
4. Six frames and a file date are not proof of the same picture. A fingerprint of the final, written into the upload file, would be.
5. The code check does not look at verse cards or diagrams (F3).
6. The cover shapes still rest on two published measurements. The owner's own screenshot is still missing.

## APPLIED (later the same night, at the coordinator's request)

F1, F2 and F3 are repaired, and "STILL WEAK" 1, 4 and 5 above are out of date. No render, no probe, no commit, nothing under `.claude/`.

**1. The upload check (F1).** The repair is stronger than the one proposed above. A file date is no proof: an upload file made today from Nicholas v4
would be newer than v5. So EVERY frame is now compared, shrunk to one value for each 8 x 8 pixels (about 8 s a video). Measured on our files: the re-encode
moves no square by more than 14 levels, an older cut moves one by 160 or more. The limit is 30. Nicholas v4 against v5 is refused (from 4.7 s), furnace
v3 against v4 too. Today's three upload files are ready. There is no `nicholas_v4_final_upload.mp4` on this PC, so the test uses the v4 final itself, in both directions.
Limit: a change too faint to move an 8 x 8 square by 30 levels is not seen.
**2. `--upload-pages` (F2).** A page that names a missing file FAILS. So does a file that was not made from the final beside it.
All pages now: PASS goliath, furnace, nicholas; FAIL baptism (file missing), cana, daniel80; WARN 12 older pages that name no file.
**3. The code check (F3).** Verse cards and diagrams are named in a NOT CHECKED line with the reason, and counted in the RESULT line. They are not measured:
their height depends on how the verse breaks into lines. A kit label under another name is read. A headline with one unreadable line is NOT READ as a whole.
**4. Merge items.** `qa_all.py`: the upload row before the phone row, the phone code row, the LOOK lines of area 04, the docstring. `checklist.py`: D0P, F2U, E2P, then
`--write-md` (59 steps). `RULES_CURRENT.md`: C1, C2 (three rows), the hanging hand.
Runs of the changed `qa_all.py`:
- `out/segA.mp4 --quick`: motion PASS, frames PASS, `QA RESULT: PASS`. That clip belongs to no video, so the new rows do not appear there.
- A 4 s cut of Nicholas in my scratch folder, `--quick`: runs through, row `phone code FAIL` with the six known texts.
- The same cut under another name, `--final`: runs through, `upload file PASS` stands before `phone WARN`.
- Not run: `--comp` (it would start a probe), so the LOOK lines were not seen in the to-look list.
**5. The staged phone skill** is a copy of the installed one. The checker prints 0 to apply, 36 in place, IN STEP.
**6. The Cana and Daniel80 pages** say in one line that the upload copy must be made first. No upload file exists for them, so `--upload-pages` still fails them. That is right.
**7. Numbers.** `phone_view.py --self-test` 79 of 79 (five of them need the real files) · `qa_phone_code.py` 28 of 28 · `qa_phone.py` 64 of 64 · `qa_ui_zone.py` 9 of 9 ·
`qa_text_size.py` 12 of 12 · `check_phone_fixes.py` 34, 0 failed · `qa_rig.mjs` 80 of 80 · `checklist.py nicholas`: 37 done, 9 missing, 10 to look at.

**Left for the coordinator:** `merge/01_APPROVED3b.fix.txt`, seven small wording changes in the phone skill (check mode: PASS, 7 to apply). The installed text still
says to move the old upload file away by hand. That is careful, but no longer needed.
`docs/baptism/youtube.md` still names a missing file: the building session makes it with `--upload --out out/baptism/baptism_v1_upload.mp4`, or changes the page.

### Files I changed or created tonight (areas 01 and 04)
```
tools/phone/upload.py
tools/phone_view.py
tools/qa_phone_code.py
tools/qa_all.py
tools/checklist.py
docs/BUILD_CHECKLIST.md
docs/RULES_CURRENT.md
docs/cana/youtube.md
docs/daniel80/youtube.md
docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/SKILL.md
docs/research/TOPTIER_2026-12/merge/01_verify3.md
docs/research/TOPTIER_2026-12/merge/01_APPROVED3.fix.txt
docs/research/TOPTIER_2026-12/merge/01_APPROVED3b.fix.txt
docs/research/TOPTIER_2026-12/merge/04_verify3.md
docs/research/TOPTIER_2026-12/merge/04_APPROVED3.fix.txt
```
### Files the area 01 helper changed or created
```
tools/phone/upload.py
tools/qa_phone_code.py
tools/phone/checks.py
tools/phone_view.py
tools/qa_phone.py
docs/nicholas/youtube.md
docs/furnace/youtube.md
docs/research/TOPTIER_2026-12/01_ROUND3.md
docs/research/TOPTIER_2026-12/01_skill_fixes/round3.fix.txt
docs/research/TOPTIER_2026-12/01_skill_fixes/check_phone_fixes.py
docs/research/TOPTIER_2026-12/01_skill_fixes/00_README.md
docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/SKILL.md
docs/research/TOPTIER_2026-12/01_skill_text/phone-screen/PHONE_CARD.md
```
Not in git (`out/` is ignored): `out/nicholas/nicholas_v5_final_upload.mp4`, `out/furnace/furnace_v4_final_upload.mp4`.
