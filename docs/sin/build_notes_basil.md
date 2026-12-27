# sin: St Basil's room (shots 26, 27, 28): build notes

Written 2026-12-26 by the builder of these three shots. Plain facts for whoever joins the video file.

## 1. What is in the two files

`src/sin/SinBasil.tsx`

| Export | What it is |
|---|---|
| `SinShotsBasil` | ONE component. `<SinShotsBasil frame={f} />`, where `f` is the frame of the WHOLE video (0 to 2999). It draws shot 26, 27 or 28 on its own frames and draws NOTHING outside them. |
| `BASIL_FRAMES` | `[1870, 2116]`: the first frame of shot 26 and the frame after the last frame of shot 28 (from `shotFrames`, so it follows `sinTimes.ts`). 246 frames, 62.33 to 70.53 s. |
| `ST_BASIL` | His look: the cast's `BASIL` through `lampLook`, with `halo: false`, the plain cloak (`bishopPattern: 'plain'`) and soft hollow cheeks. |

`src/sin/SinRootBasil.tsx` registers two test compositions (not part of the video):

- `SinBasilTest`: the three shots alone, 246 frames, with the voice from the cut of shot 26.
- `SinBasilLooks`: one frame, his face under six acting words, to choose by eye. `serious` was chosen.

## 2. How the video file mounts it

```tsx
const frame = useCurrentFrame();          // the frame of the whole video
...
<SinShotsBasil frame={frame} />           // once, anywhere in the stack of shots; captions go ABOVE it
```

- Do NOT put it inside a `<Sequence from=...>`: it wants the absolute frame and it cuts itself (hard cuts at 1973 and 2036).
- It fills the frame and brings its own background, its own `LampstandStyle people="2027"`, its own grade (`Wrap`, grade `neutral`) and its own name tag. It draws no captions and plays no sound.
- Every time in it is a word time from `sinTimes.ts` (`at('explained')`, `at('eye')`, `at('not')`, `at('blindness')`, `at('sight')`, `at('gone')`). If the voice is re-cut, nothing in this file needs a new number.

## 3. What happens, and when

| Shot | Frames (video) | Picture | Tied to the word |
|---|---|---|---|
| 26 | 1870 to 1972 | St Basil at his table by one bronze oil lamp. He lifts the pen out of the inkwell, writes the end of a line, then draws the first curved line. Level, locked camera. Lips closed. Name tag from 0.2 s after the cut to the cut. | pen on the leaf at "explained"; first line of the eye at "eye" |
| 27 | 1973 to 2035 | His page as he sees it. His right hand finishes the eye (iris, then the dot) and draws back to the right edge. Then his left sleeve crosses the top left and its shade comes down over the eye like a lid. The foot of the page stays lit. | the shade starts at "not", is down at the end of "blindness" |
| 28 | 2036 to 2115 | The same page, closer, in the shade. The eye is still there, faint. The flame flutters once: the edge of the shade jumps up, the eye shows, the shade drops back. Camera held. | up at "sight", down at "gone" |

The pen has ONE path for shots 26 and 27 (`penAt`), so the eye that he starts in the room is the eye that he finishes on the page.

## 4. Sizes and places (metres; the floor is y 0)

- Table: 1.32 wide, 0.74 deep, top at 0.62 m. The card says about 70 cm. It is a little lower so that the top is at the height of this figure's elbows (skill tool-handling: lower the work surface to the rig).
- He sits 0.22 m lower than he stands, on the kit `Stool` (0.42 m). The body is cut at the floor line; the hem and two shoe toes are drawn.
- Leaf: the card's 20 by 25 cm. In the ROOM shot it is drawn 1.3 times that (26 by 32 cm), because this figure's head and hands are large and a true-size leaf under them is a sliver. In the page shots it is true: 56 px to a centimetre in shot 27, 84 px in shot 28. The drawn eye is 6 cm wide (the card says about 5).
- Inkwell: a bronze pot 5 cm high, at his right hand. Reed pen about 19 cm in the page shots.
- Lamp: a bronze lamp (about 24 cm long with its nozzle and handle, one long nozzle, a small lid with a knob, a ring handle) on a turned bronze stand with three feet; 35 cm together; flame about 3 cm at the tip of the nozzle. Model: the lamp and stand of the 400s on the board `out/refs/byz-lamp/sheet.jpg` (R10) and era card `constantine_fathers`. It stands on the table at his left, beyond the top of the leaf.
- Camera of shot 26: `frameExact`, picture height 3.65 m, his eyes at y 692 px, turned 11 degrees, 6 degrees above level, lens 30. Locked.
- Name tag: "ST BASIL THE GREAT" (60 px, centre y 306) and "Caesarea, 4th century" (47 px, capitals 33 px, centre y 385), x 210 to 870. His hair starts at about y 455.

## 5. What is ours and what is from a source

- The picture of the eye and blindness is St Basil's own, from his homily "God is not the cause of evils". The WORDS the narrator says are our paraphrase, not a quotation. So his lips never move.
- The room is our choice: no account names the room where he wrote. A small plastered room, a flag floor, a shelf with books lying flat, a shut wooden window, a chest. Period things follow era card `constantine_fathers` and `docs/sin/cards.md`.
- The drawing of the eye on the page is our picture of his comparison. Nobody says he drew one.
- The writing on the page is plain grey strokes on ruled lines. They are not letters, on purpose: made-up Greek would be a false quotation.
- The sleeve that shades the page, the flame that flutters: ours, the way the comparison is shown. Nothing is ever added to the page: only the light changes.

## 6. Choices and limits to know

1. **The bishop band's cross.** The cast look draws a white band that ends in a red cross at knee height, and the rig has no switch for it (`src/characters/Person.tsx`, not ours to edit). The cards say NO crosses. The end of the band is painted over with the cloak's own cloth in `StBasilWrites` (one rectangle, in his own rig units). Higher up the band is behind his beard and the table. If the camera or the table ever moves, look at this first.
2. **The white band itself does not show.** White on a cream cloak, under a long beard: the icon's band cannot be seen in this shot.
3. **Elbows are given by hand** (`elbows` on the rig), so each hand lands exactly on its thing. With the rig's own solve the pen hand stopped short of the leaf.
4. **The pen is mirrored.** The rig draws a held thing unturned, and `ReedPenHeld` leans for the hand on the picture's right. His writing hand (his right) is on the picture's left.
5. **His left hand lies beside the leaf, fingers toward it**, not flat on the middle of it. A level camera shows the table top only about 75 px deep, and the rig's hand is not foreshortened: a hand laid "down the page" hung over the table's front edge.
6. **The lid stops below the eye.** The foot of the page stays in the lamp's light in shots 27 and 28. Fully dark frames failed the picture check (`MURKY`) and would be a black screen on a phone. The lit foot of the page also says what the line says: the shade lies HERE, the light is what is missing.
7. **The flutter is a moving shade edge, not a change of brightness.** A smooth change of brightness between two still pictures is read as a crossfade by `qa_video.py` (H5), and the channel has no crossfades.
8. **Room light.** `lampRoom3` and `roomShade` are off until the owner's yes, so the walls take their light from painted walls and `LightPool`s (the Nicholas way). St Basil is lit by one `lampPlans3` plan through `<Lit>` (dim 0.45).
9. The camera of shot 26 is 6 degrees above level, not 0: at 0 the table top is a line and the leaf cannot be seen.
10. `SinBasilLooks` can be deleted once the look is agreed.

## 7. Not done here

- No sound (the brief's reed pen, lamp flame and brush of cloth are for the sound pass).
- No captions (the video file adds them; the band y 1190 to 1382 is free of anything that matters, the hands in shot 26 end at about y 1090).
- Not checked inside the whole video: only the 246-frame test clip was rendered.

## 8. Checks run on the test clip (2026-12-26, `out/sin/basil/sin_basil.mp4`, 246 frames)

| Check | Result |
|---|---|
| `python tools/qa_all.py out/sin/basil/sin_basil.mp4` (quick mode: motion, picture, static and crossfade) | `QA RESULT: PASS (warnings: look at them)` |
| `GL=angle node tools/probe_scene.mjs SinBasilTest --every 3`, then `node tools/qa_rig.mjs out/qa/SinBasilTest_probe.json` | `RESULT: PASS — 0 FAIL, 0 WARN` |
| `python tools/qa_phone.py out/sin/basil/sin_basil.mp4 --probe out/qa/SinBasilTest_probe.json` (no `--name`, so nothing was written to `docs/`) | `RESULT  PHONE CHECK: PASS  (0 to fix, 1 to look at)` |
| `python tools/qa_text_size.py out/qa/SinBasilTest_probe.json` | `TEXT SIZE: PASS  2 texts in 35 frames, 0 fail, 0 warn` |

Warnings left, word for word, and what was seen when they were looked at:

- `WARN M3 camera jitter at s [3.5]`: the first half second of shot 27. There is no camera move there. The large hand draws the iris and leaves; the check reads that as a shaking camera.
- `WARN SOFT at 3.5, 4.0, 4.5, 7.0 s (4 frames)`: the bright page. A plain leaf of parchment with one ink drawing has little surface detail; that is the picture.
- `WARN MURKY at 5.0, 5.5, 6.5, 7.5 s (4 frames)` (value range 0.30 to 0.32; under 0.22 fails) and `WARN DULL at 5.0, 5.5, 6.0, 6.5, 7.5 s (5 frames)`: the page in the shade. It is meant to be dark; the lit foot of the page keeps it over the fail line.
- `WARN  FILE     colour labels are pc, bt470bg, unknown, unknown, not what YouTube asks for`: a test clip, not an upload file.

Not run, and why: `qa_six.py`, `qa_firstcut.py`, `qa_opening.py`, `qa_hue.py --script docs/sin/colour_script.json` and fresh eyes judge the whole video against its own times; the clip starts at 62.33 s. `qa_golden.mjs` was not needed: no shared file was edited.

## Changed on 2026-12-27 (after the blind review)

The lines above describe draft 2. Draft 3 on: he sits on a wooden bench in one cream garment, the lamp is a small clay lamp on a low block, the shade over the page is his own left arm, the big writing hand is redrawn (thumb from the ball of the hand, a pinch behind the nib), and the words SIGHT and GONE. are drawn by the shot while the caption band is quiet (`BASIL_QUIET`). The full list: `docs/sin/cards.md`, last section; the file before the change: `out/sin/fix/S/SinBasil.before.txt`.
