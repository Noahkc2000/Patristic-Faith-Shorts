---
name: object-truth
description: Know it before you draw it — the common-sense and structural-accuracy check for EVERY object, building, garment, plant, animal and body posture on the Christian channel. Load it before modelling or drawing anything that is on screen for 1 s or more or is the focal point, whenever the owner says accurate, structure, how it really looks, common sense, on the person, and in pre-render QA. Gives the OBJECT CARD protocol (silhouette, parts and structure, real sizes, materials and wear, how it is used/held/worn, physics, period traps, the obvious tells), the fidelity ladder (nothing ships as a blocking primitive), the structural rules (thickness, support, joints, variation, gravity) and a card library for the objects this channel keeps drawing (references/OBJECT_CARDS.md).
---

Start with the one-page World Card: .claude/skills/scene-detail/references/WORLD_CARD.md (place, hour, light, camera, things: what to decide, in what order, with which tool).

## WHAT TO DO (ten lines)
1. Do section 0 first, the ERA CARD and the REFERENCE BOARD: `python tools/era_card.py find "<story, verse, year or planned video>"`, `show <id>`, `traps <id>`, then `python tools/ref_board.py "<thing>" --era <id>` for every object on screen for a second or more.
2. LOOK at `out/refs/<slug>/sheet.jpg` and leave out the tiles that are not the thing or not the period.
3. Look on the shelf: `npx tsx tools/qa_props.ts --list`. If the object is there, use it (section 0b).
4. If it is not, write the OBJECT CARD from the board (section 1), with its size and its RESTS ON lines.
5. Build it to L2 or better, and to L3 when it is the focal object (section 2). Give it thickness, support and joints (section 3).
6. Size it to the hand and the body, never to the head: 400 rig units are 1 m.
7. Cast every person at their age AT THE SCENE (section 4b), vague and implied people too (`references/CASTING_PROTOCOL.md`).
8. Draw a thing as its kind: a toy bear has ears, arms, legs and a muzzle; a bed must not read as a brick wall, nor a lamp as a hand.
9. One-second test at phone size, on mute: can a stranger name it? A shape the owner cannot name comes out.
10. Run the common sense pass on every draft (section 6). Log each miss in `references/OBJECT_CARDS.md`.

# Object truth — know it before you draw it (owner, 2026-12-10)

Owner: "I want my videos to see something obvious and have the common sense and knowledge to know exactly how that object
is supposed to look in general and on the person … no hyper realism, but objects made with a bit more accuracy structurally."

**Plain words:** before drawing a thing, Claude writes down what that thing really is: its parts, its size, what holds it
up, how people hold or wear it, and the 2–3 details everyone would notice if they were wrong. Then it builds it to that
card. The LOOK stays our toon style with casual textures; only the STRUCTURE gets truer.

Found in moment_v3_1 (`docs/assessment/2026-12-10_moment_v3_1_REVIEW.md`):
- **Paul's desk:** a medieval feather quill (Paul's time = a reed pen), a modern table desk, the lamp flame in the middle of the lamp (it burns at the nozzle).
- **Crucified men:** standing straight in a T-pose.
- **Tomb:** a rolling stone like a coin stuck to a wall, and doors with no thickness or pivots.

Each is a "common sense" miss a viewer feels without knowing why.

Channel: the Christian channel (the Stickman channel only if the owner says so). Works with scene-detail (landscapes,
skies, trees, places), src/lore/ (period people, architecture, plants, staging), animation-physics 04 (holding and
carrying), frame-critic §4 (rig proportions: 400 rig units = 1 m; size props to the HANDS, never the head).

## 0. Before any object card: the ERA CARD and the REFERENCE BOARD (2026-12-24)
1. Find the period: `python tools/era_card.py find "<story or year>"`, then `python tools/era_card.py show <id>` and `python tools/era_card.py traps <id>`. A verse works (`find "Judges 7"`), and so does a planned video's folder name or exact title. Read the reason in brackets: "planned video" with two cards means two times on screen, so read both; a card found by one loose word is only a guess ("Joseph the carpenter" finds Egypt), so search the verse instead. Joseph's Egypt (`egypt_middle_kingdom`) is older than Moses' Egypt (`egypt_new_kingdom`): never mix them. For Genesis 1 to 11 (`before_abraham`) the look is our choice: no script says "this is how Noah dressed". The cards are in `src/lore/eras/` (the format is in its README). A period with no card gets one first: `python tools/era_card.py template --id <id> --name "<name>"`, fill it, and `python tools/era_card.py check <id>` must PASS.
   On a card the letter A needs something dated FROM the period: an object in a museum, a dig report, a dated picture or manuscript, a standing building, or a text of the time (Scripture included). An encyclopedia page alone is B, however good the page is. A line that mixes a fact the object shows with a reading scholars add is split: the fact A, the reading B. `check <id>` fails a card that breaks this.
2. For every object on screen for a second or more: `python tools/ref_board.py "<thing>" --era <id>` (or `--from <year> --to <year>`). It gathers pictures of REAL objects from four open museums (public domain only) with date, museum, link and real size in cm, and makes `out/refs/<slug>/sheet.jpg`.
3. LOOK at the sheet. Name the tiles that are not the thing or not the period, and leave them out.
4. Write the object card from the board. SILHOUETTE and PARTS come from what the real objects show. SIZE is the board's real size (1 cm = 4 rig units). The sources are the board's RESTS ON lines.
5. Never size or shape an object from memory when a board can be made. Films, stock art, AI pictures and later paintings of an earlier time are never evidence.

## 0b. The shelf of period objects (Ultra T19, 2026-12-19): `docs/research/ULTRA_2026-12/19b_PROPS_BUILD.md`
71 first-century objects are already drawn at true size. Look there before you draw: `npx tsx tools/qa_props.ts --list`, `--card <id>`.
- Card first, then draw: three first drafts made "from memory" were the wrong size by a third or more.
- `k` is the same scale as the people in the shot. Never size an object by eye.
- A small held thing is held 150 rig units or more from the centre line, or it disappears behind a mantle or a beard.
- A long thing held upright ends AT the ground, not under it. Things that are put down, lie down.
- The contact shadow follows what touches the ground, not the widest part of the drawing.
- A room is filled by `scatterRoom`: groups by job, against the walls, no neat rows. It may give a sparse room.

## 1. The OBJECT CARD — write one before building (in the shot list or a code comment)
Required for anything on screen ≥ 1 s or at a focal point, and for every NEW prop or set piece. Copy the card if it is
already in `references/OBJECT_CARDS.md`; add new ones there. ANIMALS (donkey, sheep, goat, camel, ox, dove, fish, lion, dog, flocks — gaits, looks, behaviour, tells):
`references/ANIMAL_CARDS.md` (2026-12-11).
```
OBJECT CARD — <name> · <period + place> · source: <museum / dig report / src/lore file / 2 references>
1 SILHOUETTE  what makes it recognisable at 180 px (the 2–3 shape tells)
2 PARTS       list every visible part, and what holds what (load path: what it stands on, hangs from, is joined by)
3 SIZE        real metres + rig units (×400) + versus a 1.75 m person / the hand (a hand ≈ 0.19 m)
4 MATERIAL    what it is made of → colour range, texture, how it ages (where wear, dirt, soot, chips, polish collect)
5 USE / WEAR  how it is held, worn, carried, opened, lit, sat on (grip from animation-physics 04; where on the body)
6 PHYSICS     how it behaves: weight, how it hangs/drapes/swings/rolls/burns/breaks
7 TRAPS       period anachronisms and the classic drawing mistakes
8 TELLS       the 1–3 details that, if missing, ANY viewer notices ("the flame is at the spout")
```

## 2. The fidelity ladder — nothing ships at L0
| Level | What it has | Where allowed |
|---|---|---|
| L0 blocking | primitive boxes/cylinders/discs, no thickness logic | never in a render |
| L1 silhouette | the right outline and proportions | far background (> 20 m) |
| L2 structure | real thickness, joints, supports, the parts list from the card | midground, anything a character touches |
| L3 material | casual texture (painted-light `tex=`), wear where hands/feet/weather touch it, edge chips | focal objects, close-ups |
| L4 life | moss, soot, stains, a crack with a story, small repairs, use marks | hero objects in CU/ECU |
Focal objects reach **L3**, inserts **L4**. Detail goes where the eye goes (frame-critic: detail densest at the focal point).

## 3. Structural rules (apply to everything)
1. **Everything has thickness.** Doors 6–10 cm, a disc stone 30–60 cm, walls 0.5–1.5 m (show it at openings and edges),
   cloth has a hem. A plane with no thickness is a bug.
2. **Everything is held up by something visible.** Roofs on beams on walls; doors on pivots or hinges with a frame and a
   threshold; shelves on brackets; a stone disc IN a cut channel; a lamp on a niche or table; a sign on a post. Trace the load
   path to the ground.
3. **Joints show where the real thing has them:** ashlar courses, mortar, beam ends, dowels, lashings, stitched seams, knots.
4. **Repetition with variation.** No two stones, houses, trees or tomb doors identical: vary size ±10–25 %, rotation and
   colour (seeded, never Math.random()).
5. **Weathering follows physics.** Rain streaks run DOWN from ledges; soot rises ABOVE lamps and doors; wear is on edges,
   steps and handles; moss on the shaded/damp side.
6. **Gravity everywhere.** Cloth hangs from support points with folds radiating from them; ropes sag in a catenary; bodies
   hang from where they are held; liquids are level.
7. **Scale is measured, never guessed** (frame-critic §4 + the card's SIZE line). Check against the hand and a 1.75 m person.
8. **Contact:** every base meets its surface with a contact shadow; nothing floats; no shadow where nothing stands.
9. **Light obeys the object:** a flame lights from its real position (the lamp's nozzle, a torch head); a window light comes
   from a drawn window; no light shape without a source.

## 4. On the person (garments, held things, posture)
- Garments hang from the SHOULDERS and the WAIST (belt/girdle). Folds radiate from those points and from the bent joints.
  Hems swing after the body (follow-through). Head coverings sit ON the crown (CLAUDE.md 2026-12-01 hood rules).
- **The hood rules, back** (owner, 2026-12-01): a mantle/headcloth is ONE piece of cloth that sits on the crown, follows the round of the head, narrows onto the shoulders and falls straight down the back with soft folds (never a flat box flaring out around the head); it covers the shoulders and upper arms (drawn over the arms, hands show below); a headcloth shows its cord around the back of the head. Bare heads show ears and a natural hairline that tapers behind the ears and curves at the nape (never a bowl/helmet).
- **The hood rules, front** (owner, 2026-12-01): the cloth sits on the crown, frames the face (forehead and cheeks, inner edge in shadow), falls down both sides of the head onto the shoulders (drawn over the upper arms), and behind the head follows the head/shoulder shape — never a flat panel flaring out. Mantle ends hang a little way down the chest; headcloths show a two-turn cord. Sample sheet: `HoodSample` composition.
- Each garment has its construction: a tunic is a tube with sleeves and a belt; a himation is ONE large rectangle wrapped and
  thrown over the LEFT shoulder; a loincloth (perizoma) is wrapped and knotted at the hip with drape folds, never a box.
- Held things follow animation-physics 04 (grip, contact, weight, layering). Size props to the hand.
- **Posture follows the load:** a body hanging from its arms sags (shoulders up, arms in a Y, head forward, knees bent); a
  carrier leans against the weight; a seated writer's spine curves over his work. The rig's neutral standing pose is never
  used for a body under a load.
- Insignia and accessories match rank and period (src/lore/01: Roman auxiliary vs legionary, priest per Exodus 28, etc.).
- **Headwear WRAPS the head (owner, wise men 2026-12-16):** a crown, cap, helmet, turban or band goes AROUND the skull, never
  perched on the forehead or pasted on top of the hair like a sticker. A crown's band follows an ellipse round the head at the
  top of the forehead, as wide as head + hair, so the sides of the head sit INSIDE it; front points full size, side points
  foreshortened, the far band/points only where they rise above the head; the band presses into the hair. A soft cap covers
  the whole skull down to the tops of the ears. Build headwear INSIDE the rig (`Look.head`: 'crown' (never before the Middle Ages), 'persianCrown' for Persia, 'phrygian', 'turban',
  `helm` …) so it turns, tilts and bows with the head — never as a separate overlay placed by guessing the head's position.
  `headLift` 0→1 takes it off. QA sheet: WmHeadTest (3 turns × several heads).
- **Hinged and held things obey their mechanism:** a lid opens on its hinge and stays attached (inner face standing behind the
  box); a carried jar shows the hands round/under it (rig `layer="body"` → prop → `layer="arms"`); a pen is pinched and
  slanted ~45–60°, never held upright in a fist.
- **Cross-examine what is hard or uncertain:** before building anything you are not sure of (headwear, a mechanism, a period
  object, a pose), look up references (art of the period, how-to-draw guides, photos), write down what they agree on, build a
  QA sheet, and compare at full size before it goes in a scene.

## 4b. Character truth — the person AT THE TIME of the scene (owner, Forgive v5, 2026-12-11)
- Before casting a real person, write one line: **who · age at this scene · hair/beard colour · status/job · dress for that
  status** — from Scripture and early history, not from the icon of his old age. Icons show saints at the END of their lives:
  St Peter's white hair and beard are an old-age portrait. In Gospel scenes (c. AD 28–30) Peter is a married working fisherman
  (Mark 1:30), martyred c. AD 64–67, so probably about 25–35: DARK hair and beard (`PETER_GOSPEL` in src/lore/loreCast.tsx;
  `PETER_ICON` only for scenes of his old age / icon cards). John is the youngest disciple: beardless or a light beard.
  Christ and the Theotokos keep their icon looks (that is who they are at every age we show).
- Say honestly what is NOT recorded: Peter's exact age is unknown ("early twenties" is not attested; 25–35 is a reasonable
  estimate). Never invent precision; pick the depiction the evidence makes most likely.
- Dress follows the person's status and people: a Jewish man in Judea/Galilee = tunic (often with narrow woven clavi) + a
  mantle with tassels at the corners (tzitzit, Numbers 15:38; `tassels` on the Look); a poor labourer may have no mantle; a
  king's court = dyed cloth, a diadem, silver/gold fittings.

## 4c. Key props say their meaning on MUTE, in the viewer's language
- A prop that carries the story (a debt tablet, a sign, a scroll the narration names) must read in half a second at phone
  size, in the VIEWER'S language: Forgive v1–v4 wrote the tablet in real Greek (ΟΦΕΙΛΕΙ) and the owner saw "random letters".
  Write the meaning big ("DEBT"), the detail small ("1 YEAR'S WAGES"), and change the small line when the scene's meaning
  changes ("OURS" when it becomes our debt). Authentic scripts only as texture, never as the message.
- Show the change of state on the prop itself: wiped smooth, carved in, struck through in red on the cross (Col 2:14).

## 5. Research protocol (when the card isn't in the library)
0. (2026-12-18) For any Bible/church-history scene: run `references/BIBLE_SCENE_ACCURACY_CHECKLIST.md` and pick the era in `src/lore/eraPresets.ts` first; lore 05–09 cover every era from Creation to the 5th century.
1. src/lore/ first (people, architecture, landscapes, staging).
   The short list (Style Bible): No anachronisms: no glass bottles, modern lamps, clocks, paper sheets, eyeglasses, or printed books in early scenes.
   Newer: the era card wins (2026-12-24): small coloured glass scent bottles and glass inkwells are real in the first century (src/lore/eras/apostles_world.md). Modern clear bottles never are.
2. Two independent references: a museum collection photo or archaeological report plus one scholarly or encyclopaedic
   source. Note them in the card. If they disagree, say so and pick the safer depiction.
3. Look at real photos for the SHAPE TELLS and the STRUCTURE (how it is joined and held up). Never copy a photo's look; we
   stay toon.
4. Holy figures: the icon tradition decides posture and dress (CLAUDE.md §11). Archaeology decides the objects around them.

## 6. The pre-render "common sense" pass (5 minutes, every draft)
For each focal object, look at it full-size and ask:
☐ Would a carpenter, a mason, a historian, a tailor or a doctor wince? ☐ Thickness, support, joints? ☐ Right size vs the hand
and the person? ☐ Right for the period and place? ☐ Is light coming from where the source really is? ☐ Does it hang, drape,
sag or sit the way gravity says? ☐ Is it held or worn the way a real person would?
☐ Is each real person the right AGE, hair colour and dress for THIS scene (not his icon of old age)? ☐ Does every key prop read
its meaning on mute, in English, at phone size?
☐ Is each thing drawn as its KIND, so a stranger can name it in one second at phone size? A shape nobody can name comes out.
Log every miss as a new card or a TRAPS line in `references/OBJECT_CARDS.md`.

## People are objects too: the casting protocol (owner 2026-12-15)
Every person on screen, including people named only by a vague word ("a scribe", "another of the disciples",
"the crowd", "the Jews", "soldiers", "mourners") and people a line only implies, gets a casting card BEFORE any character
code: who they really were (Greek term + context), place and year, class, their state at that moment (mourning, working,
travelling), and the look from src/lore/01 + loreCast.tsx. Protocol and the vague-term table: `references/CASTING_PROTOCOL.md`.

## HONEST LIMITS
- No tool can say whether a drawing looks like its thing. A person must look at the sheet and at the still.
- A reference board is only as good as the museums' own words. The tool cannot tell a print of a thing from the thing.
- The shelf holds everyday objects of first-century Judea and Galilee. Another period needs its own era card and boards.
- Every shelf object is a flat drawing that faces the camera. Keep the camera tilt under about 25 degrees when one is in view.
- Sizes marked C on the shelf cards are estimates (43 of the 71). They are sensible, not measured.
- One drawing per object: no open chest, no jar on its side. Big built things (ovens, boats, doors) are in the set kit.
- In-hand versions are for figures that face the camera.

## Period traps a tool knows by name (stage 6, 2026-12-26)
`python tools/qa_world.py era --src src/<video> --era <era card id>` reads the scene code and names thirteen traps: `head: 'crown'`
in an ancient era (WARN), a Roman or nasal helmet and the kit cards `helmet`, `gladius`, `ovalShield` before Rome (FAIL),
`armor: 'mail'` before Rome (WARN), the card `coins` before about 600 BC (FAIL), `ossuary` and `waxTablet` out of their time
(WARN), and by the NAME of the drawn part a book with pages, a glass window and a church cross before their time (WARN). It skips comments. It finds a kit card only where the kit is called with it. It cannot see anything drawn by hand in the scene, a wrong
shape with a right name, or a wrong place. In the ten finished videos it finds four (they stay as they are). The new period
pieces to use instead are in `references/OBJECT_CARDS.md`, section I.
