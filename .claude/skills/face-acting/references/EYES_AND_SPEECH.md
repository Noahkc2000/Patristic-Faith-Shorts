# Eyes, lids and speech — the rules for every talking or listening face (MASTERY 3/7, 2026-12-17)

Research and sources: `docs/research/MASTERY_2026-12/03_FACES.md` (§1, §3). Engines: `GazeEngine.ts`, `BlinkModel.ts`,
`Coarticulation.ts`, `AUFace.ts` (all in `src/engine/face/`), joined by `makeFaceLife`.

## Eyes
1. Eyes jump, they don't slide: saccade time = 2.2 ms × degrees + 21 ms (1–3 frames at 30 fps), then they HOLD
   (fixations of ~0.3–1.5 s with tiny drift). A one-frame eye jump is correct — qa_motion may flag it as M4; check that
   the flagged region is only the eyes.
2. Thinking = looking away (up/side) for a moment, then back (`think` / `recall` gaze modes). Speakers look away at the
   start of a phrase and back at its end; listeners look at the speaker's face most of the time.
3. The upper lid follows the eye: looking down lowers it, looking up lifts it (`gazeLid`, on with the AU layer). Never
   show a wide-open lid with the iris rolled down.
4. Eyes lead the head by 2–4 frames on a turn; a turn bigger than ~20° gets a blink (BlinkModel `gazeShifts`).

## Blinks
5. Rate by state: resting ~17/min, talking ~26/min, reading/focus ~4.5/min, fear/terror none, peace slow.
   Intervals are irregular (log-normal), more at phrase ends, never metronome-even.
6. A blink closes fast and opens about twice as slowly, and it closes FULLY. With `lidWipe` the upper lid sweeps down
   to a lash line just below the middle of the eye (mostly the upper lid moves); the eye no longer squashes like a
   rubber ball, and no catchlight slit stays visible.

## Mouth while talking
7. (2026-12-25: a NEW video uses `says={makePhonemeMouth(...)}`, face-acting SKILL.md, last section; it replaces the cues here.) Otherwise the continuous mouth: `mouth: {cues, mode: 'continuous'}` in makeFaceLife + the AU layer (`smooth`), and do NOT
   pass `viseme`. The jaw opens, the LOWER lip rides down with it, the upper lip mostly stays; rounding (oo, w) starts
   ~110 ms early; M/B/P close fully for ≥ 2 frames; a pause relaxes the lips, never snaps them shut.
8. Teeth show only through the opening and only when the sound or the feeling shows them (B/C/D visemes, a big smile,
   fear). The tongue only in a wide-open mouth.
9. Only the person speaking moves their mouth (owner rule). A quoted line moves only the quoted person, only during the
   quote.
   (v2 standards, 2026-12-01) a frozen mouth on a quoted speaker is a bug. Never use the generic `talking` flapping.

## Face while talking
10. Brows must not freeze while someone talks (the strongest "uncanny" sign). The AU layer gives SOME stressed words a
    quick eyebrow flash (up in 0.1 s, peak ~60 ms before the word, down in 0.3 s) and a small head nod on the word.
    Most words get nothing; flashes stay ≥ 1.7 s apart. To choose the words yourself:
    `emphasis: {words, stress: ['forgiven', 'never']}`. Holy figures get smaller flashes and nods.
11. The feeling of the line changes 4–8 frames BEFORE the words that carry it (put the AU cue a little early).

## Listening
12. A listener is never a statue: `curious`/`concern` at 0.4–0.6, blinks entrained to the speaker's pauses
    (`pausesForBlinks`), small nods in the speaker's pauses (`backchannelCues`), a reaction on the speaker's key word.

## Quick setup
```ts
const life = makeFaceLife({facing, holy,
  gaze: {seed, targets, segments, phrases, until}, blink: {seed, modes, phraseEnds, until}, breath: {seed, phrases, modes, until},
  mouth: {cues: mouthCues, speaking, mode: 'continuous'},
  au: {seed, until, cues: [[-1, 'serene'], [T.key - 0.2, 'concern', 0.7]], emphasis: {words}}});
```
QA: `FaceMasteryTest` (old vs new talking + listening, with mouth/brow curves).

## Wide eyes in the new face (2026-12-18)
`x.lidRaise` (from AU5): a thin strip of eye-white above the dark storybook eye, with the lid line above it. This makes surprise and fear read at phone size. It is capped at 0.4 on holy figures.
