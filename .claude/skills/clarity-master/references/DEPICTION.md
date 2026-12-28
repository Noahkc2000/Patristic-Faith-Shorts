# Depiction: which pictures read in one second

A picture is read in about a second on a phone, or it is not read. Evidence:
`docs/research/CLARITY_2027/raw/R3_depiction_and_craft.md` (finding numbers in brackets). WHICH picture to choose for a
line is not on this page: that is the picture ladder (`.claude/skills/shot-design/references/VISUAL_STORYTELLING.md`)
and the picture bank (`python tools/picture_pick.py`; skill creative-visuals, "The picture bank and the picker"). This
page says whether the chosen picture will be UNDERSTOOD. Truth of objects stays with skill object-truth.

## What to do (ten lines)

1. For every line, say in five words what the picture must make a stranger think. Write that in the plan (`shows`).
2. One place, one main person or thing, a quiet background. One new thing a shot.
3. Draw an abstract word as a person in a situation, never as a symbol.
4. Cause: one thing touches, the other changes at once, in one shot.
5. A contrast or a comparison: both sides in one frame, framed alike.
6. A picture cannot say NOT. Draw the true state, or break the false idea on the word.
7. The doer reaches; the other does not. Two people with arms out are read wrongly in a quick shot.
8. Do not count on church pictures or on the famous stories. A symbol gets its meaning in words, at once.
9. The named thing is large, lit, uncovered, whole, at its best side, and near where the eye already is.
10. Test: a stranger sees the frame for a second with no sound and says what it is. Two who cannot = redraw.

## 1. The table

"Tends to read" follows from the finding named. None of these exact pictures was tested: the stranger decides.

| The meaning | Tends to read in a second | Tends NOT to read | From |
|---|---|---|---|
| A cause | A touches B and B changes at once, one shot | cause and result split by a pause, a gap or another shot; a glow with no source | 16, 15 |
| Who does it | the doer reaches and leans in, the other pulls back or receives | both with arms out in a quick shot; two look-alikes | 2, 11 |
| A contrast | two sides, one frame, the same framing, one colour each | two shots far apart; many differences at once | 20, 27, 31 |
| A quantity | a pile that grows upward; a number turned into days or people; things apart so they can be counted | a bare big number; an increase drawn downward; a heap nobody can count | 18, 28 |
| A span of time | early on the left, late on the right; two or three points; one thing that ages | a crowded timeline; right to left; two dates with no link | 19 |
| A change | held before, a quick turn, held after; the camera still | one smooth change while the camera also moves | 20, 3 |
| A choice | one person facing two clearly different ways, looking from one to the other | an arrow or a signpost with no words; a thoughtful face alone | 27, 17 |
| An inner state | close: the face. Wide: the whole body, slumped or upright | a small face in a wide shot; a mixed feeling at a distance | 26, 18 |
| A good or a bad turn | rising, upright, lighter; or sinking, bent, darker | good news that moves down with no word to explain it | 18 |
| NOT, never, without | the TRUE state shown; or the false idea visibly broken on the word | the false idea drawn plainly while the voice denies it | 22, 12 |
| Faith | a person acting on trust: stepping out, letting go, opening a door | folded hands, a glowing heart, a beam of light | 23, 13 |
| Grace | a gift or a welcome to someone who expects punishment | light from above alone; the word floating | 23, 13 |
| Sin | a hand taking what is not its own, then the face; a turned back | an apple alone; a dark cloud; a snake with no story | 23, 25 |
| A Bible person | doing the thing they are known for, with a name and a tag | a robed, bearded man standing | 25, 1 |
| A symbol | with its meaning in words, said at once | lamb, fish, anchor, keys or a gesture alone | 24, 25 |
| An animal that matters | large, whole, alone on a plain area, held longer | small, dark, partly hidden | 1 |
| A proof object (a page, a coin) | three-quarter view, whole, near the centre, with someone looking at it | end-on, in a corner, beside a bigger face | 8, 4 |

## 2. Seen at all (kind 13)

- After a cut the eye sits in the middle of the frame for about 0.3 to 0.5 s, then goes to movement and to faces, and
  to where faces look and hands point (3, 4). Put the named thing in that path. A side detail is not seen.
- The eye reaches a named thing about a quarter of a second after its word (10): it is on screen when the word STARTS.
- Whole and uncovered: not behind a head, a hand, the caption band or the app's buttons (skill phone-screen).
- Large enough: the smallest sizes are in `phone-screen` (PHONE_CARD). A key prop under 60 px is a rumour.
- Some things are known by their outline (a jug, a sword); some never are (a scroll end-on, a coin edge-on). Show the
  best side (6, 8).
- Everyone can look at the right spot and still not understand (5): being seen is needed, and it is not enough.

## 3. Read as what it is (kinds 6 and 14)

- Our record: 31 insider pictures, 14 that read as something else. Forgive at 0:43 showed an empty bench with grave
  cloths: accurate, and nobody outside the Church could name it. The fix was the picture everyone knows: the risen
  Christ at the open tomb.
- The pass mark for a public symbol is two naive viewers in three, and many official signs fail it (24). Ours is the
  same for an ordinary picture, and higher for the opening and the answer.
- A gesture can read as another gesture (an offering hand as a wave, prayer as folded arms): that is skill
  body-language and animation-physics (the people card). It costs clarity all the same.
- When a thing cannot be drawn so that a stranger names it, name it: a label of the voice's own words, on the thing.

## 4. One idea a shot (kind 10)

- Staging, the animators' rule: one idea, and nothing that fights it (7). The eye is led by light, a look, a pointing
  hand or the only moving thing. One of these a shot.
- Clutter breaks the one-glance reading (1). More than three things that matter in one frame is a flag.
- Background life belongs to the place and stays quieter than the main action (skill living-world).
- Interesting extras cost understanding, and the most interesting cost most: a striking detail with no job goes.

## 5. Checks

- Plan: `python tools/qa_clarity.py plan <video>`: `SAID-NOT-SHOWN`, `CANNOT-BE-SEEN` (write `"seen": "small"`, `"hidden"`
  or `"covered"` in a row when you know it), `TWO-NEW-IN-SHOT`, `PICTURE-AGAINST` (write `"against": "..."` when the plan
  itself knows).
- The plan and mute strangers say what each picture is, and whether it shows the line, something else, or the opposite.
- Draft: the same on the finished frames; `python tools/qa_phone.py` for cover and size.

## 6. Honest limits

- The table is reasoning from studies of photographs, films on wide screens and diagrams. Our drawn style on a phone
  was not tested.
- "Looks at it" is not "understands it". Only the stranger's own words show understanding.
- The makers' rules in the research (part Q4) are habits of good channels, not evidence.
