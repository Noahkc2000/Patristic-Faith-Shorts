# 02 VERIFY 2: the thumbnail lab's SECOND PASS, checked by another session

2026-12-24. Every command was run by the checker with `PYTHONUTF8=1`. Trial runs used `--no-write`, or `--out <scratch> --no-md`.
No render, no bundle, no commit. Nothing in the project was changed except this file.

**Verdict: the tool is good. The skill text can be installed with five small edits (the script below makes them).**
Of 14 rows: 11 HOLD, 3 HOLD ONLY IN PART (4, 7, 8), 0 are false.
Three things to hold: the two paste blocks for `checklist.py` and `qa_all.py` as written, and the session's Goliath pick.

## CLAIMS

| # | Claim | Checked how | Result |
|---|---|---|---|
| 1 | Self-test 327 of 327 | `--self-test` | HOLDS. PASS (327 of 327), 81 s, "nothing was written into the project" |
| 2 | The self-test itself is tested (80 breaks) | `python tools/thumb/breaks.py` | HOLDS. 80 tried, 79 caught, 1 missed as expected, 0 stale, exit 0 (8 min beside other runs) |
| 3 | One planner sets head size and word place; mock, brief and check read it | `mock.py` and `thumb_lab.py` import `layout.py` (`--check` uses `layout.judge`); three `--layout` runs | HOLDS. 50 %, 37 % and 41 % as stated, same `<ThumbText>` numbers as the brief. Small miss: a thin spike is measured about 14 px too low. On the two giant mocks the gap to the words is 11 to 13 px, not the planned 26 (measured in the pixels) |
| 4 | The tool invents no words; words that give the ending are refused | more than 20 word ideas on three videos | **IN PART.** Its own words are clean: PLAN, SCREEN or none. WALKED OUT ALIVE, ONLY THE ROPES?, ROPES BURNED, HIS FOREHEAD are refused, exit 1, also in `--check`. **But JUST THE ROPE passes** (a bug: `ropes` is cut to `rop`, `rope` stays `rope`). BETWEEN HIS EYES and HIT HIS HEAD pass too: the rule matches words, not meaning. GOLIATH FELL, DAVID WINS, GIANT DEAD, THEY SURVIVED pass with a remark only |
| 5 | The video's three watch runs give the shown sheets | the three commands on the pages, into a scratch folder | HOLDS. Same moments and scores; all three `contact.jpg` are identical byte for byte |
| 6 | Fewer: Nicholas 4, furnace 5, Goliath 3; an event ranks above a calm face | the sheets | HOLDS |
| 7 | They are more different | by eye, full size | **IN PART.** Furnace: five really different pictures. Goliath 1 and 3 are near twins (the same giant, spear, front view, stone on the right). Nicholas 1 and 3 are one idea twice (finger at the lips, TELL NO ONE), with two people |
| 8 | "A word the title lacks" is checked | `--try-words` | **IN PART.** DID IT BURN? passes although the title says "Burned": the tool does not join burn and burned there. WHAT BURNED? is refused for the same reason DID IT BURN? should be |
| 9 | A three-bar cross fails | all seven older thumbnails; ten crosses I drew on the Nicholas thumbnail | HOLDS. All seven: exit 1, with place, size and the rule in plain words. Mine: 8 of 8 upright ones found (80 to 300 px, gold, wood, white, black, with and without ink); both leaning ones (3 and 8 degrees) missed, as the hand-over says. No false find on Nicholas, the proof or prayer |
| 10 | A named thing under the title fails; a hand under it and words on a hat warn | `--keep "the fist:560,1330,70,40"` on the finished thumbnail; `--plant` | HOLDS. FAIL K6k "under the title"; WARN K6h; WARN K5 |
| 11 | Nine planted faults: seven fail, two warn | `--plant` for each, then `--check` | HOLDS. Seven exit 1, each with its own row; two exit 0 with the right WARN |
| 12 | A saved check says when it is out of date | one byte added to a copy; the copy taken away | HOLDS. FRESH, STALE, NOFILE, MISSING, each right. `--fresh nicholas`: FRESH, exit 0 |
| 13 | `qa_package.py` has its thumbnail row back | run on three packs | HOLDS. Nicholas: no K2 row. Furnace and Goliath: WARN K2 "never checked" |
| 14 | The finished Nicholas thumbnail passes; the proof passes | `--check`; both opened at full size | HOLDS. Finished: 0 FAIL, 6 WARN. Proof (`out/thumb/nicholas/proof/nicholas_proof2.png`): 0 FAIL, 1 WARN; head 39 %, 28 px between words and hat. By eye it is clean: hat whole, finger clear, gift whole. It is smaller and less strong than the finished one: keep the finished one |

NOT VERIFIED: that the proof was drawn with nothing tuned by hand (no render allowed); the tile measurements on YouTube's site; the phone app.

## PICKS

By eye, from the full-size mocks. "Covered" = does the picture still intrigue with the words covered?

| Video | No. | Head whole | Words clear of head and hat | Covered |
|---|---|---|---|---|
| Nicholas | 1 Santa, finger at lips | yes | yes, close | yes |
| | 2 the father, a bag in the window | yes | no words | a little: the bag hangs upside down in the dark, and a stranger cannot name it |
| | 3 Nicholas, finger at lips | yes | yes | yes, but the man is unknown without the title |
| | 4 HE GOT CAUGHT. | yes; the second head is cut by the edge | yes | no: he stands there, and nothing shows a catch |
| Furnace | 1 a hand at his hair | yes | yes | a little: no fire, no furnace; it could be a beach |
| | 2 WHO IS FOURTH? | main yes; the king is cut in half | no: the F lies on the king's hair and crown | no: the fourth is not in the picture |
| | 3 the king | yes | no words | no: a calm man with a crown |
| | 4 the bound man | yes; the soldier's face is half hidden | no words | yes, but three heads, busy |
| | 5 the man in the fire | yes | no words | **yes: a calm face inside flames, read in one second** |
| Goliath | 1 the giant, the stone at his cheek | yes (the mock smears the helmet) | yes, 13 px | yes |
| | 2 David with the sling | yes | yes, but a tree grows out of his head | a little: the sling is cut off |
| | 3 125 LB. MISSED. | yes | 11 px | a little: the stone is far off, and the small round mouth is near a shock face |

- **Nicholas: number 1.** The finished thumbnail already shows this moment. Nothing to do.
- **Furnace: number 5, not number 1. I disagree with the session.** The story is a calm man in a fire, and only number 5 shows it. The
  tool ranks it last because "nothing happens"; the fire is what happens. Draw it with no words, his mouth level (now a slight smile).
  Second choice: number 1, but not with DID IT BURN?, which repeats the title's "Burned". If it is used: HIS HAIR? (passes the rules,
  and the hand at the hair proves it) or no words. Not NOT ONE HAIR: it passes the tool but tells how it ended.
- **Goliath: number 1's picture, but not the words ONE SPOT. I agree in part.** `docs/goliath/youtube.md` lines 51 to 54 say this second upload must NOT be a
  twin of the first one's thumbnail, and that one is the giant, the stone and ONE SPOT (`out/goliath/goliath_thumb_v3.png`). The pack asks for the new
  first frame with "125 LB. MISSED." or no words. I would use no words: the title already asks "How Did One Stone Beat Goliath?".
  If the first upload is ever taken down, ONE SPOT is right.

## INSTALL COMMANDS

Staged against installed (`diff -r`): both files differ, as planned. The two hand-made fixes:
- `--gl=angle`: **still there** (SKILL.md lines 29 and 248, CARD.md line 16).
- The HEAD SIZE line: **gone on purpose.** Its numbers (words y 260 to 270, head 35 to 40 %) are replaced by the planner and a table (bare head 50 %, spiked helmet 39 %, tall
  cap with a hand at the lips 37 %; words from y 278). I ran the planner: the bare-head and cap rows are right. The old line must not be put back.

Against the owner's rules: no staged line contradicts them (3 words at most and one the title lacks; no Orthodox cross; no shock face, arrow or
red circle; calm holy figures; the picture proves the words). One line to know about: "No final picture is drawn until he has picked" is also in the installed
text. It pulls against the owner's note "decide, do it, report the choice". Left as it is; the coordinator decides.

Five edits before installing: (1) the "SECOND PASS" comment goes (after installing it would be untrue); (2) the description is 1206 characters long (installed: 980):
shortened to 878; (3) and (5) the answer rule matches words, not meaning; a second upload must not be a twin; (4) the spike is read 14 px too low.
The script stops if a line is not found. It was run into a scratch folder: result as printed here.

```bash
cd "C:/Users/user/OneDrive/Documents/Desktop/ApostolicFaith3D"
PYTHONUTF8=1 python "C:/Users/user/AppData/Local/Temp/claude/s/798498297446/scratchpad/v2_thumb/install_thumb_skill.py"
# expect: installed 878 characters in the description; 2 x --gl=angle in SKILL.md, 1 in CARD.md
```

If the scratch file is gone, make the edits by hand after `cp docs/research/TOPTIER_2026-12/02_skill_text/SKILL.md .claude/skills/thumbnail-lab/SKILL.md` and
`cp docs/research/TOPTIER_2026-12/02_skill_text/references/CARD.md .claude/skills/thumbnail-lab/references/CARD.md`. The script's whole text:

```python
import re, sys, os
src, dst = 'docs/research/TOPTIER_2026-12/02_skill_text', (sys.argv[1] if len(sys.argv) > 1 else '.claude/skills/thumbnail-lab')
DESC = ('description: Christian channel (and any channel whose Shorts are drawn in code) — THUMBNAILS proposed by our own tool that WATCHES the finished video. '
 'Load it whenever the owner asks for a thumbnail, thumbnail options, "which frame", a cover, the words on a thumbnail, an upload pack, or about thumbnail generators or analysers. '
 '`tools/thumb_lab.py` scores every moment of the final mp4, proposes up to six that differ with the plan\'s own words or none, works out head size and word place together (`--layout`), '
 'CHECKS a finished thumbnail (`--check`, PASS or FAIL) and writes a brief so the final is drawn sharp from scene code, never a blown-up frame. '
 'Also the honest size of the lever (the swipe feed shows no thumbnail) and the review of outside generators (none fits). '
 'Works with apostolic-shorts THUMBNAILS.md (the house look), channel-growth (packaging) and hook lab (the word ideas).')
def once(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:60]); return s.replace(a, b)
s = open(src + '/SKILL.md', encoding='utf-8').read()
s, n = re.subn(r'<!-- SECOND PASS, 2026-12-24.*?-->\n\n', '', s, flags=re.S); assert n == 1
s, n = re.subn(r'(?m)^description: .*$', lambda m: DESC, s, count=1); assert n == 1
s = once(s, '- Plain words a child knows. No Greek, no church word. (by eye)\n',
 '- The answer rule matches WORDS, not meaning: BETWEEN HIS EYES passes when the answer is "his forehead". Ask yourself: do\n  these words tell the ending? (by eye)\n- A second upload of one story: not the words, nor the picture, of the thumbnail already on the channel. Read the pack\'s\n  Thumbnail note. (by eye)\n- Plain words a child knows. No Greek, no church word. (by eye)\n')
s = once(s, "The plan leaves 26 px between the words and the hat.", "The plan leaves 26 px between the words and the hat\n  (a thin spike is read about 14 px too low: on the Goliath mocks the gap was 11 to 13 px, so look).")
c = open(src + '/references/CARD.md', encoding='utf-8').read()
c = once(c, '- Never the answer. Never the outcome (WALKED OUT ALIVE).', '- Never the answer, also not in other words (the tool only matches words). Never the outcome (WALKED OUT ALIVE).')
os.makedirs(dst + '/references', exist_ok=True)
open(dst + '/SKILL.md', 'w', encoding='utf-8', newline='\n').write(s)
open(dst + '/references/CARD.md', 'w', encoding='utf-8', newline='\n').write(c)
print('installed', len(DESC) - 13, 'characters in the description;', s.count('--gl=angle'), 'x --gl=angle in SKILL.md,', c.count('--gl=angle'), 'in CARD.md')
```

## MERGE ITEMS

### 1. `tools/checklist.py`, steps F1 and F1D: REWORD (do not paste S4 item 2 as written)

Both steps are already in place. S4's text would drop three things today's file has: the `'look'` evidence (so F1 would count as done with nobody looking), the
hook lab in F1, and ThumbKit in F1D. Replace the two tuples (now lines 113 to 116) with these. Tried in a copy with the file's own reader:
Nicholas DONE and DONE; furnace DONE and MISSING, which is right. Then run `python tools/checklist.py --write-md`.

```python
    ('package', 'F1', 'Thumbnail: up to six moments from the finished video, the best one chosen by eye', 'thumbnail-lab, apostolic-shorts (THUMBNAILS)', 'python tools/thumb_lab.py <final.mp4> --name {v} --probe out/qa/{c}_probe.json', ['file:docs/{v}/thumb_lab.md', 'look'], True,
     'look at out/thumb/{v}/contact.jpg and grid.png; the rank does not choose; fewer than six is normal; the words come from the plan (hook lab, youtube.md) or there are none, 3 at most; not a twin of a thumbnail already on the channel; write the pick into docs/{v}/youtube.md'),
    ('package', 'F1D', 'Draw the pick from the brief and check it', 'thumbnail-lab, apostolic-shorts (THUMBNAILS), channel-growth', 'src/components/ThumbKit.tsx with the frameExact and ThumbText lines of docs/{v}/thumb_lab.md; one still with --scale=2 --gl=angle; python tools/thumb_lab.py --check docs/{v}/{v}_thumbnail.png --name {v}; python tools/thumb_lab.py --fresh {v}',
     ['any:src/{v}/*Thumb*.tsx', 'any:docs/{v}/{v}_thumbnail*.png', 'grep:docs/{v}/thumb_check.json::"verdict": "PASS"', 'look'], True, 'check again after every redraw (--fresh must exit 0); never a blown-up frame; no Orthodox cross (the check fails an upright one, it misses a leaning or shaded one: look); arms and props at full size; a PASS is not the end'),
```

### 2. `tools/qa_all.py`: ALREADY IN PLACE, add nothing

The row "thumbnail" stands at lines 152 to 158, with a SKIP when there is no picture, and `NOTE_ONLY` makes a miss a WARN. S4's first correction is
wrong here: `'python3'` stays, because the file swaps it for `sys.executable`. Its second one (6 WARN, not 5) needs no change.

### 3. `docs/RULES_CURRENT.md`: REWORD the row that is there (S4's row would be a second one)

Old: the whole row that starts `| Thumbnails | an idea picked by hand, then shrunk to 180 px to check it |`. It still says six moments, words from y 260 to 270 and
head 35 to 40 %: no longer true. New:

```
| Thumbnails | an idea picked by hand, then shrunk to 180 px to check it | **Skill thumbnail-lab.** `python tools/thumb_lab.py <final.mp4> --name <video>` watches the finished video and offers up to six moments that differ, with the plan's own words or none. The pick is made by eye and drawn from scene code by copying the brief's `frameExact` and `ThumbText` lines. `--check` must print PASS, then the still is looked at. Head size and word place are ONE sum (`--layout`), never set by hand: with words from y 278 a bare head is 50 % wide, a helmet with a spike 39 %, a tall cap with a hand at the lips 37 % |
```

Old: `- The older thumbnails that fail the new title-cover row (the manger ones) are not remade unless he asks.` New:

```
- Seven older thumbnails (three of the manger, four of the one-letter video) fail the check: the title covers the face, and they carry a three-bar cross. They are not remade unless he asks.
```

### 4. `.claude/skills/apostolic-shorts/references/THUMBNAILS.md`, section 5: two lines already there are now WRONG

S4 item 8.1 says "do not add those". They were added. Old:

```
- To section 2: lead word about 140 px when it fits. Start the words at y 260 to 270, with a head about 35 to 40 % of the width; a
  bigger head then lies under the search tile's title.
```

New:

```
- To section 2: head size and word place come from `python tools/thumb_lab.py --layout "WORDS" --up <n>` or from the brief, never by hand
  (words from y 278, lead font 156 or more; a bare head 50 % wide, a tall hat 37 to 39 %).
```

In the same section, old: `  Six rough candidates with words, on` New: `  Up to six rough candidates, with the plan's words or none, on`

### 5. `tools/thumb/story.py`: the bug behind JUST THE ROPE and DID IT BURN? (add; tested)

Tried in memory: the self-test still prints PASS (327 of 327), JUST THE ROPE is refused, DID IT BURN? is refused against this title. Effect: the furnace's number 1 loses its words the
next time the tool runs. That is right. Old:

```python
    w = norm(w)
    for suf in ("'s", 'es', 's'):
        if len(w) > 4 and w.endswith(suf): return w[:-len(suf)]
    return w
```

New:

```python
    w = norm(w)
    if len(w) > 4 and w.endswith("'s"): return w[:-2]
    if len(w) > 4 and re.search(r'(ss|x|z|ch|sh)es$', w): return w[:-2]
    if len(w) > 4 and w.endswith('s') and not w.endswith('ss'): return w[:-1]          # ropes -> rope (it was "rop", so JUST THE ROPE passed)
    return w
```

Old: `def content(s): return [stem(w) for w in tokens(s) if norm(w) not in SMALL and len(norm(w)) > 1]` New:

```python
def content(s): return [IRREGULAR.get(norm(w)) or IRREGULAR.get(stem(w)) or stem(w) for w in tokens(s) if norm(w) not in SMALL and len(norm(w)) > 1]
```

After it: `--self-test`, then `breaks.py` (NOT run by me with this change), then the furnace watch run again.

### 6. The rest of part S4

- Router words (S4 item 5): accurate, not in place. The hook file still has the old line. Add with the hook fix.
- `CLAUDE.md` block (S4 item 6): not in place. Good as written, with one change: "it refuses words that give the answer or the outcome" becomes "it refuses words
  that REPEAT the answer or the outcome (it matches words, not meaning)".
- Corrections log line (S4 item 7): fine as written.

## STILL WEAK

1. **The rank misses the picture of the story.** The furnace's only fire picture is last, because "what happens" means a hand or a thing beside the head. A strong setting (fire, storm, sea) earns nothing.
2. **The tool does not know what is already on the channel.** It proposed ONE SPOT again, against the pack's own note in bold text.
3. **The answer in other words passes**, and an outcome that the plan does not name only gets a remark.
4. **Twins get through when the plan's words give each one a seat** (Goliath 1 and 3).
5. **A second person's hat under the words is not caught on the mock** (the king in furnace 2; the page's "Watch out" names his half-cut head, not the words on his hair).
6. Only one still was ever drawn from a brief. A bare head and a helmet are not proven, and the helmet's spike is where the measure is 14 px off.
7. A leaning three-bar cross is missed from about 3 degrees. The phone app's page is still a guess: two screenshots from the owner would settle it.
