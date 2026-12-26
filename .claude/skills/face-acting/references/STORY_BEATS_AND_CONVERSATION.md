# Story beats and conversations (Ultra T11, 2026-12-19)

Use this whenever two people talk on screen, or one face carries a turning point of the story.
Code: `src/engine/face/Conversation.ts`, `FaceBeats.ts`, `HeadMoves.ts`. Build notes and proof:
`docs/research/ULTRA_2026-12/08_FACES_ROUND2.md`. QA comp: `FaceConversationTest`.

## 1. The rule behind all of it

**The thought comes before the face, and the face comes before the word.**
A feeling is never one change. It has steps:

1. **Thinking beat.** The eyes leave (down or aside) or go still. Often one blink.
2. **Leak.** The true feeling shows for about a quarter of a second (a micro-expression, ≤ 0.5 s).
3. **The face.** What the person chooses to show. It has mostly arrived by the word.
4. **Settle.** Breath out, the head comes back, the eyes return. 1–2.4 s.

A listener is acting the whole time: eyes on the speaker, blinks in the speaker's pauses, small nods in the
pauses, and the speaker's feeling arriving late and weaker.

## 2. A conversation in one call

```tsx
const C = conversation(
  [{id: 'peter', facing: 1,  base: 'concern', baseK: 0.4, beats: [['griefHeldBack', T.him + 0.1]]},
   {id: 'mary',  facing: -1, attitude: 'agree',           beats: [['dawningRealization', T.anywhere + 0.25]]}],
  [{who: 'peter', words: PETER_WORDS, cues: MOUTH, stress: ['never']},
   {who: 'mary',  words: MARY_WORDS,  cues: MOUTH}],
  {until: 10});

<LampRig look={PETER} t={t} x={300} y={FY} turn={0.42} fl={C.peter} />
<LampRig look={MARY}  t={t} x={780} y={FY} turn={0.42} flip fl={C.mary} />
```

- `words` are the word timings of THAT person's own lines (from the voiceover timings). `cues` is the Rhubarb file; in a new video leave `cues` out and give the speaker's rig `says=`.
- Narration nobody on screen says goes in `{narration: {words}}`: everyone hears it, nobody's mouth moves.
- `attitude`: `agree` (nods) · `doubt` (few nods, pressed lips) · `awe` (still, brows) · `grief` (slow nods).
  Holy figures get the quiet, dignified one automatically.
- `feel: [[seconds, 'grief', 0.7]]` = what this person is going through; the others catch it a moment later.
- Both people must stand turned toward each other (`turn` ≈ 0.4, one with `flip`), never both facing the lens.
- `C.$notes` lists anything the builder toned down (a human-only beat on a holy figure).

## 3. The 14 beats

| Beat | Use it when | Holy |
|---|---|---|
| `doubtToBelief` | he does not believe it, weighs it, then it lands (Thomas) | no |
| `griefHeldBack` | grief shows for a moment, then he shuts it in (Joseph and his brothers) | ok |
| `fearOfGod` | he knows who is in front of him (Peter in the boat) | no |
| `recognition` | a puzzled look goes still, then joy (Mary Magdalene at the tomb) | ok |
| `shame` | caught: alarm, then eyes and head go down and away (Peter after the rooster) | no |
| `relief` | the held face lets go, a long breath out (the father seeing his son) | ok |
| `dawningRealization` | looks away to think, blinks, comes back understanding | no |
| `convicted` | the defended face cracks, then sorrow ("cut to the heart") | no |
| `compassionMoved` | keeps looking at the person, brows soften, slow blink | ok |
| `resolveHardens` | eyes down while he decides, then the look is fixed ("set his face") | ok |
| `temptationResisted` | a half look of wanting, eyes pull away, the face sets (Joseph) | no |
| `aweAtMiracle` | a start, then a long open stare, nobody blinks | no |
| `suspicion` | narrowed eyes that watch, a glance to a colleague and back | no |
| `betrayalFelt` | he does not look away: a start, sorrow, then mercy | ok |

One face on its own: `face={withBeats(plan, [['recognition', T.name + 0.2]])}`. Print the full table with
timings: `beatTable()`.

## 4. Where the beat lands

- A feeling the person **brings** (resolve, compassion): `land` = the stressed word of the line.
- A **reaction** to something heard or seen: `land` = the END of that word + about 0.2 s.
- Never two beats on one face closer than about 2.5 s. One beat per person per shot is usually right.
- A beat needs room: check it starts (`lead`) after the shot's first frame and settles before the cut.

## 5. Holy figures

Pass `holy: true`. The guard still wins over every beat: brows never below level, no snarl, no startle, no sweat,
no blush, quiet tears, no head shake, smaller and slower nods. Beats marked `no` are human weakness; asked of a
holy figure they play at 60 % without the look away. Prefer `compassionMoved`, `griefHeldBack`, `betrayalFelt`,
`resolveHardens`, `recognition`, `relief`.

## 6. Check every time

1. `npx tsx src/engine/face/qa_face.ts` → ALL PASS.
2. One still at the thinking beat, one 0.25 s after the word, one at the settle, at full size AND phone size.
   Can a stranger name the feeling in each?
3. Listener: mouth shut, eyes on the speaker, at least one nod in a pause.
4. Nobody smiles under a troubled beat (`face.smile` low on troubled people).
5. On a turned head (`yaw`), no line or tear outside the face edge.
