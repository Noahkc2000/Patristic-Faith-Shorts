# Ultra T11 — Faces, round two (built 2026-12-19)

**In one line:** a scene now says WHO SAYS WHICH WORDS and WHICH STORY BEAT LANDS ON WHICH SECOND, and every face
in the talk is built from that: eyes, blinks, breath, head, mouth, muscles, tears.

Everything here is opt-in. Finished videos are unchanged (golden frames 61 of 61 identical).

## 1. What was wrong before

- The face engines existed (gaze, blinks, breath, mouth, muscles) but a scene had to wire five of them by hand for
  every person, so in practice they were used on one face per video, or not at all.
- A feeling arrived as ONE change. Real faces go through steps: the eyes leave, a blink, the feeling leaks for a
  quarter of a second, then the face the person chooses to show.
- A listener only blinked. Nobody nodded in the speaker's pauses, nobody caught the speaker's feeling.
- Tears, a blush and sweat were switched on by the old expression names with their own timing, not by the muscles.
- Every adult had the same smooth face at 25 and at 85, and the same white tooth strip.
- On a head turned with `yaw`, forehead lines and tears were drawn past the edge of the face.

## 2. What was built

| Piece | File | What it does |
|---|---|---|
| Conversation builder | `src/engine/face/Conversation.ts` | `conversation(parties, turns, {until})` → one face-life per person. Speaker: looks away at phrase starts, back at the end, mouth on OWN words only, brow flash on stressed words. Listener: eyes on the speaker, blinks in the speaker's pauses, nods only in pauses, catches the speaker's feeling late and weaker. New speaker breathes in and looks away just before the first word. |
| Story-beat table | `src/engine/face/FaceBeats.ts` | 14 beats (`FACE_BEATS`), each a timed recipe: thinking beat → micro flicker → the face → the settle, with eyes, blinks, breath and head. `beat(name, land)` · `withBeats(plan, [[name, land]])` · `beatTable()` prints it. |
| Head moves | `src/engine/face/HeadMoves.ts` | `nod · nods · tilt · shake · bow · lift · away · level` as timed cues. A nod goes down faster than it comes back. Holy figures never shake the head and nod smaller and slower. |
| Tears, flush, sweat on the muscle clock | `AUFace.ts` (`T`, `F`, `S` channels, `fxAt`) | Grief: brows 0.23 s → eyes fill 0.37 s → a tear 0.67 s. A blush takes 1.7 s. Holy: no sweat, no flush, tears capped. |
| Flickers that ride on top | `AUFace.ts` (`{micro, add: true}`) | A brow flash or a quarter-second leak of grief plays OVER the face underneath, so a smile stays a smile. |
| Downcast eyes | `GazeEngine.ts` mode `'lowered'` | Eyes held down (shame, grief), not the reading scan. |
| Chest follows the breath | `FaceLife.ts` (`chest: true`) | The gasp, the held breath and the sigh move the chest, not only the face. |
| Each eye aims on its own | `Person` prop `lookSplit` | Eyes converge slightly on a near target (≤ 0.06, never cross-eyed). |
| Age lines by age | `Look.face.age` | Crow's feet from 38, nose fold 42, forehead 45, under-eye 50, between the brows 58, a third forehead line 66. Soft skin tone, never ink. |
| Teeth per person | `Look.face.teeth` | `{shade, gaps}`: worn, darker, one missing. |
| One prop on the rig | `LampRig face={plan}` | Give the plan, the rig builds the engines once. `fl={…}` still works. |
| Blinks follow the feeling | `LampRig performance=` | When a performance is given and the scene set no blinks, blink rate and shape follow the feeling. |
| No blink flutter | `BlinkModel` `calm` | Separate blinks stay ≥ 0.9 s apart in a conversation (a pause, a look away and a turn starting often fall together). |
| Turned faces stay clean | `Person.tsx` | With `yaw`, forehead lines are clipped to the face and far-side tears and age marks are hidden. |

## 3. How to use it

```tsx
import {conversation} from '../engine/face/Conversation';

const C = conversation(
  [{id: 'peter', facing: 1, base: 'concern', baseK: 0.4, beats: [['griefHeldBack', T.him + 0.1]]},
   {id: 'mary', facing: -1, attitude: 'agree', beats: [['dawningRealization', T.anywhere + 0.25]]}],
  [{who: 'peter', words: PETER_WORDS, cues: MOUTH, stress: ['never']},
   {who: 'mary', words: MARY_WORDS, cues: MOUTH}],
  {until: 10});

<LampRig look={PETER} t={t} x={300} y={FY} turn={0.42} fl={C.peter} />
<LampRig look={MARY}  t={t} x={780} y={FY} turn={0.42} flip fl={C.mary} />
```

One face, one beat: `face={withBeats(plan, [['recognition', T.name + 0.2]])}`.

**Where `land` goes:** a feeling the person BRINGS (resolve, compassion) lands on the stressed word. A REACTION
lands about 0.2 s after the END of the word that causes it. Nobody reacts before they have heard it.

**Holy figures:** pass `holy: true`. Six beats are marked `holy ok`. A human-only beat (shame, doubt, suspicion…)
asked of a holy figure is played quietly at 60 %, without the look away, and a note is returned in `C.$notes`.

## 4. The 14 beats

| Beat | Starts before | Settles after | Holy | Scripture moment |
|---|---|---|---|---|
| doubtToBelief | 1.7 s | 2.2 s | no | Thomas, John 20:27–28 |
| griefHeldBack | 0.9 s | 2.4 s | ok | Joseph, Genesis 42:24 |
| fearOfGod | 0.5 s | 1.8 s | no | Peter in the boat, Luke 5:8 |
| recognition | 1.0 s | 1.6 s | ok | Mary Magdalene, John 20:16 |
| shame | 0.35 s | 2.0 s | no | Peter, Luke 22:61–62 |
| relief | 0.7 s | 1.6 s | ok | the father, Luke 15:20 |
| dawningRealization | 1.2 s | 1.0 s | no | Matthew 16:12 |
| convicted | 0.7 s | 1.8 s | no | Acts 2:37 |
| compassionMoved | 0.6 s | 1.4 s | ok | Luke 7:13 |
| resolveHardens | 0.8 s | 1.5 s | ok | Luke 9:51 |
| temptationResisted | 1.3 s | 1.2 s | no | Joseph, Genesis 39:8–12 |
| aweAtMiracle | 0.35 s | 2.2 s | no | Mark 2:12 |
| suspicion | 0.6 s | 1.4 s | no | Mark 3:2 |
| betrayalFelt | 0.4 s | 1.8 s | ok | Luke 22:48 |

## 5. Proof

- `npx tsx src/engine/face/qa_face.ts` → **ALL PASS, 69 checks** (27 new). New ones: no face pop in any beat, the
  feeling has arrived 0.2 s after the word, eyes open on the word, a thinking beat before every long beat, the holy
  guard holds through every beat, a micro flicker is gone in half a second, brows → wet eyes → tear in that order,
  a blush is slow, nods are asymmetric and never pop, the listener's mouth stays shut, each mouth moves on its own
  words, the listener looks more than the speaker (Kendon 1967), the hand-over look, the breath before the first
  word, nods only in pauses, no face still for more than 1.2 s, blink rates 6–40 a minute, no flutter, no
  cross-eyes, deterministic, a holy listener nods less and never startles.
- The checks caught four real faults while building: a startle that jumped, two beats that landed late
  (`convicted`, `temptationResisted`, then `relief`), and a listener blinking 42 times a minute.
- QA comp `FaceConversationTest` (pages 0–4). 10-s clip `out/ultra/t11/conversation.mp4`, holy listener
  `conversation_holy.mp4`. Measured on the clip: no face still for more than 0.7 s, no body still for more than
  1.8 s, the largest movement is a smooth weight shift (2 px a frame, eased).
- Rig audit on the clip: 0 FAIL, 0 WARN. Golden frames: PASS, 61 identical, 0 changed.

## 6. Sources

Ekman & Friesen (FACS; micro-expressions 1969) · Yan et al. 2013 (micro-expression length ≤ 0.5 s) · Porter &
ten Brinke 2008 (leaked feeling under a controlled face) · Kendon 1967 (gaze in conversation) · Nakano & Kitazawa
2010 (listeners blink in the speaker's pauses) · Glenberg 1998, Doherty-Sneddon & Phelps 2005 (looking away to
think) · Thomas & Johnston, *The Illusion of Life* (the thought comes before the action) · Ed Hooks, *Acting for
Animators* · Walter Murch, *In the Blink of an Eye*.

## 7. Limits (honest list)

- Teeth shade and gaps show only in the smooth mouth, not in the older joy and fear mouth drawings.
- Age lines are tuned for the storybook face at MCU and closer. At full-body size they are below a pixel.
- `conversation()` handles turns that do not overlap. Interruptions and three people talking at once are untested.
- A listener catches the speaker's feeling by a fixed rule (later, weaker). It does not know who loves or hates whom.
- Bodies in the test only shift weight and breathe. Talking hands are T10/T14.
- Not done from the older face report: the face-catalogue loop (P5), a generic `qa_lipsync.py` (P6), a cheeks
  group in FacePerformance (P7), Bible-emotion names inside `performance=` cues (P8).

## 8. Waiting for the owner

Age lines and per-person teeth change how people look, so they stay OFF until the owner has seen page 3 of
`FaceConversationTest` and says yes (`LAMPSTAND_PENDING`). The conversation builder and the beat table change how
faces MOVE, not how they are drawn, and are ready for the next video.
