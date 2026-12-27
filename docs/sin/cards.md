# Cards for the build: sin ("Where did sin come from? Did God create it?")

ERA: before_abraham

The garden scenes use the era card `before_abraham` (`python tools/era_card.py show before_abraham`; its look is OUR
CHOICE, confidence C, and is never narrated as "how it was"). The St Basil scene (beats 20 to 22) uses the era card
`constantine_fathers` (`python tools/era_card.py show constantine_fathers`, the phase 337 to 395).
Confidence words: **certain** = the text says it · **likely** = history or the land supports it · **our choice** = the
text is silent and we chose. Every "certain" has its verse. Claims: `docs/sin/claims.md`. Real times: `docs/sin/timing.md`.

## WHEN
- **The time of the story:** the beginning. No year, no date, no "thousands of years ago" on screen (the era card: no
  date is given for this card).
- **Hour of the eating:** not stated. Our choice: MORNING. Frame 0 and beats 1 to 14 run from dawn gold to full morning.
- **Hour of God's coming:** "in the cool of the day" (Genesis 3:8): certain. The Hebrew is "the wind of the day", the
  breeze that comes late in the day: so beats 28 to 33 are EVENING, cool blue, with a breeze.
- **Between the two** (beats 15 to 27): the same day, the light going grey and low. Our choice.
- **Season:** not stated. Our choice: high summer. The trees carry fruit (Genesis 2:9, 2:16) and the fig is in full
  leaf (3:7).
- **St Basil:** the homily "That God is not the cause of evils" is dated 369 (`docs/sin/claims.md`). He was a priest in
  Caesarea then and became its bishop in 370. Night, one lamp. Our choice of hour.

## WHERE
- **"A garden eastward in Eden"** (Genesis 2:8): certain. "Every tree that is pleasant to the sight and good for food"
  (2:9): certain. A river waters it (2:10): certain; we only hear it (beat 5) and never draw a named river.
- **The two trees:** "the tree of life in the midst of the garden, and the tree of the knowledge of good and evil"
  (2:9): certain. Only the second is in this video. It stands APART from the others (our choice, so one glance finds
  it) and "in the midst" (3:3). Nothing guards it before the eating (certain by silence: the cherubim come in 3:24).
- **The plants:** only the fig is named (3:7). Everything else is our choice: Near-Eastern trees with round crowns, tall
  grass, low flowers. No New World plant (no cactus, maize, sunflower, tomato), no tulips, no lawn, no hedge, no
  fence, no gate, no tool, no building, no cloth. The era card's rule.
- **Where they hide:** "among the trees of the garden" (3:8): certain. Our staging: between two trunks, behind a
  chest-high fig bush (the fig they have just torn leaves from).
- **St Basil's room:** Caesarea in Cappadocia (today Kayseri, Turkey): certain that this was his city. The room is our
  choice: a small plastered room, a plain flat table, a stool, a few parchment books, one bronze lamp.
- **No ready place fits.** None of the nine hero sets is a garden or a study (`npx tsx tools/qa_sets.ts --list`). Both
  places are built for this video in `src/sin/SinWorld.tsx` from the nature kit and `src/engine/sets/Kit.tsx`.

## WHO (everyone the text names or implies)
| Who | Verse | On screen? |
|---|---|---|
| Adam | Genesis 2:7, 2:15 to 17 | yes |
| the woman (named Eve only in 3:20; the script calls her Eve) | Genesis 2:22, 3:1 to 6 | yes, from frame 0 |
| "her husband with her" | Genesis 3:6 | certain that Adam is WITH her when she gives him the fruit. Whether he heard the serpent is not said. Our choice: he is out of frame in beats 11 and 12 and one step away in beat 13 |
| the serpent | Genesis 3:1 ("more cunning than any beast of the field") | yes: one real snake on a branch, half in shade |
| the LORD God | Genesis 2:16, 3:8, 3:9, 3:21 | NEVER a figure: broad gold rays from above, their movement, and sound |
| the animals | Genesis 2:19 to 20 | heard (birds, bees), and three small ones seen: a bird, a bee, a fly |
| the cherubim and the flaming sword | Genesis 3:24 | not shown: they come after our last beat |
| St Basil the Great | the homily, AD 369 | yes, alone, beats 20 to 22 |

## CASTING CARDS
| Who | Age at the scene | Look | Behaviour | Confidence |
|---|---|---|---|---|
| Adam | a grown man in his prime (no age is given; we draw about 30) | medium brown skin that NEVER changes hue; thick dark hair to the nape; a short full dark beard (tells him from Eve at phone size); broad shoulders. Three states, below | before: at ease, slow, eyes often up to the light. At the eating: he looks at the rays FIRST, then eats with open eyes. After: eyes down, shoulders set away from the light. Never foolish, never a brute | certain: a man, husband of the woman. The look: our choice (era card, C) |
| Eve | a grown woman (we draw about 28) | the same skin family, a little lighter; long dark hair past the shoulders, centre-parted; a calm oval face. Three states, below | before: open, curious, unhurried. With the serpent: her eyes move from the rays to the shade. After: she draws back, a hand at her collarbone. Never a temptress, never the only guilty one | certain: a woman, wife of Adam. The look: our choice |
| the serpent | a real snake | a Near-Eastern viper shape from `Creatures.ts` (`SNAKES.palestineViper`): 0.9 to 1.2 m, thick body, dull sand and brown bands. No horns, no red, no face, no smile, no fangs shown | slow; coils on the branch; only the head comes into the light, level with her ear. It never strikes and never touches her | "serpent": certain. Its body before the curse is not described (3:14), so it stays coiled in shade and we never show how it moves on the ground: our choice (era card, C) |
| St Basil the Great | about 40 (born about 330) | from his icon: FULL DARK HAIR, a long dark POINTED beard, a thin grave face with hollow cheeks, deep-set eyes. A plain dark long tunic and a plain cloak; over the shoulders the plain white wool band of his icon with NO crosses (the era card finds no crosses on it this early). NO halo, no ring, no disc, no glow round the head | writes with a reed pen in his right hand, the left hand flat on the leaf; eyes on his work; lips closed (the lines are our paraphrase, not his words); never comic | the face: the icon tradition (the owner's rule, CLAUDE.md section 11). The room and the dress: our choice inside the era card |

**The three states of Adam and Eve** (the costume line):
1. **Beats 1 to 14, "naked and not ashamed"** (Genesis 2:25): certain. NOTHING below the collarbone is ever seen
   from the front. Every shot is one of: collarbone-up among leaves or grass; from behind in grass to the shoulder
   blades; a hand; a head and shoulders against the sky.
2. **Beats 15 to 31, fig-leaf coverings** (3:7 "they sewed fig leaves together and made themselves coverings"):
   certain. Broad fig leaves joined by their own stems, green, rough and uneven. Adam: a wide belt of leaves from the
   waist to the knee. Eve: a covering of leaves from above the chest to the knee (higher than the word "coverings"
   demands: our choice, for modesty). They are still framed behind the fig bush, trunks and grass.
3. **Beats 32 to 33, "tunics of skin"** (3:21): certain. Long, plain, heavy tunics of pale tan hide, to the shin, with
   elbow-length sleeves, no belt buckle, no stitching pattern, no fur trim, no animal head or tail. The first time the
   two are seen at full length.

Footwear: none on Adam and Eve at any time (the era card). St Basil: plain closed leather shoes, under the table.
Faces: three different head shapes and three different hair lines; no shared template (section 11).

## OBJECT CARDS
- **The one tree and its fruit.** A tree of no named kind: one trunk, a round dark-green crown, one low branch at
  shoulder height. Its fruit is ONE kind in every shot: round, a little smaller than a fist (about 6 cm), matt, very
  dark (a deep violet-black with a soft gold rim where the light touches it), on a short stem with two plain oval
  leaves. Bitten, the flesh is pale cream and the bite is clean and round. Traps: NEVER an apple (no red, no green, no
  apple dimple or stalk hollow), never a fig, a pomegranate or a bunch of grapes, never glowing, never dripping red.
  The text never names the fruit (Genesis 3:6). The fruit in the hand is sized to the HAND: it fills a cupped palm.
- **Fig leaves and the coverings** (3:7). A fig leaf is as big as an open hand (12 to 20 cm), with three to five deep
  round lobes, rough, darker above and paler below, on a long stalk; a torn stalk shows a drop of white sap. Joined by
  pushing one stalk through the next leaf: uneven, gaps, some leaves torn. Traps: never neat tailored shorts, never one
  single leaf, never ivy or vine leaves. Art to start from: `src/figtree/FigProps.tsx` (`FigLeaf`, `FigBranchMacro`).
- **Tunics of skin** (3:21). Soft dressed hide, pale tan, heavy: it hangs straight, folds are few and broad, the hem is
  uneven. Trap: never fur with the hair out like a caveman costume, never a spotted pelt, never a head or a tail.
- **The shadow** (the prop that carries the video). It is ONE flat shape on the ground, the same hue as the ground,
  only darker. BEFORE (beat 4): short, soft-edged, about 20 % darker than the grass, lying behind their heels (the
  light is high and in front of them). AFTER (beats 16, 23, 33): the light is low and behind them, so the shadow is
  LONG (3 to 4 times their height on the ground), hard-edged, 55 to 60 % darker than the pale ground, and it lies in
  front of them, toward the lens, ending in the plain outline of a head and shoulders. It never has a face, eyes or
  claws, and it never moves by itself: it moves only when the light or the body moves.
- **The cut branch** (beat 27). A leafy branch about 70 cm long, cut clean across (a pale round cut end), lying on the
  ground beside the trunk it came from; the trunk shows the matching pale cut. Over three seconds its leaves curl
  from the tip inward and go from green to dull brown; the trunk's own leaves stay green. Trap: no axe, no saw, no
  knife in the picture ("nobody has to kill it"), and no person cuts it on screen.
- **St Basil's table.** A plain flat wooden table about 70 cm high and a stool with no back. NEVER a sloping medieval
  desk with a book rest (the era card's trap). On it: two or three loose parchment leaves, a closed book with plain
  wooden boards (Scripture is a book with pages by now), a small inkwell.
- **Reed pen and inkwell.** Prop card `inkwell` (`npx tsx tools/qa_props.ts --card inkwell`): a cut reed 18 to 25 cm
  with a split nib, held in a three-finger pinch; a clay or bronze pot 5 cm high; black ink. Never a feather quill.
- **The parchment and the drawn eye.** A cream leaf about 25 by 20 cm, slightly cockled, with ruled lines of large
  rounded capitals at the top (unreadable at our size: grey strokes only, never fake Greek). Below them his pen draws
  a SIMPLE eye: two curved lines and a round iris, in black ink, about 5 cm wide. The "lid" is the SHADE of his own
  left sleeve crossing between the lamp and the page: no ink is added, nothing is scratched out, nothing gory.
- **The lamp.** A bronze oil lamp on its own small bronze stand, about 35 cm high together (the era card, A), standing
  ON the table to his left. The flame burns at the spout, 2 to 3 cm high, and it is the only light in the room. No
  candle, no glass chimney, no lantern. The first-century clay lamp (prop card `lamp`) is the wrong century here.

## PERIOD TRAPS (from the two era cards, and ours)
- Never an apple. Never a red or horned devil, a speaking face on the snake, or a snake with legs.
- Never God as an old man, a hand with a body, footprints or a walking shape: light and its sound only. No ring, disc
  or circular glow anywhere near a head.
- Never navels-or-not close-ups, never a pose that shows the body: the framing rule above is the whole answer.
- Never clothes, tools, fences, paths with paving, or buildings in the garden. The "path" of beat 9 is trodden grass.
- St Basil: never a mitre, never brocade or a cloak covered in crosses, never a feather quill, never a candle as the
  only light, never a printed-looking book, never a halo.
- Skin never changes colour in any light: the "glow draining" of beat 14 is the LIGHT losing its gold (brightness and
  the colour of the light on the set), with skin hue held within 5 degrees and saturation within 10 %.

## CHECKS RUN FOR THESE CARDS (2026-12-26)
- `npx tsx tools/qa_cast.ts`: ALL PASS, 110 passed, 0 failed (the caster's own self-test; Adam, Eve and St Basil are
  named figures and are NOT cast by seed: their looks are written in `src/sin/SinCast.tsx`).
- `npx tsx tools/qa_props.ts --card inkwell`, `--card lamp`, `--card lampstandBronze`, `--card lowTable`, `--card
  stool`, `--card scroll`: read. Used: `inkwell` (with the reed pen). NOT used: `lamp` and `lampstandBronze` (first
  century, wrong for 369), `lowTable` (a 32 cm dining table), `scroll` (Scripture is a book by now).
- There is no prop card for a fruit, a branch, a parchment leaf, a writing table or a fourth-century lamp, and no set
  card for a garden or a study: the object cards above stand in for them.

## Changed on 2026-12-27, after the blind review of draft 2 (this beats the lines above where they differ)

- **St Basil's seat.** A plain wooden bench, not a stool: on the stool he read as standing in a nightgown behind a high
  table. He sits with bent knees, one long cream garment to the shins, shoes flat on the floor. The table top is 0.56 m.
- **St Basil's lamp.** A small plain CLAY oil lamp on a low block, not the bronze lamp on a stand. Our likeliest choice:
  the mould-made clay lamp is the everyday lamp of the 4th century East; a bronze lamp on a stand is also true to the
  period but drew the eye from his face. One flame, at the nozzle.
- **The shade over the page (shots 27 and 28).** His own left arm with sleeve and hand, not an unseen thing: it draws back
  on "sight" and returns on "gone".
- **The tunics of Genesis 3:21.** Tan dressed hide (#BD9C6A), not cream.
- **The cover line.** Adam and Eve are shown from the upper chest up (Eve: shoulders and collarbones only); the close shot
  of Eve at 3.7 s keeps its cover just under her chin.

## Changed on 2026-12-27, after the blind review of draft 4 (this beats the lines above where they differ)

- **The tunics of Genesis 3:21 (shots 38 to 40).** The text says God made them and clothed them. It does not say how
  they were handed over. Our likeliest choice, said plainly: in shot 38 each of the two holds a folded, stitched hide in
  the light from above (God is shown only as light), and in shot 39 they wear it. The tunic is tan dressed hide to the
  calf with short sleeves, an uneven raw edge and one thong-stitched seam. Their feet are bare, as in the whole garden.
- **"Turning its back on him" (shot 32).** The rays come from the right; after the inner cut Adam stands in profile,
  turned to the left, with the light behind his back and his shadow ahead of him.
- **"No shame, no hiding" (shots 6 and 7).** An open meadow under a wide sky. The cover line is the same; the picture
  says open through the far horizon, the lifted faces and the arms out in the light.
- **Their arms at "they knew that they were naked" (shot 19).** Each hugs their own upper arms. Genesis 3:7 gives no
  gesture; this is ours.
- **The serpent after Eve takes the fruit (shot 15).** Still coiled on the branch, watching. The text does not say where
  it went.
- **The verse card in shot 33** ("You shall surely die") and the label ROMANS 5:12 are taken out of the picture. Romans
  5:12 stays in the source list.
- **St Basil (shot 26).** His eyes rest on his work while he writes. The dark on the page in shots 27 and 28 is the
  shadow of his own arm and hand from the one lamp.
