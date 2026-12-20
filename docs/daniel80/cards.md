# Cards for the build — daniel80 (era, people, objects, colour, hero moment, spectacle, sound)

## Era card
Two eras in one video. Sources: `src/lore/05_old_testament_eras.md` sections 8 and 9, `src/lore/eraPresets.ts`
(`babylonExile`, `persian`).
- **605 BC, Neo-Babylonian (shot 3):** the Ishtar Gate and Processional Way: deep-blue glazed brick, rows of yellow-white
  striding lions, bulls and dragons, rosette bands, crenellated tops. A green, irrigated brick city with date palms.
  Babylonian soldier: long beard and hair, fringed tunic, conical helmet, spear.
- **539 BC and after, Medo-Persian court (shots 4 to 15):** the same city under new rulers. Persian court robe (wide
  pleated sleeves, belted), fluted tall cap, rounded curled beard; soldiers in long patterned robes with spears (Susa
  archers frieze). Documents: ink on leather or papyrus, sealed with a clay lump and a seal ring.
- **Never:** minarets or domes, sand-dune city, Rembrandt turbans, Greek columns, an arena, a cave with a side door,
  lions attacking, a winged angel, a ring or disc behind any head.

## Casting cards
| Who | Age at the scene | Look | Confidence |
|---|---|---|---|
| Daniel in the storybook picture | drawn as a youth of 16 to 20 | rosy, beardless, short dark hair, plain cream tunic, blue sash: the popular picture, on purpose | (it is the myth) |
| Daniel, 605 BC | about 15 | the SAME face younger still: beardless, short dark hair, a Judean noble's tunic, wrists roped | B (age estimated) |
| Daniel, 539 BC | about 80 | white hair receding at the temples, full white beard of medium length, deep-set kind eyes, age lines; a long cream court robe with a blue sash (the sash ties all three ages together); upright, slow; `holy` | B |
| King Darius | middle-aged | Persian king: tall crenellated crown, long squared curled beard, purple robe with gold border; worried, never a villain (Dan 6:14: he tried all day to save him) | B |
| Two rivals | 40s to 50s | Persian court robes in green and dark red, fluted caps, rounded beards; serious and smooth, not snarling | C |
| Two guards | 20s to 30s | long patterned robes, spears set down while they drag the stone | B |
| Captive youths | teens | Judean tunics, roped | C |

Not approved, so OFF: the adult face and proportions, age lines via `face.age` (the old Daniel uses the existing
`lines`/`hollowSoft` face fields that finished videos already use), cloth, turned bodies, bodies that bend.

## Object cards
- **The stone on the pit (Dan 6:17):** a rough flat slab about 1.6 m across and 0.25 m thick, limestone, dragged by two
  men with levers, not lifted. A lump of clay at its edge takes the king's seal. Load path: it lies on the pit's stone rim.
- **The pit (Aramaic *gob*):** underground, about 4.5 m deep and 5 m across, lined with large stone blocks, a round mouth
  about 1.3 m across in the roof. Light enters ONLY through the mouth: a hard shaft at dawn.
- **The decree:** a sheet of leather about 30 by 40 cm, black ink, rolled at one end; a cord and a clay lump the size of a
  walnut; the king's ring pressed in. Words on it in English: NO PRAYER · 30 DAYS.
- **The window (Dan 6:10):** an upper room; a plain rectangular opening about 1 m wide with wooden shutters folded back,
  no glass, facing west toward Jerusalem; a reed mat under his knees.
- **Lions:** Asiatic lions: a shorter, sparser mane than African lions, a fold of skin along the belly, tufted tail and
  elbows. From `src/engine/animals` (`QUADS.lion`). Lying or sitting, mouths shut, blinking slowly. Never roaring.
- **The storybook page:** a thick cream page with a soft printed border and rounded corners; flat bright colours; simple
  smiling lions. It must read as a PICTURE, not as our real scene.

## Colour script (`docs/daniel80/colour_script.json`, checkColourScript PASS)
1. 0 to 6.0 s: the storybook page: warm, bright (orange-brown, brightness 68).
2. 6.0 to 11.4 s: Babylon: blue glazed brick by day, then by night (cyan-blue).
3. 11.4 to 25.0 s: the palace and his room: lamp and window gold, dim (orange-brown and red).
4. 25.0 to 37.7 s: dusk, the stone, the dark pit (purple and blue, the darkest act).
5. 37.7 to 45.8 s: dawn in the pit: gold light through the mouth (the payoff).
Whole video: warm 56 %, no family above 34 %.

## The ONE hero moment: he kneels at the window (shot 7, 18.3 to 22.5 s)
Set-up (he walks two slow steps to the window, 35 %), action (he lowers himself to his knees the way an old man does:
hand to the sill first, one knee, then the other), settle, and the result held (open hands lifted, at least 24 frames,
then on into the verse shot). The knees land on "knelt"; the hands open on "prayed". Holy version of the pose. The camera
arrives 3 frames before the knees land and holds.

## The ONE spectacle: the light finds his face (shot 15, on "eighty")
Kind: `lightReveal`. Why: "In that pit, Daniel was not young": the dawn light through the pit's mouth is what shows us
who was really down there. Two calm seconds, a quiet beat (the picture a little darker on "not young"), the turn (he
lifts his face into the shaft), the peak on "eighty", the result held to the end with a slow push. Light comes through
the real opening and falls away from it; no flash over 0.35; no shake; nothing ring-shaped near his head. Witness: the
nearest lion lifts its eyes to him 0.2 s before the peak.

## Sound plan (world sound; nothing under the hook sentence but the voice)
Page turn at frame 0 · a city by day, then distant marching at night · a low hall room tone · the seal pressed into clay ·
his knees on the reed mat, cloth · the stone dragged over stone (a real stone recording, no deep thud) · running sandals ·
the stone sliding · a lion's breath out · dawn birds, far. Score: its own small ensemble (a low lyre or oud line and
a soft frame drum), unresolved until the last line.
