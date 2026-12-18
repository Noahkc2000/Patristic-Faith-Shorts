# Expression catalogue (generated from src/engine/FacePerformance.tsx — do not edit by hand)

Run `npx tsx tools/face_catalogue.ts` after changing a preset. 55 presets. Columns: tempo (how fast it arrives), anticipation (what happens 2–6 frames before), holy (what Christ / the Theotokos / saints / angels show instead: **ok** = same face through the reverence guard, **zeal** = the owner-approved holy-anger brows), FaceX extras (the new FACS controls), recipe (FACS action units + body).

Tempo frames: snap 3 · quick 5 · normal 8 · slow 16 · verySlow 26

## Hope · love · joy · peace

| preset | tempo | antic. | holy | FaceX extras | recipe |
|---|---|---|---|---|---|
| `guardedHope` | slow | inhale | ok | cornerR 3.5, cornerL 0.5, press 0.35, cheekR 0.15 | AU1 light + ONE-SIDED AU12 + AU24 — the smile starts on one side and is held back by pressed lips; chin lifts a little |
| `dawningHope` | verySlow | inhale | ok | cornerL 2, cornerR 2.5, cheekL 0.25, cheekR 0.3, wet 0.35 | AU1+2 rising slowly, lips part, cheeks begin to lift (AU6 light), eyes wet — hope arriving; slow deep inhale, head lifts |
| `quietAwe` | slow | freeze | ok | wet 0.3, funnel 0.15 | AU1+2+5, lips parted (AU25), a held breath first (freeze), then a slow deep inhale; head tips back, eyes up |
| `worship` | slow | none | ok | cheekL 0.2, cheekR 0.2, wet 0.35 | soft AU1+2, lids soft (never cutting the lifted pupils — that reads as an eye-roll), a faint AU6 — adoration, eyes lifted; very slow breath |
| `tender` | slow | none | ok | cornerL 2, cornerR 2, cheekL 0.3, cheekR 0.3, press 0.1 | light AU1, soft lids, closed AU6+12 smile — tenderness (mother and child); head tilts toward the one loved |
| `compassion` | slow | none | ok | press 0.25, wet 0.35, knit 0.2 | AU1+4 light (concern), lips gently pressed, eyes wet — feeling another's pain; leans in |
| `serenePeace` | verySlow | none | ok | cornerL 1, cornerR 1, cheekL 0.12, cheekR 0.12 | relaxed brows, lids at rest, the faintest AU6+12 — peace; slow breath, almost no movement |
| `gratitude` | slow | inhale | ok | cheekL 0.45, cheekR 0.45, wet 0.55, cornerL 1.5, cornerR 1.5 | AU1+2 light + AU6+12 felt smile + wet eyes — thanks that moves you; small bow of the head |
| `bittersweet` | slow | none | ok | cornerL 2.5, cornerR 3.5, cheekL 0.2, cheekR 0.25, wet 0.6, knit 0.2 | GRIEF brows (AU1+4) over a SMILE (AU6+12) with wet eyes — Faigin's bittersweet smile (farewells, memories) |
| `warmJoy` | normal | none | ok | cheekL 0.55, cheekR 0.55, cornerL 2, cornerR 2, nasolabial 0.2 | Duchenne smile, mouth closed: AU6+12 (cheeks lift the lower lids) — the holy-safe joy |
| `radiantJoy` | quick | inhale | warmJoy | cheekL 0.85, cheekR 0.85, nasolabial 0.5, cornerL 2, cornerR 2 | full Duchenne: AU6+12+25 (teeth), crow's feet, nasolabial folds, buoyant body — Pascha, release (never on holy figures) |
| `relief` | normal | inhale | ok | cheekL 0.15, cheekR 0.15 | inner brows release, lids soften, an exhale through parted lips; shoulders drop — danger has passed |
| `forgiving` | slow | none | ok | cornerL 1.5, cornerR 1.5, cheekL 0.25, cheekR 0.25, wet 0.3 | soft AU1, gentle AU6+12, wet eyes, a small nod — mercy given |
| `invitation` | normal | none | ok | cheekL 0.35, cheekR 0.35, cornerL 1.5, cornerR 1.5 | open brows, warm AU6+12, head tilts toward the viewer, body leans in — "come" |

## Thought · discovery

| preset | tempo | antic. | holy | FaceX extras | recipe |
|---|---|---|---|---|---|
| `listening` | normal | none | ok | — | open attentive face, eyes on the speaker; small nods every 2.6–4.4 s and an occasional brow flash (back-channel) · idle: nods 1, flashes 0.5 |
| `thinking` | normal | blink | pondering | jawX 6, press 0.4, cornerL -1, cornerR 1.5, knit 0.25 | one brow up / one down, mouth pressed and pushed to one side, eyes AWAY and up (gaze aversion under load — Glenberg 1998) · idle: think 1 |
| `pondering` | slow | blink | ok | press 0.25, jawX 3 | the holy-safe thinking face: level brows, lips lightly pressed, eyes lowered and to the side, slow drift · idle: think 0.6 |
| `recalling` | normal | blink | ok | press 0.2, jawX -3 | memory: eyes drop away to the side and defocus, lids heavier, brows slightly lifted · idle: think 0.8 |
| `dawningRealization` | slow | freeze | ok | funnel 0.25, wet 0.2 | FREEZE (eyes and breath stop) → AU1+2+5 widen slowly, lips part, head draws back then the eyes lock — "oh…" |
| `stunnedSilence` | snap | squash | quietAwe | — | jaw hangs, eyes fixed wide, NO blinks, no breath — after a revelation · idle: noBlink true |
| `curious` | normal | dip | ok | cornerR 1 | one brow higher (both raised), eyes open, lips just apart, head tilts, body leans in |
| `puzzled` | normal | blink | curious | jawX -8, cornerL -2.5, cornerR 2, press 0.3, knit 0.45, squintR 0.35 | brows split + knit, one eye narrows, mouth twisted to the side — "how can that be?" (Nicodemus) |
| `doubtful` | normal | none | pondering | press 0.55, cornerL -2, cornerR 1, jawX 4, squintR 0.45 | one eye narrowed (AU7 one side), lips pressed and pulled aside, head draws back — not convinced yet |
| `skepticalSquint` | quick | dip | curious | squintR 0.6, lidR 0.1, cornerR 5, cornerL -1, press 0.35, jawX 5 | the full skeptic: one brow HIGH, the other low over a squinting eye, a one-sided mouth (AU14), looking from under — Thomas |
| `impressed` | normal | none | quietAwe | chin 0.6, press 0.3, cornerL -3, cornerR -3 | brows UP + mouth corners DOWN with the chin pushed up (AU1+2 + AU15+17) — the "huh, not bad" face; very readable |
| `reluctantAgreement` | slow | inhale | ok | press 0.6, cornerL -2, cornerR 1.5, jawX -4, chin 0.25 | pressed lips pulled to one side, eyes drop away, a sigh and a small nod — "…fine, you're right" |

## Resolve · anger

| preset | tempo | antic. | holy | FaceX extras | recipe |
|---|---|---|---|---|---|
| `resolute` | normal | inhale | ok | press 0.7, chin 0.35, squintL 0.15, squintR 0.15 | level lowered brows, lids slightly tightened, jaw set with pressed lips (AU24+17), a deep breath first, chest up |
| `steeled` | quick | inhale | ok | press 0.85, chin 0.5, squintL 0.35, squintR 0.35, knit 0.3 | resolve under strain: everything tightened (AU4+7+17+24), nostrils flare — a martyr before the judge |
| `holyAuthority` | slow | none | ok | press 0.2 | serene authority: level brows, steady eyes, closed level mouth, utter stillness — Christ teaching, Christ before Pilate |
| `holyZeal` | quick | inhale | zeal | press 0.6, knit 0.7, chin 0.2, squintL 0.2, squintR 0.2 | the Temple (Mark 3:5, John 2:17): V brows knit hard, eyes narrowed, lips pressed, jaw set — CLEARLY angry, never a snarl or open mouth |
| `coldAnger` | quick | freeze | holyZeal | press 0.9, chin 0.35, squintL 0.4, squintR 0.4, knit 0.6 | controlled rage: still, head down, eyes looking UP from under the brows, lips pressed white |
| `indignant` | quick | inhale | holyZeal | knit 0.5, nasolabial 0.3, stretch 0.2 | moral outrage: V brows, mouth open to protest, nostrils flare, leaning in (a crowd, an accuser) |

## Pride · scorn

| preset | tempo | antic. | holy | FaceX extras | recipe |
|---|---|---|---|---|---|
| `hardHearted` | normal | none | holyAuthority | press 0.8, chin 0.55, cornerL -1, cornerR -2 | stubborn: chin up, heavy lids looking DOWN, lips pressed, chin raised (AU17+24) — Pharaoh |
| `smugPride` | quick | none | holyAuthority | cornerR 6, cornerL -1, press 0.25, cheekR 0.25, nasolabial 0.15 | one corner up (AU12 unilateral) + heavy lids + chin up — pleased with himself (the Pharisee's prayer) |
| `contempt` | quick | none | holyAuthority | cornerR 5.5, cornerL -1.5, press 0.35, squintR 0.15 | AU14 on ONE side (the only one-sided basic emotion — Ekman), eyes down the nose, head back |
| `revulsion` | quick | none | compassion | nasolabial 0.8, squintL 0.4, squintR 0.4, chin 0.3, cornerL -2, cornerR -3, knit 0.4 | disgust (AU9+10+17): nose wrinkled, deep folds, head pulls away — sin shown, villains only |

## Sorrow · guilt

| preset | tempo | antic. | holy | FaceX extras | recipe |
|---|---|---|---|---|---|
| `suppressedGrief` | slow | none | ok | press 0.75, chin 0.7, knit 0.4, wet 0.85, cornerL -2, cornerR -3 | Darwin's grief muscles (AU1+4) with the mouth FIGHTING it: lips pressed, chin pushed up and trembling (AU17+24), wet eyes, swallowing · idle: chinTremble 1 |
| `openGrief` | verySlow | none | quietSorrow | wet 1, chin 0.4, knit 0.3 | weeping: grief triangle, open down-turned mouth, tears, trembling, collapsed posture |
| `quietSorrow` | verySlow | none | ok | wet 0.6, press 0.3, knit 0.15 | holy-safe sorrow (the Theotokos at the cross): raised inner brows, lowered eyes, wet, still mouth |
| `betrayed` | quick | squash | sorrowfulGaze | wet 0.6, cornerL -2, cornerR -4, chin 0.3, knit 0.3 | shock turning into hurt: wide eyes under grief brows, lips parted, corners falling unevenly, head pulls back |
| `sorrowfulGaze` | slow | none | ok | wet 0.45, press 0.2 | Christ's look at Peter / Judas (Luke 22:61): steady eyes, gently raised inner brows, wet, still mouth — love that grieves |
| `ashamed` | slow | none | quietSorrow | press 0.55, chin 0.4, cornerL -2, cornerR -1 | eyes down and away, head drops and turns, lips pressed, flush — can't meet the gaze (Peter after the rooster) |
| `guilty` | normal | blink | quietSorrow | press 0.6, jawX -4, cornerL -2 | gaze slides AWAY and keeps darting, lips pressed aside, a swallow — hiding something (Achan, Judas) · idle: darts 1 |
| `repentantPrayer` | verySlow | none | ok | press 0.3, knit 0.25 | eyes closed, inner brows raised and knit, head bowed — the publican's prayer |
| `weary` | verySlow | none | ok | chin 0.15 | burdened: heavy lids, under-eye shadow, mouth slack, long slow breaths, everything sags |

## Fear · worry

| preset | tempo | antic. | holy | FaceX extras | recipe |
|---|---|---|---|---|---|
| `dread` | slow | freeze | soberConcern | press 0.5, stretch 0.35, knit 0.5, wet 0.2 | fear brows (AU1+2+4), wide eyes, lips pressed and pulled wide (AU20+24), breath shallow — something is coming · idle: darts 0.5 |
| `terror` | snap | squash | soberConcern | stretch 0.85, knit 0.6 | full fear (AU1+2+4+5+20+26): mouth stretched wide and flat, trembling eyes, recoil, shiver |
| `soberConcern` | normal | none | ok | press 0.3, knit 0.15 | holy-safe concern: raised inner brows, steady eyes, lips gently pressed — Christ before the storm, Gethsemane (with anguish) |
| `anxiousWorry` | normal | none | soberConcern | press 0.5, knit 0.5, jawX 3, cornerL -2, cornerR -1 | worry: knit raised brows, restless darting eyes, lips pressed aside, fast shallow breathing · idle: darts 1 |
| `dismay` | quick | squash | quietSorrow | stretch 0.3, chin 0.2, cornerL -3, cornerR -3 | bad news lands: inner brows up, mouth falls open and down, shoulders drop |

## Will · temptation · plea

| preset | tempo | antic. | holy | FaceX extras | recipe |
|---|---|---|---|---|---|
| `tempted` | slow | none | holyAuthority | cornerR 4, cornerL 0.5, cheekR 0.2, funnel 0.1 | eyes FIXED on the thing, lids heavy with wanting, a half smile on one side, leaning toward it, a swallow (Eve, David, Judas's coins) |
| `resistingTemptation` | normal | blink | holyAuthority | press 0.9, knit 0.6, chin 0.4 | eyes squeezed and turned AWAY, head turns off, lips pressed hard — Joseph leaving his cloak |
| `pleading` | normal | inhale | ok | wet 0.6, knit 0.35 | earnest plea: inner brows high and knit, eyes wide and wet, lips parted to ask, head lifted toward the one asked |
| `wideEyedWonder` | quick | dip | quietAwe | funnel 0.35, cheekL 0.15, cheekR 0.15 | a child's wonder: brows way up, round eyes, round "ooh" mouth (AU1+2+5+18+26), up on the toes |
| `shyEmbarrassed` | normal | none | tender | cornerR 3, cornerL 1, cheekL 0.4, cheekR 0.4, press 0.25 | a smile they try to hide (pressed, lopsided), eyes down and away, flush, head ducks |

## Beats (one-shot actions layered on top of any state)

| beat | length (frames) |
|---|---|
| `blink` | 6 |
| `doubleBlink` | 12 |
| `swallow` | 16 |
| `gulp` | 18 |
| `sigh` | 36 |
| `nod` | 16 |
| `nods` | 28 |
| `shake` | 26 |
| `browFlash` | 12 |
| `thinkBeat` | 36 |
| `doubleTake` | 24 |
| `lipPress` | 14 |
| `wince` | 16 |
| `startle` | 16 |

## Sequence macros (`...SEQ.name(startSec)`)

- `doubtfulThenConvinced`: 0.00 s doubtful → 0.80 s thinkBeat → 1.60 s dawningRealization → 2.50 s resolute
- `temptedThenResolute`: 0.00 s tempted → 0.99 s swallow → 1.35 s resistingTemptation → 2.60 s resolute
- `shockToGrief`: 0.00 s flash:stunnedSilence → 0.05 s dismay → 1.20 s suppressedGrief → 2.80 s openGrief
- `griefToHope`: 0.00 s suppressedGrief → 0.96 s swallow → 1.60 s dawningHope → 2.80 s guardedHope
- `listenThenRealize`: 0.00 s listening → 0.84 s thinkBeat → 1.40 s dawningRealization
- `betrayalTake`: -0.40 s listening → 0.00 s flash:stunnedSilence → 0.25 s betrayed
- `reluctantYes`: 0.00 s doubtful → 0.60 s sigh → 1.20 s reluctantAgreement → 1.60 s nod
