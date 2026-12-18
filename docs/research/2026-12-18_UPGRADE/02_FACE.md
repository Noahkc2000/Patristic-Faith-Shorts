# 02 — FACES: eyes, blinks, gaze, lip sync, breath, listening and continuous emotion (Christian channel)

*Track T2 of the 2026-12-18 upgrade. Christian channel (Lampstand) only. Everything built here is OPT-IN, lives in
`src/engine/face/`, and changes nothing in any existing video (no existing file was edited).*

## 0. In plain English (for the owner)

- **What was already good:** our faces already have 55 carefully built expressions (FacePerformance), a reverence guard that keeps
  Christ and the saints dignified, beards that show the lips, and eyes that narrow correctly when a head turns.
- **What made faces feel "animated" instead of "alive":** the parts *between* the expressions. Eyes blinked on a random timer that
  never changed (not faster when talking, not slower in awe), the eyes darted to random spots instead of doing what people really
  do in a conversation (look away when starting to speak, look back when finishing), mouths snapped from shape to shape instead of
  flowing, nobody took a breath before speaking, and listeners nodded on a clock instead of in the speaker's pauses.
- **What I built:** six small "engines" that do those in-between things the way research on real people measures them, plus a test
  video (`FaceUpgradeTest`) that shows four faces using them together. Nothing changes until a scene chooses to use them.
- **Holy figures:** every new engine has a "holy" switch: fewer, slower blinks, longer calm looks, a gentler mouth, and every
  emotion is passed through the reverence guard (Christ can be grieved by betrayal, but never sneer, panic or laugh).
- **What you will notice in the next video that uses it:** the speaker looks away as he starts a thought and back at the person
  as he lands it; blinks come at the ends of sentences and on big eye movements; lips close properly on M/B/P and round *before*
  an "oo"; the chest fills just before each sentence; the listener nods in the pauses and blinks with the speaker.

## 1. Audit — what we have (file references)

| Area | What exists | Verdict | Where |
|---|---|---|---|
| Expression library | 55 FACS-based presets with tempo, anticipation, idle, holy mapping; 14 beats; sequences | **Strong** — keep | `src/engine/FacePerformance.tsx` (PERF, BEATS, SEQ, TEMPO) |
| Reverence guard | `guardHoly` + per-preset `holy` substitutes; controller `holy` flag | **Strong** | `FacePerformance.tsx`, `FacialActingController.tsx` |
| Channel stagger | eyes −3 f, brows −1, lids 0, mouth +2, head +3, body +6 | **Mostly right; one error** — cheek raise (AU6, Duchenne crinkle) sits in the *lids* group (0) so it leads the smile; research (Krumhuber; RESEARCH.md) says the crinkle FOLLOWS the mouth by 2–3 f | `FacePerformance.tsx:287` |
| Blinks | THREE separate models: Person's periodic symmetric sine (~0.13 s, fixed period), `CinematicLife.blinkAt` (uniform 2.5–5 s, 2 close/3 open), `useBiomechanics.scheduledBlink` (90–150 f) | **Wrong/missing** — rate never depends on talking/listening/reading/awe; no blinks at phrase ends, on big gaze shifts, or entrained to a speaker; uniform (not skewed) intervals; no closing-faster-than-opening in Person | `src/characters/Person.tsx`, `src/engine/CinematicLife.ts`, `src/hooks/useBiomechanics.ts` |
| Rig blink bug | CharacterRig's slow/shock blinks read `acting` cues only; with `performance=` the cues are `[[-1,'neutral']]`, so a performed `grief`/`shock` never gets slow/double blinks | **Bug** (patch P3) | `src/engine/CharacterRig.tsx:145, 199–202` |
| Saccades / gaze | `dartAt` (0.6–1.5 s random), `saccadeAt` (25–60 f holds, 0.5 px overshoot), FacePerformance look tracks (eyes → head) | **Partial** — random spots, no conversational role (who looks where when speaking/listening), no amplitude-dependent duration, no head share by size of the look, no VOR (eyes counter-rotate as the head arrives), lids don't follow vertical gaze, no vergence | `CinematicLife.ts`, `useBiomechanics.ts`, `FacePerformance.tsx` |
| Lip sync | Rhubarb A–H,X → `viseme` prop; Person swaps the drawn mouth instantly; the viseme overrides the emotion's mouth | **Missing craft** — no coarticulation, no anticipation of rounding, no minimum holds (1-frame flickers), no guaranteed MBP closure, no loudness scaling, emotion lost while talking | `tools/lipsync.sh`, `Person.tsx` (`viseme`) |
| Lip-sync QA | `qa_lipsync.py` regex-matches specific old looks; checks who moves, not how | **Outdated** (patch P6) | `tools/qa_lipsync.py` |
| Breathing | constant sinusoid (`breathDepth`, `breathPeriod`) | **Missing** — no pre-speech inhale, no deflate through a phrase, no sighs/gasps/held breath | `Person.tsx:2004`, `RigLife` |
| Listening | timer nods (CinematicLife / BodyActions idle) | **Missing** — not keyed to the speaker's pauses, stress, questions or emotion | — |
| Continuous emotion | discrete presets + crossfades | **Missing** — no blends ("70 % grief + 30 % hope"), no valence/arousal space, no arousal-dependent attack speed | — |
| Jaw from audio | `useFacialPhysics` jaw from voice RMS | Good for non-Rhubarb use; keep | `src/hooks/useFacialPhysics.ts` |
| Docs | `EXPRESSION_CATALOGUE.md` beat table prints rows "0".."13" | **Bug** — `tools/face_catalogue.ts:18` uses `Object.keys(BEATS)` on an array (patch P5) | `tools/face_catalogue.ts` |
| Pupils | presets SHRINK pupils for terror/awe | **Deliberate stylisation, document it** — physiology says arousal dilates (Bradley 2008, already in RESEARCH.md); small pupils read as "shocked" in our storybook style. Keep, but never use pupil size as the ONLY cue | `FacePerformance.tsx` |

## 2. Research (numbers + sources)

### 2.1 Blinks
- **Rate depends on activity:** 17/min at rest, **26/min in conversation**, **4.5/min reading** (Bentivoglio et al. 1997) — https://pubmed.ncbi.nlm.nih.gov/9399231/
- **Shape:** the lid closes 40–47 % faster than it opens — https://pubmed.ncbi.nlm.nih.gov/18565090/ ; ~0.10 s closing vs ~0.21 s opening — https://link.springer.com/doi/10.1007/s00417-007-0611-8 → at 30 fps: close 2–3 f, open 4–6 f (our BlinkModel; matches biomechanical-acting's "2–3 / 4–6").
- **Gaze-evoked blinks:** the orbicularis fires with 97 % of gaze shifts > 33° and head turns > 17° (Evinger et al. 1994) — https://researchconnect.stonybrook.edu/en/publications/not-looking-while-leaping-the-linkage-of-blinking-and-saccadic-ga/ ; https://sites.pitt.edu/~neg8/rajimages/pdf/EBR-11-0590R1.pdf
- **Blinks at breakpoints:** viewers blink together at implicit pauses in a story (Nakano 2009) — https://pmc.ncbi.nlm.nih.gov/articles/PMC2817301 ; listeners blink **0.25–0.5 s after the speaker's blink at pauses** (Nakano & Kitazawa 2010) — https://link.springer.com/doi/10.1007/s00221-010-2387-z
- Lid follows vertical gaze; lid saccades accompany eye saccades (Becker & Fuchs 1988) — https://pmc.ncbi.nlm.nih.gov/articles/PMC2342921/

### 2.2 Saccades and eye–head coordination
- **Main sequence:** duration ≈ 2.2 ms/° × amplitude + 21 ms (a 10° saccade ≈ 43 ms = 1–2 frames) — https://arxiv.org/pdf/1906.07183
- Under ~20–25° the head barely moves; the eye rarely goes past ~35° in the orbit; the head starts 20–40 ms after the eye, then the **VOR** turns the eye back as the head arrives so gaze stays on target — https://pmc.ncbi.nlm.nih.gov/articles/PMC2276249 ; https://pmc.ncbi.nlm.nih.gov/articles/PMC3191847
- Large shifts undershoot (~90 %) and are finished by a small corrective saccade 100–200 ms later (main-sequence literature above).

### 2.3 Gaze in conversation
- **Kendon 1967:** > 70 % of utterances begin with the speaker looking AWAY and end looking AT the listener; listeners look at the speaker more than speakers look at listeners (Argyle & Cook). Later work (Beattie 1978; Rossano) shows it varies by activity, so we use it as a tendency, not a rule — https://www.eva.mpg.de/documents/Wiley-Blackwell/Rossano_Gaze_Handbook-of-conversation-analysis_2012_1658279.pdf
- Real face-to-face: mutual face gaze ~60 % of the time in bouts of ~2.2 s; true eye contact much lower, but it is PERCEIVED as ~70 % (Rogers et al. 2018) — https://pmc.ncbi.nlm.nih.gov/articles/PMC5844880
- Thinking/recall = gaze aversion (Glenberg 1998, already in face-acting RESEARCH.md).

### 2.4 Lip sync
- Rhubarb's own shape set and tweens (A/B→C→D, C/D→E→F), anticipation example, extended shapes G H X — https://github.com/DanielSWolf/rhubarb-lip-sync
- **Coarticulation:** each sound's lip gesture is a dominance function that spreads into its neighbours (Cohen & Massaro 1993); bilabials RESIST coarticulation (the lips must close) — https://typeset.io/pdf/modeling-coarticulation-in-synthetic-visual-speech-1w9dxjg5or.pdf ; https://core.ac.uk/download/50351424.pdf
- **JALI (SIGGRAPH 2016):** two independent axes, JAw and LIp, plus loudness controls openness — https://dgp.toronto.edu/~elf/JALISIG16.pdf ; viseme onset leads audio by ~120 ms in VisemeNet — https://arxiv.org/pdf/1805.09488.pdf → we shift cues 1.5 f early and round lips ~110 ms ahead.

### 2.5 Breathing, listening, mimicry
- Speech breathing: a quick inhale (9–19 % of the cycle) right before a phrase, a slow exhale through it; inhale depth tracks utterance length only modestly — https://www.frontiersin.org/articles/10.3389/fpsyg.2017.00708/full ; https://pure.mpg.de/pubman/item/item_2057962_5/component/file_2058089/Breathing_and_speech_planning_.pdf
- **Backchannels:** listeners nod/“mm” ~700 ms after a low-pitch region ≥ 110 ms near phrase ends (Ward & Tsukahara 2000) — https://www.cs.utep.edu/nigel/abstracts/jprag00.html
- **Facial mimicry:** listeners copy a seen expression within ~500 ms, unconsciously (Dimberg et al. 2000) — https://pubmed.ncbi.nlm.nih.gov/11228851/

### 2.6 Emotion space and FACS
- FACS prototypes: happiness 6+12, sadness 1+4+15, surprise 1+2+5B+26, fear 1+2+4+5+7+20+26, anger 4+5+7+23 — https://en.wikipedia.org/wiki/Facial_Action_Coding_System (variants: https://pmc.ncbi.nlm.nih.gov/articles/PMC4443734 , https://pmc.ncbi.nlm.nih.gov/articles/PMC7264164)
- Valence–arousal circumplex (Russell 1980) and PAD/VAD (Mehrabian) — https://pdodds.w3.uvm.edu/research/papers/others/1980/russell1980a.pdf ; https://en.wikipedia.org/wiki/PAD_emotional_state_model . No published numeric table matches our 55 presets, so **the VAD positions in `EmotionSpace.ts` are my estimates** (documented in the file).
- High-arousal expressions arrive fast (a few frames), low-arousal ones slowly (Recio; Krumhuber — in face-acting RESEARCH.md) → attack 26 f (calm) … 4 f (terror).

### 2.7 How studios do it
- **The Last of Us Part II:** a dedicated eye system (saccades, lid–gaze coupling, wet line) and FACS-driven faces — https://blog.playstation.com/2020/08/28/the-story-behind-the-last-of-us-part-iis-staggeringly-realistic-in-game-character-facial-animation/ ; https://80.lv/articles/realistic-character-facial-animation-in-the-last-of-us-part-ii/ ; https://kotaku.com/so-much-work-went-into-the-last-of-us-part-iis-eyes-1845162613
- **Spider-Verse:** animated "on twos" with drawn face lines for readability (good for our stylised look: hold expressions, avoid mushy in-betweens) — https://www.cartoonbrew.com/feature-film/if-its-not-broke-break-it-sony-imageworks-renegade-approach-to-spider-man-into-the-spider-verse-167321.html ; https://beforesandafters.com/2024/01/10/giving-spider-man-across-the-spider-verse-that-crucial-hand-made-quality/
- **Arcane:** animators film their own reference for every acting beat — https://80.lv/articles/fortiche-animator-shows-how-references-for-arcane-were-made/ (we already have `/act-it-out`).

### 2.8 Note for T5 (gesture / body track): biblical grief and repentance gestures
Faces alone under-sell biblical grief. Scripture's grief is bodily: **tearing the garment** (Gen 37:34; 2 Sam 13:31; Matt 26:65 — the High Priest's is formal outrage, not grief), **sackcloth and ashes / dust on the head** (Job 2:12; Neh 9:1), **beating the breast** (the tax collector, Luke 18:13; the crowd at the cross, Luke 23:48), **falling on the face** (fear of God: Ezek 1:28; Rev 1:17), **lifting the eyes / not lifting them** (Luke 18:13 vs John 17:1). Pair the face tables below with these body beats.

## 3. EMOTION → AU → rig numbers (26 Bible-relevant emotions)

Generated from the code (`npx tsx src/engine/face/qa_face.ts --table`), so it always matches what renders. "human blend" = the
mix of our existing presets; "holy blend" = what a holy figure gets (then `guardHoly`). Rig numbers: brows inner/outer (negative = up),
lid closure, pupil, mouth width/curve/open, lip press, cheek raise, eye wetness, head pitch (negative = up).

| emotion | FACS (action units) | human blend | holy blend (then guardHoly) | resulting rig numbers (human, intensity 1) | Scripture moment | body / breath / timing |
|---|---|---|---|---|---|---|
| `awe` | AU1+2+5 (soft), AU25/26 lips parted; blinks almost stop | quietAwe 0.80 + wideEyedWonder 0.20 | quietAwe 1.00 | brows in/out -15/-10 · lid 0.02 · pupil 11.9 · mouth w13 c-1 o5 · press 0.00 cheek 0.03 wet 0.24 · head pitch -0.36 | the shepherds at the angel (Luke 2:9) | held breath, then a slow deep inhale; head tips back; stillness |
| `wonder` | AU1+2+5+25(+18 round "ooh") | wideEyedWonder 0.55 + quietAwe 0.45 | quietAwe 0.70 + warmJoy 0.30 | brows in/out -16/-11 · lid 0.01 · pupil 11.7 · mouth w12 c-0 o6 · press 0.00 cheek 0.08 wet 0.14 · head pitch -0.29 | the crowd at the loaves (John 6:14) | rise onto the toes, lean in; children bounce slightly |
| `fearOfGod` | AU1+2 with AU4 light (reverent fear), lids lowered, mouth closed; NOT AU20 (terror) | quietAwe 0.50 + soberConcern 0.30 + repentantPrayer 0.20 | quietAwe 0.60 + holyAuthority 0.40 | brows in/out -13/-3 · lid 0.23 · pupil 13.2 · mouth w14 c-2 o3 · press 0.15 cheek 0.00 wet 0.15 · head pitch -0.07 | Isaiah: "Woe is me" (Isa 6:5); Peter: "Depart from me" (Luke 5:8) | head bows, knees give, slow careful breath — awe, not panic |
| `terror` | AU1+2+4+5+7+20+26 (Ekman fear prototype) | terror 0.80 + dread 0.20 | soberConcern 1.00 | brows in/out -19/-3 · lid 0.00 · pupil 9.0 · mouth w22 c-6 o13 · press 0.00 cheek 0.00 wet 0.00 · head pitch 0.00 | the guards at the tomb "became like dead men" (Matt 28:4) | freeze 2–10 f, recoil, shiver, fast shallow breath; no blinks |
| `grief` | AU1+4+15 (+17 chin), tears; Darwin's grief muscles | openGrief 0.55 + suppressedGrief 0.45 | quietSorrow 0.60 + compassion 0.40 | brows in/out -18/8 · lid 0.41 · pupil 14.0 · mouth w17 c-9 o3 · press 0.34 cheek 0.00 wet 0.93 · head pitch 0.37 | Jesus wept (John 11:35) — holy version; Mary at the tomb (John 20:11) | slow onset 20–30 f, shoulders round, shaky inhales, never snap out |
| `repentance` | AU1+4 (knit, raised inner), AU43 eyes closing/lowered, AU24 press, AU17 | repentantPrayer 0.45 + ashamed 0.30 + suppressedGrief 0.25 | quietSorrow 1.00 | brows in/out -12/5 · lid 0.65 · pupil 14.2 · mouth w15 c-4 o0 · press 0.49 cheek 0.00 wet 0.21 · head pitch 0.49 | Peter weeps bitterly (Luke 22:62); the tax collector (Luke 18:13) | head bowed, chest sinks, a sob-catch in the breath; turns away from people, toward God |
| `shame` | AU54 head down + AU64 eyes down, AU24, flush | ashamed 0.85 + guilty 0.15 | quietSorrow 1.00 | brows in/out -11/6 · lid 0.51 · pupil 13.0 · mouth w14 c-6 o0 · press 0.56 cheek 0.00 wet 0.00 · head pitch 0.50 | Adam hiding (Gen 3:10); the woman caught (John 8:9) | shrinks, can't meet the gaze, blush spreads over 1–2 s |
| `guilt` | AU24 + gaze aversion + darting (no AU6) | guilty 0.80 + anxiousWorry 0.20 | soberConcern 1.00 | brows in/out -10/4 · lid 0.26 · pupil 13.0 · mouth w15 c-4 o0 · press 0.58 cheek 0.00 wet 0.00 · head pitch 0.16 | Judas at the supper, "Is it I?" (Matt 26:25) | swallows, fidgets, blinks up to 30–50/min |
| `compassion` | AU1 (+4 light), soft lids, AU24 light, wet eyes | compassion 0.80 + sorrowfulGaze 0.20 | compassion 0.80 + sorrowfulGaze 0.20 | brows in/out -12/2 · lid 0.18 · pupil 14.0 · mouth w17 c0 o0 · press 0.25 cheek 0.00 wet 0.35 · head pitch 0.06 | "He had compassion on them" (Mark 6:34); the father runs (Luke 15:20) | leans in, head tilts toward the other, slow blinks, a reaching hand |
| `holyAnger` | holy: AU4 knit with LEVEL inner ends (zeal brows), AU7, AU24 press, AU17; never AU9/10 snarl, never open shout | indignant 0.50 + resolute 0.50 | holyZeal 1.00 | brows in/out 7/-1 · lid 0.22 · pupil 13.3 · mouth w20 c-5 o3 · press 0.35 cheek 0.00 wet 0.00 · head pitch 0.04 | the Temple cleansing (John 2:15–17); "with anger, grieved at their hardness" (Mark 3:5) | upright, decisive, nostrils flare; strong but never wild |
| `doubt` | unilateral AU2 (one brow up) + AU4 other side, unilateral AU7, AU14 one-sided | skepticalSquint 0.50 + doubtful 0.50 | pondering 0.60 + curious 0.40 | brows in/out -11/-7 · lid 0.22 · pupil 13.8 · mouth w16 c-3 o0 · press 0.45 cheek 0.00 wet 0.00 · head pitch 0.08 | Thomas: "Unless I see…" (John 20:25) | head draws back, weight on the back foot, arms may fold |
| `confusion` | AU4 + one-sided AU1+2, AU7 one eye, mouth to one side | puzzled 0.70 + thinking 0.30 | curious 0.60 + pondering 0.40 | brows in/out -14/-9 · lid 0.15 · pupil 13.3 · mouth w15 c-3 o0 · press 0.33 cheek 0.00 wet 0.00 · head pitch -0.11 | Nicodemus: "How can these things be?" (John 3:9) | head tilt 10–15°, hand to chin, slow |
| `recognition` | freeze → AU1+2+5 widen → AU6+12 arrives slowly; wet eyes | dawningRealization 0.45 + gratitude 0.30 + dawningHope 0.25 | dawningRealization 0.50 + warmJoy 0.50 | brows in/out -13/-6 · lid 0.05 · pupil 13.2 · mouth w15 c2 o3 · press 0.00 cheek 0.20 wet 0.34 · head pitch -0.08 | Emmaus: "their eyes were opened" (Luke 24:31); "Rabboni!" (John 20:16) | stillness, a held breath, then the head lifts and the breath releases |
| `relief` | AU1 release, AU43 brief close, AU25 exhale | relief 1.00 | relief 0.60 + serenePeace 0.40 | brows in/out -10/4 · lid 0.30 · pupil 14.0 · mouth w19 c4 o3 · press 0.00 cheek 0.15 wet 0.00 · head pitch 0.12 | the disciples when the storm stills (Mark 4:39–41, after the fear) | shoulders DROP, long exhale 1–1.5 s |
| `joy` | AU6+12 (Duchenne) (+25 for humans); crow's feet | warmJoy 0.60 + radiantJoy 0.40 | warmJoy 1.00 | brows in/out -10/-4 · lid 0.10 · pupil 15.0 · mouth w22 c11 o4 · press 0.00 cheek 0.67 wet 0.00 · head pitch -0.13 | the women "with fear and great joy" (Matt 28:8) | chest up, buoyant; eyes crinkle 2–3 f after the mouth starts |
| `longing` | AU1 (raised inner brows) + soft AU12 attempt + wet eyes; eyes up and far | pleading 0.35 + quietSorrow 0.30 + dawningHope 0.35 | sorrowfulGaze 0.50 + compassion 0.50 | brows in/out -15/-3 · lid 0.14 · pupil 13.3 · mouth w15 c-1 o3 · press 0.09 cheek 0.10 wet 0.51 · head pitch -0.11 | Simeon waiting for the consolation of Israel (Luke 2:25); "How long, O Lord?" (Ps 13:1) | slow breath, gaze to the distance, stillness |
| `hope` | AU1+2 light + AU12 starting (one side first) | guardedHope 0.50 + dawningHope 0.50 | dawningHope 0.60 + serenePeace 0.40 | brows in/out -11/-2 · lid 0.09 · pupil 13.5 · mouth w17 c2 o2 · press 0.17 cheek 0.17 wet 0.17 · head pitch -0.18 | the woman touching the hem (Mark 5:28) | head lifts, an inhale, lean toward |
| `determination` | AU4 level + AU7 + AU17+24 (set jaw) | resolute 0.70 + steeled 0.30 | holyAuthority 0.60 + resolute 0.40 | brows in/out 5/4 · lid 0.26 · pupil 14.0 · mouth w18 c-4 o0 · press 0.74 cheek 0.00 wet 0.00 · head pitch 0.09 | He "set His face to go to Jerusalem" (Luke 9:51) | deep breath first, chest up, a decisive step |
| `exhaustion` | AU43 heavy lids, AU41, slack AU25/26, under-eye shadow | weary 1.00 | weary 0.70 + serenePeace 0.30 | brows in/out -8/3 · lid 0.55 · pupil 14.0 · mouth w16 c-4 o3 · press 0.00 cheek 0.00 wet 0.00 · head pitch 0.30 | Elijah under the broom tree (1 Kgs 19:4); Jesus asleep in the boat (Mark 4:38) | slumped, long slow breaths, long blinks |
| `betrayal` | snap AU1+2+5 → AU1+4 + AU15 uneven + wet | betrayed 0.70 + suppressedGrief 0.30 | sorrowfulGaze 1.00 | brows in/out -18/5 · lid 0.10 · pupil 12.6 · mouth w15 c-5 o3 · press 0.22 cheek 0.00 wet 0.68 · head pitch 0.12 | "Judas, would you betray the Son of Man with a kiss?" (Luke 22:48) — holy version | recoil, then the shoulders fall |
| `temptationResisted` | AU43 eyes squeezed/turned away, AU4, AU24 hard press, AU17 | resistingTemptation 0.70 + resolute 0.30 | holyAuthority 0.70 + resolute 0.30 | brows in/out 5/3 · lid 0.56 · pupil 14.0 · mouth w17 c-4 o0 · press 0.84 cheek 0.00 wet 0.00 · head pitch 0.23 | Joseph flees (Gen 39:12); Christ in the wilderness (Matt 4:10) — holy version | head turns away from the object, a breath held then released, a step back |
| `temptation` | unilateral AU12 + heavy lids (AU43 light) + gaze fixed on the object | tempted 1.00 | holyAuthority 1.00 | brows in/out -4/-8 · lid 0.36 · pupil 13.0 · mouth w17 c2 o2 · press 0.00 cheek 0.10 wet 0.00 · head pitch 0.06 | Eve and the fruit (Gen 3:6); David on the roof (2 Sam 11:2); Judas's coins | leans toward it, swallows |
| `worship` | soft AU1+2, light AU6, lids soft (never cutting the lifted pupils), wet | worship 1.00 | worship 1.00 | brows in/out -13/-3 · lid 0.10 · pupil 14.0 · mouth w15 c3 o0 · press 0.00 cheek 0.20 wet 0.35 · head pitch -0.45 | the Magi fall down and worship (Matt 2:11) | very slow breath, kneeling, head lifted or bowed |
| `peace` | neutral brows, lids at rest, faintest AU6+12 | serenePeace 1.00 | serenePeace 1.00 | brows in/out -4/-1 · lid 0.32 · pupil 15.0 · mouth w16 c5 o0 · press 0.00 cheek 0.12 wet 0.00 · head pitch 0.00 | "Peace be with you" (John 20:19) | slow breath, almost no movement, slow blinks |
| `humility` | AU1 light, AU43 lowered lids, AU54 head down, closed soft mouth | repentantPrayer 0.30 + tender 0.30 + serenePeace 0.40 | serenePeace 0.60 + tender 0.40 | brows in/out -7/1 · lid 0.48 · pupil 15.0 · mouth w16 c2 o0 · press 0.12 cheek 0.14 wet 0.00 · head pitch 0.23 | the Theotokos: "Behold the handmaid of the Lord" (Luke 1:38) | head bowed, hands still, quiet breath |
| `forgiveness` | AU1 soft, AU6+12 gentle, wet eyes | forgiving 0.80 + compassion 0.20 | forgiving 0.80 + compassion 0.20 | brows in/out -9/0 · lid 0.21 · pupil 14.8 · mouth w17 c3 o0 · press 0.05 cheek 0.20 wet 0.31 · head pitch 0.09 | "Father, forgive them" (Luke 23:34); "Neither do I condemn you" (John 8:11) | a small nod, an open hand, slow exhale |
| `anguish` | AU4 knit with near-level inner brows + AU1 light, AU7, AU24, sweat (Luke 22:44); earnest, strong — never helpless puppy brows | steeled 0.40 + suppressedGrief 0.40 + pleading 0.20 | steeled 0.40 + suppressedGrief 0.40 + pleading 0.20 | brows in/out -8/3 · lid 0.25 · pupil 13.8 · mouth w17 c-5 o1 · press 0.64 cheek 0.00 wet 0.46 · head pitch 0.07 | Gethsemane (Luke 22:42–44) — holy version | kneeling, effortful breath, forehead may sweat |
| `scorn` | unilateral AU14 + AU12 one side, head back, lids heavy | contempt 0.60 + smugPride 0.40 | holyAuthority 1.00 | brows in/out -6/-9 · lid 0.43 · pupil 14.0 · mouth w16 c0 o0 · press 0.31 cheek 0.05 wet 0.00 · head pitch -0.31 | the rulers scoffing at the cross (Luke 23:35) — villains only | weight back, arms folded, a nose exhale |

Reading notes: `fearOfGod` and `terror` are deliberately different — reverent fear bows the head with lowered lids and a closed mouth;
terror stretches the lips (AU20) and freezes the blink. `holyAnger` is the ONLY entry where a holy figure's inner brows may come down
(level, never a V). `betrayal` on Christ becomes grieved love (lids heavy, mouth closed), never bitterness.

## 4. What was built (all new, all opt-in)

| File | What it does | Key numbers |
|---|---|---|
| `src/engine/face/faceMath.ts` | seeded hash randoms (uniform, normal, log-normal), 1-D noise, easing, `phrasesOf(words)` | never unseeded randoms |
| `src/engine/face/BlinkModel.ts` | 13 blink modes (rest, speaking, listening, reading, focus, anxious, awe, terror, grief, tired, prayer, contempt, peace); log-normal intervals; phrase-end blinks; gaze-evoked blinks; listener entrainment; head-turn blinks; hold-open windows; manual half/double/slow; refractory 0.3 s; mode changes redraw the interval; max gap 6 s except stares | close 2–3 f, open 4–6 f; slow 4/2/8; long 3/6/7 |
| `src/engine/face/GazeEngine.ts` | conversational gaze: attend / listen / speak / think / recall / scan / stare / down; face triangle fixations; Kendon look-away at phrase starts and return at ends; main-sequence durations; undershoot + corrective; head share by amplitude; VOR; ±35° orbit limit; lid follows vertical gaze; vergence; reports shifts to BlinkModel | 10° ≈ 43 ms; head eased 200 + 4·deg ms |
| `src/engine/face/EmotionSpace.ts` | VAD position for every preset; 26 Bible emotions as preset blends with AUs, Scripture moment and body notes; `emotionState(spec)` for a name, a blend or a VAD point; `makeEmotionTrack` with arousal-scaled attack (26 → 4 f), overshoot, release and the channel stagger; holy guard | |
| `src/engine/face/Coarticulation.ts` | refines Rhubarb cues (1.5 f early, MBP ≥ 2 f, flicker merge, C/E tweens only when there is room), audits cues, and a continuous jaw/lip mouth (dominance blending, rounding ~110 ms ahead, bilabial resistance, loudness) applied ON TOP of the emotion face | |
| `src/engine/face/Breath.ts` | calm/peace/talk/effort/fear/grief/tired/awe/anger breathing; pre-speech inhale 0.3–0.6 s with parted lips; deflate through the phrase; sighs, gasps, held breath | |
| `src/engine/face/Backchannel.ts` | listener cues from the speaker's word timings: nods 0.2–0.5 s after phrase ends, think beats on questions, brow flashes on stress, mirrored emotion at 45 % (holy 35 %) 0.3–0.6 s later, nothing still > 4 s; `pausesForBlinks`; `rippleCues` for crowds | |
| `src/engine/face/FaceLife.ts` | one call wiring everything into the props ActingPerson/CharacterRig already take (`aim`, `turn`, `pitch`, `tilt`, `headAdd`, `life`, `facePost`) + `rigFlags` so the rig's own blinks/darts/breath switch off | |
| `src/engine/face/qa_face.ts` | 33 numeric checks (rates, shapes, gaze physics, lip closures, breath, backchannel spacing, holy guard) | `npx tsx src/engine/face/qa_face.ts` |
| `src/engine/face/FaceUpgradeTest.tsx` | QA comp, 300 f: speaker (Joseph VO), listener, Christ emotion track, child Bible-emotion sweep, HUD with blink ticks, viseme, breath curve, time cursor | |

### 4.1 Use in a scene (speaker + listener)

```tsx
import {makeFaceLife} from '../engine/face/FaceLife';
import {backchannelCues, pausesForBlinks} from '../engine/face/Backchannel';
import {phrasesOf} from '../engine/face/faceMath';

const ph = phrasesOf(peterWords);                       // HIS words only
const PETER = makeFaceLife({
  facing: 1,
  gaze:   {seed: 'peter', targets: {mary: [0.5, 0]}, segments: [[-1, 'speak', {target: 'mary'}]], phrases: ph},
  blink:  {seed: 'peter', modes: [[-1, 'speaking']], phraseEnds: ph.map((p) => p.end)},
  breath: {seed: 'peter', phrases: ph, modes: [[-1, 'talk']]},
  mouth:  {cues: mouth.mouthCues, speaking: ph.map((p) => [p.start, p.end])},
  emotion:{keys: [[-1, 'determination'], [T.risen, 'joy']]},
});
const f = PETER.at(t);
<CharacterRig look={PETER_GOSPEL} t={t} {...PETER.rigFlags} acting={[[-1, 'neutral']]} turnMode="threeQuarter"
  aim={f.aim} turn={f.turn} pitch={f.pitch} tilt={f.tilt} headAdd={f.headAdd} life={f.life} facePost={f.facePost} />

// listener: performance presets + backchannel cues from HIS words
const perf = [[-1, 'listening'], ...backchannelCues(peterWords, {seed: 'mary', stress: ['risen'], attitude: 'awe'})];
const MARY = makeFaceLife({facing: -1,
  gaze:  {seed: 'mary', targets: {him: [0.5, 0]}, segments: [[-1, 'listen', {target: 'him'}]]},
  blink: {seed: 'mary', modes: [[-1, 'listening']], pauses: pausesForBlinks(peterWords)}});
```
When a listener also has `performance`, cancel most of the preset's own gaze so the engine leads:
`aim = aimCancelling(f.aim, presetGaze, 0.25)` (see FaceUpgradeTest).

### 4.2 Holy figure with an emotion track
```tsx
const CHRIST = makeFaceLife({facing: 1, holy: true,
  gaze:  {seed: 'c', targets: {you: [0, 0]}, segments: [[-1, 'attend', {target: 'you'}]]},
  blink: {seed: 'c', modes: [[-1, 'peace']]},
  emotion: {keys: [[-1, 'peace'], [T.betray, 'betrayal'], [T.forgive, 'forgiveness']]}});
```
`holy` = blink rate × 0.8, fixations × 1.4, smaller aversions, slower head, mouth × 0.85, breath × 0.8, and every emotion passes `guardHoly`.

### 4.3 QA results (`npx tsx src/engine/face/qa_face.ts`, 2026-12-18) — ALL PASS
```
PASS  blink rate rest  — 18.0/min vs 17
PASS  blink rate speaking  — 23.7/min vs 26
PASS  blink rate reading  — 4.5/min vs 4.5
PASS  blink rate anxious  — 40.3/min vs 36
PASS  blink rate awe  — 2.8/min vs 3
PASS  terror: no spontaneous blinks
PASS  mode change re-draws the blink interval (anxious after awe blinks within 4 s)  — min 1 blinks in the 4 s anxious window over 20 seeds
PASS  every blink closes faster than it opens  — 19 blinks
PASS  blink reaches shut within 3 frames  — peak at f2
PASS  no blink inside a hold-open window
PASS  blinks deterministic
PASS  saccade 10° ≈ 43 ms
PASS  big look: eye moves first (eye > head after 2 f)  — eye 1.07 head 0.02
PASS  VOR: after the head arrives, the eye re-centres while gaze stays  — gaze 1.40 eye 0.77
PASS  gaze shift reported for blink coupling
PASS  eye-in-orbit never past 35°  — 35.0°
PASS  listener looks at the speaker most of the time  — 79 %
PASS  refined cues: every M/B/P closed ≥ 2 frames  — raw 0 short closures → refined 0
PASS  refined cues: flickers removed  — raw 5 → 0
PASS  continuous mouth closes on M/B/P  — jaw 0.03 press 0.78
PASS  rounding anticipates (lips round 60 ms before an F)  — round 0.49
PASS  jaw never jumps > 0.6 in one frame  — max 0.25
PASS  breath: lungs fill before a phrase starts  — 0.14 → 0.69
PASS  breath: lips part during the pre-speech inhale
PASS  breath: deflates through the phrase
PASS  backchannel nods fall in pauses  — 7/9
PASS  backchannel nods ≥ 1.8 s apart
PASS  listener never still > ~6 s (nods)  — 9 nods in 30 s
PASS  VAD for every preset
PASS  holy guard on all Bible emotions (inner brows ≥ level except zeal, no smirk, no fear stretch)
PASS  terror arrives within ~5 f (fast attack)  — brow -4.0 → -19.1
PASS  no brow pop > 7 rig units per frame  — max 6.9
ALL PASS
```
Typecheck: `npx tsc --noEmit -p . | grep src/engine/face` → clean. Stills of `FaceUpgradeTest` (frames 75, 140, 200) checked at full size.

Found and fixed while testing: a long gap drawn in a slow mode (awe) jumped over a following fast mode (anxious) — intervals are
now redrawn at each mode change (forward-recurrence) and capped (2× mean; 6 s max outside stare modes, per the channel's idle-life
rule); 1-frame tweens were creating flickers (tweens now 2 f and only when the target lasts ≥ 5 f); loudness scaling was undoing
M/B/P closure (bilabial resistance now applied last); a listener could sit still 11 s (forced nod after 4 s).

Known limit seen in the stills: the storybook mouth draws any small, narrow open mouth as a little "o", so C/D visemes at low
loudness can look rounded. Fix belongs in Person (patch P4).

## 5. Registration (not done — Root.tsx is outside my folder)
```tsx
// src/Root.tsx
import {FaceUpgradeTest} from './engine/face/FaceUpgradeTest';
<Composition id="FaceUpgradeTest" component={FaceUpgradeTest} durationInFrames={300} fps={30} width={1080} height={1920} />
```

## 6. Proposed patches to existing files (NOT applied — opt-in, defaults unchanged)

| # | File | Change | Why |
|---|---|---|---|
| P1 | `src/characters/Person.tsx` | `life.breathValue?: number` — when given, use it instead of the built-in sine (chest scale, shoulder rise) | lets Breath.ts drive the torso instead of the QA comp's whole-body nudge |
| P2 | `Person.tsx` | `lookSplit?: [number, number]` (per-eye lookX offset) | vergence + the far-eye lag on 3/4 turns; today both pupils share one lookX |
| P3 | `src/engine/CharacterRig.tsx:199` | build `slowAt`/`shocks` from `performance` cues too (map with `blinkModeFor`), or accept `blinkPlan` and call `makeBlinkTrack` | a performed `grief`/`shock` currently gets neutral blinks |
| P4 | `Person.tsx` (mouthX/viseme drawing) | continuous `mouthShape={jaw, spread, round, press, teeth}` path, and teeth for B/C/D; keep the emotion's corners while talking | ends viseme snapping, keeps a sad or joyful mouth while speaking, fixes the little "o" |
| P5 | `tools/face_catalogue.ts:18` | `for (const b of BEATS)` instead of `Object.keys(BEATS)` | the catalogue beat table prints 0–13 instead of names |
| P6 | `tools/qa_lipsync.py` | read `*_mouth.json` generically and call `auditVisemes` (via a tiny tsx bridge): flicker count, MBP < 2 f, open pauses | today it only fits one old video |
| P7 | `src/engine/FacePerformance.tsx:287` | add a `cheeks` group at +3 (after mouth +2) | Duchenne crinkle follows the smile |
| P8 | `FacePerformance.tsx` | accept `{blend}` and Bible-emotion names in cues by calling `EmotionSpace.emotionState` | one cue language for both systems |
| P9 | `CharacterRig.tsx` | `faceLife?: FaceLifePlan` prop that calls `makeFaceLife` internally and sets the flags | one prop instead of eight in every scene |

## 7. Prioritised next steps
1. Register `FaceUpgradeTest`, render it with sound, and watch at full size (owner check).
2. P3 + P9 (rig plumbing) → every new scene can turn the engines on with one prop.
3. P4 (continuous mouth in Person) — the biggest visible gain in talking close-ups.
4. Use FaceLife on the next video's two-shot and OTS coverage (shot-design) and compare retention of talking shots.
5. P1/P2, then P5–P8.
6. Owner reference: film 10 s of real conversation on a phone and compare gaze/blink timing with `/act-it-out` (motion-lab).

## 8. Rules for Claude (checklist for every face on screen)
- [ ] Speaker: `gaze 'speak'` with his OWN phrases; `blink 'speaking'` + `phraseEnds`; `breath` with phrases; mouth from the refined cues.
- [ ] Listener: `gaze 'listen'` on the speaker's face; `blink 'listening'` + `pauses: pausesForBlinks(speakerWords)`; `backchannelCues` from the SPEAKER's words; mouth closed.
- [ ] Never two engines on the same channel: spread `rigFlags` (rig blinks/darts/breath off where FaceLife drives them).
- [ ] Reading → `blink 'reading'` + `gaze 'down'`; awe / revelation → `'awe'` + `'stare'`; terror → `'terror'` (no blinks); prayer → `'prayer'`.
- [ ] Holy figures: `holy: true` in makeFaceLife (and on the rig). Check every frame of a holy face at full size: no smirk, sneer, laugh, terror stretch, inner brows below level (except holy zeal).
- [ ] Emotions from the §3 table by NAME (`fearOfGod`, not `fear`, for reverent fear); blends allowed; intensity < 1 for subtle beats.
- [ ] Big looks (> 20°) get a head share and usually a blink — don't add a manual blink on top.
- [ ] Hold-open windows for the line the character is "hanging on" (`holdOpen`).
- [ ] Run `npx tsx src/engine/face/qa_face.ts` after editing any face module; `auditVisemes` on every new mouth file (flickers 0, MBP ≥ 2 f).
- [ ] No unseeded randoms, no constant-speed easing, everything a pure function of `t`.
