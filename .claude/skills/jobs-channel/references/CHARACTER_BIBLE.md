# CHARACTER BIBLE — Jobs channel ("Storybook Ink" look)

Goal: characters a child loves and an adult respects; clearly OUR design (the reference channel uses bean heads, dot eyes,
tube limbs and ball hands — we deliberately differ on every one of those).

## 1. The look in one paragraph
Rounded shapes with structure underneath (a soft shape always sits on a clear skeleton: shoulders, hips, knees, hocks).
**Variable ink line** (THINNER since owner 2026-12-13: "make sure the outlines aren't too thick … clean, simple and professional"): outer silhouette ≈ 3.5–4 px (at 1080 wide; `LINE.outer` 3.6), inner lines ≈ 1.8–2 px (`LINE.inner` 1.8); face strokes in Face.tsx thinned to match — never go back to 5–6 px (ONLY where §1b allows), line colour a warm dark umber
`#2A1D14` (never pure black), slightly thicker on the shadow side and under shapes. **Three-tone colour**: base, a cool
coloured shadow (hue shifted toward blue/violet by 10–20°, value −18 %), and a thin warm terminator/rim on the lit edge.
Tiny paper-grain texture (2–3 % opacity) inside fills only. Eyes are the star.

## 1b. LINE ECONOMY — "not puppets" (owner 2026-12-12: "make a lot of the lines on people and animals' arms and legs go
away so they don't look like puppet characters … only minimal lines where they really should go … at appropriate times
when the character is moving … and keep the lines that should be there regardless")
A line inside a character must be one of these FOUR, nothing else:
| Keep (always) | Keep (only while it happens) | NEVER |
|---|---|---|
| the outer silhouette | a limb passing IN FRONT of the body or another limb (arm across the chest, near leg over far leg mid-stride, tail across the body) — the overlap line appears/disappears by itself with the pose | a seam where a limb JOINS the body (shoulder cap circle, hip/leg top line, neck/tail root on animals) |
| real edges: hems, cuffs (ONE hem line), collars, lapels, hooves, eyes, mouth, glasses, the jaw over the neck | a JOINT CREASE on the inside of a bent elbow (fades in 45°→95°) or knee (30°→80°) — gone when the limb is straight | a wrist line (hand pasted on an arm), a knuckle row (fingers pasted on a palm), a paw "slipper" line |
| gaps BETWEEN fingers (lighter 1.9 px `FINGER_LINE`) | | markings drawn as outlined pieces (fox stockings, socks, patches = colour only, soft-faded edge) |
| | | muscle/"hinge" arcs on bodies; a thin dark shading band on a thin limb (reads as a 2nd outline → limb shading `LIMB_SH` 0.5) |
Code: `Part.hide` (src/jobs/rig/Ink.tsx — circle = soft-faded joint, path = hidden inside a shape), `crease()` (Human.tsx),
`sockMark()` (Quadruped.tsx), `FINGER_LINE` (Hand.tsx). New parts must use them: a new limb/prop that JOINS something gets
a `hide` at the join; a new marking is a clipped colour, never an outlined part.

## 2. Humans
| Part | Rule |
|---|---|
| Proportion | MORE REALISTIC since owner 2026-12-13 ("arms, legs and all that"): adults ≈ 5.2–5.5 real heads tall (`heads` 6.1–6.4 with `headK` 1.16 — the head is drawn 1.16 hh tall), elders ≈ 4.9, kids ≈ 4.2 (`heads` 4.6–4.7, headK 1.1); hip joint at ≈ 47 % of the height (legs long), a hanging wrist just below the hip joint and fingertips at mid-thigh; a short visible neck; SLOPED rounded shoulders (no square pads), men ≈ 1.5 heads wide, women ≈ 1.25; relaxed rest arms with a soft elbow and hands touching the outer thigh; standing knees nearly straight (soft knee only) |
| Head | each character gets a DIFFERENT base shape: egg, pear, square-jaw, round, long-oval; no shared template |
| Eyes | vertical ovals with a white sclera, dark iris+pupil, ONE highlight at 10–11 o'clock; upper LID always drawn (it carries mood); brows separate, thick, 3 control points each |
| Nose / mouth | small shapes per character (button, hook, bulb, straight); mouth = 9 shapes (A–H + X, Rhubarb set), lips only as a shape, teeth as one white band, never a tongue |
| Body | torso = a bean that BENDS (spine curve), not a box; hips separate from chest so weight shifts read |
| Arms | tapered (shoulder wider than wrist), a soft elbow bend that always points down/back; never straight tubes; upper arm = forearm length |
| Hands | 4 fingers + thumb in a simplified mitten family: relaxed, open, point, fist, grip (wraps a handle), pinch, palm-up, flat-on-surface. Hand length ≈ 0.75 × face height. NEVER ball hands. |
| Legs / feet | thigh = shin; knees bend forward only; feet have a heel and toe and PLANT (never slide); shoes per job |
| Clothes | job-readable silhouettes (apron, overalls, hi-vis vest, cardigan, lab coat, uniform cap); 1–2 colour blocks + one accent; fabric follows the body; fold/crease lines at a joint ONLY while it bends (§1b) |
| Variety | skin tones across the cast; ages from kids to grandparents; body types thin/round/tall/short; glasses, beards, hairstyles distinct in silhouette |

**Silhouette test**: fill every main character solid black at phone size — each must be recognisable by outline alone.

## 3. Animals (designed by us; anatomy is real, style is ours)
General rules: real joint structure (dogs/horses/oxen stand on toes; the "backward knee" is the ankle/hock; the real knee
is high, near the belly); eyes larger than real but placed correctly for the species (predators forward, prey to the side);
**acting features per species** — ears, tail, brows (we draw a soft brow ridge on animals so they can emote), chest
breathing, weight on legs. Mouths move only when that animal SPEAKS a quoted line.

| Species | Shape language | Our signature (not the reference look) | Acting tools |
|---|---|---|---|
| Dog (farm/guard) | strong rectangle chest, wedge head | a patched coat (cream with one dark ear), a worn leather collar with a brass tag | ears, tail speed/height, head tilt, chest breathing |
| Fox | triangle + S-curve | slate-grey "socks", a white tail tip shaped like a brush stroke, amber eyes with lids | ear angle, tail curl, narrowed lids |
| Donkey | heavy box body, long face | a fluffy forelock, soft grey with a cream muzzle, a dark cross line on the back | ear droop, knee wobble under load, blinks |
| Horse | elegant arcs, deep chest | a glossy coat with a single white blaze, braided mane | head carriage (proud high / ashamed low), nostril flare |
| Ox / cattle | blocky, wide horns | patterned hides (piebald, roan, cream), curved horn shapes all different | head lowering, tail flick, slow blinks |
| Sheep | cloud body on stick legs | each fleece cloud a different silhouette; one black-faced ewe as a recurring "clever" sheep | ears, huddling, jumps |
| Lamb | small cloud, big eyes | knock-kneed, oversized ears | wobble, curiosity tilt |
| Turkey/chicken/goose | teardrop + fan | goose with an orange "scarf" band; hen with speckles | head bobs, feather puff |
| Cat | bean + long tail | tuxedo cat with mismatched socks | tail question-mark, slow blink = trust |
| Crow | sharp diamond | a blue sheen highlight, one tilted feather tuft | head tilts, hops |
| Bear | big pear | honey-brown with a lighter belly patch shaped like a spoon | shoulder roll, sitting slumps |
| Beaver/squirrel/mouse | small pear + tail | oversized front teeth only for beaver; squirrel with a cheek pouch | quick snaps + holds |
| Lion | mane as a ring of tufts | mane in two tones with a darker crown | slow menace, stillness |
| Snake | ribbon of S-curves | olive with a bead pattern, gold eyes with lids | head height, tongue flick (sparingly) |

## 4. Recurring cast (builds the channel's world; viewers spot them)
> **OWNER 2026-12-13: the cast CHANGES PER VIDEO.** Each video gets characters made for its topic, era and job (a Victorian
> lamplighter, a Roman baker, a modern lineworker…), all built from the same rig and style so the channel still looks like
> one world. What stays CONSTANT is the brand, not the people: the rig look (lines, proportions, colours), the narrator voice,
> and **the Watching Owl hidden in every video**. The characters below are now an OPTIONAL stock company — reuse one only
> when he/she genuinely fits the story (e.g. Nell in a "home" mirror), never by default. A character who returns inside one
> SERIES (a Part 2, a series host) keeps the same look across that series. New main characters still get a quick
> turnaround + expression check before use (cheap: same rig, new look file in src/jobs/rig/cast.ts).
- **Nell** — a grandmother who appears in every mirror section at home (cardigan, round glasses, silver bun). Warm moral anchor.
- **Tomo** — a young warehouse worker (hi-vis vest, tall, gentle), the "donkey" type in work mirrors.
- **Mr. Graves** — a manager (navy suit, square jaw, tidy moustache) — never a villain, just busy and blind.
- **Ada & Jun** — two kids, siblings (yellow raincoat / green hoodie) for school mirrors.
- **The Watching Owl** — a small owl hidden in every Short's fable section (on a branch, a barn beam, a shelf). A rewatch
  easter egg and the channel's mascot/avatar. It never speaks.

## 5. Colours (starting palette; tune per story)
Ink `#2A1D14` · warm cream `#F3E6CC` · rust `#B4532A` · olive `#6F7A3A` · sky dusk `#4E5F86` · night navy `#1F2740` ·
barn red `#9C2F23` · honey `#E0A43A` (KEY-WORD / accent colour, also the twist colour in headlines) · mint for modern UI
`#7FC8A9`. Backgrounds ≤ 45 % saturation; the focal character 70–90 %.

## 6. Building them
Rig in `src/jobs/rig/` (new, separate from the Christian `Person` rig): 2-bone IK with limits, the hand library, layered
eyes/lids/brows, Rhubarb mouths, pivots at every joint, a quadruped rig with real leg joints (shoulder–elbow–wrist–toe,
hip–knee–hock–toe). Approve with a **turnaround sheet** (front, 3/4, side, back) and an **expression sheet** (10 faces)
per main character BEFORE any video uses them. Log approvals in `jobs_channel/video_log.md`.
