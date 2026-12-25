# How alive are your people? The diagnosis

Stage 2 of the character upgrade, 25 December 2026.
This page says where your people stood BEFORE this stage built anything. What was built is in `02_LIFE_REPORT.md`.

## The short answer to your question

You asked how lively your people are, how much better they could be, and if that would be a very great gain.

- **They were much stiller than they looked to us.** In your nine finished videos a person on screen does not move
  that anyone could see for 25 % to 72 % of the time. Not the eyes, not the face, not the body. The middle video: about 38 %.
- **In every video there is a stretch where a person is a frozen drawing for 1.3 to 4 seconds.** A real person can
  stand that still. But a drawing that stops completely looks dead much sooner. The craft rule: 0.4 seconds at most.
- **The gap is real and it is large.** It is in five things: people freeze, faces hold one look, nobody listens,
  everybody moves the same way, and hands do not talk.
- **Would closing it be a very great improvement?** A clear one, yes. A transformation, no. The honest size is on the
  last lines of this page.

Nothing here is proven to make viewers stay longer. It is measurement of the pictures plus craft judgement.

## How I measured

A new tool reads every frame of a video and follows every person: `tools/qa_life.py`.
It asks: did the body move, the head, the hands, the eyes, the lids, the face?
It counts frozen stretches, blinks, head moves, hand gestures, and how alike the people move.
It is a warning tool. The picture always decides.
Numbers for each video: `out/characters/stage2/numbers/`.

## The numbers, nine finished videos

| What | Your videos | A real person | Good animation |
|---|---|---|---|
| Share of time NOTHING on a person moves | 25 % to 72 %, middle 38 % | never fully still, but the smallest moves cannot be seen | 10 % to 35 % (our judgement) |
| Longest frozen stretch | 1.3 s to 4.0 s | can look still for 2 to 4 s between blinks | 0.4 s at most, up to 1.5 s with a slow drift (craft rule) |
| Face completely still | 43 % to 79 % | no figure found | no figure found |
| Blinks a minute | 0 in one video, 12 to 20 in the others | about 17 at rest, 26 when talking | the same, never on an even timer |
| Head moves in 10 s | 0.4 to 3.7 (six videos under 1.5) | a speaker's head moves about 90 % of the time, a listener's 13 % | 4 to 8 speaking, 1 to 2 listening (our judgement) |
| Hand gestures a sentence | 0.00 to 0.43 (five videos under 0.12) | 1 to 2 for a quiet person, 2 to 5 for an outgoing one | 1 to 2; Christ and the saints 0 to 1 |
| Moves with a wind-up before them | 0 % to 4 % | no share found | 3 to 14 frames of wind-up on a big move |
| A listener answers the speaker | built in none; seen once: 39 % of moves | the face answers after about 12 to 21 frames | 8 to 20 frames later, one after another |
| How alike people in one shot move | 24 % to 65 % alike | adults differ widely in tempo | tempo 20 % to 50 % apart (our judgement) |

Sources for the two right columns, and which numbers are studies and which are craft: `02_LIFE_RESEARCH.md`, section 6.
Two rows are fine as they are: blink rates and eye shifts. More of those would not help.

Video by video (the worst and the best):

- **Goliath:** nothing moves 72 % of the time. Longest freeze 3.9 s. Blinks on an even timer.
- **Daniel:** 61 %. Longest freeze 3.5 s. Almost no hand gestures (0.04 a sentence).
- **Baptism:** 59 %. No blinks at all: they were switched off by hand in 39 places. Freeze 2.7 s.
- **Joseph:** longest freeze 4.0 s.
- **Nicholas: the best.** 25 %. Longest freeze 1.3 s. 14 blinks a minute. 3.7 head moves in 10 s.
- **Moment:** 26 %. Also good.

## What is weak, most important first

Each line: what, how often, where to see it, how big the gain, what it costs.

1. **People freeze.** Seven of nine videos for 2 seconds or more; Nicholas and Moment for about 1.3. See `out/characters/stage2/strips/bapt_755_strip.png` and `bapt_142_strip.png`:
   Jesus, John and the bystanders stand with fixed eyes for over 2 seconds. Gain: large. Cost: small.
2. **A face holds one look between two typed cues.** Every video. In Baptism John's face does not change for 124 frames
   (4 seconds). Gain: large. Cost: one plan a shot.
3. **Nobody listens.** When one person speaks, the others do not answer with the eyes, the head or the face.
   No finished video has it built in. Gain: large in every shot with two or more people. Cost: one plan a shot.
4. **Everybody is the same person.** One breath tempo for all. One blink timer. One way to stand. One size of movement.
   People in a shot move 40 % to 65 % alike in most videos. Gain: clear. Cost: small.
5. **Hands do not talk.** Five of nine videos have almost no hand gestures. Gain: clear. Cost: one plan a shot.
6. **Moves start and stop like a machine.** No wind-up, no settle, and in the test shots all people start on the same
   frame. See `out/characters/stage2/clips/shot3_today_strip.png`: six people flip together. Gain: medium. You feel it
   more than you see it.
7. **Heads hardly move.** Six of nine videos: fewer than 1.5 head moves in 10 seconds. Gain: clear.
8. **Bare legs walk as two sticks.** Every walk in a short tunic. The legs cross like scissors from one point.
   See `out/characters/stage2/strips/walk_knee_legs_pair.png`, top row. Gain: clear in every such walk. Cost: small.
9. **From behind a person is a peg.** Both arms hang as twins. See `out/characters/stage2/back_today.png`.
   Gain: small. Cost: small.
10. **The body is a stiff box.** The chest does not turn with the head. The back does not bend. Robes do not swing.
    Every video. Gain: large. Cost: large. This is a matter of how the body is DRAWN, not of timing.

## Things that were built before and used by no video

Your project already held good machinery that no finished video used:
the conversation engine, the listener's nods, face beats, talking hands, the weight on one leg, rest attitudes, cloth.
And the three newest videos switched the old automatic life OFF by hand (blinks, eye darts, weight shifts),
because it fought the typed acting. So the people got stiller while the tools got better.
The full list: `02_raw_inventory.md`, section 3.

## What is already alive (do not change these)

- **Nicholas and Moment** are close to the target on most rows. The way Nicholas was animated is the model.
- **Blink rates** in seven of nine videos are in the human range.
- **Eye shifts** (4 to 7 in 10 seconds) are fine.
- **Hands that hold things** are right, and the flesh look of hands and arms is right.
- **Planned walks do not slide.** Feet stay where they land.
- **Christ is calm in every video.** He was never goofy, never startled. That must stay.
- **The typed acting moments are good** where they exist. The weakness is the time between them.

## How big the gain really is

I made the same seven shots twice: a plain old way (automatic life off, little typed acting), and the new way.
The plain old way is weaker than Nicholas, your best video, so the gain over Nicholas is much smaller.
A reviewer who did not know which side was new looked at them as a stranger.

- He picked the new side in 5 of 6 pairs. Sure in two (the man who waits, the walk). Fairly sure in three.
- In the sixth pair, Christ speaking, he preferred the OLD side, because two of his sample pictures caught the new
  Christ in the middle of a blink and the eyes read as sleepy. That is repaired and checked again: see the report.
- His words for the size of the gain: "small to clear: obvious in pairs 2 and 6, modest elsewhere;
  a casual viewer would still see the same stiff cartoon."
- What he still called stiff in the BETTER versions:
  1. Faces: nearly one expression, tiny mouths.
  2. Bodies: rigid boxes under big heads. Robes do not fold or swing.
  3. Arms and hands: tube arms, hands parked in one pose.

So the honest answer is this.
The timing and behaviour of your people had a large gap in most videos. In seven test shots most of it closed.
No real video has been built this way yet. The plan removes the long freezes. It does not yet give you a body that turns and bends, cloth that swings,
or a face with a wide range. Those three are the next large gains, and they are drawing work on the rig.
