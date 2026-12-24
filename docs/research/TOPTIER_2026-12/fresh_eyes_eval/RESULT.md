# Fresh eyes: does a blind review find what the owner finds?

Date 2026-12-24. Tool `tools/review_pack.py`, skill `.claude/skills/fresh-eyes/`. Test video: Nicholas, the one
video that went back to the owner five times.

## The test

Five reviewers (Opus, high effort), each a fresh subagent given ONLY the pack folder and one lens. None saw the
owner's notes, the plan, the code or any later version. Their findings were then matched against the notes the owner
really wrote about that same draft. Every match was read by eye; key-word matches that were wrong were thrown out
(the first automatic score said 11 of 11; three of those matches were false).

| Draft | Faults the owner named | Found blind | Missed |
|---|---|---|---|
| v1 (the first draft he saw), no crops | 11 | 9 | the bag of gold held wrongly (a caption covered the hold; one reviewer reported the caption); the teddy bear with no arms, legs or face |
| v4 (after three rounds of fixes), with hand and face crops | 4 | 3 | the hanging hand whose thumb faced the wrong way at 0:35 |
| Together | 15 | 12 (80 %) | 3 |

On the FIRST draft the panel also reported six faults the owner only named in rounds three to five: the lane that
ends in nothing, the ground with two looks inside one shot (the flashing), the beard that is two strands from
behind, the hood that vanishes, the catching hand that closes on nothing, and a back-view hand with its thumb on the
wrong side.

## Who found what

Faults found, by lens (v1 of 9, v4 of 3): bodies 8 and 3, owner 8 and 2, world 8 and 2, phone 5 and 0, stranger 5
and 0. The stranger and the phone reviewer found other kinds of fault that the owner had not named: the father is
awake when the first two bags come and is then said to "stay awake", the catch that reads as two men standing, the
third bag landing behind the caption, a verse card over Santa's hat.

## How often a finding is real

- Of the 13 things three or more reviewers agreed on in v1, at least 9 were later fixed in v2 to v5, because the
  owner named them or the maker found them. None of the 13 was wrong about what the picture shows.
- Two single findings were opened and checked against the picture: both true (the father awake at bag two; a clay
  lamp that reads as a hand).
- A finding seen by ONE reviewer has not been measured. Look before deciding.

## What it costs

One reviewer reads 40 to 60 pictures: about 280,000 to 330,000 tokens on Opus and about three minutes. Five at once:
about 1.5 million Opus tokens and three minutes of waiting. A small re-cut needs two (bodies and world).

## What the test changed in the tool

1. Grouping. The first version chained findings (A like B, B like C) and put 28 findings about eight faults into one
   group "seen by 5". Now a finding joins a group only when it is like the group's first finding and like half its
   members, and common words (father, hand) count for less than rare ones (purple, barefoot).
2. Briefs. Added: THINGS HELD (which hand, how; report a hold you cannot see), PROPS DRAWN AS THEIR KIND, TWO LOOKS
   IN ONE SHOT, STORY SENSE.
3. Crops. A long shot is now looked at three times, and two hands together give one crop.
4. The score prints the lines it matched, because a key word can match the wrong finding ("bear" matched "beard").
5. A last-frame picture that was blank made two reviewers ask whether the video ended early: the tool now pulls the
   last frame back by 0.15 s.

## Limits

One video, one maker, one owner. Stills only: nothing about motion or sound. The v1 pack carried the place-and-people
card written for the later version; one reviewer used it for the shoes, two others found the bare feet without it.
The reviewers are a model: they can be wrong about the period and about reverence rules, and they do not know
whether viewers will stay.

## Still in the finished video (v5)

The v4 panel's shared findings that v5 did not touch. Not fixed here: the video is finished and was not part of
this task. Each needs a look at full size first.

- 19 s: on "one daughter is safe" nobody looks glad (seen by 4).
- 31 to 32 s: "he catches him" reads as two men standing side by side; the raised hand never takes hold (4).
- 18 s: a pale slab of robe shows under the table corner; the coins do not come out of the tied bag (3 each).
- 20 s: the father is awake and upright when bag two comes, then "he has to stay awake" (3).
- 38 s: the lifting hand wraps round nothing (3).
- 42 s: the verse card covers the top of Santa's hat after the cut (3).
- The kneel is a body on a bell with no knees or feet in five shots (2, both "must").
