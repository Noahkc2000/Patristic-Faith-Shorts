# Face anatomy + FACS — the rules for every face (MASTERY 3/7, 2026-12-17)

Full research, sources and numbers: `docs/research/MASTERY_2026-12/03_FACES.md`. Code: `src/engine/face/AUFace.ts`.
Everything here is opt-in through `makeFaceLife({…, au: {...}})` or `makeAUTrack(...)`; old scenes are unchanged.

## 1. Think in muscles (AUs), not pictures

A feeling = a set of muscle movements. Pick the feeling; the AU layer moves the right muscles in the right order.

| Feeling | AUs (EMFACS) | What must be visible |
|---|---|---|
| felt joy | 6 + 12 (+25) | corners up AND lower lids pushed up (cheeks) — a smile without the cheeks is polite, not felt |
| polite / social smile | 12 only | mouth only, eyes unchanged |
| sadness | 1 + 4 + 15 (+17, 43) | inner brows up and together (grief kink), corners down, heavy lids |
| grief, weeping | 1 + 4 + 15 + 17 + 25/26 | add the parted down-turned mouth, centre forehead lines |
| held-back tears | 1 + 4 + 17 + 24 | chin pushed up + lips pressed against the crying mouth |
| surprise | 1 + 2 + 5 + 26 | full forehead lines, wide eyes, jaw dropped into an OVAL (never a grin) |
| fear | 1 + 2 + 4 + 5 + 7 + 20 + 26 | raised AND knit brows, wide tense eyes, mouth pulled wide with teeth |
| anger | 4 + 5 + 7 + 23 + 24 | brows down and in with lines between them, glaring lids, lips pressed |
| disgust | 9 + 10 + 15 + 17 | nose creases, upper lip up, deep nasolabial folds (villains / sin only) |
| contempt | R12 + R14 | ONE corner tucked up — the only one-sided basic emotion |
| concern / worry | 1 + 4 + 15 (light) | small sad slant, lips slightly pressed |
| awe | 1 + 2 + 5 + 25/26 | brows up, eyes open, lips parted |
| doubt | one-side 2, other-side 4 + 7, one-side 14 | crooked brows, one eye narrowed, one corner tucked |

Every recipe name the project already uses (PERF presets, Bible emotions, rig expressions) maps to one of these
(`AU_ALIAS`). Use intensity 0.3–0.6 for most beats; 0.8–1 only at the peak of the story.

## 2. Skin signs appear only when their muscle works
- AU1 + AU2 → horizontal forehead lines across (`foreheadH`). AU1 alone or with AU4 → short centre lines bowed up
  (`foreheadC`). They sit UNDER the hair: on a man with a fringe they may hide — that is correct.
- AU4 → small vertical lines between the brows (`glabella`); strong → a nose-root line too.
- AU9 → creases across the nose bridge. AU10/AU9/AU6+12 → deeper nasolabial fold (beardless faces only).
- AU6 → cheek fold under the eye and crow's feet. AU17 → pebbled chin (beardless). AU24 → shade under pressed lips.
- All soft skin-shade marks, never hard ink. If a line reads as a scar or dirt at full size, lower the intensity.

## 3. Order and speed (what makes it look alive, not switched)
- Brows lead (0 f), lids +1 f, mouth and jaw +2 f, the cheeks of a felt smile +4 f.
- REPLACED 2026-12-24 (see face-acting/references/TIMING.md "Tempo (how a preset arrives)"): A felt expression takes ~0.5–0.75 s to arrive and fades SLOWER than it came. A posed / social one is faster and even
  on both sides (`posed: true`). A leak of a hidden feeling is a micro-expression (`micro: 0.25`).
- Hold an expression with life (blinks, darts, breath); don't change the feeling more than about once per 1.5 s.
- Only brows and jaw may overshoot a little; never wobble.
- The two halves of a face are never twins: the layer adds a small seeded difference (≈ 6 %, 0–2 frames). Holy figures
  get almost none.

## 4. Reverence (holy figures, `holy`)
The AU guard: brows a matching pair, inner brows never below level (except zeal), grief brow kink ≤ 0.35, forehead
lines ≤ 0.25 / 0.4, no nose wrinkle, no upper-lip raise, no smirk, no open laugh, teeth ≤ 0.35. Sorrow on Christ is
earnest and dignified, never helpless; zeal = brows down and level + lips pressed (`holyZeal`) (SEE ALSO 2026-12-24: face-acting/references/EXPRESSION_CATALOGUE.md, row `holyZeal`; the one exception to level brows: at the Temple (Mark 3:5, John 2:17) the preset `holyZeal` knits the brows and He is clearly angry, never a snarl or an open mouth; every other holy face keeps its inner brows at or above level).

## 5. Check at full size AND phone size
`FaceMasterySheet` (old vs new, 12 feelings) is the reference. Every face MCU or closer: does each muscle sign belong
to the feeling? Any grin on a surprise or fear? Any brow kink on a holy face bigger than "earnest"? Run
`npx tsx src/engine/face/qa_face.ts` after changing recipes or timings.

## Additions 2026-12-18 (lead review)
- AU10 is sided now (`'10L'`, `'10R'`): disgust lifts one side of the upper lip more (a sneer). The drawing uses `upperLipSide`.
- `W` is a companion channel, **not** a FACS AU: wet, shining eyes (tears welling). It is used in grief, sadness and held-back tears.
- Disgust adds "bunny lines" (short creases down the sides of the nose) and lifts the nose a little. Holy figures never get them.
