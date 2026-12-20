# T26 · Effects and the one spectacle beat: what was built and how to use it

Date: 2026-12-20 · Christian channel · opt-in (finished videos are not changed)

## 1. The idea, in plain words

A good Short has **one** moment people remember and tell somebody about. Until now effects were added shot by shot,
at the same strength everywhere, so no moment stood out, and the strong ones (a flash, a shake) were used where they
did not belong.

Now a video plans ONE spectacle beat at script time. It has a fixed shape, a small budget, and a reverent version.

| File | What it is |
|---|---|
| `src/fx/spectacle/SpectaclePlan.ts` | Pure maths: the five recipes as data, the timing, the even pull-back, the check |
| `src/fx/spectacle/Spectacle.tsx` | The drawings: `LightReveal`, `Transformation` |
| `src/fx/spectacle/SpectacleTest.tsx` | Three recipes proven in real shots (hero sets, the cast, the 3D camera) |
| `tools/qa_spectacle.ts` | Self-test, 177 checks |
| `src/engine/sets/HeroSet.tsx` (`opts`) | Opt-in: a per-shot setting handed to a set (the tomb: stone open or shut, glow) |
| `.claude/skills/pro-vfx/SKILL.md` section 3b | When to use each recipe and when never |

## 2. The shape of every spectacle

This is how film editors and effects supervisors build a "money shot", written as numbers:

1. **Calm before.** Nothing strong in the 2 seconds before it. A spectacle only reads against quiet.
2. **The quiet beat** (0.3 to 0.6 s). The picture goes a little darker (plain black, so no colour shifts) and the sound
   thins. The viewer feels something is about to happen.
3. **The turn** (0.5 to 2.4 s by recipe). The change itself. Slow in, slow out. It never pops.
4. **The peak, ON a word.** A short pulse of light (up over 0.4 s or more, down over 0.5 s; 0.8 s in a reverent shot).
5. **The held result** (0.8 s or more = 24 frames). The eye needs time to see what changed. Then the video goes on.

`spectacleTimes(plan)` counts all of this back from the second the key word starts. `spectacleAt(times, t)` gives four
numbers for any moment: `hush`, `k` (how far the change has come), `glow`, `rest`.

## 3. The five recipes

| Recipe | It says | Length | Turn (reverent) | Built with |
|---|---|---|---|---|
| light reveal | something hidden is shown by light arriving through an opening | 2.4 to 5 s | 0.9 s (1.4 s) | `<LightReveal>` |
| transformation | the same frame becomes different; the change travels across the picture | 2.5 to 5 s | 1.1 s (1.6 s) | `<Transformation>` |
| scale reveal | how big something really is: a person, then the whole | 3 to 5 s | 1.8 s (2.4 s) | `scaleRevealCam` + the 3D camera |
| morph | this becomes that | 1.8 to 4 s | 0.5 s (0.7 s) | `MorphShape` (src/creative) |
| zoom-through | a jump of scale through a real opening | 2.1 to 4.5 s | 1.0 s (1.2 s) | `ZoomThrough` (src/creative) |

When to use each, and when never: the table in the pro-vfx skill, section 3b (and `SPECTACLE[kind].useWhen / never` in
the code; `npx tsx tools/qa_spectacle.ts --say`).

### Light reveal

```tsx
const T = spectacleTimes({kind: 'lightReveal', at: tl.at('open'), holy: true, why: 'the stone was rolled away (Mark 16:4)'});
<LightReveal t={t} times={T} source={[doorX, doorY]} size={[120, 150]} angle={78} spread={78}>{scene}</LightReveal>
```

Three layers, no more: rays that grow out of the OPENING, a broad soft bloom at the opening (an ellipse far wider than
any head), and a short warm lift of the whole picture. The light is laid over the scene with `screen`, so it only
brightens; skin does not change hue. `holyHead={[x, y]}` keeps the rays from radiating from a holy figure's head.
`children` may be a function of `k`, so the scene itself can answer the light (open a door, lift its own lamps).

### Transformation

```tsx
<Transformation t={t} times={T} a={before} b={after} dir="down" soft={230} />      // or dir="radial" origin={[x, y]}
```

`b` is laid over `a` through a mask whose soft edge travels across the picture, with a thin light riding on the edge.
At any moment each point of the picture is either before or after. That is the difference from a crossfade (which is
banned): the eye sees the change MOVE, in a direction that means something (morning light comes DOWN a rock face; a
calm spreads OUT from a raised hand). The camera must be identical in `a` and `b`.

### Scale reveal

```tsx
camera={scaleRevealCam(t, {t0: T.turn0, t1: T.peak, detail, wide, keep})}
```

A pull-back from a close view of a person to the whole place. The distance grows as a RATIO, not in metres, so each
tenth of the move shows the same share more. (A plain move crawls for the first half and then rushes: half-way it is
already at half the final distance, which on a 30-times pull-back means the person is gone in the first few frames.)
Keep a person in view from start to end and mark them at the end, or the wide shot has no size.

## 4. The budget (the check)

`checkSpectacle(plans, {dur, hero, busy})` at script time:

| Rule | Result |
|---|---|
| more than ONE spectacle in a video | FAIL |
| no reason in the script's own words | FAIL |
| more than three effect layers at the peak | FAIL |
| the result held under 0.8 s | FAIL |
| too short for its recipe (reads as a glitch) | FAIL |
| the held result runs past the end of the video | FAIL |
| a flash of the whole picture over 0.5 (over 0.35 with a holy figure) | FAIL |
| with a holy figure: any shake, or a turn faster than the reverent one | FAIL |
| a holy figure as the thing morphed, zoomed through or transformed | FAIL |
| starts inside the first 7 s | WARN |
| near the hero moment but not on it | WARN |
| another strong effect in the 2 s before | WARN |
| no spectacle at all | WARN (a quiet video is allowed, on purpose) |

Sound: `spectacleSound(plan)` gives when the room tone thins, when the swell starts and the peak. Never a deep hit
(channel rule). Camera: `spectacleCamera(plan)` gives when the camera must have arrived (2 to 4 frames before the peak)
and how long it then holds (20 frames), the same rule as the hero moment.

## 5. Proven in real shots

QA comp `SpectacleTest` (three pages of 5.2 s; `plain: true` shows the same shot without the spectacle).

| Page | Recipe | The real shot | Motion check |
|---|---|---|---|
| 0 | light reveal (reverent) | The garden tomb, still dark, the stone already rolled away (John 20:1). A woman stands by. A quiet beat; light grows out of the low doorway and falls across the ground; her face changes to awe just before the peak; the lit doorway is held. | PASS |
| 1 | transformation | The same garden, same camera. The night of the burial (tomb shut) becomes the morning (tomb open). The morning comes DOWN the rock face, as sunlight does. | PASS |
| 2 | scale reveal | The Temple court. Close on one man; the camera pulls back and up until the whole court and the house are in view and he is a speck, marked ONE MAN. The wide view shows 26 times more than the close one. | PASS with one warning (camera jitter reading at 1.5 to 2.0 s, early in the pull-back) |

- Self-test `npx tsx tools/qa_spectacle.ts`: **PASS, 177 checks, 0 failed** (recipes complete and inside their own
  time budget; the shape in time; no pops; the even pull-back; every rule of the check, with planted faults).
- Code-rule check: PASS on the three new files and the two touched set files. Hero-set check: 9 sets PASS.
- The first renders of all three clips FAILED the motion check (dead frames during the held result). Cause: the test
  used a fixed camera, so once the effect finished nothing moved. Fixed (rule 6 below), then they passed.
- Morph and zoom-through: the recipes, timing and check are written and self-tested, and they point to the existing
  pieces in `src/creative` (`MorphShape`, `ZoomThrough`). They were NOT proven in a new real shot in this task.

A small opt-in change to a shared file made page 0 possible: `HeroSetShot` now takes `opts`, per-shot settings a set
may read. The tomb reads `opts.stone` ('open' or 'shut') and `opts.glow` (0 to 1). Without `opts` the set behaves
exactly as before (shut on the evening and at night, open at dawn).

## 6. Rules learned

1. **Light must come from somewhere real.** The first render put the light on the closed stone: light through solid
   rock. A light reveal needs an OPENING in the picture (a doorway, a window, a gap in cloud), and the source is the
   centre of that opening, found by projecting its real place through the shot's camera.
2. **Never lift the whole frame evenly.** A flat warm lift turned the night sky to grey fog. The lift now falls away
   from the opening in every direction, so the far sky stays dark and the light reads as light.
3. **A lit doorway is not a card.** A flat bright rectangle reads as paper. The core is brightest in the middle and
   gone at the edge, a little larger than the opening so it spills softly onto the frame of the door.
4. **A transformation needs an identical camera** in both pictures, and a direction that means something. Morning
   comes down a rock face; a calm spreads out from a raised hand; a wipe from the side means nothing.
5. **A pull-back must grow by ratio, and aim by metres.** Distance as a ratio keeps the growth even. But the camera's
   AIM must slide with the metres travelled: an aim that slid evenly in time swung the near view wildly while the
   camera was still close to the man.
6. **A held result is not a frozen frame.** The effect ends, the camera does not: a slow push toward the opening, a
   slow rise, or a pull-back that keeps easing away (`drift`). Faces keep blinking.
7. **The witness sells it.** The woman's face changing from worry to awe 0.2 s before the peak tells the viewer how to
   feel. A spectacle with nobody watching it is a screensaver. A holy figure's reaction passes through the reverence
   guard (awe, never shock).
8. **One label at most on a scale reveal,** on the small thing. A size label placed on the wrong building made a false
   claim, so it was removed. A number goes on screen only where the picture shows what it measures.
9. **The quickest recipe is the morph** (half a second). Every other recipe changes under 7.5 % of the way per frame;
   the morph reaches 12.5 %. Anything quicker reads as a cut.

## 7. Honest limits

1. **Three of five proven.** Light reveal, transformation and scale reveal were built and filmed. Morph and
   zoom-through have recipes, timing and budget, and reuse older pieces, but no new real shot.
2. **The scale reveal is faster than a real crane.** It covers about 100 m in 2.4 s. It reads as a zoom-out, which is
   the point, but the camera standard's speed check (`checkSpeed`) would refuse it as a crane move. Use it only as
   the one spectacle, never as ordinary coverage.
3. **The person becomes a speck.** At the wide end the man is about 20 px tall. The mark and the label carry him.
4. **Light does not shade the people.** The reveal's light is laid over the picture, so a person near the opening gets
   brighter on every side, not only the side facing the door. The light plan (task 21) could give a true lit side;
   it is still waiting for the owner's yes, so it is not used here.
5. **The transformation is a travelling soft edge.** Things that differ between the two pictures (here the stone's
   place) change as the edge passes over them. That is honest for night to morning; for a change of SHAPE in one
   object use the morph instead.
6. **No sound was made.** `spectacleSound` gives the times; nothing was mixed or tested by ear.
7. **The check reads the plan, not the picture.** It knows how many layers and how much flash the plan asks for; it
   does not measure the finished frame. Look at the peak frame by eye (the pro-vfx checklist).
8. **The camera-jitter warning on the scale reveal was not chased down.** It sits early in the pull-back, where the
   camera leaves a near figure quickly.
9. **Budgets are judgement.** One per video, three layers, 0.8 s hold, the flash caps: these come from practice and
   from this channel's rules, not from a study.
