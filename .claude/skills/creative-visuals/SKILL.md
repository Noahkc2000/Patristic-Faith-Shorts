---
name: creative-visuals
description: CHRISTIAN CHANNEL — choose a CREATIVE but instantly clear picture for every line of a script instead of always drawing the literal noun (visual metaphors, examples, comparisons, scale tricks, zoom-throughs, match cuts, morphs, animated diagrams and timelines, kinetic type, running motifs, callbacks, POV, playful-but-reverent inventions). Load it when writing a script's shot table (retention-script §3.6, /engage step 5), before building any scene, whenever the owner says creative, illustrate, metaphor, example, "more interesting", "fun", "not so literal", "boring picture", and in QA of a draft. Gives a 6-step method per line, the ONE-SECOND clarity test, a 60+ technique catalogue, a Scripture-first metaphor bank for Christian topics with reverence notes, a creativity budget per video, a checklist, research with sources, an audit of past videos, and the opt-in Remotion kit in src/creative/ (KineticWords, SplitCompare, TimelineRibbon, ScaleCompare + UnitGrid, ZoomThrough, MorphShape + MorphSwap, Stamp + LayerTag + Callout; QA comp CreativeKitTest).
---

Start with the one-page World Card: .claude/skills/scene-detail/references/WORLD_CARD.md (place, hour, light, camera, things: what to decide, in what order, with which tool).

## WHAT TO DO (ten lines)
1. Say the point of the line in five words: the meaning, not the noun (section 2).
2. Write the literal picture. It is the fallback, and often the right answer.
3. Invent three other pictures with the question list (section 3). Ask the bank first (`python tools/picture_pick.py for "<the line>"`, last section) and look in `references/METAPHOR_BANK.md`: Scripture's own pictures win.
4. Run the one-second test on each (section 4). Drop every one that fails.
5. Pick by the budget in `references/CREATIVITY_BUDGET.md` and read the guard-rails (section 5).
6. Check the board: `python tools/picture_board.py check docs/<video>/animatic.json`.
7. Build the device from the kit (section 6), or as the one planned spectacle (`pro-vfx` section 3b).
8. Take every word on screen from the words kit (section 6b).
9. On the draft: `python tools/qa_text_size.py out/qa/<Comp>_probe.json`, then `references/CHECKLIST.md` by eye on mute.

# Creative visuals — picture the MEANING, in the most interesting way that is still understood at once

> Owner (2026-12-16): *"creative use of illustrations and not always resorting to illustrating EXACTLY what is being said in
> the script but also when necessary sometimes making a different visual that is equally as understood but maybe it's more
> interesting, fun or more."* — enhance, don't rework.

This skill sits ON TOP of the picture ladder in `.claude/skills/shot-design/references/VISUAL_STORYTELLING.md` (literal →
evidence → example → comparison → time made visible → visual metaphor → symbol/motif). The ladder says WHICH KIND of
picture; this skill gives the METHOD to invent the picture, the CATALOGUE of devices, the GUARD-RAILS so cleverness never
costs clarity or reverence, and the CODE that makes each device cheap.

**Order of values (never changes):** truth → reverence → clarity → engagement. A creative picture that is less clear,
less true or less reverent than the literal one LOSES, however fun it is. (Forgive v7: the empty bench + folded cloths was
clever and nobody understood it; the risen Christ at the open tomb was right.)

## 1. Why this works — and the trap (research, plain words; sources in references/RESEARCH.md)
- **Words + a matching picture beat words alone** (Mayer's multimedia principle, median d ≈ 1.35; Paivio's dual coding;
  the picture-superiority effect). The picture must carry the SAME idea as the line.
- **Concrete beats abstract** (concreteness effect; Heath, *Made to Stick*). An abstract word ("grace", "eternal") is the
  line that most needs an invented picture.
- **Comparison teaches** (Gentner's structure mapping): two things side by side, ALIGNED (same framing, same scale) — the
  difference pops out. That is why SplitCompare keeps both panels identical in layout.
- **Signal what matters** (Mayer's signalling: 26 of 28 tests, d ≈ 0.70): one lit word, one stamp, one callout line.
- **THE TRAP — seductive details** (Sundararajan & Adesope 2020, meta-analysis of 58 studies): interesting-but-IRRELEVANT
  pictures LOWER understanding. Coherence (delete what doesn't serve the idea) won 18 of 19 tests, d ≈ 0.86.
  → A creative picture is allowed only when it carries the line's point. Fun that doesn't teach is a seductive detail.
- **Metaphor structure matters** (Phillips & McQuarrie; later tests): two things placed SIDE BY SIDE (juxtaposition) are
  understood more easily than two things FUSED into one hybrid image. → Prefer juxtaposition/comparison; use fusion and
  morphs only when the link is spoken in the same line.
- **Humour that is RELATED to the point helps; unrelated jokes don't** (instructional-humour research is mixed but agrees
  on this). → Light comedy only on animals, props and ordinary people, only in light beats, and it must carry the point.
- **Redundancy:** don't print the whole narrated sentence. Kinetic type = 1–6 words, only when the WORDING is the point.

## 2. The method — for EVERY line, in the shot table (do it on paper before any code)
1. **Say the point in 5 words.** Not the noun — the MEANING ("forgiving costs the forgiver", "the record is late").
2. **Write the literal picture** (rung 1). It is the fallback and often the right answer (first time we meet a person,
   a quote said by its speaker, the payoff when it must be the familiar image).
3. **Brainstorm three non-literal pictures** using the question list (§3) and the catalogue (references/TECHNIQUES.md).
   For a Bible/Christian topic look in the METAPHOR BANK and the picture bank (`tools/picture_pick.py`) first: **Scripture's own pictures beat invented ones** (debt,
   light/dark, seed, door, vine, shepherd, temple, ransom, adoption, washing) — they are true, familiar and the viewer's
   own Bible teaches them.
4. **Run the ONE-SECOND TEST on each** (§4). Drop every one that fails.
5. **Pick by the budget** (references/CREATIVITY_BUDGET.md): where in the structure this line sits (hook / setup / turn /
   answer / payoff), how many creative beats are already used, which device families were used in the last videos.
6. **Write the row:** `line · point · rung + device · the picture · what changes during it (lands ON which word) · labels
   (≤ 4 words) · layer tag if tradition/debated · fallback`. Then build it — with the kit (§6) when a device fits.

## 3. The question list (how to invent the picture)
- **What does it LOOK LIKE when this is true?** Show the consequence, not the noun ("the debt moved onto you" → your
  silver pile shrinks).
- **What would it look like in the viewer's own life?** One modern example (the "you" scene, a calendar on a fridge).
- **What is it LIKE?** A comparison everyone knows — but only if the script says the comparison, or it is Scripture's.
- **What is the OPPOSITE?** Show the other side (split/before-after) — the difference IS the point.
- **How BIG / how LONG / how MANY?** Make the number a picture (UnitGrid, ScaleCompare, TimelineRibbon to scale).
- **Where is it?** Zoom through from a known place to the spot (ZoomThrough, illustrated-maps).
- **What CHANGES?** Make it a transformation (MorphShape/MorphSwap, identical-frame wipe, time-lapse).
- **What did we already show?** Call it back with a NEW angle (motif, refrain picture, the loop).
- **Whose eyes?** POV — the viewer holds the tablet, reads the page, stands at the door.
- **What is the proof?** The page, the word, the find — lit on the spoken word (rung 2, still creative when staged well).

## 4. The ONE-SECOND TEST (pass all five, or go down a rung)
1. **Name it:** on mute, at phone size, could a first-time viewer say what the picture MEANS within ~1 s?
2. **Same idea:** does it carry the line's point (not just its mood)? If you removed the narration, would the picture still
   point the same way?
3. **No new question:** does it raise a question the next line doesn't answer ("why is there a bench?")? Then cut it.
4. **Honest layer:** could anyone mistake it for a historical record or Scripture when it is an illustration, tradition or
   a debated view? → LayerTag (`picture`, `tradition`, `debated`) or choose another picture.
5. **Reverent:** no holy figure mocked, fused, morphed, made a mascot, made funny, or used as a prop for a gag; evil shown
   only as shadow; the cross never a joke.
If a metaphor needs a caption to explain it, it failed — go down a rung (VISUAL_STORYTELLING §2).

## 5. Guard-rails (Christian channel)
- **Clarity beats cleverness.** The message must land (owner). Hook frames and payoff lines use the picture everyone
  already knows (Forgive v7/v8), with the creative device AROUND it, not instead of it.
- **Scripture's pictures first**, then the early Church's, then an invented modern example. Never invent a symbol that
  competes with a biblical one (no "battery" for the Holy Spirit when Scripture gives fire, wind, water, the dove).
- **Trinity:** analogies (water/ice/steam, egg, shamrock, a man who is father/son/husband) are shown only to be REJECTED with
  a reason on screen (FACT_ILLUSTRATION §7). The honest picture is the Gospel scene itself (Jesus' baptism, Matt 28:19).
- **Holy figures** (Christ, the Theotokos, saints, angels): never morphed, never personified objects with faces, never the
  butt of a running gag, no squash/stretch. A device may surround them (a timeline under them, a split beside them).
- **God the Father** is never drawn as a figure; His presence = light from above, a voice card, a hand from a cloud (Style
  Bible §2). The same for "God's view" metaphors: light, never an old man in clouds.
- **Sin, death, hell:** shown symbolically (darkness, a debt, a chain, a door shut) — never gore, never horror faces.
- **Stamps** ("MYTH", "NOT IN MATTHEW") at most once per video, only after the evidence is shown, never on a person, a
  denomination or a verse; aim them at a claim, never at a group of Christians.
- **Debates are shown fairly**: both readings get the same panel size in a SplitCompare; a "ONE VIEW / DEBATED" tag.
- **Numbers honest:** ≈ and the basis ("EACH COIN = 1,000,000 DAYS · MATTHEW 18:24").
- **No crossfades** (zoom-throughs use solid iris windows; before/after uses an identical-frame wipe).
- **Safe zones:** devices sit in the action zone (y 20–58 %), labels off faces, REPLACED 2026-12-24 for the right side and the top (see phone-screen/PHONE_CARD.md "1. WHERE"): nothing in the bottom 22 % / right 15 %.

## 6. The kit (src/creative/, all OPT-IN; QA comp `CreativeKitTest`, 37 s)
| Device | Component | Use it for | Example |
|---|---|---|---|
| Kinetic type | `KineticWords` (pop, drop, grow, tremble, strike + replace, source line) | a line whose WORDING is the point; correcting a myth word | "NOT ~~SOMEDAY~~ → TODAY." + LUKE 23:43 |
| Comparison | `SplitCompare` mode `split` (stack/side, labels, verdict = ≠ VS → ?, focus dim) | either/or, same/different, two readings | ETERNAL LIFE = ETERNAL PUNISHMENT (Matt 25:46) |
| Before/after | `SplitCompare` mode `wipe` (identical frame, light-line sweep) | a change of state | the debt tablet, then wiped clean |
| Time to scale | `TimelineRibbon` (eased window, pins, spans, counting gap bracket, `fmt` for months/days) | dates, "years later", "before that", durations | Tertullian c. 200 → first sun-feast record 354: 154 YEARS EARLIER |
| Big numbers | `UnitGrid` (icons = units, running number, honest key) | thousands, millions, "sixty million days" | 60 coins, EACH COIN = 1,000,000 DAYS |
| Size | `ScaleCompare` (familiar thing first, camera pulls back in stages, tiny items ringed) | how big (ark, temple, Goliath, a talent of silver) | a man → a house → the ark, 300 cubits ≈ 135 m |
| Place / scale-through | `ZoomThrough` (2–4 nested levels, fixed-point zoom, solid iris, no ghosting) | "here", "in a house in Bethlehem", page → verse → word | Judea → Bethlehem → a house (Matt 2:11) |
| Transformation | `MorphShape` (outline morph + `SHAPES`: circle, star, cross, tablet, crown, flame, drop, arch) / `MorphSwap` (turn swap for detailed drawings) | "A becomes / points to B" said in the line | the DEBT tablet → the cross (Col 2:14); gold → a King's crown |
| Signalling | `Stamp`, `LayerTag` (scripture, word, witness, tradition, debated, picture), `Callout` | a verdict; how sure a claim is; "this one" | NOT IN MATTHEW; 'THREE' · EARLY TRADITION; KINGS? |
Every component takes cue times in SECONDS (`at={T.word}` from `tl.at("word")`), accepts `t`, is a pure function of time,
eased (no linear), seeded (no Math.random). Defaults of every older component are untouched.

## 6b. Words in the picture (Ultra T25, 2026-12-20): `docs/research/ULTRA_2026-12/25_WORDS_BUILD.md`
In a NEW video every word drawn in the picture comes from `src/engine/words/WordsKit.tsx`: `VerseCard`, `KeyWord`, `Label`, `Ledger`, `FamilyTree`, `Compare`, `TimeLine`, `MapCallout`. It wins over the type and label pieces in section 6.
- Measure the height of the capitals in the finished picture, never the font size in the code: caption 60 px, key word 60, headline 54, verse 34, label 30, reference 26, note 22.
- A key word and the caption never say the same word at the same time: rest the caption (`quiet`).
- Never more than two fresh things to read besides the caption. A verse card or a ledger row counts as one.
- Give `tl.at(phrase, after)` its `after`: the same words earlier in the script are found first.
- Labels that only just pass the floor look weak. The kit draws them at 39 px.
- Check the draft: `python tools/qa_text_size.py out/qa/<Comp>_probe.json`.

## 7. References
- `references/TECHNIQUES.md` — 64 techniques: one-line example each, when to use, the one-second risk, kit component.
- `references/METAPHOR_BANK.md` — sin, grace, forgiveness, covenant, time, prophecy, the Trinity, the Incarnation, the
  cross, resurrection, the Church, Scripture, prayer, faith, judgment, heaven, church history, debates — Scripture-first
  pictures + reverence notes + what NOT to use.
- `references/CREATIVITY_BUDGET.md` — how many non-literal beats per video and where in the structure.
- `references/CHECKLIST.md` — the per-line and per-video check (planning AND the draft).
- `references/RESEARCH.md` — the evidence with links, what top channels do and what we copy (craft, never their look).
- `references/AUDIT_PAST_VIDEOS.md` — Christmas, Wise men, Hell, Forgive, Unforgivable, Bury, Moment, Joseph: 5–10 lines each
  where a more creative picture would be as clear, with sketches and the kit component to use.
- Owner summary: `docs/research/CREATIVE_VISUALS.md`.

## HONEST LIMITS
- No tool can say whether a picture is understood. The one-second test is done by a person, on mute, at phone size.
- The research is about learning from words and pictures in general. It was not done on Shorts.
- The text checker sees only words drawn with the kit. `KineticWords`, `HookHeadline` and words painted in a set are invisible to it.
- "Readable" in that check means size and place. Contrast against the background is not measured.
- The size floors come from practice, not from a test with viewers.
- The diagrams are flat graphics over the picture. They do not move with the camera.
- `Ledger` rows fit about 24 letters. Longer rows collide and nothing warns.

## The picture bank and the picker (stage 4, 2026-12-25): opt-in, for every NEW Christian video
WHAT: `docs/ideas/picture_bank/` holds 831 entries (about 815 to 820 different pictures): 419 actions, 288 meanings with a
verse, 68 views, 38 time and comparison, 18 humour. Each says what must be in the frame, its risk, its reverence class and what
builds it. WHEN: step 3 of "WHAT TO DO", at the plan, before scene code. WHY: in 17 finished videos (413 lines) 39 % of the
main pictures are the whole person doing it, and 84 % are seen from eye level.

1. `python tools/picture_pick.py for "<the line>" --video <video>`. The LITERAL picture comes first (the fallback, often
   right), then options of different devices. First line of the video: add `--first`.
2. Say who is in the picture. `--holy` when a holy person is. A line that only says "he" or "she" is treated as holy until you
   say `--ordinary` (nobody holy is in this picture). A listed holy name or sad word cannot be switched off.
3. Humour is shown only with BOTH `--tone light` and `--ordinary`. In the beat: `- TONE: light` and `- holy: none`.
4. Nothing fits? The tool matches words, not meaning. Say the point in five plain words, or name subjects:
   `python tools/picture_pick.py for "<the line>" --as gives,grace` (list: `python tools/picture_pick.py subjects`).
5. Run the one-second test (section 4) on your pick, with a person who has not read the script.
6. Write `- PIC: <bank id>` or `- PIC: literal` in the beat's VISUAL field, then
   `python tools/picture_pick.py check docs/<video>/beats.md` (checklist step B2P).
7. When the plan is fixed: `python tools/picture_pick.py log <video>`, so the next video does not open the same way.
The creativity budget, the guard-rails (section 5) and the reverence guard win over any bank entry.

WHAT THE PROOF SHOWED (18 options drawn, each shown alone to an AI viewer with no time limit): 8 carried the point of the line,
8 carried half of it, 2 none of it. Entries that fell short say so in their risk line ("TESTED 2026-12-25").
- People who watch do not say WHAT happened. Show the cause in the same picture, or just before it.
- "From inside a thing" reads as a round hole. Show the thing from outside first.
- A thing on an open palm does not read as big or heavy. Put a second known thing beside it.
- Two panels read as "one against the other". The voice must say what is compared.
- A new VIEW of a plain action is the safe variety (11 of 12 were read). A new SUBJECT is the risky kind.

LIMITS: the guards are word lists and miss what is not on them, so the person who writes `holy: none` answers for it. The verses were
written and checked from memory: read each in a Bible before use. No video has been made with the bank yet.

## The camera of a view picture (stage 5, 2026-12-25)
A VIEW picture from the bank now has a camera. `python tools/picture_pick.py for "<the line>"` prints it as a `CAMERA` line, and
`python tools/camera_pick.py view <id>` prints all of it: size, angle, lens, move, seconds, why, what must come first. It is a
proposal: write your own reason in `docs/<video>/camera_plan.json` (skill shot-design, "The WHEN table and the recipes").
