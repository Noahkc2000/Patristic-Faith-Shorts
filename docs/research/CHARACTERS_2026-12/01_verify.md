**VERDICT: INSTALL WITH THESE CHANGES.** The code changes are already made. Use `01_skill_fixes/look.APPROVED.fix.txt`, not `look.fix.txt`. Two things are left for the coordinator (section 6).

Independent review of look stage 1, 25 December 2026.

---

## 1. The promise: finished videos do not change

It holds. I read every changed line of the five rig files and ran the golden check twice: once on the work as I got it, once after my repairs. Both PASS with 0 changed.

What I looked for, and did not find:

- **A changed default or number.** The beard shape was rewritten with a table. With no `beardCut` its values are the old ones (0.82, 0.62, -24, 10, 8).
- **A new element with no option set.** The shade, the shoulder mask, the new hairlines and the new folds all sit behind an option. Without it the same shapes are drawn in the same order.
- **A `??` that is not the old value.** `browY ?? 0` adds nothing. Without `faceLook` the rig uses the very `look` object the scene passed.
- **A new length on a golden sheet.** `LampstandSwitchTest` prints how long `LAMPSTAND_APPROVED` is. That list did not grow. No code reads the length of `LAMPSTAND_PENDING`.
- **A leak into holy figures.** Christ gets no halo, no ring, no grin, no teeth. His hair, beard and colours are the same.
- **A change of skin colour.** I measured the main skin tone on ten people with and without the word. All ten are the same to the last digit (Christ: 232, 188, 144 on both sides). Only the blush is lighter.

## 2. Faults found

### Fault 1. A crowd stayed in the old look beside grown main people. REPAIRED.

- **What was wrong.** The crowd kit (`src/engine/world/Crowd3D.tsx`) opens a plain `<LampstandStyle>` round every person. That wiped the word out. A new video with `people="2027"` and a street would show grown main people among old big-headed ones, with lashes on the women.
- **Proof.** Read in the code: the old `LampstandStyle` built its style from its own props only, and nothing was passed down.
- **Repair.** `src/engine/Lampstand.tsx`: the word is now handed down to every `<LampstandStyle>` inside. Where no video says the word, nothing is handed down.
- **After.** `out/characters/stage1/review/street_with_the_word.png` beside `street_without.png`.

### Fault 2. A hole in the outline of a praying arm. REPAIRED.

- **What was wrong.** "Joined shoulders" fades the ink line between shoulder and chest. When a hand is raised in front of the chest, the arm is drawn on top of the beard. The line then faded against the beard, not against cloth. A blue sleeve on a white beard had a gap. Seen on "kneeling in prayer" and "holding someone close", also on Christ's sheet.
- **Repair.** `src/characters/Person.tsx`: an arm that lies over a beard keeps its line. It uses the same test the rig uses to put the arm on top.
- **Proof.** `out/characters/stage1/review/hole_before.png` and `hole_after.png`.

### Fault 3. "Crowd men get their own hairlines by themselves" is not true. WORDS REPAIRED, CODE LEFT.

- They get them only when drawn with `castRig2027`. The crowd kit still calls `castRig`, so street men keep one fringe. You can see it in `street_with_the_word.png`.
- I corrected the sentence in four files. I did not change `Crowd3D.tsx`: it is not a stage 1 file. The change needed is in section 6.

### Fault 4. One lesson block pointed at the wrong file. REPAIRED in the approved text.

- `CLAUDE.md` says video lessons go in `.claude/skills/apostolic-shorts/LESSONS.md`. The block named `references/LESSONS.md`, an older and smaller file.

### Fault 5. Claims that were too wide. WORDS REPAIRED.

- **"No outlined ball at the shoulder."** It is still there from behind, on a bare arm (the soldier), on armour, on vestments, and beside a mantle of another colour.
- **"Never mirror twins."** From behind, both arms still hang alike.
- **"The body about 8 % longer."** It measures 8.9 %, so I wrote 9. The head is 12.8 % shorter, so "about 13 %" is right.
- **`RULES_CURRENT.md`** had two older lines that still said the grown body, children and women's hair are off. They now point to the new section.

## 3. What I looked at, full size

Christ, a veiled woman, a woman of 63, a soldier with bare legs, a boy, a girl, an old saint, St Basil, a Pharisee, a traveller with his head turned, a man pointing, a man with a raised arm, a man from behind, and eight crowd men through `castRig2027`. Also 36 story poses (kneeling, bowing, praying, embracing), 9 poses on Christ, and two crowd scenes (a street and a shore).

- No limb is detached or doubled. No line crosses a bare wrist. No beard floats. No shoe differs on one person in these pictures.
- Thumbs of hanging hands point toward the body.
- The red lines on the blue mantle are gone.
- The receding hairline does not make a man look bald.

## 4. Do the lists tell the truth?

Yes, after the word repairs. I checked each look in the bundle against the tables.

| Look | Code | Tables |
|---|---|---|
| T07 grown body | ON | ON |
| T07 adult and tall bodies, `adultFace` | OFF | OFF |
| P1 eyes, P4 arm | ON | ON |
| P2 rest | ON, calm form | ON, calm form |
| P3 shoe | ON where legs show | the same |
| T08 full cast | ON through `castRig2027`, no lashes | the same |
| T11 age lines | ON from 58 through `castRig2027` | the same |
| T11 teeth | OFF | OFF |
| T06 held stance | asked for per shot | the same |
| T05, T12, T13, T21 | OFF | OFF |
| Grown face, contact shade, joined shoulders | ON | ON |
| Hairlines and beard outlines | on the look, or from `castRig2027` | the same |

- `LAMPSTAND_PENDING` and `LAMPSTAND_APPROVED` match the code.
- Checklist step D1L matches the code. `python tools/checklist.py --write-md` gives the same page, byte for byte. The checklist has no self-test of its own.

## 5. The printed results

On the work as I got it:

```
GL=angle node tools/qa_golden.mjs
RESULT: PASS — 85 identical (3 within rounding noise), 0 changed, 2 skipped, 8.0 min
```

After my repairs:

```
GL=angle node tools/qa_golden.mjs
RESULT: PASS — 85 identical (3 within rounding noise), 0 changed, 2 skipped, 7.9 min

npx tsc --noEmit                      tsc exit 0 (no output)
node tools/qa_rig.mjs --self-test     SELF-TEST: PASS, 80 of 80 cases
npx tsx tools/qa_cast.ts              ALL PASS: 110 passed, 0 failed
python tools/checklist.py nicholas    37 done, 10 missing, 10 to look at by eye.   (D1L MISSING, as expected)
python tools/checklist.py baptism     36 done, 12 missing, 10 to look at by eye.   (D1L MISSING, as expected)
```

The 2 skipped pictures are `FigVideo-00722` and `FigVideo-01283`. Their background pictures are missing on this PC (`courtwide.png`, `desk2.png`), so the golden check says nothing about those two frames.

The skill text: all five blocks are read, and all five files exist. `python tools/apply_skill_fixes.py --check` still says FAIL for all five, "not a file this fix set may touch". That is the tool's guard. I did not widen it.

## 6. Left for the coordinator

1. **Install the skill text.** Add the five files to `ALLOWED` in `tools/apply_skill_fixes.py`, or paste the blocks by hand.
2. **Old lines that now contradict the decision.** I may not edit these: `CLAUDE.md` section F ("Built but OFF until the owner says yes"), and `.claude/skills/animation-physics/references/PEOPLE_CARD.md` section 5. Both still say the grown body, women's hair, `gaze`, `rest`, `shoes` and `limbs` are off.

Wanted, but not blocking: in `Crowd3D.tsx`, draw crowd men with `castRig2027` when the style says `faceLook: 'grown'`. Keep the planned `heightK`, because the crowd's walks are planned with it.

## 7. Matters of taste, not changed

- Very close, the faded shoulder line looks soft beside our hard ink lines.
- The shade over deep-set eyes still reads as a second eyebrow on some men. It is in today's look too.
- A bare formed arm has a hair-thin pale seam in its shade at the elbow (the soldier).
- A kneeling robe shows a thin light gap at the lap. It is in today's look too.

## 8. What I could not check

- Movement. I looked at stills only, no clip.
- A person in a short tunic who kneels. `src/engine/BodyActions.tsx` (line 257) draws the soles of kneeling feet as two ovals and does not read the shoe look, so look at the feet the first time a new video does this.
- People who lie down.
- Turned bodies (`yaw`), which stay off.
- Whether viewers stay longer. Nothing here proves that.
- The two blind checks. I did not repeat them.

## Every file I changed

```
src/engine/Lampstand.tsx
src/characters/Person.tsx
docs/RULES_CURRENT.md
docs/decisions/PENDING_SWITCHES.md
docs/research/CHARACTERS_2026-12/01_LOOK_REPORT.md
docs/research/CHARACTERS_2026-12/01_LOOK_DIAGNOSIS.md
docs/research/CHARACTERS_2026-12/01_skill_fixes/look.APPROVED.fix.txt
docs/research/CHARACTERS_2026-12/01_verify.md
```

The last two are new. My pictures and both golden logs are in `out/characters/stage1/review/` (not part of the code). My test files are deleted. Nothing is committed.
