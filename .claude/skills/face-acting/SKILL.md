---
name: face-acting
description: Christian channel only — professional FACIAL ACTING for every character close enough to read a face (MCU and closer, or any face ≥ ~90 px tall on the 1080×1920 frame). Load it before writing ANY face cue, whenever a script beat has a feeling that is more than one plain word (doubt turning to belief, hope held back, guilt, temptation resisted, betrayal, awe), whenever the owner says faces, expressions, "blank", "stiff", "looks the same", "emotion doesn't read", and in pre-render QA of faces. Gives the 55-preset FACS performance layer (`performance=` on ActingPerson / CharacterRig), beats (swallow, sigh, double take, brow flash…), micro-expression flashes, eye-acting look tracks, the holy-figure mapping, timing tables, phone-size rules and the face checklist. NOT for the Jobs, Hard to Fathom (3D) or Stickman channels.
---

# Face acting — "the face thinks before it moves"

The rig already had good eyes and a clean beard. What it could NOT do was the half of acting that lives in
**asymmetry and the lower face**: a smile on one side only, lips pressed to hold a feeling back, a chin pushed up
against tears, a one-eye squint of doubt, a fear mouth pulled wide. Without those, "smug", "skeptical", "guarded
hope" and "guilty" all collapsed into "sleepy" or "blank" (audit 2026-12-16: Dan's smug + Maya's skepticism in
XmVideo). This skill adds them as an **opt-in layer**: old videos render pixel-identical (checked: EngineTest,
EyeTurnTest, FaceHairTest clean, XmVideo frames 20/75/400/1100).

## 1. How to use it (code)

```tsx
<CharacterRig look={PETER} t={t} holy={false}
  performance={[
    [-1, 'listening'],                 // state before the scene starts
    [T.word('really') - 0.1, 'doubtful'],
    [T.word('really') + 0.3, 'thinkBeat'],      // a BEAT layered on top (eyes off, lips work, back)
    [T.word('risen'), 'dawningRealization'],
    [T.word('risen') + 1.4, 'flash:guardedHope', 0.8],   // 5-frame micro-expression, intensity 0.8
    [T.word('Lord'), 'worship'],
  ]} />
```

- `performance` replaces `acting` (if both are given, `performance` wins). Any old `Emotion`/`Expression` name
  also works as a cue, so you can mix.
- Cue = `[seconds, name, intensity?]`. Names: a **preset** (state, holds until the next), a **beat** (one-shot,
  layered), or `flash:<preset>` (a 1/6-s micro-expression that leaks and is gone).
- Object form adds an **eye track** and the lead time:
  `performance={{cues, look: [[1.2, [0.4, 0]], [2.0, [0, 0.1], 0.6]], lead: 5}}` — look cue = `[sec, [x, y],
  headFollow?]` (eyes move in 3 frames, the head follows ~10 frames later, a blink on big jumps).
  `lead` = frames the face changes BEFORE the cue (default 5; 2 for `snap` tempo) — the face reacts before the
  line, never after it.
- `holy` on Christ, the Theotokos, saints, angels: every preset is mapped to its holy version (`holy` column of the
  catalogue) and then `guardHoly()` enforces the reverence guard (inner brows never below level except the
  owner-approved zeal brows, no open-mouth smile, no one-sided smirk, no sneer, cheeks and squint capped).
- Sequences you'll use a lot: `...SEQ.doubtfulThenConvinced(t)`, `shockToGrief`, `griefToHope`,
  `temptedThenResolute`, `listenThenRealize`, `betrayalTake`, `reluctantYes`.
- Pure maths: `performanceAt(t, fps, input, {holy, facing, seed})` → the full frame (for QA or custom rigs).
- Low-level: `FaceParams.x` (`FaceX`) on `<Person face=…>` — `cornerL/R, press, chin, jawX, funnel, stretch,
  nasolabial, cheekL/R, squintL/R, lidL/R, knit, wet`. Only use directly for a one-off; presets are tuned.

Files: `src/engine/FacePerformance.tsx` (engine + presets), `src/characters/Person.tsx` (`FaceX`, `mouthX`,
`faceFolds`), `src/engine/FacialActingController.tsx` (`performance` prop), QA: compositions **FaceActingSheet**
(10 pages: every preset on a bearded man, a woman, a child and Christ) and **FaceActingDemo** (300 frames, four
sequences moving).

## 2. The acting rules (what makes a face look "top channel")

1. **Think → feel → act** (Ed Hooks). Before a big face, show the thought: eyes leave the partner
   (`thinkBeat`, a look cue down/aside), THEN the feeling arrives. Discovery = `dawningRealization` (slow), not
   `shock` (fast). Pick the tempo by the emotion: sadness slow, surprise/fear/anger fast (Recio 2013).
2. **Eyes lead, face follows, body last.** Built in (channel offsets: eyes −3 f, brows −1, lids 0, mouth +2,
   head +3, body +6). Never hand-key everything on the same frame.
3. **Anticipation.** Each preset has one (`inhale`, `blink`, `dip`, `squash`, `freeze`). Don't add a second.
4. **Asymmetry sells thought.** Doubt, contempt, guarded hope, reluctant agreement, bittersweet = one side.
   Pure symmetry only for shock, terror, worship, open joy.
5. **Mixed feelings are the money shots.** `bittersweet` (smile + grief brows), `guardedHope` (smile held by a
   lip press), `suppressedGrief` (chin up, lips pressed, wet eyes), `resistingTemptation` (eyes shut, jaw set).
   One per video, on the turn of the story.
6. **Micro-expressions are rare.** A `flash:` is the truth leaking for 5 frames (≈ 1/6 s). Use it at most twice
   per video, only where the script says someone hides a feeling. Never on holy figures.
7. **Hold, then breathe.** After an expression lands, hold 25–60 frames with life (blinks, darts, breath) — the
   "ma". Changing faces every word is mugging.
8. **Listeners act.** Default `listening`, then a small reaction (nod, brow flash, swallow) on the speaker's key
   word, never a big face that steals the line.
9. **Blinks mean something.** A blink on a cut of thought, a double blink on disbelief, NO blinks in terror or
   locked focus (`noBlink` idle), a slow blink for peace.
10. **Holy figures**: Christ barely smiles (warm eyes and cheeks, mouth almost level); sorrow is earnest, not
    helpless; zeal = level hard brows + firm mouth. The guard wins over any preset.

## 3. Phone readability (see references/PHONE_READABILITY.md)

At phone size the brows, lids and head angle carry everything; a bearded man's mouth is nearly invisible — act
him with brows, lids, head pitch/tilt and breath. Raised brows can vanish under a mantle or fringe: check the
`impressed` / `wideEyedWonder` / `terror` frames of veiled women and children at full size. Faces under ~60 px
tall: use the body + head and a big preset only (shock, joy, grief, terror); no subtle presets in wide shots.

## 4. Workflow per scene

1. Mark each character's emotional beats on the word timings (`T.word`). Pick presets from the catalogue
   (`references/EXPRESSION_CATALOGUE.md`), max ~1 change per 1.5 s per character.
2. Write the cues + a look track for the main speaker and every listener in shot.
3. Render 3–5 stills at the beats + one at phone size; run `references/CHECKLIST.md`.
4. Log owner feedback on faces in `.claude/skills/apostolic-shorts/LESSONS.md`.

References: `RESEARCH.md` (sources), `EXPRESSION_CATALOGUE.md` (generated by `npx tsx tools/face_catalogue.ts`),
`TIMING.md`, `PHONE_READABILITY.md`, `CHECKLIST.md`. Owner summary: `docs/research/FACE_ACTING.md`.

## 2026-12-18 PRO UPGRADE — face engines (opt-in)
`src/engine/face/` (report `docs/research/2026-12-18_UPGRADE/02_FACE.md`): `makeFaceLife({...}).at(t)` → spread `rigFlags`. It gives blinks shaped by emotion (fewer when focused, one at turns > 20°), conversational gaze (look away at phrase starts and back at phrase ends; eyes lead the head 2–4 f), breath before phrases, coarticulated visemes (`refineCues`, `auditVisemes`: M/B/P closed ≥ 2 f, no 1-frame flicker) and listener backchannels (`backchannelCues`). `EmotionSpace` has 26 Bible emotions (`fearOfGod`, `repentance`, `worship`, `betrayal`, `holyZeal`…) blended in VAD space with the holy guard. Self-test `npx tsx src/engine/face/qa_face.ts`; QA comp `FaceUpgradeTest`.

## 2026-12-17 MASTERY 3/7 — muscles (FACS action units), eyes and speech (opt-in)
**Two people talking, or a face that carries a turning point (Ultra T11, 2026-12-19):** read
`references/STORY_BEATS_AND_CONVERSATION.md` first: `conversation()` builds every face in a talk from who says which
words, and the 14 story beats give a feeling its steps (thinking beat, flicker, face, settle).

Read `references/FACE_ANATOMY_FACS.md` (which muscles make each feeling, the skin signs, the order and speed, the holy
guard) and `references/EYES_AND_SPEECH.md` (saccades, lid follows eye, blinks that close fully, the smooth talking
mouth, eyebrow flash + nod on stressed words, listeners) before any face MCU or closer. Turn it on with
`makeFaceLife({…, mouth: {cues, mode: 'continuous'}, au: {seed, until, cues: [[-1, 'serene'], [T.x, 'grief', 0.8]], emphasis: {words}}})`
(no `viseme` prop), or for an old FacePerformance face just the new drawing: `facePost={(f) => masteryRender(f)}`.
Code `src/engine/face/AUFace.ts`; QA comps `FaceMasterySheet` (old vs new, 12 feelings) and `FaceMasteryTest`
(talking + listening); research `docs/research/MASTERY_2026-12/03_FACES.md`.
