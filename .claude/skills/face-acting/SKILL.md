---
name: face-acting
description: Christian channel only — professional FACIAL ACTING for every character close enough to read a face (MCU and closer, or any face ≥ ~90 px tall on the 1080×1920 frame). Load it before writing ANY face cue, whenever a script beat has a feeling that is more than one plain word (doubt turning to belief, hope held back, guilt, temptation resisted, betrayal, awe), whenever the owner says faces, expressions, "blank", "stiff", "looks the same", "emotion doesn't read", and in pre-render QA of faces. Gives the 55-preset FACS performance layer (`performance=` on ActingPerson / CharacterRig), beats (swallow, sigh, double take, brow flash…), micro-expression flashes, eye-acting look tracks, the holy-figure mapping, timing tables, phone-size rules and the face checklist. NOT for the Jobs, Hard to Fathom (3D) or Stickman channels.
---

# Face acting — "the face thinks before it moves"

## WHAT TO DO (ten lines)
1. Two people talking: open references/STORY_BEATS_AND_CONVERSATION.md and use `conversation()`.
2. Mark each person's beats on the words; at most one change per 1.5 s. (section 4)
3. Decide: a feeling he BRINGS lands on the word; a REACTION lands about 0.2 s after the END of the word that causes it.
4. Pick the preset from references/EXPRESSION_CATALOGUE.md. (section 4)
5. Write the cues and a look track for the speaker and every listener. A look that matters turns the HEAD. (section 4)
6. Pass `holy` on holy figures. (section 1)
7. Speech in a new video: `says={makePhonemeMouth(...)}` on the LampRig; never also `viseme`. (the last section, "The mouth on the sound")
8. Render 3 to 5 stills at the beats and one at phone size; run references/CHECKLIST.md. (section 4)
9. Run `npx tsx src/engine/face/qa_face.ts`.
10. Log the owner's notes in `.claude/skills/apostolic-shorts/LESSONS.md`. (section 4)

On every draft with a person, walk the one-page people card: `.claude/skills/animation-physics/references/PEOPLE_CARD.md`.
A rule written in several skills has ONE owner: `animation-physics/SKILL.md` "Who owns which rule (2026-12-24)".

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
  SEE ALSO 2026-12-24 (face-acting/references/STORY_BEATS_AND_CONVERSATION.md "4. Where the beat lands"; a REACTION to something lands about 0.2 s after the END of the word that causes it): `lead` = frames the face changes BEFORE the cue (default 5; 2 for `snap` tempo) — the face reacts before the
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
    helpless; zeal = level hard brows + firm mouth (SEE ALSO 2026-12-24: face-acting/references/EXPRESSION_CATALOGUE.md, row `holyZeal`; the one exception to level brows: at the Temple (Mark 3:5, John 2:17) the preset `holyZeal` knits the brows and He is clearly angry, never a snarl or an open mouth; every other holy face keeps its inner brows at or above level). The guard wins over any preset.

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

## Where a person looks (2026-12-24)
**The head carries the look.** A viewer reads another person's EYE direction only on the face he is watching (within about
4 degrees of where he looks); HEAD direction is read everywhere in the picture (Loomis and others, Perception 37, 2008;
strong). Our own lessons already said it ("pupils alone are invisible", Nicholas build). So: a look that matters is shown
with `turn`, `pitch` or `tilt`; listeners and background people look with the head; an eye-only glance is for the face
that the shot is about. Eyes on the lens only when the person speaks to the viewer: `python tools/qa_acting.py` prints the
share as A6 EYES ON THE LENS (WARN over 60 %).

**Eyes that show where they look** (`<LampstandStyle gaze="read">`, `gazeLook: 'read'`; OFF until the owner's yes). People
read a look from the DARK part of the eye against the light part (Ricciardelli and others, Cognition 77, 2000; strong), and
our eye is one dark oval with nothing light beside it. With the switch, a clear look aside or up (the scene's `aim` or
`lookX` / `lookY` of 0.2 or more) slides the dark eye inside its outline and opens a sliver of white on the other side;
a look down brings the upper lid down a little instead. Straight ahead nothing changes. Never on blind eyes, and no white
in an eye that is two fifths shut or more, from either lid (a grieving or half-shut eye, and an eye that a felt smile
narrows, stay as they are; a warm smile still shows the look). Sheet: comp `PeopleUpgradeSheet` pages 0 and 5. LIMITS: with the
head still, a side look with white can read as a sly side-eye, so turn the head too when the look matters; the white
changes the eye the owner chose on 2026-11-30, but only while a person looks aside; nobody has watched it in motion.

**Listeners.** A listener repeats the slow part of the speaker's head movement, smaller, about 18 frames later, and nods
small and quick about a fifth of the listening time (a speaker: a tenth). What builds contact is that each nod is tied to
what the speaker is doing at that moment: never loop a nod (Hale and others 2020; Gratch and others 2007; strong).
`conversation()` does not do this by itself yet: key the nods to the speaker's stressed words by hand.

**The talking mouth, finer than our old rule.** Inside a sentence the mouth leads the sound by 1 to 2 frames; after a
silence by 4 to 6. No mouth shape lasts under 3 frames at 30 fps. At the end of a phrase the mouth stays open 2 to 3 frames
into the silence, unless the phrase ends in M, P or B (Schwartz and Savariaux 2014; Aneja and Li 2019; strong). The
lip-sync data is not filtered this way yet.

## HONEST LIMITS
- A bearded man's mouth is almost invisible on a phone; act with brows, lids and head. (references/PHONE_READABILITY.md)
- Veils and fringes hide raised brows and forehead lines.
- Small signs (corner lifts, cheek folds, a lip press) do not carry in a medium shot or wider.
- A face under about 60 px carries only the big expressions.
- A correct one-frame eye jump may be flagged by `qa_motion.py` as M4. (references/EYES_AND_SPEECH.md)
- Beats of human weakness play at 60 % on a holy figure. (references/STORY_BEATS_AND_CONVERSATION.md)
- No study we could find tests a solid dark cartoon eye. The gaze findings are carried over from real eyes by reasoning.

## Between two face cues the face must not die (life stage, 2026-12-25)
A typed face cue is a moment. Measured: between two cues our faces stood completely still for 43 % to 79 % of a video
(in one video a face did not change for 124 frames). The life plan (`shotLife` -> `alive=`, skill apostolic-shorts,
"People who are alive") fills the time between cues: lids, small brow moves, a look away and back, the answer to what
is said. Your typed cue still wins at its moment. Rules that came out of the blind checks:
- Resting eyes are OPEN. Under a life plan nothing narrows the eyes of an ordinary person except a blink (a named
  prayer or grief may lower the lids). A thought is shown by the brow, a glance and the head. An old person gets age
  lines, not narrow eyes. Half-shut lids were the fault that made a blind reviewer prefer the
  old Christ; it took three rounds to repair.
- A holy face: whole soft blinks only, no half blink, no blink on His own words, no forehead lines, no teeth.
  Type `serene`, `warm` or `compassion`; never `joy`, `smirk` or `contempt`.
  Never take a still or a thumbnail from a blink frame: a face caught mid-blink reads as sleepy or sneering.
- A listener's mouth stays shut. No feeling you add to a listener may part the lips.

## The mouth on the sound (stage 3, 2026-12-25): every NEW video, every person whose own words are heard
Measured on the finished videos: the three newest (Daniel, Cana, Furnace) opened the mouth "in the middle of each caption
word". The mouths ran 1 to 4.5 frames late, flickered (8 to 17 one-frame shapes a line), and in Cana a mouth flapped for
15 frames before the voice, because a caption word can begin long before its sound. The older Rhubarb mouths were mostly within
a frame. So: NEVER make a mouth from caption word times (`visemeAt(t, from, to)` is the old way; it stays in the finished
videos and goes into no new one).

THE WAY NOW (opt-in, per speaker, per line):
1. Make the sound track once per voice file (free, on this PC, no key):
   `python tools/mouth_track.py <voice.mp3 or .wav> <words.json> --out src/data/<video>_phones.json`
   It names every word it could not place ("spread" = a guess): look at those on a strip. It WARNS and exits 1 when the words
   do not seem to belong to the recording: then check both files first. Hard names: `tools/mouth_words.json`.
   Re-run it whenever the voice file is re-cut (Goliath's mouths ran 4 frames late because its cue file was made for an
   older recording).
2. In the scene, one line of one speaker:
   `import {makePhonemeMouth, type PhoneTrack} from '../engine/face/PhonemeMouth';`
   `const S = makePhonemeMouth(phones as unknown as PhoneTrack, {from: <first sound>, to: <last sound>});`   (once, outside the component)
   `<LampRig ... says={S} />`   (several lines of the same person: `says={[S1, S2]}`)
   `from` / `to` are seconds of the RECORDING and must hold the WHOLE quote, first word to last. Do NOT also pass
   `viseme` or `talking`. Everyone else gets nothing and stays shut.
3. Styles: `style: 'calm' | 'plain' | 'strong'` (a shout, a scoff: 'strong'). A figure with `holy` on the rig gets the small
   calm mouth whatever the line asks: lips that part, never teeth, no grin, never wide or round. Pass `holy: true` to
   `makePhonemeMouth` too: the shapes are then made small from the start, not cut down.
4. TEETH ARE OFF in this mouth. `teeth: true` on a line draws the upper teeth on F V S Z; a blind reviewer called them
   "a stark white sliver". Do not use it without the owner's yes.
5. Check every draft with a talking mouth (checklist step E2M):
   `GL=angle node tools/probe_scene.mjs <Comp> --every 1 --scale 0.2 --out out/qa/life/<Comp>_probe.json`
   `python tools/qa_mouth.py out/qa/life/<Comp>_probe.json --phones src/data/<video>_phones.json --name <video> --json out/qa/mouth/<video>_mouth.json --strip out/qa/mouth/<video>_strip.png --video <draft.mp4>`
   (Run the probe without `--every 1` and it proves nothing about mouths.) Read the RESULT line: a written report is not a pass.
   It fails a line that is late (over 1 frame), early (over 3), does not follow the sounds, opens over 3.75 frames
   before the first sound, is still open over 5 frames after the last, has open lips on M B P, never shuts in a pause, has a
   one-frame shape, talks in silence, is shorter than its quote, or runs on into the narrator's words after it (give
   `to` the time of the quote's LAST sound). A row "LOOK: a quoted line is heard and no mouth
   speaks it" means: people are in the picture while a quote plays; if the speaker is one of them, the mouth must move.
   Then LOOK at the strip: every frame of the mouth with its sound under it. The check cannot hear, and neither can you:
   say so in the delivery ("I looked at frames, I did not listen"), and never write that a mouth matches "exactly".

What it does, so nobody types it by hand: shut on M B P for two frames at least; a narrow tucked mouth on F V; round
and narrow for OO, W, OH, starting early; T D N K G L take the lips of the vowel beside them, and T D N dip the jaw
between two vowels (the beat of the word); a stressed vowel opens wider and a loud one wider still; the mouth runs
25 ms early; it opens two frames before the first sound of a phrase, is shut within three frames of the last, and is
shut in a pause of four frames or more; no one-frame shapes.
The table is ONE file for the rig and the check: `src/data/mouth_shapes.json`.

Limits, said plainly: the aligner (PocketSphinx) has no published accuracy figure. Checked on 54 S and SH sounds found in
the recording itself: about half a frame off, worst 3.8 frames; vowels were not checked that way. Measured on three finished
clips, dark mouth against the sound: the old mouths 1.5 frames late (fit 0.21), the new half a frame early (0.63).
Three blind reviewers each picked this mouth over the old one on the same six test lines; the last one
would ship it "with small faults": a run of small sounds ("-ne until", "even if He") is one small shape for 10 to 13
frames, and some loud short vowels stay small. Look for both on the strip; `style: 'strong'` or `amount` helps a shout. A holy mouth is small on purpose and may be hard to see at phone size in a full-figure shot:
give a holy speaker a closer shot for the line, never a bigger mouth. Rhubarb mouths (`viseme` from a cue file made
for THIS recording) are still allowed; they are mostly on the sound within a frame but swap whole drawings.
