# T04 — One switch for everything approved (2026-12-18)

## The problem, with proof
The rig's approved upgrades are switched on in four different places: the style context, the Look, a `Person` prop and
`life`. New videos forget some of them, and nothing warns.

- **Round shoulders were OFF in three videos.** The owner asked for them on 2026-12-14 ("make shoulders … more round than
  boxy", "arms and shoulders coming off the body in the right area"). `roundShoulders` is a `Person` PROP. Christmas, Santa
  and Goliath (v2 cast, reused by v3) wrote `roundShoulders: true` on the LOOK with an `as Look` cast. The rig never reads
  it there, so those three videos have the old boxy shoulders and arms that start inside the chest. You can see the square
  shoulder corners on David in Goliath v3.3 at 0:46.
- **Goliath v3 lost real hair and clean beards on its soldiers** that the five videos before it had.
- Each video copied its own wrapper (`Rig3` in `src/goliath/v3/GoliathKitV3.tsx`). The next video would copy it again.

## What was built
`src/engine/Lampstand.tsx` — one file that holds every approved switch.

| Piece | What it turns on |
|---|---|
| `<LampstandStyle close?>` | storybook face, physical eye turn, defined hands, true hand model (size 1.15 full-body, 1.0 close), real arms |
| `lampLook(look)` | real hair; clean facial hair on bearded men |
| `<LampRig>` | round shoulders, true 3/4 head on any turn, inertial pose blending, elbows at the sides when hands are placed by hand; plus `fl=` (face engines), `mann=` (mannerisms), `wind=` (the shot's one wind on the hem) |
| `lampMannerisms(seed, from, to)` | a mannerism plan that knows the rig has real arms and round shoulders |
| `LAMPSTAND_APPROVED` | the dated list of the 14 switches inside |
| `LAMPSTAND_PENDING` | what is built but waits for the owner's yes (real step length, pro look shading, turnaround views, body split, adult proportions, cloth sims) |

A scene writes:
```tsx
import {LampstandStyle, LampRig, lampLook, lampMannerisms} from '../engine/Lampstand';
const PETER = lampLook(PETER_GOSPEL);
<LampstandStyle close={isCloseShot}>
  <LampRig look={PETER} x={540} y={1500} scale={1.1} t={t} seed={7} turn={0.3} fl={PETER_LIFE} mann={PETER_MANN} wind={WIND} />
</LampstandStyle>
```
Any switch can still be overridden per figure by passing the prop (`turnMode="slide"`, `elbowsAtSides={false}`).

**The guard:** `.claude/hooks/code_check.py` now warns when a file in a NEW video folder draws `<Person>` / `<CharacterRig>`
without importing `engine/Lampstand`, and when `roundShoulders: true` is written on a Look. Folders that existed before
today are on a legacy list and are left alone.

## What I looked at
QA composition `LampstandSwitchTest` (2 pages). Left column = a plain `CharacterRig` with only the basic storybook style.
Right column = the same call through the switch and nothing else. Sheet: `out/ultra/t04/one_switch_sheet.jpg`.

Seen on the right and not on the left: lips visible above a clean beard; hair in locks instead of a cap; a true 3/4 head
(one ear, nose to the side); sloped shoulders with the arm leaving at the torso edge; open relaxed hands with separate
fingers instead of fists; a real palm-up offering hand; hands that actually lace together; small living movements (a hand
to the chin, a scratch by the ear).

**Still not good (handed to later tasks):**
- The chin-touch and ear-scratch mannerisms fold the sleeve into a sharp angular flag (T06 body, T09 arm solver).
- Sleeves on bent arms are hard zig-zags, with no bunching at the elbow (T06 corrective shapes).
- The body is still ~2.5 heads tall and the head is still one front drawing with features moved (T05, T07).

## Old videos
No shared file changed. The only edit to an existing source file is `src/Root.tsx`: one import and one `<Composition>`
line for the new test sheet. `Person.tsx`, `CharacterRig.tsx` and every video folder are untouched, so old videos render
exactly as before. (I did not re-render a before/after pair for this task because no code an old video runs was edited.)
Stills of `GoliathVideoV3` frames 400 and 1150 and `SantaVideo` frame 300 rendered today are kept in `out/ultra/t04/` as
the first golden frames for T32.

## Not done on purpose
The three finished videos with the missing round shoulders were **not** changed. Changing them would alter published
videos. If the owner wants them fixed for a re-upload or a long-form cut, it is a one-line change per video.
