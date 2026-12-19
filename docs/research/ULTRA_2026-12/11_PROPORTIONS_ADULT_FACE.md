# 11 — Proportions and an adult face option (Ultra T07)

Date: 2026-12-19. Status: BUILT, opt-in, waiting for the owner's PICK. Nothing changes for old or new videos until then.
Pick sheet: composition `ProportionTest` (pages 0–3); pictures in `out/ultra/t07/final/proportions_page0…3.png`.

## 1. What the research says (short)

- **Heads tall.** In cartoon design a figure of 3 heads or fewer reads as cute and young; from about 5 heads it reads as
  grown-up; a real adult is about 7.5 heads. Our storybook figure measures **2.44 heads**.
- **The "baby schema"** (Lorenz; tested on real faces by Glocker et al. 2009): a round face, high forehead, large eyes, a small
  nose and mouth read as a baby and pull a "take care of it" feeling. The opposite set (narrower face, smaller eyes, a larger
  nose) reads as older.
- **Face layout.** An adult's eyes sit halfway down the head; a child's features sit lower, and a child's eyes are larger,
  rounder and farther apart. Our eyes already sit at the middle of the head: the child signals in our faces are the eye SIZE,
  the round outline, the dot nose and the blush.

So two things make our people read young: the 2.4-head body and the round, big-eyed, rosy face. Both are part of the
signature look, so the fix is a dial, not a redesign.

## 2. What was built

| Piece | Where | What it does |
|---|---|---|
| Proportion bundles | `src/characters/Proportions.ts` `PROPORTIONS` | `grown` 2.8 heads, `adult` 3.2, `tall` 3.7 (and `storybook` = today). One number (heads tall) sets the head size, face length, neck, shoulder width, arm thickness, hand and foot size together. |
| Same height | `fit` in each bundle, applied by `LampRig` | The figure stands exactly as tall as before (752 units = 1.88 m at 400 units per metre), so scenes keep their layout. |
| The rig reads it | `CharacterStyleContext.proportion` in `Person.tsx` | head scale and stretch, neck, `build`, arm widths, true-hand length, feet. Christ's forward locks now follow the head size. |
| The switch | `<LampstandStyle proportion="grown">` | one word per video. |
| Adult face | `adultFace(look, {soft})` | eyes 14 % smaller (same storybook style), no blush, face 5 % longer, brows a little heavier, smile 30 % smaller, dot nose → drawn nose (men), and a new jaw shade (`face.jaw`) that narrows the round face to a jaw and chin. `soft` for women and youths: small nose kept, lighter jaw. |
| Measurements | `measure(bundle)` | heads tall, shoulders against head width, hand against head height, face size against today. |

Measured (after `fit`):

| Bundle | Heads tall | Face size vs today | Shoulders / head width | Hand / head height |
|---|---|---|---|---|
| storybook (today) | 2.44 | 100 % | 0.92 | 0.27 |
| grown | 2.80 | 87 % | 1.09 | 0.32 |
| adult | 3.20 | 75 % | 1.24 | 0.37 |
| tall | 3.70 | 65 % | 1.39 | 0.43 |

## 3. How to use it (after the owner picks)

```tsx
<LampstandStyle proportion="grown">                       // every figure inside
  <LampRig look={adultFace(lampLook(PETER_GOSPEL))} … />
  <LampRig look={adultFace(lampLook(GALILEAN_WOMAN), {soft: true})} … />
</LampstandStyle>
```

## 4. Proof

- Golden frames: PASS, 64 identical, 0 changed (finished videos untouched). `ProportionTest` added to the list.
- Rig audit on pages 2 and 3: 0 FAIL. Finger counter: PASS. Code check: PASS.
- Page 3 checks headwear (veil, klobuk, crested helmet, turban), long beards, long hair, a blessing, prayer, pointing, raised
  arms and a turned figure at the `adult` setting: all hold.

## 5. My recommendation, and the honest trade-off

- **`grown` + the adult face** is the safe step: clearly the same cast, clearly less toy-like, and faces lose only 13 % of
  their size. Mantles and veils still sit on the shoulders.
- **`adult`** reads properly grown-up, but faces are a quarter smaller at the same framing (smaller faces cost emotion on a
  phone, so medium shots would need to be a little closer), and a woman's mantle becomes more of a hood.
- **`tall`**: head lines become visibly thinner than body lines, and the robe looks bulky. Shown for comparison only.
- The adult face alone (page 1, middle column) already removes most of the "kiddish" feel in close-ups without touching bodies.

## 6. Limits

- The head's ink lines scale with the head, so they get thinner than the body's as the head shrinks (`tall` shows it).
- A mantle's hanging ends shorten with the head; at `adult` and `tall` they no longer cover the shoulders.
- Named poses and scene hand targets are in the storybook body's coordinates; with a slimmer body a few hands sit a little
  farther from the body. Check each scene with the rig audit.
- No child bundle yet (a child is the opposite direction: bigger head, shorter limbs). That is T08.

## 7. Sources

- Glocker et al. 2009, "Baby Schema in Infant Faces Induces Cuteness Perception and Motivation for Caretaking in Adults"
  (Ethology): https://repository.upenn.edu/entities/publication/2bfa14b1-140d-43bc-94ac-6dbffa99194a
- Heads-tall conventions in cartooning (3 or fewer = young, more than 5 = mature, real adult about 7.5):
  https://www.oreilly.com/library/view/cartooning-character-design/9781560109679/xhtml/ch09.html and
  https://wikipedia.com/wiki/Body_proportion
- Children's against adults' face layout: https://oreilly.com/library/view/drawing-faces/9781560100027/xhtml/ch04.html
These are design conventions and one perception study, not laws; the pick is the owner's eye.
