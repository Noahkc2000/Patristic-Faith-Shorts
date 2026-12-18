# 01 — Hands and fingers (mastery workstream 1, 2026-12-17)

Owner's complaints: hands "too big … not pleasing", hand and arm positions "awkward", finger movement and its physics
"completely correct", and never "mitten" hands.

What was built: **TRUE hands**, an opt-in hand model (`src/characters/HandModel.tsx`). Old videos do not change.
Turn it on per video with `CharacterStyleContext` `handModel: 'true'`. Rules for every video:
`.claude/skills/animation-physics/references/09_HANDS_MASTERY.md`.

---

## 1. What the research says (with sources)

### Size
- An adult hand is about **0.11 of body height** long and about **0.05 of height** wide (breadth ≈ 0.45 × length).
  ANSUR II medians: length 193 mm (men) / 180 mm (women), breadth 88 / 78 mm.
  - Hand anthropometry tables, PMC9225906 — https://pmc.ncbi.nlm.nih.gov/articles/PMC9225906/
  - ANSUR II public data, summarised in "Hand size chart" — https://www.madegooddesigns.com/hand-size-chart/ ;
    data portal https://ph.health.mil (ANSUR II anthropometric database)
- Hand length ≈ face length (chin to hairline); the middle finger ≈ the palm length; artists' guides put the hand at
  about 2/3–3/4 of the head.
  - "Hand anatomy for artists", Anatomy for Sculptors — https://anatomy4sculptors.com/hand-anatomy-for-artists/
  - Powell, "How to draw hands", Envato Tuts+ — https://design.tutsplus.com/
- Our characters have BIG storybook heads (head × 1.12–1.3), so "hand ≈ face" makes hands huge. The body (forearm) is the
  right ruler: a real hand ≈ **0.73 × the forearm**. Our rig's forearm (elbow → cuff) is 76 units, upper arm 98 — the
  98 : 76 ratio matches real arms (1.27), so the forearm is trustworthy.

### Finger shape
- Finger lengths (from the knuckle): thumb 49.5, index 63.9, middle 70.7, ring 65.5, little 53.3 mm
  → index 0.90, ring 0.93, little 0.75 of the middle finger.
  - Anat Cell Biol, finger segment study — https://synapse.koreamed.org/articles/1516087497
- Each finger's three bones are about 50 / 28 / 22 % of its length (Littler / Fibonacci-like ratio; distal + middle ≈
  proximal).
  - J Nat Sci Med 2021 — https://doaj.org/article/95331bf144cd41be9b36472cfdb3530b ; Folia Morphologica 2012
- The knuckles sit on an ARC (middle highest, little lowest), not a straight line (Anatomy for Sculptors, above).

### How fingers move
- **DIP = 2/3 of PIP**: the last finger joint bends about two thirds as much as the middle one (Rijpkema & Girard 1991).
- Joint ranges: MCP about −20…90°, PIP 0…~105°, DIP 0…~70°; range ratio MCP : PIP : DIP ≈ 1 : 2.1 : 1.5;
  1° of PIP ≈ 0.7° of DIP.
  - Wheatland, Wang, Song, O'Sullivan, Jörg, Neff, "State of the Art in Hand and Finger Modeling and Animation"
    (Eurographics STAR 2015) — https://www.cs.ucdavis.edu/~neff/papers/Fingers_STAR_final.pdf
  - Cadaver finger range study, J Hand Microsurgery 2015 — https://link.springer.com/article/10.1007/s11552-015-9739-x
- Resting **cascade**: a relaxed hand curls more toward the little finger. **Tenodesis**: when the wrist bends back
  the relaxed fingers curl; when it bends forward they open.
  - "Tenodesis grasp", Wikipedia — https://en.wikipedia.org/wiki/Tenodesis_grasp ; Eaton Hand — https://www.eatonhand.com/
- The index and little fingers have their own extensors (they can point alone); the ring finger cannot move alone well
  (STAR above).
- Wrist range: flexion ~74°, extension ~67°, radial ~29°, ulnar ~39° (PMC6535937); everyday use needs only about
  60° ext / 54° flex / 40° ulnar / 17° radial (Ryu et al. 1991, Mayo). A strong grip happens with the wrist straight or
  slightly back.
  - https://pmc.ncbi.nlm.nih.gov/articles/PMC6535937/

### Grips
- Napier 1956: every grip is either **power** (object pressed into the palm by the fingers, thumb closing over) or
  **precision** (held between finger and thumb pads). Schlesinger's **hook** grip carries a handle on bent fingers with the
  thumb out of the way. A pen is a dynamic **tripod** (thumb + index pads, resting on the middle finger).
  - Feix, Romero, Schmiedmayer, Dollar, Kragic, "The GRASP Taxonomy of Human Grasp Types" (IEEE THMS 2016) —
    https://www.eng.yale.edu/grablab/pubs/Feix_THMS2016.pdf
  - Cornell ergonomics notes on hand grips (Napier, Cutkosky & Howe) — https://ergo.human.cornell.edu/

### Timing (animation)
- The wrist leads, the fingers follow and settle last ("breaking joints", Williams, *The Animator's Survival Kit*).
- Fingers never all move together ("twinning"). Closing: little finger first; opening: thumb and index lead.
- People notice when the fingers are out of step with the hand by **0.1 s** or more (Jörg et al. 2010, in the STAR above)
  — so the whole finger cascade has to fit in about 0.1–0.15 s.
- 83 % of finger flexion starts at the DIP for index/middle/ring, at the PIP for the little finger (Somia 1998, in the STAR).
- What reads as awkward: hands too big, equal-length fingers, flat fans, straight-board wrists, both hands mirroring,
  four bands along a shaft ("mittens"), the same hand shape for every action.
  - Creative Bloq, "how to draw hands" — https://www.creativebloq.com/

---

## 2. What we measured on our rig

| thing | old hand | real-life rule | TRUE hand |
|---|---|---|---|
| open hand length (wrist → middle tip) | ~99 units = **1.3 × forearm** | 0.73 × forearm | **72 units = 0.95 × forearm** (storybook) |
| relaxed hand length | ~72 | — | ~60 (fingers curled) |
| palm breadth | ~55 + 6.5 ink each side | 0.45 × length | ~0.5 × length (`handStock` 1.3) |
| finger lengths | all nearly equal capsules | 0.90 / 1 / 0.93 / 0.75 | real ratios |
| knuckles | straight row | arc | arc |
| thumb | a capsule beside the fingers | own metacarpal + web on the index side | own metacarpal, web, solved to touch things |
| views | always the back of the hand, flipped | back / edge / palm from the forearm roll | roll 0–180 + pitch |
| shape changes | all fingers at once | staggered 0.1–0.15 s | staggered, wrist leads |

Why 0.95 × forearm and not the real 0.73: we compared 0.85 / 1.0 / 1.15 of a 66-unit base on a man, a woman and Goliath
(`HandMasteryTest` page 2). At the real size the hands look like tiny claws beside the thick tube arms and big heads.
At ~72 units they read clearly at phone size and are still about **a quarter smaller than the old open hand** and a lot
slimmer. `handSize` changes it per video, `trueHand.r.size` per hand.

Why chunkier than life (`handStock` 1.3): our arms are thick tubes with an 8-unit ink line. A palm only 0.45 × its length
looks like a bird's foot next to them. `handStock` widens the palm and thickens the fingers (never longer). 1 = anatomical.

---

## 3. What was built (all opt-in)

- `src/characters/HandModel.tsx`
  - a little 3D hand skeleton (knuckle arc, finger lengths and bone ratios from §1, a thumb with its own metacarpal);
  - every finger is MCP → PIP → DIP with DIP = 2/3 PIP and joint limits;
  - forearm **roll** (0 back of the hand, 90 thumb edge, 180 palm) and **pitch** (fingers toward the camera), wrist
    **flex** and **deviation**;
  - 14 shapes: relaxed, open, fan, point, fist, grip, tripod, pinch, bless (IC XC), pray, cup, palmUp, hook, rest —
    every old hand name still works (`trueKind` maps them);
  - the **grip solver** wraps the fingers round a cylinder of the given diameter (`gripD`); the thumb is solved onto its
    target (finger pad, finger tip, over the fingers);
  - the held prop sits **between** the far fingers and the near fingers (two layers, like real life);
  - **two line weights**: full outline on the outside, thin lines between fingers — so edge views never turn into a black
    clump and fingers always read separately (no mittens);
  - the thumb tucks behind the palm edge in back views and lies in front in palm views;
  - **tenodesis** + seeded idle finger life on free hands (no `Math.random`);
  - timed `plan` of shapes with the **finger stagger** (closing: little → index, thumb last; opening: thumb + index
    first with a small fan overshoot; the wrist leads by one frame; 5 frames per digit, 1 frame apart);
  - `<TrueHand>` for close-ups and inserts.
- `src/characters/Person.tsx` — `CharacterStyleContext` gets `handModel: 'true'`, `handSize`, `handStock`; `<Person>` gets
  `trueHand={{l: {...}, r: {...}}}` (kind, roll, pitch, flex, dev, gripD, curl, plan, life, size, slender, stock).
  With `handModel` off nothing changes.
- QA comps (in `src/Root.tsx`): `HandMasteryTest` (pages 0–3: old vs new for every action, size options, finger timing)
  and `HandMasteryShapes` (every shape large; the roll sweep).
- `tools/stills_jobs.mjs` — many stills from one bundle.

---

## 4. Before / after (stills, all looked at full size)

- Old vs new, actions: `out/mastery/hands/final/p0-0000.png` (rest, point, offer, stop, fist, staff),
  `out/mastery/hands/final/p1-0000.png` (reed pen, bucket, blessing, praying, hand on a shoulder, woman offering)
- Size options: `out/mastery/hands/final/p2-0000.png`; crops `out/mastery/hands/v7/crop_sizes.png`
- Shapes + roll sweep: `out/mastery/hands/final/shapes-0000.png`, `out/mastery/hands/final/roll-0000.png`
- Finger timing film strips + live hand: `out/mastery/hands/final/p3-0017.png`, `out/mastery/hands/v11/live_sheet.png`

What changed, in plain words: hands are about a quarter smaller and slimmer; every finger has its own length and reads
as its own finger; a hanging hand shows its thumb edge (as in real life) instead of a flat back; an offering hand shows
its palm; praying hands point up with the fingers together; a fist and a staff grip show the curled finger row with the
thumb across; fingers close little-finger first and open thumb-first instead of all at once.

Pixel check (option OFF): `GoliathVideo` frame 400 and `HandDefinitionTest` frame 0 were rendered before any change
(`out/mastery/hands/base/`) and after (`out/mastery/hands/pixcheck/`): **mean absolute difference 0.0, max 0** on both.

## 5. Not done yet / limits
- The bucket (hook) and staff hands are readable but small at full-body size; on close shots they look right.
- Hands are still 2D drawings of a 3D skeleton: no shading of the palm by the key light (brightness only, by design).
- The `bless` shape at small size reads as "two fingers up"; check it at full size on every blessing shot.
- Finger timing is built for shape changes inside one hand; contact solving with a second hand (a handshake, hands
  clasped) is still done by choosing targets by hand.
