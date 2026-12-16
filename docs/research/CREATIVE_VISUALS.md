# Creative visuals — plain-English summary for the owner (2026-12-16)

You asked for pictures that don't always show *exactly* what the narrator says, but something equally clear that is more
interesting or fun. Here is what I found, what I built, and how it changes the way each video is planned.

## The short version
1. **Top channels pick a picture for the MEANING of each line, not just its noun** — Kurzgesagt decides the "best visual
   metaphor" for every scene before drawing anything; Vox asks "what is the most essential thing to show?";
   BibleProject brings the same picture back later, changed, to make the "aha".
2. **Learning research agrees — with one big warning.** Words + a matching picture are understood far better than words
   alone. But a fun picture that does NOT carry the point makes people understand LESS (58 studies agree on this). So the
   rule is: **creative is good only when it carries the line's point.** Clever-but-confusing loses, every time.
3. **Side-by-side beats mixed-together.** Two things placed next to each other are understood faster than one thing
   turning into a strange hybrid. So comparisons are the safest creative tool; transformations only when the narrator says
   the link ("…nailed to the cross").
4. **Scripture's own pictures are the best metaphors** for us: sin as a debt, the record nailed to the cross, the seed that
   dies and rises, light and darkness, a door, a vine. They are true, every Christian knows them, and nobody can say we
   made them up.

## The one-second test (every creative picture must pass it)
Would someone who has never seen the video, with the sound off, on a phone, say what the picture MEANS in about one second?
Does it carry the same idea as the line? Does it raise no new question? Could anyone mistake an illustration or a tradition
for Scripture? Is it reverent? If any answer is wrong, we use the plain picture instead. (Your Forgive lesson — the folded
grave cloths nobody understood, replaced by the risen Christ at the open tomb — is the textbook example.)

## How much creativity per video
About **3–6 creative moments** in a 45-second Short, using at least 3 different kinds, with **1–2 "wow" moments** on the
most important lines. The **first frame and the last line keep the familiar picture** (that is what stops the swipe and
lands the message); the creative tools go in the middle, where people tend to drift away.

## What I built (all new, all optional — your old videos don't change)
New code in `src/creative/` and a demo you can watch: **`out/creative_kit_test.mp4`** (composition `CreativeKitTest`,
37 s). Each tool uses an example from your own videos:
| Tool | What it does | Example from your videos |
|---|---|---|
| **Kinetic words** | the key words move: a wrong word is struck out and the right one drops in | "NOT ~~SOMEDAY~~ TODAY." (Moment, Luke 23:43) |
| **Split compare** | two pictures side by side, same framing, with a big "=" or "≠" between | ETERNAL LIFE = ETERNAL PUNISHMENT (Hell, Matt 25:46) |
| **Before/after wipe** | the SAME frame twice; a line of light sweeps across and shows the change | the debt tablet, then wiped clean (Forgive) |
| **Timeline to scale** | a ribbon of years; pins drop on the dates, the gap counts up | Tertullian c. 200 → first sun-feast record 354: 154 YEARS EARLIER (Christmas) |
| **Unit grid** | a huge number counted out as icons | 60 coins, each = 1,000,000 days' wages (Forgive, Matt 18:24) |
| **Scale compare** | something familiar first, then the camera pulls back to show the real size | a man → a house → the ark, 300 cubits ≈ 135 m (Gen 6:15) |
| **Zoom-through** | one continuous push from a map into a town into a house — no blurry dissolves | Judea → Bethlehem → a house (Matt 2:11, Wise men) |
| **Morph** | one object becomes another, when the narrator says the link | the DEBT tablet becomes the cross (Col 2:14); gold becomes a King's crown (Irenaeus) |
| **Stamp, tag, callout** | a verdict stamp (once per video), an honest label saying what kind of claim it is (Scripture / early tradition / debated), and a line that points at a small thing | NOT IN MATTHEW · 'THREE' · EARLY TRADITION · "KINGS?" |
I rendered stills of every tool at full size, found and fixed eight problems (words running off the edge, a badge covering
a label, timeline labels colliding, things in YouTube's button area, the ark being squashed while it slid in, and more).

## Ideas from your past videos (full list in the skill's AUDIT file)
- **Christmas:** about 20 seconds were the same calendar/book/page. One to-scale timeline could carry both "first record
  354" and "counting long before that"; a "case file" could run through the whole video (the accusation, the alibi,
  ONE stamp at the end); a match cut from the circled 25 December to the cross would show the link the script makes.
- **Wise men:** "never says three, or kings, or stable" could strike the card's details one by one (crowns → caps, stable
  → house); Irenaeus' reading of the gifts as three quick transformations: gold → crown, incense → temple, myrrh → tomb.
- **Forgive:** the 60 million days as 60 countable coins; the payoff as the debt tablet turning into the cross.
- **Hell:** "same Greek word" as two equal bars with "=" between; "prepared" as one word with two arrows (to the devil and
  his angels / to you).
- **Unforgivable:** the same frame shown twice — what God did, and what they called it — so the lie is visible.
- **Bury** is already the model of creative pictures (sun-clock, time-lapse doorway, grey town); **Joseph**'s "never speaks"
  could be a grid of everyone who speaks in the nativity stories, with Joseph's square dark.

## Where it lives
- Skill: `.claude/skills/creative-visuals/` (method, 64 techniques, metaphor bank, budget, checklist, research, audit).
- Code: `src/creative/` · demo: `CreativeKitTest`.
- It plugs into planning: every script's shot table now gets a "creative" column, checked with the one-second test.
