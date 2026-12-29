# Camera sequences: how to use the named patterns

## What to do (ten lines)

1. A sequence is a small designed run of three to five shots that does ONE job: an arrival, a proof, a comparison, a holy act.
2. Every NEW video has one or more. `python tools/camera_pick.py plan <video>` proposes them from the beat sheet.
3. The list with every shot: `docs/ideas/CAMERA_SEQUENCES.md`. Short list: `python tools/camera_pick.py sequences`.
4. Pick by the JOB (the "Use it when" line), never by how it looks.
5. Keep the order of the shots. A size, a height or a move may change for the story. The pattern's own check must still pass.
6. Build each shot with the recipe it names (`src/engine/camera/Recipes.ts`). Scene code gets the list from `sequenceShots()` in `src/engine/camera/Sequences.ts`.
7. With a holy figure in the frame, read the pattern's "Holy figure" line first, then `DYNAMIC_WITH_REVERENCE.md`.
8. Never the same pattern in two videos running. The log is `docs/camera_log.md` (`plan <video> --log` writes the row).
9. Each shot still needs its own reason in the story's words. A reason copied from the pattern earns half in the camera score.
10. `python tools/qa_cine.py plan <video>`: 5 points for a sequence whose check passes, 2 when it is there and fails, 0 for none.

## Which pattern for which job

| The beat is | Pattern |
|---|---|
| someone or something is coming | The Approach |
| wonder: a person sees something we have not seen yet | Look, Look, There |
| something is near, and we show its signs before we show it | Signs First |
| the viewer must know WHERE before what happens | Map Then March |
| an argument: why it is hard, then the proof | Question to Proof |
| a comparison of two things | Twin Frames |
| things that must be counted | The Count |
| a quarrel, a trial, a temptation | Who Holds the Room |
| waiting, grief, thought | Still Person, Moving World |
| a huge event that comes down to one person | Great to Small |
| a parting | Three Farewells |
| a holy act | The Hand and the Witness |
| two places joined by one matching act (a spare) | Two Rooms, One Gesture |
| years pass in one place (a spare) | Same Door, Other Year |

## The rules a pattern checks

- **Framed alike.** Two shots marked as twins share size, height and lens. A comparison in two different frames is two pictures, not a comparison.
- **The reveal waits.** A set number of shots come before the thing is shown.
- **The proof is locked.** The camera does not move in the proof shot, and the proof never comes first: the viewer must know why it matters.
- **Tighter each time.** No step back to a wider frame (a hand insert and the face after it do not count as a step back).
- **The last is the longest.** A parting needs time in its last frame.
- **A witness is there.** A holy act is seen in someone's face.

## In scene code

```ts
import {sequenceShots, checkSequence} from '../engine/camera/Sequences';
const shots = sequenceShots('question_to_proof', {start: tl.at('Then he reached'), length: 11.5});
// shots[i]: n, size, angle, move, recipe, lens, from, to, what, tag, sameAs, key, holyOk
const report = checkSequence('question_to_proof', shots);   // report.ok must be true
```

It gives sizes, heights, moves and times. It does not place the camera: the place, the people and the walls belong to the scene, and
each recipe still checks its own frame.

## Not proven

- No pattern was tested on our viewers. They are film practice (sources: `docs/research/CAMERA_2027/raw/B1_camera_craft.md`, lines 300 to 392), chosen because our rig can build every shot in them today.
- The planner matches a pattern to a story by WORDS. It has seen no picture. Where its output says "a weak fit", look and decide.
- The check reads a list. It cannot see whether two twin frames really look alike: look at the stills side by side.
- No finished video has used one yet. The first is the proof clip of this upgrade.
