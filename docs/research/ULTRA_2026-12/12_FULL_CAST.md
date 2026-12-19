# 12 · A full cast for any story (Ultra T08, 2026-12-19)

**Goal:** any person a script names or implies can be cast correctly on the first try.

**Status:** BUILT. Everything is opt-in: finished videos render exactly as before (golden check: 67 of 67 frames identical).
The new women's hair, the eyelashes and the child bodies are NEW LOOKS: they wait for the owner's yes before a real video uses them.

## 1. What was built

| Piece | Where | In plain words |
|---|---|---|
| Children of any age | `src/characters/Proportions.ts` `childProportion(age)`, `personProportion()`, `childFace()`; `<LampRig age={8}>` | One number, the age, makes the whole body a child's: shorter (from a real growth table), a bigger head for the body, a smaller head than an adult's, slimmer limbs. Ages 1 to 15; 16 and over is an adult. |
| A person's own height and head | `<LampRig heightK={0.95} headW={1.04}>` | Small differences per person so a crowd is not a row of copies. |
| Women's and girls' hair | `src/characters/WomenHair.tsx`; `hairStyle: 'womanLong' \| 'braid' \| 'bun'`, `hairLen` | Long hair parted in the middle, a girl's braid over the shoulder (it swings with the cloth sim), a bun with a top knot. Under a mantle, a band of parted hair shows at the forehead. Works in the back view. |
| Women's details | Look fields `mantleLen` (a long shawl to the knees or ankles), `robeCollar` (broad bead collar), `hemBand` (border at the hem), `robePattern` (zigzag or bands woven in), `face.lashes` | The pieces the era files listed as missing. |
| Headbands that hug the head | `headBandFit: 'crown'` | A fillet that ends at the head's edge (the old one stuck out past the hair). |
| The casting helper | `src/characters/Casting.ts` `castPerson`, `castCrowd`, `castRig`, `castFace`, `crowdReport` | Give it era, sex, age, class, role and a seed: it returns a correctly dressed person and a casting card that says why, with a confidence letter on each choice. |
| Design sheets | `src/characters/DesignBible.tsx` (comp `DesignBible`, prop `who`) | One page per recurring figure: Christ, the Theotokos, Peter, Paul, John, John the Baptist, the narrator monk. Views, faces, hands, colours with codes, age at each scene, and a "never" list. |
| Proof sheets | `src/characters/CastSheet.tsx` (comp `CastSheet`, pages 0 to 6) | Twenty people each for Herodian Judea, New Kingdom Egypt and the Greco-Roman cities; four more eras; children by age; the women's pack; elders and body types. |
| The check | `npx tsx tools/qa_cast.ts` (35 checks) | Same seed gives the same person; 20 people per era are all different; 900 people give 900 different faces; the era dress rules below; child sizes. |

## 2. How to use it

```tsx
import {castPerson, castCrowd, castRig} from '../characters/Casting';

// one named or implied person
const widow = castPerson({era: 'herodianJudea', sex: 'f', age: 62, role: 'widow', seed: 14});
console.log(widow.card.join('\n'));          // the casting card: what she wears and why
<LampRig {...castRig(widow)} t={t} x={540} y={1500} scale={0.9} />

// a crowd: nobody too close to anybody else already cast
const crowd = castCrowd(14, {era: 'herodianJudea', children: 0.2}, 7, {avoid: [widow]});

// a child of a known figure: same colours, a child's body and face
<LampRig look={lampLook(childFace(look, 12))} age={12} … />
```

`castRig()` turns on real hair and the clean beard for you. A NAMED figure (Christ, Peter, a Pharisee, the High Priest, a
centurion) still comes from `src/lore/loreCast.tsx`, never from the helper. The helper is for everyone else.

## 3. The era rules it follows (A = shown in period art or text, B = good inference, C = our choice)

- **Tassels** only on Israelite men wearing a mantle, and only from the wilderness on (Numbers 15:38). [A]
- **Clavi** (two stripes down the tunic) only in the Roman period. [A: Masada and Cave of Letters textiles]
- **Egyptians:** white linen; men in a kilt or, for officials and scribes, a long robe; black wig or shaved head; a broad bead collar; no beards. [A: New Kingdom tomb paintings]
- **Patriarchs:** bright patterned wool (bands and zigzags), men with short beards and a fillet. [A: the Beni Hasan painting, about 1890 BC]
- **Kings period:** women in a long shawl over the head that falls to the knees or ankles. [A: Lachish reliefs, 701 BC]
- **Babylon and Persia:** long robes with a border at the hem, a headband; purple only for the elite. [B]
- **1st-century Judea:** undyed wool for the poor, more colour with wealth; women covered in public; girls under about 13 bare-headed with a braid. [A/B: textiles, Mishnah; the braid is C]
- **Greeks and Romans in Acts:** men mostly clean-shaven with short hair; women with a centre parting and a bun, a mantle over the head outdoors. [A: portraits]
- **Everyone:** men of 26 and over in Israel are bearded [B]; children have no beard and no age lines; people of 65 and over are grey or white and lined; a widow wears a dark mantle [C].

## 4. What is still missing (said plainly)

- The Roman **stola** with shoulder straps and the **toga**; the tall Persian and Babylonian caps; fringe on patterned robes; a one-shoulder drape; a hide garment cut.
- Hebrews in Egypt and the patriarchs still use the 1st-century headcloth with a cord on some men. Beni Hasan shows them bare-headed. [C, to fix]
- Babies and toddlers under about 2 are not a rig (use `cradle()` and a swaddled prop).
- Children walk, gesture and blink like small adults. Child movement (quick, bouncy, fidgeting) belongs to T13 and T15.
- The braid and the long hair are not yet checked in turned views (`yaw`) or with the body-bend bands.
- The design sheets show the three-quarter HEAD turn, not the full turnaround, because `yaw` still waits for the owner's yes.
- Body types are width and height only. A truly heavy or frail body shape needs its own torso drawing.

## 5. Checks run (2026-12-19)

`qa_cast.ts` 35 of 35 · `qa_golden.mjs` PASS, 67 identical · `qa_face.ts` ALL PASS · `qa_cloth.ts` 28 of 28 ·
rig audit on cast pages 0 and 4: 0 FAIL (one "row" warning, which a sheet is) · finger counter: PASS · type check clean · code check PASS on every touched file.
Sheets: `out/ultra/t08/final/`.
