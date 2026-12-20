# T29 · The analytics loop: learn from every upload without guessing

Date: 2026-12-20 · Christian channel · tools only

## 1. The idea, in plain words

After a video is uploaded we get three things from YouTube: how many people stayed instead of swiping, how much of the
video they watched, and a curve of how many were still watching at each second. Until now those numbers lived in
notes and in a table inside a skill, and nobody could see them beside the video itself.

Now each measured video has one file of numbers, one sheet that puts the curve beside what was SAID and what was ON
SCREEN at every second, and the whole channel has one page that sums it up.

```
numbers in            docs/<video>/stats.json              python tools/yt_stats.py manual <video> ...   (or: fetch)
the sheet             docs/<video>/retention_sheet.md      python tools/retention_sheet.py <video>
the channel page      docs/WHAT_HOLDS_OUR_VIEWERS.md       python tools/retention_sheet.py --page
```

`yt_stats.py` runs the sheet and the page by itself after saving the numbers.

## 2. Getting the numbers in

**By hand (works today).** In YouTube Studio: Content, the Short, Analytics, Engagement. Read "Stayed to watch",
"Average percentage viewed", and hover the retention graph for a value at each second (or screen-record it and use
`tools/retention_from_recording.py`). Then:

`python tools/yt_stats.py manual <video> --title "..." --name <words name> --uploaded <date> --stayed 70.3 --avg-viewed 87.5 --curve "0:167,2:140,5:110,12:95,..."`

Run it again with only what changed; the file is merged, never wiped.

**Through YouTube's own Analytics service (optional).** `python tools/yt_stats.py auth` opens Google's own sign-in page
in YOUR browser; you sign in yourself. Nothing here ever sees or types a password. A token is saved on this PC only,
in your user folder, outside the project, and never goes to GitHub. Then `python tools/yt_stats.py fetch <video> --id
<video id>` brings views, average viewed, likes, shares, comments, subscribers gained and the curve. One-time set-up
(about ten minutes, free) is written at the top of the tool. Two honest notes: this path has NOT been tested against
the live service, because no account was connected when it was written; and the service does not give "Stayed to
watch", so that one number is still typed in.

## 3. The sheet

For every second: how many are watching, the change, the change the video's own falling trend expects there, the
words being said, the shot on screen, and a mark. Above it: the verdict from `tools/diagnose_retention.py` and the
sentence table from `tools/script_curve.py`. Below it: what stands out, and ONE change for the next video.

"On screen" comes from the shot table in the script file (the PLAN) unless `shots` is written into stats.json from a
strip of real frames, one a second (`python tools/retention_sheet.py --strip <video>` prints the command; add
`--muted` when the music file is not on this PC). The plan can be wrong: Forgive's script file still described its
first opening, three versions old.

### The reading error (found while building this)

The first version of the sheet marked Joseph as losing viewers at 20, 25, 30 and 35 seconds: every five seconds
exactly. That was the graph, not the viewers. A curve read off a graph moves in steps (Joseph 0.7 points, Forgive
0.3), so late in a video one second shows either 0 or one step. Marks now look at three seconds at a time and need
the extra loss to be at least two steps. With that, Joseph has no costly stretch at all, and three sentence findings
from Joseph in task 27 were withdrawn (they are struck out in `27_SCRIPT_ENGINE.md`).

## 4. The first annotated video: Forgive (version 10)

`docs/forgive/retention_sheet.md`, with `docs/forgive/retention_strip.jpg` (one real frame a second).

| When | Lost | Trend expects | Said | On screen |
|---|---|---|---|---|
| 4 to 6 s | 16 points | (inside the hook) | "A man owes you a year's wages in silver." | The cut at 3 s leaves Jesus on the cross for a stranger in a doorway |
| 16 to 20 s | 8.6 | 4.7 | "Jesus told this story. A servant owes a king 10,000 talents" | A new street with three new people, and one second later a new hall with a king |
| 37 to 40 s | 3.6 | 2.2 | "he came to give his life as a ransom for many" | Jesus standing and speaking in front of the crosses (the fourth citation in a row) |
| 44 to 49 s | 6.4 | 3.1 | "God did just forgive. The cross is what it costs to forgive." | The payoff picture (DEBT struck out) lands at 45 s; the same cross is then held for three seconds |
| 24 to 26 s | holds | | "The king forgives all of it and takes the whole loss himself." | The king close, then closer; his hand moves |

Read together: every clear loss after the hook is a moment where the viewer is handed something NEW TO LEARN (a new
person, a new place) while the words only set up, or a moment where the video has already ended in words and picture
but keeps going. The one stretch that holds is a close face doing one thing on a line that changes the story.

### The one concrete change for the next video

**For Bury: the line that answers the opening question is the LAST line, and the picture's payoff lands in the final
second.** Forgive answered in words at 45 s and in picture at 45 s, then ran three more seconds and lost twice what
its trend expects. Bury as written answers at about 38 s ("He isn't against fathers. He's against later.") and then
runs twelve more seconds on a second question. Three cold readers were lost in exactly those twelve seconds (task 27)
and the script checker's new rule S18 warns about the same thing. So Bury's ending is cut or re-ordered before it is
recorded. How (cut the second question, or move the answer to the end) is the owner's call.

## 5. The channel page

`docs/WHAT_HOLDS_OUR_VIEWERS.md` is rebuilt by the tool from every `stats.json`: all measured videos in one table, the
lines that cost us, the lines that held, the change each video gave the next one, and (from `docs/what_holds_rules.md`,
written by hand) what we believe so far with how many videos stand behind each belief. Today: five videos have a
"stayed to watch" number, two have a curve. No belief has three videos behind it yet.

## 6. After every upload (the loop)

1. At about 48 hours and at least 1,000 "shown in feed": numbers in with `yt_stats.py`.
2. Make the strip of real frames and write `shots` into stats.json by eye.
3. Read the sheet beside the strip. Write ONE change into `next_change`.
4. `python tools/retention_sheet.py --page`. Put the real "stayed to watch" beside the prediction in
   `docs/opener_log.md` (task 28). A miss outside the predicted band is the lesson.
5. A belief becomes a rule when three videos agree. Then it goes into `docs/what_holds_rules.md` as a rule and into
   the checker that can enforce it.

## 7. Honest limits

1. **Two curves.** Everything in section 4 is one video. The page says so on every line.
2. **The curve counts only people who stayed.** A weak opening does not show in it; "stayed to watch" does.
3. **A curve cannot tell words from pictures.** The sheet puts both beside each second; a person still has to judge.
4. **Leaving is decided a second or two before it shows.** Marks look at three seconds for that reason too.
5. **The live service path is untested.** The request it builds and the way it reads a reply are self-tested
   (7 checks); the sign-in and a real reply are not.
6. **"Stayed to watch" is typed in by hand,** and so is the curve unless the service path is set up.
7. **The shot list from a strip is one frame a second.** A cut is placed to the nearest second.
8. **Canon, Prayer and War have no curve on file,** only a "stayed to watch" number and a note from memory in the
   skill's table. Christmas has no numbers at all on file (the owner said it did poorly).
9. **The trend line is a simple falling curve fitted to each video.** On a video that bleeds evenly (Forgive) it
   expects that bleed, so an even bleed is never marked: the verdict line (SLOW BLEED) says it instead.

## 8. Files

| File | What |
|---|---|
| `tools/yt_stats.py` | Numbers in: `manual`, `auth`, `fetch`, `list`, `selftest` |
| `tools/retention_sheet.py` | The per-second sheet and the channel page |
| `tools/diagnose_retention.py` | (existing) the verdict; fixed so it no longer crashes in a Windows console |
| `tools/script_curve.py` | (task 27) now knows the curve's reading error |
| `docs/<video>/stats.json` | joseph, forgive (curves), canon, prayer, war (stayed to watch only) |
| `docs/joseph/retention_sheet.md`, `docs/forgive/retention_sheet.md` (+ `.csv`, `retention_strip.jpg`) | The first two sheets |
| `docs/WHAT_HOLDS_OUR_VIEWERS.md`, `docs/what_holds_rules.md` | The channel page and its hand-written beliefs |
