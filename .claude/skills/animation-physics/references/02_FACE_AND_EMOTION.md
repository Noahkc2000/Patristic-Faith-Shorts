# 02 — The face and the whole-body emotion

An emotion is never only a face. Every emotion below lists what the **brows, eyelids, eyes, mouth, head, body, breath,
hands, skin and timing** do together. Use all of them at the intensity the beat needs (the lowest that reads on a phone).
Muscle names in brackets are FACS Action Units (AU), the scientific code for face movements.

Applies to: Christian channel via `ActingPerson` presets (springs mass 0.5 / stiffness 220 / damping 16; `holy` guard on
Christ, the Theotokos, saints and angels). Stickman via the emotion system in `RIG_ENGINE_SPEC.md`. The Christian channel's
reverence rules always win for holy figures (no snarl, smirk, laugh, terror; inner brows never below level).

---

## Part A — How faces move in time

- REPLACED 2026-12-24 (see face-acting/references/TIMING.md "Tempo (how a preset arrives)"): **Onset → apex → hold → offset.** Genuine emotions: onset 0.3–0.5 s (9–15 f), hold 0.5–4 s, offset slower (0.5–1.5 s).
  Surprise and startle: onset 2–5 f. Sadness: onset 20–30 f, offset very slow. Fake/social smiles: sudden onset, held too
  long, sudden offset — use that timing ONLY when a character is faking.
- REPLACED 2026-12-24 (see face-acting/references/TIMING.md "Flashes (micro-expressions)"): **Micro-expressions** (a true feeling leaking through a mask): 5–15 f (0.17–0.5 s), then the mask returns. Great for a
  liar or someone hiding fear. Use one, not many.
- **Order inside the face:** the eyes and brows change first (2–4 f), the mouth follows, then the head, then the body.
  Exception: disgust starts at the nose and upper lip.
- **Blends.** Real faces mix emotions: the top half shows one (worried brows) while the bottom shows another (a brave
  smile). Transitions pass through an in-between (shock → realisation → grief), never a snap between opposites.
- REPLACED 2026-12-24 (see face-acting/references/FACE_ANATOMY_FACS.md "3. Order and speed"): **Asymmetry** only for contempt, smugness, doubt, a crooked/wry smile, confusion (one brow up). Everything else is
  near-symmetric (2–5 % difference so it's not robotic).
- **Lips are soft.** The mouth corners lead, the lip centre follows 1–2 f later; a mouth opening drops the jaw on an arc
  (jaw rotates down and slightly back, the chin moves back as it opens).

## Part B — Blinks and eyes

- REPLACED 2026-12-24 (see face-acting/references/EYES_AND_SPEECH.md "Blinks"): Rate: calm 8–12 per minute (every 5–7 s); talking 20–25 per minute; anxious/lying 30–50; concentrating/reading 3–8;
  awe/fixation 0–4 (wide eyes that don't blink).
- REPLACED 2026-12-24 (see face-acting/references/EYES_AND_SPEECH.md "Blinks"): Shape: close in 2 f (upper lid drops fast, lower lid rises a hair), closed 1–2 f, open in 3–4 f (slower). Long blinks
  (8–15 f) = tiredness, contempt, sadness, choosing words.
- REPLACED 2026-12-24 (see biomechanical-acting/SKILL.md "1. Facial Muscle Physics & Micro-Expressions (FACS Timing Rules)"; the owner's own number: a blink on a HEAD turn over 20°; 33° is the figure for a jump of the GAZE): Blink on head turns > 30°, at the start of a thought, on shocks (a startle blink at the moment of the stimulus), at
  sentence ends.
- Pupils: dilate (bigger) in the dark, with fear, excitement, love and interest; contract (smaller) in bright light and
  disgust. Highlights stay on the same side (the light side) in both eyes.
- The upper lid covers the top of the iris a little at rest (2–3 mm). Showing white above the iris = fear/surprise.
  Showing white below = shock or a scary stare. Lids lowered to the pupil = tired, bored, sultry, contemptuous.
- Tears: eyes glisten first (brighter highlight, watery lower lid), then tears pool on the lower lid, then a drop runs
  down beside the nose, slows on the cheek. Crying also brings red eye rims and a red nose tip.

## Part C — The emotion recipes (face + body + breath + skin + timing)

### Neutral-attentive (the default, never a frozen mask)
Brows relaxed, lids at the iris top, mouth closed with lips touching softly (or a 1–2 mm gap), jaw relaxed. Head level,
eyes on the speaker/task, blinks 8–12/min, breathing visible, small weight shifts.

### Joy / happiness (genuine "Duchenne" smile)
- Face: cheeks lift (AU6) → lower lids push up and crinkle ("crow's feet"), eyes narrow; lip corners pull up and back (AU12);
  nasolabial folds deepen; a big smile shows the upper teeth; laughter adds the jaw open and the head tipping back.
- Body: chest up and open, shoulders relaxed, more and bigger movements, bounces, faster speed, open palms, may touch others.
- Breath: faster, laughter is rhythmic exhale bursts (4–6 per second) with the shoulders and belly shaking.
- Skin: slight flush.
- Timing: onset 8–12 f, the eyes crinkle 2–3 f AFTER the mouth starts. A smile with no eye crinkle = fake/polite.
- REPLACED 2026-12-24 (see face-acting/SKILL.md "2. The acting rules"; Christ barely smiles: warm eyes and cheeks, the mouth almost level): Holy figures: `warm`/gentle (closed or barely open smile, soft eyes), never a laugh.

### Sadness / grief
- Face: inner brow ends rise and pull together (AU1+4) making an "upside-down V" and horizontal lines in the middle of the
  forehead; upper lids droop; lip corners pull down (AU15); the chin may push up and wrinkle (AU17, the "pout" that comes
  before crying); the lower lip may tremble (a 6–8 Hz shiver, tiny).
- Eyes: look down, unfocused; slow blinks; glistening, then tears.
- Head: down, maybe tilted, sometimes into the hands.
- Body: shoulders round forward, chest sinks, arms hang or hold the self (hugging own arms, hand at the mouth/chest),
  movements slow and small, low energy; sitting down or leaning on something.
- Breath: slow, shaky inhales ("catching"), long sighs; sobbing = jerky inhales (2–3 hitches) and long exhales.
- Skin: red eyes and nose tip, puffy lids after long crying.
- Timing: slow onset (20–30 f), very slow offset. Never snap out of grief.

### Fear
- Face: brows RAISE and pull together (AU1+2+4), the forehead wrinkles in the middle; upper lids raise wide showing white
  above the iris (AU5), lower lids tense (AU7); lips stretch sideways toward the ears (AU20), mouth may drop open; neck
  tendons tighten (platysma).
- Eyes: fixed on the threat, or darting fast to find an escape; pupils dilated.
- Head: pulls back and down, chin tucks; may turn away while the eyes stay on the threat.
- Body: freeze first (2–10 f of stillness), shoulders up, arms in close or up in front of the chest (hands open, fingers
  spread or curled), weight back on the heels, knees bend; then flight: a step back or a turn to run. Trembling (small
  8–12 Hz shake in hands, knees, jaw).
- Breath: a sharp gasp in (2–4 f), then held high, or fast shallow breaths.
- Skin: pale, sweat on the forehead/upper lip.
- Holy figures: `concern` (worried but trusting: inner brows up gently, steady eyes) — never terror.

### Surprise / shock
- Face: brows fly up (AU1+2) making long horizontal forehead lines, lids open wide (AU5), jaw drops (AU26) to a relaxed O
  (not stretched like fear). Lasts only 0.5–1 s, then turns into another emotion (joy, fear, anger, confusion).
- Head: snaps back 3–8 % (a recoil), may pull the chin in.
- Body: a startle — shoulders jump up, hands come up toward the chest, a small step or lean back, a blink at the stimulus.
- Breath: a sharp gasp (inhale 3–5 f).
- Timing: 2–3 f anticipation squash (head dips, lids half-close) ending ON the trigger word, then the face pops open in
  3–5 f, slight overshoot, settle.

### Anger
- Face: brows lower and pull together (AU4) making vertical lines between them; upper lids raise (glare, AU5) and lower
  lids tense (AU7) — a hard, narrow stare; lips press tight and thin (AU23/24) OR open square showing teeth when shouting;
  nostrils flare (AU38); jaw clenched (the jaw muscle bulges).
- Head: forward and down, chin out, eyes up at the target.
- Body: chest forward, shoulders square, weight forward, fists or stiff pointing, sharp quick movements, invading space,
  stomping, slamming.
- Breath: fast, through the nose (nostrils flaring with each breath), big exhales.
- Skin: red flush in the face and neck, swollen neck veins at the peak.
- SEE ALSO 2026-12-24 (face-acting/references/EXPRESSION_CATALOGUE.md, row `holyZeal`; the one exception to level brows: at the Temple (Mark 3:5, John 2:17) the preset `holyZeal` knits the brows and He is clearly angry, never a snarl or an open mouth; every other holy face keeps its inner brows at or above level): Holy figures: righteous anger = level, lowered brows (holy zeal), firm closed mouth, strong decisive body, still
  visibly angry (owner, fig tree review) — never a snarl or bared teeth.

### Disgust
- Face: nose wrinkles (AU9), upper lip raises (AU10) sometimes on one side, lower lip may push out; brows lower; cheeks
  push up making the eyes narrow.
- Head: pulls back and turns away; may shake slightly.
- Body: leans away, a hand up as a barrier, steps back, the hand may cover the nose/mouth; holds the disgusting thing at
  arm's length with a pinch grip (thumb + 2 fingertips), other fingers flared away.
- Breath: holds breath, or a short exhale through the nose ("ugh").
- Timing: starts at the nose and upper lip, 4–6 f onset.

### Contempt / smugness
- Face: ONE lip corner tightens and lifts (AU14 unilateral, the "smirk"); the lids lower a little; the head tilts back so
  the character looks DOWN the nose; one brow may lift.
- Body: weight back, arms folded or hands on hips or in pockets, slow movements, turns slightly away.
- Breath: a short nose exhale "hmph".
- Never on holy figures (→ `stern`).

### Confusion / doubt
- Face: brows knit (AU4) with ONE brow raised higher, the eyes narrow a little, the mouth pulls to one side or purses;
  head tilts 10–15°.
- Body: hand to the chin/neck/back of the head, scratching the head, a slow shrug, the body leans back a little.
- Timing: slow (12–20 f), may switch the tilt side halfway.

### Thinking / concentration
- Face: brows slightly knit, eyes up-and-to-the-side or down (defocused), lips pressed or slightly pursed, maybe biting
  the lip or the tongue in the corner (concentrating on a task).
- Body: hand on chin, finger on lips, tapping, pacing, stillness; blinks drop to 3–8 per minute.
- Realisation ("aha"): the eyes snap back to focus, brows lift, the head rises 2–3 f later, often a finger points up or
  hands open, a breath in.

### Awe / wonder
- Face: brows raised gently, eyes wide and soft (not fearful — the lower lids relaxed), mouth slightly open, jaw slack.
- Head: tilts back and up toward the thing, very slow.
- Body: very still, chest open, arms may drift up or out a little, a slow step forward; goosebumps (in close-up a shiver).
- Breath: a slow, deep inhale, held; then a soft exhale.
- Blinks almost stop. Timing: slow onset (15–25 f), long hold.

### Shame / embarrassment / guilt
- Face: eyes look down and away (AU64), lids lowered, a forced small smile in embarrassment (with lips pressed), or a
  sad mouth in guilt; may bite the lip.
- Head: down and turned aside.
- Body: shrinks — shoulders round, hand to the face/neck/back of the head, crossing arms or legs, fidgeting.
- Skin: blush (cheeks, ears, neck), which spreads over 1–2 s.

### Love / tenderness / compassion
- Face: soft eyes (relaxed lids, slight lower-lid lift), small warm smile, brows relaxed or slightly raised in the middle
  (compassion), head tilt toward the other person.
- Body: leans in, open arms, gentle slow touch (a hand on the shoulder, holding hands), synchronising breathing.
- Eyes linger on the other's face; slow blinks.

### Pain
- Face: brows lower and knit (AU4), eyes squeeze shut (AU6+7, crow's feet), nose wrinkles, upper lip raises, lips pull
  back baring clenched teeth or a grimace (AU20).
- Body: grabs/guards the hurt part, curls around it, stiff careful movements afterwards, limp if a leg.
- Breath: sharp hiss in through the teeth, held, then a slow exhale; groans.

### Exhaustion
- Face: heavy lids, slow long blinks, unfocused eyes, mouth slack or open, brows slightly raised (effort to stay awake).
- Body: slumped, head heavy (nods down and jerks back up when sleepy), arms dangling, feet dragging, leaning on things.
- Breath: slow deep breaths, yawns (a yawn: mouth opens wide over 1–1.5 s, eyes squeeze, head tilts back, arms may
  stretch, then a slow close and a blink).

### Determination / resolve
- Face: brows level and slightly lowered, steady unblinking eyes, mouth set in a firm line, jaw slightly forward.
- Body: chest up, a deep breath in, shoulders squared, fists or a firm grip, a decisive step forward.
- Holy figures: allowed as calm firmness (level brows, never below level at the inner ends).

### Relief
- Face: brows lift then relax, eyes close briefly, a small smile or an open mouth exhale.
- Body: shoulders DROP (the tension leaves), maybe a hand to the chest, sitting down, leaning on something.
- Breath: a long exhale (1–1.5 s), "phew".

### Nervousness / anxiety
- Face: brows slightly up in the middle, lips pressed or bitten, quick glances, swallowing (the throat bobs).
- REPLACED 2026-12-24 (see body-language/references/MANNERISM_LIBRARY.md "Mannerism library (src/engine/motion/Mannerisms.ts)"): Body: fidgeting every 1–3 s (hands rubbing, touching the face/hair/neck, tapping a foot, adjusting clothing),
  weight shifting often, arms protecting the body.
- Breath: shallow, quick, occasional big swallow or sigh. Blinks up to 30–50/min.

### Pride / triumph
- Face: small closed smile, head up, chin raised.
- Body: chest out, arms raised in a V (victory) or hands on hips, expanded posture; a fist pump.

### Prayerful / reverent
- Face: eyes closed or lowered, brows relaxed (slightly raised in the middle for pleading), mouth closed or moving softly
  with the words.
- Head: bowed 15–30°, or raised toward heaven for praise.
- Body: still, breathing slow and deep, hands at the chest/on a surface/raised in orans (file 05).

## Part D — Speech and the mouth
- REPLACED 2026-12-24 (see face-acting/references/EYES_AND_SPEECH.md "Mouth while talking"; still true: only on the character's own words; what changed is HOW: the continuous mouth, never `viseme` as well; since 2026-12-25 `says=` in new videos): Mouths move ONLY on that character's own words (channel rules decide who speaks).
- The jaw leads: open vowels (A, E) drop the jaw; O/U round and push the lips forward; M/B/P close the lips completely
  (and they must close — a missing "M" closure is the most visible lip-sync error); F/V put the lower lip under the top
  teeth; L/TH show the tongue tip behind the teeth.
- Anticipate visemes by 1–2 f (the mouth shapes slightly before the sound).
- Head and brows move WITH speech: small nods on stressed words, brows lift on questions and on emphasised words.
- Between phrases the mouth closes (or rests slightly open) and the character breathes in before the next phrase.

## Part E — Listening and reacting
- Listeners are never statues: they nod every 2–4 s on agreement points, blink, shift weight, glance at what the speaker
  points to, and their face mirrors the speaker's emotion a few frames later at lower intensity.
- Reactions follow the trigger word by 4–8 f; the anticipation micro-pose (4 f, shock 3 f) ends exactly on the word
  (Christian channel: `ActingPerson` does this from the cue time; `REACTION_FOR` maps event → reaction).
- Group reactions ripple: each person 2–6 f apart, different intensities, nobody in sync.
